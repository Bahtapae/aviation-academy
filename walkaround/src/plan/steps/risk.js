// Step 2, Pilot and risk check: IMSAFE and PAVE as illustrated cards (the PHAK's own questions, a made-up example for
// each), a PAVE sorting game, the personal minimums builder (saved for the weather step) and eight graded scenario
// questions. Four parts, one tab each: #/2/imsafe, #/2/pave, #/2/minimums, #/2/check.
import { esc, fmt, lesson, fact, kindTag, mcq, feedback, tabs, factCites } from '../ui.js';
import { hintLadder, wireHints, costSpan, fillCost } from '../hints.js';

const ICON = {
  thermo: '<path d="M10 4.5a2 2 0 0 1 4 0v9.2a4 4 0 1 1-4 0z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="17" r="2.1" fill="currentColor"/><path d="M12 9v7" stroke="currentColor" stroke-width="1.8"/>',
  pill: '<rect x="3.2" y="8.2" width="17.6" height="7.6" rx="3.8" transform="rotate(-35 12 12)" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9.3 8.1l5.4 7.7" stroke="currentColor" stroke-width="1.8"/>',
  bolt: '<path d="M13.5 2.8 5.5 13.4h5.6l-1 7.8 8.1-10.7h-5.6z" fill="currentColor"/>',
  glass: '<path d="M6 3.5h12l-1.4 7.2a4.7 4.7 0 0 1-9.2 0z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 15.5v4.5M8 20.5h8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M6.6 7.2h10.8" stroke="currentColor" stroke-width="1.5"/>',
  moon: '<path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z" fill="currentColor"/><path d="M16 4.5h3.2L16 8h3.2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10.1A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m11.4 9.6-1.6 3.2h3l-1.5 3.1" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
  pilot: '<circle cx="12" cy="8" r="3.6" fill="currentColor"/><path d="M6.6 7.3c.4-3 2.7-4.8 5.4-4.8s5 1.8 5.4 4.8" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="5.2" y="6.6" width="2.2" height="3.6" rx="1" fill="currentColor"/><rect x="16.6" y="6.6" width="2.2" height="3.6" rx="1" fill="currentColor"/><path d="M4.5 21c.6-4.4 3.6-6.9 7.5-6.9s6.9 2.5 7.5 6.9z" fill="currentColor"/>',
  plane: '<path d="M21 15.5v-2l-8-5V3.8a1.5 1.5 0 0 0-3 0V8.5l-8 5v2l8-2.5V18l-2 1.5V21l3.5-1 3.5 1v-1.5L13 18v-5z" fill="currentColor"/>',
  cloud: '<path d="M7 18.5h10.2a3.8 3.8 0 0 0 .5-7.6 5.6 5.6 0 0 0-10.8 1.3A3.2 3.2 0 0 0 7 18.5z" fill="currentColor"/><path d="M9 20.5l-1 2M13 20.5l-1 2M17 20.5l-1 2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  clock: '<circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5V12l3.2 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
};
const icon = (k, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[k] || ''}</svg>`;
const PAVE_L = ['P', 'A', 'V', 'E'];

export function render(host, ctx) {
  const draw = () => {
    const sub = ['imsafe', 'pave', 'minimums', 'check'].includes(ctx.sub) ? ctx.sub : 'imsafe';
    const st = ctx.store.step(2), qs = ctx.D.scenario.risk.questions;
    const done = { imsafe: !!st.imsafeSeen, pave: Object.keys(st.sort || {}).length === ctx.D.risk.sort.items.length, minimums: !!ctx.store.minimums(), check: qs.every((q) => st.answers?.[q.id] != null) };
    host.innerHTML = `<div class="page risk">
      <p class="kicker">Step 2 of 10</p><h2 class="step">Pilot and risk check</h2>
      <p class="lede">Before the airplane, the weather or the route: you. IMSAFE checks the pilot, PAVE sorts every risk of the trip into four places, and your personal minimums are the limits you set for yourself before there is a trip to want.</p>
      ${tabs(2, [{ id: 'imsafe', label: 'IMSAFE', done: done.imsafe }, { id: 'pave', label: 'PAVE', done: done.pave }, { id: 'minimums', label: 'Personal minimums', done: done.minimums }, { id: 'check', label: 'Check yourself', done: done.check }], sub)}
      <div id="part">${PARTS[sub](ctx)}</div>
      ${nextBar(sub)}
    </div>`;
    WIRE[sub](host.querySelector('#part'), ctx, draw);
    if (sub === 'imsafe' && !st.imsafeSeen) ctx.store.setStep(2, { imsafeSeen: Date.now() });
  };
  draw();
  return { sub: (s, c) => { ctx = c; draw(); } };
}
function nextBar(sub) {
  const order = ['imsafe', 'pave', 'minimums', 'check'], i = order.indexOf(sub), nm = { imsafe: 'IMSAFE', pave: 'PAVE', minimums: 'Personal minimums', check: 'Check yourself' };
  const prev = i > 0 ? `<a class="btn ghost" href="#/2/${order[i - 1]}">‹ ${nm[order[i - 1]]}</a>` : '<a class="btn ghost" href="#/1">‹ Step 1</a>';
  const next = i < 3 ? `<a class="btn" href="#/2/${order[i + 1]}">${nm[order[i + 1]]} ›</a>` : '<a class="btn" href="#/3">Step 3: Weather ›</a>';
  return `<div class="next">${prev}${next}</div>`;
}

// ---------------------------------------------------------------- IMSAFE
const PARTS = {
  imsafe: (ctx) => {
    const R = ctx.D.risk;
    return lesson('risk-imsafe', `<p class="intro">${fact('imsafe', { short: true })} <span class="cite">PHAK 2-8</span></p>
      <ol class="ims">${R.imsafe.map((c, i) => `<li class="imc" style="--i:${i}">
        <div class="imh"><span class="big" aria-hidden="true">${c.L}</span>${icon(c.icon, 'imi')}<h4>${esc(c.word)}</h4></div>
        <p class="phq">${kindTag('guidance')} ${esc(c.q)}</p>
        <p class="ex">${kindTag('scenario')} <b>For example:</b> ${esc(c.example)}</p>
        <details class="take"><summary>What the FAA says</summary><p>${esc(c.take)}</p>${factCites(c.facts)}</details>
      </li>`).join('')}</ol>
      <div class="card law"><p>${fact('alcohol-8h')}</p><p class="small">${fact('alcohol-hangover')}</p></div>`);
  },
  pave: (ctx) => {
    const R = ctx.D.risk, st = ctx.store.step(2), sort = st.sort || {};
    return `${lesson('risk-pave', `<p class="intro">${fact('pave', { short: true })} <span class="cite">PHAK 2-8 to 2-10, Figure 2-7</span></p>
      <div class="paveq">${R.pave.map((c) => `<section class="pq pq-${c.L}" aria-labelledby="pq-${c.L}">
        <div class="pqh"><span class="big" aria-hidden="true">${c.L}</span>${icon(c.icon, 'pqi')}<h4 id="pq-${c.L}">${esc(c.word)}</h4></div>
        <p class="phq">${kindTag('guidance')} ${esc(c.q)}</p>
        <p class="here"><b>On this flight:</b> ${esc(c.here)}</p>${factCites(c.facts)}
        <ul class="sorted" aria-label="Items you sorted into ${esc(c.word)}">${R.sort.items.filter((it) => sort[it.id] && it.answer === c.L).map((it) => `<li>${esc(it.text)}</li>`).join('')}</ul>
      </section>`).join('')}</div>
      <p class="small">${fact('pave-e', { short: true })} <span class="cite">PHAK 2-10</span></p>`)}
      <section class="card sortgame" aria-labelledby="sg-h">
        <h3 id="sg-h">Sort the risks of this flight</h3>
        <p class="small">${esc(R.sort.about)} Your first answer for each one counts.</p>
        <ol class="sgl">${R.sort.items.map((it) => sortItem(it, sort[it.id])).join('')}</ol>
        <p class="score" aria-live="polite" id="sg-score">${sortScore(R, sort)}</p>
      </section>`;
  },
  minimums: (ctx) => {
    const M = ctx.D.risk.minimums, saved = ctx.store.minimums() || {}, sc = ctx.D.scenario, dest = sc.airports[sc.route.to];
    return lesson('risk-minimums', `<p class="intro">${fact('personal-minimums')}</p>
      <p class="small">${fact('personal-minimums-checklist')} ${fact('legal-vs-smart', { short: true })}</p>
      <form class="mins card" id="mins" novalidate>
        <p class="small">Nothing is filled in for you. The grey mark on each scale is the legal floor at ${esc(dest.name)} (${dest.id}), a Class D surface area while the tower is open. Your limit can't be lower than the law, and it is usually higher.</p>
        ${M.fields.map((f) => minField(f, saved[f.id])).join('')}
        <fieldset class="mf night"><legend>${esc(M.night.label)}</legend>
          <div class="seg">${M.night.options.map(([v, t]) => `<label><input type="radio" name="night" value="${v}" ${saved.night === v ? 'checked' : ''}><span>${esc(t)}</span></label>`).join('')}</div>
        </fieldset>
        <div class="mf res"><label for="m-reserve">${esc(M.reserve.label)}</label>
          <div class="mrow"><input type="number" id="m-reserve" inputmode="numeric" min="${M.reserve.min}" max="${M.reserve.max}" step="${M.reserve.step}" value="${saved.reserveMin ?? ''}" placeholder="—" aria-describedby="m-reserve-d"><span class="unit">${esc(M.reserve.unit)}</span></div>
          <p class="small" id="m-reserve-d">${kindTag('legal')} ${esc(M.reserve.why)}</p></div>
        <div class="mact"><button type="submit" class="btn">Save my minimums</button><span id="mins-msg" role="status" aria-live="polite">${saved.at ? `Saved ${new Date(saved.at).toLocaleDateString()}. Step 3 checks the forecast against these.` : ''}</span></div>
      </form>
      <p class="small">The legal floors shown are 14 CFR 91.155(c) and (d) for a Class D surface area only. Other airspace, and night, have other minimums; Step 3 draws them.</p>`);
  },
  check: (ctx) => {
    const qs = ctx.D.scenario.risk.questions, a = ctx.store.step(2).answers || {}, n = qs.filter((q) => a[q.id] != null).length, right = qs.filter((q) => a[q.id] === q.answer).length;
    return lesson('risk-check', `<p class="intro">Eight questions about this trip. Pick an answer to see why it is right or wrong, the FAA source, and the lesson to go back to. Your first answer counts.</p>
      ${ctx.store.minimums() ? '' : '<p class="note">Save your <a href="#/2/minimums">personal minimums</a> too: this step is done when they are saved and every question is answered.</p>'}
      ${hintLadder(2)}
      <div class="qs">${qs.map((q, i) => mcq(q, i + 1, a[q.id] ?? null)).join('')}</div>
      <p class="score" id="q-score" aria-live="polite">${n ? `${right} of ${qs.length} right on the first try${n < qs.length ? ` (${qs.length - n} still to answer)` : ''}.` : ''}</p><p class="small">${costSpan(2, n ? right : "", qs.length)}</p>`);
  },
};
function sortItem(it, got) {
  const done = got != null;
  return `<li class="sgi ${done ? (got === it.answer ? 'ok' : 'no') : ''}" data-it="${it.id}"><p>${esc(it.text)}</p>
    <div class="sgb" role="group" aria-label="Which PAVE item?">${PAVE_L.map((L) => `<button type="button" data-pave="${L}" ${done ? 'disabled' : ''} class="${done && L === it.answer ? 'right' : done && L === got ? 'wrong' : ''}" aria-label="${{ P: 'Pilot', A: 'Aircraft', V: 'enVironment', E: 'External pressures' }[L]}">${L}</button>`).join('')}</div>
    <p class="why" aria-live="polite">${done ? `${got === it.answer ? '<b>Right.</b>' : `<b>It's ${it.answer}.</b>`} ${esc(it.why)}` : ''}</p></li>`;
}
function sortScore(R, sort) {
  const n = Object.keys(sort).length, ok = R.sort.items.filter((it) => sort[it.id] === it.answer).length;
  return n ? `${ok} of ${n} right on the first try${n < R.sort.items.length ? `, ${R.sort.items.length - n} to go` : ''}.` : '';
}
function minField(f, v) {
  const val = v ?? '', pct = (x) => (((x - f.min) / (f.max - f.min)) * 100).toFixed(1);
  return `<div class="mf" data-f="${f.id}"><label for="m-${f.id}">${esc(f.label)}</label>
    <div class="mrow"><input type="range" id="m-${f.id}-r" min="${f.min}" max="${f.max}" step="${f.step}" value="${val === '' ? f.min : val}" aria-label="${esc(f.label)} slider" ${val === '' ? 'data-empty="1"' : ''}>
      <input type="number" id="m-${f.id}" inputmode="decimal" min="${f.min}" max="${f.max}" step="${f.step}" value="${val}" placeholder="—" aria-describedby="m-${f.id}-d"><span class="unit">${esc(f.unit)}</span></div>
    <div class="scale" aria-hidden="true">${f.legal != null ? `<i class="legal" style="left:${pct(f.legal)}%"></i>` : ''}<i class="mine" style="left:${val === '' ? 0 : pct(+val)}%" ${val === '' ? 'hidden' : ''}></i></div>
    <p class="small" id="m-${f.id}-d">${f.legal != null ? kindTag('legal') + ' Legal floor: ' + fmt(f.legal, f.step < 1 ? 1 : 0) + ' ' + esc(f.unit) + '. ' : ''}${esc(f.legalWhy)}</p>
    <p class="warn" hidden></p></div>`;
}

