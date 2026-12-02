import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { OutlinePass } from 'three/examples/jsm/postprocessing/OutlinePass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { buildWorld } from './world.js';
import { buildPlane, applyState } from './plane.js';
import { Sounds } from './audio.js';
import { ease, clamp, lerp, deg, inCut } from './util.js';

const $ = (s) => document.querySelector(s);
const ui = { stage: $('#stage'), tip: $('#tip'), hint: $('#hint'), seatBar: $('#seatbar'), toast: $('#toast'), fade: $('#fade'), loading: $('#loading'), sound: $('#sound'), slow: $('#slow') };

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
let pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
renderer.setPixelRatio(pixelRatio);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.9;
renderer.outputColorSpace = THREE.SRGBColorSpace;
ui.stage.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, 1, 0.02, 6000); camera.rotation.order = 'YXZ';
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
  if (anim) return;
  if (!doorIsOpen()) { nudge('handle'); return; }
  hover(null); rig.mode = 'moving'; setHint('');
  const from = replay ? null : { pos: rig.pos.clone(), yaw: rig.yaw, pitch: rig.pitch };
  const path = makePath(ENTRY, from);
  const walk = path.lead ? path.curve.getLength() - makePath(ENTRY).length : 0;
  anim = { ...path, t: 0, dur: (walk / 1.15 + 4.4) * (slow ? 2 : 1), kind: 'enter', steps: [0.3], stepDone: false,
    onEnd: () => { rig.mode = 'seated'; rig.settle = 0; sounds.seat(); showSeated(); } };
}
function startExit() {
  if (anim) return; hover(null); rig.mode = 'moving'; ui.seatBar.hidden = true;
  const back = ENTRY.slice().reverse(); back[0] = { pos: rig.pos.clone(), yaw: rig.yaw, pitch: rig.pitch };
  const path = makePath(back);
  anim = { ...path, t: 0, dur: 3.4 * (slow ? 2 : 1), kind: 'exit', onEnd: () => { rig.mode = 'walk'; rig.pos.y = EYE; rig.yaw = 90 * deg; rig.fovTarget = 62; afterWalkState(); } };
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
  renderer.domElement.style.cursor = it ? (it.drag ? 'grab' : 'pointer') : rig.mode === 'walk' ? 'crosshair' : 'default';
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
    else if (!dragging && !anim) { rig.yaw += dx * 0.0042 * (camera.fov / 62); rig.pitch = clamp(rig.pitch - dy * 0.0042 * (camera.fov / 62), -1.2, 1.1); clampLook(); }
  } else pointer.dirty = { x: e.clientX, y: e.clientY };
  updateTip();
});
el.addEventListener('pointerleave', () => { pointer.inside = false; updateTip(); });
const endPointer = (e) => {
  if (!down) return;
  const wasClick = down.moved < 7;
  if (dragging?.press) dragging.item.press(false);
  if (wasClick && down.it && down.it.click && !dragging?.press) down.it.click();
  if (wasClick && !down.it && walking()) walkToPointer(e.clientX, e.clientY);
  if (wasClick && down.it) bump(down.it);
  dragging = null; down = null; hover(anim ? null : pick(e.clientX, e.clientY)); updateTip();
};
el.addEventListener('pointerup', endPointer); el.addEventListener('pointercancel', endPointer);
el.addEventListener('dblclick', (e) => { const it = pick(e.clientX, e.clientY); if (it && it.dblclick) it.dblclick(); });
el.addEventListener('wheel', (e) => {
  e.preventDefault();
  if (seated()) { rig.fovTarget = clamp(rig.fovTarget + e.deltaY * 0.03, 26, 66); }
  else if (walking()) { const f = fwd(); rig.walkTo = null; tryMove(f.multiplyScalar(-e.deltaY * 0.004)); }
}, { passive: false });
function clampLook() { if (seated()) { rig.yaw = clamp(rig.yaw, -115 * deg, 115 * deg); rig.pitch = clamp(rig.pitch, -60 * deg, 38 * deg); } }
function bump(it) { if (it.noBump || it.drag) return; it.obj.userData.bump = 1; }

