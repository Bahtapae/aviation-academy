// Step 10 (File and fly) as numbers, with no page code, so the tests can check it:
//   flightPlanFacts / flightPlanSpec  the VFR flight plan on FAA Form 7233-4 (AIM 5-1-5 and Appendix 4), graded
//   replay                            "Fly your plan": the airplane flies the student's own heading and the scenario's
//                                     real wind; where it is, and when, at each checkpoint, against the plan's times
//   diversionFacts / diversionSpec    the mid-flight curveball: heading, distance, time and fuel to a diversion airport
import * as C from './calc.js';
import { navResult, navLegs, routeGeo, fuelPlan } from './expect.js';

const nm = (x) => (Number.isFinite(x) ? x : NaN);
const r0 = Math.round;

// ---------------------------------------------------------------- the flight plan form
/** a four-letter identifier as the AIM asks for it: KTQE for TQE (US airports with a three-letter identifier) */
export const icao = (id) => (/^[A-Z]{3}$/.test(id) ? 'K' + id : id);
/** minutes as the form's HHMM */
export const hhmm = (min) => { const m = r0(min); return String(Math.floor(m / 60)).padStart(2, '0') + String(m % 60).padStart(2, '0'); };
/** what a student typed into an HHMM box, in minutes: "0021" -> 21, "1:05" -> 65, "21" -> 21 */
export function hhmmToMin(s) {
  const t = String(s ?? '').trim().replace(/\s|h|min/gi, ''); if (!t) return null;
  const m = t.match(/^(\d{1,2}):(\d{2})$/); if (m) return Number(m[1]) * 60 + Number(m[2]);
  if (/^\d{4}$/.test(t)) return Number(t.slice(0, 2)) * 60 + Number(t.slice(2));
  return /^\d{1,3}$/.test(t) ? Number(t) : NaN;
}
/** everything the form needs from the plan: the AIM's formats (N + 4 digits of TAS, A + 3 digits of altitude) */
export function flightPlanFacts(sc, ac) {
  const n = navResult(sc, ac), L = navLegs(sc, ac), F = sc.file || {};
  const usable = sc.load.fuel.mainGal + sc.load.fuel.auxGal, endMin = (usable / n.gph) * 60;
  const pob = (sc.mission.people || []).filter((p) => p.seat !== 'off').length || Object.keys(sc.load.seats).length;
  return {
    acid: F.acid, rules: 'V', type: 'ZZZZ', wake: ac.envelope.maxWeight <= 15500 ? 'L' : 'M', eq10a: F.eq10a || 'S', eq10b: F.eq10b || 'C',
    dep: icao(sc.route.from), depTime: sc.mission.departUtc.replace('Z', ''), speed: r0(n.tas), speedText: 'N' + String(r0(n.tas)).padStart(4, '0'),
    level: 'A' + String(r0(sc.cruise.altitude / 100)).padStart(3, '0'), route: 'DCT', dest: icao(sc.route.to), eetMin: L.totalMin, eet: hhmm(L.totalMin),
    eetNoClimb: L.totalMin - L.climbMin, altn: icao(sc.route.alternate), usableGal: usable, gph: n.gph, endMin, endurance: hhmm(endMin), pob,
    type18: F.typ || 'TYP/' + (ac.label || 'SAMPLE TRAINING AIRCRAFT').toUpperCase().replace(/[^A-Z0-9 ]/g, ''), color: F.color, pilot: F.pilot,
  };
}
/** normalise what a student typed in a text box of the form (upper case, no spaces; TQE -> KTQE where it is an airport) */
export function normFp(id, v) {
  let s = String(v ?? '').toUpperCase().replace(/\s+/g, '').replace(/Z$/, '');
  if (!s) return '';
  if (['dep', 'dest', 'altn'].includes(id)) s = icao(s);
  if (id === 'route' && s === 'DIRECT') s = 'DCT';
  if (id === 'depTime') s = s.replace(':', '');
  return s;
}
/** the graded boxes of the form, as a grade.js chain. Text boxes are compared after normFp() */
export function flightPlanSpec(sc, ac) {
  const f = flightPlanFacts(sc, ac), local = sc.mission.departLocal || '';
  const localHHMM = (() => { const m = local.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i); if (!m) return null; let h = Number(m[1]) % 12; if (/pm/i.test(m[3])) h += 12; return String(h).padStart(2, '0') + m[2]; })();
  const L = 'fly-plan';
  return {
    f,
    fields: [
      { id: 'rules', label: 'Item 8: flight rules', kind: 'choice', lesson: L, spot: 'item8', compute: () => 'V',
        causes: [{ id: 'i', text: 'I is for IFR. A VFR flight plan files V.', compute: () => 'I' }] },
      { id: 'wake', label: 'Item 9: wake turbulence category', kind: 'choice', lesson: L, spot: 'item9', compute: () => f.wake,
        causes: [{ id: 'm', text: 'MEDIUM is for maximum takeoff weights above 15,500 lb. This airplane’s maximum is 2,950 lb: LIGHT.', compute: () => 'M' }] },
      { id: 'dep', label: 'Item 13: departure airport', kind: 'choice', lesson: L, spot: 'item13', compute: () => f.dep,
        causes: [{ id: 'dest', text: 'That is the destination. Item 13 is where you take off.', compute: () => f.dest }] },
      { id: 'depTime', label: 'Item 13: departure time (UTC)', kind: 'choice', lesson: L, spot: 'item13', compute: () => f.depTime,
        causes: localHHMM ? [{ id: 'local', text: `That is the local time (${local}). The form takes UTC: ${f.depTime}.`, compute: () => localHHMM }] : [] },
      { id: 'speed', label: 'Item 15: cruising speed (true airspeed, knots)', kind: 'speed', lesson: L, spot: 'item15', compute: () => f.speed,
        causes: [{ id: 'gs', text: 'That is the groundspeed. Item 15 files the true airspeed: the wind changes, the airspeed does not.', compute: () => navResult(sc, ac).gs },
          { id: 'mph', text: 'That is miles per hour. The form takes knots after the N.', compute: () => C.ktToMph(f.speed) }] },
      { id: 'level', label: 'Item 15: cruising altitude', kind: 'choice', lesson: L, spot: 'item15', compute: () => f.level,
        causes: [{ id: 'ft', text: `The form wants A and three digits in hundreds of feet: ${f.level}.`, compute: () => String(sc.cruise.altitude) },
          { id: 'vfr', text: `The PHAK’s older domestic form allowed “VFR” here. FAA Form 7233-4, as the AIM’s Appendix 4 explains it, takes A and three digits in hundreds of feet: ${f.level}.`, compute: () => '__vfr' }] },
      { id: 'route', label: 'Item 15: route', kind: 'choice', lesson: L, spot: 'item15', compute: () => 'DCT' },
      { id: 'dest', label: 'Item 16: destination', kind: 'choice', lesson: L, spot: 'item16', compute: () => f.dest,
        causes: [{ id: 'altn', text: 'That is the alternate. Item 16 starts with where you plan to land.', compute: () => f.altn }] },
      { id: 'eet', label: 'Item 16: total estimated elapsed time (minutes)', kind: 'time', lesson: L, spot: 'item16', compute: () => f.eetMin,
        causes: [{ id: 'noclimb', text: `That leaves out the climb allowance: the PHAK’s own example adds it (${r0(f.eetMin)} min with the ${navLegs(sc, ac).climbMin} min climb).`, compute: () => f.eetNoClimb, tol: 0.6 }] },
      { id: 'altn', label: 'Item 16: alternate airport', kind: 'choice', lesson: L, spot: 'item16', compute: () => f.altn,
        causes: [{ id: 'dest', text: 'That is the destination. The alternate is where you go if you can’t land there.', compute: () => f.dest }] },
      { id: 'endurance', label: 'Item 19 E/: fuel endurance (minutes)', kind: 'endurance', lesson: L, spot: 'item19', compute: () => f.endMin,
        causes: [{ id: 'trip', text: 'That is the fuel for this trip. Endurance is how long all the usable fuel on board lasts: gallons ÷ gallons per hour.', compute: () => (navLegs(sc, ac).flightGal / f.gph) * 60, tol: 6 },
          { id: 'gal', text: 'That is the fuel in gallons. Endurance is a time: usable gallons ÷ gallons per hour, in hours and minutes.', compute: () => f.usableGal, tol: 0.5 }] },
      { id: 'pob', label: 'Item 19 P/: persons on board', kind: 'count', lesson: L, spot: 'item19', compute: () => f.pob,
        causes: [{ id: 'pax', text: 'That leaves out the pilot. Persons on board counts everyone, you too.', compute: () => f.pob - 1 }] },
    ],
  };
}
/** a student's form entries made ready for gradeChain: text boxes normalised, HHMM boxes in minutes, N0158 -> 158 */
export function fpEntries(en = {}) {
  const out = {};
  for (const [k, v] of Object.entries(en)) {
    if (v == null || v === '') continue;
    if (k === 'eet' || k === 'endurance') { const m = hhmmToMin(v); out[k] = m == null ? '' : String(m); }
    else if (k === 'speed') out[k] = String(v).toUpperCase().replace(/^N0*/, '').trim();
    else if (k === 'pob') out[k] = String(v).toUpperCase().replace(/^P\//, '').replace(/^0+(?=\d)/, '').trim();
    else if (k === 'level') { const s = normFp(k, v); out[k] = s === 'VFR' ? '__vfr' : s; }
    else out[k] = normFp(k, v);
  }
  return out;
}

// ---------------------------------------------------------------- "Fly your plan"
/** the ground track and groundspeed of a heading flown through a wind: heading (true), TAS, wind from wd at ws */
export function flyHeading({ th, tas, wd, ws }) {
  const r = Math.PI / 180, to = wd + 180;
  const vx = tas * Math.sin(th * r) + ws * Math.sin(to * r), vy = tas * Math.cos(th * r) + ws * Math.cos(to * r);
  return { track: C.norm360(Math.atan2(vx, vy) / r), gs: Math.hypot(vx, vy) };
}
/**
 * Fly a navigation log. plan: { mh, legs: [{ to, timeMin, fuelGal }] } (the student's own numbers; missing ones are
 * taken from the correct plan and flagged). The airplane holds the plan's magnetic heading (true = MH + east
 * variation) at the plan's true airspeed in the scenario's real wind. At each checkpoint: when it is abeam, how far
 * to the side, against the student's planned time and fuel. The ghost flies the correct heading.
 */
export function replay(sc, ac, plan = {}) {
  const n = navResult(sc, ac), L = navLegs(sc, ac), g = routeGeo(sc), cr = sc.cruise, v = C.variation(sc.route.variation);
  const fly = (mh) => { const f = flyHeading({ th: C.norm360(mh + v), tas: n.tas, wd: cr.wind.dir, ws: cr.wind.kt }); return { ...f, off: C.angDiff(f.track, g.tc) }; };
  const mh = Number.isFinite(plan.mh) ? plan.mh : n.mh, me = fly(mh), ghost = fly(n.mh);
  let pT = 0, pF = 0, aPrev = 0;
  const pts = g.legs.map((l, i) => {
    const pl = plan.legs?.[i] || {}, tMin = Number.isFinite(pl.timeMin) ? pl.timeMin : L.rows[i].timeMin, fGal = Number.isFinite(pl.fuelGal) ? pl.fuelGal : L.rows[i].fuelGal;
    pT += tMin; pF += fGal;
    const along = l.cumNM, cosd = Math.cos(me.off * Math.PI / 180);
    const tAct = cosd > 0.05 ? (along / (me.gs * cosd)) * 60 : Infinity, side = (me.gs * (tAct / 60)) * Math.sin(me.off * Math.PI / 180);
    // off the line: how far the airplane is from the course line when it is abeam the checkpoint (ACS PA.VI.A.S5 measures
    // position against the planned route, not against the landmark beside it)
    const crossErr = side, fAct = (tAct / 60) * n.gph, r = { to: l.to, name: l.toName, along, cpCross: l.cross, planMin: pT, actMin: tAct, dtMin: tAct - pT, planGal: pF, actGal: fAct, dGal: fAct - pF, crossErr, ghostMin: (along / ghost.gs) * 60 };
    r.onCourse = Math.abs(crossErr) <= 1; r.onTime = Math.abs(r.dtMin) <= 1; r.ok = r.onCourse && r.onTime; aPrev = along; return r;
  });
  return { tc: g.tc, distNM: g.distNM, tas: n.tas, gph: n.gph, mh, me, ghost, truth: { mh: n.mh, gs: n.gs }, pts, ok: pts.every((p) => p.ok), right: pts.filter((p) => p.ok).length, total: pts.length };
}

// ---------------------------------------------------------------- the diversion
/** a diversion point's latitude and longitude: a checkpoint of the route, or a chart position */
function pointOf(sc, at) {
  const cp = sc.route.checkpoints.find((c) => c.id === at);
  if (cp) return { lat: cp.lat, lon: cp.lon, chart: cp.chart, name: cp.name };
  const a = sc.airports[at]; return { lat: a.lat, lon: a.lon, chart: a.chart, name: a.name };
}
/** from the diversion point to one candidate: true course, distance, the heading chain in the cruise wind, time, fuel */
export function diversionFacts(sc, ac, id) {
  const D = sc.diversion, P = pointOf(sc, D.at), c = D.candidates.find((x) => x.id === id), n = navResult(sc, ac), cr = sc.cruise;
  const cd = C.courseDistance(P, c), ch = C.headingChain({ tc: cd.tc, tas: n.tas, wd: cr.wind.dir, ws: cr.wind.kt, variation: sc.route.variation, deviation: sc.route.deviation || 0 });
  const mc = C.toMagnetic(cd.tc, sc.route.variation), min = (cd.nm / ch.gs) * 60;
  return { P, c, tc: cd.tc, mc, distNM: cd.nm, ...ch, min, gal: (min / 60) * n.gph, tas: n.tas, gph: n.gph };
}
/** the graded estimate: magnetic heading, distance, time, fuel to the student's pick, with the wider in-flight tolerances */
export function diversionSpec(sc, ac, id) {
  const d = diversionFacts(sc, ac, id), L = 'fly-divert';
  return {
    d,
    fields: [
      { id: 'dmh', label: `Magnetic heading to ${d.c.name}`, kind: 'divHeading', circular: true, lesson: L, spot: 'estimate', compute: () => d.mh,
        causes: [{ id: 'true', text: 'That is the true course or heading. Your compass is magnetic: east variation comes off.', compute: () => d.tc, tol: 4 },
          { id: 'recip', text: 'That points away from the airport: the reciprocal.', compute: () => C.norm360(d.mh + 180), tol: 15 }] },
      { id: 'ddist', label: `Distance to ${d.c.name} (NM)`, kind: 'divDistance', lesson: L, spot: 'estimate', compute: () => d.distNM,
        causes: [{ id: 'sm', text: 'That matches statute miles. Use the nautical-mile scale.', compute: () => C.nmToSm(d.distNM), tol: 2 }] },
      { id: 'dmin', label: 'Time to get there (min)', kind: 'divTime', lesson: L, spot: 'estimate', compute: (v) => (nm(v.ddist) / d.gs) * 60,
        causes: [{ id: 'hours', text: 'That is hours. Multiply by 60 for minutes.', compute: (v) => nm(v.ddist) / d.gs, tol: 0.1 }] },
      { id: 'dgal', label: 'Fuel to get there (gal)', kind: 'divFuel', lesson: L, spot: 'estimate', compute: (v) => (nm(v.dmin) / 60) * d.gph,
        causes: [{ id: 'minxgph', text: 'That multiplies minutes by gallons per hour. Divide the minutes by 60 first.', compute: (v) => nm(v.dmin) * d.gph, tol: 5 }] },
    ],
  };
}
/** points for speed: the brief grades the diversion "on accuracy and speed" (sc.diversion.speed: full and half marks) */
export function speedPoints(sec, S = { full: 180, half: 300 }) { return sec <= S.full ? 2 : sec <= S.half ? 1 : 0; }
export { fuelPlan };
