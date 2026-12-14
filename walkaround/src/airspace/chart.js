// Section 8, Airspace: the chart. One SVG drawing of the whole fictional region in the manner of an FAA sectional
// chart, built from region.json through geo.js. It is "paper": light, inside the dark studio of the page.
//
//   const chart = createChart(host);
//   chart.setView([x0, y0, x1, y1]);          // a box in NM (region.json pieces[].view), grown to the host's shape
//   chart.highlight('b-shelf1' | 'b' | null);  // an airspace element or a group; false when it has no line on a chart
//   chart.on('pick', (id) => ...);             // a click, tap, Enter or Space on a line, its area or its label
//
// How it is drawn
//   Inside the SVG one NM is U user units and north is up (y flipped). Map features (land, water, roads, towns, the
//   airspace boundaries) are in those units, so they move and grow with the view. Line widths are screen pixels
//   (non-scaling strokes) times --g, a factor that grows a little as the reader zooms in. Text and symbols sit in
//   groups scaled by --t (user units per screen pixel, times the same kind of gentle growth), so a label is the same
//   size in every view. After each change of view the labels are thinned out: by zoom level first (data-min, pixels
//   per NM), then any label that would sit on a more important one is hidden.
//   toTexture() draws a copy without text for the 3D ground. In that copy (class "tex") strokes scale with the
//   drawing and --k turns one screen pixel into user units, so every browser draws the same thickness.
//   Everything FAA-specific about a symbol (color, line pattern, widths) is in SYMBOLS below, in one place.
//   The height grid comes from geo.heightGrid() (about half a second, shared with the 3D scene); the chart's own
//   work on top of it (relief, contours, markup) is about 0.2 s.
import { REGION, BOUNDS, STYLE, outline, ringInner, heightGrid, elevFt, ridgeX, ridgeCrestFt } from './geo.js';

const U = 20;                                    // user units per NM
const NS = 'http://www.w3.org/2000/svg';
const X = (x) => +(x * U).toFixed(1), Y = (y) => +(-y * U).toFixed(1);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let UID = 0;

// ---------------------------------------------------------------- the symbols, in one place
const BLUE = STYLE.B.chart, MAG = STYLE.C.chart, RED = STYLE.TFR.chart;
const INK = '#1f2a33', PAPER = '#f3efe2';
// w: line width in px (times --g). dash: px. band: width in px of the hatched band inside the edge (special use).
// teeth: dash pattern of that band, which makes short strokes at right angles to the edge.
// vig: widths in NM of the stacked strokes that make the fading band of a vignette, inside the edge.
export const SYMBOLS = {
  B:     { color: BLUE, w: 2.6, dash: null },
  C:     { color: MAG, w: 2.4, dash: null },
  D:     { color: BLUE, w: 1.7, dash: '7 4.5' },
  ESFC:  { color: MAG, w: 1.7, dash: '7 4.5' },
  E700:  { color: MAG, w: 0.7, dash: null, vig: Array.from({ length: 14 }, (_, i) => +((i + 1) * 1.05 / 14).toFixed(3)), vigOpacity: 0.05 },
  VEIL:  { color: MAG, w: 0.95, dash: null },
  R:     { color: BLUE, w: 1.1, band: 4.6, teeth: '1 2.1' },
  P:     { color: BLUE, w: 1.1, band: 4.6, teeth: '1 2.1' },
  W:     { color: BLUE, w: 1.1, band: 4.6, teeth: '1 2.1' },
  MOA:   { color: MAG, w: 1.1, band: 4.6, teeth: '1 2.1' },
  ALERT: { color: MAG, w: 1.1, band: 4.6, teeth: '1 2.1' },
  TFR:   { color: RED, w: 2.2, dash: null },
  airportTowered: BLUE, airportOther: MAG,
  water: '#a9cfe6', shore: '#3f86bd', river: '#4b8fc4',
  road: '#5c5148', town: '#f6e36b', townEdge: '#8d7b2c',
  contour: '#a17748', obstacle: '#1d4f8f',
};
// Where the chart's own labels differ from region.json (positions in NM). Wanted in region.json one day.
const OVERRIDE = {
  labelAt: { 'b-core': [36.6, -8.9], 'b-shelf1': [40, 5.5], 'b-shelf2': [40, 12.6], 'c-core': [6, -29.3], 'c-shelf': [6, -33.6], 'd-xyz': [-2.1, 2.0], 'p-901': [-10, -22.9], 'a-901': [-7.4, -9.6], 'tfr-fire': [-14, 2.4] },
  // a label that must keep clear of an airport symbol however far the view is zoomed out: [airport, least distance in px]
  anchor: { 'b-core': ['KXYR', 40], 'c-core': ['KXYH', 30], 'd-xyz': ['KXYZ', 27] },
  block: { KXYZ: [1.0, 1.9], KXYW: [0.9, 1.4], KXYR: [1.9, 1.5], KXYH: [1.1, 1.3], KXYN: [1.0, 1.4], KXYO: [0.9, 1.2], KXYP: [-0.9, 1.1] },   // direction of the data block from its airport
};
// Level of detail: the least zoom (screen px per NM) at which a kind of label shows, and its rank when two collide
// (lower wins). Whole map: about 6 px/NM in a 640 px pane and 3.4 on a phone; a piece: 8 to 28.
const LOD = {
  alt: [0, 1], sua: [0, 2], apname: [0, 3], apshort: 4.7, veil: [4.5, 6], apdata: [9.4, 4], bigtown: [0, 7], town: [8.5, 9], spot: [5.2, 8], pass: [6.5, 8],
  range: [5.2, 11], lake: [8.5, 10], shield: [8.5, 12], obst: [8.5, 13], obstnum: [13, 13], margin: [0, 14], contourMinor: 7,
};

// ---------------------------------------------------------------- small geometry helpers
const pathOf = (pts, close = true) => 'M' + pts.map(([x, y]) => X(x) + ' ' + Y(y)).join('L') + (close ? 'Z' : '');
// a smooth line through points (Catmull-Rom as cubic Beziers)
function curve(pts, close = false, k = 0.5) {
  const n = pts.length, P = (i) => (close ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]);
  let d = 'M' + X(pts[0][0]) + ' ' + Y(pts[0][1]);
  for (let i = 0; i < (close ? n : n - 1); i++) { const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    d += 'C' + X(p1[0] + (p2[0] - p0[0]) * k / 3) + ' ' + Y(p1[1] + (p2[1] - p0[1]) * k / 3) + ' ' + X(p2[0] - (p3[0] - p1[0]) * k / 3) + ' ' + Y(p2[1] - (p3[1] - p1[1]) * k / 3) + ' ' + X(p2[0]) + ' ' + Y(p2[1]); }
  return d + (close ? 'Z' : '');
}
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// an irregular town outline round a centre
function blob(c, n = c.r >= 2 ? 56 : 30) {
  const r = rng(c.seed * 7919 + 13), harm = Array.from({ length: c.r >= 2 ? 9 : 5 }, (_, k) => [(c.r >= 2 ? 0.19 : 0.27) * r() / (k * 0.42 + 1), r() * 6.283]), pts = [];
  for (let i = 0; i < n; i++) { const a = i / n * 6.283185; let m = 0.86; harm.forEach(([amp, ph], k) => { m += amp * Math.sin((k + 2) * a + ph); }); pts.push([c.x + c.r * m * Math.cos(a) * 1.08, c.y + c.r * m * Math.sin(a) * 0.92]); }
  return pts;
}
const areaOf = (a) => { const s = a.shape; if (s.type === 'circle') return Math.PI * s.r * s.r; if (s.type === 'ring') return Math.PI * (s.r1 * s.r1 - s.r0 * s.r0); const p = outline(s, 48); let A = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) A += (p[j][0] + p[i][0]) * (p[j][1] - p[i][1]); return Math.abs(A / 2); };
// the outline path of an element (ring: its outer circle) and its filled area (ring: with the hole)
const edgeD = (a) => pathOf(outline(a.shape, 120));
const areaD = (a) => { const inner = ringInner(a.shape, 120); return edgeD(a) + (inner ? pathOf(inner) : ''); };

