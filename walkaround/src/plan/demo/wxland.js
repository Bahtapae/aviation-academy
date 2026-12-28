// The land of the Section 6 (Weather) video shots: a slice of the homepage's farmland, cut open at the front so heights
// above the ground and above sea level can be seen, with an airport, landmarks or a mountain ridge standing on it.
// 1 unit = 1,000 ft unless a shot says otherwise; x is east, -z is north, y is up. Airplanes and buildings are drawn
// larger than life (the shots say so). Fields are drawn in the shader, so they stay sharp at any distance.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

// things standing on the land fade with distance the same way as the land itself
THREE.ShaderChunk.fog_fragment = '#ifdef USE_FOG\n#ifdef FOG_EXP2\nfloat fogFactor = 1.0 - exp(-fogDensity * vFogDepth);\n#else\nfloat fogFactor = smoothstep(fogNear, fogFar, vFogDepth);\n#endif\ngl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, fogFactor);\n#endif';
const MODELS = '../../walkaround/models/';
const draco = new DRACOLoader().setDecoderPath(MODELS + 'draco/'), gltfL = new GLTFLoader().setDRACOLoader(draco), files = new Map();
export const glb = (f) => { if (!files.has(f)) files.set(f, gltfL.loadAsync(MODELS + f).then((g) => { g.scene.updateMatrixWorld(true); return g.scene; })); return files.get(f); };
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const smooth = THREE.MathUtils.smoothstep;

// a 64 x 64 table of random numbers, read the same way here and in the shader
const T = 64, RND = (() => { const r = rng(77), a = new Uint8Array(T * T * 4); for (let i = 0; i < a.length; i++) a[i] = Math.floor(r() * 256); return a; })();
const rnd4 = (i, j) => { const k = ((((j % T) + T) % T) * T + (((i % T) + T) % T)) * 4; return [RND[k] / 255, RND[k + 1] / 255, RND[k + 2] / 255, RND[k + 3] / 255]; };
const vn = (x, y, c = 3) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, f = (t) => t * t * (3 - 2 * t), a = f(u), b = f(v), g = (p, q) => rnd4(p, q)[c]; return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b; };
export const fbm = (x, y) => vn(x, y) * 0.53 + vn(x * 2.07 + 7, y * 2.07 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.19;
const cellAt = (x, z, cell) => { const i0 = Math.floor(x / cell), j0 = Math.floor(z / cell); let d1 = 1e9, d2 = 1e9, id = 0; for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { const r = rnd4(i, j), d = Math.hypot(x - (i + 0.12 + 0.76 * r[0]) * cell, z - (j + 0.12 + 0.76 * r[1]) * cell); if (d < d1) { d2 = d1; d1 = d; id = r[2]; } else if (d < d2) d2 = d; } return { gap: d2 - d1, id }; };

const rgb = (h) => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); };   // working (linear) colors
const PAL = ['#8DBB4E', '#6FA544', '#5B9340', '#A9C95C', '#C5CF63', '#E4C95F', '#EDB94A', '#B98A4B', '#7DB052', '#99C455', '#7DB052', '#6FA544'];
const segd = (px, pz, a, b) => { const vx = b[0] - a[0], vz = b[1] - a[1], k = Math.max(0, Math.min(1, ((px - a[0]) * vx + (pz - a[1]) * vz) / (vx * vx + vz * vz))); return Math.hypot(px - a[0] - vx * k, pz - a[1] - vz * k); };

