// Explore the Cessna (walkaround/) and Airplane Basics (basics/): the Cessna 172S modelled in Blender, parked on the
// ramp. Click any part to read about it in one panel; open the doors and hatches, climb into the pilot's seat, or take
// the upper cowling off to look at the engine. Airplane Basics (Section 2) runs Study and Test on the same scene.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { OutlinePass } from 'three/examples/jsm/postprocessing/OutlinePass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { buildWorld } from '../world.js';
import { Sounds } from '../audio.js';
import { makeCollider } from '../collide.js';
import { ease, clamp, lerp, deg } from '../util.js';
import { loadPlane2, npWorld } from '../plane2.js';
import { partName, partInfo } from '../parts-info.js';
import { createControls } from './controls.js';
import { PARTS, CATEGORIES, cardForNode } from '../basics/parts.js';
import { createBasics, studyHTML } from '../basics/basics.js';
import { makeRenderer, trackLoads, initFallback, threeReady, fail as fail3d, isFallback, refreshFallback } from '../fallback3d.js';
import FBPICS from './fb-pics.json';

const $ = (s, r = document) => r.querySelector(s);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const C = (s, h, r) => npWorld(s, h, r);   // airplane build coordinates (s aft of the spinner, h up, r toward the right wing) to world
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
const PAGE = window.__AA_PAGE === 'basics' ? 'basics' : 'explore';
const MODELS = window.__AA_MODELS || 'models/';
const ui = { stage: $('#stage'), tip: $('#tip'), hint: $('#hint'), bar: $('#bar'), panel: $('#panel'), toast: $('#toast'), loading: $('#loading'), getin: $('#getin'), pip: $('#pip'), quality: $('#quality'), sound: $('#sound') };
const touchFirst = matchMedia('(hover: none)').matches;

// ---------- renderer ----------
trackLoads();
// the real renderer, or (no WebGL here) a stand-in that draws nothing while the page shows pictures instead (fbAlt below)
const renderer = makeRenderer({ antialias: false, powerPreference: 'high-performance' });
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
const world = buildWorld(scene, renderer);
const sounds = new Sounds();

const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(2, 2, { samples: 4, type: THREE.HalfFloatType }));
composer.addPass(new RenderPass(scene, camera));
const outline = new OutlinePass(new THREE.Vector2(2, 2), scene, camera);
Object.assign(outline, { edgeStrength: 6, edgeGlow: 0.7, edgeThickness: 2, pulsePeriod: 0 }); outline.visibleEdgeColor.set('#FFB21E'); outline.hiddenEdgeColor.set('#000000');
// A part merged into the static mesh is outlined through a copy of its own triangles, which lie exactly on the surface
// the outline's depth pass has just drawn. That pass packs depth into a half-float target, too coarse to tell the copy
// from the surface it sits on, so most of the part counted as hidden and its outline vanished. An 8-bit target keeps
// the packed depth exact, and a few millimetres of slack settle the tie in the part's favour.
{ const old = outline.renderTargetDepthBuffer, rt = new THREE.WebGLRenderTarget(old.width, old.height); rt.texture.name = 'OutlinePass.depth'; rt.texture.generateMipmaps = false; old.dispose(); outline.renderTargetDepthBuffer = rt;
  // The model's materials are double-sided in places, so the mask is drawn double-sided too.
  const m = outline.prepareMaskMaterial, from = '(-vPosition.z > viewZ)'; m.side = THREE.DoubleSide; if (m.fragmentShader.includes(from)) { m.fragmentShader = m.fragmentShader.replace(from, '(-vPosition.z > viewZ * 1.001 + 0.003)'); m.needsUpdate = true; } else console.warn('outline: depth test not patched'); }
// To draw only the selected parts, OutlinePass hides every other mesh, and a hidden mesh hides its children. Some
// moving parts hang from another mesh (the control wheel from its column, the trim tab from the elevator), so they
// vanished with their parent and got no outline. Such parents are taken off the camera's layers instead, which keeps
// them out of the picture but leaves their children drawn.
{ const hideAll = outline.changeVisibilityOfNonSelectedObjects.bind(outline), parked = new Map();
  outline.changeVisibilityOfNonSelectedObjects = (show) => {
    hideAll(show);
    if (!show) {
      for (const o of outline.selectedObjects) for (let a = o.parent; a; a = a.parent) {
        if (!(a.isMesh || a.isSprite) || parked.has(a) || outline._visibilityCache.get(a) !== true) continue;
        parked.set(a, a.layers.mask); a.layers.set(31); a.visible = true;
      }
    } else { for (const [a, mask] of parked) a.layers.mask = mask; parked.clear(); }
  };
}
composer.addPass(outline); composer.addPass(new OutputPass());
let W = 2, H = 2;
function resize() { W = ui.stage.clientWidth; H = ui.stage.clientHeight; renderer.setSize(W, H, false); composer.setPixelRatio(pixelRatio); composer.setSize(W, H); outline.setSize(W * pixelRatio, H * pixelRatio); camera.aspect = W / H; camera.updateProjectionMatrix(); panelSpace(); }
new ResizeObserver(resize).observe(ui.stage);

// The side panel covers part of the scene. The camera's centre of view moves into the open part of the screen, so
// whatever the camera looks at sits in the clear space beside (or above, on a phone) the panel.
const vo = { x: 0, y: 0, tx: 0, ty: 0 };
function panelSpace() {
  fbLayout();
  if (ui.panel.hidden) { vo.tx = vo.ty = 0; return; }
  const r = ui.panel.getBoundingClientRect(), wide = r.left > W * 0.35;
  vo.tx = wide ? (W - r.left) / 2 : 0; vo.ty = wide ? 0 : Math.max(0, H - r.top) / 2;
}
new ResizeObserver(panelSpace).observe(ui.panel);
function stepViewOffset(dt) {
  const k = 1 - Math.exp(-dt * 6); vo.x += (vo.tx - vo.x) * k; vo.y += (vo.ty - vo.y) * k;
  if (Math.abs(vo.x - vo.tx) < 0.3) vo.x = vo.tx; if (Math.abs(vo.y - vo.ty) < 0.3) vo.y = vo.ty;
  if (vo.x || vo.y) camera.setViewOffset(W, H, vo.x, vo.y, W, H); else if (camera.view) camera.clearViewOffset();
}

// ---------- camera rig: one pose that every mode moves smoothly ----------
// yaw is measured from the nose direction (+x) toward the right wing (+z); pitch is up and down; roll stays zero.
const rig = { pos: V(0, 1.65, 0), yaw: 0, pitch: 0, yawT: 0, pitchT: 0, vel: V(0, 0, 0), mode: 'loading', fovTarget: 62 };
const aim = (from, to) => { const d = to.clone().sub(from); return { yaw: Math.atan2(d.z, d.x), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) }; };
const pose = (pos, look) => ({ pos: pos.clone(), ...(look.isVector3 ? aim(pos, look) : look) });
function applyCamera(dy = 0) { camera.position.copy(rig.pos); camera.position.y += dy; camera.rotation.set(rig.pitch, -rig.yaw - Math.PI / 2, 0); }
const lookDir = () => V(Math.cos(rig.pitch) * Math.cos(rig.yaw), Math.sin(rig.pitch), Math.cos(rig.pitch) * Math.sin(rig.yaw));
const exploring = () => rig.mode === 'explore', seated = () => rig.mode === 'seated', orbiting = () => rig.mode === 'orbit', inspecting = () => rig.mode === 'inspect';
const door = { angle: 0, cowlOff: false }, col = makeCollider(door);

