// The second airplane on the ramp: the Aviationary Cessna 172S modelled in Blender. A switch under the title flies
// the camera between the two airplanes; the panel and clicks on the airplane itself work every door, control and switch.
import * as THREE from 'three';
import { loadPlane2, npWorld, NP_POS } from './plane2.js';
import { clamp, deg } from './util.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function initAviationary(ctx) {
  const { scene, world, rig, items, prepItem, pose, playPath, routeTo, toExplore, exploring, seated, getOut, sounds, toast, blockers } = ctx;
  const $ = (s, r = document) => r.querySelector(s);
  const sw = $('#np-switch'), panel = $('#np-panel'), body = $('#np-body'), status = $('#np-status');
  let np = null, active = false, loading = null;

  // ---- camera spots around the new airplane ----
  const spot = (p, t) => ({ ...pose(p, t), target: t });
  const C = (s, h, r) => npWorld(s, h, r);
  const SPOTS = {
    walk: spot(C(4.7, 1.62, -3.5), C(2.5, 1.2, -0.2)),
    nose: spot(C(-1.8, 1.5, -2.0), C(0.3, 1.2, 0)),
    engine: spot(C(-0.85, 2.15, -1.55), C(0.6, 1.25, 0)),
    wing: spot(C(1.6, 1.65, -6.3), C(2.7, 1.95, -3.6)),
    tail: spot(C(11.3, 2.2, -3.9), C(7.4, 1.5, 0)),
    baggage: spot(C(4.7, 1.55, -2.5), C(4.15, 1.2, -0.4)),
    whole: spot(C(-3.4, 3.4, 8.8), C(3.2, 1.1, 0)),
  };
  const DOOR_OUT = { ...pose(C(2.6, 1.72, -1.5), C(2.4, 1.3, -0.2)) };
  const SEAT = { pos: C(2.74, 1.74, -0.258), yaw: 0, pitch: -13 * deg };
  const inCabin = () => Math.abs(rig.pos.z - NP_POS.z) < 0.62 && rig.pos.x < -1.6 && rig.pos.x > -4.2 && rig.pos.y < 2.15;
  const leaveCabin = () => (inCabin() ? [{ pos: rig.pos.clone(), yaw: rig.yaw, pitch: rig.pitch, speed: 0.5 }, { pos: C(2.7, 1.74, -0.75), yaw: -95 * deg, pitch: -8 * deg, speed: 0.6 }, { ...DOOR_OUT, speed: 0.9 }] : null);
  function fly(name) {
    if (!np || ctx.moving()) return;
    if (seated()) { getOut(() => { toExplore(); fly(name); }); return; }
    if (!exploring()) return;
    if (name === 'cockpit') {
      if (np.T.door_L < 0.5) { np.set('door_L', 1); sounds.latch(); }
      const out = leaveCabin(); if (out) return; // already inside
      const keys = routeTo({ ...DOOR_OUT }, C(2.4, 1.3, -0.2), 3);
      keys[keys.length - 1].speed = 0.8;
      setTimeout(() => playPath([...keys, { pos: C(2.7, 1.76, -0.78), yaw: 60 * deg, pitch: -10 * deg, speed: 0.6 }, { pos: C(2.72, 1.76, -0.45), yaw: 18 * deg, pitch: -11 * deg, speed: 0.5 }, { ...SEAT, speed: 0.4 }], { onEnd: () => { toExplore(); toast('You are in the left seat of the Aviationary 172S. Drag to look around; the controls in the panel and the switches in front of you all work.', 5200); } }), np.P.door_L > 0.6 ? 0 : 900);
      return;
    }
    const s = SPOTS[name], out = leaveCabin();
    if (out) { if (np.T.door_L < 0.5) np.set('door_L', 1); playPath([...out, ...routeTo(s, s.target, 4).slice(1)], { onEnd: toExplore }); return; }
    playPath(routeTo(s, s.target, 4.5), { onEnd: toExplore });
  }

  // ---- the panel ----
  const TOG = (k, label, opts = {}) => ({ type: 'tog', k, label, ...opts });
  const SL = (k, label, fmt, opts = {}) => ({ type: 'sl', k, label, fmt, ...opts });
  const SEG = (k, label, choices) => ({ type: 'seg', k, label, choices });
  const pct = (v) => Math.round(v * 100) + '%';
  const SECTIONS = [
    { title: 'Doors and hatches', open: true, rows: [TOG('door_L', 'Pilot door'), TOG('door_R', 'Passenger door'), TOG('window_L', 'Pilot window'), TOG('window_R', 'Passenger window'), TOG('baggage_door', 'Baggage door'),
      TOG('oil_door', 'Oil door'), TOG('cowl_lift', 'Upper cowling'), TOG('dipstick', 'Oil dipstick'), TOG('fuel_cap_L', 'Left fuel cap'), TOG('fuel_cap_R', 'Right fuel cap'), TOG('glovebox', 'Glovebox')] },
    { title: 'Flight controls', rows: [SL('yoke_pitch', 'Control wheel, push or pull', (v) => (v > 0.02 ? 'Pull ' + pct(v) : v < -0.02 ? 'Push ' + pct(-v) : 'Neutral'), { step: 0.01 }),
      SL('yoke_roll', 'Control wheel, turn', (v) => (v > 0.02 ? 'Right ' + pct(v) : v < -0.02 ? 'Left ' + pct(-v) : 'Level'), { step: 0.01 }),
      SL('rudder', 'Rudder pedals', (v) => (v > 0.02 ? 'Right ' + pct(v) : v < -0.02 ? 'Left ' + pct(-v) : 'Neutral'), { step: 0.01 }),
      SEG('flaps', 'Flaps', [[0, 'UP'], [10, '10°'], [20, '20°'], [30, 'FULL']]),
      SL('trim', 'Elevator trim', (v) => (Math.abs(v) < 0.04 ? 'Takeoff' : v > 0 ? 'Nose up ' + pct(v) : 'Nose down ' + pct(-v)), { step: 0.01 }),
      { type: 'btn', label: 'Center the controls', run: () => { for (const k of ['yoke_pitch', 'yoke_roll', 'rudder', 'trim']) np.set(k, 0); } }] },
    { title: 'Engine and fuel', rows: [{ type: 'eng' }, TOG('master', 'Master (BAT and ALT)'), TOG('avionics', 'Avionics master'), TOG('fuel_pump', 'Fuel pump'),
      SEG('ignition', 'Ignition key', [[0, 'OFF'], [1, 'R'], [2, 'L'], [3, 'BOTH'], [4, 'START']]),
      SEG('fuel_selector', 'Fuel selector', [[1, 'LEFT'], [0, 'BOTH'], [2, 'RIGHT'], [3, 'OFF']]),
      TOG('fuel_shutoff', 'Fuel shutoff pulled (off)'),
      SL('mixture', 'Mixture', (v) => (v < 0.03 ? 'Idle cut-off' : v > 0.97 ? 'Full rich' : pct(v)), { step: 0.01 }),
      SL('throttle', 'Throttle', (v) => (v < 0.03 ? 'Idle' : v > 0.97 ? 'Full' : pct(v)), { step: 0.01 }),
      { type: 'btn', label: 'Start the engine for me', run: autoStart }, { type: 'btn', label: 'Shut it down', run: shutdown }] },
    { title: 'Lights', rows: [TOG('beacon', 'Beacon'), TOG('landing_light', 'Landing light'), TOG('taxi_light', 'Taxi light'), TOG('nav_lights', 'Nav lights'), TOG('strobe', 'Strobes'), TOG('pitot_heat', 'Pitot heat'),
      { type: 'note', text: 'Lights need the master switch on.' }] },
    { title: 'Cabin', rows: [SL('seat_pilot', 'Pilot seat', (v) => (v < 0.02 ? 'Forward' : v > 0.98 ? 'Back' : pct(v) + ' back'), { step: 0.01 }), SL('seat_copilot', 'Passenger seat', (v) => (v < 0.02 ? 'Forward' : v > 0.98 ? 'Back' : pct(v) + ' back'), { step: 0.01 }),
      TOG('seatback_pilot', 'Recline pilot seat'), TOG('seatback_copilot', 'Recline passenger seat'), TOG('sun_visor_L', 'Pilot sun visor'), TOG('sun_visor_R', 'Passenger sun visor'),
      TOG('vent_L', 'Left air vent'), TOG('vent_R', 'Right air vent'), TOG('parking_brake', 'Parking brake')] },
    { title: 'Instruments', rows: [{ type: 'note', text: 'The airplane is parked, so these make the gauges show what they would in flight.' },
      SL('airspeed', 'Airspeed', (v) => Math.round(v) + ' kt', { step: 1 }), SL('altitude', 'Altitude', (v) => Math.round(v).toLocaleString('en-US') + ' ft', { step: 10 }),
      SL('vspeed', 'Vertical speed', (v) => (v > 0 ? '+' : '') + Math.round(v) + ' ft/min', { step: 10 }), SL('heading', 'Heading', (v) => String(Math.round(v) % 360).padStart(3, '0') + '°', { step: 1 }),
      SL('bank', 'Bank', (v) => Math.round(Math.abs(v)) + '° ' + (v > 0.5 ? 'right' : v < -0.5 ? 'left' : ''), { step: 1 }), SL('pitch', 'Pitch', (v) => Math.round(Math.abs(v)) + '° ' + (v > 0.5 ? 'up' : v < -0.5 ? 'down' : ''), { step: 1 }),
      SL('turn_rate', 'Turn rate', (v) => (Math.abs(v) < 0.03 ? 'None' : (v > 0 ? 'Right ' : 'Left ') + pct(Math.abs(v)) + ' of standard'), { step: 0.01 }), SL('slip', 'Ball (slip or skid)', (v) => (Math.abs(v) < 0.03 ? 'Centered' : (v > 0 ? 'Right ' : 'Left ') + pct(Math.abs(v))), { step: 0.01 }),
      SL('obs1', 'NAV 1 course (OBS)', (v) => String(Math.round(v) % 360).padStart(3, '0') + '°', { step: 1 }), SL('cdi1', 'NAV 1 needle', (v) => (Math.abs(v) < 0.03 ? 'Centered' : (v > 0 ? 'Right ' : 'Left ') + pct(Math.abs(v))), { step: 0.01 }),
      SL('gs1', 'Glideslope needle', (v) => (Math.abs(v) < 0.03 ? 'Centered' : (v > 0 ? 'Up ' : 'Down ') + pct(Math.abs(v))), { step: 0.01 }), SL('obs2', 'NAV 2 course (OBS)', (v) => String(Math.round(v) % 360).padStart(3, '0') + '°', { step: 1 }),
      SL('cdi2', 'NAV 2 needle', (v) => (Math.abs(v) < 0.03 ? 'Centered' : (v > 0 ? 'Right ' : 'Left ') + pct(Math.abs(v))), { step: 0.01 }),
      SL('fuel_L', 'Fuel in the left tank', (v) => v.toFixed(1) + ' gal', { step: 0.5 }), SL('fuel_R', 'Fuel in the right tank', (v) => v.toFixed(1) + ' gal', { step: 0.5 }),
      { type: 'btn', label: 'Show a climbing turn', run: () => Object.entries({ airspeed: 85, altitude: 3500, vspeed: 500, heading: 120, bank: 20, pitch: 6, turn_rate: 1, slip: 0, master: 1 }).forEach(([k, v]) => np.set(k, v)) },
      { type: 'btn', label: 'Back to parked', run: () => ['airspeed', 'altitude', 'vspeed', 'bank', 'pitch', 'turn_rate', 'slip', 'cdi1', 'gs1', 'cdi2'].forEach((k) => np.set(k, 0)) }] },
  ];
  const uiRows = [];
  function buildPanel() {
    let h = '';
    SECTIONS.forEach((s, si) => {
      h += `<details${s.open ? ' open' : ''}><summary>${esc(s.title)}</summary><div class="np-rows">`;
      s.rows.forEach((r, ri) => {
        const id = `np-${si}-${ri}`;
        if (r.type === 'tog') h += `<button class="np-tog" id="${id}" aria-pressed="false">${esc(r.label)}</button>`;
        else if (r.type === 'sl') { const m = np.meta[r.k]; h += `<label class="np-sl" for="${id}"><span>${esc(r.label)}</span><output id="${id}-o"></output><input type="range" id="${id}" min="${m.min}" max="${m.max}" step="${r.step}"></label>`; }
        else if (r.type === 'seg') h += `<div class="np-seg" role="group" aria-label="${esc(r.label)}"><span>${esc(r.label)}</span><div>${r.choices.map(([v, l], ci) => `<button id="${id}-${ci}" data-v="${v}" aria-pressed="false">${esc(l)}</button>`).join('')}</div></div>`;
        else if (r.type === 'btn') h += `<button class="np-btn" id="${id}">${esc(r.label)}</button>`;
        else if (r.type === 'note') h += `<p class="np-note">${esc(r.text)}</p>`;
        else if (r.type === 'eng') h += `<p class="np-eng" id="${id}" aria-live="polite"></p>`;
        uiRows.push({ r, id });
      });
      h += '</div></details>';
    });
    body.innerHTML = h;
    for (const { r, id } of uiRows) {
      const el = document.getElementById(id);
      if (r.type === 'tog') el.addEventListener('click', () => { toggle(r.k); });
      else if (r.type === 'sl') el.addEventListener('input', () => { np.set(r.k, +el.value); });
      else if (r.type === 'seg') r.choices.forEach(([v], ci) => document.getElementById(`${id}-${ci}`).addEventListener('click', () => { np.set(r.k, v); sounds.detent(); }));
      else if (r.type === 'btn') el.addEventListener('click', () => { r.run(); sounds.detent(); });
    }
    sync(true);
  }
  function toggle(k) {
    const on = np.T[k] < 0.5; np.set(k, on ? 1 : 0);
    if (/door|window|glovebox/.test(k)) on ? sounds.latch() : sounds.close(); else if (/^(master|avionics|fuel_pump|beacon|landing_light|taxi_light|nav_lights|strobe|pitot_heat)$/.test(k)) { sounds.switch(); if (k === 'master') { sounds.relay(); sounds.gyro(on); } } else sounds.detent();
  }
  function engineText() {
    const P = np.P, e = np.eng;
    if (e.running) return `Running at ${Math.round(P.rpm / 10) * 10} rpm`;
    if (Math.round(np.T.ignition) === 4) return np.T.master < 0.5 ? 'The starter needs the master switch on' : 'Cranking…';
    if (P.rpm > 30) return 'Winding down';
    return 'Stopped';
  }
  let lastSync = 0;
  function sync(force) {
    if (!np) return;
    for (const { r, id } of uiRows) {
      const el = document.getElementById(id);
      if (r.type === 'tog') el.setAttribute('aria-pressed', np.T[r.k] > 0.5);
      else if (r.type === 'sl') { if (force || document.activeElement !== el) el.value = np.T[r.k]; document.getElementById(id + '-o').textContent = r.fmt(np.P[r.k]); }
      else if (r.type === 'seg') r.choices.forEach(([v], ci) => document.getElementById(`${id}-${ci}`).setAttribute('aria-pressed', Math.round(np.T[r.k]) === v));
      else if (r.type === 'eng') el.textContent = engineText();
    }
  }
  function autoStart() {
    const steps = [['fuel_selector', 0], ['fuel_shutoff', 0], ['mixture', 1], ['throttle', 0.15], ['master', 1], ['beacon', 1], ['avionics', 0], ['ignition', 4]];
    steps.forEach(([k, v], i) => setTimeout(() => { if (!np) return; np.set(k, v); (k === 'master' ? sounds.switch() : sounds.detent()); if (k === 'master') sounds.relay(); }, i * 380));
    setTimeout(() => { if (np.eng.running) { np.set('avionics', 1); np.set('nav_lights', 1); toast('Engine running. Mixture rich, throttle cracked, avionics on.'); } }, steps.length * 380 + 2600);
  }
  function shutdown() { np.set('avionics', 0); setTimeout(() => np.set('mixture', 0), 300); setTimeout(() => { np.set('ignition', 0); np.set('beacon', 0); np.set('nav_lights', 0); np.set('strobe', 0); np.set('landing_light', 0); np.set('taxi_light', 0); }, 2600); setTimeout(() => np.set('master', 0), 3000); }
  function setAll(open) {
    for (const k of ['door_L', 'door_R', 'window_L', 'window_R', 'baggage_door', 'oil_door', 'cowl_lift', 'dipstick', 'fuel_cap_L', 'fuel_cap_R', 'glovebox']) np.set(k, open ? 1 : 0);
    open ? sounds.latch() : sounds.close();
  }

  // ---- clicking and dragging parts on the airplane ----
  function addItems() {
    const when = () => active && exploring();
    const tog = (k, name, open, shut) => ({ click: () => toggle(k), info: () => (np.T[k] > 0.5 ? shut : open), name });
    const defs = [
      ['Door_L', tog('door_L', 'Pilot door', 'Click to open', 'Click to close')], ['Door_R', tog('door_R', 'Passenger door', 'Click to open', 'Click to close')],
      ['Door_Window_L', tog('window_L', 'Pilot door window', 'Click to open the window', 'Click to close the window')], ['Door_Window_R', tog('window_R', 'Passenger door window', 'Click to open the window', 'Click to close the window')],
      ['Baggage_Door', tog('baggage_door', 'Baggage door', 'Click to open', 'Click to close')], ['Oil_Door', tog('oil_door', 'Oil access door', 'Click to open', 'Click to close')],
      ['Cowl_Upper', tog('cowl_lift', 'Upper cowling', 'Click to lift it off', 'Click to put it back')], ['Oil_Dipstick', tog('dipstick', 'Oil dipstick', 'Click to pull it out', 'Click to put it back')],
      ['Fuel_Cap_L', tog('fuel_cap_L', 'Left fuel cap', 'Click to take it off', 'Click to put it back')], ['Fuel_Cap_R', tog('fuel_cap_R', 'Right fuel cap', 'Click to take it off', 'Click to put it back')],
      ['Glovebox_Door', tog('glovebox', 'Glovebox', 'Click to open', 'Click to close')], ['Sun_Visor_L', tog('sun_visor_L', 'Sun visor', 'Click to fold it down', 'Click to put it up')], ['Sun_Visor_R', tog('sun_visor_R', 'Sun visor', 'Click to fold it down', 'Click to put it up')],
      ['Air_Vent_L', tog('vent_L', 'Air vent', 'Click to pull it open', 'Click to push it closed')], ['Air_Vent_R', tog('vent_R', 'Air vent', 'Click to pull it open', 'Click to push it closed')],
      ['Seat_Pilot_Back', tog('seatback_pilot', 'Pilot seat back', 'Click to recline', 'Click to sit up')], ['Seat_Copilot_Back', tog('seatback_copilot', 'Passenger seat back', 'Click to recline', 'Click to sit up')],
      ['Parking_Brake_Handle', tog('parking_brake', 'Parking brake', 'Click to set', 'Click to release')], ['Fuel_Shutoff_Valve_Knob', tog('fuel_shutoff', 'Fuel shutoff valve', 'Click to pull it (fuel off)', 'Click to push it in (fuel on)')],
      ['Master_Switch_BAT', tog('master', 'Master switch, battery', 'OFF, click for ON', 'ON, click for OFF')], ['Master_Switch_ALT', tog('master', 'Master switch, alternator', 'OFF, click for ON', 'ON, click for OFF')],
      ['Avionics_Master_BUS1', tog('avionics', 'Avionics master', 'OFF, click for ON', 'ON, click for OFF')], ['Avionics_Master_BUS2', tog('avionics', 'Avionics master', 'OFF, click for ON', 'ON, click for OFF')],
      ['Fuel_Pump_Switch', tog('fuel_pump', 'Fuel pump', 'OFF, click for ON', 'ON, click for OFF')], ['Beacon_Switch', tog('beacon', 'Beacon', 'OFF, click for ON', 'ON, click for OFF')],
      ['Landing_Light_Switch', tog('landing_light', 'Landing light', 'OFF, click for ON', 'ON, click for OFF')], ['Taxi_Light_Switch', tog('taxi_light', 'Taxi light', 'OFF, click for ON', 'ON, click for OFF')],
      ['Nav_Lights_Switch', tog('nav_lights', 'Nav lights', 'OFF, click for ON', 'ON, click for OFF')], ['Strobe_Lights_Switch', tog('strobe', 'Strobes', 'OFF, click for ON', 'ON, click for OFF')], ['Pitot_Heat_Switch', tog('pitot_heat', 'Pitot heat', 'OFF, click for ON', 'ON, click for OFF')],
      ['Ignition_Key', { name: 'Ignition key', click: () => { np.set('ignition', (Math.round(np.T.ignition) + 1) % 5); sounds.detent(); }, info: () => ['OFF', 'R', 'L', 'BOTH', 'START'][Math.round(np.T.ignition)] + ', click to turn' }],
      ['Fuel_Selector_Handle', { name: 'Fuel selector', click: () => { const order = [1, 0, 2, 3], i = order.indexOf(Math.round(np.T.fuel_selector)); np.set('fuel_selector', order[(i + 1) % 4]); sounds.detent(); }, info: () => ['BOTH', 'LEFT', 'RIGHT', 'OFF'][Math.round(np.T.fuel_selector)] + ', click to turn' }],
      ['Flap_Selector_Lever', { name: 'Flap lever', click: () => { np.set('flaps', (Math.round(np.T.flaps / 10) * 10 + 10) % 40); sounds.detent(); }, info: () => `Set ${np.T.flaps >= 30 ? 'FULL' : Math.round(np.T.flaps) + '°'}, flaps at ${Math.round(np.P.flaps)}°` }],
      ['Throttle', { name: 'Throttle', drag: (dx, dy) => np.set('throttle', np.T.throttle - dy * 0.004), info: () => (np.T.throttle < 0.03 ? 'Idle' : pct(np.T.throttle)) + ', drag to move' }],
      ['Mixture', { name: 'Mixture', drag: (dx, dy) => np.set('mixture', np.T.mixture - dy * 0.004), info: () => (np.T.mixture < 0.03 ? 'Idle cut-off' : np.T.mixture > 0.97 ? 'Full rich' : pct(np.T.mixture)) + ', drag to move' }],
      ['Elevator_Trim_Wheel', { name: 'Elevator trim wheel', drag: (dx, dy) => np.set('trim', np.T.trim - dy * 0.006), info: () => (Math.abs(np.T.trim) < 0.04 ? 'Takeoff setting' : np.T.trim > 0 ? 'Nose up' : 'Nose down') }],
      ['Control_Wheel_L', { name: 'Control wheel', drag: yokeDrag, dbl: true, info: () => 'Drag to push, pull and turn' }], ['Control_Wheel_R', { name: 'Control wheel (right seat)', drag: yokeDrag, info: () => 'Linked to the left one' }],
      ['Aileron_L', { name: 'Left aileron', drag: (dx, dy) => np.set('yoke_roll', np.T.yoke_roll + dy * 0.006), info: () => 'Drag up or down; the control wheels turn with it' }],
      ['Aileron_R', { name: 'Right aileron', drag: (dx, dy) => np.set('yoke_roll', np.T.yoke_roll - dy * 0.006), info: () => 'Drag up or down; the control wheels turn with it' }],
      ['Elevator_L', { name: 'Elevator', drag: (dx, dy) => np.set('yoke_pitch', np.T.yoke_pitch - dy * 0.006), info: () => 'Drag up or down; the control wheels move with it' }], ['Elevator_R', { name: 'Elevator', drag: (dx, dy) => np.set('yoke_pitch', np.T.yoke_pitch - dy * 0.006), info: () => 'Drag up or down' }],
      ['Elevator_Trim_Tab', { name: 'Trim tab', drag: (dx, dy) => np.set('trim', np.T.trim + dy * 0.006), info: () => 'Drag up or down; the trim wheel turns with it' }],
      ['Rudder', { name: 'Rudder', drag: (dx) => np.set('rudder', np.T.rudder - dx * 0.006), info: () => 'Drag sideways; the pedals and nosewheel move with it' }],
      ['Flap_L', { name: 'Left flap', click: () => { np.set('flaps', (Math.round(np.T.flaps / 10) * 10 + 10) % 40); sounds.detent(); }, info: () => `At ${Math.round(np.P.flaps)}°, click for the next notch` }],
      ['Flap_R', { name: 'Right flap', click: () => { np.set('flaps', (Math.round(np.T.flaps / 10) * 10 + 10) % 40); sounds.detent(); }, info: () => `At ${Math.round(np.P.flaps)}°, click for the next notch` }],
      ['Rudder_Pedal_Pilot_Left', { name: 'Left rudder pedal', press: (on) => np.set('rudder', on ? -1 : 0), info: () => 'Hold to press' }], ['Rudder_Pedal_Pilot_Right', { name: 'Right rudder pedal', press: (on) => np.set('rudder', on ? 1 : 0), info: () => 'Hold to press' }],
    ];
    for (const [node, d] of defs) {
      const obj = np.byName(node); if (!obj) continue;
      const it = { id: 'np-' + node, obj, np: true, when, ...d }; prepItem(it); items.push(it);
    }
  }
  function yokeDrag(dx, dy) { np.set('yoke_pitch', np.T.yoke_pitch - dy * 0.0055); np.set('yoke_roll', np.T.yoke_roll + dx * 0.005); }

  // ---- shadows and ground contact ----
  const sunHome = world.sun.target.position.clone(), sunOff = world.sun.position.clone().sub(sunHome);
  function contactShadows() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'), S = 512 / 12, X = (x) => (x + 9) * S, Z = (z) => (z + 6) * S; // x -9..3, z -6..6 around the tie-down
    const blob = (x, z, rx, rz, a) => { g.save(); g.translate(X(x), Z(z)); g.scale(rx * S, rz * S); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(0.5, `rgba(0,0,0,${a * 0.5})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); };
    for (let i = 0; i <= 20; i++) { const t = i / 20; blob(-0.6 - t * 7, 0, 0.55 + 0.25 * Math.sin(t * Math.PI), 0.7 - 0.4 * t, 0.2 * (1 - t * 0.75)); }
    for (const nm of ['Main_Tire_L', 'Main_Tire_R', 'Nose_Tire']) { const n = np.byName(nm); if (!n) continue; const p = n.getWorldPosition(V(0, 0, 0)); blob(p.x, p.z - NP_POS.z, 0.36, 0.26, 0.5); blob(p.x, p.z - NP_POS.z, 0.14, 0.1, 0.75); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
    m.rotation.x = -Math.PI / 2; m.position.set(-3, 0.003, NP_POS.z); m.renderOrder = 1; scene.add(m);
  }

  // ---- switching between the airplanes ----
  function setActive(on, go = true) {
    active = on; document.body.classList.toggle('np-on', on);
    sw.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.np === '1') === on)));
    panel.hidden = !on;
    if (on) { ensureLoaded().then(() => { if (go && active) fly('walk'); }); }
    else if (go) { if (seated()) return; ctx.goHome(); }
    ctx.refreshUI();
  }
  function ensureLoaded() {
    if (np) return Promise.resolve(np);
    if (loading) return loading;
    status.hidden = false; status.textContent = 'Loading the new model (about 2 MB)…';
    loading = loadPlane2({ base: 'models/' }).then((m) => {
      np = m; scene.add(np.group); blockers.push(np.merged);
      addItems(); contactShadows(); buildPanel(); status.hidden = true; window.__np = np;
      return np;
    }).catch((e) => { console.error(e); status.textContent = 'The new model did not load. Check your connection and try again.'; loading = null; throw e; });
    return loading;
  }
  sw.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => setActive(b.dataset.np === '1')));
  // "Back to the door" belongs to the current airplane: leave the new one's controls when it is used
  $('#reset').addEventListener('click', () => { if (active) setActive(false, false); });
  panel.querySelectorAll('[data-npspot]').forEach((b) => b.addEventListener('click', () => fly(b.dataset.npspot)));
  $('#np-open').addEventListener('click', () => np && setAll(true)); $('#np-close').addEventListener('click', () => np && setAll(false));
  $('#np-reset').addEventListener('click', () => { if (!np) return; for (const k in np.meta) if (k !== 'rpm' && k !== 'prop_angle') np.set(k, np.meta[k].default); np.eng.running = false; });
  $('#np-hide').addEventListener('click', () => { panel.classList.toggle('collapsed'); $('#np-hide').textContent = panel.classList.contains('collapsed') ? 'Show controls' : 'Hide controls'; $('#np-hide').setAttribute('aria-expanded', String(!panel.classList.contains('collapsed'))); });
  // start fetching quietly once the first airplane is on screen, so the switch is quick
  setTimeout(() => { ensureLoaded().catch(() => {}); }, 2500);

  function step(dt, t) {
    if (!np) return;
    np.step(dt, t);
    // keep the shadow box on whichever airplane the camera is nearer to
    const goal = rig.pos.z > NP_POS.z / 2 ? NP_POS.z : sunHome.z, tz = world.sun.target.position.z;
    if (Math.abs(goal - tz) > 1e-3) { const z = tz + (goal - tz) * Math.min(1, dt * 3); world.sun.target.position.z = Math.abs(goal - z) < 0.01 ? goal : z; world.sun.position.copy(world.sun.target.position).add(sunOff); }
    lastSync += dt; if (active && lastSync > 0.1) { lastSync = 0; sync(false); }
  }
  return { step, get model() { return np; }, get active() { return active; }, setActive, fly, ensureLoaded };
}
