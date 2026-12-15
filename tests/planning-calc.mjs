// Unit tests for the flight planning module's calculation and grading engines (walkaround/src/plan/).
// node tests/planning-calc.mjs        (no browser, a second or two)
// Every number checked here comes from an FAA worked example or an FAA table, with its page, not from this code's own
// arithmetic. The last block runs the same FAA checks against deliberately broken copies of the engine (a flipped
// sign, variation applied the wrong way, ...) and requires every broken copy to fail at least one FAA check.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from '../walkaround/src/plan/calc.js';
import { gradeChain, within, num } from '../walkaround/src/plan/grade.js';
import { wbSpec } from '../walkaround/src/plan/wbspec.js';
import { expectedFor, navResult, wbResult, routeGeo, altitudeChecks, navLegs, fuelPlan, paFactor, daChart, metarBasics, goNoGo, weatherFacts, airportFacts, perfCase } from '../walkaround/src/plan/expect.js';
import { readChart, follow } from '../walkaround/src/plan/perfcharts.js';
import * as WX from '../walkaround/src/plan/wxdecode.js';
import { weatherSpec, airportSpec } from '../walkaround/src/plan/wxspec.js';
import { routeSpec, navlogSpec, fuelSpec } from '../walkaround/src/plan/navspec.js';
import { solve, status, changes, toLoad, copyL, emptyL, rulesBroken } from '../walkaround/src/plan/fixit.js';
import { flightPlanFacts, flightPlanSpec, fpEntries, hhmmToMin, hhmm, flyHeading, replay, diversionFacts, diversionSpec, speedPoints } from '../walkaround/src/plan/flyspec.js';
import { makeCap, fixLoads, loadWorks, logLine } from '../walkaround/src/plan/capgen.js';
import { capSpecs, gradeCap, capAnswers, fixedScenario } from '../walkaround/src/plan/capspec.js';
// extra.js (the capstone pages) reads the browser's storage when it loads: give node a stand-in
globalThis.addEventListener ??= () => {}; globalThis.localStorage ??= { getItem: () => null, setItem: () => {} }; globalThis.document ??= { addEventListener: () => {}, querySelector: () => null };
const { default: DATA } = await import('../walkaround/src/plan/data.js');
const { examQuestions } = await import('../walkaround/src/plan/extra.js');

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const J = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const AC = J('planning/data/aircraft/akts-sample.json'), TOL = J('planning/data/tolerances.json');
const res = [];
const ok = (c, m, d) => res.push((c ? 'ok   ' : 'FAIL ') + m + (!c && d != null ? `  (${d})` : ''));
const near = (a, b, e) => Math.abs(a - b) <= e;
const angNear = (a, b, e) => Math.abs(C.angDiff(a, b)) <= e;

