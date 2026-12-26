// Section 8, Airspace and the rules of the air. One fictional region seen two ways, the 3D airspace and a
// sectional-style chart, joined: pick a line on the chart and its shell lights up in 3D, and the other way round.
// Three modes, switched from the title and kept in the address:
//   #explore (or a piece: #b #c #d #eg #sua #tfr #a)  the pieces of the map, the clock, the TFR, a card per piece
//   #study, #study/3                                   the Study parts, one step at a time (study.js)
//   #test, #test/results                               the 30-question test (test.js)
// Every Study step and Test question is a "scene" (BANK-FORMAT.md): applyScene moves both views to it and jumps the
// Cessna there along an arc.
import { Q } from './ui-common.js';
import { picBar } from '../qpic.js';
import { REGION } from './geo.js';
import { createChart } from './chart.js';
import { infoFor, KIND } from './info.js';
import { BANK, PARTS } from './content.js';
import { createStore, RM, phone } from './ui-common.js';
import { createStudy } from './study.js';
import { createTest } from './test.js';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PIECES = REGION.pieces;
// the piece of airspace each view is about (shown on the card when you open the view)
const FOCUS = { all: null, b: 'b', c: 'c', d: 'd-xyz', eg: 'e700', sua: 'sua', tfr: 'tfr-fire', a: 'a' };
const SHORT = { all: 'The whole map', b: 'Class B', c: 'Class C', d: 'Class D', eg: 'Class E and G', sua: 'Special use', tfr: 'A TFR', a: 'Class A' };
const st = { mode: 'explore', piece: 'all', sel: null, show: null, towerOpen: true, tfr: false, drape: false, scene: null, cur: null };

