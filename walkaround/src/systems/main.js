// Section 4, Aircraft Systems and Manuals (systems/): the Cessna 172S from Blender, parked on the ramp of the Section 3
// airport, with its systems working. One shared state (sys.js) drives the switches, the engine, the gauges, the
// warning lights, the paths drawn through the airplane and the schematic card, so they always agree. Lessons (ui.js,
// lessons.js) only change that state and decide what to look at; this file draws it.
//
// Coordinates: lessons give points on the airplane in the model's build frame (s metres aft of the spinner, h metres
// above the ramp, r metres toward the right wing). The airplane stays at the centre of its own scene and the world
// moves round it (world.js from Section 3), so the same lesson works parked or in flight.
import '../wx/clock.js';   // recording mode only (?rec=1): a page clock that stands still between video frames
import * as THREE from 'three';
import { loadPlane2 } from '../plane2.js';
import { HAZE } from '../cockpit/sky.js';
import { buildWorld, envSky, FIELD_FT, wrap } from '../aero/world.js';
import { clamp, lerp } from '../util.js';
import { createSys } from './sys.js';
import { createUI } from './ui.js';
import { DIAGRAMS, diagramSVG } from './diagrams.js';
import { makeRenderer, trackLoads, initFallback, threeReady, fail as fail3d, isFallback } from '../fallback3d.js';
import FBP from './fb-pics.json';
import { startRec } from './rec.js';

const $ = (s) => document.querySelector(s);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const D2R = Math.PI / 180, KT = 0.514444;
const MODELS = window.__AA_MODELS || '../walkaround/models/';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- renderer and the two scenes (kilometres of world, then metres of airplane) ----------
trackLoads();
// the real renderer, or (no WebGL here) a stand-in that draws nothing: the lessons, the schematic card and the handbook
// still run, and a picture of each lesson moment (models/fb/systems, capture-sys-fb.cjs) takes the airplane's place
const renderer = makeRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.autoClear = false;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
$('#stage').appendChild(renderer.domElement);
const outside = new THREE.Scene(), inside = new THREE.Scene();
outside.fog = new THREE.FogExp2(HAZE, 5.5e-5);
inside.fog = new THREE.Fog(HAZE, 600, 5200);
const farCam = new THREE.PerspectiveCamera(35, 1, 1.5, 90000), nearCam = new THREE.PerspectiveCamera(35, 1, 0.02, 6000);

const world = buildWorld(); outside.add(world.group, world.sky);
outside.add(new THREE.HemisphereLight('#CFE3FF', '#7C8A5A', 0.9));
const sunOut = new THREE.DirectionalLight('#FFF1DC', 2.4); outside.add(sunOut);
const envScene = new THREE.Scene(); envScene.add(envSky());
const envGround = new THREE.Mesh(new THREE.CircleGeometry(3000, 32), new THREE.MeshBasicMaterial({ color: '#7F8A5E' })); envGround.rotation.x = -Math.PI / 2; envGround.position.y = -60; envScene.add(envGround);
{ const pm = new THREE.PMREMGenerator(renderer); inside.environment = pm.fromScene(envScene, 0.02).texture; pm.dispose(); }
inside.add(new THREE.HemisphereLight('#E2E8EE', '#8E9A7A', 0.85));
const sun = new THREE.DirectionalLight('#FFF1DC', 3.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02;
Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 5, far: 70 }); inside.add(sun, sun.target);
// a soft light from the pilot's eyes, so the panel and the footwell can be read from the seat
const cabinLamp = new THREE.PointLight('#FFF6EA', 0, 2.2, 1.5); inside.add(cabinLamp);

const craft = new THREE.Group(); craft.name = 'craft'; inside.add(craft);
const PIVOT = V(-2.75, 1.45, 0);
let np = null;

// ---------- where the airplane is: parked at a tie-down on the ramp, or in cruise over the valley ----------
const sim = { place: 'ramp', x: -137.5, z: -214, h: 1.45, hdg: Math.PI / 2, ias: 0, pitch: 0, bank: 0, moving: 0 };
const PLACES = {
  ramp: { x: -137.5, z: -214, hdg: Math.PI / 2, h: 1.45 },       // first row of tie-downs, nose toward the taxiway and the runway
  cruise: { x: -2600, z: 2100, hdg: -0.35, h: 1350 },            // about 4,500 ft above the valley, heading over the river
};
let placed = null;
function goPlace() { const p = PLACES[sim.place]; placed = sim.place; Object.assign(sim, { x: p.x, z: p.z, hdg: p.hdg, h: p.h }); }
function stepWorld(dt) {
  if (sim.place !== placed) { dissolve(); goPlace(); }
  if (sim.place === 'cruise' && !sys?.frozen) {   // a frozen moment (and an open handbook) stops the ground too
    const v = (sys?.air.tas || 105) * KT; sim.x = wrap(sim.x + v * Math.cos(sim.hdg) * dt); sim.z = wrap(sim.z + v * Math.sin(sim.hdg) * dt);
    sim.h = PLACES.cruise.h + ((sys?.air.altTrue || 4500) - 4500) * 0.3048;
  }
}
const q = new THREE.Quaternion(), eul = new THREE.Euler();
function attitude() { eul.set((sys?.air.bank || 0) * D2R * (sim.place === 'cruise' ? 1 : 0), 0, (sim.place === 'cruise' ? sys?.air.pitch || 0 : 0) * D2R, 'YZX'); q.setFromEuler(eul); return q; }
// a point on the airplane in build coordinates (s aft of the spinner, h above the ramp, r right) to the scene now
function onPlane(s, h, r) { return V(-s, h, r).sub(PIVOT).applyQuaternion(attitude()).add(craft.position); }
const P3 = (p) => (Array.isArray(p) ? onPlane(...p) : typeof p === 'function' ? P3(p()) : typeof p === 'string' ? onPlane(...pc(p)) : p);
// the centre of a part's box in build coordinates (measured once)
const pcCache = new Map();
const GAUGES = new Set(['Airspeed_Indicator', 'Attitude_Indicator', 'Altimeter', 'Turn_Coordinator', 'Heading_Indicator', 'Vertical_Speed_Indicator', 'Tachometer', 'Fuel_Quantity_Gauge', 'Oil_Temp_Pressure_Gauge', 'EGT_Fuel_Flow_Gauge', 'Vacuum_Ammeter_Gauge', 'Clock', 'Nav_Indicator_1']);
function pc(name) {
  if (pcCache.has(name)) return pcCache.get(name);
  if (!np) return [0, 0, 0];
  const keep = craft.quaternion.clone(); craft.quaternion.identity(); craft.updateMatrixWorld(true);
  const b = np.partBox(name); craft.quaternion.copy(keep); craft.updateMatrixWorld(true);
  if (b.isEmpty()) { console.warn('no part', name); return [0, 0, 0]; }
  const c = b.getCenter(V()); craft.worldToLocal(c); c.add(PIVOT); const out = [-c.x, c.y, c.z];
  // a gauge's box runs from its glass back through its case; labels and the camera aim at the glass (measured: s 1.92)
  if (GAUGES.has(name)) out[0] = 1.92;
  pcCache.set(name, out); return out;
}
function pbox(name) {
  const keep = craft.quaternion.clone(); craft.quaternion.identity(); craft.updateMatrixWorld(true);
  const b = np.partBox(name); craft.quaternion.copy(keep); craft.updateMatrixWorld(true);
  const lo = b.min.clone(), hi = b.max.clone(); craft.worldToLocal(lo).add(PIVOT); craft.worldToLocal(hi).add(PIVOT);
  return { min: [-hi.x, lo.y, lo.z], max: [-lo.x, hi.y, hi.z] };
}

