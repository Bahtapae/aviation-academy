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
export * as M from ${JSON.stringify(path.join(src, 'nav/navmath.js'))};
export { PART2, NUM2, ladderCheck, genHeading } from ${JSON.stringify(path.join(src, 'nav/part2.js'))};
export { PART3, HOME, tripCheck, tsdCheck, genTsd } from ${JSON.stringify(path.join(src, 'nav/part3.js'))};
export { buildNavlog } from ${JSON.stringify(path.join(src, 'nav/navlog.js'))};
export { TERMS } from ${JSON.stringify(path.join(src, 'nav/terms.js'))};
export { CRUISE, TFD, AC } from ${JSON.stringify(path.join(src, 'wb/data.js'))};
export { PART4, NUM4, WORK4, checkCheck, genCheck } from ${JSON.stringify(path.join(src, 'nav/part4.js'))};
export { PART5, NUM5 } from ${JSON.stringify(path.join(src, 'nav/part5.js'))};
export { PART6, NUM6, DIV_PROBLEM, divCheck, genDiv, divProblem } from ${JSON.stringify(path.join(src, 'nav/part6.js'))};
export * as F from ${JSON.stringify(path.join(src, 'nav/navfly.js'))};
export * as V from ${JSON.stringify(path.join(src, 'nav/vormath.js'))};
export { BANK as BANK9, SPREAD as SPREAD9 } from ${JSON.stringify(path.join(src, 'nav/bank9.js'))};
export { routeLegs } from ${JSON.stringify(path.join(src, 'nav/explore9.js'))};
`);
await esbuild.build({ entryPoints: [entry], bundle: true, platform: 'node', format: 'esm', outfile: path.join(dir, 'out.mjs'), loader: { '.json': 'json' }, logLevel: 'warning' });
const { G, N, PART1, NUM, judge, BANK, AS_PARTS, M, PART2, NUM2, ladderCheck, genHeading, PART3, HOME, tripCheck, tsdCheck, genTsd, buildNavlog, TERMS, CRUISE, TFD, AC,
  PART4, NUM4, WORK4, checkCheck, genCheck, PART5, NUM5, PART6, NUM6, DIV_PROBLEM, divCheck, genDiv, divProblem, F, V, BANK9, SPREAD9, routeLegs } = await import(path.join(dir, 'out.mjs'));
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
  for (const f of files) { const t = fs.readFileSync(f, 'utf8'); for (const b of BAN) for (const m of t.matchAll(new RegExp(b.source, b.flags + 'g'))) { if (/agonic/i.test(t.slice(Math.max(0, m.index - 160), m.index + 160))) continue; hits.push(`${f}: "${m[0]}"`); } }     // the agonic line is where they are the same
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


// ================================================================ Stage 2: Parts 2 and 3, recomputed a second way
// The wind triangle here is solved by vectors and bisection (find the heading whose air vector plus the wind vector
// points along the course), not with navmath's arcsine formula. The deviation card is read by its own interpolation.
// The tables are interpolated from wb/data.js rows directly. Tolerances: 0.05° and 0.05 kt for the triangle; whole
// degrees for the ladder rungs (a nav log rounds each rung); 0.05 min and 0.01 gal for times and fuel.
const vec = (deg, len) => [Math.sin(deg * D2R) * len, Math.cos(deg * D2R) * len];
function triangle(tc, tas, w) {                       // -> { th, gs, wca }, by bisection on the cross-track ground speed
  const wv = vec(w.dir + 180, w.spd);                 // the wind blows FROM dir, so it moves the air TOWARD dir + 180
  const cross = (h) => { const a = vec(h, tas), g = [a[0] + wv[0], a[1] + wv[1]], u = vec(tc, 1); return g[0] * u[1] - g[1] * u[0]; };
  let lo = tc - 60, hi = tc + 60;
  for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (Math.sign(cross(mid)) === Math.sign(cross(lo))) lo = mid; else hi = mid; }
  const th = (lo + hi) / 2, a = vec(th, tas), g = [a[0] + wv[0], a[1] + wv[1]];
  return { th: norm(th), gs: Math.hypot(...g), wca: th - tc };
}
const devCard = (mh, card) => {                       // the card's correction at a magnetic heading: in proportion between entries
  const m = norm(mh), F = card.for, D = card.steer.map((st, i) => { let d = st - F[i]; if (d > 180) d -= 360; if (d < -180) d += 360; return d; });
  for (let i = 0; i < F.length; i++) { const f0 = F[i], f1 = i + 1 < F.length ? F[i + 1] : 360; if (m >= f0 && m < f1) return D[i] + (D[(i + 1) % F.length] - D[i]) * (m - f0) / (f1 - f0); }
  return D[0];
};
function rungs({ tc, tas, wind, varDeg, varDir, card }) {   // the nav-log way: each rung rounded, worked from the rounded rung above
  const tcR = Math.round(norm(tc)) || 360, t = triangle(tcR, tas, wind), wca = Math.round(t.wca), th = norm(tcR + wca) || 360;   // on paper: from the whole-degree course
  const mh = norm(th + (varDir === 'W' ? varDeg : -varDeg)) || 360, dev = Math.round(devCard(mh, card)), ch = norm(mh + dev) || 360;
  return { tc: tcR, wca, th, mh, dev, ch, gs: t.gs, exact: t };
}
const lerpRows = (rows, x, col) => { for (let i = 0; i < rows.length - 1; i++) if (x >= rows[i][0] && x <= rows[i + 1][0]) return rows[i][col] + (rows[i + 1][col] - rows[i][col]) * (x - rows[i][0]) / (rows[i + 1][0] - rows[i][0]); return NaN; };
const near = (a, b, t) => Math.abs(a - b) <= t;
const T2 = M.TRIP, CARD = M.DEVCARD;

out.push('', '10. Part 2: the wind triangle and the heading ladder');
{ const r = rungs({ tc: T2.L.tc, tas: T2.tas, wind: T2.wind, varDeg: 10, varDir: 'W', card: CARD }), L = T2.lad;
  const ex = triangle(T2.L.tc, T2.tas, T2.wind);
  ok(near(ex.th, L.exact.th, 0.05) && near(ex.gs, L.exact.gs, 0.05), 'practice leg as drawn (the 3D flight): true heading and groundspeed by vectors match the page', `TH ${ex.th.toFixed(2)}°T, GS ${ex.gs.toFixed(2)} kt; page ${L.exact.th.toFixed(2)}, ${L.exact.gs.toFixed(2)}`);
  ok(near(r.exact.wca, L.paper.wca, 0.05) && near(r.exact.gs, L.paper.gs, 0.05), 'on paper, from the whole-degree course: WCA and groundspeed by vectors match the page', `from ${d3(L.tc)}°T: WCA ${r.exact.wca.toFixed(2)}°, GS ${r.exact.gs.toFixed(2)} kt; page ${L.paper.wca.toFixed(2)}, ${L.paper.gs.toFixed(2)}`);
  ok(['tc', 'wca', 'th', 'mh', 'dev', 'ch'].every((k) => r[k] === L[k]) && Math.round(r.gs) === T2.gs, 'practice leg ladder, rung by rung',
    `TC ${d3(r.tc)} ${r.wca >= 0 ? '+' : ''}${r.wca} = TH ${d3(r.th)} +10 = MH ${d3(r.mh)} ${r.dev >= 0 ? '+' : ''}${r.dev} = CH ${d3(r.ch)}, GS ${Math.round(r.gs)} kt`);
  const tri = triangle(L.tc, T2.tas, T2.wind), wv = vec(T2.wind.dir, T2.wind.spd), u = vec(L.tc, 1);
  say(`wind ${T2.wind.dir}°T at ${T2.wind.spd} kt: crosswind ${Math.abs(wv[0] * u[1] - wv[1] * u[0]).toFixed(2)} kt, headwind ${(wv[0] * u[0] + wv[1] * u[1]).toFixed(2)} kt, WCA ${tri.wca.toFixed(2)}°`);
  const g = M.GUIDED2, rg = rungs({ tc: g.tc, tas: g.tas, wind: g.wind, varDeg: g.variation.deg, varDir: g.variation.dir, card: CARD });
  ok(['wca', 'th', 'mh', 'dev', 'ch'].every((k) => rg[k] === g.lad[k]), 'the guided problem (east variation, wind from the left)', `TC ${d3(g.tc)} ${rg.wca} = ${d3(rg.th)} −${g.variation.deg} = ${d3(rg.mh)} +${rg.dev} = ${d3(rg.ch)}`);
  // the drift with no correction (Predict first): nose on the course, where does the airplane go?
  const wv2 = vec(T2.wind.dir + 180, T2.wind.spd), a = vec(T2.L.tc, T2.tas), gtrk = norm(Math.atan2(a[0] + wv2[0], a[1] + wv2[1]) / D2R), dr = M.drift(T2.L.tc, T2.tas, T2.wind);
  ok(near(gtrk, dr.track, 0.05), 'no correction: the track the page flies', `${gtrk.toFixed(2)}°T, drift ${(gtrk - T2.L.tc).toFixed(2)}°`);
  ok(NUM2.southOfPass > 2 && NUM2.southOfPass < 6, 'no correction: the airplane reaches the Ridge well south of the pass (the predict answer)', `${NUM2.southOfPass.toFixed(2)} NM south`);
  // the practice generator: 300 problems, every rung by the second method, and the limits it promises
  let bad = [], n = 0;
  for (let seed = 1; seed <= 300; seed++) { const p = M.headingProblem(seed); if (!p) { bad.push(`seed ${seed}: none`); continue; } n++;
    const q = rungs({ tc: p.tc, tas: p.tas, wind: p.wind, varDeg: p.variation.deg, varDir: p.variation.dir, card: CARD });
    if (!['wca', 'th', 'mh', 'dev', 'ch'].every((k) => q[k] === p.lad[k])) bad.push(`seed ${seed}: ${JSON.stringify(q)} vs ${JSON.stringify(p.lad)}`);
    if (Math.abs(q.wca) < 3 || Math.abs(q.wca) > 15) bad.push(`seed ${seed}: WCA ${q.wca}`); }
  ok(!bad.length && n === 300, `"Another one": 300 practice ladders agree, WCA 3° to 15°`, bad.slice(0, 3).join('; '));
  const ew = new Set(Array.from({ length: 60 }, (_, i) => M.headingProblem(i + 1).variation.dir)), lr = new Set(Array.from({ length: 60 }, (_, i) => Math.sign(M.headingProblem(i + 1).lad.wca)));
  ok(ew.size === 2 && lr.size === 2, 'practice gives east and west variation, and corrections both ways');
  // the named mistakes: each wrong ladder gets the name of its mistake
  const lc = (inp) => ladderCheck(g, inp).notes.map((x) => x.kind);
  const right = { wca: g.lad.wca, th: g.lad.th, mh: g.lad.mh, ch: g.lad.ch };     // the page passes the correction signed: left is minus
  const cases = [
    ['variation the wrong way', { ...right, mh: norm(g.lad.th + 10), ch: norm(g.lad.th + 10) + Math.round(devCard(norm(g.lad.th + 10), CARD)) }, 'var-way'],
    ['correction to the wrong side', { ...right, wca: -g.lad.wca, th: norm(g.tc + Math.abs(g.lad.wca)), mh: norm(g.tc + Math.abs(g.lad.wca) - 10), ch: norm(g.tc + Math.abs(g.lad.wca) - 10) + Math.round(devCard(norm(g.tc + Math.abs(g.lad.wca) - 10), CARD)) }, 'wca-side'],
    ['deviation the wrong way', { ...right, ch: norm(g.lad.mh - g.lad.dev) }, 'dev-way'],
    ['no deviation', { ...right, ch: g.lad.mh }, 'dev-none'],
  ];
  for (const [what, inp, kind] of cases) { const k = lc(inp); ok(k.includes(kind), `the ladder check names "${what}"`, k.join(', ')); }
  const rr = ladderCheck(g, right); ok(rr.notes.length === 0 && Object.values(rr.ok).every(Boolean), 'the right ladder gets no mistake notes');
  // deviation card: fictional, small, and the same card everywhere
  const devs = CARD.for.map((f, i) => CARD.steer[i] - f).map((d) => (d > 180 ? d - 360 : d < -180 ? d + 360 : d));
  ok([359, 29, 61, 91, 119].every((v, i) => CARD.steer[i] === v), 'the card agrees with the placard on the 3D Cessna (N 359, 30 29, 60 61, E 91, 120 119)', CARD.steer.slice(0, 5).join(' '));
  ok(CARD.fictional && devs.every((d) => Math.abs(d) <= 4) && CARD.for.length === 12, `N172AV's deviation card: 12 entries every 30°, at most 4°, marked fictional`, devs.join(' '));
  const t2 = JSON.stringify(PART2);
  ok([d3(L.th), d3(L.mh), d3(L.ch)].every((x) => t2.includes(x)) && t2.includes(`${L.wca}`), 'Part 2 text carries the computed headings', `${d3(L.th)} ${d3(L.mh)} ${d3(L.ch)}`);
}

