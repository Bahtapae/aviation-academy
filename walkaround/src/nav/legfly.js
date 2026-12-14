// Section 9, Part 4: "Fly the leg". The practice leg flown in 3D, time compressed, with the chart moving in step: the
// airplane, its track behind it and a wing line that shows what is abeam. The student calls each checkpoint ("Abeam
// now") and gets the actual time against the ETA; at Ridge Pass they find how far off course they drifted and correct
// (PHAK 16-25 to 16-27: turn back by more than the angle off, then hold the old heading plus a correction); at the grain
// elevator they work out the real groundspeed and a new ETA. The nav log fills in.
// The real wind (330°T at 40 kt) is not the forecast (320°T at 30 kt): navfly.js has the numbers.
// Reduced motion: the flight jumps from checkpoint to checkpoint (the brief), and the call is the true abeam time.
import * as THREE from 'three';
import { lineMat, makeLine, setLinePoints } from '../airspace/scene3d-mat.js';
import { ftToUnits } from '../airspace/geo.js';
import { REAL_WIND, DEP0, CP4, flyLeg, abeamOf, correctedPath, posAt, endOf, angleOff, toMin, clockOf, LEG4 } from './navfly.js';
import { TRIP, navlogRows, sdiff, d3 } from './navmath.js';
import { meridianLean, norm360 } from './navgeo.js';
import { RM, phone } from '../airspace/ui-common.js';

