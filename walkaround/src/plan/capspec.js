// What a capstone grades: one worksheet per task (weather, route, navigation log, performance, weight and balance,
// fuel, NOTAMs, flight plan), built from the same specs the ten steps use (navspec, perfspec, wbspec, flyspec) on the
// capstone's generated scenario, so a new seed regenerates every expected answer. sections: the sheet layout
// (worksheet.js sheet()). A capstone shows no lessons while it runs; the results page links each mistake to one.
import * as C from './calc.js';
import { gradeChain, num } from './grade.js';
import { navResult } from './expect.js';
import { navlogSpec, fuelSpec, shortName } from './navspec.js';
import { perfSpec } from './perfspec.js';
import { wbSpec } from './wbspec.js';
import { flightPlanSpec, fpEntries, icao } from './flyspec.js';
import { fixLoads, loadWorks } from './capgen.js';

export const TASKS = {
  wx: { name: 'Weather', step: 3 },
  route: { name: 'Route', step: 4 },
  nav: { name: 'Navigation log', step: 5 },
  perf: { name: 'Performance', step: 6 },
  wb: { name: 'Weight and balance', step: 7 },
  fuel: { name: 'Fuel', step: 8 },
  notam: { name: 'NOTAMs', step: 9 },
  file: { name: 'Flight plan', step: 10 },
};
export const REACT = [
  ['go', 'Go as planned: it doesn’t change this flight'],
  ['wait', 'Wait until it ends, then go (check the weather and the fuel again)'],
  ['rwy', 'Plan the other runway and work its wind again'],
  ['around', 'Re-plan the route around it'],
  ['other', 'Change the plan: another airport or another time'],
];
const nm = (x) => (Number.isFinite(x) ? x : NaN);
const ft = (x) => Math.round(x).toLocaleString('en-US');

/** the fuel and flight plan tasks of capstone 4 use the loading after the fix (auxiliary tanks drained) */
export const fixedScenario = (sc) => (sc.wbFix ? { ...sc, load: fixLoads(sc)[sc.wbFix.answer] } : sc);