// camera paths: a smooth curve through key poses, travelled at a speed set per stretch, easing in and out at the ends
let move = null;
function playPath(keys, { onEnd } = {}) {
  const pts = keys.slice();
  for (let i = 1; i < pts.length; i++) { let y = pts[i].yaw; while (y - pts[i - 1].yaw > Math.PI) y -= Math.PI * 2; while (y - pts[i - 1].yaw < -Math.PI) y += Math.PI * 2; pts[i] = { ...pts[i], yaw: y }; }
  if (pts.length === 1) pts.push({ ...pts[0] });
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => p.pos.clone()), false, 'centripetal');
  const ori = new THREE.CatmullRomCurve3(pts.map((p) => V(p.yaw, p.pitch, 0)), false, 'centripetal');
  const L = Math.max(curve.getLength(), 1e-4), N = 400, table = [0]; let tt = 0;
  for (let i = 1; i <= N; i++) {
    const u = i / N, t = curve.getUtoTmapping(u), f = t * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(f)), w = ease.inOutSine(f - k);
    let v = lerp(pts[k].speed ?? 1.2, pts[k + 1].speed ?? pts[k].speed ?? 1.2, w);
    const sArc = u * L, rs = Math.min(0.55, L * 0.25), re = Math.min(0.3, L * 0.18); v *= (0.28 + 0.72 * ease.inOutSine(clamp(sArc / rs, 0, 1))) * (0.42 + 0.58 * ease.out(clamp((L - sArc) / re, 0, 1)));
    const turn = Math.abs(ori.getPoint(t).x - ori.getPoint(curve.getUtoTmapping((i - 1) / N)).x) + Math.abs(ori.getPoint(t).y - ori.getPoint(curve.getUtoTmapping((i - 1) / N)).y) * 0.7;
    tt += (L / N) / Math.max(0.05, v) + turn * 0.22; table.push(tt);
  }
  // Dec 5, 2026: every camera move 30% quicker than before (the timing table and the total scale together)
  for (let i = 0; i < table.length; i++) table[i] *= 0.7;
  tt *= 0.7;
  if (reduced) tt = Math.min(tt, 0.6);
  move = { curve, ori, table, T: tt, t: 0, onEnd, pts };
  rig.mode = 'moving'; rig.vel.set(0, 0, 0); hover(null); refreshUI();
}
function stepMove(dt) {
  if (!move) return;
  move.t = Math.min(move.T, move.t + dt);
  const tb = move.table; let i = 1; while (i < tb.length - 1 && tb[i] < move.t) i++;
  const u = clamp((i - 1 + (move.t - tb[i - 1]) / Math.max(1e-6, tb[i] - tb[i - 1])) / (tb.length - 1), 0, 1);
  const p = move.curve.getPointAt(u), o = move.ori.getPoint(move.curve.getUtoTmapping(u));
  rig.pos.copy(p); rig.yaw = o.x; rig.pitch = o.y; rig.yawT = rig.yaw; rig.pitchT = rig.pitch;
  if (move.t >= move.T) { const m = move; move = null; m.onEnd && m.onEnd(); refreshUI(); }
}
// a route from where the camera is to a target pose, going around the airplane when needed, always looking at `look`
function routeTo(target, look, speed = 2.4) {
  const start = { pos: rig.pos.clone(), yaw: rig.yaw, pitch: rig.pitch, speed };
  const via = col.route(rig.pos, target.pos).map((p) => ({ ...pose(p, look), speed }));
  return [start, ...via, { ...target, speed }];
}
function toExplore() { rig.mode = 'explore'; rig.vel.set(0, 0, 0); rig.fovTarget = 62; orb = null; refreshUI(); }
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- places to stand ----------
const spot = (p, t) => ({ ...pose(p, t), target: t });
const SPOTS = {
  door: spot(C(4.7, 1.62, -3.5), C(2.5, 1.2, -0.2)), nose: spot(C(-1.8, 1.5, -2.0), C(0.3, 1.2, 0)), wing: spot(C(1.6, 1.65, -6.3), C(2.7, 1.95, -3.6)),
  tail: spot(C(11.3, 2.2, -3.9), C(7.4, 1.5, 0)), baggage: spot(C(4.9, 1.55, -2.6), C(4.05, 1.2, -0.4)), whole: spot(C(-3.4, 3.4, 8.8), C(3.2, 1.1, 0)),
};
const VIEW_NAMES = [['door', 'Pilot door'], ['nose', 'Nose'], ['wing', 'Left wing'], ['tail', 'Tail'], ['baggage', 'Baggage door'], ['whole', 'Whole airplane']];
function fly(name) {
  if (!np || move) return;
  if (insp) { exitInspect(() => fly(name)); return; }
  if (seatedHere) { getOut(() => fly(name)); return; }
  const s = SPOTS[name]; playPath(routeTo(s, s.target, 4.5), { onEnd: toExplore });
}

// ---------- the airplane ----------
let np = null, seatedHere = false, insp = null, lowerHidden = false, controls = null;
const LABEL_RE = /^(Label_|Placard_)|_Labels$|^Fuel_Selector_Placard$|^Annunciator_Lamp_\d_Label$|^Compass_Deviation_Card$/;
let labelNodes = [];
function setLabels(show) { for (const n of labelNodes) n.visible = show; }

// the climb in: forward-hinged left door, the step on the left main gear leg, then down to seated eye height
const COCKPIT = C(2.25, 1.3, -0.2), DOOR_OUT = pose(C(2.58, 1.65, -1.3), COCKPIT), SEAT = { pos: C(2.72, 1.76, -0.27), yaw: 0, pitch: -14 * deg }, SEAT_LABEL = C(2.6, 1.42, -0.32);
const IN_KEYS = [
  { ...pose(C(2.57, 1.84, -0.93), C(2.3, 1.28, -0.22)), speed: 0.75 },
  { pos: C(2.62, 1.78, -0.6), yaw: 50 * deg, pitch: -12 * deg, speed: 0.6 },
  { pos: C(2.69, 1.78, -0.39), yaw: 18 * deg, pitch: -11 * deg, speed: 0.5 },
  { ...SEAT, speed: 0.4 },
];
let seatEye = SEAT.pos.clone();
const doorReady = (then) => { if (np.P.door_L > 0.9) then(); else { if (np.T.door_L < 0.5) { np.set('door_L', 1); sounds.latch(); } setTimeout(() => doorReady(then), 150); } };
// `current`, when given, says whether the request that asked for this still stands: the door can take a moment to
// open, and a newer request (a student clicking Next quickly) must not be overtaken by an older climb in or out.
function getIn(then, current) {
  if (!np || move || seatedHere) return;
  if (insp) { exitInspect(() => getIn(then, current)); return; }
  ui.getin.hidden = true;
  doorReady(() => {
    if (move || (current && !current())) { refreshUI(); return; }
    const near = rig.pos.distanceTo(DOOR_OUT.pos) < 0.25, keys = near ? [{ pos: rig.pos.clone(), yaw: rig.yaw, pitch: rig.pitch, speed: 0.55 }] : routeTo({ ...DOOR_OUT }, COCKPIT, 2.4);
    keys[keys.length - 1].speed = 0.6;
    playPath([...keys, ...IN_KEYS], { onEnd: () => { seatedHere = true; seatEye = SEAT.pos.clone(); rig.mode = 'seated'; rig.settle = 0; sounds.seat(); if (then) then(); else toast('You are in the left seat. Drag to look around, scroll or pinch to lean in. Click a switch or lever to use it.', 5200); } });
    setTimeout(() => { if (move) sounds.step(); }, 1400);
  });
}
function getOut(then, current) {
  if (!seatedHere || move) return;
  doorReady(() => {
    if (move || !seatedHere || (current && !current())) return;
    const back = [{ pos: rig.pos.clone(), yaw: rig.yaw, pitch: rig.pitch, speed: 0.45 }, { ...IN_KEYS[3], speed: 0.5, yaw: 10 * deg }, { ...IN_KEYS[2], speed: 0.55, yaw: 30 * deg }, { ...IN_KEYS[1], yaw: 80 * deg, pitch: -8 * deg, speed: 0.65 }, { ...IN_KEYS[0], yaw: 100 * deg, pitch: -14 * deg, speed: 0.8 },
      { ...pose(C(2.62, 1.65, -1.42), C(2.45, 1.4, -0.3)), speed: 1.0 }, { ...pose(C(2.95, 1.65, -1.85), COCKPIT), speed: 0.9 }];
    playPath(back, { onEnd: () => { seatedHere = false; rig.fovTarget = 62; if (then) then(); else toExplore(); } });
  });
}

// engine inspection: the upper cowling comes off and the camera orbits the engine
const ENG = C(0.82, 1.2, 0);
const IVIEWS = { front: [0, 12, 2.5], left: [-90, 8, 2.1], right: [90, 8, 2.1], top: [-25, 72, 2.3], start: [-48, 24, 2.6] };
const orbitPos = (c, az, el, r) => V(c.x + r * Math.cos(el) * Math.cos(az), c.y + r * Math.sin(el), c.z + r * Math.cos(el) * Math.sin(az));
function limitInsp(o) {
  o.azT = clamp(o.azT, -118 * deg, 118 * deg); o.elT = clamp(o.elT, -8 * deg, 80 * deg);
  const rmin = Math.abs(o.azT) < 40 * deg && o.elT < 55 * deg ? 1.55 : 1.05; o.rT = clamp(o.rT, rmin, 3.0);
  while (ENG.y + o.rT * Math.sin(o.elT) < 0.3 && o.elT < 0) o.elT += 0.5 * deg;
}
function setLower(hide) { lowerHidden = hide; const n = np.byName('Cowl_Lower'); if (n) n.visible = !hide; refreshUI(); }
function inspectEngine(then) {
  if (!np || move || insp) return;
  if (seatedHere) { getOut(() => inspectEngine(then)); return; }
  const [az, el, r] = IVIEWS.start;
  insp = { prev: { pos: rig.pos.clone(), yaw: rig.yaw, pitch: rig.pitch }, cowl: np.T.cowl_lift, oil: np.T.oil_door, lower: lowerHidden, az: az * deg, el: el * deg, r, azT: az * deg, elT: el * deg, rT: r };
  np.set('oil_door', 0); np.set('cowl_lift', 1); sounds.detent(); setTimeout(() => sounds.thunk(0.4), 2300);
  playPath(routeTo(pose(orbitPos(ENG, insp.az, insp.el, insp.r), ENG), ENG, 4), { onEnd: () => { rig.mode = 'inspect'; rig.vel.set(0, 0, 0); then?.(); refreshUI(); } });
}
function exitInspect(then) {
  if (!insp || move) return;
  const st = insp; insp = null; np.set('cowl_lift', st.cowl); np.set('oil_door', st.oil); setLower(st.lower); if (st.cowl < 0.5) setTimeout(() => sounds.thunk(0.6), 2300);
  playPath(routeTo({ ...st.prev }, ENG, 4), { onEnd: () => { toExplore(); if (then) then(); } });
}

