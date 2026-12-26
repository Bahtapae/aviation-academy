// Section 8, Airspace: the Study screens. A home with one card per part, then each part one step at a time in the
// panel: a few looks round the 3D view and the chart, a worked example that lights up step by step, a try with clues,
// and a try on your own. Every step moves both views (ctx.applyScene) and lights what it is about (ctx.light).
// Progress is saved per step; a part is done when its own try is answered.
import { Q as C, esc, factsHtml, choicesHtml, resultHtml, seeded, shuffle, reveal, focusQuiet } from './ui-common.js';

export function createStudy(ctx) {
  const { body, live, store, PARTS } = ctx;
  const prog = (id) => (store.data.study[id] ||= {});
  const partOf = (n) => PARTS.find((p) => String(p.id) === String(n));
  const stepsOf = (P) => [...(P.intro || []).map((look, i) => ({ kind: 'look', i, look })), { kind: 'worked' }, { kind: 'guided' }, { kind: 'own' }, { kind: 'end' }];
  const NAME = { look: 'Look', worked: 'Worked example', guided: 'Try it, with clues', own: 'On your own', end: 'Done' };
  // in memory: the part on screen, its step, how much of the worked example is shown, the choice before Check, clues
  const cur = { part: null, step: 0, shown: 0, picked: null, clues: 0 };

  // ---------------------------------------------------------------- home
  const ticks = (pr) => {
    const t = [['Looks', pr.looks], ['Worked', pr.worked], ['With clues', pr.guided], ['On your own', pr.own]];
    return `<ul class="ticks" aria-label="Progress">${t.map(([k, v]) => `<li class="${v ? 'done' : ''}"><i aria-hidden="true">${v ? '✓' : ''}</i>${k}<span class="sr">${v ? ', done' : ', not yet'}</span></li>`).join('')}</ul>`;
  };
  function home() {
    cur.part = null;
    ctx.applyScene({ piece: 'all', plane: null, show: [] }, { hi: null });
    const n = PARTS.length, done = PARTS.filter((P) => prog(P.id).own).length;
    const best = store.data.testBest, test30 = ctx.BANK.filter((q) => !q.extra).length, began = (pr) => pr.step > 0 || pr.looks || pr.worked, next = PARTS.find((P) => !prog(P.id).own) || PARTS[0];
    // the next part first: its orange button stands above the list. Only that part says more than its name.
    body.innerHTML = `<div class="phead"><span class="chip">Study</span><span class="count">${done} of ${n} parts done</span></div>
      <h2 tabindex="-1">Learn it a part at a time</h2>
      <p class="lede">You see it, you try one with clues, then one on your own.</p>
      <a class="btn primary go1" href="#study/${esc(next.id)}">${done === n ? 'Go over part 1 again' : `${began(prog(next.id)) ? 'Continue' : 'Start'} part ${esc(next.id)}`}</a>
      <ol class="parts">${PARTS.map((P) => { const pr = prog(P.id), started = began(pr), now = P === next && done < n;
        return `<li class="part ${pr.own ? 'done' : ''} ${now ? 'now' : 'brief'}"><div class="pt"><span class="pn">Part ${esc(P.id)}</span><h3>${esc(P.title)}</h3></div>
          ${now ? `<p>${esc(P.goal)}</p>` : ''}${started ? ticks(pr) : ''}
          <a class="btn" href="#study/${esc(P.id)}" data-part="${esc(P.id)}">${pr.own ? 'Go over it again' : started ? 'Continue' : 'Start'}<span class="sr"> part ${esc(P.id)}, ${esc(P.title)}</span></a></li>`; }).join('')}</ol>
      <div class="totest"><div><h3>Ready to check yourself?</h3><p>${best != null ? `Your best in the test: ${best} of ${test30}.` : `The test has ${test30} questions, most of them the kind that the FAA knowledge test likes to ask.`}</p></div><a class="btn" href="#test">Take the test</a></div>`;
    focusQuiet(body.querySelector('h2')); ctx.top();
  }

  // ---------------------------------------------------------------- a part
  function open(n, { step } = {}) {
    const P = partOf(n) || PARTS[0]; if (!P) return home();
    const pr = prog(P.id), last = stepsOf(P).length - 1;
    // a finished part opens at its start again; otherwise where you left it
    cur.part = P; cur.step = Math.max(0, Math.min(last, step ?? (pr.own && pr.step === last ? 0 : pr.step || 0)));
    enter();
  }
  const steps = () => stepsOf(cur.part);
  const order = (which) => { const q = cur.part[which]; return shuffle(q.choices.length, seeded(`${cur.part.id}-${which}`)); };
  function enter() {
    const P = cur.part, s = steps()[cur.step], pr = prog(P.id);
    pr.step = cur.step; if (s.kind !== 'look') pr.looks = true; store.save();
    cur.picked = null; cur.clues = 0; cur.shown = s.kind === 'worked' && pr.worked ? P.worked.steps.length + 1 : 0;
    if (s.kind === 'look') ctx.applyScene(s.look.scene, { hi: s.look.hi || null });
    else if (s.kind === 'worked') ctx.applyScene(P.worked.scene, { hi: cur.shown ? P.worked.steps.at(-1)?.hi || null : null });
    else if (s.kind === 'guided' || s.kind === 'own') { const a = pr[s.kind]; ctx.applyScene(P[s.kind].scene, a ? { ev: P[s.kind].ev || {} } : { hi: null }); }
    live.textContent = '';
    draw(); focusQuiet(body.querySelector('h2')); ctx.top();
  }
  function draw() {
    const P = cur.part, all = steps(), s = all[cur.step], pr = prog(P.id);
    const dots = `<ol class="dots" aria-label="Steps">${all.map((x, i) => { const done = x.kind === 'look' ? pr.looks || i < cur.step : x.kind === 'end' ? !!pr.own : !!pr[x.kind];
      return `<li><button type="button" data-go="${i}" class="${i === cur.step ? 'now' : ''} ${done ? 'done' : ''}" aria-current="${i === cur.step ? 'step' : 'false'}" title="${esc(x.kind === 'look' ? `Look ${x.i + 1}` : NAME[x.kind])}"><span class="sr">${esc(x.kind === 'look' ? `Look ${x.i + 1}` : NAME[x.kind])}</span></button></li>`; }).join('')}</ol>`;
    const head = `<div class="phead"><a class="crumb" href="#study">‹ All parts</a><span class="count">Part ${esc(P.id)} of ${PARTS.length} · Step ${cur.step + 1} of ${all.length}</span></div>${dots}`;
    let main = '', foot = '';
    const back = `<button type="button" data-act="back" ${cur.step === 0 ? 'disabled' : ''}>Back</button>`;
    if (s.kind === 'look') {
      const nLooks = P.intro.length, G = s.i === 0 && P.guess, g = G ? pr.guess : null;
      // every part begins with a guess: something to do first, then the text. A guess is not scored
      if (G && !pr.looks && g == null) {
        main = `<span class="chip">Your guess first</span>${C.ask(G.q, { id: 'ask' })}${C.todo('What do you think? Pick one answer. It does not count.')}${C.answers(G.c.map((t, k) => ({ t, k })), { at: 'data-guess', label: 'ask' })}`;
        foot = `${back}<button type="button" data-act="tell">Just tell me</button>`;
      } else if (G && g != null && g >= 0) {
        main = `<span class="chip">Your guess first</span>${C.ask(G.q, { id: 'ask' })}${C.answers(G.c.map((t, k) => ({ t, k, right: k === G.a })), { at: 'data-guess', picked: g, done: true, label: 'ask' })}${C.result({ ok: g === G.a, mine: g === G.a ? '' : esc(G.c[g]), truth: g === G.a ? '' : esc(G.c[G.a]), why: esc(s.look.say) })}`;
        foot = `${back}<button type="button" class="primary" data-act="next" data-primary>Next</button>`;
      } else {
      main = `<span class="chip">Look ${s.i + 1} of ${nLooks}</span><h2 tabindex="-1">${esc(P.title)}</h2>${s.i === 0 ? `<p class="goal">${esc(P.goal)}</p>` : ''}<p class="say">${esc(s.look.say)}</p>`;
      foot = `${back}<button type="button" class="primary" data-act="next" data-primary>Next</button>`; }
    } else if (s.kind === 'worked') {
      const W = P.worked, n = W.steps.length, shown = Math.min(cur.shown, n), withAnswer = cur.shown > n;
      main = `<span class="chip">Worked example</span>${factsHtml(W.facts, W.scene?.time)}${C.ask(W.ask, { id: '' })}
        <ol class="wsteps">${W.steps.slice(0, shown).map((x, i) => `<li class="${i === shown - 1 && !withAnswer ? 'now' : ''}"><span class="wn">Step ${i + 1}</span><p>${esc(x.say)}</p></li>`).join('')}</ol>
        ${withAnswer ? `<div class="answerbox"><span class="evtag">The answer</span><p>${esc(W.answer)}</p></div>` : ''}`;
      foot = `${back}${withAnswer ? '<button type="button" class="primary" data-act="next" data-primary>Next</button>'
        : `<button type="button" class="primary" data-act="more" data-primary>${shown < n ? (shown ? 'Show the next step' : 'Show the first step') : 'Show the answer'}</button>`}`;
    } else if (s.kind === 'guided' || s.kind === 'own') {
      const Q = P[s.kind], a = pr[s.kind], checked = !!a, picked = checked ? a.pick : cur.picked;
      const clues = s.kind === 'guided' ? Q.clues || [] : [];
      main = `${factsHtml(Q.facts, Q.scene?.time)}${C.ask(Q.ask, { id: 'ask' })}${C.todo(C.TODO.one)}
        ${choicesHtml(Q, order(s.kind), picked, checked)}
        ${clues.length && !checked ? `<div class="qc-clue">${clues.slice(0, cur.clues).map((c, i) => `<p><b>Clue ${i + 1}:</b> ${esc(c)}</p>`).join('')}
          ${cur.clues < clues.length ? `<button type="button" class="qc-link" data-act="clue">Give me a clue (${cur.clues + 1} of ${clues.length})</button>` : ''}</div>` : ''}
        ${checked ? resultHtml(Q, a.pick, { src: Q.src, srcUrl: Q.srcUrl, order: order(s.kind) }) : ''}
        ${checked ? '' : `<div class="qc-more"><button type="button" class="qc-link" data-act="back">Back one step</button></div>`}`;
      foot = checked ? `${back}<button type="button" data-act="again">Try again</button>${C.button('Continue', 'data-act="next" data-primary')}` : '';
    } else {
      const next = PARTS[PARTS.indexOf(P) + 1];
      const left = [['the worked example', pr.worked], ['the try with clues', pr.guided], ['the try on your own', pr.own]].filter(([, v]) => !v).map(([k]) => k);
      main = `<span class="chip">${pr.own ? 'Part done' : 'Almost done'}</span><h2 tabindex="-1">${pr.own ? `You finished part ${esc(P.id)}` : `Part ${esc(P.id)}: a little left`}</h2>
        <p class="say">${left.length ? `Still to do: ${esc(left.join(', '))}. Use the dots above to go back to any step.` : `You worked through ${esc(P.title.toLowerCase())}. ${next ? `Next: ${esc(next.title.toLowerCase())}.` : 'That was the last part.'}`}</p>
        ${ticks(pr)}`;
      foot = `${back}<a class="btn" href="#test">Take the test</a>${next ? `<a class="btn primary" href="#study/${esc(next.id)}" data-primary>Next part</a>` : '<a class="btn primary" href="#study" data-primary>All parts</a>'}`;
    }
    body.innerHTML = `<div class="qc has-pic" ${/guided|own/.test(s.kind) && pr[s.kind] || s.kind === 'look' && pr.guess != null ? 'data-done' : ''}>${head}${main}${C.foot(foot)}</div>`;
  }

  // ---------------------------------------------------------------- actions
  function go(i) { const n = steps().length; if (i < 0 || i >= n) return; cur.step = i; enter(); }
  function more() {
    const W = cur.part.worked, n = W.steps.length; cur.shown = Math.min(n + 1, cur.shown + 1);
    if (cur.shown <= n) ctx.light(W.steps[cur.shown - 1].hi || null);
    if (cur.shown > n) { prog(cur.part.id).worked = true; store.save(); live.textContent = 'The answer: ' + W.answer; }
    else live.textContent = `Step ${cur.shown}: ${W.steps[cur.shown - 1].say}`;
    draw(); focusQuiet(body.querySelector('[data-primary]'));
    reveal(body.querySelector('.wsteps li:last-child, .answerbox'));
  }
  // one click answers
  function pick(i) {
    const s = steps()[cur.step]; if (!/guided|own/.test(s.kind) || prog(cur.part.id)[s.kind]) return;
    cur.picked = i; const Q = cur.part[s.kind], right = cur.picked === Q.answer;
    prog(cur.part.id)[s.kind] = { pick: cur.picked, right }; store.save();
    ctx.evidence(Q.ev || {});
    live.textContent = right ? 'Right. ' + (Array.isArray(Q.choices[Q.answer]) ? Q.choices[Q.answer][1] : '') : 'Not quite. The right answer: ' + (Array.isArray(Q.choices[Q.answer]) ? Q.choices[Q.answer][0] : '');
    draw(); focusQuiet(body.querySelector('[data-primary]')); reveal(body.querySelector('.qc-res'));
  }
  function guess(i) {
    const G = cur.part.guess, pr = prog(cur.part.id); if (!G || pr.guess != null) return; pr.guess = i; store.save();
    live.textContent = i < 0 ? '' : (i === G.a ? 'Right. ' : `Not quite. The right answer: ${G.c[G.a]}. `) + cur.part.intro[0].say;
    draw(); focusQuiet(body.querySelector('[data-primary]')); reveal(body.querySelector('.qc-res'));
  }
  function again() { const s = steps()[cur.step]; delete prog(cur.part.id)[s.kind]; store.save(); cur.picked = null; cur.clues = 0; ctx.evidence(null); live.textContent = ''; draw(); focusQuiet(body.querySelector('h2')); }
  function clue() { const Q = cur.part.guided; if (cur.clues < (Q.clues || []).length) { cur.clues++; live.textContent = `Clue ${cur.clues}: ${Q.clues[cur.clues - 1]}`; draw(); focusQuiet(body.querySelector('[data-act="clue"]') || body.querySelector('[data-primary]')); } }
  body.addEventListener('click', (e) => {
    if (ctx.mode() !== 'study' || !cur.part) return;
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.choice != null) return pick(+b.dataset.choice);
    if (b.dataset.guess != null) return guess(+b.dataset.guess);
    if (b.dataset.go != null) return go(+b.dataset.go);
    ({ next: () => go(cur.step + 1), back: () => go(cur.step - 1), tell: () => guess(-1), more, again, clue })[b.dataset.act]?.();
  });
  // Enter does the main button (A B C or 1 2 3 pick an answer: qcard.js keys)
  function key(e) {
    if (!cur.part) return false;
    if (e.key === 'Enter') { const b = body.querySelector('[data-primary]'); if (b && !b.disabled) { b.click(); return true; } }
    return false;
  }
  const state = () => { if (!cur.part) return { home: true }; const s = steps()[cur.step]; return { part: cur.part.id, step: cur.step, steps: steps().length, kind: s.kind, shown: cur.shown, picked: cur.picked, clues: cur.clues, saved: { ...prog(cur.part.id) } }; };
  return { home, open, key, state, next: () => go(cur.step + 1), back: () => go(cur.step - 1), go, more, pick, guess, clue, again, get part() { return cur.part; } };
}
