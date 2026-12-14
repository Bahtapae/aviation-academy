// Section 9, Charts and navigation: the Study screens. A home with one card per part, then a part one step at a time
// in the card. Every step moves both views (ctx.scene); the step kinds (part1.js):
//   predict    commit to a guess, then the 3D view flies out to show it
//   look       one idea, with its FAA source; a look can carry a task (find 3 symbols)
//   worked     one sentence per step, each step moving the chart, the 3D view or the plotter
//   measure    the plotter: write a true course and a distance; mistakes are named (plotter.js judge). "guided" has
//              two clues; "own" draws a fresh leg, and "Another one" draws the next
//   rank       put four checkpoints in order, then see each from 6,500 ft
//   real       one question on a figure of the FAA testing supplement (linked, not copied)
//   checkride  say it in your own words, then compare with a model answer
//   end        what is done, the minutes, what comes next
// Progress is saved per part (store.data.study[id]): the step, what is done, the answers, the own leg, the minutes.
import { esc, choicesHtml, seeded, shuffle, reveal, focusQuiet, phone } from '../airspace/ui-common.js';
import { judge, d3 } from './plotter.js';
import { legPool, leg as mkLeg, LEGS, alongLeg, meridianLean } from './navgeo.js';
import { PART1, T, NM, SM } from './part1.js';

// the six parts of the brief; 2 to 6 come in later stages
export const PARTS = [
  PART1,
  { id: '2', title: 'From course to compass', soon: 'Stage 2', goal: 'Turn a true course into a compass heading: wind, variation and deviation, the heading ladder and the magnetic compass.' },
  { id: '3', title: 'Time, speed, distance and fuel', soon: 'Stage 2', goal: 'Groundspeed, time en route and fuel with the E6B, worked on paper first, and the nav log.' },
  { id: '4', title: 'Fly the leg', soon: 'Stage 3', goal: 'Pilotage and dead reckoning: fly the leg in 3D, check off the checkpoints and answer “Where am I?”.' },
  { id: '5', title: 'VOR, GPS and getting help', soon: 'Stage 3', goal: 'Tune and identify the VOR, read a radial, use GPS as a cross-check and know who to call.' },
  { id: '6', title: 'Divert and lost', soon: 'Stage 3', goal: 'Divert around a TFR or weather, and the steps to take when you are not sure where you are.' },
];
const NAME = { predict: 'Predict first', look: 'Look', worked: 'Worked example', measure: 'Measure', rank: 'Checkpoints', real: 'Real chart', checkride: 'Checkride corner', end: 'Done' };
const KINDS_DONE = [['looks', 'Looks'], ['worked', 'Worked'], ['guided', 'With clues'], ['own', 'On your own'], ['rank', 'Checkpoints'], ['real', 'Real chart'], ['oral', 'Checkride']];
const IDLE = 120;                                              // seconds without a touch, a key or a scroll: the clock stops

