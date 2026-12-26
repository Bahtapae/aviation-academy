// Section 9, Charts and navigation: the page. Section 8's fictional region seen two ways at once, the 3D land and the
// sectional-style chart, side by side and joined: pick a symbol on the chart and the 3D view flies to the thing itself
// (and lights it), pick something in 3D and the chart lights its symbol. A plotter lies on the chart.
// Modes, kept in the address:  #study, #study/1 (a part, study.js)   #explore (the region, a card per thing you pick)
// Progress: localStorage 'aviation-academy-navigation-v1' = { v: 1, study: { '1': {...} }, test, testBest, navlog, practice }
import { Q } from './qhtml.js';
import { wireFigs, bigFig, showFig } from './figs.js';
import { picBar } from '../qpic.js';
import { createChart } from '../airspace/chart.js';
import { RM, phone, esc, focusQuiet } from '../airspace/ui-common.js';
import { createPlotter } from './plotter.js';
import { BOUNDS, mefs, feature, features, LEGS, toLatLon, fmtLat, fmtLon, elevFt, VARIATION } from './navgeo.js';
import { POSE, S as SRC } from './part1.js';
import { createStudy, PARTS } from './study.js';
import { createLadder } from './ladder.js';
import { createE6B } from './e6b.js';
import { createNavlog } from './navlog.js';
import { createCompassPanel } from './compass.js';
import { glossaryHtml, TERMS, wireTerms } from './terms.js';
import { TRIP, windTri } from './navmath.js';
import { BANK } from './bank9.js';
import { createNavTest } from './test9.js';
import { createReview } from './review.js';
import { createExplore } from './explore9.js';

const $ = (s) => document.querySelector(s);
const KEY = 'aviation-academy-navigation-v1';
function createStore() {
  let d = { v: 1, study: {}, test: null, testBest: null, navlog: null, practice: null };
  try { const x = JSON.parse(localStorage.getItem(KEY) || 'null'); if (x && x.v === 1) d = { ...d, ...x, study: x.study || {} }; } catch { /* a broken save starts fresh */ }
  return { get data() { return d; }, save() { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode: this visit only */ } } };
}
const store = createStore();
// the nav log is worked out from the progress each time it is saved, so Section 11 always reads the latest
let navlog = null;
// and each Study part carries fin: true once every kind of step in it is done, so the course page can count parts
let finSync = null;
{ const save0 = store.save; store.save = () => { try { navlog?.sync(); } catch (e) { console.warn('nav log', e); } try { finSync?.(); } catch (e) { console.warn('fin', e); } save0(); navlog?.render(); }; }
const st = { mode: null, sc: null, S: null, W: null, drape: false, userDrape: false, sel: null, tex: null };

// ---------------------------------------------------------------- the chart and the plotter
const MEF = mefs();
const chart = createChart($('#chart'), { nav: true, mef: MEF.map((m) => ({ at: m.at, ft: m.ft })), featHint: ': show it in 3D' });
const plotter = createPlotter(chart, { tools: $('#tools') });
plotter.on('change', (v) => { if (v.why === 'open' || v.why === 'close') { $('#plotter-btn').setAttribute('aria-pressed', String(v.open)); $('#plotter-btn').textContent = v.open ? 'Hide the plotter' : 'Plotter'; } });
$('#plotter-btn').onclick = () => {
  if (plotter.state.open) { plotter.close(); return; }
  const b = chart.bounds; plotter.open({ hole: [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], brg: 90 }); focusQuiet(plotter.el);
};
const FEATS = new Map(features().map((f) => [f.id, f]));
const nameOf = (id) => FEATS.get(id)?.name || id;

