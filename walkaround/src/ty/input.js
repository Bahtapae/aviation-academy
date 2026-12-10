// Test Yourself: the pilot's hands and feet. Keyboard, mouse, gamepad and touch all feed one set of controls. The keys and
// buttons are read at every fixed simulation step (tick), so a key held for one second moves the yoke the same way at any
// frame rate. The yoke and rudder spring back to centre when let go (where the trim holds the elevator); the throttle, trim and
// flaps stay where they are put, as in the airplane.
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const toward = (v, t, r) => (v < t ? Math.min(t, v + r) : Math.max(t, v - r));
export const FLAP_NOTCHES = [0, 10, 20, 30];

// every key the page uses, by KeyboardEvent.code. One list drives the input, the help table and the tests.
export const KEYS = {
  pitchDown: ['KeyW', 'ArrowUp'], pitchUp: ['KeyS', 'ArrowDown'], rollLeft: ['KeyA', 'ArrowLeft'], rollRight: ['KeyD', 'ArrowRight'],
  rudLeft: ['KeyQ'], rudRight: ['KeyE'], power: ['KeyR'], unpower: ['KeyF'], trimUp: ['KeyT'], trimDown: ['KeyG'],
  flapsUp: ['KeyZ'], flapsDown: ['KeyX'], brakes: ['Space'], brakeL: ['Comma'], brakeR: ['Period'], park: ['KeyP'],
  view: ['KeyC'], lookL: ['KeyJ'], lookR: ['KeyL'], lookPanel: ['KeyK'], lookAhead: ['KeyI'], help: ['KeyH', 'F1'], pause: ['Escape'],
  radio1: ['Digit1', 'Numpad1'], radio2: ['Digit2', 'Numpad2'], radio3: ['Digit3', 'Numpad3'], radio4: ['Digit4', 'Numpad4'],
  flip: ['KeyY'], tune: ['KeyU'], transcript: ['KeyV'], starter: ['KeyN'], mixture: ['KeyM'], diagram: ['KeyB'],
};
const HELD = new Set([...KEYS.starter, ...KEYS.pitchDown, ...KEYS.pitchUp, ...KEYS.rollLeft, ...KEYS.rollRight, ...KEYS.rudLeft, ...KEYS.rudRight, ...KEYS.power, ...KEYS.unpower, ...KEYS.trimUp, ...KEYS.trimDown, ...KEYS.brakes, ...KEYS.brakeL, ...KEYS.brakeR]);

export const DEFAULTS = { sens: 1, spring: true, mouseYoke: true, invertPad: false, dead: 0.08, padCenter: null, sound: 0.8, quality: 'auto', expo: 0.35 };

