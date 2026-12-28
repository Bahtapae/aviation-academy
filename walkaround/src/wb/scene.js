// Section 5's 3D picture: the Blender Cessna 172S parked on the Section 3 airport's ramp, with the Stage 1 loading layer
// (models/c172s-loading.glb + .json) fitted to it: four people, three bags, two fuel volumes, the seat and baggage zones,
// a side cutaway and the four camera views made in Blender. The loading itself (who sits where, which bag is in which
// area, how much fuel) comes from the page's one scenario; this file only shows it and reports clicks.
//
// Frames: the loading file is in the airplane's glTF frame (x toward the pilot's left, y up, z forward; station s is at
// z = -(1.552 + 0.0254 s)). Anchors are parented to the airplane's nodes as the manifest says (front seats slide).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { loadPlane2 } from '../plane2.js';
import { HAZE } from '../cockpit/sky.js';
import { buildWorld, envSky } from '../aero/world.js';
import { clamp, lerp } from '../util.js';
import { makeRenderer, trackLoads, threeReady } from '../fallback3d.js';

const $ = (s) => document.querySelector(s);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const D2R = Math.PI / 180;
const MODELS = window.__AA_MODELS || '../walkaround/models/';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const FW = 1.552, IN = 0.0254;
export const st2z = (st) => -(FW + st * IN);
export const z2st = (z) => (-z - FW) / IN;

