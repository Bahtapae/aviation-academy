// Development page for the Section 8 3D scene (not published): every piece view, the toggles, the Study and Test
// features (clouds, visibility, course line, clearances, night), and a readout.
// ?min hides the controls (for pictures); ?view=b opens a piece; ?hi=b-shelf1 highlights.
import { createScene } from './scene3d.js';
import { REGION } from './geo.js';

const q = new URLSearchParams(location.search);
if (q.has('min')) document.body.classList.add('min');
const $ = (s) => document.querySelector(s);
const out = $('#out'); let lastPick = '–', lastHover = '–';
const show = () => { out.textContent = `pick: ${lastPick} · hover: ${lastHover}`; };
(async () => {
  let S;
  try { S = await createScene({ canvas: $('#c'), labels: $('#labels'), onProgress: (f, w) => { $('#load').textContent = `Building the region… ${Math.round(f * 100)}% (${w})`; } }); }
  catch (e) { $('#load').textContent = e.message === 'nogl' ? 'This browser cannot draw 3D (WebGL 2).' : 'Error: ' + e.message; window.__as3d = { error: String(e && e.stack || e) }; return; }
  $('#load').remove();
  const bar = $('#bar');
  const btn = (label, fn, pressed) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; if (pressed !== undefined) b.setAttribute('aria-pressed', String(pressed)); b.onclick = () => fn(b); bar.appendChild(b); return b; };
  const views = REGION.pieces.map((p) => btn(p.title, () => { S.setView(p.id); views.forEach((v) => v.setAttribute('aria-pressed', String(v === views[REGION.pieces.indexOf(p)]))); }, p.id === 'all'));
  bar.appendChild(Object.assign(document.createElement('span'), { className: 'sep' }));
  btn('Tower open', (b) => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); S.setTower(on); }, true);
  btn('TFR', (b) => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); S.setTfr(on); }, false);
  bar.appendChild(Object.assign(document.createElement('span'), { className: 'sep' }));
  const lay = { b: true, c: true, d: true, esfc: true, e: true, g: true, a: true, veil: true, sua: true };
  for (const k of Object.keys(lay)) btn(k.toUpperCase(), (b) => { lay[k] = !lay[k]; b.setAttribute('aria-pressed', String(lay[k])); S.setLayers({ [k]: lay[k] }); }, true);
  bar.appendChild(Object.assign(document.createElement('span'), { className: 'sep' }));
  btn('Drape test', (b) => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on));
    if (!on) return S.setGround(null); const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 1352; const g = cv.getContext('2d'); g.fillStyle = '#e9ecd9'; g.fillRect(0, 0, cv.width, cv.height);
    g.strokeStyle = '#2468B0'; g.lineWidth = 3; for (let x = 0; x < cv.width; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, cv.height); g.stroke(); } S.setGround(cv); }, false);
  // the Study and Test features
  bar.appendChild(Object.assign(document.createElement('span'), { className: 'sep' }));
  const toggle = (label, on, off) => btn(label, (b) => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(v)); v ? on() : off(); }, false);
  const CLOUDS = [{ x: 4, y: 3, r: 6, base: 4500, top: 6500, label: 'Broken layer', marks: true }, { x: -6, y: -5, r: 1.4, base: 5000, top: 11000, label: 'Buildup' }, { x: 9, y: -6, r: 1.1, base: 4800, top: 8500 }];
  window.__as3dDemo = { CLOUDS, ROUTE: [[-27, 2.8], [-15.5, 1.6], [0, 0], [22.5, -2]], CLOSE: { target: [2, 1.5, 3300], az: 205, el: 12, dist: 11 } };
  toggle('Clouds', () => S.setClouds(CLOUDS), () => S.setClouds(null));
  toggle('Vis 3 SM', () => S.setVis(3), () => S.setVis(null));
  toggle('Route', () => S.setRoute(__as3dDemo.ROUTE), () => S.setRoute(null));
  toggle('Clearance', () => S.setClearance({ below: 500, above: 1000, side: 2000 }), () => S.setClearance(null));
  toggle('Clear of clouds', () => S.setClearance({ clear: true }), () => S.setClearance(null));
  toggle('Night', () => S.setMood('night'), () => S.setMood('day'));
  btn('Close-up', () => { S.setPlane({ x: 2, y: 1.5, alt: 3300, hdg: 90 }); S.setView(__as3dDemo.CLOSE); });
  S.on('pick', (id) => { lastPick = id || 'null'; show(); S.highlight(id); });
  S.on('hover', (id) => { lastHover = id || 'null'; show(); });
  if (q.get('view')) S.setView(q.get('view'), { animate: false });
  if (q.get('hi')) S.highlight(q.get('hi'));
  window.__as3d = { ready: true, S, settled: () => !S.state().busy };
})();