// ---------------------------------------------------------------- relief: elevation tints and hill shading, on a canvas
const TINTS = [[800, [196, 219, 172]], [1300, [207, 225, 178]], [1800, [221, 231, 184]], [2400, [236, 233, 186]], [3100, [241, 224, 170]], [3900, [236, 207, 150]], [4800, [226, 186, 130]], [5900, [208, 160, 112]]];
function reliefCanvas(pxPerNm = 16) {
  const g = heightGrid(), [x0, y0, x1, y1] = BOUNDS, W = Math.round((x1 - x0) * pxPerNm), H = Math.round((y1 - y0) * pxPerNm), { nx, ny, data, step } = g;
  // the slope at every grid point (feet per NM, east and north); blended between the points like the heights
  const sx = new Float32Array(nx * ny), sy = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const o = j * nx + i, i0 = Math.max(i - 1, 0), i1 = Math.min(i + 1, nx - 1), j0 = Math.max(j - 1, 0), j1 = Math.min(j + 1, ny - 1);
    sx[o] = (data[j * nx + i1] - data[j * nx + i0]) / ((i1 - i0) * step); sy[o] = (data[j1 * nx + i] - data[j0 * nx + i]) / ((j1 - j0) * step); }
  const ci = new Int32Array(W), cu = new Float32Array(W);
  for (let i = 0; i < W; i++) { const f = clamp(((i + 0.5) / pxPerNm) / step, 0, nx - 1.001); ci[i] = f | 0; cu[i] = f - ci[i]; }
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d'), img = ctx.createImageData(W, H), px = img.data;
  const K = 5.6 / 6076;                                     // slopes stretched 5.6 times so low hills show
  for (let j = 0; j < H; j++) { const f = clamp(((y1 - y0) - (j + 0.5) / pxPerNm) / step, 0, ny - 1.001), gj = f | 0, v = f - gj, row = gj * nx;   // row 0 is the north edge
    for (let i = 0; i < W; i++) {
      const a = row + ci[i], u = cu[i], w00 = (1 - u) * (1 - v), w10 = u * (1 - v), w01 = (1 - u) * v, w11 = u * v;
      const e = data[a] * w00 + data[a + 1] * w10 + data[a + nx] * w01 + data[a + nx + 1] * w11;
      const gx = (sx[a] * w00 + sx[a + 1] * w10 + sx[a + nx] * w01 + sx[a + nx + 1] * w11) * K, gy = (sy[a] * w00 + sy[a + 1] * w10 + sy[a + nx] * w01 + sy[a + nx + 1] * w11) * K;
      let sh = (0.5 * gx - 0.5 * gy + 0.707) / Math.sqrt(gx * gx + gy * gy + 1) / 0.707;   // light from the north-west, 45 degrees up; 1 on flat ground
      sh = clamp(sh, 0.42, 1.45);
      let k = 1; while (k < TINTS.length - 1 && e > TINTS[k][0]) k++;
      const t = clamp((e - TINTS[k - 1][0]) / (TINTS[k][0] - TINTS[k - 1][0]), 0, 1), A = TINTS[k - 1][1], B = TINTS[k][1];
      let r = A[0] + (B[0] - A[0]) * t, gg = A[1] + (B[1] - A[1]) * t, bl = A[2] + (B[2] - A[2]) * t;
      if (sh < 1) { const d = (1 - sh) * 0.66; r = r * (1 - d) + 96 * d; gg = gg * (1 - d) + 84 * d; bl = bl * (1 - d) + 92 * d; }   // shadow: toward a cool dark brown
      else { const d = (sh - 1) * 0.55; r += (255 - r) * d; gg += (252 - gg) * d; bl += (238 - bl) * d; }                            // lit side: toward warm white
      const q = (j * W + i) * 4; px[q] = r; px[q + 1] = gg; px[q + 2] = bl; px[q + 3] = 255;
    } }
  ctx.putImageData(img, 0, 0);
  return cv;
}

// ---------------------------------------------------------------- contours: marching squares on the height grid, chained into lines
function contourPaths(levels) {
  const { nx, ny, data, step, x0, y0 } = heightGrid(), out = new Map();
  for (const lv of levels) {
    // every crossing lies on a grid edge; edge id: horizontal edge from (i, j): 2 * (j * nx + i), vertical: that + 1
    const pt = new Map(), link = new Map();
    const hp = (i, j) => { const id = 2 * (j * nx + i); if (!pt.has(id)) { const a = data[j * nx + i], b = data[j * nx + i + 1]; pt.set(id, [x0 + (i + (lv - a) / (b - a)) * step, y0 + j * step]); } return id; };
    const vp = (i, j) => { const id = 2 * (j * nx + i) + 1; if (!pt.has(id)) { const a = data[j * nx + i], b = data[(j + 1) * nx + i]; pt.set(id, [x0 + i * step, y0 + (j + (lv - a) / (b - a)) * step]); } return id; };
    const seg = (p, q) => { (link.get(p) || link.set(p, []).get(p)).push(q); (link.get(q) || link.set(q, []).get(q)).push(p); };
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const a = data[j * nx + i] > lv, b = data[j * nx + i + 1] > lv, c = data[(j + 1) * nx + i + 1] > lv, d = data[(j + 1) * nx + i] > lv, k = (a ? 1 : 0) | (b ? 2 : 0) | (c ? 4 : 0) | (d ? 8 : 0);
      if (k === 0 || k === 15) continue;
      const S = () => hp(i, j), E = () => vp(i + 1, j), N = () => hp(i, j + 1), Wt = () => vp(i, j);
      switch (k) {
        case 1: case 14: seg(Wt(), S()); break; case 2: case 13: seg(S(), E()); break; case 3: case 12: seg(Wt(), E()); break;
        case 4: case 11: seg(E(), N()); break; case 6: case 9: seg(S(), N()); break; case 7: case 8: seg(Wt(), N()); break;
        case 5: seg(Wt(), S()); seg(E(), N()); break; case 10: seg(S(), E()); seg(Wt(), N()); break;
      }
    }
    // walk the chains
    const used = new Set(), lines = [];
    const walk = (start) => { const line = [start]; used.add(start); let cur = start; for (;;) { const nxt = (link.get(cur) || []).find((q) => !used.has(q)); if (nxt === undefined) break; used.add(nxt); line.push(nxt); cur = nxt; } return line; };
    for (const [id, l] of link) if (!used.has(id) && l.length === 1) lines.push(walk(id));                 // open lines, from an end
    for (const id of link.keys()) if (!used.has(id)) { const l = walk(id); l.push(l[0]); lines.push(l); } // closed loops
    let d = '';
    for (const l of lines) { if (l.length < 7) continue;                                                   // drop specks
      let prev = null; for (let i = 0; i < l.length; i++) { const p = pt.get(l[i]), sx = X(p[0]), sy = Y(p[1]); if (prev && prev[0] === sx && prev[1] === sy) continue; d += (prev ? 'L' : 'M') + sx + ' ' + sy; prev = [sx, sy]; } }
    out.set(lv, d);
  }
  return out;
}