// ------------------------------------------------------------------------------------------------ the FAA checks
// faa(E) runs every FAA worked example through an engine E and returns the failures (empty for a correct engine).
function faa(E, all = null) {
  const f = [], chk = (c, m, d) => { if (!c) f.push(m + (d != null ? ` (${d})` : '')); if (all) all.push([!!c, m, d]); };
  // PHAK 16-15/16-16: TC 090, wind 045 at 40 kt, TAS 120 -> WCA 14 left, TH 076, GS 88; 220 NM / 88 kt = 2.5 h; 8 GPH -> 20 gal
  let w = E.windTriangle({ tc: 90, tas: 120, wd: 45, ws: 40 });
  chk(w && near(w.wca, -14, 0.5), 'PHAK 16-16: WCA 14° left', w && w.wca.toFixed(2));
  chk(w && angNear(w.th, 76, 0.5), 'PHAK 16-16: TH 076°', w && w.th.toFixed(1));
  chk(w && near(w.gs, 88, 0.5), 'PHAK 16-15: GS 88 kt', w && w.gs.toFixed(1));
  chk(near(E.hours(220, 88), 2.5, 0.001), 'PHAK 16-16: 220 NM at 88 kt = 2.5 h', E.hours(220, 88));
  chk(near(E.fuelGal(2.5, 8), 20, 0.01), 'PHAK 16-16: 2.5 h at 8 GPH = 20 gal');
  // PHAK 16-20/16-21 (Chickasha to Guthrie): TC 031, TAS 115, wind 360 at 10; WCA 3° left, TH 028, 7°E -> MH 021,
  // deviation +2 -> CH 023; GS 106; 53 NM, 30 min + 5 min climb = 35 min; 8 GPH -> 4.7 gal
  const ch = E.headingChain({ tc: 31, tas: 115, wd: 360, ws: 10, variation: '7E', deviation: 2 });
  chk(ch && near(ch.wca, -3, 0.5), 'PHAK 16-20: WCA 3° left', ch && ch.wca.toFixed(2));
  chk(ch && angNear(ch.th, 28, 0.5), 'PHAK 16-20: TH 028°', ch && ch.th.toFixed(1));
  chk(ch && angNear(ch.mh, 21, 0.5), 'PHAK 16-20: MH 021° (7°E subtracted)', ch && ch.mh.toFixed(1));
  chk(ch && angNear(ch.ch, 23, 0.5), 'PHAK 16-20: CH 023° (deviation +2)', ch && ch.ch.toFixed(1));
  chk(ch && near(ch.gs, 106, 0.5), 'PHAK 16-20: GS 106 kt', ch && ch.gs.toFixed(1));
  chk(angNear(E.magneticHeading(28, '7E'), 21, 0.01), 'PHAK 16-20: 028° true with 7°E = 021° magnetic');
  chk(angNear(E.compassHeading(21, 2), 23, 0.01), 'PHAK 16-20: 021° + 2 = 023° compass');
  const lg = E.leg({ distNM: 53, gs: 106, gph: 8, extraMin: 5 });
  chk(near(lg.cruiseMin, 30, 0.01) && near(lg.timeMin, 35, 0.01), 'PHAK 16-21: 53 NM at 106 kt = 30 min, 35 with the climb', lg.timeMin);
  chk(near(lg.fuelGal, 4.7, 0.05), 'PHAK 16-21: 35 min at 8 GPH = 4.7 gal', lg.fuelGal.toFixed(2));
  // PHAK 16-11 and 16-12: basic calculations
  chk(near(E.hours(210, 140), 1.5, 1e-9), 'PHAK 16-11: 210 NM at 140 kt = 1.5 h');
  chk(near(E.distance(120, 1.75), 210, 1e-9), 'PHAK 16-11: 1:45 at 120 kt = 210 NM');
  chk(near(E.groundspeed(270, 3), 90, 1e-9), 'PHAK 16-11: 270 NM in 3 h = 90 kt');
  chk(near(E.ktToMph(20), 23, 1e-9), 'PHAK 16-11: 20 kt = 23 mph');
  chk(near(E.fuelGal(E.hours(400, 100), 5), 20, 1e-9), 'PHAK 16-12: 400 NM at 100 kt, 5 GPH = 20 gal');
  // PHAK 11-3 (Figure 11-3 table): sea level, altimeter 29.7 -> pressure altitude 205 ft (formula gives 220: within 20)
  chk(near(E.pressureAltitude(0, 29.7), 205, TOL.altitudePressure.tol), 'PHAK 11-3: sea level, 29.70 -> PA about 205 ft', E.pressureAltitude(0, 29.7).toFixed(0));
  // PHAK 11-20, Sample Problem 1: elevation 5,883, altimeter 30.10 -> PA 5,718 (table -165); OAT 70 °F -> DA about 7,700
  const pa = E.pressureAltitude(5883, 30.1);
  chk(near(pa, 5718, TOL.altitudePressure.tol), 'PHAK 11-20: PA 5,718 ft', pa.toFixed(0));
  const da = E.densityAltitude(pa, E.fToC(70));
  chk(near(da, 7700, TOL.altitudeDensity.tol), 'PHAK 11-20: DA about 7,700 ft (formula approximation)', da.toFixed(0));
  chk(da > pa, 'PHAK 11-20: a hot day makes DA higher than PA');
  // PHAK 11-2 / 4-3: the standard atmosphere, 15 °C at sea level, 2 °C less per 1,000 ft
  chk(near(E.isaTempC(0), 15, 1e-9) && near(E.isaTempC(5000), 5, 1e-9), 'PHAK 11-2: ISA 15 °C at sea level, 5 °C at 5,000 ft');
  // PHAK 11-25/11-26, Sample Problem 10: runway 17, wind 140 at 25 -> headwind 22, crosswind 13 (from the left)
  const wc = E.windComponents({ runway: '17', wd: 140, ws: 25 });
  chk(near(wc.headwind, 22, TOL.wind.tol), 'PHAK 11-26: headwind 22 kt', wc.headwind.toFixed(1));
  chk(near(wc.crossAbs, 13, TOL.wind.tol), 'PHAK 11-26: crosswind 13 kt', wc.crossAbs.toFixed(1));
  chk(wc.from === 'left', 'PHAK 11-26: wind from 140 on runway 17 comes from the left', wc.from);
  // PHAK 10-7: the computational method, 3,320 lb, 281,430 lb-in, CG 84.8
  const t = E.loadTotals([{ weight: 2100, arm: 78.3 }, { weight: 340, arm: 85 }, { weight: 350, arm: 121 }, { weight: 450, arm: 75 }, { weight: 80, arm: 150 }]);
  chk(near(t.weight, 3320, 0.01), 'PHAK 10-7: total weight 3,320 lb', t.weight);
  chk(near(t.moment, 281430, 0.5), 'PHAK 10-7: total moment 281,430 lb-in', t.moment);
  chk(near(t.cg, 84.8, 0.05), 'PHAK 10-7: CG 84.8 in', t.cg.toFixed(2));
  chk(t.cg >= 78 && t.cg <= 86 && t.weight <= 3400, 'PHAK 10-7: within 78 to 86 in and under 3,400 lb');
  // PHAK 10-2: 6 lb per gallon; thirty gallons may weigh more than one passenger
  chk(E.galToLb(30) === 180, 'PHAK 10-2: 30 gal of avgas = 180 lb');
  // FAA sample question 14 (PAR, 2021) on testing supplement Figures 32/33: front 425, rear 300, mains 44 gal ->
  // 3,004 lb, over 2,950; draining 9 gal gives 2,950 lb with the CG inside 82.1 to 84.7; draining 12 gal is more
  // than needed; moving 12 gal to the aux tanks leaves the weight at 3,004
  const q = (mainGal, auxGal = 0) => E.loadTotals([{ weight: AC.empty.weight, moment: AC.empty.moment }, { weight: 425, arm: 85 }, { weight: 300, arm: 121 }, { weight: E.galToLb(mainGal), arm: 75 }, { weight: E.galToLb(auxGal), arm: 94 }]);
  const q0 = q(44), q9 = q(35), qT = q(32, 12), e9 = E.checkEnvelope(AC.envelope, q9.weight, q9.cg);
  chk(q0.weight === 3004 && !E.checkEnvelope(AC.envelope, q0.weight, q0.cg).ok, 'FAA Q14: as loaded 3,004 lb, out of limits', q0.weight);
  chk(q9.weight === 2950 && e9.ok, 'FAA Q14: drain 9 gal -> 2,950 lb, in limits', `${q9.weight} lb, CG ${q9.cg.toFixed(2)}, ${e9.fwd.toFixed(2)}-${e9.aft.toFixed(2)}`);
  chk(near(e9.fwd, 82.1, 0.001) && near(e9.aft, 84.7, 0.001), 'Fig 32: limits at 2,950 lb are 82.1 to 84.7');
  chk(!E.checkEnvelope(AC.envelope, qT.weight, qT.cg).ok, 'FAA Q14: moving 12 gal to the aux tanks leaves it over weight');
  // Figure 32 printed limits and Figure 33's moment table (every row, within the table's rounding of 0.5 x 100 lb-in)
  const L2475 = E.cgLimits(AC.envelope, 2475), L2000 = E.cgLimits(AC.envelope, 2000), L2525 = E.cgLimits(AC.envelope, 2525);
  chk(near(L2475.fwd, 77.0, 1e-9) && near(L2475.aft, 85.7, 1e-9) && near(L2000.fwd, 77.0, 1e-9), 'Fig 32: 77.0 to 85.7 at 2,475 lb or less');
  chk(near(L2525.fwd, 77.5, 0.05) && near(L2525.aft, 85.7, 1e-9), 'Fig 32: 77.5 to 85.7 at 2,525 lb', L2525.fwd.toFixed(3));
  let worst = 0; for (const [wt, lo, hi] of AC.tables.momentLimits) { const L = E.cgLimits(AC.envelope, wt); worst = Math.max(worst, Math.abs((L.fwd * wt) / 100 - lo), Math.abs((L.aft * wt) / 100 - hi)); }
  chk(AC.tables.momentLimits.length === 86 && worst <= 0.5 + 1e-6, 'Fig 33: all 86 moment-limit rows within rounding', worst.toFixed(3));
  // Figure 32's own item tables against weight x arm (the table rounds to whole moment/100)
  let tw = 0; for (const [wt, m] of AC.tables.front) tw = Math.max(tw, Math.abs(E.moment(wt, 85) / 100 - m)); for (const [wt, m] of AC.tables.rear) tw = Math.max(tw, Math.abs(E.moment(wt, 121) / 100 - m));
  for (const [g, wt, m] of AC.tables.fuelMain) tw = Math.max(tw, Math.abs(E.moment(E.galToLb(g), 75) / 100 - m), Math.abs(E.galToLb(g) - wt)); for (const [g, wt, m] of AC.tables.fuelAux) tw = Math.max(tw, Math.abs(E.moment(E.galToLb(g), 94) / 100 - m), Math.abs(E.galToLb(g) - wt));
  chk(tw <= 0.5 + 1e-9, 'Fig 32: seat and fuel tables = weight x arm to the table’s rounding', tw.toFixed(2));
  chk(near(AC.empty.moment / AC.empty.weight, 77.12, 0.01), 'Fig 32: empty CG 155,400 / 2,015 = 77.12 in');
  // Figure 35, cruise at 65% power: rows read exactly
  const c4 = E.cruisePerf(AC.cruise.rows, 4000, 0), c6 = E.cruisePerf(AC.cruise.rows, 6000, 20), c12 = E.cruisePerf(AC.cruise.rows, 12000, -20);
  chk(near(c4.tas, 156, 1e-9) && near(c4.gph, 11.5, 1e-9), 'Fig 35: 4,000 ft standard day, 156 kt, 11.5 GPH');
  chk(near(c6.tas, 161, 1e-9), 'Fig 35: 6,000 ft ISA +20, 161 kt');
  chk(near(c12.tas, 162, 1e-9) && near(c12.gph, 11.5, 1e-9), 'Fig 35: 12,000 ft ISA -20, 162 kt, 11.5 GPH');
  chk(near(E.cruisePerf(AC.cruise.rows, 5000, 0).tas, 157, 1e-9), 'Fig 35: halfway between 4,000 and 6,000 ft = 157 kt');
  // 14 CFR 91.159: the PHAK 16-20 example cruises at 5,500 ft on a magnetic course of 0-179°
  chk(E.vfrCruise({ mc: 31, altMSL: 5500 }).ok && !E.vfrCruise({ mc: 31, altMSL: 4500 }).ok, '91.159: magnetic course 031 -> odd thousands + 500 (5,500 yes, 4,500 no)');
  chk(E.vfrCruise({ mc: 343, altMSL: 4500 }).ok && !E.vfrCruise({ mc: 343, altMSL: 5500 }).ok, '91.159: magnetic course 343 -> even thousands + 500');
  chk(E.vfrCruise({ mc: 179, altMSL: 3500 }).ok && E.vfrCruise({ mc: 180, altMSL: 4500 }).ok && !E.vfrCruise({ mc: 180, altMSL: 3500 }).ok, '91.159: 179° odd, 180° even');
  chk(!E.vfrCruise({ mc: 90, altMSL: 5000 }).ok, '91.159: a round thousand is never a VFR cruising altitude');
  chk(!E.vfrCruise({ mc: 90, altMSL: 4500, agl: 2800 }).applies, '91.159: does not apply at 3,000 ft above the surface or less');
  // 14 CFR 91.151: 30 minutes by day, 45 minutes at night, at normal cruising speed
  chk(E.reserveMinutes(false) === 30 && E.reserveMinutes(true) === 45, '91.151: reserve 30 min day, 45 min night');
  chk(near(E.reserveGal(8, false), 4, 1e-9) && near(E.reserveGal(8, true), 6, 1e-9), '91.151: at 8 GPH, 4 gal by day, 6 gal at night');
  return f;
}

// ------------------------------------------------------------------------------------------------ the real engine
const all = []; faa(C, all);
for (const [c, m, d] of all) ok(c, m, d);

// small things the FAA checks don't reach
ok(C.variation('3E') === 3 && C.variation('7W') === -7 && C.variation('6°E') === 6, 'variation: 3E -> +3, 7W -> -7');
ok(C.magneticHeading(100, '7W') === 107 && C.magneticHeading(100, '7E') === 93, 'east is least, west is best: 100° true -> 093° with 7°E, 107° with 7°W');
ok(C.hdg3(0) === '360' && C.hdg3(5.4) === '005' && C.hdg3(359.6) === '360', 'headings written 001 to 360');
ok(C.windTriangle({ tc: 90, tas: 50, wd: 0, ws: 60 }) === null, 'a crosswind stronger than the airspeed has no solution');
ok(near(C.windComponents({ runway: '36', wd: 180, ws: 10 }).headwind, -10, 1e-9), 'a wind straight from behind is a 10 kt tailwind (headwind -10)');
ok(C.windComponents({ runway: '36', wd: 30, ws: 10 }).from === 'right', 'wind from 030 on runway 36 comes from the right');
ok(near(C.afterBurn({ weight: 2844, moment: 233375 }, 4, 75).weight, 2820, 1e-9) && near(C.afterBurn({ weight: 2844, moment: 233375 }, 4, 75).moment, 231575, 1e-9), 'burning 4 gal from arm 75 takes 24 lb and 1,800 lb-in');
const cdx = C.courseDistance({ lat: 0, lon: 0 }, { lat: 1, lon: 0 });
ok(near(cdx.tc, 0, 1e-9) && near(cdx.nm, 60, 1e-6), 'one degree of latitude north is 60 NM on course 000');
ok(C.dm("N41°45.81'") > 41.76 && C.dm("W96°10.68'") < -96.17, "lat/lon text N41°45.81' W96°10.68' reads as signed degrees");
const cf = C.fuelCheck({ tripGal: 40, gph: 10, night: true, usableGal: 46 });
ok(!cf.legal && near(cf.reserveGal, 7.5, 1e-9), '91.151 at night: 6 gal left at 10 GPH is short of the 7.5 gal reserve');

