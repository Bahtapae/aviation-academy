// Section 6, Weather: what follows from a report. The page and the checks (check-wx.mjs) both use these, so the 3D
// scene, the highlights and the answer keys all come from the same decoded report.
import { SM, FT, NM, sunElev, zHM, zFull, local, ageMin, durText, tafAt, decodeFB, fmtInt } from './codes.js';
import { rep, caseOf, T, advOf, fbOf, PLACES, ROUTES, RIDGE } from './data.js';

// landmarks north of the runway at known distances (statute miles): how an observer judges visibility
export const LANDMARKS = [
  { id: 'hangar', name: 'Big hangar', sm: 0.5 }, { id: 'tower', name: 'Water tower', sm: 1 }, { id: 'elevator', name: 'Grain elevator', sm: 2 }, { id: 'mast', name: 'Radio mast', sm: 3 },
  { id: 'turbines', name: 'Wind turbines', sm: 5 }, { id: 'plant', name: 'Power plant stacks', sm: 7 }, { id: 'butte', name: 'Table Butte', sm: 10 },
];
export const seenAt = (visSm) => LANDMARKS.map((l) => ({ ...l, seen: l.sm <= visSm + 1e-6 }));

// the weather to draw for a decoded METAR. 10SM is the most an automated station reports, so it is drawn as 20 miles.
export function wxOf(m) {
  const sm = m.vis ? m.vis.sm : 10, codes = (m.wx || []).join(' ');
  const layers = (m.sky || []).filter((s) => s.cover).map((s) => ({ cover: s.cover, base: s.base, cb: !!s.type }));
  const vv = (m.sky || []).find((s) => s.vv != null);
  const wx = { vis: sm >= 10 ? 20 : sm, layers, wind: m.wind || null, rain: /\+\S*RA/.test(codes) ? 2 : /(^|\s)(SH|TS)?(RA|DZ)/.test(codes) ? 1.4 : /-\S*(RA|DZ)/.test(codes) ? 1 : 0, sunEl: sunElev(m.time), fog: null, bank: null, hi: -1 };
  if (vv || /\bFG\b/.test(codes)) wx.fog = { top: vv ? Math.max(70, vv.vv * FT * 1.6) : 70, vis: sm * SM };
  return wx;
}
// the weather to draw for a TAF group (what the forecast expects), at time t for the light
export function wxOfGroup(g, t) { const e = g.eff, sm = e.vis ? (e.vis.more ? 10 : e.vis.sm) : 10, codes = (e.wx || []).join(' ');
  return { vis: sm >= 10 ? 20 : sm, layers: (e.sky || []).filter((s) => s.cover).map((s) => ({ cover: s.cover, base: s.base, cb: !!s.type })), wind: e.wind || null, rain: /\+\S*RA/.test(codes) ? 2 : /(^|\s)(SH|TS)?(RA|DZ)/.test(codes) ? 1.4 : /-\S*(RA|DZ)/.test(codes) ? 1 : 0, sunEl: Math.max(sunElev(t), 6), fog: null, bank: null, hi: -1 }; }
export const mslOf = (aglFt, station = 'KXYZ') => aglFt + PLACES[station].elev;
// a pilot report's place, in km east and north of the runway 36 threshold (bearing and distance from XYZ)
export function pirepPos(p) { const d = (p.dist || 0) * NM / 1000, a = (p.radial || 0) * Math.PI / 180; return { e: d * Math.sin(a), n: PLACES.XYZ.n + d * Math.cos(a) }; }
// which winds aloft block is for use at time t (Table 27-2 in the handbook); -1 when none is
export function fbIndexAt(cid, t) { const c = caseOf(cid), n = c.fbs ? c.fbs.length : c.fb ? 1 : 0; for (let k = 0; k < n; k++) { const f = fbOf(cid, k); if (t >= f.use[0] && t < f.use[1]) return k; } return -1; }
export function fbCell(cid, k, station, alt) { const f = fbOf(cid, k), r = f.rows.find((x) => x.id === station), j = f.alts.indexOf(alt); return r && j >= 0 ? { code: r.codes[j], ...decodeFB(r.codes[j], alt) } : null; }
// point inside a polygon (km), and the part of a route (0..1 along it) inside it
export function inPoly(pt, poly) { let inside = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < ((b[0] - a[0]) * (pt[1] - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside; } return inside; }
export function routeSamples(route, n = 120) {
  const pts = route.pts, seg = []; let total = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); total += d; }
  const out = []; for (let k = 0; k <= n; k++) { let s = (k / n) * total, i = 0; while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; } const f = seg[i] ? s / seg[i] : 0; out.push({ f: k / n, km: (k / n) * total, nm: ((k / n) * total * 1000) / NM, e: pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, n: pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f }); }
  return out;
}
// the stretch of a route inside an advisory area: null, or [from, to] as fractions of the route
export function routeIn(route, poly) { const s = routeSamples(route, 200).filter((p) => inPoly([p.e, p.n], poly)); return s.length ? [s[0].f, s[s.length - 1].f] : null; }
// is a G-AIRMET in effect for a flight between t0 and t1? A hazard is assumed to exist between snapshots (AWH 26.3).
export function advFor(a, t0, t1) { if (a.snaps) return t1 >= a.snaps[0] && t0 <= a.snaps[a.snaps.length - 1]; return t1 >= a.issued && t0 <= a.until; }
export function advOverlap(cid, routeId, t0, t1, altFt) {
  return advOf(cid).map((a) => { const part = a.poly ? routeIn(ROUTES[routeId], a.poly) : null, time = advFor(a, t0, t1), alt = a.top == null || altFt == null ? true : altFt >= (a.base || 0) && altFt <= a.top;
    let when = time; if (time && part) { const ta = t0 + (t1 - t0) * part[0], tb = t0 + (t1 - t0) * part[1]; when = advFor(a, ta, tb); }
    return { a, part, time, alt, hit: !!part && when && alt }; });
}

