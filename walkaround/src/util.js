import * as THREE from 'three';

// Airplane coordinates: x = -station (nose at +x), y = height above ramp, z = lateral (+ right, - left / pilot side).
// Stations ("s") are meters aft of the spinner tip. All sizes in meters.
export const P = (s, y, z) => new THREE.Vector3(-s, y, z);

export function rng(seed) { let a = seed | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// Monotone cubic (Fritsch-Carlson) interpolation through (xs, ys).
export function pchip(xs, ys) {
  const n = xs.length, d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (3 * (xs[i + 1] - xs[i - 1])) / ((2 * xs[i + 1] - xs[i] - xs[i - 1]) / d[i - 1] + (xs[i + 1] + xs[i] - 2 * xs[i - 1]) / d[i]);
  return (x) => {
    if (x <= xs[0]) return ys[0]; if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}

export function canvasTex(w, h, draw, { srgb = true, repeat = false, aniso = 8 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.userData.canvas = c; t.userData.ctx = g; return t;
}

// ---- rounded convex polygons (used for the door, windows and their matching cutouts) ----
// A shape is an inner convex polygon (counter-clockwise in its 2D plane) grown by radius r.
export function sdPoly(poly, p) {
  let d = Infinity, sgn = 1;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i++) {
    const vi = poly[i], vj = poly[j], ex = vj[0] - vi[0], ey = vj[1] - vi[1], wx = p[0] - vi[0], wy = p[1] - vi[1];
    const t = Math.max(0, Math.min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey))), bx = wx - ex * t, by = wy - ey * t;
    d = Math.min(d, bx * bx + by * by);
    const c1 = p[1] >= vi[1], c2 = p[1] < vj[1], c3 = ex * wy > ey * wx;
    if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) sgn = -sgn;
  }
  return sgn * Math.sqrt(d);
}
// Outline of the grown polygon as a closed list of 2D points.
export function outline(poly, r, perArc = 10, step = 0.012) { return densify(outlineRaw(poly, r, perArc), step); }
export function densify(pts, step) {
  const out = [];
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(d / step)); for (let k = 0; k < n; k++) out.push([a[0] + (b[0] - a[0]) * (k / n), a[1] + (b[1] - a[1]) * (k / n)]); }
  return out;
}
function outlineRaw(poly, r, perArc) {
  const out = [], n = poly.length;
  for (let i = 0; i < n; i++) {
    const a = poly[(i - 1 + n) % n], b = poly[i], c = poly[(i + 1) % n];
    const n1 = norm2([b[1] - a[1], -(b[0] - a[0])]), n2 = norm2([c[1] - b[1], -(c[0] - b[0])]);
    let a1 = Math.atan2(n1[1], n1[0]), a2 = Math.atan2(n2[1], n2[0]);
    while (a2 < a1) a2 += Math.PI * 2;
    for (let k = 0; k <= perArc; k++) { const t = a1 + (a2 - a1) * (k / perArc); out.push([b[0] + Math.cos(t) * r, b[1] + Math.sin(t) * r]); }
  }
  return out;
}
const norm2 = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
// Signed area > 0 means counter-clockwise.
export function ccw(poly) { let a = 0; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; a += p[0] * q[1] - q[0] * p[1]; } return a > 0 ? poly : poly.slice().reverse(); }
// Closest point inside the grown shape.
export function clampToShape(poly, r, p) {
  if (sdPoly(poly, p) <= r) return p;
  let best = null, bd = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i++) {
    const vi = poly[i], vj = poly[j], ex = vj[0] - vi[0], ey = vj[1] - vi[1];
    const t = Math.max(0, Math.min(1, ((p[0] - vi[0]) * ex + (p[1] - vi[1]) * ey) / (ex * ex + ey * ey)));
    const q = [vi[0] + ex * t, vi[1] + ey * t], dd = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (dd < bd) { bd = dd; best = q; }
  }
  const k = r / bd; return [best[0] + (p[0] - best[0]) * k, best[1] + (p[1] - best[1]) * k];
}
export function bounds(poly, r) { let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const [x, y] of poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [x0 - r, x1 + r, y0 - r, y1 + r]; }

