// Section 3, How Airplanes Fly (aero/): the Cessna 172S from Blender in flight, in one shared scene.
// The airplane stays at the centre of the picture and has a real position, height and heading over one landscape
// (world.js: an airport in a farmed valley); the land, the airport and the clouds move past it, and a lesson
// only changes what the airplane is doing (speed, power, attitude, flight path, controls, flaps) and which evidence is
// drawn on it (force arrows, lines, labels, a diagram card, a few instruments). The camera only moves when a step needs
// a different angle, and then quickly.
import * as THREE from 'three';
import { loadPlane2 } from '../plane2.js';
import { HAZE } from '../cockpit/sky.js';
import { buildWorld, envSky, RWY, FIELD_FT, wrap } from './world.js';
import { clamp, lerp } from '../util.js';
import { createUI } from './ui.js';
import { makeRenderer, trackLoads, initFallback, threeReady, fail as fail3d, isFallback } from '../fallback3d.js';
import FBP from './fb-pics.json';
import { startRec } from './rec.js';

const $ = (s) => document.querySelector(s);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const D2R = Math.PI / 180, KT = 0.514444;
const MODELS = window.__AA_MODELS || '../walkaround/models/';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const AGL = 900;                       // about 3,000 ft above the farmland
// ?rec=1: recording mode for the course videos (rec.js). No clock and no animation loop: window.__demo.seek(t) steps the
// lesson at a fixed 1/30 s, so every recorded frame is exact. rec.orbit/zoom/rect let a shot hold a camera angle.
const REC = /[?&]rec=1(&|$)/.test(location.search);
const rec = { orbit: null, zoom: 1, rect: null };
let quiet = false;                     // true: advance the lesson without drawing (stepping to a still)

// ---------- renderer and the two scenes (kilometres of world, then metres of airplane) ----------
// the drawing buffer is kept so that the last picture can be copied for a cross-dissolve when the scene jumps
trackLoads();
// the real renderer, or (no WebGL here) a stand-in that draws nothing: the lessons still run, and pictures of each step
// (models/fb/aero, capture-aero-fb.cjs) take the airplane's place (fbAlt below)
const renderer = makeRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.autoClear = false;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
$('#stage').appendChild(renderer.domElement);
const outside = new THREE.Scene(), inside = new THREE.Scene();
outside.fog = new THREE.FogExp2(HAZE, 5.5e-5);
inside.fog = new THREE.Fog(HAZE, 600, 5200);
const farCam = new THREE.PerspectiveCamera(35, 1, 1.5, 90000), nearCam = new THREE.PerspectiveCamera(35, 1, 0.08, 6000);

const world = buildWorld(); outside.add(world.group, world.sky);
const sky = world.sky, clouds = world.clouds;
outside.add(new THREE.HemisphereLight('#CFE3FF', '#7C8A5A', 0.9));
const sunOut = new THREE.DirectionalLight('#FFF1DC', 2.4); outside.add(sunOut);
const envScene = new THREE.Scene(); envScene.add(envSky());
const envGround = new THREE.Mesh(new THREE.CircleGeometry(3000, 32), new THREE.MeshBasicMaterial({ color: '#7F8A5E' })); envGround.rotation.x = -Math.PI / 2; envGround.position.y = -60; envScene.add(envGround);
{ const pm = new THREE.PMREMGenerator(renderer); inside.environment = pm.fromScene(envScene, 0.02).texture; pm.dispose(); }
inside.add(new THREE.HemisphereLight('#E2E8EE', '#8E9A7A', 0.85));
const sun = new THREE.DirectionalLight('#FFF1DC', 3.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02;
Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 5, far: 70 }); inside.add(sun, sun.target);

// ---------- the airplane: `craft` turns about the centre of gravity (approximate, near the wing's front spar) ----------
// Model axes: nose toward +x, right wing toward +z, up +y. Attitude: heading (yaw) about y, pitch about z, bank about x.
const craft = new THREE.Group(); craft.name = 'craft'; inside.add(craft);
const PIVOT = V(-2.75, 1.45, 0);                  // 2.75 m aft of the spinner, 1.45 m above the ramp in model build coordinates
let np = null, disc = null;
const box = {};                                    // part boxes in craft coordinates, measured once the model loads

function texCanvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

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
  // landing gear, shown when it is near the runway
  const gear = new THREE.Group(), dark = new THREE.MeshStandardMaterial({ color: '#2A2D30', roughness: 0.8 });
  for (const [x, z] of [[13.5, 0], [-1.5, 2.9], [-1.5, -2.9]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.3, 8), grey); leg.position.set(x, -2.9, z); gear.add(leg);
    for (const s of [0.32, -0.32]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.36, 14), dark); w.rotation.x = Math.PI / 2; w.position.set(x, -4.0, z + s); gear.add(w); }
  }
  g.add(gear); g.userData.gear = gear;
  g.userData.tips = [V(-4.5, -0.75, 17.2), V(-4.5, -0.75, -17.2)];
  return g;
}
const jet = buildJet(); jet.visible = false; inside.add(jet);

