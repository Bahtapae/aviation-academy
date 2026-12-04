// The guided flight page. It embeds the walkaround (the same model, door, Get in and climb aboard), surrounds it with
// the flight world, and after the student is seated it flies the flight plan while the lesson runner stops the clock
// at each checkpoint. The airplane itself never moves: the world is drawn from a camera carried along the flight
// path, then the airplane is drawn over it. This file must be imported before ../app.js.
import * as THREE from 'three';
import { Pass } from 'three/examples/jsm/postprocessing/Pass.js';
import { buildSky, SUN_DIR } from '../cockpit/sky.js';
import { applyCabinLight } from '../cockpit/cabin.js';
import { Drone } from '../cockpit/drone.js';
import { StormSound } from '../cockpit/storm.js';
import { buildFlightWorld } from './world.js';
import { createLesson, PHASE_NAMES } from './lesson.js';
import { createStudy, loadProgress, markReview } from '../judgment/study.js';
import { CARDS, cardTitle } from '../judgment/cards.js';
import { createDefs, markTerms } from '../judgment/terms.js';

const D = Math.PI / 180, $ = (s) => document.querySelector(s), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const GEAR = new THREE.Vector3(-3.0, 0, 0);          // the main wheels: the airplane pitches and turns about this point
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

class WorldPass extends Pass {
  constructor(scene, camera) { super(); this.scene = scene; this.camera = camera; this.needsSwap = false; }
  render(renderer, writeBuffer, readBuffer) { const old = renderer.autoClear; renderer.autoClear = false; renderer.setRenderTarget(this.renderToScreen ? null : readBuffer); renderer.clear(); renderer.render(this.scene, this.camera); renderer.autoClear = old; }
}