// ---------------------------------------------------------------- a scene: what both views and the plotter show
// { chart: { view: [x0,y0,x1,y1] | 'all', route, mark, feature, plane }, world: { pose: name | {target,az,el,dist},
//   feature, fly, drape, tags, lookFrom: [[x, y], ft, [x, y] | id] }, plotter: null | { hole, brg } }
function scene(sc = {}, { animate = true } = {}) {
  st.sc = sc; const anim = animate && !RM(), c = sc.chart || {};
  const v = c.view === 'all' || !c.view ? BOUNDS : c.view;
  chart.setView(v, { animate: anim });
  chart.setRoute(c.route || null, { label: null });
  chart.setMark(c.mark || null);
  chart.setPlane(c.plane || null);
  chart.highlightFeature(c.feature || null);
  chart.setTfr(!!c.tfr);
  if (sc.plotter === null) plotter.close(); else if (sc.plotter) plotter.open(sc.plotter);
  applyWorld(sc, { animate: anim });
}
function applyWorld(sc, { animate = true } = {}) {
  const S = st.S, W = st.W, w = sc.world || {}; if (!S || !W) return;
  S.resize?.();
  S.setRoute?.(route3d());
  S.setTfr?.(!!(sc.chart?.tfr || w.tfr)); W.setSmoke?.(!!w.smoke);
  if (w.plane) { S.setPlane(w.plane, { animate: false }); st.wPlane = true; } else if (st.wPlane) { S.setPlane(null, { animate: false }); st.wPlane = false; }
  setDrape(w.drape ?? st.userDrape);
  W.showLandmarkTags(w.tags !== false);
  if (w.feature) W.highlight(w.feature, { fly: w.fly !== false && !w.pose, animate }); else W.clear();
  if (w.pose) S.setView(typeof w.pose === 'string' ? POSE[w.pose] || POSE.overview : w.pose, { animate });
  if (w.lookFrom) W.lookFrom(w.lookFrom[0], w.lookFrom[1], w.lookFrom[2], { animate });
  S.setDaySky?.(!!w.lookFrom || document.body.classList.contains('where-on'));   // a daytime sky when looking out from the air
  if (!w.pose && !w.feature && !w.lookFrom) S.setView(POSE.overview, { animate });
}
// the chart laid on the land (the button, or a step that needs the lines of latitude and longitude in 3D)
async function setDrape(on) {
  on = !!on; st.drape = on; $('#drape').setAttribute('aria-pressed', String(on));
  if (!st.S) return;
  if (on && !st.tex) { $('#drape').disabled = true; try { st.tex = await chart.toTexture(4096, { grat: true }); } finally { $('#drape').disabled = false; } }
  if (st.drape === on) st.S.setGround(on ? st.tex : null);
}
$('#drape').onclick = () => { st.userDrape = !st.drape; setDrape(st.userDrape); };

// ---------------------------------------------------------------- symbol <-> world
function pick(id, from) {
  if (st.lockPick) return;                                  // a "Where am I?" drop: picking would give the answer away
  st.sel = id || null;
  chart.highlightFeature(st.sel);
  if (st.W) st.W.highlight(st.sel, { fly: from !== '3d' });
  if (st.sel && from === '3d') {   // keep the symbol in sight on the chart
    const f = FEATS.get(st.sel), b = chart.bounds;
    if (f && !(f.x > b[0] && f.x < b[2] && f.y > b[1] && f.y < b[3])) { const w = b[2] - b[0], h = b[3] - b[1]; chart.setView([f.x - w / 2, f.y - h / 2, f.x + w / 2, f.y + h / 2], { animate: !RM() }); }
  }
  $('#panel-live').textContent = st.sel ? `${nameOf(st.sel)}: lit up on the chart and in 3D.` : '';
  if (st.mode === 'explore') { if (!explore.tab) renderExplore(); }
  else if (st.mode === 'study') study.feature(st.sel);
}
chart.on('feature', (id) => pick(id, 'chart'));

