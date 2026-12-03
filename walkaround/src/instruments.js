import * as THREE from 'three';
import { canvasTex, deg } from './util.js';

// Instrument faces for the Cessna 172S analog panel (1998-2004, the airplane in the 172S POH Section 7, Figure 7-2).
// Colour arcs and red lines follow the POH Section 2 instrument markings:
//   airspeed  white 40-85, green 48-129, yellow 129-163, red line 163 KIAS
//   tachometer green 2100-2700, red line 2700 RPM
//   oil temperature green 100-245, red line 245 F; oil pressure red 20, green 50-90, red 115 PSI
//   fuel quantity red line at empty; fuel flow green 0-12 GPH; vacuum green 4.5-5.5 inHg
// Where the POH gives a range but no printed scale (fuel gallons, ammeter, EGT, vacuum, fuel flow, oil), the faces
// show the arcs and tick marks only, without made-up numbers.
//
// Every face is drawn in units of its own radius (U pixels = the edge of the dial), so a face can be drawn at any size.

const FAMILY = '"Helvetica Neue", Helvetica, Arial, "Liberation Sans", "DejaVu Sans", sans-serif';
const W = '#F4F4EF', SOFT = '#C3C7CA', GREEN = '#1FA34A', YELLOW = '#F3C22E', RED = '#E3332A', ORANGE = '#F28A1C';
const polar = (cx, cy, r, a) => [cx + Math.sin(a) * r, cy - Math.cos(a) * r]; // a = 0 at 12 o'clock, clockwise

function text(g, t, x, y, px, { c = W, w = 'bold', cond = 0.9, rot = 0, align = 'center' } = {}) {
  g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(cond, 1);
  g.fillStyle = c; g.font = `${w} ${px}px ${FAMILY}`; g.textAlign = align; g.textBaseline = 'alphabetic';
  g.fillText(t, 0, px * 0.36); g.restore();   // 0.36 em below the point puts the middle of a capital or digit on it
}
function tick(g, cx, cy, r0, r1, a, w, c = W) { const [x0, y0] = polar(cx, cy, r0, a), [x1, y1] = polar(cx, cy, r1, a); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
function band(g, cx, cy, r, a0, a1, w, c) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'butt'; g.beginPath(); g.arc(cx, cy, r, a0 - Math.PI / 2, a1 - Math.PI / 2); g.stroke(); }
function base(g, S) {
  const C = S / 2; g.fillStyle = '#08090A'; g.fillRect(0, 0, S, S);
  const gr = g.createRadialGradient(C, C, C * 0.1, C, C, C); gr.addColorStop(0, '#191B1D'); gr.addColorStop(0.8, '#0F1012'); gr.addColorStop(1, '#08090A');
  g.fillStyle = gr; g.beginPath(); g.arc(C, C, C, 0, 7); g.fill();
}

// scale laws (needle angle from 12 o'clock, clockwise)
export const asiAngle = (v) => (v < 40 ? (v / 40) * 40 * deg : (40 + ((Math.min(v, 210) - 40) / 160) * 300) * deg);
export const altAngle = (ft) => ((((ft % 1000) + 1000) % 1000) / 1000) * Math.PI * 2;
export const vsiAngle = (fpm) => (-90 + (Math.max(-2000, Math.min(2000, fpm)) / 2000) * 170) * deg;
export const tachAngle = (rpm) => (-135 + (Math.max(0, Math.min(3500, rpm)) / 3500) * 270) * deg;

// Dual engine gauges: two pointers on side pivots, each sweeping 90 degrees over its own half of the dial.
// Pivots sit at +-PIVOT (fraction of the dial radius) on the horizontal centre line; pointers are LEN long.
export const DUAL = { PIVOT: 0.74, LEN: 0.6, SWEEP: 90 * deg };
// angle (radians, counter-clockwise from "pointing at the centre") for a 0..1 fraction of the scale
export const dualAngle = (f) => (Math.max(0, Math.min(1, f)) - 0.5) * DUAL.SWEEP;
export const DUALS = {
  fuel: { title: ['FUEL', 'QTY'], L: { name: 'L', unit: '', red: [0] }, R: { name: 'R', unit: '', red: [0] }, ticks: 4 },
  oil: { title: ['OIL'], L: { name: 'TEMP', unit: '°F', lo: 60, hi: 260, green: [100, 245], red: [245] }, R: { name: 'PRESS', unit: 'PSI', lo: 0, hi: 120, green: [50, 90], red: [20, 115] }, ticks: 4 },
  egtff: { title: [], L: { name: 'EGT', unit: '', ref: true }, R: { name: 'FUEL FLOW', unit: 'GPH', lo: 0, hi: 18, green: [0, 12] }, ticks: 6 },
  vacamp: { title: [], L: { name: 'VAC', unit: 'IN HG', lo: 3, hi: 7, green: [4.5, 5.5] }, R: { name: 'AMPS', unit: '', center: true }, ticks: 4 },
};
export const dualFrac = (side, v) => (v - side.lo) / (side.hi - side.lo);

