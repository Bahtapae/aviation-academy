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
import { PART2 } from './part2.js';
import { PART3 } from './part3.js';
import { terms, wireTerms } from './terms.js';
import { WIDGETS } from './widgets.js';
import { newSeed, sdiff } from './navmath.js';
import { PART4 } from './part4.js';
import { PART5 } from './part5.js';
import { PART6 } from './part6.js';
import { ACTS } from './acts.js';

// the six parts of the brief; 2 to 6 come in later stages
export const PARTS = [
  PART1, PART2, PART3, PART4, PART5, PART6,
];
const NAME = { predict: 'Predict first', look: 'Look', worked: 'Worked example', measure: 'Measure', calc: 'Try it', rank: 'Checkpoints', real: 'Real chart', checkride: 'Checkride corner', act: 'Try it', end: 'Done' };
// what a part's progress ticks are made of: one per kind of step it has
const KLABEL = { looks: 'Looks', worked: 'Worked', guided: 'With clues', own: 'On your own', spin: 'Predict', gps: 'GPS', flight: 'The flight', where: 'Where am I?', haze: 'Haze day', morse: 'Identify', needle: 'Fly the Needle', track: 'Intercept and track', fix: 'VOR fix', rank: 'Checkpoints', real: 'Real chart', oral: 'Checkride' };
// an activity step ('act', acts.js) has its own tick (s.tick), or counts as the guided / own try (s.mode)
const keyOf = (x) => (x.kind === 'look' ? 'looks' : x.kind === 'worked' ? 'worked' : x.kind === 'measure' || x.kind === 'calc' ? x.mode : x.kind === 'act' ? (x.mode || x.tick) : x.kind === 'rank' ? 'rank' : x.kind === 'real' ? 'real' : x.kind === 'checkride' ? 'oral' : null);
const kindsOf = (P) => Object.keys(KLABEL).filter((k) => P.steps.some((x) => keyOf(x) === k));
const needOf = (P) => P.steps.find((x) => x.mode === 'own')?.need || 1;
const ownN = (pr) => pr.own ? (pr.own.n ?? (pr.own.right ? 1 : 0)) : 0;
const IDLE = 120;                                              // seconds without a touch, a key or a scroll: the clock stops

