import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { OutlinePass } from 'three/examples/jsm/postprocessing/OutlinePass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { buildWorld } from './world.js';
import { buildPlane, applyState } from './plane.js';
import { Sounds } from './audio.js';
import { ease, clamp, lerp, deg, inCut } from './util.js';

const $ = (s) => document.querySelector(s);
const ui = { stage: $('#stage'), tip: $('#tip'), hint: $('#hint'), seatBar: $('#seatbar'), spots: $('#spots'), quality: $('#quality'), toast: $('#toast'), fade: $('#fade'), loading: $('#loading'), sound: $('#sound'), slow: $('#slow') };

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
// Quality levels: Sharp renders above screen resolution (supersampling), Standard at screen resolution.
const DPR = window.devicePixelRatio || 1;
const LEVELS = [{ name: 'Sharp', pr: Math.min(2.6, DPR * 1.6) }, { name: 'Standard', pr: DPR }, { name: 'Fast', pr: Math.max(0.7, DPR * 0.75) }];
let level = 0, levelLocked = false;
try { const saved = localStorage.getItem('c172-quality'); if (saved !== null && LEVELS[+saved]) { level = +saved; levelLocked = true; } } catch {}
let pixelRatio = LEVELS[level].pr;
renderer.setPixelRatio(pixelRatio);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.9;
renderer.outputColorSpace = THREE.SRGBColorSpace;
ui.stage.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, 1, 0.02, 6000); camera.rotation.order = 'YXZ';
renderer.userData = { maxAniso: renderer.capabilities.getMaxAnisotropy() };
const world = buildWorld(scene, renderer);
const plane = buildPlane(scene.environment); scene.add(plane.group);
const sounds = new Sounds();

const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(2, 2, { samples: 4, type: THREE.HalfFloatType }));
composer.addPass(new RenderPass(scene, camera));
const outline = new OutlinePass(new THREE.Vector2(2, 2), scene, camera);
Object.assign(outline, { edgeStrength: 5, edgeGlow: 0.6, edgeThickness: 1.6, pulsePeriod: 0 }); outline.visibleEdgeColor.set('#FFB21E'); outline.hiddenEdgeColor.set('#000000');
composer.addPass(outline); composer.addPass(new OutputPass());
function resize() { const w = ui.stage.clientWidth, h = ui.stage.clientHeight; renderer.setSize(w, h, false); composer.setPixelRatio(pixelRatio); composer.setSize(w, h); outline.setSize(w * pixelRatio, h * pixelRatio); camera.aspect = w / h; camera.updateProjectionMatrix(); }
new ResizeObserver(resize).observe(ui.stage);

// ---------- camera rig (yaw measured from the nose direction, +x, toward the right wing, +z) ----------
const EYE = 1.65;
const rig = { pos: new THREE.Vector3(-3.6, EYE, -1.6), yaw: 37 * deg, pitch: -6 * deg, mode: 'walk', fovTarget: 62 };
const START = { pos: rig.pos.clone(), yaw: rig.yaw, pitch: rig.pitch };
function applyCamera(bob = 0) { camera.position.copy(rig.pos); camera.position.y += bob; camera.rotation.set(rig.pitch, -rig.yaw - Math.PI / 2, 0); }
const fwd = () => new THREE.Vector3(Math.cos(rig.yaw), 0, Math.sin(rig.yaw));