// looking around one part: the camera circles the point it is looking at, within limits, and stays outside the airplane
let orb = null;
function startOrbit(c) {
  const d = rig.pos.clone().sub(c), r = Math.max(0.2, d.length());
  orb = { c: c.clone(), az: Math.atan2(d.z, d.x), el: Math.asin(clamp(d.y / r, -1, 1)), r };
  Object.assign(orb, { azT: orb.az, elT: orb.el, rT: r, az0: orb.az, el0: orb.el, r0: r });
  rig.mode = 'orbit'; rig.vel.set(0, 0, 0);
}
function limitOrbit(o) {
  o.azT = clamp(o.azT, o.az0 - 80 * deg, o.az0 + 80 * deg); o.elT = clamp(o.elT, Math.max(-60 * deg, o.el0 - 50 * deg), Math.min(82 * deg, o.el0 + 50 * deg)); o.rT = clamp(o.rT, o.r0 * 0.5, o.r0 * 1.9);
}
const tmpV = V(0, 0, 0);
function stepOrbit(dt) {
  if (!orb || !orbiting()) return;
  const k = 1 - Math.exp(-dt * 8); orb.az += (orb.azT - orb.az) * k; orb.el += (orb.elT - orb.el) * k; orb.r += (orb.rT - orb.r) * k;
  const p = orbitPos(orb.c, orb.az, orb.el, orb.r); col.resolve(p, 0.06); p.y = Math.max(0.1, p.y);
  rig.pos.copy(p); const a = aim(p, orb.c); rig.yaw = rig.yawT = a.yaw; rig.pitch = rig.pitchT = a.pitch;
}

// go to a part's view: outside views fly around the airplane; cockpit views climb in first, then turn to the part
let viewSeq = 0;
function goView(v, onArrive) {
  if (!np) return;
  const my = ++viewSeq, current = () => my === viewSeq;
  const run = () => {
    if (!current()) return;
    if (move) { setTimeout(run, 120); return; }
    if (insp) { exitInspect(run); return; }
    goViewNow(v, () => { if (current()) onArrive?.(); }, current);
  };
  run();
}
function goViewNow(v, onArrive, current) {
  if (v.kind === 'seat') {
    const look = () => {
      if (!current()) return;
      const lean = v.lean || [0, 0, 0], eye = SEAT.pos.clone().add(V(-lean[0], lean[1], lean[2])), at = C(...v.at);
      rig.fovTarget = v.fov || 60;
      playPath([{ pos: rig.pos.clone(), yaw: rig.yaw, pitch: rig.pitch, speed: 0.6 }, { ...pose(eye, at), speed: 0.6 }], { onEnd: () => { seatEye = eye.clone(); rig.mode = 'seated'; onArrive?.(); } });
    };
    if (seatedHere) look(); else getIn(look, current);
    return;
  }
  // shutDoor (Airplane Basics): close the pilot door behind you on the way to a view outside
  const go = () => { if (!current()) { toExplore(); return; } if (v.shutDoor && np.T.door_L > 0.5) { np.set('door_L', 0); sounds.latch(); } const from = C(...v.from), at = C(...v.at); rig.fovTarget = v.fov || 55; playPath(routeTo(pose(from, at), at, v.speed || 3.4), { onEnd: () => { startOrbit(at); onArrive?.(); } }); };
  if (seatedHere) getOut(go, current); else go();
}