// ---------- walking ----------
const keys = new Set();
addEventListener('keydown', (e) => { if (e.target.closest && e.target.closest('button')) return; keys.add(e.key.toLowerCase()); if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase())) e.preventDefault(); });
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());
const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
function walkToPointer(x, y) {
  const r = el.getBoundingClientRect(); ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
  const p = new THREE.Vector3(); if (!ray.ray.intersectPlane(ground, p)) return;
  if (p.distanceTo(rig.pos) > 40) return; rig.walkTo = new THREE.Vector3(p.x, EYE, p.z);
}
// keep-out zones so you walk around the airplane, not through it
function solve(p) {
  const boxes = [[-8.25, 0.15, -0.72, 0.72], [-8.35, -6.75, -1.85, 1.85], [-0.55, 0.55, -1.08, 1.08]];
  if (door.angle > 8 * deg) boxes.push([-2.02, -1.7, -1.62, -0.55]);
  for (const [x0, x1, z0, z1] of boxes) if (p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1) {
    const opts = [[p.x - x0, () => (p.x = x0)], [x1 - p.x, () => (p.x = x1)], [p.z - z0, () => (p.z = z0)], [z1 - p.z, () => (p.z = z1)]].sort((a, b) => a[0] - b[0]); opts[0][1]();
  }
  for (const zc of [-1.265, 1.265]) { const dx = p.x + 3.0, dz = p.z - zc, d = Math.hypot(dx, dz); if (d < 0.5) { p.x = -3.0 + (dx / (d || 1)) * 0.5; p.z = zc + (dz / (d || 1)) * 0.5; } }
  p.x = clamp(p.x, -45, 45); p.z = clamp(p.z, -45, 45); return p;
}
function tryMove(v) { const p = rig.pos.clone().add(v); solve(p); rig.pos.copy(p); }
let bobT = 0;
function stepWalk(dt) {
  if (!walking()) return 0;
  const f = fwd(), rgt = new THREE.Vector3(-f.z, 0, f.x), mv = new THREE.Vector3();
  if (keys.has('w') || keys.has('arrowup')) mv.add(f); if (keys.has('s') || keys.has('arrowdown')) mv.sub(f);
  if (keys.has('d')) mv.add(rgt); if (keys.has('a')) mv.sub(rgt);
  if (keys.has('arrowleft')) rig.yaw -= 1.6 * dt; if (keys.has('arrowright')) rig.yaw += 1.6 * dt;
  const speed = keys.has('shift') ? 3.2 : 1.4;
  if (mv.lengthSq() > 0) { rig.walkTo = null; mv.normalize().multiplyScalar(speed * dt); tryMove(mv); bobT += dt * 9; return Math.sin(bobT) * 0.012; }
  if (rig.walkTo) { const d = rig.walkTo.clone().sub(rig.pos); d.y = 0; const L = d.length(); if (L < 0.05) { rig.walkTo = null; return 0; } tryMove(d.normalize().multiplyScalar(Math.min(L, 1.4 * dt))); bobT += dt * 9; return Math.sin(bobT) * 0.01; }
  return 0;
}

// ---------- hints ----------
function setHint(html) { ui.hint.innerHTML = html; ui.hint.hidden = !html; }
function afterWalkState() {
  if (rig.mode === 'walk') setHint(doorIsOpen() ? '<b>Click the pilot’s seat</b> to climb in.' : '<b>Click the door handle</b> to open the door. Drag to look around, use W A S D or click the ground to walk.');
  else if (seated()) setHint('');
}
function showSeated() { setHint(''); ui.seatBar.hidden = false; toast('Drag to look around, scroll to lean in. Try the yoke, throttle, master switch and flap lever.', 5200); }
let toastT = 0; function toast(msg, ms = 3200) { ui.toast.textContent = msg; ui.toast.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (ui.toast.hidden = true), ms); }
function nudge() { plane.doorL.handle.userData.bump = 1.6; toast('Open the door first. The handle is on the back edge of the door, below the window.'); }
$('#replay').addEventListener('click', replayEntry); $('#out').addEventListener('click', startExit);
$('#ahead').addEventListener('click', () => { rig.lookTo = { yaw: 0, pitch: -14 * deg }; rig.fovTarget = 62; });
ui.slow.addEventListener('click', () => { slow = !slow; ui.slow.setAttribute('aria-pressed', slow); ui.slow.textContent = slow ? 'Normal speed' : 'Slow motion'; });
ui.sound.addEventListener('click', () => { sounds.setOn(!sounds.on); ui.sound.setAttribute('aria-pressed', !sounds.on); ui.sound.textContent = sounds.on ? 'Sound on' : 'Sound off'; });
$('#reset').addEventListener('click', () => { if (anim) return; if (seated()) { startExit(); return; } Object.assign(rig, { pos: START.pos.clone(), yaw: START.yaw, pitch: START.pitch, walkTo: null }); });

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
  stepDoor(dt); stepAnim(dt); const bob = stepWalk(dt);
  // rudder pedals ease in and out
  S.rudder += (S.rudderT - S.rudder) * Math.min(1, dt * 6);
  if (rig.lookTo) { rig.yaw = lerp(rig.yaw, rig.lookTo.yaw, Math.min(1, dt * 4)); rig.pitch = lerp(rig.pitch, rig.lookTo.pitch, Math.min(1, dt * 4)); if (Math.abs(rig.yaw - rig.lookTo.yaw) < 0.002) rig.lookTo = null; }
  // settle into the seat: a soft dip as the cushion takes your weight
  let settle = 0; if (seated() && rig.settle !== undefined && rig.settle < 1) { rig.settle = Math.min(1, rig.settle + dt / 0.7); settle = -Math.sin(Math.PI * rig.settle) * 0.014 * (1 - rig.settle * 0.4); }
  if (Math.abs(camera.fov - rig.fovTarget) > 0.01) { camera.fov = lerp(camera.fov, rig.fovTarget, Math.min(1, dt * 8)); camera.updateProjectionMatrix(); }
  applyCamera(bob + settle);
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
  if (adaptT > 2.5) { const avg = ftAcc / frames; if (avg > 0.028 && pixelRatio > 1) { pixelRatio = Math.max(1, pixelRatio - 0.35); renderer.setPixelRatio(pixelRatio); resize(); } frames = 0; ftAcc = 0; adaptT = 0; }
}
resize(); applyCamera(); afterWalkState();
renderer.compile(scene, camera);
requestAnimationFrame(() => { ui.loading.classList.add('done'); setTimeout(() => (ui.loading.hidden = true), 600); });
frame();

window.__c172 = { plane, rig, camera, door, toggleDoor, startEntry, startExit, replayEntry, ENTRY, items, setT: (t) => { if (anim) anim.t = t * anim.dur; }, get anim() { return anim; }, renderer };