// Outside the airplane the camera orbits a point, like turning a model in your hands. Drag to go around, scroll to come closer.
const orbit = new OrbitControls(camera, renderer.domElement);
Object.assign(orbit, { enableDamping: true, dampingFactor: 0.085, rotateSpeed: 0.5, zoomSpeed: 0.8, panSpeed: 0.7, minDistance: 0.8, maxDistance: 26, minPolarAngle: 0.12, maxPolarAngle: 1.5, screenSpacePanning: false });
orbit.zoomToCursor = true;
const SPOTS = {
  door: { pos: new THREE.Vector3(-3.6, 1.65, -1.6), target: new THREE.Vector3(-2.35, 1.45, -0.56) },
  nose: { pos: new THREE.Vector3(2.9, 1.55, -2.9), target: new THREE.Vector3(-0.6, 1.15, 0) },
  wing: { pos: new THREE.Vector3(-1.6, 1.6, -6.2), target: new THREE.Vector3(-2.6, 1.9, -3.6) },
  tail: { pos: new THREE.Vector3(-11.2, 2.1, -3.8), target: new THREE.Vector3(-7.3, 1.5, 0) },
  whole: { pos: new THREE.Vector3(3.2, 3.4, -8.6), target: new THREE.Vector3(-3.3, 1.1, 0) },
};
camera.position.copy(SPOTS.door.pos); orbit.target.copy(SPOTS.door.target); orbit.update();
let glide = null;
function glideTo(spot, then, dur = 1.4) {
  if (anim) return; rig.mode = 'walk';
  glide = { t: 0, dur, p0: camera.position.clone(), t0: orbit.target.clone(), p1: spot.pos.clone(), t1: spot.target.clone(), then };
}
function stepGlide(dt) {
  if (!glide) return; glide.t += dt; const k = ease.inOut(clamp(glide.t / glide.dur, 0, 1));
  // arc gently up and around instead of cutting straight through the airplane
  const mid = new THREE.Vector3().lerpVectors(glide.p0, glide.p1, k); mid.y += Math.sin(Math.PI * k) * Math.min(2.2, glide.p0.distanceTo(glide.p1) * 0.18);
  camera.position.copy(mid); orbit.target.lerpVectors(glide.t0, glide.t1, k);
  if (k >= 1) { const g = glide; glide = null; g.then && g.then(); }
}
// camera pose -> rig (used when the climb-in takes over from the orbit)
function rigFromCamera() { const d = new THREE.Vector3(); camera.getWorldDirection(d); rig.pos.copy(camera.position); rig.yaw = Math.atan2(d.z, d.x); rig.pitch = Math.asin(clamp(d.y, -1, 1)); }

// The climb-in path: stand at the door, step onto the gear-leg step, lean through the doorway, turn to the panel, sit.
const SEAT = { pos: new THREE.Vector3(-2.72, 1.8, -0.27), yaw: 0, pitch: -14 * deg };
const ENTRY = [
  { pos: new THREE.Vector3(-2.52, EYE, -1.32), yaw: 90 * deg, pitch: -7 * deg },
  { pos: new THREE.Vector3(-2.52, 1.9, -0.95), yaw: 74 * deg, pitch: -16 * deg },
  { pos: new THREE.Vector3(-2.6, 1.84, -0.6), yaw: 46 * deg, pitch: -12 * deg },
  { pos: new THREE.Vector3(-2.69, 1.85, -0.36), yaw: 14 * deg, pitch: -10 * deg },
  SEAT,
];
let anim = null; // { curve, ori, dur, t, onEnd, kind }
function makePath(points, from) {
  const pts = points.slice();
  if (from && from.pos.distanceTo(pts[0].pos) > 0.2) pts.unshift(from);
  // keep yaw continuous
  for (let i = 1; i < pts.length; i++) { let y = pts[i].yaw; while (y - pts[i - 1].yaw > Math.PI) y -= Math.PI * 2; while (y - pts[i - 1].yaw < -Math.PI) y += Math.PI * 2; pts[i] = { ...pts[i], yaw: y }; }
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => p.pos.clone()), false, 'centripetal');
  const ori = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p.yaw, p.pitch, 0)), false, 'catmullrom', 0.5);
  return { curve, ori, length: curve.getLength(), lead: pts.length - points.length };
}
let slow = false;
function startEntry({ replay = false } = {}) {
  if (anim || glide) return;
  if (!doorIsOpen()) { nudge('handle'); return; }
  if (!replay && walking()) {
    rigFromCamera();
    if (camera.position.distanceTo(ENTRY[0].pos) > 2.6 || camera.position.z > -0.9) { glideTo({ pos: ENTRY[0].pos, target: SPOTS.door.target }, () => { rigFromCamera(); rig.mode = 'walk'; startEntry(); }, 1.3); return; }
  }
  hover(null); rig.mode = 'moving'; setHint('');
  const from = replay ? null : { pos: rig.pos.clone(), yaw: rig.yaw, pitch: rig.pitch };
  const path = makePath(ENTRY, from);
  const walk = path.lead ? path.curve.getLength() - makePath(ENTRY).length : 0;
  ui.spots.hidden = true;
  anim = { ...path, t: 0, dur: (walk / 1.6 + 4.4) * (slow ? 2 : 1), kind: 'enter', steps: [0.3], stepDone: false,
    onEnd: () => { rig.mode = 'seated'; rig.settle = 0; sounds.seat(); showSeated(); } };
}
function startExit() {
  if (anim) return; hover(null); rig.mode = 'moving'; ui.seatBar.hidden = true;
  const back = ENTRY.slice().reverse(); back[0] = { pos: rig.pos.clone(), yaw: rig.yaw, pitch: rig.pitch };
  const path = makePath(back);
  anim = { ...path, t: 0, dur: 3.4 * (slow ? 2 : 1), kind: 'exit', onEnd: () => { rig.mode = 'walk'; rig.fovTarget = 62; camera.fov = 62; camera.updateProjectionMatrix(); camera.position.copy(rig.pos); orbit.target.copy(SPOTS.door.target); orbit.update(); afterWalkState(); } };
}
function replayEntry() {
  if (anim) return; ui.seatBar.hidden = true;
  ui.fade.classList.add('on');
  setTimeout(() => {
    if (!doorIsOpen()) { door.angle = OPEN; door.state = 'open'; }
    Object.assign(rig, { pos: ENTRY[0].pos.clone(), yaw: ENTRY[0].yaw, pitch: ENTRY[0].pitch, fovTarget: 62 }); camera.fov = 62; camera.updateProjectionMatrix(); applyCamera();
    ui.fade.classList.remove('on'); setTimeout(() => startEntry({ replay: true }), 380);
  }, 260);
}
function stepAnim(dt) {
  if (!anim) return;
  anim.t += dt; const raw = clamp(anim.t / anim.dur, 0, 1), u = ease.inOutSine(raw);
  const p = anim.curve.getPointAt(u), tt = anim.curve.getUtoTmapping(u), o = anim.ori.getPoint(tt);
  rig.pos.copy(p); rig.yaw = o.x; rig.pitch = o.y;
  if (anim.kind === 'enter' && !anim.stepDone && rig.pos.y > EYE + 0.09) { anim.stepDone = true; sounds.step(); }
  if (raw >= 1) { const a = anim; anim = null; a.onEnd && a.onEnd(); }
}