// ---------- clickable parts: each says what a click will do right now ----------
const items = [];
const yokeDrag = (dx, dy) => { np.set('yoke_pitch', np.T.yoke_pitch - dy * 0.0055); np.set('yoke_roll', np.T.yoke_roll + dx * 0.005); };
function addItems() {
  const tog = (k, open, shut, pad) => ({ label: () => (np.T[k] > 0.5 ? shut : open), click: () => controls.toggle(k), pad, direct: true });
  const onoff = (k, what) => ({ label: () => `${what}: turn ${np.T[k] > 0.5 ? 'off' : 'on'}`, click: () => controls.toggle(k), pad: 0.006, direct: true });
  const cycle = (k, vals, label) => ({ label, click: () => { const i = vals.findIndex((v) => Math.abs(np.T[k] - v) < 0.01); np.set(k, vals[(i + 1) % vals.length]); sounds.detent(); } });
  const flapsNext = () => { np.set('flaps', (Math.round(np.T.flaps / 10) * 10 + 10) % 40); sounds.detent(); };
  const flapLabel = () => (np.T.flaps >= 30 ? 'Raise the flaps' : `Lower the flaps to ${np.T.flaps >= 20 ? 'FULL' : Math.round(np.T.flaps) + 10 + '°'}`);
  const defs = [
    ['Door_L', tog('door_L', 'Open pilot door', 'Close pilot door')], ['Door_Handle_Outer_L', tog('door_L', 'Open pilot door', 'Close pilot door', 0.045)], ['Door_Handle_Inner_L', tog('door_L', 'Open pilot door', 'Close pilot door', 0.03)],
    ['Door_R', tog('door_R', 'Open passenger door', 'Close passenger door')], ['Door_Handle_Outer_R', tog('door_R', 'Open passenger door', 'Close passenger door', 0.045)], ['Door_Handle_Inner_R', tog('door_R', 'Open passenger door', 'Close passenger door', 0.03)],
    ['Door_Window_L', tog('window_L', 'Open pilot window', 'Close pilot window')], ['Door_Window_R', tog('window_R', 'Open passenger window', 'Close passenger window')],
    ['Baggage_Door', tog('baggage_door', 'Open baggage door', 'Close baggage door')], ['Baggage_Door_Handle', tog('baggage_door', 'Open baggage door', 'Close baggage door', 0.045)],
    ['Cowl_Upper', { label: () => (insp ? 'Put the cowling back' : 'Upper cowling'), click: () => (insp ? exitInspect() : null), action: () => (insp ? null : ['Inspect the engine', () => inspectEngine()]) }],
    ['Oil_Door', tog('oil_door', 'Open oil door', 'Close oil door', 0.01)], ['Oil_Dipstick', tog('dipstick', 'Pull the oil dipstick', 'Put the dipstick back', 0.03)],
    ['Fuel_Cap_L', tog('fuel_cap_L', 'Remove left fuel cap', 'Put the left fuel cap back', 0.03)], ['Fuel_Cap_R', tog('fuel_cap_R', 'Remove right fuel cap', 'Put the right fuel cap back', 0.03)],
    ['Glovebox_Door', tog('glovebox', 'Open glovebox', 'Close glovebox')], ['Sun_Visor_L', tog('sun_visor_L', 'Fold the sun visor down', 'Put the sun visor up')], ['Sun_Visor_R', tog('sun_visor_R', 'Fold the sun visor down', 'Put the sun visor up')],
    ['Air_Vent_L', tog('vent_L', 'Pull the air vent open', 'Push the air vent closed', 0.02)], ['Air_Vent_R', tog('vent_R', 'Pull the air vent open', 'Push the air vent closed', 0.02)],
    ['Seat_Pilot_Back', tog('seatback_pilot', 'Recline the pilot seat', 'Sit the pilot seat up')], ['Seat_Copilot_Back', tog('seatback_copilot', 'Recline the passenger seat', 'Sit the passenger seat up')],
    ['Parking_Brake_Handle', tog('parking_brake', 'Set the parking brake', 'Release the parking brake', 0.02)], ['Fuel_Shutoff_Valve_Knob', tog('fuel_shutoff', 'Pull the fuel shutoff (fuel off)', 'Push the fuel shutoff in (fuel on)', 0.02)],
    ['Master_Switch_BAT', onoff('master', 'Master switch')], ['Master_Switch_ALT', onoff('master', 'Master switch')], ['Avionics_Master_BUS1', onoff('avionics', 'Avionics master')], ['Avionics_Master_BUS2', onoff('avionics', 'Avionics master')],
    ['Fuel_Pump_Switch', onoff('fuel_pump', 'Fuel pump')], ['Beacon_Switch', onoff('beacon', 'Beacon')], ['Landing_Light_Switch', onoff('landing_light', 'Landing light')], ['Taxi_Light_Switch', onoff('taxi_light', 'Taxi light')],
    ['Nav_Lights_Switch', onoff('nav_lights', 'Nav lights')], ['Strobe_Lights_Switch', onoff('strobe', 'Strobes')], ['Pitot_Heat_Switch', onoff('pitot_heat', 'Pitot heat')],
    ['Ignition_Key', { label: () => 'Ignition key: ' + ['OFF', 'R', 'L', 'BOTH', 'START'][Math.round(np.T.ignition)], click: () => { np.set('ignition', (Math.round(np.T.ignition) + 1) % 5); sounds.detent(); }, pad: 0.02, direct: true }],
    ['Fuel_Selector_Handle', { label: () => 'Fuel selector: ' + ['BOTH', 'LEFT', 'RIGHT', 'OFF'][Math.round(np.T.fuel_selector)], click: () => { const order = [1, 0, 2, 3]; np.set('fuel_selector', order[(order.indexOf(Math.round(np.T.fuel_selector)) + 1) % 4]); sounds.detent(); }, pad: 0.02, direct: true }],
    ['Flap_Selector_Lever', { label: flapLabel, click: flapsNext, pad: 0.02, direct: true }], ['Flap_L', { label: () => 'Flap', click: flapsNext, action: () => [flapLabel(), flapsNext] }], ['Flap_R', { label: () => 'Flap', click: flapsNext, action: () => [flapLabel(), flapsNext] }],
    ['Throttle', { label: () => 'Throttle: drag to move', drag: (dx, dy) => np.set('throttle', np.T.throttle - dy * 0.004), pad: 0.02 }],
    ['Mixture', { label: () => 'Mixture: drag to move', drag: (dx, dy) => np.set('mixture', np.T.mixture - dy * 0.004), pad: 0.02 }],
    ['Elevator_Trim_Wheel', { label: () => 'Elevator trim wheel: drag to turn', drag: (dx, dy) => np.set('trim', np.T.trim - dy * 0.006), pad: 0.015 }],
    ['Control_Wheel_L', { label: () => 'Control wheel: drag to push, pull and turn', drag: yokeDrag }], ['Control_Wheel_R', { label: () => 'Control wheel (right seat)', drag: yokeDrag }],
    ['Aileron_L', { ...cycle('yoke_roll', [0, -1, 1]), label: () => 'Aileron', action: () => ['Move the ailerons', () => cycle('yoke_roll', [0, -1, 1]).click()] }], ['Aileron_R', { ...cycle('yoke_roll', [0, 1, -1]), label: () => 'Aileron', action: () => ['Move the ailerons', () => cycle('yoke_roll', [0, 1, -1]).click()] }],
    ['Elevator_L', { label: () => 'Elevator', action: () => ['Move the elevator', () => cycle('yoke_pitch', [0, 1, -1]).click()] }], ['Elevator_R', { label: () => 'Elevator', action: () => ['Move the elevator', () => cycle('yoke_pitch', [0, 1, -1]).click()] }],
    ['Elevator_Trim_Tab', { label: () => 'Trim tab', action: () => ['Move the trim tab', () => cycle('trim', [0, 1, -1]).click()] }], ['Rudder', { label: () => 'Rudder', action: () => ['Move the rudder', () => cycle('rudder', [0, -1, 1]).click()] }],
    ['Rudder_Pedal_Pilot_Left', { label: () => 'Left rudder pedal: hold to press', press: (on) => np.set('rudder', on ? -1 : 0) }], ['Rudder_Pedal_Pilot_Right', { label: () => 'Right rudder pedal: hold to press', press: (on) => np.set('rudder', on ? 1 : 0) }],
  ];
  for (const [node, d] of defs) {
    const obj = np.byName(node); if (!obj) { console.warn('No part to click called', node); continue; }
    if (d.pad) np.addProxy(obj, d.pad);
    const it = { id: node, node, obj, ...d }; obj.traverse((o) => { o.userData.item = it; });
    items.push(it);
  }
}

// ---------- picking ----------
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); ray.layers.enable(1);
function setRay(x, y) { const r = el.getBoundingClientRect(); ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); }
// what is under the pointer: a clickable control first (with its generous grab box), else whichever part is seen there
function pick(x, y) {
  if (!np || move || basics?.locked()) return null;
  setRay(x, y);
  const far = seated() ? 2.2 : 14;
  const hits = ray.intersectObjects(items.map((i) => i.obj), true).filter((h) => h.object.userData.item && (h.object.userData.proxy || (h.object.material && !h.object.material.transparent)));
  const solid = np.partAt(ray, far);
  if (hits.length && hits[0].distance < far && (!solid || hits[0].distance <= solid.distance + 0.03 || hits[0].object.userData.proxy && solid.name === hits[0].object.userData.item.node)) {
    const it = hits[0].object.userData.item; return { it, name: it.node, obj: it.obj };
  }
  if (!solid || !solid.name || /^C172/.test(solid.name)) return null;
  return { it: solid.obj.userData?.item || null, name: solid.name, obj: solid.obj };
}
let hovered = null, pointer = { x: 0, y: 0, inside: false }, selected = null, hl = [];
function outlineSet() { outline.selectedObjects = [...hl, ...(hovered && (!selected || hovered.name !== selected.name) ? [hovered.obj] : [])]; }
function hover(h) {
  if ((hovered && h && hovered.name === h.name && hovered.obj === h.obj) || (!hovered && !h)) return;
  hovered = h; outlineSet(); el.style.cursor = h ? (h.it?.drag ? 'grab' : 'pointer') : '';
  updateTip();
}
function tipText(h) { const card = cardForNode(h.name); const nm = card ? card.name : partName(h.name); const act = h.it?.direct || h.it?.drag || h.it?.press ? h.it.label() : ''; return [nm, act && act !== nm ? act : '']; }
function updateTip() {
  const h = dragging?.h || hovered;
  if (!h || !pointer.inside || touchFirst || basics?.hideNames()) { ui.tip.hidden = true; return; }
  const [b, s] = tipText(h); ui.tip.hidden = false; ui.tip.querySelector('b').textContent = b; ui.tip.querySelector('span').textContent = s;
  ui.tip.style.transform = `translate(${Math.min(pointer.x + 16, W - 260)}px, ${pointer.y + 14}px)`;
}
// highlight exactly these parts (Blender names), or nothing
// `through`: also outline what is hidden behind other parts (a light set inside the wingtip)
function highlight(names, through = false) { if (np) np.dropShapes(hl); hl = names && names.length && np ? np.partShapes(names) : []; outline.hiddenEdgeColor.set(through ? '#FFB21E' : '#000000'); outlineSet(); }

// ---------- the side panel: one place for a part's information, the controls, and Study or Test ----------
let panelOwner = null;
function showPanel(html, owner) { queueMicrotask(refreshFallback); ui.panel.innerHTML = html; ui.panel.hidden = false; document.body.classList.add('panel-open'); panelOwner = owner; ui.panel.scrollTop = 0; panelSpace(); ui.panel.querySelector('[data-close]')?.addEventListener('click', closePanel); return ui.panel; }
function closePanel() { queueMicrotask(refreshFallback); ui.panel.hidden = true; document.body.classList.remove('panel-open'); panelOwner = null; ui.panel.innerHTML = ''; selected = null; highlight(null); panelSpace(); refreshUI(); }
function selectPart(h) {
  selected = { name: h.name }; highlight([h.name]);
  const card = cardForNode(h.name), cat = card ? CATEGORIES[card.cat] : null;
  const act = h.it?.action?.() || (h.it?.direct ? [h.it.label(), h.it.click] : null);
  const html = `<header class="phead"><div><p class="eyebrow">${esc(cat || 'Part of the airplane')}</p><h2 id="ptitle">${esc(card ? card.name : partName(h.name))}</h2></div><button type="button" class="x" data-close aria-label="Close">Close</button></header>
    ${card ? studyHTML(card) : `<p class="lede">${esc(partInfo(h.name) || 'Part of the Cessna 172S.')}</p>`}
    <div class="pact">${act ? `<button type="button" class="primary" data-act>${esc(act[0])}</button>` : ''}${card ? `<button type="button" data-look>Look closer</button>` : ''}</div>`;
  const p = showPanel(html, 'part');
  p.querySelector('[data-act]')?.addEventListener('click', () => { act[1](); setTimeout(() => { if (panelOwner === 'part' && selected?.name === h.name) selectPart(h); }, 60); });
  p.querySelector('[data-look]')?.addEventListener('click', () => goView(card.view, refreshUI));
  refreshUI();
}
function showControls() {
  if (panelOwner === 'controls') { closePanel(); return; }
  selected = null; highlight(null);
  const p = showPanel(`<header class="phead"><div><p class="eyebrow">Cessna 172S</p><h2 id="ptitle">Controls</h2></div><button type="button" class="x" data-close aria-label="Close">Close</button></header><div id="cbody"></div>`, 'controls');
  controls.render(p.querySelector('#cbody')); refreshUI();
}

