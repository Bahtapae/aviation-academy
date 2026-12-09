// Section 7: the land around each airport, and the sky above it.
//   near: a flat disc under the airport model (the grass between the pavements and the farmland around the field).
//   far:  the country beyond, out to the horizon: rolling farmland, woods, and for Aviationary Field a mountain range
//         in the west. It is drawn in its own pass (layer 4) with its own near and far planes, before the airport.
// Both use one land shader, so there is no seam where they meet. Colours are given in sRGB and mixed in linear light.
// The world frame is the airport's: e east, n north (metres); three.js x = e, y = up, z = -n.
import * as THREE from 'three';

const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function hash(i, j, s) { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
function vnoise(x, y, s) {
  const i = Math.floor(x), j = Math.floor(y); let fx = x - i, fy = y - j; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = hash(i, j, s), b = hash(i + 1, j, s), c = hash(i, j + 1, s), d = hash(i + 1, j + 1, s);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
function fbm(x, y, s, oct = 5) { let v = 0, a = 0.5, t = 0; for (let k = 0; k < oct; k++) { v += a * vnoise(x, y, s + k * 17); t += a; const nx = x * 1.6 - y * 1.2, ny = x * 1.2 + y * 1.6; x = nx; y = ny; a *= 0.5; } return v / t; }
// ridged noise: sharp crests and soft valleys, each octave weighted by the one before (peaks get detail, valleys stay smooth)
function ridged(x, y, s, oct = 6) {
  let v = 0, a = 0.5, w = 1, t = 0;
  for (let k = 0; k < oct; k++) { let r = 1 - Math.abs(2 * vnoise(x, y, s + k * 31) - 1); r *= r; r *= w; w = Math.min(1, r * 2); v += a * r; t += a; const nx = x * 1.9 - y * 0.9, ny = x * 0.9 + y * 1.9; x = nx; y = ny; a *= 0.52; }
  return v / t;
}
const angDiff = (a, b) => Math.abs(((a - b + 540) % 360) - 180);

// Aviationary Field: green farmland in a wide valley, mountains along the west from about 11 km out, lower hills far
// to the north-east. Cedar Flats: dry plains, a long low range far off to the north-west. Every pose of the lessons
// that is far from a field (29 km north of KXYZ at 930 m, 18.5 km south of KXYW at 616 m) is over low ground.
export const LANDS = {
  KXYZ: { cu: 0.32, c: [-100, 760], box: [-140, 760, 580, 840], flat: 5200, roll: 34, foot: 140, seed: 3, dry: 0, snow: 1750,
    ranges: [{ brg: 268, width: 64, r0: 9000, r1: 19000, h: 2300, scale: 7000 }, { brg: 30, width: 40, r0: 26000, r1: 40000, h: 1100, scale: 8000 },
      { brg: 145, width: 60, r0: 20000, r1: 32000, h: 650, scale: 6000 }, { brg: 85, width: 40, r0: 24000, r1: 36000, h: 480, scale: 5500 }] },
  KXYW: { c: [0, 0], box: [-60, 0, 420, 560], flat: 5200, roll: 20, foot: 45, seed: 9, dry: 1, snow: 99999,
    ranges: [{ brg: 300, width: 50, r0: 30000, r1: 44000, h: 1300, scale: 8500 }, { brg: 115, width: 60, r0: 24000, r1: 36000, h: 380, scale: 5000 }],
    roads: [[-1800, -6000, -1500, 6000]] },
};

export function heightAt(L, e, n) {
  const dx = e - L.c[0], dy = n - L.c[1], d = Math.hypot(dx, dy); if (d < L.flat) return 0;
  const brg = (Math.atan2(dx, dy) * 180 / Math.PI + 360) % 360;
  let h = (fbm(e / 2300, n / 2300, L.seed) - 0.5) * 2 * L.roll * smooth(L.flat, L.flat + 3500, d);
  h += L.foot * smooth(L.flat + 2500, L.flat + 14000, d) * Math.pow(fbm(e / 4800, n / 4800, L.seed + 5, 4), 1.5) * 1.6;
  for (const r of L.ranges) {
    const aw = smooth(r.width, r.width * 0.45, angDiff(brg, r.brg)); if (aw <= 0) continue;
    const rw = smooth(r.r0, r.r1, d); if (rw <= 0) continue;
    const m = ridged(e / r.scale, n / r.scale, L.seed + 50), big = 0.65 + 0.35 * fbm(e / 26000, n / 26000, L.seed + 70, 3);
    h += r.h * aw * rw * big * (0.22 + 0.78 * Math.pow(m, 1.1));
  }
  // keep the roads on low ground
  for (const rd of L.roads || []) { const ux = rd[2] - rd[0], uy = rd[3] - rd[1], ul = Math.hypot(ux, uy), q = Math.abs(((e - rd[0]) * uy - (n - rd[1]) * ux) / ul); h *= smooth(150, 900, q); }
  return h;
}

// ---- the land shader: added to a Lambert material, so the sun, the sky light, fog and tone mapping all still apply
const GLSL = `
  uniform vec4 uBox; uniform vec3 uLand; uniform vec4 uRoad; uniform vec3 uCen;
  varying vec3 vWp; varying float vLand;
  float lh(vec2 p){ p = fract(p * vec2(127.13, 311.71)); p += dot(p, p + 34.53); return fract(p.x * p.y); }
  float ln(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(lh(i), lh(i + vec2(1.0, 0.0)), f.x), mix(lh(i + vec2(0.0, 1.0)), lh(i + vec2(1.0, 1.0)), f.x), f.y); }
  vec3 s2l(vec3 c){ return pow(c, vec3(2.2)); }
  vec3 landColour(vec3 base){
    vec2 p = vec2(vWp.x, -vWp.z); float dist = length(vWp - cameraPosition); float dry = uLand.x, seed = uLand.y;
    // the airport's own grass: mown, inside a rounded box around the pavements
    vec2 q = abs(p - uBox.xy) - uBox.zw; float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
    float ew = max(3.0, dist * 0.0035); float ap = 1.0 - smoothstep(0.0, ew, sd), apWide = 1.0 - smoothstep(60.0, 260.0, sd);   // a sharp edge, like a fence line
    // farmland: fields of different crops on a grid turned a few degrees, offset row by row
    float ca = 0.14 + seed * 0.01; vec2 r = mat2(cos(ca), -sin(ca), sin(ca), cos(ca)) * p; vec2 cs = vec2(240.0, 330.0);
    float row = floor(r.y / cs.y); r.x += fract(row * 0.6180339887 + seed * 0.1) * cs.x; vec2 id = floor(r / cs), f = fract(r / cs);
    float k = lh(id + seed * 3.1);
    vec3 green = mix(s2l(vec3(0.42, 0.53, 0.26)), s2l(vec3(0.55, 0.55, 0.32)), dry), lush = mix(s2l(vec3(0.32, 0.45, 0.21)), s2l(vec3(0.47, 0.50, 0.28)), dry);
    vec3 wheat = s2l(vec3(0.72, 0.66, 0.42)), stubble = s2l(vec3(0.62, 0.58, 0.40)), soil = s2l(vec3(0.47, 0.38, 0.27)), pale = s2l(vec3(0.58, 0.63, 0.36));
    vec3 fc = k < 0.30 ? green : k < 0.48 ? lush : k < 0.62 ? pale : k < 0.76 ? stubble : k < 0.88 ? wheat : soil;
    if (dry > 0.5 && k < 0.30) fc = stubble;
    // rows in the tilled and stubble fields, fading out with distance before they can shimmer
    float rows = (k > 0.62) ? (0.5 + 0.5 * sin(r.x * 2.1)) : 0.5; fc *= mix(1.0, 0.9 + 0.2 * rows, 1.0 - smoothstep(60.0, 220.0, dist));
    // hedgerows and farm tracks between the fields: thin dark lines, a little wider with distance
    vec2 e2 = min(f, 1.0 - f) * cs; float hw = max(2.5, dist * 0.0022);
    float hedge = (1.0 - smoothstep(hw, hw * 2.0, min(e2.x, e2.y))) * (1.0 - smoothstep(9000.0, 22000.0, dist)) * step(0.35, lh(id + 7.7));
    // woods: patches of a low-frequency noise
    float wn = ln(p / 700.0 + seed) * 0.65 + ln(p / 170.0 + seed * 2.0) * 0.35; float wood = smoothstep(0.66, 0.70, wn) * smoothstep(uCen.z - 400.0, uCen.z + 1500.0, length(p - uCen.xy));
    vec3 forest = mix(s2l(vec3(0.22, 0.33, 0.16)), s2l(vec3(0.33, 0.36, 0.22)), dry);
    vec3 c = mix(base, fc, vLand);
    c = mix(c, forest * 0.85, hedge * vLand * 0.8);
    c = mix(c, forest * (0.85 + 0.3 * ln(p / 9.0)), wood * vLand * (1.0 - apWide));
    // section-line roads every 1.6 km (gravel), and a highway where the airport has one
    vec2 g = abs(fract(r / 1609.0 + 0.5) - 0.5) * 1609.0; float rw = max(3.0, dist * 0.0016);
    float road = (1.0 - smoothstep(rw, rw * 1.6, min(g.x, g.y))) * (1.0 - apWide) * vLand * (1.0 - smoothstep(14000.0, 30000.0, dist));
    c = mix(c, s2l(vec3(0.62, 0.58, 0.50)), road * 0.75);
    if (uRoad.w > 0.0) { vec2 a = uRoad.xy, u = normalize(uRoad.zw - uRoad.xy); float dd = abs(dot(p - a, vec2(-u.y, u.x))); float hwy = 1.0 - smoothstep(max(7.0, dist * 0.0016), max(9.0, dist * 0.0024), dd); c = mix(c, s2l(vec3(0.30, 0.30, 0.31)), hwy); }
    // the airport grass: mown, a little lighter, with faint mowing stripes
    vec3 mown = mix(s2l(vec3(0.45, 0.53, 0.31)), s2l(vec3(0.60, 0.60, 0.38)), dry);
    float stripe = 0.5 + 0.5 * sin((p.x * 0.7 + p.y * 0.7) * 0.42); mown *= mix(1.0, 0.94 + 0.12 * stripe, 1.0 - smoothstep(80.0, 400.0, dist));
    c = mix(c, mown, ap);
    // detail: small patches of lighter and darker grass, finest close by
    float n1 = ln(p / 2.2), n2 = ln(p / 11.0 + 3.0), n3 = ln(p / 60.0 + 7.0), n4 = ln(p / 400.0 + 1.0);
    float near = 1.0 - smoothstep(25.0, 140.0, dist), mid = 1.0 - smoothstep(300.0, 1800.0, dist);
    float clump = smoothstep(0.55, 0.8, ln(p / 5.0 + 9.0));                       // darker clumps of thicker grass
    float det = 1.0 + (n1 - 0.5) * 0.3 * near + (n2 - 0.5) * 0.12 * mid + (n3 - 0.5) * 0.06 + (n4 - 0.5) * 0.1 - clump * 0.06 * mid;
    // a little less green in the grass toward yellow-brown where the noise is high (dry patches)
    c = mix(c, c * vec3(1.1, 1.0, 0.82), smoothstep(0.6, 0.9, n3) * 0.35 * (1.0 - vLand * 0.5));
    return c * det;
  }`;

export function landMaterial(U, polygonOffset) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  if (polygonOffset) { m.polygonOffset = true; m.polygonOffsetFactor = 4; m.polygonOffsetUnits = 4; }
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'attribute float land; varying float vLand; varying vec3 vWp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vLand = land; vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = GLSL + '\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = landColour(diffuseColor.rgb);');
  };
  m.customProgramCacheKey = () => 'ap-land' + (polygonOffset ? 1 : 0);
  return m;
}

