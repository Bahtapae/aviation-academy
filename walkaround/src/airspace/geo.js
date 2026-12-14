// Section 8, Airspace: the shared geometry of the region (region.json). No three.js here, so the chart, the 3D scene,
// the question scenes and the node checks all read the same numbers.
//   Horizontal: nautical miles, x east and y north of the airport reference point of Aviationary Field (KXYZ).
//   Vertical: feet MSL. In the 3D world one unit is one NM on the ground and heights are stretched VEX times
//   (ftToUnits), because true-scale airspace is far too flat to see: Class B here is 44 NM wide and 1.6 NM tall.
import REGION from './region.json';
export { REGION };
export const BOUNDS = REGION.bounds;                 // [x0, y0, x1, y1]
export const VEX = REGION.vex;
export const FT_PER_NM = 6076.12;
export const ftToUnits = (ft, vex = VEX) => ft / FT_PER_NM * vex;
export const D2R = Math.PI / 180;
const L = REGION.land;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

// ---------------------------------------------------------------- deterministic noise (the same land on every device)
function hash(i, j, s) { let h = (i * 374761393 + j * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; h ^= h >>> 16; return (h >>> 0) / 4294967296; }
function vnoise(x, y, s) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, f = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  return lerp(lerp(hash(i, j, s), hash(i + 1, j, s), f(u)), lerp(hash(i, j + 1, s), hash(i + 1, j + 1, s), f(u)), f(v)); }
export function fbm(x, y, s = 1, oct = 4) { let a = 0.5, v = 0, t = 0; for (let k = 0; k < oct; k++) { v += a * vnoise(x, y, s + k * 17); t += a; const nx = x * 1.9 - y * 0.75, ny = x * 0.75 + y * 1.9; x = nx; y = ny; a *= 0.5; } return v / t; }
// gradient noise (0..1): smoother than value noise, with no grid showing in the mountains
function gnoise(x, y, s) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, f = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const g = (a, b, dx, dy) => { const t = hash(a, b, s) * 6.283185307; return Math.cos(t) * dx + Math.sin(t) * dy; };
  return 0.5 + 0.7 * lerp(lerp(g(i, j, u, v), g(i + 1, j, u - 1, v), f(u)), lerp(g(i, j + 1, u, v - 1), g(i + 1, j + 1, u - 1, v - 1), f(u)), f(v)); }
// ridged noise: sharp crests, soft valleys
function ridged(x, y, s, oct = 5) { let a = 0.5, v = 0, t = 0, w = 1; { const nx = x * 0.8 - y * 0.6, ny = x * 0.6 + y * 0.8; x = nx + 13.7; y = ny - 4.1; }
  for (let k = 0; k < oct; k++) { let r = 1 - Math.abs(2 * gnoise(x, y, s + k * 31) - 1); r *= r; r *= w; w = clamp(r * 1.6, 0, 1); v += a * r; t += a; const nx = x * 1.83 - y * 1.02, ny = x * 1.02 + y * 1.83; x = nx; y = ny; a *= 0.5; } return v / t; }

