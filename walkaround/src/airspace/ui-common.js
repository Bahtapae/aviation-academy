// Section 8, Airspace: small pieces shared by the Study and Test screens (study.js, test.js): escaping, the facts list,
// the three choices, the result box, the saved progress, shuffling and a gentle scroll on phones.
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const LETTERS = ['A', 'B', 'C', 'D'];
export const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const phone = () => matchMedia('(max-width: 899px)').matches;

// ---------------------------------------------------------------- saved progress
// localStorage 'aviation-academy-airspace-v1' = { v: 1, study: { '1': { step, looks, worked, guided, own } },
//   test: { order, choices, answers, at, done } | null, testBest: number | null }
export const KEY = 'aviation-academy-airspace-v1';
export function createStore() {
  let d = { v: 1, study: {}, test: null, testBest: null };
  try { const x = JSON.parse(localStorage.getItem(KEY) || 'null'); if (x && x.v === 1) d = { v: 1, study: x.study || {}, test: x.test || null, testBest: x.testBest ?? null }; } catch { /* a broken save starts fresh */ }
  return {
    get data() { return d; },
    save() { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode: progress lasts this visit */ } },
  };
}

// ---------------------------------------------------------------- shuffling
export function shuffle(n, rnd = Math.random) { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// the same order every visit for the same key (Study), without saving it
export function seeded(key) { let h = 2166136261; for (const c of String(key)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }

// ---------------------------------------------------------------- pieces of a card
export function factsHtml(facts, time) {
  const rows = [...(facts || [])];
  if (time && !rows.some(([k]) => /^time$/i.test(k))) rows.unshift(['Time', time]);
  if (!rows.length) return '';
  return `<dl class="facts">${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
}
// three choices; picked/answer are indexes into q.choices, order is the shown order
export function choicesHtml({ choices, answer }, order, picked, checked, label = 'Your answer') {
  const txt = (c) => (Array.isArray(c) ? c[0] : c);
  return `<div class="choices-q" role="group" aria-label="${esc(label)}">${order.map((i, k) => {
    const cls = !checked ? '' : i === answer ? 'right' : i === picked ? 'wrong' : 'dim';
    const tag = checked && i === answer ? '<em>Right answer</em>' : checked && i === picked ? '<em>Your answer</em>' : '';
    return `<button type="button" data-choice="${i}" data-k="${k}" class="${cls}" aria-pressed="${picked === i}" ${checked ? 'disabled' : ''}><b>${LETTERS[k]}</b><span>${esc(txt(choices[i]))}</span>${tag}</button>`;
  }).join('')}</div>`;
}
export const whyOf = (q, i) => (Array.isArray(q.choices[i]) ? q.choices[i][1] : (q.why && q.why[i]) || '');
export const textOf = (q, i) => (Array.isArray(q.choices[i]) ? q.choices[i][0] : q.choices[i]);
// the box after Check: right or wrong, why, the right answer when it was missed, the evidence and its sources
export function resultHtml(q, picked, { src, srcUrl } = {}) {
  const right = picked === q.answer;
  const urls = [].concat(srcUrl || []).filter(Boolean);
  const label = (u) => { if (/aim_html/.test(u)) { const m = /chap(\d+)_section_(\d+)/.exec(u); return m ? `AIM ${m[1]}-${m[2]}` : 'AIM'; } const s = /section-([\d.]+)/.exec(u); return s ? `14 CFR ${s[1]}` : /part-91/.test(u) ? '14 CFR Part 91' : /faa\.gov/.test(u) ? 'FAA' : 'Source'; };
  return `<div class="qresult ${right ? 'is-right' : 'is-wrong'}" tabindex="-1">
    <p class="verdict ${right ? 'ok' : 'no'}">${right ? 'Right.' : 'Not quite.'}</p>
    <p>${esc(right ? whyOf(q, picked).replace(/^Right[.!,:]\s*/, '') : whyOf(q, picked))}</p>
    ${right ? '' : `<p class="theanswer"><b>The right answer:</b> ${esc(textOf(q, q.answer))}</p>`}
    ${q.ev && q.ev.text ? `<div class="ev"><span class="evtag">${q.ev.hi ? 'Lit up in 3D and on the chart' : 'The rule'}</span><p>${esc(q.ev.text)}</p></div>` : ''}
    ${src || urls.length ? `<p class="src">${src ? `Source: ${esc(src)}` : 'Source:'}${urls.map((u) => ` <a href="${esc(u)}" target="_blank" rel="noopener">${esc(label(u))}</a>`).join('')}</p>` : ''}
  </div>`;
}
// on a phone, after Check, bring the answer box into view (the 3D view is above it)
export function reveal(el) { if (!el) return; if (phone()) el.scrollIntoView({ block: 'nearest', behavior: RM() ? 'auto' : 'smooth' }); }
export function focusQuiet(el) { if (el) try { el.focus({ preventScroll: true }); } catch { el.focus(); } }
