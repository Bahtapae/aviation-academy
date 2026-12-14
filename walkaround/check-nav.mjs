// Section 9, Charts and navigation: checks every number the section shows against a second, independent computation,
// and checks the words for the rules the brief set. Run from walkaround/:
//   node check-nav.mjs           the checks (exit 1 if any fails)
//   node check-nav.mjs --doc     also writes ../docs/charts-and-navigation.md (the numbers, the sources, the limits)
// How it is independent: the page computes a true course as the grid bearing minus the lean of the meridian at the
// middle of the line (geo.js trueCourse). Here the course is the angle, measured clockwise, between the course line
// and the meridian's own direction vector at each drawn meridian the line crosses, worked out from the projection
// formula (x = 60 (lon - lon0) cos lat, y = 60 (lat - lat0)) by differentiating it, not by calling geo.js. Distances
// come from the two airports' latitudes and longitudes, re-projected. The highest ground and the maximum elevation
// figures are sampled on a grid ten times finer than the page's. Tolerances: 1° and 0.5 NM, as the brief asks.
import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const DOC = process.argv.includes('--doc');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-nav-'));
const entry = path.join(dir, 'entry.mjs');
const src = path.resolve('src');
fs.writeFileSync(entry, `
export * as G from ${JSON.stringify(path.join(src, 'airspace/geo.js'))};
export * as N from ${JSON.stringify(path.join(src, 'nav/navgeo.js'))};
export { PART1, NUM } from ${JSON.stringify(path.join(src, 'nav/part1.js'))};
export { judge } from ${JSON.stringify(path.join(src, 'nav/plotter.js'))};
export { BANK } from ${JSON.stringify(path.join(src, 'airspace/bank.js'))};
export { PARTS as AS_PARTS } from ${JSON.stringify(path.join(src, 'airspace/lessons.js'))};
`);
await esbuild.build({ entryPoints: [entry], bundle: true, platform: 'node', format: 'esm', outfile: path.join(dir, 'out.mjs'), loader: { '.json': 'json' }, logLevel: 'warning' });
const { G, N, PART1, NUM, judge, BANK, AS_PARTS } = await import(path.join(dir, 'out.mjs'));
fs.rmSync(dir, { recursive: true, force: true });

let fails = 0, passes = 0;
const out = [];
const ok = (cond, what, detail = '') => { if (cond) passes++; else fails++; out.push(`${cond ? 'PASS' : 'FAIL'}  ${what}${detail ? '  (' + detail + ')' : ''}`); return cond; };
const say = (s) => out.push('      ' + s);
const D2R = Math.PI / 180, norm = (d) => ((d % 360) + 360) % 360, ang = (a, b) => { const d = Math.abs(norm(a) - norm(b)); return Math.min(d, 360 - d); };
const d3 = (d) => String(Math.round(norm(d)) % 360 || 360).padStart(3, '0');
const R = G.REGION, LAT0 = R.geo.lat, LON0 = R.geo.lon;

// ---------------------------------------------------------------- the independent geometry
const toLL = (x, y) => { const lat = LAT0 + y / 60; return [lat, LON0 + x / (60 * Math.cos(lat * D2R))]; };
const toXY = (lat, lon) => [(lon - LON0) * 60 * Math.cos(lat * D2R), (lat - LAT0) * 60];
// direction of true north on the chart at a point: d(x, y)/d(lat) at constant longitude
const northVec = (x, y) => { const [lat, lon] = toLL(x, y); return [-(lon - LON0) * 60 * Math.sin(lat * D2R) * D2R, 60]; };
const cwAngle = (n, c) => norm(-Math.atan2(n[0] * c[1] - n[1] * c[0], n[0] * c[0] + n[1] * c[1]) / D2R);
// true course of A->B read at the meridian lon where the line crosses it (bisection on the longitude along the line)
function tcAt(A, B, lon) {
  const f = (t) => toLL(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t)[1] - lon;
  let lo = -1, hi = 2; if (Math.sign(f(lo)) === Math.sign(f(hi))) return null;
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (Math.sign(f(m)) === Math.sign(f(lo))) lo = m; else hi = m; }
  const t = (lo + hi) / 2, P = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
  return { t, at: P, tc: cwAngle(northVec(...P), [B[0] - A[0], B[1] - A[1]]) };
}
// the course at the drawn meridian nearest the middle of the line, as a student measures it (PHAK 16-5)
function courseOf(A, B) {
  const lons = []; for (let lon = Math.ceil(Math.min(toLL(...A)[1], toLL(...B)[1]) * 2) / 2; lon <= Math.max(toLL(...A)[1], toLL(...B)[1]); lon += 0.5) lons.push(lon);
  const all = lons.map((lon) => tcAt(A, B, lon)).filter(Boolean).sort((p, q) => Math.abs(p.t - 0.5) - Math.abs(q.t - 0.5));
  const mid = cwAngle(northVec((A[0] + B[0]) / 2, (A[1] + B[1]) / 2), [B[0] - A[0], B[1] - A[1]]);
  return { atMeridian: all[0] || null, mid, all };
}
const distOf = (A, B) => { const a = toXY(...toLL(...A)), b = toXY(...toLL(...B)); return Math.hypot(b[0] - a[0], b[1] - a[1]); };
const greatCircle = (A, B) => { const [la1, lo1] = toLL(...A).map((v) => v * D2R), [la2, lo2] = toLL(...B).map((v) => v * D2R); return 60 / D2R * Math.acos(Math.min(1, Math.sin(la1) * Math.sin(la2) + Math.cos(la1) * Math.cos(la2) * Math.cos(lo2 - lo1))); };
const ap = (id) => { const a = R.airports.find((q) => q.id === id); return [a.x, a.y]; };