// ---------------------------------------------------------------- weather
function wxTask(sc, vfr) {
  const W = sc.wx, A = sc.airports[sc.route.from], wxId = sc.weather.wxFor[sc.route.to], cr = sc.cruise.altitude, v = C.variation(sc.route.variation);
  const a = W.aloft, lo = a.lo, hi = a.hi, row = vfr.rows.find((r) => r.id === (cr >= 10000 ? 'E-hi' : 'E-lo'));
  const layers = W.dep.cover.filter((k) => k.ft != null), clr = W.dep.cover.some((k) => k.cover === 'CLR');
  const fields = [], rows1 = [], rows2 = [], rows3 = [];
  if (!W.dep.wind.calm) {
    fields.push({ id: 'dwd', label: `Wind direction in the ${icao(sc.route.from)} report (°)`, kind: 'windDir', circular: true, lesson: 'wx-metar', spot: 'reports', compute: () => W.dep.wind.dir,
      causes: [{ id: 'mag', text: `That is turned to magnetic. A METAR's wind is from true north; ${Math.abs(v)}° of variation comes in only when you meet a runway.`, compute: () => C.norm360(W.dep.wind.dir - v), tol: 1 }] });
    rows1.push({ id: 'dwd', name: 'Wind direction', unit: '° true' });
  }
  fields.push({ id: 'dws', label: `Wind speed in the ${icao(sc.route.from)} report (kt)`, kind: 'speed', lesson: 'wx-metar', spot: 'reports', compute: () => W.dep.wind.kt, causes: [] });
  rows1.push({ id: 'dws', name: 'Wind speed', unit: 'kt' });
  fields.push({ id: 'dceil', label: `Ceiling at ${shortName(A)} now`, kind: 'choice', lesson: 'wx-metar', spot: 'ceiling', compute: () => (W.dep.ceilingFt == null ? 'none' : String(W.dep.ceilingFt)),
    options: [['none', 'No ceiling'], ...layers.map((k) => [String(k.ft), `${ft(k.ft)} ft (the ${k.cover} layer)`]), ...(clr ? [['12000', '12,000 ft (the CLR in the report)']] : [])],
    causes: [...layers.filter((k) => !k.ceiling).map((k) => ({ id: 'few' + k.ft, text: `${k.cover} is not a ceiling: only a broken (BKN), overcast (OVC) or obscured (VV) layer is.`, compute: () => String(k.ft) })),
      ...(clr ? [{ id: 'clr', text: 'CLR is not a cloud layer: the automated station saw no clouds below 12,000 ft, so there is no ceiling.', compute: () => '12000' }] : [])] });
  rows1.push({ id: 'dceil', name: `Ceiling at ${shortName(A)}`, type: 'mc', options: fields[fields.length - 1].options });
  fields.push({ id: 'dcat', label: `Flight category in the ${icao(wxId)} report`, kind: 'choice', lesson: 'wx-metar', spot: 'category', compute: () => W.destCat,
    options: [['VFR', 'VFR'], ['MVFR', 'Marginal VFR'], ['IFR', 'IFR'], ['LIFR', 'Low IFR']],
    causes: [{ id: 'mvfr', text: 'Marginal VFR is a ceiling of 1,000 to 3,000 ft or 3 to 5 miles. Above 3,000 ft and more than 5 miles is VFR.', compute: () => 'MVFR' }] });
  rows1.push({ id: 'dcat', name: `Flight category in the ${icao(wxId)} report`, type: 'mc', options: fields[fields.length - 1].options });
  const at = `at ${ft(cr)} ft`;
  fields.push({ id: 'adir', label: `Wind direction ${at} (° true)`, kind: 'windDir', circular: true, lesson: 'wx-aloft', spot: 'interp', compute: () => a.dir,
    causes: [{ id: 'lo', text: `That is the ${ft(lo.ft)} ft forecast. Your altitude is between two levels: take the value in between.`, compute: () => lo.dir, tol: 1 }, { id: 'hi', text: `That is the ${ft(hi.ft)} ft forecast. Interpolate between the two levels.`, compute: () => hi.dir, tol: 1 }] });
  fields.push({ id: 'akt', label: `Wind speed ${at} (kt)`, kind: 'speed', lesson: 'wx-aloft', spot: 'interp', compute: () => a.kt,
    causes: [{ id: 'lo', text: `That is the ${ft(lo.ft)} ft speed. Interpolate.`, compute: () => lo.kt, tol: 0.5 }, { id: 'hi', text: `That is the ${ft(hi.ft)} ft speed. Interpolate.`, compute: () => hi.kt, tol: 0.5 }] });
  fields.push({ id: 'atemp', label: `Temperature ${at} (°C)`, kind: 'tempAloft', lesson: 'wx-aloft', spot: 'temp', compute: () => a.tempC,
    causes: [{ id: 'isa', text: 'That is the standard (ISA) temperature for the altitude, not the forecast.', compute: () => 15 - (2 * cr) / 1000, tol: 0.5 }] });
  rows2.push({ id: 'adir', name: 'Wind direction', unit: '° true' }, { id: 'akt', name: 'Wind speed', unit: 'kt' }, { id: 'atemp', name: 'Temperature', unit: '°C' });
  fields.push({ id: 'mvis', label: `VFR minimum flight visibility ${at}, Class E`, kind: 'minVis', lesson: 'wx-mins', spot: 'cruise', compute: () => row.vis,
    causes: cr >= 10000 ? [{ id: 'lo', text: 'Three miles is the Class E minimum below 10,000 ft MSL. At or above 10,000 ft MSL it is 5 statute miles.', compute: () => 3 }]
      : [{ id: 'hi', text: 'Five miles is for 10,000 ft MSL and above.', compute: () => 5 }, { id: 'g', text: 'One mile is Class G by day, close to the ground. Your cruise is in Class E.', compute: () => 1 }] });
  fields.push({ id: 'mbelow', label: `VFR minimum distance below clouds ${at}, Class E (ft)`, kind: 'minDist', lesson: 'wx-mins', spot: 'cruise', compute: () => row.below,
    causes: cr >= 10000 ? [{ id: 'lo', text: '500 ft below is the rule under 10,000 ft MSL. At or above it: 1,000 ft below.', compute: () => 500 }] : [{ id: 'swap', text: 'That is the distance above clouds. Below: 500 ft.', compute: () => row.above }] });
  rows3.push({ id: 'mvis', name: 'Flight visibility', unit: 'SM' }, { id: 'mbelow', name: 'Distance below clouds', unit: 'ft' });
  if (sc.mission.night) {
    const g = vfr.rows.find((r) => r.id === 'G-lo-night'), gd = vfr.rows.find((r) => r.id === 'G-lo-day');
    fields.push({ id: 'gnight', label: 'Class G at night, 1,200 ft or less above the surface: minimum flight visibility', kind: 'minVis', lesson: 'wx-mins', spot: 'cruise', compute: () => g.vis,
      causes: [{ id: 'day', text: `${gd.vis} SM is the day minimum there. At night 14 CFR 91.155 asks for ${g.vis} SM (except in a traffic pattern within half a mile of the runway).`, compute: () => gd.vis }] });
    rows3.push({ id: 'gnight', name: 'Class G at night, 1,200 ft or less above the surface: visibility', unit: 'SM' });
  }
  return { fields, sections: [{ caption: `The ${icao(sc.route.from)} and ${icao(wxId)} reports`, rows: rows1 }, { caption: `Winds and temperature aloft ${at} (interpolate the forecast)`, rows: rows2 }, { caption: `VFR weather minimums (14 CFR 91.155)`, rows: rows3 }] };
}

