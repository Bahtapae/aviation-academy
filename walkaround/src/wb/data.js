// Section 5, Weight, Balance and Performance: every number the page uses, where it comes from, and the arithmetic.
// No DOM and no three.js here, so the checker (check-wb.mjs) can import this file in node. The checker does NOT use the
// arithmetic below to verify answers: it recomputes every answer with its own, separate code.
//
// Two kinds of data, and the page always says which:
//   verified     read by Claude in an FAA document or a Cessna page (the source is named and linked where it can be).
//   transcribed  a third party's transcription of the Cessna 172S handbook that Claude could not check against a page of
//                the handbook itself. It is cross-checked where possible (see CROSS below) and flagged on screen.

export const SRC = {
  tcds: { name: 'FAA Type Certificate Data Sheet 3A12, Revision 80 (26 May 2010), Model 172S', short: 'TCDS 3A12', status: 'verified',
    note: 'Datum, seat and baggage stations, fuel and oil, maximum weights and the CG range for the 172S.' },
  s6: { name: 'Cessna Model 172S Section 6, Weight and Balance (round-gauge pages dated 8 July 1998 and 30 May 2000, filed in an NTSB public docket)', short: '172S Section 6 (NTSB docket copy)', status: 'verified',
    link: 'https://data.ntsb.gov/Docket/Document/docBLOB?FileExtension=.PDF&FileName=Weight+and+Balance+Information-Master.PDF&ID=40473463',
    note: 'Sample loading problem (Figure 6-5): the rows, the taxi allowance and the steps.' },
  im: { name: 'Cessna Model 172S Information Manual, Revision 5 (19 July 2004)', short: '172S Information Manual', status: 'verified',
    note: 'Fuel and oil quantities, maximum weights, the performance summary (takeoff 960 / 1,630 ft and landing 575 / 1,335 ft at 2,550 lb, sea level, standard day).' },
  ws: { name: 'Flight-school 172S loading worksheet (two schools) and a third-party transcription of the 172S Loading Arrangements figure', short: 'school worksheets (not the handbook page)', status: 'transcribed',
    note: 'Front seats 37.0, rear seats 73.0, Baggage Area 1 95.0, Baggage Area 2 123.0, fuel 48.0, with the handbook’s footnotes ("Arm measured to the center of the compartments").' },
  perf: { name: 'Cessna 172S Section 5 tables as transcribed by a third party (Plansuite, cessna172s performance data)', short: '172S Section 5 (third-party transcription)', status: 'transcribed',
    link: 'https://github.com/houstonclark06/Plansuite/tree/main/src/main/resources/pohperformancedata/cessna172s',
    note: 'Short field takeoff (2,550, 2,400 and 2,200 lb), short field landing, maximum rate of climb, time, fuel and distance to climb, cruise performance.' },
  notes: { name: 'Takeoff and landing table notes (wind and grass corrections)', short: 'table notes', status: 'transcribed',
    link: 'https://img1.wsimg.com/blobby/go/ce67c8e8-0f28-44c6-9a8a-0592d23b823d/downloads/POH%20C172%206.pdf?ver=1771962492247',
    note: 'Read by Claude in a Cessna 172N handbook (1978, Section 5); the 172S transcription gives the same notes. Not read on a 172S page.' },
  phak10: { name: 'Pilot’s Handbook of Aeronautical Knowledge (FAA-H-8083-25C), Chapter 10, Weight and Balance', short: 'PHAK ch. 10', status: 'verified', link: 'https://www.faa.gov/sites/faa.gov/files/12_phak_ch10.pdf' },
  phak11: { name: 'Pilot’s Handbook of Aeronautical Knowledge (FAA-H-8083-25C), Chapter 11, Aircraft Performance', short: 'PHAK ch. 11', status: 'verified', link: 'https://www.faa.gov/sites/faa.gov/files/13_phak_ch11.pdf' },
  akts: { name: 'Airman Knowledge Testing Supplement for Sport Pilot, Recreational Pilot, Remote Pilot, and Private Pilot (FAA-CT-8080-2H), Figures 35 and 36', short: 'FAA test book, Figures 35 and 36', status: 'verified', link: 'https://www.faa.gov/sites/faa.gov/files/training_testing/testing/supplements/sport_rec_private_akts.pdf',
    note: 'The airplane power setting table (p. 2-32) and the crosswind component graph (p. 2-33).' },
  cfr103: { name: '14 CFR 91.103, Preflight action', short: '14 CFR 91.103', status: 'verified', link: 'https://www.ecfr.gov/current/title-14/section-91.103' },
  cfr151: { name: '14 CFR 91.151, Fuel requirements for flight in VFR conditions', short: '14 CFR 91.151', status: 'verified', link: 'https://www.ecfr.gov/current/title-14/section-91.151' },
  isa: { name: 'International Standard Atmosphere (sea level 15 °C and 29.92 inHg, 2 °C cooler per 1,000 ft)', short: 'standard atmosphere', status: 'verified', note: 'PHAK ch. 4 and ch. 11.' },
  course: { name: 'Course figure, worked out by this course', short: 'course', status: 'course', note: 'A fictional airplane record or a course rule of thumb; labelled wherever it is used.' },
};
// Cross-checks the transcriptions pass (the checker repeats them): the transcribed 2,550 lb tables at sea level, 15 °C
// (halfway between the 10 and 20 °C columns) give exactly the Information Manual's summary figures.
export const CROSS = [
  { what: 'Takeoff ground roll, 2,550 lb, sea level, 15 °C', table: 'to2550', pa: 0, oat: 15, col: 0, expect: 960, src: 'im' },
  { what: 'Takeoff total over 50 ft, 2,550 lb, sea level, 15 °C', table: 'to2550', pa: 0, oat: 15, col: 1, expect: 1630, src: 'im' },
  { what: 'Landing ground roll, 2,550 lb, sea level, 15 °C', table: 'ld2550', pa: 0, oat: 15, col: 0, expect: 575, src: 'im' },
  { what: 'Landing total over 50 ft, 2,550 lb, sea level, 15 °C', table: 'ld2550', pa: 0, oat: 15, col: 1, expect: 1335, src: 'im' },
];