// ---------- a cross-dissolve for the moments the picture has to jump (into or out of the cabin, another place) ----------
const dz = $('#dissolve'), dctx = dz.getContext('2d'); let fade = 0, fadeT = 0.4;
function dissolve(T = reduced ? 0.16 : 0.34) {
  if (frames < 2) return; const c = renderer.domElement, w = Math.max(2, c.width >> 1), h = Math.max(2, c.height >> 1);
  try { if (dz.width !== w || dz.height !== h) { dz.width = w; dz.height = h; } dctx.drawImage(c, 0, 0, w, h); } catch (e) { return; }
  fade = 1; fadeT = T; dz.style.opacity = '1'; dz.hidden = false;
}

// ---------- the camera ----------
// A view is either from the pilot's seat ({ seat: true, look: [s,h,r], fov, lean: [ds,dh,dr] }: the eye at the pilot's
// head, moved by `lean`, looking at `look`) or from outside ({ at: [s,h,r], from: [x,y,z] direction in the scene, r: how
// much to fit in metres, d: distance }). Either way it resolves to an eye, a target and a vertical field of view, and a
// change of view is a short eased move between the two (a dissolve when it would pass through the fuselage).
const SEAT = [2.58, 1.72, -0.26];
const VIEWS = {
  // from the left seat: the whole panel, then the parts of it the lessons use
  seat: { seat: true, look: [1.95, 1.28, -0.12], fov: 62, lean: [0, 0, 0] },
  panel: { seat: true, look: [1.92, 1.3, -0.15], fov: 44, lean: [-0.12, -0.08, 0.04] },
  rightpanel: { seat: true, look: [1.93, 1.403, 0.158], fov: 30, fovW: 40, lean: [-0.12, -0.06, 0.12] },
  seatlow: { seat: true, look: [2.064, 1.25, -0.214], fov: 50, fovW: 56, lean: [0, 0, 0] },
  leftpanel: { seat: true, look: [1.9, 1.3, -0.36], fov: 30, lean: [-0.2, -0.1, -0.02] },
  engcol: { seat: true, look: [1.92, 1.366, -0.486], fov: 26, lean: [-0.28, -0.12, -0.1] },
  ammvolts: { seat: true, look: [1.92, 1.398, -0.335], fov: 29, fovW: 41, lean: [-0.2, -0.1, -0.02] },
  sixpack: { seat: true, look: [1.92, 1.361, -0.3], fov: 24, fovW: 35, lean: [-0.22, -0.1, -0.03] },
  switches: { seat: true, look: [1.93, 1.12, -0.34], fov: 26, lean: [-0.2, -0.14, -0.05] },
  annunc: { seat: true, look: [1.92, 1.48, -0.25], fov: 22, lean: [-0.24, -0.06, -0.02] },
  lowcenter: { seat: true, look: [1.96, 1.1, 0.04], fov: 28, lean: [-0.16, -0.12, 0.12] },
  radios: { seat: true, look: [1.92, 1.37, 0.045], fov: 26, lean: [-0.2, -0.08, 0.12] },
  floor: { seat: true, look: [2.14, 0.86, 0.0], fov: 40, lean: [-0.04, -0.12, 0.17] },
  pedals: { seat: true, look: [1.79, 0.93, -0.3], fov: 48, lean: [-0.2, -0.45, -0.18] },
  // from outside the parked airplane
  hero: { at: [3.0, 1.2, 0], from: [0.72, 0.28, -0.64], r: 5.6, d: 30 },
  nose: { at: [0.9, 1.1, 0], from: [0.85, 0.3, -0.45], r: 1.9, d: 12 },
  engine: { at: [0.75, 1.15, 0], from: [0.55, 0.6, -0.6], r: 1.25, d: 9 },
  engineLow: { at: [0.9, 0.95, 0], from: [0.45, -0.05, -0.9], r: 1.25, d: 9 },
  firewall: { at: [1.45, 1.0, -0.2], from: [0.65, 0.35, -0.68], r: 1.0, d: 8 },
  leftwing: { at: [2.6, 1.9, -2.6], from: [0.55, 0.42, -0.72], r: 2.6, d: 16 },
  wingroot: { at: [2.4, 1.6, -0.9], from: [0.6, 0.35, -0.72], r: 1.6, d: 11 },
  underwing: { at: [2.55, 1.85, -2.2], from: [0.5, -0.38, -0.78], r: 1.7, d: 11 },
  pitotstatic: { at: [2.0, 1.55, -1.5], from: [0.55, 0.05, -0.83], r: 1.7, d: 12 },
  static: { at: [1.7, 1.15, -0.56], from: [0.25, 0.08, -0.96], r: 0.6, d: 5 },
  tail: { at: [7.4, 1.6, 0], from: [-0.55, 0.45, -0.7], r: 2.4, d: 15 },
  flaps: { at: [3.6, 1.95, -2.2], from: [-0.62, 0.5, -0.6], r: 2.2, d: 14 },
  brakes: { at: [3.0, 0.35, -1.15], from: [0.35, 0.12, -0.93], r: 0.75, d: 6 },
  cabinside: { at: [2.3, 1.2, -0.2], from: [0.15, 0.25, -0.96], r: 1.6, d: 10 },
  top: { at: [3.2, 1.6, 0], from: [-0.25, 1, 0.001], r: 5.6, d: 30 },
  cruiseOut: { at: [3.0, 1.2, 0], from: [0.62, 0.2, -0.76], r: 5.8, d: 34 },
  // close views a lesson moves to (the cowling is off where they look inside the engine)
  battery: { at: [1.45, 1.28, -0.28], from: [0.3, 0.75, -0.6], r: 0.62, d: 6 },
  cyl1: { at: [0.42, 1.22, 0.26], from: [0.45, 0.55, 0.7], r: 0.42, d: 4 },
  fuelside: { at: [1.35, 1.25, -0.1], from: [0.12, 0.22, -0.97], r: 1.45, d: 10 },
  mags: { at: [0.967, 1.33, 0], from: [0.55, 0.75, -0.35], r: 0.42, d: 4 },
  dipstick: { at: [1.05, 1.42, 0.18], from: [0.25, 0.8, 0.55], r: 0.42, d: 4 },
  pitotClose: { at: [2.445, 1.985, -2.25], from: [0.62, -0.32, -0.72], r: 0.32, d: 3 },
  heater: { at: [1.2, 1.0, 0.02], from: [0.4, -0.12, -0.9], r: 0.72, d: 6 },
  keyClose: { seat: true, look: [1.944, 1.218, -0.465], fov: 9, lean: [-0.3, -0.13, -0.14] },
  flapClose: { seat: true, look: [1.95, 1.19, 0.155], fov: 15, lean: [-0.26, -0.13, 0.12] },
  knobs: { seat: true, look: [1.955, 1.106, 0.115], fov: 11, lean: [-0.26, -0.15, 0.12] },
  placard: { seat: true, look: () => (np ? pc('Placard_Operating_Limitations') : [1.93, 1.0, 0.2]), fov: 13, lean: [-0.26, -0.14, 0.1] },
  // small second pictures: what changes elsewhere while the camera stays on the cause
  beaconPip: { at: [7.74, 2.62, 0], from: [-0.3, 0.3, -0.9], r: 1.1, d: 9 },
  nosePip: { at: [1.6, 1.3, 0], from: [0.92, 0.22, -0.32], r: 2.6, d: 14 },
  propPip: { at: [0.2, 1.24, 0], from: [0.9, 0.15, -0.42], r: 1.15, d: 9 },
  staticPip: { at: [1.7, 1.15, -0.56], from: [0.25, 0.08, -0.96], r: 0.42, d: 5 },
  fuelPip: { seat: true, look: [1.92, 1.436, -0.486], fov: 11, lean: [-0.3, -0.1, -0.12] },
  oilPip: { seat: true, look: [1.92, 1.381, -0.487], fov: 10.5, lean: [-0.3, -0.1, -0.12] },
  switchPip: { seat: true, look: [1.937, 1.1, -0.44], fov: 12, lean: [-0.28, -0.14, -0.12] },
  tachPip: { seat: true, look: [1.92, 1.206, -0.205], fov: 8.5, lean: [-0.26, -0.1, -0.02] },
  mixPip: { seat: true, look: [1.964, 1.11, 0.06], fov: 13, lean: [-0.24, -0.14, 0.1] },
  selPip: { seat: true, look: [2.13, 0.84, 0], fov: 22, lean: [-0.04, -0.14, 0.17] },
  sixPip: { seat: true, look: [1.92, 1.361, -0.301], fov: 25, fovW: 35, lean: [-0.24, -0.1, -0.04] },
  asiPip: { seat: true, look: [1.92, 1.406, -0.395], fov: 10.5, lean: [-0.28, -0.1, -0.08] },
  vacPip: { seat: true, look: [1.92, 1.399, -0.362], fov: 31, fovW: 38, lean: [-0.26, -0.1, -0.08] },
  flapPip: { seat: true, look: [1.95, 1.18, 0.16], fov: 13, lean: [-0.26, -0.13, 0.12] },
  knobPip: { seat: true, look: [1.955, 1.106, 0.112], fov: 12, lean: [-0.26, -0.15, 0.12] },
};
const cam = { eye: V(), at: V(), fov: 50, view: 'hero', spec: VIEWS.hero, tw: null, orbit: { yaw: 0, pitch: 0 } };
let recZoom = 1, recSkip = false;
const val = (x) => (typeof x === 'function' ? x() : x);
const free = { x: 0, y: 0, w: 1, h: 1 };
let held = false; addEventListener('resize', () => { held = false; });
function freeRect() {
  if (held) return;
  // the part of the window not covered by the lesson panel, the title, the handbook and the cards beside the airplane
  const W = innerWidth, H = innerHeight, phone = W <= 760; let x0 = 0, y0 = 0, x1 = W, y1 = H;
  for (const el of [$('#panel'), $('#start'), $('#book')]) {
    if (!el || el.hidden) continue; const r = el.getBoundingClientRect(); if (r.width < 2) continue;
    if (!phone && r.left > W * 0.4) x1 = Math.min(x1, r.left - 8); else if (phone) y1 = Math.min(y1, r.top - 6);
  }
  const t = $('#title').getBoundingClientRect(); y0 = Math.max(y0, t.bottom + 6);
  const d = $('#diagram');
  if (d && !d.hidden) {
    const r = d.getBoundingClientRect();
    if (phone) y0 = Math.max(y0, r.bottom + 6);
    else { const side = Math.min(x1 - r.right - 8, y1 - y0) , below = Math.min(x1 - x0, (y1 - r.bottom - 8) * 1.3); if (side * 1.05 > below) x0 = Math.max(x0, r.right + 8); else y0 = Math.max(y0, r.bottom + 8); }
  }
  if (x1 - x0 < 160) { x0 = 0; x1 = W; } if (y1 - y0 < 120) { y0 = Math.min(y0, H * 0.25); y1 = Math.max(y1, y0 + 120); }
  Object.assign(free, { x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
}
// a view's eye, target and field of view (for the open rectangle R) right now
function resolve(spec, R = free) {
  const o = cam.orbit;
  if (spec.seat) {
    const l = val(spec.lean) || [0, 0, 0], eye = onPlane(SEAT[0] + l[0], SEAT[1] + l[1], SEAT[2] + l[2]), at = P3(val(spec.look));
    if (o.yaw || o.pitch) { const d = at.clone().sub(eye), len = d.length(); d.normalize().applyAxisAngle(V(0, 1, 0), o.yaw * 1.2); const side = V().crossVectors(V(0, 1, 0), d).normalize(); d.applyAxisAngle(side, -o.pitch * 0.8); at.copy(eye).addScaledVector(d, len); }
    // spec.fov is the height to show; fovW (default 1.35 times that) the width, kept when the open area is tall and narrow
    const fw = (spec.fovW || spec.fov * 1.35) * D2R, need = (2 * Math.atan(Math.tan(fw / 2) / Math.max(0.3, R.w / R.h))) / D2R;
    return { eye, at, fov: Math.min(80, Math.max(spec.fov, need)) };
  }
  const at = P3(val(spec.at)), f = V(...val(spec.from)).normalize();
  if (o.yaw || o.pitch) { f.applyAxisAngle(V(0, 1, 0), o.yaw); const side = V().crossVectors(V(0, 1, 0), f).normalize(); if (side.lengthSq() > 0.5) f.applyAxisAngle(side, -o.pitch); f.normalize(); }
  const eye = at.clone().addScaledVector(f, spec.d);
  if (sim.place === 'ramp') eye.y = Math.max(eye.y, -sim.h + 0.25);
  const minDim = Math.min(R.w, R.h * 1.25), focal = (0.43 * minDim * spec.d) / val(spec.r);
  return { eye, at, fov: clamp((2 * Math.atan(R.h / 2 / focal)) / D2R, 4, 85) };
}
const isSeat = (spec) => !!(spec && spec.seat);
function setView(name, { instant = false } = {}) {
  const spec = typeof name === 'string' ? VIEWS[name] : name; if (!spec) return;
  const key = typeof name === 'string' ? name : JSON.stringify(name);
  if (key === cam.view && !cam.tw) return;
  cam.orbit.yaw = cam.orbit.pitch = 0;
  const jump = cam.spec && isSeat(cam.spec) !== isSeat(spec);
  const prev = cam.spec; cam.view = key; cam.spec = spec;
  if (!prev || instant || reduced || jump) { if (jump && !instant) dissolve(); cam.tw = null; seatUI(); return; }
  const a = resolve(prev), b = resolve(spec), dist = a.eye.distanceTo(b.eye) / Math.max(0.3, a.eye.distanceTo(a.at)), turn = a.at.clone().sub(a.eye).normalize().angleTo(b.at.clone().sub(b.eye).normalize());
  const T = clamp(0.35 + 0.25 * Math.min(2, dist) + 0.35 * turn + 0.15 * Math.abs(Math.log(b.fov / a.fov)), 0.35, 1.1);
  cam.tw = { t: 0, T, from: prev }; seatUI();
}
const seatBtn = $('#seatbtn');
function seatUI() { const s = isSeat(cam.spec); seatBtn.setAttribute('aria-pressed', s); seatBtn.textContent = s ? 'Outside view' : 'Pilot seat'; document.body.classList.toggle('in-seat', s); }
let lastOut = 'hero', lastSeat = 'seat';
seatBtn.addEventListener('click', () => { if (isSeat(cam.spec)) { lastSeat = cam.view; setView(VIEWS[lastOut] ? lastOut : 'hero'); } else { lastOut = cam.view; setView(VIEWS[lastSeat] ? lastSeat : 'seat'); } });
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
function placeCamera(dt, R = free) {
  let v = resolve(cam.spec, R);
  if (cam.tw) {
    cam.tw.t = Math.min(cam.tw.T, cam.tw.t + dt); const k = ease(cam.tw.t / cam.tw.T), a = resolve(cam.tw.from, R);
    v = { eye: a.eye.lerp(v.eye, k), at: a.at.lerp(v.at, k), fov: lerp(a.fov, v.fov, k) };
    if (cam.tw.t >= cam.tw.T) cam.tw = null;
  }
  if (recZoom !== 1) v = { ...v, fov: clamp((2 * Math.atan(Math.tan((v.fov / 2) * D2R) * recZoom)) / D2R, 2, 85) };   // recording mode's slow zoom
  const o = cam.orbit; if (!drag) { o.yaw *= Math.exp(-dt * 0.6); o.pitch *= Math.exp(-dt * 0.6); if (Math.abs(o.yaw) < 1e-4) o.yaw = 0; if (Math.abs(o.pitch) < 1e-4) o.pitch = 0; }
  cam.eye.copy(v.eye); cam.at.copy(v.at); cam.fov = v.fov;
  // centre the subject in the open rectangle: a virtual frame centred on it
  const W = innerWidth, H = innerHeight, cx = R.x + R.w / 2, cy = R.y + R.h / 2;
  const Wf = 2 * Math.max(cx, W - cx), Hf = 2 * Math.max(cy, H - cy), ox = Wf / 2 - cx, oy = Hf / 2 - cy;
  const focal = R.h / 2 / Math.tan((v.fov / 2) * D2R), fov = clamp((2 * Math.atan(Hf / 2 / focal)) / D2R, 3, 120);
  const up = isSeat(cam.spec) ? V(0, 1, 0).applyQuaternion(attitude()) : V(0, 1, 0);
  for (const c of [farCam, nearCam]) { c.position.copy(v.eye); c.up.copy(up); c.lookAt(v.at); c.fov = fov; c.aspect = Wf / Hf; c.setViewOffset(Wf, Hf, ox, oy, W, H); c.updateProjectionMatrix(); c.updateMatrixWorld(); }
  cabinLamp.position.copy(v.eye); cabinLamp.intensity = isSeat(cam.spec) ? 0.55 : 0;
}
// drag to look around a little; the view springs back slowly. A click that does not drag picks a part.
let drag = null;
const cv = renderer.domElement;
cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', (e) => {
  if (!drag) { hover(e); return; }
  const o = cam.orbit, k = isSeat(cam.spec) ? 0.5 : 1; o.yaw = clamp(o.yaw - (e.clientX - drag.x) * 0.006 * k, -1.1, 1.1); o.pitch = clamp(o.pitch + (e.clientY - drag.y) * 0.005 * k, -0.5, 0.6); drag.x = e.clientX; drag.y = e.clientY;
});
const endDrag = (e) => { const d = drag; drag = null; if (!d || e.type !== 'pointerup' || Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 7) return; pick(e.clientX, e.clientY); };
cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);