// Grid patch over a rounded shape, mapped to 3D by fn(u, v) -> Vector3. Points outside the shape are pulled onto its edge.
export function shapePatch(shape, fn, nu = 28, nv = 22) {
  const [u0, u1, v0, v1] = bounds(shape.poly, shape.r), pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const p = clampToShape(shape.poly, shape.r, [u0 + (u1 - u0) * i / nu, v0 + (v1 - v0) * j / nv]);
    const v = fn(p[0], p[1]); pos.push(v.x, v.y, v.z); uv.push((p[0] - u0) / (u1 - u0), (p[1] - v0) / (v1 - v0));
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// Strip joining two 3D mappings of the same 2D outline (gives doors and window frames their thickness).
export function outlineStrip(pts, fa, fb) {
  const pos = [], idx = [], n = pts.length;
  for (const [u, v] of pts) { const a = fa(u, v), b = fb(u, v); pos.push(a.x, a.y, a.z, b.x, b.y, b.z); }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = i * 2, b = a + 1, c = j * 2, d = c + 1; idx.push(a, b, c, c, b, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// Rounded trim around an opening. fa maps the outline onto the outer skin, fb onto the inside wall. A soft rectangular
// cross-section is swept around the outline: it fills the gap between skin and wall, laps a little over the inside wall
// and the opening edge, and stands proud of the wall so the frame reads as a solid post.
export function sweepTrim(pts, fa, fb, { width = 0.018, overhang = 0.006, lip = 0.01, n = 2.8, seg = 16 } = {}) {
  const N = pts.length, A = pts.map(([u, v]) => fa(u, v)), B = pts.map(([u, v]) => fb(u, v));
  const cen = B.reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(N);
  const pos = [], idx = [];
  for (let i = 0; i < N; i++) {
    const a = A[i], b = B[i], D = b.clone().sub(a), depth = D.length(); D.normalize();
    const T = B[(i + 1) % N].clone().sub(B[(i - 1 + N) % N]).normalize();
    const O = new THREE.Vector3().crossVectors(T, D).normalize(); if (O.dot(b.clone().sub(cen)) < 0) O.negate();
    const dc = (depth + lip - 0.003) / 2, hd = (depth + lip + 0.003) / 2, oc = (width - overhang) / 2, ho = (width + overhang) / 2;
    for (let k = 0; k < seg; k++) {
      const th = (k / seg) * Math.PI * 2, c = Math.cos(th), s = Math.sin(th);
      const o = oc + ho * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), d = dc + hd * Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
      const p = a.clone().addScaledVector(O, o).addScaledVector(D, d); pos.push(p.x, p.y, p.z);
    }
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < seg; k++) { const a = i * seg + k, b = i * seg + ((k + 1) % seg), c = ((i + 1) % N) * seg + k, d = ((i + 1) % N) * seg + ((k + 1) % seg); idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export function tubeAlong(pts3, radius, material, closed = true) {
  const curve = new THREE.CatmullRomCurve3(pts3, closed, 'centripetal');
  return new THREE.Mesh(new THREE.TubeGeometry(curve, Math.min(1400, Math.max(24, pts3.length * 2)), radius, 6, closed), material);
}

// Cut holes in a material with a signed-distance test per fragment, so edges stay perfectly smooth.
// shapes: [{ poly, r, plane: 'side' | 'top', side: -1 | 1 | 0, minAbsZ, minY }]
let cutId = 0;
export function applyCuts(material, shapes, { extra = '', extraUniforms = {}, clip = '', clipJS = null } = {}) {
  const MAXS = 8, MAXV = 8, id = ++cutId;
  const polys = [], counts = [], radii = [], modes = [];
  for (let k = 0; k < MAXS; k++) {
    const s = shapes[k];
    for (let v = 0; v < MAXV; v++) polys.push(s && s.poly[v] ? new THREE.Vector2(...s.poly[v]) : new THREE.Vector2());
    counts.push(s ? s.poly.length : 0); radii.push(s ? s.r : 0);
    modes.push(s ? new THREE.Vector4(s.plane === 'top' ? 1 : s.plane === 'front' ? 2 : 0, s.side || 0, s.minAbsZ || s.maxS || 0, s.minY ?? -99) : new THREE.Vector4());
  }
  const uniforms = { uPoly: { value: polys }, uCount: { value: counts }, uR: { value: radii }, uMode: { value: modes }, ...extraUniforms };
  const glsl = `
    varying vec3 vObjPos;
    uniform vec2 uPoly[${MAXS * MAXV}]; uniform int uCount[${MAXS}]; uniform float uR[${MAXS}]; uniform vec4 uMode[${MAXS}];
    float sdPolyC(int k, vec2 p) {
      int n = uCount[k]; float d = 1e9; float s = 1.0;
      for (int i = 0; i < ${MAXV}; i++) {
        if (i >= n) break;
        int j = i == 0 ? n - 1 : i - 1;
        vec2 vi = uPoly[k * ${MAXV} + i], vj = uPoly[k * ${MAXV} + j];
        vec2 e = vj - vi, w = p - vi; vec2 b = w - e * clamp(dot(w, e) / dot(e, e), 0.0, 1.0);
        d = min(d, dot(b, b));
        bvec3 c = bvec3(p.y >= vi.y, p.y < vj.y, e.x * w.y > e.y * w.x);
        if (all(c) || all(not(c))) s *= -1.0;
      }
      return s * sqrt(d);
    }
    bool inCut(vec3 q) {
      float st = -q.x;
      for (int k = 0; k < ${MAXS}; k++) {
        if (uCount[k] == 0) continue;
        vec4 m = uMode[k];
        if (m.x < 0.5) { if (m.y != 0.0 && sign(q.z) != m.y) continue; if (abs(q.z) < m.z) continue; if (sdPolyC(k, vec2(st, q.y)) < uR[k]) return true; }
        else if (m.x < 1.5) { if (q.y < m.w) continue; if (sdPolyC(k, vec2(st, q.z)) < uR[k]) return true; }
        else { if (st > m.z) continue; if (sdPolyC(k, vec2(q.z, q.y)) < uR[k]) return true; }
      }
      return false;
    }`;
  const patch = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = 'varying vec3 vObjPos;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vObjPos = position;');
    shader.fragmentShader = glsl + '\n' + shader.fragmentShader.replace('void main() {', 'void main() {\n if (inCut(vObjPos)) discard;' + (clip ? `\n if (${clip}) discard;` : ''));
    if (extra) shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + extra);
    // an extra block may declare wearR / wearC to roughen the paint and dull its clear coat where it is worn or dirty
    if (extra.includes('wearR')) shader.fragmentShader = shader.fragmentShader
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor + wearR, 0.0, 1.0);')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n #ifdef USE_CLEARCOAT\n material.clearcoat *= 1.0 - wearC;\n #endif');
  };
  material.onBeforeCompile = patch; material.customProgramCacheKey = () => 'cut' + id;
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  depth.onBeforeCompile = patch; depth.customProgramCacheKey = () => 'cutd' + id;
  material.userData.depth = depth; material.userData.uniforms = uniforms; material.userData.shapes = shapes; material.userData.clipJS = clipJS;
  return material;
}
export function withCuts(mesh) { if (mesh.material.userData.depth) mesh.customDepthMaterial = mesh.material.userData.depth; mesh.castShadow = true; mesh.receiveShadow = true; return mesh; }

export const ease = { inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2), out: (t) => 1 - (1 - t) ** 3, inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2 };
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const deg = Math.PI / 180;

export function inCut(shapes, q, clipJS) {
  if (clipJS && clipJS(q)) return true;
  const st = -q.x;
  for (const s of shapes) {
    if (s.plane === 'top') { if (q.y < (s.minY ?? -99)) continue; if (sdPoly(s.poly, [st, q.z]) < s.r) return true; }
    else if (s.plane === 'front') { if (st > s.maxS) continue; if (sdPoly(s.poly, [q.z, q.y]) < s.r) return true; }
    else { if (s.side && Math.sign(q.z) !== s.side) continue; if (Math.abs(q.z) < (s.minAbsZ || 0)) continue; if (sdPoly(s.poly, [st, q.y]) < s.r) return true; }
  }
  return false;
}
