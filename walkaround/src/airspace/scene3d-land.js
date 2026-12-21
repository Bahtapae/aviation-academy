// Section 8, Airspace, 3D: the land of the region as a cut block on a plinth, against the section's deep blue (Section 9
// flies low over the same land, so it asks for a daylight sky).
// The block's top is the real terrain of region.json (geo.js heights, stretched VEX times like the airspace), coloured
// in the shader from height, slope and the dry west: a patchwork of fields on the valley floors, center pivots in the
// dry west, forests on the hill flanks and along the rivers, bare rock on the steep slopes and the high ridge (no snow).
// Valleys are a little darker than crests (a baked occlusion term), so the relief reads from far away. The towns'
// streets, the lake shore, the river banks and the mown airfields are painted into one texture laid over it; the
// buildings, trees, runways, roads and rivers themselves are geometry (scene3d-dress.js). Its four sides are cut earth.
import * as THREE from 'three';
import { REGION, BOUNDS, heightGrid, elevFt, ftToUnits, fbm, isWater } from './geo.js';
import { studioEnv } from './env.js';

const [X0, Y0, X1, Y1] = BOUNDS, WNM = X1 - X0, HNM = Y1 - Y0;
const U = (ft) => ftToUnits(ft);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const srgb = (hex) => { const o = {}; new THREE.Color(hex).getRGB(o, THREE.SRGBColorSpace); return new THREE.Vector3(o.r, o.g, o.b); };
export const BASE_Y = 0;                       // the bottom of the block: sea level
export const PLINTH_H = 3.2;