// ---------------------------------------------------------------- the chart
const chart = createChart($('#chart'));
// ---------------------------------------------------------------- the card
function renderInfo() {
  const box = $('#info'), I = infoFor(st.sel, { towerOpen: st.towerOpen });
  if (!I) {
    box.innerHTML = `<div class="empty"><span class="chip" style="--c:#BF3E00">How to use it</span><h2>One region, two ways to see it</h2>
      <p>The chart is how a pilot sees airspace on paper: lines, colors and numbers. The 3D view shows what those lines mean in the air: shells with floors and ceilings.</p>
      <ul><li>Pick any line or number on the chart, or any shell in 3D. The same piece lights up in both, and this card says what it is and what you need to fly in it.</li>
      <li>The buttons along the bottom take you to one kind of airspace at a time.</li>
      <li>Switch the time to 11 PM to see what happens to Aviationary’s airspace when its tower closes.</li>
      <li>Then try <a href="#study">Study</a>, a part at a time, or the <a href="#test">Test</a>.</li></ul></div>`;
    return;
  }
  box.innerHTML = `<span class="chip" style="--c:${I.color}">${esc(I.said)}</span><h2>${esc(I.name)}</h2><p class="idea">${esc(I.idea)}</p>
    ${I.rows.length ? `<dl>${I.rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : ''}
    ${I.need.length ? `<h3>To fly in it under VFR</h3><ul>${I.need.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
    <h3>On the chart</h3><p class="chartsays">${esc(I.chart)}</p>
    <div class="srcs">Sources: ${I.srcs.map((s) => `<a href="${s.url}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join('')}</div>`;
}
// ---------------------------------------------------------------- picking, from either side
function select(id, from) {
  st.sel = id || null;
  if (st.sel && /^tfr/.test(st.sel) && !st.tfr) setTfr(true);
  chart.highlight(st.sel); st.scene?.highlight(st.sel);
  if (st.mode === 'explore') renderInfo();
  if (from === 'chart' || from === 'scene') document.body.dataset.picked = st.sel || '';
}
// the hover look, and in Study and Test the airspace a scene points at ("show") when nothing is hovered
const hover = (id) => { chart.setHover(id || st.show); st.scene?.setHover(id || st.show); };
chart.on('pick', (id) => select(id, 'chart'));
chart.on('hover', hover);
// ---------------------------------------------------------------- pieces of the map
const bar = $('#pieces');
for (const p of PIECES) {
  const b = document.createElement('button'); b.type = 'button'; b.dataset.piece = p.id; b.textContent = SHORT[p.id] || p.title; b.setAttribute('aria-pressed', String(p.id === st.piece));
  b.onclick = () => openPiece(p.id); bar.appendChild(b);
}
function openPiece(id, { animate = true } = {}) {
  const p = PIECES.find((x) => x.id === id) || PIECES[0]; st.piece = p.id;
  for (const b of bar.children) b.setAttribute('aria-pressed', String(b.dataset.piece === p.id));
  const act = bar.querySelector('[aria-pressed="true"]');   // keep the chosen button in sight on a narrow screen
  if (act && bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: Math.max(0, act.offsetLeft - (bar.clientWidth - act.offsetWidth) / 2), behavior: animate && !RM() ? 'smooth' : 'auto' });
  clearExtras();
  chart.setView(p.view, { animate }); chart.setPlane(p.plane ? { x: p.plane.x, y: p.plane.y, hdg: p.plane.hdg, alt: p.plane.alt } : null);
  st.scene?.setView(p.id, { animate });
  $('#chart-h').textContent = p.id === 'all' ? 'The sectional chart' : `The chart: ${SHORT[p.id] || p.title}`;
  if (p.id === 'tfr' && !st.tfr) setTfr(true);
  select(FOCUS[p.id] || null, 'piece');
  if (location.hash.slice(1) !== p.id) history.replaceState(null, '', p.id === 'all' ? location.pathname + location.search : '#' + p.id);
}
// ---------------------------------------------------------------- the clock, the TFR, the chart on the land
function setTower(open) {
  st.towerOpen = open; $('#t-day').setAttribute('aria-pressed', String(open)); $('#t-night').setAttribute('aria-pressed', String(!open));
  st.scene?.setTower(open); if (st.mode === 'explore') renderInfo();
}
$('#t-day').onclick = () => { setTower(true); if (st.sel !== 'd-xyz') select('d-xyz'); };
$('#t-night').onclick = () => { setTower(false); if (st.sel !== 'd-xyz') select('d-xyz'); };
function setTfr(on) { st.tfr = on; $('#tfr').setAttribute('aria-pressed', String(on)); $('#tfr').textContent = on ? 'Hide the TFR' : 'Show the TFR'; chart.setTfr(on); st.scene?.setTfr(on); }
$('#tfr').onclick = () => { setTfr(!st.tfr); if (!st.tfr && /^tfr/.test(st.sel || '')) select(null); };
let tex = null;
$('#drape').onclick = async () => {
  const on = !st.drape; st.drape = on; $('#drape').setAttribute('aria-pressed', String(on));
  if (!st.scene) return;
  if (on && !tex) { $('#drape').disabled = true; try { tex = await chart.toTexture(4096); } finally { $('#drape').disabled = false; } }
  if (st.drape === on) st.scene.setGround(on ? tex : null);
};