out.push('', '11. Part 2: the real chart question (testing supplement Figure 58)');
{ const F58 = { for: [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330], steer: [0, 27, 56, 85, 116, 148, 181, 214, 244, 274, 303, 332] };   // read from the figure, Dec 14 2026
  const route = (th, varE) => { const mh = norm(th - varE); return { mh, ch: Math.round(norm(mh + devCard(mh, F58))) }; };
  const right = route(330 - 14, 16), varAdded = { mh: 316 + 16 }, wcaAdded = route(330 + 14, 16);
  varAdded.ch = Math.round(varAdded.mh + devCard(varAdded.mh, F58));
  const step = PART2.steps.find((s) => s.kind === 'real'), shown = step.choices.map((c) => +String(c[0]).replace(/<[^>]+>/g, '').match(/\d{3}/)[0]);
  ok(shown[step.answer] === right.ch, 'the answer: 330 − 14 = 316°T, − 16 = 300°M, card +3: 303', `${right.ch}°C`);
  ok(shown.includes(right.ch - 2 * 3) && shown.includes(varAdded.ch) && shown.includes(wcaAdded.ch), 'each wrong choice is one named mistake worked through the card', `deviation reversed ${right.ch - 6}, variation added ${varAdded.ch}, WCA added ${wcaAdded.ch}`);
}

out.push('', '12. Part 3: time, speed, distance and fuel');
{ const rows = CRUISE.rows.filter((r) => r[1] === 2500), tas = lerpRows(rows, 6500, 3), gph = lerpRows(rows, 6500, 4);
  ok(near(tas, T2.cruise.ktas, 1e-9) && Math.round(tas) === T2.tas && near(Math.round(gph * 10) / 10, T2.gph, 1e-9), '6,500 ft, 2,500 RPM from the cruise table rows (6,000 and 8,000)', `${tas.toFixed(2)} KTAS -> ${T2.tas}, ${gph.toFixed(2)} GPH -> ${T2.gph}`);
  const cl = (ft, col) => lerpRows(TFD.rows, ft, col), climb = { min: cl(6500, 3) - cl(1450, 3), gal: cl(6500, 4) - cl(1450, 4), nm: cl(6500, 5) - cl(1450, 5) };
  ok(near(Math.round(climb.min * 10) / 10, T2.climbR.min, 1e-9) && near(Math.round(climb.gal * 10) / 10, T2.climbR.gal, 1e-9) && near(Math.round(climb.nm * 10) / 10, T2.climbR.nm, 1e-9),
    'climb from 1,450 ft to 6,500 ft: the climb table at both ends, subtracted', `${climb.min.toFixed(2)} min, ${climb.gal.toFixed(2)} gal, ${climb.nm.toFixed(2)} NM`);
  const gs = Math.round(triangle(Math.round(T2.L.tc), T2.tas, T2.wind).gs), cruiseNm = T2.nm - Math.round(climb.nm * 10) / 10, cmin = cruiseNm / gs * 60, cgal = T2.gph * cruiseNm / gs;
  const tmin = Math.round(climb.min * 10) / 10 + cmin, tgal = Math.round(AC.taxiLb / AC.fuelLbPerGal * 10) / 10 + Math.round(climb.gal * 10) / 10 + cgal;
  ok(near(cmin, T2.cruiseMin, 0.05) && near(cgal, T2.cruiseGal, 0.01) && near(tmin, T2.total.min, 0.05) && near(tgal, T2.total.gal, 0.01), 'the leg: climb by the table, the rest at the cruise groundspeed, plus taxi',
    `cruise ${cruiseNm.toFixed(1)} NM: ${cmin.toFixed(2)} min, ${cgal.toFixed(3)} gal; total ${tmin.toFixed(2)} min, ${tgal.toFixed(3)} gal`);
  ok(near(T2.nm / gs * 60, T2.ete, 0.01) && T2.ete > 16.5 && T2.ete < 19, 'Predict first: the whole leg at cruise is closer to 18 than 15 minutes', `${(T2.nm / gs * 60).toFixed(2)} min at ${gs} kt GS; at TAS ${(T2.nm / T2.tas * 60).toFixed(2)} min`);
  const tc = tripCheck({ cmin: +cmin.toFixed(1), cgal: +cgal.toFixed(2), tmin: +tmin.toFixed(1), tgal: +tgal.toFixed(2) });
  ok(Object.values(tc.ok).every(Boolean), 'the blanks accept the answers worked this second way', JSON.stringify(tc.ok));
  const tasTrap = tripCheck({ cmin: +(cruiseNm / T2.tas * 60).toFixed(1), cgal: null, tmin: null, tgal: null }).notes.map((q) => q.kind);
  ok(tasTrap.includes('tas-gs'), 'cruise time worked with the true airspeed is named', tasTrap.join(', '));
  const hrsTrap = tripCheck({ cmin: +cmin.toFixed(1), cgal: +(T2.gph * cmin).toFixed(1), tmin: null, tgal: null }).notes.map((q) => q.kind);
  ok(hrsTrap.includes('fuel-min'), 'fuel worked with minutes for hours is named', hrsTrap.join(', '));
  // the way home (worked example)
  const H = HOME, hr = rungs({ tc: H.tc, tas: H.tas, wind: T2.wind, varDeg: 10, varDir: 'W', card: CARD }), hcl = { min: cl(5500, 3) - cl(1480, 3), gal: cl(5500, 4) - cl(1480, 4), nm: cl(5500, 5) - cl(1480, 5) };
  const hgs = Math.round(hr.gs), hcn = T2.nm - Math.round(hcl.nm * 10) / 10;
  ok(Math.round(hr.gs) === H.gs && near(hcn / hgs * 60, H.cruiseMin, 0.05) && near(H.tas, Math.round(lerpRows(CRUISE.rows.filter((r) => r[1] === 2500), 5500, 3)), 0), 'the way home at 5,500 ft (worked example)',
    `TC ${d3(H.tc)}°T, ${H.tas} KTAS, GS ${hgs} kt, climb ${hcl.min.toFixed(1)} min, cruise ${hcn.toFixed(1)} NM ${(hcn / hgs * 60).toFixed(1)} min`);
  ok(norm(H.tc + 10) < 180 && H.alt % 2000 === 1500, 'the way home flies an odd thousand + 500 for its eastbound magnetic course (14 CFR 91.159)', `${d3(H.tc + 10)}°M at ${H.alt.toLocaleString('en-US')} ft`);
  // the practice generator
  let bad = [];
  for (let seed = 1; seed <= 300; seed++) { const p = M.tsdProblem(seed), gsx = p.tas - p.comp;
    if (gsx !== p.gs || !near(p.min, p.nm / gsx * 60, 1e-9) || !near(p.gal, p.gph * p.nm / gsx, 1e-9) || !CRUISE.rows.some((r) => r[0] === p.pa && r[1] === p.rpm && r[3] === p.tas && r[4] === p.gph)) bad.push(`seed ${seed}`);
    const inp = { gs: gsx, min: +(p.nm / gsx * 60).toFixed(1), gal: +(p.gph * p.nm / gsx).toFixed(1) }, t = tsdCheck(p, inp), t2 = genTsd(seed).check(inp);
    if (!t.right || !t2.right) bad.push(`seed ${seed} check`);
    const trap = tsdCheck(p, { gs: p.tas, min: +(p.nm / p.tas * 60).toFixed(1), gal: null }).notes.map((q) => q.kind); if (!trap.includes('tas-gs')) bad.push(`seed ${seed}: TAS for GS not named`); }
  ok(!bad.length, '"Another one": 300 time and fuel problems, from real table rows, accepted when right', bad.slice(0, 3).join('; '));
  // true airspeed: the rule of thumb and the flight computer
  const isa = 15 - 1.98 * 6.5, Tk = isa + 273.15, sigma = Math.pow(1 - 6.8756e-6 * 6500, 5.2559) * 288.15 / Tk, tasX = 103 / Math.sqrt(sigma);
  ok(near(tasX, M.tasExact(103, 6500, Math.round(isa)), 0.3) && Math.round(103 * 1.13) === Math.round(M.tasRule(103, 6500)), 'true airspeed at 6,500 ft: flight computer and the PHAK 8-9 2% rule', `103 KCAS: ${tasX.toFixed(1)} KTAS (density), ${(103 * 1.13).toFixed(1)} by the rule`);
  // Figure 35
  const f35 = 2 * 11.5 * (105 / (156 - 16)), s35 = PART3.steps.find((s) => s.kind === 'real'), sh = s35.choices.map((c) => +String(c[0]).replace(/<[^>]+>/g, '').match(/[\d.]+/)[0]);
  ok(near(sh[s35.answer], f35, 0.051) && sh.includes(Math.round(11.5 * 0.75 * 10) / 10) && sh.includes(Math.round(23 * 105 / 156 * 10) / 10) && sh.includes(Math.round(23 * 105 / 172 * 10) / 10),
    'Figure 35: both engines, groundspeed 140 kt: 17.25 gal; the wrong choices are one engine, TAS used, headwind added', sh.join(' / '));
}