// ---------------------------------------------------------------- the land
const lakeD = (x, y) => Math.hypot((x - L.lake.x) / L.lake.rx, (y - L.lake.y) / L.lake.ry);   // < 1 is water
export const isWater = (x, y) => lakeD(x, y) < 1;
// The ridge between Aviationary Field and Cedar Flats: the x of its crest at a given y, and the height of the crest
// line (feet MSL) with the highest summit and Ridge Pass cut into it. Beyond its two ends it falls away (ridgeEnds).
export const ridgeX = (y) => L.ridge.x + L.ridge.wiggle * Math.sin(y * 0.42 + 0.6);
const ridgeEnds = (y) => { const R = L.ridge; return smooth(R.y0 - R.taper, R.y0 + 0.6, y) * smooth(R.y1 + R.taper, R.y1 - 0.6, y); };
export function ridgeCrestFt(y) {
  const R = L.ridge;
  let c = R.typ - 260 + 420 * vnoise(y * 0.9, 3.3, 77);                                     // a crest that rises and falls
  c = lerp(c, R.peak, Math.exp(-Math.pow((y - R.peakY) / 0.9, 2)));                          // the highest summit
  c = lerp(c, R.pass, Math.exp(-Math.pow((y - R.passY) / 0.62, 2)));                         // Ridge Pass
  return c;
}
// smooth base level through the control points (airport elevations among them): Shepard interpolation, flat at each point
function baseFt(x, y) { let n = 0, d = 0; for (const [cx, cy, e] of L.control) { const q = (x - cx) * (x - cx) + (y - cy) * (y - cy); if (q < 1e-9) return e; const w = 1 / (q * q); n += w * e; d += w; } return n / d; }
// how much relief is allowed here: none on an airport or the lake shore, all of it a few miles away
function reliefMask(x, y) { let m = 1; for (const [cx, cy, r] of L.flat) m *= smooth(r, r + 3.2, Math.hypot(x - cx, y - cy)); return m * smooth(1.0, 1.9, lakeD(x, y)); }
// distance to a polyline and how far along it (0..1) the nearest point is
function nearLine(pts, x, y) {
  let best = 1e9, at = 0, run = 0, total = 0; for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy, t = clamp(((x - ax) * dx + (y - ay) * dy) / l2, 0, 1), d = Math.hypot(x - ax - dx * t, y - ay - dy * t), l = Math.sqrt(l2);
    if (d < best) { best = d; at = (run + l * t) / total; } run += l; }
  return [best, at, total];
}
// a mountain's cross-section: a sharp crest, spurs and gullies down its sides (1 on the crest line itself)
const flank = (d, half, n) => clamp(Math.exp(-Math.pow(d / half, 1.2)) * lerp(1, 0.42 + 1.25 * n, smooth(0.05, 0.75 * half, d)), 0, 1);

// Elevation of the ground (or the lake surface), feet MSL
export function elevFt(x, y) {
  if (isWater(x, y)) return L.lake.elev;
  const base = baseFt(x, y), m = reliefMask(x, y);
  let h = base + ((fbm(x / 3.1, y / 3.1, 3, 4) - 0.5) * 2 * L.roll + (fbm(x / 15, y / 15, 8, 3) - 0.5) * 2 * L.upland) * m;
  for (const H of L.ranges) {
    const [d, t, len] = nearLine(H.pts, x, y); if (d > H.half * 4.2) continue;
    const env = smooth(0, 0.2, t) * smooth(1, 0.8, t) * (0.7 + 0.45 * vnoise(t * len * 0.45, 1.7, H.seed + 3));
    let p = flank(d, H.half, ridged(x / H.scale, y / H.scale, H.seed));
    if (H.mesa) p = Math.min(p, H.mesa) / H.mesa * (0.9 + 0.1 * p);                            // a flat top with a rim
    h += H.h * env * p * m;
  }
  const R = L.ridge, ends = ridgeEnds(y);
  if (ends > 0) { const d = Math.abs(x - ridgeX(y)), n = ridged(x / 2.2, y / 2.2, 91, 5);
    h += Math.max(0, ridgeCrestFt(y) - h) * ends * flank(d, R.half * (0.75 + 0.5 * ends), n) * lerp(1, m, smooth(0.5, 3, d));
    h += R.foot * ends * n * smooth(7.5, 2.2, d) * smooth(0.2, 2.2, d) * m; }                  // foothills
  // the lake shore: the land comes down to the water
  const ld = lakeD(x, y); if (ld < 1.6) h = lerp(L.lake.elev + 4, h, smooth(1.0, 1.6, ld));
  return h;
}
// The same land on a grid (bilinear), for everything that needs many heights fast: the chart's relief and the 3D mesh
let GRID = null;
export function heightGrid(step = 0.25) {
  if (GRID && GRID.step === step) return GRID;
  const [x0, y0, x1, y1] = BOUNDS, nx = Math.round((x1 - x0) / step) + 1, ny = Math.round((y1 - y0) / step) + 1, data = new Float32Array(nx * ny);
  let min = 1e9, max = -1e9;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const e = elevFt(x0 + i * step, y0 + j * step); data[j * nx + i] = e; if (e < min) min = e; if (e > max) max = e; }
  const sample = (x, y) => { const fx = clamp((x - x0) / step, 0, nx - 1.001), fy = clamp((y - y0) / step, 0, ny - 1.001), i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, o = j * nx + i;
    return lerp(lerp(data[o], data[o + 1], u), lerp(data[o + nx], data[o + nx + 1], u), v); };
  GRID = { step, nx, ny, x0, y0, data, min, max, sample }; return GRID;
}

