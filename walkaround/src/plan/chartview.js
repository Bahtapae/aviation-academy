// The sectional excerpt as a pan-and-zoom view (Steps 4, 5, 8). One SVG in the chart's own pixel coordinates (the
// FAA picture's 1942 x 2591), so every overlay (the course line, airspace, obstacles, the plotter) is drawn in the
// same numbers the scenario file stores. Drag or arrow keys pan, the wheel, a pinch or +/- zoom, 0 fits the route.
// The 1600 px picture shows first; the full-size one loads only when the view is zoomed in past it.
import { esc } from './ui.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function createChart(host, { sc, label = 'Sectional chart excerpt', onKeyHint } = {}) {
  const W = sc.chart.w, H = sc.chart.h;
  host.classList.add('cv');
  host.innerHTML = `<div class="cv-box" tabindex="0" role="application" aria-roledescription="chart" aria-label="${esc(label)}. Arrow keys pan, plus and minus zoom, 0 shows the whole route." aria-describedby="cv-help">
      <svg class="cv-svg" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
        <image class="cv-img" href="${esc(sc.chart.image)}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none"/>
        <g class="cv-grid"></g><g class="cv-over"></g><g class="cv-tools"></g>
      </svg>
    </div>
    <div class="cv-ui"><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">−</button><button type="button" data-z="fit" aria-label="Show the whole route">Fit</button></div>
    <span class="datelbl cv-date">${esc(sc.chart.dateLabel)}</span>
    <p class="sr" id="cv-help">The chart is FAA testing supplement Figure ${esc(String(sc.chart.fact || 'fig78').replace(/^fig/, ''))}. ${esc(onKeyHint || '')}</p>`;
  const box = host.querySelector('.cv-box'), svg = host.querySelector('.cv-svg'), img = host.querySelector('.cv-img');
  const over = host.querySelector('.cv-over'), tools = host.querySelector('.cv-tools'), grid = host.querySelector('.cv-grid');
  // the view: the chart point at the middle of the box, and screen pixels per chart pixel
  const v = { cx: W / 2, cy: H / 2, k: 0.3 };
  let full = false, raf = 0;
  const size = () => { const r = box.getBoundingClientRect(); return { w: Math.max(1, r.width), h: Math.max(1, r.height), r }; };
  function apply() {
    const { w, h } = size(), vw = w / v.k, vh = h / v.k;
    svg.setAttribute('viewBox', `${(v.cx - vw / 2).toFixed(1)} ${(v.cy - vh / 2).toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`);
    if (!full && v.k * (devicePixelRatio || 1) > 1600 / W * 1.05 && sc.chart.full) { full = true; const pre = new Image(); pre.onload = () => img.setAttribute('href', sc.chart.full); pre.src = sc.chart.full; }
    host.style.setProperty('--k', v.k);
    api.onview?.(v);
  }
  const schedule = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(apply); };
  const minK = () => { const { w, h } = size(); return Math.min(w / W, h / H) * 0.9; };
  function zoomAt(f, sx, sy) {
    const { w, h, r } = size(), k2 = clamp(v.k * f, minK(), 4);
    const px = sx == null ? w / 2 : sx - r.left, py = sy == null ? h / 2 : sy - r.top;
    const ax = v.cx + (px - w / 2) / v.k, ay = v.cy + (py - h / 2) / v.k;
    v.k = k2; v.cx = ax - (px - w / 2) / v.k; v.cy = ay - (py - h / 2) / v.k; keepIn(); schedule();
  }
  function keepIn() { v.cx = clamp(v.cx, 0, W); v.cy = clamp(v.cy, 0, H); }
  /** show a box of chart pixels [x0, y0, x1, y1] with a margin */
  function fit(b, pad = 0.08) {
    const { w, h } = size(), bw = (b[2] - b[0]) * (1 + pad * 2), bh = (b[3] - b[1]) * (1 + pad * 2);
    v.k = clamp(Math.min(w / bw, h / bh), minK(), 4); v.cx = (b[0] + b[2]) / 2; v.cy = (b[1] + b[3]) / 2; apply();
  }
  /** a screen point to chart pixels */
  function toChart(sx, sy) { const { w, h, r } = size(); return { x: v.cx + (sx - r.left - w / 2) / v.k, y: v.cy + (sy - r.top - h / 2) / v.k }; }

  // ---------------------------------------------------------------- pointers: pan, pinch, and whatever a tool takes
  const pts = new Map(); let pan = null, pinch = null;
  box.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    if (api.onpointerdown?.(e, toChart(e.clientX, e.clientY)) === true) return;   // a tool or the course line took it
    box.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 1) pan = { x: e.clientX, y: e.clientY, cx: v.cx, cy: v.cy, moved: false };
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), k: v.k }; pan = null; }
  });
  box.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) { api.onpointermove?.(e, toChart(e.clientX, e.clientY)); return; }
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); zoomAt((pinch.k * d) / pinch.d / v.k, (a.x + b.x) / 2, (a.y + b.y) / 2); return; }
    if (pan) { const dx = e.clientX - pan.x, dy = e.clientY - pan.y; if (Math.abs(dx) + Math.abs(dy) > 3) pan.moved = true; v.cx = pan.cx - dx / v.k; v.cy = pan.cy - dy / v.k; keepIn(); schedule(); }
  });
  const up = (e) => {
    if (!pts.has(e.pointerId)) { api.onpointerup?.(e, toChart(e.clientX, e.clientY)); return; }
    const p = pan; pts.delete(e.pointerId); if (pts.size < 2) pinch = null;
    if (p && !p.moved && e.type === 'pointerup') api.onclick?.(e, toChart(e.clientX, e.clientY));
    pan = null;
  };
  box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
  box.addEventListener('wheel', (e) => { e.preventDefault(); zoomAt(Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0015)), e.clientX, e.clientY); }, { passive: false });
  box.addEventListener('keydown', (e) => {
    if (e.target !== box) return;
    const step = 80 / v.k;
    const k = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (k) { v.cx += k[0]; v.cy += k[1]; keepIn(); schedule(); e.preventDefault(); return; }
    if (e.key === '+' || e.key === '=') { zoomAt(1.25); e.preventDefault(); }
    else if (e.key === '-' || e.key === '_') { zoomAt(0.8); e.preventDefault(); }
    else if (e.key === '0') { api.fitRoute(); e.preventDefault(); }
  });
  host.querySelector('.cv-ui').addEventListener('click', (e) => {
    const z = e.target.closest('[data-z]')?.dataset.z; if (!z) return;
    if (z === 'in') zoomAt(1.4); else if (z === 'out') zoomAt(1 / 1.4); else api.fitRoute();
  });
  const ro = new ResizeObserver(() => apply()); ro.observe(box);

  const ap = sc.airports, A = ap[sc.route.from].chart, B = ap[sc.route.to].chart;
  const api = {
    host, box, svg, over, tools, grid, v, W, H,
    fit, toChart, zoomAt, apply,
    fitRoute: () => fit([Math.min(A.x, B.x) - 120, Math.min(A.y, B.y) - 60, Math.max(A.x, B.x) + 120, Math.max(A.y, B.y) + 60]),
    /** px on screen per chart px (for line widths that should look the same at any zoom) */
    get k() { return v.k; },
    destroy: () => { ro.disconnect(); cancelAnimationFrame(raf); },
  };
  requestAnimationFrame(() => api.fitRoute());
  return api;
}