// ---------- picking: lessons say which parts can be clicked, and what a click on each one means ----------
const ray = new THREE.Raycaster(); ray.layers.enable(1);
let pickable = null;                // { names: Map(part name -> id), on(id) }
function partUnder(x, y) {
  if (!np) return null; const ndc = new THREE.Vector2((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(ndc, nearCam);
  // a proxy box first (the small switches have generous ones), then the surface itself
  for (const h of ray.intersectObject(np.group, true)) { if (!h.object.userData.proxy) continue; let o = h.object.parent; while (o && !(pickable?.names.has(o.name))) o = o.parent; if (o) return o.name; }
  const hit = np.partAt(ray.ray ? ray : ray, 16); return hit ? hit.name : null;
}
function pick(x, y) { if (!pickable) return; const n = partUnder(x, y); const id = n && pickable.names.get(n); if (id) pickable.on(id); }
let hoverId = null;
function hover(e) {
  if (!pickable || e.pointerType === 'touch') { if (hoverId) { hoverId = null; cv.style.cursor = ''; } return; }
  const n = partUnder(e.clientX, e.clientY), id = n && pickable.names.get(n); if (id === hoverId) return; hoverId = id; cv.style.cursor = id ? 'pointer' : '';
  pickable.hover?.(id || null);
}

// ---------- labels on the 3D scene (HTML, positioned every frame) ----------
const labelsEl = $('#labels'); const labels = new Map();
function setLabel(key, o = {}) {
  let L = labels.get(key);
  if (!o.text) { if (L) { L.el.remove(); labels.delete(key); } return; }
  if (!L) { const el = document.createElement('div'); el.className = 'lbl'; labelsEl.appendChild(el); L = { el }; labels.set(key, L); }
  const html = `${o.text}${o.sub ? `<small>${o.sub}</small>` : ''}`; if (L.html !== html) { L.el.innerHTML = html; L.html = html; }
  L.el.style.setProperty('--c', o.color || '#18232B'); L.el.classList.toggle('pin', !!o.pin); L.el.classList.toggle('quiet', !!o.quiet);
  Object.assign(L, { at: o.at, dx: o.dx || 0, dy: o.dy || 0, side: o.side || 'up' });
}
const _v = V();
function drawLabels() {
  for (const L of labels.values()) {
    const p = L.at ? P3(L.at) : null; if (!p) { L.el.hidden = true; continue; }
    _v.copy(p).project(nearCam); const x = (_v.x * 0.5 + 0.5) * innerWidth + L.dx, y = (-_v.y * 0.5 + 0.5) * innerHeight + L.dy;
    const vis = _v.z < 1 && x > free.x - 20 && x < free.x + free.w + 20 && y > free.y - 10 && y < free.y + free.h + 10; L.el.hidden = !vis; if (!vis) continue;
    // a pin label sits above its point with a short stem, so it never covers what it names
    // kept inside the window (a long label near an edge slides along, its stem still near the point)
    const w = L.el.offsetWidth, W = innerWidth, l0 = L.side === 'left' ? x - w - 12 : L.side === 'right' ? x + 12 : x - w / 2, sx = Math.min(Math.max(l0, 4), Math.max(4, W - w - 4)) - l0;
    L.el.style.transform = L.side === 'down' ? `translate(${x + sx}px, ${y}px) translate(-50%, 10px)` : L.side === 'left' ? `translate(${x + sx}px, ${y}px) translate(calc(-100% - 12px), -50%)` : L.side === 'right' ? `translate(${x + sx}px, ${y}px) translate(12px, -50%)` : `translate(${x + sx}px, ${y}px) translate(-50%, calc(-100% - 10px))`;
    L.el.dataset.side = L.side;
  }
}

// ---------- highlights: a part tinted and pulsing (optionally seen through what is in front of it) ----------
const HL = '#00A6D6';
class Highlight {
  constructor(names, { color = HL, xray = false, pulse = true, opacity = 0.5 } = {}) {
    this.mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, depthTest: !xray, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6, fog: false, toneMapped: false });
    this.list = []; this.adds = []; this.pulse = pulse; this.op = opacity;
    for (const m of np.partShapes(names)) {
      if (m.userData.shapeOf) { m.material = this.mat; m.renderOrder = 12; this.list.push(m); continue; }
      m.traverse((o) => { if (!o.isMesh || o.userData.proxy || o.userData.hl) return; const c = new THREE.Mesh(o.geometry, this.mat); c.userData.hl = true; c.renderOrder = 12; c.raycast = () => {}; o.add(c); this.adds.push(c); });
    }
  }
  update(t) { this.mat.opacity = this.pulse && !reduced ? this.op * (0.62 + 0.38 * Math.sin(t * 4.2)) : this.op; }
  dispose() { np.dropShapes(this.list); for (const c of this.adds) c.parent?.remove(c); this.mat.dispose(); }
}

