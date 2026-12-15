// The four capstones (planning/data/capstones.json): one capstone and a seed -> a full scenario in the same shape as
// the practice flight's file, so the same engine (expect.js) and the same grading specs work out every expected
// answer again. The seed picks the winds, temperatures, altimeter, weights, fuel and the NOTAM gotcha inside the
// capstone's ranges; "Retry with new numbers" is a new seed. Nothing here is real weather: every report is made up
// for training, written in the formats of AIM 7-1 (METAR, FB) and AIM 5-1-3 (NOTAMs).
import * as C from './calc.js';
import { interpolateAloft, metarValues, category } from './wxdecode.js';
import { navLegs, navResult, wbResult, fuelPlan } from './expect.js';
import { icao } from './flyspec.js';

/** a small seeded random number generator (mulberry32): the same seed always gives the same flight */
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const newSeed = () => ((Math.random() * 0x7fffffff) >>> 0) || 1;
const tools = (R) => ({
  f: (a, b) => a + (b - a) * R(),
  i: (a, b) => Math.floor(a + (b - a + 1) * R()),
  pick: (arr) => arr[Math.floor(R() * arr.length)],
  shuffle: (arr) => { const x = [...arr]; for (let k = x.length - 1; k > 0; k--) { const j = Math.floor(R() * (k + 1)); [x[k], x[j]] = [x[j], x[k]]; } return x; },
});
const p2 = (n) => String(Math.round(n)).padStart(2, '0');
const r10 = (x) => Math.round(x / 10) * 10;
const tmp = (c) => (c < 0 ? 'M' + p2(-c) : p2(c));
const hasWx = (a) => a.wx !== null && a.freqs.some((f) => /ASOS|AWOS|ATIS/.test(f.use));

/** UTC times as the reports write them, counted in minutes from the departure */
function clock(def) {
  const y = 2000 + Number(def.utcDate.slice(0, 2)), mo = Number(def.utcDate.slice(2, 4)) - 1, d = Number(def.utcDate.slice(4, 6));
  const dep = Number(def.departUtc.slice(0, 2)) * 60 + Number(def.departUtc.slice(2, 4)), t0 = Date.UTC(y, mo, d) + dep * 60000;
  const at = (min) => new Date(t0 + min * 60000);
  return {
    depMin: dep,
    /** YYMMDDhhmm, the NOTAM time stamp */
    stamp: (min) => { const t = at(min); return p2(t.getUTCFullYear() % 100) + p2(t.getUTCMonth() + 1) + p2(t.getUTCDate()) + p2(t.getUTCHours()) + p2(t.getUTCMinutes()); },
    /** ddhhmm, the METAR time */
    ddhhmm: (min) => { const t = at(min); return p2(t.getUTCDate()) + p2(t.getUTCHours()) + p2(t.getUTCMinutes()); },
    hhmm: (min) => { const t = at(min); return p2(t.getUTCHours()) + p2(t.getUTCMinutes()); },
    day: (min) => p2(at(min).getUTCDate()),
  };
}

/** the runway end with the most headwind for a true wind (the runway numbers are magnetic) */
function bestEnd(ap, wdTrue, ws, variation) {
  const wdM = C.norm360(wdTrue - C.variation(variation));
  let best = null;
  for (const r of ap.runways) for (const e of r.id.split('-')) {
    const hdg = Number(e) * 10, wc = C.windComponents({ rwyHdg: hdg, wd: wdM, ws });
    if (!best || wc.headwind > best.hw + 1e-9) best = { runway: e, rwyHdg: hdg, lengthFt: r.length, hw: wc.headwind, rwy: r.id };
  }
  return best;
}

/** one METAR in the AIM 7-1-28 order. auto: an automated station (CLR, no layers above 12,000 ft) */
function metar(id, ddhhmm, w, vis, sky, t, td, alt, auto) {
  const wind = w.kt === 0 ? '00000KT' : `${String(w.dir === 0 ? 360 : w.dir).padStart(3, '0')}${p2(w.kt)}KT`;
  let layers = sky.filter((s) => !auto || s === 'CLR' || s === 'SKC' || Number(s.slice(3, 6)) <= 120).map((s) => (auto && s === 'SKC' ? 'CLR' : s));
  if (!layers.length) layers = [auto ? 'CLR' : 'SKC'];
  return `METAR ${icao(id)} ${ddhhmm}Z${auto ? ' AUTO' : ''} ${wind} ${vis}SM ${layers.join(' ')} ${tmp(t)}/${tmp(td)} A${Math.round(alt * 100)}${auto ? ' RMK AO2' : ''}`;
}