export function createScene({ onPick, onReady, onError, bounds, antialias = true, keepExtra = [] } = {}) {
  trackLoads();
  // a stand-in that draws nothing when this browser has no WebGL: the page's worksheet, graphs and questions keep working
  // (antialias: only the video demo mode turns it off, to compare speed in software rendering)
  const renderer = makeRenderer({ antialias, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.autoClear = false; renderer.localClippingEnabled = true;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  $('#stage').appendChild(renderer.domElement);
  const outside = new THREE.Scene(), inside = new THREE.Scene();
  outside.fog = new THREE.FogExp2(HAZE, 5.5e-5); inside.fog = new THREE.Fog(HAZE, 600, 5200);
  const farCam = new THREE.PerspectiveCamera(35, 1, 1.5, 90000), nearCam = new THREE.PerspectiveCamera(35, 1, 0.05, 6000);
  const world = buildWorld(); outside.add(world.group, world.sky);
  outside.add(new THREE.HemisphereLight('#CFE3FF', '#7C8A5A', 0.9));
  const sunOut = new THREE.DirectionalLight('#FFF1DC', 2.4); outside.add(sunOut);
  const envScene = new THREE.Scene(); envScene.add(envSky());
  const envGround = new THREE.Mesh(new THREE.CircleGeometry(3000, 32), new THREE.MeshBasicMaterial({ color: '#7F8A5E' })); envGround.rotation.x = -Math.PI / 2; envGround.position.y = -60; envScene.add(envGround);
  { const pm = new THREE.PMREMGenerator(renderer); inside.environment = pm.fromScene(envScene, 0.02).texture; pm.dispose(); }
  inside.add(new THREE.HemisphereLight('#E2E8EE', '#8E9A7A', 0.95));
  const sun = new THREE.DirectionalLight('#FFF1DC', 3.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 5, far: 70 }); inside.add(sun, sun.target);
  // a soft fill from the camera side, so the inside of the cutaway cabin reads
  const fill = new THREE.PointLight('#FFF6EA', 0, 9, 1.2); inside.add(fill);
  const craft = new THREE.Group(); inside.add(craft);
  const PIVOT = V(-2.75, 1.45, 0);
  const sim = { x: -137.5, z: -214, h: 1.45, hdg: Math.PI / 2 };   // the first row of tie-downs (the Section 4 spot)

  let np = null, C = null, man = null;   // the airplane, its C172S node, the loading manifest
  const nodes = {};                        // loading-layer nodes by name
  const anchors = {};                      // anchor id -> Object3D
  const loads = {};                        // load id -> Object3D
  const zoneMat = new Map();               // zone node -> material
  const M = (x, y, z) => (C ? C.localToWorld(V(x, y, z)) : V(x, y, z));
  const atStation = (st, y = 1.0, x = 0) => M(x, y, st2z(st));

  // ---------------------------------------------------------------- loading
  async function load() {
    man = await fetch(MODELS + 'c172s-loading.json').then((r) => { if (!r.ok) throw new Error('manifest ' + r.status); return r.json(); });
    const keep = [...man.cutaway.hide_nodes, ...man.cutaway.hide_nodes_only_in_published_model, 'Seat_Pilot', 'Seat_Copilot', 'Seat_Pilot_Back', 'Seat_Copilot_Back', 'Seat_Rear_Bench', 'Seat_Rear_Bench_Back', 'Cabin_Liner_R', /^Livery_Name_/, ...keepExtra];
    const [plane, gltf] = await Promise.all([
      loadPlane2({ base: MODELS, keep }),
      (async () => { const draco = new DRACOLoader().setDecoderPath(MODELS + 'draco/'); const g = await new GLTFLoader().setDRACOLoader(draco).loadAsync(MODELS + 'c172s-loading.glb'); draco.dispose(); return g; })(),
    ]);
    np = plane; craft.add(np.group); np.group.position.copy(PIVOT).negate();
    C = np.byName('C172S');
    // the seats go full aft before anything rides on them (the manifest: seat_pilot = seat_copilot = 1)
    for (const [k, v] of Object.entries(man.rig_for_seated_people)) if (k !== 'why') { np.P[k] = np.T[k] = v; }
    np.wake(); np.step(0.0001, 0); craft.updateMatrixWorld(true);
    const L = gltf.scene; L.traverse((o) => { if (o.name) nodes[o.name] = o; for (const m of o.isMesh ? [].concat(o.material) : []) if (m.name === 'Livery_Magenta') m.color.set('#ff5a14'); }); // the pinstripe: the site's orange, as in plane2.js
    // everything starts as a child of C172S in the frame it was exported in; then anchors move to their parents
    C.add(L); L.updateMatrixWorld(true);
    for (const a of man.anchors) {
      const n = nodes[a.node]; if (!n) continue; const parent = a.attach_to === 'C172S' ? C : np.byName(a.attach_to) || C;
      parent.add(n); n.position.fromArray(a.local_position); n.quaternion.fromArray(a.local_quaternion); n.scale.set(1, 1, 1); anchors[a.id] = n; n.userData.anchor = a;
    }
    for (const z of man.zones) {
      const n = nodes[z.node]; if (!n || !z.attach_to || !z.local_matrix_identity) continue; const p = np.byName(z.attach_to); if (!p) continue;
      p.add(n); n.position.set(0, 0, 0); n.quaternion.identity(); n.scale.set(1, 1, 1);
    }
    for (const l of man.loads) { const n = nodes[l.node]; if (n) { loads[l.id] = n; n.userData.load = l; } }
    // the duffel's fabric was exported in the old pink; it is blue now
    for (const n of Object.values(loads)) n.traverse((o) => { for (const m of o.isMesh ? [].concat(o.material) : []) if (m.name === 'WB_Bag_Hero') m.color.set('#1d6fd0'); });
    // materials: zones are tints that glow when their station is chosen; the people and bags cast shadows
    L.traverse((o) => {
      if (!o.isMesh) return; o.castShadow = !/^WB_(Zone|Boundary|Cut)/.test(nameOf(o)); o.receiveShadow = true;
      const nm = nameOf(o);
      if (/^WB_(Zone|Boundary)/.test(nm)) { const m = new THREE.MeshBasicMaterial({ color: zoneColor(nm), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, toneMapped: false }); o.material = m; zoneMat.set(o, m); o.renderOrder = 6; }
    });
    // fuel: an empty outline of each tank and a filled part cut off at the fuel level
    for (const side of ['L', 'R']) {
      const t = nodes['WB_Fuel_Tank_' + side]; if (!t) continue; const mesh = t.isMesh ? t : t.getObjectsByProperty('isMesh', true)[0]; if (!mesh) continue;
      const plane = new THREE.Plane(V(0, -1, 0), 0); fuelPlanes.push(plane);
      const fillM = new THREE.MeshStandardMaterial({ color: '#2F8FD8', transparent: true, opacity: 0.85, roughness: 0.35, clippingPlanes: [plane], depthWrite: true });
      const shell = new THREE.MeshBasicMaterial({ color: '#2F8FD8', transparent: true, opacity: 0.14, depthWrite: false, toneMapped: false });
      mesh.material = fillM; mesh.castShadow = false; const ghost = new THREE.Mesh(mesh.geometry, shell); ghost.raycast = () => {}; ghost.renderOrder = 7; mesh.add(ghost);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 30), new THREE.LineBasicMaterial({ color: '#1D5FA8', transparent: true, opacity: 0.55 })); edges.raycast = () => {}; mesh.add(edges); // lines pick within a metre: never let the outline catch clicks
      fuelTanks.push({ mesh, plane, box: null });
    }
    // the cut fuselage pieces are shown only in the cutaway
    for (const c of man.cutaway.show_nodes) if (nodes[c.node]) nodes[c.node].visible = false;
    addRuler(); addDatumPlane();
    craft.updateMatrixWorld(true);
    for (const f of fuelTanks) { f.mesh.geometry.computeBoundingBox(); }
    applyView('exterior', { instant: true });
    renderer.compile(outside, farCam); renderer.compile(inside, nearCam);
    ready = true; onReady?.();
  }
  const nameOf = (o) => { for (let p = o; p; p = p.parent) if (p.name && /^WB_/.test(p.name)) return p.name; return o.name || ''; };
  function zoneColor(nm) { return /Baggage_1/.test(nm) ? '#0E9F6E' : /Baggage_2|Boundary/.test(nm) ? '#C25E0C' : /Rear/.test(nm) ? '#7A4DB3' : '#1D5FA8'; }
  const fuelPlanes = [], fuelTanks = [];

  // ---------------------------------------------------------------- a station ruler and the datum plane
  let ruler = null, datum = null;
  function addRuler() {
    // a ruler along the cabin at floor height, on the side the cutaway camera looks from: ticks every 10 in
    const g = new THREE.Group(); const pts = [], x = 0.62, y = 0.55;
    pts.push(x, y, st2z(-10), x, y, st2z(150));
    for (let s = -10; s <= 150; s += 10) pts.push(x, y, st2z(s), x, y + (s % 50 === 0 ? 0.07 : 0.04), st2z(s));
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const line = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: '#18232B', depthTest: false, transparent: true, opacity: 0.85 })); line.renderOrder = 20;
    g.add(line); g.visible = false; C.add(g); ruler = g;
  }
  function addDatumPlane() {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ color: '#FF5E1A', transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
    m.rotation.y = Math.PI / 2; m.rotation.y = 0; m.position.set(0, 1.05, st2z(0)); m.renderOrder = 8; m.visible = false; C.add(m); datum = m;
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: '#FF5E1A' })); m.add(e);
  }

  // ---------------------------------------------------------------- the scenario on the model
  // L = { seats: { pilot, front, rearL, rearR } (lb), bags: [{ id, lb, at }], fuelGal, showFuelGal (what the tanks show) }
  const SEAT_LOAD = { pilot: 'pilot', front: 'front_passenger', rearL: 'rear_passenger_l', rearR: 'rear_passenger_r' };
  const AREA_ANCHOR = { b1: 'baggage_1', b2: 'baggage_2' };
  const RAMP = ['ramp_1', 'ramp_2', 'ramp_3'];
  let shown = null;
  function setLoading(L) {
    if (!np) { shown = L; return; }
    shown = L;
    for (const [seat, id] of Object.entries(SEAT_LOAD)) { const n = loads[id]; if (n) n.visible = (L.seats[seat] || 0) > 0; }
    // bags: in an area side by side across the floor; not loaded: on the ramp beside the airplane (hidden if 0 lb)
    const byArea = { b1: [], b2: [], ramp: [] };
    for (const b of L.bags) { const id = 'bag_' + b.id; const n = loads[id]; if (!n) continue; if (b.at === 'ramp' && !(b.lb > 0)) { n.visible = false; continue; } n.visible = true; byArea[b.at in byArea ? b.at : 'ramp'].push(n); }
    for (const area of ['b1', 'b2']) {
      const list = byArea[area], anc = anchors[AREA_ANCHOR[area]]; if (!anc) continue;
      const widths = list.map((n) => { n.position.set(0, 0, 0); const b = new THREE.Box3().setFromObject(n); return Math.max(0.2, b.max.x - b.min.x); });
      const total = widths.reduce((a, w) => a + w + 0.04, -0.04); let x = -total / 2;
      list.forEach((n, i) => { anc.add(n); n.position.set(x + widths[i] / 2, 0, 0); n.quaternion.identity(); x += widths[i] + 0.04; });
    }
    byArea.ramp.forEach((n, i) => { const a = anchors[RAMP[i % 3]]; if (a) { a.add(n); n.position.set(0, 0, 0); n.quaternion.identity(); } });
    // fuel level: the clip plane at the height of the fuel, as a share of each tank (usable fuel split evenly)
    const gal = L.showFuelGal != null ? L.showFuelGal : L.fuelGal, f = clamp(gal / 53, 0, 1);
    craft.updateMatrixWorld(true);
    for (const t of fuelTanks) {
      const bb = t.mesh.geometry.boundingBox.clone().applyMatrix4(t.mesh.matrixWorld), h = bb.min.y + (bb.max.y - bb.min.y) * (f <= 0 ? -0.01 : 0.04 + 0.96 * f);
      t.plane.constant = h; t.mesh.visible = fuelShown;
    }
    labelsDirty = true;
  }
  let fuelShown = true;

  // ---------------------------------------------------------------- highlight a station (its zones glow)
  const ZONES = {
    front: ['WB_Zone_Pilot_Seat', 'WB_Zone_Pilot_Seat_Back', 'WB_Zone_Front_Passenger_Seat', 'WB_Zone_Front_Passenger_Seat_Back'],
    rear: ['WB_Zone_Rear_Seat', 'WB_Zone_Rear_Seat_Back'], b1: ['WB_Zone_Baggage_1_Floor', 'WB_Zone_Baggage_1_Wall'],
    b2: ['WB_Zone_Baggage_2_Floor', 'WB_Zone_Baggage_2_Wall', 'WB_Boundary_Station_108'], fuel: [],
  };
  let active = null, softZones = [], pulse = true;
  function highlight(st, { soft = [], still = false } = {}) { active = st; softZones = soft; pulse = !still; labelsDirty = true; }
  function zoneStep(t) {
    const glow = (reduced || !pulse) ? 0.5 : 0.36 + 0.18 * Math.sin(t * 4);
    for (const [st, list] of Object.entries(ZONES)) {
      const on = st === active, soft = softZones.includes(st);
      for (const nm of list) { const n = nodes[nm]; if (!n) continue; n.traverse((o) => { const m = zoneMat.get(o); if (m) m.opacity = on ? glow : soft ? 0.22 : 0; }); }
    }
    for (const t of fuelTanks) t.mesh.material.emissive?.setHex(active === 'fuel' ? 0x0a3a6a : 0x000000);
  }

  // ---------------------------------------------------------------- the cutaway
  let cut = false;
  const hiddenMat = new THREE.MeshBasicMaterial({ visible: false }), saved = new Map();
  function setCutaway(on) {
    if (!np || cut === on) return; cut = on;
    const hideOwn = (n) => {
      // hide a part's own surfaces, not the separate parts attached to it (Blender hides objects one by one)
      const own = n.isMesh ? [n] : n.children.filter((c) => c.isMesh && c.userData.part === n.name);
      for (const m of own) { if (on) { if (!saved.has(m)) saved.set(m, m.material); m.material = hiddenMat; } else if (saved.has(m)) { m.material = saved.get(m); saved.delete(m); } }
    };
    for (const nm of [...man.cutaway.hide_nodes, ...man.cutaway.hide_nodes_only_in_published_model]) { const n = np.byName(nm); if (n) hideOwn(n); }
    for (const c of man.cutaway.show_nodes) if (nodes[c.node]) nodes[c.node].visible = on;
  }

  // ---------------------------------------------------------------- views (the four from Blender, plus a wide one)
  const cam = { spec: null, name: '', tw: null, orbit: { yaw: 0, pitch: 0 } };
  function viewSpec(name) {
    if (!man) return null;
    const v = man.views.find((x) => x.node === { exterior: 'WB_View_Exterior_Loading', cabin: 'WB_View_Cabin', baggage: 'WB_View_Baggage', side: 'WB_View_Side_Cutaway' }[name]);
    if (name === 'profile') return { pos: [12, 1.25, -2.75], target: [0, 1.25, -2.75], fov: 20, ortho: 7.8, cutaway: true, fuel: true, rig: {} };
    if (name === 'hero') return { pos: [4.6, 2.1, -8.2], target: [0.0, 1.0, -3.0], fov: 38, cutaway: false, fuel: true, rig: { door_L: 1, baggage_door: 1 } };
    if (!v) return null;
    return { pos: v.position, target: v.target, fov: v.fov_vertical_deg, ortho: v.ortho_width_m, cutaway: v.cutaway, fuel: v.show_fuel, rig: v.rig_props };
  }
  function applyView(name, { instant = false } = {}) {
    const spec = viewSpec(name); if (!spec) return;
    const prev = cam.spec; cam.spec = spec; cam.name = name; cam.orbit.yaw = cam.orbit.pitch = 0;
    setCutaway(!!spec.cutaway); fuelShown = spec.fuel !== false; for (const t of fuelTanks) t.mesh.visible = fuelShown;
    for (const k of ['door_L', 'baggage_door']) np.set(k, spec.rig?.[k] ? 1 : 0);
    ruler.visible = (name === 'side' || name === 'profile') && rulerOn; labelsDirty = true;
    if (!prev || instant || reduced) { cam.tw = null; return; }
    cam.tw = { t: 0, T: 0.7, from: prev };
  }
  let rulerOn = true;
  const free = { x: 0, y: 0, w: 1, h: 1 };
  function freeRect() {
    // a page that lays out its own open area (Section 11) hands it over as { x, y, w, h }; Section 5 leaves this out
    if (bounds) { const r = bounds(); if (r && r.w > 40 && r.h > 40) { Object.assign(free, r); return; } }
    const W = innerWidth, H = innerHeight, phone = W <= 760; let x0 = 0, y0 = 0, x1 = W, y1 = H;
    for (const el of [$('#panel'), $('#start'), $('#book')]) {
      if (!el || el.hidden) continue; const r = el.getBoundingClientRect(); if (r.width < 2) continue;
      if (!phone && r.left > W * 0.4) x1 = Math.min(x1, r.left - 8); else if (phone) y1 = Math.min(y1, r.top - 4);
    }
    const dock = $('#dock'); if (dock && !dock.hidden && !phone) { const r = dock.getBoundingClientRect(); if (r.height > 2) y1 = Math.min(y1, r.top - 6); }
    const t = $('#title')?.getBoundingClientRect(); if (t) y0 = Math.max(y0, t.bottom + 4);
    if (x1 - x0 < 160) { x0 = 0; x1 = W; } if (y1 - y0 < 110) { y1 = Math.max(y1, y0 + 110); }
    Object.assign(free, { x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
  }
  function resolve(spec, R = free) {
    const eye = M(...spec.pos), at = M(...spec.target), o = cam.orbit;
    if (o.yaw || o.pitch) { const d = eye.clone().sub(at); d.applyAxisAngle(V(0, 1, 0), o.yaw); const side = V().crossVectors(V(0, 1, 0), d).normalize(); d.applyAxisAngle(side, o.pitch); eye.copy(at).add(d); }
    const aspect = Math.max(0.3, R.w / R.h);
    if (spec.ortho) {
      // straight from the side, from far away with a narrow lens (nearly orthographic: stations stay to scale)
      const dir = eye.clone().sub(at).normalize(), d = 40, e2 = at.clone().addScaledVector(dir, d);
      const halfW = spec.ortho / 2, need = Math.max(halfW / aspect, 0.95);
      return { eye: e2, at, fov: (2 * Math.atan(need / d)) / D2R };
    }
    // keep the Blender framing's width when the open area is narrower than 16:9
    const fw = 2 * Math.atan(Math.tan((spec.fov * D2R) / 2) * (16 / 9)), need = (2 * Math.atan(Math.tan(fw / 2) / aspect)) / D2R;
    return { eye, at, fov: clamp(Math.max(spec.fov, need), 10, 80) };
  }
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  function placeCamera(dt) {
    if (!cam.spec) return; let v = resolve(cam.spec);
    if (cam.tw) { cam.tw.t = Math.min(cam.tw.T, cam.tw.t + dt); const k = ease(cam.tw.t / cam.tw.T), a = resolve(cam.tw.from); v = { eye: a.eye.lerp(v.eye, k), at: a.at.lerp(v.at, k), fov: lerp(a.fov, v.fov, k) }; if (cam.tw.t >= cam.tw.T) cam.tw = null; }
    const o = cam.orbit; if (!drag) { o.yaw *= Math.exp(-dt * 0.7); o.pitch *= Math.exp(-dt * 0.7); if (Math.abs(o.yaw) < 1e-4) o.yaw = 0; if (Math.abs(o.pitch) < 1e-4) o.pitch = 0; }
    const W = innerWidth, H = innerHeight, R = free, cx = R.x + R.w / 2, cy = R.y + R.h / 2;
    const Wf = 2 * Math.max(cx, W - cx), Hf = 2 * Math.max(cy, H - cy), ox = Wf / 2 - cx, oy = Hf / 2 - cy;
    const focal = R.h / 2 / Math.tan((v.fov / 2) * D2R), fov = clamp((2 * Math.atan(Hf / 2 / focal)) / D2R, 0.5, 120);
    for (const c of [farCam, nearCam]) { c.position.copy(v.eye); c.up.set(0, 1, 0); c.lookAt(v.at); c.fov = fov; c.aspect = Wf / Hf; c.setViewOffset(Wf, Hf, ox, oy, W, H); c.updateProjectionMatrix(); c.updateMatrixWorld(); }
    nearCam.near = cam.spec.ortho ? 30 : 0.05; nearCam.far = cam.spec.ortho ? 60 : 6000; nearCam.updateProjectionMatrix();
    farCam.near = cam.spec.ortho ? 1.5 : 0.7; farCam.updateProjectionMatrix();   // low beside the airplane: the ground at the bottom of the screen is about 1 m away
    fill.position.copy(v.eye); fill.intensity = cam.spec.cutaway ? 1.6 : 0; fill.distance = cam.spec.ortho ? 60 : 9;
  }

  // ---------------------------------------------------------------- pointer: drag to look a little, click to pick
  const cv = renderer.domElement; let drag = null;
  cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', (e) => {
    if (!drag) { hover(e); return; }
    if (cam.spec?.ortho) return; // the scaled side view stays square to the airplane
    const o = cam.orbit; o.yaw = clamp(o.yaw - (e.clientX - drag.x) * 0.005, -0.8, 0.8); o.pitch = clamp(o.pitch + (e.clientY - drag.y) * 0.004, -0.35, 0.45); drag.x = e.clientX; drag.y = e.clientY;
  });
  const endDrag = (e) => { const d = drag; drag = null; if (!d || e.type !== 'pointerup' || Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 7) return; const p = pickAt(e.clientX, e.clientY); if (p) onPick?.(p); };
  cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);
  const ray = new THREE.Raycaster();
  // what is under the pointer: a person, a bag, a zone (seat or baggage area) or a fuel tank
  function pickAt(x, y) {
    if (!np) return null; const ndc = new THREE.Vector2((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(ndc, nearCam);
    const targets = []; for (const n of Object.values(loads)) if (n.visible) targets.push(n);
    for (const list of Object.values(ZONES)) for (const nm of list) if (nodes[nm]) targets.push(nodes[nm]);
    for (const t of fuelTanks) if (t.mesh.visible) targets.push(t.mesh);
    for (const nm of ['Seat_Pilot', 'Seat_Copilot', 'Seat_Rear_Bench']) { const n = np.byName(nm); if (n) targets.push(n); }
    for (const h of ray.intersectObjects(targets, true)) {
      const nm = nameOf(h.object), part = h.object.userData.part || '';
      // a person or a bag: the hit is one of its meshes (glTF names them Name_mesh, Name_mesh_1...), so go up to the load
      let lo = null; for (let o = h.object; o && !lo; o = o.parent) lo = o.userData.load || null;
      if (lo) { if (lo.id.startsWith('bag_')) return { kind: 'bag', id: lo.id.slice(4) }; const seat = Object.keys(SEAT_LOAD).find((k) => SEAT_LOAD[k] === lo.id); if (seat) return { kind: 'seat', id: seat }; }
      if (/Fuel_Tank/.test(nm)) return { kind: 'station', id: 'fuel' };
      for (const [st, list] of Object.entries(ZONES)) if (list.includes(nm)) return { kind: 'station', id: st, point: h.point.clone() };
      if (/Seat_Pilot/.test(part)) return { kind: 'seat', id: 'pilot' }; if (/Seat_Copilot/.test(part)) return { kind: 'seat', id: 'front' };
      if (/Seat_Rear/.test(part)) { const lp = C.worldToLocal(h.point.clone()); return { kind: 'seat', id: lp.x > 0 ? 'rearL' : 'rearR' }; }
    }
    return null;
  }
  function hover(e) { if (e.pointerType === 'touch') return; const p = pickAt(e.clientX, e.clientY); cv.style.cursor = p ? 'pointer' : ''; }

  // ---------------------------------------------------------------- labels and hotspots (HTML over the picture)
  const labelsEl = $('#labels'); const labels = new Map(); let labelsDirty = true;
  // key -> { at: () => Vector3 | Vector3, html, cls, side, button (a focusable hotspot), onClick }
  function setLabel(key, o) {
    let L = labels.get(key);
    if (!o) { if (L) { L.el.remove(); labels.delete(key); } return; }
    if (!L) { const el = document.createElement(o.button ? 'button' : 'div'); if (o.button) el.type = 'button'; el.className = 'lbl'; labelsEl.appendChild(el); L = { el }; labels.set(key, L); if (o.button) el.addEventListener('click', () => L.onClick?.()); }
    if (L.html !== o.html) { L.el.innerHTML = o.html; L.html = o.html; }
    L.el.className = 'lbl ' + (o.cls || ''); L.at = o.at; L.side = o.side || 'up'; L.onClick = o.onClick; L.dy = o.dy || 0; if (o.label) L.el.setAttribute('aria-label', o.label);
  }
  const clearLabels = (prefix) => { for (const k of [...labels.keys()]) if (!prefix || k.startsWith(prefix)) setLabel(k, null); };
  const _v = V();
  // labels never cover each other: a label that would overlap one already placed moves away from its point (and
  // loses its pointer stem, since it no longer points straight at it)
  function drawLabels() {
    const placed = [];
    for (const L of labels.values()) {
      const p = typeof L.at === 'function' ? L.at() : L.at; if (!p) { L.el.hidden = true; continue; }
      _v.copy(p).project(nearCam); const x = (_v.x * 0.5 + 0.5) * innerWidth, y = (-_v.y * 0.5 + 0.5) * innerHeight + L.dy;
      const vis = _v.z < 1 && x > free.x - 10 && x < free.x + free.w + 10 && y > free.y - 6 && y < free.y + free.h + 6; L.el.hidden = !vis; if (!vis) continue;
      if (!L.w || L.sized !== L.html) { L.w = L.el.offsetWidth; L.h = L.el.offsetHeight; L.sized = L.html; }
      const w = L.w, h = L.h, dir = L.side === 'down' ? 1 : -1; let left = x - w / 2, top = L.side === 'down' ? y + 8 : L.side === 'center' ? y - h / 2 : y - h - 8, moved = false;
      for (let k = 0; k < 5 && placed.some((r) => left < r.r + 3 && left + w > r.l - 3 && top < r.b + 2 && top + h > r.t - 2); k++) { top += dir * (h + 4); moved = true; }
      placed.push({ l: left, r: left + w, t: top, b: top + h });
      L.el.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
      L.el.dataset.side = L.side; L.el.classList.toggle('nudged', moved);
    }
  }
  // where a thing is now (for labels)
  function anchorPos(id, dy = 0) { const a = anchors[id]; if (!a) return null; return a.getWorldPosition(V()).add(V(0, dy, 0)); }
  function loadPos(id, dy = 0.0) { const n = loads[id]; if (!n || !n.visible) return null; const b = new THREE.Box3().setFromObject(n); if (b.isEmpty()) return null; const c = b.getCenter(V()); c.y = b.max.y + dy; return c; }
  function partPoint(name) { if (!np) return null; const b = np.partBox(name); return b.isEmpty() ? null : b.getCenter(V()); }

  // ---------------------------------------------------------------- the loop
  const clock = new THREE.Clock(); let t = 0, frames = 0, ready = false;
  let paused = false;
  function frame() {
    requestAnimationFrame(frame);
    if (paused) { clock.getDelta(); return; }   // a page that hides the 3D stops drawing it (Section 11); Section 5 never pauses
    const dt = Math.min(clock.getDelta(), 0.1); t += dt;
    if (np) { np.step(dt, t); zoneStep(t); }
    freeRect(); placeCamera(dt);
    world.update(dt, { x: sim.x, z: sim.z, alt: sim.h, hdg: sim.hdg }, farCam.position, t);
    sun.position.copy(craft.position).addScaledVector(world.sunScene, 30); sun.target.position.copy(craft.position); sunOut.position.copy(world.sunScene).multiplyScalar(1000);
    inside.environmentRotation.y = sim.hdg;
    const U = world.uniforms, sm = sun.shadow.map; if (sm) { U.uShMap.value = sm.texture; U.uShMat.value.copy(sun.shadow.matrix); } U.uShOn.value.set(sm ? 0.85 : 0, 1 + sim.h * 0.75); U.uJet.value.w = 0;
    renderer.clear(); renderer.render(outside, farCam); renderer.clearDepth(); renderer.render(inside, nearCam);
    drawLabels(); frames++;
    if (ready && frames > 1 && !told) { told = true; threeReady(); }
  }
  let told = false;
  function resize() { renderer.setSize(innerWidth, innerHeight, false); }
  addEventListener('resize', resize); resize(); frame();
  load().catch((e) => { console.error(e); onError?.(e); });

  return {
    get ready() { return ready; }, get frames() { return frames; }, get viewName() { return cam.name; }, get moving() { return !!cam.tw; }, get cutaway() { return cut; },
    get np() { return np; }, nodes, anchors, loads, fuelTanks, free, renderer, nearCam,
    setLoading, highlight, view: applyView, setLabel, clearLabels, anchorPos, loadPos, partPoint, atStation, M,
    ruler(on) { rulerOn = on; if (ruler) ruler.visible = on && (cam.name === 'side' || cam.name === 'profile'); },
    datum(on) { if (datum) datum.visible = !!on; },
    finishCamera() { if (cam.tw) { cam.tw.t = cam.tw.T; placeCamera(0); } },
    project(p) { _v.copy(p).project(nearCam); return { x: (_v.x * 0.5 + 0.5) * innerWidth, y: (-_v.y * 0.5 + 0.5) * innerHeight, on: _v.z < 1 }; },
    pickAt, get time() { return t; },
    pause(on) { paused = !!on; }, get paused() { return paused; },
    // Demo mode for the module videos (planning/demo/): with the page's own loop paused, draw exactly one frame with
    // a given camera (scene frame: the airplane's pivot at the origin, nose along +x), time and size. Sections 5 and 11
    // never call it, so nothing they show changes.
    video: {
      craft, sim, world, sun, nodes, anchors, loads, setCutaway, highlight,
      // farNear: the outside world's near plane (1.5 m, as the page uses); a low camera close to a wheel sets it nearer,
      // or the ramp in front of the lens is cut away
      draw({ dt = 0, t = 0, eye, at, fov = 35, w = 1920, h = 1080, fillLight = 0, farNear = 1.5 }) {
        const s = renderer.getSize(new THREE.Vector2()); if (s.x !== w || s.y !== h) renderer.setSize(w, h, false);
        if (np) { np.step(dt, t); zoneStep(t); }
        farCam.near = farNear;
        for (const c of [farCam, nearCam]) { c.position.copy(eye); c.up.set(0, 1, 0); c.lookAt(at); c.fov = fov; c.aspect = w / h; c.clearViewOffset(); c.updateProjectionMatrix(); c.updateMatrixWorld(); }
        nearCam.near = 0.05; nearCam.far = 6000; nearCam.updateProjectionMatrix(); fill.position.copy(eye); fill.intensity = fillLight; fill.distance = 9;
        world.update(dt, { x: sim.x, z: sim.z, alt: sim.h, hdg: sim.hdg }, farCam.position, t);
        sun.position.copy(craft.position).addScaledVector(world.sunScene, 30); sun.target.position.copy(craft.position); sunOut.position.copy(world.sunScene).multiplyScalar(1000);
        inside.environmentRotation.y = sim.hdg;
        const U = world.uniforms, sm = sun.shadow.map; if (sm) { U.uShMap.value = sm.texture; U.uShMat.value.copy(sun.shadow.matrix); } U.uShOn.value.set(sm ? 0.85 : 0, 1 + sim.h * 0.75); U.uJet.value.w = 0;
        renderer.clear(); renderer.render(outside, farCam); renderer.clearDepth(); renderer.render(inside, nearCam);
      },
    },
  };
}
