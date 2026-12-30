// Section 4, Aircraft Systems and Manuals: the start card, Study (one compact panel per lesson, six moments that advance
// on what the student does), the schematic card beside the airplane, the handbook drawer, and Test.
//
// One shared state (sys.js) holds the airplane; the camera, the diagram card and the handbook all read it. Opening the
// handbook pauses that state and keeps the camera's framing, so closing it returns to the same moment, question and view.
import { LESSONS, CHALLENGE, CONCEPTS, MOMENT_NAMES, MOMENT_HELP } from './lessons.js';
import { marker } from '../mistakes.js';
import { BANK } from './bank.js';
import { DOCS, SECTIONS, PASSAGES, passage, search, cite, LINKS } from './handbook.js';
import { DIAGRAMS, KIND, diagramSVG, makeQ } from './diagrams.js';
import { passLine } from '../passline.js';
import * as Q from '../../../assets/ready/qcard.js';
import * as TF from '../../../assets/ready/testfacts.js';

const KEY = 'aviation-academy-systems-v1';
const REC = /[?&]rec=1\b/.test(location.search);
const ALL = [...LESSONS, CHALLENGE];
const lessonById = (id) => ALL.find((l) => l.id === id);
const $ = (s) => document.querySelector(s);
const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const save = (p) => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode: progress just isn't kept */ } };
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const LETTERS = 'ABCDEF';
const TEST_LEN = 16;
const MK = ['locate', 'job', 'normal', 'change', 'evidence', 'check'];

// ---------------- the controls a student can operate (on the airplane or in the panel) ----------------
// kind: toggle | seg | range | key | crank | btn. parts: the model's parts that work it when clicked. book: its source.
const CTL = {
  master: { label: 'Master switch (both halves)', kind: 'toggle', parts: ['Master_Switch_BAT', 'Master_Switch_ALT'], book: 'phak-elec', get: (S) => S.c.bat > 0.5 && S.c.alt > 0.5, set: (S, v) => { S.set('bat', v ? 1 : 0); S.set('alt', v ? 1 : 0); } },
  bat: { label: 'Master switch, BAT half', kind: 'toggle', parts: ['Master_Switch_BAT'], book: 'phak-elec' },
  alt: { label: 'Master switch, ALT half', kind: 'toggle', parts: ['Master_Switch_ALT'], book: 'e-volts' },
  avn: { label: 'Avionics master', kind: 'toggle', parts: ['Avionics_Master_BUS1', 'Avionics_Master_BUS2'], book: 'n-cabin' },
  beacon: { label: 'Beacon (BCN)', kind: 'toggle', parts: ['Beacon_Switch'], book: 'n-start' },
  pump: { label: 'Auxiliary fuel pump', kind: 'toggle', parts: ['Fuel_Pump_Switch'], book: 'n3-fuel' },
  pitotHeat: { label: 'Pitot heat', kind: 'toggle', parts: ['Pitot_Heat_Switch'], book: 'e-ice' },
  key: { label: 'Ignition switch', kind: 'key', parts: ['Ignition_Key', 'Ignition_Switch'], book: 'n-start' },
  thr: { label: 'Throttle', kind: 'range', parts: ['Throttle'], book: 'n3-eng', fmt: (v) => (v < 0.03 ? 'Idle' : v > 0.97 ? 'Full' : `${Math.round(v * 100)}% open`) },
  mix: { label: 'Mixture', kind: 'range', parts: ['Mixture'], book: 'n3-eng', fmt: (v) => (v < 0.05 ? 'Idle cutoff' : v > 0.95 ? 'Full rich' : `${Math.round(v * 100)}% rich`) },
  sel: { label: 'Fuel selector', kind: 'seg', opts: [[0, 'BOTH'], [1, 'LEFT'], [2, 'RIGHT']], parts: ['Fuel_Selector_Handle'], book: 'l-fuel' },
  shutoff: { label: 'Fuel shutoff valve', kind: 'seg', opts: [[0, 'ON (in)'], [1, 'OFF (pulled)']], parts: ['Fuel_Shutoff_Valve_Knob'], book: 'n3-fuel' },
  flapLever: { label: 'Flap lever', kind: 'seg', opts: [[0, 'UP'], [10, '10°'], [20, '20°'], [30, 'FULL']], parts: ['Flap_Selector_Lever'], book: 'n3-ctl' },
  cabinHt: { label: 'CABIN HT knob', kind: 'toggle', on: 'Pulled', off: 'In', parts: ['Added_Cabin_Heat_Knob'], book: 'n3-cabin' },
  cabinAir: { label: 'CABIN AIR knob', kind: 'toggle', on: 'Pulled', off: 'In', parts: ['Added_Cabin_Air_Knob'], book: 'n3-cabin' },
  altStatic: { label: 'Alternate static air', kind: 'toggle', on: 'ON (pulled)', off: 'OFF', parts: ['Added_Alt_Static_Knob'], book: 'e-static' },
  cowl: { label: 'Top cowling', kind: 'toggle', on: 'Off', off: 'Fastened', parts: ['Cowl_Upper'], act: ['Lift it off', 'Put it back'] },
  oilDoor: { label: 'Oil access door', kind: 'toggle', on: 'Open', off: 'Closed', parts: ['Oil_Door'], book: 'n-sample' },
  crank: { label: 'Crankshaft', kind: 'crank', scenario: true },
  leak: { label: 'Scenario', kind: 'btn', scenario: true, text: (S, st) => (st.leak ? 'Oil is leaking…' : 'Start the oil leak'), run: (S, st) => { st.leak = true; }, tick: (S, st, dt) => { if (st.leak && !S.frozen) S.k.oilQt = Math.max(1.5, S.k.oilQt - dt * 0.5 * S.timeScale / 6); } },
  climb: { label: 'Elevator', kind: 'btn', text: (S, st) => (S.air.vs > 0 ? 'Climbing at 500 ft/min…' : `Climb ${st.climbFt || 300} feet`), run: (S, st) => { if (S.air.vs) return; S.air.vs = 500; S.air.levelAt = S.air.altTrue + (st.climbFt || 300); } },
  icePitot: { label: 'Scenario', kind: 'btn', scenario: true, text: (S) => (S.k.pitotIn ? 'Pitot inlet and drain hole blocked' : 'Ice blocks the pitot inlet and drain hole'), run: (S) => { S.k.pitotIn = true; S.k.pitotDrain = true; } },
  failAhrs: { label: 'Scenario', kind: 'btn', scenario: true, text: (S) => (S.gl.ahrs ? 'Stop the AHRS' : 'The AHRS has stopped'), run: (S) => { S.gl.ahrs = false; } },
  failPfd: { label: 'Scenario', kind: 'btn', scenario: true, text: (S) => (S.gl.pfd ? 'Switch the left screen off' : 'The left screen is dark'), run: (S) => { S.gl.pfd = false; } },
  failVac: { label: 'Scenario', kind: 'btn', scenario: true, text: (S) => (S.k.pumpL || S.k.pumpR ? 'Fail both vacuum pumps' : 'Both vacuum pumps failed'), run: (S) => { S.k.pumpL = false; S.k.pumpR = false; } },
  pause: { label: 'Picture', kind: 'btn', text: (S) => (S.frozen ? 'Resume' : 'Pause the picture'), run: (S) => S.freeze(!S.frozen) },
  crack: { label: 'Scenario', kind: 'btn', scenario: true, text: (S) => (S.k.crack ? 'The muffler is cracked' : 'Crack the muffler'), run: (S) => { S.k.crack = true; } },
};
const ctlGet = (S, id) => { const c = CTL[id]; if (c.get) return c.get(S); return S.c[id]; };
const ctlSet = (S, id, v) => { const c = CTL[id]; if (c.set) c.set(S, v); else S.set(id, v); };