// ------------------------------------------------------------------------------------------------ the practice scenario
const SC = J('planning/data/scenarios/practice-tqe-sux.json');
const CH = J('planning/data/charts/perf-akts.json'), VFR = J('planning/data/vfrmins.json');
const ex = expectedFor(SC, AC, CH), stored = { ...SC.expected }; delete stored.note;
ok(JSON.stringify(ex) === JSON.stringify(stored), 'practice scenario: stored expected answers = the engine’s');
ok(SC.expected.nav.cruiseAltOk && near(SC.expected.nav.mc, 343.6, 0.1), 'practice: magnetic course 344 (3°E), 4,500 ft suits it (91.159 even + 500)');
ok(SC.expected.wb.takeoff.ok && SC.expected.wb.landing.ok && SC.expected.wb.takeoff.weight === 2844, 'practice: 2,844 lb at takeoff, in limits at takeoff and landing');
const over = wbResult(AC, { ...SC.load, fuel: { mainGal: 44, auxGal: 19 } }, 4);
ok(!over.takeoff.ok && over.takeoff.reasons.includes('over') && near(over.takeoff.weight, 2958, 1e-9), 'practice what-if: topping off the aux tanks too -> 2,958 lb, 8 lb over');

// ------------------------------------------------------------------------------------------------ build stage 2: route, navlog, fuel
// the chart: lat/lon <-> chart pixels through the scenario's fit to Figure 78's printed graticule
const G0 = SC.chart.georef;
let rt = 0; for (const a of Object.values(SC.airports)) { const q = C.toChart(G0, a.lat, a.lon), b = C.fromChart(G0, q.x, q.y); rt = Math.max(rt, Math.abs(b.lat - a.lat) * 60, Math.abs(b.lon - a.lon) * 60 * Math.cos(a.lat * Math.PI / 180)); }
ok(rt < 0.001, 'chart: lat/lon -> chart pixels -> lat/lon comes back within 0.001 NM', rt.toExponential(2));
for (const a of Object.values(SC.airports)) { const q = C.toChart(G0, a.lat, a.lon); if (Math.hypot(q.x - a.chart.x, q.y - a.chart.y) > 25) ok(false, `chart: ${a.id} sits where the chart draws it`, `${q.x.toFixed(0)},${q.y.toFixed(0)} vs ${a.chart.x},${a.chart.y}`); }
ok(true, 'chart: every airport’s lat/lon lands within 25 px (0.7 NM) of where Figure 78 draws it');
// along and across a course: 1 NM east of a northbound line is +1 NM (right), 30 NM along
const ac1 = C.alongCross({ lat: 42, lon: -96 }, { lat: 43, lon: -96 }, { lat: 42.5, lon: -96 + 1 / (60 * Math.cos(42.5 * Math.PI / 180)) });
ok(near(ac1.along, 30, 0.05) && near(ac1.cross, 1, 0.01), 'along/across: a point 1 NM east of a northbound course is 30 NM along and +1 NM (right)', `${ac1.along.toFixed(3)} / ${ac1.cross.toFixed(3)}`);
const ac2 = C.alongCross({ lat: 42, lon: -96 }, { lat: 43, lon: -96 }, { lat: 42.5, lon: -96 - 1 / (60 * Math.cos(42.5 * Math.PI / 180)) });
ok(near(ac2.cross, -1, 0.01), 'along/across: 1 NM west of it is −1 NM (left)', ac2.cross.toFixed(3));
ok(near(C.screenAngle({ x: 0, y: 0 }, { x: 0, y: -10 }), 0, 1e-9) && near(C.screenAngle({ x: 0, y: 0 }, { x: 10, y: 0 }), 90, 1e-9), 'chart angle: up the page is 0°, right is 90°');
// the practice route on Figure 78
const RG = routeGeo(SC);
ok(near(RG.legs.reduce((s2, l) => s2 + l.distNM, 0), RG.distNM, 1e-9) && RG.legs.every((l) => l.distNM > 0), 'route: the legs add up to the whole course, each forward of the last');
ok(near(RG.tc, SC.expected.nav.tc, 0.05) && near(RG.distNM, SC.expected.nav.distNM, 0.05), 'route: the route geometry agrees with Stage 1’s course and distance');
ok(RG.airspace[0].fromNM === 0 && near(RG.airspace[RG.airspace.length - 1].toNM, RG.distNM, 1e-9) && RG.airspace.every((a, i) => i === 0 || near(a.fromNM, RG.airspace[i - 1].toNM, 1e-9)), 'route: the airspace parts cover the course end to end without gaps');
ok(RG.candidates.filter((c) => c.good).map((c) => c.id).join() === SC.expected.route.goodCheckpoints.join(), 'route: the good checkpoints are the stored ones');
// cruise altitude checks on this route (MC 343.6: even thousands + 500 above 3,000 ft AGL)
const AL = Object.fromEntries(altitudeChecks(SC).map((a) => [a.alt, a]));
ok(AL[4500].ok && AL[6500].ok && !AL[5500].ok && !AL[7500].ok, 'cruise: 4,500 and 6,500 fit a magnetic course of 344°; 5,500 and 7,500 break 91.159');
ok(AL[3500].ok && !AL[3500].rule.applies, 'cruise: 3,500 ft is at most 3,000 ft above the marked ground, so 91.159 does not apply');
ok(AL[3500].inClassD && !AL[4500].inClassD, 'cruise: 3,500 ft is inside Sioux Gateway’s Class D (to 3,600), 4,500 ft above it');
ok(SC.expected.route.altitudesOk.join() === '3500,4500,6500,8500', 'cruise: the acceptable altitudes are 3,500, 4,500, 6,500 and 8,500');
const ccW = C.cruiseChecks({ mc: 200, altMSL: 4500, groundMin: 1000, groundMax: 1200, mefMax: 2400, obstacleMax: 1600 }), ccE = C.cruiseChecks({ mc: 20, altMSL: 4500, groundMin: 1000, groundMax: 1200, mefMax: 2400, obstacleMax: 1600 });
ok(ccW.ok && !ccE.ok && ccE.rule.applies, 'cruise: 4,500 ft suits a westerly course, not an easterly one (3,500 ft above the ground)');
ok(C.cruiseChecks({ mc: 200, altMSL: 2500, groundMin: 1000, groundMax: 1200, mefMax: 2400, obstacleMax: 1600 }).ok && !C.cruiseChecks({ mc: 200, altMSL: 2300, groundMin: 1000, groundMax: 1200, mefMax: 2400, obstacleMax: 1600 }).ok, 'cruise: 100 ft above the highest MEF passes the terrain check, 100 ft below it fails');
// the navigation log and the fuel plan
const NL = navLegs(SC, AC);
ok(near(NL.flightGal, SC.expected.fuel.flightGal, 0.05) && near(NL.totalMin, SC.expected.nav.timeMin, 0.15), 'navlog: leg by leg it gives Stage 1’s flight fuel (4.0 gal) and time', `${NL.flightGal.toFixed(2)} gal, ${NL.totalMin.toFixed(2)} min`);
ok(NL.rows.every((r) => near(r.timeMin, (r.distNM / NL.gs) * 60, 1e-9) && near(r.fuelGal, (r.timeMin / 60) * NL.n.gph, 1e-9)), 'navlog: each leg is distance ÷ groundspeed × 60 minutes and minutes ÷ 60 × GPH gallons (PHAK 16-12)');
const FP = fuelPlan(SC, AC);
ok(near(FP.leftGal, 39.0, 0.05) && FP.legal && !FP.stop && near(FP.requiredGal, 10.8, 0.05), 'fuel: full tanks leave 39.0 gal at landing; 10.8 gal required (taxi 1 + flight 4.0 + reserve 5.75); legal, no stop', `${FP.leftGal.toFixed(2)} left, ${FP.requiredGal.toFixed(2)} required`);
ok(fuelPlan(SC, AC, { onboardGal: FP.requiredGal }).legal && !fuelPlan(SC, AC, { onboardGal: 10.8, extraHeadwind: 5 }).legal, 'fuel: exactly the fuel required is legal; 5 kt more headwind with 10.8 gal is not (91.151 counts the wind)');
ok(near(fuelPlan(SC, AC, { extraHeadwind: 20 }).L.gs, NL.gs - 20, 1e-9), 'fuel what-if: a headwind straight down the course slows the groundspeed by the same knots');
ok(near(fuelPlan(SC, AC, { personalReserveMin: 60 }).personalGal, 11.5, 1e-9) && fuelPlan(SC, AC, { personalReserveMin: 60 }).personal, 'fuel: a 60-minute personal reserve is 11.5 gal at 11.5 GPH, met with full tanks');
// grading with carry-forward: the route, the log and the fuel plan
const RS = routeSpec(SC), tr = {}; for (const f of RS.fields) tr[f.id] = f.compute(tr);
let g2 = gradeChain(RS, { ...Object.fromEntries(Object.entries(tr).map(([k, v]) => [k, String(Math.round(v * 10) / 10)])), tc: String(Math.round(C.norm360(tr.tc + 180))) }, TOL);
ok(g2.results.find((r) => r.id === 'tc').cause?.id === 'recip' && g2.score.right === g2.score.total - 1, 'grading Step 4: the reciprocal course is named, the distances still count');
g2 = gradeChain(RS, { d_SUX: String(Math.round(C.nmToSm(tr.d_SUX))) }, TOL);
ok(g2.results.find((r) => r.id === 'd_SUX').cause?.id === 'sm', 'grading Step 4: a distance read on the statute-mile scale is named');
const NS = navlogSpec(SC, AC), tn = {}; for (const f of NS.fields) tn[f.id] = f.compute(tn);
const en = Object.fromEntries(Object.entries(tn).map(([k, v]) => [k, String(Math.round(v * 10) / 10)]));
let g3 = gradeChain(NS, en, TOL);
ok(g3.score.right === g3.score.total, 'grading Step 5: the engine’s own log scores every cell', `${g3.score.right}/${g3.score.total}`);
g3 = gradeChain(NS, { ...en, wca: String(-tn.wca), th: String(tn.tc - tn.wca), mh: String(tn.tc - tn.wca - 3), ch: String(tn.tc - tn.wca - 3) }, TOL);
const w3 = g3.results.filter((r) => !r.ok).map((r) => r.id), c3 = g3.results.filter((r) => r.carried).map((r) => r.id);
ok(w3.join() === 'wca' && ['th', 'mh', 'ch'].every((k) => c3.includes(k)), 'grading Step 5: a flipped WCA is the one mistake; the headings from it carry forward', `wrong ${w3} carried ${c3}`);
g3 = gradeChain(NS, { ...en, mh: String(Math.round(tn.th + 3)) }, TOL);
ok(['east-add', 'var-twice'].includes(g3.results.find((r) => r.id === 'mh').cause?.id), 'grading Step 5: adding east variation is named (east is least)', g3.results.find((r) => r.id === 'mh').cause?.id);
const FS = fuelSpec(SC, AC), tf = {}; for (const f of FS.fields) tf[f.id] = f.compute(tf);
let g4 = gradeChain(FS, { flight: '5.0', reserve: '8.6', required: '14.6', met: 'yes', stop: 'no' }, TOL, { navGal: 5 });
const r4 = Object.fromEntries(g4.results.map((r) => [r.id, r]));
ok(r4.flight.ok && r4.flight.carried && !r4.reserve.ok && r4.reserve.cause.id === 'night' && r4.required.ok && r4.required.carried, 'grading Step 8: the student’s own navlog total carries forward; a 45-minute reserve is named as the night rule');
g4 = gradeChain(FS, { flight: String(tf.flight), reserve: String(tf.reserve), required: String(tf.required - 1), met: 'yes', stop: 'no' }, TOL);
ok(g4.results.find((r) => r.id === 'required').cause?.id === 'notaxi', 'grading Step 8: leaving out the taxi fuel is named');
ok(tf.met === 'yes' && tf.stop === 'no', 'grading Step 8: with full tanks the reserve is met and no fuel stop is needed');

