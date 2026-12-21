// The Aviationary Cessna 172S built in Blender, loaded from models/c172s.glb and parked on the tie-down beside the
// procedural walkaround airplane. models/c172s-rig.json carries every Blender driver (the custom properties on the
// C172S object and the expression that moves each part), so the parts move here exactly as they do in Blender.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Parked on the tie-down, nose east, main wheels on the painted marks. (It used to sit on the second tie-down beside the
// procedural airplane; it now replaces it, so it stands where that one stood and the same collision volumes fit it.)
export const NP_POS = new THREE.Vector3(0, 0, 0);
// Blender is Z-up; the glTF exporter turns every transform by this basis change (x, y, z) -> (x, z, -y).
const BC = new THREE.Matrix4().set(1, 0, 0, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1), BCi = BC.clone().transpose();
// Blender build coordinates (s aft of the spinner, h above the ground, r toward the pilot's right) to the page's world.
export const npWorld = (s, h, r) => new THREE.Vector3(-s, h, NP_POS.z + r);

// how fast each property follows its target, in its own units per second (doors take a little over a second)
const RATE = { door_L: 0.85, door_R: 0.85, window_L: 1.1, window_R: 1.1, baggage_door: 0.85, oil_door: 1.4, cowl_lift: 0.42, glovebox: 1.4, fuel_cap_L: 1.1, fuel_cap_R: 1.1,
  dipstick: 0.9, sun_visor_L: 1.4, sun_visor_R: 1.4, vent_L: 2, vent_R: 2, seatback_pilot: 0.9, seatback_copilot: 0.9, seat_pilot: 0.45, seat_copilot: 0.45, parking_brake: 3, fuel_shutoff: 3,
  master: 9, avionics: 9, fuel_pump: 9, beacon: 9, landing_light: 9, taxi_light: 9, nav_lights: 9, strobe: 9, pitot_heat: 9, yoke_pitch: 3.5, yoke_roll: 3.5, rudder: 3.5, trim: 2.5,
  throttle: 2.5, mixture: 2.5, flaps: 4.5, airspeed: 70, altitude: 2500, vspeed: 2500, heading: 120, bank: 40, pitch: 20, turn_rate: 2, slip: 2, cdi1: 2, gs1: 2, cdi2: 2, obs1: 120, obs2: 120,
  fuel_L: 20, fuel_R: 20 };
const SNAP = new Set(['ignition', 'fuel_selector']); // detents: jump straight to the new position
const LIGHTS = { Beacon_Light: '#FF2414', Strobe_Light_L: '#FFFFFF', Strobe_Light_R: '#FFFFFF', Nav_Light_L: '#FF2414', Nav_Light_R: '#2CFF5A', Tail_Position_Light: '#FFFFFF', Landing_Light_Lens: '#FFF3DC' };
const SCREENS = ['NavCom_1_Screen', 'NavCom_2_Screen', 'GPS_Receiver_Screen', 'Transponder_Screen'];

function halo(color) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, color); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: true })); s.renderOrder = 5; return s;
}

