// Section 12: the kinds of exercises (lessons.js says what is in them). They use the one 3D picture (stage3d.js) and the shell of Section 1.
//   pick    a question about the picture; every answer can be flown: c [[text, why, film]], a, film = the parts of a scene that change
//   dial    a slider moves the picture: min, max, step, start, fmt(v), put(v, S) -> sample, read(v) -> [[name, value]], a: [from, to], why, low, high
//   place   tap the right place in the picture: spots [[id, text, [x, y, z]]], a, whys { id: text }
//   gauge   tap the right instrument: a, whys { id: text }
//   order   tap the steps in the right order, then watch them flown: items, film
//   fly     the student flies: task (flights of tasks.js), goal [lines]
//   sort    things into boxes (from Section 1)
import { esc, h, pop, shuffle, focus, phone, show as look } from '../becoming/ui.js';
import { KINDS as OLD } from '../becoming/steps.js';
import { stage } from './stage3d.js';
import { cell, ORDER, NAME } from '../fly/panel.js';
import { flyIt } from './flyit.js';
import { TASKS } from './tasks.js';

const strip = (t) => t.replace(/^Right[.!,:]\s*(.)/, (_, c) => c.toUpperCase());
const verdict = (ok, text, right) => `<div class="verdict ${ok ? 'ok' : 'no'}" tabindex="-1"><b>${ok ? 'Right.' : 'Not quite.'}</b> ${right ? `<span>${esc(right)}</span> ` : ''}${esc(strip(text))}</div>`;
// the scene of a step: its own words laid over it when a film changes a part of it
const film = (S, s, f) => { const c = { ...s.show, cap: null, at: undefined, ...f }; if (c.from == null && c.to == null) c.from = 0; S.show({ ...c, id: s.id }); return S.play({}); };
const open3d = (X) => { const S = stage().mount(X.scene); S.show({ ...X.s.show, id: X.s.id }); if (X.s.show.run) S.play({ loop: X.s.show.loop, wait: true }); return S; };