// ---------- paths through the airplane: fuel, wires, air, oil, pressure ----------
// pts: build-coordinate points or part names; style: 'solid' | 'dash' | 'dot'; flow: markers moving along it (for
// something that moves: fuel, oil, air, current); pressure: () => 0..1 for a pitot or static line, drawn as a fill whose
// shade is the pressure, with a pulse that runs to the dead end and stops there (pressure is passed on, nothing flows
// through the instrument). reveal: () => 0..1 how much of the path is drawn (paths are revealed in order).
const mat = (color, op = 0.95, xray = true) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthTest: !xray, depthWrite: false, fog: false, toneMapped: false });
class Path {
  constructor(o) {
    this.o = o; this.g = new THREE.Group(); this.g.renderOrder = 30; craft.add(this.g); this.w = o.w || 0.012;
    const pts = o.pts.map((p) => V(...(typeof p === 'string' ? pc(p) : p)));
    const loc = pts.map((p) => V(-p.x, p.y, p.z).sub(PIVOT));      // craft-local
    this.curve = new THREE.CatmullRomCurve3(loc, false, 'catmullrom', 0.08); this.len = this.curve.getLength();
    const segs = Math.max(8, Math.round(this.len / 0.02));
    const xray = o.xray !== false;
    this.caseM = mat('#FFFFFF', 0.85, xray); this.lineM = mat(o.color, 0.96, xray);
    this.tube = new THREE.Mesh(new THREE.TubeGeometry(this.curve, segs, this.w, 8, false), this.lineM);
    this.casing = new THREE.Mesh(new THREE.TubeGeometry(this.curve, segs, this.w * 1.7, 8, false), this.caseM);
    this.casing.renderOrder = 30; this.tube.renderOrder = 31; this.g.add(this.casing, this.tube);
    this.count = this.tube.geometry.index.count; this.countC = this.casing.geometry.index.count;
    if (o.style === 'dash' || o.style === 'dot') this.dashTex();
    // moving markers: chevrons for things that flow; a ring for a pressure pulse
    this.marks = []; const n = o.flow ? Math.max(2, Math.round(this.len / (o.gap || 0.16))) : 0;
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(this.w * 2.4, this.w * 5, 10), mat(o.mark || '#FFFFFF', 1, xray)); m.renderOrder = 32; this.g.add(m); this.marks.push(m); }
    if (o.pressure) { this.ring = new THREE.Mesh(new THREE.TorusGeometry(this.w * 2.6, this.w * 0.8, 8, 18), mat('#FFFFFF', 1, xray)); this.ring.renderOrder = 32; this.g.add(this.ring); this.pulseT = 0; this.lastP = null; }
    this.u = 0;
  }
  dashTex() {
    // dashes: draw the tube in short pieces by hiding every other ring of faces (index ranges)
    const g = this.tube.geometry, idx = g.index.array, rs = 8 * 6, rings = idx.length / rs, on = this.o.style === 'dot' ? 1 : 3, off = this.o.style === 'dot' ? 2 : 2;
    const keep = []; for (let r = 0; r < rings; r++) if (r % (on + off) < on) for (let k = 0; k < rs; k++) keep.push(idx[r * rs + k]);
    g.setIndex(keep); this.count = keep.length;
  }
  update(dt, t) {
    const o = this.o, rv = clamp(o.reveal ? o.reveal() : 1, 0, 1), on = o.on ? o.on() : true;
    this.g.visible = rv > 0.001 && !!np;
    const segRing = 8 * 6;
    this.tube.geometry.setDrawRange(0, Math.floor((this.count / segRing) * rv) * segRing);
    this.casing.geometry.setDrawRange(0, Math.floor((this.countC / segRing) * rv) * segRing);
    const live = on && rv >= 0.999;
    if (o.pressure) {
      // the line's shade is the pressure in it; a change sends a pulse from the opening to the instrument
      const p = clamp(o.pressure(), 0, 1); const c = new THREE.Color(o.color).lerp(new THREE.Color('#FFFFFF'), 0.55 * (1 - p)); this.lineM.color.copy(c);
      if (this.lastP == null) this.lastP = p;
      if (Math.abs(p - this.lastP) > 0.004 && o.pulse !== false) { this.pulseT = 0.0001; this.lastP = p; }
      if (this.pulseT > 0) { this.pulseT += dt / 1.1; const u = Math.min(1, this.pulseT); const pos = this.curve.getPointAt(u), tan = this.curve.getTangentAt(u); this.ring.position.copy(pos); this.ring.quaternion.setFromUnitVectors(V(0, 0, 1), tan); this.ring.visible = live; this.ring.scale.setScalar(1 + 0.4 * Math.sin(u * 9)); if (this.pulseT >= 1.25) this.pulseT = 0; }
      else this.ring.visible = false;
    }
    if (this.marks.length) {
      const sp = (o.flow === true ? 0.25 : o.flow) * (o.speed ? o.speed() : 1);
      this.u = (this.u + (dt * sp) / Math.max(0.2, this.len)) % 1;
      this.marks.forEach((m, i) => {
        let u = (this.u + i / this.marks.length) % 1; if ((o.dir || 1) < 0) u = 1 - u;
        m.visible = live && sp !== 0; if (!m.visible) return;
        const pos = this.curve.getPointAt(u), tan = this.curve.getTangentAt(u).multiplyScalar(o.dir || 1); m.position.copy(pos); m.quaternion.setFromUnitVectors(V(0, 1, 0), tan);
      });
    }
    this.lineM.opacity = on ? 0.96 : 0.35; this.caseM.opacity = on ? 0.85 : 0.35;
  }
  end() { return onPlane(...this.o.pts.at(-1).constructor === String ? pc(this.o.pts.at(-1)) : this.o.pts.at(-1)); }
  dispose() { craft.remove(this.g); this.g.traverse((x) => { x.geometry?.dispose(); x.material?.dispose(); }); }
}