// ---------------------------------------------------------------- the light and what is behind the land
// Two moods: day (the studio's warm key light, low enough for the ridge to throw a shadow) and night (moonlight,
// a darker room; the airport and town lights are in scene3d-dress.js). mood(t) blends them, t = 0 day .. 1 night.
const MOODS = {
  day:   { top: '#0E3F7C', hor: '#3179BF', glow: '#6FB2E6', key: '#fff1dc', keyI: 3.1, rim: '#9cc4ff', rimI: 1.4, sky: '#b7d3ee', gnd: '#2a2418', hemiI: 0.62, env: 0.5, floor: '#15508F' },
  night: { top: '#02060b', hor: '#081320', glow: '#16304e', key: '#9db4e6', keyI: 0.5, rim: '#5f84c8', rimI: 0.55, sky: '#3b5a8e', gnd: '#07090d', hemiI: 0.3, env: 0.16, floor: '#05090e' },
};
const DAYLIGHT = { ...MOODS.day, top: '#2A7FCE', hor: '#CFE6F6', glow: '#EAF5FC', sky: '#cfe4f7', hemiI: 0.8, floor: '#A9C9DE' };
export function studio(renderer, scene, { shadow = 4096, sky = 'deep' } = {}) {
  const BASE = sky === 'day' ? DAYLIGHT : MOODS.day;
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(studioEnv(), 0.02).texture; pm.dispose();
  scene.environmentIntensity = BASE.env;
  scene.fog = new THREE.Fog(new THREE.Color(BASE.hor), 250, 820);
  const bgU = { top: { value: srgb(BASE.top) }, hor: { value: srgb(BASE.hor) }, glow: { value: srgb(BASE.glow) }, glowDir: { value: new THREE.Vector3(0, 0.1, -1).normalize() } };
  const backdrop = new THREE.Mesh(new THREE.SphereGeometry(2400, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: bgU,
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 top, hor, glow, glowDir; varying vec3 vD;
      void main(){ vec3 d = normalize(vD); float y = max(d.y, 0.0); vec3 c = mix(hor, top, smoothstep(0.0, 0.62, y));
        float g = pow(max(dot(d, glowDir), 0.0), 4.0); c = mix(c, glow, clamp(g, 0.0, 1.0) * smoothstep(0.0, 0.09, y) * (1.0 - smoothstep(0.15, 0.65, y)));
        gl_FragColor = vec4(c, 1.0); }` }));
  backdrop.renderOrder = -10; backdrop.frustumCulled = false; scene.add(backdrop);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(1400, 96), new THREE.MeshLambertMaterial({ color: BASE.floor }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = BASE_Y - PLINTH_H - 0.02; scene.add(floor);
  const cx = (X0 + X1) / 2, cz = -(Y0 + Y1) / 2;
  // the key light from the west-south-west, about 33 degrees up: the ridge and the hills throw soft shadows east
  const key = new THREE.DirectionalLight(BASE.key, BASE.keyI); key.position.set(cx - 80, 66, cz + 62); key.target.position.set(cx, 0, cz);
  key.castShadow = true; key.shadow.mapSize.set(shadow, shadow);
  Object.assign(key.shadow.camera, { left: -80, right: 80, top: 80, bottom: -80, near: 10, far: 330 }); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.05; key.shadow.radius = 3;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(BASE.rim, BASE.rimI); rim.position.set(cx + 90, 60, cz - 120); scene.add(rim);
  const hemi = new THREE.HemisphereLight(BASE.sky, BASE.gnd, BASE.hemiI); scene.add(hemi);
  const sunDir = key.position.clone().sub(key.target.position).normalize();
  const cA = new THREE.Color(), cB = new THREE.Color(), lerpC = (target, a, b, t) => target.copy(cA.set(a)).lerp(cB.set(b), t);
  const vA = new THREE.Vector3();
  function mood(t) {
    const D = BASE, N = MOODS.night, l = (a, b) => a + (b - a) * t;
    lerpC(key.color, D.key, N.key, t); key.intensity = l(D.keyI, N.keyI);
    lerpC(rim.color, D.rim, N.rim, t); rim.intensity = l(D.rimI, N.rimI);
    lerpC(hemi.color, D.sky, N.sky, t); lerpC(hemi.groundColor, D.gnd, N.gnd, t); hemi.intensity = l(D.hemiI, N.hemiI);
    scene.environmentIntensity = l(D.env, N.env);
    for (const k of ['top', 'hor', 'glow']) bgU[k].value.copy(srgb(D[k])).lerp(vA.copy(srgb(N[k])), t);
    lerpC(scene.fog.color, D.hor, N.hor, t); lerpC(floor.material.color, D.floor, N.floor, t);
  }
  // Section 9 (additive): out the windshield, a daytime sky and a light haze toward the horizon, so the land fades into
  // the sky instead of ending at the dark studio backdrop. off puts the studio look back exactly as it was.
  const DAY = { top: '#4d84bd', hor: '#c3d5e1', glow: '#f1e5cb', fog: '#b6c8d4', floor: '#a0a98c', near: 22, far: 105 };
  let daySaved = null;
  function daySky(on) {
    if (!!on === !!daySaved) return;
    if (on) {
      daySaved = { bg: ['top', 'hor', 'glow'].map((k) => bgU[k].value.clone()), fog: scene.fog.color.clone(), near: scene.fog.near, far: scene.fog.far, floor: floor.material.color.clone() };
      bgU.top.value.copy(srgb(DAY.top)); bgU.hor.value.copy(srgb(DAY.hor)); bgU.glow.value.copy(srgb(DAY.glow));
      scene.fog.color.set(DAY.fog); scene.fog.near = DAY.near; scene.fog.far = DAY.far; floor.material.color.set(DAY.floor);
    } else {
      ['top', 'hor', 'glow'].forEach((k, i) => bgU[k].value.copy(daySaved.bg[i]));
      scene.fog.color.copy(daySaved.fog); scene.fog.near = daySaved.near; scene.fog.far = daySaved.far; floor.material.color.copy(daySaved.floor);
      daySaved = null;
    }
  }
  return { key, rim, hemi, backdrop, floor, sunDir, mood, daySky, get dayOn() { return !!daySaved; } };
}

// ---------------------------------------------------------------- the terrain mesh, and its exact height anywhere
// step: mesh spacing (NM). fine: where the land is steep, take the height from elevFt itself rather than the 0.25 NM
// grid, so the mountains keep their spurs and gullies. Two more values per vertex go to the shader: aAO (a little
// darker in hollows and at the foot of slopes, brighter on crests) and aF (how much forest grows there, 0..1).
export function buildTerrain(step = 0.3, { fine = false } = {}) {
  const G = heightGrid(0.25);
  const nx = Math.round(WNM / step) + 1, ny = Math.round(HNM / step) + 1, sx = WNM / (nx - 1), sy = HNM / (ny - 1), N = nx * ny;
  // relief of the grid round each of its cells (highest minus lowest within half a mile)
  let relief = null;
  if (fine) {
    relief = new Float32Array(G.nx * G.ny);
    for (let j = 0; j < G.ny; j++) for (let i = 0; i < G.nx; i++) { let lo = 1e9, hi = -1e9;
      for (let b = Math.max(0, j - 2); b <= Math.min(G.ny - 1, j + 2); b++) for (let a = Math.max(0, i - 2); a <= Math.min(G.nx - 1, i + 2); a++) { const v = G.data[b * G.nx + a]; if (v < lo) lo = v; if (v > hi) hi = v; }
      relief[j * G.nx + i] = hi - lo; }
  }
  const hFt = new Float32Array(N), pos = new Float32Array(N * 3);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, x = X0 + i * sx, y = Y0 + j * sy; let h = G.sample(x, y);
    if (relief) { const r = relief[Math.round((y - G.y0) / G.step) * G.nx + Math.round((x - G.x0) / G.step)]; if (r > 220) h += (elevFt(x, y) - h) * smooth(220, 420, r); }
    hFt[k] = h; pos[k * 3] = x; pos[k * 3 + 1] = U(h); pos[k * 3 + 2] = -y;
  }
  const idx = new Uint32Array((nx - 1) * (ny - 1) * 6); let n = 0;
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx[n++] = a; idx[n++] = b; idx[n++] = c; idx[n++] = b; idx[n++] = d; idx[n++] = c; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeVertexNormals();
  // the height of the mesh itself (the same two triangles per cell), so lines laid on the ground sit exactly on it
  const tri = (arr) => (x, y) => {
    const fx = Math.min(Math.max((x - X0) / sx, 0), nx - 1.0001), fy = Math.min(Math.max((y - Y0) / sy, 0), ny - 1.0001), i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, a = j * nx + i;
    const ha = arr[a], hb = arr[a + 1], hc = arr[a + nx], hd = arr[a + nx + 1];
    return u + v <= 1 ? ha + (hb - ha) * u + (hc - ha) * v : hd + (hc - hd) * (1 - u) + (hb - hd) * (1 - v);
  };
  const ft = tri(hFt);

  // ---- occlusion: compare each height with the mean round it (summed-area table, two radii)
  const sat = new Float64Array((nx + 1) * (ny + 1));
  for (let j = 0; j < ny; j++) { let row = 0; for (let i = 0; i < nx; i++) { row += hFt[j * nx + i]; sat[(j + 1) * (nx + 1) + i + 1] = sat[j * (nx + 1) + i + 1] + row; } }
  const mean = (i, j, r) => { const i0 = Math.max(0, i - r), i1 = Math.min(nx - 1, i + r), j0 = Math.max(0, j - r), j1 = Math.min(ny - 1, j + r), W = nx + 1;
    return (sat[(j1 + 1) * W + i1 + 1] - sat[j0 * W + i1 + 1] - sat[(j1 + 1) * W + i0] + sat[j0 * W + i0]) / ((i1 - i0 + 1) * (j1 - j0 + 1)); };
  const r1 = Math.max(1, Math.round(0.45 / step)), r2 = Math.max(2, Math.round(1.8 / step));
  const ao = new Float32Array(N), fo = new Float32Array(N);
  // ---- forest: on the hill flanks (not the cliffs or the high ridge), woodlots in the valleys, trees along the rivers;
  // sparse juniper in the dry west; none in the towns, on the airfields or in the lake
  const L = REGION.land, lk = L.lake, rivers = L.rivers.map((r) => { const xs = r.pts.map((p) => p[0]), ys = r.pts.map((p) => p[1]); return { pts: r.pts, box: [Math.min(...xs) - 0.4, Math.min(...ys) - 0.4, Math.max(...xs) + 0.4, Math.max(...ys) + 0.4] }; });
  const segD = (pts, x, y) => { let best = 1e9; for (let s = 1; s < pts.length; s++) { const [ax, ay] = pts[s - 1], [bx, by] = pts[s], dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1); best = Math.min(best, Math.hypot(x - ax - dx * t, y - ay - dy * t)); } return best; };
  const keepOut = [...L.cities.map((c) => [c.x, c.y, c.r * 0.95]), ...REGION.airports.map((a) => [a.x, a.y, a.longest >= 80 ? 2.2 : a.longest >= 60 ? 1.4 : 0.9])];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, x = X0 + i * sx, y = Y0 + j * sy, h = hFt[k];
    const c1 = mean(i, j, r1) - h, c2 = mean(i, j, r2) - h;
    ao[k] = clamp(1 - 0.24 * smooth(0, 160, c1) - 0.3 * smooth(0, 700, c2) + 0.05 * smooth(0, 120, -c1) + 0.06 * smooth(0, 500, -c2), 0.5, 1.12);
    // slope as the shader sees it (world units, heights stretched)
    const hx = (U(hFt[j * nx + Math.min(nx - 1, i + 1)]) - U(hFt[j * nx + Math.max(0, i - 1)])) / (2 * sx), hy = (U(hFt[Math.min(ny - 1, j + 1) * nx + i]) - U(hFt[Math.max(0, j - 1) * nx + i])) / (2 * sy);
    const slope = 1 - 1 / Math.sqrt(1 + hx * hx + hy * hy);
    const patch = fbm(x / 1.5, y / 1.5, 31, 3), west = smooth(-12, -20, x + 2.2 * Math.sin(y * 0.33) + 1.2 * Math.sin(y * 0.91 + 1.3));
    let f = smooth(0.05, 0.14, slope) * (1 - smooth(0.5, 0.68, slope)) * (1 - smooth(4300, 5000, h)) * smooth(0.34, 0.5, patch);
    f = Math.max(f, smooth(0.73, 0.78, patch) * 0.8 * (1 - smooth(0.2, 0.4, slope)));
    let rv = 1e9; for (const r of rivers) if (x > r.box[0] && x < r.box[2] && y > r.box[1] && y < r.box[3]) rv = Math.min(rv, segD(r.pts, x, y)); if (rv < 0.32) f = Math.max(f, smooth(0.32, 0.12, rv) * smooth(0.3, 0.45, patch));
    f *= 1 - 0.55 * west;
    for (const [cx, cy, r] of keepOut) { const d = Math.hypot(x - cx, y - cy); if (d < r + 0.3) f *= smooth(r, r + 0.3, d); }
    if (Math.hypot((x - lk.x) / (lk.rx + 0.15), (y - lk.y) / (lk.ry + 0.15)) < 1) f = 0;
    fo[k] = f;
  }
  geo.setAttribute('aAO', new THREE.BufferAttribute(ao, 1)); geo.setAttribute('aF', new THREE.BufferAttribute(fo, 1));
  return { geo, ft, forest: tri(fo), nx, ny, sx, sy, hFt, min: G.min, max: G.max };
}

// ---------------------------------------------------------------- the land's colours (shader) and the painted features
const LAND_GLSL = `
uniform sampler2D uFeat; uniform sampler2D uGround; uniform float uGroundMix, uU; uniform vec4 uB;
varying vec3 vWp2; varying vec3 vWn2; varying float vAO; varying float vF;
float lh(vec2 p){ p = fract(p * vec2(127.13, 311.71)); p += dot(p, p + 34.53); return fract(p.x * p.y); }
float ln(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(lh(i), lh(i + vec2(1.0, 0.0)), f.x), mix(lh(i + vec2(0.0, 1.0)), lh(i + vec2(1.0, 1.0)), f.x), f.y); }
vec3 s2l(vec3 c){ return pow(c, vec3(2.2)); }
vec3 landColor(){
  vec2 p = vec2(vWp2.x, -vWp2.z); float ft = vWp2.y / uU; float slope = 1.0 - clamp(normalize(vWn2).y, 0.0, 1.0);
  float px = max(length(fwidth(p)), 1e-5);                                 // nautical miles per pixel here
  float nz = ln(p * 0.32) * 0.6 + ln(p * 1.4 + 7.0) * 0.4, nf = ln(p * 4.0 + 3.0);
  float west = smoothstep(-11.0, -21.0, p.x + (nz - 0.5) * 5.0);
  // meadow, and dry scrub west of the ridge
  vec3 c = mix(s2l(vec3(0.42, 0.55, 0.29)), s2l(vec3(0.52, 0.58, 0.32)), nz);
  c = mix(c, mix(s2l(vec3(0.69, 0.63, 0.47)), s2l(vec3(0.60, 0.55, 0.42)), nf), west * 0.9);
  // uplands: brush and grass
  float up = smoothstep(2100.0, 3400.0, ft + (nz - 0.5) * 600.0);
  c = mix(c, mix(s2l(vec3(0.46, 0.50, 0.31)), s2l(vec3(0.63, 0.56, 0.41)), clamp(west * 0.8 + nf * 0.3, 0.0, 1.0)), up);
  // fields on the valley floors: a patchwork turned a little from north, some cells split in strips, hedgerows between;
  // crop rows when close, a softer average when the cells get small on screen
  float fm = (1.0 - smoothstep(2000.0, 2450.0, ft + (nz - 0.5) * 300.0)) * (1.0 - smoothstep(0.03, 0.08, slope)) * (1.0 - west * 0.85);
  if (fm > 0.001) {
    vec2 q = mat2(0.913, 0.408, -0.408, 0.913) * p; vec2 cs = vec2(0.5, 0.34); vec2 g = q / cs; vec2 id = floor(g), f = fract(g);
    float csx = cs.x;
    if (lh(id + 3.1) > 0.55) { float k = step(0.5, f.x); id = id * 2.0 + vec2(k, 0.0) + 101.0; f.x = fract(f.x * 2.0); csx *= 0.5; }
    float h2 = lh(id + 7.7);
    vec3 fc = h2 < 0.2 ? vec3(0.42, 0.60, 0.29) : h2 < 0.38 ? vec3(0.62, 0.67, 0.34) : h2 < 0.52 ? vec3(0.80, 0.72, 0.44) : h2 < 0.64 ? vec3(0.55, 0.45, 0.32) : h2 < 0.8 ? vec3(0.34, 0.51, 0.26) : vec3(0.57, 0.59, 0.32);
    fc = s2l(fc) * (0.92 + 0.16 * lh(id + 1.3));
    float near = 1.0 - smoothstep(0.004, 0.012, px);
    if (near > 0.0) fc *= 1.0 - 0.12 * near * (0.5 + 0.5 * sin((h2 > 0.5 ? f.x * csx : f.y * cs.y) * 6.2832 * 70.0));
    fc = mix(fc, s2l(vec3(0.53, 0.58, 0.32)), smoothstep(0.025, 0.09, px) * 0.55);
    float e = min(min(f.x, 1.0 - f.x) * csx, min(f.y, 1.0 - f.y) * cs.y);
    float hedge = (1.0 - smoothstep(0.007, 0.007 + px * 1.3, e)) * (1.0 - smoothstep(0.015, 0.045, px));
    float isF = step(0.18, lh(id + 9.7));
    c = mix(c, mix(fc, s2l(vec3(0.22, 0.32, 0.17)), hedge * 0.8), fm * isF * 0.92);
  }
  // center pivots in the dry valleys of the west
  float pm = west * (1.0 - smoothstep(2150.0, 2500.0, ft)) * (1.0 - smoothstep(0.03, 0.08, slope));
  if (pm > 0.001) {
    vec2 pc = p / 0.9 + vec2(0.3, 0.1); vec2 cid = floor(pc); float cr = length(fract(pc) - 0.5) * 0.9;
    float on = step(0.62, lh(cid + 5.3)) * (1.0 - smoothstep(0.37 - px, 0.37 + px, cr));
    vec3 pcol = lh(cid + 1.7) < 0.6 ? s2l(vec3(0.47, 0.57, 0.30)) : s2l(vec3(0.70, 0.62, 0.42));
    c = mix(c, pcol, on * pm * 0.75);
  }
  // forest: crowns when close, an even canopy when far; juniper olive in the west
  float fo = smoothstep(0.36, 0.6, vF + (nf - 0.5) * 0.12);
  if (fo > 0.001) {
    vec3 fcol = mix(s2l(vec3(0.24, 0.36, 0.19)), s2l(vec3(0.40, 0.44, 0.26)), clamp(west * 0.8 + nz * 0.25, 0.0, 1.0));
    float cn = 1.0 - smoothstep(0.004, 0.016, px);
    if (cn > 0.0) fcol *= mix(1.0, 0.72 + 0.56 * (ln(p * 36.0) * 0.6 + ln(p * 85.0 + 3.0) * 0.4), cn);
    c = mix(c, fcol, fo * 0.85);
  }
  // bare rock on steep slopes and along the high ridge, banded a little like strata (no snow)
  float rk = max(smoothstep(3900.0, 5300.0, ft + (nz - 0.5) * 700.0), smoothstep(0.42, 0.68, slope + (nf - 0.5) * 0.16));
  if (rk > 0.001) {
    float strata = ln(vec2(ft * 0.011, (p.x + p.y) * 0.5)) * 0.7 + ln(p * 7.0) * 0.3;
    vec3 rock = mix(s2l(vec3(0.50, 0.44, 0.36)), s2l(vec3(0.67, 0.61, 0.52)), clamp(strata * 0.8 + smoothstep(4800.0, 5800.0, ft) * 0.35, 0.0, 1.0));
    c = mix(c, rock, rk);
  }
  c *= vAO;
  // fine grain for close views, faded out when it would only shimmer
  float gk = 1.0 - smoothstep(0.033, 0.1, px);
  if (gk > 0.0) c *= 1.0 + ((ln(p * 9.0 + 1.3) - 0.5) * 0.6 + (ln(p * 23.0 + 5.1) - 0.5) * 0.4) * 0.14 * gk;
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
    sh.vertexShader = 'attribute float aAO; attribute float aF; varying vec3 vWp2; varying vec3 vWn2; varying float vAO; varying float vF;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp2 = (modelMatrix * vec4(position, 1.0)).xyz; vWn2 = normalize(mat3(modelMatrix) * normal); vAO = aAO; vF = aF;');
    sh.fragmentShader = LAND_GLSL + '\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = landColor();');
  };
  m.customProgramCacheKey = () => 'as-land-3';
  m.userData.TU = TU; m.userData.blank = blank;
  return m;
}