// ---------- door: handle turns, latch retracts, door pops and swings on its hinge ----------
const OPEN = 78 * deg;
const door = { angle: 0, vel: 0, state: 'closed', t: 0, handle: 0, latch: 0 };
const doorIsOpen = () => door.state === 'open' || door.state === 'opening';
function toggleDoor() {
  if (door.state === 'closed') { door.state = 'opening'; door.t = 0; sounds.latch(); }
  else if (door.state === 'open') { door.state = 'closing'; door.t = 0; door.vel = -0.4; }
}
function stepDoor(dt) {
  const d = plane.doorL;
  if (door.state === 'opening') {
    door.t += dt;
    door.handle = ease.out(clamp(door.t / 0.14, 0, 1)) * (door.t < 0.55 ? 1 : 1 - ease.inOut(clamp((door.t - 0.55) / 0.3, 0, 1)));
    door.latch = clamp((door.t - 0.04) / 0.1, 0, 1) * (door.t < 0.6 ? 1 : 1 - clamp((door.t - 0.6) / 0.2, 0, 1));
    if (door.t > 0.16) { // spring toward the stop, a heavy light-aircraft door
      const target = door.t < 0.28 ? 3 * deg : OPEN; const k = door.t < 0.28 ? 260 : 15, c = door.t < 0.28 ? 26 : 5.6;
      door.vel += (k * (target - door.angle) - c * door.vel) * dt; door.angle += door.vel * dt;
      if (door.angle > OPEN + 2.5 * deg) { door.angle = OPEN + 2.5 * deg; door.vel *= -0.25; if (!door.stopped) { door.stopped = true; sounds.thunk(0.55); } }
      if (door.t > 0.2 && !door.creak) { door.creak = true; sounds.hinge(); }
    }
    if (door.t > 1.9 && Math.abs(door.vel) < 0.02) { door.state = 'open'; door.stopped = false; door.creak = false; afterWalkState(); }
  } else if (door.state === 'closing') {
    door.t += dt; door.vel -= 3.2 * dt; door.angle += door.vel * dt;
    if (door.angle <= 0) { door.angle = 0; door.vel = 0; door.state = 'closed'; sounds.close(); afterWalkState(); }
  }
  d.pivot.rotation.y = d.side * door.angle;
  d.handle.rotation.z = door.handle * 58 * deg; d.handle.position.z = d.handle.userData.z0 + d.side * door.handle * 0.006;
  d.latch.position.x = d.latch.userData.home.x + door.latch * 0.016;
  d.innerHandle.rotation.z = -door.handle * 40 * deg;
}
plane.doorL.handle.userData.z0 = plane.doorL.handle.position.z;

