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
  };
}
