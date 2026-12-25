// "You fly it": the student flies the same airplane as the films. The hands are helped a little, and the page says so: the airplane keeps
// the bank and the nose where the student puts them, and the feet keep the ball in the middle, unless the exercise is about the feet.
//   task = { ground, wind, view, v, start, rate, secs, pads: ['stick', 'power', 'rudder'], limit: { bank, up, down }, auto(o, u, k, inp, st), init(st),
//            goals: [{ k, label, get(o, st), min, max, lo, hi, fmt, from(st) }], end(o, st, k) -> true, judge(st, o) -> [{ ok, t }], pilot(o, inp, st, k) }
// A goal is one line on the screen: the value now, the green zone of the FAA's standard, and how far off the student was at the worst moment.
import { begin, clamp, wrap, follow, D2R, KT, FT, FIELD_FT } from '../fly/pilot.js';
import { esc, RM } from '../becoming/ui.js';

const keys = new Set(), KEYS = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', a: 'rl', A: 'rl', d: 'rr', D: 'rr', w: 'pu', W: 'pu', s: 'pd', S: 'pd', PageUp: 'pu', PageDown: 'pd' };
let on = null; addEventListener('keydown', (e) => { if (!on || e.ctrlKey || e.metaKey || e.altKey) return; if (KEYS[e.key]) { keys.add(KEYS[e.key]); e.preventDefault(); } }); addEventListener('keyup', (e) => keys.delete(KEYS[e.key])); addEventListener('blur', () => keys.clear());

