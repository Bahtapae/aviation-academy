// Expected answers for a scenario, worked out by the calculation engine from the scenario's own inputs. The scenario
// file stores these numbers (so a reader sees them), walkaround/check-plan.mjs recomputes them here and fails if the
// file and the engine disagree, and later stages use the same code to regenerate answers for randomized retries.
import * as C from './calc.js';
import { readChart } from './perfcharts.js';
import { metarValues, tafAt, interpolateAloft, category } from './wxdecode.js';

/** one loading -> rows of the worksheet: [{ id, name, weight, arm, moment }] (empty first; unused stations left out) */
export function wbRows(ac, load) {
  const S = ac.stations, rows = [{ id: 'empty', name: 'Empty weight (oil included)', weight: ac.empty.weight, arm: ac.empty.moment / ac.empty.weight, moment: ac.empty.moment, given: true }];
  const seat = (ids) => ids.reduce((s, k) => s + (load.seats?.[k]?.weight || 0), 0);
  const front = seat(S.front.seats), rear = seat(S.rear.seats), bag = (load.bags || []).filter((b) => b.at === 'baggage').reduce((s, b) => s + b.weight, 0);
  const add = (id, name, w, arm, extra = {}) => { if (w > 0 || extra.keep) rows.push({ id, name, weight: w, arm, moment: w * arm, ...extra }); };
  add('front', S.front.name, front, S.front.arm, { keep: true });
  add('rear', S.rear.name, rear, S.rear.arm);
  add('baggage', S.baggage.name, bag, S.baggage.arm);
  add('fuelMain', S.fuelMain.name, C.galToLb(load.fuel?.mainGal || 0, ac.lbPerGal), S.fuelMain.arm, { gal: load.fuel?.mainGal || 0, fuel: true });
  add('fuelAux', S.fuelAux.name, C.galToLb(load.fuel?.auxGal || 0, ac.lbPerGal), S.fuelAux.arm, { gal: load.fuel?.auxGal || 0, fuel: true });
  return rows;
}

/** takeoff and landing weight, moment, CG and limits for a loading, burning burnGal from the main tanks */
export function wbResult(ac, load, burnGal) {
  const rows = wbRows(ac, load), to = C.loadTotals(rows), toChk = C.checkEnvelope(ac.envelope, to.weight, to.cg);
  const ld = C.afterBurn(to, burnGal, ac.stations.fuelMain.arm, ac.lbPerGal), ldChk = C.checkEnvelope(ac.envelope, ld.weight, ld.cg);
  return { rows, takeoff: { ...to, ...toChk }, landing: { ...ld, ...ldChk }, burnGal };
}

/** the cruise: winds and temperature at the cruise altitude, TAS and fuel flow from the table, heading chain, time, fuel */
export function navResult(sc, ac) {
  const ap = sc.airports, from = ap[sc.route.from], to = ap[sc.route.to];
  const cd = C.courseDistance(from, to), cr = sc.cruise;
  const pa = C.pressureAltitude(cr.altitude, cr.altimeter), isaDev = cr.tempC - C.isaTempC(pa);
  const perf = C.cruisePerf(ac.cruise.rows, pa, isaDev), tas = perf.tas;
  const chain = C.headingChain({ tc: cd.tc, tas, wd: cr.wind.dir, ws: cr.wind.kt, variation: sc.route.variation, deviation: sc.route.deviation || 0 });
  const mc = C.toMagnetic(cd.tc, sc.route.variation), alt = C.vfrCruise({ mc, altMSL: cr.altitude });
  const fp = sc.fuelPlan, l = C.leg({ distNM: cd.nm, gs: chain.gs, gph: perf.gph, extraMin: fp.climbMin }), flightGal = l.fuelGal;
  const tripGal = flightGal + fp.taxiGal, chk = C.fuelCheck({ tripGal: flightGal, gph: perf.gph, night: sc.mission.night, usableGal: (sc.load.fuel.mainGal + sc.load.fuel.auxGal) - fp.taxiGal });
  return { tc: cd.tc, distNM: cd.nm, mc, altOk: alt.ok, pa, isaDev, tas, gph: perf.gph, ...chain, cruiseMin: l.cruiseMin, timeMin: l.timeMin, flightGal, tripGal, reserveGal: chk.reserveGal, requiredGal: tripGal + chk.reserveGal, legalReserve: chk.legal };
}

