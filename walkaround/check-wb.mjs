// Section 5 checker: node check-wb.mjs [--doc]
// Recomputes every scored answer with its OWN arithmetic (it does not call compute(), lookup(), perf() or corrected()
// from data.js), and checks the bank's structure, the Study steps, the sources and the published cross-checks.
// The table VALUES are read from data.js (they are the transcribed data); the interpolation, corrections and every
// weight-and-balance sum are done here independently. --doc writes ../docs/weight-balance-performance.md.
import fs from 'node:fs';
import * as D from './src/wb/data.js';
import { BANK, COUNTS, GROUPS } from './src/wb/bank.js';
import { LESSONS, TERMS, LOADS } from './src/wb/lessons.js';
import { POW, xwParts } from './src/wb/faacharts.js';
import { PASSAGES, DOCS, SECTIONS } from './src/wb/handbook.js';

const out = [], fails = [];
const ok = (c, m) => { (c ? out : fails).push((c ? 'ok   ' : 'FAIL ') + m); };
const near = (a, b, e) => Math.abs(a - b) <= e;

// ---------------------------------------------------------------- own constants and arithmetic
const ARM = { front: 37.0, rear: 73.0, b1: 95.0, b2: 123.0, fuel: 48.0 };
const REC = { course: [1705.0, 68200], sample: [1642, 62600] };
function wb(S) {
  // S is a scenario object; only its numbers are used
  const [ew, em] = REC[S.record || 'course'];
  let w = ew, m = em, b1 = 0, b2 = 0;
  const add = (lb, arm) => { w += lb; m += lb * arm; };
  add(S.seats.pilot + S.seats.front, ARM.front); add(S.seats.rearL + S.seats.rearR, ARM.rear);
  for (const b of S.bags) { if (b.at === 'b1') { add(b.lb, ARM.b1); b1 += b.lb; } if (b.at === 'b2') { add(b.lb, ARM.b2); b2 += b.lb; } }
  add(S.fuelGal * 6, ARM.fuel);
  const ramp = { w, m }, to = { w: w - 8, m: m - 8 * 48 }; to.cg = to.m / to.w;
  const burn = S.burnGal * 6, ld = { w: to.w - burn, m: to.m - burn * 48 }; ld.cg = ld.m / ld.w;
  return { ramp, to, ld, b1, b2 };
}
const fwd = (w) => (w <= 1950 ? 35 : 35 + ((w - 1950) / 600) * 6);
const inside = (cg, w) => w <= 2550 && cg >= fwd(w) - 1e-9 && cg <= 47.3 + 1e-9;
function failsOf(S) { const r = wb(S), f = []; if (r.to.w > 2550) f.push('weight'); if (r.ramp.w > 2558) f.push('ramp'); if (!(r.to.cg >= fwd(Math.min(r.to.w, 2550)) && r.to.cg <= 47.3)) f.push('cg'); if (r.b1 > 120) f.push('bag1'); if (r.b2 > 50) f.push('bag2'); if (r.b1 + r.b2 > 120) f.push('bags'); return f; }
// standard atmosphere, written out separately (feet, °C): pressure ratio, then density ratio, then density altitude
function densityAlt(paFt, oat) { const d = Math.pow(1 - 6.87559e-6 * paFt, 5.25588) * 288.15 / (oat + 273.15); return (1 - Math.pow(d, 1 / 4.25588)) / 6.87559e-6; }
// bilinear interpolation, written out separately
function interp(tab, paFt, oat, col) {
  const P = tab.pa, T = tab.t; let i = P.findIndex((p, k) => k < P.length - 1 && paFt >= p && paFt <= P[k + 1]); let j = T.findIndex((t, k) => k < T.length - 1 && oat >= t && oat <= T[k + 1]);
  if (i < 0 || j < 0) return null;
  const a = (paFt - P[i]) / (P[i + 1] - P[i]), b = (oat - T[j]) / (T[j + 1] - T[j]), v = (r, c) => tab.rows[r][c][col];
  return (1 - a) * ((1 - b) * v(i, j) + b * v(i, j + 1)) + a * ((1 - b) * v(i + 1, j) + b * v(i + 1, j + 1));
}
const cell = (tab, paFt, oat, col) => tab.rows[tab.pa.indexOf(paFt)][tab.t.indexOf(oat)][col];
const windF = (kt) => (kt >= 0 ? 1 - 0.1 * kt / 9 : 1 + 0.1 * (-kt) / 2);
const T2550 = D.TABLES.to2550, L2550 = D.TABLES.ld2550;
const climbAt = (paFt, oat) => D.CLIMB.rows[D.CLIMB.pa.indexOf(paFt)][D.CLIMB.t.indexOf(oat)];
const tfdRow = (paFt) => D.TFD.rows.find((r) => r[0] === paFt);
const S = D.scenario;
const core = S({ seats: { pilot: 160, rearL: 190, rearR: 180 }, bags: [{ id: 'duffel', lb: 50, at: 'b2' }, { id: 'backpack', lb: 30, at: 'b1' }], fuelGal: 24 });
const fixed = S({ seats: { pilot: 160, rearL: 190, rearR: 180 }, bags: [{ id: 'duffel', lb: 50, at: 'b1' }, { id: 'backpack', lb: 30, at: 'b1' }], fuelGal: 24 });
const s2 = S({ seats: { pilot: 180, front: 140, rearL: 150 }, bags: [{ id: 'backpack', lb: 40, at: 'b1' }], fuelGal: 40 });
const trip = S({ seats: { pilot: 170, front: 170 }, bags: [{ id: 'carryon', lb: 50, at: 'b1' }], fuelGal: 50 });

