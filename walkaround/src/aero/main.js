// Section 3, How Airplanes Fly (aero/): the Cessna 172S from Blender in flight, in one shared scene.
// The airplane stays at the centre of its own little world; the sky, the land and the clouds slide past it, and a lesson
// only changes what the airplane is doing (speed, power, attitude, flight path, controls, flaps) and which evidence is
// drawn on it (force arrows, lines, labels, a diagram card, a few instruments). The camera only moves when a step needs
// a different angle, and then quickly.
import * as THREE from 'three';
import { loadPlane2 } from '../plane2.js';
import { buildSky, HAZE, SUN_DIR } from '../cockpit/sky.js';
import { buildGround } from '../cockpit/ground.js';
import { buildClouds } from '../cockpit/clouds.js';
import { clamp, lerp } from '../util.js';
import { createUI } from './ui.js';

const $ = (s) => document.querySelector(s);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const D2R = Math.PI / 180, KT = 0.514444;
const MODELS = window.__AA_MODELS || '../walkaround/models/';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const AGL = 900;                       // about 3,000 ft above the farmland

// ---------- renderer and the two scenes (kilometres of world, then metres of airplane) ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.autoClear = false;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
$('#stage').appendChild(renderer.domElement);
const outside = new THREE.Scene(), inside = new THREE.Scene();
outside.fog = new THREE.FogExp2(HAZE, 5.5e-5);
inside.fog = new THREE.Fog(HAZE, 600, 5200);
const farCam = new THREE.PerspectiveCamera(35, 1, 1.5, 90000), nearCam = new THREE.PerspectiveCamera(35, 1, 0.08, 6000);

const sky = buildSky(); outside.add(sky);
const ground = buildGround(AGL, [-2395, 1792]); outside.add(ground.mesh);
const clouds = buildClouds(AGL, 1); outside.add(clouds.group);
outside.add(new THREE.HemisphereLight('#CFE3FF', '#7C8A5A', 0.9));
const sunOut = new THREE.DirectionalLight('#FFF1DC', 2.4); sunOut.position.copy(SUN_DIR).multiplyScalar(1000); outside.add(sunOut);
const envScene = new THREE.Scene(); envScene.add(buildSky({ cirrus: false }));
const envGround = new THREE.Mesh(new THREE.CircleGeometry(3000, 32), new THREE.MeshBasicMaterial({ color: '#86826F' })); envGround.rotation.x = -Math.PI / 2; envGround.position.y = -60; envScene.add(envGround);
{ const pm = new THREE.PMREMGenerator(renderer); inside.environment = pm.fromScene(envScene, 0.02).texture; pm.dispose(); }
inside.add(new THREE.HemisphereLight('#E2E8EE', '#8E9A7A', 0.85));
const sun = new THREE.DirectionalLight('#FFF1DC', 3.0); sun.position.copy(SUN_DIR).multiplyScalar(30); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02;
Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 5, far: 70 }); inside.add(sun, sun.target);

// ---------- the airplane: `craft` turns about the centre of gravity (approximate, near the wing's front spar) ----------
// Model axes: nose toward +x, right wing toward +z, up +y. Attitude: heading (yaw) about y, pitch about z, bank about x.
const craft = new THREE.Group(); craft.name = 'craft'; inside.add(craft);
const PIVOT = V(-2.75, 1.45, 0);                  // 2.75 m aft of the spinner, 1.45 m above the ramp in model build coordinates
let np = null, disc = null;
const box = {};                                    // part boxes in craft coordinates, measured once the model loads

