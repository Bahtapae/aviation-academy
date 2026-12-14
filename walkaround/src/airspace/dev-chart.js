// Development page for chart.js: every piece view, the TFR, highlight by click, and a readout. Not published.
import { createChart } from './chart.js';
import { REGION } from './geo.js';
const q = new URLSearchParams(location.search);
const box = document.getElementById('box'), bar = document.getElementById('bar');
if (q.get('w')) box.style.setProperty('--w', q.get('w') + 'px');
if (q.get('h')) box.style.setProperty('--h', q.get('h') + 'px');
const chart = createChart(box);
const out = document.createElement('span'); out.id = 'out';
const btn = (t, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => fn(b); bar.appendChild(b); return b; };
for (const p of REGION.pieces) btn(p.title, (b) => { for (const x of bar.querySelectorAll('.pc')) x.setAttribute('aria-pressed', x === b); chart.setView(p.view); chart.setPlane(p.plane || null); }).classList.add('pc');
let tfr = false; btn('TFR', (b) => { tfr = !tfr; chart.setTfr(tfr); b.setAttribute('aria-pressed', tfr); });
bar.appendChild(out);
let picked = null;
chart.on('pick', (id) => { picked = id; const has = chart.highlight(id); out.textContent = `pick ${id} (${has ? 'drawn' : 'no line'})`; });
chart.on('hover', (id) => { chart.setHover(id); out.textContent = `hover ${id} · pick ${picked}`; });
window.__chart = chart;
window.__ready = true;
