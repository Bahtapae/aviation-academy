// Recomputes every number used in worked examples and answer keys, and checks the vault text states it.
// Run: node scripts/verify-numbers.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const V = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'vault', 'Ground School');
const read = (f) => fs.readFileSync(path.join(V, f), 'utf8');
const files = {};
const txt = (f) => (files[f] ||= read(f));
let pass = 0; const fail = [];
const check = (desc, got, expect, tol = 0.5) => {
  const okv = typeof expect === 'number' ? Math.abs(got - expect) <= tol : got === expect;
  if (okv) pass++; else fail.push(`${desc}: computed ${got}, content says ${expect}`);
};
const says = (file, s) => { if (txt(file).includes(s)) pass++; else fail.push(`${file} should contain "${s}"`); };

// ---- formulas ----
const pa = (elev, set) => elev + (29.92 - set) * 1000;
const isa = (paFt) => 15 - 2 * paFt / 1000;
const daRot = (paFt, oat) => paFt + 120 * (oat - isa(paFt));
const pStd = (h) => 29.92 * Math.pow(1 - 6.8755856e-6 * h, 5.2558797);       // inHg
const daExact = (paFt, oat) => {
  const p = 1013.25 * Math.pow(1 - 6.8755856e-6 * paFt, 5.2558797) * 100;
  const rho = p / (287.05 * (oat + 273.15));
  return (1 - Math.pow(rho / 1.225, 1 / 4.2558797)) / 6.8755856e-6;
};
const n = (bank) => 1 / Math.cos(bank * Math.PI / 180);
const lerp = (a, b, f) => a + f * (b - a);

const L = {
  GS: 'Lessons/GS-01 The path to your certificate.md', A1: 'Lessons/ATM-01 The standard atmosphere.md',
  A2: 'Lessons/ATM-02 Pressure altitude and density altitude.md', I1: 'Lessons/INS-01 The pitot-static instruments.md',
  I2: 'Lessons/INS-02 Airspeed markings and V-speeds.md', E1: 'Lessons/AERO-01 Four forces and how a wing makes lift.md',
  E3: 'Lessons/AERO-03 Load factor and turning flight.md', P1: 'Lessons/PERF-01 Reading takeoff performance data.md',
  P2: 'Lessons/PERF-02 The takeoff decision.md',
};

// ---- ATM-01 ----
check('std pressure 3,000 ft (FAA table 26.82)', +pStd(3000).toFixed(2), 26.82, 0.01); says(L.A1, '26.82');
check('std temp 6,000 ft', isa(6000), 3); check('std temp 5,000 ft', isa(5000), 5);

// ---- ATM-02 ----
check('PA 2,000 / 29.72', pa(2000, 29.72), 2200); says(L.A2, '2,000 + 200 = 2,200');
check('DA PA4000 30C', Math.round(daRot(4000, 30) / 100) * 100, 6800); says(L.A2, '23 × 120 = 2,760');
check('lure: DA vs 15C', 4000 + 120 * (30 - 15), 5800);
check('worked PA 5,000/29.82', pa(5000, 29.82), 5100); check('worked ISA 5,100', isa(5100), 4.8, 0.001);
check('worked DA rot', daRot(5100, 30), 8124, 1); says(L.A2, '≈ **8,100 ft**');
check('worked DA exact ~7,900', Math.round(daExact(5100, 30) / 100) * 100, 7900); says(L.A2, 'about 7,900 feet');
check('rule of thumb high by ~2% here', +((daRot(5100, 30) / daExact(5100, 30) - 1) * 100).toFixed(1), 2.6, 0.6);
check('your turn PA', pa(3500, 30.02), 3400, 0.01); check('your turn DA', Math.round(daRot(3400, 28)), 5776, 1); says(L.A2, '≈ 2,376');
check('lure 15C', 3400 + 120 * 13, 4960);
check('predict sea level 35C rot', daRot(0, 35), 2400); check('predict exact ~2,275', Math.round(daExact(0, 35)), 2275, 10);
check('scenario morning', daRot(5000, 10), 5600); check('scenario afternoon', daRot(5000, 32), 8240); says(L.A2, 'about 8,200 feet versus about 5,600 feet');
check('PHAK table vs shortcut at 29.70 (shortcut)', pa(0, 29.70), 220, 0.01);
// content claims the 120-ft rule runs high by "about 25 to 230 feet in this course's examples"
const courseDA = [[0, 35], [4000, 30], [5100, 30], [3400, 28], [5000, 10], [5000, 32], [5000, 25]];
const diffs = courseDA.map(([p, t]) => Math.round(daRot(p, t) - daExact(p, t)));
console.log('120-ft rule minus exact, course examples (ft):', diffs.join(', '));
check('120-ft rule is high in every course example', diffs.every(d => d > 0), true);
check('120-ft rule error within the stated 25–230 ft', Math.min(...diffs) >= 20 && Math.max(...diffs) <= 235, true);
says('Lessons/ATM-02 Pressure altitude and density altitude.md', 'about 25 to 230 feet');
says('Lessons/ATM-02 Pressure altitude and density altitude.md', 'about 200 feet high');
check('concept: PA 1,000/30.12', pa(1000, 30.12), 800, 0.01);
check('concept: DA PA5000 25C', daRot(5000, 25), 7400);

