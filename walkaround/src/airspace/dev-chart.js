// Development page for the Section 8 chart (not published): the chart in a box that can be resized, a button per
// piece view, the TFR switch and a readout of what was picked. ?w=&h= sets the box; ?piece= the first view.
import { REGION } from './geo.js';
import { createChart } from './chart.js';

const q = new URLSearchParams(location.search), box = document.getElementById('box'), bar = document.getElementById('bar'), out = document.getElementById('out');
if (q.get('w')) box.style.width = q.get('w') + 'px'; if (q.get('h')) box.style.height = q.get('h') + 'px';
const first = REGION.pieces.find((p) => p.id === q.get('piece')) || REGION.pieces[0];
const chart = createChart(box, { view: first.view });
window.__chart = chart; window.__region = REGION;
let tfr = false;
const press = (id) => bar.querySelectorAll('button[data-piece]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.piece === id)));
const go = (p, animate = true) => { chart.setView(p.view, { animate }); chart.highlight(null); if (p.focus) chart.highlight(p.focus[0].startsWith('e1200') ? null : (p.focus.length > 1 ? (REGION.airspace.find((a) => a.id === p.focus[0]) || {}).group : p.focus[0])); chart.setPlane(p.plane || null); if (p.id === 'tfr' && !tfr) toggle(); press(p.id); };
for (const p of REGION.pieces) { const b = document.createElement('button'); b.textContent = p.title; b.dataset.piece = p.id; b.onclick = () => go(p); bar.appendChild(b); }
const tb = document.createElement('button'); tb.textContent = 'TFR'; tb.setAttribute('aria-pressed', 'false'); const toggle = () => { tfr = !tfr; chart.setTfr(tfr); tb.setAttribute('aria-pressed', String(tfr)); }; tb.onclick = toggle; bar.appendChild(tb);
const xb = document.createElement('button'); xb.textContent = 'Texture'; xb.onclick = async () => { const t0 = performance.now(), cv = await chart.toTexture(+q.get('tex') || 2048); cv.id = 'tex'; const old = document.getElementById('tex'); if (old) old.remove(); document.body.appendChild(cv); out.textContent = `texture ${cv.width} x ${cv.height} in ${Math.round(performance.now() - t0)} ms`; window.__tex = cv; }; bar.appendChild(xb);
chart.on('pick', (id) => { out.textContent = 'picked: ' + (id || '(empty chart)'); chart.highlight(id); window.__picked = id; });
chart.on('hover', (id) => { chart.setHover(id); window.__hovered = id; });
press(first.id); if (first.plane) chart.setPlane(first.plane); if (q.get('hl')) chart.highlight(q.get('hl')); if (q.get('tfr')) toggle();
out.textContent = `built in ${chart.buildMs} ms`;
