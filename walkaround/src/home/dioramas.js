// The pictures of the twelve sections (and of Explore the Cessna and Test Yourself): one small scene each, built from the
// course's own 3D models (the Cessna 172S, the KXYZ airport of Section 7, the clouds and storms of Section 6, the
// landmarks of Test Yourself) on a small round world of farmland, in the daylight of the homepage's opening scene. The
// sky is left see-through: the page puts each picture on that section's own color.
// A capture page only (build-home.mjs --dev -> dist/home-dio.html?d=<id>&w=&h=); capture-home.cjs saves the pictures.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { loadPlane2 } from '../plane2.js';
import { skyEnv, cloudGeometry, cloudMaterial, propBlur } from './stage.js';

const MODELS = '../models/';
const q = new URLSearchParams(location.search);
const W = +q.get('w') || 1120, H = +q.get('h') || 700, ID = q.get('d') || 'weather';
const ORANGE = '#ff5a14';

const canvas = document.createElement('canvas'); canvas.style.cssText = `width:${W}px;height:${H}px;display:block`; document.body.appendChild(canvas);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.localClippingEnabled = true;
const scene = new THREE.Scene();
{ const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(skyEnv(), 0.02).texture; pm.dispose(); }
const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 600);

// the light: a clear day; a low sun for the first morning; a dull one under the storm
const MOOD = {
  day:   { key: '#fff1d8', keyI: 2.7, rim: '#ffffff', rimI: 0.35, sky: '#bfe0ff', gnd: '#93a95c', hemiI: 0.55, env: 0.55 },
  dawn:  { key: '#ffdcae', keyI: 3.0, rim: '#fff0dc', rimI: 0.5, sky: '#ffe3c0', gnd: '#a99a56', hemiI: 0.6, env: 0.5 },
  storm: { key: '#ffe9cc', keyI: 2.1, rim: '#c9dcee', rimI: 0.5, sky: '#aebfce', gnd: '#6f7d55', hemiI: 0.6, env: 0.4 },
};
const M = MOOD[{ becoming: 'dawn', judgment: 'storm' }[ID] || 'day'];
const key = new THREE.DirectionalLight(M.key, M.keyI); key.position.set(-14, 22, 16); key.castShadow = true;
key.shadow.mapSize.set(4096, 4096); Object.assign(key.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 80 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; key.shadow.radius = 4;
scene.add(key, key.target);
const rim = new THREE.DirectionalLight(M.rim, M.rimI); rim.position.set(14, 9, -18); scene.add(rim);
const hemi = new THREE.HemisphereLight(M.sky, M.gnd, M.hemiI); scene.add(hemi);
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

// A small round world: level on top (out to `top` from the middle, where the scene stands), then curving away like a
// ball of radius `ball`, with fields, hedges and trees all the way round.
// flat: round level places { x, z, r, h, edge }; strips: level strips { x, z, w, l, rot, edge }
function world({ top = 4, ball = 6.5, seed = 3, hills = 0.5, flat = [], strips = [], cell = 1.5, trees = 300, treeSize = 1, dir = [0, 0] } = {}) {
  const PAL = ['#8DBB4E', '#6FA544', '#5B9340', '#A9C95C', '#C5CF63', '#E4C95F', '#EDB94A', '#B98A4B', '#7DB052', '#99C455', '#7DB052', '#6FA544'].map((c) => new THREE.Color(c));
  // fields: the nearest of a jittered grid of points; the second nearest gives the hedge between two fields
  const cellAt = (x, z) => {
    const i0 = Math.floor(x / cell), j0 = Math.floor(z / cell); let d1 = 1e9, d2 = 1e9, id = 0;
    for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { const px = (i + 0.12 + 0.76 * hash(i + seed, j * 1.3)) * cell, pz = (j + 0.12 + 0.76 * hash(i * 1.7, j + seed * 2.1)) * cell, d = Math.hypot(x - px, z - pz); if (d < d1) { d2 = d1; d1 = d; id = hash(i * 3.3 + seed, j * 7.1); } else if (d < d2) d2 = d; }
    return { gap: d2 - d1, id };
  };
  const level = (x, z) => { let k = 1, h0 = 0;
    for (const f of flat) { const q1 = THREE.MathUtils.smoothstep(Math.hypot(x - f.x, z - f.z), f.r, f.r + (f.edge || 1.2)); h0 = h0 * q1 + (f.h || 0) * (1 - q1); k *= q1; }
    for (const f of strips) { const c = Math.cos(f.rot || 0), s = Math.sin(f.rot || 0), lx = (x - f.x) * c - (z - f.z) * s, lz = (x - f.x) * s + (z - f.z) * c, d = Math.max(Math.abs(lx) - f.w / 2, Math.abs(lz) - f.l / 2, 0); k *= THREE.MathUtils.smoothstep(d, 0, f.edge || 1.0); }
    return [k, h0]; };
  const bump = (x, z) => { const [k, h0] = level(x, z); return Math.max(0, fbm(x * 0.22 + seed, z * 0.22 - seed) - 0.3) * hills * 1.8 * k + h0 + 0.02; };
  // (x, z) measured along the ground from the middle -> the place in space, and which way is up there
  const at = (x, z, h = 0) => { const s = Math.hypot(x, z) || 1e-6, ux = x / s, uz = z / s, t = Math.max(0, s - top) / ball, d = s <= top ? s : top + ball * Math.sin(t), y = -ball * (1 - Math.cos(t)), up = new THREE.Vector3(ux * Math.sin(t), Math.cos(t), uz * Math.sin(t)); return { p: new THREE.Vector3(ux * d, y, uz * d).addScaledVector(up, h), up }; };
  // the picture of the ground, looking straight down on it unrolled: fields, hedges, mown grass round the level places
  const N = 3072, ext = top + ball * 1.25, cvs = document.createElement('canvas'); cvs.width = cvs.height = N; const cg = cvs.getContext('2d'), im = cg.createImageData(N, N), D = im.data, lawn = [134, 185, 84], hc = [70, 118, 52];
  const pal = PAL.map((c) => { const o = {}; c.getRGB(o, THREE.SRGBColorSpace); return [o.r * 255, o.g * 255, o.b * 255]; }), G = Math.ceil(2 * ext / cell) + 6, i0 = Math.floor(-ext / cell) - 3, PX = new Float32Array(G * G), PZ = new Float32Array(G * G), PI = new Float32Array(G * G);
  for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) { const a = i + i0, c = j + i0, k = i * G + j; PX[k] = (a + 0.12 + 0.76 * hash(a + seed, c * 1.3)) * cell; PZ[k] = (c + 0.12 + 0.76 * hash(a * 1.7, c + seed * 2.1)) * cell; PI[k] = hash(a * 3.3 + seed, c * 7.1); }
  const lev = new Float32Array(257 * 257), leveled = flat.length + strips.length > 0; if (leveled) for (let j = 0; j <= 256; j++) for (let i = 0; i <= 256; i++) lev[j * 257 + i] = level((i / 128 - 1) * ext, (j / 128 - 1) * ext)[0];
  for (let py = 0, o = 0; py < N; py++) { const z = ((py + 0.5) / N * 2 - 1) * ext; for (let px = 0; px < N; px++, o += 4) { const x = ((px + 0.5) / N * 2 - 1) * ext;
    const gi = Math.floor(x / cell) - i0, gj = Math.floor(z / cell) - i0; let d1 = 1e9, d2 = 1e9, k0 = 0;
    for (let i = gi - 1; i <= gi + 1; i++) for (let j = gj - 1; j <= gj + 1; j++) { const k = i * G + j, dx = x - PX[k], dz = z - PZ[k], d = dx * dx + dz * dz; if (d < d1) { d2 = d1; d1 = d; k0 = k; } else if (d < d2) d2 = d; }
    const id = PI[k0], gap = Math.sqrt(d2) - Math.sqrt(d1), c = pal[Math.floor(id * pal.length)], ang = id * 41, row = (id * 13) % 1 > 0.45 ? 1 + 0.05 * Math.sin((x * Math.cos(ang) + z * Math.sin(ang)) * 62) : 1, sh = (1 + ((id * 7) % 1 - 0.5) * 0.14) * row;
    let k = 1; if (leveled) { const u = px / N * 256, v = py / N * 256, iu = u | 0, iv = v | 0, fu = u - iu, fv = v - iv, q0 = iv * 257 + iu; k = (lev[q0] * (1 - fu) + lev[q0 + 1] * fu) * (1 - fv) + (lev[q0 + 257] * (1 - fu) + lev[q0 + 258] * fu) * fv; }
    const h = gap < 0.075 ? 0.9 * k * (1 - gap / 0.075 * 0.35) : 0, m = k < 0.6 ? 1 - k / 0.6 : 0;
    for (let q1 = 0; q1 < 3; q1++) { let t = c[q1] * sh; t += (hc[q1] - t) * h; t += (lawn[q1] - t) * m; D[o + q1] = t; } D[o + 3] = 255; } }
  cg.putImageData(im, 0, 0); const map = new THREE.CanvasTexture(cvs); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 16; map.flipY = false;
  const RINGS = 230, SEGS = 460, smax = top + ball * 2.5, pos = [], uv = [], idx = [];
  const put = (x, z) => { const { p } = at(x, z, bump(x, z)); pos.push(p.x, p.y, p.z); uv.push(x / ext / 2 + 0.5, z / ext / 2 + 0.5); };
  put(0, 0);
  for (let i = 1; i <= RINGS; i++) for (let j = 0; j < SEGS; j++) { const s = (i / RINGS) * smax, a = (j / SEGS) * Math.PI * 2; put(Math.cos(a) * s, Math.sin(a) * s); }
  for (let j = 0; j < SEGS; j++) idx.push(0, 1 + ((j + 1) % SEGS), 1 + j);
  for (let i = 1; i < RINGS; i++) for (let j = 0; j < SEGS; j++) { const a = 1 + (i - 1) * SEGS + j, b = 1 + (i - 1) * SEGS + ((j + 1) % SEGS), c = a + SEGS, d = b + SEGS; idx.push(a, b, c, b, d, c); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map, roughness: 0.95, envMapIntensity: 0.3 })); mesh.receiveShadow = true; mesh.castShadow = true;
  const g = new THREE.Group(); g.add(mesh);
  // the height of the ground under a point given by its place in space (used to stand things on it)
  g.userData.height = (x, z) => { const d = Math.hypot(x, z); if (d <= top) return bump(x, z); const t = Math.asin(Math.min(0.999, (d - top) / ball)), s = top + ball * t, k = s / d; return at(x * k, z * k, bump(x * k, z * k)).p.y; };
  g.userData.at = at; g.userData.bump = bump;
  const rnd = rng(seed * 7 + 1), tg = new THREE.IcosahedronGeometry(1, 1), inst = new THREE.InstancedMesh(tg, new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true, envMapIntensity: 0.3 }), trees), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), y1 = new THREE.Vector3(0, 1, 0); let n = 0;
  for (let t = 0; t < trees * 60 && n < trees; t++) {
    const a = rnd() * Math.PI * 2, s = Math.sqrt(rnd()) * (top + ball * 1.7), x = Math.cos(a) * s, z = Math.sin(a) * s, wood = fbm(x * 0.32 - seed, z * 0.32 + seed) > 0.66;
    if (!wood && cellAt(x, z).gap > 0.09) continue; if (!wood && rnd() > 0.55) continue; if (level(x, z)[0] < 0.55) continue;
    const r = (0.075 + rnd() * 0.075) * treeSize, { p, up } = at(x, z, bump(x, z) + r * 0.85); q4.setFromUnitVectors(y1, up); m4.compose(p, q4, new THREE.Vector3(r, r * (1.15 + rnd() * 0.4), r)); inst.setMatrixAt(n, m4);
    inst.setColorAt(n++, new THREE.Color().setHSL(0.27 + rnd() * 0.07, 0.46, 0.24 + rnd() * 0.12));
  }
  inst.count = n; inst.castShadow = true; inst.receiveShadow = true; g.add(inst);
  return g;
}
// lay a flat mesh (or group) made for y = 0 on the curved ground: every point moves down by the ground's own curve
function drape(o, w, lift = 0) {
  o.updateMatrixWorld(true); o.traverse((m) => { if (!m.isMesh) return; m.geometry = m.geometry.clone(); const p = m.geometry.attributes.position, inv = m.matrixWorld.clone().invert(), v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); v.y += w.userData.height(v.x, v.z) - 0.02 + lift; v.applyMatrix4(inv); p.setXYZ(i, v.x, v.y, v.z); } p.needsUpdate = true; m.geometry.computeVertexNormals(); });
  return o;
}
// the homepage's puffy clouds: [x, y, z, size, shape, turn]
function puffs(list) { const m = cloudMaterial(); for (const [x, y, z, k, sd = 1, ry = 0] of list) { const c = new THREE.Mesh(cloudGeometry(sd), m); c.position.set(x, y, z); c.scale.setScalar(k); c.rotation.y = ry; c.castShadow = true; scene.add(c); } }
// an orange windsock on a white pole
function windsock(x, y, z, k = 1, ry = 0) {
  const g = new THREE.Group(), pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, 1.15, 16), new THREE.MeshStandardMaterial({ color: '#f3f5f6', roughness: 0.6 })); pole.position.y = 0.57; g.add(pole);
  const seg = 5; for (let i = 0; i < seg; i++) { const r0 = 0.12 - i * 0.012, r1 = 0.12 - (i + 1) * 0.012, c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, 0.13, 24, 1, true), new THREE.MeshStandardMaterial({ color: i % 2 ? '#ffffff' : ORANGE, side: THREE.DoubleSide, roughness: 0.8 })); c.rotation.z = -Math.PI / 2 - 0.06 * i; c.position.set(0.08 + i * 0.13, 1.06 - i * i * 0.006, 0); g.add(c); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(k); return g;
}
// a runway strip: asphalt, threshold bars, centerline dashes
function runway(len = 6, wid = 0.42, { bars = true } = {}) {
  const g = new THREE.Group();
  const asph = new THREE.Mesh(new THREE.BoxGeometry(wid, 0.03, len, 2, 1, 90), new THREE.MeshStandardMaterial({ color: '#4a4f55', roughness: 0.9 })); asph.receiveShadow = true; g.add(asph);
  const white = new THREE.MeshStandardMaterial({ color: '#f7f7f2', roughness: 0.7 });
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
    m.material = new THREE.MeshStandardMaterial({ color: tint, vertexColors: !!g.attributes.color, roughness: 1, metalness: 0, emissive: new THREE.Color(tint), emissiveIntensity: emissive, envMapIntensity: 0.25 });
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
  const np = await loadPlane2({ base: MODELS, keep: ['Propeller'] });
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
function pad(r, color = '#9aa3a8') { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.03, 128), new THREE.MeshStandardMaterial({ color, roughness: 0.86 })); m.receiveShadow = true; return m; }
// the Cessna in a holder that turns about the middle of the airplane (the model's origin is near its nose)
async function parked(S, set, yaw = 0) { const c = await cessna(S, set); c.position.x = 3.3 * S; const h = new THREE.Group(); h.add(c); h.rotation.y = yaw; h.userData.c = c; return h; }
// painted runway numbers (or any short word), flat on the ground
function paint(text, w = 1, h = 0.6) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 300; const g = cv.getContext('2d'); g.fillStyle = '#f2f2ec'; g.font = '700 250px "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 160);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -3 })); m.rotation.x = -Math.PI / 2; return m;
}
function look(from, at, fov = 30) { if (q.get('cam')) { const c = q.get('cam').split(',').map(Number); from = c.slice(0, 3); at = c.slice(3, 6); fov = c[6] || fov; } camera.fov = fov; camera.position.set(...from); camera.lookAt(new THREE.Vector3(...at)); if (q.get('shift')) { const k = +q.get('wide') || 1; camera.setViewOffset(W, H, -W * (+q.get('shift') + (k - 1) / 2), -H * (+(q.get('drop') || 0) + (k - 1) / 2), W * k, H * k); } camera.updateProjectionMatrix(); }