// ---------------------------------------------------------------- the airplane
export const AC = {
  maxTakeoff: 2550, maxLanding: 2550, maxRamp: 2558,   // TCDS (2,550) and the Section 6 sample (ramp 2,558)
  fuelLbPerGal: 6, fuelUsable: 53, fuelTotal: 56,       // Section 6 sample ("30 gal at 6 lbs/gal"); TCDS / IM: 56 total, 53 usable
  taxiLb: 8, taxiMoment: -0.4,                         // Section 6 sample: fuel allowance for engine start, taxi and runup -8.0 lb, -0.4
  oilArm: -13.1, oilQt: 8,                              // TCDS
  bag1Max: 120, bag2Max: 50, bagMax: 120,               // TCDS and the Section 6 sample note
  aft: 47.3, fwdLow: 35.0, fwdLowW: 1950, fwdHigh: 41.0, // TCDS normal category
  chartMinW: 1500, chartMaxW: 2600, chartMinCG: 34, chartMaxCG: 48,
};
// Where loads go. arm: the arm the worksheet uses; range: the station range the TCDS gives; src: where the arm comes from.
export const STATIONS = [
  { id: 'front', name: 'Pilot and front passenger', short: 'Front seats', arm: 37.0, range: [34, 46], src: 'ws', srcRange: 'tcds',
    why: 'The front seats slide: the TCDS gives station 34 to 46. 37.0 is the arm the handbook’s worksheet uses for an average occupant (the Section 6 sample: 340 lb, moment 12.6, which is 37.1).' },
  { id: 'rear', name: 'Rear passengers', short: 'Rear seats', arm: 73.0, range: [73, 73], src: 'tcds', srcRange: 'tcds', why: 'TCDS: two rear seats at station 73.' },
  { id: 'b1', name: 'Baggage Area 1', short: 'Area 1', arm: 95.0, range: [82, 108], max: 120, src: 'ws', srcRange: 'tcds',
    why: 'TCDS: 120 lb at station 82 to 108. Arm 95 is the middle of the area ("arm measured to the center of the compartments").' },
  { id: 'b2', name: 'Baggage Area 2', short: 'Area 2', arm: 123.0, range: [108, 142], max: 50, src: 'ws', srcRange: 'tcds',
    why: 'TCDS: 50 lb at station 108 to 142; Areas 1 and 2 together 120 lb. Arm 123 is the worksheet’s arm for the area.' },
  { id: 'fuel', name: 'Fuel', short: 'Fuel', arm: 48.0, range: [48, 48], src: 'tcds', srcRange: 'tcds', why: 'TCDS: two 28 gal tanks at station 48.0 (53 gal usable).' },
];
export const ST = Object.fromEntries(STATIONS.map((s) => [s.id, s]));
// Empty-weight records. The course airplane is fictional (a training record, labelled). The handbook sample is the 172S
// Section 6 sample loading problem's empty weight.
export const RECORDS = {
  course: { id: 'course', name: 'Course airplane (fictional training record)', w: 1705.0, arm: 40.0, src: 'course',
    note: 'Basic empty weight, including unusable fuel and full oil, as on a weight and balance record. Made up for this course: always use your own airplane’s current record.' },
  sample: { id: 'sample', name: 'Handbook sample airplane (172S Section 6, Figure 6-5)', w: 1642, moment: 62.6, src: 's6',
    note: 'The sample problem’s basic empty weight: 1,642 lb, moment 62.6 (lb-in/1000). It includes unusable fuel and full oil.' },
};
export const recMoment = (r) => (r.moment != null ? r.moment * 1000 : r.w * r.arm);

