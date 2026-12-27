// The flights of the first eight parts of Section 12: the four basics, taxiing, the normal takeoff, the traffic pattern, the normal
// landing, slow flight, spins, and going down fast. flights.js puts them beside its own. Sources: Airplane Flying Handbook
// (FAA-H-8083-3C) chapters 2, 3, 5, 6, 8, 9 and 18, Private Pilot ACS (FAA-S-ACS-6C), Cessna 172S Information Manual (speeds).
//
// Places: the airport has the runway's beginning at [0, 0] and the runway along +y; the taxiway lies at x = TAXI.x, the traffic pattern
// west of the runway (left turns).
import { clamp, wrap, track, follow, FT, KT, FIELD_FT, D2R, HZ } from './pilot.js';
export const HI = 3050, PATTERN = { x: -1300, up: 1000, base: -1760, cross: 2700, r: 430 }, TAXI = { x: -105, y0: 420, y: 12, hold: -44 };
const MSL = (ft) => FIELD_FT + ft;

// ---------------------------------------------------------------- the traffic pattern: lines on the ground, with round corners
export const PLEGS = [{ id: 'up', p: [0, 0], hdg: 0 }, { id: 'cross', p: [0, PATTERN.cross], hdg: 270 }, { id: 'down', p: [PATTERN.x, 0], hdg: 180 }, { id: 'base', p: [0, PATTERN.base], hdg: 90 }, { id: 'final', p: [0, 0], hdg: 0 }];
// the painted line of the pattern for the picture (metres, z = 0)
export const patternLine = () => { const { x, base, cross, r } = PATTERN, P = [[0, -20, 0]], arc = (cx, cy, a0) => { for (let i = 0; i <= 10; i++) { const a = (a0 - i * 9) * D2R; P.push([cx + Math.sin(a) * r, cy + Math.cos(a) * r, 0]); } }; arc(-r, cross - r, 90); arc(x + r, cross - r, 0); arc(x + r, base + r, -90); arc(-r, base + r, -180); P.push([0, -20, 0]); return P; };
function pattern(o, u, k, h, { wide = 0, late = 0, wind = 0 }) {
  const m = k.mem, P = PATTERN, x = P.x - wide, base = P.base; m.leg ??= 0; void wind;
  if (m.leg === 0) { h.off(o, u, k, { rotate: 55, kt: 74 }); if (o.y > P.cross - 60 || (o.up / FT > P.up - 300 && o.y > 1250)) { m.leg = 1; m.y = Math.max(o.y + P.r * .5, 1700); k.mark('cross'); } return; }
  const L = [null, { p: [0, m.y], hdg: 270 }, { p: [x, 0], hdg: 180 }, { p: [0, base], hdg: 90 }, { p: [0, 0], hdg: 0 }][m.leg]; u.hold = u.fpm = undefined; u.rollRate = 12;
  const lim = m.leg === 4 && !late ? 28 : 25, lead = o.gs * KT * 1.1 + P.r * .9; let turn = Math.abs(wrap(o.trk - L.hdg)) > 12; if (late && m.leg === 4) { u.bank = clamp(k.follow(L, .8, .7, 32), -32, 32); turn = false; } else u.bank = turn ? clamp(-lim * Math.min(1, Math.abs(wrap(o.trk - L.hdg)) / 26), -lim, -8) : clamp(k.follow(L, .35, .8, 18), -18, 18);
  if (m.leg === 1) { u.spd = undefined; if (o.alt < MSL(P.up) - 60 && k.since('level') < 0) { u.thr = 1; u.hold = 76; u.about = 6; u.alt = undefined; } else { k.mark('level'); u.thr = undefined; u.spd = 90; u.alt = MSL(P.up); } if (o.x < x + lead) { m.leg = 2; k.mark('down'); } return; }
  if (m.leg === 2) { u.about = 0; if (o.alt < MSL(P.up) - 60 && k.since('level') < 0) { u.thr = 1; u.hold = 76; return; } k.mark('level'); if (o.y > 60) { u.thr = undefined; u.spd = 90; u.alt = MSL(P.up); return; } k.mark('abeam'); u.alt = undefined; u.thr = undefined; u.fpm = -520; u.spd = o.ias > 84 ? 72 : 78; u.flaps = o.ias < 100 ? 10 : 0; if (o.y < base + lead + (late ? -120 : 0)) { m.leg = 3; k.mark('base'); } return; }
  u.alt = undefined; const left = m.leg === 3 ? Math.abs(o.x) + 150 - PATTERN.base : Math.max(200, 150 - o.y), want = left * Math.tan(3.2 * D2R), e = want - o.up;
  if (m.leg === 3) { u.thr = undefined; u.fpm = clamp(-500 + e * 12, -850, -250); u.spd = 72; if (k.since('base') > 6) u.flaps = 20; if (-o.x < lead + (late ? -lead - 60 : 0)) { m.leg = 4; k.mark('final'); } return; }
  if (Math.abs(o.x) > 60 || Math.abs(wrap(o.trk)) > 9) { u.thr = undefined; u.fpm = clamp(-480 + e * 12, -850, -250); u.spd = 68; return; }
  k.mark('lined'); u.spd = u.fpm = undefined; u.rollRate = 14; h.land(o, u, k, { aim: 150, ang: 3.2, kt: 65, flaps: 30 });
}