// ---------------------------------------------------------------- the style sheet (inside the SVG, so a copy of the SVG carries it)
const css = (id) => `
.${id}{--u:1;--g:1;--t:1;--k:1;display:block;width:100%;height:100%;background:${PAPER};font-family:"B612",system-ui,-apple-system,"Segoe UI",sans-serif;user-select:none;-webkit-user-select:none;touch-action:manipulation}
.${id} *{vector-effect:non-scaling-stroke}
.${id} .geo{vector-effect:none}
.${id}.tex *{vector-effect:none}
.${id}.tex .sc{--k:1}
.${id}.tex .cont path{stroke-opacity:.26}
.${id}.tex .grat{display:none}
.${id} text{fill:${INK};font-size:10px;font-weight:700;paint-order:stroke;stroke:rgba(252,250,242,.78);stroke-width:2.6px;stroke-linejoin:round}
.${id} .cont path{fill:none;stroke:${SYMBOLS.contour};stroke-width:calc(var(--k)*.55px);stroke-opacity:.42}
.${id} .cont .idx{stroke-width:calc(var(--k)*.85px);stroke-opacity:.5}
.${id} .cont .minor.off{display:none}
.${id} .grat path{fill:none;stroke:#3a4650;stroke-opacity:.34;stroke-width:calc(var(--k)*.5px)}
.${id} .lake{fill:${SYMBOLS.water};stroke:${SYMBOLS.shore};stroke-width:calc(var(--k)*var(--g)*1px)}
.${id} .river{fill:none;stroke:${SYMBOLS.river};stroke-width:calc(var(--k)*var(--g)*1.25px);stroke-linecap:round;stroke-linejoin:round}
.${id} .road{fill:none;stroke:${SYMBOLS.road};stroke-linecap:round;stroke-linejoin:round;stroke-width:calc(var(--k)*var(--g)*1.05px);stroke-opacity:.85}
.${id} .road.i-case{stroke-width:calc(var(--k)*var(--g)*2.9px);stroke-opacity:.9}
.${id} .road.i-core{stroke:#f4efe0;stroke-width:calc(var(--k)*var(--g)*1.1px);stroke-opacity:1}
.${id} .town{fill:${SYMBOLS.town};stroke:${SYMBOLS.townEdge};stroke-width:calc(var(--k)*.7px)}
.${id} .as path{fill:none}
.${id} .as .tint{stroke:none;fill:var(--c);fill-opacity:0;transition:fill-opacity .18s}
.${id} .as .halo{stroke:var(--c);stroke-opacity:0;stroke-width:calc(var(--k)*var(--g)*9px);stroke-linejoin:round;transition:stroke-opacity .18s}
.${id} .as .line{stroke:var(--c);stroke-width:calc(var(--k)*var(--g)*var(--w)*1px);stroke-linejoin:round}
.${id} .as .vig{stroke:var(--c);vector-effect:none}
.${id} .as .teeth{stroke:var(--c);stroke-width:calc(var(--k)*var(--g)*var(--band)*2px)}
.${id} .as.hv .halo{stroke-opacity:.14}
.${id} .as.hv .tint{fill-opacity:.07}
.${id} .as.hl .halo{stroke-opacity:.27}
.${id} .as.hl .tint{fill-opacity:.15}
.${id} .as.hl .line{stroke-width:calc(var(--k)*var(--g)*var(--w)*1.55px)}
.${id} .as.k-TFR .tint{fill-opacity:.13}
.${id} .as.k-TFR.hl .tint{fill-opacity:.24}
.${id}:not(.tfr-on) .tfr-only{display:none}
.${id} .hit{fill:none;stroke:transparent;stroke-width:20px;pointer-events:stroke;cursor:pointer;outline:none}
.${id} .hit.area{stroke:none;fill:transparent;pointer-events:fill}
.${id} .hit:focus-visible{stroke:rgba(242,169,0,.85);stroke-width:5px}
.${id} .neat{fill:none;stroke:${INK};stroke-width:1.2px}
.${id} .sc{transform-box:view-box;transform-origin:0 0;pointer-events:none}
.${id} .lab.off{display:none}
.${id} .lab.clash{visibility:hidden}
.${id} .lab .off{display:none}
.${id} .lab.pick{pointer-events:auto;cursor:pointer}
.${id} .ap .disc{stroke:none}
.${id} .ap .rw{stroke:#fbf8ee;stroke-width:1.5px;stroke-linecap:butt;fill:none}
.${id} .ap .tick{stroke-width:1.7px;fill:none}
.${id} .ap .ring{fill:#fbf8ee;stroke-width:1.7px}
.${id} .ap .bcn{fill:#fbf8ee;stroke-width:1px;stroke-linejoin:round}
.${id} .aprw{fill:none;stroke-linecap:butt;stroke-width:calc(var(--k)*var(--g)*3.1px)}
.${id} .aprw.case{stroke:#fbf8ee;stroke-width:calc(var(--k)*var(--g)*5px)}
.${id} .blk text{font-size:9.6px;font-weight:700;stroke-width:3.2px;stroke:rgba(252,250,242,.86)}
.${id} .blk .nm{font-size:11.2px;letter-spacing:.2px}
.${id} .blk .short,.${id} .blk.brief .full{display:none}
.${id} .blk.brief .short{display:inline}
.${id} .alt text{font-size:12.5px;font-weight:700;text-anchor:middle;fill:var(--c);stroke:rgba(252,250,242,.86);stroke-width:3px}
.${id} .alt line{stroke:var(--c);stroke-width:1.4px}
.${id} .alt .box{fill:rgba(252,250,242,.82);stroke:var(--c);stroke-width:1.3px;stroke-dasharray:3.2 2.2}
.${id} .alt .pill{fill:#fffdf4;stroke:var(--c);stroke-width:1.4px;opacity:0;transition:opacity .18s}
.${id} .alt.hl .pill{opacity:.96}
.${id} .alt.hv .pill{opacity:.6}
.${id} .suat text{font-size:11.2px;text-anchor:middle;fill:var(--c);letter-spacing:.3px}
.${id} .veilt text{font-size:9px;text-anchor:middle;fill:${MAG};letter-spacing:.6px}
.${id} .tfrt rect{fill:${RED};stroke:#fff;stroke-width:1px}
.${id} .tfrt text{fill:#fff;stroke:none;font-size:10px;text-anchor:middle;letter-spacing:.2px}
.${id} .twn text{font-size:9px;font-weight:400;letter-spacing:.2px}
.${id} .twn.big text{font-size:11px;font-weight:700;letter-spacing:1.4px}
.${id} .twn circle{fill:#fbf8ee;stroke:${INK};stroke-width:1px}
.${id} .spot text{font-size:9.2px;font-weight:700}
.${id} .spot circle{fill:${INK}}
.${id} .spot .pn{font-size:8.6px;font-weight:400;font-style:italic;letter-spacing:.4px}
.${id} .spot path{fill:none;stroke:${INK};stroke-width:1.2px}
.${id} .rng text{font-size:9.6px;font-weight:400;font-style:italic;letter-spacing:2.2px;text-anchor:middle;fill:#5b4a37;stroke-width:2px}
.${id} .wat text{font-size:9.4px;font-weight:400;font-style:italic;text-anchor:middle;fill:#1f5f95;stroke:rgba(215,234,246,.7);letter-spacing:.5px}
.${id} .shd rect,.${id} .shd path{fill:#fbf8ee;stroke:${SYMBOLS.road};stroke-width:1px}
.${id} .shd text{font-size:7.6px;text-anchor:middle;fill:${SYMBOLS.road};stroke:none}
.${id} .obs path{fill:none;stroke:${SYMBOLS.obstacle};stroke-width:1.3px;stroke-linejoin:round}
.${id} .obs circle{fill:${SYMBOLS.obstacle}}
.${id} .obs text{font-size:8.4px;fill:${SYMBOLS.obstacle}}
.${id} .obs .agl{font-weight:400}
.${id} .mrg text{font-size:9.5px;font-weight:700;letter-spacing:1.2px;fill:#3d4a54;stroke:none}
.${id} .mrg .sub{font-weight:400;letter-spacing:.4px}
.${id} .plane path{fill:#17222b;stroke:#fff;stroke-width:1.4px;stroke-linejoin:round}
.${id} .plane circle{fill:none;stroke:#17222b;stroke-opacity:.5;stroke-width:1px;stroke-dasharray:2 2.4}
.${id} .hud{pointer-events:none}
.${id} .hud text{font-size:8.6px;font-weight:700;letter-spacing:.7px;fill:#2b3640;stroke:rgba(252,250,242,.9);stroke-width:3px}
.${id} .hud .plate{fill:rgba(250,247,236,.84);stroke:rgba(43,54,64,.25);stroke-width:.8px}
.${id} .hud .bar{fill:none;stroke:#2b3640;stroke-width:1.5px}
.${id} .hud .barw{fill:none;stroke:rgba(252,250,242,.9);stroke-width:4px}
.${id} .hud .north path{fill:#2b3640;stroke:rgba(252,250,242,.9);stroke-width:1px}
@media (prefers-reduced-motion:reduce){.${id} .as .tint,.${id} .as .halo,.${id} .alt .pill{transition:none}}
`;