// ---------- the runway world, for ground effect and the wake lesson ----------
function texCanvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const runway = new THREE.Group(); runway.visible = false; inside.add(runway);
const grassTex = texCanvas(256, 256, (g, w, h) => { g.fillStyle = '#7D9A55'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${40 + Math.random() * 40},${70 + Math.random() * 50},${20 + Math.random() * 30},.35)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
grassTex.wrapS = grassTex.wrapT = THREE.RepeatWrapping; grassTex.repeat.set(400, 400);
const grass = new THREE.Mesh(new THREE.PlaneGeometry(12000, 12000), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 })); grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; runway.add(grass);
const rwyTex = texCanvas(512, 64, (g, w, h) => { g.fillStyle = '#4E5254'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1800; i++) { const v = 60 + Math.random() * 40; g.fillStyle = `rgba(${v},${v},${v},.35)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 1); } g.fillStyle = '#F2F2EC'; g.fillRect(0, 30, 300, 4); g.fillRect(0, 2, w, 2); g.fillRect(0, h - 4, w, 2); });
rwyTex.wrapS = THREE.RepeatWrapping; rwyTex.repeat.set(1, 1);
const RWY_LEN = 3000, RWY_W = 30;
const rwy = new THREE.Mesh(new THREE.PlaneGeometry(RWY_LEN, RWY_W), new THREE.MeshStandardMaterial({ map: rwyTex, roughness: 0.95 })); rwy.rotation.x = -Math.PI / 2; rwy.position.y = 0.02; rwy.receiveShadow = true; runway.add(rwy);
rwyTex.repeat.set(RWY_LEN / 60, 1);

// ---------- a larger airplane for the wake lesson: a simple twin-jet airliner, drawn to about 36 m span ----------
function buildJet() {
  const g = new THREE.Group(), white = new THREE.MeshStandardMaterial({ color: '#F1F3F5', roughness: 0.45, metalness: 0.1 }), blue = new THREE.MeshStandardMaterial({ color: '#2B5C9A', roughness: 0.5 }), grey = new THREE.MeshStandardMaterial({ color: '#9AA3AA', roughness: 0.6 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(2.0, 32, 8, 20), white); body.rotation.z = Math.PI / 2; g.add(body);
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(2.03, 2.03, 30, 20, 1, true, Math.PI * 0.42, Math.PI * 0.16), blue); stripe.rotation.z = Math.PI / 2; g.add(stripe);
  const wingShape = new THREE.Shape(); wingShape.moveTo(0, 0); wingShape.lineTo(-7, 17); wingShape.lineTo(-9.5, 17); wingShape.lineTo(-6.5, 0); wingShape.lineTo(0, 0);
  for (const s of [1, -1]) {
    const w = new THREE.Mesh(new THREE.ExtrudeGeometry(wingShape, { depth: 0.35, bevelEnabled: false }), white); w.rotation.x = -Math.PI / 2 * s; w.position.set(3, -0.9, 0); if (s < 0) w.rotation.x = Math.PI / 2; g.add(w);
    const eng = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.0, 4.2, 18), grey); eng.rotation.z = Math.PI / 2; eng.position.set(2.5, -1.9, s * 6); g.add(eng);
    const tail = new THREE.Shape(); tail.moveTo(0, 0); tail.lineTo(-3, 6.2); tail.lineTo(-4.6, 6.2); tail.lineTo(-3.4, 0); tail.lineTo(0, 0);
    const t = new THREE.Mesh(new THREE.ExtrudeGeometry(tail, { depth: 0.2, bevelEnabled: false }), white); t.rotation.x = s > 0 ? -Math.PI / 2 : Math.PI / 2; t.position.set(-13, 0.4, 0); g.add(t);
  }
  const fin = new THREE.Shape(); fin.moveTo(0, 0); fin.lineTo(-4.5, 7.5); fin.lineTo(-7, 7.5); fin.lineTo(-5.5, 0); fin.lineTo(0, 0);
  const f = new THREE.Mesh(new THREE.ExtrudeGeometry(fin, { depth: 0.25, bevelEnabled: false }), blue); f.position.set(-12, 1.2, -0.12); g.add(f);
  g.userData.tips = [V(-4.5, -0.75, 17.2), V(-4.5, -0.75, -17.2)];
  return g;
}
const jet = buildJet(); jet.visible = false; inside.add(jet);

// ---------- wingtip vortices: spiralling markers, drawn as an illustration ----------
const dotTex = texCanvas(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
function makeVortexPair(n = 900) {
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ map: dotTex, size: 0.6, color: '#BFE8F2', transparent: true, opacity: 0.85, depthWrite: false, sizeAttenuation: true });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 6; pts.visible = false;
  const seed = Array.from({ length: n }, (_, i) => ({ side: i % 2 ? 1 : -1, a: Math.random(), th: Math.random() * Math.PI * 2, rr: 0.35 + Math.random() * 0.65 }));
  return { pts, seed, cfg: null };
}
const vtx = makeVortexPair(1400); inside.add(vtx.pts);
// cfg: { tips: () => [Vector3 left, Vector3 right] (world), back: length behind (m), sink: drop at the end (m), drift: sideways at the end (m),
//        spread: extra outward drift at the end (m), radius: core size (m), spin: rad/s, speed: how fast markers stream back (0-1 per s) }
function stepVortex(v, dt, t) {
  const c = v.cfg; v.pts.visible = !!c; if (!c) return;
  v.pts.material.size = c.size || 0.6; v.pts.material.opacity = c.opacity ?? 0.85;
  const [L, R] = c.tips(), pos = v.pts.geometry.attributes.position.array;
  v.seed.forEach((s, i) => {
    s.a = (s.a + dt * (c.speed ?? 0.12)) % 1; const a = s.a, tip = s.side < 0 ? L : R;
    // seen from behind, each vortex turns so the air goes up outside the tip and down inside it
    const th = s.th + (c.spin ?? 6) * t * -s.side, r = (c.radius ?? 0.8) * s.rr * (0.5 + a);
    const out = (c.spread ?? 0) * a * s.side;
    pos[i * 3] = tip.x - a * c.back; pos[i * 3 + 1] = tip.y - a * (c.sink ?? 0) + r * Math.sin(th); pos[i * 3 + 2] = tip.z + a * (c.drift ?? 0) + out + r * Math.cos(th);
  });
  v.pts.geometry.attributes.position.needsUpdate = true;
}

// ---------- evidence drawn on the airplane: arrows, rods (lines) and labels; always drawn on top ----------
const overlay = new THREE.Group(); overlay.renderOrder = 20; inside.add(overlay);
const mat = (color, op = 0.95) => new THREE.MeshBasicMaterial({ color, depthTest: false, depthWrite: false, transparent: true, opacity: op, fog: false });
const UP = V(0, 1, 0);
class Arrow {
  constructor(color, w = 0.07) {
    this.g = new THREE.Group(); this.w = w;
    this.shaft = new THREE.Mesh(new THREE.CylinderGeometry(w, w, 1, 10), mat(color)); this.head = new THREE.Mesh(new THREE.ConeGeometry(w * 3, w * 7, 14), mat(color));
    this.shaft.renderOrder = this.head.renderOrder = 21; this.g.add(this.shaft, this.head); overlay.add(this.g); this.tip = V();
  }
  set(from, dir, len) {
    const d = dir.clone().normalize(), L = Math.max(len, this.w * 8), hl = this.w * 7;
    this.g.visible = len > 0.02; this.g.position.copy(from); this.g.quaternion.setFromUnitVectors(UP, d);
    this.shaft.scale.y = L - hl; this.shaft.position.y = (L - hl) / 2; this.head.position.y = L - hl / 2;
    this.tip.copy(from).addScaledVector(d, L);
  }
  dispose() { overlay.remove(this.g); this.g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); }
}
class Rod {
  constructor(color, w = 0.035, dashed = false) { this.g = new THREE.Group(); this.color = color; this.w = w; this.dashed = dashed; this.segs = []; overlay.add(this.g); }
  set(a, b) {
    const L = a.distanceTo(b), n = this.dashed ? Math.max(1, Math.round(L / (this.w * 14))) : 1;
    while (this.segs.length < n) { const m = new THREE.Mesh(new THREE.CylinderGeometry(this.w, this.w, 1, 8), mat(this.color)); m.renderOrder = 21; this.g.add(m); this.segs.push(m); }
    const d = b.clone().sub(a).normalize(), q = new THREE.Quaternion().setFromUnitVectors(UP, d);
    this.segs.forEach((m, i) => {
      m.visible = i < n; if (!m.visible) return;
      const s0 = i / n, len = (this.dashed ? 0.55 : 1) / n * L;
      m.scale.y = len; m.quaternion.copy(q); m.position.copy(a).addScaledVector(d, s0 * L + len / 2);
    });
  }
  dispose() { overlay.remove(this.g); this.g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); }
}

// ---------- the flight: one state drives the airplane, the world, the instruments and the evidence ----------
const sim = {
  ias: 100, thr: 0.6, pitch: 2.5, path: 0, bank: 0, yaw: 0, alt: 3500, vsi: 0, g: 1, aoa: 2.5, ball: 0, shake: 0,
  yoke: 0, roll: 0, rud: 0, trim: 0, flaps: 0, env: 'cruise', wheels: 0,   // wheels: height of the wheels above the runway (m)
  speedScale: 1, tick: null, extra: {},
};
const P = { craft, sim, V, D2R, KT };
function applyControls() {
  if (!np) return;
  np.set('yoke_pitch', sim.yoke); np.set('yoke_roll', sim.roll); np.set('rudder', sim.rud); np.set('flaps', sim.flaps); np.set('trim', sim.trim); np.set('throttle', sim.thr);
}
// the airplane's own axes in the world, for arrows and lines
const q = new THREE.Quaternion(), eul = new THREE.Euler();
function attitude() { eul.set(sim.bank * D2R, -sim.yaw * D2R, sim.pitch * D2R, 'YZX'); q.setFromEuler(eul); return q; }
const ax = { fwd: V(1, 0, 0), up: V(0, 1, 0), right: V(0, 0, 1) };
function axes() { const a = attitude(); ax.fwd.set(1, 0, 0).applyQuaternion(a); ax.up.set(0, 1, 0).applyQuaternion(a); ax.right.set(0, 0, 1).applyQuaternion(a); return ax; }
// the direction of flight: the flight path angle `path` above the horizon, along the heading
function pathDir() { const h = -sim.yaw * D2R, p = sim.path * D2R; return V(Math.cos(p) * Math.cos(h), Math.sin(p), -Math.cos(p) * Math.sin(h)); }
// a point on the airplane in model build coordinates (s aft of the spinner, h above the ramp, r right) to the world now
function onPlane(s, h, r) { return V(-s, h, r).sub(PIVOT).applyQuaternion(attitude()).add(craft.position); }

// ---------- the camera: framed so the airplane sits in the open space beside the panel and the cards ----------
// Views: from = direction from the subject to the camera, at = the subject (in the world, the airplane at the origin),
// r = how much to fit (m), d = distance (m). A view that moves with the airplane can be a function.
const VIEWS = {
  hero: { from: [0.62, 0.2, -0.76], at: [-1.2, 0.1, 0], r: 6.4, d: 34 },
  side: { from: [0, 0.03, 1], at: [-1.4, 0.2, 0], r: 6.2, d: 40 },
  wing: { from: [0.02, 0.03, 1], at: () => onPlane(3.0, 2.0, 5.3).toArray(), r: 2.6, d: 16 },
  rear: { from: [-1, 0.13, 0], at: [-1, 0.4, 0], r: 6.4, d: 38 },
  tail: { from: [-0.7, 0.42, -0.58], at: () => onPlane(7.2, 1.35, 0).toArray(), r: 3.3, d: 16 },
  trim: { from: [-0.55, 0.62, 0.56], at: () => (box.trimTab ? box.trimTab.clone().applyQuaternion(attitude()).toArray() : onPlane(7.9, 1.15, 1.1).toArray()), r: 1.0, d: 6 },
  top: { from: [-0.42, 1, 0.001], at: [-1.2, 0, 0], r: 6.6, d: 40 },
  toprear: { from: [-0.86, 0.5, 0.001], at: [-0.6, 0.6, 0], r: 6.8, d: 34 },
  flap: { from: [-0.6, 0.16, 0.79], at: () => (box.flapR ? box.flapR.clone().applyQuaternion(attitude()).toArray() : onPlane(3.6, 2.0, 2.6).toArray()), r: 2.6, d: 13 },
  runway: { from: [0, 0.1, 1], at: () => [-1.4, Math.max(-1.6, -0.6 - sim.wheels * 0.35), 0], r: 8.5, d: 44 },
  wakeRear: { from: [-1, 0.18, 0.0001], at: () => [70, sim.extra.jetY ?? 6, 0], r: 34, d: 150 },
  wakeSide: { from: [0.02, 0.05, 1], at: () => [35, (sim.extra.jetY ?? 6) - 6, 0], r: 125, d: 430 },
};
const cam = { from: V(0.62, 0.2, -0.76).normalize(), at: V(-1.2, 0.1, 0), r: 6.4, d: 34, view: 'hero', tw: null, orbit: { yaw: 0, pitch: 0 } };
const viewVec = (v) => { const a = typeof v.at === 'function' ? v.at() : v.at; return { from: V(...v.from).normalize(), at: V(...a), r: v.r, d: v.d }; };
function setView(name, { instant = false } = {}) {
  if (!VIEWS[name]) return;
  if (name === cam.view && !cam.tw) return;                     // two steps on the same view: the camera stays put
  const to = viewVec(VIEWS[name]);
  cam.orbit.yaw = cam.orbit.pitch = 0;
  if (instant || reduced) { Object.assign(cam, { from: to.from, at: to.at, r: to.r, d: to.d, view: name, tw: null }); return; }
  const ang = cam.from.angleTo(to.from), move = cam.at.distanceTo(to.at) / Math.max(cam.r, to.r), zoom = Math.abs(Math.log(to.r / cam.r));
  // a quick move: about 0.4 s for a small change, never more than about 1.3 s for the biggest turn around the airplane
  const T = clamp(0.38 + 0.42 * ang + 0.25 * Math.min(2, move) + 0.25 * Math.min(2, zoom), 0.38, 1.3);
  cam.tw = { t: 0, T, a: { from: cam.from.clone(), at: cam.at.clone(), r: cam.r, d: cam.d }, name };
  cam.view = name;
}
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const free = { x: 0, y: 0, w: 1, h: 1 };
function freeRect() {
  // the part of the window not covered by the panel, the title, the instruments and the diagram card
  const W = innerWidth, H = innerHeight; let x0 = 0, y0 = 0, x1 = W, y1 = H;
  const pan = $('#panel'), start = $('#start'), inset = $('#inset'), title = $('#title');
  const phone = W <= 760;
  for (const el of [pan, start]) { if (el.hidden) continue; const r = el.getBoundingClientRect(); if (r.width < 2) continue; if (!phone && r.left > W * 0.45) x1 = Math.min(x1, r.left - 8); else y1 = Math.min(y1, r.top - 8); }
  const t = title.getBoundingClientRect(); y0 = Math.max(y0, t.bottom + 6);
  for (const el of [$('#gauges'), $('#cond')]) { if (el.hidden) continue; const r = el.getBoundingClientRect(); if (r.top > H * 0.5) y1 = Math.min(y1, r.top - 4); else y0 = Math.max(y0, r.bottom + 4); }
  if (!inset.hidden) {
    // beside the card or below it: whichever leaves the airplane more room
    const r = inset.getBoundingClientRect(), size = (w, h) => Math.min(w, h * 1.25);
    const side = phone ? -1 : size(x1 - r.right - 6, y1 - y0), below = size(x1 - x0, y1 - r.bottom - 6);
    if (side > below) x0 = Math.max(x0, r.right + 6); else y0 = Math.max(y0, r.bottom + 6);
  }
  if (x1 - x0 < 160) { x0 = 0; x1 = W; } if (y1 - y0 < 120) { y0 = Math.min(y0, H * 0.25); y1 = Math.max(y1, y0 + 120); }
  Object.assign(free, { x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
}
const _p = V();
function placeCamera(dt) {
  if (cam.tw) {
    const tw = cam.tw; tw.t = Math.min(tw.T, tw.t + dt); const k = ease(tw.t / tw.T), to = viewVec(VIEWS[tw.name]);
    cam.from.copy(tw.a.from).lerp(to.from, k).normalize(); cam.at.copy(tw.a.at).lerp(to.at, k); cam.r = lerp(tw.a.r, to.r, k); cam.d = lerp(tw.a.d, to.d, k);
    if (tw.t >= tw.T) cam.tw = null;
  } else if (typeof VIEWS[cam.view].at === 'function') { const to = viewVec(VIEWS[cam.view]); cam.at.lerp(to.at, Math.min(1, dt * 8)); }
  // the student may drag to look around a little; the view springs back slowly when they let go
  const o = cam.orbit, f = cam.from.clone();
  if (o.yaw || o.pitch) { f.applyAxisAngle(UP, o.yaw); const side = V().crossVectors(UP, f).normalize(); if (side.lengthSq() > 0.5) f.applyAxisAngle(side, -o.pitch); f.normalize(); }
  if (!drag) { o.yaw *= Math.exp(-dt * 0.6); o.pitch *= Math.exp(-dt * 0.6); if (Math.abs(o.yaw) < 1e-4) o.yaw = 0; if (Math.abs(o.pitch) < 1e-4) o.pitch = 0; }
  const shake = sim.shake ? V((Math.random() - 0.5), (Math.random() - 0.5), (Math.random() - 0.5)).multiplyScalar(sim.shake * 0.02 * cam.r) : V();
  _p.copy(cam.at).addScaledVector(f, cam.d);
  // fit the subject into the open rectangle: a virtual frame centred on it, and a field of view that makes r fill ~40% of it
  const W = innerWidth, H = innerHeight, cx = free.x + free.w / 2, cy = free.y + free.h / 2;
  const Wf = 2 * Math.max(cx, W - cx), Hf = 2 * Math.max(cy, H - cy), ox = Wf / 2 - cx, oy = Hf / 2 - cy;
  const minDim = Math.min(free.w, free.h * 1.25), focal = (0.43 * minDim * cam.d) / cam.r, fov = clamp((2 * Math.atan(Hf / 2 / focal)) / D2R, 6, 85);
  for (const c of [farCam, nearCam]) {
    c.position.copy(_p).add(shake); c.up.set(0, 1, 0); c.lookAt(cam.at.clone().add(shake));
    c.fov = fov; c.aspect = Wf / Hf; c.setViewOffset(Wf, Hf, ox, oy, W, H); c.updateProjectionMatrix();
  }
}
// drag to look around (a little), on the 3D view only
let drag = null;
renderer.domElement.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; renderer.domElement.setPointerCapture(e.pointerId); });
renderer.domElement.addEventListener('pointermove', (e) => { if (!drag) return; const o = cam.orbit; o.yaw = clamp(o.yaw - (e.clientX - drag.x) * 0.006, -1.1, 1.1); o.pitch = clamp(o.pitch + (e.clientY - drag.y) * 0.005, -0.5, 0.6); drag.x = e.clientX; drag.y = e.clientY; });
const endDrag = () => { drag = null; }; renderer.domElement.addEventListener('pointerup', endDrag); renderer.domElement.addEventListener('pointercancel', endDrag);

// ---------- labels on the 3D scene (HTML, positioned every frame) ----------
const labelsEl = $('#labels'); const labels = new Map();
function setLabel(key, { text, color = '#18232B', at, sub = '', dx = 0, dy = 0 } = {}) {
  let L = labels.get(key);
  if (!text) { if (L) { L.el.remove(); labels.delete(key); } return; }
  if (!L) { const el = document.createElement('div'); el.className = 'lbl'; labelsEl.appendChild(el); L = { el }; labels.set(key, L); }
  L.el.innerHTML = `${text}${sub ? `<small>${sub}</small>` : ''}`; L.el.style.background = color; Object.assign(L, { at, dx, dy });
}
const _v = V();
function drawLabels() {
  for (const L of labels.values()) {
    const p = typeof L.at === 'function' ? L.at() : L.at; if (!p) { L.el.hidden = true; continue; }
    _v.copy(p).project(nearCam); const vis = _v.z < 1 && Math.abs(_v.x) < 1.05 && Math.abs(_v.y) < 1.05; L.el.hidden = !vis; if (!vis) continue;
    L.el.style.transform = `translate(${(_v.x * 0.5 + 0.5) * innerWidth + L.dx}px, ${(-_v.y * 0.5 + 0.5) * innerHeight + L.dy}px) translate(-50%,-50%)`;
  }
}

// ---------- what a lesson step can do (the UI module calls these) ----------
const things = new Map();          // key -> { kind, obj, update() }
function clearThings() { for (const t of things.values()) t.obj.dispose(); things.clear(); for (const k of [...labels.keys()]) setLabel(k, {}); }
const A = {
  sim, P, VIEWS,
  get np() { return np; },
  view: (name, o) => setView(name, o),
  get viewName() { return cam.view; },
  env(name) {
    sim.env = name;
    const low = name === 'runway';
    runway.visible = low; ground.mesh.visible = !low; jet.visible = name === 'wake';
    clouds.group.visible = true;
  },
  reset() {
    clearThings(); sim.tick = null; vtx.cfg = null; sim.extra = {}; sim.shake = 0; sim.speedScale = 1;
    Object.assign(sim, { yoke: 0, roll: 0, rud: 0, trim: 0, flaps: 0, thr: 0.6, ias: 100, pitch: 2.5, path: 0, bank: 0, yaw: 0, vsi: 0, g: 1, ball: 0, aoa: 2.5, wheels: 0 });
    A.env('cruise'); craft.position.set(0, 0, 0);
  },
  // an arrow: from() and dir() give world vectors, len() its length in metres; label shown at its tip
  arrow(key, { color, from, dir, len, label, sub, dx = 0, dy = 0, w } = {}) {
    things.get(key)?.obj.dispose(); things.delete(key);
    if (!color) { setLabel(key, {}); return; }
    const a = new Arrow(color, w); const t = { obj: a, update: () => { const f = from(), d = dir(); a.set(f, d, len()); } };
    t.update(); things.set(key, t);
    if (label) setLabel(key, { text: label, sub: typeof sub === 'function' ? '' : sub, color, at: () => (a.g.visible ? a.tip.clone().addScaledVector(dir().normalize(), 0.45) : null), dx, dy });
    if (typeof sub === 'function') t.sub = sub, t.label = label, t.color = color;
  },
  rod(key, { color, a, b, dashed = false, w, label, at, dx = 0, dy = 0 } = {}) {
    things.get(key)?.obj.dispose(); things.delete(key);
    if (!color) { setLabel(key, {}); return; }
    const r = new Rod(color, w, dashed); const t = { obj: r, update: () => r.set(a(), b()) }; t.update(); things.set(key, t);
    if (label) setLabel(key, { text: label, color, at: at || b, dx, dy });
  },
  label: setLabel,
  vortex(cfg) { vtx.cfg = cfg; },
  onPlane, pathDir, axes, attitude, box,
  jet,
  tipsCessna: () => [onPlane(3.0, 2.0, -5.45), onPlane(3.0, 2.0, 5.45)],
  set(o) { Object.assign(sim, o); applyControls(); },
  // per-frame script for the current step; return nothing
  tick(fn) { sim.tick = fn; },
  freeRect: () => ({ ...free }),
  project(p) { _v.copy(p).project(nearCam); return { x: (_v.x * 0.5 + 0.5) * innerWidth, y: (-_v.y * 0.5 + 0.5) * innerHeight, on: _v.z < 1 }; },
  get moving() { return !!cam.tw; },
  finishCamera() { if (cam.tw) { cam.tw.t = cam.tw.T; placeCamera(0); } },
};

// ---------- loop ----------
const clock = new THREE.Clock(); let t = 0, frames = 0;
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.1); t += dt;
  if (sim.tick) sim.tick(dt, sim, t);
  applyControls();
  // attitude, plus a light buffet when a step asks for it
  craft.quaternion.copy(attitude());
  if (sim.shake) craft.rotateX((Math.random() - 0.5) * sim.shake * 0.02).rotateZ((Math.random() - 0.5) * sim.shake * 0.015);
  // the world slides past at the airplane's speed (true airspeed close enough to indicated at these heights)
  const v = sim.ias * KT * sim.speedScale;
  if (sim.env !== 'runway') {
    ground.uniforms.uOff.value.x += v * Math.cos(sim.path * D2R) * dt;
    ground.mesh.position.y = -AGL + (sim.alt - 3500) * 0;   // altitude changes show on the altimeter; the land stays put
    clouds.step(dt * v, ground.uniforms.uSh.value, nearCam.position);
  } else {
    runway.position.y = -1.45 - sim.wheels;
    rwyTex.offset.x = (rwyTex.offset.x + (v * dt) / 60) % 1; grassTex.offset.x = (grassTex.offset.x + (v * dt) / 30) % 1;
    clouds.step(dt * v, ground.uniforms.uSh.value, nearCam.position);
  }
  sky.position.copy(farCam.position);
  if (np) {
    np.step(dt, t); np.P.prop_angle = 0;
    // the model hangs the trim tab on the airframe; carry it with the right elevator so it stays on its trailing edge
    if (tabFollow) { const { tab, elev, restInv } = tabFollow; elev.updateMatrix(); tab.updateMatrix(); tab.matrix.premultiply(_m4.multiplyMatrices(elev.matrix, restInv)); tab.matrixWorldNeedsUpdate = true; }
    if (disc) { disc.material.opacity = sim.thr > 0.02 ? 0.55 : 0.15; disc.rotation.x = (disc.rotation.x - dt * 1.3) % (Math.PI * 2); }
  }
  for (const th of things.values()) { th.update(); if (th.sub) { const L = labels.get([...things.entries()].find(([, x]) => x === th)?.[0]); if (L) L.el.innerHTML = `${th.label}<small>${th.sub()}</small>`; } }
  stepVortex(vtx, dt, t);
  freeRect(); placeCamera(dt);
  sun.position.copy(SUN_DIR).multiplyScalar(30); sun.target.position.set(0, 0, 0);
  renderer.clear(); renderer.render(outside, farCam); renderer.clearDepth(); renderer.render(inside, nearCam);
  drawLabels(); ui?.frame(dt);
  frames++;
}
function resize() { renderer.setSize(innerWidth, innerHeight, false); }
addEventListener('resize', resize); resize();

let ui = null, tabFollow = null; const _m4 = new THREE.Matrix4();
frame();
loadPlane2({ base: MODELS, keep: ['Propeller', 'Elevator_Trim_Tab', 'Flap_R', 'Flap_L'] }).then((m) => {
  np = m; craft.add(np.group); np.group.position.copy(PIVOT).negate();
  np.group.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
  // engine running, fuel on, master on: the propeller becomes a faint spinning disc
  Object.assign(np.T, { master: 1, mixture: 1, fuel_L: 20, fuel_R: 20, ignition: 3 }); Object.assign(np.P, { master: 1, mixture: 1, fuel_L: 20, fuel_R: 20, ignition: 3 });
  np.eng.running = true;
  craft.updateMatrixWorld(true);
  const prop = np.byName('Propeller');
  if (prop) {
    const b = np.partBox('Propeller'), c = b.getCenter(V()); prop.visible = false; craft.worldToLocal(c);
    const dt2 = texCanvas(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 20, 128, 128, 128); gr.addColorStop(0, 'rgba(30,32,34,.22)'); gr.addColorStop(0.55, 'rgba(30,32,34,.09)'); gr.addColorStop(0.97, 'rgba(30,32,34,.05)'); gr.addColorStop(1, 'rgba(30,32,34,0)'); g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); });
    disc = new THREE.Mesh(new THREE.CircleGeometry(0.965, 64), new THREE.MeshBasicMaterial({ map: dt2, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
    disc.rotation.y = Math.PI / 2; disc.position.copy(c); craft.add(disc);
  }
  { const tab = np.byName('Elevator_Trim_Tab'), elev = np.byName('Elevator_R');
    if (tab && elev && tab.parent === elev.parent) { elev.updateMatrix(); tab.matrixAutoUpdate = false; tabFollow = { tab, elev, restInv: elev.matrix.clone().invert() }; } }
  const cbox = (n) => { const b = np.partBox(n); if (b.isEmpty()) return null; const c = b.getCenter(V()); return craft.worldToLocal(c); };
  box.trimTab = cbox('Elevator_Trim_Tab'); box.flapR = cbox('Flap_R'); box.flapL = cbox('Flap_L');
  box.elevator = cbox('Elevator_R'); box.rudder = cbox('Rudder'); box.aileronL = cbox('Aileron_L'); box.aileronR = cbox('Aileron_R');
  // the stall-warning horn, buffet and labels are added by the lessons; the UI takes over from here
  ui = createUI(A);
  setView('hero', { instant: true });
  renderer.compile(outside, farCam); renderer.compile(inside, nearCam);
  requestAnimationFrame(() => { $('#loading').classList.add('done'); setTimeout(() => ($('#loading').hidden = true), 600); });
}).catch((e) => { console.error(e); $('#loading div').textContent = 'The airplane did not load. Check your connection and reload the page.'; });

// ---------- for the automated checks ----------
window.__aero = { A, sim, cam, VIEWS, get ui() { return ui; }, get np() { return np; }, craft, things, labels, free, nearCam, farCam, renderer, jet, vtx, runway, get frames() { return frames; }, setView, placeCamera };
