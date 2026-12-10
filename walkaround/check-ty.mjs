// Test Yourself, Stage 1: measures the flight model (src/ty/fdm.js) against the Cessna 172S POH at matched conditions
// (2,550 lb, ISA sea level, no wind, unless a row says otherwise) and checks that the result does not depend on the
// frame rate. A simple "test pilot" flies each manoeuvre through the same controls a student uses (yoke, rudder,
// throttle, flaps, trim, brakes); it never sets the airplane's state directly. Writes docs/test-yourself-fdm.md.
// Run: node check-ty.mjs   (ONLY=takeoff,landing to run some rows)
import fs from 'node:fs';
import { createFDM, KT, FT } from './src/ty/fdm.js';

const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = (d) => ((d + 540) % 360) - 180;
const rows = [];
const row = (name, ours, poh, ok, note = '') => { rows.push({ name, ours, poh, ok, note }); console.log((ok ? 'PASS ' : ok === false ? 'FAIL ' : 'INFO ') + name.padEnd(46) + String(ours).padEnd(26) + String(poh).padEnd(22) + note); };

function rig(o = {}) {
  const f = createFDM({ fieldFt: o.fieldFt ?? 0, weightLb: o.weightLb ?? 2550 });
  const c = { throttle: 0, elev: 0, ail: 0, rud: 0, trim: 0, flaps: 0, brakeL: 0, brakeR: 0, park: false };
  // the test pilot: holds pitch, bank and heading with the yoke and rudder, like a careful pilot would
  const ap = { pitch: null, bank: 0, hdg: null, ias: null, alt: null, vs: null, yawDamp: true, iE: 0 };
  function pilot() {
    const o = f.s.out; if (!o.t && o.t !== 0) return;
    let pt = ap.pitch; const H = f.H;
    if (ap.ias != null) { const e = o.ias - ap.ias; ap.iE += 0.1 * e * H; pt = (ap.pitchBase ?? 4) + 1.0 * e + ap.iE; }
    if (ap.vs != null || ap.alt != null) { const vsT = ap.vs != null ? ap.vs : clamp((ap.alt - o.altFt) * 2, -500, 500); const e = (vsT - o.vs) / 100; ap.iE += 0.3 * e * H; pt = (ap.pitchBase ?? 2) + 0.6 * e + ap.iE; }
    if (pt != null) { pt = clamp(pt, -15, 22); const q = f.s.w[1] / (Math.PI / 180); c.elev = clamp(c.elev + 0.004 * (pt - o.pitch) - 0.006 * q, -1, 1); }
    if (ap.hdg != null && !o.onGround) { const bt = clamp(wrap(ap.hdg - o.hdg) * 1.5, -25, 25); ap.bank = bt; }
    if (!o.onGround) { const p = f.s.w[0] / (Math.PI / 180); c.ail = clamp(0.03 * (ap.bank - o.bank) - 0.01 * p, -1, 1); if (ap.yawDamp) { ap.ri = (ap.ri || 0) + 0.00003 * o.beta; c.rud = clamp(0.03 * o.beta + ap.ri, -1, 1); } }
    else if (ap.hdg != null) { c.rud = clamp(0.12 * wrap(ap.hdg - o.hdg) - 0.06 * o.turnRate - (ap.line != null ? 0.06 * (o.x - ap.line) : 0), -1, 1); c.ail = 0; }
  }
  const step = () => { pilot(); f.step(f.H, c); };
  const run = (sec, until) => { const n = Math.round(sec / f.H); for (let i = 0; i < n; i++) { step(); if (until && until(f.s.out)) return true; if (f.s.crashed) return false; } return false; };
  return { f, c, ap, run, step };
}
const want = (k) => !ONLY.length || ONLY.includes(k);

// ---------------------------------------------------------------- 1. static RPM
if (want('static')) {
  const { f, c, run } = rig(); f.reset({ x: 0, y: 0, hdg: 0 }); c.park = true; c.throttle = 1; run(10);
  const rpm = f.s.out.rpm; row('Full-throttle static RPM, brakes held', rpm.toFixed(0) + ' RPM', '2,300 to 2,400 RPM', rpm >= 2300 && rpm <= 2400, 'POH Section 2, engine limits (static run-up)');
  c.throttle = 0; run(8); row('Idle RPM, throttle closed, on the ground', f.s.out.rpm.toFixed(0) + ' RPM', 'about 600 RPM', f.s.out.rpm > 560 && f.s.out.rpm < 720, 'POH Section 4, Warm Up: "idles (approximately 600 RPM)"');
}