out.push('', '13. Part 2 and 3 sources and the words');
{ const FAA = /^https:\/\/(www\.faa\.gov|aeronav\.faa\.gov)\//;
  for (const P of [PART2, PART3]) for (const [i, s] of P.steps.entries()) {
    if (s.kind === 'end') continue;
    const srcs = [...(s.src || []), ...(s.figure ? [s.figure] : [])];
    ok(srcs.some((q) => FAA.test(q.url)) && srcs.every((q) => q.label && q.url), `Part ${P.id} step ${i + 1} (${s.name}) has FAA sources`, srcs.map((q) => q.label).join('; '));
  }
  const bad = Object.entries(TERMS).filter(([, t]) => !t.src?.length || !t.src.every((q) => FAA.test(q.url)));
  ok(!bad.length, `all ${Object.keys(TERMS).length} words in the word list point to an FAA page`, bad.map(([k]) => k).join(', '));
  // no bare directions: a three-digit direction in the lesson text carries °T, °M or °C (or the unit chip)
  const strip = (x) => String(x).replace(/<span class=\\"unit u-([tmc])\\"[^>]*>[TMC]<\/span>/g, (_, u) => u.toUpperCase());
  // the Which north step leaves the T or M off on purpose: that is its question
  const txt = strip(JSON.stringify([PART2.steps.filter((q) => q.name !== 'Which north'), PART3]));
  const bare = [...txt.matchAll(/(\d{3})°(?![TMC\d])(.{0,24})/g)].map((m) => m[0]).filter((m) => !/^\d{3}° (true|magnetic|compass|radial)|^\d{3}°[EW]\b/.test(m));
  ok(bare.length === 0, 'no bare three-digit directions in Parts 2 and 3 (each says T, M or C)', bare.slice(0, 6).join(' | '));
  for (const b of bare.slice(0, 12)) say(b);
}

