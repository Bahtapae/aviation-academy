import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { OutlinePass } from 'three/examples/jsm/postprocessing/OutlinePass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { buildWorld } from './world.js';
import { buildPlane, applyState } from './plane.js';
import { Sounds } from './audio.js';
import { Sim } from './sim/core.js';
import { controls as ctlSys, electrical, engine, aero } from './sim/systems.js';
import { makeCollider } from './collide.js';
import { ease, clamp, lerp, deg, inCut } from './util.js';
import { initAviationary } from './aviationary.js';

const $ = (s) => document.querySelector(s);
const ui = { card: $('#card'), parts: $('#parts'), cowlBtn: $('#cowlbtn'), partsBtn: $('#partsbtn'), stage: $('#stage'), tip: $('#tip'), hint: $('#hint'), seatBar: $('#seatbar'), spots: $('#spots'), quality: $('#quality'), toast: $('#toast'), loading: $('#loading'), sound: $('#sound'), slow: $('#slow'), getin: $('#getin'), getin2: $('#getin2') };
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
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
const el = renderer.domElement; el.tabIndex = 0;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, 1, 0.02, 6000); camera.rotation.order = 'YXZ';
// A page that embeds the walkaround (the guided flight) sets window.__WALK_HOST before this script runs. It can supply
// its own surroundings, add render passes, hear when the student is seated, and drive the airplane's state.
// Without a host, nothing below changes.
const HOST = window.__WALK_HOST || null;
const world = HOST?.world ? HOST.world(scene, renderer) : buildWorld(scene, renderer);
const plane = buildPlane(scene.environment); scene.add(plane.group);
const sounds = new Sounds();

// ---------- simulation ----------
const S = plane.state; S.rudderT = 0;
const sim = new Sim(S).add(ctlSys).add(electrical).add(engine).add(aero);
sim.defineMode({ id: 'explore', systems: ['controls', 'electrical'] });
// Planned modes. They switch on the engine and aerodynamics systems; their lesson UI comes later.
sim.defineMode({ id: 'engine-test', systems: ['controls', 'electrical', 'engine'], enter: (s) => { s.engine.running = true; } , exit: (s) => { s.engine.running = false; } });
sim.defineMode({ id: 'aerodynamics', systems: ['controls', 'electrical', 'aero'] });
sim.setMode('explore');

const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(2, 2, { samples: 4, type: THREE.HalfFloatType }));
const renderPass = new RenderPass(scene, camera); HOST?.passes?.(composer, renderPass); composer.addPass(renderPass);
const outline = new OutlinePass(new THREE.Vector2(2, 2), scene, camera);
Object.assign(outline, { edgeStrength: 5, edgeGlow: 0.6, edgeThickness: 1.6, pulsePeriod: 0 }); outline.visibleEdgeColor.set('#FFB21E'); outline.hiddenEdgeColor.set('#000000');
composer.addPass(outline); composer.addPass(new OutputPass());
function resize() { const w = ui.stage.clientWidth, h = ui.stage.clientHeight; renderer.setSize(w, h, false); composer.setPixelRatio(pixelRatio); composer.setSize(w, h); outline.setSize(w * pixelRatio, h * pixelRatio); camera.aspect = w / h; camera.updateProjectionMatrix(); }
new ResizeObserver(resize).observe(ui.stage);

// ---------- door ----------
const OPEN = 78 * deg;
const door = { angle: 0, vel: 0, state: 'closed', t: 0, handle: 0, latch: 0 };
const doorIsOpen = () => door.state === 'open' || door.state === 'opening';
const col = makeCollider(door);

// ---------- camera rig: one pose that every mode moves smoothly ----------
// yaw is measured from the nose direction (+x) toward the right wing (+z); pitch is up/down. Roll is always zero, so the horizon stays level.
const rig = { pos: V(-3.6, 1.65, -1.6), yaw: 0, pitch: 0, yawT: 0, pitchT: 0, vel: V(0, 0, 0), mode: 'explore', fovTarget: 62 };
const aim = (from, to) => { const d = to.clone().sub(from); return { yaw: Math.atan2(d.z, d.x), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) }; };
const pose = (pos, look) => ({ pos: pos.clone(), ...(look.isVector3 ? aim(pos, look) : look) });
Object.assign(rig, aim(rig.pos, V(-2.35, 1.45, -0.56))); rig.yawT = rig.yaw; rig.pitchT = rig.pitch;
function applyCamera(dy = 0) { camera.position.copy(rig.pos); camera.position.y += dy; camera.rotation.set(rig.pitch, -rig.yaw - Math.PI / 2, 0); }
const lookDir = () => V(Math.cos(rig.pitch) * Math.cos(rig.yaw), Math.sin(rig.pitch), Math.cos(rig.pitch) * Math.sin(rig.yaw));
const exploring = () => rig.mode === 'explore', seated = () => rig.mode === 'seated';