export async function loadPlane2({ base = 'models/', keep = [] } = {}) {
  const draco = new DRACOLoader().setDecoderPath(base + 'draco/');
  const loader = new GLTFLoader().setDRACOLoader(draco);
  const [gltf, rig] = await Promise.all([loader.loadAsync(base + 'c172s.glb'), fetch(base + 'c172s-rig.json').then((r) => { if (!r.ok) throw new Error('rig ' + r.status); return r.json(); })]);
  draco.dispose();
  const root = gltf.scene, byName = (n) => root.getObjectByName(n);
  root.updateMatrixWorld(true);
  // the export left the hub of each control wheel at the wrong place (moved by the wheel's own position, so it floated
  // under the nose): put those points back on the wheel
  for (const n of ['Control_Wheel_L', 'Control_Wheel_R']) {
    const o = byName(n), p = o?.isMesh && o.geometry.attributes.position; if (!p) continue;
    const at = o.getWorldPosition(new THREE.Vector3()), v = new THREE.Vector3(); let moved = 0;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (v.length() > 0.6) { v.add(at); p.setXYZ(i, v.x, v.y, v.z); moved++; } }
    if (moved) { p.needsUpdate = true; o.geometry.computeBoundingBox(); o.geometry.computeBoundingSphere(); }
  }

  // ---- properties and drivers ----
  const P = {}, T = {}, meta = {};
  for (const pr of rig.props) { P[pr.name] = T[pr.name] = pr.default; meta[pr.name] = pr; }
  const driven = [], keepSet = new Set();
  for (const d of rig.driven) {
    const node = byName(d.name); if (!node) { console.warn('Aviationary model: missing part', d.name); continue; }
    driven.push({ node, rest: node.matrix.clone(), pi: new THREE.Matrix4().set(...d.pi), loc: d.loc, rot: d.rot, scale: d.scale,
      fns: d.drivers.map((dr) => ({ path: dr.path, i: dr.i, f: new Function('p', 'return ' + dr.js) })) });
  }
  const _T = new THREE.Matrix4(), _R = new THREE.Matrix4(), _S = new THREE.Matrix4(), _M = new THREE.Matrix4(), _e = new THREE.Euler(), loc = [0, 0, 0], rot = [0, 0, 0];
  function evalDrivers() {
    for (const d of driven) {
      loc[0] = d.loc[0]; loc[1] = d.loc[1]; loc[2] = d.loc[2]; rot[0] = d.rot[0]; rot[1] = d.rot[1]; rot[2] = d.rot[2];
      for (const f of d.fns) (f.path === 'location' ? loc : rot)[f.i] = f.f(P);
      // Blender: local = parent-inverse x translation x rotation (Euler XYZ, which is Z*Y*X) x scale, then into glTF axes
      _T.makeTranslation(loc[0], loc[1], loc[2]); _R.makeRotationFromEuler(_e.set(rot[0], rot[1], rot[2], 'ZYX')); _S.makeScale(d.scale[0], d.scale[1], d.scale[2]);
      _M.copy(BC).multiply(d.pi).multiply(_T).multiply(_R).multiply(_S).multiply(BCi);
      _M.decompose(d.node.position, d.node.quaternion, d.node.scale);
    }
  }
  evalDrivers();
  // how far the rebuilt rest pose is from the exported one (should be ~1e-6): a check that the rig maps correctly
  let rigError = 0; for (const d of driven) { d.node.updateMatrix(); for (let i = 0; i < 16; i++) rigError = Math.max(rigError, Math.abs(d.node.matrix.elements[i] - d.rest.elements[i])); }

  // ---- materials: glass, printed faces, livery decals, lights and screens ----
  const lights = {}, screens = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true; o.receiveShadow = true;
    const fix = (m) => {
      if (m.userData.fixed) return m; m.userData.fixed = true;
      if (/Glass|^Light_/.test(m.name)) { m.transparent = true; m.depthWrite = false; o.castShadow = false; if (m.name === 'Glass') { m.side = THREE.DoubleSide; m.envMapIntensity = 1.4; } }
      else if (m.name === 'Skin_Decals') { m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -4; if (m.map) m.map.anisotropy = 8; o.castShadow = false; }
      else if (m.name === 'Livery_Magenta') m.color.set('#ff5a14'); // the pinstripe: the site's orange
      else if (/^TX_/.test(m.name) && !/^TX_scr/.test(m.name)) { m.transparent = false; m.alphaTest = 0.5; }
      return m;
    };
    o.material = Array.isArray(o.material) ? o.material.map(fix) : fix(o.material);
  });
  const ownedBy = (o, names) => { for (let p = o; p; p = p.parent) if (names.includes(p.name)) return p.name; return null; };
  root.traverse((o) => {
    if (!o.isMesh) return;
    if (ownedBy(o, Object.keys(LIGHTS)) && /^Light_/.test(o.material.name)) { const n = ownedBy(o, Object.keys(LIGHTS)); o.material = o.material.clone(); o.material.emissive = new THREE.Color(LIGHTS[n]); o.material.emissiveIntensity = 0; (lights[n] ||= []).push(o.material); }
    if (ownedBy(o, SCREENS)) { o.material = o.material.clone(); screens.push({ m: o.material, base: o.material.emissiveIntensity || 1 }); }
    if (/^Livery_/.test(o.name) || /^Livery_/.test(o.parent?.name || '')) { o.material = o.material.clone(); Object.assign(o.material, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); }
  });

  // ---- placement ----
  const group = new THREE.Group(); group.name = 'Aviationary_C172S'; group.position.copy(NP_POS); group.rotation.y = Math.PI / 2; group.add(root);
  group.updateMatrixWorld(true);
  // ---- one draw call per material for everything that never moves ----
  for (const d of driven) d.node.traverse((o) => keepSet.add(o));
  // keep: names or patterns of parts that must stay separate objects (to hide or show them, like the printed labels)
  const keepRe = keep.filter((k) => k instanceof RegExp), keepNames = keep.filter((k) => typeof k === 'string');
  for (const n of [...Object.keys(LIGHTS), ...SCREENS, ...keepNames]) byName(n)?.traverse((o) => keepSet.add(o));
  if (keepRe.length) root.traverse((o) => { if (o.name && keepRe.some((re) => re.test(o.name))) o.traverse((q) => keepSet.add(q)); });
  const groups = new Map(), drop = [], toRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
  // a part's name is its Blender object name; an object with several materials arrives as a group of meshes
  const partName = (o) => (o.parent && o.parent.type === 'Group' && o.parent !== root ? o.parent.name : o.name);
  root.traverse((o) => { if (o.isMesh) o.userData.part = partName(o); });
  root.traverse((o) => {
    if (!o.isMesh || keepSet.has(o) || Array.isArray(o.material)) return;
    const g = o.geometry, key = o.material.uuid + '|' + Object.keys(g.attributes).sort().join(',') + '|' + !!g.index;
    const geo = g.clone().applyMatrix4(_M.multiplyMatrices(toRoot, o.matrixWorld)); for (const k of Object.keys(geo.morphAttributes)) delete geo.morphAttributes[k];
    if (!groups.has(key)) groups.set(key, { m: o.material, geos: [], names: [] }); groups.get(key).geos.push(geo); groups.get(key).names.push(o.userData.part); drop.push(o);
  });
  for (const o of drop) {
    if (o.children.length) { const e = new THREE.Object3D(); e.name = o.name; e.position.copy(o.position); e.quaternion.copy(o.quaternion); e.scale.copy(o.scale); o.parent.add(e); while (o.children.length) e.add(o.children[0]); }
    o.parent.remove(o); o.geometry.dispose();
  }
  const merged = new THREE.Group(); merged.name = 'static'; root.add(merged);
  for (const { m, geos, names } of groups.values()) {
    const parts = []; let at = 0; for (let i = 0; i < geos.length; i++) { const n = (geos[i].index ? geos[i].index.count : geos[i].attributes.position.count) / 3; parts.push({ start: at, count: n, name: names[i] }); at += n; }
    const geo = geos.length > 1 ? mergeGeometries(geos, false) : geos[0]; if (!geo) continue; geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, m); mesh.castShadow = !m.transparent; mesh.receiveShadow = true; mesh.userData.parts = parts; merged.add(mesh);
  }
  // printed faces and labels (TX_*, alpha-tested, no depth write) lie on the surface they are printed on: draw them after
  // the solid parts, or a dial drawn later covers its own numbers (the draw order otherwise follows the order the
  // materials finished loading in, which changes from one page load to the next)
  root.traverse((o) => { if (o.isMesh && !Array.isArray(o.material) && /^TX_/.test(o.material.name) && !/^TX_scr/.test(o.material.name)) o.renderOrder = 1; });
  // Which part is under a ray: the first solid, visible surface. Returns its name and a mesh that covers just that part (for the highlight).
  const ghost = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); let lastPart = null;
  const shown = (o) => { for (let q = o; q && q !== group; q = q.parent) if (!q.visible) return false; return true; };
  function partAt(ray, far = 14) {
    for (const h of ray.intersectObject(group, true)) {
      if (h.distance > far) break; const o = h.object, mt = o.material;
      if (!o.isMesh || !mt || mt.transparent || mt.visible === false || mt === ghost || !shown(o)) continue;
      if (!o.userData.parts) return { name: o.userData.part, obj: o, distance: h.distance };
      const ps = o.userData.parts; let lo = 0, hi = ps.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (ps[mid].start <= h.faceIndex) lo = mid; else hi = mid - 1; }
      const pt = ps[lo];
      if (!lastPart || lastPart.src !== o || lastPart.pt !== pt) {
        if (lastPart) { lastPart.mesh.parent.remove(lastPart.mesh); lastPart.mesh.geometry.dispose(); }
        const g2 = new THREE.BufferGeometry(); g2.setIndex(o.geometry.index); for (const k in o.geometry.attributes) g2.setAttribute(k, o.geometry.attributes[k]); g2.setDrawRange(pt.start * 3, pt.count * 3); g2.boundingSphere = o.geometry.boundingSphere;
        const mesh = new THREE.Mesh(g2, ghost); mesh.raycast = () => {}; o.parent.add(mesh); lastPart = { src: o, pt, mesh };
      }
      return { name: pt.name, obj: lastPart.mesh, distance: h.distance };
    }
    return null;
  }
  // A generous, invisible grab volume round a small control, on a layer only the picking ray sees.
  const proxyMat = new THREE.MeshBasicMaterial({ visible: false });
  function addProxy(node, pad = 0.03) {
    node.updateWorldMatrix(true, true); const b = new THREE.Box3().setFromObject(node); if (b.isEmpty()) return; b.expandByScalar(pad);
    const m = new THREE.Mesh(new THREE.BoxGeometry(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z), proxyMat); b.getCenter(m.position); m.layers.set(1); m.userData.proxy = true; m.updateMatrixWorld(true); node.attach(m); // the box was sized in world space; attach keeps it there
  }

  // glow halos on the lights; the landing and taxi lights share the lens in the left wing's leading edge
  const halos = {};
  const addHalo = (key, nodeName, color, size, dx = 0) => { const n = byName(nodeName); if (!n) return; const h = halo(color); const c = new THREE.Box3().setFromObject(n).getCenter(new THREE.Vector3()); c.x += dx; h.position.copy(group.worldToLocal(c)); h.scale.setScalar(size); group.add(h); h.userData.node = n; h.userData.offset = h.position.clone().sub(group.worldToLocal(n.getWorldPosition(new THREE.Vector3()))); halos[key] = h; };
  addHalo('beacon', 'Beacon_Light', 'rgba(255,40,20,.7)', 0.9); addHalo('strobeL', 'Strobe_Light_L', 'rgba(255,255,255,.8)', 1.1); addHalo('strobeR', 'Strobe_Light_R', 'rgba(255,255,255,.8)', 1.1);
  addHalo('navL', 'Nav_Light_L', 'rgba(255,40,20,.6)', 0.5); addHalo('navR', 'Nav_Light_R', 'rgba(40,255,90,.6)', 0.5); addHalo('tail', 'Tail_Position_Light', 'rgba(255,255,255,.6)', 0.45);
  addHalo('landing', 'Landing_Light_Lens', 'rgba(255,240,215,.75)', 1.0, 0.05); addHalo('taxi', 'Landing_Light_Lens', 'rgba(255,240,215,.75)', 0.8, -0.05);

  // ---- the engine: starts on the key when it has fuel and spark, idles near 1,000 rpm, about 2,350 static at full throttle ----
  const eng = { running: false, crank: 0, starter: 0 };
  function fuelOK() {
    const sel = Math.round(P.fuel_selector); if (sel === 3 || T.fuel_shutoff > 0.5) return false;
    return sel === 1 ? P.fuel_L > 0.2 : sel === 2 ? P.fuel_R > 0.2 : P.fuel_L + P.fuel_R > 0.2;
  }
  function stepEngine(dt) {
    const ign = Math.round(T.ignition), mags = ign >= 1, starter = ign === 4 && T.master > 0.5;
    if (starter) { eng.starter += dt; if (!eng.running && fuelOK() && P.mixture > 0.15 && eng.starter > 1.1) eng.running = true; if (eng.running || eng.starter > 4) { T.ignition = P.ignition = 3; eng.starter = 0; } }
    else eng.starter = 0;
    if (eng.running && (!mags || !fuelOK() || P.mixture < 0.08)) eng.running = false;
    let goal = 0;
    if (eng.running) { goal = 1000 + P.throttle * 1350; if (P.mixture < 0.35) goal *= Math.max(0.55, P.mixture / 0.35); if (ign === 1 || ign === 2) goal -= 75; }
    else if (starter) goal = 260;
    P.rpm += (goal - P.rpm) * Math.min(1, dt / (goal > P.rpm ? 0.9 : 1.6)); if (P.rpm < 1) P.rpm = 0;
    P.prop_angle = (P.prop_angle + P.rpm * 6 * dt) % 360;
    if (eng.running) { const burn = (P.throttle * 9 + 2) / 3600 * dt; const sel = Math.round(P.fuel_selector); if (sel === 1) P.fuel_L = T.fuel_L = Math.max(0, P.fuel_L - burn); else if (sel === 2) P.fuel_R = T.fuel_R = Math.max(0, P.fuel_R - burn); else { P.fuel_L = T.fuel_L = Math.max(0, P.fuel_L - burn / 2); P.fuel_R = T.fuel_R = Math.max(0, P.fuel_R - burn / 2); } }
  }

  // ---- per frame ----
  let dirty = true;
  function step(dt, t) {
    for (const k in T) {
      if (k === 'rpm' || k === 'prop_angle') continue;
      const d = T[k] - P[k]; if (d === 0) continue;
      if (SNAP.has(k)) { P[k] = T[k]; dirty = true; continue; }
      const r = (RATE[k] ?? 2) * dt; let s = d * Math.min(1, dt * 7); if (Math.abs(s) > r) s = Math.sign(d) * r;
      P[k] = Math.abs(d) < 1e-4 * Math.max(1, (meta[k]?.max ?? 1) - (meta[k]?.min ?? 0)) ? T[k] : P[k] + s; dirty = true;
    }
    const rpm0 = P.rpm; if (eng.ext) eng.ext(dt); else stepEngine(dt); if (P.rpm !== rpm0 || P.rpm > 0) dirty = true;
    if (dirty) { evalDrivers(); dirty = false; }
    // lights need the battery: beacon flashes about once a second, strobes double-flash, the rest burn steady
    const pwr = T.master > 0.5, on = (k) => pwr && T[k] > 0.5;
    const beacon = on('beacon') ? Math.max(0, Math.sin(t * 5.7)) ** 6 : 0, ph = (t * 1.1) % 1, strobe = on('strobe') && (ph < 0.04 || (ph > 0.12 && ph < 0.16)) ? 1 : 0, nav = on('nav_lights') ? 1 : 0;
    const L = { Beacon_Light: beacon * 6, Strobe_Light_L: strobe * 9, Strobe_Light_R: strobe * 9, Nav_Light_L: nav * 3, Nav_Light_R: nav * 3, Tail_Position_Light: nav * 3, Landing_Light_Lens: (on('landing_light') || on('taxi_light')) ? 4 : 0 };
    for (const n in lights) for (const m of lights[n]) m.emissiveIntensity = L[n];
    const H = { beacon, strobeL: strobe, strobeR: strobe, navL: nav * 0.8, navR: nav * 0.8, tail: nav * 0.7, landing: on('landing_light') ? 1 : 0, taxi: on('taxi_light') ? 1 : 0 };
    for (const k in halos) { const h = halos[k]; h.material.opacity += (H[k] - h.material.opacity) * Math.min(1, dt * 30); h.visible = h.material.opacity > 0.01; if (h.visible) h.position.copy(group.worldToLocal(h.userData.node.getWorldPosition(new THREE.Vector3()))).add(h.userData.offset); }
    const scr = pwr && T.avionics > 0.5; for (const s of screens) s.m.emissiveIntensity = scr ? s.base : 0.04;
  }
  const set = (k, v) => { const m = meta[k]; if (!m) return; T[k] = Math.min(m.max, Math.max(m.min, v)); if (k === 'ignition' && T[k] === 4) eng.starter = 0; };

  // ---- any part by its Blender name, wherever it ended up: its box in the world, and meshes that cover only its shape ----
  const _v = new THREE.Vector3();
  function partRanges(name) { const out = []; for (const mesh of merged.children) for (const pt of mesh.userData.parts || []) if (pt.name === name) out.push({ mesh, pt }); return out; }
  function partBox(names) {
    const box = new THREE.Box3(); group.updateMatrixWorld(true);
    for (const name of [].concat(names)) {
      for (const { mesh, pt } of partRanges(name)) {
        const pos = mesh.geometry.attributes.position, idx = mesh.geometry.index;
        for (let i = pt.start * 3; i < (pt.start + pt.count) * 3; i++) { box.expandByPoint(_v.fromBufferAttribute(pos, idx ? idx.getX(i) : i).applyMatrix4(mesh.matrixWorld)); }
      }
      const node = byName(name); if (node) node.traverse((o) => { if (o.isMesh && o.material !== proxyMat && !o.userData.proxy) box.union(new THREE.Box3().setFromObject(o, true)); });
    }
    return box;
  }
  function partShapes(names) {
    const out = [];
    for (const name of [].concat(names)) {
      for (const { mesh, pt } of partRanges(name)) {
        const g2 = new THREE.BufferGeometry(); g2.setIndex(mesh.geometry.index); for (const k in mesh.geometry.attributes) g2.setAttribute(k, mesh.geometry.attributes[k]);
        g2.setDrawRange(pt.start * 3, pt.count * 3); g2.boundingSphere = mesh.geometry.boundingSphere;
        const m = new THREE.Mesh(g2, ghost); m.raycast = () => {}; m.userData.shapeOf = name; mesh.parent.add(m); out.push(m);
      }
      const node = byName(name); if (node && node.getObjectsByProperty('isMesh', true).some((o) => !o.userData.proxy)) out.push(node);
    }
    return out;
  }
  const dropShapes = (list) => { for (const m of list) if (m.userData.shapeOf) { m.parent.remove(m); m.geometry.dispose(); } };
  // every name a part can be picked by (for checks)
  const allParts = () => { const s = new Set(); for (const mesh of merged.children) for (const pt of mesh.userData.parts || []) s.add(pt.name); root.traverse((o) => { if (o.isMesh) s.add(o.userData.part); }); return s; };

  // a page can drive a part from its own state instead of the rig's expression (Section 4 drives the gauges and the
  // two halves of the master switch from its systems model): list = [{ path: 'rotation_euler' | 'location', i, f(p) }]
  function override(name, list) { const d = driven.find((x) => x.node.name === name); if (!d) return false; d.fns = list.map((o) => ({ path: o.path || 'rotation_euler', i: o.i, f: o.f })); dirty = true; return true; }
  const driverOf = (name) => driven.find((x) => x.node.name === name)?.fns.map((f) => ({ path: f.path, i: f.i, f: f.f })) || null;
  return { override, driverOf, group, root, byName, P, T, meta, set, step, eng, rigError, partCount: driven.length, merged, partAt, addProxy, partBox, partShapes, dropShapes, allParts, wake: () => { dirty = true; } };
}