// ---------------------------------------------------------------- the drawing, as markup
// a label group: placed at (x, y) NM, drawn in screen pixels. kind picks its level of detail and rank from LOD.
const lab = (cls, kind, x, y, inner, extra = '', vars = '') => `<g class="sc lab ${cls}" data-min="${LOD[kind][0]}" data-pri="${LOD[kind][1]}" data-x="${x}" data-y="${y}" ${extra} style="${vars}transform:translate(${X(x)}px,${Y(y)}px) scale(var(--t))">${inner}</g>`;

function airspaceMarkup(id) {
  let defs = '', lines = '', hitsArea = [], hitsLine = '', labels = '';
  for (const a of REGION.airspace) {
    const S = SYMBOLS[a.kind]; if (!S) continue;                               // Class A, Class G and the 1,200 ft floor of Class E have no line of their own
    const edge = edgeD(a), area = areaD(a), cid = `${id}-cp-${a.id}`, only = a.kind === 'TFR' ? ' tfr-only' : '';
    let g = `<path class="tint" d="${area}" fill-rule="evenodd"/><path class="halo" d="${edge}"/>`;
    if (S.vig) { defs += `<clipPath id="${cid}"><path d="${edge}"/></clipPath>`; g += `<g clip-path="url(#${cid})">${S.vig.map((w) => `<path class="vig geo" d="${edge}" stroke-width="${(w * 2 * U).toFixed(1)}" stroke-opacity="${S.vigOpacity}"/>`).join('')}</g>`; }
    if (S.band) { defs += `<clipPath id="${cid}"><path d="${edge}"/></clipPath>`; g += `<g clip-path="url(#${cid})"><path class="teeth" d="${edge}" stroke-dasharray="${S.teeth}"/></g>`; }
    g += `<path class="line" d="${edge}"${S.dash ? ` stroke-dasharray="${S.dash}"` : ''}/>`;
    lines += `<g class="as k-${a.kind}${only}" data-id="${a.id}" data-group="${a.group}" style="--c:${S.color};--w:${S.w}${S.band ? `;--band:${S.band}` : ''}">${g}</g>`;
    if (a.kind !== 'VEIL') hitsArea.push([areaOf(a), `<path class="hit area${only}" data-id="${a.id}" d="${area}" fill-rule="evenodd"/>`]);
    hitsLine += `<path class="hit${only}" data-id="${a.id}" d="${edge}" tabindex="0" role="button" aria-label="${esc(a.name)}"/>`;
    // its label
    const at = OVERRIDE.labelAt[a.id] || a.labelAt, col = `--c:${S.color};`, anc = OVERRIDE.anchor[a.id], ap = anc && REGION.airports.find((p) => p.id === anc[0]);
    const ex = `data-id="${a.id}"` + (ap ? ` data-ax="${ap.x}" data-ay="${ap.y}" data-minpx="${anc[1]}"` : '');
    if (a.kind === 'B' || a.kind === 'C') { const [top, bot] = a.label.split('/'), w = Math.max(top.length, bot.length) * 7.6 + 8;
      labels += lab('alt pick', 'alt', at[0], at[1], `<rect class="pill" x="${-w / 2 - 3}" y="-15.5" width="${w + 6}" height="31" rx="5"/><text y="-3.2">${top}</text><line x1="${-w / 2}" x2="${w / 2}" y1="0" y2="0"/><text y="11">${bot}</text>`, ex, col); }
    else if (a.kind === 'D') labels += lab('alt pick', 'alt', at[0], at[1], `<rect class="pill" x="-15" y="-11.5" width="30" height="23" rx="5"/><rect class="box" x="-11" y="-8" width="22" height="16"/><text y="4.4">${a.label}</text>`, ex, col);
    else if (a.kind === 'VEIL') { const b = (a.labelBrg || 300) * Math.PI / 180, s = a.shape, lx = s.cx + s.r * Math.sin(b), ly = s.cy + s.r * Math.cos(b); let rot = a.labelBrg || 300; if (rot > 90 && rot < 270) rot += 180;
      labels += lab('veilt pick', 'veil', lx, ly, `<g transform="rotate(${rot % 360})"><text y="-4.5">MODE C</text><text y="12">30 NM</text></g>`, ex); }
    else if (a.kind === 'TFR') labels += lab('tfrt pick tfr-only', 'sua', at[0], at[1], `<rect x="-62" y="-9" width="124" height="18" rx="9"/><text y="3.6">TFR · from a NOTAM</text>`, ex);
    else if (a.label) { const w = a.label.length * 7.4 + 10; labels += lab('alt suat pick', 'sua', at[0], at[1], `<rect class="pill" x="${-w / 2}" y="-10" width="${w}" height="19" rx="5"/><text y="4">${esc(a.label)}</text>`, ex, col); }
  }
  hitsArea.sort((p, q) => q[0] - p[0]);
  return { defs, lines, hits: hitsArea.map((h) => h[1]).join('') + hitsLine, labels };
}