// Camera paths: a smooth curve through key poses, travelled at a speed set per stretch, easing in and out at the ends.
let move = null, slow = false;
function playPath(keys, { onEnd, kind = 'move' } = {}) {
  const pts = keys.slice();
  for (let i = 1; i < pts.length; i++) { let y = pts[i].yaw; while (y - pts[i - 1].yaw > Math.PI) y -= Math.PI * 2; while (y - pts[i - 1].yaw < -Math.PI) y += Math.PI * 2; pts[i] = { ...pts[i], yaw: y }; }
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => p.pos.clone()), false, 'centripetal');
  const ori = new THREE.CatmullRomCurve3(pts.map((p) => V(p.yaw, p.pitch, 0)), false, 'centripetal');
  const L = Math.max(curve.getLength(), 1e-4), N = 400, table = [0]; let tt = 0;
  for (let i = 1; i <= N; i++) {
    const u = i / N, t = curve.getUtoTmapping(u), f = t * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(f)), w = ease.inOutSine(f - k);
    let v = lerp(pts[k].speed ?? 1.2, pts[k + 1].speed ?? pts[k].speed ?? 1.2, w) * (slow ? 0.5 : 1);
    const sArc = u * L, rs = Math.min(0.55, L * 0.25), re = Math.min(0.3, L * 0.18); v *= (0.28 + 0.72 * ease.inOutSine(clamp(sArc / rs, 0, 1))) * (0.42 + 0.58 * ease.out(clamp((L - sArc) / re, 0, 1)));
    // ...but never so slow that a short move drags, nor so fast that the turn outruns the eye
    const turn = Math.abs(ori.getPoint(t).x - ori.getPoint(curve.getUtoTmapping((i - 1) / N)).x);
    tt += (L / N) / Math.max(0.05, v) + turn * 0.22 * (slow ? 2 : 1); table.push(tt);
  }
  // even a pure turn on the spot needs some time
  move = { curve, ori, table, T: tt, t: 0, onEnd, kind, pts };
  rig.mode = 'moving'; rig.vel.set(0, 0, 0); hover(null);
}
function stepMove(dt) {
  if (!move) return;
  move.t = Math.min(move.T, move.t + dt);
  const tb = move.table; let i = 1; while (i < tb.length - 1 && tb[i] < move.t) i++;
  const u = clamp((i - 1 + (move.t - tb[i - 1]) / Math.max(1e-6, tb[i] - tb[i - 1])) / (tb.length - 1), 0, 1);
  const p = move.curve.getPointAt(u), o = move.ori.getPoint(move.curve.getUtoTmapping(u));
  const sp = dt > 0 ? p.distanceTo(rig.pos) / dt : 0; rig.kick = lerp(rig.kick || 0, clamp((sp - 1.2) * 1.6, 0, 8), Math.min(1, dt * 6));
  rig.pos.copy(p); rig.yaw = o.x; rig.pitch = o.y; rig.yawT = rig.yaw; rig.pitchT = rig.pitch;
  if (move.kind === 'enter' && !move.stepped && p.y > 1.76 && p.z > -1.05) { move.stepped = true; sounds.step(); }
  if (move.t >= move.T) { const m = move; move = null; rig.land = 0; m.onEnd && m.onEnd(); }
}
// a route from where the camera is to a target pose, going around the airplane when needed, always looking at `look`
function routeTo(target, look, speed = 2.4) {
  const start = { pos: rig.pos.clone(), yaw: rig.yaw, pitch: rig.pitch, speed };
  const via = (avi ? avi.route : col.route)(rig.pos, target.pos).map((p) => ({ ...pose(p, look), speed }));
  return [start, ...via, { ...target, speed }];
}
function toExplore() { rig.mode = 'explore'; rig.vel.set(0, 0, 0); rig.fovTarget = 62; refreshUI(); }

// ---------- the climb in ----------
// Reference: C172S left door, forward hinged; the step is on the left main gear leg. Seated design eye: about 0.8 m above the cushion,
// centred on the left seat. Every key pose was checked against the door frame, roof lining and seat (see clearance check below).
const COCKPIT = V(-2.25, 1.3, -0.2);
const DOOR_OUT = pose(V(-2.58, 1.65, -1.3), COCKPIT);
const SEAT = { pos: V(-2.72, 1.8, -0.27), yaw: 0, pitch: -14 * deg };
const IN_KEYS = [
  { ...pose(V(-2.57, 1.87, -0.93), V(-2.3, 1.28, -0.22)), speed: 0.75 }, // step up onto the gear-leg step, rising over the sill
  { pos: V(-2.62, 1.8, -0.6), yaw: 50 * deg, pitch: -12 * deg, speed: 0.6 }, // through the doorway, head below the frame
  { pos: V(-2.69, 1.82, -0.39), yaw: 18 * deg, pitch: -11 * deg, speed: 0.5 }, // turning toward the panel over the seat
  { ...SEAT, speed: 0.4 }, // settle down to seated eye height
];
function getIn() {
  if (move || !exploring()) return;
  if (!doorIsOpen()) { nudge(); return; }
  ui.spots.hidden = true; setHint(''); ui.getin.hidden = true;
  const near = rig.pos.distanceTo(DOOR_OUT.pos) < 0.25;
  const keys = near ? [{ pos: rig.pos.clone(), yaw: rig.yaw, pitch: rig.pitch, speed: 0.55 }] : routeTo({ ...DOOR_OUT }, COCKPIT, 2.2);
  keys[keys.length - 1].speed = 0.55;
  playPath([...keys, ...IN_KEYS], { kind: 'enter', onEnd: () => { rig.mode = 'seated'; rig.settle = 0; sounds.seat(); refreshUI(); if (HOST?.onSeated) HOST.onSeated(); else toast('You are in the left seat at pilot eye height. Drag to look around, scroll to lean in.', 4800); } });
}
function getOut(then) {
  if (move || !seated()) return;
  ui.seatBar.hidden = true;
  const back = [{ pos: rig.pos.clone(), yaw: rig.yaw, pitch: rig.pitch, speed: 0.45 }, { ...IN_KEYS[2], speed: 0.55, yaw: 30 * deg }, { ...IN_KEYS[1], yaw: 80 * deg, pitch: -8 * deg, speed: 0.65 }, { ...IN_KEYS[0], yaw: 100 * deg, pitch: -14 * deg, speed: 0.8 }, { ...pose(V(-2.62, 1.65, -1.42), V(-2.45, 1.4, -0.3)), speed: 1.0 }, { ...pose(V(-2.95, 1.65, -1.85), COCKPIT), speed: 0.9 }];
  playPath(back, { kind: 'exit', onEnd: () => { camera.fov = 62; camera.updateProjectionMatrix(); if (then) then(); else toExplore(); } });
}
function replay() { getOut(() => { toExplore(); setTimeout(getIn, 250); }); }

