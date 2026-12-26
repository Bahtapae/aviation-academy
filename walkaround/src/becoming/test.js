// The Test of Section 1 (50 questions) and of Section 12: a new order every time, saved after every answer. 70 percent finishes the section.
import { esc, focus, shuffle } from './ui.js';
import { Q, choices, picked } from './card.js';
import { BANK } from './bank.js';
import { PARTS, META } from './lessons.js';
import { cite } from './sources.js';
import { passLine } from '../passline.js';
import { marker } from '../mistakes.js';
import * as TF from '../../../assets/ready/testfacts.js';
const { sec, pre } = META.test, q0 = (q) => ({ a: q.a, c: q.c.map((t, i) => [t, q.why[i]]) }), has = (q) => !META.have || META.have.includes(q.v.join('-v')), VT = (v) => `../course/${sec}/#video-${pre}-${v[0]}-v${v[1]}`;
const mark = marker(sec, BANK, (q) => ({ q: q.q, c: q.c, a: q.a, w: q.why, src: cite(q.src), go: `${sec}/#study/${q.p}/${q.s}`, v: { id: `${pre}-${q.v[0]}-v${q.v[1]}`, s: sec } }));
export function createTest({ body, live, store, go }) {
  const by = new Map(BANK.map((q) => [q.id, q])), T = () => store.data.test, step = (q) => PARTS.find((P) => P.id === q.p)?.steps.find((s) => s.id === q.s); let sure = 0;
  const n = META.test.n || BANK.length;                                       // a test may be a part of the bank, drawn anew every time
  { const t = T(); if (t && (!Array.isArray(t.ids) || t.ids.some((i) => !by.has(i)) || t.ids.length !== n)) { store.data.test = null; store.save(); } }
  const right = (t) => t.ids.filter((i) => t.answers[i] === by.get(i).a).length;
  // the questions of one test: all of the bank, or n of them with at least two from every part
  function draw() { const all = shuffle(BANK.length).map((i) => BANK[i]); if (n >= all.length) return all.map((q) => q.id); const c = {}, on = all.filter((q) => (c[q.p] = (c[q.p] || 0) + 1) <= 2), rest = all.filter((q) => !on.includes(q)), l = [...on, ...rest].slice(0, n); return shuffle(n).map((i) => l[i].id); }
  function start() { store.data.test = { ids: draw(), order: Object.fromEntries(BANK.map((q) => [q.id, shuffle(3)])), answers: {}, at: 0, done: false, started: new Date().toISOString() }; store.save(); if (location.hash !== '#test') go('test'); else question(); }
  function intro() {
    const t = T(), best = store.data.testBest, open = t && !t.done;
    body.innerHTML = `<section class="hm te"><h1 tabindex="-1">Test</h1>${TF.html(sec)}<p class="lede">Three answers each, like on the FAA’s test.${n < BANK.length ? ` Every test takes other questions out of ${BANK.length}.` : ''} After every answer you see the reason and the rule.</p><p>There is no clock. Your place is saved, so you can stop and come back.</p>
      ${best != null ? `<p class="small">Your best test so far: <b>${best} of ${n}</b>.</p>` : ''}${open ? `<p>You stopped at question ${t.at + 1}. Your answers are kept.</p>` : ''}<p class="go">${open ? `<button type="button" class="primary big" data-act="on" data-primary>Go on with question ${t.at + 1}</button><button type="button" data-act="restart">Start over</button>` : `<button type="button" class="primary big" data-act="start" data-primary>${t?.done ? 'Take it again' : 'Start the test'}</button>`}${t?.done ? '<a class="btn" href="#test/results">See the last result</a>' : ''}</p></section>`; focus(body.querySelector('h1'));
  }
  const pageShow = () => { const t = T(); if (!t || t.done) intro(); else question(); };
  function question(quiet) {
    const t = T(), q = by.get(t.ids[t.at]), a = t.answers[q.id], done = a != null, order = t.order[q.id] || [0, 1, 2], e = step(q);
    body.innerHTML = `<section class="tq qc" data-q="${q.id}" ${done ? 'data-done' : ''}>${Q.top({ n: t.at + 1, of: n, done: Object.keys(t.answers).length, stop: 'data-act="stop"', extra: `<span class="tp">${esc(q.topic)}</span>` })}
      ${Q.ask(q.q, { tag: 'h1', id: null })}${Q.todo(Q.TODO.one)}${choices(q0(q), order, done ? a : null)}
      ${done ? `${picked(q0(q), order, a)}${a === q.a ? '' : Q.learn([e && { t: `Exercise: ${e.title}`, href: `#study/${q.p}/${q.s}` }, has(q) && { t: 'The video about this', href: VT(q.v) }])}${Q.source(cite(q.src))}${Q.foot(Q.button(t.at === n - 1 ? Q.WORDS.last : Q.WORDS.next, 'data-act="next" data-primary'))}` : ''}</section>`;
    if (!quiet) { focus(body.querySelector('.qc-q')); scrollTo(0, 0); }
  }
  function pick(i) { const t = T(); if (!t || t.done) return; const q = by.get(t.ids[t.at]); if (t.answers[q.id] != null) return; t.answers[q.id] = i; store.save(); mark(i === q.a, q); question(true); const v = body.querySelector('.qc-res'); v.classList.add('qc-pop'); live.textContent = v.textContent.replace(/\s+/g, ' '); focus(body.querySelector('[data-act="next"]')); Q.reveal(body.querySelector('.tq')); }
  function next() { const t = T(); if (!t || t.answers[t.ids[t.at]] == null) return; if (t.at < n - 1) { t.at++; store.save(); return question(); } t.done = true; t.score = right(t); store.data.testBest = Math.max(store.data.testBest ?? 0, t.score); store.data.testDay = new Date().toISOString().slice(0, 10); store.save(); go('test/results'); }
  function restart() { if (!sure) { sure = setTimeout(() => { sure = 0; const b = body.querySelector('[data-act="restart"]'); if (b) b.textContent = 'Start over'; }, 4000); body.querySelector('[data-act="restart"]').textContent = 'Really start over? Tap again'; return; } clearTimeout(sure); sure = 0; start(); }
  function results() {
    const t = T(); if (!t?.done) return go('test'); const r = right(t), miss = t.ids.map((i) => by.get(i)).filter((q) => t.answers[q.id] !== q.a);
    const parts = PARTS.map((P) => { const Q = t.ids.map((i) => by.get(i)).filter((q) => q.p === P.id); if (!Q.length) return ''; const k = Q.filter((q) => t.answers[q.id] === q.a).length; return `<li><span>${esc(P.short)}</span><span class="mt"><i style="width:${k / Q.length * 100}%"></i></span><b>${k} of ${Q.length}</b></li>`; }).join('');
    body.innerHTML = `<section class="hm te"><h1 tabindex="-1">${r} of ${n} right</h1>${passLine(sec, r, n)}<h2>By topic</h2><ul class="byp">${parts}</ul>${miss.length ? `<h2>What you missed</h2><ol class="missed">${miss.map((q) => `<li><p><b>${esc(q.q)}</b></p><p>You said: ${esc(q.c[t.answers[q.id]])}.<br>Right: <b>${esc(q.c[q.a])}</b>. ${esc(q.why[q.a])}</p><p><a href="#study/${q.p}/${q.s}">Do the exercise</a> ${has(q) ? `<a href="${VT(q.v)}">Watch the video</a>` : ''}</p></li>`).join('')}</ol>` : '<p>Not one mistake. Well done.</p>'}<p class="go"><button type="button" class="primary" data-act="start">Take it again</button><a class="btn" href="#study">Back to Study</a></p></section>`; focus(body.querySelector('h1')); scrollTo(0, 0);
  }
  body.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.disabled || !b.closest('.te,.tq')) return; if (b.dataset.c != null) return pick(+b.dataset.c); ({ start, next, restart, stop: intro, on: () => question() })[b.dataset.act]?.(); });
  function key(e) { const t = T(); if (!t || t.done) return false; const j = '123'.includes(e.key) ? +e.key - 1 : 'abc'.indexOf(e.key.toLowerCase()), b = body.querySelectorAll('.tq .qc-a button')[j]; if (b && !b.disabled) { b.click(); return true; } if (e.key === 'Enter') { const p = body.querySelector('[data-primary]'); if (p) { p.click(); return true; } } return false; }
  return { show: pageShow, results, start, pick, next, key, state: () => { const t = T(); return t ? { at: t.at, done: !!t.done, total: n, id: t.ids[t.at], a: by.get(t.ids[t.at]).a, answered: Object.keys(t.answers).length, best: store.data.testBest } : { best: store.data.testBest }; } };
}