// ---------------------------------------------------------------- the expected answer of every scored question
const EXP = {
  'WB1-01': { pick: 'firewall' }, 'WB1-02': 'choice', 'WB1-03': { num: 170 * 73 }, 'WB1-04': { num: (30 * 6 * 48) / 1000 },
  'WB1-05': { pick: 40 * ARM.b2 > 40 * ARM.b1 ? 'b2' : 'b1' }, 'WB1-06': { pick: 115 >= 108 && 115 <= 142 ? 'b2' : 'b1' },
  'WB2-01': { num: wb(s2).ramp.w }, 'WB2-02': { num: wb(s2).ramp.m / 1000 }, 'WB2-03': { num: wb(s2).to.cg }, 'WB2-04': { env: [wb(s2).to.cg, wb(s2).to.w] },
  'WB2-05': { env: [fwd(2400), 2400] }, 'WB2-06': { num: 2556 - 8 },
  'WB2-07': { pick: (() => { const L = S({ seats: { pilot: 170, front: 150 }, bags: [{ id: 'backpack', lb: 20, at: 'b1' }, { id: 'duffel', lb: 60, at: 'b2' }], fuelGal: 40 }), f = failsOf(L); return f.length === 1 && f[0] === 'bag2' && inside(wb(L).to.cg, wb(L).to.w) ? 'row:b2' : 'MISMATCH ' + f; })() },
  'WB2-08': 'choice', 'WB2-09': { num: (120 * ARM.rear) / 1000 },
  'WB3-01': { pick: (() => { const a = wb(core), f = wb(fixed); return a.to.w === f.to.w && f.to.cg < a.to.cg ? 'arrow:left' : 'MISMATCH'; })() },
  'WB3-02': { num: (50 * (ARM.b2 - ARM.b1)) / 2451 }, 'WB3-03': 'choice',
  'WB3-04': { env: (() => { const t = S({ ...trip, seats: trip.seats, bags: trip.bags, fuelGal: 50, burnGal: 3 * 8.5 }), r = wb(t); return [r.ld.cg, r.ld.w]; })() },
  'WB3-05': { num: (2580 * 44 - 30 * ARM.b1) / (2580 - 30) }, 'WB3-06': 'choice',
  'WB4-01': 'choice', 'WB4-02': { num: 5000 + (29.92 - 30.12) * 1000 }, 'WB4-03': { num: 15 - 2 * 4.8 }, 'WB4-04': { num: densityAlt(4800, 30), loose: 60 },
  'WB4-05': { pick: ['cond:oat', 'cond:pa'] }, 'WB4-06': { num: cell(T2550, 2000, 30, 1) - cell(T2550, 2000, 10, 1) }, 'WB4-07': 'choice',
  'WB5-01': 'choice', 'WB5-02': { cell: ['to2550', 3000, 20, 0] }, 'WB5-03': { cell: ['to2550', 3000, 20, 1] }, 'WB5-04': { num: interp(T2550, 2500, 25, 1) },
  'WB5-05': { num: 2240 * windF(9) }, 'WB5-06': { num: 1890 * windF(-4) }, 'WB5-07': { num: 1890 + 0.15 * 1110 },
  'WB5-08': { pick: (() => { const tot = cell(T2550, 2000, 10, 1) + 0.15 * cell(T2550, 2000, 10, 0); return tot * 1.5 > 2800 ? 'mark:C' : 'MISMATCH'; })() },
  'WB6-01': { cell: ['ld2550', 4000, 20, 0] }, 'WB6-02': { cell: ['ld2550', 4000, 20, 1] }, 'WB6-03': { num: cell(L2550, 4000, 20, 1) * windF(18) }, 'WB6-04': { num: cell(L2550, 4000, 20, 1) + 0.45 * cell(L2550, 4000, 20, 0) }, 'WB6-05': 'choice',
  'WB7-01': { num: climbAt(4000, 20) }, 'WB7-02': { num: (555 * 60) / 63 }, 'WB7-03': { num: tfdRow(6000)[5] - tfdRow(2000)[5] },
  'WB7-04': { num: (() => { const row = D.CRUISE.rows.find((r) => r[0] === 6000 && r[1] === 2500); return (120 / (row[3] - 14)) * row[4]; })() }, 'WB7-05': 'choice',
  'WB8-01': 'choice', 'WB8-02': { env: [wb(fixed).to.cg, wb(fixed).to.w] }, 'WB8-03': 'choice', 'WB8-04': 'choice',
};

