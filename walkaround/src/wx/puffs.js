// Section 6, Weather: the clouds of the 3D views. They are the computed clouds of this section's videos (content/weather/
// videos/art/, drawn by gen/art/vol.py): see-through pictures of real cloud shapes on upright sheets, a storm cell with its
// whole life in 73 pictures, rain, and for the view from the seat the underside of a cloud layer.
// A sheet is { id, e, n, z, w }: the picture, where the middle of its flat base stands (metres east, north, up) and how wide
// the picture is. sy stretches it upward, skew tilts it (metres up for each metre to the right), tile repeats it, o is how
// much can be seen, tint colors it, shade darkens its lower part. turn: 'S' faces south, 'E' faces east, 'cam' the viewer.
import * as THREE from 'three';

const ART = '../content/weather/videos/art/';
// width and height of each picture in cells, and the height of the cloud's flat base in it (art/meta/*.json)
const SIZE = { cu: [299, 169, 20], ci: [449, 154, 0], lens: [329, 109, 28], rotor: [229, 119, 24], ns1: [511, 129, 14], st1: [511, 63, 12], fog1: [511, 59, 6], deck1: [511, 83, 14], deck2: [511, 83, 14], deck3: [329, 83, 14], cell: [399, 299, 34] };
const sizeOf = (id) => SIZE[id] || SIZE[id.replace(/\/.*|\d+$/, '')];
export const cell = (f) => `cell/${String(Math.max(0, Math.min(72, Math.round(f)))).padStart(3, '0')}`;

const blend = { transparent: true, depthWrite: false, side: THREE.DoubleSide, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation, toneMapped: false };
const VS = 'varying vec2 vUv; varying vec3 vW; uniform float skew; void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); w.y += skew * position.x; vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
const HAZE = 'uniform vec3 fogC; uniform float fogD, fogMax; varying vec3 vW; float haze() { return min(fogMax, 1.0 - exp(-distance(vW, cameraPosition) * fogD)); }';
const sheetMat = () => new THREE.ShaderMaterial({ ...blend, vertexShader: VS, uniforms: { a: { value: null }, b: { value: null }, k: { value: 0 }, o: { value: 1 }, rep: { value: 1 }, flip: { value: 0 }, soft: { value: 0 }, hard: { value: 0.3 }, shade: { value: 0 }, tint: { value: new THREE.Vector3(1, 1, 1) }, skew: { value: 0 }, blur: { value: 0 }, fogC: { value: new THREE.Color() }, fogD: { value: 0 }, fogMax: { value: 1 } },
  fragmentShader: `varying vec2 vUv; uniform sampler2D a, b; uniform float blur, k, o, rep, flip, soft, hard, shade; uniform vec3 tint; ${HAZE}
    void main() { vec2 u = vec2(mix(vUv.x, 1.0 - vUv.x, flip) * rep, vUv.y); vec4 c = texture2D(a, u, blur); if (k > 0.0) c = mix(c, texture2D(b, u, blur), k);
    float e = soft > 0.0 ? smoothstep(0.0, soft, vUv.x) * smoothstep(0.0, soft, 1.0 - vUv.x) : 1.0, l = c.a > 0.004 ? c.r / c.a : 1.0; vec3 g = mix(vec3(.58, .665, .765), vec3(1.0), smoothstep(.30, .97, l)); g = mix(g, c.a > 0.004 ? c.rgb / c.a : g, hard); g *= mix(1.0 - shade, 1.0, smoothstep(0.08, 0.42, vUv.y)); g = mix(g * tint, fogC, haze()); gl_FragColor = vec4(g * c.a, c.a) * o * e; }` });
