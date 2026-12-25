// The pilot of the flying exercises (Section 12). It flies the flight model of Test Yourself (../ty/fdm.js) with stick, rudder and
// power, the way the FAA's Airplane Flying Handbook describes each exercise. Plain JavaScript without three.js: the lessons, the
// videos and the tests all fly the same flights, and every flight comes out the same each time.
//
//   const f = fly({ start: { ft: 3000, hdg: 360, kias: 95 }, wind: [270, 15], secs: 60, run(o, u, k) { ... } });
//   f.at(12.5)  -> { x, y, up, hdg, pitch, bank, ias, ... } at that second        f.marks.rollin -> the second of k.mark('rollin')
//
// run() is called 60 times a second with o (what the airplane does), u (what the pilot wants) and k (helpers). What it can want:
//   bank (deg)        pitch (deg) | alt (ft) | fpm | hold (kt: the nose holds this airspeed) | elev (-1..1, the bare control)
//   thr (0..1) | spd (kt: the power holds this airspeed)       rud: 'auto' (ball in the middle) or -1..1       ail: bare aileron
//   flaps (deg), brake (0..1), steer (heading to hold on the runway)
import { createFDM, KT, FT, G0, D2R } from '../ty/fdm.js';

export { KT, FT, G0, D2R };
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), wrap = (a) => ((a % 360) + 540) % 360 - 180, HZ = 30, FIELD_FT = 1450;
const STEP = 1 / 240, KEYS = ['x', 'y', 'up', 'hdg', 'pitch', 'bank', 'ias', 'alt', 'vs', 'gs', 'nz', 'alpha', 'beta', 'slip', 'turn', 'rpm', 'thr', 'elev', 'ail', 'rud', 'flaps', 'trk', 'gnd', 'horn', 'stalled'];

// ---------------------------------------------------------------- the hands and feet: from what the pilot wants to the controls
export function makeHands(fdm) {
  const c = { elev: 0, ail: 0, rud: 0, throttle: .6, trim: 0, flaps: 0, brakeL: 0, brakeR: 0, park: false }, I = { p: 0, b: 0, h: 0, v: 0, s: 0, y: 0 }, L = { pitch: null, bank: 0 };
  const slew = (from, to, rate, dt) => from + clamp(to - from, -rate * dt, rate * dt);
  function hands(o, u, dt) {
    const w = fdm.s.w, q = clamp((95 / Math.max(o.cas, 35)) ** 2, .5, 4), rate = u.rollRate ?? 14;
    // the wings: the wanted bank is reached with a roll of some degrees a second
    if (u.ail != null) c.ail = clamp(u.ail, -1, 1);
    else { const d = (u.bank ?? 0) - L.bank; L.bank = slew(L.bank, u.bank ?? 0, Math.min(rate, 1 + Math.abs(d) * .9), dt); const e = L.bank - o.bank; if (Math.abs(d) < 6) I.b = clamp(I.b + e * dt * .03, -.35, .35); L.p = (L.p || 0) + (clamp((L.bank - (L.pb ?? L.bank)) / dt, -rate, rate) - (L.p || 0)) * Math.min(1, dt * 12); L.pb = L.bank; c.ail = clamp((e * .055 + (L.p - w[0] / D2R) * .018) * q + I.b, -1, 1); }
    // the nose
    if (u.elev != null) { c.elev = clamp(u.elev, -1, 1); L.pitch = o.pitch; }
    else {
      let want = u.pitch;
      if (want == null) {
        let fpm = u.fpm;
        if (u.hold != null) { const e = o.ias - u.hold; I.s = clamp(I.s + e * dt * .10, -14, 14); want = clamp(e * .55 + (o.ias - (I.li ?? o.ias)) / dt * .55 + I.s + (u.about ?? 0), -14, 18); }
        else { if (u.alt != null) fpm = clamp((u.alt - o.alt) * 7, -(u.maxFpm ?? 700), u.maxFpm ?? 700); const e = clamp((fpm ?? 0) - o.vs, -1500, 1500); I.v = clamp(I.v + e * dt * .0065, -14, 16); want = clamp(e * .0050 + I.v, -14, 20); }
      }
      I.li = o.ias; L.pitch = slew(L.pitch ?? o.pitch, want, u.pitchRate ?? 6, dt);
      const e = L.pitch - o.pitch; I.p = clamp(I.p + e * dt * .055 * q, -.9, .9);
      // (in a turn the nose has to be pulled around the circle too: that steady turn of the nose is not a mistake to be damped)
      const ph = clamp(o.bank, -70, 70) * D2R, qTurn = G0 / Math.max(o.tas * KT, 20) * Math.sin(ph) * Math.tan(ph) / D2R; c.elev = clamp((e * .050 - (w[1] / D2R - qTurn) * .028) * Math.sqrt(q) + I.p, -1, 1);
    }
    // the feet: the ball in the middle, or what the exercise asks for
    if (u.rud != null && u.rud !== 'auto') { c.rud = slew(c.rud, clamp(u.rud, -1, 1), u.rudRate ?? 1.2, dt); I.y = c.rud; }
    else if (o.onGround && u.steer != null) c.rud = clamp(wrap(u.steer - o.hdg) * .16 - o.turnRate * .05, -1, 1);
    else { const rT = G0 / Math.max(o.tas * KT, 20) * Math.sin(o.bank * D2R) * Math.cos(o.pitch * D2R) / D2R; I.y = clamp(I.y + o.slip * 1.6 * dt, -.8, .8); c.rud = slew(c.rud, clamp(I.y + o.slip * .9 + (rT - w[2] / D2R) * .035 * Math.sqrt(q), -1, 1), 3, dt); }
    // the power
    if (u.thr != null) c.throttle = slew(c.throttle, u.thr, u.thrRate ?? .7, dt), I.h = c.throttle;
    else if (u.spd != null) { const e = u.spd - o.ias; I.h = clamp(I.h + e * dt * .030, .05, 1); c.throttle = slew(c.throttle, clamp(I.h + e * .050, 0, 1), .8, dt); }
    c.flaps = u.flaps ?? c.flaps; c.brakeL = c.brakeR = u.brake || 0; return c;
  }
  hands.c = c; hands.I = I; hands.set = (o) => { L.pitch = o.pitch; L.bank = o.bank; I.li = o.ias; };
  return hands;
}