out.push('', '14. The saved nav log (Section 11 reads it)');
{ const study = { '1': { guided: { right: true, tc: 276, nm: 27.1 }, rank: { checked: true, order: ['pass', 'elevator', 'tower'] } }, '2': { worked: true }, '3': { guided: { right: true, inp: { cmin: '10.2', cgal: '1.52', tmin: '19.3', tgal: '4.62' } } } };
  const n = buildNavlog(study, { dep: '14:05' }), last = n.rows[n.rows.length - 1];
  ok(n.v === 1 && n.leg.fictional && n.filled.p1 && n.filled.p2 && n.filled.p3 && !n.filled.p4, 'shape: v 1, the leg marked fictional, which parts filled it');
  ok(n.rows[0].toc && n.rows.map((r) => r.id).join(',') === 'toc,pass,elevator,apt:KXYW', 'rows in order: top of climb, the two checkpoints ranked first, Cedar Flats', n.rows.map((r) => r.id).join(','));
  const sumMin = n.rows.reduce((a, r) => a + r.ete, 0), sumGal = n.rows.reduce((a, r) => a + r.gal, 0);
  ok(near(last.cum, T2.total.min, 0.06) && near(sumMin, T2.total.min, 0.3) && near(sumGal + T2.taxi, T2.total.gal, 0.05), 'its times and fuel add up to the leg total', `${last.cum} min, ${(sumGal + T2.taxi).toFixed(2)} gal with taxi`);
  ok(last.eta === (() => { const m = 14 * 60 + 5 + T2.total.min; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`; })(), 'ETA = departure time + time en route', `dep 14:05, ETA ${last.eta}`);
  ok(n.wca === T2.lad.wca && n.ch === T2.lad.ch && n.gs === T2.gs && n.totals.ete === 19.3, 'headings from the Part 2 ladder, totals from the student\'s Part 3 answers');
  globalThis.__navlogShape = n;
}


// ================================================================ Stage 3: Parts 4 to 6
const strip3 = (x) => String(x).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
// the wind triangle, worked here from the vectors (not navmath): the heading that makes the track the course, and the
// groundspeed along it
function wtri(tc, tas, wdir, wspd) {
  const w = vec(wdir + 180, wspd);                                    // where the wind blows the airplane
  const c = vec(tc, 1), cross = w[0] * c[1] - w[1] * c[0];            // the wind across the course (+ pushes left)
  const wca = -Math.asin(cross / tas) / D2R;                          // + right (a wind pushing left is corrected right)
  const air = vec(tc + wca, tas), gs = (air[0] + w[0]) * c[0] + (air[1] + w[1]) * c[1];
  return { wca, gs };
}

out.push('', '15. Part 4: altitude, drift, the 1-in-60 idea, groundspeed and the nav log');
{ const L = N.LEGS.practice, T3 = M.TRIP;
  // cruising altitude by magnetic course (14 CFR 91.159): 0-179 odd + 500, 180-359 even + 500
  const rule = (mc, ft) => { const th = (ft - 500) / 1000; return Number.isInteger(th) && (norm(mc) < 180 ? th % 2 === 1 : th % 2 === 0); };
  const mc = norm(L.tc + 10);
  ok(rule(mc, 6500) && rule(mc, 4500) && !rule(mc, 5500) && NUM4.ALTS.join() === [3500, 4500, 5500, 6500, 7500, 8500, 9500].filter((a) => rule(mc, a)).join(), `the practice leg, ${d3(mc)}°M: even thousands + 500 (${NUM4.ALTS.join(', ')})`);
  ok(rule(175, 5500) && !rule(185, 5500) && F.vfrAltOk(175, 5500) && !F.vfrAltOk(175, 6500), 'course 175°M (heading 185°M): 5,500 ft, by the course, not the heading');
  // Figure 26: Jamestown (area 4) to Cooperstown (area 2) is north-east: odd + 500
  const s26 = PART4.steps.find((s) => s.kind === 'real');
  ok(strip3(s26.choices[s26.answer][0]).startsWith('5,500'), 'Figure 26: north-east, odd thousands + 500 = 5,500 ft');
  // the highest ground under the course and the clearance at 6,500
  let hi = 0; for (let i = 0; i <= 4000; i++) { const t = i / 4000; hi = Math.max(hi, G.elevFt(L.a[0] + (L.b[0] - L.a[0]) * t, L.a[1] + (L.b[1] - L.a[1]) * t)); }
  ok(near(hi, F.PASS_FT, 40), 'the highest ground under the course (at Ridge Pass), sampled 4,000 times', `${Math.round(hi)} ft; the page says ${F.PASS_FT}`);
  // the drift with the real wind, cruise: the vectors against the page's flight
  const th = T3.lad.th, w = F.REAL_WIND, gv = (() => { const a = vec(th, T3.tas), b = vec(w.dir + 180, w.spd); return [a[0] + b[0], a[1] + b[1]]; })();
  const track = norm(Math.atan2(gv[0], gv[1]) / D2R), driftDeg = ((track - th + 540) % 360) - 180;
  const path = F.flyLeg({}), cr = path.filter((q) => q.ft >= T3.alt - 1), q = cr[Math.floor(cr.length / 2)];
  ok(near(((q.track - th + 540) % 360) - 180, driftDeg, 0.3), `cruise with the real wind ${w.dir}°T/${w.spd}: heading ${th.toFixed(1)}°T drifts ${driftDeg.toFixed(1)}° (vectors) and the flight agrees`, `flight ${(((q.track - th + 540) % 360) - 180).toFixed(2)}°`);
  // abeam Ridge Pass: off course, and the 1-in-60 angle against the real angle of the track
  const ab = F.abeamOf(path, F.CP4[0].nm), angReal = Math.atan(Math.abs(ab.off) / ab.nm) / D2R, ang60 = 60 * Math.abs(ab.off) / ab.nm;
  ok(near(angReal, ang60, 0.6) && Math.abs(ab.off) > 1.5 && Math.abs(ab.off) < 2.5, `abeam the pass: ${Math.abs(ab.off).toFixed(2)} NM left after ${ab.nm.toFixed(1)} NM; the 1-in-60 angle ${ang60.toFixed(1)}° is within 0.6° of the real angle ${angReal.toFixed(1)}° (PHAK 16-27)`);
  // the worked example
  ok(WORK4.a === Math.round(60 * 3 / 30) && WORK4.ih === 95 - 12 && WORK4.nh === 95 - 6 && near(WORK4.gs, 16 / 11 * 60, 0.01) && near(WORK4.min, 24 / (16 / 11 * 60) * 60, 0.01), 'worked example: 3 NM off after 30 NM = 6°; 083 to get back, 089 to hold; 16 NM in 11 min = 87.3 kt; 24 NM = 16.5 min');
  const wtxt = strip3(JSON.stringify(PART4.steps.find((s) => s.kind === 'worked')));
  ok(/083/.test(wtxt) && /089/.test(wtxt) && /87 kt|87\.3|≈ 87/.test(wtxt) && /11:03/.test(wtxt), 'the worked example says 083, 089, 87 kt and 11:03');
  // "Another one": 300 problems, the numbers re-worked here, and the named mistakes found
  let bad = 0, named = { 'whole-leg': 0, 'nm-deg': 0, 'old-heading': 0, 'wrong-way': 0, hours: 0 }, n = 0;
  for (let seed = 1; seed <= 300; seed++) { const P = genCheck(seed), p = F.checkProblem(seed); if (!p) { bad++; continue; } n++;
    const angX = 60 * p.off / p.flown, gsX = p.between / p.ate * 60, minX = p.toGo / gsX * 60, mhX = norm(p.mh + (p.side === 'left' ? 1 : -1) * Math.round(angX)) || 360;
    if (!near(P.answer.ang, angX, 0.06) || !near(P.answer.gs, gsX, 0.06) || !near(P.answer.min, minX, 0.06) || ang(P.answer.mh, mhX) > 0.5 || !P.check(P.answer).right) bad++;
    const A = P.answer, kinds = (inp) => P.check({ ...A, ...inp }).notes.map((x) => x.kind);
    if (kinds({ ang: Math.round(60 * p.off / (p.flown + p.toGo) * 10) / 10 }).includes('whole-leg')) named['whole-leg']++;
    if (p.off !== Math.round(angX) && kinds({ ang: p.off }).includes('nm-deg')) named['nm-deg']++;
    if (kinds({ mh: p.mh }).includes('old-heading')) named['old-heading']++;
    if (kinds({ mh: norm(p.mh + (p.side === 'left' ? -1 : 1) * Math.round(angX)) }).includes('wrong-way')) named['wrong-way']++;
    if (kinds({ gs: Math.round(p.between / p.ate * 100) / 100 }).includes('hours')) named.hours++; }
  ok(bad === 0, `"Another one": ${n} checkpoint problems re-worked (angle ±0.1°, heading, groundspeed, minutes) and accepted`, `${bad} bad`);
  ok(Object.values(named).every((v) => v > n * 0.5), 'its named mistakes are found: the whole leg, miles for degrees, the old heading, the wrong way, NM per minute', JSON.stringify(named));
  // the nav log after the flight: ATE and ATA from the student's own calls
  const fl = { done: true, calls: [{ id: 'pass', m: 10.4, off: -2 }, { id: 'elevator', m: 19.2, off: -0.4 }], end: 20.9, toc: 9.1, q2: { right: true, gs: 79.1 }, ih: 315, nh: 306 };
  const nl = buildNavlog({ '1': { guided: { right: true, tc: 276, nm: 27.1 } }, '2': { worked: true }, '3': { guided: { right: true, inp: {} } }, '4': { acts: { flight: fl } } }, { dep: '14:05' });
  const r = Object.fromEntries(nl.rows.map((x) => [x.id, x]));
  ok(nl.filled.p4 && r.toc.ate === 9.1 && r.pass.ate === 1.3 && r.elevator.ate === 8.8 && r['apt:KXYW'].ate === 1.7 && r.pass.ata === '14:15' && r.elevator.ata === '14:24' && r['apt:KXYW'].ata === '14:26' && r.elevator.gsAct === 79.1 && nl.actual.ete === 20.9,
    'nav log after the flight: ATE between rows, ATA = departure + minutes, the groundspeed the student worked out', `ATE ${nl.rows.map((x) => x.ate).join('/')}, ATA ${nl.rows.map((x) => x.ata).join('/')}`);
}

out.push('', '16. Part 5: the VOR, worked out a second way');
{ const VX = [V.VOR.x, V.VOR.y];
  // a radial is the magnetic bearing from the station: here from the projection's own north at the station + 10°W
  const radialX = (x, y) => norm(cwAngle(northVec(...VX), [x - VX[0], y - VX[1]]) + 10);
  let worst = 0, worstDev = 0, flagBad = 0, n = 0;
  for (let i = 0; i < 2000; i++) {
    const a = (i * 137.508) % 360, d = 1 + (i % 37) * 0.8, x = VX[0] + Math.sin(a * D2R) * d, y = VX[1] + Math.cos(a * D2R) * d, obs = (i * 53) % 360 || 360;
    const rx = radialX(x, y), rp = V.radialAt(x, y); worst = Math.max(worst, ang(rx, rp));
    const c = V.cdi(obs, x, y), dd = ((rx - obs + 540) % 360) - 180;
    if (Math.abs(Math.abs(dd) - 90) < 3.5) continue; n++;
    const flag = Math.abs(dd) < 90 ? 'FROM' : 'TO', dev = flag === 'FROM' ? -dd : ((rx - (obs + 180) + 540) % 360) - 180;
    if (c.flag !== flag) flagBad++; else worstDev = Math.max(worstDev, Math.abs(c.dev - dev));
  }
  ok(worst < 0.5, 'radials at 2,000 points: the page against the projection’s north + 10°W', `worst ${worst.toFixed(3)}°`);
  ok(flagBad === 0 && worstDev < 0.5, `TO/FROM and needle at ${n} points: FROM when the course set is within 90° of the radial; needle = how far the course is, and which side`, `${flagBad} wrong flags, worst needle ${worstDev.toFixed(3)}°`);
  const kxyw = G.REGION.airports.find((a) => a.id === 'KXYW');
  ok(near(radialX(kxyw.x, kxyw.y), 287, 0.5) && near(NUM5.r287, 287, 0.5), 'the 287 radial runs over Cedar Flats', `${radialX(kxyw.x, kxyw.y).toFixed(2)}°`);
  const p270 = V.onRadial(270, 10); ok(near(radialX(...p270), 270, 0.2) && near(Math.hypot(p270[0] - VX[0], p270[1] - VX[1]), 10, 0.01), 'onRadial(270, 10) is on the 270 radial, 10 NM out');
  // needle words, the IFH way: circle edge 2°, each dot 2° more, full scale 12°
  ok(V.needleWords(0.4) === 'centered' && V.needleWords(4) === '1 dot right' && V.needleWords(-6) === '2 dots left' && V.needleWords(10) === '4 dots right' && V.needleWords(13) === 'full scale right' && V.needleWords(2) === 'at the center circle, right', 'needle words: 4° = 1 dot, 6° = 2 dots, 12° and more = full scale (IFH 9-11)');
  const i2 = PART5.steps.find((s) => s.quiz?.some((q) => q.id === 'i2')).quiz.find((q) => q.id === 'i2');
  ok(/6°/.test(i2.choices[i2.answer][0]), 'the second dot is 6° (quiz i2)');
  // Morse: an independent table
  const MO = { X: '-..-', Y: '-.--', Z: '--..', J: '.---', M: '--', S: '...', T: '-', E: '.' };
  ok(V.morseOf('XYZ') === 'X Y Z'.split(' ').map((c) => MO[c]).join(' ') && V.morseOf('JMS') === ['J', 'M', 'S'].map((c) => MO[c]).join(' ') && V.morseOf('TEST') === '- . ... -', 'Morse: XYZ −··− −·−− −−··, JMS ·−−− −− ···, TEST − · ··· −');
  const tn = V.morseTones('XYZ'); ok(tn.tones.length === 12 && tn.tones[0].dur === 3 && tn.tones[1].dur === 1 && tn.tones[4].t - (tn.tones[3].t + tn.tones[3].dur) === 3, 'tones: a dah is 3 dits, 1 dit between parts of a letter, 3 between letters');
  ok(V.TONE_HZ === 1020, 'the identifier tone is 1020 Hz (AIM 1-1-7)');
  // which airplane: exactly one of the four gives the reading shown
  let amb = 0; for (let seed = 1; seed <= 400; seed++) { const p = V.whichProblem(seed), side = (c) => (c.flag === 'OFF' ? 'off' : Math.abs(c.dev) < 1 ? 'c' : c.dev > 0 ? 'r' : 'l');
    const match = p.pts.filter((q) => q.c.flag === p.shown.flag && side(q.c) === side(p.shown)); if (match.length !== 1 || match[0].letter !== p.pts[p.answer].letter) amb++; }
  ok(amb === 0, '"Which airplane?": in 400 problems, exactly one airplane gives the reading shown', `${amb} ambiguous`);
  // tracking the 287 radial in the real wind: course 277°T
  const tr = wtri(277, 114, F.REAL_WIND.dir, F.REAL_WIND.spd), trM = M.windTri(277, 114, F.REAL_WIND);
  ok(near(tr.wca, trM.wca, 0.05) && near(tr.gs, trM.gs, 0.2) && Math.round(277 + tr.wca + 10) === 303, `tracking 287 in ${F.REAL_WIND.dir}°T/${F.REAL_WIND.spd}: ${tr.wca.toFixed(1)}° right, MH ${Math.round(277 + tr.wca + 10)}°M, GS ${tr.gs.toFixed(1)} kt`);
}

out.push('', '17. Part 6: the diversion to Northfork, worked out a second way');
{ const D = F.DIV, to = [G.REGION.airports.find((a) => a.id === 'KXYN').x, G.REGION.airports.find((a) => a.id === 'KXYN').y];
  const mid = [(D.from[0] + to[0]) / 2, (D.from[1] + to[1]) / 2], tcX = cwAngle(northVec(...mid), [to[0] - D.from[0], to[1] - D.from[1]]);
  const [la1, lo1] = toLL(...D.from), [la2, lo2] = toLL(...to), nmX = 60 * Math.hypot(la2 - la1, (lo2 - lo1) * Math.cos((la1 + la2) / 2 * D2R));
  ok(ang(tcX, D.tc) < 1 && Math.round(tcX) === NUM6.TC6, `true course ${d3(tcX)}°T (the page ${d3(D.tc)}), magnetic ${d3(tcX + 10)}°M`);
  ok(near(nmX, D.nm, 0.5) && Math.round(nmX) === NUM6.NM6, `distance ${nmX.toFixed(2)} NM (the page ${D.nm.toFixed(2)})`);
  const w = wtri(NUM6.TC6, D.tas, M.TRIP.wind.dir, M.TRIP.wind.spd);
  ok(Math.round(w.wca) === NUM6.WCA6 && Math.round(w.gs) === NUM6.GS6, `forecast wind ${M.TRIP.wind.dir}°T/${M.TRIP.wind.spd}: WCA ${w.wca.toFixed(1)}° (left), GS ${w.gs.toFixed(1)} kt`);
  ok(norm(NUM6.TC6 + Math.round(w.wca) + 10) === NUM6.MH6 && near(NUM6.MIN6, NUM6.NM6 / NUM6.GS6 * 60, 0.01) && near(NUM6.GAL6, D.gph * NUM6.MIN6 / 60, 0.01) && near(NUM6.MIN6, 13.3, 0.05) && near(NUM6.GAL6, 2.0, 0.05),
    `MH ${d3(NUM6.MH6)}°M; ${NUM6.NM6} NM ÷ ${NUM6.GS6} × 60 = ${NUM6.MIN6.toFixed(2)} min; ${D.gph} GPH → ${NUM6.GAL6.toFixed(2)} gal`);
  const cr = CRUISE.rows.filter((r) => r[1] === 2500 && (r[0] === 4000 || r[0] === 6000)), f = (5500 - 4000) / 2000;
  ok(near(D.tas, cr[0][3] + (cr[1][3] - cr[0][3]) * f, 0.6) && near(D.gph, cr[0][4] + (cr[1][4] - cr[0][4]) * f, 0.06), `5,500 ft, 2,500 RPM: ${D.tas} KTAS, ${D.gph} GPH (172S cruise table, between 4,000 and 6,000 ft)`);
  const odd = (ft) => ((ft - 500) / 1000) % 2 === 1;
  ok(norm(tcX + 10) < 180 && odd(D.alt), `magnetic course ${d3(tcX + 10)}°M is eastbound: ${D.alt.toLocaleString('en-US')} ft (odd + 500)`);
  let hi = 0; for (let i = 0; i <= 4000; i++) { const t = i / 4000; hi = Math.max(hi, G.elevFt(D.from[0] + (to[0] - D.from[0]) * t, D.from[1] + (to[1] - D.from[1]) * t)); }
  ok(near(hi, D.hiFt, 40) && D.alt - hi > 2900, `highest ground on the way ${Math.round(hi)} ft: ${D.alt} clears it by ${Math.round(D.alt - hi)} ft`);
  // the TFR: it covers Ridge Pass, not the turn point, and the diversion line stays out of it
  const s = D.tfr.shape, inT = (x, y) => Math.hypot(x - s.cx, y - s.cy) <= s.r, pass = N.feature('pass');
  let cross = false; for (let i = 0; i <= 400; i++) { const t = i / 400; if (inT(D.from[0] + (to[0] - D.from[0]) * t, D.from[1] + (to[1] - D.from[1]) * t)) cross = true; }
  ok(inT(pass.x, pass.y) && !inT(...D.from) && !cross && D.tfr.ceil.ft === 7500, 'the wildfire TFR (surface to 7,500 ft) covers Ridge Pass; the diversion starts outside it and stays out');
  ok(Math.hypot(...[0, 1].map((k) => D.from[k] - N.feature('road:26').pts.reduce((b, p) => (Math.hypot(p[0] - D.from[0], p[1] - D.from[1]) < Math.hypot(b[0] - D.from[0], b[1] - D.from[1]) ? p : b))[k])) < 1.5, 'the diversion starts over Highway 26 (a prominent ground feature, PHAK 16-34)');
  // the guided problem: right answers pass, the named mistakes are found
  const A = DIV_PROBLEM.answer, k = (inp) => DIV_PROBLEM.check({ ...A, ...inp }).notes.map((x) => x.kind);
  ok(DIV_PROBLEM.check(A).right, 'the guided diversion: the right answers pass', JSON.stringify(A));
  const cases = { reciprocal: { tc: norm(A.tc + 180) }, sm: { nm: Math.round(A.nm * 1.15078 * 10) / 10 }, 'wca-sign': { mh: norm(A.tc + 13 + 10) }, variation: { mh: norm(A.tc - 13 - 10) }, 'no-wca': { mh: A.tc + 10 }, 'no-var': { mh: norm(A.tc - 13) }, hours: { min: Math.round(A.nm / 95 * 100) / 100 }, 'tas-gs': { min: Math.round(A.nm / 114 * 60 * 10) / 10 }, 'gph-min': { gal: Math.round(9.1 * 13.26) } };
  const miss = Object.entries(cases).filter(([kind, inp]) => !k(inp).includes(kind)).map(([kind]) => kind);
  ok(!miss.length, 'its named mistakes: the reciprocal, statute miles, the wind correction or the variation the wrong way or left out, hours, TAS for GS, minutes for hours', miss.join(', '));
  // "Another one": 200 diversions re-worked
  let badD = 0, nD = 0, dests = {};
  for (let seed = 1; seed <= 200; seed++) { const P = genDiv(seed), p = P.p; nD++; dests[p.id] = (dests[p.id] || 0) + 1;
    const m = [(p.from[0] + p.to[0]) / 2, (p.from[1] + p.to[1]) / 2], tcx = cwAngle(northVec(...m), [p.to[0] - p.from[0], p.to[1] - p.from[1]]);
    const [a1, o1] = toLL(...p.from), [a2, o2] = toLL(...p.to), nmx = 60 * Math.hypot(a2 - a1, (o2 - o1) * Math.cos((a1 + a2) / 2 * D2R)), wx = wtri(p.tc, p.tas, p.wind.dir, p.wind.spd);
    let thru = false; for (let i = 0; i <= 200; i++) { const t = i / 200; if (inT(p.from[0] + (p.to[0] - p.from[0]) * t, p.from[1] + (p.to[1] - p.from[1]) * t)) thru = true; }
    const okAlt = (norm(tcx + 10) < 180) === odd(p.alt);
    if (ang(tcx, p.tc) > 1 || !near(nmx, p.nm, 0.5) || Math.round(wx.wca) !== p.wca || Math.abs(wx.gs - p.gs) > 0.6 || thru || !okAlt || !P.check(P.answer).right || ang(P.answer.mh, norm(Math.round(p.tc) + p.wca + 10)) > 0.5) badD++; }
  ok(badD === 0, `"Another one": ${nD} diversions re-worked (course ±1°, distance ±0.5 NM, wind, altitude rule, clear of the TFR) and accepted`, `${badD} bad; ${JSON.stringify(dests)}`);
  // Figure 26: the JMS box
  const r6 = PART6.steps.find((s) => s.kind === 'real');
  ok(/114\.5/.test(r6.choices[r6.answer][0]) && /122\.2/.test(r6.choices[r6.answer][0]) && strip3(r6.choices[r6.answer][1]).includes('·−−− −− ···'), 'Figure 26: 114.5 is the VOR (JMS ·−−− −− ···), 122.2 Flight Service');
}

out.push('', '18. Parts 4 to 6: sources, units and words');
{ const OK_URL = /^(https:\/\/(www\.faa\.gov|aeronav\.faa\.gov|www\.ecfr\.gov)\/|\.\.\/(airspace|airports)\/)/, FAA = /^https:\/\/(www\.faa\.gov|aeronav\.faa\.gov|www\.ecfr\.gov)\//;
  const READ = new Set([12, 13, 22, 23, 24, 25, 26, 27, 32, 33, 34, 35]);   // PHAK chapter 16 pages opened and read for Stage 3
  for (const P of [PART4, PART5, PART6]) for (const [i, s] of P.steps.entries()) {
    if (s.kind === 'end') continue;
    const srcs = [...(s.src || []), ...(s.figure ? [s.figure] : [])];
    ok(srcs.some((q) => FAA.test(q.url)) && srcs.every((q) => q.label && OK_URL.test(q.url)), `Part ${P.id} step ${i + 1} (${s.name}) has FAA sources`, srcs.map((q) => q.label).join('; '));
  }
  const pages = [...JSON.stringify([PART4, PART5, PART6]).matchAll(/PHAK 16-(\d+)/g)].map((m) => +m[1]);
  ok(pages.every((p) => READ.has(p)), 'every PHAK page cited in Parts 4 to 6 is one that was opened and read', [...new Set(pages)].sort((a, b) => a - b).join(', '));
  const strip = (x) => String(x).replace(/<span class=\\"unit u-([tmc])\\"[^>]*>[TMC]<\/span>/g, (_, u) => u.toUpperCase());
  const txt = strip(JSON.stringify([PART4, PART5, PART6]));
  const bare = [...txt.matchAll(/(\d{3})°(?![TMC\d])(.{0,24})/g)].map((m) => m[0]).filter((m) => !/^\d{3}° (true|magnetic|compass|radial)|^\d{3}°[EW]\b/.test(m));
  ok(bare.length === 0, 'no bare three-digit directions in Parts 4 to 6', bare.slice(0, 6).join(' | '));
  ok(!/no FAA source for it was found yet/.test(JSON.stringify(PART3)), 'Part 3 no longer says the 1-in-60 idea has no FAA source (it is PHAK 16-27, in Part 4)');
  ok(/121\.5/.test(txt) && /7700/.test(txt) && /\.\.\/airports\//.test(txt), 'Part 6 gives 121.5 MHz and 7700 (PHAK 16-34) and links Section 7 for radio calls');
  ok(/one VOR|a radial and a landmark|radial and a landmark/i.test(strip3(txt)), 'Part 6 says honestly that with one VOR, the fix is a radial plus a landmark');
}

// ================================================================ Stage 4: the Test of 40 and Explore's route planner
// The ACS elements the questions are tagged with, as FAA-S-ACS-6C words them (read from the ACS text; when that text is
// in the project files it is read again here and every code and wording is checked against it).
const ACS6C = {
  'PA.I.C.K2e': 'Wind and Temperature Aloft Forecast (FB)',
  'PA.I.D.K2': 'Altitude selection accounting for terrain and obstacles, glide distance of airplane, VFR cruising altitudes, and effect of wind.',
  'PA.I.D.K3a': 'Time, climb and descent rates, course, distance, heading, true airspeed, and groundspeed',
  'PA.I.D.K3c': 'Fuel requirements, including reserve',
  'PA.VI.A.K1': 'Pilotage and dead reckoning.', 'PA.VI.A.K2': 'Magnetic compass errors.',
  'PA.VI.A.K4b': 'Altitude(s)', 'PA.VI.A.K4c': 'Checkpoints',
  'PA.VI.A.K5': 'Plotting a course, including:', 'PA.VI.A.K5a': 'Determining heading, speed, and course', 'PA.VI.A.K5b': 'Wind correction angle',
  'PA.VI.A.K5c': 'Estimating time, speed, and distance', 'PA.VI.A.K5d': 'True airspeed and density altitude',
  'PA.VI.A.K6': 'Power setting selection.', 'PA.VI.A.K7': 'Planned calculations versus actual results and required corrections.',
  'PA.VI.B.K1': 'Ground-based navigation (identification, orientation, course determination, equipment, tests, regulations, interference, appropriate use of navigation data, and signal integrity).',
  'PA.VI.B.R3': 'Limitations of the navigation system in use.',
  'PA.VI.B.S2': 'Determine the airplane’s position using the navigation system.', 'PA.VI.B.S3': 'Intercept and track a given course, radial, or bearing.',
  'PA.VI.C.S1': 'Select a suitable destination and route for diversion.',
  'PA.VI.C.S2': 'Make a reasonable estimate of heading, groundspeed, arrival time, and fuel required to the “divert to” destination.',
  'PA.VI.D.S2': 'Maintain an appropriate heading and climb as necessary.',
};
// Figure 35 (FAA-CT-8080-2H, page 2-32), the rows the questions use, copied from the FAA's table: [KTAS, GPH per engine]
const FIG35 = { 'std-12000': [163, 10.9], 'isa+20-8000': [164, 11.5], 'isa-20-8000': [157, 11.5] };
const qRows = [];
out.push('', '19. The Test: 40 questions, their sources, their ACS codes and their numbers worked out again');
{ const Q = BANK9, byId = new Map(Q.map((q) => [q.id, q])), num = (id) => byId.get(id).nums || {}, right = (id) => strip3(byId.get(id).choices[byId.get(id).answer][0]);
  const PARTS9 = { 1: PART1, 2: PART2, 3: PART3, 4: PART4, 5: PART5, 6: PART6 };
  ok(Q.length === 40 && new Set(Q.map((q) => q.id)).size === 40 && Q.every((q, i) => q.id === `NV-${String(i + 1).padStart(2, '0')}`), '40 questions, NV-01 to NV-40, each id once');
  const per = {}; for (const q of Q) per[q.part] = (per[q.part] || 0) + 1;
  ok(JSON.stringify(per) === JSON.stringify(SPREAD9) && Object.values(per).reduce((a, b) => a + b, 0) === 40, 'the spread by Study part is the one planned', JSON.stringify(per));
  const figs = Q.filter((q) => q.fig);
  ok(figs.length === 10 && Q.length - figs.length === 30, '30 on the Aviationary chart, 10 on FAA testing supplement figures', `${Q.length - figs.length} + ${figs.length}`);
  // every question: three choices, one right, a reason for each, an ACS code that exists, FAA sources with links, evidence, a Study step
  const SRC_OK = /^https:\/\/(www\.faa\.gov|aeronav\.faa\.gov|www\.ecfr\.gov)\/|^\.\.\/(airspace|airports|performance)\//;   // ../performance/: the 172S tables of Section 5
  const REAL_EXAM = /appeared on|actual (knowledge )?test|real exam|on the (FAA )?exam/i;
  const bad = { choices: [], acs: [], src: [], ev: [], step: [], exam: [], fig: [], why: [] };
  for (const q of Q) {
    const ch = q.choices || [];
    if (ch.length !== 3 || q.answer !== 0 || new Set(ch.map((c) => strip3(c[0]))).size !== 3 || ch.some((c) => !c[0] || !c[1] || strip3(c[1]).length < 12)) bad.choices.push(q.id);
    if (!ACS6C[q.acs]) bad.acs.push(`${q.id} ${q.acs}`);
    if (/^ACS /.test(q.why || '') && !(q.why || '').includes(q.acs)) bad.why.push(q.id);
    if (!q.src?.length || q.src.some((x) => !x.label || !SRC_OK.test(x.url)) || !q.src.some((x) => /faa\.gov|ecfr\.gov/.test(x.url))) bad.src.push(q.id);
    if (!q.ev || strip3(q.ev.text || '').length < 20) bad.ev.push(q.id);
    const P = PARTS9[q.part]; if (!P || !P.steps.some((st) => st.name === q.step)) bad.step.push(`${q.id} "${q.step}"`);
    if (REAL_EXAM.test(JSON.stringify(q))) bad.exam.push(q.id);
    if (q.fig) { const m = /\(page 2-(\d+)\)$/.exec(q.fig.title), u = q.fig.url || '';
      if (!m || +m[1] + 34 !== q.fig.page || !u.startsWith('https://www.faa.gov/sites/faa.gov/files/training_testing/testing/supplements/sport_rec_private_akts.pdf') || !u.endsWith(`#page=${q.fig.page}`) || !new RegExp(`Figure ${q.fig.fig}\\b`).test(q.ask + q.fig.title)) bad.fig.push(q.id); }
    qRows.push([q.id, q.part, q.step, q.acs, q.fig ? `Figure ${q.fig.fig}` : 'Aviationary', strip3(q.ask), strip3(q.choices[q.answer][0])]);
  }
  ok(!bad.choices.length, 'every question has three different choices, the right one first in the content (shown shuffled), and a reason for each', bad.choices.join(', '));
  ok(!bad.acs.length, 'every ACS code is an element of FAA-S-ACS-6C', bad.acs.join(', '));
  ok(!bad.why.length, 'the ACS code in each "why" is the question\'s own', bad.why.join(', '));
  ok(!bad.src.length, 'every question names FAA sources with links', bad.src.join(', '));
  ok(!bad.ev.length, 'every question has its evidence, shown after the answer', bad.ev.join(', '));
  ok(!bad.step.length, 'every question links to a Study step that exists', bad.step.join(', '));
  ok(!bad.exam.length, 'no question claims to have been on a real exam', bad.exam.join(', '));
  ok(!bad.fig.length, 'every FAA figure links the FAA supplement at its own page (printed page + 34 = PDF page)', bad.fig.join(', '));
  const acsTxt = '/mnt/project-files/section9/sources/acs-private-6c.txt';
  if (fs.existsSync(acsTxt)) { const t = fs.readFileSync(acsTxt, 'utf8').replace(/\s+/g, ' '); const miss = Object.entries(ACS6C).filter(([k, v]) => !new RegExp(`${k.replace(/\./g, '\\.')} (\\w\\. )?${v.slice(0, 30).replace(/[().*+?[\]]/g, '\\$&')}`).test(t)).map(([k]) => k);
    ok(!miss.length, 'the ACS wordings above match the FAA-S-ACS-6C text (project files)', miss.join(', ')); }
  else say('(the ACS text is not here: codes checked against the copy above only)');

  // the numbers, worked a second way
  const has = (id, ...xs) => xs.every((x) => right(id).includes(x));
  { const tw = R.land.obstacles.find((o) => o.id === 'twr-ridge'), n = num('NV-01'); ok(tw && n.msl === tw.msl && n.agl === tw.agl && 2500 - tw.msl === 688 && has('NV-01', '688'), `NV-01: 2,500 − ${tw.msl} = ${2500 - tw.msl} ft over the radio tower (${tw.msl} MSL, ${tw.agl} AGL in region.json)`); }
  { const pk = N.feature('peak'), [pla, plo] = toLL(pk.x, pk.y), m = MEF.find((q) => pla >= q.lat0 && pla < q.lat1 && plo >= q.lon0 && plo < q.lon1);
    const mef = Math.ceil((pk.elev + 300) / 100) * 100;
    ok(num('NV-02').mef === mef && m.ft === mef && has('NV-02', mef.toLocaleString('en-US')), `NV-02: peak ${pk.elev} + 300 → MEF ${mef} ft, the chart's figure in that quadrant ${m.ft}`); }
  { const nm = ((45 + 2 / 60) - (44 + 41 / 60)) * 60, yN = ap('KXYN')[1] - ap('KXYZ')[1]; ok(near(nm, 21, 0.01) && near(yN, 21, 0.5) && has('NV-03', '21 NM'), `NV-03: 45°02′ − 44°41′ = 21′ of latitude = ${nm.toFixed(1)} NM (on the chart ${yN.toFixed(1)} NM north)`); }
  { const A = ap('KXYZ'), B = ap('KXYP'), C = courseOf(A, B), nm = distOf(A, B), tc = C.atMeridian ? C.atMeridian.tc : C.mid, txt = right('NV-04'), m = /(\d{3})°T, (\d+) NM/.exec(txt);
    ok(m && ang(+m[1], tc) <= 1 && Math.abs(+m[2] - nm) <= 0.5, `NV-04: KXYZ to KXYP measured ${d3(tc)}°T, ${nm.toFixed(1)} NM; the answer says ${m && m[1]}°T, ${m && m[2]} NM`);
    const ch = byId.get('NV-04').choices.map((c) => strip3(c[0])).join(' | '); ok(ch.includes(d3(tc + 180)) && ch.includes(String(Math.round(nm / 0.868976))), `NV-04's wrong choices are the reciprocal (${d3(tc + 180)}) and statute miles (${Math.round(nm / 0.868976)})`, ch); }
  { const A = ap('KXYZ'), B = ap('KXYW'), e = N.feature('lm:elevator'), u = [(B[0] - A[0]), (B[1] - A[1])], L = Math.hypot(...u), along = ((e.x - A[0]) * u[0] + (e.y - A[1]) * u[1]) / L, toGo = distOf(A, B) - along;
    ok(near(toGo, 2.4, 0.1) && has('NV-05', '2.4 NM'), `NV-05: the grain elevator is abeam ${toGo.toFixed(2)} NM before Cedar Flats`); }
  ok(num('NV-07').mc === 85 && 90 - 5 === 85 && has('NV-07', '085'), 'NV-07: 090°T with 5° east variation: east is least, 090 − 5 = 085°M');
  { const P = N.LEGS.practice, C = courseOf(P.a, P.b), mc = Math.round(C.atMeridian.tc) + 10; ok(has('NV-08', `${mc}°M`), `NV-08: ${d3(C.atMeridian.tc)}°T + 10 = ${mc}°M`); }
  { const r = rungs({ tc: N.LEGS.practice.tc, tas: T2.tas, wind: T2.wind, varDeg: 10, varDir: 'W', card: CARD }), w = wtri(276, T2.tas, T2.wind.dir, T2.wind.spd);
    ok(Math.round(w.wca) === 11 && has('NV-09', '11° right'), `NV-09: wind ${T2.wind.dir}/${T2.wind.spd} on 276°T at ${T2.tas} KTAS: WCA ${w.wca.toFixed(1)}° right`);
    ok(r.ch === 299 && has('NV-11', '299'), `NV-11: 276 + ${r.wca} = ${r.th}°T, + 10 = ${r.mh}°M, deviation ${r.dev > 0 ? '+' : ''}${r.dev} = ${r.ch}°C`);
    ok(Math.round(w.gs) === 90 && has('NV-12', '90 kt'), `NV-12: groundspeed ${w.gs.toFixed(1)} kt`);
    const n16 = num('NV-16'); ok(norm(140 - 10 + 10) === 140 && n16.mh === 120 && has('NV-16', '116'), 'NV-16: 140°T, 10° left for wind, 10° east variation: 140 − 10 − 10 = 120°M; Figure 58 "For 120 steer 116"');
    const climb = T2.climbR, cruise = T2.cruiseNm, min17 = cruise / 90 * 60, gal = 1.3 + climb.gal + T2.gph * cruise / 90;
    ok(near(cruise, 15.5, 0.05) && Math.round(min17) === 10 && has('NV-17', '10 min'), `NV-17: ${cruise} NM of cruise at 90 kt = ${min17.toFixed(1)} min`);
    ok(near(gal, 4.6, 0.05) && has('NV-18', '4.6'), `NV-18: taxi 1.3 + climb ${climb.gal} + cruise ${(T2.gph * cruise / 90).toFixed(2)} = ${gal.toFixed(2)} gal`); }
  { const n = num('NV-19'), tas = n.cas * (1 + 0.02 * n.alt / 1000); ok(Math.round(tas) === 113 && has('NV-19', '113'), `NV-19: ${n.cas} KCAS + 2% per 1,000 ft at ${n.alt} ft ≈ ${tas.toFixed(0)} KTAS`); }
  { const rows = CRUISE.rows.filter((r) => r[1] === 2500 && (r[0] === 6000 || r[0] === 8000)).sort((a, b) => a[0] - b[0]), g = rows[0][4] + (rows[1][4] - rows[0][4]) * 0.25, n = num('NV-21');
    ok(rows.length === 2 && rows[0][4] === n.lo && rows[1][4] === n.hi && near(g, 8.9, 0.05) && has('NV-21', '8.9'), `NV-21: 172S cruise table, 2,500 RPM: ${rows[0][4]} GPH at 6,000, ${rows[1][4]} at 8,000; 6,500 ft is a quarter of the way: ${g.toFixed(2)} GPH`); }
  { const min = 42 / 105 * 60, gal = 8.6 * min / 60; ok(near(min, 24, 0.01) && near(gal, 3.4, 0.05) && has('NV-22', '24 min', '3.4'), `NV-22: 42 NM at 105 kt = ${min.toFixed(0)} min; at 8.6 GPH = ${gal.toFixed(2)} gal`); }
  { const [tas] = FIG35['isa+20-8000'], h = 246 / tas; ok(num('NV-23').tas === tas && near(h, 1.5, 0.01) && has('NV-23', '1 h 30'), `NV-23: Figure 35, ISA +20 °C, 8,000 ft: ${tas} KTAS; 246 NM ÷ ${tas} = ${h.toFixed(2)} h`); }
  { const [tas, gph] = FIG35['std-12000'], n = num('NV-24'), gal = 200 / (tas - 20) * gph; ok(n.tas === tas && n.gph === gph && near(gal, 15.2, 0.05) && has('NV-24', '15.2'), `NV-24: Figure 35, standard day, 12,000 ft: ${tas} KTAS, ${gph} GPH per engine; 200 NM at ${tas - 20} kt = ${gal.toFixed(2)} gal per engine`); }
  { const n = num('NV-25'), H = HOME, mc = norm(Math.round(H.tc) + 10), odd = ((n.alt - 500) / 1000) % 2 === 1;
    ok(mc < 180 && odd && n.alt === 5500 && n.alt - n.pass >= 1000 && has('NV-25', '5,500'), `NV-25: home is ${d3(mc)}°M, eastbound: odd thousands + 500 = 5,500 ft, ${n.alt - n.pass} ft over the pass (${n.pass} ft)`); }
  { const a = 60 * 2 / 13.2, ih = 297 + 2 * Math.round(a), nh = 297 + Math.round(a);
    ok(Math.round(a) === 9 && has('NV-26', '9°'), `NV-26: 2.0 NM off after 13.2 NM: 60 × 2 ÷ 13.2 = ${a.toFixed(1)}°`);
    ok(ih === 315 && nh === 306 && has('NV-27', '315', '306'), `NV-27: left of course, turn right twice the angle: 297 + 18 = ${ih}°M, then 297 + 9 = ${nh}°M`); }
  { const t = (s) => { const [h, m, x] = s.split(':').map(Number); return h * 60 + m + x / 60; }, n = num('NV-28'), gs = n.nm / (t(n.t1) - t(n.t0)) * 60;
    ok(Math.round(gs) === 79 && has('NV-28', '79'), `NV-28: ${n.nm} NM from ${n.t0} to ${n.t1} = ${(t(n.t1) - t(n.t0)).toFixed(2)} min → ${gs.toFixed(1)} kt`); }
  { const vor = [V.VOR.x, V.VOR.y], B = ap('KXYW'), m = [(vor[0] + B[0]) / 2, (vor[1] + B[1]) / 2], tr = cwAngle(northVec(...m), [B[0] - vor[0], B[1] - vor[1]]), radial = norm(tr + 10), nm = distOf(vor, B);
    ok(ang(radial, 287) <= 1 && near(nm, num('NV-32').nm, 0.5) && has('NV-32', 'FROM'), `NV-32: Cedar Flats is ${d3(tr)}°T = the ${d3(radial)} radial, ${nm.toFixed(1)} NM from XYZ: 287 set there reads FROM`); }
  { const D = F.DIV, w = wtri(Math.round(D.tc), D.tas, M.TRIP.wind.dir, M.TRIP.wind.spd), mh = norm(Math.round(D.tc) + Math.round(w.wca) + 10), min = 21 / 95 * 60, gal = 9.1 * min / 60;
    ok(mh === 14 && has('NV-37', '014'), `NV-37: ${d3(D.tc)}°T ${Math.round(w.wca)}° + 10 = ${d3(mh)}°M`);
    ok(near(min, 13.3, 0.05) && near(gal, 2.0, 0.05) && has('NV-38', '13 min', '2.0'), `NV-38: 21 NM at 95 kt = ${min.toFixed(1)} min; at 9.1 GPH = ${gal.toFixed(2)} gal`); }
  // the figure answers: what the FAA figure shows, as read off it (not computable here; listed for the record)
  for (const [id, what] of [['NV-06', '46°56′'], ['NV-15', '230° true at 21 kt'], ['NV-30', '4,500'], ['NV-35', '2 and 8'], ['NV-36', '087'], ['NV-40', '122.8']]) ok(right(id).includes(what), `${id}: the answer is what ${byId.get(id).fig.title.replace(/^FAA-CT-8080-2H, /, '')} shows (${what}, read off the FAA figure)`);
  ok(/T-E-S-T|TEST/.test(JSON.stringify(byId.get('NV-31'))) && byId.get('NV-31').src.some((x) => /AIM 1-1-3|AIM 1-1-11/.test(x.label)), 'NV-31: a VOR sending T-E-S-T is being worked on: don\'t use it (AIM 1-1-3, 1-1-11)');
}

out.push('', '20. Explore: Plan a route, every leg worked again (±1°, ±0.5 NM, ±1 kt, ±1 min, ±0.1 gal)');
{ const pt = (id) => { const a = R.airports.find((q) => q.id === id); return { x: a.x, y: a.y, name: id }; };
  const routes = { practice: ['KXYZ', 'KXYW'], back: ['KXYZ', 'KXYW', 'KXYZ'], three: ['KXYZ', 'KXYN', 'KXYW', 'KXYZ'] };
  const opts = { wind: { dir: 320, spd: 30 }, tas: 114, gph: 8.9, alt: 6500 };
  let n = 0; const bad = [];
  for (const [name, ids] of Object.entries(routes)) {
    const pts = ids.map(pt), L = routeLegs(pts, opts);
    L.forEach((l, i) => { n++; const A = [pts[i].x, pts[i].y], B = [pts[i + 1].x, pts[i + 1].y], C = courseOf(A, B), tc = C.atMeridian ? C.atMeridian.tc : C.mid, nm = distOf(A, B);
      const r = rungs({ tc, tas: opts.tas, wind: opts.wind, varDeg: 10, varDir: 'W', card: CARD }), min = nm / r.gs * 60, gal = opts.gph * min / 60;
      const errs = [ang(l.tc, tc) > 1 && 'TC', ang(l.mc, tc + 10) > 1 && 'MC', Math.abs(l.nm - nm) > 0.5 && 'NM', l.wca !== r.wca && 'WCA', ang(l.th, norm(l.tc + l.wca)) > 0 && 'TH≠TC+WCA', ang(l.mh, l.th + 10) > 0 && 'MH≠TH+10',
        Math.abs(l.gs - r.gs) > 1 && 'GS', Math.abs(l.min - min) > 1 && 'time', Math.abs(l.gal - gal) > 0.1 && 'fuel'].filter(Boolean);
      if (errs.length) bad.push(`${name} leg ${i + 1}: ${errs.join(', ')}`);
      if (name === 'three') say(`${ids[i]} to ${ids[i + 1]}: TC ${d3(l.tc)} MC ${d3(l.mc)} WCA ${l.wca} TH ${d3(l.th)} MH ${d3(l.mh)} GS ${Math.round(l.gs)} ${l.nm.toFixed(1)} NM ${l.min.toFixed(1)} min ${l.gal.toFixed(1)} gal`); });
  }
  ok(!bad.length, `${n} legs of the three ready-made routes match a second working (and each adds up on paper: TC + WCA = TH, TH + 10 = MH)`, bad.join('; '));
  const P = routeLegs([pt('KXYZ'), pt('KXYW')], opts)[0];
  ok(P.tc === 276 && P.wca === 11 && P.th === 287 && P.mh === 297 && Math.round(P.gs) === 90, 'the practice leg in Explore gives the same numbers as Part 2 (276, 11 R, 287, 297, 90 kt)');
  const noWind = routeLegs([pt('KXYZ'), pt('KXYW')], { ...opts, wind: { dir: 0, spd: 0 } })[0];
  ok(noWind.wca === 0 && noWind.th === noWind.tc && Math.round(noWind.gs) === 114, 'no wind: no correction and groundspeed = true airspeed');
  const tooStrong = routeLegs([pt('KXYZ'), pt('KXYN')], { ...opts, wind: { dir: 270, spd: 200 }, tas: 100 })[0];
  ok(tooStrong && !tooStrong.ok, 'a crosswind stronger than the airspeed is caught ("wind too strong"), not worked into nonsense');
}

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

## Part 2: the heading ladder of the practice leg

Forecast wind at 6,500 ft ${T2.wind.dir}°T at ${T2.wind.spd} kt (fictional), ${T2.tas} KTAS, 10° West, N172AV's fictional deviation card.

| True course | WCA | True heading | Variation | Magnetic heading | Deviation | Compass heading | Groundspeed |
|---|---|---|---|---|---|---|---|
| ${d3(T2.lad.tc)}°T | ${T2.lad.wca > 0 ? '+' : ''}${T2.lad.wca}° (${T2.lad.paper.wca.toFixed(2)}) | ${d3(T2.lad.th)}°T | +10° (W) | ${d3(T2.lad.mh)}°M | ${T2.lad.dev > 0 ? '+' : ''}${T2.lad.dev}° | ${d3(T2.lad.ch)}°C | ${T2.gs} kt (${T2.lad.paper.gs.toFixed(2)}) |

The deviation card of N172AV (fictional): ${M.DEVCARD.for.map((f, i) => `for ${d3(f)} steer ${d3(M.DEVCARD.steer[i])}`).join('; ')}.

## Part 3: time and fuel of the practice leg

Cruise ${T2.alt.toLocaleString('en-US')} ft, ${T2.rpm} RPM: ${T2.cruise.ktas.toFixed(1)} KTAS (shown ${T2.tas}), ${T2.cruise.gph.toFixed(2)} GPH (shown ${T2.gph}), from the 172S cruise table as Section 5 transcribed it (not checked against a handbook page). Climb from 1,450 ft (climb table, still air): ${T2.climbR.min} min, ${T2.climbR.gal} gal, ${T2.climbR.nm} NM. Start, taxi and runup: ${T2.taxi} gal (8 lb, the 172S Section 6 sample).

| | Minutes | Gallons |
|---|---|---|
| Climb | ${T2.climbR.min} | ${T2.climbR.gal} |
| Cruise ${T2.cruiseNm} NM at ${T2.gs} kt | ${T2.cruiseMin.toFixed(2)} | ${T2.cruiseGal.toFixed(3)} |
| Taxi | | ${T2.taxi} |
| Total | ${T2.total.min.toFixed(2)} | ${T2.total.gal.toFixed(3)} |

No reserve here: the reserve rules are Section 11's.

## The saved nav log (Section 11 reads it)

Stored in \`localStorage['aviation-academy-navigation-v1'].navlog\`. It is worked out from the Study progress each time the page saves (never typed twice). Below, the shape with Parts 1 to 3 done and a 14:05 departure:

\`\`\`json
${JSON.stringify(globalThis.__navlogShape, (k, v) => (k === 'updated' ? '2026-12-14T00:00:00.000Z' : v), 2)}
\`\`\`

- \`filled\`: which Study parts have filled the log (\`p4\` is the leg flown in Part 4, Stage 3).
- \`tc\`, \`nm\`: the student's own Part 1 plotter answers. \`wca\` to \`ch\`, \`gs\`: the Part 2 ladder. \`totals\`: the student's own Part 3 answers (strings turned into numbers, or null).
- \`rows\`: in flying order. \`legNm\`/\`remNm\` NM, \`ete\`/\`cum\` minutes, \`eta\` local "hh:mm" from \`dep\`, \`gal\` gallons on that row.
- Once the leg is flown in Part 4 (\`filled.p4\`): \`ate\` (minutes from the row before), \`ata\` (clock time), \`gsAct\` (on the grain elevator row: the student's own groundspeed between the two checkpoints), and \`actual\` = { \`ete\` minutes takeoff to Cedar Flats, \`gs\`, \`offAtPass\` NM (positive = left of the line), \`ih\` and \`nh\` the student's headings back to the line and to hold it }. Before Part 4 they are null. With no departure time set, the flight's 14:05 is used for both.
- The region and the airplane are fictional; Section 11 should keep the "not for navigation" label.

## Part 4: the leg as flown

The flight flies the whole-degree heading from Part 2 (${d3(T2.lad.th)}°T, MH ${d3(T2.lad.mh)}°M) in a real wind of ${F.REAL_WIND.dir}°T at ${F.REAL_WIND.spd} kt (fictional), stronger than the ${T2.wind.dir}°T ${T2.wind.spd} kt forecast.

${(() => {
  const p0 = F.flyLeg({}), a1 = F.abeamOf(p0, F.CP4[0].nm), off = Math.round(a1.off * 10) / 10, a = Math.round(60 * off / F.CP4[0].nm);
  const ih = T2.lad.mh + 2 * a, nh = T2.lad.mh + a, c = F.correctedPath(a1.m, ih - 10, nh - 10), a2 = F.abeamOf(c.path, F.CP4[1].nm);
  const side = (o) => `${Math.abs(o).toFixed(2)} NM ${o > 0 ? 'left' : 'right'}`;
  return `| Checkpoint | NM from Aviationary | Minutes after takeoff | Off the course line |
|---|---|---|---|
| ${F.CP4[0].name} | ${F.CP4[0].nm.toFixed(1)} | ${a1.m.toFixed(2)} | ${side(a1.off)} |
| ${F.CP4[1].name} (after the correction) | ${F.CP4[1].nm.toFixed(1)} | ${a2.m.toFixed(2)} | ${side(a2.off)} |
| Cedar Flats | ${N.LEGS.practice.nm.toFixed(1)} | ${F.endOf(c.path).toFixed(2)} | |

Abeam the pass, ${off.toFixed(1)} NM off after ${F.CP4[0].nm.toFixed(1)} NM: the 1-in-60 rule (PHAK 16-27) gives ${(60 * off / F.CP4[0].nm).toFixed(1)}°, about ${a}° (the true angle is ${(Math.atan(Math.abs(a1.off) / F.CP4[0].nm) * 180 / Math.PI).toFixed(1)}°). The lesson's answer: MH ${d3(ih)}°M back to the line (twice the angle: more than the angle off, no more than 90°, as the PHAK says), back on it at ${c.back ? c.back.m.toFixed(1) : '?'} min, then MH ${d3(nh)}°M (the old heading plus the angle). Between the two checkpoints the groundspeed is about ${Math.round((F.CP4[1].nm - F.CP4[0].nm) / (a2.m - a1.m) * 60)} kt against the ${T2.gs} kt planned. (The test's airplane is called abeam at the exact minute; a student's call a little early or late changes these by a little.)`;
})()}

