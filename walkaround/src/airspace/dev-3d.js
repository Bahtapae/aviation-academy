// Development page of the 3D airspace scene (not published): every view, every toggle, and what is under the pointer.
//   ?clean hides the buttons (for pictures); ?view=b&hi=b-shelf1&tower=0&tfr=1&layers=b,c&vexnote=1 set a state from the address.
import { createScene, POSES } from './scene3d.js';
import { REGION } from './geo.js';

const q = new URLSearchParams(location.search), out = document.getElementById('out'), bar = document.getElementById('bar');
if (q.has('clean')) document.body.classList.add('clean');
const say = (t) => { out.textContent = t; };
createScene({ canvas: document.getElementById('c'), labels: document.getElementById('tags'), onProgress: (f, what) => say(`loading ${Math.round(f * 100)}% ${what}`) }).then(async (s) => {
  const st = { view: 'all', hi: null, tower: true, tfr: false };
  const btn = (text, fn, pressed) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; if (pressed !== undefined) b.setAttribute('aria-pressed', pressed); b.onclick = () => fn(b); bar.appendChild(b); return b; };
  const sep = () => { const d = document.createElement('span'); d.className = 'sep'; bar.appendChild(d); };
  const views = {};
  for (const p of REGION.pieces) views[p.id] = btn(p.title, () => { st.view = p.id; for (const k in views) views[k].setAttribute('aria-pressed', k === p.id); s.setTfr(p.id === 'tfr' || st.tfr); s.setView(p.id); s.highlight(p.focus ? (p.focus.length === 1 ? p.focus[0] : null) : null); }, p.id === 'all');
  sep();
  btn('Tower open', (b) => { st.tower = !st.tower; b.textContent = st.tower ? 'Tower open' : 'Tower closed'; b.setAttribute('aria-pressed', !st.tower); s.setTower(st.tower); }, false);
  btn('TFR', (b) => { st.tfr = !st.tfr; b.setAttribute('aria-pressed', st.tfr); s.setTfr(st.tfr); }, false);
  sep();
  for (const k of Object.keys(s.layers)) if (k !== 'tfr') btn(k, (b) => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); s.setLayers({ [k]: on }); }, true);
  sep(); btn('clear', () => s.highlight(null));
  let hover = null, pick = null; const show = () => say(`hover: ${hover || '-'}   pick: ${pick || '-'}   frame ${s.stats.lastMs.toFixed(0)} ms   vex ${s.vex}`);
  s.on('hover', (id) => { hover = id; s.setHover(id); show(); });
  s.on('pick', (id) => { pick = id; s.highlight(id); show(); });
  // a state from the address
  if (q.get('layers')) { const on = q.get('layers').split(','); s.setLayers(Object.fromEntries(Object.keys(s.layers).map((k) => [k, on.includes(k)]))); }
  if (q.get('tower') === '0') s.setTower(false);
  if (q.get('tfr') === '1') s.setTfr(true);
  if (q.get('view')) { const v = q.get('view'); if (v === 'tfr') s.setTfr(true); s.setView(v, { animate: false }); for (const k in views) views[k].setAttribute('aria-pressed', k === v); }
  if (q.get('cam')) { const c = q.get('cam').split(',').map(Number); s.setView({ target: [c[0], c[1], c[2]], az: c[3], el: c[4], dist: c[5], fit: 0.1 }, { animate: false }); }
  if (q.get('hi')) s.highlight(q.get('hi'));
  if (q.get('plane')) { const c = q.get('plane').split(',').map(Number); s.setPlane({ x: c[0], y: c[1], alt: c[2], hdg: c[3] }, { animate: false }); }
  await s.planeReady; await s.idle(); show();
  window.__as3d = Object.assign(s, { ready: true, POSES, st });
}).catch((e) => { say('failed: ' + (e && e.message)); window.__as3d = { ready: false, error: String(e && e.message) }; console.error(e); });