// small deterministic random numbers, so every device builds the same towns and woods
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// a polyline rounded off (Chaikin), then cut into short steps: rivers and roads
export function smoothLine(pts, iters = 3, step = 0.06) {
  let p = pts.map((q) => q.slice());
  for (let k = 0; k < iters; k++) { const o = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const [ax, ay] = p[i], [bx, by] = p[i + 1]; o.push([ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25], [ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75]); } o.push(p[p.length - 1]); p = o; }
  const out = [p[0]];
  for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], [bx, by] = p[i], k = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / step)); for (let j = 1; j <= k; j++) out.push([ax + (bx - ax) * j / k, ay + (by - ay) * j / k]); }
  return out;
}
const inPoly = (pts, x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
// A town: an irregular built-up outline, and city blocks on a street grid turned a little from north. The painter lays
// the streets and lots; scene3d-dress.js stands the buildings on the same blocks. d: 0 at the centre .. 1 at the edge.
export function townLayout(t) {
  const R = rng(t.seed * 977 + 3), n = 40, pts = [], ph = [R() * 6, R() * 6, R() * 6];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, r = t.r * (0.78 + 0.16 * Math.sin(a * 2 + ph[0]) + 0.1 * Math.sin(a * 3 + ph[1]) + 0.06 * Math.sin(a * 5 + ph[2])); pts.push([t.x + Math.cos(a) * r, t.y + Math.sin(a) * r * 0.85]); }
  const step = t.big ? 0.22 : 0.16, rot = (R() - 0.5) * 0.5, cr = Math.cos(rot), sr = Math.sin(rot), span = t.r * 1.3, blocks = [];
  for (let u = -span; u < span; u += step) for (let v = -span; v < span; v += step) {
    const skip = R() < 0.12, k = R(), tone = R(); if (skip) continue;
    const cu = u + step / 2, cv = v + step / 2, x = t.x + cu * cr - cv * sr, y = t.y + cu * sr + cv * cr;
    if (!inPoly(pts, x, y) || isWater(x, y)) continue;
    blocks.push({ x, y, d: Math.hypot(x - t.x, (y - t.y) / 0.85) / t.r, k, tone });
  }
  return { pts, rot, step, blocks };
}
// The streets and lots of the towns, the lake shore, the river banks and the mown airfields, painted on a transparent
// canvas that covers the block's top
export function paintFeatures(W = 4096) {
  const H = Math.round(W * HNM / WNM), S = W / WNM;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const P = (x, y) => [(x - X0) * S, (Y1 - y) * S];
  const path = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => { const [a, b] = P(x, y); i ? g.lineTo(a, b) : g.moveTo(a, b); }); };
  g.lineCap = 'round'; g.lineJoin = 'round';
  const L = REGION.land;
  // river banks: a darker, damper green either side of the water (the water itself is geometry)
  for (const r of L.rivers) { path(smoothLine(r.pts, 3, 0.2)); g.strokeStyle = 'rgba(58,84,46,0.55)'; g.lineWidth = Math.max(3, (r.name === 'Bend River' ? 0.3 : 0.22) * S); g.stroke(); }
  // towns: the built-up ground, then the lots; the streets are what shows between them
  for (const t of L.cities) {
    const T = townLayout(t);
    path(T.pts); g.closePath(); g.fillStyle = 'rgba(96,96,92,0.88)'; g.fill();
    const s = T.step * S * 0.84, cr = Math.cos(-T.rot), sr = Math.sin(-T.rot);
    for (const b of T.blocks) {
      const [px, py] = P(b.x, b.y); g.save(); g.translate(px, py); g.transform(cr, sr, -sr, cr, 0, 0);
      const core = t.big ? 1 - smooth(0.12, 0.4, b.d) : 1 - smooth(0.1, 0.5, b.d);
      g.fillStyle = core > 0.5 ? `rgba(${150 + b.tone * 30 | 0},${146 + b.tone * 28 | 0},${138 + b.tone * 24 | 0},0.95)` : `rgba(${108 + b.tone * 30 | 0},${124 + b.tone * 26 | 0},${92 + b.tone * 14 | 0},0.92)`;
      g.fillRect(-s / 2, -s / 2, s, s); g.restore();
    }
  }
  // the lake shore: a band of sand and pebbles round the water (the water is a mesh on top)
  { const k = L.lake, [cx, cy] = P(k.x, k.y); g.beginPath(); g.ellipse(cx, cy, (k.rx + 0.1) * S, (k.ry + 0.1) * S, 0, 0, Math.PI * 2); g.fillStyle = 'rgba(182,170,134,0.92)'; g.fill(); }
  // airfields: mown grass round every runway (the runways, aprons and buildings are geometry)
  for (const a of REGION.airports) {
    const big = a.longest >= 80;
    for (const r of a.runways) {
      const lenNm = r.len / 6076.12, b = (r.hdg || 0) * Math.PI / 180, ux = Math.sin(b), uy = Math.cos(b), x = a.x + (r.cx || 0), y = a.y + (r.cy || 0);
      const [p0x, p0y] = P(x - ux * lenNm / 2, y - uy * lenNm / 2), [p1x, p1y] = P(x + ux * lenNm / 2, y + uy * lenNm / 2);
      g.beginPath(); g.moveTo(p0x, p0y); g.lineTo(p1x, p1y); g.strokeStyle = r.surface === 'turf' ? 'rgba(136,160,96,0.9)' : 'rgba(150,180,108,1)'; g.lineWidth = (big ? 0.8 : 0.6) * S; g.stroke();
    }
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
  // the lake: still water, shallow and light at the shore, deep blue in the middle
  const k = REGION.land.lake;
  const lakeMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.72, metalness: 0.0, envMapIntensity: 0.25, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  lakeMat.onBeforeCompile = (sh) => {
    sh.vertexShader = 'varying vec2 vLk;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vLk = position.xy;');
    sh.fragmentShader = 'varying vec2 vLk;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float rr = length(vLk); float sh = smoothstep(0.72, 1.0, rr);
      vec3 deep = pow(vec3(0.15, 0.32, 0.45), vec3(2.2)), shallow = pow(vec3(0.33, 0.55, 0.60), vec3(2.2));
      diffuseColor.rgb = mix(deep, shallow, sh) * (1.0 + 0.5 * smoothstep(0.965, 1.0, rr));`);
  };
  lakeMat.customProgramCacheKey = () => 'as-lake-2';
  const lake = new THREE.Mesh(new THREE.CircleGeometry(1, 96), lakeMat);
  lake.rotation.x = -Math.PI / 2; lake.scale.set(k.rx * 0.985, k.ry * 0.985, 1); lake.position.set(k.x, U(k.elev) + 0.006, -k.y); lake.receiveShadow = true; g.add(lake);
  // the plinth: a dark drum, square here, with a thin orange light round its top edge
  const PW = WNM + 3, PD = HNM + 3, cx = (X0 + X1) / 2, cz = -(Y0 + Y1) / 2;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(PW, PLINTH_H, PD), new THREE.MeshStandardMaterial({ color: '#0d1822', roughness: 0.3, metalness: 0.45, envMapIntensity: 0.6 }));
  plinth.position.set(cx, BASE_Y - PLINTH_H / 2 - 0.004, cz); plinth.receiveShadow = true; g.add(plinth);
  const ringM = new THREE.MeshStandardMaterial({ color: '#2a1206', emissive: '#FF5E1A', emissiveIntensity: 1.4 });
  for (const [x, z, w, d] of [[cx, cz + PD / 2, PW + 0.12, 0.12], [cx, cz - PD / 2, PW + 0.12, 0.12], [cx + PW / 2, cz, 0.12, PD + 0.12], [cx - PW / 2, cz, 0.12, PD + 0.12]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), ringM); b.position.set(x, BASE_Y - 0.2, z); g.add(b); }
  return { group: g, lake, plinth };
}
