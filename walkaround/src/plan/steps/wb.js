// Step 7, Weight and balance: the showcase. Four parts, one tab each:
//   #/7/learn  the balance beam, the envelope and the fuel-burn line, one idea at a time
//   #/7/load   drag the pilot, passengers, bags and fuel into the 3D airplane; the table fills in and the CG dot moves live
//   #/7/work   the worksheet on your own loading, graded with carry-forward (total weight, moment, CG, takeoff and landing)
//   #/7/fix    four out-of-limits loadings to fix with the fewest changes
// Every number is the FAA sample airplane's (testing supplement Figures 32 and 33). The 3D Cessna 172 is only a stage.
import { esc, fmt, lesson, lessonHead, fact, kindTag, mcq, feedback, results, tabs, factCites, reduced } from '../ui.js';
import { hintLadder, wireHints, costSpan, fillCost } from '../hints.js';
import { envelopeSVG, playBurn, beamSVG, loadTable, verdict } from '../wbviz.js';
import { wbResult } from '../expect.js';
import { wbSpec } from '../wbspec.js';
import { gradeChain } from '../grade.js';
import { checkEnvelope } from '../calc.js';
import { gl } from '../glossary.js';
import { toLoad, copyL, emptyL, changes, status, solve, SEATS, SEAT_NAME } from '../fixit.js';

const SUBS = ['learn', 'load', 'work', 'fix'];
const NAMES = { learn: 'Learn', load: 'Load the airplane', work: 'Work it yourself', fix: 'Fix it' };
const ICON = {
  person: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7.5" r="4" fill="currentColor"/><path d="M4 21c.6-4.6 3.8-7.2 8-7.2s7.4 2.6 8 7.2z" fill="currentColor"/></svg>',
  pilot: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.6" fill="currentColor"/><path d="M6.6 7.3c.4-3 2.7-4.8 5.4-4.8s5 1.8 5.4 4.8" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="5.2" y="6.6" width="2.2" height="3.6" rx="1" fill="currentColor"/><rect x="16.6" y="6.6" width="2.2" height="3.6" rx="1" fill="currentColor"/><path d="M4.5 21c.6-4.4 3.6-6.9 7.5-6.9s6.9 2.5 7.5 6.9z" fill="currentColor"/></svg>',
  bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="7.5" width="17" height="12.5" rx="2.5" fill="currentColor"/><path d="M8.5 7.5V5.2c0-1 .8-1.7 1.7-1.7h3.6c1 0 1.7.8 1.7 1.7v2.3" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  fuel: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V5.5C5 4.1 6.1 3 7.5 3h5C13.9 3 15 4.1 15 5.5V21z" fill="currentColor"/><path d="M15 9h2.2c.9 0 1.6.7 1.6 1.6v6.2a1.6 1.6 0 0 0 3.2 0V8.5L19 5.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><rect x="7" y="5.5" width="6" height="4.5" rx="1" fill="#0c1925"/></svg>',
  lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
};

let W3M = null;           // the 3D module, once loaded
let W3 = null;            // its driver while a 3D part is on screen
let w3load = null;

export function render(host, ctx) {
  let alive = true, sub = '';
  const draw = () => {
    const st = ctx.store.step(7);
    sub = SUBS.includes(ctx.sub) ? ctx.sub : st.learnSeen ? 'load' : 'learn';
    const is3d = sub === 'load' || sub === 'fix';
    if (!is3d) { W3M?.unmount(); W3 = null; }
    host.scrollTop = 0;
    (is3d ? draw3d : drawFlat)(host, ctx, sub, () => alive);
  };
  draw();
  return { sub: (s, c) => { ctx = c; draw(); }, leave: () => { alive = false; W3M?.unmount(); W3 = null; } };
}
const tabBar = (ctx, sub) => {
  const st = ctx.store.step(7), fx = st.fix || {}, all = ctx.D.scenario.fixIt.challenges;
  return tabs(7, [
    { id: 'learn', label: NAMES.learn, done: !!st.learnSeen },
    { id: 'load', label: NAMES.load, done: !!st.loadDone },
    { id: 'work', label: NAMES.work, done: !!st.done },
    { id: 'fix', label: `${NAMES.fix} ${all.filter((c) => fx[c.id]?.solved).length}/${all.length}`, done: all.every((c) => fx[c.id]?.solved) },
  ], sub);
};
const sampleTag = (ac) => `<p class="sample">${kindTag('guidance')} <b>${esc(ac.name)}.</b> ${esc(ac.label.replace(/^Sample training aircraft:\s*/, ''))}</p>`;

// ---------------------------------------------------------------- the practice trip as a loading set-up
function practiceDef(D) {
  const ms = D.scenario.mission;
  return { people: ms.people.map((p) => ({ ...p, role: p.seat === 'pilot' ? 'pilot' : undefined })), bags: ms.bags, burnGal: D.scenario.fixIt.burnGal, minMainGal: D.scenario.fixIt.minMainGal };
}
const plannedL = (D) => { const sc = D.scenario, L = { seat: {}, bag: {}, fuel: { ...sc.load.fuel } }; for (const [s, o] of Object.entries(sc.load.seats)) L.seat[o.who] = s; for (const b of sc.load.bags) L.bag[b.id] = b.at === 'baggage' ? 'baggage' : 'off'; for (const p of sc.mission.people) L.seat[p.id] ||= 'off'; return L; };
const fixDef = (D, c) => ({ ...c, burnGal: D.scenario.fixIt.burnGal, minMainGal: c.minMainGal === undefined ? D.scenario.fixIt.minMainGal : c.minMainGal });

// ================================================================ the flat parts: Learn, Work it
function drawFlat(host, ctx, sub) {
  const { D } = ctx, ac = D.aircraft;
  host.innerHTML = `<div class="page wb">
    <p class="kicker">Step 7 of 10</p><h2 class="step">Weight and balance</h2>
    <p class="lede">${sub === 'learn' ? 'Three people, three bags and the fuel go into an airplane that has a weight limit and a balance range. Learn the three ideas here, then load the airplane yourself.' : 'Your own loading, on paper. Fill every cell; a wrong cell shows what was expected, the likely slip, and the lesson. A right answer from your own earlier numbers counts.'}</p>
    ${tabBar(ctx, sub)}
    ${sampleTag(ac)}
    <div id="part"></div>
  </div>`;
  const part = host.querySelector('#part');
  if (sub === 'learn') learn(part, ctx); else work(part, ctx);
}

