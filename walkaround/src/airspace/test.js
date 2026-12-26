// Section 8, Airspace: the Test: 30 questions, in an order shuffled once per attempt (saved), with their choices
// shuffled too. BANK has a few more (extra: true, Study part 7): each attempt takes two of them and 28 of the other 30. Each question moves the Cessna to its scene with nothing lit up; after the click the airspace it is
// about lights up in 3D and on the chart, with the rule and its source. Progress is saved after every answer, so a
// reload carries on where you were. The results list what you missed by skill, each with a link to its Study part.
import * as TF from '../../../assets/ready/testfacts.js';
import { Q, esc, factsHtml, choicesHtml, resultHtml, shuffle, reveal, focusQuiet, textOf } from './ui-common.js';
import { passLine } from '../passline.js';
import { marker } from '../mistakes.js';

export function createTest(ctx) {
  const { body, live, store, BANK } = ctx;
  const byId = new Map(BANK.map((q) => [q.id, q])), CORE = BANK.filter((q) => !q.extra), EXTRA = BANK.filter((q) => q.extra), N = CORE.length;
  const some = (list, k) => shuffle(list.length).slice(0, k).map((i) => list[i]);
  const T = () => store.data.test;
  const mark = marker('airspace', BANK, (q) => ({ q: q.ask, d: (q.facts || []).map((f) => f.join(': ')).join('\n'), c: q.choices.map((c) => c[0]), a: q.answer, w: q.choices.map((c) => c[1]), why: q.ev?.text, src: [q.src, [].concat(q.srcUrl || [])[0]], go: `airspace/#study/${q.part}`, pic: true }));
  let picked = null, confirmT = 0, reviewOpen = false, stopped = false;
  // a saved attempt is only good if it was made from these same questions
  { const t = T(); if (t && (!Array.isArray(t.order) || t.order.length !== N || t.order.some((id) => !byId.has(id)))) { store.data.test = null; store.save(); } }

  const score = (t) => t.order.filter((id) => t.answers[id] === byId.get(id).answer).length;
  const answered = (t) => t.order.filter((id) => t.answers[id] != null).length;

  function start() {
    const ask = [...some(CORE, N - 2), ...some(EXTRA, 2)];
    store.data.test = { order: shuffle(N).map((i) => ask[i].id), choices: {}, answers: {}, at: 0, done: false, started: new Date().toISOString() };
    for (const q of ask) store.data.test.choices[q.id] = shuffle(q.choices.length);
    store.save(); picked = null; reviewOpen = false; stopped = false;
    if (location.hash !== '#test') ctx.go('test'); else question();
  }
  // #test: the start screen, or the question you were on
  function show() { const t = T(); if (!t || t.done || stopped) intro(); else question(); }
  function stop() { stopped = true; intro(); }
  function resume() { stopped = false; question(); focusQuiet(body.querySelector('h2')); }
  function intro() {
    const t = T(), best = store.data.testBest, n = N, open = t && !t.done;
    ctx.applyScene({ piece: 'all', plane: null, show: [] }, { hi: null });
    body.innerHTML = `<div class="phead"><span class="chip">Test</span><span class="count">${n} questions</span></div>
      <h2 tabindex="-1">Check yourself</h2>
      <p class="lede">${n} questions, most of them the kind that the FAA private pilot knowledge test likes to ask. Each one puts the Cessna somewhere in this region and asks one thing. Nothing lights up until you answer; then the airspace it was about lights up in 3D and on the chart, with the rule and where it comes from.</p>
      ${TF.html('airspace')}
      <ul class="howto"><li>One click answers. On the keyboard: A, B or C picks, Enter goes on.</li><li>Your place is saved after every answer: you can stop and come back.</li></ul>
      ${best != null ? `<p class="best">Your best so far: <b>${best} of ${n}</b>.</p>` : ''}
      <div class="pfoot">${open ? `<button type="button" data-act="restart">Start over</button><button type="button" class="primary" data-act="resume" data-primary>Go on: question ${Math.min(t.at + 1, n)} of ${n}</button>` : `${t && t.done ? '<a class="btn" href="#test/results">Your last results</a>' : ''}<button type="button" class="primary" data-act="start" data-primary>${t && t.done ? 'Take it again' : 'Start the test'}</button>`}</div>`;
    focusQuiet(body.querySelector('h2')); ctx.top();
  }
  function question({ scene = true } = {}) {
    const t = T(); if (!t) return intro();
    const n = t.order.length, at = Math.min(t.at, n - 1), q = byId.get(t.order[at]), a = t.answers[q.id], checked = a != null;
    if (scene) { picked = null; live.textContent = ''; ctx.applyScene(q.scene, checked ? { ev: q.ev || {} } : { hi: null }); queueMicrotask(ctx.top); }
    const sel = checked ? a : picked, last = at === n - 1;
    const order = t.choices[q.id] || [0, 1, 2], P = ctx.PARTS.find((x) => String(x.id) === String(q.part));
    body.innerHTML = `<div class="qc has-pic" ${checked ? 'data-done' : ''}>${Q.top({ n: at + 1, of: n, done: answered(t), stop: 'data-act="stop"' })}
      ${factsHtml(q.facts, q.scene?.time)}${Q.ask(q.ask, { id: 'ask' })}${Q.todo(Q.TODO.one)}
      ${choicesHtml(q, order, sel, checked)}
      ${checked ? resultHtml(q, a, { src: q.src, srcUrl: q.srcUrl, order, learn: P && { t: `Study part ${P.id}, ${P.title}`, href: `#study/${P.id}` } }) : ''}
      ${checked ? Q.foot(Q.button(last ? Q.WORDS.last : Q.WORDS.next, 'data-act="next" data-primary')) : ''}</div>`;
  }
  // one click answers: it is saved, the airspace lights up, and the reason stands right below
  function pick(i) {
    const t = T(); if (!t || t.done) return; const q = byId.get(t.order[t.at]); if (t.answers[q.id] != null) return; picked = i;
    t.answers[q.id] = i; store.save();
    mark(i === q.answer, q);
    ctx.evidence(q.ev || {});
    live.textContent = i === q.answer ? 'Right.' : `Not quite. The right answer: ${textOf(q, q.answer)}`;
    question({ scene: false }); focusQuiet(body.querySelector('[data-primary]')); reveal(body.querySelector('.qc-res'));
  }
  function next() {
    const t = T(); if (!t) return;
    if (t.answers[t.order[t.at]] == null) return;
    if (t.at < t.order.length - 1) { t.at++; store.save(); question(); focusQuiet(body.querySelector('h2')); return; }
    t.done = true; t.score = score(t); t.ended = new Date().toISOString();
    store.data.testBest = Math.max(store.data.testBest ?? 0, t.score); store.save();
    ctx.go('test/results');
  }
  function restart() {
    if (!confirmT) { confirmT = setTimeout(() => { confirmT = 0; const b = body.querySelector('[data-act="restart"]'); if (b) b.textContent = 'Start over'; }, 4000); const b = body.querySelector('[data-act="restart"]'); if (b) b.textContent = 'Start over? Click again'; return; }
    clearTimeout(confirmT); confirmT = 0; start();
  }

  // ---------------------------------------------------------------- results
  function results() {
    const t = T(); if (!t || !t.done) { ctx.go('test'); return; }
    const n = t.order.length, s = score(t), best = store.data.testBest ?? s;
    ctx.applyScene({ piece: 'all', plane: null, show: [] }, { hi: null });
    const missed = t.order.map((id) => byId.get(id)).filter((q) => t.answers[q.id] !== q.answer);
    const bySkill = new Map(); for (const q of missed) { const k = q.skill || q.topic; if (!bySkill.has(k)) bySkill.set(k, []); bySkill.get(k).push(q); }
    const partTitle = (n) => (ctx.PARTS.find((P) => String(P.id) === String(n)) || {}).title;
    const pass = s / n >= 0.7;
    body.innerHTML = `<div class="phead"><span class="chip">Results</span><span class="count">Best: ${best} of ${n}</span></div>
      <h2 tabindex="-1">${s} of ${n} right</h2>
      <div class="score ${pass ? 'pass' : ''}"><div class="bar big" aria-hidden="true"><i style="width:${Math.round(s / n * 100)}%"></i></div><span>${Math.round(s / n * 100)}%</span></div>
      ${passLine('airspace', s, n)}
      ${missed.length ? `<h3>What you missed</h3><ul class="missed">${[...bySkill.values()].map((qs) => { const q0 = qs[0];
        return `<li><div><b>${esc(q0.topic || q0.skill)}</b>${qs.length > 1 ? ` <span class="muted">(${qs.length} questions)</span>` : ''}</div>${q0.part ? `<a href="#study/${esc(q0.part)}" class="study-link">Study part ${esc(q0.part)}${partTitle(q0.part) ? `: ${esc(partTitle(q0.part))}` : ''}</a>` : ''}</li>`; }).join('')}</ul>` : ''}
      <div class="pfoot"><button type="button" data-act="review" aria-expanded="${reviewOpen}">${reviewOpen ? 'Hide the answers' : 'Review answers'}</button><button type="button" class="primary" data-act="start" data-primary>Take it again</button></div>
      ${reviewOpen ? `<ol class="review">${t.order.map((id, i) => { const q = byId.get(id), a = t.answers[id], ok = a === q.answer;
        return `<li class="${ok ? 'ok' : 'no'}"><div class="rq"><span class="rn">${i + 1}</span><p>${esc(q.ask)}</p></div>
          <p class="ra"><span class="mark" aria-label="${ok ? 'right' : 'wrong'}">${ok ? '✓' : '✗'}</span> You: ${esc(textOf(q, a))}</p>${ok ? '' : `<p class="ra"><span class="mark ok" aria-hidden="true">✓</span> Right: ${esc(textOf(q, q.answer))}</p>`}
          <p class="rev">${esc(q.ev?.text || '')}</p><button type="button" class="ghost small" data-show="${esc(id)}">Show it in 3D and on the chart</button></li>`; }).join('')}</ol>` : ''}`;
    focusQuiet(body.querySelector('h2')); ctx.top();
  }
  function showQ(id) { const q = byId.get(id); if (!q) return; ctx.applyScene(q.scene, { ev: q.ev || {} }); ctx.stage(); }

  body.addEventListener('click', (e) => {
    if (ctx.mode() !== 'test') return;
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.choice != null) return pick(+b.dataset.choice);
    if (b.dataset.show) { showQ(b.dataset.show); for (const x of body.querySelectorAll('[data-show]')) x.classList.toggle('on', x === b); return; }
    ({ start, stop, resume, next, restart, review: () => { reviewOpen = !reviewOpen; results(); focusQuiet(body.querySelector('[data-act="review"]')); } })[b.dataset.act]?.();
  });
  function key(e) {
    const t = T(); if (!t) return false;
    if (e.key === 'Enter') { const b = body.querySelector('[data-primary]'); if (b && !b.disabled) { b.click(); return true; } }
    return false;
  }
  function state() {
    const t = T(); if (!t) return { started: false, total: N, best: store.data.testBest };
    const q = byId.get(t.order[Math.min(t.at, t.order.length - 1)]);
    return { started: true, done: !!t.done, at: t.at, total: t.order.length, id: q.id, answer: q.answer, picked, answered: answered(t), answers: { ...t.answers }, order: [...t.order], choices: t.choices[q.id], score: score(t), best: store.data.testBest };
  }
  // for the page's tests: answer(i) clicks choice i (as in the content, not as shown)
  return { show, start, stop, resume, results, key, state, pick, next, restart, answer: pick };
}
