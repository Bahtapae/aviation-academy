// Shared by the pages of the "Ready for the real test?" part: practice test, mistakes, oral exam, word list, search.
import * as Q from './qcard.js';
export { Q };
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const $ = (sel, el = document) => el.querySelector(sel), $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
export const get = (k, or = {}) => { try { return JSON.parse(localStorage.getItem(k)) ?? or; } catch { return or; } };
export const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
export const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
export const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const storageOk = (() => { try { localStorage.setItem('aa-probe', '1'); localStorage.removeItem('aa-probe'); return true; } catch { return false; } })();
export const NOTICE = storageOk ? '' : '<p class="notice">This browser isn’t saving progress (private mode or blocked storage). Your test and your mistakes will be gone when you close the tab.</p>';
export const day = (t) => new Date(t).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
export function when(t, now = Date.now()) { const a = new Date(now), b = new Date(t); a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0); const d = Math.round((b - a) / 864e5); return d <= 0 ? 'today' : d === 1 ? 'tomorrow' : d < 7 ? `in ${d} days` : `on ${day(t)}`; }

let bankP = null;
export function bank() {
  return (bankP ||= fetch('assets/practice/bank.json').then((r) => { if (!r.ok) throw new Error('bank ' + r.status); return r.json(); }).then((B) => {
    B.byId = Object.fromEntries(B.q.map((q) => [q.id, q])); B.slotOf = Object.fromEntries(B.slots.map((s) => [s.id, s])); B.topicOf = Object.fromEntries(B.topics.map((t) => [t.id, t])); return B;
  }).catch((e) => { bankP = null; throw e; }));
}
// the twelve sections, as the course lists them (assets/course.js runs on every page before this one)
export const SECTIONS = window.AACourse.SECTIONS;
export const secOf = (id) => SECTIONS.find((s) => s.id === id);
export const videoHref = (B, v) => `course/${B.v[v].s}/#video-${v}`;
export const LETTER = ['A', 'B', 'C', 'D', 'E'];

// the FAA's figures, with the large view and its ruler
export { figName, figSrc, isChart, figHTML, openFig, bindFigs } from './figs.js';

// ---------- the question card (qcard.js) for a question of the bank, of a lesson or of the examiner ----------
// "(Refer to Figure 20.)" stays, but small; the sentences before the question are the situation; the numbers are a table
const CODED = /^(METAR|SPECI|TAF|PIREP|UU?A |FM\d{6}|K[A-Z]{3} )/;
// ask: false where the question stands above already
// under: a picture that stands under the question
export function questionHTML(q, { tag = 'h2', id = 'qtext', pic = '', under = '', ask: whole = true } = {}) {
  const m = /^(\(Refer to [^)]*\))\s*/.exec(q.q), [sit, ask] = Q.split(esc(m ? q.q.slice(m[0].length) : q.q)), d = (Array.isArray(q.d) ? q.d : String(q.d || '').split('\n')).filter((x) => x.trim());
  const pairs = d.length && d.every((x) => /^[^:]{2,44}: /.test(x)) && !d.some((x) => CODED.test(x));
  const facts = !d.length ? '' : d.some((x) => CODED.test(x)) ? `<pre class="pt-data">${esc(d.join('\n'))}</pre>` : Q.situation(pairs ? d.map((x) => [x.slice(0, x.indexOf(': ')), x.slice(x.indexOf(': ') + 2)]) : d, { title: sit ? 'What you know' : 'The situation' });
  return !whole ? `${facts}${pic}` : `${sit ? Q.situation([sit], { html: true }) : ''}${facts}${pic}${m ? `<p class="qc-ref">${esc(m[1])}</p>` : ''}${Q.ask(Q.stem(ask), { id, tag, html: true })}${under}`;
}
// The FAA's figure stands beside the card. Where there is no room for two columns it stands in the card, under the question,
// so that the question is on the first screen. redraw: what the page does when the window gets narrow or wide
const narrow = matchMedia('(max-width: 860px)');
export const figPlace = (html) => { const f = html ? `<div class="pt-figs">${html}</div>` : ''; return { under: narrow.matches ? f : '', beside: narrow.matches ? '' : f, cls: f && !narrow.matches ? ' with-fig' : '' }; };
export const onNarrow = (redraw) => narrow.addEventListener('change', redraw);
// a finished question to read again: every answer with its reason. order: how the answers stood; mine: the student's answer
export function reviewHTML(q, order, mine = null) {
  return Q.answers(order.map((c) => ({ k: c, right: c === q.a, html: true, t: `${esc(q.c[c])}${q.w?.[c] ? `<small>${esc(q.w[c])}</small>` : ''}` })), { at: 'data-seen', picked: mine, done: true, label: null, cls: 'rd-seen' });
}
export function srcHTML(src, words) { return `<p class="qc-src rd-src">${words ? `FAA: “${esc(words)}” ` : ''}<a href="${esc(src[1])}" target="_blank" rel="noopener">${esc(src[0])}</a></p>`; }
