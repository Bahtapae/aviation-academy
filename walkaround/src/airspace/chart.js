// Section 8, Airspace: the sectional-style chart of the fictional region, as one SVG.
// Built from region.json through geo.js, so the chart, the 3D shells and the question scenes always agree.
//   Coordinates: SVG user units are nautical miles, x east, and -y (north is up).
//   Lines that should stay the same width at every zoom use vector-effect: non-scaling-stroke and the CSS variable --u
//   (1px on the page). Text and symbols sit in groups scaled by 1 / (pixels per NM), so they keep their size on screen.
//   toTexture() draws the same chart without its words, for the 3D land: there --u is a length in NM and nothing is
//   non-scaling, so every line keeps one width across the whole picture.
// How each kind of airspace is drawn is set in SYM below, in one place, so it is easy to change after the FAA check.
// The reader can move the chart (wheel or pinch to zoom, drag or two fingers to pan, double-click to zoom in, the
// buttons); the lesson can draw on it (setRoute, setMark, setPlane). Symbol facts: section8/stage1/facts-chart-symbols.md.
import { REGION, BOUNDS, STYLE, AIRSPACE, outline, ringInner, heightGrid, isWater, ridgeX, ridgeCrestFt, airport, elevFt,
  GEO, VARIATION, VAR_W, meridianLean, toLatLon, fromLatLon, trueCourse, trueToMag, NAVAIDS, LANDMARKS, features } from './geo.js';

const NS = 'http://www.w3.org/2000/svg';
const L = REGION.land;
const RM = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const BLUE = STYLE.B.chart, MAG = STYLE.C.chart, INK = '#1d2328', PAPER = '#fbf8ef', ROUTE = '#C93A86';
const FONT = '"Archivo",system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif';

// ---------------------------------------------------------------- how each kind is drawn (widths in px at --u = 1px)
// line: band | solid | dashed | vignette | hatch | none. dash: [on, off] px. hatch: band (px, half shows inside) and ticks.
// band: the wide screened (see-through) line FAA charts use for Class B and C, centred on the boundary, with a thin
//   core so the edge stays exact. width px, alpha 0..1.
// vignette: a band inside the boundary that fades inward, its width in NM (it is printed at a fixed size on the paper),
//   but never wider than maxPx on the screen, so it does not swamp a close view.
export const SYM = {
  B:     { color: BLUE, line: 'band', width: 1.0, band: { width: 7.5, alpha: 0.4 } },
  VEIL:  { color: MAG, line: 'solid', width: 1.1 },
  C:     { color: MAG, line: 'band', width: 1.0, band: { width: 7.5, alpha: 0.4 } },
  D:     { color: BLUE, line: 'dashed', width: 2.0, dash: [7, 4] },
  ESFC:  { color: MAG, line: 'dashed', width: 2.0, dash: [7, 4] },
  E700:  { color: MAG, line: 'vignette', vignette: { width: 0.85, steps: 16, alpha: 0.044, maxPx: 15 } },
  R:     { color: BLUE, line: 'hatch', width: 1.3, hatch: { band: 11, tick: 1.3, gap: 2.4 } },
  P:     { color: BLUE, line: 'hatch', width: 1.3, hatch: { band: 11, tick: 1.3, gap: 2.4 } },
  W:     { color: BLUE, line: 'hatch', width: 1.3, hatch: { band: 11, tick: 1.3, gap: 2.4 } },
  MOA:   { color: MAG, line: 'hatch', width: 1.3, hatch: { band: 11, tick: 1.3, gap: 2.4 } },
  ALERT: { color: MAG, line: 'hatch', width: 1.3, hatch: { band: 11, tick: 1.3, gap: 2.4 } },
  TFR:   { color: STYLE.TFR.chart, line: 'solid', width: 2.2, dash: [9, 4] },
};
// airports: towered blue, others magenta. Circle radius in px; runways longer than LONG_RWY are drawn as outlines.
export const APT = { r: 6.4, LONG_RWY: 8069, fuelTicks: [0, 90, 180, 270], tickLen: 3.2, star: 4.4 };
// the land: elevation tints (feet MSL, color) in the sectional manner, contour interval, hillshade strength.
// pxPerNm is the whole-region relief; a close view gets a sharper tile of its own (detail: samples, px cap, when).
export const LAND = {
  tints: [[0, '#c4dbab'], [1000, '#d8e7bd'], [2000, '#ecebc6'], [3000, '#f2e0bb'], [5000, '#e9cca3'], [7000, '#dcb68a']],
  contour: 500, index: 1000, minContour: 2000, shade: 2.4, pxPerNm: 12,
  water: '#b4d5ee', shore: '#3f83c0', river: '#4b8fc8', road: '#4a4a4a', town: '#f6e27e', townEdge: '#7b6a22', contourInk: '#a07a4c',
  detail: { samples: 60000, maxPx: 2048, over: 1.35 },
};
// obstacles are blue on current FAA charts (IAC 2, section 3.4.5, item 3)
const OBST = '#1f5f9e';
const MEFC = '#1d5fa8';
// how far the reader may zoom in: the narrowest view across, NM
const MIN_W = 2.4;
// level of detail: the fewest pixels per NM at which a kind of label shows
const LOD = { as: 0, veil: 3, apt: 5, block: 13, city: 3, town: 11, range: 5, spot: 8, pass: 6, obst: 14, lake: 9, river: 15, shield: 9, route: 0, own: 0, grat: 3.5, iso: 2.5, nav: 2.5, navbox: 6, lm: 12, mef: 2.6 };
const lscale = (ppn) => Math.min(1, Math.max(0.72, 0.6 + ppn * 0.045));   // words and symbols shrink a little on a far view
const PRIO = { as: 100, route: 99, own: 98, veil: 90, block: 80, apt: 80, pass: 66, city: 70, spot: 60, range: 50, town: 45, lake: 40, obst: 38, shield: 30, river: 20, grat: 24, iso: 56, nav: 85, navbox: 75, lm: 36, mef: 62 };
const AIRLIKE = new Set(['as', 'veil', 'route', 'own']);   // labels that only have to keep clear of each other

