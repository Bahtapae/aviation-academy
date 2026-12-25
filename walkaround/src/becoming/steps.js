// Section 1: the kinds of exercises in Study (lessons.js says what is in them). Each one draws into X.scene, talks in X.fb and calls
// X.done(right, of) when the student has finished it. The answers of a step are free to give in any order, and wrong is allowed:
// the student sees at once why, and goes on. Every one returns state() and solve() for the page's own tests.
import { esc, h, pop, shuffle, focus, phone, show } from './ui.js';
import { paper, PARTNAMES, DOCS, MN, SCENES, tach, bill, ninety } from './pictures.js';
import { pathStep } from './path.js';
const verdict = (ok, text, right) => `<div class="verdict ${ok ? 'ok' : 'no'}" tabindex="-1"><b>${ok ? 'Right.' : 'Not quite.'}</b> ${right ? `<span>${esc(right)}</span> ` : ''}${esc(text)}</div>`;
const say = (X, html, go) => { X.fb.innerHTML = html; pop(X.fb.firstElementChild); X.live(X.fb.textContent); if (go) focus(X.fb.querySelector('[data-primary]')); if (phone()) show(X.fb); };
const strip = (s) => s.replace(/^Right[.!,:]\s*/, '');

// ---------------------------------------------------------------- things into boxes
function sort(X) {
  const { s, scene, done } = X, order = s.items.map((_, i) => i), at = { i: 0, right: 0, put: [] }; let busy = false;
  scene.classList.add('is-sort'); scene.innerHTML = `<div class="now" aria-live="polite"></div><div class="bins" style="--n:${s.bins.length}">${s.bins.map((b, i) => `<button type="button" class="bin t-${b[2]}" data-b="${b[0]}"><span class="bn"><kbd>${i + 1}</kbd>${esc(b[1])}</span><span class="in"></span></button>`).join('')}</div>`;
  const now = scene.querySelector('.now'), bin = (id) => scene.querySelector(`[data-b="${id}"]`);
  function next() { const it = s.items[order[at.i]]; busy = false; now.innerHTML = `<p class="nr">${at.i + 1} of ${order.length}</p><div class="item"><b>${esc(it.t)}</b>${it.x ? `<span>${esc(it.x)}</span>` : ''}</div>`; pop(now.lastElementChild, 'drop'); }
  function put(id) {
    if (busy || at.i >= order.length) return; busy = true; const it = s.items[order[at.i]], ok = id === it.b; if (ok) at.right++; at.put.push(id);
    bin(it.b).querySelector('.in').appendChild(h(`<em class="${ok ? 'ok' : 'no'}">${esc(it.t)}</em>`)); pop(bin(it.b).querySelector('.in').lastElementChild); scene.querySelectorAll('.bin').forEach((b) => { b.classList.toggle('good', b.dataset.b === it.b); b.classList.toggle('bad', !ok && b.dataset.b === id); });
    now.lastElementChild.classList.add(ok ? 'ok' : 'no'); at.i++; const last = at.i >= order.length;
    say(X, `${verdict(ok, it.why, ok ? '' : `It belongs to: ${s.bins.find((b) => b[0] === it.b)[1]}.`)}${last ? '' : '<div class="go"><button type="button" class="primary" data-primary data-next>Next one</button></div>'}`, !last);
    if (last) { now.innerHTML = `<div class="item all"><b>${at.right} of ${order.length} right</b><span>All of them are in their box now.</span></div>`; done(at.right, order.length); }
  }
  X.fb.onclick = (e) => { if (!e.target.closest('[data-next]')) return; scene.querySelectorAll('.bin').forEach((b) => b.classList.remove('good', 'bad')); X.fb.innerHTML = ''; next(); if (phone()) show(now); focus(scene.querySelector('.bin')); };
  scene.onclick = (e) => { const b = e.target.closest('.bin'); if (b) put(b.dataset.b); }; next();
  return { key: (e) => { const i = +e.key - 1; if (!busy && s.bins[i]) { put(s.bins[i][0]); return true; } return false; }, state: () => ({ ...at }), solve(wrong = 0) { while (at.i < order.length) { const it = s.items[order[at.i]], w = wrong-- > 0; put(w ? s.bins.find((b) => b[0] !== it.b)[0] : it.b); X.fb.querySelector('[data-next]')?.click(); } } };
}
// ---------------------------------------------------------------- one question with a picture
function ask(X) {
  const { s, scene, done } = X, order = shuffle(s.c.length); let picked = null; scene.innerHTML = `<div class="pic">${SCENES[s.scene]()}</div>`;
  const draw = () => `<p class="q">${esc(s.q)}</p><div class="choices" role="group" aria-label="Your answer">${order.map((i, k) => `<button type="button" data-c="${i}" class="${picked == null ? '' : i === s.a ? 'right' : i === picked ? 'wrong' : 'dim'}" ${picked == null ? '' : 'disabled'}><b>${'ABC'[k]}</b><span>${esc(s.c[i][0])}</span></button>`).join('')}</div>`;
  const pick = (i) => { if (picked != null) return; picked = i; const ok = i === s.a; X.fb.innerHTML = draw() + verdict(ok, strip(s.c[i][1])); if (!ok) X.fb.appendChild(h(`<p class="small"><b>The right answer:</b> ${esc(s.c[s.a][0])}. ${esc(strip(s.c[s.a][1]))}</p>`)); X.live(X.fb.querySelector('.verdict').textContent); done(ok ? 1 : 0, 1); if (phone()) show(X.fb.querySelector('.verdict')); };
  X.fb.innerHTML = draw(); X.fb.onclick = (e) => { const b = e.target.closest('[data-c]'); if (b) pick(+b.dataset.c); };
  return { key: (e) => { const k = '123'.indexOf(e.key) >= 0 && e.key ? +e.key - 1 : 'abc'.indexOf(e.key.toLowerCase()); if (k >= 0 && picked == null && order[k] != null) { pick(order[k]); return true; } return false; }, state: () => ({ picked }), solve: (wrong) => pick(wrong ? (s.a + 1) % s.c.length : s.a) };
}
// ---------------------------------------------------------------- tap the part of a paper, or the line of a logbook
function tapper(X, n, draw, hits, name) {
  const { s, done } = X; let i = 0, right = 0, tried = false;
  const q = () => { X.fb.innerHTML = `<p class="q">${n > 1 ? `<small>${i + 1} of ${n}</small> ` : ''}${esc(s.asks[i].q)}</p>`; X.live(s.asks[i].q); hits().forEach((b) => b.classList.remove('right', 'wrong')); tried = false; };
  function hit(id) {
    if (i >= n || X.fb.querySelector('[data-next]')) return; const a = s.asks[i], want = String(a.part ?? a.a), ok = String(id) === want, b = hits().find((x) => x.dataset.h === String(id));
    if (!ok) { b?.classList.add('wrong'); const first = !tried; tried = true; X.fb.innerHTML = `<p class="q">${esc(a.q)}</p>${first ? `<div class="verdict no"><b>Not there.</b> That is: ${esc(name(id))}. Look again.</div>` : ''}`; if (first) { X.live('Not there. Look again.'); return; } }
    hits().find((x) => x.dataset.h === want).classList.add('right'); if (ok && !tried) right++; const last = i === n - 1; X.fb.innerHTML = `<p class="q">${esc(a.q)}</p>${verdict(ok, a.why, ok ? '' : 'It is here, in green.')}${last ? '' : '<div class="go"><button type="button" class="primary" data-primary data-next>Next question</button></div>'}`; X.live(X.fb.textContent); if (last) { i = n; done(right, n); } else focus(X.fb.querySelector('[data-next]')); if (phone()) show(X.fb.querySelector('.verdict'));
  }
  draw(); X.scene.onclick = (e) => { const b = e.target.closest('[data-h]'); if (b) hit(b.dataset.h); }; X.fb.onclick = (e) => { if (e.target.closest('[data-next]')) { i++; q(); focus(hits()[0]); if (phone()) show(X.scene); } }; q();
  return { state: () => ({ i, right }), solve(wrong = 0) { while (i < n) { const a = s.asks[i], want = String(a.part ?? a.a); if (wrong-- > 0) { const b = hits().find((x) => x.dataset.h !== want).dataset.h; hit(b); hit(b); } else hit(want); X.fb.querySelector('[data-next]')?.click(); if (i === n - 1 && X.fb.querySelector('.verdict')) break; } } };
}
function point(X) {
  const { s, scene } = X, Q = DOCS[s.doc]; const parts = Object.entries(Q.p).filter(([k]) => k !== 'all' && k !== 'line');
  return tapper(X, s.asks.length, () => { scene.innerHTML = `<div class="pic tap" style="--ar:${Q.w / Q.h}">${paper(s.doc, { q: s.q || {}, put: s.put || [] })}${parts.map(([k, [x, y, w, hh]]) => `<button type="button" class="hit" data-h="${k}" aria-label="${esc(PARTNAMES[k] || k)}" style="left:${x / Q.w * 100}%;top:${y / Q.h * 100}%;width:${w / Q.w * 100}%;height:${hh / Q.h * 100}%"></button>`).join('')}</div>`; }, () => [...scene.querySelectorAll('.hit')], (k) => (PARTNAMES[k] || k).toLowerCase());
}
function rows(X) {
  const { s, scene } = X, f = s.cols.map((c) => c + 'fr').join(' ');
  return tapper(X, s.asks.length, () => { scene.innerHTML = `<div class="book" style="--f:${f}"><h3>${esc(s.name)}</h3><div class="br hd">${s.head.map((t) => `<b>${esc(t)}</b>`).join('')}</div>${s.rows.map((r, i) => `<button type="button" class="br" data-h="${i}">${r.map((t, j) => `<span data-l="${esc(s.head[j])}">${esc(t)}</span>`).join('')}</button>`).join('')}</div>`; }, () => [...scene.querySelectorAll('button.br')], (i) => s.rows[i][1].toLowerCase());
}
// ---------------------------------------------------------------- a calendar of months
function months(X) {
  const { s, scene, done } = X, S = s.start[0] * 12 + s.start[1], E = s.end[0] * 12 + s.end[1], N = (i) => `${MN[i % 12]} ${s.y0 + Math.floor(i / 12)}`; let sel = null, fin = false, tries = 0;
  scene.innerHTML = `<div class="cal" role="group" aria-label="Calendar">${Array.from({ length: s.rows }, (_, r) => `<b class="yr">${s.y0 + r}</b>${MN.map((m, k) => { const i = r * 12 + k; return `<button type="button" data-m="${i}" class="${i === S ? 'start' : i < S ? 'before' : ''}" ${i <= S ? 'disabled' : ''} aria-label="${N(i)}${i === S ? ', ' + s.lab : ''}">${m}${i === S ? `<small>${esc(s.lab)}</small>` : ''}</button>`; }).join('')}`).join('')}</div>`;
  const B = [...scene.querySelectorAll('[data-m]')], paint = (to, cls) => B.forEach((b) => { const i = +b.dataset.m; b.classList.toggle('in', i > S && i < to); b.classList.toggle('end', i === to); if (cls) b.classList.toggle(cls, i === to); });
  const ask1 = (t = '') => { X.fb.innerHTML = `<p class="q">${esc(s.q)}</p>${t}<div class="go"><button type="button" class="primary" data-check ${sel == null ? 'disabled' : ''}>Check ${sel == null ? '' : N(sel)}</button></div>`; };
  function pick(i) { if (fin || i <= S) return; sel = i; paint(i); ask1(); }
  function check() {
    if (sel == null || fin) return; const d = sel - E, ok = d === 0; tries++;
    if (!ok && tries < 2) { ask1(`<div class="verdict no"><b>Not quite.</b> ${d === -1 ? 'You counted the first month. It does not count.' : d === 1 ? 'One month too many. It ends on the last day of the last month that counts.' : d % 12 === 0 ? `Look at the number of months again: ${s.idea}` : `You have ${sel - S} months. ${s.idea}`} Try again.</div>`); X.live('Not quite. Try again.'); return; }
    fin = true; paint(E); B.forEach((b) => { b.disabled = true; if (!ok && +b.dataset.m === sel) b.classList.add('miss'); }); X.fb.innerHTML = `<p class="q">${esc(s.q)}</p>${verdict(ok, s.why)}`; X.live(X.fb.textContent); done(ok && tries === 1 ? 1 : 0, 1); if (phone()) show(X.fb.querySelector('.verdict'));
  }
  scene.onclick = (e) => { const b = e.target.closest('[data-m]'); if (b && !b.disabled) pick(+b.dataset.m); }; X.fb.onclick = (e) => { if (e.target.closest('[data-check]')) check(); }; ask1();
  return { state: () => ({ sel, fin, tries }), solve(wrong) { if (wrong) { pick(E - 1); check(); pick(E - 1); check(); } else { pick(E); check(); } } };
}
// ---------------------------------------------------------------- a slider with a picture
function slider(X, { min, max, step, start, pic, fmt, judge, label }) {
  const { s, scene, done } = X; let v = start, fin = false, tries = 0, moved = false;
  scene.innerHTML = `<div class="pic slide"><div class="p"></div><label class="sl"><span class="sr">${esc(label)}</span><input type="range" min="${min}" max="${max}" step="${step}" value="${v}"></label><div class="pm"><button type="button" data-d="-1" aria-label="Less">−</button><output></output><button type="button" data-d="1" aria-label="More">+</button></div></div>`;
  const P = scene.querySelector('.p'), I = scene.querySelector('input'), O = scene.querySelector('output'), draw = () => { P.innerHTML = pic(v); O.textContent = fmt(v); I.value = v; I.setAttribute('aria-valuetext', fmt(v)); };
  const ask1 = (t = '') => { X.fb.innerHTML = `<p class="q">${esc(s.q)}</p>${t}<div class="go"><button type="button" class="primary" data-check ${moved ? '' : 'disabled'}>Check ${esc(fmt(v))}</button></div>`; };
  const set = (x) => { if (fin) return; v = Math.max(min, Math.min(max, x)); moved = true; draw(); ask1(); };
  function check() { if (fin || !moved) return; const r = judge(v), ok = r === true; tries++; if (!ok && tries < 3) { ask1(`<div class="verdict no"><b>Not quite.</b> ${esc(r)}</div>`); X.live('Not quite. ' + r); return; } fin = true; I.disabled = true; scene.querySelectorAll('[data-d]').forEach((b) => { b.disabled = true; }); if (!ok) { v = s.a ?? s.last; draw(); } X.fb.innerHTML = `<p class="q">${esc(s.q)}</p>${verdict(ok, s.why, ok ? '' : `It is ${fmt(v)}.`)}`; X.live(X.fb.textContent); done(ok && tries === 1 ? 1 : 0, 1); if (phone()) show(X.fb.querySelector('.verdict')); }
  I.oninput = () => set(+I.value); scene.onclick = (e) => { const b = e.target.closest('[data-d]'); if (b) set(v + step * +b.dataset.d); }; X.fb.onclick = (e) => { if (e.target.closest('[data-check]')) check(); }; draw(); ask1();
  return { state: () => ({ v, fin, tries }), solve(wrong) { if (wrong) { for (let i = 0; i < 3; i++) { set(min); check(); } } else { set(s.a ?? s.last); check(); } }, set, check };
}
function num(X) {
  const { s } = X, f = (v) => (s.fmt || '') + v.toLocaleString('en-US') + (s.pic === 'tach' ? ' hours' : '');
  return slider(X, { min: s.min, max: s.max, step: s.step, start: s.start, label: s.title, fmt: f, pic: (v) => (s.pic === 'bill' ? bill(v) : tach(v, s.from)), judge: (v) => (v === s.a ? true : v < s.a ? s.low : s.high) });
}
function days(X) {
  const { s } = X; return slider(X, { min: s.from, max: s.n - 1, step: 1, start: s.from, label: 'The day of today', fmt: (v) => `Day ${v + 1}`, pic: (v) => ninety({ n: s.n, marks: s.marks, today: v }),
    judge: (v) => { const k = s.marks.filter((d) => d >= v - 90 && d < v).length; return v === s.last || v === s.last - 1 ? true : k < 3 ? `On this day, only ${k} landings are inside the green window.` : 'All 3 landings are inside. But she can go even later. Move on, until one falls out.'; } });
}
// ---------------------------------------------------------------- the right order
function order(X) {
  const { s, scene, done } = X, mix = shuffle(s.items.length, ((x) => () => ((x = (x * 16807) % 2147483647) / 2147483647))(77)), got = []; let miss = 0; X.fb.innerHTML = `<p class="q">${esc(s.q)}</p><div class="fbx"></div>`; const box = X.fb.querySelector('.fbx');
  scene.innerHTML = `<div class="ord"><ol class="line"></ol><div class="pool">${mix.map((i) => `<button type="button" data-i="${i}">${esc(s.items[i])}</button>`).join('')}</div></div>`; const L = scene.querySelector('.line');
  const tap = (i) => { const b = scene.querySelector(`[data-i="${i}"]`); if (!b || b.disabled) return; if (i !== got.length) { miss++; pop(b, 'shake'); box.innerHTML = `<div class="verdict no"><b>Not yet.</b> Something else comes ${got.length ? 'before that' : 'first'}.</div>`; X.live('Not yet.'); return; } got.push(i); b.disabled = true; b.classList.add('used'); L.appendChild(h(`<li>${esc(s.items[i])}</li>`)); pop(L.lastElementChild); box.innerHTML = ''; if (got.length === s.items.length) { box.innerHTML = verdict(miss === 0, s.why, miss ? 'Now the order is right.' : ''); X.live(box.textContent); done(Math.max(0, s.items.length - miss), s.items.length); if (phone()) show(box); } };
  scene.onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) tap(+b.dataset.i); };
  return { state: () => ({ got: got.length, miss }), solve(wrong) { if (wrong) tap(s.items.length - 1); s.items.forEach((_, i) => tap(i)); } };
}
// ---------------------------------------------------------------- the right word for every line
function fill(X) {
  const { s, scene, done } = X, pick = s.rows.map(() => null); let fin = false;
  scene.innerHTML = `<div class="fill">${s.rows.map((r, i) => `<div class="fr" data-r="${i}" role="group" aria-label="${esc(r.l)}"><p>${esc(r.l)}</p><div class="op">${r.o.map((o, j) => `<button type="button" data-o="${j}" aria-pressed="false">${esc(o)}</button>`).join('')}</div></div>`).join('')}</div>`;
  const ask1 = () => { const n = pick.filter((x) => x != null).length; X.fb.innerHTML = `<p class="q">Choose one answer for every line.</p><div class="go"><button type="button" class="primary" data-check ${n < s.rows.length ? 'disabled' : ''}>Check</button></div>`; };
  const set = (i, j) => { if (fin) return; pick[i] = j; scene.querySelectorAll(`[data-r="${i}"] [data-o]`).forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.o === j))); ask1(); };
  function check() { if (fin || pick.some((x) => x == null)) return; fin = true; let ok = 0; s.rows.forEach((r, i) => { const good = r.o[pick[i]] === r.a; if (good) ok++; scene.querySelectorAll(`[data-r="${i}"] [data-o]`).forEach((b) => { b.disabled = true; const o = r.o[+b.dataset.o]; b.classList.toggle('right', o === r.a); b.classList.toggle('wrong', o !== r.a && +b.dataset.o === pick[i]); }); }); X.fb.innerHTML = `<div class="verdict ${ok === s.rows.length ? 'ok' : 'no'}"><b>${ok} of ${s.rows.length} right.</b> ${esc(s.why)}</div>`; X.live(X.fb.textContent); done(ok, s.rows.length); if (phone()) show(X.fb); }
  scene.onclick = (e) => { const b = e.target.closest('[data-o]'); if (b) set(+b.closest('[data-r]').dataset.r, +b.dataset.o); }; X.fb.onclick = (e) => { if (e.target.closest('[data-check]')) check(); }; ask1();
  return { state: () => ({ pick: [...pick], fin }), solve(wrong = 0) { s.rows.forEach((r, i) => { const a = r.o.indexOf(r.a); set(i, i < wrong ? (a + 1) % r.o.length : a); }); check(); } };
}
// ---------------------------------------------------------------- three flights: what keeps the airplane on the ground?
function spot(X) {
  const { s, scene, done } = X; let i = 0, right = 0, open = true;
  function draw() { const r = s.rounds[i]; open = true; scene.innerHTML = `<div class="spot"><p class="nr">Flight ${i + 1} of ${s.rounds.length}</p><h3>${esc(r.who)}</h3>${r.lines.map((l, k) => `<button type="button" data-k="${k}"><i aria-hidden="true"></i>${esc(l)}</button>`).join('')}<button type="button" class="good" data-k="${r.lines.length}"><i aria-hidden="true"></i>All good. They may fly</button></div>`; X.fb.innerHTML = '<p class="q">What keeps them on the ground? Tap that line. Or tap “All good”.</p>'; }
  function tap(k) { if (!open) return; open = false; const r = s.rounds[i], ok = k === r.a, last = i === s.rounds.length - 1; if (ok) right++; scene.querySelectorAll('[data-k]').forEach((b) => { b.disabled = true; b.classList.toggle(r.a === r.lines.length ? 'right' : 'stop', +b.dataset.k === r.a); b.classList.toggle('wrong', !ok && +b.dataset.k === k); }); say(X, `${verdict(ok, r.why)}${last ? '' : '<div class="go"><button type="button" class="primary" data-primary data-next>Next flight</button></div>'}`, !last); if (last) done(right, s.rounds.length); }
  scene.onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) tap(+b.dataset.k); }; X.fb.onclick = (e) => { if (e.target.closest('[data-next]')) { i++; draw(); if (phone()) show(scene); focus(scene.querySelector('[data-k]')); } }; draw();
  return { state: () => ({ i, right }), solve(wrong = 0) { for (;;) { const r = s.rounds[i]; tap(wrong-- > 0 ? (r.a + 1) % (r.lines.length + 1) : r.a); if (i === s.rounds.length - 1) break; X.fb.querySelector('[data-next]').click(); } } };
}
// ---------------------------------------------------------------- in your own words
function tell(X) {
  const { s, scene, done, store } = X, mine = store.data.tell[s.id] ||= []; let open = 0;
  scene.innerHTML = `<div class="tell">${s.asks.map(([q], i) => `<div class="tl"><label for="tl${i}">${esc(q)}</label><textarea id="tl${i}" data-i="${i}" rows="3" placeholder="Say it out loud, or write it here">${esc(mine[i] || '')}</textarea><button type="button" data-s="${i}">Compare</button><div class="model"></div></div>`).join('')}</div>`; X.fb.innerHTML = '<p class="small">There is no right or wrong here. If you can say it, you know it.</p>';
  scene.oninput = (e) => { if (e.target.dataset.i) { mine[+e.target.dataset.i] = e.target.value; store.save(); } };
  scene.onclick = (e) => { const b = e.target.closest('[data-s]'); if (!b || b.disabled) return; b.disabled = true; const m = b.nextElementSibling; m.innerHTML = `<p><b>One good answer:</b> ${esc(s.asks[+b.dataset.s][1])}</p>`; pop(m); X.live(m.textContent); if (++open === s.asks.length) done(s.asks.length, s.asks.length, { quiet: true }); };
  return { state: () => ({ open }), solve() { scene.querySelectorAll('[data-s]').forEach((b) => b.click()); } };
}
export const KINDS = { sort, ask, point, rows, months, num, days, order, fill, spot, tell, path: pathStep };