// ---------- markers for moving air (vortices, airflow): a dark core inside a white halo, so they read on sky and on land ----------
const dotTex = texCanvas(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const AIR = '#0E7C86';
// the video recordings (rec.js) draw the markers larger, so they still read in a small video player; the page keeps 1
let dotK = 1;
function makeMarkers(n) {
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const halo = new THREE.Points(geo, new THREE.PointsMaterial({ map: dotTex, size: 0.6, color: '#FFFFFF', transparent: true, opacity: 0.8, depthWrite: false, sizeAttenuation: true, fog: false }));
  const core = new THREE.Points(geo, new THREE.PointsMaterial({ map: dotTex, size: 0.36, color: AIR, transparent: true, opacity: 0.95, depthWrite: false, sizeAttenuation: true, fog: false }));
  const g = new THREE.Group(); g.add(halo, core); halo.frustumCulled = core.frustumCulled = false; halo.renderOrder = 6; core.renderOrder = 7; g.visible = false;
  return { g, geo, pos, halo, core, size(s, op = 0.9) { s *= dotK; halo.material.size = s; core.material.size = s * 0.58; halo.material.opacity = op * 0.85; core.material.opacity = op; } };
}
function makeVortexPair(n = 900) {
  const m = makeMarkers(n);
  const seed = Array.from({ length: n }, (_, i) => ({ side: i % 2 ? 1 : -1, a: Math.random(), th: Math.random() * Math.PI * 2, rr: 0.35 + Math.random() * 0.65 }));
  return { pts: m.g, m, seed, cfg: null };
}
const vtx = makeVortexPair(1400); inside.add(vtx.pts);
// cfg: { tips: () => [Vector3 left, Vector3 right] (scene), back: length behind (m), sink: drop at the end (m), drift: sideways at the end (m),
//        spread: extra outward drift at the end (m), radius: core size (m), spin: rad/s, speed: how fast markers stream back (0-1 per s),
//        floor: how close to the ground the cores come before they level off (m; the AIM's "within 100 to 200 feet", shortened) }
function stepVortex(v, dt, t) {
  const c = v.cfg; v.pts.visible = !!c; if (!c) return;
  v.m.size(c.size || 0.6, c.opacity ?? 0.9);
  const [L, R] = c.tips(), pos = v.m.pos, floor = -sim.h + (c.floor ?? 4);
  v.seed.forEach((s, i) => {
    s.a = (s.a + dt * (c.speed ?? 0.12)) % 1; const a = s.a, tip = s.side < 0 ? L : R;
    // seen from behind, each vortex turns so the air goes up outside the tip and down inside it
    const th = s.th + (c.spin ?? 6) * t * -s.side, r = (c.radius ?? 0.8) * s.rr * (0.5 + a);
    const out = (c.spread ?? 0) * a * s.side;
    pos[i * 3] = tip.x - a * c.back; pos[i * 3 + 1] = Math.max(Math.min(tip.y, floor), tip.y - a * (c.sink ?? 0)) + r * Math.sin(th); pos[i * 3 + 2] = tip.z + a * (c.drift ?? 0) + out + r * Math.cos(th);
  });
  v.m.geo.attributes.position.needsUpdate = true;
}

// ---------- evidence drawn on the airplane: arrows, rods (lines), shaded angles and labels; always drawn on top ----------
// Every arrow and line has a white casing, so it stays readable against the bright sky and against dark land.
const overlay = new THREE.Group(); overlay.renderOrder = 20; inside.add(overlay);
const mat = (color, op = 0.95) => new THREE.MeshBasicMaterial({ color, depthTest: false, depthWrite: false, transparent: true, opacity: op, fog: false });
const CASE = '#FFFFFF';
const UP = V(0, 1, 0), XAX = V(1, 0, 0);
class Arrow {
  constructor(color, w = 0.07) {
    this.g = new THREE.Group(); this.w = w; this.pulse = 1;
    this.shaft = new THREE.Mesh(new THREE.CylinderGeometry(w, w, 1, 10), mat(color)); this.head = new THREE.Mesh(new THREE.ConeGeometry(w * 3, w * 7, 14), mat(color));
    this.shaftC = new THREE.Mesh(new THREE.CylinderGeometry(w * 1.55, w * 1.55, 1, 10), mat(CASE, 0.9)); this.headC = new THREE.Mesh(new THREE.ConeGeometry(w * 3.75, w * 8.6, 14), mat(CASE, 0.9));
    this.shaftC.renderOrder = this.headC.renderOrder = 20; this.shaft.renderOrder = this.head.renderOrder = 21; this.g.add(this.shaftC, this.headC, this.shaft, this.head); overlay.add(this.g); this.tip = V();
  }
  set(from, dir, len) {
    const d = dir.clone().normalize(), L = Math.max(len, this.w * 8), hl = this.w * 7, k = this.pulse;
    this.g.visible = len > 0.02; this.g.position.copy(from); this.g.quaternion.setFromUnitVectors(UP, d);
    for (const m of [this.shaft, this.shaftC]) { m.scale.set(k, L - hl, k); m.position.y = (L - hl) / 2; }
    for (const m of [this.head, this.headC]) { m.scale.set(k, 1, k); m.position.y = L - hl / 2; } this.headC.position.y -= this.w * 0.35;
    this.tip.copy(from).addScaledVector(d, L);
  }
  dispose() { overlay.remove(this.g); this.g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); }
}
class Rod {
  constructor(color, w = 0.035, dashed = false) { this.g = new THREE.Group(); this.color = color; this.w = w; this.dashed = dashed; this.segs = []; this.pulse = 1; overlay.add(this.g); }
  set(a, b) {
    const L = a.distanceTo(b), n = this.dashed ? Math.max(1, Math.round(L / (this.w * 14))) : 1;
    while (this.segs.length < n) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(this.w, this.w, 1, 8), mat(this.color)), c = new THREE.Mesh(new THREE.CylinderGeometry(this.w * 1.7, this.w * 1.7, 1, 8), mat(CASE, 0.85));
      m.renderOrder = 21; c.renderOrder = 20; this.g.add(c, m); this.segs.push([m, c]);
    }
    const d = b.clone().sub(a).normalize(), q = new THREE.Quaternion().setFromUnitVectors(UP, d), k = this.pulse;
    this.g.visible = L > 0.02;
    this.segs.forEach(([m, c], i) => {
      m.visible = c.visible = i < n; if (!m.visible) return;
      const s0 = i / n, len = (this.dashed ? 0.55 : 1) / n * L;
      for (const o of [m, c]) { o.scale.set(k, len, k); o.quaternion.copy(q); o.position.copy(a).addScaledVector(d, s0 * L + len / 2); }
      c.scale.y = len + this.w * 1.2;
    });
  }
  dispose() { overlay.remove(this.g); this.g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); }
}
// a shaded angle between two directions, at a point (the angle of attack between the chord line and the relative wind)
class Wedge {
  constructor(color, n = 20) {
    this.n = n; const geo = new THREE.BufferGeometry(); this.pos = new Float32Array((n + 2) * 3); geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    const idx = []; for (let i = 1; i <= n; i++) idx.push(0, i, i + 1); geo.setIndex(idx);
    const m = mat(color, 0.42); m.side = THREE.DoubleSide; this.g = new THREE.Mesh(geo, m); this.g.renderOrder = 19; this.g.frustumCulled = false; overlay.add(this.g); this.mid = V();
  }
  set(at, a, b, r) {
    const A0 = a.clone().normalize(), B0 = b.clone().normalize(), ang = A0.angleTo(B0), axis = V().crossVectors(A0, B0);
    this.g.visible = ang > 0.004 && r > 0.02 && axis.lengthSq() > 1e-10; if (!this.g.visible) return; axis.normalize();
    at.toArray(this.pos, 0); const p = V();
    for (let i = 0; i <= this.n; i++) { p.copy(A0).applyAxisAngle(axis, (ang * i) / this.n).multiplyScalar(r).add(at); p.toArray(this.pos, (i + 1) * 3); if (i === this.n >> 1) this.mid.copy(p); }
    this.g.geometry.attributes.position.needsUpdate = true;
  }
  dispose() { overlay.remove(this.g); this.g.geometry.dispose(); this.g.material.dispose(); }
}
// air flowing past the wing section, as moving markers (an illustration): it follows the top of the wing at small
// angles of attack; as the angle nears the critical angle the flow lets go of the top surface from the trailing edge
// forward and tumbles. le() = leading edge, chord() = unit vector from leading to trailing edge, wind() = unit vector
// the air moves along (opposite the flight path), up() = the wing's up, c = chord length, aoa() and crit in degrees.
class Airflow {
  constructor(cfg) {
    this.cfg = cfg; this.lines = [-0.42, -0.24, -0.1, 0.035, 0.12, 0.26, 0.44, 0.66]; this.per = 26; this.m = makeMarkers(this.lines.length * this.per); overlay.add(this.m.g); this.m.g.visible = true;
    this.m.halo.material.depthTest = this.m.core.material.depthTest = false; this.m.size(cfg.size || 0.2, 1); this.m.halo.renderOrder = 22; this.m.core.renderOrder = 23;
    // the wing section itself, as a dark shape with a white edge, so the flow has a surface to follow against any background
    const c = cfg.c || 1.6, th = (x) => 0.2 * c * Math.sqrt(x / c) * (1 - x / c) * 1.9, sh = new THREE.Shape(), N = 28;
    for (let i = 0; i <= N; i++) { const x = (c * i) / N; if (i) sh.lineTo(x, th(x)); else sh.moveTo(0, 0); } for (let i = N; i >= 0; i--) { const x = (c * i) / N; sh.lineTo(x, -0.25 * th(x)); }
    const geo = new THREE.ShapeGeometry(sh), fill = mat('#22303A', 0.92), edge = mat(CASE, 0.95); fill.side = edge.side = THREE.DoubleSide;
    this.foil = new THREE.Group(); const e = new THREE.Mesh(geo, edge), f = new THREE.Mesh(geo, fill); e.scale.set(1.035, 1.28, 1); e.position.set(-0.0175 * c, -0.012 * c, 0); e.renderOrder = 18; f.renderOrder = 19; this.foil.add(e, f); this.foil.matrixAutoUpdate = false; overlay.add(this.foil); this.geo2 = geo; this.mats = [fill, edge];
    this.seed = Array.from({ length: this.lines.length * this.per }, (_, i) => ({ u: ((i % this.per) + Math.random() * 0.6) / this.per, ph: Math.random() * 6.283, k: Math.random() }));
  }
  update(dt, t) {
    const { le, chord, wind, up, c = 1.6, aoa, crit = 16 } = this.cfg, LE = le(), w = wind().clone().normalize(), ch = chord().clone().normalize();
    const n = up().clone().addScaledVector(w, -up().dot(w)).normalize(), al = aoa() * D2R, tanA = Math.tan(al);
    // how far back along the chord the flow stays attached: all the way at small angles, almost none at the critical angle
    const sep = clamp(1 - (aoa() - (crit - 6)) / 6, 0, 1), xs = c * (0.1 + 0.9 * sep), stalled = sep < 0.98;
    const th = (x) => (x <= 0 || x >= c ? 0 : 0.2 * c * Math.sqrt(x / c) * (1 - x / c) * 1.9), top = (x) => -x * tanA + th(x), bot = (x) => -x * tanA - 0.25 * th(x);
    const rate = 0.26 * clamp((sim.ias || 60) / 70, 0.6, 1.5);
    this.seed.forEach((s, i) => {
      const y0 = this.lines[Math.floor(i / this.per)] * c, upper = y0 > 0; s.u = (s.u + dt * rate) % 1;
      let x = (-1.1 + s.u * 3.3) * c, y;
      const wgt = Math.exp(-Math.abs(y0) / (0.75 * c)), surf = upper ? top : bot;
      if (x < 0) y = y0 + (upper ? 1 : -0.4) * 0.16 * c * Math.sin(Math.min(al, 0.35)) * 3 * Math.exp(x / (0.45 * c)) * wgt;
      else {
        const xa = upper && stalled ? Math.min(x, xs) : Math.min(x, c), lead = 0.16 * c * Math.sin(Math.min(al, 0.35)) * 3 * (upper ? 1 : -0.4);
        y = y0 + (surf(xa) + lead * Math.exp(-xa / (0.5 * c))) * wgt;
        if (x > xa) y += -(x - xa) * tanA * (upper && stalled ? 0.12 : 0.55) * wgt * Math.exp(-(x - c) / (2.5 * c) * (x > c ? 1 : 0));
        // the two streams nearest the top surface tumble behind the point where the flow lets go
        if (upper && stalled && y0 < 0.2 * c && x > xs) {
          const gap = Math.max(0.05 * c, y - top(Math.min(x, c))), r = 0.5 + 0.5 * Math.sin(t * (4 + 3 * s.k) + s.ph);
          y = top(Math.min(x, c)) + gap * r * (0.4 + 0.9 * s.k); x += 0.16 * c * Math.sin(t * (3 + 4 * s.k) + s.ph * 2) * (1 - sep);
        }
      }
      this.m.pos[i * 3] = LE.x + w.x * x + n.x * y; this.m.pos[i * 3 + 1] = LE.y + w.y * x + n.y * y; this.m.pos[i * 3 + 2] = LE.z + w.z * x + n.z * y;
    });
    this.m.geo.attributes.position.needsUpdate = true;
    // the section sits on the chord line: x along the chord (leading to trailing edge), y toward the top of the wing
    const y = up().clone().addScaledVector(ch, -up().dot(ch)).normalize(), z = V().crossVectors(ch, y);
    this.foil.matrix.makeBasis(ch, y, z).setPosition(LE); this.foil.matrixWorldNeedsUpdate = true;
  }
  dispose() { overlay.remove(this.m.g, this.foil); this.m.geo.dispose(); this.m.halo.material.dispose(); this.m.core.material.dispose(); this.geo2.dispose(); this.mats.forEach((m) => m.dispose()); }
}