// ---------------------------------------------------------------- wiring
const WIRE = {
  imsafe: (el) => {
    el.querySelectorAll('details.take').forEach((d) => d.addEventListener('toggle', () => d.closest('.imc').classList.toggle('open', d.open)));
  },
  pave: (el, ctx, redraw) => {
    el.querySelectorAll('.sgi [data-pave]').forEach((b) => b.addEventListener('click', () => {
      const li = b.closest('.sgi'), id = li.dataset.it, st = ctx.store.step(2), sort = { ...(st.sort || {}) };
      if (sort[id]) return;
      sort[id] = b.dataset.pave; ctx.store.setStep(2, { sort });
      const it = ctx.D.risk.sort.items.find((x) => x.id === id);
      li.outerHTML = sortItem(it, sort[id]);
      el.querySelector('#sg-score').textContent = sortScore(ctx.D.risk, sort);
      // the item drops into its quadrant above
      const ul = el.querySelector(`.pq-${it.answer} .sorted`); if (ul) { const x = document.createElement('li'); x.textContent = it.text; x.className = 'new'; ul.appendChild(x); }
      el.querySelector(`.sgi[data-it="${id}"] .why`)?.focus?.();
      ctx.redrawRail(); maybeDone(ctx);
      if (Object.keys(sort).length === ctx.D.risk.sort.items.length) redraw();
    }));
  },
  minimums: (el, ctx, redraw) => {
    const M = ctx.D.risk.minimums, form = el.querySelector('#mins');
    const sync = (f, v, from) => {
      const box = form.querySelector(`[data-f="${f.id}"]`), num = box.querySelector('input[type=number]'), rng = box.querySelector('input[type=range]'), mine = box.querySelector('.mine'), warn = box.querySelector('.warn');
      if (from !== 'num') num.value = v; if (from !== 'rng') { rng.value = v === '' ? f.min : v; } rng.removeAttribute('data-empty');
      const x = Number(v); mine.hidden = v === '' || !Number.isFinite(x);
      if (!mine.hidden) mine.style.left = `${Math.max(0, Math.min(100, ((x - f.min) / (f.max - f.min)) * 100)).toFixed(1)}%`;
      const low = f.legal != null && Number.isFinite(x) && v !== '' && x < f.legal;
      warn.hidden = !low; warn.textContent = low ? `That's below the legal floor of ${fmt(f.legal, f.step < 1 ? 1 : 0)} ${f.unit}. The law still applies, so your limit can't be lower.` : '';
      num.setAttribute('aria-invalid', low ? 'true' : 'false');
    };
    for (const f of M.fields) {
      const box = form.querySelector(`[data-f="${f.id}"]`);
      box.querySelector('input[type=range]').addEventListener('input', (e) => sync(f, e.target.value, 'rng'));
      box.querySelector('input[type=number]').addEventListener('input', (e) => sync(f, e.target.value, 'num'));
    }
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const out = { at: Date.now() }, msg = form.querySelector('#mins-msg'), miss = [];
      for (const f of M.fields) { const v = form.querySelector('#m-' + f.id).value.trim(), x = Number(v); if (v === '' || !Number.isFinite(x)) { miss.push(f.label.toLowerCase()); continue; } if (f.legal != null && x < f.legal) { msg.textContent = `${f.label}: below the legal floor. Raise it to at least ${fmt(f.legal, f.step < 1 ? 1 : 0)} ${f.unit}.`; form.querySelector('#m-' + f.id).focus(); return; } out[f.id] = x; }
      const night = form.querySelector('input[name=night]:checked')?.value; if (!night) miss.push('night flying');
      if (miss.length) { msg.textContent = `Set ${miss.join(', ')} first.`; return; }
      out.night = night; const r = form.querySelector('#m-reserve').value.trim(); if (r !== '') { const x = Number(r); if (!Number.isFinite(x) || x < M.reserve.min) { msg.textContent = `A personal reserve below the legal ${M.reserve.min} minutes isn't allowed by day.`; return; } out.reserveMin = x; }
      ctx.store.setMinimums(out); msg.textContent = 'Saved. Step 3 checks the forecast against these, and Step 8 draws your fuel reserve.';
      ctx.redrawRail(); maybeDone(ctx);
      el.closest('.page').querySelector('.tabs a[href="#/2/minimums"]')?.insertAdjacentHTML('afterbegin', el.closest('.page').querySelector('.tabs a[href="#/2/minimums"] .ck') ? '' : '<span class="ck" aria-label="done">✓</span>');
    });
  },
  check: (el, ctx) => {
    const qs = ctx.D.scenario.risk.questions;
    el.querySelectorAll('.q').forEach((box) => box.querySelectorAll('input[type=radio]').forEach((r) => r.addEventListener('change', () => {
      const q = qs.find((x) => x.id === box.dataset.q), st = ctx.store.step(2), answers = { ...(st.answers || {}) };
      if (answers[q.id] != null) return;   // first answer counts
      answers[q.id] = r.value; ctx.store.setStep(2, { answers });
      box.querySelectorAll('label').forEach((l) => { const v = l.querySelector('input').value; l.classList.toggle('ok', v === q.answer); l.classList.toggle('no', v === r.value && v !== q.answer); l.querySelector('input').disabled = true; });
      box.querySelector('.fbw').innerHTML = feedback(q, r.value);
      const n = qs.filter((x) => answers[x.id] != null).length, right = qs.filter((x) => answers[x.id] === x.answer).length;
      el.querySelector('#q-score').textContent = `${right} of ${qs.length} right on the first try${n < qs.length ? ` (${qs.length - n} still to answer)` : ''}.`;
      const hc = el.querySelector('[data-hc="2"]'); if (hc) { hc.dataset.r = right; fillCost(el, 2, ctx.store); }
      maybeDone(ctx);
    })));
    wireHints(el, 2, ctx);
    // answered questions stay locked
    const a = ctx.store.step(2).answers || {};
    el.querySelectorAll('.q').forEach((box) => { if (a[box.dataset.q] != null) box.querySelectorAll('input').forEach((i) => { i.disabled = true; }); });
  },
};
/** Step 2 is done when the minimums are saved and every question is answered */
function maybeDone(ctx) {
  const st = ctx.store.step(2), qs = ctx.D.scenario.risk.questions;
  if (!st.done && ctx.store.minimums() && qs.every((q) => st.answers?.[q.id] != null)) { const right = qs.filter((q) => st.answers[q.id] === q.answer).length; ctx.done({ score: { right, total: qs.length } }); }
}