## Part 5: the VOR

${V.VOR.name || 'Aviationary'} VOR ${V.VOR.id}, ${V.VOR.freq} MHz (fictional), ${V.VOR.x.toFixed(1)} NM east and ${Math.abs(V.VOR.y).toFixed(1)} NM ${V.VOR.y < 0 ? 'south' : 'north'} of KXYZ. Radials are magnetic (10° West here). Cedar Flats is on the ${d3(Math.round(NUM5.r287))} radial, ${NUM5.toKXYW.toFixed(1)} NM out; the Ridge tower on the ${d3(Math.round(NUM5.tower.r))} radial, ${NUM5.tower.nm.toFixed(1)} NM out.

The needle (IFH 9-11): the edge of the center circle is 2° off, each dot 2° more, full scale 12° or more. Intercept and track: the 287 radial in the real wind needs MH ${d3(Math.round(M.windTri(277, 114, F.REAL_WIND).th + 10))}°M at 114 KTAS (a ${Math.abs(M.windTri(277, 114, F.REAL_WIND).wca).toFixed(1)}° correction, groundspeed ${Math.round(M.windTri(277, 114, F.REAL_WIND).gs)} kt). Only one VOR is used: the brief makes a second one optional, and it was not added.

## Part 6: the diversion to Northfork

