// Section 9, Parts 4 and 6: flying the leg and leaving it. The numbers of the 3D flight (where the airplane really goes
// when the wind is not the forecast), the 1-in-60 idea, the cruising altitude by magnetic course, and the diversion to
// Northfork. No DOM and no three.js here, so the page, the lessons and check-nav.mjs read the same figures (check-nav
// re-does each one its own way).
// Sources (read Dec 14 2026): PHAK 16-12 (pilotage: checkpoints, brackets, "hold the heading"), 16-13 (dead reckoning),
// 16-25 to 16-27 (tracking: re-intercept, then a wind correction; "each degree is 1 NM wide at 60 NM"; the intercept
// angle must be more than the degrees off course), 16-34 and 16-35 (lost procedures, flight diversion), 14 CFR 91.159.
import { LEGS, alongLeg, meridianLean, norm360, D2R, trueToMag, leg, ap, elevFt, maxElevOnLine, REGION, checkpointCandidates } from './navgeo.js';
import { TRIP, drift, windTri, sdiff, minutes, hours, cruiseAt, rng } from './navmath.js';

// ---------------------------------------------------------------- the day of the flight (fictional)
// The forecast at 6,500 ft was 320°T at 30 kt (Parts 2 and 3). The air the airplane really meets is 330°T at 40 kt:
// more from the right and stronger. Below 6,500 ft, in the climb, the difference is the same.
export const REAL_WIND = { dir: 330, spd: 40 };
export const DEP0 = '14:05';                                       // the departure time if the nav log has none
export const CP4 = ['pass', 'elevator'].map((id) => { const c = checkpointCandidates().find((q) => q.id === id); return { id, name: id === 'pass' ? 'Highway 26 through Ridge Pass' : 'The grain elevator', feat: c.feat, nm: c.nm, at: c.at }; });   // the checkpoints of the flight (Part 1's best two)
const L = LEGS.practice;
const vecOf = (w) => [w.spd * Math.sin((w.dir + 180) * D2R), w.spd * Math.cos((w.dir + 180) * D2R)];   // where the air goes, kt
const gridOf = (deg, p) => norm360(deg + meridianLean(p[0], p[1]));

// ---------------------------------------------------------------- the 1-in-60 idea (PHAK 16-27)
// "Each degree, or radial, is 1 NM wide at a distance of 60 NM ... Width increases or decreases in proportion."
// So NM off course after D NM flown is about angle × D / 60, and the angle is about 60 × NM off ÷ NM flown.
export const angleOff = (offNm, flownNm) => 60 * offNm / flownNm;
export const offAfter = (deg, flownNm) => deg * flownNm / 60;

// ---------------------------------------------------------------- the cruising altitude (14 CFR 91.159, more than 3,000 ft AGL)
// By magnetic COURSE: 0 to 179°M odd thousands + 500 ft; 180 to 359°M even thousands + 500 ft. The heading (with the crab)
// does not change it.
export const vfrAltOk = (mc, ft) => { const m = norm360(mc), th = Math.round((ft - 500) / 1000); if (Math.abs(ft - (th * 1000 + 500)) > 1) return false; return m < 180 ? th % 2 === 1 : th % 2 === 0; };
export const vfrAlts = (mc, lo = 3500, hi = 9500) => { const o = []; for (let f = lo; f <= hi; f += 1000) if (vfrAltOk(mc, f)) o.push(f); return o; };
export const PASS_FT = Math.round(maxElevOnLine(L.a, L.b).ft);    // the highest ground under the course line, at Ridge Pass