/** an FB group: direction in tens, speed, temperature with its sign (none at 3,000 ft or within 2,500 ft of the station) */
function fb(dir, kt, temp) {
  if (kt < 5) return '9900' + (temp == null ? '' : (temp >= 0 ? '+' : '-') + p2(Math.abs(temp)));
  const dd = Math.round(dir / 10) % 36 || 36;
  return p2(dd) + p2(kt) + (temp == null ? '' : (temp >= 0 ? '+' : '-') + p2(Math.abs(temp)));
}

/** the load as the W&B worksheet takes it: seats, bags, fuel */
const loadOf = (people, bags, fuel) => ({
  seats: Object.fromEntries(people.filter((p) => p.seat !== 'off').map((p) => [p.seat, { who: p.id, weight: p.weight }])),
  bags: bags.map((b) => ({ id: b.id, weight: b.weight, at: b.at })), fuel: { ...fuel },
});

/** the fixes of capstone 4's weight problem, each a new loading (see capstones.json wbFix) */
export function fixLoads(sc) {
  const L = sc.load, drop = (patch) => ({ ...L, ...patch });
  return {
    aux: drop({ fuel: { ...L.fuel, auxGal: 0 } }),
    bag: drop({ bags: [] }),
    main10: drop({ fuel: { ...L.fuel, mainGal: Math.max(0, L.fuel.mainGal - 10) } }),
    go: L,
  };
}
/** does a loading make the flight legal: weight and CG inside the envelope at takeoff and landing, fuel reserve met? */
export function loadWorks(sc, ac, load) {
  const s2 = { ...sc, load }, burn = Math.round(navResult(s2, ac).flightGal * 10) / 10, w = wbResult(ac, load, burn), f = fuelPlan(s2, ac);
  return { ok: w.takeoff.ok && w.landing.ok && f.legal, weight: w.takeoff.weight, cg: w.takeoff.cg, wbOk: w.takeoff.ok && w.landing.ok, fuelOk: f.legal, over: w.takeoff.weight - ac.envelope.maxWeight };
}

/**
 * The scenario for capstone def and a seed. base: { ac, file (the practice flight's made-up registration and
 * equipment), charts (capstones.json charts) }.
 */
export function makeCap(def, seed, base) {
  const ac = base.ac, chart = base.charts[def.chart];
  for (let attempt = 0; attempt < 400; attempt++) {
    // each retry draws from a mixed seed, so two nearby seeds never share their retries
    const sc = draw(def, attempt ? (Math.imul(seed ^ (attempt * 0x9e3779b1), 0x85ebca6b) ^ attempt) >>> 0 : seed >>> 0, base, chart);
    if (!sc) continue;
    // capstones 1 to 3 are not weight problems: keep the loadings inside the envelope with the reserve met
    if (!def.wbFix && !loadWorks(sc, ac, sc.load).ok) continue;
    if (def.wbFix) {
      const ok = Object.entries(fixLoads(sc)).filter(([, L]) => loadWorks(sc, ac, L).ok).map(([k]) => k);
      if (ok.length !== 1 || ok[0] !== 'aux') continue;
      sc.wbFix = { answer: 'aux', options: def.wbFix.options };
    }
    sc.seed = seed; sc.attempt = attempt;
    return sc;
  }
  throw new Error('no flight fits ' + def.id + ' for seed ' + seed);
}

