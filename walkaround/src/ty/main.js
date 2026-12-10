// Test Yourself, Stage 1: you fly the Cessna 172S at Aviationary Field. One page: the 3D airport and airplane from
// Section 7 (src/ap/scene.js), the flight model (fdm.js) at a fixed 240 Hz step, the pilot's controls (input.js), the
// sounds (audio.js), the instruments strip, a map, a guide for one lap of the pattern, and a radio tray whose choices never
// stop the airplane. window.__ty is the handle the browser tests use (tests/ty.cjs).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { createScene } from '../ap/scene.js';
import { heightAt, LANDS } from '../ap/land.js';
import AIRPORTS from '../ap/airports.json';
import { createFDM, C172, qMat } from './fdm.js';
import { airportGround } from './ground.js';
import { createInput, KEYS, DEFAULTS, FLAP_NOTCHES } from './input.js';
import { createAudio } from './audio.js';

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), wrap = (d) => ((d + 540) % 360) - 180, D2R = Math.PI / 180;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = (n) => Math.round(n).toLocaleString('en-US');
const MODELS = window.__AA_MODELS || '../walkaround/models/';
const QS = new URLSearchParams(location.search);
const STORE = 'aviation-academy-ty-v1';
const AP = AIRPORTS.KXYZ, GROUND = airportGround(AP), LAND = LANDS.KXYZ;
const FIELD_FT = AP.elev_ft, PATTERN_FT = FIELD_FT + 1000;

// ---------------------------------------------------------------- settings (kept in this browser)
const saved = (() => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } })();
const settings = { ...DEFAULTS, wind: 'n5', start: 'ramp', ...(saved.settings || {}) };
const save = () => { try { localStorage.setItem(STORE, JSON.stringify({ settings, landings: landings.slice(-20) })); } catch { /* private mode */ } };
const landings = saved.landings || [];
const WINDS = { calm: { dir: 0, kt: 0, label: 'Calm' }, n5: { dir: 360, kt: 5, label: '360° at 5 kt (straight down runway 36)' }, x10: { dir: 310, kt: 10, label: '310° at 10 kt (crosswind from the left)' } };

// ---------------------------------------------------------------- where you can start. x, y metres (x east, y north of the runway 36 threshold)
const STARTS = {
  ramp: { label: 'The ramp', desc: 'Engine running, parking brake set. Taxi out yourself.', init: { x: -205, y: 300, hdg: 90, rpm: 650 }, c: { throttle: 0, trim: 0.15, flaps: 0, park: true }, step: 0 },
  runway: { label: 'Runway 36', desc: 'Lined up on the centreline, ready to go.', init: { x: 0, y: 28, hdg: 0, rpm: 650 }, c: { throttle: 0, trim: 0.15, flaps: 0, park: false }, step: 2 },
  downwind: { label: 'Downwind', desc: 'Level at 2,450 ft, 90 knots, west of the field.', init: { x: -1100, y: 700, z: 304.8, hdg: 180, kias: 90, rpm: 2250, alpha: 0.05, pitch: 3 }, c: { throttle: 0.5, trim: -0.12, flaps: 0, park: false }, step: 5 },
  final: { label: 'Final', desc: '1.3 miles out, flaps 30, 65 knots. Just land it.', init: { x: 0, y: -2400, z: 126, hdg: 0, kias: 65, rpm: 1600, alpha: 0.09, pitch: 2, flaps: 30 }, c: { throttle: 0.33, trim: 0.36, flaps: 30, park: false }, step: 7 },
};

// ---------------------------------------------------------------- the lap, one step at a time
const STEPS = [
  { t: 'Taxi to runway 36', p: 'Release the parking brake (<kbd>P</kbd>). A little power (<kbd>R</kbd>) gets you rolling; turn with the rudder pedals (<kbd>Q</kbd> <kbd>E</kbd>), which steer the nose wheel. Go east to the ramp lane, north to the exit, then right on Taxiway A and south to A1. Keep to a fast walk in turns.', done: (o, g) => g.kind === 'taxiway' && g.id === 'A1' },
  { t: 'Stop at the hold line', p: 'Turn left onto A1 and stop before the yellow hold lines (<kbd>Space</kbd> brakes). Before you cross: call the tower in the radio tray (keys <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd>). Your hands stay on the controls.', done: (o, g) => g.kind === 'runway' },
  { t: 'Line up and take off', p: 'Line up on the runway 36 centreline. Full power (<kbd>Shift</kbd>+<kbd>R</kbd>), keep straight with right rudder (<kbd>E</kbd>). At 55 knots ease the yoke back (<kbd>S</kbd>) and let it fly. Climb at 74 knots.', done: (o) => !o.onGround && o.agl > 20 },
  { t: 'Climb out', p: 'Hold 74 knots with the nose: about 8 to 10 degrees up. Small right rudder keeps the ball centred. At 2,150 ft on the altimeter (700 ft above the field), turn left to 270.', done: (o) => o.altFt > FIELD_FT + 650 && Math.abs(wrap(o.hdg - 270)) < 25 },
  { t: 'Crosswind', p: 'Keep climbing on 270. When the runway is behind your left shoulder, turn left again to 180, the downwind leg.', done: (o) => Math.abs(wrap(o.hdg - 180)) < 25 && o.x < -600 },
  { t: 'Downwind and trim', p: 'Level at 2,450 ft (1,000 above the field), power back to about 2,200 RPM, 90 to 100 knots. Then trim: press <kbd>T</kbd> (nose up) or <kbd>G</kbd> (nose down) until the nose stays put with no keys pressed. Follow the highway south.', done: (o) => o.y < -150 && o.x < -500 },
  { t: 'Base', p: 'Abeam the runway numbers: power to about 1,500 RPM, flaps 10 (<kbd>X</kbd>), slow to 75 knots. Near the water tower, turn left to 090 and add flaps 20.', done: (o) => Math.abs(wrap(o.hdg - 90)) < 30 && o.y < -300 },
  { t: 'Final', p: 'Turn left to line up with runway 36. Flaps 30, 65 knots. Aim at the numbers: if they move up the windshield you are low (add power), down and you are high (less power).', done: (o) => o.onGround && o.mains > 0 },
  { t: 'Touchdown and rollout', p: 'Over the runway: power to idle, raise the nose a little at a time and hold it off; the main wheels first. Then keep straight with the rudder, brake (<kbd>Space</kbd>) and slow to a walk. Turn off at a taxiway.', done: (o, g) => o.onGround && o.gs < 6 && g.kind !== 'runway' },
  { t: 'Clear of the runway', p: 'You flew a lap. Stop, set the parking brake (<kbd>P</kbd>), and look at your landing numbers. Start over to try again, or pick a different start.', done: () => false },
];