// ---- INS ----
check('altimeter 30.15→29.85 error ft', (30.15 - 29.85) * 1000, 300, 0.01);
check('TAS 110 KCAS @ 8,000', 110 * (1 + 0.02 * 8), 127.6, 0.01); says(L.I2, '110 × 1.16 ≈ 128');
check('TAS +12% at 6,000', 2 * 6, 12);

// ---- AERO-01 ----
check('AOA 5° pitch, −3° path', 5 - (-3), 8); check('lift ratio 80/100', +(1 - (80 / 100) ** 2).toFixed(2), 0.36, 0.001);

// ---- AERO-03 ----
check('n 30°', +n(30).toFixed(3), 1.155, 0.001); check('n 45°', +n(45).toFixed(2), 1.41, 0.005); check('n 60°', +n(60).toFixed(2), 2.0, 0.005);
check('n 70°', +n(70).toFixed(1), 2.9, 0.05); check('n 80° (PHAK 5.76)', +n(80).toFixed(2), 5.76, 0.01);
check('bank for 1.5 G ≈ 48°', Math.round(Math.acos(1 / 1.5) * 180 / Math.PI), 48);
check('Vs 50 @60°', Math.round(50 * Math.sqrt(n(60))), 71); check('Vs 48 @45°', Math.round(48 * Math.sqrt(n(45))), 57);
check('Vs 48 @60°', Math.round(48 * Math.sqrt(n(60))), 68); check('Vs 48 @30°', Math.round(48 * Math.sqrt(n(30))), 52);
check('lure 48×1.15', Math.round(48 * 1.15), 55); check('Vs 60 @45°', Math.round(60 * Math.sqrt(n(45))), 71);
check('lure 60×1.41', Math.round(60 * n(45)), 85);
says(L.E3, '48 × 1.41 ≈ **68 knots**'); says(L.E3, '50 × 1.41 ≈ 71');

