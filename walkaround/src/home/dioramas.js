// The pictures on the homepage's section cards: one small "diorama" per section, built from the course's own 3D models
// (the Cessna 172S, the KXYZ airport of Section 7, the clouds and storms of Section 6, the landmarks of Test Yourself)
// on a plinth in the same dark studio as the homepage stage, so the eleven pictures read as one set.
// A capture page only (build-home.mjs --dev -> dist/home-dio.html?d=<id>&w=&h=); capture-home.cjs saves the pictures.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { loadPlane2 } from '../plane2.js';
import { studioEnv } from './stage.js';

const MODELS = '../models/';
const q = new URLSearchParams(location.search);
const W = +q.get('w') || 1120, H = +q.get('h') || 700, ID = q.get('d') || 'weather';
const D2R = Math.PI / 180;
const srgb = (hex) => { const o = {}; new THREE.Color(hex).getRGB(o, THREE.SRGBColorSpace); return new THREE.Vector3(o.r, o.g, o.b); };

// ---------------------------------------------------------------- the studio (as in stage.js)
const canvas = document.createElement('canvas'); canvas.style.cssText = `width:${W}px;height:${H}px;display:block`; document.body.appendChild(canvas);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.localClippingEnabled = true;
const scene = new THREE.Scene();
{ const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(studioEnv(), 0.02).texture; pm.dispose(); }
scene.environmentIntensity = 0.55;
const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 600);