// ---------------------------------------------------------------- 1. the bank: counts, structure, answers
const ids = BANK.map((q) => q.id);
ok(BANK.length === 50, `50 questions (found ${BANK.length})`);
ok(new Set(ids).size === ids.length, 'every ID is unique');
for (const [g, n] of Object.entries(COUNTS)) ok(BANK.filter((q) => q.g === g).length === n, `${g} (${GROUPS[g]}): ${n} questions`);
ok(ids.every((id) => /^WB\d-\d\d$/.test(id) && id.startsWith(BANK.find((q) => q.id === id).g)), 'IDs are WB<group>-<nn> and match their group');
const types = {}; for (const q of BANK) types[q.type] = (types[q.type] || 0) + 1;
ok(Object.keys(types).length >= 5, `mixed types: ${Object.entries(types).map(([k, v]) => `${k} ${v}`).join(', ')}`);
const stepOf = (ref) => { const [id, n] = ref.split('/'); const L = LESSONS.find((l) => l.id === id); return L && L.steps[+n]; };
for (const q of BANK) {
  const a = q.a, e = EXP[q.id], tag = q.id;
  ok(q.obj && q.assume && q.q && Array.isArray(q.sol) && q.sol.length, `${tag}: has objective, assumptions, question, worked solution`);
  ok(q.src?.length && q.src.every((k) => D.SRC[k]), `${tag}: sources exist (${q.src.join(', ')})`);
  ok(['verified', 'transcribed'].includes(q.data), `${tag}: data status stated (${q.data})`);
  ok(!!stepOf(q.study), `${tag}: Study link ${q.study} exists`);
  if (!e) { ok(false, `${tag}: no expected answer in the checker`); continue; }
  if (a.kind === 'choice') {
    ok(e === 'choice', `${tag}: written question`);
    ok(a.choices.filter((c) => c.ok).length === 1, `${tag}: exactly one right choice`);
    ok(a.choices.length >= 3 && a.choices.filter((c) => !c.ok).every((c) => c.fb), `${tag}: ${a.choices.length} choices, every distractor explains itself`);
  } else if (a.kind === 'num') {
    ok(near(a.v, e.num, e.loose || 1e-6 * Math.max(1, Math.abs(e.num)) + 1e-9), `${tag}: answer ${a.v} = independent ${+e.num.toFixed(4)}${e.loose ? ` (within ${e.loose}: a chart reading)` : ''}`);
    ok(a.unit && a.tol > 0 && a.dp != null, `${tag}: unit ${a.unit}, tolerance ±${a.tol}, ${a.dp} decimals`);
    for (const t of a.traps || []) ok(Math.abs(t.v - e.num) > a.tol && t.fb, `${tag}: trap ${t.v} lies outside the tolerance and has feedback`);
    // a trap that names a number is that number, recomputed here
    const TRAPV = { 'WB5-04': { 1300: interp(T2550, 2500, 25, 0), 2330: interp(T2550, 3000, 25, 1), 2112.5: interp(T2550, 2000, 25, 1) }, 'WB4-06': { 175: cell(T2550, 2000, 30, 0) - cell(T2550, 2000, 10, 0) } }[q.id];
    if (TRAPV) for (const t of a.traps) ok(TRAPV[t.v] != null && near(TRAPV[t.v], t.v, 1e-9), `${tag}: trap ${t.v} is what its feedback says (${TRAPV[t.v]})`);
    // highlighted table cells: the right answer's cells hold the numbers its solution uses, and a trap's cells differ
    if (a.cells) { const tb = D.TABLES[a.tab], vals = a.cells.map(([i, j, c]) => tb.rows[i][j][c]); ok(vals.every((v) => q.sol.join(' ').replace(/,/g, '').includes(String(v))), `${tag}: highlighted cells ${vals.join(', ')} appear in the solution`);
      for (const t of a.traps || []) if (t.cells) ok(JSON.stringify(t.cells) !== JSON.stringify(a.cells), `${tag}: trap ${t.v} highlights its own cells`); }
  } else if (a.kind === 'env') {
    ok(near(a.cg, e.env[0], 1e-6) && near(a.w, e.env[1], 1e-6), `${tag}: point ${a.cg.toFixed(3)} in, ${a.w} lb = independent ${e.env[0].toFixed(3)}, ${e.env[1]}`);
    for (const t of a.traps || []) ok(Math.abs(t.cg - e.env[0]) > a.tolCG || (t.w != null && Math.abs(t.w - e.env[1]) > a.tolW), `${tag}: trap point lies outside the tolerance`);
  } else if (a.kind === 'pick') {
    const right = [].concat(a.right).sort(), want = [].concat(e.pick).sort();
    ok(JSON.stringify(right) === JSON.stringify(want), `${tag}: answer ${right.join('+')} = independent ${want.join('+')}`);
    if (a.options) ok(right.every((r) => a.options.some((o) => o.id === r)) && new Set(a.options.map((o) => o.id)).size === a.options.length, `${tag}: answer is one of ${a.options.length} distinct options`);
    if (q.id === 'WB1-01') { const f = a.options.find((o) => o.id === 'firewall'); ok(near(f.at[2], -(1.552 + 0), 1e-6), 'WB1-01: the firewall hotspot sits at station 0 (z = −1.552 m in the model)'); }
  } else if (a.kind === 'cell') {
    const [tid, paFt, oat, col] = e.cell, tab = D.TABLES[tid];
    ok(a.tab === tid && tab.pa[a.i] === paFt && tab.t[a.j] === oat && a.c === col, `${tag}: cell is ${tid} ${paFt} ft, ${oat} °C, ${col ? 'total' : 'ground roll'} (${tab.rows[a.i][a.j][a.c]} ft)`);
    ok(q.sol.join(' ').includes(D.fmt(tab.rows[a.i][a.j][a.c])), `${tag}: the worked solution quotes ${D.fmt(tab.rows[a.i][a.j][a.c])}`);
  }
}