// ---------- door ----------
function toggleDoor() {
  if (door.state === 'closed') {
    door.state = 'opening'; door.t = 0; sounds.latch();
    // ease a little toward the doorway so the seat comes into view, then leave you standing outside
    if (exploring()) setTimeout(() => {
      if (!exploring() || keys.size) return;
      const view = V(-3.0, 1.65, -1.72), d = rig.pos.distanceTo(view);
      if (d < 0.15) return;
      const to = rig.pos.clone().lerp(view, Math.min(1, Math.min(d * 0.45, 1.6) / d)); to.y = clamp(to.y, 1.2, 3); col.resolve(to, 0.12);
      playPath(routeTo(pose(to, V(-2.58, 1.12, -0.27)), V(-2.58, 1.12, -0.27), 1.3), { onEnd: toExplore });
    }, 280);
  } else if (door.state === 'open') { door.state = 'closing'; door.t = 0; door.vel = -0.4; }
}
function stepDoor(dt) {
  const d = plane.doorL;
  if (door.state === 'opening') {
    door.t += dt;
    door.handle = ease.out(clamp(door.t / 0.12, 0, 1)) * (door.t < 0.55 ? 1 : 1 - ease.inOut(clamp((door.t - 0.55) / 0.3, 0, 1)));
    door.latch = clamp((door.t - 0.03) / 0.08, 0, 1) * (door.t < 0.6 ? 1 : 1 - clamp((door.t - 0.6) / 0.2, 0, 1));
    if (door.t > 0.14) {
      const target = door.t < 0.26 ? 3 * deg : OPEN, k = door.t < 0.26 ? 260 : 15, c = door.t < 0.26 ? 26 : 5.6;
      door.vel += (k * (target - door.angle) - c * door.vel) * dt; door.angle += door.vel * dt;
      if (door.angle > OPEN + 2.5 * deg) { door.angle = OPEN + 2.5 * deg; door.vel *= -0.25; if (!door.stopped) { door.stopped = true; sounds.thunk(0.55); } }
      if (door.t > 0.2 && !door.creak) { door.creak = true; sounds.hinge(); }
    }
    if (door.t > 1.9 && Math.abs(door.vel) < 0.02) { door.state = 'open'; door.stopped = false; door.creak = false; refreshUI(); }
  } else if (door.state === 'closing') {
    door.t += dt; door.vel -= 3.2 * dt; door.angle += door.vel * dt;
    if (door.angle <= 0) { door.angle = 0; door.vel = 0; door.state = 'closed'; sounds.close(); refreshUI(); }
  }
  d.pivot.rotation.y = d.side * door.angle;
  d.handle.rotation.z = door.handle * 58 * deg; d.handle.position.z = d.handle.userData.z0 + d.side * door.handle * 0.006;
  d.latch.position.x = d.latch.userData.home.x + door.latch * 0.016;
  d.innerHandle.rotation.z = -door.handle * 40 * deg;
}
plane.doorL.handle.userData.z0 = plane.doorL.handle.position.z;

// ---------- cowling, oil door and dipstick ----------
const COWL_C = V(-0.85, 1.35, 0), cowlPivot = new THREE.Group(); cowlPivot.position.copy(COWL_C); plane.group.add(cowlPivot); cowlPivot.attach(plane.cowl.group);
const COWL_OFF = { pos: V(-0.3, 0.24, 2.5), rot: -0.55 };
const cowl = { state: 'on', t: 0 }; const oil = { angle: 0, target: 0 }, dip = { out: 0, target: 0 };
const DIP_AXIS = V(0.06, 0.16, 0.03).normalize(), DIP_HOME = plane.engine.dipstick.position.clone();
// Timeline (seconds): fasteners turn one by one, the front tips up, the cowling lifts clear, then it is carried aside and set down.
const FAST = plane.cowl.fasteners, T_FAST = 0.07, T_F = FAST.length * T_FAST + 0.15, T_TIP = T_F + 0.45, T_LIFT = T_TIP + 0.5, T_END = T_LIFT + 1.5;
function toggleCowl() {
  if (cowl.state === 'on') { cowl.state = 'removing'; cowl.t = 0; oil.target = 0; dip.target = 0; cowl.ticked = 0; refreshUI(); }
  else if (cowl.state === 'off') { cowl.state = 'replacing'; cowl.t = 0; dip.target = 0; cowl.ticked = 0; refreshUI(); }
}
function openCowl() { if (cowl.state === 'on') { toggleCowl(); setTimeout(() => { if (exploring()) goTo(SPOTS.engine); }, (T_LIFT + 0.3) * 1000); } else if (cowl.state === 'off') toggleCowl(); }
function stepCowl(dt) {
  const L = COWL_OFF, P0 = COWL_C;
  if (cowl.state === 'removing' || cowl.state === 'replacing') {
    cowl.t += dt;
    // removing plays the timeline forward; replacing plays it backward
    const tl = cowl.state === 'removing' ? cowl.t : T_END - cowl.t;
    FAST.forEach((f, i) => { const k = clamp((tl - i * T_FAST) / T_FAST, 0, 1); f.rotation.z = ease.out(k) * Math.PI / 2; });
    const ticks = cowl.state === 'removing' ? Math.min(FAST.length, Math.floor(tl / T_FAST + 0.5)) : Math.min(FAST.length, Math.floor((T_F - 0.15 - Math.min(tl, T_F - 0.15)) / T_FAST));
    while (cowl.ticked < ticks) { cowl.ticked++; sounds.detent(); }
    const tip = ease.inOut(clamp((tl - T_F) / (T_TIP - T_F), 0, 1)), lift = ease.inOut(clamp((tl - T_TIP) / (T_LIFT - T_TIP), 0, 1)), carry = ease.inOut(clamp((tl - T_LIFT) / (T_END - T_LIFT), 0, 1));
    const settle = carry > 0.9 ? Math.sin((carry - 0.9) / 0.1 * Math.PI) * 0.01 : 0;
    cowlPivot.position.set(lerp(P0.x, L.pos.x, carry), lerp(P0.y + tip * 0.05 + lift * 0.28, L.pos.y, carry) + Math.sin(Math.PI * carry) * 0.3 - settle, lerp(P0.z, L.pos.z, carry));
    cowlPivot.rotation.set(0, L.rot * carry, (tip * 5 - carry * 5) * deg);
    door.cowlOff = tl > T_TIP;
    if (cowl.t >= T_END) { sounds.thunk(cowl.state === 'removing' ? 0.45 : 0.6); cowl.state = cowl.state === 'removing' ? 'off' : 'on'; refreshUI(); }
  }
  oil.angle += (oil.target - oil.angle) * Math.min(1, dt * 7); plane.cowl.oilDoor.rotation.x = -oil.angle;
  dip.out += (dip.target - dip.out) * Math.min(1, dt * 5); plane.engine.dipstick.position.copy(DIP_HOME).addScaledVector(DIP_AXIS, dip.out * 0.27);
}
const engineOpen = () => cowl.state === 'off' || oil.target > 0;