// ---------------------------------------------------------------- Explore: a card for the thing you picked
const KIND = {
  airport: { tag: 'Airport', said: 'A course line runs from the center of one airport to the center of the next.', src: [SRC.phak(18)] },
  town: { tag: 'Town', said: 'Yellow on the chart: a town. For checkpoints, choose towns shown as splashes of yellow, not small circles.', src: [SRC.phak(18)] },
  river: { tag: 'River', said: 'Blue lines are rivers. Large lakes and rivers are easy to locate from the air.', src: [SRC.phak(18)] },
  lake: { tag: 'Lake', said: 'Blue patches are lakes. Large lakes are easy to locate from the air.', src: [SRC.phak(18)] },
  highway: { tag: 'Road', said: 'Roads on the chart are mainly the well-travelled ones, those most apparent from the air.', src: [SRC.phak(12)] },
  interstate: { tag: 'Road', said: 'Roads on the chart are mainly the well-travelled ones, those most apparent from the air.', src: [SRC.phak(12)] },
  road: { tag: 'Road', said: 'Roads on the chart are mainly the well-travelled ones, those most apparent from the air.', src: [SRC.phak(12)] },
  obstacle: { tag: 'Obstacle', said: 'The top number is the top of the obstacle in feet MSL; the number in parentheses is its height above the ground. Never approach an area of antennas less than 500 ft above the tallest one.', src: [SRC.cug(11), SRC.phak(12)] },
  landmark: { tag: 'Landmark', said: 'A small black square with its name: a landmark that is easy to see from the air.', src: [SRC.cug(10)] },
  tank: { tag: 'Tank', said: 'A small black circle with the word for it: a tank (water, oil or gas).', src: [SRC.cug(10)] },
  farm: { tag: 'Not on the chart', said: 'You can see it in 3D, but it is not on the chart, so you could not match it to anything. A red barn looks like many others.', src: [] },
  pass: { tag: 'Mountain pass', said: 'The pass symbol and its height mark the gap. It is not a recommended route, and its height is not a recommended altitude to cross at.', src: [SRC.cug(13)] },
  peak: { tag: 'Spot elevation', said: 'A black dot with a number: the height of that point in feet MSL. The big blue number in the quadrant (the maximum elevation figure) is built from the highest point.', src: [SRC.cug(10), SRC.cug(12)] },
  vor: { tag: 'VOR', said: 'A radio navigation aid. Part 5 shows how to use it.', src: [SRC.cug(14)] },
};
const ROUTE_FEATS = ['apt:KXYZ', 'road:26', 'obst:twr-ridge', 'pass', 'peak', 'lm:elevator', 'apt:KXYW', 'lake', 'lm:farm'];
function renderExplore() {
  const box = $('#panel-body'), f = st.sel && FEATS.get(st.sel);
  const list = `<h3>Along the route</h3><div class="found">${ROUTE_FEATS.filter((id) => FEATS.has(id)).map((id) => `<button type="button" class="small" data-feat="${esc(id)}" aria-pressed="${st.sel === id}">${esc(nameOf(id).replace(/ \(K\w+\)$/, ''))}</button>`).join('')}</div>`;
  if (!f) {
    box.innerHTML = `<div class="phead"><span class="chip">Explore</span><span class="count fict">Fictional · not for navigation</span></div>${explore.tabsHtml()}<h2 tabindex="-1">One region, two ways to see it</h2>
      <p class="say">The chart is a picture of the ground. Pick any symbol on the chart, or anything in 3D: the other view finds the same thing and this card says what it is.</p>
      <ul class="say"><li>Drag the chart to move it; scroll or pinch to zoom.</li><li>“Chart on the land” lays the chart over the 3D ground.</li><li>The plotter measures a true course and a distance anywhere on the chart.</li></ul>${list}
      <p class="muted">Then go to <a href="#study">Study</a> for the lessons.</p>`;
    sheetTitle('Explore', 'Pick a symbol or a thing in 3D'); return;
  }
  const K = KIND[f.kind] || { tag: f.kind, said: '', src: [] }, [la, lo] = toLatLon(f.x, f.y);
  const rows = [['Where', `${fmtLat(la)}, ${fmtLon(lo)} (fictional)`]];
  if (f.kind === 'airport' || f.kind === 'pass' || f.kind === 'peak' || f.kind === 'lake') rows.push(['Elevation', `${(f.elev ?? Math.round(elevFt(f.x, f.y))).toLocaleString('en-US')} ft MSL`]);
  if (f.msl) rows.push(['Top', `${f.msl.toLocaleString('en-US')} ft MSL`], ['Height', `${f.agl} ft above the ground`]);
  else if (f.agl) rows.push(['Height', `${f.agl} ft above the ground`]);
  if (f.kind === 'peak') { const m = MEF.find((q) => la >= q.lat0 && la < q.lat1 && lo >= q.lon0 && lo < q.lon1); if (m) rows.push(['Quadrant MEF', `${m.ft.toLocaleString('en-US')} ft (printed ${Math.floor(m.ft / 1000)}${Math.round(m.ft % 1000 / 100)})`]); }
  box.innerHTML = `<div class="phead feat-card"><span class="chip">${esc(K.tag)}</span><button type="button" class="ghost small" data-feat="">Clear</button></div><h2 tabindex="-1">${esc(f.name)}</h2>
    <dl class="facts">${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
    <p class="say">${esc(K.said)}</p>
    ${f.kind === 'obstacle' || f.kind === 'landmark' || f.kind === 'tank' || f.kind === 'farm' ? '<p class="muted">In 3D, small things are drawn wider than true and heights are stretched 8 times, so they can be found.</p>' : ''}
    ${K.src.length ? `<p class="src">Source: ${K.src.map((q) => `<a href="${esc(q.url)}" target="_blank" rel="noopener">${esc(q.label)}</a>`).join(' · ')}</p>` : ''}${list}`;
  sheetTitle(f.name, K.tag);
}
$('#panel-body').addEventListener('click', (e) => {
  if (st.mode !== 'explore') return; const b = e.target.closest('[data-feat]'); if (!b) return;
  pick(b.dataset.feat || null, 'card'); focusQuiet($('#panel-body h2'));
});