export function createHost({ flight, lesson, figures = {} }) {
  const farCam = new THREE.PerspectiveCamera(62, 1, 1, 90000);
  const pose = { pos: new THREE.Vector3(), quat: new THREE.Quaternion(), inv: new THREE.Quaternion() };
  const F = { mode: 'preflight', rate: Math.max(0.25, Math.min(20, +new URLSearchParams(location.search).get('rate') || 1)), s: flight.sample(0), dtFlight: 0, look: null };
  let lastManual = -1e9;
  let study = null, started = false, wantStart = false, menuOpen = true, drawn = 0, defOpen = false;
  // definitions beside the word, on every card, caption and debrief; reading one holds the flight clock
  const backLabel = () => (document.body.classList.contains('done') ? 'Back to the debrief' : 'Back to the flight');
  const defs = createDefs({ cardTitle, onStudy: (card) => openStudy(card, backLabel()), onOpen: () => { defOpen = true; }, onClose: () => { defOpen = false; } });
  const FKEY = 'aviation-academy-pjr-flight', flightLog = () => { try { return JSON.parse(localStorage.getItem(FKEY) || '{}'); } catch { return {}; } }, logFlight = (o) => { try { localStorage.setItem(FKEY, JSON.stringify({ ...flightLog(), ...o })); } catch { /* not kept */ } };
  let world, runner, app, sun, catcher, disc, blades = [], chocks = [], drainPos = null, drone = null, propAngle = 0, flapsNow = 0;
  // the page's own text comes from the lesson: its name, the way back to its section, and the phases it uses
  const back = lesson.back || '../';
  { const p = $('#title p'); if (p) { p.textContent = lesson.title + ' · '; const a = document.createElement('a'); a.href = back; a.textContent = 'Back to the course'; p.append(a); }
    document.title = 'Guided flight: ' + lesson.title; for (const li of document.querySelectorAll('#fsteps li')) li.hidden = !lesson.phases.includes(li.dataset.phase); }
  const ui = { defs, start: $('#jstart'), study: $('#jstudy'), fade: $('#fade'), brief: $('#fbrief'), phase: $('#fphase'), cap: $('#fcaption'), card: $('#fcard'), sample: $('#fsample'), look: $('#flook'), end: $('#fend'), steps: [...document.querySelectorAll('#fsteps li')] };

  ui.card.dataset.defhost = ''; ui.end.dataset.defhost = ''; ui.brief.dataset.defhost = 'up';

  // ---------- hooks called by the walkaround ----------
  const HOST = {
    world(scene, renderer) {
      const envScene = new THREE.Scene(); envScene.add(buildSky({ cirrus: false }));
      const eg = new THREE.Mesh(new THREE.CircleGeometry(3000, 32), new THREE.MeshBasicMaterial({ color: '#86826F' })); eg.rotation.x = -Math.PI / 2; eg.position.y = -6; envScene.add(eg);
      const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(envScene, 0.02).texture; pm.dispose();
      sun = new THREE.DirectionalLight('#FFF1DC', 3.1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.00025; sun.shadow.normalBias = 0.012; sun.shadow.radius = 3;
      Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 5, far: 70 }); sun.target.position.set(-3, 0, 0); scene.add(sun, sun.target);
      scene.add(new THREE.HemisphereLight('#E2E8EE', '#A39E92', 0.8));
      // the airplane's shadow on the pavement while it is on the ground
      catcher = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.42 })); catcher.rotation.x = -Math.PI / 2; catcher.position.set(-3, 0.004, 0); catcher.receiveShadow = true; scene.add(catcher);
      world = buildFlightWorld({ flight, scene: lesson.scene, reducedMotion });
      return { sock: new THREE.Object3D(), sun };
    },
    passes(composer, renderPass) { composer.addPass(new WorldPass(world.outside, farCam)); renderPass.clear = false; renderPass.clearDepth = true; },
    onSeated() { F.mode = 'boarding'; document.body.classList.add('aboard'); brief('Taxi', 'Closing the door…'); },
    // while the flight is under way, the flight plan sets the airplane's state (return true: the walkaround's own systems stand down)
    drive(S, dt) {
      if (!runner || F.mode === 'preflight' || F.mode === 'boarding') { F.dtFlight = 0; return false; }
      const tPrev = runner.t; F.dtFlight = runner.advance(menuOpen || defOpen || (study && study.isOpen) ? 0 : Math.min(dt, 0.1) * F.rate);
      // a view the lesson suggests at this moment, unless the student has just been looking around on their own
      const v = runner.viewBetween(tPrev, runner.t); if (v && !runner.st.paused && performance.now() - lastManual > 5000) F.look = { yaw: v.yaw * D, pitch: v.pitch * D, fov: v.fov };
      const s = F.s = state(runner.t);
      Object.assign(S, { master: true, avionics: true, ign: s.rpm > 0 ? 3 : 0, fuel: 'BOTH', mixture: 0.9, throttle: clamp((s.rpm - 600) / 1900, 0, 1), flapsSet: s.flaps,
        ias: s.ias * clamp((s.ias - 20) / 20, 0, 1), alt: flight.fieldFt + s.altFt, vsi: s.vsFpm, bank: s.bank, pitch: s.pitch, turn: s.ground ? 0 : s.turn, slip: 0, hdg: ((s.hdg % 360) + 360) % 360 });
      S.engine = { running: s.rpm > 150, rpm: s.rpm };
      flapsNow += Math.sign(s.flaps - flapsNow) * Math.min(Math.abs(s.flaps - flapsNow), 3.5 * F.dtFlight); S.flaps = flapsNow;
      // warning lights go out once the engine is running; the GPS shows the track and ground speed being flown
      app.plane.gauges.annunciators.forEach((a, i) => (a.lit = s.rpm < 500 && i > 0));
      const gps = app.plane.gauges.radios[0], txt = 'TRK ' + String(Math.round(S.hdg) % 360).padStart(3, '0') + '°|GS ' + Math.round(s.ias) + ' KT';
      if (gps.shown !== txt) { gps.shown = txt; gps.lines = txt.split('|'); gps.tex.userData.draw(gps.lines, true); }
      S.rudder = s.ground ? -clamp(s.turn / 14, -1, 1) : 0; S.yoke = [clamp((s.pitch - (s.ground ? 0 : 3)) / 14, -0.3, 0.8) * (s.leg === 'rotate' || s.leg === 'flare' || s.leg === 'liftoff' ? 1 : 0.25), clamp(s.bank / 30, -1, 1)];
      return true;
    },
    beforeRender(dt, t) { if (app) frame(dt, t); },
    // the start screen and Study cover the scene completely: skip drawing it (after the first frames, which warm it up)
    covered() { return ++drawn > 8 && (menuOpen || !!(study && study.isOpen)); },
  };

  // the airplane's state at flight time t: the plan, plus the small movements of real air once it is flying
  const wave = (t, parts) => parts.reduce((a, [amp, w, ph]) => a + amp * Math.sin(w * t + ph), 0);
  function state(t) {
    const s = flight.sample(t), air = reducedMotion ? 0 : clamp(s.alt / 45, 0, 1) * (1 + (world.stormLevel || 0) * 1.1) * (s.alt < 120 ? 0.6 : 1);
    s.bank += air * wave(t, [[0.8, 0.23, 0.4], [0.4, 0.61, 2.1], [0.18, 1.7, 0.7]]); s.pitch += air * wave(t, [[0.3, 0.17, 1.3], [0.14, 0.73, 0.2]]);
    return s;
  }
  function setPose(s) {
    const e = new THREE.Euler(s.bank * D, world.yawOf(s.hdg), s.pitch * D, 'YZX'); pose.quat.setFromEuler(e); pose.inv.copy(pose.quat).invert();
    // the flight path is the track of the main wheels; the airplane's origin (its nose, at ground level) follows from it
    pose.pos.set(s.x, s.alt, s.z).add(GEAR.clone().applyEuler(new THREE.Euler(0, world.yawOf(s.hdg), 0))).sub(GEAR.clone().applyQuaternion(pose.quat));
  }

  // ---------- after the walkaround has loaded ----------
  function attach(c172) {
    app = c172; const plane = app.plane;
    applyCabinLight(app.renderer, plane); app.renderer.toneMappingExposure = 1.05;   // a touch more light: the morning outside and the panel both read
    plane.group.traverse((o) => { if (o.isMesh && o.material === plane.M.chock) chocks.push(o); if (o.isMesh && o.material === plane.M.prop) blades.push(o); if (o.name === 'Fuel drain') { const p = o.getWorldPosition(new THREE.Vector3()); if (p.z < 0 && (!drainPos || p.z < drainPos.z)) drainPos = p; } });
    disc = new THREE.Mesh(new THREE.CircleGeometry(0.965, 64), new THREE.MeshBasicMaterial({ map: discTexture(), transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
    disc.rotation.y = Math.PI / 2; disc.position.copy(plane.prop.position).add(new THREE.Vector3(0.005, 0, 0)); disc.visible = false; plane.group.add(disc);
    runner = createLesson({ flight, lesson, el: ui.card, figures, topicName: cardTitle, onStudy: (card) => openStudy(card, 'Back to the flight'), onMiss: (card) => markReview(card), onPause: paused, onResume: resumed, onDone: finished });
    lesson.scenario?.bind({
      debrief: grounded, skip: (id) => runner.skip(id), study: (card) => openStudy(card, 'Back to the flight'), miss: (card) => markReview(card), approach: (on) => { if (world.storms.approach) world.storms.approach.on = on; },
      // move the flight clock to a named moment behind a short fade, then carry on
      jumpTo(moment, after, then) { const t = flight.moments[moment] + (after || 0); fade(() => { runner.jump(t); F.s = state(runner.t); then(); }); },
    });
    setPose(F.s);
    // preflight: the fuel sample marker under the left wing
    ui.sample.addEventListener('click', () => {
      if (!app.exploring() || app.move) return;
      const pos = drainPos.clone().add(new THREE.Vector3(0.75, -0.42, -0.95)), d = drainPos.clone().sub(pos);
      app.goTo({ pos, yaw: Math.atan2(d.z, d.x), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)), target: drainPos.clone() });
      const wait = setInterval(() => { if (app.move) return; clearInterval(wait); runner.trigger('preflight.fuelSample'); }, 120);
    });
    ui.look.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { const [y, p, f] = b.dataset.look.split(',').map(Number); app.rig.yawT = y * D; app.rig.pitchT = p * D; app.rig.fovTarget = f || 62; F.look = null; }));
    $('#sound').addEventListener('click', () => setTimeout(syncSound, 0));
    app.renderer.domElement.addEventListener('pointerdown', () => { lastManual = performance.now(); if (!runner.st.paused) F.look = null; });
    app.renderer.domElement.addEventListener('wheel', () => { lastManual = performance.now(); if (!runner.st.paused) F.look = null; }, { passive: true });
    addEventListener('pagehide', () => drone && drone.stop());
    refresh(); if (wantStart) startFlight();
    window.__flight = { F, flight, lesson, world, pose, farCam, get study() { return study; }, startFlight, restart, get runner() { return runner; }, get t() { return runner.t; }, set t(v) { runner.t = v; }, state: () => F.s, app };
  }
  function syncSound() {
    const want = app.sounds.on && F.s.rpm > 150 && F.mode !== 'done';
    if (want) { drone = drone || new Drone(); if (!drone.on) drone.start(); for (const s of world.storms) if (!s.audio) s.audio = new StormSound(drone); } else if (drone && drone.on) drone.stop();
  }

  // ---------- checkpoints ----------
  function paused(c) {
    document.body.classList.add('held'); mark();
    // turn the view to the cue, shifted so the question card does not cover it. On a narrow screen the card is a bottom
    // sheet, so the cue itself (cuePitch, where it differs from the centre of the wide view) is lifted into the top part
    if (c.look && app.seated()) {
      let { yaw = 0, pitch = 0, fov = 62 } = c.look;
      if (c.look.target === 'traffic' && world.traffic[0]) { const p = world.traffic[0].update(runner.t); if (p) { const v = p.clone().sub(farCam.position).applyQuaternion(pose.inv); yaw = Math.atan2(v.z, v.x) / D; pitch = Math.atan2(v.y, Math.hypot(v.x, v.z)) / D; } }
      // the card sits at the side on a desktop and on a phone held sideways, and is a bottom sheet on an upright phone
      const side = innerWidth >= 900 ? Math.min(c.wide ? 560 : 430, innerWidth * (c.wide ? 0.46 : 0.4)) : innerWidth > innerHeight ? Math.min(396, innerWidth * 0.46 + 8) : 0, wide = side > 0;
      const vf = Math.tan((fov * D) / 2), hfov = 2 * Math.atan(vf * (innerWidth / innerHeight)) / D;
      F.look = { yaw: (yaw + (0.5 * side / innerWidth) * hfov) * D, pitch: (wide ? pitch : (c.look.cuePitch ?? pitch) - 0.27 * fov) * D, fov };
    }
  }
  function resumed(c) {
    document.body.classList.remove('held'); F.look = null; mark();
    if (c.phase === 'preflight') {
      if (runner.trigger(c.at)) return;   // more questions wait at this same spot: ask the next one
      refresh(); app.refreshUI(); return;
    }
    refresh();
  }
  // ---------- debriefs ----------
  const esc = (v) => String(v).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  function showEnd(html, wire) {
    document.body.classList.add('done'); ui.end.innerHTML = html; ui.end.hidden = false; ui.end.scrollTop = 0; wire(ui.end);
    ui.end.querySelectorAll('[data-study]').forEach((b) => b.addEventListener('click', () => openStudy(b.dataset.study, 'Back to the debrief')));
    ui.end.querySelector('#fhome')?.addEventListener('click', () => openMenu());
    ui.end.querySelector('h2').focus({ preventScroll: true });
  }
  const hideEnd = () => { ui.end.hidden = true; ui.end.innerHTML = ''; document.body.classList.remove('done', 'grounded'); };
  // the student chose to delay: the airplane stays on the ramp and the reasoning opens
  function grounded(kind, flyAnyway) {
    runner.hide(); document.body.classList.add('grounded'); logFlight({ flights: (flightLog().flights || 0) + 1, last: 'You delayed, and the airplane stayed on the ground.' });
    showEnd(`<p class="eyebrow">Debrief<span>On the ground</span></p><h2 tabindex="-1">The flight that waited</h2>${lesson.scenario.debrief(kind)}
      <div class="actions"><button type="button" id="fredo">Replay this decision</button><button type="button" id="ffly">Fly it anyway, for practice</button><button type="button" class="primary" id="fhome">Done</button></div>`, (el) => {
      el.querySelector('#fredo').addEventListener('click', () => { hideEnd(); lesson.scenario.reset(); runner.reshow(); });
      el.querySelector('#ffly').addEventListener('click', () => { hideEnd(); flyAnyway(); });
    });
  }
  function finished(summary) {
    F.mode = 'done'; syncSound();
    const asked = summary.filter((r) => !r.custom), right = asked.filter((r) => r.ok).length, sc = lesson.scenario, st = sc?.state;
    logFlight({ flights: (flightLog().flights || 0) + 1, last: st ? (st.enroute === 'divert' ? 'You diverted at the decision point.' : 'You pressed on, then turned late.') : '' });
    showEnd(`<p class="eyebrow">Debrief<span>Parked at Cedar Flats</span></p><h2 tabindex="-1">Flight complete</h2>${sc ? sc.debrief('flight') : ''}
      <h3>Every decision on this flight</h3>
      <ol class="fsum">${summary.map((r) => `<li class="${r.ok ? 'ok' : 'no'}"><span><b>${esc(PHASE_NAMES[r.phase])}</b>${esc(r.custom ? r.title : r.title.length > 74 ? r.title.slice(0, 72) + '…' : r.title)}</span><em>${r.custom ? (r.ok ? 'Sound' : 'Review') : r.ok ? 'Correct' : 'Missed'}</em>${r.topic ? `<button type="button" data-study="${r.topic}" class="${r.ok ? '' : 'review'}">${r.ok ? 'Study card' : 'Review this concept'}: ${esc(cardTitle(r.topic))}</button>` : ''}</li>`).join('')}</ol>
      <p class="lede">You answered <b>${right} of ${asked.length}</b> practice questions correctly. Each link opens the study card that prepared that decision.</p>
      <div class="actions"><button type="button" id="fredo">Replay the en-route decision</button><button type="button" id="fagain">Restart the flight</button><a class="btn" href="${back}">Back to the course</a><button type="button" class="primary" id="fhome">Done</button></div>`, (el) => {
      el.querySelector('#fagain').addEventListener('click', restart);
      el.querySelector('#fredo').addEventListener('click', () => fade(() => {
        hideEnd(); sc?.reset('enroute'); if (world.storms.approach) world.storms.approach.on = false;
        runner.rewind(flight.moments['enroute.decision'] - 8); F.mode = 'flying'; F.s = state(runner.t); F.look = { yaw: 0, pitch: -1 * D, fov: 56 };
      }));
    });
  }
  function fade(fn) { if (reducedMotion) return fn(); ui.fade.classList.add('on'); setTimeout(() => { fn(); setTimeout(() => ui.fade.classList.remove('on'), 220); }, 300); }

  // ---------- the two ways in: Study, and the guided flight ----------
  function openStudy(card, label) {
    study = study || createStudy({ root: ui.study, bank: lesson.bank, objectives: lesson.objectives || [], defs, onClose: (r) => { if (r && r.fly) startFlight(); else if (menuOpen) paintStart(); } });
    if (card) study.openCard(card, label ? { label } : null); else study.home();
  }
  function paintStart() {
    const P = loadProgress(), last = CARDS.find((c) => c.id === P.last), n = CARDS.filter((c) => P.cards[c.id]?.done).length, rev = CARDS.filter((c) => P.cards[c.id]?.review).length, log = flightLog();
    const res = $('#jresume'), note = $('#jstudy-note'), go = $('#jgo-fly'), re = $('#jrestart'), fnote = $('#jfly-note');
    res.hidden = !last; if (last) { res.textContent = `Resume at card ${CARDS.indexOf(last) + 1}: ${last.title}`; res.dataset.id = last.id; }
    note.hidden = !n && !rev; note.textContent = `${n ? `${n} of ${CARDS.length} cards done.` : ''}${rev ? ` ${rev} marked to review after your last flight.` : ''}`.trim();
    go.textContent = !started ? 'Start Guided Flight' : document.body.classList.contains('done') ? 'Back to the debrief' : 'Continue the flight'; re.hidden = !started;
    fnote.hidden = started || !log.flights; fnote.textContent = log.flights ? `Last time: ${log.last} The flight starts again from the briefing.` : '';
  }
  function openMenu() { menuOpen = true; paintStart(); ui.start.hidden = false; document.body.classList.add('menu'); $('#jstart-h').focus({ preventScroll: true }); }
  function closeMenu() { menuOpen = false; ui.start.hidden = true; document.body.classList.remove('menu'); }
  function startFlight() {
    closeMenu(); if (started) return; if (!runner) { wantStart = true; return; }
    started = true; wantStart = false; runner.trigger('preflight.briefing') || refresh();
  }
  function restart() { try { sessionStorage.setItem('pjr-autostart', '1'); } catch { /* starts at the menu instead */ } location.reload(); }
  $('#jgo-study').addEventListener('click', () => openStudy());
  $('#jresume').addEventListener('click', (e) => openStudy(e.currentTarget.dataset.id));
  $('#jgo-fly').addEventListener('click', startFlight);
  $('#jrestart').addEventListener('click', restart);
  $('#fmenu').addEventListener('click', openMenu);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && started && menuOpen && !(study && study.isOpen)) closeMenu(); });
  { const q = new URLSearchParams(location.search).get('start'); let auto = false; try { auto = sessionStorage.getItem('pjr-autostart') === '1'; sessionStorage.removeItem('pjr-autostart'); } catch { /* no session storage */ }
    paintStart(); if (auto || q === 'fly') startFlight(); else if (q === 'study') openStudy(); }

  // ---------- the page around the scene ----------
  let briefKey = '';
  function brief(phase, text, radio, html) {
    const key = phase + '|' + text + '|' + (radio || ''); if (key === briefKey) return;
    if (defOpen && ui.brief.querySelector('.jdef')) return;   // the student is reading a word from this caption
    briefKey = key; ui.phase.textContent = phase; const sn = new Set();
    ui.cap.innerHTML = (radio ? `<b>${markTerms(radio, sn)}:</b> ` : '') + (html ? text : markTerms(text, sn));
  }
  function mark() { const cur = F.mode === 'preflight' || F.mode === 'boarding' ? 'preflight' : flight.phaseOf(runner.t); ui.steps.forEach((li) => { const id = li.dataset.phase, i = lesson.phases.indexOf(id), k = lesson.phases.indexOf(cur); li.className = F.mode === 'done' || i < k ? 'past' : i === k ? 'now' : ''; }); }
  function refresh() {
    mark();
    if (F.mode === 'preflight') {
      const need = runner.pendingEvent('preflight.fuelSample'); document.body.classList.toggle('need-preflight', need);
      brief('Preflight', need ? 'Walk around the airplane. Before you board, <b>sample the fuel</b> at the marker under the left wing.' : app.door.state === 'open' ? 'Preflight complete. <b>Click Get in</b> to climb aboard.' : 'Preflight complete. <b>Click the door handle</b> to open the door, then get in.', '', true);
    }
  }

  // ---------- every frame ----------
  const camQ = new THREE.Quaternion(), tmp = new THREE.Vector3(); let doorSeen = '', boardT = 0, seat0 = null, seatK = 0;
  const SEAT_FWD = new THREE.Vector3(0.15, -0.03, 0);   // for the flight the seat is slid forward a little: more windshield, the panel still in view
  function frame(dt, t) {
    const cam = app.camera, s = F.s;
    if (F.mode === 'preflight') { if (app.door.state !== doorSeen) { doorSeen = app.door.state; refresh(); } placeSample(cam); }
    else ui.sample.hidden = true;
    if (F.mode === 'boarding') {
      // shut the door, put the cowling back if it is off, pull the chocks, then start the engine
      if (app.door.state === 'open') app.toggleDoor();
      if (app.cowl.state === 'off') app.toggleCowl();
      if (app.door.state === 'closed' && app.cowl.state === 'on') { boardT += dt; if (boardT > 0.8) { chocks.forEach((o) => (o.visible = false)); F.mode = 'flying'; document.body.classList.add('flying'); runner.start(); } }
    }
    if (F.mode === 'flying' || F.mode === 'done') {
      if (seatK < 1 && app.seated()) { seat0 = seat0 || app.rig.pos.clone(); seatK = reducedMotion ? 1 : Math.min(1, seatK + dt / 1.4); const e = seatK * seatK * (3 - 2 * seatK); app.rig.pos.copy(seat0).addScaledVector(SEAT_FWD, e); }
      setPose(s);
      // propeller: blades you can see while it turns over, a faint disc once it is running
      const fast = s.rpm > 380; blades.forEach((b) => (b.visible = !fast)); disc.visible = fast;
      propAngle += ((s.rpm * 2 * Math.PI) / 60) * F.dtFlight / F.rate; app.plane.prop.rotation.x = propAngle; disc.rotation.z = propAngle * 0.02;
      const cap = runner.caption(); if (!runner.st.paused) { brief(PHASE_NAMES[s.phase], cap ? cap.text : '', cap && cap.radio); mark(); }
      if (F.look) { const r = app.rig, step = 1.1 * dt, dy = F.look.yaw - r.yawT, dp = F.look.pitch - r.pitchT; r.yawT += clamp(dy, -step, step); r.pitchT += clamp(dp, -step, step); if (F.look.fov) r.fovTarget += clamp(F.look.fov - r.fovTarget, -50 * dt, 50 * dt); if (!dy && !dp && (!F.look.fov || r.fovTarget === F.look.fov) && !runner.st.paused) F.look = null; }
      if (drone || app.sounds.on) syncSound();
    }
    // the outside camera: the walkaround's camera, carried by the airplane
    cam.updateMatrixWorld(); farCam.quaternion.copy(pose.quat).multiply(cam.getWorldQuaternion(camQ));
    farCam.position.copy(cam.getWorldPosition(tmp)).applyQuaternion(pose.quat).add(pose.pos);
    farCam.fov = cam.fov; farCam.aspect = cam.aspect; farCam.near = clamp(farCam.position.y * 0.3, 0.05, 1.5); farCam.updateProjectionMatrix(); farCam.updateMatrixWorld();
    // sunlight on the airplane comes from the same sun, whichever way the airplane points
    tmp.copy(SUN_DIR).applyQuaternion(pose.inv); sun.position.copy(tmp).multiplyScalar(30).add(sun.target.position); sun.intensity = 3.1 * (1 - 0.5 * world.gloom);
    catcher.visible = s.alt < 0.6 && Math.abs(s.pitch) < 1.5;
    world.update(runner.t, F.dtFlight, farCam.position);
    ui.look.hidden = !(app.seated() && F.mode !== 'done');
  }
  const pv = new THREE.Vector3();
  function placeSample(cam) {
    const show = app.exploring() && !app.move && runner.pendingEvent('preflight.fuelSample') && !runner.st.paused; if (!show) { ui.sample.hidden = true; return; }
    pv.copy(drainPos).project(cam); const on = pv.z < 1 && Math.abs(pv.x) < 0.95 && Math.abs(pv.y) < 0.92;
    ui.sample.hidden = false; ui.sample.classList.toggle('docked', !on);
    ui.sample.style.transform = on ? `translate(${((pv.x + 1) / 2) * innerWidth}px, ${((1 - pv.y) / 2) * innerHeight}px) translate(-50%, 14px)` : '';
  }
  return { HOST, attach, F };
}

function discTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), R = 128;
  const gr = g.createRadialGradient(R, R, 20, R, R, R); gr.addColorStop(0, 'rgba(30,32,34,0.16)'); gr.addColorStop(0.5, 'rgba(30,32,34,0.06)'); gr.addColorStop(0.97, 'rgba(30,32,34,0.035)'); gr.addColorStop(1, 'rgba(30,32,34,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(R, R, R, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
