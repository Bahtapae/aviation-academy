// The practice test: 60 questions in 2 hours, 70 percent to pass, like the FAA's private pilot test (PAR).
// The bank has 60 slots, one for each thing the FAA asks about. A test takes one question from every slot: always one that the
// student has not seen yet, and only when a slot has no new one left, the one that was longest ago. So five tests in a row
// never show a question twice (scripts/build-practice.mjs checks that every slot has at least five).
// Saved in this browser: aviation-academy-practice-v1 = { seen: { id: time }, run: the open test, hist: the finished ones }
import { esc, $, $$, get, set, plural, shuffle, NOTICE, day, bank, SECTIONS, secOf, videoHref, LETTER, figHTML, bindFigs, whyHTML, srcHTML, learnHTML } from './lib.js';
import { wrong, right, lists } from './store.js';

const KEY = 'aviation-academy-practice-v1', N = 60, SECS = 7200, PASS = 0.7;
const box = $('#practice'), load = () => ({ seen: {}, run: null, hist: [], ...get(KEY) }), save = (s) => set(KEY, s);
const clock = (s) => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return `${h ? `${h}:` : ''}${String(m).padStart(h ? 2 : 1, '0')}:${String(s % 60).padStart(2, '0')}`; };
const mins = (s) => { const m = Math.round(s / 60); return m >= 60 ? `${plural(Math.floor(m / 60), 'hour')}${m % 60 ? ` ${plural(m % 60, 'minute')}` : ''}` : plural(m, 'minute'); };
let B, S, tick = null, last = 0;

// ---------- making a test ----------
const freshTests = () => Math.min(...B.slots.map((s) => B.q.filter((q) => q.s === s.id && !S.seen[q.id]).length));
function makeTest() {
  const ids = B.slots.map((s) => {
    const all = B.q.filter((q) => q.s === s.id), fresh = all.filter((q) => !S.seen[q.id]);
    return (fresh.length ? shuffle(fresh)[0] : all.sort((a, b) => S.seen[a.id] - S.seen[b.id])[0]).id;
  });
  const order = shuffle(ids);
  // the FAA's own sample questions keep the FAA's order of answers
  return { ids: order, perm: Object.fromEntries(order.map((id) => [id, B.byId[id].faa ? [0, 1, 2] : shuffle([0, 1, 2])])), ans: {}, mark: {}, at: 0, left: SECS, begun: Date.now() };
}

// ---------- the start page ----------
function start() {
  stop(); const n = freshTests(), run = S.run, best = S.hist.length ? Math.max(...S.hist.map((h) => h.right)) : null, done = run ? Object.keys(run.ans).length : 0;
  const due = lists().due.length;
  box.innerHTML = `${NOTICE}<div class="pt-start">
    ${run ? `<div class="pt-resume"><div><b>You have an open test</b><p>${done} of ${N} answered, ${mins(run.left)} left. The clock stood still while you were away.</p></div><button class="btn go" type="button" data-go="resume">Go on with the test</button></div>` : ''}
    <dl class="pt-facts"><div><dt>Questions</dt><dd>60</dd></div><div><dt>Time</dt><dd>2 hours</dd></div><div><dt>To pass</dt><dd>70%<span>42 right answers</span></dd></div></dl>
    <div class="pt-go"><button class="btn ${run ? 'ghost' : 'go'} big" type="button" data-go="new">${run ? 'Throw it away and start a new test' : S.hist.length ? 'Start a new test' : 'Start the test'}</button>
      <p>${n > 0 ? `${n === 1 ? 'One more test has' : `The next ${n} tests have`} only questions that you have not seen${S.hist.length ? '' : ' in this bank'}.` : 'You have seen at least one whole row of questions. Now you get the ones that were longest ago.'}</p></div>
    <ul class="pt-how">
      <li><b>Like the real one.</b> Three answers each, one is right. You can skip a question, mark it, and come back.</li>
      <li><b>The FAA’s figures.</b> Charts, tables and signs come from the book that you get in the test center. You can make them larger, and measure with the ruler.</li>
      <li><b>No help while you work.</b> At the end you see your score by topic, the reason for every answer, and the lesson and the video for every mistake.</li>
      <li><b>Have ready:</b> paper, a pencil and a simple calculator.</li>
    </ul>
    ${S.hist.length ? `<h2>Your tests</h2>${histHTML(best)}` : ''}
    ${due ? `<p class="pt-due"><a href="mistakes/">${plural(due, 'question')} from earlier mistakes ${due === 1 ? 'is' : 'are'} due today</a></p>` : ''}
    <h2>What you should know about it</h2>
    <p>The FAA does not publish the questions of its real test. ${B.q.filter((q) => q.faa).length} of the ${B.q.length} questions here are the FAA’s own published samples, word for word. The others were written for this course. Each one rests on an FAA text, and you see the exact words after the test. No flight instructor has checked them yet.</p>
    <p>Before the real test an instructor has to confirm that you are ready. <a href="course/becoming/">Section 1</a> tells you how that works.</p></div>`;
}
const histHTML = (best) => `<table class="pt-hist"><thead><tr><th scope="col">Day</th><th scope="col">Right</th><th scope="col">Score</th><th scope="col">Result</th><th scope="col"><span class="sr">Open</span></th></tr></thead><tbody>${[...S.hist].reverse().map((h) => `<tr><td>${day(h.t)}</td><td>${h.right} of ${N}${h.right === best && S.hist.length > 1 ? ' <span class="pt-best">best</span>' : ''}</td><td>${pct(h.right)}%</td><td>${h.right / N >= PASS ? '<b class="ok">Passed</b>' : 'Not passed'}</td><td>${h.ids ? `<button class="link-btn" type="button" data-hist="${h.t}">Look at it</button>` : ''}</td></tr>`).join('')}</tbody></table>`;
const pct = (r) => Math.floor((100 * r) / N);