// ---------- the flight: one state drives the airplane, the world, the instruments and the evidence ----------
const sim = {
  ias: 100, thr: 0.6, pitch: 2.5, path: 0, bank: 0, yaw: 0, alt: 3500, vsi: 0, g: 1, aoa: 2.5, ball: 0, shake: 0,
  yoke: 0, roll: 0, rud: 0, trim: 0, flaps: 0, env: 'cruise', wheels: 0,   // wheels: height of the wheels above the runway (m)
  x: -700, z: -700, h: AGL, hdg: 0, place: 'cruise',                       // where it is over the land (m), its height above the airport (m), its track (radians right of south)
  speedScale: 1, tick: null, extra: {},
};
// Where a lesson happens. Only cruise and the low pass move at the airplane's real speed; the wake scenes creep
// (their card says speeds are shortened) so the airport stays in the picture.
const PLACES = {
  cruise: { x: -700, z: -700, hdg: 0 },                          // about 3,000 ft above the valley, the airport just ahead to the left
  runway: { x: -RWY.half + 140, z: 0, hdg: 0 },                  // a low pass down runway 18
  approach: { x: -4300, z: 0, hdg: 0, h: 170, scale: 0.35, run: 1500 },   // on final, a couple of miles out
  departure: { x: -520, z: 0, hdg: 0, h: 70, scale: 0.12 },      // behind an airliner climbing out over the runway
  landed: { x: -1190, z: 0, hdg: 0, h: 5, scale: 0.02 },         // over the numbers; an airliner has just landed ahead
  final: { x: -3900, z: 0, hdg: 0, h: 120, scale: 0.1 },         // on final behind an airliner
};
let placed = null;
const placeH = () => (sim.place === 'cruise' ? Math.max(250, AGL + (sim.alt - 3500) * 0.3048) : sim.place === 'runway' ? 1.45 + sim.wheels : PLACES[sim.place].h);
function goPlace() { const p = PLACES[sim.place]; placed = sim.place; sim.x = p.x; sim.z = p.z; sim.hdg = p.hdg; sim.h = placeH(); }
function stepWorld(dt) {
  if (sim.place !== placed) { dissolve(); goPlace(); }
  const p = PLACES[sim.place], v = sim.ias * KT * sim.speedScale * (p.scale ?? 1) * Math.cos(sim.path * D2R);
  // a banked airplane turns: rate of turn = g tan(bank) / speed
  if (sim.place === 'cruise' && Math.abs(sim.bank) > 0.5 && sim.ias > 30) sim.hdg += ((9.81 * Math.tan(clamp(sim.bank, -70, 70) * D2R)) / (sim.ias * KT)) * dt;
  sim.x += v * Math.cos(sim.hdg) * dt; sim.z += v * Math.sin(sim.hdg) * dt;
  if (sim.place === 'cruise') { sim.x = wrap(sim.x); sim.z = wrap(sim.z); sim.h += (placeH() - sim.h) * Math.min(1, dt * 2.5); }
  else if (sim.place === 'runway') { if (sim.x > RWY.half - 420) { dissolve(); sim.x -= 35 * 61; } sim.h = placeH(); }   // back along the runway by a whole number of centreline stripes
  else { if (sim.x > p.x + (p.run ?? 400)) { dissolve(); sim.x = p.x; } sim.h = placeH(); }
}
const P = { craft, sim, V, D2R, KT };
function applyControls() {
  if (!np) return;
  np.set('yoke_pitch', sim.yoke); np.set('yoke_roll', sim.roll); np.set('rudder', sim.rud); np.set('flaps', sim.flaps); np.set('trim', sim.trim); np.set('throttle', sim.thr);
  // the instruments in the cockpit read the same flight
  np.set('airspeed', sim.ias); np.set('altitude', sim.place === 'cruise' ? sim.alt : FIELD_FT + (sim.h - 1.45) / 0.3048); np.set('vspeed', clamp(sim.vsi, -2000, 2000));
  np.set('heading', (((180 + sim.hdg / D2R) % 360) + 360) % 360); np.set('bank', sim.bank); np.set('pitch', sim.pitch); np.set('slip', clamp(sim.ball, -1, 1));
  np.set('turn_rate', sim.place === 'cruise' && sim.ias > 30 ? clamp((9.81 * Math.tan(sim.bank * D2R)) / (sim.ias * KT) / D2R / 3, -2, 2) : 0);
}
// the airplane's own axes in the scene, for arrows and lines
const q = new THREE.Quaternion(), eul = new THREE.Euler();
function attitude() { eul.set(sim.bank * D2R, -sim.yaw * D2R, sim.pitch * D2R, 'YZX'); q.setFromEuler(eul); return q; }
const ax = { fwd: V(1, 0, 0), up: V(0, 1, 0), right: V(0, 0, 1) };
function axes() { const a = attitude(); ax.fwd.set(1, 0, 0).applyQuaternion(a); ax.up.set(0, 1, 0).applyQuaternion(a); ax.right.set(0, 0, 1).applyQuaternion(a); return ax; }
// the direction of flight: the flight path angle `path` above the horizon, along the heading
function pathDir() { const h = -sim.yaw * D2R, p = sim.path * D2R; return V(Math.cos(p) * Math.cos(h), Math.sin(p), -Math.cos(p) * Math.sin(h)); }
// a point on the airplane in model build coordinates (s aft of the spinner, h above the ramp, r right) to the scene now
function onPlane(s, h, r) { return V(-s, h, r).sub(PIVOT).applyQuaternion(attitude()).add(craft.position); }