// lawns: [{x, z, w, l, edge}] mown rectangles; roads / rivers: [{ pts: [[x, z], ...], w }]; lakes: [{ x, z, rx, rz }]
function landMaterial(o) {
  const tex = new THREE.DataTexture(RND, T, T, THREE.RGBAFormat); tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.needsUpdate = true;
  const segs = (L) => L.flatMap((r) => r.pts.slice(1).map((p, i) => [new THREE.Vector4(...r.pts[i], ...p), r.w])), pad = (a, n, z) => { const b = a.slice(0, n); while (b.length < n) b.push(z()); return b; };
  const R = segs(o.roads || []), W = segs(o.rivers || []), U = {
    uRnd: { value: tex }, uCell: { value: o.cell || 1.5 }, uPal: { value: PAL.map((c) => rgb(c)) }, uHedge: { value: rgb('#3F7434') }, uLawn: { value: rgb('#86B954') }, uRoad: { value: rgb('#D9D2BE') }, uWater: { value: rgb('#4F9BC9') },
    uRock: { value: rgb('#8E8674') }, uWood: { value: rgb('#3F6E3B') }, uMeadow: { value: rgb('#7FA650') }, uRocky: { value: o.rocky ? 1 : 0 }, uBase: { value: o.base || 0 },
    uLawns: { value: pad((o.lawns || []).map((l) => new THREE.Vector4(l.x, l.z, l.w / 2, l.l / 2)), 3, () => new THREE.Vector4(0, 0, -9, -9)) },
    uRoads: { value: pad(R.map((r) => r[0]), 8, () => new THREE.Vector4(900, 900, 901, 901)) }, uRoadW: { value: pad(R.map((r) => r[1]), 8, () => 0.01) },
    uRiv: { value: pad(W.map((r) => r[0]), 8, () => new THREE.Vector4(900, 900, 901, 901)) }, uRivW: { value: pad(W.map((r) => r[1]), 8, () => 0.01) },
    uLakes: { value: pad((o.lakes || []).map((l) => new THREE.Vector4(l.x, l.z, l.rx, l.rz)), 2, () => new THREE.Vector4(900, 900, 1, 1)) },
    uHaze: o.haze.color, uHazeK: o.haze.k, uCam: o.haze.cam, uWet: { value: 0 }, uSnow: { value: o.snow || 0 },
  };
  const m = new THREE.MeshLambertMaterial({ color: '#ffffff', fog: false });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vN0;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.0)).xyz; vN0 = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW; varying vec3 vN0; uniform sampler2D uRnd; uniform float uCell, uRocky, uBase, uHazeK, uWet, uSnow; uniform vec3 uPal[12], uHedge, uLawn, uRoad, uWater, uRock, uWood, uMeadow, uHaze, uCam;
      uniform vec4 uLawns[3], uRoads[8], uRiv[8], uLakes[2]; uniform float uRoadW[8], uRivW[8];
      vec4 rn(vec2 c) { return texelFetch(uRnd, ivec2(mod(c, 64.0)), 0); }
      float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(rn(i).a, rn(i + vec2(1, 0)).a, f.x), mix(rn(i + vec2(0, 1)).a, rn(i + vec2(1, 1)).a, f.x), f.y); }
      float sg(vec2 p, vec4 s) { vec2 a = p - s.xy, b = s.zw - s.xy; return length(a - b * clamp(dot(a, b) / dot(b, b), 0.0, 1.0)); }
      vec3 land(vec3 w) {
        vec2 p = w.xz; float px = max(length(dFdx(p)), length(dFdy(p))) + 1e-5; vec2 c0 = floor(p / uCell); float d1 = 1e9, d2 = 1e9; vec4 id = vec4(0.0);
        for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { vec2 c = c0 + vec2(i, j); vec4 r = rn(c); float d = distance(p, (c + 0.12 + 0.76 * r.xy) * uCell); if (d < d1) { d2 = d1; d1 = d; id = r; } else if (d < d2) d2 = d; }
        float gap = d2 - d1, a = id.x * 41.0, far = smoothstep(0.012, 0.05, px); vec3 c = uPal[int(id.z * 11.99)]; float rows = id.y > 0.42 ? 0.055 * sin((p.x * cos(a) + p.y * sin(a)) * 62.0) * (1.0 - far) : 0.0;
        c *= 1.0 + rows + (id.w - 0.5) * 0.14 + (vn(p * 3.1) - 0.5) * 0.10 + (vn(p * 17.0) - 0.5) * 0.07 * (1.0 - far);
        c = mix(c, uHedge, (1.0 - smoothstep(0.055, 0.055 + px * 1.5 + 0.02, gap)) * 0.9);
        float lawn = 1e9; for (int i = 0; i < 3; i++) { vec2 q = abs(p - uLawns[i].xy) - uLawns[i].zw; lawn = min(lawn, length(max(q, 0.0)) + min(max(q.x, q.y), 0.0)); }
        float lm = 1.0 - smoothstep(-0.12, 0.05, lawn + (vn(p * 1.7) - 0.5) * 0.2); c = mix(c, uLawn * (1.0 + 0.05 * sign(sin(p.x * 21.0)) * (1.0 - far) + (vn(p * 9.0) - 0.5) * 0.08), lm);
        if (uRocky > 0.5) { // forest on the slopes, rock where it is steep or high
          float h = w.y - uBase, st = 1.0 - vN0.y, n = vn(p * 2.3) * 0.6 + vn(p * 6.1) * 0.4; float up = smoothstep(0.35, 0.85, h + (n - 0.5) * 0.5);
          vec3 slope = mix(uMeadow, uWood, smoothstep(0.35, 0.62, n + st * 0.5)); slope *= 0.9 + 0.35 * vn(p * 31.0); vec3 rock = uRock * (0.8 + 0.5 * vn(vec2(p.x * 3.0, w.y * 9.0)) * vn(p * 13.0) + 0.1);
          slope = mix(slope, rock, clamp(smoothstep(0.30, 0.46, st + (n - 0.5) * 0.25) + smoothstep(3.3, 4.1, h + (n - 0.5) * 1.2) * 0.75, 0.0, 1.0)); slope = mix(slope, vec3(0.93, 0.95, 0.98), uSnow * smoothstep(2.6, 3.6, h + (n - 0.5) * 1.4)); c = mix(c, slope, up);
        }
        for (int i = 0; i < 8; i++) { float d = sg(p, uRoads[i]); c = mix(c, uRoad, 1.0 - smoothstep(uRoadW[i], uRoadW[i] + px * 1.5 + 0.006, d)); }
        for (int i = 0; i < 8; i++) { float d = sg(p + vec2(vn(p * 0.9) - 0.5, vn(p * 0.9 + 9.0) - 0.5) * 0.5, uRiv[i]); c = mix(c, uHedge * 1.2, 1.0 - smoothstep(uRivW[i] + 0.05, uRivW[i] + 0.09 + px, d)); c = mix(c, uWater, 1.0 - smoothstep(uRivW[i], uRivW[i] + px * 1.5 + 0.01, d)); }
        for (int i = 0; i < 2; i++) { vec2 q = (p - uLakes[i].xy) / uLakes[i].zw; float d = (length(q) - 1.0 + (vn(p * 1.3) - 0.5) * 0.16) * min(uLakes[i].z, uLakes[i].w); c = mix(c, vec3(0.80, 0.72, 0.50), 1.0 - smoothstep(0.05, 0.09 + px, d)); c = mix(c, uWater * (0.94 + 0.12 * vn(vec2(p.x * 2.0, p.y * 9.0))), 1.0 - smoothstep(0.0, 0.02 + px, d)); }
        return c;
      }`).replace('#include <map_fragment>', 'diffuseColor.rgb = land(vW) * (1.0 - 0.18 * uWet);')
      .replace('#include <opaque_fragment>', 'outgoingLight = mix(uHaze, outgoingLight, exp(-max(0.0, distance(vW, uCam)) * uHazeK));\n#include <opaque_fragment>');
  };
  m.userData.U = U; return m;
}

// the cut face at the front (and the sides): turf, dark topsoil, then layers of earth
function soilMaterial(depth) {
  const m = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float top; varying vec2 vS; varying float vT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS = vec2(position.x + position.z, position.y); vT = top;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vS; varying float vT; float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <map_fragment>', `float d = vT - vS.y, w = n2(vS * vec2(1.1, 0.4)) * 0.16; vec3 a = vec3(0.42, 0.235, 0.115), b = vec3(0.55, 0.34, 0.175), c = vec3(0.35, 0.20, 0.105); float k = (d + w) / ${depth.toFixed(2)};
        vec3 col = mix(b, a, smoothstep(0.10, 0.20, k)); col = mix(col, b * 0.9, smoothstep(0.36, 0.40, k)); col = mix(col, c, smoothstep(0.62, 0.68, k)); col *= 0.93 + 0.14 * n2(vS * vec2(9.0, 26.0));
        vec2 g = vS * vec2(4.3, 5.6), gi = floor(g); float hh = h1(gi), sz = 0.10 + 0.20 * h1(gi + 5.0); vec2 o2 = vec2(h1(gi + 3.0), h1(gi + 11.0)) * 0.5 + 0.25; float st = step(0.62, hh) * smoothstep(sz, sz * 0.7, length((fract(g) - o2) * vec2(1.0, 1.35))); col = mix(col, vec3(0.60, 0.50, 0.38) * (0.8 + 0.3 * hh), st * 0.42 * step(0.14, d));
        col = mix(vec3(0.14, 0.085, 0.045), col, smoothstep(0.055, 0.085, d)); col = mix(vec3(0.16, 0.36, 0.09), col, smoothstep(0.022, 0.034, d)); diffuseColor.rgb = col;`);
  };
  return m;
}

// the light of each hour and sky. sky: top, middle and horizon colors of the backdrop
export const MOOD = {
  day:   { key: '#fff1d8', keyI: 2.9, sky: '#bfe0ff', gnd: '#b4b69a', hemiI: 1.55, dir: [-12, 20, 15], haze: '#d9eef9', back: ['#5fb0e6', '#9dd2f1', '#d9eef9'], hz: 0.012 },
  noon:  { key: '#fff6e6', keyI: 3.1, sky: '#c8e4ff', gnd: '#b4b69a', hemiI: 1.5, dir: [-7, 24, 12], haze: '#d3eaf8', back: ['#4ea5e2', '#8fcaf0', '#dff1fa'], hz: 0.010 },
  dull:  { key: '#e9f0f5', keyI: 1.15, sky: '#d5dfe7', gnd: '#a3a894', hemiI: 2.15, dir: [-9, 24, 12], haze: '#cedae2', back: ['#9fb4c3', '#b7c8d3', '#cedae2'], hz: 0.016 },
  over:  { key: '#f3f6f8', keyI: 1.55, sky: '#d2e2ee', gnd: '#a8ad96', hemiI: 2.05, dir: [-9, 24, 12], haze: '#d3e6f2', back: ['#5fb0e6', '#9dd2f1', '#d9eef9'], hz: 0.013 },   // seen from the side: blue above a gray layer
  grey:  { key: '#e2eaf0', keyI: 0.7, sky: '#c2ced7', gnd: '#7d8a6b', hemiI: 1.95, dir: [-9, 24, 12], haze: '#bfccd5', back: ['#8a9dab', '#a5b6c2', '#bfccd5'], hz: 0.022 },
  fog:   { key: '#ffffff', keyI: 0.5, sky: '#eef2f4', gnd: '#aeb6a4', hemiI: 2.3, dir: [-9, 24, 12], haze: '#dde4e8', back: ['#d3dce1', '#d9e1e5', '#dde4e8'], hz: 0.12 },
  dawn:  { key: '#ffc98f', keyI: 2.7, sky: '#dfe2f2', gnd: '#94955f', hemiI: 1.35, dir: [16, 7, 11], haze: '#f6dcc4', back: ['#7fb3dc', '#c9d7e4', '#fbd9b4'], hz: 0.016 },
  dusk:  { key: '#ffb37a', keyI: 2.2, sky: '#c3c6e6', gnd: '#7c7a5a', hemiI: 1.15, dir: [-18, 6, 9], haze: '#e9c3ae', back: ['#4f7fb5', '#a9aecf', '#f6c39c'], hz: 0.016 },
  night: { key: '#9db9e8', keyI: 0.95, sky: '#3d5686', gnd: '#27324a', hemiI: 0.95, dir: [-12, 20, 10], haze: '#2a3d63', back: ['#0f1d3a', '#1c3057', '#36507d'], hz: 0.012 },
};

const HEIGHTS = {
  flat: () => () => 0,
  // the airport and the country round it: level at the field, soft swells further out; Departure Hill, 1,440 ft
  field: (o) => (x, z) => { const k = smooth(Math.hypot(x / 1.5, (z + 2) / 1.7), 2.4, 6.5), h = o.hill === false ? 0 : 1.44 * Math.exp(-(((x - 6.2) / 2.0) ** 2 + ((z + 21) / 2.4) ** 2)) * (0.93 + 0.1 * vn(x * 1.3, z * 1.3)); return Math.max(0, fbm(x * 0.16 + 3, z * 0.16) - 0.36) * 0.9 * k + h; },
  // a shallow valley with higher ground on both sides
  valley: (o) => (x, z) => { const d = o.deep ?? 0.62, u = smooth(Math.abs(x - (o.cx || 0)), 2.6, 7.5), n = fbm(x * 0.3 + 4, z * 0.3) - 0.45; return d * u * (1 + n * 0.7) + Math.max(0, fbm(x * 0.2, z * 0.2) - 0.4) * 0.5 * u; },
};
// a height map from a file (gen/art/ridge.py): { w, h, x0, x1, z0, z1 } and 32-bit heights
async function heightFile(name, base) { const j = await (await fetch(`${base}${name}.json`)).json(), a = new Float32Array(await (await fetch(`${base}${name}.bin`)).arrayBuffer());
  return (x, z) => { const u = Math.max(0, Math.min(j.w - 1.001, ((x - j.x0) / (j.x1 - j.x0)) * (j.w - 1))), v = Math.max(0, Math.min(j.h - 1.001, ((z - j.z0) / (j.z1 - j.z0)) * (j.h - 1))), i = Math.floor(u), k = Math.floor(v), p = u - i, q = v - k, g = (a0, b0) => a[b0 * j.w + a0]; return (g(i, k) * (1 - p) + g(i + 1, k) * p) * (1 - q) + (g(i, k + 1) * (1 - p) + g(i + 1, k + 1) * p) * q; }; }

const lamb = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
function part(root, names, scale) {
  const g = new THREE.Group(); for (const n of [].concat(names)) { const o = root.getObjectByName(n); if (!o) throw new Error('no part ' + n); const c = o.clone(true); c.applyMatrix4(o.parent.matrixWorld); g.add(c); }
  const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()), outer = new THREE.Group(); g.position.set(-c.x, -b.min.y, -c.z); outer.add(g); outer.scale.setScalar(scale); outer.userData.h = (b.max.y - b.min.y) * scale; return outer;
}
const shadowed = (o, cast = true) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = cast; m.receiveShadow = true; } }); return o; };

// runway 18/36: seen from the south the numbers read 36
function runway(x, z0, z1, w, nums = ['36', '18']) {
  const g = new THREE.Group(), L = z0 - z1, box = (bw, bl, bx, bz, m, h = 0.012) => { const b = new THREE.Mesh(new THREE.BoxGeometry(bw, h, bl), m); b.position.set(bx, h / 2, bz); g.add(b); return b; };
  const asph = lamb('#565C62'), white = lamb('#F6F6F0'); box(w, L, x, (z0 + z1) / 2, asph, 0.012);
  const n = Math.round(L / 0.24); for (let i = 3; i < n - 3; i++) if (i % 2) box(w * 0.05, 0.14, x, z0 - (i + 0.5) * (L / n), white, 0.016);
  for (const [e, s, t] of [[z0, -1, nums[0]], [z1, 1, nums[1]]]) {
    for (let i = 0; i < 8; i++) box(w * 0.065, 0.2, x + (i - 3.5) * w * 0.115, e + s * 0.16, white, 0.016);
    const c = document.createElement('canvas'); c.width = 256; c.height = 200; const q = c.getContext('2d'); q.fillStyle = '#F6F6F0'; q.font = '700 190px "Archivo", Arial'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(t, 128, 108);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.62, w * 0.62), lamb('#fff', { map: tx, transparent: true })); m.rotation.set(-Math.PI / 2, 0, s > 0 ? Math.PI : 0); m.position.set(x, 0.02, e + s * 0.46); g.add(m);
  }
  return g;
}
function hangar(w, d, h, wall, roof) { const g = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h * 0.62); s.quadraticCurveTo(0, h * 1.32, w / 2, h * 0.62); s.lineTo(w / 2, 0); s.closePath();
  const b = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 14 }), [lamb(wall), lamb(roof)]); b.position.z = -d / 2; g.add(b); const door = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, h * 0.6, 0.012), lamb('#5C6B76')); door.position.set(0, h * 0.3, d / 2 + 0.004); g.add(door); for (let i = -1; i <= 1; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.008, h * 0.6, 0.016), lamb('#DCE3E7')); l.position.set(i * w * 0.18, h * 0.3, d / 2 + 0.006); g.add(l); } return g; }

export async function makeLand(o, art, haze) {
  const g = new THREE.Group(), kind = o.kind || 'field', x0 = o.x?.[0] ?? -16, x1 = o.x?.[1] ?? 16, zf = o.front ?? 2.4, zb = o.back ?? -60, lawns = [...(o.lawns || [])], roads = [...(o.roads || [])], rivers = [...(o.rivers || [])], lakes = [...(o.lakes || [])], ap = o.airport ? { x: 0, z0: 1.5, z1: -3.5, ...(o.airport === true ? {} : o.airport) } : null;
  if (ap) { lawns.push({ x: ap.x + (ap.side ?? 1) * 0.55, z: (ap.z0 + ap.z1) / 2, w: 2.5, l: ap.z0 - ap.z1 + 0.9 }); }
  if (o.country !== false && kind === 'field') { roads.push({ pts: [[-30, -7.4], [-8, -6.4], [3, -7.2], [30, -5.8]], w: 0.045 }, { pts: [[4.6, 9], [4.1, -7.0], [6.4, -30]], w: 0.04 }); rivers.push({ pts: [[-30, -12], [-14, -10.5], [-5, -14], [5, -13.2], [30, -17]], w: 0.13 }); }
  const H0 = o.file ? await heightFile(o.file, art) : HEIGHTS[kind](o), base = o.base || 0, lev = (o.level || []), H = (x, z) => { let h = H0(x, z); for (const l of lev) { const k = smooth(Math.max(Math.abs(x - l.x) - l.w / 2, Math.abs(z - l.z) - l.l / 2, 0), 0, l.edge ?? 1.2); h = h * k + (l.h || 0) * (1 - k); } return h + base; };
  // the ground: fine near the camera, coarser with distance
  const NX = o.nx || 240, zs = [zf]; let st = o.step || 0.09; while (zs[zs.length - 1] > zb) { zs.push(zs[zs.length - 1] - st); st *= 1.017; } const NZ = zs.length, pos = new Float32Array((NX + 1) * NZ * 3), idx = [];
  const spread = (z) => 1 + Math.max(0, zf - z) * (o.spread ?? 0.055);
  for (let j = 0, k = 0; j < NZ; j++) for (let i = 0; i <= NX; i++, k += 3) { const x = (x0 + (x1 - x0) * (i / NX)) * spread(zs[j]), z = zs[j]; pos[k] = x; pos[k + 1] = H(x, z); pos[k + 2] = z; }
  for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const mat = landMaterial({ ...o, lawns, roads, rivers, lakes, haze }), mesh = new THREE.Mesh(geo, mat); mesh.receiveShadow = true; mesh.castShadow = !!o.rocky || kind !== 'flat'; mesh.name = 'ground'; g.add(mesh);
  // the cut at the front
  if (o.cut !== false) { const dp = o.cutDepth ?? 2.2, n = 400, p = [], t = [], ix = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = H(x, zf); p.push(x, y, zf, x, o.floor ?? -dp, zf); t.push(y, y); if (i) { const a = (i - 1) * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
    const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); cg.setAttribute('top', new THREE.Float32BufferAttribute(t, 1)); cg.setIndex(ix); const c = new THREE.Mesh(cg, soilMaterial(dp)); c.name = 'cut'; g.add(c); }
  // trees along the hedges and in small woods
  const nT = o.trees ?? 700; if (nT) { const r = rng((o.seed || 5) * 7 + 1), tg = new THREE.IcosahedronGeometry(1, 1), inst = new THREE.InstancedMesh(tg, new THREE.MeshLambertMaterial({ flatShading: true }), nT), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), cell = o.cell || 1.5, zt = Math.max(o.treeBack ?? -26, zb + .5); let n = 0;
    for (let t = 0; t < nT * 40 && n < nT; t++) {
      const v = r(), z = zf - 0.1 - (v ** 1.5) * (zf - zt), x = (x0 + (x1 - x0) * r()) * spread(z), wood = fbm(x * 0.33 + 11, z * 0.33 + 5) > 0.60, h = H(x, z); if (!wood && cellAt(x, z, cell).gap > 0.085) continue; if (!wood && r() > 0.5) continue; if (o.rocky && h - base > 2.4) continue;
      if (lawns.some((l) => Math.abs(x - l.x) < l.w / 2 + 0.1 && Math.abs(z - l.z) < l.l / 2 + 0.1) || lakes.some((l) => Math.hypot((x - l.x) / l.rx, (z - l.z) / l.rz) < 1.12) || [...roads, ...rivers].some((q) => q.pts.slice(1).some((p, i) => segd(x, z, q.pts[i], p) < q.w + 0.12)) || (o.clear || []).some((c) => Math.hypot(x - c[0], z - c[1]) < c[2])) continue;
      const s = (0.052 + r() * 0.055) * (o.treeSize || 1) * (1 + Math.max(0, -z - 4) * 0.012); m4.compose(new THREE.Vector3(x, h + s * 0.85, z), q4, new THREE.Vector3(s, s * (1.15 + r() * 0.45), s)); inst.setMatrixAt(n, m4); const far = Math.exp(-Math.max(0, zf - z) * 0.012); inst.setColorAt(n++, new THREE.Color().setHSL(0.27 + r() * 0.07, 0.42, (0.22 + r() * 0.11)).lerp(new THREE.Color('#9FBFC4'), (1 - far) * 0.8));
    } inst.count = n; inst.castShadow = true; inst.receiveShadow = true; g.add(inst); }
  const stand = (obj, x, z, ry = 0) => { obj.position.set(x, H(x, z) - 0.004, z); obj.rotation.y = ry; g.add(shadowed(obj)); return obj; };
  if (ap) {
    const y = H(ap.x, (ap.z0 + ap.z1) / 2), s = ap.side ?? 1, rw = shadowed(runway(ap.x, ap.z0, ap.z1, ap.w || 0.46, ap.nums), false); rw.position.y = y + 0.004; g.add(rw);
    const pave = (w, l, x, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.01, l), lamb('#A3ABAE')); m.position.set(x, y + 0.008, z); m.receiveShadow = true; g.add(m); }, tx = ap.x + s * 0.62, zc = (ap.z0 + ap.z1) / 2;
    pave(0.13, ap.z0 - ap.z1 - 0.1, tx, zc); for (const z of [ap.z0 - 0.16, zc, ap.z1 + 0.16]) pave(0.62, 0.13, ap.x + s * 0.34, z); pave(0.66, 1.7, ap.x + s * 1.02, zc + 0.35);
    if (ap.build !== false) { const kx = await glb('ap/kxyz.glb'); [['#E8EDEF', '#C8512F', 0.62], ['#F2EFE6', '#5E7E93', -0.02], ['#E8EDEF', '#C8512F', -0.66]].forEach(([a, b, dz]) => stand(hangar(0.46, 0.5, 0.26, a, b), ap.x + s * 1.62, zc + 0.35 + dz, -s * Math.PI / 2)); const tw = part(kx, 'Bldg_tower', 0.0245); stand(tw, ap.x + s * 1.5, zc - 0.95); }
  }
  // landmarks standing at known distances (statute miles north of the airport) or at a given place
  const lm = o.landmarks || []; if (lm.length) { const [ty, ww] = await Promise.all([glb('ty/landmarks.glb'), glb('wx/wx-world.glb')]); for (const m of lm) {
    const [x, z] = m.at, k = m.k || 1; let ob;
    if (m.id === 'tower') ob = part(ty, ty.children.length ? ['Tower_Leg_0', 'Tower_Leg_1', 'Tower_Leg_2', 'Tower_Leg_3', 'Tower_Riser', 'Tower_Tank', 'Tower_TankBand', 'Tower_Cap', ...['10', '20'].flatMap((a) => [0, 1, 2, 3].map((b) => `Tower_Brace_${a}_${b}`))] : [], 0.021 * k);
    else if (m.id === 'silo') { ob = new THREE.Group(); const a = part(ty, ['Farm_Silo', 'Farm_SiloCap'], 0.034 * k), b = part(ty, ['Farm_Barn', 'Farm_BarnDoor', 'Farm_BarnGableN', 'Farm_BarnGableS', 'Farm_BarnRoof'], 0.034 * k); a.position.x = -0.34 * k; b.position.x = 0.12 * k; ob.add(a, b); }
    else if (m.id === 'turbines') { ob = new THREE.Group(); (m.n === 1 ? [0] : [-0.62, 0, 0.62]).forEach((dx, i) => { const t = part(ww, `X_WX_Turbine_${i}`, 0.0086 * k); t.position.set(dx * k, 0, (i % 2) * 0.3 * k); ob.add(t); }); }
    else if (m.id === 'plant') { ob = new THREE.Group(); const body = new THREE.Mesh(new THREE.BoxGeometry(0.9 * k, 0.3 * k, 0.42 * k), lamb('#C9D0D3')); body.position.y = 0.15 * k; ob.add(body); for (const dx of [-0.26, 0.22]) for (let i = 0; i < 6; i++) { const r = (0.075 - i * 0.004) * k, c = new THREE.Mesh(new THREE.CylinderGeometry(r - 0.004 * k, r, 0.215 * k, 20), lamb(i % 2 ? '#F4F4F0' : '#D4472F')); c.position.set(dx * k, 0.3 * k + (i + 0.5) * 0.215 * k - 0.05 * k, 0); ob.add(c); } }
    else if (m.id === 'elevator') ob = part(ww, 'X_WX_GrainElevator', 0.017 * k);
    else if (m.id === 'mast') ob = part(ww, [0, 1, 2, 3, 4, 5, 6].map((i) => `X_WX_Mast_${i}`), 0.0085 * k);
    else if (m.id === 'house') { ob = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.34 * k, 0.2 * k, 0.24 * k), lamb('#F6F1E6')), r = new THREE.Mesh(new THREE.CylinderGeometry(0.0001, 0.21 * k, 0.14 * k, 4, 1).rotateY(Math.PI / 4).scale(1.28, 1, 0.94), lamb('#C8512F', { flatShading: true })); b.position.y = 0.1 * k; r.position.y = 0.27 * k; ob.add(b, r); }
    else throw new Error('no landmark ' + m.id);
    stand(ob, x, z, m.ry || 0); } }
  g.userData = { H, mat, geo }; return g;
}
