// Test Yourself: the Cessna 172S flight model. Plain JavaScript with no three.js, so the same code runs in the page and
// in node (check-ty.mjs measures it against the POH). Educational simulator: the forces are real in kind (lift, drag,
// side force, thrust, weight, wheel and brake forces, all from motion relative to the air or the ground), the numbers
// come from published data for this airplane family, and the simplifications are listed in docs/test-yourself-fdm.md.
//
// Sources for the numbers:
//  - Cessna 172S Information Manual (POH), Sections 1, 2, 4 and the Performance Specifications: dimensions, weights,
//    engine (Lycoming IO-360-L2A, 180 BHP at 2,700 RPM), propeller (McCauley fixed pitch, 76 in), control limits, speeds.
//  - JSBSim c172p model (aircraft/c172p/c172p.xml, JSBSim-Team on GitHub): lift, drag and moment tables, ground effect,
//    inertia, gear spring rates, control travel. The c172p is the 160 hp 172P; the airframe and wing are the same family.
//  - JSBSim prop_75in2f (engine/prop_75in2f.xml): the shape of a 75 in fixed-pitch propeller's curves, refitted to the POH (see PROP).
//  - UIUC "Cessna 172 linear model" (c172_aero.c): roll and yaw control power (aileron, rudder), used where the two disagree.
//
// Frames: world is NED (north, east, down) inside, metres; the page sees x east, y north, z up. The body frame is FRD
// (forward, right, down) with its origin at the centre of gravity. The 3D model's own frame is x forward, y up, z right,
// origin at the spinner tip at ground level (points below are given in that frame and converted once).

export const KT = 0.514444, FT = 0.3048, LB = 0.45359237, G0 = 9.80665, D2R = Math.PI / 180;
const ANC_K = 4e5, ANC_C = 2e4;   // a braked tyre standing still: N/m and N s/m per wheel
export let THR_P = 2.6, BRAKE = 1500; export const setBrake = (v) => { BRAKE = v; }; export const setThrP = (v) => { THR_P = v; };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
// table lookup, linear, clamped at the ends. t = [[x, y], ...] sorted by x
function tab(t, x) { if (x <= t[0][0]) return t[0][1]; const n = t.length - 1; if (x >= t[n][0]) return t[n][1]; let i = 1; while (t[i][0] < x) i++; const a = t[i - 1], b = t[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); }
// 2-D table: rows x, columns c; t = { x: [...], c: [...], v: [[...row...], ...] }
function tab2(t, x, c) {
  const xi = Math.max(0, Math.min(t.x.length - 2, t.x.findIndex((v, i) => i === t.x.length - 1 || t.x[i + 1] >= x))), ci = Math.max(0, Math.min(t.c.length - 2, t.c.findIndex((v, i) => i === t.c.length - 1 || t.c[i + 1] >= c)));
  const fx = clamp((x - t.x[xi]) / (t.x[xi + 1] - t.x[xi]), 0, 1), fc = clamp((c - t.c[ci]) / (t.c[ci + 1] - t.c[ci]), 0, 1);
  const a = lerp(t.v[xi][ci], t.v[xi][ci + 1], fc), b = lerp(t.v[xi + 1][ci], t.v[xi + 1][ci + 1], fc); return lerp(a, b, fx);
}

// ---------------------------------------------------------------- the airplane
export const C172 = {
  weightLb: 2550,                       // POH max takeoff and landing weight; the POH performance figures are at this weight
  S: 174 * FT * FT,                     // wing area 174 sq ft (POH)
  b: 36.083 * FT,                       // span 36 ft 1 in (POH)
  cbar: 4.9 * FT,                       // mean aerodynamic chord (JSBSim c172p)
  I: [948 * 1.35582, 1346 * 1.35582, 1967 * 1.35582],   // roll, pitch, yaw inertia, kg m2 (JSBSim c172p, slug ft2 converted)
  datumX: -1.52,                        // model x of the POH datum (front face of the firewall): the main wheels are 58.2 in behind it (JSBSim) at x = -3.00
  cgIn: 44.0,                           // centre of gravity, inches aft of the datum (POH range at 2,550 lb: 41.0 to 47.3)
  cgY: 1.20,                            // centre of gravity height above the ground, m (estimate)
  arpIn: 43.2, arpY: 1.78,              // aerodynamic reference point (JSBSim AERORP 43.2 in, 23 in above the CG)
  prop: { x: -0.15, y: 1.24, D: 76 * 0.0254, I: 2.8 },  // spinner centre; 76 in propeller (POH); engine and propeller inertia kg m2 (estimate)
  // wheels, model frame (x forward, y up, z right): where the tyre touches with the strut unloaded. The model's tyres touch y = 0
  // when the airplane sits at this weight, so the unloaded points are lower by the static deflection.
  wheels: [
    { id: 'L', x: -3.00, y: -0.0565, z: -1.265, k: 5400 * 14.5939, c: 3600, brake: 'L', steer: 0 },
    { id: 'R', x: -3.00, y: -0.0565, z: 1.265, k: 5400 * 14.5939, c: 3600, brake: 'R', steer: 0 },
    { id: 'N', x: -1.33, y: -0.093, z: 0, k: 1800 * 14.5939, c: 2600, brake: null, steer: 10 },   // nose wheel steering 10 deg each way through the rudder pedals (JSBSim max_steer)
  ],
  // parts that must never touch the ground. kind: scrape (tail tie-down: it can drag, it is still a mistake) or crash
  hard: [
    { id: 'tail', x: -7.55, y: 1.04, z: 0, kind: 'scrape', what: 'Tail strike: the tail tie-down ring touched the runway.' },
    { id: 'rudder', x: -8.25, y: 1.00, z: 0, kind: 'scrape', what: 'Tail strike: the bottom of the rudder touched the runway.' },
    { id: 'prop', x: -0.17, y: 0.36, z: 0, kind: 'crash', what: 'Propeller strike: the nose went down far enough for the propeller to hit the ground.' },
    { id: 'firewall', x: -1.60, y: 0.66, z: 0, kind: 'crash', what: 'The nose gear collapsed and the belly hit the ground.' },
    { id: 'tipL', x: -2.80, y: 2.04, z: -5.45, kind: 'crash', what: 'Wingtip strike: the left wingtip hit the ground.' },
    { id: 'tipR', x: -2.80, y: 2.04, z: 5.45, kind: 'crash', what: 'Wingtip strike: the right wingtip hit the ground.' },
  ],
  limits: { elevUp: 28, elevDown: 23, ailUp: 20, ailDown: 15, rudder: 17.7, flapRate: 4.5, trimUp: 14, trimDown: 8 },  // degrees (rig and POH-family travel); flaps degrees per second (about 7 s full travel, estimate)
  speeds: { vne: 163, vno: 129, vfe10: 110, vfe30: 85, va: 105, vs0: 48, vs1: 53 },  // KIAS/KCAS from the POH (Section 2 and specifications)
};

