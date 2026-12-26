// The flights of the flying exercises (Section 12), flown by pilot.js. One name = one flight; `flight(name)` flies it the first time it is
// asked for and keeps it. The lessons, the videos and check-fly.mjs use the same ones. Sources: Airplane Flying Handbook (FAA-H-8083-3C)
// chapters 5 to 10 and 18, Instrument Flying Handbook (FAA-H-8083-15B) chapters 6 and 7, Private Pilot ACS (FAA-S-ACS-6C).
//
// Places: the practice area has its crossroads at [0, 0]; the airport has the runway's beginning at [0, 0] and the runway along +y.
import { fly, follow, clamp, wrap, FT, KT, FIELD_FT, D2R } from './pilot.js';
import { first, DRAWN } from './flights1.js';
export { PATTERN, TAXI, PLEGS, patternLine } from './flights1.js';

// 4,500 feet on the altimeter for the high exercises, 2,300 feet for the low ones (the land is 1,450 feet above the sea)
export const HI = 3050, LOW = 850;
const MSL = (ft) => FIELD_FT + ft;
// how many degrees the airplane has turned since the first call
const turned = (o, k, key = 'h') => { const m = k.mem; m[key + 't'] = (m[key + 't'] || 0) + (m[key] != null ? wrap(o.hdg - m[key]) : 0); m[key] = o.hdg; return m[key + 't']; };

// ---------------------------------------------------------------- 1 steep turns
function steep({ bank = 45, dir = 1, both = false, secs, kt = 95 }) {
  return { start: { ft: HI, hdg: 0, kias: kt }, secs: secs || (both ? 100 : 56), run(o, u, k) {
    u.alt = MSL(HI); u.spd = kt; u.rollRate = 12; const m = k.mem, lead = bank / 2; m.leg ??= 0; m.t0 ??= 3;
    if (k.t < m.t0) { u.bank = 0; return; }
    if (m.leg % 2 === 0) { const d = Math.abs(turned(o, k, 'a' + m.leg)); u.bank = dir * (m.leg ? -1 : 1) * bank; k.mark(m.leg ? 'in2' : 'in'); if (Math.abs(o.bank) > bank - 1.5) k.mark(m.leg ? 'steady2' : 'steady'); if (d >= 360 - lead) { m.leg++; k.mark(m.leg > 1 ? 'out2' : 'out'); m.hold = k.t; } }
    else { u.bank = clamp(wrap(0 - o.hdg) * .9, -12, 12); if (Math.abs(o.bank) < 2) k.mark(m.leg > 1 ? 'level2' : 'level'); if (both && m.leg === 1 && k.t - m.hold > 9) m.leg = 2; }
  } };
}
// the point (the crossroads) and the field, in metres
export const POINT = { at: [0, 0], r: 450 }, RECT = { c: [805, 512], w: 1585, d: 1000, off: 800, rad: 440 };
// the rectangular course: a track with round corners outside the field, flown to the left. The wind blows from the west (270): the south
// side is flown east (downwind), the east side north (base), the north side west (upwind), the west side south (crosswind)
export function rectTrack(R = RECT) { const hw = R.w / 2 + R.off, hd = R.d / 2 + R.off, r = R.rad, [cx, cy] = R.c; return { hw, hd, r, legs: [
  { id: 'down', hdg: 90, p: [cx, cy - hd], end: (o) => o.x > cx + hw - r, c: [cx + hw - r, cy - hd + r] }, { id: 'base', hdg: 0, p: [cx + hw, cy], end: (o) => o.y > cy + hd - r, c: [cx + hw - r, cy + hd - r] },
  { id: 'up', hdg: 270, p: [cx, cy + hd], end: (o) => o.x < cx - hw + r, c: [cx - hw + r, cy + hd - r] }, { id: 'cross', hdg: 180, p: [cx - hw, cy], end: (o) => o.y < cy - hd + r, c: [cx - hw + r, cy - hd + r] }] }; }
