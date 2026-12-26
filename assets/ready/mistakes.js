// One list of mistakes from the whole course. Every test writes to it (assets/ready/store.js): the practice test, the oral
// exam and the test of each section. A question comes back 2 days after the mistake, then after 5 and after 14 days; right
// three times in a row and it is known. A wrong answer starts it again.
import { esc, $, plural, shuffle, NOTICE, when, bank, SECTIONS, secOf, figHTML, bindFigs, srcHTML, Q, questionHTML, reviewHTML, figPlace, onNarrow } from './lib.js';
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
    box.innerHTML = `${NOTICE}<div class="ms-box"><h2>Your list is empty</h2><p>When you give a wrong answer in the practice test, in the oral exam or in the test of a section, the question comes here by itself.</p><p>It comes back after ${STEPS[0]} days, then after ${STEPS[1]} and after ${STEPS[2]} days. Right each time, and you know it. A wrong answer starts it again.</p><p class="btn-row"><a class="btn go" href="practice-test/">Take a practice test</a><a class="btn ghost" href="#/">Go to the course</a></p></div>`; return;
  }
  box.innerHTML = `${NOTICE}<div class="ms-head"><dl class="ms-nums"><div class="due"><dt>Due today</dt><dd>${due.length}</dd></div><div><dt>Later</dt><dd>${later.length}</dd></div><div><dt>Known</dt><dd>${known.length}</dd></div></dl>
    <div class="ms-go">${due.length ? `<button class="btn go big" type="button" data-go="due">Answer ${due.length === 1 ? 'the question' : due.length > 15 ? '15 of them' : `the ${due.length} questions`} of today</button>` : `<p><b>Nothing is due today.</b> ${later.length ? `The next one comes back ${when(L.later[0].due)}.` : 'You know everything on this list.'}</p>${later.length ? '<button class="btn ghost" type="button" data-go="early">Practice some now anyway</button>' : ''}`}</div></div>
    <p class="ms-rule">A question comes back ${STEPS[0]} days after the mistake, then after ${STEPS[1]} and after ${STEPS[2]} days. Right each time, and you know it. A wrong answer starts it again.</p>
    ${SECTIONS.filter((s) => by[s.id]).map((s) => `<section class="ms-sec"><h2><span class="wp">${s.n}</span>${esc(s.title)}</h2><ul class="ms-list">${by[s.id].map(row).join('')}</ul></section>`).join('')}
    ${by.undefined ? `<section class="ms-sec"><h2>Other questions</h2><ul class="ms-list">${by.undefined.map(row).join('')}</ul></section>` : ''}
    ${known.length ? `<details class="pt-all"><summary>Known: ${known.length}</summary><ul class="ms-list">${known.map(row).join('')}</ul></details>` : ''}`;
}
const row = (x) => `<li><details data-k="${esc(x.sec)}:${esc(x.id)}"><summary><span class="q">${esc(x.q)}</span><span class="w">${x.known ? 'Known' : x.due <= Date.now() ? 'Due today' : `Comes back ${when(x.due)}`}</span></summary><div class="ms-more"></div></details></li>`;
const learn = (x) => Q.learn([x.go && { t: x.home ? `Section ${secOf(x.home).n}, ${secOf(x.home).title}` : 'The lesson', href: x.go }, x.v ? { t: x.v.t ? `Video: ${x.v.t}` : 'The video of this lesson', href: vHref(x.v) } : x.home && { t: `Videos of Section ${secOf(x.home).n}`, href: `course/${x.home}/#${videosId(x.home)}` }]);
const videosId = (id) => window.AA_PAGES[id].videos.id;
const picNote = (x) => (x.pic && !x.fig ? '<p class="ms-pic">In the test of the section this question has a picture. The lesson shows it.</p>' : '');
const picks = (x) => Array.isArray(x.c) && x.c.length > 1 && x.a != null;
// the answer in words, where there is nothing to pick
const model = (x) => `<section class="qc-model"><h3>The answer</h3>${x.show ? `<p>${esc(x.show)}</p>` : ''}${x.why && x.why !== x.show ? `<p>${esc(x.why)}</p>` : ''}</section>`;
const source = (x) => (x.src?.[1] ? srcHTML(x.src, x.e) : x.src?.[0] ? Q.source(esc(x.src[0])) : '');

// a list entry opens: the question with its answer. It is drawn only then
box.addEventListener('toggle', (e) => {
  const d = e.target, m = d.matches?.('details[data-k]') && $('.ms-more', d); if (!m || !d.open || m.innerHTML) return;
  const it = lists().all.find((x) => `${x.sec}:${x.id}` === d.dataset.k), x = it && full(it); if (!x) return;
  m.innerHTML = `<div class="qc" data-done>${questionHTML(x, { ask: false, pic: `${picNote(x)}${x.fig ? `<div class="pt-item-fig">${figHTML(B, x.fig, { small: true })}</div>` : ''}` })}${picks(x) ? `${reviewHTML(x, x.c.map((_, i) => i))}${x.why ? `<p class="qc-why">${esc(x.why)}</p>` : ''}` : model(x)}${learn(x)}${source(x)}
    <p class="ms-meta">${esc(x.from)}. Wrong ${x.n === 1 ? 'once' : x.n === 2 ? 'twice' : `${x.n} times`}. <button type="button" class="link-btn" data-drop="${esc(d.dataset.k)}">Take it off the list</button></p></div>`;
}, true);