export function createUI(A, S) {
  const panel = $('#panel'), start = $('#start'), book = $('#book'), dgEl = $('#diagram'), toast = $('#toast');
  let mode = 'start', cur = null, test = null, savedTest = null, toastT = 0, acc = 0, acc2 = 0;
  const U = {};

  // =================================================================== the schematic card
  let dg = null;     // { id, root, q, d }
  function showDiagram(id, { quiz = false } = {}) {
    dgEl.classList.toggle('big', !!DIAGRAMS[id]?.big);
    if (!id || !DIAGRAMS[id]) { dg = null; dgEl.hidden = true; dgEl.innerHTML = ''; layout(); return; }
    if (dg && dg.id === id) { dg.root.classList.toggle('quiz', quiz); return; }
    const d = DIAGRAMS[id];
    const leg = (d.legend || []).map((k) => `<span><i style="border-top-color:${KIND[k].c};${KIND[k].dash ? 'border-top-style:dashed' : ''}"></i>${esc(KIND[k].name)}</span>`).join('');
    dgEl.innerHTML = `<div class="dh"><b>${esc(d.title)}</b><button type="button" data-dgact="min" aria-expanded="true">Hide</button></div>${leg ? `<div class="leg">${leg}</div>` : ''}${diagramSVG(id)}<p class="dnote">${esc(d.note || '')}</p>`;
    dgEl.hidden = false; dgEl.classList.remove('min');
    const root = dgEl.querySelector('svg'); root.classList.toggle('quiz', quiz);
    dg = { id, root, q: makeQ(root), d };
    syncDiagram(); layout();
  }
  function syncDiagram() { if (!dg) return; try { dg.d.sync(S, dg.q, dg.root, cur?.st || test?.qs || {}); } catch (e) { console.error(e); } }
  dgEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-dgact]');
    if (b) { const min = !dgEl.classList.contains('min'); dgEl.classList.toggle('min', min); b.textContent = min ? 'Show' : 'Hide'; b.setAttribute('aria-expanded', String(!min)); layout(); return; }
    const n = e.target.closest('.nd[data-id]'); if (n) onNode(n.dataset.id);
  });
  dgEl.addEventListener('keydown', (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; const n = e.target.closest('.nd[data-id]'); if (!n) return; e.preventDefault(); onNode(n.dataset.id); });
  const nodeEl = (id) => dg?.root.querySelector(`.nd[data-id="${id}"]`);
  const nodeParts = (id) => dg?.d.nodes?.find((n) => n.id === id)?.part || null;
  function markNode(id, cls, on = true) { const e = nodeEl(id); if (e) e.classList.toggle(cls, on); }
  function clearNodeMarks(cls) { dg?.root.querySelectorAll('.' + cls).forEach((e) => e.classList.remove(cls)); }
  // a node on the card chosen: the task decides what it means; otherwise show that part on the airplane
  function onNode(id) {
    const T = curTask();
    if (T && mode === 'study') {
      if (T.t === 'trace') return traceChoose(id);
      if (T.t === 'pick' || T.t === 'explore') { const c = Object.entries(T.cands).find(([, v]) => [].concat(v.node || []).includes(id)); if (c) return pickChoose(c[0]); }
    }
    if (mode === 'test' && test?.q?.kind === 'trace' && !test.checked) return testTrace(id);
    crossHighlight(id);
  }
  function crossHighlight(id, { fromPart } = {}) {
    clearNodeMarks('hl'); markNode(id, 'hl');
    const parts = nodeParts(id); const n = dg?.d.nodes?.find((x) => x.id === id);
    if (parts && !fromPart) { A.hl('dg', parts, { xray: true, color: '#00A6D6' }); A.label('dg', { text: n.label, at: parts[0], color: '#00A6D6', sub: n.tag === 'not modeled' ? 'not in the 3D model' : '' }); }
    else if (!parts) { A.hl('dg', null); A.label('dg', { text: '' }); if (n?.tag) say(`${n.label}: ${n.tag === 'not modeled' ? 'not built in this 3D model' : n.tag}.`); }
  }

  // =================================================================== layout of the cards round the airplane
  function layout() {
    const phone = innerWidth <= 760, t = $('#title').getBoundingClientRect();
    if (!dgEl.hidden) {
      if (phone) {
        // on a phone the card, the airplane and the lesson sheet share the height: the card's drawing shrinks so the
        // airplane keeps about 170 px where there is room. A question comes first: it may be taller, and then the whole drawing
        // still stands above it
        Object.assign(dgEl.style, { left: '8px', right: '8px', top: t.bottom + 6 + 'px', bottom: 'auto', maxHeight: '' });
        const svg = dgEl.querySelector('svg'); if (svg && !dgEl.classList.contains('min')) {
          svg.style.maxHeight = ''; const sheetTop = innerHeight - Math.min(innerHeight * 0.42, 400) - 8, natural = svg.getBoundingClientRect().height;
          const above = dgEl.getBoundingClientRect().bottom - natural, sheet = panel.hidden ? innerHeight : panel.getBoundingClientRect().top, room = Math.min(sheetTop - 12 - 170, Math.max(sheet - 6, above + 120)) - above;
          svg.style.maxHeight = Math.round(Math.max(120, Math.min(natural, room))) + 'px';
        }
      }
      else { const pr = panel.hidden ? null : panel.getBoundingClientRect(); Object.assign(dgEl.style, { left: '14px', right: 'auto', top: t.bottom + 8 + 'px', bottom: 'auto', width: '' }); if (dg?.d.big) dgEl.style.width = Math.min(780, (pr ? pr.left : innerWidth) - 28, (innerHeight - t.bottom - 120) * 1.55) + 'px'; else if (pr && pr.left < 460) dgEl.style.width = Math.max(240, pr.left - 40) + 'px'; }
    }
  }
  addEventListener('resize', layout);
  // on a phone the sheet grows when an answer comes: the drawing makes room for it
  if (window.ResizeObserver) new ResizeObserver(() => { if (innerWidth <= 760 && !panel.hidden) layout(); }).observe(panel);
  function say(text, ms = 3600) { toast.textContent = text; toast.hidden = false; toastT = ms / 1000; }

  // =================================================================== start card and lesson list
  function clearAll() { closeBook(true); A.clear(); S.freeze(false); S.timeScale = 1; showDiagram(null); panel.classList.remove('qmode', 'qc-panel', 'qc-mid'); document.body.classList.remove('qm', 'study'); }
  function showStart() {
    mode = 'start'; cur = null; test = null; savedTest = null; clearAll(); S.setup('cold'); A.view('hero');
    panel.hidden = true; start.hidden = false;
    const p = load(), done = LESSONS.filter((l) => p.lessons?.[l.id]?.done).length;
    start.innerHTML = `<figure class="app-cover" style="--sky:#131617;--sky-d:#131617"><img src="../assets/home/sec-systems-s.webp" srcset="../assets/home/sec-systems-s.webp 560w, ../assets/home/sec-systems.webp 1120w" sizes="440px" width="560" height="350" alt=""></figure><span class="app-kick">Section 4</span><h2 id="start-h">Aircraft Systems and Manuals</h2>
      <p>The Cessna 172S on the ramp, with its systems working. Switch things on in the cockpit, follow what happens behind the panel, and check it in the handbook: electrical, engine, fuel, starting, oil, pitot-static, instruments, flaps and brakes, cabin heat, and the manuals themselves.</p>
      <div class="choices"><button class="primary" id="go-study">Study<small>${done ? `${done} of ${LESSONS.length} lessons done` : 'Eleven lessons and a challenge'}</small></button><button id="go-test">Test<small>${p.run ? `Go on with question ${p.run.i + 1} of ${p.run.ids.length}` : p.best ? `Best ${p.best.right} of ${p.best.of}` : TF.line('systems')}</small></button></div>${p.run ? '<p><button type="button" id="new-test">Start a new test</button></p>' : ''}`;
    $('#go-study').onclick = () => { const p2 = load(); if (!Object.keys(p2.lessons || {}).length) return openLesson('elec', 0); showMenu(); };
    $('#go-test').onclick = () => (resumeTest() || startTest()); if (p.run) $('#new-test').onclick = () => startTest();
    layout(); history.replaceState(null, '', location.pathname + location.search);
  }
  function showMenu() {
    mode = 'menu'; cur = null; test = null; clearAll(); S.setup('cold'); A.view('hero');
    start.hidden = true; panel.hidden = false;
    const p = load().lessons || {};
    panel.innerHTML = `<div class="phead"><p class="eyebrow">Study</p><div class="pbtns"><button data-act="home">Exit</button></div></div>
      <h2>Lessons</h2><p>Each lesson starts with a practical question and works through six moments: find the part, its job, normal operation, one change, the evidence, and a fresh case.</p>
      <ol class="lessons">${ALL.map((l, i) => { const pr = p[l.id]; return `<li><button data-lesson="${l.id}" class="${pr?.done ? 'done' : ''}"><i>${l === CHALLENGE ? '★' : i + 1}</i><span>${esc(l.title)}</span><small>${pr?.done ? 'Done' : pr?.m ? `${pr.m} of ${l.moments.length}` : ''}</small></button></li>`; }).join('')}</ol>
      <div class="foot"><button class="primary" data-act="continue">${Object.keys(p).length ? 'Continue' : 'Start lesson 1'}</button></div>`;
    panel.querySelectorAll('[data-lesson]').forEach((b) => (b.onclick = () => openLesson(b.dataset.lesson, 0)));
    panel.querySelector('[data-act=continue]').onclick = () => { const l = ALL.find((x) => !p[x.id]?.done) || ALL[0]; openLesson(l.id, Math.min(p[l.id]?.m || 0, l.moments.length - 1)); };
    panel.querySelector('[data-act=home]').onclick = showStart;
    layout(); history.replaceState(null, '', '#study');
  }

  // =================================================================== Study: a lesson, moment by moment
  const curTask = () => (cur && !cur.finished && !cur.advancing ? cur.L.moments[cur.mi].tasks[cur.ti] : null);
  function openLesson(id, mi = 0, { fromTest = false } = {}) {
    const L = lessonById(id); if (!L) return showMenu(); mi = Math.max(0, Math.min(L.moments.length - 1, mi | 0));
    mode = 'study'; test = fromTest ? test : null; start.hidden = true; panel.hidden = false;
    cur = { L, li: ALL.indexOf(L), mi: 0, ti: 0, st: {}, log: [], last: null, rec: [], fromTest };
    // moments before the one asked for count as seen (their summaries show in the log)
    for (let i = 0; i < mi; i++) cur.log.push({ k: L.moments[i].k, sum: L.moments[i].sum });
    document.body.classList.add('study');
    enterMoment(mi);
  }
  function enterMoment(mi) {
    const L = cur.L, M = L.moments[mi];
    clearAll(); document.body.classList.add('study');
    Object.assign(cur, { mi, ti: 0, st: {}, rec: [], pending: null, finished: false, advancing: false, tk: {} });
    showDiagram(M.diagram !== undefined ? M.diagram : L.diagram, { quiz: !!M.quiz });
    try { M.enter?.(A, S, cur.st, U); } catch (e) { console.error(e); }
    cur.cockpit = A.inSeat ? A.viewName : M.cockpit || 'seat'; cur.inside = A.inSeat ? M.inside || 'hero' : A.viewName;
    startTask(); renderLesson(); layout();
    history.replaceState(null, '', `#study/${L.id}/${mi}`);
  }
  function startTask() {
    const T = curTask(); cur.tk = { held: 0, picked: new Set(), wrong: new Set(), seq: 0, seen: new Set(), step: 0 };
    A.pickable(null); clearNodeMarks('traced'); clearNodeMarks('target'); dimWires(null);
    if (!T) return;
    try { T.enter?.(A, S, cur.st); T.prep?.(S); } catch (e) { console.error(e); }
    if (T.t === 'pick' || T.t === 'explore') {
      const parts = Object.fromEntries(Object.entries(T.cands).filter(([, c]) => c.parts).map(([id, c]) => [id, c.parts]));
      A.pickable({ parts, on: pickChoose, hover: (id) => hoverCand(T, id) });
      if (T.show) for (const [id, c] of Object.entries(T.cands)) { A.hl('cand:' + id, c.parts, { pulse: true, xray: false }); A.label('cand:' + id, { text: c.label, at: c.parts[0], color: '#FF5E1A' }); }
    } else if (T.t === 'do' || (T.t === 'predict' && T.multi && nextDo())) {
      // a multi-choice prediction is locked in by working the control that follows it, on the panel or on the airplane
      const D = T.t === 'do' ? T : nextDo(), parts = {}; for (const id of [].concat(D.ctl || [])) if (CTL[id]?.parts) parts[id] = CTL[id].parts;
      A.pickable({ parts, on: (id) => ctlClick(id), hover: () => {} });
    } else if (T.t === 'trace') {
      A.pickable({ parts: T.parts || {}, on: traceChoose, hover: () => {} });
      if (dg) dimWires(T.wires ? [] : null);
    } else diagramPickable();
  }
  // with no task asking for a click, a part on the airplane that the card shows lights up its box on the card
  function diagramPickable() {
    if (!dg?.d.nodes) { A.pickable(null); return; }
    const parts = {}; for (const n of dg.d.nodes) if (n.part) parts[n.id] = n.part;
    A.pickable({ parts, on: (id) => { crossHighlight(id, { fromPart: true }); A.hl('dg', nodeParts(id), { xray: true }); A.label('dg', { text: dg.d.nodes.find((n) => n.id === id).label, at: nodeParts(id)[0], color: '#00A6D6' }); }, hover: () => {} });
  }
  function dimWires(revealed) {
    if (!dg) return; const T = curTask();
    dg.root.querySelectorAll('.wr').forEach((w) => w.classList.toggle('dimw', Array.isArray(revealed) && T?.wires ? !revealed.includes(w.dataset.id) : false));
  }
  function hoverCand(T, id) { if (T.show) return; A.hl('hover', id ? T.cands[id].parts : null, { pulse: false, opacity: 0.3 }); }

  // ---------- the panel ----------
  const termHTML = (html) => String(html || '').replace(/\[\[(\w+)\|([^\]]+)\]\]/g, (_, k, t) => `<button type="button" class="term${cur.tk?.seen?.has(k) ? ' seen' : ''}" data-term="${k}">${t}</button>`);
  function renderLesson() {
    panel.classList.add('qc-panel'); panel.classList.remove('qc-mid');
    const { L, mi } = cur, M = L.moments[mi], n = L.moments.length;
    const isCh = L === CHALLENGE;
    const strip = `<ol class="moments" aria-label="Moments of this lesson">${L.moments.map((m, i) => `<li><button type="button" title="${esc(MOMENT_HELP[m.k] || '')}" data-moment="${i}" class="${i < mi || (i === mi && cur.finished) ? 'done' : i === mi ? 'now' : ''}" ${i <= mi || load().lessons?.[L.id]?.m > i ? '' : 'disabled'} aria-current="${i === mi ? 'step' : 'false'}">${esc(MOMENT_NAMES[m.k] || m.title)}</button></li>`).join('')}</ol>`;
    const vb = `<div class="viewbar" role="group" aria-label="Views"><button type="button" data-view="seat" class="${A.inSeat ? 'on' : ''}">Cockpit</button><button type="button" data-view="out" class="${!A.inSeat ? 'on' : ''}">Airplane</button><button type="button" data-act="book">Handbook</button><span class="sp"></span><button type="button" data-act="pause" aria-pressed="${S.frozen}">${S.frozen ? 'Resume' : 'Pause'}</button><button type="button" data-act="stepf" ${S.frozen ? '' : 'disabled'}>Step</button></div>`;
    const log = cur.log.length || cur.last ? `<ul class="log">${cur.log.map((x) => `<li><b>✓ ${esc(MOMENT_NAMES[x.k])}:</b> ${esc(x.sum)}</li>`).join('')}${cur.last ? `<li class="full"><b>${esc(MOMENT_NAMES[cur.last.k])}, what you saw:</b>${cur.last.html}</li>` : ''}</ul>` : '';
    let mo = `<section class="mo" aria-labelledby="mo-h"><h3 class="mt" id="mo-h">${mi + 1}. ${esc(MOMENT_NAMES[M.k])}: ${esc(M.title)}</h3>${MOMENT_HELP[M.k] ? `<p class="mhelp">${esc(MOMENT_HELP[M.k])}</p>` : ''}<p class="condl">Right now</p><ul class="conds" id="conds" aria-label="Right now">${condsHTML()}</ul><div class="body">${termHTML(M.body)}</div>${cur.rec.join('')}`;
    if (!cur.finished) mo += taskHTML();
    mo += '</section>';
    let end = '';
    if (cur.finished) {
      const next = ALL[cur.li + 1];
      end = `<div class="endbox"><h3>Remember</h3><p>${esc(L.remember)}</p></div><p class="src">Sources: ${L.src.map((id) => srcLink(id)).join('; ')}</p><p class="acs">ACS: ${esc(L.acs)}</p>
        <div class="foot">${cur.fromTest ? '<button class="primary" data-act="backtest">Back to the test</button>' : `<button data-act="menu">Lessons</button>${next ? `<button class="primary" data-act="nextlesson">Next: ${esc(next.short)}</button>` : '<button class="primary" data-act="test">Take the test</button>'}`}</div>`;
    }
    panel.innerHTML = `<div class="phead"><p class="eyebrow">${isCh ? 'Final challenge' : `Lesson ${cur.li + 1} of ${LESSONS.length}`} · ${esc(L.short)}</p><div class="pbtns">${cur.fromTest ? '<button data-act="backtest">Back to the test</button>' : '<button data-act="menu">Lessons</button>'}<button data-act="home">Exit</button></div></div>
      <h2>${esc(L.title)}</h2><p class="pq">${esc(L.q)}</p>${strip}${vb}${log}${mo}${end}`;
    wireLesson();
    const target = panel.querySelector(cur.finished ? '.endbox' : '.task') || panel.querySelector('.mo');
    // keep the top of the panel (lesson, question, moments) in view unless the task would be cut off
    // (the view bar stays pinned at the top of the panel, so the task is placed below it)
    if (target) { const bar = panel.querySelector('.viewbar')?.offsetHeight || 0, need = target.offsetTop + Math.min(target.offsetHeight, panel.clientHeight * 0.75) - panel.clientHeight + 16; panel.scrollTop = Math.max(0, Math.min(target.offsetTop - 12 - bar, need)); }
  }
  function condsHTML() { const M = cur.L.moments[cur.mi]; let list = []; try { list = M.conds ? M.conds(S, cur.st) : []; } catch { list = []; } return list.map((c) => `<li>${esc(c)}</li>`).join(''); }
  const srcLink = (id) => { const p = passage(id); if (!p) return esc(id); const d = DOCS[p.doc], href = p.link ? LINKS[p.link] : d.link; const t = `${d.name} (${d.ver}), p. ${p.page}: ${p.title}`; return `<button type="button" class="linkish" data-src="${id}">${esc(t)}</button>${href ? ` <a href="${href}" target="_blank" rel="noopener">(open)</a>` : ''}`; };

  // a task: what is asked (big) and what to do (the line with the hand), as on every question of the course
  const TB = (main, how, { id = '', label = '' } = {}) => `${label ? `<p class="qc-step">${label}</p>` : ''}${Q.ask(main, { id, html: true, tag: 'h3' })}${Q.todo(how, true)}`;
  // what an "explore" task tells about each part, and where a part can be clicked (the glass cockpit is only on its drawing)
  const lab2 = (T) => T.lab || ['Information from', 'Power'];
  const onWhat = () => (dg?.d.big ? 'on the picture' : `on the airplane${dg ? ' or on the diagram' : ''}`);
  function taskHTML() {
    const T = curTask(); if (!T) return '';
    const tk = cur.tk;
    if (T.t === 'predict') {
      const sel = tk.sel || new Set();
      const how = T.multi ? (nextDo() ? 'Choose every answer you expect (more than one can be right). Then do the step under the answers to see what really happens.' : 'Choose every answer you expect.') : 'What do you think? Pick one answer. Then you see what really happens.';
      return `<div class="task qc" role="group" aria-labelledby="tq">${TB(esc(T.q), how, { id: 'tq' })}
        ${Q.answers(T.choices.map((c, i) => ({ t: c, k: i })), { at: 'data-pchoice', picked: sel, label: 'tq', multi: T.multi })}</div>${T.multi ? nextDoHTML() : ''}`;
    }
    if (T.t === 'do') return doHTML(T);
    if (T.t === 'pick') {
      return `<div class="task qc">${TB(T.ask, T.show ? 'It is highlighted on the airplane. Click it there, or choose it in the list below.' : `Click it ${onWhat()}, or choose it in the list below.`)}
        <div class="cands qc-chips">${Object.entries(T.cands).map(([id, c]) => `<button type="button" data-cand="${id}" class="${tk.wrong.has(id) ? 'wrong' : tk.picked.has(id) ? 'right' : ''}">${esc(c.label)}</button>`).join('')}</div><div id="tfb">${tk.fb || ''}</div></div>`;
    }
    if (T.t === 'explore') {
      const last = tk.last ? T.cands[tk.last] : null;
      return `<div class="task qc">${TB(T.ask, `Choose each one in the list below or ${onWhat()}. ${T.need.filter((x) => tk.seen.has(x)).length} of the ${T.need.length} needed so far.`)}<div class="cands qc-chips">${Object.entries(T.cands).map(([id, c]) => `<button type="button" data-cand="${id}" class="${tk.seen.has(id) ? 'done' : ''}">${esc(c.label)}</button>`).join('')}</div>
        ${last ? `<div class="pred"><b>${esc(last.label)}</b><br>${lab2(T)[0]}: ${esc(last.info)}<br>${lab2(T)[1]}: ${esc(last.power)}</div>` : ''}</div>`;
    }
    if (T.t === 'terms') { const keys = Object.keys(cur.L.moments[cur.mi].terms); return `<div class="task qc">${TB('Choose each underlined word in the text above.', `Each one is shown ${dg?.d.big ? 'on the picture' : `on the airplane${dg ? ' and on the diagram' : ''}`}. ${keys.filter((k) => tk.seen.has(k)).length} of ${keys.length} done.`)}</div>`; }
    if (T.t === 'trace') {
      const names = T.names || {}, ids = shuffle(Object.keys(names)), done = T.order.slice(0, tk.seq);
      tk.btnOrder = tk.btnOrder || ids;
      return `<div class="task qc">${TB(esc(T.ask), `Choose them one at a time, in order: on the ${dg?.d.big ? 'picture' : 'diagram'}${T.parts ? ', on the airplane' : ''} or in the list below. ${tk.seq} of ${T.order.length} done.`)}
        <div class="cands qc-chips">${tk.btnOrder.map((id) => `<button type="button" data-trace="${id}" class="${done.includes(id) ? 'done' : ''}" ${done.includes(id) ? 'disabled' : ''}>${esc(names[id])}</button>`).join('')}</div>${done.length ? `<p class="hint">So far: ${done.map((d) => esc(names[d])).join(', ')}</p>` : ''}</div>`;
    }
    if (T.t === 'choice') {
      const sel = tk.sel || new Set();
      return `<div class="task qc" role="group" aria-labelledby="tq">${TB(esc(T.q), T.multi ? Q.TODO.many : Q.TODO.one + (T.book ? ' The handbook is open to you.' : ''), { id: 'tq' })}
        ${Q.answers(T.choices.map((c, i) => ({ t: c, k: i })), { at: 'data-cchoice', picked: sel, label: 'tq', multi: T.multi })}
        ${T.multi ? '<div class="qc-check"><button class="primary" data-act="checkmulti">Check</button></div>' : ''}${T.book ? '<p><button type="button" data-act="booktoc">Open the handbook</button></p>' : ''}</div>`;
    }
    if (T.t === 'book') return `<div class="task qc">${TB(esc(T.ask), T.guided ? 'Press “Open the handbook”. This first look-up is guided, one step at a time.' : 'Press “Open the handbook”, then use its contents or the search box.')}<p><button type="button" class="primary" data-act="booktask">Open the handbook</button></p></div>`;
    if (T.t === 'match') {
      return `<div class="task qc">${TB(esc(T.ask), 'For each line, choose the answer that goes with it.')}${T.items.map(([q, a], i) => `<div class="cw"><span>${esc(q)}</span><div class="seg" role="group" aria-label="${esc(q)}">${T.options.map((o) => `<button type="button" data-match="${i}:${o}" aria-pressed="${tk.match?.[i] === o}" class="${tk.match?.[i] === o ? (o === a ? 'right' : 'wrong') : ''}">${o}</button>`).join('')}</div></div>`).join('')}</div>`;
    }
    return '';
  }
  function nextDo() { const N = cur.L.moments[cur.mi].tasks[cur.ti + 1]; return N && N.t === 'do' ? N : null; }
  function nextDoHTML() { const N = cur.L.moments[cur.mi].tasks[cur.ti + 1]; return N && N.t === 'do' ? doHTML(N, true) : ''; }
  function doHTML(T, early = false) {
    const steps = T.steps ? `<ol class="sub">${T.steps.map((s, i) => `<li class="${i < cur.tk.step ? 'ok' : i === cur.tk.step ? 'now' : ''}">${esc(s.ask)}</li>`).join('')}</ol>` : '';
    const n = [].concat(T.ctl || []).length, how = `${T.steps ? 'Work through the steps in order. ' : ''}Use the ${n > 1 ? 'controls' : 'control'} below${CTL_PARTS(T) ? ', or click it on the airplane' : ''}. The lesson goes on by itself once it has happened.`;
    return `<div class="task qc${early ? ' early' : ''}">${TB(T.ask, how, { label: early ? 'Then' : '' })}${steps}<div class="ctls">${[].concat(T.ctl || []).map((id) => ctlHTML(id)).join('')}</div></div>`;
  }
  const CTL_PARTS = (T) => [].concat(T.ctl || []).some((id) => CTL[id]?.parts);
  function ctlHTML(id) {
    const c = CTL[id]; if (!c) return ''; const v = ctlGet(S, id), bk = c.book ? `<button type="button" class="bk" data-ctlbook="${id}" title="Where the handbook describes it">Handbook</button>` : '';
    if (c.kind === 'toggle') { const on = v > 0.5 || v === true; return `<div class="cw" data-ctl="${id}"><span>${esc(c.label)}</span><div class="seg"><button type="button" data-set="${id}:0" aria-pressed="${!on}">${esc(c.off || 'OFF')}</button><button type="button" data-set="${id}:1" aria-pressed="${on}">${esc(c.on || 'ON')}</button></div>${bk}</div>`; }
    if (c.kind === 'seg') return `<div class="cw" data-ctl="${id}"><span>${esc(c.label)}</span><div class="seg">${c.opts.map(([val, t]) => `<button type="button" data-set="${id}:${val}" aria-pressed="${v === val}">${esc(t)}</button>`).join('')}</div>${bk}</div>`;
    if (c.kind === 'range') return `<div class="cw" data-ctl="${id}"><span>${esc(c.label)}</span><input type="range" min="0" max="1" step="0.01" value="${v}" data-range="${id}" aria-label="${esc(c.label)}"><output>${esc(c.fmt(v))}</output>${bk}</div>`;
    if (c.kind === 'key') return `<div class="cw" data-ctl="key"><span>${esc(c.label)}</span><div class="seg">${['OFF', 'R', 'L', 'BOTH'].map((t, i) => `<button type="button" data-set="key:${i}" aria-pressed="${v === i}">${t}</button>`).join('')}<button type="button" class="hold${v === 4 ? ' down' : ''}" data-hold="key" aria-pressed="${v === 4}">Hold START</button></div>${bk}</div>`;
    if (c.kind === 'crank') return `<div class="cw" data-ctl="crank"><span>${esc(c.label)}</span><input type="range" min="0" max="720" step="5" value="${Math.round(S.e.crank % 721)}" data-crank aria-label="Crankshaft angle"><output>${Math.round(S.e.crank % 721)}°</output></div>`;
    if (c.kind === 'btn') return `<div class="cw" data-ctl="${id}"><span>${esc(c.label)}</span><button type="button" class="${c.scenario ? '' : 'primary'}" data-run="${id}">${esc(c.text(S, cur?.st || {}))}</button></div>`;
    return '';
  }
  function updateControls() {
    panel.querySelectorAll('.cw[data-ctl]').forEach((row) => {
      const id = row.dataset.ctl, c = CTL[id]; if (!c) return; const v = ctlGet(S, id);
      row.querySelectorAll('[data-set]').forEach((b) => { const val = +b.dataset.set.split(':')[1]; b.setAttribute('aria-pressed', String(c.kind === 'toggle' ? (val === 1) === (v > 0.5 || v === true) : v === val)); });
      const r = row.querySelector('[data-range]'); if (r && document.activeElement !== r && !r.matches(':active')) { r.value = v; row.querySelector('output').textContent = c.fmt(v); }
      const h = row.querySelector('[data-hold]'); if (h) { h.classList.toggle('down', v === 4); h.setAttribute('aria-pressed', String(v === 4)); }
      const run = row.querySelector('[data-run]'); if (run) { const t = c.text(S, cur?.st || {}); if (run.textContent !== t) run.textContent = t; }
      const cr = row.querySelector('[data-crank]'); if (cr && document.activeElement !== cr) { cr.value = Math.round(S.e.crank % 721); row.querySelector('output').textContent = Math.round(S.e.crank % 721) + '°'; }
    });
    const steps = panel.querySelectorAll('.sub li'); steps.forEach((li, i) => { li.className = i < cur?.tk?.step ? 'ok' : i === cur?.tk?.step ? 'now' : ''; });
  }
  function wireLesson() {
    panel.querySelectorAll('[data-act]').forEach((b) => (b.onclick = () => lessonAct(b.dataset.act)));
    panel.querySelectorAll('[data-moment]').forEach((b) => (b.onclick = () => { const i = +b.dataset.moment; if (i === cur.mi && !cur.finished) return; cur.log = cur.log.slice(0, i); cur.last = null; enterMoment(i); }));
    panel.querySelectorAll('[data-view]').forEach((b) => (b.onclick = () => { if (b.dataset.view === 'seat') { if (!A.inSeat) A.view(cur.cockpit || 'seat'); } else if (A.inSeat) A.view(cur.inside || 'hero'); setTimeout(() => panel.querySelectorAll('[data-view]').forEach((x) => x.classList.toggle('on', (x.dataset.view === 'seat') === A.inSeat)), 50); }));
    panel.querySelectorAll('[data-term]').forEach((b) => (b.onclick = () => termChoose(b.dataset.term)));
    panel.querySelectorAll('[data-pchoice]').forEach((b) => (b.onclick = () => predictChoose(+b.dataset.pchoice)));
    panel.querySelectorAll('[data-cchoice]').forEach((b) => (b.onclick = () => choiceChoose(+b.dataset.cchoice)));
    panel.querySelectorAll('[data-cand]').forEach((b) => (b.onclick = () => pickChoose(b.dataset.cand)));
    panel.querySelectorAll('[data-trace]').forEach((b) => (b.onclick = () => traceChoose(b.dataset.trace)));
    panel.querySelectorAll('[data-match]').forEach((b) => (b.onclick = () => { const [i, o] = b.dataset.match.split(':'); matchChoose(+i, o); }));
    panel.querySelectorAll('[data-src]').forEach((b) => (b.onclick = () => openBook({ at: 'psg:' + b.dataset.src })));
    wireControls(panel);
  }
  function wireControls(root) {
    root.querySelectorAll('[data-set]').forEach((b) => (b.onclick = () => { const [id, v] = b.dataset.set.split(':'); ctlSet(S, id, +v); updateControls(); }));
    root.querySelectorAll('[data-range]').forEach((r) => (r.oninput = () => { const id = r.dataset.range; ctlSet(S, id, +r.value); r.parentElement.querySelector('output').textContent = CTL[id].fmt(+r.value); }));
    root.querySelectorAll('[data-crank]').forEach((r) => (r.oninput = () => { const v = +r.value; S.e.crank = v; const st = cur.st; st.crankMax = Math.max(st.crankMax || 0, v); (st.seen = st.seen || new Set()).add(Math.min(3, Math.floor(v / 180))); r.parentElement.querySelector('output').textContent = v + '°'; S.step(0); }));
    root.querySelectorAll('[data-run]').forEach((b) => (b.onclick = () => { CTL[b.dataset.run].run(S, cur?.st || test?.qs || {}); updateControls(); }));
    root.querySelectorAll('[data-ctlbook]').forEach((b) => (b.onclick = () => openBook({ at: 'psg:' + CTL[b.dataset.ctlbook].book })));
    root.querySelectorAll('[data-hold]').forEach((b) => {
      const down = (e) => { e.preventDefault(); if (S.c.key !== 4) { S.set('key', 4); updateControls(); } };
      const up = () => { if (S.c.key === 4) { S.set('key', 3); updateControls(); } };
      b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); b.addEventListener('pointercancel', up);
      b.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) down(e); });
      b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') up(); });
    });
  }
  // a click on a control on the airplane works it the way the real one moves
  function ctlClick(id) {
    const c = CTL[id], v = ctlGet(S, id);
    if (c.kind === 'toggle') ctlSet(S, id, v > 0.5 || v === true ? 0 : 1);
    else if (c.kind === 'seg') { const i = c.opts.findIndex(([x]) => x === v); ctlSet(S, id, c.opts[(i + 1) % c.opts.length][0]); }
    else if (c.kind === 'range') ctlSet(S, id, v > 0.5 ? 0 : 1);
    else if (c.kind === 'key') { if (v < 3) S.set('key', v + 1); else if (v === 3) say('Hold START with the button in the panel: it springs back when you let go.'); }
    updateControls();
  }

  // ---------- task handlers ----------
  function rec(html) { cur.rec.push(html); }
  function termChoose(k) {
    const M = cur.L.moments[cur.mi], t = M.terms?.[k]; if (!t) return;
    cur.tk.seen.add(k);
    if (t.book) { openBook(t.book === 'toc' ? { at: 'toc' } : { at: 'psg:' + t.book.split(':')[0], mark: t.book }); }
    else {
      if (t.view) A.view(t.view);
      if (t.parts) { A.hl('term', t.parts, { xray: true, color: '#00A6D6' }); A.label('term', { text: t.label, at: t.parts[0], color: '#00A6D6', sub: t.sub }); } else if (t.sub) say(`${t.label}: ${t.sub}`, 7000);
      clearNodeMarks('hl'); for (const n of [].concat(t.node || [])) markNode(n, 'hl');
    }
    panel.querySelectorAll(`[data-term="${k}"]`).forEach((b) => b.classList.add('seen'));
    const T = curTask(); if (T?.t === 'terms') { const all = Object.keys(M.terms); const h = panel.querySelector('.task .hint'); if (h) h.textContent = `${all.filter((x) => cur.tk.seen.has(x)).length} of ${all.length} seen`; if (all.every((x) => cur.tk.seen.has(x))) setTimeout(() => { if (curTask() === T) doneTask(); }, 700); }
  }
  function predictChoose(i) {
    const T = curTask(); if (!T || T.t !== 'predict') return;
    const sel = cur.tk.sel || (cur.tk.sel = new Set());
    if (T.multi) { sel.has(i) ? sel.delete(i) : sel.add(i); panel.querySelectorAll('[data-pchoice]').forEach((b) => b.setAttribute('aria-pressed', String(sel.has(+b.dataset.pchoice)))); return; }
    sel.add(i); cur.pending = { T, sel: new Set([i]) };
    rec(`<p class="pred">Your prediction: ${esc(T.choices[i])}</p>`); doneTask();
  }
  // the prediction is marked once the student has seen what happens
  function resolvePrediction() {
    const p = cur.pending; if (!p) return; cur.pending = null; const T = p.T, ans = [].concat(T.answer);
    const ok = ans.length === p.sel.size && ans.every((i) => p.sel.has(i));
    cur.rec = cur.rec.filter((r) => !r.startsWith('<p class="pred">Your prediction'));
    rec(answered(T, p.sel, ok, ok ? 'You were right.' : 'It went another way.'));
  }
  // an answered question as it stays on the page: the same answers in the same places, and the reasons below
  const whys = (T) => T.choices.map((c, i) => `<li><b>${LETTERS[i]}:</b> ${esc(T.why[i])}</li>`).join('');
  function answered(T, sel, ok, word = null) {
    const ans = [].concat(T.answer), mine = [...sel].find((i) => !ans.includes(i));
    return `<div class="qc" data-done>${Q.ask(T.q, { id: '', tag: 'h3' })}${Q.answers(T.choices.map((c, i) => ({ t: c, k: i, right: ans.includes(i) })), { picked: sel, done: true, label: '' })}${Q.result({ ok, word, mine: T.multi || mine == null ? '' : esc(T.why[mine]), letter: T.multi ? '' : LETTERS[ans[0]], why: T.multi ? '' : esc(T.why[ans[0]]), more: T.multi ? `<ul class="qc-list">${whys(T)}</ul>` : '' })}</div>`;
  }
  function choiceChoose(i) {
    const T = curTask(); if (!T || T.t !== 'choice') return; const sel = cur.tk.sel || (cur.tk.sel = new Set());
    if (T.multi) { sel.has(i) ? sel.delete(i) : sel.add(i); panel.querySelectorAll('[data-cchoice]').forEach((b) => b.setAttribute('aria-pressed', String(sel.has(+b.dataset.cchoice)))); return; }
    sel.clear(); sel.add(i); finishChoice(T, sel);
  }
  function finishChoice(T, sel) {
    const ans = [].concat(T.answer), ok = ans.length === sel.size && ans.every((i) => sel.has(i));
    rec(answered(T, sel, ok));
    try { T.then?.(A, S, cur.st); } catch (e) { console.error(e); }
    doneTask();
  }
  function pickChoose(id) {
    const T = curTask(); if (!T || (T.t !== 'pick' && T.t !== 'explore')) return; const c = T.cands[id]; if (!c) return;
    if (T.t === 'explore') {
      cur.tk.seen.add(id); cur.tk.last = id; if (c.parts) { A.hl('cand', c.parts, { xray: false, color: '#00A6D6' }); A.label('cand', { text: c.label, at: c.parts[0], color: '#00A6D6', sub: c.power }); } else { clearNodeMarks('hl'); for (const n of [].concat(c.node || [])) markNode(n, 'hl'); }
      if (T.need.every((x) => cur.tk.seen.has(x))) { rec(`<ul class="res">${[...cur.tk.seen].map((k) => `<li><b class="y">${esc(T.cands[k].label)}</b>: ${esc(T.cands[k].info)}. ${lab2(T)[1]}: ${esc(T.cands[k].power)}.</li>`).join('')}</ul>`); return doneTask(); }
      return renderLesson();
    }
    const ans = [].concat(T.answer);
    if (!ans.includes(id)) {
      cur.tk.wrong.add(id); cur.tk.fb = `<p class="verdict no">${esc(T.wrong?.[id] || 'Not that one.')}</p>`;
      if (c.parts) { A.hl('wrong', c.parts, { color: '#B3261E', pulse: false, opacity: 0.45 }); setTimeout(() => A.hl('wrong', null), 900); }
      return renderLesson();
    }
    cur.tk.picked.add(id); if (!c.parts) for (const n of [].concat(c.node || [])) markNode(n, 'hl'); else A.hl('cand:' + id, c.parts, { color: '#1E7A46', pulse: false, opacity: 0.45 });
    if (!ans.every((x) => cur.tk.picked.has(x))) { cur.tk.fb = '<p class="verdict ok">Yes. There is one more.</p>'; return renderLesson(); }
    for (const k of Object.keys(T.cands)) { A.label('cand:' + k, {}); if (!ans.includes(k)) A.hl('cand:' + k, null); }
    try { T.onRight?.(A, S, cur.st); } catch (e) { console.error(e); }
    rec(T.right ? `<div class="after">${T.right}</div>` : `<p class="verdict ok">Found it: ${esc(ans.map((a) => T.cands[a].label).join(' and '))}.</p>`);
    doneTask();
  }
  function traceChoose(id) {
    const T = curTask(); if (!T || T.t !== 'trace') return; const want = T.order[cur.tk.seq];
    if (id !== want) {
      if (T.order.slice(0, cur.tk.seq).includes(id)) return;
      const nm = T.names?.[id] || id; say(T.order.includes(id) ? `${nm} comes later on this path.` : `${nm} is not on this path.`);
      nodeEl(id)?.classList.add('shake'); setTimeout(() => nodeEl(id)?.classList.remove('shake'), 400);
      panel.querySelector(`[data-trace="${id}"]`)?.classList.add('shake', 'wrong'); setTimeout(() => panel.querySelector(`[data-trace="${id}"]`)?.classList.remove('shake', 'wrong'), 500);
      return;
    }
    cur.tk.seq++; markNode(id, 'traced');
    if (T.parts?.[id]) { A.hl('trace:' + id, T.parts[id], { xray: true, color: '#FF5E1A', pulse: false, opacity: 0.4 }); }
    if (T.wires) dimWires(T.wires.slice(0, cur.tk.seq).flat());
    try { T.onStep?.(A, S, cur.st, cur.tk.seq - 1); } catch (e) { console.error(e); }
    if (cur.tk.seq >= T.order.length) { dimWires(null); rec(`<p class="verdict ok">Traced: ${T.order.map((o) => esc(T.names?.[o] || o)).join(', ')}.</p>`); return doneTask(); }
    renderLesson();
  }
  function matchChoose(i, o) {
    const T = curTask(); if (!T || T.t !== 'match') return; const m = cur.tk.match || (cur.tk.match = {}); m[i] = o;
    if (o !== T.items[i][1]) say(`Not Section ${o}. Think about what kind of question it is.`);
    if (T.items.every(([, a], k) => m[k] === a)) { rec(`<ul class="res">${T.items.map(([q, a]) => `<li><b class="y">${a}</b> ${esc(q)}</li>`).join('')}</ul>`); return doneTask(); }
    renderLesson();
  }
  function lessonAct(a) {
    if (a === 'home') return showStart();
    if (a === 'menu') return showMenu();
    if (a === 'test') return startTest();
    if (a === 'backtest') return backToTest();
    if (a === 'nextlesson') return openLesson(ALL[cur.li + 1].id, 0);
    if (a === 'book') return openBook({ at: 'psg:' + (cur.L.moments[cur.mi].book || cur.L.book) });
    if (a === 'booktoc') return openBook({ at: 'toc' });
    if (a === 'booktask') { const T = curTask(); return openBook({ at: T.guided ? 'toc' : 'toc', task: T }); }
    if (a === 'pause') { S.freeze(!S.frozen); return renderLessonKeepScroll(); }
    if (a === 'stepf') { if (!S.frozen) return; S.freeze(false); for (let i = 0; i < 5; i++) S.step(0.1, 0); S.freeze(true); updateControls(); return; }
    if (a === 'checkmulti') { const T = curTask(); return finishChoice(T, cur.tk.sel || new Set()); }
  }
  function renderLessonKeepScroll() { const y = panel.scrollTop; renderLesson(); panel.scrollTop = y; }

  // one task done: the next one, or the moment is complete
  function doneTask() {
    const M = cur.L.moments[cur.mi], T = M.tasks[cur.ti];
    try { T.onDone?.(A, S, cur.st); } catch (e) { console.error(e); }
    if (T.t !== 'predict' && cur.pending) resolvePrediction();
    cur.ti++;
    if (cur.ti >= M.tasks.length) return momentDone();
    startTask(); renderLesson();
  }
  function momentDone() {
    const L = cur.L, M = L.moments[cur.mi];
    const p = load(); p.lessons = p.lessons || {}; const pr = p.lessons[L.id] || {}; pr.m = Math.max(pr.m || 0, cur.mi + 1);
    if (cur.mi === L.moments.length - 1) pr.done = true; p.lessons[L.id] = pr; save(p);
    const html = cur.rec.join('') + (M.after || '');
    if (cur.mi >= L.moments.length - 1) { cur.finished = true; cur.last = null; cur.log.push({ k: M.k, sum: M.sum }); cur.rec = [`<div class="after">${html}</div>`]; A.pickable(null); return renderLesson(); }
    // the result stays in view for a moment before the next one starts
    cur.advancing = true; renderLessonKeepScroll();
    if (REC) return;   // recording mode: a shot opens each moment itself (a real-time timer would not land on the same frame)
    setTimeout(() => {
      if (!cur || cur.L !== L || !cur.advancing) return;
      cur.log.push({ k: M.k, sum: M.sum }); cur.last = { k: M.k, html };
      enterMoment(cur.mi + 1);
    }, 1100);
  }

  // =================================================================== the handbook drawer
  let bk = null;
  function openBook({ at = 'toc', task = null, test: inTest = false, mark = null } = {}) {
    if (!bk) bk = { open: false };
    if (!bk.open) { bk.wasFrozen = S.frozen; bk.wasHeld = false; S.freeze(true); A.hold(true); }
    Object.assign(bk, { open: true, view: 'toc', pid: null, sec: null, query: '', task, inTest, gi: 0, found: false, sel: null, mark });
    if (at.startsWith('psg:')) { bk.view = 'psg'; bk.pid = at.slice(4); } else if (at.startsWith('sec:')) { bk.view = 'sec'; bk.sec = at.slice(4); }
    book.hidden = false; document.body.classList.add('book-open'); renderBook();
    book.querySelector('[data-bk=close]')?.focus({ preventScroll: true });
  }
  function closeBook(silent = false) {
    if (!bk?.open) return; const wasTask = bk.task, found = bk.found;
    bk.open = false; book.hidden = true; book.innerHTML = ''; document.body.classList.remove('book-open');
    S.freeze(!!bk.wasFrozen); A.hold(false); A.hl('book', null); A.label('book', {});
    if (silent) return;
    if (mode === 'study' && wasTask && found && curTask() === wasTask) doneTask();
    else if (mode === 'study') renderLessonKeepScroll();
    if (mode === 'test' && test?.q?.kind === 'book' && bk.sel && !test.checked) testAnswerBook(bk.sel);
  }
  const coach = () => (bk.task?.guided && !bk.inTest ? bk.task.guided[bk.gi] : null);
  function renderBook() {
    const d = bk; let body = '';
    const crumbs = [`<button type="button" data-bknav="toc">Contents</button>`];
    if (d.view === 'sec' || d.view === 'psg') { const sn = d.view === 'psg' ? passage(d.pid)?.sec : d.sec; const sec = SECTIONS.find((s) => String(s.n) === String(sn)); if (sec) crumbs.push(`<button type="button" data-bknav="sec:${sec.n}">${sec.n === 'F' ? '' : 'Section ' + sec.n + ': '}${esc(sec.name)}</button>`); }
    if (d.view === 'psg') crumbs.push(esc(passage(d.pid)?.title || ''));
    if (d.view === 'search') crumbs.push(`Search: “${esc(d.query)}”`);
    const c = coach();
    if (c) body += `<p class="coach">Step ${d.gi + 1} of ${d.task.guided.length}. ${c.say}</p>`;
    else if (d.task && !d.found) body += `<p class="coach"><b>Find it:</b> ${esc(d.task.ask || d.task.q || '')}${d.inTest ? ' Select the line, then go back to the airplane to submit it.' : ''}</p>`;
    if (d.found && !d.inTest) body += `<div class="found"><b>Found.</b> ${esc(d.task.found || '')}<br><button type="button" class="primary" data-bk="close">Back to the airplane</button></div>`;
    if (d.inTest && d.sel) body += `<div class="found">Selected: ${esc(selText(d.sel))}<br><button type="button" class="primary" data-bk="close">Submit this and go back</button></div>`;
    if (d.view === 'toc') {
      body += `<button type="button" class="sel applies" data-sel="applies"><b>Applies to:</b> ${esc(DOCS.im.applies)}</button>`;
      body += `<p class="doc">${esc(DOCS.im.name)}, ${esc(DOCS.im.ver)}, with Section 7 pages as marked</p><ul class="toc">${SECTIONS.map((s) => `<li><button type="button" data-toc="${s.n}" ${s.off ? 'disabled' : ''}><i>${s.n === 'F' ? '·' : s.n}</i>${esc(s.name)}<small>${esc(s.sub)}</small></button></li>`).join('')}</ul>`;
    } else if (d.view === 'sec') {
      const list = PASSAGES.filter((p) => String(p.sec) === String(d.sec));
      body += list.length ? `<ul class="toc">${list.map((p) => `<li><button type="button" data-psg="${p.id}"><i>${esc(p.page.split(' ')[0])}</i>${esc(p.title)}<small>${esc(DOCS[p.doc].name)}${p.doc === 'n3' ? ' (G1000 version)' : ''}</small></button></li>`).join('')}</ul>` : '<p class="none">Nothing from this section is used here.</p>';
    } else if (d.view === 'search') {
      const res = search(d.query);
      body += res.length ? `<ul class="toc">${res.map((p) => `<li><button type="button" data-psg="${p.id}"><i>${esc(p.page.split(' ')[0])}</i>${esc(p.title)}<small>${p.sec === 'F' ? 'FAA reference' : 'Section ' + p.sec} · ${esc(DOCS[p.doc].name)}</small></button></li>`).join('')}</ul>` : '<p class="none">No passages match. Try fewer or different words, or use the contents.</p>';
    } else if (d.view === 'psg') body += passageHTML(passage(d.pid));
    book.innerHTML = `<div class="bh"><div class="row"><b>Handbook</b><button type="button" data-bk="close">${d.inTest ? (d.sel ? 'Submit and go back' : 'Back to the question') : 'Back to the airplane'}</button></div>
      <div class="row"><input type="search" placeholder="Search: e.g. fuel grades, oil pressure" value="${esc(d.query)}" aria-label="Search the handbook"></div><div class="crumbs">${crumbs.join(' › ')}</div></div><div class="bb">${body}</div>`;
    wireBook();
    // the step the guide is waiting for is outlined
    if (c) { const el = coachEl(c.target); if (el) { el.classList.add('coachme'); } }
    if (d.mark) book.querySelector(`[data-sel="${d.mark}"]`)?.classList.add('mine');
  }
  function coachEl(target) {
    if (target === 'applies') return book.querySelector('[data-sel="applies"]');
    if (target.startsWith('toc:')) return book.querySelector(`[data-toc="${target.slice(4)}"]`);
    if (target.startsWith('psg:')) return book.querySelector(`[data-psg="${target.slice(4)}"]`);
    if (target.startsWith('line:')) return book.querySelector(`[data-sel="${target.slice(5)}"]`);
    if (target.startsWith('fig:')) return book.querySelector(`[data-fig="${target.slice(4)}"]`);
    return null;
  }
  function selText(id) { if (id === 'applies') return 'Applies to: ' + DOCS.im.applies; const [pid, lid] = id.split(':'); const p = passage(pid); const l = p?.lines?.find((x) => x[0] === lid); if (l) return l[1]; const r = p?.table?.rows.find((x) => x[0] === lid); return r ? r.slice(1).filter(Boolean).join(' · ') : id; }
  function passageHTML(p) {
    if (!p) return '<p class="none">Not found.</p>'; const d = DOCS[p.doc], href = p.link ? LINKS[p.link] : d.link;
    const kind = p.kind === 'quote' ? '<span class="kind q">Handbook wording</span>' : p.kind === 'figure' ? '<span class="kind s">Redrawn figure</span>' : '<span class="kind s">Summary</span>';
    let h = `<div class="pg"><h4>${esc(p.title)}${kind}</h4><p class="ref">${esc(d.name)}, ${esc(d.ver)}, p. ${esc(p.page)}${href ? ` · <a href="${href}" target="_blank" rel="noopener">open the source</a>` : ''}</p>`;
    if (p.doc !== 'im') h += `<p class="applies"><b>Applies to:</b> ${esc(d.applies)}</p>`;
    if (p.table) h += `<p class="ref">${p.table.head.map(esc).join(' · ')}</p>` + p.table.rows.map((r) => `<button type="button" class="sel" data-sel="${p.id}:${r[0]}"><b>${esc(r[1])}</b>${r[2] ? ` · red ${esc(r[2])}` : ''}${r[3] ? ` · green ${esc(r[3])}` : ''}${r[4] ? ` · red ${esc(r[4])}` : ''}</button>`).join('');
    if (p.fig) h += figHTML(p);
    h += (p.lines || []).map(([id, t, st]) => `<button type="button" class="sel ${st || ''}" data-sel="${p.id}:${id}">${esc(t)}</button>`).join('');
    if (p.parts?.length && !bk.inTest) h += `<p><button type="button" data-bkparts="${p.id}">Show it on the airplane</button></p>`;
    return h + '</div>';
  }
  function figHTML(p) {
    // the lower panel as seen from the pilot's seat (left at the left), with the handbook's item numbers
    const X = (r) => 20 + (r + 0.52) * 520, Y = (h) => 20 + (1.25 - h) * 520;
    const call = p.fig.map(([n, name, part, r, h]) => `<g class="co" data-fig="${n}" tabindex="0" role="button" aria-label="${n}: ${esc(name)}"><line x1="${X(r)}" y1="${Y(h)}" x2="${X(r)}" y2="${Y(h) - 18 - (n % 2) * 16}" stroke="#18232B" stroke-width="1"/><circle cx="${X(r)}" cy="${Y(h) - 26 - (n % 2) * 16}" r="10"/><text x="${X(r)}" y="${Y(h) - 22 - (n % 2) * 16}" font-size="10.5" text-anchor="middle" font-weight="700">${n}</text><circle cx="${X(r)}" cy="${Y(h)}" r="3.4" fill="#18232B" stroke="none"/></g>`).join('');
    return `<div class="fig"><svg viewBox="0 0 560 300" role="group" aria-label="Instrument panel figure"><rect x="10" y="40" width="540" height="${Y(0.76) - 40}" rx="10" fill="#EEF1F3" stroke="#B9C1C6"/>
      <rect x="${X(-0.5)}" y="${Y(1.5)}" width="${X(-0.12) - X(-0.5)}" height="${Y(1.25) - Y(1.5)}" fill="#fff" stroke="#C5CDD2"/><text x="${X(-0.31)}" y="${Y(1.25) - 8}" font-size="10" text-anchor="middle" fill="#55616A">flight instruments above</text>
      <rect x="${X(-0.06)}" y="${Y(0.98)}" width="${X(0.06) - X(-0.06)}" height="${Y(0.76) - Y(0.98)}" fill="#E1E6E9" stroke="#C5CDD2"/><text x="${X(0)}" y="${Y(0.77) - 4}" font-size="9" text-anchor="middle" fill="#55616A">pedestal</text>
      ${call}</svg><p class="figcap">${p.fig.map(([n, name]) => `${n} ${esc(name)}`).join(' · ')}. Choose a number to see it on the airplane.</p></div>`;
  }
  function wireBook() {
    book.querySelectorAll('[data-bk=close]').forEach((b) => (b.onclick = () => closeBook()));
    const inp = book.querySelector('input[type=search]'); let tmr = 0;
    inp.oninput = () => { clearTimeout(tmr); tmr = setTimeout(() => { bk.query = inp.value; bk.view = inp.value.trim() ? 'search' : 'toc'; renderBook(); const i2 = book.querySelector('input[type=search]'); i2.focus(); i2.setSelectionRange(i2.value.length, i2.value.length); }, 250); };
    book.querySelectorAll('[data-bknav]').forEach((b) => (b.onclick = () => { const v = b.dataset.bknav; if (v === 'toc') { bk.view = 'toc'; bk.query = ''; } else { bk.view = 'sec'; bk.sec = v.slice(4); } renderBook(); }));
    book.querySelectorAll('[data-toc]').forEach((b) => (b.onclick = () => { coachHit('toc:' + b.dataset.toc); bk.view = 'sec'; bk.sec = b.dataset.toc; renderBook(); }));
    book.querySelectorAll('[data-psg]').forEach((b) => (b.onclick = () => { coachHit('psg:' + b.dataset.psg); bk.view = 'psg'; bk.pid = b.dataset.psg; renderBook(); book.querySelector('.bb').scrollTop = 0; }));
    book.querySelectorAll('[data-sel]').forEach((b) => (b.onclick = () => selChoose(b.dataset.sel, b)));
    book.querySelectorAll('[data-fig]').forEach((g) => { const go = () => figChoose(+g.dataset.fig); g.onclick = go; g.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }; });
    book.querySelectorAll('[data-bkparts]').forEach((b) => (b.onclick = () => { const p = passage(b.dataset.bkparts); A.hl('book', p.parts, { xray: true, color: '#00A6D6' }); A.label('book', { text: p.title, at: p.parts[0], color: '#00A6D6' }); }));
  }
  // the guide moves on when its step is done
  function coachHit(target) { const c = coach(); if (!c || c.target !== target) return false; bk.gi++; if (bk.gi >= bk.task.guided.length) bk.found = true; return true; }
  function selChoose(id, el) {
    if (coach()) { const hit = coachHit(id === 'applies' ? 'applies' : 'line:' + id); renderBook(); if (!hit) say('Follow the outlined step first.'); return; }
    if (bk.inTest) { bk.sel = id; renderBook(); return; }
    if (bk.task && !bk.found) {
      if ([].concat(bk.task.target).includes(id)) { bk.found = true; bk.sel = id; renderBook(); book.querySelector(`[data-sel="${id}"]`)?.classList.add('yes'); return; }
      el.classList.add('no'); setTimeout(() => el.classList.remove('no'), 700); say('Not this line. Read the heading again, or search.'); return;
    }
    book.querySelectorAll('.sel.mine').forEach((x) => x.classList.remove('mine')); el.classList.add('mine');
    const p = passage(id.split(':')[0]); if (p?.parts?.length) { A.hl('book', p.parts, { xray: true, color: '#00A6D6' }); }
  }
  function figChoose(n) {
    const p = passage('s-panel'), f = p.fig.find((x) => x[0] === n); if (!f) return;
    book.querySelectorAll('.co').forEach((g) => g.classList.toggle('on', +g.dataset.fig === n));
    A.hl('book', [f[2]], { xray: true, color: '#00A6D6' }); A.label('book', { text: `${n}: ${f[1]}`, at: f[2], color: '#00A6D6' });
    if (coach()) { if (coachHit('fig:' + n)) renderBook(); }
  }

  // =================================================================== Test
  function startTest(only) {
    mode = 'test'; cur = null; clearAll(); start.hidden = true; panel.hidden = false;
    const p = load(), recent = new Set(p.recent || []);
    const byC = {}; for (const q of BANK) (byC[q.concept] = byC[q.concept] || []).push(q);
    const pick = [], used = new Set();
    // the two benchmark items are always in a test; the rest is one question per concept
    for (const b of ['pitot-bench', 'diag-bench']) { const q = shuffle(BANK.filter((x) => x.bench === b)).sort((x, y) => recent.has(x.id) - recent.has(y.id))[0]; if (q) { pick.push(q); used.add(q.id); } }
    for (const c of shuffle(Object.keys(byC))) {
      if (pick.length >= TEST_LEN) break; if (pick.some((q) => q.concept === c)) continue;
      const opts = shuffle(byC[c].filter((q) => !used.has(q.id))).sort((a, b) => recent.has(a.id) - recent.has(b.id)); if (!opts[0]) continue;
      pick.push(opts[0]); used.add(opts[0].id);
    }
    let queue = shuffle(pick);
    // no two of the same kind in a row where that can be helped
    for (let i = 1; i < queue.length; i++) if (queue[i].kind === queue[i - 1].kind) { const j = queue.findIndex((q, k) => k > i && q.kind !== queue[i - 1].kind); if (j > 0) [queue[i], queue[j]] = [queue[j], queue[i]]; }
    if (Array.isArray(only)) { queue = []; used.clear(); for (const id of only) { const q = BANK.find((b) => b.id === id); if (q) { queue.push(q); used.add(id); } } }
    test = { queue, used, i: -1, right: 0, results: [] };
    nextQuestion();
  }
  // the student's place: saved with every question and every answer, gone when the test is finished
  function keepRun() { const t = test, p = load(); p.run = { ids: t.queue.map((q) => q.id), i: t.i, results: t.results, order: t.order, pool: t.pool, checked: t.checked, picked: t.picked, sel: [...t.sel], seq: t.seq, book: t.bookSel || null }; save(p); }
  function dropRun() { const p = load(); if (p.run) { delete p.run; save(p); } }
  function resumeTest() {
    const r = load().run, queue = r?.ids?.map((id) => BANK.find((q) => q.id === id)); if (!queue?.length || queue.includes(undefined) || !queue[r.i] || (r.order?.length || 0) !== (queue[r.i].choices?.length || 0)) return false;
    mode = 'test'; cur = null; savedTest = null; clearAll(); start.hidden = true; panel.hidden = false; document.body.classList.remove('study');
    test = { queue, used: new Set(r.ids), i: r.i, right: r.results.filter((x) => x.ok).length, results: r.results, q: queue[r.i], order: r.order || null, pool: r.pool || null, picked: r.checked ? r.picked : null, sel: new Set(r.checked ? r.sel : []), seq: r.checked ? r.seq : [], bookSel: r.book, oral: 0, checked: r.checked };
    setupQuestion(); if (test.checked) grade0(); else renderQ(); layout(); history.replaceState(null, '', '#test'); return true;
  }
  // a question that says all in words needs no picture: its card stands in the middle, and the airplane rests behind it
  const wordsOnly = (q) => (q.written && !q.reveal && !q.revealDiagram && q.kind !== 'pick' && q.kind !== 'trace') || q.kind === 'oral' && !q.setup;
  function setupQuestion() {
    const q = test.q; clearAll(); document.body.classList.add('qm'); panel.classList.add('qmode', 'qc-panel'); panel.classList.toggle('qc-mid', wordsOnly(q));
    test.qs = { revealed: false };
    if (q.written) { S.setup('cold'); A.view('hero'); }
    else { try { q.setup?.(A, S, test.qs); } catch (e) { console.error(e); } if (q.view) A.view(q.view); }
    showDiagram(q.diagram && !q.written ? q.diagram : null, { quiz: true });
    if (q.kind === 'pick') {
      const parts = Object.fromEntries(q.cands.map((c, i) => [String(i), c.parts]));
      A.pickable({ parts, on: (i) => testChoose(+i), hover: (i) => A.hl('hover', i == null ? null : q.cands[+i].parts, { pulse: false, opacity: 0.3 }) });
      q.cands.forEach((c, i) => A.label('pin' + i, { text: LETTERS[i], at: c.at || c.parts[0], color: '#1D5FA8', pin: true }));
    }
    if (q.kind === 'trace' && dg) dg.root.querySelectorAll('.wr').forEach((w) => w.classList.add('later'));
  }
  function nextQuestion() {
    test.i++; if (test.i >= test.queue.length) return showResults();
    test.q = test.queue[test.i]; test.picked = null; test.sel = new Set(); test.order = test.q.choices ? shuffle(test.q.choices.map((_, i) => i)) : null; test.checked = false; test.seq = []; test.oral = 0; test.pool = test.q.pool ? shuffle(test.q.pool) : null;
    if (test.q.keepOrder) test.order = test.q.choices.map((_, i) => i);
    setupQuestion(); renderQ(); layout(); keepRun(); history.replaceState(null, '', '#test');
  }
  function renderQ() {
    const { q, checked } = test, n = test.queue.length;
    const todo = { choice: wordsOnly(q) ? Q.TODO.one : 'Look at the picture. Then pick one answer.', multi: Q.TODO.many, pick: Q.TODO.plane, trace: `Click them in the right order, on the diagram or here. ${test.seq.length} of ${q.order?.length} done.`, book: q.choices ? 'Look it up in the handbook if you like. Then pick one answer.' : 'Open the handbook, find the line, and pick it there.', oral: test.oral ? 'Compare it with your own answer.' : 'Say your answer out loud, or in your head. Then look.' }[q.kind];
    let body = Q.situation(q.given) + Q.ask(q.q) + Q.todo(todo);
    if (!checked) {
      if (q.kind === 'choice' || q.kind === 'multi' || (q.kind === 'book' && q.choices)) body += choicesHTML();
      if (q.kind === 'pick') body += partsHTML();
      if (q.kind === 'trace') body += `<div class="cands qc-chips">${test.pool.map((id) => { const k = test.seq.indexOf(id); return `<button type="button" data-ttrace="${id}" ${k >= 0 ? 'disabled class="done"' : ''}>${k >= 0 ? `<b>${k + 1}</b>` : ''}${esc(q.names[id])}</button>`; }).join('')}${test.seq.length ? '<button type="button" class="qc-link" data-act="undo">Take the last one back</button>' : ''}</div>`;
      if (q.kind === 'book') body += `<p class="qc-open"><button type="button" class="${q.choices ? '' : 'primary'}" data-act="tbook">Open the handbook</button></p>`;
      if (q.kind === 'oral' && test.oral) body += `<section class="qc-model"><h3>A good answer</h3><p>${esc(q.model)}</p></section><p class="qc-self">Did your answer say this?</p>`;
    } else body += resultHTML();
    const foot = checked ? Q.button(test.i === n - 1 ? Q.WORDS.last : Q.WORDS.next, 'data-act="nextq"') : q.kind === 'multi' ? Q.button(Q.WORDS.check, 'data-act="checkmulti"', { off: !test.sel.size }) : q.kind === 'oral' ? (test.oral ? Q.button('No, I missed a part', 'data-self="0"', { main: false }) + Q.button('Yes, I had it', 'data-self="1"') : Q.button('Show a good answer', 'data-act="oralshow"')) : '';
    panel.innerHTML = `<div class="qc" ${checked ? 'data-done' : ''}>${Q.top({ n: test.i + 1, of: n, done: test.results.length, facts: TF.first('systems', n), stop: 'data-act="quit"' })}<div class="qbody">${body}</div>${Q.foot(foot)}</div>`;
    panel.scrollTop = 0; wireQ();
  }
  function choicesHTML() {
    const { q, order } = test, ans = [].concat(q.answer), multi = q.kind === 'multi';
    return Q.answers(order.map((i) => ({ t: q.choices[i], k: i, right: ans.includes(i) })), { at: 'data-tchoice', picked: test.sel, done: test.checked, multi, });
  }
  const partsHTML = () => { const { q, checked } = test; return Q.answers(q.cands.map((c, i) => ({ t: checked && c.name ? `Part ${LETTERS[i]}: ${c.name}` : `Part ${LETTERS[i]}`, k: i, right: i === q.answer })), { at: 'data-tchoice', picked: test.picked, done: checked, cls: 'qc-short' }); };
  function resultHTML() {
    const { q } = test, r = test.results[test.results.length - 1], ok = r.ok, o = { ok, more: q.explain ? `<p>${q.explain}</p>` : '' }; let h = '';
    if (q.kind === 'choice' || q.kind === 'multi' || (q.kind === 'book' && q.choices)) {
      const ans = [].concat(q.answer); h = choicesHTML();
      if (q.kind === 'multi') o.more = `<ul class="qc-list">${test.order.map((i, k) => `<li><b>${LETTERS[k]}:</b> ${esc(q.why[i])}</li>`).join('')}</ul>${o.more}`;
      else { o.mine = esc(q.why[test.picked]); o.letter = LETTERS[test.order.indexOf(ans[0])]; o.why = esc(q.why[ans[0]]); }
    }
    if (q.kind === 'pick') { h = partsHTML(); o.mine = q.cands[test.picked]?.why ? esc(q.cands[test.picked].why) : ''; }
    if (q.kind === 'trace') { o.mine = `You clicked: ${test.seq.map((s) => esc(q.names[s])).join(', ')}.`; o[ok ? 'why' : 'truth'] = `${q.order.map((s) => esc(q.names[s])).join(', then ')}.`; }
    if (q.kind === 'book' && !q.choices) { const t = [].concat(q.target)[0]; o.mine = `You picked: ${esc(test.bookSel ? selText(test.bookSel) : 'nothing')}`; o[ok ? 'why' : 'truth'] = `${esc(selText(t))} (${esc(cite(t.split(':')[0]))})`; }
    if (q.kind === 'oral') { h = `<section class="qc-model"><h3>A good answer</h3><p>${esc(q.model)}</p></section>`; o.word = ok ? 'You had it.' : 'You missed a part.'; }
    const alt = BANK.find((b) => b.concept === q.concept && !test.used.has(b.id));
    return h + Q.result(o) + Q.learn([{ t: 'See the worked example', at: 'data-act="worked"' }, alt && { t: 'Try another question on this', at: 'data-act="another"' }]) + Q.source((q.src || []).map((id) => srcLink(id)).join('; '));
  }
  function wireQ() {
    panel.querySelectorAll('[data-tchoice]').forEach((b) => (b.onclick = () => testChoose(+b.dataset.tchoice)));
    panel.querySelectorAll('[data-ttrace]').forEach((b) => (b.onclick = () => testTrace(b.dataset.ttrace)));
    panel.querySelectorAll('[data-self]').forEach((b) => (b.onclick = () => grade(b.dataset.self === '1')));
    panel.querySelectorAll('[data-src]').forEach((b) => (b.onclick = () => openBook({ at: 'psg:' + b.dataset.src })));
    panel.querySelectorAll('[data-act]').forEach((b) => (b.onclick = () => {
      const a = b.dataset.act;
      if (a === 'nextq') return nextQuestion();
      if (a === 'quit') { showStart(); return say('Your place in the test is saved.'); }
      if (a === 'checkmulti') { test.picked = null; return grade([].concat(test.q.answer).length === test.sel.size && [].concat(test.q.answer).every((i) => test.sel.has(i))); }
      if (a === 'tbook') return test.q.choices ? openBook({ at: 'toc' }) : openBook({ at: 'toc', task: test.q, test: true });
      if (a === 'oralshow') { test.oral = 1; return renderQ(); }
      if (a === 'undo') { test.seq.pop(); markTrace(); return renderQ(); }
      if (a === 'another') { const alt = shuffle(BANK.filter((x) => x.concept === test.q.concept && !test.used.has(x.id)))[0]; if (alt) { test.used.add(alt.id); test.queue.splice(test.i + 1, 0, alt); keepRun(); say('Next: another question on the same idea.'); b.disabled = true; } return; }
      if (a === 'worked') return goWorked();
    }));
  }
  function testChoose(i) {
    if (!test || test.checked) return; const q = test.q;
    if (q.kind === 'multi') { test.sel.has(i) ? test.sel.delete(i) : test.sel.add(i); panel.querySelectorAll('[data-tchoice]').forEach((b) => b.setAttribute('aria-pressed', String(test.sel.has(+b.dataset.tchoice)))); const c = panel.querySelector('[data-act=checkmulti]'); if (c) c.disabled = !test.sel.size; return; }
    if (q.kind === 'pick') { test.picked = i; return grade(i === q.answer); }
    test.sel = new Set([i]); test.picked = i; grade(i === q.answer);
  }
  function markTrace() { clearNodeMarks('traced'); for (const id of test.seq) markNode(id, 'traced'); }
  function testTrace(id) {
    const q = test.q; if (test.checked || q.kind !== 'trace' || test.seq.includes(id) || !q.names[id]) return;
    test.seq.push(id); markTrace();
    if (test.seq.length >= q.order.length) return grade(q.order.every((x, k) => test.seq[k] === x));
    renderQ();
  }
  function testAnswerBook(id) { test.bookSel = id; grade([].concat(test.q.target).includes(id)); }
  // the question for the course's list of mistakes
  function mistake(q) {
    const ans = [].concat(q.answer), one = q.choices && !Array.isArray(q.answer), show = q.choices ? ans.map((i) => `${q.choices[i]}: ${q.why[i].replace(/^(Yes|Right): /, '')}`).join('\n') : q.kind === 'pick' ? q.cands[q.answer].name : q.kind === 'trace' ? q.order.map((s) => q.names[s]).join(', then ') : q.kind === 'oral' ? q.model : `${selText([].concat(q.target)[0])} (${cite([].concat(q.target)[0].split(':')[0])})`;
    return { q: q.q, d: (q.given || []).join('\n'), ...(one ? { c: q.choices, a: q.answer, w: q.why } : { show }), why: q.explain, src: (q.src || []).map((id) => { const p = passage(id); return p ? `${DOCS[p.doc].name}, p. ${p.page}: ${p.title}` : id; }).join('; '), go: `systems/#study/${CONCEPTS[q.concept].at.join('/')}`, pic: ['pick', 'trace', 'book'].includes(q.kind) || !!q.diagram };
  }
  const mark = marker('systems', BANK, mistake);
  function grade(ok) {
    const q = test.q; test.checked = true; mark(ok, q); if (ok) test.right++;
    test.results.push({ id: q.id, concept: q.concept, ok });
    // what was hidden while the question was open is shown now: values on the card, the paths, the evidence
    test.qs.revealed = true; if (q.revealDiagram) showDiagram(q.revealDiagram); if (dg) { dg.root.classList.remove('quiz'); dg.root.querySelectorAll('.wr.later').forEach((w) => w.classList.remove('later')); }
    A.pickable(null);
    if (q.kind === 'pick') q.cands.forEach((c, i) => { A.label('pin' + i, { text: i === q.answer || i === test.picked ? `${LETTERS[i]}: ${c.name}` : LETTERS[i], at: c.at || c.parts[0], color: i === q.answer ? '#1E7A46' : i === test.picked ? '#B3261E' : '#5B6770' }); if (i === q.answer) A.hl('ans', c.parts, { color: '#1E7A46', pulse: true }); });
    try { q.reveal?.(A, S, test.qs); } catch (e) { console.error(e); }
    renderQ(); keepRun();
    panel.querySelector('[data-act=nextq]')?.focus({ preventScroll: true }); Q.reveal(panel);
  }
  function goWorked() {
    const at = CONCEPTS[test.q.concept]?.at; if (!at) return; savedTest = test;
    openLesson(at[0], at[1], { fromTest: true });
  }
  function backToTest() {
    if (!savedTest) return showStart(); test = savedTest; savedTest = null; cur = null; mode = 'test'; clearAll(); document.body.classList.remove('study');
    setupQuestion(); grade0(); layout();
  }
  // re-show an answered question as it was (after a visit to the worked example)
  function grade0() { test.qs.revealed = true; if (test.q.revealDiagram) showDiagram(test.q.revealDiagram); if (dg) { dg.root.classList.remove('quiz'); dg.root.querySelectorAll('.wr.later').forEach((w) => w.classList.remove('later')); } A.pickable(null); try { test.q.reveal?.(A, S, test.qs); } catch (e) { console.error(e); } renderQ(); }
  function showResults() {
    mode = 'results'; dropRun(); const res = test?.results || [], right = res.filter((r) => r.ok).length, of = res.length, full = of >= 16 && of >= test.queue.length;
    if (of && !test.saved) {
      test.saved = true; const p = load(); const old = p.best?.of >= 16 ? p.best : null, better = !old || right / of > old.right / old.of || (right / of === old.right / old.of && of > old.of);
      if (full && better) p.best = { right, of };   // only a test done to the end counts, and it replaces an old short one
      p.last = { right, of }; p.recent = res.map((r) => r.id); save(p);
    }
    const missed = [...new Set(res.filter((r) => !r.ok).map((r) => r.concept))], good = [...new Set(res.filter((r) => r.ok).map((r) => r.concept))].filter((c) => !missed.includes(c));
    clearAll(); S.setup('cold'); A.view('hero'); panel.hidden = false; start.hidden = true;
    panel.innerHTML = `<div class="phead"><p class="eyebrow">Test results</p><div class="pbtns"><button data-act="home">Exit</button></div></div>
      <p class="score">${right} of ${of}</p><p>${of ? (missed.length ? 'Work through the examples below, then test again: you will get different situations.' : 'Every idea in this test was right.') : 'No questions answered.'}</p>
      ${full ? passLine('systems', right, of) : of ? '<p class="passline no">You stopped before the end. Only a finished test counts.</p>' : ''}
      ${missed.length ? `<h3>Ideas to practice</h3><div class="result-list">${missed.map((c) => `<button data-practise="${c}"><b>${esc(CONCEPTS[c]?.title || c)}</b><br><small>Worked example: ${esc(lessonById(CONCEPTS[c]?.at[0])?.title || '')}, ${esc(MOMENT_NAMES[lessonById(CONCEPTS[c]?.at[0])?.moments[CONCEPTS[c]?.at[1]]?.k] || '')}</small></button>`).join('')}</div>` : ''}
      ${good.length ? `<h3>Right</h3><ul>${good.map((c) => `<li>${esc(CONCEPTS[c]?.title || c)}</li>`).join('')}</ul>` : ''}
      <div class="foot"><button data-act="menu">Study</button><button class="primary" data-act="again">Take another test</button></div>`;
    panel.querySelectorAll('[data-practise]').forEach((b) => (b.onclick = () => { const at = CONCEPTS[b.dataset.practise].at; openLesson(at[0], at[1]); }));
    panel.querySelector('[data-act=home]').onclick = showStart; panel.querySelector('[data-act=menu]').onclick = showMenu; panel.querySelector('[data-act=again]').onclick = () => startTest();
    layout(); history.replaceState(null, '', '#test');
  }

  // =================================================================== keyboard
  addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || /^(input|textarea|select)$/i.test(document.activeElement?.tagName || '')) return;
    if (e.key === 'Escape' && bk?.open) { e.preventDefault(); closeBook(); return; }
    if (bk?.open) return;
    const k = e.key.toLowerCase(); if (k.length !== 1) return;
    if (mode === 'test' && test?.q && !test.checked) {
      const q = test.q, n = 'abcdef'.indexOf(k) >= 0 ? 'abcdef'.indexOf(k) : '123456'.indexOf(k);
      if (n < 0) return;
      if (q.kind === 'pick' && n < q.cands.length) { e.preventDefault(); return testChoose(n); }
      if ((q.kind === 'choice' || q.kind === 'multi' || (q.kind === 'book' && q.choices)) && n < test.order.length) { e.preventDefault(); return testChoose(test.order[n]); }
    }
    if (mode === 'study') {
      const T = curTask(); const n = 'abcdef'.indexOf(k); if (n < 0 || !T) return;
      if (T.t === 'predict' && n < T.choices.length) { e.preventDefault(); predictChoose(n); }
      else if (T.t === 'choice' && n < T.choices.length) { e.preventDefault(); choiceChoose(n); }
    }
  });

  // =================================================================== every frame
  function frame(dt) {
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) toast.hidden = true; }
    dg?.q.tick();
    if (mode === 'study' && cur && !cur.finished) {
      const M = cur.L.moments[cur.mi];
      for (const id of Object.keys(CTL)) if (CTL[id].tick) CTL[id].tick(S, cur.st, dt);
      const T = curTask();
      if (T?.t === 'do' && !(bk?.open)) {
        if (T.steps) { const s = T.steps[cur.tk.step]; if (s && s.until(S, cur.st)) { cur.tk.step++; updateControls(); } }
        const ok = T.steps ? cur.tk.step >= T.steps.length : T.until(S, cur.st);
        cur.tk.held = ok ? cur.tk.held + dt : 0;
        if (ok && cur.tk.held >= (T.hold ?? 1)) doneTask();
      }
      if (T?.t === 'predict' && T.multi) {
        // a multi-choice prediction is locked in by working the control that follows it
        const N = M.tasks[cur.ti + 1];
        if (N?.t === 'do') { const go = N.until(S, cur.st); if (go || Object.keys(CTL).some((id) => [].concat(N.ctl || []).includes(id) && cur.tk.base?.[id] !== undefined && cur.tk.base[id] !== ctlGet(S, id))) { cur.pending = { T, sel: new Set(cur.tk.sel || []) }; cur.ti++; cur.tk = { held: 0, picked: new Set(), wrong: new Set(), seq: 0, seen: new Set(), step: 0 }; try { N.enter?.(A, S, cur.st); } catch (e2) { console.error(e2); } A.pickable({ parts: Object.fromEntries([].concat(N.ctl).filter((id) => CTL[id]?.parts).map((id) => [id, CTL[id].parts])), on: ctlClick, hover: () => {} }); renderLessonKeepScroll(); } }
        if (!cur.tk.base && N?.t === 'do') { cur.tk.base = {}; for (const id of [].concat(N.ctl || [])) cur.tk.base[id] = ctlGet(S, id); }
      }
    }
    if (mode === 'test') for (const id of Object.keys(CTL)) if (CTL[id].tick) CTL[id].tick(S, test?.qs || {}, dt);
    acc += dt; acc2 += dt;
    if (acc >= 0.1) { acc = 0; syncDiagram(); }
    if (acc2 >= 0.3) { acc2 = 0; if (mode === 'study' && cur) { const c = $('#conds'); if (c) { const h = condsHTML(); if (c.innerHTML !== h) c.innerHTML = h; } updateControls(); const vb = panel.querySelector('[data-act=pause]'); if (vb) { vb.textContent = S.frozen ? 'Resume' : 'Pause'; vb.setAttribute('aria-pressed', String(S.frozen)); const sb = panel.querySelector('[data-act=stepf]'); if (sb) sb.disabled = !S.frozen; } } }
  }

  // =================================================================== open where the link says
  const h = location.hash.slice(1);
  const m = h.match(/^study\/(\w+)\/(\d)$/);
  if (m && lessonById(m[1])) openLesson(m[1], +m[2]);
  else if (h === 'study') showMenu();
  else if (h === 'test') resumeTest() || startTest();
  else showStart();

  Object.assign(U, { say, showDiagram });
  return {
    frame, layout, get mode() { return mode; }, get cur() { return cur; }, get test() { return test; }, get book() { return bk; },
    openLesson, showMenu, startTest, showDiagram, showStart, openBook, closeBook, curTask, CTL, bank: BANK, lessons: ALL, concepts: CONCEPTS,
    state: () => ({ mode, lesson: cur?.L.id, mi: cur?.mi, ti: cur?.ti, task: curTask()?.t, finished: cur?.finished, advancing: cur?.advancing, q: test?.q?.id, qi: test?.i, n: test?.queue.length, checked: test?.checked, right: test?.right, book: !!bk?.open, frozen: S.frozen }),
  };
}