// ---------------------------------------------------------------- the flight briefing: what applies for a departure time
// The products stay the same; only the flight time moves. Returns the forecast groups, advisories, winds aloft block
// and report ages that apply, and the decision they support.
export const STALE_MIN = 120;   // course rule of thumb: anything observed more than 2 hours before departure needs a fresh look
export function briefingAt(cid, dep, routeId = 'pass') {
  const c = caseOf(cid), arr = dep + c.ete * 60000, now = T(cid, c.now), mins = c.mins;
  const depTaf = tafAt(rep(cid + '.taf'), dep), arrTaf = tafAt(rep(cid + '.taf2'), arr);
  const g = arrTaf.prevailing, destCeil = g ? g.ceiling : null, destVis = g && g.eff.vis ? g.eff.vis.sm : null;
  const destLow = g ? ((destCeil != null && destCeil < mins.ceil) || (destVis != null && destVis < mins.vis)) : false;
  const advs = advOverlap(cid, routeId, dep, arr, c.cruise), ridge = advs.filter((x) => x.hit);
  const fbK = fbIndexAt(cid, dep), obs = ['m1353', 'w1355', 'ua'].filter((k) => c.reports[k]).map((k) => { const r = rep(cid + '.' + k); return { id: cid + '.' + k, r, age: ageMin(r.time, dep) }; });
  const lead = ageMin(now, dep), stale = obs.some((o) => o.age > STALE_MIN);
  const outside = depTaf.outside || arrTaf.outside;
  const verdict = outside ? 'update' : destLow || ridge.length ? 'delay' : stale || fbK < 0 ? 'update' : 'proceed';
  const why = [];
  if (g) why.push(`Cedar Flats at arrival (${zHM(arr)}): the forecast group ${g.type === 'BASE' ? 'at the start of the TAF' : g.raws[0]} gives ${destCeil != null ? 'a ceiling of ' + fmtInt(destCeil) + ' ft (' + fmtInt(destCeil + PLACES.KXYW.elev) + ' ft MSL)' : 'no ceiling'} and ${g.eff.vis.more ? 'more than 6' : g.eff.vis.sm} miles${destLow ? ', below your minimums' : ', within your minimums'}.`);
  for (const x of advs) why.push(x.hit ? `${x.a.name} covers the ${routeId === 'pass' ? 'pass' : 'route'} during the flight: ${x.a.hazard.toLowerCase()}.` : x.part ? `${x.a.name} lies on the route, but none of its snapshots covers ${zHM(dep)} to ${zHM(arr)}.` : `${x.a.name} does not touch this route.`);
  why.push(stale ? `What was observed will be old when you leave: the newest airport report will be ${durText(Math.min(...obs.filter((o) => o.r.kind === 'metar').map((o) => o.age)))} old${obs.find((o) => o.r.kind === 'pirep') ? ' and the pilot report ' + durText(obs.find((o) => o.r.kind === 'pirep').age) : ''}.` : 'The observations are still fresh enough to describe the start of the flight.');
  if (fbK < 0) why.push('The winds aloft block is no longer for use at that time: the next one is needed.');
  if (outside) why.push('The flight is outside the period these forecasts cover.');
  return { dep, arr, now, lead, depTaf, arrTaf, destCeil, destVis, destLow, advs, ridge, fbK, obs, stale, outside, verdict, why };
}
export const VERDICT = { proceed: 'Proceed as planned', delay: 'Delay', change: 'Change the route', update: 'Obtain a specific update' };
export { RIDGE };
