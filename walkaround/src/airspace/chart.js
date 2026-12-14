// Section 8, Airspace: the sectional-style chart of the fictional region, as one SVG.
// Built from region.json through geo.js, so the chart, the 3D shells and the question scenes always agree.
//   Coordinates: SVG user units are nautical miles, x east, and -y (north is up).
//   Lines that should stay the same width at every zoom use vector-effect: non-scaling-stroke and the CSS variable --u
//   (1px on the page). Text and symbols sit in groups scaled by 1 / (pixels per NM), so they keep their size on screen.
//   toTexture() draws the same chart without its words, for the 3D land: there --u is a length in NM and nothing is
//   non-scaling, so every line keeps one width across the whole picture.
// How each kind of airspace is drawn is set in SYM below, in one place, so it is easy to change after the FAA check.
import { REGION, BOUNDS, STYLE, AIRSPACE, outline, ringInner, heightGrid, isWater, ridgeX, ridgeCrestFt, airport } from './geo.js';

const NS = 'http://www.w3.org/2000/svg';
const L = REGION.land;
const RM = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const BLUE = STYLE.B.chart, MAG = STYLE.C.chart, INK = '#1d2328', PAPER = '#fbf8ef';

// ---------------------------------------------------------------- how each kind is drawn (widths in px at --u = 1px)
// line: solid | dashed | vignette | hatch | none. dash: [on, off] px. hatch: band (px, half shows inside) and ticks.
// vignette: a band inside the boundary that fades inward, its width in NM (it is printed at a fixed size on the paper).
export const SYM = {
  B:     { color: BLUE, line: 'solid', width: 2.6 },
  VEIL:  { color: MAG, line: 'solid', width: 1.1 },
  C:     { color: MAG, line: 'solid', width: 2.6 },
  D:     { color: BLUE, line: 'dashed', width: 2.0, dash: [7, 4] },
  ESFC:  { color: MAG, line: 'dashed', width: 2.0, dash: [7, 4] },
  E700:  { color: MAG, line: 'vignette', vignette: { width: 0.85, steps: 16, alpha: 0.044 } },
  R:     { color: BLUE, line: 'hatch', width: 1.3, hatch: { band: 11, tick: 1.3, gap: 2.4 } },
  P:     { color: BLUE, line: 'hatch', width: 1.3, hatch: { band: 11, tick: 1.3, gap: 2.4 } },
  W:     { color: BLUE, line: 'hatch', width: 1.3, hatch: { band: 11, tick: 1.3, gap: 2.4 } },
  MOA:   { color: MAG, line: 'hatch', width: 1.3, hatch: { band: 11, tick: 1.3, gap: 2.4 } },
  ALERT: { color: MAG, line: 'hatch', width: 1.3, hatch: { band: 11, tick: 1.3, gap: 2.4 } },
  TFR:   { color: STYLE.TFR.chart, line: 'solid', width: 2.2, dash: [9, 4] },
};
// airports: towered blue, others magenta. Circle radius in px; runways longer than LONG_RWY are drawn as outlines.
export const APT = { r: 6.4, LONG_RWY: 8069, fuelTicks: [0, 90, 180, 270], tickLen: 3.2, star: 4.4 };
// the land: elevation tints (feet MSL, color) in the sectional manner, contour interval, hillshade strength
export const LAND = {
  tints: [[0, '#c4dbab'], [1000, '#d8e7bd'], [2000, '#ecebc6'], [3000, '#f2e0bb'], [5000, '#e9cca3'], [7000, '#dcb68a']],
  contour: 500, index: 1000, minContour: 2000, shade: 2.4, pxPerNm: 12,
  water: '#b4d5ee', shore: '#3f83c0', river: '#4b8fc8', road: '#4a4a4a', town: '#f6e27e', townEdge: '#7b6a22', contourInk: '#a07a4c',
};
// level of detail: the fewest pixels per NM at which a kind of label shows
const LOD = { as: 0, veil: 3, apt: 5, block: 13, city: 3, town: 11, range: 5, spot: 8, pass: 6, obst: 14, lake: 9, river: 15, shield: 9 };
const lscale = (ppn) => Math.min(1, Math.max(0.72, 0.6 + ppn * 0.045));   // words and symbols shrink a little on a far view
const PRIO = { as: 100, veil: 90, block: 80, apt: 80, pass: 66, city: 70, spot: 60, range: 50, town: 45, lake: 40, obst: 38, shield: 30, river: 20 };