// ---------------------------------------------------------------- 2. published cross-checks
for (const c of D.CROSS) { const v = interp(D.TABLES[c.table], c.pa, c.oat, c.col); ok(Math.abs(v - c.expect) <= 5, `cross-check: ${c.what}: table gives ${v}, Information Manual ${c.expect}`); }
{ const s = D.SAMPLE, w = s.rows.reduce((a, r) => a + r[1], 0), m = s.rows.reduce((a, r) => a + r[2], 0);
  ok(w === s.ramp[0] && near(m, s.ramp[1], 0.05), `Section 6 sample: rows add to ${w} lb, ${m.toFixed(1)} (printed ramp ${s.ramp[0]}, ${s.ramp[1]})`);
  ok(w + s.taxi[0] === s.takeoff[0] && near(m + s.taxi[1], s.takeoff[1], 0.05), `Section 6 sample: takeoff ${w + s.taxi[0]} lb, ${(m + s.taxi[1]).toFixed(1)} (printed ${s.takeoff.join(', ')})`);
  ok(inside((s.takeoff[1] * 1000) / s.takeoff[0], s.takeoff[0]), `Section 6 sample: its takeoff point (${((s.takeoff[1] * 1000) / s.takeoff[0]).toFixed(2)} in at 2,550 lb) is inside the TCDS envelope`);
  ok(near((340 * 37) / 1000, 12.6, 0.05), 'Section 6 sample: 340 lb in the front seats printed as 12.6 matches the 37.0 in arm');
  ok(!near((56 * 95) / 1000, 4.6, 0.05), `KNOWN MISMATCH, reported: sample prints 56 lb in Area 1 as 4.6 (arm ${((4.6 * 1000) / 56).toFixed(1)}), not 95 × 56 = ${((56 * 95) / 1000).toFixed(2)}`); }