// ---------------------------------------------------------------- on the ground
// from the ramp along the taxiway, around the corner to the runway, and a stop before the hold line
function taxi(o, u, k, { stop = true, wind }) {
  const m = k.mem, T = TAXI; u.alt = u.spd = undefined; u.bank = 0; u.pitch = undefined; u.elev = wind?.elev ?? .1; u.ail = wind?.ail ?? 0; m.leg ??= 0; const near = m.leg === 0 && o.y < T.y + 46, left = T.hold - 3.2 - o.x;
  if (m.leg === 0) { const e = o.x - T.x; u.steer = 180 + clamp(e * 3.2, -14, 14); if (o.y < T.y + 9.5) { m.leg = 1; k.mark('corner'); } } else { const e = o.y - T.y; u.steer = 90 + clamp(e * 3.2, -40, 40); }
  let v = near || m.leg ? 5 : 11; if (stop && m.leg === 1) v = clamp(left * .55, 0, 5); if (k.t < 1.5) v = 0; if (k.t > 2.5 && k.t < 4 && m.leg === 0) k.mark('move');
  // the brakes are tried as soon as the airplane rolls
  if (o.gs > 5 && k.since('test') < 0 && k.t > 2) k.mark('test'); const test = k.since('test') >= 0 && k.since('test') < 1.1; m.th = clamp((m.th ?? .16) + (v - o.gs) * .0022, 0, .42); u.thr = test || o.gs > v + 1.5 ? 0 : v === 0 ? 0 : m.th; u.thrRate = .8; u.brake = test ? .35 : o.gs > v + 1.2 ? .22 : v < .6 ? .5 : 0; if (v < .6 && m.leg === 1 && o.gs < .3) { k.mark('hold'); u.brake = .6; if (k.since('hold') > 3) k.stop(); }
}