// ---------------------------------------------------------------- phone: the swap button and the sheet
for (const b of document.querySelectorAll('[data-swap]')) b.onclick = () => { document.body.classList.toggle('swapped'); setTimeout(() => st.S?.resize?.(), 30); };
function setSheet(open) { document.body.classList.toggle('sheet-open', open); $('#sheetbar .toggle').setAttribute('aria-expanded', String(open)); $('#sheet-s').textContent = open ? 'Tap to see the views' : $('#sheet-s').dataset.s || 'Open the lesson'; }
$('#sheetbar .toggle').onclick = () => setSheet(!document.body.classList.contains('sheet-open'));
function sheetTitle(t, s) { $('#sheet-t').textContent = t; $('#sheet-s').dataset.s = s || ''; if (!document.body.classList.contains('sheet-open')) $('#sheet-s').textContent = s || 'Open the lesson'; }
// while a question stands under its picture, only the picture changes; a tool (the plotter, the E6B) needs the room of the whole screen
const underPic = () => !!document.querySelector('#panel .has-pic') && document.body.classList.contains('sheet-open');
function showView(isChart, tool) {
  if (!phone()) return;
  if (underPic() && !tool) { pics.set({ chart: isChart }); return; }
  if (document.body.classList.contains('swapped') !== isChart) { document.body.classList.toggle('swapped', isChart); setTimeout(() => st.S?.resize?.(), 30); }
  setSheet(false);
}
const showChart = () => showView(true, true), showWorld = () => showView(false, false);