// ---------------------------------------------------------------- a scene: both views, the Cessna, the weather, what to light
// The chart and 3D modules gain setRoute, setMark, setClouds, setVis as they are polished: each is used only when present.
// in Study and Test on a computer the title card sits over the top of the 3D view: the scene is framed below it
function safeTop() {
  if (phone() || st.mode === 'explore') return 0;
  const t = $('#title')?.getBoundingClientRect(), s = $('#stage')?.getBoundingClientRect();
  return t && s ? Math.max(0, t.bottom - s.top + 6) : 0;
}
function clearExtras() {
  st.show = null; st.cur = null; hover(null);
  chart.setRoute?.(null); chart.setMark?.(null); chart.setAirway?.(null);
  const S = st.scene; if (!S) return;
  S.setClouds?.([]); S.setVis?.(null); S.setRoute?.(null); S.setClearance?.(null); S.setMood?.('day'); S.setJet?.(null); S.setShow?.(null);
}
// night look for a scene: its own `mood`, or from its clock time (8 PM to 6 AM)
function moodOf(sc) {
  if (sc.mood) return sc.mood;
  const m = /(\d{1,2})(?::\d\d)?\s*([AP])M/i.exec(sc.time || ''); if (!m) return 'day';
  const h = (+m[1] % 12) + (/p/i.test(m[2]) ? 12 : 0); return h >= 20 || h < 6 ? 'night' : 'day';
}
// opts.hi lights one airspace; opts.ev (a question's evidence) lights ev.hi and, in 3D, ev.clear's cloud distances
function applyScene(sc = {}, { animate = true, hi = null, ev = null } = {}) {
  st.cur = { sc, hi, ev };
  const piece = PIECES.find((p) => p.id === sc.piece) || PIECES[0], anim = animate && !RM();
  const pl = 'plane' in sc ? sc.plane : piece.plane || null;
  const plane = pl ? { x: pl.x, y: pl.y, alt: pl.alt, hdg: pl.hdg ?? 0, bank: pl.bank || 0 } : null;
  if ((sc.tower !== false) !== st.towerOpen) setTower(sc.tower !== false);
  if (!!sc.tfr !== st.tfr) setTfr(!!sc.tfr);
  // the chart frames the piece (or the scene's own view), grown to take in the airplane and the course line: in the
  // short strip under the 3D view (Study, Test) the piece alone can leave the airplane off the edge
  const vb = [...(sc.view || piece.view || REGION.bounds)];
  const take = (x, y, m) => { vb[0] = Math.min(vb[0], x - m); vb[1] = Math.min(vb[1], y - m); vb[2] = Math.max(vb[2], x + m); vb[3] = Math.max(vb[3], y + m); };
  if (plane) take(plane.x, plane.y, 3.5);
  for (const [x, y] of sc.route || []) take(x, y, 2);
  chart.setView(vb, { animate: anim });
  chart.setPlane(plane);
  chart.setRoute?.(sc.route || null, { label: sc.routeLabel ?? true }); chart.setMark?.(sc.mark || null);
  chart.setAirway?.([].concat(sc.things || []).find((q) => q.airway) || null);
  $('#chart-h').textContent = piece.id === 'all' && !sc.view ? 'The sectional chart' : `The chart: ${SHORT[piece.id] || piece.title}`;
  const S = st.scene;
  if (S) {
    S.resize?.(); S.setSafe?.(safeTop());
    S.setView(sc.pose || piece.id, { animate: anim });
    S.setPlane(plane, { animate: anim });   // after setView, which would fly the piece's own airplane
    S.setClouds?.(sc.clouds || []); S.setVis?.(sc.vis ?? null); S.setRoute?.(sc.route || null); S.setMood?.(moodOf(sc), { animate: anim }); S.setJet?.(sc.jet || null); S.setShow?.(sc.things || null, sc.calm);
  }
  st.show = (sc.show && sc.show[0]) || null;
  if (ev) evidence(ev); else { select(hi); S?.setClearance?.(null); }
  hover(null);
}
const light = (id) => select(id || null);
// after Check: the airspace the answer is about, and in 3D the cloud distances when the question has them
function evidence(ev) { if (st.cur) st.cur.ev = ev || null; select(ev?.hi || null); st.scene?.setClearance?.(ev?.clear || null); const j = st.cur?.sc.jet; if (j) st.scene?.setJet?.({ ...j, you: ev?.you || null });
  const T = st.cur?.sc.things; if (T || ev?.things) st.scene?.setShow?.([...(T || []), ...(ev?.things || [])], st.cur.sc.calm); }