// ---------- the test ----------
function stop() { clearInterval(tick); tick = null; removeEventListener('beforeunload', keep); document.documentElement.classList.remove('in-test'); }
function keep() { if (S.run) save(S); }
function run() {
  stop(); document.documentElement.classList.add('in-test'); last = Date.now(); let n = 0;
  tick = setInterval(() => {
    const now = Date.now(), dt = (now - last) / 1000; last = now;
    // a computer that slept is not working time
    if (dt < 90) S.run.left -= dt; const t = $('.pt-clock'); if (t) { t.textContent = clock(S.run.left); t.classList.toggle('low', S.run.left < 600); }
    if (++n % 5 === 0) save(S);
    if (S.run.left <= 0) { S.run.left = 0; finish(true); }
  }, 1000);
  addEventListener('beforeunload', keep); show();
}
function show(focus = true) {
  const r = S.run, id = r.ids[r.at], q = B.byId[id], perm = r.perm[id], open = N - Object.keys(r.ans).length;
  box.innerHTML = `<div class="pt-bar"><b>Question ${r.at + 1} <span>of ${N}</span></b><span class="pt-time"><span class="sr">Time left:</span> <span class="pt-clock${r.left < 600 ? ' low' : ''}">${clock(r.left)}</span></span><button class="btn small ghost" type="button" data-go="over"><span>All<span class="wide"> questions</span></span></button><button class="btn small" type="button" data-go="hand">Hand in</button></div>
    <div class="pt-q${q.fig ? ' with-fig' : ''}">
      <form class="pt-ask"><fieldset><legend tabindex="-1">${esc(q.q)}</legend>${q.d ? `<pre class="pt-data">${esc(q.d)}</pre>` : ''}
        ${perm.map((c, k) => `<label class="pt-c"><input type="radio" name="a" value="${c}" ${r.ans[id] === c ? 'checked' : ''}><b>${LETTER[k]}</b><span>${esc(q.c[c])}</span></label>`).join('')}</fieldset>
        <div class="pt-nav"><button class="btn ghost" type="button" data-go="prev" ${r.at ? '' : 'disabled'}>Back</button><label class="pt-mark"><input type="checkbox" ${r.mark[id] ? 'checked' : ''}> Mark, look again later</label><button class="btn go" type="button" data-go="next">${r.at === N - 1 ? 'To the end' : 'Next'}</button></div></form>
      ${q.fig ? `<div class="pt-figs">${figHTML(B, q.fig)}</div>` : ''}
    </div>`;
  $$('input[name=a]', box).forEach((i) => i.addEventListener('change', () => { r.ans[id] = +i.value; save(S); }));
  $('.pt-mark input', box).addEventListener('change', (e) => { if (e.target.checked) r.mark[id] = 1; else delete r.mark[id]; save(S); });
  $('form', box).addEventListener('submit', (e) => e.preventDefault());
  if (focus) { $('legend', box).focus({ preventScroll: true }); toTop(); } void open;
}
const toTop = () => { const y = box.getBoundingClientRect().top + scrollY - ($('.topbar')?.offsetHeight || 60); if (scrollY > y) scrollTo(0, y); };
function overview(hand) {
  const r = S.run, a = Object.keys(r.ans).length, m = Object.keys(r.mark).length;
  box.innerHTML = `<div class="pt-bar"><b>All questions</b><span class="pt-time"><span class="sr">Time left:</span> <span class="pt-clock${r.left < 600 ? ' low' : ''}">${clock(r.left)}</span></span><button class="btn small" type="button" data-go="hand">Hand in</button></div>
    <div class="pt-over"><h2 tabindex="-1">${hand ? 'Hand in the test?' : 'All questions'}</h2><p>${a} of ${N} answered${m ? `, ${m} marked to look at again` : ''}.${a < N ? ` An empty question counts as wrong.` : ''}</p>
    <ol class="pt-grid">${r.ids.map((id, i) => `<li><button type="button" data-at="${i}" class="${r.ans[id] != null ? 'done' : ''}${r.mark[id] ? ' marked' : ''}" aria-label="Question ${i + 1}, ${r.ans[id] != null ? 'answered' : 'empty'}${r.mark[id] ? ', marked' : ''}">${i + 1}</button></li>`).join('')}</ol>
    <p class="pt-key"><span class="done">answered</span><span>empty</span><span class="marked">marked</span></p>
    <p class="btn-row">${hand ? '<button class="btn go" type="button" data-go="finish">Hand in and see my score</button>' : ''}<button class="btn ghost" type="button" data-go="back">Back to question ${r.at + 1}</button></p></div>`;
  $('h2', box).focus({ preventScroll: true }); toTop();
}
function finish(late = false) {
  const r = S.run, now = Date.now(); let n = 0; const topics = {};
  for (const id of r.ids) {
    const q = B.byId[id], ok = r.ans[id] === q.a, t = B.slotOf[q.s].t; (topics[t] ||= [0, 0])[1]++; if (ok) { n++; topics[t][0]++; right('practice', id, now); } else wrong({ sec: 'practice', id }, now); S.seen[id] = now;
  }
  const h = { t: now, right: n, sec: Math.round(SECS - r.left), late, topics, ids: r.ids, perm: r.perm, ans: r.ans };
  // the questions of the last five tests stay open to look at, of the older ones only the score
  S.hist = [...S.hist, h].slice(-20).map((x, i, a) => (i < a.length - 5 ? { t: x.t, right: x.right, sec: x.sec, topics: x.topics } : x)); S.run = null; save(S); stop(); result(h, true);
}