// ---------- the study card ----------
let studied = null;
const SHOW_FACTS = false; // the descriptions stay in the code for the lessons later
function study(part) {
  studied = part; if (!part || !SHOW_FACTS) { ui.card.hidden = true; return; }
  ui.card.hidden = false; ui.card.querySelector('h2').textContent = part.name; ui.card.querySelector('.what').textContent = part.what;
  const ck = ui.card.querySelector('.check'); ck.hidden = !part.check; ck.querySelector('span').textContent = part.check || '';
}
// fly to a viewpoint that can actually see the part
function focusPart(part) {
  if (!exploring() || move) return;
  const box = new THREE.Box3().setFromObject(part.obj), c = box.getCenter(V(0, 0, 0)), size = box.getSize(V(0, 0, 0)).length();
  const dist = clamp(size * 1.4, 0.55, 1.6), dirs = [V(0.25, 0.75, -0.6), V(0.25, 0.75, 0.6), V(0.1, 0.25, -1), V(0.1, 0.25, 1), V(0.9, 0.35, -0.3), V(-0.2, -0.45, -1), V(-0.2, -0.45, 1), V(0, 1, 0)];
  let best = null;
  for (const d of dirs) {
    const pos = c.clone().addScaledVector(d.normalize(), dist); if (pos.y < 0.3) continue; const p2 = pos.clone(); col.resolve(p2, 0.1);
    ray.set(p2, c.clone().sub(p2).normalize()); ray.far = p2.distanceTo(c) + 0.2;
    const h = ray.intersectObjects([plane.group], true).find(solidHit); ray.far = Infinity;
    let o = h && h.object; while (o && o !== part.obj) o = o.parent;
    if (o === part.obj || (h && h.object.isInstancedMesh && part.id.startsWith('cyl'))) { best = p2; break; }
    if (!best) best = p2;
  }
  playPath(routeTo(pose(best, c), c, 3), { onEnd: toExplore }); study(part);
}

