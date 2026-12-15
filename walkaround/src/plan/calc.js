// The calculation engine of "Plan a Complete Flight" (Section 11). Pure functions: numbers in, numbers out, no page
// code. The page, the grading engine, the data check (walkaround/check-plan.mjs) and the unit tests
// (tests/planning-calc.mjs, run against FAA worked examples) all use this one file.
//
// Conventions (the brief's): wind direction is where the wind blows FROM, in degrees true. Angles in degrees,
// altitudes in feet, temperatures in °C, speeds in knots, distances in nautical miles, fuel in US gallons, weights in
// pounds, arms in inches aft of the datum, moments in pound-inches.
// Variation is a signed number, east positive: 3°E is +3, 7°W is -7 ("east is least, west is best": MH = TH - E + W).
// A wind correction angle is signed: positive means the heading is to the right of the course.

const D2R = Math.PI / 180;
export const LB_PER_GAL = 6;          // avgas, PHAK (FAA-H-8083-25C) 10-2
export const MPH_PER_KT = 1.15;       // PHAK 16-11: "multiply speed in knots by 1.15"

// ---------------------------------------------------------------- angles
export const norm360 = (a) => ((a % 360) + 360) % 360;
/** signed difference a - b, from -180 to +180 */
export const angDiff = (a, b) => { const d = norm360(a - b); return d > 180 ? d - 360 : d; };
/** a heading as pilots write it: 0 becomes 360, three digits */
export const hdg3 = (a) => { const r = Math.round(norm360(a)); return String(r === 0 ? 360 : r).padStart(3, '0'); };

/** "3E" or "3°E" -> 3, "7W" -> -7, a number passes through (east positive) */
export function variation(v) {
  if (typeof v === 'number') return v;
  const m = String(v).trim().match(/^(\d+(?:\.\d+)?)\s*°?\s*([EW])$/i);
  if (!m) throw new Error('variation must look like 3E or 7W: ' + v);
  return (m[2].toUpperCase() === 'E' ? 1 : -1) * Number(m[1]);
}

// ---------------------------------------------------------------- the wind triangle
/**
 * WCA = asin(WS sin(WD - TC) / TAS); GS = TAS cos(WCA) - WS cos(WD - TC); TH = TC + WCA.
 * Returns null when the crosswind is stronger than the airspeed (no heading holds the course).
 */
export function windTriangle({ tc, tas, wd, ws }) {
  if (!(tas > 0)) throw new Error('true airspeed must be above zero');
  const rel = (wd - tc) * D2R, s = (ws * Math.sin(rel)) / tas;
  if (Math.abs(s) > 1) return null;
  const wca = Math.asin(s) / D2R;
  const gs = tas * Math.cos(wca * D2R) - ws * Math.cos(rel);
  return { wca, th: norm360(tc + wca), gs };
}

/** MH = TH + west variation - east variation */
export const magneticHeading = (th, v) => norm360(th - variation(v));
/** a true direction to magnetic (the same rule; also for a course: MC = TC - E + W) */
export const toMagnetic = magneticHeading;
/** CH = MH + deviation (the compass card's correction, signed as printed: +2 means add 2) */
export const compassHeading = (mh, dev = 0) => norm360(mh + dev);

/** the whole chain TC -> TH -> MH -> CH, with GS. dev is the deviation card's correction for this heading */
export function headingChain({ tc, tas, wd, ws, variation: v, deviation = 0 }) {
  const w = windTriangle({ tc, tas, wd, ws }); if (!w) return null;
  const mh = magneticHeading(w.th, v);
  return { tc: norm360(tc), wca: w.wca, th: w.th, variation: variation(v), mh, deviation, ch: compassHeading(mh, deviation), gs: w.gs };
}

// ---------------------------------------------------------------- time, distance, fuel
export const hours = (distNM, gs) => { if (!(gs > 0)) throw new Error('groundspeed must be above zero'); return distNM / gs; };
export const minutes = (distNM, gs) => hours(distNM, gs) * 60;
export const distance = (gs, hrs) => gs * hrs;
export const groundspeed = (distNM, hrs) => distNM / hrs;
export const fuelGal = (hrs, gph) => hrs * gph;