// ---------------------------------------------------------------- route
function routeTask(sc) {
  const n = navResult(sc, sc.__ac), A = sc.airports[sc.route.from], B = sc.airports[sc.route.to], v = C.variation(sc.route.variation), vName = `${Math.abs(v)}° ${v >= 0 ? 'east' : 'west'}`;
  const fields = [
    { id: 'tc', label: `True course, ${shortName(A)} to ${shortName(B)}`, kind: 'course', circular: true, lesson: 'route-plotter', spot: 'read-course', compute: () => n.tc,
      causes: [
        { id: 'mc', text: 'That is the magnetic course: the plotter reads true course, against a meridian. Variation comes after.', compute: () => n.mc, tol: 1, spot: 'true-course' },
        { id: 'recip', text: `That is the reciprocal, the way back. Lay the plotter pointing from ${shortName(A)} toward ${shortName(B)}.`, compute: () => C.norm360(n.tc + 180), lesson: 'route-draw', spot: 'reciprocal' },
        { id: 'par', text: 'That is 90° off: it reads like a measurement against an east-west line. Measure against a meridian.', compute: () => C.norm360(n.tc - 90) },
        { id: 'par2', text: 'That is 90° off: it reads like a measurement against an east-west line. Measure against a meridian.', compute: () => C.norm360(n.tc + 90) },
      ] },
    { id: 'dist', label: 'Distance (NM)', kind: 'distance', lesson: 'route-plotter', spot: 'read-distance', compute: () => n.distNM,
      causes: [{ id: 'sm', text: 'That matches the statute-mile scale. Navigation uses nautical miles: read the NM scale.', compute: () => C.nmToSm(n.distNM), tol: 0.8, spot: 'nm-scale' }] },
    { id: 'mc', label: 'Magnetic course', kind: 'course', circular: true, lesson: 'nav-variation', spot: 'east-least', compute: (x) => C.toMagnetic(nm(x.tc), sc.route.variation),
      causes: [{ id: 'add', text: v >= 0 ? `East variation was added. East is least: subtract ${vName}.` : `West variation was subtracted. West is best: add ${vName}.`, compute: (x) => C.norm360(nm(x.tc) + v) },
        { id: 'same', text: `The variation here is ${vName}: the magnetic course is ${Math.abs(v)}° from the true course.`, compute: (x) => nm(x.tc), tol: 0.5 }] },
    { id: 'hemi', label: 'Cruising altitudes for this course (14 CFR 91.159)', kind: 'choice', lesson: 'route-altitude', spot: 'rule', compute: (x) => (C.norm360(nm(x.mc)) < 180 ? 'odd' : 'even'),
      options: [['odd', 'Odd thousands plus 500 ft (3,500, 5,500, 7,500 …)'], ['even', 'Even thousands plus 500 ft (4,500, 6,500, 8,500 …)']],
      causes: [{ id: 'tc', text: 'The rule goes by the magnetic course, not the true course.', compute: (x) => (C.norm360(nm(x.tc)) < 180 ? 'odd' : 'even') }],
      otherText: 'Magnetic course 0° to 179°: odd thousands plus 500. 180° to 359°: even thousands plus 500.' },
  ];
  const rows = [{ id: 'tc', name: 'True course', unit: '°' }, { id: 'dist', name: 'Distance', unit: 'NM' }, { id: 'mc', name: 'Magnetic course', unit: '°' }, { id: 'hemi', name: fields[3].label, type: 'mc', options: fields[3].options }];
  const extra = [];
  if (sc.cap.airspaceQ === 'SUX') {
    const f = { id: 'classd', label: 'Sioux Gateway’s Class D goes up to 3,600 ft MSL (the 36 in its dashed box). Must you talk to its tower on this flight at your cruise altitude?', kind: 'choice', lesson: 'route-airspace', spot: 'classd', compute: () => 'no',
      options: [['no', 'No: the course line passes east of Sioux City, outside it, and the cruise is above its ceiling'], ['ten', 'Yes: every flight within 10 NM of a towered airport must call the tower'], ['above', 'Yes: flying over a Class D needs the tower’s permission']],
      causes: [{ id: 'ten', text: 'Two-way radio contact is needed before you enter the Class D itself (14 CFR 91.129), not because you pass within some distance of the tower.', compute: () => 'ten' }, { id: 'above', text: 'Above the Class D ceiling you are in Class E: no contact is required.', compute: () => 'above' }] };
    fields.push(f); extra.push({ id: 'classd', name: f.label, type: 'mc', options: f.options });
  }
  if (sc.cap.terrain) {
    const f = { id: 'mef', label: 'The maximum elevation figure in the quadrangle your line crosses is 14,500 ft, above your 12,500 ft cruise. What does that tell you?', kind: 'choice', lesson: 'route-terrain', spot: 'mef', compute: () => 'terrain',
      options: [['terrain', 'Somewhere in the quadrangle terrain or obstacles reach close to 14,500 ft: check what lies under and beside your line and stay clear of the peaks'], ['illegal', 'VFR flight below the MEF is not allowed'], ['ignore', 'Nothing: MEFs are only for instrument pilots']],
      causes: [{ id: 'illegal', text: 'The MEF is a planning aid, not a legal minimum: it is the highest point in the whole quadrangle.', compute: () => 'illegal' }, { id: 'ignore', text: 'MEFs are printed on VFR sectionals for VFR pilots: they warn of the highest terrain or obstacles in the quadrangle.', compute: () => 'ignore' }] };
    fields.push(f); extra.push({ id: 'mef', name: f.label, type: 'mc', options: f.options });
  }
  return { fields, sections: [{ caption: `Measure the direct line on the chart (variation here: ${vName})`, rows }, ...(extra.length ? [{ caption: 'Along the route', rows: extra }] : [])] };
}