ok(near((100 * 120) / 8000, 1.5, 1e-9), 'PHAK weight-shift example: 100 lb moved 120 in, 8,000 lb airplane: 1.5 in');
ok(near(D.daExact(4800, 30), densityAlt(4800, 30), 2), `page density altitude ${D.daExact(4800, 30).toFixed(0)} ft = independent ${densityAlt(4800, 30).toFixed(0)} ft`);
for (const [w, want] of [[2550, 'to2550'], [2451, 'to2550'], [2400, 'to2400'], [2401, 'to2550'], [2300, 'to2400'], [2200, 'to2200'], [2100, 'to2200']]) ok(D.tableFor('takeoff', w)?.id === want, `table at or above ${w} lb: ${want}`);
ok(D.tableFor('takeoff', 2551) === null, 'no table above 2,550 lb');
ok(D.lookup(T2550, 4600, 45, 1).ok === false && D.lookup(T2550, 8600, 20, 1).ok === false, 'the page never extrapolates past the table (45 °C, 8,600 ft)');

// ---------------------------------------------------------------- 3. Study: structure, links, guided and solo answers, quoted numbers
const nSteps = LESSONS.reduce((s, L) => s + L.steps.length, 0);
ok(LESSONS.length === 9, `9 skills, ${nSteps} steps`);
for (const L of LESSONS) {
  const kinds = new Set(L.steps.map((s) => s.k));
  if (!L.final) ok(kinds.has('worked') && kinds.has('guided') && kinds.has('solo'), `${L.id}: worked example, guided attempt and independent attempt`);
  // ACS 6C PA.I.F elements, read in the FAA PDF on Dec 6, 2026: K1, K2a-f, K3, R1-R3, S1-S2
  { const codes = String(L.acs || '').split(/,\s*/), real = /^PA\.I\.F\.(K1|K2[a-f]?|K3|R[123]|S[12])$/; ok(codes.length > 0 && codes.every((c) => real.test(c)), `${L.id}: ACS elements ${L.acs} exist in task PA.I.F`); }
  for (const s of L.steps) {
    for (const t of s.terms || []) ok(!!TERMS[t], `${L.id} “${s.title}”: term ${t} is defined`);
    for (const m of `${s.body || ''} ${s.ask || ''} ${(s.clues || []).join(' ')}`.matchAll(/\{(\w+)\}/g)) ok(!!TERMS[m[1]], `${L.id} “${s.title}”: {${m[1]}} is defined`);
    if (s.choices) ok(s.choices.filter((c) => c.ok).length === 1, `${L.id} “${s.title}”: exactly one right choice`);
  }
}
ok(LESSONS.find((l) => l.final)?.id === 'decide', 'the last skill is the complete departure decision');
const ctxOf = (setup) => { const Sx = setup.S ? setup.S() : LOADS.fixed(); const P = Object.assign(D.perfBlank(), setup.P || {}); const c = D.compute(Sx); return { S: Sx, P, c, p: D.perf(P, c.takeoff.w) }; };
const GUIDED = { 'arm/2': 370 * 73, 'sheet/3': wb(S({ seats: { pilot: 200, front: 170 }, bags: [{ id: 'carryon', lb: 60, at: 'b1' }, { id: 'backpack', lb: 20, at: 'b2' }], fuelGal: 50 })).to.cg,
  'shift/2': (30 * 28) / 2451, 'air/2': 6200 + (29.92 - 29.72) * 1000, 'takeoff/2': interp(T2550, 2500, 25, 1), 'landing/1': cell(L2550, 4000, 20, 1) * windF(18),
  'climb/2': tfdRow(6000)[4] - tfdRow(2000)[4], 'faa/2': 30 * Math.sin((40 * Math.PI) / 180), 'faa/4': 30, 'faa/7': (11.5 + 10.9) / 2, 'decide/3': 4500 + (29.92 - 29.82) * 1000, 'decide/4': interp(T2550, 4600, 30, 1) };