// ---------- a cross-dissolve for the moments the scene has to jump (another place, the cockpit, the end of the runway) ----------
const dz = $('#dissolve'), dctx = dz.getContext('2d'); let fade = 0, fadeT = 0.4;
function dissolve(T = reduced ? 0.18 : 0.42) {
  if (frames < 2) return; const c = renderer.domElement, w = Math.max(2, c.width >> 1), h = Math.max(2, c.height >> 1);
  try { if (dz.width !== w || dz.height !== h) { dz.width = w; dz.height = h; } dctx.drawImage(c, 0, 0, w, h); } catch (e) { return; }
  fade = 1; fadeT = T; dz.style.opacity = '1'; dz.hidden = false;
}

// ---------- the camera: framed so the airplane sits in the open space beside the panel and the cards ----------
// Views: from = direction from the subject to the camera, at = the subject (in the scene, the airplane at the origin),
// r = how much to fit (m), d = distance (m). A view that moves with the airplane can be a function. A `seat` view
// looks out from a point in the cabin instead and turns with the airplane.
const VIEWS = {
  hero: { from: [0.62, 0.2, -0.76], at: [-1.2, 0.1, 0], r: 6.4, d: 34 },
  side: { from: [0, 0.03, 1], at: [-1.4, 0.2, 0], r: 6.2, d: 40 },
  wing: { from: [0.02, 0.03, 1], at: () => onPlane(2.75, 2.05, 5.3).toArray(), r: 2.25, d: 16 },
  rear: { from: [-1, 0.13, 0], at: [-1, 0.4, 0], r: 6.4, d: 38 },
  tail: { from: [-0.7, 0.42, -0.58], at: () => onPlane(7.2, 1.35, 0).toArray(), r: 3.3, d: 16 },
  trim: { from: [-0.55, 0.62, 0.56], at: () => (box.trimTab ? box.trimTab.clone().applyQuaternion(attitude()).toArray() : onPlane(7.9, 1.15, 1.1).toArray()), r: 1.0, d: 6 },
  top: { from: [-0.42, 1, 0.001], at: [-1.2, 0, 0], r: 6.6, d: 40 },
  toprear: { from: [-0.86, 0.5, 0.001], at: [-0.6, 0.6, 0], r: 6.8, d: 34 },
  flap: { from: [-0.6, 0.16, 0.79], at: () => (box.flapR ? box.flapR.clone().applyQuaternion(attitude()).toArray() : onPlane(3.6, 2.0, 2.6).toArray()), r: 2.6, d: 13 },
  // low beside the runway, the camera about eye height above the grass: the gap under the wheels is seen edge-on
  runway: { from: () => [0, (1.9 - sim.h / 2 - 0.2) / 44, 1], at: () => [-1.4, -sim.h / 2 + 0.2, 0], r: () => clamp(sim.h * 0.5 + 4.4, 5.2, 12), d: 44 },
  wakeRear: { from: [-1, 0.18, 0.0001], at: () => [70, sim.extra.jetY ?? 6, 0], r: 34, d: 150 },
  // from the side and a little below, so both airplanes, the dashed path and the wake are seen against the sky
  wakeSide: { from: [0.02, -0.075, 1], at: () => [35, (sim.extra.jetY ?? 6) - 4, 0], r: 118, d: 430 },
  pair: { from: [0, 0.03, 1], at: [-0.8, 0.35, 0], r: 6.0, d: 40 },      // the side view, a little closer, for two airplanes side by side
  cockpit: { seat: [2.72, 1.76, -0.27], fov: 54, tilt: -0.05 },
};
const cam = { from: V(0.62, 0.2, -0.76).normalize(), at: V(-1.2, 0.1, 0), r: 6.4, d: 34, view: 'hero', tw: null, orbit: { yaw: 0, pitch: 0 }, last: 'hero' };
const val = (x) => (typeof x === 'function' ? x() : x);
const viewVec = (v) => ({ from: V(...val(v.from)).normalize(), at: V(...val(v.at)), r: val(v.r), d: v.d });
function setView(name, { instant = false } = {}) {
  if (!VIEWS[name]) return;
  if (name === cam.view && !cam.tw) return;                     // two steps on the same view: the camera stays put
  cam.orbit.yaw = cam.orbit.pitch = 0;
  const seatNow = !!VIEWS[cam.view].seat, seatTo = !!VIEWS[name].seat;
  if (!seatTo) cam.last = name;
  if (seatNow || seatTo) {                                      // into or out of the cabin: a quick dissolve, not a flight through the fuselage
    if (!instant) dissolve(); cam.view = name; cam.tw = null;
    if (!seatTo) { const to = viewVec(VIEWS[name]); Object.assign(cam, { from: to.from, at: to.at, r: to.r, d: to.d }); }
    seatUI(); return;
  }
  const to = viewVec(VIEWS[name]);
  if (instant || reduced) { Object.assign(cam, { from: to.from, at: to.at, r: to.r, d: to.d, view: name, tw: null }); return; }
  const ang = cam.from.angleTo(to.from), move = cam.at.distanceTo(to.at) / Math.max(cam.r, to.r), zoom = Math.abs(Math.log(to.r / cam.r));
  // a quick move: about 0.4 s for a small change, never more than about 1.3 s for the biggest turn around the airplane
  const T = clamp(0.38 + 0.42 * ang + 0.25 * Math.min(2, move) + 0.25 * Math.min(2, zoom), 0.38, 1.3);
  cam.tw = { t: 0, T, a: { from: cam.from.clone(), at: cam.at.clone(), r: cam.r, d: cam.d }, name };
  cam.view = name;
}
const seatBtn = $('#seatbtn');
function seatUI() { const s = !!VIEWS[cam.view].seat; seatBtn.setAttribute('aria-pressed', s); seatBtn.textContent = s ? 'Outside view' : 'Cockpit view'; document.body.classList.toggle('in-seat', s); }
seatBtn.addEventListener('click', () => setView(VIEWS[cam.view].seat ? cam.last : 'cockpit'));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const free = { x: 0, y: 0, w: 1, h: 1 }, wide = { x: 0, y: 0, w: 1, h: 1 };   // wide: everything but the panel, for the view from the seat
let held = false; addEventListener('resize', () => { held = false; });
function freeRect() {
  if (rec.rect) { const W = innerWidth, H = innerHeight, [a, b, c, d] = rec.rect; Object.assign(free, { x: a * W, y: b * H, w: (c - a) * W, h: (d - b) * H }); Object.assign(wide, free); return; }
  if (held) return;
  // the part of the window not covered by the panel, the title, the instruments and the diagram card
  const W = innerWidth, H = innerHeight; let x0 = 0, y0 = 0, x1 = W, y1 = H;
  const pan = $('#panel'), start = $('#start'), inset = $('#inset'), title = $('#title');
  const phone = W <= 760;
  for (const el of [pan, start]) { if (el.hidden) continue; const r = el.getBoundingClientRect(); if (r.width < 2) continue; if (!phone && r.left > W * 0.45) x1 = Math.min(x1, r.left - 8); else y1 = Math.min(y1, r.top - 8); }
  Object.assign(wide, { x: x0, y: 0, w: x1 - x0, h: y1 });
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
const _p = V(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
// R: the rectangle to frame the subject in; first: false for the second picture of a comparison (the camera has already moved this frame)
function placeCamera(dt, R = free, first = true) {
  const view = VIEWS[cam.view]; if (view.seat && !cmp) R = wide;
  if (cam.tw) {
    const tw = cam.tw; if (first) tw.t = Math.min(tw.T, tw.t + dt); const k = ease(tw.t / tw.T), to = viewVec(VIEWS[tw.name]);
    cam.from.copy(tw.a.from).lerp(to.from, k).normalize(); cam.at.copy(tw.a.at).lerp(to.at, k); cam.r = lerp(tw.a.r, to.r, k); cam.d = lerp(tw.a.d, to.d, k);
    if (tw.t >= tw.T && first) cam.tw = null;
  } else if (!view.seat && (typeof view.at === 'function' || typeof view.from === 'function')) { const to = viewVec(view); if (cmp) cam.at.copy(to.at); else cam.at.lerp(to.at, Math.min(1, dt * 8)); cam.from.copy(to.from); cam.r = lerp(cam.r, to.r, Math.min(1, dt * 6)); }
  // the student may drag to look around a little; the view springs back slowly when they let go
  const o = cam.orbit;
  if (rec.orbit) { o.yaw = rec.orbit.yaw; o.pitch = rec.orbit.pitch; }
  else if (first && !drag) { o.yaw *= Math.exp(-dt * 0.6); o.pitch *= Math.exp(-dt * 0.6); if (Math.abs(o.yaw) < 1e-4) o.yaw = 0; if (Math.abs(o.pitch) < 1e-4) o.pitch = 0; }
  // fit the subject into the open rectangle: a virtual frame centred on it, and a field of view that makes r fill ~40% of it
  const W = innerWidth, H = innerHeight, cx = R.x + R.w / 2, cy = R.y + R.h / 2;
  const Wf = 2 * Math.max(cx, W - cx), Hf = 2 * Math.max(cy, H - cy), ox = Wf / 2 - cx, oy = Hf / 2 - cy;
  let fov;
  if (view.seat) {
    // the pilot's eyes: rigid with the airplane, so the horizon tilts in a bank exactly as it does from the left seat
    _p.copy(onPlane(...view.seat));
    _q1.copy(attitude()).multiply(_q2.setFromAxisAngle(UP, -Math.PI / 2 - o.yaw * 1.5)).multiply(_q2.setFromAxisAngle(XAX, o.pitch * 0.8 + (view.tilt || 0)));
    const focal = R.h / 2 / Math.tan((view.fov / 2) * D2R); fov = clamp((2 * Math.atan(Hf / 2 / focal)) / D2R, 20, 120);
    for (const c of [farCam, nearCam]) { c.position.copy(_p); c.quaternion.copy(_q1); }
  } else {
    const f = cam.from.clone();
    if (o.yaw || o.pitch) { f.applyAxisAngle(UP, o.yaw); const side = V().crossVectors(UP, f).normalize(); if (side.lengthSq() > 0.5) f.applyAxisAngle(side, -o.pitch); f.normalize(); }
    const shake = sim.shake ? V((Math.random() - 0.5), (Math.random() - 0.5), (Math.random() - 0.5)).multiplyScalar(sim.shake * 0.02 * cam.r) : V();
    _p.copy(cam.at).addScaledVector(f, cam.d);
    if (sim.h < 600) _p.y = Math.max(_p.y, -sim.h + 0.8);          // never under the grass
    const minDim = Math.min(R.w, R.h * 1.25), focal = (0.43 * minDim * cam.d) / (cam.r * rec.zoom); fov = clamp((2 * Math.atan(Hf / 2 / focal)) / D2R, 6, 85);
    for (const c of [farCam, nearCam]) { c.position.copy(_p).add(shake); c.up.set(0, 1, 0); c.lookAt(cam.at.clone().add(shake)); }
  }
  for (const c of [farCam, nearCam]) { c.fov = fov; c.aspect = Wf / Hf; c.setViewOffset(Wf, Hf, ox, oy, W, H); c.updateProjectionMatrix(); c.updateMatrixWorld(); }
}
// drag to look around (a little), on the 3D view only; a click that does not drag can pick one side of a comparison
let drag = null;
renderer.domElement.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }; renderer.domElement.setPointerCapture(e.pointerId); });
renderer.domElement.addEventListener('pointermove', (e) => { if (!drag) return; const o = cam.orbit; o.yaw = clamp(o.yaw - (e.clientX - drag.x) * 0.006, -1.1, 1.1); o.pitch = clamp(o.pitch + (e.clientY - drag.y) * 0.005, -0.5, 0.6); drag.x = e.clientX; drag.y = e.clientY; });
const endDrag = (e) => {
  const d = drag; drag = null; if (!d || !cmp || !cmp.onPick || e.type !== 'pointerup' || Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) return;
  const i = paneRects().findIndex((r) => e.clientX >= r.x && e.clientX <= r.x + r.w && e.clientY >= r.y && e.clientY <= r.y + r.h); if (i >= 0) cmp.onPick(i);
};
renderer.domElement.addEventListener('pointerup', endDrag); renderer.domElement.addEventListener('pointercancel', endDrag);

