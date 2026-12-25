// The Test of Section 1 (50 questions) and of Section 12: a new order every time, saved after every answer. 70 percent finishes the section.
import { esc, focus, phone, show, shuffle, pop } from './ui.js';
import { BANK } from './bank.js';
import { PARTS, META } from './lessons.js';
import { cite } from './sources.js';
import { passLine, need } from '../passline.js';
import { marker } from '../mistakes.js';
const { sec, pre, about } = META.test, VT = (v) => `../course/${sec}/#video-${pre}-${v[0]}-v${v[1]}`;
const mark = marker(sec, BANK, (q) => ({ q: q.q, c: q.c, a: q.a, w: q.why, src: cite(q.src), go: `${sec}/#study/${q.p}/${q.s}`, v: { id: `${pre}-${q.v[0]}-v${q.v[1]}`, s: sec } }));
export function createTest({ body, live, store, go }) {
  const by = new Map(BANK.map((q) => [q.id, q])), T = () => store.data.test; let sure = 0, all = false;
  { const t = T(); if (t && (!Array.isArray(t.ids) || t.ids.some((i) => !by.has(i)) || t.ids.length !== BANK.length)) { store.data.test = null; store.save(); } }
  const right = (t) => t.ids.filter((i) => t.answers[i] === by.get(i).a).length, n = BANK.length;
  function start() { store.data.test = { ids: shuffle(n).map((i) => BANK[i].id), order: Object.fromEntries(BANK.map((q) => [q.id, shuffle(3)])), answers: {}, at: 0, done: false, started: new Date().toISOString() }; store.save(); all = false; if (location.hash !== '#test') go('test'); else question(); }
  function intro() {
    const t = T(), best = store.data.testBest;
    body.innerHTML = `<section class="hm te"><h1 tabindex="-1">Test</h1><p class="lede">${n} ${about}. Three answers each, like on the FAA’s test. After every answer you see the reason and the rule.</p><p>You need 70 percent: ${need(n)} of ${n}. There is no clock. Your place is saved, so you can stop and come back.</p>
      ${best != null ? `<p class="small">Your best test so far: <b>${best} of ${n}</b>.</p>` : ''}<p class="go"><button type="button" class="primary big" data-act="start" data-primary>${t?.done ? 'Take it again' : 'Start the test'}</button>${t?.done ? '<a class="btn" href="#test/results">See the last result</a>' : ''}</p></section>`; focus(body.querySelector('h1'));
  }
  const pageShow = () => { const t = T(); if (!t || t.done) intro(); else question(); };
  function question(quiet) {
    const t = T(), q = by.get(t.ids[t.at]), a = t.answers[q.id], done = a != null, ok = a === q.a, order = t.order[q.id] || [0, 1, 2], k = Object.keys(t.answers).length;
    body.innerHTML = `<section class="tq" data-q="${q.id}"><div class="top"><span class="small"><b>Question ${t.at + 1} of ${n}</b>. ${esc(q.topic)}</span><button type="button" class="link" data-act="restart">${sure ? 'Really start over? Tap again' : 'Start over'}</button></div><div class="mt" role="progressbar" aria-label="Questions answered" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${k}"><i style="width:${k / n * 100}%"></i></div>
      <h1 class="qq" tabindex="-1">${esc(q.q)}</h1><div class="choices" role="group" aria-label="Your answer">${order.map((i, j) => `<button type="button" data-c="${i}" class="${!done ? '' : i === q.a ? 'right' : i === a ? 'wrong' : 'dim'}" ${done ? 'disabled' : ''}><b>${'ABC'[j]}</b><span>${esc(q.c[i])}</span></button>`).join('')}</div>
      ${done ? `<div class="verdict ${ok ? 'ok' : 'no'}"><b>${ok ? 'Right.' : 'Not quite.'}</b> ${esc(q.why[a])}</div>${ok ? '' : `<p><b>The right answer:</b> ${esc(q.c[q.a])}. ${esc(q.why[q.a])}</p>`}<p class="src">${cite(q.src)}</p><p class="go"><button type="button" class="primary" data-act="next" data-primary>${t.at === n - 1 ? 'See your result' : 'Next question'}</button></p>` : ''}</section>`;
    if (!quiet) { focus(body.querySelector('.qq')); scrollTo(0, 0); }
  }
  function pick(i) { const t = T(); if (!t || t.done) return; const q = by.get(t.ids[t.at]); if (t.answers[q.id] != null) return; t.answers[q.id] = i; store.save(); mark(i === q.a, q); question(true); const v = body.querySelector('.verdict'); pop(v); live.textContent = v.textContent; focus(body.querySelector('[data-act="next"]')); if (phone()) show(v); }
  function next() { const t = T(); if (!t || t.answers[t.ids[t.at]] == null) return; if (t.at < n - 1) { t.at++; store.save(); return question(); } t.done = true; t.score = right(t); store.data.testBest = Math.max(store.data.testBest ?? 0, t.score); store.data.testDay = new Date().toISOString().slice(0, 10); store.save(); go('test/results'); }
  function restart() { if (!sure) { sure = setTimeout(() => { sure = 0; const b = body.querySelector('[data-act="restart"]'); if (b) b.textContent = 'Start over'; }, 4000); body.querySelector('[data-act="restart"]').textContent = 'Really start over? Tap again'; return; } clearTimeout(sure); sure = 0; start(); }
  function results() {
    const t = T(); if (!t?.done) return go('test'); const r = right(t), miss = t.ids.map((i) => by.get(i)).filter((q) => t.answers[q.id] !== q.a);
    const parts = PARTS.map((P) => { const Q = BANK.filter((q) => q.p === P.id), k = Q.filter((q) => t.answers[q.id] === q.a).length; return `<li><span>${esc(P.short)}</span><span class="mt"><i style="width:${k / Q.length * 100}%"></i></span><b>${k} of ${Q.length}</b></li>`; }).join('');
    body.innerHTML = `<section class="hm te"><h1 tabindex="-1">${r} of ${n} right</h1>${passLine(sec, r, n)}<h2>By topic</h2><ul class="byp">${parts}</ul>${miss.length ? `<h2>What you missed</h2><ol class="missed">${miss.map((q) => `<li><p><b>${esc(q.q)}</b></p><p>You said: ${esc(q.c[t.answers[q.id]])}.<br>Right: <b>${esc(q.c[q.a])}</b>. ${esc(q.why[q.a])}</p><p><a href="#study/${q.p}/${q.s}">Do the exercise</a> ${META.have && !META.have.includes(q.v.join('-v')) ? '' : `<a href="${VT(q.v)}">Watch the video</a>`}</p></li>`).join('')}</ol>` : '<p>Not one mistake. Well done.</p>'}<p class="go"><button type="button" class="primary" data-act="start">Take it again</button><a class="btn" href="#study">Back to Study</a></p></section>`; focus(body.querySelector('h1')); scrollTo(0, 0); void all;
  }
  body.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.disabled || !b.closest('.te,.tq')) return; if (b.dataset.c != null) return pick(+b.dataset.c); ({ start, next, restart })[b.dataset.act]?.(); });
  function key(e) { const t = T(); if (!t || t.done) return false; const j = '123'.includes(e.key) ? +e.key - 1 : 'abc'.indexOf(e.key.toLowerCase()), b = body.querySelectorAll('.choices button')[j]; if (b && !b.disabled) { b.click(); return true; } if (e.key === 'Enter') { const p = body.querySelector('[data-primary]'); if (p) { p.click(); return true; } } return false; }
  return { show: pageShow, results, start, pick, next, key, state: () => { const t = T(); return t ? { at: t.at, done: !!t.done, total: n, id: t.ids[t.at], a: by.get(t.ids[t.at]).a, answered: Object.keys(t.answers).length, best: store.data.testBest } : { best: store.data.testBest }; } };
}