out.push('Section 9, Charts and navigation: check-nav.mjs', '');
// ---------------------------------------------------------------- 1. variation and the helpers
out.push('1. Variation');
ok(R.variation && R.variation.deg === 10 && R.variation.dir === 'W', 'region variation is 10° West', JSON.stringify(R.variation));
ok(G.trueToMag(276) === 286 && G.magToTrue(286) === 276 && G.trueToMag(355) === 5, 'west is best: true + 10 = magnetic (276 -> 286, 355 -> 005)');

// ---------------------------------------------------------------- 2. the legs
out.push('', '2. Legs (true course at the meridian nearest the middle; distance on the chart)');
const legs = [['practice', 'KXYZ', 'KXYW'], ['worked', 'KXYW', 'KXYN']];
const legRows = [];
for (const [k, a, b] of legs) {
  const L = N.LEGS[k], A = ap(a), B = ap(b), C = courseOf(A, B), nm = distOf(A, B);
  ok(C.atMeridian && ang(C.atMeridian.tc, L.tc) <= 1, `${k} ${a}->${b} true course`, `page ${L.tc.toFixed(2)}, here ${C.atMeridian?.tc.toFixed(2)} at ${C.atMeridian ? Math.round(C.atMeridian.t * 100) + '%' : '-'} along`);
  ok(Math.abs(nm - L.nm) <= 0.5, `${k} distance`, `page ${L.nm.toFixed(2)} NM, here ${nm.toFixed(2)} NM; great circle ${greatCircle(A, B).toFixed(2)} NM`);
  ok(ang(L.mc, C.atMeridian.tc + 10) <= 1, `${k} magnetic course = true + 10`, `${d3(L.mc)}°M`);
  ok(Math.abs(L.sm - nm / 0.868976) <= 0.5, `${k} statute miles`, `${L.sm.toFixed(1)} SM`);
  legRows.push([`${a} to ${b}`, d3(C.atMeridian.tc), d3(C.atMeridian.tc + 10), nm.toFixed(1), (nm / 0.868976).toFixed(1), d3(C.atMeridian.tc + 180)]);
}
{ const P = N.LEGS.practice, C = courseOf(P.a, P.b);
  ok(Math.round(P.tc) === 276 && Math.round(P.nm) === 27, 'practice leg is the brief\'s "about 276°T, 27 NM"', `${d3(P.tc)}°T, ${P.nm.toFixed(1)} NM`);
  ok(C.all.length >= 1 && C.atMeridian.t > 0.3 && C.atMeridian.t < 0.7, 'a drawn meridian crosses the practice leg near its middle', C.all.map((q) => `${Math.round(q.t * 100)}%`).join(', ')); }

// ---------------------------------------------------------------- 3. terrain and MEF
out.push('', '3. Highest ground on the course and the maximum elevation figures (MEF)');
{ const P = N.LEGS.practice; let hi = -1e9;
  for (let i = 0; i <= 4000; i++) { const t = i / 4000, x = P.a[0] + (P.b[0] - P.a[0]) * t, y = P.a[1] + (P.b[1] - P.a[1]) * t; hi = Math.max(hi, G.elevFt(x, y)); }
  ok(Math.abs(hi - P.hiFt) <= 50, 'highest ground under the practice course', `page ${Math.round(P.hiFt)} ft, here ${Math.round(hi)} ft`); }