// ---------- a small second picture: a gauge seen from the seat while the camera is outside, or the reverse ----------
let pip = null; const pipEl = $('#pip'), pipNear = new THREE.PerspectiveCamera(40, 1.35, 0.02, 400), pipFar = new THREE.PerspectiveCamera(40, 1.35, 1.5, 90000);
function drawPip(dt = 0) {
  const on = !!pip && !!np; pipEl.hidden = !on; if (!on) return; pip.tc = (pip.tc || 0) - dt;
  const W = innerWidth, H = innerHeight, phone = W <= 760, w = Math.round(clamp(Math.min(free.w * (phone ? 0.42 : 0.3), (free.h * 0.6) / 0.72), 110, 260)), h = Math.round(w * 0.72);
  // a corner of the open area: the lower left one unless a label on the airplane is there (the inset must not cover
  // the gauge or the note the lesson is about), then lower right, then the upper corners; if every corner touches a
  // label, the one that covers least; checked twice a second
  if (!(pip.tc > 0)) {
    pip.tc = 0.5; const rects = [...labels.values()].filter((L) => L.el && !L.el.hidden && L.el.textContent).map((L) => L.el.getBoundingClientRect());
    const cover = (x0, y0) => rects.reduce((a, r) => a + Math.max(0, Math.min(r.right, x0 + w + 6) - Math.max(r.left, x0 - 6)) * Math.max(0, Math.min(r.bottom, y0 + h + 6) - Math.max(r.top, y0 - 6)), 0);
    const L = free.x + 10, Rr = free.x + free.w - w - 10, B = free.y + free.h - h - 10, T = free.y + 8;
    let cs = [[0, 0, L, B], [1, 0, Rr, B], [0, 1, L, T], [1, 1, Rr, T]];
    if (pip.side) cs = cs.filter((c) => c[0] === (pip.side === 'right' ? 1 : 0)); if (pip.top) cs = cs.filter((c) => c[1] === 1);
    let best = null; for (const c of cs) { const a = cover(c[2], c[3]); if (!best || a < best.a - 1) best = { c, a }; if (a === 0) break; }
    pip.right = !!best.c[0]; pip.up = !!best.c[1];
  }
  const x = Math.round(pip.right ? free.x + free.w - w - 10 : free.x + 10), y = Math.round(pip.up ? free.y + 8 : free.y + free.h - h - 10);
  Object.assign(pipEl.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  const v = resolve(pip.view, { x: 0, y: 0, w, h });
  for (const c of [pipNear, pipFar]) { c.position.copy(v.eye); if (isSeat(pip.view)) c.up.set(0, 1, 0).applyQuaternion(attitude()); else c.up.set(0, 1, 0); c.lookAt(v.at); c.fov = v.fov; c.aspect = w / h; c.clearViewOffset(); c.updateProjectionMatrix(); c.updateMatrixWorld(); }
  const lab = labelsEl.style.visibility; labelsEl.style.visibility = 'visible';
  // a view from the seat gets the same small cabin light as the main picture does from the seat
  showPaths(!isSeat(pip.view));
  const lp = cabinLamp.position.clone(), li = cabinLamp.intensity; if (isSeat(pip.view)) { cabinLamp.position.copy(v.eye); cabinLamp.intensity = 0.55; } else cabinLamp.intensity = 0;
  renderer.setViewport(x, H - y - h, w, h); renderer.setScissor(x, H - y - h, w, h); renderer.setScissorTest(true);
  renderer.clear(); renderer.render(outside, pipFar); renderer.clearDepth(); renderer.render(inside, pipNear);
  renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); labelsEl.style.visibility = lab; cabinLamp.position.copy(lp); cabinLamp.intensity = li;
}