// ---------------------------------------------------------------- the tool tray: ladder, See the wind, cockpit compass, E6B, nav log
const ladder = createLadder($('#ladder'));
const e6b = createE6B($('#e6b'), { live: $('#panel-live'), onChange: (s) => { $('#e6b-btn').setAttribute('aria-pressed', String(s.open)); document.body.classList.toggle('e6b-open', s.open); } });
navlog = createNavlog($('#navlog'), { store, live: $('#panel-live') });
navlog.sync();
$('#e6b-btn').onclick = () => { if (e6b.isOpen) { e6b.close(); st.e6bByStep = false; } else openE6B({}); };
$('#navlog-btn').onclick = () => { $('#navlog-btn').classList.remove('new'); navlog.open(); };
function openE6B(o, byStep = false) {
  e6b.open({ face: o.face, mode: o.mode, calc: o.calc, inp: o.inp });
  if (o.disk) e6b.setDisk(o.disk);
  if (o.cursor) e6b.setCursorAtOuter(o.cursor);
  st.e6bByStep = byStep;
  if (!byStep) showChart();
}
// the cockpit and its compass, over the 3D view
let cp = null;
function setCompass(on) {
  if (on && !cp) {
    $('#cockpit').hidden = false;
    cp = createCompassPanel($('#cockpit'), { base: window.__AA_MODELS || '../walkaround/models/', live: $('#panel-live'), onClose: () => { setCompass(false); study.redraw?.(); } });
    document.body.classList.add('cockpit-open');
  } else if (!on && cp) { cp.dispose(); cp = null; $('#cockpit').hidden = true; document.body.classList.remove('cockpit-open'); st.S?.kick?.(); }
}
// See the wind: the step's wind, or the student's own toggle
function syncWindBtn() { const on = !!st.V?.seeing; $('#wind-btn').setAttribute('aria-pressed', String(on)); }
// the magenta route in 3D is hidden while the wind view flies or holds the airplane (its own course, heading and track lines say it)
const route3d = () => (st.windSpec && (st.windSpec.fly || st.windSpec.hold) ? null : st.sc?.chart?.route || null);
function applyWind(w, { animate = true } = {}) {
  st.windSpec = w || null;
  st.S?.setRoute?.(route3d());
  const V = st.V; if (!V) return;
  if (!w) { V.stop(); V.see(!!st.userSee); syncWindBtn(); return; }
  if (w.wind) V.setWind(w.wind);
  if (w.fly) V.fly({ ...w.fly, animate });
  else if (w.hold) V.hold(w.hold);
  else if (w.stop) V.stop();
  V.see(w.see !== false || !!st.userSee); syncWindBtn();
}
$('#wind-btn').onclick = () => {
  const V = st.V; if (!V) return;
  st.userSee = !V.seeing; if (!V.state().wind) V.setWind(TRIP.wind);
  V.see(st.userSee); syncWindBtn();
  $('#panel-live').textContent = st.userSee ? `See the wind: on. The air moves from ${TRIP.wind.dir} degrees true at ${TRIP.wind.spd} knots.` : 'See the wind: off.';
};
const tools = {
  // a step's tools; merge: only what the spec names (a worked example's next step), else the rest goes away
  step(P, s, spec = {}, { animate = true, merge = false } = {}) {
    if (spec.ladder !== undefined) { if (spec.ladder) { ladder.show(spec.ladder); if (spec.ladder.collapsed || phone()) ladder.setOpen(false); } else ladder.hide(); }
    else if (!merge && !P?.ladder) ladder.hide();
    if (spec.wind !== undefined) applyWind(spec.wind, { animate }); else if (!merge) applyWind(null);
    if (spec.compass !== undefined) setCompass(!!spec.compass); else if (!merge) setCompass(false);
    if (spec.e6b) { if (!phone()) openE6B(spec.e6b, true); }
    else if ((spec.e6b === false || !merge) && st.e6bByStep) { e6b.close(); st.e6bByStep = false; }
  },
  // the wind triangle picture: the 3D Cessna crabs to the student's wind
  widget(name, v) {
    if (name !== 'triangle' || !st.V) return;
    const L = TRIP.L, w = { dir: v.dir || 360, spd: v.spd }, W = windTri(L.tc, TRIP.tas, w);
    st.V.hold({ start: L.a, tc: L.tc, hdg: W ? W.th : L.tc, tas: TRIP.tas, wind: w, alt: TRIP.alt, len: L.nm, at: 0.42, corrected: !!W, showCourse: true });
    st.V.see(true); syncWindBtn();
  },
  toggleCompass() { setCompass(!cp); }, compassOpen: () => !!cp,
  openE6B: (o = {}) => openE6B(o), openNavlog: () => navlog.open(),
};

