// Section 3, How Airplanes Fly: the panel, the cards around the airplane, Study and Test.
// Study: each step goes predict -> try -> why, with one clear primary button at a time. Test: fresh situations in a
// shuffled order, the evidence stays hidden until the answer is checked, a missed concept comes back later in a
// different situation, and the results send you to the exercise that teaches each missed concept.
import * as TF from '../../../assets/ready/testfacts.js';
import { LESSONS, CONCEPTS } from './lessons.js';
import { BANK } from './bank.js';
import { srcHTML } from './sources.js';
import { marker } from '../mistakes.js';
import { passLine } from '../passline.js';
import * as Q from '../../../assets/ready/qcard.js';

const KEY = 'aviation-academy-flight-v1';
const TEST_LEN = 12;
const $ = (s) => document.querySelector(s);
const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const save = (p) => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode: progress just isn't kept */ } };
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const LETTERS = 'ABCD';

const STEPS = LESSONS.flatMap((l, li) => l.steps.map((s, si) => ({ s, l, li, si })));
const find = (id) => STEPS.find((x) => x.s.id === id);

const mark = marker('flight', BANK, (q) => ({ q: q.q, d: (q.cond || []).join('\n'), c: q.choices, a: q.answer, w: q.why, src: srcHTML(q.src || []), go: `aero/#study/${CONCEPTS[q.concept].step}`, pic: q.kind !== 'written' }));
export function createUI(A) {
  const panel = $('#panel'), start = $('#start'), inset = $('#inset'), gauges = $('#gauges'), cond = $('#cond'), toast = $('#toast');
  let mode = 'start';
  let cur = null;          // Study: { x (STEPS entry), st, phase, order, picked, si (steps pressed), seg, checked }
  let test = null;         // Test: { queue, pool, i, right, results[], q, qs, order, picked, checked, followed:Set }
  let backTo = null;       // Study opened from a question or from the results: 'test' or 'results'
  let lastInset = '', lastGauges = '', acc = 0, toastT = 0;

  // ---------- the cards around the airplane ----------
  function layout() {
    const phone = innerWidth <= 760, title = $('#title').getBoundingClientRect();
    const pr = panel.hidden ? null : panel.getBoundingClientRect();
    if (phone) {
      // on a phone the "held the same" line moves into the lesson sheet (see .cond-in), and the card sits beside the title, or under it where the title needs the whole line
      if (!inset.hidden) Object.assign(inset.style, { left: 'auto', right: '8px', top: (title.right > innerWidth - 16 - inset.offsetWidth ? title.bottom + 6 : title.top) + 'px', bottom: 'auto' });
      const bottom = pr ? innerHeight - pr.top + 6 : 12;
      Object.assign(gauges.style, { left: '8px', right: 'auto', bottom: bottom + 'px', top: 'auto' });
    } else {
      if (!inset.hidden) Object.assign(inset.style, { left: '14px', top: title.bottom + 8 + 'px', bottom: 'auto' });
      Object.assign(cond.style, { left: '14px', bottom: '14px', top: 'auto', right: 'auto', maxWidth: pr ? Math.max(260, pr.left - 40) + 'px' : '' });
      const ch = cond.hidden ? 0 : cond.getBoundingClientRect().height + 6;
      Object.assign(gauges.style, { left: '14px', bottom: 14 + ch + 'px', top: 'auto', right: 'auto', maxWidth: pr ? Math.max(260, pr.left - 40) + 'px' : '' });
    }
  }
  addEventListener('resize', layout);
  function setCond(list) {
    cond.hidden = !list || !list.length;
    if (!cond.hidden) cond.innerHTML = '<b>Held the same:</b> ' + list.map((c) => `<span>${esc(c)}</span>`).join(' · ');
  }
  function drawInset(force = false) {
    const f = cur ? cur.x.s.inset : test?.q?.inset;
    if (!f) { if (!inset.hidden) { inset.hidden = true; inset.innerHTML = ''; lastInset = ''; layout(); } return; }
    const o = cur ? f(A, cur.st) : f(A, test.qs);
    if (!o) { inset.hidden = true; lastInset = ''; return; }
    const html = o.svg + (o.cap ? `<p class="cap">${o.cap}</p>` : '');
    if (html === lastInset && !force) return;
    const wasHidden = inset.hidden, wasSmall = inset.classList.contains('small'); inset.hidden = false; inset.innerHTML = html; lastInset = html; inset.classList.toggle('small', !!o.small);
    if (wasHidden || wasSmall !== !!o.small) layout();
  }
  function drawGauges() {
    const f = cur ? cur.x.s.gauges : test?.q?.gauges;
    const list = f ? (cur ? f(A.sim, cur.st) : f(A.sim, test.qs)) : [];
    if (!list || !list.length) { if (!gauges.hidden) { gauges.hidden = true; lastGauges = ''; layout(); } return; }
    const html = list.map((g) => (g.ball !== undefined
      ? `<div class="g"><small>${esc(g.l)}</small><div class="ball" role="img" aria-label="Ball ${Math.abs(g.ball) < 0.15 ? 'centered' : g.ball < 0 ? 'left of center' : 'right of center'}"><i style="left:calc(50% - 6px + ${(g.ball * 30).toFixed(1)}px)"></i></div></div>`
      : `<div class="g${g.alert ? ' alert' : ''}"><small>${esc(g.l)}</small><b>${esc(g.v)}${g.u ? `<em>${esc(g.u)}</em>` : ''}</b></div>`)).join('');
    if (html === lastGauges) return;
    const wasHidden = gauges.hidden; gauges.hidden = false; gauges.innerHTML = html; lastGauges = html;
    if (wasHidden) layout();
  }
  const condIn = (list) => (list && list.length ? `<p class="pred cond-in"><b>Held the same:</b> ${list.map(esc).join(' · ')}</p>` : '');
  function say(text, ms = 3200) { toast.textContent = text; toast.hidden = false; toastT = ms / 1000; }
  function clearScene() { inset.classList.remove('big'); panel.classList.remove('qmode', 'arriving', 'qc-panel', 'qc-mid'); panel.style.height = ''; document.body.classList.remove('qm'); A.hold(false); A.reset(); setCond(null); inset.hidden = true; inset.innerHTML = ''; lastInset = ''; gauges.hidden = true; lastGauges = ''; }

  // ---------- the start card ----------
  function showStart() {
    mode = 'start'; cur = null; test = null; backTo = null;
    clearScene(); A.set({ ias: 105, thr: 0.62, pitch: 2.5, path: 0 }); A.view('hero');
    panel.hidden = true; start.hidden = false;
    const p = load(), d = Object.keys(p.studied || {}).length;
    start.innerHTML = `<figure class="app-cover" style="--sky:#355C90;--sky-d:#355C90"><img src="../assets/home/sec-flight-s.webp" srcset="../assets/home/sec-flight-s.webp 560w, ../assets/home/sec-flight.webp 1120w" sizes="440px" width="560" height="350" alt=""></figure><span class="app-kick">Section 3</span><h2 id="start-h">How Airplanes Fly</h2>
      <p>The Cessna 172S in steady flight. Nine short lessons show what the airplane does and why: forces, controls, angle of attack, drag, turns, stalls, flaps, ground effect and wake turbulence.</p>
      <div class="choices"><button class="primary" id="go-study">Study<small>${d ? `${d} of ${LESSONS.length} lessons studied` : 'Nine lessons, in order'}</small></button><button id="go-test">Test<small>${p.run ? `Go on with question ${p.run.i + 1} of ${p.run.ids.length}` : p.best ? `Best ${p.best.right} of ${p.best.of}` : TF.line('flight')}</small></button></div>${p.run ? '<p><button type="button" id="new-test">Start a new test</button></p>' : ''}`;
    $('#go-study').onclick = () => showMenu();
    $('#go-test').onclick = () => (resumeTest() || startTest());
    if (p.run) $('#new-test').onclick = () => startTest();
    layout(); history.replaceState(null, '', location.pathname + location.search);
  }

  // ---------- Study: the lesson list ----------
  function showMenu() {
    mode = 'menu'; cur = null; test = null; start.hidden = true; panel.hidden = false;
    clearScene(); A.set({ ias: 105, thr: 0.62, pitch: 2.5, path: 0 }); A.view('hero');
    const p = load(), steps = p.steps || {};
    panel.innerHTML = `<div class="phead"><p class="eyebrow">Study</p><div class="pbtns"><button data-act="home">Exit</button></div></div>
      <h2>Lessons</h2><p>Each step asks you to predict, then gives you one control to try, then explains what you saw.</p>
      <ol class="lessons">${LESSONS.map((l, i) => { const n = l.steps.filter((s) => steps[s.id]).length; const done = p.studied?.[l.id];
        return `<li><button data-lesson="${i}" class="${done ? 'done' : ''}"><i>${i + 1}</i><span>${esc(l.title)}</span><small>${done ? 'Studied' : n ? `${n} of ${l.steps.length}` : `${l.steps.length} steps`}</small></button></li>`; }).join('')}</ol>
      <div class="foot"><button class="primary" data-act="first">${Object.keys(steps).length ? 'Continue' : 'Start lesson 1'}</button></div>`;
    panel.querySelectorAll('[data-lesson]').forEach((b) => (b.onclick = () => openStep(LESSONS[+b.dataset.lesson].steps[0].id)));
    panel.querySelectorAll('[data-act]').forEach((b) => (b.onclick = () => act(b.dataset.act)));
    layout(); history.replaceState(null, '', '#study');
  }
  function firstUnstudied() { const p = load().steps || {}; return (STEPS.find((x) => !p[x.s.id]) || STEPS[0]).s.id; }

  // ---------- Study: one step ----------
  function openStep(id, { phase } = {}) {
    const x = find(id); if (!x) return showMenu();
    mode = 'study'; test = null; start.hidden = true; panel.hidden = false;
    clearScene();
    if (x.s.env) A.env(x.s.env);
    A.view(x.s.view || 'side');
    const st = {};
    x.s.setup?.(A, st);
    cur = { x, st, phase: phase || (x.s.predict ? 'predict' : 'try'), order: x.s.predict ? shuffle(x.s.predict.choices.map((_, i) => i)) : null, picked: null, si: 0, seg: x.s.control?.value ?? null, checked: false, wasDone: false };
    if (cur.phase === 'try') x.s.onTry?.(A, st);
    setCond(x.s.cond);
    renderStudy(); drawInset(true); drawGauges(); layout();
    history.replaceState(null, '', '#study/' + id);
  }
  function header(x) {
    const total = STEPS.length, at = STEPS.indexOf(x) + 1;
    return `<div class="phead"><p class="eyebrow">Lesson ${x.li + 1} of ${LESSONS.length} · ${esc(x.l.short)} · Step ${x.si + 1} of ${x.l.steps.length}</p><div class="pbtns"><button data-act="menu">Lessons</button><button data-act="home">Exit</button></div></div>
      <div class="meter" aria-hidden="true"><i style="width:${(at / total) * 100}%"></i></div><h2>${esc(x.s.title)}</h2>`;
  }
  function controlHTML(c) {
    if (!c) return '';
    if (c.kind === 'slider') return `<div class="ctl"><label for="ctl-range"><span>${esc(c.label)}</span><output id="ctl-out">${esc(c.fmt(c.value))}</output></label><input type="range" id="ctl-range" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.value}">${c.ends ? `<div class="ends"><span>${esc(c.ends[0])}</span><span>${esc(c.ends[1])}</span></div>` : ''}</div>`;
    if (c.kind === 'seg') return `<div class="ctl"><label><span>${esc(c.label)}</span></label><div class="seg" role="group" aria-label="${esc(c.label)}">${c.options.map((o) => `<button data-seg="${esc(o.v)}" aria-pressed="${String(o.v) === String(cur.seg)}">${esc(o.label)}</button>`).join('')}</div></div>`;
    if (c.kind === 'steps') return `<div class="ctl"><div class="seg" id="ctl-steps">${c.labels.map((l, i) => `<button data-stepbtn="${i}" ${i > cur.si ? 'hidden' : ''} class="${i === cur.si ? 'primary' : ''}">${esc(l)}</button>`).join('')}</div><p id="ctl-note" class="pred" ${cur.si ? '' : 'hidden'}>${cur.si ? c.notes?.[cur.si - 1] || '' : ''}</p></div>`;
    if (c.kind === 'check') return `<div class="ctl"><button class="primary" id="ctl-check" disabled>${esc(c.label)}</button><div id="ctl-result"></div></div>`;
    return '';
  }
  function renderStudy() {
    const { x, phase } = cur, s = x.s;
    let body = '', foot = '';
    if (phase === 'predict') {
      const p = s.predict, picked = cur.picked;
      body = Q.ask(p.q) + Q.todo(picked == null ? 'What do you think will happen? Pick one answer.' : '') + Q.answers(cur.order.map((i) => ({ t: p.choices[i], k: i, right: i === p.answer })), { picked, done: picked != null })
        + (picked == null ? '' : Q.result({ ok: picked === p.answer, word: picked === p.answer ? 'Right. Now try it.' : 'Not quite. Try it and see.', why: esc(p.why[picked]) }));
      foot = picked == null ? '' : Q.button('Try it', 'data-act="try"');
    } else if (phase === 'try') {
      body = `<span class="stage-tag try">Try it</span>${s.predict && cur.picked != null ? `<p class="pred">Your prediction: ${esc(s.predict.choices[cur.picked])}</p>` : ''}<p class="watch">${esc(s.watch || '')}</p>${controlHTML(s.control)}`;
      foot = `${s.predict ? '<button data-act="back">Back</button>' : ''}<button class="primary" data-act="why" disabled>See why</button>`;
    } else if (phase === 'why') {
      const last = x.si === x.l.steps.length - 1;
      body = `<span class="stage-tag why">Why</span>${s.why}<div class="know"><h3>Remember</h3><p>${esc(s.remember)}</p></div><p class="src">Source: ${srcHTML(s.src || [])}</p>${x.si === 0 || last ? `<p class="acs">ACS: ${esc(x.l.acs)}</p>` : ''}`;
      foot = backTo ? `<button data-act="next">Next step</button><button class="primary" data-act="${backTo === 'test' ? 'totest' : 'results'}">${backTo === 'test' ? 'Back to your test' : 'Back to your results'}</button>`
        : `<button data-act="retry">Try again</button><button class="primary" data-act="next">${last ? 'Review this lesson' : 'Next step'}</button>`;
    }
    const asks = phase === 'predict'; panel.classList.toggle('qc-panel', asks);
    panel.innerHTML = asks ? `${header(x)}${condIn(s.cond)}<div class="qc" ${cur.picked != null ? 'data-done' : ''}>${body}${Q.foot(foot)}</div>` : header(x) + condIn(s.cond) + body + `<div class="foot">${foot}</div>`;
    panel.scrollTop = 0;
    wireStudy();
    if (phase === 'try') updateTry(true);
  }
  function wireStudy() {
    const { x, st } = cur, c = x.s.control;
    panel.querySelectorAll('[data-choice]').forEach((b) => (b.onclick = () => { cur.picked = +b.dataset.choice; renderStudy(); panel.querySelector('[data-act=try]')?.focus({ preventScroll: true }); Q.reveal(panel); layout(); }));
    const r = $('#ctl-range');
    if (r) r.oninput = () => { const v = Number(r.value); c.input(A, st, v); $('#ctl-out').textContent = c.fmt(v); drawInset(); };
    panel.querySelectorAll('[data-seg]').forEach((b) => (b.onclick = () => {
      const o = c.options.find((o) => String(o.v) === b.dataset.seg); cur.seg = o.v; c.input(A, st, o.v);
      panel.querySelectorAll('[data-seg]').forEach((bb) => bb.setAttribute('aria-pressed', String(bb === b))); drawInset();
    }));
    panel.querySelectorAll('[data-stepbtn]').forEach((b) => (b.onclick = () => {
      const i = +b.dataset.stepbtn; c.run(A, st, i); cur.si = Math.max(cur.si, i + 1);
      const note = $('#ctl-note'); if (note && c.notes?.[i]) { note.innerHTML = c.notes[i]; note.hidden = false; }
      panel.querySelectorAll('[data-stepbtn]').forEach((bb) => { const j = +bb.dataset.stepbtn; bb.hidden = j > cur.si; bb.classList.toggle('primary', j === cur.si && cur.si < c.labels.length); });
      drawInset(true);
    }));
    const chk = $('#ctl-check');
    if (chk) chk.onclick = () => { c.run(A, st); cur.checked = true; chk.hidden = true; $('#ctl-result').innerHTML = c.result ? c.result(A, st) : ''; drawInset(true); };
    panel.querySelectorAll('[data-act]').forEach((b) => (b.onclick = () => act(b.dataset.act)));
  }
  // live state of the Try phase: busy buttons, a check that is ready, and the moment the result has been seen
  function updateTry(first = false) {
    const { x, st } = cur, c = x.s.control;
    if (!c) return;
    if (c.busy) { const busy = !!c.busy(A, st); panel.querySelectorAll('[data-stepbtn]').forEach((b) => (b.disabled = busy)); }
    const chk = $('#ctl-check'); if (chk && c.ready) chk.disabled = !c.ready(A, st);
    const done = !!(c.done ? c.done(A, st) : true);
    const why = panel.querySelector('[data-act=why]');
    if (why) why.disabled = !done;
    if (done && !cur.wasDone && !first) { cur.wasDone = true; why?.focus({ preventScroll: true }); }
    if (done) cur.wasDone = true;
  }
  function act(a) {
    if (a === 'home') return showStart();
    if (a === 'menu') { backTo = null; return showMenu(); }
    if (a === 'first') return openStep(firstUnstudied());
    if (a === 'results') { test = savedTest; return showResults(); }
    if (a === 'totest') { backTo = null; return resumeTest() || startTest(); }
    if (!cur) return;
    const { x, st } = cur;
    if (a === 'try') { cur.phase = 'try'; x.s.onTry?.(A, st); renderStudy(); drawInset(true); return; }
    if (a === 'back') { cur.phase = 'predict'; renderStudy(); return; }
    if (a === 'why') {
      cur.phase = 'why'; const p = load(); p.steps = { ...(p.steps || {}), [x.s.id]: true }; save(p);
      renderStudy(); drawInset(true); return;
    }
    if (a === 'retry') return openStep(x.s.id, { phase: 'try' });
    if (a === 'next') {
      if (x.si < x.l.steps.length - 1) return openStep(x.l.steps[x.si + 1].id);
      return showOral(x.li);
    }
  }

  // ---------- Study: end of a lesson, oral exam practice ----------
  function showOral(li) {
    const l = LESSONS[li]; cur = null; mode = 'oral';
    const p = load(); p.studied = { ...(p.studied || {}), [l.id]: true }; save(p);
    const next = LESSONS[li + 1];
    panel.innerHTML = `<div class="phead"><p class="eyebrow">Lesson ${li + 1} of ${LESSONS.length} · Review</p><div class="pbtns"><button data-act="menu">Lessons</button><button data-act="home">Exit</button></div></div>
      <div class="meter" aria-hidden="true"><i style="width:${((STEPS.findIndex((x) => x.l === l) + l.steps.length) / STEPS.length) * 100}%"></i></div>
      <h2>${esc(l.title)}: say it out loud</h2><p>An examiner may ask these on the oral part of the checkride. Answer in your own words first, then compare with the model answer.</p>
      ${l.oral.map((o, i) => `<div class="oral"><p>${i + 1}. ${esc(o.q)}</p><details><summary>Show a model answer</summary><p>${esc(o.a)}</p></details></div>`).join('')}
      <h3>What to remember</h3><ul>${l.steps.map((s) => `<li>${esc(s.remember)}</li>`).join('')}</ul>
      <div class="foot">${next ? `<button data-act="test">Take the test</button><button class="primary" data-act="nextlesson">Next: ${esc(next.short)}</button>` : `<button data-act="menu">Lessons</button><button class="primary" data-act="test">Take the test</button>`}</div>`;
    panel.scrollTop = 0;
    panel.querySelectorAll('[data-act]').forEach((b) => (b.onclick = () => {
      const a = b.dataset.act; if (a === 'nextlesson') return openStep(next.steps[0].id); if (a === 'test') return startTest(); act(a);
    }));
    setCond(null); inset.hidden = true; lastInset = ''; gauges.hidden = true; lastGauges = ''; layout();
  }

  // ---------- Test ----------
  function startTest(only) {
    mode = 'test'; cur = null; backTo = null; start.hidden = true; panel.hidden = false;
    const p = load(), recent = new Set(p.recent || []);
    // one question per concept, preferring ones not seen in the last test; the rest stay in reserve for follow-ups
    const byC = {}; for (const q of BANK) (byC[q.concept] = byC[q.concept] || []).push(q);
    const pick = [], used = new Set();
    for (const c of shuffle(Object.keys(byC))) {
      if (pick.length >= TEST_LEN) break;
      const opts = shuffle(byC[c]).sort((a, b) => recent.has(a.id) - recent.has(b.id));
      pick.push(opts[0]); used.add(opts[0].id);
    }
    // mix the kinds so two written questions in a row are rare
    const queue = [], rest = shuffle(pick);
    while (rest.length) { const prev = queue[queue.length - 1]; let k = rest.findIndex((q) => !prev || q.kind !== prev.kind || rest.every((r) => r.kind === prev.kind)); if (k < 0) k = 0; queue.push(rest.splice(k, 1)[0]); }
    // (the automated checks can ask for particular questions by id)
    if (Array.isArray(only)) { queue.length = 0; used.clear(); for (const id of only) { const q = BANK.find((b) => b.id === id); if (q) { queue.push(q); used.add(id); } } }
    test = { queue, used, i: -1, right: 0, results: [], followed: new Set() };
    nextQuestion();
  }
  // the student's place: saved with every question and every answer, gone when the test is finished
  function keepRun() { const t = test, p = load(); p.run = { ids: t.queue.map((q) => q.id), i: t.i, results: t.results, followed: [...t.followed], order: t.order, picked: t.picked, checked: t.checked, note: t.followNote || null }; save(p); }
  function dropRun() { const p = load(); if (p.run) { delete p.run; save(p); } }
  function resumeTest() {
    const r = load().run, queue = r?.ids?.map((id) => BANK.find((q) => q.id === id)); if (!queue?.length || queue.includes(undefined) || !queue[r.i] || r.order?.length !== queue[r.i].choices.length) return false;
    mode = 'test'; cur = null; backTo = null; start.hidden = true; panel.hidden = false;
    test = { queue, used: new Set(r.ids), i: r.i, right: r.results.filter((x) => x.ok).length, results: r.results, followed: new Set(r.followed) };
    openQuestion(r); return true;
  }
  function nextQuestion() {
    test.i++;
    if (test.i >= test.queue.length) return showResults();
    openQuestion();
  }
  // a question that says all in words needs no picture: its card stands in the middle, and the airplane rests behind it
  const wordsOnly = (q) => q.kind === 'written' && !q.reveal && !q.inset && !q.gauges && !q.pick;
  function openQuestion(saved = null) {
    const q = test.queue[test.i]; test.q = q; test.qs = { revealed: false }; test.order = saved?.order || shuffle(q.choices.map((_, i) => i)); test.picked = saved?.checked ? saved.picked : null; test.checked = !!saved?.checked; test.followNote = saved?.note || null;
    clearScene(); if (q.env) A.env(q.env); A.view(q.view || 'side');
    q.setup?.(A, test.qs);
    // the picture first: the answers appear once the camera has framed what the question asks about
    test.arriving = wordsOnly(q) || test.checked ? 0 : 0.9;
    if (test.checked) { test.qs.revealed = true; q.reveal?.(A, test.qs); }
    renderTest(); drawInset(true); drawGauges(); layout(); keepRun();
    // an identification question can be answered on the picture itself: each half of a comparison is one choice
    const c = A.comparing; if (c && q.pick) c.onPick = (i) => { if (!test.checked && !test.arriving) choose(q.pick[i]); };
    history.replaceState(null, '', '#test');
  }
  function renderTest() {
    const { q, order, picked, checked } = test, n = test.queue.length, ok = picked === q.answer, last = test.i === n - 1, step = CONCEPTS[q.concept]?.step;
    const body = Q.situation(q.cond) + Q.ask(q.q) + Q.todo(q.pick ? q.pickHint || 'Click the airplane in the picture, or pick its answer here.' : wordsOnly(q) ? Q.one(q.q) : 'Look at the picture. Then pick one answer.')
      + Q.answers(order.map((i) => ({ t: q.choices[i], k: i, right: i === q.answer })), { picked, done: checked, letters: q.pick ? '123' : true })
      + (checked ? Q.result({ ok, mine: esc(q.why[picked]), letter: (q.pick ? 'Answer ' : '') + (q.pick ? '123' : Q.LETTERS)[order.indexOf(q.answer)], why: esc(q.why[q.answer]),
        more: (q.explain || '') + (q.revealNote ? `<p>${esc(q.revealNote)}</p>` : '') + (!ok && test.followNote ? `<p>${esc(test.followNote)}</p>` : '') })
        + (ok || !step ? '' : Q.learn([{ t: `Do the exercise: ${find(step)?.s.title || 'Study'}`, at: 'data-act="practise"' }])) + Q.source(srcHTML(q.src || [])) : '');
    panel.classList.add('qmode', 'qc-panel'); panel.classList.toggle('qc-mid', wordsOnly(q)); panel.classList.toggle('arriving', test.arriving > 0); document.body.classList.add('qm');
    panel.innerHTML = `<div class="qc" ${checked ? 'data-done' : ''}>${Q.top({ n: test.i + 1, of: n, done: test.results.length, facts: TF.first('flight', n), stop: 'data-act="quit"' })}<div class="qbody">${body}</div>${Q.foot(checked ? Q.button(last ? Q.WORDS.last : Q.WORDS.next, 'data-act="nextq"') : '')}</div>`;
    panel.scrollTop = 0;
    panel.querySelectorAll('[data-choice]').forEach((b) => (b.onclick = () => choose(+b.dataset.choice)));
    panel.querySelectorAll('[data-act]').forEach((b) => (b.onclick = () => {
      const a = b.dataset.act;
      if (a === 'nextq') return nextQuestion();
      if (a === 'practise') { openStep(step); backTo = 'test'; return; }
      if (a === 'quit') { showStart(); return say('Your place in the test is saved.'); }
    }));
  }
  // one action answers the question: a tap on a choice, a tap on the picture, or the letter on the keyboard
  function choose(i) { if (!test || test.checked || test.arriving > 0) return; test.picked = i; checkAnswer(); }
  addEventListener('keydown', (e) => {
    if (mode !== 'test' || !test?.q || test.checked || e.altKey || e.ctrlKey || e.metaKey || /^(input|textarea|select)$/i.test(document.activeElement?.tagName || '')) return;
    const k = e.key.toLowerCase(); if (k.length !== 1) return;
    if (test.q.pick && 'ab'.includes(k)) { e.preventDefault(); return choose(test.q.pick['ab'.indexOf(k)]); }       // the airplanes are lettered A and B
    const n = !test.q.pick && 'abcd'.includes(k) ? 'abcd'.indexOf(k) : '1234'.indexOf(k);
    if (n >= 0 && n < test.order.length) { e.preventDefault(); choose(test.order[n]); }
  });
  function checkAnswer() {
    const { q } = test, ok = test.picked === q.answer;
    test.checked = true; test.followNote = null;
    if (ok) test.right++;
    test.results.push({ id: q.id, concept: q.concept, ok });
    mark(ok, q);
    // a missed concept comes back two questions later, in a different situation, once per test
    if (!ok && !test.followed.has(q.concept)) {
      const alt = shuffle(BANK.filter((b) => b.concept === q.concept && !test.used.has(b.id)))[0];
      if (alt) { test.followed.add(q.concept); test.used.add(alt.id); test.queue.splice(Math.min(test.queue.length, test.i + 3), 0, alt); test.followNote = 'This idea comes back later in the test, in a different situation.'; }
    }
    // the result appears below the answers and the picture keeps its framing: the camera's frame is held until the next question
    A.hold(true);
    const before = new Set(A.keys());
    test.qs.revealed = true;
    q.reveal?.(A, test.qs);
    // the evidence that has just been drawn is the clue: it pulses for a moment
    for (const k of new Set([...A.keys().filter((k) => !before.has(k)), ...(q.clue || (q.pick ? ['aoa', 'chord', 'rw'] : []))])) A.emph(k, 2.8);
    renderTest(); drawInset(true); drawGauges(); keepRun();
    panel.querySelector('[data-act=nextq]')?.focus({ preventScroll: true }); Q.reveal(panel);
  }
  function showResults() {
    mode = 'results'; cur = null; dropRun();
    const res = test?.results || [], right = res.filter((r) => r.ok).length, of = res.length, full = of >= 12 && of >= test.queue.length;
    if (of && !test.saved) {
      test.saved = true; const p = load(); const old = p.best?.of >= 12 ? p.best : null, better = !old || right / of > old.right / old.of || (right / of === old.right / old.of && of > old.of);
      if (full && better) p.best = { right, of };   // only a test done to the end counts, and it replaces an old short one
      p.last = { right, of, missed: [...new Set(res.filter((r) => !r.ok).map((r) => r.concept))] };
      p.recent = res.map((r) => r.id); save(p);
    }
    // a concept counts as one to practise if it was missed at any point, even when the follow-up was right
    const missed = [...new Set(res.filter((r) => !r.ok).map((r) => r.concept))];
    const good = [...new Set(res.filter((r) => r.ok).map((r) => r.concept))].filter((c) => !missed.includes(c));
    clearScene(); A.set({ ias: 105, thr: 0.62, pitch: 2.5, path: 0 }); A.view('hero');
    start.hidden = true; panel.hidden = false;
    panel.innerHTML = `<div class="phead"><p class="eyebrow">Test results</p><div class="pbtns"><button data-act="home">Exit</button></div></div>
      <p class="score">${right} of ${of}</p><p>${of ? (missed.length ? 'Practice the ideas below, then test again: you will get different situations.' : 'Every idea in this test was right.') : 'No questions answered.'}</p>
      ${full ? passLine('flight', right, of) : of ? '<p class="passline no">You stopped before the end. Only a finished test counts.</p>' : ''}
      ${missed.length ? `<h3>Concepts to practice</h3><div class="result-list">${missed.map((c) => `<button data-practise="${c}"><b>${esc(CONCEPTS[c]?.title || c)}</b><br><small>Practice: ${esc(find(CONCEPTS[c]?.step)?.s.title || '')}</small></button>`).join('')}</div>` : ''}
      ${good.length ? `<h3>Right</h3><ul>${good.map((c) => `<li>${esc(CONCEPTS[c]?.title || c)}</li>`).join('')}</ul>` : ''}
      <div class="foot"><button data-act="menu">Study</button><button class="primary" data-act="again">Take another test</button></div>`;
    panel.scrollTop = 0;
    panel.querySelectorAll('[data-practise]').forEach((b) => (b.onclick = () => { const st = CONCEPTS[b.dataset.practise]?.step; openStep(st); backTo = 'results'; renderStudy(); }));
    panel.querySelectorAll('[data-act]').forEach((b) => (b.onclick = () => { const a = b.dataset.act; if (a === 'again') return startTest(); act(a); }));
    savedTest = test; layout();
  }
  let savedTest = null;      // coming back from a practice step shows the same results again

  // ---------- the diagram card: picking lines and dragging along a graph ----------
  inset.addEventListener('click', (e) => {
    const g = e.target.closest('.pick[data-line]');
    if (!g && innerWidth <= 760 && !e.target.closest('.drag-hit')) { inset.classList.toggle('big'); return; }
    if (!g || !cur?.x.s.insetPick) return;
    cur.x.s.insetPick(A, cur.st, g.dataset.line); drawInset(true);
  });
  inset.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return; const g = e.target.closest('.pick[data-line]'); if (!g || !cur?.x.s.insetPick) return;
    e.preventDefault(); const key = g.dataset.line; cur.x.s.insetPick(A, cur.st, key); drawInset(true); inset.querySelector(`.pick[data-line="${key}"]`)?.focus();
  });
  let dragging = false;
  const dragTo = (clientX) => {
    const svg = inset.querySelector('svg[data-x0]'); if (!svg || !cur?.x.s.insetDrag) return;
    const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, x = ((clientX - r.left) / r.width) * vb.width;
    const d = svg.dataset, v = +d.x0 + ((x - +d.l) / (+d.r - +d.l)) * (+d.x1 - +d.x0);
    cur.x.s.insetDrag(A, cur.st, v);
    const rng = $('#ctl-range'); if (rng && cur.st.ctlValue != null) { rng.value = cur.st.ctlValue; $('#ctl-out').textContent = cur.x.s.control.fmt(cur.st.ctlValue); }
    drawInset();
  };
  inset.addEventListener('pointerdown', (e) => { if (!e.target.closest('.drag-hit') || cur?.phase !== 'try') return; dragging = true; e.preventDefault(); dragTo(e.clientX); });
  addEventListener('pointermove', (e) => { if (dragging) dragTo(e.clientX); });
  addEventListener('pointerup', () => (dragging = false));
  addEventListener('pointercancel', () => (dragging = false));

  // ---------- every frame ----------
  function frame(dt) {
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) toast.hidden = true; }
    if (mode === 'test' && test?.arriving > 0) { test.arriving -= dt; if (test.arriving <= 0 || (!A.moving && test.arriving < 1.5)) { test.arriving = 0; panel.classList.remove('arriving'); } }
    if (cur) { cur.x.s.tick?.(A, cur.st, dt); if (cur.phase === 'try') updateTry(); }
    acc += dt; if (acc < 0.12) return; acc = 0;
    if (cur || mode === 'test') { drawInset(); drawGauges(); }
  }

  // ---------- open where the link says: #study, #study/<step>, #test ----------
  const h = location.hash.slice(1);
  if (h.startsWith('study/') && find(h.slice(6))) openStep(h.slice(6));
  else if (h === 'study') showMenu();
  else if (h === 'test') resumeTest() || startTest();
  else showStart();

  return {
    frame, layout,
    get mode() { return mode; },
    state: () => ({ mode, step: cur?.x.s.id, phase: cur?.phase, picked: cur?.picked, q: test?.q?.id, qi: test?.i, n: test?.queue.length, answer: test?.q?.answer, order: test?.order, checked: test?.checked, right: test?.right, revealed: test?.qs?.revealed, backTo }),
    openStep, showMenu, startTest, showStart,
    get cur() { return cur; }, get test() { return test; },
  };
}