// ---------- the result ----------
function result(h, fresh = false) {
  stop(); const pass = h.right / N >= PASS, miss = h.ids.filter((id) => h.ans[id] !== B.byId[id].a), need = Math.ceil(N * PASS) - h.right;
  const rows = B.topics.map((t) => ({ t, r: h.topics[t.id]?.[0] || 0, n: h.topics[t.id]?.[1] || 0 })).filter((x) => x.n), weak = [...rows].filter((x) => x.r / x.n < PASS).sort((a, b) => a.r / a.n - b.r / b.n);
  const secs = (t) => { const c = {}; for (const q of B.q) if (B.slotOf[q.s].t === t && miss.includes(q.id)) { const s = B.v[q.v].s; c[s] = (c[s] || 0) + 1; } return Object.keys(c).map(secOf).sort((a, b) => a.n - b.n); };
  box.innerHTML = `<article class="pt-res"><header class="pt-score ${pass ? 'pass' : 'fail'}"><div><h2 tabindex="-1">${pass ? 'Passed' : 'Not passed yet'}</h2><p class="pt-big">${pct(h.right)}%</p><p>${h.right} of ${N} right in ${mins(h.sec)}.${h.late ? ' The time was up.' : ''} ${pass ? 'The FAA asks for 70 percent.' : `You need ${need} more for 70 percent.`}</p></div></header>
    <h2>Your score by topic</h2>
    <ul class="pt-topics">${rows.map((x) => `<li class="${x.r / x.n < PASS ? 'weak' : ''}"><span class="n">${esc(x.t.name)}</span><span class="b" aria-hidden="true"><i style="width:${(100 * x.r) / x.n}%"></i></span><span class="r">${x.r} of ${x.n}</span></li>`).join('')}</ul>
    ${weak.length ? `<p class="pt-next">Work on <b>${esc(weak[0].t.name)}</b> first: ${secs(weak[0].t.id).map((s) => `<a href="course/${s.id}/">Section ${s.n}, ${esc(s.title)}</a>`).join(', ')}.</p>` : ''}
    ${miss.length ? `<h2>${miss.length === 1 ? 'Your mistake' : `Your ${miss.length} mistakes`}</h2><p>They are on <a href="mistakes/">your list of mistakes</a> now. They come back in 2 days, and again until you know them.</p>
    <ol class="pt-miss">${miss.map((id) => itemHTML(h, id)).join('')}</ol>` : '<h2>No mistakes</h2><p>You had every question right.</p>'}
    <details class="pt-all"><summary>Show the ${h.right} questions that you had right</summary><ol class="pt-miss">${h.ids.filter((id) => !miss.includes(id)).map((id) => itemHTML(h, id)).join('')}</ol></details>
    <details class="pt-codes"><summary>The FAA’s codes for your mistakes</summary><p>After the real test you get a report with codes like these. Each one is a line in the FAA’s list of what a private pilot has to know (<a href="https://www.faa.gov/training_testing/testing/acs/private_airplane_acs_6.pdf" target="_blank" rel="noopener">FAA-S-ACS-6C</a>). Show them to your instructor.</p><p class="codes">${[...new Set(miss.map((id) => B.byId[id].acs))].sort().map((c) => `<code>${esc(c)}</code>`).join(' ') || 'None.'}</p></details>
    <p class="btn-row"><button class="btn go" type="button" data-go="home">Back to the start</button><a class="btn ghost" href="oral-exam/">Try the oral exam</a></p></article>`;
  if (fresh) { $('h2', box).focus({ preventScroll: true }); scrollTo(0, 0); } else toTop();
}
function itemHTML(h, id) {
  const q = B.byId[id], perm = h.perm[id], a = h.ans[id], ok = a === q.a, v = B.v[q.v], s = secOf(v.s);
  return `<li class="pt-item"><p class="q">${esc(q.q)}</p>${q.d ? `<pre class="pt-data">${esc(q.d)}</pre>` : ''}${q.fig ? `<div class="pt-item-fig">${figHTML(B, q.fig, { small: true })}</div>` : ''}
    <ul class="pt-ans">${perm.map((c, k) => `<li class="${c === q.a ? 'ok' : c === a ? 'no' : ''}"><b>${LETTER[k]}</b><span>${esc(q.c[c])}${c === q.a ? ` <em>${ok ? 'Your answer, right' : 'The right answer'}</em>` : c === a ? ' <em>Your answer</em>' : ''}<small>${esc(q.w[c])}</small></span></li>`).join('')}</ul>${a == null ? '<p class="pt-none">You left it empty.</p>' : ''}
    ${srcHTML(q.src, q.e)}<p class="rd-learn">${v.go ? `<a class="btn small" href="${esc(v.go)}">Lesson: Section ${s.n}, ${esc(s.title)}</a>` : ''}<a class="btn small ghost" href="${videoHref(B, q.v)}">Video: ${esc(v.t)}</a></p>
    <p class="pt-tag">${esc(B.slotOf[q.s].name)}. ${esc(q.acs)}${q.faa ? `. The FAA’s own sample question ${q.faa}` : ''}</p></li>`;
}