const rainMat = () => new THREE.ShaderMaterial({ ...blend, vertexShader: VS, uniforms: { t: { value: 0 }, o: { value: 1 }, sz: { value: new THREE.Vector2(1, 1) }, skew: { value: 0 }, slant: { value: 0 }, fogC: { value: new THREE.Color() }, fogD: { value: 0 }, fogMax: { value: 1 } },
  fragmentShader: `varying vec2 vUv; uniform float t, o, slant; uniform vec2 sz; ${HAZE} float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float lay(vec2 p, float n, float sp, float ln) { float i = floor(p.x * n), r = h(vec2(i, 3.0)), y = p.y * (1.0 + r * 0.3) / ln + t * sp * (0.8 + 0.5 * r) + r * 17.0, j = floor(y), q = h(vec2(i, j)), f = fract(y), x = fract(p.x * n) - 0.5; return step(0.42, q) * smoothstep(0.0, 0.25, f) * smoothstep(1.0, 0.75, f) * smoothstep(0.36, 0.08, abs(x)); }
    void main() { vec2 p = vec2(vUv.x * sz.x + (1.0 - vUv.y) * sz.y * -slant, vUv.y * sz.y); float e = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x) * smoothstep(1.0, 0.86, vUv.y), s = lay(p, 30.0, 3.2, 0.42) * 0.55 + lay(p + 7.3, 53.0, 2.7, 0.30) * 0.38, veil = 0.26 * (0.8 + 0.2 * sin(vUv.x * 21.0)), a = clamp(s + veil, 0.0, 1.0) * e * o;
      vec3 c = mix(vec3(.34, .44, .55), vec3(0.84, 0.90, 0.95), clamp(s * 1.15, 0.0, 1.0)); c = mix(c, fogC, haze()); gl_FragColor = vec4(c * a, a); }` });
// the underside of a layer, seen from the ground: patches with bright thin edges and a darker middle
const COVER = { FEW: 0.655, SCT: 0.565, BKN: 0.435, OVC: -1 };
const underMat = () => new THREE.ShaderMaterial({ ...blend, uniforms: { th: { value: 0.5 }, seed: { value: 0 }, size: { value: 1500 }, light: { value: 1 }, tint: { value: new THREE.Vector3(1, 1, 1) }, skew: { value: 0 }, fogC: { value: new THREE.Color() }, fogD: { value: 0 }, fogMax: { value: 1 } }, vertexShader: VS,
  fragmentShader: `varying vec2 vUv; uniform float th, seed, size, light; uniform vec3 tint; ${HAZE} float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    float fb(vec2 p) { return n(p) * .50 + n(p * 2.1 + 7.0) * .26 + n(p * 4.3 + 3.0) * .14 + n(p * 8.9) * .07 + n(p * 17.0) * .03; }
    void main() { vec2 p = vW.xz / size + seed; p += .45 * vec2(n(p * 1.3), n(p * 1.3 + 9.0)); float v = fb(p), e = fb(p + vec2(-.05, .08)) - v, d = distance(vW, cameraPosition); float a = th < 0.0 ? 1.0 : smoothstep(th, th + .09, v), core = th < 0.0 ? smoothstep(.72, .28, v) : smoothstep(th + .02, th + .26, v);
      vec3 c = mix(vec3(.93, .95, .97), vec3(.56, .615, .675), core * (th < 0.0 ? 1.0 : .8)); c += e * .7; c *= tint * light; float hz = haze(); c = mix(c, fogC, hz); if (th > 0.0) a *= 1.0 - smoothstep(15000.0, 24000.0, d); gl_FragColor = vec4(c * a, a); }` });