// ---------------------------------------------------------------- small helpers
// Section 9: International Morse Code for a NAVAID's identifier (printed in its box on a sectional)
const MORSE_ = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..' };
const morseCode = (id) => String(id).toUpperCase().split('').map((c) => MORSE_[c] || '').join(' ');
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
.${pre}{--u:1px;font-family:${FONT};background:#e9e4d4}
.${pre}.pg .nss{vector-effect:non-scaling-stroke}
.${pre} .ln{fill:none;stroke:var(--c);stroke-width:calc(var(--u)*var(--w,2));stroke-linejoin:round;transition:stroke-width .2s}
.${pre} .ln.dash{stroke-dasharray:calc(var(--u)*var(--d1)) calc(var(--u)*var(--d2))}
.${pre} .halo{fill:none;stroke:var(--c);stroke-width:calc(var(--u)*11);stroke-opacity:0;stroke-linejoin:round;transition:stroke-opacity .2s}
.${pre} .area{fill:var(--c);fill-opacity:0;stroke:none;fill-rule:evenodd;transition:fill-opacity .2s}
.${pre} .hatch{fill:none;stroke:var(--c);stroke-width:calc(var(--u)*var(--hb));stroke-dasharray:calc(var(--u)*var(--ht)) calc(var(--u)*var(--hg))}
.${pre} .vig{fill:none;stroke:var(--c);stroke-linejoin:round}
.${pre} .band{fill:none;stroke:var(--c);stroke-opacity:var(--ba,.4);stroke-width:calc(var(--u)*var(--bw,7)*var(--ls,1));stroke-linejoin:round;transition:stroke-opacity .2s}
.${pre} .inner{opacity:0;transition:opacity .2s}.${pre} .as-el.hl .inner,.${pre} .as-el.hv .inner{opacity:1}
.${pre} .as-el.hl .band{stroke-opacity:.62}.${pre} .as-el.hv .band{stroke-opacity:.53}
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
.${pre} .grat .tk{stroke-opacity:.42;stroke-width:calc(var(--u)*4);stroke-dasharray:calc(var(--u)*1) calc(var(--pp,10px) - var(--u)*1)}
.${pre} .grat .tk5{stroke-opacity:.5;stroke-width:calc(var(--u)*8);stroke-dasharray:calc(var(--u)*1.2) calc(var(--pp,10px)*5 - var(--u)*1.2)}
.${pre}.notk .grat .tk,.${pre}.notk5 .grat .tk5{display:none}
.${pre} .grat.ll{stroke:#3d5b72;stroke-opacity:.42;stroke-width:calc(var(--u)*.9)}
.${pre} .grat .tkm{stroke-opacity:.55;stroke-width:calc(var(--u)*5);stroke-dasharray:calc(var(--u)*1) calc(var(--pp,10px)*var(--k,1) - var(--u)*1)}
.${pre} .grat .tkm10{stroke-opacity:.62;stroke-width:calc(var(--u)*11);stroke-dasharray:calc(var(--u)*1.3) calc(var(--pp,10px)*var(--k,1)*10 - var(--u)*1.3)}
.${pre}.notk .grat .tkm,.${pre}.notk5 .grat .tkm10{display:none}
.${pre}.novor .vor-num{display:none}
.${pre} .vor-sym{cursor:pointer}
.${pre} .iso{fill:none;stroke:${MAG};stroke-opacity:.9;stroke-width:calc(var(--u)*1.5);stroke-dasharray:calc(var(--u)*10) calc(var(--u)*6)}
.${pre} [data-feat]{cursor:pointer}
.${pre} .fhit{fill:none;stroke:#000;stroke-opacity:0;stroke-width:16px;pointer-events:stroke;cursor:pointer;outline:none}
.${pre} .fhit:focus-visible{stroke:#F2A900;stroke-opacity:.8;stroke-width:3px}
.${pre} .lbl[data-feat]:focus-visible{outline:2px solid #F2A900;outline-offset:2px}
.${pre} .fhl-line{fill:none;stroke:#F2A900;stroke-opacity:.55;stroke-width:calc(var(--u)*9);stroke-linecap:round;stroke-linejoin:round}
.${pre} .fhl-ring{fill:#F2A900;fill-opacity:.12;stroke:#F2A900;stroke-width:calc(var(--u)*2.4)}
.${pre} .fhl-dot{animation:${pre}-pulse 1.6s ease-in-out infinite}
@keyframes ${pre}-pulse{0%,100%{stroke-opacity:1}50%{stroke-opacity:.35}}
@media (prefers-reduced-motion:reduce){.${pre} .fhl-dot{animation:none}}
.${pre}.nav .area{pointer-events:none}
.${pre}.nav .lbl[data-feat]:hover text{stroke:#FFF1C2;stroke-width:4.5px;stroke-opacity:1}
.${pre} .lbl.fsel text{stroke:#FFD873;stroke-width:5px;stroke-opacity:1}
.${pre} path.fsel{stroke:#E39A00!important;stroke-width:2.6px!important}
.${pre} .lbl.lm text{font-size:9px}
.${pre} .rt-case{fill:none;stroke:#fff;stroke-opacity:.92;stroke-width:calc(var(--u)*6.5);stroke-linejoin:round;stroke-linecap:round}
.${pre} .rt-line{fill:none;stroke:${ROUTE};stroke-width:calc(var(--u)*3.2);stroke-linejoin:round;stroke-linecap:round}
.${pre} .mark text{white-space:pre}
.${pre}.moving .lbl{transition:none}
.${pre} .neat{fill:none;stroke:#2a2f33;stroke-width:calc(var(--u)*1.2)}
.${pre} .tfr .ln{stroke-width:calc(var(--u)*2.2)}.${pre} .tfr .area{fill-opacity:.1}.${pre} .tfr.hl .area{fill-opacity:.18}
.${pre}-grain{position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;opacity:.55;background-size:96px 96px;box-shadow:inset 0 0 0 1px rgba(29,35,40,.06),inset 0 0 30px rgba(96,74,30,.13)}
.${pre}-ui button{pointer-events:auto;font:700 13px/1 ${FONT};color:#1d2328;background:rgba(251,248,239,.94);border:1px solid rgba(29,35,40,.28);border-radius:6px;cursor:pointer;-webkit-tap-highlight-color:transparent;box-shadow:0 1px 2px rgba(0,0,0,.12)}
.${pre}-ui button:hover{background:#fff}.${pre}-ui button:focus-visible{outline:2px solid #F2A900;outline-offset:1px}
.${pre}-ui .as-zoom{position:absolute;right:10px;top:50px;display:flex;flex-direction:column;gap:5px}
.${pre}-ui .as-zoom button{width:28px;height:28px;display:grid;place-items:center;padding:0}
.${pre}-ui .as-zoom button[disabled]{opacity:.4;cursor:default;box-shadow:none}
@media (pointer:coarse){.${pre}-ui .as-zoom{gap:6px}.${pre}-ui .as-zoom button{width:32px;height:32px}.${pre}-ui .as-keybtn{height:32px}}
.${pre}-ui .as-keybtn{position:absolute;left:10px;top:9px;height:28px;padding:0 10px 0 7px;display:flex;align-items:center;gap:6px;font-size:10.5px;letter-spacing:.07em}
.${pre}-ui .as-hint{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:rgba(10,22,34,.88);color:#fff;font:700 12px/1.35 ${FONT};padding:9px 14px;border-radius:10px;opacity:0;transition:opacity .3s;text-align:center;max-width:78%;pointer-events:none}
.${pre}-ui .as-hint.on{opacity:1}
.${pre}-ui .as-key{position:absolute;left:8px;top:8px;bottom:8px;width:min(340px,calc(100% - 16px));overflow:auto;background:rgba(251,248,239,.985);border:1px solid rgba(29,35,40,.25);border-radius:10px;box-shadow:0 14px 34px -12px rgba(0,0,0,.5);pointer-events:auto;color:#1d2328;font:400 11.5px/1.4 ${FONT};padding:0 0 10px;overscroll-behavior:contain;text-align:left}
.${pre}-ui .as-key[hidden]{display:none}
.${pre}-ui .as-key h2{position:sticky;top:0;z-index:1;margin:0;color:#1d2328!important;padding:11px 44px 9px 12px;font:700 11.5px ${FONT};letter-spacing:.09em;background:#f6f2e6;border-bottom:1px solid rgba(29,35,40,.14)}
.${pre}-ui .as-key h2 small{display:block;margin-top:2px;font-weight:400;letter-spacing:0;color:#5c6a74;font-size:10.5px}
.${pre}-ui .as-key .x{position:absolute;right:7px;top:7px;width:28px;height:28px;padding:0;font-size:16px}
.${pre}-ui .as-key h3{margin:12px 12px 2px;font:700 9.5px ${FONT};letter-spacing:.12em;color:#5c6a74;text-transform:uppercase}
.${pre}-ui .as-key .row{display:grid;grid-template-columns:54px 1fr;gap:9px;align-items:center;padding:4px 12px}
.${pre}-ui .as-key svg{display:block;overflow:visible}
`;
}

// ---------------------------------------------------------------- the relief: tints and hillshade on a canvas
// the elevation tint (feet MSL) with a soft step at each band edge (about 30 ft), so the edges are clean but not jagged
const TINTS = LAND.tints.map(([e, c]) => [e, hex(c)]);
function tint(e, ss = 30) { const T = TINTS; let i = T.length - 1; while (i > 0 && e < T[i][0]) i--; const c = T[i][1];
  const nx = T[i + 1]; if (nx && e > nx[0] - ss) { const t = (e - (nx[0] - ss)) / ss; return c.map((v, k) => v + (nx[1][k] - v) * t * 0.5); }
  if (i > 0 && e < T[i][0] + ss) { const t = (T[i][0] + ss - e) / ss, p = T[i - 1][1]; return c.map((v, k) => v + (p[k] - v) * t * 0.5); }
  return c; }
// hillshade: light from the north-west; gx, gy are the slope east and north (feet per NM). 1 on flat ground.
const LX = -0.55, LY = 0.55, LZ = 0.63, LN = Math.hypot(LX, LY, LZ), EX = LAND.shade / 6076;
function shade(gx, gy) { gx *= EX; gy *= EX; const nl = Math.hypot(gx, gy, 1), sh = ((-gx * LX - gy * LY + LZ) / nl) / (LZ / LN) / LN;
  return Math.max(0.62, Math.min(1.1, 1 + (sh - 1) * 0.9)); }
function makeRelief() {
  const g = heightGrid(), [x0, y0, x1, y1] = BOUNDS, S = LAND.pxPerNm, W = Math.round((x1 - x0) * S), H = Math.round((y1 - y0) * S);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d'), img = ctx.createImageData(W, H), d = img.data, wc = hex(LAND.water), dd = 0.18;
  for (let j = 0; j < H; j++) {
    const y = y1 - (j + 0.5) / S;
    for (let i = 0; i < W; i++) {
      const x = x0 + (i + 0.5) / S, o = (j * W + i) * 4;
      if (isWater(x, y)) { d[o] = wc[0]; d[o + 1] = wc[1]; d[o + 2] = wc[2]; d[o + 3] = 255; continue; }
      const k = shade((g.sample(x + dd, y) - g.sample(x - dd, y)) / (2 * dd), (g.sample(x, y + dd) - g.sample(x, y - dd)) / (2 * dd)), c = tint(g.sample(x, y));
      d[o] = Math.min(255, c[0] * k); d[o + 1] = Math.min(255, c[1] * k); d[o + 2] = Math.min(255, c[2] * k); d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return cv;
}
// A sharper relief for a close view: [x0, y0, x1, y1] NM at res px per NM. The tints come from the same grid as the
// contour lines (so each band edge sits on its line), the hillshade from the land itself on a finer grid (so ridges and
// gullies show). Works in slices between frames; alive() false stops it. Resolves to a canvas, or null if stopped.
async function reliefTile([x0, y0, x1, y1], res, alive) {
  const g = heightGrid(), W = Math.max(1, Math.round((x1 - x0) * res)), H = Math.max(1, Math.round((y1 - y0) * res));
  const s = Math.min(0.125, Math.max(1.6 / res, Math.sqrt((x1 - x0) * (y1 - y0) / LAND.detail.samples)));
  const gx0 = x0 - s, gy0 = y0 - s, nx = Math.ceil((x1 - x0) / s) + 3, ny = Math.ceil((y1 - y0) / s) + 3, h = new Float32Array(nx * ny);
  let t0 = performance.now();
  const pause = async () => { if (performance.now() - t0 < 9) return true; await new Promise((r) => setTimeout(r, 0)); t0 = performance.now(); return alive(); };
  for (let j = 0; j < ny; j++) { for (let i = 0; i < nx; i++) h[j * nx + i] = elevFt(gx0 + i * s, gy0 + j * s); if (!(await pause())) return null; }
  // the hillshade at each grid point, from its neighbours, then softened a little (so the grid never shows)
  const k0 = new Float32Array(nx * ny).fill(1), k = new Float32Array(nx * ny).fill(1);
  for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = j * nx + i; k0[o] = shade((h[o + 1] - h[o - 1]) / (2 * s), (h[o + nx] - h[o - nx]) / (2 * s)); }
  for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = j * nx + i;
    k[o] = (4 * k0[o] + 2 * (k0[o - 1] + k0[o + 1] + k0[o - nx] + k0[o + nx]) + k0[o - nx - 1] + k0[o - nx + 1] + k0[o + nx - 1] + k0[o + nx + 1]) / 16; }
  // smooth (Catmull-Rom) weights between grid points: the x ones are the same on every row, so they are made once
  const cr = (t) => [((-t + 2) * t - 1) * t / 2, ((3 * t - 5) * t * t + 2) / 2, ((-3 * t + 4) * t + 1) * t / 2, (t - 1) * t * t / 2];
  const IX = new Int32Array(W), WX = new Float32Array(W * 4);
  for (let i = 0; i < W; i++) { const fx = (x0 + (i + 0.5) / res - gx0) / s, ii = Math.min(nx - 3, Math.max(1, Math.floor(fx))), w = cr(Math.min(1, Math.max(0, fx - ii))); IX[i] = ii - 1; WX.set(w, i * 4); }
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d'), img = ctx.createImageData(W, H), d = img.data, wc = hex(LAND.water);
  for (let j = 0; j < H; j++) {
    const y = y1 - (j + 0.5) / res, fy = (y - gy0) / s, jj = Math.min(ny - 3, Math.max(1, Math.floor(fy))), wy = cr(Math.min(1, Math.max(0, fy - jj))), r0 = (jj - 1) * nx;
    for (let i = 0; i < W; i++) {
      const x = x0 + (i + 0.5) / res, o = (j * W + i) * 4;
      if (isWater(x, y)) { d[o] = wc[0]; d[o + 1] = wc[1]; d[o + 2] = wc[2]; d[o + 3] = 255; continue; }
      let kk = 0; const q = r0 + IX[i], w4 = i * 4;
      for (let b = 0; b < 4; b++) { const qb = q + b * nx; kk += wy[b] * (WX[w4] * k[qb] + WX[w4 + 1] * k[qb + 1] + WX[w4 + 2] * k[qb + 2] + WX[w4 + 3] * k[qb + 3]); }
      const c = tint(g.sample(x, y), 12);
      d[o] = Math.min(255, c[0] * kk); d[o + 1] = Math.min(255, c[1] * kk); d[o + 2] = Math.min(255, c[2] * kk); d[o + 3] = 255;
    }
    if (!(await pause())) return null;
  }
  ctx.putImageData(img, 0, 0);
  return cv;
}
// a faint paper grain, made once
let GRAIN = null;
function grain() {
  if (GRAIN) return GRAIN; const n = 192, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n), r = rng(7);
  for (let i = 0; i < n * n; i++) { const v = 255 - Math.floor(Math.pow(r(), 3) * 30) - (r() < 0.012 ? 18 : 0); im.data[i * 4] = v; im.data[i * 4 + 1] = v - 2; im.data[i * 4 + 2] = v - 6; im.data[i * 4 + 3] = 255; }
  x.putImageData(im, 0, 0); return (GRAIN = c.toDataURL('image/png')); }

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
  const listeners = { pick: [], hover: [], view: [], feature: [], fhover: [], frame: [] }, emit = (ev, v) => (listeners[ev] || []).forEach((cb) => cb(v));
  const ZOOM = opts.zoom !== false;                    // the reader may move and zoom the chart
  host.classList.add('as-chart-host');
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  const svg = el('svg', { class: `${pre} pg as-chart`, xmlns: NS, role: 'group', 'aria-label': 'Sectional-style chart of the fictional region (not for navigation)', preserveAspectRatio: 'xMidYMid meet' });
  svg.style.cssText = `position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:${ZOOM ? 'pan-x pan-y' : 'manipulation'};-webkit-tap-highlight-color:transparent;user-select:none`;
  host.appendChild(svg);
  el('style', {}, svg).textContent = css(pre);
  const defs = el('defs', {}, svg);
  { const cp = el('clipPath', { id: `${pre}-region`, clipPathUnits: 'userSpaceOnUse' }, defs); el('rect', { x: bx0, y: -by1, width: bx1 - bx0, height: by1 - by0 }, cp); }
  const clip = `url(#${pre}-region)`;
  const L0 = el('g', { class: 'land', 'clip-path': clip }, svg), LA = el('g', { class: 'airspace', 'clip-path': clip }, svg), LV = el('g', { class: 'vor', 'clip-path': clip }, svg), LF = el('g', { class: 'fhl' }, svg), LR = el('g', { class: 'route' }, svg), LP = el('g', { class: 'airports' }, svg),
    LT = el('g', { class: 'labels' }, svg), LH = el('g', { class: 'hits' }, svg), LO = el('g', { class: 'own' }, svg), LM = el('g', { class: 'marks' }, svg), LX = el('g', { class: 'tools' }, svg);
  // Section 9 (opts.nav): the XYZ VOR with its compass rose, the route landmarks, and every named feature clickable
  // (emits 'feature' with a geo.js features() id). Section 8 leaves it off and its chart reads as before.
  const NAV = !!opts.nav;
  const FEATS = NAV ? new Map(features().map((q) => [q.id, q])) : null;
  if (NAV) svg.classList.add('nav');
  // mark a group as the chart's picture of a named feature; focusable ones can be picked with Enter
  function featTag(g, id, quiet = false) {
    const q = FEATS && FEATS.get(id); if (!q) return;
    g.setAttribute('data-feat', id);
    if (!quiet) { g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', q.name + (opts.featHint || ': show it in 3D')); }
  }
  const scaled = [];                                   // { g, x, y, rot } groups kept at a steady size on screen
  const labels = [];                                   // { g, x, y, kind, ids, box }
  const sym = (parent, x, y, rot = 0, cls = 'sym') => { const g = el('g', { class: cls }, parent); const s = { g, x, y, rot }; scaled.push(s); return s; };

  // ---- the land
  const t0 = performance.now();
  const relief = makeRelief();
  el('rect', { class: 'paper', x: bx0, y: -by1, width: bx1 - bx0, height: by1 - by0, fill: '#e4ddc6' }, L0);
  const rimg = el('image', { class: 'relief', x: bx0, y: -by1, width: bx1 - bx0, height: by1 - by0, preserveAspectRatio: 'none' }, L0);
  rimg.setAttribute('href', relief.toDataURL('image/jpeg', 0.9));
  const timg = el('image', { class: 'relief tile', preserveAspectRatio: 'none' }, L0); timg.style.display = 'none'; timg.style.transition = 'opacity .35s';
  // the graticule. opts.grid 'latlon' (the default): lines of latitude and longitude every 30 minutes, as on a sectional,
  // ticked every minute with a longer tick every 10 minutes. The coordinates are fictional (geo.js toLatLon): one minute
  // of latitude is 1 NM, one minute of longitude is cos(latitude) NM, so the meridians lean together toward the pole.
  // opts.grid 'nm': the plain grid every 10 NM, ticked every NM.
  const GRAT = { parallels: [], meridians: [] };
  if (opts.grid === 'nm') {
    const g = el('g', { class: 'grat' }, L0), d = [];
    for (let x = Math.ceil(bx0 / 10) * 10; x <= bx1; x += 10) d.push(`M${x},${-by0}V${-by1}`); for (let y = Math.ceil(by0 / 10) * 10; y <= by1; y += 10) d.push(`M${bx0},${-y}H${bx1}`);
    for (const q of d) { el('path', { class: 'nss', d: q }, g); el('path', { class: 'nss tk', d: q }, g); el('path', { class: 'nss tk tk5', d: q }, g); }
  } else {
    const g = el('g', { class: 'grat ll' }, L0), D2 = Math.PI / 180, m0 = GEO.lon * 60, l0 = GEO.lat * 60;
    const lats = [toLatLon(0, by0)[0], toLatLon(0, by1)[0]], corners = [[bx0, by0], [bx0, by1], [bx1, by0], [bx1, by1]].map(([x, y]) => toLatLon(x, y)[1]);
    const lonMin = Math.min(...corners), lonMax = Math.max(...corners);
    // parallels: straight lines across; the ticks start on a whole 10 minutes of longitude
    for (let lat = Math.ceil(lats[0] * 2 - 1e-9) / 2; lat <= lats[1] + 1e-9; lat += 0.5) {
      const y = lat * 60 - l0, k = Math.cos(lat * D2), mStart = Math.floor((m0 + (bx0 - 3) / k) / 10) * 10, x0 = (mStart - m0) * k, q = `M${f(x0)},${f(-y)}H${f(bx1 + 3)}`;
      el('path', { class: 'nss', d: q }, g); for (const c of ['tkm', 'tkm10']) { const p = el('path', { class: 'nss ' + c, d: q }, g); p.style.setProperty('--k', k.toFixed(5)); }
      GRAT.parallels.push({ lat, y });
    }
    // meridians: from a whole 10 minutes of latitude below the chart to above it, one point per minute
    const yS = Math.floor((l0 + by0 - 3) / 10) * 10 - l0, yE = by1 + 3;
    for (let lon = Math.ceil(lonMin * 2 - 1e-9) / 2; lon <= lonMax + 1e-9; lon += 0.5) {
      const xAt = (y) => (lon - GEO.lon) * 60 * Math.cos((GEO.lat + y / 60) * D2), pts = [];
      for (let y = yS; y <= yE + 1e-9; y += 1) pts.push([xAt(y), y]);
      const q = pathD(pts, false); el('path', { class: 'nss', d: q }, g); el('path', { class: 'nss tkm', d: q }, g); el('path', { class: 'nss tkm10', d: q }, g);
      GRAT.meridians.push({ lon, xAt });
    }
  }
  const CT = contours();
  { const g = el('g', { class: 'contours' }, L0); for (const c of CT) el('path', { class: 'contour nss' + (c.lev % LAND.index === 0 ? ' ix' : ''), d: pathD(c.pts, c.closed) }, g); }
  // water: the rivers (thin, a little wider downstream) and the lake with its shoreline
  for (const r of L.rivers) { const pts = chaikin(chaikin(r.pts, false), false); el('path', { class: 'nss', d: pathD(pts, false), fill: 'none', stroke: LAND.river, 'stroke-width': r.name === 'Bend River' ? 1.6 : 1.15, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, L0); }
  { const lk = L.lake, pts = Array.from({ length: 72 }, (_, i) => { const a = i / 72 * Math.PI * 2; return [lk.x + Math.cos(a) * lk.rx, lk.y + Math.sin(a) * lk.ry]; });
    const lp = el('path', { class: 'nss', d: pathD(pts), fill: LAND.water, stroke: LAND.shore, 'stroke-width': 1.1 }, L0); if (NAV) featTag(lp, 'lake', true); }
  // towns (yellow), then roads over them
  for (const c of L.cities) { const tp = el('path', { class: 'nss', d: pathD(townShape(c)), fill: LAND.town, stroke: LAND.townEdge, 'stroke-width': 0.8, 'stroke-linejoin': 'round' }, L0); if (NAV) featTag(tp, 'town:' + c.name, true); }
  for (const r of L.roads) { const pts = chaikin(r.pts, false);
    if (r.kind === 'interstate') { el('path', { class: 'nss', d: pathD(pts, false), fill: 'none', stroke: LAND.road, 'stroke-width': 3.2, 'stroke-linejoin': 'round' }, L0); el('path', { class: 'nss', d: pathD(pts, false), fill: 'none', stroke: '#f3efe1', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, L0); }
    else el('path', { class: 'nss', d: pathD(pts, false), fill: 'none', stroke: LAND.road, 'stroke-width': 1.25, 'stroke-linejoin': 'round' }, L0); }
  // the isogonic line: points of the same magnetic variation (region.json variation.isogonic), a dashed magenta line
  const ISO = VARIATION.isogonic && VARIATION.isogonic.length > 1 ? VARIATION.isogonic : null;
  if (ISO) el('path', { class: 'iso nss', d: pathD(ISO, false) }, L0);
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
    if (s.line === 'band') {
      // B and C: a wide see-through band on the line, a thin core in its middle; an inner edge shows only when picked
      // (it is the outer edge of the piece inside, so drawing it twice would darken it)
      g.style.setProperty('--bw', s.band.width); g.style.setProperty('--ba', s.band.alpha);
      el('path', { class: 'band nss', d: dOuter }, g); el('path', { class: 'ln nss', d: dOuter }, g);
      if (inner) { const ig = el('g', { class: 'inner' }, g); el('path', { class: 'band nss', d: pathD(inner) }, ig); el('path', { class: 'ln nss', d: pathD(inner) }, ig); }
    } else if (s.line === 'vignette') {
      const cp = el('clipPath', { id: `${pre}-cp-${a.id}`, clipPathUnits: 'userSpaceOnUse' }, defs); el('path', { d: dOuter }, cp);
      const v = el('g', { 'clip-path': `url(#${pre}-cp-${a.id})` }, g), V = s.vignette;
      for (let i = 1; i <= V.steps; i++) el('path', { class: 'vig', d: dOuter, style: `stroke-width:calc(var(--vk,1)*${f(2 * V.width * i / V.steps)}px)`, 'stroke-opacity': V.alpha }, v);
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
  const label = (kind, x, y, build, { ids = null, rot = 0, cls = '', feat = null } = {}) => {
    const s = sym(LT, x, y, rot, 'lbl ' + kind + (cls ? ' ' + cls : '')); s.kind = kind; s.ids = ids;
    if (feat && NAV) featTag(s.g, feat, kind === 'block' || kind === 'apt');
    if (ids) { s.g.setAttribute('data-id', ids[0]); const k = byKind(ids[0]); if (k) s.g.classList.add('k-' + k); }
    build(s.g); labels.push(s); return s; };
  const byKind = (id) => els.get(id)?.a.kind;
  const label_ = (...a) => label(...a);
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
      if (turf) { el('circle', { r: APT.r + 0.6, fill: 'none', stroke: PAPER, 'stroke-width': 1.6, 'stroke-opacity': 0.85 }, g); el('circle', { r: APT.r - 0.6, fill: '#fff', 'fill-opacity': 0.7, stroke: c, 'stroke-width': 1.7 }, g); }
      else {
        el('circle', { r: APT.r + 0.9, fill: PAPER, 'fill-opacity': 0.85 }, g);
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
    for (const kind of ['block', 'apt']) { const s = label(kind, lx, ly, (g) => block(g, kind === 'block' ? lines : lines.slice(0, 1), c, 0), { cls: 'apt-' + ap.id, feat: 'apt:' + ap.id }); s.cands = cands; s.apt = ap.id; }
    if (NAV) featTag(g, 'apt:' + ap.id);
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
  for (const c of L.cities) label(c.big ? 'city' : 'town', c.x + (c.big ? 0 : 0), c.y - c.r * (c.big ? 0.15 : 1) - (c.big ? 0 : 0.35), (g) => T(g, 0, c.big ? 4 : 9, c.big ? c.name : c.name, { size: c.big ? 12 : 9.5, weight: c.big ? 700 : 400, ls: c.big ? '1.5px' : null }), { feat: 'town:' + c.name });
  void big;
  for (const r of L.ranges.filter((q) => q.name)) { const a = r.pts[0], b = r.pts[r.pts.length - 1], m = r.pts[Math.floor(r.pts.length / 2)]; let ang = -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
    const sm = summit(r.pts, r.half * 1.4);
    label('range', (a[0] + b[0]) / 2 * 0.5 + m[0] * 0.5, (a[1] + b[1]) / 2 * 0.5 + m[1] * 0.5 - r.half * 0.9, (g) => T(g, 0, 0, r.name.toUpperCase(), { size: 10.5, fill: '#6b4a2a', italic: 1, ls: '3px' }), { rot: ang });
    if (sm.at) label('spot', sm.at[0], sm.at[1], (g) => { el('circle', { r: 1.8, fill: INK }, g); T(g, 4, -3, String(sm.ft), { size: 9.5, anchor: 'start', weight: 700 }); }); }
  { const R = L.ridge, sy = R.peakY, sx = ridgeX(sy); label('spot', sx, sy, (g) => { el('circle', { r: 2.2, fill: INK }, g); T(g, 5, -3, String(Math.round(ridgeCrestFt(sy))), { size: 10, anchor: 'start', weight: 700 }); }, { feat: 'peak' });
    const ry = R.passY, rx = ridgeX(ry);
    label('pass', rx, ry, (g) => { el('path', { d: 'M-6,-6Q0,-1.5 6,-6M-6,6Q0,1.5 6,6', fill: 'none', stroke: INK, 'stroke-width': 1.6 }, g);
      T(g, 9, -1, R.passName.toUpperCase(), { size: 9.5, anchor: 'start', weight: 700, ls: '.4px' }); T(g, 9, 10, String(R.pass), { size: 9.5, anchor: 'start', weight: 700 }); }, { feat: 'pass' });
    const mid = (R.y0 + R.y1) / 2 - 3.2; label('range', ridgeX(mid) - 2.1, mid, (g) => T(g, 0, 0, R.name.toUpperCase(), { size: 10.5, fill: '#6b4a2a', italic: 1, ls: '3px' }), { rot: -90 }); }
  for (const o of L.obstacles) label('obst', o.x, o.y, (g) => { el('path', { d: 'M-3.6,4L0,-7.5L3.6,4', fill: 'none', stroke: OBST, 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, g); el('circle', { cy: 4, r: 1.4, fill: OBST }, g);
    T(g, 5.5, -4, String(o.msl), { size: 9.5, anchor: 'start', weight: 700, fill: OBST }); T(g, 5.5, 7, `(${o.agl})`, { size: 9, anchor: 'start', fill: OBST }); }, { feat: o.id ? 'obst:' + o.id : null });
  { const lk = L.lake; label('lake', lk.x, lk.y, (g) => T(g, 0, 3, lk.name, { size: 9.5, fill: '#245f93', italic: 1 }), { feat: 'lake' }); }
  for (const r of L.rivers) { const i = Math.floor(r.pts.length * 0.55), a = r.pts[i - 1], b = r.pts[i]; let ang = -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
    label('river', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (g) => T(g, 0, -4, r.name, { size: 9, fill: '#245f93', italic: 1 }), { rot: ang, feat: 'river:' + r.name }); }
  // the graticule's values (fictional), along the lines: parallels every 20 NM across, meridians every 20 NM up
  const dm = (v, ns) => { const a = Math.abs(v), d = Math.floor(a + 1e-9), m = Math.round((a - d) * 60); return `${d}°${String(m).padStart(2, '0')}'${v >= 0 ? ns[0] : ns[1]}`; };
  for (const p of GRAT.parallels) for (let x = bx0 + 9; x < bx1 - 4; x += 20) label('grat', x, p.y, (g) => T(g, 0, -4, dm(p.lat, 'NS'), { size: 9, fill: '#2f4b60', weight: 700, ls: '.3px' }));
  for (const m of GRAT.meridians) for (let y = by0 + 8; y < by1 - 3; y += 20) label('grat', m.xAt(y), y, (g) => T(g, 0, -4, dm(m.lon, 'EW'), { size: 9, fill: '#2f4b60', weight: 700, ls: '.3px' }), { rot: -90 });
  if (ISO) { const k = Math.floor(ISO.length / 2), a = ISO[k - 1], b = ISO[k]; let ang = -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
    const txt = `${VARIATION.deg}°${VARIATION.dir}`;
    for (const t of [0.3, 0.7]) { const i = Math.min(ISO.length - 2, Math.floor(t * (ISO.length - 1))), u = t * (ISO.length - 1) - i, p = [ISO[i][0] + (ISO[i + 1][0] - ISO[i][0]) * u, ISO[i][1] + (ISO[i + 1][1] - ISO[i][1]) * u];
      label('iso', p[0], p[1], (g) => T(g, 0, -5, txt, { size: 11, fill: MAG, weight: 700, ls: '.4px' }), { rot: ang }); } }
  for (const r of L.roads) { const i = Math.floor(r.pts.length * (r.kind === 'interstate' ? 0.3 : 0.62)), p = r.pts[i];
    label('shield', p[0], p[1], (g) => { if (r.kind === 'interstate') el('path', { d: 'M-8,-8H8Q9,1 0,9Q-9,1 -8,-8Z', fill: '#fff', stroke: INK, 'stroke-width': 1.2 }, g); else el('rect', { x: -9, y: -7, width: 18, height: 13, rx: 2, fill: '#fff', stroke: INK, 'stroke-width': 1.1 }, g);
      const t = T(g, 0, 3, r.name, { size: 9, weight: 700 }); t.style.stroke = 'none'; }, { feat: 'road:' + r.name }); }

  // ---- Section 9 (NAV): the charted landmarks, and wide invisible lines over the rivers and roads so they can be picked
  if (NAV) {
    for (const m of LANDMARKS) {
      if (m.charted === false || (m.kind !== 'tank' && m.kind !== 'landmark')) continue;
      const name = m.name.charAt(0).toUpperCase() + m.name.slice(1);
      label('lm', m.x, m.y, (g) => { if (m.kind === 'tank') el('circle', { r: 2.7, fill: INK, stroke: PAPER, 'stroke-width': 0.9 }, g); else el('rect', { x: -2.6, y: -2.6, width: 5.2, height: 5.2, fill: INK, stroke: PAPER, 'stroke-width': 0.9 }, g);
        T(g, 5, 3.4, name, { size: 9, anchor: 'start' }); }, { feat: 'lm:' + m.id });
    }
    for (const r of L.rivers) el('path', { class: 'fhit nss', d: pathD(chaikin(chaikin(r.pts, false), false), false), 'data-feat': 'river:' + r.name }, LH);
    // the maximum elevation figure of each quadrant, given by the page (opts.mef: [{ at: [x, y], ft }]): thousands large,
    // hundreds smaller, in blue, as on a sectional (FAA Chart Users' Guide)
    for (const m of opts.mef || []) label('mef', m.at[0], m.at[1], (g) => { const t = el('text', { x: 0, y: 9, 'font-size': 27, 'font-weight': 700, fill: MEFC, 'text-anchor': 'middle', 'letter-spacing': '-.5px' }, g);
      const a = el('tspan', {}, t); a.textContent = String(Math.floor(m.ft / 1000)); const b = el('tspan', { 'font-size': 19 }, t); b.textContent = String(Math.round((m.ft % 1000) / 100)); });
    for (const r of L.roads) el('path', { class: 'fhit nss', d: pathD(chaikin(r.pts, false), false), 'data-feat': 'road:' + r.name }, LH);
    // the VOR (FAA Chart Users' Guide p.25): on an airport it is an open circle; its compass rose is oriented to magnetic
    // north (an arrow at 0), ticks every 5°, numbers every 30° in tens of degrees; the NAVAID box has the type on top,
    // the name, the frequency, the identifier and its Morse code
    for (const n of opts.vor === false ? [] : NAVAIDS) {
      const R = 5.4, lean = meridianLean(n.x, n.y), gOf = (m) => (m - VAR_W + lean) * Math.PI / 180, at = (m, r) => [n.x + Math.sin(gOf(m)) * r, n.y + Math.cos(gOf(m)) * r];
      const rose = el('g', { class: 'vor-rose' }, LV), tk = [];
      for (let m = 0; m < 360; m += 5) { const L0_ = m % 30 === 0 ? 0.62 : m % 10 === 0 ? 0.42 : 0.24, [x0, y0] = at(m, R), [x1, y1] = at(m, R - L0_); tk.push(`M${f(x0)},${f(-y0)}L${f(x1)},${f(-y1)}`); }
      el('circle', { class: 'nss', cx: f(n.x), cy: f(-n.y), r: R, fill: 'none', stroke: BLUE, 'stroke-width': 1.1, 'stroke-opacity': 0.9 }, rose);
      el('path', { class: 'nss', d: tk.join(''), stroke: BLUE, 'stroke-width': 1, fill: 'none', 'stroke-opacity': 0.9 }, rose);
      { const [x1, y1] = at(0, R - 0.1); el('path', { class: 'nss', d: `M${f(n.x)},${f(-n.y)}L${f(x1)},${f(-y1)}`, stroke: BLUE, 'stroke-width': 1.1, fill: 'none' }, rose); }
      { const s = sym(LV, ...at(0, R + 0.02), (0 - VAR_W + lean), 'sym vor-arrow'); el('path', { d: 'M0,-7L3.6,1.5L-3.6,1.5Z', fill: BLUE }, s.g); }
      for (let m = 0; m < 360; m += 30) { const s = sym(LV, ...at(m, R - 1.05), m - VAR_W + lean, 'sym vor-num'); const t = el('text', { x: 0, y: 3.4, 'font-size': 9.5, 'font-weight': 700, fill: BLUE, 'text-anchor': 'middle' }, s.g); t.textContent = String(m / 10); }
      const dot = sym(LV, n.x, n.y, 0, 'sym vor-sym'); el('circle', { r: 3.2, fill: PAPER, stroke: BLUE, 'stroke-width': 1.6 }, dot.g); el('circle', { r: 0.9, fill: BLUE }, dot.g);
      featTag(dot.g, 'nav:' + n.id);
      const mo = (n.morse || morseCode(n.id));
      if (opts.vorBox === false) continue;
      const bx = label('navbox', n.x, n.y, (g) => {
        const t0 = T(g, 0, -13, n.type, { size: 8.5, weight: 700, fill: BLUE }), t1 = T(g, 0, -1.5, n.name, { size: 10, weight: 700, fill: BLUE, ls: '.3px' }), t2 = T(g, 0, 11, `${n.freq} ${n.id}`, { size: 10, weight: 700, fill: BLUE, anchor: 'start' });
        let w2 = 0; try { w2 = t2.getComputedTextLength(); } catch { /* not drawn */ } if (!w2) w2 = (n.freq.length + n.id.length + 1) * 6.2;
        // the Morse code after the identifier: dots and dashes, a little gap between letters
        const mg = el('g', {}, g); let x = 0; for (const ch of mo.split(' ')) { for (const c of ch) { if (c === '-') { el('rect', { x: f(x), y: 6.2, width: 4.4, height: 1.7, fill: BLUE }, mg); x += 6; } else { el('circle', { cx: f(x + 0.9), cy: 7.05, r: 1, fill: BLUE }, mg); x += 3.2; } } x += 3.4; }
        const total = w2 + 7 + x, x0 = -total / 2; t2.setAttribute('x', f(x0)); mg.setAttribute('transform', `translate(${f(x0 + w2 + 7)},0)`);
        let w1 = 0; try { w1 = Math.max(t1.getComputedTextLength(), t0.getComputedTextLength()); } catch { /* not drawn */ } if (!w1) w1 = n.name.length * 6.6;
        const W = Math.max(total, w1) + 12, box = el('rect', { x: f(-W / 2), y: -10.5, width: f(W), height: 26, fill: PAPER, 'fill-opacity': 0.88, stroke: BLUE, 'stroke-width': 1.1, rx: 1 }); g.insertBefore(box, g.firstChild);
        // the type sits on the box's top line, on a paper gap (Chart Users' Guide p.25: "type of NAVAID shown in top of box")
        g.insertBefore(el('rect', { x: -9, y: -17, width: 18, height: 7, fill: PAPER }), t0);
      }, { feat: 'nav:' + n.id });
      // the box: up and to the right of the station by default, else the other corners
      if (opts.film) bx.cands = [{ x: n.x + 1.5, y: n.y - R - 0.2, fx: (b) => [-b.w / 2, -b.y + 5] }];   // in a video: below the rose, clear of the airport
      else bx.cands = [[1, -1], [-1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => ({ x: n.x, y: n.y, fx: (b) => [sx > 0 ? 30 : -b.w - 30, sy < 0 ? -b.y - b.h - 30 : -b.y + 30] }));
    }
  }

  // ---- own ship
  const plane = sym(LO, 0, 0, 0, 'sym own'); plane.g.style.display = 'none';
  el('circle', { r: 19, fill: '#fff', 'fill-opacity': 0.42, stroke: INK, 'stroke-opacity': 0.55, 'stroke-width': 1.2 }, plane.g);
  el('path', { d: 'M0,-11 C1.5,-11 1.8,-8 1.8,-5 L1.8,-2 L11,1.5 L11,4 L1.8,2.6 L1.4,7.5 L4.6,9.6 L4.6,11.4 L0,10.3 L-4.6,11.4 L-4.6,9.6 L-1.4,7.5 L-1.8,2.6 L-11,4 L-11,1.5 L-1.8,-2 L-1.8,-5 C-1.8,-8 -1.5,-11 0,-11Z', transform: 'scale(1.32)', fill: INK, stroke: '#fff', 'stroke-width': 1.5, 'stroke-linejoin': 'round', 'paint-order': 'stroke' }, plane.g);
  // its altitude, upright beside it (placed by declutter, clear of the airspace words)
  const ptag = label('own', 0, 0, (g) => { el('rect', { class: 'pill-own', x: 0, y: -10, width: 60, height: 19, rx: 9.5, fill: '#fff', stroke: INK, 'stroke-width': 1.2 }, g); const t = T(g, 30, 4, '', { size: 10.5, weight: 700 }); t.style.stroke = 'none'; g.__t = t; });
  ptag.hidden = true; ptag.g.classList.add('gone');
  const R0 = 24;   // px from the plane's centre to its tag: right, left, below, above (beside its track first)
  const PT = { r: { fx: (b) => [R0, -b.y - b.h / 2] }, l: { fx: (b) => [-b.w - R0, -b.y - b.h / 2] }, b: { fx: (b) => [-b.w / 2, -b.y + R0 - 2] }, t: { fx: (b) => [-b.w / 2, -b.y - b.h - R0 + 2] } };
  ptag.cands = [PT.r, PT.l, PT.b, PT.t];

  // ---- the frame round the chart: paper grain, scale bar, north arrow, the fictional note, the zoom buttons and the
  //      key (HTML, steady in the corners)
  const grainEl = document.createElement('div'); grainEl.className = `${pre}-grain`; grainEl.style.backgroundImage = `url(${grain()})`; host.appendChild(grainEl);
  const over = document.createElement('div'); over.className = `as-chart-over ${pre}-ui`;
  over.style.cssText = `position:absolute;inset:0;pointer-events:none;font:700 10px/1.2 ${FONT};color:#1d2328`;
  over.innerHTML = `<div class="as-scale" style="position:absolute;left:10px;bottom:9px;padding:4px 7px 5px;background:rgba(251,248,239,.9);border:1px solid rgba(29,35,40,.25);border-radius:5px"><div class="as-sbar" style="height:5px;border:1.4px solid #1d2328;border-top:0;width:60px"></div><div class="as-stxt" style="margin-top:2px">10 NM</div></div>
<div class="as-north" style="position:absolute;right:10px;top:9px;width:26px;height:34px;background:rgba(251,248,239,.9);border:1px solid rgba(29,35,40,.25);border-radius:5px;display:grid;place-items:center"><svg width="14" height="26" viewBox="0 0 14 26" aria-hidden="true"><path d="M7 1L12.5 15H1.5Z" fill="#1d2328"/><text x="7" y="25" text-anchor="middle" font-size="9" font-weight="700" fill="#1d2328" font-family="Archivo,system-ui,sans-serif">N</text></svg></div>
<div class="as-fict" style="position:absolute;right:10px;bottom:9px;padding:3px 7px;background:rgba(251,248,239,.9);border:1px solid rgba(179,37,122,.45);border-radius:5px;color:#8c1d5f;letter-spacing:.5px;font-size:9.5px;text-align:right"><span class="f1">FICTIONAL · NOT FOR NAVIGATION</span>${opts.grid === 'nm' ? '' : '<span class="f2" style="display:block;font-weight:400;letter-spacing:.2px;font-size:.92em">Fictional coordinates</span>'}</div>
<button type="button" class="as-keybtn" aria-expanded="false" aria-label="Chart key: what the symbols mean"><svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><path d="M1 2h3M1 6h3M1 10h3" stroke="#2468B0" stroke-width="2"/><path d="M6.5 2h8.5M6.5 6h8.5M6.5 10h8.5" stroke="#1d2328" stroke-width="1.3"/></svg>KEY</button>
${ZOOM ? `<div class="as-zoom"><button type="button" data-z="in" aria-label="Zoom in" title="Zoom in (scroll, pinch or double-click)"><svg width="12" height="12" aria-hidden="true"><path d="M6 1v10M1 6h10" stroke="#1d2328" stroke-width="1.8"/></svg></button><button type="button" data-z="out" aria-label="Zoom out" title="Zoom out"><svg width="12" height="12" aria-hidden="true"><path d="M1 6h10" stroke="#1d2328" stroke-width="1.8"/></svg></button><button type="button" data-z="home" aria-label="Back to the lesson's view" title="Back to the lesson's view" disabled><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2.6 7.6A4.6 4.6 0 1 0 4 3.6" fill="none" stroke="#1d2328" stroke-width="1.6"/><path d="M1.6 1.4L4.4 3.8L1.4 5.6Z" fill="#1d2328"/></svg></button></div><div class="as-hint" aria-hidden="true">Use two fingers to move or zoom the chart</div>` : ''}
<div class="as-key" role="dialog" aria-label="Chart key" hidden></div>`;
  host.appendChild(over);
  const keyBtn = over.querySelector('.as-keybtn'), keyBox = over.querySelector('.as-key'), hintEl = over.querySelector('.as-hint'), homeBtn = over.querySelector('[data-z=home]');
  const sbar = over.querySelector('.as-sbar'), stxt = over.querySelector('.as-stxt');
  const small = () => { const w = host.clientWidth; over.style.fontSize = w < 460 ? '8.5px' : '10px'; if (hintEl) hintEl.textContent = matchMedia('(pointer: coarse)').matches ? 'Use two fingers to move or zoom the chart' : 'Scroll to zoom, drag to move'; over.querySelector('.as-fict').style.fontSize = w < 460 ? '8px' : '9.5px'; over.querySelector('.as-fict .f1').textContent = w < 380 ? 'FICTIONAL · NOT FOR NAV' : 'FICTIONAL · NOT FOR NAVIGATION'; };

  // ---------------------------------------------------------------- view
  // want: the area the lesson asked for (NM bounds) and its padding; home: the last view the lesson set (the reset)
  let vb = { x: bx0, y: -by1, w: bx1 - bx0, h: by1 - by0 }, want = [bx0, by0, bx1, by1], wantPad = 0.03, home = want.slice(), anim = 0, ppn = 1, moved = false;
  const size = () => { if (opts.film) return [host.clientWidth, host.clientHeight]; const r = svg.getBoundingClientRect(); return [Math.max(1, r.width), Math.max(1, r.height)]; };
  // keep a view of width w round (cx, cy) inside the region and between the closest and the farthest zoom
  function clampV(cx, cy, w) {
    const [W, H] = size(), A = W / H, RW = bx1 - bx0, RH = by1 - by0, far = Math.max(RW, RH * A) * 1.06;
    w = Math.min(Math.max(w, MIN_W), far); const h = w / A;
    const x = w >= RW ? bx0 - (w - RW) / 2 : Math.min(Math.max(cx - w / 2, bx0), bx1 - w);
    const y = h >= RH ? -by1 - (h - RH) / 2 : Math.min(Math.max(cy - h / 2, -by1), -by0 - h);
    return { x, y, w, h };
  }
  function fit(v, padK = 0.03) {
    const [W, H] = size(), A = W / H; let [x0, y0, x1, y1] = v; const pad = padK * Math.max(x1 - x0, y1 - y0);
    x0 -= pad; x1 += pad; y0 -= pad; y1 += pad; let w = x1 - x0, h = y1 - y0;
    if (w / h < A) w = h * A;
    return clampV((x0 + x1) / 2, -(y0 + y1) / 2, w);
  }
  const bounds = (v = vb) => [v.x, -(v.y + v.h), v.x + v.w, -v.y];
  function apply(v) {
    vb = v; svg.setAttribute('viewBox', `${f(v.x)} ${f(v.y)} ${f(v.w)} ${f(v.h)}`);
    const [W] = size(); ppn = W / v.w; const ls = lscale(ppn), k = ls / ppn;
    for (const s of scaled) { const c = s.cur || s; s.g.setAttribute('transform', `translate(${f(c.x)},${f(-c.y)})${s.rot ? ` rotate(${f(s.rot)})` : ''} scale(${k.toPrecision(4)})${c.dx || c.dy ? ` translate(${f(c.dx || 0)},${f(c.dy || 0)})` : ''}`); }
    // sizes that follow the zoom: the B/C band, the 700 ft vignette (capped on the screen), the NM ticks
    const V = SYM.E700.vignette;
    svg.style.setProperty('--ls', ls.toFixed(3)); svg.style.setProperty('--vk', Math.min(1, V.maxPx / (V.width * ppn)).toFixed(3)); svg.style.setProperty('--pp', ppn.toFixed(3) + 'px');
    svg.classList.toggle('notk', ppn < 9); svg.classList.toggle('notk5', ppn < 1.6); svg.classList.toggle('novor', ppn < 4.2);
    // the scale bar: 2, 5, 10, 20 or 40 NM, whichever is about 50 to 110 px
    const nm = [1, 2, 5, 10, 20, 40].find((n) => n * ppn >= 46) || 40; sbar.style.width = Math.round(nm * ppn) + 'px'; stxt.textContent = nm + ' NM';
    if (listeners.frame.length) emit('frame', { view: vb, ppn });
  }
  // move to a view: animated in log space (so a big change of scale feels even), or at once
  function animateTo(to, animate, done) {
    cancelAnimationFrame(anim);
    if (!animate || RM || !host.isConnected) { apply(to); settle(); if (done) done(); return; }
    const from = { ...vb }, t0 = performance.now(), T = 700;
    const lw0 = Math.log(from.w), lw1 = Math.log(to.w), c0 = [from.x + from.w / 2, from.y + from.h / 2], c1 = [to.x + to.w / 2, to.y + to.h / 2], ar = to.h / to.w;
    svg.classList.add('moving');
    const step = (now) => { const t = Math.max(0, Math.min(1, (now - t0) / T)), e = ease(t), w = Math.exp(lw0 + (lw1 - lw0) * e), h = t < 1 ? w * (from.h / from.w + (ar - from.h / from.w) * e) : to.h;
      const cx = c0[0] + (c1[0] - c0[0]) * e, cy = c0[1] + (c1[1] - c0[1]) * e;
      apply(t < 1 ? { x: cx - w / 2, y: cy - h / 2, w, h } : to);
      if (t < 1) anim = requestAnimationFrame(step); else { anim = 0; svg.classList.remove('moving'); settle(); if (done) done(); } };
    anim = requestAnimationFrame(step);
  }
  function setView(v, { animate = true } = {}) {
    if (typeof v === 'string') v = (REGION.pieces.find((p) => p.id === v) || {}).view || BOUNDS;
    want = v.slice(); wantPad = 0.03; home = want.slice(); moved = false; if (homeBtn) homeBtn.disabled = true;
    const to = fit(want); declutter(to); animateTo(to, animate);
  }
  // after any move: the words, a sharper relief for a close view
  function settle() { if (!measured) measure(); declutter(vb); apply(vb); wantTile(); }

  // ---- the reader moves the chart
  let settleT = 0, lastDecl = 0;
  function readerMove(v, { animate = false } = {}) {
    if (!ZOOM) return;
    moved = true; if (homeBtn) homeBtn.disabled = false; closeKey();
    if (animate) { animateTo(v, true, () => readerDone()); return; }
    cancelAnimationFrame(anim); anim = 0; apply(v);
    const now = performance.now(); if (now - lastDecl > 160) { lastDecl = now; declutter(vb); apply(vb); }
    clearTimeout(settleT); settleT = setTimeout(readerDone, 160);
  }
  function readerDone() { clearTimeout(settleT); want = bounds(); wantPad = 0; svg.classList.remove('moving'); settle(); emit('view', { bounds: bounds(), ppn, by: 'reader' }); }
  // zoom by k about a point on the screen (px from the chart's top left)
  function zoomAt(px, py, k, animate = false) {
    const [W, H] = size(), ux = vb.x + px / W * vb.w, uy = vb.y + py / H * vb.h, w = vb.w / k;
    const t = clampV(ux - (px / W - 0.5) * w, uy - (py / H - 0.5) * (w * H / W), w); readerMove(t, { animate });
  }
  function panBy(dx, dy) { const [W] = size(), k = vb.w / W; readerMove(clampV(vb.x + vb.w / 2 - dx * k, vb.y + vb.h / 2 - dy * k, vb.w)); }
  function resetView() { moved = false; if (homeBtn) homeBtn.disabled = true; want = home.slice(); wantPad = 0.03; animateTo(fit(want), true, () => emit('view', { bounds: bounds(), ppn, by: 'reset' })); }

  // ---- a sharper relief for a close view (made after the view settles, then kept while it still covers the view)
  let tileJob = 0, tileAt = null, tileUrl = null, tileMs = 0;
  function wantTile() {
    if (opts.film) return;                              // a video is recorded picture by picture: nothing may come in later
    const dpr = Math.min(2, window.devicePixelRatio || 1), need = ppn * dpr;
    if (need < LAND.pxPerNm * LAND.detail.over) { timg.style.display = 'none'; tileJob++; return; }
    const [x0, y0, x1, y1] = bounds(), mx = (x1 - x0) * 0.15, my = (y1 - y0) * 0.15;
    if (tileAt && tileAt.res >= need * 0.8 && tileAt.res <= need * 2.5 && tileAt.b[0] <= x0 && tileAt.b[1] <= y0 && tileAt.b[2] >= x1 && tileAt.b[3] >= y1) { timg.style.display = ''; return; }
    const b = [Math.max(bx0, x0 - mx), Math.max(by0, y0 - my), Math.min(bx1, x1 + mx), Math.min(by1, y1 + my)];
    const res = Math.min(need, LAND.detail.maxPx / (b[2] - b[0]), LAND.detail.maxPx / (b[3] - b[1]));
    if (tileAt && tileAt.building && tileAt.res === res && tileAt.b.join() === b.join()) return;
    const job = ++tileJob, t0 = performance.now(); tileAt = { b, res, building: true };
    reliefTile(b, res, () => job === tileJob && host.isConnected).then((cv) => {
      if (!cv || job !== tileJob) return; tileMs = Math.round(performance.now() - t0);
      cv.toBlob((blob) => { if (!blob || job !== tileJob) return; const url = URL.createObjectURL(blob);
        const done = () => { timg.setAttribute('x', b[0]); timg.setAttribute('y', -b[3]); timg.setAttribute('width', b[2] - b[0]); timg.setAttribute('height', b[3] - b[1]);
          const was = timg.style.display !== 'none'; timg.setAttribute('href', url);
          if (!was) { timg.style.opacity = 0; timg.style.display = ''; requestAnimationFrame(() => requestAnimationFrame(() => { timg.style.opacity = 1; })); }
          if (tileUrl) URL.revokeObjectURL(tileUrl); tileUrl = url; tileAt = { b, res, building: false }; };
        const im = new Image(); im.onload = done; im.onerror = done; im.src = url; }, 'image/jpeg', 0.92);
    });
  }

  // ---------------------------------------------------------------- labels: measure once, then keep the ones that fit
  let measured = false;
  function measureOne(s) {
    const m = s.g.__marks; if (m) { for (const old of s.g.querySelectorAll('.mk')) old.remove();
      for (const mk of m) { let r; try { r = mk.t.getExtentOfChar(mk.at); } catch { r = null; } if (!r) continue;
        if (mk.cc) el('circle', { class: 'mk', cx: r.x + r.width / 2, cy: r.y + r.height / 2 + 0.3, r: Math.max(r.width * 0.72, r.height * 0.4), fill: 'none', stroke: s.g.__c, 'stroke-width': 1 }, s.g);
        else star(s.g, r.x + r.width / 2, r.y + r.height / 2 + 0.5, 4.1, s.g.__c), s.g.lastChild.classList.add('mk'); } }
    const b = s.g.getBBox(); s.box = { x: b.x, y: b.y, w: b.width, h: b.height };
  }
  function measure() {
    if (!svg.isConnected || svg.getBoundingClientRect().width < 2) return false;
    for (const s of labels) measureOne(s);
    for (const m of marks) sizeMark(m);
    measured = true; return true;
  }
  function declutter(v = vb) {
    if (!measured && !measure()) return;
    const [W, H] = size(), k = W / v.w, ls = lscale(k), placed = [], asPlaced = [];
    for (const r of aptRects) { if (r.px) placed.push({ x: (r.x - v.x) * k - r.w * ls / 2, y: (-r.y - v.y) * k - (r.h / 2 + 4) * ls, w: r.w * ls, h: r.h * ls, apt: r.id }); else placed.push({ x: (r.x - r.w / 2 - v.x) * k, y: (-r.y - r.h / 2 - v.y) * k, w: r.w * k, h: r.h * k, apt: r.id }); }
    // the scale bar, north arrow and note in the corners
    const hr = host.getBoundingClientRect(); for (const n of over.children) { if (n === hintEl || n === keyBox) continue; const q = n.getBoundingClientRect(); if (q.width) { const r = { x: q.left - hr.left, y: q.top - hr.top, w: q.width, h: q.height }; placed.push(r); asPlaced.push(r); } }
    // the own ship: map words keep off it
    if (plane.g.style.display !== 'none') { const sx = (plane.x - v.x) * k, sy = (-plane.y - v.y) * k, r = 17 * ls; placed.push({ x: sx - r, y: sy - r, w: 2 * r, h: 2 * r }); }
    // the callouts' points: map words keep off them, and so do the plane's tag and the course labels
    const markDots = marks.map((m) => { const r = 10 * ls; return { x: (m.x - v.x) * k - r, y: (-m.y - v.y) * k - r, w: 2 * r, h: 2 * r }; }); placed.push(...markDots);
    const order = labels.slice().sort((a, b) => PRIO[b.kind] - PRIO[a.kind]);
    // the lesson's callouts go after the airspace words and before the rest, in the first corner that fits
    let marksDone = false;
    const placeMarks = () => { marksDone = true;
      for (const m of marks) { const sx = (m.x - v.x) * k, sy = (-m.y - v.y) * k, G = 9, opts = [[G, -G - m.h], [-G - m.w, -G - m.h], [G, G], [-G - m.w, G]];
        let best = null; for (const [ox, oy] of opts) { const r = { x: sx + ox * ls, y: sy + oy * ls, w: m.w * ls, h: m.h * ls };
          const inside = r.x >= 2 && r.y >= 2 && r.x + r.w <= W - 2 && r.y + r.h <= H - 2; if (inside && !over2(r, asPlaced) && !over2(r, placed)) { best = [ox, oy, r]; break; } if (!best && inside) best = [ox, oy, r, 1]; }
        if (!best) best = [opts[0][0], opts[0][1], { x: sx + opts[0][0] * ls, y: sy + opts[0][1] * ls, w: m.w * ls, h: m.h * ls }];
        const [ox, oy, r] = best; m.box.setAttribute('transform', `translate(${f(ox)},${f(oy)})`);
        const cx = ox < 0 ? ox + m.w : ox, cy = oy < 0 ? oy + m.h : oy; m.lead.setAttribute('d', `M${f(Math.sign(cx) * 3.2)},${f(Math.sign(cy) * 3.2)}L${f(cx)},${f(cy)}`);
        placed.push(r); asPlaced.push(r); } };
    const aptShown = new Set(), over2 = (r, list, skip) => list.some((p) => (!p.apt || p.apt !== skip) && r.x < p.x + p.w + 2 && r.x + r.w + 2 > p.x && r.y < p.y + p.h + 2 && r.y + r.h + 2 > p.y);
    for (const s of order) {
      if (!marksDone && !AIRLIKE.has(s.kind)) placeMarks();
      let ok = !s.hidden && k >= LOD[s.kind];
      const tag = s.apt && 'apt-' + s.apt;
      if (ok && s.kind === 'apt' && aptShown.has(tag)) ok = false;
      if (ok && s.box) {
        const rot = (s.rot || 0) * Math.PI / 180, cs = Math.cos(rot), sn = Math.sin(rot), ac = Math.abs(cs), as = Math.abs(sn), air = AIRLIKE.has(s.kind);
        const fits = (c) => { const [dx, dy] = c.fx ? c.fx(s.box) : [c.dx || 0, c.dy || 0], sx = (c.x - v.x) * k, sy = (-c.y - v.y) * k, bx = (s.box.x + dx + s.box.w / 2) * ls, by = (s.box.y + dy + s.box.h / 2) * ls;
          const cx = sx + bx * cs - by * sn, cy = sy + bx * sn + by * cs, w = (s.box.w * ac + s.box.h * as) * ls, h = (s.box.w * as + s.box.h * ac) * ls, r = { x: cx - w / 2, y: cy - h / 2, w, h };
          const inView = r.x + r.w > 0 && r.y + r.h > 0 && r.x < W && r.y < H;
          if (!inView) return { r, inView, dx, dy };
          // words of the map must sit wholly on the screen and clear of everything placed before them;
          // airspace altitudes only have to stay clear of each other
          if (air) return over2(r, asPlaced) || ((s.kind === 'own' || s.kind === 'route') && over2(r, markDots)) ? null : { r, inView, dx, dy };
          if (r.x < 2 || r.y < 2 || r.x + r.w > W - 2 || r.y + r.h > H - 2) return null;
          return over2(r, placed, s.apt) || over2(r, asPlaced) ? null : { r, inView, dx, dy }; };
        let got = null, pick = null; for (const c of s.cands || [s]) { got = fits(c); if (got) { pick = c; break; } }
        if (!got) ok = false;
        else { if (got.inView) (air ? asPlaced : placed).push(got.r); s.cur = s.cands ? { x: pick.x, y: pick.y, dx: got.dx, dy: got.dy } : null; }
      }
      if (ok && s.kind === 'block') aptShown.add(tag);
      s.g.classList.toggle('off', !ok);
      if (NAV && s.g.getAttribute('role') === 'button') s.g.setAttribute('tabindex', ok ? '0' : '-1');
    }
    if (!marksDone) placeMarks();
  }

  // ---------------------------------------------------------------- highlight and hover
  const GROUPS = (id) => { if (!id) return []; const ids = [].concat(id), out = []; for (const [k, e] of els) if (ids.includes(k) || ids.includes(e.a.group)) out.push(e); return out; };   // id: one, or a list (videos)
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
  let noPickUntil = 0;                                 // a click that ends a drag is not a pick
  const featAt = (t) => (NAV && t.closest?.('[data-feat]')?.getAttribute('data-feat')) || null;
  let lastFHover;
  const fhov = (id) => { if (!NAV || id === lastFHover) return; lastFHover = id; emit('fhover', id); };
  svg.addEventListener('click', (e) => { if (performance.now() < noPickUntil) return; const fid = featAt(e.target); if (fid) { emit('feature', fid); return; } emit('pick', idAt(e.target)); });
  svg.addEventListener('pointerover', (e) => { if (e.pointerType !== 'touch' && !drag?.on) { hov(idAt(e.target)); fhov(featAt(e.target)); } });
  svg.addEventListener('pointerleave', () => { if (!drag?.on) { hov(null); fhov(null); } });
  svg.addEventListener('focusin', (e) => { hov(idAt(e.target)); fhov(featAt(e.target)); });
  svg.addEventListener('focusout', () => { hov(null); fhov(null); });
  svg.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && featAt(e.target)) { e.preventDefault(); emit('feature', featAt(e.target)); return; }
    if ((e.key === 'Enter' || e.key === ' ') && idAt(e.target)) { e.preventDefault(); emit('pick', idAt(e.target)); return; }
    if (!ZOOM || e.altKey || e.ctrlKey || e.metaKey) return;
    const [W, H] = size(), step = { ArrowLeft: [W / 5, 0], ArrowRight: [-W / 5, 0], ArrowUp: [0, H / 5], ArrowDown: [0, -H / 5] }[e.key];
    if (step) { e.preventDefault(); panBy(step[0], step[1]); }
    else if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomAt(W / 2, H / 2, 1.6, true); }
    else if (e.key === '-' || e.key === '_') { e.preventDefault(); zoomAt(W / 2, H / 2, 1 / 1.6, true); }
    else if (e.key === '0') { e.preventDefault(); resetView(); }
  });
  // mouse and pen: wheel to zoom about the pointer, drag to pan, double-click to zoom in (shift: out)
  let drag = null, lastTouch = 0;
  const local = (e) => { const r = svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  if (ZOOM) {
    svg.addEventListener('wheel', (e) => {
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1), k = Math.exp(-Math.max(-120, Math.min(120, dy)) * (e.ctrlKey ? 0.012 : 0.0024));
      const [W, H] = size(), far = Math.max(bx1 - bx0, (by1 - by0) * W / H) * 1.06;
      if ((k < 1 && vb.w >= far * 0.999) || (k > 1 && vb.w <= MIN_W * 1.001)) return;   // at a limit: let the page scroll
      e.preventDefault(); const [px, py] = local(e); zoomAt(px, py, k);
    }, { passive: false });
    svg.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' || e.button !== 0) return;
      const [x, y] = local(e); drag = { id: e.pointerId, x, y, lx: x, ly: y, on: false };
    });
    svg.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return; const [x, y] = local(e);
      if (!drag.on && Math.hypot(x - drag.x, y - drag.y) > 4) { drag.on = true; try { svg.setPointerCapture(e.pointerId); } catch { /* gone */ } svg.style.cursor = 'grabbing'; svg.classList.add('moving'); hov(null); }
      if (drag.on) { panBy(x - drag.lx, y - drag.ly); drag.lx = x; drag.ly = y; }
    });
    const endDrag = (e) => { if (!drag || e.pointerId !== drag.id) return; if (drag.on) { noPickUntil = performance.now() + 350; svg.style.cursor = ''; readerDone(); } drag = null; };
    svg.addEventListener('pointerup', endDrag); svg.addEventListener('pointercancel', endDrag);
    svg.addEventListener('dblclick', (e) => { if (performance.now() - lastTouch < 900) return; e.preventDefault(); const [px, py] = local(e); zoomAt(px, py, e.shiftKey ? 0.5 : 2, true); });
    // touch: one finger scrolls the page (the hint says so), two fingers pan and zoom, a double tap zooms in
    let pinch = null, tap = null, hintT = 0, oneMoved = false;
    const two = (t) => { const r = svg.getBoundingClientRect(), a = t[0], b = t[1]; return { c: [(a.clientX + b.clientX) / 2 - r.left, (a.clientY + b.clientY) / 2 - r.top], d: Math.max(10, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)) }; };
    const showHint = () => { if (!hintEl) return; hintEl.classList.add('on'); clearTimeout(hintT); hintT = setTimeout(() => hintEl.classList.remove('on'), 1500); };
    svg.addEventListener('touchstart', (e) => {
      lastTouch = performance.now();
      if (e.touches.length >= 2) { e.preventDefault(); const q = two(e.touches); pinch = { ...q, v: { ...vb } }; tap = null; svg.classList.add('moving'); if (hintEl) hintEl.classList.remove('on'); return; }
      oneMoved = false; const t = e.touches[0], r = svg.getBoundingClientRect(); tap = { x: t.clientX - r.left, y: t.clientY - r.top, t: performance.now(), prev: tap };
    }, { passive: false });
    svg.addEventListener('touchmove', (e) => {
      lastTouch = performance.now();
      if (pinch && e.touches.length >= 2) {
        e.preventDefault(); const q = two(e.touches), [W, H] = size(), v0 = pinch.v, w = v0.w * pinch.d / q.d;
        const ux = v0.x + pinch.c[0] / W * v0.w, uy = v0.y + pinch.c[1] / H * v0.h;       // the point first under the fingers stays under them
        readerMove(clampV(ux - (q.c[0] / W - 0.5) * w, uy - (q.c[1] / H - 0.5) * (w * H / W), w)); return;
      }
      if (e.touches.length === 1 && tap && !oneMoved) { const t = e.touches[0], r = svg.getBoundingClientRect(); if (Math.hypot(t.clientX - r.left - tap.x, t.clientY - r.top - tap.y) > 12) { oneMoved = true; tap = null; showHint(); } }
    }, { passive: false });
    svg.addEventListener('touchend', (e) => {
      lastTouch = performance.now();
      if (pinch) { if (e.touches.length < 2) { pinch = null; noPickUntil = performance.now() + 350; readerDone(); } return; }
      if (tap && !oneMoved && e.touches.length === 0 && performance.now() - tap.t < 350) {
        const p0 = tap.prev; if (p0 && tap.t - p0.t < 380 && Math.hypot(tap.x - p0.x, tap.y - p0.y) < 30) { zoomAt(tap.x, tap.y, 2, true); tap = null; }
      }
    });
    svg.addEventListener('touchcancel', () => { if (pinch) { pinch = null; readerDone(); } tap = null; });
    over.querySelector('[data-z=in]').addEventListener('click', () => { const [W, H] = size(); zoomAt(W / 2, H / 2, 1.8, true); });
    over.querySelector('[data-z=out]').addEventListener('click', () => { const [W, H] = size(); zoomAt(W / 2, H / 2, 1 / 1.8, true); });
    homeBtn.addEventListener('click', resetView);
  }

  // ---------------------------------------------------------------- the key: what the symbols on this chart mean
  const sw = (inner) => `<svg width="54" height="28" viewBox="0 0 54 28" aria-hidden="true">${inner}</svg>`;
  function keyHtml() {
    const b = BLUE, m = MAG, txt = (x, y, t, c, s = 9, w = 700) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" fill="${c}" text-anchor="middle" font-family='${FONT}'>${t}</text>`;
    const apt = (c, inner) => `<circle cx="27" cy="15" r="7.4" fill="${PAPER}"/><circle cx="27" cy="15" r="6.4" fill="${c}"/>${inner || '<path d="M22.6 15h8.8" stroke="#fff" stroke-width="1.7"/>'}`;
    const vig = Array.from({ length: 10 }, (_, i) => `<path d="M2 ${6 + i * 0.95}H52" stroke="${m}" stroke-opacity="${(0.42 - i * 0.04).toFixed(2)}" stroke-width="1.2"/>`).join('');
    const hatch = (c) => `<path d="M2 8H52" stroke="${c}" stroke-width="1.3"/><path d="M2 11.5H52" stroke="${c}" stroke-width="7" stroke-dasharray="1.3 2.4"/>`;
    const row = (s, t) => `<div class="row">${sw(s)}<div>${t}</div></div>`;
    return `<h2>CHART KEY<small>This fictional chart follows FAA sectional symbols.</small><button type="button" class="x" aria-label="Close the key">×</button></h2>
<h3>Airspace</h3>
${row(`<path d="M2 14H52" stroke="${b}" stroke-opacity=".4" stroke-width="7.5"/><path d="M2 14H52" stroke="${b}" stroke-width="1"/>`, '<b>Class B</b>: wide blue band. The numbers are top over bottom in hundreds of feet MSL: 100 over 30 means 3,000 to 10,000 ft.')}
${row(`<path d="M2 14H52" stroke="${m}" stroke-opacity=".4" stroke-width="7.5"/><path d="M2 14H52" stroke="${m}" stroke-width="1"/>`, '<b>Class C</b>: wide magenta band, numbers read the same way. SFC means from the surface.')}
${row(`<path d="M2 14H52" stroke="${m}" stroke-width="1.1"/>`, '<b>Mode C veil</b>: 30 NM round the Class B airport. Inside it, up to 10,000 ft MSL, you need an altitude-reporting transponder and ADS-B Out (a few exceptions apply).')}
${row(`<path d="M2 20H52" stroke="${b}" stroke-width="2" stroke-dasharray="7 4"/><rect x="17" y="2" width="20" height="13" fill="none" stroke="${b}" stroke-width="1.2" stroke-dasharray="3 2"/>${txt(27, 12, '40', b, 9)}`, '<b>Class D</b>: blue dashed line. The boxed number is its top in hundreds of feet MSL (40 = 4,000 ft). A minus sign (−40) means up to but not including.')}
${row(`<path d="M2 14H52" stroke="${m}" stroke-width="2" stroke-dasharray="7 4"/>`, '<b>Class E from the surface</b>: magenta dashed line.')}
${row(vig + `<path d="M2 6H52" stroke="${m}" stroke-opacity=".55" stroke-width=".9"/>`, '<b>Class E from 700 ft above the ground</b> on the shaded side of the magenta band. Elsewhere on this chart Class E starts at 1,200 ft above the ground.')}
${row(hatch(b), '<b>Blue hatched border</b>: prohibited (P), restricted (R) and warning (W) areas.')}
${row(hatch(m), '<b>Magenta hatched border</b>: military operations areas (MOA) and alert areas (A).')}
${row(`<path d="M2 14H52" stroke="${SYM.TFR.color}" stroke-width="2.2" stroke-dasharray="9 4"/>`, '<b>TFR</b> (shown only when a lesson turns it on). Real charts do not print ordinary TFRs: you find them in NOTAMs.')}
<h3>Airports</h3>
${row(apt(b), '<b>Blue</b>: airport with a control tower. <b>Magenta</b>: no tower. The white bar shows the runway direction (hard runway 1,500 to 8,069 ft).')}
${row(apt(m, `<path d="M22.6 15h8.8" stroke="#fff" stroke-width="1.7"/>${[0, 90, 180, 270].map((t) => { const a = t * Math.PI / 180; return `<path d="M${(27 + Math.sin(a) * 6).toFixed(1)} ${(15 - Math.cos(a) * 6).toFixed(1)}L${(27 + Math.sin(a) * 9.6).toFixed(1)} ${(15 - Math.cos(a) * 9.6).toFixed(1)}" stroke="${m}" stroke-width="2.2"/>`; }).join('')}`), '<b>Ticks</b> round the circle: fuel available, Monday to Friday 10 AM to 4 PM local.')}
${row(`<path d="M27 2l1.2 3.4h3.6l-2.9 2.1 1.1 3.4-3-2.1-3 2.1 1.1-3.4-2.9-2.1h3.6z" fill="${b}"/><circle cx="27" cy="19" r="6.4" fill="${b}"/><path d="M22.6 19h8.8" stroke="#fff" stroke-width="1.7"/>`, '<b>Star</b> on top: rotating beacon, dusk to dawn.')}
${row(`<rect x="12" y="11" width="30" height="5" fill="#fff" stroke="${b}" stroke-width="1.3"/><rect x="24" y="4" width="5" height="20" fill="#fff" stroke="${b}" stroke-width="1.3" transform="rotate(35 26.5 14)"/>`, '<b>Runway outlines</b>: runways longer than 8,069 ft (and some groups of runways), drawn to shape.')}
${row(`<circle cx="27" cy="14" r="5.8" fill="#fff" stroke="${m}" stroke-width="1.7"/>`, '<b>Open circle</b>: soft runway, or a hard one under 1,500 ft.')}
<div class="row"><div></div><div><b>Words by the airport</b>, top to bottom: name (ID); CT - 118.3 is the tower frequency, ★ means part-time, Ⓒ marks the CTAF; ATIS or AWOS frequency; then elevation, lighting (*L: limits, see the Chart Supplement), longest runway in hundreds of feet, UNICOM. RP 33: right-hand traffic for runway 33.</div></div>
<h3>Land and obstacles</h3>
${row(`<path d="M23 21L27 8L31 21" fill="none" stroke="${OBST}" stroke-width="1.4"/><circle cx="27" cy="21" r="1.4" fill="${OBST}"/>`, '<b>Obstacle</b>: top in feet MSL, with its height above the ground in parentheses below.')}
${row(`<circle cx="18" cy="14" r="2.2" fill="${INK}"/>${txt(36, 17, '5800', INK, 9)}`, '<b>Spot elevation</b> in feet MSL. <b>)(</b> marks a mountain pass, with its height.')}
${opts.grid === 'nm' ? '' : row(`<path d="M2 14H52M27 2V26" stroke="#3d5b72" stroke-opacity=".7" stroke-width="1"/>${[6, 10, 14, 18, 22, 32, 36, 40, 44, 48].map((x) => `<path d="M${x} 11.5V16.5" stroke="#3d5b72" stroke-width="1"/>`).join('')}`, '<b>Latitude and longitude</b> lines every 30 minutes, with a tick every minute and a longer tick every 10. The values on this chart are fictional.')}
${ISO ? row(`<path d="M2 14H52" stroke="${m}" stroke-width="1.5" stroke-dasharray="10 6"/>${txt(27, 9, VARIATION.deg + '°' + VARIATION.dir, m, 9)}`, `<b>Isogonic line</b>: every point on it has the same magnetic variation, here ${VARIATION.deg}° ${VARIATION.dir === 'W' ? 'West' : 'East'}.`) : ''}
${NAV ? row(`<rect x="13" y="11" width="5.2" height="5.2" fill="${INK}"/>${txt(36, 17, 'Elev', INK, 8.5, 400)}`, '<b>Landmark</b>: a small black square with its name, for things easy to see from the air.') : ''}
${NAV ? row(`<circle cx="16" cy="14" r="2.7" fill="${INK}"/>${txt(36, 17, 'Tank', INK, 8.5, 400)}`, '<b>Tank</b> (water, oil or gas): a small black circle with the word for it.') : ''}
${NAV && opts.mef ? row(`<text x="27" y="21" text-anchor="middle" font-family='${FONT}' font-weight="700" fill="${MEFC}"><tspan font-size="19">6</tspan><tspan font-size="13">1</tspan></text>`, '<b>Maximum elevation figure</b> for the quadrant between the ticked lines (30 minutes each way): 61 means 6,100 ft MSL.') : ''}
${row(`<rect x="4" y="5" width="18" height="16" rx="7" fill="${LAND.town}" stroke="${LAND.townEdge}" stroke-width=".8"/><path d="M26 19C34 9 42 21 52 9" fill="none" stroke="${LAND.river}" stroke-width="1.6"/><path d="M26 25H52" stroke="${LAND.road}" stroke-width="1.3"/>`, 'Yellow: towns. Blue: lakes and rivers. Black: roads. Colours from green to brown: higher ground, with a contour line every 500 ft.')}
<h3>Drawn for the lesson</h3>
${row(`<g transform="translate(27 14) scale(.82)"><circle r="16" fill="#fff" fill-opacity=".42" stroke="${INK}" stroke-opacity=".55"/><path d="M0,-11 C1.5,-11 1.8,-8 1.8,-5 L1.8,-2 L11,1.5 L11,4 L1.8,2.6 L1.4,7.5 L4.6,9.6 L4.6,11.4 L0,10.3 L-4.6,11.4 L-4.6,9.6 L-1.4,7.5 L-1.8,2.6 L-11,4 L-11,1.5 L-1.8,-2 L-1.8,-5 C-1.8,-8 -1.5,-11 0,-11Z" fill="${INK}"/></g>`, '<b>Your airplane</b>, with its altitude when the lesson gives one.')}
${row(`<path d="M3 14H51" stroke="#fff" stroke-width="6.5" stroke-linecap="round"/><path d="M3 14H51" stroke="${ROUTE}" stroke-width="3.2" stroke-linecap="round"/><path d="M33 14l-8 -5.5v11z" fill="${ROUTE}" stroke="#fff" stroke-width="1.2"/>`, `<b>Course line</b> with its direction, and the magnetic course when shown (MC). Magnetic variation here is ${VARIATION.deg}° ${VARIATION.dir === 'W' ? 'West: add' : 'East: subtract'} ${VARIATION.deg}° to a true course to get the magnetic one.`)}
<p style="margin:10px 12px 0;color:#5c6a74;font-size:10.5px">Fictional, for training only. Not for navigation.</p>`;
  }
  let keyOpen = false;
  function showKey(on = !keyOpen) {
    keyOpen = !!on; if (keyOpen && !keyBox.firstChild) { keyBox.innerHTML = keyHtml(); keyBox.querySelector('.x').addEventListener('click', () => showKey(false)); }
    keyBox.hidden = !keyOpen; keyBtn.setAttribute('aria-expanded', keyOpen);
    if (keyOpen) keyBox.querySelector('.x').focus({ preventScroll: true }); else if (keyBox.contains(document.activeElement)) keyBtn.focus({ preventScroll: true });
  }
  function closeKey() { if (keyOpen) showKey(false); }
  keyBtn.addEventListener('click', () => showKey());
  keyBox.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); showKey(false); } });
  keyBox.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });

  // ---------------------------------------------------------------- Section 9: show one feature (a glow along a river or
  // road, a ring round a town, a pulsing ring round a point)
  let fhlSyms = [], fhlId = null;
  function highlightFeature(id) {
    for (const q of fhlSyms) { const i = scaled.indexOf(q); if (i >= 0) scaled.splice(i, 1); }
    fhlSyms = []; LF.textContent = ''; fhlId = null;
    for (const n of svg.querySelectorAll('.fsel')) n.classList.remove('fsel');
    const q = id && FEATS && FEATS.get(id); if (!q) return false;
    fhlId = id;
    if (q.pts) el('path', { class: 'fhl-line nss', d: pathD(chaikin(q.pts, false), false) }, LF);
    else if (q.r) el('circle', { class: 'fhl-ring nss', cx: q.x, cy: -q.y, r: q.r + 0.7 }, LF);
    else { const s = sym(LF, q.x, q.y, 0, 'sym fhl'); el('circle', { class: 'fhl-ring fhl-dot', r: 15, style: 'stroke-width:2.4px' }, s.g); fhlSyms.push(s); }
    for (const n of svg.querySelectorAll(`[data-feat="${CSS.escape(id)}"]`)) n.classList.add('fsel');
    apply(vb); return true;
  }

  // ---------------------------------------------------------------- TFR, own ship
  function setTfr(on) {
    if (!tfrA) return; const e = els.get(tfrA.id); e.drawn = !!on; e.g.style.display = on ? '' : 'none'; e.hit.style.display = on ? '' : 'none'; e.hit.setAttribute('tabindex', on ? 0 : -1);
    tfrTag.hidden = !on; tfrTag.g.classList.toggle('gone', !on); declutter(); if (hlId) highlight(hlId); }
  // the own ship: { x, y, hdg, alt (feet MSL), label (words instead of the altitude) } or null
  function setPlane(p) {
    if (!p) { plane.g.style.display = 'none'; ptag.hidden = true; ptag.g.classList.add('gone'); declutter(); return; }
    plane.x = p.x; plane.y = p.y; plane.rot = p.hdg || 0; plane.g.style.display = '';
    const txt = p.label != null ? String(p.label) : Number.isFinite(p.alt) ? `${Math.round(p.alt).toLocaleString('en-US')} ft MSL` : '';
    const ew = Math.abs(Math.sin((p.hdg || 0) * Math.PI / 180)) > 0.6;   // flying mostly east or west: the tag goes below or above
    ptag.cands = ew ? [PT.b, PT.t, PT.r, PT.l] : [PT.r, PT.l, PT.b, PT.t];
    ptag.x = p.x; ptag.y = p.y; for (const c of ptag.cands) { c.x = p.x; c.y = p.y; }
    if (txt) { const t = ptag.g.__t; t.textContent = txt; let w = 0; try { w = t.getComputedTextLength(); } catch { /* not drawn */ } if (!w) w = txt.length * 6.6;
      const rc = ptag.g.querySelector('.pill-own'); rc.setAttribute('width', f(w + 16)); t.setAttribute('x', f(8 + w / 2)); measureOne(ptag); ptag.hidden = false; ptag.g.classList.remove('gone'); }
    else { ptag.hidden = true; ptag.g.classList.add('gone'); }
    declutter(); apply(vb);
  }

  // ---------------------------------------------------------------- the lesson's course line and callouts
  const brg = (a, b) => ((Math.atan2(b[0] - a[0], b[1] - a[1]) * 180 / Math.PI) + 360) % 360;
  const deg3 = (d) => String(Math.round(d) % 360 || 360).padStart(3, '0') + '°';
  let routeSyms = [], routeLabels = [];
  const unscale = (list) => { for (const q of list) { const i = scaled.indexOf(q); if (i >= 0) scaled.splice(i, 1); const j = labels.indexOf(q); if (j >= 0) labels.splice(j, 1); q.g.remove(); } };
  // pts: [[x, y], ...] NM. label: true (each leg's magnetic course: the true course at the middle meridian plus the
  // region's variation, 10° W), a string (on the longest
  // leg), or an array with one string (or null) per leg
  function setRoute(pts, { label = null } = {}) {
    unscale(routeSyms); unscale(routeLabels); routeSyms = []; routeLabels = []; LR.textContent = '';
    if (!pts || pts.length < 2) { declutter(); apply(vb); return; }
    const d = pathD(pts, false); el('path', { class: 'rt-case nss', d }, LR); el('path', { class: 'rt-line nss', d }, LR);
    const legs = []; for (let i = 1; i < pts.length; i++) legs.push({ a: pts[i - 1], b: pts[i], len: Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]), brg: brg(pts[i - 1], pts[i]) });
    const longest = legs.reduce((m, l, i) => (l.len > legs[m].len ? i : m), 0);
    legs.forEach((l, i) => {
      if (l.len < 0.2) return;
      const at = (t) => [l.a[0] + (l.b[0] - l.a[0]) * t, l.a[1] + (l.b[1] - l.a[1]) * t];
      const s = sym(LR, ...at(0.5), l.brg, 'sym rt-arrow'); routeSyms.push(s);
      el('path', { d: 'M0,-7.5L6,4.5L0,1.6L-6,4.5Z', fill: ROUTE, stroke: '#fff', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, s.g);
      const txt = label === true ? 'MC ' + deg3(trueToMag(trueCourse(l.a, l.b))) : Array.isArray(label) ? label[i] : (typeof label === 'string' && i === longest ? label : null);
      if (!txt) return;
      const rot = ((l.brg - 90 + 540) % 360) - 180, up = rot > 90 ? rot - 180 : rot < -90 ? rot + 180 : rot;   // along the line, never upside down
      const lb = label_('route', ...at(0.5), (g) => { const t = T(g, 0, 0, txt, { size: 11, weight: 700, fill: ROUTE, ls: '.3px' }); t.setAttribute('dominant-baseline', 'central'); }, { rot: up });
      // beside the line, either side, a little either way along it
      lb.cands = [[0.5, -1], [0.5, 1], [0.32, -1], [0.68, -1], [0.32, 1], [0.68, 1]].map(([t, side]) => { const [x, y] = at(t); return { x, y, fx: (b) => [0, side * (b.h / 2 + 7)] }; });
      measureOne(lb); routeLabels.push(lb);
    });
    declutter(); apply(vb);
  }
  // Study part 7: a Federal airway, { airway: [[x, y], [x, y]], half, name } or null: its middle line and 4 NM on each side
  const LB = el('g', { class: 'airway' }); svg.insertBefore(LB, LR); let airSyms = [];
  function setAirway(q) {
    unscale(airSyms); airSyms = []; LB.textContent = ''; if (!q) return;
    const [[ax, ay], [bx, by]] = q.airway, half = q.half || 4, len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len, at = (s, o) => [ax + ux * s - uy * o, ay + uy * s + ux * o];
    el('path', { d: pathD([at(0, -half), at(len, -half), at(len, half), at(0, half)], true), fill: '#2C7BD0', 'fill-opacity': 0.16 }, LB);
    for (const s of [half, -half]) el('path', { class: 'nss', d: pathD([at(0, s), at(len, s)], false), fill: 'none', stroke: '#0B57A4', 'stroke-width': 1.2, 'stroke-dasharray': '6 4' }, LB);
    el('path', { class: 'nss', d: pathD([at(0, 0), at(len, 0)], false), fill: 'none', stroke: '#0B57A4', 'stroke-width': 3 }, LB);
    const rot = brg([ax, ay], [bx, by]) - 90, s = sym(LB, ...at(len * (q.at ?? 0.5), 0), rot > 90 ? rot - 180 : rot < -90 ? rot + 180 : rot); airSyms.push(s);
    el('rect', { x: -22, y: -9, width: 44, height: 18, rx: 4, fill: '#fff', stroke: '#0B57A4', 'stroke-width': 1.4 }, s.g); const t = T(s.g, 0, 0, q.name || 'Airway', { size: 11, weight: 700, fill: '#0B57A4', ls: '.3px' }); t.setAttribute('dominant-baseline', 'central'); t.setAttribute('text-anchor', 'middle');
    apply(vb);
  }
  // callouts: { x, y, text, tone: 'ink' | 'warn' | 'good' } or a list of them, or null. text may have several lines.
  const TONE = { ink: '#13212e', warn: '#B3261E', good: '#1F7A4D' };
  let marks = [];
  function sizeMark(m) {
    let w = 0, h = 0; try { const b = m.txt.getBBox(); w = b.width; h = b.height; } catch { /* not drawn */ }
    if (!w) { w = Math.max(...m.lines.map((q) => q.length)) * 6.6; h = m.lines.length * 13.5; }
    m.w = w + 16; m.h = h + 9; m.rect.setAttribute('width', f(m.w)); m.rect.setAttribute('height', f(m.h));
  }
  function setMark(list) {
    unscale(marks.map((m) => m.s)); marks = [];
    for (const q of [].concat(list || [])) {
      if (!q || !Number.isFinite(q.x) || !Number.isFinite(q.y)) continue;
      const c = TONE[q.tone] || TONE.ink, s = sym(LM, q.x, q.y, 0, 'sym mark'), lines = String(q.text ?? '').split('\n');
      el('circle', { r: 9, fill: c, 'fill-opacity': 0.14, stroke: c, 'stroke-opacity': 0.5, 'stroke-width': 1.2 }, s.g);
      el('circle', { r: 3.6, fill: c, stroke: '#fff', 'stroke-width': 1.6 }, s.g);
      const lead = el('path', { d: 'M0,0', stroke: c, 'stroke-width': 1.5, fill: 'none' }, s.g), box = el('g', {}, s.g);
      const rect = el('rect', { x: 0, y: 0, width: 10, height: 10, rx: 5, fill: c, stroke: '#fff', 'stroke-width': 1.3 }, box);
      const txt = el('g', {}, box); lines.forEach((ln, i) => { const t = el('text', { x: 8, y: 16 + i * 13.5, 'font-size': i ? 10.5 : 11, 'font-weight': i ? 400 : 700, fill: '#fff' }, txt); t.textContent = ln; });
      const m = { s, x: q.x, y: q.y, lines, box, rect, lead, txt, w: 10, h: 10 }; sizeMark(m); marks.push(m);
    }
    declutter(); apply(vb);
  }

  // ---------------------------------------------------------------- for the 3D land: the chart without its words
  // Section 9 (additive): grat keeps the lines of latitude and longitude on the land
  async function toTexture(width = 4096, { line = 1.6, grat = false } = {}) {
    const W = Math.round(width), H = Math.round(width * (by1 - by0) / (bx1 - bx0)), u = (bx1 - bx0) / W * line;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high'; ctx.drawImage(relief, 0, 0, W, H);
    const k = svg.cloneNode(true);
    for (const n of k.querySelectorAll(`.labels,.hits,.own,.route,.marks,.relief,.paper,${grat ? '' : '.grat,'}.neat,.tfr,.tools,.fhl,image`)) n.remove();
    for (const n of k.querySelectorAll('.hl,.hv')) n.classList.remove('hl', 'hv');
    k.classList.remove('pg', 'hl-on'); k.removeAttribute('style');
    k.setAttribute('viewBox', `${bx0} ${-by1} ${bx1 - bx0} ${by1 - by0}`); k.setAttribute('width', W); k.setAttribute('height', H);
    k.style.setProperty('--u', u + 'px'); k.style.background = 'none';
    if (grat) { const css = document.createElementNS('http://www.w3.org/2000/svg', 'style'); css.textContent = `.grat .tk,.grat .tk5,.grat .tkm,.grat .tkm10{display:none!important}.grat.ll{stroke:#1b3347!important;stroke-opacity:.85!important;stroke-width:calc(var(--u)*3.2)!important}`; k.appendChild(css); }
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
  let tileT = 0;
  const ro = new ResizeObserver(() => { cancelAnimationFrame(anim); anim = 0; small(); const v = fit(want, wantPad); if (!measured) measure(); declutter(v); apply(v); clearTimeout(tileT); tileT = setTimeout(wantTile, 250); });
  ro.observe(host);
  apply(fit(want)); measure(); declutter();
  if (document.fonts?.ready) document.fonts.ready.then(() => { measured = false; measure(); declutter(); });
  const buildMs = Math.round(performance.now() - t0);
  return {
    el: svg, setView, highlight, setHover, setTfr, setPlane, setRoute, setMark, setAirway, toTexture, showKey, resetView,
    // Section 9 (opts.nav): features, tools layer (NM units, north up: y is minus north), screen <-> chart
    highlightFeature, get featureId() { return fhlId; }, grat: GRAT, layer: () => LX, host,
    toNm: (clientX, clientY) => { const r = svg.getBoundingClientRect(), [W, H] = size(); return [vb.x + (clientX - r.left) / W * vb.w, -(vb.y + (clientY - r.top) / H * vb.h)]; },
    toPx: (x, y) => { const [W, H] = size(); return [(x - vb.x) / vb.w * W, (-y - vb.y) / vb.h * H]; },
    readerMove: (v) => readerMove(v), clampView: (cx, cy, w) => clampV(cx, cy, w),
    zoom: (k = 2) => { const [W, H] = size(); zoomAt(W / 2, H / 2, k, true); },
    on: (ev, cb) => { (listeners[ev] || (listeners[ev] = [])).push(cb); return () => { listeners[ev] = listeners[ev].filter((q) => q !== cb); }; },
    get ppn() { return ppn; }, get view() { return { ...vb }; }, get bounds() { return bounds(); }, get moved() { return moved; }, get tileMs() { return tileMs; }, buildMs, relief,
    dispose() { ro.disconnect(); cancelAnimationFrame(anim); clearTimeout(settleT); clearTimeout(tileT); tileJob++; if (tileUrl) URL.revokeObjectURL(tileUrl); svg.remove(); over.remove(); grainEl.remove(); },
  };
}
