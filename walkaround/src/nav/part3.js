// Section 9, Part 3: Time, speed, distance and fuel. True airspeed from the table, groundspeed from the wind
// triangle, time = distance ÷ groundspeed, fuel = fuel flow × time plus taxi and climb. Worked examples fade: a full one
// (the way home), one with blanks (the practice leg, which fills the nav log), then problems alone with a distractor in
// each (the test trap). Every number is computed by navmath.js; check-nav.mjs re-checks them.
// The 172S cruise and climb tables are Section 5's third-party transcription, not checked against a handbook page:
// the page says so where it uses them.
import { TRIP, cruiseAt, climbFrom, ladder, tsdProblem, minutes, hours, fuelGal, tasRule, tasExact, isaC, d3, sdiff } from './navmath.js';
import { S, T, NM, POSE, ROUTE, ROUTE_VIEW } from './part1.js';
import { KT, WIND, S2 } from './part2.js';

// ---------------------------------------------------------------- chips
const MIN = (v, dp = 0) => `${(+v).toFixed(dp)}<span class="unit u-min" title="minutes">min</span>`;
const GAL = (v, dp = 1) => `${(+v).toFixed(dp)}<span class="unit u-gal" title="US gallons">gal</span>`;
const GPH = (v) => `${(+v).toFixed(1)}<span class="unit u-gal" title="gallons per hour">GPH</span>`;
const f1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
const SEC5 = { label: '172S Section 5 tables (third-party transcription, as in Section 5)', url: '../performance/' };
const SEC6 = { label: '172S Section 6 sample loading (8 lb for start, taxi and runup)', url: '../performance/' };
export const S3 = { ...S2, sec5: () => SEC5, sec6: () => SEC6 };

// ---------------------------------------------------------------- the trip (KXYZ to KXYW, 6,500 ft)
const L = TRIP.L, LAD = TRIP.lad, C1 = TRIP.climbR;
// ---------------------------------------------------------------- the way home (KXYW to KXYZ, 5,500 ft): the full worked example
// Eastbound (magnetic course 0 to 179°), so an odd thousand plus 500 (Section 8, 14 CFR 91.159).
export const HOME = (() => {
  const tc = Math.round(L.recip) || 360, alt = 5500, cr = cruiseAt(alt, 2500), tas = Math.round(cr.ktas), gph = Math.round(cr.gph * 10) / 10;
  const lad = ladder({ tc, tas, wind: TRIP.wind }), gs = lad.gsR, nm = TRIP.nm;
  const cl = climbFrom(1480, alt), climb = { min: f1(cl.min) * 1, gal: f1(cl.gal) * 1, nm: f1(cl.nm) * 1 };
  const cruiseNm = Math.round((nm - climb.nm) * 10) / 10, cruiseMin = minutes(cruiseNm, gs), cruiseGal = fuelGal(gph, hours(cruiseNm, gs));
  return { tc, alt, cr, tas, gph, lad, gs, nm, climb, cruiseNm, cruiseMin, cruiseGal, taxi: TRIP.taxi, totalMin: climb.min + cruiseMin, totalGal: TRIP.taxi + climb.gal + cruiseGal };
})();

