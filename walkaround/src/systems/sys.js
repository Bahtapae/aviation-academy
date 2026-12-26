// Section 4: one shared state for the airplane's systems. The pilot's controls, the condition a scenario sets up (fuel,
// oil, failures, blockages), the engine, the electrical system, the vacuum pumps, the pitot-static lines and the flight
// are all here, and every picture reads from it: the switches and needles in the model, the warning lights, the
// paths drawn through the airplane and the schematic card. A lesson changes this state; nothing else moves a needle.
//
// What the numbers stand on (172S = Cessna Model 172S Information Manual, Revision 5, 19 July 2004; PHAK = FAA-H-8083-25C):
//   powerplant markings and limits: 172S pp. 2-5, 2-6 (tach red line 2700; oil temp green 100-245 F, red 245; oil
//   pressure red 20 and 115, green 50-90 psi; fuel flow green 0-12 gph; vacuum green 4.5-5.5 in Hg; static rpm at full
//   throttle 2300-2400). Magneto check: drop of no more than 150 rpm on either magneto, 50 rpm between them (pp. 4-15,
//   4-23). Oil pressure within about 30 seconds of a start (p. 4-20). VOLTS with a discharge when the alternator is
//   not keeping up, including at low rpm with a load (pp. 3-11, 3-22). Two engine-driven vacuum pumps with check valves;
//   a pump below 3.0 in Hg lights L VAC or VAC R, both light L VAC R (172S Section 7, p. 7-45, May 2000 page).
//   Pitot and static behaviour with blockages: PHAK pp. 8-9 to 8-11; alternate static: 172S p. 3-18, PHAK p. 8-3.
//   Amps, the gauges without printed numbers (EGT, ammeter) and the time it takes a temperature to change are
//   illustrations only; the lessons say so where they matter.
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const D2R = Math.PI / 180;
const pw = (pts) => (v) => { if (v <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (v <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]]; return a[1] + ((v - a[0]) / (b[0] - a[0])) * (b[1] - a[1]); } return pts.at(-1)[1]; };
// where each needle sits on its face (0 = bottom of its half of the dial, 1 = top), measured from the model's dials
const OILT = pw([[40, 0], [100, 0.14], [245, 0.9], [280, 1]]);
const OILP = pw([[0, 0], [20, 0.12], [50, 0.4], [90, 0.63], [115, 0.88], [140, 1]]);
const L = (x) => -D2R * (90 - (clamp(x, 0, 1) - 0.5) * 90), R = (x) => -D2R * (270 + (clamp(x, 0, 1) - 0.5) * 90);
// standard atmosphere: static pressure (in Hg) at a pressure altitude (ft), and back
const psAt = (ft) => 29.92 * Math.pow(1 - 6.8756e-6 * ft, 5.2559);
const altOf = (ps) => (1 - Math.pow(ps / 29.92, 1 / 5.2559)) / 6.8756e-6;
// dynamic pressure (in Hg) for an indicated airspeed (kt), sea-level density, and back
const qOf = (kt) => (0.5 * 1.225 * Math.pow(kt * 0.514444, 2)) / 3386.39;
const ktOf = (q) => Math.sqrt(Math.max(0, q) * 3386.39 * 2 / 1.225) / 0.514444;