/** everything a scenario file's "expected" block holds, rounded the way the file stores it */
export function expectedFor(sc, ac, charts) {
  const n = navResult(sc, ac), r1 = (x) => Math.round(x * 10) / 10, r0 = Math.round;
  const burn = r1(n.flightGal), w = wbResult(ac, sc.load, burn);
  return {
    nav: { tc: r1(n.tc), distNM: r1(n.distNM), mc: r1(n.mc), cruiseAltOk: n.altOk, tas: r0(n.tas), gph: n.gph, wca: r1(n.wca), th: r1(n.th), mh: r1(n.mh), ch: r1(n.ch), gs: r0(n.gs), cruiseMin: r1(n.cruiseMin), timeMin: r1(n.timeMin) },
    fuel: { flightGal: burn, tripGal: r1(n.tripGal), reserveGal: r1(n.reserveGal), requiredGal: r1(n.requiredGal), legalReserve: n.legalReserve },
    wb: {
      burnGal: burn,
      rows: Object.fromEntries(w.rows.map((x) => [x.id, { weight: r1(x.weight), moment: r0(x.moment) }])),
      takeoff: { weight: r1(w.takeoff.weight), moment: r0(w.takeoff.moment), cg: Math.round(w.takeoff.cg * 100) / 100, fwd: Math.round(w.takeoff.fwd * 100) / 100, aft: Math.round(w.takeoff.aft * 100) / 100, ok: w.takeoff.ok },
      landing: { weight: r1(w.landing.weight), moment: r0(w.landing.moment), cg: Math.round(w.landing.cg * 100) / 100, fwd: Math.round(w.landing.fwd * 100) / 100, aft: Math.round(w.landing.aft * 100) / 100, ok: w.landing.ok },
    },
    ...(sc.route.terrain ? expectedStage2(sc, ac) : {}),
    ...(charts && sc.performance ? expectedStage3(sc, ac, charts) : {}),
  };
}

// ---------------------------------------------------------------- Stage 2: the route, the navigation log, fuel
/**
 * The route on the chart, all from the scenario's own positions: each checkpoint's distance along the course and to
 * its side, the legs between them, where each airspace begins and ends, the obstacles and MEF quadrangles along the
 * course and the ground heights the chart gives.
 */