// ---------- pointer: drag to look, drag a control to move it, click to use or select ----------
let down = null, dragging = null; const touches = new Map();
el.addEventListener('pointerdown', (e) => {
  sounds.ensure(); el.focus({ preventScroll: true }); el.setPointerCapture(e.pointerId);
  touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (touches.size > 1) { down = null; dragging = null; return; }
  const h = pick(e.clientX, e.clientY);
  down = { lx: e.clientX, ly: e.clientY, h, moved: 0 };
  if (h?.it?.drag && seated()) { dragging = { h }; el.style.cursor = 'grabbing'; }
  if (h?.it?.press && seated()) { h.it.press(true); dragging = { h, press: true }; }
});
el.addEventListener('pointermove', (e) => {
  const r = el.getBoundingClientRect(); pointer = { x: e.clientX - r.left, y: e.clientY - r.top, inside: true };
  if (touches.size > 1 && touches.has(e.pointerId)) {
    const [a, b] = [...touches.values()], d0 = Math.hypot(a.x - b.x, a.y - b.y); touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const [a2, b2] = [...touches.values()], d1 = Math.hypot(a2.x - b2.x, a2.y - b2.y); zoom((d0 - d1) * 3); return;
  }
  touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (down) {
    const dx = e.clientX - down.lx, dy = e.clientY - down.ly; down.lx = e.clientX; down.ly = e.clientY; down.moved += Math.abs(dx) + Math.abs(dy);
    if (dragging && !dragging.press) dragging.h.it.drag(dx, dy);
    else if (!dragging) look(dx, dy);
  } else pointer.dirty = { x: e.clientX, y: e.clientY };
  updateTip();
});
function look(dx, dy) {
  if (exploring() || seated()) {
    const k = 0.0034 * (camera.fov / 62); rig.yawT += dx * k; rig.pitchT = clamp(rig.pitchT - dy * k, -1.45, 1.45);
    if (seated()) { rig.yawT = clamp(rig.yawT, -125 * deg, 125 * deg); rig.pitchT = clamp(rig.pitchT, -70 * deg, 40 * deg); }
  } else if (orbiting()) { orb.azT += dx * 0.006; orb.elT += dy * 0.005; limitOrbit(orb); }
  else if (inspecting()) { insp.azT += dx * 0.006; insp.elT += dy * 0.005; limitInsp(insp); }
}
function zoom(dy) {
  if (seated()) rig.fovTarget = clamp(rig.fovTarget + dy * 0.03, 22, 70);
  else if (exploring()) rig.vel.addScaledVector(lookDir(), clamp(-dy * 0.006, -1.5, 1.5));
  else if (orbiting()) { orb.rT *= Math.exp(clamp(dy, -200, 200) * 0.0012); limitOrbit(orb); }
  else if (inspecting()) { insp.rT *= Math.exp(clamp(dy, -200, 200) * 0.0012); limitInsp(insp); }
}
el.addEventListener('pointerleave', () => { pointer.inside = false; updateTip(); });
const endPointer = (e) => {
  touches.delete(e.pointerId);
  if (!down) return;
  const wasClick = down.moved < 7, h = down.h;
  if (dragging?.press) dragging.h.it.press(false);
  if (wasClick && h && !dragging?.press && !basics?.locked()) {
    if (h.it?.direct && (seated() || !h.it.press)) h.it.click();
    if (!(h.it?.drag && seated() && down.moved > 2)) selectPart(h);
    if (h.it?.click && !h.it.direct && h.it.node === 'Cowl_Upper' && insp) h.it.click();
  } else if (wasClick && !h && panelOwner === 'part' && !touchFirst) closePanel();
  dragging = null; down = null; el.style.cursor = ''; pointer.dirty = { x: e.clientX, y: e.clientY }; firstUse();
};
el.addEventListener('pointerup', endPointer); el.addEventListener('pointercancel', endPointer);
el.addEventListener('wheel', (e) => { e.preventDefault(); zoom(e.deltaY); }, { passive: false });

// ---------- walking: keys move you around the airplane ----------
const keys = new Set();
const keyName = (e) => (e.code === 'Space' ? 'space' : e.key === 'Control' ? 'control' : e.key === 'Shift' ? 'shift' : e.key.toLowerCase());
addEventListener('keydown', (e) => {
  if (e.target.closest?.('input, textarea, select') || (e.target.closest?.('button') && (e.code === 'Space' || e.key === 'Enter'))) return;
  if (e.key === 'Escape') { if (insp && inspecting()) exitInspect(); else if (orbiting() && !basics?.active()) toExplore(); else if (!ui.panel.hidden && !basics?.active()) closePanel(); return; }
  const k = keyName(e); keys.add(k);
  if (orbiting() && !basics?.active() && /^[wasdqec]$|^space$/.test(k)) toExplore();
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
  rig.vel.lerp(has ? input.normalize().multiplyScalar(max) : V(0, 0, 0), 1 - Math.exp(-dt * (has ? 3.2 : 5.5)));
  if (!has && rig.vel.lengthSq() < 1e-5) rig.vel.set(0, 0, 0);
  const before = rig.pos.clone(); rig.pos.addScaledVector(rig.vel, dt); rig.pos.y = Math.max(0.15, rig.pos.y);
  if (col.resolve(rig.pos, 0.08)) { const pushed = rig.pos.clone().sub(before).sub(rig.vel.clone().multiplyScalar(dt)); if (pushed.lengthSq() > 0) { const n = pushed.normalize(), vn = rig.vel.dot(n); if (vn < 0) rig.vel.addScaledVector(n, -vn); } }
}

// ---------- the toolbar: only the buttons that make sense where you are ----------
let menuOpen = false;
function bar(html) { if (ui.bar.dataset.html !== html) { ui.bar.dataset.html = html; ui.bar.innerHTML = html; } }
function refreshUI() {
  ui.getin.hidden = true;
  if (!np || PAGE === 'basics') { ui.bar.hidden = true; return; }
  ui.bar.hidden = !!move; if (move) return;
  const ctl = `<button type="button" data-b="controls" aria-pressed="${panelOwner === 'controls'}">Controls</button>`;
  if (inspecting()) bar(`<span>Engine</span>${['front', 'left', 'right', 'top'].map((v) => `<button type="button" data-view="${v}">${{ front: 'Front', left: 'Left side', right: 'Right side', top: 'Top' }[v]}</button>`).join('')}<button type="button" data-b="lower" aria-pressed="${lowerHidden}">${lowerHidden ? 'Show lower cowling' : 'Hide lower cowling'}</button><button type="button" class="primary" data-b="done">Put the cowling back</button>`);
  else if (seated()) bar(`<button type="button" class="primary" data-b="out">Get out</button><button type="button" data-b="ahead">Look ahead</button>${ctl}`);
  else if (orbiting()) bar(`<button type="button" class="primary" data-b="walk">Back to walking around</button>${ctl}`);
  else bar(`<button type="button" class="primary" data-b="getin">Get in</button><button type="button" data-b="engine">Inspect the engine</button><span class="vwrap"><button type="button" data-b="views" aria-expanded="${menuOpen}">Go to…</button><span class="vmenu placard" ${menuOpen ? '' : 'hidden'}>${VIEW_NAMES.map(([k, n]) => `<button type="button" data-spot="${k}">${n}</button>`).join('')}</span></span>${ctl}`);
}
ui.bar.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const a = b.dataset.b;
  if (b.dataset.spot) { menuOpen = false; fly(b.dataset.spot); }
  else if (b.dataset.view && insp) { const [az, elv, r] = IVIEWS[b.dataset.view]; insp.azT = az * deg; insp.elT = elv * deg; insp.rT = r; limitInsp(insp); }
  else if (a === 'views') { menuOpen = !menuOpen; refreshUI(); return; }
  else if (a === 'getin') getIn(); else if (a === 'engine') inspectEngine(); else if (a === 'out') getOut(); else if (a === 'done') exitInspect();
  else if (a === 'lower') setLower(!lowerHidden); else if (a === 'controls') showControls(); else if (a === 'walk') toExplore();
  else if (a === 'ahead') { rig.yawT = 0; rig.pitchT = -14 * deg; rig.fovTarget = 62; }
  menuOpen = false; refreshUI(); firstUse();
});
addEventListener('pointerdown', (e) => { if (menuOpen && !e.target.closest('.vwrap')) { menuOpen = false; refreshUI(); } });

