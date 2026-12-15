// What Steps 4, 5 and 8 grade, as field lists for grade.js (gradeChain). Each field computes its expected value from
// the fields before it, so a right answer from the student's own earlier numbers counts (carry-forward), and each
// names the usual wrong methods ("causes") with the lesson and the exact spot (data-spot) to go back to.
import * as C from './calc.js';
import { routeGeo, navLegs, navResult } from './expect.js';

const nm = (x) => (Number.isFinite(x) ? x : NaN);

/** Step 4: true course and the distance from the departure airport to each checkpoint and the destination */
/** a place's short name for the cause texts: "Tekamah Muni" -> "Tekamah", "Sioux Gateway/Col Bud Day Fld" -> "Sioux Gateway" */
export const shortName = (a) => a.short || String(a.name).replace(/\/.*$/, '').replace(/\s+(Muni|Rgnl|Fld|Field|Meml|Airport)\b.*$/i, '');
/** "the wind (305°)" side words for the WCA cause: from the left or the right of the course */
const windSide = (tc, wd) => (C.angDiff(wd, tc) < 0 ? 'left' : 'right');

export function routeSpec(sc) {
  const r = routeGeo(sc), A = sc.airports[sc.route.from], B = sc.airports[sc.route.to], mc = C.toMagnetic(r.tc, sc.route.variation);
  return {
    fields: [
      { id: 'tc', label: 'True course', kind: 'course', circular: true, lesson: 'route-plotter', spot: 'read-course', compute: () => r.tc,
        causes: [
          { id: 'mc', text: 'That is the magnetic course: variation comes later, in the heading chain (Step 5). The plotter reads true course, against a meridian.', compute: () => mc, tol: 1, lesson: 'route-plotter', spot: 'true-course' },
          { id: 'recip', text: 'That is the reciprocal, the way back. Lay the plotter pointing from ' + shortName(A) + ' toward ' + shortName(B) + ' and read where the north end of the meridian crosses the scale.', compute: () => C.norm360(r.tc + 180), lesson: 'route-draw', spot: 'reciprocal' },
          { id: 'par-l', text: 'That is 90° off: it reads like a measurement against an east-west line. True course is measured against a meridian, a north-south line.', compute: () => C.norm360(r.tc - 90), spot: 'read-course' },
          { id: 'par-r', text: 'That is 90° off: it reads like a measurement against an east-west line. True course is measured against a meridian, a north-south line.', compute: () => C.norm360(r.tc + 90), spot: 'read-course' },
        ] },
      ...r.legs.map((l) => ({
        id: 'd_' + l.to, label: `Distance from ${A.id} to ${l.toName}${Math.abs(l.cross) > 0.5 ? ' (abeam)' : ''}`, kind: 'distance', lesson: 'route-plotter', spot: 'read-distance', compute: () => l.cumNM,
        causes: [
          { id: 'sm', text: 'That matches the statute-mile scale. A navigation log uses nautical miles: read the NM scale.', compute: () => C.nmToSm(l.cumNM), tol: 0.6, spot: 'nm-scale' },
          ...(l.cumNM - l.distNM > 1 ? [{ id: 'leg', text: 'That is the distance from the checkpoint before it. This box asks for the distance from ' + shortName(A) + '; the navigation log turns these into legs.', compute: () => l.distNM, tol: 0.6, spot: 'read-distance' }] : []),
        ],
      })),
    ],
  };
}

