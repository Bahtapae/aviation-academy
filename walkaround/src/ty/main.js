// Test Yourself: you are the pilot of the Cessna 172S at Aviationary Field. One page: the 3D airport and airplane from
// Section 7 (src/ap/scene.js), the flight model (fdm.js) at a fixed 240 Hz step, the pilot's controls (input.js), the
// sounds (audio.js), the instruments strip, a map and a guide.
// Stage 2 adds the walkaround beside the parked airplane (preflight.js), getting in, the cockpit switches and the engine
// start (systems.js), and the radio (atc.js, voice.js): a tray of transmissions you choose while the airplane keeps moving.
// Nothing ever pauses the airplane except the pause key. window.__ty is the handle the browser tests use (tests/ty.cjs).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { createScene } from '../ap/scene.js';
import { heightAt, LANDS } from '../ap/land.js';
import AIRPORTS from '../ap/airports.json';
import { createFDM, C172, qMat } from './fdm.js';
import { airportGround } from './ground.js';
import { createInput, KEYS, DEFAULTS } from './input.js';
import { createAudio } from './audio.js';
import { createSystems, KEY_POS, SEL_POS } from './systems.js';
import { createATC, KHZ, STN, fmtF, WHO } from './atc.js';
import { createVoice } from './voice.js';
import { createPreflight, makeRun, ITEMS } from './preflight.js';

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), wrap = (d) => ((d + 540) % 360) - 180, D2R = Math.PI / 180;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = (n) => Math.round(n).toLocaleString('en-US');
const MODELS = window.__AA_MODELS || '../walkaround/models/';
const QS = new URLSearchParams(location.search);
const STORE = 'aviation-academy-ty-v1';
const AP = AIRPORTS.KXYZ, GROUND = airportGround(AP), LAND = LANDS.KXYZ;
const FIELD_FT = AP.elev_ft;

// ---------------------------------------------------------------- settings (kept in this browser)
const saved = (() => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } })();
const settings = { ...DEFAULTS, wind: 'n5', start: 'full', transcript: true, ...(saved.settings || {}) };
if (!saved.settings || (saved.settings.v || 1) < 2) settings.start = 'full';   // Stage 2: the full run is the default start
settings.v = 2;
const landings = saved.landings || [];
let walks = saved.walks || 0;
const save = () => { try { localStorage.setItem(STORE, JSON.stringify({ settings, landings: landings.slice(-20), walks })); } catch { /* private mode */ } };
const WINDS = { calm: { dir: 0, kt: 0, label: 'Calm' }, n5: { dir: 360, kt: 5, label: '360° at 5 kt (straight down runway 36)' }, x10: { dir: 310, kt: 10, label: '310° at 10 kt (crosswind from the left)' } };

// ---------------------------------------------------------------- where you can start. x, y metres (x east, y north of the runway 36 threshold)
const PARK = { throttle: 0, trim: 0.15, flaps: 0, park: true };
const STARTS = {
  full: { label: 'Full run: main ramp', desc: 'Walk around the parked airplane, get in, start it, get the ATIS, call Ground and taxi out.', variant: 'main', walk: true, init: { x: -205, y: 300, hdg: 90, rpm: 0 }, c: PARK },
  th: { label: 'Full run: T-hangars', desc: 'The same from the T-hangars on the far side of the field. Your route crosses runway 27.', variant: 'th', walk: true, init: { x: -520, y: 1228, hdg: 90, rpm: 0 }, c: PARK },
  ramp: { label: 'Engine running: the ramp', desc: 'Skip the walkaround and the start. The radio is on the ATIS.', variant: 'main', init: { x: -205, y: 300, hdg: 90, rpm: 650 }, c: PARK, com: { act: KHZ.ATIS, sby: KHZ.GND }, steps: 'radio' },
  runway: { label: 'Runway 36', desc: 'Lined up on the centreline, cleared for takeoff.', variant: 'main', init: { x: 0, y: 28, hdg: 0, rpm: 650 }, c: { throttle: 0, trim: 0.15, flaps: 0, park: false }, com: { act: KHZ.TWR, sby: KHZ.GND }, cleared: 'tko', steps: 'lap', step: 2 },
  downwind: { label: 'Downwind', desc: 'Level at 2,450 ft, 90 knots, west of the field.', variant: 'main', init: { x: -1100, y: 700, z: 304.8, hdg: 180, kias: 90, rpm: 2250, alpha: 0.05, pitch: 3 }, c: { throttle: 0.5, trim: -0.12, flaps: 0, park: false }, com: { act: KHZ.TWR, sby: KHZ.GND }, cleared: 'tko', steps: 'lap', step: 5 },
  final: { label: 'Final', desc: '1.3 miles out, flaps 30, 65 knots, cleared to land. Just land it.', variant: 'main', init: { x: 0, y: -2400, z: 126, hdg: 0, kias: 65, rpm: 1600, alpha: 0.09, pitch: 2, flaps: 30 }, c: { throttle: 0.33, trim: 0.36, flaps: 30, park: false }, com: { act: KHZ.TWR, sby: KHZ.GND }, cleared: 'land', steps: 'lap', step: 7 },
};

// ---------------------------------------------------------------- the lap, one step at a time
const STEPS = [
  { t: 'Taxi to runway 36', p: 'Ground cleared you: runway 36, taxi via Alpha. Release the parking brake (<kbd>P</kbd>). A little power (<kbd>R</kbd>) gets you rolling; turn with the rudder pedals (<kbd>Q</kbd> <kbd>E</kbd>), which steer the nose wheel. Go east to the ramp lane, north to the exit, then right on Taxiway A and south to A1. Keep to a fast walk in turns.', done: (o, g) => g.kind === 'taxiway' && g.id === 'A1' },
  { t: 'Stop at the hold line, call Tower', p: 'Turn left onto A1 and stop before the yellow hold lines (<kbd>Space</kbd> brakes). Put Tower (118.30) in the active window and tell Tower you are ready. Read back what Tower says, and act only on calls with your own call sign. Your hands stay on the controls.', done: (o, g) => g.kind === 'runway' },
  { t: 'Line up and take off', p: 'Line up on the runway 36 centreline. Full power (<kbd>Shift</kbd>+<kbd>R</kbd>), keep straight with right rudder (<kbd>E</kbd>). At 55 knots ease the yoke back (<kbd>S</kbd>) and let it fly. Climb at 74 knots.', done: (o) => !o.onGround && o.agl > 20 },
  { t: 'Climb out', p: 'Hold 74 knots with the nose: about 8 to 10 degrees up. Small right rudder keeps the ball centred. At 2,150 ft on the altimeter (700 ft above the field), turn left to 270.', done: (o) => o.altFt > FIELD_FT + 650 && Math.abs(wrap(o.hdg - 270)) < 25 },
  { t: 'Crosswind', p: 'Keep climbing on 270. When the runway is behind your left shoulder, turn left again to 180, the downwind leg.', done: (o) => Math.abs(wrap(o.hdg - 180)) < 25 && o.x < -600 },
  { t: 'Downwind and trim', p: 'Level at 2,450 ft (1,000 above the field), power back to about 2,200 RPM, 90 to 100 knots. Then trim: press <kbd>T</kbd> (nose up) or <kbd>G</kbd> (nose down) until the nose stays put with no keys pressed. Follow the highway south. Tower will clear you to land: read it back.', done: (o) => o.y < -150 && o.x < -500 },
  { t: 'Base', p: 'Abeam the runway numbers: power to about 1,500 RPM, flaps 10 (<kbd>X</kbd>), slow to 75 knots. Near the water tower, turn left to 090 and add flaps 20.', done: (o) => Math.abs(wrap(o.hdg - 90)) < 30 && o.y < -300 },
  { t: 'Final', p: 'Turn left to line up with runway 36. Flaps 30, 65 knots. Aim at the numbers: if they move up the windshield you are low (add power), down and you are high (less power).', done: (o) => o.onGround && o.mains > 0 },
  { t: 'Touchdown and rollout', p: 'Over the runway: power to idle, raise the nose a little at a time and hold it off; the main wheels first. Then keep straight with the rudder, brake (<kbd>Space</kbd>) and slow to a walk. Turn off at a taxiway.', done: (o, g) => o.onGround && o.gs < 6 && g.kind !== 'runway' },
  { t: 'Clear of the runway', p: 'You flew a lap. Stop, set the parking brake (<kbd>P</kbd>), and look at your landing numbers. Start over to try again, or pick a different start.', done: () => false },
];