let toastT = 0; function toast(msg, ms = 3600) { ui.toast.textContent = msg; ui.toast.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (ui.toast.hidden = true), ms); }
let usedOnce = false;
function firstUse() { if (usedOnce) return; usedOnce = true; setTimeout(() => (ui.hint.hidden = true), 600); }
function setLevel(i, manual) { level = i; pixelRatio = LEVELS[i].pr; renderer.setPixelRatio(pixelRatio); resize(); ui.quality.textContent = 'Quality: ' + LEVELS[i].name; if (manual) { levelLocked = true; try { localStorage.setItem('c172-quality', String(i)); } catch {} } }
ui.quality.addEventListener('click', () => setLevel((level + 1) % LEVELS.length, true));
ui.sound.addEventListener('click', () => { sounds.setOn(!sounds.on); ui.sound.setAttribute('aria-pressed', String(!sounds.on)); ui.sound.textContent = sounds.on ? 'Sound on' : 'Sound off'; });
const fsBtn = $('#fullscreen');
if (!document.documentElement.requestFullscreen) fsBtn.hidden = true;
fsBtn.addEventListener('click', async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch { toast('Full screen is not available here. Try opening the page in its own browser tab.'); } });
document.addEventListener('fullscreenchange', () => { fsBtn.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; });
const setBtn = $('#settings-btn'), setBox = $('#settings');
setBtn.addEventListener('click', () => { setBox.hidden = !setBox.hidden; setBtn.setAttribute('aria-expanded', String(!setBox.hidden)); });
addEventListener('pointerdown', (e) => { if (!setBox.hidden && !e.target.closest('#tools')) { setBox.hidden = true; setBtn.setAttribute('aria-expanded', 'false'); } });
ui.getin.addEventListener('click', () => getIn());

// ---------- a small second view for demonstrations: what moves outside while you work a control inside ----------
const pipCam = new THREE.PerspectiveCamera(40, 1.5, 0.05, 2000); pipCam.rotation.order = 'YXZ';
let pip = null;
function setPip(cfg) {
  pip = cfg ? { ...cfg } : null; ui.pip.hidden = !pip;
  if (pip) { pipCam.position.copy(C(...pip.from)); pipCam.lookAt(C(...pip.at)); pipCam.fov = pip.fov || 40; ui.pip.querySelector('span').textContent = pip.caption || ''; }
}
function renderPip() {
  if (!pip) return;
  const r = ui.pip.getBoundingClientRect(), s = ui.stage.getBoundingClientRect(); if (r.width < 10) return;
  const x = r.left - s.left, y = r.top - s.top; pipCam.aspect = r.width / r.height; pipCam.updateProjectionMatrix();
  renderer.setScissorTest(true); renderer.setScissor(x, H - y - r.height, r.width, r.height); renderer.setViewport(x, H - y - r.height, r.width, r.height);
  renderer.render(scene, pipCam);
  renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H);
}

