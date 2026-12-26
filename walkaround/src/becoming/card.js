// Study and Test of Sections 1 and 12, and "When something goes wrong", on the question card of the whole course
// (assets/ready/qcard.js, assets/question.css): the question, what to do, the answers, the result, one orange button.
import * as Q from '../../../assets/ready/qcard.js';
import { esc } from './ui.js';
export { Q };
const cap = (t) => t.replace(/^Right[.!,:]\s*(.)/, (_, c) => c.toUpperCase());
const res = (o) => Q.result(o).replace(' role="status"', '');       // the page has one line of its own that is read out (#live)
export const ask = (t, todo) => Q.ask(t, { id: null }) + Q.todo(todo);
export const choices = (s, order, picked) => Q.answers(order.map((i) => ({ t: s.c[i][0], k: i, right: i === s.a })), { at: 'data-c', picked, done: picked != null, label: null });
// the student has picked one of the answers: why it is wrong, which one is right, and why
export const picked = (s, order, i, more = '') => res({ ok: i === s.a, mine: esc(cap(s.c[i][1])), letter: Q.LETTERS[order.indexOf(s.a)], why: esc(cap(s.c[s.a][1])), more });
// it is over. fix: one sentence before the reason (where it belongs, which number is right)
export const verdict = (ok, text, fix = '', { more = '', word = null } = {}) => res({ ok, word, mine: esc(fix), why: esc(ok && fix ? `${fix} ${cap(text)}` : cap(text)), more });
// wrong, but the student may try once more
export const again = (text) => res({ ok: false, mine: `${esc(text)} <b>Try again.</b>` });
export const next = (at, word = Q.WORDS.next) => Q.foot(Q.button(word, `data-primary ${at}`));
export const check = (off) => Q.foot(Q.button(Q.WORDS.check, 'data-check', { off }));