export function createSys(np, A) {
  // ---- the pilot's controls ----
  const c = {
    bat: 0, alt: 0, avn: 0, beacon: 0, land: 0, taxi: 0, nav: 0, strobe: 0, pitotHeat: 0, pump: 0,
    key: 0,              // 0 OFF, 1 R, 2 L, 3 BOTH, 4 START (springs back to BOTH)
    thr: 0, mix: 0,      // 0 idle / idle cutoff, 1 full / full rich
    sel: 0,              // fuel selector: 0 BOTH, 1 LEFT, 2 RIGHT (the 172S selector has no OFF; the shutoff valve is separate)
    shutoff: 0,          // fuel shutoff valve: 0 pushed in (ON), 1 pulled (OFF)
    flapLever: 0, trim: 0, park: 1, brakeL: 0, brakeR: 0,
    cabinHt: 0, cabinAir: 0, altStatic: 0,
    cowl: 0, oilDoor: 0, dipstick: 0, annTest: 0,
  };
  // ---- the airplane's condition: set by a scenario ----
  const k = {
    fuelL: 20, fuelR: 20, oilQt: 7, primed: 0,
    altFail: false, altCB: true, overcharge: false,
    pumpL: true, pumpR: true, edp: true, magL: true, magR: true, magNoDrop: false,
    pitotIn: false, pitotDrain: false, staticPort: false, blockAt: null, crack: false,
    breakers: { FLAP: true, INST: true, 'AVN 1': true, 'AVN 2': true, NAV: true, STROBE: true, LAND: true, TAXI: true, BCN: true, PITOT: true, TURN: true, ENG: true },
  };
  // ---- the flight (in the air) ----
  const air = { on: false, altTrue: 4500, ias: 105, tas: 113, vs: 0, pitch: 1.5, bank: 0, hdg: 340, script: null, levelAt: null };
  // ---- derived, every frame ----
  const e = { running: false, rpm: 0, crank: 0, starting: 0, sinceStart: 0, oilP: 0, oilT: 60, egt: 0, ff: 0, fires: 0, cranking: false };
  const el = { bus: false, avBus: false, altOnline: false, load: 0, amps: 0, volts: 24, chg: 0, low: false };
  const vac = { suction: 0, l: 0, r: 0, gyro: 0 };
  const ann = { lowL: false, lowR: false, oil: false, vacL: false, vacR: false, volts: false };
  const lines = { pt: psAt(550), ps: psAt(550), ptAmb: psAt(550), psAmb: psAt(550) };
  // the glass cockpit of the lesson about two screens (glass.js): what works, and numbers for a still example. The Cessna itself has round dials
  const GL0 = { adc: true, ahrs: true, pfd: true, mfd: true, dark: false, mark: true, still: false, show: null, tvS: 0, tvA: 0, turn: 0, slip: 0 }, gl = { ...GL0 };
  const ind = { ias: 0, alt: 550, vsi: 0, aiP: 0, aiB: 0, hi: 340, tc: 0, fqL: 0, fqR: 0, flaps: 0, driftB: 0, driftP: 0, driftH: 0, lastAlt: 550 };
  let frozen = false, timeScale = 1;
  const listeners = new Set();
  const notify = (key, v) => { for (const f of listeners) f(key, v); };

  // ---- the model: the switches and needles the rig's own expressions cannot show correctly ----
  // the two halves of the master switch move separately; the gauges read this state (power, oil, vacuum, current)
  const P = np.P;
  const sw = (name, prop) => np.override(name, [{ i: 0, f: (p) => -0.22 + 0.44 * p[prop] }]);
  sw('Master_Switch_BAT', 's_bat'); sw('Master_Switch_ALT', 's_alt');
  np.override('Ignition_Key', [{ i: 1, f: (p) => -D2R * 30 * p.s_key }]);
  np.override('Fuel_Quantity_Gauge_Needle_L', [{ i: 1, f: (p) => L(p.s_fqL) }]);
  np.override('Fuel_Quantity_Gauge_Needle_R', [{ i: 1, f: (p) => R(p.s_fqR) }]);
  np.override('Oil_Temp_Pressure_Gauge_Needle_Temp', [{ i: 1, f: (p) => L(p.s_oilT) }]);
  np.override('Oil_Temp_Pressure_Gauge_Needle_Pressure', [{ i: 1, f: (p) => R(p.s_oilP) }]);
  np.override('Vacuum_Ammeter_Gauge_Needle_Vacuum', [{ i: 1, f: (p) => L(p.s_vac) }]);
  np.override('Vacuum_Ammeter_Gauge_Needle_Amps', [{ i: 1, f: (p) => R(p.s_amp) }]);
  np.override('EGT_Fuel_Flow_Gauge_Needle_EGT', [{ i: 1, f: (p) => L(p.s_egt) }]);
  np.override('EGT_Fuel_Flow_Gauge_Needle_Fuel_Flow', [{ i: 1, f: (p) => R(p.s_ff) }]);
  np.override('Tachometer_Needle', [{ i: 1, f: (p) => -D2R * (-135 + Math.min(p.s_rpm, 3500) * 270 / 3500) }]);
  { const lever = np.driverOf('Flap_Selector_Lever'); if (lever) np.override('Flap_Selector_Lever', lever.map((d) => ({ ...d, f: (p) => d.f({ flaps: p.s_lever }) }))); }
  Object.assign(P, { s_bat: 0, s_alt: 0, s_key: 0, s_fqL: 0, s_fqR: 0, s_oilT: 0, s_oilP: 0, s_vac: 0, s_amp: 0.5, s_egt: 0, s_ff: 0, s_rpm: 0, s_lever: 0 });
  // the warning lights: each lamp's label glows when its condition is true (or while the test switch is held)
  const lamps = [];
  for (let i = 0; i < 4; i++) {
    const n = np.byName('Annunciator_Lamp_' + i + '_Label'); if (!n) continue;
    n.traverse((o) => { if (!o.isMesh) return; o.material = o.material.clone(); o.material.emissiveMap = o.material.map; o.material.emissive.set('#FFFFFF'); o.material.emissiveIntensity = 0; o.material.toneMapped = false; lamps[i] = o.material; });
  }

  // ---- the engine ----
  const magsOn = () => c.key >= 1;
  function fuelAtEngine() {
    if (c.shutoff > 0.5) return false;
    const tank = c.sel === 1 ? k.fuelL : c.sel === 2 ? k.fuelR : k.fuelL + k.fuelR;
    if (tank <= 0.05) return false;
    // pressure at the fuel/air control unit: the engine-driven pump while the engine turns, or the electric auxiliary pump
    return (k.edp && e.rpm > 150) || (c.pump > 0.5 && el.bus);
  }
  function stepEngine(dt) {
    const starter = c.key === 4 && el.bus;
    e.cranking = starter && !e.running;
    // priming: the auxiliary pump with the mixture rich pushes fuel to the nozzles while the engine is stopped
    if (!e.running && c.pump > 0.5 && el.bus && c.mix > 0.5 && c.shutoff < 0.5) k.primed = Math.min(10, k.primed + dt);
    else if (!e.running) k.primed = Math.max(0, k.primed - dt * 0.004);
    if (starter) {
      e.starting += dt;
      // it fires on the starter when there is spark and fuel at the nozzles (primed, or the mixture open with pressure)
      const fuel = k.primed > 2 || (c.mix > 0.15 && fuelAtEngine());
      if (!e.running && magsOn() && fuel && e.starting > 1.3) { e.running = true; e.sinceStart = 0; e.fires = 0; }
    } else e.starting = 0;
    if (c.key === 4 && e.running && !starter) c.key = 3;
    // it keeps running on its own fuel only with the mixture open; after a primed start it has a few seconds to get there
    if (e.running) {
      e.sinceStart += dt;
      const fed = c.mix > 0.08 && fuelAtEngine();
      // (a student reading the steps gets a generous few seconds to bring the mixture in after a primed start)
      if (!fed) { e.fires += dt; if (e.fires > (e.sinceStart < 12 ? 10 : 1.6)) e.running = false; } else e.fires = 0;
      if (!magsOn()) e.running = false;
      if (c.key === 1 && !k.magR) e.running = false; if (c.key === 2 && !k.magL) e.running = false;
      if (k.primed > 0) k.primed = 0;
    }
    let goal = 0;
    if (e.running) {
      goal = air.on ? 1000 + c.thr * 1750 : 650 + c.thr * 1700;          // full throttle on the ground: about 2,350 (POH static 2,300-2,400)
      if (c.mix < 0.4) goal *= clamp(0.55 + (c.mix / 0.4) * 0.45, 0.55, 1);
      if (e.fires > 0) goal *= 0.6;
      if (!k.magNoDrop) { if (c.key === 1) goal -= 75 * clamp(goal / 1800, 0.4, 1.2); if (c.key === 2) goal -= 105 * clamp(goal / 1800, 0.4, 1.2); }
    } else if (e.cranking) goal = 260;
    e.rpm += (goal - e.rpm) * Math.min(1, dt / (goal > e.rpm ? 0.7 : 1.4)); if (e.rpm < 1) e.rpm = 0;
    e.crank = (e.crank + e.rpm * 6 * dt) % 720;
    // oil: pressure comes up within seconds of a start and follows rpm; temperature follows slowly (time shortened)
    const ts = timeScale;
    const pTarget = e.running ? clamp(26 + (e.rpm / 2700) * 63, 0, 95) * clamp(k.oilQt / 4.5, 0.1, 1) : 0;
    e.oilP += (pTarget - e.oilP) * Math.min(1, dt / (pTarget > e.oilP ? 2.5 : 1.2));
    const tTarget = e.running ? 120 + (e.rpm / 2700) * 75 + (k.oilQt < 4.5 ? (4.5 - k.oilQt) * 26 : 0) - (air.on ? 5 : -10) : 60;
    e.oilT += (tTarget - e.oilT) * Math.min(1, (dt * ts) / 90);
    const egtT = e.running ? clamp((e.rpm / 2700) * 0.65 + (1 - c.mix) * 0.5 * (c.mix > 0.45 ? 1 : -0.6) + 0.12, 0, 0.95) : 0;
    e.egt += (egtT - e.egt) * Math.min(1, dt / 3);
    const ffT = e.running ? clamp((e.rpm / 2700) * 11 * clamp(c.mix * 1.25, 0.3, 1.1), 0, 18) : (c.pump > 0.5 && el.bus && c.mix > 0.5 && c.shutoff < 0.5 ? 6 : 0);
    e.ff += (ffT - e.ff) * Math.min(1, dt / 0.8);
    if (e.running) { const burn = (e.ff / 3600) * dt * ts; if (c.sel === 1) k.fuelL = Math.max(0, k.fuelL - burn); else if (c.sel === 2) k.fuelR = Math.max(0, k.fuelR - burn); else { k.fuelL = Math.max(0, k.fuelL - burn / 2); k.fuelR = Math.max(0, k.fuelR - burn / 2); } }
  }

  // ---- the electrical system (a simplified picture: battery, alternator, one bus, avionics bus) ----
  function stepElectric(dt) {
    el.bus = c.bat > 0.5;                      // the BAT side closes the battery contactor and puts the battery on the bus
    el.avBus = el.bus && c.avn > 0.5;
    const cb = k.breakers;
    let load = el.bus ? 2.5 : 0;               // instruments, gauges, warning lights
    if (el.bus) {
      if (c.beacon && cb.BCN) load += 1.2; if (c.nav && cb.NAV) load += 3; if (c.strobe && cb.STROBE) load += 2.5; if (c.land && cb.LAND) load += 7.5; if (c.taxi && cb.TAXI) load += 5.5;
      if (c.pitotHeat && cb.PITOT) load += 7; if (c.pump) load += 3.5; if (el.avBus) load += 6; if (Math.abs(ind.flaps - c.flapLever) > 0.3 && cb.FLAP) load += 9;
      if (e.cranking) load += 120;
    }
    el.load = load;
    // the ALT side lets the alternator charge; it needs the engine turning, its field breaker in and the BAT side on
    el.altOnline = el.bus && c.alt > 0.5 && e.running && k.altCB && !k.altFail;
    const cap = el.altOnline ? 60 * clamp((e.rpm - 550) / 900, 0, 1) : 0;
    if (el.altOnline) el.chg = Math.max(el.chg - dt * 0.12 * timeScale, 0); else if (el.bus) el.chg = Math.min(el.chg + dt * 0.05, 12);
    let amps = 0;
    if (k.overcharge && el.altOnline) amps = 34;
    else if (el.altOnline && cap >= load) amps = 1.5 + el.chg * 1.6;       // charging: more just after a start, settling toward a needle width
    else if (el.bus) amps = -(load - cap);                                // the battery is carrying (part of) the load: a discharge
    el.amps += (amps - el.amps) * Math.min(1, dt / 0.35);
    el.volts = el.altOnline && cap >= load ? 28 : el.bus ? 24 - Math.min(2, el.chg * 0.1) : 0;
    el.low = el.bus && !(el.altOnline && cap >= load);
  }
  // ---- the vacuum system: two engine-driven pumps through check valves ----
  function stepVacuum(dt) {
    const each = e.rpm > 300 ? 4.9 * clamp((e.rpm - 300) / 650, 0, 1) : 0;
    vac.l = k.pumpL ? each : 0; vac.r = k.pumpR ? each : 0;
    const target = Math.max(vac.l, vac.r);
    vac.suction += (target - vac.suction) * Math.min(1, dt / 0.6);
    // the gyros spin up in under a minute (shortened here) and run down slowly
    vac.gyro += vac.suction > 4.2 ? (1 - vac.gyro) * Math.min(1, dt / 4) : -Math.min(vac.gyro, dt * (vac.suction > 2.5 ? 0.02 : 0.05));
  }
  // ---- the flight and the pitot-static lines ----
  function stepAir(dt) {
    if (air.script) air.script(dt, air, api);
    if (air.on) {
      air.altTrue += (air.vs / 60) * dt * (air.climbScale || 1); air.pitch = 1.5 + air.vs / 220;
      if (air.levelAt != null && ((air.vs > 0 && air.altTrue >= air.levelAt) || (air.vs < 0 && air.altTrue <= air.levelAt))) { air.altTrue = air.levelAt; air.vs = 0; air.levelAt = null; }
    }
    const trueAlt = air.on ? air.altTrue : 550;
    lines.psAmb = psAt(trueAlt);
    const rho = Math.pow(1 - 6.8756e-6 * trueAlt, 4.2559);
    lines.ptAmb = lines.psAmb + (air.on ? (0.5 * 1.225 * rho * Math.pow(air.tas * 0.514444, 2)) / 3386.39 : 0);
    // the pitot line: open, it carries total pressure; inlet blocked with the drain open, it bleeds down to outside static
    // pressure; inlet and drain blocked, whatever is in it stays trapped
    if (!k.pitotIn) lines.pt += (lines.ptAmb - lines.pt) * Math.min(1, dt / 0.25);
    else if (!k.pitotDrain) lines.pt += (lines.psAmb - lines.pt) * Math.min(1, dt / 2.5);
    // the static line: from the port, from the cabin through the alternate source (a little lower), or trapped
    if (c.altStatic > 0.5) lines.ps += (lines.psAmb - (air.on ? 0.03 : 0) - lines.ps) * Math.min(1, dt / 0.4);
    else if (!k.staticPort) lines.ps += (lines.psAmb - lines.ps) * Math.min(1, dt / 0.25);
    ind.ias = ktOf(lines.pt - lines.ps); if (ind.ias < 18) ind.ias = 0;
    ind.alt = altOf(lines.ps);
    // the VSI compares the line with the air in its case through a calibrated leak, so it lags (PHAK: 6 to 9 seconds)
    // (a climb or descent shown faster than real time shows the real rate, and the lag at the same speed-up)
    const sc = air.climbScale || 1, rate = ((ind.alt - ind.lastAlt) / Math.max(dt, 1e-3)) * 60 / sc; ind.lastAlt = ind.alt;
    ind.vsi += (clamp(rate, -2500, 2500) - ind.vsi) * Math.min(1, (dt * sc) / 2.2);
    // the gyro instruments: right while the gyros spin, wandering when they run down
    const good = vac.gyro > 0.55, tPitch = air.on ? air.pitch : 0, tBank = air.on ? air.bank : 0;
    if (good) { ind.driftB *= Math.exp(-dt * 0.5); ind.driftP *= Math.exp(-dt * 0.5); ind.driftH *= Math.exp(-dt * 0.3); }
    else { const w = (1 - vac.gyro); ind.driftB += dt * 1.6 * w * (air.on ? 1 : 0.6); ind.driftP -= dt * 0.5 * w; ind.driftH += dt * 2.5 * w * (air.on ? 1 : 0.3); }
    const restB = air.on ? 0 : 9, restP = air.on ? 0 : -4;
    ind.aiB = good ? tBank + ind.driftB : (air.on ? tBank * vac.gyro : 0) + clamp(ind.driftB, -40, 40) * (air.on ? 1 : 0) + (air.on ? 0 : restB * (1 - vac.gyro));
    ind.aiP = good ? tPitch + ind.driftP : (air.on ? tPitch * vac.gyro : 0) + clamp(ind.driftP, -12, 12) * (air.on ? 1 : 0) + (air.on ? 0 : restP * (1 - vac.gyro));
    ind.hi = air.hdg + (good ? ind.driftH : ind.driftH);
    // the turn coordinator is not vacuum-driven; with power it shows the turn
    ind.tc = el.bus && k.breakers.TURN && air.on ? clamp(air.bank / 20, -2, 2) : 0;
    // flaps move only with power (an electric motor), toward where the lever is
    if (el.bus && k.breakers.FLAP) { const d = c.flapLever - ind.flaps; ind.flaps += clamp(d, -dt * 3.2, dt * 3.2); }
    ind.fqL = el.bus ? clamp(k.fuelL / 26.5, 0, 1) : 0; ind.fqR = el.bus ? clamp(k.fuelR / 26.5, 0, 1) : 0;
  }
  function stepLamps() {
    const p = el.bus;
    ann.lowL = p && k.fuelL < 5; ann.lowR = p && k.fuelR < 5;
    ann.oil = p && e.oilP < 20; ann.vacL = p && vac.l < 3; ann.vacR = p && vac.r < 3; ann.volts = p && el.low;
  }
  // ---- per frame ----
  function step(dt, t) {
    if (frozen) return;
    stepElectric(dt); stepEngine(dt); stepVacuum(dt); stepAir(dt); stepLamps();
  }
  function afterStep(dt, t) {
    // after the model has eased its own properties: push this state into it
    const lit = (on) => (on ? 2.6 : 0), test = c.annTest > 0.5 && el.bus;
    if (lamps[0]) lamps[0].emissiveIntensity = lit(test || ann.lowL || ann.lowR);
    if (lamps[1]) lamps[1].emissiveIntensity = lit(test || ann.oil);
    if (lamps[2]) lamps[2].emissiveIntensity = lit(test || ann.vacL || ann.vacR);
    if (lamps[3]) lamps[3].emissiveIntensity = lit(test || ann.volts);
  }
  function push() {
    // the controls into the model's properties (the model eases them)
    const T = np.T;
    np.set('master', el.bus ? 1 : 0); np.set('avionics', c.avn); np.set('beacon', c.beacon); np.set('landing_light', c.land); np.set('taxi_light', c.taxi);
    np.set('nav_lights', c.nav); np.set('strobe', c.strobe); np.set('pitot_heat', c.pitotHeat); np.set('fuel_pump', c.pump);
    np.set('throttle', c.thr); np.set('mixture', c.mix); np.set('fuel_selector', c.sel); np.set('fuel_shutoff', c.shutoff);
    np.set('flaps', ind.flaps); np.set('trim', c.trim); np.set('parking_brake', c.park); np.set('cowl_lift', c.cowl); np.set('oil_door', c.oilDoor); np.set('dipstick', c.dipstick);
    np.set('fuel_L', k.fuelL); np.set('fuel_R', k.fuelR);
    np.set('airspeed', ind.ias); np.set('altitude', ind.alt); np.set('vspeed', ind.vsi); np.set('heading', ((ind.hi % 360) + 360) % 360);
    np.set('bank', ind.aiB); np.set('pitch', clamp(ind.aiP, -25, 25)); np.set('turn_rate', ind.tc); np.set('slip', 0);
    T.ignition = 0;
    // the parts this page drives itself
    const ease = (cur, tgt, r) => cur + (tgt - cur) * r;
    P.s_bat += (c.bat - P.s_bat) * 0.5; P.s_alt += (c.alt - P.s_alt) * 0.5; P.s_key = c.key; P.s_lever = c.flapLever;
    P.s_fqL = ease(P.s_fqL, ind.fqL, 0.08); P.s_fqR = ease(P.s_fqR, ind.fqR, 0.08);
    const pwr = el.bus ? 1 : 0;
    P.s_oilT = ease(P.s_oilT, pwr ? OILT(e.oilT) : 0, 0.1); P.s_oilP = ease(P.s_oilP, pwr ? OILP(e.oilP) : 0, 0.15);
    P.s_vac = vac.suction / 10; P.s_amp = pwr ? 0.5 + clamp(el.amps, -35, 35) / 70 : 0.5;
    P.s_egt = ease(P.s_egt, pwr ? e.egt : 0, 0.1); P.s_ff = ease(P.s_ff, pwr ? e.ff / 20 : 0, 0.15); P.s_rpm = e.rpm;
    P.prop_angle = e.crank % 360; np.wake();
  }

  // ---- scenarios: where a lesson or a question starts ----
  function setup(name, extra = {}) {
    Object.assign(c, { bat: 0, alt: 0, avn: 0, beacon: 0, land: 0, taxi: 0, nav: 0, strobe: 0, pitotHeat: 0, pump: 0, key: 0, thr: 0, mix: 0, sel: 0, shutoff: 0, flapLever: 0, trim: 0, park: 1, brakeL: 0, brakeR: 0, cabinHt: 0, cabinAir: 0, altStatic: 0, cowl: 0, oilDoor: 0, dipstick: 0, annTest: 0 });
    Object.assign(k, { fuelL: 20, fuelR: 20, oilQt: 7, primed: 0, altFail: false, altCB: true, overcharge: false, pumpL: true, pumpR: true, edp: true, magL: true, magR: true, magNoDrop: false, pitotIn: false, pitotDrain: false, staticPort: false, blockAt: null, crack: false });
    for (const b in k.breakers) k.breakers[b] = true;
    Object.assign(air, { on: false, altTrue: 4500, ias: 105, tas: 113, vs: 0, pitch: 1.5, bank: 0, hdg: 340, script: null, climbScale: 1, levelAt: null });
    Object.assign(e, { running: false, rpm: 0, starting: 0, sinceStart: 0, oilP: 0, oilT: 60, egt: 0, ff: 0, fires: 0 });
    Object.assign(el, { amps: 0, chg: 0 }); Object.assign(vac, { suction: 0, gyro: 0 }); Object.assign(ind, { driftB: 0, driftP: 0, driftH: 0, flaps: 0 });
    Object.assign(gl, GL0, extra.gl || {});
    frozen = false; timeScale = 1;
    const running = (rpmThr = 0.2) => { Object.assign(c, { bat: 1, alt: 1, avn: 1, beacon: 1, key: 3, mix: 1, thr: rpmThr }); e.rpm = 650 + rpmThr * 1700; Object.assign(e, { running: true, sinceStart: 600, oilP: 26 + (e.rpm / 2700) * 63, oilT: 120 + (e.rpm / 2700) * 75 + 10 }); vac.suction = 4.9; vac.gyro = 1; el.chg = 0.5; };
    if (name === 'cold') { /* everything off, engine stopped, parked */ }
    if (name === 'idle') running(0.2);
    if (name === 'runup') { running(0.68); c.park = 1; }
    if (name === 'cruise') { running(0.72); Object.assign(air, { on: true }); e.rpm = 1000 + 0.72 * 1750; Object.assign(c, { nav: 0, strobe: 1, beacon: 1 }); e.oilT = 178; e.oilP = 26 + (e.rpm / 2700) * 63; }
    for (const [key, v] of Object.entries(extra)) { if (key in c) c[key] = v; else if (key in k) k[key] = v; else if (key in air) air[key] = v; else if (key in e) e[key] = v; }
    // a throttle given with a running engine starts at its own RPM and oil readings
    if (e.running && 'thr' in extra) { e.rpm = (air.on ? 1000 + c.thr * 1750 : 650 + c.thr * 1700) * (c.mix < 0.4 ? 0.7 : 1); e.oilP = 26 + (e.rpm / 2700) * 63; e.oilT = 120 + (e.rpm / 2700) * 75 + (air.on ? -5 : 10); }
    if (!e.running) e.crank = 0;
    // settle the derived values at once, so a new scene does not open with needles swinging
    const trueAlt = air.on ? air.altTrue : 550; lines.psAmb = lines.ps = psAt(trueAlt);
    const rho = Math.pow(1 - 6.8756e-6 * trueAlt, 4.2559); lines.ptAmb = lines.pt = lines.ps + (air.on ? (0.5 * 1.225 * rho * Math.pow(air.tas * 0.514444, 2)) / 3386.39 : 0);
    ind.alt = ind.lastAlt = altOf(lines.ps); ind.ias = air.on ? ktOf(lines.pt - lines.ps) : 0; ind.vsi = air.on ? air.vs : 0; ind.hi = air.hdg; ind.flaps = c.flapLever;
    for (let i = 0; i < 20; i++) { stepElectric(0.05); stepVacuum(0.05); stepLamps(); }
    el.amps = el.altOnline ? 1.5 + el.chg * 1.6 : el.bus ? -el.load : 0;
    push(); Object.assign(P, { s_bat: c.bat, s_alt: c.alt, s_fqL: ind.fqL, s_fqR: ind.fqR, s_oilT: el.bus ? OILT(e.oilT) : 0, s_oilP: el.bus ? OILP(e.oilP) : 0, s_egt: el.bus ? e.egt : 0, s_ff: el.bus ? e.ff / 20 : 0 });
    A.place(air.on ? 'cruise' : 'ramp');
    notify('setup', name);
  }

  // ---- what the pilot can do ----
  const SETS = {
    key: [0, 1, 2, 3, 4], sel: [0, 1, 2], flapLever: [0, 10, 20, 30],
  };
  function set(key, v) {
    if (!(key in c)) return; if (key === 'alt' && v > 0.5 && c.bat < 0.5) c.bat = 1;   // the ALT half cannot go on without the BAT half
    if (key === 'bat' && v < 0.5) c.alt = 0;
    c[key] = v; notify(key, v);
  }
  function toggle(key) {
    if (SETS[key]) { const s = SETS[key], i = s.indexOf(c[key]); set(key, s[(i + 1) % s.length]); return; }
    if (key === 'thr' || key === 'mix') { set(key, c[key] > 0.5 ? 0 : 1); return; }
    set(key, c[key] > 0.5 ? 0 : 1);
  }

  const api = {
    c, k, air, e, el, vac, ann, ind, lines, gl,
    step: (dt, t) => { step(dt, t); push(); }, afterStep, setup, set, toggle,
    listen: (f) => { listeners.add(f); return () => listeners.delete(f); },
    freeze(v = true) { frozen = !!v; }, get frozen() { return frozen; },
    set timeScale(v) { timeScale = v; }, get timeScale() { return timeScale; },
    psAt, altOf, qOf, ktOf,
    // a reading as a pilot would name it
    read: {
      fuelL: () => (el.bus ? k.fuelL : null), fuelR: () => (el.bus ? k.fuelR : null), oilP: () => (el.bus ? e.oilP : null), oilT: () => (el.bus ? e.oilT : null),
      amps: () => (el.bus ? el.amps : 0), suction: () => vac.suction, rpm: () => e.rpm,
    },
  };
  return api;
}
