// Expected answers for a scenario, worked out by the calculation engine from the scenario's own inputs. The scenario
// file stores these numbers (so a reader sees them), walkaround/check-plan.mjs recomputes them here and fails if the
// file and the engine disagree, and later stages use the same code to regenerate answers for randomized retries.
import * as C from './calc.js';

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
export function expectedFor(sc, ac) {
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
