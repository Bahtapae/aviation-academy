// Section 12, Flying exercises, without a page: the words and the marks of all exercises, the films against the FAA's limits (ACS), the nineteen
// flights of the student flown by their own robot pilot, and the test questions. node tests/maneuvers.mjs   (about 20 seconds)
import { PARTS } from '../walkaround/src/maneuvers/lessons.js';
import { SRC } from '../walkaround/src/maneuvers/sources.js';
import { BANK } from '../walkaround/src/maneuvers/bank.js';
import { TASKS } from '../walkaround/src/maneuvers/tasks.js';
import { flight, POINT } from '../walkaround/src/fly/flights.js';
import { begin, clamp, wrap, follow } from '../walkaround/src/fly/pilot.js';
let ok = 0, bad = 0; const t = (c, m) => { if (c) ok++; else { bad++; console.log('FAIL', m); } }, FT = 3.28084;

// ---- the exercises: every mark that a film names must exist in its flight
const place = (F, x) => { if (typeof x !== 'string') return x; const m = /^(\w+?)([+-][\d.]+)?$/.exec(x); return m[1] in F.marks ? F.marks[m[1]] + (+m[2] || 0) : null; };
const film = (id, f) => { if (!f?.flight) return; const F = flight(f.flight, f.opt); for (const [k, v] of [['from', f.from], ['to', f.to], ['at', f.at], ...(f.caps || []).map((c, i) => ['caption ' + i, c[0]])]) if (v != null) { const s = place(F, v); t(s != null && s >= 0 && s <= F.dur + .5, `${id}: ${f.flight} ${k} ${v} = ${s}, the flight has ${F.dur.toFixed(1)} s and ${Object.keys(F.marks)}`); } };
const ids = new Set(), steps = PARTS.flatMap((P) => P.steps.map((s) => [P, s]));
t(PARTS.length === 17 && steps.length === 168, `17 parts and 168 exercises, got ${PARTS.length} and ${steps.length}`);
for (const [P, s] of steps) {
  t(!ids.has(s.id), 'twice: ' + s.id); ids.add(s.id); t(s.idea && s.title && s.v?.[0] === P.id && s.v[1] >= 1 && s.v[1] <= 6, s.id + ' words and video'); t(s.src.length && s.src.every((k) => SRC[k]), s.id + ' sources');
  if (s.show) { film(s.id, s.show); for (const c of s.c || []) if (c[2]) film(s.id, { ...s.show, at: undefined, caps: undefined, ...c[2] }); if (s.film) film(s.id, { ...s.show, at: undefined, ...s.film }); }
  if (s.kind === 'pick') t(s.c.length === 3 && s.c[s.a]?.[1].startsWith('Right') && s.c.every((c) => c[1].length > 10), s.id + ' answers');
  if (s.kind === 'fill') for (const r of s.rows) t(r.o.includes(r.a), s.id + ' ' + r.l); if (s.kind === 'sort') for (const i of s.items) t(s.bins.some((b) => b[0] === i.b) && i.why, s.id + ' ' + i.t); if (s.kind === 'place') for (const x of s.spots) t(s.whys[x[0]], s.id + ' ' + x[0]); if (s.kind === 'fly') t(TASKS[s.task], s.id + ' task');
}

// ---- the films: what the text says is really flown
const at = (F, s) => ({ ...F.at(s) }), over = (name, a, b, get, opt) => { const F = flight(name, opt), A = place(F, a), B = place(F, b); let lo = 1e9, hi = -1e9; for (let s = A; s <= B; s += .1) { const v = get(F.at(s)); lo = Math.min(lo, v); hi = Math.max(hi, v); } return [lo, hi]; };
const within = (m, [lo, hi], a, b) => t(lo >= a && hi <= b, `${m}: ${lo.toFixed(1)} to ${hi.toFixed(1)}, allowed ${a} to ${b}`);
{ const F = flight('steepR'), q = at(F, F.marks.in), end = at(F, place(F, 'level+2')); within('steep turn, altitude', over('steepR', 'in', 'level', (o) => (o.up - q.up) * FT), -100, 100); within('steep turn, speed', over('steepR', 'in', 'level', (o) => o.ias - q.ias), -10, 10); within('steep turn, bank', over('steepR', 'steady', 'out', (o) => Math.abs(o.bank)), 40, 50); t(Math.abs(wrap(end.hdg - q.hdg)) <= 10, 'steep turn, heading at the end ' + end.hdg.toFixed(0)); }
{ const F = flight('steepSpiral'); t((at(F, F.dur).up - at(F, F.marks.in).up) * FT < -400, 'the spiral goes down'); const G = flight('noseLow'), H = flight('noseLow', { wrong: true }); t(Math.max(...[...Array(200)].map((_, i) => Math.abs(H.at(H.dur * i / 200).bank))) > Math.abs(G.at(G.marks.see).bank) + 10, 'pulling only makes the bank bigger'); }
{ const F = flight('powerOn'); t(at(F, F.marks.stall).alpha > 15 && at(F, F.dur).alpha < 12, 'power-on stall: ' + F.at(F.marks.stall).alpha.toFixed(1)); }
within('turn around a point, distance in feet', over('point', 20, 'end' in flight('point').marks ? 'end' : flight('point').dur - 6, (o) => (Math.hypot(o.x - POINT.at[0], o.y - POINT.at[1]) - POINT.r) * FT), -260, 260);
{ const F = flight('shortOff'), q = at(F, F.marks.fifty), v = at(F, F.marks.off); t(Math.abs(v.ias - 51) <= 4, 'short takeoff: off at ' + v.ias.toFixed(0)); t(Math.abs(q.ias - 56) <= 4, 'short takeoff: 50 feet at ' + q.ias.toFixed(0)); }
{ const F = flight('ifr180'); within('back out of the cloud, bank', over('ifr180', 0, F.dur, (o) => Math.abs(o.bank), { bank: 10 }), 0, 12.5); }