const MEF = N.mefs(), mefRows = [];
for (const m of MEF) {
  let terr = -1e9;
  const step = 0.025;
  for (let y = Math.max(G.BOUNDS[1], (m.lat0 - LAT0) * 60); y < Math.min(G.BOUNDS[3], (m.lat1 - LAT0) * 60); y += step) {
    const lat = LAT0 + y / 60, xa = (m.lon0 - LON0) * 60 * Math.cos(lat * D2R), xb = (m.lon1 - LON0) * 60 * Math.cos(lat * D2R);
    for (let x = Math.max(G.BOUNDS[0], xa); x < Math.min(G.BOUNDS[2], xb); x += step) terr = Math.max(terr, G.elevFt(x, y));
  }
  const obs = R.land.obstacles.filter((o) => { const [la, lo] = toLL(o.x, o.y); return la >= m.lat0 && la < m.lat1 && lo >= m.lon0 && lo < m.lon1; }).sort((p, q) => q.msl - p.msl)[0];
  const want = obs && obs.msl > terr + 200 ? Math.ceil((obs.msl + 100) / 100) * 100 : Math.ceil((terr + 300) / 100) * 100;
  ok(want === m.ft, `MEF ${m.lat0}°N ${Math.abs(m.lon0)}°W quadrant`, `page ${m.ft}, here ${want} (highest terrain ${Math.round(terr)} ft${obs ? `, tallest obstacle ${obs.msl} ft MSL` : ''})`);
  const [la, lo] = toLL(...m.at); ok(la >= m.lat0 && la < m.lat1 && lo >= m.lon0 && lo < m.lon1, `  its label sits inside its quadrant`);
  mefRows.push([`${m.lat0.toFixed(1)}–${m.lat1.toFixed(1)}°N, ${Math.abs(m.lon1).toFixed(1)}–${Math.abs(m.lon0).toFixed(1)}°W`, String(Math.round(terr)), String(m.ft), `${Math.floor(m.ft / 1000)}${Math.round(m.ft % 1000 / 100)}`]);
}
{ const peak = N.feature('peak'), [la, lo] = toLL(peak.x, peak.y), m = MEF.find((q) => la >= q.lat0 && la < q.lat1 && lo >= q.lon0 && lo < q.lon1);
  ok(m && m.ft === Math.ceil((peak.elev + 300) / 100) * 100, 'The Ridge\'s peak quadrant MEF = peak + 300, rounded up to 100', `${peak.elev} -> ${m?.ft}`); }

// ---------------------------------------------------------------- 4. checkpoints
out.push('', '4. Checkpoints along the practice leg (NM from Aviationary; + = left of course)');
{ const P = N.LEGS.practice, A = P.a, B = P.b, Lx = B[0] - A[0], Ly = B[1] - A[1], L = Math.hypot(Lx, Ly);
  for (const c of N.checkpointCandidates()) {
    const px = c.at[0] - A[0], py = c.at[1] - A[1], along = (px * Lx + py * Ly) / L, left = (Lx * py - Ly * px) / L;
    ok(Math.abs(along - c.nm) <= 0.5 && Math.abs(left - c.off) <= 0.5, `${c.name}`, `${along.toFixed(1)} NM along, ${left >= 0 ? left.toFixed(1) + ' NM left' : (-left).toFixed(1) + ' NM right'}`);
  }
  const el = N.checkpointCandidates().find((c) => c.id === 'elevator'); ok(Math.abs(P.nm - el.nm - 2.4) <= 0.3, 'the grain elevator is about 2.4 NM before Cedar Flats', `${(P.nm - el.nm).toFixed(2)} NM`); }

// ---------------------------------------------------------------- 5. "Another one": every leg in the pool
out.push('', '5. "Another one" legs');
{ const pool = N.legPool(); let bad = 0, worst = 0, worstD = 0;
  for (const L of pool) { const C = courseOf(L.a, L.b), nm = distOf(L.a, L.b); const e = C.atMeridian ? ang(C.atMeridian.tc, L.tc) : 99; worst = Math.max(worst, e); worstD = Math.max(worstD, Math.abs(nm - L.nm));
    if (e > 1 || Math.abs(nm - L.nm) > 0.5 || !C.atMeridian || C.atMeridian.t < 0.2 || C.atMeridian.t > 0.8) bad++; }
  ok(pool.length >= 30, `pool has enough legs`, `${pool.length}`);
  ok(bad === 0, 'every pool leg: course within 1°, distance within 0.5 NM, a meridian in its middle', `worst ${worst.toFixed(2)}°, ${worstD.toFixed(2)} NM`); }

