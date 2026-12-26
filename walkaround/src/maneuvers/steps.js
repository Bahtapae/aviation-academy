// Section 12: the kinds of exercises (lessons.js says what is in them). They use the one 3D picture (stage3d.js) and the shell of Section 1.
//   pick    a question about the picture; every answer can be flown: c [[text, why, film]], a, film = the parts of a scene that change
//   dial    a slider moves the picture: min, max, step, start, fmt(v), put(v, S) -> sample, read(v) -> [[name, value]], a: [from, to], why, low, high
//   place   tap the right place in the picture: spots [[id, text, [x, y, z]]], a, whys { id: text }
//   gauge   tap the right instrument: a, whys { id: text }
//   order   tap the steps in the right order, then watch them flown: items, film
//   fly     the student flies: task (flights of tasks.js), goal [lines]
//   drill   the controls of an airplane in trouble: sim 'spin' or 'fire', rows [[name, [[key, text]]]] (drill.js)
//   sort    things into boxes (from Section 1)
import { esc, h, pop, shuffle, focus, phone } from '../becoming/ui.js';
import { Q, ask, choices, picked as told, verdict, again, check as checkIt } from '../becoming/card.js';
import { KINDS as OLD } from '../becoming/steps.js';
import { stage } from './stage3d.js';
import { cell, ORDER, NAME } from '../fly/panel.js';
import { flyIt } from './flyit.js';
import { TASKS } from './tasks.js';
import { drill } from './drill.js';

const more = (l) => (l.some(Boolean) ? `<p class="qc-more">${l.filter(Boolean).map(([at, t]) => `<button type="button" ${at}>${esc(t)}</button>`).join('')}</p>` : '');
// the scene of a step: its own words laid over it when a film changes a part of it
const film = (S, s, f) => { const c = { ...s.show, cap: null, at: undefined, ...(f.flight ? { sample: null, over: null, fire: null } : f.sample ? { flight: null } : {}), ...f }; if (c.from == null && c.to == null) c.from = 0; S.show({ ...c, id: s.id }); return S.play({}); };
const open3d = (X) => { const S = stage().mount(X.scene); S.show({ ...X.s.show, id: X.s.id }); if (X.s.show.run) S.play({ loop: X.s.show.loop, wait: true }); return S; };