// ---------- interactive parts ----------
const C = plane.controls, G = plane.gauges, S = plane.state;
const seated = () => rig.mode === 'seated', walking = () => rig.mode === 'walk';
const pct = (v) => Math.round(v * 100) + '%';
const items = [
  { id: 'handle', obj: plane.doorL.handle, name: 'Door handle', when: walking, click: toggleDoor, info: () => (doorIsOpen() ? 'Click to close' : 'Click to open') },
  { id: 'seat', noBump: true, obj: C.pilotSeat, name: "Pilot's seat", when: () => walking() && doorIsOpen(), click: () => startEntry(), info: () => 'Click to climb in' },
  { id: 'inner', obj: plane.doorL.innerHandle, name: 'Door handle', when: seated, click: toggleDoor, info: () => (doorIsOpen() ? 'Click to close the door' : 'Click to open the door') },
  { id: 'yoke', obj: C.yokes[0].wheel, name: 'Control wheel', when: seated, drag: yokeDrag, info: () => `Pitch ${S.yoke[0] > 0.02 ? 'nose up' : S.yoke[0] < -0.02 ? 'nose down' : 'neutral'}, roll ${S.yoke[1] > 0.02 ? 'right' : S.yoke[1] < -0.02 ? 'left' : 'level'}`, dblclick: () => { S.yoke = [0, 0]; } },
  { id: 'yoke2', obj: C.yokes[1].wheel, name: 'Control wheel (right seat)', when: seated, drag: yokeDrag, info: () => 'Linked to yours' },
  { id: 'throttle', obj: C.throttle, name: 'Throttle', when: seated, drag: (dx, dy) => { S.throttle = clamp(S.throttle - dy * 0.004 + dx * 0.0, 0, 1); }, info: () => (S.throttle < 0.03 ? 'Idle' : S.throttle > 0.97 ? 'Full power' : pct(S.throttle)) },
  { id: 'mixture', obj: C.mixture, name: 'Mixture', when: seated, drag: (dx, dy) => { S.mixture = clamp(S.mixture - dy * 0.004, 0, 1); }, info: () => (S.mixture < 0.03 ? 'Idle cut-off' : S.mixture > 0.97 ? 'Full rich' : pct(S.mixture)) },
  { id: 'master', obj: C.master, name: 'Master switch', when: seated, click: () => { S.master = !S.master; sounds.switch(); sounds.relay(); sounds.gyro(S.master); }, info: () => (S.master ? 'ON' : 'OFF') },
  { id: 'avionics', obj: C.avionics, name: 'Avionics switch', when: seated, click: () => { S.avionics = !S.avionics; sounds.switch(); }, info: () => (S.avionics ? (S.master ? 'ON' : 'ON, but the master is off') : 'OFF') },
  { id: 'ign', obj: C.ignition, name: 'Ignition switch', when: seated, click: () => { S.ign = (S.ign + 1) % 4; sounds.detent(); }, info: () => ['OFF', 'R', 'L', 'BOTH'][S.ign] },
  { id: 'flap', obj: C.flap, name: 'Flap lever', when: seated, click: () => { S.flapsSet = (S.flapsSet + 10) % 40; sounds.detent(); flapNote(); }, drag: flapDrag, info: () => `Set ${flapName(S.flapsSet)}, flaps at ${Math.round(S.flaps)}°` },
  { id: 'trim', obj: C.trim, name: 'Elevator trim wheel', when: seated, drag: (dx, dy) => { const v = clamp(S.trim - dy * 0.006, -1, 1); if (Math.floor(v * 12) !== Math.floor(S.trim * 12)) sounds.detent(); S.trim = v; }, info: () => (Math.abs(S.trim) < 0.05 ? 'Takeoff setting' : S.trim > 0 ? 'Nose up ' + pct(S.trim) : 'Nose down ' + pct(-S.trim)) },
  { id: 'fuel', obj: C.fuel, name: 'Fuel selector', when: seated, click: () => { S.fuel = { BOTH: 'LEFT', LEFT: 'RIGHT', RIGHT: 'BOTH' }[S.fuel]; sounds.detent(); }, info: () => S.fuel },
  { id: 'pedalL', obj: C.pedals[0], name: 'Left rudder pedal', when: seated, press: (on) => { S.rudderT = on ? 1 : 0; }, info: () => 'Hold to press' },
  { id: 'pedalR', obj: C.pedals[1], name: 'Right rudder pedal', when: seated, press: (on) => { S.rudderT = on ? -1 : 0; }, info: () => 'Hold to press' },
  { id: 'baro', obj: G.alt.knob, name: 'Altimeter setting knob', when: seated, drag: (dx, dy) => { S.baro = Math.round(clamp(S.baro + (dx - dy) * 0.0004, 28.5, 30.8) * 100) / 100; }, info: () => S.baro.toFixed(2) + ' inHg' },
  { id: 'hdg', obj: G.hi.knob, name: 'Heading indicator knob', when: seated, drag: (dx, dy) => { S.hdg = (S.hdg + (dx - dy) * 0.25 + 360) % 360; }, info: () => String(Math.round(S.hdg)).padStart(3, '0') + '°' },
];
S.rudderT = 0;
for (const it of items) it.obj.traverse((o) => { o.userData.item = it; if (o.isMesh && o.material && o.material.emissive) { o.material = o.material.clone(); o.userData.glowable = true; } });
function glow(it, on) { if (!it) return; it.obj.traverse((o) => { if (o.userData.glowable) { o.material.emissive.set(on ? '#5A3A00' : '#000000'); if (!on && o.userData.baseEmissive) o.material.emissive.copy(o.userData.baseEmissive); } }); }
for (const it of items) it.obj.traverse((o) => { if (o.userData.glowable) o.userData.baseEmissive = o.material.emissive.clone(); });
const flapName = (v) => (v === 30 ? 'FULL' : v + '°');
function flapNote() { if (!S.master) toast('The flaps are electric. Turn on the master switch and they will move.'); }
let dragStartFlap = 0;
function flapDrag(dx, dy, st) { if (st) { dragStartFlap = S.flapsSet; return; } const nv = clamp(Math.round((dragStartFlap + dragAccumY * 0.25) / 10) * 10, 0, 30); if (nv !== S.flapsSet) { S.flapsSet = nv; sounds.detent(); flapNote(); } }
function yokeDrag(dx, dy) { S.yoke[0] = clamp(S.yoke[0] - dy * 0.0055, -1, 1); S.yoke[1] = clamp(S.yoke[1] + dx * 0.005, -1, 1); }