// ---------- ground contact under the wheels ----------
function contactShadows() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'), S = 512 / 12, X = (x) => (x + 9) * S, Z = (z) => (z + 6) * S;
  const blob = (x, z, rx, rz, a) => { g.save(); g.translate(X(x), Z(z)); g.scale(rx * S, rz * S); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(0.5, `rgba(0,0,0,${a * 0.5})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); };
  for (let i = 0; i <= 20; i++) { const t = i / 20; blob(-0.6 - t * 7, 0, 0.55 + 0.25 * Math.sin(t * Math.PI), 0.7 - 0.4 * t, 0.2 * (1 - t * 0.75)); }
  for (const nm of ['Main_Tire_L', 'Main_Tire_R', 'Nose_Tire']) { const n = np.byName(nm); if (!n) continue; const p = np.partBox(nm).getCenter(V(0, 0, 0)); blob(p.x, p.z, 0.36, 0.26, 0.5); blob(p.x, p.z, 0.14, 0.1, 0.75); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
  m.rotation.x = -Math.PI / 2; m.position.set(-3, 0.003, 0); m.renderOrder = 1; scene.add(m);
}

// ---------- "Where it is" (Airplane Basics): the airplane seen from straight above, nose up, the part in magenta ----------
// Drawn from the model itself with an orthographic camera: the airplane once (shaded grey), then each part on its own,
// drawn through anything above it so a drain under the wing still shows. A part too small to see at this scale gets a
// ring. A blue dot with a wedge shows where the student stands and which way they look, and follows the camera.
const LOC = { x0: -8.6, x1: 0.7, z0: -5.95, z1: 5.95, w: 132, k: 3 };   // world metres shown (x = forward, z = right); CSS width; render scale
LOC.h = Math.round(LOC.w * (LOC.x1 - LOC.x0) / (LOC.z1 - LOC.z0));
const locPx = (x, z) => [((z - LOC.z0) / (LOC.z1 - LOC.z0)) * LOC.w, ((LOC.x1 - x) / (LOC.x1 - LOC.x0)) * LOC.h];
let locBase = null, locOn = null, locLast = '', locT = 0; const locCache = new Map();
function locRender(scn) {
  const W = LOC.w * LOC.k, H = LOC.h * LOC.k, rt = new THREE.WebGLRenderTarget(W, H), cam = new THREE.OrthographicCamera(LOC.z0, LOC.z1, LOC.x1, LOC.x0, 0.1, 30);
  cam.position.set(0, 15, 0); cam.up.set(1, 0, 0); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
  const cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha(), was = renderer.getRenderTarget();
  renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scn, cam);
  const px = new Uint8Array(W * H * 4); renderer.readRenderTargetPixels(rt, 0, 0, W, H, px);
  renderer.setRenderTarget(was); renderer.setClearColor(cc, ca); rt.dispose();
  // the target holds linear colour, bottom row first: flip it and encode for the 2D canvas
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), img = g.createImageData(W, H), lut = new Uint8ClampedArray(256);
  for (let i = 0; i < 256; i++) { const c = i / 255; lut[i] = Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = ((H - 1 - y) * W + x) * 4, b = (y * W + x) * 4; img.data[b] = lut[px[a]]; img.data[b + 1] = lut[px[a + 1]]; img.data[b + 2] = lut[px[a + 2]]; img.data[b + 3] = px[a + 3]; }
  g.putImageData(img, 0, 0); return cv;
}
function locBaseImage() {
  if (locBase) return locBase;
  const tmp = new THREE.Scene(), parent = np.group.parent;
  tmp.overrideMaterial = new THREE.MeshLambertMaterial({ color: 0xaab6bf });
  tmp.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 1.6)); const sun = new THREE.DirectionalLight(0xffffff, 1.7); sun.position.set(3, 10, -4); tmp.add(sun);
  tmp.add(np.group); try { locBase = locRender(tmp); } finally { parent.add(np.group); tmp.overrideMaterial.dispose(); }
  return locBase;
}
function locPartImage(nodes, at = null) {
  const key = nodes.join() + (at ? '@' + at.join() : '');
  if (locCache.has(key)) return locCache.get(key);
  const tmp = new THREE.Scene(), mat = new THREE.MeshBasicMaterial({ color: 0xA8236E, depthTest: false, depthWrite: false, side: THREE.DoubleSide }), shapes = np.partShapes(nodes);
  np.group.updateMatrixWorld(true);   // after partShapes: its new meshes need their world matrices too
  for (const sh of shapes) sh.traverse((m) => { if (!m.isMesh || m.userData.proxy || !m.layers.isEnabled(0)) return; const k = new THREE.Mesh(m.geometry, mat); k.matrixAutoUpdate = false; k.matrix.copy(m.matrixWorld); k.matrixWorldNeedsUpdate = true; tmp.add(k); });
  let cv; try { cv = locRender(tmp); } finally { np.dropShapes(shapes); mat.dispose(); }
  // rings for parts too small to see at this scale (each node on its own: three drains get three rings)
  // `at` (build coordinates) marks a part whose model box is not to be trusted (the control wheel has stray vertices)
  const rings = at ? [(() => { const c = C(...at), [x, y] = locPx(c.x, c.z); return { x, y, small: true }; })()] : nodes.map((n) => np.partBox(n)).filter((b) => !b.isEmpty()).map((b) => { const c = b.getCenter(V(0, 0, 0)), [x, y] = locPx(c.x, c.z); return { x, y, small: Math.max((b.max.z - b.min.z) / (LOC.z1 - LOC.z0) * LOC.w, (b.max.x - b.min.x) / (LOC.x1 - LOC.x0) * LOC.h) < 7 }; });
  // a part drawn as only a few pixels whose box is not small (a stray vertex can stretch it): ring where it was drawn
  if (!rings.some((q) => q.small)) {
    const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0, sx = 0, sy = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 128) { const j = (i - 3) / 4; n++; sx += j % cv.width; sy += Math.floor(j / cv.width); }
    if (n && n / (LOC.k * LOC.k) < 20) rings.push({ x: sx / n / LOC.k, y: sy / n / LOC.k, small: true });
  }
  const out = { cv, rings }; locCache.set(key, out); return out;
}
function locDraw() {
  if (!locOn) return; const { canvas, part } = locOn, g = canvas.getContext('2d'), r = canvas.width / LOC.w;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); g.imageSmoothingQuality = 'high';
  g.drawImage(locBaseImage(), 0, 0, canvas.width, canvas.height); g.drawImage(part.cv, 0, 0, canvas.width, canvas.height);
  g.setTransform(r, 0, 0, r, 0, 0);
  for (const q of part.rings) if (q.small) { g.lineWidth = 3.4; g.strokeStyle = '#fff'; g.beginPath(); g.arc(q.x, q.y, 5.5, 0, 7); g.stroke(); g.lineWidth = 2; g.strokeStyle = '#A8236E'; g.beginPath(); g.arc(q.x, q.y, 5.5, 0, 7); g.stroke(); g.fillStyle = '#A8236E'; g.beginPath(); g.arc(q.x, q.y, 1.6, 0, 7); g.fill(); }
  // you: where the camera is, and which way it looks (along the ground)
  const d = camera.getWorldDirection(V(0, 0, 0)); let [x, y] = locPx(camera.position.x, camera.position.z); x = clamp(x, 5, LOC.w - 5); y = clamp(y, 5, LOC.h - 5);
  const fl = Math.hypot(d.x, d.z);
  if (fl > 0.2) { const a = Math.atan2(-d.x, d.z), half = Math.min(0.75, (camera.fov * deg * camera.aspect) / 2); g.fillStyle = 'rgba(29,95,168,.28)'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 22, a - half, a + half); g.closePath(); g.fill(); }
  g.lineWidth = 2; g.strokeStyle = '#fff'; g.fillStyle = '#1D5FA8'; g.beginPath(); g.arc(x, y, 3.6, 0, 7); g.fill(); g.stroke();
}
// show the map for these parts in this canvas (null to stop); kept up to date as the camera moves
function locate(canvas, nodes, at = null) {
  if (!canvas || !np) { locOn = null; return; }
  const dpr = Math.min(2, window.devicePixelRatio || 1); canvas.width = LOC.w * dpr; canvas.height = LOC.h * dpr; canvas.style.width = LOC.w + 'px'; canvas.style.height = LOC.h + 'px';
  locOn = { canvas, part: locPartImage(nodes, at) }; locLast = ''; locDraw();
}
function locTick(dt) {
  if (!locOn) return; if (!locOn.canvas.isConnected) { locOn = null; return; }
  locT += dt; if (locT < 0.1) return; locT = 0;
  const d = camera.getWorldDirection(V(0, 0, 0)), k = [camera.position.x, camera.position.z, d.x, d.z].map((v) => v.toFixed(2)).join();
  if (k !== locLast) { locLast = k; locDraw(); }
}

// ---------- loop ----------
const clock = new THREE.Clock(); let frames = 0, ftAcc = 0, adaptT = 0, syncT = 0;
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.1), t = clock.elapsedTime;
  stepMove(dt); stepFly(dt); stepOrbit(dt);
  if (np) { np.step(dt, t); door.angle = np.P.door_L * 85 * deg; door.cowlOff = np.P.cowl_lift > 0.3; }
  if (insp && inspecting()) {
    const k = 1 - Math.exp(-dt * 7); insp.az += (insp.azT - insp.az) * k; insp.el += (insp.elT - insp.el) * k; insp.r += (insp.rT - insp.r) * k;
    rig.pos.copy(orbitPos(ENG, insp.az, insp.el, insp.r)); const a = aim(rig.pos, ENG); rig.yaw = rig.yawT = a.yaw; rig.pitch = rig.pitchT = a.pitch;
  }
  if (!move && (exploring() || seated())) { const k = 1 - Math.exp(-dt * 18); rig.yaw += (rig.yawT - rig.yaw) * k; rig.pitch += (rig.pitchT - rig.pitch) * k; }
  if (seated() && !move) rig.pos.lerp(seatEye, Math.min(1, dt * 6));
  let settle = 0; if (seated() && rig.settle !== undefined && rig.settle < 1) { rig.settle = Math.min(1, rig.settle + dt / 0.7); settle = -Math.sin(Math.PI * rig.settle) * 0.012 * (1 - rig.settle * 0.4); }
  if (Math.abs(camera.fov - rig.fovTarget) > 0.01) { camera.fov = lerp(camera.fov, rig.fovTarget, Math.min(1, dt * 5)); camera.updateProjectionMatrix(); }
  stepViewOffset(dt); applyCamera(settle);
  if (pointer.dirty && !down) { hover(pick(pointer.dirty.x, pointer.dirty.y)); pointer.dirty = null; }
  if (dragging || hovered) updateTip();
  // "Get in" pinned beside the pilot seat while the door stands open
  if (np && PAGE === 'explore' && exploring() && np.P.door_L > 0.85) { tmpV.copy(SEAT_LABEL).project(camera); const on = tmpV.z < 1 && Math.abs(tmpV.x) < 0.92 && Math.abs(tmpV.y) < 0.9 && rig.pos.distanceTo(SEAT_LABEL) < 14; ui.getin.hidden = !on; if (on) ui.getin.style.transform = `translate(${((tmpV.x + 1) / 2) * W}px, ${((1 - tmpV.y) / 2) * H}px) translate(-50%, -100%)`; }
  else if (!ui.getin.hidden) ui.getin.hidden = true;
  syncT += dt; if (syncT > 0.15 && panelOwner === 'controls') { syncT = 0; controls.sync(false); }
  basics?.step(dt, t); locTick(dt);
  composer.render(); renderPip();
  frames++; ftAcc += dt; adaptT += dt;
  if (adaptT > 3) { const avg = ftAcc / frames; if (!levelLocked && avg > 0.03 && level < 1 && clock.elapsedTime > 8) { setLevel(level + 1, false); toast('Switched to Standard quality to keep things smooth. You can change it under Settings.', 4200); } frames = 0; ftAcc = 0; adaptT = 0; }
}

// ---------- start ----------
let basics = null;
resize(); ui.quality.textContent = 'Quality: ' + LEVELS[level].name;
Object.assign(rig, { pos: SPOTS.door.pos.clone(), yaw: SPOTS.door.yaw, pitch: SPOTS.door.pitch, yawT: SPOTS.door.yaw, pitchT: SPOTS.door.pitch });
frame();
loadPlane2({ base: MODELS, keep: ['Cowl_Lower', ...PARTS.flatMap((p) => p.hideNodes || []), LABEL_RE] }).then((m) => {
  np = m; scene.add(np.group);
  np.root.traverse((o) => { if (LABEL_RE.test(o.name)) labelNodes.push(o); });
  controls = createControls({ np, sounds, toast, onToggle: () => { if (panelOwner === 'part' && selected) { /* the action label may have changed */ } refreshUI(); } });
  addItems(); contactShadows();
  rig.mode = 'explore';
  if (PAGE === 'basics') basics = makeBasics(np); if (PAGE === 'basics' && !isFallback()) setTimeout(() => locBaseImage(), 0);
  else { ui.hint.innerHTML = touchFirst ? 'Tap any part of the airplane to learn about it. Drag to look around.' : 'Click any part of the airplane to learn about it. Drag to look around; walk with <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>, rise and sink with <kbd>Space</kbd> and <kbd>C</kbd>.'; ui.hint.hidden = false; setTimeout(firstUse, 16000); }
  refreshUI();
  renderer.compile(scene, camera);
  requestAnimationFrame(() => { ui.loading.classList.add('done'); setTimeout(() => (ui.loading.hidden = true), 600); requestAnimationFrame(threeReady); });
  if (isFallback()) { refreshFallback(); fbLayout(); }
}).catch((e) => {
  console.error(e); ui.loading.querySelector('div').textContent = 'The airplane did not load. Check your connection and reload the page.';
  fail3d('model');
  // Section 2 still runs on its pictures: a stand-in airplane that has no parts to move or outline
  if (PAGE === 'basics' && !basics) { basics = makeBasics({ T: {}, P: {}, set() {}, byName: () => null, partShapes: () => [], dropShapes() {} }); refreshFallback(); }
});

function makeBasics(npObj) {
  return createBasics({ np: npObj, C, V, rig, camera, scene, sounds, toast, goView, highlight, setLabels, showPanel, closePanel, setPip, panelEl: ui.panel, isMoving: () => !!move, seated: () => seatedHere, home: () => { if (seatedHere) getOut(() => fly('door')); else fly('door'); }, refreshUI, SPOTS, startOrbit, locate });
}

// ---------- without 3D: pictures of the same airplane (models/fb, made by capture-walk-fb.cjs) ----------
// Explore: seven labelled views; each name opens the same part panel a click on the 3D airplane opens.
// Airplane Basics: each Study and Test card shows the Test's own view of its part, outlined, before the question.
const FBM = MODELS + 'fb/';
let fbView = 'whole', fbKey = '';
function fbLayout() {
  const box = document.getElementById('fb3d'); if (!box || !isFallback()) return;
  const vw = innerWidth, vh = innerHeight, t = $('#title').getBoundingClientRect(), pad = vw < 761 ? 8 : 16;
  let top = t.bottom + 8, left = pad, right = pad, bottom = pad;
  const p = ui.panel.hidden ? null : ui.panel.getBoundingClientRect(), b = $('#bstart'), br = b && !b.hidden ? b.getBoundingClientRect() : null;
  if (p) { if (p.left > vw * 0.35) right = vw - p.left + 10; else bottom = vh - p.top + 8; }
  if (br && br.width) { if (vw - br.right > 420) left = br.right + 12; else bottom = Math.max(bottom, vh - br.top + 8); }
  Object.assign(box.style, { top: top + 'px', left: left + 'px', right: right + 'px', bottom: bottom + 'px' });
  const w = vw - left - right, h = vh - top - bottom;
  box.style.setProperty('--fbpw', Math.max(200, Math.min(w - 2 * pad - 4, (h - (PAGE === 'basics' ? 150 : 170)) * (PAGE === 'basics' ? FBPICS.partAspect || 1.08 : FBPICS.viewAspect || 1.6))) + 'px');
  box.classList.toggle('narrow', Math.min(w, (h - 170) * FBPICS.viewAspect) < 620);
  requestAnimationFrame(() => fitPins(box));
}
// each name label goes on the side the capture chose, unless at this size it would cover another number or name or
// leave the picture; then the other side, and failing both only the number shows (the name is in the list below
// and appears on hover or focus)
function fitPins(box) {
  const pic = box.querySelector('.fbw-pic'); if (!pic || box.classList.contains('narrow')) return;
  const pins = [...pic.querySelectorAll('.fbpin')], P = pic.getBoundingClientRect(), placed = pins.map((b) => b.getBoundingClientRect());
  const hit = (a, b) => a.left < b.right + 3 && b.left < a.right + 3 && a.top < b.bottom + 2 && b.top < a.bottom + 2;
  for (const [k, b] of pins.entries()) {
    const want = b.dataset.want ?? (b.dataset.want = b.dataset.side), sp = b.querySelector('span');
    let ok = '';
    for (const side of want === 'l' ? ['l', 'r'] : ['r', 'l']) {
      b.dataset.side = side; const r = sp.getBoundingClientRect();
      if (r.left >= P.left && r.right <= P.right && placed.every((q, j) => j === k || !hit(r, q))) { ok = side; placed.push(r); break; }
    }
    b.dataset.side = ok;
  }
}
function fbAlt(box) {
  const what = PAGE === 'basics' ? fbBasicsKey() : 'explore:' + fbView + ':' + (selected?.name || '');
  if (what === fbKey && box.firstChild) return; fbKey = what;
  if (PAGE === 'basics') return fbBasics(box);
  const v = FBPICS.views.find((q) => q.id === fbView) || FBPICS.views[0];
  const sel = selected ? cardForNode(selected.name)?.id : null;
  box.innerHTML = `<div class="fb-card fbw"><div class="fbw-tabs" role="group" aria-label="Views of the airplane">${FBPICS.views.map((q) => `<button type="button" data-fbview="${q.id}" aria-pressed="${q.id === v.id}">${esc(q.name)}</button>`).join('')}</div>
    <div class="fbw-body"><figure class="fbw-fig"><div class="fbw-pic"><img src="${FBM}views/${v.id}.webp" alt="The Cessna 172S: ${esc(v.name.toLowerCase())}, with ${v.pins.length} parts labelled" width="1040" height="650">
      ${v.pins.map((q, k) => `<button type="button" class="fbpin" data-fbnode="${esc(q.node)}" data-side="${q.side || ''}" style="left:${q.x}%;top:${q.y}%" aria-pressed="${q.id === sel}" aria-label="${esc(q.name)}"><i>${k + 1}</i><span>${esc(q.name)}</span></button>`).join('')}</div>
      <figcaption>${touchFirst ? 'Tap' : 'Choose'} a number or a name in the list to read about that part. These are pictures of the same airplane, taken in 3D.</figcaption></figure>
    <ol class="fbw-key">${v.pins.map((q, k) => `<li><button type="button" data-fbnode="${esc(q.node)}" aria-pressed="${q.id === sel}"><i>${k + 1}</i>${esc(q.name)}</button></li>`).join('')}</ol></div></div>`;
  fbLayout();
}
function fbBasicsKey() { const st = basics?.state, inCard = !ui.panel.hidden && (ui.panel.querySelector('.qtext') || ui.panel.querySelector('.phead')); return inCard && st?.card ? `b:${st.mode}:${st.card}:${st.answer !== null}` : 'b:start'; }
function fbBasics(box) {
  const st = basics?.state, inCard = fbBasicsKey() !== 'b:start', card = inCard ? PARTS.find((p) => p.id === st.card) : null;
  if (!card) {
    box.innerHTML = `<div class="fb-card fbb"><figure><img src="${FBM}views/whole.webp" alt="The Cessna 172S parked on the ramp" width="1040" height="650"><figcaption>Study and Test still work without 3D: every part comes up in a picture taken from the same view the 3D airplane would show, with the part outlined in orange.</figcaption></figure></div>`;
  } else {
    const test = st.mode === 'test', named = !test || st.answer !== null;
    const demo = !test && card.demo ? `<p class="fb-need fb-card">The 3D view lets you move this part from the cockpit and watch it work. That part needs 3D: the picture shows it at rest. Retry 3D above, or carry on with the next part.</p>` : '';
    box.innerHTML = `<div class="fb-card fbb"><figure><img src="${FBM}parts/${card.id}.webp" alt="${test && !named ? 'The part this question is about, outlined in orange. Printed labels are hidden.' : `${esc(card.name)}, outlined in orange`}" width="640" height="${Math.round(640 / FBPICS.partAspect)}"><figcaption>${test ? (named ? `${esc(card.name)}, outlined in orange.` : 'Look at the part outlined in orange, then answer beside it. Printed labels are hidden, as in the 3D test.') : `${esc(card.name)}, outlined in orange.`}</figcaption></figure></div>${demo}`;
  }
  fbLayout();
}
document.addEventListener('click', (e) => {
  const v = e.target.closest('#fb3d [data-fbview]'), n = e.target.closest('#fb3d [data-fbnode]');
  if (v) { fbView = v.dataset.fbview; refreshFallback(); return; }
  if (n) { const node = n.dataset.fbnode; selectPart({ name: node, it: items.find((i) => i.node === node) || null, obj: null }); ui.panel.querySelector('#ptitle')?.focus({ preventScroll: true }); }
});
initFallback({ page: PAGE, stage: ui.stage, loading: ui.loading, host: document.body, cls: 'walk-fb', what: PAGE === 'basics' ? 'a picture of each part' : 'labelled pictures of the airplane', alt: fbAlt,
  onShow: () => { document.body.classList.add('no3d'); ui.hint.hidden = true; fbLayout(); requestAnimationFrame(fbLayout); } });
addEventListener('resize', fbLayout);

// ---------- for the automated checks ----------
window.__c172 = { rayCtor: THREE.Raycaster, cardForNode, get np() { return np; }, get basics() { return basics; }, rig, camera, scene, renderer, outline, composer, items, pick, goView, getIn, getOut, inspectEngine, exitInspect, fly, SPOTS, selectPart, showControls, closePanel, highlight, setLabels, get labelNodes() { return labelNodes; },
  get move() { return move; }, setT: (f) => { if (move) move.t = f * move.T; }, finishMove: () => { while (move) { move.t = move.T; stepMove(0); } }, get seatedHere() { return seatedHere; }, locCheck: (nodes, at) => { const { cv, rings } = locPartImage(nodes, at), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let lit = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) lit++; return { lit: lit / (LOC.k * LOC.k), rings, w: LOC.w, h: LOC.h }; }, get panelOwner() { return panelOwner; }, get outlined() { return outline.selectedObjects; }, get vo() { return vo; }, col, PARTS };
