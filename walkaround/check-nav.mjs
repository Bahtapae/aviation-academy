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
`);
await esbuild.build({ entryPoints: [entry], bundle: true, platform: 'node', format: 'esm', outfile: path.join(dir, 'out.mjs'), loader: { '.json': 'json' }, logLevel: 'warning' });
const { G, N, PART1, NUM, judge, BANK, AS_PARTS, M, PART2, NUM2, ladderCheck, genHeading, PART3, HOME, tripCheck, tsdCheck, genTsd, buildNavlog, TERMS, CRUISE, TFD, AC } = await import(path.join(dir, 'out.mjs'));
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
- \`rows\`: in flying order. \`legNm\`/\`remNm\` NM, \`ete\`/\`cum\` minutes, \`eta\` local "hh:mm" from \`dep\`, \`gal\` gallons on that row; \`ate\`, \`ata\`, \`gsAct\` stay null until Part 4.
- The region and the airplane are fictional; Section 11 should keep the "not for navigation" label.

## Sources

- PHAK chapter 16: https://www.faa.gov/sites/faa.gov/files/18_phak_ch16.pdf
- PHAK glossary: https://www.faa.gov/sites/faa.gov/files/21_phak_glossary.pdf
- FAA Chart Users' Guide (9 July 2026): https://aeronav.faa.gov/user_guide/cug-complete_20260709.pdf
- Private Pilot ACS, FAA-S-ACS-6C: https://www.faa.gov/training_testing/testing/acs/private_airplane_acs_6.pdf
- PHAK chapter 8 (true airspeed, the magnetic compass): https://www.faa.gov/sites/faa.gov/files/10_phak_ch8.pdf
- AIM 7-1-5 (winds aloft, true) and 7-1-10 (ATIS wind, magnetic): https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap7_section_1.html
- AIM 4-3-6 (tower wind, magnetic): https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap4_section_3.html
- Airman Knowledge Testing Supplement FAA-CT-8080-2H (Figures 22, 35 and 58): https://www.faa.gov/sites/faa.gov/files/training_testing/testing/supplements/sport_rec_private_akts.pdf

## Checks

\`node check-nav.mjs\`: ${passes} passed, ${fails} failed when this file was written.
`;
  fs.mkdirSync('../docs', { recursive: true }); fs.writeFileSync('../docs/charts-and-navigation.md', md); console.log('wrote ../docs/charts-and-navigation.md');
}
process.exit(fails ? 1 : 0);