export async function start() {
  const stage = $('#stage');
  let S;
  try { S = await createScene({ stage, lookFilter: (e) => e.pointerType !== 'mouse' || e.button !== 0 || !settings.mouseYoke }); }
  catch (e) { $('#veil').innerHTML = `<div><b>The 3D airplane could not load.</b>${esc(e.message)}</div>`; throw e; }
  $('#veil').hidden = true;
  S.setTod('day'); S.hideOthers(); S.st.hfov = 74; S.st.chase = { dist: 24, h: 6.5 };
  const np = S.np;
  loadLandmarks(S).catch((e) => console.warn('landmarks', e));

  // ---- the flight model, with the airport's surfaces and buildings and the land's height beyond the field
  const fdm = createFDM({ fieldFt: FIELD_FT, ground: (x, y) => heightAt(LAND, x, y), surface: GROUND.surface, obstacles: GROUND.obstacles });
  const audio = createAudio(); audio.setVolume(settings.sound);
  const input = createInput({ el: S.renderer.domElement, settings, onPress });
  const wantTouch = matchMedia('(pointer: coarse)').matches || QS.has('touch');
  $('#touch').hidden = !wantTouch; setupTouch(input);
  // the step guide sits just under the top buttons, however many rows they wrap into on a narrow screen
  const placeGuide = () => { $('#guide').style.top = Math.round($('#top').getBoundingClientRect().bottom + 6) + 'px'; };
  new ResizeObserver(placeGuide).observe($('#top')); placeGuide();

  // the propeller and the engine's gauges follow the flight model
  np.eng.ext = (dt) => { np.P.rpm = np.T.rpm = fdm.s.omega * 30 / Math.PI; np.P.prop_angle = (np.P.prop_angle + np.P.rpm * 6 * dt) % 360; };

  let paused = false, lockstep = QS.has('lockstep'), cur = 'ramp', step = 0, ended = false, lastEv = 0, vsi = 0, lastTdShown = null, frames = 0;
  const radio = createRadioTray();
  function setWind() { const w = WINDS[settings.wind] || WINDS.n5; fdm.setWind(w.dir, w.kt); S.wind.dir = w.dir || 360; S.wind.kt = w.kt; }
  function begin(name) {
    cur = name; const st = STARTS[name]; ended = false; paused = false; setWind();
    Object.assign(input.c, { elev: 0, ail: 0, rud: 0, brakeL: 0, brakeR: 0 }, st.c); input.releaseAll();
    fdm.reset({ ...st.init, throttle: st.c.throttle, trim: st.c.trim }); fdm.s.flaps = st.init.flaps || 0;
    step = st.step; showStep(); radio.reset(name); lastEv = fdm.s.evN || 0; vsi = 0; lastTdShown = null;
    for (const id of ['ovEnd', 'ovStart', 'ovPause']) $('#' + id).hidden = true;
    S.look(0, name === 'final' || name === 'downwind' ? -3 : -4); S.st.hfov = 74; place(); toast(`Starting: ${st.label}.`, '');
  }

  // ---- put the 3D airplane where the flight model says, and move its controls and gauges
  const R = new Array(9), mx = new THREE.Matrix4(), q3 = new THREE.Quaternion(), ax = new THREE.Vector3(), ay = new THREE.Vector3(), az = new THREE.Vector3(), org = new THREE.Vector3(), cg = new THREE.Vector3();
  function place() {
    const o = fdm.s.out; qMat(fdm.s.q, R);
    ax.set(R[3], -R[6], -R[0]); ay.set(-R[5], R[8], R[2]); az.set(R[4], -R[7], -R[1]); mx.makeBasis(ax, ay, az); q3.setFromRotationMatrix(mx);
    cg.set(o.x, o.z, -o.y); org.copy(cg).addScaledVector(ax, -fdm.cgX).addScaledVector(ay, -C172.cgY);
    const nose = org.clone().addScaledVector(ax, S.NOSE);
    S.setCraft(org, q3, { x: nose.x, y: -nose.z, z: Math.max(0, o.agl - C172.cgY), hdg: o.hdg, pitch: o.pitch, bank: o.bank });
    const c = input.c, P = np.P, T = np.T, de = o.de;
    const yoke = de < 0 ? -de / C172.limits.elevUp : -de / C172.limits.elevDown;
    const set = (k, v) => { P[k] = T[k] = v; };
    set('yoke_pitch', clamp(yoke, -1, 1)); set('yoke_roll', c.ail); set('rudder', c.rud); set('flaps', o.flaps); set('trim', c.trim); set('throttle', c.throttle); set('mixture', 1); set('parking_brake', c.park ? 1 : 0);
    set('airspeed', Math.max(0, o.ias)); set('altitude', o.altFt); set('heading', o.hdg); set('bank', o.bank); set('pitch', clamp(o.pitch, -30, 30));
    set('turn_rate', clamp(o.turnRate / 3, -2, 2)); set('slip', clamp(-o.slip / 0.15, -1, 1)); set('vspeed', vsi);
    np.wake();
  }

  // ---- the frame: fixed steps for the time that passed, then the picture, the strip, the sounds
  S.onFrame((dt) => {
    frames++;
    if (!paused && !ended && !lockstep) fdm.advance(dt, (h) => input.tick(h), 0.25);
    const o = fdm.s.out; vsi += (o.vs - vsi) * Math.min(1, dt / 1.3);
    place(); hud(o); audio.update(o, S.st.view === 'seat', paused || ended); events(o); guide(o); radio.update(o); drawMap(o);
  });
  function advanceLocked(sec) { const n = Math.round(sec / fdm.H); for (let i = 0; i < n && !ended; i++) { if (fdm.s.crashed) break; fdm.step(fdm.H, input.tick(fdm.H)); } }

  // ---- instruments strip
  const ro = (id, v, cls) => { const e = $('#ro-' + id); e.firstElementChild.textContent = v; e.className = 'ro' + (cls ? ' ' + cls : ''); };
  function hud(o) {
    ro('ias', Math.max(0, Math.round(o.ias)), o.ias > C172.speeds.vne ? 'bad' : (o.flaps > 10.5 && o.ias > 85) || (o.flaps > 0.5 && o.ias > 110) ? 'warn' : '');
    ro('alt', String(Math.round(o.altFt / 10) * 10)); ro('vs', (vsi > 0 ? '+' : '') + Math.round(vsi / 10) * 10); ro('hdg', String(Math.round(o.hdg) % 360 || 360).padStart(3, '0')); ro('rpm', String(Math.round(o.rpm / 10) * 10), o.rpm > 2700 ? 'bad' : '');
    const c = input.c; $('#yokebox i').style.left = 50 + c.ail * 45 + '%'; $('#yokebox i').style.top = 50 - c.elev * 45 + '%'; $('#rudbar i').style.left = 50 + c.rud * 45 + '%';
    $('#thrbar i').style.height = c.throttle * 100 + '%'; if (input.src.touch.thr == null) $('#tthr i').style.height = c.throttle * 100 + '%'; $('#trimbar i').style.top = 50 - c.trim * 46 + '%';
    $('#flapro b').textContent = Math.round(o.flaps) + '°' + (Math.abs(o.flaps - c.flaps) > 0.5 ? '→' + c.flaps : '');
    $('#ro-brk b').textContent = c.park ? 'PARK' : c.brakeL > 0.05 || c.brakeR > 0.05 ? (c.brakeL > 0.05 && c.brakeR > 0.05 ? 'ON' : c.brakeL > 0.05 ? 'LEFT' : 'RIGHT') : '—';
    $('#ro-brk').className = 'ro' + (c.park ? ' bad' : c.brakeL > 0.05 || c.brakeR > 0.05 ? ' warn' : '');
    $('#stall').hidden = !o.stallHorn || ended;
  }

  // ---- what the flight model reports: touchdowns, bounces, limits, crashes
  function events(o) {
    for (const e of fdm.s.events) {
      if (e.n <= lastEv) continue; lastEv = e.n;
      if (e.kind === 'touchdown') { audio.chirp(Math.min(1, Math.max(0.25, e.td.fpm / 500))); }
      if (e.kind === 'crash') { crash(e.text); return; }
      toast(e.text, e.kind === 'touchdown' ? (e.td.kind === 'gentle' || e.td.kind === 'normal' ? 'good' : 'bad') : e.kind === 'limit' || e.kind === 'strike' || e.kind === 'hard' || e.kind === 'bounce' || e.kind === 'nosefirst' ? 'bad' : '');
    }
    // the landing report, once the airplane has slowed after a touchdown
    const td = fdm.s.lastTd;
    if (td && td !== lastTdShown && o.onGround && o.gs < 25) {
      lastTdShown = td; const g = GROUND.where(td.x, td.y);
      const past = td.y, off = td.x, side = off > 0 ? 'right' : 'left';
      const rep = { when: new Date().toISOString(), fpm: Math.round(td.fpm), kind: td.kind, ias: Math.round(td.ias), past: Math.round(past), off: +off.toFixed(1), bounce: td.bounce, noseFirst: td.noseFirst, pitch: +td.pitch.toFixed(1), onRunway: g.kind === 'runway' };
      landings.push(rep); save();
      toast(`Landing: ${rep.fpm} ft/min down (${rep.kind}), ${rep.ias} knots, ${rep.onRunway ? `${fmt(rep.past * 3.281)} ft past the threshold, ${Math.abs(rep.off * 3.281).toFixed(0)} ft ${side} of the centreline` : 'NOT on the runway'}${rep.bounce ? ', bounced' : ''}${rep.noseFirst ? ', nose wheel first' : ''}.`, rep.kind === 'hard' || rep.bounce || rep.noseFirst || !rep.onRunway ? 'bad' : 'good', 9000);
    }
  }
  function crash(text) {
    ended = true; input.releaseAll();
    $('#en-h').textContent = 'The flight ended';
    $('#endbody').innerHTML = `<p>${esc(text)}</p><p class="sub">In the airplane this would be an accident. Here you can start again from the same place, or pick another start.</p>`;
    $('#ovEnd').hidden = false; $('#en-again').focus();
  }

  // ---- the guide
  function showStep() { const s = STEPS[step]; $('#gt').textContent = `Step ${step + 1} of ${STEPS.length}: ${s.t}`; $('#gp').innerHTML = s.p; $('#gn').textContent = ''; }
  function guide(o) {
    const g = GROUND.where(o.x, o.y);
    if (step < STEPS.length - 1 && STEPS[step].done(o, g)) { step++; showStep(); }
    // the line under the guide: where you are on the airport, and how far from the line you are following
    let cue = '';
    if (o.onGround) {
      if (g.kind === 'taxiway' || g.kind === 'taxilane' || g.kind === 'runway') {
        const cl = centreline(o.x, o.y, g); const rx = Math.cos(o.hdg * D2R), ry = -Math.sin(o.hdg * D2R); // right of the nose, in x east / y north
        const side = (o.x - cl.x) * rx + (o.y - cl.y) * ry;
        cue = `${g.kind === 'runway' ? 'Runway ' + g.id : g.kind === 'taxiway' ? 'Taxiway ' + g.id : 'Ramp lane'} · ${Math.abs(side).toFixed(1)} m ${side > 0 ? 'right' : 'left'} of the centreline · ${o.gs.toFixed(0)} kt`;
      } else cue = `${g.kind === 'ramp' ? 'On the ramp' : 'On the grass'} · ${o.gs.toFixed(0)} kt`;
    } else cue = `${fmt(o.agl / 0.3048)} ft above the ground`;
    const last = landings[landings.length - 1]; if (last && step >= 8) cue += ` · last touchdown ${last.fpm} ft/min`;
    $('#cue').textContent = cue;
  }
  function centreline(x, y, g) {
    const segs = g.kind === 'runway' ? GROUND.rwys.filter((r) => r.id === g.id).map((r) => [[r.a.x, r.a.y], [r.b.x, r.b.y]]) : g.kind === 'taxiway' ? GROUND.twys.filter((t) => t.id === g.id).map((t) => [t.a, t.b]) : (AP.taxilanes || []).flatMap((t) => t.pts.slice(1).map((p, i) => [t.pts[i], p]));
    let best = { d: 1e9, x, y };
    for (const [a, b] of segs) { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L2, 0, 1), px = a[0] + t * dx, py = a[1] + t * dy, d = Math.hypot(x - px, y - py); if (d < best.d) best = { d, x: px, y: py }; }
    return best;
  }
  $('#gnext').onclick = () => { if (step < STEPS.length - 1) { step++; showStep(); } };
  $('#gprev').onclick = () => { if (step > 0) { step--; showStep(); } };
  $('#gmin').onclick = () => { const m = $('#guide').classList.toggle('min'); $('#gmin').textContent = m ? 'Show' : 'Hide'; };

  // ---- toasts
  function toast(text, cls = '', ms = 5000) { if (!text) return; const el = document.createElement('div'); el.className = 'toast panel ' + cls; el.textContent = text; $('#toasts').prepend(el); while ($('#toasts').children.length > 3) $('#toasts').lastChild.remove(); setTimeout(() => el.remove(), ms); }

  // ---- keys that act once
  function onPress(name) {
    audio.start();
    if (name === 'view') toggleView();
    else if (name === 'help') openOv('ovHelp');
    else if (name === 'pause') { if (!$('#ovHelp').hidden || !$('#ovSet').hidden) { closeOv(); return; } if (!ended) { paused = !paused; $('#ovPause').hidden = !paused; } }
    else if (name === 'lookL') S.look(-62, -8); else if (name === 'lookR') S.look(62, -8); else if (name === 'lookAhead') { S.look(0, -4); S.st.hfov = 74; }
    else if (name === 'lookPanel') { const on = S.st.hfov !== 40; S.look(on ? -6 : 0, on ? -24 : -4); S.st.hfov = on ? 40 : 74; }
    else if (/^radio\d$/.test(name)) radio.choose(+name.slice(5) - 1);
    else if (name === 'flapsUp' || name === 'flapsDown') toast(`Flaps ${input.c.flaps}°`, '', 1500);
    else if (name === 'park') toast(input.c.park ? 'Parking brake set' : 'Parking brake off', '', 1500);
  }
  function toggleView() { const v = S.st.view === 'seat' ? 'chase' : 'seat'; S.setView(v); S.look(0, v === 'seat' ? -4 : 0); $('#bview').innerHTML = v === 'seat' ? 'Outside view <kbd>C</kbd>' : 'Cockpit view <kbd>C</kbd>'; }

  // ---- overlays
  function openOv(id) { closeOv(); if (id === 'ovHelp') $('#helpbody').innerHTML = helpHTML(); if (id === 'ovSet') drawSettings(); $('#' + id).hidden = false; paused = true; const b = $('#' + id + ' [data-close]'); if (b) b.focus(); }
  function closeOv() { for (const id of ['ovHelp', 'ovSet', 'ovPause']) $('#' + id).hidden = true; if ($('#ovStart').hidden && $('#ovEnd').hidden) paused = false; }
  $$('[data-close]').forEach((b) => (b.onclick = () => { closeOv(); audio.start(); }));
  $('#bhelp').onclick = () => openOv('ovHelp'); $('#bset').onclick = () => openOv('ovSet'); $('#bview').onclick = toggleView;
  $('#bstart').onclick = () => showStart(); $('#pa-start').onclick = () => showStart(); $('#pa-help').onclick = () => openOv('ovHelp');
  $('#en-again').onclick = () => begin(cur); $('#en-start').onclick = () => showStart();
  function showStart() {
    closeOv(); paused = true; $('#ovEnd').hidden = true;
    $('#starts').innerHTML = Object.entries(STARTS).map(([k, s]) => `<button data-st="${k}" aria-pressed="${k === settings.start}"><b>${esc(s.label)}</b><span>${esc(s.desc)}</span></button>`).join('');
    $$('#starts button').forEach((b) => (b.onclick = () => { settings.start = b.dataset.st; save(); $$('#starts button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }));
    $('#ovStart').hidden = false; $('#go').focus();
  }
  $('#go').onclick = () => { audio.start(); begin(settings.start); };
  $('#go-help').onclick = () => { $('#ovStart').hidden = true; openOv('ovHelp'); };
  ['pointerdown', 'keydown'].forEach((t) => window.addEventListener(t, () => audio.start(), { once: true }));

  function helpHTML() {
    const k = (list) => list.map((c) => `<kbd>${c.replace(/^Key|^Digit/, '').replace('Arrow', '').replace('Comma', ',').replace('Period', '.').replace('Escape', 'Esc')}</kbd>`).join(' ');
    const rows = [
      ['Nose down / nose up (yoke)', `${k(KEYS.pitchDown)} / ${k(KEYS.pitchUp)}`], ['Roll left / right (yoke)', `${k(KEYS.rollLeft)} / ${k(KEYS.rollRight)}`],
      ['Rudder left / right (also steers on the ground)', `${k(KEYS.rudLeft)} / ${k(KEYS.rudRight)}`], ['More / less power', `${k(KEYS.power)} / ${k(KEYS.unpower)} (hold); <kbd>Shift</kbd>+${k(KEYS.power)} full, <kbd>Shift</kbd>+${k(KEYS.unpower)} idle; mouse wheel`],
      ['Trim nose up / nose down', `${k(KEYS.trimUp)} / ${k(KEYS.trimDown)} (hold)`], ['Flaps up / down one notch (0, 10, 20, 30)', `${k(KEYS.flapsUp)} / ${k(KEYS.flapsDown)}`],
      ['Brakes (both / left / right)', `${k(KEYS.brakes)} / ${k(KEYS.brakeL)} / ${k(KEYS.brakeR)}`], ['Parking brake', k(KEYS.park)],
      ['Look left / right / at the panel / ahead', `${k(KEYS.lookL)} ${k(KEYS.lookR)} ${k(KEYS.lookPanel)} ${k(KEYS.lookAhead)}; or drag with the right mouse button`], ['Outside view', k(KEYS.view)],
      ['Radio choices', `${k(KEYS.radio1)} ${k(KEYS.radio2)} ${k(KEYS.radio3)} or click; the airplane keeps flying`], ['Pause, controls', `${k(KEYS.pause)}, ${k(KEYS.help)}`],
    ];
    return `<p class="sub">The yoke and rudder spring back to centre when you let go; the trim decides where the nose sits with your hands off. Throttle, trim and flaps stay where you put them.</p>
      <h2>Keyboard</h2><table class="keys">${rows.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>
      <h2>Mouse</h2><p>Drag with the left button anywhere in the view to move the yoke (from where you pressed; let go and it centres). Wheel: throttle. Right button drag: look around.</p>
      <h2>Gamepad</h2><p>Left stick: yoke. Triggers: rudder left and right. Right stick up and down: power. A: brakes. B: parking brake. D-pad up and down: trim nose down and nose up; left and right: flaps up and down. Y: outside view. X: look at the panel. Start: pause. Set the dead zone and centre in Settings.</p>
      <h2>Touch</h2><p>Left circle: yoke. Right slider: power. Buttons: rudder, flaps, trim, brakes, parking brake. Drag the view with one finger to look around.</p>`;
  }
  function drawSettings() {
    $('#setbody').innerHTML = `
      <h2>Controls</h2>
      <div class="row"><label>Sensitivity <input type="range" id="s-sens" min="0.5" max="1.5" step="0.05" value="${settings.sens}"></label><span id="s-sensv">${settings.sens.toFixed(2)}</span></div>
      <div class="row"><label><input type="checkbox" id="s-spring" ${settings.spring ? 'checked' : ''}> Keyboard yoke and rudder spring back to centre</label></div>
      <div class="row"><label><input type="checkbox" id="s-mouse" ${settings.mouseYoke ? 'checked' : ''}> Left mouse drag moves the yoke (off: it looks around)</label></div>
      <h2>Gamepad</h2>
      <div class="row"><label>Dead zone <input type="range" id="s-dead" min="0" max="0.3" step="0.01" value="${settings.dead}"></label><span id="s-deadv">${settings.dead.toFixed(2)}</span><label>Curve <input type="range" id="s-expo" min="0" max="0.9" step="0.05" value="${settings.expo}"></label></div>
      <div class="row"><label><input type="checkbox" id="s-inv" ${settings.invertPad ? 'checked' : ''}> Invert pitch (stick forward = nose up)</label><button id="s-cal">Set centre: let go of the sticks, then press</button></div>
      <p id="padinfo">No gamepad found. Press a button on it to wake it up.</p>
      <h2>Weather</h2><div class="row">${Object.entries(WINDS).map(([k, w]) => `<label><input type="radio" name="wind" value="${k}" ${settings.wind === k ? 'checked' : ''}> ${esc(w.label)}</label>`).join('')}</div>
      <h2>Sound and picture</h2>
      <div class="row"><label>Volume <input type="range" id="s-vol" min="0" max="1" step="0.05" value="${settings.sound}"></label><label>Picture <select id="s-q"><option value="auto">Automatic</option><option value="low">Faster (lower detail)</option><option value="high">Sharper</option></select></label></div>`;
    $('#s-q').value = settings.quality;
    const bind = (id, f) => $(id).addEventListener('input', (e) => { f(e.target); save(); });
    bind('#s-sens', (t) => { settings.sens = +t.value; $('#s-sensv').textContent = settings.sens.toFixed(2); });
    bind('#s-spring', (t) => { settings.spring = t.checked; }); bind('#s-mouse', (t) => { settings.mouseYoke = t.checked; });
    bind('#s-dead', (t) => { settings.dead = +t.value; $('#s-deadv').textContent = settings.dead.toFixed(2); }); bind('#s-expo', (t) => { settings.expo = +t.value; });
    bind('#s-inv', (t) => { settings.invertPad = t.checked; }); bind('#s-vol', (t) => { settings.sound = +t.value; audio.setVolume(settings.sound); });
    bind('#s-q', (t) => { settings.quality = t.value; applyQuality(); });
    $$('input[name=wind]').forEach((r) => r.addEventListener('change', () => { settings.wind = r.value; setWind(); save(); }));
    $('#s-cal').onclick = () => { $('#padinfo').textContent = input.calibrate() ? 'Centre set.' : 'No gamepad found.'; save(); };
    const tick = () => { if ($('#ovSet').hidden) return; const r = input.src.padRaw; if (r) $('#padinfo').textContent = `${r.id.slice(0, 40)} · sticks ${r.axes.slice(0, 4).map((v) => v.toFixed(2)).join(' ')} · yoke ${(input.c.ail * 100).toFixed(0)}% / ${(input.c.elev * 100).toFixed(0)}% · rudder ${(input.c.rud * 100).toFixed(0)}%`; requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
  function applyQuality() { const d = window.devicePixelRatio || 1; S.renderer.setPixelRatio(settings.quality === 'low' ? Math.min(d, 1) * 0.7 : settings.quality === 'high' ? Math.min(d, 2) : Math.min(d, 1.5)); window.dispatchEvent(new Event('resize')); }
  applyQuality();

  // ---- the map, north up, centred on you
  const mc = $('#mapc'), mg = mc.getContext('2d');
  function drawMap(o) {
    if (frames % 3) return;
    const W = mc.width, k = o.onGround ? 0.42 : 0.075, cx = o.onGround ? o.x : clamp(o.x, -2200, 1400), cy = o.onGround ? o.y : clamp(o.y, -2400, 3200);
    const X = (x) => W / 2 + (x - cx) * k, Y = (y) => W / 2 - (y - cy) * k;
    mg.fillStyle = '#2f4a2a'; mg.fillRect(0, 0, W, W);
    // highway and water tower (landmarks for the pattern)
    mg.strokeStyle = '#6e6a62'; mg.lineWidth = Math.max(2, 14 * k); mg.beginPath(); mg.moveTo(X(LM.road.x), Y(LM.road.y0)); mg.lineTo(X(LM.road.x), Y(LM.road.y1)); mg.stroke();
    mg.fillStyle = '#d9d2c3'; mg.beginPath(); mg.arc(X(LM.tower.x), Y(LM.tower.y), Math.max(4, 12 * k), 0, 7); mg.fill();
    for (const r of AP.ramps) { mg.fillStyle = '#7d7c78'; mg.beginPath(); r.poly.forEach(([x, y], i) => (i ? mg.lineTo(X(x), Y(y)) : mg.moveTo(X(x), Y(y)))); mg.closePath(); mg.fill(); }
    mg.lineCap = 'butt';
    for (const t of GROUND.twys) { mg.strokeStyle = '#8a8984'; mg.lineWidth = Math.max(1.5, t.w * k); mg.beginPath(); mg.moveTo(X(t.a[0]), Y(t.a[1])); mg.lineTo(X(t.b[0]), Y(t.b[1])); mg.stroke(); }
    for (const t of AP.taxilanes || []) { mg.strokeStyle = '#8a8984'; mg.lineWidth = Math.max(1, 8 * k); mg.beginPath(); t.pts.forEach(([x, y], i) => (i ? mg.lineTo(X(x), Y(y)) : mg.moveTo(X(x), Y(y)))); mg.stroke(); }
    for (const r of GROUND.rwys) { mg.strokeStyle = '#3d3f42'; mg.lineWidth = Math.max(3, r.w * k); mg.beginPath(); mg.moveTo(X(r.a.x), Y(r.a.y)); mg.lineTo(X(r.b.x), Y(r.b.y)); mg.stroke(); }
    if (o.onGround) { // taxiway centrelines and names, hold lines
      mg.strokeStyle = '#e8c33a'; mg.lineWidth = 1.5; for (const t of GROUND.twys) { mg.beginPath(); mg.moveTo(X(t.a[0]), Y(t.a[1])); mg.lineTo(X(t.b[0]), Y(t.b[1])); mg.stroke(); }
      mg.fillStyle = '#f4d547'; mg.font = 'bold 22px B612, sans-serif'; mg.textAlign = 'center'; mg.textBaseline = 'middle';
      for (const t of AP.taxiways) { const a = t.pts[0], b = t.pts[1], mx2 = t.id === 'A' ? -120 : (a[0] + b[0]) / 2, my = t.id === 'A' ? clamp(o.y + 120, -20, 1540) : (a[1] + b[1]) / 2; mg.fillText(t.id, X(mx2) + (t.id === 'A' ? -16 : 0), Y(my) - (t.id === 'A' ? 0 : 16)); }
      mg.strokeStyle = '#f4d547'; mg.lineWidth = 3; for (const h of AP.holds) if (h.rwy === '18/36') { mg.beginPath(); mg.moveTo(X(h.x), Y(h.y - 6)); mg.lineTo(X(h.x), Y(h.y + 6)); mg.stroke(); }
    } else { // the pattern for runway 36
      mg.setLineDash([8, 8]); mg.strokeStyle = 'rgba(229,139,208,.9)'; mg.lineWidth = 2; mg.beginPath(); mg.moveTo(X(0), Y(1700)); mg.lineTo(X(-1100), Y(1700)); mg.lineTo(X(-1100), Y(-1150)); mg.lineTo(X(0), Y(-1150)); mg.lineTo(X(0), Y(0)); mg.stroke(); mg.setLineDash([]);
    }
    mg.fillStyle = '#fff'; mg.font = 'bold 20px B612, sans-serif'; mg.textAlign = 'center'; mg.fillText('36', X(0), Y(-60) + (o.onGround ? 0 : 6)); mg.fillText('18', X(0), Y(1590));
    // you
    mg.save(); mg.translate(X(o.x), Y(o.y)); mg.rotate(o.hdg * D2R); mg.fillStyle = '#FFB547'; mg.strokeStyle = '#111'; mg.lineWidth = 2; mg.beginPath(); mg.moveTo(0, -14); mg.lineTo(9, 10); mg.lineTo(0, 5); mg.lineTo(-9, 10); mg.closePath(); mg.fill(); mg.stroke(); mg.restore();
    $('#maplbl').textContent = o.onGround ? 'North up · about 900 m across' : 'North up · the pattern for runway 36';
  }

  // ---- the radio tray (preview): two calls in the lap. A choice never stops the airplane.
  function createRadioTray() {
    let cur2 = null, firedTo = new Set(); const score = [];
    const CALLS = {
      ready: { stn: 'Aviationary Tower', freq: '118.30', heard: 'You are holding short of runway 36 at A1. Call the tower.', choices: [
        { t: 'Aviationary Tower, Skyhawk Three Alpha Victor, holding short runway three six at Alpha One, ready for departure, left closed traffic.', ok: true, reply: 'Skyhawk Three Alpha Victor, Aviationary Tower, runway three six, cleared for takeoff, make left closed traffic.' },
        { t: 'Aviationary Ground, Skyhawk Three Alpha Victor, ready to go.', ok: false, why: 'That is Ground, and the airplane is about to use the runway: the tower clears you onto it.', reply: '(Ground) Skyhawk Three Alpha Victor, contact tower one one eight point three.' },
        { t: 'Skyhawk Three Alpha Victor, taking runway three six.', ok: false, why: 'At a towered airport you need a clearance before you enter the runway; this only says what you are doing.', reply: 'Aircraft calling, say again your call sign and request.' },
      ] },
      land: { stn: 'Aviationary Tower', freq: '118.30', heard: 'Tower: "Skyhawk Three Alpha Victor, runway three six, cleared to land."', choices: [
        { t: 'Roger.', ok: false, why: 'A landing clearance is read back with the runway and your call sign.', reply: 'Skyhawk Three Alpha Victor, read back the clearance.' },
        { t: 'Cleared to land runway three six, Skyhawk Three Alpha Victor.', ok: true, reply: '' },
        { t: 'Cleared to land runway one eight, Three Alpha Victor.', ok: false, why: 'Wrong runway: you were cleared for three six. A wrong readback never counts as a clearance.', reply: 'Skyhawk Three Alpha Victor, negative, runway three six, cleared to land.' },
      ] },
    };
    function show(id) { cur2 = { id, ...CALLS[id], answered: false }; firedTo.add(id); $('#radio').hidden = false; $('#rstn').textContent = cur2.stn; $('#rfreq').textContent = cur2.freq; $('#rheard').textContent = cur2.heard; $('#rres').textContent = ''; draw(); }
    function draw() { $('#rchoices').innerHTML = cur2.choices.map((c, i) => `<li><button data-i="${i}"><kbd>${i + 1}</kbd>${esc(c.t)}</button></li>`).join(''); $$('#rchoices button').forEach((b) => (b.onclick = () => choose(+b.dataset.i))); }
    function choose(i) {
      if (!cur2 || cur2.answered) return; const c = cur2.choices[i]; if (!c) return; score.push({ id: cur2.id, ok: c.ok, t: fdm.s.t });
      if (c.ok) { cur2.answered = true; $('#rres').innerHTML = `<b style="color:var(--green)">Correct.</b> ${c.reply ? esc(c.reply) : 'No reply needed.'}`; $('#rchoices').innerHTML = ''; setTimeout(() => { if (cur2 && cur2.answered) $('#radio').hidden = true; }, 7000); }
      else { $('#rres').innerHTML = `<b style="color:var(--red)">Not this one.</b> ${esc(c.why)} <i>${esc(c.reply)}</i>`; }
    }
    function update(o) {
      if (ended) return;
      if (!firedTo.has('ready') && o.onGround && Math.hypot(o.x + 45, o.y - 8) < 40 && o.gs < 4) show('ready');
      if (!firedTo.has('land') && !o.onGround && o.x < -700 && o.y < 300 && Math.abs(wrap(o.hdg - 180)) < 30) show('land');
    }
    return { update, choose, reset(name) { firedTo = new Set(name === 'final' ? ['ready', 'land'] : name === 'downwind' || name === 'runway' ? ['ready'] : []); cur2 = null; $('#radio').hidden = true; }, get score() { return score; } };
  }

  // ---- test handle
  window.__ty = { S, fdm, input, settings, begin, place, out: () => fdm.s.out, advance: advanceLocked, setLock: (v) => { lockstep = v; }, get step() { return step; }, get ended() { return ended; }, get paused() { return paused; }, radio, landings, GROUND, STEPS, toggleView, onPress };
  if (QS.has('start')) { settings.start = QS.get('start'); begin(settings.start); } else showStart();
}

// ---------------------------------------------------------------- pattern landmarks (models/ty/landmarks.glb, built in Blender)
const LM = { road: { x: -1150, y0: -3300, y1: 3700 }, tower: { x: -1200, y: -1150 } };
async function loadLandmarks(S) {
  const draco = new DRACOLoader().setDecoderPath(MODELS + 'draco/');
  const g = await new GLTFLoader().setDRACOLoader(draco).loadAsync(MODELS + 'ty/landmarks.glb'); draco.dispose();
  g.scene.traverse((o) => { o.layers.set(0); if (o.isMesh) { o.geometry.computeVertexNormals(); const m = o.material; const nm = m.name || ''; const n = new THREE.MeshLambertMaterial({ color: m.color, flatShading: !/Tank|Leg/.test(nm), name: nm }); if (/Road|Paint|Shoulder/.test(nm)) { n.polygonOffset = true; n.polygonOffsetFactor = /Paint/.test(nm) ? -4 : /Road/.test(nm) ? -2 : -1; n.polygonOffsetUnits = n.polygonOffsetFactor; } o.material = n; } });
  S.scene.add(g.scene);
}

// ---------------------------------------------------------------- touch controls
function setupTouch(input) {
  const pad = $('#tpad'), knob = $('#tpad i'), t = input.src.touch;
  const padMove = (e) => { const r = pad.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1), y = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1); t.a = x; t.e = y; t.active = true; knob.style.left = 50 + x * 40 + '%'; knob.style.top = 50 + y * 40 + '%'; };
  const cap = (el, e) => { try { el.setPointerCapture(e.pointerId); } catch { /* a pointer the browser no longer tracks: still works without capture */ } };
  pad.addEventListener('pointerdown', (e) => { cap(pad, e); padMove(e); });
  pad.addEventListener('pointermove', (e) => { if (t.active) padMove(e); });
  const padEnd = () => { t.active = false; t.a = t.e = 0; knob.style.left = knob.style.top = '50%'; };
  pad.addEventListener('pointerup', padEnd); pad.addEventListener('pointercancel', padEnd);
  const thr = $('#tthr'), fill = $('#tthr i');
  const thrMove = (e) => { const r = thr.getBoundingClientRect(); t.thr = clamp(1 - (e.clientY - r.top) / r.height, 0, 1); fill.style.height = t.thr * 100 + '%'; };
  thr.addEventListener('pointerdown', (e) => { cap(thr, e); thrMove(e); });
  thr.addEventListener('pointermove', (e) => { if (e.buttons || e.pressure) thrMove(e); });
  thr.addEventListener('pointerup', () => { input.c.throttle = t.thr; t.thr = null; });
  const holds = { rudL: () => (t.rud = -1), rudR: () => (t.rud = 1), brake: () => (t.brake = 1), trimUp: () => (t.trimRate = 1), trimDown: () => (t.trimRate = -1) };
  const rel = { rudL: () => (t.rud = 0), rudR: () => (t.rud = 0), brake: () => (t.brake = 0), trimUp: () => (t.trimRate = 0), trimDown: () => (t.trimRate = 0) };
  $$('#tbtns button').forEach((b) => {
    const k = b.dataset.t;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.classList.add('on'); if (holds[k]) holds[k](); else input.press(k); });
    const up = () => { b.classList.remove('on'); if (rel[k]) rel[k](); };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up);
  });
}

start().catch((e) => { console.error(e); const v = document.getElementById('veil'); if (v) { v.hidden = false; v.innerHTML = '<div><b>Something went wrong.</b>' + String((e && e.message) || e) + '</div>'; } });