const STAR = 'M0 -4.4L1.2 -1.4 4.3 -1.35 1.9 .6 2.7 3.7 0 1.9 -2.7 3.7 -1.9 .6 -4.3 -1.35 -1.2 -1.4Z';
function airportsMarkup() {
  let sym = '', geo = '', labels = '';
  for (const ap of REGION.airports) {
    const col = ap.tower === 'none' ? SYMBOLS.airportOther : SYMBOLS.airportTowered, longFt = Math.max(...ap.runways.map((r) => r.len)), turf = ap.runways.every((r) => r.surface === 'turf');
    const pattern = longFt > 8069;
    if (pattern) {                                                             // the runways themselves, to scale
      let d = ''; for (const r of ap.runways) { const h = r.hdg * Math.PI / 180, l = r.len / 6076.12 / 2, cx = ap.x + (r.cx || 0), cy = ap.y + (r.cy || 0); d += `M${X(cx - Math.sin(h) * l)} ${Y(cy - Math.cos(h) * l)}L${X(cx + Math.sin(h) * l)} ${Y(cy + Math.cos(h) * l)}`; }
      geo += `<path class="aprw case" d="${d}"/><path class="aprw" d="${d}" stroke="${col}"/>`;
      if (ap.beacon) sym += `<g class="sc ap" data-ap="${ap.id}" style="transform:translate(${X(ap.x + 0.2)}px,${Y(ap.y + 1.25)}px) scale(var(--sym))"><path class="bcn" stroke="${col}" d="${STAR}"/></g>`;
    } else {
      const R = 6.4; let s = '';
      if (ap.fuel) s += `<path class="tick" stroke="${col}" d="M0 ${-R - 0.4}V${-R - 3.2}M0 ${R + 0.4}V${R + 3.2}M${-R - 0.4} 0H${-R - 3.2}M${R + 0.4} 0H${R + 3.2}"/>`;
      if (ap.beacon) s += `<path class="bcn" stroke="${col}" transform="translate(${(-R - 3.2).toFixed(1)},${(-R - 3.2).toFixed(1)})" d="${STAR}"/>`;
      if (turf) s += `<circle class="ring" r="${R - 0.9}" stroke="${col}"/>`;
      else { s += `<circle class="disc" r="${R}" fill="${col}"/>`;
        const mx = ap.runways.reduce((m, r) => m + (r.cx || 0), 0) / ap.runways.length, my = ap.runways.reduce((m, r) => m + (r.cy || 0), 0) / ap.runways.length, k = (R * 2 * 0.78) / (longFt / 6076.12);
        for (const r of ap.runways) { const h = r.hdg * Math.PI / 180, l = (R * 2 * 0.78) * Math.sqrt(r.len / longFt) / 2, cx = ((r.cx || 0) - mx) * k, cy = -((r.cy || 0) - my) * k; s += `<path class="rw" d="M${(cx - Math.sin(h) * l).toFixed(2)} ${(cy + Math.cos(h) * l).toFixed(2)}L${(cx + Math.sin(h) * l).toFixed(2)} ${(cy - Math.cos(h) * l).toFixed(2)}"/>`; } }
      sym += `<g class="sc ap" data-ap="${ap.id}" style="transform:translate(${X(ap.x)}px,${Y(ap.y)}px) scale(var(--sym))">${s}</g>`;
    }
    // the data block, in the FAA's order: name and identifier; control tower and ATIS (or the weather station);
    // elevation, lighting, longest runway in hundreds of feet, UNICOM or CTAF; right traffic
    const cOf = (txt) => `<tspan class="ctaf" dx="3">Ⓒ</tspan>`, lines = [];
    lines.push({ cls: 'nm', t: `<tspan class="full">${esc(ap.name.toUpperCase())} (${ap.id.slice(1)})</tspan><tspan class="short">${ap.id.slice(1)}</tspan>` });
    if (ap.tower !== 'none') { lines.push({ t: `CT - ${ap.ct}`, star: ap.tower === 'part', ctaf: ap.tower === 'part', min: 1 }); lines.push({ t: `ATIS ${ap.atis}`, min: 1 }); }
    if (ap.awos) lines.push({ t: esc(ap.awos), min: 1 });
    lines.push({ t: `${ap.elev} ${ap.lights} ${ap.longest} ${ap.tower !== 'none' ? ap.unicom : ap.ctaf}`, ctaf: ap.tower === 'none', min: 1 });
    if (ap.rp) lines.push({ t: `RP ${ap.rp}`, min: 1 });
    const body = lines.map((l, i) => `<g class="bl${l.min ? ' det' : ''}" data-i="${i}"><text class="${l.cls || ''}" y="${i === 0 ? 0 : 1.5 + i * 11.2}" fill="${col}">${l.t}</text>${l.star ? '<path class="star" fill="' + col + '" d="' + STAR + '"/>' : ''}${l.ctaf ? `<g class="cc"><circle r="4.1" fill="#fbf8ee" stroke="${col}" stroke-width="1"/><text x="0" y="2.7" text-anchor="middle" style="font-size:6.6px;stroke:none" fill="${col}">C</text></g>` : ''}</g>`).join('');
    labels += `<g class="sc lab blk" data-min="0" data-pri="${LOD.apname[1] - ({ KXYZ: 0.6, KXYR: 0.4, KXYH: 0.2 }[ap.id] || 0)}" data-ap="${ap.id}" data-lines="${lines.length}" style="transform:translate(${X(ap.x)}px,${Y(ap.y)}px) scale(var(--t))"><g class="in">${body}</g></g>`;
  }
  return { sym, geo, labels };
}