// ------------------------------------------------------------------------------------------------ the grading engine
ok(within('093', 91.5, 2, true).ok && within('001', 359.5, 2, true).ok && !within('004', 0.5, 2, true).ok, 'headings compare around 360');
ok(num('2,844') === 2844 && num('') === null && Number.isNaN(num('abc')), 'numbers typed with commas read; a blank is blank');
const load = { ...SC.load, burnGal: SC.expected.wb.burnGal };
const spec = wbSpec(AC, load), E = SC.expected.wb;
const perfect = { w_fuelMain: 264, m_front: 27200, m_rear: 21175, m_baggage: 9800, m_fuelMain: 19800, w_total: 2844, m_total: 233375, cg: 82.06, ok_takeoff: 'yes', burn_lb: 24, w_land: 2820, m_land: 231575, cg_land: 82.12, ok_landing: 'yes' };
let g = gradeChain(spec, perfect, TOL, {});
ok(g.score.right === g.score.total && g.score.total === 14, `W&B worksheet: every right answer is right (${g.score.right}/${g.score.total})`);
// one early slip: the front seats moment with the rear arm (320 x 121 = 38,720) -> flagged with its cause; the totals and
// CG worked correctly from that slip count as right (carried forward)
const slip = { ...perfect, m_front: 38720 }; slip.m_total = 233375 - 27200 + 38720; slip.cg = slip.m_total / 2844; slip.m_land = slip.m_total - 1800; slip.cg_land = slip.m_land / 2820;
slip.ok_takeoff = C.checkEnvelope(AC.envelope, 2844, slip.cg).ok ? 'yes' : 'no'; slip.ok_landing = C.checkEnvelope(AC.envelope, 2820, slip.cg_land).ok ? 'yes' : 'no';
g = gradeChain(spec, slip, TOL, {});
const R = Object.fromEntries(g.results.map((r) => [r.id, r]));
ok(!R.m_front.ok && R.m_front.cause.id === 'arm-rear', 'W&B: the front moment with the rear arm is flagged "used the arm of the rear seats"', R.m_front.cause && R.m_front.cause.id);
ok(R.m_total.ok && R.m_total.carried && R.cg.ok && R.cg.carried && R.m_land.ok && R.cg_land.carried, 'W&B carry-forward: total moment, CG and landing numbers from the slip count as right, marked carried');
ok(R.ok_takeoff.ok, 'W&B carry-forward: the in-limits answer from the student’s own CG counts', `${slip.ok_takeoff}`);
ok(g.firstMistake && g.firstMistake.id === 'm_front' && g.score.right === 13, 'W&B: exactly one mistake, the first one', `${g.score.right}/${g.score.total}`);
ok(R.m_front.expected === 27200 && R.m_front.entered === 38720 && R.m_front.lesson === 'wb-learn-moment', 'W&B: a wrong answer returns expected, entered and the lesson');
// named causes
const cause = (entries, id) => { const r = gradeChain(spec, { ...perfect, ...entries }, TOL, {}).results.find((x) => x.id === id); return r.ok ? 'ok' : r.cause.id; };
ok(cause({ w_fuelMain: 44 }, 'w_fuelMain') === 'gal-as-lb', 'cause: fuel written in gallons');
ok(cause({ m_front: 272 }, 'm_front') === 'index', 'cause: moment written as moment/100');
ok(cause({ m_rear: 121 }, 'm_rear') === 'arm-as-moment', 'cause: the arm written as the moment');
ok(cause({ w_total: 2844 - 2015 }, 'w_total') === 'left-out-empty', 'cause: total weight without the empty weight');
ok(cause({ cg: 2844 / 233375 }, 'cg') === 'upside-down', 'cause: weight divided by moment');
ok(cause({ ok_takeoff: 'no' }, 'ok_takeoff') === 'other', 'a wrong in-limits answer is flagged');
ok(cause({ w_land: 2868 }, 'w_land') === 'added', 'cause: burned fuel added instead of subtracted');
ok(cause({ m_land: 233375 }, 'm_land') === 'same-moment', 'cause: landing moment left at the takeoff moment');
ok(cause({ cg_land: 233375 / 2820 }, 'cg_land') === 'takeoff-moment', 'cause: takeoff moment over landing weight');
ok(cause({ m_front: 27200 + 90 }, 'm_front') === 'ok' && cause({ cg: 82.06 + 0.19 }, 'cg') === 'ok' && cause({ cg: 82.06 + 0.25 }, 'cg') !== 'ok', 'tolerances: moment ±100, CG ±0.2 from planning/data/tolerances.json');
const blank = gradeChain(spec, {}, TOL, {});
ok(blank.score.right === 0 && blank.results.every((r) => r.blank && r.cause.id === 'blank'), 'a blank worksheet: nothing right, every field says no answer yet');
ok(TOL.heading.tol === 2 && TOL.distance.tol === 1 && TOL.time.tol === 1 && TOL.fuel.tol === 0.5 && TOL.weight.tol === 5 && TOL.cg.tol === 0.2, 'tolerances file holds the brief’s starting values');