// ---------------------------------------------------------------- small helpers
const el = (tag, attrs = {}, parent = null) => { const e = document.createElementNS(NS, tag); for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
const f = (v) => (Math.round(v * 1000) / 1000).toString();
const P = ([x, y]) => `${f(x)},${f(-y)}`;
const pathD = (pts, close = true) => 'M' + pts.map(P).join('L') + (close ? 'Z' : '');
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const hex = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const short = (id) => id.replace(/^K/, '');
let UID = 0;

// ---------------------------------------------------------------- styles (inside the SVG, so a copy carries them)
function css(pre) {
  const k = Object.entries(SYM).map(([kind, s]) => `.${pre} .k-${kind}{--c:${s.color}}`).join('');
  return `${k}
.${pre}{--u:1px;font-family:"B612",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#e9e4d4}
.${pre}.pg .nss{vector-effect:non-scaling-stroke}
.${pre} .ln{fill:none;stroke:var(--c);stroke-width:calc(var(--u)*var(--w,2));stroke-linejoin:round;transition:stroke-width .2s}
.${pre} .ln.dash{stroke-dasharray:calc(var(--u)*var(--d1)) calc(var(--u)*var(--d2))}
.${pre} .halo{fill:none;stroke:var(--c);stroke-width:calc(var(--u)*11);stroke-opacity:0;stroke-linejoin:round;transition:stroke-opacity .2s}
.${pre} .area{fill:var(--c);fill-opacity:0;stroke:none;fill-rule:evenodd;transition:fill-opacity .2s}
.${pre} .hatch{fill:none;stroke:var(--c);stroke-width:calc(var(--u)*var(--hb));stroke-dasharray:calc(var(--u)*var(--ht)) calc(var(--u)*var(--hg))}
.${pre} .vig{fill:none;stroke:var(--c);stroke-linejoin:round}
.${pre} .as-el{transition:opacity .25s}
.${pre} .as-el.hv .halo{stroke-opacity:.14}.${pre} .as-el.hv .area{fill-opacity:.05}
.${pre} .as-el.hl .halo{stroke-opacity:.24}.${pre} .as-el.hl .area{fill-opacity:.11}
.${pre} .as-el.hl .ln,.${pre} .as-el.hv .ln{stroke-width:calc(var(--u)*var(--w,2)*1.7)}
.${pre}.hl-on .as-el:not(.hl):not(.hv){opacity:.42}
.${pre} .hit{fill:none;stroke:#000;stroke-opacity:0;stroke-width:18px;pointer-events:stroke;cursor:pointer;outline:none}
.${pre} .hit:focus-visible+.focusring,.${pre} .focusring{fill:none;stroke:#F2A900;stroke-width:0;stroke-dasharray:3 3}
.${pre} .hit:focus-visible{stroke:#F2A900;stroke-opacity:.9;stroke-width:3px}
.${pre} .lbl{transition:opacity .22s}
.${pre} .lbl.off{opacity:0!important;pointer-events:none}.${pre} .lbl.gone{display:none}
.${pre} .lbl text{white-space:pre;paint-order:stroke;stroke:${PAPER};stroke-width:3px;stroke-linejoin:round;stroke-opacity:.9}
.${pre} .lbl.as{cursor:pointer}
.${pre} .lbl .pill{fill:#fff;fill-opacity:0;stroke:var(--c);stroke-width:1.4px;stroke-opacity:0;transition:fill-opacity .2s,stroke-opacity .2s}
.${pre} .lbl.as.hl .pill{fill-opacity:.95;stroke-opacity:1}.${pre} .lbl.as.hv .pill{fill-opacity:.8;stroke-opacity:.6}
.${pre}.hl-on .lbl.as:not(.hl):not(.hv){opacity:.5}
.${pre} .apt circle,.${pre} .apt path{vector-effect:none}
.${pre} .contour{fill:none;stroke:${LAND.contourInk};stroke-opacity:.42;stroke-width:calc(var(--u)*.6)}
.${pre} .contour.ix{stroke-opacity:.55;stroke-width:calc(var(--u)*.95)}
.${pre} .grat{fill:none;stroke:#5c7b93;stroke-opacity:.16;stroke-width:calc(var(--u)*.8)}
.${pre} .neat{fill:none;stroke:#2a2f33;stroke-width:calc(var(--u)*1.2)}
.${pre} .tfr .ln{stroke-width:calc(var(--u)*2.2)}.${pre} .tfr .area{fill-opacity:.1}.${pre} .tfr.hl .area{fill-opacity:.18}
`;
}

// ---------------------------------------------------------------- the relief: tints and hillshade on a canvas
function makeRelief() {
  const g = heightGrid(), [x0, y0, x1, y1] = BOUNDS, S = LAND.pxPerNm, W = Math.round((x1 - x0) * S), H = Math.round((y1 - y0) * S);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d'), img = ctx.createImageData(W, H), d = img.data;
  const T = LAND.tints.map(([e, c]) => [e, hex(c)]);
  const tint = (e) => { let i = T.length - 1; while (i > 0 && e < T[i][0]) i--; const c = T[i][1];
    // a soft step at each band edge (about 30 ft), so the edges are clean but not jagged
    const nx = T[i + 1]; if (nx && e > nx[0] - 30) { const t = (e - (nx[0] - 30)) / 30; return c.map((v, k) => v + (nx[1][k] - v) * t * 0.5); }
    if (i > 0 && e < T[i][0] + 30) { const t = (T[i][0] + 30 - e) / 30, p = T[i - 1][1]; return c.map((v, k) => v + (p[k] - v) * t * 0.5); }
    return c; };
  const lx = -0.55, ly = 0.55, lz = 0.63, ln = Math.hypot(lx, ly, lz), dd = 0.18, ex = LAND.shade / 6076;
  for (let j = 0; j < H; j++) {
    const y = y1 - (j + 0.5) / S;
    for (let i = 0; i < W; i++) {
      const x = x0 + (i + 0.5) / S, o = (j * W + i) * 4;
      if (isWater(x, y)) { const c = hex(LAND.water); d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; continue; }
      const e = g.sample(x, y), gx = (g.sample(x + dd, y) - g.sample(x - dd, y)) / (2 * dd) * ex, gy = (g.sample(x, y + dd) - g.sample(x, y - dd)) / (2 * dd) * ex;
      const nl = Math.hypot(gx, gy, 1), sh = ((-gx * lx - gy * ly + lz) / nl) / (lz / ln) / ln;
      const k = Math.max(0.62, Math.min(1.1, 1 + (sh - 1) * 0.9)), c = tint(e);
      d[o] = Math.min(255, c[0] * k); d[o + 1] = Math.min(255, c[1] * k); d[o + 2] = Math.min(255, c[2] * k); d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return cv;
}

// ---------------------------------------------------------------- contours: marching squares on the height grid
function contours() {
  const g = heightGrid(), { nx, ny, data, step, x0, y0 } = g, out = [];
  const levels = []; for (let v = LAND.minContour; v < g.max; v += LAND.contour) levels.push(v);
  for (const lev of levels) {
    const pt = new Map(), adj = new Map();
    const key = (t, i, j) => t + i + ',' + j;
    const ept = (t, i, j) => { const k = key(t, i, j); if (!pt.has(k)) { const a = data[j * nx + i], b = t === 'h' ? data[j * nx + i + 1] : data[(j + 1) * nx + i], s = (lev - a) / (b - a);
      pt.set(k, t === 'h' ? [x0 + (i + s) * step, y0 + j * step] : [x0 + i * step, y0 + (j + s) * step]); } return k; };
    const link = (a, b) => { (adj.get(a) || adj.set(a, []).get(a)).push(b); (adj.get(b) || adj.set(b, []).get(b)).push(a); };
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const a = data[j * nx + i], b = data[j * nx + i + 1], c = data[(j + 1) * nx + i + 1], dv = data[(j + 1) * nx + i];
      const m = (a >= lev ? 1 : 0) | (b >= lev ? 2 : 0) | (c >= lev ? 4 : 0) | (dv >= lev ? 8 : 0); if (m === 0 || m === 15) continue;
      const S = () => ept('h', i, j), E = () => ept('v', i + 1, j), N = () => ept('h', i, j + 1), Wd = () => ept('v', i, j);
      switch (m) {
        case 1: case 14: link(S(), Wd()); break; case 2: case 13: link(S(), E()); break; case 4: case 11: link(E(), N()); break; case 8: case 7: link(N(), Wd()); break;
        case 3: case 12: link(Wd(), E()); break; case 6: case 9: link(S(), N()); break;
        case 5: case 10: { const ctr = (a + b + c + dv) / 4 >= lev; if ((m === 5) === ctr) { link(S(), E()); link(N(), Wd()); } else { link(S(), Wd()); link(E(), N()); } break; }
      }
    }
    // walk the links into lines, then simplify and smooth them
    const seen = new Set();
    const walk = (start) => { const line = [start]; seen.add(start); let cur = start; for (;;) { const nb = (adj.get(cur) || []).find((n) => !seen.has(n)); if (!nb) break; seen.add(nb); line.push(nb); cur = nb; } return line; };
    for (const [k, nb] of adj) if (!seen.has(k) && nb.length === 1) { const l = walk(k); out.push({ lev, pts: l.map((q) => pt.get(q)), closed: false }); }
    for (const k of adj.keys()) if (!seen.has(k)) { const l = walk(k); out.push({ lev, pts: l.map((q) => pt.get(q)), closed: true }); }
  }
  return out.filter((c) => c.pts.length > 5).map((c) => ({ ...c, pts: chaikin(simplify(c.pts, 0.03), c.closed) }));
}
function simplify(pts, tol) { if (pts.length < 3) return pts; const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1; const st = [[0, pts.length - 1]];
  while (st.length) { const [a, b] = st.pop(); let md = 0, mi = -1; const [ax, ay] = pts[a], [bx, by] = pts[b], dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1e-9;
    for (let i = a + 1; i < b; i++) { const d = Math.abs((pts[i][0] - ax) * dy - (pts[i][1] - ay) * dx) / l; if (d > md) { md = d; mi = i; } }
    if (md > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]); } }
  return pts.filter((_, i) => keep[i]); }