// ---------- labels on the 3D scene (HTML, positioned every frame) ----------
const labelsEl = $('#labels'); const labels = new Map();
function setLabel(key, { text, color = '#18232B', at, sub = '', dx = 0, dy = 0 } = {}) {
  let L = labels.get(key);
  if (!text) { if (L) { L.el.remove(); L.el2?.remove(); labels.delete(key); } return; }
  if (!L) { const el = document.createElement('div'); el.className = 'lbl'; labelsEl.appendChild(el); L = { el }; labels.set(key, L); }
  L.html = `${text}${sub ? `<small>${sub}</small>` : ''}`; L.el.innerHTML = L.html; L.el.style.background = color; Object.assign(L, { at, dx, dy, color });
  if (L.el2) { L.el2.innerHTML = L.html; L.el2.style.background = color; }
}
const _v = V();
// i: which picture of a comparison (0 or 1); R: its rectangle, or null for the whole window
function drawLabels(i = 0, R = null) {
  const seat = !!VIEWS[cam.view].seat;
  for (const L of labels.values()) {
    if (i && !L.el2) { L.el2 = L.el.cloneNode(true); labelsEl.appendChild(L.el2); }
    const el = i ? L.el2 : L.el; if (!i && !cmp && L.el2) L.el2.hidden = true;
    const p = seat ? null : typeof L.at === 'function' ? L.at() : L.at; if (!p) { el.hidden = true; continue; }
    _v.copy(p).project(nearCam); const x = (_v.x * 0.5 + 0.5) * innerWidth + L.dx, y = (-_v.y * 0.5 + 0.5) * innerHeight + L.dy;
    const vis = _v.z < 1 && (R ? x > R.x + 4 && x < R.x + R.w - 4 && y > R.y + 4 && y < R.y + R.h - 4 : Math.abs(_v.x) < 1.05 && Math.abs(_v.y) < 1.05); el.hidden = !vis; if (!vis) continue;
    if (L.pane != null && cmp) { if (L.pane !== i) { el.hidden = true; continue; } }
    el.classList.toggle('emph', (L.emph || 0) > t);
    el.style.transform = `translate(${x}px, ${y}px) translate(-50%,-50%)`;
  }
}

