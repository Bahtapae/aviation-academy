// The hint ladder (planning/data/hints.json): three levels for each graded step, a nudge, then the concept, then a
// worked example with different numbers. Each level opened costs points off that step's score (hints.json "cost").
// The level reached is saved with the step (store step n: { hint: 0..3 }), so a reload doesn't hand hints out free.
import D from './data.js';
import { esc, cites } from './ui.js';

const NAMES = ['Nudge', 'The idea', 'Worked example (different numbers)'];
export const hintLevel = (store, n) => store.step(n).hint || 0;
export const hintCost = (store, n) => hintLevel(store, n) * (D.hints?.cost ?? 1);

/** the ladder's place in a page; wireHints fills it */
export const hintLadder = (n) => `<div class="hints" data-hints="${n}"></div>`;

/** a step's ladder, or a capstone task's ('cap-wx'): its own nudge, then the matching step's idea and worked example */
export function ladderFor(n) {
  const k = String(n), H = D.hints?.steps?.[k]; if (H) return H;
  const t = D.hints?.tasks?.[k.replace(/^cap-/, '')], S = t && D.hints.steps[String(t.from)];
  return t && S ? { levels: [t.nudge, ...S.levels.slice(1)], facts: S.facts } : null;
}
function html(store, n) {
  const H = ladderFor(n); if (!H) return '';
  const lv = hintLevel(store, n), cost = D.hints.cost ?? 1;
  const shown = H.levels.slice(0, lv).map((t, i) => `<li class="hl${i + 1}"><b>${NAMES[i]}.</b> ${esc(t)}</li>`).join('');
  const src = H.facts.map((f) => D.sources.facts[f]).filter(Boolean).map((f) => cites(f)).filter(Boolean).join('; ');
  return `<div class="hintbox" role="group" aria-label="Hints"><div class="hb-h"><span class="hb-t">Hints</span><span class="hb-c">${lv ? `${lv} of 3 used · −${lv * cost} point${lv * cost === 1 ? '' : 's'}` : `3 levels · each costs ${cost} point${cost === 1 ? '' : 's'}`}</span></div>
    ${lv ? `<ol class="hb-l">${shown}</ol>` : ''}
    ${lv < 3 ? `<button type="button" class="btn sm ghost hb-more">${lv ? 'Next hint' : 'Show a hint'} (−${cost} point${cost === 1 ? '' : 's'})</button>` : `<p class="cite">${src}</p>`}</div>`;
}
/** a place in a score line for the hint cost: " · hints used: -2 points, score 7 of 12" (filled by wireHints) */
export const costSpan = (n, right, total) => `<span class="hcost" data-hc="${n}" data-r="${right ?? ''}" data-t="${total ?? ''}"></span>`;
export function fillCost(host, n, store) {
  host.querySelectorAll(`[data-hc="${n}"]`).forEach((el) => {
    const c = hintCost(store, n), r = el.dataset.r === '' ? NaN : +el.dataset.r, t = +el.dataset.t;
    el.textContent = c ? ` · hints used: −${c} point${c === 1 ? '' : 's'}${Number.isFinite(r) && t ? `, score ${Math.max(0, r - c)} of ${t}` : ''}` : '';
  });
}
/** fill and wire every hint ladder in host for step n; onChange (optional) re-shows a score that the cost changed */
export function wireHints(host, n, ctx, onChange) {
  host.querySelectorAll(`[data-hints="${n}"]`).forEach((el) => {
    const draw = () => {
      el.innerHTML = html(ctx.store, n);
      el.querySelector('.hb-more')?.addEventListener('click', () => {
        ctx.store.setStep(n, { hint: Math.min(3, hintLevel(ctx.store, n) + 1) });
        draw(); el.querySelector(`.hb-l li:last-child`)?.setAttribute('tabindex', '-1'); el.querySelector('.hb-l li:last-child')?.focus();
        fillCost(host, n, ctx.store); onChange?.();
      });
    };
    draw();
  });
  fillCost(host, n, ctx.store);
}