function chaikin(pts, closed) { if (pts.length < 3) return pts; const o = closed ? [] : [pts[0]]; const n = pts.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) { const p = pts[i], q = pts[(i + 1) % n]; o.push([p[0] * 0.75 + q[0] * 0.25, p[1] * 0.75 + q[1] * 0.25], [p[0] * 0.25 + q[0] * 0.75, p[1] * 0.25 + q[1] * 0.75]); }
  if (!closed) o.push(pts[n - 1]); return o; }

// a town: an irregular blob round its centre
function townShape(c) { const r = rng(c.seed * 977 + 13), n = 30, ph = [r() * 6.28, r() * 6.28, r() * 6.28], pts = [];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = 1 + 0.16 * Math.sin(a * 2 + ph[0]) + 0.1 * Math.sin(a * 3 + ph[1]) + 0.07 * Math.sin(a * 5 + ph[2]) + (r() - 0.5) * 0.08;
    pts.push([c.x + Math.cos(a) * c.r * k * 1.08, c.y + Math.sin(a) * c.r * k * 0.92]); }
  return chaikin(pts, true); }
// highest point of the grid within a distance of a polyline
function summit(pts, within) { const g = heightGrid(); let best = -1, at = null; const [x0, y0, x1, y1] = BOUNDS;
  for (let y = y0; y <= y1; y += g.step) for (let x = x0; x <= x1; x += g.step) { let d = 1e9; for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); d = Math.min(d, Math.hypot(x - ax - dx * t, y - ay - dy * t)); }
    if (d < within) { const e = g.sample(x, y); if (e > best) { best = e; at = [x, y]; } } }
  return { at, ft: Math.round(best / 10) * 10 }; }