export function createStudy(ctx) {
  const { body, live, store } = ctx;
  const prog = (id) => (store.data.study[id] ||= {});
  const partOf = (n) => PARTS.find((p) => String(p.id) === String(n) && !p.soon);
  const cur = { part: null, step: 0, shown: 0, clues: 0, picks: new Set(), found: [], tries: 0, notes: null, input: { tc: '', nm: '' }, showMe: false, pick: null, calcIn: {}, prob: null, widget: {}, act: null };
  // an activity step's helpers (acts.js): its progress, saving, the card, the live region, a named mistake
  const actApi = (s) => ({ s, ctx, store, body, get P() { return cur.part; }, get pr() { return prog(cur.part.id); },
    save: () => store.save(), redraw: () => { if (cur.part && S_() === s) draw(); }, live: (t) => { live.textContent = t; }, strip, reveal, esc,
    focus: (sel) => focusQuiet(typeof sel === 'string' ? body.querySelector(sel) : sel),
    miss: (k) => { const m = prog(cur.part.id).missed ||= {}; m[k] = (m[k] || 0) + 1; },
    navlog: () => ctx.done?.(cur.part, { done: { navlog: 'p4' } }, prog(cur.part.id)),
    isCurrent: () => !!cur.part && S_() === s });
  const stopAct = () => { if (cur.act) { try { cur.act.stop?.(); } catch (e) { console.warn('activity stop', e); } cur.act = null; } };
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
  const doneOf = (P, pr) => { const all = { looks: !!pr.looks, worked: !!pr.worked, guided: !!pr.guided?.right, own: ownN(pr) >= needOf(P), rank: !!pr.rank?.checked, real: pr.real?.pick != null, oral: !!pr.oral?.shown };
    for (const x of P.steps) if (x.kind === 'act' && x.tick) all[x.tick] = !!pr.acts?.[x.tick]?.done;
    const d = {}; for (const k of kindsOf(P)) d[k] = all[k]; return d; };
  const isDone = (P, pr) => Object.values(doneOf(P, pr)).every(Boolean);
  const ticks = (P, pr) => { const d = doneOf(P, pr), need = needOf(P);
    return `<ul class="ticks" aria-label="Progress">${kindsOf(P).map((k) => `<li class="${d[k] ? 'done' : ''}"><i aria-hidden="true">${d[k] ? '✓' : ''}</i>${KLABEL[k]}${k === 'own' && need > 1 ? ` <span class="muted">${Math.min(need, ownN(pr))}/${need}</span>` : ''}<span class="sr">${d[k] ? ', done' : ', not yet'}</span></li>`).join('')}</ul>`; };
  function home() {
    stopAct(); cur.part = null; ctx.tools?.step(null, null, {});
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
      ${ctx.homeExtra ? ctx.homeExtra() : ''}
      <div class="totest"><div><h3>The words</h3><p>Course, heading, track, variation and the rest: short definitions with their FAA source.</p></div><a class="btn" href="#words">Words</a></div>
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
    stopAct(); if (s.kind === 'act') cur.act = ACTS[s.act](actApi(s));
    pr.step = cur.step; if (s.kind === 'look' && cur.step === looksIdx().at(-1)) pr.looks = true; store.save();
    cur.shown = s.kind === 'worked' && pr.worked ? s.steps.length + 1 : 0; cur.clues = 0; cur.tries = 0; cur.notes = null; cur.showMe = false;
    cur.picks = new Set(s.kind === 'predict' && pr.predict ? pr.predict.picks : []);
    cur.found = s.task ? [...(pr.found || [])] : [];
    cur.input = { tc: '', nm: '' }; cur.pick = s.kind === 'predict' && s.choose && pr.predict ? pr.predict.pick : null; cur.calcIn = {}; cur.prob = null; cur.widget = {};
    if (s.kind === 'calc') { cur.prob = probOf(s, pr); const a = pr[s.mode]; if (a && a.right && a.seed === cur.prob.seed) cur.calcIn = { ...a.inp }; }
    if (s.kind === 'measure') { const a = pr[s.mode]; if (a && a.right && (s.mode !== 'own' || a.leg === pr.ownLeg?.leg)) cur.input = { tc: String(a.tc), nm: String(a.nm) }; }
    live.textContent = '';
    applyStep({ animate });
    draw(); focusQuiet(body.querySelector('h2')); ctx.top();
  }
  // the scene of a step, with what the step has already shown (a worked example done, a predict revealed)
  function applyStep({ animate = true } = {}) {
    const s = S_(), pr = prog(cur.part.id), P = cur.part;
    // a tool that stops (the wind view) takes its airplane away: put the scene's own airplane back after it
    const tool = (spec) => { ctx.tools?.step(P, s, spec || {}, { animate }); ctx.scenePlane?.(); };
    if (s.kind === 'predict' && pr.predict?.shown) { ctx.scene(merge(s.scene, s.reveal), { animate }); tool({ ...(s.revealTool || s.tool), replay: false }); return; }
    if (s.kind === 'measure') {
      const L = legOf(s, pr), sc = { ...s.scene, chart: { view: viewOf([L.a, L.b], 5), ...s.scene.chart, route: [L.a, L.b], mark: s.leg === 'gen' ? [{ x: L.a[0], y: L.a[1], text: 'From' }, { x: L.b[0], y: L.b[1], text: 'To' }] : null } };
      ctx.scene({ ...sc, plotter: null }, { animate }); tool(s.tool);
      return;
    }
    if (s.kind === 'worked') {
      ctx.scene({ ...s.scene, plotter: null }, { animate }); tool(s.tool);
      for (let i = 0; i < Math.min(cur.shown, s.steps.length); i++) act(s.steps[i].act, { animate: false });
      return;
    }
    if (s.kind === 'calc') { ctx.scene({ ...(cur.prob?.scene || s.scene), plotter: null }, { animate }); tool(calcTool(s, pr)); return; }
    if (s.kind === 'act') { ctx.scene({ ...s.scene, plotter: null }, { animate }); tool(s.tool); cur.act?.enter?.({ animate }); return; }
    ctx.scene({ ...s.scene, plotter: null }, { animate }); tool(s.tool);
  }
  // the tools of a number problem: the step's own, with the problem's ladder and 3D (they change once it is right)
  function calcTool(s, pr) {
    const p = cur.prob, right = isRight(s, pr), t = { ...(s.tool || {}) };
    if (p?.ladder) t.ladder = p.ladder(right, cur.calcIn);
    if (p?.wind) t.wind = p.wind(right);
    return t;
  }
  const isRight = (s, pr) => { const a = pr[s.mode]; return !!(a && a.right && cur.prob && a.seed === cur.prob.seed); };
  function probOf(s, pr) {
    if (s.mode === 'own') { if (!pr.ownSeed) { pr.ownSeed = newSeed(); store.save(); } return s.gen(pr.ownSeed); }
    return s.gen(0);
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
    if (a.tool) { ctx.tools?.step(cur.part, S_(), a.tool, { animate, merge: true }); if (animate !== false && a.tool.wind?.fly) ctx.showWorld?.(); }     // a phone lowers the sheet to watch it fly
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

  // ---------------------------------------------------------------- small pieces of the card
  const skillsOf = (P) => (P.skills ? `<p class="skills"><span class="muted">${P.minutes} min · You will practise:</span> ${P.skills.map((k) => `<span class="sk">${esc(k)}</span>`).join('')}</p>` : '');
  const UNIT = { T: ['°T', 'u-t'], M: ['°M', 'u-m'], C: ['°C', 'u-c'], '°': ['°', 'u-deg'], kt: ['kt', 'u-kt'], min: ['min', 'u-min'], gal: ['gal', 'u-gal'], NM: ['NM', 'u-nm'] };
  const unitTxt = (u) => (UNIT[u] || [u])[0], unitCls = (u) => (UNIT[u] || [, ''])[1];
  // a look's short questions: tap an answer, see why at once (saved, so a look comes back answered)
  function quizHtml(s, pr) {
    const got = pr.quiz || {};
    return `<div class="mq-list">${s.quiz.map((q) => { const pk = got[q.id];
      return `<div class="mq" data-q="${esc(q.id)}"><p class="mq-q">${q.q}</p><div class="mq-c" role="group" aria-label="Answers">${q.choices.map(([label], i) => `<button type="button" data-quiz="${esc(q.id)}" data-qk="${i}" class="${pk == null ? '' : i === q.answer ? 'ok' : i === pk ? 'no' : ''}" aria-pressed="${pk === i}">${label}</button>`).join('')}</div>
        ${pk != null ? `<p class="mq-why ${pk === q.answer ? 'ok' : 'no'}" role="status"><b>${pk === q.answer ? 'Yes.' : 'Not quite.'}</b> ${q.choices[pk][1]}</p>` : ''}</div>`; }).join('')}</div>`;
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
    if (s.kind === 'predict' && s.choose) {
      const shown = !!pr.predict?.shown, picked = shown ? pr.predict.pick : cur.pick;
      main = `<span class="chip">Predict first</span><h2 tabindex="-1">${esc(P.title)}</h2>${cur.step === 0 ? `<p class="goal">${esc(P.goal)}</p>${skillsOf(P)}` : ''}
        <p class="say">${s.ask}</p><p class="muted">${esc(s.hint || 'Pick one.')}</p>
        <div class="pick1" role="radiogroup" aria-label="Your guess">${s.options.map((o) => { const on = picked === o.id, cls = !shown ? '' : o.right ? 'ok' : on ? 'no' : '';
          return `<label class="${cls} ${on ? 'on' : ''}"><input type="radio" name="pick1" data-pick1="${esc(o.id)}" ${on ? 'checked' : ''} ${shown ? 'disabled' : ''}><span>${o.label}${shown && (on || o.right) ? `<span class="why"><b>${o.right ? 'Yes.' : 'Not this.'}</b> ${o.why}</span>` : ''}</span></label>`; }).join('')}</div>
        ${shown ? `<p class="say">${s.after}</p>${srcs(s.src)}` : ''}`;
      foot = `${back}${shown ? `<button type="button" data-act="replay">Show it again</button>${next()}` : `<button type="button" class="primary" data-act="reveal" data-primary ${picked ? '' : 'disabled'}>Lock it in and see</button>`}`;
    } else if (s.kind === 'predict') {
      const shown = !!pr.predict?.shown;
      main = `<span class="chip">Predict first</span><h2 tabindex="-1">${esc(P.title)}</h2>${cur.step === 0 ? `<p class="goal">${esc(P.goal)}</p>${skillsOf(P)}` : ''}
        <p class="say">${esc(s.ask)}</p><p class="muted">${esc(s.hint || 'Tick each one you think you could see.')}</p>
        <div class="pick4" role="group" aria-label="Your guess">${s.items.map((it) => { const on = cur.picks.has(it.id), cls = !shown ? '' : on === it.see ? 'ok' : 'no';
          return `<label class="${cls}"><input type="checkbox" data-pick="${esc(it.id)}" ${on ? 'checked' : ''} ${shown ? 'disabled' : ''}><span>${esc(it.label)}${shown ? `<span class="why"><b>${it.see ? 'You could see it.' : 'Hard to see, or not on the chart.'}</b> ${esc(it.why)}</span>` : ''}</span></label>`; }).join('')}</div>
        ${shown ? `<p class="say">${s.after || ''}</p>${srcs(s.src)}` : ''}`;
      foot = `${back}${shown ? `<button type="button" data-act="replay">Fly out again</button>${next()}` : '<button type="button" class="primary" data-act="reveal" data-primary>Lock it in and fly out</button>'}`;
    } else if (s.kind === 'look') {
      const L = looksIdx(), k = L.indexOf(cur.step);
      main = `<span class="chip">Look ${k + 1} of ${L.length}</span><h2 tabindex="-1">${esc(s.title)}</h2><p class="say">${s.say}</p>${s.more ? `<p class="say muted">${s.more}</p>` : ''}
        ${s.task ? `<div class="found" aria-live="polite">${Array.from({ length: s.task.need }, (_, i) => cur.found[i] ? `<span class="on">✓ ${esc(ctx.nameOf(cur.found[i]))}</span>` : `<span>Symbol ${i + 1}</span>`).join('')}</div>
          ${cur.found.length >= s.task.need ? '<p class="say">Good: each symbol is a real thing you can look for from the air.</p>' : `<p class="muted">Pick on the chart or in 3D. ${phone() ? 'Swap the views to pick in the other one.' : ''}</p>`}` : ''}
        ${s.widget && WIDGETS[s.widget] ? WIDGETS[s.widget].html(cur.widget) : ''}
        ${s.tool?.e6b ? '<p class="toolrow"><button type="button" data-act="e6bstep">Open the E6B</button> <span class="muted">Paper first, then check it there.</span></p>' : ''}
        ${s.tool?.compass ? `<p class="toolrow"><button type="button" data-act="cockpit">${ctx.tools?.compassOpen?.() ? 'Back to the region' : 'Show the cockpit'}</button></p>` : ''}
        ${s.quiz ? quizHtml(s, pr) : ''}
        ${srcs(s.src)}`;
      foot = `${back}${next(s.task && cur.found.length < s.task.need ? 'Skip for now' : 'Next', !(s.task && cur.found.length < s.task.need))}`;
    } else if (s.kind === 'worked') {
      const n = s.steps.length, shown = Math.min(cur.shown, n), withAnswer = cur.shown > n;
      main = `<span class="chip">Worked example</span><h2 tabindex="-1">${esc(s.ask)}</h2>${s.facts ? `<dl class="facts">${s.facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join('')}</dl>` : ''}
        <ol class="wsteps">${s.steps.slice(0, shown).map((x, i) => `<li class="${i === shown - 1 && !withAnswer ? 'now' : ''}"><span class="wn">Step ${i + 1}</span><p>${x.say}</p></li>`).join('')}</ol>
        ${withAnswer ? `<div class="answerbox"><span class="evtag">The answer</span><p>${s.answer}</p></div>${srcs(s.src)}` : ''}`;
      foot = `${back}${withAnswer ? next() : `<button type="button" class="primary" data-act="more" data-primary>${shown < n ? (shown ? 'Show the next step' : 'Show the first step') : 'Show the answer'}</button>`}`;
    } else if (s.kind === 'measure') {
      const L = legOf(s, pr), a = pr[s.mode], right = !!(a && a.right && (s.mode !== 'own' || a.leg === pr.ownLeg?.leg)), clues = s.mode === 'guided' ? s.clues : [];
      const notes = cur.notes;
      main = `<span class="chip">${s.mode === 'guided' ? 'Try it, with clues' : 'On your own'}</span><h2 tabindex="-1">${esc(s.ask)}</h2>
        <dl class="facts"><dt>From</dt><dd>${esc(L.from.name)}</dd><dt>To</dt><dd>${esc(L.to.name)}</dd></dl>
        <p><button type="button" data-act="plotter">${ctx.plotter.state.open ? 'Close the plotter' : 'Open the plotter'}</button> <span class="muted">${phone() ? 'Drag it, or use the arrows under the chart.' : 'Drag it; drag an orange handle to turn it. Arrow keys move it, Shift + arrows turn it 1°.'}</span></p>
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
    } else if (s.kind === 'calc') {
      const p = cur.prob, right = isRight(s, pr), a = pr[s.mode], notes = cur.notes, need = s.need || 1;
      const okOf = (k) => (right ? 'ok' : notes ? (notes.ok[k] ? 'ok' : notes.ok[k] === false ? 'no' : '') : '');
      const input = (f) => `<span class="cin ${okOf(f.k)}"><input id="c-${f.k}" data-cin="${f.k}" inputmode="decimal" autocomplete="off" maxlength="6" value="${esc(cur.calcIn[f.k] ?? '')}" aria-label="${esc(f.label)}" ${right ? 'readonly' : ''}>${f.side ? `<span class="side" role="group" aria-label="Side">${['L', 'R'].map((d) => `<button type="button" data-side="${d}" aria-pressed="${cur.calcIn.wcaSide === d}" ${right ? 'disabled' : ''}>${d}</button>`).join('')}</span>` : ''}<span class="unit ${unitCls(f.unit)}">${esc(unitTxt(f.unit))}</span></span>`;
      const fields = p.blanks
        ? `<ol class="blanks">${p.blanks.map((b) => `<li>${b.replace(/\{\{(\w+)\}\}/g, (_, k) => input(p.fields.find((f) => f.k === k)))}</li>`).join('')}</ol>`
        : `<div class="calcf">${p.fields.map((f) => `<label for="c-${f.k}">${esc(f.label)}</label>${input(f)}`).join('')}</div>`;
      main = `<span class="chip">${s.mode === 'guided' ? (p.blanks ? 'Fill in the blanks' : 'Try it, with clues') : 'On your own'}</span><h2 tabindex="-1">${esc(s.ask)}</h2>
        ${s.mode === 'own' && need > 1 ? `<p class="muted">${Math.min(need, ownN(pr))} of ${need} done${ownN(pr) > need ? ` (${ownN(pr)} in all)` : ''}. Each one is new.</p>` : ''}
        <dl class="facts">${p.facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join('')}</dl>${p.note ? `<p class="muted">${esc(p.note)}</p>` : ''}
        <p class="paperfirst">Work it on paper first, then write your answers here.${s.tool?.compassBtn ? ' <button type="button" class="small" data-act="cockpit">Deviation card</button>' : ''} <button type="button" class="small" data-act="e6b">E6B</button>${p.leg ? ` <button type="button" class="small" data-act="plotter" aria-pressed="${ctx.plotter.state.open}">Plotter</button>` : ''}</p>
        ${fields}
        ${right ? `<div class="qresult is-right" tabindex="-1"><p class="verdict ok">Right.</p><p>${p.explain}</p>${p.trap ? `<p class="trap">${p.trap}</p>` : ''}${a.tries > 1 ? `<p class="muted">On try ${a.tries}.</p>` : ''}</div>`
          : notes ? `<div class="qresult is-wrong" tabindex="-1"><p class="verdict no">${Object.values(notes.ok).filter(Boolean).length ? `${Object.values(notes.ok).filter(Boolean).length} of ${p.fields.length} right.` : 'Not quite.'}</p>
            <ul class="notes">${notes.notes.map((q) => `<li data-kind="${q.kind}">${esc(q.say)}</li>`).join('')}</ul>${p.trap && cur.tries ? `<p class="trap">${p.trap}</p>` : ''}</div>` : ''}
        ${cur.showMe && !right ? `<div class="answerbox"><span class="evtag">Worked out</span><p>${p.explain}</p><p class="muted">Write the numbers in to finish.</p></div>` : ''}
        ${s.clues && !right ? `<div class="clues">${s.clues.slice(0, cur.clues).map((c, i) => `<p class="clue"><b>Clue ${i + 1}</b> ${esc(c)}</p>`).join('')}
          ${cur.clues < s.clues.length ? `<button type="button" class="ghost" data-act="clue">Show a clue <span class="muted">(${cur.clues + 1} of ${s.clues.length})</span></button>` : ''}</div>` : ''}
        ${srcs(s.src)}`;
      foot = `${back}${right ? `${s.mode === 'own' ? '<button type="button" data-act="another" data-another>Another one</button>' : ''}${next('Next', s.mode !== 'own' || ownN(pr) >= need)}`
        : `${cur.tries >= (s.mode === 'guided' ? 2 : 1) && !cur.showMe ? '<button type="button" data-act="showme">Show me</button>' : ''}${s.mode === 'own' ? '<button type="button" data-act="another">Another one</button>' : ''}<button type="button" class="primary" data-act="calccheck" data-primary>Check</button>`}`;
      if (right && s.mode === 'own' && ownN(pr) < need) foot = `${back}<button type="button" class="primary" data-act="another" data-primary>Another one</button>${next('Skip ahead', false)}`;
    } else if (s.kind === 'real') {
      const r = pr.real, checked = r && r.pick != null, ord = shuffle(s.choices.length, seeded(`nav-${P.id}-real`)), picked = checked ? r.pick : cur.picked ?? null;
      main = `<span class="chip">Real chart</span><h2 tabindex="-1">${esc(s.ask)}</h2>
        <div class="figure"><b>${esc(s.figure.label)}</b><br><a href="${esc(s.figure.url)}" target="_blank" rel="noopener">Open the FAA figure</a> <span class="muted">${esc(s.figure.note)}</span></div>
        ${choicesHtml({ choices: s.choices, answer: s.answer }, ord, picked, checked)}
        ${checked ? `<div class="qresult ${r.pick === s.answer ? 'is-right' : 'is-wrong'}" tabindex="-1"><p class="verdict ${r.pick === s.answer ? 'ok' : 'no'}">${r.pick === s.answer ? 'Right.' : 'Not quite.'}</p><p>${esc(s.choices[r.pick][1].replace(/^Right\.\s*/, ''))}</p>
          ${r.pick === s.answer ? '' : `<p class="theanswer"><b>The right answer:</b> ${esc(s.choices[s.answer][0])}</p>`}${s.evidence ? `<div class="ev"><span class="evtag">${esc(s.evidence.tag)}</span><p>${s.evidence.html}</p></div>` : ''}${srcs(s.src)}</div>` : ''}
        <p class="acs">ACS ${esc(s.acs)}</p>`;
      foot = `${back}${checked ? `<button type="button" data-act="unreal">Try again</button>${next()}` : `<button type="button" class="primary" data-act="realcheck" data-primary ${picked == null ? 'disabled' : ''}>Check</button>`}`;
    } else if (s.kind === 'act') {
      const A = cur.act, done = stepDone(s, pr);
      main = `<span class="chip">${esc(s.chip || NAME.act)}</span><h2 tabindex="-1">${esc(s.ask)}</h2>${s.intro ? `<p class="say">${s.intro}</p>` : ''}${A.html()}${srcs(s.src)}${s.acs ? `<p class="acs">ACS ${esc(s.acs)}</p>` : ''}`;
      foot = `${back}${A.foot ? A.foot() : ''}${A.hideNext?.() ? '' : next(done ? 'Next' : 'Skip for now', done && !A.busy?.())}`;
    } else if (s.kind === 'checkride') {
      const o = pr.oral || {};
      main = `<span class="chip">Checkride corner</span><h2 tabindex="-1">${esc(s.ask)}</h2>
        <div class="oral"><label for="oral">Say it out loud, or write it here first:</label><textarea id="oral" placeholder="I drew the course line…">${esc(o.text || '')}</textarea></div>
        ${o.shown ? `<div class="model"><span class="evtag">A model answer</span><p class="muted">Tick each point you covered.</p><ul class="pick4">${s.model.map((m, i) => `<li><label><input type="checkbox" data-said="${i}" ${(o.said || []).includes(i) ? 'checked' : ''}><span>${m}</span></label></li>`).join('')}</ul></div>
          <p class="acs">ACS ${esc(s.acs)}</p>${srcs(s.src)}` : ''}`;
      foot = `${back}${o.shown ? next() : '<button type="button" class="primary" data-act="model" data-primary>Show a model answer</button>'}`;
    } else {
      const d = doneOf(P, pr), left = kindsOf(P).filter((k) => !d[k]).map((k) => KLABEL[k].toLowerCase()), nextP = PARTS[PARTS.indexOf(P) + 1];
      main = `<span class="chip">${left.length ? 'Almost done' : 'Part done'}</span><h2 tabindex="-1">${left.length ? `Part ${esc(P.id)}: a little left` : `You finished Part ${esc(P.id)}`}</h2>
        <p class="say">${left.length ? `Still to do: ${esc(left.join(', '))}. Use the dots above to go back to any step.` : `${P.endSay || ''} ${minsSpent(pr) ? `It took you about ${minsSpent(pr)} minutes.` : ''}`}</p>
        ${ticks(P, pr)}
        ${nextP ? `<p class="say">Next: Part ${esc(nextP.id)}, ${esc(nextP.title.toLowerCase())}. ${nextP.soon ? `It comes with ${esc(nextP.soon)} of this section.` : ''}</p>` : ''}`;
      foot = `${back}${P.ladder || P.id === '1' ? '<button type="button" data-act="navlog">Your nav log</button>' : ''}${nextP && !nextP.soon ? `<a class="btn" href="#study">All parts</a><a class="btn primary" href="#study/${esc(nextP.id)}" data-primary>Part ${esc(nextP.id)}</a>` : '<a class="btn" href="#explore">Explore the region</a><a class="btn primary" href="#study" data-primary>All parts</a>'}`;
    }
    body.innerHTML = terms(`${head}<div class="pmain">${main}</div><div class="pfoot">${foot}</div>`);
    if (s.kind === 'look' && s.widget && WIDGETS[s.widget]) WIDGETS[s.widget].mount(body, { onChange: (v) => { cur.widget = v; ctx.tools?.widget?.(s.widget, v); } });
    if (s.kind === 'act') cur.act.mount?.(body);
    ctx.sheetTitle?.(`Part ${P.id} · ${s.kind === 'look' ? s.name : s.name || NAME[s.kind]}`, minsLeft());
  }
  function stepDone(x, pr) {
    if (x.kind === 'predict') return !!pr.predict?.shown;
    if (x.kind === 'worked') return !!pr.worked;
    if (x.kind === 'measure') return !!pr[x.mode]?.right;
    if (x.kind === 'calc') return x.mode === 'own' ? ownN(pr) >= (x.need || 1) : !!pr[x.mode]?.right;
    if (x.kind === 'rank') return !!pr.rank?.checked;
    if (x.kind === 'real') return pr.real?.pick != null;
    if (x.kind === 'checkride') return !!pr.oral?.shown;
    if (x.kind === 'act') return x.mode === 'own' ? ownN(pr) >= (x.need || 1) : x.mode === 'guided' ? !!pr.guided?.right : !!pr.acts?.[x.tick]?.done;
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
    const s = S_(), pr = prog(cur.part.id);
    if (s.choose) {
      if (!cur.pick) return;
      pr.predict = { pick: cur.pick, shown: true }; store.save();
      ctx.scene(merge(s.scene, s.reveal)); ctx.tools?.step(cur.part, s, s.revealTool || s.tool || {}, { animate: true }); ctx.showWorld?.();
      const o = s.options.find((q) => q.id === cur.pick);
      live.textContent = `${o.right ? 'Yes.' : 'Not this.'} ${strip(o.why)} ${strip(s.after)}`;
      draw(); focusQuiet(body.querySelector('[data-primary]')); reveal(body.querySelector('.pick1')); return;
    }
    pr.predict = { picks: [...cur.picks], shown: true }; store.save();
    ctx.scene(merge(s.scene, s.reveal)); ctx.showWorld?.();
    const right = s.items.filter((it) => cur.picks.has(it.id) === it.see).length;
    live.textContent = `You got ${right} of ${s.items.length}. ` + s.items.map((it) => `${it.label}: ${it.see ? 'you could see it' : 'hard to see'}.`).join(' ');
    draw(); focusQuiet(body.querySelector('[data-primary]')); reveal(body.querySelector('.pick4'));
  }
  function more() {
    const s = S_(), n = s.steps.length; cur.shown = Math.min(n + 1, cur.shown + 1);
    if (cur.shown <= n) { act(s.steps[cur.shown - 1].act); live.textContent = `Step ${cur.shown}: ${strip(s.steps[cur.shown - 1].say)}`; }
    else { const pr = prog(cur.part.id); pr.worked = true; store.save(); live.textContent = 'The answer: ' + strip(s.answer); ctx.done?.(cur.part, s, pr); }
    draw(); focusQuiet(body.querySelector('[data-primary]'));
    reveal(body.querySelector('.wsteps li:last-child, .answerbox'));
  }
  const strip = (h) => String(h).replace(/\[\[[a-z]+\|([^\]]+)\]\]/g, '$1').replace(/\[\[([a-z]+)\]\]/g, '$1').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  // ---- a look's short question
  function quiz(id, k) {
    const s = S_(), q = s.quiz?.find((x) => x.id === id); if (!q) return;
    const pr = prog(cur.part.id); (pr.quiz ||= {})[id] = k;
    if (k !== q.answer) (pr.missed ||= {})['quiz:' + id] = (pr.missed['quiz:' + id] || 0) + 1;
    store.save(); live.textContent = `${k === q.answer ? 'Yes.' : 'Not quite.'} ${strip(q.choices[k][1])}`;
    draw(); focusQuiet(body.querySelector(`[data-quiz="${id}"][data-qk="${k}"]`));
  }
  // ---- a number problem
  const numOf = (v) => { const t = String(v ?? '').trim().replace(/[°\s]|kt|min|gal|nm/gi, '').replace(',', '.'); if (!t) return null; const x = Number(t); return Number.isFinite(x) ? x : NaN; };
  function readCalc() {
    for (const el of body.querySelectorAll('[data-cin]')) cur.calcIn[el.dataset.cin] = el.value;
    const p = cur.prob, inp = {}; let bad = false;
    for (const f of p.fields) {
      let raw = String(cur.calcIn[f.k] ?? '').trim(), sideTyped = null;
      if (f.side) { const m = raw.match(/^([LR])?\s*([-+]?[\d.,]+)\s*([LR])?$/i); if (m) { sideTyped = (m[1] || m[3] || '').toUpperCase() || null; raw = m[2]; } }
      let v = numOf(raw); if (Number.isNaN(v)) { bad = true; v = null; }
      if (v != null && f.deg) { if (v === 0) v = 360; if (v < 0 || v > 360) { bad = true; v = null; } }
      if (v != null && f.side) { const sd = sideTyped || cur.calcIn.wcaSide || (v < 0 ? 'L' : null); if (sideTyped) cur.calcIn.wcaSide = sideTyped; v = Math.abs(v); if (v > 0.4 && !sd) { inp.__noSide = true; } v = sd === 'L' ? -v : v; }
      inp[f.k] = v;
    }
    return { inp, bad };
  }
  function calcCheck() {
    const s = S_(); if (s.kind !== 'calc') return;
    const pr = prog(cur.part.id), p = cur.prob, { inp, bad } = readCalc();
    if (inp.__noSide) { cur.notes = { ok: {}, notes: [{ kind: 'side', say: 'Pick the side of the wind correction: L (left, subtract) or R (right, add).' }] }; draw(); focusQuiet(body.querySelector('[data-side]')); return; }
    if (bad) { cur.notes = { ok: {}, notes: [{ kind: 'format', say: 'Write numbers only, like 287 or 4.6. Directions go from 001 to 360.' }] }; draw(); return; }
    const J = p.check(inp); cur.tries++;
    if (J.right) {
      const was = pr[s.mode] || {};
      pr[s.mode] = { right: true, tries: cur.tries, seed: p.seed, inp: { ...cur.calcIn }, n: s.mode === 'own' ? (was.n ?? (was.right ? 1 : 0)) + 1 : 1 };
      if (s.mode === 'own') pr.ownSeedDone = p.seed;
      cur.notes = null; store.save();
      live.textContent = `Right. ${strip(p.explain)}${p.trap ? ' ' + strip(p.trap) : ''}`;
      ctx.done?.(cur.part, s, pr);
    } else {
      cur.notes = J; const m = pr.missed ||= {}; for (const q of J.notes) if (q.kind !== 'blank' && q.kind !== 'follows') m[q.kind] = (m[q.kind] || 0) + 1;
      store.save(); live.textContent = 'Not quite. ' + J.notes.map((q) => q.say).join(' ');
    }
    applyCalcTool(); draw(); focusQuiet(body.querySelector('.qresult') || body.querySelector('[data-primary]')); reveal(body.querySelector('.qresult'));
  }
  const applyCalcTool = () => { const s = S_(); if (s.kind === 'calc') ctx.tools?.step(cur.part, s, calcTool(s, prog(cur.part.id)), { animate: true }); };
  function calcAnother() {
    const s = S_(), pr = prog(cur.part.id); let k = newSeed(); if (k === pr.ownSeed) k = newSeed();
    pr.ownSeed = k; store.save(); cur.prob = s.gen(k); cur.calcIn = {}; cur.notes = null; cur.tries = 0; cur.showMe = false; cur.clues = 0;
    if (cur.prob.scene) ctx.scene({ ...cur.prob.scene, plotter: null }); applyCalcTool(); draw(); focusQuiet(body.querySelector('h2'));
    live.textContent = 'A new problem. ' + cur.prob.facts.map(([a, b]) => `${a}: ${strip(b)}.`).join(' ');
  }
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
    if (S_().kind === 'calc') { cur.showMe = true; live.textContent = 'Worked out: ' + strip(cur.prob.explain); draw(); reveal(body.querySelector('.answerbox')); return; }
    const s = S_(), L = legOf(s, prog(cur.part.id)), to = plotterOn(L, 'cross');
    if (!ctx.plotter.state.open) ctx.plotter.open({ hole: [to.hole[0] - 3, to.hole[1] - 2], brg: to.brg + 20 });
    ctx.plotter.animateTo(to); cur.showMe = true;
    live.textContent = `The plotter is on the meridian nearest the middle. True course ${d3(L.tc)} degrees true, ${L.nm.toFixed(1)} nautical miles.`;
    draw();
  }
  function another() {
    if (S_().kind === 'calc') return calcAnother();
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
    const L = s.kind === 'calc' && cur.prob?.leg ? cur.prob.leg : legOf(s, prog(cur.part.id));
    // starts beside the line, turned a little: placing it is the student's job
    const at = s.scene?.plotter && s.leg === 'practice' ? s.scene.plotter : { hole: [L.mid[0] + 3.5, L.mid[1] - 4.5], brg: (L.grid + 35) % 360 };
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
  function realCheck() { const s = S_(), pr = prog(cur.part.id); if (cur.picked == null) return; pr.real = { pick: cur.picked, right: cur.picked === s.answer }; store.save(); if (s.scene.chart?.feature) ctx.highlight(s.scene.chart.feature, { fly: true }); live.textContent = pr.real.right ? 'Right.' : 'Not quite.'; draw(); reveal(body.querySelector('.qresult')); focusQuiet(body.querySelector('[data-primary]')); }
  body.addEventListener('click', (e) => {
    if (ctx.mode() !== 'study' || !cur.part) return;
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.a && cur.act) { cur.act.click?.(b, e); return; }
    if (b.dataset.go != null) return go(+b.dataset.go);
    if (b.dataset.choice != null) { cur.picked = +b.dataset.choice; draw(); focusQuiet(body.querySelector(`[data-choice="${b.dataset.choice}"]`)); return; }
    if (b.dataset.see) return see(b.dataset.see);
    if (b.dataset.quiz) return quiz(b.dataset.quiz, +b.dataset.qk);
    if (b.dataset.side) { cur.calcIn.wcaSide = b.dataset.side; for (const el of body.querySelectorAll('[data-cin]')) cur.calcIn[el.dataset.cin] = el.value; draw(); focusQuiet(body.querySelector(`[data-side="${b.dataset.side}"]`)); return; }
    if (b.dataset.up != null) return move(+b.dataset.up, -1);
    if (b.dataset.down != null) return move(+b.dataset.down, 1);
    const pr = prog(cur.part.id);
    ({ next: () => go(cur.step + 1), back: () => go(cur.step - 1), more, check, clue, another, showme: showMe, plotter: togglePlotter,
      reveal: reveal_, replay: () => { ctx.scene(merge(S_().scene, S_().reveal)); if (S_().revealTool) ctx.tools?.step(cur.part, S_(), S_().revealTool, { animate: true }); ctx.showWorld?.(); },
      calccheck: calcCheck, e6bstep: () => ctx.tools?.openE6B?.(S_().tool.e6b), cockpit: () => { ctx.tools?.toggleCompass?.(); draw(); }, e6b: () => ctx.tools?.openE6B?.(), navlog: () => ctx.tools?.openNavlog?.(),
      rankcheck: rankCheck, unrank: () => { pr.rank.checked = false; store.save(); draw(); },
      realcheck: realCheck, unreal: () => { delete pr.real; cur.picked = null; store.save(); draw(); },
      model: () => { pr.oral = { ...(pr.oral || {}), text: body.querySelector('#oral')?.value || '', shown: true }; store.save(); draw(); reveal(body.querySelector('.model')); focusQuiet(body.querySelector('.model input')); },
    })[b.dataset.act]?.();
  });
  body.addEventListener('change', (e) => {
    if (!cur.part) return; const t = e.target, pr = prog(cur.part.id);
    if (t.dataset.pick) { if (t.checked) cur.picks.add(t.dataset.pick); else cur.picks.delete(t.dataset.pick); }
    if (t.dataset.pick1) { cur.pick = t.dataset.pick1; const r = body.querySelector('[data-act="reveal"]'); if (r) r.disabled = false; body.querySelectorAll('.pick1 label').forEach((l) => l.classList.toggle('on', l.contains(t))); }
    if (t.dataset.said != null) { const o = pr.oral ||= {}; const set = new Set(o.said || []); if (t.checked) set.add(+t.dataset.said); else set.delete(+t.dataset.said); o.said = [...set]; store.save(); }
  });
  body.addEventListener('input', (e) => {
    if (!cur.part) return; const t = e.target;
    if (t.id === 'oral') { const pr = prog(cur.part.id); (pr.oral ||= {}).text = t.value; dirty = true; }
    if (t.id === 'm-tc' || t.id === 'm-nm') cur.input[t.id === 'm-tc' ? 'tc' : 'nm'] = t.value;
    if (t.dataset.cin) cur.calcIn[t.dataset.cin] = t.value;
  });
  body.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.target.id === 'm-tc' || e.target.id === 'm-nm')) { e.preventDefault(); check(); } if (e.key === 'Enter' && e.target.dataset?.cin) { e.preventDefault(); calcCheck(); } });
  wireTerms(body, { live });

  // a symbol picked on the chart or in 3D: the "find three" look counts it
  function feature(id) {
    if (!cur.part || ctx.mode() !== 'study') return;
    if (cur.act?.feature?.(id)) return;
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
    if (cur.act?.key?.(e)) return true;
    if (s.kind === 'real' && !prog(cur.part.id).real) { const k = e.key.toLowerCase(), pos = ['1', '2', '3'].indexOf(k) >= 0 ? +k - 1 : ['a', 'b', 'c'].indexOf(k);
      if (pos >= 0) { const b = body.querySelector(`.choices-q button[data-k="${pos}"]`); if (b) { b.click(); return true; } } }
    if (e.key === 'Enter') { const b = body.querySelector('[data-primary]'); if (b && !b.disabled) { b.click(); return true; } }
    return false;
  }
  const state = () => { if (!cur.part) return { home: true }; const s = S_(), pr = prog(cur.part.id); return { part: cur.part.id, step: cur.step, steps: cur.part.steps.length, kind: s.kind, name: s.name, mode: s.mode || null, shown: cur.shown, clues: cur.clues, tries: cur.tries, notes: cur.notes ? cur.notes.notes.map((q) => q.kind) : null, found: cur.found.slice(), order: cur.order ? cur.order.slice() : null, pick: cur.pick, saved: JSON.parse(JSON.stringify(pr)), leg: s.kind === 'measure' ? (({ a, b, tc, nm, sm, name }) => ({ a, b, tc, nm, sm, name }))(legOf(s, pr)) : null,
    act: cur.act ? cur.act.state?.() || {} : null,
    calc: s.kind === 'calc' ? { seed: cur.prob.seed, kind: cur.prob.kind, fields: cur.prob.fields.map((f) => f.k), answer: { ...cur.prob.answer }, input: { ...cur.calcIn }, right: isRight(s, pr), ok: cur.notes ? { ...cur.notes.ok } : null } : null }; };
  return { home, open, key, state, feature, stop: stopAct, get act() { return cur.act; }, on3d: () => { if (cur.part) cur.act?.on3d?.(); }, calcCheck, redraw: () => { if (cur.part) draw(); }, quiz, isDone: (id) => { const P = partOf(id); return P ? isDone(P, prog(P.id)) : false; }, doneOf: (id) => { const P = partOf(id); return P ? doneOf(P, prog(P.id)) : null; }, next: () => go(cur.step + 1), back: () => go(cur.step - 1), go, more, check, clue, another, showMe, togglePlotter, reveal: reveal_, rankCheck, move, see, get part() { return cur.part; }, plotterOn, PARTS, leg: mkLeg };
}