// ---------- a faint copy of a needle where it was: the reading before a change ----------
const ghosts = new Map();
function ghost(name, on = true) {
  const old = ghosts.get(name); if (old) { old.parent?.remove(old); old.traverse((o) => o.material?.dispose?.()); ghosts.delete(name); }
  if (!on || !np) return; const n = np.byName(name); if (!n) return;
  n.updateMatrix(); const g = new THREE.Group(); g.matrixAutoUpdate = false; g.matrix.copy(n.matrix); g.matrixWorldNeedsUpdate = true;
  n.traverse((o) => { if (!o.isMesh || o.userData.hl || o.userData.proxy) return; const m = new THREE.Mesh(o.geometry, new THREE.MeshBasicMaterial({ color: '#7FD3FF', transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false })); o.updateMatrix(); const rel = new THREE.Matrix4(); for (let p = o; p && p !== n; p = p.parent) { p.updateMatrix(); rel.premultiply(p.matrix); } m.matrixAutoUpdate = false; m.matrix.copy(rel); m.renderOrder = 11; g.add(m); });
  n.parent.add(g); ghosts.set(name, g);
}

// ---------- what a lesson can draw (the UI calls these through A) ----------
const things = new Map();
function clearThings() { for (const th of things.values()) th.dispose(); things.clear(); for (const k of [...labels.keys()]) setLabel(k, {}); for (const k of [...ghosts.keys()]) ghost(k, false); }
function showPaths(on) { for (const th of things.values()) if (th instanceof Path) th.g.visible = on; }
function put(key, th) { things.get(key)?.dispose(); if (th) things.set(key, th); else things.delete(key); }
const hiddenNodes = new Set();
const A = {
  V, D2R, VIEWS, PLACES, sim,
  get np() { return np; }, get sys() { return sys; },
  view: (name, o) => setView(name, o), get viewName() { return cam.view; }, get inSeat() { return isSeat(cam.spec); },
  place(name) { if (PLACES[name]) sim.place = name; }, get placeName() { return sim.place; },
  pc, pbox, onPlane, P3,
  hl(key, names, o = {}) { put('hl:' + key, names && np ? new Highlight([].concat(names), o) : null); },
  path(key, o) { put('path:' + key, o && np ? new Path(o) : null); return things.get('path:' + key); },
  label: setLabel,
  pip(o) { pip = o ? { ...o, view: typeof o.view === 'string' ? VIEWS[o.view] : o.view } : null; if (pip) pipEl.querySelector('span').textContent = o.label || ''; },
  ghost,
  // hide parts that stand in front of what a step shows (a cutaway); the panel says what was taken off
  hide(names, on = true) { for (const n of [].concat(names)) { const o = np?.byName(n); if (!o) continue; o.visible = !on; if (on) hiddenNodes.add(n); else hiddenNodes.delete(n); } },
  showAll() { for (const n of hiddenNodes) { const o = np?.byName(n); if (o) o.visible = true; } hiddenNodes.clear(); },
  pickable(o) { pickable = o ? { ...o, names: new Map(Object.entries(o.parts).flatMap(([id, ns]) => [].concat(ns).map((n) => [n, id]))) } : null; if (!pickable) { cv.style.cursor = ''; hoverId = null; } },
  clear() { clearThings(); A.pip(null); A.pickable(null); A.showAll(); held = false; },
  project(p) { _v.copy(P3(p)).project(nearCam); return { x: (_v.x * 0.5 + 0.5) * innerWidth, y: (-_v.y * 0.5 + 0.5) * innerHeight, on: _v.z < 1 }; },
  set recZoom(k) { recZoom = k; }, set recSkip(v) { recSkip = !!v; },
  get moving() { return !!cam.tw || fade > 0.05 || sim.place !== placed; },
  hold(v) { held = !!v; }, keys: () => [...things.keys()],
  get time() { return t; }, freeRect: () => ({ ...free }),
  finishCamera() { if (cam.tw) { cam.tw.t = cam.tw.T; placeCamera(0); } },
  dissolve,
};