// ---------------------------------------------------------------- 6. the plotter's mistake messages
out.push('', '6. Plotter mistakes named (plotter.js judge)');
{ const P = N.LEGS.practice, k = (tc, nm) => judge({ tc, nm }, P, null).notes.map((q) => q.kind);
  ok(k(Math.round(P.recip), Math.round(P.nm)).includes('reciprocal'), 'reading the reciprocal', `${d3(P.recip)}`);
  ok(k(Math.round(P.mc), Math.round(P.nm)).includes('magnetic'), 'writing the magnetic course', `${d3(P.mc)}`);
  ok(k(Math.round(P.tc), +P.sm.toFixed(1)).includes('sm'), 'statute miles for nautical', `${P.sm.toFixed(1)}`);
  ok(k(Math.round(P.tc), +(P.nm * 1.852).toFixed(1)).includes('km'), 'kilometres', `${(P.nm * 1.852).toFixed(1)}`);
  ok(k(Math.round(P.tc + 90), Math.round(P.nm)).includes('parallel'), 'measured against a parallel (90° off)');
  const j = judge({ tc: Math.round(P.tc), nm: +P.nm.toFixed(1) }, P, null); ok(j.tcRight && j.nmRight && !j.notes.length, 'the right answer has no notes');
  const far = judge({ tc: Math.round(P.tc) + 4, nm: +P.nm.toFixed(1) }, P, { open: true, edgeOn: true, angleOff: 0.2, courseDist: 0.1, onMeridian: true, meridianDist: 0.1, along: 0.05 });
  ok(far.notes.some((q) => q.kind === 'far'), 'measured at a meridian near the end of the line');
  const edge = judge({ tc: Math.round(P.tc) + 4, nm: +P.nm.toFixed(1) }, P, { open: true, edgeOn: false, angleOff: 4, courseDist: 0.1, onMeridian: true, meridianDist: 0.1, along: 0.5 });
  ok(edge.notes.some((q) => q.kind === 'edge'), 'edge not along the course line'); }

// ---------------------------------------------------------------- 7. Part 1: sources, numbers, wording
out.push('', '7. Part 1 content');
{ const FAA = /^https:\/\/(www\.faa\.gov|aeronav\.faa\.gov)\//;
  for (const [i, s] of PART1.steps.entries()) {
    if (s.kind === 'end') continue;
    const srcs = [...(s.src || []), ...(s.figure ? [s.figure] : [])];
    ok(srcs.length > 0 && srcs.every((q) => FAA.test(q.url) && q.label), `step ${i + 1} (${s.name}) has FAA sources`, srcs.map((q) => q.label).join('; '));
  }
  const text = JSON.stringify(PART1.steps);
  const P = N.LEGS.practice;
  ok(text.includes(`${d3(P.tc)}°`), 'the checkride answer gives the computed true course', `${d3(P.tc)}°`);
  ok(text.includes(`${d3(P.mc)}°`), 'and the computed magnetic course', `${d3(P.mc)}°`);
  ok(text.includes('6.86') && text.includes('6,076.1') && text.includes('5,280'), 'chart scale and mile lengths as PHAK 16-2 and 16-11 give them');
  ok(text.includes('56 days'), 'sectional update cycle as the Chart Users\' Guide gives it (56 days)');
  ok(/Fictional|fictional/.test(text), 'Part 1 says the region is fictional'); }

// ---------------------------------------------------------------- 8. banned wording, Sections 8 and 9
out.push('', '8. Words that must not come back (true and magnetic are 10° apart here)');
{ const files = [...fs.readdirSync('src/airspace').filter((f) => /\.(js|json)$/.test(f)).map((f) => 'src/airspace/' + f), ...fs.readdirSync('src/nav').filter((f) => f.endsWith('.js')).map((f) => 'src/nav/' + f)];
  const BAN = [/true (and|=) ?magnetic (are|is) the same/i, /true\s*=\s*magnetic/i, /\btrue,? which is also magnetic\b/i, /no (magnetic )?variation (here|in this region)/i, /variation is (zero|0)/i];
  let hits = [];
  for (const f of files) { const t = fs.readFileSync(f, 'utf8'); for (const b of BAN) { const m = b.exec(t); if (m) hits.push(`${f}: "${m[0]}"`); } }
  ok(!hits.length, 'no "true and magnetic are the same" wording', hits.join('; ')); }