const U = (ft) => ftToUnits(ft), D2R = Math.PI / 180;
const VAR = 10;                                                    // 10°W: magnetic = true + 10
const MH0 = TRIP.lad.mh, TH0 = TRIP.lad.th;                        // the planned headings: 297°M, 287°T
export const ROWS4 = navlogRows(CP4.map((c) => ({ id: c.id, name: c.name, nm: c.nm })));
const ROW = (id) => ROWS4.find((r) => r.id === id);
export const BETWEEN = Math.round((CP4[1].nm - CP4[0].nm) * 10) / 10;   // NM from the pass to the elevator (nav log: 11.6)
export const TO_GO = Math.round((TRIP.nm - CP4[1].nm) * 10) / 10;       // NM from the elevator to Cedar Flats (2.3)
const PASS_NM = Math.round(CP4[0].nm * 10) / 10;                         // 13.2 NM flown at the pass
const BASE = 0.5, SLOW = 0.14;                                     // simulated minutes per real second: far from, near a checkpoint
const WIN = 0.5, LATE = 1.5;                                       // NM: a good abeam call; past this the flight stops itself
const num = (v) => { const t = String(v ?? '').trim().replace(',', '.').replace(/[°\s]|kt|nm|min/gi, ''); if (!t) return null; const x = Number(t); return Number.isFinite(x) ? x : NaN; };
// "8:45" (min:s) or "8.75" (decimal minutes)
const minIn = (v) => { const t = String(v ?? '').trim(); const m = /^(\d+):(\d{1,2})$/.exec(t); if (m) return +m[1] + +m[2] / 60; return num(t.replace(/m$/, '')); };
// "14:26", "1426" or "14:26:10" (a clock time) -> minutes of the day
const clockIn = (v) => { const t = String(v ?? '').trim(); let m = /^(\d{1,2}):?(\d\d)(?::(\d\d))?$/.exec(t); if (!m) return t ? NaN : null; return +m[1] * 60 + +m[2] + (m[3] ? +m[3] / 60 : 0); };
const mmss = (min) => { const s = Math.round(Math.abs(min) * 60); return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`; };
const dMH = (th) => norm360(Math.round(th) + VAR) || 360;          // a true heading as a magnetic one
const late = (d) => (Math.abs(d) < 1 / 60 ? 'on time' : `${mmss(d)} ${d > 0 ? 'late' : 'early'}`);
// the same, short, for the table: "12 s late", "1:17 late"
const lateS = (d) => { const t = Math.round(Math.abs(d) * 60); return t < 1 ? 'on time' : `${t < 60 ? `${t} s` : `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`} ${d > 0 ? 'late' : 'early'}`; };

export function createFlightAct(api) {
  const { ctx, s } = api;
  const pr0 = api.pr, saved = (pr0.acts ||= {}).flight ||= {};
  const dep = () => { const n = api.store.data.navlog; return n?.dep && /^\d\d:\d\d$/.test(n.dep) ? n.dep : DEP0; };
  const st = {
    phase: saved.done ? 'end' : saved.q2?.right ? 'fly3' : saved.calls?.[1] ? 'q2' : saved.q1?.right ? 'fly2' : saved.calls?.[0] ? 'q1' : 'ready',
    m: 0, raf: 0, last: 0, fast: false, paused: false, path: null, msg: '', slowSaid: false, notes: null, tries: 0, clues: 0, showMe: false, inp: {},
  };
  // the path the airplane is on: the uncorrected one until the pass call is answered, then the corrected one
  const rebuild = () => {
    if (saved.q1?.right && saved.calls?.[0]) { const c = correctedPath(saved.calls[0].m, saved.ih - VAR, saved.nh - VAR); st.path = c.path; st.back = c.back; }
    else { st.path = flyLeg({ wind: REAL_WIND }); st.back = null; }
    st.trueAbeam = CP4.map((c) => abeamOf(st.path, c.nm));
    st.end = endOf(st.path);
  };
  rebuild();
  if (st.phase === 'q1' || st.phase === 'fly2') st.m = saved.calls[0].m;
  if (st.phase === 'q2' || st.phase === 'fly3') st.m = saved.calls[1].m;
  if (st.phase === 'end') st.m = st.end;
  if (st.phase === 'fly2' || st.phase === 'fly3') st.paused = true;     // after a reload: waiting for "Fly on"
  const depMin = () => toMin(dep());
  const at = (min) => clockOf(depMin() + min);
  const etaOf = (id) => ROW(id).cum;                                  // planned minutes from takeoff (the nav log)

  // ---------------------------------------------------------------- 3D: trail, wing line; chart: trail, airplane
  let G = null;
  const S = () => ctx.S, T = () => ctx.S?.terrain;
  function build3d() {
    const Sc = S(); if (!Sc || G) return;
    G = { root: new THREE.Group() }; G.root.name = 'nav-flight'; Sc.scene.add(G.root);
    G.trail = makeLine([[0, 0, 0], [0, 0.01, 0]], lineMat({ color: '#66D69B', width: 3.2, opacity: 0.95 })); G.trail.renderOrder = 7; G.root.add(G.trail);
    G.wing = makeLine([[0, 0, 0], [0, 0.01, 0]], lineMat({ color: '#FFE08A', width: 2.4, opacity: 0.95, dashed: true, dash: 0.35, gap: 0.25 })); G.wing.renderOrder = 7; G.root.add(G.wing);
    G.tag = Sc.addTag({ text: 'Wing line: abeam', kind: 'alt', color: '#FFE08A', at: [0, 0, 0], prio: 9, align: 'right' }); G.tag.show = false;
  }
  const LX = ctx.chart.layer(), NSV = 'http://www.w3.org/2000/svg';
  const cTrail = document.createElementNS(NSV, 'path'); cTrail.setAttribute('class', 'fl-trail nss'); cTrail.setAttribute('d', 'M0,0'); LX.appendChild(cTrail);
  const cWing = document.createElementNS(NSV, 'path'); cWing.setAttribute('class', 'fl-wing nss'); cWing.setAttribute('d', 'M0,0'); LX.appendChild(cWing);
  let chartT = 0;
  const gridOf = (deg, p) => norm360(deg + meridianLean(p[0], p[1]));
  function draw(force = false) {
    const p = posAt(st.path, Math.min(st.m, st.path.at(-1).m)); if (!p) return;
    const flownS = st.path.filter((q) => q.m <= st.m), flown = flownS.map((q) => [q.x, q.y]); flown.push([p.x, p.y]);
    const gh = gridOf(p.th, [p.x, p.y]), side = (gh + 90) * D2R, wl = 4.5, wa = [p.x + Math.sin(side) * wl, p.y + Math.cos(side) * wl], wb = [p.x - Math.sin(side) * wl, p.y - Math.cos(side) * wl];
    const Sc = S();
    if (Sc && G) {
      const tp = flownS.filter((_, i) => i % 3 === 0).map((q) => [q.x, U(q.ft), -q.y]); tp.push([p.x, U(p.ft), -p.y]); if (tp.length < 2) tp.unshift([p.x, U(p.ft), -p.y + 0.001]);
      setLinePoints(G.trail, tp);
      const T_ = T(), pts = []; for (let i = 0; i <= 30; i++) { const f = i / 30, x = wa[0] + (wb[0] - wa[0]) * f, y = wa[1] + (wb[1] - wa[1]) * f; pts.push([x, U(T_.ft(x, y)) + 0.06, -y]); }
      setLinePoints(G.wing, pts); G.wing.visible = st.phase.startsWith('fly') || st.phase === 'ready';
      G.tag.at = [wa[0], wa[1], T_.ft(wa[0], wa[1]) + 400]; G.tag.show = G.wing.visible && !phone();
      Sc.setPlane({ x: p.x, y: p.y, alt: p.ft, hdg: gh }, { animate: false });
      if (!st.paused || force) { const tg = gridOf(p.track, [p.x, p.y]); const bk = st.phase === 'end'; Sc.setView({ target: [p.x, p.y, p.ft], az: norm360(tg + (bk ? 40 : 180 + 32)), el: bk ? 27 : 24, dist: 13 }, { animate: false }); }   // at the end, look back east over the leg (west of Cedar Flats the land ends)
      Sc.kick?.();
    }
    const now = performance.now();
    if (force || now - chartT > 140) {
      chartT = now;
      cTrail.setAttribute('d', 'M' + flown.map(([x, y]) => `${x.toFixed(3)},${(-y).toFixed(3)}`).join('L'));
      cWing.setAttribute('d', `M${wa[0].toFixed(3)},${(-wa[1]).toFixed(3)}L${wb[0].toFixed(3)},${(-wb[1]).toFixed(3)}`);
      cWing.style.display = st.phase.startsWith('fly') || st.phase === 'ready' ? '' : 'none';
      ctx.chart.setPlane({ x: p.x, y: p.y, hdg: gh, alt: p.ft });
    }
    hud();
  }

  // ---------------------------------------------------------------- the HUD over the 3D view: clock, heading, buttons
  const H = document.createElement('div'); H.className = 'fhud'; H.setAttribute('role', 'group'); H.setAttribute('aria-label', 'Flight controls');
  H.innerHTML = `<div class="fh-clock"><b data-h="clock">--:--:--</b><span data-h="sub"></span></div>
    <div class="fh-btns"><button type="button" class="primary" data-h="abeam">Abeam now <kbd>A</kbd></button><button type="button" data-h="pause">Pause</button><button type="button" data-h="fast" aria-pressed="false">Faster</button></div>
    <p class="fh-msg" data-h="msg" aria-live="polite"></p>`;
  (ctx.stage || ctx.world).appendChild(H);
  H.addEventListener('click', (e) => { const b = e.target.closest('[data-h]'); if (!b || b.tagName !== 'BUTTON') return; ({ abeam: call, pause: togglePause, fast: () => { st.fast = !st.fast; hud(); } })[b.dataset.h]?.(); });
  function hud() {
    const p = posAt(st.path, Math.min(st.m, st.path.at(-1).m)), flying = st.phase.startsWith('fly');
    H.hidden = st.phase === 'end' && !st.showEnd;
    H.querySelector('[data-h="clock"]').textContent = at(st.m);
    H.querySelector('[data-h="sub"]').textContent = `MH ${d3(dMH(p.th))}°M · ${(Math.round(p.ft / 100) * 100).toLocaleString('en-US')} ft MSL · ${mmss(st.m)} since takeoff`;
    const ab = H.querySelector('[data-h="abeam"]'), pa = H.querySelector('[data-h="pause"]'), fa = H.querySelector('[data-h="fast"]');
    ab.hidden = !flying || RM() || nextCp() == null; ab.disabled = st.paused;
    pa.hidden = !flying; pa.textContent = st.paused ? 'Fly on' : 'Pause';
    if (RM() && flying) { pa.textContent = nextCp() == null ? 'Jump to Cedar Flats' : `Jump to ${nextCp() === 0 ? 'the pass' : 'the elevator'}`; pa.hidden = false; }
    fa.hidden = !flying || RM(); fa.setAttribute('aria-pressed', String(st.fast));
    H.querySelector('[data-h="msg"]').textContent = st.msg;
  }
  const nextCp = () => (st.phase === 'fly1' || st.phase === 'ready' ? 0 : st.phase === 'fly2' ? 1 : null);

  // ---------------------------------------------------------------- the loop
  function rate(p) { const i = nextCp(); let r = BASE; if (i != null) { const c = CP4[i].nm; if (p.nm > c - 1.6 && p.nm < c + LATE + 0.2) r = SLOW; } return r * (st.fast ? 2.5 : 1); }
  function loop(now) {
    st.raf = 0; if (st.paused) return;
    const dt = st.last ? Math.min(0.1, (now - st.last) / 1000) : 0; st.last = now;
    const p0 = posAt(st.path, st.m), r = rate(p0);
    if (r === SLOW * (st.fast ? 2.5 : 1) && !st.slowSaid) { st.slowSaid = true; st.msg = 'Near the checkpoint: slowed down. Call it when it is straight off the wing.'; }
    st.m += dt * r;
    const i = nextCp();
    if (i != null) { const p = posAt(st.path, st.m); if (p.nm > CP4[i].nm + LATE) { missed(i); return; } }
    if (st.phase === 'fly2' && st.back && st.m >= st.back.m && !st.turned) { st.turned = true; st.msg = `Back on the course line: turning to MH ${d3(saved.nh)}°M.`; api.live(st.msg); }
    if (st.phase === 'fly3' && st.m >= st.end) { arrive(); return; }
    draw();
    st.raf = requestAnimationFrame(loop);
  }
  function run() { st.paused = false; st.last = 0; if (!st.raf) st.raf = requestAnimationFrame(loop); hud(); }
  function pause() { st.paused = true; cancelAnimationFrame(st.raf); st.raf = 0; st.last = 0; hud(); }
  function togglePause() {
    if (RM()) { jump(); return; }
    if (st.paused) { st.msg = ''; run(); } else { pause(); st.msg = 'Paused. Drag the 3D view to look around.'; hud(); }
  }

  // ---------------------------------------------------------------- calls
  function takeoff() {
    if (!api.store.data.navlog?.dep) { (api.store.data.navlog ||= {}).dep = DEP0; api.save(); }
    st.phase = 'fly1'; st.m = 0; st.msg = `Off at ${at(0)}. Climbing on MH ${d3(MH0)}°M.`; st.slowSaid = false; st.turned = false;
    api.live(`Takeoff at ${at(0)}. Watch for Ridge Pass; press Abeam now, or the A key, when it is straight off the wing.`);
    ctx.showWorld?.(); build3d(); draw(true);
    if (RM()) { pause(); api.redraw(); return; }   // paused first, so the foot offers the jump, not Pause
    run(); api.redraw();
  }
  // the student's abeam call
  function call() {
    const i = nextCp(); if (i == null || st.paused) return;
    const p = posAt(st.path, st.m), d = p.nm - CP4[i].nm;
    if (d < -WIN) { st.msg = `Not abeam yet: ${CP4[i].name.toLowerCase()} is still ahead of the wing line.`; (saved.early ||= [0, 0])[i]++; api.save(); hud(); api.live(st.msg); return; }
    record(i, st.m, d);
  }
  function missed(i) { const t = st.trueAbeam[i]; st.msg = `You passed ${i ? 'the elevator' : 'the pass'} without a call. Abeam was at ${at(t.m)}: that time goes in the log.`; api.miss('flight-missed-call'); record(i, t.m, 0, true); }
  // reduced motion: jump to the next checkpoint (or the end), the call at the true abeam time
  function jump() { const i = nextCp(); if (i == null) { st.m = st.end; arrive(); return; } const t = st.trueAbeam[i]; st.m = t.m; record(i, t.m, 0); }
  function record(i, m, d, wasMissed = false) {
    pause();
    const t = st.trueAbeam[i];
    (saved.calls ||= [])[i] = { id: CP4[i].id, m, trueM: t.m, off: t.off, d, missed: wasMissed };
    st.phase = i === 0 ? 'q1' : 'q2'; st.notes = null; st.tries = 0; st.clues = 0; st.showMe = false; st.inp = {};
    const eta = etaOf(CP4[i].id), lateBy = m - eta;
    st.msg = `${i ? 'Grain elevator' : 'Ridge Pass'} abeam at ${at(m)}. ETA was ${at(eta)}: ${late(lateBy)}.`;
    api.save(); draw(true); api.live(st.msg + (Math.abs(d) > WIN ? ` Your call was ${Math.abs(d).toFixed(1)} NM past the checkpoint.` : ''));
    ctx.showPanel?.(); api.redraw(); api.focus('.fl-q input');
  }
  function arrive() {
    pause(); st.m = st.end; st.phase = 'end'; saved.end = st.end; saved.done = true; saved.dep = dep(); saved.toc = st.path.find((q) => q.ft >= TRIP.alt - 1)?.m ?? null;
    st.msg = `Over Cedar Flats at ${at(st.end)}. ETA was ${at(ROW('apt:KXYW').cum)}.`;
    api.save(); api.navlog(); draw(true); api.live(st.msg + ' Your nav log has the actual times.'); ctx.showPanel?.(); api.redraw();
  }

  // ---------------------------------------------------------------- the questions at the pass and at the elevator
  const Q1 = [{ k: 'off', label: 'How far off the course line are you?', unit: 'NM' }, { k: 'ang', label: 'Angle off course (1-in-60)', unit: '°' },
    { k: 'ih', label: 'Heading to get back to the line', unit: '°M' }, { k: 'nh', label: 'Heading to hold once you are back on it', unit: '°M' }];
  const Q2 = [{ k: 'ate', label: 'Time from the pass to the elevator', unit: 'min', ph: '8:30' }, { k: 'gs', label: 'Groundspeed', unit: 'kt' },
    { k: 'eta', label: 'New ETA over Cedar Flats', unit: 'clock', ph: '14:25' }];
  function check1(inp) {
    const c = saved.calls[0], off = num(inp.off), ang = num(inp.ang), ih = num(inp.ih), nh = num(inp.nh), ok = {}, notes = [], say = (kind, t) => notes.push({ kind, say: t });
    if ([off, ang, ih, nh].some(Number.isNaN)) return { ok, notes: [{ kind: 'format', say: 'Numbers only: 2.5, 9, 315.' }] };
    ok.off = off != null && Math.abs(off - c.off) <= 0.5;
    if (off == null) say('blank', 'Write how far you are off the line, in NM.');
    else if (!ok.off) say(off > 6 ? 'off-scale' : 'off-read', `Measure square to the course line, from the line to the airplane, with the chart’s NM scale. ${off > c.off ? 'It is less than that.' : 'It is more than that.'}`);
    const useOff = ok.off ? off : c.off, angX = angleOff(useOff, PASS_NM);
    ok.ang = ang != null && Math.abs(ang - angX) <= 1;
    if (ang == null) say('blank', 'Write the angle off course in degrees.');
    else if (!ok.ang) {
      if (Math.abs(ang - angleOff(useOff, TRIP.nm)) <= 0.8) say('whole-leg', `That uses the whole leg, ${TRIP.nm} NM. Use the miles flown so far: ${PASS_NM} NM from Aviationary.`);
      else if (Math.abs(ang - useOff) < 0.3) say('nm-deg', 'That is the miles off, not the angle. Angle ≈ 60 × NM off ÷ NM flown.');
      else say('one-in-60', `Angle ≈ 60 × NM off ÷ NM flown = 60 × ${useOff.toFixed(1)} ÷ ${PASS_NM}.`);
    }
    const a = Math.round(ok.ang ? ang : angX);
    const di = ih == null ? null : sdiff(ih, MH0);
    ok.ih = di != null && di > a && di <= 90;
    if (ih == null) say('blank', 'Write the heading that takes you back to the line.');
    else if (!ok.ih) {
      if (di < 0) say('wrong-way', 'That turns left. You drifted left (south) of the line, so the line is to your right: turn right.');
      else if (di <= a) say('shallow', `That turns ${Math.round(di)}°, not more than the ${a}° you are off: you would fly parallel to the line, or close it very slowly. The intercept angle must be greater than the degrees off course (PHAK 16-27).`);
      else say('too-steep', 'More than 90° from the course: you would fly away from the line’s direction. The PHAK: no more than 90°.');
    }
    const nhX = norm360(MH0 + a) || 360, dn = nh == null ? null : sdiff(nh, nhX);
    ok.nh = dn != null && Math.abs(dn) <= 1.5;
    if (nh == null) say('blank', 'Write the heading to hold once back on the line.');
    else if (!ok.nh) {
      if (Math.abs(sdiff(nh, MH0)) < 1) say('old-heading', `${d3(MH0)}° is the heading that let you drift: the wind is stronger than the forecast. Add the angle you were off: ${d3(MH0)} + ${a}.`);
      else if (ih != null && Math.abs(sdiff(nh, ih)) < 1) say('keep-intercept', 'Keep the intercept heading and you fly straight across the line. Once on it, turn back to the old heading plus the angle off.');
      else if (Math.abs(sdiff(nh, norm360(MH0 - a))) < 1.5) say('wrong-way', 'The wind pushes you left (south), so the correction is to the right: add it.');
      else say('hold', `Once back on the line: the old heading plus the angle you were off, ${d3(MH0)} + ${a}.`);
    }
    return { ok, notes, right: Object.values(ok).length === 4 && Object.values(ok).every(Boolean), a, ih: ok.ih ? norm360(ih) || 360 : null, nh: ok.nh ? norm360(nh) || 360 : null };
  }
  function check2(inp) {
    const [c0, c1] = saved.calls, ate = minIn(inp.ate), gs = num(inp.gs), eta = clockIn(inp.eta), ok = {}, notes = [], say = (kind, t) => notes.push({ kind, say: t });
    if ([ate, gs, eta].some(Number.isNaN)) return { ok, notes: [{ kind: 'format', say: 'Time between: 8:45 or 8.75. Groundspeed: a number of knots. ETA: a clock time such as 14:26.' }] };
    const ateX = c1.m - c0.m;
    ok.ate = ate != null && Math.abs(ate - ateX) <= 0.1;
    if (ate == null) say('blank', 'Write the time from the pass to the elevator.');
    else if (!ok.ate) {
      const m = Math.floor(ateX), sec = Math.round((ateX - m) * 60);
      if (Math.abs(ate - c1.m) <= 0.15) say('from-takeoff', 'That is the time since takeoff. Take the pass’s time away from the elevator’s.');
      else if (Math.abs(ate - (m + sec / 100)) < 0.02 && sec > 5) say('sec-decimal', `${m} min ${sec} s is ${(m + sec / 60).toFixed(2)} min, not ${(m + sec / 100).toFixed(2)}: seconds ÷ 60.`);
      else say('ate', `The elevator at ${at(c1.m)}, the pass at ${at(c0.m)}: the difference.`);
    }
    const ateU = ok.ate ? ate : ateX, gsX = BETWEEN / ateU * 60;
    ok.gs = gs != null && Math.abs(gs - gsX) <= 2;
    if (gs == null) say('blank', 'Write the groundspeed in knots.');
    else if (!ok.gs) {
      if (Math.abs(gs - TRIP.tas) <= 2) say('tas-gs', `${TRIP.tas} kt is the true airspeed. The groundspeed comes from the ground: ${BETWEEN} NM in the time it took.`);
      else if (Math.abs(gs - TRIP.gs) <= 1) say('planned', `${TRIP.gs} kt is the planned groundspeed from the forecast wind. The point is the real one: ${BETWEEN} NM in the time it took.`);
      else if (Math.abs(gs - CP4[1].nm / c1.m * 60) <= 2) say('from-takeoff', 'That counts from takeoff, with the slow climb in it. Use the two checkpoints, both at cruise.');
      else if (Math.abs(gs - BETWEEN / ateU) <= 0.3) say('hours', 'That is NM per minute. Times 60 for knots.');
      else say('gs', `Groundspeed = ${BETWEEN} NM ÷ ${ateU.toFixed(2)} min × 60.`);
    }
    const gsU = ok.gs ? gs : gsX, etaX = depMin() + c1.m + TO_GO / gsU * 60;
    ok.eta = eta != null && Math.abs(eta - etaX) <= 1.0;
    if (eta == null) say('blank', 'Write the new ETA as a clock time, such as 14:26.');
    else if (!ok.eta) {
      if (Math.abs(eta - (depMin() + ROW('apt:KXYW').cum)) <= 0.6) say('planned', 'That is the ETA you planned. Work a new one from where you are now and the groundspeed you just found.');
      else say('eta', `From the elevator, ${TO_GO} NM to go at ${Math.round(gsU)} kt is ${(TO_GO / gsU * 60).toFixed(1)} min: add it to ${at(c1.m)}.`);
    }
    return { ok, notes, right: Object.values(ok).length === 3 && Object.values(ok).every(Boolean), gs: gsU, ate: ateU };
  }
  function checkQ() {
    for (const el of api.body.querySelectorAll('.fl-q [data-fq]')) st.inp[el.dataset.fq] = el.value;
    const q = st.phase === 'q1' ? 1 : 2, J = q === 1 ? check1(st.inp) : check2(st.inp); st.tries++;
    if (J.right) {
      if (q === 1) { saved.q1 = { right: true, tries: st.tries, inp: { ...st.inp }, a: J.a }; saved.ih = J.ih; saved.nh = J.nh; rebuild(); st.turned = false; st.slowSaid = false; st.msg = `Next: turn right to MH ${d3(J.ih)}°M to get back to the line.`; }
      else { saved.q2 = { right: true, tries: st.tries, inp: { ...st.inp }, gs: Math.round(J.gs * 10) / 10, ate: J.ate }; st.msg = 'Next: on to Cedar Flats.'; }
      st.notes = null; api.save(); if (q === 2) api.navlog();
      api.live(`Right. ${q === 1 ? `Turn to ${d3(J.ih)}, then hold ${d3(J.nh)}.` : `Groundspeed about ${Math.round(J.gs)} knots.`} Press Fly on.`);
      st.paused = true; draw(true);
    } else {
      st.notes = J; for (const n of J.notes) if (n.kind !== 'blank') api.miss(n.kind);
      api.save(); api.live('Not quite. ' + J.notes.map((n) => n.say).join(' '));
    }
    api.redraw(); api.focus(J.right ? '[data-a="flyon"]' : '.qresult');
  }
  function showMe() {
    st.showMe = true; const c = saved.calls;
    if (st.phase === 'q1') { const a = Math.round(angleOff(c[0].off, PASS_NM)); st.inp = { off: c[0].off.toFixed(1), ang: String(a), ih: d3(MH0 + 2 * a), nh: d3(MH0 + a) }; }
    else { const ate = c[1].m - c[0].m, gs = BETWEEN / ate * 60; st.inp = { ate: ate.toFixed(2), gs: String(Math.round(gs)), eta: clockOf(depMin() + c[1].m + TO_GO / gs * 60, false) }; }
    api.redraw();
  }

  // ---------------------------------------------------------------- the card
  function html() {
    const c = saved.calls || [], P = st.phase;
    const plan = `<dl class="facts"><dt>Departure</dt><dd>${dep()} <span class="muted">(${api.store.data.navlog?.dep ? 'your nav log' : 'the default: set yours in the nav log'})</span></dd>
      <dt>Heading</dt><dd>MH ${d3(MH0)}°M (course ${d3(TRIP.lad.tc + VAR)}°M), climbing to 6,500 ft</dd>
      <dt>Planned ETAs</dt><dd>Ridge Pass ${at(etaOf('pass'))} · grain elevator ${at(etaOf('elevator'))} · Cedar Flats ${at(ROW('apt:KXYW').cum)}</dd></dl>`;
    if (P === 'ready') return `${plan}<p class="say">Press <b>Take off</b>. The flight runs about 30 times faster than real, slower near each checkpoint. When the checkpoint is straight off your wing (under the yellow wing line), press <b>Abeam now</b> (or the A key).${RM() ? ' With reduced motion on, the flight jumps from checkpoint to checkpoint instead.' : ''}</p>`;
    if (P === 'fly1' || P === 'fly2' || P === 'fly3') {
      const nx = nextCp();
      return `${plan}<p class="say" aria-live="off">${nx == null ? 'On to Cedar Flats.' : `Next: ${nx ? 'the grain elevator, 0.5 NM right of the course' : 'Highway 26 through Ridge Pass, on the course line'}. Planned ${at(etaOf(CP4[nx].id))}.`} ${P === 'fly2' ? `MH ${d3(saved.ih)}°M until back on the line, then ${d3(saved.nh)}°M.` : ''}</p>${st.paused ? '<p class="muted">Press Fly on (in the 3D view or below) when you are ready.</p>' : ''}`;
    }
    if (P === 'q1' || P === 'q2') {
      const i = P === 'q1' ? 0 : 1, cc = c[i], Q = i ? Q2 : Q1, right = i ? saved.q2?.right : saved.q1?.right, n = st.notes;
      const okOf = (k) => (right ? 'ok' : n ? (n.ok[k] ? 'ok' : n.ok[k] === false ? 'no' : '') : '');
      const val = (k) => (right ? (i ? saved.q2 : saved.q1).inp[k] : st.inp[k]) ?? '';
      const head = i === 0
        ? `<p class="say">Abeam Ridge Pass at <b>${at(cc.m)}</b>; the nav log’s ETA was ${at(etaOf('pass'))}: ${late(cc.m - etaOf('pass'))}. ${Math.abs(cc.d) > WIN ? `<span class="muted">(Your call came ${Math.abs(cc.d).toFixed(1)} NM late.)</span>` : ''}</p>
          <p class="say">But the highway through the pass is off to your <b>right</b>, not under you: the wind has pushed you <b>left</b> of the course line. The chart zooms in on where you are. You have flown <b>${PASS_NM} NM</b> from Aviationary.</p>`
        : `<p class="say">Abeam the grain elevator at <b>${at(cc.m)}</b>; ETA ${at(etaOf('elevator'))}: ${late(cc.m - etaOf('elevator'))}. The pass was at ${at(c[0].m)}. From the pass to the elevator is <b>${BETWEEN} NM</b>, from the elevator to Cedar Flats <b>${TO_GO} NM</b>.</p>`;
      const clues = i === 0 ? [`Measure square to the line, with the chart’s NM scale. Then the 1-in-60 idea (PHAK 16-27): each degree is 1 NM wide 60 NM out, so the angle ≈ 60 × NM off ÷ NM flown.`,
        'Turn back by more than the angle you are off (the PHAK’s rule): twice the angle is a good intercept. Once back on the line, hold the old heading plus the angle off: the wind that pushed you is still there.']
        : ['Time between: the elevator’s time minus the pass’s. Seconds ÷ 60: 8 min 30 s is 8.5 min.', `Groundspeed = ${BETWEEN} NM ÷ minutes × 60. Then ${TO_GO} NM ÷ groundspeed × 60 is the minutes to add to the elevator’s time.`];
      return `${head}
        <div class="fl-q calcf">${Q.map((f) => `<label for="fq-${f.k}">${f.label}</label><span class="cin ${okOf(f.k)}"><input id="fq-${f.k}" data-fq="${f.k}" inputmode="${f.unit === 'clock' ? 'text' : 'decimal'}" autocomplete="off" maxlength="8" placeholder="${f.ph || ''}" value="${api.esc(val(f.k))}" ${right ? 'readonly' : ''}><span class="unit">${f.unit === 'clock' ? 'hh:mm' : f.unit}</span></span>`).join('')}</div>
        ${right ? `<div class="qresult is-right" tabindex="-1"><p class="verdict ok">Right.</p><p>${i === 0 ? `About ${saved.q1.a}° off. MH ${d3(saved.ih)}°M takes you back at ${Math.round(sdiff(saved.ih, MH0))}° to the course; on the line, MH ${d3(saved.nh)}°M holds it. That is dead reckoning corrected by pilotage (PHAK 16-13).` : `Groundspeed about ${Math.round(saved.q2.gs)} kt, not the ${TRIP.gs} planned: the real wind is stronger. New ETA about ${clockOf(depMin() + cc.m + TO_GO / saved.q2.gs * 60, false)}.`}</p></div>`
          : n ? `<div class="qresult is-wrong" tabindex="-1"><p class="verdict no">${Object.values(n.ok).filter(Boolean).length} of ${Q.length} right.</p><ul class="notes">${n.notes.map((q) => `<li data-kind="${q.kind}">${api.esc(q.say)}</li>`).join('')}</ul></div>` : ''}
        ${st.showMe && !right ? `<div class="answerbox"><span class="evtag">Worked out</span><p>${i === 0 ? `About ${c[0].off.toFixed(1)} NM off after ${PASS_NM} NM: 60 × ${c[0].off.toFixed(1)} ÷ ${PASS_NM} ≈ ${Math.round(angleOff(c[0].off, PASS_NM))}°. Turn right by twice that, then hold the old heading plus it.` : 'The numbers are in the boxes: press Check.'}</p></div>` : ''}
        ${right ? '' : `<div class="clues">${clues.slice(0, st.clues).map((t, k) => `<p class="clue"><b>Clue ${k + 1}</b> ${t}</p>`).join('')}${st.clues < 2 ? `<button type="button" class="ghost" data-a="clue">Show a clue <span class="muted">(${st.clues + 1} of 2)</span></button>` : ''}</div>`}`;
    }
    // the end: planned against actual
    const row = (name, id, m) => `<tr><th scope="row">${name}</th><td>${at(id === 'apt:KXYW' ? ROW(id).cum : etaOf(id))}</td><td>${at(m)}</td><td>${lateS(m - (id === 'apt:KXYW' ? ROW(id).cum : etaOf(id)))}</td></tr>`;
    return `<p class="say">You flew the leg: off at ${at(0)}, over Cedar Flats at ${at(saved.end)}.</p>
      <table class="mini"><thead><tr><th scope="col">Checkpoint</th><th scope="col">ETA</th><th scope="col">ATA</th><th scope="col">Against the ETA</th></tr></thead><tbody>
      ${row('Ridge Pass', 'pass', c[0].m)}${row('Grain elevator', 'elevator', c[1].m)}${row('Cedar Flats', 'apt:KXYW', saved.end)}</tbody></table>
      <p class="say">The real wind, 330°T at 40 kt, was stronger and more from the right than the forecast: it pushed you about ${c[0].off.toFixed(1)} NM left by the pass and slowed you to about ${Math.round(saved.q2.gs)} kt. The checkpoints showed both; your nav log now has the actual times and groundspeed.</p>`;
  }
  function foot() {
    const P = st.phase;
    if (P === 'ready') return `<button type="button" class="primary" data-a="takeoff" data-primary>Take off</button>`;
    if (P === 'q1' || P === 'q2') {
      const right = P === 'q1' ? saved.q1?.right : saved.q2?.right;
      if (right) return `<button type="button" class="primary" data-a="flyon" data-primary>Fly on</button>`;
      return `${st.tries >= 2 && !st.showMe ? '<button type="button" data-a="showme">Show me</button>' : ''}<button type="button" class="primary" data-a="check" data-primary>Check</button>`;
    }
    if (P.startsWith('fly')) return st.paused ? `<button type="button" class="primary" data-a="flyon" data-primary>${RM() ? (nextCp() == null ? 'Jump to Cedar Flats' : 'Jump to the next checkpoint') : 'Fly on'}</button>` : '<button type="button" data-a="pause">Pause</button>';
    return `<button type="button" data-a="again">Fly it again</button><button type="button" data-a="navlog">Your nav log</button>`;
  }
  function click(b) {
    const a = b.dataset.a;
    if (a === 'takeoff') return takeoff();
    if (a === 'check') return checkQ();
    if (a === 'showme') return showMe();
    if (a === 'clue') { st.clues = Math.min(2, st.clues + 1); api.redraw(); api.focus('.clue:last-of-type'); return; }
    if (a === 'pause') { pause(); st.msg = 'Paused.'; api.redraw(); return; }
    if (a === 'navlog') return ctx.tools?.openNavlog?.();
    if (a === 'flyon') {
      if (st.phase === 'q1' && saved.q1?.right) { st.phase = 'fly2'; st.msg = `Turning right to MH ${d3(saved.ih)}°M.`; }
      if (st.phase === 'q2' && saved.q2?.right) { st.phase = 'fly3'; st.msg = ''; }
      ctx.showWorld?.(); api.redraw();
      if (RM()) { jump(); return; }
      run(); api.redraw(); return;
    }
    if (a === 'again') { for (const k of Object.keys(saved)) delete saved[k]; api.save(); st.phase = 'ready'; st.m = 0; rebuild(); draw(true); api.redraw(); }
  }
  function key(e) {
    if ((e.key === 'a' || e.key === 'A') && st.phase.startsWith('fly') && !st.paused) { call(); return true; }
    if (e.key === ' ' && st.phase.startsWith('fly') && !st.paused && !e.target.closest?.('button')) { call(); return true; }
    if (e.key === 'Enter' && e.target.dataset?.fq != null) { checkQ(); return true; }
    return false;
  }
  // the chart's view: the whole leg while flying, close in at a question
  function view() {
    const P = st.phase, p = posAt(st.path, Math.min(st.m, st.path.at(-1).m));
    if (P === 'q1') ctx.chart.setView([p.x - 4.5, p.y - 3.5, p.x + 4.5, p.y + 3.5], { animate: !RM() });
    else if (P === 'q2') ctx.chart.setView([p.x - 4, p.y - 5, p.x + 8, p.y + 5], { animate: !RM() });
    else ctx.chart.setView([LEG4.b[0] - 3, Math.min(LEG4.a[1], LEG4.b[1]) - 6, LEG4.a[0] + 3, Math.max(LEG4.a[1], LEG4.b[1]) + 6], { animate: !RM() });
  }
  let lastPhase = null;
  return {
    enter() { build3d(); ctx.S?.setVis?.(null); ctx.W?.showLandmarkTags(true); draw(true); view(); lastPhase = st.phase; },
    html, foot, click, key,
    mount(body) { if (st.phase !== lastPhase) { lastPhase = st.phase; view(); } hud();
      for (const el of body.querySelectorAll('.fl-q input')) el.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); checkQ(); } }); },
    busy: () => st.phase.startsWith('fly') && !st.paused,
    done: () => !!saved.done,
    state: () => ({ phase: st.phase, m: st.m, paused: st.paused, calls: (saved.calls || []).map((c) => ({ ...c })), q1: saved.q1 || null, q2: saved.q2 || null, ih: saved.ih, nh: saved.nh, end: saved.end, endM: st.end, trueAbeam: st.trueAbeam.map((t) => t && { m: t.m, off: t.off }), back: st.back, notes: st.notes ? st.notes.notes.map((n) => n.kind) : null, dep: dep(), pos: posAt(st.path, Math.min(st.m, st.path.at(-1).m)) }),
    // for the tests: move the clock (minutes after takeoff) without waiting
    seek(m) { st.m = m; draw(true); },
    stop() {
      pause(); H.remove(); cTrail.remove(); cWing.remove(); ctx.chart.setPlane(null);
      if (G) { ctx.S?.scene.remove(G.root); G.root.traverse((o) => o.geometry && o.geometry.dispose()); ctx.S?.removeTag(G.tag); G = null; }
      ctx.S?.setPlane(null, { animate: false }); ctx.S?.kick?.();
    },
  };
}