function draw(def, s, base, chart) {
  const R = rng(s), T = tools(R), ac = base.ac, K = clock(def);
  const A = def.airports[def.from], B = def.airports[def.to];
  // ---- people, bags and fuel
  const people = def.people.map((p) => ({ id: p.id, name: p.name, seat: p.seat, weight: T.i(p.w[0], p.w[1]) }));
  const bags = def.bags.map((b) => ({ id: b.id, name: b.name, at: b.at, weight: T.i(b.w[0], b.w[1]) }));
  const fuel = { mainGal: T.i(def.fuel.mainGal[0], def.fuel.mainGal[1]), auxGal: def.fuel.auxGal };
  if (def.overLb) {
    // one passenger's weight makes the airplane 90 to 110 lb over its maximum weight with these tanks
    const over = T.i(def.overLb[0], def.overLb[1]), who = people.find((p, k) => def.people[k].solve);
    const others = people.filter((p) => p !== who).reduce((x, p) => x + p.weight, 0) + bags.reduce((x, b) => x + b.weight, 0);
    const w = ac.envelope.maxWeight + over - ac.empty.weight - C.galToLb(fuel.mainGal + fuel.auxGal, ac.lbPerGal) - others;
    const lim = def.people.find((p) => p.solve).w;
    if (w < lim[0] || w > lim[1]) return null;
    who.weight = w;
  }
  // ---- the surface weather at departure (true wind), the destination's (or the nearest report's)
  const sfc = { dir: r10(T.f(def.wind.dir[0], def.wind.dir[1])) % 360, kt: T.i(def.wind.kt[0], def.wind.kt[1]) };
  if (sfc.kt === 0) sfc.dir = 0;
  const t0 = T.i(def.temp[0], def.temp[1]), alt0 = Math.round(T.f(def.alt[0], def.alt[1]) * 100) / 100;
  const vis0 = T.i(def.vis[0], def.vis[1]), sky0 = T.pick(def.sky), dew = (t) => t - (def.night ? T.i(3, 8) : T.i(5, 12));
  const wxId = B.wx === null || !hasWx(B) ? def.destWx : def.to, W = def.airports[wxId];
  const t1 = Math.round(t0 - (2 * (W.elev - A.elev)) / 1000 + T.i(-1, 1));
  const w1 = { dir: C.norm360(r10(sfc.dir + T.pick([-20, -10, 0, 10, 20]))) || 360, kt: Math.max(0, sfc.kt + T.i(-3, 3)) };
  if (w1.kt === 0) w1.dir = 0;
  const alt1 = Math.round((alt0 + T.pick([-0.02, -0.01, 0, 0.01, 0.02])) * 100) / 100, vis1 = T.i(def.vis[0], def.vis[1]), sky1 = T.pick(def.sky);
  const obs = K.ddhhmm(-T.i(20, 40));
  const metars = [
    { station: icao(def.from), raw: metar(def.from, obs, sfc, vis0, sky0, t0, dew(t0), alt0, def.from !== 'SUX') },
    { station: icao(wxId), raw: metar(wxId, obs, w1, vis1, sky1, t1, dew(t1), alt1, wxId !== 'SUX') },
  ];
  // ---- winds and temperatures aloft: one made-up FB row; the cruise wind is the engine's interpolation
  const lv = def.cruiseFt >= 10000 ? [9000, 12000, 18000, 24000] : [3000, 6000, 9000, 12000];
  let d = r10(T.f(def.aloft.dir[0], def.aloft.dir[1])) - 10, k = Math.max(5, T.i(def.aloft.kt[0], def.aloft.kt[1]) - 4);
  const levels = [];
  for (const ft of lv) {
    const blank = ft - A.elev < 1500;   // no forecast within 1,500 ft of the station (shown blank)
    const temp = ft === 3000 || ft - A.elev < 2500 ? null : Math.round(t0 - (2 * (ft - A.elev)) / 1000 + T.i(-2, 2));
    if (!blank) levels.push({ ft, raw: fb(d, k, temp) });
    else levels.push({ ft, raw: '', blank: true });
    d += T.pick([0, 10, 10, 20]); k += T.i(2, 6);
  }
  const ok = levels.filter((l) => !l.blank), aloft = interpolateAloft(ok, def.cruiseFt);
  const dd = K.day(0), morning = K.depMin >= 600 && K.depMin < 1260;
  const windsAloft = {
    header: morning ? [`FB WBC ${dd}1340`, `DATA BASED ON ${dd}1200Z`, `VALID ${dd}1800Z FOR USE 1400-2100Z. TEMPS NEG ABV 24000`] : [`FB WBC ${K.day(-120)}1955`, `DATA BASED ON ${K.day(-120)}1800Z`, `VALID ${K.day(240)}0000Z FOR USE 2100-0600Z. TEMPS NEG ABV 24000`],
    station: def.from, levels, cruiseFt: def.cruiseFt, note: 'Made-up forecast for this flight, shown as one station row.',
  };
  // ---- the scenario, in the practice file's shape
  const story = def.story.replace(/\{(p\d)\}/g, (m, id) => people.find((p) => p.id === id)?.name || m);
  const sc = {
    id: def.id, kind: 'capstone', title: def.title, cap: def, chartId: def.chart, trainingOnly: true,
    mission: { purpose: story, date: def.date, departUtc: def.departUtc, departLocal: def.departLocal, night: !!def.night, dayNight: def.night ? 'Night' : 'Day', people, bags },
    aircraft: 'akts-sample',
    chart: { ...chart },
    airports: def.airports,
    route: { from: def.from, to: def.to, alternate: def.alternate, variation: def.variation, deviation: 0, checkpoints: [], airspace: [], candidates: [], plotter: chart.plotter },
    cruise: { altitude: def.cruiseFt, altimeter: alt0, wind: { dir: Math.round(aloft.dir) % 360 || 360, kt: Math.round(aloft.kt) }, tempC: Math.round(aloft.tempC) },
    load: loadOf(people, bags, fuel),
    fuelPlan: { climbMin: def.climbMin, taxiGal: def.taxiGal },
    weather: { metars, windsAloft, wxFor: { [def.to]: wxId }, fictional: true },
    file: { ...base.file },
  };
  // ---- performance: the runway the wind favours (or the one the capstone names), at the planned weights
  const tk = def.perf.takeoff || def.from, ld = def.perf.landing || def.to;
  const metarOf = (id) => icao(id === def.to ? wxId : id);
  const tEnd = def.perf.runway ? (() => { const r = sc.airports[tk].runways.find((x) => x.id.split('-').includes(def.perf.runway)); return { runway: def.perf.runway, rwyHdg: Number(def.perf.runway) * 10, lengthFt: r.length }; })() : bestEnd(sc.airports[tk], sfc.dir, sfc.kt, def.variation);
  const lEnd = bestEnd(sc.airports[ld], w1.dir, w1.kt, def.variation);
  sc.performance = {
    charts: 'charts/perf-akts.json',
    takeoff: { airport: tk, runway: tEnd.runway, rwyHdg: tEnd.rwyHdg, lengthFt: tEnd.lengthFt, metar: metarOf(tk), weight: 'takeoff', ...(def.perf.weightLb ? { weightLb: def.perf.weightLb } : {}) },
    landing: { airport: ld, runway: lEnd.runway, rwyHdg: lEnd.rwyHdg, lengthFt: lEnd.lengthFt, metar: metarOf(ld), weight: 'landing', ...(def.perf.weightLb ? { weightLb: def.perf.weightLb } : {}) },
  };
  // ---- the times: the engine's flight time gives the arrival; the NOTAMs are written around it
  const L = navLegs(sc, ac), eta = Math.round(L.totalMin);
  sc.weather.eta = K.hhmm(eta) + 'Z'; sc.mission.etaMin = eta;
  const gotcha = T.pick(def.gotchas);
  sc.notams = T.shuffle([notam(gotcha, sc, def, K, T, eta, true), ...def.distractors.map((x) => notam(x, sc, def, K, T, eta, false))]).map((n, j) => ({ ...n, id: 'n' + (j + 1) }));
  if (gotcha === 'tfr-route') sc.tfrs = [sc.notams.find((n) => n.tfr).tfr];
  sc.gotcha = { kind: gotcha, react: sc.notams.find((n) => n.gotcha).react };
  sc.wx = { dep: metarValues(metars[0].raw), dest: metarValues(metars[1].raw), aloft };
  sc.wx.depCat = category(sc.wx.dep.ceilingFt, sc.wx.dep.visSM); sc.wx.destCat = category(sc.wx.dest.ceilingFt, sc.wx.dest.visSM);
  return sc;
}