// ------------------------------------------------------------------------------------------------ Step 7: loading and Fix it
{
  const ms = SC.mission, def = { people: ms.people.map((p) => ({ ...p, role: p.seat === 'pilot' ? 'pilot' : undefined })), bags: ms.bags, burnGal: SC.fixIt.burnGal, minMainGal: SC.fixIt.minMainGal };
  const planned = { seat: { you: 'pilot', maya: 'front', sam: 'rearL' }, bag: { duffel: 'baggage', carryon: 'baggage', backpack: 'baggage' }, fuel: { mainGal: 44, auxGal: 0 } };
  const st = status(AC, def, planned);
  ok(st.ok && st.takeoff.weight === 2844 && Math.abs(st.takeoff.cg - 233375 / 2844) < 1e-9 && st.landing.weight === 2820, 'the planned loading through the page model: 2,844 lb, CG 82.06 in, landing 2,820 lb, in limits');
  ok(JSON.stringify(toLoad(def, planned).seats) === JSON.stringify({ pilot: { who: 'you', weight: 180 }, front: { who: 'maya', weight: 140 }, rearL: { who: 'sam', weight: 175 } }), 'the page model gives the worksheet the same seats as the scenario');
  const swap = copyL(planned); swap.seat.maya = 'rearL'; swap.seat.sam = 'front';
  ok(changes(def, planned, swap).length === 2, 'a seat swap counts as two changes (two people moved)');
  const two = copyL(planned); two.seat.sam = 'front';
  ok(rulesBroken(def, two).some((r) => r.id === 'two'), 'two people in one seat is a broken rule');
  const pil = copyL(planned); pil.seat.you = 'front'; pil.seat.maya = 'pilot';
  ok(rulesBroken(def, pil).some((r) => r.id === 'pilot-seat') && rulesBroken(def, pil).some((r) => r.id === 'pax-pilot'), 'the pilot flies from the left seat; a passenger may not sit there');
  const low = copyL(planned); low.fuel.mainGal = 10;
  ok(rulesBroken(def, low).some((r) => r.id === 'fuel-min'), `less than this trip's ${SC.fixIt.minMainGal} gal in the mains is a broken rule`);
  ok(status(AC, def, emptyL(def)).takeoff.weight === AC.empty.weight, 'nothing aboard: the empty airplane');
  for (const c of SC.fixIt.challenges) {
    const d = { ...c, burnGal: SC.fixIt.burnGal, minMainGal: c.minMainGal === undefined ? SC.fixIt.minMainGal : c.minMainGal }, s0 = status(AC, d, c.start), sol = solve(AC, d, c.start);
    ok(!s0.inLimits && sol.par === c.par && sol.ways.length > 0, `Fix it ${c.id}: out of limits at the start, par ${c.par}, ${sol.ways.length} ways`, `par ${sol.par}`);
    // every way the solver offers really works, and changes exactly par items
    const works = sol.ways.every((w) => { const L = copyL(c.start); for (const it of w.items) { if (it.kind === 'person') L.seat[it.id] = it.to; else if (it.kind === 'bag') L.bag[it.id] = it.to; else L.fuel[it.id] = it.range ? it.range[1] : it.to; } return status(AC, d, L).ok && changes(d, c.start, L).length === c.par; });
    ok(works, `Fix it ${c.id}: every way offered works with ${c.par} change(s)`);
  }
  const q14 = SC.fixIt.challenges.find((c) => c.id === 'fx-q14'), d14 = { ...q14, burnGal: SC.fixIt.burnGal, minMainGal: null };
  const s14 = status(AC, d14, q14.start);
  ok(s14.takeoff.weight === 3004 && Math.abs(s14.takeoff.cg - 247625 / 3004) < 1e-9, 'FAA question 14 as loaded: 3,004 lb, CG 82.43 in (Figures 32 and 33)');
  const L9 = copyL(q14.start); L9.fuel.mainGal = 35; const s9 = status(AC, d14, L9);
  ok(s9.takeoff.weight === 2950 && s9.takeoff.ok && near(s9.takeoff.cg, 82.57, 0.005) && near(s9.takeoff.fwd, 82.1, 1e-9) && near(s9.takeoff.aft, 84.7, 1e-9), 'drain 9 gal: 2,950 lb, CG 82.57 in, limits 82.1 to 84.7 in');
}

