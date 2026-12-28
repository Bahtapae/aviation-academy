// The study panel for Pilot Judgment and Risk: a side panel on wide screens, a bottom sheet on phones.
// One question at a time, on the question card of the whole course (assets/ready/qcard.js): one click answers, then the reason,
// the lesson or the video for it, and the source stand right below. The card is large in the middle; only when a question puts
// the airplane near a storm it stands beside the windshield, because then the view is part of the question.
// The section's test (cockpit/#test) is 40 questions from all the topics. It has a place of its own, apart from the practice
// session, so a student can leave it and come back; 70 percent passes it and finishes Section 10.
// Progress (answers, the current session, the test and its best score, the source filter) is saved in this browser's localStorage.
import { QUESTIONS, SUBTOPICS, PHASES, SOURCE_LABELS, OBJECTIVES, LESSONS, GUIDED } from './bank/index.js';
import { passLine } from '../passline.js';
import { marker } from '../mistakes.js';
import * as Q from '../../../assets/ready/qcard.js';
import * as TF from '../../../assets/ready/testfacts.js';

const KEY = 'aviation-academy-judgment-v1', SHORT = 10, TEST_LEN = 40;
const BY = new Map(QUESTIONS.map((q) => [q.id, q]));
const OBJ = new Map(OBJECTIVES.map((o) => [o.code, o.text]));
const SUB = new Map(SUBTOPICS.map((s) => [s.id, s.name]));
const LESSON = new Map(LESSONS.map((l) => [l.id, l]));
const FILTERS = [['all', 'All'], ['official', 'FAA samples'], ['original', 'Original']];
// the videos that teach a topic: the first one of its module (content/judgment/videos/index.json)
const VIDEO = { MIN: [4, 'Your own limits: personal minimums'], ATT: [8, 'Five dangerous thoughts'], PRS: [7, 'Pressure, and a plan with a way out'], FIT: [3, 'Are you fit to fly?'], WX: [6, 'The weather: go or no-go'], FUEL: [13, 'Fuel, time and landing somewhere else'], WORK: [11, 'Too much to do: workload in the cockpit'], ACFT: [5, 'Is the airplane ready?'], LAND: [14, 'The landing: stable, or go around'], EMER: [15, 'When something breaks'], TOOL: [9, 'Decide step by step: 5P, 3P and DECIDE'], CHAIN: [1, 'Start here: you, risk and the chain'], NIGHT: [16, 'Flying at night'], STORM: [12, 'Storms and low clouds on the way'] };
const videoOf = (q) => { const v = VIDEO[q.env === 'storm' ? 'STORM' : q.sub]; return v ? { t: `Videos: ${v[1]}`, href: `../course/judgment/#video-jd-${v[0]}-v1` } : null; };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Scenario questions travel together, in order; every other question is a unit of one.
const UNITS = [];
for (const q of QUESTIONS) {
  const last = UNITS[UNITS.length - 1];
  if (q.scenario && last && last.sc === q.scenario) last.ids.push(q.id);
  else UNITS.push({ sc: q.scenario, sub: q.sub, ids: [q.id] });
}

function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1 && s.answers) return { ui: {}, ...s }; } catch { /* storage unavailable */ }
  return { v: 1, answers: {}, filter: 'all', session: null, ui: {} };
}