function landMarkup() {
  const L = REGION.land; let water = '', roads = '', towns = '', labels = '', obs = '';
  water += `<ellipse class="lake" cx="${X(L.lake.x)}" cy="${Y(L.lake.y)}" rx="${L.lake.rx * U}" ry="${L.lake.ry * U}"/>`;
  for (const r of L.rivers) water += `<path class="river" d="${curve(r.pts)}"/>`;
  labels += lab('wat', 'lake', L.lake.x, L.lake.y - 0.2, `<text y="3">${esc(L.lake.name)}</text>`);
  for (const r of L.roads) { const d = curve(r.pts); roads += r.kind === 'interstate' ? `<path class="road i-case" d="${d}"/><path class="road i-core" d="${d}"/>` : `<path class="road" d="${d}"/>`;
    const m = r.pts[Math.floor(r.pts.length * 0.36)], m2 = r.pts[Math.floor(r.pts.length * 0.36) + 1], sx = (m[0] + m2[0]) / 2, sy = (m[1] + m2[1]) / 2;
    labels += lab('shd', 'shield', sx, sy, r.kind === 'interstate' ? `<path d="M-6 -6.5Q-3 -5 0 -6.8Q3 -5 6 -6.5Q7.5 -1 5 3.4Q3 6.6 0 7.6Q-3 6.6 -5 3.4Q-7.5 -1 -6 -6.5Z"/><text y="3">${r.name}</text>` : `<rect x="-7" y="-5.6" width="14" height="11.2" rx="2.4"/><text y="2.9">${r.name}</text>`); }
  for (const c of L.cities) {
    if (c.r >= 1) { const big = c.r >= 2; towns += `<path class="town" d="${curve(blob(c), true)}"/>`; labels += lab('twn big', big ? 'bigtown' : 'town', c.x, c.y - c.r * (c.big ? 0.42 : 1) - (c.big ? 0 : 0.25), `<text text-anchor="middle" y="${c.big ? 4 : 9}">${esc(c.name.toUpperCase())}</text>`); }
    else { towns += `<path class="town" d="${curve(blob(c, 14), true)}"/>`; labels += lab('twn', 'town', c.x, c.y, `<text x="6" y="-4">${esc(c.name)}</text>`); }
  }
  for (const o of L.obstacles) labels += lab('obs', 'obst', o.x, o.y, `<path d="M-3.2 2.4L0 -6.4 3.2 2.4"/><circle cy="2.4" r="1.25"/><g class="num" data-min="${LOD.obstnum[0]}"><text x="5.5" y="-1.6">${o.msl}</text><text class="agl" x="5.5" y="7.4">(${o.agl})</text></g>`);
  // the ridge: its summit, its pass and its name; the named ranges
  const R = L.ridge, sx = ridgeX(R.peakY), px = ridgeX(R.passY);
  labels += lab('spot', 'spot', sx, R.peakY, `<circle r="1.5"/><text x="4.5" y="3.4">${Math.round(ridgeCrestFt(R.peakY) / 10) * 10}</text>`);
  labels += lab('spot', 'pass', px, R.passY, `<path d="M-5.5 -4.6Q-2.2 0 -5.5 4.6M5.5 -4.6Q2.2 0 5.5 4.6" transform="rotate(90)"/><text class="pn" x="8" y="-1.6">${esc(R.passName.toUpperCase())}</text><text x="8" y="8.4">${Math.round(ridgeCrestFt(R.passY) / 10) * 10}</text>`);
  labels += lab('rng', 'range', R.x - 3.3, (R.y0 + R.y1) / 2 + 1.0, `<text transform="rotate(-90)" y="3">${esc(R.name.toUpperCase())}</text>`);
  for (const H of L.ranges) { if (!H.name) continue; const a = H.pts[0], b = H.pts[H.pts.length - 1], m = H.pts[Math.floor(H.pts.length / 2)], mid = H.pts.length % 2 ? m : [(H.pts[H.pts.length / 2 - 1][0] + m[0]) / 2, (H.pts[H.pts.length / 2 - 1][1] + m[1]) / 2];
    let ang = -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
    // its highest point along the spine
    let hi = -1, hp = a; for (let i = 0; i < H.pts.length - 1; i++) for (let t = 0; t <= 1; t += 0.05) { const x = lerp(H.pts[i][0], H.pts[i + 1][0], t), y = lerp(H.pts[i][1], H.pts[i + 1][1], t), e = elevFt(x, y); if (e > hi) { hi = e; hp = [x, y]; } }
    labels += lab('rng', 'range', mid[0], mid[1], `<text transform="rotate(${ang.toFixed(1)})" y="15">${esc(H.name.toUpperCase())}</text>`);
    labels += lab('spot', 'spot', hp[0], hp[1], `<circle r="1.3"/><text x="4.2" y="3.2">${Math.round(hi / 10) * 10}</text>`);
  }
  return { water, roads, towns, labels };
}

function graticule() {
  const [x0, y0, x1, y1] = BOUNDS; let d = '';
  for (const x of [-32, -12, 8, 28, 48]) { d += `M${X(x)} ${Y(y0)}V${Y(y1)}`; for (let y = Math.ceil(y0); y <= y1; y++) { const l = (y % 5 === 0 ? 0.42 : 0.2) * U; d += `M${X(x) - l} ${Y(y)}h${2 * l}`; } }
  for (const y of [-32, -12, 8, 28]) { d += `M${X(x0)} ${Y(y)}H${X(x1)}`; for (let x = Math.ceil(x0); x <= x1; x++) { const l = (x % 5 === 0 ? 0.42 : 0.2) * U; d += `M${X(x)} ${Y(y) - l}v${2 * l}`; } }
  return `<path d="${d}"/>`;
}

