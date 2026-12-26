// Shared by the pages of the "Ready for the real test?" part: practice test, mistakes, oral exam, word list, search.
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

// ---------- what a finished question shows: why each answer is right or wrong, the FAA's words, and where to learn it ----------
export function whyHTML(q, order = [0, 1, 2]) {
  return `<ul class="rd-why">${order.map((i, k) => `<li class="${i === q.a ? 'ok' : ''}"><b>${LETTER[k]}</b><span>${i === q.a ? '<i>Right.</i> ' : ''}${esc(q.w[i])}</span></li>`).join('')}</ul>`;
}
export function srcHTML(src, words) { return `<p class="rd-src">${words ? `FAA: “${esc(words)}” ` : ''}<a href="${esc(src[1])}" target="_blank" rel="noopener">${esc(src[0])}</a></p>`; }
export function learnHTML(B, q) {
  const v = B.v[q.v], s = secOf(v.s);
  return `<p class="rd-learn"><a class="btn small" href="${videoHref(B, q.v)}">Watch: ${esc(v.t)}</a>${v.go ? `<a class="btn small ghost" href="${esc(v.go)}">Practice it in Section ${s.n}</a>` : ''}</p>`;
}