// ---------------------------------------------------------------- navigation log: one leg; TC and distance carry over from the route
function navTask(sc, ac) {
  const S = navlogSpec(sc, ac), to = sc.route.to, B = sc.airports[to], show = ['wca', 'th', 'mh', 'gs', 't_' + to, 'f_' + to, 'cf', 'totMin', 'totGal'];
  const fields = S.fields.filter((f) => ['tc', 'd_' + to, ...show].includes(f.id));
  const L = S.L;
  return {
    fields, show, carry: { tc: 'tc', ['d_' + to]: 'dist' },
    sections: [
      { caption: 'Headings and groundspeed (start from your true course; deviation is 0°)', rows: [{ id: 'wca', name: 'Wind correction angle', unit: '°', small: 'left is minus' }, { id: 'th', name: 'True heading', unit: '°' }, { id: 'mh', name: 'Magnetic heading', unit: '°' }, { id: 'gs', name: 'Groundspeed', unit: 'kt' }] },
      { caption: `The leg to ${shortName(B)} (your distance)`, rows: [{ id: 't_' + to, name: 'Time', unit: 'min' }, { id: 'f_' + to, name: 'Fuel', unit: 'gal' }] },
      { caption: `Climb (${L.climbMin} min allowed) and totals`, rows: [{ id: 'cf', name: 'Climb fuel', unit: 'gal' }, { id: 'totMin', name: 'Total time', unit: 'min' }, { id: 'totGal', name: 'Total fuel for the flight', unit: 'gal' }] },
    ],
  };
}

