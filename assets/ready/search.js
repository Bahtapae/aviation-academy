// The search of the whole course: words, lessons, videos (to the second where something is said) and pages.
// Reads assets/practice/search.json (scripts/build-search.mjs) and assets/practice/words.json (scripts/build-words.mjs).
// The question stays in the address (search/?q=…), so a search can be kept, sent and found again with Back.
import { esc, $, secOf, plural } from './lib.js';

const box = $('#search'), norm = (t) => String(t).toLowerCase().replace(/[‘’`´]/g, '\'').replace(/[–—−-]/g, ' ').replace(/(\d),(?=\d{3})/g, '$1').replace(/[^a-z0-9.'/&]+/g, ' ').replace(/\.(?!\d)/g, ' ').trim();
const STOP = new Set('a an the of to in on at for from by with and or is are was be been am do does did can could may might must should will would i me my you your we it its this that these those there what which who whom whose when where why how much many long far high need needs have has had get gets if as not no about mean means tell show please into than then so'.split(' '));
const WEAK = new Set(['fly', 'flying', 'airplane', 'airplanes', 'plane', 'aircraft', 'mistake', 'explain']); // they are everywhere: they count only when they stand alone
// one stem for land, lands, landed, landing; short words and numbers stay as they are
const stem = (w) => { if (w.length < 5 || /\d/.test(w)) return w.length === 4 && /[^s]s$/.test(w) ? w.slice(0, -1) : w; let s = w.replace(/'s$/, '').replace(/(ies)$/, 'y').replace(/(ings?|ed)$/, ''); if (s === w) s = w.replace(/([^s])s$/, '$1'); if (s.length < 3) return w; s = s.replace(/([bdgmnprt])\1$/, '$1'); return s.length > 4 ? s.replace(/e$/, '') : s; };
const toks = (t) => norm(t).split(' ').filter(Boolean).map((w) => w.replace(/^'|'$/g, '')).filter(Boolean);
let docs, words, vocab;

// ---------- the index: for every document its fields as strings of stems, with a space at both ends ----------
const field = (t) => ` ${toks(t).map(stem).join(' ')} `;
function build([ix, W]) {
  docs = [];
  words = W.map((w) => ({ kind: 'word', w, t: field(`${w.w} ${w.a.join(' ')}`), names: [w.w, ...w.a].map((n) => field(n).trim()), x: field(w.d) }));
  for (const [s, t, href, sub, x] of ix.l) docs.push({ kind: 'lesson', s: ix.s[s], title: t, href, sub, t: field(t), c: field(sub), x: field(x) });
  for (const [id, s, t, ch] of ix.v) docs.push({ kind: 'video', s: ix.s[s], title: t, id, t: field(t), ch: ch.map(([at, ct, tx]) => ({ at, title: ct, text: tx, c: field(ct), x: field(tx) })) });
  for (const [t, href, x] of ix.p) { const s = x === 'section' && secOf(href.split('/')[1]); docs.push({ kind: 'page', title: s ? `Section ${s.n}: ${s.title}` : t, href, desc: s ? s.desc || window.AA_PAGES[s.id]?.lead || '' : x, t: field(s ? s.title : t), x: field(s ? window.AA_PAGES[s.id]?.lead || '' : x) }); }
  // every word of the course with how often it comes, to help with a spelling mistake
  vocab = new Map(); const see = (t, n = 1) => { for (const w of toks(t)) if (w.length > 3 && !/\d/.test(w)) vocab.set(w, (vocab.get(w) || 0) + n); };
  for (const w of W) see([w.w, ...w.a].join(' '), 20); for (const [, t, , sub, x] of ix.l) see(`${t} ${sub} ${x}`); for (const [, , t, ch] of ix.v) { see(t, 3); for (const [, ct, tx] of ch) see(`${ct} ${tx}`); }
  for (const d of docs) d.all = d.t + (d.c || '') + (d.x || '') + (d.ch || []).map((c) => c.c + c.x).join('');
}
const count = (f, w, open) => { let n = 0, i = f.indexOf(` ${w}${open ? '' : ' '}`); while (i >= 0 && n < 6) { n++; i = f.indexOf(` ${w}${open ? '' : ' '}`, i + 1); } return n; };

// the words of the question. A name from the word list also stands for its other names (CG = center of gravity), and a name
// of several words ("right of way") must stand together
function parse(q) {
  const all = toks(q), whole = ` ${all.map(stem).join(' ')} `, strong = all.filter((w) => !STOP.has(w)), real = strong.some((w) => !WEAK.has(w)) ? strong.filter((w) => !WEAK.has(w)) : strong;
  const list = (real.length ? real : all).map(stem), phrase = list.join(' '), multi = new Set(), named = words.filter((w) => w.names.some((n) => { const m = n.includes(' ') && whole.includes(` ${n} `); if (m) multi.add(n); return m || n === phrase; }));
  const alt = [...new Set(named.flatMap((w) => w.names).filter((n) => n && n !== phrase && n.length > 1))], open = !/\s$/.test(q) && !!real.length && real.at(-1) === all.at(-1);
  // a rare word says more than one that is everywhere
  const df = list.map((w) => docs.reduce((n, d) => n + (d.all.includes(` ${w}`) ? 1 : 0), 0)), idf = df.map((n) => Math.max(.25, Math.log((docs.length + 1) / (n + 1)) / Math.log(docs.length)));
  return { list, open, phrase, named, alt, idf, sum: idf.reduce((a, b) => a + b, 0), must: multi.size ? [...multi, ...alt] : [] };
}
function rate(Q, title, sub, text) {
  const has = (a) => title.includes(` ${a} `) || sub.includes(` ${a} `) || text.includes(` ${a} `); if (Q.must.length && !Q.must.some(has)) return [0, 0];
  const last = Q.list.length - 1; let s = 0, h = 0;
  Q.list.forEach((w, i) => { const o = i === last && Q.open && w.length > 2, a = count(title, w, o), b = count(sub, w, o), c = count(text, w, o); if (a || b || c) h += Q.idf[i]; s += Q.idf[i] * ((a ? 10 : 0) + (b ? 4 : 0) + Math.min(3, c)); });
  h /= Q.sum; const many = Q.list.length > 1, in_ = (f) => (many && f.includes(` ${Q.phrase} `)) || Q.must.some((a) => f.includes(` ${a} `)) || Q.alt.some((a) => f.includes(` ${a} `));
  if (many || Q.alt.length) { if (in_(title)) { s += 12; h = 1; } if (in_(sub)) { s += 5; h = 1; } if (in_(text)) { s += 6; h = 1; } } return [s, h];
}
function score(d, Q) {
  if (d.kind !== 'video') { const [s, h] = rate(Q, d.t, d.c || ' ', d.x); return { d, v: s * h ** 1.3, h }; }
  // a video counts by its title and its best chapter
  let best = { v: 0, s: 0, h: 0, i: 0 }; d.ch.forEach((c, i) => { const [s, h] = rate(Q, ' ', c.c, c.x), v = s * h ** 1.3; if (v > best.v) best = { v, s, h, i }; });
  const [ts, th] = rate(Q, d.t, ' ', ' '), h = Q.must.length ? Math.max(best.h, th) : Q.list.reduce((a, w, i) => a + (d.all.includes(` ${w}${i === Q.list.length - 1 && Q.open ? '' : ' '}`) ? Q.idf[i] : 0), 0) / Q.sum;
  return { d, v: (ts + best.s) * Math.max(best.h, th, h * .85) ** 1.3, h: Math.max(best.h, th, h), i: best.i };
}
// while the last word is still being typed ("landin"), the search looks for its beginning
// how many letters are wrong, missing, too many or swapped between two words (stops counting above the limit)
function far(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return 9; let p2 = null, p = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const c = [i]; let low = i;
    for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1); low = Math.min(low, c[j]); }
    if (low > max) return 9; p2 = p; p = c;
  }
  return p[b.length];
}
// a word that the course never uses is perhaps a spelling mistake: "altimiter" -> "altimeter". Null when there is nothing to correct
export function spell(q) {
  const known = [...vocab.keys()], stems = (spell.s ||= new Set(known.map(stem))); let fixed = false;
  const out = toks(q).map((w) => {
    if (w.length < 5 || /\d/.test(w) || STOP.has(w) || stems.has(stem(w)) || known.some((k) => k.startsWith(w))) return w;
    const max = w.length > 6 ? 2 : 1; let best = null, bv = 0; for (const k of known) { const f = far(w, k, max); if (f > max || (f > 1 && k[0] !== w[0])) continue; const v = (f === 1 ? 50 : 1) * (k[0] === w[0] ? 4 : 1) * Math.log(2 + vocab.get(k)); if (v > bv) { bv = v; best = k; } }
    if (best) { fixed = true; return best; } return w;
  });
  return fixed ? out.join(' ') : null;
}
export function find(q) {
  const r = look(parse(q)), none = (x) => !x || !(x.words.length || x.video.length || x.lesson.length); if (!none(r)) return r;
  for (let t = q.trimEnd(), n = 0; n < 3 && /[a-z]{5}$/i.test(t); n++) { t = t.slice(0, -1); const x = look(parse(t)); if (!none(x)) return x; } return r;
}
function look(Q) {
  if (!Q.list.length) return null;
  const all = docs.map((d) => score(d, Q)).filter((r) => r.v > 0).sort((a, b) => b.v - a.v), of = (k) => { const a = all.filter((r) => r.d.kind === k), best = Math.max(0, ...a.map((r) => r.h)); return a.filter((r) => r.v > a[0].v * .16 && r.h >= Math.min(.34, best)); };
  const name = (w) => (Q.named.includes(w) ? 3 : w.names.some((n) => ` ${n} `.includes(` ${Q.phrase}`)) ? 2 : Q.list.every((x) => w.t.includes(` ${x}`)) || Q.list.some((x) => x.length > 2 && w.names.includes(x)) ? 1 : 0);
  const W = words.map((d) => { const [s, h] = rate(Q, d.t, ' ', d.x); return { d, v: s * h, n: name(d) }; }).filter((r) => r.n || (r.v >= 6 && Q.list.length > 1)).sort((a, b) => b.n - a.n || b.v - a.v), best = W[0]?.n || 0;
  // the video that belongs to the word comes first, also when it uses other words
  const V = of('video'); for (const w of [...Q.named].reverse()) { const id = w.w.v?.[0]; if (!id) continue; const i = V.findIndex((r) => r.d.id === id), r = i >= 0 ? V.splice(i, 1)[0] : { d: docs.find((d) => d.id === id), v: 0, h: 0, i: 0 }; V.unshift(r); }
  const P = of('page').filter((r) => r.d.t.split(' ').some((w) => w && Q.list.includes(w)) || r.v >= 3), L = of('lesson'), h = Math.max(0, ...[V, L, P].flatMap((a) => a.slice(0, 1)).map((r) => r.h));
  return { Q, part: h < .75 && !best, words: best ? W.filter((r) => r.n >= (best === 3 ? 2 : 1)) : W, lesson: L, video: V, page: P };
}

// ---------- the answer page ----------
const SHOW = { words: 2, lesson: 5, video: 6, page: 3 }; let more = {};
const mm = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function mark(text, Q) { const set = new Set([...Q.list, ...Q.alt.flatMap((a) => a.split(' '))]); return esc(text).replace(/[A-Za-z0-9’'][A-Za-z0-9’'.,]*[A-Za-z0-9]|[A-Za-z0-9]/g, (w) => { const s = stem(norm(w)); return set.has(s) || (Q.open && Q.list.at(-1).length > 2 && s.startsWith(Q.list.at(-1))) ? `<mark>${w}</mark>` : w; }); }
// the sentence of the chapter with the most words of the question, and the one after it
function snip(text, Q) {
  const s = text.match(/[^.!?]+[.!?]+["”’]?|[^.!?]+$/g) || [text]; let b = 0, bs = -1; s.forEach((x, i) => { const f = field(x), n = Q.list.reduce((a, w) => a + (f.includes(` ${w}`) ? 1 : 0), 0) + (f.includes(` ${Q.phrase} `) ? 2 : 0) + (Q.alt.some((a) => f.includes(` ${a} `)) ? 2 : 0); if (n > bs) { bs = n; b = i; } });
  let out = s[b].trim(); if (out.length < 90 && s[b + 1]) out += ` ${s[b + 1].trim()}`; return out.length > 220 ? `${out.slice(0, out.lastIndexOf(' ', 215))} …` : out;
}
const secName = (id) => { const s = secOf(id); return `Section ${s.n}, ${esc(s.title)}`; };
export const wordHTML = (w, Q = null) => `<div class="se-word"><dt><a href="words/#w-${slug(w.w)}">${esc(w.w)}</a>${w.also ? `<span>${esc(w.also)}</span>` : ''}</dt><dd>${Q ? mark(w.d, Q) : esc(w.d)}<p class="se-from">${w.v ? `<a href="course/${w.v[1]}/#video-${w.v[0]}">Video: ${esc(w.v[2])}</a>` : ''}<a href="${esc(w.src[1])}" target="_blank" rel="noopener">${esc(w.src[0])}</a></p></dd></div>`;
export const slug = (w) => w.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const row = {
  lesson: (r, Q) => `<li><a href="${esc(r.d.href)}"><b>${mark(r.d.title, Q)}</b></a><span>${secName(r.d.s)}${r.d.sub && r.d.sub !== 'Lesson' ? `: ${esc(r.d.sub)}` : ''}</span></li>`,
  video: (r, Q) => { const c = r.d.ch[r.i], at = r.i ? c.at : 0; return `<li class="v"><a href="course/${r.d.s}/#video-${r.d.id}${at ? `@${at}` : ''}"><b>${mark(r.d.title, Q)}</b> <i>${at ? `from ${mm(at)}` : 'video'}</i></a><p>${mark(snip(c.text, Q), Q)}</p><span>${secName(r.d.s)}</span></li>`; },
  page: (r, Q) => `<li><a href="${esc(r.d.href)}"><b>${mark(r.d.title, Q)}</b></a><span>${esc(r.d.desc.split('. ')[0].replace(/\.$/, ''))}</span></li>`,
};
const NAME = { words: 'What it means', video: 'In the videos', lesson: 'Lessons and exercises', page: 'Pages' };
const TRY = ['How much fuel at night?', 'density altitude', 'Class C', 'carburetor ice', 'light gun', 'stall', 'flight review', 'crosswind'];
function draw(q) {
  const out = $('.se-out', box), fix = q.trim() && spell(q), R = find(fix || q);
  if (!q.trim() || !R) { out.innerHTML = `<p class="se-try">For example: ${TRY.map((t) => `<button type="button" class="link-btn" data-try="${esc(t)}">${esc(t)}</button>`).join(' ')}</p><p class="se-all"><a href="words/">All words of the course from A to Z</a></p>`; $('.se-n', box).textContent = ''; return; }
  const total = R.words.length + R.lesson.length + R.video.length + R.page.length; $('.se-n', box).textContent = total ? `${plural(total, 'result')} for ${fix || q.trim()}` : `Nothing found for ${q.trim()}`;
  if (!total) { out.innerHTML = `<div class="ms-box"><h2>Nothing found</h2><p>Try one word instead of a sentence, or another word for the same thing. The course is in English.</p><p class="se-try">${TRY.slice(1, 5).map((t) => `<button type="button" class="link-btn" data-try="${esc(t)}">${esc(t)}</button>`).join(' ')}</p></div>`; return; }
  const group = (k) => { const a = R[k]; if (!a.length) return ''; const n = more[k] || SHOW[k], left = a.length - n; return `<section class="se-g ${k}"><h2>${NAME[k]}</h2>${k === 'words' ? `<dl>${a.slice(0, n).map((r) => wordHTML(r.d.w, R.Q)).join('')}</dl>` : `<ul>${a.slice(0, n).map((r) => row[k](r, R.Q)).join('')}</ul>`}${left > 0 ? `<button type="button" class="link-btn" data-more="${k}">Show ${Math.min(left, 12)} more</button>` : ''}</section>`; };
  const pageFirst = R.page.length && R.page[0].d.t.trim() === R.Q.phrase;
  out.innerHTML = `${fix ? `<p class="se-fix">Here is what the course has about <b>${esc(fix)}</b>.</p>` : ''}${R.part ? '<p class="notice">No place has all your words. These have most of them.</p>' : ''}${pageFirst ? group('page') : ''}${group('words')}${group('video')}${group('lesson')}${pageFirst ? '' : group('page')}`;
}
function go(q, push) { more = {}; draw(q); const u = `${location.pathname}${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`; if (push) history.pushState(null, '', u); else history.replaceState(null, '', u); document.title = document.title.replace(/^.*\|/, `${q.trim() ? `${q.trim()}: search` : 'Search'} |`); }

if (box) {
  const q0 = new URLSearchParams(location.search).get('q') || '';
  box.innerHTML = `<form class="se-form" role="search"><label class="sr" for="se-q">Search the course</label><input id="se-q" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="A word or a question" value="${esc(q0)}"><button class="btn go" type="submit">Search</button></form><p class="se-n" role="status"></p><div class="se-out"><p class="loading">Loading…</p></div>`;
  const inp = $('#se-q', box); let t = null; if (matchMedia('(hover: hover)').matches || !q0) inp.focus({ preventScroll: true });
  Promise.all(['search', 'words'].map((f) => fetch(`assets/practice/${f}.json`).then((r) => { if (!r.ok) throw new Error(f); return r.json(); }))).then((a) => {
    build(a); window.AASearch = { find }; draw(inp.value);
    inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => go(inp.value, false), 140); });
    $('form', box).addEventListener('submit', (e) => { e.preventDefault(); clearTimeout(t); go(inp.value, true); if (!matchMedia('(hover: hover)').matches) inp.blur(); });
    box.addEventListener('click', (e) => { const x = e.target.closest('[data-try]')?.dataset.try, m = e.target.closest('[data-more]')?.dataset.more; if (x) { inp.value = x; go(x, true); scrollTo(0, 0); } if (m) { more[m] = (more[m] || SHOW[m]) + 12; const y = scrollY; draw(inp.value); scrollTo(0, y); } });
    addEventListener('popstate', () => { inp.value = new URLSearchParams(location.search).get('q') || ''; more = {}; draw(inp.value); });
  }).catch(() => { $('.se-out', box).innerHTML = '<p class="notice">The search could not load. Check your connection and reload the page.</p>'; });

}