export function routeGeo(sc) {
  const ap = sc.airports, A = ap[sc.route.from], B = ap[sc.route.to], g = sc.chart.georef, cd = C.courseDistance(A, B);
  const at = (p) => C.alongCross(A, B, p.lat != null ? p : C.fromChart(g, p.x, p.y));
  const cps = sc.route.checkpoints.map((c) => ({ ...c, ...at(c) }));
  const pts = [{ id: A.id, name: A.name, along: 0, cross: 0 }, ...cps.map((c) => ({ id: c.id, name: c.name, along: c.along, cross: c.cross })), { id: B.id, name: B.name, along: cd.nm, cross: 0 }];
  const legs = pts.slice(1).map((p, i) => ({ from: pts[i].id, to: p.id, fromName: pts[i].name, toName: p.name, distNM: p.along - pts[i].along, cumNM: p.along, cross: p.cross }));
  let prev = 0;
  const airspace = (sc.route.airspace || []).map((s) => { const to = s.toChart ? at(s.toChart).along : cd.nm, r = { ...s, fromNM: prev, toNM: Math.min(cd.nm, to) }; prev = r.toNM; return r; });
  const T = sc.route.terrain || { mefs: [], obstacles: [] };
  const obstacles = T.obstacles.map((o) => ({ ...o, ...at(o.chart), base: o.agl != null ? o.msl - o.agl : null }));
  // where the course crosses each quadrangle's top latitude (a straight-line interpolation between the airports)
  const latAt = (lat) => ((lat - A.lat) / (B.lat - A.lat)) * cd.nm;
  let m0 = 0;
  const mefs = T.mefs.map((m) => { const to = Math.min(cd.nm, Math.max(0, latAt(m.toLat))), r = { ...m, fromNM: m0, toNM: to }; m0 = to; return r; });
  const ground = [{ along: 0, ft: A.elev, what: `${A.name} elevation` }, ...obstacles.filter((o) => o.base != null).map((o) => ({ along: o.along, ft: o.base, what: `under the ${o.msl.toLocaleString('en-US')} ft obstacle (${o.msl.toLocaleString('en-US')} minus ${o.agl})` })), { along: cd.nm, ft: B.elev, what: `${B.name} elevation` }].sort((a, b) => a.along - b.along);
  const candidates = (sc.route.candidates || []).map((c) => ({ ...c, ...at(c.chart) }));
  return { tc: cd.tc, distNM: cd.nm, checkpoints: cps, legs, airspace, obstacles, mefs, ground, candidates };
}

/** the altitudes the cruise picker offers, each checked (14 CFR 91.159, MEF, obstacles, the Class D ceiling) */
export function altitudeChecks(sc, mcIn) {
  const r = routeGeo(sc), mc = mcIn != null ? mcIn : C.toMagnetic(r.tc, sc.route.variation);
  const gMin = Math.min(...r.ground.map((x) => x.ft)), gMax = Math.max(...r.ground.map((x) => x.ft));
  const mefMax = Math.max(...r.mefs.map((m) => m.ft)), obsMax = Math.max(...r.obstacles.map((o) => o.msl));
  const d = r.airspace.find((s) => s.cls === 'D');
  return sc.cruise.options.map((alt) => ({ alt, ...C.cruiseChecks({ mc, altMSL: alt, groundMin: gMin, groundMax: gMax, mefMax, obstacleMax: obsMax, classDCeiling: d?.ceilingMSL }) }));
}

/** the navigation log: one row per leg, at the plan's cruise numbers, plus the climb allowance */
export function navLegs(sc, ac, { extraHeadwind = 0 } = {}) {
  const n = navResult(sc, ac), r = routeGeo(sc), gs = n.gs - extraHeadwind;
  const rows = r.legs.map((l) => { const min = C.minutes(l.distNM, gs); return { ...l, gs, timeMin: min, fuelGal: (min / 60) * n.gph }; });
  const climbMin = sc.fuelPlan.climbMin, climbGal = (climbMin / 60) * n.gph;
  const cruiseMin = rows.reduce((s, x) => s + x.timeMin, 0), cruiseGal = rows.reduce((s, x) => s + x.fuelGal, 0);
  return { n, rows, climbMin, climbGal, gs, totalNM: r.distNM, totalMin: cruiseMin + climbMin, flightGal: cruiseGal + climbGal };
}

/** the fuel plan: taxi, climb, legs, reserve against the fuel on board. onboardGal defaults to the planned loading */
export function fuelPlan(sc, ac, { extraHeadwind = 0, onboardGal, personalReserveMin } = {}) {
  const L = navLegs(sc, ac, { extraHeadwind }), gph = L.n.gph, taxi = sc.fuelPlan.taxiGal;
  const onboard = onboardGal != null ? onboardGal : sc.load.fuel.mainGal + sc.load.fuel.auxGal;
  const chk = C.fuelCheck({ tripGal: L.flightGal, gph, night: sc.mission.night, usableGal: onboard - taxi, personalReserveMin });
  const tripGal = taxi + L.flightGal, requiredGal = tripGal + chk.reserveGal, leftGal = onboard - tripGal;
  return { L, gph, taxi, onboard, tripGal, reserveGal: chk.reserveGal, reserveMin: C.reserveMinutes(sc.mission.night), requiredGal, leftGal, leftMin: (leftGal / gph) * 60, legal: chk.legal, personal: chk.personal, personalGal: chk.personalGal, stop: !chk.legal };
}