// The handbook sample loading problem as printed (Section 6, Figure 6-5): used to check this page’s arithmetic.
export const SAMPLE = {
  rows: [['Basic empty weight', 1642, 62.6], ['Usable fuel (30 gal at 6 lb/gal)', 180, 8.6], ['Pilot and front passenger (station 34 to 46)', 340, 12.6],
    ['Rear passengers', 340, 24.8], ['Baggage Area 1 (station 82 to 108; 120 lb max)', 56, 4.6], ['Baggage Area 2 (station 108 to 142; 50 lb max)', 0, 0]],
  ramp: [2558, 113.2], taxi: [-8, -0.4], takeoff: [2550, 112.8],
  // Printed baggage moment 4.6 for 56 lb is an arm of about 82 in, not the worksheet arm 95 (which gives 5.3). Reported.
};

// ---------------------------------------------------------------- the envelope
export const fwdLimit = (w) => (w <= AC.fwdLowW ? AC.fwdLow : AC.fwdLow + ((w - AC.fwdLowW) * (AC.fwdHigh - AC.fwdLow)) / (AC.maxTakeoff - AC.fwdLowW));
// the outline of the normal-category envelope on the CG (inches) / weight (pounds) graph, from the chart's lowest weight
export const ENVELOPE = [[AC.fwdLow, AC.chartMinW], [AC.fwdLow, AC.fwdLowW], [AC.fwdHigh, AC.maxTakeoff], [AC.aft, AC.maxTakeoff], [AC.aft, AC.chartMinW]];
// where a point sits: inside, or which side it is out of, and by how much (inches of CG or pounds)
export function where(cg, w) {
  const f = fwdLimit(w), out = [];
  if (w > AC.maxTakeoff + 1e-9) out.push({ k: 'weight', by: w - AC.maxTakeoff });
  if (cg < f - 1e-9) out.push({ k: 'fwd', by: f - cg, limit: f });
  if (cg > AC.aft + 1e-9) out.push({ k: 'aft', by: cg - AC.aft, limit: AC.aft });
  const margin = Math.min(cg - f, AC.aft - cg);
  return { inside: out.length === 0, out, fwd: f, aft: AC.aft, margin, near: out.length === 0 && margin < 0.25 };
}