// ---------------------------------------------------------------- checking the trip (blanks), naming the mistake
const TA = { cmin: TRIP.cruiseMin, cgal: TRIP.cruiseGal, tmin: TRIP.total.min, tgal: TRIP.total.gal };
export function tripCheck(inp) {
  const ok = {}, notes = [], say = (kind, text, field) => notes.push({ kind, say: text, field }), near = (a, b, t) => a != null && Math.abs(a - b) <= t + 1e-9;
  const cnm = TRIP.cruiseNm, gs = TRIP.gs, gph = TRIP.gph;
  ok.cmin = near(inp.cmin, TA.cmin, 0.6);
  if (inp.cmin == null) say('blank', 'Write the cruise time in minutes.', 'cmin');
  else if (!ok.cmin) {
    if (near(inp.cmin, minutes(cnm, TRIP.tas), 0.4)) say('tas-gs', `You used the true airspeed, ${TRIP.tas} kt. Time over the ground comes from the groundspeed: ${gs} kt.`, 'cmin');
    else if (near(inp.cmin, minutes(TRIP.nm, gs), 0.4)) say('climb-twice', `That is the whole ${TRIP.nm} NM at cruise. The first ${C1.nm} NM are the climb, already counted in its ${C1.min} min.`, 'cmin');
    else if (near(inp.cmin, hours(cnm, gs), 0.02)) say('hours', `That is in hours. Times 60 for minutes: ${f1(hours(cnm, gs))} h × 60.`, 'cmin');
    else if (near(inp.cmin, hours(cnm, gs) * 100, 0.4)) say('decimal', 'Hours are not hundredths of a minute: multiply the hours by 60, not 100.', 'cmin');
    else say('cmin', `Cruise time = cruise distance ÷ groundspeed × 60 = ${cnm} ÷ ${gs} × 60.`, 'cmin');
  }
  const cminS = inp.cmin ?? TA.cmin;
  ok.cgal = near(inp.cgal, TA.cgal, 0.15);
  if (inp.cgal == null) say('blank', 'Write the cruise fuel in gallons.', 'cgal');
  else if (!ok.cgal) {
    if (near(inp.cgal, gph * cminS, 0.5)) say('fuel-min', `You multiplied by minutes. Turn them into hours first: ${f1(cminS)} min ÷ 60.`, 'cgal');
    else if (!ok.cmin && near(inp.cgal, gph * cminS / 60, 0.1)) say('follows', 'Your cruise fuel follows from your cruise time: fix that and it comes right.', 'cgal');
    else if (near(inp.cgal, gph * cminS / 100, 0.08)) say('decimal', `${f1(cminS)} minutes is ${(cminS / 60).toFixed(2)} hours, not ${(cminS / 100).toFixed(2)}.`, 'cgal');
    else if (near(inp.cgal, gph * hours(TRIP.nm, gs), 0.1)) say('climb-twice', 'That is cruise fuel for the whole leg: the climb part is already in the climb fuel.', 'cgal');
    else say('cgal', `Cruise fuel = ${gph} GPH × cruise time in hours.`, 'cgal');
  }
  const cgalS = inp.cgal ?? TA.cgal;
  ok.tmin = near(inp.tmin, TA.tmin, 0.7);
  if (inp.tmin == null) say('blank', 'Write the time en route.', 'tmin');
  else if (!ok.tmin) {
    if (near(inp.tmin, cminS, 0.3)) say('climb-none', `Add the climb: ${C1.min} min to get up to 6,500 ft.`, 'tmin');
    else if (!ok.cmin && near(inp.tmin, C1.min + cminS, 0.4)) say('follows', 'Your time en route follows from your cruise time: fix that and it comes right.', 'tmin');
    else say('tmin', `Time en route = climb ${C1.min} min + cruise time.`, 'tmin');
  }
  ok.tgal = near(inp.tgal, TA.tgal, 0.2);
  if (inp.tgal == null) say('blank', 'Write the fuel for the leg.', 'tgal');
  else if (!ok.tgal) {
    if (near(inp.tgal, cgalS + C1.gal, 0.15)) say('taxi', `Add the fuel for start, taxi and runup: ${TRIP.taxi} gal.`, 'tgal');
    else if (near(inp.tgal, cgalS + TRIP.taxi, 0.15)) say('climb-none', `Add the climb fuel: ${C1.gal} gal. The climb burns more per hour than the cruise (PHAK 16-12).`, 'tgal');
    else if (near(inp.tgal, cgalS, 0.1)) say('taxi', `That is only the cruise. Add taxi (${TRIP.taxi} gal) and climb (${C1.gal} gal).`, 'tgal');
    else if (!ok.cgal && near(inp.tgal, cgalS + C1.gal + TRIP.taxi, 0.15)) say('follows', 'Your total follows from your cruise fuel: fix that and it comes right.', 'tgal');
    else say('tgal', `Fuel = taxi ${TRIP.taxi} + climb ${C1.gal} + cruise fuel.`, 'tgal');
  }
  return { ok, notes, right: ok.cmin && ok.cgal && ok.tmin && ok.tgal };
}
const TRIP_PROBLEM = {
  seed: 0, kind: 'trip',
  facts: [['Leg', `KXYZ to KXYW, ${NM(TRIP.nm, 1)}`], ['Cruise', `6,500 ft, 2,500 RPM: ${KT(TRIP.tas)}, ${GPH(TRIP.gph)}`], ['Groundspeed', `${KT(TRIP.gs, 'GS')} (Part 2)`], ['Climb (table, still air)', `${MIN(C1.min, 1)}, ${GAL(C1.gal)}, ${NM(C1.nm, 1)}`], ['Start, taxi, runup', GAL(TRIP.taxi)]],
  blanks: [
    `Cruise distance = ${TRIP.nm} − ${C1.nm} = ${NM(TRIP.cruiseNm, 1)}`,
    `Cruise time = ${TRIP.cruiseNm} ÷ ${TRIP.gs} × 60 = {{cmin}}`,
    `Cruise fuel = ${TRIP.gph} GPH × cruise time in hours = {{cgal}}`,
    `Time en route = climb ${C1.min} + cruise = {{tmin}}`,
    `Fuel = taxi ${TRIP.taxi} + climb ${C1.gal} + cruise = {{tgal}}`,
  ],
  fields: [{ k: 'cmin', label: 'Cruise time', unit: 'min' }, { k: 'cgal', label: 'Cruise fuel', unit: 'gal' }, { k: 'tmin', label: 'Time en route', unit: 'min' }, { k: 'tgal', label: 'Fuel for the leg', unit: 'gal' }],
  answer: TA,
  check: tripCheck,
  explain: `${TRIP.cruiseNm} ÷ ${TRIP.gs} = ${hours(TRIP.cruiseNm, TRIP.gs).toFixed(3)} h × 60 = ${MIN(TRIP.cruiseMin, 1)}. ${TRIP.gph} × ${hours(TRIP.cruiseNm, TRIP.gs).toFixed(3)} = ${GAL(TRIP.cruiseGal, 2)}. Time ${C1.min} + ${f1(TRIP.cruiseMin)} = ${MIN(TRIP.total.min, 1)}. Fuel ${TRIP.taxi} + ${C1.gal} + ${f1(TRIP.cruiseGal)} = ${GAL(TRIP.total.gal)}.`,
};