const C = (hex) => new THREE.Color(hex).convertSRGBToLinear();

// the land for one airport: { near, far, U }
export function buildLand(id) {
  const L = LANDS[id];
  const U = { uBox: { value: new THREE.Vector4(L.box[0], L.box[1], L.box[2], L.box[3]) }, uLand: { value: new THREE.Vector3(L.dry, L.seed, 0) },
    uRoad: { value: L.roads ? new THREE.Vector4(...L.roads[0]) : new THREE.Vector4(0, 0, 0, 0) }, uCen: { value: new THREE.Vector3(L.c[0], L.c[1], L.flat) } };
  if (L.roads) U.uRoad.value.w = L.roads[0][3] || 1;   // w > 0 switches the highway on (its end point's n is never 0 here)
  const base = L.dry ? C('#8d8b58') : C('#6e8b42');
  // near: a flat disc under the airport
  const ng = new THREE.CircleGeometry(L.flat + 300, 160).rotateX(-Math.PI / 2); ng.translate(L.c[0], 0, -L.c[1]);
  { const n = ng.attributes.position.count, col = new Float32Array(n * 3), land = new Float32Array(n).fill(1); for (let i = 0; i < n; i++) col.set([base.r, base.g, base.b], i * 3); ng.setAttribute('color', new THREE.BufferAttribute(col, 3)); ng.setAttribute('land', new THREE.BufferAttribute(land, 1)); }
  const near = new THREE.Mesh(ng, landMaterial(U, true)); near.layers.set(0); near.renderOrder = -4;
  // far: rings from inside the disc's edge out to 80 km, closer together near the field
  const SEG = 900, rings = [L.flat - 600]; while (rings[rings.length - 1] < 80000) { const r = rings[rings.length - 1]; rings.push(r + Math.max(90, r * 0.022)); }
  const NV = rings.length * (SEG + 1), pos = new Float32Array(NV * 3), hgt = new Float32Array(NV);
  let v = 0;
  for (const r of rings) for (let s = 0; s <= SEG; s++) { const a = 2 * Math.PI * s / SEG, e = L.c[0] + r * Math.sin(a), n = L.c[1] + r * Math.cos(a), h = heightAt(L, e, n); pos.set([e, h, -n], v * 3); hgt[v] = h; v++; }
  const idx = []; for (let i = 0; i < rings.length - 1; i++) for (let s = 0; s < SEG; s++) { const a = i * (SEG + 1) + s, b = a + 1, c = a + SEG + 1, d = c + 1; idx.push(a, b, c, b, d, c); }   // counter-clockwise seen from above: the faces look up
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); fg.setIndex(idx); fg.computeVertexNormals();
  const nrm = fg.attributes.normal, col = new Float32Array(NV * 3), land = new Float32Array(NV);
  const forest = L.dry ? C('#55603a') : C('#3b5530'), rock = L.dry ? C('#8a7c66') : C('#7c776e'), rock2 = C('#5f5b55'), snow = C('#eef2f6'), scrub = L.dry ? C('#7d7650') : C('#5b7040');
  const tmp = new THREE.Color();
  for (let i = 0; i < NV; i++) {
    const e = pos[i * 3], n = -pos[i * 3 + 2], h = hgt[i], slope = 1 - nrm.getY(i), wn = fbm(e / 1500, n / 1500, L.seed + 90, 3);
    tmp.copy(base);
    tmp.lerp(scrub, smooth(40, 220, h) * 0.8);
    tmp.lerp(forest, smooth(120, 420, h) * (1 - smooth(1250, 1550, h + wn * 300)) * smooth(0.35, 0.6, wn + 0.15) );
    tmp.lerp(rock, Math.max(smooth(0.28, 0.48, slope), smooth(1250, 1650, h + wn * 300)) * smooth(60, 300, h));
    tmp.lerp(rock2, smooth(0.45, 0.65, slope) * 0.6);
    tmp.lerp(snow, smooth(L.snow - 150, L.snow + 120, h + (wn - 0.5) * 380) * (1 - smooth(0.5, 0.68, slope)));
    col.set([tmp.r, tmp.g, tmp.b], i * 3);
    land[i] = (1 - smooth(25, 140, h)) * (1 - smooth(0.06, 0.16, slope));
  }
  fg.setAttribute('color', new THREE.BufferAttribute(col, 3)); fg.setAttribute('land', new THREE.BufferAttribute(land, 1));
  const far = new THREE.Mesh(fg, landMaterial(U, false)); far.layers.set(4); far.frustumCulled = false;
  return { near, far, U, trees: plantTrees(id) };
}