// ---------------------------------------------------------------- landings that go wrong, and how they are saved
function ball(o, u, k, h, how) {
  const m = k.mem; u.flaps = u.flaps ?? 30; if (k.since('up') < 0 && !(o.onGround && k.t > 5)) { if (k.since('flare') < 0) { h.glide(o, u, k, { aim: 150, ang: 3.1, kt: 67 }); u.bank = clamp(k.follow({ p: [0, 0], hdg: 0 }, 1, .9, 15), -15, 15); if (o.up < 5) k.mark('flare'); m.p = o.pitch; return; }
    u.hold = undefined; u.thr = 0; u.bank = 0; if (k.since('flare') < 1.35) { m.p += 9.5 / 60; u.pitch = m.p; u.pitchRate = 14; return; } k.mark('up'); m.p = o.pitch; }
  if (o.onGround && k.since('up') > 1) { h.roll(o, u, k, { brake: .3, back: .3 }); return; }
  const s = k.since('up'); if (s < .8) { u.pitch = m.p; return; }
  // frozen: the nose stays high, the power off, and the airplane drops
  if (how === 'freeze') { u.pitch = m.p; return; }
  k.mark('save'); u.pitch = undefined; const g = k.since('save'); u.thr = g < 4.6 ? .30 : 0; u.thrRate = 1.2; const want = k.since('hold2') >= 0 ? -70 : -clamp((o.up - .3) * 62, 50, 230); if (g > 3.4 && o.up < .5) k.mark('hold2'); m.q ??= 5; m.q = clamp(m.q + clamp((want - o.vs) * .011, -2, 7) / 60, 3, 10.5); u.pitch = clamp(m.q + (want - o.vs) * .0065, -1, 12); u.pitchRate = 12;
}
// a hard touchdown, and the airplane jumps back into the air. go: full power, and around for another landing. small: the wheel holds the nose, a little power, and it settles
function bounce(o, u, k, h, how) {
  const m = k.mem; if (k.since('hit') < 0) { if (o.onGround && k.t > 4) { k.mark('hit'); m.v = o.ias; } u.bank = clamp(k.follow({ p: [0, 0], hdg: 0 }, 1, .9, 15), -15, 15); if (o.up > (how === 'small' ? 2.4 : 3.2)) { h.glide(o, u, k, { aim: 60, ang: how === 'small' ? 4.0 : 4.2, kt: how === 'small' ? 66 : 68 }); m.p = o.pitch; return; } u.hold = undefined; u.thr = 0; m.p = Math.min(4.5, m.p + 3.4 / 60); u.pitch = m.p; u.pitchRate = 6; return; }
  if (k.since('air') < 0) { if (!o.onGround && o.up > .35) k.mark('air'); m.p = Math.min(how === 'small' ? 7.5 : 9, (m.p ?? 3) + 16 / 60); u.elev = undefined; u.pitch = m.p; u.pitchRate = 22; u.thr = 0; u.steer = 0; if (k.since('hit') > 1.6 && k.since('air') < 0) k.mark('air'); return; }
  const s = k.since('air'); u.bank = 0; u.steer = 0; if (how === 'go') { if (s < .5) return; k.mark('go'); u.thr = 1; u.thrRate = 1.4; const g = k.since('go'); u.pitch = g < 2.5 ? 5 : undefined; if (g > 1.5) u.flaps = 20; if (g >= 2.5) { u.hold = g > 9 ? 74 : 62; u.about = 6; u.pitchRate = 4; } if (g > 11 && o.ias > 62) u.flaps = 10; if (g > 15 && o.ias > 65) u.flaps = 0; return; }
  if (how === 'push') { u.thr = 0; if (o.onGround && s > .6) k.mark('nosefirst'); u.pitch = -5; u.pitchRate = 16; if (k.since('nosefirst') > 2.2 || s > 6) k.stop(); return; }
  if (o.onGround && s > .8) { h.roll(o, u, k, { brake: .3, back: .3 }); return; } k.mark('save'); u.thr = s < 3.4 ? .26 : 0; u.thrRate = 1.4; const want = -clamp((o.up - .4) * 70, 45, 260); m.q ??= 5; m.q = clamp(m.q + clamp((want - o.vs) * .011, -2, 7) / 60, 3, 10.5); u.pitch = clamp(m.q + (want - o.vs) * .0065, 0, 12); u.pitchRate = 12;
}