/** where along the direct line, f of the way from A to B, with a sideways offset in NM (right of course is +) */
function onLine(sc, f, sideNM = 0) {
  const A = sc.airports[sc.route.from], B = sc.airports[sc.route.to], g = sc.chart.georef;
  const a = C.toChart(g, A.lat, A.lon), b = C.toChart(g, B.lat, B.lon), ppn = sc.chart.scale.pxPerNM;
  const ux = (b.x - a.x), uy = (b.y - a.y), len = Math.hypot(ux, uy), nx = -uy / len, ny = ux / len;
  const x = a.x + ux * f + nx * sideNM * ppn, y = a.y + uy * f + ny * sideNM * ppn;
  return { x, y, ...C.fromChart(g, x, y) };
}
const latText = (lat) => `N${Math.floor(lat)}°${((lat % 1) * 60).toFixed(2).padStart(5, '0')}′`;
const lonText = (lon) => `W${String(Math.floor(-lon)).padStart(3, '0')}°${((-lon % 1) * 60).toFixed(2).padStart(5, '0')}′`;

/**
 * One made-up NOTAM. gotcha: it changes the plan (react: what to do). The reactions: go (no change), wait (go when
 * it ends), rwy (plan the other runway), around (re-plan the route around it), other (another airport or time).
 */