// ---- the sky: a gradient dome with the sun, a layer of fair-weather cumulus (Aviationary Field: few clouds at 5,000 ft),
// thin high cirrus, and stars at night. Not tone mapped: its colours are authored as they should look on screen.
export function buildSkyMaterial() {
  const U = { hor: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, zen: { value: new THREE.Color() }, glow: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 0.5, 1).normalize() },
    cu: { value: 0.0 }, ci: { value: 0.5 }, cloudLit: { value: new THREE.Color(1, 1, 1) }, cloudDark: { value: new THREE.Color(0.6, 0.65, 0.72) }, stars: { value: 0 } };
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: U,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 0.0); gl_Position = p.xyww; }',
    fragmentShader: `uniform vec3 hor, mid, zen, glow, sunDir, cloudLit, cloudDark; uniform float cu, ci, stars; varying vec3 vD;
      float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
      float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int k = 0; k < 5; k++) { v += a * vn(p); p = mat2(1.6, -1.2, 1.2, 1.6) * p; a *= 0.5; } return v; }
      // fair-weather cumulus: a few clouds, each a cluster of lumps (a share of the cells get one), wider than tall,
      // with ragged edges; more space between them than cloud
      float puffs(vec2 p, float cover){ vec2 i = floor(p); float best = 0.0;
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = i + vec2(float(x), float(y)); float h = h21(g); if (h > cover) continue;
          vec2 o = g + 0.5 + (vec2(h21(g + 5.3), h21(g + 9.1)) - 0.5) * 0.4; float r = 0.16 + 0.2 * h21(g + 2.7);
          vec2 dd = (p - o) * vec2(0.75, 1.25) / r;
          float lump = fbm(p * 4.5 + g * 7.0) - 0.5, lump2 = vn(p * 11.0 + g) - 0.5;
          float e = 1.0 - length(dd) + lump * 1.1 + lump2 * 0.25; best = max(best, e); }
        return clamp(best * 1.6, 0.0, 1.0); }
      void main(){
        vec3 d = normalize(vD); float y = max(d.y, 0.0);
        vec3 c = mix(hor, mid, smoothstep(0.0, 0.22, y)); c = mix(c, zen, pow(smoothstep(0.05, 0.95, y), 0.8));
        float s = max(dot(d, sunDir), 0.0);
        c += glow * (pow(s, 5.0) * 0.55 + pow(s, 40.0) * 0.5) * (1.0 - 0.6 * y);
        if (d.y > 0.0) {
          vec2 q = d.xz / (d.y + 0.045);
          // high cirrus: thin streaks
          if (ci > 0.0) { vec2 r = vec2(q.x * 0.8 - q.y * 0.6, q.x * 0.6 + q.y * 0.8); float n = vn(vec2(r.x * 0.9, r.y * 6.0)) * 0.6 + vn(vec2(r.x * 2.2, r.y * 13.0)) * 0.3 + vn(vec2(r.x * 5.0, r.y * 26.0)) * 0.1;
            float band = smoothstep(0.45, 0.8, vn(r * 0.3 + 3.0)); float a = smoothstep(0.6, 0.85, n) * band * smoothstep(0.03, 0.25, d.y) * (1.0 - smoothstep(0.5, 0.9, d.y));
            c = mix(c, cloudLit * 0.98, a * 0.45 * ci); }
          // cumulus: puffs on a layer, lit on the sun side, greyer underneath, hazier toward the horizon
          if (cu > 0.0) { vec2 p = q * 0.62 + vec2(11.0, 4.0); float den = puffs(p, cu);
            if (den > 0.0) { vec2 toSun = normalize(sunDir.xz + 1e-4) * 0.035; float d2 = puffs(p - toSun, cu); float lit = clamp(0.7 + (den - d2) * 2.5 - den * 0.35, 0.0, 1.0);
              vec3 cc = mix(cloudDark, cloudLit, lit) * (1.0 + 0.2 * pow(s, 6.0)); float far = smoothstep(0.0, 0.2, d.y);
              c = mix(c, mix(hor, cc, 0.3 + 0.7 * far), smoothstep(0.0, 0.5, den) * 0.97 * smoothstep(0.015, 0.06, d.y)); } }
          // stars
          if (stars > 0.0) { vec2 sp = d.xz / (d.y + 1.0) * 380.0; vec2 cell = floor(sp); float h = h21(cell); vec2 o = fract(sp) - 0.5 - (vec2(h21(cell + 3.1), h21(cell + 7.7)) - 0.5) * 0.6;
            float st = step(0.985, h) * (1.0 - smoothstep(0.03, 0.12, length(o))) * (0.5 + 0.5 * h21(cell + 1.3)); c += vec3(st * stars * smoothstep(0.02, 0.2, d.y)); }
        }
        c += vec3(1.0, 0.95, 0.85) * pow(s, 1400.0) * 4.0;   // the sun's disc
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` });
  return { m, U };
}

