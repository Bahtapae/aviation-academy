// The flight sequence engine. A flight is a list of legs flown one after another; each leg says how far or how long
// it lasts and where the speed, height, heading and power end up. The engine integrates the whole flight once and
// can then give the airplane's exact state at any moment of flight time: nothing is simulated frame by frame, so
// freezing the flight is just holding the clock, and resuming picks up from exactly the same state.
//
// The sequence knows nothing about lessons. It only names its phases and "moments" (hold short, 300 ft in the
// climb, rolling out on final ...). A lesson attaches its checkpoints to those names, or to a time within a phase.
//
// Leg fields (all optional except id and one of dist/dur):
//   id, phase          name of the leg and the phase it belongs to
//   dist | dur         metres along the ground, or seconds
//   v                  speed at the end of the leg, knots (it starts at the previous leg's end speed)
//   turn, radius       heading change in degrees (+ right). On the ground give a radius: dist = angle x radius
//   alt, altEase       height above the airfield at the end, feet; 'in' or 'out' to ease into or out of a climb or descent
//   pitch, pitch0      nose attitude at the end (and start), degrees, where it is flown by hand (rotation, flare)
//   rpm, flaps         engine speed at the end; flap setting from the start of the leg
//   ground             true while the wheels are on the ground
//   moments            { name: seconds from the start of the leg | 'end' }
const KT = 0.514444, FT = 0.3048, D = Math.PI / 180;
const sstep = (u) => u * u * (3 - 2 * u);
const lerp = (a, b, u) => a + (b - a) * u;

