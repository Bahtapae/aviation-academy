// Section 1: the kinds of exercises in Study (lessons.js says what is in them). Each one puts its question, its answers and what became
// of them on the card (X.fb), what there is to see or to touch into X.scene, and calls X.done(right, of) when the student has finished it.
// X.one(): one card from top to bottom, for exercises without a big picture. X.count(k, n): question k of n. X.card(true): answered.
// The answers of a step are free to give in any order, and wrong is allowed: the student sees at once why, and goes on. Every one
// returns state() and solve() for the page's own tests.
import { esc, h, pop, shuffle, focus } from './ui.js';
import { Q, ask as asks, choices, picked as told, verdict, again, next as goOn, check as checkIt } from './card.js';
import { paper, PARTNAMES, DOCS, MN, SCENES, SLIDE, ninety } from './pictures.js';
import { pathStep } from './path.js';

// ---------------------------------------------------------------- things into boxes
function sort(X) {
  const { s, scene, done } = X, N = s.items.length, at = { i: 0, right: 0, put: [] }; let busy = false;
  X.one(); scene.classList.add('is-sort'); scene.innerHTML = `<div class="now" aria-live="polite"></div><div class="bins" style="--n:${s.bins.length}">${s.bins.map((b, i) => `<button type="button" class="bin t-${b[2]}" data-b="${b[0]}"><span class="bn"><kbd>${i + 1}</kbd>${esc(b[1])}</span><span class="in"></span></button>`).join('')}</div>`;
  const now = scene.querySelector('.now'), bin = (id) => scene.querySelector(`[data-b="${id}"]`), q = asks('Where does this belong?', 'Click the right box.');
  function next() { const it = s.items[at.i]; busy = false; X.count(at.i + 1, N); X.card(false); X.fb.innerHTML = q; now.innerHTML = `<div class="item"><b>${esc(it.t)}</b>${it.x ? `<span>${esc(it.x)}</span>` : ''}</div>`; pop(now.lastElementChild, 'drop'); }
  function put(id) {
    if (busy || at.i >= N) return; busy = true; const it = s.items[at.i], ok = id === it.b; if (ok) at.right++; at.put.push(id);
    bin(it.b).querySelector('.in').appendChild(h(`<em class="${ok ? 'ok' : 'no'}">${esc(it.t)}</em>`)); pop(bin(it.b).querySelector('.in').lastElementChild); scene.querySelectorAll('.bin').forEach((b) => { b.classList.toggle('good', b.dataset.b === it.b); b.classList.toggle('bad', !ok && b.dataset.b === id); });
    now.lastElementChild.classList.add(ok ? 'ok' : 'no'); at.i++; const last = at.i >= N, r = verdict(ok, it.why, ok ? '' : `It belongs to: ${s.bins.find((b) => b[0] === it.b)[1]}.`, { more: last ? `<p><b>${at.right} of ${N} right.</b> All of them are in their box now.</p>` : '' });
    X.card(true); X.fb.innerHTML = q + r + (last ? '' : goOn('data-next')); X.told(); if (last) done(at.right, N); else focus(X.fb.querySelector('[data-next]')); X.see();
  }
  X.fb.onclick = (e) => { if (!e.target.closest('[data-next]')) return; scene.querySelectorAll('.bin').forEach((b) => b.classList.remove('good', 'bad')); next(); X.top(); focus(scene.querySelector('.bin')); };
  scene.onclick = (e) => { const b = e.target.closest('.bin'); if (b) put(b.dataset.b); }; next();
  return { key: (e) => { const i = +e.key - 1; if (!busy && s.bins[i]) { put(s.bins[i][0]); return true; } return false; }, state: () => ({ ...at }), solve(wrong = 0) { while (at.i < N) { const it = s.items[at.i], w = wrong-- > 0; put(w ? s.bins.find((b) => b[0] !== it.b)[0] : it.b); X.fb.querySelector('[data-next]')?.click(); } } };
}
// ---------------------------------------------------------------- one question with a picture
function ask(X) {
  const { s, scene, done } = X, order = shuffle(s.c.length); let picked = null; scene.innerHTML = `<div class="pic">${SCENES[s.scene]()}</div>`;
  const draw = () => asks(s.q, Q.TODO.one) + choices(s, order, picked);
  const pick = (i) => { if (picked != null) return; picked = i; X.card(true); X.fb.innerHTML = draw() + told(s, order, i); X.told(); done(i === s.a ? 1 : 0, 1); X.see(); };
  X.fb.innerHTML = draw(); X.fb.onclick = (e) => { const b = e.target.closest('[data-c]'); if (b) pick(+b.dataset.c); };
  return { state: () => ({ picked }), solve: (wrong) => pick(wrong ? (s.a + 1) % s.c.length : s.a) };
}
// ---------------------------------------------------------------- tap the part of a paper, or the line of a logbook
function tapper(X, n, draw, hits, name, todo) {
  const { s, done } = X; let i = 0, right = 0, tried = false; const head = () => asks(s.asks[i].q, todo);
  const q = () => { if (n > 1) X.count(i + 1, n); X.card(false); X.fb.innerHTML = head(); X.live(s.asks[i].q); hits().forEach((b) => b.classList.remove('right', 'wrong')); tried = false; };
  function hit(id) {
    if (i >= n || X.fb.querySelector('[data-next]')) return; const a = s.asks[i], want = String(a.part ?? a.a), ok = String(id) === want, b = hits().find((x) => x.dataset.h === String(id));
    if (!ok) { b?.classList.add('wrong'); const first = !tried; tried = true; if (first) { X.fb.innerHTML = head() + again(`That is: ${name(id)}.`); X.told(); X.see(); return; } }
    hits().find((x) => x.dataset.h === want).classList.add('right'); if (ok && !tried) right++; const last = i === n - 1; X.card(true); X.fb.innerHTML = head() + verdict(ok, a.why, ok ? '' : 'It is here, in green.') + (last ? '' : goOn('data-next')); X.told(); if (last) { i = n; done(right, n); } else focus(X.fb.querySelector('[data-next]')); X.see();
  }
  draw(); X.scene.onclick = (e) => { const b = e.target.closest('[data-h]'); if (b) hit(b.dataset.h); }; X.fb.onclick = (e) => { if (e.target.closest('[data-next]')) { i++; q(); X.top(); focus(hits()[0]); } }; q();
  return { state: () => ({ i, right }), solve(wrong = 0) { while (i < n) { const a = s.asks[i], want = String(a.part ?? a.a); if (wrong-- > 0) { const b = hits().find((x) => x.dataset.h !== want).dataset.h; hit(b); hit(b); } else hit(want); X.fb.querySelector('[data-next]')?.click(); if (i === n - 1 && X.fb.querySelector('.verdict')) break; } } };
}
function point(X) {
  const { s, scene } = X, D = DOCS[s.doc]; const parts = Object.entries(D.p).filter(([k]) => k !== 'all' && k !== 'line');
  return tapper(X, s.asks.length, () => { scene.innerHTML = `<div class="pic tap" style="--ar:${D.w / D.h}">${paper(s.doc, { q: s.q || {}, put: s.put || [] })}${parts.map(([k, [x, y, w, hh]]) => `<button type="button" class="hit" data-h="${k}" aria-label="${esc(PARTNAMES[k] || k)}" style="left:${x / D.w * 100}%;top:${y / D.h * 100}%;width:${w / D.w * 100}%;height:${hh / D.h * 100}%"></button>`).join('')}</div>`; }, () => [...scene.querySelectorAll('.hit')], (k) => (PARTNAMES[k] || k).toLowerCase(), 'Click it on the paper. Every dashed box is a place to click.');
}
function rows(X) {
  const { s, scene } = X, f = s.cols.map((c) => c + 'fr').join(' '); X.one();
  return tapper(X, s.asks.length, () => { scene.innerHTML = `<div class="book" style="--f:${f}"><h3>${esc(s.name)}</h3><div class="br hd">${s.head.map((t) => `<b>${esc(t)}</b>`).join('')}</div>${s.rows.map((r, i) => `<button type="button" class="br" data-h="${i}">${r.map((t, j) => `<span data-l="${esc(s.head[j])}">${esc(t)}</span>`).join('')}</button>`).join('')}</div>`; }, () => [...scene.querySelectorAll('button.br')], (i) => s.rows[i][1].toLowerCase(), 'Click the line in the logbook.');
}
// ---------------------------------------------------------------- a calendar of months
function months(X) {
  const { s, scene, done } = X, S = s.start[0] * 12 + s.start[1], E = s.end[0] * 12 + s.end[1], N = (i) => `${MN[i % 12]} ${s.y0 + Math.floor(i / 12)}`; let sel = null, fin = false, tries = 0; X.one();
  scene.innerHTML = `<div class="cal" role="group" aria-label="Calendar">${Array.from({ length: s.rows }, (_, r) => `<b class="yr">${s.y0 + r}</b>${MN.map((m, k) => { const i = r * 12 + k; return `<button type="button" data-m="${i}" class="${i === S ? 'start' : i < S ? 'before' : ''}" ${i <= S ? 'disabled' : ''} aria-label="${N(i)}${i === S ? ', ' + s.lab : ''}">${m}${i === S ? `<small>${esc(s.lab)}</small>` : ''}</button>`; }).join('')}`).join('')}</div>`;
  const B = [...scene.querySelectorAll('[data-m]')], paint = (to, cls) => B.forEach((b) => { const i = +b.dataset.m; b.classList.toggle('in', i > S && i < to); b.classList.toggle('end', i === to); if (cls) b.classList.toggle(cls, i === to); }), q = asks(s.q, 'Click the month, then press Check.');
  const ask1 = (t = '') => { X.fb.innerHTML = `${q}<p class="set">${sel == null ? 'You have not picked a month yet.' : `You picked <b>${N(sel)}</b>.`}</p>${t}${checkIt(sel == null)}`; };
  function pick(i) { if (fin || i <= S) return; sel = i; paint(i); ask1(); }
  function check() {
    if (sel == null || fin) return; const d = sel - E, ok = d === 0; tries++;
    if (!ok && tries < 2) { ask1(again(d === -1 ? 'You counted the first month. It does not count.' : d === 1 ? 'One month too many. It ends on the last day of the last month that counts.' : d % 12 === 0 ? `Look at the number of months again: ${s.idea}` : `You have ${sel - S} months. ${s.idea}`)); X.told(); X.see(); return; }
    fin = true; paint(E); B.forEach((b) => { b.disabled = true; if (!ok && +b.dataset.m === sel) b.classList.add('miss'); }); X.card(true); X.fb.innerHTML = q + verdict(ok, s.why, ok ? '' : `It is ${N(E)}.`); X.told(); done(ok && tries === 1 ? 1 : 0, 1); X.see();
  }
  scene.onclick = (e) => { const b = e.target.closest('[data-m]'); if (b && !b.disabled) pick(+b.dataset.m); }; X.fb.onclick = (e) => { if (e.target.closest('[data-check]')) check(); }; ask1();
  return { state: () => ({ sel, fin, tries }), solve(wrong) { if (wrong) { pick(E - 1); check(); pick(E - 1); check(); } else { pick(E); check(); } } };
}
// ---------------------------------------------------------------- a slider with a picture
function slider(X, { min, max, step, start, pic, fmt, judge, label }) {
  const { s, scene, done } = X; let v = start, fin = false, tries = 0, moved = false; X.one();
  scene.innerHTML = `<div class="pic slide"><div class="sl"><button type="button" data-d="-1" aria-label="Less">−</button><input type="range" min="${min}" max="${max}" step="${step}" value="${v}" aria-label="${esc(label)}"><button type="button" data-d="1" aria-label="More">+</button><output></output></div><div class="p"></div></div>`;
  const P = scene.querySelector('.p'), I = scene.querySelector('input'), O = scene.querySelector('output'), draw = () => { P.innerHTML = pic(v); O.textContent = fmt(v); I.value = v; I.setAttribute('aria-valuetext', fmt(v)); }, q = asks(s.q, 'Move the slider, then press Check.');
  const ask1 = (t = '') => { X.fb.innerHTML = q + t + checkIt(!moved); };
  const set = (x) => { if (fin) return; v = Math.max(min, Math.min(max, x)); moved = true; draw(); ask1(); };
  function check() { if (fin || !moved) return; const r = judge(v), ok = r === true; tries++; if (!ok && tries < 3) { ask1(again(r)); X.told(); X.see(); return; } fin = true; I.disabled = true; scene.querySelectorAll('[data-d]').forEach((b) => { b.disabled = true; }); if (!ok) { v = s.a ?? s.last; draw(); } X.card(true); X.fb.innerHTML = q + verdict(ok, s.why, ok ? '' : `It is ${fmt(v)}.`); X.told(); done(ok && tries === 1 ? 1 : 0, 1); X.see(); }
  I.oninput = () => set(+I.value); scene.onclick = (e) => { const b = e.target.closest('[data-d]'); if (b) set(v + step * +b.dataset.d); }; X.fb.onclick = (e) => { if (e.target.closest('[data-check]')) check(); }; draw(); ask1();
  return { state: () => ({ v, fin, tries }), solve(wrong) { if (wrong) { for (let i = 0; i < 3; i++) { set(min); check(); } } else { set(s.a ?? s.last); check(); } }, set, check };
}
function num(X) {
  const { s } = X, f = (v) => (s.fmt || '') + v.toLocaleString('en-US') + (s.pic === 'tach' ? ' hours' : s.unit || '');
  return slider(X, { min: s.min, max: s.max, step: s.step, start: s.start, label: s.title, fmt: f, pic: (v) => SLIDE[s.pic](v, s), judge: (v) => (v === s.a ? true : v < s.a ? s.low : s.high) });
}
function days(X) {
  const { s } = X; return slider(X, { min: s.from, max: s.n - 1, step: 1, start: s.from, label: 'The day of today', fmt: (v) => `Day ${v + 1}`, pic: (v) => ninety({ n: s.n, marks: s.marks, today: v }),
    judge: (v) => { const k = s.marks.filter((d) => d >= v - 90 && d < v).length; return v === s.last || v === s.last - 1 ? true : k < 3 ? `On this day, only ${k} landings are inside the green window.` : 'All 3 landings are inside. But she can go even later. Move on, until one falls out.'; } });
}
// ---------------------------------------------------------------- the right order: every one that is right gets its number and stays where it is
function order(X) {
  const { s, done } = X, N = s.items.length, mix = shuffle(N, ((x) => () => ((x = (x * 16807) % 2147483647) / 2147483647))(77)), got = []; let miss = 0; X.one();
  X.fb.innerHTML = `${asks(s.q, Q.TODO.order)}${Q.answers(mix.map((i) => ({ t: s.items[i], k: i })), { at: 'data-i', label: null, cls: 'qc-order' })}<div class="ans"></div>`; const box = X.fb.querySelector('.ans');
  const tap = (i) => {
    const b = X.fb.querySelector(`[data-i="${i}"]`); if (!b || b.disabled) return;
    if (i !== got.length) { miss++; pop(b, 'shake'); box.innerHTML = again(`Something else comes ${got.length ? 'before that' : 'first'}.`); X.told(); X.see(); return; }
    got.push(i); b.disabled = true; b.classList.add('right'); b.querySelector('b').textContent = got.length; box.innerHTML = ''; if (got.length < N) return;
    X.card(true); X.fb.querySelector('.qc-order').replaceWith(h(`<ol class="line">${s.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>`)); box.innerHTML = verdict(miss === 0, s.why, miss ? 'Now the order is right.' : '', { word: miss ? `${miss} ${miss === 1 ? 'mistake' : 'mistakes'}.` : null }); X.told(); done(Math.max(0, N - miss), N); X.see();
  };
  X.fb.onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) tap(+b.dataset.i); };
  return { state: () => ({ got: got.length, miss }), solve(wrong) { if (wrong) tap(N - 1); s.items.forEach((_, i) => tap(i)); } };
}
// ---------------------------------------------------------------- the right word for every line
function fill(X) {
  const { s, done } = X, N = s.rows.length, pick = s.rows.map(() => null); let fin = false; X.one();
  X.fb.innerHTML = `${asks('Choose one answer for every line.', 'Pick one in every line, then press Check.')}<div class="fill">${s.rows.map((r, i) => `<div class="fr" data-r="${i}" role="group" aria-label="${esc(r.l)}"><p>${esc(r.l)}</p><div class="qc-chips op">${r.o.map((o, j) => `<button type="button" data-o="${j}" aria-pressed="false">${esc(o)}</button>`).join('')}</div></div>`).join('')}</div><div class="ans"></div>${checkIt(true)}`;
  const box = X.fb.querySelector('.ans'), row = (i) => [...X.fb.querySelectorAll(`[data-r="${i}"] [data-o]`)];
  const set = (i, j) => { if (fin) return; pick[i] = j; row(i).forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.o === j))); X.fb.querySelector('[data-check]').disabled = pick.some((x) => x == null); };
  function check() {
    if (fin || pick.some((x) => x == null)) return; fin = true; let ok = 0;
    s.rows.forEach((r, i) => { if (r.o[pick[i]] === r.a) ok++; row(i).forEach((b) => { b.disabled = true; const o = r.o[+b.dataset.o]; b.classList.toggle('right', o === r.a); b.classList.toggle('wrong', o !== r.a && +b.dataset.o === pick[i]); }); });
    X.card(true); X.fb.querySelector('.qc-foot').remove(); box.innerHTML = verdict(ok === N, s.why, '', { word: ok === N ? null : `${ok} of ${N} right.` }); X.told(); done(ok, N); X.see();
  }
  X.fb.onclick = (e) => { const b = e.target.closest('[data-o]'); if (b) set(+b.closest('[data-r]').dataset.r, +b.dataset.o); else if (e.target.closest('[data-check]')) check(); };
  return { state: () => ({ pick: [...pick], fin }), solve(wrong = 0) { s.rows.forEach((r, i) => { const a = r.o.indexOf(r.a); set(i, i < wrong ? (a + 1) % r.o.length : a); }); check(); } };
}
// ---------------------------------------------------------------- three flights: what keeps the airplane on the ground?
function spot(X) {
  const { s, done } = X, N = s.rounds.length; let i = 0, right = 0, open = true; X.one();
  const draw = (k = null) => { const r = s.rounds[i]; X.count(i + 1, N); X.card(k != null); return Q.situation([r.who], { title: `Flight ${i + 1}` }) + asks('What keeps them on the ground?', 'Click that line, or “All good”.') + Q.answers([...r.lines, 'All good. They may fly'].map((t, j) => ({ t, k: j, right: j === r.a })), { at: 'data-k', picked: k, done: k != null, label: null }); };
  function tap(k) { if (!open) return; open = false; const r = s.rounds[i], ok = k === r.a, last = i === N - 1; if (ok) right++; X.fb.innerHTML = draw(k) + verdict(ok, r.why, ok ? '' : `The right answer is ${Q.LETTERS[r.a]}.`) + (last ? '' : goOn('data-next')); X.told(); if (last) done(right, N); else focus(X.fb.querySelector('[data-next]')); X.see(); }
  X.fb.onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) tap(+b.dataset.k); else if (e.target.closest('[data-next]')) { i++; open = true; X.fb.innerHTML = draw(); X.top(); focus(X.fb.querySelector('[data-k]')); } }; X.fb.innerHTML = draw();
  return { state: () => ({ i, right }), solve(wrong = 0) { for (;;) { const r = s.rounds[i]; tap(wrong-- > 0 ? (r.a + 1) % (r.lines.length + 1) : r.a); if (i === N - 1) break; X.fb.querySelector('[data-next]').click(); } } };
}
// ---------------------------------------------------------------- in your own words
function tell(X) {
  const { s, done, store } = X, mine = store.data.tell[s.id] ||= []; let open = 0; X.one();
  X.fb.innerHTML = `${Q.todo(Q.TODO.say)}<p class="set">There is no right or wrong here. If you can say it, you know it.</p><div class="tell">${s.asks.map(([q], i) => `<div class="tl"><label class="qc-q" for="tl${i}">${esc(q)}</label><textarea id="tl${i}" data-i="${i}" rows="3" placeholder="Say it out loud, or write it here">${esc(mine[i] || '')}</textarea><div class="qc-check"><button type="button" data-s="${i}">Compare</button></div><div class="model"></div></div>`).join('')}</div>`;
  X.fb.oninput = (e) => { if (e.target.dataset.i) { mine[+e.target.dataset.i] = e.target.value; store.save(); } };
  X.fb.onclick = (e) => { const b = e.target.closest('[data-s]'); if (!b || b.disabled) return; b.disabled = true; const m = b.parentElement.nextElementSibling; m.innerHTML = `<div class="qc-model"><h3>One good answer</h3><p>${esc(s.asks[+b.dataset.s][1])}</p></div>`; pop(m); X.live(m.textContent); if (++open === s.asks.length) done(s.asks.length, s.asks.length, { quiet: true }); };
  return { state: () => ({ open }), solve() { X.fb.querySelectorAll('[data-s]').forEach((b) => b.click()); } };
}
export const KINDS = { sort, ask, point, rows, months, num, days, order, fill, spot, tell, path: pathStep };