// ------------------------------------------------------------------------------------------------ build stage 3: performance charts
// the testing supplement's own worked examples, read through the digitized curves
{
  const m40 = CH.fig40.m || CH.fig40, m37 = CH.fig37.m || CH.fig37, e40 = m40.example, e37 = m37.example;
  const r40 = readChart(m40, e40);
  ok(r40.ok && near(r40.groundRoll, 1375, 25) && near(r40.total, 2300, 25), `AKTS Figure 40 example (15 °C, 5,650 ft, 2,950 lb, 9 kt head): ground roll 1,375, total 2,300 within 25 ft`, `${r40.groundRoll?.toFixed(0)} / ${r40.total?.toFixed(0)}`);
  const r37 = readChart(m37, e37);
  ok(r37.ok && near(r37.groundRoll, 1080, 75) && near(r37.total, 1700, 75), `AKTS Figure 37 example (25 °C, 3,965 ft, 2,814 lb, 9 kt head): within the ±75 ft grading tolerance of 1,080 / 1,700`, `${r37.groundRoll?.toFixed(0)} / ${r37.total?.toFixed(0)}`);
  const w2 = follow(m37.weight, m37.maxW, e37.weight, 1298), w3 = follow(m37.head, 0, e37.wind, w2.d), w4 = follow(m37.obst, 0, m37.obstacle, w3.d);
  ok(near(w3.d, 1080, 20) && near(w4.d, 1700, 20), 'AKTS Figure 37: from the point where the FAA\'s own example line leaves the temperature section (1,298 ft, measured), the curves give 1,080 / 1,700 within 20 ft', `${w3.d.toFixed(0)} / ${w4.d.toFixed(0)}`);
  const tail = readChart(m40, { ...e40, wind: -e40.wind });
  ok(tail.ok && tail.total > r40.total + 300, 'Figure 40: the same 9 knots as a tailwind makes the distance much longer, not shorter', `${tail.total?.toFixed(0)}`);
  const f8 = CH.fig8, pa = 5883 + paFactor(f8.table, 30.10), daC = daChart(f8, C.fToC(70), pa);
  ok(near(daC, 7700, 200), 'PHAK 11-4 sample problem 1 (5,883 ft, 30.10, 70 °F) on Figure 8: about 7,700 ft density altitude', daC.toFixed(0));
  const f36 = C.windComponents({ rwyHdg: 360, wd: 30, ws: 40 });
  ok(near(f36.headwind, 35, 0.6) && near(f36.crosswind, 20, 0.6), 'AKTS Figure 36 example: 40 kt at 30° -> 35 kt headwind, 20 kt crosswind', `${f36.headwind.toFixed(1)} / ${f36.crosswind.toFixed(1)}`);
  const P = SC.expected.performance;
  ok(P.takeoff.enough && P.landing.enough && P.takeoff.total < P.takeoff.lengthFt && near(P.takeoff.margin, P.takeoff.lengthFt - P.takeoff.total, 1), `practice: takeoff ${P.takeoff.total} ft of runway 33's ${P.takeoff.lengthFt}; landing ${P.landing.total} ft of runway 31's ${P.landing.lengthFt}`);
}
// ------------------------------------------------------------------------------------------------ build stage 3: weather
{
  const fb = (g, ft) => WX.fbGroup(g, ft);
  let v = fb('731960', 39000); ok(v && v.dir === 230 && v.kt === 119 && v.tempC === -60, 'PHAK 13-12: "731960" is 230° at 119 kt, -60 °C', JSON.stringify(v));
  v = fb('7799', 30000); ok(v && v.dir === 270 && v.kt === 199, 'PHAK 13-12: "7799" is 270° at 199 kt or more', JSON.stringify(v));
  v = fb('9900', 3000); ok(v && v.lv, 'PHAK 13-12: "9900" is light and variable', JSON.stringify(v));
  v = fb('3116+12', 6000); ok(v && v.dir === 310 && v.kt === 16 && v.tempC === 12, '"3116+12" at 6,000 ft: 310° true, 16 kt, +12 °C', JSON.stringify(v));
  v = fb('3010', 3000); ok(v && v.dir === 300 && v.kt === 10 && v.tempC == null, '"3010" at 3,000 ft: no temperature (none forecast within 2,500 ft of the station, PHAK 13-12)', JSON.stringify(v));
  const ia = WX.interpolateAloft(SC.weather.windsAloft.levels, 4500);
  ok(Math.round(ia.dir) === 305 && Math.round(ia.kt) === 13 && Math.round(ia.tempC) === 15, 'practice: 4,500 ft halfway between 3,000 and 6,000 -> 305° at 13 kt, +15 °C (6,000 ft temperature + 2 °C per 1,000 ft; rule of thumb, VERIFY in the data)', JSON.stringify(ia));
  const i75 = WX.interpolateAloft(SC.weather.windsAloft.levels, 7500);
  ok(Math.round(i75.dir) === 310 && Math.round(i75.kt) === 18 && Math.round(i75.tempC) === 9, 'practice: 7,500 ft halfway between 6,000 and 9,000 -> 310° at 18 kt, +9 °C', JSON.stringify(i75));
  // AIM 7-1-7 flight categories (ceiling and visibility)
  const cat = WX.category;
  ok(cat(null, 10) === 'VFR' && cat(3100, 6) === 'VFR' && cat(3000, 10) === 'MVFR' && cat(5000, 5) === 'MVFR' && cat(999, 10) === 'IFR' && cat(5000, 2.5) === 'IFR' && cat(499, 10) === 'LIFR' && cat(null, 0.75) === 'LIFR', 'AIM 7-1-7: VFR above 3,000 and 5; MVFR 1,000 to 3,000 or 3 to 5; IFR 500 to below 1,000 or 1 to below 3; LIFR below 500 or below 1');
  // METAR, TAF, PIREP, NOTAM decoding (AIM 7-1-28, 7-1-18, 5-1-3 formats)
  const mv = WX.metarValues('METAR KSUX 161352Z 31010KT 10SM FEW050 22/11 A3003 RMK AO2'), mb = metarBasics('METAR KSUX 161352Z 31010KT 10SM FEW050 22/11 A3003 RMK AO2');
  ok(mv.wind.dir === 310 && mv.wind.kt === 10 && mv.visSM === 10 && mv.ceilingFt == null && mb.temp === 22 && near(mb.altimeter, 30.03, 1e-9), 'METAR: 31010KT 10SM FEW050 22/11 A3003 -> 310°/10 kt, 10 SM, no ceiling (FEW), 22 °C, 30.03', JSON.stringify(mv));
  const bkn = WX.metarValues('METAR KXYZ 161352Z 24015G25KT 3SM BR SCT008 BKN015 OVC030 18/16 A2990');
  ok(bkn.ceilingFt === 1500 && bkn.visSM === 3 && bkn.wind.gust === 25, 'AIM 7-1-14: the ceiling is the lowest BKN or OVC layer (BKN015 -> 1,500 ft), not SCT008', JSON.stringify(bkn));
  ok(WX.decodeMetar('METAR KSUX 161352Z 31010KT 10SM FEW050 22/11 A3003 RMK AO2', { elev: 1098 }).every((g) => g.x && g.k !== 'unknown'), 'METAR: every group of the practice METAR has an explanation');
  const tf = WX.tafAt(SC.weather.tafs[0].raw, '2200Z');
  ok(tf && tf.wind.dir === 310 && tf.wind.kt === 12 && tf.wind.gust === 18, 'TAF: at 2200Z the FM161800 group is in force (310° at 12 kt, gusts 18)', JSON.stringify(tf));
  const t15 = WX.tafAt(SC.weather.tafs[0].raw, '1451Z');
  ok(t15 && t15.wind.dir === 300 && t15.wind.kt === 8, 'TAF: at 1451Z the first forecast is in force (300° at 8 kt)', JSON.stringify(t15));
  const pr = WX.decodePirep(SC.weather.pireps[0].raw);
  ok(pr.some((g) => /magnetic/i.test(g.x)) && pr.some((g) => /light/i.test(g.x)), 'PIREP: /WV reads as magnetic (AIM 7-1-18) and /TB LGT as light turbulence');
  const nt = WX.decodeNotam('!BNA BNA RWY 18/36 CLSD 1806161300-1806162200');
  ok(nt.length === 6 && nt[2].t === 'RWY' && /closed/i.test(nt[4].x) && /16 June 2018 at 1300Z/.test(nt[5].x), 'AIM 5-1-3: "!BNA BNA RWY 18/36 CLSD start-end" decodes to file, location, keyword, runway, closed and times', nt.map((g) => g.t).join(' | '));
  ok(WX.notamActive('!SUX SUX RWY 13/31 CLSD 1806161300-1806162200', '1806161451') === true && WX.notamActive('!SUX SUX RWY 13/31 CLSD 1806161300-1806162200', '1806162201') === false, 'NOTAM times: in effect at 1451Z, over at 2201Z');
  // go/no-go: the legal minimums and the student's personal minimums
  ok(goNoGo(SC, null, VFR).go, 'practice go/no-go: with no personal minimums, the legal ones decide: go');
  ok(goNoGo(SC, { ceilingFt: 3000, visSM: 5, windKt: 15 }, VFR).go, 'practice go/no-go: personal minimums 3,000 ft, 5 SM, 15 kt: go');
  const ng = goNoGo(SC, { ceilingFt: 3000, visSM: 10, windKt: 8 }, VFR);
  ok(!ng.go && ng.fails.includes('vis') && ng.fails.includes('wind'), 'practice go/no-go: personal minimums 10 SM and 8 kt: no-go (the TAF says P6SM and the SUX wind is 10 kt)', JSON.stringify(ng.fails));
  const wf = weatherFacts(SC, VFR);
  ok(wf.cruiseMins.vis === 3 && wf.cruiseMins.below === 500 && wf.cruiseMins.above === 1000 && wf.cruiseMins.horizFt === 2000, '91.155: cruise at 4,500 ft MSL in Class E below 10,000 ft: 3 SM, 500 below, 1,000 above, 2,000 horizontal');
  ok(!wf.airmet.onTrip && wf.airmet.onReturn, 'practice: the turbulence G-AIRMET reaches the route only for the flight home');
  // the weather check's grading: the wind aloft with the variation applied (true vs magnetic) is caught by name
  const ws = weatherSpec(SC, VFR, null), gW = gradeChain(ws, { adir: 302, akt: 13 }, TOL, { entries: {} });
  ok(gW.results.find((r) => r.id === 'adir').ok, 'weather check: 302° is within the 5° tolerance of 305°');
  const gM = gradeChain(ws, { adir: 290, akt: 13 }, TOL, { entries: {} }), rM = gM.results.find((r) => r.id === 'adir');
  ok(!rM.ok, 'weather check: 290° is wrong', JSON.stringify(rM.cause));
}
// ------------------------------------------------------------------------------------------------ build stage 3: airports
{
  const A = airportFacts(SC, AC, CH), G = A.gotcha;
  ok(G.runway === '35' && near(G.hw, 4.8, 0.05) && near(G.xw, 6.4, 0.05) && G.xFrom === 'left', 'practice gotcha: runway 35 with the TAF wind 300° true (297° magnetic) at 8 kt: 4.8 kt headwind, 6.4 kt crosswind from the left');
  ok(near(G.total, 1626, 1) && near(G.margin, 6600 - G.total, 1e-6) && G.enough, `practice gotcha: about ${Math.round(G.total)} ft over 50 ft on runway 35's 6,600 ft`);
  const sp = airportSpec(SC, AC, CH);
  const en = { gotcha: 'sux-rwy', react: 'rwy', nhw: 4.8, nxw: 6.4, ntot: 1626, nmar: 4974, nok: 'yes', tfr: 'no', ...Object.fromEntries(SC.freqCard.map((f) => ['f-' + f.id, f.mhz])) };
  const g1 = gradeChain(sp, en, TOL, { entries: en });
  ok(g1.score.right === g1.score.total, `airport check: a correct sheet scores ${g1.score.total} of ${g1.score.total}`, `${g1.score.right}`);
  const g2 = gradeChain(sp, { ...en, nhw: 7.8, 'f-sux-twr': '121.9', gotcha: 'sux-ils' }, TOL, { entries: en });
  const why = (id) => g2.results.find((r) => r.id === id)?.cause?.id;
  ok(why('nhw') === 'old' && why('f-sux-twr') === 'mix-sux-gnd' && why('gotcha') === 'sux-ils', 'airport check: the old runway\'s headwind, the ground frequency in the tower box and the wrong NOTAM are each caught by name', `${why('nhw')} ${why('f-sux-twr')} ${why('gotcha')}`);
  const g3 = gradeChain(sp, { ...en, ntot: 1700, nmar: 4900 }, TOL, { entries: { ...en, ntot: 1700, nmar: 4900 } });
  ok(g3.results.find((r) => r.id === 'nmar').ok, 'airport check: a margin worked from the student\'s own landing distance counts as right (carry-forward)');
}
// a broken decoder must fail the FAA examples
{
  const fbNo100 = (s) => { const m = String(s).match(/^(\d{2})(\d{2})/); return { dir: +m[1] * 10, kt: +m[2] }; };
  const v = fbNo100('731960');
  ok(!(v.dir === 230 && v.kt === 119), 'a broken FB decoder (no "subtract 50, add 100") fails the PHAK 731960 example', JSON.stringify(v));
  const catWrong = (c, vis) => (c != null && c <= 3000) || vis <= 5 ? 'MVFR' : 'VFR';
  ok(catWrong(800, 10) !== 'IFR', 'a broken category rule (everything below 3,000 ft is MVFR) fails AIM 7-1-7 (800 ft is IFR)');
}