export function buildFlight(plan) {
  const H = 0.02, S = [];   // samples every 20 ms: [x, z, hdg(deg), alt(m), v(m/s), pitch(deg|NaN), rpm, flaps, ground, vs(m/s)]
  let x = plan.start.x, z = plan.start.z, hdg = plan.start.hdg, alt = 0, v = 0, rpm = plan.start.rpm ?? 1000, pitch = NaN, t = 0;
  const legs = [], moments = {}, phases = [];
  const dirOf = (h) => { const a = (h - plan.axis) * D; return [Math.cos(a), Math.sin(a)]; };
  for (const L of plan.legs) {
    const v0 = v, v1 = L.v !== undefined ? L.v * KT : v, turn = L.turn || 0;
    const dist = L.dist ?? (L.radius ? Math.abs(turn) * D * L.radius : null);
    const dur = L.dur ?? (2 * dist) / (v0 + v1);
    if (!(dur > 0) || !isFinite(dur)) throw new Error(`leg ${L.id}: needs a duration, or a distance with some speed`);
    const alt0 = alt, alt1 = L.alt !== undefined ? L.alt * FT : alt, rpm0 = rpm, rpm1 = L.rpm ?? rpm, h0 = hdg, p0 = pitch, p1 = L.pitch;
    const n = Math.max(1, Math.round(dur / H)), leg = { ...L, t0: t, t1: t + n * H, dur: n * H }; legs.push(leg);
    if (!phases.length || phases[phases.length - 1].id !== L.phase) phases.push({ id: L.phase, t0: t, t1: t }); phases[phases.length - 1].t1 = leg.t1;
    for (const [name, at] of Object.entries(L.moments || {})) moments[name] = at === 'end' ? leg.t1 : t + at;
    // the distance covered at fraction u of the leg, with speed eased from v0 to v1
    const sAt = (u) => n * H * (v0 * u + (v1 - v0) * (u * u * u - (u * u * u * u) / 2)), total = sAt(1);
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, q = L.ground && total > 0 ? sAt(u) / total : u, ds = sAt((i + 1) / n) - sAt(i / n);
      // on the ground the heading follows the distance travelled (a steady arc); in the air the turn eases in and out
      hdg = h0 + turn * (L.ground ? q : ease(u, Math.min(0.3, 2.5 / (n * H))));
      const [dx, dz] = dirOf(hdg); x += dx * ds; z += dz * ds;
      alt = lerp(alt0, alt1, L.altEase === 'out' ? 1 - (1 - u) * (1 - u) : L.altEase === 'in' ? u * u : u); v = lerp(v0, v1, sstep(u)); rpm = lerp(rpm0, rpm1, sstep(Math.min(1, u * 2.5)));
      pitch = p1 !== undefined ? lerp(L.pitch0 ?? (isNaN(p0) ? 0 : p0), p1, sstep(u)) : NaN;
      S.push([x, z, hdg, alt, v, pitch, rpm, L.flaps ?? (S.length ? S[S.length - 1][7] : 0), L.ground ? 1 : 0, 0]);
    }
    hdg = h0 + turn; alt = alt1; v = v1; rpm = rpm1; pitch = p1 !== undefined ? p1 : NaN; t = leg.t1;
  }
  const N = S.length, duration = N * H;
  // vertical speed, bank from the rate of turn, and pitch from the flight path where it isn't flown by hand
  const hdgRate = new Float32Array(N), bank = new Float32Array(N), pit = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const a = S[Math.max(0, i - 1)], b = S[Math.min(N - 1, i + 1)], dt = (Math.min(N - 1, i + 1) - Math.max(0, i - 1)) * H;
    S[i][9] = (b[3] - a[3]) / dt; hdgRate[i] = (b[2] - a[2]) / dt;
    const s = S[i], kt = s[4] / KT;
    bank[i] = s[8] ? 0 : Math.atan((s[4] * hdgRate[i] * D) / 9.81) / D;
    const path = s[4] > 5 ? Math.asin(Math.max(-0.5, Math.min(0.5, s[9] / s[4]))) / D : 0;
    const aoa = s[8] ? 0 : Math.max(-1, Math.min(11, -1 + 4.5 * (75 / Math.max(kt, 45)) ** 2 - (s[7] / 30) * 5));
    pit[i] = isNaN(s[5]) ? path + aoa : s[5];
  }
  const smooth = (arr, secs) => { const w = Math.round(secs / H), out = new Float32Array(N); let acc = 0; for (let i = 0; i < N + w; i++) { if (i < N) acc += arr[i]; if (i >= 2 * w + 1) acc -= arr[i - 2 * w - 1]; const c = i - w; if (c >= 0 && c < N) out[c] = acc / (Math.min(N - 1, c + w) - Math.max(0, c - w) + 1); } return out; };
  const bankS = smooth(bank, 0.9), pitS = smooth(pit, 0.8), vsS = smooth(Float32Array.from(S, (s) => s[9]), 0.6), rateS = smooth(hdgRate, 0.9);

  // the airplane's state at flight time t (seconds), interpolated between samples
  function sample(time) {
    const f = Math.max(0, Math.min(N - 1.0001, time / H - 0.5)), i = Math.floor(f), u = f - i, a = S[i], b = S[Math.min(N - 1, i + 1)], L = (k) => lerp(a[k], b[k], u), A = (arr) => lerp(arr[i], arr[Math.min(N - 1, i + 1)], u);
    const leg = legs.find((l) => time < l.t1) || legs[legs.length - 1];
    return { t: time, x: L(0), z: L(1), hdg: L(2), alt: L(3), v: L(4), pitch: A(pitS), bank: A(bankS), turn: A(rateS), vs: A(vsS), rpm: L(6), flaps: a[7], ground: a[8] === 1, leg: leg.id, phase: leg.phase,
      ias: L(4) / KT, altFt: L(3) / FT, vsFpm: (A(vsS) / FT) * 60 };
  }
  const phaseOf = (time) => (phases.find((p) => time < p.t1) || phases[phases.length - 1]).id;
  // where a lesson's "at" lands on the clock: a moment name, { moment, after }, or { phase, time }
  function resolve(at) {
    if (typeof at === 'string') at = { moment: at };
    if (at.moment !== undefined) { if (!(at.moment in moments)) throw new Error('unknown moment ' + at.moment); return moments[at.moment] + (at.after || 0); }
    const p = phases.find((ph) => ph.id === at.phase); if (!p) throw new Error('unknown phase ' + at.phase);
    return Math.min(p.t1, p.t0 + (at.time || 0));
  }
  return { plan, duration, legs, phases, moments, sample, phaseOf, resolve, dirOf, H };
}
// an ease with constant rate in the middle and smooth ends (a = the fraction spent rolling in, and out)
function ease(q, a) { const k = 1 / (2 * a * (1 - a)); return q < a ? q * q * k : q > 1 - a ? 1 - (1 - q) * (1 - q) * k : (q - a / 2) / (1 - a); }