/** one leg: { distNM, gs, gph, extraMin (climb, as the plan adds it), extraGal } -> time and fuel */
export function leg({ distNM, gs, gph, extraMin = 0, extraGal = 0 }) {
  const cruiseMin = minutes(distNM, gs), timeMin = cruiseMin + extraMin;
  return { distNM, gs, cruiseMin, timeMin, fuelGal: (timeMin / 60) * gph + extraGal };
}
/** totals of several legs (each from leg()) */
export function totals(legs) {
  return legs.reduce((t, l) => ({ distNM: t.distNM + l.distNM, timeMin: t.timeMin + l.timeMin, fuelGal: t.fuelGal + l.fuelGal }), { distNM: 0, timeMin: 0, fuelGal: 0 });
}
/** minutes as h:mm */
export const hmm = (min) => { const m = Math.round(min); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };

// ---------------------------------------------------------------- the atmosphere
/** PA = field elevation + (29.92 - altimeter setting) x 1000 */
export const pressureAltitude = (elev, altimeter) => elev + (29.92 - altimeter) * 1000;
/** ISA temperature = 15 - 2 x PA / 1000 (°C) */
export const isaTempC = (pa) => 15 - (2 * pa) / 1000;
/** DA ~ PA + 120 x (OAT - ISA temperature): an approximation, close to the PHAK chart but not the same */
export const densityAltitude = (pa, oatC) => pa + 120 * (oatC - isaTempC(pa));
export const fToC = (f) => ((f - 32) * 5) / 9;
export const cToF = (c) => (c * 9) / 5 + 32;

// ---------------------------------------------------------------- wind on a runway
/** "17" -> 170, "09L" -> 90 (a runway number is its magnetic heading rounded to tens) */
export const runwayHeading = (rwy) => { const n = parseInt(String(rwy), 10); if (!(n >= 1 && n <= 36)) throw new Error('runway 1 to 36: ' + rwy); return n * 10; };
/**
 * headwind = WS cos(angle), crosswind = WS sin(angle), angle = wind direction - runway heading.
 * headwind < 0 is a tailwind; crosswind > 0 comes from the right, < 0 from the left.
 * The wind and the runway must be in the same reference (the brief and the PHAK examples use them as given).
 */
export function windComponents({ runway, rwyHdg, wd, ws }) {
  const h = rwyHdg != null ? rwyHdg : runwayHeading(runway), a = angDiff(wd, h) * D2R;
  const head = ws * Math.cos(a), cross = ws * Math.sin(a);
  return { headwind: head, crosswind: cross, crossAbs: Math.abs(cross), from: cross > 0.05 ? 'right' : cross < -0.05 ? 'left' : 'straight', tail: head < 0 };
}

// ---------------------------------------------------------------- weight and balance
export const moment = (weight, arm) => weight * arm;
export const galToLb = (gal, lbPerGal = LB_PER_GAL) => gal * lbPerGal;
export const lbToGal = (lb, lbPerGal = LB_PER_GAL) => lb / lbPerGal;
/** items: [{ weight, arm }] or [{ weight, moment }]; CG = total moment / total weight */
export function loadTotals(items) {
  let weight = 0, mom = 0;
  for (const it of items) { const w = Number(it.weight) || 0; weight += w; mom += it.moment != null ? Number(it.moment) : w * Number(it.arm); }
  return { weight, moment: mom, cg: weight > 0 ? mom / weight : NaN };
}
/** after burning fuel from one tank (its arm): the landing weight, moment and CG */
export function afterBurn(t, burnGal, fuelArm, lbPerGal = LB_PER_GAL) {
  const lb = galToLb(burnGal, lbPerGal), weight = t.weight - lb, mom = t.moment - lb * fuelArm;
  return { weight, moment: mom, cg: mom / weight, burnLb: lb };
}
/**
 * The CG limits at a weight, by straight lines between the aircraft's envelope points.
 * env = { fwd: [[weight, cg], ...], aft: [[weight, cg], ...], maxWeight } sorted by weight; below the first point the
 * first limit holds (the testing supplement's "2,475 lb or less").
 */