// ---------- interactive parts ----------
const C = plane.controls, G = plane.gauges;
const pct = (v) => Math.round(v * 100) + '%';
const items = [
  { id: 'handle', obj: plane.doorL.handle, name: 'Door handle', when: exploring, click: toggleDoor, info: () => (doorIsOpen() ? 'Click to close' : 'Click to open') },
  { id: 'cowling', obj: plane.cowl.group, name: 'Upper cowling', when: () => exploring() && cowl.state === 'on', noBump: true, click: () => openCowl(), info: () => 'Click to take it off' },
  { id: 'oildoor', obj: plane.cowl.oilDoor, name: 'Oil access door', when: exploring, click: () => { oil.target = oil.target ? 0 : 105 * deg; sounds.detent(); if (!oil.target) dip.target = 0; refreshUI(); }, info: () => (oil.target ? 'Click to close' : 'Click to open and check the oil') },
  { id: 'dip', obj: plane.engine.dipstick, name: 'Dipstick', when: () => exploring() && engineOpen(), click: () => { dip.target = dip.target ? 0 : 1; sounds.detent(); }, info: () => (dip.target ? 'Click to put it back' : 'Click to pull it and read the level') },
  ...C.vents.map((vt, i) => ({ id: 'vent' + i, obj: vt.group, name: 'Air vent', when: seated, noBump: true, click: () => { vt.nozzle.userData.out = vt.nozzle.userData.out ? 0 : 1; sounds.detent(); }, info: () => (vt.nozzle.userData.out ? 'Click to push it closed' : 'Click to pull it open') })),
  { id: 'inner', obj: plane.doorL.innerHandle, name: 'Door handle', when: seated, click: toggleDoor, info: () => (doorIsOpen() ? 'Click to close the door' : 'Click to open the door') },
  { id: 'yoke', obj: C.yokes[0].wheel, name: 'Control wheel', when: seated, drag: yokeDrag, info: () => `Pitch ${S.yoke[0] > 0.02 ? 'nose up' : S.yoke[0] < -0.02 ? 'nose down' : 'neutral'}, roll ${S.yoke[1] > 0.02 ? 'right' : S.yoke[1] < -0.02 ? 'left' : 'level'}`, dblclick: () => { S.yoke = [0, 0]; } },
  { id: 'yoke2', obj: C.yokes[1].wheel, name: 'Control wheel (right seat)', when: seated, drag: yokeDrag, info: () => 'Linked to yours' },
  { id: 'throttle', obj: C.throttle, name: 'Throttle', when: seated, drag: (dx, dy) => { S.throttle = clamp(S.throttle - dy * 0.004, 0, 1); }, info: () => (S.throttle < 0.03 ? 'Idle' : S.throttle > 0.97 ? 'Full power' : pct(S.throttle)) },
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
// every engine part is clickable once you can see it
for (const part of plane.engine.parts) if (part.id !== 'dipstick') items.push({ id: 'p-' + part.id, obj: part.obj, name: part.name, noBump: true, when: () => exploring() && cowl.state === 'off', click: () => focusPart(part), info: () => 'Click to look closer' });
items.push({ id: 'p-dipstick-filler', obj: plane.engine.oilFiller.children[0], name: 'Oil filler neck', noBump: true, when: () => exploring() && engineOpen(), click: () => focusPart(plane.engine.parts.find((p) => p.id === 'dipstick')), info: () => 'Click to look closer' });
function prepItem(it) { it.obj.traverse((o) => { o.userData.item = it; if (o.isMesh && o.material && o.material.emissive && !o.userData.glowable) { const m0 = o.material, m = m0.clone(); m.onBeforeCompile = m0.onBeforeCompile; m.customProgramCacheKey = m0.customProgramCacheKey; m.userData = m0.userData; o.material = m; o.userData.glowable = true; o.userData.baseEmissive = m.emissive.clone(); } }); }
for (const it of items) prepItem(it);
function glow(it, on) { if (!it) return; it.obj.traverse((o) => { if (o.userData.glowable) { if (on) o.material.emissive.set('#5A3A00'); else o.material.emissive.copy(o.userData.baseEmissive); } }); }
const flapName = (v) => (v === 30 ? 'FULL' : v + '°');
function flapNote() {}
let dragStartFlap = 0, dragAccumY = 0;
function flapDrag(dx, dy, st) { if (st) { dragStartFlap = S.flapsSet; return; } const nv = clamp(Math.round((dragStartFlap + dragAccumY * 0.25) / 10) * 10, 0, 30); if (nv !== S.flapsSet) { S.flapsSet = nv; sounds.detent(); flapNote(); } }
function yokeDrag(dx, dy) { S.yoke[0] = clamp(S.yoke[0] - dy * 0.0055, -1, 1); S.yoke[1] = clamp(S.yoke[1] + dx * 0.005, -1, 1); }

// ---------- picking ----------
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), extraBlockers = []; ray.layers.enable(1);
let hovered = null, pointer = { x: 0, y: 0, inside: false };
const solidHit = (h) => h.object.material && !h.object.material.transparent && h.object.visible && !(h.object.material.userData.shapes && inCut(h.object.material.userData.shapes, h.object.worldToLocal(h.point.clone()), h.object.material.userData.clipJS));
function pick(x, y) {
  const r = el.getBoundingClientRect(); ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  return pickItem() || (avi ? avi.partAt(ray) : null);
}
function pickItem() {
  const active = items.filter((i) => i.when()); if (!active.length) return null;
  const hits = ray.intersectObjects(active.map((i) => i.obj), true).filter((h) => h.object.visible && h.object.userData.item && h.object.userData.item.when());
  if (!hits.length || hits[0].distance > (seated() ? 1.4 : 12)) return null;
  const blockers = ray.intersectObjects([plane.group, ...extraBlockers], true).filter(solidHit);
  if (blockers.length && blockers[0].distance < hits[0].distance - 0.01 && !blockers[0].object.userData.item) return null;
  return hits[0].object.userData.item;
}
const seenHover = new Set();
function hover(it) {
  if (hovered === it) return; glow(hovered, false); hovered = it; glow(it, true);
  outline.selectedObjects = it ? [it.obj] : []; outline.edgeStrength = it && it.soft ? (it.passive ? 2 : 3) : 5;
  el.style.cursor = it && !it.passive ? (it.drag ? 'grab' : 'pointer') : 'default';
  if (it) seenHover.add(it.id); updateTip();
}
function updateTip() {
  const it = dragging?.item || hovered;
  if (!it || !pointer.inside) { ui.tip.hidden = true; return; }
  ui.tip.hidden = false; ui.tip.classList.toggle('wide', !!it.passive); ui.tip.querySelector('b').textContent = it.name; ui.tip.querySelector('span').textContent = it.info ? it.info() : '';
  ui.tip.style.transform = `translate(${pointer.x + 16}px, ${pointer.y + 14}px)`;
}