const mark = marker('judgment', QUESTIONS, (q) => ({ q: q.stem, d: [q.scenario && UNITS.find((u) => u.sc === q.scenario).ids[0] !== q.id && `Before this: ${BY.get(UNITS.find((u) => u.sc === q.scenario).ids[0]).stem.split(/(?<=\.) /).slice(0, -1).join(' ')}`, ...(q.figure ? [q.figure.title, ...q.figure.lines] : [])].filter(Boolean).join('\n'), c: q.choices.map((c) => c.text), a: q.choices.findIndex((c) => c.key === q.answer), w: q.choices.map((c) => c.why), src: [q.refs.map((r) => r.label).join('; '), q.refs[0]?.url], go: 'flight/?start=study' }));
export function createStudy({ root, onEnv, onLayout }) {
  const st = load();
  if (st.session && !st.session.ids.every((id) => BY.has(id))) st.session = null;   // bank changed since last visit
  if (st.exam && !st.exam.ids.every((id) => BY.has(id))) st.exam = null;
  if (!FILTERS.some(([v]) => v === st.filter)) st.filter = 'all';
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* private window: progress lasts this visit only */ } };
  let screen = 'menu', checked = false, inTest = false;
  const run = () => (inTest ? st.exam : st.session);   // what is on the screen: the test, or a practice session

  root.innerHTML = `
    <button type="button" class="sheet-handle" id="sheet-handle" aria-expanded="true" aria-controls="study-body">
      <span class="grip" aria-hidden="true"></span><span class="hl" id="sheet-label">Questions</span><span class="hs" id="sheet-action">Hide</span>
    </button>
    <div class="study-body" id="study-body"></div>`;
  const body = root.querySelector('#study-body'), handle = root.querySelector('#sheet-handle');

  // ---------- layout: side panel or bottom sheet, open or tucked away ----------
  const isSheet = () => innerWidth < 760;
  function setOpen(open, { focus = false } = {}) {
    st.ui.open = open; save();
    root.dataset.open = String(open); handle.setAttribute('aria-expanded', String(open));
    root.querySelector('#sheet-action').textContent = open ? 'Hide' : 'Show';
    if (open && focus) body.querySelector('h2,[tabindex="-1"]')?.focus({ preventScroll: true });
    layout();
  }
  // the handle names the question only where the question heading itself may be out of view (sheet, or tucked away)
  function label() {
    const s = run(), q = screen === 'q' && s && (isSheet() || st.ui.open === false);
    root.querySelector('#sheet-label').textContent = q ? `Question ${s.i + 1} of ${s.ids.length}` : 'Questions';
  }
  function layout() {
    root.dataset.mode = isSheet() ? 'sheet' : 'side'; label();
    const open = st.ui.open !== false, de = document.documentElement;
    de.style.setProperty('--panel-w', !isSheet() && open && !mid() ? root.offsetWidth + 24 + 'px' : '0px');
    de.dataset.sheet = isSheet() ? (open ? 'open' : 'closed') : 'none';
    onLayout?.();
  }
  handle.addEventListener('click', () => setOpen(!(st.ui.open !== false), { focus: true }));
  addEventListener('resize', layout);
  // what the panel covers, so the camera can keep the windshield centred in the part you can see
  const mid = () => root.classList.contains('qc-mid');                        // the card stands in front of the view, not beside it
  function inset() {
    if (mid()) return { right: 0, bottom: 0 };
    const r = root.getBoundingClientRect();
    if (isSheet()) return { right: 0, bottom: Math.max(0, innerHeight - r.top) };
    return { right: st.ui.open !== false ? Math.max(0, innerWidth - r.left) : 0, bottom: 0 };
  }

  // ---------- progress ----------
  const pass = (id) => st.filter === 'all' || BY.get(id).source === st.filter;
  const pool = () => QUESTIONS.filter((q) => pass(q.id));
  const missedIds = () => pool().filter((q) => st.answers[q.id] && !st.answers[q.id].ok).map((q) => q.id);
  const unitsFor = (keep) => UNITS.map((u) => ({ ...u, ids: u.ids.filter(pass) })).filter((u) => u.ids.length && keep(u));
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------- the section's test ----------
  // 40 questions, every topic in it, the bigger topics with more. Questions the student has not seen come first, then the ones
  // missed, then the ones answered longest ago; the questions of one scenario stay together.
  function drawTest() {
    const rank = (u) => { const a = u.ids.map((id) => st.answers[id]); return a.some((x) => !x) ? 0 : a.some((x) => !x.ok) ? 1 : 2 + Math.min(...a.map((x) => x.t)) / 1e14; };
    const left = new Map(SUBTOPICS.map((t) => [t.id, shuffle(UNITS.filter((u) => u.sub === t.id)).sort((x, y) => rank(x) - rank(y))]));
    const units = []; let n = 0, scenes = 0;
    const take = (sub, max) => {
      const list = left.get(sub), k = list.findIndex((u) => u.ids.length <= max && (u.ids.length === 1 || scenes < 2)); if (k < 0) return 0;
      const [u] = list.splice(k, 1); units.push(u); n += u.ids.length; if (u.ids.length > 1) scenes++; return u.ids.length;
    };
    for (const t of shuffle([...SUBTOPICS])) { const want = Math.max(2, Math.floor((TEST_LEN * QUESTIONS.filter((q) => q.sub === t.id).length) / QUESTIONS.length)); for (let k = 0; k < want;) { const got = take(t.id, TEST_LEN - n); if (!got) break; k += got; } }
    const big = [...SUBTOPICS].sort((a, b) => left.get(b.id).length - left.get(a.id).length);
    for (let k = 0, dry = 0; n < TEST_LEN && dry < big.length; k++) dry = take(big[k % big.length].id, TEST_LEN - n) ? 0 : dry + 1;
    return shuffle(units).flatMap((u) => u.ids);
  }
  function startTest({ fresh = false } = {}) {
    inTest = true;
    if (fresh || !st.exam || st.exam.done) { st.exam = { kind: 'exam', label: 'Section 10 test', ids: drawTest(), i: 0, pick: {}, result: {}, done: false }; save(); }
    showQuestion();
  }
  const leave = () => { inTest = false; save(); showMenu(); };          // the place is kept: the menu offers to go on

  function start(kind, arg) {
    inTest = false;
    if (kind === 'guided') {
      st.session = { kind, arg: null, label: GUIDED.title, ids: GUIDED.ids.filter((id) => BY.has(id)), i: 0, pick: {}, result: {}, seen: {} }; save();
      return showQuestion();
    }
    let units;
    if (kind === 'short') {
      const rank = (u) => { const a = u.ids.map((id) => st.answers[id]); return a.some((x) => !x) ? 0 : a.some((x) => !x.ok) ? 1 : 2 + Math.min(...a.map((x) => x.t)) / 1e14; };
      const all = shuffle(unitsFor(() => true)).sort((x, y) => Math.floor(rank(x)) - Math.floor(rank(y)) || (rank(x) - rank(y)));
      units = []; let n = 0;
      for (const u of all) { if (n >= SHORT) break; if (n + u.ids.length > SHORT + 3) continue; units.push(u); n += u.ids.length; }
    } else if (kind === 'all') {
      // every question in the chosen source, the ones not yet answered first, then the ones missed, then the rest
      const rank = (u) => { const a = u.ids.map((id) => st.answers[id]); return a.some((x) => !x) ? 0 : a.some((x) => !x.ok) ? 1 : 2; };
      units = shuffle(unitsFor(() => true)).sort((x, y) => rank(x) - rank(y));
    } else if (kind === 'sub') units = shuffle(unitsFor((u) => u.sub === arg));
    else { const miss = new Set(missedIds()); units = unitsFor((u) => u.ids.some((id) => miss.has(id))); }
    const ids = units.flatMap((u) => u.ids);
    if (!ids.length) return;
    const label = kind === 'short' ? 'Short session' : kind === 'all' ? 'All questions' : kind === 'sub' ? SUB.get(arg) : 'Review';
    st.session = { kind, arg: arg || null, label, ids, i: 0, pick: {}, result: {} }; save();
    showQuestion();
  }

  // ---------- screens ----------
  // card: the question card, 'mid' in front of the view or 'side' beside it; stay: do not scroll back to the top
  function render(html, { focus = 'h2', card = '', stay = false } = {}) {
    const at = body.scrollTop; if (card && st.ui.open === false) setOpen(true);
    root.classList.toggle('qc-panel', !!card); root.classList.toggle('qc-mid', card === 'mid');
    body.innerHTML = html; body.scrollTop = stay ? at : 0;
    label();
    if (focus && st.ui.open !== false) body.querySelector(focus)?.focus({ preventScroll: true });
    layout();
  }

  function showMenu() {
    screen = 'menu'; checked = false; inTest = false; onEnv('clear', null);
    const P = pool(), answered = P.filter((q) => st.answers[q.id]).length, right = P.filter((q) => st.answers[q.id]?.ok).length, miss = missedIds().length;
    const count = (f) => QUESTIONS.filter((q) => f === 'all' || q.source === f).length;
    const s = st.session, resumable = s && s.i < s.ids.length, ex = st.exam && !st.exam.done ? st.exam : null, best = st.testBest;
    const none = !P.length;
    // a new student begins with the first ten questions, everybody else with the test or where they stopped
    const fresh = !answered && !resumable && !ex && !best;
    const testBtn = `<button type="button" class="mode test${resumable || fresh ? '' : ' primary'}" data-act="test"><b>${ex ? 'Go on with the test' : best ? 'Take the test again' : 'Take the test'}</b><span>${ex ? `Question ${ex.i + 1} of ${ex.ids.length}` : `${TF.line('judgment')}. From all topics. It finishes the section.`}${best ? ` Your best: ${best.right} of ${best.of}.` : ''}</span></button>`;
    const resumeBtn = resumable ? `<button type="button" class="mode primary" data-act="resume"><b>Continue</b><span>${esc(s.label)}: question ${s.i + 1} of ${s.ids.length}</span></button>` : '';
    const guidedBtn = `<button type="button" class="mode guided${fresh ? ' primary' : ''}" data-act="guided"><b>Start here: the first 10 questions</b><span>New to flying? A short lesson comes before each new idea.</span></button>`;
    render(`
      <figure class="app-cover ck-cover" style="--sky:#B7C2CB;--sky-d:#404A52"><img src="../assets/home/sec-judgment-s.webp" srcset="../assets/home/sec-judgment-s.webp 560w, ../assets/home/sec-judgment.webp 1120w" sizes="420px" width="560" height="350" alt="The Cessna on the ramp facing a building thunderstorm"></figure>
      <span class="app-kick">Section 10 · Question bank</span>
      <h2 tabindex="-1">Pilot judgment and risk</h2>
      <p class="lede">Decisions a private pilot makes before, during and at the end of a flight, one question at a time. The view outside changes only when a question puts you near a storm.</p>
      <p class="tally" id="tally">${answered ? `You’ve answered <b>${answered}</b> of ${P.length}: <b>${right}</b> right on your last try${miss ? `, <b>${miss}</b> to review` : ''}.` : `${P.length} questions. Nothing answered yet.`}</p>
      <fieldset class="seg" id="filter"><legend>Questions from</legend>
        ${FILTERS.map(([v, l]) => `<label><input type="radio" name="src" value="${v}" ${st.filter === v ? 'checked' : ''}><span>${l} <i>${count(v)}</i></span></label>`).join('')}
      </fieldset>
      <div class="modes">
        ${fresh ? guidedBtn + testBtn : testBtn + resumeBtn + guidedBtn}
        <button type="button" class="mode" data-act="short" ${none ? 'disabled' : ''}><b>Short session</b><span>${Math.min(SHORT, P.length)} questions, new ones first</span></button>
        <button type="button" class="mode" data-act="all" ${none ? 'disabled' : ''}><b>All questions</b><span>All ${P.length}, new ones first. Stop any time and continue later.</span></button>
        <button type="button" class="mode" data-act="subs" ${none ? 'disabled' : ''}><b>Practice one topic</b><span>Choose from ${SUBTOPICS.filter((t) => P.some((q) => q.sub === t.id)).length} topics</span></button>
        <button type="button" class="mode" data-act="missed" ${miss ? '' : 'disabled'}><b>Review what you missed</b><span>${miss ? `${miss} question${miss > 1 ? 's' : ''}` : 'Nothing to review yet'}</span></button>
      </div>
      <details class="about"><summary>Where the questions come from</summary>
        <p><b>Official FAA samples</b> are copied word for word from the FAA’s published sample tests (Private, Sport, Commercial and Instrument), dated 8/10/2021. The FAA publishes them without answers, so each answer here is worked out from the FAA reference shown with it. The FAA doesn’t say whether any sample was on a real test, and neither do we.</p>
        <p><b>Original practice questions</b> are written for this course. Each cites the FAA handbook, AIM paragraph or regulation that supports its answer, and maps to an objective in the Private Pilot ACS (FAA-S-ACS-6C).</p>
      </details>
      <div class="foot"><button type="button" class="linkish" data-act="reset">Reset my progress</button></div>`);
    body.querySelectorAll('input[name=src]').forEach((r) => r.addEventListener('change', () => { st.filter = r.value; save(); showMenu(); body.querySelector(`input[value="${r.value}"]`)?.focus(); }));
    body.querySelector('[data-act=resume]')?.addEventListener('click', () => { inTest = false; showQuestion(); });
    body.querySelector('[data-act=test]').addEventListener('click', () => startTest());
    body.querySelector('[data-act=guided]').addEventListener('click', () => start('guided'));
    body.querySelector('[data-act=short]').addEventListener('click', () => start('short'));
    body.querySelector('[data-act=all]').addEventListener('click', () => start('all'));
    body.querySelector('[data-act=subs]').addEventListener('click', showTopics);
    body.querySelector('[data-act=missed]').addEventListener('click', () => start('missed'));
    body.querySelector('[data-act=reset]').addEventListener('click', (e) => {
      const b = e.currentTarget;
      if (b.dataset.confirm) { st.answers = {}; st.session = null; st.exam = null; delete st.testBest; save(); showMenu(); return; }
      b.dataset.confirm = '1'; b.textContent = 'Erase all answers and test scores? Click again to confirm';
    });
  }

  function showTopics() {
    screen = 'subs'; onEnv('clear', null);
    const P = pool();
    render(`
      <button type="button" class="back" data-act="back">Back</button>
      <h2 tabindex="-1">Practice one topic</h2>
      <ul class="topics">${SUBTOPICS.map((t) => {
        const qs = P.filter((q) => q.sub === t.id); if (!qs.length) return '';
        const done = qs.filter((q) => st.answers[q.id]).length;
        return `<li><button type="button" class="topic" data-sub="${t.id}"><b>${esc(t.name)}</b><span>${qs.length} questions${done ? `, ${done} answered` : ''}</span><i class="bar" aria-hidden="true"><i style="width:${(100 * done / qs.length).toFixed(0)}%"></i></i></button></li>`;
      }).join('')}</ul>`);
    body.querySelector('[data-act=back]').addEventListener('click', showMenu);
    body.querySelectorAll('[data-sub]').forEach((b) => b.addEventListener('click', () => start('sub', b.dataset.sub)));
  }

  function refsHtml(q) {
    const o = q.origin;
    const head = q.source === 'official'
      ? `<p><b>${esc(SOURCE_LABELS.official)}.</b> <a href="${o.url}" target="_blank" rel="noopener">${esc(o.title)}</a>, question ${o.q}, page ${o.page} (printed code ${esc(o.code)}; ${esc(o.note)}). Question and choices are the FAA’s wording.</p>
         <p class="key"><b>Answer key.</b> The FAA published no answer key. ${esc(o.key)}</p>`
      : `<p><b>${esc(SOURCE_LABELS[q.source])}.</b> Wording written for this course, based on:</p>`;
    const refs = `<ul>${q.refs.map((r) => `<li><a href="${r.url}" target="_blank" rel="noopener">${esc(r.label)}</a></li>`).join('')}</ul>`;
    const acs = `<p class="acs"><b>ACS objective</b> ${esc(q.obj)}: ${esc(OBJ.get(q.obj))}${q.also.length ? ` <span>Also: ${q.also.map(esc).join(', ')}</span>` : ''}</p>`;
    return `${head}${q.source === 'official' ? '<p class="small">References:</p>' : ''}${refs}${acs}<p class="qid">Question ID ${esc(q.id)}</p>`;
  }

  // a lesson: shown before the first question that uses it in the guided start, or opened from a study note
  function showLesson(l, { review = false } = {}) {
    screen = 'lesson';
    const s = st.session, nums = l.practice.map((id) => s.ids.indexOf(id) + 1).filter((n) => n > 0);
    const where = nums.length > 1 ? `questions ${nums.slice(0, -1).join(', ')} and ${nums[nums.length - 1]}` : nums.length ? `question ${nums[0]}` : 'the next question';
    const ex = l.example;
    render(`<div class="qc">
      <div class="qc-top"><p class="qc-n"><b>${review ? 'Lesson' : 'A short lesson first'}</b>${s?.kind === 'guided' ? ` <span>for ${where}</span>` : ''}</p><button type="button" class="qc-snd" data-act="sound">Sound on</button>${review ? '' : `<button type="button" class="qc-stop" data-act="end">${Q.WORDS.stop}</button>`}</div>
      <h2 class="qc-q" tabindex="-1" id="lh">${esc(l.title)}</h2>
      <div class="lesson">${l.body.map((p) => `<p>${p}</p>`).join('')}</div>
      <section class="qc-sit worked" aria-label="Worked example"><h3>Worked example</h3><p>${esc(ex.q)}</p><ol>${ex.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol><p><b>Answer:</b> ${esc(ex.a)}</p></section>
      ${Q.source(l.sources.map((r) => `<a href="${r.url}" target="_blank" rel="noopener">${esc(r.label)}</a>`).join('; '))}
      ${Q.foot(`<button type="button" class="primary" id="lesson-go">${review ? 'Back to the question' : `Go to question ${s.i + 1}`}</button>`)}</div>`, { focus: '#lh', card: 'mid' });
    body.querySelector('[data-act=end]')?.addEventListener('click', leave);
    body.querySelector('#lesson-go').addEventListener('click', () => { if (!review) { s.seen[l.id] = true; save(); } showQuestion(); });
  }

  const last = (s) => s.i === s.ids.length - 1;
  // fresh: the student has just answered this question (the card stays where it is and shows the result)
  function showQuestion(fresh = false) {
    const s = run(); if (!s) return showMenu();
    if (s.i >= s.ids.length) return showEnd();
    if (s.kind === 'guided') { const l = LESSONS.find((x) => x.before === s.ids[s.i]); if (l && !s.seen?.[l.id]) return showLesson(l); }
    screen = 'q'; const q = BY.get(s.ids[s.i]), pick = s.pick[q.id]; checked = q.id in s.result;
    onEnv(q.env, q);
    const [sit, ask] = Q.split(q.stem), storm = q.env === 'storm', ok = s.result[q.id], right = q.choices.find((c) => c.key === q.answer), mine = q.choices.find((c) => c.key === pick);
    const fb = checked && q.feedback?.[pick], rest = q.choices.filter((c) => c.key !== q.answer && c.key !== pick);
    const fig = q.figure ? Q.situation(q.figure.lines, { title: q.figure.title }).replace('</section>', q.figure.note ? `<small>${esc(q.figure.note)}</small></section>` : '</section>') : '';
    const note = q.note && !inTest ? `<div class="qc-more"><button type="button" class="qc-link" id="note-btn" aria-expanded="false" aria-controls="study-note">Study note: the rule behind it</button></div>
        <section class="qc-clue study-note" id="study-note" hidden aria-label="Study note"><p>${esc(q.note.rule)}</p><p><b>Here:</b> ${esc(q.note.here)}</p><p><b>Remember:</b> ${esc(q.note.remember)}</p>
          <p class="nsrc">Source: ${q.note.sources.map((r) => `<a href="${r.url}" target="_blank" rel="noopener">${esc(r.label)}</a>`).join('; ')}</p></section>` : '';
    const why = checked ? `${Q.result({ ok, mine: ok ? '' : esc(fb || mine.why), letter: q.answer, why: esc(ok && fb ? fb : right.why),
        more: `<details class="rest"><summary>${rest.length > 1 ? 'Why not the other two?' : 'And the other answer?'}</summary>${rest.map((c) => `<p><b>${c.key}:</b> ${esc(c.why)}</p>`).join('')}</details>` })}
      ${ok ? '' : Q.learn([q.lesson && { t: `Lesson: ${LESSON.get(q.lesson).title}`, at: 'id="note-lesson"' }, videoOf(q)])}
      ${Q.source(q.refs.map((r) => `<a href="${r.url}" target="_blank" rel="noopener">${esc(r.label)}</a>`).join('; '))}
      <details class="qc-src about-q" id="source"><summary>About this question</summary>${refsHtml(q)}</details>` : '';
    render(`<div class="qc${storm ? ' has-pic' : ''}" ${checked ? 'data-done' : ''} data-qid="${esc(q.id)}">
      ${Q.top({ n: s.i + 1, of: s.ids.length, done: s.i + (checked ? 1 : 0), facts: s.kind === 'exam' ? TF.first('judgment', s.ids.length) : '', stop: 'data-act="end"', extra: '<button type="button" class="qc-snd" data-act="sound">Sound on</button>' })}
      ${Q.situation([sit])}${fig}
      ${Q.ask(ask, { id: 'stem' })}
      ${Q.todo(storm ? 'Look at the storm outside. Then pick one answer.' : Q.TODO.one)}
      ${Q.answers(q.choices.map((c) => ({ t: c.text, k: c.key, right: c.key === q.answer })), { at: 'data-key', picked: pick, done: checked, label: 'stem' })}
      ${why}${note}
      ${checked ? Q.foot(Q.button(last(s) ? Q.WORDS.last : Q.WORDS.next, 'id="next"')) : ''}</div>`, { focus: fresh ? null : '#stem', card: storm ? 'side' : 'mid', stay: fresh });
    body.querySelectorAll('.qc-a [data-key]').forEach((b) => b.addEventListener('click', () => answer(b.dataset.key)));
    const nb = body.querySelector('#note-btn');
    nb?.addEventListener('click', () => { const open = nb.getAttribute('aria-expanded') !== 'true'; nb.setAttribute('aria-expanded', String(open)); body.querySelector('#study-note').hidden = !open; });
    body.querySelector('#note-lesson')?.addEventListener('click', () => showLesson(LESSON.get(q.lesson), { review: true }));
    body.querySelector('[data-act=end]').addEventListener('click', leave);
    body.querySelector('#next')?.addEventListener('click', () => { s.i++; save(); showQuestion(); });
    if (fresh) { body.querySelector('#next').focus({ preventScroll: true }); Q.reveal(body.querySelector('.qc')); }
  }
  // one click answers
  function answer(pick) {
    const s = run(), q = BY.get(s.ids[s.i]); if (checked) return; const ok = pick === q.answer;
    s.pick[q.id] = pick; mark(ok, q); s.result[q.id] = ok;
    const prev = st.answers[q.id]; st.answers[q.id] = { last: pick, ok, n: (prev?.n || 0) + 1, t: Date.now() }; save();
    showQuestion(true);
  }

  // the end of the test: passed or not, and the topics to go over
  function showTestEnd() {
    const s = st.exam, of = s.ids.length, right = s.ids.filter((id) => s.result[id]).length, missed = s.ids.filter((id) => !s.result[id]);
    if (!s.done) { s.done = true; if (!st.testBest || right / of > st.testBest.right / st.testBest.of) st.testBest = { right, of }; save(); }
    const subs = SUBTOPICS.map((t) => ({ t, n: s.ids.filter((id) => BY.get(id).sub === t.id).length, bad: missed.filter((id) => BY.get(id).sub === t.id).length })).filter((x) => x.bad).sort((a, b) => b.bad - a.bad);
    render(`
      <h2 tabindex="-1">Section 10 test</h2>
      <p class="score"><b>${right}</b> of ${of} right.</p>
      ${passLine('judgment', right, of)}
      ${subs.length ? `<p>To go over again:</p><ul class="missed topics-missed">${subs.map((x) => `<li><button type="button" class="linkish" data-sub="${x.t.id}">${esc(x.t.name)}</button><i>${x.bad} of ${x.n} missed</i></li>`).join('')}</ul>` : '<p>Nothing missed.</p>'}
      <div class="modes">
        ${missed.length ? '<button type="button" class="mode primary" data-act="again"><b>Review the ones you missed</b><span>With the reasons and the sources</span></button>' : ''}
        <button type="button" class="mode" data-act="retest"><b>Take the test again</b><span>${of} questions, new ones first</span></button>
        <button type="button" class="mode" data-act="menu"><b>Back to the menu</b><span>Practice by topic or in short sessions</span></button>
      </div>`);
    body.querySelector('[data-act=again]')?.addEventListener('click', () => { inTest = false; st.session = { kind: 'missed', arg: null, label: 'Missed in the test', ids: missed, i: 0, pick: {}, result: {} }; save(); showQuestion(); });
    body.querySelector('[data-act=retest]').addEventListener('click', () => startTest({ fresh: true }));
    body.querySelector('[data-act=menu]').addEventListener('click', leave);
    body.querySelectorAll('[data-sub]').forEach((b) => b.addEventListener('click', () => start('sub', b.dataset.sub)));
  }

  function showEnd() {
    screen = 'end'; onEnv('clear', null);
    if (inTest) return showTestEnd();
    const s = st.session, total = s.ids.length, right = s.ids.filter((id) => s.result[id]).length, missed = s.ids.filter((id) => s.result[id] === false);
    render(`
      <h2 tabindex="-1">Session complete</h2>
      <p class="score"><b>${right}</b> of ${total} right.</p>
      ${missed.length ? `<p>To look at again:</p><ul class="missed">${missed.map((id) => `<li><span>${esc(BY.get(id).stem.slice(0, 110))}${BY.get(id).stem.length > 110 ? '…' : ''}</span></li>`).join('')}</ul>` : '<p>Nothing missed. Well flown.</p>'}
      <div class="modes">
        ${missed.length ? '<button type="button" class="mode primary" data-act="again"><b>Review the ones you missed</b><span>Straight away, while they’re fresh</span></button>' : ''}
        <button type="button" class="mode" data-act="menu"><b>Back to the menu</b><span>Start another session or pick a topic</span></button>
      </div>`);
    body.querySelector('[data-act=again]')?.addEventListener('click', () => start('missed'));
    body.querySelector('[data-act=menu]').addEventListener('click', () => { st.session = null; save(); showMenu(); });
  }

  Q.keys();   // A B C picks, Enter goes on

  // start
  root.dataset.open = String(st.ui.open !== false);
  setOpen(st.ui.open !== false);
  if (location.hash === '#test') startTest(); else showMenu();   // an unfinished session is offered as "Continue" on the menu

  return {
    inset, layout, setOpen,
    // test hooks
    get screen() { return screen; }, get session() { return run(); }, get state() { return st; },
    current: () => (screen === 'q' && run() ? BY.get(run().ids[run().i]) : null),
    end: leave, startTest,
    feedbackFor: (id, key) => BY.get(id)?.feedback?.[key] || null,
    bank: QUESTIONS.map((q) => ({ id: q.id, source: q.source, env: q.env, sub: q.sub, scenario: q.scenario, answer: q.answer })),
    // tests: start a session with exactly these question IDs
    startWith: (ids, label = 'Test') => { inTest = false; st.session = { kind: 'test', arg: null, label, ids: ids.filter((id) => BY.has(id)), i: 0, pick: {}, result: {} }; save(); showQuestion(); },
  };
}