// ---------------------------------------------------------------- aerodynamic data (JSBSim c172p unless noted)
const A = {
  // lift: the c172p table, with the top of the curve raised 4 percent so the stall speeds match the 172S POH (53 KCAS clean, 48 with flaps 30)
  CLwbh: [[-0.09, -0.22, -0.22], [0, 0.25, 0.25], [0.09, 0.73, 0.73], [0.1, 0.83, 0.78], [0.12, 0.927, 0.79], [0.14, 1.036, 0.81], [0.16, 1.106, 0.82], [0.17, 1.162, 0.83], [0.19, 1.233, 0.85], [0.21, 1.3, 0.86], [0.24, 1.404, 0.88], [0.26, 1.498, 0.9], [0.28, 1.529, 0.92], [0.3, 1.487, 0.95], [0.32, 1.435, 0.99], [0.34, 1.352, 1.05], [0.36, 1.196, 1.15]],
  CLDf: [[0, 0], [10, 0.20], [20, 0.30], [30, 0.35]],
  CLde: 0.43, CLadot: 1.7, CLq: 3.9,
  CDo: 0.027,
  CDDf: [[0, 0], [10, 0.007], [20, 0.012], [30, 0.018]],
  CDwbh: { x: [-0.0873, -0.0698, -0.0524, -0.0349, -0.0175, 0, 0.0175, 0.0349, 0.0524, 0.0698, 0.0873, 0.1047, 0.1222, 0.1396, 0.1571, 0.1745, 0.1920, 0.2094, 0.2269, 0.2443, 0.2618, 0.2793, 0.2967, 0.3142, 0.3316, 0.3491], c: [0, 10, 20, 30],
    v: [[0.0041, 0, 0.0005, 0.0014], [0.0013, 0.0004, 0.0025, 0.0041], [0.0001, 0.0023, 0.0059, 0.0084], [0.0003, 0.0057, 0.0108, 0.0141], [0.0020, 0.0105, 0.0172, 0.0212], [0.0052, 0.0168, 0.0251, 0.0299], [0.0099, 0.0248, 0.0346, 0.0402], [0.0162, 0.0342, 0.0457, 0.0521], [0.0240, 0.0452, 0.0583, 0.0655], [0.0334, 0.0577, 0.0724, 0.0804], [0.0442, 0.0718, 0.0881, 0.0968], [0.0566, 0.0874, 0.1053, 0.1148], [0.0706, 0.1045, 0.1240, 0.1343], [0.0860, 0.1232, 0.1442, 0.1554], [0.0962, 0.1353, 0.1573, 0.1690], [0.1069, 0.1479, 0.1708, 0.1830], [0.1180, 0.1610, 0.1849, 0.1975], [0.1298, 0.1746, 0.1995, 0.2126], [0.1424, 0.1892, 0.2151, 0.2286], [0.1565, 0.2054, 0.2323, 0.2464], [0.1727, 0.2240, 0.2521, 0.2667], [0.1782, 0.2302, 0.2587, 0.2735], [0.1716, 0.2227, 0.2507, 0.2653], [0.1618, 0.2115, 0.2388, 0.2531], [0.1475, 0.1951, 0.2214, 0.2351], [0.1097, 0.1512, 0.1744, 0.1866]] },
  CDde: 0.06, CDbeta: 0.17,
  kCLge: [[0, 1.203], [0.1, 1.127], [0.15, 1.090], [0.2, 1.073], [0.3, 1.046], [0.4, 1.055], [0.5, 1.019], [0.6, 1.013], [0.7, 1.008], [0.8, 1.006], [0.9, 1.003], [1.0, 1.002], [1.1, 1.0]],
  kCDge: [[0, 0.48], [0.1, 0.515], [0.15, 0.629], [0.2, 0.709], [0.3, 0.815], [0.4, 0.882], [0.5, 0.928], [0.6, 0.962], [0.7, 0.988], [0.8, 1.0], [1.1, 1.0]],
  CYb: -0.393, CYdr: -0.187,            // per rad (c172p CYb table, flaps up); rudder right is positive here, so its side force is to the left
  CYp: [[0, -0.075, -0.161], [0.094, -0.145, -0.231]], CYr: [[0, 0.214, 0.162], [0.094, 0.267, 0.215]],
  Clb: -0.0923, Clp: -0.484, Clr: [[0, 0.0798, 0.1246], [0.094, 0.1869, 0.2317]],
  Clda: 0.13,                           // roll power: c172p 0.229, UIUC 0.178; both give 55-70 deg/s at 90 kt, more than pilots report for a 172. 0.13 gives about 40 (estimate)
  Cldr: -0.0147,
  Cmo: 0.10, Cma: -1.8, Cmq: -12.4, Cmadot: -7.27, Cmde: -1.122,
  Cmdf: [[0, 0], [10, -0.0654], [20, -0.0981], [30, -0.114]],
  Cnb: 0.0587, Cnp: -0.0278, Cnr: -0.0937,
  Cnda: -0.010,                         // adverse yaw from the ailerons (sign: right aileron input yaws the nose left)
  Cndr: 0.0657,                         // UIUC rudder power (right rudder, nose right)
  Cnrig: 0.0007,                        // the fin is rigged so the slipstream's yaw is cancelled near cruise (estimate)
  washElev: 0.40, washRud: 0.50,        // share of the propeller's slipstream that reaches the stabilizer and the fin (estimate from the slipstream width)
};
// propeller: thrust and power coefficients against advance ratio J = V / (n D). Fitted to four POH numbers at once (full-throttle
// static 2,300-2,400 RPM, the 960 ft short-field ground roll, 730 ft/min at Vy, 124 KTAS at 75% power at 8,500 ft), starting
// from the shape of JSBSim's 75 in fixed-pitch propeller. Peak efficiency about 0.85 near cruise.
const PROP = {
  CT: [[0, 0.0830], [0.1, 0.0830], [0.2, 0.0826], [0.3, 0.0822], [0.4, 0.0818], [0.5, 0.0815], [0.6, 0.0730], [0.7, 0.0580], [0.8, 0.0420], [0.9, 0.0265], [1.0, 0.0100], [1.1, -0.008], [1.2, -0.025], [1.6, -0.06]],
  CP: [[0, 0.0593], [0.1, 0.0600], [0.2, 0.0598], [0.3, 0.0590], [0.4, 0.0572], [0.5, 0.0545], [0.6, 0.0510], [0.7, 0.0468], [0.8, 0.0418], [0.9, 0.0360], [1.0, 0.0290], [1.1, 0.0210], [1.2, 0.0150], [1.6, 0.0150]],
};
// lift coefficient of wing, body and tail at any angle of attack (the c172p table, then a flat plate beyond it)
function clBasic(a, stalled) {
  const T = A.CLwbh;
  if (a >= -0.09 && a <= 0.36) { const col = stalled ? 2 : 1; let i = 1; while (T[i][0] < a) i++; const p = T[i - 1], q = T[i]; return p[col] + (q[col] - p[col]) * (a - p[0]) / (q[0] - p[0]); }
  const flat = 1.05 * Math.sin(2 * a);
  if (a > 0.36) return a < 0.6 ? lerp(1.15, 1.05 * Math.sin(1.2), (a - 0.36) / 0.24) : flat;
  if (a > -0.20) return -0.22 + (a + 0.09) * 5.3;                       // inverted, below the table: same slope down to about -0.8
  return a > -0.45 ? lerp(-0.803, 1.05 * Math.sin(-0.9), (a + 0.20) / -0.25) : flat;
}
function cdWing(a, flaps) {
  const lo = A.CDwbh.x[0], hi = A.CDwbh.x[A.CDwbh.x.length - 1];
  if (a >= lo && a <= hi) return tab2(A.CDwbh, a, flaps);
  const edge = a > hi ? hi : lo, s0 = Math.sin(edge), s = Math.sin(a);
  return tab2(A.CDwbh, edge, flaps) + 1.3 * (s * s - s0 * s0);
}
const tabAF = (t, a, flaps) => { const f = clamp(flaps / 30, 0, 1), aa = clamp(a, 0, 0.094) / 0.094; return lerp(lerp(t[0][1], t[0][2], f), lerp(t[1][1], t[1][2], f), aa); };