// ---------------------------------------------------------------- 2. stall speeds (power off, wings level, slow 1 knot per second)
function stall(flaps) {
  const { f, c, ap, run } = rig(); f.reset({ x: 0, y: 0, z: 1000, hdg: 0, kias: 70, rpm: 1200, flaps }); c.flaps = flaps; c.throttle = 0; c.trim = 0.3;
  ap.pitch = 2; ap.hdg = 0; run(6); ap.pitch = null; ap.hdg = 0;
  let minCas = 99, minIas = 99, broke = null; const alt0 = f.s.out.altFt;
  // raise the nose a little each second so the airspeed falls about 1 knot per second; the stall is the lowest speed reached before the break
  let pt = f.s.out.pitch; for (let i = 0; i < 240 * 60; i++) {
    const o = f.s.out; pt += 0.6 / 240 * (o.cas > 60 ? 2 : 1); ap.pitch = pt; run(f.H);
    if (o.cas < minCas) { minCas = o.cas; minIas = o.ias; }
    if (o.stalled || o.pitch - pt < -6 || o.vs < -900) { broke = { cas: minCas, ias: minIas, horn: f.s.out.stallHorn }; break; }
  }
  void alt0; return broke;
}
if (want('stall')) {
  const s0 = stall(0), s30 = stall(30);
  row('Stall speed, flaps up, power off', `${s0.cas.toFixed(1)} KCAS (${s0.ias.toFixed(1)} KIAS)`, '53 KCAS (48 KIAS)', Math.abs(s0.cas - 53) <= 3, 'POH Performance Specifications; QRH 48 KIAS');
  row('Stall speed, flaps 30, power off', `${s30.cas.toFixed(1)} KCAS (${s30.ias.toFixed(1)} KIAS)`, '48 KCAS (40 KIAS)', Math.abs(s30.cas - 48) <= 3, 'POH Performance Specifications; QRH 40 KIAS');
}

// ---------------------------------------------------------------- 3. short-field takeoff
if (want('takeoff')) {
  const { f, c, ap, run } = rig(); f.reset({ x: 0, y: 0, hdg: 0 }); c.flaps = 10; f.s.flaps = 10; c.trim = 0.15;
  c.park = true; c.throttle = 1; run(6); c.park = false; ap.hdg = 0; ap.line = 0;
  const y0 = f.s.out.y; let lo = null, at50 = null, rotated = false;
  for (let i = 0; i < 240 * 90 && !at50; i++) {
    const o = f.s.out;
    if (o.onGround && o.ias >= 46 && !rotated) { rotated = true; ap.pitch = 11; }
    if (!o.onGround && !lo) { lo = { d: (o.y - y0) / FT, ias: o.ias }; ap.pitch = null; ap.ias = 56; ap.pitchBase = 10; ap.hdg = 0; }
    if (lo && o.agl - 1.2 >= 50 * FT) at50 = { d: (o.y - y0) / FT, ias: o.ias };
    run(f.H); if (f.s.crashed) break;
  }
  if (lo) row('Short-field takeoff: ground roll', lo.d.toFixed(0) + ` ft (lift-off ${lo.ias.toFixed(0)} KIAS)`, '960 ft', Math.abs(lo.d - 960) / 960 <= 0.12, 'POH specs, 2,550 lb, sea level, flaps 10');
  else row('Short-field takeoff: ground roll', 'no lift-off', '960 ft', false, f.s.crashed && f.s.crashed.text);
  if (at50) row('Short-field takeoff: total over 50 ft', at50.d.toFixed(0) + ` ft (${at50.ias.toFixed(0)} KIAS at 50 ft)`, '1,630 ft (56 KIAS)', Math.abs(at50.d - 1630) / 1630 <= 0.15, 'POH specs and QRH');
}