// ---------------------------------------------------------------- problems alone: one leg, a table row, a wind component, one extra number
const TRAP = { climb: 'The climb rate', elev: 'The field elevation', ias: 'The indicated airspeed', clock: 'The departure time' };
export function tsdCheck(p, inp) {
  const ok = {}, notes = [], say = (kind, text, field) => notes.push({ kind, say: text, field }), near = (a, b, t) => a != null && Math.abs(a - b) <= t + 1e-9;
  ok.gs = near(inp.gs, p.gs, 1);
  const head = p.comp > 0;
  if (inp.gs == null) say('blank', 'Write the groundspeed.', 'gs');
  else if (!ok.gs) {
    if (near(inp.gs, p.tas, 0.5)) say('tas-gs', `You used the true airspeed as the groundspeed. A ${head ? 'headwind' : 'tailwind'} of ${Math.abs(p.comp)} kt ${head ? 'slows' : 'speeds'} you over the ground: ${p.tas} ${head ? '−' : '+'} ${Math.abs(p.comp)}.`, 'gs');
    else if (near(inp.gs, p.tas + p.comp, 0.5)) say('wind-way', `The wind went the wrong way. A ${head ? 'headwind slows you: subtract it' : 'tailwind speeds you up: add it'}.`, 'gs');
    else say('gs', `Groundspeed = true airspeed ${head ? '−' : '+'} the ${head ? 'headwind' : 'tailwind'} = ${p.tas} ${head ? '−' : '+'} ${Math.abs(p.comp)}.`, 'gs');
  }
  const gsS = inp.gs ?? p.gs;
  ok.min = near(inp.min, p.min, 1);
  if (inp.min == null) say('blank', 'Write the time in minutes.', 'min');
  else if (!ok.min) {
    if (near(inp.min, minutes(p.nm, p.tas), 0.6) && Math.abs(minutes(p.nm, p.tas) - p.min) > 1) say('tas-gs', `You used the true airspeed for the time. Over the ground you move at the groundspeed, ${p.gs} kt.`, 'min');
    else if (near(inp.min, hours(p.nm, gsS), 0.05)) say('hours', `That is in hours. Times 60 for minutes: ${hours(p.nm, gsS).toFixed(2)} h × 60.`, 'min');
    else if (near(inp.min, hours(p.nm, gsS) * 100, 0.6)) say('decimal', 'Hours are not hundredths: multiply the hours by 60, not 100.', 'min');
    else if (!ok.gs && near(inp.min, minutes(p.nm, gsS), 0.6)) say('follows', 'Your time follows from your groundspeed: fix that and it comes right.', 'min');
    else say('min', `Time = distance ÷ groundspeed × 60 = ${p.nm} ÷ ${p.gs} × 60.`, 'min');
  }
  const minS = inp.min ?? p.min;
  ok.gal = near(inp.gal, p.gal, 0.2);
  if (inp.gal == null) say('blank', 'Write the fuel in gallons.', 'gal');
  else if (!ok.gal) {
    if (near(inp.gal, p.gph * minS, 1)) say('fuel-min', `You multiplied by minutes. Turn them into hours first: ${f1(minS)} min ÷ 60.`, 'gal');
    else if (near(inp.gal, p.gph * minS / 100, 0.12)) say('decimal', `${f1(minS)} minutes is ${(minS / 60).toFixed(2)} hours, not ${(minS / 100).toFixed(2)}.`, 'gal');
    else if (near(inp.gal, p.gph * hours(p.nm, p.tas), 0.12) && Math.abs(p.gph * hours(p.nm, p.tas) - p.gal) > 0.2) say('tas-gs', 'That is the fuel at the true airspeed. Use the time over the ground (PHAK 16-12): with a headwind you burn more.', 'gal');
    else if (!ok.min && near(inp.gal, p.gph * minS / 60, 0.15)) say('follows', 'Your fuel follows from your time: fix that and it comes right.', 'gal');
    else say('gal', `Fuel = ${p.gph} GPH × time in hours.`, 'gal');
  }
  return { ok, notes, right: ok.gs && ok.min && ok.gal };
}
export function genTsd(seed) {
  const p = tsdProblem(seed), head = p.comp > 0;
  return {
    seed, kind: 'tsd',
    facts: [['Distance', NM(p.nm)], ['Cruise (table)', `${p.pa.toLocaleString('en-US')} ft, ${p.rpm} RPM: ${KT(p.tas)}, ${GPH(p.gph)}`], ['Wind', `${Math.abs(p.comp)} kt ${head ? 'headwind' : 'tailwind'} component`], ['Also', p.extra.say]],
    note: 'Already at cruise: no climb on this one.',
    fields: [{ k: 'gs', label: 'Groundspeed', unit: 'kt' }, { k: 'min', label: 'Time', unit: 'min' }, { k: 'gal', label: 'Fuel', unit: 'gal' }],
    answer: { gs: p.gs, min: p.min, gal: p.gal },
    check: (inp) => tsdCheck(p, inp),
    explain: `Groundspeed ${p.tas} ${head ? '−' : '+'} ${Math.abs(p.comp)} = ${KT(p.gs, 'GS')}. Time ${p.nm} ÷ ${p.gs} = ${hours(p.nm, p.gs).toFixed(3)} h × 60 = ${MIN(p.min, 1)}. Fuel ${p.gph} × ${hours(p.nm, p.gs).toFixed(3)} = ${GAL(p.gal, 2)}.`,
    trap: `<b>The trap:</b> ${TRAP[p.extra.kind]} was not needed. Test questions add a number like this on purpose (and use the true airspeed where the groundspeed belongs, or mix minutes and hours).`,
  };
}