// ---------- pointer: drag to look, drag a control to move it, click to use ----------
let down = null, dragging = null;
el.addEventListener('pointerdown', (e) => {
  sounds.ensure(); el.focus({ preventScroll: true }); el.setPointerCapture(e.pointerId);
  const it = move ? null : pick(e.clientX, e.clientY);
  down = { lx: e.clientX, ly: e.clientY, it, moved: 0 };
  if (it && it.drag) { dragging = { item: it }; dragAccumY = 0; it.drag(0, 0, true); el.style.cursor = 'grabbing'; }
  if (it && it.press) { it.press(true); dragging = { item: it, press: true }; }
});
el.addEventListener('pointermove', (e) => {
  const r = el.getBoundingClientRect(); pointer = { x: e.clientX - r.left, y: e.clientY - r.top, inside: true };
  if (down) {
    const dx = e.clientX - down.lx, dy = e.clientY - down.ly; down.lx = e.clientX; down.ly = e.clientY; down.moved += Math.abs(dx) + Math.abs(dy);
    if (dragging && !dragging.press) { dragAccumY += dy; dragging.item.drag(dx, dy, false); }
    else if (!dragging && (exploring() || seated())) {
      const k = 0.0034 * (camera.fov / 62);
      rig.yawT += dx * k; rig.pitchT = clamp(rig.pitchT - dy * k, -1.45, 1.45);
      if (seated()) { rig.yawT = clamp(rig.yawT, -115 * deg, 115 * deg); rig.pitchT = clamp(rig.pitchT, -60 * deg, 38 * deg); }
    } else if (!dragging && rig.mode === 'inspect') avi.orbit(dx, dy);
  } else pointer.dirty = { x: e.clientX, y: e.clientY };
  updateTip();
});
el.addEventListener('pointerleave', () => { pointer.inside = false; updateTip(); });
const endPointer = (e) => {
  if (!down) return;
  const wasClick = down.moved < 7;
  if (dragging?.press) dragging.item.press(false);
  if (wasClick && down.it && down.it.click && !dragging?.press) { down.it.click(); if (!down.it.drag && !down.it.np) down.it.obj.userData.bump = 1; }
  dragging = null; down = null; pointer.dirty = { x: e.clientX, y: e.clientY };
};
el.addEventListener('pointerup', endPointer); el.addEventListener('pointercancel', endPointer);
el.addEventListener('dblclick', (e) => { const it = pick(e.clientX, e.clientY); if (it && it.dblclick) it.dblclick(); });
el.addEventListener('wheel', (e) => {
  e.preventDefault();
  if (seated()) rig.fovTarget = clamp(rig.fovTarget + e.deltaY * 0.03, 26, 66);
  else if (exploring()) rig.vel.addScaledVector(lookDir(), clamp(-e.deltaY * 0.006, -1.5, 1.5));
  else if (rig.mode === 'inspect') avi.zoom(e.deltaY);
}, { passive: false });

// ---------- free flight ----------
const keys = new Set();
const keyName = (e) => (e.code === 'Space' ? 'space' : e.key === 'Control' ? 'control' : e.key === 'Shift' ? 'shift' : e.key.toLowerCase());
addEventListener('keydown', (e) => {
  if (e.target.closest && (e.target.closest('button') && (e.code === 'Space' || e.key === 'Enter'))) return;
  const k = keyName(e); keys.add(k);
  if (['space', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k) || (k === 'control' && exploring())) e.preventDefault();
});
addEventListener('keyup', (e) => { keys.delete(keyName(e)); if (e.key === 'Control') keys.delete('control'); });
addEventListener('blur', () => keys.clear());
function stepFly(dt) {
  if (!exploring()) return;
  const f = lookDir(), flat = V(Math.cos(rig.yaw), 0, Math.sin(rig.yaw)), rgt = V(-flat.z, 0, flat.x), input = V(0, 0, 0);
  if (keys.has('w') || keys.has('arrowup')) input.add(f); if (keys.has('s') || keys.has('arrowdown')) input.sub(f);
  if (keys.has('d')) input.add(rgt); if (keys.has('a')) input.sub(rgt);
  if (keys.has('space') || keys.has('e')) input.y += 1; if (keys.has('control') || keys.has('c') || keys.has('q')) input.y -= 1;
  if (keys.has('arrowleft')) rig.yawT -= 1.5 * dt; if (keys.has('arrowright')) rig.yawT += 1.5 * dt;
  const max = keys.has('shift') ? 7 : 2.6, has = input.lengthSq() > 0;
  const target = has ? input.normalize().multiplyScalar(max) : V(0, 0, 0);
  // gentle acceleration, firmer braking, so you can stop right where you want
  rig.vel.lerp(target, 1 - Math.exp(-dt * (has ? 3.2 : 5.5)));
  if (!has && rig.vel.lengthSq() < 1e-5) rig.vel.set(0, 0, 0);
  const before = rig.pos.clone(); rig.pos.addScaledVector(rig.vel, dt);
  if (col.resolve(rig.pos, 0.08) | (avi ? avi.resolve(rig.pos, 0.08) : 0)) { const pushed = rig.pos.clone().sub(before).sub(rig.vel.clone().multiplyScalar(dt)); if (pushed.lengthSq() > 0) { const n = pushed.normalize(), vn = rig.vel.dot(n); if (vn < 0) rig.vel.addScaledVector(n, -vn); } }
}