// ---------- three push-pull knobs the Blender model was built without ----------
// CABIN HT, CABIN AIR and the alternate static air valve are on the 172S panel (handbook Figure 7-2, items 25, 26 and
// 29) but not in the model. They are added here at approximate positions taken from that figure, and the lessons say so.
const knobs = [];
function addKnobs() {
  const dark = new THREE.MeshStandardMaterial({ color: '#202428', roughness: 0.55, metalness: 0.1 }), shaftM = new THREE.MeshStandardMaterial({ color: '#9AA3A9', roughness: 0.35, metalness: 0.8 });
  const red = new THREE.MeshStandardMaterial({ color: '#7E1F1A', roughness: 0.5 });
  const list = [
    ['Added_Cabin_Heat_Knob', 'cabinHt', [1.958, 1.104, 0.112], 0.0105, dark, 0.04],
    ['Added_Cabin_Air_Knob', 'cabinAir', [1.958, 1.104, 0.142], 0.0105, dark, 0.04],
    ['Added_Alt_Static_Knob', 'altStatic', [1.952, 1.103, -0.072], 0.0075, red, 0.025],
  ];
  for (const [name, ctl, [s, h, r], rad, m, travel] of list) {
    const g = new THREE.Group(); g.name = name;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 0.03, 12), shaftM); shaft.rotation.z = Math.PI / 2; shaft.position.x = 0.012;
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 0.92, 0.012, 24), m); knob.rotation.z = Math.PI / 2; knob.position.x = -0.006;
    for (const o of [shaft, knob]) { o.userData.part = name; o.castShadow = true; g.add(o); }
    g.position.copy(V(-s, h, r).sub(PIVOT)); craft.add(g); g.updateMatrixWorld(true);
    // the direction it pulls (toward the pilot), in the model's own frame
    const a = g.getWorldPosition(V()), b = onPlane(s + 1, h, r); np.root.attach(g);
    const la = np.root.worldToLocal(a.clone()), lb = np.root.worldToLocal(b.clone());
    knobs.push({ node: g, ctl, base: g.position.clone(), dir: lb.sub(la).normalize(), travel, v: 0 });
    np.addProxy(g, 0.012);
  }
}

// ---------- loop ----------
const clock = new THREE.Clock(); let t = 0, frames = 0, sys = null, ui = null;
const glass = [];
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.1); t += dt;
  if (sys) sys.step(dt, t);
  stepWorld(dt);
  if (fade > 0) { fade = Math.max(0, fade - dt / fadeT); dz.style.opacity = fade.toFixed(3); if (!fade) dz.hidden = true; }
  if (np) { np.step(dt, t); sys?.afterStep(dt, t); if (sys) for (const k of knobs) { const v = sys.c[k.ctl] || 0; k.v += (v - k.v) * Math.min(1, dt * 8); k.node.position.copy(k.base).addScaledVector(k.dir, k.v * k.travel); } }
  craft.quaternion.copy(attitude());
  for (const th of things.values()) th.update(dt, t);
  freeRect(); placeCamera(dt);
  world.update(dt, { x: sim.x, z: sim.z, alt: sim.h, hdg: sim.hdg }, farCam.position, t);
  sun.position.copy(craft.position).addScaledVector(world.sunScene, 30); sun.target.position.copy(craft.position); sunOut.position.copy(world.sunScene).multiplyScalar(1000);
  inside.environmentRotation.y = sim.hdg;
  const U = world.uniforms, sm = sun.shadow.map;
  if (sm) { U.uShMap.value = sm.texture; U.uShMat.value.copy(sun.shadow.matrix); }
  U.uShOn.value.set(sm ? 0.85 * clamp(1 - (sim.h - 60) / 240, 0, 1) : 0, 1 + sim.h * 0.75); U.uJet.value.w = 0;
  const seat = isSeat(cam.spec);
  for (const g of glass) { g.m.opacity = seat ? g.o * 0.28 : g.o; g.m.envMapIntensity = seat ? 0.25 : g.e; }
  // paths are drawn through the airplane (x-ray); from the seat they would lie across the panel, so they show outside only
  showPaths(!seat);
  if (!recSkip) { renderer.clear(); renderer.render(outside, farCam); renderer.clearDepth(); renderer.render(inside, nearCam); }   // recording mode draws only the frames it keeps
  drawLabels();
  if (!recSkip) drawPip(dt);
  ui?.frame(dt, t);
  if (isFallback()) fbFrame();
  frames++;
}
function resize() { renderer.setSize(innerWidth, innerHeight, false); }
addEventListener('resize', resize); resize();

