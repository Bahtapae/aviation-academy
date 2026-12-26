// The briefing cards, the guided flight and its scenario on the question card of the whole course (assets/ready/qcard.js).
// Here an answer can hold words that open their meaning, a missed one can be tried again, and the airplane waits meanwhile.
import * as Q from '../../../assets/ready/qcard.js';
export { Q };
// list: [{ t: HTML, k }]; at: the page's attribute for the click; cls 'jopt' lets a word inside an answer open its meaning
export const opts = (list, at, o = {}) => Q.answers(list.map((x) => ({ html: true, ...x })), { at, label: null, ...o });
// what became of one answer: 'right', 'wrong' or 'dim'; mine: the student picked it; why: the reason, under the answer
export function tell(b, st, { mine = false, why = '' } = {}) {
  b.classList.remove('right', 'wrong', 'dim', 'mine'); if (st) b.classList.add(st); b.querySelectorAll('em,small').forEach((x) => x.remove()); b.setAttribute('aria-pressed', String(mine));
  const w = st === 'right' ? (mine ? 'Your answer' : 'Right answer') : st === 'wrong' ? 'Your answer' : '';
  if (why) (b.querySelector('span') || b).insertAdjacentHTML('beforeend', `<small>${why}</small>`);
  if (w) b.insertAdjacentHTML('beforeend', `<em>${Q.icon(st === 'right' ? 'ok' : 'no')}${w}</em>`);
}
// ok: true, false or 'mid' (a decision that is neither); text and more are HTML
export const said = (ok, text, { word = null, more = '' } = {}) => Q.result({ ok: ok === true, wait: ok === 'mid', word: word || (ok === 'mid' ? 'Partly.' : null), [ok === true ? 'why' : 'mine']: text, more });
// the card knows that it is answered: the spaces for the words over the answers, and the keys, follow it
export const setDone = (el, on = true) => { const c = el.closest('.qc'); if (c) { if (on) c.dataset.done = ''; else delete c.dataset.done; } };