// ---------------------------------------------------------------- a spin, drawn by hand (the flight model does not spin): the numbers are the FAA's
// for small training airplanes: about 500 feet for each turn once it is developed. dir -1 = to the left. turns before the recovery; how: 'save', 'none'
function spin({ dir = -1, turns = 2.5, how = 'save' }) {
  const S = {}, K = ['x', 'y', 'up', 'hdg', 'pitch', 'bank', 'ias', 'alt', 'vs', 'gs', 'nz', 'alpha', 'beta', 'slip', 'turn', 'rpm', 'thr', 'elev', 'ail', 'rud', 'flaps', 'trk', 'gnd', 'horn', 'stalled'], N = 40 * HZ; for (const n of K) S[n] = new Float32Array(N + 2); const M = {}, dt = 1 / HZ, e = (a, b, t) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  let x = 0, y = -120, z = 5200 * FT, hd = 0, yaw = 0, v = 62, sum = 0, end = N, stopAt = null, lvl = null; const mark = (n, t) => { if (!(n in M)) M[n] = +t.toFixed(3); };
  for (let i = 0; i <= N; i++) {
    const t = i * dt; let pitch, bank, vs, ias, alpha, turn, slip, thr = 0, el, rud, ail = 0, fwd;
    if (stopAt == null) {
      const a = e(0, 4, t), b = e(4.2, 7.4, t); if (t > 4.2) mark('drop', t); if (t > 3.2) mark('horn', t); pitch = 4 + a * 15 - b * 66 + 4 * b * Math.sin(yaw * D2R * 1) ; bank = dir * (e(4.0, 5.6, t) * 72 - e(5.6, 7.6, t) * 38) + 5 * b * Math.sin(yaw * D2R); const w = dir * 96 * e(4.3, 8.6, t); yaw += w * dt; hd += w * dt; sum += Math.abs(w) * dt; ias = 62 - a * 16 + b * 4 + 2 * b * Math.sin(yaw * D2R); alpha = 5 + a * 11 + b * 25; vs = -a * 150 - (9800 - 2700 * e(9, 12, t)) * e(4.3, 6.4, t); turn = w / 1; slip = -.16 * b; thr = 0; el = .3 + .7 * a; rud = dir * e(3.6, 4.4, t); fwd = (62 - a * 16) * KT * (1 - b * .93);
      if (sum >= 360 && !('one' in M)) mark('one', t); if (sum >= 720 && !('two' in M)) mark('two', t); if (how === 'save' && sum >= turns * 360) { stopAt = t; mark('save', t); } if (how === 'none' && t > 21) { end = i - 1; break; }
      M._ = { pitch, bank, vs, ias, alpha, w, slip };
    } else {
      const s = t - stopAt, P = M._, r = 1 - e(1.0, 2.6, s), g = e(2.3, 4.6, s), l = e(4.4, 8.6, s); if (s > .5) mark('rudder', t); if (s > 1.0) mark('wheel', t); if (s > 2.6) mark('stopped', t); if (s > 3.4) mark('pull', t); if (s > 8.6) mark('level', t);
      const w = P.w * r; hd += w * dt; pitch = P.pitch + (-62 - P.pitch) * e(.9, 2.6, s) + e(3.3, 8.6, s) * 66; bank = P.bank * (1 - e(1.4, 3.4, s)); ias = P.ias + (118 - P.ias) * e(1.6, 6.2, s) - 22 * e(7.4, 13, s); alpha = P.alpha + (4 - P.alpha) * e(.9, 2.2, s) + 5 * e(3.3, 5, s) * (1 - l); vs = P.vs + (-9400 - P.vs) * e(1.4, 4.2, s) + 9400 * e(4.6, 8.8, s); turn = w; slip = P.slip * r; thr = .55 * e(8.8, 10, s); el = 1 - 1.5 * e(1.0, 1.35, s) + .5 * e(2.4, 3.2, s) + .28 * g - .2 * l; rud = dir * (1 - 2 * e(.45, .95, s)) * (1 - e(2.5, 2.9, s)); fwd = Math.max(.07 * 46, ias * Math.cos(pitch * D2R)) * KT * e(1.8, 4.5, s) + 2 * (1 - e(1.8, 4.5, s)); if (s > 13) { end = i - 1; break; } lvl = s;
    }
    const h = hd * D2R; x += Math.sin(h) * fwd * dt; y += Math.cos(h) * fwd * dt; z += vs * FT / 60 * dt; const load = stopAt != null ? 1 + 1.7 * e(3.3, 5, t - stopAt) * (1 - e(7, 8.8, t - stopAt)) : 1 - .15 * e(4, 6, t);
    const put = { x, y, up: z, hdg: ((hd % 360) + 360) % 360, pitch, bank, ias, alt: FIELD_FT + z / FT, vs, gs: fwd / KT, nz: load, alpha, beta: 0, slip, turn: clamp(turn, -9, 9), rpm: 700 + thr * 1700, thr, elev: clamp(el, -1, 1), ail, rud: clamp(rud, -1, 1), flaps: 0, trk: ((hd % 360) + 360) % 360, gnd: 0, horn: alpha > 13 && alpha < 30 ? 1 : 0, stalled: alpha > 16 ? 1 : 0 }; for (const n of K) S[n][i] = put[n];
  }
  void lvl; v = 0; void v; delete M._; return track(S, end, M, { events: [], crashed: null, notes: [], wind: [0, 0], drawn: true });
}