// ---------- a small picture of a cockpit control, beside the surface it moves ----------
let pip = null; const pipEl = $('#pip'), pipNear = new THREE.PerspectiveCamera(44, 1.35, 0.04, 400), pipFar = new THREE.PerspectiveCamera(44, 1.35, 1.5, 90000);
function drawPip() {
  const on = !!pip && !cmp && !VIEWS[cam.view].seat && !!np; pipEl.hidden = !on; if (!on) return;
  const W = innerWidth, H = innerHeight, w = Math.round(clamp(free.w * 0.32, 128, 250)), h = Math.round(w * 0.74), x = Math.round(free.x + 10), y = Math.round(free.y + free.h - h - 10);
  Object.assign(pipEl.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  const eye = onPlane(...pip.from), at = onPlane(...pip.at), up = axes().up;
  for (const c of [pipNear, pipFar]) { c.position.copy(eye); c.up.copy(up); c.lookAt(at); c.fov = pip.fov || 44; c.aspect = w / h; c.updateProjectionMatrix(); }
  const ov = overlay.visible, vv = vtx.pts.visible; overlay.visible = false; vtx.pts.visible = false;
  renderer.setViewport(x, H - y - h, w, h); renderer.setScissor(x, H - y - h, w, h); renderer.setScissorTest(true);
  renderer.clear(); renderer.render(outside, pipFar); renderer.clearDepth(); renderer.render(inside, pipNear);
  renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); overlay.visible = ov; vtx.pts.visible = vv;
}

// ---------- two pictures side by side: the same airplane, the same camera, one thing different ----------
// cmp = { a: {...flight values for the first picture}, b: {...for the second}, labels: ['A …', 'B …'], onPick(i) }
let cmp = null; const cmpEl = $('#cmp');
const CTL = [['yoke', 'yoke_pitch', 3], ['roll', 'yoke_roll', 3], ['rud', 'rudder', 3], ['flaps', 'flaps', 14], ['trim', 'trim', 2], ['thr', 'throttle', 2]];
function paneRects() {
  const g = 4, f = free;
  // side by side or one above the other: whichever gives each airplane the bigger picture
  return Math.min(f.w / 2, f.h * 1.25) >= Math.min(f.w, (f.h / 2) * 1.25) ? [{ x: f.x, y: f.y, w: f.w / 2 - g, h: f.h }, { x: f.x + f.w / 2 + g, y: f.y, w: f.w / 2 - g, h: f.h }] : [{ x: f.x, y: f.y, w: f.w, h: f.h / 2 - g }, { x: f.x, y: f.y + f.h / 2 + g, w: f.w, h: f.h / 2 - g }];
}
function paneIn(i, dt) {
  const o = i ? cmp.b : cmp.a, keep = {}; for (const k in o) { keep[k] = sim[k]; sim[k] = o[k]; }
  const cur = cmp.cur[i]; for (const [k, prop, rate] of CTL) { const tgt = sim[k]; cur[k] = cur[k] == null ? tgt : cur[k] + clamp(tgt - cur[k], -rate * dt, rate * dt); np.P[prop] = np.T[prop] = cur[k]; }
  np.wake(); np.step(0, t); A.pane = i; return keep;
}
function layoutCmp(rs) {
  cmpEl.hidden = !cmp; if (!cmp) { document.body.classList.remove('cmp'); return; } const side = rs[1].x > rs[0].x + 10, [a, b] = cmpEl.querySelectorAll('.tag'), bar = cmpEl.querySelector('.bar');
  [a, b].forEach((el, i) => { el.textContent = cmp.labels?.[i] || (i ? 'B' : 'A'); el.classList.toggle('on', cmp.mark === i); el.classList.toggle('pick', !!cmp.onPick); Object.assign(el.style, { left: rs[i].x + 10 + 'px', top: rs[i].y + 8 + 'px' }); });
  Object.assign(bar.style, side ? { left: rs[1].x - 3 + 'px', top: '0px', width: '3px', height: '100%' } : { left: '0px', top: rs[1].y - 3 + 'px', width: '100%', height: '3px' });
  document.body.classList.add('cmp');
}