/** Step 5: the navigation log. Headings once for the straight course, then each leg's distance, time and fuel */
export function navlogSpec(sc, ac) {
  const L = navLegs(sc, ac), n = L.n, cr = sc.cruise, v0 = C.variation(sc.route.variation), dev = sc.route.deviation || 0;
  const A = sc.airports[sc.route.from], side = windSide(n.tc, cr.wind.dir), vName = `${Math.abs(v0)}° ${v0 >= 0 ? 'east' : 'west'}`, cm = L.climbMin;
  const tri = (v) => C.windTriangle({ tc: nm(v.tc), tas: n.tas, wd: cr.wind.dir, ws: cr.wind.kt }) || { wca: NaN, gs: NaN };
  const legs = L.rows;
  const f = [
    { id: 'tc', label: 'True course (TC)', kind: 'course', circular: true, lesson: 'nav-log', spot: 'col-tc', compute: () => L.n.tc,
      causes: [{ id: 'mc', text: 'That is the magnetic course. The log starts from the true course you measured in Step 4; variation comes after the wind.', compute: () => C.toMagnetic(n.tc, sc.route.variation), tol: 1, lesson: 'nav-chain', spot: 'chain-order' },
        { id: 'recip', text: 'That is the reciprocal course, the way back.', compute: () => C.norm360(n.tc + 180), lesson: 'route-draw', spot: 'reciprocal' }] },
    { id: 'wca', label: 'Wind correction angle (WCA)', kind: 'heading', lesson: 'nav-wind', spot: 'wca-sign', compute: (v) => tri(v).wca,
      causes: [{ id: 'flip', text: `The sign is backward. The wind (${cr.wind.dir}°) comes from the ${side} of the course, so the nose turns ${side} into it: a ${side === 'left' ? 'minus' : 'plus'} WCA.`, compute: (v) => -tri(v).wca, lesson: 'nav-wind', spot: 'wca-sign' },
        { id: 'zero', text: 'No correction: with any crosswind the heading has to turn into the wind to hold the course.', compute: () => 0, tol: 0.5, lesson: 'nav-wind', spot: 'wca-sign' }] },
    { id: 'th', label: 'True heading (TH)', kind: 'heading', circular: true, lesson: 'nav-chain', spot: 'chain-th', compute: (v) => C.norm360(nm(v.tc) + nm(v.wca)),
      causes: [{ id: 'sub', text: 'The WCA went the wrong way: TH = TC + WCA, and a minus WCA makes the heading smaller.', compute: (v) => C.norm360(nm(v.tc) - nm(v.wca)), lesson: 'nav-chain', spot: 'chain-th' }] },
    { id: 'mh', label: 'Magnetic heading (MH)', kind: 'heading', circular: true, lesson: 'nav-variation', spot: 'east-least', compute: (v) => C.norm360(nm(v.th) - v0),
      causes: [{ id: 'east-add', text: v0 >= 0 ? `East variation was added. East is least: subtract ${vName} to go from true to magnetic.` : `West variation was subtracted. West is best: add ${vName} to go from true to magnetic.`, compute: (v) => C.norm360(nm(v.th) + v0), lesson: 'nav-variation', spot: 'east-least' },
        { id: 'from-tc', text: 'Variation was applied to the true course instead of the true heading: the wind correction is missing.', compute: (v) => C.norm360(nm(v.tc) - v0), lesson: 'nav-chain', spot: 'chain-order' }] },
    { id: 'ch', label: 'Compass heading (CH)', kind: 'heading', circular: true, lesson: 'nav-deviation', spot: 'dev-card', compute: (v) => C.norm360(nm(v.mh) + dev),
      causes: [{ id: 'var-twice', text: 'Variation was taken off twice. The deviation for this heading is 0°, so CH = MH.', compute: (v) => C.norm360(nm(v.mh) - v0), lesson: 'nav-deviation', spot: 'dev-card' }] },
    { id: 'gs', label: 'Groundspeed (GS)', kind: 'speed', lesson: 'nav-wind', spot: 'gs-head', compute: (v) => tri(v).gs,
      causes: [{ id: 'tas', text: 'That is the true airspeed. The wind has a headwind part on this course, so the groundspeed is less.', compute: () => n.tas, lesson: 'nav-wind', spot: 'gs-head' },
        { id: 'added', text: 'The headwind was added instead of subtracted: a wind from ahead of the wing slows you over the ground.', compute: (v) => 2 * n.tas - tri(v).gs, lesson: 'nav-wind', spot: 'gs-head' }] },
  ];
  for (const l of legs) {
    const k = l.to;
    f.push({ id: 'd_' + k, label: `${l.toName}: distance (NM)`, kind: 'distance', lesson: 'nav-time', spot: 'leg-dist', compute: () => l.distNM,
      causes: l.cumNM - l.distNM > 1 ? [{ id: 'cum', text: 'That is the distance from ' + shortName(A) + '. Each row of the log takes the distance from the checkpoint before it.', compute: () => l.cumNM, tol: 0.6, lesson: 'nav-time', spot: 'leg-dist' }] : [] });
    f.push({ id: 't_' + k, label: `${l.toName}: time (min)`, kind: 'time', lesson: 'nav-time', spot: 'leg-time', compute: (v) => (nm(v['d_' + k]) / nm(v.gs)) * 60,
      causes: [{ id: 'tas', text: 'That uses the true airspeed. Time over the ground comes from the groundspeed.', compute: (v) => (nm(v['d_' + k]) / n.tas) * 60, tol: 0.3, lesson: 'nav-time', spot: 'leg-time' },
        { id: 'hours', text: 'That is the time in hours. Multiply by 60 for minutes.', compute: (v) => nm(v['d_' + k]) / nm(v.gs), tol: 0.05, lesson: 'nav-time', spot: 'leg-time' }] });
    f.push({ id: 'f_' + k, label: `${l.toName}: fuel (gal)`, kind: 'fuel', lesson: 'nav-time', spot: 'leg-fuel', compute: (v) => (nm(v['t_' + k]) / 60) * n.gph,
      causes: [{ id: 'min-x-gph', text: 'That multiplies minutes by gallons per hour. Turn the minutes into hours first (divide by 60).', compute: (v) => nm(v['t_' + k]) * n.gph, tol: 2, lesson: 'nav-time', spot: 'leg-fuel' }] });
  }
  f.push({ id: 'cf', label: 'Climb allowance: fuel (gal)', kind: 'fuel', lesson: 'nav-time', spot: 'climb', compute: () => L.climbGal,
    causes: [{ id: 'min-x-gph', text: `That multiplies minutes by gallons per hour. ${cm} minutes is ${cm}/60 of an hour.`, compute: () => L.climbMin * n.gph, tol: 2, spot: 'climb' }] });
  const ids = legs.map((l) => l.to);
  f.push({ id: 'totNM', label: 'Total distance (NM)', kind: 'distance', lesson: 'nav-log', spot: 'totals', compute: (v) => ids.reduce((s, k) => s + nm(v['d_' + k]), 0) });
  f.push({ id: 'totMin', label: 'Total time (min)', kind: 'time', lesson: 'nav-time', spot: 'climb', compute: (v) => ids.reduce((s, k) => s + nm(v['t_' + k]), 0) + L.climbMin,
    causes: [{ id: 'noclimb', text: `The ${cm} minute climb allowance is missing from the total.`, compute: (v) => ids.reduce((s, k) => s + nm(v['t_' + k]), 0), tol: 0.4, spot: 'climb' }] });
  f.push({ id: 'totGal', label: 'Total fuel for the flight (gal)', kind: 'fuel', lesson: 'nav-time', spot: 'climb', compute: (v) => ids.reduce((s, k) => s + nm(v['f_' + k]), 0) + nm(v.cf),
    causes: [{ id: 'noclimb', text: 'The climb fuel is missing from the total.', compute: (v) => ids.reduce((s, k) => s + nm(v['f_' + k]), 0), tol: 0.2, spot: 'climb' }] });
  return { fields: f, L };
}