// ---------- picking and hover ----------
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let hovered = null, pointer = { x: 0, y: 0, inside: false };
function pick(x, y) {
  const r = renderer.domElement.getBoundingClientRect(); ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const active = items.filter((i) => i.when());
  const hits = ray.intersectObjects(active.map((i) => i.obj), true).filter((h) => h.object.visible);
  // things like the door glass can sit in front; check what is really nearest among everything solid
  if (!hits.length) return null;
  const blockers = ray.intersectObjects([plane.group], true).filter((h) => h.object.material && !h.object.material.transparent && h.object !== marker && !(h.object.material.userData.shapes && inCut(h.object.material.userData.shapes, h.object.worldToLocal(h.point.clone()))));
  const it = hits[0].object.userData.item;
  if (blockers.length && blockers[0].distance < hits[0].distance - 0.01 && !blockers[0].object.userData.item) return null;
  if (hits[0].distance > (seated() ? 1.4 : 9)) return null;
  return it;
}
function hover(it) {
  if (hovered === it) return; glow(hovered, false); hovered = it; glow(it, true);
  outline.selectedObjects = it ? [it.obj] : [];
  renderer.domElement.style.cursor = it ? (it.drag ? 'grab' : 'pointer') : rig.mode === 'walk' ? 'grab' : 'default';
  if (it) seenHover.add(it.id);
  updateTip();
}
const seenHover = new Set();
function updateTip() {
  const it = dragging?.item || hovered;
  if (!it || !pointer.inside) { ui.tip.hidden = true; return; }
  ui.tip.hidden = false; ui.tip.querySelector('b').textContent = it.name; ui.tip.querySelector('span').textContent = it.info ? it.info() : '';
  ui.tip.style.transform = `translate(${pointer.x + 16}px, ${pointer.y + 14}px)`;
}

