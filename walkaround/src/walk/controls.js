// The controls drawer: every switch, lever and gauge input of the 172S in one list, for when a student wants to set
// something directly instead of clicking it on the airplane. It lives in the same side panel as a part's information.
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function createControls({ np, sounds, toast, onToggle }) {
  const TOG = (k, label) => ({ type: 'tog', k, label });
  const SL = (k, label, fmt, step) => ({ type: 'sl', k, label, fmt, step });
  const SEG = (k, label, choices) => ({ type: 'seg', k, label, choices });
  const pct = (v) => Math.round(v * 100) + '%';
  const lr = (v, a, b, z) => (Math.abs(v) < 0.03 ? z : (v > 0 ? a : b) + ' ' + pct(Math.abs(v)));
  const hdg = (v) => String(Math.round(v) % 360).padStart(3, '0') + '°';
  const SECTIONS = [
    { title: 'Doors and hatches', rows: [TOG('door_L', 'Pilot door'), TOG('door_R', 'Passenger door'), TOG('window_L', 'Pilot window'), TOG('window_R', 'Passenger window'), TOG('baggage_door', 'Baggage door'),
      TOG('oil_door', 'Oil door'), TOG('dipstick', 'Oil dipstick'), TOG('fuel_cap_L', 'Left fuel cap'), TOG('fuel_cap_R', 'Right fuel cap'), TOG('glovebox', 'Glovebox')] },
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
  const SWITCHES = /^(master|avionics|fuel_pump|beacon|landing_light|taxi_light|nav_lights|strobe|pitot_heat)$/;
  function toggle(k) {
    const on = np.T[k] < 0.5; np.set(k, on ? 1 : 0);
    if (/door|window|glovebox/.test(k)) on ? sounds.latch() : sounds.close(); else if (SWITCHES.test(k)) { sounds.switch(); if (k === 'master') { sounds.relay(); sounds.gyro(on); } } else sounds.detent();
    onToggle?.(k, on);
  }
  function engineText() {
    const P = np.P;
    if (np.eng.running) return `Running at ${Math.round(P.rpm / 10) * 10} rpm`;
    if (Math.round(np.T.ignition) === 4) return np.T.master < 0.5 ? 'The starter needs the master switch on' : 'Cranking…';
    return P.rpm > 30 ? 'Winding down' : 'Stopped';
  }
  function autoStart() {
    const steps = [['fuel_selector', 0], ['fuel_shutoff', 0], ['mixture', 1], ['throttle', 0.15], ['master', 1], ['beacon', 1], ['avionics', 0], ['ignition', 4]];
    steps.forEach(([k, v], i) => setTimeout(() => { np.set(k, v); if (k === 'master') { sounds.switch(); sounds.relay(); } else sounds.detent(); }, i * 380));
    setTimeout(() => { if (np.eng.running) { np.set('avionics', 1); np.set('nav_lights', 1); toast('Engine running. Mixture rich, throttle cracked, avionics on.'); } }, steps.length * 380 + 2600);
  }
  function shutdown() { np.set('avionics', 0); setTimeout(() => np.set('mixture', 0), 300); setTimeout(() => { for (const k of ['ignition', 'beacon', 'nav_lights', 'strobe', 'landing_light', 'taxi_light']) np.set(k, 0); }, 2600); setTimeout(() => np.set('master', 0), 3000); }
  const HATCHES = ['door_L', 'door_R', 'window_L', 'window_R', 'baggage_door', 'oil_door', 'dipstick', 'fuel_cap_L', 'fuel_cap_R', 'glovebox'];
  function setAll(open) { for (const k of HATCHES) np.set(k, open ? 1 : 0); open ? sounds.latch() : sounds.close(); onToggle?.('door_L', open); }
  function reset() { for (const k in np.meta) if (k !== 'rpm' && k !== 'prop_angle' && k !== 'cowl_lift') np.set(k, np.meta[k].default); np.eng.running = false; onToggle?.('door_L', false); }

  const rows = [];
  function render(body) {
    rows.length = 0;
    let h = '<div class="c-all"><button type="button" data-all="1">Open everything</button><button type="button" data-all="0">Close everything</button><button type="button" data-all="r">Reset</button></div>';
    SECTIONS.forEach((s, si) => {
      h += `<details${si === 0 ? ' open' : ''}><summary>${esc(s.title)}</summary><div class="c-rows">`;
      s.rows.forEach((r, ri) => {
        const id = `c-${si}-${ri}`;
        if (r.type === 'tog') h += `<button type="button" class="c-tog" id="${id}" aria-pressed="false">${esc(r.label)}</button>`;
        else if (r.type === 'sl') { const m = np.meta[r.k]; h += `<label class="c-sl" for="${id}"><span>${esc(r.label)}</span><output id="${id}-o"></output><input type="range" id="${id}" min="${m.min}" max="${m.max}" step="${r.step}"></label>`; }
        else if (r.type === 'seg') h += `<div class="c-seg" role="group" aria-label="${esc(r.label)}"><span>${esc(r.label)}</span><div>${r.choices.map(([v, l], ci) => `<button type="button" id="${id}-${ci}" data-v="${v}" aria-pressed="false">${esc(l)}</button>`).join('')}</div></div>`;
        else if (r.type === 'btn') h += `<button type="button" class="c-btn" id="${id}">${esc(r.label)}</button>`;
        else if (r.type === 'note') h += `<p class="c-note">${esc(r.text)}</p>`;
        else if (r.type === 'eng') h += `<p class="c-eng" id="${id}" aria-live="polite"></p>`;
        rows.push({ r, id });
      });
      h += '</div></details>';
    });
    body.innerHTML = h;
    body.querySelectorAll('[data-all]').forEach((b) => b.addEventListener('click', () => (b.dataset.all === 'r' ? reset() : setAll(b.dataset.all === '1'))));
    for (const { r, id } of rows) {
      const el = document.getElementById(id);
      if (r.type === 'tog') el.addEventListener('click', () => toggle(r.k));
      else if (r.type === 'sl') el.addEventListener('input', () => np.set(r.k, +el.value));
      else if (r.type === 'seg') r.choices.forEach(([v], ci) => document.getElementById(`${id}-${ci}`).addEventListener('click', () => { np.set(r.k, v); sounds.detent(); }));
      else if (r.type === 'btn') el.addEventListener('click', () => { r.run(); sounds.detent(); });
    }
    sync(true);
  }
  function sync(force) {
    for (const { r, id } of rows) {
      const el = document.getElementById(id); if (!el) return;
      if (r.type === 'tog') el.setAttribute('aria-pressed', np.T[r.k] > 0.5);
      else if (r.type === 'sl') { if (force || document.activeElement !== el) el.value = np.T[r.k]; document.getElementById(id + '-o').textContent = r.fmt(np.P[r.k]); }
      else if (r.type === 'seg') r.choices.forEach(([v], ci) => document.getElementById(`${id}-${ci}`).setAttribute('aria-pressed', Math.round(np.T[r.k]) === v));
      else if (r.type === 'eng') el.textContent = engineText();
    }
  }
  return { render, sync, toggle, setAll, reset };
}