The smoke from the fire TFR (3 NM round, surface to 7,500 ft MSL, over Ridge Pass) drops the visibility to 2 SM (fictional), under the 3 SM Class E minimum. The diversion starts ${F.DIV.alongNm} NM along the leg, over Highway 26.

| True course | Magnetic course | NM | Altitude | KTAS / GPH | WCA | True heading | Magnetic heading | Groundspeed | Minutes | Gallons |
|---|---|---|---|---|---|---|---|---|---|---|
| ${d3(NUM6.TC6)}°T | ${d3(NUM6.MC6)}°M | ${Math.round(F.DIV.nm)} (${F.DIV.nm.toFixed(2)}) | ${F.DIV.alt.toLocaleString('en-US')} ft | ${F.DIV.tas} / ${F.DIV.gph} | ${NUM6.WCA6}° (${F.DIV.wca.toFixed(2)}) | ${d3(norm(NUM6.TC6 + NUM6.WCA6))}°T | ${d3(NUM6.MH6)}°M | ${NUM6.GS6} kt | ${NUM6.MIN6.toFixed(1)} | ${NUM6.GAL6.toFixed(2)} |

Forecast wind ${T2.wind.dir}°T at ${T2.wind.spd} kt. ${F.DIV.alt.toLocaleString('en-US')} ft follows 14 CFR 91.159 (magnetic course 0° to 179°: odd thousands + 500). Highest ground on the line: ${F.DIV.hiFt.toLocaleString('en-US')} ft. Northfork (KXYN, fictional): elevation ${F.DIV.elev.toLocaleString('en-US')} ft, CTAF ${F.DIV.ctaf}. KTAS and GPH come from the cruise table between 4,000 and 6,000 ft at 2,500 RPM.