// ---------------------------------------------------------------- the flight: where the airplane really goes
// The model: up to the top of climb the airplane follows the plan (the climb table's still-air distance along the course
// line, as the nav log has it) plus the difference between the real wind and the forecast; from there it flies its
// heading through the real air. With the forecast wind it would arrive on the line and on time; with the real wind it
// drifts left (south) and slows. One sample every `step` minutes: { m, x, y, ft, th (true heading flown), track, gs }.
// plan: [{ at: minute, th }] heading changes after the top of climb (the student's correction); stopAt: a minute to stop.
export function flyLeg({ wind = REAL_WIND, th = TRIP.lad.th, plan = [], step = 0.02, stopAt = Infinity, from = 0 } = {}) {
  const C = TRIP.climbR, dW = [vecOf(wind)[0] - vecOf(TRIP.wind)[0], vecOf(wind)[1] - vecOf(TRIP.wind)[1]], wv = vecOf(wind);
  const out = []; let p = L.a.slice(), m = 0, h = th, ft = 1450;
  const sub = 10;                                                    // integration steps per sample
  while (m < 40 && m <= stopAt + 1e-9) {
    const q = alongLeg(p); if (q.nm >= L.nm) break;
    for (const c of plan) if (m >= c.at - 1e-9) h = c.th;
    let gx, gy;
    if (m < C.min) { const c = L.tc * D2R, v = C.nm / C.min * 60; gx = Math.sin(c) * v + dW[0]; gy = Math.cos(c) * v + dW[1]; ft = 1450 + (TRIP.alt - 1450) * m / C.min; }
    else { gx = Math.sin(h * D2R) * TRIP.tas + wv[0]; gy = Math.cos(h * D2R) * TRIP.tas + wv[1]; ft = TRIP.alt; }
    const track = norm360(Math.atan2(gx, gy) / D2R), gs = Math.hypot(gx, gy);
    if (m >= from - 1e-9) out.push({ m, x: p[0], y: p[1], ft, th: m < C.min ? TRIP.lad.th : h, track, gs, nm: q.nm, off: q.off });
    for (let k = 0; k < sub; k++) { const a = gridOf(track, p) * D2R, d = gs * step / sub / 60; p = [p[0] + Math.sin(a) * d, p[1] + Math.cos(a) * d]; }
    m += step;
  }
  return out;
}
// when a checkpoint is abeam: the airplane's distance along the course line reaches the checkpoint's (minutes, linear
// between two samples), with where it is then (NM left of the line: + is south on this westbound leg)
export function abeamOf(path, nm) {
  for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i]; if (a.nm <= nm && b.nm > nm) { const f = (nm - a.nm) / (b.nm - a.nm), lerp = (k) => a[k] + (b[k] - a[k]) * f; return { m: lerp('m'), x: lerp('x'), y: lerp('y'), off: lerp('off'), nm }; } }
  return null;
}
// the whole flight as the lesson flies it: drift to the pass, the correction the student works out (turn right to
// re-intercept at twice the angle off, then hold the old heading plus the angle off: PHAK 16-25 to 16-27), the rest.
// corr: { deg } the angle off in whole degrees (default: from the drift at the pass, 1-in-60)
export function legFlight({ wind = REAL_WIND, corr = null } = {}) {
  const th0 = TRIP.lad.th, first = flyLeg({ wind, th: th0 });
  const atPass = abeamOf(first, CP4[0].nm);
  const deg = corr?.deg ?? Math.round(angleOff(atPass.off, CP4[0].nm));
  const ih = th0 + 2 * deg, nh = th0 + deg;
  // after the pass: intercept until back on the line (off <= 0), then the new heading
  const toPass = flyLeg({ wind, th: th0, stopAt: atPass.m });
  const inter = flyLeg({ wind, th: th0, plan: [{ at: atPass.m, th: ih }] });
  const back = inter.find((s) => s.m > atPass.m && s.off <= 0) || inter.at(-1);
  const path = flyLeg({ wind, th: th0, plan: [{ at: atPass.m, th: ih }, { at: back.m, th: nh }] });
  const atElev = abeamOf(path, CP4[1].nm), end = path.at(-1);
  void toPass;
  return { path, deg, ih, nh, th0, pass: atPass, back: { m: back.m, nm: back.nm }, elev: atElev, end: { m: end.m + (L.nm - end.nm) / end.gs * 60, x: end.x, y: end.y, off: end.off },
    gsSeen: (CP4[1].nm - CP4[0].nm) / ((atElev.m - atPass.m) / 60) };
}
// clock arithmetic: 'hh:mm' + minutes -> 'hh:mm:ss' and back
export const toMin = (hhmm) => { const m = /^(\d\d):(\d\d)(?::(\d\d))?$/.exec(hhmm || ''); return m ? +m[1] * 60 + +m[2] + (m[3] ? +m[3] / 60 : 0) : null; };
export const clockOf = (min, sec = true) => { const s = Math.round(((min % 1440) + 1440) % 1440 * 60), h = Math.floor(s / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60; return `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}${sec ? ':' + String(ss).padStart(2, '0') : ''}`; };

// ---------------------------------------------------------------- "Another one": a checkpoint check on another leg
// Given: the distance between two checkpoints and the time it took, how far you are off course after so many NM, and
// the distance still to go. Find: the angle off (1-in-60), the groundspeed, and the minutes to the destination.
export function checkProblem(seed) {
  const R = rng(seed);
  for (let k = 0; k < 200; k++) {
    const flown = 10 + Math.floor(R() * 21), off = [1, 1.5, 2, 2.5, 3][Math.floor(R() * 5)], ang = angleOff(off, flown);
    if (ang < 3 || ang > 15) continue;
    const between = 8 + Math.floor(R() * 13), gs = 75 + Math.floor(R() * 10) * 5, ate = between / gs * 60;
    const ateS = Math.round(ate * 60) / 60;                         // the time between, to the second
    const toGo = 6 + Math.floor(R() * 25), side = R() < 0.5 ? 'left' : 'right', mh = 10 + Math.floor(R() * 34) * 10;
    const gsSeen = between / ateS * 60;
    return { seed, flown, off, side, ang, between, ate: ateS, gs: gsSeen, toGo, min: toGo / gsSeen * 60, mh, mhNew: norm360(mh + (side === 'left' ? 1 : -1) * Math.round(ang)) || 360 };
  }
  return null;
}

// ---------------------------------------------------------------- Part 6: the diversion to Northfork
// From the course about 9.2 NM out of Aviationary (about 5 NM east of the Ridge), when the smoke and the TFR close the
// pass. The heading by plotter or by eye, the distance, the time and fuel; the cruising altitude for the new course.
export const DIV = (() => {
  const t = 9.2 / L.nm, from = [L.a[0] + (L.b[0] - L.a[0]) * t, L.a[1] + (L.b[1] - L.a[1]) * t], to = ap('KXYN'), g = leg(from, to);
  const mc = trueToMag(g.tc), alts = vfrAlts(mc, 3500, 7500);
  // the highest ground along the way, and how far it is above the ground there at the new altitude
  const alt = 5500, cr = cruiseAt(alt, 2500), tas = Math.round(cr.ktas), gph = Math.round(cr.gph * 10) / 10;
  const W = windTri(g.tc, tas, TRIP.wind), gs = Math.round(W.gs), min = minutes(Math.round(g.nm), gs), gal = gph * hours(Math.round(g.nm), gs);
  const river = REGION.land.rivers.find((r) => r.name === 'North Fork');
  return { from, to, alongNm: 9.2, tc: g.tc, mc, nm: g.nm, hiFt: Math.round(g.hiFt), hiAt: g.hiAt, alt, alts, tas, gph, wca: W.wca, th: norm360(g.tc + Math.round(W.wca)), gs, min, gal, river,
    tfr: REGION.airspace.find((a) => a.id === 'tfr-fire'), ctaf: REGION.airports.find((a) => a.id === 'KXYN').ctaf, elev: REGION.airports.find((a) => a.id === 'KXYN').elev };
})();
// how far a point is from the TFR's middle (it covers 3 NM round it, surface to 7,500 ft MSL)
export const inTfr = (x, y) => { const s = DIV.tfr.shape; return Math.hypot(x - s.cx, y - s.cy) <= s.r; };
export { L as LEG4, elevFt };

// the flight after the student's correction: from minute m0 the true heading ihT (the intercept) until the airplane is
// back on the course line, then nhT (the old heading plus the angle off). Returns the path and when it was back.
export function correctedPath(m0, ihT, nhT, wind = REAL_WIND) {
  const inter = flyLeg({ wind, plan: [{ at: m0, th: ihT }] });
  const back = inter.find((s) => s.m > m0 + 1e-9 && s.off <= 0) || null;
  const path = back ? flyLeg({ wind, plan: [{ at: m0, th: ihT }, { at: back.m, th: nhT }] }) : inter;
  return { path, back: back ? { m: back.m, nm: back.nm } : null };
}
// the position at a minute, between two samples of a path (samples every `step` minutes from 0)
export function posAt(path, m) {
  if (!path.length) return null; const dt = path.length > 1 ? path[1].m - path[0].m : 1, i = Math.max(0, Math.min(path.length - 2, Math.floor(m / dt)));
  const a = path[i], b = path[i + 1] || a, f = Math.max(0, Math.min(1, (m - a.m) / (dt || 1)));
  const lerp = (k) => a[k] + (b[k] - a[k]) * f;
  return { m, x: lerp('x'), y: lerp('y'), ft: lerp('ft'), nm: lerp('nm'), off: lerp('off'), th: f < 0.5 ? a.th : b.th, track: a.track, gs: a.gs, end: m >= path.at(-1).m };
}
// when the airplane reaches the end of the leg (Cedar Flats, abeam its middle), minutes
export const endOf = (path) => { const e = path.at(-1); return e.m + (L.nm - e.nm) / e.gs * 60; };