// ---------------------------------------------------------------- performance: the one runway the capstone names
function perfTask(sc, ac, charts) {
  const S = perfSpec(sc, ac, charts), k = sc.cap.perf.landing ? 'l' : 't', c = k === 't' ? S.T : S.L;
  const ids = ['pa', 'isa', 'da', k + 'hw', k + 'xw', k + 'tot', k + 'mar', k + 'ok'];
  const fields = S.fields.filter((f) => ids.includes(f.id));
  const okF = fields.find((f) => f.id === k + 'ok'); okF.options = [['yes', 'Yes'], ['no', 'No']];
  const dep = sc.airports[sc.route.from];
  return {
    fields,
    sections: [
      { caption: `Density altitude at ${shortName(dep)} (field elevation ${ft(dep.elev)} ft)`, rows: [{ id: 'pa', name: 'Pressure altitude', unit: 'ft' }, { id: 'isa', name: 'Standard temperature there', unit: '°C' }, { id: 'da', name: 'Density altitude', unit: 'ft' }] },
      { caption: `${k === 't' ? 'Takeoff' : 'Landing'} at ${shortName(c.ap)}, runway ${c.runway} (${ft(c.lengthFt)} ft${sc.performance.takeoff.weightLb && k === 't' ? `; read the chart at ${ft(c.weight)} lb` : ''})`, rows: [{ id: k + 'hw', name: 'Headwind component', unit: 'kt', small: 'tailwind is minus' }, { id: k + 'xw', name: 'Crosswind component', unit: 'kt' }, { id: k + 'tot', name: `${k === 't' ? 'Takeoff' : 'Landing'} distance over a 50 ft obstacle (Figure ${k === 't' ? 40 : 37})`, unit: 'ft' }, { id: k + 'mar', name: 'Runway left over', unit: 'ft' }, { id: k + 'ok', name: 'Is the runway long enough?', type: 'yn' }] },
    ],
    which: k === 't' ? 'takeoff' : 'landing', c,
  };
}

