// Section 9, Charts and navigation: the numbers of the region's navigation, computed (never typed in) from region.json
// through Section 8's geo.js. No DOM and no three.js here, so the page, the lessons and check-nav.mjs read the same
// figures. Distances in NM, directions in degrees (T = from true north, M = from magnetic north), heights in feet MSL.
import { REGION, BOUNDS, elevFt, airport, GEO, VARIATION, VAR_W, toLatLon, fromLatLon, meridianLean, gridBearing, trueCourse,
  trueToMag, magToTrue, distNm, nmToSm, smToNm, maxElevOnLine, LANDMARKS, features, feature, norm360, deg3, fmtLat, fmtLon, D2R } from '../airspace/geo.js';

export { REGION, BOUNDS, GEO, VARIATION, VAR_W, toLatLon, fromLatLon, meridianLean, gridBearing, trueCourse, trueToMag, magToTrue,
  distNm, nmToSm, smToNm, maxElevOnLine, LANDMARKS, features, feature, norm360, deg3, fmtLat, fmtLon, elevFt, airport, D2R };

const L = REGION.land;
export const ap = (id) => { const a = airport(id); return [a.x, a.y]; };

// ---------------------------------------------------------------- a leg: everything a plotter and a chart give you
// The course line runs from the centre of one airport to the centre of the other (PHAK 16-18). The true course is
// measured against the meridian nearest the middle of the line (PHAK 16-5); geo.js trueCourse uses the meridian at
// the exact middle, and a plotter at a drawn meridian a few NM away reads within a few tenths of a degree of it.
export function leg(a, b) {
  const A = Array.isArray(a) ? a : ap(a), B = Array.isArray(b) ? b : ap(b);
  const tc = trueCourse(A, B), nm = distNm(A, B), hi = maxElevOnLine(A, B);
  const cross = meridianCrossings(A, B);
  return { a: A, b: B, tc, mc: trueToMag(tc), recip: norm360(tc + 180), nm, sm: nmToSm(nm), grid: gridBearing(A, B), hiFt: hi.ft, hiAt: hi.at, cross,
    mid: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2] };
}

// ---------------------------------------------------------------- the drawn meridians (every 30 minutes, as on a sectional)
// Each one: its longitude and, for any y, its x (they lean together toward the pole). Same lines as chart.js draws.
export function meridians() {
  const [x0, y0, x1, y1] = BOUNDS, out = [];
  const lons = [[x0, y0], [x0, y1], [x1, y0], [x1, y1]].map(([x, y]) => toLatLon(x, y)[1]);
  for (let lon = Math.ceil(Math.min(...lons) * 2 - 1e-9) / 2; lon <= Math.max(...lons) + 1e-9; lon += 0.5) {
    out.push({ lon, xAt: (y) => (lon - GEO.lon) * 60 * Math.cos((GEO.lat + y / 60) * D2R) });
  }
  return out;
}
export function parallels() {
  const [, y0, , y1] = BOUNDS, out = [], la = [toLatLon(0, y0)[0], toLatLon(0, y1)[0]];
  for (let lat = Math.ceil(la[0] * 2 - 1e-9) / 2; lat <= la[1] + 1e-9; lat += 0.5) out.push({ lat, y: (lat - GEO.lat) * 60 });
  return out;
}
// where a line from A to B crosses the drawn meridians: [{ lon, t (0 at A, 1 at B), at: [x, y], lean }]
export function meridianCrossings(A, B) {
  const out = [];
  for (const m of meridians()) {
    // solve x(t) = m.xAt(y(t)) by bisection on f(t) = x(t) - xAt(y(t)), over the line and a little past each end
    const f = (t) => { const x = A[0] + (B[0] - A[0]) * t, y = A[1] + (B[1] - A[1]) * t; return x - m.xAt(y); };
    let lo = -1, hi = 2; if (Math.sign(f(lo)) === Math.sign(f(hi))) continue;
    for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (Math.sign(f(mid)) === Math.sign(f(lo))) lo = mid; else hi = mid; }
    const t = (lo + hi) / 2, at = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
    out.push({ lon: m.lon, t, at, lean: meridianLean(at[0], at[1]) });
  }
  return out;
}
// the true course read against one particular meridian at the point the line crosses it
export const tcAtMeridian = (A, B, c) => norm360(gridBearing(A, B) - c.lean);

// ---------------------------------------------------------------- the practice leg and the other legs of Part 1
export const PRACTICE = { from: 'KXYZ', to: 'KXYW' };
export const LEGS = {
  practice: leg('KXYZ', 'KXYW'),        // Aviationary Field to Cedar Flats, through Ridge Pass
  worked: leg('KXYW', 'KXYN'),          // Cedar Flats to Northfork (Part 1 worked example)
};