// ---------------------------------------------------------------- 4. climb at Vy
function climb(fieldFt) {
  const { f, c, ap, run } = rig({ fieldFt }); f.reset({ x: 0, y: 0, z: 300, hdg: 0, kias: 74, rpm: 2400 }); c.throttle = 1; c.trim = 0.25;
  ap.ias = 74; ap.pitchBase = 7; ap.hdg = 0; run(50);
  let vs = 0, n = 0, ias = 0, rpm = 0; for (let i = 0; i < 20 * 240; i++) { run(f.H); vs += f.s.out.vs; ias += f.s.out.ias; rpm += f.s.out.rpm; n++; }
  return { vs: vs / n, ias: ias / n, rpm: rpm / n, rud: c.rud };
}
if (want('climb')) {
  const cl = climb(0); row('Climb at Vy 74 KIAS, full throttle, sea level', `${cl.vs.toFixed(0)} ft/min (${cl.ias.toFixed(0)} KIAS, ${cl.rpm.toFixed(0)} RPM)`, '730 ft/min', Math.abs(cl.vs - 730) / 730 <= 0.12, 'POH specs');
  row('Right rudder the test pilot holds in that climb', (cl.rud * 100).toFixed(0) + ' % of travel', 'some right rudder', cl.rud > 0, 'left-turning tendencies');
}

// ---------------------------------------------------------------- 5. cruise
if (want('cruise')) {
  const { f, c, ap, run } = rig({ fieldFt: 0 }); f.reset({ x: 0, y: 0, z: 8500 * FT, hdg: 0, kias: 105, rpm: 2550 }); c.throttle = 1; c.trim = -0.3;
  ap.alt = 8500; ap.pitchBase = 0; ap.hdg = 0;
  // find the throttle that gives 75% power (135 BHP), level at 8,500 ft
  for (let k = 0; k < 40; k++) { run(6); const e = f.s.out.bhp - 135; c.throttle = clamp(c.throttle - e * 0.002, 0.2, 1); }
  run(60); let tas = 0, n = 0, bhp = 0, rpm = 0; for (let i = 0; i < 20 * 240; i++) { run(f.H); tas += f.s.out.tas; bhp += f.s.out.bhp; rpm += f.s.out.rpm; n++; }
  row('Cruise at 8,500 ft, 75% power', `${(tas / n).toFixed(0)} KTAS (${(bhp / n).toFixed(0)} BHP, ${(rpm / n).toFixed(0)} RPM)`, '124 KTAS', Math.abs(tas / n - 124) <= 6, 'POH specs');
  const full = (() => { c.throttle = 1; run(90); return f.s.out; })();
  row('Full throttle, level at 8,500 ft', `${full.tas.toFixed(0)} KTAS, ${full.rpm.toFixed(0)} RPM`, 'below 2,700 RPM red line', full.rpm <= 2700, 'informational');
}

// ---------------------------------------------------------------- glide, power at idle (the POH figure is with the propeller windmilling)
if (want('glide')) {
  const { f, c, ap, run } = rig(); f.reset({ x: 0, y: 0, z: 2500, hdg: 0, kias: 68, rpm: 1200 }); c.throttle = 0; ap.ias = 68; ap.pitchBase = -2; run(80);
  let n = 0, vs = 0, gs = 0, ias = 0, rpm = 0; run(30, (o) => { n++; vs += o.vs; gs += o.gs; ias += o.ias; rpm += o.rpm; return false; });
  const ratio = gs / n * 101.27 / (-vs / n), nm = ratio * 1000 / 6076;
  row('Glide at 68 KIAS, flaps up, throttle closed, no wind', `${nm.toFixed(2)} nm per 1,000 ft (${(vs / n).toFixed(0)} ft/min, ${(rpm / n).toFixed(0)} RPM)`, 'POH Fig. 3-1 is a chart (not read as numbers); often quoted as about 1.5', null, 'POH Section 3, Figure 3-1 conditions read: 68 KIAS, propeller windmilling, flaps up, zero wind. Here the engine idles.');
}