export function createStudy(ctx) {
  const { body, live, store } = ctx;
  const prog = (id) => (store.data.study[id] ||= {});
  const partOf = (n) => PARTS.find((p) => String(p.id) === String(n) && !p.soon);
  const cur = { part: null, step: 0, shown: 0, clues: 0, picks: new Set(), found: [], tries: 0, notes: null, input: { tc: '', nm: '' }, showMe: false };
  let POOL = null; const pool = () => (POOL ||= legPool());

  // ---------------------------------------------------------------- minutes: time spent on a part, while someone is there
  let lastAct = Date.now(), dirty = false;
  for (const ev of ['pointerdown', 'keydown', 'wheel', 'touchstart']) addEventListener(ev, () => { lastAct = Date.now(); }, { passive: true, capture: true });
  setInterval(() => {
    if (!cur.part || ctx.mode() !== 'study' || document.visibilityState !== 'visible' || Date.now() - lastAct > IDLE * 1000) return;
    const pr = prog(cur.part.id); pr.secs = (pr.secs || 0) + 5; dirty = true;
    const m = body.querySelector('[data-mins]'); if (m) m.textContent = minsLeft();
  }, 5000);
  setInterval(() => { if (dirty) { dirty = false; store.save(); } }, 30000);
  addEventListener('pagehide', () => { if (dirty) store.save(); });
  const minsSpent = (pr) => Math.round((pr.secs || 0) / 60);
  function minsLeft() {
    const P = cur.part, all = P.steps, left = all.slice(cur.step).filter((s) => s.kind !== 'end').length, n = all.filter((s) => s.kind !== 'end').length;
    const m = Math.max(1, Math.round(P.minutes * left / n)); return left ? `About ${m} min left` : 'Done';
  }

  // ---------------------------------------------------------------- home
  const doneOf = (P, pr) => ({ looks: !!pr.looks, worked: !!pr.worked, guided: !!pr.guided?.right, own: !!pr.own?.right, rank: !!pr.rank?.checked, real: pr.real?.pick != null, oral: !!pr.oral?.shown });
  const isDone = (P, pr) => Object.values(doneOf(P, pr)).every(Boolean);
  const ticks = (P, pr) => { const d = doneOf(P, pr);
    return `<ul class="ticks" aria-label="Progress">${KINDS_DONE.map(([k, label]) => `<li class="${d[k] ? 'done' : ''}"><i aria-hidden="true">${d[k] ? '✓' : ''}</i>${label}<span class="sr">${d[k] ? ', done' : ', not yet'}</span></li>`).join('')}</ul>`; };
  function home() {
    cur.part = null;
    ctx.scene({ chart: { view: 'all', route: [LEGS.practice.a, LEGS.practice.b] }, world: { pose: 'overview' }, plotter: null });
    const live1 = PARTS.filter((p) => !p.soon), done = live1.filter((P) => isDone(P, prog(P.id))).length;
    body.innerHTML = `<div class="phead"><span class="chip">Study</span><span class="count">${done} of ${PARTS.length} parts done</span></div>
      <h2 tabindex="-1">One trip, a part at a time</h2>
      <p class="lede">Every part works on the same trip: Aviationary Field to Cedar Flats through Ridge Pass, with the chart and the land side by side.</p>
      <ol class="parts">${PARTS.map((P) => {
        if (P.soon) return `<li class="part soon"><div class="pt"><span class="pn">Part ${esc(P.id)}</span><h3>${esc(P.title)}</h3></div><p>${esc(P.goal)}</p><p class="muted">Being built: comes with ${esc(P.soon)}.</p></li>`;
        const pr = prog(P.id), started = (pr.step || 0) > 0, fin = isDone(P, pr), at = P.steps[pr.step || 0];
        return `<li class="part ${fin ? 'done' : ''}"><div class="pt"><span class="pn">Part ${esc(P.id)} · ${P.minutes} min</span><h3>${esc(P.title)}</h3></div>
          <p>${esc(P.goal)}</p>${ticks(P, pr)}
          ${started && !fin ? `<p class="muted">You stopped at step ${(pr.step || 0) + 1}: ${esc(at.name)}. ${minsSpent(pr) ? `${minsSpent(pr)} min so far.` : ''}</p>` : ''}
          <a class="btn ${fin ? '' : 'primary'}" href="#study/${esc(P.id)}" data-part="${esc(P.id)}">${fin ? 'Go over it again' : started ? 'Continue' : 'Start'}<span class="sr"> part ${esc(P.id)}, ${esc(P.title)}</span></a></li>`; }).join('')}</ol>
      <div class="totest"><div><h3>Look around first?</h3><p>In Explore, pick any symbol on the chart or anything in 3D: the other view finds it.</p></div><a class="btn" href="#explore">Explore</a></div>`;
    focusQuiet(body.querySelector('h2')); ctx.top();
  }

  // ---------------------------------------------------------------- a part
  function open(n, { step } = {}) {
    const P = partOf(n); if (!P) { home(); return; }
    const pr = prog(P.id), last = P.steps.length - 1;
    cur.part = P; cur.step = Math.max(0, Math.min(last, step ?? (isDone(P, pr) && pr.step === last ? 0 : pr.step || 0)));
    enter();
  }
  const S_ = () => cur.part.steps[cur.step];
  const looksIdx = () => cur.part.steps.map((s, i) => (s.kind === 'look' ? i : -1)).filter((i) => i >= 0);
  function ownLeg(pr) {
    const P = pool(); if (!pr.ownLeg || !P[pr.ownLeg.leg]) { pr.ownLeg = { leg: Math.floor(Math.random() * P.length), n: pr.ownLeg?.n || 0 }; store.save(); }
    const L = P[pr.ownLeg.leg]; return { ...L, name: `${L.from.name} to ${L.to.name}` };
  }
  const legOf = (s, pr) => (s.leg === 'gen' ? ownLeg(pr) : { ...LEGS[s.leg], from: { name: 'Aviationary Field (KXYZ)' }, to: { name: 'Cedar Flats (KXYW)' } });
  function enter({ animate = true } = {}) {
    const P = cur.part, s = S_(), pr = prog(P.id);
    pr.step = cur.step; if (s.kind === 'look' && cur.step === looksIdx().at(-1)) pr.looks = true; store.save();
    cur.shown = s.kind === 'worked' && pr.worked ? s.steps.length + 1 : 0; cur.clues = 0; cur.tries = 0; cur.notes = null; cur.showMe = false;
    cur.picks = new Set(s.kind === 'predict' && pr.predict ? pr.predict.picks : []);
    cur.found = s.task ? [...(pr.found || [])] : [];
    cur.input = { tc: '', nm: '' };
    if (s.kind === 'measure') { const a = pr[s.mode]; if (a && a.right && (s.mode !== 'own' || a.leg === pr.ownLeg?.leg)) cur.input = { tc: String(a.tc), nm: String(a.nm) }; }
    live.textContent = '';
    applyStep({ animate });
    draw(); focusQuiet(body.querySelector('h2')); ctx.top();
  }
  // the scene of a step, with what the step has already shown (a worked example done, a predict revealed)
  function applyStep({ animate = true } = {}) {
    const s = S_(), pr = prog(cur.part.id);
    if (s.kind === 'predict' && pr.predict?.shown) { ctx.scene(merge(s.scene, s.reveal), { animate }); return; }
    if (s.kind === 'measure') {
      const L = legOf(s, pr), sc = { ...s.scene, chart: { view: viewOf([L.a, L.b], 5), ...s.scene.chart, route: [L.a, L.b], mark: s.leg === 'gen' ? [{ x: L.a[0], y: L.a[1], text: 'From' }, { x: L.b[0], y: L.b[1], text: 'To' }] : null } };
      ctx.scene({ ...sc, plotter: null }, { animate });
      return;
    }
    if (s.kind === 'worked') {
      ctx.scene({ ...s.scene, plotter: null }, { animate });
      for (let i = 0; i < Math.min(cur.shown, s.steps.length); i++) act(s.steps[i].act, { animate: false });
      return;
    }
    ctx.scene({ ...s.scene, plotter: null }, { animate });
  }
  const merge = (a, b) => ({ chart: { ...a.chart, ...b.chart }, world: { ...b.world }, plotter: null });
  const viewOf = (pts, m) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return [x0 - m, y0 - m, x1 + m, y1 + m]; };

  // ---------------------------------------------------------------- the worked example's moves
  const D2R = Math.PI / 180;
  // the plotter laid on a leg: hole on the meridian crossing nearest the middle, edge along the line (+x toward b);
  // 'zero': slid so the NM scale's 0 sits on a
  function plotterOn(L, at = 'cross') {
    const g = L.grid, u = [Math.sin(g * D2R), Math.cos(g * D2R)];
    if (at === 'zero') { const h = ctx.plotter.LEN / 2; return { hole: [L.a[0] + u[0] * h, L.a[1] + u[1] * h], brg: g }; }
    const c = (L.cross || []).filter((q) => q.t > 0 && q.t < 1).sort((p, q) => Math.abs(p.t - 0.5) - Math.abs(q.t - 0.5))[0];
    // north must cross the curved scale: the edge points toward b when b is east of north, else toward a
    const east = (L.tc > 0 && L.tc < 180);
    return { hole: c ? c.at.slice() : L.mid.slice(), brg: east ? g : (g + 180) % 360 };
  }
  function act(a, { animate = true } = {}) {
    if (!a) return;
    const W = LEGS.worked;
    if (a.route) ctx.route(a.route);
    if (a.mark) ctx.chart.setMark([a.mark]);
    if (a.plotter) { const L = a.plotter.leg === 'worked' ? W : LEGS.practice, to = plotterOn(L, a.plotter.at);
      if (!ctx.plotter.state.open) ctx.plotter.open(animate ? { hole: [to.hole[0] - 4, to.hole[1] - 3], brg: to.brg - 25 } : to);
      if (animate) ctx.plotter.animateTo(to); else ctx.plotter.set(to);
      if (a.plotter.at === 'zero') { const L2 = a.plotter.leg === 'worked' ? W : LEGS.practice; ctx.chart.setMark([{ x: L2.b[0], y: L2.b[1], text: `${L2.nm.toFixed(1)} NM from 0`, tone: 'good' }]); } }
    if (a.reading) {                       // read where the plotter will be, not where it is while it still moves
      const to = plotterOn(W, 'cross'), lean = meridianLean(to.hole[0], to.hole[1]), north = lean * D2R, r = ctx.plotter.R + 1.2, outer = (to.brg - lean + 360) % 360;
      ctx.chart.setMark([{ x: to.hole[0] + Math.sin(north) * r, y: to.hole[1] + Math.cos(north) * r, text: `outer ${d3(outer)} · inner ${d3(outer + 180)}`, tone: 'good' }]); }
  }

  // ---------------------------------------------------------------- drawing a step
  function draw() {
    const P = cur.part, all = P.steps, s = S_(), pr = prog(P.id);
    const dots = `<ol class="dots" aria-label="Steps">${all.map((x, i) => {
      const done = i < cur.step || stepDone(x, pr);
      const t = x.kind === 'look' ? x.name : x.name || NAME[x.kind];
      return `<li><button type="button" data-go="${i}" class="${i === cur.step ? 'now' : ''} ${done ? 'done' : ''}" aria-current="${i === cur.step ? 'step' : 'false'}" title="${esc(t)}"><span class="sr">${esc(t)}</span></button></li>`; }).join('')}</ol>`;
    const head = `<div class="phead"><a class="crumb" href="#study">‹ All parts</a><span class="count">Part ${esc(P.id)} · Step ${cur.step + 1} of ${all.length} · <span data-mins class="mins">${minsLeft()}</span></span></div>${dots}`;
    const back = `<button type="button" data-act="back" ${cur.step === 0 ? 'disabled' : ''}>Back</button>`;
    const next = (label = 'Next', primary = true) => `<button type="button" class="${primary ? 'primary' : ''}" data-act="next" ${primary ? 'data-primary' : ''}>${label}</button>`;
    let main = '', foot = '';
    const srcs = (list) => (list && list.length ? `<p class="src">Source: ${list.map((q) => `<a href="${esc(q.url)}" target="_blank" rel="noopener">${esc(q.label)}</a>`).join(' · ')}</p>` : '');
    if (s.kind === 'predict') {
      const shown = !!pr.predict?.shown;
      main = `<span class="chip">Predict first</span><h2 tabindex="-1">${esc(P.title)}</h2>${cur.step === 0 ? `<p class="goal">${esc(P.goal)}</p>` : ''}
        <p class="say">${esc(s.ask)}</p><p class="muted">Tick each one you think you could see. Then the 3D view flies 20 NM out to check.</p>
        <div class="pick4" role="group" aria-label="Your guess">${s.items.map((it) => { const on = cur.picks.has(it.id), cls = !shown ? '' : on === it.see ? 'ok' : 'no';
          return `<label class="${cls}"><input type="checkbox" data-pick="${esc(it.id)}" ${on ? 'checked' : ''} ${shown ? 'disabled' : ''}><span>${esc(it.label)}${shown ? `<span class="why"><b>${it.see ? 'You could see it.' : 'Hard to see, or not on the chart.'}</b> ${esc(it.why)}</span>` : ''}</span></label>`; }).join('')}</div>
        ${shown ? `<p class="say">From 20 NM at 6,500 ft, the lake and the highway stand out. The tower is a thin line, even drawn wider than true.</p>${srcs(s.src)}` : ''}`;
      foot = `${back}${shown ? `<button type="button" data-act="replay">Fly out again</button>${next()}` : '<button type="button" class="primary" data-act="reveal" data-primary>Lock it in and fly out</button>'}`;
    } else if (s.kind === 'look') {
      const L = looksIdx(), k = L.indexOf(cur.step);
      main = `<span class="chip">Look ${k + 1} of ${L.length}</span><h2 tabindex="-1">${esc(s.title)}</h2><p class="say">${s.say}</p>${s.more ? `<p class="say muted">${s.more}</p>` : ''}
        ${s.task ? `<div class="found" aria-live="polite">${Array.from({ length: s.task.need }, (_, i) => cur.found[i] ? `<span class="on">✓ ${esc(ctx.nameOf(cur.found[i]))}</span>` : `<span>Symbol ${i + 1}</span>`).join('')}</div>
          ${cur.found.length >= s.task.need ? '<p class="say">Good: each symbol is a real thing you can look for from the air.</p>' : `<p class="muted">Pick on the chart or in 3D. ${phone() ? 'Swap the views to pick in the other one.' : ''}</p>`}` : ''}
        ${srcs(s.src)}`;
      foot = `${back}${next(s.task && cur.found.length < s.task.need ? 'Skip for now' : 'Next', !(s.task && cur.found.length < s.task.need))}`;
    } else if (s.kind === 'worked') {
      const n = s.steps.length, shown = Math.min(cur.shown, n), withAnswer = cur.shown > n;
      main = `<span class="chip">Worked example</span><h2 tabindex="-1">${esc(s.ask)}</h2>${s.facts ? `<dl class="facts">${s.facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : ''}
        <ol class="wsteps">${s.steps.slice(0, shown).map((x, i) => `<li class="${i === shown - 1 && !withAnswer ? 'now' : ''}"><span class="wn">Step ${i + 1}</span><p>${x.say}</p></li>`).join('')}</ol>
        ${withAnswer ? `<div class="answerbox"><span class="evtag">The answer</span><p>${s.answer}</p></div>${srcs(s.src)}` : ''}`;
      foot = `${back}${withAnswer ? next() : `<button type="button" class="primary" data-act="more" data-primary>${shown < n ? (shown ? 'Show the next step' : 'Show the first step') : 'Show the answer'}</button>`}`;
    } else if (s.kind === 'measure') {
      const L = legOf(s, pr), a = pr[s.mode], right = !!(a && a.right && (s.mode !== 'own' || a.leg === pr.ownLeg?.leg)), clues = s.mode === 'guided' ? s.clues : [];
      const notes = cur.notes;
      main = `<span class="chip">${s.mode === 'guided' ? 'Try it, with clues' : 'On your own'}</span><h2 tabindex="-1">${esc(s.ask)}</h2>
        <dl class="facts"><dt>From</dt><dd>${esc(L.from.name)}</dd><dt>To</dt><dd>${esc(L.to.name)}</dd></dl>
        <p><button type="button" data-act="plotter">${ctx.plotter.state.open ? 'Close the plotter' : 'Open the plotter'}</button> <span class="muted">${phone() ? 'Drag it, or use the arrows under the chart.' : 'Drag it; drag a pink handle to turn it. Arrow keys move it, Shift + arrows turn it 1°.'}</span></p>
        <div class="measure"><label for="m-tc">True course</label><input id="m-tc" inputmode="numeric" autocomplete="off" maxlength="5" value="${esc(cur.input.tc)}" class="${right ? 'ok' : notes ? (notes.tcRight ? 'ok' : notes.tcRight === false ? 'no' : '') : ''}" ${right ? 'readonly' : ''}><span class="u">°T</span>
          <label for="m-nm">Distance</label><input id="m-nm" inputmode="decimal" autocomplete="off" maxlength="5" value="${esc(cur.input.nm)}" class="${right ? 'ok' : notes ? (notes.nmRight ? 'ok' : notes.nmRight === false ? 'no' : '') : ''}" ${right ? 'readonly' : ''}><span class="u">NM</span></div>
        ${right ? `<div class="qresult is-right" tabindex="-1"><p class="verdict ok">Right.</p><p>True course ${T(L.tc)}, distance ${NM(L.nm, 1)} (${SM(L.sm, 1)}). You read it ${a.tries > 1 ? `on try ${a.tries}` : 'on the first try'}.</p>
            ${s.mode === 'guided' ? `<p>The other number on the scale, ${d3(L.recip)}, is the reciprocal: the course the other way, Cedar Flats back to Aviationary.</p>` : ''}</div>`
          : notes ? `<div class="qresult is-wrong" tabindex="-1"><p class="verdict no">${notes.tcRight && notes.nmRight === false ? 'The course is right; the distance is not.' : notes.nmRight && notes.tcRight === false ? 'The distance is right; the course is not.' : 'Not quite.'}</p>
            ${notes.notes.length ? `<ul class="notes">${notes.notes.map((q) => `<li data-kind="${q.kind}">${esc(q.say)}</li>`).join('')}</ul>` : `<ul class="notes"><li class="tip">${notes.tcRight === null || notes.nmRight === null ? 'Write both numbers: the true course in degrees and the distance in nautical miles.' : 'Check where the hole sits and which row you read. Open the plotter to see what it shows.'}</li></ul>`}</div>` : ''}
        ${cur.showMe && !right ? `<div class="answerbox"><span class="evtag">Shown on the chart</span><p>The plotter is on the meridian nearest the middle, edge along the line. True course ${T(L.tc)}, distance ${NM(L.nm, 1)}. Write them in to finish.</p></div>` : ''}
        ${clues.length && !right ? `<div class="clues">${clues.slice(0, cur.clues).map((c, i) => `<p class="clue"><b>Clue ${i + 1}</b> ${esc(c)}</p>`).join('')}
          ${cur.clues < clues.length ? `<button type="button" class="ghost" data-act="clue">Show a clue <span class="muted">(${cur.clues + 1} of ${clues.length})</span></button>` : ''}</div>` : ''}
        ${srcs(s.src)}`;
      foot = `${back}${right ? `${s.mode === 'own' ? '<button type="button" data-act="another">Another one</button>' : ''}${next()}`
        : `${cur.tries >= (s.mode === 'guided' ? 2 : 1) && !cur.showMe ? '<button type="button" data-act="showme">Show me</button>' : ''}${s.mode === 'own' ? '<button type="button" data-act="another">Another one</button>' : ''}<button type="button" class="primary" data-act="check" data-primary>Check</button>`}`;
    } else if (s.kind === 'rank') {
      const r = pr.rank || {}, order = cur.order || (cur.order = r.order || firstOrder(s)), checked = !!r.checked && sameOrder(r.order, order);
      const fit = rankFit(s, order);
      main = `<span class="chip">Checkpoints</span><h2 tabindex="-1">${esc(s.ask)}</h2><p class="muted">Use the arrows to move one up or down. “See it” shows it from 6,500 ft on the course, a few miles before you reach it.</p>
        <ol class="rank">${order.map((id, i) => { const it = s.items.find((q) => q.id === id), ok = fit[i];
          return `<li class="${checked ? (ok ? 'ok' : 'no') : ''}" data-id="${esc(id)}"><span>${esc(it.label)}${checked ? `<span class="why">${it.why}</span>` : ''}</span>
            <span class="ctl"><button type="button" class="see" data-see="${esc(id)}">See it<span class="sr"> from 6,500 ft: ${esc(it.label)}</span></button>
            <button type="button" data-up="${i}" aria-label="Move ${esc(it.label)} up" ${i === 0 ? 'disabled' : ''}>▲</button><button type="button" data-down="${i}" aria-label="Move ${esc(it.label)} down" ${i === order.length - 1 ? 'disabled' : ''}>▼</button></span></li>`; }).join('')}</ol>
        ${checked ? `<div class="qresult ${fit.every(Boolean) ? 'is-right' : 'is-wrong'}" tabindex="-1"><p class="verdict ${fit.every(Boolean) ? 'ok' : 'no'}">${fit.every(Boolean) ? 'Good order.' : 'Close: look at the ones in red.'}</p><p>${esc(s.after)}</p></div>${srcs(s.src)}` : ''}`;
      foot = `${back}${checked ? `<button type="button" data-act="unrank">Try a new order</button>${next()}` : '<button type="button" class="primary" data-act="rankcheck" data-primary>Check my order</button>'}`;
    } else if (s.kind === 'real') {
      const r = pr.real, checked = r && r.pick != null, ord = shuffle(s.choices.length, seeded(`nav-${P.id}-real`)), picked = checked ? r.pick : cur.picked ?? null;
      main = `<span class="chip">Real chart</span><h2 tabindex="-1">${esc(s.ask)}</h2>
        <div class="figure"><b>${esc(s.figure.label)}</b><br><a href="${esc(s.figure.url)}" target="_blank" rel="noopener">Open the FAA figure</a> <span class="muted">${esc(s.figure.note)}</span></div>
        ${choicesHtml({ choices: s.choices, answer: s.answer }, ord, picked, checked)}
        ${checked ? `<div class="qresult ${r.pick === s.answer ? 'is-right' : 'is-wrong'}" tabindex="-1"><p class="verdict ${r.pick === s.answer ? 'ok' : 'no'}">${r.pick === s.answer ? 'Right.' : 'Not quite.'}</p><p>${esc(s.choices[r.pick][1].replace(/^Right\.\s*/, ''))}</p>
          ${r.pick === s.answer ? '' : `<p class="theanswer"><b>The right answer:</b> ${esc(s.choices[s.answer][0])}</p>`}<div class="ev"><span class="evtag">The same on this chart</span><p>The tower south of your course is printed the same way: top in feet MSL, height above the ground in parentheses. It is lit up on the chart and in 3D.</p></div>${srcs(s.src)}</div>` : ''}
        <p class="acs">ACS ${esc(s.acs)}</p>`;
      foot = `${back}${checked ? `<button type="button" data-act="unreal">Try again</button>${next()}` : `<button type="button" class="primary" data-act="realcheck" data-primary ${picked == null ? 'disabled' : ''}>Check</button>`}`;
    } else if (s.kind === 'checkride') {
      const o = pr.oral || {};
      main = `<span class="chip">Checkride corner</span><h2 tabindex="-1">${esc(s.ask)}</h2>
        <div class="oral"><label for="oral">Say it out loud, or write it here first:</label><textarea id="oral" placeholder="I drew the course line…">${esc(o.text || '')}</textarea></div>
        ${o.shown ? `<div class="model"><span class="evtag">A model answer</span><p class="muted">Tick each point you covered.</p><ul class="pick4">${s.model.map((m, i) => `<li><label><input type="checkbox" data-said="${i}" ${(o.said || []).includes(i) ? 'checked' : ''}><span>${m}</span></label></li>`).join('')}</ul></div>
          <p class="acs">ACS ${esc(s.acs)}</p>${srcs(s.src)}` : ''}`;
      foot = `${back}${o.shown ? next() : '<button type="button" class="primary" data-act="model" data-primary>Show a model answer</button>'}`;
    } else {
      const d = doneOf(P, pr), left = KINDS_DONE.filter(([k]) => !d[k]).map(([, l]) => l.toLowerCase()), nextP = PARTS[PARTS.indexOf(P) + 1];
      main = `<span class="chip">${left.length ? 'Almost done' : 'Part done'}</span><h2 tabindex="-1">${left.length ? `Part ${esc(P.id)}: a little left` : `You finished Part ${esc(P.id)}`}</h2>
        <p class="say">${left.length ? `Still to do: ${esc(left.join(', '))}. Use the dots above to go back to any step.` : `You can read the chart as a picture of the ground, measure a true course and a distance with a plotter, and choose checkpoints. ${minsSpent(pr) ? `It took you about ${minsSpent(pr)} minutes.` : ''}`}</p>
        ${ticks(P, pr)}
        ${nextP ? `<p class="say">Next: Part ${esc(nextP.id)}, ${esc(nextP.title.toLowerCase())}. ${nextP.soon ? `It comes with ${esc(nextP.soon)} of this section.` : ''}</p>` : ''}`;
      foot = `${back}<a class="btn" href="#explore">Explore the region</a><a class="btn primary" href="#study" data-primary>All parts</a>`;
    }
    body.innerHTML = `${head}<div class="pmain">${main}</div><div class="pfoot">${foot}</div>`;
    ctx.sheetTitle?.(`Part ${P.id} · ${s.kind === 'look' ? s.name : s.name || NAME[s.kind]}`, minsLeft());
  }
  function stepDone(x, pr) {
    if (x.kind === 'predict') return !!pr.predict?.shown;
    if (x.kind === 'worked') return !!pr.worked;
    if (x.kind === 'measure') return !!pr[x.mode]?.right;
    if (x.kind === 'rank') return !!pr.rank?.checked;
    if (x.kind === 'real') return pr.real?.pick != null;
    if (x.kind === 'checkride') return !!pr.oral?.shown;
    if (x.kind === 'end') return isDone(cur.part, pr);
    return !!pr.looks;
  }
  const firstOrder = (s) => { const ids = s.items.map((q) => q.id); let o = shuffle(ids.length, seeded('nav-rank-' + cur.part.id)).map((i) => ids[i]); if (rankFit(s, o).every(Boolean)) o = o.reverse(); return o; };
  const sameOrder = (a, b) => !!a && !!b && a.join() === b.join();
  // an item sits right when its tier is the tier the best order has at that place (two tier-1 items can swap)
  const rankFit = (s, order) => { const tiers = order.map((id) => s.items.find((q) => q.id === id).tier), best = [...tiers].sort((a, b) => a - b); return tiers.map((t, i) => t === best[i]); };

  // ---------------------------------------------------------------- actions
  function go(i) { if (i < 0 || i >= cur.part.steps.length) return; cur.step = i; cur.order = null; cur.picked = null; enter(); }
  function reveal_() {
    const s = S_(), pr = prog(cur.part.id); pr.predict = { picks: [...cur.picks], shown: true }; store.save();
    ctx.scene(merge(s.scene, s.reveal));
    const right = s.items.filter((it) => cur.picks.has(it.id) === it.see).length;
    live.textContent = `You got ${right} of ${s.items.length}. ` + s.items.map((it) => `${it.label}: ${it.see ? 'you could see it' : 'hard to see'}.`).join(' ');
    draw(); focusQuiet(body.querySelector('[data-primary]')); reveal(body.querySelector('.pick4'));
  }
  function more() {
    const s = S_(), n = s.steps.length; cur.shown = Math.min(n + 1, cur.shown + 1);
    if (cur.shown <= n) { act(s.steps[cur.shown - 1].act); live.textContent = `Step ${cur.shown}: ${strip(s.steps[cur.shown - 1].say)}`; }
    else { prog(cur.part.id).worked = true; store.save(); live.textContent = 'The answer: ' + strip(s.answer); }
    draw(); focusQuiet(body.querySelector('[data-primary]'));
    reveal(body.querySelector('.wsteps li:last-child, .answerbox'));
  }
  const strip = (h) => String(h).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const num = (v) => { const t = String(v ?? '').trim().replace(/[°tT\s]|nm|NM/g, '').replace(',', '.'); if (!t) return null; const x = Number(t); return Number.isFinite(x) ? x : NaN; };
  function check() {
    const s = S_(); if (s.kind !== 'measure') return;
    const pr = prog(cur.part.id), L = legOf(s, pr);
    cur.input = { tc: body.querySelector('#m-tc').value, nm: body.querySelector('#m-nm').value };
    let tc = num(cur.input.tc), nm = num(cur.input.nm);
    if (Number.isNaN(tc) || Number.isNaN(nm) || (tc != null && (tc < 0 || tc > 360))) { cur.notes = { tcRight: Number.isNaN(tc) || tc < 0 || tc > 360 ? false : null, nmRight: Number.isNaN(nm) ? false : null, notes: [{ kind: 'format', say: 'Write numbers only: a course from 001 to 360, and a distance such as 27.' }] }; draw(); return; }
    if (tc === 0) tc = 360;
    const A = ctx.plotter.state.open ? ctx.plotter.assess(L.a, L.b) : null;
    const J = judge({ tc, nm }, L, A, { dirWord: s.leg === 'practice' ? 'west' : null });
    cur.tries++;
    if (J.tcRight && J.nmRight) {
      pr[s.mode] = { tc, nm, right: true, tries: cur.tries, leg: s.mode === 'own' ? pr.ownLeg.leg : undefined }; if (s.mode === 'own') pr.ownLeg.n = (pr.ownLeg.n || 0) + 1;
      store.save(); cur.notes = null;
      live.textContent = `Right. True course ${d3(L.tc)} degrees true, ${L.nm.toFixed(1)} nautical miles.`;
      ctx.result?.({ right: true, notes: [], leg: L });
    } else {
      cur.notes = J; live.textContent = 'Not quite. ' + J.notes.map((q) => q.say).join(' ');
      ctx.result?.({ right: false, notes: J.notes, leg: L });
    }
    draw(); focusQuiet(body.querySelector('.qresult') || body.querySelector('[data-primary]')); reveal(body.querySelector('.qresult'));
  }
  function showMe() {
    const s = S_(), L = legOf(s, prog(cur.part.id)), to = plotterOn(L, 'cross');
    if (!ctx.plotter.state.open) ctx.plotter.open({ hole: [to.hole[0] - 3, to.hole[1] - 2], brg: to.brg + 20 });
    ctx.plotter.animateTo(to); cur.showMe = true;
    live.textContent = `The plotter is on the meridian nearest the middle. True course ${d3(L.tc)} degrees true, ${L.nm.toFixed(1)} nautical miles.`;
    draw();
  }
  function another() {
    const pr = prog(cur.part.id), P = pool(), was = pr.ownLeg?.leg ?? -1; let k = was;
    for (let i = 0; i < 20 && (k === was || k < 0); i++) k = Math.floor(Math.random() * P.length);
    pr.ownLeg = { ...(pr.ownLeg || {}), leg: k }; store.save();
    if (ctx.plotter.state.open) ctx.plotter.close();
    cur.notes = null; cur.tries = 0; cur.showMe = false; cur.input = { tc: '', nm: '' };
    applyStep(); draw(); focusQuiet(body.querySelector('h2'));
    live.textContent = `A new leg: ${legOf(S_(), pr).name}.`;
  }
  function togglePlotter() {
    const s = S_(); if (ctx.plotter.state.open) { ctx.plotter.close(); draw(); return; }
    const L = legOf(s, prog(cur.part.id));
    // starts beside the line, turned a little: placing it is the student's job
    const at = s.scene.plotter && s.leg === 'practice' ? s.scene.plotter : { hole: [L.mid[0] + 3.5, L.mid[1] - 4.5], brg: (L.grid + 35) % 360 };
    ctx.plotter.open(at); ctx.showChart?.(); draw();
    focusQuiet(ctx.plotter.el);
  }
  function clue() { const s = S_(); if (cur.clues < (s.clues || []).length) { cur.clues++; live.textContent = `Clue ${cur.clues}: ${s.clues[cur.clues - 1]}`; draw(); focusQuiet(body.querySelector('[data-act="clue"]') || body.querySelector('.clue:last-of-type')); } }
  function see(id) {
    const s = S_(), it = s.items.find((q) => q.id === id); if (!it) return;
    const L = LEGS.practice, cp = it.feat ? ctx.featureAt(it.feat) : null; if (!cp) return;
    // a point on the course a few miles before the checkpoint (or at the start, for one close to it), at 6,500 ft
    const al = alongLeg([cp.x, cp.y]), back = Math.max(0, al.t - 6 / L.nm), from = [L.a[0] + (L.b[0] - L.a[0]) * back, L.a[1] + (L.b[1] - L.a[1]) * back];
    ctx.see(it.feat, from, 6500);
    live.textContent = `${it.label}, seen from 6,500 feet on the course, ${((al.t - back) * L.nm).toFixed(0)} nautical miles before it.`;
  }
  function move(i, d) { const o = cur.order.slice(), j = i + d; if (j < 0 || j >= o.length) return; [o[i], o[j]] = [o[j], o[i]]; cur.order = o; const pr = prog(cur.part.id); if (pr.rank) pr.rank.checked = false; draw(); focusQuiet(body.querySelector(`[data-${d < 0 ? 'up' : 'down'}="${j}"]`) || body.querySelector(`[data-${d < 0 ? 'down' : 'up'}="${j}"]`)); }
  function rankCheck() { const s = S_(), pr = prog(cur.part.id); pr.rank = { order: cur.order.slice(), checked: true, right: rankFit(s, cur.order).every(Boolean) }; store.save(); live.textContent = pr.rank.right ? 'Good order.' : 'Close. Some are out of place.'; draw(); reveal(body.querySelector('.qresult')); focusQuiet(body.querySelector('[data-primary]')); }
  function realCheck() { const s = S_(), pr = prog(cur.part.id); if (cur.picked == null) return; pr.real = { pick: cur.picked, right: cur.picked === s.answer }; store.save(); ctx.highlight(s.scene.chart.feature, { fly: true }); live.textContent = pr.real.right ? 'Right.' : 'Not quite.'; draw(); reveal(body.querySelector('.qresult')); focusQuiet(body.querySelector('[data-primary]')); }
  body.addEventListener('click', (e) => {
    if (ctx.mode() !== 'study' || !cur.part) return;
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.go != null) return go(+b.dataset.go);
    if (b.dataset.choice != null) { cur.picked = +b.dataset.choice; draw(); focusQuiet(body.querySelector(`[data-choice="${b.dataset.choice}"]`)); return; }
    if (b.dataset.see) return see(b.dataset.see);
    if (b.dataset.up != null) return move(+b.dataset.up, -1);
    if (b.dataset.down != null) return move(+b.dataset.down, 1);
    const pr = prog(cur.part.id);
    ({ next: () => go(cur.step + 1), back: () => go(cur.step - 1), more, check, clue, another, showme: showMe, plotter: togglePlotter,
      reveal: reveal_, replay: () => ctx.scene(merge(S_().scene, S_().reveal)),
      rankcheck: rankCheck, unrank: () => { pr.rank.checked = false; store.save(); draw(); },
      realcheck: realCheck, unreal: () => { delete pr.real; cur.picked = null; store.save(); draw(); },
      model: () => { pr.oral = { ...(pr.oral || {}), text: body.querySelector('#oral')?.value || '', shown: true }; store.save(); draw(); reveal(body.querySelector('.model')); focusQuiet(body.querySelector('.model input')); },
    })[b.dataset.act]?.();
  });
  body.addEventListener('change', (e) => {
    if (!cur.part) return; const t = e.target, pr = prog(cur.part.id);
    if (t.dataset.pick) { if (t.checked) cur.picks.add(t.dataset.pick); else cur.picks.delete(t.dataset.pick); }
    if (t.dataset.said != null) { const o = pr.oral ||= {}; const set = new Set(o.said || []); if (t.checked) set.add(+t.dataset.said); else set.delete(+t.dataset.said); o.said = [...set]; store.save(); }
  });
  body.addEventListener('input', (e) => {
    if (!cur.part) return; const t = e.target;
    if (t.id === 'oral') { const pr = prog(cur.part.id); (pr.oral ||= {}).text = t.value; dirty = true; }
    if (t.id === 'm-tc' || t.id === 'm-nm') cur.input[t.id === 'm-tc' ? 'tc' : 'nm'] = t.value;
  });
  body.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.target.id === 'm-tc' || e.target.id === 'm-nm')) { e.preventDefault(); check(); } });

  // a symbol picked on the chart or in 3D: the "find three" look counts it
  function feature(id) {
    if (!cur.part || ctx.mode() !== 'study') return;
    const s = S_(); if (!s.task || !id || cur.found.includes(id)) return;
    if (cur.found.length >= s.task.need) return;
    cur.found.push(id); const pr = prog(cur.part.id); pr.found = cur.found.slice(); store.save();
    live.textContent = `${ctx.nameOf(id)}: found. ${Math.max(0, s.task.need - cur.found.length) ? `${s.task.need - cur.found.length} more.` : 'That is three.'}`;
    draw();
  }
  // Enter does the main button (not in a text box or on another button)
  function key(e) {
    if (!cur.part) return false;
    const s = S_();
    if (s.kind === 'real' && !prog(cur.part.id).real) { const k = e.key.toLowerCase(), pos = ['1', '2', '3'].indexOf(k) >= 0 ? +k - 1 : ['a', 'b', 'c'].indexOf(k);
      if (pos >= 0) { const b = body.querySelector(`.choices-q button[data-k="${pos}"]`); if (b) { b.click(); return true; } } }
    if (e.key === 'Enter') { const b = body.querySelector('[data-primary]'); if (b && !b.disabled) { b.click(); return true; } }
    return false;
  }
  const state = () => { if (!cur.part) return { home: true }; const s = S_(); return { part: cur.part.id, step: cur.step, steps: cur.part.steps.length, kind: s.kind, name: s.name, shown: cur.shown, clues: cur.clues, tries: cur.tries, notes: cur.notes ? cur.notes.notes.map((q) => q.kind) : null, found: cur.found.slice(), order: cur.order ? cur.order.slice() : null, saved: JSON.parse(JSON.stringify(prog(cur.part.id))), leg: s.kind === 'measure' ? (({ a, b, tc, nm, sm, name }) => ({ a, b, tc, nm, sm, name }))(legOf(s, prog(cur.part.id))) : null }; };
  return { home, open, key, state, feature, next: () => go(cur.step + 1), back: () => go(cur.step - 1), go, more, check, clue, another, showMe, togglePlotter, reveal: reveal_, rankCheck, move, see, get part() { return cur.part; }, plotterOn, PARTS, leg: mkLeg };
}
