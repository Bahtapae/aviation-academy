// Test Yourself: the cockpit's switches and what they do. The pilot sets them in the checklist panel or by clicking the
// switch in the 3D cockpit; this state is the only truth: the engine starts only if the key, the fuel and the mixture
// allow it, the radio works only with the master and the avionics switches on, the gauges need power.
//
// From the Cessna 172S Information Manual (Revision 5, 19 July 2004), Section 4, read again for this stage:
//   Before Starting Engine (p. 4-11): seats and belts adjust and lock; brakes test and set; circuit breakers in; electrical
//   equipment off; avionics master OFF ("must be off during engine start to prevent possible damage to avionics"); fuel
//   selector BOTH; fuel shutoff ON (push full in).
//   Starting Engine, with battery (p. 4-12): throttle open 1/4 inch; mixture idle cutoff; propeller area clear; master ON;
//   flashing beacon ON; auxiliary fuel pump ON; mixture full rich until stable fuel flow is indicated (usually 3 to 5
//   seconds), then idle cutoff; auxiliary fuel pump OFF; ignition START (release when the engine starts); mixture advance
//   smoothly to RICH when the engine starts.
// The engine logic follows the Section 4 page (src/systems/sys.js): it fires on the starter when there is spark and fuel at
// the nozzles (primed, or the mixture open with pump pressure), and keeps running only with the mixture open. Flooding is
// not modelled. Times (priming, oil pressure rising) are estimates.
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const D2R = Math.PI / 180;
// where the needles sit on their dials (0 bottom of that half of the dial, 1 top), measured on the model (Section 4)
const pw = (pts) => (v) => { if (v <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (v <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]]; return a[1] + ((v - a[0]) / (b[0] - a[0])) * (b[1] - a[1]); } return pts.at(-1)[1]; };
const OILP = pw([[0, 0], [20, 0.12], [50, 0.4], [90, 0.63], [115, 0.88], [140, 1]]);
const OILT = pw([[40, 0], [100, 0.14], [245, 0.9], [280, 1]]);
const L = (x) => -D2R * (90 - (clamp(x, 0, 1) - 0.5) * 90), R = (x) => -D2R * (270 + (clamp(x, 0, 1) - 0.5) * 90);

export const KEY_POS = ['OFF', 'R', 'L', 'BOTH', 'START'];
export const SEL_POS = ['BOTH', 'LEFT', 'RIGHT'];