// ---------------------------------------------------------------- following a line over the ground: straight, or a circle
// returns the bank that keeps the airplane on it. The steeper bank with a tailwind and the shallower bank with a headwind come out by
// themselves, because the sideways pull a circle needs grows with the square of the groundspeed.
export function follow(o, line, k1 = .10, k2 = .62, max = 45) {
  const g = Math.max(o.gs * KT, 12), trk = o.trk; let e, dir, cur = 0;
  if (line.r) { const s = line.left ? -1 : 1, dx = o.x - line.c[0], dy = o.y - line.c[1], d = Math.hypot(dx, dy) || 1; e = -s * (d - line.r) * -1; dir = Math.atan2(dx, dy) / D2R + s * 90; cur = s / line.r; e = s * (d - line.r); e = -e; }
  else { const a = line.hdg * D2R, dx = o.x - line.p[0], dy = o.y - line.p[1]; e = dx * Math.cos(a) - dy * Math.sin(a); dir = line.hdg; }
  const lat = -clamp(e * k1 * .06, -2.2, 2.2) * 1.6 - k2 * Math.sin(clamp(wrap(trk - dir), -90, 90) * D2R) * g * .55, need = g * g * cur + lat;
  return clamp(Math.atan2(need, G0 * Math.max(.5, Math.cos(wrap(o.hdg - trk) * D2R))) / D2R, -max, max);
}

// ---------------------------------------------------------------- a flight
export function begin(sc) {
  const st = { x: 0, y: 0, ft: 1000, hdg: 0, kias: 90, flaps: 0, ...sc.start }, f = createFDM({ fieldFt: FIELD_FT, weightLb: sc.lb ?? 2300, surface: sc.surface, cgIn: sc.cg ?? 43 }); f.setWind(...(sc.wind || [0, 0]));
  const hands = makeHands(f), ground = st.ground, o = () => { const q = f.s.out; q.trk = q.gs > 2 ? Math.atan2(vx(), vy()) / D2R : q.hdg; q.up = q.z - f.P.cgY; q.alt = q.altFt; q.ft = q.agl / FT; return q; }; let lx = 0, ly = 0, vX = 0, vY = 0; const vx = () => vX, vy = () => vY;
  const track = () => { const p = f.s.pos; vX = (p[1] - lx) * 240; vY = (p[0] - ly) * 240; lx = p[1]; ly = p[0]; };
  if (ground) { f.reset({ x: st.x, y: st.y, hdg: st.hdg, rpm: st.rpm ?? 800, throttle: 0, flaps: st.flaps }); }
  else {   // settle: some seconds of steady flight, then the airplane is put where the exercise begins
    const z = st.ft * FT, w = sc.wind || [0, 0]; void w; f.reset({ x: 0, y: 0, z, hdg: st.hdg, kias: st.kias + 3, rpm: 2300, throttle: .6, flaps: st.flaps, alpha: .06, pitch: 3 });
    const alt = FIELD_FT + st.ft, u = { bank: st.bank || 0, flaps: st.flaps, ...(st.fpm != null ? { fpm: st.fpm } : { alt }), ...(st.thr != null ? { thr: st.thr } : { spd: st.kias }) }; hands.set(o()); lx = f.s.pos[1]; ly = f.s.pos[0];
    for (let i = 0; i < 240 * (st.settle ?? 20); i++) { if (i % 4 === 0) hands(o(), u, 4 * STEP); f.step(STEP, hands.c); track(); if (f.s.crashed) break; }
    f.s.pos[0] = st.y; f.s.pos[1] = st.x; if (st.fpm != null || st.bank) f.s.pos[2] = -z; lx = st.x - vX / 240; ly = st.y - vY / 240; f.step(1e-7, hands.c); vX = f.s.pos[1] - lx === 0 ? 0 : vX;
  }
  f.s.events.length = 0; f.s.t = 0; const evs = f.s.events; void evs; lx = f.s.pos[1]; ly = f.s.pos[0]; if (!ground) { lx -= vX / 240; ly -= vY / 240; }
  return { f, hands, o, advance(n, u) { for (let i = 0; i < n; i++) { if (i % 4 === 0) hands(o(), u, 4 * STEP); f.step(STEP, hands.c); track(); } return o(); } };
}