// ---------------------------------------------------------------- 3D and chart for this part
const POSE3 = { leg: { target: [-13.5, 0.4, 5200], az: 180, el: 58, dist: 54 }, chase: { target: [-3, -0.2, 6300], az: 120, el: 40, dist: 14 } };
const CHASE = { el: 48, dist: 11, off: 28, ahead: 2 };
const ROUTE_SCENE = { chart: { view: ROUTE_VIEW, route: ROUTE }, world: { pose: POSE3.leg } };
const flyTrip = (o = {}) => ({ see: true, fly: { start: L.a, tc: L.tc, hdg: LAD.exact.th, hdgShown: LAD.th, gs: TRIP.gs, tas: TRIP.tas, wind: TRIP.wind, alt: TRIP.alt, len: L.nm, corrected: true, showCourse: false, clock: true, frame: { az: 180, el: 58, dist: 54 }, ...o } });
const holdTrip = { see: true, hold: { start: L.a, tc: L.tc, hdg: LAD.exact.th, hdgShown: LAD.th, tas: TRIP.tas, wind: TRIP.wind, alt: TRIP.alt, len: L.nm, at: 0.02, corrected: true, showCourse: false, frame: CHASE } };
const holdMid = { see: true, hold: { ...holdTrip.hold, at: 0.55 } };
const LADDER_ALL = { title: 'Practice leg, KXYZ to KXYW', v: { tc: LAD.tc, wca: LAD.wca, th: LAD.th, var: LAD.var, mh: LAD.mh, dev: LAD.dev, ch: LAD.ch }, known: ['tc', 'wca', 'th', 'var', 'mh', 'dev', 'ch'], focus: null, varText: '10°W', collapsed: true };
const ISA65 = Math.round(isaC(6500)), CAS = 103;