export function flyIt(S, task, { say, over }) {
  const inp = { x: 0, y: 0, thr: task.thr ?? .5, rud: 0, brake: false }, box = S.$('.s3-fly'), low = S.$('.s3-pads'), st = { t: 0, bank: 0, pitch: 0, worst: {}, P: [], count: false }, pads = task.pads || ['stick'];
  let b, o, u, k, going = false, finished = false, robot = false, way = 0, pt = {}, moved = 0;
  function reset() {
    b = begin({ start: task.start, wind: task.wind, surface: task.surface }); o = b.o(); u = { alt: undefined, bank: 0, flaps: task.start.flaps || 0, thr: task.start.ground ? 0 : undefined }; Object.assign(st, { t: 0, bank: o.bank, pitch: o.pitch, worst: {}, P: [], count: false, done: 0, turn: 0, h: o.hdg, notes: {}, marks: {}, thr: b.hands.c.throttle }); st.want0 = o.pitch; inp.thr = task.thr ?? b.hands.c.throttle; inp.x = inp.y = inp.rud = 0; inp.brake = !!task.brake; task.init?.(st, o); k = { f: b.f, mem: {}, follow: (l, ...a) => follow(b.o(), l, ...a), mark: (m) => { if (!(m in st.marks)) st.marks[m] = st.t; }, since: (m) => (m in st.marks ? st.t - st.marks[m] : -1) };
    // (a flight that starts in the middle of something: the page's own pilot brings it there first)
    if (task.before) { for (let i = 0; i < 60 * 40; i++) { if (task.before(b.o(), u, k, i / 60)) break; b.advance(4, u); } o = b.o(); st.bank = o.bank; st.pitch = o.pitch; st.h = o.hdg; for (const x in u) if (x !== 'flaps') delete u[x]; b.hands.set(o); inp.thr = b.hands.c.throttle; }
    snap();
  }
  const sample = { x: 0, y: 0, up: 0, hdg: 0, pitch: 0, bank: 0 };
  function snap() { const c = b.hands.c; Object.assign(sample, { x: o.x, y: o.y, up: o.up, hdg: o.hdg, pitch: o.pitch, bank: o.bank, ias: o.ias, alt: o.altFt, vs: o.vs, gs: o.gs, nz: o.nz, alpha: o.alpha, beta: o.beta, slip: o.slip, turn: o.turnRate, rpm: o.rpm, thr: c.throttle, elev: c.elev, ail: c.ail, rud: c.rud, flaps: o.flaps, gnd: o.onGround ? 1 : 0, trk: o.trk }); }

  // ---- one sixtieth of a second
  function tick(dt) {
    if (robot) { inp.x = inp.y = 0; task.pilot(o, inp, st, k); inp.x = clamp(inp.x, -1, 1); inp.y = clamp(inp.y, -1, 1); }
    else { const kx = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0), ky = (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0), to = (v, w) => v + clamp(w - v, -dt * 4, dt * 4); inp.x = pt.stick ? pt.stick[0] : to(inp.x, kx); inp.y = pt.stick ? pt.stick[1] : to(inp.y, ky); if (keys.has('pu')) setP(inp.thr + dt * .5); if (keys.has('pd')) setP(inp.thr - dt * .5); if (!pt.rud) { const kr = (keys.has('rr') ? 1 : 0) - (keys.has('rl') ? 1 : 0); if (kr) setR(inp.rud + kr * dt * 1.1); } }
    const L = { bank: 60, up: 20, down: -16, roll: 24, nose: 7, ...(task.limit || {}) }; st.bank = clamp(st.bank + inp.x * L.roll * dt, -L.bank, L.bank); st.pitch = clamp(st.pitch + inp.y * L.nose * dt, L.down, L.up);
    u.bank = st.bank; u.pitch = st.pitch; u.rollRate = 60; u.pitchRate = 30; if (pads.includes('power')) { u.thr = inp.thr; u.thrRate = 2.5; } if (pads.includes('rudder')) { u.rud = inp.rud; u.rudRate = 3; } if (task.hands) { u.elev = clamp((st.e = clamp((st.e ?? 0) + inp.y * dt * 1.5, -1, 1)), -1, 1); } task.auto?.(o, u, k, inp, st); st.thrNow = inp.thr; o = b.advance(4, u); st.t += dt; st.turn += wrap(o.hdg - st.h); st.h = o.hdg;
    if (Math.floor(st.t * 5) !== way) { way = Math.floor(st.t * 5); st.P.push([o.x, o.y, Math.max(0, o.up)]); }
    if (!st.count && (!task.from || task.from(o, st, k))) st.count = true;
    if (st.count) for (const g of task.goals) if (!g.from || g.from(o, st)) { const v = g.get(o, st), w = (st.worst[g.k] ||= { lo: v, hi: v, out: 0, n: 0 }); w.lo = Math.min(w.lo, v); w.hi = Math.max(w.hi, v); w.n++; if (v < g.lo || v > g.hi) w.out++; w.last = v; }
    if (b.f.s.crashed || task.end(o, st, k) || st.t > (task.secs || 90)) finish();
  }
  function step(dt) { if (!going || finished) { snap(); return; } const n = Math.min(24, Math.round(dt * 60 * (task.rate || 1) + moved)); moved = Math.min(1, Math.max(-1, dt * 60 * (task.rate || 1) + moved - n)); for (let i = 0; i < n && !finished; i++) tick(1 / 60); snap(); draw(); const V = S.V; if (V && st.P.length > 1 && task.way !== false) V.ribbon('way', [...st.P, [o.x, o.y, Math.max(0, o.up)]], task.way || { w: 1.1 }); if (task.each) task.each(o, st, V); }
  function finish() { if (finished) return; finished = true; going = false; on = null; keys.clear(); const crash = b.f.s.crashed?.text, R = crash ? [{ ok: false, t: crash }] : task.judge(st, o, k); low.hidden = true; draw(); over(R, crash); }

  // ---- what stands on the picture: the goals at the top, the controls at the bottom
  const bar = (g) => `<div class="fl-g" data-g="${g.k}"><b>${esc(g.label)}</b><div class="fl-bar"><i class="fl-z" style="left:${(g.lo - g.min) / (g.max - g.min) * 100}%;right:${100 - (g.hi - g.min) / (g.max - g.min) * 100}%"></i><i class="fl-n"></i></div><span></span></div>`;
  function paint() {
    box.hidden = false; box.innerHTML = `<div class="fl-top">${task.goals.map(bar).join('')}</div><p class="fl-say" aria-live="polite"></p>`; low.hidden = false; low.innerHTML = `${pads.includes('power') ? '<label class="fl-pow"><span>Power</span><input type="range" min="0" max="100" step="1" aria-label="Power"></label>' : ''}${pads.includes('rudder') ? '<label class="fl-rud"><span>Rudder</span><input type="range" min="-100" max="100" step="1" aria-label="Rudder"></label>' : ''}${task.press ? `<button type="button" class="fl-btn">${esc(task.press.label)}</button>` : ''}${pads.includes('stick') ? `<div class="fl-stick" role="application" aria-label="Control wheel. Use the arrow keys."><i></i><em class="u">${esc(task.lab?.[0] ?? 'nose down')}</em><em class="d">${esc(task.lab?.[1] ?? 'pull: nose up')}</em></div>` : ''}`;
    const s = low.querySelector('.fl-stick'), knob = s?.firstElementChild; if (s) { const mv = (e) => { const r = s.getBoundingClientRect(), R = r.width / 2, x = (e.clientX - r.left - R) / (R * .78), y = (e.clientY - r.top - R) / (R * .78), l = Math.max(1, Math.hypot(x, y)); const sq = (v) => Math.sign(v) * Math.abs(v) ** 1.35; pt.stick = [task.flat ? sq(x / l) : sq(x / l), task.noPitch ? 0 : sq(y / l)]; knob.style.transform = `translate(${x / l * R * .62}px, ${task.noPitch ? 0 : y / l * R * .62}px)`; }; s.onpointerdown = (e) => { s.setPointerCapture(e.pointerId); mv(e); e.preventDefault(); }; s.onpointermove = (e) => { if (pt.stick) mv(e); }; s.onpointerup = s.onpointercancel = () => { delete pt.stick; inp.x = inp.y = 0; knob.style.transform = ''; }; }
    const p = low.querySelector('.fl-pow input'); if (p) { p.value = inp.thr * 100; p.oninput = () => { inp.thr = p.value / 100; }; } const r = low.querySelector('.fl-rud input'); if (r) { r.value = 0; r.oninput = () => { inp.rud = r.value / 100; }; r.onpointerdown = () => { pt.rud = true; }; r.onpointerup = () => { delete pt.rud; }; }
    const q = low.querySelector('.fl-btn'); if (q) q.onclick = () => { task.press.do(st, inp, k); q.hidden = !!task.press.once; }; draw();
  }
  const setP = (v) => { inp.thr = clamp(v, 0, 1); const p = low.querySelector('.fl-pow input'); if (p) p.value = inp.thr * 100; }, setR = (v) => { inp.rud = clamp(v, -1, 1); const p = low.querySelector('.fl-rud input'); if (p) p.value = inp.rud * 100; };
  function draw() { for (const g of task.goals) { const e = box.querySelector(`[data-g="${g.k}"]`); if (!e) continue; const v = g.get(o, st), ok = v >= g.lo && v <= g.hi; e.classList.toggle('out', !ok && (!g.from || !!g.from(o, st))); e.querySelector('.fl-n').style.left = `${clamp((v - g.min) / (g.max - g.min), 0, 1) * 100}%`; const s = g.fmt ? g.fmt(v, o) : Math.round(v); const sp = e.lastElementChild; if (sp.textContent !== String(s)) sp.textContent = s; } const h = task.hint?.(o, st, k) || '', p = box.querySelector('.fl-say'); if (p && p.textContent !== h) p.textContent = h; }

  reset(); S.setLive({ step, sample, pads: true, get st() { return st; }, get o() { return o; } }); paint(); snap(); if (S.V && S.cfg) { S.V.put(sample); S.V.touch(); }
  return { start() { going = true; finished = false; on = true; S.wake(); if (RM()) { /* the flight itself is the exercise: it runs, too */ } }, reset() { finished = false; going = false; reset(); paint(); S.setLive({ step, sample, pads: true }); }, get going() { return going; }, get finished() { return finished; }, st, get o() { return o; }, inp, robot(v = true) { robot = v; }, stop() { going = false; on = null; keys.clear(); S.setLive(null); box.hidden = low.hidden = true; }, say };
}
export { clamp, wrap, follow, D2R, KT, FT, FIELD_FT };
