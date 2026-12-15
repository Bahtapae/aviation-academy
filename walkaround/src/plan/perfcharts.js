// Reading the FAA's sample performance graphs the way a pilot reads them on paper (Step 6). Pure functions: no page
// code. The graphs are FAA-CT-8080-2H Figure 40 (takeoff) and Figure 37 (landing), digitized from the vector lines
// inside the FAA's own PDF into planning/data/charts/perf-akts.json. Each guide line is a list of points in the
// chart's own units ([°C, ft], [lb, ft], [kt, ft] or [obstacle ft, ft]): four points are one cubic Bezier curve, two
// a straight line.
//
// The reading, section by section, as the paper chart is read:
//   1. temperature: up from the outside air temperature to the pressure altitude, between the printed curves
//   2. across to the first reference line, then along the weight guide lines to the weight
//   3. across to the second reference line, then along the headwind (or tailwind) lines to the wind component
//   4. across to the third reference line: that is the ground roll; along the obstacle lines to 50 ft: the total
// Between two printed guide lines the reading keeps the same fraction of the gap all the way along (a line drawn
// "parallel to the guide lines"). Unit tests (tests/planning-calc.mjs) hold this to the FAA's own worked examples.

/** a point on a guide line at parameter t (0..1) */
function at(c, t) {
  if (c.length === 2) return [c[0][0] + (c[1][0] - c[0][0]) * t, c[0][1] + (c[1][1] - c[0][1]) * t];
  const u = 1 - t, a = u * u * u, b = 3 * u * u * t, d = 3 * u * t * t, e = t * t * t;
  return [a * c[0][0] + b * c[1][0] + d * c[2][0] + e * c[3][0], a * c[0][1] + b * c[1][1] + d * c[2][1] + e * c[3][1]];
}
/**
 * The line's distance (feet) where its first unit equals x. Straight lines extend past their printed ends (the FAA
 * draws them a hair short of the reference lines); curves don't: outside them the answer is NaN (off the chart).
 */
export function yAt(c, x, slack = 0) {
  const x0 = c[0][0], x1 = c[c.length - 1][0];
  if (c.length === 2) { const t = (x - x0) / (x1 - x0); return c[0][1] + (c[1][1] - c[0][1]) * t; }
  const lo = Math.min(x0, x1) - slack, hi = Math.max(x0, x1) + slack;
  if (x < lo || x > hi) return NaN;
  if (x < Math.min(x0, x1)) return c[x0 < x1 ? 0 : 3][1];
  if (x > Math.max(x0, x1)) return c[x0 < x1 ? 3 : 0][1];
  let a = 0, b = 1; const up = x1 > x0;
  for (let i = 0; i < 60; i++) { const m = (a + b) / 2, p = at(c, m)[0]; if ((p < x) === up) a = m; else b = m; }
  return at(c, (a + b) / 2)[1];
}

/**
 * Follow a family of guide lines from the edge value `from` (where the reading enters, e.g. the reference line) to
 * `to`, starting at distance d. Between two lines the reading keeps its fraction of the gap; below the lowest or above
 * the highest it extends from the nearest two (flagged).
 */
export function follow(lines, from, to, d) {
  const starts = lines.map((c) => yAt(c, from, 8)), ends = lines.map((c) => yAt(c, to, 8));
  const ok = lines.map((_, i) => Number.isFinite(starts[i]) && Number.isFinite(ends[i]));
  const idx = lines.map((_, i) => i).filter((i) => ok[i]).sort((a, b) => starts[a] - starts[b]);
  if (idx.length < 2) return { d: NaN, off: true };
  let k = 0; while (k < idx.length - 2 && d > starts[idx[k + 1]]) k++;
  const i = idx[k], j = idx[k + 1], f = (d - starts[i]) / (starts[j] - starts[i]);
  return { d: ends[i] + f * (ends[j] - ends[i]), f, between: [i, j], extrap: f < -0.02 || f > 1.02 };
}

/** step 1: the distance where the temperature line meets the pressure altitude (between the printed curves) */
export function paSection(m, oat, pa) {
  const ds = m.pa.map((p) => ({ pa: p.pa, d: yAt(p.c, oat) }));
  const lo = [...ds].reverse().find((x) => x.pa <= pa), hi = ds.find((x) => x.pa >= pa);
  if (!lo || !hi) return { d: NaN, off: 'pa' };
  if (!Number.isFinite(lo.d) || !Number.isFinite(hi.d)) return { d: NaN, off: 'temp' };
  if (lo.pa === hi.pa) return { d: lo.d };
  return { d: lo.d + ((pa - lo.pa) / (hi.pa - lo.pa)) * (hi.d - lo.d) };
}
/** the pressure altitude the temperature line has reached at distance d (the inverse of paSection, for a marker) */
export function paAt(m, oat, d) {
  const ds = m.pa.map((p) => ({ pa: p.pa, d: yAt(p.c, oat) })).filter((x) => Number.isFinite(x.d));
  if (ds.length < 2) return NaN;
  let k = 0; while (k < ds.length - 2 && d > ds[k + 1].d) k++;
  const a = ds[k], b = ds[k + 1];
  return a.pa + ((d - a.d) / (b.d - a.d)) * (b.pa - a.pa);
}