// ---------------------------------------------------------------- a loading (one scenario) and its worksheet
// S = { record, seats: { pilot, front, rearL, rearR } (lb), bags: [{ id, name, lb, at: 'b1'|'b2'|'ramp' }], fuelGal (at
//       engine start), taxi (bool: take the start, taxi and runup allowance), burnGal (fuel used before landing) }
export const BAGS = [
  { id: 'duffel', name: 'Duffel bag', node: 'WB_Load_Bag_Duffel', fits: ['b1', 'b2'] },
  { id: 'backpack', name: 'Backpack', node: 'WB_Load_Bag_Backpack', fits: ['b1', 'b2'] },
  { id: 'carryon', name: 'Carry-on', node: 'WB_Load_Bag_Carryon', fits: ['b1', 'b2'] },
];
export const SEATS = [
  { id: 'pilot', name: 'Pilot', st: 'front' }, { id: 'front', name: 'Front passenger', st: 'front' },
  { id: 'rearL', name: 'Rear left passenger', st: 'rear' }, { id: 'rearR', name: 'Rear right passenger', st: 'rear' },
];
export function blank() { return { record: 'course', seats: { pilot: 0, front: 0, rearL: 0, rearR: 0 }, bags: BAGS.map((b) => ({ id: b.id, lb: 0, at: 'ramp' })), fuelGal: 0, taxi: true, burnGal: 0 }; }
export const clone = (S) => JSON.parse(JSON.stringify(S));
export function scenario(o = {}) {
  const S = blank(); if (o.record) S.record = o.record;
  Object.assign(S.seats, o.seats || {});
  for (const b of o.bags || []) { const t = S.bags.find((x) => x.id === b.id); if (t) Object.assign(t, b); }
  for (const k of ['fuelGal', 'taxi', 'burnGal']) if (o[k] != null) S[k] = o[k];
  return S;
}
const r2 = (x) => Math.round(x * 100) / 100;
export function compute(S) {
  const rec = RECORDS[S.record] || RECORDS.course;
  const front = S.seats.pilot + S.seats.front, rear = S.seats.rearL + S.seats.rearR;
  const inA = (a) => S.bags.filter((b) => b.at === a && b.lb > 0).reduce((s, b) => s + b.lb, 0);
  const fuelLb = S.fuelGal * AC.fuelLbPerGal;
  const rows = [
    { id: 'empty', name: rec.id === 'course' ? 'Empty weight (course record)' : 'Empty weight (handbook sample)', w: rec.w, arm: recMoment(rec) / rec.w, m: recMoment(rec), src: rec.src, given: true },
    { id: 'front', name: ST.front.name, w: front, arm: ST.front.arm, items: [['Pilot', S.seats.pilot], ['Front passenger', S.seats.front]] },
    { id: 'rear', name: ST.rear.name, w: rear, arm: ST.rear.arm, items: [['Rear left', S.seats.rearL], ['Rear right', S.seats.rearR]] },
    { id: 'b1', name: ST.b1.name, w: inA('b1'), arm: ST.b1.arm, max: ST.b1.max, items: S.bags.filter((b) => b.at === 'b1' && b.lb > 0).map((b) => [bagName(b.id), b.lb]) },
    { id: 'b2', name: ST.b2.name, w: inA('b2'), arm: ST.b2.arm, max: ST.b2.max, items: S.bags.filter((b) => b.at === 'b2' && b.lb > 0).map((b) => [bagName(b.id), b.lb]) },
    { id: 'fuel', name: `Fuel (${fmt(S.fuelGal, 1)} gal × 6 lb/gal)`, w: fuelLb, arm: ST.fuel.arm, gal: S.fuelGal },
  ];
  for (const r of rows) if (r.m == null) r.m = r.w * r.arm;
  const sum = (list) => ({ w: list.reduce((s, r) => s + r.w, 0), m: list.reduce((s, r) => s + r.m, 0) });
  const ramp = sum(rows); ramp.cg = ramp.w ? ramp.m / ramp.w : 0;
  const taxi = S.taxi ? { w: -AC.taxiLb, m: -AC.taxiLb * ST.fuel.arm } : { w: 0, m: 0 };
  const takeoff = { w: ramp.w + taxi.w, m: ramp.m + taxi.m }; takeoff.cg = takeoff.m / takeoff.w;
  const burnLb = Math.min(S.burnGal, Math.max(0, S.fuelGal - (S.taxi ? AC.taxiLb / AC.fuelLbPerGal : 0))) * AC.fuelLbPerGal;
  const burn = { w: -burnLb, m: -burnLb * ST.fuel.arm, gal: burnLb / AC.fuelLbPerGal };
  const landing = { w: takeoff.w + burn.w, m: takeoff.m + burn.m }; landing.cg = landing.m / landing.w;
  const b1 = rows[3].w, b2 = rows[4].w;
  const checks = [
    { id: 'weight', name: 'Takeoff weight', ok: takeoff.w <= AC.maxTakeoff + 1e-9, val: takeoff.w, limit: AC.maxTakeoff, ev: 'row:takeoff', say: `${fmt(takeoff.w, 0)} lb against ${fmt(AC.maxTakeoff, 0)} lb maximum` },
    { id: 'ramp', name: 'Ramp weight', ok: ramp.w <= AC.maxRamp + 1e-9, val: ramp.w, limit: AC.maxRamp, ev: 'row:ramp', say: `${fmt(ramp.w, 0)} lb against ${fmt(AC.maxRamp, 0)} lb maximum ramp weight` },
    { id: 'cg', name: 'Takeoff CG in the envelope', ok: where(takeoff.cg, Math.min(takeoff.w, AC.maxTakeoff)).out.filter((o) => o.k !== 'weight').length === 0, val: takeoff.cg, ev: 'point:takeoff', say: cgSay(takeoff) },
    { id: 'bag1', name: 'Baggage Area 1', ok: b1 <= AC.bag1Max, val: b1, limit: AC.bag1Max, ev: 'row:b1', say: `${fmt(b1, 0)} lb against ${AC.bag1Max} lb` },
    { id: 'bag2', name: 'Baggage Area 2', ok: b2 <= AC.bag2Max, val: b2, limit: AC.bag2Max, ev: 'row:b2', say: `${fmt(b2, 0)} lb against ${AC.bag2Max} lb` },
    { id: 'bags', name: 'Areas 1 and 2 together', ok: b1 + b2 <= AC.bagMax, val: b1 + b2, limit: AC.bagMax, ev: 'row:b1', say: `${fmt(b1 + b2, 0)} lb against ${AC.bagMax} lb combined` },
    { id: 'fuel', name: 'Usable fuel', ok: S.fuelGal <= AC.fuelUsable + 1e-9, val: S.fuelGal, limit: AC.fuelUsable, ev: 'row:fuel', say: `${fmt(S.fuelGal, 1)} gal against ${AC.fuelUsable} gal usable` },
  ];
  if (S.burnGal > 0) {
    checks.push({ id: 'lw', name: 'Landing weight', ok: landing.w <= AC.maxLanding + 1e-9, val: landing.w, limit: AC.maxLanding, ev: 'row:landing', say: `${fmt(landing.w, 0)} lb against ${AC.maxLanding} lb` });
    checks.push({ id: 'lcg', name: 'Landing CG in the envelope', ok: where(landing.cg, Math.min(landing.w, AC.maxLanding)).out.filter((o) => o.k !== 'weight').length === 0, val: landing.cg, ev: 'point:landing', say: cgSay(landing) });
  }
  const failed = checks.filter((c) => !c.ok);
  return { rec, rows, ramp, taxi, takeoff, burn, landing, checks, failed, ok: failed.length === 0, b1, b2 };
}
function cgSay(p) { const z = where(p.cg, Math.min(p.w, AC.maxTakeoff)); const o = z.out.find((x) => x.k !== 'weight');
  return o ? `${fmt(p.cg, 1)} in is ${fmt(o.by, 2)} in ${o.k === 'aft' ? 'aft of the aft' : 'forward of the forward'} limit (${fmt(o.limit, 1)} in at this weight)` : `${fmt(p.cg, 1)} in is inside (limits ${fmt(z.fwd, 1)} to ${fmt(z.aft, 1)} in at this weight)`; }