// ---------------------------------------------------------------- modes and the address
const store = createStore();
const panel = $('#panel'), pbody = $('#panel-body'), live = $('#panel-live');
// a new step or question starts at the top of the panel, wherever the reader had scrolled to
function top() { const r = panel.getBoundingClientRect(), lim = phone() ? 0 : $('#side').getBoundingClientRect().top; if (r.top < lim - 1) panel.scrollIntoView({ block: 'start', behavior: RM() ? 'auto' : 'smooth' }); }
// on a phone, "show it" brings the 3D view back into sight
function stage() { if (phone() && $('#stage').getBoundingClientRect().top < 0) $('#stage').scrollIntoView({ block: 'start', behavior: RM() ? 'auto' : 'smooth' }); }
const ctx = { body: pbody, live, store, BANK, PARTS, applyScene, light, evidence, go, top, stage, mode: () => st.mode };
const study = createStudy(ctx), test = createTest(ctx);
function setMode(m) {
  if (st.mode === m) return;
  const was = st.mode; st.mode = m; document.body.dataset.mode = m;
  st.scene?.resize?.(); st.scene?.setSafe?.(safeTop());   // the 3D view changes size when the chart docks under it (Study, Test) or goes back to the side
  for (const a of document.querySelectorAll('#modes a')) a.setAttribute('aria-current', a.dataset.mode === m ? 'page' : 'false');
  panel.hidden = m === 'explore'; $('#info').hidden = m !== 'explore'; bar.hidden = m !== 'explore';
  $('#lede').textContent = m === 'study' ? 'Learn it a part at a time: each step moves the 3D view and the chart together.'
    : m === 'test' ? 'One question at a time. The airspace it is about lights up after you answer.'
      : 'Pick a line on the chart, or a shell in 3D: the same piece lights up in both.';
  if (was !== 'explore' && m === 'explore') { clearExtras(); setTfr(false); setTower(true); }
  if (m !== 'explore') { pbody.innerHTML = ''; live.textContent = ''; }
}
function go(h) { if (location.hash === '#' + h) route(); else location.hash = h; }
function route() {
  const first = !route.ran; route.ran = true;
  const h = decodeURIComponent(location.hash.slice(1));
  if (h === 'study' || h.startsWith('study/')) { setMode('study'); const n = h.split('/')[1]; n ? study.open(n) : study.home(); }
  else if (h === 'test' || h.startsWith('test/')) { setMode('test'); if (h === 'test/results') test.results(); else test.show(); }
  else { setMode('explore'); openPiece(PIECES.some((p) => p.id === h) ? h : h === 'explore' ? st.piece : 'all', { animate: !first }); }
}
window.addEventListener('hashchange', route);
// keys in Study and Test: A B C (or 1 2 3) picks an answer (qcard.js), Enter moves on (unless a button or link has focus)
Q.keys();
picBar();
document.addEventListener('keydown', (e) => {
  if (st.mode === 'explore' || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
  const t = e.target;
  if (t.closest?.('input,textarea,select,[contenteditable]')) return;
  if (e.key === 'Enter' && t.closest?.('button,a,#chart,[role="button"],[tabindex="0"]')) return;
  if (e.key !== 'Enter' && t.closest?.('#chart')) return;
  if ((st.mode === 'study' ? study : test).key(e)) e.preventDefault();
});

// ---------------------------------------------------------------- the 3D view
async function start3d() {
  const veilBar = $('#veil b');
  try {
    const { createScene } = await import('./scene3d.js');
    const S = await createScene({ canvas: $('#c'), labels: $('#labels'), onProgress: (f) => { veilBar.style.width = Math.round(f * 100) + '%'; } });
    st.scene = S;
    S.on('pick', (id) => select(id, 'scene'));
    S.on('hover', hover);
    S.setTower(st.towerOpen); S.setTfr(st.tfr);
    if (st.mode === 'explore' || !st.cur) { S.setView(st.piece, { animate: false }); S.highlight(st.sel); }
    else applyScene(st.cur.sc, { animate: false, hi: st.sel, ev: st.cur.ev });
    $('#veil').classList.add('out'); setTimeout(() => $('#veil').remove(), 600);
    setTimeout(() => { const h = $('#hint'); if (h) h.style.opacity = '0'; }, 6000);
    window.__as.ready = true;
  } catch (e) {
    document.body.classList.add('no3d'); window.__as.no3d = String(e && e.message || e); window.__as.ready = true;
  }
}
window.__as = {
  chart, st, select, openPiece, setTower, setTfr, applyScene, evidence, ready: false, KIND, store, content: { BANK, PARTS },
  get mode() { return st.mode; },
  study: { open: (n) => go('study/' + n), home: () => go('study'), step: () => study.state(), next: study.next, back: study.back, more: study.more, pick: study.pick, clue: study.clue, go: study.go },
  test: { start: test.start, answer: test.answer, pick: test.pick, stop: test.stop, resume: test.resume, next: test.next, state: test.state },
};
document.body.dataset.mode = 'explore';
route();
if (st.mode === 'explore') renderInfo();
start3d();