// ---------------------------------------------------------------- Study
function top() { const p = $('#side'); if (p && !phone()) p.scrollTo({ top: 0, behavior: RM() ? 'auto' : 'smooth' }); else if (p) p.scrollTop = 0; }
function see(feat, from, alt) {
  const f = FEATS.get(feat); if (!f) return;
  const L = LEGS.practice;
  chart.setPlane({ x: from[0], y: from[1], hdg: L.grid, alt });
  chart.highlightFeature(feat);
  if (st.W) { st.W.highlight(feat, { fly: false }); st.W.lookFrom(from, alt, feat); }
  showWorld();
}
// a Study step's address: #study/<part>/<step name as a slug>, so the Test and the Review can link to the exact step
const slug = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const stepHref = (part, name) => `#study/${part}/${slug(name)}`;
const stepIndex = (part, key) => { const P = PARTS.find((q) => String(q.id) === String(part)); if (!P || key == null) return null; const i = P.steps.findIndex((s) => slug(s.name || '') === key); return i >= 0 ? i : /^\d+$/.test(key) ? Math.min(P.steps.length - 1, Math.max(0, +key - 1)) : null; };
let review = null;                                                   // made below, once the page's pieces exist
const homeExtra = () => { const c = review?.counts?.() || { due: 0, all: 0 }, best = store.data.testBest;
  return `<div class="totest"><div><h3>The Test</h3><p>${BANK.length} questions like the FAA knowledge test: ${BANK.length - BANK.filter((q) => q.fig).length} on this chart, ${BANK.filter((q) => q.fig).length} on real FAA figures.${best != null ? ` Your best: ${best} of ${BANK.length}.` : ''}</p></div><a class="btn" href="#test">Test</a></div>
    ${c.all ? `<div class="totest"><div><h3>Review</h3><p>${c.due ? `${c.due} idea${c.due > 1 ? 's' : ''} you missed ${c.due > 1 ? 'are' : 'is'} due now.` : `${c.all} waiting for your next visit.`}</p></div><a class="btn ${c.due ? 'primary' : ''}" href="#review">Review</a></div>` : ''}`; };
const study = createStudy({
  body: $('#panel-body'), live: $('#panel-live'), store, mode: () => st.mode, top, scene, plotter, chart, nameOf, sheetTitle, showChart, showWorld, picture: (v) => { if (phone()) pics.set({ chart: v === 'chart' }); }, homeExtra, stepHref,
  featureAt: (id) => FEATS.get(id) || null, see, tools,
  get S() { return st.S; }, get W() { return st.W; }, get V() { return st.V; }, world: $('#world'), stage: $('#stage'), navlogUI: () => navlog,
  showPanel: () => { if (phone()) setSheet(true); },
  scenePlane: () => { const w = st.sc?.world; if (w?.plane && st.S) st.S.setPlane(w.plane, { animate: false }); },
  lockPick: (on) => { st.lockPick = !!on; document.body.classList.toggle('pick-locked', !!on); }, setDrape: (on) => setDrape(on ?? st.userDrape),
  done: (P, s) => { if (s.done?.navlog) { navlog.sync(); store.save(); $('#navlog-btn').classList.add('new'); $('#panel-live').textContent += ' Your nav log has new numbers.'; } }, route: (pts) => { chart.setRoute(pts || null, { label: null }); st.S?.setRoute?.(pts || null); }, highlight: (id, o) => { chart.highlightFeature(id); st.W?.highlight(id, o); },
});