export const bagName = (id) => BAGS.find((b) => b.id === id)?.name || id;
// how one moment was worked out, in words and numbers (the worksheet's "inspect" view and the worked examples)
export function explainRow(r) {
  if (r.given) return { lines: [`From the airplane’s record: ${fmt(r.w, 1)} lb, moment ${fmt(r.m / 1000, 2)} (lb-in ÷ 1,000).`, `Its arm: moment ÷ weight = ${fmt(r.m, 0)} ÷ ${fmt(r.w, 1)} = ${fmt(r.arm, 2)} in.`] };
  return { lines: [`${fmt(r.w, 1)} lb × ${fmt(r.arm, 1)} in = ${fmt(r.m, 0)} lb-in`, `Moment index: ${fmt(r.m, 0)} ÷ 1,000 = ${fmt(r.m / 1000, 2)}`] };
}
export function weightShift(w, d, W) { return (w * d) / W; } // CG change = weight moved × distance moved ÷ total weight (PHAK ch. 10)

// ---------------------------------------------------------------- the atmosphere
export const pa = (elev, altim) => elev + (29.92 - altim) * 1000;          // pressure altitude, ft (PHAK ch. 4: 1 inHg ≈ 1,000 ft)
export const isaTemp = (paFt) => 15 - (2 * paFt) / 1000;                   // standard temperature, °C (2 °C per 1,000 ft)
export const daRule = (paFt, oat) => paFt + 120 * (oat - isaTemp(paFt));  // a common rule of thumb (labelled where used)
// density altitude from the standard atmosphere itself (used to draw the course density altitude chart)
export function daExact(paFt, oat) {
  const T0 = 288.15, L = 0.0065, n = 5.25588, h = paFt * 0.3048;
  const p = Math.pow(1 - (L * h) / T0, n);                // pressure ratio
  const theta = (oat + 273.15) / T0, sigma = p / theta;    // density ratio
  return (T0 / L) * (1 - Math.pow(sigma, 1 / (n - 1))) / 0.3048;
}