// ---- PERF: parse the T-1 table from the lesson and recompute every answer ----
const rows = {};
for (const line of txt(L.P1).split('\n')) {
  const m = line.match(/^\| (Sea level|2,000 ft|4,000 ft|6,000 ft) \|(.+)\|$/);
  if (!m) continue;
  const alt = m[1] === 'Sea level' ? 0 : parseInt(m[1].replace(',', ''));
  rows[alt] = m[2].split('|').map(c => c.trim().split(' / ').map(v => parseInt(v.replace(',', ''))));
}
check('table has 4 rows', Object.keys(rows).length, 4);
const temps = [0, 10, 20, 30, 40];
// monotonic: more altitude or temperature never shortens distance; total > ground roll
let mono = true;
for (const a of [0, 2000, 4000, 6000]) for (let i = 0; i < 5; i++) {
  const [g, t] = rows[a][i]; if (t <= g) mono = false;
  if (i && (rows[a][i][0] < rows[a][i - 1][0] || rows[a][i][1] < rows[a][i - 1][1])) mono = false;
  if (a && (rows[a][i][0] < rows[a - 2000][i][0] || rows[a][i][1] < rows[a - 2000][i][1])) mono = false;
}
check('T-1 table is monotonic and total > ground roll', mono, true);
const cell = (a, T, k) => rows[a][temps.indexOf(T)][k];
const interp = (paFt, T, k) => {
  const a0 = Math.floor(paFt / 2000) * 2000, a1 = a0 + 2000, fa = (paFt - a0) / 2000;
  const t0 = Math.floor(T / 10) * 10, t1 = t0 + 10, ft = (T - t0) / 10;
  const lo = lerp(cell(a0, t0, k), cell(a0, t1, k), ft), hi = lerp(cell(a1, t0, k), cell(a1, t1, k), ft);
  return lerp(lo, hi, fa);
};
// PERF-01 worked example
check('P1 worked 2,000 row 25°C', lerp(1970, 2185, 0.5), 2077.5); check('P1 worked total', interp(3000, 25, 1), 2343.75, 0.01);
check('P1 worked with 9-kt headwind', Math.round(interp(3000, 25, 1) * 0.9), 2109, 1); says(L.P1, '≈ **2,110 ft**');
check('P1 shortcut 4,000/30', cell(4000, 30, 1), 2745);
check('P1 your turn zero-wind', interp(1000, 15, 1), 1675, 0.01); check('P1 your turn tailwind', 1675 * 1.2, 2010, 0.01);
check('P1 lure +10%', Math.round(1675 * 1.1), 1843, 1); check('P1 lure −10%', Math.round(1675 * 0.9), 1508, 1);
check('P1 grass total', cell(2000, 20, 1) + 0.15 * cell(2000, 20, 0), 2138.75, 0.01);
check('P1 grass lure', 1970 * 1.15, 2265.5, 0.01);
check('P1 tailwind 6 kt on 1,500', 1500 * 1.3, 1950, 0.01); check('P1 6-kt headwind lure', Math.round(1500 * (1 - 0.1 * 6 / 9)), 1400);
check('concept: SL 25°C interp', lerp(cell(0, 20, 1), cell(0, 30, 1), 0.5), 1652.5);
check('concept: 18-kt headwind', 2000 * 0.8, 1600);
// PERF-02
const tot28 = interp(3400, 28, 1);
check('P2 2,000 row 28°C', lerp(1970, 2185, 0.8), 2142); check('P2 4,000 row 28°C', lerp(2475, 2745, 0.8), 2691);
check('P2 total', Math.round(tot28), 2526, 1); says(L.P2, '≈ **2,525 ft**');
check('P2 with margin', Math.round(tot28 * 1.5), 3789, 1); says(L.P2, '≈ **3,790 ft**');
check('P2 spare on book number', 3400 - 2525, 875);
const tot15 = interp(3400, 15, 1);
check('P2 morning total', Math.round(tot15), 2205, 1); check('P2 morning margin', Math.round(2205 * 1.5), 3308, 1);
check('P2 morning fits', 2205 * 1.5 < 3400, true);
// scenario: PA 1,200, 30 °C, grass, 9-kt headwind, 50% margin, 2,800 ft
const pS = pa(1000, 29.72); check('P2 scen PA', pS, 1200, 0.01);
const gS = interp(pS, 30, 0), tS = interp(pS, 30, 1);
check('P2 scen ground roll', gS, 1144, 0.01); check('P2 scen total', tS, 2007, 0.01);
const corr = (tS + 0.15 * gS) * 0.9; check('P2 scen corrected', Math.round(corr), 1961, 1);
check('P2 scen margin', Math.round(corr * 1.5), 2941, 1); check('P2 scen no-go', corr * 1.5 > 2800, true);
check('P2 scen lure (no grass)', Math.round(tS * 0.9 * 1.5), 2709, 1);
check('P2 Q2 margin', 2000 * 1.5, 3000); check('concept margin 2,400', 2400 * 1.5, 3600);
// GS-01 61.39 window: practical test month M must be within 24 calendar months after the knowledge test month
const monthsAfter = (y1, m1, y2, m2) => (y2 - y1) * 12 + (m2 - m1);
check('61.39: Mar 2027 → Mar 2029 is inside the window', monthsAfter(2027, 3, 2029, 3) <= 24, true);
check('61.39: Mar 2027 → Apr 2029 is outside', monthsAfter(2027, 3, 2029, 4) <= 24, false);

console.log(`${pass} checks passed${fail.length ? `, ${fail.length} FAILED` : ''}`);
if (fail.length) { fail.forEach(f => console.log(' ✗ ' + f)); process.exit(1); }