export function createPuffs({ scene, B, redraw }) {
  const root = new THREE.Group(); root.name = 'puffs'; scene.add(root);
  const quad = new THREE.PlaneGeometry(1, 1), flat = new THREE.PlaneGeometry(1, 1).rotateX(Math.PI / 2), loader = new THREE.TextureLoader(), texs = new Map(), pool = { cloud: [], rain: [], under: [] };
  // every picture is loaded once; until it is there its sheet is not drawn
  const tex = (id) => { let q = texs.get(id); if (!q) { q = { t: null, p: loader.loadAsync(`${ART}${id}.webp`).then((t) => { t.colorSpace = THREE.NoColorSpace; t.premultiplyAlpha = true; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.wrapS = THREE.MirroredRepeatWrapping; t.needsUpdate = true; q.t = t; redraw(); }, () => {}) }; texs.set(id, q); } return q; };
  let shown = [];
  const make = { cloud: () => new THREE.Mesh(quad, sheetMat()), rain: () => new THREE.Mesh(quad, rainMat()), under: () => new THREE.Mesh(flat, underMat()) };
  // fr: a storm cell between two of its pictures
  function set(list) {
    const n = { cloud: 0, rain: 0, under: 0 }; shown = [];
    list.forEach((s, i) => {
      const kind = s.under ? 'under' : s.rain ? 'rain' : 'cloud', L = pool[kind]; const m = L[n[kind]] || (L[n[kind]] = make[kind]()); n[kind]++; if (!m.parent) { m.frustumCulled = false; root.add(m); }
      const U = m.material.uniforms; m.userData.s = s; m.visible = true; m.renderOrder = 5 + i; U.skew.value = (s.skew || 0) * (s.w || 0); U.fogMax.value = s.fogMax ?? 1;
      if (kind === 'under') { const w = 90000; m.scale.set(w, 1, w); m.position.copy(B(0, 0, s.z)); U.th.value = COVER[s.under]; U.seed.value = s.seed || 0; U.size.value = s.size || 1500; U.tint.value.set(...(s.tint || [1, 1, 1])); }
      else if (kind === 'rain') { m.scale.set(s.w, s.top - (s.z || 0), 1); m.position.copy(B(s.e, s.n, (s.top + (s.z || 0)) / 2)); U.o.value = s.o ?? 1; U.slant.value = s.slant || 0; U.sz.value.set(s.k ?? 1.6, (s.k ?? 1.6) * (s.top - (s.z || 0)) / s.w); }
      else {
        const id = s.fr != null ? cell(Math.floor(s.fr)) : s.id, [w, h, base] = sizeOf(id), t = s.tile || 1, hh = s.w / t * h / w * (s.sy ?? 1);
        m.scale.set(s.w, hh, 1); m.position.copy(B(s.e, s.n, s.z - (base / h) * hh + hh / 2)); m.userData.need = [tex(id)]; if (s.fr != null && s.fr % 1 > 0.02) m.userData.need.push(tex(cell(Math.floor(s.fr) + 1)));
        U.k.value = s.fr != null ? s.fr % 1 : 0; U.o.value = s.o ?? 1; U.rep.value = t; U.flip.value = s.flip ? 1 : 0; U.soft.value = s.soft ?? (/^(st|ns|fog|deck1)/.test(id) ? 0.06 : 0); U.hard.value = s.hard ?? 0.3; U.shade.value = s.shade || 0; U.blur.value = s.blur || 0; U.tint.value.set(...(s.tint || [1, 1, 1]));
      }
      shown.push(m);
    });
    for (const k of Object.keys(pool)) for (let i = n[k]; i < pool[k].length; i++) pool[k][i].visible = false;
    root.visible = shown.length > 0;
  }
  // before each view is drawn: which sheets belong to it, where they look, the haze and the daylight. ortho: a cut from the side
  function view({ ortho, cam, fog, light = 1, hide = false }) {
    for (const m of shown) {
      const s = m.userData.s, U = m.material.uniforms, need = m.userData.need; let on = !(s.only && s.only !== (ortho ? 'side' : 'seat')) && !(hide && !ortho);
      if (need) { const [p, q] = need; if (!p.t) on = false; else { U.a.value = p.t; U.b.value = q?.t || p.t; } const t = s.tint || [1, 1, 1]; U.tint.value.set(t[0] * light, t[1] * light, t[2] * light); }
      m.visible = on; if (!on) continue; if (U.light) U.light.value = light;
      U.fogD.value = ortho ? 0 : fog.density; U.fogC.value.copy(fog.color).convertLinearToSRGB();
      if (!s.under) { m.rotation.y = s.turn === 'E' ? Math.PI / 2 : s.turn === 'cam' && !ortho ? Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z) : 0; m.updateMatrixWorld(true); }
    }
  }
  // the time makes the rain fall; true while there is any
  const rain = (t) => { let on = false; for (const m of pool.rain) if (m.visible) { m.material.uniforms.t.value = t; on = true; } return on; };
  return { set, view, rain, ready: () => Promise.all([...texs.values()].map((q) => q.p)), root };
}

// ---------------------------------------------------------------- which clouds each scene shows
const lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const along = (pts, x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], clamp((x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]), 0, 1)); return pts[pts.length - 1][1]; };
const STORM = [[0, 9], [0.5, 20], [1, 34], [1.5, 46], [2, 53], [2.5, 60], [3, 71]];   // the storm's stage (0 grows, 1 to 2 mature, 3 gone) -> picture