export const DRAWN = { spinL: (o) => spin({ dir: -1, ...o }), spinR: (o) => spin({ dir: 1, ...o }) };

export const first = (h) => {
  const { off, land, glide } = h, FINAL = { p: [0, 0], hdg: 0 };
  const go = (o, u, k, { from }) => { u.bank = clamp(k.follow(FINAL, 1, .9, 15), -15, 15); if (k.since('go') < 0 && o.up / FT > from) { u.flaps = 30; glide(o, u, k, { aim: 150, ang: 3.1, kt: 65 }); return; } k.mark('go'); const g = k.since('go'); u.thr = 1; u.thrRate = 1.1; u.alt = u.fpm = u.spd = undefined; if (g < 2.2) { u.hold = undefined; u.pitch = Math.min(6, (k.mem.p = (k.mem.p ?? o.pitch) + 4.5 / 60)); u.pitchRate = 7; } else { k.mark('climb'); u.pitch = undefined; u.hold = g > 13 ? 74 : 62; u.about = 6; u.pitchRate = 4; } if (g > 1.2) { k.mark('flap20'); u.flaps = 20; } if (g > 11 && o.vs > 200) { k.mark('flap10'); u.flaps = 10; } if (g > 18 && o.ias > 65) { k.mark('flap0'); u.flaps = 0; } };
  return {
    // ---- the four basics
    level: () => ({ start: { ft: HI, hdg: 0, kias: 100 }, secs: 40, run(o, u) { u.alt = MSL(HI); u.spd = 100; u.bank = clamp(wrap(-o.hdg), -10, 10); } }),
    // one wing is a little low, and nobody looks: the airplane turns away
    levelDrift: () => ({ start: { ft: HI, hdg: 0, kias: 100 }, secs: 40, run(o, u, k) { u.alt = MSL(HI); u.spd = 100; u.rollRate = 2; u.bank = k.t < 3 ? 0 : 6; if (k.t > 3) k.mark('drift'); } }),
    // a normal turn: in with aileron and rudder together, 30 degrees of bank, out half the bank before the heading
    turn: ({ to = 90, bank = 30, left = false }) => ({ start: { ft: HI, hdg: 0, kias: 95 }, secs: 34, run(o, u, k) { u.alt = MSL(HI); u.spd = 95; u.rollRate = 10; const d = left ? -1 : 1; if (k.t < 3) { u.bank = 0; return; } k.mark('in'); const rest = ((to - o.hdg) * d + 720) % 360; if (k.since('out') < 0) { u.bank = d * bank; if (Math.abs(o.bank) > bank - 1.5) k.mark('steady'); if (k.t > 7 && rest < bank / 2) k.mark('out'); return; } u.bank = clamp(wrap(to - o.hdg) * .8, -8, 8); if (Math.abs(o.bank) < 1.5) k.mark('level'); } }),
    // the same roll without the feet: the nose first swings the wrong way
    turnNoFeet: () => ({ start: { ft: HI, hdg: 0, kias: 80 }, secs: 18, run(o, u, k) { u.alt = MSL(HI); u.spd = 80; if (k.t < 2) { u.bank = 0; k.mem.r = k.f.s.out.dr / 17.7 || 0; return; } k.mark('in'); u.rud = k.mem.r; u.ail = o.bank < 26 ? .85 : clamp((28 - o.bank) * .06, -.4, .4); } }),
    climb: ({ up = 500, about = 6 }) => ({ start: { ft: HI, hdg: 0, kias: 95 }, secs: 80, run(o, u, k) { u.bank = clamp(wrap(-o.hdg), -10, 10); const to = MSL(HI + up); if (k.t < 3) { u.alt = MSL(HI); u.spd = 95; return; } k.mark('nose'); if (k.t > 4.2) k.mark('power'); if (k.since('level') < 0) { u.alt = u.spd = undefined; u.thr = k.t > 4.2 ? 1 : undefined; if (k.t <= 4.2) u.spd = 95; u.hold = 80; u.about = about; u.pitchRate = 2.6; if (o.vs > 300) k.mark('up'); if (to - o.alt < o.vs * .10) k.mark('level'); return; } u.hold = undefined; u.alt = to; if (o.ias < 93 && k.since('cruise') < 0) u.thr = 1; else { k.mark('cruise'); u.thr = undefined; u.spd = 95; } } }),
    // full power, and no foot on the right pedal: the ball slides out, the nose swings to the left
    climbNoFoot: () => ({ start: { ft: HI, hdg: 0, kias: 90 }, secs: 26, run(o, u, k) { u.bank = 0; if (k.t < 2) { u.alt = MSL(HI); u.spd = 90; k.mem.r = k.f.s.out.dr / 17.7 || 0; return; } k.mark('power'); u.alt = u.spd = undefined; u.thr = 1; u.hold = 72; u.about = 7; u.rud = k.mem.r - .17 * Math.min(1, k.since('power') / 4); k.mem.i = clamp((k.mem.i || 0) - o.bank * .0012, -.5, .5); u.ail = clamp(-o.bank * .09 + k.mem.i, -.7, .7); } }),
    descend: () => ({ start: { ft: HI, hdg: 0, kias: 95 }, secs: 78, run(o, u, k) { u.bank = clamp(wrap(-o.hdg), -10, 10); const to = MSL(HI - 500); u.spd = 95; if (k.t < 3) { u.alt = MSL(HI); return; } k.mark('down'); if (k.since('level') < 0) { u.alt = undefined; u.fpm = -500; if (o.alt - to < Math.abs(o.vs) * .10 + 8) k.mark('level'); return; } u.fpm = undefined; u.alt = to; } }),
    // only pushing, with the power left in: it goes down, and the speed runs away
    pushDown: () => ({ start: { ft: HI + 700, hdg: 0, kias: 95 }, secs: 16, run(o, u, k) { u.bank = clamp(wrap(-o.hdg), -10, 10); if (k.t < 2) { u.alt = MSL(HI + 700); u.spd = 95; return; } k.mark('push'); u.alt = u.spd = undefined; u.thr = .62; u.pitch = -9; u.pitchRate = 3; if (o.ias > 126) k.stop(); } }),
    // the trim: the wheel is held, then the trim takes the pressure (the picture only shows the airplane staying as it is)
    slow80: () => ({ start: { ft: HI, hdg: 0, kias: 100 }, secs: 36, run(o, u, k) { u.alt = MSL(HI); u.spd = k.t < 3 ? 100 : 75; if (k.t > 3) k.mark('slow'); if (k.since('slow') > 0 && o.ias < 77) k.mark('there'); } }),
    // ---- on the ground
    taxi: () => ({ start: { ground: true, x: TAXI.x, y: TAXI.y0, hdg: 180, rpm: 800 }, secs: 150, run(o, u, k) { taxi(o, u, k, {}); } }),
    // ---- the takeoff
    offWind: ({ wind = 12, crab = true }) => ({ start: { ground: true, x: 0, y: 12, hdg: 0 }, wind: [290, wind], secs: 52, run(o, u, k) { off(o, u, k, { rotate: 57, kt: 74 }); if (o.onGround) { u.bank = undefined; u.ail = clamp(-.8 + o.ias * .010, -1, 0); u.elev = o.ias > 57 ? undefined : .02; return; } u.ail = undefined; if (!crab) { u.bank = clamp(wrap(-o.hdg) * 1.2, -8, 8); } else u.bank = clamp(k.follow(FINAL, .3, .9, 14), -14, 14); } }),
    // the nose is pulled up far too early: the airplane hops into the air and cannot stay there
    offEarly: () => ({ start: { ground: true, x: 0, y: 12, hdg: 0 }, lb: 2550, secs: 30, run(o, u, k) { u.alt = u.fpm = u.spd = undefined; u.steer = 0; u.bank = 0; u.flaps = 0; if (k.t < .8) { u.thr = 0; return; } k.mark('go'); u.thr = 1; u.thrRate = .45; if (o.ias < 38) { u.elev = .05; k.mem.p = 0; return; } k.mark('pull'); u.elev = undefined; k.mem.p = Math.min(12, (k.mem.p ?? 0) + 9 / 60); u.pitch = k.mem.p; u.pitchRate = 12; if (!o.onGround && o.up > .4) k.mark('off'); if (k.since('off') > 3.4) k.mark('sink'); } }),
    // full power without the right foot: the airplane runs off to the left
    offNoFoot: () => ({ start: { ground: true, x: 0, y: 12, hdg: 0 }, secs: 15, run(o, u, k) { u.alt = u.fpm = u.spd = undefined; u.bank = 0; u.elev = .02; u.rud = 0; u.steer = undefined; if (k.t < .8) { u.thr = 0; return; } k.mark('go'); u.thr = 1; u.thrRate = .45; if (Math.abs(o.x) > 10.5) { k.mark('edge'); if (k.since('edge') > .6) k.stop(); } } }),
    // ---- the pattern
    pattern: (c = {}) => ({ start: { ground: true, x: 0, y: 12, hdg: 0 }, wind: c.wind ? [c.from ?? 360, c.wind] : [0, 0], secs: 350, run(o, u, k) { pattern(o, u, k, h, c); } }),
    // ---- the landing
    finalHigh: () => ({ start: { ft: 520, x: 0, y: -1100, hdg: 0, kias: 65, flaps: 30, fpm: -400 }, secs: 12, run(o, u) { u.alt = undefined; u.fpm = -500; u.spd = 65; u.bank = 0; } }),
    finalLow: () => ({ start: { ft: 130, x: 0, y: -1100, hdg: 0, kias: 65, flaps: 30, fpm: -200 }, secs: 12, run(o, u) { u.alt = undefined; u.fpm = -150; u.spd = 65; u.bank = 0; } }),
    // too low and the power stays off: the pilot pulls instead, the airplane gets slow and sinks even faster
    stretch: ({ power = false, about = 0 }) => ({ start: { ft: 215, x: 0, y: -1000, hdg: 0, kias: 64, flaps: 30, fpm: -420 }, secs: power ? 60 : 34, run(o, u, k) { u.bank = clamp(k.follow(FINAL, 1, .9, 12), -12, 12); u.flaps = 30; u.alt = u.fpm = u.spd = undefined; if (k.t < 1.5) { u.fpm = -450; u.spd = 64; return; } if (power) { if (o.onGround && k.t > 5) { h.roll(o, u, k, { brake: .35, back: .3 }); return; } k.mark('power'); if (k.t < 8) { u.thr = .62; u.hold = 65; u.about = about; return; } land(o, u, k, { aim: 150, ang: 3.1, kt: 65, flaps: 30 }); return; } k.mark('pull'); u.thr = .12; u.thrRate = .6; k.mem.p = Math.min(15, (k.mem.p ?? o.pitch) + 1.55 / 60); u.pitch = k.mem.p; if (o.stallHorn) k.mark('horn'); if (o.up < 3) k.stop(); } }),
    goAround: ({ from = 60 }) => ({ start: { ft: 330, x: 0, y: -1700, hdg: 0, kias: 65, flaps: 30, fpm: -350 }, secs: 84, run(o, u, k) { go(o, u, k, { from }); } }),
    balloon: ({ how = 'save' }) => ({ start: { ft: 200, x: 0, y: -1000, hdg: 0, kias: 67, flaps: 30, fpm: -370 }, secs: 56, run(o, u, k) { ball(o, u, k, h, how); } }),
    bounce: ({ how = 'go' }) => ({ start: { ft: 200, x: 0, y: -1000, hdg: 0, kias: 68, flaps: 30, fpm: -370 }, secs: how === 'push' ? 40 : 56, run(o, u, k) { bounce(o, u, k, h, how); } }),
    // ---- slow flight: power back, the nose comes up little by little, flaps, then power again; at the end back to cruise
    slow: ({ out = true, kt = 54 }) => ({ start: { ft: HI, hdg: 0, kias: 90 }, secs: out ? 96 : 60, run(o, u, k) { u.alt = MSL(HI); u.maxFpm = 250; u.bank = clamp(wrap(-o.hdg), -8, 8); if (k.t < 3) { u.spd = 90; return; } k.mark('back'); if (k.since('out') < 0) { u.spd = Math.max(kt, 90 - (k.t - 3) * 1.6); if (o.ias < 84) u.flaps = 10; if (o.ias < 76) u.flaps = 20; if (o.ias < 68) u.flaps = 30; if (o.ias < 60) k.mark('power'); if (o.ias < 56.5) k.mark('slow'); if (out && k.since('slow') > 18) k.mark('out'); return; } u.spd = undefined; u.thr = o.ias > 84 ? undefined : 1; if (u.thr == null) u.spd = 88; const g = k.since('out'); u.flaps = g < 2 ? 30 : o.ias < 60 ? 20 : o.ias < 68 ? 10 : 0; } }),
    // too slow and still pulling: the horn, then the stall
    slowStall: () => ({ start: { ft: HI, hdg: 0, kias: 58, flaps: 30 }, secs: 26, run(o, u, k) { u.bank = 0; u.flaps = 30; if (k.t < 2) { u.alt = MSL(HI); u.spd = 57; return; } u.alt = undefined; u.spd = undefined; if (k.since('stall') < 0) { k.mark('pull'); u.thr = .32; k.mem.p = Math.min(24, (k.mem.p ?? o.pitch) + 1.5 / 60); u.pitch = k.mem.p; if (o.stallHorn) k.mark('horn'); if (o.alpha > 17) k.mark('stall'); return; } if (k.since('stall') < .8) return; u.thr = 1; u.pitch = k.since('stall') < 2.6 ? -7 : 5; u.pitchRate = 14; } }),
    // the horn, and the right answer: the nose a little down, a little more power
    slowHorn: () => ({ start: { ft: HI, hdg: 0, kias: 58, flaps: 30 }, secs: 26, run(o, u, k) { u.bank = 0; u.flaps = 30; if (k.t < 2) { u.alt = MSL(HI); u.spd = 57; return; } u.alt = undefined; if (k.since('horn') < 0) { u.spd = undefined; u.thr = .40; k.mem.p = Math.min(24, (k.mem.p ?? o.pitch) + 1.5 / 60); u.pitch = k.mem.p; if (o.stallHorn) k.mark('horn'); return; } if (k.since('horn') < .7) return; k.mark('save'); u.thr = .85; u.thrRate = 1; if (k.since('save') < 2.4) { u.pitch = k.mem.p - 5; u.pitchRate = 7; return; } k.mark('good'); u.pitch = undefined; u.thr = undefined; u.spd = 57; u.alt = MSL(HI); u.maxFpm = 250; } }),
    // ---- going down fast: power off, a turn of about 40 degrees, the nose down to 120 knots; level again before the altitude comes
    descent: ({ kt = 120, bank = 40, down = 1500, dir = -1 }) => ({ start: { ft: HI, hdg: 0, kias: 100 }, secs: 86, run(o, u, k) { const to = MSL(HI - down); u.spd = undefined; if (k.t < 3) { u.alt = MSL(HI); u.spd = 100; return; } k.mark('power'); u.alt = undefined; if (k.since('level') < 0) { u.thr = 0; u.thrRate = .9; if (k.t < 4.2) { u.alt = MSL(HI); return; } k.mark('bank'); u.rollRate = 14; u.bank = dir * bank; k.mark('nose'); u.hold = Math.min(kt, 98 + k.since('nose') * 2.6); u.about = -9; u.pitchRate = 5; if (o.ias > kt - 4) k.mark('fast'); if (o.alt - to < Math.abs(o.vs) * .10) k.mark('level'); return; } u.hold = undefined; u.bank = 0; u.rollRate = 18; if (k.since('level') < 1) { u.fpm = o.vs; return; } u.fpm = undefined; u.alt = to; u.maxFpm = 1800; u.pitchRate = 7; if (o.ias < 100) { k.mark('cruise'); u.thr = undefined; u.spd = 95; } else u.thr = 0; } }),
  };
};