// ---------------------------------------------------------------- 6. short-field landing
if (want('landing')) {
  const { f, c, ap, run } = rig(); const y50 = -(50 * FT) / Math.tan(3 * Math.PI / 180);
  f.reset({ x: 0, y: y50 - 600, z: 50 * FT + 600 * Math.tan(3 * Math.PI / 180) + 1.2, hdg: 0, kias: 61, rpm: 1700, flaps: 30, pitch: -1 }); c.flaps = 30; c.throttle = 0.3; c.trim = 0.55;
  ap.hdg = 0; ap.ias = 61; ap.pitchBase = -2;
  let at50 = null, td = null, stop = null; const tgt = (y) => Math.max(0, -y) * Math.tan(3 * Math.PI / 180) + 1.2;
  for (let i = 0; i < 240 * 120 && !stop; i++) {
    const o = f.s.out;
    if (!td) {
      // on the 3 degree path at 61 KIAS with power; at 50 ft power off; flare from about 15 ft to hold the main wheels off until they settle
      const hft = (o.agl - 1.2) / FT;
      if (hft > 50) { c.throttle = clamp(c.throttle + 0.0004 * (tgt(o.y) - o.agl) * 4 - 0.0002 * (o.vs + 320) / 50, 0, 1); }
      else { if (!at50) { at50 = { y: o.y, ias: o.ias }; ap.ias = null; ap.vs = -330; ap.pitchBase = -2; } c.throttle = 0; ap.vs = hft > 15 ? -330 : -330 + (15 - hft) / 15 * 250; }
      if (o.mains > 0) { td = { y: o.y, ias: o.ias, fpm: f.s.lastTd ? f.s.lastTd.fpm : null, t: f.s.t }; ap.vs = null; ap.pitch = null; ap.hdg = null; }
    } else {
      const br = f.s.t - td.t > 1.5 ? 1 : 0; c.brakeL = c.brakeR = br; c.elev = clamp(c.elev - 0.002, br ? 0.3 : 0, 1); c.rud = clamp(0.12 * wrap(-o.hdg) - 0.06 * o.x, -1, 1); c.ail = 0;
      if (o.gs < 0.3) stop = { y: o.y };
    }
    run(f.H); if (f.s.crashed) break;
  }
  if (td && stop) {
    row('Short-field landing: ground roll, maximum braking', ((stop.y - td.y) / FT).toFixed(0) + ` ft (touchdown ${td.ias.toFixed(0)} KIAS, ${td.fpm != null ? td.fpm.toFixed(0) : '?'} ft/min)`, '575 ft', Math.abs((stop.y - td.y) / FT - 575) / 575 <= 0.15, 'POH specs, flaps 30, 61 KIAS');
    row('Short-field landing: total from 50 ft', ((stop.y - at50.y) / FT).toFixed(0) + ` ft (${at50.ias.toFixed(0)} KIAS at 50 ft)`, '1,335 ft', Math.abs((stop.y - at50.y) / FT - 1335) / 1335 <= 0.2, 'POH specs');
  } else row('Short-field landing', 'did not finish', '575 ft', false, f.s.crashed ? f.s.crashed.text : '');
}

// ---------------------------------------------------------------- 7. handling numbers (no POH figure: reported, not scored)
if (want('handling')) {
  { const { f, c, ap, run } = rig(); f.reset({ x: 0, y: 0, z: 900, hdg: 0, kias: 90, rpm: 2300 }); c.throttle = 0.62; ap.pitch = 1; run(5); ap.pitch = 1;
    const b0 = f.s.out.bank; c.ail = 1; let t = 0; const t0 = f.s.t; ap.bank = null;
    const fdm = f; const n = 240 * 4; let maxP = 0; for (let i = 0; i < n; i++) { fdm.step(fdm.H, c); maxP = Math.max(maxP, fdm.s.w[0] * 180 / Math.PI); if (fdm.s.out.bank - b0 >= 30 && !t) t = fdm.s.t - t0; }
    row('Roll rate, full aileron at 90 KIAS', `${maxP.toFixed(0)} deg/s; 0 to 30 deg bank in ${t.toFixed(1)} s`, 'no POH figure', null, 'reported only'); }
  // hands-off stability: trimmed for 90 KIAS, then hands off for 60 s
  { const { f, c, ap, run } = rig({ fieldFt: 1450 }); f.reset({ x: 0, y: 0, z: 600, hdg: 0, kias: 90, rpm: 2300 }); c.throttle = 0.6; ap.alt = 1450 + 1969; ap.hdg = 0; run(40);
    // trim: move the trim until the yoke is at neutral, as a pilot does
    for (let k = 0; k < 300; k++) { run(0.2); c.trim = clamp(c.trim + (c.elev > 0 ? 0.004 : -0.004) * Math.min(1, Math.abs(c.elev) * 20), -1, 1); }
    const trimmedElev = c.elev; ap.alt = null; ap.hdg = null; ap.pitch = null; ap.yawDamp = false; c.elev = 0; c.ail = 0; c.rud = 0;
    const s0 = { ...f.s.out }; let maxDa = 0; for (let i = 0; i < 60 * 240; i++) { f.step(f.H, c); maxDa = Math.max(maxDa, Math.abs(f.s.out.altFt - s0.altFt)); }
    const o = f.s.out;
    row(`Trimmed level (60% throttle, ${s0.ias.toFixed(0)} KIAS), then hands off for 60 s`, `alt within ${maxDa.toFixed(0)} ft; heading ${wrap(o.hdg - s0.hdg).toFixed(0)} deg; bank ${o.bank.toFixed(0)} deg`, 'stays roughly level', maxDa < 250 && Math.abs(o.bank) < 20, `trim ${(c.trim * 100).toFixed(0)}%, yoke before release ${(trimmedElev * 100).toFixed(1)}%`); }
  // taxi: speed at 1,000 RPM on pavement and the tightest turn with full rudder at walking pace
  { const { f, c, run } = rig({ fieldFt: 1450 }); f.reset({ x: 0, y: 0, hdg: 0 }); c.throttle = 0.15; run(30); const v = f.s.out.gs, rpm = f.s.out.rpm;
    row('Taxi: speed after 30 s at about 1,000 RPM', `${v.toFixed(1)} kt at ${rpm.toFixed(0)} RPM (keeps rising)`, 'brakes or less power needed', null, 'POH Section 4: 800 to 1,000 RPM recommended for ground operations');
    c.throttle = 0; c.brakeL = c.brakeR = 0.4; run(20, (o) => o.gs < 3.2); c.brakeL = c.brakeR = 0; c.throttle = 0.06;
    c.rud = 1; const pts = []; run(30, () => { pts.push([f.s.out.x, f.s.out.y]); return false; });
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); const d = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
    row('Taxi: turn with full rudder (nose wheel 10 deg)', `circle about ${d.toFixed(0)} m across at ${f.s.out.gs.toFixed(1)} kt`, 'POH turning diameter not read', null, 'nose wheel steering only, no brakes'); }
}

