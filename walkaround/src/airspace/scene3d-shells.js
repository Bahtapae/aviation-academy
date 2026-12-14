// Section 8, the 3D airspace scene: the airspace itself. Every element of region.json becomes one see-through object
// (its faces, its bright rim lines, its footprint on the ground), so it can be picked, lit up or dimmed by its id.
//   Class B and C: stacks of rings ("upside-down wedding cakes"). Only the faces you could touch from outside are
//   drawn: each layer's floor, the step walls between floors, the outer wall and the top. The hidden wall between two
//   layers appears only when one layer is lit on its own.
//   Class D: a cylinder with dashed rims. Class E to the surface: the same footprint, fading upward.
//   Class E floors: sheets that follow the ground 700 ft (inside the transition areas) or 1,200 ft above it. Class G
//   is the space underneath. The far cut sides of the block show the same layers in cross-section.
//   Special use airspace: hatched prisms. The TFR: a red cylinder.
import * as THREE from 'three';
import { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { BOUNDS, AIRSPACE, STYLE, outline, heightGrid, eFloorAgl, D2R } from './geo.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const LAYER_OF = { B: 'b', C: 'c', D: 'd', ESFC: 'esfc', E700: 'e', E1200: 'e', G: 'g', A: 'a', VEIL: 'veil', R: 'sua', P: 'sua', MOA: 'sua', ALERT: 'sua', TFR: 'tfr' };
const TOP_FT = 21500;                                    // how high the cut sides are drawn (Class A starts at 18,000)
const E_SHOW_FT = 6000;                                  // how high a "Class E to the surface" wall is drawn before it has faded out

// ---------------------------------------------------------------- materials
const VERT = `varying vec3 vN; varying vec3 vV; varying vec2 vUv; varying vec2 vW; attribute vec2 aW;
  void main(){ vUv = uv; vW = aW; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`;
// one glassy face: brighter where it turns away from the eye; hatch: diagonal stripes (special use airspace);
// fade: thins out toward the top (Class E that goes on up); grid: fine rings on a floor so its underside reads as a surface
function glass(color, opacity, { hatch = 0, fade = 0, grid = 0 } = {}) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
    uniforms: { uColor: { value: new THREE.Color(color) }, uOpacity: { value: opacity }, uGain: { value: 1 }, uHatch: { value: hatch }, uFade: { value: fade }, uGrid: { value: grid }, uPulse: { value: 0 } },
    vertexShader: VERT,
    fragmentShader: `uniform vec3 uColor; uniform float uOpacity, uGain, uHatch, uFade, uGrid, uPulse; varying vec3 vN; varying vec3 vV; varying vec2 vUv; varying vec2 vW;
      void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); float a = uOpacity * (0.6 + 1.25 * f * f);
        if (uHatch > 0.0) { float h = (vW.x + vW.y) * uHatch, w = fwidth(h) * 1.2; float s = smoothstep(0.5 - w, 0.5 + w, abs(fract(h) - 0.5) * 2.0); a *= 0.45 + 1.15 * s; }
        if (uGrid > 0.0) { float h = vW.x * uGrid, w = fwidth(h) * 1.5; a *= 1.0 + 0.9 * (1.0 - smoothstep(0.0, w, abs(fract(h) - 0.5))); }
        if (uFade > 0.0) a *= pow(1.0 - vUv.y, 1.35);
        a *= uGain * (1.0 + uPulse);
        gl_FragColor = vec4(uColor * (1.0 + 0.5 * f), clamp(a, 0.0, 0.92));
        #include <colorspace_fragment>
      }` });
}
// a band lying on the ground along a boundary: mode 0 a soft vignette (hard outer edge, fading inward), mode 1 hatching
function bandMat(color, mode) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6,
    uniforms: { uColor: { value: new THREE.Color(color) }, uGain: { value: 1 }, uMode: { value: mode } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 uColor; uniform float uGain, uMode; varying vec2 vUv;
      void main(){ float a; if (uMode < 0.5) a = 0.42 * pow(1.0 - vUv.y, 1.7);
        else { float h = vUv.x * 5.0 + vUv.y * 1.1, w = fwidth(h) * 1.2; a = 0.6 * smoothstep(0.62 - w, 0.62 + w, abs(fract(h) - 0.5) * 2.0) * (1.0 - smoothstep(0.6, 1.0, vUv.y)); }
        gl_FragColor = vec4(uColor, clamp(a * uGain, 0.0, 1.0));
        #include <colorspace_fragment>
      }` });
}
const lineMat = (color, width, opacity, dash) => { const m = new LineMaterial({ color, linewidth: width, transparent: true, opacity, depthWrite: false, toneMapped: false, dashed: !!dash });
  if (dash) { m.dashSize = dash[0]; m.gapSize = dash[1]; } return m; };

// ---------------------------------------------------------------- geometry
const ring = (cx, cy, r, n = 128) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const ccw = (pts) => { let s = 0; for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length]; s += x1 * y2 - x2 * y1; } return s < 0 ? pts.slice().reverse() : pts; };
// more points on a polyline, so a line laid on the ground follows it
function densify(pts, step, closed = true) { const out = [], n = pts.length, m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % n], k = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / step)); for (let j = 0; j < k; j++) out.push([ax + (bx - ax) * j / k, ay + (by - ay) * j / k]); }
  if (!closed) out.push(pts[n - 1].slice()); return out; }
const val = (v, x, y) => (typeof v === 'function' ? v(x, y) : v);
// a wall standing on a polyline, from bot to top (world units, or functions of the place)
function wallGeo(pts, bot, top, closed = true) {
  const n = pts.length, m = closed ? n + 1 : n, pos = [], nor = [], uv = [], aw = [], idx = []; let run = 0;
  for (let i = 0; i < m; i++) { const p = pts[i % n], a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
    let dx = b[0] - a[0], dy = b[1] - a[1]; if (!closed && i === 0) { dx = b[0] - p[0]; dy = b[1] - p[1]; } if (!closed && i === n - 1) { dx = p[0] - a[0]; dy = p[1] - a[1]; }
    const l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l, y0 = val(bot, p[0], p[1]), y1 = val(top, p[0], p[1]);
    if (i) run += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
    pos.push(p[0], y0, -p[1], p[0], y1, -p[1]); nor.push(nx, 0, -ny, nx, 0, -ny); uv.push(i / (m - 1), 0, i / (m - 1), 1); aw.push(run, 0, run, y1 - y0);
    if (i) { const o = (i - 1) * 2; idx.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aW', new THREE.Float32BufferAttribute(aw, 2)); g.setIndex(idx); return g;
}
// a flat face at one height: an outline, with an optional hole (aW.x: distance from the centre, for the floor's fine rings)
function capGeo(pts, y, hole = null, centre = null) {
  const sh = new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1]))); if (hole) sh.holes.push(new THREE.Path(hole.slice().reverse().map((p) => new THREE.Vector2(p[0], p[1]))));
  const g = new THREE.ShapeGeometry(sh), p = g.attributes.position, aw = new Float32Array(p.count * 2), nor = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), yy = p.getY(i); p.setXYZ(i, x, y, -yy); nor[i * 3 + 1] = 1; aw[i * 2] = centre ? Math.hypot(x - centre[0], yy - centre[1]) : x; aw[i * 2 + 1] = 0; }
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('aW', new THREE.BufferAttribute(aw, 2)); p.needsUpdate = true; return g;
}
// a band on the ground, inward of a counter-clockwise outline
function bandGeo(pts, width, yAt, closed = true) {
  const n = pts.length, m = closed ? n + 1 : n, pos = [], uv = [], idx = []; let run = 0;
  for (let i = 0; i < m; i++) { const p = pts[i % n], a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n]; let dx = b[0] - a[0], dy = b[1] - a[1]; if (!closed && i === 0) { dx = b[0] - p[0]; dy = b[1] - p[1]; } if (!closed && i === n - 1) { dx = p[0] - a[0]; dy = p[1] - a[1]; }
    const l = Math.hypot(dx, dy) || 1, qx = p[0] - dy / l * width, qy = p[1] + dx / l * width;
    if (i) run += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
    pos.push(p[0], yAt(p[0], p[1]), -p[1], qx, yAt(qx, qy), -qy); uv.push(run, 0, run, 1);
    if (i) { const o = (i - 1) * 2; idx.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
function fatLine(pts3, mat, closed) { const a = []; for (const p of pts3) a.push(p[0], p[1], p[2]); if (closed) a.push(pts3[0][0], pts3[0][1], pts3[0][2]);
  const g = new LineGeometry(); g.setPositions(a); const l = new Line2(g, mat); l.computeLineDistances(); l.frustumCulled = false; return l; }
// the parts of a polyline that lie inside the region
function inBounds(pts, closed = true) { const [x0, y0, x1, y1] = BOUNDS, ok = (p) => p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1, runs = []; let cur = null;
  const n = pts.length; let start = 0; if (closed) { for (let i = 0; i < n; i++) if (!ok(pts[i])) { start = i; break; } }
  for (let k = 0; k <= n; k++) { const p = pts[(start + k) % n]; if (ok(p)) { (cur ||= []).push(p); } else if (cur) { runs.push(cur); cur = null; } if (!closed && k === n - 1) break; }
  if (cur) runs.push(cur); return runs.filter((r) => r.length > 1); }

// ---------------------------------------------------------------- the build
// U: feet to world units. groundU(x, y): the land's height in world units. Returns the group, the elements by id,
// what can be picked, and the functions that move it (see scene3d.js).
export function buildAirspace({ U, groundU }) {
  const root = new THREE.Group(); root.name = 'airspace';
  const els = new Map(), pick = [], G = heightGrid(0.25);
  const lift = (dy) => (x, y) => groundU(x, y) + dy;
  const add = (el, obj, base, o = {}) => { el.group.add(obj); el.parts.push({ obj, base, ...o }); return obj; };
  const face = (el, geo, mat, order, o = {}) => { const m = new THREE.Mesh(geo, mat); m.renderOrder = order; m.userData.id = el.id; if (!o.solo && !o.nopick) { m.userData.pri = o.pri || 0; pick.push(m); } return add(el, m, mat.uniforms.uOpacity.value, { fill: true, ...o }); };
  const line = (el, pts3, color, width, opacity, o = {}) => { const m = lineMat(color, width, opacity, o.dash); const l = fatLine(pts3, m, o.closed !== false); l.renderOrder = o.order || 1000; return add(el, l, opacity, { line: true, width, ...o }); };
  const at = (pts, y) => pts.map((p) => [p[0], val(y, p[0], p[1]), -p[1]]);
  const mk = (a) => { const el = { id: a.id, a, kind: a.kind, layer: LAYER_OF[a.kind], group: new THREE.Group(), parts: [], em: 0, emT: 0, solo: 0, soloT: 0, tags: [] }; el.group.name = a.id; root.add(el.group); els.set(a.id, el); return el; };
  const say = (lim, what) => (lim.ref === 'SFC' ? `${what}: the surface` : lim.ft === 17999 ? `${what}: up to 18,000 ft MSL` : lim.ref === 'AGL' ? `${what}: ${lim.ft.toLocaleString('en-US')} ft above the ground` : `${what}: ${lim.ft.toLocaleString('en-US')} ft MSL`);
  const tag = (el, x, y, yU, text, what) => el.tags.push({ pos: new THREE.Vector3(x, yU, -y), text, what });

  // ---- Class B and Class C: the stacks
  for (const grp of ['b', 'c']) {
    const rings = AIRSPACE.filter((a) => a.group === grp).sort((p, q) => p.shape.r1 - q.shape.r1); if (!rings.length) continue;
    const col = STYLE[rings[0].kind].glow, { cx, cy } = rings[0].shape, top = U(rings[0].ceil.ft), tb = grp === 'b' ? 236 : 222;
    rings.forEach((a, i) => {
      const el = mk(a), s = a.shape, sfc = a.floor.ref === 'SFC', fl = sfc ? null : U(a.floor.ft), next = rings[i + 1], outer = ring(cx, cy, s.r1), inner = s.r0 > 0 ? ring(cx, cy, s.r0) : null;
      const wallTop = next ? U(next.floor.ft) : top;
      face(el, wallGeo(outer, sfc ? lift(0) : fl, wallTop), glass(col, 0.13), 12);                               // the wall you see from outside
      if (!sfc) face(el, capGeo(outer, fl, inner, [cx, cy]), glass(col, 0.2), 13);                    // its floor
      face(el, capGeo(outer, top, inner), glass(col, 0.06), 16);                                                  // its part of the flat top
      if (next) { face(el, wallGeo(outer, wallTop, top), glass(col, 0.1), 12, { solo: true });                    // the hidden wall it shares with the next layer out
        line(el, at(outer, top), col, 1.4, 0.8, { solo: true }); }
      if (inner && !sfc) { const prev = rings[i - 1]; if (prev) { face(el, wallGeo(inner, fl, top), glass(col, 0.1), 12, { solo: true }); } }
      // rims: the floor's edges, and the top's outer edge
      if (!sfc) { line(el, at(outer, fl), col, 2, 0.95); if (inner) line(el, at(inner, fl), col, 2, 0.95); }
      if (!next) line(el, at(outer, top), col, 2.2, 1);
      line(el, at(densify(outer, 0.3), lift(0.07)), col, sfc ? 2.2 : 1.6, sfc ? 0.95 : 0.7, { foot: true });       // where it stands on the chart
      const b = tb * D2R, rm = sfc ? s.r1 * 0.55 : (s.r0 + s.r1) / 2, tx = cx + rm * Math.sin(b), ty = cy + rm * Math.cos(b);
      tag(el, tx, ty, sfc ? groundU(tx, ty) : fl, say(a.floor, 'Floor'), 'floor');
      tag(el, cx + s.r1 * Math.sin(b + 1.9), cy + s.r1 * Math.cos(b + 1.9), top, say(a.ceil, 'Top'), 'ceil');
    });
  }

  // ---- everything else, one by one
  const eKeys = AIRSPACE.filter((a) => a.kind === 'E700'), sfcAreas = AIRSPACE.filter((a) => ['B', 'C', 'D', 'ESFC'].includes(a.kind) && a.floor.ref === 'SFC');
  const K1 = eKeys.map((a) => new THREE.Vector4(a.shape.cx, a.shape.cy, a.shape.r, a.shape.type === 'keyhole' ? a.shape.len : 0));
  const K2 = eKeys.map((a) => { const b = (a.shape.brg || 0) * D2R; return new THREE.Vector4(Math.sin(b), Math.cos(b), a.shape.half || 0, 1); });
  const SF = sfcAreas.map((a) => new THREE.Vector3(a.shape.cx, a.shape.cy, a.shape.r1 ?? a.shape.r));
  // a sheet that follows the ground at a height above it. mode 0: outside every transition area (1,200 ft); mode 1: inside transition area uIdx (700 ft)
  const sheetMat = (color, mode, idx, fill, lines) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
    defines: { NK: K1.length, NS: SF.length },
    uniforms: { uColor: { value: new THREE.Color(color) }, uTint: { value: new THREE.Color(STYLE.G.glow) }, uMix: { value: 0 }, uGain: { value: 1 }, uFill: { value: fill }, uLines: { value: lines }, uMode: { value: mode }, uIdx: { value: idx }, uK1: { value: K1 }, uK2: { value: K2 }, uS: { value: SF } },
    vertexShader: 'attribute vec2 aP; varying vec2 vP; varying vec3 vV; varying vec3 vUp; void main(){ vP = aP; vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = -mv.xyz; vUp = normalMatrix * vec3(0.0, 1.0, 0.0); gl_Position = projectionMatrix * mv; }',
    fragmentShader: `uniform vec3 uColor, uTint; uniform float uMix, uGain, uFill, uLines; uniform int uMode, uIdx; uniform vec4 uK1[NK]; uniform vec4 uK2[NK]; uniform vec3 uS[NS]; varying vec2 vP; varying vec3 vV; varying vec3 vUp;
      float key(vec2 p, vec4 a, vec4 b){ vec2 d = p - a.xy; float dc = a.z - length(d); if (a.w <= 0.0) return dc; float al = dot(d, b.xy), ac = abs(dot(d, vec2(b.y, -b.x))); return max(dc, min(min(al, a.w - al), b.z - ac)); }
      float aa(float d){ float w = fwidth(d) * 1.2 + 1e-5; return smoothstep(-w, w, d); }
      void main(){ float m = 1.0;
        for (int i = 0; i < NK; i++) { float k = aa(key(vP, uK1[i], uK2[i])); if (uMode == 0) m *= 1.0 - k; else if (i == uIdx) m *= k; }
        for (int i = 0; i < NS; i++) m *= 1.0 - aa(uS[i].z - length(vP - uS[i].xy));
        if (m < 0.004) discard;
        vec2 c = vP / 2.0, g = abs(fract(c - 0.5) - 0.5) / (fwidth(c) * 1.3); float ln = 1.0 - min(min(g.x, g.y), 1.0);
        float f = 1.0 - abs(dot(normalize(vUp), normalize(vV)));
        float a = (uFill + uLines * ln) * (0.75 + 1.6 * f * f) * m * uGain;
        gl_FragColor = vec4(mix(uColor, uTint, uMix), clamp(a, 0.0, 0.9));
        #include <colorspace_fragment>
      }` });
  // the sheet's mesh over a box of the region, on a half-mile grid, never lower than the land under it
  const sheetGeo = (bx0, by0, bx1, by1, agl) => { const st = 0.5, [X0, Y0, X1, Y1] = BOUNDS; bx0 = Math.max(X0, Math.floor(bx0 / st) * st); by0 = Math.max(Y0, Math.floor(by0 / st) * st); bx1 = Math.min(X1, Math.ceil(bx1 / st) * st); by1 = Math.min(Y1, Math.ceil(by1 / st) * st);
    const nx = Math.round((bx1 - bx0) / st) + 1, ny = Math.round((by1 - by0) / st) + 1, pos = new Float32Array(nx * ny * 3), ap = new Float32Array(nx * ny * 2), idx = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = bx0 + i * st, y = by0 + j * st, o = j * nx + i; let e = G.sample(x, y); for (const [dx, dy] of [[0.25, 0], [-0.25, 0], [0, 0.25], [0, -0.25]]) e = Math.max(e, G.sample(clamp(x + dx, X0, X1), clamp(y + dy, Y0, Y1)));
      pos[o * 3] = x; pos[o * 3 + 1] = U(e + agl); pos[o * 3 + 2] = -y; ap[o * 2] = x; ap[o * 2 + 1] = y; }
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i; idx.push(a, a + 1, a + nx, a + 1, a + nx + 1, a + nx); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aP', new THREE.BufferAttribute(ap, 2)); g.setIndex(idx); return g; };
  const prism = (el, a, col, o) => {                                                        // a hatched box of special use airspace, or the TFR
    const pts = ccw(outline(a.shape, 96)), dense = densify(pts, 0.3), sfc = a.floor.ref === 'SFC', top = U(a.ceil.ft === 17999 ? 18000 : a.ceil.ft), bot = sfc ? lift(0) : U(a.floor.ft);
    face(el, wallGeo(dense, bot, top), glass(col, o.wall, { hatch: o.hatch || 0 }), 10);
    face(el, capGeo(pts, top), glass(col, o.top), 15);
    if (!sfc) { face(el, capGeo(pts, bot), glass(col, o.floor || o.top * 2.5), 11); line(el, at(pts, bot), col, 1.8, 0.9); }
    line(el, at(pts, top), col, o.rim || 1.8, 0.9, { pulse: o.pulse });
    line(el, at(dense, lift(0.08)), col, 1.8, 0.95, { foot: true });
    if (o.hatch) { const b = new THREE.Mesh(bandGeo(dense, o.band || 0.45, lift(0.07)), bandMat(col, 1)); b.renderOrder = 4; add(el, b, 1, { band: true, foot: true }); }
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), cx2 = (Math.min(...xs) + Math.max(...xs)) / 2, cy2 = (Math.min(...ys) + Math.max(...ys)) / 2, sw = pts.reduce((b2, p) => (p[0] + p[1] < b2[0] + b2[1] ? p : b2), pts[0]);
    tag(el, sw[0], sw[1], sfc ? groundU(sw[0], sw[1]) : bot, say(a.floor, 'Floor'), 'floor'); tag(el, sw[0], sw[1], top, say(a.ceil, 'Top'), 'ceil');
    el.centre = [cx2, cy2];
  };
  for (const a of AIRSPACE) {
    if (a.group === 'b' || a.group === 'c') continue;
    const el = mk(a), s = a.shape, col = STYLE[a.kind].glow;
    if (a.kind === 'D') {
      // open: a blue cylinder with a lid, dashed rims. closed: the same footprint as Class E to the surface, magenta, fading upward
      const c = ring(s.cx, s.cy, s.r), dense = densify(c, 0.25), top = U(a.ceil.ft), ecol = STYLE.ESFC.glow, eTop = (x, y) => groundU(x, y) + U(E_SHOW_FT);
      face(el, wallGeo(dense, lift(0), top), glass(col, 0.24), 12, { when: 'open' });
      face(el, capGeo(c, top), glass(col, 0.13), 16, { when: 'open' });
      line(el, at(c, top), col, 2.2, 1, { dash: [0.62, 0.42], when: 'open' });
      line(el, at(dense, lift(0.07)), col, 2.2, 1, { dash: [0.62, 0.42], foot: true, when: 'open' });
      face(el, wallGeo(dense, lift(0), eTop), glass(ecol, 0.3, { fade: 1 }), 12, { when: 'closed' });
      line(el, at(dense, lift(0.07)), ecol, 2.2, 1, { dash: [0.62, 0.42], foot: true, when: 'closed' });
      line(el, at(dense, lift(U(700))), ecol, 1.2, 0.5, { dash: [0.62, 0.42], when: 'closed' });
      const tx = s.cx - s.r * 0.72, ty = s.cy - s.r * 0.72;
      tag(el, tx, ty, groundU(tx, ty), 'Floor: the surface', 'floor'); tag(el, tx, ty, top, say(a.ceil, 'Top'), 'ceil');
    } else if (a.kind === 'ESFC') {
      const c = ring(s.cx, s.cy, s.r), dense = densify(c, 0.25), eTop = (x, y) => groundU(x, y) + U(E_SHOW_FT);
      face(el, wallGeo(dense, lift(0), eTop), glass(col, 0.3, { fade: 1 }), 12);
      line(el, at(dense, lift(0.07)), col, 2.2, 1, { dash: [0.62, 0.42], foot: true });
      line(el, at(dense, lift(U(700))), col, 1.2, 0.5, { dash: [0.62, 0.42] });
      const tx = s.cx - s.r * 0.72, ty = s.cy - s.r * 0.72; tag(el, tx, ty, groundU(tx, ty), 'Floor: the surface', 'floor');
    } else if (a.kind === 'E700') {
      const pts = ccw(outline(s, 96)), dense = densify(pts, 0.3), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), idx = eKeys.indexOf(a);
      const sh = new THREE.Mesh(sheetGeo(Math.min(...xs) - 0.5, Math.min(...ys) - 0.5, Math.max(...xs) + 0.5, Math.max(...ys) + 0.5, 700), sheetMat(col, 1, idx, 0.045, 0.15)); sh.renderOrder = 6; sh.userData.sheet = a.id; add(el, sh, 1, { sheet: true });
      face(el, wallGeo(dense, lift(U(700)), lift(U(1200))), glass(col, 0.16), 7, { nopick: true });           // the step up to 1,200 ft
      line(el, at(dense, lift(U(700))), col, 1.3, 0.75);
      const band = new THREE.Mesh(bandGeo(dense, 1.25, lift(0.06)), bandMat(STYLE.E700.glow, 0)); band.renderOrder = 4; add(el, band, 1, { band: true, foot: true });
      const tx = s.cx - s.r * 0.7, ty = s.cy - s.r * 0.7; tag(el, tx, ty, groundU(tx, ty) + U(700), say(a.floor, 'Floor'), 'floor'); el.centre = [s.cx, s.cy];
    } else if (a.kind === 'E1200') {
      const [x0, y0, x1, y1] = BOUNDS, sh = new THREE.Mesh(sheetGeo(x0, y0, x1, y1, 1200), sheetMat(col, 0, 0, 0.03, 0.09)); sh.renderOrder = 5; sh.userData.sheet = a.id; add(el, sh, 1, { sheet: true });
      tag(el, -34, -8.5, groundU(-34, -8.5) + U(1200), say(a.floor, 'Floor'), 'floor');
    } else if (a.kind === 'A') {
      const [x0, y0, x1, y1] = BOUNDS, r = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], y = U(18000);
      face(el, capGeo(r, y), glass(col, 0.03), 2000, { pri: 3 }); line(el, at(r, y), col, 1.6, 0.45, { order: 2001 });
      tag(el, x0 + 6, y1 - 6, y, 'Floor: 18,000 ft MSL', 'floor');
    } else if (a.kind === 'VEIL') {
      // a ring on the ground 30 NM from the Class B airport and a barely-there wall up to 10,000 ft (only the part inside the region)
      for (const run of inBounds(densify(ring(s.cx, s.cy, s.r, 180), 0.3))) { const top = U(a.ceil.ft);
        face(el, wallGeo(run, lift(0), top, false), glass(col, 0.028), 8, { pri: 1 });
        line(el, at(run, top), col, 1.1, 0.4, { closed: false }); line(el, at(run, lift(0.07)), col, 1.5, 0.85, { closed: false, foot: true }); }
      const b = (a.labelBrg || 300) * D2R, tx = s.cx + s.r * Math.sin(b), ty = s.cy + s.r * Math.cos(b); tag(el, tx, ty, U(a.ceil.ft), say(a.ceil, 'Top'), 'ceil'); el.centre = [tx, ty];
    } else if (a.kind === 'R') prism(el, a, col, { wall: 0.2, top: 0.05, hatch: 1.1 });
    else if (a.kind === 'P') prism(el, a, col, { wall: 0.27, top: 0.09, hatch: 1.9, band: 0.4 });
    else if (a.kind === 'MOA') prism(el, a, col, { wall: 0.085, top: 0.018, floor: 0.07, hatch: 0.8 });
    else if (a.kind === 'ALERT') prism(el, a, col, { wall: 0.14, top: 0.04, hatch: 1.1, band: 0.4 });
    else if (a.kind === 'TFR') prism(el, a, col, { wall: 0.2, top: 0.1, rim: 2.6, pulse: true });
    // Class G has no shape of its own: it is the space under the sheets (see lightG)
  }

  // ---- the far cut sides: Class G from the ground to the Class E floor, Class E above it, a line where Class A starts
  const cut = new THREE.Group(); cut.name = 'cut-sides'; root.add(cut);
  const cutMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
    uniforms: { uG: { value: 1 }, uE: { value: 1 }, uA: { value: 1 }, cG: { value: new THREE.Color(STYLE.G.glow) }, cE: { value: new THREE.Color(STYLE.E1200.glow) }, cA: { value: new THREE.Color(STYLE.A.glow) }, uFt: { value: U(1) }, uTop: { value: TOP_FT } },
    vertexShader: 'attribute vec2 aGE; attribute float aS; uniform float uFt; varying float vAlt, vG, vE, vS; void main(){ vAlt = position.y / uFt; vG = aGE.x; vE = aGE.y; vS = aS; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uG, uE, uA, uTop; uniform vec3 cG, cE, cA; varying float vAlt, vG, vE, vS;
      void main(){ if (vAlt < vG) discard; float w = fwidth(vAlt) * 1.3, a; vec3 c;
        if (vAlt < vE) { c = cG; a = 0.34 * uG; }
        else if (vAlt < 18000.0) { c = cE; a = 0.05 * uE * (1.0 - 0.55 * smoothstep(vE, 18000.0, vAlt)) + 0.5 * uE * (1.0 - smoothstep(0.0, w, vAlt - vE)) * step(vG + 1.0, vE);
          a += 0.2 * (1.0 - smoothstep(0.0, w, abs(vAlt - 10000.0))) * step(0.5, fract(vS * 0.5)); }
        else { c = cA; a = 0.085 * uA * (1.0 - smoothstep(18000.0, uTop, vAlt)); }
        float l = 1.0 - smoothstep(0.0, w, abs(vAlt - 18000.0)); c = mix(c, cA, l); a = max(a, 0.6 * l * (0.5 + 0.5 * uA));
        gl_FragColor = vec4(c, clamp(a, 0.0, 0.9));
        #include <colorspace_fragment>
      }` });
  const [bx0, by0, bx1, by1] = BOUNDS, sides = [];
  const cutSide = (n, at2, inward) => { const pos = [], ge = [], as = [], idx = [], st = 0.25;
    for (let i = 0; i <= n; i++) { const [x, y] = at2(i * st), e = G.sample(x, y), f = e + eFloorAgl(x, y); pos.push(x, 0, -y, x, U(TOP_FT), -y); ge.push(e, f, e, f); as.push(i * st, i * st); if (i) { const o = (i - 1) * 2; idx.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aGE', new THREE.Float32BufferAttribute(ge, 2)); g.setAttribute('aS', new THREE.Float32BufferAttribute(as, 1)); g.setIndex(idx);
    const m = new THREE.Mesh(g, cutMat); m.renderOrder = 2; m.userData.cut = { inward: new THREE.Vector3(inward[0], 0, -inward[1]), point: new THREE.Vector3(at2(0)[0], 0, -at2(0)[1]) }; m.userData.pri = 2; cut.add(m); sides.push(m); pick.push(m); };
  cutSide(Math.round((bx1 - bx0) / 0.25), (d) => [bx0 + d, by0], [0, 1]);       // south side
  cutSide(Math.round((bx1 - bx0) / 0.25), (d) => [bx0 + d, by1], [0, -1]);      // north
  cutSide(Math.round((by1 - by0) / 0.25), (d) => [bx0, by0 + d], [1, 0]);       // west
  cutSide(Math.round((by1 - by0) / 0.25), (d) => [bx1, by0 + d], [-1, 0]);      // east

  return { root, els, pick, sides, cutMat, TOP_FT };
}