/** Step 8: fuel required, reserve met, fuel stop. own.navGal: the student's own navlog total (carried forward) */
export function fuelSpec(sc, ac) {
  const n = navResult(sc, ac), L = navLegs(sc, ac), taxi = sc.fuelPlan.taxiGal, onboard = sc.load.fuel.mainGal + sc.load.fuel.auxGal;
  const resMin = C.reserveMinutes(sc.mission.night), res = (n.gph * resMin) / 60, night = !!sc.mission.night;
  return {
    onboard, taxi, resMin,
    fields: [
      { id: 'flight', label: 'Fuel for the flight, climb included (gal)', kind: 'fuel', lesson: 'fuel-parts', spot: 'parts', compute: () => L.flightGal, ownCompute: (v, ctx) => ctx?.navGal,
        causes: [{ id: 'cruise-only', text: 'That leaves out the climb allowance.', compute: () => L.flightGal - L.climbGal, tol: 0.2, spot: 'parts' }] },
      { id: 'reserve', label: `Legal reserve: ${resMin} minutes (gal)`, kind: 'fuel', lesson: 'fuel-reserve', spot: 'rule', compute: () => res,
        causes: night ? [{ id: 'day', text: 'That is the day reserve (30 minutes). This flight is at night: 45 minutes.', compute: () => (n.gph * 30) / 60, tol: 0.2, spot: 'rule' },
          { id: 'hour', text: 'That is a whole hour of fuel. The night reserve is 45 minutes at normal cruise.', compute: () => n.gph, tol: 0.2, spot: 'rule' }]
          : [{ id: 'night', text: 'That is the night reserve (45 minutes). This flight is by day: 30 minutes.', compute: () => (n.gph * 45) / 60, tol: 0.2, spot: 'rule' },
          { id: 'hour', text: 'That is a whole hour of fuel. The day reserve is 30 minutes at normal cruise.', compute: () => n.gph, tol: 0.2, spot: 'rule' },
          { id: 'rotor', text: '20 minutes is the rule for rotorcraft. Airplanes by day: 30 minutes.', compute: () => (n.gph * 20) / 60, tol: 0.2, spot: 'rule' }] },
      { id: 'required', label: 'Fuel required: taxi + flight + reserve (gal)', kind: 'fuel', lesson: 'fuel-parts', spot: 'parts', compute: (v) => taxi + nm(v.flight) + nm(v.reserve),
        causes: [{ id: 'notaxi', text: 'The taxi fuel is missing. It burns before takeoff but still comes out of the tanks.', compute: (v) => nm(v.flight) + nm(v.reserve), tol: 0.3, spot: 'parts' },
          { id: 'nores', text: 'The reserve is missing: required fuel is what you burn plus the reserve.', compute: (v) => taxi + nm(v.flight), tol: 0.3, lesson: 'fuel-reserve', spot: 'rule' }] },
      { id: 'met', label: 'Is the legal reserve met?', kind: 'choice', lesson: 'fuel-reserve', spot: 'met', compute: (v) => (onboard - taxi - nm(v.flight) >= nm(v.reserve) - 1e-9 ? 'yes' : 'no'),
        causes: [{ id: 'flip', text: 'Compare what is left at landing with the reserve.', compute: (v) => (onboard - taxi - nm(v.flight) >= nm(v.reserve) - 1e-9 ? 'no' : 'yes') }] },
      { id: 'stop', label: 'Do you need a fuel stop?', kind: 'choice', lesson: 'fuel-check', spot: 'stop', compute: (v) => (nm(v.required) > onboard + 1e-9 ? 'yes' : 'no'),
        causes: [{ id: 'flip', text: 'A fuel stop is needed only when the fuel required is more than the usable fuel on board.', compute: (v) => (nm(v.required) > onboard + 1e-9 ? 'no' : 'yes') }] },
    ],
  };
}
