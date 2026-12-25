// Section 9, Charts and navigation: the Test. All 40 questions of bank9.js once, in an order shuffled once per attempt
// (saved), with the choices shuffled too, as on Section 8's Test (../airspace/test.js), plus what this section needs:
//   a figure box when a question is on the FAA testing supplement (a link that opens the FAA's PDF at the page);
//   the plotter and the E6B stay on the chart's bar, as on the real test;
//   after Check: right or wrong, why, the evidence lit up in 3D and on the chart, the sources, and "Review this step",
//   a link to the exact Study step that teaches it (#study/<part>/<step>);
//   results: the score by part and by skill, every miss with its step, the best score saved, and the misses handed to
//   the Review (review.js), so they come back later.
// Store: store.data.test = { order, choices, answers, at, done, started, ended, score }, store.data.testBest.
import { esc, factsHtml, choicesHtml, shuffle, reveal, focusQuiet, textOf, whyOf } from '../airspace/ui-common.js';
import { passLine } from '../passline.js';
import { marker } from '../mistakes.js';

export function createNavTest(ctx) {
  const { body, live, store, BANK, PARTS } = ctx;
  const byId = new Map(BANK.map((q) => [q.id, q]));
  const T = () => store.data.test;
  const mark = marker('navigation', BANK, (q) => ({ q: q.ask, d: (q.facts || []).map((f) => f.join(': ')).join('\n'), c: q.choices.map((c) => c[0]), a: q.answer, w: q.choices.map((c) => c[1]), why: q.ev?.text, src: [q.src.map((s) => s.label).join('; '), q.src[0]?.url], go: `navigation/${ctx.stepHref(q.part, q.step)}`, pic: !!(q.fig || q.scene) }));
  let picked = null, confirmT = 0, reviewOpen = false;
  // a saved attempt only counts if it was made from these same questions
  { const t = T(); if (t && (!Array.isArray(t.order) || t.order.length !== BANK.length || t.order.some((id) => !byId.has(id)))) { store.data.test = null; store.save(); } }
  const score = (t) => t.order.filter((id) => t.answers[id] === byId.get(id).answer).length;
  const answered = (t) => t.order.filter((id) => t.answers[id] != null).length;
  const partOf = (n) => PARTS.find((P) => String(P.id) === String(n)) || {};
  const srcs = (list) => (list && list.length ? `<p class="src">Source: ${list.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join(' · ')}</p>` : '');
  const stepLink = (q, cls = 'study-link') => `<a class="${cls}" href="${esc(ctx.stepHref(q.part, q.step))}">Review this step: Part ${esc(q.part)}, ${esc(q.step)}</a>`;
  const figHtml = (q) => (q.fig ? `<div class="figure"><b>${esc(q.fig.title)}</b><br><a href="${esc(q.fig.url)}" target="_blank" rel="noopener">Open the FAA figure</a> <span class="muted">The FAA’s file is large (about 170 MB); it opens at the page. The figure is the FAA’s, linked rather than copied.</span></div>` : '');
  // what lights up after the answer: the question's scene plus its evidence
  const evScene = (q) => { const e = q.ev || {}, sc = q.scene || {}, o = { ...sc, chart: { ...(sc.chart || {}), feature: e.feature ?? sc.chart?.feature ?? null, mark: e.mark ?? sc.chart?.mark ?? null, route: e.route ?? sc.chart?.route ?? null }, world: { ...(sc.world || {}), ...(e.feature ? { feature: e.feature, fly: false } : {}) } }; delete o.plotter; return o; };
  const baseScene = (q) => ({ ...q.scene, chart: { ...(q.scene?.chart || {}), feature: null, mark: q.scene?.chart?.mark || null }, plotter: q.scene?.plotter ?? null });

  function start() {
    store.data.test = { order: shuffle(BANK.length).map((i) => BANK[i].id), choices: {}, answers: {}, at: 0, done: false, started: new Date().toISOString() };
    for (const q of BANK) store.data.test.choices[q.id] = shuffle(q.choices.length);
    store.save(); picked = null; reviewOpen = false;
    if (location.hash !== '#test') ctx.go('test'); else question();
  }
  function show() { const t = T(); if (!t || t.done) intro(); else question(); }
  function intro() {
    const t = T(), best = store.data.testBest, n = BANK.length, figs = BANK.filter((q) => q.fig).length;
    ctx.scene({ chart: { view: 'all' }, world: { pose: 'overview' }, plotter: null });
    body.innerHTML = `<div class="phead"><span class="chip">Test</span><span class="count">${n} questions</span></div>
      <h2 tabindex="-1">Check yourself</h2>
      <p class="lede">${n} questions in the style of the FAA private pilot knowledge test: three choices, one right. ${n - figs} are on this fictional region, with the chart and the 3D land; ${figs} are on real FAA chart figures from the Airman Knowledge Testing Supplement, which you open from the question.</p>
      <ul class="howto"><li>The plotter and the E6B are on the chart’s bar, as on the real test.</li><li>Pick with the mouse, or press 1, 2 or 3. Enter checks your answer and moves on.</li><li>After each answer: why, the evidence in 3D and on the chart, the source, and a link to the Study step that teaches it.</li><li>Your place is saved after every answer: you can stop and come back.</li></ul>
      <p class="muted">The FAA does not publish its test questions. These are written from the ACS, the FAA’s sample questions and its handbooks.</p>
      ${best != null ? `<p class="best">Your best so far: <b>${best} of ${n}</b>.</p>` : ''}
      <div class="pfoot">${t && t.done ? '<a class="btn" href="#test/results">Your last results</a>' : ''}<button type="button" class="primary" data-act="start" data-primary>${t && t.done ? 'Take it again' : 'Start the test'}</button></div>`;
    ctx.sheetTitle?.('Test', `${n} questions`);
    focusQuiet(body.querySelector('h2')); ctx.top();
  }
  function question({ scene = true } = {}) {
    const t = T(); if (!t) return intro();
    const n = t.order.length, at = Math.min(t.at, n - 1), q = byId.get(t.order[at]), a = t.answers[q.id], checked = a != null;
    if (scene) { picked = null; live.textContent = ''; ctx.scene(checked ? evScene(q) : baseScene(q)); queueMicrotask(ctx.top); }
    const sel = checked ? a : picked, last = at === n - 1, right = a === q.answer;
    body.innerHTML = `<div class="phead"><span class="count" id="qnum">Question ${at + 1} of ${n}</span><button type="button" class="ghost small" data-act="restart">${confirmT ? 'Start over? Click again' : 'Restart'}</button></div>
      <div class="bar" role="progressbar" aria-label="Answered" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${answered(t)}"><i style="width:${Math.round(answered(t) / n * 100)}%"></i></div>
      <div class="pmain"><span class="chip">${esc(q.topic)}</span>${q.fig ? '<span class="chip real">FAA figure</span>' : '<span class="chip fict">Aviationary chart</span>'}
      ${figHtml(q)}${factsHtml(q.facts)}
      <h2 tabindex="-1" id="ask" class="ask">${esc(q.ask)}</h2>
      ${choicesHtml(q, t.choices[q.id] || [0, 1, 2], sel, checked)}
      ${checked ? `<div class="qresult ${right ? 'is-right' : 'is-wrong'}" tabindex="-1">
        <p class="verdict ${right ? 'ok' : 'no'}">${right ? 'Right.' : 'Not quite.'}</p>
        <p>${esc(right ? whyOf(q, a).replace(/^Right[.!,:]\s*/, '') : whyOf(q, a))}</p>
        ${right ? '' : `<p class="theanswer"><b>The right answer:</b> ${esc(textOf(q, q.answer))}</p>`}
        ${q.ev?.text ? `<div class="ev"><span class="evtag">${q.ev.feature || q.ev.mark ? 'Lit up in 3D and on the chart' : q.fig ? 'On the figure' : 'The idea'}</span><p>${esc(q.ev.text)}</p></div>` : ''}
        ${srcs(q.src)}<p class="acs">ACS ${esc(q.acs)}</p>${stepLink(q)}</div>` : ''}</div>
      <div class="pfoot">${checked ? `<button type="button" class="primary" data-act="next" data-primary>${last ? 'See your results' : 'Next question'}</button>`
        : `<button type="button" class="primary" data-act="check" data-primary ${sel == null ? 'disabled' : ''}>Check</button>`}</div>`;
    ctx.sheetTitle?.(`Test · ${at + 1} of ${n}`, q.topic);
  }
  function pick(i) { const t = T(); if (!t || t.done) return; const q = byId.get(t.order[t.at]); if (t.answers[q.id] != null) return; picked = i; question({ scene: false }); focusQuiet(body.querySelector(`[data-choice="${i}"]`)); }
  function check() {
    const t = T(); if (!t || t.done || picked == null) return;
    const q = byId.get(t.order[t.at]); if (t.answers[q.id] != null) return;
    t.answers[q.id] = picked; store.save();
    mark(picked === q.answer, q);
    ctx.scene(evScene(q));
    live.textContent = picked === q.answer ? 'Right.' : `Not quite. The right answer: ${textOf(q, q.answer)}`;
    question({ scene: false }); focusQuiet(body.querySelector('[data-primary]')); reveal(body.querySelector('.qresult'));
  }
  function next() {
    const t = T(); if (!t) return;
    if (t.answers[t.order[t.at]] == null) return;
    if (t.at < t.order.length - 1) { t.at++; store.save(); question(); focusQuiet(body.querySelector('h2')); return; }
    t.done = true; t.score = score(t); t.ended = new Date().toISOString();
    store.data.testBest = Math.max(store.data.testBest ?? 0, t.score);
    ctx.review?.addTest(t.order.filter((id) => t.answers[id] !== byId.get(id).answer));
    store.save();
    ctx.go('test/results');
  }
  function restart() {
    const b = () => body.querySelector('[data-act="restart"]');
    if (!confirmT) { confirmT = setTimeout(() => { confirmT = 0; if (b()) b().textContent = 'Restart'; }, 4000); if (b()) b().textContent = 'Start over? Click again'; return; }
    clearTimeout(confirmT); confirmT = 0; start();
  }

  // ---------------------------------------------------------------- results
  function results() {
    const t = T(); if (!t || !t.done) { ctx.go('test'); return; }
    const n = t.order.length, s = score(t), best = store.data.testBest ?? s, pass = s / n >= 0.7;
    ctx.scene({ chart: { view: 'all' }, world: { pose: 'overview' }, plotter: null });
    const qs = t.order.map((id) => byId.get(id)), ok = (q) => t.answers[q.id] === q.answer;
    const parts = [...new Set(BANK.map((q) => q.part))].sort((a, b) => a - b);
    const rows = parts.map((p) => { const all = qs.filter((q) => q.part === p), r = all.filter(ok).length; return { p, r, n: all.length }; });
    const missed = qs.filter((q) => !ok(q));
    const bySkill = new Map(); for (const q of missed) { if (!bySkill.has(q.skill)) bySkill.set(q.skill, []); bySkill.get(q.skill).push(q); }
    body.innerHTML = `<div class="phead"><span class="chip">Results</span><span class="count">Best: ${best} of ${n}</span></div>
      <h2 tabindex="-1">${s} of ${n} right</h2>
      <div class="score ${pass ? 'pass' : ''}"><div class="bar big" aria-hidden="true"><i style="width:${Math.round(s / n * 100)}%"></i></div><span>${Math.round(s / n * 100)}%</span></div>
      ${passLine('navigation', s, n)}
      <h3>By part</h3>
      <table class="mini byskill"><thead><tr><th scope="col">Part</th><th scope="col">Right</th></tr></thead><tbody>${rows.map((x) => `<tr class="${x.r === x.n ? 'ok' : ''}"><td><a href="#study/${x.p}">Part ${x.p}: ${esc(partOf(x.p).title || '')}</a></td><td>${x.r} of ${x.n}${x.r === x.n ? ' <span class="mark ok" aria-label="all right">✓</span>' : ''}</td></tr>`).join('')}</tbody></table>
      ${missed.length ? `<h3>What you missed, by skill</h3><ul class="missed">${[...bySkill.entries()].map(([k, list]) => `<li><div><b>${esc(k)}</b>${list.length > 1 ? ` <span class="muted">(${list.length} questions)</span>` : ''}</div>${[...new Map(list.map((q) => [q.part + '/' + q.step, q])).values()].map((q) => stepLink(q)).join('')}</li>`).join('')}</ul>
        <p class="say">These ${missed.length === 1 ? 'question comes' : `${missed.length} questions come`} back in your <a href="#review">Review</a>, with the ideas you missed in Study: answer each right twice, on two different visits, to clear it.</p>` : ''}
      <div class="pfoot"><button type="button" data-act="review" aria-expanded="${reviewOpen}">${reviewOpen ? 'Hide the answers' : 'Review answers'}</button><button type="button" class="primary" data-act="start" data-primary>Take it again</button></div>
      ${reviewOpen ? `<ol class="review">${qs.map((q, i) => { const a = t.answers[q.id], good = a === q.answer;
        return `<li class="${good ? 'ok' : 'no'}"><div class="rq"><span class="rn">${i + 1}</span><p>${esc(q.ask)}</p></div>
          <p class="ra"><span class="mark" aria-label="${good ? 'right' : 'wrong'}">${good ? '✓' : '✗'}</span> You: ${esc(textOf(q, a))}</p>${good ? '' : `<p class="ra"><span class="mark ok" aria-hidden="true">✓</span> Right: ${esc(textOf(q, q.answer))}</p>`}
          <p class="rev">${esc(q.ev?.text || '')}</p>${q.fig ? `<p class="rev"><a href="${esc(q.fig.url)}" target="_blank" rel="noopener">${esc(q.fig.title)}</a></p>` : `<button type="button" class="ghost small" data-show="${esc(q.id)}">Show it in 3D and on the chart</button>`} ${stepLink(q, 'study-link small')}</li>`; }).join('')}</ol>` : ''}`;
    ctx.sheetTitle?.('Test results', `${s} of ${n}`);
    focusQuiet(body.querySelector('h2')); ctx.top();
  }
  function showQ(id) { const q = byId.get(id); if (!q) return; ctx.scene(evScene(q)); ctx.showWorld?.(); }

  body.addEventListener('click', (e) => {
    if (ctx.mode() !== 'test') return;
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.choice != null) return pick(+b.dataset.choice);
    if (b.dataset.show) { showQ(b.dataset.show); for (const x of body.querySelectorAll('[data-show]')) x.classList.toggle('on', x === b); return; }
    ({ start, check, next, restart, review: () => { reviewOpen = !reviewOpen; results(); focusQuiet(body.querySelector('[data-act="review"]')); } })[b.dataset.act]?.();
  });
  function key(e) {
    const t = T(); if (!t || t.done) return false;
    const k = e.key.toLowerCase(), pos = ['1', '2', '3'].indexOf(k) >= 0 ? +k - 1 : ['a', 'b', 'c'].indexOf(k);
    if (pos >= 0) { const b = body.querySelector(`.choices-q button[data-k="${pos}"]:not(:disabled)`); if (b) { pick(+b.dataset.choice); return true; } return false; }
    if (e.key === 'Enter') { const b = body.querySelector('[data-primary]'); if (b && !b.disabled) { b.click(); return true; } }
    return false;
  }
  function state() {
    const t = T(); if (!t) return { started: false, total: BANK.length, best: store.data.testBest };
    const q = byId.get(t.order[Math.min(t.at, t.order.length - 1)]);
    return { started: true, done: !!t.done, at: t.at, total: t.order.length, id: q.id, part: q.part, step: q.step, fig: !!q.fig, answer: q.answer, picked, answered: answered(t), answers: { ...t.answers }, order: [...t.order], choices: t.choices[q.id], score: score(t), best: store.data.testBest };
  }
  // for the page's tests: answer(i) picks choice i (as in the content, not as shown) and checks it
  return { show, start, results, key, state, pick, check, next, restart, answer: (i) => { pick(i); check(); } };
}