// ---------------------------------------------------------------- weight and balance at takeoff (capstone 4: the fix)
function wbTask(sc, ac) {
  const burn = Math.round(navResult(sc, ac).flightGal * 10) / 10, S = wbSpec(ac, { ...sc.load, burnGal: burn });
  const keep = new Set(['w_total', 'm_total', 'cg', 'ok_takeoff']);
  for (const r of S.rows) { keep.add('w_' + r.id); keep.add('m_' + r.id); }
  const fields = S.fields.filter((f) => keep.has(f.id));
  fields.find((f) => f.id === 'ok_takeoff').options = [['yes', 'Yes'], ['no', 'No']];
  const rows = [];
  for (const r of S.rows) {
    const wf = fields.find((f) => f.id === 'w_' + r.id);
    rows.push(wf.given ? { id: 'w_' + r.id, name: `${r.name}: weight`, type: 'given', value: r.weight, unit: 'lb' } : { id: 'w_' + r.id, name: `${r.name}: weight (${r.gal} gal)`, unit: 'lb' });
    rows.push(r.id === 'empty' ? { id: 'm_' + r.id, name: 'Empty: moment', type: 'given', value: r.moment, unit: 'lb-in' } : { id: 'm_' + r.id, name: `${r.name}: moment (arm ${r.arm} in)`, unit: 'lb-in' });
  }
  const sections = [{ caption: 'The loading (weight × arm = moment; full lb-in, not moment/100)', rows }, { caption: 'Totals at takeoff', rows: [{ id: 'w_total', name: 'Total weight', unit: 'lb' }, { id: 'm_total', name: 'Total moment', unit: 'lb-in' }, { id: 'cg', name: 'CG', unit: 'in' }, { id: 'ok_takeoff', name: 'Inside the limits (weight and CG)?', type: 'yn' }] }];
  if (sc.wbFix) {
    const max = ac.envelope.maxWeight, F = fixLoads(sc), bagLb = sc.load.bags.reduce((s, b) => s + b.weight, 0);
    const lab = { aux: 'Drain the auxiliary tanks (19 gal, 114 lb) and fly on the full mains', bag: `Leave the bags behind (${bagLb} lb)`, main10: 'Take 10 gallons out of the main tanks (60 lb)', go: 'Go as loaded: it is only a little over' };
    const over = (k) => Math.round(loadWorks(sc, ac, F[k]).over);
    fields.push({ id: 'over', label: `Pounds over the maximum weight (${ft(max)} lb)`, kind: 'weight', lesson: 'wb-fix', compute: (v) => nm(v.w_total) - max, causes: [] });
    fields.push({ id: 'fix', label: 'The fix that makes this flight legal', kind: 'choice', lesson: 'wb-fix', compute: () => sc.wbFix.answer, options: sc.wbFix.options.map((k) => [k, lab[k]]),
      causes: [
        { id: 'bag', text: `The bags are ${bagLb} lb: still ${over('bag')} lb over the maximum.`, compute: () => 'bag' },
        { id: 'main10', text: `60 lb is not enough: still ${over('main10')} lb over.`, compute: () => 'main10' },
        { id: 'go', text: 'The maximum weight is a limit, not a target: 14 CFR 91.9 holds the pilot to the airplane’s operating limitations.', compute: () => 'go', lesson: 'wb-learn-limits' },
      ] });
    sections.push({ caption: 'Fix it', rows: [{ id: 'over', name: fields[fields.length - 2].label, unit: 'lb' }, { id: 'fix', name: 'The fix that makes this flight legal (weight, CG and fuel)', type: 'mc', options: fields[fields.length - 1].options }] });
  }
  return { fields, sections };
}

// ---------------------------------------------------------------- fuel (own navigation log total carried forward)
function fuelTask(sc, ac) {
  const sF = fixedScenario(sc), S = fuelSpec(sF, ac);
  const fields = S.fields.map((f) => (f.id === 'reserve' ? { ...f, label: 'Legal reserve (gal)' } : f));
  for (const f of fields) if (f.kind === 'choice') f.options = [['yes', 'Yes'], ['no', 'No']];
  return {
    fields, onboard: S.onboard,
    sections: [{ caption: `Usable fuel on board: ${S.onboard} gal${sc.wbFix ? ' (after your fix: the main tanks)' : ''}. Taxi and run-up: ${S.taxi} gal.`, rows: [{ id: 'flight', name: 'Fuel for the flight, climb included', unit: 'gal', small: 'from your navigation log' }, { id: 'reserve', name: 'Legal reserve (14 CFR 91.151)', unit: 'gal' }, { id: 'required', name: 'Fuel required: taxi + flight + reserve', unit: 'gal' }, { id: 'met', name: 'Is the legal reserve met?', type: 'yn' }, { id: 'stop', name: 'Do you need a fuel stop?', type: 'yn' }] }],
  };
}