// ================================================================= the chart
export function createChart(host, opts = {}) {
  const pre = 'asc' + (++UID), [bx0, by0, bx1, by1] = BOUNDS;
  const listeners = { pick: [], hover: [] }, emit = (ev, v) => listeners[ev].forEach((cb) => cb(v));
  host.classList.add('as-chart-host');
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  const svg = el('svg', { class: `${pre} pg as-chart`, xmlns: NS, role: 'group', 'aria-label': 'Sectional-style chart of the fictional region (not for navigation)', preserveAspectRatio: 'xMidYMid meet' });
  svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none';
  host.appendChild(svg);
  el('style', {}, svg).textContent = css(pre);
  const defs = el('defs', {}, svg);
  { const cp = el('clipPath', { id: `${pre}-region`, clipPathUnits: 'userSpaceOnUse' }, defs); el('rect', { x: bx0, y: -by1, width: bx1 - bx0, height: by1 - by0 }, cp); }
  const clip = `url(#${pre}-region)`;
  const L0 = el('g', { class: 'land', 'clip-path': clip }, svg), LA = el('g', { class: 'airspace', 'clip-path': clip }, svg), LP = el('g', { class: 'airports' }, svg), LT = el('g', { class: 'labels' }, svg), LH = el('g', { class: 'hits' }, svg), LO = el('g', { class: 'own' }, svg);
  const scaled = [];                                   // { g, x, y, rot } groups kept at a steady size on screen
  const labels = [];                                   // { g, x, y, kind, ids, box }
  const sym = (parent, x, y, rot = 0, cls = 'sym') => { const g = el('g', { class: cls }, parent); const s = { g, x, y, rot }; scaled.push(s); return s; };

  // ---- the land
  const t0 = performance.now();
  const relief = makeRelief();
  el('rect', { class: 'paper', x: bx0, y: -by1, width: bx1 - bx0, height: by1 - by0, fill: '#e4ddc6' }, L0);
  const rimg = el('image', { class: 'relief', x: bx0, y: -by1, width: bx1 - bx0, height: by1 - by0, preserveAspectRatio: 'none' }, L0);
  rimg.setAttribute('href', relief.toDataURL('image/jpeg', 0.9));
  { const g = el('g', { class: 'grat' }, L0); for (let x = Math.ceil(bx0 / 10) * 10; x <= bx1; x += 10) el('path', { class: 'nss', d: `M${x},${-by0}V${-by1}` }, g); for (let y = Math.ceil(by0 / 10) * 10; y <= by1; y += 10) el('path', { class: 'nss', d: `M${bx0},${-y}H${bx1}` }, g); }
  const CT = contours();
  { const g = el('g', { class: 'contours' }, L0); for (const c of CT) el('path', { class: 'contour nss' + (c.lev % LAND.index === 0 ? ' ix' : ''), d: pathD(c.pts, c.closed) }, g); }
  // water: the rivers (thin, a little wider downstream) and the lake with its shoreline
  for (const r of L.rivers) { const pts = chaikin(chaikin(r.pts, false), false); el('path', { class: 'nss', d: pathD(pts, false), fill: 'none', stroke: LAND.river, 'stroke-width': r.name === 'Bend River' ? 1.6 : 1.15, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, L0); }
  { const lk = L.lake, pts = Array.from({ length: 72 }, (_, i) => { const a = i / 72 * Math.PI * 2; return [lk.x + Math.cos(a) * lk.rx, lk.y + Math.sin(a) * lk.ry]; });
    el('path', { class: 'nss', d: pathD(pts), fill: LAND.water, stroke: LAND.shore, 'stroke-width': 1.1 }, L0); }
  // towns (yellow), then roads over them
  for (const c of L.cities) el('path', { class: 'nss', d: pathD(townShape(c)), fill: LAND.town, stroke: LAND.townEdge, 'stroke-width': 0.8, 'stroke-linejoin': 'round' }, L0);
  for (const r of L.roads) { const pts = chaikin(r.pts, false);
    if (r.kind === 'interstate') { el('path', { class: 'nss', d: pathD(pts, false), fill: 'none', stroke: LAND.road, 'stroke-width': 3.2, 'stroke-linejoin': 'round' }, L0); el('path', { class: 'nss', d: pathD(pts, false), fill: 'none', stroke: '#f3efe1', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, L0); }
    else el('path', { class: 'nss', d: pathD(pts, false), fill: 'none', stroke: LAND.road, 'stroke-width': 1.25, 'stroke-linejoin': 'round' }, L0); }
  el('rect', { class: 'neat nss', x: bx0, y: -by1, width: bx1 - bx0, height: by1 - by0 }, L0);

  // ---- airspace
  const els = new Map();                               // id -> { g, a, drawn }
  for (const a of AIRSPACE) {
    const s = SYM[a.kind]; if (!s) { els.set(a.id, { a, g: null, drawn: false }); continue; }
    const outer = outline(a.shape, 160), inner = ringInner(a.shape, 160), dOuter = pathD(outer), dRing = inner ? dOuter + pathD(inner) : dOuter;
    const g = el('g', { class: `as-el k-${a.kind}${a.kind === 'TFR' ? ' tfr' : ''}`, 'data-id': a.id }, LA);
    if (a.kind === 'TFR') g.style.display = 'none';
    g.style.setProperty('--w', s.width || 2);
    el('path', { class: 'area', d: dRing }, g);
    el('path', { class: 'halo nss', d: dOuter }, g);
    if (s.line === 'vignette') {
      const cp = el('clipPath', { id: `${pre}-cp-${a.id}`, clipPathUnits: 'userSpaceOnUse' }, defs); el('path', { d: dOuter }, cp);
      const v = el('g', { 'clip-path': `url(#${pre}-cp-${a.id})` }, g), V = s.vignette;
      for (let i = 1; i <= V.steps; i++) el('path', { class: 'vig', d: dOuter, 'stroke-width': f(2 * V.width * i / V.steps), 'stroke-opacity': V.alpha }, v);
      el('path', { class: 'ln nss', d: dOuter, style: '--w:.9;stroke-opacity:.55' }, g);
    } else if (s.line === 'hatch') {
      const cp = el('clipPath', { id: `${pre}-cp-${a.id}`, clipPathUnits: 'userSpaceOnUse' }, defs); el('path', { d: dOuter }, cp);
      const h = s.hatch, v = el('g', { 'clip-path': `url(#${pre}-cp-${a.id})` }, g);
      const hp = el('path', { class: 'hatch nss', d: dOuter }, v); hp.style.cssText = `--hb:${h.band};--ht:${h.tick};--hg:${h.gap}`;
      el('path', { class: 'ln nss', d: dOuter }, g);
    } else {
      const ln = el('path', { class: 'ln nss' + (s.dash ? ' dash' : ''), d: dOuter }, g); if (s.dash) ln.style.cssText = `--d1:${s.dash[0]};--d2:${s.dash[1]}`;
      if (inner) { const l2 = el('path', { class: 'ln nss' + (s.dash ? ' dash' : ''), d: pathD(inner) }, g); if (s.dash) l2.style.cssText = ln.style.cssText; }
    }
    // the hit path along its outer edge: wide, invisible, focusable
    const hit = el('path', { class: 'hit nss', d: dOuter, 'data-id': a.id, tabindex: a.kind === 'TFR' ? -1 : 0, role: 'button', 'aria-label': a.name }, LH);
    if (a.kind === 'TFR') hit.style.display = 'none';
    els.set(a.id, { a, g, hit, drawn: a.kind !== 'TFR' });
  }

  // ---- labels (each in a group kept at a steady size on screen)
  const label = (kind, x, y, build, { ids = null, rot = 0, cls = '' } = {}) => {
    const s = sym(LT, x, y, rot, 'lbl ' + kind + (cls ? ' ' + cls : '')); s.kind = kind; s.ids = ids;
    if (ids) { s.g.setAttribute('data-id', ids[0]); const k = byKind(ids[0]); if (k) s.g.classList.add('k-' + k); }
    build(s.g); labels.push(s); return s; };
  const byKind = (id) => els.get(id)?.a.kind;
  const T = (g, x, y, txt, a = {}) => { const t = el('text', { x, y, 'font-size': a.size || 11, fill: a.fill || INK, 'font-weight': a.weight || 400, 'text-anchor': a.anchor || 'middle', 'font-style': a.italic ? 'italic' : null, 'letter-spacing': a.ls || null }, g); t.textContent = txt; return t; };
  // airspace altitudes: ceiling over floor, in hundreds of feet MSL (Class B and C); the Class D ceiling in a dashed box
  const hund = (lim) => (lim.ref === 'SFC' ? 'SFC' : String(Math.round(lim.ft / 100)));
  for (const a of AIRSPACE) {
    if (!a.label || !SYM[a.kind]) continue; const c = SYM[a.kind].color, at = a.labelAt;
    if (a.kind === 'B' || a.kind === 'C') label('as', at[0], at[1], (g) => { el('rect', { class: 'pill', x: -19, y: -19, width: 38, height: 36, rx: 6 }, g);
      T(g, 0, -4, hund(a.ceil), { size: 13.5, weight: 700, fill: c }); el('path', { d: 'M-13,0H13', stroke: c, 'stroke-width': 1.6 }, g); T(g, 0, 13, hund(a.floor), { size: 13.5, weight: 700, fill: c }); }, { ids: [a.id] });
    else if (a.kind === 'D') label('as', at[0], at[1], (g) => { el('rect', { class: 'pill', x: -17, y: -14, width: 34, height: 26, rx: 5 }, g);
      el('rect', { x: -13, y: -10.5, width: 26, height: 19, fill: 'none', stroke: c, 'stroke-width': 1.3, 'stroke-dasharray': '3 2' }, g); T(g, 0, 4.2, hund(a.ceil), { size: 12.5, weight: 700, fill: c }); }, { ids: [a.id] });
    else if (a.kind === 'VEIL') { const b = a.labelBrg * Math.PI / 180, x = a.shape.cx + Math.sin(b) * a.shape.r, y = a.shape.cy + Math.cos(b) * a.shape.r, rot = ((a.labelBrg + 90) % 180) - 90;
      label('veil', x, y, (g) => { el('rect', { class: 'pill', x: -70, y: -20, width: 140, height: 18, rx: 5 }, g); T(g, 0, -7, a.label, { size: 10.5, weight: 700, fill: c, ls: '.6px' }); }, { ids: [a.id], rot }); }
    else if (a.kind === 'TFR') { /* drawn by setTfr */ }
    else label('as', at[0], at[1], (g) => { const w = a.label.length * 8.4 + 14; el('rect', { class: 'pill', x: -w / 2, y: -13, width: w, height: 21, rx: 5 }, g); T(g, 0, 3, a.label, { size: 12, weight: 700, fill: c, ls: '.5px' }); }, { ids: [a.id] });
  }
  // the TFR tag (only while the TFR is shown)
  const tfrA = AIRSPACE.find((a) => a.kind === 'TFR');
  const tfrTag = tfrA && label('as', tfrA.shape.cx, tfrA.shape.cy, (g) => { el('rect', { x: -58, y: -12, width: 116, height: 21, rx: 10.5, fill: SYM.TFR.color }, g); const t = T(g, 0, 3.5, 'TFR · from a NOTAM', { size: 10.5, weight: 700, fill: '#fff' }); t.style.stroke = 'none'; }, { ids: [tfrA.id] });
  if (tfrTag) { tfrTag.hidden = true; tfrTag.g.classList.add('gone'); }

  // ---- airports: symbols, then data blocks
  const aptRects = [];
  for (const ap of REGION.airports) {
    const c = ap.tower === 'none' ? MAG : BLUE, long = ap.runways.some((r) => r.len > APT.LONG_RWY), turf = ap.runways.every((r) => r.surface === 'turf');
    const s = sym(LP, ap.x, ap.y, 0, 'sym apt'), g = s.g; g.setAttribute('data-apt', ap.id);
    if (long) {
      // the runway pattern itself, outlined, to scale (drawn in NM inside a group scaled back from px)
      const rg = el('g', { class: 'rwys' }, LP);
      for (const r of ap.runways) { const len = r.len / 6076.12, b = r.hdg * Math.PI / 180, ux = Math.sin(b), uy = Math.cos(b), px = uy * 0.07, py = -ux * 0.07, cx = ap.x + (r.cx || 0), cy = ap.y + (r.cy || 0);
        const pts = [[cx - ux * len / 2 + px, cy - uy * len / 2 + py], [cx + ux * len / 2 + px, cy + uy * len / 2 + py], [cx + ux * len / 2 - px, cy + uy * len / 2 - py], [cx - ux * len / 2 - px, cy - uy * len / 2 - py]];
        el('path', { class: 'nss', d: pathD(pts), fill: '#fff', stroke: c, 'stroke-width': 1.5 }, rg); }
      if (ap.beacon) { const st = sym(LP, ap.x, ap.y + 1.25, 0, 'sym apt'); star(st.g, 0, 0, APT.star, c); }
      aptRects.push({ x: ap.x, y: ap.y, w: 2.0, h: 2.0, nm: true, id: ap.id });
    } else {
      if (ap.fuel && !turf) for (const t of APT.fuelTicks) { const b = t * Math.PI / 180, r0 = APT.r - 0.4, r1 = APT.r + APT.tickLen; el('path', { d: `M${f(Math.sin(b) * r0)},${f(-Math.cos(b) * r0)}L${f(Math.sin(b) * r1)},${f(-Math.cos(b) * r1)}`, stroke: c, 'stroke-width': 2.2 }, g); }
      if (turf) el('circle', { r: APT.r - 0.6, fill: '#fff', 'fill-opacity': 0.6, stroke: c, 'stroke-width': 1.7 }, g);
      else {
        el('circle', { r: APT.r, fill: c }, g);
        const maxLen = Math.max(...ap.runways.map((r) => r.len));
        for (const r of ap.runways) { const b = r.hdg * Math.PI / 180, h = (APT.r - 1.6) * (0.55 + 0.45 * r.len / maxLen), ox = (r.cx || 0) * 3.2, oy = -(r.cy || 0) * 3.2;
          el('path', { d: `M${f(ox - Math.sin(b) * h)},${f(oy + Math.cos(b) * h)}L${f(ox + Math.sin(b) * h)},${f(oy - Math.cos(b) * h)}`, stroke: '#fff', 'stroke-width': 1.7, 'stroke-linecap': 'butt' }, g); }
      }
      if (ap.beacon) star(g, 0, -APT.r - APT.star - 0.6, APT.star, c);
      aptRects.push({ x: ap.x, y: ap.y, w: 22, h: 26, px: true, id: ap.id });
    }
    // the data block, in the FAA order: name (id) / CT - freq ★ (C) / ATIS or AWOS / elevation, lights, longest runway, UNICOM (C) / RP
    const lines = [];
    lines.push([{ t: `${ap.name.toUpperCase()} (${short(ap.id)})`, b: 1 }]);
    if (ap.ct) lines.push(ap.tower === 'part' ? [{ t: `CT - ${ap.ct}` }, { star: 1 }, { cc: 1 }] : [{ t: `CT - ${ap.ct}` }]);
    if (ap.atis) lines.push([{ t: `ATIS ${ap.atis}` }]);
    if (ap.awos) lines.push([{ t: ap.awos }]);
    const lt = ap.lights && ap.lights !== '-' ? ` ${ap.lights}` : '';
    lines.push(ap.ctaf ? [{ t: `${ap.elev}${lt} ${ap.longest} ${ap.ctaf}` }, { cc: 1 }] : [{ t: `${ap.elev}${lt} ${ap.longest} ${ap.unicom || ''}`.trim() }]);
    if (ap.rp) lines.push([{ t: `RP ${ap.rp}` }]);
    const [lx, ly] = ap.label.at;
    // where its words may go: where the region file puts them, else right of the symbol, left, below, above
    const cands = [{ x: lx, y: ly }, { x: ap.x, y: ap.y, fx: (b) => [long ? 14 : 13, -b.y - 8] }, { x: ap.x, y: ap.y, fx: (b) => [-b.w - (long ? 14 : 13), -b.y - 8] },
      { x: ap.x, y: ap.y, fx: (b) => [-b.w / 2, -b.y + (long ? 14 : 15)] }, { x: ap.x, y: ap.y, fx: (b) => [-b.w / 2, -b.y - b.h - (long ? 14 : 19)] }];
    for (const kind of ['block', 'apt']) { const s = label(kind, lx, ly, (g) => block(g, kind === 'block' ? lines : lines.slice(0, 1), c, 0), { cls: 'apt-' + ap.id }); s.cands = cands; s.apt = ap.id; }
  }
  function star(g, x, y, r, c) { const p = []; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.42 : r; p.push(`${f(x + Math.cos(a) * rr)},${f(y + Math.sin(a) * rr)}`); } el('path', { d: 'M' + p.join('L') + 'Z', fill: c, stroke: PAPER, 'stroke-width': 0.8, 'stroke-linejoin': 'round' }, g); }
  // one data block: left-aligned lines; a star and a circled C are drawn by hand where their placeholders landed
  function block(g, lines, c, x0) {
    const marks = [];
    lines.forEach((ln, i) => { let s = ''; const ms = []; for (const tk of ln) { if (tk.t) s += (s ? '' : '') + tk.t; if (tk.star) { s += '   '; ms.push({ star: 1, at: s.length - 2 }); } if (tk.cc) { s += '  C'; ms.push({ cc: 1, at: s.length - 1 }); } }
      const t = T(g, x0, i * 12.5, s, { size: i === 0 ? 10.8 : 10, weight: i === 0 ? 700 : 400, fill: c, anchor: 'start' }); for (const m of ms) marks.push({ ...m, t }); });
    g.__marks = marks; g.__c = c;
  }

  // ---- the rest of the map's words
  const big = L.cities.filter((c) => c.big);
  for (const c of L.cities) label(c.big ? 'city' : 'town', c.x + (c.big ? 0 : 0), c.y - c.r * (c.big ? 0.15 : 1) - (c.big ? 0 : 0.35), (g) => T(g, 0, c.big ? 4 : 9, c.big ? c.name : c.name, { size: c.big ? 12 : 9.5, weight: c.big ? 700 : 400, ls: c.big ? '1.5px' : null }));
  void big;
  for (const r of L.ranges.filter((q) => q.name)) { const a = r.pts[0], b = r.pts[r.pts.length - 1], m = r.pts[Math.floor(r.pts.length / 2)]; let ang = -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
    const sm = summit(r.pts, r.half * 1.4);
    label('range', (a[0] + b[0]) / 2 * 0.5 + m[0] * 0.5, (a[1] + b[1]) / 2 * 0.5 + m[1] * 0.5 - r.half * 0.9, (g) => T(g, 0, 0, r.name.toUpperCase(), { size: 10.5, fill: '#6b4a2a', italic: 1, ls: '3px' }), { rot: ang });
    if (sm.at) label('spot', sm.at[0], sm.at[1], (g) => { el('circle', { r: 1.8, fill: INK }, g); T(g, 4, -3, String(sm.ft), { size: 9.5, anchor: 'start', weight: 700 }); }); }
  { const R = L.ridge, sy = R.peakY, sx = ridgeX(sy); label('spot', sx, sy, (g) => { el('circle', { r: 2.2, fill: INK }, g); T(g, 5, -3, String(Math.round(ridgeCrestFt(sy))), { size: 10, anchor: 'start', weight: 700 }); });
    const ry = R.passY, rx = ridgeX(ry);
    label('pass', rx, ry, (g) => { el('path', { d: 'M-6,-6Q0,-1.5 6,-6M-6,6Q0,1.5 6,6', fill: 'none', stroke: INK, 'stroke-width': 1.6 }, g);
      T(g, 9, -1, R.passName.toUpperCase(), { size: 9.5, anchor: 'start', weight: 700, ls: '.4px' }); T(g, 9, 10, String(R.pass), { size: 9.5, anchor: 'start', weight: 700 }); });
    const mid = (R.y0 + R.y1) / 2 - 3.2; label('range', ridgeX(mid) - 2.1, mid, (g) => T(g, 0, 0, R.name.toUpperCase(), { size: 10.5, fill: '#6b4a2a', italic: 1, ls: '3px' }), { rot: -90 }); }
  for (const o of L.obstacles) label('obst', o.x, o.y, (g) => { el('path', { d: 'M-3.4,4L0,-7L3.4,4', fill: 'none', stroke: INK, 'stroke-width': 1.3, 'stroke-linejoin': 'round' }, g); el('circle', { cy: 4, r: 1.3, fill: INK }, g);
    T(g, 5, -4, String(o.msl), { size: 9.5, anchor: 'start', weight: 700 }); T(g, 5, 7, `(${o.agl})`, { size: 9, anchor: 'start' }); });
  { const lk = L.lake; label('lake', lk.x, lk.y, (g) => T(g, 0, 3, lk.name, { size: 9.5, fill: '#245f93', italic: 1 })); }
  for (const r of L.rivers) { const i = Math.floor(r.pts.length * 0.55), a = r.pts[i - 1], b = r.pts[i]; let ang = -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
    label('river', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (g) => T(g, 0, -4, r.name, { size: 9, fill: '#245f93', italic: 1 }), { rot: ang }); }
  for (const r of L.roads) { const i = Math.floor(r.pts.length * (r.kind === 'interstate' ? 0.3 : 0.62)), p = r.pts[i];
    label('shield', p[0], p[1], (g) => { if (r.kind === 'interstate') el('path', { d: 'M-8,-8H8Q9,1 0,9Q-9,1 -8,-8Z', fill: '#fff', stroke: INK, 'stroke-width': 1.2 }, g); else el('rect', { x: -9, y: -7, width: 18, height: 13, rx: 2, fill: '#fff', stroke: INK, 'stroke-width': 1.1 }, g);
      const t = T(g, 0, 3, r.name, { size: 9, weight: 700 }); t.style.stroke = 'none'; }); }

  // ---- own ship
  const plane = sym(LO, 0, 0, 0, 'sym own'); plane.g.style.display = 'none';
  el('path', { d: 'M0,-11 C1.5,-11 1.8,-8 1.8,-5 L1.8,-2 L11,1.5 L11,4 L1.8,2.6 L1.4,7.5 L4.6,9.6 L4.6,11.4 L0,10.3 L-4.6,11.4 L-4.6,9.6 L-1.4,7.5 L-1.8,2.6 L-11,4 L-11,1.5 L-1.8,-2 L-1.8,-5 C-1.8,-8 -1.5,-11 0,-11Z', fill: INK, stroke: '#fff', 'stroke-width': 1.6, 'stroke-linejoin': 'round', 'paint-order': 'stroke' }, plane.g);

  // ---- the frame round the chart: scale bar, north arrow, the fictional note (HTML, steady in the corners)
  const over = document.createElement('div'); over.className = 'as-chart-over';
  over.style.cssText = 'position:absolute;inset:0;pointer-events:none;font:700 10px/1.2 "B612",system-ui,sans-serif;color:#1d2328';
  over.innerHTML = `<div class="as-scale" style="position:absolute;left:10px;bottom:9px;padding:4px 7px 5px;background:rgba(251,248,239,.9);border:1px solid rgba(29,35,40,.25);border-radius:5px"><div class="as-sbar" style="height:5px;border:1.4px solid #1d2328;border-top:0;width:60px"></div><div class="as-stxt" style="margin-top:2px">10 NM</div></div>
<div class="as-north" style="position:absolute;right:10px;top:9px;width:26px;height:34px;background:rgba(251,248,239,.9);border:1px solid rgba(29,35,40,.25);border-radius:5px;display:grid;place-items:center"><svg width="14" height="26" viewBox="0 0 14 26" aria-hidden="true"><path d="M7 1L12.5 15H1.5Z" fill="#1d2328"/><text x="7" y="25" text-anchor="middle" font-size="9" font-weight="700" fill="#1d2328" font-family="B612,system-ui,sans-serif">N</text></svg></div>
<div class="as-fict" style="position:absolute;right:10px;bottom:9px;padding:3px 7px;background:rgba(251,248,239,.9);border:1px solid rgba(179,37,122,.45);border-radius:5px;color:#8c1d5f;letter-spacing:.5px;font-size:9.5px">FICTIONAL · NOT FOR NAVIGATION</div>`;
  host.appendChild(over);
  const sbar = over.querySelector('.as-sbar'), stxt = over.querySelector('.as-stxt');
  const small = () => { const w = host.clientWidth; over.style.fontSize = w < 460 ? '8.5px' : '10px'; over.querySelector('.as-fict').style.fontSize = w < 460 ? '8px' : '9.5px'; over.querySelector('.as-fict').textContent = w < 380 ? 'FICTIONAL · NOT FOR NAV' : 'FICTIONAL · NOT FOR NAVIGATION'; };

  // ---------------------------------------------------------------- view
  let vb = { x: bx0, y: -by1, w: bx1 - bx0, h: by1 - by0 }, want = [bx0, by0, bx1, by1], anim = 0, ppn = 1;
  const size = () => { const r = svg.getBoundingClientRect(); return [Math.max(1, r.width), Math.max(1, r.height)]; };
  function fit(v) {
    const [W, H] = size(), A = W / H; let [x0, y0, x1, y1] = v; const pad = 0.03 * Math.max(x1 - x0, y1 - y0);
    x0 -= pad; x1 += pad; y0 -= pad; y1 += pad; let w = x1 - x0, h = y1 - y0; const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    if (w / h < A) w = h * A; else h = w / A;
    let nx0 = cx - w / 2, ny0 = cy - h / 2;
    const RW = bx1 - bx0, RH = by1 - by0;
    nx0 = w >= RW ? bx0 - (w - RW) / 2 : Math.min(Math.max(nx0, bx0), bx1 - w);
    ny0 = h >= RH ? by0 - (h - RH) / 2 : Math.min(Math.max(ny0, by0), by1 - h);
    return { x: nx0, y: -(ny0 + h), w, h };
  }
  function apply(v) {
    vb = v; svg.setAttribute('viewBox', `${f(v.x)} ${f(v.y)} ${f(v.w)} ${f(v.h)}`);
    const [W] = size(); ppn = W / v.w; const k = lscale(ppn) / ppn;
    for (const s of scaled) { const c = s.cur || s; s.g.setAttribute('transform', `translate(${f(c.x)},${f(-c.y)})${s.rot ? ` rotate(${f(s.rot)})` : ''} scale(${k.toPrecision(4)})${c.dx || c.dy ? ` translate(${f(c.dx || 0)},${f(c.dy || 0)})` : ''}`); }
    // the scale bar: 5, 10 or 20 NM, whichever is about 50 to 110 px
    const nm = [2, 5, 10, 20, 40].find((n) => n * ppn >= 46) || 40; sbar.style.width = Math.round(nm * ppn) + 'px'; stxt.textContent = nm + ' NM';
  }
  function setView(v, { animate = true } = {}) {
    if (typeof v === 'string') v = (REGION.pieces.find((p) => p.id === v) || {}).view || BOUNDS;
    want = v.slice(); const to = fit(want), from = { ...vb }; cancelAnimationFrame(anim);
    declutter(to);
    if (!animate || RM || !host.isConnected) { apply(to); return; }
    const t0 = performance.now(), T = 700;
    // zoom in log space so a big change of scale feels even
    const lw0 = Math.log(from.w), lw1 = Math.log(to.w), c0 = [from.x + from.w / 2, from.y + from.h / 2], c1 = [to.x + to.w / 2, to.y + to.h / 2], ar = to.h / to.w;
    const step = (now) => { const t = Math.min(1, (now - t0) / T), e = ease(t), w = Math.exp(lw0 + (lw1 - lw0) * e), h = t < 1 ? w * (from.h / from.w + (ar - from.h / from.w) * e) : to.h;
      // keep the centre moving in screen terms: weight it by the scale so the target does not swing out of view
      const cx = c0[0] + (c1[0] - c0[0]) * e, cy = c0[1] + (c1[1] - c0[1]) * e;
      apply(t < 1 ? { x: cx - w / 2, y: cy - h / 2, w, h } : to); if (t < 1) anim = requestAnimationFrame(step); };
    anim = requestAnimationFrame(step);
  }

  // ---------------------------------------------------------------- labels: measure once, then keep the ones that fit
  let measured = false;
  function measure() {
    if (!svg.isConnected || svg.getBoundingClientRect().width < 2) return false;
    for (const s of labels) {
      const m = s.g.__marks; if (m) { for (const old of s.g.querySelectorAll('.mk')) old.remove();
        for (const mk of m) { let r; try { r = mk.t.getExtentOfChar(mk.at); } catch { r = null; } if (!r) continue;
          if (mk.cc) el('circle', { class: 'mk', cx: r.x + r.width / 2, cy: r.y + r.height / 2 + 0.3, r: Math.max(r.width * 0.72, r.height * 0.4), fill: 'none', stroke: s.g.__c, 'stroke-width': 1 }, s.g);
          else star(s.g, r.x + r.width / 2, r.y + r.height / 2 + 0.5, 4.1, s.g.__c), s.g.lastChild.classList.add('mk'); } }
      const b = s.g.getBBox(); s.box = { x: b.x, y: b.y, w: b.width, h: b.height };
      if (s.ids && s.box.w) { const pill = s.g.querySelector('.pill'); if (pill && s.kind === 'block') { /* none */ } }
    }
    measured = true; return true;
  }
  function declutter(v = vb) {
    if (!measured && !measure()) return;
    const [W, H] = size(), k = W / v.w, ls = lscale(k), placed = [], asPlaced = [];
    for (const r of aptRects) { if (r.px) placed.push({ x: (r.x - v.x) * k - r.w * ls / 2, y: (-r.y - v.y) * k - (r.h / 2 + 4) * ls, w: r.w * ls, h: r.h * ls, apt: r.id }); else placed.push({ x: (r.x - r.w / 2 - v.x) * k, y: (-r.y - r.h / 2 - v.y) * k, w: r.w * k, h: r.h * k, apt: r.id }); }
    // the scale bar, north arrow and note in the corners
    const hr = host.getBoundingClientRect(); for (const n of over.children) { const q = n.getBoundingClientRect(); if (q.width) { const r = { x: q.left - hr.left, y: q.top - hr.top, w: q.width, h: q.height }; placed.push(r); asPlaced.push(r); } }
    const order = labels.slice().sort((a, b) => PRIO[b.kind] - PRIO[a.kind]);
    const aptShown = new Set(), over2 = (r, list, skip) => list.some((p) => (!p.apt || p.apt !== skip) && r.x < p.x + p.w + 2 && r.x + r.w + 2 > p.x && r.y < p.y + p.h + 2 && r.y + r.h + 2 > p.y);
    for (const s of order) {
      let ok = !s.hidden && k >= LOD[s.kind];
      const tag = s.apt && 'apt-' + s.apt;
      if (ok && s.kind === 'apt' && aptShown.has(tag)) ok = false;
      if (ok && s.box) {
        const rot = (s.rot || 0) * Math.PI / 180, cs = Math.cos(rot), sn = Math.sin(rot), ac = Math.abs(cs), as = Math.abs(sn), air = s.kind === 'as' || s.kind === 'veil';
        const fits = (c) => { const [dx, dy] = c.fx ? c.fx(s.box) : [c.dx || 0, c.dy || 0], sx = (c.x - v.x) * k, sy = (-c.y - v.y) * k, bx = (s.box.x + dx + s.box.w / 2) * ls, by = (s.box.y + dy + s.box.h / 2) * ls;
          const cx = sx + bx * cs - by * sn, cy = sy + bx * sn + by * cs, w = (s.box.w * ac + s.box.h * as) * ls, h = (s.box.w * as + s.box.h * ac) * ls, r = { x: cx - w / 2, y: cy - h / 2, w, h };
          const inView = r.x + r.w > 0 && r.y + r.h > 0 && r.x < W && r.y < H;
          if (!inView) return { r, inView, dx, dy };
          // words of the map must sit wholly on the screen and clear of everything placed before them;
          // airspace altitudes only have to stay clear of each other
          if (air) return over2(r, asPlaced) ? null : { r, inView, dx, dy };
          if (r.x < 2 || r.y < 2 || r.x + r.w > W - 2 || r.y + r.h > H - 2) return null;
          return over2(r, placed, s.apt) || over2(r, asPlaced) ? null : { r, inView, dx, dy }; };
        let got = null, pick = null; for (const c of s.cands || [s]) { got = fits(c); if (got) { pick = c; break; } }
        if (!got) ok = false;
        else { if (got.inView) (air ? asPlaced : placed).push(got.r); s.cur = s.cands ? { x: pick.x, y: pick.y, dx: got.dx, dy: got.dy } : null; }
      }
      if (ok && s.kind === 'block') aptShown.add(tag);
      s.g.classList.toggle('off', !ok);
    }
  }

  // ---------------------------------------------------------------- highlight and hover
  const GROUPS = (id) => { if (!id) return []; const out = []; for (const [k, e] of els) if (k === id || e.a.group === id) out.push(e); return out; };
  let hlId = null, hvId = null;
  function mark(id, cls) {
    for (const [, e] of els) e.g?.classList.remove(cls);
    for (const s of labels) if (s.ids) s.g.classList.remove(cls);
    const list = GROUPS(id).filter((e) => e.g && e.drawn);
    for (const e of list) e.g.classList.add(cls);
    const ids = new Set(list.map((e) => e.a.id)); for (const s of labels) if (s.ids && ids.has(s.ids[0])) s.g.classList.add(cls);
    return list.length > 0;
  }
  function highlight(id) { hlId = id || null; const has = mark(hlId, 'hl'); svg.classList.toggle('hl-on', has); return has; }
  function setHover(id) { hvId = id || null; return mark(hvId, 'hv'); }

  // ---------------------------------------------------------------- the reader's pointer and keyboard
  const idAt = (t) => t.closest?.('[data-id]')?.getAttribute('data-id') || null;
  let lastHover;
  const hov = (id) => { if (id === lastHover) return; lastHover = id; emit('hover', id); };
  svg.addEventListener('click', (e) => emit('pick', idAt(e.target)));
  svg.addEventListener('pointerover', (e) => { if (e.pointerType !== 'touch') hov(idAt(e.target)); });
  svg.addEventListener('pointerleave', () => hov(null));
  svg.addEventListener('focusin', (e) => hov(idAt(e.target)));
  svg.addEventListener('focusout', () => hov(null));
  svg.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && idAt(e.target)) { e.preventDefault(); emit('pick', idAt(e.target)); } });

  // ---------------------------------------------------------------- TFR, own ship
  function setTfr(on) {
    if (!tfrA) return; const e = els.get(tfrA.id); e.drawn = !!on; e.g.style.display = on ? '' : 'none'; e.hit.style.display = on ? '' : 'none'; e.hit.setAttribute('tabindex', on ? 0 : -1);
    tfrTag.hidden = !on; tfrTag.g.classList.toggle('gone', !on); declutter(); if (hlId) highlight(hlId); }
  function setPlane(p) { if (!p) { plane.g.style.display = 'none'; return; } plane.x = p.x; plane.y = p.y; plane.rot = p.hdg || 0; plane.g.style.display = ''; apply(vb); }

  // ---------------------------------------------------------------- for the 3D land: the chart without its words
  async function toTexture(width = 4096, { line = 1.6 } = {}) {
    const W = Math.round(width), H = Math.round(width * (by1 - by0) / (bx1 - bx0)), u = (bx1 - bx0) / W * line;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high'; ctx.drawImage(relief, 0, 0, W, H);
    const k = svg.cloneNode(true);
    for (const n of k.querySelectorAll('.labels,.hits,.own,.relief,.paper,.grat,.neat,.tfr,image')) n.remove();
    for (const n of k.querySelectorAll('.hl,.hv')) n.classList.remove('hl', 'hv');
    k.classList.remove('pg', 'hl-on'); k.removeAttribute('style');
    k.setAttribute('viewBox', `${bx0} ${-by1} ${bx1 - bx0} ${by1 - by0}`); k.setAttribute('width', W); k.setAttribute('height', H);
    k.style.setProperty('--u', u + 'px'); k.style.background = 'none';
    for (const n of k.querySelectorAll('.sym')) { const s = scaled.find((q) => q.g.getAttribute('data-apt') && q.g.getAttribute('data-apt') === n.getAttribute('data-apt')) || null; void s;
      const m = /translate\(([^,]+),([^)]+)\)/.exec(n.getAttribute('transform') || ''); if (m) n.setAttribute('transform', `translate(${m[1]},${m[2]}) scale(${u})`); }
    // strokes set as plain attributes (rivers, roads, towns) are px on the page: give them NM widths here
    for (const n of k.querySelectorAll('[stroke-width]')) if (n.classList.contains('nss')) n.setAttribute('stroke-width', f(+n.getAttribute('stroke-width') * u));
    const xml = new XMLSerializer().serializeToString(k);
    const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
    await img.decode(); ctx.drawImage(img, 0, 0, W, H);
    return c;
  }

  // ---------------------------------------------------------------- start
  const ro = new ResizeObserver(() => { cancelAnimationFrame(anim); small(); const v = fit(want); if (!measured) measure(); declutter(v); apply(v); });
  ro.observe(host);
  apply(fit(want)); measure(); declutter();
  if (document.fonts?.ready) document.fonts.ready.then(() => { measured = false; measure(); declutter(); });
  const buildMs = Math.round(performance.now() - t0);
  return {
    el: svg, setView, highlight, setHover, setTfr, setPlane, toTexture,
    on: (ev, cb) => { (listeners[ev] || (listeners[ev] = [])).push(cb); return () => { listeners[ev] = listeners[ev].filter((q) => q !== cb); }; },
    get ppn() { return ppn; }, get view() { return { ...vb }; }, buildMs, relief,
    dispose() { ro.disconnect(); cancelAnimationFrame(anim); svg.remove(); over.remove(); },
  };
}
