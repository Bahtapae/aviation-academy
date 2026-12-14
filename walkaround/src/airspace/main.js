// Section 8, Airspace (Stage 1 preview): the 3D airspace and the sectional-style chart of the same fictional region,
// joined: pick a line on the chart and its shell lights up in 3D, pick a shell in 3D and its line lights up on the
// chart. The card on the right says what the piece is, how high it goes, what a VFR pilot needs, and how the chart
// draws it. Buttons along the bottom move both views to one piece of the map at a time.
import { REGION } from './geo.js';
import { createChart } from './chart.js';
import { infoFor, KIND } from './info.js';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PIECES = REGION.pieces;
// the piece of airspace each view is about (shown on the card when you open the view)
const FOCUS = { all: null, b: 'b', c: 'c', d: 'd-xyz', eg: 'e700', sua: 'sua', tfr: 'tfr-fire', a: 'a' };
const SHORT = { all: 'The whole map', b: 'Class B', c: 'Class C', d: 'Class D', eg: 'Class E and G', sua: 'Special use', tfr: 'A TFR', a: 'Class A' };
const st = { piece: 'all', sel: null, towerOpen: true, tfr: false, drape: false, scene: null };

// ---------------------------------------------------------------- the chart
const chart = createChart($('#chart'));
// ---------------------------------------------------------------- the card
function renderInfo() {
  const box = $('#info'), I = infoFor(st.sel, { towerOpen: st.towerOpen });
  if (!I) {
    box.innerHTML = `<div class="empty"><span class="chip" style="--c:#F48CC4">How to use it</span><h2>One region, two ways to see it</h2>
      <p>The chart is how a pilot sees airspace on paper: lines, colors and numbers. The 3D view shows what those lines mean in the air: shells with floors and ceilings.</p>
      <ul><li>Pick any line or number on the chart, or any shell in 3D. The same piece lights up in both, and this card says what it is and what you need to fly in it.</li>
      <li>The buttons along the bottom take you to one kind of airspace at a time.</li>
      <li>Switch the time to 11 PM to see what happens to Aviationary’s airspace when its tower closes.</li></ul></div>`;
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
  renderInfo();
  if (from === 'chart' || from === 'scene') document.body.dataset.picked = st.sel || '';
}
chart.on('pick', (id) => select(id, 'chart'));
chart.on('hover', (id) => { chart.setHover(id); st.scene?.setHover(id); });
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
  if (act && bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: Math.max(0, act.offsetLeft - (bar.clientWidth - act.offsetWidth) / 2), behavior: animate && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto' });
  chart.setView(p.view, { animate }); chart.setPlane(p.plane ? { x: p.plane.x, y: p.plane.y, hdg: p.plane.hdg } : null);
  st.scene?.setView(p.id, { animate });
  $('#chart-h').textContent = p.id === 'all' ? 'The sectional chart' : `The chart: ${SHORT[p.id] || p.title}`;
  if (p.id === 'tfr' && !st.tfr) setTfr(true);
  select(FOCUS[p.id] || null, 'piece');
  if (location.hash.slice(1) !== p.id) history.replaceState(null, '', p.id === 'all' ? location.pathname + location.search : '#' + p.id);
}
// ---------------------------------------------------------------- the clock, the TFR, the chart on the land
function setTower(open) {
  st.towerOpen = open; $('#t-day').setAttribute('aria-pressed', String(open)); $('#t-night').setAttribute('aria-pressed', String(!open));
  st.scene?.setTower(open); renderInfo();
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
// ---------------------------------------------------------------- the 3D view
async function start3d() {
  const veilBar = $('#veil b');
  try {
    const { createScene } = await import('./scene3d.js');
    const S = await createScene({ canvas: $('#c'), labels: $('#labels'), onProgress: (f) => { veilBar.style.width = Math.round(f * 100) + '%'; } });
    st.scene = S;
    S.on('pick', (id) => select(id, 'scene'));
    S.on('hover', (id) => { S.setHover(id); chart.setHover(id); });
    S.setTower(st.towerOpen); S.setTfr(st.tfr); S.setView(st.piece, { animate: false }); S.highlight(st.sel);
    $('#veil').classList.add('out'); setTimeout(() => $('#veil').remove(), 600);
    setTimeout(() => { const h = $('#hint'); if (h) h.style.opacity = '0'; }, 6000);
    window.__as.ready = true;
  } catch (e) {
    document.body.classList.add('no3d'); window.__as.no3d = String(e && e.message || e); window.__as.ready = true;
  }
}
window.__as = { chart, st, select, openPiece, setTower, setTfr, ready: false, KIND };
const first = location.hash.slice(1);
openPiece(PIECES.some((p) => p.id === first) ? first : 'all', { animate: false });
renderInfo();
start3d();