function notam(kind, sc, def, K, T, eta, gotcha) {
  const ap = (id) => def.airports[id], F = (id) => ap(id).notamFile || id, from = def.from, to = def.to;
  const nameOf = (id) => ap(id).name, local = (id) => ap(id).city.split(',')[0];
  const rwyOf = (id) => ap(id).runways[0].id.replace('-', '/');
  const n = { kind, gotcha };
  switch (kind) {
    case 'dest-closed': {
      const a = -90, b = 6 * 60;
      Object.assign(n, { raw: `!${F(to)} ${to} AD AP CLSD ${K.stamp(a)}-${K.stamp(b)}`, plain: `${nameOf(to)} is closed from ${K.hhmm(a)}Z to ${K.hhmm(b)}Z: the whole time you planned to be there.`, react: 'other',
        why: `Your destination is closed when you arrive (about ${K.hhmm(eta)}Z). Pick another airport, or go another day.` });
      break;
    }
    case 'dep-closed': {
      const endM = Math.round(T.i(30, 60) / 5) * 5, a = -180;
      Object.assign(n, { raw: `!${F(from)} ${from} RWY ${rwyOf(from)} CLSD ${K.stamp(a)}-${K.stamp(endM)}`, plain: `${nameOf(from)}'s only runway is closed until ${K.hhmm(endM)}Z, ${endM} minutes after your planned departure.`, react: 'wait', newDepart: K.hhmm(endM) + 'Z',
        why: `You can't take off until ${K.hhmm(endM)}Z. Wait for it to open, then check the weather and the fuel again before you go.` });
      break;
    }
    case 'dest-rwy': {
      const r = ap(to).runways.find((x) => x.id === '13-31') || ap(to).runways[0], other = ap(to).runways.find((x) => x !== r), a = -120, b = 8 * 60;
      Object.assign(n, { raw: `!${F(to)} ${to} RWY ${r.id.replace('-', '/')} CLSD ${K.stamp(a)}-${K.stamp(b)}`, plain: `Runway ${r.id} at ${nameOf(to)} is closed during your arrival.`, react: 'rwy', newRunway: other.id,
        why: `Runway ${r.id} is the one the Chart Supplement prefers for landing, and it is closed. Plan runway ${other.id} (${other.length.toLocaleString('en-US')} ft) and work its wind again.` });
      break;
    }
    case 'tfr-route': {
      const f = T.f(0.38, 0.62), p = onLine(sc, f, T.f(-0.6, 0.6)), top = Math.ceil((sc.cruise.altitude + 1500) / 500) * 500, a = -240, b = 8 * 60;
      const tfr = { id: 'tfr', kind: '14 CFR 91.137(a)(2)', fictional: true, center: { x: Math.round(p.x), y: Math.round(p.y) }, lat: p.lat, lon: p.lon, radiusNM: 3, floor: 'Surface', top: `${top.toLocaleString('en-US')} ft MSL`, topFt: top, times: `${K.hhmm(a)}Z to ${K.hhmm(b)}Z` };
      Object.assign(n, { tfr, raw: `TFR (made up for training): 14 CFR 91.137(a)(2), firefighting aircraft. 3 NM radius of ${latText(p.lat)} ${lonText(p.lon)}, surface to ${top.toLocaleString('en-US')} ft MSL, ${K.hhmm(a)}Z to ${K.hhmm(b)}Z.`, plain: 'A temporary flight restriction for firefighting aircraft, on your course line.', react: 'around',
        why: `The circle sits on your course line and reaches above your cruise altitude: re-plan the route around it (plot the center on the chart).` });
      break;
    }
    case 'night-rwy-lgt': case 'night-dep-lgt': {
      const id = kind === 'night-rwy-lgt' ? to : from, a = -26 * 60, b = 30 * 60;
      Object.assign(n, { raw: `!${F(id)} ${id} RWY ${rwyOf(id)} EDGE LGT U/S ${K.stamp(a)}-${K.stamp(b)}`, plain: `The runway edge lights at ${nameOf(id)} are out of service, tonight included.`, react: 'other',
        why: `${kind === 'night-rwy-lgt' ? 'You would land' : 'You would take off'} at ${local(id)} in the dark with no runway lights. Change the plan: a lighted airport (your alternate) or a daylight flight.` });
      break;
    }
    case 'dest-abn': {
      const a = -3 * 1440, b = 10 * 1440;
      Object.assign(n, { raw: `!${F(to)} ${to} AD AP ABN U/S ${K.stamp(a)}-${K.stamp(b)}`, plain: `${nameOf(to)}'s rotating beacon is out of service.`, react: 'go', why: 'A beacon runs from sunset to sunrise; this flight is in daylight.' });
      break;
    }
    case 'dep-tower-lgt': {
      const a = -2 * 1440, b = 12 * 1440;
      Object.assign(n, { raw: `!${F(from)} ${from} OBST TOWER 1479FT (452FT AGL) 5NM E ${from} LGT U/S ${K.stamp(a)}-${K.stamp(b)}`, plain: `The lights on a tower 5 NM east of ${local(from)} are out.`, react: 'go', why: 'Obstruction lights matter at night; this flight is by day, and the tower is east of the field, away from your course.' });
      break;
    }
    case 'sux-ils': {
      const a = -1440, b = 2 * 1440;
      Object.assign(n, { raw: `!SUX SUX NAV ILS RWY 31 U/S ${K.stamp(a)}-${K.stamp(b)}`, plain: 'The instrument landing system for runway 31 at Sioux Gateway is out of service.', react: 'go', why: 'A VFR flight does not need the ILS.' });
      break;
    }
    case 'sux-twy': {
      const a = -1440, b = 3 * 1440;
      Object.assign(n, { raw: `!SUX SUX TWY F CLSD ${K.stamp(a)}-${K.stamp(b)}`, plain: 'Taxiway F at Sioux Gateway is closed.', react: 'go', why: 'Sioux Gateway is only your alternate; if you go there, ground control gives the taxi route.' });
      break;
    }
    case 'tex-papi': {
      const a = -1440, b = 4 * 1440;
      Object.assign(n, { raw: `!TEX TEX RWY 09 PAPI U/S ${K.stamp(a)}-${K.stamp(b)}`, plain: 'The PAPI (the approach slope lights) for runway 09 at Telluride is out of service.', react: 'go', why: 'You take off from runway 27 and land at Montrose: runway 09’s approach lights don’t touch this flight.' });
      break;
    }
    default: throw new Error('unknown NOTAM kind ' + kind);
  }
  return n;
}

/** the logbook line for a flight: date, route, distance, conditions */
export function logLine(sc, ac) {
  const n = navResult(sc, ac), d = sc.wx.dep;
  return {
    date: sc.mission.date, route: `${icao(sc.route.from)}–${icao(sc.route.to)}`, distNM: Math.round(n.distNM * 10) / 10,
    conditions: `${sc.mission.night ? 'Night' : 'Day'}, weather ${sc.wx.depCat} at departure; wind ${d.wind.kt ? `${String(d.wind.dir).padStart(3, '0')}° at ${d.wind.kt} kt` : 'calm'} on the ground, ${String(sc.cruise.wind.dir).padStart(3, '0')}° at ${sc.cruise.wind.kt} kt at ${sc.cruise.altitude.toLocaleString('en-US')} ft`,
  };
}