// ---------------------------------------------------------------- the maximum elevation figure (MEF) of each quadrant
// FAA Chart Users' Guide (2026-07-09, PDF p.12): a quadrant is bounded by the ticked lines every 30 minutes of
// latitude and longitude. A man-made obstacle more than 200 ft above the highest terrain in the quadrant: its top
// + 100 ft (possible error), rounded up to the next 100 ft. Otherwise the highest terrain + 100 ft (possible error)
// + 200 ft (allowance for uncharted obstacles), rounded up to the next 100 ft. Charted as thousands and hundreds.
export function mefs(step = 0.25) {
  const M = meridians(), P = parallels(), [bx0, by0, bx1, by1] = BOUNDS, out = [];
  const latEdges = [Math.floor(toLatLon(0, by0)[0] * 2) / 2]; while (latEdges.at(-1) < toLatLon(0, by1)[0]) latEdges.push(latEdges.at(-1) + 0.5);
  const lonEdges = [M[0].lon - 0.5, ...M.map((m) => m.lon), M.at(-1).lon + 0.5];
  void P;
  for (let i = 0; i < latEdges.length - 1; i++) for (let j = 0; j < lonEdges.length - 1; j++) {
    const la0 = latEdges[i], la1 = latEdges[i + 1], lo0 = lonEdges[j], lo1 = lonEdges[j + 1];
    const ya = Math.max(by0, (la0 - GEO.lat) * 60), yb = Math.min(by1, (la1 - GEO.lat) * 60); if (yb - ya < 4) continue;
    const inQ = (x, y) => { const [la, lo] = toLatLon(x, y); return la >= la0 && la < la1 && lo >= lo0 && lo < lo1 && x >= bx0 && x <= bx1 && y >= by0 && y <= by1; };
    let cells = 0, inside = 0; const tops = [];
    for (let y = ya; y <= yb + 1e-9; y += step) {
      const xa = (lo0 - GEO.lon) * 60 * Math.cos((GEO.lat + y / 60) * D2R), xb = (lo1 - GEO.lon) * 60 * Math.cos((GEO.lat + y / 60) * D2R);
      for (let x = Math.max(bx0, xa); x <= Math.min(bx1, xb) + 1e-9; x += step) { const e = elevFt(x, y); inside++; tops.push([e, x, y]); }
      cells += Math.max(0, (xb - xa) / step);
    }
    if (!inside || inside < cells * 0.45) continue;                     // mostly off the map: not labelled
    // the highest ground: the best few sample points, each searched again on a grid 25 times finer round it
    tops.sort((p, q) => q[0] - p[0]); let terr = -1e9, tAt = null;
    for (const [, cx, cy] of tops.slice(0, 6)) for (let i = -12; i <= 12; i++) for (let k = -12; k <= 12; k++) {
      const x = cx + i * step / 12, y = cy + k * step / 12; if (!inQ(x, y)) continue; const e = elevFt(x, y); if (e > terr) { terr = e; tAt = [x, y]; } }
    const obs = L.obstacles.filter((o) => inQ(o.x, o.y)).sort((p, q) => q.msl - p.msl)[0] || null;
    let ft, by;
    if (obs && obs.msl > terr + 200) { ft = Math.ceil((obs.msl + 100) / 100) * 100; by = 'obstacle'; }
    else { ft = Math.ceil((terr + 300) / 100) * 100; by = 'terrain'; }
    // where to print it: near the middle of the part of the quadrant on the map, moved clear of airports, towns,
    // landmarks and the lesson's course lines (a sectional prints it where it does not cover other symbols)
    const ym = (ya + yb) / 2, xa = (lo0 - GEO.lon) * 60 * Math.cos((GEO.lat + ym / 60) * D2R), xb = (lo1 - GEO.lon) * 60 * Math.cos((GEO.lat + ym / 60) * D2R);
    const mid = [(Math.max(bx0, xa) + Math.min(bx1, xb)) / 2, ym];
    let at = mid, bestS = -1e9;
    for (let y = ya + 3.5; y <= yb - 3.5; y += 1) for (let x = Math.max(bx0, xa) + 4; x <= Math.min(bx1, xb) - 4; x += 1) {
      if (!inQ(x, y) || !inQ(x - 3.5, y) || !inQ(x + 3.5, y)) continue;
      const sc = clearance(x, y) - 0.12 * Math.hypot(x - mid[0], y - mid[1]);
      if (sc > bestS) { bestS = sc; at = [x, y]; }
    }
    out.push({ lat0: la0, lat1: la1, lon0: lo0, lon1: lo1, ft, by, terrFt: Math.round(terr), terrAt: tAt, obstacle: obs ? obs.id : null, at, mid });
  }
  return out;
}
// how far a point is from the things a MEF label must not cover (NM; bigger is clearer, capped at 6)
function clearance(x, y) {
  let d = 6;
  for (const a of REGION.airports) d = Math.min(d, Math.hypot(x - a.x, y - a.y) - 3.2);
  for (const c of L.cities) d = Math.min(d, Math.hypot(x - c.x, y - c.y) - (c.r || 1) - 1.8);
  for (const o of L.obstacles) d = Math.min(d, Math.hypot(x - o.x, y - o.y) - 1.6);
  for (const m of LANDMARKS) d = Math.min(d, Math.hypot(x - m.x, y - m.y) - 1.6);
  for (const f of ['pass', 'peak']) { const q = feature(f); d = Math.min(d, Math.hypot(x - q.x, y - q.y) - 2.2); }
  for (const [A, B] of [[ap('KXYZ'), ap('KXYW')], [ap('KXYW'), ap('KXYN')]]) d = Math.min(d, segDist(x, y, A, B) - 2.2);
  return d;
}
function segDist(x, y, A, B) { const dx = B[0] - A[0], dy = B[1] - A[1], t = Math.max(0, Math.min(1, ((x - A[0]) * dx + (y - A[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - A[0] - dx * t, y - A[1] - dy * t); }
export const mefText = (ft) => ({ th: String(Math.floor(ft / 1000)), hu: String(Math.round(ft % 1000 / 100)) });

// ---------------------------------------------------------------- checkpoints along the practice leg
// The four the student ranks in Part 1. t: 0 at Aviationary, 1 at Cedar Flats; nm: NM along from Aviationary;
// off: NM to the left of the course (left is south on this westbound leg), negative to the right.
const along = (p, A = LEGS.practice.a, B = LEGS.practice.b) => { const dx = B[0] - A[0], dy = B[1] - A[1], L2 = dx * dx + dy * dy, t = ((p[0] - A[0]) * dx + (p[1] - A[1]) * dy) / L2;
  const off = ((p[0] - A[0]) * dy - (p[1] - A[1]) * dx) / Math.sqrt(L2); return { t, nm: t * Math.sqrt(L2), off: -off }; };
export const alongLeg = along;
export function checkpointCandidates() {
  const R = L.ridge, passX = REGION.land.ridge.x, f = (id) => feature(id);
  const pass = f('pass'), el = f('lm:elevator'), tw = f('obst:twr-ridge'), farm = f('lm:farm');
  void passX; void R;
  return [
    { id: 'pass', feat: 'pass', name: 'Highway 26 going through Ridge Pass', at: [pass.x, pass.y], tier: 1 },
    { id: 'elevator', feat: 'lm:elevator', name: 'The grain elevator, 2.4 NM before Cedar Flats', at: [el.x, el.y], tier: 1 },
    { id: 'tower', feat: 'obst:twr-ridge', name: 'The 305 ft radio tower south of the course', at: [tw.x, tw.y], tier: 2 },
    { id: 'farm', feat: 'lm:farm', name: 'A farm with a red barn and a silo', at: [farm.x, farm.y], tier: 3 },
  ].map((c) => ({ ...c, ...along(c.at) }));
}

// ---------------------------------------------------------------- "Another one": a fresh leg to measure
// Between two airports or towns, 14 to 45 NM long, crossing a drawn meridian in its middle half, and not close to
// north-south (a plotter reads those against a parallel instead, which Part 1 does not teach).
export function legPool() {
  const pts = [...REGION.airports.map((a) => ({ id: 'apt:' + a.id, name: `${a.name} (${a.id})`, at: [a.x, a.y], apt: a.id })),
    ...L.cities.filter((c) => !c.big).map((c) => ({ id: 'town:' + c.name, name: feature('town:' + c.name).name, at: [c.x, c.y] }))];
  const out = [];
  for (const p of pts) for (const q of pts) {
    if (p === q) continue;
    const g = leg(p.at, q.at), s = Math.abs(Math.sin(g.grid * D2R));
    if (g.nm < 14 || g.nm > 45 || s < 0.55) continue;
    const mid = g.cross.filter((c) => c.t > 0.22 && c.t < 0.78); if (!mid.length) continue;
    if ((p.id === 'apt:KXYZ' && q.id === 'apt:KXYW') || (p.id === 'apt:KXYW' && q.id === 'apt:KXYN')) continue;   // the guided and worked legs
    out.push({ from: p, to: q, ...g, meridian: mid.sort((u, v) => Math.abs(u.t - 0.5) - Math.abs(v.t - 0.5))[0] });
  }
  return out;
}