const MOOD = {
  day:    { top: '#08131c', hor: '#16293a', glow: '#2f5470', key: '#fff3e2', keyI: 1, rim: '#9cc4ff', rimI: 1, hemiS: '#b7d3ee', hemiG: '#2a2418', hemiI: 0.55, env: 0.55 },
  dawn:   { top: '#0a1120', hor: '#2a2236', glow: '#6b4250', key: '#ffd3a1', keyI: 1.05, rim: '#e6ecff', rimI: 0.9, hemiS: '#9fb2da', hemiG: '#2a1d18', hemiI: 0.45, env: 0.45 },
  storm:  { top: '#0a1118', hor: '#253039', glow: '#4f5a63', key: '#ffd8b0', keyI: 0.95, rim: '#a9c0d6', rimI: 0.7, hemiS: '#93a6b8', hemiG: '#1c1a18', hemiI: 0.5, env: 0.45 },
  night:  { top: '#03070c', hor: '#0b1621', glow: '#16304a', key: '#cfdcff', keyI: 0.45, rim: '#6f9cff', rimI: 0.8, hemiS: '#5d78a8', hemiG: '#0b0f16', hemiI: 0.35, env: 0.25 },
};
const M = MOOD[{ becoming: 'dawn', judgment: 'storm' }[ID] || 'day'];
scene.fog = new THREE.Fog(new THREE.Color(M.hor), 60, 160);
const bgU = { top: { value: srgb(M.top) }, hor: { value: srgb(M.hor) }, glow: { value: srgb(M.glow) }, glowDir: { value: new THREE.Vector3(0, 0.1, -1).normalize() } };
const backdrop = new THREE.Mesh(new THREE.SphereGeometry(300, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: bgU,
  vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform vec3 top, hor, glow, glowDir; varying vec3 vD;
    void main(){ vec3 d = normalize(vD); float y = max(d.y, 0.0); vec3 c = mix(hor, top, smoothstep(0.0, 0.62, y));
      float g = pow(max(dot(d, glowDir), 0.0), 4.0); c = mix(c, glow, clamp(g, 0.0, 1.0) * smoothstep(0.0, 0.09, y) * (1.0 - smoothstep(0.15, 0.65, y)));
      gl_FragColor = vec4(c, 1.0); }` }));
backdrop.renderOrder = -10; scene.add(backdrop);
const floor = new THREE.Mesh(new THREE.CircleGeometry(280, 96), new THREE.MeshStandardMaterial({ color: '#0a141c', roughness: 0.42, envMapIntensity: 0.35 }));
floor.rotation.x = -Math.PI / 2; floor.position.y = -1.2; floor.receiveShadow = true; scene.add(floor);
const key = new THREE.DirectionalLight(M.key, 3.1 * M.keyI); key.position.set(-14, 22, 16); key.castShadow = true;
key.shadow.mapSize.set(4096, 4096); Object.assign(key.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 80 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; key.shadow.radius = 4;
scene.add(key, key.target);
const rim = new THREE.DirectionalLight(M.rim, 2.0 * M.rimI); rim.position.set(14, 9, -18); scene.add(rim);
const hemi = new THREE.HemisphereLight(M.hemiS, M.hemiG, M.hemiI); scene.add(hemi);
scene.environmentIntensity = M.env;

// ---------------------------------------------------------------- helpers
const draco = new DRACOLoader().setDecoderPath(MODELS + 'draco/');
const gltfL = new GLTFLoader().setDRACOLoader(draco);
const glb = (f) => gltfL.loadAsync(MODELS + f).then((g) => g.scene);
// small deterministic noise, so every capture draws the same land
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function vnoise(x, y) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, f = (t) => t * t * (3 - 2 * t);
  return THREE.MathUtils.lerp(THREE.MathUtils.lerp(hash(i, j), hash(i + 1, j), f(u)), THREE.MathUtils.lerp(hash(i, j + 1), hash(i + 1, j + 1), f(u)), f(v)); }
const fbm = (x, y) => vnoise(x, y) * 0.55 + vnoise(x * 2.1, y * 2.1) * 0.28 + vnoise(x * 4.3, y * 4.3) * 0.17;

// The plinth: a low dark drum with a thin magenta light round its top edge (the turntable's ring, the course line's color)
function plinth(r = 10, h = 1.2, { square = false } = {}) {
  const g = new THREE.Group();
  const side = new THREE.MeshStandardMaterial({ color: '#0d1822', roughness: 0.3, metalness: 0.45, envMapIntensity: 0.6 });
  const body = square ? new THREE.Mesh(new THREE.BoxGeometry(r * 2, h, r * 2), side) : new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.012, h, 160), side);
  body.position.y = -h / 2 - 0.002; body.receiveShadow = true; body.castShadow = true; g.add(body);
  const ringM = new THREE.MeshStandardMaterial({ color: '#2a0b1c', emissive: '#e0469a', emissiveIntensity: 1.3 });
  if (square) { for (const [x, z, ry] of [[0, r, 0], [0, -r, 0], [r, 0, Math.PI / 2], [-r, 0, Math.PI / 2]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(r * 2 + 0.04, 0.035, 0.035), ringM); b.position.set(x, -0.05, z); b.rotation.y = ry; g.add(b); } }
  else { const ring = new THREE.Mesh(new THREE.TorusGeometry(r + 0.01, 0.025, 10, 240), ringM); ring.rotation.x = Math.PI / 2; ring.position.y = -0.05; g.add(ring); }
  return g;
}
// Farmland on a round top: gentle hills that sink to the rim, a patchwork of fields with darker hedges, and trees
function land(r = 10, { seed = 3, hills = 0.7, flat = null, strips = null, cell = 1.5, palette = null, trees = 260 } = {}) {
  const rings = 90, segs = 220, pos = [], col = [], idx = [];
  const PAL = palette || ['#4f7a35', '#5d8a3c', '#6d943f', '#8c9a4a', '#a7a356', '#7a6a3e', '#557f3a', '#93a24f'].map((c) => new THREE.Color(c));
  const rot = 0.42, cs = Math.cos(rot), sn = Math.sin(rot);
  const height = (x, z) => {
    const d = Math.hypot(x, z) / r; let h = Math.max(0, fbm(x * 0.16 + seed, z * 0.16 - seed) - 0.3) * hills * 1.8;
    h = h * (1 - THREE.MathUtils.smoothstep(d, 0.82, 1.0)) + 0.025;
    if (flat) for (const f of flat) { const k = THREE.MathUtils.smoothstep(Math.hypot(x - f.x, z - f.z), f.r, f.r + (f.edge || 1.2)); h = h * k + (f.h || 0) * (1 - k); }
    if (strips) for (const f of strips) { const c = Math.cos(f.rot || 0), sn2 = Math.sin(f.rot || 0), lx = (x - f.x) * c - (z - f.z) * sn2, lz = (x - f.x) * sn2 + (z - f.z) * c; const d = Math.max(Math.abs(lx) - f.w / 2, Math.abs(lz) - f.l / 2, 0); const k = THREE.MathUtils.smoothstep(d, 0, f.edge || 1.0); h = h * k + 0.02 * (1 - k); }
    return h;
  };
  const colorAt = (x, z) => {
    const u = (x * cs - z * sn) / cell, v = (x * sn + z * cs) / (cell * 0.72), i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j;
    const c = PAL[Math.floor(hash(i + seed, j) * PAL.length)].clone();
    c.offsetHSL(0, 0, (hash(i * 3.1, j * 1.7) - 0.5) * 0.05 + (vnoise(x * 1.3, z * 1.3) - 0.5) * 0.04);
    const edge = Math.min(fu, 1 - fu, fv, 1 - fv); if (edge < 0.05) c.multiplyScalar(0.62 + edge * 6);
    return c;
  };
  pos.push(0, height(0, 0), 0); const c0 = colorAt(0, 0); col.push(c0.r, c0.g, c0.b);
  for (let i = 1; i <= rings; i++) { const rr = (i / rings) * r; for (let j = 0; j < segs; j++) { const a = (j / segs) * Math.PI * 2, x = Math.cos(a) * rr, z = Math.sin(a) * rr; pos.push(x, height(x, z), z); const c = colorAt(x, z); col.push(c.r, c.g, c.b); } }
  for (let j = 0; j < segs; j++) idx.push(0, 1 + ((j + 1) % segs), 1 + j);
  for (let i = 1; i < rings; i++) for (let j = 0; j < segs; j++) { const a = 1 + (i - 1) * segs + j, b = 1 + (i - 1) * segs + ((j + 1) % segs), c = a + segs, d = b + segs; idx.push(a, b, c, b, d, c); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, envMapIntensity: 0.25 })); mesh.receiveShadow = true;
  const g = new THREE.Group(); g.add(mesh); g.userData.height = height;
  // trees along the hedges, kept off the flat places
  if (trees) {
    const R = rng(seed * 7 + 1), tg = new THREE.IcosahedronGeometry(1, 1), tm = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, flatShading: true });
    const inst = new THREE.InstancedMesh(tg, tm, trees); let n = 0; const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion();
    for (let k = 0; k < trees * 8 && n < trees; k++) {
      const a = R() * Math.PI * 2, rr = Math.sqrt(R()) * r * 0.93, x = Math.cos(a) * rr, z = Math.sin(a) * rr;
      const u = (x * cs - z * sn) / cell, v = (x * sn + z * cs) / (cell * 0.72), fu = u - Math.floor(u), fv = v - Math.floor(v);
      if (Math.min(fu, 1 - fu, fv, 1 - fv) > 0.07 && R() > 0.06) continue;
      if (flat && flat.some((f) => Math.hypot(x - f.x, z - f.z) < f.r + 0.5)) continue;
      if (strips && strips.some((f) => { const c = Math.cos(f.rot || 0), sn2 = Math.sin(f.rot || 0), lx = (x - f.x) * c - (z - f.z) * sn2, lz = (x - f.x) * sn2 + (z - f.z) * c; return Math.abs(lx) < f.w / 2 + 0.6 && Math.abs(lz) < f.l / 2 + 0.6; })) continue;
      const s = 0.055 + R() * 0.06; m4.compose(new THREE.Vector3(x, height(x, z) + s * 0.8, z), q4, new THREE.Vector3(s, s * 1.25, s)); inst.setMatrixAt(n++, m4);
      inst.setColorAt(n - 1, new THREE.Color().setHSL(0.26 + R() * 0.07, 0.42, 0.26 + R() * 0.1));
    }
    inst.count = n; inst.castShadow = true; inst.receiveShadow = true; g.add(inst);
  }
  return g;
}
// a runway strip: asphalt, threshold bars, centerline dashes
function runway(len = 6, wid = 0.42, { bars = true } = {}) {
  const g = new THREE.Group();
  const asph = new THREE.Mesh(new THREE.BoxGeometry(wid, 0.03, len), new THREE.MeshStandardMaterial({ color: '#202428', roughness: 0.85 })); asph.receiveShadow = true; g.add(asph);
  const white = new THREE.MeshStandardMaterial({ color: '#e8e8e2', roughness: 0.6 });
  const dashes = Math.floor(len / 0.5); for (let i = 1; i < dashes - 1; i++) { if (i % 2) continue; const d = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.032, 0.22), white); d.position.set(0, 0.001, -len / 2 + i * 0.5); g.add(d); }
  if (bars) for (const e of [-1, 1]) for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.033, 0.26), white); b.position.set((i - 2.5) * (wid / 7.2), 0.001, e * (len / 2 - 0.2)); g.add(b); }
  return g;
}
// the clouds and storms of Section 6: turn the lumps outward, white and soft, and stand them on their own base
function cloudify(o, tint = '#ffffff', { emissive = 0.16 } = {}) {
  o.traverse((m) => {
    if (!m.isMesh) return; const g = m.geometry; g.computeVertexNormals();
    const p = g.attributes.position, nm = g.attributes.normal, ix = g.index; g.computeBoundingBox(); const ym = (g.boundingBox.min.y + g.boundingBox.max.y) / 2; let s = 0;
    for (let i = 0; i < p.count; i += 3) s += nm.getY(i) * (p.getY(i) - ym);
    if (s < 0 && ix) { const a = ix.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } ix.needsUpdate = true; g.computeVertexNormals(); }
    m.material = new THREE.MeshStandardMaterial({ color: tint, vertexColors: !!g.attributes.color, roughness: 1, metalness: 0, emissive: new THREE.Color(tint), emissiveIntensity: emissive, envMapIntensity: 0.4 });
    m.castShadow = true; m.receiveShadow = true;
  });
  return o;
}
// take one named part out of a loaded file, centred on its own footprint (x, z) with its base at y = 0, scaled
function part(root, names, scale) {
  const g = new THREE.Group(); root.updateMatrixWorld(true);
  for (const n of [].concat(names)) { const o = root.getObjectByName(n); if (!o) { console.warn('no part', n); continue; } const c = o.clone(true); c.applyMatrix4(o.parent.matrixWorld); g.add(c); }
  const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3());
  const outer = new THREE.Group(); g.position.set(-c.x, -b.min.y, -c.z); outer.add(g); outer.scale.setScalar(scale); return outer;
}
async function cessna(scale = 1, set = {}) {
  const np = await loadPlane2({ base: MODELS });
  for (const [k, v] of Object.entries(set)) np.set(k, v);
  for (let i = 0; i < 60; i++) np.step(0.25, i * 0.25);
  const g = new THREE.Group(); g.add(np.group); g.scale.setScalar(scale); g.userData.np = np; return g;
}
// a magenta arrow (or any color): shaft and head, glossy
function arrow(len, color, rad = 0.07) {
  const g = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.15, emissive: new THREE.Color(color), emissiveIntensity: 0.25 });
  const hl = Math.min(len * 0.32, rad * 6);
  const s = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len - hl, 28), m); s.position.y = (len - hl) / 2; s.castShadow = true; g.add(s);
  const h = new THREE.Mesh(new THREE.ConeGeometry(rad * 2.6, hl, 36), m); h.position.y = len - hl / 2; h.castShadow = true; g.add(h);
  return g;
}
// a round paved pad, laid on the flat middle of the land
function pad(r, color = '#454b51') { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.03, 128), new THREE.MeshStandardMaterial({ color, roughness: 0.86 })); m.receiveShadow = true; return m; }
// the Cessna in a holder that turns about the middle of the airplane (the model's origin is near its nose)
async function parked(S, set, yaw = 0) { const c = await cessna(S, set); c.position.x = 3.3 * S; const h = new THREE.Group(); h.add(c); h.rotation.y = yaw; h.userData.c = c; return h; }
// painted runway numbers (or any short word), flat on the ground
function paint(text, w = 1, h = 0.6) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 300; const g = cv.getContext('2d'); g.fillStyle = '#f2f2ec'; g.font = '700 250px "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 160);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -3 })); m.rotation.x = -Math.PI / 2; return m;
}
function look(from, at, fov = 30) { if (q.get('cam')) { const c = q.get('cam').split(',').map(Number); from = c.slice(0, 3); at = c.slice(3, 6); fov = c[6] || fov; } camera.fov = fov; camera.position.set(...from); camera.lookAt(new THREE.Vector3(...at)); camera.updateProjectionMatrix(); }

// ---------------------------------------------------------------- the eleven sections (and the two features)
const BUILD = {
  // Section 1: lined up on the runway at sunrise, the start of every flight
  async becoming() {
    scene.add(plinth(10));
    const L = land(10, { seed: 11, hills: 0.6, strips: [{ x: 0, z: 0, w: 1.6, l: 20 }], trees: 240 }); scene.add(L);
    const rw = runway(19.6, 1.2); rw.position.y = 0.035; scene.add(rw);
    const c = await cessna(0.3, { landing_light: 1, taxi_light: 1, master: 1, beacon: 1, nav_lights: 1 }); c.rotation.y = Math.PI / 2; c.position.set(0, 0.05, 4.6); scene.add(c);
    const sock = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.1), new THREE.MeshStandardMaterial({ color: '#cfd5da' })); pole.position.y = 0.55; sock.add(pole);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.55, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#f27a1a', side: THREE.DoubleSide })); cone.rotation.z = Math.PI / 2 + 0.25; cone.position.set(0.28, 1.02, 0); sock.add(cone); sock.position.set(1.4, 0.03, 1.6); scene.add(sock);
    key.position.set(-8, 9, -30); rim.position.set(14, 6, 18); bgU.glowDir.value.set(0, 0.05, -1).normalize();
    look([2.4, 3.9, 12.6], [0, 0.35, -0.6], 34);
  },
  // Section 2: the Cessna parked on a small round world, its control surfaces in magenta and moved
  async basics() {
    scene.add(plinth(10));
    const L = land(10, { seed: 13, hills: 0.7, flat: [{ x: 0, z: 0.4, r: 3.8, h: 0.02, edge: 1.3 }], trees: 240 }); scene.add(L);
    const ramp = pad(3.6); ramp.position.set(0, 0.025, 0.4); scene.add(ramp);
    const S = 0.58, h = await parked(S, { yoke_roll: 0.9, yoke_pitch: -0.7, rudder: 0.8, flaps: 0 }, 0.62); const np = h.userData.c.userData.np;
    const hi = new THREE.MeshStandardMaterial({ color: '#e0469a', emissive: '#e0469a', emissiveIntensity: 0.6, roughness: 0.35, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    for (const m of np.partShapes(['Aileron_L', 'Aileron_R', 'Elevator_L', 'Elevator_R', 'Rudder'])) { if (m.isMesh) m.material = hi; else m.traverse((o) => { if (o.isMesh) o.material = hi; }); }
    h.position.set(0, 0.04, 0.4); scene.add(h);
    rim.position.set(-16, 10, -6); // keep the rim light's shine on the studio floor out of the picture
    look([-5.6, 5.4, 8.4], [0, 0.6, 0.2], 32);
  },
  // Section 3: the four forces, on the airplane in a climbing turn
  async flight() {
    scene.add(plinth(10));
    const L = land(10, { seed: 5, hills: 0.8, trees: 240 }); scene.add(L);
    const S = 0.8, c = await cessna(S, { flaps: 0 });
    const holder = new THREE.Group(); holder.add(c); c.position.set(2.6 * S, 0, 0); holder.position.set(0, 4.3, 0); holder.rotation.set(0, 0.35, -0.12, 'YXZ'); scene.add(holder);
    // lift above the wing, weight below the cabin, thrust ahead of the spinner, drag behind the tail
    const A = (len, col, pos, rz) => { const a = arrow(len / S, col, 0.07 / S); a.position.set(...pos); a.rotation.z = rz; c.add(a); };
    A(2.3, '#7db1ec', [-2.5, 2.25, 0], 0); A(2.2, '#e0469a', [-2.5, 0.55, 0], Math.PI); A(1.9, '#5fd39a', [0.25, 1.2, 0], -Math.PI / 2); A(1.6, '#f2b441', [-7.6, 1.45, 0], Math.PI / 2);
    look([8.6, 6.0, 10.8], [0.3, 4.0, 0], 34);
  },
  // Section 4: parked on a small round world with the top cowling off and set on the ground, the engine bay lit
  async systems() {
    scene.add(plinth(10));
    const L = land(10, { seed: 17, hills: 0.7, flat: [{ x: 0, z: 0.2, r: 3.8, h: 0.02, edge: 1.3 }], trees: 240 }); scene.add(L);
    const ramp = pad(3.6); ramp.position.set(0, 0.025, 0.2); scene.add(ramp);
    const S = 0.52, h = await parked(S, { cowl_lift: 1, oil_door: 1, master: 1, beacon: 1, nav_lights: 1 }, -0.2); const c = h.userData.c;
    const glow = new THREE.PointLight('#ffb36b', 3.5, 1.6, 1.6); glow.position.set(-0.75, 1.25, 0); c.add(glow);
    h.position.set(0, 0.04, 0.2); scene.add(h);
    look([5.0, 3.6, 5.4], [0.4, 0.7, 0.5], 32);
  },
  // Section 5: on a small round world, the airplane balances on a fulcrum under its center of gravity, the bags beside it
  async performance() {
    scene.add(plinth(10));
    const L = land(10, { seed: 23, hills: 0.7, flat: [{ x: 0, z: 0.6, r: 4.6, h: 0.02, edge: 1.3 }], trees: 220 }); scene.add(L);
    const ramp = pad(4.3); ramp.position.set(0, 0.025, 0.6); scene.add(ramp);
    const S = 0.66, Y = 1.05, c = await cessna(S, { baggage_door: 1 }); c.position.set(2.9 * S, Y, 0); scene.add(c);
    const cgx = (-2.45 + 2.9) * S; const tri = new THREE.Shape(); tri.moveTo(-0.46, 0); tri.lineTo(0.46, 0); tri.lineTo(0, Y + 0.02); tri.closePath();
    const wg = new THREE.ExtrudeGeometry(tri, { depth: 0.9, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }); wg.translate(0, 0, -0.45);
    const wedge = new THREE.Mesh(wg, new THREE.MeshPhysicalMaterial({ color: '#c33a85', roughness: 0.28, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.12 })); wedge.position.set(cgx, 0.04, 0); wedge.castShadow = true; wedge.receiveShadow = true; scene.add(wedge);
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g2 = cv.getContext('2d'); const R = 118;
    for (let i = 0; i < 4; i++) { g2.beginPath(); g2.moveTo(128, 128); g2.arc(128, 128, R, i * Math.PI / 2, (i + 1) * Math.PI / 2); g2.closePath(); g2.fillStyle = i % 2 ? '#ffffff' : '#141414'; g2.fill(); }
    g2.lineWidth = 9; g2.strokeStyle = '#141414'; g2.beginPath(); g2.arc(128, 128, R, 0, Math.PI * 2); g2.stroke();
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const sym = new THREE.Mesh(new THREE.CircleGeometry(0.25, 48), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -4 })); sym.position.set(cgx, Y + 1.0 * S, 0.6 * S + 0.03); scene.add(sym);
    const ld = await glb('c172s-loading.glb');
    const duffel = part(ld, 'WB_Load_Bag_Duffel', 1.4), pack = part(ld, 'WB_Load_Bag_Backpack', 1.4);
    duffel.position.set(-1.6, 0.04, 2.0); duffel.rotation.y = 0.35; pack.position.set(-0.7, 0.04, 2.35); pack.rotation.y = -0.5; scene.add(duffel, pack);
    for (const o of [duffel, pack]) o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    look([1.2, 4.4, 11.4], [-0.2, 1.0, 0.2], 32);
  },
  // Section 6: a towering cumulus over farmland, and a small airplane beside it
  async weather() {
    scene.add(plinth(10));
    const L = land(10, { seed: 7, hills: 0.9, trees: 280 }); scene.add(L);
    const cl = await glb('wx/wx-cloud.glb');
    const tw = cloudify(part(cl, 'X_WX_Cloud_Cu_Towering', 0.00105)); tw.position.set(-2.4, 1.9, -3.4); scene.add(tw);
    const md = cloudify(part(cl, 'X_WX_Cloud_Cu_Mediocris', 0.0011)); md.position.set(4.4, 2.2, -3.2); scene.add(md);
    const hm = cloudify(part(cl, 'X_WX_Cloud_Cu_Humilis', 0.0012)); hm.position.set(5.6, 2.5, 2.8); scene.add(hm);
    const hm2 = cloudify(part(cl, 'X_WX_Cloud_Cu_Humilis', 0.001)); hm2.position.set(-6.0, 2.4, 3.6); hm2.rotation.y = 1.7; scene.add(hm2);
    const c = await cessna(0.12); c.position.set(2.2, 3.6, 2.4); c.rotation.set(0.05, -0.55, -0.25, 'YXZ'); scene.add(c);
    look([10.5, 8.2, 14.5], [0.0, 3.0, -0.8], 34);
  },
  // Section 7: the course's own towered airport, KXYZ, set into farmland on the round plinth; the tower talks to a Cessna holding short
  async airports() {
    const S = 0.028, cx = -175, cz = -405, R0 = 6.5, P = (x, z) => [-(x - cx) * S, -(z - cz) * S]; // turned half round, so the tower stands nearest the camera
    scene.add(plinth(10));
    const L = land(10, { seed: 41, hills: 0.75, flat: [{ x: 0, z: 0, r: R0 + 0.2, h: 0.02, edge: 1.4 }], trees: 240 }); scene.add(L);
    // mowed airport grass, fading into the fields at its edge
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g2 = cv.getContext('2d'); const gr = g2.createRadialGradient(128, 128, 100, 128, 128, 128); gr.addColorStop(0, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, 256, 256);
    const mow = new THREE.Mesh(new THREE.CircleGeometry(R0 + 0.6, 128), new THREE.MeshStandardMaterial({ color: '#5e8a3e', roughness: 0.95, alphaMap: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false }));
    mow.rotation.x = -Math.PI / 2; mow.position.y = 0.03; mow.receiveShadow = true; scene.add(mow);
    const ap = await glb('ap/kxyz.glb');
    const clip = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; clip.push(new THREE.Plane(new THREE.Vector3(-Math.cos(a), 0, -Math.sin(a)), R0)); }
    ap.traverse((o) => { if (!o.isMesh) return; const flat = /^(Pave|Mark)/.test(o.name) || /^(Pave|Mark)/.test(o.parent?.name || ''); o.castShadow = !flat; o.receiveShadow = true;
      const fix = (m) => { m = m.clone(); m.clippingPlanes = clip; m.clipShadows = true; if (/Asphalt/.test(m.name)) m.color.set('#2a2d31'); if (/^Concrete$/.test(m.name)) m.color.multiplyScalar(0.86); return m; };
      o.material = Array.isArray(o.material) ? o.material.map(fix) : fix(o.material); });
    const g = new THREE.Group(); g.add(ap); ap.position.set(-cx, 0, -cz); g.scale.setScalar(S); g.rotation.y = Math.PI; g.position.y = 0.05; scene.add(g);
    // airplanes on the ramp, one holding short of runway 36 at Alpha Two, one rolling on the runway
    const base = await cessna(S, { nav_lights: 1, master: 1, beacon: 1 });
    const at = (x, z, yaw) => { const c = base.clone(true); const [px, pz] = P(x, z); c.position.set(px, 0.065, pz); c.rotation.y = yaw + Math.PI; scene.add(c); return c; };
    at(-300, -395, 0.2); at(-300, -420, 0.2); at(-300, -445, 0.2); at(-210, -520, -1.4);
    const hold = at(-56, -345, 0); at(0, -520, Math.PI / 2);
    // the radio: rings spreading from the tower cab, and a dashed magenta arc to the airplane it is talking to
    const mag = (o) => new THREE.MeshBasicMaterial({ color: '#f062ad', transparent: true, opacity: o, toneMapped: false, depthWrite: false });
    const [tx, tz] = P(-352, -470), ty = 27 * S + 0.1;
    [[0.55, 0.95], [1.05, 0.62], [1.6, 0.34]].forEach(([r, o]) => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.028, 8, 160), mag(o)); t.rotation.x = Math.PI / 2; t.position.set(tx, ty, tz); scene.add(t); });
    const a = new THREE.Vector3(tx, ty, tz), bb = hold.position.clone().add(new THREE.Vector3(0, 0.2, 0)), N = 30, line = new THREE.Group();
    for (let i = 0; i < N; i += 2) { const p0 = a.clone().lerp(bb, i / N), p1 = a.clone().lerp(bb, (i + 1) / N); p0.y += Math.sin(Math.PI * i / N) * 1.1; p1.y += Math.sin(Math.PI * (i + 1) / N) * 1.1;
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, p0.distanceTo(p1), 6), mag(0.85)); seg.position.copy(p0).add(p1).multiplyScalar(0.5); seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize()); line.add(seg); }
    scene.add(line);
    key.position.set(-14, 22, 12);
    look([13.5, 6.2, 8.5], [-0.2, 0.3, -0.6], 34);
  },
  // Section 8: Class B airspace, the "upside-down wedding cake", over an airport, and a Cessna under the outer shelf
  async airspace() {
    scene.add(plinth(10));
    const L = land(10, { seed: 19, hills: 0.45, flat: [{ x: 0, z: 0, r: 1.6, h: 0.02 }], trees: 200 }); scene.add(L);
    const r1 = runway(2.6, 0.2), r2 = runway(2.2, 0.2); r1.position.y = 0.04; r2.position.y = 0.045; r2.rotation.y = 1.1; scene.add(r1, r2);
    const shelf = (rin, rout, lo, hi) => {
      const shape = new THREE.Shape(); shape.absarc(0, 0, rout, 0, Math.PI * 2, false); if (rin > 0) { const hole = new THREE.Path(); hole.absarc(0, 0, rin, 0, Math.PI * 2, true); shape.holes.push(hole); }
      const geo = new THREE.ExtrudeGeometry(shape, { depth: hi - lo, bevelEnabled: false, curveSegments: 96 }); geo.rotateX(-Math.PI / 2); geo.translate(0, lo, 0);
      const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: '#5d9cf0', transparent: true, opacity: 0.17, roughness: 0.2, depthWrite: false, side: THREE.DoubleSide, emissive: '#2b5fa8', emissiveIntensity: 0.25 })); m.renderOrder = 2; scene.add(m);
      const edge = new THREE.MeshBasicMaterial({ color: '#9cc8ff', transparent: true, opacity: 0.9, toneMapped: false });
      for (const [rr, y] of [[rout, lo], [rout, hi], ...(rin > 0 ? [[rin, lo]] : [])]) { const t = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.022, 8, 220), edge); t.rotation.x = Math.PI / 2; t.position.y = y; t.renderOrder = 3; scene.add(t); }
    };
    shelf(0, 2.4, 0.05, 4.4); shelf(2.4, 5.0, 1.5, 4.4); shelf(5.0, 8.2, 2.6, 4.4);
    const c = await cessna(0.11, { nav_lights: 1, master: 1 }); c.position.set(6.4, 1.55, 3.4); c.rotation.set(0, -2.2, -0.1, 'YXZ'); scene.add(c);
    look([11.6, 8.4, 13.2], [0, 1.8, 0], 32);
  },
  // Section 9: a course line across farmland, with landmarks to check it by
  async navigation() {
    scene.add(plinth(10));
    const flats = [{ x: -4.2, z: 2.6, r: 0.9 }, { x: 0.8, z: -0.6, r: 0.9 }, { x: 4.6, z: -4.2, r: 0.9 }];
    const L = land(10, { seed: 23, hills: 0.6, flat: flats, trees: 240 }); scene.add(L); const hh = L.userData.height;
    const lm = await glb('ty/landmarks.glb'); const S = 0.045;
    const barn = part(lm, ['Farm_Barn', 'Farm_BarnDoor', 'Farm_BarnGableN', 'Farm_BarnGableS', 'Farm_BarnRoof'], S); barn.position.set(-4.2, hh(-4.2, 2.6), 2.6); barn.rotation.y = 0.6;
    const silo = part(lm, ['Farm_Silo', 'Farm_SiloCap'], S); silo.position.set(-3.6, hh(-3.6, 2.0), 2.05);
    const tower = part(lm, ['Tower_Leg_0', 'Tower_Leg_1', 'Tower_Leg_2', 'Tower_Leg_3', 'Tower_Brace_10_0', 'Tower_Brace_10_1', 'Tower_Brace_10_2', 'Tower_Brace_10_3', 'Tower_Brace_20_0', 'Tower_Brace_20_1', 'Tower_Brace_20_2', 'Tower_Brace_20_3', 'Tower_Riser', 'Tower_Tank', 'Tower_TankBand', 'Tower_Cap', 'Tower_Light'], S); tower.position.set(0.8, hh(0.8, -0.6), -0.6);
    for (const o of [barn, silo, tower]) { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); scene.add(o); }
    // a highway crossing the course
    const road = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 21), new THREE.MeshStandardMaterial({ color: '#3a3d40', roughness: 0.9 })); road.rotation.y = -0.35; road.position.set(1.2, 0.0, 0); road.receiveShadow = true;
    road.geometry = road.geometry.clone(); { const p = road.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i)).applyEuler(road.rotation).add(road.position); p.setY(i, p.getY(i) + hh(v.x, v.z) + 0.01); } road.geometry.computeVertexNormals(); }
    const roadClip = [new THREE.Plane(new THREE.Vector3(0, 0, 1), 9.6), new THREE.Plane(new THREE.Vector3(0, 0, -1), 9.6)]; road.material.clippingPlanes = roadClip; scene.add(road);
    // the course line: magenta, laid on the ground from the barn past the water tower, with a circle at each checkpoint
    const pts = [new THREE.Vector3(-8.6, 0, 6.2), new THREE.Vector3(-4.2, 0, 2.6), new THREE.Vector3(0.8, 0, -0.6), new THREE.Vector3(4.6, 0, -4.2), new THREE.Vector3(7.6, 0, -6.6)];
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.1), N = 300, lp = [], li = [];
    for (let i = 0; i <= N; i++) { const p = curve.getPoint(i / N), t = curve.getTangent(i / N), n = new THREE.Vector3(-t.z, 0, t.x).normalize().multiplyScalar(0.085);
      for (const s of [-1, 1]) { const x = p.x + n.x * s, z = p.z + n.z * s; lp.push(x, hh(x, z) + 0.03, z); } if (i < N) { const a = i * 2; li.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); lg.setIndex(li); lg.computeVertexNormals();
    const mag = new THREE.MeshStandardMaterial({ color: '#e0469a', emissive: '#e0469a', emissiveIntensity: 0.6, roughness: 0.4, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
    scene.add(new THREE.Mesh(lg, mag));
    for (const f of flats) { const ring = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.04, 8, 120), mag); ring.rotation.x = Math.PI / 2; ring.position.set(f.x, hh(f.x, f.z) + 0.05, f.z); scene.add(ring); }
    const c = await cessna(0.13, { nav_lights: 1, master: 1 }); const at = curve.getPoint(0.3), tg = curve.getTangent(0.3);
    c.position.set(at.x, 2.6, at.z); c.rotation.set(0, Math.atan2(-tg.z, tg.x), 0); scene.add(c);
    look([8.6, 8.4, 11.4], [-0.6, 0.4, 0.2], 32);
  },
  // Section 10: go, or no-go? The airplane on the ramp and a thunderstorm building ahead
  async judgment() {
    scene.add(plinth(10));
    const L = land(10, { seed: 31, hills: 0.5, flat: [{ x: 0.5, z: 3.0, r: 3.2, h: 0.02 }], trees: 200 }); scene.add(L);
    const ramp = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.3, 0.03, 96), new THREE.MeshStandardMaterial({ color: '#3a3f44', roughness: 0.85 })); ramp.position.set(0.5, 0.035, 3.0); ramp.receiveShadow = true; scene.add(ramp);
    const c = await cessna(0.34, { master: 1, beacon: 1, nav_lights: 1 }); c.position.set(1.3, 0.05, 3.5); c.rotation.y = 2.35; scene.add(c);
    const st = await glb('wx/wx-storm.glb');
    const tw = cloudify(part(st, 'X_WX_Storm_Dev', 0.00078), '#dfe4ea', { emissive: 0.05 }); tw.position.set(-3.0, 0.9, -5.2); scene.add(tw);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 256; const g = cv.getContext('2d');
    for (let x = 0; x < 64; x += 2) { const a = 0.18 + Math.random() * 0.3; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x, 0, 1, 256); }
    const rt = new THREE.CanvasTexture(cv); rt.wrapS = THREE.RepeatWrapping; rt.repeat.set(5, 1);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.9, 2.4, 48, 1, true), new THREE.MeshBasicMaterial({ color: '#7f8a96', alphaMap: rt, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide })); shaft.position.set(-3.1, 1.25, -5.2); scene.add(shaft);
    const bolt = new THREE.Group(), bm = new THREE.MeshBasicMaterial({ color: '#f4f0ff', toneMapped: false }); let p0 = new THREE.Vector3(-1.5, 3.1, -4.3); const R = rng(9);
    for (let i = 0; i < 6; i++) { const p1 = p0.clone().add(new THREE.Vector3((R() - 0.5) * 0.55, -0.5, (R() - 0.5) * 0.3)); const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, p0.distanceTo(p1), 6), bm); seg.position.copy(p0).add(p1).multiplyScalar(0.5); seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize()); bolt.add(seg); p0 = p1; }
    scene.add(bolt); const flash = new THREE.PointLight('#c9d6ff', 10, 8, 1.4); flash.position.set(-1.6, 2.0, -3.6); scene.add(flash);
    key.position.set(16, 8, 14);
    look([7.8, 4.6, 14.2], [-0.6, 2.6, -1.0], 38);
  },
  // Section 11: two airports on a small round world, the planned route between them with its checkpoints, and the airplane on it
  async planning() {
    scene.add(plinth(10));
    const A = { x: -5.6, z: 3.2 }, B = { x: 5.4, z: -3.0 };
    const L = land(10, { seed: 41, hills: 0.75, flat: [{ ...A, r: 1.9, h: 0.02 }, { ...B, r: 1.9, h: 0.02 }], trees: 240 }); scene.add(L); const hh = L.userData.height;
    const r1 = runway(3.4, 0.34); r1.position.set(A.x, 0.04, A.z); r1.rotation.y = 0.5; const r2 = runway(3.2, 0.34); r2.position.set(B.x, 0.04, B.z); r2.rotation.y = -0.3; scene.add(r1, r2);
    const twr = (x, z) => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#d9dde0', roughness: 0.6 }); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.6, 16), m); sh.position.y = 0.3; const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.14, 8), new THREE.MeshStandardMaterial({ color: '#2b3a46', roughness: 0.3, metalness: 0.3 })); cab.position.y = 0.67; g.add(sh, cab); g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); g.position.set(x, 0.03, z); return g; };
    scene.add(twr(A.x + 0.75, A.z + 0.5), twr(B.x - 0.7, B.z - 0.55));
    const way = [new THREE.Vector3(A.x, 0, A.z), new THREE.Vector3(-2.4, 0, 3.9), new THREE.Vector3(0.9, 0, 0.9), new THREE.Vector3(3.0, 0, -1.2), new THREE.Vector3(B.x, 0, B.z)];
    const mag = new THREE.MeshStandardMaterial({ color: '#e0469a', emissive: '#e0469a', emissiveIntensity: 0.7, roughness: 0.35 });
    const ALT = 1.5; for (let i = 0; i < way.length - 1; i++) { const a = way[i].clone().setY(i ? ALT : 0.3), b = way[i + 1].clone().setY(i + 1 < way.length - 1 ? ALT : 0.3), n = Math.max(2, Math.floor(a.distanceTo(b) / 0.42));
      for (let k = 0; k < n; k++) { const t0 = (k + 0.15) / n, t1 = (k + 0.65) / n, p0 = a.clone().lerp(b, t0), p1 = a.clone().lerp(b, t1); const d = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, p0.distanceTo(p1), 10), mag); d.position.copy(p0).add(p1).multiplyScalar(0.5); d.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize()); scene.add(d); } }
    for (const w of way.slice(1, -1)) { const g0 = hh(w.x, w.z); const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, ALT - g0), new THREE.MeshStandardMaterial({ color: '#f59bcb', transparent: true, opacity: 0.75 })); pin.position.set(w.x, (ALT + g0) / 2, w.z); scene.add(pin);
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 16), mag); dot.position.set(w.x, ALT, w.z); scene.add(dot);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 8, 64), mag); ring.rotation.x = Math.PI / 2; ring.position.set(w.x, g0 + 0.06, w.z); scene.add(ring); }
    const c = await cessna(0.17, { nav_lights: 1, master: 1, beacon: 1 }); const p = way[1].clone().lerp(way[2], 0.5), dir = way[2].clone().sub(way[1]); c.position.set(p.x + 0.4, ALT + 0.32, p.z - 0.1); c.rotation.set(0, Math.atan2(-dir.z, dir.x), -0.06, 'YXZ'); scene.add(c);
    look([1.6, 7.4, 13.6], [0, 0.6, 0.2], 34);
  },
  // Explore the Cessna: parked on a small round world, the pilot's door open and the cabin lit, ready to climb in
  async explore() {
    scene.add(plinth(10));
    const L = land(10, { seed: 29, hills: 0.7, flat: [{ x: 0, z: 0.4, r: 3.8, h: 0.02, edge: 1.3 }], trees: 240 }); scene.add(L);
    const ramp = pad(3.6); ramp.position.set(0, 0.025, 0.4); scene.add(ramp);
    const S = 0.56, h = await parked(S, { door_L: 1, window_L: 1, master: 1, beacon: 1, nav_lights: 1 }, Math.PI - 0.55); const c = h.userData.c;
    const lamp = new THREE.PointLight('#ffe2b8', 4, 1.6, 1.4); lamp.position.set(-2.35, 1.55, -0.05); c.add(lamp);
    h.position.set(0, 0.04, 0.4); scene.add(h);
    look([3.4, 2.6, 8.6], [-0.3, 0.8, 0.2], 32);
  },
  // Test Yourself: on short final for runway 36 on a small round world, flaps down, landing light on
  async test() {
    scene.add(plinth(10));
    const L = land(10, { seed: 37, hills: 0.45, strips: [{ x: 0, z: -1.5, w: 2.2, l: 14, edge: 1.6 }], trees: 240 }); scene.add(L);
    const rw = runway(12, 0.95); rw.position.set(0, 0.04, -1.5); scene.add(rw);
    const n = paint('36', 0.62, 0.42); n.position.set(0, 0.06, 3.85); scene.add(n);
    const c = await cessna(0.24, { nav_lights: 1, master: 1, landing_light: 1, beacon: 1, strobe: 1, flaps: 30 });
    c.position.set(0.05, 1.3, 5.4); c.rotation.set(0, Math.PI / 2, 0.06, 'YXZ'); scene.add(c);
    look([0.4, 3.2, 12.5], [0, 0.4, 0], 30);
  },
};

(async () => {
  try {
    await BUILD[ID]();
    renderer.render(scene, camera); renderer.render(scene, camera);
    document.body.dataset.ready = '1';
  } catch (e) { console.error(e); document.body.dataset.ready = 'error'; document.body.dataset.err = String(e && e.stack || e); }
})();
window.__dio = { scene, camera, renderer, key, rim, look, render: () => renderer.render(scene, camera) };
