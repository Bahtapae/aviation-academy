// Section 7: taxi paths. A path is a polyline whose corners are turned into circular arcs (the way a nosewheel
// follows a painted lead-in line). at(d) gives the point d metres along the path and the heading there.
// Coordinates: x east, y north (metres); headings in degrees from north, clockwise.

export function roundPath(pts, r = 12, step = 1.0) {
  const P = pts.map(([x, y]) => ({ x, y })), out = [P[0]];
  const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y }), len = (v) => Math.hypot(v.x, v.y), nrm = (v) => { const l = len(v) || 1; return { x: v.x / l, y: v.y / l }; };
  for (let i = 1; i < P.length - 1; i++) {
    const a = nrm(sub(P[i - 1], P[i])), b = nrm(sub(P[i + 1], P[i])), th = Math.acos(Math.max(-1, Math.min(1, a.x * b.x + a.y * b.y)));
    if (th > Math.PI - 1e-3) { out.push(P[i]); continue; }
    const rr = Array.isArray(r) ? r[i - 1] : r, t = rr / Math.tan(th / 2), T1 = { x: P[i].x + a.x * t, y: P[i].y + a.y * t }, T2 = { x: P[i].x + b.x * t, y: P[i].y + b.y * t };
    const bis = nrm({ x: a.x + b.x, y: a.y + b.y }), O = { x: P[i].x + bis.x * rr / Math.sin(th / 2), y: P[i].y + bis.y * rr / Math.sin(th / 2) };
    const a1 = Math.atan2(T1.y - O.y, T1.x - O.x); let da = Math.atan2(T2.y - O.y, T2.x - O.x) - a1;
    while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    const n = Math.max(2, Math.ceil(Math.abs(da) * rr / step));
    for (let k = 0; k <= n; k++) { const g = a1 + da * k / n; out.push({ x: O.x + Math.cos(g) * rr, y: O.y + Math.sin(g) * rr }); }
  }
  out.push(P[P.length - 1]);
  return makePath(out);
}

export function makePath(pts) {
  const P = pts.map((p) => (Array.isArray(p) ? { x: p[0], y: p[1] } : p)), cum = [0];
  for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y));
  const L = cum[cum.length - 1];
  function at(d) {
    d = Math.max(0, Math.min(L, d)); let lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= d) lo = m; else hi = m; }
    const seg = cum[hi] - cum[lo] || 1, f = (d - cum[lo]) / seg, a = P[lo], b = P[hi];
    // heading: smooth it over a few metres so arcs made of short chords don't look jerky
    const h = (q) => { const i0 = Math.max(0, Math.min(P.length - 2, q)); return Math.atan2(P[i0 + 1].x - P[i0].x, P[i0 + 1].y - P[i0].y); };
    let hd = h(lo); const h2 = h(hi < P.length - 1 ? hi : lo); let dh = h2 - hd; while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI; hd += dh * f;
    return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, hdg: ((hd * 180 / Math.PI) + 360) % 360 };
  }
  // distance along the path where it first reaches a line (x = v or y = v)
  function find(axis, v, from = 0) { for (let d = from; d <= L; d += 0.05) { const p = at(d); if ((axis === 'x' ? p.x : p.y) >= v - 1e-6 && (axis === 'x' ? p.x : p.y) <= v + 0.06) return d; } return null; }
  function findGE(axis, v, from = 0) { for (let d = from; d <= L; d += 0.05) { const p = at(d); if ((axis === 'x' ? p.x : p.y) >= v) return d; } return null; }
  return { pts: P, L, at, find, findGE };
}
