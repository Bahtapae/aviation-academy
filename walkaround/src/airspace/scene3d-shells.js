// Section 8, Airspace, 3D: every airspace element of region.json as see-through shells with bright rim lines.
// Each element is its own group of parts (userData.id = its id), so it can be shown, hidden, picked and highlighted
// alone. A part has a role that says how it answers a highlight:
//   fill      the glass (walls, floors, lids): brighter when highlighted, faint when something else is
//   internal  a face inside a larger shape (the wall between two Class B layers): only drawn when that one element
//             is highlighted, so its whole volume can be seen
//   line      a rim line at an edge of the shape;  seam: a line where two layers of one shape meet (fainter)
//   foot      the element's outline laid on the ground: the line that matches the chart
//   sheet     a Class E floor sheet;  band: a cross-section band on the block's cut faces
import * as THREE from 'three';
import { REGION, BOUNDS, AIRSPACE, STYLE, outline, ftToUnits, inShape, eFloorAgl, D2R } from './geo.js';
import { shellMat, sheetMat, lineMat, makeLine } from './scene3d-mat.js';

const [X0, Y0, X1, Y1] = BOUNDS;
const U = (ft) => ftToUnits(ft);
export const RO = { sheet: 10, band: 11, veil: 12, sua: 13, cake: 14, solid: 15, internal: 16, tfr: 17, foot: 30, line: 31, seam: 31, top: 32 };
const A_FT = 18000;