// ---------------------------------------------------------------- Section 5 tables (transcribed; see SRC.perf)
const PA9 = [0, 1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000], T5 = [0, 10, 20, 30, 40];
export const TABLES = {
  to2550: { id: 'to2550', name: 'Short field takeoff distance at 2,550 lb', kind: 'takeoff', w: 2550, pa: PA9, t: T5, cols: ['Ground roll', 'Total to clear 50 ft'],
    cond: 'Flaps 10°, full throttle before brake release, paved, level, dry runway, zero wind. Lift off 51 KIAS; 56 KIAS at 50 ft.',
    rows: [[[860, 1465], [925, 1575], [995, 1690], [1070, 1810], [1150, 1945]], [[940, 1600], [1010, 1720], [1090, 1850], [1170, 1990], [1260, 2135]],
      [[1025, 1755], [1110, 1890], [1195, 2035], [1285, 2190], [1380, 2355]], [[1125, 1925], [1215, 2080], [1310, 2240], [1410, 2420], [1515, 2605]],
      [[1235, 2120], [1335, 2295], [1440, 2480], [1550, 2685], [1660, 2880]], [[1355, 2345], [1465, 2545], [1585, 2755], [1705, 2975], [1825, 3205]],
      [[1495, 2605], [1615, 2830], [1745, 3075], [1875, 3320], [2010, 3585]], [[1645, 2910], [1785, 3170], [1920, 3440], [2065, 3730], [2215, 4045]],
      [[1820, 3265], [1970, 3575], [2120, 3880], [2280, 4225], [2450, 4615]]] },
  to2400: { id: 'to2400', name: 'Short field takeoff distance at 2,400 lb', kind: 'takeoff', w: 2400, pa: PA9, t: T5, cols: ['Ground roll', 'Total to clear 50 ft'],
    cond: 'Same conditions as the 2,550 lb table.',
    rows: [[[745, 1275], [800, 1370], [860, 1470], [925, 1570], [995, 1685]], [[810, 1390], [875, 1495], [940, 1605], [1010, 1720], [1085, 1845]],
      [[885, 1520], [955, 1635], [1030, 1760], [1110, 1890], [1190, 2030]], [[970, 1665], [1050, 1795], [1130, 1930], [1215, 2080], [1305, 2230]],
      [[1065, 1830], [1150, 1975], [1240, 2130], [1335, 2295], [1430, 2455]], [[1170, 2015], [1265, 2180], [1360, 2355], [1465, 2530], [1570, 2715]],
      [[1285, 2230], [1390, 2410], [1500, 2610], [1610, 2805], [1725, 3015]], [[1415, 2470], [1530, 2685], [1650, 2900], [1770, 3125], [1900, 3370]],
      [[1560, 2755], [1690, 3000], [1815, 3240], [1950, 3500], [2095, 3790]]] },
  to2200: { id: 'to2200', name: 'Short field takeoff distance at 2,200 lb', kind: 'takeoff', w: 2200, pa: PA9, t: T5, cols: ['Ground roll', 'Total to clear 50 ft'],
    cond: 'Same conditions as the 2,550 lb table.',
    rows: [[[610, 1055], [655, 1130], [705, 1205], [760, 1290], [815, 1380]], [[665, 1145], [720, 1230], [770, 1315], [830, 1410], [890, 1505]],
      [[725, 1250], [785, 1340], [845, 1435], [905, 1540], [975, 1650]], [[795, 1365], [860, 1465], [925, 1570], [995, 1685], [1065, 1805]],
      [[870, 1490], [940, 1605], [1010, 1725], [1090, 1855], [1165, 1975]], [[955, 1635], [1030, 1765], [1110, 1900], [1195, 2035], [1275, 2175]],
      [[1050, 1800], [1130, 1940], [1220, 2090], [1310, 2240], [1400, 2395]], [[1150, 1985], [1245, 2145], [1340, 2305], [1435, 2475], [1540, 2650]],
      [[1270, 2195], [1370, 2375], [1475, 2555], [1580, 2745], [1695, 2950]]] },
  ld2550: { id: 'ld2550', name: 'Short field landing distance at 2,550 lb', kind: 'landing', w: 2550, pa: PA9, t: T5, cols: ['Ground roll', 'Total to clear 50 ft'],
    cond: 'Flaps 30°, power off, maximum braking, paved, level, dry runway, zero wind. 61 KIAS at 50 ft.',
    rows: [[[545, 1290], [565, 1320], [585, 1350], [605, 1380], [625, 1415]], [[565, 1320], [585, 1350], [605, 1385], [625, 1420], [650, 1450]],
      [[585, 1355], [610, 1385], [630, 1420], [650, 1455], [670, 1490]], [[610, 1385], [630, 1425], [655, 1460], [675, 1495], [695, 1530]],
      [[630, 1425], [655, 1460], [675, 1495], [700, 1535], [725, 1570]], [[655, 1460], [680, 1500], [705, 1535], [725, 1575], [750, 1615]],
      [[680, 1500], [705, 1540], [730, 1580], [755, 1620], [780, 1660]], [[705, 1545], [730, 1585], [760, 1625], [785, 1665], [810, 1705]],
      [[735, 1585], [760, 1630], [790, 1670], [815, 1715], [840, 1755]]] },
};
export const NOTES = {
  takeoff: ['Decrease distances 10% for each 9 knots headwind. For operation with tailwinds up to 10 knots, increase distances by 10% for each 2 knots.',
    'For operation on a dry, grass runway, increase distances by 15% of the "ground roll" figure.'],
  landing: ['Decrease distances 10% for each 9 knots headwind. For operation with tailwinds up to 10 knots, increase distances by 10% for each 2 knots.',
    'For operation on a dry, grass runway, increase distances by 45% of the "ground roll" figure.'],
};
// the table to use for a weight: the one at or above it (never a lighter one). Lighter than 2,200 lb: the 2,200 lb table.
export function tableFor(kind, w) {
  if (kind === 'landing') return w <= 2550 ? TABLES.ld2550 : null;
  if (w > 2550) return null; if (w > 2400) return TABLES.to2550; if (w > 2200) return TABLES.to2400; return TABLES.to2200;
}
// a value from a table by pressure altitude and temperature, with the steps (straight-line interpolation both ways).
// Returns { ok: false, why } when the point is outside the table: the page never extrapolates.
export function lookup(tab, paFt, oat, col) {
  const P = tab.pa, T = tab.t;
  if (paFt < P[0] - 1e-9) return { ok: false, why: 'pa-low', msg: `Pressure altitude ${fmt(paFt, 0)} ft is below the table’s lowest row (${P[0]} ft).` };
  if (paFt > P.at(-1) + 1e-9) return { ok: false, why: 'pa', msg: `Pressure altitude ${fmt(paFt, 0)} ft is above the table’s highest row (${fmt(P.at(-1), 0)} ft).` };
  if (oat < T[0] - 1e-9) return { ok: false, why: 'oat-low', msg: `${fmt(oat, 0)} °C is colder than the table’s first column (${T[0]} °C).` };
  if (oat > T.at(-1) + 1e-9) return { ok: false, why: 'oat', msg: `${fmt(oat, 0)} °C is hotter than the table’s last column (${T.at(-1)} °C).` };
  const br = (arr, v) => { let i = 0; while (i < arr.length - 2 && v > arr[i + 1] + 1e-9) i++; return [i, Math.min(i + 1, arr.length - 1)]; };
  const [i0, i1] = br(P, paFt), [j0, j1] = br(T, oat);
  const fp = P[i1] === P[i0] ? 0 : (paFt - P[i0]) / (P[i1] - P[i0]), ft = T[j1] === T[j0] ? 0 : (oat - T[j0]) / (T[j1] - T[j0]);
  const exactP = Math.abs(fp) < 1e-9 || Math.abs(fp - 1) < 1e-9, exactT = Math.abs(ft) < 1e-9 || Math.abs(ft - 1) < 1e-9;
  return lookupAt(tab, col, exactP ? (fp > 0.5 ? i1 : i0) : i0, exactP ? (fp > 0.5 ? i1 : i0) : i1, exactT ? (ft > 0.5 ? j1 : j0) : j0, exactT ? (ft > 0.5 ? j1 : j0) : j1, exactP ? 0 : fp, exactT ? 0 : ft, exactP, exactT);
}
// a printed value read exactly uses one row (or column): i0 = i1 (or j0 = j1), so only the cells actually used are marked
function lookupAt(tab, col, i0, i1, j0, j1, fp, ft, exactP, exactT) {
  const v = (i, j) => tab.rows[i][j][col];
  const lo = v(i0, j0) + (v(i0, j1) - v(i0, j0)) * ft, hi = v(i1, j0) + (v(i1, j1) - v(i1, j0)) * ft;
  const value = lo + (hi - lo) * fp;
  return { ok: true, value, i0, i1, j0, j1, fp, ft, lo, hi, cells: [[i0, j0], [i0, j1], [i1, j0], [i1, j1]], exact: exactP && exactT, exactP, exactT };
}
// the table notes applied in a fixed order (course convention, stated on screen): wind first, then the grass increment,
// which is a share of the ground roll after the wind correction. wind: knots, + headwind, - tailwind.
export function corrected(kind, gr, total, wind = 0, grass = false) {
  const steps = []; let f = 1;
  if (wind > 0) { f = 1 - 0.1 * (wind / 9); steps.push({ k: 'head', f, say: `Headwind ${fmt(wind, 0)} kt: 10% less for each 9 kt, ×${fmt(f, 3)}` }); }
  if (wind < 0) { const tw = -wind; if (tw > 10) return { ok: false, why: 'tail', msg: `A ${fmt(tw, 0)} kt tailwind is more than the 10 kt the table notes cover.` }; f = 1 + 0.1 * (tw / 2); steps.push({ k: 'tail', f, say: `Tailwind ${fmt(tw, 0)} kt: 10% more for each 2 kt, ×${fmt(f, 3)}` }); }
  let g = gr * f, t = total * f;
  if (grass) { const share = kind === 'landing' ? 0.45 : 0.15, add = g * share; steps.push({ k: 'grass', add, say: `Dry grass: add ${share * 100}% of the ground roll (${fmt(g, 0)} ft) = ${fmt(add, 0)} ft to both` }); g += add; t += add; }
  return { ok: true, gr: g, total: t, steps };
}