export async function start() {
  const stage = $('#stage');
  let S, phase = 'cockpit';
  try { S = await createScene({ stage, lookFilter: (e) => phase === 'cockpit' && (e.pointerType !== 'mouse' || e.button !== 0 || !settings.mouseYoke) }); }
  catch (e) { $('#veil').innerHTML = `<div><b>The 3D airplane could not load.</b>${esc(e.message)}</div>`; throw e; }
  $('#veil').hidden = true;
  S.setTod('day'); S.hideOthers(); S.st.hfov = 74; S.st.chase = { dist: 24, h: 6.5 };
  const np = S.np;
  loadLandmarks(S).catch((e) => console.warn('landmarks', e));

  // ---- the flight model, with the airport's surfaces and buildings and the land's height beyond the field
  const fdm = createFDM({ fieldFt: FIELD_FT, ground: (x, y) => heightAt(LAND, x, y), surface: GROUND.surface, obstacles: GROUND.obstacles });
  const audio = createAudio(); audio.setVolume(settings.sound);
  const voice = createVoice(); voice.setVolume(settings.sound);
  const sys = createSystems(np);
  const input = createInput({ el: S.renderer.domElement, settings, onPress });
  const wantTouch = matchMedia('(pointer: coarse)').matches || QS.has('touch');
  setupTouch(input);
  // the step guide sits just under the top buttons, however many rows they wrap into on a narrow screen
  // the panels share a small screen: each one gets the room between its neighbours (measured, since the top bar wraps)
  const placeGuide = () => {
    const tb = Math.round($('#top').getBoundingClientRect().bottom + 6), b = tb + 'px', H = innerHeight; $('#guide').style.top = b; $('#walk').style.top = b; $('#walk').style.maxHeight = H - tb - 10 + 'px';
    const r = $('#radio'), narrow = innerWidth <= 760, flat = H <= 520;
    if (flat) { r.style.top = b; r.style.maxHeight = Math.max(90, H - tb - 186) + 'px'; }
    else if (narrow) { const g = $('#guide'), gb = g.hidden ? tb : g.getBoundingClientRect().bottom + 8; r.style.top = ''; r.style.maxHeight = Math.max(110, H - 278 - gb) + 'px'; }
    else { r.style.top = ''; r.style.maxHeight = ''; }
  };
  new ResizeObserver(placeGuide).observe($('#top')); new ResizeObserver(placeGuide).observe($('#guide')); addEventListener('resize', placeGuide); placeGuide();

  // the propeller and the engine's gauges follow the flight model
  np.eng.ext = (dt) => { np.P.rpm = np.T.rpm = fdm.s.omega * 30 / Math.PI; np.P.prop_angle = (np.P.prop_angle + np.P.rpm * 6 * dt) % 360; };

  let paused = false, lockstep = QS.has('lockstep'), cur = 'full', step = 0, steps = STEPS, ended = false, lastEv = 0, vsi = 0, lastTdShown = null, frames = 0;
  let variant = 'main', atc = null, atcAcc = 0, startHeld = false, primeT = 0, preRes = null, lockIn = false, pitotBad = false, lockWarn = 0;
  const flightLog = [];       // what happened in this run, for the Stage 4 debrief: { t, kind, text }
  const logIt = (kind, text) => flightLog.push({ t: +(atc ? atc.st.t : 0).toFixed(1), kind, text });

  // ---- the walkaround (Stage 2)
  const pre = createPreflight({ S, np, sys, toast, onBoard: boarded, onEvent: (k, d) => {
    if (k === 'new') { toast('A new airplane: a new walkaround.', ''); begin(cur, { newRun: true }); }
    if (k === 'decide') logIt('preflight', `${ITEMS[d.id].title}: ${d.k} (${d.res})`);
  } });

  function setWind() { const w = WINDS[settings.wind] || WINDS.n5; fdm.setWind(w.dir, w.kt); S.wind.dir = w.dir || 360; S.wind.kt = w.kt; }
  function setPaused(v) { paused = v; if (v) voice.suspend(); else voice.resume(); }
  function stepsFor(st) {
    if (st.walk) return fullSteps(st.variant);
    if (st.steps === 'radio') return fullSteps('main').slice(1);
    return STEPS;
  }
  function begin(name, o = {}) {
    cur = name; const st = STARTS[name] || STARTS.full; ended = false; setPaused(false); setWind();
    variant = st.variant || 'main';
    Object.assign(input.c, { elev: 0, ail: 0, rud: 0, brakeL: 0, brakeR: 0 }, st.c); input.releaseAll();
    fdm.reset({ ...st.init, throttle: st.c.throttle, trim: st.c.trim }); fdm.s.flaps = st.init.flaps || 0;
    lastEv = fdm.s.evN || 0; vsi = 0; lastTdShown = null; startHeld = false; primeT = 0; flightLog.length = 0; lockIn = false; pitotBad = false; preRes = null;
    for (const id of ['ovEnd', 'ovStart', 'ovPause']) $('#' + id).hidden = true;
    // the radio and the controllers for this run
    newATC(st);
    steps = stepsFor(st); step = st.step || 0; ckl.reset();
    if (st.walk) {
      sys.cold(); phase = 'walk'; input.gate.on = false; S.st.hfov = 74;
      place();
      const seed = QS.has('seed') ? +QS.get('seed') + walks : (Date.now() % 100000) + 7, first = QS.has('first') || (!QS.has('seed') && walks === 0);
      walks++; save();
      pre.begin(makeRun(seed, first && !o.newRun));
      showPhase(); toast(`Walk around the airplane: ${pre.run.items.length} checks from the POH.`, '', 4000);
    } else {
      sys.running(); phase = 'cockpit'; input.gate.on = true; pre.stop();
      S.setView('seat'); S.look(0, name === 'final' || name === 'downwind' ? -3 : -4); S.st.hfov = 74; place();
      showPhase(); toast(`Starting: ${st.label}.`, '');
    }
    showStep();
  }
  // you are in the seat: the walkaround's results stay with the run
  function boarded(res) {
    preRes = res; lockIn = !!res.lockIn; pitotBad = !!(res.coverOn || (pre.state('pitot') && pre.state('pitot').blocked));
    phase = 'cockpit'; input.gate.on = true; S.setView('seat'); S.look(0, -10); S.st.hfov = 74;
    const n = res.items.length, ok = res.items.filter((r) => r.done).length, miss = res.items.filter((r) => r.first === 'missed' || (r.skipped && r.fault));
    logIt('preflight', `Walkaround: ${ok} of ${n} checks done${miss.length ? `; missed: ${miss.map((r) => r.title).join(', ')}` : ''}.`);
    toast(`In the seat. Walkaround: ${ok} of ${n} checks done${miss.length ? `, ${miss.length} missed (recorded)` : ''}.`, miss.length ? 'bad' : 'good', 6000);
    step = 0; showPhase(); showStep(); ckl.reset();
  }
  function showPhase() {
    const walk = phase === 'walk';
    $('#walk').hidden = !walk; $('#guide').hidden = walk; $('#hud').hidden = walk; $('#map').hidden = walk; $('#radio').hidden = walk; $('#touch').hidden = walk || !wantTouch; $('#bview').hidden = walk;
    if (walk) { $('#insp').hidden = true; } else { $('#hots').hidden = true; $('#insp').hidden = true; }
    document.body.dataset.phase = phase;
  }

  // ---- put the 3D airplane where the flight model says, and move its controls and gauges
  const R = new Array(9), mx = new THREE.Matrix4(), q3 = new THREE.Quaternion(), ax = new THREE.Vector3(), ay = new THREE.Vector3(), az = new THREE.Vector3(), org = new THREE.Vector3(), cg = new THREE.Vector3();
  const nose = { x: 0, y: 0 };
  function place() {
    const o = fdm.s.out; qMat(fdm.s.q, R);
    ax.set(R[3], -R[6], -R[0]); ay.set(-R[5], R[8], R[2]); az.set(R[4], -R[7], -R[1]); mx.makeBasis(ax, ay, az); q3.setFromRotationMatrix(mx);
    cg.set(o.x, o.z, -o.y); org.copy(cg).addScaledVector(ax, -fdm.cgX).addScaledVector(ay, -C172.cgY);
    const n3 = org.clone().addScaledVector(ax, S.NOSE);
    S.setCraft(org, q3, { x: n3.x, y: -n3.z, z: Math.max(0, o.agl - C172.cgY), hdg: o.hdg, pitch: o.pitch, bank: o.bank });
    if (phase === 'walk') return;
    const c = input.c, P = np.P, T = np.T, de = o.de;
    const yoke = de < 0 ? -de / C172.limits.elevUp : -de / C172.limits.elevDown;
    const set = (k, v) => { P[k] = T[k] = v; };
    set('yoke_pitch', clamp(yoke, -1, 1)); set('yoke_roll', c.ail); set('rudder', c.rud); set('flaps', o.flaps); set('trim', c.trim); set('throttle', c.throttle); set('parking_brake', c.park ? 1 : 0);
    // a pitot tube with its cover on (or blocked) gives the airspeed indicator nothing
    set('airspeed', pitotBad ? 0 : Math.max(0, o.ias)); set('altitude', o.altFt); set('heading', o.hdg); set('bank', o.bank); set('pitch', clamp(o.pitch, -30, 30));
    set('turn_rate', clamp(o.turnRate / 3, -2, 2)); set('slip', clamp(-o.slip / 0.15, -1, 1)); set('vspeed', vsi);
    np.wake();
  }
  // where the nose is on the airport (the hold lines are judged by it). S.NOSE is the shared scene's placement offset and
  // also counts a hidden light halo about 5 m ahead of the airplane, so the spinner tip is measured here from the visible parts.
  const NOSE_TIP = (() => {
    const b = new THREE.Box3(), bb = new THREE.Box3(); S.craft.updateMatrixWorld(true); const inv = S.craft.matrixWorld.clone().invert();
    S.np.group.traverse((m) => { if (!m.isMesh || !m.geometry) return; for (let q = m; q; q = q.parent) if (!q.visible) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); b.union(bb.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld).applyMatrix4(inv)); });
    return b.isEmpty() || b.max.x > 1 ? 0.05 : b.max.x;
  })();
  function noseAt(o) { const d = NOSE_TIP - fdm.cgX, h = o.hdg * D2R; nose.x = o.x + Math.sin(h) * d; nose.y = o.y + Math.cos(h) * d; return nose; }

  // ---- one fixed step of the simulation: the pilot's hands, the switches and the engine, the radio
  function simStep(h) {
    const c = input.tick(h);
    if (lockIn) { if (Math.abs(c.elev) > 0.3 || Math.abs(c.ail) > 0.3) lockWarn = 1; c.elev = 0; c.ail = 0; }
    if (primeT > 0) { primeT -= h; sys.c.mix = primeT > 0 ? 1 : 0; }
    const starting = startHeld || input.keys.has('KeyN');
    if (starting && phase === 'cockpit') sys.c.key = 4; else if (sys.c.key === 4) sys.c.key = 3;
    const r = sys.step(h, c.throttle, fdm.s.omega * 30 / Math.PI);
    c.fire = r.fire; c.starter = r.starter; c.mixture = sys.c.mix;
    atcAcc += h; if (atcAcc >= 1 / 30 && atc) { atc.tick(atcAcc, world()); atcAcc = 0; }
    return c;
  }
  function world() {
    const o = fdm.s.out, n = noseAt(o);
    return { x: o.x, y: o.y, hdg: o.hdg, gs: o.gs, onGround: o.onGround, agl: o.agl, nose: { x: n.x, y: n.y }, where: GROUND.where(o.x, o.y), running: sys.e.running, power: sys.avBus(), critical: critical(o) };
  }
  // rotation and the flare: no time to read sentences
  const critical = (o) => (o.onGround && o.ias > 35) || (!o.onGround && o.agl < 15);

  // ---- the frame: fixed steps for the time that passed, then the picture, the strip, the sounds
  // A mistake in one frame must never stop the picture (three.js stops its loop on an exception): show it once, keep going.
  let frameErr = null;
  S.onFrame((dt) => {
    try { frame(dt); } catch (e) {
      if (!frameErr) { frameErr = e; console.error(e); toast(`Something went wrong on this page (${e.message}). Please tell us; Start over may help.`, 'bad', 12000); }
    }
  });
  function frame(dt) {
    if (!atc) return;   // nothing to run until Start is pressed (the radio and the run are made in begin())
    frames++;
    sys.show();
    if (phase === 'walk') { pre.update(dt); audio.update(fdm.s.out, false, true); return; }
    if (!paused && !ended && !lockstep) fdm.advance(dt, simStep, 0.25);
    const o = fdm.s.out; vsi += (o.vs - vsi) * Math.min(1, dt / 1.3);
    place(); hud(o); audio.update(o, S.st.view === 'seat', paused || ended); events(o); guide(o); tray.update(o); drawMap(o); traffic(); sysLog();
    if (frames % 6 === 0) ckl.draw();
    if (lockWarn) { lockWarn = 0; if (!toastHas('control lock')) toast('The yoke will not move: the control lock is still in it. Remove it (checklist) before you taxi.', 'bad', 6000); }
  }
  function advanceLocked(sec) { const n = Math.round(sec / fdm.H); for (let i = 0; i < n && !ended; i++) { if (fdm.s.crashed) break; fdm.step(fdm.H, simStep(fdm.H)); } }

  // ---- instruments strip
  const ro = (id, v, cls) => { const e = $('#ro-' + id); e.firstElementChild.textContent = v; e.className = 'ro' + (cls ? ' ' + cls : ''); };
  function hud(o) {
    const ias = pitotBad ? 0 : o.ias;
    ro('ias', Math.max(0, Math.round(ias)), ias > C172.speeds.vne ? 'bad' : (o.flaps > 10.5 && ias > 85) || (o.flaps > 0.5 && ias > 110) ? 'warn' : '');
    ro('alt', String(Math.round(o.altFt / 10) * 10)); ro('vs', (vsi > 0 ? '+' : '') + Math.round(vsi / 10) * 10); ro('hdg', String(Math.round(o.hdg) % 360 || 360).padStart(3, '0')); ro('rpm', String(Math.round(o.rpm / 10) * 10), o.rpm > 2700 ? 'bad' : '');
    const c = input.c; $('#yokebox i').style.left = 50 + c.ail * 45 + '%'; $('#yokebox i').style.top = 50 - c.elev * 45 + '%'; $('#rudbar i').style.left = 50 + c.rud * 45 + '%';
    $('#thrbar i').style.height = c.throttle * 100 + '%'; if (input.src.touch.thr == null) $('#tthr i').style.height = c.throttle * 100 + '%'; $('#trimbar i').style.top = 50 - c.trim * 46 + '%';
    $('#flapro b').textContent = Math.round(o.flaps) + '°' + (Math.abs(o.flaps - c.flaps) > 0.5 ? '→' + c.flaps : '');
    $('#ro-brk b').textContent = c.park ? 'PARK' : c.brakeL > 0.05 || c.brakeR > 0.05 ? (c.brakeL > 0.05 && c.brakeR > 0.05 ? 'ON' : c.brakeL > 0.05 ? 'LEFT' : 'RIGHT') : '—';
    $('#ro-brk').className = 'ro' + (c.park ? ' bad' : c.brakeL > 0.05 || c.brakeR > 0.05 ? ' warn' : '');
    $('#ro-oil b').textContent = Math.round(sys.e.oilP); $('#ro-oil').className = 'ro' + (sys.e.running && sys.e.oilP < 20 && sys.e.sinceStart > 30 ? ' bad' : '');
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
    ended = true; input.releaseAll(); voice.stopAll();
    $('#en-h').textContent = 'The flight ended';
    $('#endbody').innerHTML = `<p>${esc(text)}</p><p class="sub">In the airplane this would be an accident. Here you can start again from the same place, or pick another start.</p>`;
    $('#ovEnd').hidden = false; $('#en-again').focus();
  }
  // the engine and the switches: things worth telling the pilot
  let sysSeen = 0;
  function sysLog() {
    while (sysSeen < sys.log.length) {
      const e = sys.log[sysSeen++];
      if (e.kind === 'avn-start') { toast('The avionics master was ON during the start. The POH: it "must be off during engine start to prevent possible damage to avionics".', 'bad', 8000); logIt('start', 'Avionics master on during the engine start.'); }
      else if (e.kind === 'started') { toast('The engine is running. Check the oil pressure.', 'good', 3000); logIt('start', `Engine started${sys.c.clear ? '' : ' without calling the propeller area clear'}.`); }
      else if (e.kind === 'mixture') { toast('The engine stopped: the mixture is in idle cutoff. After a start, advance it smoothly to RICH.', 'bad', 7000); logIt('start', 'Engine stopped: mixture idle cutoff.'); }
      else if (e.kind === 'fuel') { toast('The engine stopped: no fuel reaches it. Fuel selector BOTH, fuel shutoff pushed in.', 'bad', 7000); logIt('start', 'Engine stopped: fuel.'); }
      else if (e.kind === 'key-off') { toast('Ignition OFF: the engine stops.', '', 3000); }
    }
  }

  // ---- the guide
  function fullSteps(v) {
    const radio = [
      { id: 'start', t: 'Start the engine', p: 'Work down the checklist (POH pp. 4-11 and 4-12). Use its buttons, or click the switch itself in the cockpit. Hold <kbd>N</kbd> (or the Start button) for the starter; <kbd>M</kbd> moves the mixture.', ckl: 'start', done: () => sys.e.running && sys.e.sinceStart > 3 && sys.c.mix > 0.8 },
      { id: 'after', t: 'After start, then the ATIS', p: 'The radio comes on with the avionics master. Look at what COM1 is tuned to. Put the ATIS (125.65) in the standby window (the buttons under the radio), swap it into the active window (<kbd>Y</kbd>) and listen to all of it.', ckl: 'after', done: () => atc.st.atis.heard || atc.st.called.gnd },
      { id: 'gnd', t: 'Call Ground', p: `Put Ground (121.70) in the active window. Listen first: if someone is talking, wait for the end. Then pick your call (keys <kbd>1</kbd> to <kbd>4</kbd>). You are ${v === 'th' ? 'at the T-hangars' : 'on the main ramp'}. Keep the parking brake on until you are cleared.`, done: () => !!atc.st.clr.taxi },
      { id: 'rb', t: 'Read back the taxi clearance', p: v === 'th' ? 'Read back the runway, the route and the hold short instruction. If part of the call was missing, ask "Say again".' : 'Read back the runway and the route. If part of the call was missing, ask "Say again".', done: () => atc.st.clr.taxi && atc.st.clr.taxi.ok },
    ];
    const taxi = v === 'th' ? [
      { t: 'Taxi via Charlie, hold short of 27', p: 'Release the parking brake (<kbd>P</kbd>), a little power (<kbd>R</kbd>), steer with the rudder pedals (<kbd>Q</kbd> <kbd>E</kbd>). Go east to Charlie, then right (south). Stop before the yellow hold lines across Charlie for runway 27 (<kbd>Space</kbd> brakes) and wait for Ground. Steer while you listen: the radio never stops the airplane.', done: () => atc.st.clr.cross && atc.st.clr.cross.ok },
      { t: 'Cross 27, Charlie and Alpha to A1', p: 'Cross runway 27 and follow Charlie south. At the bend turn left (east), follow Charlie to Alpha, then turn right on Alpha and go south to A1.', done: (o, g) => g.kind === 'taxiway' && g.id === 'A1' },
    ] : [STEPS[0]];
    return [...radio, ...taxi, ...STEPS.slice(1)];
  }
  function showStep() { const s = steps[step]; $('#gt').textContent = `Step ${step + 1} of ${steps.length}: ${s.t}`; $('#gp').innerHTML = s.p; $('#gn').textContent = ''; ckl.reset(); ckl.draw(); }
  function guide(o) {
    const g = GROUND.where(o.x, o.y);
    if (step < steps.length - 1 && steps[step].done(o, g)) { step++; showStep(); }
    // the line under the guide: where you are on the airport, and how far from the line you are following
    let cue = '';
    if (o.onGround) {
      if (g.kind === 'taxiway' || g.kind === 'taxilane' || g.kind === 'runway') {
        const cl = centreline(o.x, o.y, g); const rx = Math.cos(o.hdg * D2R), ry = -Math.sin(o.hdg * D2R);
        const side = (o.x - cl.x) * rx + (o.y - cl.y) * ry;
        cue = `${g.kind === 'runway' ? 'Runway ' + g.id : g.kind === 'taxiway' ? 'Taxiway ' + g.id : 'Ramp lane'} · ${Math.abs(side).toFixed(1)} m ${side > 0 ? 'right' : 'left'} of the centreline · ${o.gs.toFixed(0)} kt`;
      } else cue = `${g.kind === 'ramp' ? 'On the ramp' : 'On the grass'} · ${o.gs.toFixed(0)} kt`;
    } else cue = `${fmt(o.agl / 0.3048)} ft above the ground`;
    const last = landings[landings.length - 1]; if (last && steps === STEPS && step >= 8) cue += ` · last touchdown ${last.fpm} ft/min`;
    $('#cue').textContent = cue;
  }
  function centreline(x, y, g) {
    const segs = g.kind === 'runway' ? GROUND.rwys.filter((r) => r.id === g.id).map((r) => [[r.a.x, r.a.y], [r.b.x, r.b.y]]) : g.kind === 'taxiway' ? GROUND.twys.filter((t) => t.id === g.id).map((t) => [t.a, t.b]) : (AP.taxilanes || []).flatMap((t) => t.pts.slice(1).map((p, i) => [t.pts[i], p]));
    let best = { d: 1e9, x, y };
    for (const [a, b] of segs) { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L2, 0, 1), px = a[0] + t * dx, py = a[1] + t * dy, d = Math.hypot(x - px, y - py); if (d < best.d) best = { d, x: px, y: py }; }
    return best;
  }
  $('#gnext').onclick = () => { if (step < steps.length - 1) { step++; showStep(); } };
  $('#gprev').onclick = () => { if (step > 0) { step--; showStep(); } };
  $('#gmin').onclick = () => { const m = $('#guide').classList.toggle('min'); $('#gmin').textContent = m ? 'Show' : 'Hide'; };

  // ---- the compact checklist (POH Section 4): each line reads the cockpit as it is; one line at a time is "next"
  const onOff = (v) => (v > 0.5 ? 'ON' : 'OFF');
  const CKL = {
    start: [
      { h: 'Before starting', t: 'Brakes', want: 'SET', now: () => (input.c.park ? 'SET' : 'OFF'), ok: () => input.c.park, act: ['Set', () => { input.c.park = true; }] },
      { t: 'Electrical equipment', want: 'OFF', now: () => (sys.c.nav || sys.c.taxi || sys.c.land || sys.c.strobe ? 'ON' : 'OFF'), ok: () => !(sys.c.nav || sys.c.taxi || sys.c.land || sys.c.strobe), act: ['Off', () => { Object.assign(sys.c, { nav: 0, taxi: 0, land: 0, strobe: 0 }); }] },
      { t: 'Avionics master', want: 'OFF', now: () => onOff(sys.c.avn), ok: () => sys.c.avn < 0.5, act: ['Off', () => sys.set('avn', 0)] },
      { t: 'Fuel selector', want: 'BOTH', now: () => SEL_POS[sys.c.sel], ok: () => sys.c.sel === 0, act: ['Both', () => sys.set('sel', 0)] },
      { t: 'Fuel shutoff', want: 'ON (push in)', now: () => (sys.c.shutoff < 0.5 ? 'ON' : 'OFF'), ok: () => sys.c.shutoff < 0.5, act: ['Push in', () => sys.set('shutoff', 0)] },
      { h: 'Starting the engine', t: 'Throttle', want: 'OPEN 1/4 INCH', now: () => Math.round(input.c.throttle * 100) + '%', ok: () => input.c.throttle > 0.02 && input.c.throttle < 0.16, act: ['Open 1/4 inch', () => { input.c.throttle = 0.06; }] },
      { t: 'Mixture', want: 'IDLE CUTOFF', now: () => (sys.c.mix < 0.05 ? 'CUTOFF' : sys.c.mix > 0.95 ? 'RICH' : Math.round(sys.c.mix * 100) + '%'), ok: () => sys.c.mix < 0.05, act: ['Cutoff', () => sys.set('mix', 0)] },
      { t: 'Propeller area', want: 'CLEAR', now: () => (sys.c.clear ? 'CLEAR' : 'look'), ok: () => sys.c.clear, act: ['Look, call "Clear!"', () => { sys.c.clear = true; toast('Nobody near the propeller. "CLEAR!"', '', 2500); }] },
      { t: 'Master switch', want: 'ON', now: () => onOff(sys.c.master), ok: () => sys.c.master > 0.5, act: ['On', () => sys.set('master', 1)] },
      { t: 'Flashing beacon', want: 'ON', now: () => onOff(sys.c.beacon), ok: () => sys.c.beacon > 0.5, act: ['On', () => sys.set('beacon', 1)] },
      { t: 'Aux fuel pump', want: 'ON', now: () => onOff(sys.c.pump), ok: () => sys.c.pump > 0.5, act: ['On', () => sys.set('pump', 1)] },
      { t: 'Mixture', want: 'RICH 3 to 5 s, then IDLE CUTOFF', now: () => `fuel flow ${sys.e.ff.toFixed(1)} gph`, ok: () => sys.e.primed >= 2.5 && sys.c.mix < 0.05 && primeT <= 0, act: ['Prime (4 s)', () => { primeT = 4; }] },
      { t: 'Aux fuel pump', want: 'OFF', now: () => onOff(sys.c.pump), ok: () => sys.c.pump < 0.5, act: ['Off', () => sys.set('pump', 0)] },
      { t: 'Ignition', want: 'START, release when it starts', now: () => (sys.e.running ? 'RUNNING' : sys.e.cranking ? 'CRANKING' : KEY_POS[sys.c.key]), ok: () => sys.e.running, hold: true },
      { t: 'Mixture', want: 'ADVANCE to RICH', now: () => (sys.c.mix > 0.95 ? 'RICH' : sys.c.mix < 0.05 ? 'CUTOFF' : Math.round(sys.c.mix * 100) + '%'), ok: () => sys.e.running && sys.c.mix > 0.8, act: ['Rich', () => sys.set('mix', 1)], id: 'mixrich' },
    ],
    after: [
      { h: 'After start (POH p. 4-12)', t: 'Oil pressure', want: 'CHECK (rising)', now: () => Math.round(sys.e.oilP) + ' psi', ok: () => sys.e.oilP > 20 },
      { t: 'Navigation lights', want: 'ON as required', now: () => onOff(sys.c.nav), ok: () => true, act: ['Toggle', () => sys.toggle('nav')], opt: true },
      { t: 'Avionics master', want: 'ON', now: () => onOff(sys.c.avn), ok: () => sys.c.avn > 0.5, act: ['On', () => sys.set('avn', 1)] },
      { t: 'Radios', want: 'ON', now: () => (sys.avBus() ? 'ON' : 'no power'), ok: () => sys.avBus() },
      { t: 'Flaps', want: 'RETRACT', now: () => Math.round(fdm.s.out.flaps) + '°', ok: () => input.c.flaps === 0, act: ['Up', () => { input.c.flaps = 0; }] },
    ],
  };
  const ckl = (() => {
    let ci = 0, all = false, key = null, sig = '';
    const list = () => { const s = steps[step]; const k = s && s.ckl; if (!k) return null; const L = CKL[k].slice(); if (lockIn && k === 'start') L.unshift({ h: 'Cabin (POH p. 4-7)', t: 'Control wheel lock', want: 'REMOVE', now: () => (lockIn ? 'IN' : 'OUT'), ok: () => !lockIn, act: ['Remove', () => { lockIn = false; pre.props.lock.visible = false; logIt('preflight', 'Control lock removed from the cockpit.'); }] }); return L; };
    function draw() {
      const el = $('#ckl'), L = list(); if (!L) { if (el.innerHTML) el.innerHTML = ''; return; }
      if (steps[step].ckl !== key) { key = steps[step].ckl; ci = 0; }
      // the engine running makes the start lines before it moot
      if (key === 'start' && sys.e.running) { const j = L.findIndex((x) => x.id === 'mixrich'); if (ci < j) { for (let i = ci; i < j; i++) if (!L[i].ok()) logIt('start', `Checklist line not done before the start: ${L[i].t} ${L[i].want}.`); ci = j; } }
      while (ci < L.length && L[ci].ok()) ci++;
      const from = all ? 0 : Math.max(0, ci - 1), to = all ? L.length : Math.min(L.length, ci + 3);
      let h = '';
      const head = (i) => { for (let j = i; j >= 0; j--) if (L[j].h) return L[j].h; return ''; };
      h += `<div class="ckh"><b>${esc(head(Math.min(ci, L.length - 1)))}</b><span>${Math.min(ci, L.length)} of ${L.length}</span><button id="ckall">${all ? 'Fewer' : 'All'}</button></div><ol class="ckl">`;
      for (let i = from; i < to; i++) {
        const x = L[i], done = i < ci, now = i === ci;
        h += `<li class="${done ? 'done' : now ? 'now' : ''}"><i>${done ? '✓' : now ? '›' : '○'}</i><span><b>${esc(x.t)}</b> ${esc(x.want)}</span><em>${esc(x.now())}</em>`;
        if (now && x.hold) h += `<button class="primary" id="ckhold">Start (hold) <kbd>N</kbd></button>`;
        else if (now && x.act) h += `<button data-ci="${i}">${esc(x.act[0])}</button>`;
        h += '</li>';
      }
      h += '</ol>';
      if (ci >= L.length) h += `<p class="ckdone">${key === 'start' ? 'Engine running.' : 'Done.'}</p>`;
      // redraw only when something changed (the hold button must stay under the finger)
      if (h === sig) return; sig = h;
      if (startHeld && $('#ckhold')) { // keep the button while it is held: only update the text around it
        $$('#ckl li em').forEach((e, n) => { const i = from + n; if (L[i]) e.textContent = L[i].now(); }); return;
      }
      el.innerHTML = h;
      $('#ckall').onclick = () => { all = !all; sig = ''; draw(); };
      el.querySelectorAll('button[data-ci]').forEach((b) => (b.onclick = () => { const x = L[+b.dataset.ci]; x.act[1](); audio.start(); sig = ''; draw(); }));
      const hb = $('#ckhold'); if (hb) { const on = (e) => { e.preventDefault(); startHeld = true; audio.start(); }, off = () => { startHeld = false; sig = ''; }; hb.addEventListener('pointerdown', on); hb.addEventListener('pointerup', off); hb.addEventListener('pointercancel', off); hb.addEventListener('pointerleave', off); }
    }
    return { draw, reset() { ci = 0; key = null; sig = ''; }, get ci() { return ci; }, list };
  })();

  // ---- toasts
  function toast(text, cls = '', ms = 5000) { if (!text) return; const el = document.createElement('div'); el.className = 'toast panel ' + cls; el.textContent = text; $('#toasts').prepend(el); while ($('#toasts').children.length > 3) $('#toasts').lastChild.remove(); setTimeout(() => el.remove(), ms); }
  const toastHas = (s) => [...$('#toasts').children].some((e) => e.textContent.includes(s));

  // ---- the radio: the controllers (atc.js) and the tray on the screen
  const RS = { com1: { act: '', sby: '' }, com2: { act: '', sby: '' }, mic: 'com1', tx: false, dirty: true }; S.radio(RS);
  const playing = new Set(), markQ = [];
  function newATC(st) {
    voice.stopAll(); playing.clear(); markQ.length = 0; S.setOther('ak', null);
    atc = createATC({ variant, wind: settings.wind, seed: (Date.now() % 9973) + 1, blocked: QS.has('blocked'), dur: voice.durByText });
    if (st.com) atc.preset({ com: st.com }); if (st.cleared) atc.preset({ cleared: st.cleared });
    atc.st.power = sys.avBus(); atcAcc = 0;
    atc.on(onRadio); tray.reset();
  }
  function onRadio(ev, d) {
    if (ev === 'tx') { if (d.heard) { voice.play(d, 0); playing.add(d); if (d.who === 'me') { RS.tx = true; RS.dirty = true; tray.heard(d); } } tray.dirty = true; }
    else if (ev === 'tune') { voice.play(d, Math.max(0, atc.st.t - d.at)); playing.add(d); tray.dirty = true; }
    else if (ev === 'txend') { playing.delete(d); if (d.who === 'me') { RS.tx = false; RS.dirty = true; while (markQ.length) tray.mark(markQ.shift()); } if (d.heard && d.who !== 'me') tray.heard(d); tray.dirty = true; }
    else if (ev === 'com') { for (const tx of [...playing]) if (tx.freq !== atc.st.com.act) { voice.stop(tx); playing.delete(tx); } tray.dirty = true; screens(); }
    else if (ev === 'blocked') { voice.blocked(d.over); playing.delete(d.over); tray.note('Blocked: you pressed the microphone while someone else was talking. Neither call got through (the squeal).', 'bad'); tray.dirty = true; }
    else if (ev === 'mark') {   // the verdict on your own call shows once you have finished saying it
      logIt('radio', `${d.id}: ${d.res}${d.note ? ' (' + d.note + ')' : ''}`);
      if (!/^hold-/.test(d.id) && atc.air.some((x) => x.who === 'me' && !x.ended)) markQ.push(d); else tray.mark(d);
    }
    else if (ev === 'noreply') { tray.note(`No answer on ${fmtF(d.freq)}. ${STN[d.freq] === 'ATIS' ? 'That is the ATIS: a recording. Nobody listens there.' : 'Check the frequency in the active window.'}`, ''); }
    else if (ev === 'event') { toast(d.text, d.kind === 'ground' ? 'bad' : '', 5000); logIt(d.kind, d.text); }
    else if (ev === 'hold') { if (!d.ok) toast(`You crossed the hold line for runway ${d.h.rwy}${d.why ? ' ' + d.why : ' without a clearance'}.`, 'bad', 8000); logIt('hold', `${d.ok ? 'Crossed' : 'CROSSED'} the hold line for runway ${d.h.rwy} at ${d.h.twy}.`); }
  }
  function screens() {
    const on = sys.avBus(), c = atc.st.com;
    RS.com1.act = on ? fmtF(c.act) : ''; RS.com1.sby = on ? fmtF(c.sby) : ''; RS.com2.act = on ? '122.95' : ''; RS.com2.sby = on ? '121.50' : ''; RS.dirty = true;
  }
  const tray = createTray();
  function createTray() {
    const el = $('#radio'); let lastPow = null, lastKey = '', fb = null, log = [], shownCrit = null;
    const chips = [['ATIS', KHZ.ATIS], ['GND', KHZ.GND], ['TWR', KHZ.TWR]];
    el.innerHTML = `<div class="rhead"><span class="rlbl">COM1</span><span class="ract"><b id="ract">---.--</b><small id="ractn"></small></span><button id="rflip" title="Swap active and standby">⇄ <kbd>Y</kbd></button><span class="rsby"><b id="rsby">---.--</b><small id="rsbyn"></small></span></div>
      <div class="rtune"><span>Standby:</span>${chips.map(([n, k]) => `<button data-f="${k}">${n} ${fmtF(k)}</button>`).join('')}<button id="rdn" aria-label="Standby down 25 kHz">−</button><button id="rup" aria-label="Standby up 25 kHz">+</button></div>
      <div id="rrx" class="rrx"><i></i><span id="rrxt"></span></div>
      <ol id="rch"></ol><div id="rfb"></div>
      <div class="rfoot"><button id="rtr">Transcript <kbd>V</kbd></button><span id="rhint"></span></div><div id="rlog" hidden></div>`;
    el.querySelectorAll('.rtune button[data-f]').forEach((b) => (b.onclick = () => { atc.setSby(+b.dataset.f); audio.start(); }));
    $('#rflip').onclick = () => flip(); $('#rdn').onclick = () => atc.tune(-1); $('#rup').onclick = () => atc.tune(1);
    $('#rtr').onclick = () => toggleTr();
    function flip() { if (!sys.avBus()) { toast('The radio has no power: master and avionics switches.', '', 2500); return; } atc.flip(); audio.start(); voice.start(); }
    function cycle() { const ks = chips.map((c) => c[1]); const i = ks.indexOf(atc.st.com.sby); atc.setSby(ks[(i + 1) % ks.length]); }
    function toggleTr() { settings.transcript = !settings.transcript; save(); $('#rlog').hidden = !settings.transcript; drawLog(); tray.dirty = true; }
    const name = (k) => ({ ATIS: 'ATIS', GND: 'Ground', TWR: 'Tower', UNICOM: 'UNICOM' }[STN[k]] || '');
    function marked(text, diff) {
      if (!diff || !diff.length) return esc(text); const set = new Set(diff);
      return text.split(/(\s+)/).map((w) => { const k = w.toLowerCase().replace(/[^a-z0-9]+/g, ''); return k && set.has(k) ? `<em>${esc(w)}</em>` : esc(w); }).join('');
    }
    function draw(o) {
      const pow = sys.avBus(), c = atc.st.com, crit = critical(o);
      if (pow !== lastPow) { lastPow = pow; el.classList.toggle('off', !pow); screens(); atc.st.power = pow; if (!pow) { voice.stopAll(); playing.clear(); } }
      $('#ract').textContent = fmtF(c.act); $('#ractn').textContent = name(c.act); $('#rsby').textContent = fmtF(c.sby); $('#rsbyn').textContent = name(c.sby);
      el.querySelectorAll('.rtune button[data-f]').forEach((b) => b.classList.toggle('on', +b.dataset.f === c.sby));
      // what you hear now
      const air = pow ? atc.onAir(c.act) : null, me = atc.air.find((x) => x.who === 'me' && x.started && !x.ended);
      const atis = pow && c.act === KHZ.ATIS ? atc.air.find((x) => x.atis && x.started && !x.ended) : null;
      const now = me || air || atis;
      let rx = '';
      if (!pow) rx = 'Radio off: it needs the master and the avionics master switches.';
      else if (now) {
        const who = now.who === 'me' ? 'TX You' : 'RX ' + WHO[now.who];
        const frac = clamp((atc.st.t - now.at) / now.dur, 0, 1), words = now.text.split(' '), n = Math.max(1, Math.ceil(words.length * frac));
        rx = `<b>${who}</b>${settings.transcript ? ': ' + esc(words.slice(0, n).join(' ')) + (n < words.length ? ' …' : '') : ''}`;
      } else rx = `Quiet on ${fmtF(c.act)}${name(c.act) ? ' (' + name(c.act) + ')' : ''}.`;
      $('#rrxt').innerHTML = rx; $('#rrx').className = 'rrx' + (me ? ' tx' : now ? ' rx' : '');
      // the choices
      const ch = atc.choices(), busy = !!(air && air.who !== 'me');
      const k = ch.list.map((x) => x.k).join(',') + '|' + crit + '|' + busy + '|' + !!me + '|' + pow;
      if (k !== lastKey || shownCrit !== crit) {
        lastKey = k; shownCrit = crit;
        $('#rch').innerHTML = !pow ? '' : ch.list.length ? ch.list.slice(0, 4).map((x, i) => `<li><button data-k="${x.k}" class="${busy ? 'busy' : ''}" ${me ? 'disabled' : ''}><kbd>${i + 1}</kbd><b>${esc(x.label)}</b>${crit ? '' : `<span>${marked(x.text, x.diff)}</span>`}</button></li>`).join('') : `<li class="none">${ch.why === 'listen' ? 'Nothing to say now: listen.' : ''}</li>`;
        $$('#rch button').forEach((b) => (b.onclick = () => choose(b.dataset.k)));
      }
      $('#rhint').textContent = busy ? 'Someone is talking: wait for the end.' : '';
    }
    function choose(k) {
      if (!atc) return; audio.start(); voice.start();
      const r = atc.choose(k);
      if (!r.ok && r.why === 'transmitting') toast('You are still transmitting.', '', 1500);
      else if (!r.ok && r.why === 'no power') toast('The radio has no power.', '', 2000);
      lastKey = ''; tray.dirty = true;
    }
    function chooseN(i) { const list = atc.choices().list; if (list[i]) choose(list[i].k); }
    function mark(d) {
      const cls = d.res === 'ok' ? 'good' : d.res === 'wrong' ? 'bad' : 'mid';
      const head = d.res === 'ok' ? 'Correct.' : d.res === 'wrong' ? (d.firstMark ? 'Incorrect: marked once.' : 'Incorrect again (already marked).') : 'Allowed.';
      const tail = d.res !== 'wrong' ? '' : /^hold-/.test(d.id) ? 'Stop and listen: the controller tells you what to do next. The airplane is yours.' : 'Listen to the reply and try again: the airplane is yours.';
      note(`<b>${head}</b> ${esc(d.note || '')}${tail ? ' <i>' + tail + '</i>' : ''}`, cls, true);
    }
    function note(html, cls, isHtml) { fb = { html: isHtml ? html : esc(html), cls, t: performance.now() }; $('#rfb').innerHTML = `<p class="${cls}">${fb.html}</p>`; log.push({ who: '', text: $('#rfb').textContent, cls }); drawLog(); }
    function heard(tx) { log.push({ who: WHO[tx.who], text: tx.cut != null || tx.blocked ? tx.text.slice(0, tx.cut ?? tx.text.length) + ' (cut off)' : tx.text, freq: fmtF(tx.freq), atis: tx.atis }); if (log.length > 40) log.shift(); drawLog(); }
    function drawLog() { const L = $('#rlog'); if (L.hidden) return; L.innerHTML = log.filter((x) => !x.atis).slice(-10).map((x) => x.who ? `<p><b>${esc(x.who)}</b> <small>${x.freq}</small> ${esc(x.text)}</p>` : `<p class="${x.cls}">${esc(x.text)}</p>`).join(''); L.scrollTop = 1e6; }
    $('#rlog').hidden = !settings.transcript;
    return { dirty: true, update(o) { if (frames % 4 === 0 || this.dirty) { this.dirty = false; draw(o); } if (fb && performance.now() - fb.t > 14000) { fb = null; $('#rfb').innerHTML = ''; } }, choose, chooseN, flip, cycle, toggleTr, mark, note, heard, reset() { log = []; fb = null; lastKey = ''; lastPow = null; $('#rfb').innerHTML = ''; drawLog(); }, get log() { return log; } };
  }
  // Cessna One Two Seven Alpha Victor, when it is flying
  function traffic() {
    const a = atc && atc.st.ak;
    if (!a || a.phase === 'none' || a.phase === 'gone') { if (S.others.ak && S.others.ak.c.visible) S.setOther('ak', null); return; }
    S.setOther('ak', { x: a.x, y: a.y, z: a.z, hdg: a.hdg, pitch: a.phase === 'final' ? 2 : a.phase === 'ga' ? 8 : 0, spin: true, light: a.phase === 'final' || a.phase === 'ga', tint: '#b8cde3' });
  }

  // ---- clicking a switch in the 3D cockpit
  const cv = S.renderer.domElement; let down = null;
  cv.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  cv.addEventListener('pointerup', (e) => {
    const d = down; down = null; if (!d || phase !== 'cockpit' || S.st.view !== 'seat') return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6 || performance.now() - d.t > 450) return;
    const hit = partNear(e.clientX, e.clientY); if (hit) clickPart(hit);
  });
  const pv = new THREE.Vector3(), pc = new THREE.Vector3();
  function partNear(x, y) {
    const r = cv.getBoundingClientRect(); let best = null;
    for (const name of Object.keys(sys.PARTS)) {
      let b; try { b = np.partBox(name); } catch { continue; } if (!b || b.isEmpty()) continue;
      b.getCenter(pc); pv.copy(pc).project(S.cam); if (pv.z > 1) continue;
      const sx = r.left + (pv.x + 1) / 2 * r.width, sy = r.top + (1 - pv.y) / 2 * r.height, dd = Math.hypot(sx - x, sy - y);
      if (dd < 26 && (!best || dd < best.d)) best = { name, d: dd };
    }
    return best && best.name;
  }
  function clickPart(name) {
    const id = sys.PARTS[name]; audio.start(); let msg = '';
    if (id === 'key') { sys.c.key = sys.c.key === 0 ? 3 : 0; msg = `Ignition ${KEY_POS[sys.c.key]}${sys.c.key ? ' (hold N, or the Start button, to start)' : ''}`; }
    else if (id === 'mix') { sys.c.mix = sys.c.mix > 0.5 ? 0 : 1; msg = `Mixture ${sys.c.mix ? 'RICH' : 'IDLE CUTOFF'}`; }
    else if (id === 'sel') { sys.c.sel = (sys.c.sel + 1) % 3; msg = `Fuel selector ${SEL_POS[sys.c.sel]}`; }
    else if (id === 'shutoff') { sys.c.shutoff = sys.c.shutoff > 0.5 ? 0 : 1; msg = `Fuel shutoff ${sys.c.shutoff ? 'OFF (pulled)' : 'ON (in)'}`; }
    else if (id === 'park') { input.press('park'); msg = input.c.park ? 'Parking brake set' : 'Parking brake off'; }
    else if (id === 'thr') return;
    else { sys.toggle(id); msg = `${{ master: 'Master switch', avn: 'Avionics master', beacon: 'Beacon', pump: 'Aux fuel pump', nav: 'Nav lights', taxi: 'Taxi light', land: 'Landing light', strobe: 'Strobes' }[id]} ${onOff(sys.c[id])}`; }
    toast(msg, '', 1600); ckl.draw();
  }

  // ---- keys that act once
  function onPress(name) {
    audio.start(); voice.start();
    if (name === 'view') toggleView();
    else if (name === 'help') openOv('ovHelp');
    else if (name === 'pause') { if (!$('#ovHelp').hidden || !$('#ovSet').hidden) { closeOv(); return; } if (!ended) { setPaused(!paused); $('#ovPause').hidden = !paused; } }
    else if (name === 'lookL') S.look(-62, -8); else if (name === 'lookR') S.look(62, -8); else if (name === 'lookAhead') { S.look(0, -4); S.st.hfov = 74; }
    else if (name === 'lookPanel') { const on = S.st.hfov !== 40; S.look(on ? -6 : 0, on ? -24 : -4); S.st.hfov = on ? 40 : 74; }
    else if (/^radio\d$/.test(name)) tray.chooseN(+name.slice(5) - 1);
    else if (name === 'flip') tray.flip(); else if (name === 'tune') tray.cycle(); else if (name === 'transcript') tray.toggleTr();
    else if (name === 'mixture') { sys.c.mix = sys.c.mix > 0.5 ? 0 : 1; primeT = 0; toast(`Mixture ${sys.c.mix ? 'RICH' : 'IDLE CUTOFF'}`, '', 1500); }
    else if (name === 'flapsUp' || name === 'flapsDown') toast(`Flaps ${input.c.flaps}°`, '', 1500);
    else if (name === 'park') toast(input.c.park ? 'Parking brake set' : 'Parking brake off', '', 1500);
  }
  function toggleView() { const v = S.st.view === 'seat' ? 'chase' : 'seat'; S.setView(v); S.look(0, v === 'seat' ? -4 : 0); $('#bview').innerHTML = v === 'seat' ? 'Outside view <kbd>C</kbd>' : 'Cockpit view <kbd>C</kbd>'; }

  // ---- overlays
  function openOv(id) { closeOv(); if (id === 'ovHelp') $('#helpbody').innerHTML = helpHTML(); if (id === 'ovSet') drawSettings(); $('#' + id).hidden = false; setPaused(true); const b = $('#' + id + ' [data-close]'); if (b) b.focus(); }
  function closeOv() { for (const id of ['ovHelp', 'ovSet', 'ovPause']) $('#' + id).hidden = true; if ($('#ovStart').hidden && $('#ovEnd').hidden) setPaused(false); }
  $$('[data-close]').forEach((b) => (b.onclick = () => { closeOv(); audio.start(); }));
  $('#bhelp').onclick = () => openOv('ovHelp'); $('#bset').onclick = () => openOv('ovSet'); $('#bview').onclick = toggleView;
  $('#bstart').onclick = () => showStart(); $('#pa-start').onclick = () => showStart(); $('#pa-help').onclick = () => openOv('ovHelp');
  $('#en-again').onclick = () => begin(cur); $('#en-start').onclick = () => showStart();
  function showStart() {
    closeOv(); setPaused(true); $('#ovEnd').hidden = true;
    $('#starts').innerHTML = Object.entries(STARTS).map(([k, s]) => `<button data-st="${k}" aria-pressed="${k === settings.start}"><b>${esc(s.label)}</b><span>${esc(s.desc)}</span></button>`).join('');
    $$('#starts button').forEach((b) => (b.onclick = () => { settings.start = b.dataset.st; save(); $$('#starts button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }));
    $('#ovStart').hidden = false; $('#go').focus();
  }
  $('#go').onclick = () => { audio.start(); voice.start(); begin(settings.start); };
  $('#go-help').onclick = () => { $('#ovStart').hidden = true; openOv('ovHelp'); };
  ['pointerdown', 'keydown'].forEach((t) => window.addEventListener(t, () => { audio.start(); voice.start(); }, { once: true }));

  function helpHTML() {
    const k = (list) => list.map((c) => `<kbd>${c.replace(/^Key|^Digit/, '').replace('Arrow', '').replace('Comma', ',').replace('Period', '.').replace('Escape', 'Esc')}</kbd>`).join(' ');
    const rows = [
      ['Nose down / nose up (yoke)', `${k(KEYS.pitchDown)} / ${k(KEYS.pitchUp)}`], ['Roll left / right (yoke)', `${k(KEYS.rollLeft)} / ${k(KEYS.rollRight)}`],
      ['Rudder left / right (also steers on the ground)', `${k(KEYS.rudLeft)} / ${k(KEYS.rudRight)}`], ['More / less power', `${k(KEYS.power)} / ${k(KEYS.unpower)} (hold); <kbd>Shift</kbd>+${k(KEYS.power)} full, <kbd>Shift</kbd>+${k(KEYS.unpower)} idle; mouse wheel`],
      ['Trim nose up / nose down', `${k(KEYS.trimUp)} / ${k(KEYS.trimDown)} (hold)`], ['Flaps up / down one notch (0, 10, 20, 30)', `${k(KEYS.flapsUp)} / ${k(KEYS.flapsDown)}`],
      ['Brakes (both / left / right)', `${k(KEYS.brakes)} / ${k(KEYS.brakeL)} / ${k(KEYS.brakeR)}`], ['Parking brake', k(KEYS.park)],
      ['Starter (hold) / mixture rich or cutoff', `${k(KEYS.starter)} / ${k(KEYS.mixture)}`],
      ['Radio: say choice 1 to 4', `${k(KEYS.radio1)} ${k(KEYS.radio2)} ${k(KEYS.radio3)} ${k(KEYS.radio4)} or click; the airplane keeps moving`],
      ['Radio: swap active and standby / next chart frequency into standby / transcript', `${k(KEYS.flip)} / ${k(KEYS.tune)} / ${k(KEYS.transcript)}`],
      ['Look left / right / at the panel / ahead', `${k(KEYS.lookL)} ${k(KEYS.lookR)} ${k(KEYS.lookPanel)} ${k(KEYS.lookAhead)}; or drag with the right mouse button`], ['Outside view', k(KEYS.view)],
      ['Pause, controls', `${k(KEYS.pause)}, ${k(KEYS.help)}`],
    ];
    return `<p class="sub">The yoke and rudder spring back to centre when you let go; the trim decides where the nose sits with your hands off. Throttle, trim and flaps stay where you put them.</p>
      <h2>Walkaround</h2><p>Drag (or <kbd>A</kbd> <kbd>D</kbd>, the arrow keys) to walk around the airplane, the wheel or a pinch to step closer. Click a check in the list or its label on the airplane, look at the evidence, then decide. Open the door and select Get in when you are done.</p>
      <h2>Keyboard</h2><table class="keys">${rows.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>
      <h2>Cockpit switches</h2><p>Click a switch in the 3D cockpit (master, avionics, beacon, fuel pump, lights, ignition key, mixture, fuel selector, fuel shutoff, parking brake), or use the buttons in the checklist.</p>
      <h2>Mouse</h2><p>Drag with the left button anywhere in the view to move the yoke (from where you pressed; let go and it centres). Wheel: throttle. Right button drag: look around.</p>
      <h2>Gamepad</h2><p>Left stick: yoke. Triggers: rudder left and right. Right stick up and down: power. A: brakes. B: parking brake. D-pad up and down: trim nose down and nose up; left and right: flaps up and down. Y: outside view. X: look at the panel. Start: pause. Set the dead zone and centre in Settings.</p>
      <h2>Touch</h2><p>Left circle: yoke. Right slider: power. Buttons: rudder, flaps, trim, brakes, parking brake. Drag the view with one finger to look around. Tap a radio choice to say it.</p>`;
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
      <h2>Weather</h2><div class="row">${Object.entries(WINDS).map(([k, w]) => `<label><input type="radio" name="wind" value="${k}" ${settings.wind === k ? 'checked' : ''}> ${esc(w.label)}</label>`).join('')}</div><p class="note">The ATIS reads the wind you pick from the next start.</p>
      <h2>Radio</h2><div class="row"><label><input type="checkbox" id="s-tr" ${settings.transcript ? 'checked' : ''}> Show the words (transcript) as well as the voices</label></div>
      <h2>Sound and picture</h2>
      <div class="row"><label>Volume <input type="range" id="s-vol" min="0" max="1" step="0.05" value="${settings.sound}"></label><label>Picture <select id="s-q"><option value="auto">Automatic</option><option value="low">Faster (lower detail)</option><option value="high">Sharper</option></select></label></div>`;
    $('#s-q').value = settings.quality;
    const bind = (id, f) => $(id).addEventListener('input', (e) => { f(e.target); save(); });
    bind('#s-sens', (t) => { settings.sens = +t.value; $('#s-sensv').textContent = settings.sens.toFixed(2); });
    bind('#s-spring', (t) => { settings.spring = t.checked; }); bind('#s-mouse', (t) => { settings.mouseYoke = t.checked; });
    bind('#s-dead', (t) => { settings.dead = +t.value; $('#s-deadv').textContent = settings.dead.toFixed(2); }); bind('#s-expo', (t) => { settings.expo = +t.value; });
    bind('#s-inv', (t) => { settings.invertPad = t.checked; }); bind('#s-vol', (t) => { settings.sound = +t.value; audio.setVolume(settings.sound); voice.setVolume(settings.sound); });
    bind('#s-tr', (t) => { if (t.checked !== settings.transcript) tray.toggleTr(); });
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
    for (const b of GROUND.obstacles) { mg.fillStyle = '#5a5f66'; mg.fillRect(X(b.x - b.w / 2), Y(b.y + b.d / 2), b.w * k, b.d * k); }
    if (o.onGround) { // taxiway centrelines and names, hold lines (across the taxiway, on the side where you wait)
      mg.strokeStyle = '#e8c33a'; mg.lineWidth = 1.5; for (const t of GROUND.twys) { mg.beginPath(); mg.moveTo(X(t.a[0]), Y(t.a[1])); mg.lineTo(X(t.b[0]), Y(t.b[1])); mg.stroke(); }
      mg.fillStyle = '#f4d547'; mg.font = 'bold 22px B612, sans-serif'; mg.textAlign = 'center'; mg.textBaseline = 'middle';
      for (const t of AP.taxiways) { const a = t.pts[0], b = t.pts[1], mx2 = t.id === 'A' ? -120 : (a[0] + b[0]) / 2, my = t.id === 'A' ? clamp(o.y + 120, -20, 1540) : (a[1] + b[1]) / 2; mg.fillText(t.id, X(mx2) + (t.id === 'A' ? -16 : 0), Y(my) - (t.id === 'A' ? 0 : 16)); }
      mg.strokeStyle = '#f4d547'; mg.lineWidth = 3;
      for (const h of AP.holds) { mg.beginPath(); if (h.hold === 'W' || h.hold === 'E') { mg.moveTo(X(h.x), Y(h.y - 6)); mg.lineTo(X(h.x), Y(h.y + 6)); } else { mg.moveTo(X(h.x - 6), Y(h.y)); mg.lineTo(X(h.x + 6), Y(h.y)); } mg.stroke(); }
    } else { // the pattern for runway 36
      mg.setLineDash([8, 8]); mg.strokeStyle = 'rgba(229,139,208,.9)'; mg.lineWidth = 2; mg.beginPath(); mg.moveTo(X(0), Y(1700)); mg.lineTo(X(-1100), Y(1700)); mg.lineTo(X(-1100), Y(-1150)); mg.lineTo(X(0), Y(-1150)); mg.lineTo(X(0), Y(0)); mg.stroke(); mg.setLineDash([]);
    }
    mg.fillStyle = '#fff'; mg.font = 'bold 20px B612, sans-serif'; mg.textAlign = 'center'; mg.fillText('36', X(0), Y(-60) + (o.onGround ? 0 : 6)); mg.fillText('18', X(0), Y(1590));
    if (o.onGround) { mg.fillText('27', X(400 - 40), Y(1000) - 14); mg.fillText('9', X(-560 + 30), Y(1000) - 14); }
    // the other airplane, then you
    const a = atc && atc.st.ak;
    if (a && a.phase !== 'none' && a.phase !== 'gone') { mg.save(); mg.translate(X(a.x), Y(a.y)); mg.rotate(a.hdg * D2R); mg.fillStyle = '#cfe3ff'; mg.strokeStyle = '#111'; mg.lineWidth = 1.5; mg.beginPath(); mg.moveTo(0, -10); mg.lineTo(7, 8); mg.lineTo(0, 4); mg.lineTo(-7, 8); mg.closePath(); mg.fill(); mg.stroke(); mg.restore(); }
    mg.save(); mg.translate(X(o.x), Y(o.y)); mg.rotate(o.hdg * D2R); mg.fillStyle = '#FFB547'; mg.strokeStyle = '#111'; mg.lineWidth = 2; mg.beginPath(); mg.moveTo(0, -14); mg.lineTo(9, 10); mg.lineTo(0, 5); mg.lineTo(-9, 10); mg.closePath(); mg.fill(); mg.stroke(); mg.restore();
    $('#maplbl').textContent = o.onGround ? 'North up · about 900 m across' : 'North up · the pattern for runway 36';
  }

  // ---- test handle
  window.__ty = { S, NOSE_TIP, fdm, input, settings, begin, place, out: () => fdm.s.out, advance: advanceLocked, setLock: (v) => { lockstep = v; }, get step() { return step; }, get steps() { return steps; }, get ended() { return ended; }, get paused() { return paused; },
    get phase() { return phase; }, get atc() { return atc; }, sys, pre, ITEMS, voice, tray, ckl, flightLog, landings, GROUND, STEPS, toggleView, onPress, clickPart, partNear, setStartHeld: (v) => { startHeld = v; }, get preRes() { return preRes; }, get lockIn() { return lockIn; }, get pitotBad() { return pitotBad; }, noseAt };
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