// ---------- pointer: drag to look, drag a control to move it, click to use ----------
let down = null, dragging = null, dragAccumY = 0;
const el = renderer.domElement;
el.addEventListener('pointerdown', (e) => {
  sounds.ensure(); el.setPointerCapture(e.pointerId);
  const it = anim ? null : pick(e.clientX, e.clientY);
  down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, it, moved: 0, t: performance.now() };
  if (it && it.drag) { dragging = { item: it }; dragAccumY = 0; it.drag(0, 0, true); el.style.cursor = 'grabbing'; }
  if (it && it.press) { it.press(true); dragging = { item: it, press: true }; }
});
el.addEventListener('pointermove', (e) => {
  const r = el.getBoundingClientRect(); pointer = { x: e.clientX - r.left, y: e.clientY - r.top, inside: true };
  if (down) {
    const dx = e.clientX - down.lx, dy = e.clientY - down.ly; down.lx = e.clientX; down.ly = e.clientY; down.moved += Math.abs(dx) + Math.abs(dy);
    if (dragging && !dragging.press) { dragAccumY += dy; dragging.item.drag(dx, dy, false); }
    else if (!dragging && !anim && !walking()) { rig.yaw += dx * 0.0042 * (camera.fov / 62); rig.pitch = clamp(rig.pitch - dy * 0.0042 * (camera.fov / 62), -1.2, 1.1); clampLook(); }
  } else pointer.dirty = { x: e.clientX, y: e.clientY };
  updateTip();
});
el.addEventListener('pointerleave', () => { pointer.inside = false; updateTip(); });
const endPointer = (e) => {
  if (!down) return;
  const wasClick = down.moved < 7;
  if (dragging?.press) dragging.item.press(false);
  if (wasClick && down.it && down.it.click && !dragging?.press) down.it.click();
  if (wasClick && down.it) bump(down.it);
  dragging = null; down = null; hover(anim ? null : pick(e.clientX, e.clientY)); updateTip();
};
el.addEventListener('pointerup', endPointer); el.addEventListener('pointercancel', endPointer);
el.addEventListener('dblclick', (e) => {
  const it = pick(e.clientX, e.clientY); if (it && it.dblclick) { it.dblclick(); return; }
  if (!walking() || anim) return;
  // double-click anything (ground or airplane) to move there
  const r = el.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects([plane.group], true).find((h) => !h.object.material?.transparent);
  const p = hit ? hit.point : new THREE.Vector3(); if (!hit && !ray.ray.intersectPlane(ground, p)) return;
  const off = camera.position.clone().sub(orbit.target); if (off.length() > 6) off.setLength(6); if (!hit) p.y = 1.0;
  const pos = p.clone().add(off); pos.y = Math.max(0.5, pos.y); glideTo({ pos: solve(pos), target: p }, null, 1.0);
});
el.addEventListener('wheel', (e) => {
  e.preventDefault();
  if (seated()) { rig.fovTarget = clamp(rig.fovTarget + e.deltaY * 0.03, 26, 66); }
}, { passive: false });
function clampLook() { if (seated()) { rig.yaw = clamp(rig.yaw, -115 * deg, 115 * deg); rig.pitch = clamp(rig.pitch, -60 * deg, 38 * deg); } }
function bump(it) { if (it.noBump || it.drag) return; it.obj.userData.bump = 1; }