export const SCENES = {
  storm(p, view) {
    const s = p.stage == null ? 1.5 : p.stage;
    if (view === 'micro') return [{ id: 'cu1', e: -15900, n: 32400, z: 1450, w: 6400, sy: 0.75, tint: [0.60, 0.65, 0.72], shade: 0.45, hard: 0.6 }, { id: 'cu4', e: -13900, n: 32350, z: 1470, w: 6000, sy: 0.8, flip: true, tint: [0.56, 0.61, 0.69], shade: 0.45, hard: 0.6 }, { id: 'cu6', e: -15600, n: 32300, z: 1480, w: 5200, sy: 0.75, tint: [0.62, 0.67, 0.74], shade: 0.5, hard: 0.6 }, { rain: 1, e: -15000, n: 32000, z: 0, top: 1580, w: 1500, k: 1.3 }];
    const cellSheet = { fr: along(STORM, s), e: -15000, n: 36000, z: 900, w: 20600, shade: 0.34 * clamp(s, 0, 1), hard: 0.4, turn: 'cam', fogMax: 0.42 };
    return [cellSheet, ...(s >= 1 ? [{ rain: 1, e: -17400, n: 35900, z: 0, top: 1500, w: 6200, k: 2.6, o: s >= 2 ? 0.55 : 1, turn: 'cam', fogMax: 0.45 }] : [])];
  },
  cloud(p) {
    const base = p.baseM == null ? 1219 : p.baseM;
    if (p.stable) { const k = clamp(p.spread || 0, 0, 1); return k <= 0.02 ? [] : [{ id: 'deck1', e: 9500, n: 12200, z: base, w: 12600 * k, sy: 0.62, o: clamp(k * 3, 0, 1), soft: 0.05 }]; }
    const g = p.grow || 0; return g <= 0 ? [] : [{ fr: along([[0, 1], [1, 5], [2, 12], [3, 24], [4, 30]], g), e: 9500, n: 12200, z: base, w: lerp(8200, 10900, clamp(g / 3, 0, 1)), o: clamp(g * 4, 0, 1), shade: 0.2, hard: 0.4 }];
  },
  front(p) {
    const n = -297500;
    if (p.front === 'cold') return [{ id: 'deck1', e: 55000, n, z: 1900, w: 27000, sy: 0.5 }, { id: 'cu3', e: 11500, n, z: 2300, w: 10500, sy: 0.8 }, { id: 'cu2', e: 19500, n, z: 2300, w: 9800, sy: 0.8 }, { fr: 46, e: 36200, n, z: 1200, w: 41000, sy: 0.92, shade: 0.34, hard: 0.4 }, { rain: 1, e: 34800, n: n + 200, z: 0, top: 2300, w: 15500, k: 3.2 }];
    return [{ id: 'ci2', e: 59600, n, z: 12600, w: 15500, sy: 0.85 }, { id: 'ci1', e: 51500, n, z: 12400, w: 13000, sy: 0.8, o: 0.8 }, { id: 'st1', e: 50500, n, z: 10500, w: 20500, sy: 0.95, skew: 0.10, o: 0.72, soft: 0.2, blur: 1.5 }, { id: 'st1', e: 38200, n, z: 6700, w: 27500, sy: 1.25, skew: 0.13, tint: [0.90, 0.925, 0.95], soft: 0.12, blur: 1.2 },
      { id: 'ns1', e: 20500, n, z: 2900, w: 25500, sy: 0.98, skew: 0.09, tint: [0.80, 0.835, 0.875], shade: 0.35, soft: 0.13, blur: 2.4 }, { id: 'deck1', e: 20500, n: n + 50, z: 2500, w: 25500, sy: 0.55, skew: 0.09, tint: [0.70, 0.745, 0.80], shade: 0.3, blur: 1, soft: 0.13 }, { rain: 1, e: 19800, n: n + 200, z: 0, top: 3400, w: 22000, k: 4.6, slant: 0.05 }];
  },
  mtn(p) {
    const cap = p.cap == null ? 0 : p.cap, out = [], k = clamp((cap - 0.03) * 5, 0, 1), h = 0.35 + 0.65 * cap;
    if (p.wave && !p.dry) out.push({ id: 'lens', e: -19100, n: 3400, z: 2950, w: 6200, sy: 0.62, turn: 'cam', fogMax: 0.45 }, { id: 'lens', e: -12100, n: 3200, z: 3300, w: 5200, sy: 0.5, flip: true, turn: 'cam', fogMax: 0.45 }, { id: 'rotor', e: -19600, n: 3600, z: 1050, w: 2900, sy: 1, tint: [0.93, 0.945, 0.96], turn: 'cam', fogMax: 0.45 });
    if (k > 0) out.push({ id: 'cu1', only: 'side', e: -26900, n: 2992, z: 780, w: 8300, sy: 0.62 * h, o: k }, { id: 'cu2', only: 'side', e: -25100, n: 2985, z: 640, w: 7000, sy: 0.62 * h, flip: true, o: k }, { id: 'deck1', only: 'seat', turn: 'E', e: -26400, n: 3200, z: 640, w: 24000, sy: 0.95 * h, o: k, fogMax: 0.5 });
    return out;
  },
};
// the layers of a report. From the side: how much of the sky each covers is how much of the picture's width it takes
const PARTS = { FEW: [['cu2', 0.10, 0.36]], SCT: [['cu1', 0.04, 0.30], ['cu2', 0.56, 0.82]], BKN: [['deck3', -0.06, 0.36], ['deck3', 0.37, 0.61, true], ['deck2', 0.70, 1.12]], OVC: [['deck1', -0.12, 1.12]] };
const RING = [[-6, 5200], [9, 7000], [-19, 8800], [22, 9800], [2, 12500], [-31, 7600], [35, 6400], [-11, 14500], [15, 15500]];   // degrees from the nose, metres away: clouds seen from the ground
export function layerSheets(layers, hi, box, FT) {
  const out = []; if (!layers) return out;
  layers.forEach((l, i) => {
    const z = l.base * FT, tint = hi === i ? [1, 0.70, 0.46] : l.cover === 'OVC' ? [0.93, 0.95, 0.97] : [1, 1, 1];
    if (box) { const W = box.u1 - box.u0, at = 300; for (const [id, a, b, flip] of PARTS[l.cover] || []) { const j = l.cover === 'OVC' || l.cover === 'BKN' ? 0 : (i * 0.23) % 0.4, w = (b - a) * W * (/^cu/.test(id) ? 1.18 : 1), t = l.cover === 'OVC' ? Math.max(2, Math.round(w / 3000)) : 1; out.push({ id: l.cb && /^cu/.test(id) ? 'cu6' : id, only: 'side', turn: 'E', e: at - 700 - i, n: box.u0 + ((a + b) / 2 + j) * W, z, w, tile: t, sy: (l.thick ? l.thick / 0.55 : l.cb ? 1.7 : 1) / box.exag, tint, flip, soft: t > 1 ? 0 : undefined }); } }
    const dark = layers.slice(i + 1).some((x) => x.cover === 'BKN' || x.cover === 'OVC') ? 0.86 : 1, st = tint.map((x) => x * dark * (l.cb ? 0.8 : 1));
    if (l.cover !== 'FEW') out.push({ under: l.cover, only: 'seat', z, seed: 3.7 * i + 1.3, size: l.cover === 'OVC' ? 2600 : 1700, tint: hi === i ? [1, 0.74, 0.52] : st });
    if (l.cover !== 'OVC') RING.slice(0, { FEW: 3, SCT: 6, BKN: 9 }[l.cover]).forEach(([az, d], k) => { const a = (az + i * 7) * Math.PI / 180, id = l.cb && k === 1 ? null : ['cu2', 'cu1', 'cu3', 'cu4', 'cu2', 'cu6', 'cu3', 'cu1', 'cu4'][k]; out.push({ ...(id ? { id } : { fr: 42 }), only: 'seat', turn: 'cam', e: Math.sin(a) * d, n: Math.cos(a) * d, z, w: (id ? 3000 : 9000) * (0.8 + 0.12 * (k % 4)), sy: 0.8, flip: k % 2 > 0, tint: st, shade: 0.12, fogMax: 0.8 }); });
  });
  return out;
}