// ---------- what a lesson step can do (the UI module calls these) ----------
const things = new Map();          // key -> { kind, obj, update() }
function clearThings() { for (const t of things.values()) t.obj.dispose(); things.clear(); for (const k of [...labels.keys()]) setLabel(k, {}); }
const add = (key, obj, update, extra = {}) => { const th = { obj, update, ...extra }; update(0, t); things.set(key, th); return th; };
const drop = (key) => { things.get(key)?.obj.dispose(); things.delete(key); };
const A = {
  sim, P, VIEWS, pane: 0,
  get np() { return np; },
  view: (name, o) => setView(name, o),
  get viewName() { return cam.view; },
  // which scene: 'cruise', 'runway' (a low pass) or 'wake'; place() picks where over the airport a wake scene happens
  env(name) { sim.env = name; sim.place = name === 'wake' ? 'departure' : PLACES[name] ? name : 'cruise'; jet.visible = name === 'wake'; },
  place(name) { if (PLACES[name]) sim.place = name; },
  reset() {
    clearThings(); held = false; sim.tick = null; vtx.cfg = null; sim.extra = {}; sim.shake = 0; sim.speedScale = 1; pip = null; cmp = null;
    Object.assign(sim, { yoke: 0, roll: 0, rud: 0, trim: 0, flaps: 0, thr: 0.6, ias: 100, pitch: 2.5, path: 0, bank: 0, yaw: 0, vsi: 0, g: 1, ball: 0, aoa: 2.5, wheels: 0, alt: 3500 });
    A.env('cruise'); craft.position.set(0, 0, 0); world.wind(Math.PI * 0.5, 4);
    if (placed === 'cruise' && Math.hypot(sim.x, sim.z) > 9000) placed = null;      // wandered a long way: start the next step back near the airport
  },
  // an arrow: from() and dir() give scene vectors, len() its length in metres; label shown at its tip
  arrow(key, { color, from, dir, len, label, sub, at, dx = 0, dy = 0, w, pane } = {}) {
    drop(key);
    if (!color) { setLabel(key, {}); return; }
    const a = new Arrow(color, w); let th = null; th = add(key, a, () => { a.pulse = (th?.emph || 0) > t ? 1 + 0.45 * Math.abs(Math.sin(t * 7)) : 1; a.set(from(), dir(), pane != null && cmp && pane !== A.pane ? 0 : len()); });
    if (label) { setLabel(key, { text: label, sub: typeof sub === 'function' ? '' : sub, color, at: () => (a.g.visible ? (at ? at() : a.tip.clone().addScaledVector(dir().normalize(), 0.45)) : null), dx, dy }); labels.get(key).pane = pane; }
    if (typeof sub === 'function') th.sub = sub, th.label = label, th.color = color;
  },
  rod(key, { color, a, b, dashed = false, w, label, sub, at, dx = 0, dy = 0 } = {}) {
    drop(key);
    if (!color) { setLabel(key, {}); return; }
    const r = new Rod(color, w, dashed); let th = null; th = add(key, r, () => { r.pulse = (th?.emph || 0) > t ? 1 + 0.6 * Math.abs(Math.sin(t * 7)) : 1; r.set(a(), b()); });
    if (label) setLabel(key, { text: label, color, at: at || b, dx, dy });
    if (typeof sub === 'function') th.sub = sub, th.label = label;
  },
  // a shaded angle at a point, between direction a() and direction b(); r() its radius in metres (0 hides it)
  wedge(key, { color, at, a, b, r = () => 1.2, label, dx = 0, dy = 0 } = {}) {
    drop(key);
    if (!color) { setLabel(key, {}); return; }
    const w = new Wedge(color); add(key, w, () => w.set(at(), a(), b(), typeof r === 'function' ? r() : r));
    if (label) setLabel(key, { text: typeof label === 'function' ? label() : label, color, at: () => (w.g.visible ? w.mid : null), dx, dy }), (things.get(key).labelFn = typeof label === 'function' ? label : null);
  },
  airflow(key, cfg) { drop(key); if (!cfg) return; const f = new Airflow(cfg); add(key, f, (dt, tt) => f.update(dt || 0, tt)); },
  // draw attention to one arrow or line for a moment (it thickens and its label gains a ring)
  emph(key, secs = 1.8) { const th = things.get(key), L = labels.get(key); if (th) th.emph = t + secs; if (L) L.emph = t + secs; },
  label: setLabel,
  vortex(cfg) { vtx.cfg = cfg; },
  pip(cfg) { pip = cfg || null; if (pip) pipEl.querySelector('span').textContent = pip.label || ''; },
  compare(cfg) { cmp = cfg ? { mark: null, ...cfg, cur: [{}, {}] } : null; return cmp; },
  get comparing() { return cmp; },
  wind: (from, kt) => world.wind(from, kt),
  groundY: () => -sim.h,
  onPlane, pathDir, axes, attitude, box,
  jet,
  tipsCessna: () => [onPlane(3.0, 2.0, -5.45), onPlane(3.0, 2.0, 5.45)],
  set(o) { Object.assign(sim, o); applyControls(); },
  // per-frame script for the current step; return nothing
  tick(fn) { sim.tick = fn; },
  freeRect: () => ({ ...free }),
  project(p) { _v.copy(p).project(nearCam); return { x: (_v.x * 0.5 + 0.5) * innerWidth, y: (-_v.y * 0.5 + 0.5) * innerHeight, on: _v.z < 1 }; },
  get moving() { return !!cam.tw || fade > 0.05 || sim.place !== placed; },
  // keep the picture's framing while a result is read (the panel may grow); keys(): what is drawn now
  hold(v) { held = !!v; }, keys: () => [...things.keys()],
  get time() { return t; },
  finishCamera() { if (cam.tw) { cam.tw.t = cam.tw.T; placeCamera(0); } },
};

// ---------- loop ----------
const clock = new THREE.Clock(); let t = 0, frames = 0;
function drawScene(dt, R, i) {
  const keep = cmp ? paneIn(i, dt) : null;
  // attitude, plus a light buffet when a step asks for it
  craft.quaternion.copy(attitude());
  if (sim.shake) craft.rotateX((Math.random() - 0.5) * sim.shake * 0.02).rotateZ((Math.random() - 0.5) * sim.shake * 0.015);
  for (const [key, th] of things) { th.update(i ? 0 : dt, t); const L = (th.sub || th.labelFn) && labels.get(key); if (L) { const el = i ? L.el2 : L.el; if (el) el.innerHTML = th.sub ? `${th.label}<small>${th.sub()}</small>` : th.labelFn(); } }
  if (rec.pre) rec.pre();
  placeCamera(dt, R, i === 0);
  world.update(i ? 0 : dt, { x: sim.x, z: sim.z, alt: sim.h, hdg: sim.hdg }, farCam.position, t);
  sun.position.copy(craft.position).addScaledVector(world.sunScene, 30); sun.target.position.copy(craft.position); sunOut.position.copy(world.sunScene).multiplyScalar(1000);
  inside.environmentRotation.y = sim.hdg;
  // the airplane's shadow on the land comes from the same shadow picture that shades the airplane itself
  const U = world.uniforms, sm = sun.shadow.map;
  if (sm) { U.uShMap.value = sm.texture; U.uShMat.value.copy(sun.shadow.matrix); }
  U.uShOn.value.set(sm ? 0.85 * clamp(1 - (sim.h - 60) / 240, 0, 1) : 0, 1 + sim.h * 0.75);
  if (jet.visible) { const w = world.toWorld(jet.position); U.uJet.value.set(w.x, w.z, Math.max(0, w.y - 4), 0.75); jet.userData.gear.visible = w.y < 90; } else U.uJet.value.w = 0;
  const seat = !!VIEWS[cam.view].seat; overlay.visible = !seat;
  for (const g of glass) { g.m.opacity = seat ? g.o * 0.28 : g.o; g.m.envMapIntensity = seat ? 0.25 : g.e; }
  if (i) { const W = innerWidth, H = innerHeight, side = R.x > free.x + 10; if (side) renderer.setScissor(R.x, 0, W - R.x, H); else renderer.setScissor(0, 0, W, H - R.y); renderer.setScissorTest(true); }
  if (!quiet) { renderer.clear(); renderer.render(outside, farCam); renderer.clearDepth(); renderer.render(inside, nearCam); }
  if (i) renderer.setScissorTest(false);
  drawLabels(i, cmp ? R : null);
  if (keep) Object.assign(sim, keep);
}
function frame() {
  requestAnimationFrame(frame);
  advance(Math.min(clock.getDelta(), 0.1));
}
function advance(dt) {
  t += dt;
  if (sim.tick) sim.tick(dt, sim, t);
  applyControls();
  stepWorld(dt);
  if (fade > 0) { fade = Math.max(0, fade - dt / fadeT); dz.style.opacity = fade.toFixed(3); if (!fade) dz.hidden = true; }
  if (np) {
    np.step(dt, t); np.P.prop_angle = 0;
    // the model hangs the trim tab on the airframe; carry it with the right elevator so it stays on its trailing edge
    if (tabFollow) { const { tab, elev, restInv } = tabFollow; elev.updateMatrix(); tab.updateMatrix(); tab.matrix.premultiply(_m4.multiplyMatrices(elev.matrix, restInv)); tab.matrixWorldNeedsUpdate = true; }
    if (disc) { disc.material.opacity = sim.thr > 0.02 ? 0.55 : 0.15; disc.rotation.x = (disc.rotation.x - dt * 1.3) % (Math.PI * 2); }
  }
  stepVortex(vtx, dt, t);
  freeRect();
  if (cmp && np) { const rs = paneRects(); layoutCmp(rs); drawScene(dt, rs[0], 0); drawScene(dt, rs[1], 1); A.pane = 0; }
  else { layoutCmp(null); drawScene(dt, free, 0); }
  if (!quiet) drawPip();
  ui?.frame(dt);
  if (isFallback()) fbFrame();
  frames++;
}
function resize() { renderer.setSize(innerWidth, innerHeight, false); }
addEventListener('resize', resize); resize();

