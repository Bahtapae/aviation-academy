// The graded worksheet that Steps 3 and 9 share (the paper-styled form Steps 6 and 7 introduced): number rows,
// yes/no rows and multiple-choice rows, saved as the student types, graded with grade.js, and the result list with
// its lesson links. sheet() returns the HTML; wireSheet() makes it work.
import { esc, fmt, results } from './ui.js';
import { hintLadder, wireHints, hintCost } from './hints.js';

/**
 * sections: [{ caption, rows: [{ id, name, unit, small, type: 'num' (default) | 'yn' | 'mc', options: [[value, label]] }] }]
 * spec: the grading spec (its fields give the labels); en: saved entries; g: the graded result or null
 */
export function sheet(n, prefix, spec, sections, en = {}, g = null) {
  const F = Object.fromEntries(spec.fields.map((f) => [f.id, f]));
  const mark = (id) => { const r = g?.results.find((x) => x.id === id); return r ? (r.ok ? 'ok' : 'no') : ''; };
  const mk = (id) => `<span class="mk" aria-hidden="true">${mark(id) === 'ok' ? '✓' : mark(id) === 'no' ? '✗' : ''}</span>`;
  const label = (r) => F[r.id]?.label || r.name;
  const num = (r) => r.type === 'given' ? `<tr class="given"><th scope="row">${r.name}</th><td class="in"><output id="${prefix}-${r.id}">${esc(fmt(r.value, Number.isInteger(r.value) ? 0 : 1))}</output><span class="u">${r.unit || ''}</span></td></tr>`
    : `<tr><th scope="row">${r.name}${r.small ? `<small>${r.small}</small>` : ''}</th><td class="in ${mark(r.id)}"><input id="${prefix}-${r.id}" data-f="${r.id}" ${r.type === 'text' ? 'autocapitalize="characters" spellcheck="false"' : 'inputmode="decimal"'} autocomplete="off" aria-label="${esc(label(r))}" value="${esc(en[r.id] ?? '')}"><span class="u">${r.unit || ''}</span>${mk(r.id)}</td></tr>`;
  const opts = (r) => (r.type === 'yn' ? [['yes', 'Yes'], ['no', 'No']] : r.options);
  const choice = (r) => `<fieldset class="yn ${r.type === 'mc' ? 'mc' : ''} ${mark(r.id)}" data-f="${r.id}"><legend>${r.name}</legend>${opts(r).map(([v, t]) => `<label><input type="radio" name="${prefix}-${r.id}" value="${esc(v)}" ${en[r.id] === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}${mk(r.id)}</fieldset>`;
  return `<form class="ws paper" id="${prefix}form" novalidate>${sections.map((s) => {
    let h = '', rows = [];
    const flush = () => { if (rows.length) { h += `<table class="wst">${!h && s.caption ? `<caption>${s.caption}</caption>` : ''}<tbody>${rows.join('')}</tbody></table>`; rows = []; } };
    if (s.caption && s.rows[0]?.type && s.rows[0].type !== 'num') h += `<h4 class="wsc">${s.caption}</h4>`;
    for (const r of s.rows) { if (!r.type || r.type === 'num' || r.type === 'given' || r.type === 'text') rows.push(num(r)); else { flush(); h += choice(r); } }
    flush();
    return h;
  }).join('')}</form>
  <div class="wsact"><button type="button" class="btn" id="${prefix}-check">Check my answers</button><button type="button" class="btn ghost" id="${prefix}-clear">Clear</button></div>
  ${hintLadder(n)}
  <div id="${prefix}-res" aria-live="polite"></div>`;
}

/** the result block: the score (minus hint points) and every wrong answer with its likely cause and lesson */
export function resultHtml(n, store, g, fmtv, doneText) {
  const wrong = g.results.filter((r) => !r.ok), cost = hintCost(store, n), carried = g.results.filter((r) => r.carried).length;
  return `<p class="score" tabindex="-1">${g.score.right} of ${g.score.total} right${carried ? ` (${carried} right from your own earlier answers)` : ''}${cost ? ` · hints used: −${cost} point${cost === 1 ? '' : 's'}, score ${Math.max(0, g.score.right - cost)} of ${g.score.total}` : ''}</p>${wrong.length ? results({ results: wrong }, fmtv) : `<p class="ok">${doneText}</p>`}`;
}

/** wire a sheet: save on input, grade on Check, clear on Clear. grade() -> gradeChain result */
export function wireSheet(host, { n, prefix, ctx, grade, fmtv, doneText, redraw }) {
  const form = host.querySelector(`#${prefix}form`); if (!form) return;
  const save = () => {
    const en = {};
    form.querySelectorAll('[data-f]').forEach((x) => { if (x.tagName === 'INPUT') { if (x.value.trim() !== '') en[x.dataset.f] = x.value.trim(); } else { const c = x.querySelector('input:checked'); if (c) en[x.dataset.f] = c.value; } });
    ctx.store.setStep(n, { entries: en });
  };
  form.addEventListener('input', save); form.addEventListener('change', save);
  form.addEventListener('submit', (e) => e.preventDefault());
  const res = host.querySelector(`#${prefix}-res`);
  const show = () => { const s = ctx.store.step(n); if (s.graded) res.innerHTML = resultHtml(n, ctx.store, grade(), fmtv, doneText); };
  host.querySelector(`#${prefix}-check`).addEventListener('click', () => {
    save(); const g = grade(); ctx.store.setStep(n, { graded: Date.now(), score: g.score, hintCost: hintCost(ctx.store, n) });
    if (!ctx.store.step(n).done) ctx.done({ doneAt: Date.now() });
    redraw(); host.querySelector(`#${prefix}-res .score`)?.focus();
  });
  host.querySelector(`#${prefix}-clear`).addEventListener('click', () => { ctx.store.setStep(n, { entries: {}, graded: false }); redraw(); });
  wireHints(host, n, ctx, show);
  show();
}
/** a value for the result lines: numbers with commas, choices by their label */
export function fmtWith(labels) {
  return (v, r) => {
    if (v === '' || v == null) return '';
    if (labels[r.id]) return labels[r.id][v] || String(v);
    const x = +String(v).replace(/,/g, '');
    if (r.unit === 'MHz' && Number.isFinite(x)) { let t = x.toFixed(3).replace(/0+$/, ''); if (t.endsWith('.')) t += '0'; return `${t} MHz`; }
    return Number.isFinite(x) ? `${fmt(x, Math.abs(x) < 100 && !Number.isInteger(x) ? 1 : 0)}${r.unit ? (r.unit === '°' ? '°' : ' ' + r.unit) : ''}` : String(v);
  };
}