// ---------------------------------------------------------------- the twelve sections (and the two features)
const orange = (o = {}) => new THREE.MeshStandardMaterial({ color: ORANGE, emissive: ORANGE, emissiveIntensity: 0.25, roughness: 0.4, ...o });
const BUILD = {
  // Section 1: lined up on the runway in the early sun, the start of every flight
  async becoming() {
    const w = world({ top: 4.6, ball: 7, seed: 11, hills: 0.5, strips: [{ x: 0, z: 0, w: 2.3, l: 26, edge: 0.9 }], trees: 420 }); scene.add(w);
    const rw = runway(22, 1.5); rw.position.y = 0.035; scene.add(drape(rw, w));
    const c = await cessna(0.44, { landing_light: 1, taxi_light: 1, master: 1, beacon: 1, nav_lights: 1 }); c.rotation.y = Math.PI / 2; c.position.set(0, 0.05, 1.0); scene.add(c);
    scene.add(windsock(1.75, 0.03, -0.4, 1.25, 0.5));
    puffs([[2.2, 2.15, -7.5, 1.2, 4, -0.3]]);
    key.position.set(-16, 11, 9);
    look([3.1, 3.1, 9.6], [-0.15, 0.95, 0], 30);
  },
  // Section 2: the Cessna parked on the small round world, its control surfaces in orange and moved
  async basics() {
    const w = world({ top: 4.4, ball: 6.5, seed: 13, hills: 0.5, flat: [{ x: 0, z: 0, r: 3.0, h: 0.02, edge: 1.2 }], trees: 420 }); scene.add(w);
    const ramp = pad(2.9); ramp.position.y = 0.045; scene.add(ramp);
    const S = 0.6, h = await parked(S, { yoke_roll: 0.9, yoke_pitch: -0.7, rudder: 0.8, flaps: 0 }, 0.62), np = h.userData.c.userData.np;
    const hi = orange({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    for (const m of np.partShapes(['Aileron_L', 'Aileron_R', 'Elevator_L', 'Elevator_R', 'Rudder'])) { if (m.isMesh) m.material = hi; else m.traverse((o) => { if (o.isMesh) o.material = hi; }); }
    h.position.set(0, 0.06, 0); scene.add(h);
    look([-6.0, 5.0, 8.4], [0.05, 0.75, 0], 29);
  },
  // Section 3: the four forces, on the airplane in the air over the small round world
  async flight() {
    const w = world({ top: 1.2, ball: 8, seed: 5, hills: 0.5, trees: 420 }); w.position.y = -1.9; scene.add(w);
    const S = 0.8, c = await cessna(S, { flaps: 0 }); blurProp(c);
    const holder = new THREE.Group(); holder.add(c); c.position.set(2.6 * S, 0, 0); holder.position.set(0, 2.15, 0); holder.rotation.set(0, 0.35, 0.06, 'YXZ'); scene.add(holder);
    const A = (len, col, pos, rz) => { const a = arrow(len / S, col, 0.085 / S); a.position.set(...pos); a.rotation.z = rz; c.add(a); }; // lift, weight, thrust, drag
    A(2.1, '#1d6fd0', [-2.5, 2.25, 0], 0); A(2.0, '#e2342b', [-2.5, 0.55, 0], Math.PI); A(1.8, '#1f9d57', [0.25, 1.2, 0], -Math.PI / 2); A(1.6, '#ffb400', [-7.6, 1.45, 0], Math.PI / 2);
    look([6.6, 5.6, 13.4], [-0.1, 2.2, 0], 31);
  },
  // Section 4: parked with the top cowling off and set on the ground, the engine bay in the sun
  async systems() {
    const w = world({ top: 4.2, ball: 6.5, seed: 17, hills: 0.5, flat: [{ x: 0, z: 0.2, r: 3.4, h: 0.02, edge: 1.2 }], trees: 420 }); scene.add(w);
    const ramp = pad(3.3); ramp.position.set(0, 0.045, 0.2); scene.add(ramp);
    const S = 0.62, h = await parked(S, { cowl_lift: 1, oil_door: 1, master: 1, beacon: 1, nav_lights: 1 }, -0.42);
    h.position.set(-0.7, 0.06, 0.1); h.userData.c.userData.np.byName('Cowl_Upper').visible = false; scene.add(h); key.position.set(-6, 20, 18);
    look([4.2, 3.2, 5.4], [0.05, 0.98, 0.1], 31);
  },
  // Section 5: the airplane balances on a wedge under its center of gravity, the bags beside it
  async performance() {
    const w = world({ top: 4.6, ball: 6.5, seed: 23, hills: 0.5, flat: [{ x: 0, z: 0.4, r: 3.8, h: 0.02, edge: 1.2 }], trees: 420 }); scene.add(w);
    const ramp = pad(3.6); ramp.position.set(0, 0.045, 0.4); scene.add(ramp);
    const S = 0.66, Y = 1.05, c = await cessna(S, { baggage_door: 1 }); c.position.set(2.9 * S, Y, 0); scene.add(c);
    const cgx = (-2.45 + 2.9) * S; const tri = new THREE.Shape(); tri.moveTo(-0.46, 0); tri.lineTo(0.46, 0); tri.lineTo(0, Y + 0.02); tri.closePath();
    const wg = new THREE.ExtrudeGeometry(tri, { depth: 0.9, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }); wg.translate(0, 0, -0.45);
    const wedge = new THREE.Mesh(wg, new THREE.MeshPhysicalMaterial({ color: '#2f3a44', roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.2 })); wedge.position.set(cgx, 0.06, 0); wedge.castShadow = true; wedge.receiveShadow = true; scene.add(wedge);
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g2 = cv.getContext('2d'); const R = 118;
    for (let i = 0; i < 4; i++) { g2.beginPath(); g2.moveTo(128, 128); g2.arc(128, 128, R, i * Math.PI / 2, (i + 1) * Math.PI / 2); g2.closePath(); g2.fillStyle = i % 2 ? '#ffffff' : '#141414'; g2.fill(); }
    g2.lineWidth = 9; g2.strokeStyle = '#141414'; g2.beginPath(); g2.arc(128, 128, R, 0, Math.PI * 2); g2.stroke();
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const sym = new THREE.Mesh(new THREE.CircleGeometry(0.27, 48), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.5, transparent: true, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -4 })); sym.position.set(cgx, Y + 1.0 * S, 0.6 * S + 0.03); scene.add(sym);
    const ld = await glb('c172s-loading.glb');
    const duffel = part(ld, 'WB_Load_Bag_Duffel', 1.7), pack = part(ld, 'WB_Load_Bag_Backpack', 1.7);
    duffel.position.set(-1.75, 0.06, 1.75); duffel.rotation.y = 0.35; pack.position.set(-0.75, 0.06, 2.1); pack.rotation.y = -0.5; scene.add(duffel, pack);
    for (const o of [duffel, pack]) o.traverse((m) => { if (!m.isMesh) return; m.castShadow = true; m.receiveShadow = true; const c = m.material.color; if (c && c.r > 0.4 && c.g < 0.1 && c.b > 0.08) { m.material = m.material.clone(); m.material.color.set('#1d6fd0'); } });
    look([1.0, 3.6, 11.0], [-0.15, 1.12, 0.1], 29);
  },
  // Section 6: a towering cumulus over farmland, and a small airplane beside it
  async weather() {
    const w = world({ top: 1.6, ball: 7.5, seed: 7, hills: 0.6, trees: 460, treeSize: 0.8 }); w.position.y = -0.9; scene.add(w);
    const cl = await glb('wx/wx-cloud.glb');
    const tw = cloudify(part(cl, 'X_WX_Cloud_Cu_Towering', 0.00074), '#ffffff', { emissive: 0.1 }); tw.position.set(-1.7, 0.6, -1.2); scene.add(tw);
    puffs([[3.7, 1.35, -1.9, 1.3, 3, 0.2], [-5.2, 1.7, 0.6, 1.0, 1, 0.5]]);
    const c = await cessna(0.3, { nav_lights: 1, master: 1 }); blurProp(c); c.position.set(3.5, 2.75, 1.6); c.rotation.set(0.2, 0.3, 0.05, 'YXZ'); scene.add(c);
    look([3.4, 4.8, 14.2], [0.1, 1.95, 0], 31);
  },
  // Section 7: the course's own towered airport, KXYZ; the tower talks to a Cessna holding short of the runway
  async airports() {
    const S = 0.028, cx = -175, cz = -405, R0 = 6.1, P = (x, z) => [-(x - cx) * S, -(z - cz) * S]; // turned half round, so the tower stands nearest the camera
    const w = world({ top: R0 + 0.3, ball: 5.5, seed: 41, hills: 0.5, flat: [{ x: 0, z: 0, r: R0 + 0.1, h: 0.02, edge: 1.2 }], trees: 460 }); scene.add(w);
    const mow = new THREE.Mesh(new THREE.CircleGeometry(R0 + 0.35, 160), new THREE.MeshStandardMaterial({ color: '#8cc05a', roughness: 0.95 })); mow.rotation.x = -Math.PI / 2; mow.position.y = 0.03; mow.receiveShadow = true; scene.add(mow);
    const ap = await glb('ap/kxyz.glb');
    const clip = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; clip.push(new THREE.Plane(new THREE.Vector3(-Math.cos(a), 0, -Math.sin(a)), R0)); }
    ap.traverse((o) => { if (!o.isMesh) return; const flat = /^(Pave|Mark)/.test(o.name) || /^(Pave|Mark)/.test(o.parent?.name || ''); o.castShadow = !flat; o.receiveShadow = true;
      const fix = (m) => { m = m.clone(); m.clippingPlanes = clip; m.clipShadows = true; if (/Asphalt/.test(m.name)) m.color.set('#5a6066'); if (/^Concrete$/.test(m.name)) m.color.set('#a7b0b2'); return m; };
      o.material = Array.isArray(o.material) ? o.material.map(fix) : fix(o.material); });
    const g = new THREE.Group(); g.add(ap); ap.position.set(-cx, 0, -cz); g.scale.setScalar(S); g.rotation.y = Math.PI; g.position.y = 0.05; scene.add(g);
    const base = await cessna(S, { nav_lights: 1, master: 1, beacon: 1 }); // airplanes on the ramp, one holding short at Alpha Two, one rolling
    const at = (x, z, yaw, k = 1) => { const c = base.clone(true); const [px, pz] = P(x, z); c.position.set(px, 0.065, pz); c.rotation.y = yaw + Math.PI; c.scale.multiplyScalar(k * 1.35); scene.add(c); return c; };
    at(-300, -395, 0.2, 1.5); at(-300, -430, 0.2, 1.5); at(-300, -465, 0.2, 1.5);
    const hold = at(-56, -345, 0, 1.8); at(0, -520, Math.PI / 2, 1.8);
    // the radio: rings spreading from the tower cab, and a dashed arc to the airplane it is talking to
    const wave = (o) => new THREE.MeshBasicMaterial({ color: ORANGE, transparent: true, opacity: o, toneMapped: false, depthWrite: false });
    const [tx, tz] = P(-352, -470), ty = 27 * S + 0.1;
    [[0.55, 1], [1.05, 0.8], [1.6, 0.5]].forEach(([r, o]) => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 8, 160), wave(o)); t.rotation.x = Math.PI / 2; t.position.set(tx, ty, tz); scene.add(t); });
    const a = new THREE.Vector3(tx, ty, tz), bb = hold.position.clone().add(new THREE.Vector3(0, 0.2, 0)), N = 26;
    for (let i = 0; i < N; i += 2) { const p0 = a.clone().lerp(bb, i / N), p1 = a.clone().lerp(bb, (i + 1) / N); p0.y += Math.sin(Math.PI * i / N) * 1.2; p1.y += Math.sin(Math.PI * (i + 1) / N) * 1.2;
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, p0.distanceTo(p1), 8), wave(1)); seg.position.copy(p0).add(p1).multiplyScalar(0.5); seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize()); scene.add(seg); }
    look([11.4, 5.9, 8.4], [0.0, 0.35, -0.2], 29);
  },
  // Section 8: Class B airspace, the "upside-down wedding cake", over an airport, and a Cessna under the outer shelf
  async airspace() {
    const w = world({ top: 2.0, ball: 9, seed: 19, hills: 0.35, flat: [{ x: 0, z: 0, r: 1.5, h: 0.02 }], trees: 460 }); scene.add(w);
    const r1 = runway(2.6, 0.26), r2 = runway(2.2, 0.26); r1.position.y = 0.04; r2.position.y = 0.045; r2.rotation.y = 1.1; scene.add(r1, r2);
    const shelf = (rin, rout, lo, hi, col, op) => {
      const shape = new THREE.Shape(); shape.absarc(0, 0, rout, 0, Math.PI * 2, false); if (rin > 0) { const hole = new THREE.Path(); hole.absarc(0, 0, rin, 0, Math.PI * 2, true); shape.holes.push(hole); }
      const geo = new THREE.ExtrudeGeometry(shape, { depth: hi - lo, bevelEnabled: false, curveSegments: 120 }); geo.rotateX(-Math.PI / 2); geo.translate(0, lo, 0);
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); m.renderOrder = 2; scene.add(m);
      const edge = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
      for (const [rr, y] of [[rout, lo], [rout, hi], ...(rin > 0 ? [[rin, lo]] : [])]) { const t = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.028, 8, 240), edge); t.rotation.x = Math.PI / 2; t.position.y = y; t.renderOrder = 3; scene.add(t); }
    };
    shelf(0, 2.2, 0.05, 4.3, '#1f6fd6', 0.26); shelf(2.2, 4.4, 1.5, 4.3, '#4a9bf0', 0.2); shelf(4.4, 6.8, 2.7, 4.3, '#8cc8ff', 0.18);
    const c = await cessna(0.2, { nav_lights: 1, master: 1 }); blurProp(c); c.position.set(4.9, 1.5, 3.7); c.rotation.set(0, -2.5, -0.02, 'YXZ'); scene.add(c);
    look([7.6, 7.2, 17.4], [0, 1.75, 0], 32);
  },
  // Section 9: a course line across farmland, with landmarks to check it by
  async navigation() {
    const flats = [{ x: -3.4, z: 1.6, r: 0.8 }, { x: 0.7, z: -0.3, r: 0.8 }, { x: 4.2, z: -2.4, r: 0.8 }];
    const w = world({ top: 3.4, ball: 8, seed: 23, hills: 0.45, flat: flats, trees: 420 }); scene.add(w); const hh = w.userData.height;
    const lm = await glb('ty/landmarks.glb'), S = 0.06;
    const barn = part(lm, ['Farm_Barn', 'Farm_BarnDoor', 'Farm_BarnGableN', 'Farm_BarnGableS', 'Farm_BarnRoof'], S); barn.position.set(-3.4, hh(-3.4, 1.6), 1.6); barn.rotation.y = 0.6;
    const silo = part(lm, ['Farm_Silo', 'Farm_SiloCap'], S); silo.position.set(-2.6, hh(-2.6, 0.9), 0.95);
    const tower = part(lm, ['Tower_Leg_0', 'Tower_Leg_1', 'Tower_Leg_2', 'Tower_Leg_3', 'Tower_Brace_10_0', 'Tower_Brace_10_1', 'Tower_Brace_10_2', 'Tower_Brace_10_3', 'Tower_Brace_20_0', 'Tower_Brace_20_1', 'Tower_Brace_20_2', 'Tower_Brace_20_3', 'Tower_Riser', 'Tower_Tank', 'Tower_TankBand', 'Tower_Cap', 'Tower_Light'], S); tower.position.set(0.7, hh(0.7, -0.3), -0.3);
    for (const o of [barn, silo, tower]) { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); scene.add(o); }
    const ribbon = (pts, half, mat, lift) => { const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'catmullrom', 0.1), N = 360, lp = [], li = [];
      for (let i = 0; i <= N; i++) { const p = curve.getPoint(i / N), t = curve.getTangent(i / N), n = new THREE.Vector3(-t.z, 0, t.x).normalize().multiplyScalar(half); for (const s of [-1, 1]) { const x = p.x + n.x * s, z = p.z + n.z * s; lp.push(x, hh(x, z) + lift, z); } if (i < N) { const a = i * 2; li.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); g.setIndex(li); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; scene.add(m); return curve; };
    ribbon([[-1.6, -9.6], [0.2, -5], [2.4, 0], [4.2, 5], [5, 9.4]], 0.2, new THREE.MeshStandardMaterial({ color: '#e2d6ba', roughness: 0.95, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1 }), 0.03); // a road crossing the course
    const line = orange({ side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3 });
    const curve = ribbon([[-9.5, 5.2], [-3.4, 1.6], [0.7, -0.3], [4.2, -2.4], [9.2, -5.4]], 0.09, line, 0.05);
    for (const f of flats) { const ring = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.055, 8, 120), line); ring.rotation.x = Math.PI / 2; ring.position.set(f.x, hh(f.x, f.z) + 0.05, f.z); scene.add(ring); }
    const c = await cessna(0.24, { nav_lights: 1, master: 1 }); blurProp(c); const at = curve.getPoint(0.37), tg = curve.getTangent(0.37);
    c.position.set(at.x, 2.35, at.z); c.rotation.set(0, Math.atan2(-tg.z, tg.x), 0); scene.add(c);
    look([5.0, 6.4, 11.6], [0, 0.55, 0], 31);
  },
  // Section 10: go, or no-go? The airplane on the ramp and a thunderstorm building ahead
  async judgment() {
    const w = world({ top: 3.6, ball: 7.5, seed: 31, hills: 0.4, flat: [{ x: 0.9, z: 1.4, r: 2.3, h: 0.02 }], trees: 420 }); scene.add(w);
    const ramp = pad(2.4, '#8d979d'); ramp.position.set(0.9, 0.045, 1.4); scene.add(ramp);
    const c = await cessna(0.42, { master: 1, beacon: 1, nav_lights: 1 }); c.position.set(-0.2, 0.06, 0.75); c.rotation.y = 2.55; scene.add(c);
    const st = await glb('wx/wx-storm.glb');
    const tw = cloudify(part(st, 'X_WX_Storm_Dev', 0.00056), '#76838f', { emissive: 0.1 }); tw.position.set(-3.4, 0.75, -4.0); scene.add(tw);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 256; const g = cv.getContext('2d'), R = rng(9);
    for (let x = 0; x < 64; x += 2) { const a = 0.22 + R() * 0.35; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x, 0, 1, 256); }
    const rt = new THREE.CanvasTexture(cv); rt.wrapS = THREE.RepeatWrapping; rt.repeat.set(5, 1);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.4, 1.9, 48, 1, true), new THREE.MeshBasicMaterial({ color: '#596775', alphaMap: rt, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide })); shaft.position.set(-3.4, 0.7, -4.0); scene.add(shaft);
    const bolt = new THREE.Group(), bm = new THREE.MeshBasicMaterial({ color: '#ffe36b', toneMapped: false }); let p0 = new THREE.Vector3(-2.1, 2.2, -3.1);
    for (let i = 0; i < 6; i++) { const p1 = p0.clone().add(new THREE.Vector3((R() - 0.5) * 0.6, -0.42, (R() - 0.5) * 0.3)); const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, p0.distanceTo(p1) * 1.05, 6), bm); seg.position.copy(p0).add(p1).multiplyScalar(0.5); seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize()); bolt.add(seg); p0 = p1; }
    scene.add(bolt); key.position.set(15, 13, 14);
    look([5.0, 3.6, 12.0], [-0.55, 1.55, -0.4], 32);
  },
  // Section 11: two airports, the planned route between them with its checkpoints, and the airplane on it
  async planning() {
    const A = { x: -4.3, z: 2.0 }, B = { x: 4.4, z: -1.7 };
    const w = world({ top: 3.6, ball: 7.5, seed: 43, hills: 0.4, flat: [{ ...A, r: 1.6, h: 0.02 }, { ...B, r: 1.6, h: 0.02 }], trees: 420 }); scene.add(w); const hh = w.userData.height;
    const rwy = (p, len, ry) => { const r = runway(len, 0.42); r.position.set(p.x, 0.03, p.z); r.rotation.y = ry; scene.add(drape(r, w)); }; rwy(A, 3.0, 0.75); rwy(B, 2.9, -0.35);
    const twr = (x, z) => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#f4f5f3', roughness: 0.6 }); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.75, 16), m); sh.position.y = 0.37; const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.18, 8), new THREE.MeshStandardMaterial({ color: '#2b3a46', roughness: 0.3, metalness: 0.3 })); cab.position.y = 0.84; const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 8), m); cap.position.y = 0.95; g.add(sh, cab, cap); g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); g.position.set(x, hh(x, z), z); return g; };
    scene.add(twr(A.x + 0.75, A.z + 0.65), twr(B.x - 0.75, B.z - 0.5));
    const way = [new THREE.Vector3(A.x, 0, A.z), new THREE.Vector3(-1.9, 0, 2.3), new THREE.Vector3(0.7, 0, 0.7), new THREE.Vector3(2.5, 0, -0.7), new THREE.Vector3(B.x, 0, B.z)], line = orange();
    const ALT = 1.5, yOf = (i) => (i && i < way.length - 1 ? ALT : hh(way[i].x, way[i].z) + 0.25);
    for (let i = 0; i < way.length - 1; i++) { const a = way[i].clone().setY(yOf(i)), b = way[i + 1].clone().setY(yOf(i + 1)), n = Math.max(2, Math.floor(a.distanceTo(b) / 0.4));
      for (let k = 0; k < n; k++) { const p0 = a.clone().lerp(b, (k + 0.15) / n), p1 = a.clone().lerp(b, (k + 0.65) / n), d = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, p0.distanceTo(p1), 6, 12), line); d.position.copy(p0).add(p1).multiplyScalar(0.5); d.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize()); scene.add(d); } }
    for (const p of way.slice(1, -1)) { const g0 = hh(p.x, p.z), pin = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, ALT - g0), new THREE.MeshStandardMaterial({ color: '#ffffff' })); pin.position.set(p.x, (ALT + g0) / 2, p.z); scene.add(pin);
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16), line); dot.position.set(p.x, ALT, p.z); scene.add(dot); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 8, 64), line); ring.rotation.x = Math.PI / 2; ring.position.set(p.x, g0 + 0.06, p.z); scene.add(ring); }
    const c = await cessna(0.24, { nav_lights: 1, master: 1, beacon: 1 }); blurProp(c); const p = way[1].clone().lerp(way[2], 0.62), dir = way[2].clone().sub(way[1]); c.position.set(p.x + 0.4, ALT + 0.42, p.z - 0.2); c.rotation.set(0, Math.atan2(-dir.z, dir.x), 0.02, 'YXZ'); scene.add(c);
    look([1.4, 6.0, 12.4], [0, 0.7, 0], 30);
  },
  // Section 12: a steep turn around a red barn, with the way the airplane has come
  async maneuvers() {
    const w = world({ top: 3.4, ball: 7.5, seed: 57, hills: 0.4, flat: [{ x: 0, z: 0, r: 1.2, h: 0.02 }], trees: 420 }); scene.add(w); const hh = w.userData.height;
    const lm = await glb('ty/landmarks.glb'), S = 0.062, barn = part(lm, ['Farm_Barn', 'Farm_BarnDoor', 'Farm_BarnGableN', 'Farm_BarnGableS', 'Farm_BarnRoof'], S); barn.position.set(0, hh(0, 0), 0); barn.rotation.y = 0.5; barn.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); scene.add(barn);
    const R = 2.75, line = orange(), at = (a, y, r = R) => new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r), A = 3.95, UP = 2.0;
    { const lp = [], li = [], N = 240; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2; for (const r of [R - 0.075, R + 0.075]) { const p = at(a, 0, r); lp.push(p.x, hh(p.x, p.z) + 0.06, p.z); } if (i < N) { const k = i * 2; li.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); g.setIndex(li); g.computeVertexNormals(); scene.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide, toneMapped: false }))); }
    { const P = []; for (let i = 0; i <= 80; i++) P.push(at(A - 0.36 - i / 80 * 4.1, UP)); const n = 46, C = new THREE.CatmullRomCurve3(P); for (let k = 0; k < n; k++) { const p0 = C.getPointAt((k + .12) / n), p1 = C.getPointAt((k + .66) / n), d = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, p0.distanceTo(p1), 6, 12), line); d.position.copy(p0).add(p1).multiplyScalar(0.5); d.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize()); scene.add(d); } }
    const c = await cessna(0.4, { nav_lights: 1, master: 1, beacon: 1 }); blurProp(c); const h = new THREE.Group(); c.position.set(2.6 * 0.4, -0.34, 0); h.add(c); h.position.copy(at(A, UP + 0.12)); h.rotation.set(-45 * Math.PI / 180, A, 0.02, 'YXZ'); scene.add(h);
    look([1.4, 5.4, 12.6], [-0.1, 1.2, 0], 31);
  },
  // Explore the Cessna: parked, the pilot's door open, ready to climb in
  async explore() {
    const w = world({ top: 4.2, ball: 6.5, seed: 29, hills: 0.5, flat: [{ x: 0, z: 0.2, r: 3.2, h: 0.02, edge: 1.2 }], trees: 420 }); scene.add(w);
    const ramp = pad(3.1); ramp.position.set(0, 0.045, 0.2); scene.add(ramp);
    const S = 0.62, h = await parked(S, { door_L: 1, window_L: 1, master: 1, beacon: 1, nav_lights: 1 }, Math.PI - 0.55); h.position.set(0, 0.06, 0.2); scene.add(h);
    look([3.0, 2.5, 8.6], [0, 0.95, 0], 30);
  },
  // Test Yourself: on short final for runway 36, flaps down, landing light on
  async test() {
    const w = world({ top: 3.4, ball: 8, seed: 37, hills: 0.4, strips: [{ x: 0, z: 0, w: 2.6, l: 26, edge: 1.0 }], trees: 440 }); scene.add(w);
    const rw = runway(12, 1.25); rw.position.set(0, 0.035, -2.6); scene.add(drape(rw, w));
    const n = paint('36', 0.8, 0.5); n.position.set(0, hhAt(w, 0, 2.7) + 0.06, 2.7); scene.add(n);
    const c = await cessna(0.4, { nav_lights: 1, master: 1, landing_light: 1, beacon: 1, strobe: 1, flaps: 30 }); blurProp(c);
    c.position.set(0.1, 1.55, 2.6); c.rotation.set(0.04, Math.PI / 2 - 0.12, 0.05, 'YXZ'); scene.add(c);
    scene.add(windsock(-1.9, 0.02, -0.6, 1.2, 0.4)); puffs([[2.9, 2.35, -7, 1.25, 2, -0.3]]);
    look([2.2, 3.9, 10.6], [0, 1.15, 0], 30);
  },
};
const hhAt = (w, x, z) => w.userData.height(x, z);
// in the air the propeller is a blur, not two still blades
function blurProp(c) { const np = c.userData.np, b = np.byName('Propeller'); if (!b) return; c.updateMatrixWorld(true); const at = c.worldToLocal(np.partBox('Propeller').getCenter(new THREE.Vector3())); b.visible = false; const d = new THREE.Mesh(new THREE.CircleGeometry(0.98, 64), new THREE.MeshBasicMaterial({ map: propBlur(), transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); d.rotation.y = Math.PI / 2; d.position.copy(at); c.add(d); }

(async () => {
  try {
    await BUILD[ID]();
    renderer.render(scene, camera); renderer.render(scene, camera);
    document.body.dataset.ready = '1';
  } catch (e) { console.error(e); document.body.dataset.ready = 'error'; document.body.dataset.err = String(e && e.stack || e); }
})();
window.__dio = { scene, camera, renderer, key, rim, look, canvas, render: () => renderer.render(scene, camera) };