/** Stage 2's expected answers, rounded the way the scenario file stores them */
export function expectedStage2(sc, ac) {
  const r = routeGeo(sc), L = navLegs(sc, ac), f = fuelPlan(sc, ac), r1 = (x) => Math.round(x * 10) / 10;
  const alts = altitudeChecks(sc);
  return {
    route: { tc: r1(r.tc), distNM: r1(r.distNM), legs: r.legs.map((l) => ({ to: l.to, distNM: r1(l.distNM), cumNM: r1(l.cumNM) })), goodCheckpoints: r.candidates.filter((c) => c.good).map((c) => c.id), altitudesOk: alts.filter((a) => a.ok).map((a) => a.alt) },
    navlog: { gs: Math.round(L.gs), legs: L.rows.map((x) => ({ to: x.to, timeMin: r1(x.timeMin), fuelGal: r1(x.fuelGal) })), climbMin: L.climbMin, climbGal: r1(L.climbGal), totalNM: r1(L.totalNM), totalMin: r1(L.totalMin), flightGal: r1(L.flightGal) },
    fuelPlan: { taxiGal: f.taxi, flightGal: r1(L.flightGal), tripGal: r1(f.tripGal), reserveMin: f.reserveMin, reserveGal: r1(f.reserveGal), requiredGal: r1(f.requiredGal), onboardGal: f.onboard, leftGal: r1(f.leftGal), legal: f.legal, stop: f.stop },
  };
}