// ---- the nineteen flights of the student, flown by a robot with the same controls
for (const [name, task] of Object.entries(TASKS)) {
  const b = begin({ start: task.start, wind: task.wind, surface: task.surface }), pads = task.pads || ['stick'], inp = { x: 0, y: 0, thr: task.thr ?? b.hands.c.throttle, rud: 0, brake: !!task.brake }; let o = b.o();
  const st = { t: 0, bank: o.bank, pitch: o.pitch, worst: {}, turn: 0, h: o.hdg, marks: {} }, u = { bank: 0, flaps: task.start.flaps || 0, thr: task.start.ground ? 0 : undefined }; task.init?.(st, o);
  const k = { f: b.f, mem: {}, follow: (l, ...a) => follow(b.o(), l, ...a), mark: (m) => { if (!(m in st.marks)) st.marks[m] = st.t; }, since: (m) => (m in st.marks ? st.t - st.marks[m] : -1) };
  if (task.before) { for (let i = 0; i < 2400; i++) { if (task.before(b.o(), u, k, i / 60)) break; b.advance(4, u); } o = b.o(); st.bank = o.bank; st.pitch = o.pitch; st.h = o.hdg; for (const x in u) if (x !== 'flaps') delete u[x]; b.hands.set(o); inp.thr = b.hands.c.throttle; }
  for (let done = false; !done;) {
    inp.x = inp.y = 0; task.pilot(o, inp, st, k); inp.x = clamp(inp.x, -1, 1); inp.y = clamp(inp.y, -1, 1); const L = { bank: 60, up: 20, down: -16, roll: 24, nose: 7, ...task.limit };
    st.bank = clamp(st.bank + inp.x * L.roll / 60, -L.bank, L.bank); st.pitch = clamp(st.pitch + inp.y * L.nose / 60, L.down, L.up); Object.assign(u, { bank: st.bank, pitch: st.pitch, rollRate: 60, pitchRate: 30 });
    if (pads.includes('power')) { u.thr = inp.thr; u.thrRate = 2.5; } if (pads.includes('rudder')) { u.rud = inp.rud; u.rudRate = 3; } task.auto?.(o, u, k, inp, st); st.thrNow = inp.thr; o = b.advance(4, u); st.t += 1 / 60; st.turn += wrap(o.hdg - st.h); st.h = o.hdg;
    for (const g of task.goals) if (!g.from || g.from(o, st)) { const v = g.get(o, st), w = (st.worst[g.k] ||= { lo: v, hi: v }); w.lo = Math.min(w.lo, v); w.hi = Math.max(w.hi, v); }
    done = b.f.s.crashed || task.end(o, st, k) || st.t > (task.secs || 90);
  }
  t(!b.f.s.crashed, `${name}: ${b.f.s.crashed?.text}`); for (const r of task.judge(st, o, k)) t(r.ok, `${name}: ${r.t}`);
}

// ---- the test
t(BANK.length === 85 && PARTS.every((P) => BANK.filter((q) => q.p === P.id).length === 5), 'five questions for each part');
for (const q of BANK) t(PARTS.find((P) => P.id === q.p).steps.some((s) => s.id === q.s) && q.v[0] === q.p && q.c.length === 3 && q.why.length === 3 && new Set(q.c).size === 3 && q.src.every((k) => SRC[k]), q.id);
t(BANK.filter((q) => q.c[q.a].length > Math.max(...q.c.filter((_, i) => i !== q.a).map((c) => c.length))).length <= 34, 'the right answer is not simply the longest one');
console.log(`${ok}/${ok + bad} passed`); process.exitCode = bad ? 1 : 0;
