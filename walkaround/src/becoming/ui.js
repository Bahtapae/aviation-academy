// Small pieces the whole app uses: escaping, saved progress, shuffling, gentle moves of the focus and the page.
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
export const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const phone = () => matchMedia('(max-width: 859px)').matches;
export function shuffle(n, rnd = Math.random) { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export const focus = (el) => { if (el) try { el.focus({ preventScroll: true }); } catch { el.focus(); } };
// (on a phone the question box has no frame of its own, so look at what is in it)
export const show = (el) => { if (el && getComputedStyle(el).display === 'contents') el = el.querySelector('.verdict,.mile') || el.lastElementChild; if (!el) return; const r = el.getBoundingClientRect(), b = innerHeight - 12; if (r.bottom > b || r.top < 70) scrollBy({ top: r.bottom > b ? Math.min(r.bottom - b, r.top - 80) : r.top - 80, behavior: RM() ? 'auto' : 'smooth' }); };
export const pop = (el, k = 'pop') => { if (!el || RM()) return; el.classList.remove(k); void el.offsetWidth; el.classList.add(k); };

// ---------------------------------------------------------------- saved progress
// localStorage 'aviation-academy-becoming-v1' = { v: 1, study: { [step]: { ok, of } }, last: { [part]: step }, seen: [milestones], tell: { [step]: [texts] },
//   test: { ids, order, answers, at, done } | null, testBest: number | null, testDay }
// The first Section 1 (until December 2026) kept its progress inside 'aviation-academy-course-v1'.s1: what a student did there counts here, too.
// The same engine draws Section 10's part "When something goes wrong" (src/emergency/): build-emergencies.mjs gives it another key.
/* global __KEY__ */
export const KEY = typeof __KEY__ === 'string' ? __KEY__ : 'aviation-academy-becoming-v1';
const OLD = { scen: 'may', tf: 'path', sorted: 'tests', words: 'tell1' }, OLDN = { scen: 4, tf: 3, sorted: 6, words: 3 };
export function createStore() {
  let d = null; try { const x = JSON.parse(localStorage.getItem(KEY) || 'null'); if (x && x.v === 1) d = x; } catch { /* a broken save starts fresh */ }
  const fresh = !d; d = { v: 1, study: {}, last: {}, seen: [], tell: {}, test: null, testBest: null, ...(d || {}) };
  if (fresh && KEY === 'aviation-academy-becoming-v1') try { const s = (JSON.parse(localStorage.getItem('aviation-academy-course-v1') || '{}') || {}).s1 || {}; for (const k in OLD) if (Object.keys(s[k] || {}).length >= OLDN[k]) d.study[OLD[k]] = { ok: OLDN[k], of: OLDN[k], old: 1 }; if (Array.isArray(s.seen)) d.seen = s.seen; } catch { /* nothing to bring along */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode: progress lasts this visit */ } };
  return { get data() { return d; }, save };
}
