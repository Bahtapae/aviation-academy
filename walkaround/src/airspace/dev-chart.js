// Development page for chart.js: every piece view, the TFR, highlight by click, a course line, a callout, the
// own ship with its altitude, the key, and a readout of the reader's moves. Not published.
import { createChart } from './chart.js';
import { REGION } from './geo.js';
const q = new URLSearchParams(location.search);
const box = document.getElementById('box'), bar = document.getElementById('bar');
if (q.get('w')) box.style.setProperty('--w', q.get('w') + 'px');
if (q.get('h')) box.style.setProperty('--h', q.get('h') + 'px');
const chart = createChart(box, { zoom: q.get('zoom') !== '0' });
const out = document.createElement('span'); out.id = 'out';
const btn = (t, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => fn(b); bar.appendChild(b); return b; };
for (const p of REGION.pieces) btn(p.title, (b) => { for (const x of bar.querySelectorAll('.pc')) x.setAttribute('aria-pressed', x === b); chart.setView(p.view); chart.setPlane(p.plane || null); }).classList.add('pc');
let tfr = false; btn('TFR', (b) => { tfr = !tfr; chart.setTfr(tfr); b.setAttribute('aria-pressed', tfr); });
// a sample question scene: from Aviationary Field east past Orchard toward Riverbend, the airplane on the way
const ROUTE = [[0.3, 0.6], [14, 1.4], [24.5, -3.2]];
let rt = false; btn('Route', (b) => { rt = !rt; chart.setRoute(rt ? ROUTE : null, { label: true }); b.setAttribute('aria-pressed', rt); });
let mk = false; btn('Callout', (b) => { mk = !mk; chart.setMark(mk ? [{ x: 14, y: 1.4, text: 'You are here\n4,500 ft MSL' }, { x: 21.2, y: -1.6, text: 'Class B ahead', tone: 'warn' }] : null); b.setAttribute('aria-pressed', mk); });
let pl = false; btn('Plane + alt', (b) => { pl = !pl; chart.setPlane(pl ? { x: 9.5, y: 1.1, hdg: 86, alt: 4500 } : null); b.setAttribute('aria-pressed', pl); });
btn('Key', () => chart.showKey());
bar.appendChild(out);
let picked = null, views = 0;
chart.on('pick', (id) => { picked = id; const has = chart.highlight(id); out.textContent = `pick ${id} (${has ? 'drawn' : 'no line'})`; });
chart.on('hover', (id) => { chart.setHover(id); out.textContent = `hover ${id} · pick ${picked}`; });
chart.on('view', (v) => { views++; out.textContent = `view ${v.by} #${views}: ${v.bounds.map((n) => n.toFixed(1)).join(', ')} · ${v.ppn.toFixed(1)} px/NM`; });
window.__chart = chart; window.__views = () => views; window.__picked = () => picked;
window.__ready = true;
