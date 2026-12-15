// Step 8, Fuel planning. Two parts:
//   #/8/plan   where the fuel goes: a gauge of the main tanks with the taxi, the climb and each cruise leg drawn as bars
//              off the top of the fuel in the order they burn, the legal reserve as a red line (14 CFR 91.151: 30
//              minutes by day, 45 at night, at normal cruising speed), the student's personal reserve from Step 2 as
//              a second line, and the "what if" sliders: more headwind, less fuel on board
//   #/8/check  the graded check (navspec.js fuelSpec): fuel for the flight (carried forward from the student's own
//              navigation log), the legal reserve, the fuel required, reserve met yes or no, fuel stop yes or no
import { esc, fmt, lesson, fact, kindTag, verifyNote, results, tabs, reduced } from '../ui.js';
import { hintLadder, wireHints, costSpan, fillCost } from '../hints.js';
import { gl } from '../glossary.js';
import { gradeChain, num } from '../grade.js';
import { fuelPlan } from '../expect.js';
import { fuelSpec } from '../navspec.js';

const PARTS = ['plan', 'check'];
const NAMES = { plan: 'Where the fuel goes', check: 'Check your fuel plan' };
const f1 = (x) => fmt(x, 1), f0 = (x) => fmt(x, 0);
const r1 = (x) => Math.round(x * 10) / 10;
/** minutes as "3 h 23 min" */
/** a checkpoint's short name for the gauge: "Decatur and the Missouri River bridge" -> "Decatur" */
const short = (name) => String(name).replace(/\s*(\(|\/| and ).*$/, '');
const hm = (min) => { const m = Math.max(0, Math.round(min)); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };

export function render(host, ctx) {
  const sc = ctx.D.scenario, ac = ctx.D.aircraft, cap = ac.stations.fuelMain.maxGal;
  const base = fuelPlan(sc, ac), reqRounded = r1(base.requiredGal);
  let sub = PARTS.includes(ctx.sub) ? ctx.sub : 'plan';
  const st = () => ctx.store.step(8);
  const wi = { hw: 0, onboard: base.onboard };          // the what-if sliders (not saved: the plan stays the plan)
  const persMin = () => { const m = ctx.store.minimums(); return m && Number.isFinite(m.reserveMin) ? m.reserveMin : null; };
  const cur = () => fuelPlan(sc, ac, { extraHeadwind: wi.hw, onboardGal: wi.onboard, personalReserveMin: persMin() || undefined });
  const from = sc.airports[sc.route.from], to = sc.airports[sc.route.to];

  host.innerHTML = `<div class="page fuel">
    <p class="kicker">Step 8 of 10</p><h2 class="step">Fuel planning</h2>
    <p class="lede">How much fuel does this trip burn, and how much is left when you land at ${esc(to.name)}? Engine start and taxi, the climb, each leg from your navigation log, then the reserve the rules require. The gauge shows it all against the fuel in the main tanks.</p>
    <div id="ftabs"></div><div id="fpart"></div><div id="fnext"></div><p class="sr" aria-live="polite" id="flive"></p></div>`;
  const live = host.querySelector('#flive');

  function draw() {
    const s = st();
    host.querySelector('#ftabs').innerHTML = tabs(8, PARTS.map((id) => ({ id, label: NAMES[id], done: id === 'plan' ? !!s.planSeen : !!s.graded })), sub);
    host.querySelector('#fpart').innerHTML = PANEL[sub]();
    const i = PARTS.indexOf(sub);
    host.querySelector('#fnext').innerHTML = `<div class="next">${i > 0 ? `<a class="btn ghost" href="#/8/${PARTS[i - 1]}">‹ ${NAMES[PARTS[i - 1]]}</a>` : '<a class="btn ghost" href="#/7">‹ Step 7: Weight and balance</a>'}${i < 1 ? `<a class="btn" href="#/8/${PARTS[i + 1]}">${NAMES[PARTS[i + 1]]} ›</a>` : '<a class="btn" href="#/9">Step 9: Airports, NOTAMs and airspace ›</a>'}</div>`;
    WIRE[sub]?.();
    if (sub === 'plan' && !s.planSeen) ctx.store.setStep(8, { planSeen: Date.now() });
  }

  // ---------------------------------------------------------------- the tank gauge
  // segments burn off the top of the fuel: taxi, climb, then the legs in order; what is left is the fuel at landing
  function segments(fp) {
    const out = [{ id: 'taxi', name: 'Start and taxi', gal: fp.taxi, cls: 'taxi' }, { id: 'climb', name: 'Climb', gal: fp.L.climbGal, cls: 'climb' }];
    fp.L.rows.forEach((l, i) => out.push({ id: l.to, name: short(l.toName), gal: l.fuelGal, cls: 'leg l' + (i % 2), nm: l.distNM, min: l.timeMin }));
    return out;
  }
  function tankSvg(fp, pm) {
    const W = 360, top = 20, bot = 392, x0 = 70, tw = 92, k = (bot - top) / cap, y = (g) => bot - Math.max(0, Math.min(cap, g)) * k;
    let h = `<defs><linearGradient id="fgfill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#5FC9D6"/><stop offset="1" stop-color="#1F7E8A"/></linearGradient>
      <pattern id="fghatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="rgba(240,90,79,.25)"/><line x1="0" y1="0" x2="0" y2="7" stroke="#F05A4F" stroke-width="3"/></pattern>
      <clipPath id="fgclip"><rect x="${x0}" y="${top}" width="${tw}" height="${bot - top}" rx="14"/></clipPath></defs>`;
    // scale: every 2 gal a tick, every 10 a number
    for (let g = 0; g <= cap; g += 2) { const yy = y(g), big = g % 10 === 0; h += `<line class="ft-tk${big ? ' big' : ''}" x1="${x0 - (big ? 12 : 7)}" x2="${x0 - 2}" y1="${yy}" y2="${yy}"/>`; if (big) h += `<text class="ft-ax" x="${x0 - 16}" y="${yy + 4}" text-anchor="end">${g}</text>`; }
    h += `<text class="ft-ax" x="${x0 - 16}" y="${y(cap) + 4}" text-anchor="end">${cap}</text><text class="ft-ax u" x="${x0 - 16}" y="${bot + 18}" text-anchor="end">gal</text>`;
    h += `<rect class="ft-body" x="${x0}" y="${top}" width="${tw}" height="${bot - top}" rx="14"/>`;
    // the fuel, then the burn bars over it
    h += `<g clip-path="url(#fgclip)"><rect class="ft-fuel" x="${x0}" y="${y(fp.onboard)}" width="${tw}" height="${bot - y(fp.onboard)}" fill="url(#fgfill)"/>`;
    let lvl = fp.onboard; const segs = segments(fp), labels = [];
    for (const s of segs) {
      const a = lvl, b = lvl - s.gal; lvl = b;
      if (a <= 0) { s.dry = true; continue; }
      const ya = y(a), yb = y(Math.max(0, b));
      h += `<rect class="ft-seg ${s.cls}" x="${x0}" y="${ya}" width="${tw}" height="${Math.max(1, yb - ya)}"><title>${esc(s.name)}: ${f1(s.gal)} gal</title></rect>`;
      labels.push({ y: (ya + yb) / 2, t: `${s.name} <tspan class="v">${f1(s.gal)}</tspan>`, cls: s.cls.split(' ')[0] });
      if (b < 0) s.dry = true;
    }
    const left = fp.leftGal;
    if (left < fp.reserveGal) h += `<rect class="ft-short" x="${x0}" y="${y(fp.reserveGal)}" width="${tw}" height="${y(Math.max(0, left)) - y(fp.reserveGal)}" fill="url(#fghatch)"/>`;
    h += '</g>';
    // the reserve lines
    const ry = y(fp.reserveGal);
    h += `<line class="ft-res" x1="${x0 - 6}" x2="${x0 + tw + 8}" y1="${ry}" y2="${ry}"/>`;
    labels.push({ y: ry, t: `Legal reserve <tspan class="v">${f1(fp.reserveGal)}</tspan>`, cls: 'res' });
    if (pm && fp.personalGal != null) {
      const py = y(fp.personalGal);
      h += `<line class="ft-pers" x1="${x0 - 6}" x2="${x0 + tw + 8}" y1="${py}" y2="${py}"/>`;
      labels.push({ y: py, t: `Your reserve <tspan class="v">${f1(fp.personalGal)}</tspan>`, cls: 'pers' });
    }
    if (left > 0) labels.push({ y: (y(left) + bot) / 2, t: `Left at landing <tspan class="v">${f1(left)}</tspan>`, cls: left >= fp.reserveGal - 1e-9 ? 'left' : 'short' });
    else labels.push({ y: bot - 6, t: 'Tanks dry before landing', cls: 'short' });
    // labels: keep them 15 px apart, inside the drawing, each with a leader to its place on the tank
    labels.sort((a, b) => a.y - b.y);
    const ly = labels.map((l) => l.y);
    for (let i = 1; i < ly.length; i++) ly[i] = Math.max(ly[i], ly[i - 1] + 15);
    if (ly.length && ly[ly.length - 1] > bot + 14) { ly[ly.length - 1] = bot + 14; for (let i = ly.length - 2; i >= 0; i--) ly[i] = Math.min(ly[i], ly[i + 1] - 15); }
    const lx = x0 + tw + 34;
    labels.forEach((l, i) => { h += `<path class="ft-lead ${l.cls}" d="M${x0 + tw + 2} ${l.y}L${x0 + tw + 14} ${l.y}L${lx - 4} ${ly[i]}"/><text class="ft-lb ${l.cls}" x="${lx}" y="${ly[i] + 4}">${l.t}</text>`; });
    const say = `Tank gauge: ${f1(fp.onboard)} gallons on board of ${cap}. Burned by landing ${f1(fp.tripGal)} gallons; left at landing ${f1(left)}; legal reserve ${f1(fp.reserveGal)}${fp.legal ? ', met' : ', not met'}.`;
    return `<svg class="ftank" viewBox="0 0 ${W} ${bot + 30}" role="img" aria-label="${esc(say)}">${h}</svg>`;
  }
  function barsHtml(fp) {
    const segs = segments(fp), mx = Math.max(fp.reserveGal, ...segs.map((s) => s.gal));
    const bar = (g, cls) => `<span class="fbar ${cls}" aria-hidden="true"><i style="width:${Math.max(2, (g / mx) * 100).toFixed(1)}%"></i></span>`;
    const row = (name, sm, g, cls, spot = '') => `<tr${spot ? ` data-spot="${spot}"` : ''}><th scope="row">${name}${sm ? `<small>${sm}</small>` : ''}</th><td>${bar(g, cls)}</td><td class="g">${f1(g)}</td></tr>`;
    return `<table class="fbt"><caption class="sr">Fuel by part of the trip, in gallons</caption><thead><tr><th scope="col">Part</th><th scope="col"><span class="sr">Bar</span></th><th scope="col">gal</th></tr></thead><tbody>
      ${row('Start and taxi', 'scenario allowance', fp.taxi, 'taxi')}
      ${row('Climb allowance', `${fp.L.climbMin} min at ${f1(fp.gph)} gal/h`, fp.L.climbGal, 'climb')}
      ${fp.L.rows.map((l, i) => row(`To ${esc(l.toName)}`, `${f1(l.distNM)} NM · ${f1(l.timeMin)} min at ${f0(l.gs)} kt`, l.fuelGal, 'leg l' + (i % 2))).join('')}
      </tbody><tbody class="sum">
      <tr><th scope="row">Burned by landing <small>taxi + climb + legs</small></th><td></td><td class="g">${f1(fp.tripGal)}</td></tr>
      ${row(`Legal reserve <small>${fp.reserveMin} min at ${f1(fp.gph)} gal/h</small>`, '', fp.reserveGal, 'res')}
      <tr class="freq"><th scope="row">Fuel required <small>burned + reserve</small></th><td></td><td class="g">${f1(fp.requiredGal)}</td></tr>
      <tr><th scope="row">On board <small>usable, main tanks</small></th><td></td><td class="g">${f1(fp.onboard)}</td></tr>
      <tr class="${fp.legal ? 'okr' : 'nor'}"><th scope="row">Left at landing <small>${fp.leftGal > 0 ? hm(fp.leftMin) + ' of flying' : 'none'}</small></th><td></td><td class="g">${f1(fp.leftGal)}</td></tr>
      </tbody></table>`;
  }
  function statHtml(fp, pm) {
    const legal = fp.legal ? `<span class="fchip ok">Legal reserve met</span>` : `<span class="fchip no">Into the legal reserve: not legal to start</span>`;
    const pers = pm ? (fp.personal ? `<span class="fchip ok">Your ${pm} min reserve met</span>` : `<span class="fchip warn">Below your ${pm} min reserve</span>`) : '';
    const stop = fp.requiredGal > fp.onboard + 1e-9 ? `<span class="fchip no">Needs more fuel${fp.requiredGal > cap ? ' or a fuel stop' : ''}</span>` : '';
    return `${legal}${pers}${stop}`;
  }

  // ---------------------------------------------------------------- the two parts
  const PANEL = {
    plan: () => {
      const fp = cur(), pm = persMin();
      return `<section class="fdesk card" aria-labelledby="fdesk-h" id="fdesk">
        <div class="fdesk-h"><h3 id="fdesk-h">Tank gauge <small>main tanks, ${cap} gal usable · ${esc(from.id)} to ${esc(to.id)}</small></h3><p class="fstat" id="fstat">${statHtml(fp, pm)}</p></div>
        <div class="fgrid">
          <figure class="ftankf"><div id="ftank">${tankSvg(fp, pm)}</div><figcaption class="figcap">The bars come off the top of the fuel in the order they burn. The red line is the legal reserve${pm ? '; the dashed line is your own' : ''}.</figcaption></figure>
          <div class="fside">
            <fieldset class="whatif" data-spot="whatif"><legend>What if</legend>
              <label class="sl">Extra headwind on every leg <b id="hwv">+${wi.hw} kt</b><input type="range" id="hw" min="0" max="40" step="1" value="${wi.hw}" aria-describedby="hw-d"></label>
              <p class="small" id="hw-d">Wind straight down the course from ahead: the groundspeed drops by the same number of knots and the heading stays the same.</p>
              <label class="sl">Fuel on board <b id="obv">${f1(wi.onboard)} gal</b><input type="range" id="ob" min="6" max="${cap}" step="0.1" value="${wi.onboard}"></label>
              <div class="row"><button type="button" class="btn sm ghost" data-ob="${cap}">Full tanks: ${cap} gal</button><button type="button" class="btn sm ghost" data-ob="${reqRounded}">Only the fuel required: ${f1(reqRounded)} gal</button><button type="button" class="linkish" data-act="reset">Back to the plan</button></div>
            </fieldset>
            <div id="fbars">${barsHtml(fp)}</div>
          </div>
        </div>
        ${pm ? '' : `<p class="small">No personal reserve yet. <a href="#/2/minimums">Set one in Step 2</a> and it shows here as a second line.</p>`}
      </section>
      <div class="grid2 flessons">
      ${lesson('fuel-parts', `<p data-spot="parts">${fact('fuel-plan-parts', { short: true })} <span class="cite">PHAK 16-12</span></p>
        <ul class="small fl"><li><b>Start and taxi</b> and the <b>climb</b> here are scenario allowances: ${esc(ctx.D.sources.facts['scenario-taxi-climb'].text)}</li>
          <li><b>Each leg</b> is the fuel column of your ${gl('navlog', 'navigation log')}: time ÷ 60 × ${f1(base.gph)} gallons per hour.</li>
          <li><b>Usable fuel.</b> ${fact('fuel-usable', { short: true })} <span class="cite">FAA-CT-8080-2H, Figure 32</span></li></ul>
        ${verifyNote(sc.fuelPlan.verify)}`)}
      ${lesson('fuel-reserve', `<p data-spot="rule">${fact('vfr-fuel-reserve', { short: true })} <span class="cite">14 CFR 91.151(a)</span></p>
        <p class="small">This flight is by day: ${base.reserveMin} minutes × ${f1(base.gph)} gallons per hour = <b>${f1(base.reserveGal)} gal</b>. At night it would be 45 minutes: ${f1((base.gph * 45) / 60)} gal.</p>
        <p data-spot="met"><b>Is the ${gl('reserve')} met?</b> Take what is on board, subtract what the trip burns (taxi, climb, legs). If what is left at landing is at least the reserve, it is met. Here: ${f1(base.onboard)} − ${f1(base.tripGal)} = ${f1(base.leftGal)} gal, well above ${f1(base.reserveGal)}.</p>
        <p class="small" data-spot="personal">${fact('fuel-personal', { short: true })} <span class="cite">PHAK 2-8</span> ${persMin() ? `Yours, from Step 2: ${persMin()} minutes, ${f1((base.gph * persMin()) / 60)} gal.` : ''}</p>`)}
      </div>
      ${lesson('fuel-whatif', `<p>${fact('fuel-wind', { short: true })} <span class="cite">14 CFR 91.151(a)</span></p>
        <p class="small">Fuel goes with time, and time goes with groundspeed. A stronger headwind than forecast stretches every leg, so the same trip burns more. Try these on the gauge:</p>
        <div class="tries" data-spot="try">
          <button type="button" class="btn sm ghost" data-try="a">Full tanks, +20 kt headwind</button>
          <button type="button" class="btn sm ghost" data-try="b">Only the fuel required, +5 kt headwind</button>
          <button type="button" class="btn sm ghost" data-try="c">Only the fuel required, no extra wind</button></div>
        <p class="small" id="trywhy" aria-live="polite"></p>`, { cls: 'wide' })}`;
    },
    check: () => {
      const s = st(), g = s.graded ? grade() : null, nav = navGal();
      const F = Object.fromEntries(spec.fields.map((f) => [f.id, f])), en = s.entries || {};
      const mark = (id) => { const r = g?.results.find((x) => x.id === id); return r ? (r.ok ? 'ok' : 'no') : ''; };
      const cell = (id) => `<td class="in ${mark(id)}"><input id="fc-${id}" data-f="${id}" inputmode="decimal" autocomplete="off" aria-label="${esc(F[id].label)}" value="${esc(en[id] ?? '')}"><span class="mk" aria-hidden="true">${mark(id) === 'ok' ? '✓' : mark(id) === 'no' ? '✗' : ''}</span></td>`;
      const yn = (id) => `<fieldset class="yn ${mark(id)}" data-f="${id}"><legend>${esc(F[id].label)}</legend>${['yes', 'no'].map((v) => `<label><input type="radio" name="fc-${id}" value="${v}" ${en[id] === v ? 'checked' : ''}><span>${v === 'yes' ? 'Yes' : 'No'}</span></label>`).join('')}<span class="mk" aria-hidden="true">${mark(id) === 'ok' ? '✓' : mark(id) === 'no' ? '✗' : ''}</span></fieldset>`;
      return lesson('fuel-check', `<p>Fill in the fuel plan for this trip. ${nav != null ? `Your navigation log’s total for the flight was <b>${f1(nav)} gal</b> (Step 5); if that was off, a fuel plan built on it still counts here, and the log keeps its own mark.` : `You haven’t filled the total in your <a href="#/5/log">navigation log</a> yet; the flight fuel is the climb plus every leg’s fuel.`}</p>
        <form class="ws paper" id="fcform" novalidate>
          <table class="wst"><caption class="sr">Fuel plan worksheet</caption>
            <thead><tr><th scope="col">Item</th><th scope="col">Gallons</th></tr></thead>
            <tbody>
              <tr><th scope="row">Usable fuel on board <small>main tanks full</small></th><td class="given">${f1(spec.onboard)}</td></tr>
              <tr><th scope="row">Start and taxi <small>scenario allowance</small></th><td class="given">${f1(spec.taxi)}</td></tr>
              <tr><th scope="row">Fuel for the flight <small>climb + every leg, from your log</small></th>${cell('flight')}</tr>
              <tr><th scope="row">Legal reserve <small>VFR by day, at ${f1(base.gph)} gal/h normal cruise</small></th>${cell('reserve')}</tr>
              <tr class="tots"><th scope="row">Fuel required <small>taxi + flight + reserve</small></th>${cell('required')}</tr>
            </tbody></table>
          ${yn('met')}
          <div data-spot="stop">${yn('stop')}</div>
        </form>
        <div class="wsact"><button type="button" class="btn" id="fc-check">Check my fuel plan</button><button type="button" class="btn ghost" id="fc-clear">Clear</button></div>
        ${hintLadder(8)}
        <div id="fc-res" aria-live="polite">${g ? resHtml(g) : ''}</div>`);
    },
  };

  // ---------------------------------------------------------------- grading
  const spec = fuelSpec(sc, ac);
  function navGal() { const v = num(ctx.store.step(5).entries?.totGal); return v != null && Number.isFinite(v) ? v : null; }
  function grade() { return gradeChain(spec, st().entries || {}, ctx.D.tolerances, { navGal: navGal() ?? undefined }); }
  function resHtml(g) {
    const fv = (v, r) => (v === '' || v == null ? '' : r.id === 'met' || r.id === 'stop' ? (v === 'yes' ? 'Yes' : 'No') : Number.isFinite(+v) ? f1(+v) + ' gal' : String(v));
    const wrong = g.results.filter((r) => !r.ok);
    return `<p class="score" tabindex="-1">${g.score.right} of ${g.score.total} right${g.results.some((r) => r.carried) ? ` (${g.results.filter((r) => r.carried).length} right from your own earlier numbers)` : ''}${costSpan(8, g.score.right, g.score.total)}</p>${wrong.length ? results({ results: wrong }, fv) : '<p class="ok">Your fuel plan checks out. Fuel requirements, the F of NWKRAFT, is done.</p>'}`;
  }

  // ---------------------------------------------------------------- wiring
  let sayT = 0;
  function update(announce = true) {
    const fp = cur(), pm = persMin();
    host.querySelector('#ftank').innerHTML = tankSvg(fp, pm);
    host.querySelector('#fbars').innerHTML = barsHtml(fp);
    host.querySelector('#fstat').innerHTML = statHtml(fp, pm);
    host.querySelector('#hwv').textContent = `+${wi.hw} kt`; host.querySelector('#obv').textContent = `${f1(wi.onboard)} gal`;
    host.querySelector('#hw').value = wi.hw; host.querySelector('#ob').value = wi.onboard;
    if (announce) { clearTimeout(sayT); sayT = setTimeout(() => { live.textContent = `Groundspeed ${f0(fp.L.gs)} knots. Left at landing ${f1(fp.leftGal)} gallons; legal reserve ${f1(fp.reserveGal)}: ${fp.legal ? 'met' : 'not met'}.`; }, 400); }
    return fp;
  }
  const TRY = {
    a: { hw: 20, ob: cap, why: (fp) => `With full tanks a 20 knot stronger headwind costs ${f1(fp.tripGal - base.tripGal)} gal more: you land with ${f1(fp.leftGal)} gal. Plenty of fuel turns a wind surprise into a longer flight, not an emergency.` },
    b: { hw: 5, ob: reqRounded, why: (fp) => `With only the fuel required on board, 5 knots more headwind than planned is enough: ${f1(fp.leftGal)} gal left at landing is less than the ${f1(fp.reserveGal)} gal reserve. The plan is no longer legal to start (14 CFR 91.151 says “considering wind and forecast weather”).` },
    c: { hw: 0, ob: reqRounded, why: (fp) => `Exactly the fuel required: you land with ${f1(fp.leftGal)} gal, just the reserve. Legal on paper, with no room for any surprise.` },
  };
  const WIRE = {
    plan: () => {
      const hw = host.querySelector('#hw'), ob = host.querySelector('#ob');
      hw.addEventListener('input', () => { wi.hw = +hw.value; update(); });
      ob.addEventListener('input', () => { wi.onboard = r1(+ob.value); update(); });
      host.querySelectorAll('[data-ob]').forEach((b) => b.addEventListener('click', () => { wi.onboard = +b.dataset.ob; update(); }));
      host.querySelector('[data-act="reset"]').addEventListener('click', () => { wi.hw = 0; wi.onboard = base.onboard; update(); });
      host.querySelectorAll('[data-try]').forEach((b) => b.addEventListener('click', () => {
        const t = TRY[b.dataset.try]; wi.hw = t.hw; wi.onboard = t.ob; const fp = update(false);
        host.querySelector('#trywhy').textContent = t.why(fp);
        host.querySelector('#fdesk').scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' });
      }));
    },
    check: () => {
      const form = host.querySelector('#fcform');
      wireHints(host, 8, ctx);
      const save = () => { const en = {}; form.querySelectorAll('[data-f]').forEach((x) => { if (x.tagName === 'INPUT') { if (x.value.trim() !== '') en[x.dataset.f] = x.value.trim(); } else { const c = x.querySelector('input:checked'); if (c) en[x.dataset.f] = c.value; } }); ctx.store.setStep(8, { entries: en }); };
      form.addEventListener('input', save); form.addEventListener('change', save);
      form.addEventListener('submit', (e) => e.preventDefault());
      host.querySelector('#fc-check').addEventListener('click', () => {
        save(); const g = grade(); ctx.store.setStep(8, { graded: Date.now(), score: g.score });
        if (!st().done) ctx.done({ doneAt: Date.now() });
        draw(); host.querySelector('#fc-res .score')?.focus();
      });
      host.querySelector('#fc-clear').addEventListener('click', () => { ctx.store.setStep(8, { entries: {}, graded: false }); draw(); });
    },
  };

  draw();
  window.__plan.fuel = { spec, grade, wi, cur, update: (o = {}) => { Object.assign(wi, o); if (sub === 'plan') return update(false); return cur(); } };
  return { sub: (s, c) => { ctx = c; const nn = PARTS.includes(s) ? s : 'plan'; if (nn !== sub) { sub = nn; draw(); } }, leave: () => { delete window.__plan.fuel; } };
}