export function createSystems(np) {
  // the pilot's switches. key: 0 OFF, 1 R, 2 L, 3 BOTH, 4 START (springs back to BOTH). mix 0 idle cutoff .. 1 full rich.
  // sel: fuel selector 0 BOTH, 1 LEFT, 2 RIGHT. shutoff: 0 pushed in (ON), 1 pulled (OFF).
  const c = { master: 0, avn: 0, beacon: 0, pump: 0, nav: 0, taxi: 0, land: 0, strobe: 0, key: 0, mix: 0, sel: 0, shutoff: 0, clear: false };
  const k = { fuelL: 20, fuelR: 20, oilQt: 7 };     // what is in the airplane (the preflight sets it)
  const e = { running: false, starting: 0, primed: 0, fires: 0, sinceStart: 0, oilP: 0, oilT: 60, ff: 0, cranking: false, rpm: 0, startedAt: null, avnAtStart: false };
  const log = [];                                     // things worth telling the pilot about (avionics on during the start...)
  const bus = () => c.master > 0.5;
  const avBus = () => bus() && c.avn > 0.5;

  function fuelAtEngine() {
    if (c.shutoff > 0.5) return false;
    const tank = c.sel === 1 ? k.fuelL : c.sel === 2 ? k.fuelR : k.fuelL + k.fuelR;
    if (tank <= 0.05) return false;
    return e.rpm > 150 || (c.pump > 0.5 && bus());       // the engine-driven pump while it turns, or the electric auxiliary pump
  }
  // one fixed step. throttle from the pilot's hands; rpm from the flight model. Returns what the flight model needs.
  function step(h, throttle, rpm) {
    e.rpm = rpm;
    const starter = c.key === 4 && bus();
    e.cranking = starter && !e.running;
    if (!e.running && c.pump > 0.5 && bus() && c.mix > 0.5 && c.shutoff < 0.5) e.primed = Math.min(12, e.primed + h);
    else if (!e.running) e.primed = Math.max(0, e.primed - h * 0.004);
    if (starter) {
      e.starting += h;
      if (e.starting < h * 1.5 && avBus()) { e.avnAtStart = true; log.push({ kind: 'avn-start', t: e.sinceStart }); }
      const fuel = e.primed > 2 || (c.mix > 0.15 && fuelAtEngine());
      if (!e.running && fuel && e.starting > 1.2 && rpm > 150) { e.running = true; e.sinceStart = 0; e.fires = 0; e.startedAt = performance.now(); log.push({ kind: 'started' }); }
    } else e.starting = 0;
    if (e.running) {
      e.sinceStart += h;
      const fed = c.mix > 0.08 && fuelAtEngine();
      // after a primed start the pilot has a few seconds to bring the mixture in (the POH: "advance smoothly to RICH when engine starts")
      if (!fed) { e.fires += h; if (e.fires > (e.sinceStart < 12 ? 8 : 1.6)) { e.running = false; log.push({ kind: fed ? 'stopped' : c.mix <= 0.08 ? 'mixture' : 'fuel' }); } } else e.fires = 0;
      if (c.key === 0) { e.running = false; log.push({ kind: 'key-off' }); }
      if (e.primed > 0) e.primed = 0;
    }
    // oil pressure comes up within seconds of a start and follows rpm; fuel flow shows while priming and running
    const pT = e.running ? clamp(26 + (rpm / 2700) * 63, 0, 95) * clamp(k.oilQt / 4.5, 0.1, 1) : 0;
    e.oilP += (pT - e.oilP) * Math.min(1, h / (pT > e.oilP ? 2.5 : 1.2));
    const tT = e.running ? 120 + (rpm / 2700) * 75 : 60; e.oilT += (tT - e.oilT) * Math.min(1, h / 90);
    const ffT = e.running ? clamp((rpm / 2700) * 11 * clamp(c.mix * 1.25, 0.3, 1.1), 0, 18) : (c.pump > 0.5 && bus() && c.mix > 0.5 && c.shutoff < 0.5 ? 6 : 0);
    e.ff += (ffT - e.ff) * Math.min(1, h / 0.8);
    // fuel burns from the selected tanks (gallons per hour from the flow)
    if (e.running) { const burn = (e.ff / 3600) * h; if (c.sel === 1) k.fuelL = Math.max(0, k.fuelL - burn); else if (c.sel === 2) k.fuelR = Math.max(0, k.fuelR - burn); else { k.fuelL = Math.max(0, k.fuelL - burn / 2); k.fuelR = Math.max(0, k.fuelR - burn / 2); } }
    return { fire: e.running && c.mix > 0.02, starter: starter };
  }

  // ---- the 3D cockpit shows the switches and gauges as they are
  np.override('Oil_Temp_Pressure_Gauge_Needle_Pressure', [{ i: 1, f: (p) => R(p.s_oilP) }]);
  np.override('Oil_Temp_Pressure_Gauge_Needle_Temp', [{ i: 1, f: (p) => L(p.s_oilT) }]);
  np.override('Fuel_Quantity_Gauge_Needle_L', [{ i: 1, f: (p) => L(p.s_fqL) }]);
  np.override('Fuel_Quantity_Gauge_Needle_R', [{ i: 1, f: (p) => R(p.s_fqR) }]);
  np.override('EGT_Fuel_Flow_Gauge_Needle_Fuel_Flow', [{ i: 1, f: (p) => R(p.s_ff) }]);
  Object.assign(np.P, { s_oilP: 0, s_oilT: 0, s_fqL: 0, s_fqR: 0, s_ff: 0 });
  function show() {
    const P = np.P, T = np.T, pwr = bus();
    const set = (key, v) => { if (T[key] !== v) { T[key] = v; } };
    set('master', c.master); set('avionics', c.avn); set('beacon', c.beacon); set('fuel_pump', c.pump); set('nav_lights', c.nav); set('taxi_light', c.taxi); set('landing_light', c.land); set('strobe', c.strobe);
    set('ignition', c.key); set('mixture', c.mix); set('fuel_selector', c.sel); set('fuel_shutoff', c.shutoff);
    // gauges: the fuel quantity gauges are electric (no power: they rest at the bottom); oil pressure and temperature, fuel flow
    P.s_fqL = pwr ? clamp(k.fuelL / 26.5, 0, 1) * 0.92 + 0.04 : 0; P.s_fqR = pwr ? clamp(k.fuelR / 26.5, 0, 1) * 0.92 + 0.04 : 0;
    P.s_oilP = OILP(e.oilP); P.s_oilT = OILT(e.oilT); P.s_ff = pwr ? clamp(e.ff / 18, 0, 1) : 0;
    np.wake();
  }

  // ---- what each checklist line and clickable switch does
  const toggles = { master: 'master', avn: 'avn', beacon: 'beacon', pump: 'pump', nav: 'nav', taxi: 'taxi', land: 'land', strobe: 'strobe' };
  function toggle(id) { if (toggles[id]) c[id] = c[id] > 0.5 ? 0 : 1; }
  function set(id, v) { c[id] = v; }
  // a click on a part of the 3D cockpit: which switch it is
  const PARTS = {
    Master_Switch_BAT: 'master', Master_Switch_ALT: 'master', Avionics_Master_BUS1: 'avn', Avionics_Master_BUS2: 'avn', Beacon_Switch: 'beacon', Fuel_Pump_Switch: 'pump',
    Nav_Lights_Switch: 'nav', Taxi_Light_Switch: 'taxi', Landing_Light_Switch: 'land', Strobe_Lights_Switch: 'strobe', Ignition_Key: 'key', Ignition_Switch: 'key',
    Mixture: 'mix', Fuel_Selector_Handle: 'sel', Fuel_Shutoff_Valve_Knob: 'shutoff', Parking_Brake_Handle: 'park', Throttle: 'thr',
  };
  return {
    c, k, e, log, step, show, toggle, set, PARTS, bus, avBus, fuelAtEngine,
    // a state for a start with the engine already running (the flying starts of Stage 1)
    running() { Object.assign(c, { master: 1, avn: 1, beacon: 1, pump: 0, nav: 1, taxi: 0, land: 0, strobe: 0, key: 3, mix: 1, sel: 0, shutoff: 0, clear: true }); Object.assign(e, { running: true, starting: 0, primed: 0, fires: 0, sinceStart: 60, oilP: 60, oilT: 150, ff: 3, startedAt: null, avnAtStart: false }); log.length = 0; },
    // cold and dark, as the airplane is found on the ramp
    cold(fuelL = 20, fuelR = 20, oilQt = 7) { Object.assign(c, { master: 0, avn: 0, beacon: 0, pump: 0, nav: 0, taxi: 0, land: 0, strobe: 0, key: 0, mix: 0, sel: 0, shutoff: 0, clear: false }); Object.assign(k, { fuelL, fuelR, oilQt }); Object.assign(e, { running: false, starting: 0, primed: 0, fires: 0, sinceStart: 0, oilP: 0, oilT: 60, ff: 0, startedAt: null, avnAtStart: false }); log.length = 0; },
  };
}