let ui = null, tabFollow = null; const _m4 = new THREE.Matrix4(), glass = [];
goPlace(); if (!REC) frame();
loadPlane2({ base: MODELS, keep: ['Propeller', 'Elevator_Trim_Tab', 'Flap_R', 'Flap_L'] }).then((m) => {
  np = m; craft.add(np.group); np.group.position.copy(PIVOT).negate();
  np.group.traverse((o) => { if (o.isMesh) { o.castShadow = true; for (const m of [].concat(o.material)) if (m && m.name === 'Glass' && !glass.some((g) => g.m === m)) glass.push({ m, o: m.opacity, e: m.envMapIntensity }); } });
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
  if (REC) { threeReady(); $('#loading').hidden = true; startRec({ A, ui, rec, renderer, labels, things, cam, advance, setQuiet: (v) => (quiet = v), setDots: (k) => (dotK = k), get t() { return t; } }); return; }
  requestAnimationFrame(() => { $('#loading').classList.add('done'); setTimeout(() => ($('#loading').hidden = true), 600); requestAnimationFrame(threeReady); });
}).catch((e) => {
  console.error(e); $('#loading div').textContent = 'The airplane did not load. Check your connection and reload the page.';
  fail3d('model');
  // the lessons still run on their pictures: the part positions they use are the model's own, measured once
  Object.assign(box, Object.fromEntries(Object.entries(BOX0).map(([k, v]) => [k, V(...v)])));
  if (!ui) { ui = createUI(A); setView('hero', { instant: true }); }
});

// ---------- without 3D: the step's or question's picture where the airplane would be ----------
// The pictures are this page's own screen (capture-aero-fb.cjs): the airplane with its arrows, lines and labels, taken
// as each Study step opens (a) and once its control has done its job (b), and as each Test question is asked (a) and
// after it is answered (b). The cards beside the airplane (the diagram, the instruments, what is held the same) are the
// page's live ones and keep working.
const BOX0 = { trimTab: [-5.33, -0.31, 0.48], flapR: [-0.64, 0.63, 1.58], flapL: [-0.64, 0.63, -1.58], elevator: [-5.1, -0.3, 0.93], rudder: [-5.23, 0.4, 0], aileronL: [-0.68, 0.72, -3.92], aileronR: [-0.68, 0.72, 3.92] }; // measured from __aero.A.box, Dec 10 2026
const FBH = new Set(FBP.have || []);
let fbKey = null;
function fbPicKey() {
  const s = ui?.state(); if (!s) return null;
  if (s.mode === 'study' && s.step) {
    const why = document.querySelector('#panel [data-act=why]'), done = s.phase === 'why' || (why && !why.disabled);
    return `s-${s.step}-${done ? 'b' : 'a'}`;
  }
  if (s.mode === 'test' && s.q) return `q-${s.q}-${s.checked ? 'b' : 'a'}`;
  return s.mode === 'test' ? 'results' : 'start';
}
function fbFrame() {
  const el = document.getElementById('fb3d'); if (!el) return;
  const phone = innerWidth <= 760, f = free, pad = phone ? 6 : 10;
  const top = Math.max(f.y, 0) + 2, left = Math.max(f.x, 0) + pad, w = Math.max(220, f.w - 2 * pad), h = Math.max(160, f.h - 4);
  el.style.cssText = `top:${top}px;left:${left}px;width:${w}px;height:${h}px`;
  const k = fbPicKey(); if (k === fbKey) return; fbKey = k;
  const alt = el.querySelector('.fb3d-alt'); if (alt) drawFb(alt);
}
function drawFb(box) {
  const k = fbKey || fbPicKey(), s = ui?.state();
  if (k && FBH.has(k)) {
    const q = s?.mode === 'test', after = /-b$/.test(k);
    box.innerHTML = `<figure class="fbpic"><img src="${MODELS}fb/aero/${k}.webp" alt="${q ? (after ? 'The airplane with the evidence for this answer drawn on it' : 'The airplane in the situation the question describes') : (after ? 'The result of this step on the airplane, with its arrows and labels' : 'The airplane as this step begins, with its arrows and labels')}"><figcaption>${q ? (after ? 'After the answer: the evidence, drawn on the airplane.' : 'The situation in the question. Nothing that gives the answer away is drawn yet.') : (after ? 'The result: what the control did to the airplane.' : 'The step as it begins. Move the control in the panel: the instruments and the diagram respond, and this picture shows the result once it has happened.')}</figcaption></figure>`;
  } else if (k && k.startsWith('q-')) box.innerHTML = '<div class="fb-card"><h3>A written question</h3><p>Everything you need is in the question. Answer it in the panel.</p></div>';
  else if (k && k.startsWith('s-')) box.innerHTML = '<div class="fb-card fb-need"><h3>This step needs the 3D view</h3><p>Its picture isn’t available. Read the step and the diagram beside it, then carry on: Retry 3D above shows it moving.</p></div>';
  else box.innerHTML = '<div class="fb-card"><h3>Lessons and the Test still work</h3><p>Each step shows a picture of the airplane with its arrows, lines and labels, taken in 3D, before you predict and after the control has done its job. The diagram cards and instruments beside it are the live ones. Test questions show the situation first, and the evidence after you answer.</p></div>';
}
initFallback({ page: 'aero', stage: $('#stage'), loading: $('#loading'), host: document.body, cls: 'aero-fb', what: 'a picture of each step and the diagrams', alt: (b) => { fbKey = fbPicKey(); drawFb(b); }, onShow: () => document.body.classList.add('no3d') });

// ---------- for the automated checks ----------
window.__aero = { A, sim, cam, VIEWS, PLACES, world, clouds, outside, inside, sky, get time() { return t; },
  // for tests/aero-flash.cjs: what to draw to see only the surroundings, with the page's own camera
  probe: () => ({ THREE, renderer, scenes: [outside, inside], cams: [farCam, nearCam], hide: [craft, overlay, jet, vtx.pts], clouds: [world.clouds.mesh] }),
  get ui() { return ui; }, get np() { return np; }, get fade() { return fade; }, get cmp() { return cmp; }, get pip() { return pip; }, paneRects,
  craft, things, labels, free, nearCam, farCam, renderer, jet, vtx, get frames() { return frames; }, setView, placeCamera };
