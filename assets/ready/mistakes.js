// One list of mistakes from the whole course. Every test writes to it (assets/ready/store.js): the practice test, the oral
// exam and the test of each section. A question comes back 2 days after the mistake, then after 5 and after 14 days; right
// three times in a row and it is known. A wrong answer starts it again.
import { esc, $, plural, shuffle, NOTICE, when, bank, SECTIONS, secOf, LETTER, figHTML, bindFigs, srcHTML } from './lib.js';
import { lists, wrong, right, drop, STEPS } from './store.js';

const box = $('#mistakes'); let B, round = null;
const OTHER = { practice: 'Practice test', oral: 'Oral exam' };
// one shape for all: q, d, fig, c + a + w (or show), why, src, e, v, go, sec (id of the course section), from
function full(it) {
  if (it.sec === 'practice') { const q = B.byId[it.id]; if (!q) return null; const v = B.v[q.v]; return { ...it, ...q, id: it.id, sec: it.sec, v: { id: q.v, s: v.s, t: v.t }, go: v.go, home: v.s, from: OTHER.practice }; }
  const v = it.v && (typeof it.v === 'object' ? it.v : null), home = it.home || (secOf(it.sec) ? it.sec : v?.s);
  return { ...it, v: v && { ...v, t: v.t || B.v[v.id]?.t || B.vt[v.id] }, home, from: OTHER[it.sec] || `Test of Section ${secOf(it.sec)?.n || ''}` };
}
const fullOf = (a) => a.map(full).filter(Boolean);
const vHref = (v) => `course/${v.s}/#video-${v.id}`;

const quiet = (on) => document.documentElement.classList.toggle('in-test', on); // a round hides the head of the page
function start() {
  quiet(false); round = null; const L = lists(), due = fullOf(L.due), later = fullOf(L.later), known = fullOf(L.known), by = {};
  for (const x of [...due, ...later]) (by[x.home] ||= []).push(x);
  if (!due.length && !later.length && !known.length) {
    box.innerHTML = `${NOTICE}<div class="ms-empty"><h2>Your list is empty</h2><p>When you give a wrong answer in the practice test, in the oral exam or in the test of a section, the question comes here by itself.</p><p>It comes back after ${STEPS[0]} days, then after ${STEPS[1]} and after ${STEPS[2]} days. Right each time, and you know it. A wrong answer starts it again.</p><p class="btn-row"><a class="btn go" href="practice-test/">Take a practice test</a><a class="btn ghost" href="#/">Go to the course</a></p></div>`; return;
  }
  box.innerHTML = `${NOTICE}<div class="ms-head"><dl class="ms-nums"><div class="due"><dt>Due today</dt><dd>${due.length}</dd></div><div><dt>Later</dt><dd>${later.length}</dd></div><div><dt>Known</dt><dd>${known.length}</dd></div></dl>
    <div class="ms-go">${due.length ? `<button class="btn go big" type="button" data-go="due">Answer ${due.length === 1 ? 'the question' : due.length > 15 ? '15 of them' : `the ${due.length} questions`} of today</button>` : `<p><b>Nothing is due today.</b> ${later.length ? `The next one comes back ${when(L.later[0].due)}.` : 'You know everything on this list.'}</p>${later.length ? '<button class="btn ghost" type="button" data-go="early">Practice some now anyway</button>' : ''}`}</div></div>
    <p class="ms-rule">A question comes back ${STEPS[0]} days after the mistake, then after ${STEPS[1]} and after ${STEPS[2]} days. Right each time, and you know it. A wrong answer starts it again.</p>
    ${SECTIONS.filter((s) => by[s.id]).map((s) => `<section class="ms-sec"><h2><span class="wp">${s.n}</span>${esc(s.title)}</h2><ul class="ms-list">${by[s.id].map(row).join('')}</ul></section>`).join('')}
    ${by.undefined ? `<section class="ms-sec"><h2>Other questions</h2><ul class="ms-list">${by.undefined.map(row).join('')}</ul></section>` : ''}
    ${known.length ? `<details class="pt-all"><summary>Known: ${known.length}</summary><ul class="ms-list">${known.map(row).join('')}</ul></details>` : ''}`;
}
const row = (x) => `<li><details data-k="${esc(x.sec)}:${esc(x.id)}"><summary><span class="q">${esc(x.q)}</span><span class="w">${x.known ? 'Known' : x.due <= Date.now() ? 'Due today' : `Comes back ${when(x.due)}`}</span></summary><div class="ms-more"></div></details></li>`;
const links = (x) => `<p class="rd-learn">${x.go ? `<a class="btn small" href="${esc(x.go)}">Lesson${x.home ? `: Section ${secOf(x.home).n}, ${esc(secOf(x.home).title)}` : ''}</a>` : ''}${x.v ? `<a class="btn small ghost" href="${vHref(x.v)}">Video${x.v.t ? `: ${esc(x.v.t)}` : ' of this lesson'}</a>` : x.home ? `<a class="btn small ghost" href="course/${x.home}/#${videosId(x.home)}">Videos of Section ${secOf(x.home).n}</a>` : ''}</p>`;
const videosId = (id) => window.AA_PAGES[id].videos.id;
const picNote = (x) => (x.pic && !x.fig ? '<p class="ms-pic">In the test of the section this question has a picture. The lesson shows it.</p>' : '');
const picks = (x) => Array.isArray(x.c) && x.c.length > 1 && x.a != null;
const answer = (x, order, a) => (picks(x) ? `<ul class="pt-ans">${order.map((c, k) => `<li class="${c === x.a ? 'ok' : c === a ? 'no' : ''}"><b>${LETTER[k]}</b><span>${esc(x.c[c])}${c === x.a ? ' <em>Right</em>' : c === a ? ' <em>Your answer</em>' : ''}${x.w?.[c] ? `<small>${esc(x.w[c])}</small>` : ''}</span></li>`).join('')}</ul>${x.why ? `<p class="why">${esc(x.why)}</p>` : ''}` : `<div class="ms-show">${x.show ? `<p>${esc(x.show)}</p>` : ''}${x.why && x.why !== x.show ? `<p class="why">${esc(x.why)}</p>` : ''}</div>`) + (x.src?.[1] ? srcHTML(x.src, x.e) : x.src?.[0] ? `<p class="rd-src">${esc(x.src[0])}</p>` : '');
const extra = (x) => `${picNote(x)}${x.d ? `<pre class="pt-data">${esc(x.d)}</pre>` : ''}${x.fig ? `<div class="pt-item-fig">${figHTML(B, x.fig, { small: true })}</div>` : ''}`;