function rect(wind, crab) {
  const T = rectTrack(), L = T.legs; return { start: { ft: LOW, x: RECT.c[0] - T.hw + T.r, y: RECT.c[1] - T.hd, hdg: 90, kias: 95, settle: 24 }, wind: [270, wind], secs: 290, run(o, u, k) {
    u.alt = MSL(LOW); u.spd = 95; const m = k.mem; m.i ??= 0; const l = L[m.i % 4], next = L[(m.i + 1) % 4]; if (!m.turn) { k.mark(l.id + (m.i > 3 ? '2' : '')); u.rollRate = 12; u.bank = crab ? k.follow(l) : clamp(wrap(l.hdg - o.hdg) * 1.4, -25, 25); const lead = o.gs * KT * 1.2; if (l.end({ x: o.x + Math.sin(o.trk * D2R) * lead, y: o.y + Math.cos(o.trk * D2R) * lead })) { m.turn = true; k.mark('t' + l.id); } if (m.i > 3 && k.t - (m.t4 ??= k.t) > 12) k.stop(); return; }
    u.rollRate = 16; if (crab) { u.bank = clamp(k.follow({ c: l.c, r: T.r, left: true }), -43, 43); if (Math.abs(wrap(o.trk - next.hdg)) < 6) { m.turn = false; m.i++; } } else { u.bank = -30; if (Math.abs(wrap(o.hdg - next.hdg)) < 14) { m.turn = false; m.i++; } } } };
}
// ---- the last part of a flight: down the final approach (runway along +y) to a stop
const FINAL = { p: [0, 0], hdg: 0 };
function glide(o, u, k, { aim, ang, kt }) { const m = k.mem, d = aim - o.y, tan = Math.tan(ang * D2R), e = d * tan - o.up, want = -o.gs * KT * tan / FT * 60 + clamp(e * 45, -320, 320); u.alt = u.fpm = u.spd = undefined; u.hold = kt; u.about = 0; m.th = clamp((m.th ?? .32) + (want - o.vs) * .0000040, .0, .9); u.thr = clamp(m.th + (want - o.vs) * .00035, 0, 1); u.thrRate = .5; m.e = e; }
// rounding out: the airplane flies level just above the runway until its speed is gone (vtd), then it settles on the main wheels
function flare(o, u, k, { soft, vtd = 54, thr = 0, slow = .22 }) {
  const m = k.mem; k.mark('flare'); u.hold = u.alt = u.fpm = undefined; m.p ??= o.pitch; m.set = m.set || o.ias < vtd; const want = m.set ? -(soft ? 55 : 80) : -clamp((o.up - .45) * 78, -20, 900);
  m.p = clamp(m.p + clamp((want - o.vs) * .011, -3.5, 7) / 60, -2, soft ? 11 : 10.5); u.pitch = clamp(m.p + (want - o.vs) * .006, -3, 12.5); u.pitchRate = 9; u.thr = thr; u.thrRate = slow;
}
// on the ground: the nose wheel comes down gently (soft field: it is held up as long as it stays), then the brakes
function roll(o, u, k, { brake = .35, back = .3, soft }) {
  const m = k.mem; k.mark('touch'); u.hold = u.fpm = undefined; u.steer = 0; u.rud = null; u.thr = soft && k.since('nose') < 0 ? .10 : 0; if (o.nose) k.mark('nose');
  if (k.since('nose') < 0) { m.gp = Math.max(-1, (m.gp ?? Math.min(o.pitch, 9)) - (soft ? (o.ias > 32 ? 0 : 1.2) : 2.6) / 60); u.elev = undefined; u.pitch = soft ? Math.min(7.5, m.gp) : m.gp; u.pitchRate = 8; u.brake = 0; } else { m.el = Math.min(back, (m.el ?? 0) + .6 / 60); u.elev = o.ias > 48 ? 0 : m.el; u.brake = !soft && k.since('nose') > .5 ? brake : 0; }
  if (o.gs < 2) { k.mark('stop'); if (k.since('stop') > 1.5) k.stop(); }
}
// the wing-low way against a crosswind: the feet keep the nose straight down the runway, the wing on the wind's side goes down to stop the drift
function wingLow(o, u, k, dir) {
  k.mark('low'); const m = k.mem; m.u0 = Math.min(1, (m.u0 || 0) + 1 / 60 / 3); const e = o.x + Math.sin(wrap(o.trk) * D2R) * o.gs * KT * 2.4; m.ie = clamp((m.ie || 0) + e * .010 / 60, -5, 5); u.bank = clamp(-e * .55 - m.ie + dir * 3.2 * m.u0, -13, 13);
  const h = wrap(0 - o.hdg); m.r = clamp((m.r || 0) + h * .05 / 60 * m.u0, -1, 1); u.rud = clamp(h * .07 * m.u0 + m.r - k.f.s.w[2] / D2R * .035 + (k.mem.ry ??= k.f.s.out.dr / 17.7), -1, 1); u.rudRate = 1.6;
}
function land(o, u, k, c) {
  u.flaps = c.flaps; if (o.onGround && k.t > 5) { u.bank = c.low ? c.dir * clamp((60 - o.ias) * .0 + 1, 0, 4) : 0; if (c.low) { u.bank = undefined; u.ail = clamp(c.dir * (.25 + (62 - o.ias) * .02), -1, 1); } roll(o, u, k, { brake: c.short ? .95 : .35, back: c.short ? .9 : c.soft ? .9 : .3, soft: c.soft }); return; }
  if (k.since('flare') < 0) { glide(o, u, k, c); if (c.drift) { u.bank = clamp(wrap(0 - o.hdg) * 1.5, -8, 8); if (o.up < 12) k.stop(); return; } } const hi = c.short ? 4.2 : c.soft ? 5.2 : 5;
  if (c.low && o.up < c.low) wingLow(o, u, k, c.dir); else u.bank = clamp(k.follow(FINAL, 1, .9, 15), -15, 15);
  if (o.up < hi) flare(o, u, k, { soft: c.soft, vtd: c.short ? 58 : c.soft ? 44 : c.flaps > 15 ? 48 : 54, thr: c.soft ? .16 : 0, slow: c.short ? .6 : .16 }); if (o.up < 15.24 + 1) k.mark('fifty');
}
// too high on final: a forward slip, a dive, or nothing at all
const side0 = (k) => (k.f.s.wind.kt < 2 ? 0 : k.f.s.wind.dir === 270 ? -1 : k.f.s.wind.dir === 90 ? 1 : 0);
export function final(o, u, k, { how, from, side }) {
  const m = k.mem; u.flaps = 0; u.alt = u.fpm = u.spd = undefined; if (o.onGround && k.t > 8) { u.rud = null; u.ail = undefined; u.bank = 0; roll(o, u, k, { brake: .35, back: .3 }); return; } u.thr = 0; u.thrRate = .4; const d = 160 - o.y;
  if (how === 'slip' && k.t > from && k.since('straight') < 0) {
    k.mark('slip'); u.hold = 70; u.about = 1; const on = Math.min(1, k.since('slip') / 2.6); u.rud = -side * .60 * on; u.rudRate = .6; const e = o.x + Math.sin(wrap(o.trk) * D2R) * o.gs * KT * 3.2; m.ie = clamp((m.ie || 0) + e * .007 / 60, -9, 9); u.bank = clamp(side * 9 * on - e * .16 - m.ie, -20, 20); u.rollRate = 10;
    if (k.since('slip') > 4 && o.up < d * Math.tan(6.6 * D2R) + 4) k.mark('straight'); return; }
  u.rud = 'auto'; u.rollRate = 14; if (o.up < 26 && side0(k)) wingLow(o, u, k, side0(k)); else u.bank = clamp(k.follow(FINAL, 1, .9, 15), -15, 15); if (o.up < (o.vs < -750 ? 7.5 : 5) || k.since('flare') >= 0) { flare(o, u, k, { vtd: 54 }); return; }
  if (how === 'dive' && k.t > 2.5) { k.mark('dive'); u.hold = undefined; const a = Math.atan2(o.up - 2, Math.max(60, d)) / D2R; u.pitch = clamp(-a - 1.2 + (o.up < 25 ? 1 : 0), -16, 0); u.pitchRate = 6; return; } u.hold = 70; u.about = 0; if (k.since('straight') > 0 && o.up > 20) u.thr = o.up < d * Math.tan(5.4 * D2R) ? .3 : 0;
}
function off(o, u, k, c) {
  const m = k.mem; u.alt = u.fpm = u.spd = undefined; u.flaps = c.flaps || 0; u.steer = 0; u.bank = o.onGround ? 0 : clamp(k.follow(FINAL, .1, .9, 8), -8, 8); if (c.flaps && o.up > 40 && o.ias > 65) u.flaps = 0; if (o.up * 3.28 > 50) k.mark('fifty');
  if (c.hold && k.t < 1 + c.hold) { u.brake = 1; u.thr = k.t > 1 ? 1 : 0; u.thrRate = .8; u.elev = .1; if (k.t > 1) k.mark('power'); return; } u.brake = 0; if (k.t < .8 && !c.soft) { u.thr = 0; return; } k.mark('go'); u.thr = 1; u.thrRate = c.soft ? .7 : .45;
  if (c.soft) { if (k.since('off') < 0) { m.e ??= 1; if (o.pitch > 5) { k.mark('light'); m.e = Math.max(.05, m.e - 1.3 / 60); } else if (o.pitch < 3.5 && o.gs > 14) m.e = Math.min(1, m.e + .5 / 60); u.elev = m.e; if (!o.onGround && o.up > .25) k.mark('off'); return; } u.elev = undefined;
    if (c.steep) { u.pitch = 13; u.pitchRate = 7; return; } if (k.since('climb') < 0) { m.p ??= o.pitch; const want = clamp((1.4 - o.up) * 90, -120, 90); m.p = clamp(m.p + clamp((want - o.vs) * .012, -5, 4) / 60, -3, 9); u.pitch = clamp(m.p + (want - o.vs) * .010, -4, 10); u.pitchRate = 9; if (o.ias > c.kt) k.mark('climb'); return; } u.pitch = undefined; u.hold = Math.min(c.then, c.kt + k.since('climb') * 1.2); u.about = 7; u.pitchRate = 4; return; }
  if (k.since('rotate') < 0) { u.elev = .02; if (o.ias > c.rotate) { k.mark('rotate'); m.p = o.pitch; } return; } if (!o.onGround) k.mark('off'); u.elev = undefined; const v = c.clear && o.up * 3.28 < c.clear + 12 ? c.kt : (c.then || c.kt); if (v === c.then && c.clear) k.mark('vy');
  if (c.flat) { u.hold = undefined; m.p = clamp((m.p ?? 2) + clamp((clamp((3 - o.up) * 80, -200, 200) + (o.ias > c.kt - 4 ? 700 : 0) - o.vs) * .004, -3, 4) / 60, 0, 9); u.pitch = m.p; u.pitchRate = 6; return; }
  if (k.since('off') < 1.2) { m.p = Math.min(c.clear ? 11 : 9, m.p + 5.5 / 60); u.pitch = m.p; return; }
  // a normal takeoff: the climb begins shallow, about 200 feet a minute, until the speed is there; the airplane does not sink back to the runway
  if (!c.clear && !m.fast) { if (o.ias > v - 3) m.fast = 1; else { m.p = clamp(m.p + clamp((200 - o.vs) * .012, -5, 5) / 60, 2, 9); u.pitch = clamp(m.p + (200 - o.vs) * .006, 1, 10); u.pitchRate = 5; return; } }
  u.pitch = undefined; u.hold = v; u.about = c.clear ? 9 : 7; u.pitchRate = 4;
}
// ---- on the instruments
function climb(o, u, k, up, kt, thr) { const to = MSL(HI + up); u.bank = clamp(wrap(90 - o.hdg), -10, 10); if (k.t < 4) { u.alt = MSL(HI); u.spd = 95; return; } k.mark('up'); if (k.since('level') < 0) { u.alt = u.spd = undefined; u.thr = thr; u.hold = kt; u.about = 6; u.pitchRate = 2.2; if (to - o.alt < o.vs * .10) k.mark('level'); return; } u.hold = undefined; u.thr = o.ias < 93 && k.since('cruise') < 0 ? 1 : undefined; if (u.thr == null) k.mark('cruise'); u.spd = 95; u.alt = to; }
function stdTurn(o, u, k, to, dir, rate, bank) { u.alt = MSL(HI); u.spd = 95; const m = k.mem; if (k.t < 4) { u.bank = 0; return; } k.mark('in'); u.rollRate = 6; const left = ((to - o.hdg) * dir + 720) % 360, b = bank || Math.atan(rate * D2R * o.tas * KT / 9.80665) / D2R; if (k.since('out') < 0) { u.bank = dir * b; if (Math.abs(o.bank) > b - 1) k.mark('steady'); if (k.t > 8 && left < b / 2 + 1) k.mark('out'); return; } u.bank = clamp(wrap(to - o.hdg) * .8, -8, 8); if (Math.abs(o.bank) < 1.5) k.mark('level'); void m; }
const FLIGHTS = {
  steepR: () => steep({ dir: 1 }), steepL: () => steep({ dir: -1 }), steepBoth: () => steep({ both: true, dir: -1 }), steep60: () => steep({ bank: 60, kt: 98, secs: 40 }),
  // the bank comes in, but nobody pulls: the nose drops, the airplane sinks and gets faster
  steepSink: () => ({ start: { ft: HI, hdg: 0, kias: 95 }, secs: 26, run(o, u, k) { u.spd = 95; u.alt = MSL(HI); if (k.t < 3) return; k.mark('in'); k.mem.th ??= k.f.s.out && 0.45; u.spd = undefined; u.thr = .47; u.bank = 45; u.alt = undefined; u.elev = k.mem.e ??= -.11; } }),
  // the repair: first less bank, then the nose comes up, then the bank again
  steepFix: () => ({ start: { ft: HI, hdg: 0, kias: 95 }, secs: 44, run(o, u, k) {
    u.spd = undefined; if (k.t < 3) { u.spd = 95; u.alt = MSL(HI); return; } u.thr = .5; if (k.t < 12) { k.mark('in'); u.bank = 45; u.alt = undefined; u.elev = -.11; return; } u.elev = undefined; k.mark('shallow');
    if (k.t < 16) { u.bank = 20; u.fpm = 0; u.alt = undefined; return; } u.alt = MSL(HI); u.maxFpm = 700; u.spd = 95; u.thr = undefined; if (Math.abs(o.alt - MSL(HI)) < 40 || k.since('back') >= 0) { k.mark('back'); u.bank = 45; } else { u.bank = 20; k.mark('raise'); } } }),
  // pulling harder without taking the bank off: the turn gets tighter, the airplane goes on down (the beginning of a spiral)
  steepSpiral: () => ({ start: { ft: HI, hdg: 0, kias: 95 }, secs: 24, run(o, u, k) { u.spd = 95; u.alt = MSL(HI); if (k.t < 3) return; k.mark('in'); u.spd = undefined; u.thr = .5; u.alt = undefined; u.rollRate = 9; u.bank = k.t < 9 ? 45 : clamp(45 + (k.t - 9) * 2.2, 45, 66); u.elev = k.t < 11 ? -.10 : clamp(-.10 + (k.t - 11) * .05, -.1, .22); if (k.t > 11) k.mark('pull'); } }),

  // ---------------------------------------------------------------- 2 stalls with power, in turns, with crossed controls
  // the power-on stall: slow to the lift-off speed, full power, the nose comes up until the wing stalls; then nose down, wings level, climb
  powerOn: ({ bank = 0 }) => ({ start: { ft: HI, hdg: 0, kias: 85 }, secs: 46, run(o, u, k) {
    if (k.t < 3) { u.alt = MSL(HI); u.spd = 85; return; } if (k.since('power') < 0) { k.mark('slow'); u.spd = undefined; u.thr = .12; u.alt = MSL(HI); if (o.ias < 56) { k.mark('power'); k.mem.p = o.pitch; } return; }
    if (k.since('stall') < 0) { u.alt = undefined; u.thr = 1; u.bank = bank; k.mem.p += (k.mem.p < 19 ? 3.2 : 1.6) / 60; u.pitch = Math.min(34, k.mem.p); u.pitchRate = 5; if (o.stallHorn) k.mark('horn'); if ((o.alpha > 16.6 && o.vs < 400) || o.alpha > 18.5) { k.mark('stall'); } return; }
    const s = k.since('stall'); u.bank = 0; u.thr = 1; if (s < .9) { u.pitch = o.pitch; u.bank = bank; return; } k.mark('down'); if (k.since('climb') < 0) { u.pitch = -7; u.pitchRate = 20; if (o.alpha < 5 && o.ias > 60) k.mark('climb'); return; } u.pitch = undefined; u.pitchRate = 5; u.hold = 76; u.about = 7; } }),
  // the same with a skid at the break: the wing that is behind drops, the beginning of a spin; recovered with full opposite rudder and nose down
  powerOnSkid: () => ({ start: { ft: HI, hdg: 0, kias: 85 }, secs: 30, run(o, u, k) {
    if (k.t < 2) { u.alt = MSL(HI); u.spd = 85; return; } if (k.since('power') < 0) { u.spd = undefined; u.thr = .1; u.alt = MSL(HI); if (o.ias < 56) { k.mark('power'); k.mem.p = o.pitch; } return; }
    u.alt = undefined; if (k.since('drop') < 0) { u.thr = 1; k.mem.p += 3 / 60; u.pitch = Math.min(34, k.mem.p); u.rud = -.8; u.ail = clamp((0 - o.bank) * .03, -.4, .4); if (o.alpha > 16 && o.bank < -14) k.mark('drop'); return; }
    if (k.since('drop') < 2.6) { u.elev = 1; u.rud = -1; u.ail = .5; return; } k.mark('save'); u.thr = .05; u.ail = 0; u.elev = undefined; if (Math.abs(o.turnRate) > 8 && k.since('save') < 4 && k.since('level') < 0) { u.rud = 1; u.elev = -.5; return; } k.mark('level'); u.rud = 'auto'; u.ail = undefined; u.bank = 0; u.pitch = clamp(o.pitch + 6, -30, 3); u.pitchRate = 9; if (o.pitch > -3) u.thr = .7; } }),
  // the accelerated stall: 45 degrees of bank, power back, the wheel comes back faster than the airplane slows down; ease the pull and it flies again
  accel: () => ({ start: { ft: HI, hdg: 0, kias: 90 }, secs: 32, run(o, u, k) {
    u.rollRate = 13; if (k.t < 2.5) { u.alt = MSL(HI); u.spd = 88; return; } if (k.since('stall') < 0) { k.mark('in'); u.bank = 45; u.spd = undefined; u.thr = .22; if (Math.abs(o.bank) < 42 && k.since('pull') < 0) { u.alt = MSL(HI); return; } k.mark('pull'); u.alt = undefined; k.mem.e = (k.mem.e ?? .22) + .24 / 60; u.elev = Math.min(1, k.mem.e); if (o.stallHorn) k.mark('horn'); if (o.alpha > 17) k.mark('stall'); return; }
    if (k.since('stall') < .5) return; k.mark('ease'); u.elev = undefined; u.thr = 1; if (k.since('ease') < 1.3) { u.pitch = Math.min(o.pitch, -4); u.pitchRate = 16; u.bank = 40; return; } k.mark('level'); u.pitch = undefined; u.bank = 0; u.hold = 80; u.about = 5; u.pitchRate = 6; } }),
  // the turn to final with crossed controls: too much rudder into the turn, aileron against it, the nose held up; the inner wing drops under
  cross: () => ({ start: { ft: HI, hdg: 90, kias: 70, flaps: 10, fpm: -500 }, secs: 26, run(o, u, k) {
    if (k.t < 2.5) { u.fpm = -500; u.spd = 70; u.alt = undefined; return; } u.spd = undefined; u.fpm = undefined; if (k.since('stall') < 0) { k.mark('turn'); u.thr = .3; u.bank = -28; if (k.since('turn') < 2.6) { u.fpm = -500; u.rud = 'auto'; return; } k.mark('skid'); u.fpm = undefined; u.rud = -1; u.rudRate = .45; u.ail = clamp((-26 - o.bank) * .045, -1, 1); k.mem.e = (k.mem.e ?? .16) + .17 / 60; u.elev = Math.min(1, k.mem.e); if (o.stallHorn) k.mark('horn'); if (o.alpha > 16.6) k.mark('stall'); return; }
    if (k.since('stall') < 1.5) return; k.mark('save'); u.elev = undefined; u.ail = undefined; u.rud = 'auto'; if (k.since('save') < 1.2) { u.pitch = -28; u.pitchRate = 20; u.bank = o.bank * .5; return; } u.bank = 0; u.rollRate = 45; if (Math.abs(o.bank) < 15) k.mark('level'); u.pitch = k.since('level') < 0 ? -26 : clamp(o.pitch + 6, -26, 4); u.pitchRate = 10; if (o.pitch > -4) u.thr = 1; } }),
  // the same turn, flown with the ball in the middle
  crossGood: () => ({ start: { ft: HI, hdg: 90, kias: 70, flaps: 10, fpm: -500 }, secs: 26, run(o, u, k) { u.alt = undefined; u.fpm = -500; u.spd = 70; const d = Math.abs(wrap(0 - o.hdg)); if (k.t > 2.5) { k.mark('turn'); u.bank = d < 10 ? clamp(wrap(0 - o.hdg) * 1.2, -15, 15) : -25; } } }),
  // the secondary stall: the pull comes back too early, and the wing stalls again
  second: () => ({ start: { ft: HI, hdg: 0, kias: 75 }, secs: 34, run(o, u, k) {
    if (k.t < 2) { u.alt = MSL(HI); u.spd = 75; return; } u.spd = undefined; if (k.since('stall') < 0) { u.thr = .05; u.alt = MSL(HI); if (o.ias < 56) { u.alt = undefined; k.mem.p = Math.min(24, (k.mem.p ?? o.pitch) + 2.6 / 60); u.pitch = k.mem.p; } if (o.alpha > 17) k.mark('stall'); return; }
    u.alt = undefined; if (k.since('stall') < .8) return; k.mark('down'); u.thr = 1; if (k.since('down') < 1.5) { u.pitch = -8; u.pitchRate = 18; return; } if (k.since('again') < 0) { k.mark('early'); u.pitch = undefined; u.elev = Math.min(1, (k.mem.e = (k.mem.e ?? .1) + .75 / 60)); if (o.alpha > 17) k.mark('again'); return; }
    if (k.since('again') < .7) return; k.mark('down2'); u.elev = undefined; if (k.since('climb') < 0) { u.pitch = -8; u.pitchRate = 18; if (o.ias > 66 && o.alpha < 6) k.mark('climb'); return; } u.pitch = undefined; u.pitchRate = 4; u.hold = 76; u.about = 6; } }),
  // the elevator trim stall: go-around with the trim still set for the glide, and nobody holding the nose down
  trim: ({ held = false }) => ({ start: { ft: HI, hdg: 0, kias: 65, flaps: 30, fpm: -450 }, secs: 26, run(o, u, k) {
    u.alt = undefined; if (k.t < 3) { u.fpm = -450; u.spd = 65; return; } k.mark('go'); u.spd = undefined; u.fpm = undefined; u.thr = 1; u.thrRate = .5;
    if (held) { u.pitch = 6; if (k.t > 6) u.flaps = 20; if (k.t > 11 && o.ias > 60) u.flaps = 10; if (k.t > 16 && o.ias > 65) u.flaps = 0; return; }
    if (k.since('stall') < 0) { k.mem.e = Math.min(.36, (k.mem.e ?? .16) + .06 / 60); u.elev = k.mem.e; if (o.stallHorn) k.mark('horn'); if (o.alpha > 16) k.mark('stall'); return; } if (k.since('stall') < .9) return; k.mark('down'); u.elev = undefined; u.pitch = k.since('down') < 1.6 ? -5 : 5; u.pitchRate = k.since('down') < 1.6 ? 18 : 5; u.flaps = 20; } }),

  // ---------------------------------------------------------------- 3 the rectangular course, 4 turns around a point and S-turns
  // the field and the track around it: see RECT. Left turns; the wind comes from the west, so the first (north) leg south to ... see README
  rect: ({ wind = 15, crab = true }) => rect(wind, crab),
  point: ({ wind = 15, turns = 2, r = POINT.r }) => ({ start: { ft: LOW, x: -POINT.r - 1500 * 0, y: -900, hdg: 0, kias: 95, settle: 24 }, wind: [180, wind], secs: 24 + turns * 66, run(o, u, k) {     // entered downwind: the wind is from the south, the airplane flies north past the point at its right
    u.alt = MSL(LOW); u.spd = 95; const c = POINT.at, m = k.mem; m.a0 ??= null; if (k.since('turn') < 0) { u.bank = k.follow({ p: [c[0] - r, 0], hdg: 0 }); if (o.y >= c[1] - 60) k.mark('turn'); return; }
    if (k.since('done') < 0) { u.bank = k.follow({ c, r, left: false }); u.rollRate = 16; const a = Math.atan2(o.x - c[0], o.y - c[1]) / D2R; m.sum = (m.sum || 0) + (m.a0 == null ? 0 : wrap(a - m.a0)); m.a0 = a; if (m.sum >= 90) k.mark('q1'); if (m.sum >= 180) k.mark('q2'); if (m.sum >= 270) k.mark('q3'); if (m.sum >= 360) k.mark('round1'); if (m.sum >= turns * 360 - 6) k.mark('done'); return; }
    u.bank = k.follow({ p: [c[0] - r, 0], hdg: 0 }, .08, .8, 25); if (k.since('done') > 10) k.stop(); } }),
  // the same bank all the way around: with wind the circle does not close, the airplane drifts downwind
  pointSame: ({ wind = 15, bank = 30 }) => ({ start: { ft: LOW, x: -POINT.r, y: -500, hdg: 0, kias: 95, settle: 24 }, wind: [180, wind], secs: 95, run(o, u, k) { u.alt = MSL(LOW); u.spd = 95; if (k.since('turn') < 0) { u.bank = k.follow({ p: [-POINT.r, 0], hdg: 0 }); if (o.y >= -40) k.mark('turn'); return; } u.bank = bank; } }),
  // half circles across the road x = 0: the wind blows along +x (from the west), first turn to the left
  sturn: ({ wind = 15, r = 540 }) => ({ start: { ft: LOW, x: -900, y: -r * 2, hdg: 90, kias: 95, settle: 24 }, wind: [270, wind], secs: 130, run(o, u, k) {
    u.alt = MSL(LOW); u.spd = 95; const m = k.mem; m.n ??= 0; if (!m.n) { u.bank = k.follow({ p: [0, -r * 2], hdg: 90 }); if (o.x > -10) { m.n = 1; k.mark('road0'); } return; }
    if (m.n > 3) { u.bank = k.follow({ p: [0, m.y], hdg: 90 }, .08, .8, 25); if (k.t - m.end > 6) k.stop(); return; }
    // half circle n: centre on the road, r further along the road (+y) each time; first above (east of) the road, then west of it
    const c = [0, -r * 2 + r * (2 * m.n - 1)], left = m.n % 2 === 1; u.rollRate = 22; const most = left ? 41 : clamp(21 + (k.t - m.end - 9) * 1.5, 21, 41); u.bank = clamp(k.follow({ c, r, left }), -most, most); const past = left ? o.x < 25 : o.x > -25; if (past && Math.abs(o.y - (c[1] + r)) < r * .7) { k.mark('road' + m.n); m.n++; m.y = -r * 2 + r * 2 * (m.n - 1); m.end = k.t; } } }),

  // ---------------------------------------------------------------- 5 slips and crosswinds, 6 short fields, 7 soft fields (the runway begins at [0, 0])
  // too high on final, power idle: wing down into the wind, opposite rudder; the airplane comes down fast and does not get faster
  slip: ({ wind = 8, dir = 270 }) => ({ start: { ft: 1130, x: 0, y: -2350, hdg: 0, kias: 70, thr: .28 }, wind: [dir, wind], secs: 75, run(o, u, k) { final(o, u, k, { how: 'slip', from: 2.5, side: dir === 270 ? -1 : 1 }); } }),
  highGlide: ({ wind = 8 }) => ({ start: { ft: 1130, x: 0, y: -2350, hdg: 0, kias: 70, thr: .28 }, wind: [270, wind], secs: 80, run(o, u, k) { final(o, u, k, { how: 'none' }); } }),
  highDive: ({ wind = 8 }) => ({ start: { ft: 1130, x: 0, y: -2350, hdg: 0, kias: 70, thr: .28 }, wind: [270, wind], secs: 80, run(o, u, k) { final(o, u, k, { how: 'dive' }); } }),
  // a landing with the wind from the left: the nose points into the wind (crab), then the wing goes down and the nose straight (wing low)
  cross8: ({ wind = 12, dir = 270 }) => ({ start: { ft: 330, x: 0, y: -1650, hdg: 0, kias: 66, flaps: 20, fpm: -350 }, wind: [dir, wind], secs: 62, run(o, u, k) { land(o, u, k, { aim: 120, ang: 3.1, kt: 66, flaps: 20, low: 45, dir: dir === 270 ? -1 : 1 }); } }),
  // the wind is not corrected: the airplane drifts off the centerline
  crossDrift: ({ wind = 12 }) => ({ start: { ft: 330, x: 0, y: -1650, hdg: 0, kias: 66, flaps: 20, fpm: -350 }, wind: [270, wind], secs: 60, run(o, u, k) { land(o, u, k, { aim: 120, ang: 3.1, kt: 66, flaps: 20, drift: true }); } }),
  normalLand: ({ wind = 0 }) => ({ start: { ft: 430, x: 0, y: -2120, hdg: 0, kias: 66, flaps: 30, fpm: -350 }, wind: [360, wind], secs: 80, run(o, u, k) { land(o, u, k, { aim: 150, ang: 3.1, kt: 65, flaps: 30 }); } }),
  shortLand: ({ wind = 0 }) => ({ start: { ft: 480, x: 0, y: -1750, hdg: 0, kias: 62, flaps: 30, fpm: -450 }, wind: [360, wind], secs: 72, run(o, u, k) { land(o, u, k, { aim: 45, ang: 4.6, kt: 61, flaps: 30, short: true }); } }),
  softLand: ({ wind = 0 }) => ({ start: { ft: 430, x: 0, y: -2120, hdg: 0, kias: 63, flaps: 30, fpm: -330 }, surface: () => 'grass', wind: [360, wind], secs: 84, run(o, u, k) { land(o, u, k, { aim: 170, ang: 3.1, kt: 62, flaps: 30, soft: true }); } }),
  normalOff: () => ({ start: { ground: true, x: 0, y: 12, hdg: 0 }, secs: 46, run(o, u, k) { off(o, u, k, { rotate: 55, kt: 74 }); } }),
  // brakes held, full power, off the ground at the slowest safe speed, best angle until the trees are behind, then best rate
  shortOff: () => ({ start: { ground: true, x: 0, y: 5, hdg: 0, flaps: 10 }, secs: 46, run(o, u, k) { off(o, u, k, { hold: 3.4, rotate: 49, kt: 57, clear: 50, then: 74, flaps: 10 }); } }),
  // the same runway, but the pilot goes for speed instead of height: the trees come closer
  shortFlat: () => ({ start: { ground: true, x: 0, y: 5, hdg: 0, flaps: 0 }, secs: 40, run(o, u, k) { if (o.y > 612) k.mark('trees'); off(o, u, k, { rotate: 62, kt: 85, flat: true }); } }),
  // wheel back from the first metre, the nose wheel light, off at the lowest speed, then level just above the ground until there is speed
  softOff: () => ({ start: { ground: true, x: 0, y: 5, hdg: 0, flaps: 10 }, surface: () => 'grass', secs: 52, run(o, u, k) { off(o, u, k, { soft: true, kt: 62, then: 74, flaps: 10 }); } }),
  // the wheel is not eased: the airplane climbs out of ground effect too slow, and sinks back
  softSettle: () => ({ start: { ground: true, x: 0, y: 5, hdg: 0, flaps: 10 }, surface: () => 'grass', secs: 34, run(o, u, k) { off(o, u, k, { soft: true, steep: true, kt: 62, flaps: 10 }); } }),

  // ---------------------------------------------------------------- 8 instruments only, 9 unusual attitudes (at a safe height)
  ifrLevel: () => ({ start: { ft: HI, hdg: 90, kias: 95 }, secs: 40, run(o, u) { u.alt = MSL(HI); u.spd = 95; u.bank = clamp(wrap(90 - o.hdg), -10, 10); } }),
  // up 500 feet: nose up and power, then level off ahead of the altitude by a tenth of the climb rate
  ifrClimb: () => ({ start: { ft: HI, hdg: 90, kias: 95 }, secs: 90, run(o, u, k) { climb(o, u, k, 500, 85, 1); } }),
  ifrDescend: () => ({ start: { ft: HI, hdg: 90, kias: 95 }, secs: 85, run(o, u, k) { u.bank = clamp(wrap(90 - o.hdg), -10, 10); const to = MSL(HI - 500); u.spd = 95; if (k.t < 4) { u.alt = MSL(HI); return; } k.mark('down'); if (k.since('level') < 0) { u.alt = undefined; u.fpm = -500; if (o.alt - to < Math.abs(o.vs) * .10 + 10) k.mark('level'); return; } u.fpm = undefined; u.alt = to; } }),
  // a standard rate turn to a new heading: 3 degrees a second, wings level again when half the bank angle is left to go
  ifrTurn: ({ to = 180, left = false }) => ({ start: { ft: HI, hdg: 90, kias: 95 }, secs: 12 + Math.abs(wrap(to - 90) || 180) / 3 + 10, run(o, u, k) { stdTurn(o, u, k, to, left ? -1 : 1, 3); } }),
  // out of the cloud: a level turn of 180 degrees, not steeper than needed
  ifr180: ({ bank = 0 }) => ({ start: { ft: HI, hdg: 90, kias: 95 }, secs: bank ? 1400 / bank - 20 : 84, run(o, u, k) { stdTurn(o, u, k, 270, 1, 3, bank); } }),
  // eyes only on the altimeter: the bank grows, nobody sees it
  ifrFix: () => ({ start: { ft: HI, hdg: 90, kias: 95 }, secs: 40, run(o, u, k) { u.alt = MSL(HI); u.spd = 95; u.rollRate = 1.2; u.bank = k.t < 3 ? 0 : clamp((k.t - 3) * .95, 0, 30); if (k.t > 3) k.mark('drift'); } }),
  // nose high and slow: power, nose down, wings level
  noseHigh: ({ wrong = false }) => ({ start: { ft: HI, hdg: 90, kias: 90 }, secs: wrong ? 22 : 34, run(o, u, k) {
    if (k.t < 1.5) { u.alt = MSL(HI); u.spd = 90; return; } u.alt = u.spd = undefined; if (k.since('see') < 0) { u.thr = .30; u.thrRate = .25; u.bank = 28; u.rollRate = 6; u.pitch = 27; u.pitchRate = 5.5; if (o.ias < 58 && o.pitch > 18) k.mark('see'); return; }
    if (k.since('see') < 1.2) return; k.mark('power'); u.thr = wrong ? .30 : 1; u.thrRate = 1.4; if (k.since('power') < .7 || wrong) { if (wrong) { u.bank = 0; u.rollRate = 14; } return; } k.mark('nose'); if (k.since('back') < 0) { u.pitch = -3; u.pitchRate = 13; } if (k.since('nose') > .9) { k.mark('wings'); u.bank = 0; u.rollRate = 22; } if (o.ias > 72 && k.since('wings') > 1) { k.mark('back'); u.pitch = undefined; u.pitchRate = 4; u.alt = MSL(HI) + 60; u.maxFpm = 400; u.spd = 90; u.thr = undefined; } } }),
  // nose low, banked and fast: power off, wings level, then the nose up gently. wrong: pulling first tightens the spiral
  noseLow: ({ wrong = false }) => ({ start: { ft: HI + 700, hdg: 90, kias: 95 }, secs: 36, run(o, u, k) {
    if (k.t < 1.5) { u.alt = MSL(HI + 700); u.spd = 95; return; } u.alt = u.spd = undefined; if (k.since('see') < 0) { u.thr = .6; u.bank = 52; u.rollRate = 11; u.pitch = -17; u.pitchRate = 3.6; if (o.ias > 118) k.mark('see'); return; }
    if (k.since('see') < 1.0) return; if (wrong) { k.mark('pull'); u.bank = clamp(53 + k.since('pull') * 3.4, 53, 76); u.rollRate = 12; const g = clamp(1.3 + k.since('pull') * .22, 1.3, 2.6); u.elev = k.mem.e = clamp((k.mem.e ?? -.05) + (g - o.nz) * .55 / 60, -.3, .5); if (k.since('pull') > 9) k.stop(); return; }
    k.mark('power'); u.thr = 0; u.thrRate = 1.6; if (k.since('power') < .7) return; k.mark('wings'); u.bank = 0; u.rollRate = 26; if (Math.abs(o.bank) > 9 && k.since('nose') < 0) return; k.mark('nose'); if (k.since('back') < 0) { u.pitch = 1; u.pitchRate = 6.5; } if (o.pitch > -1 && o.ias < 108) { k.mark('back'); u.pitch = undefined; u.alt = (k.mem.a ??= o.alt + 20); u.maxFpm = 300; u.spd = 95; u.thr = undefined; } } }),
};

Object.assign(FLIGHTS, first({ off, land, glide, roll, flare }));
const made = new Map();
export const NAMES = [...Object.keys(FLIGHTS), ...Object.keys(DRAWN)];
export function flight(name, opt) { const key = name + (opt ? JSON.stringify(opt) : ''); if (!made.has(key)) { if (DRAWN[name]) { made.set(key, DRAWN[name](opt || {})); return made.get(key); } if (!FLIGHTS[name]) throw new Error('no flight ' + name); made.set(key, fly(FLIGHTS[name](opt || {}))); } return made.get(key); }
export { FLIGHTS, turned };