// ---- pavement: concrete in slabs with joints, stains and grain; asphalt with grain, worn patches and sealed cracks.
// rot turns the concrete joints to the ramp's own direction (radians, from east).
export function pave(m, kind, rot = 0) {
  const U = { uRot: { value: rot } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vWp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = `uniform float uRot; varying vec3 vWp;
      float ph(vec2 p){ p = fract(p * vec2(127.13, 311.71)); p += dot(p, p + 34.53); return fract(p.x * p.y); }
      float pn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(ph(i), ph(i + vec2(1.0, 0.0)), f.x), mix(ph(i + vec2(0.0, 1.0)), ph(i + vec2(1.0, 1.0)), f.x), f.y); }
      vec3 paveColour(vec3 c){
        vec2 p = vec2(vWp.x, -vWp.z); float dist = length(vWp - cameraPosition); float near = 1.0 - smoothstep(20.0, 120.0, dist), mid = 1.0 - smoothstep(150.0, 900.0, dist);
        float grain = pn(p * 2.7) * 0.6 + pn(p * 7.0) * 0.4, blot = pn(p / 4.0) * 0.6 + pn(p / 17.0) * 0.4, big = pn(p / 70.0 + 5.0);
        ${kind === 'concrete' ? `
        vec2 r = mat2(cos(uRot), -sin(uRot), sin(uRot), cos(uRot)) * p; vec2 g = r / 6.1, id = floor(g), f = fract(g);
        vec2 e = min(f, 1.0 - f) * 6.1; float jw = max(0.05, dist * 0.0011);
        float joint = (1.0 - smoothstep(jw, jw * 2.2, min(e.x, e.y))) * (1.0 - smoothstep(80.0, 400.0, dist));
        float slab = ph(id + 0.37), stain = smoothstep(0.6, 0.85, blot) * mid;
        c *= (0.95 + 0.08 * slab * mid) * (1.0 - joint * 0.3) * (1.0 - stain * 0.14) * (0.95 + 0.1 * grain * near) * (0.96 + 0.08 * big);` : `
        float worn = smoothstep(0.45, 0.8, blot), seal = smoothstep(0.72, 0.74, pn(p / 22.0 + 3.0)) * mid;
        c *= (0.9 + 0.2 * worn * mid) * (1.0 - seal * 0.25) * (0.93 + 0.14 * grain * near) * (0.93 + 0.12 * big);`}
        return c; }
      ` + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = paveColour(diffuseColor.rgb);');
  };
  m.customProgramCacheKey = () => 'ap-pave-' + kind;
  return U;
}