export function cgLimits(env, weight) {
  const at = (pts) => {
    if (weight <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) if (weight <= pts[i][0]) { const [w0, c0] = pts[i - 1], [w1, c1] = pts[i]; return c0 + ((weight - w0) / (w1 - w0)) * (c1 - c0); }
    return pts[pts.length - 1][1];
  };
  return { fwd: at(env.fwd), aft: at(env.aft) };
}
/** is this weight and CG inside the envelope? reasons name every problem */
export function checkEnvelope(env, weight, cg) {
  const { fwd, aft } = cgLimits(env, weight), reasons = [];
  if (weight > env.maxWeight + 1e-9) reasons.push('over');
  if (cg < fwd - 1e-9) reasons.push('forward');
  if (cg > aft + 1e-9) reasons.push('aft');
  return { ok: reasons.length === 0, reasons, fwd, aft, maxWeight: env.maxWeight, overBy: Math.max(0, weight - env.maxWeight) };
}

// ---------------------------------------------------------------- rules: cruising altitude and fuel reserve
/**
 * 14 CFR 91.159(a), VFR more than 3,000 ft above the surface: magnetic course 0-179, odd thousands + 500;
 * 180-359, even thousands + 500. Returns { applies, ok, want: 'odd'|'even', why }.
 */
export function vfrCruise({ mc, altMSL, agl }) {
  const want = norm360(mc) < 180 ? 'odd' : 'even';
  if (agl != null && agl <= 3000) return { applies: false, ok: true, want, why: 'at or below 3,000 ft above the surface the rule does not apply' };
  const th = (altMSL - 500) / 1000, whole = Math.abs(th - Math.round(th)) < 1e-9;
  if (!whole) return { applies: true, ok: false, want, why: 'not a thousand plus 500 ft' };
  const odd = Math.round(th) % 2 === 1;
  return { applies: true, ok: odd === (want === 'odd'), want, why: odd === (want === 'odd') ? '' : `magnetic course ${hdg3(mc)} needs ${want} thousands plus 500` };
}
/** the cruising altitudes that suit a magnetic course, between two altitudes */
export function vfrCruiseOptions(mc, lo = 3500, hi = 17500) { const out = []; for (let a = 1500; a <= hi; a += 1000) if (a >= lo && vfrCruise({ mc, altMSL: a }).ok) out.push(a); return out; }
/** 14 CFR 91.151(a): VFR fuel reserve at normal cruising speed, 30 min by day, 45 min at night */
export const reserveMinutes = (night) => (night ? 45 : 30);
export const reserveGal = (gph, night) => (gph * reserveMinutes(night)) / 60;
/** fuel plan: trip fuel (gal) + reserve against the usable fuel on board */
export function fuelCheck({ tripGal, gph, night, usableGal, personalReserveMin }) {
  const res = reserveGal(gph, night), need = tripGal + res, left = usableGal - tripGal;
  const pr = personalReserveMin ? (gph * personalReserveMin) / 60 : null;
  return { reserveGal: res, requiredGal: need, leftAtLandingGal: left, leftMin: (left / gph) * 60, legal: left >= res - 1e-9, personal: pr == null ? null : left >= pr - 1e-9, personalGal: pr };
}

// ---------------------------------------------------------------- conversions
export const ktToMph = (kt) => kt * MPH_PER_KT;
export const mphToKt = (mph) => mph / MPH_PER_KT;
export const nmToSm = (nm) => nm * MPH_PER_KT;
export const smToNm = (sm) => sm / MPH_PER_KT;

// ---------------------------------------------------------------- the great circle (for a scenario's checkpoints)
/** true course and distance (NM) from one lat/lon to another (degrees, west negative), on a sphere */
export function courseDistance(a, b) {
  const f1 = a.lat * D2R, f2 = b.lat * D2R, dl = (b.lon - a.lon) * D2R;
  const y = Math.sin(dl) * Math.cos(f2), x = Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl);
  const tc = norm360(Math.atan2(y, x) / D2R);
  const c = 2 * Math.asin(Math.sqrt(Math.sin((f2 - f1) / 2) ** 2 + Math.cos(f1) * Math.cos(f2) * Math.sin(dl / 2) ** 2));
  return { tc, nm: (c / D2R) * 60 };
}
/** "N41°45.81'" or "W96°10.68'" -> signed degrees */
export function dm(s) {
  const m = String(s).match(/^([NSEW])\s*(\d+)°\s*(\d+(?:\.\d+)?)/i); if (!m) throw new Error('lat/lon like N41°45.81\': ' + s);
  const v = Number(m[2]) + Number(m[3]) / 60; return /[SW]/i.test(m[1]) ? -v : v;
}