// ---------------------------------------------------------------- climb and cruise (transcribed)
export const CLIMB = {
  name: 'Maximum rate of climb at 2,550 lb', cond: 'Flaps up, full throttle, mixture leaned for maximum RPM above 3,000 ft (handbook conditions as transcribed).',
  pa: [0, 2000, 4000, 6000, 8000, 10000, 12000], t: [-20, 0, 20, 40], kias: [74, 73, 73, 73, 72, 72, 72],
  rows: [[855, 785, 710, 645], [760, 695, 625, 560], [685, 620, 555, 495], [575, 515, 450, 390], [465, 405, 345, 285], [360, 300, 240, 180], [255, 195, 135, null]],
};
export const TFD = {
  name: 'Time, fuel and distance to climb at 2,550 lb', cond: 'Flaps up, full throttle, standard temperature, zero wind. Counted from sea level.',
  rows: [[0, 74, 730, 0, 0.0, 0], [1000, 73, 695, 1, 0.4, 2], [2000, 73, 655, 3, 0.8, 4], [3000, 73, 620, 4, 1.2, 6], [4000, 73, 600, 6, 1.5, 8], [5000, 73, 550, 8, 1.9, 10],
    [6000, 73, 505, 10, 2.2, 13], [7000, 73, 455, 12, 2.6, 16], [8000, 72, 410, 14, 3.0, 19], [9000, 72, 360, 17, 3.4, 22], [10000, 72, 315, 20, 3.9, 27], [11000, 72, 265, 24, 4.4, 32], [12000, 72, 220, 28, 5.0, 38]],
  cols: ['Pressure altitude (ft)', 'Climb speed (KIAS)', 'Rate of climb (fpm)', 'Time (min)', 'Fuel (gal)', 'Distance (NM)'],
};
export const CRUISE = {
  name: 'Cruise performance at 2,550 lb, standard temperature', cond: 'Recommended lean mixture, standard temperature (third-party transcription of the 172S cruise table).',
  rows: [[2000, 2550, 77, 118, 10.5], [2000, 2500, 73, 115, 9.9], [2000, 2400, 64, 110, 9.0], [2000, 2300, 57, 104, 8.1], [2000, 2200, 50, 97, 7.3],
    [4000, 2600, 77, 120, 10.4], [4000, 2500, 69, 115, 9.5], [4000, 2400, 61, 109, 8.5], [4000, 2300, 54, 102, 7.7],
    [6000, 2650, 77, 122, 10.4], [6000, 2600, 73, 119, 9.9], [6000, 2500, 65, 114, 9.0], [6000, 2400, 57, 108, 8.2], [6000, 2300, 51, 101, 7.4],
    [8000, 2700, 77, 124, 10.4], [8000, 2600, 68, 119, 9.4], [8000, 2500, 61, 112, 8.6], [8000, 2400, 54, 106, 7.8]],
  cols: ['Pressure altitude (ft)', 'RPM', '% BHP', 'KTAS', 'GPH'],
};
export function climbRate(paFt, oat) {
  const P = CLIMB.pa, T = CLIMB.t; if (paFt < 0 || paFt > 12000 || oat < -20 || oat > 40) return null;
  let i = 0; while (i < P.length - 2 && paFt > P[i + 1]) i++; let j = 0; while (j < T.length - 2 && oat > T[j + 1]) j++;
  const fp = (paFt - P[i]) / (P[i + 1] - P[i]), ft = (oat - T[j]) / (T[j + 1] - T[j]), v = (a, b) => CLIMB.rows[a][b];
  if ([v(i, j), v(i, j + 1), v(i + 1, j), v(i + 1, j + 1)].some((x) => x == null)) return null;
  const lo = v(i, j) + (v(i, j + 1) - v(i, j)) * ft, hi = v(i + 1, j) + (v(i + 1, j + 1) - v(i + 1, j)) * ft; return lo + (hi - lo) * fp;
}
export const gradient = (fpm, gsKt) => (fpm * 60) / gsKt;   // feet gained per nautical mile over the ground

