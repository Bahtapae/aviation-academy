// Section 9 on the question card of the whole course (assets/ready/qcard.js). The pieces that the Study, the Test, the
// Review and the activities share: a long task split into the situation and the question, the short questions of a look,
// the clues, the result with its list of what went wrong, and the page's sources.
import * as Q from '../../../assets/ready/qcard.js';
export { Q };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const whole = (h) => ['b', 'i', 'span'].every((t) => (h.match(new RegExp(`<${t}[ >]`, 'g')) || []).length === (h.match(new RegExp(`</${t}>`, 'g')) || []).length);
// "The wind is from the right. Which heading tracks it?": the last sentence is the question, what stands before it the situation
export function split(h) {
  h = String(h).trim(); const i = h.lastIndexOf('. '); if (!/\?$/.test(h) || i < 0) return ['', h];
  const a = h.slice(0, i + 1), b = h.slice(i + 2).trim(); return whole(a) && whole(b) ? [a, b] : ['', h];
}
// a task as the card shows it: facts are [name, value] pairs (HTML values), ask may be HTML
export function task(ask, todo = '', facts = null) {
  const [sit, q] = split(ask);
  return `${sit ? Q.situation([sit], { html: true }) : ''}${facts && facts.length ? Q.situation(facts, { html: true }) : ''}${Q.ask(q, { id: 'ask', html: true })}${Q.todo(todo, true)}`;
}
// a short question between two texts: after a wrong answer the student picks again. at: the button's attribute without its value
export function mini(q, choices, answer, pick, at) {
  const right = pick === answer, wrong = pick != null && !right;
  return `<div class="qc-mini"${right ? ' data-done' : ''}><p class="qc-q">${q}</p>${Q.answers(choices.map(([t], k) => ({ t, k, right: k === answer, html: true, ...(wrong && k === pick ? { st: 'wrong', off: true } : {}) })), { at, picked: pick ?? null, done: right, label: '', letters: false })}
    ${pick != null ? result(right, choices[pick][1] + (wrong ? ' Pick another answer.' : '')) : ''}</div>`;
}
export const clues = (list, n, at) => `<div class="qc-clue">${list.slice(0, n).map((c, i) => `<p class="clue"><b>Clue ${i + 1}:</b> ${c}</p>`).join('')}${n < list.length ? `<button type="button" class="qc-link" ${at}>Give me a clue (${n + 1} of ${list.length})</button>` : ''}</div>`;
// html: why; notes: a list of what went wrong [{ kind, say }]; more: HTML after it
export function result(ok, html, { notes = [], more = '' } = {}) {
  const list = notes.length ? `<ul class="qc-notes">${notes.map((q) => `<li data-kind="${esc(q.kind)}">${q.html ? q.say : esc(q.say)}</li>`).join('')}</ul>` : '';
  if (!ok && notes.length && notes.every((q) => q.kind === 'blank')) return Q.result({ ok: false, wait: true, mine: '', more: list });
  return Q.result(ok ? { ok, why: html, more: list + more } : { ok, mine: html, more: list + more });
}
export const sources = (list) => (list && list.length ? Q.source(list.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join(' · ')) : '');