// ---------------------------------------------------------------- reading a cruise table (the FAA's Figure 35 shape)
/**
 * rows: [[pa, tasM20, tas0, tasP20, gphM20, gph0, gphP20, ...]] by pressure altitude. Straight-line interpolation
 * between the two pressure altitudes around pa, then between the temperature columns (ISA -20, ISA, ISA +20 °C).
 * Outside the table it holds the nearest edge (and says so).
 */
export function cruisePerf(rows, pa, isaDev = 0) {
  const r = [...rows].sort((a, b) => a[0] - b[0]);
  const clampP = Math.min(Math.max(pa, r[0][0]), r[r.length - 1][0]), dev = Math.min(Math.max(isaDev, -20), 20);
  let i = r.findIndex((x) => x[0] >= clampP); if (i <= 0) i = 1;
  const a = r[i - 1], b = r[i], k = b[0] === a[0] ? 0 : (clampP - a[0]) / (b[0] - a[0]);
  const col = (j) => a[j] + (b[j] - a[j]) * k;
  const byT = (c0) => { const lo = dev < 0 ? col(c0) : col(c0 + 1), hi = dev < 0 ? col(c0 + 1) : col(c0 + 2), t = dev < 0 ? (dev + 20) / 20 : dev / 20; return lo + (hi - lo) * t; };
  return { tas: byT(1), gph: byT(4), edge: clampP !== pa || dev !== isaDev };
}

// ---------------------------------------------------------------- the chart picture (Stage 2)
/** a chart's straight-line fit from longitude/latitude to picture pixels: x = ax0 lon + ax1 lat + ax2 (same for y) */
export const toChart = (g, lat, lon) => ({ x: g.ax[0] * lon + g.ax[1] * lat + g.ax[2], y: g.ay[0] * lon + g.ay[1] * lat + g.ay[2] });
/** the same fit backwards: picture pixels to latitude and longitude */
export function fromChart(g, x, y) {
  const [a, b, c] = g.ax, [d, e, f] = g.ay, det = a * e - b * d, X = x - c, Y = y - f;
  return { lon: (e * X - b * Y) / det, lat: (-d * X + a * Y) / det };
}
/**
 * where a point sits relative to the great circle from a to b: distance along it from a and to the side of it
 * (NM; cross > 0 is right of the course). Used for checkpoints abeam the line and for airspace and obstacles.
 */
export function alongCross(a, b, p) {
  const ab = courseDistance(a, b), ap = courseDistance(a, p), d = (ap.nm / 60) * D2R;
  const xt = Math.asin(Math.sin(d) * Math.sin((ap.tc - ab.tc) * D2R));
  const at = Math.acos(Math.max(-1, Math.min(1, Math.cos(d) / Math.cos(xt))));
  const sign = Math.cos((ap.tc - ab.tc) * D2R) < 0 ? -1 : 1;   // a point behind the start has a negative distance
  return { along: (sign * at / D2R) * 60, cross: (xt / D2R) * 60 };
}
/** a picture's angle (degrees clockwise from straight up) of the line from p to q */
export const screenAngle = (p, q) => norm360(Math.atan2(q.x - p.x, -(q.y - p.y)) / D2R);

// ---------------------------------------------------------------- cruising altitude (Stage 2)
/**
 * Checks of a VFR cruising altitude over a route: 14 CFR 91.159 (applies wherever the airplane is more than 3,000 ft
 * above the surface, so it is judged over the lowest marked ground), clearance over the highest MEF and the highest
 * obstacle, and whether the altitude is inside a Class D ceiling at the destination.
 * { mc, altMSL, groundMin, groundMax, mefMax, obstacleMax, classDCeiling }
 */
export function cruiseChecks({ mc, altMSL, groundMin, groundMax, mefMax, obstacleMax, classDCeiling }) {
  const aglMax = altMSL - groundMin, aglMin = altMSL - groundMax;
  const rule = vfrCruise({ mc, altMSL, agl: aglMax });
  const aboveMef = altMSL - mefMax, aboveObs = altMSL - obstacleMax;
  const inD = classDCeiling != null && altMSL < classDCeiling;
  return { rule, aglMin, aglMax, aboveMef, aboveObs, inClassD: inD, ok: rule.ok && aboveMef > 0 };
}
