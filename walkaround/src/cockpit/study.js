// The study panel for Pilot Judgment and Risk: a side panel on wide screens, a bottom sheet on phones.
// One question at a time. The choice can change until "Check answer"; then the question stays put, the best answer is
// marked, every choice gets its explanation, and the source sits right below. The student moves on when ready.
// The section's test (cockpit/#test) is 40 questions from all the topics. It has a place of its own, apart from the practice
// session, so a student can leave it and come back; 70 percent passes it and finishes Section 10.
// Progress (answers, the current session, the test and its best score, the source filter) is saved in this browser's localStorage.
import { QUESTIONS, SUBTOPICS, PHASES, SOURCE_LABELS, OBJECTIVES, LESSONS, GUIDED } from './bank/index.js';
import { passLine, need } from '../passline.js';
import { marker } from '../mistakes.js';

const KEY = 'aviation-academy-judgment-v1', SHORT = 10, TEST_LEN = 40;
const BY = new Map(QUESTIONS.map((q) => [q.id, q]));
const OBJ = new Map(OBJECTIVES.map((o) => [o.code, o.text]));
const SUB = new Map(SUBTOPICS.map((s) => [s.id, s.name]));
const LESSON = new Map(LESSONS.map((l) => [l.id, l]));
const FILTERS = [['all', 'All'], ['official', 'FAA samples'], ['original', 'Original']];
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
    de.style.setProperty('--panel-w', !isSheet() && open ? root.offsetWidth + 24 + 'px' : '0px');
    de.dataset.sheet = isSheet() ? (open ? 'open' : 'closed') : 'none';
    onLayout?.();
  }
  handle.addEventListener('click', () => setOpen(!(st.ui.open !== false), { focus: true }));
  addEventListener('resize', layout);
  // what the panel covers, so the camera can keep the windshield centred in the part you can see
  function inset() {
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
  const leave = () => { if (!inTest) st.session = null; inTest = false; save(); showMenu(); };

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
  function render(html, { focus = 'h2' } = {}) {
    body.innerHTML = html; body.scrollTop = 0;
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
    const testBtn = `<button type="button" class="mode test${resumable || fresh ? '' : ' primary'}" data-act="test"><b>${ex ? 'Go on with the test' : best ? 'Take the test again' : 'Take the test'}</b><span>${ex ? `Question ${ex.i + 1} of ${ex.ids.length}` : `${TEST_LEN} questions from all topics. ${need(TEST_LEN)} right finishes the section.`}${best ? ` Your best: ${best.right} of ${best.of}.` : ''}</span></button>`;
    const resumeBtn = resumable ? `<button type="button" class="mode primary" data-act="resume"><b>Continue</b><span>${esc(s.label)}: question ${s.i + 1} of ${s.ids.length}</span></button>` : '';
    const guidedBtn = `<button type="button" class="mode guided${fresh ? ' primary' : ''}" data-act="guided"><b>Start here: the first 10 questions</b><span>New to flying? A short lesson comes before each new idea.</span></button>`;
    render(`
      <figure class="app-cover ck-cover" style="--sky:#B7C2CB"><img src="../assets/home/sec-judgment-s.webp" srcset="../assets/home/sec-judgment-s.webp 560w, ../assets/home/sec-judgment.webp 1120w" sizes="420px" width="560" height="350" alt="The Cessna on the ramp facing a building thunderstorm"></figure>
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
    body.querySelector('[data-act=resume]')?.addEventListener('click', () => showQuestion());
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
    render(`
      <p class="eyebrow-lesson">${review ? 'Lesson' : 'Before the next question'}</p>
      <h2 tabindex="-1" id="lh">${esc(l.title)}</h2>
      <div class="lesson">${l.body.map((p) => `<p>${p}</p>`).join('')}</div>
      <section class="worked" aria-labelledby="wh"><h3 id="wh">Worked example</h3><p>${esc(ex.q)}</p><ol>${ex.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol><p class="ans"><b>Answer:</b> ${esc(ex.a)}</p></section>
      <p class="uses">${s.kind === 'guided' ? `You’ll use this in ${where}.` : ''}</p>
      <p class="lsrc">Source: ${l.sources.map((r) => `<a href="${r.url}" target="_blank" rel="noopener">${esc(r.label)}</a>`).join('; ')}</p>
      <div class="actions"><button type="button" class="primary" id="lesson-go">${review ? 'Back to the question' : `Start question ${s.i + 1}`}</button></div>`, { focus: '#lh' });
    body.querySelector('#lesson-go').addEventListener('click', () => { if (!review) { s.seen[l.id] = true; save(); } showQuestion(); });
  }

  function showQuestion() {
    const s = run(); if (!s) return showMenu();
    if (s.i >= s.ids.length) return showEnd();
    if (s.kind === 'guided') { const l = LESSONS.find((x) => x.before === s.ids[s.i]); if (l && !s.seen?.[l.id]) return showLesson(l); }
    screen = 'q'; const q = BY.get(s.ids[s.i]), pick = s.pick[q.id]; checked = q.id in s.result;
    onEnv(q.env, q);
    const fig = q.figure ? `<figure class="report"><figcaption>${esc(q.figure.title)}</figcaption><pre>${q.figure.lines.map(esc).join('\n')}</pre>${q.figure.note ? `<small>${esc(q.figure.note)}</small>` : ''}</figure>` : '';
    render(`
      <div class="qtop"><h2 tabindex="-1" id="qh">Question ${s.i + 1} of ${s.ids.length}</h2><button type="button" class="linkish" data-act="end">${inTest ? 'Leave, and go on later' : 'End session'}</button></div>
      <div class="prog" aria-hidden="true"><i style="width:${(100 * s.i / s.ids.length).toFixed(1)}%"></i></div>
      <p class="chips"><span class="chip">${esc(PHASES[q.phase])}</span><span class="chip src-${q.source}">${esc(SOURCE_LABELS[q.source])}</span>${q.env === 'storm' ? '<span class="chip wx">Storm ahead</span>' : ''}<span class="chip sub">${esc(SUB.get(q.sub))}</span></p>
      ${fig}
      <p class="stem" id="stem" data-qid="${esc(q.id)}">${esc(q.stem)}</p>
      <div class="choices" role="radiogroup" aria-labelledby="stem" id="choices">
        ${q.choices.map((c) => `<div class="choice-wrap"><button type="button" role="radio" class="choice" data-key="${c.key}" aria-checked="${pick === c.key}" tabindex="${(pick ? pick === c.key : c.key === 'A') ? 0 : -1}"><span class="letter" aria-hidden="true">${c.key}</span><span class="ctext">${esc(c.text)}</span><span class="verdict"></span></button><p class="why" hidden></p></div>`).join('')}
      </div>
      ${q.note && !inTest ? `<div class="note-wrap"><button type="button" class="note-btn" id="note-btn" aria-expanded="false" aria-controls="study-note">Study note</button>
        <section class="study-note" id="study-note" hidden aria-label="Study note">
          <p>${esc(q.note.rule)}</p>
          <p><b>Here:</b> ${esc(q.note.here)}</p>
          <p><b>Remember:</b> ${esc(q.note.remember)}</p>
          <p class="nsrc"><b>Source:</b> ${q.note.sources.map((r) => `<a href="${r.url}" target="_blank" rel="noopener">${esc(r.label)}</a>`).join('; ')}</p>
          ${q.lesson ? `<button type="button" class="linkish" id="note-lesson">Review the lesson: ${esc(LESSON.get(q.lesson).title)}</button>` : ''}
        </section></div>` : ''}
      <p class="result" id="result" role="status" tabindex="-1"></p>
      <div class="actions"><button type="button" class="linkish end-alt" data-act="end2">${inTest ? 'Leave, and go on later' : 'End session'}</button><button type="button" class="primary" id="check" ${pick ? '' : 'disabled'}>Check answer</button></div>
      <section class="source" id="source" hidden aria-label="Source"></section>`, { focus: '#qh' });
    const choices = [...body.querySelectorAll('.choice')];
    const select = (key, focus) => {
      if (checked) return;
      s.pick[q.id] = key; save();
      choices.forEach((b) => { const on = b.dataset.key === key; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
      body.querySelector('#check').disabled = false;
    };
    choices.forEach((b, i) => {
      b.addEventListener('click', () => select(b.dataset.key, true));
      b.addEventListener('keydown', (e) => {
        if (checked) return;
        const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { e.preventDefault(); select(choices[(i + d + 3) % 3].dataset.key, true); }
      });
    });
    body.querySelector('#check').addEventListener('click', () => reveal(true));
    const nb = body.querySelector('#note-btn');
    nb?.addEventListener('click', () => { const open = nb.getAttribute('aria-expanded') !== 'true'; nb.setAttribute('aria-expanded', String(open)); body.querySelector('#study-note').hidden = !open; });
    body.querySelector('#note-lesson')?.addEventListener('click', () => showLesson(LESSON.get(q.lesson), { review: true }));
    body.querySelectorAll('[data-act=end],[data-act=end2]').forEach((b) => b.addEventListener('click', leave));
    if (checked) reveal(false);
  }

  function reveal(fresh) {
    const s = run(), q = BY.get(s.ids[s.i]), pick = s.pick[q.id], ok = pick === q.answer;
    checked = true;
    if (fresh) {
      mark(ok, q);
      s.result[q.id] = ok;
      const prev = st.answers[q.id]; st.answers[q.id] = { last: pick, ok, n: (prev?.n || 0) + 1, t: Date.now() }; save();
    }
    const right = q.choices.find((c) => c.key === q.answer);
    body.querySelectorAll('.choice').forEach((b) => {
      const c = q.choices.find((x) => x.key === b.dataset.key), isAns = c.key === q.answer, isPick = c.key === pick;
      b.disabled = true; b.classList.add(isAns ? 'is-answer' : isPick ? 'is-wrong' : 'is-other');
      b.querySelector('.verdict').textContent = isAns ? 'Best answer' : isPick ? 'Your choice' : '';
      const why = b.parentElement.querySelector('.why'); why.textContent = c.why; why.hidden = false; if (fresh && !reduced()) why.classList.add('in');
    });
    const res = body.querySelector('#result');
    const fb = q.feedback?.[pick];
    res.innerHTML = fb
      ? (s.result[q.id] ? `<b>Correct.</b> ${esc(fb)}` : `<b>Not this time.</b> The best answer is ${q.answer}. ${esc(fb)}`)
      : (s.result[q.id] ? '<b>Correct.</b> Read the reasons for the other two as well.' : `<b>Not this time.</b> The best answer is ${q.answer}: ${esc(right.text)}`);
    res.className = 'result ' + (s.result[q.id] ? 'ok' : 'no');
    const src = body.querySelector('#source'); src.innerHTML = `<h3>Source</h3>${refsHtml(q)}`; src.hidden = false;
    const last = s.i === s.ids.length - 1;
    body.querySelector('.actions').innerHTML = `<button type="button" class="linkish end-alt" data-act="end2">${inTest ? 'Leave, and go on later' : 'End session'}</button><button type="button" class="primary" id="next">${last ? (inTest ? 'See your score' : 'See results') : 'Next question'}</button>`;
    body.querySelector('#next').addEventListener('click', () => { s.i++; save(); showQuestion(); });
    body.querySelector('[data-act=end2]').addEventListener('click', leave);
    if (fresh) res.focus({ preventScroll: true });
    if (fresh && !reduced()) res.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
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
      ${missed.length ? `<p>To look at again:</p><ul class="missed">${missed.map((id) => `<li><span>${esc(BY.get(id).stem.slice(0, 110))}${BY.get(id).stem.length > 110 ? '…' : ''}</span><i>${esc(id)}</i></li>`).join('')}</ul>` : '<p>Nothing missed. Well flown.</p>'}
      <div class="modes">
        ${missed.length ? '<button type="button" class="mode primary" data-act="again"><b>Review the ones you missed</b><span>Straight away, while they’re fresh</span></button>' : ''}
        <button type="button" class="mode" data-act="menu"><b>Back to the menu</b><span>Start another session or pick a topic</span></button>
      </div>`);
    body.querySelector('[data-act=again]')?.addEventListener('click', () => start('missed'));
    body.querySelector('[data-act=menu]').addEventListener('click', () => { st.session = null; save(); showMenu(); });
  }

  // letters choose, Enter checks: only while focus is inside the panel
  root.addEventListener('keydown', (e) => {
    if (screen !== 'q' || checked || e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key.toUpperCase();
    if (['A', 'B', 'C'].includes(k) && !e.target.closest('input')) { e.preventDefault(); body.querySelector(`.choice[data-key="${k}"]`)?.click(); }
  });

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