// ---------------------------------------------------------------- Learn
function learn(el, ctx) {
  const { D } = ctx, ac = D.aircraft, S = ac.stations, plan = wbResult(ac, D.scenario.load, D.scenario.fixIt.burnGal);
  const arms = [['Empty airplane', ac.empty.moment / ac.empty.weight, 'Figure 32: empty weight 2,015 lb, moment/100 1,554'], [S.fuelMain.name, S.fuelMain.arm, `${S.fuelMain.maxGal} gal usable`], [S.front.name, S.front.arm, 'pilot and front passenger'], [S.fuelAux.name, S.fuelAux.arm, `${S.fuelAux.maxGal} gal`], [S.rear.name, S.rear.arm, ''], [S.baggage.name, S.baggage.arm, '']];
  const planItems = [{ k: 'empty', name: 'Empty airplane', weight: ac.empty.weight, arm: ac.empty.moment / ac.empty.weight, cls: 'empty', on: true }, ...plan.rows.filter((r) => r.id !== 'empty').map((r) => ({ k: r.id, name: r.name, weight: r.weight, arm: r.arm, cls: r.fuel ? 'fuel' : r.id === 'baggage' ? 'bag' : 'person', on: true }))];
  el.innerHTML = `
    ${lesson('wb-learn-moment', `<div class="learn2"><div>
      <p>${fact('wb-terms')}</p>
      <p class="small">Terms: ${gl('datum')} · ${gl('arm')} · ${gl('moment')} · ${gl('cg', 'CG')} · ${gl('useful-load')}</p>
      <div class="card beamcard"><div id="beam1"></div>
        <label class="slide" for="box-arm">Slide a 100 lb box along the airplane: arm <output id="box-arm-o">121</output> in</label>
        <input type="range" id="box-arm" min="70" max="145" step="1" value="121">
        <p class="readout" aria-live="polite" id="box-ro"></p></div></div>
      <div><table class="lt arms"><caption>${esc(ac.name)}: arms (Figure 32)</caption><thead><tr><th scope="col">Station</th><th scope="col">Arm <small>in</small></th></tr></thead><tbody>${arms.map(([n, a, x]) => `<tr><th scope="row">${esc(n)}${x ? `<small>${esc(x)}</small>` : ''}</th><td>${fmt(a, n === 'Empty airplane' ? 2 : 0)}</td></tr>`).join('')}</tbody></table>
      <p class="small">${fact('akts-wb-tables', { short: true })} ${factCites(['akts-wb-tables'])}</p></div></div>`)}
    ${lesson('wb-learn-cg', `<p>${fact('wb-compute')}</p>
      <div class="card beamcard"><div id="beam2"></div>
        <fieldset class="toggles"><legend>The planned loading: switch items on and off</legend>${planItems.map((it) => `<label><input type="checkbox" data-k="${it.k}" ${it.on ? 'checked' : ''} ${it.k === 'empty' ? 'disabled' : ''}><span>${esc(it.name)} <b>${fmt(it.weight)} lb</b> at ${fmt(it.arm, it.k === 'empty' ? 2 : 0)} in</span></label>`).join('')}</fieldset>
        <p class="readout" id="cg-ro" aria-live="polite"></p></div>`)}
    ${lesson('wb-learn-limits', `<div class="learn2"><div class="card envcard">${envelopeSVG(ac, { pts: [{ key: 'to', weight: plan.takeoff.weight, cg: plan.takeoff.cg, ok: plan.takeoff.ok, label: 'Planned takeoff' }], band: plan.takeoff.weight, id: 'env-l', title: 'The sample airplane’s CG envelope', desc: `The planned takeoff, ${fmt(plan.takeoff.weight)} lb at ${fmt(plan.takeoff.cg, 2)} in, is inside the envelope.` })}
        <p class="figcap">The green shape is every weight and CG the airplane may fly at: the forward limit on the left, the aft limit on the right, the maximum weight across the top. The bar is the range of CG allowed at the planned weight.</p></div>
      <div><table class="lt"><caption>Limits printed in Figure 32</caption><thead><tr><th scope="col">Weight</th><th scope="col">Forward</th><th scope="col">Aft</th></tr></thead><tbody>${ac.envelope.printed.map((p) => `<tr><th scope="row">${esc(p.weight)}</th><td>${fmt(p.fwd, 1)}</td><td>${fmt(p.aft, 1)}</td></tr>`).join('')}</tbody></table>
      <p class="small">${esc(ac.envelope.how)}</p>
      <p>${fact('wb-adverse')}</p><p class="small">${fact('wb-91-9')}</p></div></div>`)}
    ${lesson('wb-learn-fuel', `<div class="card fuelcard"><div class="fgauge" aria-hidden="true"><i id="fg-fill"></i></div>
      <div><label class="slide" for="fuel-g">Fuel aboard: <output id="fuel-o">44</output> gal</label><input type="range" id="fuel-g" min="0" max="${S.fuelMain.maxGal + S.fuelAux.maxGal}" value="44">
      <p class="readout" id="fuel-ro" aria-live="polite"></p><p>${fact('lb-per-gal')}</p></div></div>`)}
    ${lesson('wb-learn-landing', `<div class="learn2"><div class="card envcard">${envelopeSVG(ac, { pts: [{ key: 'to', weight: plan.takeoff.weight, cg: plan.takeoff.cg, ok: plan.takeoff.ok, label: 'Takeoff' }, { key: 'ld', weight: plan.landing.weight, cg: plan.landing.cg, ok: plan.landing.ok, label: 'Landing', hollow: true }], burn: ['to', 'ld'], id: 'env-b', title: 'The fuel-burn line', desc: `Burning ${fmt(plan.burnGal, 1)} gal moves the planned loading from ${fmt(plan.takeoff.weight)} lb at ${fmt(plan.takeoff.cg, 2)} in to ${fmt(plan.landing.weight)} lb at ${fmt(plan.landing.cg, 2)} in.` })}
        <button type="button" class="btn ghost playb" id="play-b">▶ Burn the fuel</button></div>
      <div><p>${fact('fuel-only-change')}</p><p>${fact('wb-fuel-near-cg')}</p>
      <p>On this trip about ${fmt(plan.burnGal, 1)} gal (${fmt(plan.burnGal * 6)} lb) burns from the main tanks, whose ${gl('arm')} (${S.fuelMain.arm} in) is forward of the CG, so the CG moves a little aft as the airplane gets lighter: ${fmt(plan.takeoff.cg, 2)} in at takeoff, ${fmt(plan.landing.cg, 2)} in at landing. Both have to be inside the envelope.</p>
      <p class="small">${fact('wb-ramp')}</p><p class="small">${fact('acs-wb', { short: true })} ${factCites(['acs-wb'])}</p></div></div>`)}
    <div class="next"><a class="btn ghost" href="#/2">‹ Step 2</a><a class="btn" href="#/7/load">Load the airplane ›</a></div>`;
  // the 100 lb box
  const box = el.querySelector('#box-arm'), drawBox = () => {
    const a = +box.value; el.querySelector('#box-arm-o').textContent = a;
    el.querySelector('#beam1').innerHTML = beamSVG(ac, [{ name: 'Box', weight: 100, arm: a, cls: 'box' }], { id: 'beam-1', h: 150, bare: true });
    el.querySelector('#box-ro').innerHTML = `Moment = weight × arm = 100 lb × ${a} in = <b>${fmt(100 * a)} lb-in</b>. The farther aft, the bigger the moment.`;
  };
  box.addEventListener('input', drawBox); drawBox();
  // the planned loading on the beam
  const drawBeam = () => {
    const on = planItems.filter((it) => it.k === 'empty' || el.querySelector(`[data-k="${it.k}"]`).checked);
    el.querySelector('#beam2').innerHTML = beamSVG(ac, on, { id: 'beam-2' });
    const W = on.reduce((s, i) => s + i.weight, 0), Mo = on.reduce((s, i) => s + i.weight * i.arm, 0), cg = Mo / W, chk = checkEnvelope(ac.envelope, W, cg);
    el.querySelector('#cg-ro').innerHTML = `Total ${fmt(W)} lb, total moment ${fmt(Mo)} lb-in. CG = ${fmt(Mo)} ÷ ${fmt(W)} = <b>${fmt(cg, 2)} in</b>. ${esc(verdict(chk, W, cg))}`;
  };
  el.querySelectorAll('.toggles input').forEach((i) => i.addEventListener('change', drawBeam)); drawBeam();
  // fuel is weight
  const fg = el.querySelector('#fuel-g'), drawFuel = () => {
    const g = +fg.value, lb = g * ac.lbPerGal, sam = D.scenario.mission.people.find((p) => p.id === 'sam');
    el.querySelector('#fuel-o').textContent = g; el.querySelector('#fg-fill').style.height = `${(g / +fg.max) * 100}%`;
    el.querySelector('#fuel-ro').innerHTML = `${g} gal × ${ac.lbPerGal} lb = <b>${fmt(lb)} lb</b>${sam ? (lb > sam.weight ? `: more than ${esc(sam.name)} (${sam.weight} lb).` : `: less than ${esc(sam.name)} (${sam.weight} lb).`) : '.'}`;
  };
  fg.addEventListener('input', drawFuel); drawFuel();
  el.querySelector('#play-b').addEventListener('click', () => playBurn(el.querySelector('#env-b'), ac, plan.takeoff, plan.landing));
  ctx.store.setStep(7, { learnSeen: ctx.store.step(7).learnSeen || Date.now() });
}