// ---------- walking ----------
const keys = new Set();
addEventListener('keydown', (e) => { if (e.target.closest && e.target.closest('button')) return; keys.add(e.key.toLowerCase()); if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase())) e.preventDefault(); });
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());
const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
// keep-out zones so you walk around the airplane, not through it
function solve(p) {
  const boxes = [[-8.25, 0.15, -0.72, 0.72], [-8.35, -6.75, -1.85, 1.85], [-0.55, 0.55, -1.08, 1.08]];
  if (door.angle > 8 * deg) boxes.push([-2.02, -1.7, -1.62, -0.55]);
  if (p.y > 2.3) { p.x = clamp(p.x, -45, 45); p.z = clamp(p.z, -45, 45); return p; }
  for (const [x0, x1, z0, z1] of boxes) if (p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1) {
    const opts = [[p.x - x0, () => (p.x = x0)], [x1 - p.x, () => (p.x = x1)], [p.z - z0, () => (p.z = z0)], [z1 - p.z, () => (p.z = z1)]].sort((a, b) => a[0] - b[0]); opts[0][1]();
  }
  for (const zc of [-1.265, 1.265]) { const dx = p.x + 3.0, dz = p.z - zc, d = Math.hypot(dx, dz); if (d < 0.5) { p.x = -3.0 + (dx / (d || 1)) * 0.5; p.z = zc + (dz / (d || 1)) * 0.5; } }
  p.x = clamp(p.x, -45, 45); p.z = clamp(p.z, -45, 45); return p;
}
function tryMove(v) { const p = rig.pos.clone().add(v); solve(p); rig.pos.copy(p); }
function stepWalk(dt) {
  if (!walking()) return 0;
  orbit.enabled = !glide;
  if (!glide) {
    const d = new THREE.Vector3(); camera.getWorldDirection(d); d.y = 0; d.normalize(); const rgt = new THREE.Vector3(-d.z, 0, d.x), mv = new THREE.Vector3();
    if (keys.has('w') || keys.has('arrowup')) mv.add(d); if (keys.has('s') || keys.has('arrowdown')) mv.sub(d);
    if (keys.has('d')) mv.add(rgt); if (keys.has('a')) mv.sub(rgt);
    if (mv.lengthSq()) { mv.normalize().multiplyScalar((keys.has('shift') ? 5 : 2.4) * dt); camera.position.add(mv); orbit.target.add(mv); }
    const turn = (keys.has('arrowleft') ? -1 : 0) + (keys.has('arrowright') ? 1 : 0);
    if (turn) { const off = camera.position.clone().sub(orbit.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), -turn * 1.4 * dt); camera.position.copy(orbit.target).add(off); }
    orbit.update();
  }
  if (camera.position.y < 0.35) camera.position.y = 0.35;
  solve(camera.position);
  orbit.target.y = clamp(orbit.target.y, 0.3, 3); orbit.target.x = clamp(orbit.target.x, -45, 45); orbit.target.z = clamp(orbit.target.z, -45, 45);
  return 0;
}

// ---------- hints ----------
function setHint(html) { ui.hint.innerHTML = html; ui.hint.hidden = !html; }
function afterWalkState() {
  ui.spots.hidden = rig.mode !== 'walk';
  if (rig.mode === 'walk') setHint(doorIsOpen() ? '<b>Click the pilot’s seat</b> to climb in.' : '<b>Click the door handle</b> to open the door. Drag to walk around the plane, scroll to get closer, or jump to a spot below.');
  else if (seated()) setHint('');
}
function showSeated() { setHint(''); ui.seatBar.hidden = false; toast('Drag to look around, scroll to lean in. Try the yoke, throttle, master switch and flap lever.', 5200); }
let toastT = 0; function toast(msg, ms = 3200) { ui.toast.textContent = msg; ui.toast.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (ui.toast.hidden = true), ms); }
function nudge() { plane.doorL.handle.userData.bump = 1.6; toast('Open the door first. The handle is on the back edge of the door, below the window.'); }
$('#replay').addEventListener('click', replayEntry); $('#out').addEventListener('click', startExit);
$('#ahead').addEventListener('click', () => { rig.lookTo = { yaw: 0, pitch: -14 * deg }; rig.fovTarget = 62; });
ui.slow.addEventListener('click', () => { slow = !slow; ui.slow.setAttribute('aria-pressed', slow); ui.slow.textContent = slow ? 'Normal speed' : 'Slow motion'; });
ui.sound.addEventListener('click', () => { sounds.setOn(!sounds.on); ui.sound.setAttribute('aria-pressed', !sounds.on); ui.sound.textContent = sounds.on ? 'Sound on' : 'Sound off'; });
$('#reset').addEventListener('click', () => { if (anim) return; if (seated()) { startExit(); return; } glideTo(SPOTS.door); });
document.querySelectorAll('#spots [data-spot]').forEach((b) => b.addEventListener('click', () => { if (walking()) glideTo(SPOTS[b.dataset.spot]); }));
function setLevel(i, manual) { level = i; pixelRatio = LEVELS[i].pr; renderer.setPixelRatio(pixelRatio); resize(); ui.quality.textContent = 'Quality: ' + LEVELS[i].name; if (manual) { levelLocked = true; try { localStorage.setItem('c172-quality', String(i)); } catch {} } }
ui.quality.addEventListener('click', () => setLevel((level + 1) % LEVELS.length, true));
const fsBtn = $('#fullscreen');
if (!document.documentElement.requestFullscreen) fsBtn.hidden = true;
fsBtn.addEventListener('click', async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch { toast('Full screen is not available here. Try opening the page in its own browser tab.'); } });
document.addEventListener('fullscreenchange', () => { fsBtn.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; });