export function fly(sc) {
  const b = begin(sc), { f } = b, n = Math.round(sc.secs * HZ), S = {}, marks = {}, notes = []; for (const k of KEYS) S[k] = new Float32Array(n + 1);
  const u = { ...(sc.start?.ground ? { thr: 0 } : { alt: FIELD_FT + (sc.start?.ft ?? 1000), spd: sc.start?.kias ?? 90 }), bank: 0, flaps: sc.start?.flaps || 0 }, mem = {}; let t = 0, end = n;
  const k = { t: 0, mem, f, mark: (m) => { if (!(m in marks)) marks[m] = t; }, note: (s) => notes.push([t, s]), since: (m) => (m in marks ? t - marks[m] : -1), follow: (line, ...a) => follow(b.o(), line, ...a), stop: () => { end = Math.min(end, Math.ceil(t * HZ)); } };
  const put = (i) => { const o = b.o(), c = b.hands.c; S.x[i] = o.x; S.y[i] = o.y; S.up[i] = o.up; S.hdg[i] = o.hdg; S.pitch[i] = o.pitch; S.bank[i] = o.bank; S.ias[i] = o.ias; S.alt[i] = o.altFt; S.vs[i] = o.vs; S.gs[i] = o.gs; S.nz[i] = o.nz; S.alpha[i] = o.alpha; S.beta[i] = o.beta; S.slip[i] = o.slip; S.turn[i] = o.turnRate; S.rpm[i] = o.rpm; S.thr[i] = c.throttle; S.elev[i] = c.elev; S.ail[i] = c.ail; S.rud[i] = c.rud; S.flaps[i] = o.flaps; S.trk[i] = (o.trk + 360) % 360; S.gnd[i] = o.onGround ? 1 + (o.nose ? 1 : 0) : 0; S.horn[i] = o.stallHorn ? 1 : 0; S.stalled[i] = o.stalled ? 1 : 0; };
  put(0); for (let i = 1; i <= n; i++) { for (let j = 0; j < 2; j++) { k.t = t; if (sc.run) sc.run(b.o(), u, k); b.advance(4, u); t += 4 * STEP; } put(i); if (i >= end || f.s.crashed) { end = i; break; } }
  return track(S, end, marks, { events: f.s.events.slice(), crashed: f.s.crashed?.text || null, notes, wind: sc.wind || [0, 0] });
}
// a recorded flight, read at any second
export function track(S, end, marks, more = {}) {
  const ANG = new Set(['hdg', 'trk']), NEAR = new Set(['gnd', 'horn', 'stalled']);
  const at = (t) => { const f = clamp(t * HZ, 0, end), i = Math.min(end - 1, Math.floor(f)), u = f - i, r = {}; for (const k in S) { const a = S[k][Math.max(0, i)], b = S[k][Math.max(0, i) + 1] ?? a; r[k] = NEAR.has(k) ? (u < .5 ? a : b) : ANG.has(k) ? (a + wrap(b - a) * u + 360) % 360 : a + (b - a) * u; } r.t = t; return r; };
  const path = (t0 = 0, t1 = end / HZ, dt = .25) => { const P = []; for (let t = t0; t < t1; t += dt) { const q = at(t); P.push([q.x, q.y, q.up, q.bank, q.gs]); } const q = at(t1); P.push([q.x, q.y, q.up, q.bank, q.gs]); return P; };
  return { S, n: end, dur: end / HZ, marks, at, path, ...more, range: (k, t0 = 0, t1 = end / HZ) => { let a = 1e9, b = -1e9; for (let i = Math.floor(t0 * HZ); i <= Math.min(end, Math.ceil(t1 * HZ)); i++) { a = Math.min(a, S[k][i]); b = Math.max(b, S[k][i]); } return [a, b]; } };
}
