// Section 5, Weight, Balance and Performance: the page. One workspace (W) holds the loading and the day's conditions;
// the airplane, the worksheet, the CG graph, the conditions card, the handbook table, the runway and the climb picture
// are all drawn from it (sync), so they always agree. Study walks through it skill by skill; Test asks the 50 scored
// questions with the computed answers hidden; the handbook drawer opens over the panel without touching what is typed.
import { createScene, st2z } from './scene.js';
import * as D from './data.js';
import { LESSONS, TERMS, LOADS, lesson } from './lessons.js';
import { BANK, GROUPS, COUNTS, question } from './bank.js';
import { DOCS, SECTIONS, PASSAGES, passage, search, LINKS } from './handbook.js';
import { tableHTML, envelopeSVG, loadingGraphSVG, climbTableHTML, tfdTableHTML, cruiseTableHTML, envFromXY, envXY, esc } from './charts.js';
import { renderPane, PANES, paneOf } from './panes.js';
import { initFallback, isFallback, refreshFallback, fail as fail3d } from '../fallback3d.js';
import SIDE from '../../../assets/wb/side.json';
import { passLine } from '../passline.js';
import { marker } from '../mistakes.js';

const KEY = 'aviation-academy-performance-v1';
const $ = (s) => document.querySelector(s);
const { fmt } = D;
const loadStore = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const saveStore = (p) => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode: progress is not kept */ } };
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const LET = 'ABCDEF';
const KIND = { see: 'Look and try', worked: 'Worked example', guided: 'Guided attempt', solo: 'On your own', predict: 'Predict, then try', judge: 'Decide', evidence: 'Find the evidence' };
const TYPE = { numeric: 'Calculation', written: 'Written', visual: 'On the picture', chart: 'Chart reading', envelope: 'Plot the point' };
const STEPS_TOTAL = LESSONS.reduce((s, L) => s + L.steps.length, 0);
const FAMS = [{ left: ['ws'], right: ['env', 'lg'] }, { left: ['cond', 'table'], right: ['rwy', 'da'] }, { left: ['climbtab', 'tfd', 'cruise'], right: ['climb'] }];
const WS_LEFT = ['ws', 'cond', 'table', 'climbtab', 'tfd', 'cruise'], WS_RIGHT = ['env', 'rwy', 'da', 'climb', 'lg'];
const LESSON_SRC = { arm: ['tcds', 'phak10'], sheet: ['tcds', 's6', 'ws', 'phak10'], shift: ['phak10', 'ws'], air: ['phak11', 'isa'], takeoff: ['perf', 'notes', 'phak11'], landing: ['perf', 'notes', 'phak11'], climb: ['perf', 'phak11'], decide: ['tcds', 'perf', 'phak11', 'cfr103', 'cfr151'] };
const LESSON_BOOK = { arm: 'phak-terms', sheet: 'cglim', shift: 'phak-shift', air: 'phak-da', takeoff: 'tab-to2550', landing: 'tab-ld2550', climb: 'tab-climb', decide: 'phak-perf' };
const STATIONS_ON_MODEL = ['front', 'rear', 'b1', 'b2', 'fuel'];
const COND_NAMES = { 'cond:elev': 'Field elevation', 'cond:altim': 'Altimeter setting', 'cond:pa': 'Pressure altitude', 'cond:oat': 'Outside air temperature', 'cond:isa': 'Standard temperature', 'cond:da': 'Density altitude' };
const parseNum = (s) => { if (s == null) return null; const t = String(s).replace(/[,\s]/g, '').replace(/[−–]/g, '-').replace(/[^0-9.\-]/g, ''); if (!t || t === '-' || t === '.') return null; const v = Number(t); return Number.isFinite(v) ? v : null; };