function drawDual(g, S, spec) {
  const C = S / 2, U = S / 2, P = DUAL.PIVOT * U, L = DUAL.LEN * U;
  for (const sgn of [-1, 1]) {
    const side = sgn < 0 ? spec.L : spec.R, px = C + sgn * P, py = C;
    // the pointer from the left pivot points right (+x); from the right pivot it points left. Up = more.
    const at = (f, r) => { const a = dualAngle(f); return [px - sgn * Math.cos(a) * r, py - Math.sin(a) * r]; };
    const arcF = (f0, f1, r, w, c) => { const a0 = dualAngle(f0), a1 = dualAngle(f1); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'butt'; g.beginPath();
      if (sgn < 0) g.arc(px, py, r, -a1, -a0); else g.arc(px, py, r, Math.PI + a0, Math.PI + a1); g.stroke(); };
    const rad = (f, r0, r1, w, c) => { const [x0, y0] = at(f, r0), [x1, y1] = at(f, r1); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
    if (side.green) arcF(dualFrac(side, side.green[0]), dualFrac(side, side.green[1]), L * 0.93, U * 0.07, GREEN);
    for (const v of side.red || []) { const f = side.lo === undefined ? v : dualFrac(side, v); rad(f, L * 0.84, L * 1.02, U * 0.035, RED); }
    for (let i = 0; i <= spec.ticks; i++) rad(i / spec.ticks, L * (i % spec.ticks ? 0.88 : 0.82), L * 0.98, U * (i % spec.ticks ? 0.016 : 0.024), W);
    if (side.center) { text(g, '−', ...at(0, L * 0.7), U * 0.13); text(g, '+', ...at(1, L * 0.7), U * 0.13); rad(0.5, L * 0.8, L * 1.0, U * 0.026, W); }
    // scale name above the pivot, unit below it
    text(g, side.name, C + sgn * U * 0.42, C - U * 0.5, U * (side.name.length > 5 ? 0.085 : 0.11), { c: W, cond: 0.82 });
    if (side.unit) text(g, side.unit, C + sgn * U * 0.42, C + U * 0.5, U * 0.1, { c: SOFT, cond: 0.85 });
    if (side.ref) { g.fillStyle = RED; const [x, y] = at(0.62, L * 0.93); g.beginPath(); g.arc(x, y, U * 0.035, 0, 7); g.fill(); }
  }
  spec.title.forEach((t, i) => text(g, t, C, C + (i - (spec.title.length - 1) / 2) * U * 0.17, U * 0.15, { c: SOFT, cond: 0.85 }));
}

export function faceTexture(type, S = 1024) {
  const C = S / 2, U = S / 2;
  return canvasTex(S, S, (g) => {
    base(g, S);
    if (type === 'asi') {
      band(g, C, C, U * 0.905, asiAngle(48), asiAngle(129), U * 0.09, GREEN);
      band(g, C, C, U * 0.905, asiAngle(129), asiAngle(163), U * 0.09, YELLOW);
      band(g, C, C, U * 0.815, asiAngle(40), asiAngle(85), U * 0.08, '#F1F1EC');
      for (let v = 40; v <= 200; v += 5) tick(g, C, C, v % 10 ? U * 0.875 : U * 0.79, U * 0.955, asiAngle(v), v % 10 ? U * 0.009 : U * 0.016);
      tick(g, C, C, U * 0.74, U * 0.97, asiAngle(163), U * 0.024, RED);
      for (let v = 40; v <= 200; v += 20) { const [x, y] = polar(C, C, U * 0.6, asiAngle(v)); text(g, String(v), x, y, U * 0.16, { cond: 0.86 }); }
      text(g, 'AIRSPEED', C, C - U * 0.32, U * 0.075, { c: SOFT }); text(g, 'KNOTS', C, C + U * 0.36, U * 0.085, { c: SOFT });
    } else if (type === 'alt') {
      for (let i = 0; i < 50; i++) tick(g, C, C, i % 5 ? U * 0.875 : U * 0.79, U * 0.955, (i / 50) * Math.PI * 2, i % 5 ? U * 0.009 : U * 0.017);
      for (let i = 0; i < 10; i++) { const [x, y] = polar(C, C, U * 0.645, (i / 10) * Math.PI * 2); text(g, String(i), x, y, U * 0.19); }
      text(g, 'ALT', C, C - U * 0.36, U * 0.085, { c: SOFT }); text(g, '100 FEET', C, C - U * 0.24, U * 0.065, { c: SOFT });
      g.fillStyle = '#000'; g.fillRect(C + U * 0.2, C - U * 0.07, U * 0.42, U * 0.14); g.strokeStyle = '#4A4D50'; g.lineWidth = U * 0.008; g.strokeRect(C + U * 0.2, C - U * 0.07, U * 0.42, U * 0.14);
      text(g, 'IN. HG', C + U * 0.41, C + U * 0.13, U * 0.055, { c: SOFT });
    } else if (type === 'vsi') {
      for (let f = -2000; f <= 2000; f += 100) tick(g, C, C, f % 500 ? U * 0.875 : U * 0.79, U * 0.955, vsiAngle(f), f % 500 ? U * 0.009 : U * 0.017);
      for (const f of [5, 10, 15, 20]) for (const sgn of [1, -1]) { const [x, y] = polar(C, C, U * 0.62, vsiAngle(f * 100 * sgn)); text(g, String(f), x, y, U * 0.15); }
      { const [x, y] = polar(C, C, U * 0.62, vsiAngle(0)); text(g, '0', x, y, U * 0.16); }
      text(g, 'UP', C - U * 0.3, C - U * 0.38, U * 0.085); text(g, 'DOWN', C - U * 0.27, C + U * 0.38, U * 0.085);
      text(g, 'VERTICAL SPEED', C + U * 0.31, C - U * 0.13, U * 0.058, { c: SOFT }); text(g, '100 FEET PER MINUTE', C + U * 0.31, C + U * 0.13, U * 0.046, { c: SOFT });
    } else if (type === 'tach') {
      band(g, C, C, U * 0.905, tachAngle(2100), tachAngle(2700), U * 0.09, GREEN);
      for (let r = 0; r <= 3500; r += 100) tick(g, C, C, r % 500 ? U * 0.875 : U * 0.79, U * 0.955, tachAngle(r), r % 500 ? U * 0.009 : U * 0.017);
      tick(g, C, C, U * 0.74, U * 0.97, tachAngle(2700), U * 0.024, RED);
      for (let r = 0; r <= 35; r += 5) { const [x, y] = polar(C, C, U * 0.62, tachAngle(r * 100)); text(g, String(r), x, y, U * 0.16); }
      text(g, 'RPM', C, C - U * 0.3, U * 0.09, { c: SOFT }); text(g, 'X 100', C, C - U * 0.18, U * 0.065, { c: SOFT });
      g.fillStyle = '#000'; g.fillRect(C - U * 0.27, C + U * 0.27, U * 0.54, U * 0.15); g.strokeStyle = '#4A4D50'; g.lineWidth = U * 0.008; g.strokeRect(C - U * 0.27, C + U * 0.27, U * 0.54, U * 0.15);
      text(g, 'HOURS', C, C + U * 0.51, U * 0.06, { c: SOFT });
    } else if (type === 'tc') {
      // wings-level marks at 9 and 3 o'clock; standard-rate marks 20 degrees below them, labelled L and R
      for (const a of [-90, 90]) tick(g, C, C, U * 0.74, U * 0.95, a * deg, U * 0.03);
      for (const a of [-110, 110]) tick(g, C, C, U * 0.74, U * 0.95, a * deg, U * 0.03);
      text(g, 'L', C - U * 0.66, C + U * 0.38, U * 0.14); text(g, 'R', C + U * 0.66, C + U * 0.38, U * 0.14);
      text(g, 'TURN COORDINATOR', C, C - U * 0.5, U * 0.068, { c: SOFT }); text(g, '2 MIN', C, C + U * 0.6, U * 0.08);
      text(g, 'NO PITCH INFORMATION', C, C + U * 0.74, U * 0.05, { c: SOFT });
      // inclinometer: a curved glass tube with two reference wires
      const tr = U * 1.5, ty = C - U * 1.08;
      g.save(); g.lineCap = 'round';
      g.strokeStyle = '#7C8287'; g.lineWidth = U * 0.105; g.beginPath(); g.arc(C, ty, tr, Math.PI / 2 - 0.25, Math.PI / 2 + 0.25); g.stroke();
      g.strokeStyle = '#C9CDD0'; g.lineWidth = U * 0.085; g.beginPath(); g.arc(C, ty, tr, Math.PI / 2 - 0.245, Math.PI / 2 + 0.245); g.stroke();
      g.strokeStyle = '#111'; g.lineWidth = U * 0.012; for (const dx of [-1, 1]) { const a = Math.PI / 2 + dx * 0.04; g.beginPath(); g.moveTo(C + Math.cos(a) * (tr - U * 0.05), ty + Math.sin(a) * (tr - U * 0.05)); g.lineTo(C + Math.cos(a) * (tr + U * 0.05), ty + Math.sin(a) * (tr + U * 0.05)); g.stroke(); }
      g.restore();
    } else if (type === 'ai-ring') {
      g.clearRect(0, 0, S, S);
      g.fillStyle = '#101113'; g.beginPath(); g.arc(C, C, U, 0, 7); g.moveTo(C + U * 0.79, C); g.arc(C, C, U * 0.79, 0, 7, true); g.fill('evenodd');
      for (const a of [-60, -30, -20, -10, 10, 20, 30, 60]) tick(g, C, C, U * 0.8, Math.abs(a) >= 30 ? U * 0.96 : U * 0.89, a * deg, Math.abs(a) >= 30 ? U * 0.026 : U * 0.016);
      for (const a of [-45, 45]) { const [x, y] = polar(C, C, U * 0.87, a * deg); g.fillStyle = W; g.beginPath(); g.arc(x, y, U * 0.022, 0, 7); g.fill(); }
      g.fillStyle = ORANGE; g.beginPath(); g.moveTo(C, C - U * 0.8); g.lineTo(C - U * 0.055, C - U * 0.95); g.lineTo(C + U * 0.055, C - U * 0.95); g.fill();
    } else if (type === 'ai-ball') {
      g.clearRect(0, 0, S, S);
      const sky = g.createLinearGradient(0, 0, 0, S / 2); sky.addColorStop(0, '#2569B2'); sky.addColorStop(1, '#3C8BD6'); g.fillStyle = sky; g.fillRect(0, 0, S, S / 2);
      const gnd = g.createLinearGradient(0, S / 2, 0, S); gnd.addColorStop(0, '#8A5427'); gnd.addColorStop(1, '#5E3718'); g.fillStyle = gnd; g.fillRect(0, S / 2, S, S / 2);
      g.fillStyle = W; g.fillRect(0, S / 2 - U * 0.009, S, U * 0.018);
      // pitch lines every 5 degrees up to 20 (the ball is 1.25 times the dial: 0.3 S per 20 degrees)
      for (const p of [5, 10, 15, 20]) { const y = (p / 20) * 0.3 * S, w = p % 10 ? U * 0.14 : U * 0.28; for (const sg of [-1, 1]) g.fillRect(C - w / 2, S / 2 - sg * y - U * 0.006, w, U * 0.012); if (p % 10 === 0) for (const sg of [-1, 1]) { text(g, String(p), C - w / 2 - U * 0.08, S / 2 - sg * y, U * 0.075); text(g, String(p), C + w / 2 + U * 0.08, S / 2 - sg * y, U * 0.075); } }
      g.strokeStyle = W; g.lineWidth = U * 0.012; for (const a of [-30, 30, -60, 60]) { g.beginPath(); g.moveTo(C + Math.sin(a * deg) * U * 0.25, S / 2 + Math.cos(a * deg) * U * 0.25); g.lineTo(C + Math.sin(a * deg) * S, S / 2 + Math.cos(a * deg) * S); g.stroke(); }
    } else if (type === 'ai-symbol') {
      g.clearRect(0, 0, S, S);
      g.strokeStyle = ORANGE; g.fillStyle = ORANGE; g.lineWidth = U * 0.045; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(C - U * 0.56, C); g.lineTo(C - U * 0.2, C); g.lineTo(C - U * 0.09, C + U * 0.09); g.moveTo(C + U * 0.56, C); g.lineTo(C + U * 0.2, C); g.lineTo(C + U * 0.09, C + U * 0.09); g.stroke();
      g.beginPath(); g.arc(C, C, U * 0.032, 0, 7); g.fill();
      g.fillStyle = '#101113'; g.beginPath(); g.moveTo(C - U * 0.84, S); g.lineTo(C - U * 0.56, C + U * 0.55); g.quadraticCurveTo(C, C + U * 0.44, C + U * 0.56, C + U * 0.55); g.lineTo(C + U * 0.84, S); g.fill();
      text(g, 'ATTITUDE', C, C + U * 0.7, U * 0.062, { c: SOFT });
    } else if (type === 'hi-card' || type === 'obs-card') {
      // a compass rose: ticks every 5 degrees, numbers every 30 (tens of degrees), N E S W
      const inner = type === 'obs-card' ? 0.66 : 0;
      g.clearRect(0, 0, S, S); g.fillStyle = '#0C0D0F'; g.beginPath(); g.arc(C, C, U * 0.98, 0, 7); if (inner) { g.moveTo(C + U * inner, C); g.arc(C, C, U * inner, 0, 7, true); } g.fill('evenodd');
      for (let i = 0; i < 72; i++) tick(g, C, C, i % 2 ? U * 0.88 : U * 0.8, U * 0.96, (i / 72) * Math.PI * 2, i % 2 ? U * 0.01 : U * 0.017);
      const names = { 0: 'N', 9: 'E', 18: 'S', 27: 'W' };
      for (let i = 0; i < 36; i += 3) { const a = (i / 36) * Math.PI * 2, [x, y] = polar(C, C, U * (inner ? 0.72 : 0.64), a); text(g, names[i] || String(i), x, y, U * (names[i] ? 0.17 : 0.14), { rot: a, cond: 0.88 }); }
    } else if (type === 'hi-glass') {
      g.clearRect(0, 0, S, S); g.fillStyle = ORANGE; g.beginPath(); g.moveTo(C, C - U * 0.78); g.lineTo(C - U * 0.045, C - U * 0.93); g.lineTo(C + U * 0.045, C - U * 0.93); g.fill();
      g.strokeStyle = W; g.lineWidth = U * 0.032; g.lineCap = 'round';
      g.beginPath(); g.moveTo(C, C - U * 0.24); g.lineTo(C, C + U * 0.22); g.moveTo(C - U * 0.22, C - U * 0.02); g.lineTo(C + U * 0.22, C - U * 0.02); g.moveTo(C - U * 0.09, C + U * 0.2); g.lineTo(C + U * 0.09, C + U * 0.2); g.stroke();
      for (const a of [45, 90, 135, 180, 225, 270, 315]) tick(g, C, C, U * 0.97, U * 0.88, a * deg, U * 0.02, ORANGE);
    } else if (type === 'cdi' || type === 'cdi-gs') {
      // VOR/localizer course deviation indicator: five dots each side, TO/FROM window; NAV 1 also has a glideslope scale
      g.fillStyle = W; for (let i = -5; i <= 5; i++) if (i) { g.beginPath(); g.arc(C + i * U * 0.11, C, U * 0.022, 0, 7); g.fill(); }
      g.strokeStyle = W; g.lineWidth = U * 0.012; g.beginPath(); g.arc(C, C, U * 0.06, 0, 7); g.stroke();
      if (type === 'cdi-gs') { g.fillStyle = W; for (let i = -4; i <= 4; i++) if (i) { g.beginPath(); g.arc(C + U * 0.5, C + i * U * 0.1, U * 0.018, 0, 7); g.fill(); } }
      g.fillStyle = ORANGE; g.beginPath(); g.moveTo(C, C - U * 0.66); g.lineTo(C - U * 0.06, C - U * 0.78); g.lineTo(C + U * 0.06, C - U * 0.78); g.fill();
      g.beginPath(); g.moveTo(C, C + U * 0.66); g.lineTo(C - U * 0.045, C + U * 0.76); g.lineTo(C + U * 0.045, C + U * 0.76); g.fill();
    } else if (type === 'clock') {
      g.fillStyle = '#000'; g.fillRect(C - U * 0.62, C - U * 0.24, U * 1.24, U * 0.48); g.strokeStyle = '#3E4144'; g.lineWidth = U * 0.02; g.strokeRect(C - U * 0.62, C - U * 0.24, U * 1.24, U * 0.48);
    } else if (DUALS[type]) drawDual(g, S, DUALS[type]);
  });
}

// Dials are read at a slant and from well under their texture size; sampling them one mip level sharper keeps the
// numbers crisp without visible shimmer (the faces never move, only the needles over them).
export function dialMaterial(map, o = {}) {
  const m = new THREE.MeshStandardMaterial({ map, roughness: 0.78, metalness: 0, envMapIntensity: 0.18, ...o });
  m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#ifdef USE_MAP\n diffuseColor *= texture2D( map, vMapUv, -0.85 );\n#endif'); };
  m.customProgramCacheKey = () => 'dial-sharp';
  return m;
}

let sheenTex = null;
function sheen() {
  if (sheenTex) return sheenTex;
  sheenTex = canvasTex(128, 128, (g) => { const gr = g.createLinearGradient(10, 0, 118, 128); gr.addColorStop(0, 'rgba(255,255,255,0.10)'); gr.addColorStop(0.32, 'rgba(255,255,255,0.025)'); gr.addColorStop(0.55, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,0.02)'); g.fillStyle = gr; g.beginPath(); g.arc(64, 64, 64, 0, 7); g.fill(); }, { aniso: 1 });
  return sheenTex;
}

// An instrument as it sits behind the panel: z = 0 is the panel surface and +z faces the pilot. Through the panel hole
// (radius HOLE * r) you see the black case flange, a short dark well, and the dial recessed FACE metres behind the
// panel under thin glass. The caller orients the group and cuts the hole.
export const HOLE = 1.1, FACE = 0.0085;
export function gauge(M, r, faceTex, { glassOn = true } = {}) {
  const g = new THREE.Group(); g.userData.r = r;
  const flange = new THREE.Mesh(new THREE.RingGeometry(r * 0.99, r * 1.22, 72), M.bezel); flange.position.z = -0.0012; g.add(flange);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(r * 1.0, 0.0011, 6, 72), M.bezel); lip.position.z = -0.0016; g.add(lip);
  const well = new THREE.Mesh(new THREE.CylinderGeometry(r, r, FACE, 72, 1, true), M.bezelInner); well.rotation.x = Math.PI / 2; well.position.z = -FACE / 2 - 0.0012; g.add(well);
  if (faceTex) { const face = new THREE.Mesh(new THREE.CircleGeometry(r, 72), dialMaterial(faceTex)); face.position.z = -FACE; g.add(face); g.userData.faceMesh = face; }
  if (glassOn) {
    const glass = new THREE.Mesh(new THREE.CircleGeometry(r, 48), M.gaugeGlass); glass.position.z = -0.0034; glass.renderOrder = 2; g.add(glass);
    const sh = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshBasicMaterial({ map: sheen(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); sh.position.z = -0.0033; sh.renderOrder = 3; g.add(sh);
  }
  return g;
}

// A pointer: tapered, with a counterweight tail and a hub. It casts a soft shadow on the dial (a dark copy drawn just
// above the face, offset down and to the right as if lit from the windshield), kept in step with the pointer's angle.
const shadowMat = new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.42, depthWrite: false });
const capMat = new THREE.MeshStandardMaterial({ color: '#34373A', roughness: 0.35, metalness: 0.6, envMapIntensity: 0.5 });
export function needle(M, len, w = 0.0032, tail = 0.25, color = M.needle, { shadow = true, lift = 0.0026 } = {}) {
  const s = new THREE.Shape(); s.moveTo(-w, -len * tail); s.lineTo(w, -len * tail); s.lineTo(w * 0.62, len * 0.86); s.lineTo(0, len); s.lineTo(-w * 0.62, len * 0.86); s.closePath();
  const geo = new THREE.ShapeGeometry(s);
  const m = new THREE.Mesh(geo, color); const hub = new THREE.Mesh(new THREE.CircleGeometry(w * 2.3, 24), M.needleHub); hub.position.z = 0.0004;
  const cap = new THREE.Mesh(new THREE.RingGeometry(w * 1.5, w * 2.3, 24), capMat); cap.position.z = 0.00045;
  const grp = new THREE.Group(); grp.add(m, hub, cap);
  if (shadow) grp.userData.shadowOf = { geo, w, lift };
  return grp;
}
// Call after the pointer has been added to its gauge and positioned (z = face + lift).
export function attachShadow(n) {
  const info = n.userData.shadowOf; if (!info || !n.parent) return;
  const sm = new THREE.Mesh(info.geo, shadowMat); sm.renderOrder = 1; n.parent.add(sm);
  const off = new THREE.Vector3(0.0005, -0.0013, -info.lift + 0.0003);
  sm.onBeforeRender = () => { sm.position.copy(n.position).add(off); sm.rotation.copy(n.rotation); sm.updateMatrix(); sm.matrixWorld.multiplyMatrices(sm.parent.matrixWorld, sm.matrix); };
  sm.matrixAutoUpdate = false; n.userData.shadow = sm;
}

// A knurled knob: a body with fine vertical ridges and a slightly domed face.
export function knob(M, r = 0.011, len = 0.016) {
  const g = new THREE.Group();
  const k = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.04, len, 32), M.knob); k.rotation.x = Math.PI / 2; k.position.z = len / 2; g.add(k);
  const n = 20, ridge = new THREE.BoxGeometry(r * 0.16, r * 0.16, len * 0.86);
  const rid = new THREE.InstancedMesh(ridge, M.knob, n); const o = new THREE.Object3D();
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; o.position.set(Math.cos(a) * r * 1.01, Math.sin(a) * r * 1.01, len * 0.5); o.rotation.set(0, 0, a); o.updateMatrix(); rid.setMatrixAt(i, o.matrix); }
  g.add(rid);
  const face = new THREE.Mesh(new THREE.SphereGeometry(r * 0.97, 24, 8, 0, Math.PI * 2, 0, 0.5), M.knob); face.rotation.x = Math.PI / 2; face.position.z = len - r * 0.85; g.add(face);
  return g;
}