// ---------------------------------------------------------------- createChart
export function createChart(host, opts = {}) {
  const id = 'asc' + (++UID), [bx0, by0, bx1, by1] = BOUNDS, reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const t0 = performance.now(), tm = {}; heightGrid(); tm.grid = performance.now() - t0;
  let t1 = performance.now(); const relief = reliefCanvas(opts.reliefPxPerNm || 16); tm.relief = performance.now() - t1; t1 = performance.now();
  const levels = []; for (let l = 1000; l <= 5500; l += 500) levels.push(l);
  const cont = contourPaths(levels); tm.contours = performance.now() - t1; t1 = performance.now();
  const A = airspaceMarkup(id), P = airportsMarkup(), Ld = landMarkup();
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', id + ' aschart'); svg.setAttribute('preserveAspectRatio', 'xMidYMid meet'); svg.setAttribute('role', 'group');
  svg.setAttribute('aria-label', 'Sectional-style chart of the fictional Aviationary region. Not for navigation.');
  const bw = (bx1 - bx0) * U, bh = (by1 - by0) * U;
  svg.innerHTML = `<style>${css(id)}</style>
<defs><clipPath id="${id}-b"><rect x="${X(bx0)}" y="${Y(by1)}" width="${bw}" height="${bh}"/></clipPath>${A.defs}</defs>
<g clip-path="url(#${id}-b)">
<image class="relief" x="${X(bx0)}" y="${Y(by1)}" width="${bw}" height="${bh}" preserveAspectRatio="none" href="${relief.toDataURL('image/jpeg', 0.9)}"/>
<g class="cont">${levels.map((l) => `<path class="${l % 1000 ? 'minor' : 'idx'}" d="${cont.get(l)}"/>`).join('')}</g>
<g class="grat">${graticule()}</g>
<g class="water">${Ld.water}</g><g class="roads">${Ld.roads}</g><g class="towns">${Ld.towns}</g>
<g class="airspace">${A.lines}</g>
<g class="apgeo">${P.geo}</g>
<g class="hits">${A.hits}</g>
</g>
<rect class="neat" x="${X(bx0)}" y="${Y(by1)}" width="${bw}" height="${bh}"/>
<g class="symbols">${P.sym}</g>
<g class="labels">${Ld.labels}${P.labels}${A.labels}
${lab('mrg', 'margin', bx0, by1, '<text y="-9">AVIATIONARY <tspan class="sub">sectional-style training chart of a fictional region</tspan></text>')}
</g>
<g class="sc plane" style="display:none"><circle r="15"/><path d="M0-10.5C1.3-10.5 1.7-8.6 1.7-6.4L1.7-3.4 11.5-3 11.5 0 1.7 .6 1.2 6.6 4.4 7.2 4.4 9.4 .6 9.6 0 10.8-.6 9.6-4.4 9.4-4.4 7.2-1.2 6.6-1.7 .6-11.5 0-11.5-3-1.7-3.4-1.7-6.4C-1.7-8.6-1.3-10.5 0-10.5Z"/></g>
<g class="hud"><g class="sc hud-bl"><rect class="plate" x="-6" y="-19" width="178" height="38" rx="6"/><path class="barw"/><path class="bar"/><text class="bart" y="-7"></text><text class="note" y="13">FICTIONAL · NOT FOR NAVIGATION</text></g>
<g class="sc hud-tr north"><rect class="plate" x="-11" y="-20" width="22" height="39" rx="6"/><path d="M0 -15L5.2 3 0 -.8 -5.2 3Z"/><text y="14" text-anchor="middle">N</text></g></g>`;
  host.appendChild(svg); tm.dom = performance.now() - t1;
  const $ = (s) => svg.querySelector(s), $$ = (s) => [...svg.querySelectorAll(s)];
  const labels = $$('.lab').map((el) => ({ el, min: +el.dataset.min, pri: +el.dataset.pri, off: false, clash: false, x: +el.dataset.x, y: +el.dataset.y, anc: el.dataset.ax !== undefined ? [+el.dataset.ax, +el.dataset.ay, +el.dataset.minpx] : null, subs: [...el.querySelectorAll('[data-min]')].map((s) => ({ el: s, min: +s.dataset.min, off: false })) }));
  const blocks = $$('.blk').map((el) => ({ el, ap: REGION.airports.find((a) => a.id === el.dataset.ap), inner: el.querySelector('.in'), det: [...el.querySelectorAll('.det')], detOff: false }));
  const minors = $$('.cont .minor'), planeEl = $('.plane'), hudBL = $('.hud-bl'), hudTR = $('.hud-tr');
  const listeners = { pick: new Set(), hover: new Set() }, emit = (ev, v) => listeners[ev].forEach((cb) => cb(v));
  let cur = null, anim = 0, hl = null, hv = null, tfr = false, plane = null, wanted = opts.view || [bx0, by0, bx1, by1], tDeclutter = 0, lastW = 0, lastH = 0;

  // ---- the data blocks: put the star and the circled C after their text (needs the text measured, so again when the fonts arrive)
  function layoutBlocks() {
    for (const b of blocks) { b.el.classList.remove('brief'); b.brief = false; }
    for (const b of blocks) for (const g of b.el.querySelectorAll('.bl')) { const tx = g.querySelector('text'), y = +tx.getAttribute('y'); let x = tx.getComputedTextLength();
      const star = g.querySelector('.star'), cc = g.querySelector('.cc');
      if (star) { star.setAttribute('transform', `translate(${(x + 7).toFixed(1)},${y - 3.6})`); x += 11; }
      if (cc) { cc.setAttribute('transform', `translate(${(x + 7.5).toFixed(1)},${y - 3.4})`); x += 12; }
      g.dataset.w = x.toFixed(1); }
    for (const b of blocks) { const nm = b.el.querySelector('.nm'), was = b.el.classList.contains('brief'); b.el.classList.add('brief'); b.wShort = nm.getComputedTextLength(); b.el.classList.remove('brief'); b.wName = nm.getComputedTextLength(); b.el.classList.toggle('brief', was);
      b.wAll = Math.max(...[...b.el.querySelectorAll('.bl')].map((g) => +g.dataset.w)); }
  }

  // ---- the view
  function fit(view) {
    const W = host.clientWidth || 640, H = host.clientHeight || 480, a = W / H; let [x0, y0, x1, y1] = view, w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    if (w / h < a) w = h * a; else h = w / a;
    cx = w <= bx1 - bx0 ? clamp(cx, bx0 + w / 2, bx1 - w / 2) : (bx0 + bx1) / 2; cy = h <= by1 - by0 ? clamp(cy, by0 + h / 2, by1 - h / 2) : (by0 + by1) / 2;
    return { cx, cy, w, h };
  }
  function apply(v) {
    cur = v; const W = host.clientWidth || 640, ppn = W / v.w, u = v.w * U / W;           // u: user units per screen px
    const g = clamp(Math.pow(ppn / 7, 0.3), 0.85, 1.5), gt = clamp(Math.pow(ppn / 9, 0.16), 0.92, 1.22), gs = clamp(Math.pow(ppn / 6.5, 0.36), 0.9, 1.75);
    svg.setAttribute('viewBox', `${(v.cx - v.w / 2) * U} ${-(v.cy + v.h / 2) * U} ${v.w * U} ${v.h * U}`);
    svg.style.setProperty('--u', u); svg.style.setProperty('--g', g); svg.style.setProperty('--t', u * gt); svg.style.setProperty('--sym', u * gs);
    svg.dataset.ppn = ppn.toFixed(2);
    // level of detail
    for (const l of labels) { const off = ppn < l.min; if (off !== l.off) { l.off = off; l.el.classList.toggle('off', off); } for (const s of l.subs) { const o = ppn < s.min; if (o !== s.off) { s.off = o; s.el.classList.toggle('off', o); } } }
    for (const l of labels) if (l.anc) { const dx = (l.x - l.anc[0]) * ppn, dy = (l.y - l.anc[1]) * ppn, d = Math.hypot(dx, dy) || 1, k = Math.max(1, l.anc[2] * gs / d); l.el.style.transform = `translate(${X(l.anc[0] + (l.x - l.anc[0]) * k)}px,${Y(l.anc[1] + (l.y - l.anc[1]) * k)}px) scale(var(--t))`; }
    const mOff = ppn < LOD.contourMinor; for (const m of minors) m.classList.toggle('off', mOff);
    // the data blocks: beside their airport, never farther than a few dozen pixels however far the view is zoomed in
    const detOff = ppn < LOD.apdata[0], brief = ppn < LOD.apshort;
    for (const b of blocks) { const d = OVERRIDE.block[b.ap.id] || [1, 1.4], near = b.ap.runways.some((r) => r.len > 8069) ? 2.2 * U / u * 0.55 : 0, px = clamp(Math.abs(d[0]) * ppn, 13.5 * gs, 16 * gs + near), py = clamp(d[1] * ppn, 5 * gs, 15 * gs + near);
      if (detOff !== b.detOff) { b.detOff = detOff; b.det.forEach((e) => e.classList.toggle('off', detOff)); }
      if (brief !== b.brief) { b.brief = brief; b.el.classList.toggle('brief', brief); }
      const n = detOff ? 1 : +b.el.dataset.lines, tx = d[0] < 0 ? -px / gt - (brief ? b.wShort : detOff ? b.wName : b.wAll) : px / gt; b.inner.setAttribute('transform', `translate(${tx.toFixed(1)},${(-py / gt - (n - 1) * 11.2).toFixed(1)})`); }
    // the corner furniture
    const sT = u * 1; hudBL.style.transform = `translate(${(v.cx - v.w / 2) * U + 12 * u}px,${-(v.cy - v.h / 2) * U - 22 * u}px) scale(${sT})`;
    hudTR.style.transform = `translate(${(v.cx + v.w / 2) * U - 20 * u}px,${-(v.cy + v.h / 2) * U + 26 * u}px) scale(${sT})`;
    const nm = ppn * 10 > W * 0.42 ? 5 : 10, len = nm * ppn, bar = `M0 -3V2H${len.toFixed(1)}V-3M${(len / 2).toFixed(1)} 2V-1.5`;
    hudBL.querySelector('.bar').setAttribute('d', bar); hudBL.querySelector('.barw').setAttribute('d', bar); hudBL.querySelector('.bart').textContent = nm + ' NM'; hudBL.querySelector('.plate').setAttribute('width', Math.max(178, len + 12).toFixed(0));
    if (plane) placePlane();
  }
  // hide a label that would sit on a more important one (or on an airport symbol)
  function declutter() {
    const kept = $$('.symbols .ap').map((e) => { const r = e.getBoundingClientRect(); return { left: r.left + 3, right: r.right - 3, top: r.top + 3, bottom: r.bottom - 3 }; }).concat([hudBL.querySelector('.plate').getBoundingClientRect(), hudTR.querySelector('.plate').getBoundingClientRect()]), list = labels.filter((l) => !l.off && !(l.el.classList.contains('tfr-only') && !tfr)).sort((a, b) => a.pri - b.pri);
    const rects = list.map((l) => l.el.getBoundingClientRect());
    list.forEach((l, i) => { const r = rects[i], pad = 1.5; let hit = false;
      if (r.width > 0) for (const k of kept) if (r.left < k.right + pad && r.right > k.left - pad && r.top < k.bottom + pad && r.bottom > k.top - pad) { hit = true; break; }
      if (!hit && r.width > 0) kept.push(r);
      if (hit !== l.clash) { l.clash = hit; l.el.classList.toggle('clash', hit); } });
  }
  function setView(view, { animate = true } = {}) {
    wanted = view.slice(); const to = fit(view); cancelAnimationFrame(anim);
    if (!cur || !animate || reduce()) { apply(to); declutter(); return; }
    const from = cur, T = 700, s = performance.now(), ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const step = (now) => { const t = clamp((now - s) / T, 0, 1), e = ease(t), k = Math.pow(to.w / from.w, e);     // the size changes by a constant ratio per moment: a steady zoom
      const w = from.w * k, h = w * to.h / to.w, m = to.w === from.w ? e : (1 - 1 / k) / (1 - from.w / to.w);        // the centre moves so the target point drifts in steadily
      apply({ cx: lerp(from.cx, to.cx, m), cy: lerp(from.cy, to.cy, m), w, h });
      if (now - tDeclutter > 140) { tDeclutter = now; declutter(); }
      if (t < 1) anim = requestAnimationFrame(step); else { apply(to); declutter(); } };
    anim = requestAnimationFrame(step);
  }

  // ---- highlight and hover
  const matches = (key) => (key ? $$('.as').filter((e) => e.dataset.id === key || e.dataset.group === key) : []);
  function mark(key, cls) {
    $$('.' + cls).forEach((e) => e.classList.remove(cls)); if (!key) return false;
    const els = matches(key).filter((e) => tfr || !e.classList.contains('tfr-only')); if (!els.length) return false;
    for (const e of els) { e.classList.add(cls); $$(`.lab[data-id="${e.dataset.id}"]`).forEach((l) => l.classList.add(cls)); }
    return true;
  }
  const highlight = (key) => { hl = key || null; return mark(hl, 'hl'); };
  const setHover = (key) => { hv = key || null; return mark(hv, 'hv'); };
  function setTfr(on) { tfr = !!on; svg.classList.toggle('tfr-on', tfr); if (hl) mark(hl, 'hl'); declutter(); }
  function placePlane() { const gt = parseFloat(svg.style.getPropertyValue('--t')); planeEl.style.transform = `translate(${X(plane.x)}px,${Y(plane.y)}px) rotate(${plane.hdg || 0}deg) scale(${gt})`; }
  function setPlane(p) { plane = p ? { ...p } : null; planeEl.style.display = plane ? '' : 'none'; if (plane) placePlane(); }

  // ---- picking
  const idOf = (t) => { const e = t && t.closest && t.closest('[data-id]'); return e && svg.contains(e) ? e.dataset.id : null; };
  svg.addEventListener('click', (e) => emit('pick', idOf(e.target)));
  svg.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('hit')) { e.preventDefault(); emit('pick', idOf(e.target)); } });
  let hovering = null; const hover = (v) => { if (v !== hovering) { hovering = v; emit('hover', v); } };
  svg.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') hover(idOf(e.target)); });
  svg.addEventListener('pointerleave', () => hover(null));
  svg.addEventListener('focusin', (e) => hover(idOf(e.target))); svg.addEventListener('focusout', () => hover(null));

  // ---- a copy for the 3D ground: the same chart without text
  // lineScale: how much thicker than on screen the lines are drawn (default: as on a whole map 900 px wide).
  // tfr: with or without the TFR circle (default: as the chart shows it now).
  async function toTexture(width = 4096, { lineScale = width / 900, tfr: withTfr = tfr } = {}) {
    const W = Math.round(width), H = Math.round(width * (by1 - by0) / (bx1 - bx0)), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d');
    ctx.imageSmoothingQuality = 'high'; ctx.drawImage(relief, 0, 0, W, H);
    const c = svg.cloneNode(true); c.querySelectorAll('.labels,.hud,.plane,.hits,.relief,.neat').forEach((e) => e.remove());
    c.querySelectorAll('.hl,.hv').forEach((e) => { e.classList.remove('hl'); e.classList.remove('hv'); }); c.classList.toggle('tfr-on', !!withTfr);
    const iw = W / lineScale, ih = H / lineScale, u = bw / iw;                                // drawn as if on a screen iw px wide, then enlarged: lines keep their look
    c.setAttribute('xmlns', NS); c.setAttribute('width', iw); c.setAttribute('height', ih); c.setAttribute('viewBox', `${X(bx0)} ${Y(by1)} ${bw} ${bh}`);
    c.classList.add('tex'); c.setAttribute('style', `--u:${u};--g:1;--k:${u};--t:${u};--sym:${u * 1.15};background:none`);
    c.querySelectorAll('[stroke-dasharray]').forEach((e) => { if (!e.closest('.sc')) e.setAttribute('stroke-dasharray', e.getAttribute('stroke-dasharray').split(/[ ,]+/).map((n) => (n * u).toFixed(2)).join(' ')); });
    const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c));
    const img = new Image(); img.decoding = 'async';
    await new Promise((ok, no) => { img.onload = ok; img.onerror = () => no(new Error('chart texture: the SVG copy did not load')); img.src = url; });
    ctx.drawImage(img, 0, 0, W, H);
    return cv;
  }

  // ---- start
  layoutBlocks(); apply(fit(wanted)); declutter();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!svg.isConnected) return; layoutBlocks(); if (cur) apply(cur); declutter(); });
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { const W = host.clientWidth, H = host.clientHeight; if (!W || !H || (W === lastW && H === lastH)) return; lastW = W; lastH = H; cancelAnimationFrame(anim); apply(fit(wanted)); declutter(); }) : null;
  if (ro) ro.observe(host);
  if (opts.tfr) setTfr(true);
  const api = { el: svg, setView, highlight, setHover, setTfr, setPlane, toTexture,
    on(ev, cb) { listeners[ev].add(cb); return () => listeners[ev].delete(cb); },
    destroy() { cancelAnimationFrame(anim); if (ro) ro.disconnect(); svg.remove(); },
    get view() { return cur ? [cur.cx - cur.w / 2, cur.cy - cur.h / 2, cur.cx + cur.w / 2, cur.cy + cur.h / 2] : null; },
    buildMs: Math.round(performance.now() - t0), timings: tm };
  return api;
}