// ---------- UI ----------
function setHint(html) { ui.hint.innerHTML = html; ui.hint.hidden = !html; }
function refreshUI() {
  ui.spots.hidden = !exploring(); ui.seatBar.hidden = !seated();
  ui.getin2.hidden = !(exploring() && door.state === 'open');
  ui.cowlBtn.textContent = cowl.state === 'off' ? 'Put the cowling back' : cowl.state === 'on' ? 'Take the cowling off' : 'Working…'; ui.cowlBtn.disabled = cowl.state !== 'on' && cowl.state !== 'off'; ui.partsBtn.hidden = cowl.state !== 'off';
  if (cowl.state !== 'off') ui.parts.hidden = true;
  if (exploring()) setHint(door.state === 'open' ? 'The door is open. <b>Click Get in</b> when you are ready to climb aboard.' : '<b>Click the door handle</b> to open the door. Fly with <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>, <kbd>Space</kbd> up, <kbd>C</kbd> or <kbd>Ctrl</kbd> down, <kbd>Shift</kbd> faster. Drag to look.');
  else setHint('');
  avi?.refreshUI();
}
let toastT = 0; function toast(msg, ms = 3200) { ui.toast.textContent = msg; ui.toast.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (ui.toast.hidden = true), ms); }
function nudge() { plane.doorL.handle.userData.bump = 1.6; toast('Open the door first. The handle is on the back edge of the door, below the window.'); }
ui.cowlBtn.addEventListener('click', openCowl);
ui.partsBtn.addEventListener('click', () => { ui.parts.hidden = !ui.parts.hidden; });
ui.parts.querySelector('ol').innerHTML = plane.engine.parts.map((p, i) => `<li><button data-i="${i}">${p.name.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</button></li>`).join('');
ui.parts.querySelectorAll('button[data-i]').forEach((b) => b.addEventListener('click', () => focusPart(plane.engine.parts[+b.dataset.i])));
ui.card.querySelector('.close').addEventListener('click', () => study(null));
ui.getin.addEventListener('click', getIn); ui.getin2.addEventListener('click', getIn);
$('#out').addEventListener('click', () => (avi?.seatedHere ? avi.getOut() : getOut())); $('#replay').addEventListener('click', () => (avi?.seatedHere ? avi.replay() : replay()));
$('#ahead').addEventListener('click', () => { if (!seated()) return; rig.yawT = 0; rig.pitchT = -14 * deg; rig.fovTarget = 62; });
ui.slow.addEventListener('click', () => { slow = !slow; ui.slow.setAttribute('aria-pressed', slow); ui.slow.textContent = slow ? 'Normal speed' : 'Slow motion'; });
ui.sound.addEventListener('click', () => { sounds.setOn(!sounds.on); ui.sound.setAttribute('aria-pressed', !sounds.on); ui.sound.textContent = sounds.on ? 'Sound on' : 'Sound off'; });
const spot = (p, t) => ({ ...pose(p, t), target: t });
const SPOTS = {
  door: spot(V(-3.6, 1.65, -1.6), V(-2.35, 1.45, -0.56)),
  nose: spot(V(1.7, 1.45, -1.9), V(-0.2, 1.2, 0)),
  nosegear: spot(V(-0.4, 0.55, -1.0), V(-1.3, 0.32, 0)),
  wheel: spot(V(-2.55, 0.5, -2.05), V(-3.0, 0.22, -1.27)),
  wing: spot(V(-1.6, 1.6, -6.2), V(-2.6, 1.9, -3.6)),
  tail: spot(V(-11.2, 2.1, -3.8), V(-7.3, 1.5, 0)),
  whole: spot(V(3.2, 3.4, -8.6), V(-3.3, 1.1, 0)),
  engine: spot(V(0.35, 1.95, -1.55), V(-0.75, 1.15, 0)),
};
function goTo(s) { if (!exploring() || move) return; playPath(routeTo(s, s.target, 4.5), { onEnd: toExplore }); }
document.querySelectorAll('#spots [data-spot]').forEach((b) => b.addEventListener('click', () => goTo(SPOTS[b.dataset.spot])));
$('#reset').addEventListener('click', () => { if (move) return; if (avi?.active) { avi.fly('door'); return; } if (seated()) getOut(() => { toExplore(); goTo(SPOTS.door); }); else goTo(SPOTS.door); });
function setLevel(i, manual) { level = i; pixelRatio = LEVELS[i].pr; renderer.setPixelRatio(pixelRatio); resize(); ui.quality.textContent = 'Quality: ' + LEVELS[i].name; if (manual) { levelLocked = true; try { localStorage.setItem('c172-quality', String(i)); } catch {} } }
ui.quality.addEventListener('click', () => setLevel((level + 1) % LEVELS.length, true));
const fsBtn = $('#fullscreen');
if (!document.documentElement.requestFullscreen) fsBtn.hidden = true;
fsBtn.addEventListener('click', async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch { toast('Full screen is not available here. Try opening the page in its own browser tab.'); } });
document.addEventListener('fullscreenchange', () => { fsBtn.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; });

// "Get in" label pinned beside the pilot's seat
const SEAT_LABEL = V(-2.6, 1.42, -0.32), tmpV = V(0, 0, 0);
function placeGetIn() {
  const show = exploring() && door.state === 'open';
  if (!show) { ui.getin.hidden = true; return; }
  tmpV.copy(SEAT_LABEL).project(camera);
  const onScreen = tmpV.z < 1 && Math.abs(tmpV.x) < 0.92 && Math.abs(tmpV.y) < 0.9 && rig.pos.distanceTo(SEAT_LABEL) < 14;
  ui.getin.hidden = !onScreen; if (!onScreen) return;
  ui.getin.style.transform = `translate(${((tmpV.x + 1) / 2) * ui.stage.clientWidth}px, ${((1 - tmpV.y) / 2) * ui.stage.clientHeight}px) translate(-50%, -100%)`;
}