// ---------------------------------------------------------------- atmosphere (ISA)
export function atmos(hMsl, dT = 0) {
  const T = 288.15 - 0.0065 * hMsl + dT, p = 101325 * Math.pow(1 - 0.0065 * hMsl / 288.15, 5.25588), rho = p / (287.053 * T);
  return { T, p, rho, sigma: rho / 1.225 };
}

// ---------------------------------------------------------------- quaternion helpers (w, x, y, z), body to NED
function qFromEuler(psi, th, ph) {
  const cy = Math.cos(psi / 2), sy = Math.sin(psi / 2), cp = Math.cos(th / 2), sp = Math.sin(th / 2), cr = Math.cos(ph / 2), sr = Math.sin(ph / 2);
  return [cr * cp * cy + sr * sp * sy, sr * cp * cy - cr * sp * sy, cr * sp * cy + sr * cp * sy, cr * cp * sy - sr * sp * cy];
}
export function qMat(q, R) {
  const [w, x, y, z] = q;
  R[0] = 1 - 2 * (y * y + z * z); R[1] = 2 * (x * y - w * z); R[2] = 2 * (x * z + w * y);
  R[3] = 2 * (x * y + w * z); R[4] = 1 - 2 * (x * x + z * z); R[5] = 2 * (y * z - w * x);
  R[6] = 2 * (x * z - w * y); R[7] = 2 * (y * z + w * x); R[8] = 1 - 2 * (x * x + y * y); return R;
}
const toW = (R, v, o) => { o[0] = R[0] * v[0] + R[1] * v[1] + R[2] * v[2]; o[1] = R[3] * v[0] + R[4] * v[1] + R[5] * v[2]; o[2] = R[6] * v[0] + R[7] * v[1] + R[8] * v[2]; return o; };
const toB = (R, v, o) => { o[0] = R[0] * v[0] + R[3] * v[1] + R[6] * v[2]; o[1] = R[1] * v[0] + R[4] * v[1] + R[7] * v[2]; o[2] = R[2] * v[0] + R[5] * v[1] + R[8] * v[2]; return o; };
const cross = (a, b, o) => { const x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0]; o[0] = x; o[1] = y; o[2] = z; return o; };