## The Test (40 questions)

30 are on this section's fictional chart and land, 10 on figures of the FAA's Airman Knowledge Testing Supplement (linked at their page, not copied). The spread follows the Study parts, adjusted after reading the FAA's sample questions (2021): Part 1: 7, Part 2: 9, Part 3: 8, Part 4: 6, Part 5: 6, Part 6: 4. The FAA does not publish its real test questions: these are written from the ACS, the FAA sample questions and the handbooks. Each question's numbers are worked out again by check-nav.mjs (section 19); the figure answers were read off the FAA figures.

| # | Part | Study step | ACS | On | Question | Answer |
|---|---|---|---|---|---|---|
${qRows.map((r) => `| ${r[0]} | ${r[1]} | ${r[2]} | ${r[3]} | ${r[4]} | ${r[5].replace(/\|/g, '/')} | ${r[6].replace(/\|/g, '/')} |`).join('\n')}

## Explore: Plan a route

The route planner works every leg as Part 2 does on paper: the course to a whole degree, the wind correction from the wind triangle, TC + WCA = TH, TH + 10 = MH, then time and fuel from the groundspeed (cruise only; the climb and the taxi are added as in Part 3). check-nav.mjs works the three ready-made routes again a second way (section 20). Saved in \`practice.route\` (see \`walkaround/src/nav/README.md\`).

## Sources

- PHAK chapter 11 (performance charts: interpolation 11-20, cruise power setting tables 11-24): https://www.faa.gov/sites/faa.gov/files/13_phak_ch11.pdf
- FAA sample questions, Private Pilot Airplane (2021): https://www.faa.gov/sites/faa.gov/files/training_testing/testing/test_questions/par_questions.pdf
- PHAK chapter 16: https://www.faa.gov/sites/faa.gov/files/18_phak_ch16.pdf
- PHAK glossary: https://www.faa.gov/sites/faa.gov/files/21_phak_glossary.pdf
- FAA Chart Users' Guide (9 July 2026): https://aeronav.faa.gov/user_guide/cug-complete_20260709.pdf
- Private Pilot ACS, FAA-S-ACS-6C: https://www.faa.gov/training_testing/testing/acs/private_airplane_acs_6.pdf
- PHAK chapter 8 (true airspeed, the magnetic compass): https://www.faa.gov/sites/faa.gov/files/10_phak_ch8.pdf
- AIM 7-1-5 (winds aloft, true) and 7-1-10 (ATIS wind, magnetic): https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap7_section_1.html
- AIM 4-3-6 (tower wind, magnetic): https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap4_section_3.html
- Airman Knowledge Testing Supplement FAA-CT-8080-2H (Figures 17, 22, 26, 28, 35 and 58): https://www.faa.gov/sites/faa.gov/files/training_testing/testing/supplements/sport_rec_private_akts.pdf
- AIM 1-1 (VOR identifier, the tone, T-E-S-T, GPS: 1-1-3, 1-1-7, 1-1-11, 1-1-17): https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap1_section_1.html
- AIM 4-1-15 (radar traffic information service, flight following): https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap4_section_1.html
- Instrument Flying Handbook FAA-H-8083-15B, 9-11 (CDI dots): https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/FAA-H-8083-15B.pdf#page=254
- Airplane Flying Handbook chapter 18 (precautionary landing): https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/19_afh_ch18.pdf
- 14 CFR 91.159 (VFR cruising altitudes): https://www.ecfr.gov/current/title-14/section-91.159

## Checks

\`node check-nav.mjs\`: ${passes} passed, ${fails} failed when this file was written.
`;
  fs.mkdirSync('../docs', { recursive: true }); fs.writeFileSync('../docs/charts-and-navigation.md', md); console.log('wrote ../docs/charts-and-navigation.md');
}
process.exit(fails ? 1 : 0);