// ---- woods and tree lines on the flat land around the field (0.7 to 5 km out): instanced, so thousands cost little.
// Tree lines follow the field edges of the land shader (same grid). Nothing is planted on the airport, under the
// approaches, on the highway, in the town or in the reservoir.
function plantTrees(id) {
  const L = LANDS[id], seed = L.seed, ca = 0.14 + seed * 0.01, c = Math.cos(ca), s = Math.sin(ca), cs = [240, 330];
  const R = mulberry(seed * 7919 + 13), pts = [];
  const rwys = id === 'KXYZ' ? [[0, 0, 0, 1524], [-560, 1000, 400, 1000]] : [[-259.1, 448.8, 259.1, -448.8]];
  const keep = (e, n) => {
    const dx = e - L.c[0], dy = n - L.c[1], d = Math.hypot(dx, dy); if (d < 700 || d > L.flat - 200) return false;
    const qx = Math.abs(e - L.box[0]) - L.box[2], qy = Math.abs(n - L.box[1]) - L.box[3]; if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) < 260) return false;
    for (const [x0, y0, x1, y1] of rwys) { const ux = x1 - x0, uy = y1 - y0, l = Math.hypot(ux, uy), a = ((e - x0) * ux + (n - y0) * uy) / l, b = Math.abs((e - x0) * uy - (n - y0) * ux) / l; const out = a < 0 ? -a : a > l ? a - l : 0; if (out < 3500 && b < 180 + out * 0.12) return false; }
    for (const rd of L.roads || []) { const ux = rd[2] - rd[0], uy = rd[3] - rd[1], l = Math.hypot(ux, uy); if (Math.abs((e - rd[0]) * uy - (n - rd[1]) * ux) / l < 45) return false; }
    if (id === 'KXYW') { if (Math.hypot(e + 2100, n + 700) < 760) return false; if (Math.hypot((e + 400) / 1.6, n - 2600) < 660) return false; }
    return true;
  };
  // tree lines on a few field edges
  const p = id === 'KXYZ' ? 0.06 : 0.05;
  for (let row = -20; row <= 20; row++) for (let m = -26; m <= 26; m++) {
    const off = ((row * 0.6180339887 + seed * 0.1) % 1 + 1) % 1 * cs[0];
    for (const side of [0, 1]) {
      if (R() > p) continue;
      // side 0: the edge between this cell and the next along x; side 1: the edge at the bottom of the row
      const a0 = side ? [m * cs[0] - off, row * cs[1]] : [m * cs[0] - off, row * cs[1]], a1 = side ? [(m + 1) * cs[0] - off, row * cs[1]] : [m * cs[0] - off, (row + 1) * cs[1]];
      const len = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]), n = Math.floor(len / 9);
      for (let k = 0; k < n; k++) { if (R() < 0.12) continue; const t = (k + 0.5 + (R() - 0.5) * 0.5) / n, rx = a0[0] + (a1[0] - a0[0]) * t + (R() - 0.5) * 3, ry = a0[1] + (a1[1] - a0[1]) * t + (R() - 0.5) * 3;
        const e = c * rx - s * ry, nn = s * rx + c * ry; if (keep(e, nn)) pts.push([e, nn, 9 + R() * 7]); }
    }
  }
  // woods: irregular patches
  const lots = id === 'KXYZ' ? 24 : 8;
  for (let w = 0; w < lots; w++) {
    const a = R() * Math.PI * 2, d = 1300 + R() * 3500, cx = L.c[0] + d * Math.sin(a), cy = L.c[1] + d * Math.cos(a), rad = 50 + R() * 90, sp = 15;
    for (let x = -rad; x <= rad; x += sp) for (let y = -rad; y <= rad; y += sp) {
      const ex = cx + x + (R() - 0.5) * sp * 0.8, ny = cy + y + (R() - 0.5) * sp * 0.8, edge = rad * (0.7 + 0.3 * Math.sin(Math.atan2(y, x) * 3 + w));
      if (Math.hypot(x, y) > edge || !keep(ex, ny)) continue; pts.push([ex, ny, 10 + R() * 8]);
    }
  }
  const dry = !!L.dry, geo = dry ? new THREE.ConeGeometry(1, 1, 7, 1).translate(0, 0.5, 0) : new THREE.IcosahedronGeometry(1, 0);
  const mat = new THREE.MeshLambertMaterial({ vertexColors: false });
  const im = new THREE.InstancedMesh(geo, mat, pts.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), col = new THREE.Color();
  const greens = dry ? ['#4f5a34', '#5a6238', '#434d2e'] : ['#3e5a2c', '#4a6631', '#365026', '#556b34'];
  pts.forEach(([e, n, h], i) => {
    if (dry) { S.set(h * 0.28, h * 0.95, h * 0.28); P.set(e, 0, -n); } else { S.set(h * 0.36, h * 0.42, h * 0.36); P.set(e, h * 0.5, -n); }
    Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), R() * 6.28); M.compose(P, Q, S); im.setMatrixAt(i, M);
    col.set(greens[Math.floor(R() * greens.length)]).convertSRGBToLinear().multiplyScalar(0.85 + R() * 0.3); im.setColorAt(i, col);
  });
  im.layers.set(0); im.frustumCulled = false; im.count = pts.length; return im;
}
function mulberry(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---- shadows on the ground by day. Buildings: from their footprints and heights (as the Blender script builds them),
// the shadow is the outline of the footprint and of the roof projected along the sunlight. Airplanes: a soft top-view
// silhouette under each airplane on the ground.
const KXYW_BLDGS = [{ kind: 'fbo', x: -160, y: -70, w: 10, d: 16, h: 4.5, rz: 30 }, { kind: 'hangar', x: -185, y: -115, w: 22, d: 26, h: 8, rz: 30 }];
function blocksOf(b) {
  // boxes [u, v, su, sv, z0, z1] in the building's own frame; a box with z0 > 0 stands on poles (only its top casts)
  const { w, d, h } = b;
  switch (b.kind) {
    case 'hangar': return [[0, 0, w + 1.4, d + 1.4, 0, h + d / 2 * Math.tan(9 * Math.PI / 180) * 0.6]];
    case 'fbo': return [[0, 0, w, d, 0, h + 0.5], [w / 2 + 2.5, -d * 0.2, 5, 6, 3.6, 3.95]];
    case 'tower': return [[0, 0, w + 5, d + 5, 0, 3.9], [0, 0, w * 0.72, d * 0.72, 0, h], [0, 0, w + 2.6, d + 2.6, h - 0.5, h + 3.4]];
    case 'thangar': return [[0, 0, w + 1.2, d + 1.2, 0, h + d / 2 * Math.tan(6 * Math.PI / 180) * 0.6]];
    case 'fuel': return [[-6.6, 0, 6, 7.4, 0, 2.9], [0, 0, 5.5, 8.5, 3.6, 3.95]];
    default: return [[0, 0, w, d, 0, h]];
  }
}
function hull(P) {
  P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = []; for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  up.pop(); lo.pop(); return lo.concat(up);
}
// sun: the unit vector toward the sun in three.js axes. Returns a geometry of the building shadows (y = 0).
export function buildingShadowGeometry(id, buildings, sun) {
  const list = id === 'KXYW' ? KXYW_BLDGS : buildings.map((b) => ({ ...b, rz: 0 })), kx = -sun.x / sun.y, kn = sun.z / sun.y;   // metres of shadow per metre of height (east, north)
  const pos = [];
  for (const b of list) {
    const c = Math.cos(b.rz * Math.PI / 180), s = Math.sin(b.rz * Math.PI / 180);
    for (const [u, v, su, sv, z0, z1] of blocksOf(b)) {
      const P = [];
      for (const [du, dv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const lu = u + du * su / 2, lv = v + dv * sv / 2, e = b.x + lu * c - lv * s, n = b.y + lu * s + lv * c;
        P.push([e + kx * z1, n + kn * z1]); P.push(z0 > 0 ? [e + kx * z0, n + kn * z0] : [e, n]);
      }
      const H = hull(P); for (let i = 1; i < H.length - 1; i++) for (const q of [H[0], H[i + 1], H[i]]) pos.push(q[0], 0, -q[1]);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); return g;
}
// a soft top view of a high-wing airplane, nose toward +x, for a shadow decal (12 m square, centre at the middle)
export function planeShadowTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'), k = 256 / 12;
  g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); g.translate(128, 128); g.scale(k, -k); g.filter = 'blur(3px)'; g.fillStyle = '#fff';   // white = shadow (an alpha map)
  g.fillRect(-4.6, -0.6, 8.3, 1.2);            // fuselage, nose at +3.7
  g.fillRect(0.2, -5.5, 1.55, 11.0);           // wing
  g.fillRect(-4.6, -1.7, 0.9, 3.4);            // horizontal tail
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