// ---------------------------------------------------------------- shapes
// Outline of a shape as [x, y] points, counter-clockwise. ring -> the outer circle (inner: ringInner). n: points round a circle.
export function outline(shape, n = 96) {
  const circ = (cx, cy, r, a0 = 0, a1 = Math.PI * 2, k = n) => Array.from({ length: k }, (_, i) => { const a = a0 + (a1 - a0) * i / k; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
  if (shape.type === 'circle') return circ(shape.cx, shape.cy, shape.r);
  if (shape.type === 'ring') return circ(shape.cx, shape.cy, shape.r1);
  if (shape.type === 'poly') return shape.pts.map((p) => p.slice());
  if (shape.type === 'all') { const [x0, y0, x1, y1] = BOUNDS; return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; }
  if (shape.type === 'keyhole') {
    // a circle with a straight extension along a bearing (degrees true, from the centre): one outline
    const { cx, cy, r, brg, half, len } = shape, b = brg * D2R, ux = Math.sin(b), uy = Math.cos(b), px = uy, py = -ux;   // u: along the bearing, p: to its right
    const phi = Math.asin(clamp(half / r, -1, 1)), aMid = Math.atan2(uy, ux);                                          // math angle of the bearing
    const arc = circ(cx, cy, r, aMid + phi, aMid + Math.PI * 2 - phi, n);                                             // the circle, minus the mouth of the extension
    arc.push([cx + r * Math.cos(aMid - phi), cy + r * Math.sin(aMid - phi)]);
    return [...arc, [cx + ux * len + px * half, cy + uy * len + py * half], [cx + ux * len - px * half, cy + uy * len - py * half]];
  }
  throw new Error('shape ' + shape.type);
}
export const ringInner = (shape, n = 96) => (shape.type === 'ring' && shape.r0 > 0 ? outline({ type: 'circle', cx: shape.cx, cy: shape.cy, r: shape.r0 }, n) : null);
function inPoly(pts, x, y) { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
const OUTLINES = new Map();
export function inShape(shape, x, y) {
  if (shape.type === 'all') return true;
  if (shape.type === 'circle') return Math.hypot(x - shape.cx, y - shape.cy) <= shape.r;
  if (shape.type === 'ring') { const d = Math.hypot(x - shape.cx, y - shape.cy); return d <= shape.r1 && d >= shape.r0; }
  if (shape.type === 'keyhole' && Math.hypot(x - shape.cx, y - shape.cy) <= shape.r) return true;
  let o = OUTLINES.get(shape); if (!o) { o = outline(shape, 64); OUTLINES.set(shape, o); } return inPoly(o, x, y);
}

// ---------------------------------------------------------------- airspace
export const AIRSPACE = REGION.airspace;
export const byId = (id) => AIRSPACE.find((a) => a.id === id) || null;
export const airport = (id) => REGION.airports.find((a) => a.id === id) || null;
// kind of an element at a given time: the part-time Class D becomes a Class E surface area when its tower is closed
export const kindOf = (a, towerOpen = true) => (a.partTime && !towerOpen ? a.partTime.closedKind : a.kind);
const SURFACE_KINDS = new Set(['B', 'C', 'D', 'ESFC']);
// Floor of Class E above this spot, feet AGL: 0 inside a surface area (B, C, D, E to the surface), 700 inside a
// transition area (the magenta vignette), otherwise 1,200.
export function eFloorAgl(x, y) {
  let f = 1200;
  for (const a of AIRSPACE) {
    if (SURFACE_KINDS.has(a.kind) && a.floor.ref === 'SFC' && inShape(a.shape, x, y)) return 0;
    if (a.kind === 'E700' && inShape(a.shape, x, y)) f = 700;
  }
  return f;
}
// A floor or a ceiling as feet MSL at a spot. SFC: the ground. AGL: above the ground. EFLOOR: the Class E floor above.
export function limitFt(lim, x, y) {
  if (lim.ref === 'SFC') return elevFt(x, y);
  if (lim.ref === 'AGL') return elevFt(x, y) + lim.ft;
  if (lim.ref === 'EFLOOR') return elevFt(x, y) + eFloorAgl(x, y);
  return lim.ft;                                                                              // MSL, FL
}
// Every airspace element that holds this point (x, y in NM, alt in feet MSL), the most restrictive first.
// Exactly one of them is the class of the airspace there (A, B, C, D, E or G); the others lie over it (special use
// airspace, a TFR, the Mode C veil).
const ORDER = ['TFR', 'P', 'R', 'A', 'B', 'C', 'D', 'ESFC', 'MOA', 'ALERT', 'VEIL', 'E700', 'E1200', 'G'];
const CLASS_KINDS = new Set(['A', 'B', 'C', 'D', 'ESFC']);
export function airspaceAt(x, y, alt, { towerOpen = true } = {}) {
  const hit = []; let cls = false, e700 = null;
  for (const a of AIRSPACE) {
    if (!inShape(a.shape, x, y)) continue;
    const k = kindOf(a, towerOpen);
    if (k === 'E700') { e700 = a; continue; }
    if (k === 'G' || k === 'E1200') continue;
    const lo = limitFt(a.floor, x, y), hi = a.partTime && !towerOpen ? a.partTime.closedCeil.ft : limitFt(a.ceil, x, y);
    if (alt >= lo && alt <= hi) { hit.push(a); if (CLASS_KINDS.has(k)) cls = true; }
  }
  if (!cls) hit.push(alt >= elevFt(x, y) + eFloorAgl(x, y) ? (e700 || byId('e1200')) : byId('g'));
  return hit.sort((p, q) => ORDER.indexOf(kindOf(p, towerOpen)) - ORDER.indexOf(kindOf(q, towerOpen)));
}
// How a limit is said: "the surface", "3,000 ft MSL", "700 ft above the ground", "FL600"
export function sayLimit(lim) {
  if (lim.ref === 'SFC') return 'the surface';
  if (lim.ref === 'EFLOOR') return 'the floor of the Class E above';
  if (lim.ref === 'FL') return 'FL' + Math.round(lim.ft / 100);
  if (lim.ft === 17999) return 'up to, but not including, 18,000 ft MSL';
  return lim.ft.toLocaleString('en-US') + (lim.ref === 'AGL' ? ' ft above the ground (AGL)' : ' ft MSL');
}

// ---------------------------------------------------------------- shared look and 3D placement
// One color per kind of airspace, so a chart line and its 3D shell are plainly the same thing. chart: the ink on the
// light chart paper (the FAA's blue and magenta). glow: the same hue, brighter, for the dark 3D studio.
// line: solid | dashed | vignette | hatch | none (how the chart draws its edge). said: the short name people use.
export const STYLE = {
  A:     { chart: '#5b6b78', glow: '#dfe9f2', line: 'none',     said: 'Class A' },
  B:     { chart: '#2468B0', glow: '#6FA8FF', line: 'solid',    said: 'Class B' },
  C:     { chart: '#B3257A', glow: '#F062AD', line: 'solid',    said: 'Class C' },
  D:     { chart: '#2468B0', glow: '#6FA8FF', line: 'dashed',   said: 'Class D' },
  ESFC:  { chart: '#B3257A', glow: '#F062AD', line: 'dashed',   said: 'Class E to the surface' },
  E700:  { chart: '#B3257A', glow: '#F28CC4', line: 'vignette', said: 'Class E from 700 ft AGL' },
  E1200: { chart: '#7b8794', glow: '#D7A9F0', line: 'none',     said: 'Class E from 1,200 ft AGL' },
  G:     { chart: '#7b8794', glow: '#8FD6B4', line: 'none',     said: 'Class G' },
  VEIL:  { chart: '#B3257A', glow: '#F28CC4', line: 'solid',    said: 'Mode C veil' },
  R:     { chart: '#2468B0', glow: '#6FA8FF', line: 'hatch',    said: 'Restricted area' },
  P:     { chart: '#2468B0', glow: '#6FA8FF', line: 'hatch',    said: 'Prohibited area' },
  W:     { chart: '#2468B0', glow: '#6FA8FF', line: 'hatch',    said: 'Warning area' },
  MOA:   { chart: '#B3257A', glow: '#F062AD', line: 'hatch',    said: 'Military operations area' },
  ALERT: { chart: '#B3257A', glow: '#F062AD', line: 'hatch',    said: 'Alert area' },
  TFR:   { chart: '#D9362B', glow: '#FF6B5E', line: 'solid',    said: 'Temporary flight restriction' },
};
// 3D world: X east, Y up, Z south (so north is away from a camera that looks north). One unit = one NM on the ground.
export const toWorld = (x, y, ft = 0, vex = VEX) => [x, ftToUnits(ft, vex), -y];