// ---------------------------------------------------------------- Stage 3: performance (Step 6)
/** the few METAR groups performance needs: wind (true), temperature, altimeter. Full decoding lives in wxdecode.js */
export function metarBasics(raw) {
  const w = raw.match(/\b(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?KT\b/), t = raw.match(/\s(M?\d{2})\/(M?\d{2})?\s/), a = raw.match(/\bA(\d{4})\b/);
  const deg = (s) => (s == null ? null : s.startsWith('M') ? -Number(s.slice(1)) : Number(s));
  return { wd: w ? (w[1] === 'VRB' ? null : Number(w[1])) : null, ws: w ? Number(w[2]) : null, gust: w?.[3] ? Number(w[3]) : null, temp: t ? deg(t[1]) : null, dew: t ? deg(t[2]) : null, altimeter: a ? Number(a[1]) / 100 : null };
}
/** the first wind group of a TAF (the forecast that starts the period) */
export const tafFirstWind = (raw) => metarBasics(raw.replace(/^TAF\s+\w+\s+\d{6}Z\s+\d{4}\/\d{4}\s+/, ' '));

/** the altimeter-setting table of Figure 8, interpolated: the pressure altitude conversion factor (ft) */
export function paFactor(table, altimeter) {
  const t = [...table].sort((a, b) => a[0] - b[0]);
  if (altimeter <= t[0][0]) return t[0][1];
  if (altimeter >= t[t.length - 1][0]) return t[t.length - 1][1];
  let k = 0; while (k < t.length - 2 && altimeter > t[k + 1][0]) k++;
  const a = t[k], b = t[k + 1]; return a[1] + ((altimeter - a[0]) / (b[0] - a[0])) * (b[1] - a[1]);
}
/** Figure 8 read like the paper chart: between the two pressure altitude lines, at the temperature */
export function daChart(fig8, oatC, pa) {
  const ls = fig8.lines, at = (l) => l.c[0][1] + ((oatC - l.c[0][0]) / (l.c[1][0] - l.c[0][0])) * (l.c[1][1] - l.c[0][1]);
  let k = 0; while (k < ls.length - 2 && pa > ls[k + 1].pa) k++;
  const a = ls[k], b = ls[k + 1]; return at(a) + ((pa - a.pa) / (b.pa - a.pa)) * (at(b) - at(a));
}

/**
 * Step 6's numbers for one runway: pressure and density altitude, the wind on the runway (METAR wind is true:
 * turned to magnetic with the route's variation before it meets the runway's magnetic heading) and the chart reading.
 */
export function perfCase(sc, ac, charts, which, over = {}) {
  const P = { ...sc.performance[which], ...over }, ap = sc.airports[P.airport], m = charts[which === 'takeoff' ? 'fig40' : 'fig37'];
  const met = metarBasics(sc.weather.metars.find((x) => x.station === P.metar).raw);
  const wx = P.windFrom === 'taf' ? tafFirstWind(sc.weather.tafs.find((x) => x.station === P.taf).raw) : met;
  const v = C.variation(sc.route.variation), wdM = C.norm360(wx.wd - v);
  const pa = C.pressureAltitude(ap.elev, met.altimeter), isa = C.isaTempC(pa), da = C.densityAltitude(pa, met.temp);
  const wc = C.windComponents({ rwyHdg: P.rwyHdg, wd: wdM, ws: wx.ws }), wcTrue = C.windComponents({ rwyHdg: P.rwyHdg, wd: wx.wd, ws: wx.ws });
  const burn = Math.round(navResult(sc, ac).flightGal * 10) / 10, w = P.weightLb ?? wbResult(ac, sc.load, burn)[P.weight].weight;   // weightLb: a set chart weight (capstone 4 reads at the maximum)
  const inp = { oat: met.temp, pa, weight: w, wind: wc.headwind }, rd = readChart(m, inp);
  const fig8 = charts.fig8, paTable = ap.elev + paFactor(fig8.table, met.altimeter);
  return {
    which, P, ap, m, met, wx, wdT: wx.wd, wdM, ws: wx.ws, oat: met.temp, altimeter: met.altimeter, elev: ap.elev, pa, paTable, isa, da, daChart: daChart(fig8, met.temp, pa),
    rwyHdg: P.rwyHdg, runway: P.runway, lengthFt: P.lengthFt, hw: wc.headwind, xw: wc.crossAbs, xFrom: wc.from, hwTrue: wcTrue.headwind, xwTrue: wcTrue.crossAbs,
    weight: w, inp, read: rd, groundRoll: rd.groundRoll, total: rd.total, margin: P.lengthFt - rd.total, enough: P.lengthFt >= rd.total,
  };
}
/** the side-by-side days of the density altitude picture: the same airplane and weight, no wind */
export function perfDays(sc, ac, charts) {
  const burn = Math.round(navResult(sc, ac).flightGal * 10) / 10, w = wbResult(ac, sc.load, burn).takeoff.weight;
  return Object.fromEntries(Object.entries(sc.performance.days).map(([k, d]) => [k, { ...d, weight: w, isa: C.isaTempC(d.pa), da: C.densityAltitude(d.pa, d.oat), daChart: daChart(charts.fig8, d.oat, d.pa), read: readChart(charts.fig40, { oat: d.oat, pa: d.pa, weight: w, wind: 0 }) }]));
}
/** Stage 3's expected performance answers, rounded the way the scenario file stores them */
export function expectedStage3(sc, ac, charts) {
  const r0 = Math.round, r1 = (x) => Math.round(x * 10) / 10;
  const one = (c) => ({ pa: r0(c.pa), isa: r1(c.isa), da: r0(c.da), hw: r1(c.hw), xw: r1(c.xw), weight: r0(c.weight), groundRoll: r0(c.groundRoll), total: r0(c.total), lengthFt: c.lengthFt, margin: r0(c.margin), enough: c.enough });
  const w = weatherFacts(sc), a = airportFacts(sc, ac, charts), g = a.gotcha;
  return {
    performance: { takeoff: one(perfCase(sc, ac, charts, 'takeoff')), landing: one(perfCase(sc, ac, charts, 'landing')) },
    weather: { aloft: { dir: r0(w.aloft.dir), kt: r0(w.aloft.kt), tempC: r0(w.aloft.tempC) }, eta: w.eta, depCategory: w.depV.cat, destCategory: w.destEta.cat, destCeiling: w.destEta.ceilingFt, cruiseMins: w.cruiseMins, airmetOnTrip: w.airmet.onTrip, airmetOnReturn: w.airmet.onReturn, legalOk: w.legalOk },
    airports: { freqs: Object.fromEntries(sc.freqCard.map((f) => [f.id, f.mhz])), gotcha: sc.gotcha.notam, newRunway: g.runway, hw: r1(g.hw), xw: r1(g.xw), groundRoll: r0(g.groundRoll), total: r0(g.total), margin: r0(g.margin), enough: g.enough, tfrOnRoute: a.tfr.onRoute, tfrClearNM: r1(a.tfr.clearNM) },
  };
}

// ---------------------------------------------------------------- Stage 3: weather (Step 3)
/** the hh:mm of a 'hhmmZ' time in minutes */
const zMin = (z) => Number(z.slice(0, 2)) * 60 + Number(z.slice(2, 4));
/** the cruise's airspace for the 91.155 table: class E below 10,000 MSL above 1,200 AGL along this route */
export function cruiseMinimums(sc, vfr) {
  const row = vfr.rows.find((r) => r.id === (sc.cruise.altitude >= 10000 ? 'E-hi' : 'E-lo'));
  return { row: row.id, vis: row.vis, below: row.below, above: row.above, horizFt: row.horizFt };
}
/**
 * Everything Step 3 grades, from the scenario alone: the wind and temperature aloft at the cruise altitude, the
 * departure report, the destination forecast at the arrival time, the G-AIRMET timing and the legal check.
 */
export function weatherFacts(sc, vfr = VFR_DEFAULT) {
  const W = sc.weather, eta = W.eta, dep = sc.mission.departUtc;
  const depM = W.metars.find((m) => m.station === 'K' + sc.route.from), destM = W.metars.find((m) => m.station === 'K' + sc.route.to);
  const tafRaw = W.tafs.find((t) => t.station === 'K' + sc.route.to).raw, p = tafAt(tafRaw, eta);
  const dv = metarValues(depM.raw), mv = metarValues(destM.raw);
  const destEta = { wind: p.wind, visSM: p.visSM, visPlus: p.visPlus, ceilingFt: p.ceilingFt, groups: p.groups, cat: category(p.ceilingFt, p.visSM + (p.visPlus ? 0.01 : 0)) };
  const depV = { wind: dv.wind, visSM: dv.visSM, ceilingFt: dv.ceilingFt, cat: category(dv.ceilingFt, dv.visSM) };
  const destNow = { wind: mv.wind, visSM: mv.visSM, ceilingFt: mv.ceilingFt, cat: category(mv.ceilingFt, mv.visSM) };
  const aloft = interpolateAloft(W.windsAloft.levels, sc.cruise.altitude);
  // the G-AIRMET: the first snapshot that shows the hazard; per AIM 7-1-6 assume it may start right after the
  // snapshot before it. Does the trip (departure to arrival) or the return (the mission's return time) fall inside?
  const g = (W.gairmets || [])[0];
  let airmet = { onTrip: false, onReturn: false, startsAfter: null };
  if (g) {
    const k = g.snaps.findIndex((x) => x.area), after = k > 0 ? zMin(g.snaps[k - 1].valid) : 0;
    airmet = { name: g.name, hazard: g.hazard, startsAfter: k > 0 ? g.snaps[k - 1].valid : null, firstShown: k >= 0 ? g.snaps[k].valid : null, onTrip: k >= 0 && zMin(eta) > after, onReturn: k >= 0 && zMin(sc.mission.returnUtc || '2200Z') > after };
  }
  const worst = { ceilingFt: [depV.ceilingFt, destEta.ceilingFt, destNow.ceilingFt].filter((x) => x != null).reduce((a, b) => Math.min(a, b), Infinity),
    visSM: Math.min(depV.visSM, destEta.visSM, destNow.visSM), visPlus: destEta.visPlus && destEta.visSM <= Math.min(depV.visSM, destNow.visSM),
    windKt: Math.max(...[depV.wind, destEta.wind, destNow.wind].map((w) => Math.max(w.kt, w.gust || 0))) };
  const legalOk = worst.ceilingFt >= vfr.surface.ceilingFt && worst.visSM >= vfr.surface.visSM;
  return { eta, dep, depV, destNow, destEta, aloft, airmet, worst, legalOk, cruiseMins: cruiseMinimums(sc, vfr) };
}
export const VFR_DEFAULT = { rows: [{ id: 'E-lo', vis: 3, below: 500, above: 1000, horizFt: 2000 }, { id: 'E-hi', vis: 5, below: 1000, above: 1000 }], surface: { ceilingFt: 1000, visSM: 3 } };
/**
 * The go/no-go against the legal minimums and the student's own (Step 2). mins: { ceilingFt, visSM, windKt } or null.
 * fails: the reasons that say no-go, in the order ceiling, visibility, wind ('legal' first when the law says no).
 * "More than 6 SM" (P6SM) only shows 6: a personal minimum above 6 SM cannot be confirmed by this forecast.
 */
export function goNoGo(sc, mins, vfr) {
  const w = weatherFacts(sc, vfr || VFR_DEFAULT), fails = [];
  if (!w.legalOk) fails.push('legal');
  if (mins) {
    if (mins.ceilingFt != null && w.worst.ceilingFt < mins.ceilingFt) fails.push('ceiling');
    if (mins.visSM != null && w.worst.visSM < mins.visSM) fails.push('vis');
    if (mins.windKt != null && w.worst.windKt > mins.windKt) fails.push('wind');
  }
  return { go: fails.length === 0, fails, reason: fails[0] || 'ok', w, mins };
}

// ---------------------------------------------------------------- Stage 3: airports (Step 9)
/** distance from point p to the segment a-b (all in chart pixels) */
function segDist(p, a, b) {
  const vx = b.x - a.x, vy = b.y - a.y, t = Math.max(0, Math.min(1, ((p.x - a.x) * vx + (p.y - a.y) * vy) / (vx * vx + vy * vy)));
  return Math.hypot(p.x - (a.x + t * vx), p.y - (a.y + t * vy));
}
/** the gotcha's new runway: wind (TAF at the arrival time, true -> magnetic), components and the Figure 37 reading */
export function airportFacts(sc, ac, charts) {
  const G = sc.gotcha, land = sc.performance.landing;
  const p = perfCase(sc, ac, charts, 'landing', { runway: G.newRunway, rwyHdg: G.newRunwayHdg, lengthFt: G.newLengthFt });
  const a = sc.airports[sc.route.from].chart, b = sc.airports[sc.route.to].chart, ppn = sc.chart.scale.pxPerNM;
  const tfr = (sc.tfrs || [])[0];
  const tf = tfr ? (() => { const d = segDist(tfr.center, a, b) / ppn; return { id: tfr.id, centerNM: d, clearNM: d - tfr.radiusNM, onRoute: d <= tfr.radiusNM }; })() : { onRoute: false, clearNM: null };
  const was = perfCase(sc, ac, charts, 'landing');
  return { gotcha: { ...p, planned: land.runway, plannedHw: was.hw, plannedXw: was.xw }, tfr: tf };
}