// ---------------------------------------------------------------- the Test, the Review and Explore's tools
finSync = () => { for (const P of PARTS) { const pr = store.data.study[P.id]; if (pr) pr.fin = study.isDone(P.id); } };
review = createReview({ body: $('#panel-body'), live: $('#panel-live'), store, BANK, PARTS, mode: () => st.mode, scene, top, sheetTitle, stepHref });
const test = createNavTest({ body: $('#panel-body'), live: $('#panel-live'), store, BANK, PARTS, mode: () => st.mode, scene, top, sheetTitle, stepHref, review, showWorld,
  go: (h) => { location.hash = h; } });
const explore = createExplore({ body: $('#panel-body'), live: $('#panel-live'), store, mode: () => st.mode, chart, plotter, tools, sheetTitle, showWorld, showChart, syncWind: () => syncWindBtn(),
  lockPick: (on) => { st.lockPick = !!on; document.body.classList.toggle('pick-locked', !!on); },
  get S() { return st.S; }, get W() { return st.W; }, get V() { return st.V; } });

// ---------------------------------------------------------------- modes and the address
function setMode(m) {
  if (st.mode === m) return; if (st.mode === 'study' && m !== 'study') study.stop(); if (st.mode === 'explore') explore.leave();
  st.mode = m; document.body.dataset.mode = m;
  for (const a of document.querySelectorAll('#modes a')) a.setAttribute('aria-current', a.dataset.mode === m ? 'page' : 'false');
  st.sel = null; showFig(null);
  if (m === 'explore' || m === 'test' || m === 'review') { tools.step(null, null, {}); plotter.close(); applyWind(null); }
  if (m === 'explore') scene({ chart: { view: 'all', route: [LEGS.practice.a, LEGS.practice.b] }, world: { pose: 'overview' } });
}
function renderWords(key) {
  tools.step(null, null, {});
  $('#panel-body').innerHTML = `<div class="phead"><a class="crumb" href="#study">‹ All parts</a><span class="chip">Words</span></div><h2 tabindex="-1">The words of navigation</h2>
    <p class="lede">Short definitions, each with the FAA page it was checked against. In the lessons, an underlined word opens its definition.</p>${glossaryHtml()}`;
  sheetTitle('Words', 'Definitions');
  const el = key && $('#g-' + key); if (el) { el.classList.add('hl'); el.scrollIntoView({ block: 'center' }); } else focusQuiet($('#panel-body h2'));
}
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (h === 'explore' || h.startsWith('explore/')) {
    const sub = h.split('/')[1] || null; setMode('explore');
    if (sub && ['route', 'where', 'vor'].includes(sub)) explore.open(sub);
    else { explore.leave(); scene({ chart: { view: 'all', route: [LEGS.practice.a, LEGS.practice.b] }, world: { pose: 'overview' } }); renderExplore(); focusQuiet($('#panel-body h2')); }
    return;
  }
  if (h === 'test' || h === 'test/results') { setMode('test'); if (h === 'test') test.show(); else test.results(); return; }
  if (h === 'review') { setMode('review'); review.show(); return; }
  if (h === 'words' || h.startsWith('words/')) { setMode('study'); study.home({ quiet: true }); renderWords(h.split('/')[1]); return; }
  setMode('study');
  const [, n, k] = h.startsWith('study/') ? h.split('/') : [];
  if (n && PARTS.some((p) => p.id === n && !p.soon)) { const i = stepIndex(n, k); study.open(n, i != null ? { step: i } : {}); } else study.home();
}
window.addEventListener('hashchange', route);
// keys: A B C or 1 2 3 picks an answer, Enter presses the orange button (qcard.js)
Q.keys(); wireFigs();
// a question on a phone: one picture over it. "Bigger" lowers the lesson, or opens the FAA's figure
const pics = picBar({ onChange: (v) => { if (v.big) { pics.set({ big: false }); if (!bigFig()) setSheet(false); return; } document.body.classList.toggle('swapped', v.chart); setTimeout(() => st.S?.resize?.(), 30); } });
document.addEventListener('keydown', (e) => {
  if (!['study', 'test', 'review'].includes(st.mode) || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
  const t = e.target;
  if (t.closest?.('input,textarea,select,[contenteditable],.plotter,.e6b,#cockpit,.navlog')) return;
  if (e.key === 'Enter' && t.closest?.('button,a,#chart,[role="button"],[tabindex="0"]')) return;
  if (e.key !== 'Enter' && t.closest?.('#chart')) return;
  if ((st.mode === 'test' ? test.key(e) : st.mode === 'review' ? review.key(e) : study.key(e))) e.preventDefault();
});

// ---------------------------------------------------------------- the 3D view
async function start3d() {
  const veilBar = $('#veil b');
  try {
    const [{ createScene }, { createWorld }] = await Promise.all([import('../airspace/scene3d.js'), import('./world.js')]);
    const S = await createScene({ canvas: $('#c'), labels: $('#labels'), backdrop: 'day', onProgress: (f) => { veilBar.style.width = Math.round(f * 100) + '%'; } });
    // the airspace is Section 8's lesson: here the land, the towns, the roads, the airports and the route landmarks
    S.setLayers({ b: false, c: false, d: false, esfc: false, e: false, g: false, a: false, veil: false, sua: false, tfr: false });
    S.setPlane(null, { animate: false });
    st.S = S; st.W = createWorld(S, { onPick: (id) => { if (id) pick(id, '3d'); } });
    if (st.sc) applyWorld(st.sc, { animate: false });
    // a Study activity or an Explore tool that opened before the 3D was ready puts its own view in now
    if (st.mode === 'study') study.on3d(); else if (st.mode === 'explore') explore.on3d();
    const { createWindViz } = await import('./windviz.js');
    st.V = createWindViz(S, { onState: () => syncWindBtn(), clockEl: $('#wclock') });
    if (st.windSpec) applyWind(st.windSpec, { animate: false });
    $('#wind-btn').disabled = false;
    if (st.sel) st.W.highlight(st.sel, { fly: false });
    $('#veil').classList.add('out'); setTimeout(() => $('#veil')?.remove(), 600);
    window.__nav.ready = true;
  } catch (e) {
    document.body.classList.add('no3d'); window.__nav.no3d = String((e && e.message) || e); window.__nav.ready = true;
    console.warn('3D view unavailable:', e);
    if (st.mode === 'study') study.redraw(); else if (st.mode === 'explore') explore.on3d();   // a 3D game says it can't run here
    // a still picture of the region where the 3D view was, and Retry 3D (reloads only if this browser can now draw it)
    const fig = $('#still'), img = fig?.querySelector('img');
    if (fig && !matchMedia('(max-width:899px)').matches) { img.src = img.dataset.src; fig.hidden = false; document.body.classList.add('has-still'); }
    const canWebGL = () => { try { const g = document.createElement('canvas').getContext('webgl2'); g?.getExtension('WEBGL_lose_context')?.loseContext(); return !!g; } catch { return false; } };
    $('#retry3d')?.addEventListener('click', () => { if (canWebGL()) location.reload(); else $('#retry3d-say').textContent = 'This browser still can’t draw the 3D view.'; });
  }
}
window.__nav = {
  ready: false, no3d: null, chart, plotter, store, st, study, pick, scene, PARTS, MEF, VARIATION, LEGS, featureOf: (id) => FEATS.get(id) || null,
  test, review, explore, BANK, stepHref, stepIndex,
  e6b, ladder, navlog, tools, TRIP, get compass() { return cp; }, get wind() { return st.V; },
  get S() { return st.S; }, get W() { return st.W; }, get mode() { return st.mode; },
  state: () => ({ mode: st.mode, sel: st.sel, drape: st.drape, plotter: plotter.state, study: study.state(), test: test.state(), review: review.state(), explore: explore.state(), world: st.S ? st.S.state() : null, chartFeature: chart.featureId,
    ladder: ladder.state, e6b: e6b.state(), wind: st.V ? st.V.state() : null, compass: cp ? cp.state() : null, navlog: { open: navlog.isOpen } }),
};
document.body.dataset.mode = 'study';
if (phone()) setSheet(true);
route();
start3d();