// Small glowing or LCD text window with an update helper. lines are drawn side by side (cols) or one above the
// other (rows); each is shrunk to fit its slot, so nothing can overflow into garbled text.
export function lcd(w, h, color = '#FFB347', { rows = false, bg = '#0D0A06', glow = 8 } = {}) {
  const t = canvasTex(w, h, () => {}); const g = t.userData.ctx;
  t.userData.draw = (lines, on) => {
    g.fillStyle = on ? bg : '#060708'; g.fillRect(0, 0, w, h);
    if (on) {
      const n = lines.length, slotW = rows ? w * 0.92 : (w / n) * 0.9, slotH = rows ? h / n : h, px = Math.floor(slotH * 0.62);
      g.fillStyle = color; g.shadowColor = color; g.shadowBlur = glow; g.textBaseline = 'middle'; g.textAlign = 'center';
      lines.forEach((l, i) => {
        g.font = `bold ${px}px ${FAMILY}`; const tw = g.measureText(l).width, k = Math.min(1, slotW / tw);
        const x = rows ? w / 2 : (w / n) * (i + 0.5), y = rows ? slotH * (i + 0.5) : h / 2;
        g.save(); g.translate(x, y); g.scale(k, 1); g.fillText(l, 0, 0); g.restore();
      });
      g.shadowBlur = 0;
    }
    t.needsUpdate = true;
  };
  return t;
}

// The counter drum in the tachometer: five white-on-black digits and a black-on-white tenths digit.
export function drum(w = 512, h = 128) {
  const t = canvasTex(w, h, () => {}); const g = t.userData.ctx;
  t.userData.draw = (hours) => {
    const tenths = Math.floor(hours * 10) % 10, whole = String(Math.floor(hours) % 100000).padStart(5, '0'), cw = w / 6;
    g.fillStyle = '#050505'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) {
      const last = i === 5; g.fillStyle = last ? '#EDEDE8' : '#121212'; g.fillRect(i * cw + 3, 4, cw - 6, h - 8);
      g.fillStyle = last ? '#111' : '#EDEDE8'; g.font = `bold ${Math.floor(h * 0.7)}px ${FAMILY}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(last ? String(tenths) : whole[i], i * cw + cw / 2, h / 2 + 2);
    }
    t.needsUpdate = true;
  };
  return t;
}
