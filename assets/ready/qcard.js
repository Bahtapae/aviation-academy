// One question card for the whole course (December 2026). Every section, the practice test and the list of mistakes ask in
// the same way: where you are, the situation, the question, what to do, the answers, the result, one orange button. The
// pieces are plain HTML; assets/question.css draws them. A page keeps its own data attributes for its clicks (`at`), so the
// questions, the scoring and the saved progress stay the page's own. The same words everywhere: WORDS.
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const WORDS = { wait: 'Not finished yet.', right: 'Right.', wrong: 'Not quite.', check: 'Check', next: 'Next question', last: 'See your result', stop: 'Stop for now' };
export const TODO = { one: 'Pick one answer.', end: 'Pick the words that finish the sentence.', many: 'Pick every answer that is right, then press Check.', number: 'Type the number, then press Check.', order: 'Click them in the right order.', plane: 'Click the part on the airplane, or pick its letter here.', say: 'Say your answer out loud first.' };
// Many real FAA questions are a sentence without its end ("When you see a red light, you should"). The card shows that:
// three dots after it, and "Pick the words that finish the sentence."
export const open = (q) => !/[?.!:]["”’)]*$/.test(String(q).replace(/<[^>]*>/g, '').trim());
export const stem = (q) => (open(q) && !/…$/.test(q) ? `${String(q).trim()}…` : q);
export const one = (q) => (open(q) ? TODO.end : TODO.one);
export const LETTERS = 'ABCDEFGH';
const I = { hand: '<path d="M8 11V4.5a1.5 1.5 0 0 1 3 0V10m0-1.2a1.5 1.5 0 0 1 3 0V10m0-.6a1.5 1.5 0 0 1 3 0V14c0 3-2 5-5 5h-1.2c-1.6 0-2.7-.7-3.6-2L4.6 13.2c-.9-1.4 1-2.7 2.1-1.5L8 13"/>',
  ok: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', no: '<path d="M7 7l10 10M17 7 7 17"/>', book: '<path d="M5 5.5h5a2 2 0 0 1 2 2v11a2 2 0 0 0-2-2H5zM19 5.5h-5a2 2 0 0 0-2 2v11a2 2 0 0 1 2-2h5z"/>' };
export const icon = (k) => `<svg class="qc-i" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;

// n: this question, of: how many; stop: the button's attributes (null: no button) and its word; extra: more small buttons
// facts: one line on the first question of a test (how many must be right, how long it takes), see testfacts.js
export function top({ n, of, what = 'Question', done = n - 1, stop = null, word = WORDS.stop, extra = '', facts = '' }) {
  return `<div class="qc-top"><p class="qc-n"><b>${esc(what)} ${n}</b> <span>of ${of}</span></p>${extra}${stop ? `<button type="button" class="qc-stop" ${stop}>${esc(word)}</button>` : ''}
    <div class="qc-bar" role="progressbar" aria-label="Questions answered" aria-valuemin="0" aria-valuemax="${of}" aria-valuenow="${done}"><i style="width:${(100 * done) / of}%"></i></div>${facts && n === 1 && !done ? `<p class="qc-facts">${esc(facts)}</p>` : ''}</div>`;
}
// facts: a list of sentences, or pairs [name, value]; html: pieces that are HTML already
export function situation(facts, { title = 'The situation', html = false } = {}) {
  const f = (facts || []).filter((x) => x && (!Array.isArray(x) || x[1])); if (!f.length) return '';
  const t = html ? String : esc, pairs = Array.isArray(f[0]);
  return `<section class="qc-sit" aria-label="${esc(title)}"><h3>${esc(title)}</h3>${pairs ? `<dl>${f.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${t(v)}</dd></div>`).join('')}</dl>` : f.length === 1 || f.every((x) => /[.?!]$/.test(String(x).replace(/<[^>]*>/g, '').trim())) ? `<p>${f.map(t).join(' ')}</p>` : `<ul>${f.map((x) => `<li>${t(x)}</li>`).join('')}</ul>`}</section>`;
}
// "The wind is from the right. Which heading tracks it?": the last sentence is the question, what stands before it the situation
const whole = (h) => ['b', 'i', 'span'].every((t) => (h.match(new RegExp(`<${t}[ >]`, 'g')) || []).length === (h.match(new RegExp(`</${t}>`, 'g')) || []).length);
export function split(h) {
  h = String(h).trim(); const n = /^(.*\?) \(([^()]*\d[^()]{20,})\)$/.exec(h); if (n) return [n[2], n[1]];   // the numbers in brackets after the question
  const i = Math.max(h.lastIndexOf('. '), h.lastIndexOf('.” ') + 1); if (!(/\?$/.test(h) || open(h)) || i < 1 || /\b(Ft|St|Mt|No)$/.test(h.slice(0, i))) return ['', h];   // "Dallas-Ft. Worth" is no end of a sentence
  const a = h.slice(0, i + 1), b = h.slice(i + 2).trim(); return whole(a) && whole(b) ? [a, b] : ['', h];
}
export const ask = (q, { id = 'qtext', html = false, tag = 'h2' } = {}) => `<${tag} class="qc-q"${id ? ` id="${id}"` : ''} tabindex="-1">${html ? q : esc(q)}</${tag}>`;
export const todo = (t, html = false) => (t ? `<p class="qc-do">${icon('hand')}<span>${html ? t : esc(t)}</span></p>` : '');
// list: [{ t: the answer, k: its key in the page, right, html }] in the order shown; picked: a key or a Set of keys; done: it is answered.
// at: the page's attribute for a click. The answers stay in their places: the right one and the student's one get a color and words.
// lock: chosen, but not told yet if it is right. An answer can bring its own state (st: 'wrong' ...) and be off.
// multi: more than one can be right, each has a box to tick. letters: false for none, or '123' where A and B are names already
export function answers(list, { at = 'data-choice', picked = null, done = false, lock = false, multi = false, label = 'qtext', letters = true, cls = '' } = {}) {
  const has = (k) => (picked instanceof Set ? picked.has(k) : picked === k);
  return `<div class="qc-a ${cls}" role="group" ${label ? `aria-labelledby="${label}"` : 'aria-label="Answers"'}>${list.map((a, i) => { const me = has(a.k), st = a.st ?? (lock && !done ? (me ? 'mine' : 'dim') : !done ? '' : a.right ? 'right' : me ? 'wrong' : 'dim');
    const say = !done ? (a.st === 'wrong' ? `${icon('no')}Your answer` : '') : a.right && me ? `${icon('ok')}Your answer` : a.right ? `${icon('ok')}Right answer` : me ? `${icon('no')}Your answer` : '';
    return `<button type="button" ${at}="${esc(a.k)}"${a.say ? ` aria-label="${esc(a.say)}"` : ''} class="${st}" aria-pressed="${me}" ${done || lock || a.off ? 'disabled' : ''}>${letters ? `<b>${letters === true ? LETTERS[i] : letters[i]}</b>` : ''}${a.t === '' ? '' : `<span>${a.html ? a.t : esc(a.t)}</span>`}${multi ? '<i class="box"></i>' : ''}${say ? `<em>${say}</em>` : ''}</button>`; }).join('')}</div>`;
}
// ok: right or not; mine: why the student's answer is wrong; letter: of the right answer (it is marked green right above), or
// truth: the right answer in words, where there are no letters; why: the reason. All HTML.
const plainWhy = (t) => t.replace(/^\s*(Right|Yes|Correct)[.:,]\s*(\S)/, (m, w, c) => c.toUpperCase());   // the card says "Right." itself
// wait: nothing is wrong yet, something is still to fill in
export function result({ ok, mine = '', letter = '', truth = '', why = '', more = '', word = null, wait = false }) {
  why = plainWhy(why); const k = wait ? 'wait' : ok ? 'ok' : 'no';
  return `<section class="qc-res ${k}" role="status"><p class="qc-v verdict ${k}">${wait ? '' : icon(k)}<b>${esc(word || (wait ? WORDS.wait : ok ? WORDS.right : WORDS.wrong))}</b></p>
    ${!ok && mine ? `<p class="qc-mine">${mine}</p>` : ''}${!ok && truth ? `<p class="qc-truth"><b>The right answer:</b> ${truth}</p>` : ''}${why ? `<p class="qc-why">${!ok && letter ? `<b>${letter} is right.</b> ` : ''}${why}</p>` : ''}${more}</section>`;
}
// links: [{ t, href } or { t, at }] to the exercise or the video that teaches it
export const learn = (links) => { const l = (links || []).filter(Boolean); return l.length ? `<p class="qc-learn">${icon('book')}<span>Go over it:</span> ${l.map((x) => (x.href ? `<a href="${esc(x.href)}">${esc(x.t)}</a>` : `<button type="button" class="qc-link" ${x.at}>${esc(x.t)}</button>`)).join(' ')}</p>` : ''; };
export const source = (h, word = 'Source') => (h ? `<p class="qc-src">${word}: ${h}</p>` : '');
export const foot = (h) => (h ? `<div class="qc-foot">${h}</div>` : '');
export const button = (t, at, { off = false, main = true } = {}) => `<button type="button" class="${main ? 'primary' : ''}" ${at} ${off ? 'disabled' : ''}>${esc(t)}</button>`;
// After the click the result must be seen without looking for it: scroll the card (or the page) only as far as needed
export function reveal(card, el = card?.querySelector('.qc-res')) {
  if (!card || !el) return; const smooth = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  let box = el.parentElement; while (box && box !== document.body && !(box.scrollHeight > box.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
  const page = !box || box === document.body, r = el.getBoundingClientRect(), f = card.querySelector('.qc-foot')?.getBoundingClientRect().height || 0;
  const top = page ? Math.max(70, parseFloat(getComputedStyle(card).scrollMarginTop) || 0) : box.getBoundingClientRect().top + 8, bottom = (page ? innerHeight : Math.min(innerHeight, box.getBoundingClientRect().bottom)) - f - 10;
  if (r.bottom <= bottom && r.top >= top) return; const by = Math.min(r.bottom - bottom, r.top - top); (page ? window : box).scrollBy({ top: by, behavior: smooth });
}
// On the keyboard: A B C (or 1 2 3) picks an answer, Enter presses the orange button. Once for each page
export function keys() {
  const seen = (e) => e.getClientRects().length > 0;
  addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input,textarea,select,[contenteditable]')) return;
    // Enter on an answer that is picked already goes on, where the answer can still be changed
    const again = e.target.closest?.('.qc-a button[aria-pressed=true]'), go = again && !again.querySelector('.box');
    if (e.key === 'Enter') { if (!go && e.target.closest?.('a,button,summary,[role=button],svg')) return; const b = [...document.querySelectorAll('.qc-foot .primary:not(:disabled)')].filter(seen).pop(); if (b) { e.preventDefault(); b.click(); } return; }
    if (!/^[a-h1-9]$/i.test(e.key)) return; const box = [...document.querySelectorAll('.qc:not([data-done]) .qc-a')].filter((x) => seen(x) && !x.closest('.qc-mini')).pop(); if (!box) return;
    const l = [...box.children], k = e.key.toUpperCase(), b = l.find((x) => x.querySelector('b')?.textContent === k) || (/\d/.test(k) ? l[k - 1] : null); if (b && !b.disabled) { e.preventDefault(); b.click(); }
  });
}