// ------------------------------------------------------------------------------------------------ build stage 4: file and fly
{
  const sc = J('planning/data/scenarios/practice-tqe-sux.json');
  // the airplane flown on the PHAK's own answer (TH 076 at 120 kt in a wind from 045 at 40) tracks the course, 090, at 88 kt
  const fh = flyHeading({ th: 76, tas: 120, wd: 45, ws: 40 });
  ok(angNear(fh.track, 90, 0.6) && near(fh.gs, 88, 0.6), 'PHAK 16-15/16-16: holding TH 076° at 120 kt in 045/40 tracks 090° at 88 kt', `${fh.track.toFixed(1)}° ${fh.gs.toFixed(1)} kt`);
  const broken = ({ th, tas, wd, ws }) => { const r = Math.PI / 180, vx = tas * Math.sin(th * r) + ws * Math.sin(wd * r), vy = tas * Math.cos(th * r) + ws * Math.cos(wd * r); return { track: C.norm360(Math.atan2(vx, vy) / r), gs: Math.hypot(vx, vy) }; };
  const fb = broken({ th: 76, tas: 120, wd: 45, ws: 40 });
  ok(!(angNear(fb.track, 90, 0.6) && near(fb.gs, 88, 0.6)), 'a broken replay (wind blowing toward where it comes from) fails the same PHAK check', `${fb.track.toFixed(1)}° ${fb.gs.toFixed(1)} kt`);
  // the flight plan form (AIM Appendix 4): N + four digits of TAS, A + three digits of altitude, HHMM times
  const f = flightPlanFacts(sc, AC), n = navLegs(sc, AC);
  ok(/^N0\d{3}$/.test(f.speedText) && f.level === 'A' + String(sc.cruise.altitude / 100).padStart(3, '0'), `form Item 15: ${f.speedText} ${f.level} (AIM Appendix 4 formats)`);
  ok(near(f.eetMin, n.totalMin, 1e-9) && f.eet === hhmm(n.totalMin), `form Item 16: EET ${f.eet} is the nav log's total time with the climb (${n.totalMin.toFixed(1)} min)`);
  ok(near(f.endMin, ((sc.load.fuel.mainGal + sc.load.fuel.auxGal) / f.gph) * 60, 1e-9) && f.wake === 'L', `form Item 19: endurance ${f.endurance} = usable fuel ÷ fuel flow; wake category L (max 2,950 lb)`);
  ok(hhmmToMin('0021') === 21 && hhmmToMin('1:05') === 65 && hhmmToMin('21') === 21 && Number.isNaN(hhmmToMin('abc')), 'HHMM boxes read 0021, 1:05 and 21 as minutes, and refuse words');
  const fe = fpEntries({ speed: 'N0158', pob: 'P/002', level: 'vfr', dep: 'tqe', eet: '0030' });
  ok(fe.speed === '158' && fe.pob === '2' && fe.level === '__vfr' && fe.dep === 'KTQE' && fe.eet === '30', 'form entries are normalised (N0158 -> 158, P/002 -> 2, TQE -> KTQE, VFR flagged)', JSON.stringify(fe));
  const fs1 = flightPlanSpec(sc, AC), g1 = gradeChain(fs1, fpEntries({ rules: 'V', wake: 'L', dep: 'KTQE', depTime: f.depTime, speed: String(f.speed), level: f.level, route: 'DCT', dest: f.dest, eet: hhmm(f.eetMin - n.climbMin), altn: f.altn, endurance: f.endurance, pob: String(f.pob - 1) }), TOL, {});
  const bad = g1.results.filter((r) => !r.ok).map((r) => r.id + ':' + (r.cause?.id || '-'));
  ok(bad.join() === 'eet:noclimb,pob:pax', 'form grading names the two planted mistakes (EET without the climb, pilot left out of persons on board)', bad.join());
  // replay: the right heading arrives on course and on time; a heading 6° off drifts and is caught
  const R0 = replay(sc, AC, {}), R6 = replay(sc, AC, { mh: C.norm360(navResult(sc, AC).mh + 6) });
  ok(R0.ok && R0.pts.every((p) => Math.abs(p.crossErr) < 0.05 && Math.abs(p.dtMin) < 0.05), 'replay: the plan’s own heading passes every checkpoint on the line and on time');
  ok(!R6.ok && R6.pts.at(-1).crossErr > 1, `replay: a heading 6° right of the plan ends ${R6.pts.at(-1).crossErr.toFixed(1)} NM right of the course`);
  // the diversion: heading, time and fuel from the same wind triangle
  for (const c of sc.diversion.candidates) {
    const d = diversionFacts(sc, AC, c.id), w = C.windTriangle({ tc: d.tc, tas: d.tas, wd: sc.cruise.wind.dir, ws: sc.cruise.wind.kt });
    ok(angNear(d.mh, C.magneticHeading(w.th, sc.route.variation), 1e-6) && near(d.min, (d.distNM / w.gs) * 60, 1e-6) && near(d.gal, (d.min / 60) * d.gph, 1e-9), `diversion to ${c.id}: MH ${d.mh.toFixed(0)}°, ${d.distNM.toFixed(1)} NM, ${d.min.toFixed(1)} min from the wind triangle`);
    const ds = gradeChain(diversionSpec(sc, AC, c.id), { dmh: String(Math.round(d.tc)), ddist: String(d.distNM), dmin: String(d.min), dgal: String(d.gal) }, TOL, {});
    const r = ds.results.find((x) => x.id === 'dmh');
    const big = Math.abs(C.angDiff(d.tc, d.mh)) > TOL.divHeading.tol;
    ok(big ? !r.ok && r.cause?.id === 'true' : r.ok, `diversion to ${c.id}: the true course typed as the heading (${Math.abs(C.angDiff(d.tc, d.mh)).toFixed(1)}° off) is ${big ? 'wrong and explained' : `inside the in-flight ±${TOL.divHeading.tol}°`}`);
  }
  ok(speedPoints(120) === 2 && speedPoints(240) === 1 && speedPoints(400) === 0, 'diversion speed points: full by 3 min, half by 5 min');
}