// ---------------------------------------------------------------- the part
export const PART3 = {
  id: '3', title: 'Time, speed, distance and fuel', minutes: 35, ladder: true,
  goal: 'Work out the groundspeed, the time en route and the fuel for the leg: on paper first, then with the E6B, then with a shortcut. This is where most students lose points, so it has the most practice.',
  skills: ['Indicated to true airspeed', 'Groundspeed', 'Time = distance ÷ groundspeed', 'Fuel: taxi, climb and cruise', 'Unit traps: NM and SM, minutes and hours', 'The E6B, both sides'],
  acs: ['PA.I.D.K3a', 'PA.I.D.K3c', 'PA.VI.A.K5c', 'PA.VI.A.K5d', 'PA.VI.A.K1'],
  endSay: 'You can work out the groundspeed, the time en route and the fuel for a leg, climb included, on paper and on the E6B, and you know the three traps: extra numbers, true airspeed for groundspeed, and minutes for hours.',
  steps: [
    { kind: 'predict', name: 'Predict first', choose: true,
      ask: `Say you are already at 6,500 ft over Aviationary Field, cruising at ${KT(TRIP.tas)} toward Cedar Flats, ${NM(TRIP.nm, 1)} away, in the ${WIND(TRIP.wind)} wind. Is the leg closer to 15 minutes or 18 minutes?`,
      hint: 'Pick one. Then the airplane flies it in 3D, one second for each minute, with a clock.',
      options: [
        { id: '15', label: 'About 15 minutes', right: false, why: `That is ${TRIP.nm} ÷ ${TRIP.tas} × 60 = ${f1(minutes(TRIP.nm, TRIP.tas))} min: the true airspeed. The wind takes some of it away.` },
        { id: '18', label: 'About 18 minutes', right: true, why: `Over the ground the airplane makes about ${TRIP.gs} kt: ${TRIP.nm} ÷ ${TRIP.gs} × 60 = ${f1(TRIP.ete)} min.` },
      ],
      after: `The wind is partly a headwind, so over the ground you make ${KT(TRIP.gs, 'GS')}, not ${KT(TRIP.tas)}: ${f1(TRIP.ete)} minutes instead of ${f1(minutes(TRIP.nm, TRIP.tas))}. Time always comes from the [[groundspeed]]. (The real leg starts with a climb; this part adds it.)`,
      src: [S.phak(11), S.phak(12)],
      tool: { ladder: LADDER_ALL, wind: holdTrip },
      scene: { chart: { view: ROUTE_VIEW, route: ROUTE }, world: { pose: POSE3.chase } },
      reveal: { chart: { view: ROUTE_VIEW, route: ROUTE }, world: { pose: POSE3.leg } },
      revealTool: { ladder: LADDER_ALL, wind: flyTrip() } },

    { kind: 'look', name: 'True airspeed', title: 'Indicated airspeed is not true airspeed',
      say: 'The airspeed indicator reads lower than your real speed through the air when you fly high, because the air is thinner. Your real speed through the air is the [[tas|true airspeed]] (PHAK 8-9). There are three ways to get it: a flight computer (calibrated airspeed corrected for altitude and temperature), a rule of thumb (add 2% to the calibrated airspeed for each 1,000 ft of altitude), or the airplane’s cruise table, which gives KTAS directly.',
      more: `Try it on the E6B: ${KT(CAS, 'KCAS')} at 6,500 ft on a standard day (${ISA65} °C) is ${KT(tasExact(CAS, 6500, ISA65))} by the flight computer and ${KT(tasRule(CAS, 6500))} by the rule of thumb. Section 10’s cockpit uses the same rule of thumb. For the leg we read the 172S cruise table: 6,500 ft, 2,500 RPM, standard day: ${KT(TRIP.tas)} at ${GPH(TRIP.gph)}, halfway between its 6,000 and 8,000 ft rows. The table is Section 5’s third-party transcription of the 172S handbook, not checked against a handbook page.`,
      quiz: [
        { id: 'r8', q: `At 8,000 ft your calibrated airspeed is ${KT(100, 'KCAS')}. True airspeed by the rule of thumb?`, choices: [[`About ${KT(116)}`, 'Right: 2% × 8 = 16% more: 100 × 1.16.'], [`About ${KT(108)}`, 'That adds 1% per 1,000 ft. The PHAK’s rule is 2% per 1,000 ft.'], [`${KT(100)}`, 'Indicated and true are close only near sea level. Up high, true is higher.']], answer: 0 },
      ],
      src: [S2.phak8(9), S3.sec5()],
      tool: { ladder: LADDER_ALL, wind: holdMid, e6b: { face: 'calc', mode: 'steps', calc: 'tas', inp: { cas: CAS, pa: 6500, oat: ISA65 } } },
      scene: ROUTE_SCENE },

    { kind: 'look', name: 'Time en route', title: 'Groundspeed, then time',
      say: `The [[groundspeed]] is the true airspeed with the wind added or taken away. You worked it out in Part 2 with the wind triangle: about ${TRIP.gs} kt on this leg. Then time = distance ÷ groundspeed (PHAK 16-11). The answer comes out in hours: times 60 for minutes.`,
      more: `Paper first: ${TRIP.nm} ÷ ${TRIP.gs} = ${hours(TRIP.nm, TRIP.gs).toFixed(3)} h, × 60 = ${MIN(TRIP.ete, 1)}. Then the E6B (open on the chart): the speed index ▲ under ${TRIP.gs} on the outer scale, and under ${TRIP.nm} the inner scale shows the minutes. Then the shortcut: ${TRIP.gs} kt ÷ 60 is about ${(TRIP.gs / 60).toFixed(1)} NM a minute, so ${Math.round(TRIP.nm)} NM takes about ${Math.round(TRIP.nm / (TRIP.gs / 60))} minutes (the PHAK uses the same idea: 120 knots is 2 NM per minute, 16-27). (Part 4 adds the 1-in-60 idea, from PHAK 16-27, for finding how far off course you are.)`,
      quiz: [
        { id: 'h03', q: '0.3 hours is…', choices: [[MIN(18), 'Right: 0.3 × 60.'], [MIN(30), 'That is the trap: hours are not hundredths. 0.3 h × 60 = 18 min.'], [MIN(3), '0.3 h × 60 = 18 min.']], answer: 0 },
        { id: 'sm', q: `A leg is ${46}<span class="unit u-sm">SM</span> long. In nautical miles it is about…`, choices: [[NM(40), 'Right: a nautical mile is longer, so there are fewer of them: 46 ÷ 1.15 ≈ 40.'], [NM(53), 'That multiplies by 1.15. Statute to nautical, divide.']], answer: 0 },
      ],
      src: [S.phak(11), S.phak(13), S.phak(27), S2.phak8(9)],     // 16-27: "120 knots or 2 NM per minute"
      tool: { ladder: LADDER_ALL, wind: holdMid, e6b: { face: 'calc', mode: 'wheel', disk: TRIP.gs, cursor: TRIP.nm } },
      scene: ROUTE_SCENE },

    { kind: 'look', name: 'Fuel', title: 'Fuel: taxi, climb and cruise',
      say: 'Fuel = fuel flow × time, with the time in hours (PHAK 16-12). Use the time from the groundspeed, not the airspeed: with a headwind you burn more. Then add what the cruise leaves out: start-up and taxi, and the higher burn of the climb. Groundspeed in the climb is lower than in cruise (PHAK 16-12).',
      more: `For the 172S, the handbook’s sample loading counts 8 lb of fuel for start, taxi and runup: 8 ÷ 6 lb per gallon ≈ ${GAL(TRIP.taxi)}. The climb table gives the climb from 1,450 to 6,500 ft: about ${MIN(C1.min, 1)}, ${GAL(C1.gal)} and ${NM(C1.nm, 1)} in still air. The reserve comes on top, and you’ll put this together in Section 11, with the whole trip.`,
      quiz: [
        { id: 'f18', q: `${GPH(8.9)} for 18 minutes is…`, choices: [[GAL(2.7), 'Right: 8.9 × 0.3 h.'], [GAL(160, 0), 'That multiplies by the minutes. Turn them into hours first: 18 ÷ 60 = 0.3 h.'], [GAL(1.6), 'That uses 0.18 h for 18 minutes. 18 minutes is 0.3 h.']], answer: 0 },
      ],
      src: [S.phak(12), S3.sec6(), S3.sec5()],
      tool: { ladder: LADDER_ALL, wind: holdMid, e6b: { face: 'calc', mode: 'steps', calc: 'fuel', inp: { gph: TRIP.gph, t: 18 } } },
      scene: ROUTE_SCENE },

    // ---- fade 1: fully worked (the way home)
    { kind: 'worked', name: 'Worked example', ask: 'Time and fuel for the way home: Cedar Flats to Aviationary Field',
      facts: [['Leg', `KXYW to KXYZ, ${NM(HOME.nm, 1)}, ${T(HOME.tc)}`], ['Cruise', `${HOME.alt.toLocaleString('en-US')} ft, 2,500 RPM`], ['Wind at altitude', `${WIND(TRIP.wind)} (forecast)`], ['Field elevation', '1,480 ft']],
      steps: [
        { say: `True airspeed and fuel flow from the cruise table, between its 4,000 and 6,000 ft rows: ${KT(HOME.tas)}, ${GPH(HOME.gph)}.` },
        { say: `Groundspeed from the wind triangle (Part 2): the wind is now behind you, on the left. Wind correction about ${Math.abs(HOME.lad.wca)}° left, groundspeed ${KT(HOME.gs, 'GS')}: the same wind that slowed you going west pushes you home.` },
        { say: `The climb, from the climb table (1,480 to ${HOME.alt.toLocaleString('en-US')} ft, still air): ${MIN(HOME.climb.min, 1)}, ${GAL(HOME.climb.gal)}, ${NM(HOME.climb.nm, 1)}.` },
        { say: `Cruise distance = ${HOME.nm} − ${HOME.climb.nm} = ${NM(HOME.cruiseNm, 1)}. Cruise time = ${HOME.cruiseNm} ÷ ${HOME.gs} = ${hours(HOME.cruiseNm, HOME.gs).toFixed(3)} h × 60 = ${MIN(HOME.cruiseMin, 1)}.` },
        { say: `Cruise fuel = ${HOME.gph} × ${hours(HOME.cruiseNm, HOME.gs).toFixed(3)} h = ${GAL(HOME.cruiseGal, 2)}. Fuel = taxi ${HOME.taxi} + climb ${HOME.climb.gal} + cruise ${f1(HOME.cruiseGal)} = ${GAL(HOME.totalGal)}.` },
      ],
      answer: `About ${MIN(HOME.totalMin)} and ${GAL(HOME.totalGal)} for the way home, plus the reserve. Going out it is longer, because the same wind is against you. Your turn next: the practice leg, with blanks to fill.`,
      src: [S.phak(11), S.phak(12), S3.sec5(), S3.sec6()],
      tool: { ladder: LADDER_ALL },
      scene: ROUTE_SCENE },

    // ---- fade 2: blanks (the practice leg: it fills the nav log)
    { kind: 'calc', mode: 'guided', name: 'Try it, with blanks', ask: 'Time and fuel for the practice leg: fill in the blanks',
      gen: () => TRIP_PROBLEM,
      clues: [
        `${TRIP.cruiseNm} ÷ ${TRIP.gs} gives hours. Hours to minutes: × 60.`,
        'Fuel: the fuel flow times the cruise time in hours (minutes ÷ 60). Then add the three fuels: taxi, climb and cruise.',
      ],
      done: { navlog: 'p3' },
      src: [S.phak(11), S.phak(12)],
      tool: { ladder: LADDER_ALL, wind: holdMid, e6bBtn: true },
      scene: ROUTE_SCENE },

    // ---- fade 3: alone, with a distractor in each
    { kind: 'calc', mode: 'own', name: 'On your own', ask: 'Groundspeed, time and fuel', need: 3,
      gen: genTsd,
      src: [S.phak(11), S.phak(12), S3.sec5()],
      tool: { ladder: LADDER_ALL, e6bBtn: true },
      scene: ROUTE_SCENE },

    // ---- real chart (FAA testing supplement, Figure 35: a power setting table)
    { kind: 'real', name: 'Real chart',
      ask: 'Open Figure 35 of the FAA testing supplement, the power setting table of a twin-engine airplane. On a standard day at 4,000 ft, with a 16-knot headwind, how much fuel do both engines burn on a 105 NM leg?',
      figure: { label: 'FAA-CT-8080-2H, Figure 35, Airplane Power Setting Table (page 2-32)', note: 'The FAA’s file is large (about 170 MB). It opens at the page.', ...S.akts(35, 66) },
      choices: [
        [GAL(17.3), 'Right. Standard day, 4,000 ft: 156 KTAS and 11.5 GPH per engine. Groundspeed 156 − 16 = 140 kt; 105 ÷ 140 = 0.75 h; 2 × 11.5 × 0.75 = 17.25 gal.'],
        [GAL(8.6), 'That is one engine. The table gives the fuel flow per engine: double it.'],
        [GAL(15.5), 'You used the true airspeed, 156 kt, for the time. Use the groundspeed: 140 kt.'],
        [GAL(14.0), 'You added the headwind. A headwind slows you: 156 − 16 = 140 kt.'],
      ],
      answer: 0, acs: 'PA.I.D.K3c',
      evidence: { tag: 'The same on this leg', html: `On the practice leg: ${KT(TRIP.tas)} − the wind = ${KT(TRIP.gs, 'GS')}; ${TRIP.cruiseNm} NM of cruise ÷ ${TRIP.gs} × ${TRIP.gph} GPH = ${GAL(TRIP.cruiseGal)}, plus taxi and climb.` },
      src: [S.akts(35, 66), S.phak(12)],
      tool: { ladder: LADDER_ALL },
      scene: ROUTE_SCENE },

    { kind: 'checkride', name: 'Checkride corner',
      ask: 'The examiner: “How much fuel will this leg take, and how did you work it out?”',
      model: [
        `From the cruise table for 6,500 ft at 2,500 RPM: ${KT(TRIP.tas)} and ${GPH(TRIP.gph)}. With the forecast wind, the groundspeed is about ${KT(TRIP.gs, 'GS')}.`,
        `The climb table gives the climb from 1,450 to 6,500 ft: about ${MIN(C1.min)}, ${GAL(C1.gal)} and ${NM(C1.nm, 1)} in still air.`,
        `The rest, ${NM(TRIP.cruiseNm, 1)} at ${TRIP.gs} kt, is about ${MIN(TRIP.cruiseMin)} and ${GAL(TRIP.cruiseGal)}.`,
        `With ${GAL(TRIP.taxi)} for start, taxi and runup, the leg takes about ${GAL(TRIP.total.gal)}, and I add the reserve on top.`,
        'I used the groundspeed, not the true airspeed, for the time, because into a headwind the leg takes longer and burns more.',
      ],
      acs: 'PA.I.D.K3a Calculating time, true airspeed and groundspeed; PA.I.D.K3c Fuel requirements',
      src: [S.phak(12), S3.sec5(), S.acs('PA.I.D.K3')],
      tool: { ladder: LADDER_ALL },
      scene: ROUTE_SCENE },
    { kind: 'end', name: 'Done', tool: { ladder: LADDER_ALL } },
  ],
};
export { MIN, GAL, GPH, TRIP_PROBLEM };