// a list entry opens: the question with its answer. It is drawn only then
box.addEventListener('toggle', (e) => {
  const d = e.target, m = d.matches?.('details[data-k]') && $('.ms-more', d); if (!m || !d.open || m.innerHTML) return;
  const it = lists().all.find((x) => `${x.sec}:${x.id}` === d.dataset.k), x = it && full(it); if (!x) return;
  m.innerHTML = `${extra(x)}${answer(x, picks(x) ? x.c.map((_, i) => i) : [], null)}${links(x)}<p class="ms-meta">${esc(x.from)}. Wrong ${x.n === 1 ? 'once' : x.n === 2 ? 'twice' : `${x.n} times`}. <button type="button" class="link-btn" data-drop="${esc(d.dataset.k)}">Take it off the list</button></p>`;
}, true);

// ---------- a round ----------
function begin(early) { const L = lists(), a = fullOf(early ? shuffle(L.later) : L.due).slice(0, 15); if (!a.length) return start(); round = { a, i: 0, ok: 0, early }; ask(); }
function ask() {
  const x = round.a[round.i]; if (!x) return end(); quiet(true); round.order = picks(x) ? (x.faa ? x.c.map((_, i) => i) : shuffle(x.c.map((_, i) => i))) : [];
  box.innerHTML = `<div class="pt-bar"><b>Question ${round.i + 1} <span>of ${round.a.length}</span></b><span class="pt-time">${esc(x.from)}</span><button class="btn small ghost" type="button" data-go="stop">Stop here</button></div>
    <div class="pt-q${x.fig ? ' with-fig' : ''}"><div class="pt-ask"><h2 class="ms-q" tabindex="-1">${esc(x.q)}</h2>${picNote(x)}${x.d ? `<pre class="pt-data">${esc(x.d)}</pre>` : ''}
      ${picks(x) ? `<div class="ms-picks">${round.order.map((c, k) => `<button type="button" class="pt-c" data-c="${c}"><b>${LETTER[k]}</b><span>${esc(x.c[c])}</span></button>`).join('')}</div>` : `<p class="ms-think">Say the answer out loud, then look.</p><p><button class="btn go" type="button" data-go="look">Show the answer</button></p>`}
      <div class="ms-fb" role="status"></div></div>${x.fig ? `<div class="pt-figs">${figHTML(B, x.fig)}</div>` : ''}</div>`;
  $('.ms-q', box).focus({ preventScroll: true }); scrollTo(0, 0);
}
function done(ok, picked = null) {
  const x = round.a[round.i]; let it;
  if (ok) { round.ok++; it = right(x.sec, x.id); } else { const raw = lists().all.find((y) => y.sec === x.sec && y.id === x.id) || { sec: x.sec, id: x.id }; it = wrong(raw); }
  const next = !it ? '' : it.known ? 'Right three times in a row. You know it now.' : ok && round.early ? `It still comes back ${when(it.due)}.` : `It comes back ${when(it.due)}.`;
  const p = $('.ms-picks', box); if (p) p.hidden = true; const th = $('.ms-think', box); if (th) { th.nextElementSibling.hidden = true; th.hidden = true; }
  $('.ms-fb', box).innerHTML = `<p class="verdict ${ok ? 'ok' : 'no'}"><b>${ok ? 'Right.' : 'Not right.'}</b> ${next}</p>${answer(x, round.order, picked)}${links(x)}<p class="btn-row"><button class="btn go" type="button" data-go="next">${round.i + 1 < round.a.length ? 'Next question' : 'Finish'}</button></p>`;
  $('[data-go=next]', box).focus({ preventScroll: true });
}
function look() {
  const x = round.a[round.i]; $('.ms-think', box).textContent = 'Compare it with what you said.'; $('[data-go=look]', box).parentElement.hidden = true;
  $('.ms-fb', box).innerHTML = `${answer(x, [], null)}<p class="btn-row"><button class="btn" type="button" data-go="knew">I had it right</button><button class="btn ghost" type="button" data-go="not">I did not</button></p>`; $('[data-go=knew]', box).focus({ preventScroll: true });
}
function end() {
  quiet(false); const L = lists(); box.innerHTML = `<div class="ms-empty"><h2 tabindex="-1">${round.ok} of ${round.a.length} right</h2><p>${fullOf(L.due).length ? `${plural(fullOf(L.due).length, 'question')} still due today.` : L.later.length ? `Nothing more is due today. The next one comes back ${when(L.later[0].due)}.` : 'You know everything on your list.'}</p><p class="btn-row">${fullOf(L.due).length ? '<button class="btn go" type="button" data-go="due">Go on</button>' : ''}<button class="btn ghost" type="button" data-go="home">Back to the list</button></p></div>`; $('h2', box).focus(); scrollTo(0, 0);
}
box.addEventListener('click', (e) => {
  const go = e.target.closest('[data-go]')?.dataset.go, c = e.target.closest('[data-c]')?.dataset.c, dr = e.target.closest('[data-drop]')?.dataset.drop;
  if (dr) { const i = dr.indexOf(':'); drop(dr.slice(0, i), dr.slice(i + 1)); return start(); }
  if (c != null && round) return done(+c === round.a[round.i].a, +c);
  if (go === 'due') begin(false); if (go === 'early') begin(true); if (go === 'stop' || go === 'home') { start(); scrollTo(0, 0); } if (go === 'look') look(); if (go === 'knew') done(true); if (go === 'not') done(false); if (go === 'next') { round.i++; ask(); }
});
addEventListener('keydown', (e) => { if (!round || e.metaKey || e.ctrlKey || e.altKey || $('dialog[open]')) return; const p = $('.ms-picks:not([hidden])', box), k = 'abcde'.indexOf(e.key.toLowerCase()); if (p && k >= 0 && e.key.length === 1) p.children[k]?.click(); });
bank().then((b) => { B = b; bindFigs(document, B); start(); }).catch(() => { box.innerHTML = '<p class="notice">Your list could not load. Check your connection and reload the page.</p>'; });