// ---------------------------------------------------------------- a question about the picture
function pick(X) {
  const { s, done, fb } = X, S = open3d(X), order = s.keep ? s.c.map((_, i) => i) : shuffle(s.c.length); let picked = null, again = 0;
  const draw = () => `<p class="q">${esc(s.q)}</p><div class="choices" role="group" aria-label="Your answer">${order.map((i, k) => `<button type="button" data-c="${i}" class="${picked == null ? '' : i === s.a ? 'right' : i === picked ? 'wrong' : 'dim'}" ${picked == null ? '' : 'disabled'}><b>${'ABC'[k]}</b><span>${esc(s.c[i][0])}</span></button>`).join('')}</div>`;
  async function fly(i) { const f = s.c[i][2]; if (!f) return; const me = ++again; await film(S, s, f); return me === again; }
  function choose(i) {
    if (picked != null) return; picked = i; const ok = i === s.a, has = s.c[i][2], good = s.c[s.a][2]; fb.innerHTML = draw() + verdict(ok, s.c[i][1]) + (ok ? '' : `<p class="small"><b>The right answer:</b> ${esc(s.c[s.a][0])}. ${esc(strip(s.c[s.a][1]))}</p>`) + (has || good ? `<p class="go films">${!ok && has ? '<button type="button" data-f="was">See what your answer does</button>' : ''}${good ? `<button type="button" data-f="good">${ok ? 'See it again' : 'See the right way'}</button>` : ''}</p>` : '');
    X.live(fb.querySelector('.verdict').textContent); done(ok ? 1 : 0, 1, { quiet: false }); if (phone()) look(fb.querySelector('.verdict')); if (has) fly(i); else if (good) fly(s.a);
  }
  fb.innerHTML = draw(); fb.onclick = (e) => { const b = e.target.closest('[data-c]'); if (b) return choose(+b.dataset.c); const f = e.target.closest('[data-f]'); if (f) { fly(f.dataset.f === 'was' ? picked : s.a); if (phone()) look(X.scene); } };
  return { key: (e) => { const k = '123'.includes(e.key) ? +e.key - 1 : 'abc'.indexOf(e.key.toLowerCase()); if (k >= 0 && picked == null && order[k] != null) { choose(order[k]); return true; } return false; }, state: () => ({ picked }), solve: (wrong) => choose(wrong ? (s.a + 1) % s.c.length : s.a) };
}
// ---------------------------------------------------------------- a slider that moves the picture
function dial(X) {
  const { s, done, fb } = X, S = open3d(X); let v = s.start, fin = false, tries = 0;
  fb.innerHTML = `<p class="q">${esc(s.q)}</p><dl class="reads"></dl><label class="sl"><span class="sr">${esc(s.lab)}</span><input type="range" min="${s.min}" max="${s.max}" step="${s.step}" value="${v}" aria-label="${esc(s.lab)}"></label><div class="pm"><button type="button" data-d="-1" aria-label="Less">−</button><output></output><button type="button" data-d="1" aria-label="More">+</button></div><div class="go"><button type="button" class="primary" data-check>${esc(s.press || 'That is it')}</button></div><div class="ans"></div>`;
  const I = fb.querySelector('input'), out = fb.querySelector('output'), ans = fb.querySelector('.ans');
  const set = (x, own) => { v = Math.min(s.max, Math.max(s.min, x)); if (!own) I.value = v; out.textContent = s.fmt(v); fb.querySelector('.reads').innerHTML = (s.read ? s.read(v) : []).map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join(''); S.set(s.put(v, S)); };
  function check() { if (fin) return; const ok = v >= s.a[0] && v <= s.a[1]; tries++; if (!ok && tries < 3) { ans.innerHTML = `<div class="verdict no"><b>Not yet.</b> ${esc(v < s.a[0] ? s.low : s.high)}</div>`; pop(ans.firstElementChild); X.live(ans.textContent); return; } fin = true; if (!ok) set((s.a[0] + s.a[1]) / 2); ans.innerHTML = verdict(ok, s.why, ok ? '' : `The answer: ${s.fmt((s.a[0] + s.a[1]) / 2)}.`); pop(ans.firstElementChild); X.live(ans.textContent); fb.querySelector('[data-check]').hidden = true; done(ok && tries === 1 ? 1 : 0, 1); if (phone()) look(ans); if (s.film) film(S, s, s.film); }
  I.oninput = () => set(+I.value, true); fb.onclick = (e) => { const b = e.target.closest('[data-d]'); if (b) return set(v + b.dataset.d * s.step); if (e.target.closest('[data-check]')) check(); }; set(v);
  return { key: () => false, state: () => ({ v, fin, tries }), solve(wrong) { if (wrong) { set(s.min); check(); check(); } set((s.a[0] + s.a[1]) / 2); check(); } };
}
// ---------------------------------------------------------------- tap a place in the picture, or an instrument
function taps(X, mount) {
  const { s, done, fb } = X; let fin = false, first = true; const q = (extra = '') => { fb.innerHTML = `<p class="q">${esc(s.q)}</p>${extra}`; };
  const hit = (id) => { if (fin) return; const ok = id === s.a; mark(id, ok); if (!ok && first) { first = false; q(`<div class="verdict no"><b>Not there.</b> ${esc(s.whys[id])} Look again.</div>`); X.live('Not there. Look again.'); return; } fin = true; mark(s.a, true); q(verdict(ok, s.whys[s.a], ok ? '' : 'It is the green one.')); X.live(fb.textContent); done(ok && first ? 1 : 0, 1); if (phone()) look(fb.querySelector('.verdict')); if (s.film) film(stage(), s, s.film); };
  const mark = mount(hit); q();
  return { key: () => false, state: () => ({ fin }), solve(wrong) { if (wrong) { const w = Object.keys(s.whys).find((k) => k !== s.a); hit(w); hit(w); } else hit(s.a); }, hit };
}
function place(X) {
  const S = stage().mount(X.scene), cls = {}, put = () => { for (const [id, text, at] of X.s.spots) S.V?.tag('sp-' + id, text, at, 'hot ' + (cls[id] || ''), () => fn(id)); S.V?.touch(); S.wake(); }; let fn = () => {}; S.show({ ...X.s.show, id: X.s.id, make: put });
  // without 3D the places are plain buttons under the picture
  S.load().then((V) => { if (!V && X.scene.isConnected) { const b = h(`<div class="go plain">${X.s.spots.map(([id, t]) => `<button type="button" data-p="${id}">${esc(t)}</button>`).join('')}</div>`); b.onclick = (e) => { const p = e.target.closest('[data-p]'); if (p) fn(p.dataset.p); }; X.scene.append(b); } });
  return taps(X, (hit) => { fn = hit; return (id, ok) => { cls[id] = ok ? 'right' : 'wrong'; if (S.cfg?.make === put) put(); }; });
}
function gauge(X) {
  const S = open3d(X), pan = S.$('.s3-pan'), box = h('<div class="hits"></div>'); S.$('.s3-pic').append(box); let fn = () => {}; const B = ORDER.map((k) => { const b = h(`<button type="button" class="hit" aria-label="${NAME[k]}" data-h="${k}"></button>`); b.onclick = () => fn(k); box.append(b); return b; });
  const lay = () => { const w = pan.clientWidth, hh = pan.clientHeight, W = Math.min(w, hh * 1.5), x0 = pan.offsetLeft + (w - W) / 2, y0 = pan.offsetTop + (hh - W / 1.5) / 2; B.forEach((b, i) => { const [x, y, c] = cell(i, x0, y0, W); Object.assign(b.style, { left: x + c * .04 + 'px', top: y + c * .04 + 'px', width: c * .92 + 'px', height: c * .92 + 'px' }); }); }; const ro = new ResizeObserver(lay); ro.observe(pan); lay();
  const r = taps(X, (hit) => { fn = hit; return (id, ok) => box.querySelector(`[data-h="${id}"]`)?.classList.add(ok ? 'right' : 'wrong'); }); return { ...r, leave() { box.remove(); ro.disconnect(); } };
}
// ---------------------------------------------------------------- the steps in the right order, then flown
function order(X) {
  const { s, done, fb } = X, S = open3d(X), ord = shuffle(s.items.length); let i = 0, miss = 0;
  fb.innerHTML = `<p class="q">${esc(s.q)}</p><ol class="line"></ol><div class="pool">${ord.map((k) => `<button type="button" data-o="${k}">${esc(s.items[k][0])}</button>`).join('')}</div><div class="ans" aria-live="polite"></div>`;
  const L = fb.querySelector('.line'), ans = fb.querySelector('.ans');
  function tap(k) { const b = fb.querySelector(`[data-o="${k}"]`); if (i >= s.items.length || !b || b.classList.contains('used')) return; if (k !== i) { miss++; pop(b, 'shake'); ans.innerHTML = `<div class="verdict no"><b>Not yet.</b> ${esc(s.items[k][2] || s.hint)}</div>`; return; } b.classList.add('used'); L.append(h(`<li><span><b>${esc(s.items[k][0])}</b> ${esc(s.items[k][1])}</span></li>`)); ans.innerHTML = ''; i++; const n = [...fb.querySelectorAll('.pool button')].find((x) => !x.classList.contains('used')); if (n) focus(n); if (i === s.items.length) { ans.innerHTML = `${verdict(miss === 0, s.why, miss ? 'Now it is in the right order.' : '')}${s.film ? '<p class="go films"><button type="button" data-f>See it flown again</button></p>' : ''}`; X.live(ans.textContent); done(miss ? 0 : 1, 1); if (s.film) film(S, s, s.film); if (phone()) look(ans); } }
  fb.onclick = (e) => { const b = e.target.closest('[data-o]'); if (b) return tap(+b.dataset.o); if (e.target.closest('[data-f]')) { film(S, s, s.film); if (phone()) look(X.scene); } };
  return { key: (e) => { const k = +e.key - 1; const b = [...fb.querySelectorAll('.pool button')].filter((x) => !x.classList.contains('used'))[k]; if (b) { b.click(); return true; } return false; }, state: () => ({ i, miss }), solve(wrong) { if (wrong) tap(s.items.length - 1); while (i < s.items.length) tap(i); } };
}
// ---------------------------------------------------------------- you fly it
function fly(X) {
  const { s, done, fb } = X, S = stage().mount(X.scene), T = TASKS[s.task]; let G = null, over = false, res = null;
  const intro = () => `<p class="q">${esc(s.q)}</p><ul class="aim">${s.goal.map((g) => `<li>${esc(g)}</li>`).join('')}</ul><p class="small">${phone() ? 'Drag the round pad under the picture.' : 'Drag the round pad under the picture, or use the arrow keys.'} ${esc(s.help || 'Pull the pad down: the nose comes up. The rudder is done for you.')}</p><div class="go"><button type="button" class="primary big" data-start data-primary>Start flying</button>${s.film ? '<button type="button" data-film>Show me first</button>' : ''}</div><div class="ans"></div>`;
  const ready = () => { S.show({ ...s.show, id: s.id, hud: [], flight: null, panel: s.show.panel }); if (S.failed) { fb.querySelector('.ans').innerHTML = '<p class="small">Your browser shows no 3D, so this exercise cannot be flown here. Go on with the next one.</p>'; fb.querySelector('[data-start]').disabled = true; done(0, 1, { quiet: true }); return; } G = flyIt(S, T, { over: end }); };
  function end(R, crash) { over = true; res = R; const ok = R.filter((r) => r.ok).length, all = ok === R.length; fb.innerHTML = `<div class="verdict ${all ? 'ok' : 'no'}" tabindex="-1"><b>${all ? 'Well flown. ' : crash ? 'That was a crash. ' : 'Flown. '}</b>${all ? 'Everything stayed inside the FAA’s limits.' : 'Not everything stayed inside the limits. Try it again: it gets better quickly.'}</div><ul class="res">${R.map((r) => `<li class="${r.ok ? 'ok' : 'no'}">${esc(r.t)}</li>`).join('')}</ul><div class="go"><button type="button" class="${all ? '' : 'primary'}" data-again>Fly it again</button>${s.film ? '<button type="button" data-film>Show me how</button>' : ''}</div>`; X.live(fb.textContent); done(all ? 1 : 0, 1, { quiet: true }); focus(fb.querySelector('.verdict')); if (phone()) look(fb.querySelector('.verdict')); }
  fb.innerHTML = intro(); S.load().then(() => { if (X.scene.isConnected) ready(); });
  fb.onclick = (e) => { if (e.target.closest('[data-start]')) { if (!G) return; const b = fb.querySelector('.go'); b.innerHTML = '<span class="small">You have the controls.</span>'; G.start(); if (phone()) look(X.scene); focus(S.$('.fl-stick')); return; } if (e.target.closest('[data-again]')) { over = false; fb.innerHTML = intro(); ready(); fb.querySelector('[data-start]')?.click(); return; } if (e.target.closest('[data-film]')) { G?.stop(); film(S, s, s.film).then(() => { if (!over && X.scene.isConnected && !G?.going) ready(); }); if (phone()) look(X.scene); } };
  return { key: () => false, leave() { G?.stop(); }, state: () => ({ going: !!G?.going, over, res }), get G() { return G; }, begin() { fb.querySelector('[data-start],[data-again]').click(); }, solve() { G.robot(); fb.querySelector('[data-start]').click(); S.manual(true); for (let i = 0; i < 6000 && !over; i++) S.live?.step(1 / 60); S.manual(false); return res; } };
}
export const KINDS = { ...OLD, pick, dial, place, gauge, order, fly };