// ---------- a round ----------
function begin(early) { const L = lists(), a = fullOf(early ? shuffle(L.later) : L.due).slice(0, 15); if (!a.length) return start(); round = { a, i: 0, ok: 0, early }; ask(); }
const last = () => round.i + 1 >= round.a.length, onward = () => Q.foot(Q.button(last() ? Q.WORDS.last : Q.WORDS.next, 'data-go="next"'));
function ask() {
  const x = round.a[round.i]; if (!x) return end(); quiet(true); round.order = picks(x) ? (x.faa ? x.c.map((_, i) => i) : shuffle(x.c.map((_, i) => i))) : [];
  const f = figPlace(x.fig && figHTML(B, x.fig));
  box.innerHTML = `<div class="pt-q${f.cls}"><section class="qc rd-card ms-card" aria-labelledby="qtext">${Q.top({ n: round.i + 1, of: round.a.length, extra: `<span class="qc-from">${esc(x.from)}</span>`, stop: 'data-go="stop"' })}
      ${questionHTML(x, { pic: picNote(x), under: f.under })}${Q.todo(picks(x) ? Q.TODO.one : Q.TODO.say)}<div class="ms-picks">${picks(x) ? choices(x) : ''}</div><div class="ms-fb"></div>
      ${picks(x) ? '<div class="qc-foot" hidden></div>' : Q.foot(Q.button('Show the answer', 'data-go="look"'))}</section>${f.beside}</div>`;
  $('.qc-q', box).focus({ preventScroll: true }); scrollTo(0, 0);
}
const choices = (x, mine = null) => Q.answers(round.order.map((c) => ({ k: c, t: x.c[c], right: c === x.a })), { at: 'data-c', picked: mine, done: mine != null });
function put(html, foot) { const card = $('.ms-card', box); card.dataset.done = ''; $('.ms-fb', box).innerHTML = html; $('.qc-foot', box).outerHTML = foot; Q.reveal(card, $('.ms-fb', box).firstElementChild); $('.qc-foot .primary', box).focus({ preventScroll: true }); }
function done(ok, mine = null) {
  const x = round.a[round.i]; let it;
  if (ok) { round.ok++; it = right(x.sec, x.id); } else { const raw = lists().all.find((y) => y.sec === x.sec && y.id === x.id) || { sec: x.sec, id: x.id }; it = wrong(raw); }
  const next = !it ? '' : it.known ? 'Right three times in a row. You know it now.' : ok && round.early ? `It still comes back ${when(it.due)}.` : `It comes back ${when(it.due)}.`;
  const letter = (c) => Q.LETTERS[round.order.indexOf(c)], w = x.w || [], back = next && `<p class="ms-back">${next}</p>`;
  if (!picks(x)) return put(`${model(x)}${source(x)}${Q.result({ ok, more: back })}${ok ? '' : learn(x)}`, onward());
  $('.ms-picks', box).innerHTML = choices(x, mine);
  // the reasons of the answers that the student did not pick stand below, small
  const rest = round.order.filter((c) => c !== x.a && c !== mine && w[c]).map((c) => `<p class="qc-rest"><b>${letter(c)}:</b> ${esc(w[c])}</p>`).join('');
  put(`${Q.result({ ok, letter: letter(x.a), mine: mine === x.a || !w[mine] ? '' : esc(w[mine]), why: esc([w[x.a], x.why].filter((t, i, a) => t && a.indexOf(t) === i).join(' ')), more: `${rest}${back}` })}${ok ? '' : learn(x)}${source(x)}`, onward());
}
// said out loud: the student compares and says how it was
function look() { const x = round.a[round.i]; put(`${model(x)}${source(x)}<p class="qc-self">Did your answer say this?</p>`, Q.foot(`${Q.button('No', 'data-go="not"', { main: false })}${Q.button('Yes', 'data-go="knew"')}`)); }
function end() {
  quiet(false); const L = lists(); box.innerHTML = `<div class="ms-box"><h2 tabindex="-1">${round.ok} of ${round.a.length} right</h2><p>${fullOf(L.due).length ? `${plural(fullOf(L.due).length, 'question')} still due today.` : L.later.length ? `Nothing more is due today. The next one comes back ${when(L.later[0].due)}.` : 'You know everything on your list.'}</p><p class="btn-row">${fullOf(L.due).length ? '<button class="btn go" type="button" data-go="due">Go on</button>' : ''}<button class="btn ghost" type="button" data-go="home">Back to the list</button></p></div>`; $('h2', box).focus(); scrollTo(0, 0);
}
box.addEventListener('click', (e) => {
  const go = e.target.closest('[data-go]')?.dataset.go, c = e.target.closest('[data-c]')?.dataset.c, dr = e.target.closest('[data-drop]')?.dataset.drop;
  if (dr) { const i = dr.indexOf(':'); drop(dr.slice(0, i), dr.slice(i + 1)); return start(); }
  if (c != null && round) return done(+c === round.a[round.i].a, +c);
  if (go === 'due') begin(false); if (go === 'early') begin(true); if (go === 'stop' || go === 'home') { start(); scrollTo(0, 0); } if (go === 'look') look(); if (go === 'knew') done(true); if (go === 'not') done(false); if (go === 'next') { round.i++; ask(); }
});
Q.keys(); onNarrow(() => $('.ms-card:not([data-done])') && ask());
bank().then((b) => { B = b; bindFigs(document, B); start(); }).catch(() => { box.innerHTML = '<p class="notice">Your list could not load. Check your connection and reload the page.</p>'; });
