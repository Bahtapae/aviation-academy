// Section 8, Airspace, 3D: the land of the region as a cut block on a plinth in the homepage's dark studio.
// The block's top is the real terrain of region.json (geo.js heights, stretched VEX times like the airspace), coloured
// in the shader from height, slope and the dry west, with fields in the valleys; the lake, rivers, roads, towns and
// runways are painted into one texture laid over it. Its four sides are cut earth down to sea level.
import * as THREE from 'three';
import { REGION, BOUNDS, heightGrid, ftToUnits } from './geo.js';
import { studioEnv } from '../home/stage.js';

const [X0, Y0, X1, Y1] = BOUNDS, WNM = X1 - X0, HNM = Y1 - Y0;
const U = (ft) => ftToUnits(ft);
const srgb = (hex) => { const o = {}; new THREE.Color(hex).getRGB(o, THREE.SRGBColorSpace); return new THREE.Vector3(o.r, o.g, o.b); };
export const BASE_Y = 0;                       // the bottom of the block: sea level
export const PLINTH_H = 3.2;

// ---------------------------------------------------------------- the studio (as in the homepage dioramas, ten times larger)
export function studio(renderer, scene, { shadow = 4096 } = {}) {
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(studioEnv(), 0.02).texture; pm.dispose();
  scene.environmentIntensity = 0.5;
  const M = { top: '#08131c', hor: '#16293a', glow: '#2f5470' };
  scene.fog = new THREE.Fog(new THREE.Color(M.hor), 250, 820);
  const bgU = { top: { value: srgb(M.top) }, hor: { value: srgb(M.hor) }, glow: { value: srgb(M.glow) }, glowDir: { value: new THREE.Vector3(0, 0.1, -1).normalize() } };
  const backdrop = new THREE.Mesh(new THREE.SphereGeometry(2400, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: bgU,
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 top, hor, glow, glowDir; varying vec3 vD;
      void main(){ vec3 d = normalize(vD); float y = max(d.y, 0.0); vec3 c = mix(hor, top, smoothstep(0.0, 0.62, y));
        float g = pow(max(dot(d, glowDir), 0.0), 4.0); c = mix(c, glow, clamp(g, 0.0, 1.0) * smoothstep(0.0, 0.09, y) * (1.0 - smoothstep(0.15, 0.65, y)));
        gl_FragColor = vec4(c, 1.0); }` }));
  backdrop.renderOrder = -10; backdrop.frustumCulled = false; scene.add(backdrop);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(1400, 96), new THREE.MeshLambertMaterial({ color: '#0a141c' }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = BASE_Y - PLINTH_H - 0.02; floor.receiveShadow = true; scene.add(floor);
  const cx = (X0 + X1) / 2, cz = -(Y0 + Y1) / 2;
  const key = new THREE.DirectionalLight('#fff3e2', 3.0); key.position.set(cx - 70, 95, cz + 55); key.target.position.set(cx, 0, cz);
  key.castShadow = true; key.shadow.mapSize.set(shadow, shadow);
  Object.assign(key.shadow.camera, { left: -78, right: 78, top: 78, bottom: -78, near: 10, far: 330 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.06; key.shadow.radius = 3;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight('#9cc4ff', 1.6); rim.position.set(cx + 90, 60, cz - 120); scene.add(rim);
  const hemi = new THREE.HemisphereLight('#b7d3ee', '#2a2418', 0.6); scene.add(hemi);
  return { key, rim, hemi, backdrop, floor };
}

// ---------------------------------------------------------------- the terrain mesh, and its exact height anywhere
export function buildTerrain(step = 0.3) {
  const G = heightGrid(0.25);
  const nx = Math.round(WNM / step) + 1, ny = Math.round(HNM / step) + 1, sx = WNM / (nx - 1), sy = HNM / (ny - 1);
  const hFt = new Float32Array(nx * ny), pos = new Float32Array(nx * ny * 3);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, x = X0 + i * sx, y = Y0 + j * sy, h = G.sample(x, y); hFt[k] = h; pos[k * 3] = x; pos[k * 3 + 1] = U(h); pos[k * 3 + 2] = -y; }
  const idx = new Uint32Array((nx - 1) * (ny - 1) * 6); let n = 0;
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx[n++] = a; idx[n++] = b; idx[n++] = c; idx[n++] = b; idx[n++] = d; idx[n++] = c; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeVertexNormals();
  // the height of the mesh itself (the same two triangles per cell), so lines laid on the ground sit exactly on it
  const ft = (x, y) => {
    const fx = Math.min(Math.max((x - X0) / sx, 0), nx - 1.0001), fy = Math.min(Math.max((y - Y0) / sy, 0), ny - 1.0001), i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, a = j * nx + i;
    const ha = hFt[a], hb = hFt[a + 1], hc = hFt[a + nx], hd = hFt[a + nx + 1];
    return u + v <= 1 ? ha + (hb - ha) * u + (hc - ha) * v : hd + (hc - hd) * (1 - u) + (hb - hd) * (1 - v);
  };
  return { geo, ft, nx, ny, sx, sy, hFt, min: G.min, max: G.max };
}

// ---------------------------------------------------------------- the land's colours (shader) and the painted features
const LAND_GLSL = `
uniform sampler2D uFeat; uniform sampler2D uGround; uniform float uGroundMix, uU; uniform vec4 uB;
varying vec3 vWp2; varying vec3 vWn2;
float lh(vec2 p){ p = fract(p * vec2(127.13, 311.71)); p += dot(p, p + 34.53); return fract(p.x * p.y); }
float ln(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(lh(i), lh(i + vec2(1.0, 0.0)), f.x), mix(lh(i + vec2(0.0, 1.0)), lh(i + vec2(1.0, 1.0)), f.x), f.y); }
vec3 s2l(vec3 c){ return pow(c, vec3(2.2)); }
vec3 landColor(){
  vec2 p = vec2(vWp2.x, -vWp2.z); float ft = vWp2.y / uU; float slope = 1.0 - clamp(normalize(vWn2).y, 0.0, 1.0);
  float nz = ln(p * 0.32) * 0.6 + ln(p * 1.4 + 7.0) * 0.4, nf = ln(p * 4.0 + 3.0);
  vec3 green = s2l(vec3(0.40, 0.50, 0.29)), green2 = s2l(vec3(0.50, 0.55, 0.32)), dry = s2l(vec3(0.64, 0.60, 0.47)), dry2 = s2l(vec3(0.56, 0.53, 0.42));
  vec3 tan = s2l(vec3(0.60, 0.53, 0.39)), rock = s2l(vec3(0.47, 0.43, 0.39)), rockHi = s2l(vec3(0.68, 0.65, 0.61)), forest = s2l(vec3(0.27, 0.36, 0.22));
  float west = smoothstep(-11.0, -21.0, p.x + (nz - 0.5) * 5.0);
  vec3 c = mix(green, green2, nz);
  c = mix(c, mix(dry, dry2, nf), west * 0.9);
  float up = smoothstep(2100.0, 3400.0, ft + (nz - 0.5) * 600.0);
  c = mix(c, mix(forest, tan, west * 0.8 + nf * 0.3), up * (1.0 - smoothstep(3800.0, 4600.0, ft)));
  float rk = max(smoothstep(3800.0, 5200.0, ft + (nz - 0.5) * 700.0), smoothstep(0.42, 0.7, slope + (nf - 0.5) * 0.15));
  c = mix(c, mix(rock, rockHi, smoothstep(4800.0, 5800.0, ft)), rk);
  // fields on the valley floors: a soft patchwork turned a little from north, faded out before it gets too fine to draw
  float fm = (1.0 - smoothstep(2000.0, 2500.0, ft)) * (1.0 - smoothstep(0.05, 0.14, slope)) * (1.0 - west * 0.8) * smoothstep(0.25, 0.6, ln(p * 0.45 + 11.0));
  vec2 q = mat2(0.913, 0.408, -0.408, 0.913) * p; vec2 cs = vec2(0.46, 0.3); vec2 id = floor(q / cs), f = fract(q / cs);
  float w = fwidth(q.x / cs.x), fade = 1.0 - smoothstep(0.06, 0.2, w);
  float hsh = lh(id + 3.1);
  vec3 fc = hsh < 0.35 ? s2l(vec3(0.45, 0.55, 0.31)) : hsh < 0.6 ? s2l(vec3(0.57, 0.58, 0.36)) : hsh < 0.8 ? s2l(vec3(0.52, 0.48, 0.35)) : s2l(vec3(0.41, 0.50, 0.29));
  float e = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)), hedge = 1.0 - smoothstep(0.0, 0.035 + w * 0.5, e);
  c = mix(c, mix(fc, fc * 0.7, hedge * 0.6), fm * fade * 0.42 * step(0.25, lh(id + 9.7)));
  // fine grain for close views: scrub, rock and soil, faded out when it would only shimmer
  float gw = fwidth(p.x * 9.0), grain = (ln(p * 9.0 + 1.3) - 0.5) * 0.6 + (ln(p * 23.0 + 5.1) - 0.5) * 0.4;
  c *= 1.0 + grain * 0.16 * (1.0 - smoothstep(0.3, 0.9, gw));
  vec2 uv = vec2((p.x - uB.x) / (uB.z - uB.x), (p.y - uB.y) / (uB.w - uB.y));
  vec4 ft4 = texture2D(uFeat, uv); c = mix(c, ft4.rgb, ft4.a);
  vec4 g4 = texture2D(uGround, uv); c = mix(c, g4.rgb * 0.5, uGroundMix * g4.a);   // chart paper is far brighter than land: bring it down to the land's light
  return c;
}`;
export function landMaterial(featTex) {
  const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); blank.needsUpdate = true;
  const TU = { uFeat: { value: featTex }, uGround: { value: blank }, uGroundMix: { value: 0 }, uU: { value: U(1) }, uB: { value: new THREE.Vector4(X0, Y0, X1, Y1) } };
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.93, metalness: 0, envMapIntensity: 0.28 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, TU);
    sh.vertexShader = 'varying vec3 vWp2; varying vec3 vWn2;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp2 = (modelMatrix * vec4(position, 1.0)).xyz; vWn2 = normalize(mat3(modelMatrix) * normal);');
    sh.fragmentShader = LAND_GLSL + '\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = landColor();');
  };
  m.customProgramCacheKey = () => 'as-land-2';
  m.userData.TU = TU; m.userData.blank = blank;
  return m;
}

// small deterministic random numbers, so every device paints the same towns
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// The lake, rivers, roads, towns and airports, painted on a transparent canvas that covers the block's top
export function paintFeatures(W = 4096) {
  const H = Math.round(W * HNM / WNM), S = W / WNM;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const P = (x, y) => [(x - X0) * S, (Y1 - y) * S];
  const path = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => { const [a, b] = P(x, y); i ? g.lineTo(a, b) : g.moveTo(a, b); }); };
  const smoothPath = (pts) => { g.beginPath(); const q = pts.map(([x, y]) => P(x, y)); g.moveTo(...q[0]);
    for (let i = 1; i < q.length - 1; i++) { const mx = (q[i][0] + q[i + 1][0]) / 2, my = (q[i][1] + q[i + 1][1]) / 2; g.quadraticCurveTo(q[i][0], q[i][1], mx, my); } g.lineTo(...q[q.length - 1]); };
  g.lineCap = 'round'; g.lineJoin = 'round';
  const L = REGION.land;
  // towns: an irregular built-up shape, streets, and blocks of buildings
  for (const t of L.cities) {
    const R = rng(t.seed * 977 + 3), n = 40, pts = [], ph = [R() * 6, R() * 6, R() * 6];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, r = t.r * (0.78 + 0.16 * Math.sin(a * 2 + ph[0]) + 0.1 * Math.sin(a * 3 + ph[1]) + 0.06 * Math.sin(a * 5 + ph[2])); pts.push([t.x + Math.cos(a) * r, t.y + Math.sin(a) * r * 0.85]); }
    g.save(); path(pts); g.closePath(); g.fillStyle = 'rgba(150,142,128,0.80)'; g.fill(); g.clip();
    const step = t.big ? 0.22 : 0.16, rot = (R() - 0.5) * 0.5, [cx, cy] = P(t.x, t.y); g.translate(cx, cy); g.rotate(rot);
    const span = t.r * S * 1.3;
    for (let u = -span; u < span; u += step * S) for (let v = -span; v < span; v += step * S) {
      if (R() < 0.12) continue; const k = 0.55 + R() * 0.3; g.fillStyle = `rgba(${R() < 0.5 ? '206,198,184' : '120,114,106'},${0.55 + R() * 0.35})`; g.fillRect(u + step * S * 0.12, v + step * S * 0.12, step * S * k, step * S * k);
    }
    g.strokeStyle = 'rgba(70,68,64,0.55)'; g.lineWidth = Math.max(1, 0.018 * S);
    for (let u = -span; u < span; u += step * S * 3) { g.beginPath(); g.moveTo(u, -span); g.lineTo(u, span); g.stroke(); g.beginPath(); g.moveTo(-span, u); g.lineTo(span, u); g.stroke(); }
    g.restore();
  }
  // the lake and the rivers
  { const k = L.lake, [cx, cy] = P(k.x, k.y); g.save(); g.beginPath(); g.ellipse(cx, cy, k.rx * S, k.ry * S, 0, 0, Math.PI * 2);
    g.fillStyle = '#4a7593'; g.fill(); g.lineWidth = 0.08 * S; g.strokeStyle = 'rgba(190,178,140,0.85)'; g.stroke(); g.restore(); }
  L.rivers.forEach((r) => { smoothPath(r.pts); g.strokeStyle = 'rgba(62,104,140,0.95)'; g.lineWidth = Math.max(2, (r.name === 'Bend River' ? 0.11 : 0.07) * S); g.stroke(); });
  // roads: the interstate (two lanes, a light median) and highways
  for (const r of L.roads) {
    smoothPath(r.pts);
    if (r.kind === 'interstate') { g.strokeStyle = 'rgba(58,58,56,0.92)'; g.lineWidth = Math.max(2, 0.085 * S); g.stroke(); g.strokeStyle = 'rgba(170,166,154,0.9)'; g.lineWidth = Math.max(1, 0.02 * S); g.stroke(); }
    else { g.strokeStyle = 'rgba(92,88,80,0.9)'; g.lineWidth = Math.max(1.5, 0.05 * S); g.stroke(); }
  }
  // airports: a mown field, then the runways (drawn about three times their true width so they can be seen)
  for (const a of REGION.airports) {
    const big = a.longest >= 80, [cx, cy] = P(a.x, a.y);
    g.beginPath(); g.arc(cx, cy, (big ? 1.5 : 0.5) * S, 0, Math.PI * 2); g.fillStyle = a.runways[0].surface === 'turf' ? 'rgba(150,170,110,0.5)' : 'rgba(168,182,130,0.72)'; g.fill();
    for (const r of a.runways) {
      const lenNm = r.len / 6076.12, b = (r.hdg || 0) * Math.PI / 180, ux = Math.sin(b), uy = Math.cos(b), x = a.x + (r.cx || 0), y = a.y + (r.cy || 0);
      const [p0x, p0y] = P(x - ux * lenNm / 2, y - uy * lenNm / 2), [p1x, p1y] = P(x + ux * lenNm / 2, y + uy * lenNm / 2);
      g.beginPath(); g.moveTo(p0x, p0y); g.lineTo(p1x, p1y); g.lineCap = 'butt';
      g.strokeStyle = r.surface === 'turf' ? 'rgba(96,120,70,0.95)' : 'rgba(44,46,50,0.98)'; g.lineWidth = Math.max(2, (big ? 0.075 : 0.05) * S); g.stroke();
      if (r.surface !== 'turf') { g.setLineDash([0.03 * S, 0.03 * S]); g.strokeStyle = 'rgba(230,230,222,0.8)'; g.lineWidth = Math.max(0.6, 0.006 * S); g.stroke(); g.setLineDash([]); }
      g.lineCap = 'round';
    }
    if (big) for (const [dx, dy, w, h] of [[-0.9, 0.95, 1.6, 0.35], [0.7, -0.15, 0.5, 0.28]]) { const [px, py] = P(a.x + dx, a.y + dy); g.fillStyle = 'rgba(110,112,114,0.9)'; g.fillRect(px, py, w * S, h * S); }
    else { const [px, py] = P(a.x - 0.18, a.y + 0.06); g.fillStyle = 'rgba(120,122,124,0.85)'; g.fillRect(px, py, 0.12 * S, 0.2 * S); }
  }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter;
  return tex;
}

// ---------------------------------------------------------------- the block: cut earth on four sides, the lake, the plinth
export function buildBlock(T) {
  const g = new THREE.Group();
  // earth strata on the cut faces
  const cv = document.createElement('canvas'); cv.width = 16; cv.height = 256; const c2 = cv.getContext('2d'); const R = rng(77);
  const grd = c2.createLinearGradient(0, 0, 0, 256); grd.addColorStop(0, '#5a4a38'); grd.addColorStop(0.08, '#4a3c2e'); grd.addColorStop(1, '#2a221b'); c2.fillStyle = grd; c2.fillRect(0, 0, 16, 256);
  for (let y = 10; y < 256; y += 6 + R() * 14) { c2.fillStyle = `rgba(${R() < 0.5 ? '255,235,200' : '0,0,0'},${0.04 + R() * 0.07})`; c2.fillRect(0, y, 16, 2 + R() * 5); }
  const strata = new THREE.CanvasTexture(cv); strata.colorSpace = THREE.SRGBColorSpace; strata.wrapS = THREE.RepeatWrapping;
  const sideMat = new THREE.MeshStandardMaterial({ map: strata, roughness: 0.95, envMapIntensity: 0.2 });
  const topY = U(T.max) + 0.2;
  const side = (pts, out) => {          // pts: [x, y] along an edge; out: outward normal [nx, nz]
    const pos = [], uv = [], nor = [], idx = [];
    pts.forEach(([x, y], i) => { const h = U(T.ft(x, y)); pos.push(x, h, -y, x, BASE_Y, -y); const u = i / (pts.length - 1) * 30; uv.push(u, 1, u, 1 - (h - BASE_Y) / topY); nor.push(out[0], 0, out[1], out[0], 0, out[1]); });
    for (let i = 0; i < pts.length - 1; i++) { const a = i * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, b, c, c, b, d); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setIndex(idx);
    const m = new THREE.Mesh(geo, sideMat); m.receiveShadow = true; m.castShadow = true; return m;
  };
  const edge = (ax, ay, bx, by, n) => Array.from({ length: n + 1 }, (_, i) => [ax + (bx - ax) * i / n, ay + (by - ay) * i / n]);
  // each face wound so it faces outward
  const sS = side(edge(X0, Y0, X1, Y0, 360), [0, 1]), sN = side(edge(X1, Y1, X0, Y1, 360), [0, -1]), sW = side(edge(X0, Y1, X0, Y0, 240), [-1, 0]), sE = side(edge(X1, Y0, X1, Y1, 240), [1, 0]);
  for (const m of [sS, sN, sW, sE]) { m.material = sideMat; g.add(m); }
  // make sure each face is wound outward (flip the index if its first triangle faces in)
  for (const m of [sS, sN, sW, sE]) {
    const p = m.geometry.attributes.position, ix = m.geometry.index.array, n = m.geometry.attributes.normal;
    const a = new THREE.Vector3().fromBufferAttribute(p, ix[0]), b = new THREE.Vector3().fromBufferAttribute(p, ix[1]), c = new THREE.Vector3().fromBufferAttribute(p, ix[2]);
    const fn = b.clone().sub(a).cross(c.clone().sub(a)), want = new THREE.Vector3().fromBufferAttribute(n, 0);
    if (fn.dot(want) < 0) { for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } m.geometry.index.needsUpdate = true; }
  }
  // the lake: a still, glossy surface
  const k = REGION.land.lake, lake = new THREE.Mesh(new THREE.CircleGeometry(1, 96), new THREE.MeshStandardMaterial({ color: '#3f6b88', roughness: 0.18, metalness: 0.05, envMapIntensity: 0.8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  lake.rotation.x = -Math.PI / 2; lake.scale.set(k.rx * 0.985, k.ry * 0.985, 1); lake.position.set(k.x, U(k.elev) + 0.006, -k.y); lake.receiveShadow = true; g.add(lake);
  // the plinth: a dark drum, square here, with the thin magenta light round its top edge (as on the homepage)
  const PW = WNM + 3, PD = HNM + 3, cx = (X0 + X1) / 2, cz = -(Y0 + Y1) / 2;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(PW, PLINTH_H, PD), new THREE.MeshStandardMaterial({ color: '#0d1822', roughness: 0.3, metalness: 0.45, envMapIntensity: 0.6 }));
  plinth.position.set(cx, BASE_Y - PLINTH_H / 2 - 0.004, cz); plinth.receiveShadow = true; g.add(plinth);
  const ringM = new THREE.MeshStandardMaterial({ color: '#2a0b1c', emissive: '#e0469a', emissiveIntensity: 1.4 });
  for (const [x, z, w, d] of [[cx, cz + PD / 2, PW + 0.12, 0.12], [cx, cz - PD / 2, PW + 0.12, 0.12], [cx + PW / 2, cz, 0.12, PD + 0.12], [cx - PW / 2, cz, 0.12, PD + 0.12]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), ringM); b.position.set(x, BASE_Y - 0.2, z); g.add(b); }
  return { group: g, lake, plinth };
}