// the FAA's charts: the answer worked out from the words of the question alone (runway number, wind, day, altitude, trip)
const faaAnswer = (ask) => {
  const num = (re) => { const m = ask.match(re); return m && +m[1].replace(/,/g, ''); }, rwy = num(/Runway (\d+)\./);
  if (rwy != null) { const from = num(/from (\d{3})/), kt = num(/at (\d+) knots/), a = ((from - rwy * 10) * Math.PI) / 180; return Math.abs(/headwind/.test(ask) ? kt * Math.cos(a) : kt * Math.sin(a)); }
  const b = /colder/.test(ask) ? 'cold' : /warmer/.test(ask) ? 'hot' : 'std', ft = /sea level/.test(ask) ? 0 : num(/cruise at ([\d,]+) feet/), rows = POW.blocks[b].rows, at = (j) => (rows[Math.floor(ft / 2000)][j] + rows[Math.ceil(ft / 2000)][j]) / 2, nm = num(/trip is ([\d,]+) nautical/);
  return nm ? (nm / at(6)) * at(5) : /airspeed/.test(ask) ? at(6) : at(3);
};
for (const L of LESSONS) L.steps.forEach((s, i) => {
  const ref = `${L.id}/${i}`;
  if (s.k === 'guided') { const got = s.ans(ctxOf(s.setup)); ok(GUIDED[ref] != null && near(got, GUIDED[ref], 1e-6), `guided ${ref}: ${+got.toFixed(4)} = independent ${GUIDED[ref] != null ? +GUIDED[ref].toFixed(4) : 'missing'}`); }
  if (s.k === 'solo') {
    let bad = 0, n = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const g = s.gen(D.seeded(seed)); n++; let want = null;
      if (L.id === 'arm') { const Sx = g.setup.S(), b = Sx.bags.find((x) => x.lb > 0); want = (b.lb * ARM[b.at]) / 1000; }
      if (L.id === 'sheet') want = wb(g.setup.S()).to.cg;
      if (L.id === 'shift') { const m = g.ask.match(/A (\d+) lb .*? in a ([\d,]+) lb airplane/); want = (+m[1] * (/rear seat/.test(g.ask) ? 36 : 28)) / +m[2].replace(/,/g, ''); }
      if (L.id === 'air') want = g.setup.P.elev + (29.92 - g.setup.P.altim) * 1000;
      if (L.id === 'takeoff') want = interp(T2550, g.setup.P.elev, g.setup.P.oat, /total/.test(g.ask) ? 1 : 0);
      if (L.id === 'landing') { const P = g.setup.P, gr = cell(L2550, P.elev, P.oat, 0), tot = cell(L2550, P.elev, P.oat, 1); want = (tot * windF(P.wind || 0)) + (P.grass ? 0.45 * gr * windF(P.wind || 0) : 0); }
      if (L.id === 'faa') want = faaAnswer(g.ask);
      if (L.id === 'climb') want = (g.setup.climb[0].fpm * 60) / g.setup.climb[0].gs;
      if (want == null || !near(g.ans, want, 1e-6)) bad++;
    }
    ok(bad === 0, `solo ${ref}: 300 fresh sets of values all match the independent answer${bad ? ` (${bad} did not)` : ''}`);
  }
});
// numbers the Study text quotes, recomputed
const cS2 = wb(s2), cCore = wb(core), cFixed = wb(fixed), cTrip = wb({ ...trip, burnGal: 25.5 });
const over = wb(S({ seats: { pilot: 190, front: 180, rearL: 170 }, bags: [{ id: 'backpack', lb: 30, at: 'b1' }], fuelGal: 53 }));
const bagL = S({ seats: { pilot: 170, front: 150 }, bags: [{ id: 'backpack', lb: 20, at: 'b1' }, { id: 'duffel', lb: 70, at: 'b2' }], fuelGal: 40 });
const Q = [
  ['sheet: ramp 2,455 lb, 106.31', near(cS2.ramp.w, 2455, 0) && near(cS2.ramp.m / 1000, 106.31, 0.005)],
  ['sheet: takeoff 2,447 lb, 105.93, CG 43.29 in, forward limit 39.97 in', near(cS2.to.w, 2447, 0) && near(cS2.to.m / 1000, 105.93, 0.005) && near(cS2.to.cg, 43.29, 0.005) && near(fwd(2447), 39.97, 0.005)],
  ['sheet evidence 1: ramp 2,593, takeoff 2,585 (35 over), CG 43.3 inside the CG range', over.ramp.w === 2593 && over.to.w === 2585 && near(over.to.cg, 43.3, 0.05)],
  ['core: 2,451 lb, CG 47.6, 0.30 aft of the limit', cCore.to.w === 2451 && near(cCore.to.cg, 47.6, 0.005) && near(cCore.to.cg - 47.3, 0.30, 0.005)],
  ['sheet evidence 3: Area 2 70 lb fails, the point is inside', failsOf(bagL).join() === 'bag2'],
  ['shift: duffel to Area 1 keeps 2,451 lb, CG 47.02, every check passes', cFixed.to.w === 2451 && near(cFixed.to.cg, 47.02, 0.005) && failsOf(fixed).length === 0],
  ['shift: weight-shift shortcut 0.57 in', near((50 * 28) / 2451, 0.57, 0.005)],
  ['shift: guided answer 47.37 and Area 2 at 80 lb', near(cFixed.to.cg + (30 * 28) / 2451, 47.37, 0.005)],
  ['shift: trip CG 41.7, burn 25.5 gal lowers it 153 lb and about 0.4 in', near(wb(trip).to.cg, 41.70, 0.01) && near(wb(trip).to.w - cTrip.ld.w, 153, 0) && near(wb(trip).to.cg - cTrip.ld.cg, 0.4, 0.05)],
  ['shift: duffel 40 lb leaves the CG legal but within 0.25 in of the aft limit', (() => { const c = wb(S({ ...core, bags: [{ id: 'duffel', lb: 40, at: 'b2' }, { id: 'backpack', lb: 30, at: 'b1' }] })).to.cg; return c <= 47.3 && 47.3 - c < 0.25; })()],
  ['air: 4,800 ft, 5.4 °C, density altitude about 7,560 (rule of thumb 7,750)', near(densityAlt(4800, 30), 7560, 40) && near(4800 + 120 * (30 - 5.4), 7750, 5)],
  ['takeoff: 3,000 ft, 20 °C: 1,310 and 2,240', cell(T2550, 3000, 20, 0) === 1310 && cell(T2550, 3000, 20, 1) === 2240],
  ['takeoff: grass +167, total 2,057; with 50% about 3,085', near(0.15 * 1110, 167, 0.5) && near(1890 + 166.5, 2057, 0.5) && near((1890 + 166.5) * 1.5, 3085, 0.5)],
  ['takeoff: cool to hot: 2,080 to 2,513 ft, density altitude up about 2,800 ft (3,100 to 5,900)', cell(T2550, 3000, 10, 1) === 2080 && near(interp(T2550, 3000, 35, 1), 2513, 0.5) && near(densityAlt(3000, 35) - densityAlt(3000, 10), 2800, 150) && near(densityAlt(3000, 10), 3100, 100) && near(densityAlt(3000, 35), 5900, 120)],
  ['landing: 675, 1,495, +304, 1,799', cell(L2550, 4000, 20, 0) === 675 && cell(L2550, 4000, 20, 1) === 1495 && near(0.45 * 675, 304, 0.5) && near(1495 + 303.75, 1799, 0.5)],
  ['climb: 555 fpm, 529 ft/NM, 1,586 ft at 3 NM', climbAt(4000, 20) === 555 && near((555 * 60) / 63, 529, 0.5) && near(((555 * 60) / 63) * 3, 1586, 0.5)],
  ['climb: 2,000 to 6,000 ft: 7 min, 1.4 gal, 9 NM', tfdRow(6000)[3] - tfdRow(2000)[3] === 7 && near(tfdRow(6000)[4] - tfdRow(2000)[4], 1.4, 1e-9) && tfdRow(6000)[5] - tfdRow(2000)[5] === 9],
  ['faa: runway 17, wind 140 at 25: 13 kt crosswind, 22 kt headwind (PHAK Sample Problem 10)', Math.round(xwParts(25, 30).cross + 1e-6) === 13 && Math.round(xwParts(25, 30).head) === 22],
  ['faa: 6,000 ft, 36 °F warmer: 2,450 RPM, 21.0 in, 11.5 gal/h, 161 kt (PHAK Sample Problem 7)', [2450, 21, null, 11.5, 161].every((v, k) => v == null || POW.blocks.hot.rows[3][k + 2] === v)],
  ['faa: wind 270 at 25: runway 25 about 9, runway 31 about 16, runway 36 all 25', [20, 40, 90].map((a) => Math.round(25 * Math.sin((a * Math.PI) / 180))).join() === '9,16,25'],
  ['faa: 12,000 ft standard: 18.8 in, 10.9 gal/h, 163 kt; 326 NM in 2 h, 21.8 gal', POW.blocks.std.rows[6].slice(3).join() === '18.8,6.1,10.9,163,188' && 326 / 163 === 2 && near(2 * 10.9, 21.8, 1e-9)],
  ['faa: 10,000 ft cold: 160 kt, 11.5 gal/h; 280 NM at 140 kt: 2 h, 23 gal; without the wind about 20', POW.blocks.cold.rows[5][6] === 160 && POW.blocks.cold.rows[5][5] === 11.5 && 280 / 140 === 2 && Math.round((280 / 160) * 11.5) === 20],
  ['decide: 4,600 ft, density altitude about 7,300, chart 2,859, with margin 4,289 > 3,800', near(densityAlt(4600, 30), 7300, 120) && near(interp(T2550, 4600, 30, 1), 2859, 0.5) && near(interp(T2550, 4600, 30, 1) * 1.5, 4289, 0.6)],
  ['decide: 10 gal less fuel leaves the CG at 47.6 (still out)', near(wb({ ...core, fuelGal: 14 }).to.cg, 47.6, 0.05) && wb({ ...core, fuelGal: 14 }).to.cg > 47.3],
  ['decide: a fix exists at the same weight with every check passing', failsOf(fixed).length === 0 && wb(fixed).to.w === wb(core).to.w],
  ['decide: one change (morning 10 °C, or a 12 kt headwind) makes the margin fit 3,800 ft', interp(T2550, 4600, 10, 1) * 1.5 <= 3800 && interp(T2550, 4600, 30, 1) * windF(12) * 1.5 <= 3800],
];
for (const [m, c] of Q) ok(!!c, 'Study text: ' + m);
// handbook drawer
ok(PASSAGES.every((p) => DOCS[p.doc] && SECTIONS.some((s) => String(s.n) === String(p.sec))), `handbook: ${PASSAGES.length} passages, each tied to a document and a section`);
ok(PASSAGES.filter((p) => p.table).every((p) => D.TABLES[p.table]), 'handbook: every table passage draws a real table');
ok(!PASSAGES.some((p) => /item "/.test(p.page)), 'handbook: no invented item names in page references');

// ---------------------------------------------------------------- report
console.log(out.concat(fails).join('\n'));
console.log(`\n${out.length} passed, ${fails.length} failed`);
if (process.argv.includes('--doc')) {
  const row = (q) => { const a = q.a; let ans = '';
    if (a.kind === 'num') ans = `${D.fmt(a.v, a.dp)} ${a.unit} (±${a.tol})`; else if (a.kind === 'choice') ans = a.choices.find((c) => c.ok).t; else if (a.kind === 'env') ans = `${a.cg.toFixed(2)} in at ${D.fmt(a.w)} lb (±${a.tolCG} in, ±${a.tolW} lb)`;
    else if (a.kind === 'pick') ans = [].concat(a.right).join(' + '); else if (a.kind === 'cell') { const t = D.TABLES[a.tab]; ans = `${t.name}: ${t.pa[a.i]} ft, ${t.t[a.j]} °C, ${a.c ? 'total' : 'ground roll'} = ${D.fmt(t.rows[a.i][a.j][a.c])} ft`; }
    return `| ${q.id} | ${q.type} | ${q.obj} | ${ans.replace(/\|/g, '/')} | ${q.src.map((k) => D.SRC[k].short).join('; ')} | ${q.data} | ${q.study} |`; };
  const doc = `# Section 5: Weight, Balance and Performance (performance/)

Generated by \`node walkaround/check-wb.mjs --doc\`. Checker result: **${out.length} passed, ${fails.length} failed**.

## What the page is
- One workspace beside the parked Cessna 172S: the loading (people, bags, fuel, fuel used) and the day (elevation, altimeter, temperature, wind, surface, runway, obstacle, margin) drive the airplane, the worksheet, the CG envelope, the conditions card, the handbook table, the runway (to scale) and the climb side view together. Undo and "Compare from here" keep a second version on screen.
- Study: ${LESSONS.length} skills, ${nSteps} steps (${LESSONS.map((L) => `${L.n} ${L.title}`).join('; ')}).
- Test: ${BANK.length} scored questions, groups ${Object.entries(COUNTS).map(([g, n]) => `${g} ${n}`).join(', ')}; types ${Object.entries(types).map(([k, v]) => `${k} ${v}`).join(', ')}.

## How the answers were checked
Every scored answer is recomputed in this checker with its own arithmetic (weights and moments, the forward-limit line, the standard atmosphere, bilinear interpolation, the wind and grass notes, the climb and cruise sums). Table values are the transcribed data; the cross-checks below tie them to the Cessna Information Manual.

## Cross-checks with published numbers
${D.CROSS.map((c) => `- ${c.what}: ${interp(D.TABLES[c.table], c.pa, c.oat, c.col)} ft from the tables, ${c.expect} ft in the Information Manual.`).join('\n')}
- Section 6 sample (Figure 6-5): the printed rows add to the printed ramp and takeoff totals (2,558 / 113.2 and 2,550 / 112.8).
- Known mismatch (reported to the student and in the drawer): the sample prints 56 lb in Baggage Area 1 as moment 4.6 (an arm of about 82 in); the worksheet arm used here is 95 in.

## Sources and their status
${Object.values(D.SRC).map((s) => `- ${s.name}: **${s.status}**${s.link ? ` (${s.link})` : ''}${s.note ? `. ${s.note}` : ''}`).join('\n')}

## The 50 questions
| ID | Type | Objective | Answer | Source | Data | Study |
|---|---|---|---|---|---|---|
${BANK.map(row).join('\n')}
`;
  fs.writeFileSync('../docs/weight-balance-performance.md', doc);
  console.log('wrote docs/weight-balance-performance.md');
}
process.exit(fails.length ? 1 : 0);
