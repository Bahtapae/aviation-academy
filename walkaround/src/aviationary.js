// The second airplane on the ramp: the Aviationary Cessna 172S modelled in Blender. A switch under the title flies
// the camera between the two airplanes. On the new one, every handle and panel is clickable, the pilot door leads to
// Get in, "Inspect engine" takes the upper cowling off and orbits the engine, and hovering any part names it.
import * as THREE from 'three';
import { loadPlane2, npWorld, NP_POS } from './plane2.js';
import { makeCollider } from './collide.js';
import { partName, partInfo } from './parts-info.js';
import { clamp, deg } from './util.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const C = (s, h, r) => npWorld(s, h, r);   // airplane build coordinates (aft of the spinner, up, toward the pilot's right) to world

export function initAviationary(ctx) {
  const { scene, world, rig, camera, items, prepItem, pose, playPath, routeTo, toExplore, exploring, seated, sounds, toast, setHint, blockers, col } = ctx;
  const $ = (s, r = document) => r.querySelector(s);
  const sw = $('#np-switch'), panel = $('#np-panel'), body = $('#np-body'), status = $('#np-status'), bar = $('#np-bar'), ibar = $('#np-ibar'), pin = $('#np-getin'), getin2 = $('#np-getin2'), stage = $('#stage');
  let np = null, active = false, loading = null, seatedHere = false, insp = null, lowerHidden = false, lowerNode = null;
  const moving = () => ctx.moving();
  const inspecting = () => rig.mode === 'inspect';

  // ---- the new airplane has the same outside dimensions as the first, so the same collision volumes fit it, shifted to its tie-down ----
  const door2 = { angle: 0, cowlOff: false }, col2 = makeCollider(door2), OFF = NP_POS.z, sh = (v, k) => { const q = v.clone(); q.z += k; return q; };
  const npCol = { resolve(p, pad) { p.z -= OFF; const m = col2.resolve(p, pad); p.z += OFF; return m; }, route: (a, b) => col2.route(sh(a, -OFF), sh(b, -OFF)).map((v) => sh(v, OFF)) };
  const MID = V(2.4, 1.7, OFF / 2); // open ramp ahead of both noses, between the wingtips
  function route(a, b) {
    const na = a.z > OFF / 2, nb = b.z > OFF / 2;
    if (na && nb) return npCol.route(a, b); if (!na && !nb) return col.route(a, b);
    return [...(na ? npCol : col).route(a, MID), MID.clone(), ...(na ? col : npCol).route(MID, b)];
  }
  function resolve(p, pad) { return np && !seatedHere ? npCol.resolve(p, pad) : false; }

  // ---- camera spots ----
  const spot = (p, t) => ({ ...pose(p, t), target: t });
  const SPOTS = {
    door: spot(C(4.7, 1.62, -3.5), C(2.5, 1.2, -0.2)), nose: spot(C(-1.8, 1.5, -2.0), C(0.3, 1.2, 0)), wing: spot(C(1.6, 1.65, -6.3), C(2.7, 1.95, -3.6)),
    tail: spot(C(11.3, 2.2, -3.9), C(7.4, 1.5, 0)), baggage: spot(C(4.9, 1.55, -2.6), C(4.05, 1.2, -0.4)), whole: spot(C(-3.4, 3.4, 8.8), C(3.2, 1.1, 0)),
  };
  function fly(name) {
    if (!np || moving()) return;
    if (insp) { exitInspect(() => fly(name)); return; }
    if (seatedHere) { getOut(() => { toExplore(); fly(name); }); return; }
    if (!exploring()) return;
    const s = SPOTS[name]; playPath(routeTo(s, s.target, 4.5), { onEnd: toExplore });
  }

  // ---- the climb in: the same doorway as the first airplane, so the same checked path, moved across ----
  const COCKPIT = C(2.25, 1.3, -0.2), DOOR_OUT = pose(C(2.58, 1.65, -1.3), COCKPIT), SEAT = { pos: C(2.72, 1.76, -0.27), yaw: 0, pitch: -14 * deg }, SEAT_LABEL = C(2.6, 1.42, -0.32);
  const IN_KEYS = [
    { ...pose(C(2.57, 1.84, -0.93), C(2.3, 1.28, -0.22)), speed: 0.75 },
    { pos: C(2.62, 1.78, -0.6), yaw: 50 * deg, pitch: -12 * deg, speed: 0.6 },
    { pos: C(2.69, 1.78, -0.39), yaw: 18 * deg, pitch: -11 * deg, speed: 0.5 },
    { ...SEAT, speed: 0.4 },
  ];
  const doorReady = (then) => { if (np.P.door_L > 0.9) then(); else { if (np.T.door_L < 0.5) { np.set('door_L', 1); sounds.latch(); ctx.refreshUI(); } setTimeout(() => doorReady(then), 150); } };
  function getIn() {
    if (!np || moving() || !exploring() || seatedHere) return;
    pin.hidden = true;
    doorReady(() => {
      if (moving() || !exploring()) return;
      const near = rig.pos.distanceTo(DOOR_OUT.pos) < 0.25, keys = near ? [{ pos: rig.pos.clone(), yaw: rig.yaw, pitch: rig.pitch, speed: 0.55 }] : routeTo({ ...DOOR_OUT }, COCKPIT, 2.2);
      keys[keys.length - 1].speed = 0.55; let stepped = false;
      playPath([...keys, ...IN_KEYS], { onEnd: () => { seatedHere = true; rig.mode = 'seated'; rig.settle = 0; sounds.seat(); ctx.refreshUI(); toast('You are in the left seat of the Aviationary 172S. Drag to look around, scroll to lean in. The switches and controls in front of you work.', 5200); } });
      setTimeout(() => { if (!stepped && moving()) { stepped = true; sounds.step(); } }, 1400);
    });
  }
  function getOut(then) {
    if (!seatedHere || moving()) return;
    $('#seatbar').hidden = true;
    doorReady(() => {
      const back = [{ pos: rig.pos.clone(), yaw: rig.yaw, pitch: rig.pitch, speed: 0.45 }, { ...IN_KEYS[2], speed: 0.55, yaw: 30 * deg }, { ...IN_KEYS[1], yaw: 80 * deg, pitch: -8 * deg, speed: 0.65 }, { ...IN_KEYS[0], yaw: 100 * deg, pitch: -14 * deg, speed: 0.8 },
        { ...pose(C(2.62, 1.65, -1.42), C(2.45, 1.4, -0.3)), speed: 1.0 }, { ...pose(C(2.95, 1.65, -1.85), COCKPIT), speed: 0.9 }];
      playPath(back, { onEnd: () => { seatedHere = false; camera.fov = 62; camera.updateProjectionMatrix(); if (then) then(); else toExplore(); } });
    });
  }
  const replay = () => getOut(() => { toExplore(); setTimeout(getIn, 250); });

  // ---- engine inspection: the upper cowling comes off and the camera orbits the engine ----
  const ENG = C(0.82, 1.2, 0);
  const VIEWS = { front: [0, 12, 2.5], left: [-90, 8, 2.1], right: [90, 8, 2.1], top: [-25, 72, 2.3], start: [-48, 24, 2.6] };
  const orbitPos = (az, el, r) => V(ENG.x + r * Math.cos(el) * Math.cos(az), ENG.y + r * Math.sin(el), ENG.z + r * Math.cos(el) * Math.sin(az));
  function limit(o) {
    o.azT = clamp(o.azT, -118 * deg, 118 * deg); o.elT = clamp(o.elT, -8 * deg, 80 * deg);
    const rmin = Math.abs(o.azT) < 40 * deg && o.elT < 55 * deg ? 1.55 : 1.05; o.rT = clamp(o.rT, rmin, 3.0); // stay ahead of the propeller, inside the set-down cowling
    while (ENG.y + o.rT * Math.sin(o.elT) < 0.3 && o.elT < 0) o.elT += 0.5 * deg; // and above the ramp
  }
  function setLower(hide) { lowerHidden = hide; if (lowerNode) lowerNode.visible = !hide; const b = $('#np-lower'); b.setAttribute('aria-pressed', String(hide)); b.textContent = hide ? 'Show lower cowling' : 'Hide lower cowling'; }
  function inspectEngine() {
    if (!np || moving() || insp) return;
    if (seatedHere) { getOut(() => { toExplore(); inspectEngine(); }); return; }
    if (!exploring()) return;
    const [az, el, r] = VIEWS.start;
    insp = { prev: { pos: rig.pos.clone(), yaw: rig.yaw, pitch: rig.pitch }, cowl: np.T.cowl_lift, oil: np.T.oil_door, lower: lowerHidden, az: az * deg, el: el * deg, r, azT: az * deg, elT: el * deg, rT: r };
    np.set('oil_door', 0); np.set('cowl_lift', 1); sounds.detent(); setTimeout(() => sounds.thunk(0.4), 2300);
    ctx.refreshUI();
    playPath(routeTo(pose(orbitPos(insp.az, insp.el, insp.r), ENG), ENG, 4), { onEnd: () => { rig.mode = 'inspect'; rig.vel.set(0, 0, 0); ctx.refreshUI(); } });
  }
  function exitInspect(then) {
    if (!insp || moving()) return;
    const st = insp; insp = null; np.set('cowl_lift', st.cowl); np.set('oil_door', st.oil); setLower(st.lower); if (st.cowl < 0.5) setTimeout(() => sounds.thunk(0.6), 2300);
    playPath(routeTo({ ...st.prev }, ENG, 4), { onEnd: () => { toExplore(); if (then) then(); } });
    ctx.refreshUI();
  }
  const orbit = (dx, dy) => { if (!insp) return; insp.azT += dx * 0.006; insp.elT += dy * 0.005; limit(insp); };
  const zoom = (dy) => { if (!insp) return; insp.rT *= Math.exp(clamp(dy, -200, 200) * 0.0012); limit(insp); };
  const view = (name) => { if (!insp || !inspecting()) return; const [az, el, r] = VIEWS[name]; insp.azT = az * deg; insp.elT = el * deg; insp.rT = r; limit(insp); };

  // ---- the controls panel ----
  const TOG = (k, label) => ({ type: 'tog', k, label });
  const SL = (k, label, fmt, step) => ({ type: 'sl', k, label, fmt, step });
  const SEG = (k, label, choices) => ({ type: 'seg', k, label, choices });
  const pct = (v) => Math.round(v * 100) + '%';
  const lr = (v, a, b, z) => (Math.abs(v) < 0.03 ? z : (v > 0 ? a : b) + ' ' + pct(Math.abs(v)));
  const hdg = (v) => String(Math.round(v) % 360).padStart(3, '0') + '°';
  const SECTIONS = [
    { title: 'Doors and hatches', open: true, rows: [TOG('door_L', 'Pilot door'), TOG('door_R', 'Passenger door'), TOG('window_L', 'Pilot window'), TOG('window_R', 'Passenger window'), TOG('baggage_door', 'Baggage door'),
      TOG('oil_door', 'Oil door'), TOG('cowl_lift', 'Upper cowling off'), TOG('dipstick', 'Oil dipstick'), TOG('fuel_cap_L', 'Left fuel cap'), TOG('fuel_cap_R', 'Right fuel cap'), TOG('glovebox', 'Glovebox')] },
    { title: 'Flight controls', rows: [SL('yoke_pitch', 'Control wheel, push or pull', (v) => lr(v, 'Pull', 'Push', 'Neutral'), 0.01), SL('yoke_roll', 'Control wheel, turn', (v) => lr(v, 'Right', 'Left', 'Level'), 0.01),
      SL('rudder', 'Rudder pedals', (v) => lr(v, 'Right', 'Left', 'Neutral'), 0.01), SEG('flaps', 'Flaps', [[0, 'UP'], [10, '10°'], [20, '20°'], [30, 'FULL']]),
      SL('trim', 'Elevator trim', (v) => lr(v, 'Nose up', 'Nose down', 'Takeoff'), 0.01), { type: 'btn', label: 'Center the controls', run: () => { for (const k of ['yoke_pitch', 'yoke_roll', 'rudder', 'trim']) np.set(k, 0); } }] },
    { title: 'Engine and fuel', rows: [{ type: 'eng' }, TOG('master', 'Master (BAT and ALT)'), TOG('avionics', 'Avionics master'), TOG('fuel_pump', 'Fuel pump'),
      SEG('ignition', 'Ignition key', [[0, 'OFF'], [1, 'R'], [2, 'L'], [3, 'BOTH'], [4, 'START']]), SEG('fuel_selector', 'Fuel selector', [[1, 'LEFT'], [0, 'BOTH'], [2, 'RIGHT'], [3, 'OFF']]),
      TOG('fuel_shutoff', 'Fuel shutoff pulled (off)'), SL('mixture', 'Mixture', (v) => (v < 0.03 ? 'Idle cut-off' : v > 0.97 ? 'Full rich' : pct(v)), 0.01), SL('throttle', 'Throttle', (v) => (v < 0.03 ? 'Idle' : v > 0.97 ? 'Full' : pct(v)), 0.01),
      { type: 'btn', label: 'Start the engine for me', run: autoStart }, { type: 'btn', label: 'Shut it down', run: shutdown }] },
    { title: 'Lights', rows: [TOG('beacon', 'Beacon'), TOG('landing_light', 'Landing light'), TOG('taxi_light', 'Taxi light'), TOG('nav_lights', 'Nav lights'), TOG('strobe', 'Strobes'), TOG('pitot_heat', 'Pitot heat'), { type: 'note', text: 'Lights need the master switch on.' }] },
    { title: 'Cabin', rows: [SL('seat_pilot', 'Pilot seat', (v) => (v < 0.02 ? 'Forward' : pct(v) + ' back'), 0.01), SL('seat_copilot', 'Passenger seat', (v) => (v < 0.02 ? 'Forward' : pct(v) + ' back'), 0.01),
      TOG('seatback_pilot', 'Recline pilot seat'), TOG('seatback_copilot', 'Recline passenger seat'), TOG('sun_visor_L', 'Pilot sun visor'), TOG('sun_visor_R', 'Passenger sun visor'), TOG('vent_L', 'Left air vent'), TOG('vent_R', 'Right air vent'), TOG('parking_brake', 'Parking brake')] },
    { title: 'Instruments', rows: [{ type: 'note', text: 'The airplane is parked, so these make the gauges show what they would in flight.' },
      SL('airspeed', 'Airspeed', (v) => Math.round(v) + ' kt', 1), SL('altitude', 'Altitude', (v) => Math.round(v).toLocaleString('en-US') + ' ft', 10), SL('vspeed', 'Vertical speed', (v) => (v > 0 ? '+' : '') + Math.round(v) + ' ft/min', 10),
      SL('heading', 'Heading', hdg, 1), SL('bank', 'Bank', (v) => Math.round(Math.abs(v)) + '° ' + (v > 0.5 ? 'right' : v < -0.5 ? 'left' : ''), 1), SL('pitch', 'Pitch', (v) => Math.round(Math.abs(v)) + '° ' + (v > 0.5 ? 'up' : v < -0.5 ? 'down' : ''), 1),
      SL('turn_rate', 'Turn rate', (v) => lr(v, 'Right', 'Left', 'None'), 0.01), SL('slip', 'Ball (slip or skid)', (v) => lr(v, 'Right', 'Left', 'Centered'), 0.01), SL('obs1', 'NAV 1 course (OBS)', hdg, 1),
      SL('cdi1', 'NAV 1 needle', (v) => lr(v, 'Right', 'Left', 'Centered'), 0.01), SL('gs1', 'Glideslope needle', (v) => lr(v, 'Up', 'Down', 'Centered'), 0.01), SL('obs2', 'NAV 2 course (OBS)', hdg, 1), SL('cdi2', 'NAV 2 needle', (v) => lr(v, 'Right', 'Left', 'Centered'), 0.01),
      SL('fuel_L', 'Fuel in the left tank', (v) => v.toFixed(1) + ' gal', 0.5), SL('fuel_R', 'Fuel in the right tank', (v) => v.toFixed(1) + ' gal', 0.5),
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
      if (r.type === 'tog') el.addEventListener('click', () => toggle(r.k));
      else if (r.type === 'sl') el.addEventListener('input', () => np.set(r.k, +el.value));
      else if (r.type === 'seg') r.choices.forEach(([v], ci) => document.getElementById(`${id}-${ci}`).addEventListener('click', () => { np.set(r.k, v); sounds.detent(); }));
      else if (r.type === 'btn') el.addEventListener('click', () => { r.run(); sounds.detent(); });
    }
    sync(true);
  }
  const SWITCHES = /^(master|avionics|fuel_pump|beacon|landing_light|taxi_light|nav_lights|strobe|pitot_heat)$/;
  function toggle(k) {
    if (k === 'cowl_lift' && insp) { exitInspect(); return; }
    const on = np.T[k] < 0.5; np.set(k, on ? 1 : 0);
    if (/door|window|glovebox/.test(k)) on ? sounds.latch() : sounds.close(); else if (SWITCHES.test(k)) { sounds.switch(); if (k === 'master') { sounds.relay(); sounds.gyro(on); } } else sounds.detent();
    if (k === 'door_L') ctx.refreshUI();
  }
  function engineText() {
    const P = np.P;
    if (np.eng.running) return `Running at ${Math.round(P.rpm / 10) * 10} rpm`;
    if (Math.round(np.T.ignition) === 4) return np.T.master < 0.5 ? 'The starter needs the master switch on' : 'Cranking…';
    return P.rpm > 30 ? 'Winding down' : 'Stopped';
  }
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
    steps.forEach(([k, v], i) => setTimeout(() => { if (!np) return; np.set(k, v); if (k === 'master') { sounds.switch(); sounds.relay(); } else sounds.detent(); }, i * 380));
    setTimeout(() => { if (np.eng.running) { np.set('avionics', 1); np.set('nav_lights', 1); toast('Engine running. Mixture rich, throttle cracked, avionics on.'); } }, steps.length * 380 + 2600);
  }
  function shutdown() { np.set('avionics', 0); setTimeout(() => np.set('mixture', 0), 300); setTimeout(() => { for (const k of ['ignition', 'beacon', 'nav_lights', 'strobe', 'landing_light', 'taxi_light']) np.set(k, 0); }, 2600); setTimeout(() => np.set('master', 0), 3000); }
  const HATCHES = ['door_L', 'door_R', 'window_L', 'window_R', 'baggage_door', 'oil_door', 'dipstick', 'fuel_cap_L', 'fuel_cap_R', 'glovebox'];
  function setAll(open) { for (const k of HATCHES) np.set(k, open ? 1 : 0); if (!insp) np.set('cowl_lift', open ? 1 : 0); open ? sounds.latch() : sounds.close(); ctx.refreshUI(); }

  // ---- clickable parts: each has an action label that says what a click will do right now ----
  function addItems() {
    const when = () => active && (exploring() || seated() || inspecting());
    const tog = (k, open, shut, pad) => ({ label: () => (np.T[k] > 0.5 ? shut : open), click: () => toggle(k), pad });
    const onoff = (k, what) => ({ label: () => `${what}: turn ${np.T[k] > 0.5 ? 'off' : 'on'}`, click: () => toggle(k), pad: 0.006 });
    const cycle = (k, vals, label) => ({ label, click: () => { const i = vals.findIndex((v) => Math.abs(np.T[k] - v) < 0.01); np.set(k, vals[(i + 1) % vals.length]); sounds.detent(); } });
    const flapsNext = () => { np.set('flaps', (Math.round(np.T.flaps / 10) * 10 + 10) % 40); sounds.detent(); };
    const flapLabel = () => (np.T.flaps >= 30 ? 'Raise the flaps' : `Lower the flaps to ${np.T.flaps >= 20 ? 'FULL' : Math.round(np.T.flaps) + 10 + '°'}`);
    const defs = [
      ['Door_L', tog('door_L', 'Open pilot door', 'Close pilot door')], ['Door_Handle_Outer_L', tog('door_L', 'Open pilot door', 'Close pilot door', 0.045)], ['Door_Handle_Inner_L', tog('door_L', 'Open pilot door', 'Close pilot door', 0.03)],
      ['Door_R', tog('door_R', 'Open passenger door', 'Close passenger door')], ['Door_Handle_Outer_R', tog('door_R', 'Open passenger door', 'Close passenger door', 0.045)], ['Door_Handle_Inner_R', tog('door_R', 'Open passenger door', 'Close passenger door', 0.03)],
      ['Door_Window_L', tog('window_L', 'Open pilot window', 'Close pilot window')], ['Door_Window_R', tog('window_R', 'Open passenger window', 'Close passenger window')],
      ['Baggage_Door', tog('baggage_door', 'Open baggage door', 'Close baggage door')], ['Baggage_Door_Handle', tog('baggage_door', 'Open baggage door', 'Close baggage door', 0.045)],
      ['Cowl_Upper', { label: () => (np.T.cowl_lift > 0.5 ? 'Put the cowling back' : 'Inspect engine'), info: () => (np.T.cowl_lift > 0.5 ? '' : 'Takes the upper cowling off'), click: () => (insp ? exitInspect() : np.T.cowl_lift > 0.5 ? toggle('cowl_lift') : inspectEngine()) }],
      ['Oil_Door', tog('oil_door', 'Open oil door', 'Close oil door', 0.01)], ['Oil_Dipstick', tog('dipstick', 'Pull the oil dipstick', 'Put the dipstick back', 0.03)],
      ['Fuel_Cap_L', tog('fuel_cap_L', 'Remove left fuel cap', 'Put the left fuel cap back', 0.03)], ['Fuel_Cap_R', tog('fuel_cap_R', 'Remove right fuel cap', 'Put the right fuel cap back', 0.03)],
      ['Glovebox_Door', tog('glovebox', 'Open glovebox', 'Close glovebox')], ['Sun_Visor_L', tog('sun_visor_L', 'Fold the sun visor down', 'Put the sun visor up')], ['Sun_Visor_R', tog('sun_visor_R', 'Fold the sun visor down', 'Put the sun visor up')],
      ['Air_Vent_L', tog('vent_L', 'Pull the air vent open', 'Push the air vent closed', 0.02)], ['Air_Vent_R', tog('vent_R', 'Pull the air vent open', 'Push the air vent closed', 0.02)],
      ['Seat_Pilot_Back', tog('seatback_pilot', 'Recline the pilot seat', 'Sit the pilot seat up')], ['Seat_Copilot_Back', tog('seatback_copilot', 'Recline the passenger seat', 'Sit the passenger seat up')],
      ['Parking_Brake_Handle', tog('parking_brake', 'Set the parking brake', 'Release the parking brake', 0.02)], ['Fuel_Shutoff_Valve_Knob', tog('fuel_shutoff', 'Pull the fuel shutoff (fuel off)', 'Push the fuel shutoff in (fuel on)', 0.02)],
      ['Master_Switch_BAT', onoff('master', 'Master switch')], ['Master_Switch_ALT', onoff('master', 'Master switch')], ['Avionics_Master_BUS1', onoff('avionics', 'Avionics master')], ['Avionics_Master_BUS2', onoff('avionics', 'Avionics master')],
      ['Fuel_Pump_Switch', onoff('fuel_pump', 'Fuel pump')], ['Beacon_Switch', onoff('beacon', 'Beacon')], ['Landing_Light_Switch', onoff('landing_light', 'Landing light')], ['Taxi_Light_Switch', onoff('taxi_light', 'Taxi light')],
      ['Nav_Lights_Switch', onoff('nav_lights', 'Nav lights')], ['Strobe_Lights_Switch', onoff('strobe', 'Strobes')], ['Pitot_Heat_Switch', onoff('pitot_heat', 'Pitot heat')],
      ['Ignition_Key', { label: () => 'Turn the ignition key', info: () => 'Now at ' + ['OFF', 'R', 'L', 'BOTH', 'START'][Math.round(np.T.ignition)], click: () => { np.set('ignition', (Math.round(np.T.ignition) + 1) % 5); sounds.detent(); }, pad: 0.02 }],
      ['Fuel_Selector_Handle', { label: () => 'Turn the fuel selector', info: () => 'Now on ' + ['BOTH', 'LEFT', 'RIGHT', 'OFF'][Math.round(np.T.fuel_selector)], click: () => { const order = [1, 0, 2, 3]; np.set('fuel_selector', order[(order.indexOf(Math.round(np.T.fuel_selector)) + 1) % 4]); sounds.detent(); }, pad: 0.02 }],
      ['Flap_Selector_Lever', { label: flapLabel, info: () => `Flaps at ${Math.round(np.P.flaps)}°`, click: flapsNext, pad: 0.02 }], ['Flap_L', { label: flapLabel, info: () => `Flaps at ${Math.round(np.P.flaps)}°`, click: flapsNext }], ['Flap_R', { label: flapLabel, info: () => `Flaps at ${Math.round(np.P.flaps)}°`, click: flapsNext }],
      ['Throttle', { label: () => 'Throttle', info: () => (np.T.throttle < 0.03 ? 'Idle' : pct(np.T.throttle)) + ', drag to move', drag: (dx, dy) => np.set('throttle', np.T.throttle - dy * 0.004), pad: 0.02 }],
      ['Mixture', { label: () => 'Mixture', info: () => (np.T.mixture < 0.03 ? 'Idle cut-off' : np.T.mixture > 0.97 ? 'Full rich' : pct(np.T.mixture)) + ', drag to move', drag: (dx, dy) => np.set('mixture', np.T.mixture - dy * 0.004), pad: 0.02 }],
      ['Elevator_Trim_Wheel', { label: () => 'Elevator trim wheel', info: () => lr(np.T.trim, 'Nose up', 'Nose down', 'Takeoff setting') + ', drag to turn', drag: (dx, dy) => np.set('trim', np.T.trim - dy * 0.006), pad: 0.015 }],
      ['Control_Wheel_L', { label: () => 'Control wheel', info: () => 'Drag to push, pull and turn', drag: yokeDrag }], ['Control_Wheel_R', { label: () => 'Control wheel (right seat)', info: () => 'Linked to the left one', drag: yokeDrag }],
      // outside, the big surfaces answer a click, never a drag, so dragging across them only moves the view
      ['Aileron_L', cycle('yoke_roll', [0, -1, 1], () => 'Move the ailerons')], ['Aileron_R', cycle('yoke_roll', [0, 1, -1], () => 'Move the ailerons')],
      ['Elevator_L', cycle('yoke_pitch', [0, 1, -1], () => 'Move the elevator')], ['Elevator_R', cycle('yoke_pitch', [0, 1, -1], () => 'Move the elevator')],
      ['Elevator_Trim_Tab', cycle('trim', [0, 1, -1], () => 'Move the trim tab')], ['Rudder', cycle('rudder', [0, -1, 1], () => 'Move the rudder')],
      ['Rudder_Pedal_Pilot_Left', { label: () => 'Left rudder pedal', info: () => 'Hold to press', press: (on) => np.set('rudder', on ? -1 : 0) }], ['Rudder_Pedal_Pilot_Right', { label: () => 'Right rudder pedal', info: () => 'Hold to press', press: (on) => np.set('rudder', on ? 1 : 0) }],
    ];
    for (const [node, d] of defs) {
      const obj = np.byName(node); if (!obj) { console.warn('Aviationary: no part to click called', node); continue; }
      if (d.pad) np.addProxy(obj, d.pad);
      const it = { id: 'np-' + node, obj, np: true, soft: true, when, info: d.info, click: d.click, drag: d.drag, press: d.press }; Object.defineProperty(it, 'name', { get: d.label });
      prepItem(it); items.push(it);
    }
  }
  function yokeDrag(dx, dy) { np.set('yoke_pitch', np.T.yoke_pitch - dy * 0.0055); np.set('yoke_roll', np.T.yoke_roll + dx * 0.005); }
  // anything else under the pointer is named, with a line on what it does
  const passive = new Map();
  function partAt(ray) {
    if (!np || !active || !(exploring() || seated() || inspecting())) return null;
    const h = np.partAt(ray, seated() ? 2.2 : 14); if (!h || !h.name || /^C172/.test(h.name)) return null;
    let it = passive.get(h.name); if (!it) { const text = partInfo(h.name); it = { id: 'part-' + h.name, name: partName(h.name), info: () => text, passive: true, soft: true, np: true, when: () => true }; passive.set(h.name, it); }
    it.obj = h.obj; return it;
  }

  // ---- ground contact ----
  const sunHome = world.sun.target.position.clone(), sunOff = world.sun.position.clone().sub(sunHome);
  function contactShadows() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'), S = 512 / 12, X = (x) => (x + 9) * S, Z = (z) => (z + 6) * S;
    const blob = (x, z, rx, rz, a) => { g.save(); g.translate(X(x), Z(z)); g.scale(rx * S, rz * S); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(0.5, `rgba(0,0,0,${a * 0.5})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); };
    for (let i = 0; i <= 20; i++) { const t = i / 20; blob(-0.6 - t * 7, 0, 0.55 + 0.25 * Math.sin(t * Math.PI), 0.7 - 0.4 * t, 0.2 * (1 - t * 0.75)); }
    for (const nm of ['Main_Tire_L', 'Main_Tire_R', 'Nose_Tire']) { const n = np.byName(nm); if (!n) continue; const p = n.getWorldPosition(V(0, 0, 0)); blob(p.x, p.z - NP_POS.z, 0.36, 0.26, 0.5); blob(p.x, p.z - NP_POS.z, 0.14, 0.1, 0.75); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
    m.rotation.x = -Math.PI / 2; m.position.set(-3, 0.003, NP_POS.z); m.renderOrder = 1; scene.add(m);
  }

  // ---- which airplane the page is about ----
  function refreshUI() {
    document.body.classList.toggle('np-on', active);
    if (!active) { bar.hidden = ibar.hidden = pin.hidden = true; return; }
    const ex = exploring(), ins = inspecting();
    bar.hidden = !ex || !np; ibar.hidden = !ins; panel.hidden = !!insp;
    getin2.hidden = !(ex && np && np.T.door_L > 0.5);
    if (ins) setHint('Drag to move round the engine, scroll to zoom. Point at a part to see what it is.');
    else if (ex && np) setHint(np.T.door_L > 0.5 ? 'The pilot door is open. <b>Click Get in</b> when you are ready to climb aboard.' : '<b>Click a door handle</b> or any panel that opens. Point at a part to see what it is. Fly with <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>, <kbd>Space</kbd> up, <kbd>C</kbd> down. Drag to look.');
    else setHint('');
  }
  function setActive(on, go = true) {
    if (on === active) { if (on && go) fly('door'); return; }
    if (!on && insp) { exitInspect(() => setActive(false, go)); return; }
    if (!on && seatedHere) { getOut(() => { toExplore(); setActive(false, go); }); return; }
    active = on; sw.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.np === '1') === on)));
    panel.hidden = !on;
    if (on) ensureLoaded().then(() => { ctx.refreshUI(); if (go && active) fly('door'); }).catch(() => {});
    else if (go && !seated()) ctx.goHome();
    ctx.refreshUI();
  }
  function ensureLoaded() {
    if (np) return Promise.resolve(np);
    if (loading) return loading;
    status.hidden = false; status.textContent = 'Loading the new model (about 2 MB)…';
    loading = loadPlane2({ base: 'models/', keep: ['Cowl_Lower'] }).then((m) => {
      np = m; lowerNode = np.byName('Cowl_Lower'); scene.add(np.group); blockers.push(np.group);
      addItems(); contactShadows(); buildPanel(); status.hidden = true; window.__np = np;
      return np;
    }).catch((e) => { console.error(e); status.textContent = 'The new model did not load. Check your connection and try again.'; loading = null; throw e; });
    return loading;
  }
  sw.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => setActive(b.dataset.np === '1')));
  bar.querySelectorAll('[data-npspot]').forEach((b) => b.addEventListener('click', () => fly(b.dataset.npspot)));
  ibar.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => view(b.dataset.view)));
  $('#np-inspect').addEventListener('click', inspectEngine); $('#np-done').addEventListener('click', () => exitInspect()); $('#np-lower').addEventListener('click', () => setLower(!lowerHidden));
  pin.addEventListener('click', getIn); getin2.addEventListener('click', getIn);
  $('#np-open').addEventListener('click', () => np && setAll(true)); $('#np-close').addEventListener('click', () => np && setAll(false));
  $('#np-reset').addEventListener('click', () => { if (!np) return; for (const k in np.meta) if (k !== 'rpm' && k !== 'prop_angle' && !(insp && k === 'cowl_lift')) np.set(k, np.meta[k].default); np.eng.running = false; ctx.refreshUI(); });
  const hideBtn = $('#np-hide'), collapse = (c) => { panel.classList.toggle('collapsed', c); hideBtn.textContent = c ? 'Show controls' : 'Hide controls'; hideBtn.setAttribute('aria-expanded', String(!c)); };
  hideBtn.addEventListener('click', () => collapse(!panel.classList.contains('collapsed'))); collapse(true); // the airplane itself is the main control; the panel is there when wanted
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && insp && inspecting()) exitInspect(); });
  // start fetching quietly once the first airplane is on screen, so the switch is quick
  setTimeout(() => { ensureLoaded().catch(() => {}); }, 2500);

  const tmp = V(0, 0, 0); let lastSync = 0;
  function step(dt, t) {
    if (!np) return;
    np.step(dt, t);
    door2.angle = np.P.door_L * 85 * deg; door2.cowlOff = np.P.cowl_lift > 0.3;
    if (insp && inspecting()) {
      const k = 1 - Math.exp(-dt * 7); insp.az += (insp.azT - insp.az) * k; insp.el += (insp.elT - insp.el) * k; insp.r += (insp.rT - insp.r) * k;
      rig.pos.copy(orbitPos(insp.az, insp.el, insp.r)); const d = tmp.copy(ENG).sub(rig.pos);
      rig.yaw = rig.yawT = Math.atan2(d.z, d.x); rig.pitch = rig.pitchT = Math.atan2(d.y, Math.hypot(d.x, d.z));
    }
    // "Get in" pinned beside the pilot seat while the door stands open
    const show = active && exploring() && np.P.door_L > 0.85;
    if (show) { tmp.copy(SEAT_LABEL).project(camera); const on = tmp.z < 1 && Math.abs(tmp.x) < 0.92 && Math.abs(tmp.y) < 0.9 && rig.pos.distanceTo(SEAT_LABEL) < 14; pin.hidden = !on; if (on) pin.style.transform = `translate(${((tmp.x + 1) / 2) * stage.clientWidth}px, ${((1 - tmp.y) / 2) * stage.clientHeight}px) translate(-50%, -100%)`; }
    else if (!pin.hidden) pin.hidden = true;
    // keep the shadow box on whichever airplane the camera is nearer to
    const goal = rig.pos.z > NP_POS.z / 2 ? NP_POS.z : sunHome.z, tz = world.sun.target.position.z;
    if (Math.abs(goal - tz) > 1e-3) { const z = tz + (goal - tz) * Math.min(1, dt * 3); world.sun.target.position.z = Math.abs(goal - z) < 0.01 ? goal : z; world.sun.position.copy(world.sun.target.position).add(sunOff); }
    lastSync += dt; if (active && lastSync > 0.1) { lastSync = 0; sync(false); }
  }
  return { step, get model() { return np; }, get active() { return active; }, get seatedHere() { return seatedHere; }, get inspecting() { return !!insp; }, setActive, fly, ensureLoaded, refreshUI, route, resolve, partAt, orbit, zoom, getIn, getOut, replay, inspectEngine, exitInspect, view, setLower };
}