// ---------------------------------------------------------------- 8. the same flight at 30, 60 and 144 frames per second
if (want('fps')) {
  const script = (t) => ({ throttle: t < 2 ? 0.3 : 1, elev: t > 22 ? 0.45 : 0, ail: t > 35 && t < 37 ? -0.5 : 0, rud: t > 4 && t < 6 ? 0.4 : 0.05, trim: 0.15, flaps: 10, brakeL: 0, brakeR: 0, park: false });
  const fly = (fps) => { const f = createFDM({ fieldFt: 1450 }); f.reset({ x: 0, y: 0, hdg: 0 }); const dt = 1 / fps; let t = 0; for (let i = 0; i < 45 * fps; i++) { f.advance(dt, () => script(f.s.t)); t += dt; } return f.s.out; };
  const a = fly(30), b = fly(60), c2 = fly(144);
  const dPos = Math.max(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), Math.hypot(c2.x - b.x, c2.y - b.y, c2.z - b.z));
  row('Same 45 s flight at 30, 60 and 144 frames/s', `positions differ by ${dPos.toExponential(1)} m`, 'identical (fixed 240 Hz step)', dPos < 0.05, `at 60 fps: ${b.ias.toFixed(0)} KIAS, ${b.agl.toFixed(0)} m up, heading ${b.hdg.toFixed(0)}`);
}

// ---------------------------------------------------------------- write the table
const pass = rows.filter((r) => r.ok === true).length, fail = rows.filter((r) => r.ok === false).length;
console.log(`\n${pass} pass, ${fail} fail, ${rows.length - pass - fail} reported`);
if (!ONLY.length) {
  const md = ['# Test Yourself flight model: measured against the Cessna 172S POH', '', 'Written by `walkaround/check-ty.mjs`. 2,550 lb, ISA, no wind unless the row says otherwise. A scripted test pilot flies each row through the same controls the student uses.', '',
    '| Check | Our model | POH / reference | Result | Note |', '|---|---|---|---|---|', ...rows.map((r) => `| ${r.name} | ${r.ours} | ${r.poh} | ${r.ok === true ? 'pass' : r.ok === false ? 'FAIL' : 'reported'} | ${r.note} |`), '',
    `${pass} pass, ${fail} fail, ${rows.length - pass - fail} reported only.`, ''].join('\n');
  fs.mkdirSync('../docs', { recursive: true }); fs.writeFileSync('../docs/test-yourself-fdm.md', md);
}
process.exitCode = fail ? 1 : 0;