// ------------------------------------------------------------------------------------------------ build stage 4: the capstones
{
  const CAPS = J('planning/data/capstones.json'), prac = J('planning/data/scenarios/practice-tqe-sux.json'), charts = J('planning/data/charts/perf-akts.json'), vfr = J('planning/data/vfrmins.json');
  const base = { ac: AC, file: prac.file, charts: CAPS.charts }, SEEDS = Array.from({ length: 30 }, (_, i) => 1009 + i * 104729);
  const hh = (m) => String(Math.floor(Math.round(m) / 60)).padStart(2, '0') + String(Math.round(m) % 60).padStart(2, '0');
  const asTyped = (ans) => Object.fromEntries(Object.entries(ans).map(([t, a]) => [t, Object.fromEntries(Object.entries(a).map(([k, v]) => [k, typeof v === 'number' ? (t === 'file' && (k === 'eet' || k === 'endurance') ? hh(v) : String(Math.round(v * 100) / 100)) : v]))]));
  Object.assign(DATA, { aircraft: AC });
  for (const def of CAPS.caps) {
    const tag = `capstone ${def.n}`;
    ok(JSON.stringify(makeCap(def, 4242, base)) === JSON.stringify(makeCap(def, 4242, base)), `${tag}: the same seed gives the same flight`);
    let full = 0, gotchaOne = 0, loadOk = 0, story = 0, fixOnly = 0, daHigh = 0, rwyOk = 0, resOk = 0, nightOk = 0, slip = 0, slipCaught = 0, varCaught = 0;
    const winds = new Set(), temps = new Set(), weights = new Set(), kinds = new Set();
    for (const seed of SEEDS) {
      const sc = makeCap(def, seed, base), sp = capSpecs(sc, AC, charts, vfr), ans = capAnswers(sp, TOL), g = gradeCap(sp, asTyped(ans), TOL);
      if (g.right === g.total) full++;
      winds.add(sc.cruise.wind.dir + '/' + sc.cruise.wind.kt); temps.add(sc.weather.metars[0]); weights.add(sc.mission.people.map((p) => p.weight).join()); kinds.add(sc.gotcha.kind);
      if (sc.notams.filter((x) => x.gotcha).length === 1 && sc.notams.length >= 2) gotchaOne++;
      if (!/\{p\d\}/.test(sc.mission.purpose)) story++;
      const fx = fixedScenario(sc), lw = loadWorks(fx, AC, fx.load);
      if (lw.ok) loadOk++;
      if (def.wbFix) { const L = fixLoads(sc), works = Object.entries(L).filter(([, l]) => loadWorks(sc, AC, l).ok).map(([k]) => k); if (works.join() === 'aux' && !loadWorks(sc, AC, sc.load).ok) fixOnly++; }
      if (def.id === 'cap-4') { const P = expectedForPerf(sc); if (P.da > 9000) daHigh++; if (P.tot < P.avail) rwyOk++; }
      const resGal = ans.fuel?.reserve, nr = navResult(sc, AC);
      if (resGal != null && near(resGal, (nr.gph * (def.night ? 45 : 30)) / 60, 0.01)) resOk++;
      if (def.night && sc.mission.night && sp.wx.fields.some((x) => x.id === 'gnight')) nightOk++;
      // a planted slip: magnetic heading with east variation added, not subtracted; the grader must catch it and say why
      const en = asTyped(ans), v = C.variation(sc.route.variation);
      if (en.nav) { en.nav.mh = String(Math.round(C.norm360(ans.nav.th + v))); if (Math.abs(2 * v) > 2.5) { slip++; const r = gradeCap(sp, en, TOL).tasks.nav.results.find((x) => x.id === 'mh'); if (!r.ok) slipCaught++; if (r.cause && /variation|east/i.test(r.cause.text)) varCaught++; } }
    }
    const S = SEEDS.length;
    ok(full === S, `${tag}: on ${S} sets of new numbers, the engine's own answers grade 100% every time`, `${full}/${S}`);
    ok(winds.size > S / 3 && temps.size > S / 3 && weights.size > S / 3, `${tag}: the winds, reports and weights change with the numbers (${winds.size}, ${temps.size}, ${weights.size} different of ${S})`);
    ok(gotchaOne === S, `${tag}: every flight has exactly one NOTAM that changes the plan, among others that don't`, `${gotchaOne}/${S}`);
    ok(def.gotchas.length < 2 || kinds.size === def.gotchas.length, `${tag}: the NOTAM gotcha changes too (${[...kinds].join(', ')})`);
    ok(story === S, `${tag}: no name is left as a placeholder in the story`);
    ok(loadOk === S, `${tag}: the loading the plan grades is inside the envelope with the legal reserve`, `${loadOk}/${S}`);
    if (def.wbFix) ok(fixOnly === S, `${tag}: the airplane starts over its limits and only one fix works (drain the auxiliary tanks)`, `${fixOnly}/${S}`);
    if (def.id === 'cap-4') ok(daHigh === S && rwyOk === S, `${tag}: Telluride's density altitude is above 9,000 ft and the takeoff still fits the runway, every time`, `${daHigh}, ${rwyOk}`);
    if (def.tasks.includes('fuel')) ok(resOk === S, `${tag}: the reserve is ${def.night ? 45 : 30} minutes at cruise (14 CFR 91.151, ${def.night ? 'night' : 'day'})`, `${resOk}/${S}`);
    if (def.night) ok(nightOk === S, `${tag}: the night flight asks the night questions`);
    if (slip) ok(slipCaught === slip && varCaught === slip, `${tag}: east variation added instead of subtracted is marked wrong and explained (${slipCaught}/${slip})`);
  }
  function expectedForPerf(sc) {
    const sp = capSpecs(sc, AC, charts, vfr), a = capAnswers(sp, TOL).perf, rw = sc.airports[sc.performance.takeoff.airport || sc.route.from].runways[0];
    return { da: a.da, tot: a.ttot ?? a.tot, avail: rw.length };
  }
  // the examiner's questions: four choices each, one right, in an order that changes with the numbers
  const sc2 = makeCap(CAPS.caps.find((c) => c.id === CAPS.checkride.cap), 77, base), sp2 = capSpecs(sc2, AC, charts, vfr);
  const qa = examQuestions(sc2, sp2, {}, 1), qb = examQuestions(sc2, sp2, {}, 2);
  ok(qa.length === 8 && qa.every((q) => q.choices.length === 4 && q.choices.filter((c) => c.id === q.answer).length === 1 && /^PA\.[IVX]+\.[A-Z]\.(K|R|S)\d+[a-z]?$/.test(q.acs)), 'checkride: 8 examiner questions, each with 4 choices, one right, and an ACS code');
  ok(qa.map((q) => q.choices[0].id).join('') !== 'aaaaaaaa' && qa.map((q) => q.choices.map((c) => c.id).join('')).join() !== qb.map((q) => q.choices.map((c) => c.id).join('')).join(), 'checkride: the right answer is not always first, and the order changes with the seed');
  const qown = examQuestions(sc2, sp2, { nav: { wca: '-7.56' }, route: { mc: '356.35' } }, 1);
  ok(/-7\.6°|−7\.6°|-8°/.test(qown[0].q) && /356°/.test(qown[1].q), 'checkride: the questions quote the student’s own numbers, rounded', qown[0].q.slice(0, 70) + ' / ' + qown[1].q.slice(0, 70));
  const ll = logLine(sc2, AC);
  ok(ll.date === sc2.mission.date && ll.route === 'KTQE–KLRJ' && ll.distNM > 50 && /^Day, weather (VFR|MVFR) at departure; wind/.test(ll.conditions), `logbook line: ${ll.date} · ${ll.route} · ${ll.distNM} NM · ${ll.conditions}`);
}

// ------------------------------------------------------------------------------------------------ broken engines must fail
const N = C.norm360;
const mutants = {
  'wind correction angle applied the wrong way (TH = TC - WCA)': { windTriangle: (o) => { const w = C.windTriangle(o); return w && { ...w, th: N(o.tc - w.wca) }; }, headingChain: (o) => { const h = C.headingChain(o); if (!h) return h; const th = N(h.tc - h.wca), mh = N(th - h.variation); return { ...h, th, mh, ch: N(mh + h.deviation) }; } },
  'WCA sign flipped (asin of WS sin(TC - WD))': { windTriangle: (o) => { const w = C.windTriangle({ ...o, wd: 2 * o.tc - o.wd }); return w; }, headingChain: (o) => C.headingChain({ ...o, wd: 2 * o.tc - o.wd }) },
  'variation applied the wrong way (MH = TH + E)': { magneticHeading: (th, v) => N(th + C.variation(v)), headingChain: (o) => { const h = C.headingChain(o); if (!h) return h; const mh = N(h.th + h.variation); return { ...h, mh, ch: N(mh + h.deviation) }; } },
  'deviation subtracted': { compassHeading: (mh, d) => N(mh - d), headingChain: (o) => { const h = C.headingChain(o); return h && { ...h, ch: N(h.mh - h.deviation) }; } },
  'groundspeed with the wind term added': { windTriangle: (o) => { const w = C.windTriangle(o); if (!w) return w; const rel = ((o.wd - o.tc) * Math.PI) / 180; return { ...w, gs: o.tas * Math.cos((w.wca * Math.PI) / 180) + o.ws * Math.cos(rel) }; }, headingChain: (o) => { const h = C.headingChain(o); if (!h) return h; const rel = ((o.wd - o.tc) * Math.PI) / 180; return { ...h, gs: o.tas * Math.cos((h.wca * Math.PI) / 180) + o.ws * Math.cos(rel) }; } },
  'pressure altitude sign flipped': { pressureAltitude: (e, a) => e - (29.92 - a) * 1000 },
  'density altitude sign flipped': { densityAltitude: (pa, oat) => pa - 120 * (oat - C.isaTempC(pa)) },
  'ISA lapse rate sign flipped': { isaTempC: (pa) => 15 + (2 * pa) / 1000, densityAltitude: (pa, oat) => pa + 120 * (oat - (15 + (2 * pa) / 1000)) },
  'crosswind side flipped': { windComponents: (o) => { const w = C.windComponents(o); return { ...w, crosswind: -w.crosswind, from: w.from === 'left' ? 'right' : w.from === 'right' ? 'left' : w.from }; } },
  'CG = weight / moment': { loadTotals: (items) => { const t = C.loadTotals(items); return { ...t, cg: t.weight / t.moment }; } },
  'fuel at 7 lb per gallon': { galToLb: (g) => g * 7 },
  'cruising altitude rule reversed (east even, west odd)': { vfrCruise: (o) => C.vfrCruise({ ...o, mc: N(o.mc + 180) }) },
  'night reserve 30 minutes': { reserveMinutes: () => 30, reserveGal: (gph) => gph / 2 },
  'CG limits from the wrong end of the line': { cgLimits: (env, w) => { const L = C.cgLimits(env, w); return { fwd: L.aft, aft: L.fwd }; }, checkEnvelope: (env, w, cg) => { const L = C.cgLimits(env, w), ok = w <= env.maxWeight && cg >= L.aft && cg <= L.fwd; return { ok, reasons: ok ? [] : ['x'], fwd: L.aft, aft: L.fwd, maxWeight: env.maxWeight }; } },
};
for (const [name, over] of Object.entries(mutants)) { const f = faa({ ...C, ...over }); ok(f.length > 0, `a broken engine fails the FAA checks: ${name}`, f.length ? `${f.length} checks fail` : 'NOT CAUGHT'); }

const fail = res.filter((r) => r.startsWith('FAIL')).length;
console.log(res.join('\n')); console.log(`\n${res.length - fail} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