// ---------------------------------------------------------------- a question about the picture
function pick(X) {
  const { s, done, fb } = X, S = open3d(X), order = s.keep ? s.c.map((_, i) => i) : shuffle(s.c.length); let picked = null, again = 0;
  const draw = () => ask(s.q, Q.TODO.one) + choices(s, order, picked);
  async function fly(i) { const f = s.c[i][2]; if (!f) return; const me = ++again; await film(S, s, f); return me === again; }
  function choose(i) {
    if (picked != null) return; picked = i; const ok = i === s.a, has = s.c[i][2], good = s.c[s.a][2]; X.card(true);
    fb.innerHTML = draw() + told(s, order, i, more([!ok && has && ['data-f="was"', 'See what your answer does'], good && ['data-f="good"', ok ? 'See it again' : 'See the right way']]));
    X.told(); done(ok ? 1 : 0, 1); X.see(); if (has) fly(i); else if (good) fly(s.a);
  }
  fb.innerHTML = draw(); fb.onclick = (e) => { const b = e.target.closest('[data-c]'); if (b) return choose(+b.dataset.c); const f = e.target.closest('[data-f]'); if (f) { fly(f.dataset.f === 'was' ? picked : s.a); if (phone()) X.see(X.scene); } };
  return { state: () => ({ picked }), solve: (wrong) => choose(wrong ? (s.a + 1) % s.c.length : s.a) };
}
// ---------------------------------------------------------------- a slider that moves the picture
function dial(X) {
  const { s, done, fb } = X, S = open3d(X); let v = s.start, fin = false, tries = 0;
  fb.innerHTML = `${ask(s.q, 'Move the slider, then press Check.')}<div class="sl"><button type="button" data-d="-1" aria-label="Less">−</button><input type="range" min="${s.min}" max="${s.max}" step="${s.step}" value="${v}" aria-label="${esc(s.lab)}"><button type="button" data-d="1" aria-label="More">+</button><output></output></div><dl class="reads"></dl><div class="ans"></div>${checkIt(false)}`;
  const I = fb.querySelector('input'), out = fb.querySelector('output'), ans = fb.querySelector('.ans');
  const set = (x, own) => { v = Math.min(s.max, Math.max(s.min, x)); if (!own) I.value = v; out.textContent = s.fmt(v); fb.querySelector('.reads').innerHTML = (s.read ? s.read(v) : []).map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join(''); S.set(s.put(v, S)); };
  function check() {
    if (fin) return; const ok = v >= s.a[0] && v <= s.a[1]; tries++; if (!ok && tries < 3) { ans.innerHTML = again(v < s.a[0] ? s.low : s.high); X.told(); X.see(); return; }
    fin = true; if (!ok) set((s.a[0] + s.a[1]) / 2); X.card(true); I.disabled = true; fb.querySelectorAll('[data-d]').forEach((b) => { b.disabled = true; }); ans.innerHTML = verdict(ok, s.why, ok ? '' : `The answer: ${s.fmt((s.a[0] + s.a[1]) / 2)}.`); fb.querySelector('.qc-foot').remove(); X.told(); done(ok && tries === 1 ? 1 : 0, 1); X.see(); if (s.film) film(S, s, s.film);
  }
  I.oninput = () => set(+I.value, true); fb.onclick = (e) => { const b = e.target.closest('[data-d]'); if (b) return fin ? 0 : set(v + b.dataset.d * s.step); if (e.target.closest('[data-check]')) check(); }; set(v);
  return { state: () => ({ v, fin, tries }), solve(wrong) { if (wrong) { set(s.min); check(); check(); } set((s.a[0] + s.a[1]) / 2); check(); } };
}
// ---------------------------------------------------------------- tap a place in the picture, or an instrument
function taps(X, mount, todo) {
  const { s, done, fb } = X; let fin = false, first = true; const q = (after = '') => { fb.innerHTML = ask(s.q, todo) + after; };
  const hit = (id) => {
    if (fin) return; const ok = id === s.a; mark(id, ok); if (!ok && first) { first = false; q(again(s.whys[id])); X.told(); X.see(); return; }
    fin = true; mark(s.a, true); X.card(true); q(verdict(ok, s.whys[s.a], ok ? '' : 'It is the green one.')); X.told(); done(ok && first ? 1 : 0, 1); X.see(); if (s.film) film(stage(), s, s.film);
  };
  const mark = mount(hit); q();
  return { state: () => ({ fin }), solve(wrong) { if (wrong) { const w = Object.keys(s.whys).find((k) => k !== s.a); hit(w); hit(w); } else hit(s.a); }, hit };
}
function place(X) {
  X.scene.classList.add('is-place');
  const S = stage().mount(X.scene), cls = {}, put = () => { for (const [id, text, at] of X.s.spots) S.V?.tag('sp-' + id, text, at, 'hot ' + (cls[id] || ''), () => fn(id)); S.V?.touch(); S.wake(); }; let fn = () => {}; S.show({ ...X.s.show, id: X.s.id, make: put });
  // without 3D the places are plain buttons under the picture
  S.load().then((V) => { if (!V && X.scene.isConnected) { const b = h(`<div class="go plain">${X.s.spots.map(([id, t]) => `<button type="button" data-p="${id}">${esc(t)}</button>`).join('')}</div>`); b.onclick = (e) => { const p = e.target.closest('[data-p]'); if (p) fn(p.dataset.p); }; X.scene.append(b); } });
  return taps(X, (hit) => { fn = hit; return (id, ok) => { cls[id] = ok ? 'right' : 'wrong'; if (S.cfg?.make === put) put(); }; }, 'Click the right place in the picture.');
}
function gauge(X) {
  const S = open3d(X), pan = S.$('.s3-pan'), box = h('<div class="hits"></div>'); S.$('.s3-pic').append(box); let fn = () => {}; const B = ORDER.map((k) => { const b = h(`<button type="button" class="hit" aria-label="${NAME[k]}" data-h="${k}"></button>`); b.onclick = () => fn(k); box.append(b); return b; });
  const lay = () => { const w = pan.clientWidth, hh = pan.clientHeight, W = Math.min(w, hh * 1.5), x0 = pan.offsetLeft + (w - W) / 2, y0 = pan.offsetTop + (hh - W / 1.5) / 2; B.forEach((b, i) => { const [x, y, c] = cell(i, x0, y0, W); Object.assign(b.style, { left: x + c * .04 + 'px', top: y + c * .04 + 'px', width: c * .92 + 'px', height: c * .92 + 'px' }); }); }; const ro = new ResizeObserver(lay); ro.observe(pan); lay();
  const r = taps(X, (hit) => { fn = hit; return (id, ok) => box.querySelector(`[data-h="${id}"]`)?.classList.add(ok ? 'right' : 'wrong'); }, 'Click the right instrument.'); return { ...r, leave() { box.remove(); ro.disconnect(); } };
}
// ---------------------------------------------------------------- the steps in the right order, then flown
function order(X) {
  const { s, done, fb } = X, S = open3d(X), N = s.items.length, ord = shuffle(N); let i = 0, miss = 0;
  fb.innerHTML = `${ask(s.q, Q.TODO.order)}${Q.answers(ord.map((k) => ({ t: s.items[k][0], k })), { at: 'data-o', label: null, cls: 'qc-order' })}<div class="ans"></div>`;
  const ans = fb.querySelector('.ans');
  function tap(k) {
    const b = fb.querySelector(`[data-o="${k}"]`); if (i >= N || !b || b.disabled) return;
    if (k !== i) { miss++; pop(b, 'shake'); ans.innerHTML = again(s.items[k][2] || s.hint); X.told(); X.see(); return; }
    i++; b.disabled = true; b.classList.add('right'); b.querySelector('b').textContent = i; ans.innerHTML = `<p class="set"><b>${i}. ${esc(s.items[k][0])}</b> ${esc(s.items[k][1])}</p>`; X.live(ans.textContent); if (i < N) return X.see(ans);
    X.card(true); fb.querySelector('.qc-order').replaceWith(h(`<ol class="line">${s.items.map(([a, t]) => `<li><span><b>${esc(a)}</b> ${esc(t)}</span></li>`).join('')}</ol>`));
    ans.innerHTML = verdict(miss === 0, s.why, miss ? 'Now it is in the right order.' : '', { word: miss ? `${miss} ${miss === 1 ? 'mistake' : 'mistakes'}.` : null, more: more([s.film && ['data-f', s.film.flight || s.show.flight ? 'See it flown again' : 'See it again']]) }); X.told(); done(miss ? 0 : 1, 1); X.see(); if (s.film) film(S, s, s.film);
  }
  fb.onclick = (e) => { const b = e.target.closest('[data-o]'); if (b) return tap(+b.dataset.o); if (e.target.closest('[data-f]')) { film(S, s, s.film); if (phone()) X.see(X.scene); } };
  return { state: () => ({ i, miss }), solve(wrong) { if (wrong) tap(N - 1); while (i < N) tap(i); } };
}
// ---------------------------------------------------------------- you fly it
function fly(X) {
  const { s, done, fb } = X, S = stage().mount(X.scene), T = TASKS[s.task]; let G = null, over = false, res = null;
  const tips = `${phone() ? 'Drag the round pad under the picture.' : 'Drag the round pad under the picture, or use the arrow keys.'} ${s.help || 'Pull the pad down: the nose comes up. The rudder is done for you.'}`;
  const intro = () => `${ask(s.q, 'Press Start flying. You have the controls.')}<ul class="aim">${s.goal.map((g) => `<li>${esc(g)}</li>`).join('')}</ul><p class="set">${esc(tips)}</p>${more([s.film && ['data-film', 'Show me first']])}<div class="ans"></div>${Q.foot(Q.button('Start flying', 'data-start data-primary'))}`;
  const ready = () => { S.show({ ...s.show, id: s.id, hud: [], flight: null, panel: s.show.panel }); if (S.failed) { fb.querySelector('.ans').innerHTML = '<p class="set">Your browser shows no 3D, so this exercise cannot be flown here. Go on with the next one.</p>'; fb.querySelector('[data-start]').disabled = true; done(0, 1, { quiet: true }); return; } G = flyIt(S, T, { over: end }); };
  function end(R, crash) {
    over = true; res = R; const all = R.every((r) => r.ok), word = all ? 'Well flown.' : crash ? 'That was a crash.' : 'Not quite.', say = all ? 'Everything stayed inside the FAA’s limits.' : 'Not everything stayed inside the limits. Try it again: it gets better quickly.';
    X.card(true); fb.innerHTML = ask(s.q) + verdict(all, all ? say : '', all ? '' : say, { word, more: `<ul class="res">${R.map((r) => `<li class="${r.ok ? 'ok' : 'no'}">${esc(r.t)}</li>`).join('')}</ul>${more([['data-again', 'Fly it again'], s.film && ['data-film', 'Show me how']])}` });
    X.told(); done(all ? 1 : 0, 1, { quiet: true }); X.see(); focus(fb.querySelector('[data-again]'));
  }
  fb.innerHTML = intro(); S.load().then(() => { if (X.scene.isConnected) ready(); });
  fb.onclick = (e) => { if (e.target.closest('[data-start]')) { if (!G) return; fb.querySelector('.qc-foot').remove(); fb.querySelector('.qc-more')?.remove(); fb.querySelector('.qc-do span').textContent = 'You have the controls.'; G.start(); if (phone()) X.see(X.scene); focus(S.$('.fl-stick')); return; } if (e.target.closest('[data-again]')) { over = false; X.card(false); fb.innerHTML = intro(); ready(); fb.querySelector('[data-start]')?.click(); return; } if (e.target.closest('[data-film]')) { G?.stop(); film(S, s, s.film).then(() => { if (!over && X.scene.isConnected && !G?.going) ready(); }); if (phone()) X.see(X.scene); } };
  return { leave() { G?.stop(); }, state: () => ({ going: !!G?.going, over, res }), get G() { return G; }, begin() { fb.querySelector('[data-start],[data-again]').click(); }, solve() { G.robot(); fb.querySelector('[data-start]').click(); S.manual(true); for (let i = 0; i < 6000 && !over; i++) S.live?.step(1 / 60); S.manual(false); return res; } };
}
export const KINDS = { ...OLD, pick, dial, place, gauge, order, fly, drill };