// ---------------------------------------------------------------- Work it yourself (the graded worksheet)
function workLoad(ctx) {
  const st = ctx.store.step(7), def = practiceDef(ctx.D);
  if (st.load && st.loadDone) return { load: toLoad(def, st.load), own: true };
  return { load: { ...ctx.D.scenario.load, burnGal: def.burnGal }, own: false };
}
function work(el, ctx) {
  const { D } = ctx, ac = D.aircraft, { load, own } = workLoad(ctx), spec = wbSpec(ac, load), st = ctx.store.step(7);
  const saved = (st.work && st.work.key === keyOf(load)) ? st.work : { key: keyOf(load), entries: {} };
  const F = Object.fromEntries(spec.fields.map((f) => [f.id, f]));
  const truthV = {}; for (const f of spec.fields) truthV[f.id] = f.compute(truthV);
  const cell = (id, { cls = '' } = {}) => {
    const f = F[id]; if (!f) return '<td></td>';
    if (f.given) return `<td class="given ${cls}">${fmt(truthV[id], f.kind === 'fuel' ? 1 : 0)}</td>`;
    return `<td class="in ${cls}"><input id="ws-${id}" data-f="${id}" inputmode="decimal" autocomplete="off" aria-label="${esc(f.label)}" value="${esc(saved.entries[id] ?? '')}"><span class="mk" aria-hidden="true"></span></td>`;
  };
  const yn = (id) => { const f = F[id]; return `<fieldset class="yn" data-f="${id}"><legend>${esc(f.label)}</legend>${['yes', 'no'].map((v) => `<label><input type="radio" name="ws-${id}" id="ws-${id}-${v}" value="${v}" ${saved.entries[id] === v ? 'checked' : ''}><span>${v === 'yes' ? 'Yes' : 'No'}</span></label>`).join('')}<span class="mk" aria-hidden="true"></span></fieldset>`; };
  el.innerHTML = lesson('wb-work', `
    <p>${own ? 'This is the loading you made in <a href="#/7/load">Load the airplane</a>.' : 'You haven’t finished <a href="#/7/load">loading the airplane</a> yet, so this uses the planned loading: Maya in the front seat, Sam behind you, all three bags in the baggage area, main tanks full.'} Arms are from Figure 32. Use weight × arm (or the FAA’s moment tables × 100). Fuel weighs ${ac.lbPerGal} lb a gallon.</p>
    <div class="ws paper">
      <table class="wst"><caption class="sr">Weight and balance worksheet</caption>
        <thead><tr><th scope="col">Item</th><th scope="col">Weight <small>lb</small></th><th scope="col">Arm <small>in</small></th><th scope="col">Moment <small>lb-in</small></th></tr></thead>
        <tbody>${spec.rows.map((r) => `<tr><th scope="row">${esc(r.name)}${r.gal != null ? ` <small>${fmt(r.gal)} gal</small>` : ''}</th>${cell('w_' + r.id)}<td class="given">${fmt(r.arm, r.id === 'empty' ? 2 : 0)}</td>${cell('m_' + r.id)}</tr>`).join('')}</tbody>
        <tbody class="tots"><tr><th scope="row">Takeoff totals</th>${cell('w_total')}<td></td>${cell('m_total')}</tr>
        <tr class="cgrow"><th scope="row">CG at takeoff <small>total moment ÷ total weight, in</small></th><td></td>${cell('cg')}<td></td></tr></tbody>
      </table>
      ${yn('ok_takeoff')}
      <h4>Landing</h4>
      <table class="wst land"><thead><tr><th scope="col"></th><th scope="col">Weight <small>lb</small></th><th scope="col">Arm <small>in</small></th><th scope="col">Moment <small>lb-in</small></th></tr></thead>
        <tbody><tr><th scope="row">Fuel burned <small>${fmt(truthV.burn_gal, 1)} gal, from the main tanks</small></th>${cell('burn_lb')}<td class="given">${ac.stations.fuelMain.arm}</td><td class="given muted">(weight × arm)</td></tr>
        <tr><th scope="row">Landing totals</th>${cell('w_land')}<td></td>${cell('m_land')}</tr>
        <tr class="cgrow"><th scope="row">CG at landing <small>landing moment ÷ landing weight, in</small></th><td></td>${cell('cg_land')}<td></td></tr></tbody></table>
      ${yn('ok_landing')}
    </div>
    <div class="wsact"><button type="button" class="btn" id="ws-check">Check my worksheet</button><button type="button" class="btn ghost" id="ws-clear">Clear</button><span class="score" id="ws-score" aria-live="polite"></span>${costSpan(7)}</div>
    ${hintLadder(7)}
    <div id="ws-res"></div>`);
  const save = () => { const entries = {}; el.querySelectorAll('[data-f]').forEach((x) => { if (x.tagName === 'INPUT') { if (x.value.trim() !== '') entries[x.dataset.f] = x.value.trim(); } else { const c = x.querySelector('input:checked'); if (c) entries[x.dataset.f] = c.value; } }); ctx.store.setStep(7, { work: { ...(ctx.store.step(7).work || {}), key: keyOf(load), entries } }); return entries; };
  el.querySelectorAll('input').forEach((i) => i.addEventListener('input', save));
  el.querySelectorAll('input[type=radio]').forEach((i) => i.addEventListener('change', save));
  const check = (announce = true) => {
    const entries = save(), g = gradeChain(spec, entries, D.tolerances, {});
    const fmtv = (v, r) => (v == null || v === '' ? '' : F[r.id]?.kind === 'choice' ? String(v) : F[r.id]?.kind === 'cg' ? fmt(Number(String(v).replace(/,/g, '')), 2) : fmt(Number(String(v).replace(/,/g, '')), F[r.id]?.kind === 'fuel' ? 1 : 0));
    for (const r of g.results) { const box = el.querySelector(`[data-f="${r.id}"]`); const td = box?.tagName === 'INPUT' ? box.closest('td') : box; if (!td) continue; td.classList.toggle('ok', r.ok); td.classList.toggle('no', !r.ok); td.querySelector('.mk').textContent = r.ok ? '✓' : '✗'; }
    const blanks = g.results.filter((r) => r.blank).length;
    el.querySelector('#ws-score').textContent = `${g.score.right} of ${g.score.total} right${blanks ? `, ${blanks} blank` : ''}.`;
    const hc = el.querySelector('[data-hc="7"]'); if (hc) { hc.dataset.r = g.score.right; hc.dataset.t = g.score.total; fillCost(el, 7, ctx.store); }
    const ent = (id) => Number(String(entries[id] ?? '').replace(/,/g, ''));
    const mineTo = { key: 'mto', weight: ent('w_total'), cg: ent('cg'), ok: entries.ok_takeoff === 'yes', label: 'Yours', hollow: true };
    const to = { weight: truthV.w_total, cg: truthV.cg }, ld = { weight: truthV.w_land, cg: truthV.cg_land };
    el.querySelector('#ws-res').innerHTML = `<div class="learn2"><div>${results(g, fmtv)}</div><div class="card envcard">${envelopeSVG(ac, { pts: [{ key: 'to', ...to, ok: checkEnvelope(ac.envelope, to.weight, to.cg).ok, label: 'Takeoff' }, { key: 'ld', ...ld, ok: checkEnvelope(ac.envelope, ld.weight, ld.cg).ok, hollow: true }, ...(Number.isFinite(mineTo.weight) && Number.isFinite(mineTo.cg) && (Math.abs(mineTo.cg - to.cg) > 0.2 || Math.abs(mineTo.weight - to.weight) > 5) ? [mineTo] : [])], burn: ['to', 'ld'], id: 'env-w', title: 'Your answer on the envelope', desc: 'The correct takeoff and landing points, joined by the fuel-burn line; a hollow point marks your own takeoff numbers when they differ.' })}<p class="figcap">Filled dot: the correct takeoff. Ring: landing. The line between them is the fuel burn.</p></div></div>`;
    if (announce) el.querySelector('#ws-res').querySelector('.res')?.setAttribute('tabindex', '-1');
    ctx.store.setStep(7, { work: { ...(ctx.store.step(7).work || {}), key: keyOf(load), entries, checked: Date.now(), score: g.score } });
    if (!blanks && !ctx.store.step(7).done) ctx.done({ score: g.score });
    else ctx.redrawRail();
  };
  wireHints(el, 7, ctx);
  el.querySelector('#ws-check').addEventListener('click', () => { check(); el.querySelector('#ws-res .res')?.focus({ preventScroll: false }); });
  el.querySelector('#ws-clear').addEventListener('click', () => { el.querySelectorAll('input[data-f]').forEach((i) => { i.value = ''; }); el.querySelectorAll('input[type=radio]').forEach((i) => { i.checked = false; }); el.querySelectorAll('.ok,.no').forEach((x) => x.classList.remove('ok', 'no')); el.querySelectorAll('.mk').forEach((m) => { m.textContent = ''; }); el.querySelector('#ws-res').innerHTML = ''; el.querySelector('#ws-score').textContent = ''; save(); });
  if (saved.checked) check(false);
}
const keyOf = (load) => JSON.stringify([load.seats, load.bags.filter((b) => b.at === 'baggage').map((b) => b.id), load.fuel, load.burnGal]);