// ---------------------------------------------------------------- geometry helpers (x east, y north, NM)
const circle = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const segsFor = (r) => Math.max(72, Math.min(320, Math.round(r * 14)));
function densify(loop, step = 0.15, closed = true) {
  const out = [], n = loop.length, m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) { const [ax, ay] = loop[i], [bx, by] = loop[(i + 1) % n], k = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / step)); for (let j = 0; j < k; j++) out.push([ax + (bx - ax) * j / k, ay + (by - ay) * j / k]); }
  if (!closed) out.push(loop[n - 1]);
  return out;
}
const inB = (x, y) => x >= X0 && x <= X1 && y >= Y0 && y <= Y1;
// the parts of a closed outline that lie inside the block, as open runs (the Mode C veil runs off the east side)
function clipRuns(loop) {
  const pts = densify(loop, 0.15, true); pts.push(pts[0]);
  const runs = []; let cur = null;
  const cross = (p, q) => { let a = 0, b = 1; const pin = inB(...p); for (let k = 0; k < 20; k++) { const m = (a + b) / 2, x = p[0] + (q[0] - p[0]) * m, y = p[1] + (q[1] - p[1]) * m; if (inB(x, y) === pin) a = m; else b = m; } const m = (a + b) / 2; return [p[0] + (q[0] - p[0]) * m, p[1] + (q[1] - p[1]) * m]; };
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], ins = inB(...p);
    if (ins) { if (!cur) { cur = []; if (i) cur.push(cross(pts[i - 1], p)); } cur.push(p); }
    else if (cur) { cur.push(cross(pts[i - 1], p)); runs.push(cur); cur = null; }
  }
  if (cur) runs.push(cur);
  if (runs.length > 1 && inB(...pts[0])) { const last = runs.pop(); runs[0] = last.concat(runs[0]); }   // join the run that wraps past the start
  return runs;
}
function wallGeo(pts, bot, top, closed = true) {
  const P = closed ? [...pts, pts[0]] : pts, pos = [], uv = [], av = [], idx = []; let run = 0;
  P.forEach(([x, y], i) => { if (i) run += Math.hypot(x - P[i - 1][0], y - P[i - 1][1]); const b = bot(x, y), t = top(x, y); pos.push(x, b, -y, x, t, -y); uv.push(run, b, run, t); av.push(0, 1); });
  for (let i = 0; i < P.length - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aV', new THREE.Float32BufferAttribute(av, 1)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
function capGeo(loop, hole, y) {
  const sh = new THREE.Shape(loop.map(([a, b]) => new THREE.Vector2(a, b)));
  if (hole) sh.holes.push(new THREE.Path(hole.map(([a, b]) => new THREE.Vector2(a, b))));
  const g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return g;
}
function gridGeo(x0, y0, x1, y1, step, yOf) {
  const nx = Math.max(2, Math.round((x1 - x0) / step) + 1), ny = Math.max(2, Math.round((y1 - y0) / step) + 1), pos = new Float32Array(nx * ny * 3), idx = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = (j * nx + i) * 3, x = x0 + (x1 - x0) * i / (nx - 1), y = y0 + (y1 - y0) * j / (ny - 1); pos[k] = x; pos[k + 1] = yOf(x, y); pos[k + 2] = -y; }
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

// ---------------------------------------------------------------- how a limit reads in a tag
const fmt = (ft) => Math.round(ft).toLocaleString('en-US');
export const sayFt = (lim, short = false) => !lim || lim.ref === 'SFC' ? 'Surface' : lim.ref === 'AGL' ? `${fmt(lim.ft)} ft AGL` : lim.ft >= 17999 && lim.ref !== 'FL' ? (short ? 'below 18,000 ft' : 'up to 18,000 ft MSL') : lim.ref === 'FL' ? 'FL' + Math.round(lim.ft / 100) : `${fmt(lim.ft)} ft MSL`;
const TAG = { B: 'Class B', C: 'Class C', D: 'Class D', ESFC: 'Class E to the surface', VEIL: 'Mode C veil, 30 NM', R: 'Restricted', P: 'Prohibited', MOA: 'MOA', ALERT: 'Alert area', TFR: 'TFR', E700: 'Class E from 700 ft AGL', E1200: 'Class E', G: 'Class G', A: 'Class A' };

// ---------------------------------------------------------------- build everything
export function buildAirspace(T, { towerOpen = true } = {}) {
  const root = new THREE.Group(); root.name = 'airspace';
  const els = new Map();              // id -> element
  const groundU = (x, y) => U(T.ft(x, y));
  const drape = (pts, lift = 0.03) => pts.map(([x, y]) => [x, groundU(x, y) + lift, -y]);
  const atY = (pts, y) => pts.map(([x, yy]) => [x, y, -yy]);
  const surfaces = AIRSPACE.filter((a) => ['B', 'C', 'D', 'ESFC'].includes(a.kind) && a.floor.ref === 'SFC').map((a) => [a.shape.cx, a.shape.cy, a.shape.type === 'ring' ? a.shape.r1 : a.shape.r, 0]);
  const e7spec = (s) => { if (s.type === 'keyhole') { const b = s.brg * D2R; return { a: [s.cx, s.cy, s.r, s.len], b: [Math.sin(b), Math.cos(b), s.half, 0] }; } return { a: [s.cx, s.cy, s.r, 0], b: [0, 1, 0, 0] }; };

  function element(a, kindOverride) {
    const kind = kindOverride || a.kind, st = STYLE[kind], g = new THREE.Group(); g.userData.id = a.id;
    const el = { id: a.id, group: a.group, kind, def: a, obj: g, parts: [], pick: [], tag: null, alt: [], level: 'normal', solo: false, visible: true };
    const add = (obj, role, ro, extra = {}) => { obj.renderOrder = ro; obj.userData.id = a.id; g.add(obj); const p = { obj, role, mat: obj.material, ...extra }; p.base = obj.material.userData.base; p.width = obj.material.userData.width;
      if (role === 'internal') { obj.visible = false; p.cur = 0; } else p.cur = 1; el.parts.push(p); if (role === 'fill' || role === 'band') el.pick.push(obj); return obj; };
    el.add = add; el.st = st;
    return el;
  }
  const fillMesh = (geo, opt) => new THREE.Mesh(geo, shellMat(opt));
  const line = (pts, opt, closed = false) => makeLine(pts, lineMat(opt), closed);

  // ---- Class B and Class C: the upside-down wedding cake, drawing only the faces you can see from outside
  function cake(group) {
    const rings = AIRSPACE.filter((a) => a.group === group).sort((p, q) => p.shape.r1 - q.shape.r1);
    rings.forEach((a, k) => {
      const el = element(a), s = a.shape, next = rings[k + 1], col = el.st.glow, n = segsFor(s.r1), ceil = U(a.ceil.ft);
      const floorU = a.floor.ref === 'SFC' ? null : U(a.floor.ft), bot = floorU === null ? (x, y) => groundU(x, y) - 0.05 : () => floorU;
      const outer = circle(s.cx, s.cy, s.r1, n), inner = s.r0 > 0 ? circle(s.cx, s.cy, s.r0, segsFor(s.r0)) : null;
      if (floorU !== null) el.add(fillMesh(capGeo(outer, inner, floorU), { color: col, opacity: 0.17, edge: 0.4, dots: 1.6 }), 'fill', RO.cake);
      el.add(fillMesh(capGeo(outer, inner, ceil), { color: col, opacity: 0.075, edge: 0.4 }), 'fill', RO.cake);
      const wallTop = next ? U(next.floor.ft) : ceil;
      el.add(fillMesh(wallGeo(outer, bot, () => wallTop), { color: col, opacity: 0.12, edge: 1.6, grad: 1, glint: 0.8 }), 'fill', RO.cake);
      if (next) el.add(fillMesh(wallGeo(outer, () => wallTop, () => ceil), { color: col, opacity: 0.11, edge: 1.2, grad: 0.6 }), 'internal', RO.internal);
      if (inner) el.add(fillMesh(wallGeo(inner, bot, () => ceil), { color: col, opacity: 0.11, edge: 1.2, grad: 0.6 }), 'internal', RO.internal);
      if (floorU !== null) { el.add(line(atY(outer, floorU), { color: col, width: 1.5, opacity: 0.95 }, true), 'line', RO.line); el.add(line(atY(inner, floorU), { color: col, width: 1.5, opacity: 0.95 }, true), 'line', RO.line); }
      el.add(line(atY(outer, ceil), { color: col, width: next ? 1 : 1.5, opacity: next ? 0.32 : 0.95 }, true), next ? 'seam' : 'line', RO.line);
      el.add(line(atY(outer, wallTop), { color: col, width: 1.5, opacity: 0.95 }, true), 'line', RO.line);
      el.add(line(drape(densify(outer)), { color: col, width: 1.3, opacity: 0.85 }, true), 'foot', RO.foot);
      if (floorU === null) el.tag = { text: TAG[a.kind], at: [s.cx, s.cy, a.ceil.ft], prio: 9 };
      el.ring = { cx: s.cx, cy: s.cy, r0: s.r0, r1: s.r1 };
      register(el);
    });
  }
  // ---- a solid: a cylinder or a prism from its floor (the ground, or an altitude) to its ceiling
  function solid(a, kindOverride) {
    const el = element(a, kindOverride), kind = el.kind, s = a.shape, col = el.st.glow;
    const loop = s.type === 'circle' ? circle(s.cx, s.cy, s.r, segsFor(s.r)) : outline(s, 96);
    const isE = kind === 'ESFC', hatch = ['R', 'P', 'W', 'MOA', 'ALERT'].includes(kind) ? 1 : 0, dashed = kind === 'D' || kind === 'ESFC';
    const floorU = a.floor.ref === 'SFC' ? null : U(a.floor.ft);
    const ceilFt = isE ? 9000 : a.ceil.ft, ceil = U(Math.min(ceilFt, A_FT));
    const bot = floorU === null ? (x, y) => groundU(x, y) - 0.05 : () => floorU;
    const ro = kind === 'TFR' ? RO.tfr : hatch ? RO.sua : kind === 'VEIL' ? RO.veil : RO.solid;
    const op = { D: 0.1, ESFC: 0.16, VEIL: 0.022, TFR: 0.13, R: 0.1, P: 0.12, MOA: 0.085, ALERT: 0.085 }[kind] ?? 0.1;
    const fade = isE ? [groundU(s.cx ?? loop[0][0], s.cy ?? loop[0][1]) + 0.3, ceil] : kind === 'VEIL' ? [U(2000), U(10000)] : null;
    el.add(fillMesh(wallGeo(loop, bot, () => ceil), { color: col, opacity: op, edge: kind === 'VEIL' ? 2.5 : 1.5, hatch, period: 0.42, fade, fadeMin: kind === 'VEIL' ? 0.35 : 0, grad: isE || kind === 'VEIL' ? 0 : hatch ? 0.5 : 1, glint: kind === 'VEIL' ? 0 : 0.6 }), 'fill', ro);
    if (!isE && kind !== 'VEIL') {
      el.add(fillMesh(capGeo(loop, null, ceil), { color: col, opacity: kind === 'MOA' ? 0.05 : 0.07, edge: 0.4 }), 'fill', ro);
      el.add(line(atY(loop, ceil), { color: col, width: 1.5, opacity: 0.95, dashed, dash: 0.42, gap: 0.3 }, true), 'line', RO.line);
    }
    if (floorU !== null) { el.add(fillMesh(capGeo(loop, null, floorU), { color: col, opacity: 0.13, edge: 0.4, dots: 1.4 }), 'fill', ro); el.add(line(atY(loop, floorU), { color: col, width: 1.5, opacity: 0.95 }, true), 'line', RO.line); }
    if (kind === 'VEIL') {
      for (const run of clipRuns(loop)) el.add(line(drape(run), { color: col, width: 1.2, opacity: 0.8 }), 'foot', RO.foot);
      el.obj.children[0].geometry.dispose(); el.obj.children[0].geometry = wallGeoRuns(clipRuns(loop), bot, () => ceil);
      el.pick.length = 0;   // the veil's wall is almost invisible: it must not catch clicks meant for the Class B inside it (its tag picks it)
      for (const run of clipRuns(loop)) el.add(line(atY(run, ceil), { color: col, width: 1, opacity: 0.22 }), 'seam', RO.line);
    } else el.add(line(drape(densify(loop)), { color: col, width: 1.4, opacity: 0.9, dashed, dash: 0.42, gap: 0.3 }, true), 'foot', RO.foot);
    const tagText = { R: `Restricted ${a.label}`, P: `Prohibited ${a.label}`, MOA: a.name, ALERT: `Alert area ${a.label}`, TFR: 'TFR, wildfire', VEIL: TAG.VEIL, D: 'Class D', ESFC: a.partTime ? 'Class E, tower closed' : 'Class E to the surface' }[kind];
    const at = a.labelAt || (s.cx !== undefined ? [s.cx, s.cy] : loop[0]);
    el.tag = { text: tagText, at: kind === 'VEIL' ? [s.cx + s.r * Math.sin(300 * D2R), s.cy + s.r * Math.cos(300 * D2R), 600] : [at[0], at[1], kind === 'MOA' ? 11000 : isE ? 4200 + (a.partTime ? 0 : 400) : Math.min(ceilFt, A_FT)], prio: kind === 'VEIL' ? 3 : hatch || kind === 'TFR' ? 7 : 8, ground: kind === 'VEIL' };
    el.loop = loop; el.ring = s.type === 'circle' ? { cx: s.cx, cy: s.cy, r0: 0, r1: s.r } : null;
    if (kind === 'TFR') el.pulse = true;
    register(el); return el;
  }
  function wallGeoRuns(runs, bot, top) { const geos = runs.map((r) => wallGeo(r, bot, top, false)); return geos.length === 1 ? geos[0] : mergeSimple(geos); }
  function mergeSimple(geos) { const pos = [], uv = [], av = [], idx = []; let off = 0; for (const g of geos) { const p = g.attributes.position.array, u = g.attributes.uv.array, v = g.attributes.aV.array, ix = g.index.array; pos.push(...p); uv.push(...u); av.push(...v); for (const i of ix) idx.push(i + off); off += p.length / 3; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aV', new THREE.Float32BufferAttribute(av, 1)); g.setIndex(idx); g.computeVertexNormals(); return g; }

  // ---- Class E transition areas (700 ft floor): a sheet 700 ft above the ground inside, a ribbon up to 1,200 ft at the edge
  function e700(a) {
    const el = element(a), s = a.shape, col = el.st.glow, loop = outline(s, 128);
    const xs = loop.map((p) => p[0]), ys = loop.map((p) => p[1]), m = 0.4;
    const sheet = new THREE.Mesh(gridGeo(Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m, 0.25, (x, y) => U(T.ft(x, y) + 700)),
      sheetMat({ color: col, gColor: STYLE.G.glow, opacity: 0.09, mode: 1, surf: surfaces, e7: [e7spec(s)] }));
    el.add(sheet, 'sheet', RO.sheet);
    const edge = densify(loop, 0.12);
    el.add(fillMesh(wallGeo(edge, (x, y) => U(T.ft(x, y) + 700), (x, y) => U(T.ft(x, y) + 1200)), { color: col, opacity: 0.16, edge: 0.8, grad: 0.7 }), 'fill', RO.sheet + 1);
    el.add(line(edge.map(([x, y]) => [x, U(T.ft(x, y) + 700), -y]), { color: col, width: 1.3, opacity: 0.75 }, true), 'line', RO.line);
    el.add(line(drape(edge), { color: col, width: 1.1, opacity: 0.55 }, true), 'foot', RO.foot);
    el.sheet = { mode: 1, test: (x, y) => inShape(s, x, y) };
    el.loop = loop;
    el.tag = a.id === 'e700-xyz' ? { text: TAG.E700, at: [s.cx + Math.sin(s.brg * D2R) * s.len, s.cy + Math.cos(s.brg * D2R) * s.len, T.ft(s.cx, s.cy + s.len) + 700], prio: 5, ground: true } : null;
    register(el);
  }
  // ---- Class E from 1,200 ft AGL everywhere else, Class G under it, Class A from 18,000 ft: sheets, a lid and the cut faces
  const corners = [[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]];
  const sides = [[[X0, Y0], [X1, Y0], [0, -1]], [[X1, Y0], [X1, Y1], [1, 0]], [[X1, Y1], [X0, Y1], [0, 1]], [[X0, Y1], [X0, Y0], [-1, 0]]];   // [from, to, outward (east, north)]: the bands face out, like the cut faces of a cake
  const sidePts = (s) => densify([s[0], s[1]], 0.3, false);
  const outward = (geo, out) => { const p = geo.attributes.position, ix = geo.index.array, a = new THREE.Vector3().fromBufferAttribute(p, ix[0]), b = new THREE.Vector3().fromBufferAttribute(p, ix[1]), c = new THREE.Vector3().fromBufferAttribute(p, ix[2]);
    if (b.clone().sub(a).cross(c.clone().sub(a)).dot(new THREE.Vector3(out[0], 0, -out[1])) < 0) { for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } geo.index.needsUpdate = true; geo.computeVertexNormals(); } return geo; };
  const efloor = (x, y) => U(T.ft(x, y) + eFloorAgl(x, y));
  function eG() {
    const e = element(AIRSPACE.find((a) => a.id === 'e1200')), gg = element(AIRSPACE.find((a) => a.id === 'g')), aa = element(AIRSPACE.find((a) => a.id === 'a'));
    const sheet = new THREE.Mesh(gridGeo(X0, Y0, X1, Y1, 0.5, (x, y) => U(T.ft(x, y) + 1200)), sheetMat({ color: STYLE.E1200.glow, gColor: STYLE.G.glow, opacity: 0.06, mode: 0, surf: surfaces, e7: AIRSPACE.filter((a) => a.kind === 'E700').map((a) => e7spec(a.shape)) }));
    e.add(sheet, 'sheet', RO.sheet); e.sheet = { mode: 0 };
    for (const s of sides) {
      const pts = sidePts(s);
      gg.add(fillMesh(outward(wallGeo(pts, (x, y) => groundU(x, y) + 0.01, efloor, false), s[2]), { color: STYLE.G.glow, opacity: 0.2, edge: 0.3, side: THREE.FrontSide, grad: 0.5 }), 'band', RO.band);
      e.add(fillMesh(outward(wallGeo(pts, efloor, () => U(A_FT), false), s[2]), { color: STYLE.E1200.glow, opacity: 0.085, edge: 0.2, side: THREE.FrontSide, fade: [U(2600), U(12500)], fadeMin: 0.06 }), 'band', RO.band);
      e.pick.pop();   // the Class E band is a faint veil over a whole side of the block: clicks go through it (the floor sheet and the tag pick Class E)
      aa.add(fillMesh(outward(wallGeo(pts, () => U(A_FT), () => U(A_FT) + 2.6, false), s[2]), { color: STYLE.A.glow, opacity: 0.075, edge: 0.4, side: THREE.FrontSide, fade: [U(A_FT), U(A_FT) + 2.6], fadeMin: 0.25, grad: 0.8 }), 'band', RO.band);
    }
    const perim = densify(corners, 0.3, true);
    e.add(line(perim.map(([x, y]) => [x, efloor(x, y), -y]), { color: STYLE.E1200.glow, width: 1.2, opacity: 0.6 }, true), 'line', RO.line);
    aa.add(line(atY(corners, U(A_FT)), { color: STYLE.A.glow, width: 1.2, opacity: 0.3 }, true), 'line', RO.line);
    const lid = new THREE.Mesh(capGeo(corners, null, U(A_FT)), shellMat({ color: STYLE.A.glow, opacity: 0.022, edge: 0, dots: 1.2 })); aa.add(lid, 'fill', RO.band); aa.pick.pop();   // the lid is not picked: it covers everything
    e.tag = { text: 'Class E', side: 9000, prio: 6 }; gg.tag = { text: 'Class G', side: 'g', prio: 6 }; aa.tag = { text: 'Class A', side: A_FT + 1400, prio: 6 };
    register(e); register(gg); register(aa);
  }
  function register(el) { els.set(el.id, el); root.add(el.obj); }

  // build, in draw order
  eG();
  for (const a of AIRSPACE.filter((q) => q.kind === 'E700')) e700(a);
  cake('b'); cake('c');
  for (const a of AIRSPACE.filter((q) => ['D', 'ESFC', 'VEIL', 'R', 'P', 'MOA', 'ALERT', 'TFR'].includes(q.kind))) solid(a, a.partTime && !towerOpen ? a.partTime.closedKind : undefined);

  // rebuild one element (the tower of Aviationary opening or closing)
  function rebuild(id, kind) {
    const old = els.get(id); if (!old) return null;
    root.remove(old.obj); old.obj.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    const a = AIRSPACE.find((q) => q.id === id), el = solid(a, kind);
    el.visible = old.visible; el.obj.visible = old.visible; return el;
  }
  return { root, els, rebuild, corners, sides, A_FT };
}