// ---------------------------------------------------------------- performance scenario (shares the loading)
// P = { elev, altim, oat, wind (+head/-tail kt), grass, rwy (ft available), obstacle (50 ft at the end), margin (share
//       added to the distance that answers the question; a personal planning margin, not an FAA number) }
export function perfBlank() { return { elev: 2000, altim: 29.92, oat: 15, wind: 0, grass: false, rwy: 3500, obstacle: true, margin: 0.5, kind: 'takeoff', known: { oat: true, altim: true, wind: true } }; }
export function perf(P, weight) {
  const out = { P, weight, pa: pa(P.elev, P.altim) }; out.isa = isaTemp(out.pa); out.da = daExact(out.pa, P.oat);
  if (P.known && Object.values(P.known).some((v) => !v)) { out.ok = false; out.missing = Object.entries(P.known).filter(([, v]) => !v).map(([k]) => k); out.msg = `Missing: ${out.missing.map((k) => ({ oat: 'the temperature', altim: 'the altimeter setting', wind: 'the wind' })[k]).join(', ')}. The chart cannot be entered without it.`; return out; }
  const tab = tableFor(P.kind, weight); out.tab = tab;
  if (!tab) { out.ok = false; out.msg = `${fmt(weight, 0)} lb is above the heaviest table (2,550 lb).`; return out; }
  const g = lookup(tab, Math.max(0, out.pa), P.oat, 0), t = lookup(tab, Math.max(0, out.pa), P.oat, 1);
  out.paUsed = Math.max(0, out.pa);
  if (!g.ok) { out.ok = false; out.msg = g.msg; out.why = g.why; return out; }
  out.chart = { gr: g.value, total: t.value, look: g, lookT: t };
  const c = corrected(P.kind, g.value, t.value, P.wind, P.grass); if (!c.ok) { out.ok = false; out.msg = c.msg; out.why = c.why; return out; }
  out.cor = c; out.need = P.obstacle ? c.total : c.gr; out.needName = P.obstacle ? 'total distance to clear 50 ft' : 'ground roll';
  out.withMargin = out.need * (1 + P.margin); out.ok = true;
  out.fits = out.withMargin <= P.rwy; out.fitsChart = out.need <= P.rwy;
  return out;
}

// ---------------------------------------------------------------- small helpers
export function fmt(x, d = 0) { if (x == null || Number.isNaN(x)) return '—'; const s = Math.abs(x).toFixed(d), [a, b] = s.split('.'); const g = a.replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (x < 0 && Number(s) !== 0 ? '−' : '') + g + (b ? '.' + b : ''); }
export function seeded(seed) { let a = seed | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const pickInt = (r, a, b, step = 1) => a + Math.floor(r() * (Math.floor((b - a) / step) + 1)) * step;
export { r2 };