// ================================================================ the 3D parts: Load, Fix it
function draw3d(host, ctx, sub, alive) {
  const { D } = ctx, ac = D.aircraft, st = ctx.store.step(7);
  const fx = sub === 'fix';
  const chs = D.scenario.fixIt.challenges, fxs = st.fix || {};
  const cur = fx ? (chs.find((c) => c.id === st.fixCur) || chs.find((c) => !fxs[c.id]?.solved) || chs[0]) : null;
  const def = fx ? fixDef(D, cur) : practiceDef(D);
  const start = fx ? cur.start : null;
  let L = fx ? copyL(fxs[cur.id]?.L || cur.start) : (st.load ? copyL(st.load) : emptyL(def));
  host.innerHTML = `<div class="wb3d ${fx ? 'fixmode' : ''}">
    <div class="wbhead"><p class="kicker">Step 7 of 10 · Weight and balance</p><h2 class="step">${fx ? 'Fix it' : 'Load the airplane'}</h2>${tabBar(ctx, sub)}</div>
    <div id="wbfree">
      <div class="viewbtns" role="group" aria-label="Camera"><button type="button" data-v="side" aria-pressed="true">Side cutaway</button><button type="button" data-v="cabin" aria-pressed="false">Cabin</button><button type="button" data-v="exterior" aria-pressed="false">Outside</button></div>
      <p class="stagetag">The 3D Cessna 172 is only a stage. Every number is the ${esc(ac.name.toLowerCase())}’s (FAA-CT-8080-2H, Figures 32 and 33).</p>
      <p class="loading3d" id="ld3d" role="status">Loading the 3D airplane…</p>
      <p class="dropmsg" id="dropmsg" role="status" aria-live="polite"></p>
    </div>
    <div class="tray" id="tray" data-drop="off" aria-label="${fx ? 'People and bags in this challenge' : 'People, bags and fuel to load'}"></div>
    <aside id="panel" class="card" aria-label="${fx ? 'The challenge and its numbers' : 'The loading, its table and the envelope'}"></aside>
  </div>`;
  const $ = (s) => host.querySelector(s), tray = $('#tray'), panel = $('#panel'), msg = $('#dropmsg');
  let say = (t) => { msg.textContent = t; msg.classList.toggle('on', !!t); clearTimeout(say.t); if (t) say.t = setTimeout(() => { msg.textContent = ''; msg.classList.remove('on'); }, 4200); };

  // ---------------------------------------------------------------- the tray: people and bags as chips
  const where = (kind, item) => {
    const lock = item.lock ? 'disabled' : '';
    const opts = kind === 'person' ? (item.role === 'pilot' ? [['off', 'On the ramp'], ['pilot', 'Pilot seat']] : [['off', 'On the ramp'], ['front', 'Front passenger seat'], ['rearL', 'Rear seat, left'], ['rearR', 'Rear seat, right']]) : [['off', 'On the ramp'], ['baggage', 'Baggage area']];
    const v = kind === 'person' ? L.seat[item.id] : L.bag[item.id];
    return `<select id="wh-${item.id}" data-where="${item.id}" data-kind="${kind}" ${lock} aria-label="Where ${kind === 'person' ? 'does ' + esc(item.name.replace(/ \(.*\)$/, '')) + ' ride' : 'does ' + esc(item.say || item.name) + ' go'}?">${opts.map(([k, t]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
  };
  const chip = (kind, item) => `<div class="chip ${kind} ${item.lock ? 'locked' : ''}" data-kind="${kind}" data-id="${item.id}" ${item.lock ? '' : 'data-drag'}>
      <span class="cav">${item.lock ? ICON.lock : kind === 'person' ? (item.role === 'pilot' ? ICON.pilot : ICON.person) : ICON.bag}</span>
      <span class="cn"><b>${esc(item.name)}</b><small>${fmt(item.weight)} lb</small></span>${where(kind, item)}</div>`;
  const drawTray = () => {
    tray.innerHTML = `<p class="trayh">${fx ? 'Move people and bags, or change the fuel in the panel.' : 'Drag each one onto a seat or the baggage area, or pick a place from its menu.'}</p><div class="chips">${def.people.map((p) => chip('person', p)).join('')}${def.bags.map((b) => chip('bag', b)).join('')}${fx ? '' : `<div class="chip fuelc" data-kind="fuel" data-id="fuel" data-drag><span class="cav">${ICON.fuel}</span><span class="cn"><b>Fuel</b><small>drag onto the airplane</small></span><button type="button" class="fillbtn" data-fill>Fill the mains</button></div>`}</div>`;
    paintTray();
  };
  const paintTray = () => {
    tray.querySelectorAll('.chip[data-kind=person],.chip[data-kind=bag]').forEach((c) => {
      const id = c.dataset.id, v = c.dataset.kind === 'person' ? L.seat[id] : L.bag[id], s = c.querySelector('select');
      c.classList.toggle('aboard', v && v !== 'off'); if (s && s.value !== v) s.value = v || 'off';
    });
    const fc = tray.querySelector('.fuelc'); if (fc) { fc.classList.toggle('aboard', L.fuel.mainGal + L.fuel.auxGal > 0); fc.querySelector('small').textContent = L.fuel.mainGal + L.fuel.auxGal > 0 ? `${L.fuel.mainGal} gal main, ${L.fuel.auxGal} aux` : 'drag onto the airplane'; }
  };

  // ---------------------------------------------------------------- the panel
  const drawPanel = () => {
    const fuelBox = `<div class="fuelbox"><h4>Fuel</h4>${[['mainGal', ac.stations.fuelMain], ['auxGal', ac.stations.fuelAux]].map(([k, s]) => `<div class="stp"><label for="f-${k}">${esc(s.name)} <small>arm ${s.arm} in, ${s.maxGal} gal max</small></label>
        <div class="stpr"><button type="button" data-fd="${k}" data-d="-1" aria-label="One gallon less">−</button><input type="number" id="f-${k}" data-fuel="${k}" min="0" max="${s.maxGal}" step="1" inputmode="numeric" value="${L.fuel[k]}"><button type="button" data-fd="${k}" data-d="1" aria-label="One gallon more">+</button><span class="unit">gal</span></div></div>`).join('')}
        <p class="small">${fact('lb-per-gal', { short: true })} <span class="cite">PHAK 10-2</span></p></div>`;
    if (!fx) {
      panel.innerHTML = `${lessonHead('wb-load', { tag: 'h3' })}
        <div id="stat" class="stat" aria-live="polite"></div>
        <div class="envwrap"><div id="envbox"></div><button type="button" class="btn ghost playb" id="play">▶ Burn the fuel</button></div>
        ${fuelBox}
        <div id="tbl"></div>
        <div id="rules"></div>
        <p class="small">${fact('wb-relocate', { short: true })} <span class="cite">PHAK 10-3 to 10-4</span></p>
        <div class="pact"><button type="button" class="btn ghost" id="plan-btn">Use the planned seating</button><button type="button" class="btn ghost" id="clear-btn">Unload everything</button></div>
        <div class="next"><a class="btn ghost" href="#/7/learn">‹ Learn</a><a class="btn" href="#/7/work" id="to-work">Work it yourself ›</a></div>`;
    } else {
      const sv = fxs[cur.id] || {}, q = cur.question;
      panel.innerHTML = `${lessonHead('wb-fix', { tag: 'h3' })}
        <nav class="fxpick" aria-label="Challenges">${chs.map((c, i) => `<button type="button" data-fx="${c.id}" aria-pressed="${c.id === cur.id}" class="${fxs[c.id]?.solved ? 'solved' : ''}">${fxs[c.id]?.solved ? '✓ ' : ''}${i + 1}. ${esc(c.title)}</button>`).join('')}</nav>
        <p class="story">${esc(cur.story)}</p>
        <p class="small rulesline">Fewest changes wins. A change: one person to another seat, one bag loaded or left on the ramp, or one tank’s fuel. Nobody stays home${def.minMainGal != null ? `; keep at least ${fmt(def.minMainGal, 1)} gal in the mains` : ''}.</p>
        ${q ? `<div class="fxq">${mcq(q, 'FAA', sv.q ?? null)}</div>` : ''}
        <div id="stat" class="stat" aria-live="polite"></div>
        <div id="fxres" aria-live="polite"></div>
        <div class="envwrap"><div id="envbox"></div><button type="button" class="btn ghost playb" id="play">▶ Burn the fuel</button></div>
        ${fuelBox}
        <div id="tbl"></div>
        <div id="rules"></div>
        <details class="hint"><summary>Hint</summary><p>${esc(cur.hint)}</p></details>
        <div class="pact"><button type="button" class="btn ghost" id="reset-btn">Start this one again</button></div>
        <p class="small">${cur.facts.map((f) => fact(f, { short: true })).join(' ')} ${factCites(cur.facts)}</p>`;
      if (q) wireQ(panel.querySelector('.fxq'), q);
    }
    wirePanel();
  };
  const wireQ = (box, q) => {
    box.querySelectorAll('input[type=radio]').forEach((r) => {
      if ((fxs[cur.id] || {}).q != null) r.disabled = true;
      r.addEventListener('change', () => {
        const rec = { ...(ctx.store.step(7).fix || {}) }; if (rec[cur.id]?.q != null) return;
        rec[cur.id] = { ...(rec[cur.id] || {}), q: r.value }; ctx.store.setStep(7, { fix: rec }); Object.assign(fxs, rec);
        box.querySelectorAll('label').forEach((l) => { const v = l.querySelector('input').value; l.classList.toggle('ok', v === q.answer); l.classList.toggle('no', v === r.value && v !== q.answer); l.querySelector('input').disabled = true; });
        box.querySelector('.fbw').innerHTML = feedback(q, r.value) + '<p class="small">Now do it in the airplane: change the fuel in the main tanks below.</p>';
      });
    });
  };
  const wirePanel = () => {
    panel.querySelectorAll('[data-fd]').forEach((b) => b.addEventListener('click', () => { const k = b.dataset.fd, max = k === 'mainGal' ? ac.stations.fuelMain.maxGal : ac.stations.fuelAux.maxGal; setFuel(k, Math.max(0, Math.min(max, L.fuel[k] + +b.dataset.d))); }));
    panel.querySelectorAll('[data-fuel]').forEach((i) => i.addEventListener('change', () => { const k = i.dataset.fuel, max = +i.max, v = Math.round(Number(i.value)); setFuel(k, Number.isFinite(v) ? Math.max(0, Math.min(max, v)) : L.fuel[k]); }));
    panel.querySelector('#play')?.addEventListener('click', () => { const s = status(ac, def, L); playBurn(panel.querySelector('#envbox svg'), ac, s.takeoff, s.landing); });
    panel.querySelector('#plan-btn')?.addEventListener('click', () => { L = plannedL(D); say('Planned seating: Maya in the front seat, Sam behind you, all bags in the baggage area, main tanks full.'); update(); });
    panel.querySelector('#clear-btn')?.addEventListener('click', () => { L = emptyL(def); update(); });
    panel.querySelector('#reset-btn')?.addEventListener('click', () => { L = copyL(cur.start); update(); });
    panel.querySelectorAll('[data-fx]').forEach((b) => b.addEventListener('click', () => { ctx.store.setStep(7, { fixCur: b.dataset.fx }); draw3d(host, ctx, sub, alive); }));
  };
  const setFuel = (k, v) => { if (L.fuel[k] === v) { const i = panel.querySelector('#f-' + k); if (i) i.value = v; return; } L.fuel[k] = v; update(); };

  // ---------------------------------------------------------------- one change -> everything redraws
  let prevRows = null;
  const update = (quiet = false) => {
    const s = status(ac, def, L, { keepPeople: fx }), rows = s.rows, newIds = prevRows ? rows.filter((r) => !prevRows.includes(r.id)).map((r) => r.id) : [];
    prevRows = rows.map((r) => r.id);
    const aboard = def.people.filter((p) => L.seat[p.id] !== 'off').length + def.bags.filter((b) => L.bag[b.id] === 'baggage').length;
    const tTo = verdict(s.takeoff, s.takeoff.weight, s.takeoff.cg), tLd = verdict(s.landing, s.landing.weight, s.landing.cg);
    const nothing = !fx && aboard === 0 && L.fuel.mainGal + L.fuel.auxGal === 0;
    panel.querySelector('#stat').innerHTML = nothing ? `<p class="big none"><span class="dot" aria-hidden="true"></span>Nothing aboard yet</p><p>The empty airplane: ${fmt(s.takeoff.weight)} lb, CG ${fmt(s.takeoff.cg, 2)} in. Load the people, the bags and the fuel.</p>`
      : `<p class="big ${s.inLimits ? 'in' : 'out'}"><span class="dot" aria-hidden="true"></span>${s.inLimits ? 'In limits at takeoff and landing' : 'Out of limits'}</p>
      <p><b>Takeoff:</b> ${esc(tTo)}</p><p><b>Landing</b> (after ${fmt(Math.min(def.burnGal, L.fuel.mainGal), 1)} gal): ${esc(tLd)}</p>`;
    panel.querySelector('#envbox').innerHTML = envelopeSVG(ac, { pts: [{ key: 'to', weight: s.takeoff.weight, cg: s.takeoff.cg, ok: s.takeoff.ok, label: 'Takeoff' }, { key: 'ld', weight: s.landing.weight, cg: s.landing.cg, ok: s.landing.ok, hollow: true }], burn: ['to', 'ld'], band: s.takeoff.weight, id: 'env-live', w: 380, h: 280, title: 'Live CG envelope', desc: `Takeoff ${fmt(s.takeoff.weight)} lb at ${fmt(s.takeoff.cg, 2)} in, ${s.takeoff.ok ? 'inside' : 'outside'} the envelope; landing ${fmt(s.landing.weight)} lb at ${fmt(s.landing.cg, 2)} in.` });
    panel.querySelector('#tbl').innerHTML = loadTable(rows, s.takeoff, s.landing, { burnGal: def.burnGal, lbPerGal: ac.lbPerGal, fuelArm: ac.stations.fuelMain.arm, newIds: reduced() ? [] : newIds });
    const broken = fx || aboard > 0 || L.fuel.mainGal + L.fuel.auxGal > 0 ? s.broken : [];
    panel.querySelector('#rules').innerHTML = broken.length ? `<ul class="broken">${broken.map((b) => `<li>${esc(b.text)}</li>`).join('')}</ul>` : '';
    for (const k of ['mainGal', 'auxGal']) { const i = panel.querySelector('#f-' + k); if (i && document.activeElement !== i) i.value = L.fuel[k]; }
    paintTray();
    W3?.show(def, L, ac); W3?.refreshAlt();
    if (!fx) {
      const all = def.people.every((p) => L.seat[p.id] !== 'off') && def.bags.every((b) => L.bag[b.id] === 'baggage');
      const good = all && s.ok;
      ctx.store.setStep(7, { load: copyL(L), loadDone: good ? (ctx.store.step(7).loadDone || Date.now()) : null });
      if (good && !quiet) say('Everyone and everything is aboard, and the airplane is in limits. Next: work it yourself.');
    } else fixUpdate(s, quiet);
    const tb = host.querySelector('.wbhead .tabs'); if (tb) tb.outerHTML = tabBar(ctx, sub);   // ticks and the Fix it count follow the saved progress
  };
  const fixUpdate = (s, quiet) => {
    const ch = changes(def, cur.start, L), rec = { ...(ctx.store.step(7).fix || {}) }, r = { ...(rec[cur.id] || {}) };
    r.L = copyL(L);
    let html = `<p class="cnt">Changes: <b>${ch.length}</b> · par ${cur.par}</p>`;
    if (s.ok && ch.length) {
      const first = !r.solved || ch.length < r.solved.changes;
      if (first) r.solved = { changes: ch.length, at: Date.now() };
      const sol = (FX_CACHE[cur.id] ||= solve(D.aircraft, def, cur.start));
      html += `<div class="won ${ch.length <= cur.par ? 'par' : ''}"><p><b>${ch.length <= cur.par ? 'Fixed, at par.' : `Fixed in ${ch.length} changes.`}</b> ${ch.length <= cur.par ? 'No loading needs fewer changes.' : `It can be done in ${cur.par}. Try again for par.`}</p>
        <p class="small">Every way with ${sol.par} change${sol.par === 1 ? '' : 's'}: ${sol.ways.map((w) => esc(w.text)).join('; ')}.</p>
        ${nextFx() ? `<button type="button" class="btn" id="fx-next">Next challenge ›</button>` : `<p><b>All ${chs.length} done.</b></p>`}</div>`;
      if (first && !quiet) say(ch.length <= cur.par ? 'Fixed, at par.' : `Fixed in ${ch.length} changes. Par is ${cur.par}.`);
    } else if (s.inLimits && s.broken.length) html += '<p class="small">In limits, but a rule is broken (see below).</p>';
    rec[cur.id] = r; ctx.store.setStep(7, { fix: rec }); Object.assign(fxs, rec);
    panel.querySelector('#fxres').innerHTML = html;
    panel.querySelector('#fx-next')?.addEventListener('click', () => { ctx.store.setStep(7, { fixCur: nextFx().id }); draw3d(host, ctx, sub, alive); });
    panel.querySelectorAll('.fxpick [data-fx]').forEach((b) => { const ok = !!fxs[b.dataset.fx]?.solved; b.classList.toggle('solved', ok); b.textContent = b.textContent.replace(/^✓ /, '').replace(/^/, ok ? '✓ ' : ''); });
  };
  const nextFx = () => chs.find((c) => c.id !== cur.id && !fxs[c.id]?.solved);

  // ---------------------------------------------------------------- placing people, bags and fuel
  const smartSeat = (p, to) => {
    if (to === 'pilot' && p.role !== 'pilot') to = 'front'; else if (to === 'front' && p.role === 'pilot') to = 'pilot';
    const taken = (s) => def.people.some((x) => x.id !== p.id && L.seat[x.id] === s);
    if ((to === 'rearL' || to === 'rearR') && taken(to)) { const o = to === 'rearL' ? 'rearR' : 'rearL'; if (!taken(o)) to = o; }
    return to;
  };
  const place = (kind, id, to, fromDrag = false) => {
    if (kind === 'fuel') { if (to === 'fuel') { L.fuel.mainGal = ac.stations.fuelMain.maxGal; say(`Main tanks filled: ${L.fuel.mainGal} gal, ${L.fuel.mainGal * ac.lbPerGal} lb.`); update(); } else if (to && to !== 'off') say('Fuel goes in the wing tanks: drop it on a wing.'); return; }
    if (kind === 'bag') {
      const b = def.bags.find((x) => x.id === id); if (!b) return;
      if (to === 'baggage' || to === 'off') { L.bag[id] = to; say(to === 'baggage' ? `${cap(b.say || b.name)} is in the baggage area: arm ${ac.stations.baggage.arm} in.` : `${cap(b.say || b.name)} stays on the ramp.`); update(); }
      else if (SEATS.includes(to)) say('Bags go in the baggage area in this exercise.');
      return;
    }
    const p = def.people.find((x) => x.id === id); if (!p) return;
    if (p.lock) { say('In this challenge the people stay where they are.'); return; }
    // a drop on a row means that row: from the side the two seats of a row look alike, so a passenger dropped on the
    // front row takes the passenger seat, the pilot the pilot seat, and a rear drop takes the free rear seat if one is
    if (fromDrag) to = smartSeat(p, to);
    if (to === 'baggage' || to === 'fuel') { say('People ride in the seats.'); return; }
    if (to === 'off') { L.seat[id] = 'off'; update(); return; }
    if (p.role === 'pilot' && to !== 'pilot') { say('You fly from the left front seat, the pilot’s seat.'); return; }
    if (p.role !== 'pilot' && to === 'pilot') { say('That’s the pilot’s seat.'); return; }
    const from = L.seat[id], other = def.people.find((x) => x.id !== id && L.seat[x.id] === to);
    if (other) {
      if (other.lock) { say(`${other.name} can’t move in this challenge.`); return; }
      L.seat[other.id] = from && from !== 'off' && from !== 'pilot' ? from : 'off';
      say(`${p.name.replace(/ \(.*\)$/, '')} takes the ${SEAT_NAME[to]}; ${other.name} moves to ${L.seat[other.id] === 'off' ? 'the ramp' : 'the ' + SEAT_NAME[L.seat[other.id]]}.`);
    } else say(`${p.name.replace(/ \(.*\)$/, '')}: ${SEAT_NAME[to]}, arm ${to === 'rearL' || to === 'rearR' ? ac.stations.rear.arm : ac.stations.front.arm} in.`);
    L.seat[id] = to; update();
  };
  tray.addEventListener('change', (e) => { const s = e.target.closest('select[data-where]'); if (s) place(s.dataset.kind, s.dataset.where, s.value); });
  tray.addEventListener('click', (e) => { if (e.target.closest('[data-fill]')) place('fuel', 'fuel', 'fuel'); });

  // ---------------------------------------------------------------- drag and drop (pointer: mouse, pen, touch)
  let drag = null;
  const targetAt = (x, y) => {
    const el = document.elementFromPoint(x, y), d = el?.closest?.('[data-drop]');
    if (d) return d.dataset.drop;
    return W3 ? W3.targetAt(x, y) : null;
  };
  const tname = (t) => (t === 'baggage' ? 'Baggage area' : t === 'fuel' ? 'Wing tanks' : t === 'off' ? 'Back to the ramp' : t ? cap(SEAT_NAME[t]) : '');
  tray.addEventListener('pointerdown', (e) => {
    const c = e.target.closest('.chip[data-drag]'); if (!c || e.button > 0 || e.target.closest('select,button')) return;
    drag = { c, kind: c.dataset.kind, id: c.dataset.id, x0: e.clientX, y0: e.clientY, on: false, pid: e.pointerId };
    c.setPointerCapture(e.pointerId);
  });
  tray.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.pid) return;
    if (!drag.on) { if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) return; drag.on = true; drag.g = ghost(drag.c); document.body.classList.add('dragging'); drag.c.classList.add('lifted'); W3?.hover(drag.kind, null); }
    drag.g.style.transform = `translate(${e.clientX - 20}px, ${e.clientY - 22}px)`;
    let t = targetAt(e.clientX, e.clientY);
    if (drag.kind === 'fuel' && t !== 'off') { const r = freeEl.getBoundingClientRect(); if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) t = 'fuel'; }
    if (drag.kind === 'person' && SEATS.includes(t)) { const pp = def.people.find((x) => x.id === drag.id); if (pp && !pp.lock) t = smartSeat(pp, t); }
    drag.t = t;
    drag.g.querySelector('.to').textContent = t ? '→ ' + tname(t) : '';
    drag.g.classList.toggle('ok', !!t);
    W3?.hover(drag.kind, t);
    host.querySelectorAll('[data-drop].hot').forEach((x) => x.classList.remove('hot')); if (t) host.querySelectorAll(`#wbfree [data-drop="${t}"]`).forEach((x) => x.classList.add('hot'));
  });
  const end = (e) => {
    if (!drag || e.pointerId !== drag.pid) return; const d = drag; drag = null;
    if (!d.on) { if (e.type === 'pointerup') d.c.querySelector('select,button')?.focus(); return; }
    d.g.remove(); document.body.classList.remove('dragging'); d.c.classList.remove('lifted'); W3?.endHover(); host.querySelectorAll('[data-drop].hot').forEach((x) => x.classList.remove('hot'));
    if (e.type !== 'pointerup') return;
    let t = targetAt(e.clientX, e.clientY);
    // fuel goes in the wings: any drop on the airplane's picture fills the main tanks
    if (d.kind === 'fuel' && t !== 'off') { const r = freeEl.getBoundingClientRect(); if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) t = 'fuel'; }
    if (t) place(d.kind, d.id, t, true); else say(d.kind === 'fuel' ? 'Drop the fuel on the airplane.' : d.kind === 'bag' ? 'Drop the bag in the baggage area, behind the rear seats.' : 'Drop on a seat.');
  };
  tray.addEventListener('pointerup', end); tray.addEventListener('pointercancel', end);
  const ghost = (c) => { const g = document.createElement('div'); g.className = 'dragghost ' + c.dataset.kind; g.innerHTML = `${c.querySelector('.cav').outerHTML}<span><b>${c.querySelector('.cn b').textContent}</b><small class="to"></small></span>`; document.body.appendChild(g); return g; };

  // ---------------------------------------------------------------- the 3D (lazy) and its 2D stand-in
  const freeEl = $('#wbfree');
  // the open area for the camera; the 3D name tags are clipped to it so they never sit on the tabs or the tray (phone)
  let clip = '';
  const bounds = () => {
    const r = freeEl.getBoundingClientRect();
    const c = `inset(${Math.max(0, Math.round(r.top))}px ${Math.max(0, Math.round(innerWidth - r.right))}px ${Math.max(0, Math.round(innerHeight - r.bottom))}px ${Math.max(0, Math.round(r.left))}px)`;
    if (c !== clip) { clip = c; const lb = document.getElementById('labels'); if (lb) lb.style.clipPath = c; }
    const pad = innerWidth <= 760 ? 56 : 0;   // phone: frame the airplane lower so the name tags above the seats stay inside
    return { x: r.left, y: r.top + pad, w: r.width, h: r.height - pad };
  };
  const seatMap = (box) => {
    const occ = (s) => def.people.filter((p) => L.seat[p.id] === s || (p.shows || []).includes(s) && L.seat[p.id] !== 'off').map((p) => `<b>${esc(p.name.replace(/ \(.*\)$/, ''))}</b> ${p.weight} lb`).join('<br>') || '<i>empty</i>';
    const bagsIn = def.bags.filter((b) => L.bag[b.id] === 'baggage');
    box.innerHTML = `<div class="fb-card smapc"><h3>Seat map</h3><p>Drag people and bags onto a seat or the baggage area, or use each one’s menu.</p>
      <div class="smap" aria-label="Top view of the cabin">
        <div class="wingz" data-drop="fuel">Wing tanks: ${L.fuel.mainGal} gal main, ${L.fuel.auxGal} gal aux</div>
        <div class="srow"><div class="seatz" data-drop="pilot"><span>Pilot seat · arm ${ac.stations.front.arm}</span>${occ('pilot')}</div><div class="seatz" data-drop="front"><span>Front passenger · arm ${ac.stations.front.arm}</span>${occ('front')}</div></div>
        <div class="srow"><div class="seatz" data-drop="rearL"><span>Rear left · arm ${ac.stations.rear.arm}</span>${occ('rearL')}</div><div class="seatz" data-drop="rearR"><span>Rear right · arm ${ac.stations.rear.arm}</span>${occ('rearR')}</div></div>
        <div class="bagz" data-drop="baggage"><span>Baggage area · arm ${ac.stations.baggage.arm}</span>${bagsIn.map((b) => `<b>${esc(b.name)}</b> ${b.weight} lb`).join(', ') || '<i>empty</i>'}</div>
      </div></div>`;
  };
  const start3d = () => {
    if (!alive()) return;
    W3 = W3M.mount({ host: freeEl, bounds, alt: seatMap, onPick: (p) => { const id = p.kind === 'seat' ? def.people.find((x) => L.seat[x.id] === p.id)?.id : p.kind === 'bag' ? p.id : null; const sel = id && tray.querySelector(`#wh-${id}`); if (sel) { sel.focus(); say(`${sel.closest('.chip').querySelector('.cn b').textContent}: use the menu to move.`); } },
      onReady: () => { if (!alive() || !W3) return; $('#ld3d')?.remove(); W3.view(curView); update(true); } });
    W3.view(curView); update(true);
    if (W3.ready) $('#ld3d')?.remove();
  };
  let curView = ctx.store.step(7).view || 'side';
  host.querySelectorAll('.viewbtns [data-v]').forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset.v === curView)); b.addEventListener('click', () => { curView = b.dataset.v; ctx.store.setStep(7, { view: curView }); host.querySelectorAll('.viewbtns [data-v]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); W3?.view(curView); }); });
  drawTray(); drawPanel(); update(true);
  // for the browser tests: the loading on screen, the set-up, and the 3D driver
  if (window.__plan) window.__plan.wb = { sub, get L() { return copyL(L); }, def, cur: cur?.id || null, place, get W3() { return W3; } };
  (w3load ||= import('../wb3d.js')).then((m) => { W3M = m; start3d(); }).catch((e) => { console.error(e); $('#ld3d').textContent = 'The 3D airplane could not load. The table, the envelope and the menus still work.'; });
}
const FX_CACHE = {};
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