// ---------------------------------------------------------------- the model
// opts: { fieldFt (field elevation, ft MSL), ground(e, n) -> m above the field, surface(e, n) -> 'paved' | 'grass',
//         obstacles: [{ x, y, w, d, h, id }] (boxes, metres, page frame), weightLb, cgIn, dT (ISA deviation, C) }
export function createFDM(opts = {}) {
  const P = C172, fieldM = (opts.fieldFt ?? 1450) * FT;
  const ground = opts.ground || (() => 0), surface = opts.surface || (() => 'paved'), obstacles = opts.obstacles || [];
  let mass = (opts.weightLb ?? P.weightLb) * LB;
  const cgX = P.datumX - (opts.cgIn ?? P.cgIn) * 0.0254;
  const mb = (x, y, z) => [x - cgX, z, -(y - P.cgY)];          // model frame point to body FRD, relative to the CG
  const arp = mb(P.datumX - P.arpIn * 0.0254, P.arpY, 0), propAt = mb(P.prop.x, P.prop.y, 0);
  const wheels = P.wheels.map((w) => ({ ...w, r: mb(w.x, w.y, w.z), comp: 0, N: 0, on: false, vlong: 0, skid: false }));
  const hard = P.hard.map((h) => ({ ...h, r: mb(h.x, h.y, h.z) }));
  const [Ixx, Iyy, Izz] = P.I;

  // state
  const s = {
    t: 0, pos: [0, 0, 0], v: [0, 0, 0], q: [1, 0, 0, 0], w: [0, 0, 0], omega: 0,     // pos NED (m), body velocity (m/s), attitude, body rates (rad/s), propeller rad/s
    flaps: 0, alphaPrev: 0, adot: 0, stalled: false, crashed: null, events: [], air: 0, gnd: 0, lastTd: null, hardSeen: {}, overspeed: {}, wind: { dir: 0, kt: 0, gust: 0 }, dT: opts.dT || 0,
    out: {},
  };
  const R = new Array(9).fill(0), tmp = [0, 0, 0], tmp2 = [0, 0, 0], F = [0, 0, 0], M = [0, 0, 0];

  function reset(init = {}) {
    // init: { x, y (page frame, m), z (m above the field; omit on the ground), hdg (deg), pitch, bank, kias, rpm, flaps }
    const hdg = (init.hdg || 0) * D2R, th = (init.pitch || 0) * D2R, ph = (init.bank || 0) * D2R;
    s.q = qFromEuler(hdg, th, ph); qMat(s.q, R);
    const onGround = init.z == null;
    const gz = ground(init.x || 0, init.y || 0);
    // on the ground: put the CG where the wheels just carry the weight (the struts at their static deflection)
    const h = onGround ? gz + P.cgY : gz + init.z;
    s.pos = [init.y || 0, init.x || 0, -h];
    const V = (init.kias || 0) * KT / Math.sqrt(atmos(fieldM + h).sigma);
    s.v = [V * Math.cos(init.alpha || 0), 0, V * Math.sin(init.alpha || 0)]; s.w = [0, 0, 0];
    s.omega = (init.rpm ?? 650) * Math.PI / 30; s.flaps = init.flaps || 0; s.t = 0; s.crashed = null; s.events = []; s.stalled = false; s.alphaPrev = init.alpha || 0; s.adot = 0;
    s.air = onGround ? 0 : 10; s.gnd = onGround ? 10 : 0; s.lastTd = null; s.hardSeen = {}; s.overspeed = {};
    for (const w of wheels) { w.comp = 0; w.N = 0; w.on = false; w.anc = null; }
    step(0, { throttle: init.throttle ?? 0, elev: 0, ail: 0, rud: 0, trim: init.trim || 0, flaps: s.flaps, brakeL: 0, brakeR: 0, park: false });
  }

  function event(kind, text, data) { s.evN = (s.evN || 0) + 1; const e = { n: s.evN, t: +s.t.toFixed(2), kind, text, ...data }; s.events.push(e); if (s.events.length > 60) s.events.shift(); return e; }

  // one fixed step of h seconds. c: { elev (-1 push .. +1 pull), ail (-1 left .. +1 right), rud (-1 .. +1 right), throttle 0..1,
  // trim (-1 nose down .. +1 nose up), flaps (target degrees), brakeL, brakeR (0..1), park (bool) }
  function step(h, c) {
    if (s.crashed) { s.out.frozen = true; return s.out; }
    const L = P.limits; qMat(s.q, R);
    const hMsl = fieldM - s.pos[2], at = atmos(hMsl, s.dT), rho = at.rho;
    // flaps move at their own speed toward the selected setting
    s.flaps += clamp(c.flaps - s.flaps, -L.flapRate * h, L.flapRate * h);
    // control surfaces: the yoke plus the trim's hands-off position for the elevator
    const trimDe = c.trim > 0 ? -c.trim * L.trimUp : -c.trim * L.trimDown;
    const yokeDe = c.elev > 0 ? -c.elev * L.elevUp : -c.elev * L.elevDown;
    const de = clamp(yokeDe + trimDe, -L.elevUp, L.elevDown) * D2R;            // + trailing edge down (nose down)
    const da = c.ail * (L.ailUp + L.ailDown) / 2 * D2R;                         // + right roll
    const dr = c.rud * L.rudder * D2R;                                          // + right rudder (nose right)

    // air-relative velocity in the body frame
    const wd = s.wind.dir * D2R, ws = (s.wind.kt + (s.wind.gust || 0)) * KT;
    tmp[0] = -ws * Math.cos(wd); tmp[1] = -ws * Math.sin(wd); tmp[2] = 0;       // wind blows from dir
    toB(R, tmp, tmp2); const u = s.v[0] - tmp2[0], v = s.v[1] - tmp2[1], w = s.v[2] - tmp2[2];
    const V = Math.hypot(u, v, w), alpha = Math.atan2(w, u), beta = V > 0.1 ? Math.asin(clamp(v / V, -1, 1)) : 0, qbar = 0.5 * rho * V * V;
    if (h > 0) { const ad = (alpha - s.alphaPrev) / h; s.adot += (clamp(ad, -2, 2) - s.adot) * Math.min(1, h * 25); s.alphaPrev = alpha; }
    if (alpha > 0.36) s.stalled = true; else if (alpha < 0.09) s.stalled = false;
    const [p, q, r] = s.w, Vr = Math.max(V, 3), cb2 = P.cbar / (2 * Vr), bb2 = P.b / (2 * Vr);

    // ground effect: height of the wing above the ground, in spans
    toW(R, arp, tmp); const hWing = -(s.pos[2] + tmp[2]) - ground(s.pos[1] + tmp[1], s.pos[0] + tmp[0]);
    const hb = clamp(hWing / P.b, 0, 1.1), kCL = tab(A.kCLge, hb), kCD = tab(A.kCDge, hb);

    // engine and propeller
    const n = Math.max(s.omega, 0) / (2 * Math.PI), D = P.prop.D, Jx = n > 0.5 ? clamp(Math.max(u, 0) / (n * D), 0, 1.6) : 0;
    const CT = tab(PROP.CT, Jx), CP = tab(PROP.CP, Jx);
    const thrust = CT * rho * n * n * D ** 4, Qprop = CP * rho * n * n * D ** 5 / (2 * Math.PI);
    const af = clamp((at.sigma - 0.12) / 0.88, 0, 1), Qwot = 474.7 * af;                    // 180 BHP at 2,700 RPM = 474.7 N m at full throttle, less with altitude
    const Qf = 40 + 0.08 * s.omega;                                                        // friction and pumping (estimate)
    const area = 0.00595 + (1 - 0.00595) * Math.pow(clamp(c.throttle, 0, 1), THR_P), mp = area / (area + 1.86e-4 * Math.max(s.omega, 1));   // manifold pressure / ambient
    // fire: the engine is burning fuel (the page's systems decide it from the key, the fuel and the mixture); without it
    // only friction acts. The starter motor (an estimate: about 120 N m at rest, none above about 380 RPM) cranks a
    // stopped engine near 250 RPM.
    const frac = clamp((mp - 0.2) / 0.75, 0, 1.06), fire = c.fire != null ? !!c.fire : (c.mixture == null || c.mixture > 0.1);
    // mag: running on one magneto during the run-up burns the charge a little less completely (an estimate tuned for a drop
    // of about 80 to 120 RPM at 1,800 RPM; the POH allows up to 150 on either magneto and 50 between them)
    const mag = c.mag == null ? 1 : c.mag;
    const Qeng = fire ? frac * (Qwot + Qf) * mag - Qf : -Qf * (s.omega > 1 ? 1 : 0);
    const Qst = c.starter ? Math.max(0, 120 * (1 - s.omega / 40)) : 0;
    if (h > 0) s.omega = Math.max(0, s.omega + (Qeng + Qst - Qprop) / P.prop.I * h);
    // slipstream: momentum theory gives the speed added behind the propeller; it reaches part of the tail
    const Adisc = Math.PI * D * D / 4, ua = Math.max(u, 0), vi = thrust > 0 ? -ua / 2 + Math.sqrt(ua * ua / 4 + thrust / (2 * rho * Adisc)) : 0;
    const qWash = 0.5 * rho * (ua + 2 * vi) ** 2, qE = qbar + A.washElev * Math.max(0, qWash - qbar), qR = qbar + A.washRud * Math.max(0, qWash - qbar);

    // aerodynamic coefficients
    const fl = s.flaps, sa = s.stalled;
    const stallBlend = clamp((alpha - 0.28) / 0.06, 0, 1);                                  // 0 below the stall angle, 1 well past it
    const flapLift = tab(A.CLDf, fl) * (alpha > 0.4 || alpha < -0.3 ? 0.3 : 1);
    const CL = kCL * (clBasic(alpha, sa) + flapLift) + (V > 2 ? cb2 * (A.CLadot * s.adot + A.CLq * q) : 0);
    const CD = kCD * (cdWing(alpha, fl) + tab(A.CDDf, fl)) + A.CDo + A.CDde * Math.abs(de) + A.CDbeta * Math.abs(beta);
    const CY = A.CYb * beta + bb2 * (tabAF(A.CYp, alpha, fl) * p + tabAF(A.CYr, alpha, fl) * r);
    const Cl = A.Clb * beta + bb2 * (A.Clp * (1 - 0.75 * stallBlend) * p + tabAF(A.Clr, alpha, fl) * r) + A.Clda * da * (1 - 0.4 * stallBlend)
      + stallBlend * 0.04 * clamp(beta * 8 + r * 2, -1, 1);                                 // past the stall a wing drops toward any sideslip or yaw (simplified)
    const Cm = A.Cmo + A.Cma * clamp(alpha, -0.35, 0.45) + cb2 * (A.Cmq * q + A.Cmadot * s.adot) + tab(A.Cmdf, fl);
    const Cn = A.Cnb * beta + bb2 * (A.Cnp * p + A.Cnr * r) + A.Cnda * da + A.Cnrig;

    // forces in the body frame (N), moments about the CG (N m)
    const ca = Math.cos(alpha), sna = Math.sin(alpha), cbt = Math.cos(beta), sbt = Math.sin(beta);
    const Lf = qbar * P.S * CL, Df = qbar * P.S * CD, Yf = qbar * P.S * CY;
    F[0] = Lf * sna - Df * ca * cbt; F[1] = Yf - Df * sbt; F[2] = -Lf * ca - Df * sna * cbt;
    // elevator and rudder: the tail's own force at its own dynamic pressure (free stream plus slipstream)
    const elevLift = qE * P.S * A.CLde * de, rudSide = qR * P.S * A.CYdr * dr;
    F[2] -= elevLift; F[1] += rudSide;
    M[0] = qbar * P.S * P.b * Cl + qR * P.S * P.b * A.Cldr * dr;
    M[1] = qbar * P.S * P.cbar * Cm + qE * P.S * P.cbar * A.Cmde * de;
    M[2] = qbar * P.S * P.b * Cn + qR * P.S * P.b * A.Cndr * dr;
    // the aerodynamic force acts at the reference point, not the CG
    const aeroF = [F[0], F[1], F[2]]; cross(arp, aeroF, tmp); M[0] += tmp[0]; M[1] += tmp[1]; M[2] += tmp[2];
    // thrust along the propeller axis, its torque reaction (rolls left; three quarters assumed rigged out by the wing incidence), the slipstream's twist and P-factor on the fin (yaws left), gyroscopic moment
    F[0] += thrust; cross(propAt, [thrust, 0, 0], tmp); M[0] += tmp[0] - 0.25 * Qprop; M[1] += tmp[1]; M[2] += tmp[2] - thrust * (0.15 + 0.8 * clamp(alpha, 0, 0.3));
    const hp = P.prop.I * 0.8 * s.omega; M[1] -= r * hp; M[2] += q * hp;   // gyroscopic: -omega x h, with h along +x (the propeller turns clockwise seen from the seat)
    // weight
    tmp[0] = 0; tmp[1] = 0; tmp[2] = mass * G0; toB(R, tmp, tmp2); F[0] += tmp2[0]; F[1] += tmp2[1]; F[2] += tmp2[2];

    // ---- wheels: springs and dampers, steering, rolling resistance, brakes, sideways grip
    let onAny = false, onMain = 0, nosedown = false;
    const down = [R[6], R[7], R[8]];          // world down expressed in body axes (row 3 of R)
    const brk = { L: Math.max(c.brakeL || 0, c.park ? 1 : 0), R: Math.max(c.brakeR || 0, c.park ? 1 : 0) };
    for (const wh of wheels) {
      toW(R, wh.r, tmp); const ex = s.pos[1] + tmp[1], ny = s.pos[0] + tmp[0], hz = -(s.pos[2] + tmp[2]) - ground(ex, ny);
      wh.comp = -hz; const was = wh.on; wh.on = hz < 0;
      if (!wh.on) { wh.N = 0; wh.anc = null; continue; }
      onAny = true; if (wh.id !== 'N') onMain++; else nosedown = true;
      // contact point velocity, world frame
      cross(s.w, wh.r, tmp2); const vb = [s.v[0] + tmp2[0], s.v[1] + tmp2[1], s.v[2] + tmp2[2]]; const vw = toW(R, vb, [0, 0, 0]);
      const N = Math.max(0, wh.k * wh.comp + wh.c * vw[2]); wh.N = N;                       // vw[2] > 0 is moving down
      if (!was && wh.id !== 'N' && s.air > 1.5 && !s.lastTdPending) { s.lastTdPending = { sink: vw[2], t: s.t }; }
      // wheel heading on the ground: body forward turned by the nose wheel steering
      const st = wh.steer ? clamp(c.rud, -1, 1) * wh.steer * D2R : 0;
      const fb = [Math.cos(st), Math.sin(st), 0]; const fw = toW(R, fb, [0, 0, 0]); fw[2] = 0; const fl2 = Math.hypot(fw[0], fw[1]) || 1; fw[0] /= fl2; fw[1] /= fl2;
      const rt = [-fw[1], fw[0]];               // right of the wheel, on the ground (down x forward)
      const vlong = vw[0] * fw[0] + vw[1] * fw[1], vlat = vw[0] * rt[0] + vw[1] * rt[1]; wh.vlong = vlong;
      const paved = surface(ex, ny) === 'paved', mu = paved ? 0.8 : 0.55, mur = paved ? 0.02 : 0.055;
      // rolling resistance and brakes oppose rolling; near zero speed they act like a stiff damper so the airplane can stand still
      const bIn = wh.brake ? brk[wh.brake] : 0, bMax = BRAKE * bIn;                          // brake force per main wheel at full pedal (fitted to the POH landing roll)
      const fRoll = mur * N + Math.min(bMax, mu * N);
      let Fl = -clamp(vlong / 0.06, -1, 1) * fRoll;
      wh.skid = bMax > mu * N && Math.abs(vlong) > 1;
      // sideways grip: force grows with the slip angle and saturates; at walking pace it is a firm damper (no skating)
      const muLat = mu;
      const slip = vlat / Math.max(Math.abs(vlong), 0.8);
      let Fs = -clamp(slip / 0.08, -1, 1) * muLat * N;
      const lim = Math.sqrt(Math.max(0, (mu * N) ** 2 - Fl * Fl)); Fs = clamp(Fs, -lim, lim);
      // standing on the brakes, the tyre holds its spot (static friction): the brakes hold run-up power and a parked airplane
      // does not creep or turn in the wind. The spot lets go when the brake is released or the force needed is more than the tyre holds.
      if (!(wh.brake && bIn >= 0.5)) wh.anc = null;
      else if (!wh.anc && Math.hypot(vw[0], vw[1]) < 0.05) wh.anc = [ny, ex];
      if (wh.anc) {
        const fa0 = -ANC_K * (ny - wh.anc[0]) - ANC_C * vw[0], fa1 = -ANC_K * (ex - wh.anc[1]) - ANC_C * vw[1];
        const al = fa0 * fw[0] + fa1 * fw[1], as = fa0 * rt[0] + fa1 * rt[1];
        if (Math.abs(al) <= fRoll && Math.hypot(al, as) <= mu * N) { Fl = al; Fs = as; } else wh.anc = null;
      }
      // world force on the airplane: normal up, longitudinal along the wheel, lateral to its right
      const Fw = [Fl * fw[0] + Fs * rt[0], Fl * fw[1] + Fs * rt[1], -N];
      const Fb = toB(R, Fw, [0, 0, 0]); F[0] += Fb[0]; F[1] += Fb[1]; F[2] += Fb[2];
      cross(wh.r, Fb, tmp2); M[0] += tmp2[0]; M[1] += tmp2[1]; M[2] += tmp2[2];
      if (wh.comp > 0.30 && !s.crashed) s.crashed = event('crash', wh.id === 'N' ? 'The nose gear collapsed: the nose wheel hit far too hard.' : 'The landing gear collapsed: the airplane hit the ground far too hard.');
    }
    // ---- parts that must not touch: a scrape is drawn as a stiff skid; the rest end the flight
    for (const hp2 of hard) {
      toW(R, hp2.r, tmp); const ex = s.pos[1] + tmp[1], ny = s.pos[0] + tmp[0], hz = -(s.pos[2] + tmp[2]) - ground(ex, ny);
      if (hz >= 0) continue;
      if (hp2.kind === 'crash') { if (!s.crashed) s.crashed = event('crash', hp2.what); continue; }
      cross(s.w, hp2.r, tmp2); const vw = toW(R, [s.v[0] + tmp2[0], s.v[1] + tmp2[1], s.v[2] + tmp2[2]], [0, 0, 0]);
      const N = Math.max(0, 300000 * -hz + 20000 * vw[2]), sp = Math.hypot(vw[0], vw[1]) || 1;
      const Fw = [-0.4 * N * vw[0] / sp, -0.4 * N * vw[1] / sp, -N]; const Fb = toB(R, Fw, [0, 0, 0]); F[0] += Fb[0]; F[1] += Fb[1]; F[2] += Fb[2]; cross(hp2.r, Fb, tmp2); M[0] += tmp2[0]; M[1] += tmp2[1]; M[2] += tmp2[2];
      if (!s.hardSeen[hp2.id] || s.t - s.hardSeen[hp2.id] > 3) event('strike', hp2.what, { part: hp2.id }); s.hardSeen[hp2.id] = s.t;
    }
    // buildings and the far ground
    { const ex = s.pos[1], ny = s.pos[0], hz = -s.pos[2];
      for (const o of obstacles) if (Math.abs(ex - o.x) < o.w / 2 + 4 && Math.abs(ny - o.y) < o.d / 2 + 4 && hz < o.h + 1) { if (!s.crashed) s.crashed = event('crash', `The airplane hit the ${o.name || o.id}.`); }
    }

    // ---- integrate (semi-implicit Euler: velocities first, then position and attitude with the new velocities)
    if (h > 0 && !s.crashed) {
      cross(s.w, s.v, tmp);
      for (let i = 0; i < 3; i++) s.v[i] += (F[i] / mass - tmp[i]) * h;
      const Iw = [Ixx * p, Iyy * q, Izz * r]; cross(s.w, Iw, tmp);
      s.w[0] += (M[0] - tmp[0]) / Ixx * h; s.w[1] += (M[1] - tmp[1]) / Iyy * h; s.w[2] += (M[2] - tmp[2]) / Izz * h;
      toW(R, s.v, tmp); for (let i = 0; i < 3; i++) s.pos[i] += tmp[i] * h;
      const [qw, qx, qy, qz] = s.q, [pp, qq, rr] = s.w;
      s.q[0] += 0.5 * (-qx * pp - qy * qq - qz * rr) * h; s.q[1] += 0.5 * (qw * pp + qy * rr - qz * qq) * h;
      s.q[2] += 0.5 * (qw * qq + qz * pp - qx * rr) * h; s.q[3] += 0.5 * (qw * rr + qx * qq - qy * pp) * h;
      const nq = Math.hypot(...s.q); for (let i = 0; i < 4; i++) s.q[i] /= nq;
      s.t += h;
      if (onAny) { s.gnd += h; if (onMain) s.air = 0; } else { s.air += h; s.gnd = 0; }
    }

    // ---- what the pilot sees and the instruments show
    const o = s.out, R2 = qMat(s.q, R);
    const th = Math.asin(clamp(-R2[6], -1, 1)), ph = Math.atan2(R2[7], R2[8]), psi = Math.atan2(R2[3], R2[0]);
    const vw = toW(R2, s.v, [0, 0, 0]); const gs = Math.hypot(vw[0], vw[1]);
    // specific force along the wings (what the slip ball feels) and the load factor
    tmp[0] = 0; tmp[1] = 0; tmp[2] = mass * G0; toB(R2, tmp, tmp2);
    const sfy = (F[1] - tmp2[1]) / mass, sfz = (F[2] - tmp2[2]) / mass;
    // the pitot tube feels the air coming at the nose (forward and up-down parts of the airflow): a wind from the side or from
    // behind does not show on the airspeed indicator. The pitot's own angle error near the stall is inside the fitted error below.
    const casKt = u > 0 ? Math.sqrt(rho * (u * u + w * w) / 1.225) / KT : 0;
    // the airspeed indicator reads low near the stall: fitted to the POH's two pairs (flaps up 48 KIAS = 53 KCAS, flaps 30 40 KIAS = 48 KCAS),
    // fading to no error at 75 knots (an assumption between those points)
    const errStall = 5 + 3 * clamp(s.flaps / 30, 0, 1), vsCas = 53 - 5 * clamp(s.flaps / 30, 0, 1);
    const kias = casKt - errStall * clamp((75 - casKt) / (75 - vsCas), 0, 1) * clamp(casKt / 30, 0, 1);
    Object.assign(o, {
      t: s.t, x: s.pos[1], y: s.pos[0], z: -s.pos[2], agl: -s.pos[2] - ground(s.pos[1], s.pos[0]), altFt: hMsl / FT,
      hdg: ((psi / D2R) + 360) % 360, pitch: th / D2R, bank: ph / D2R, q: s.q.slice(),
      ias: kias, cas: casKt, tas: V / KT, gs: gs / KT, vs: -vw[2] / FT * 60, alpha: alpha / D2R, beta: beta / D2R, aoaWing: alpha / D2R,
      rpm: s.omega * 30 / Math.PI, thrust, torque: Qprop, bhp: Math.max(0, Qeng) * s.omega / 745.7, mp: mp * at.p / 3386.39, flaps: s.flaps, de: de / D2R, da: da / D2R, dr: dr / D2R,
      onGround: onAny, mains: onMain, nose: nosedown, slip: -sfy / G0, nz: -sfz / G0, turnRate: (R2[8] !== 0 ? (s.w[2] * Math.cos(ph) + s.w[1] * Math.sin(ph)) / Math.cos(th) : 0) / D2R,
      stallHorn: alpha > 0.20 && V > 15,
      stalled: s.stalled || stallBlend > 0.3, rho, sigma: at.sigma, wheels: wheels.map((w) => ({ id: w.id, on: w.on, N: w.N, comp: w.comp, skid: w.skid, vlong: w.vlong })),
      cl: CL, cd: CD, events: s.events, crashed: s.crashed,
    });
    // touchdown report: sink rate when the first main wheel touches after flight, then what followed (bounce, nose first)
    if (s.lastTdPending && s.t - s.lastTdPending.t > 0) {
      const td = s.lastTdPending; s.lastTdPending = null;
      const fpm = td.sink / FT * 60, kind = fpm < 240 ? 'gentle' : fpm < 480 ? 'normal' : fpm < 720 ? 'firm' : 'hard';
      s.lastTd = { t: s.t, fpm, kind, ias: kias, pitch: th / D2R, bank: ph / D2R, x: s.pos[1], y: s.pos[0], hdg: o.hdg, noseFirst: nosedown && onMain === 0, bounce: false, beta: beta / D2R };
      event('touchdown', `Touchdown at ${Math.round(fpm)} feet per minute down (${kind}), ${Math.round(kias)} knots.`, { td: s.lastTd });
      if (fpm >= 720) event('hard', 'Hard landing: the gear took more than it should. A real airplane would need an inspection.');
    }
    if (nosedown && !onMain && s.air > 1 && !s.noseWarn) { s.noseWarn = true; event('nosefirst', 'The nose wheel touched first. Hold the nose up so the main wheels land first.'); }
    if (onMain) s.noseWarn = false;
    if (s.lastTd && !s.lastTd.bounce && !onAny && s.t - s.lastTd.t < 6 && o.agl > P.cgY + 0.35) { s.lastTd.bounce = true; event('bounce', 'The airplane bounced back into the air.'); }
    // limits
    const ov = (k, cond, text) => { if (cond && !s.overspeed[k]) { s.overspeed[k] = true; event('limit', text); } else if (!cond) s.overspeed[k] = false; };
    ov('vne', casKt > P.speeds.vne, 'Above the never-exceed speed (163 knots).');
    ov('vfe', (s.flaps > 10.5 && casKt > P.speeds.vfe30) || (s.flaps > 0.5 && casKt > P.speeds.vfe10), 'Flaps out above their limit speed (10 degrees: 110 knots; more than 10: 85 knots).');
    ov('rpm', o.rpm > 2700, 'Engine above the 2,700 RPM red line.');
    ov('stall', o.stalled && !onAny, 'Stall: the wing passed its critical angle of attack. Lower the nose, then add power.');
    return o;
  }

  // fixed timestep runner: call with the frame's real time; it takes as many fixed steps as fit, the rest waits for next frame
  const H = 1 / 240; let acc = 0;
  function advance(frameDt, controlsAt, maxCatch = 0.25) {
    acc += Math.min(frameDt, maxCatch); let n = 0;
    while (acc >= H) { const c = controlsAt(H); step(H, c); acc -= H; n++; }
    return n;
  }
  const setWind = (dir, kt, gust = 0) => { s.wind.dir = dir; s.wind.kt = kt; s.wind.gust = gust; };
  const setMass = (lb) => { mass = lb * LB; };
  return { s, reset, step, advance, H, setWind, setMass, wheels, P, cgX, mb, out: () => s.out, get mass() { return mass; } };
}