export function createUI() {
  const panel = $('#panel'), start = $('#start'), dock = $('#dock'), book = $('#book'), zoom = $('#zoom'), toast = $('#toast'), viewsEl = $('#views');
  let store = loadStore();
  const W = { S: LOADS.core(), P: D.perfBlank(), sel: null, bagSel: null, undo: [], base: null, cmp: false, panes: null, tabs: { left: 'ws', right: 'env' }, envMode: 'cg', hide: {}, emph: null,
    view: 'exterior', setup: {}, flags: {}, ruler: false, datum: false };
  let mode = 'start', cur = null, test = null, X = null, scene = null, toastT = 0;

  // =================================================================== the airplane
  try {
    scene = createScene({
      onPick,
      onReady: () => { scene.view(W.view, { instant: true }); scene.ruler(W.ruler); scene.datum(W.datum); sync(); doneLoading(); },
      onError: () => { doneLoading(); fail3d('model'); },
    });
  } catch (e) { console.error(e); scene = null; fail3d('gl'); }
  function doneLoading() { const l = $('#loading'); if (!l || l.classList.contains('done')) return; l.classList.add('done'); setTimeout(() => (l.hidden = true), 600); }

  const VIEWS = [['exterior', 'Outside'], ['cabin', 'Cabin'], ['baggage', 'Baggage'], ['side', 'Side cutaway']];
  viewsEl.innerHTML = VIEWS.map(([id, t]) => `<button type="button" data-view="${id}" aria-pressed="false">${t}</button>`).join('');
  viewsEl.addEventListener('click', (e) => { const b = e.target.closest('[data-view]'); if (b) setView(b.dataset.view); });
  function setView(v) { W.view = v; if (scene?.ready) scene.view(v); viewsEl.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === v))); if (scene?.ready) drawLabels(); }

  function say(text, ms = 3800) { toast.textContent = text; toast.hidden = false; toastT = ms; clearTimeout(say.t); say.t = setTimeout(() => (toast.hidden = true), ms); }

  // =================================================================== the workspace state
  const snapshot = () => ({ S: D.clone(W.S), P: JSON.parse(JSON.stringify(W.P)) });
  function resetPick() {
    Object.assign(W, { evPick: false, evSel: null, evRight: null, evWrong: null, plotting: false, guess: null, cursor: null, answerPt: null, cellPick: false, cellSel: null, cellWrong: null, cellRight: null, cells: null, cellsWrong: null, cellDone: false,
      condSel: null, condRight: null, condWrong: null, arrowRight: null, arrowWrong: null, markRight: null, markWrong: null, tableId: null });
    scene?.clearLabels('hot:');
  }
  function applySetup(su = {}, { isTest = false } = {}) {
    W.setup = su;
    W.S = su.S ? su.S() : LOADS.fixed();
    if (su.burn != null) W.S.burnGal = su.burn;
    W.P = Object.assign(D.perfBlank(), su.P ? JSON.parse(JSON.stringify(su.P)) : {});
    W.P.known = { oat: true, altim: true, wind: true, ...((su.P && su.P.known) || {}) };
    W.sel = su.sel || null; W.bagSel = null; W.emph = null;
    W.hide = isTest ? { trace: true, readouts: true, markers: true, ...(su.hide || {}) } : { ...(su.hide || {}) };
    W.panes = su.panes || null;
    if (W.panes) W.tabs = { left: W.panes[0], right: W.panes[1] };
    W.ruler = su.ruler ?? su.view === 'side'; W.datum = !!su.datum;
    W.cmp = !!su.cmp; W.undo = []; W.flags = {}; W.lastField = null; W.emphList = null;
    resetPick();
    W.base = snapshot();
    if (scene) { scene.ruler(W.ruler); scene.datum(W.datum); }
    if (su.view) setView(su.view);
  }
  function ctx() {
    const c = D.compute(W.S), weight = W.P.kind === 'landing' ? c.landing.w : c.takeoff.w, p = D.perf(W.P, weight);
    let prevC = null, prevP = null;
    if (W.cmp && W.base && (JSON.stringify(W.base.S) !== JSON.stringify(W.S) || JSON.stringify(W.base.P) !== JSON.stringify(W.P))) {
      prevC = D.compute(W.base.S); prevP = D.perf(W.base.P, W.base.P.kind === 'landing' ? prevC.landing.w : prevC.takeoff.w);
    }
    return { W, S: W.S, P: W.P, c, p, weight, prevC, prevP, hide: W.hide, emph: W.emph, sel: W.sel, flags: W.flags };
  }
  const hlStation = () => { if (STATIONS_ON_MODEL.includes(W.sel)) return W.sel; const e = W.emph || ''; if (e === 'seat:pilot') return 'front'; const [k, v] = e.split(':'); if ((k === 'st' || k === 'row') && STATIONS_ON_MODEL.includes(v)) return v; return null; };

  function sync() {
    X = ctx();
    if (W.S.fuelGal <= 14.5) W.flags.lowFuel = true;
    if (scene?.ready) { scene.setLoading({ seats: W.S.seats, bags: W.S.bags, fuelGal: W.S.fuelGal }); scene.highlight(hlStation(), { still: mode === 'test' }); drawLabels(); }
    renderDock(X);
    if (!zoom.hidden) renderZoom();
    updateEditors();
    if (mode === 'study') studyTick();
    if (mode === 'ws') { store.ws = { S: W.S, P: W.P }; saveStore(store); }
    document.body.classList.toggle('trymode', mode === 'try');
    if (mode === 'try') renderTry();
    if (isFallback()) { refreshFallback(); fbSize(); }
  }

  // ---------------------------------------------------------------- labels on the airplane
  const LBL = {
    front: ['Front seats', () => mid('pilot', 'front_passenger', -0.3), 'down'], rear: ['Rear seats', () => mid('rear_left', 'rear_right', -0.3), 'down'],
    b1: ['Area 1', () => scene.anchorPos('baggage_1', 0.42)], b2: ['Area 2', () => scene.anchorPos('baggage_2', 0.42)], fuel: ['Fuel', () => scene.anchorPos('fuel', 0.12)],
  };
  function mid(a, b, dy) { const p = scene.anchorPos(a, dy), q = scene.anchorPos(b, dy); return p && q ? p.add(q).multiplyScalar(0.5) : p || q; }
  function drawLabels() {
    if (!scene?.ready || !X) return;
    const hotQ = mode === 'test' && test?.q.a.kind === 'pick' && test.q.a.on === 'hot', showSt = !hotQ && mode !== 'start';
    for (const [st, [name, at, side]] of Object.entries(LBL)) {
      if (!showSt || (mode === 'try' && st !== 'b1' && st !== 'b2')) { scene.setLabel('st:' + st, null); continue; }
      const w = X.c.rows.find((r) => r.id === st)?.w || 0;
      scene.setLabel('st:' + st, { at, side: side || 'up', button: true, html: `${name}<small>${st === 'fuel' ? fmt(W.S.fuelGal, 0) + ' gal · ' : ''}${fmt(w)} lb</small>`, cls: `${st}${hlStation() === st ? ' sel' : ''}`, onClick: () => stationClick(st), label: `${name}, ${fmt(w)} pounds. Select it.` });
    }
    scene.setLabel('datum', W.datum && showSt ? { at: () => scene.M(0, 1.9, st2z(0)), html: 'Datum<small>station 0: front face of the firewall</small>', cls: 'datum' } : null);
    for (const s of [0, 50, 100, 150]) scene.setLabel('ru:' + s, W.ruler && (W.view === 'side' || W.view === 'profile') && mode !== 'start' ? { at: () => scene.M(0.62, 0.5, st2z(s)), html: `st ${s}`, cls: 'st', side: 'down' } : null);
    if (hotQ) hotspots(); else scene.clearLabels('hot:');
  }
  function hotspots() {
    const a = test.q.a, r = store.run?.ans[test.q.id], right = [].concat(a.right);
    for (const o of a.options) {
      const cls = r ? (right.includes(o.id) ? 'right' : r.given === o.id ? 'wrong' : '') : test.sel === o.id ? 'on' : '';
      scene.setLabel('hot:' + o.id, { at: () => scene.M(...o.at), html: esc(o.label), button: true, side: 'center', cls, onClick: () => { if (!store.run?.ans[test.q.id]) pickChoose(o.id); }, label: `Choice ${o.label}` });
    }
  }
  function onPick(p) {
    if (mode === 'start') return;
    if (mode === 'try') {
      if (p.kind === 'bag' && p.id === 'duffel') { W.bagSel = 'duffel'; return say('Duffel picked up. Now click Baggage Area 1 or 2.'); }
      if (p.kind === 'station' && (p.id === 'b1' || p.id === 'b2')) { W.bagSel = null; return moveBag('duffel', p.id); }
      if (p.kind === 'bag') return say('Here only the 50 lb duffel moves. Click it, or a baggage area.');
      return;
    }
    if (mode === 'test' && test?.q.a.kind === 'pick' && test.q.a.on === 'hot') return;
    if (p.kind === 'bag') {
      const b = W.S.bags.find((x) => x.id === p.id); if (!b) return;
      if (canEdit()) { W.bagSel = p.id; say(`${D.bagName(p.id)} selected. Now click Baggage Area 1 or 2 on the airplane, or use the buttons in the panel.`); renderEditorsOnly(); }
      return select(b.at === 'b1' || b.at === 'b2' ? b.at : W.sel);
    }
    if (p.kind === 'station') {
      return stationClick(p.id);
    }
    if (p.kind === 'seat') { select(p.id === 'pilot' || p.id === 'front' ? 'front' : 'rear'); const inp = panel.querySelector(`[data-seat="${p.id}"]`); if (inp) { inp.focus({ preventScroll: false }); inp.select?.(); } }
  }
  // a station clicked (on the airplane or its label): with a bag picked up, the bag goes there
  function stationClick(st) { if (mode === 'try') { if (st === 'b1' || st === 'b2') { W.bagSel = null; moveBag('duffel', st); } return; } if (W.bagSel && canEdit() && (st === 'b1' || st === 'b2')) { const id = W.bagSel; W.bagSel = null; return moveBag(id, st); } select(st); }
  function select(st) { W.sel = st; W.scrollSel = true; if (W.panes && ['front', 'rear', 'b1', 'b2', 'fuel', 'empty', 'ramp', 'takeoff'].includes(st) && !['ws', 'env', 'lg'].includes(W.tabs.left)) { /* keep the numbers the student chose */ } sync(); }

  // =================================================================== the dock (two figures under the airplane)
  function tabsFor(side) {
    if (!W.panes) return [];
    if (mode === 'ws') return side === 'left' ? WS_LEFT : WS_RIGHT;
    const id = side === 'left' ? W.panes[0] : W.panes[1];
    if (mode === 'test') return [id];
    const fam = FAMS.find((f) => f.left.includes(id) || f.right.includes(id));
    const list = fam ? (fam.left.includes(id) ? fam.left : fam.right) : [];
    return list.includes(id) ? list : [id, ...list];
  }
  const phone = () => innerWidth <= 760;
  function renderDock(x) {
    if (!W.panes || !['study', 'test', 'ws'].includes(mode)) { dock.hidden = true; dock.innerHTML = ''; return; }
    dock.hidden = false;
    const keep = {}; dock.querySelectorAll('.pane').forEach((p) => (keep[p.dataset.slot + ':' + p.dataset.pane] = p.scrollTop));
    const ae = document.activeElement, fk = ae && dock.contains(ae) ? ae.dataset.k || (ae.dataset.cell ? 'cell:' + ae.dataset.cell : null) || ae.dataset.tab || null : null;
    const slot = (side) => {
      const id = W.tabs[side], tabs = [...new Set([...tabsFor(side), id])].filter(Boolean);
      const extra = id === 'env' ? `<button type="button" class="mini" data-envmode>${W.envMode === 'cg' ? 'As moments' : 'As CG'}</button>` : '';
      return `<div class="slot ${side}"><div class="tabs" role="tablist" aria-label="${side === 'left' ? 'Numbers' : 'Pictures'}">${tabs.map((t) => `<button type="button" role="tab" aria-selected="${t === id}" data-tab="${side}:${t}">${PANES[t]}</button>`).join('')}<span class="sp"></span>${extra}<button type="button" class="mini" data-zoom="${id}" title="Open this figure large">Enlarge</button><button type="button" class="mini swap" data-swap>${side === 'left' ? 'Picture' : 'Numbers'}</button></div>
        <div class="pane" data-slot="${side}" data-pane="${id}" role="tabpanel" aria-label="${PANES[id]}">${renderPane(id, x)}</div></div>`;
    };
    dock.innerHTML = slot('left') + slot('right');
    const a = mode === 'test' && test ? test.q.a : null;
    dock.classList.toggle('rfirst', !!a && (a.kind === 'env' || (a.kind === 'pick' && a.on === 'ev' && !!a.options)));
    dock.querySelectorAll('.pane').forEach((p) => { const k = p.dataset.slot + ':' + p.dataset.pane; if (keep[k] != null) p.scrollTop = keep[k]; });
    if (fk) { const el = dock.querySelector(`[data-k="${CSS.escape(fk)}"]`) || (fk.startsWith('cell:') ? dock.querySelector(`[data-cell="${fk.slice(5)}"]`) : null) || dock.querySelector(`[data-tab="${CSS.escape(fk)}"]`); el?.focus({ preventScroll: true }); }
    if (W.scrollSel) { W.scrollSel = false; const r = dock.querySelector('.wst tr.sel'); if (r) { const pn = r.closest('.pane'); if (pn && !phone()) { const top = r.offsetTop - pn.clientHeight / 2; pn.scrollTop = Math.max(0, top); } } }
    if (W.scrollEmph) { W.scrollEmph = false; const r = dock.querySelector('.wst tr.ev, .tnotes.em, .ci.em') || dock.querySelector('.ptab td.right, .ptab caption.em, .ptab tr.used')?.closest('.tabwrap'); if (r && !phone()) { const pn = r.closest('.pane'); if (pn) pn.scrollTop = Math.max(0, r.offsetTop - (r.classList.contains('tabwrap') ? 8 : 40)); } }
    placeDock();
    showUsedColumns(dock);
  }
  // a wide handbook table scrolls sideways: bring the columns in use (the trace, the marked cells) into view
  function showUsedColumns(root) {
    root.querySelectorAll('.tabwrap').forEach((tw) => {
      if (tw.scrollWidth <= tw.clientWidth + 2) return;
      const cells = tw.querySelectorAll('td.hit, td.right, td.wrong, thead th.used, button[aria-pressed="true"]'); if (!cells.length) return;
      let l = Infinity, r = 0; cells.forEach((c) => { const x = c.offsetLeft + (c.tagName === 'BUTTON' ? c.parentElement.offsetLeft : 0); l = Math.min(l, x); r = Math.max(r, x + c.offsetWidth); });
      const head = tw.querySelector('tbody th')?.offsetWidth || 0, sl = tw.scrollLeft;
      if (l - sl < head || r - sl > tw.clientWidth) tw.scrollLeft = Math.max(0, Math.min(l - head - 4, r - tw.clientWidth + 4));
    });
  }
  function placeDock() {
    if (phone() && !panel.hidden && !dock.hidden) { const f = [...panel.children].find((c) => c.classList.contains('foot')); if (dock.parentElement !== panel || dock.nextElementSibling !== f) { if (f) panel.insertBefore(dock, f); else panel.appendChild(dock); } }
    else if (dock.parentElement !== document.body) document.body.appendChild(dock);
  }
  addEventListener('resize', () => placeDock());
  // clicks on any figure (in the dock or the enlarged view)
  function figureClick(e) {
    const t = e.target;
    const tab = t.closest('[data-tab]'); if (tab) { const [side, id] = tab.dataset.tab.split(':'); W.tabs[side] = id; renderDock(X); return; }
    if (t.closest('[data-envmode]')) { W.envMode = W.envMode === 'cg' ? 'moment' : 'cg'; sync(); return; }
    const z = t.closest('[data-zoom]'); if (z) return openZoom(z.dataset.zoom);
    if (t.closest('[data-swap]')) { dock.classList.toggle('solo-right'); return; }
    const cell = t.closest('[data-cell]'); if (cell) return cellChoose(cell.dataset.cell.split(',').map(Number));
    const chk = t.closest('[data-check]'); if (chk) { const k = X.c.checks.find((c) => c.id === chk.dataset.check); if (k) say(`${k.name}: ${k.say}.`); return; }
    const svg = t.closest('svg.envsvg');
    if (W.plotting && svg) return plotAt(svg, e);
    const ev = t.closest('[data-ev]'); if (ev) return evClick(ev.dataset.ev);
  }
  function figureKey(e) {
    const wrap = e.target.closest?.('.envwrap');
    if (W.plotting && wrap && e.target === wrap) {
      const k = e.shiftKey ? 5 : 1, c = W.cursor || (W.cursor = { cg: 41, w: 2200 });
      if (e.key === 'ArrowLeft') c.cg -= 0.1 * k; else if (e.key === 'ArrowRight') c.cg += 0.1 * k; else if (e.key === 'ArrowUp') c.w += 10 * k; else if (e.key === 'ArrowDown') c.w -= 10 * k;
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); placeGuess({ ...c }); return; } else return;
      e.preventDefault(); c.cg = clamp(Math.round(c.cg * 10) / 10, 34, 48); c.w = clamp(c.w, 1500, 2600); renderDock(X); if (!zoom.hidden) renderZoom(); return;
    }
    const ev = e.target.closest?.('[data-ev]');
    if (ev && (e.key === 'Enter' || e.key === ' ') && ev.tagName !== 'BUTTON') { e.preventDefault(); evClick(ev.dataset.ev); }
  }
  dock.addEventListener('click', figureClick); dock.addEventListener('keydown', figureKey);
  zoom.addEventListener('click', (e) => { const b = e.target.closest('[data-z]'); if (b) { const k = b.dataset.z; if (k === 'close') return closeZoom(); W.zoomZ = clamp((W.zoomZ || 1.4) * (k === 'in' ? 1.25 : 0.8), 1, 4); return renderZoom(); } figureClick(e); });
  zoom.addEventListener('keydown', figureKey);
  function plotAt(svg, e) {
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const m = svg.getScreenCTM(); if (!m) return;
    const q = pt.matrixTransform(m.inverse()), r = envFromXY(W.envMode, q.x, q.y);
    placeGuess({ cg: clamp(Math.round(r.cg * 20) / 20, 34, 48), w: clamp(Math.round(r.w / 5) * 5, 1500, 2600) });
  }
  function placeGuess(g) {
    W.guess = { cg: g.cg, w: g.w }; W.cursor = { ...W.guess };
    if (mode === 'test' && test) { test.guess = W.guess; renderTestKeep(); }
    renderDock(X); if (!zoom.hidden) renderZoom();
  }
  function evClick(id) {
    if (W.evPick) return evidence(id);
    if (id.startsWith('row:')) return select(id.slice(4));
    if (id.startsWith('cond:')) { const inp = panel.querySelector(`[data-p="${id.slice(5)}"]`); if (inp) inp.focus(); else say(condSay(id.slice(5))); return; }
    if (id.startsWith('point:')) { const p = id === 'point:landing' ? X.c.landing : X.c.takeoff, z = D.where(p.cg, Math.min(p.w, D.AC.maxTakeoff)); say(`${id === 'point:landing' ? 'Landing' : 'Takeoff'}: ${fmt(p.w, 0)} lb at ${fmt(p.cg, 2)} in. ${z.inside ? `Inside: limits ${fmt(z.fwd, 2)} to ${fmt(z.aft, 1)} in at this weight.` : 'Outside the envelope.'}`); return; }
    if (id.startsWith('lim:')) { say({ fwd: 'Forward limit: 35.0 in up to 1,950 lb, then a straight line to 41.0 in at 2,550 lb (TCDS 3A12).', aft: 'Aft limit: 47.3 in at every weight (TCDS 3A12).', top: 'Maximum weight: 2,550 lb (TCDS 3A12).' }[id.slice(4)]); }
  }
  const condSay = (k) => ({ pa: 'Pressure altitude = elevation + (29.92 − altimeter setting) × 1,000 ft.', isa: 'Standard temperature: 15 °C at sea level, 2 °C cooler for every 1,000 ft.', da: 'Density altitude: pressure altitude corrected for the temperature.' })[k] || '';

  // =================================================================== the enlarged figure
  function openZoom(id) { W.zoomId = id; W.zoomZ = W.zoomZ || 1.4; zoom.hidden = false; renderZoom(); zoom.querySelector('[data-z=close]')?.focus(); }
  function renderZoom() { if (!X) return; const id = W.zoomId; zoom.innerHTML = `<div class="zh"><b>${PANES[id]}</b><button type="button" data-z="out" aria-label="Smaller">−</button><button type="button" data-z="in" aria-label="Larger">+</button><button type="button" data-z="close">Close</button></div><div class="zb"><div class="zin" style="--z:${W.zoomZ}">${renderPane(id, X)}</div></div>`; }
  function closeZoom() { zoom.hidden = true; zoom.innerHTML = ''; dock.querySelector(`[data-zoom="${W.zoomId}"]`)?.focus(); }

  // =================================================================== the panel
  function setPanel(html) {
    const ae = document.activeElement, fid = ae && panel.contains(ae) ? ae.id || (ae.dataset.act ? 'act:' + ae.dataset.act : null) : null, sel = ae?.selectionStart;
    if (dock.parentElement === panel) document.body.appendChild(dock);
    panel.innerHTML = html; panel.hidden = false; start.hidden = true; panel.classList.remove('trying');
    placeDock();
    if (fid) { const el = fid.startsWith('act:') ? panel.querySelector(`[data-act="${fid.slice(4)}"]`) : panel.querySelector('#' + CSS.escape(fid)); if (el && !el.disabled) { el.focus({ preventScroll: true }); if (sel != null && el.setSelectionRange && el.type === 'text') try { el.setSelectionRange(sel, sel); } catch { /* number inputs */ } } }
  }
  const terms = (t) => esc(t).replace(/\{(\w+)\}/g, (m, k) => (TERMS[k] ? `<button type="button" class="term" data-term="${k}">${esc(TERMS[k].t)}</button>` : m));
  const srcHTML = (keys) => keys.map((k) => { const s = D.SRC[k]; if (!s) return ''; const f = s.status === 'transcribed' ? '<span class="flag">transcribed</span>' : s.status === 'course' ? '<span class="flag">course figure</span>' : '<span class="flag v">verified</span>'; return `${s.link ? `<a href="${s.link}" target="_blank" rel="noopener">${esc(s.short)}</a>` : esc(s.short)} ${f}`; }).join(' · ');

  // ---------------------------------------------------------------- the editors (loading and conditions)
  const canEdit = () => mode === 'ws' || (mode === 'study' && cur && editorsOn());
  function editorsOn() {
    const s = cur?.step, st = cur?.st; if (!s) return false;
    if (s.k === 'see' && s.task) return s.task.edit !== false;
    if (s.k === 'predict' && st.pred != null) return true;
    return false;
  }
  function editorsHTML(force) {
    if (!force && !editorsOn()) return '';
    const panes = W.panes || [], wb = mode === 'ws' || panes.some((p) => ['ws', 'env', 'lg'].includes(p)), pf = mode === 'ws' || panes.some((p) => ['cond', 'table', 'rwy', 'da', 'climb'].includes(p));
    return (wb ? loadEditorHTML() : '') + (pf ? condEditorHTML() : '') + `<div class="row undorow"><button type="button" data-act="undo" ${W.undo.length ? '' : 'disabled'}>Undo</button><button type="button" data-act="pin">Compare from here</button>${mode === 'ws' ? '<button type="button" data-act="wsreset">Start again</button>' : ''}</div>`;
  }
  function loadEditorHTML() {
    const S = W.S;
    const seat = (id, name) => `<div class="row"><label for="ed-${id}">${name}</label><input type="number" id="ed-${id}" data-seat="${id}" min="0" max="400" step="5" value="${S.seats[id]}"><span class="unit">lb</span></div>`;
    const bag = (b) => { const sb = S.bags.find((x) => x.id === b.id); return `<div class="row bagrow${W.bagSel === b.id ? ' bsel' : ''}"><label for="ed-bag-${b.id}">${b.name}</label><input type="number" id="ed-bag-${b.id}" data-baglb="${b.id}" min="0" max="150" step="5" value="${sb.lb}"><span class="unit">lb</span><div class="seg" role="group" aria-label="Where the ${b.name.toLowerCase()} goes">${[['ramp', 'Not loaded'], ['b1', 'Area 1'], ['b2', 'Area 2']].map(([a, t]) => `<button type="button" data-bagat="${b.id}:${a}" aria-pressed="${sb.at === a}">${t}</button>`).join('')}</div></div>`; };
    return `<div class="editor" id="ed-load"><h4>Load the airplane</h4>${mode === 'ws' ? `<div class="row"><span class="lab">Empty weight record</span><div class="seg" role="group" aria-label="Empty weight record">${[['course', 'Course airplane'], ['sample', 'Handbook sample']].map(([k, t]) => `<button type="button" data-rec="${k}" aria-pressed="${S.record === k}">${t}</button>`).join('')}</div></div>` : ''}
      ${seat('pilot', 'Pilot')}${seat('front', 'Front passenger')}${seat('rearL', 'Rear left')}${seat('rearR', 'Rear right')}
      <h4>Bags</h4>${D.BAGS.map(bag).join('')}
      <h4>Fuel</h4><div class="row"><label for="ed-fuel">At engine start</label><input type="range" id="ed-fuel" data-fuel min="0" max="53" step="1" value="${S.fuelGal}"><output id="o-fuel">${fmt(S.fuelGal)} gal</output></div>
      <div class="row"><label for="ed-burn">Used before landing</label><input type="range" id="ed-burn" data-burn min="0" max="${burnMax()}" step="0.5" value="${S.burnGal}"><output id="o-burn">${fmt(S.burnGal, 1)} gal</output></div></div>`;
  }
  const burnMax = () => Math.max(0, W.S.fuelGal - D.AC.taxiLb / D.AC.fuelLbPerGal).toFixed(1);
  function condEditorHTML() {
    const P = W.P;
    const num = (k, name, step, unit, min, max) => `<div class="row"><label for="ec-${k}">${name}</label><input type="number" id="ec-${k}" data-p="${k}" step="${step}" min="${min}" max="${max}" value="${P[k]}"><span class="unit">${unit}</span></div>`;
    const seg = (k, opts, name) => `<div class="row"><span class="lab">${name}</span><div class="seg" role="group" aria-label="${name}">${opts.map(([v, t]) => `<button type="button" data-pset="${k}:${v}" aria-pressed="${String(P[k]) === String(v)}">${t}</button>`).join('')}</div></div>`;
    return `<div class="editor" id="ed-cond"><h4>The day</h4>${seg('kind', [['takeoff', 'Takeoff'], ['landing', 'Landing']], 'Planning')}
      ${num('elev', 'Field elevation', 100, 'ft', 0, 9000)}${num('altim', 'Altimeter setting', 0.01, 'inHg', 28.5, 31)}${num('oat', 'Temperature', 1, '°C', -20, 50)}${num('wind', 'Wind (+ head, − tail)', 1, 'kt', -15, 30)}
      ${seg('grass', [[false, 'Paved'], [true, 'Dry grass']], 'Surface')}${num('rwy', 'Runway available', 100, 'ft', 800, 9000)}${seg('obstacle', [[true, 'Yes'], [false, 'No']], '50 ft obstacle')}
      <div class="row"><label for="ec-margin">Planning margin</label><input type="number" id="ec-margin" data-pm step="5" min="0" max="100" value="${Math.round(P.margin * 100)}"><span class="unit">%</span></div>
      <details><summary>Reported values</summary>${['oat', 'altim', 'wind'].map((k) => `<label class="chk"><input type="checkbox" data-known="${k}" ${P.known?.[k] !== false ? 'checked' : ''}> ${{ oat: 'Temperature', altim: 'Altimeter setting', wind: 'Wind' }[k]} reported</label>`).join('')}</details></div>`;
  }
  function updateEditors() {
    const ae = document.activeElement, S = W.S, P = W.P;
    const setv = (el, v) => { if (el && el !== ae && String(el.value) !== String(v)) el.value = v; };
    panel.querySelectorAll('[data-seat]').forEach((el) => setv(el, S.seats[el.dataset.seat]));
    panel.querySelectorAll('[data-baglb]').forEach((el) => setv(el, S.bags.find((b) => b.id === el.dataset.baglb).lb));
    panel.querySelectorAll('[data-bagat]').forEach((el) => { const [id, a] = el.dataset.bagat.split(':'); el.setAttribute('aria-pressed', String(S.bags.find((b) => b.id === id).at === a)); });
    panel.querySelectorAll('.bagrow').forEach((el) => el.classList.toggle('bsel', !!W.bagSel && !!el.querySelector(`[data-baglb="${W.bagSel}"]`)));
    panel.querySelectorAll('[data-rec]').forEach((el) => el.setAttribute('aria-pressed', String(S.record === el.dataset.rec)));
    const f = panel.querySelector('[data-fuel]'); setv(f, S.fuelGal); const of = panel.querySelector('#o-fuel'); if (of) of.textContent = `${fmt(S.fuelGal)} gal`;
    const b = panel.querySelector('[data-burn]'); if (b) { b.max = burnMax(); setv(b, S.burnGal); } const ob = panel.querySelector('#o-burn'); if (ob) ob.textContent = `${fmt(S.burnGal, 1)} gal`;
    panel.querySelectorAll('[data-p]').forEach((el) => setv(el, P[el.dataset.p]));
    const pm = panel.querySelector('[data-pm]'); setv(pm, Math.round(P.margin * 100));
    panel.querySelectorAll('[data-pset]').forEach((el) => { const [k, v] = el.dataset.pset.split(':'); el.setAttribute('aria-pressed', String(String(P[k]) === v)); });
    panel.querySelectorAll('[data-known]').forEach((el) => { el.checked = P.known?.[el.dataset.known] !== false; });
    const u = panel.querySelector('[data-act=undo]'); if (u) u.disabled = !W.undo.length;
  }
  function renderEditorsOnly() { updateEditors(); }
  function pushUndo(field) { const now = performance.now(); if (field !== W.lastField || now - (W.lastT || 0) > 1500) { W.undo.push(snapshot()); if (W.undo.length > 60) W.undo.shift(); } W.lastField = field; W.lastT = now; }
  function edit(field, fn) { pushUndo(field); fn(); sync(); }
  function moveBag(id, at) {
    const b = W.S.bags.find((x) => x.id === id); if (!b || b.at === at) return;
    edit('bagat:' + id, () => { b.at = at; if (at !== 'ramp' && !(b.lb > 0)) b.lb = id === 'duffel' ? 50 : 20; });
    W.lastField = null; if (at !== 'ramp') select(at);
  }
  function undo() {
    const s = W.undo.pop(); if (!s) return; W.S = s.S; W.P = s.P; W.lastField = null;
    if (W.flags.lowFuel) W.flags.undo = true;
    sync(); say('Undone.');
  }

  // =================================================================== panel events
  panel.addEventListener('input', (e) => {
    const t = e.target, d = t.dataset;
    if (d.seat != null) { const v = parseNum(t.value); if (v != null) edit('seat:' + d.seat, () => (W.S.seats[d.seat] = clamp(v, 0, 400))); return; }
    if (d.baglb != null) { const v = parseNum(t.value); if (v != null) edit('bag:' + d.baglb, () => (W.S.bags.find((b) => b.id === d.baglb).lb = clamp(v, 0, 150))); return; }
    if (d.fuel != null) { edit('fuel', () => { W.S.fuelGal = +t.value; W.S.burnGal = Math.min(W.S.burnGal, +burnMax()); }); return; }
    if (d.burn != null) { edit('burn', () => (W.S.burnGal = +t.value)); return; }
    if (d.p != null) { const v = parseNum(t.value); if (v != null) edit('p:' + d.p, () => (W.P[d.p] = v)); return; }
    if (d.pm != null) { const v = parseNum(t.value); if (v != null) edit('pm', () => (W.P.margin = clamp(v, 0, 200) / 100)); return; }
    if (d.known != null) { edit('known', () => (W.P.known = { ...W.P.known, [d.known]: t.checked })); return; }
    if (t.id === 'ans' && cur) cur.st.typed = t.value;
    if (t.id === 'tans' && test) { test.typed = t.value; const sb = panel.querySelector('[data-act=submit]'); if (sb) sb.disabled = parseNum(t.value) == null; }
  });
  panel.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    if (e.target.id === 'ans') { e.preventDefault(); act('check'); }
    if (e.target.id === 'tans') { e.preventDefault(); if (parseNum(test?.typed) != null) grade(); }
  });
  panel.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t || t.disabled) return; const d = t.dataset;
    if (d.act) return act(d.act, t);
    if (d.bagat) { const [id, at] = d.bagat.split(':'); return moveBag(id, at); }
    if (d.tryat) { W.bagSel = null; return moveBag('duffel', d.tryat); }
    if (d.rec) return edit('rec', () => (W.S.record = d.rec));
    if (d.pset) { const [k, v] = d.pset.split(':'); return edit('pset:' + k, () => (W.P[k] = v === 'true' ? true : v === 'false' ? false : v)); }
    if (d.term) { if (cur && !cur.st.extra.includes(d.term) && !(cur.step.terms || []).includes(d.term)) cur.st.extra.push(d.term); return renderStudy(); }
    if (d.step != null) return goStep(+d.step);
    if (d.calc != null) return calcChoose(+d.calc);
    if (d.pred != null) return predChoose(+d.pred);
    if (d.judge != null) return judgeChoose(+d.judge);
    if (d.open) return openLesson(d.open, store.lessons?.[d.open]?.at || 0);
    if (d.tch != null) return testChoose(+d.tch);
    if (d.tpick) return pickChoose(d.tpick);
    if (d.ref) return goStudyRef(d.ref);
    if (d.go) return route(d.go);
  });
  start.addEventListener('click', (e) => { const t = e.target.closest('[data-go]'); if (t) go(t.dataset.go); });
  function act(a) {
    if (a === 'undo') return undo();
    if (a === 'pin') { W.base = snapshot(); W.cmp = true; sync(); return say('Comparing from here: the hollow point, the crossed-out numbers and the faint runway marks show this version.'); }
    if (a === 'wsreset') { applySetup(WS_SETUP()); sync(); return renderWs(); }
    if (a === 'book') return openBook(bookFor());
    if (a === 'menu') return go('study');
    if (a === 'home') return go('');
    if (a === 'next') return nextStep();
    if (a === 'prev') return prevStep();
    if (a === 'check') return studyCheck();
    if (a === 'clue') { cur.st.clues = Math.min((cur.st.clues || 0) + 1, cur.step.clues.length); return renderStudy(); }
    if (a === 'show') { cur.st.shown = true; return renderStudy(); }
    if (a === 'fresh') return freshSolo();
    if (a === 'backtest') return go('test');
    if (a === 'submit') return grade();
    if (a === 'tnext') return testNext();
    if (a === 'tresume') return showQuestion();
    if (a === 'tfull') return startTest('full');
    if (a === 'tquick') return startTest('quick');
    if (a === 'quit') return go('test');
    if (a === 'ws') return go('workspace');
    if (a === 'test') return go('test');
    if (a === 'tryws') return tryToWorkspace();
    if (a === 'wsfromtry') { const S = W.carry; W.carry = null; if (S) { pushUndo('fromtry'); W.S = D.clone(S); W.base = snapshot(); sync(); renderWs(); say('The duffel exercise’s loading is in the workspace now. Undo puts your saved loading back.'); } return; }
  }

  // =================================================================== start, menu, workspace
  function showStart() {
    mode = 'start'; cur = null; test = null; panel.hidden = true; dock.hidden = true; closeBook(true); W.panes = null;
    applySetup({ S: LOADS.core, view: 'exterior' }); W.panes = null;
    const done = stepsDone(), run = store.run;
    start.innerHTML = `<figure class="app-cover" style="--sky:#FF8244"><img src="../assets/home/sec-performance-s.webp" srcset="../assets/home/sec-performance-s.webp 560w, ../assets/home/sec-performance.webp 1120w" sizes="440px" width="560" height="350" alt=""></figure><span class="app-kick">Section 5</span><h2 id="start-h">Weight, Balance and Performance</h2>
      <p>The Cessna 172S is parked on the ramp with its loads beside it: four people, three bags and the fuel. Load it and check the balance, then work out whether today’s runway is long enough, and what to change when it is not.</p>
      <div class="ch"><button type="button" class="primary" data-go="study">Study<small>8 skills · ${done} of ${STEPS_TOTAL} steps done</small></button><button type="button" data-go="test">Test<small>${run ? `continue: question ${run.i + 1} of ${run.ids.length}` : `50 scored questions${store.best?.full != null ? ` · best ${Math.round(store.best.full * 100)}%` : ''}`}</small></button></div>
      <button type="button" class="ws" data-go="workspace">Open the loading workspace</button>
      <button type="button" class="ws try" data-go="try">Try it: move the 50 lb duffel forward</button>`;
    start.hidden = false; sync();
  }
  function stepsDone() { return LESSONS.reduce((s, L) => s + (store.lessons?.[L.id]?.done?.length || 0), 0); }
  function showMenu() {
    mode = 'menu'; cur = null; test = null; closeBook(true); W.panes = null; dock.hidden = true;
    applySetup({ S: LOADS.core, view: 'exterior' }); W.panes = null;
    const last = store.lastStudy, nextL = LESSONS.find((L) => (store.lessons?.[L.id]?.done?.length || 0) < L.steps.length), all = !nextL;
    setPanel(`<div class="phead"><p class="eyebrow">Section 5 · Study</p><div class="pbtns"><button type="button" data-act="book">Handbook</button><button type="button" data-act="home">Home</button></div></div>
      <h2>Eight skills, in the order a departure is planned</h2>
      <p>Each skill has a worked example (tap any number to see where it comes from), a guided attempt with clues, an attempt on your own with fresh values, and a question about what the answer means. The last skill puts it all together.</p>
      ${last ? `<p><button type="button" class="primary" data-ref="${last}">Continue where you left off</button></p>` : ''}
      <ol class="lessons">${LESSONS.map((L) => { const d = store.lessons?.[L.id]?.done?.length || 0, all = d >= L.steps.length; return `<li><button type="button" data-open="${L.id}" class="${all ? 'done' : ''}"><i>${L.n}</i><span>${esc(L.title)}<br><small>${esc(L.intro)}</small></span><small>${all ? 'Done' : `${d}/${L.steps.length}`}</small></button></li>`; }).join('')}</ol>
      <div class="foot"><button type="button" data-act="ws">Workspace</button><button type="button"${all ? ' class="primary"' : ''} data-act="test">Test</button>${!all && !last ? `<button type="button" class="primary" data-open="${nextL.id}">Start skill ${nextL.n}</button>` : ''}</div>`);
    sync();
  }
  const WS_SETUP = () => ({ S: LOADS.core, P: { elev: 4500, altim: 29.82, oat: 30, kind: 'takeoff', rwy: 3800, obstacle: true, margin: 0.5 }, view: 'side', panes: ['ws', 'env'], ruler: true });
  function showWs() {
    mode = 'ws'; cur = null; test = null; closeBook(true);
    applySetup(WS_SETUP());
    if (store.ws?.S && store.ws?.P) { try { W.S = Object.assign(D.blank(), store.ws.S); W.P = Object.assign(D.perfBlank(), store.ws.P); W.base = snapshot(); } catch { /* keep the default */ } }
    W.carry = W.tryCarry || null; W.tryCarry = null;
    W.cmp = true; renderWs(); sync();
  }
  // the workspace exactly as a first visit would set it up (a saved copy of it holds nothing of the student's)
  function wsIsDefault(ws) {
    if (!ws?.S || !ws?.P) return true;
    const P = Object.assign(D.perfBlank(), JSON.parse(JSON.stringify(WS_SETUP().P))); P.known = { oat: true, altim: true, wind: true };
    return JSON.stringify(ws.S) === JSON.stringify(LOADS.core()) && JSON.stringify(ws.P) === JSON.stringify(P);
  }
  function tryToWorkspace() {
    const S = D.clone(W.S);
    if (wsIsDefault(store.ws)) { const P = Object.assign(D.perfBlank(), JSON.parse(JSON.stringify(WS_SETUP().P))); P.known = { oat: true, altim: true, wind: true }; store.ws = { S, P }; saveStore(store); W.tryCarry = null; }
    else W.tryCarry = S;   // the student's own saved loading stays; the workspace offers this one beside it
    go('workspace');
  }
  function renderWs() {
    setPanel(`<div class="phead"><p class="eyebrow">Section 5 · Workspace</p><div class="pbtns"><button type="button" data-act="book">Handbook</button><button type="button" data-act="home">Home</button></div></div>
      <h2>Load it, check it, plan the takeoff</h2>
      <p>Click a person, a bag or a baggage area on the airplane, or type exact values here. The worksheet, the CG graph, the conditions, the handbook table and the runway all follow. Press <b>Compare from here</b> to keep a version to compare with; <b>Undo</b> goes back one change.</p>
      ${W.carry ? `<div class="carry" role="status"><p>This is <b>your saved loading</b> from an earlier visit, kept as it was. The duffel exercise didn’t change it.</p><button type="button" data-act="wsfromtry">Use the duffel exercise’s loading instead</button></div>` : ''}
      ${editorsHTML(true)}
      <p class="src">Limits: ${srcHTML(['tcds'])}. Arms: ${srcHTML(['ws'])}. Tables: ${srcHTML(['perf', 'notes'])}. The course airplane’s empty weight is made up: use your own airplane’s record.</p>
      <div class="foot"><button type="button" data-act="menu">Study</button><button type="button" class="primary" data-act="test">Test</button></div>`);
  }

  // =================================================================== the guided first view: move the duffel (#try)
  // One instruction, the bag, both baggage areas, the takeoff weight, the CG and the envelope together. The loading is
  // the course loading (the homepage preview shows the same one); nothing here is saved, so a test in progress or a
  // saved workspace stays exactly as it was.
  function showTry() {
    mode = 'try'; cur = null; test = null; closeBook(true); start.hidden = true; dock.hidden = true;
    applySetup({ S: LOADS.core, view: 'side', ruler: false }); W.panes = null; W.cmp = true; W.bagSel = null;
    sync();
  }
  function tryText(c, b) {
    const d = W.S.bags.find((x) => x.id === 'duffel'), dm = b.takeoff.m - c.takeoff.m, dcg = b.takeoff.cg - c.takeoff.cg;
    if (d.at === 'b2' || Math.abs(dcg) < 1e-6) return null;
    const z = D.where(c.takeoff.cg, Math.min(c.takeoff.w, D.AC.maxTakeoff));
    return `The duffel’s ${fmt(d.lb)} lb now sits ${fmt(D.ST.b2.arm - D.ST.b1.arm)} in further forward (arm ${fmt(D.ST.b1.arm)} instead of ${fmt(D.ST.b2.arm)}), so the total moment fell by ${fmt(dm, 0)} lb-in while the weight stayed ${fmt(c.takeoff.w, 0)} lb: the CG moved ${fmt(dcg, 2)} in forward, from ${fmt(b.takeoff.cg, 2)} to ${fmt(c.takeoff.cg, 2)} in, ${z.inside ? `inside the ${fmt(D.AC.aft, 1)} in aft limit` : 'still outside the envelope'}.`;
  }
  function renderTry() {
    const c = X.c, b = D.compute(W.base.S), d = W.S.bags.find((x) => x.id === 'duffel'), z = D.where(c.takeoff.cg, Math.min(c.takeoff.w, D.AC.maxTakeoff));
    const why = tryText(c, b), chip = z.inside ? '<em class="chip in">Inside limit</em>' : '<em class="chip out">Outside limit</em>';
    const btn = (st, name) => `<button type="button" id="try-${st}" data-tryat="${st}" aria-pressed="${d.at === st}">${name}<small>arm ${fmt(D.ST[st].arm)} in · ${st === 'b1' ? 'station 82 to 108' : 'station 108 to 142'}</small></button>`;
    setPanel(`<div class="phead"><p class="eyebrow">Section 5 · Try it</p><div class="pbtns"><button type="button" data-act="home">Section 5</button></div></div>
      <h2 id="try-h">Move the 50 lb duffel forward. What changes?</h2>
      <div class="tryread"><div><small>Takeoff weight</small><b id="try-w">${fmt(c.takeoff.w, 0)} lb</b></div><div><small>Center of gravity</small><b id="try-cg">${fmt(c.takeoff.cg, 2)} in</b>${chip}</div></div>
      <div class="trybtns" role="group" aria-label="Where the 50 lb duffel rides">${btn('b1', 'Baggage Area 1')}${btn('b2', 'Baggage Area 2')}</div>
      ${why ? `<p class="trysay" id="try-say">${esc(why)}</p>` : `<p class="tryhint">${isFallback() ? 'Click a baggage area on the picture, or use the two buttons.' : 'Click the duffel on the airplane, then a baggage area, or use the two buttons.'}</p>`}
      <div class="trygraph" aria-label="CG envelope">${renderPane('env', X)}</div>
      <div class="foot"><button type="button" data-act="undo" ${W.undo.length ? '' : 'disabled'}>Undo</button><button type="button" class="primary" data-act="tryws">Open full workspace</button></div>`);
    panel.classList.add('trying');
  }

  // =================================================================== the 2D picture when there is no 3D
  // A capture of Section 5's own side cutaway (assets/wb/side.webp, made by capture-wb-side.cjs) with the duffel drawn
  // where the loading puts it; the baggage areas are buttons, so the try view works the same way without 3D.
  const PIC = '../assets/wb/';
  const pc = (v, of) => `${(Math.round((v / of) * 1000) / 10)}%`;
  function sidePicHTML({ duffelAt = 'b2', areas = 'move', marks = null, ruler = false, note = '' } = {}) {
    const I = SIDE, d = I.duffel, k = I.backpack, pos = d[duffelAt] || null;
    const area = (st, at) => {
      const lab = st === 'b1' ? 'Area 1' : 'Area 2', m = marks?.[st];
      if (areas === 'move') return `<button type="button" class="fbarea ${st}${duffelAt === st ? ' on' : ''}" data-fbst="${st}" style="left:${pc(at[0], I.w)};top:${pc(at[1], I.h)}" aria-pressed="${duffelAt === st}"><span class="lg">Baggage </span>${lab}</button>`;
      if (areas === 'pick') return `<button type="button" class="fbarea ${st}${m ? ' ' + m : ''}" data-fbpick="${st}" style="left:${pc(at[0], I.w)};top:${pc(at[1], I.h)}">${lab}</button>`;
      return `<span class="fbarea ${st}" style="left:${pc(at[0], I.w)};top:${pc(at[1], I.h)}">${lab}</span>`;
    };
    let scale = '';
    if (ruler) { for (const st of [0, 50, 100, 108, 150]) { const x = I.st0[0] + st * I.pxPerIn; scale += `<span class="fbst${st === 108 ? ' b' : ''}" style="left:${pc(x, I.w)};top:${pc(I.st0[1] - 6, I.h)}">${st === 108 ? '108' : 'st ' + st}</span>`; } }
    return `<figure class="fbside"><div class="fbpic" style="aspect-ratio:${I.w} / ${I.h}"><img src="${PIC}side.webp" alt="Side cutaway of the Cessna 172S: front seats, rear seats, Baggage Area 1 behind them and Baggage Area 2 at the back." width="${I.w}" height="${I.h}">
      ${pos ? `<img class="fbbag" src="${PIC}duffel.webp" alt="The 50 lb duffel, in Baggage ${duffelAt === 'b1' ? 'Area 1' : 'Area 2'}" style="left:${pc(pos[0], I.w)};top:${pc(pos[1], I.h)};width:${pc(d.w, I.w)}">` : ''}
      <img class="fbbag" src="${PIC}backpack.webp" alt="" style="left:${pc(k.at[0], I.w)};top:${pc(k.at[1], I.h)};width:${pc(k.w, I.w)}">
      ${area('b1', I.area1)}${area('b2', I.area2)}${scale}</div>${note ? `<figcaption>${note}</figcaption>` : ''}</figure>`;
  }
  function fbKey() {
    const d = W.S.bags.find((x) => x.id === 'duffel'), q = mode === 'test' && test ? test.q : null, r = q ? store.run?.ans[q.id] : null;
    return [mode, d?.at, q?.id, test?.sel, r ? r.given : '', cur?.L?.id, cur?.si].join('|');
  }
  function fbAlt(box) {
    const key = fbKey(); if (box.dataset.key === key) return; box.dataset.key = key;
    const q = mode === 'test' && test ? test.q : null, a = q?.a;
    if (mode === 'try') { box.innerHTML = sidePicHTML({ duffelAt: W.S.bags.find((x) => x.id === 'duffel').at, areas: 'move', note: 'Section 5’s own side cutaway, as a picture. Click Baggage Area 1 or Area 2 to move the duffel there.' }); return; }
    if (a?.kind === 'pick' && a.on === 'hot') {
      const r = store.run?.ans[q.id], right = [].concat(a.right), mark = (id) => (r ? (right.includes(id) ? 'right' : r.given === id ? 'wrong' : '') : test.sel === id ? 'on' : '');
      if (q.setup?.view === 'profile') { box.innerHTML = profilePicHTML(a.options, mark); return; }
      box.innerHTML = sidePicHTML({ duffelAt: null, areas: 'pick', marks: { b1: mark('b1'), b2: mark('b2') }, ruler: !!q.setup?.ruler, note: 'The baggage areas on Section 5’s side cutaway (this picture carries the course loading; the question’s own loads don’t matter here). Click the area to choose it.' });
      return;
    }
    box.innerHTML = `<div class="fb-card"><p>Everything in this section works without the 3D airplane: the worksheet, the CG graph, the handbook tables and every question. To change a load, type it in the panel under <b>Load the airplane</b>.</p></div>${mode === 'start' || mode === 'menu' || mode === 'testmenu' || mode === 'results' ? sidePicHTML({ duffelAt: 'b2', areas: 'show', note: 'The course loading, seen from the side: pilot, two rear passengers, the backpack in Area 1 and the duffel in Area 2.' }) : ''}`;
  }
  function profilePicHTML(options, mark) {
    const P = SIDE.profile; if (!P) return '<div class="fb-card fb-need"><p>This question needs the 3D airplane to show where its choices are.</p></div>';
    return `<figure class="fbside"><div class="fbpic" style="aspect-ratio:${P.w} / ${P.h}"><img src="${PIC}profile.webp" alt="The Cessna 172S from the side, with five lettered places marked: A to E." width="${P.w}" height="${P.h}">
      ${options.map((o) => { const at = P.spots[o.id]; return at ? `<button type="button" class="fbspot ${mark(o.id)}" data-fbpick="${o.id}" style="left:${pc(at[0], P.w)};top:${pc(at[1], P.h)}" aria-label="Choice ${o.label}">${o.label}</button>` : ''; }).join('')}</div>
      <figcaption>Section 5’s side view of the airplane, as a picture. Click a letter to choose it.</figcaption></figure>`;
  }
  function fbSize() { const el = document.getElementById('fb3d'); if (el) document.documentElement.style.setProperty('--fbh', Math.ceil(el.getBoundingClientRect().height) + 'px'); }
  addEventListener('resize', () => { if (isFallback()) fbSize(); });
  document.addEventListener('click', (e) => {
    const t = e.target.closest('#fb3d [data-fbst], #fb3d [data-fbpick]'); if (!t) return;
    if (t.dataset.fbst && mode === 'try') return moveBag('duffel', t.dataset.fbst);
    if (t.dataset.fbpick && mode === 'test' && test && !store.run?.ans[test.q.id]) return pickChoose(t.dataset.fbpick);
  });

  // =================================================================== Study
  function openLesson(id, si = 0, { fromTest = false } = {}) {
    const L = lesson(id); if (!L) return showMenu();
    mode = 'study'; test = null; closeBook(true);
    cur = { L, si: clamp(si, 0, L.steps.length - 1), fromTest: fromTest || (cur?.fromTest && cur.L.id === id) };
    enterStep();
  }
  function enterStep() {
    const L = cur.L, s = L.steps[cur.si];
    cur.step = s; cur.st = { extra: [], typed: '', tries: 0, clues: 0, order: shuffle(s.choices ? s.choices.map((_, i) => i) : []), picked: [] };
    if (s.k === 'solo') { cur.st.seed = (Math.random() * 1e9) | 0; cur.st.gen = s.gen(D.seeded(cur.st.seed)); applySetup(cur.st.gen.setup); }
    else applySetup(s.setup || {});
    if (s.k === 'evidence') W.evPick = true;
    if (s.k === 'see' && s.task?.cmp) W.cmp = true;
    if (s.k === 'predict' && s.task?.cmp) W.cmp = true;
    if ((s.k === 'see' && !s.task) || s.k === 'worked') markDone();
    store.lastStudy = `${L.id}/${cur.si}`; store.lessons = store.lessons || {}; store.lessons[L.id] = store.lessons[L.id] || { done: [] }; store.lessons[L.id].at = cur.si; saveStore(store);
    history.replaceState(null, '', `#study/${L.id}/${cur.si}`);
    renderStudy(); sync(); panel.scrollTop = 0;
  }
  function markDone() { const L = cur.L; store.lessons = store.lessons || {}; const e = store.lessons[L.id] = store.lessons[L.id] || { done: [] }; if (!e.done.includes(cur.si)) e.done.push(cur.si); saveStore(store); }
  function goStep(i) { cur.si = i; enterStep(); }
  function nextStep() {
    if (cur.si + 1 < cur.L.steps.length) return goStep(cur.si + 1);
    const k = LESSONS.indexOf(cur.L); if (k + 1 < LESSONS.length) return openLesson(LESSONS[k + 1].id, 0);
    return showMenu();
  }
  function prevStep() { if (cur.si > 0) return goStep(cur.si - 1); const k = LESSONS.indexOf(cur.L); if (k > 0) openLesson(LESSONS[k - 1].id, LESSONS[k - 1].steps.length - 1); }
  function freshSolo() { cur.st = { ...cur.st, typed: '', tries: 0, right: false, msg: '', shown: false, seed: (Math.random() * 1e9) | 0 }; cur.st.gen = cur.step.gen(D.seeded(cur.st.seed)); applySetup(cur.st.gen.setup); renderStudy(); sync(); }
  function bookFor() {
    if (mode === 'study' && cur) return 'psg:' + (LESSON_BOOK[cur.L.id] || 'phak-terms');
    if (mode === 'test' && test) { const a = test.q.a; if (a.kind === 'cell' || a.tab) return 'toc'; return 'toc'; }
    return 'toc';
  }

  function renderStudy() {
    if (mode !== 'study' || !cur) return;
    const L = cur.L, s = cur.step, st = cur.st, i = cur.si, doneSet = new Set(store.lessons?.[L.id]?.done || []);
    let h = `<div class="phead"><p class="eyebrow">Study · Skill ${L.n} of ${LESSONS.length}: ${esc(L.title)}</p><div class="pbtns">${cur.fromTest ? '<button type="button" data-act="backtest">Back to the test</button>' : ''}<button type="button" data-act="book">Handbook</button><button type="button" data-act="menu">All skills</button></div></div>`;
    h += `<ol class="steps" aria-label="Steps of this skill">${L.steps.map((x, k) => `<li><button type="button" data-step="${k}" class="${k === i ? 'now' : doneSet.has(k) ? 'done' : ''}" aria-label="Step ${k + 1}: ${esc(x.title)}${doneSet.has(k) ? ', done' : ''}" ${k === i ? 'aria-current="step"' : ''}>${k + 1}</button></li>`).join('')}</ol>`;
    h += `<span class="tag ${L.final ? 'final' : s.k}">${L.final ? 'Departure decision · ' : ''}${KIND[s.k]}</span><h2>${esc(s.title)}</h2>`;
    if (i === 0) h += `<p class="intro">${esc(L.intro)}</p>`;
    if (s.body) h += `<div class="body"><p>${terms(s.body)}</p></div>`;
    const defs = [...(s.terms || []), ...st.extra];
    if (defs.length) h += `<div class="defs" aria-label="Terms">${defs.map((k) => `<p><b>${esc(TERMS[k].t)}:</b> ${esc(TERMS[k].d)} <span class="pnote">(${esc(TERMS[k].src)})</span></p>`).join('')}</div>`;
    h += kindHTML(s, st);
    h += editorsHTML();
    h += `<p class="src"><a href="https://www.faa.gov/training_testing/testing/acs/private_airplane_acs_6.pdf" target="_blank" rel="noopener">Private Pilot ACS (FAA-S-ACS-6C)</a>, task PA.I.F Performance and Limitations: ${L.acs}. Sources: ${srcHTML(LESSON_SRC[L.id] || [])}</p>`;
    const last = i + 1 >= L.steps.length, nextL = LESSONS[LESSONS.indexOf(L) + 1];
    h += `<div class="foot"><button type="button" data-act="prev" ${i === 0 && L.n === 1 ? 'disabled' : ''}>Back</button><button type="button" class="primary" data-act="next">${last ? (nextL ? `Next skill: ${esc(nextL.title)}` : 'Finish') : 'Next'}</button></div>`;
    setPanel(h);
  }
  // the yellow "Your task" box, the same in Sections 4, 5 and 6: what to do (the question, in a <p>) and how to do it
  const TB = (kind, main, how, label = 'Your task') => `<div class="taskbox"><span class="tl">${label}${kind ? ' · ' + kind : ''}</span><p class="tq">${main}</p>${how ? `<small>${how}</small>` : ''}</div>`;
  function kindHTML(s, st) {
    const x = X || ctx();
    if (s.k === 'worked') return `${TB('Worked example', 'Follow the example one line at a time.', 'Tap each line below to see where its number comes from: it lights up on the airplane, the worksheet, the graph or the table. Then press Next.')}<div class="calc" role="list">${s.calc.map((c, k) => `<button type="button" role="listitem" data-calc="${k}" class="${st.calc === k ? 'on' : ''} ${c.res ? 'res' : ''}"><span>${esc(c.t)}</span><b>${esc(c.v)}</b>${c.small ? `<small>${esc(c.small)}</small>` : ''}</button>`).join('')}</div>`;
    if (s.k === 'guided' || s.k === 'solo') {
      const g = s.k === 'solo' ? st.gen : s, ans = s.k === 'solo' ? g.ans : s.ans(x), sol = s.k === 'solo' ? g.sol : s.sol(x);
      const how = s.k === 'guided' ? `Work it out, type your answer in ${esc(g.unit)} and press Check. A wrong answer gives you a clue.` : `This time there are no clues. Type your answer in ${esc(g.unit)} and press Check; after two tries you can see the solution. “New values” gives you a fresh case.`;
      let h = `<div class="ask">${TB(KIND[s.k], terms(g.ask), how)}<div class="row"><input type="text" inputmode="decimal" id="ans" autocomplete="off" aria-label="Your answer, in ${esc(g.unit)}" value="${esc(st.typed || '')}" ${st.right ? 'disabled' : ''}><span class="unit">${esc(g.unit)}</span><button type="button" class="primary" data-act="check" ${st.right ? 'disabled' : ''}>Check</button></div>
        <p class="hint">Accepted within ±${fmt(g.tol, g.tol < 0.1 ? 2 : g.tol < 1 ? 1 : 0)} ${esc(g.unit)}.</p>`;
      if (st.msg) h += `<p class="verdict ${st.right ? 'ok' : 'no'}">${esc(st.msg)}</p>`;
      if (s.k === 'guided' && st.clues) h += `<ul class="clues">${s.clues.slice(0, st.clues).map((c) => `<li>${terms(c)}</li>`).join('')}</ul>`;
      if (st.right || st.shown) h += `<ul class="sol">${sol.map((l, k) => `<li class="${k === sol.length - 1 ? 'key' : ''}">${esc(l)}</li>`).join('')}</ul>${st.shown && !st.right ? `<p class="hint">Answer: ${fmt(ans, g.tol < 0.1 ? 2 : g.tol < 1 ? 1 : 0)} ${esc(g.unit)}.</p>` : ''}`;
      h += `</div><div class="row btnrow">${s.k === 'guided' && !st.right && (st.clues || 0) < s.clues.length ? `<button type="button" data-act="clue">${st.clues ? 'Another clue' : 'Clue'}</button>` : ''}${st.tries >= 2 && !st.right && !st.shown ? '<button type="button" data-act="show">Show the solution</button>' : ''}${s.k === 'solo' ? '<button type="button" data-act="fresh">New values</button>' : ''}</div>`;
      return h;
    }
    if (s.k === 'predict') {
      let h = `<div class="ask">${TB('Predict', terms(s.ask), st.pred == null ? 'Choose what you expect to happen. Then you will try it on the airplane and see.' : 'Your prediction is locked in. Now try it: the step below.')}<div class="choices">${st.order.map((k, n) => { const c = s.choices[k], rev = st.done; return `<button type="button" data-pred="${k}" aria-pressed="${st.pred === k}" class="${rev && c.ok ? 'right' : rev && st.pred === k && !c.ok ? 'wrong' : ''}" ${st.pred != null ? 'disabled' : ''}><b>${LET[n]}</b><span>${esc(c.t)}</span>${rev && st.pred === k ? '<em>Yours</em>' : ''}</button>`; }).join('')}</div></div>`;
      if (st.pred != null) h += taskHTML(s.task, st, 'Then');
      return h;
    }
    if (s.k === 'judge') return `<div class="ask">${TB('Decide', terms(s.ask), st.done ? '' : 'Choose one. If it is not the best answer, you will see why and can choose again.')}<div class="choices">${st.order.map((k, n) => { const c = s.choices[k], picked = st.picked.includes(k); return `<button type="button" data-judge="${k}" class="${picked ? (c.ok ? 'right' : 'wrong') : ''}" ${st.done || picked ? 'disabled' : ''}><b>${LET[n]}</b><span>${esc(c.t)}${picked && c.why ? `<small class="why">${esc(c.why)}</small>` : ''}</span></button>`; }).join('')}</div></div>`;
    if (s.k === 'evidence') return `<div class="ask">${TB('Find the evidence', terms(s.ask), st.done ? '' : 'Click the row of the worksheet, or the point or limit line on the graph, that shows it. With a keyboard: Tab to it, then Enter.')}${st.done ? `<div class="know"><b>Right.</b> ${esc(s.why)}</div>` : `${st.last ? `<p class="verdict no">${esc(st.last)}</p>` : ''}`}</div>`;
    if (s.k === 'see' && s.task) return taskHTML(s.task, st);
    return '';
  }
  function taskHTML(T, st, label = 'Your task') {
    return `<div class="ask task">${TB('Try it', esc(T.ask), st.done ? '' : `Do it on the airplane or in the worksheet${editorsOn() ? ', or with the boxes below' : ''}; every panel follows each change. Undo goes back one step.`, label)}${st.done ? `<div class="know"><b>Done.</b> ${esc(T.done)}</div>${cur.step.k === 'predict' ? predictVerdict() : ''}` : ''}</div>`;
  }
  function predictVerdict() { const s = cur.step, c = s.choices[cur.st.pred]; const right = s.choices.find((x) => x.ok); return c.ok ? '<p class="verdict ok">Your prediction was right.</p>' : `<p class="verdict no">Your prediction was “${esc(c.t.replace(/\.$/, ''))}”. What happened: ${esc(right.t)}</p>`; }
  function calcChoose(k) {
    const c = cur.step.calc[k]; cur.st.calc = k; W.emph = c.from || null;
    // a chart traced step by step: each line adds its part (table, row, column, cells), and the last line shows the
    // whole reading and the runway
    if (cur.step.setup?.trace === 'steps') { W.emphList = cur.step.calc.slice(0, k + 1).map((x) => x.from).filter(Boolean); W.hide = k === cur.step.calc.length - 1 ? {} : { trace: true, markers: true }; }
    const pane = paneOf(c.from);
    if (pane) { const side = WS_LEFT.includes(pane) ? 'left' : 'right'; W.tabs[side] = pane; }
    if (c.from && /^(seat|st|row):/.test(c.from)) { const v = c.from.split(':')[1]; W.sel = v === 'pilot' ? 'front' : v; W.scrollSel = true; }
    W.scrollEmph = true;
    renderStudy(); sync();
  }
  function predChoose(k) { cur.st.pred = k; renderStudy(); sync(); }
  function judgeChoose(k) {
    const st = cur.st, c = cur.step.choices[k]; if (!st.picked.includes(k)) st.picked.push(k);
    if (c.ok) { st.done = true; markDone(); }
    renderStudy();
  }
  function studyCheck() {
    const s = cur.step, st = cur.st, g = s.k === 'solo' ? st.gen : s, v = parseNum(st.typed);
    if (v == null) { st.msg = 'Type a number first.'; return renderStudy(); }
    const ans = s.k === 'solo' ? g.ans : s.ans(X || ctx());
    st.tries++;
    if (Math.abs(v - ans) <= g.tol + 1e-9) { st.right = true; st.msg = `Right: ${fmt(ans, g.tol < 0.1 ? 2 : g.tol < 1 ? 1 : 0)} ${g.unit}.`; markDone(); if (W.hide && Object.keys(W.hide).length) { W.hide = {}; } sync(); }
    else {
      const off = v - ans, big = Math.abs(off) > Math.abs(ans) * 0.5;
      st.msg = `Not yet: ${fmt(v, 2)} is ${big ? 'far' : 'a little'} ${off > 0 ? 'too high' : 'too low'}.${s.k === 'guided' && (st.clues || 0) < s.clues.length ? ' A clue follows.' : ''}`;
      if (s.k === 'guided') st.clues = Math.min((st.clues || 0) + 1, s.clues.length);
    }
    renderStudy();
  }
  function studyTick() {
    const s = cur?.step, st = cur?.st; if (!s || !st || st.done) return;
    const T = s.task; if (!T || (s.k !== 'see' && s.k !== 'predict')) return;
    if (s.k === 'predict' && st.pred == null) return;
    let ok = false; try { ok = !!T.goal({ ...X, sel: W.sel, flags: W.flags }); } catch (e) { console.error(e); }
    if (ok) { st.done = true; markDone(); renderStudy(); say('Done.'); panel.querySelector('.task .know')?.scrollIntoView({ block: 'nearest' }); }
  }
  function evidence(id) {
    if (mode === 'test') return testEvidence(id);
    if (mode !== 'study' || !cur || cur.step.k !== 'evidence' || cur.st.done) return;
    const s = cur.step;
    if (s.right.includes(id)) { cur.st.done = true; W.evRight = [id]; W.evPick = false; W.hide = {}; markDone(); renderStudy(); sync(); return; }
    W.evWrong = id; cur.st.last = evSay(id); renderStudy(); sync(); say(cur.st.last);
  }
  function evSay(id) {
    const c = X.c, [k, v] = id.split(':');
    if (k === 'row') { const r = c.rows.find((x) => x.id === v); if (r) return r.max ? `${r.name}: ${fmt(r.w)} lb, within its own ${r.max} lb limit${r.w > r.max ? '... look again' : ''}. Not this one.` : `${r.name}: ${fmt(r.w, 1)} lb. Nothing fails here.`;
      if (v === 'takeoff' || v === 'ramp') return `${v === 'ramp' ? 'Ramp' : 'Takeoff'} weight ${fmt(v === 'ramp' ? c.ramp.w : c.takeoff.w, 0)} lb is within its limit.`; if (v === 'cg') return 'The CG number alone does not fail anything: compare it with the limits at this weight on the graph.'; return 'Not this one.'; }
    if (k === 'point') return 'Look at where the point sits against the limits: here it is not the problem.';
    if (k === 'lim') return 'A limit line is what a loading is compared against, not the evidence of what fails.';
    return 'Not this one.';
  }
  function goStudyRef(ref) { const [id, n] = ref.split('/'); openLesson(id, +n || 0, { fromTest: mode === 'test' || mode === 'results' }); }

  // =================================================================== Test
  function showTestMenu() {
    mode = 'testmenu'; cur = null; test = null; closeBook(true); W.panes = null; dock.hidden = true;
    applySetup({ S: LOADS.core, view: 'exterior' }); W.panes = null;
    const run = store.run, last = store.lastResult;
    setPanel(`<div class="phead"><p class="eyebrow">Section 5 · Test</p><div class="pbtns"><button type="button" data-act="book">Handbook</button><button type="button" data-act="home">Home</button></div></div>
      <h2>Scored questions</h2>
      <p>50 questions in eight groups: datum and moment (6), worksheet and envelope (9), shifting weight (6), pressure and density altitude (7), takeoff (8), landing (5), climb and cruise (5) and the departure decision (4). Computed points, traces and readouts are hidden until you answer. Each question states its units, rounding and tolerance.</p>
      <p>Every run is shuffled, and no question repeats within a run. Your place is saved: you can leave and come back.</p>
      ${run ? `<p><button type="button" class="primary" data-act="tresume">Continue: question ${run.i + 1} of ${run.ids.length}</button></p>` : ''}
      <div class="row btnrow"><button type="button" ${run ? '' : 'class="primary"'} data-act="tfull">${run ? 'Start over: ' : ''}All 50 questions</button><button type="button" data-act="tquick">Quick check: 16 (two from each group)</button></div>
      ${store.best?.full != null || store.best?.quick != null ? `<p class="hint">Best: ${store.best?.full != null ? `all 50, ${Math.round(store.best.full * 100)}%` : ''}${store.best?.full != null && store.best?.quick != null ? ' · ' : ''}${store.best?.quick != null ? `quick check, ${Math.round(store.best.quick * 100)}%` : ''}</p>` : ''}
      ${last ? `<p class="hint">Last run: ${last.right} of ${last.n}.</p>` : ''}
      <div class="foot"><button type="button" data-act="menu">Study</button><button type="button" data-act="ws">Workspace</button></div>`);
    sync();
  }
  function startTest(kind) {
    let ids;
    if (kind === 'quick') ids = Object.keys(COUNTS).flatMap((g) => shuffle(BANK.filter((q) => q.g === g)).slice(0, 2).map((q) => q.id));
    else ids = BANK.map((q) => q.id);
    store.run = { kind, ids: shuffle(ids), i: 0, ans: {}, order: {}, started: Date.now() }; saveStore(store);
    showQuestion();
  }
  function showQuestion() {
    const run = store.run; if (!run) return showTestMenu();
    if (run.i >= run.ids.length) return showResults();
    mode = 'test'; cur = null; closeBook(true);
    const q = question(run.ids[run.i]); if (!q) { run.i++; saveStore(store); return showQuestion(); }
    if (q.a.kind === 'choice' && !run.order[q.id]) { run.order[q.id] = shuffle(q.a.choices.map((_, i) => i)); saveStore(store); }
    test = { q, typed: '', sel: null, multi: new Set(), guess: null, cellSel: null, order: run.order[q.id] || [] };
    applySetup(q.setup || {}, { isTest: true });
    if (!q.setup) { W.panes = null; setView('exterior'); }
    const a = q.a;
    if (a.kind === 'env') { W.plotting = true; W.tabs.right = 'env'; }
    if (a.kind === 'pick' && (a.on === 'ev' || a.on === 'cond')) W.evPick = true;
    if (a.kind === 'cell') { W.cellPick = true; W.tableId = a.tab; }
    if (a.kind === 'num' && a.tab) W.tableId = a.tab;
    if (run.ans[q.id]) restoreAnswer(run.ans[q.id]);
    history.replaceState(null, '', '#test');
    renderTest(); sync(); panel.scrollTop = 0;
    if (run.ans[q.id]) reveal();
  }
  function restoreAnswer(r) { const a = test.q.a; if (a.kind === 'num') test.typed = String(r.given); if (a.kind === 'choice') test.choice = r.given; if (a.kind === 'env') test.guess = r.given; if (a.kind === 'pick') { if (a.multi) test.multi = new Set(r.given); else test.sel = r.given; } if (a.kind === 'cell') test.cellSel = r.given; }
  function canSubmit() { const a = test.q.a; if (a.kind === 'num') return parseNum(test.typed) != null; if (a.kind === 'env') return !!test.guess; if (a.kind === 'pick') return a.multi ? test.multi.size > 0 : !!test.sel; if (a.kind === 'cell') return !!test.cellSel; return false; }
  function renderTestKeep() { if (mode === 'test') renderTest(); }
  function renderTest() {
    const q = test.q, a = q.a, run = store.run, n = run.ids.length, i = run.i, r = run.ans[q.id];
    let h = `<div class="phead"><p class="eyebrow">Test · Question ${i + 1} of ${n}</p><div class="pbtns"><button type="button" data-act="book">Handbook</button><button type="button" data-act="quit">Pause</button></div></div>`;
    h += `<div class="qhead"><div class="dots" aria-hidden="true">${run.ids.map((id, k) => `<i class="${run.ans[id] ? (run.ans[id].ok ? 'ok' : 'no') : ''}${k === i ? ' now' : ''}"></i>`).join('')}</div></div>`;
    h += `<p class="qmeta">${q.id} · ${esc(GROUPS[q.g])} · ${TYPE[q.type]}</p><p class="qtext">${esc(q.q)}</p><p class="qmeta"><b>Assume:</b> ${esc(q.assume)}</p>`;
    h += answerHTML(q, r);
    if (r) h += resultHTML(q, r);
    h += `<div class="foot">${r ? `<button type="button" class="primary" data-act="tnext">${i + 1 < n ? 'Next question' : 'See the results'}</button>` : a.kind === 'choice' ? '' : `<button type="button" class="primary" data-act="submit" ${canSubmit() ? '' : 'disabled'}>Submit</button>`}</div>`;
    setPanel(h);
  }
  function answerHTML(q, r) {
    const a = q.a;
    if (a.kind === 'num') return `<div class="ask"><div class="row"><input type="text" inputmode="decimal" id="tans" autocomplete="off" aria-label="Your answer, in ${esc(a.unit)}" value="${esc(test.typed || '')}" ${r ? 'disabled' : ''}><span class="unit">${esc(a.unit)}</span></div><p class="hint">In ${esc(a.unit)}${a.dp === 0 ? ', to the nearest whole number' : `, to ${a.dp} decimal place${a.dp > 1 ? 's' : ''}`}. Accepted within ±${fmt(a.tol, a.tol < 0.1 ? 2 : a.tol < 1 ? 1 : 0)}.</p></div>`;
    if (a.kind === 'choice') return `<div class="choices">${test.order.map((k, n) => { const c = a.choices[k], chosen = r && r.given === k; return `<button type="button" data-tch="${k}" class="${r ? (c.ok ? 'right' : chosen ? 'wrong' : '') : ''}" ${r ? 'disabled' : ''}><b>${LET[n]}</b><span>${esc(c.t)}</span>${r && chosen ? `<em>${c.ok ? 'Your answer' : 'Your answer'}</em>` : r && c.ok ? '<em>Right answer</em>' : ''}</button>`; }).join('')}</div>${r ? '' : '<p class="hint">Choose one: it is your answer. Keys A to D work too.</p>'}`;
    if (a.kind === 'env') return `<div class="ask"><p class="hint">Click the CG graph where the point goes. With a keyboard: Tab to the graph, move with the arrow keys (Shift for bigger steps), Enter to place it.</p><p>${test.guess ? `Your point: <b>${fmt(test.guess.cg, 2)} in, ${fmt(test.guess.w)} lb</b>` : 'No point yet.'}</p></div>`;
    if (a.kind === 'pick') {
      const right = [].concat(a.right), opts = a.on === 'cond' ? a.options.map((o) => ({ ...o, label: COND_NAMES[o.id] })) : a.options;
      const isOn = (id) => (a.multi ? test.multi.has(id) : test.sel === id);
      const where = a.on === 'hot' ? 'Click a letter on the airplane, or choose it here.' : a.on === 'cond' ? `Click the values on the conditions card, or choose them here.${a.multi ? ' Choose all that apply, then Submit.' : ''}` : opts ? 'Click it on the figure, or choose it here.' : 'Click the evidence in the worksheet or on the graph (Tab and Enter work too), then Submit.';
      let h = `<div class="ask"><p class="hint">${where}</p>`;
      if (opts) h += `<div class="chips" role="group" aria-label="Choices">${opts.map((o) => `<button type="button" data-tpick="${o.id}" aria-pressed="${isOn(o.id)}" class="${r ? (right.includes(o.id) ? 'right' : (a.multi ? r.given.includes(o.id) : r.given === o.id) ? 'wrong' : '') : ''}" ${r ? 'disabled' : ''}>${esc(o.label)}</button>`).join('')}</div>`;
      else h += `<p>${test.sel ? `Selected: <b>${esc(evName(test.sel))}</b>` : 'Nothing selected yet.'}</p>`;
      return h + '</div>';
    }
    if (a.kind === 'cell') { const t = D.TABLES[a.tab], s = test.cellSel; return `<div class="ask"><p class="hint">Click the number in the handbook table (in the dock below the airplane). Each cell is one number: the ground roll on the left of each pair, the total to clear 50 ft on the right.</p><p>${s ? `Selected: <b>${t.pa[s[0]] === 0 ? 'sea level' : fmt(t.pa[s[0]]) + ' ft'}, ${t.t[s[1]]} °C, ${s[2] ? 'total to clear 50 ft' : 'ground roll'}: ${fmt(t.rows[s[0]][s[1]][s[2]])} ft</b>` : 'Nothing selected yet.'}</p></div>`; }
    return '';
  }
  const evName = (id) => { const [k, v] = id.split(':'); if (k === 'row') return (X?.c.rows.find((r) => r.id === v)?.name || { ramp: 'Ramp weight row', takeoff: 'Takeoff weight row', cg: 'Takeoff CG row', taxi: 'Taxi allowance row', burn: 'Fuel used row', landing: 'Landing weight row', lcg: 'Landing CG row' }[v] || v); if (k === 'point') return `the ${v} point on the graph`; if (k === 'lim') return `the ${v === 'fwd' ? 'forward' : v === 'aft' ? 'aft' : 'maximum weight'} limit line`; return id; };
  function resultHTML(q, r) {
    const a = q.a; let ansT = '';
    if (a.kind === 'num') ansT = `${fmt(a.v, a.dp)} ${a.unit} (accepted ±${fmt(a.tol, a.tol < 0.1 ? 2 : a.tol < 1 ? 1 : 0)})`;
    else if (a.kind === 'choice') ansT = a.choices.find((c) => c.ok).t;
    else if (a.kind === 'env') ansT = `${fmt(a.cg, 2)} in at ${fmt(a.w)} lb (accepted ±${a.tolCG} in, ±${a.tolW} lb)`;
    else if (a.kind === 'pick') ansT = [].concat(a.right).map((id) => COND_NAMES[id] || a.options?.find((o) => o.id === id)?.label || evName(id)).join(' and ');
    else if (a.kind === 'cell') { const t = D.TABLES[a.tab]; ansT = `${t.pa[a.i] === 0 ? 'sea level' : fmt(t.pa[a.i]) + ' ft'}, ${t.t[a.j]} °C, ${a.c ? 'total to clear 50 ft' : 'ground roll'}: ${fmt(t.rows[a.i][a.j][a.c])} ft`; }
    let given = '';
    if (a.kind === 'num') given = `You answered ${fmt(r.given, Math.max(a.dp, String(r.given).split('.')[1]?.length || 0))} ${a.unit}.`;
    if (a.kind === 'env' && r.given) given = `Your point: ${fmt(r.given.cg, 2)} in, ${fmt(r.given.w)} lb.`;
    const [lid, n] = q.study.split('/'), L = lesson(lid), st = L?.steps[+n];
    return `<div class="qresult" role="status"><p class="verdict ${r.ok ? 'ok' : 'no'}">${r.ok ? 'Right.' : 'Not right.'} ${esc(given)}</p>${r.fb ? `<p>${esc(r.fb)}</p>` : ''}<p><b>Answer:</b> ${esc(ansT)}</p>
      <ul class="sol">${q.sol.map((l, k) => `<li class="${k === q.sol.length - 1 ? 'key' : ''}">${esc(l)}</li>`).join('')}</ul>
      ${L ? `<p><button type="button" class="link" data-ref="${q.study}">Review it in Study: ${esc(L.title)}, step ${+n + 1} (${esc(st?.title || '')})</button></p>` : ''}
      <p class="src">Objective: ${esc(q.obj)} Source: ${srcHTML(q.src)}.${q.data === 'transcribed' ? ' This question rests on transcribed data (see the handbook drawer).' : ''}</p></div>`;
  }
  function testChoose(k) { if (store.run?.ans[test.q.id]) return; test.choice = k; grade(); }
  function pickChoose(id) {
    if (store.run?.ans[test.q.id]) return; const a = test.q.a;
    if (a.multi) { if (test.multi.has(id)) test.multi.delete(id); else test.multi.add(id); W.condSel = [...test.multi]; }
    else { test.sel = id; W.evSel = id; }
    renderTest(); sync();
  }
  function testEvidence(id) {
    const a = test.q.a; if (store.run?.ans[test.q.id] || a.kind !== 'pick') return;
    if (a.on === 'cond' && !id.startsWith('cond:')) return;
    if (a.options && !a.options.some((o) => o.id === id)) return;
    pickChoose(id);
  }
  function cellChoose(c) {
    if (mode !== 'test' || !test || test.q.a.kind !== 'cell' || store.run?.ans[test.q.id]) return;
    test.cellSel = c; W.cellSel = c; renderTest(); sync();
  }
  // the question for the course's list of mistakes: its worked solution is the answer
  function mistake(q) {
    const a = q.a, one = a.kind === 'choice';
    return { q: q.q, d: q.assume, ...(one ? { c: a.choices.map((c) => c.t), a: a.choices.findIndex((c) => c.ok), w: a.choices.map((c) => c.fb) } : { show: q.sol.join('\n') }), why: one ? q.sol.join(' ') : '', src: q.src.map((k) => D.SRC[k]?.name || k).join('; '), go: `performance/#study/${q.study}`, pic: !['choice', 'num'].includes(a.kind) || !!q.setup };
  }
  const mark = marker('performance', BANK, mistake);
  function grade() {
    const q = test.q, a = q.a, run = store.run; if (run.ans[q.id]) return;
    let ok = false, given = null, fb = null, trapCells = null;
    if (a.kind === 'num') { const v = parseNum(test.typed); if (v == null) return; given = v; ok = Math.abs(v - a.v) <= a.tol + 1e-9; if (!ok) { const t = (a.traps || []).find((t) => Math.abs(v - t.v) <= t.tol + 1e-9); if (t) { fb = t.fb; trapCells = t.cells || null; } } }
    else if (a.kind === 'choice') { given = test.choice; const c = a.choices[given]; ok = !!c.ok; fb = c.fb || null; }
    else if (a.kind === 'env') {
      if (!test.guess) return; given = test.guess; const dc = given.cg - a.cg, dw = given.w - a.w; ok = Math.abs(dc) <= a.tolCG + 1e-9 && Math.abs(dw) <= a.tolW + 1e-9;
      if (!ok) { const t = (a.traps || []).find((t) => Math.abs(given.cg - t.cg) <= a.tolCG && (t.w == null || Math.abs(given.w - t.w) <= a.tolW)); fb = t ? t.fb : `Your point is ${fmt(Math.abs(dc), 2)} in ${dc > 0 ? 'aft of' : 'forward of'} and ${fmt(Math.abs(dw), 0)} lb ${dw > 0 ? 'above' : 'below'} the answer.`; }
    }
    else if (a.kind === 'pick') {
      const right = [].concat(a.right);
      if (a.multi) { given = [...test.multi].sort(); if (!given.length) return; ok = given.length === right.length && right.every((x) => given.includes(x)); fb = given.filter((g) => !right.includes(g)).map((g) => a.fb?.[g]).filter(Boolean).join(' ') || (ok ? null : 'You need both of them, and only those.'); }
      else { given = test.sel; if (!given) return; ok = right.includes(given); fb = ok ? null : a.fb?.[given] || a.options?.find((o) => o.id === given)?.fb || 'Not this one.'; }
    }
    else if (a.kind === 'cell') {
      given = test.cellSel; if (!given) return; ok = given[0] === a.i && given[1] === a.j && given[2] === a.c;
      if (!ok) { const f = a.fb || {}; if (given[0] === a.i && given[1] === a.j) fb = given[2] === 1 ? f.tot : f.gr; else fb = [given[0] !== a.i ? f.row : '', given[1] !== a.j ? f.col : '', given[2] !== a.c ? (given[2] === 1 ? f.tot : f.gr) : ''].filter(Boolean).join(' '); }
    }
    run.ans[q.id] = { ok, given, fb, trapCells }; saveStore(store); mark(ok, q);
    reveal(); renderTest();
    panel.querySelector('[data-act=tnext]')?.focus({ preventScroll: true });
    panel.querySelector('.qresult')?.scrollIntoView({ block: 'nearest' });
  }
  function reveal() {
    const q = test.q, a = q.a, r = store.run.ans[q.id]; if (!r) return;
    const keepPoint = a.kind === 'env' ? W.hide.point : undefined;
    W.hide = a.kind === 'env' ? { point: keepPoint } : {};
    W.plotting = false; W.cursor = null; W.evPick = false;
    if (a.kind === 'env') { W.answerPt = { cg: a.cg, w: a.w, label: 'Answer' }; W.guess = r.given; }
    if (a.kind === 'cell') { W.cellDone = true; W.cellPick = false; W.cellRight = [a.i, a.j, a.c]; W.cellWrong = r.ok ? null : r.given; W.cellSel = null; W.tableId = a.tab; }
    if (a.kind === 'num' && a.tab) { W.tableId = a.tab; W.cells = a.cells || null; W.cellsWrong = r.trapCells || null; }
    if (a.kind === 'pick') {
      const right = [].concat(a.right);
      if (a.on === 'ev') { W.evRight = right; W.evWrong = r.ok ? null : r.given; W.evSel = null; if (q.setup?.arrows) { W.arrowRight = right[0].slice(6); W.arrowWrong = r.ok ? null : String(r.given).slice(6); } if (q.setup?.rwyMarks) { W.markRight = right[0].slice(5); W.markWrong = r.ok ? null : String(r.given).slice(5); } }
      if (a.on === 'cond') { W.condRight = right; W.condWrong = r.given.filter((g) => !right.includes(g)); W.condSel = null; }
    }
    sync();
  }
  function testNext() { const run = store.run; run.i++; saveStore(store); if (run.i >= run.ids.length) return showResults(); showQuestion(); }
  function showResults() {
    const run = store.run; if (!run) return showTestMenu();
    mode = 'results'; test = null; closeBook(true); W.panes = null; dock.hidden = true;
    applySetup({ S: LOADS.core, view: 'exterior' }); W.panes = null;
    const ids = run.ids, right = ids.filter((id) => run.ans[id]?.ok).length, miss = ids.filter((id) => !run.ans[id]?.ok);
    store.best = store.best || {}; store.best[run.kind] = Math.max(store.best[run.kind] || 0, right / ids.length);
    store.lastResult = { kind: run.kind, right, n: ids.length, miss, at: Date.now() }; store.run = null; saveStore(store);
    const byG = Object.keys(COUNTS).map((g) => { const qs = ids.filter((id) => id.startsWith(g)); return qs.length ? `<li><b class="${qs.every((id) => run.ans[id]?.ok) ? 'y' : 'n'}">${qs.filter((id) => run.ans[id]?.ok).length}/${qs.length}</b> ${esc(GROUPS[g])}</li>` : ''; }).join('');
    setPanel(`<div class="phead"><p class="eyebrow">Test · Results</p><div class="pbtns"><button type="button" data-act="home">Home</button></div></div>
      <p class="score">${right} of ${ids.length}</p><p>${right === ids.length ? 'Every question right.' : `${miss.length} to review. Each one links to the Study step that teaches it.`}</p>
      ${run.kind === 'full' ? passLine('performance', right, ids.length) : ''}
      <h3>By group</h3><ul class="result-list">${byG}</ul>
      ${miss.length ? `<h3>To review</h3><ul class="result-list">${miss.map((id) => { const q = question(id), [lid, n] = q.study.split('/'), L = lesson(lid); return `<li><b class="n">${id}</b> ${esc(q.q)}<br><button type="button" class="link" data-ref="${q.study}">Study: ${esc(L.title)}, step ${+n + 1}</button></li>`; }).join('')}</ul>` : ''}
      <div class="foot"><button type="button" data-act="menu">Study</button><button type="button" class="primary" data-act="tfull">Test again</button></div>`);
    history.replaceState(null, '', '#test'); sync();
  }

  // =================================================================== the handbook drawer
  const bk = { open: false, view: 'toc', pid: null, sec: null, query: '' };
  function openBook(at = 'toc') {
    Object.assign(bk, { open: true, view: 'toc', pid: null, sec: null, query: '' });
    if (at.startsWith('psg:')) { bk.view = 'psg'; bk.pid = at.slice(4); }
    book.hidden = false; renderBook(); book.querySelector('[data-bk=close]')?.focus({ preventScroll: true });
  }
  function closeBook(silent = false) {
    if (!bk.open) return; bk.open = false; book.hidden = true; book.innerHTML = '';
    if (!silent) panel.querySelector('[data-act=book]')?.focus({ preventScroll: true });
  }
  function renderBook() {
    let body = '';
    const crumbs = ['<button type="button" data-bknav="toc">Contents</button>'];
    if (bk.view === 'sec' || bk.view === 'psg') { const sn = bk.view === 'psg' ? passage(bk.pid)?.sec : bk.sec, sec = SECTIONS.find((s) => String(s.n) === String(sn)); if (sec) crumbs.push(`<button type="button" data-bknav="sec:${sec.n}">${sec.n === 'F' ? '' : 'Section ' + sec.n + ': '}${esc(sec.name)}</button>`); }
    if (bk.view === 'psg') crumbs.push(esc(passage(bk.pid)?.title || ''));
    if (bk.view === 'search') crumbs.push(`Search: “${esc(bk.query)}”`);
    if (bk.view === 'toc') {
      body += `<p class="applies"><b>Applies to:</b> ${esc(DOCS.im.applies)}</p><p class="doc">Cessna 172S handbook sections, with the FAA references</p><ul class="toc">${SECTIONS.map((s) => `<li><button type="button" data-toc="${s.n}" ${s.off ? 'disabled' : ''}><i>${s.n === 'F' ? '·' : s.n}</i>${esc(s.name)}<small>${esc(s.sub)}</small></button></li>`).join('')}</ul>`;
      body += `<p class="flagline">Marked “transcribed”: a third party’s copy of a Cessna table that could not be checked against the Cessna page itself. The arms 95 and 123 come from flight-school worksheets.</p>`;
    } else if (bk.view === 'sec') {
      const list = PASSAGES.filter((p) => String(p.sec) === String(bk.sec));
      body += list.length ? `<ul class="toc">${list.map((p) => `<li><button type="button" data-psg="${p.id}"><i>${p.sec === 'F' ? '·' : p.sec}</i>${esc(p.title)}<small>${esc(DOCS[p.doc].name)}</small></button></li>`).join('')}</ul>` : '<p class="none">Nothing from this section is used here.</p>';
    } else if (bk.view === 'search') {
      const res = search(bk.query);
      body += res.length ? `<ul class="toc">${res.map((p) => `<li><button type="button" data-psg="${p.id}"><i>${p.sec === 'F' ? '·' : p.sec}</i>${esc(p.title)}<small>${p.sec === 'F' ? 'FAA reference' : 'Section ' + p.sec} · ${esc(DOCS[p.doc].name)}</small></button></li>`).join('')}</ul>` : '<p class="none">No passages match. Try fewer or different words, or use the contents.</p>';
    } else if (bk.view === 'psg') body += passageHTML(passage(bk.pid));
    book.innerHTML = `<div class="bh"><div class="row"><b>Handbook</b><button type="button" data-bk="close">${mode === 'test' ? 'Back to the question' : 'Close'}</button></div>
      <div class="row"><input type="search" placeholder="Search: e.g. baggage, grass, density altitude" value="${esc(bk.query)}" aria-label="Search the handbook"></div><div class="crumbs">${crumbs.join(' › ')}</div></div><div class="bb">${body}</div>`;
    const inp = book.querySelector('input[type=search]'); let tm = 0;
    inp.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { bk.query = inp.value; bk.view = inp.value.trim() ? 'search' : 'toc'; renderBook(); const i2 = book.querySelector('input[type=search]'); i2.focus(); i2.setSelectionRange(i2.value.length, i2.value.length); }, 250); };
  }
  book.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.bk === 'close') return closeBook();
    if (d.bknav) { if (d.bknav === 'toc') { bk.view = 'toc'; bk.query = ''; } else { bk.view = 'sec'; bk.sec = d.bknav.slice(4); } return renderBook(); }
    if (d.toc) { bk.view = 'sec'; bk.sec = d.toc; return renderBook(); }
    if (d.psg) { bk.view = 'psg'; bk.pid = d.psg; renderBook(); book.querySelector('.bb').scrollTop = 0; }
  });
  function passageHTML(p) {
    if (!p) return '<p class="none">Not found.</p>';
    const d = DOCS[p.doc], href = p.link ? LINKS[p.link] : d.link;
    const kind = p.kind === 'quote' ? '<span class="kind q">Wording from the source</span>' : p.kind === 'figure' ? '<span class="kind">Redrawn figure</span>' : p.kind === 'transcribed' ? '<span class="kind">Transcribed table</span>' : '<span class="kind">Summary</span>';
    const page = /^\d/.test(p.page) ? `p. ${p.page}` : p.page;
    let h = `<div class="pg"><h4>${esc(p.title)}${kind}</h4><p class="ref">${esc(d.name)}, ${esc(d.ver)}, ${esc(page)}${href ? ` · <a href="${href}" target="_blank" rel="noopener">open the source</a>` : ''}</p><p class="applies"><b>Applies to:</b> ${esc(d.applies)}</p>`;
    h += (p.lines || []).map(([, t]) => `<p class="ln">${esc(t)}</p>`).join('');
    if (p.table) h += `<div class="figbox">${tableHTML(D.TABLES[p.table], { compact: true })}</div>`;
    if (p.fig === 'env') h += `<div class="figbox">${envelopeSVG({})}</div>`;
    if (p.fig === 'lg') h += `<div class="figbox">${loadingGraphSVG({})}</div>`;
    if (p.fig === 'climbtab') h += `<div class="figbox">${climbTableHTML({})}</div>`;
    if (p.fig === 'tfd') h += `<div class="figbox">${tfdTableHTML({})}</div>`;
    if (p.fig === 'cruise') h += `<div class="figbox">${cruiseTableHTML({})}</div>`;
    if (p.sample) {
      const S = D.SAMPLE, sumW = S.rows.reduce((s, r) => s + r[1], 0), sumM = S.rows.reduce((s, r) => s + r[2], 0);
      h += `<div class="figbox"><table class="ptab"><caption>Figure 6-5, as printed (moments ÷ 1,000)</caption><thead><tr><th>Item</th><th>Weight (lb)</th><th>Moment</th></tr></thead><tbody>${S.rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th><td>${fmt(r[1])}</td><td>${r[2].toFixed(1)}</td></tr>`).join('')}
        <tr><th scope="row">Ramp weight and moment</th><td>${fmt(S.ramp[0])}</td><td>${S.ramp[1].toFixed(1)}</td></tr><tr><th scope="row">Start, taxi and runup</th><td>${S.taxi[0]}</td><td>${S.taxi[1].toFixed(1)}</td></tr><tr><th scope="row">Takeoff weight and moment</th><td>${fmt(S.takeoff[0])}</td><td>${S.takeoff[1].toFixed(1)}</td></tr></tbody></table>
        <p class="pnote">Adding the printed rows gives ${fmt(sumW)} lb and ${sumM.toFixed(1)}: the printed totals. One thing does not match this page’s arms: 56 lb in Baggage Area 1 printed as 4.6 is an arm of about 82 in, while the worksheet arm used here is 95 (which gives 5.3). Check your own POH’s loading figure.</p></div>`;
    }
    return h + '</div>';
  }

  // =================================================================== keyboard and routes
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (!zoom.hidden) { e.preventDefault(); return closeZoom(); } if (bk.open) { e.preventDefault(); return closeBook(); } }
    const tg = e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (mode === 'test' && test && !store.run?.ans[test.q.id] && test.q.a.kind === 'choice' && !bk.open) {
      const k = 'abcd'.indexOf(e.key.toLowerCase()), n = '1234'.indexOf(e.key), idx = k >= 0 ? k : n;
      if (idx >= 0 && idx < test.order.length) { e.preventDefault(); testChoose(test.order[idx]); }
    }
  });
  function go(h) { if (location.hash.slice(1) !== h) history.pushState(null, '', h ? '#' + h : location.pathname + location.search); route(h); }
  function route(h = location.hash.slice(1)) {
    const m = h.match(/^study\/(\w+)\/(\d+)$/);
    if (m && lesson(m[1])) return openLesson(m[1], +m[2]);
    if (h === 'study') return showMenu();
    if (h === 'test') return store.run && mode === 'study' && cur?.fromTest ? showQuestion() : showTestMenu();
    if (h === 'workspace') return showWs();
    if (h === 'try') return showTry();
    return showStart();
  }
  addEventListener('popstate', () => route());
  // without 3D: the worksheet, the graphs and every question carry on; the 2D picture and the note take the 3D's place
  initFallback({ page: 'performance', stage: $('#stage'), loading: $('#loading'), host: document.body, cls: 'wb-fb', what: 'the worksheet and the graphs', alt: fbAlt,
    onShow: () => { document.body.classList.add('no3d'); setTimeout(() => sync(), 0); } });
  route();

  const api = {
    get mode() { return mode; }, get cur() { return cur; }, get test() { return test; }, get store() { return store; }, get X() { return X; }, W, scene, D, BANK, LESSONS,
    sync, select, moveBag, evidence, placeGuess, cellChoose, pickChoose, testChoose, grade, openBook, closeBook, openLesson, startTest, showQuestion, go, route, undo, openZoom, closeZoom,
    reload() { store = loadStore(); }, envXY, // envXY: where a point is drawn on the CG graph (the tests click there)
  };
  return api;
}