// attention ring on the door handle until you have found it
const ringTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 12; g.beginPath(); g.arc(64, 64, 48, 0, 7); g.stroke(); g.strokeStyle = '#C2257E'; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 48, 0, 7); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const marker = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTex, transparent: true, depthTest: false, opacity: 0 })); marker.renderOrder = 10; scene.add(marker);
function stepMarker(t) {
  const on = exploring() && door.state === 'closed' && !seenHover.has('handle');
  marker.material.opacity = lerp(marker.material.opacity, on ? 0.85 : 0, 0.12);
  if (on) { plane.doorL.handle.getWorldPosition(marker.position).add(V(-0.05, 0, 0)); const s = 0.09 + Math.sin(t * 3.2) * 0.012; marker.scale.set(s, s, s); }
}

// ---------- loop ----------
const clock = new THREE.Clock(); let frames = 0, ftAcc = 0, adaptT = 0;
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.1), t = clock.elapsedTime;
  stepDoor(dt); stepCowl(dt); stepMove(dt); stepFly(dt);
  for (const vt of C.vents) { const n = vt.nozzle, k = Math.min(1, dt * 9); n.position.z = lerp(n.position.z, n.userData.out * 0.026, k); n.rotation.z = lerp(n.rotation.z, n.userData.out * 0.6, k); }
  if (!move) { const k = 1 - Math.exp(-dt * 18); rig.yaw += (rig.yawT - rig.yaw) * k; rig.pitch += (rig.pitchT - rig.pitch) * k; }
  let settle = 0; if (seated() && rig.settle !== undefined && rig.settle < 1) { rig.settle = Math.min(1, rig.settle + dt / 0.7); settle = -Math.sin(Math.PI * rig.settle) * 0.012 * (1 - rig.settle * 0.4); }
  if (!move) rig.kick = lerp(rig.kick || 0, 0, Math.min(1, dt * 5));
  const fovGoal = rig.fovTarget + (rig.kick || 0);
  if (Math.abs(camera.fov - fovGoal) > 0.01) { camera.fov = lerp(camera.fov, fovGoal, Math.min(1, dt * 8)); camera.updateProjectionMatrix(); }
  if (rig.land !== undefined && rig.land < 1) { rig.land = Math.min(1, rig.land + dt / 0.45); settle += Math.sin(Math.PI * rig.land) * -0.006 * (1 - rig.land); }
  applyCamera(settle);
  if (!HOST?.drive?.(S, dt, t)) sim.step(dt);
  applyState(plane, dt);
  sounds.motor(S.flapsMoving);
  for (const it of items) { const o = it.obj; if (o.userData.bump > 0) { o.userData.bump = Math.max(0, o.userData.bump - dt * 6); o.scale.setScalar(1 + Math.sin(o.userData.bump * Math.PI) * 0.06); } }
  plane.beacon.material.emissiveIntensity = S.master ? (Math.sin(t * 6.3) > 0.8 ? 6 : 0.3) : 0.3;
  world.sock.rotation.y = 0.8 + Math.sin(t * 0.4) * 0.12;
  stepMarker(t); placeGetIn();
  if (pointer.dirty && !down) { hover(move ? null : pick(pointer.dirty.x, pointer.dirty.y)); pointer.dirty = null; }
  if (dragging || hovered) updateTip();
  avi?.step(dt, t);
  HOST?.beforeRender?.(dt, t);
  if (!HOST?.covered?.()) composer.render();   // a host may cover the whole scene (a menu or a lesson): nothing to draw then
  frames++; ftAcc += dt; adaptT += dt;
  if (adaptT > 3) { const avg = ftAcc / frames; if (!levelLocked && avg > 0.03 && level < 1 && clock.elapsedTime > 6) { setLevel(level + 1, false); toast('Switched to Standard quality to keep things smooth. Use the Quality button to change it.', 4200); } frames = 0; ftAcc = 0; adaptT = 0; }
}
// the Aviationary 172S from Blender, parked beside this airplane (the walkaround page only; the guided flight has its own host)
const avi = HOST ? null : initAviationary({ scene, world, rig, camera, col, items, prepItem, pose, playPath, routeTo, toExplore, exploring, seated, sounds, toast, setHint, refreshUI, blockers: extraBlockers, moving: () => !!move, goHome: () => goTo(SPOTS.door) });
resize(); refreshUI(); ui.quality.textContent = 'Quality: ' + LEVELS[level].name;
renderer.compile(scene, camera);
requestAnimationFrame(() => { ui.loading.classList.add('done'); setTimeout(() => (ui.loading.hidden = true), 600); });
frame();

// ---------- clearance check for camera paths (used by the automated tests) ----------
const DIRS = []; for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || y || z) DIRS.push(V(x, y, z).normalize());
function clearanceAt(p) {
  let best = Infinity, what = '';
  for (const d of DIRS) { ray.set(p, d); ray.far = 0.4; const h = ray.intersectObjects([plane.group], true).find(solidHit); if (h && h.distance < best) { best = h.distance; what = h.object.name || h.object.parent?.name || h.object.material?.name || ''; } }
  ray.far = Infinity; return { d: best, what };
}
function checkPath(n = 160) {
  if (!move) return null; let worst = { d: Infinity };
  for (let i = 0; i <= n; i++) { const u = i / n, p = move.curve.getPointAt(u), c = clearanceAt(p); if (c.d < worst.d) worst = { ...c, u, p: p.toArray().map((v) => +v.toFixed(3)) }; }
  return worst;
}
window.__c172 = { avi, pick, THREE, scene, composer, sounds, toast, refreshUI, setHint, exploring, seated, cowl, toggleCowl, openCowl, focusPart, study, oil, dip, plane, rig, camera, door, toggleDoor, getIn, getOut, replay, goTo, SPOTS, items, sim, col, setLevel, checkPath, clearanceAt, keys, get move() { return move; }, setT: (f) => { if (move) move.t = f * move.T; }, renderer };