// ---------------------------------------------------------------- NOTAMs: which one changes the plan, and what you do
const REACT_WHY = {
  go: 'This one does change the flight: read its place and times against yours.',
  wait: 'Waiting does not help: it lasts through your flight.',
  rwy: 'Another runway does not fix this one.',
  around: 'This is not something on the route to fly around.',
  other: 'This needs less than a new plan.',
};
function notamTask(sc) {
  const N = sc.notams, g = N.find((n) => n.gotcha);
  const fields = [
    { id: 'which', label: 'The NOTAM that changes your plan', kind: 'choice', lesson: 'ap-notam', spot: 'gotcha', compute: () => g.id, options: N.map((n) => [n.id, n.raw]),
      causes: N.filter((n) => !n.gotcha).map((n) => ({ id: n.id, text: `Not this one: ${n.why}`, compute: () => n.id })) },
    { id: 'react', label: 'What you do about it', kind: 'choice', lesson: g.kind === 'tfr-route' ? 'ap-tfr' : 'ap-notam', spot: g.kind === 'tfr-route' ? 'tfr' : 'react', compute: () => g.react, options: REACT,
      causes: REACT.filter(([k]) => k !== g.react).map(([k]) => ({ id: k, text: `${REACT_WHY[k]} ${g.why}`, compute: () => k })) },
  ];
  return { fields, sections: [{ caption: 'Read every NOTAM against your times and your route', rows: [{ id: 'which', name: 'The NOTAM that changes your plan', type: 'mc', options: fields[0].options }, { id: 'react', name: 'What you do about it', type: 'mc', options: REACT }] }] };
}

// ---------------------------------------------------------------- the flight plan's boxes that come from this plan
function fileTask(sc, ac) {
  const S = flightPlanSpec(fixedScenario(sc), ac), ids = ['speed', 'level', 'eet', 'altn', 'endurance', 'pob'];
  const fields = S.fields.filter((f) => ids.includes(f.id));
  return {
    fields, f: S.f, norm: fpEntries,
    sections: [{ caption: 'FAA Form 7233-4 boxes from your plan', rows: [{ id: 'speed', name: 'Item 15: cruising speed (true airspeed)', unit: 'kt' }, { id: 'level', name: 'Item 15: level', type: 'text', small: 'like A065' }, { id: 'eet', name: 'Item 16: total EET', type: 'text', small: 'HHMM' }, { id: 'altn', name: 'Item 16: alternate', type: 'text' }, { id: 'endurance', name: 'Item 19 E/: endurance', type: 'text', small: 'HHMM' }, { id: 'pob', name: 'Item 19 P/: persons on board' }] }],
  };
}

/** every task of a capstone: { [task]: { fields, sections, ... } } */
export function capSpecs(sc, ac, charts, vfr) {
  sc.__ac = ac;
  const all = { wx: () => wxTask(sc, vfr), route: () => routeTask(sc), nav: () => navTask(sc, ac), perf: () => perfTask(sc, ac, charts), wb: () => wbTask(sc, ac), fuel: () => fuelTask(sc, ac), notam: () => notamTask(sc), file: () => fileTask(sc, ac) };
  return Object.fromEntries(sc.cap.tasks.map((t) => [t, all[t]()]));
}

/**
 * Grade a whole capstone. en: { [task]: entries }. The navigation log takes the route's true course and distance as
 * the student's own (carry-forward), and fuel takes the navigation log's total.
 */
export function gradeCap(specs, en, tols) {
  const out = {}; let right = 0, total = 0;
  for (const [t, S] of Object.entries(specs)) {
    let entries = { ...(en[t] || {}) }, ctx = { entries };
    if (t === 'nav') for (const [k, from] of Object.entries(S.carry)) entries[k] = en.route?.[from] ?? '';
    if (t === 'fuel') ctx = { entries, navGal: num(en.nav?.totGal) };
    if (t === 'file') entries = S.norm(entries);
    const g = gradeChain({ fields: S.fields }, entries, tols, ctx);
    if (S.show) { g.results = g.results.filter((r) => S.show.includes(r.id)); g.score = { right: g.results.filter((r) => r.ok).length, total: g.results.length }; }
    out[t] = g; right += g.score.right; total += g.score.total;
  }
  return { tasks: out, right, total };
}

/** the right answers, for the tests: { [task]: { id: value } } (computed from the correct earlier answers) */
export function capAnswers(specs, tols) {
  const out = {};
  for (const [t, S] of Object.entries(specs)) {
    const g = gradeChain({ fields: S.fields }, {}, tols, { entries: {} });
    out[t] = Object.fromEntries(g.results.map((r) => [r.id, r.expected]));
  }
  return out;
}