// ---------- attention markers ----------
const ringTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 12; g.beginPath(); g.arc(64, 64, 48, 0, 7); g.stroke(); g.strokeStyle = '#C2257E'; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 48, 0, 7); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const marker = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTex, transparent: true, depthTest: false, opacity: 0 })); marker.renderOrder = 10; scene.add(marker);
function stepMarker(t) {
  let target = null;
  if (walking() && door.state === 'closed' && !seenHover.has('handle')) target = plane.doorL.handle;
  else if (walking() && door.state === 'open' && !seenHover.has('seat')) target = C.pilotSeat;
  const m = marker.material; m.opacity = lerp(m.opacity, target ? 0.85 : 0, 0.12);
  if (target) { const p = new THREE.Vector3(); target === C.pilotSeat ? p.set(-2.58, 1.06, -0.27) : target.getWorldPosition(p).add(new THREE.Vector3(-0.05, 0, 0)); marker.position.copy(p); const s = 0.09 + Math.sin(t * 3.2) * 0.012; marker.scale.set(s, s, s); }
}

// ---------- loop ----------
const clock = new THREE.Clock(); let frames = 0, ftAcc = 0, adaptT = 0;
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.1), t = clock.elapsedTime;
  stepDoor(dt); stepAnim(dt); stepGlide(dt); const bob = stepWalk(dt);
  // rudder pedals ease in and out
  S.rudder += (S.rudderT - S.rudder) * Math.min(1, dt * 6);
  if (rig.lookTo) { rig.yaw = lerp(rig.yaw, rig.lookTo.yaw, Math.min(1, dt * 4)); rig.pitch = lerp(rig.pitch, rig.lookTo.pitch, Math.min(1, dt * 4)); if (Math.abs(rig.yaw - rig.lookTo.yaw) < 0.002) rig.lookTo = null; }
  // settle into the seat: a soft dip as the cushion takes your weight
  let settle = 0; if (seated() && rig.settle !== undefined && rig.settle < 1) { rig.settle = Math.min(1, rig.settle + dt / 0.7); settle = -Math.sin(Math.PI * rig.settle) * 0.014 * (1 - rig.settle * 0.4); }
  if (Math.abs(camera.fov - rig.fovTarget) > 0.01) { camera.fov = lerp(camera.fov, rig.fovTarget, Math.min(1, dt * 8)); camera.updateProjectionMatrix(); }
  if (!walking()) { orbit.enabled = false; applyCamera(bob + settle); }
  applyState(plane, dt);
  sounds.motor(plane.flapsMoving);
  for (const it of items) { const o = it.obj; if (o.userData.bump > 0) { o.userData.bump = Math.max(0, o.userData.bump - dt * 6); const s = 1 + Math.sin(o.userData.bump * Math.PI) * 0.06; o.scale.setScalar(s); } }
  plane.beacon.material.emissiveIntensity = S.master ? (Math.sin(t * 6.3) > 0.8 ? 6 : 0.3) : 0.3;
  world.sock.rotation.y = 0.8 + Math.sin(t * 0.4) * 0.12;
  stepMarker(t);
  if (pointer.dirty && !down) { hover(anim ? null : pick(pointer.dirty.x, pointer.dirty.y)); pointer.dirty = null; }
  if (dragging || hovered) updateTip();
  composer.render();
  // adapt resolution on slow machines
  frames++; ftAcc += dt; adaptT += dt;
  if (adaptT > 3) { const avg = ftAcc / frames; if (!levelLocked && avg > 0.03 && level < 1 && clock.elapsedTime > 6) { setLevel(level + 1, false); toast('Switched to Standard quality to keep things smooth. Use the Quality button to change it.', 4200); } frames = 0; ftAcc = 0; adaptT = 0; }
}
resize(); afterWalkState(); ui.quality.textContent = 'Quality: ' + LEVELS[level].name;
renderer.compile(scene, camera);
requestAnimationFrame(() => { ui.loading.classList.add('done'); setTimeout(() => (ui.loading.hidden = true), 600); });
frame();

window.__c172 = { plane, rig, camera, orbit, glideTo, SPOTS, setLevel, door, toggleDoor, startEntry, startExit, replayEntry, ENTRY, items, setT: (t) => { if (anim) anim.t = t * anim.dur; }, get anim() { return anim; }, renderer };
