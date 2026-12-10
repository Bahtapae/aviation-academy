// Test Yourself: what is under the wheels at Aviationary Field, from the same data file as the 3D airport and the diagram
// (src/ap/airports.json): pavement (runways, taxiways, taxilanes, ramps) or grass, the buildings the airplane can hit, and
// where the airplane is in words (for the guide and the checks).
const segDist = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1; const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L2)); const x = ax + t * dx, y = ay + t * dy; return { d: Math.hypot(px - x, py - y), t, x, y }; };
const inPoly = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };

export function airportGround(ap) {
  const rwys = ap.runways.map((r) => { const [a, b] = r.ends; return { id: r.id, a, b, w: r.width, len: Math.hypot(b.x - a.x, b.y - a.y) }; });
  const twys = []; for (const t of ap.taxiways) for (let i = 0; i < t.pts.length - 1; i++) twys.push({ id: t.id, a: t.pts[i], b: t.pts[i + 1], w: t.width });
  const lanes = []; for (const t of ap.taxilanes || []) for (let i = 0; i < t.pts.length - 1; i++) lanes.push({ id: 'lane ' + t.id, a: t.pts[i], b: t.pts[i + 1], w: 10 });
  // where on the airport a point is: the runway, the taxiway (with the distance from its centreline), the ramp, or grass
  function where(x, y) {
    for (const r of rwys) { const s = segDist(x, y, r.a.x, r.a.y, r.b.x, r.b.y); if (s.d <= r.w / 2 && s.t > 0 && s.t < 1) return { kind: 'runway', id: r.id, off: s.d, along: s.t * r.len }; }
    let best = null;
    for (const t of twys) { const s = segDist(x, y, t.a[0], t.a[1], t.b[0], t.b[1]); if (s.d <= t.w / 2 + 2.5 && (!best || s.d < best.off)) best = { kind: 'taxiway', id: t.id, off: s.d, side: Math.sign((t.b[0] - t.a[0]) * (y - t.a[1]) - (t.b[1] - t.a[1]) * (x - t.a[0])) }; }
    if (best) return best;
    for (const t of lanes) { const s = segDist(x, y, t.a[0], t.a[1], t.b[0], t.b[1]); if (s.d <= t.w / 2) return { kind: 'taxilane', id: t.id, off: s.d }; }
    for (const r of ap.ramps) if (inPoly(x, y, r.poly)) return { kind: 'ramp', id: r.id };
    return { kind: 'grass' };
  }
  const surface = (x, y) => (where(x, y).kind === 'grass' ? 'grass' : 'paved');
  const obstacles = (ap.buildings || []).map((b) => ({ id: b.id, name: { tower: 'control tower', fbo: 'FBO building', hangar: 'hangar', thangar: 'T-hangars', fuel: 'fuel pumps' }[b.kind] || b.kind, x: b.x, y: b.y, w: b.w, d: b.d, h: b.h }));
  return { where, surface, obstacles, rwys, twys };
}
