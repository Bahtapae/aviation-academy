// Test Yourself, Stage 2: the radio's logic, without a browser. Builds src/ty/atc.js with esbuild and drives it through
// the situations the brief names: two ramps, a wrong readback (corrected, never granted), an omitted hold short, say again
// after a blocked call, a similar call sign, the wrong frequency, a busy frequency, and hold lines crossed with and
// without a clearance (found from the airplane's position). Run: node tests/ty-atc.mjs
import * as esbuild from '../walkaround/node_modules/esbuild/lib/main.js';
import fs from 'node:fs';
const out = '/tmp/tyatc/atc.mjs';
await esbuild.build({ entryPoints: [new URL('../walkaround/src/ty/atc.js', import.meta.url).pathname], bundle: true, format: 'esm', platform: 'node', outfile: out, loader: { '.json': 'json' }, logLevel: 'error' });
const { createATC, KHZ, L } = await import(out + '?' + Date.now());

let pass = 0, fail = 0; const res = [];
const ok = (name, cond, info = '') => { (cond ? pass++ : fail++); res.push({ name, ok: !!cond, info }); console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${info ? ' — ' + info : ''}`); };

function rig(o) {
  const a = createATC({ seed: 7, ...o }), heard = [], marks = [], noreply = [];
  a.on((ev, d) => { if (ev === 'tx' || ev === 'tune') heard.push({ id: d.id, t: +a.st.t.toFixed(1), heard: d.heard, freq: d.freq }); if (ev === 'mark') marks.push({ id: d.id, res: d.res }); if (ev === 'noreply') noreply.push(d); });
  const w = { x: -205, y: 300, hdg: 90, gs: 0, onGround: true, agl: 0, nose: { x: -202, y: 300 }, where: { kind: 'ramp' }, running: true, power: true, vs: 0, thr: 0.1, clear: false, seen: 0 };
  const run = (sec, f) => { for (let i = 0; i < sec * 10; i++) { if (f) f(i / 10); a.tick(0.1, w); } };
  const until = (pred, max = 120) => { for (let i = 0; i < max * 10; i++) { if (pred()) return true; a.tick(0.1, w); } return false; };
  const has = (k) => a.choices().list.some((c) => c.k === k);
  const say = (k) => { const r = a.choose(k); return r; };
  const quiet = (f) => until(() => !a.air.some((x) => !x.ended && !x.atis && (x.freq === f || x.who === 'me')));   // nothing said or still to be said there
  const lastId = () => heard.filter((h) => h.heard).at(-1)?.id;
  const at = (x, y, hdg = 0, gs = 0, where = { kind: 'taxiway' }, air = null) => { Object.assign(w, { x, y, hdg, gs, where, onGround: !air, agl: air ? air.agl : 0, vs: air ? air.vs || 0 : 0, thr: air ? air.thr ?? 0.5 : w.thr }); const h = hdg * Math.PI / 180; w.nose = { x: x + Math.sin(h) * 2.5, y: y + Math.cos(h) * 2.5 }; };
  return { a, w, heard, marks, noreply, run, until, has, say, quiet, lastId, at };
}
const dec = (a, id) => a.st.decisions[id] || {};

// ---- 1. main ramp: ATIS, busy Ground, call, wrong readback, correction, recover, Tower, the similar call sign, takeoff
{
  const r = rig({ variant: 'main' }), { a } = r;
  r.run(1); a.flip();                       // standby ATIS into the active window
  ok('main: ATIS plays on 125.65', a.st.com.act === KHZ.ATIS && r.heard.some((h) => /^atis/.test(h.id) && h.heard));
  r.until(() => a.st.atis.heard, 80);
  ok('main: ATIS counted only after hearing it through', a.st.atis.heard);
  a.setSby(KHZ.GND); a.flip();
  r.until(() => a.onAir(KHZ.GND), 10);
  ok('main: another airplane is talking on Ground (busy)', !!a.onAir(KHZ.GND), r.lastId());
  r.say('m_gnd_main');
  ok('main: calling over it is marked once ("listen")', dec(a, 'listen').first === 'wrong');
  r.quiet(KHZ.GND); r.run(2);
  ok('main: initial call offered for the main ramp', r.has('m_gnd_main') && r.has('m_gnd_th'));
  r.say('m_gnd_main'); r.until(() => a.st.pending === 'taxi', 30);
  ok('main: taxi clearance "runway three six, taxi via Alpha"', a.st.pending === 'taxi' && r.lastId() === 'g_taxi_main');
  ok('main: the right call is marked correct', dec(a, 'gnd-call').first === 'ok');
  r.say('m_rb_main_18'); r.until(() => r.lastId() === 'g_neg_main', 20);
  ok('main: wrong readback (runway 18) gets "negative, runway three six"', r.lastId() === 'g_neg_main');
  ok('main: wrong readback marked wrong and does not confirm the clearance', dec(a, 'taxi-rb').first === 'wrong' && !a.st.clr.taxi.ok);
  r.quiet(KHZ.GND); r.say('m_rb_main_18'); r.quiet(KHZ.GND); r.run(3);
  ok('main: a second wrong readback is not marked a second time as a new decision', dec(a, 'taxi-rb').first === 'wrong' && dec(a, 'taxi-rb').wrongs === 2);
  r.say('m_rb_main'); r.quiet(KHZ.GND); r.run(1);
  ok('main: recovery — correct readback confirms the taxi clearance', a.st.clr.taxi.ok && dec(a, 'taxi-rb').okAfter && a.st.pending == null);
  // taxi down Alpha to A1 (no hold line crossed)
  r.at(-120, 380, 180, 4); for (let y = 380; y > 12; y -= 2) { r.at(-120, y, 180, 4); a.tick(0.5, r.w); }
  r.at(-60, 8, 90, 2); for (let x = -118; x < -44; x += 1) { r.at(x, 8, 90, 2); a.tick(0.3, r.w); } r.at(-44, 8, 90, 0);
  ok('main: no incursion on the way to A1', !Object.keys(a.st.incursion).length);
  r.say('m_ready'); r.quiet(KHZ.GND); r.run(3);
  ok('main: calling Tower while still on Ground gets "contact Tower"', r.lastId() === 'g_contact_twr' && dec(a, 'twr-call').first === 'wrong');
  a.setSby(KHZ.TWR); a.flip(); r.run(4); r.quiet(KHZ.TWR);
  r.say('m_ready'); r.until(() => a.st.pending === 'hold36', 30);
  ok('main: Tower: hold short of runway three six, landing traffic', r.lastId() === 't_hold36');
  r.say('m_hs36'); r.quiet(KHZ.TWR);
  ok('main: hold short read back', a.st.clr.hold36.ok);
  r.until(() => r.heard.some((h) => h.id === 'ak_rb'), 30); r.until(() => a.st.trap == null, 30);
  ok('main: similar call sign (One Two Seven Alpha Victor cleared to land) — doing nothing is marked right', dec(a, 'trap-3ak').first === 'ok');
  ok('main: One Two Seven Alpha Victor\'s clearance never became yours', !a.st.clr.tko && !a.st.clr.land);
  r.until(() => a.st.pending === 'luaw', 90);
  ok('main: "line up and wait" only after One Two Seven Alpha Victor is off the runway', ['clear', 'taxi', 'gone'].includes(a.st.ak.phase) && r.lastId() === 't_luaw' && !a.st.clr.tko);
  r.say('m_rb_tko_as_hold'); r.until(() => r.lastId() === 't_neg_luaw', 20); r.quiet(KHZ.TWR);
  ok('main: reading back "line up and wait" as a takeoff clearance is marked wrong and corrected', dec(a, 'luaw-rb').first === 'wrong' && !a.st.clr.luaw.ok && !a.st.clr.tko);
  r.say('m_luaw'); r.quiet(KHZ.TWR); r.run(1);
  ok('main: line up and wait read back', a.st.clr.luaw.ok && dec(a, 'luaw-rb').okAfter);
  for (let x = -44; x < -20; x += 1) { r.at(x, 8, 90, 3); a.tick(0.3, r.w); }
  ok('main: crossing the A1 hold line on a confirmed "line up and wait" is fine', !Object.keys(a.st.incursion).length && a.st.events.some((e) => e.kind === 'hold' && e.ok));
  ok('main: no takeoff clearance while still turning onto the runway', !a.st.clr.tko);
  r.at(0, 30, 0, 0, { kind: 'runway', id: '18/36' }); r.until(() => a.st.pending === 'tko', 30);
  ok('main: lined up and stopped: then "cleared for takeoff"', r.lastId() === 't_tko' && dec(a, 'luaw-roll').first == null);
  r.say('m_tko_right'); r.until(() => r.lastId() === 't_neg_tko', 20); r.quiet(KHZ.TWR);
  ok('main: wrong takeoff readback (right traffic) corrected, not confirmed', !a.st.clr.tko.ok && dec(a, 'tko-rb').first === 'wrong');
  r.say('m_tko'); r.quiet(KHZ.TWR); r.run(1);
  ok('main: takeoff clearance confirmed', a.st.clr.tko.ok);
}

// ---- 1b. rolling on "line up and wait" is caught from the airplane's speed on the runway
{
  const r = rig({ variant: 'main' }), { a } = r;
  a.preset({ com: { act: KHZ.TWR, sby: KHZ.GND }, cleared: 'depart' }); r.at(-44, 8, 90, 0); r.run(1);
  r.say('m_ready'); r.until(() => a.st.pending === 'hold36', 30); r.say('m_hs36'); r.quiet(KHZ.TWR);
  r.until(() => a.st.pending === 'luaw', 120); r.say('m_luaw'); r.quiet(KHZ.TWR);
  for (let x = -44; x < -2; x += 2) { r.at(x, 8 + (x + 44) * 0.5, 60, 4); a.tick(0.3, r.w); }
  r.at(0, 30, 0, 18, { kind: 'runway', id: '18/36' }); r.run(2);
  ok('luaw: starting the takeoff roll without "cleared for takeoff" is marked wrong; Tower says hold position', dec(a, 'luaw-roll').first === 'wrong' && r.heard.some((h) => h.id === 't_holdpos'));
}

// ---- 2. T-hangars: hold short of 27 omitted, "read back hold instructions", the crossing at Charlie
{
  const r = rig({ variant: 'th' }), { a } = r;
  r.at(-520, 1228, 90, 0, { kind: 'ramp' });
  a.setSby(KHZ.GND); a.flip(); r.until(() => !a.onAir(KHZ.GND) && a.st.tgDone && !a.air.some((x) => x.freq === KHZ.GND && !x.ended), 40);
  ok('th: the initial call offers the T-hangars and the main ramp', r.has('m_gnd_th') && r.has('m_gnd_main'));
  r.say('m_gnd_main'); r.until(() => r.lastId() === 'g_verify_th', 20); r.quiet(KHZ.GND);
  ok('th: saying the wrong ramp gets "verify your position", no clearance', r.lastId() === 'g_verify_th' && !a.st.clr.taxi && dec(a, 'gnd-call').first === 'wrong');
  r.say('m_gnd_th'); r.until(() => a.st.pending === 'taxi', 30);
  ok('th: no ATIS: Ground reads you the information, with the route via Charlie, Alpha, hold short of 27', r.lastId() === 'g_taxi_th');
  r.say('m_rb_th_nohs'); r.until(() => r.lastId() === 'g_readhold', 20); r.quiet(KHZ.GND);
  ok('th: omitting the hold short gets "read back hold instructions"', r.lastId() === 'g_readhold' && a.st.pending === 'taxihold' && !a.st.clr.taxi.ok);
  ok('th: the hold short choices are offered now', r.has('m_hs27') && r.has('m_hs36'));
  r.say('m_hs36'); r.until(() => r.lastId() === 'g_neg_hold27', 20); r.quiet(KHZ.GND);
  ok('th: wrong runway in the hold short is corrected', r.lastId() === 'g_neg_hold27' && !a.st.clr.taxi.ok);
  r.say('m_hs27'); r.quiet(KHZ.GND); r.run(1);
  ok('th: hold short of 27 confirmed', a.st.clr.taxi.ok && a.st.pending == null);
  // taxi south on Charlie and stop at the hold line north of 27
  for (let y = 1210; y > 1046; y -= 2) { r.at(-470, y, 180, 4); a.tick(0.4, r.w); }
  r.at(-470, 1046, 180, 0); r.until(() => a.st.pending === 'cross', 20);
  ok('th: stopped at the hold line, Ground clears the crossing at Charlie', r.lastId() === 'g_cross');
  r.say('m_cross_c'); r.quiet(KHZ.GND);
  for (let y = 1046; y > 950; y -= 1.5) { r.at(-470, y, 180, 4); a.tick(0.3, r.w); }
  ok('th: crossing 27 after the readback: no incursion', !Object.keys(a.st.incursion).length);
}

// ---- 3. incursion at 27 without the crossing clearance, found from the position
{
  const r = rig({ variant: 'th' }), { a } = r;
  r.at(-520, 1228, 90, 0, { kind: 'ramp' }); a.setSby(KHZ.GND); a.flip(); r.until(() => a.st.tgDone && !a.air.some((x) => x.freq === KHZ.GND && !x.ended), 40);
  r.say('m_gnd_th'); r.until(() => a.st.pending === 'taxi', 30); r.say('m_rb_th'); r.quiet(KHZ.GND);
  for (let y = 1210; y > 980; y -= 2) { r.at(-470, y, 180, 5); a.tick(0.4, r.w); }
  r.run(4);
  ok('incursion: crossing 27 without a crossing clearance is detected and marked', dec(a, 'hold-9/27').first === 'wrong' && a.st.incursion['9/27@C']);
  ok('incursion: Ground says "hold position ... without a clearance"', r.heard.some((h) => h.id === 'g_incur27'));
}

// ---- 4. blocked taxi clearance: say again is right; a guess is not counted as right
{
  const r = rig({ variant: 'main', blocked: true }), { a } = r;
  a.flip(); r.until(() => a.st.atis.heard, 80); a.setSby(KHZ.GND); a.flip(); r.until(() => a.st.tgDone && !a.air.some((x) => x.freq === KHZ.GND && !x.ended), 40);
  r.say('m_gnd_main'); r.until(() => a.st.pending === 'taxi', 30);
  ok('blocked: the clearance was cut off and not heard in full', a.st.clr.taxi && !a.st.clr.taxi.heardFull);
  r.say('m_sayagain'); r.until(() => r.heard.filter((h) => h.id === 'g_taxi_main').length === 2, 20); r.quiet(KHZ.GND);
  ok('blocked: "say again" is right and Ground repeats it', dec(a, 'sayagain').first === 'ok');
  r.say('m_rb_main'); r.quiet(KHZ.GND);
  ok('blocked: readback after the repeat confirms it', a.st.clr.taxi.ok && dec(a, 'taxi-rb').first === 'ok');
}

// ---- 5. wrong frequencies: Tower answers consistently; the ATIS frequency answers nothing
{
  const r = rig({ variant: 'main' }), { a } = r;
  r.run(1);   // active 118.30 (Tower), as left from the last flight
  r.say('m_gnd_main'); r.until(() => r.lastId() === 't_contact_gnd', 20);
  ok('freq: calling Ground on the Tower frequency: Tower says "contact Ground one two one point seven"', r.lastId() === 't_contact_gnd' && dec(a, 'gnd-call').first === 'wrong');
  r.quiet(KHZ.TWR); a.flip(); r.run(1); const n = r.heard.length;
  r.say('m_gnd_main'); r.run(12);
  ok('freq: on the ATIS frequency nobody answers', r.noreply.length >= 1 && !r.heard.slice(n).some((h) => h.id.startsWith('g_')));
}

// ---- 6. the similar call sign taken: marked wrong, Tower corrects; entering the runway is an incursion with a go-around
{
  const r = rig({ variant: 'main' }), { a } = r;
  a.preset({ com: { act: KHZ.TWR, sby: KHZ.GND } }); a.st.atis.heard = true; a.st.clr.taxi = { issued: 0, ok: true, heardFull: true }; a.st.called.gnd = true; a.st.tgDone = a.st.keDone = true;
  r.at(-44, 8, 90, 0); r.run(1);
  r.say('m_ready'); r.until(() => a.st.pending === 'hold36', 30); r.say('m_hs36'); r.quiet(KHZ.TWR);
  r.until(() => a.st.trap, 30);
  ok('trap: the tempting readback is offered', r.has('m_land36'));
  r.say('m_land36'); r.until(() => r.lastId() === 't_not_you', 20);
  ok('trap: taking One Two Seven Alpha Victor\'s clearance is marked wrong and corrected', dec(a, 'trap-3ak').first === 'wrong' && r.lastId() === 't_not_you');
  for (let x = -44; x < -20; x += 1) { r.at(x, 8, 90, 3); a.tick(0.3, r.w); }
  r.run(3);
  ok('trap: crossing the A1 hold line without a takeoff clearance is a runway incursion', dec(a, 'hold-18/36').first === 'wrong');
  ok('trap: One Two Seven Alpha Victor is sent around', a.st.ak.phase === 'ga' || a.st.ak.phase === 'gone' || r.heard.some((h) => h.id === 't_ak_ga'));
}

// ---------------------------------------------------------------- Stage 3: the pattern, the traffic, the go-around, the way back
const clockOf = (a, tr, w) => { const b = (Math.atan2(tr.x - w.x, tr.y - w.y) * 180 / Math.PI + 360) % 360, rel = ((b - w.hdg + 540) % 360) - 180; return { rel, clock: ((Math.round(rel / 30) + 11) % 12) + 1, d: Math.hypot(tr.x - w.x, tr.y - w.y) }; };
// fly the airplane along a list of [x, y, hdg, agl] points (straight lines, 40 m/s), the radio ticking at 10 Hz
function fly(r, pts, o = {}) {
  const { a } = r;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0, h0, z0] = pts[i], [x1, y1, h1, z1] = pts[i + 1], d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(d / (o.v || 40) * 10));
    for (let k = 0; k < n; k++) { const f = k / n; r.at(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, f < 0.5 ? h0 : h1, 80, { kind: 'grass' }, { agl: z0 + (z1 - z0) * f, vs: (z1 - z0) / Math.max(0.1, d / (o.v || 40)), thr: o.thr ?? 0.45 }); if (o.each) o.each(); a.tick(0.1, r.w); if (o.stop && o.stop()) return true; }
  }
  return false;
}
// ---- 7. main: the Skylane traffic call (where Tower says it is), "traffic in sight" only once seen, follow, landing clearance
{
  const r = rig({ mission: { ramp: 'main', trf: 'ke' } }), { a } = r;
  a.preset({ com: { act: KHZ.TWR, sby: KHZ.GND }, cleared: 'air' });
  fly(r, [[-1100, 1300, 180, 305], [-1100, 860, 180, 305]], { stop: () => !!a.st.trf });
  const tr = a.st.trf, c = clockOf(a, tr, r.w);
  ok('traffic: on the downwind Tower calls "twelve o\'clock, one mile, a Skylane turning left base"', r.heard.some((h) => h.id === 't_trf_ke') || a.air.some((x) => x.id === 't_trf_ke'));
  ok('traffic: the Skylane is placed where the call says: 12 o\'clock, about one mile, below you', c.clock === 12 && c.d > 1600 && c.d < 2100 && tr.z < 300, `clock ${c.clock} (${c.rel.toFixed(0)} deg), ${c.d.toFixed(0)} m, ${tr.z.toFixed(0)} m above the field`);
  r.until(() => a.st.pending === 'trf', 20);
  r.w.seen = 0; r.say('m_tis'); r.quiet(KHZ.TWR);
  ok('traffic: "traffic in sight" before it was ever in view is marked wrong (Tower cannot know: it says follow)', dec(a, 'trf').first === 'wrong' && r.heard.some((h) => h.id === 't_follow_ke'));
  r.until(() => a.st.pending === 'follow', 10); r.say('m_follow_ke'); r.quiet(KHZ.TWR);
  ok('traffic: the Skylane is then cleared to land on the frequency (you hear it)', r.heard.some((h) => h.id === 't_ke_land') && r.heard.some((h) => h.id === 'ke_rb_land'));
  // keep flying the downwind until the Skylane has landed; then the landing clearance
  let landAt = null; fly(r, [[-1100, 860, 180, 305], [-1100, -1500, 180, 305]], { v: 46, stop: () => { if (a.st.clr.land && landAt == null) landAt = { y: r.w.y, tr: a.st.trf.phase }; return a.st.pending === 'land'; } });
  ok('traffic: "cleared to land" only after the Skylane has touched down', !!landAt && landAt.tr !== 'air', landAt ? `issued at y ${landAt.y.toFixed(0)} with the Skylane ${landAt.tr}` : 'never');
  r.say('m_land36'); r.quiet(KHZ.TWR);
  ok('traffic: landing clearance read back', a.st.clr.land.ok);
  fly(r, [[-1100, -1500, 90, 200], [0, -1500, 0, 150], [0, -300, 0, 20], [0, -40, 0, 8]], { v: 36 });
  ok('traffic: the Skylane is off the runway before you reach the threshold: no go-around', !a.st.ga.ordered && ['exit', 'gone'].includes(a.st.trf.phase), a.st.trf.phase);
  // touchdown, rollout: "turn left next taxiway, contact Ground"; clear of the runway at A3
  r.at(0, 200, 0, 50, { kind: 'runway', id: '18/36' }); a.tick(0.1, r.w);
  ok('landing: the touchdown is recorded, with the clearance', a.st.phase === 'landed' && !dec(a, 'land-noclr').first);
  for (let y = 200; y < 600; y += 3) { r.at(0, y, 0, Math.max(8, 50 - (y - 200) / 8), { kind: 'runway', id: '18/36' }); a.tick(0.1, r.w); }
  r.until(() => a.st.pending === 'exit', 20);
  ok('landing: slowing down, Tower says "turn left next taxiway, contact Ground point seven"', r.lastId() === 't_exit');
  r.say('m_exit_right'); r.until(() => r.heard.filter((h) => h.id === 't_exit').length === 2, 20); r.quiet(KHZ.TWR);
  ok('landing: "right next taxiway" is marked wrong and Tower repeats', dec(a, 'exit-rb').first === 'wrong');
  r.say('m_exit_rb'); r.quiet(KHZ.TWR);
  for (let x = 0; x > -46; x -= 1) { r.at(x, 640, 270, 5, x > -15 ? { kind: 'runway', id: '18/36' } : { kind: 'taxiway', id: 'A3' }); r.w.clear = x < -44; a.tick(0.2, r.w); }
  ok('landing: clear of the runway only when every part is past the hold line', a.st.phase === 'in' && a.st.exitAt === 'A3');
  r.at(-48, 640, 270, 0, { kind: 'taxiway', id: 'A3' });
  ok('taxi in: the Ground call offers where you left the runway', r.has('m_in_A3_main'));
  r.say('m_in_A3_main'); r.quiet(KHZ.TWR); r.run(2);
  ok('taxi in: calling Ground while still on Tower: Tower says contact Ground', dec(a, 'gnd-in').first === 'wrong' && r.lastId() === 't_contact_gnd');
  a.setSby(KHZ.GND); a.flip(); r.run(1);
  r.say('m_in_A4_main'); r.until(() => r.lastId() === 'g_verify_pos', 20); r.quiet(KHZ.GND);
  ok('taxi in: saying the wrong taxiway gets "verify your position"', r.lastId() === 'g_verify_pos' && !a.st.clr.taxiIn);
  r.say('m_in_A3_main'); r.until(() => a.st.pending === 'taxiin', 20);
  ok('taxi in: Ground: "taxi to the ramp via Alpha"', r.lastId() === 'g_in_main');
  r.say('m_rb_in_main'); r.quiet(KHZ.GND);
  ok('taxi in: readback confirms the route', a.st.clr.taxiIn.ok);
  for (let x = -48; x > -118; x -= 2) { r.at(x, 640, 270, 4, { kind: 'taxiway', id: 'A3' }); a.tick(0.3, r.w); }
  for (let y = 640; y > 400; y -= 3) { r.at(-120, y, 180, 4, { kind: 'taxiway', id: 'A' }); a.tick(0.3, r.w); }
  ok('taxi in: turning left onto Alpha at A3 (south, to the ramp) is on the route: no mark', !dec(a, 'route').first);
}
// ---- 8. "negative contact" (honest) gets "extend downwind"; turning base early is noted; Tower calls the base
{
  const r = rig({ mission: { ramp: 'main', trf: 'ke' } }), { a } = r;
  a.preset({ com: { act: KHZ.TWR, sby: KHZ.GND }, cleared: 'air' });
  fly(r, [[-1100, 1300, 180, 305], [-1100, 860, 180, 305]], { stop: () => !!a.st.trf }); r.until(() => a.st.pending === 'trf', 20);
  r.w.seen = 0; r.say('m_negc'); r.until(() => a.st.pending === 'extend', 20);
  ok('negative contact: honest answer is right; Tower: "extend downwind, I will call your base"', dec(a, 'trf').first === 'ok' && r.lastId() === 't_extend');
  r.say('m_extend'); r.quiet(KHZ.TWR);
  fly(r, [[-1100, 860, 180, 305], [-1100, 250, 180, 305], [-800, 250, 90, 280]], {});
  if (process.env.DEBUG) console.log('extend debug', a.st.extend, !!a.st.clr.land, a.st.leg, a.st.trf.phase, JSON.stringify(a.st.decisions.extend), a.st.pending);
  ok('negative contact: turning base before Tower calls it is marked', dec(a, 'extend').first === 'wrong');
  fly(r, [[-800, 250, 180, 280], [-1100, -2500, 180, 280]], { stop: () => a.st.pending === 'baseclr' });
  ok('negative contact: once the Skylane has landed, Tower: "turn left base, runway three six, cleared to land"', a.st.pending === 'baseclr' && r.lastId() === 't_base_clr' && a.st.trf.phase !== 'air');
}
// ---- 9. the occupied runway: a Skyhawk lands ahead and stops; going around before Tower says so is credited
{
  const r = rig({ mission: { ramp: 'main', trf: 'sk', occupied: true } }), { a } = r;
  a.preset({ com: { act: KHZ.TWR, sby: KHZ.GND }, cleared: 'air' });
  fly(r, [[-1100, 1300, 180, 305], [-1100, 860, 180, 305]], { stop: () => !!a.st.trf });
  const c = clockOf(a, a.st.trf, r.w);
  ok('occupied: Tower calls "eleven o\'clock, one mile, a Skyhawk on final" and it is there', c.clock === 11 && c.d > 1300 && c.d < 2800 && Math.abs(a.st.trf.x) < 1, `clock ${c.clock} (${c.rel.toFixed(0)} deg), ${c.d.toFixed(0)} m`);
  r.until(() => a.st.pending === 'trf', 20); r.w.seen = 2; a.tick(0.1, r.w); r.say('m_tis'); r.until(() => a.st.pending === 'follow', 20); r.say('m_follow_sk'); r.quiet(KHZ.TWR);
  ok('occupied: "traffic in sight" after seeing it is right', dec(a, 'trf').first === 'ok');
  fly(r, [[-1100, 860, 180, 305], [-1100, -1200, 180, 305]], { v: 46, stop: () => a.st.pending === 'land' });
  ok('occupied: cleared to land once the Skyhawk has touched down (Tower expects it to turn off)', a.st.pending === 'land' && a.st.trf.phase !== 'air');
  r.say('m_land36'); r.quiet(KHZ.TWR);
  fly(r, [[-1100, -1200, 90, 250], [0, -1500, 0, 160], [0, -1300, 0, 140]], { v: 36 });
  ok('occupied: the Skyhawk stopped on the runway and said so on the frequency', a.st.trf.phase === 'stopped' && r.heard.some((h) => h.id === 'sk_flat'), `${a.st.trf.phase} at y ${a.st.trf.y.toFixed(0)}`);
  // full power and climb at 400 ft, before Tower says anything
  fly(r, [[0, -1300, 0, 130], [0, -600, 0, 200]], { v: 34, thr: 1, stop: () => a.st.ga.active });
  ok('occupied: your own go-around before Tower\'s instruction is credited', dec(a, 'occupied').first === 'ok' && !a.st.ga.ordered, JSON.stringify(dec(a, 'occupied').notes));
  ok('occupied: "going around" is offered to tell Tower', r.has('m_ga'));
  r.quiet(KHZ.TWR); r.say('m_ga'); r.until(() => a.st.pending === 'lct', 20); r.say('m_lct'); r.quiet(KHZ.TWR);
  if (process.env.DEBUG) console.log('ga debug', JSON.stringify(a.st.ga), a.st.pending, JSON.stringify(dec(a, 'ga-call')), r.heard.slice(-6).map((h) => h.id).join(' '));
  ok('occupied: Tower: "roger, make left closed traffic"', r.heard.some((h) => h.id === 't_ga_ack') && dec(a, 'ga-call').first === 'ok');
  fly(r, [[0, -600, 0, 200], [0, 1700, 0, 300], [-1100, 1700, 270, 305], [-1100, 600, 180, 305], [-1100, -600, 180, 305]], { v: 40, stop: () => a.st.pending === 'land' });
  ok('occupied: the Skyhawk is towed off; on the next downwind a new landing clearance', a.st.pending === 'land' && a.st.trf.phase === 'gone');
}
// ---- 10. the occupied runway, and the pilot keeps coming: Tower sends you around; landing anyway is marked
{
  const r = rig({ mission: { ramp: 'main', trf: 'sk', occupied: true } }), { a } = r;
  a.preset({ com: { act: KHZ.TWR, sby: KHZ.GND }, cleared: 'land' });
  r.at(0, -2400, 0, 65, { kind: 'grass' }, { agl: 126, vs: -1.7, thr: 0.3 }); r.until(() => a.st.trf.phase === 'stopped', 60);
  fly(r, [[0, -2400, 0, 126], [0, -900, 0, 60]], { v: 33, stop: () => a.air.some((x) => x.id === 't_ga_occ') });
  ok('occupied: Tower: "go around, aircraft on the runway" on the final', a.air.some((x) => x.id === 't_ga_occ') || r.heard.some((h) => h.id === 't_ga_occ'), `y ${r.w.y.toFixed(0)}, agl ${r.w.agl.toFixed(0)}`);
  fly(r, [[0, r.w.y, 0, r.w.agl], [0, 150, 0, 2]], { v: 33, thr: 0.2 });
  r.at(0, 160, 0, 55, { kind: 'runway', id: '18/36' }); a.tick(0.1, r.w);
  ok('occupied: landing anyway is marked: ignored the go-around, landed on an occupied runway', dec(a, 'ga-comply').first === 'wrong' && dec(a, 'occupied').first === 'wrong');
}
// ---- 11. a wrong turn on the way out (A2 leads onto the runway): Ground stops you and gives the route again
{
  const r = rig({ variant: 'main' }), { a } = r;
  a.preset({ com: { act: KHZ.GND, sby: KHZ.TWR } }); a.st.atis.heard = true; a.st.tgDone = true; r.run(1);
  r.say('m_gnd_main'); r.until(() => a.st.pending === 'taxi', 30); r.say('m_rb_main'); r.quiet(KHZ.GND);
  for (let y = 380; y > 332; y -= 2) { r.at(-120, y, 180, 4, { kind: 'taxiway', id: 'A' }); a.tick(0.3, r.w); }
  for (let x = -120; x > -125 && x < -90; x += 2) { r.at(x, 330, 90, 4, { kind: 'taxiway', id: x > -110 ? 'A2' : 'A' }); a.tick(0.3, r.w); }
  r.run(2);
  ok('wrong turn: taxiing into A2 is off the route: marked, Ground "hold position, that taxiway is not on your route"', dec(a, 'route').first === 'wrong' && r.heard.some((h) => h.id === 'g_offroute'));
  r.at(-92, 330, 90, 0, { kind: 'taxiway', id: 'A2' }); r.until(() => a.st.pending === 'taxi', 30);
  ok('wrong turn: stopped, Ground gives the route again and wants it read back', r.lastId() === 'g_neg_main' && !a.st.clr.taxi.ok);
  ok('wrong turn: no hold line was crossed (the A2 line is 54 m further)', !Object.keys(a.st.incursion).length);
}
// ---- 12. the surprise: hold short of Alpha for the Cessna northbound on it; entering Alpha anyway is caught
{
  const r = rig({ mission: { ramp: 'main', surprise: 'reroute' } }), { a } = r;
  a.preset({ com: { act: KHZ.GND, sby: KHZ.TWR } }); a.st.atis.heard = true; a.st.tgDone = true; r.run(1);
  r.say('m_gnd_main'); r.until(() => a.st.pending === 'taxi', 30); r.say('m_rb_main'); r.quiet(KHZ.GND);
  r.at(-175, 320, 0, 4, { kind: 'taxilane', id: 'lane ramp' }); r.until(() => a.st.pending === 'hsa', 40);
  ok('reroute: Cessna 55TG turns off at A2; Ground: "hold short of Alpha, Cessna traffic northbound on Alpha"', r.lastId() === 'g_hs_a' && a.st.rr && a.st.rr.phase === 'taxi');
  r.say('m_hs_a'); r.quiet(KHZ.GND);
  for (let x = -175; x < -110; x += 2) { r.at(x, 380, 90, 4, { kind: 'taxilane', id: 'lane exit380' }); a.tick(0.3, r.w); }
  ok('reroute: taxiing onto Alpha while told to hold short of it is marked', dec(a, 'hs-a').first === 'wrong', `55TG at y ${a.st.rr.y.toFixed(0)}`);
  r.at(-140, 380, 90, 0, { kind: 'taxilane', id: 'lane exit380' }); r.until(() => a.st.pending === 'cont', 90);
  ok('reroute: once the Cessna has passed: "runway three six, continue taxiing via Alpha"', r.lastId() === 'g_cont_a' && a.st.rr.y > 420);
}
// ---- 12b. the surprise when you are already at Alpha: no hold short you could not obey; 55TG waits on A2 until you pass
{
  const r = rig({ mission: { ramp: 'main', surprise: 'reroute' } }), { a } = r;
  a.preset({ com: { act: KHZ.GND, sby: KHZ.TWR } }); a.st.atis.heard = true; a.st.tgDone = true; r.run(1);
  r.say('m_gnd_main'); r.until(() => a.st.pending === 'taxi', 30); r.say('m_rb_main'); r.until(() => !!a.st.rr, 20);
  r.at(-128, 380, 90, 4, { kind: 'taxilane', id: 'lane exit380' }); r.quiet(KHZ.GND); r.run(2);
  ok('reroute, quick taxi: already at Alpha when 55TG read back, so no "hold short of Alpha"', a.st.rr && a.st.rr.phase === 'waitA' && !r.heard.some((h) => h.id === 'g_hs_a'), a.st.rr && a.st.rr.phase);
  let minD = 1e9;
  for (let y = 380; y > 200; y -= 2) { r.at(-120, y, 180, 4, { kind: 'taxiway', id: 'A' }); a.tick(0.5, r.w); const q = a.st.rr; if (q.phase !== 'waitA') minD = Math.min(minD, Math.hypot(q.x - r.w.x, q.y - r.w.y)); }
  ok('reroute, quick taxi: 55TG moves only once you are south of A2, and never closer than 30 m', a.st.rr.phase === 'taxi' && minD > 30 && !dec(a, 'hs-a').first, `closest ${minD.toFixed(0)} m`);
}
// ---- 9b. no landing clearance while an airplane sits stopped on the runway
{
  const r = rig({ mission: { ramp: 'main', trf: 'sk', occupied: true } }), { a } = r;
  a.preset({ com: { act: KHZ.TWR, sby: KHZ.GND }, cleared: 'air' });
  fly(r, [[-1100, 1300, 180, 305], [-1100, 860, 180, 305]], { stop: () => !!a.st.trf });
  r.until(() => a.st.pending === 'trf', 20); r.w.seen = 2; a.tick(0.1, r.w); r.say('m_tis'); r.until(() => a.st.pending === 'follow', 20);
  // the Skyhawk is already stopped on the runway before your answer ends
  Object.assign(a.st.trf, { phase: 'stopped', stopT: a.st.t, x: 0, y: 420, z: 0 });
  r.say('m_follow_sk'); r.quiet(KHZ.TWR);
  fly(r, [[-1100, 860, 180, 305], [-1100, -300, 180, 305]], { v: 46 });
  ok('occupied: Tower does not clear you to land while the Skyhawk is stopped on the runway', !a.st.clr.land && !r.heard.some((h) => /^t_land/.test(h.id)), r.heard.slice(-4).map((h) => h.id).join(' '));
}
// ---- 13. T-hangars, back from A2: Charlie crosses 27 again; hold short at its south line, cross on Ground's word
{
  const r = rig({ variant: 'th' }), { a } = r;
  a.preset({ com: { act: KHZ.GND, sby: KHZ.TWR }, cleared: 'landed' });
  r.at(-50, 330, 270, 0, { kind: 'taxiway', id: 'A2' }); r.w.clear = true; a.tick(0.1, r.w);
  ok('th in: clear of the runway at A2', a.st.phase === 'in' && a.st.exitAt === 'A2');
  ok('th in: the Ground call offers the T-hangars', r.has('m_in_A2_th'));
  r.say('m_in_A2_th'); r.until(() => a.st.pending === 'taxiin', 20);
  ok('th in: "taxi to the T-hangars via Alpha, Charlie, hold short of runway two seven"', r.lastId() === 'g_in_th');
  r.say('m_rb_in_th_nohs'); r.until(() => a.st.pending === 'taxihold', 20); r.quiet(KHZ.GND);
  ok('th in: a readback without the hold short gets "read back hold instructions"', dec(a, 'taxiin-rb').first === 'wrong' && r.lastId() === 'g_readhold');
  r.say('m_hs27'); r.quiet(KHZ.GND);
  for (let x = -60; x > -118; x -= 2) { r.at(x, 330, 270, 4, { kind: 'taxiway', id: 'A2' }); a.tick(0.3, r.w); }
  for (let y = 330; y < 640; y += 3) { r.at(-120, y, 0, 4, { kind: 'taxiway', id: 'A' }); a.tick(0.3, r.w); }
  for (let x = -120; x > -470; x -= 3) { r.at(x, 640, 270, 4, { kind: 'taxiway', id: 'C' }); a.tick(0.3, r.w); }
  for (let y = 640; y < 950; y += 3) { r.at(-470, y, 0, 4, { kind: 'taxiway', id: 'C' }); a.tick(0.3, r.w); }
  r.at(-470, 952, 0, 0, { kind: 'taxiway', id: 'C' }); r.until(() => a.st.pending === 'cross', 20);
  ok('th in: stopped at the south hold line on Charlie: "cross runway two seven at Charlie"', r.lastId() === 'g_cross');
  r.say('m_cross_c'); r.quiet(KHZ.GND);
  for (let y = 952; y < 1060; y += 1.5) { r.at(-470, y, 0, 4, { kind: 'taxiway', id: 'C' }); a.tick(0.3, r.w); }
  ok('th in: across 27 with the clearance, no incursion, crossing done', !Object.keys(a.st.incursion).length && a.st.crossed === 1 && !dec(a, 'route').first);
}
// ---- 14. after landing, taxiing onto Alpha before Ground clears you is marked (AIM 4-3-21: hold once clear)
{
  const r = rig({ variant: 'main' }), { a } = r;
  a.preset({ com: { act: KHZ.GND, sby: KHZ.TWR }, cleared: 'landed' });
  r.at(-50, 640, 270, 3, { kind: 'taxiway', id: 'A3' }); r.w.clear = true; a.tick(0.1, r.w);
  for (let x = -50; x > -121; x -= 2) { r.at(x, 640, 270, 3, { kind: 'taxiway', id: x < -116 ? 'A' : 'A3' }); a.tick(0.3, r.w); }
  r.run(2);
  ok('in-hold: onto Alpha without a taxi clearance after landing: marked, Ground "hold position"', dec(a, 'in-hold').first === 'wrong' && r.heard.some((h) => h.id === 'g_holdpos'));
}

// every line has text and a speaker
const bad = Object.entries(L).filter(([, v]) => !v.t || !v.who);
ok('lines: every line has a speaker and words', !bad.length, `${Object.keys(L).length} lines`);
console.log(`\n${pass} passed, ${fail} failed`);
fs.mkdirSync('/tmp/tyatc', { recursive: true }); fs.writeFileSync('/tmp/tyatc/results.json', JSON.stringify({ pass, fail, res }, null, 1));
process.exit(fail ? 1 : 0);