export function createInput({ el, settings, onPress }) {
  const keys = new Set();
  const c = { elev: 0, ail: 0, rud: 0, throttle: 0, trim: 0, flaps: 0, brakeL: 0, brakeR: 0, park: true, mixture: 1 };
  const src = { kb: { e: 0, a: 0, r: 0 }, mouse: null, pad: null, touch: { e: 0, a: 0, active: false, thr: null, rud: 0, brake: 0 } };
  const has = (list) => list.some((k) => keys.has(k));
  const typing = (e) => /^(INPUT|SELECT|TEXTAREA)$/.test((e.target && e.target.tagName) || '') && e.target.type !== 'range';
  let last = { device: 'keyboard' };
  // gate.on false (the walkaround, getting in): the flight controls do nothing; help and pause still work
  const gate = { on: true };
  const ALWAYS = new Set(['help', 'pause', 'diagram']);

  window.addEventListener('keydown', (e) => {
    if (typing(e) || e.ctrlKey || e.metaKey || e.altKey) return;
    const code = e.code; last.device = 'keyboard';
    if (!gate.on) { for (const n of ALWAYS) if (KEYS[n].includes(code) && !e.repeat) { e.preventDefault(); press(n); } return; }
    if (HELD.has(code)) { e.preventDefault(); keys.add(code); if (e.shiftKey && KEYS.power.includes(code)) c.fullPower = true; if (e.shiftKey && KEYS.unpower.includes(code)) c.idle = true; return; }
    if (e.repeat) return;
    for (const [name, list] of Object.entries(KEYS)) if (list.includes(code)) { e.preventDefault(); press(name); return; }
  });
  // a flight key let go over a focused button (a radio choice, a checklist line) must not press that button: Space is the
  // brakes, never a click, so the radio and the panels can never take the brakes or the steering away
  window.addEventListener('keyup', (e) => { keys.delete(e.code); if (gate.on && HELD.has(e.code) && !typing(e)) e.preventDefault(); });
  window.addEventListener('blur', () => keys.clear());
  function press(name) {
    if (name === 'flapsDown') c.flaps = FLAP_NOTCHES[Math.min(3, FLAP_NOTCHES.indexOf(c.flaps) + 1)];
    else if (name === 'flapsUp') c.flaps = FLAP_NOTCHES[Math.max(0, FLAP_NOTCHES.indexOf(c.flaps) - 1)];
    else if (name === 'park') c.park = !c.park;
    if (onPress) onPress(name);
  }

  // ---- mouse: drag with the left button in the view moves the yoke (from where you pressed); the wheel moves the throttle
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !settings.mouseYoke || !gate.on) return;
    src.mouse = { x: e.clientX, y: e.clientY, e: 0, a: 0 }; try { el.setPointerCapture(e.pointerId); } catch { /* fine without */ } last.device = 'mouse';
  });
  el.addEventListener('pointermove', (e) => {
    if (!src.mouse || e.pointerType !== 'mouse') return; const k = 1 / (Math.min(el.clientWidth, el.clientHeight) * 0.28);
    src.mouse.a = clamp((e.clientX - src.mouse.x) * k, -1, 1); src.mouse.e = clamp((e.clientY - src.mouse.y) * k, -1, 1);
  });
  const endMouse = () => { src.mouse = null; };
  el.addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse' && e.button === 0) endMouse(); });
  el.addEventListener('pointercancel', endMouse);
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  el.addEventListener('wheel', (e) => { if (!gate.on) return; e.preventDefault(); c.throttle = clamp(c.throttle - Math.sign(e.deltaY) * 0.025, 0, 1); last.device = 'mouse'; }, { passive: false });

  // ---- gamepad: left stick yoke, triggers rudder, right stick up/down throttle, A brakes, B parking brake, D-pad trim and flaps
  const padPrev = {};
  function readPad(h) {
    const pads = navigator.getGamepads ? navigator.getGamepads() : []; const gp = [...pads].find((g) => g && g.connected);
    if (!gp) { src.pad = null; return; }
    const cen = settings.padCenter || [0, 0, 0, 0], dz = settings.dead, ex = settings.expo;
    const shape = (v) => { const a = Math.abs(v); if (a < dz) return 0; const n = (a - dz) / (1 - dz); return Math.sign(v) * (ex * n * n * n + (1 - ex) * n); };
    // after a centre calibration the stick still reaches full travel both ways: rescale each side from the new centre
    const ax = (i) => { const v = gp.axes[i] || 0, c0 = clamp(cen[i] || 0, -0.5, 0.5); return clamp(v >= c0 ? (v - c0) / (1 - c0) : (v - c0) / (1 + c0), -1, 1); };
    const btn = (i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5)), val = (i) => (gp.buttons[i] ? gp.buttons[i].value : 0);
    const p = { a: shape(ax(0)), e: shape(ax(1)) * (settings.invertPad ? -1 : 1), r: clamp(shape(val(7)) - shape(val(6)), -1, 1), thr: -shape(ax(3)), brake: btn(0) ? 1 : 0 };
    if (Math.abs(p.a) + Math.abs(p.e) + Math.abs(p.r) + Math.abs(p.thr) + p.brake > 0.05) last.device = 'gamepad';
    c.throttle = clamp(c.throttle + p.thr * 0.5 * h, 0, 1);
    if (btn(12)) c.trim = clamp(c.trim - 0.22 * h, -1, 1); if (btn(13)) c.trim = clamp(c.trim + 0.22 * h, -1, 1);   // D-pad up: nose down (like pushing); down: nose up
    const edge = (i, name) => { const b = btn(i); if (b && !padPrev[i]) press(name); padPrev[i] = b; };
    edge(14, 'flapsUp'); edge(15, 'flapsDown'); edge(1, 'park'); edge(3, 'view'); edge(9, 'pause'); edge(8, 'help'); edge(2, 'lookPanel');
    src.pad = p; src.padRaw = { axes: [...gp.axes].map((v) => +v.toFixed(3)), id: gp.id };
  }

  // ---- one fixed step: keys ramp the controls, everything is summed and limited
  function tick(h) {
    if (!gate.on) { keys.clear(); src.mouse = null; Object.assign(src.kb, { e: 0, a: 0, r: 0 }); c.elev = c.ail = c.rud = 0; return c; }
    const s = settings.sens, kb = src.kb;
    const rate = 1.5 * s, back = settings.spring ? 2.6 : 0;
    const tgt = (pos, neg, v) => (has(pos) ? toward(v, 1, rate * h) : has(neg) ? toward(v, -1, rate * h) : toward(v, 0, back * h));
    kb.e = tgt(KEYS.pitchUp, KEYS.pitchDown, kb.e); kb.a = tgt(KEYS.rollRight, KEYS.rollLeft, kb.a); kb.r = tgt(KEYS.rudRight, KEYS.rudLeft, kb.r);
    if (has(KEYS.power)) c.throttle = clamp(c.throttle + (c.fullPower ? 1.2 : 0.35) * h, 0, 1); else c.fullPower = false;
    if (has(KEYS.unpower)) c.throttle = clamp(c.throttle - (c.idle ? 1.2 : 0.35) * h, 0, 1); else c.idle = false;
    if (has(KEYS.trimUp)) c.trim = clamp(c.trim + 0.22 * h, -1, 1); if (has(KEYS.trimDown)) c.trim = clamp(c.trim - 0.22 * h, -1, 1);
    readPad(h);
    const t = src.touch, m = src.mouse, p = src.pad, g = s;
    c.elev = clamp(kb.e + (m ? m.e * g : 0) + (p ? -p.e * g : 0) + (t.active ? t.e : 0), -1, 1);
    c.ail = clamp(kb.a + (m ? m.a * g : 0) + (p ? p.a * g : 0) + (t.active ? t.a : 0), -1, 1);
    c.rud = clamp(kb.r + (p ? p.r * g : 0) + t.rud, -1, 1);
    const bAll = has(KEYS.brakes) || (p && p.brake) || t.brake ? 1 : 0;
    c.brakeL = toward(c.brakeL, Math.max(bAll, has(KEYS.brakeL) ? 1 : 0), 4 * h); c.brakeR = toward(c.brakeR, Math.max(bAll, has(KEYS.brakeR) ? 1 : 0), 4 * h);
    if (t.thr != null) c.throttle = t.thr;
    if (t.trimRate) c.trim = clamp(c.trim + t.trimRate * 0.22 * h, -1, 1);
    return c;
  }
  // calibrate the gamepad: whatever the sticks read now is their centre
  function calibrate() { const pads = navigator.getGamepads ? navigator.getGamepads() : []; const gp = [...pads].find((g) => g && g.connected); if (!gp) return false; settings.padCenter = [...gp.axes].map((v) => +v.toFixed(3)); return true; }
  return { c, keys, src, tick, press, calibrate, last, gate, releaseAll: () => keys.clear() };
}