// ---------------------------------------------------------------- 9. Section 8 cruising altitudes with 10°W (14 CFR 91.159)
out.push('', '9. Section 8 airplanes cruising more than 3,000 ft above the ground: VFR cruising altitude by magnetic course');
{ const planes = [];
  for (const p of R.pieces) if (p.plane) planes.push([`Explore piece ${p.id}`, p.plane]);
  const walk = (o, where) => { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) { o.forEach((v, i) => walk(v, `${where}[${i}]`)); return; }
    if (o.plane && Number.isFinite(o.plane.alt) && Number.isFinite(o.plane.hdg)) planes.push([where, o.plane]); for (const [k, v] of Object.entries(o)) if (k !== 'plane') walk(v, where); };
  for (const q of BANK) walk(q, `Test ${q.id}`);
  for (const P of AS_PARTS) walk(P, `Study part ${P.id}`);
  let checked = 0; const bad = [];
  for (const [where, p] of planes) {
    const agl = p.alt - G.elevFt(p.x, p.y); if (agl <= 3000 || p.alt % 1000 !== 500) continue; checked++;
    const mc = norm(p.hdg + 10), thousands = Math.floor(p.alt / 1000), east = mc < 180;
    if (east !== (thousands % 2 === 1)) bad.push(`${where}: ${p.alt} ft, heading ${d3(p.hdg)}°T = ${d3(mc)}°M (${Math.round(agl)} ft AGL)`);
  }
  ok(!bad.length, `every cruising airplane flies a right altitude for its magnetic course (${checked} checked)`, bad.join('; '));
  for (const b of bad) say(b); }

out.push('', `${passes} passed, ${fails} failed.`);
console.log(out.join('\n'));

// ---------------------------------------------------------------- the doc
if (DOC) {
  const P = N.LEGS.practice;
  const md = `# Section 9: Charts and navigation (built from \`walkaround/src/nav/\`)

Written by \`node check-nav.mjs --doc\`. Every number below is computed from the fictional region (\`src/airspace/region.json\`) and checked a second way by check-nav.mjs. The region, its coordinates and its 10° West variation are fictional and for training only.

## The practice leg and the worked example

| Leg | True course | Magnetic course | NM | SM | Reciprocal |
|---|---|---|---|---|---|
${legRows.map((r) => `| ${r[0]} | ${r[1]}° | ${r[2]}° | ${r[3]} | ${r[4]} | ${r[5]}° |`).join('\n')}

The course is read where the line crosses the drawn meridian nearest its middle (PHAK 16-5). Highest ground under the practice course: ${Math.round(P.hiFt).toLocaleString('en-US')} ft MSL. The Ridge's peak, ${N.feature('peak').elev.toLocaleString('en-US')} ft, is about ${NUM.peakOff.toFixed(1)} NM north of the course.

## Maximum elevation figures

Rule (FAA Chart Users' Guide, 9 July 2026, PDF p.12): the highest terrain + 100 ft + 200 ft, or a taller obstacle's top + 100 ft, rounded up to the next 100 ft; printed as thousands and hundreds.

| Quadrant | Highest terrain (ft) | MEF (ft) | Printed |
|---|---|---|---|
${mefRows.map((r) => `| ${r[0]} | ${r[1]} | ${r[2]} | ${r[3]} |`).join('\n')}

## Sources

- PHAK chapter 16: https://www.faa.gov/sites/faa.gov/files/18_phak_ch16.pdf
- PHAK glossary: https://www.faa.gov/sites/faa.gov/files/21_phak_glossary.pdf
- FAA Chart Users' Guide (9 July 2026): https://aeronav.faa.gov/user_guide/cug-complete_20260709.pdf
- Private Pilot ACS, FAA-S-ACS-6C: https://www.faa.gov/training_testing/testing/acs/private_airplane_acs_6.pdf
- Airman Knowledge Testing Supplement FAA-CT-8080-2H (Figure 22): https://www.faa.gov/sites/faa.gov/files/training_testing/testing/supplements/sport_rec_private_akts.pdf

## Checks

\`node check-nav.mjs\`: ${passes} passed, ${fails} failed when this file was written.
`;
  fs.mkdirSync('../docs', { recursive: true }); fs.writeFileSync('../docs/charts-and-navigation.md', md); console.log('wrote ../docs/charts-and-navigation.md');
}
process.exit(fails ? 1 : 0);