goPlace(); frame();
// parts kept as separate objects: what a lesson may take off for a cutaway, and the warning-light labels
const KEEP = ['Cowl_Lower', /_on_Cowl_Lower$/, 'Wheel_Fairing_L', 'Wheel_Fairing_R', /_on_Wheel_Fairing_/, 'Battery_Box_Lid', 'Instrument_Panel', 'Glareshield', 'Spinner', 'Propeller',
  'Toe_Board', 'Floor_Mat_Pilot', 'Floor_Mat_Copilot', 'Center_Pedestal', 'Cabin_Liner_L', 'Seat_Pilot', 'Seat_Copilot', /^Annunciator_Lamp_/, 'Engine_Baffles', 'Baffle_Seals', 'Firewall'];
loadPlane2({ base: MODELS, keep: KEEP }).then((m) => {
  np = m; craft.add(np.group); np.group.position.copy(PIVOT).negate();
  np.group.traverse((o) => { if (o.isMesh) { o.castShadow = true; for (const mm of [].concat(o.material)) if (mm && mm.name === 'Glass' && !glass.some((g) => g.m === mm)) glass.push({ m: mm, o: mm.opacity, e: mm.envMapIntensity }); } });
  craft.updateMatrixWorld(true);
  addKnobs();
  sys = createSys(np, A);
  ui = createUI(A, sys);
  setView('hero', { instant: true });
  renderer.compile(outside, farCam); renderer.compile(inside, nearCam);
  if (/[?&]rec=1\b/.test(location.search)) startRec({ A, ui, sys, cam, renderer });
  requestAnimationFrame(() => { $('#loading').classList.add('done'); setTimeout(() => ($('#loading').hidden = true), 600); requestAnimationFrame(threeReady); });
}).catch((e) => { console.error(e); $('#loading div').textContent = 'The airplane did not load. Check your connection and reload the page.'; fail3d('model'); });

// ---------- without 3D: a picture of the lesson's view where the airplane would be ----------
// The lessons, the schematic card and the handbook keep working (the systems model runs without drawing). The pictures
// are this page's own screen (capture-sys-fb.cjs): each lesson moment as it opens, and each "point to the part" Test
// question with its lettered parts, before and after the answer. If the airplane itself could not load, the lessons
// can't run (they work its switches and gauges): the page then offers the schematic cards to read on their own.
const FBH = new Set(FBP.have || []);
let fbKey = null, fbDg = 'elec';
function fbPicKey() {
  if (!ui) return 'noplane';
  const s = ui.state();
  if (s.mode === 'study' && s.lesson != null) return `m-${s.lesson}-${s.mi}`;
  if (s.mode === 'test' && s.q) return FBH.has(`q-${s.q}-a`) ? `q-${s.q}-${s.checked ? 'b' : 'a'}` : 'q';
  return s.mode || 'start';
}
function fbFrame() {
  const el = document.getElementById('fb3d'); if (!el) return;
  if (ui) { const phone = innerWidth <= 760, f = free, pad = phone ? 6 : 10; el.style.cssText = `top:${Math.max(0, f.y) + 2}px;left:${Math.max(0, f.x) + pad}px;width:${Math.max(220, f.w - 2 * pad)}px;height:${Math.max(160, f.h - 4)}px`; }
  else el.style.cssText = '';
  const k = fbPicKey(); if (k === fbKey) return; fbKey = k;
  const alt = el.querySelector('.fb3d-alt'); if (alt) drawFb(alt);
}
function drawFb(box) {
  const k = fbKey || fbPicKey();
  el3(box, k);
}
function el3(box, k) {
  if (k === 'noplane') {
    // the airplane never loaded: the schematic cards on their own
    box.innerHTML = `<div class="fb-card"><h3>The schematic cards</h3><p>The lessons need the airplane to work its switches and gauges, so they wait for 3D. Each system's schematic card shows how its parts connect.</p>
      <div class="fbw-tabs" role="group" aria-label="Systems">${Object.entries(DIAGRAMS).map(([id, d]) => `<button type="button" data-fbdg="${id}" aria-pressed="${id === fbDg}">${d.title}</button>`).join('')}</div>
      <div class="fbdg">${diagramSVG(fbDg)}</div><p class="fbcap">Simplified teaching diagrams, as in the lessons. Retry 3D above to start the lessons.</p></div>`;
    return;
  }
  if (FBH.has(k)) {
    const q = k.startsWith('q-'), after = k.endsWith('-b');
    box.innerHTML = `<figure class="fbpic"><img src="${MODELS}fb/systems/${k}.webp" alt="${q ? (after ? 'The airplane with the right part named' : 'The airplane with the parts to choose from lettered') : 'This lesson’s view of the airplane'}"><figcaption>${q ? (after ? 'After the answer: each lettered part named.' : 'Choose the letter of the part in the panel.') : 'The view this lesson opens on. Work the controls in the panel; the schematic card and the readings in the panel show what changes.'}</figcaption></figure>`;
  } else if (k === 'q') box.innerHTML = '<div class="fb-card"><h3>Answer from the question and the card</h3><p>The conditions are in the question; the schematic card and the handbook are open to you as usual.</p></div>';
  else box.innerHTML = '<div class="fb-card"><h3>The lessons and the Test still work</h3><p>Each lesson moment shows a picture of the airplane from the view it opens on. The schematic card and the handbook beside it are the live ones: they change as you work the controls in the panel.</p></div>';
}
document.addEventListener('click', (e) => { const b = e.target.closest('#fb3d [data-fbdg]'); if (b) { fbDg = b.dataset.fbdg; const alt = document.querySelector('#fb3d .fb3d-alt'); if (alt) el3(alt, 'noplane'); } });
initFallback({ page: 'systems', stage: $('#stage'), loading: $('#loading'), host: document.body, cls: 'sys-fb', what: 'the schematic card, the handbook and a picture of each view', alt: (b) => { fbKey = fbPicKey(); drawFb(b); }, onShow: () => document.body.classList.add('no3d') });

// ---------- for the automated checks ----------
window.__sys = { A, sim, cam, VIEWS, PLACES, world, outside, inside, get time() { return t; }, get ui() { return ui; }, get sys() { return sys; }, get np() { return np; },
  get fade() { return fade; }, get pip() { return pip; }, craft, things, labels, free, nearCam, farCam, renderer, get frames() { return frames; }, setView, partUnder, pc };