/** wind lines start at the reference line (0 kt): their printed ends sit a fraction of a knot off it */
const windFam = (m, wind) => (wind < 0 ? m.tail : m.head);

/**
 * Read a whole graph. in: { oat °C, pa ft, weight lb, wind kt (+ headwind, - tailwind) }.
 * Returns { ok, groundRoll, total, d: { pa, weight, wind, obstacle }, off (why the reading leaves the chart) }.
 */
export function readChart(m, { oat, pa, weight, wind = 0 }) {
  const out = { ok: true, off: null };
  const s1 = paSection(m, oat, pa);
  if (!Number.isFinite(s1.d)) return { ok: false, off: s1.off === 'pa' ? 'pa' : 'temp' };
  if (weight > m.maxW + 1e-9) return { ok: false, off: 'weight-max' };
  if (weight < m.minW - 1e-9) return { ok: false, off: 'weight-min' };
  const s2 = weight >= m.maxW ? { d: s1.d } : follow(m.weight, m.maxW, weight, s1.d);
  if (wind > m.maxHead + 1e-9 || -wind > m.maxTail + 1e-9) return { ok: false, off: 'wind' };
  const s3 = Math.abs(wind) < 1e-9 ? { d: s2.d } : follow(windFam(m, wind), 0, Math.abs(wind), s2.d);
  const s4 = follow(m.obst, 0, m.obstacle, s3.d);
  Object.assign(out, { d: { pa: s1.d, weight: s2.d, wind: s3.d, obstacle: s4.d }, groundRoll: s3.d, total: s4.d, extrap: !!(s2.extrap || s3.extrap || s4.extrap) });
  return out;
}

/** the speeds table on the graph, interpolated by weight: [liftoff, at 50 ft] (takeoff) or [at 50 ft] (landing) */
export function speedsFor(m, weight) {
  const t = [...m.speeds].sort((a, b) => a[0] - b[0]);
  let k = 0; while (k < t.length - 2 && weight > t[k + 1][0]) k++;
  const a = t[k], b = t[k + 1], f = Math.max(0, Math.min(1, (weight - a[0]) / (b[0] - a[0])));
  return a.slice(1).map((v, i) => v + f * (b[i + 1] - v));
}

// ---------------------------------------------------------------- drawing: chart units back to the FAA page
/**
 * The page position (PDF points, page "top" from the top edge, x from the left) of a value in one section.
 * The FAA printed these graphs on their side: the chart's left-to-right runs up the page. upright() turns a page
 * point into the picture the module shows (the graph turned the right way up): u across, v down, in points.
 */
export function pagePt(m, sec, val, d) {
  const c = m.cal, x = c.x_d0 - (d - c.d0) * c.kd;
  const top = sec === 'T' ? c.tm40 - (val + 40) * c.kT : sec === 'W' ? c.refW - (m.maxW - val) * c.kW : sec === 'K' ? c.refWind - val * c.kWind : c.refObs - val * c.kObs;
  return { x, top };
}
export const upright = (m, p) => ({ u: m.cal.pageH - p.top, v: p.x });
/** chart units -> the upright picture's points */
export const toPic = (m, sec, val, d) => upright(m, pagePt(m, sec, val, d));
/** and back: an upright point to (value, feet) in a section */
export function fromPic(m, sec, u, v) {
  const c = m.cal, top = c.pageH - u, d = c.d0 + (c.x_d0 - v) / c.kd;
  const val = sec === 'T' ? (c.tm40 - top) / c.kT - 40 : sec === 'W' ? m.maxW - (c.refW - top) / c.kW : sec === 'K' ? (c.refWind - top) / c.kWind : (c.refObs - top) / c.kObs;
  return { val, d };
}

/**
 * The reading as a path to draw: a list of [section, value, feet] points, sampled along the curved guide lines.
 * Stops early (with what was reached) when the reading leaves the chart.
 */
export function chartPath(m, inp, { n = 14, bottom } = {}) {
  const r = readChart(m, inp), P = [], d0 = bottom ?? m.cal.d0;
  P.push(['T', inp.oat, d0]);
  const s1 = paSection(m, inp.oat, inp.pa);
  if (!Number.isFinite(s1.d)) return { r, P };
  P.push(['T', inp.oat, s1.d], ['W', m.maxW, s1.d]);
  if (!r.ok) return { r, P };
  if (inp.weight < m.maxW) for (let i = 1; i <= n; i++) { const w = m.maxW + ((inp.weight - m.maxW) * i) / n; P.push(['W', w, follow(m.weight, m.maxW, w, s1.d).d]); }
  P.push(['K', 0, r.d.weight]);
  if (Math.abs(inp.wind) > 1e-9) P.push(['K', Math.abs(inp.wind), r.d.wind]);
  P.push(['O', 0, r.d.wind], ['O', m.obstacle, r.d.obstacle]);
  return { r, P };
}