// ---------- the buttons ----------
box.addEventListener('click', (e) => {
  const go = e.target.closest('[data-go]')?.dataset.go, at = e.target.closest('[data-at]')?.dataset.at, hi = e.target.closest('[data-hist]')?.dataset.hist;
  if (at != null) { S.run.at = +at; save(S); return show(); }
  if (hi) { result(S.hist.find((h) => String(h.t) === hi), true); history.replaceState(null, '', '#result'); return; }
  if (go === 'new') { const b = e.target.closest('button'); if (S.run && !b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Really throw the open test away?'; return; } S.run = makeTest(); save(S); return run(); }
  if (go === 'resume') return run(); if (go === 'home') { start(); scrollTo(0, 0); return; }
  if (!S.run) return;
  if (go === 'prev') { S.run.at--; save(S); show(); } if (go === 'back') show(); if (go === 'over') overview(false); if (go === 'hand') overview(true); if (go === 'finish') finish();
  if (go === 'next') { if (S.run.at === N - 1) return overview(true); S.run.at++; save(S); show(); }
});
// A, B, C choose; the arrows go on and back
addEventListener('keydown', (e) => {
  if (!S?.run || !tick || e.metaKey || e.ctrlKey || e.altKey || $('dialog[open]') || !$('.pt-ask')) return; const k = 'abc'.indexOf(e.key.toLowerCase());
  if (k >= 0 && e.key.length === 1) { const i = $$('input[name=a]', box)[k]; i.checked = true; i.dispatchEvent(new Event('change')); i.focus({ preventScroll: true }); }
  if (e.target.matches?.('input[type=radio]')) return; if (e.key === 'ArrowRight') $('[data-go=next]').click(); if (e.key === 'ArrowLeft') $('[data-go=prev]:not([disabled])')?.click();
});
bank().then((b) => { B = b; bindFigs(document, B); S = load(); if (S.run && !S.run.ids.every((id) => B.byId[id])) S.run = null; window.AAPractice = { B, get S() { return S; } }; start(); })
  .catch(() => { box.innerHTML = '<p class="notice">The questions could not load. Check your connection and reload the page.</p>'; });
void SECTIONS;
