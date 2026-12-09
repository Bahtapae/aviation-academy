// Section 7: the traffic pattern at Cedar Flats (FICTIONAL), as geometry and as a board seen from above.
// One set of numbers gives the 3D flight paths, the places on the board and the positions the radio calls name, so
// what you hear, what you see from the seat and what is drawn from above describe the same movement.
// Pattern: 1,000 ft above the airport (AC 90-66C Appendix A), entered on a 45 degree leg to the downwind abeam the
// middle of the runway (AC 90-66C 11.3). The downwind is drawn 1,200 m from the runway: an illustrative spacing.
const D2R = Math.PI / 180;
export const TPA = 304.8, OFF = 1200, RAD = 230, PAST = 1300;
const hv = (h) => ({ x: Math.sin(h * D2R), y: Math.cos(h * D2R) });
const add = (a, b, k = 1) => ({ x: a.x + b.x * k, y: a.y + b.y * k });
const hdgOf = (v) => (Math.atan2(v.x, v.y) / D2R + 360) % 360;

// the pattern for landing on runway `des` ('33' or '15'): its legs as a 3D path, and named places along it
export function patternOf(ap, des) {
  const rw = ap.runways[0], T = rw.ends.find((e) => e.des === des), E = rw.ends.find((e) => e.des !== des), side = ap.pattern[des];
  const U = hv(T.hdg), N = hv(T.hdg + (side === 'right' ? 90 : -90)), sw = (side === 'right' ? -1 : 1) * Math.PI / 2;
  const MID = { x: (T.x + E.x) / 2, y: (T.y + E.y) / 2 }, ang = (v) => Math.atan2(v.y, v.x), neg = (v) => ({ x: -v.x, y: -v.y });
  const turn = (c, a0, z0, z1, n = 12) => { const out = []; for (let k = 0; k <= n; k++) out.push({ x: c.x + RAD * Math.cos(a0 + sw * k / n), y: c.y + RAD * Math.sin(a0 + sw * k / n), z: z0 + (z1 - z0) * k / n }); return out; };
  const P = [{ ...add(T, U, 120), z: 0 }], legs = {};
  const mark = (name) => { legs[name] = P.length - 1; };
  const upEnd = add(E, U, 380); mark('upwind'); P.push({ ...upEnd, z: 200 });
  const c1 = add(upEnd, N, RAD); P.push(...turn(c1, ang(neg(N)), 200, 240).slice(1)); mark('crosswind');
  const c2 = add(c1, N, OFF - 2 * RAD); P.push(...turn(c2, ang(U), 280, TPA)); mark('downwind');
  const dwEnd = add(add(T, N, OFF), U, -PAST); P.push({ ...add(add(T, N, OFF), U, 0), z: TPA }, { ...dwEnd, z: 280 });
  const c3 = add(dwEnd, N, -RAD); P.push(...turn(c3, ang(N), 280, 235).slice(1)); mark('base');
  const baseEnd = add(add(c3, U, -RAD), N, -(OFF - 2 * RAD)); P.push({ ...baseEnd, z: 180 });
  const c4 = add(baseEnd, U, RAD); P.push(...turn(c4, ang(neg(U)), 180, 120).slice(1)); mark('final');
  P.push({ ...T, z: 8 });
  const path = makePath3(P);
  const ABEAM = add(MID, N, OFF), dwHdg = (T.hdg + 180) % 360, entryHdg = (dwHdg + (side === 'right' ? 45 : -45) + 360) % 360, EV = hv(entryHdg);
  const baseHdg = hdgOf(neg(N)), xwHdg = hdgOf(N);
  const at = (p, z, hdg) => ({ x: p.x, y: p.y, z, hdg });
  // named places: where an airplane is when it makes that call
  const places = {
    departure: at(add(E, U, 250), 110, T.hdg),
    crosswind: at(add(add(upEnd, U, RAD), N, OFF / 2), 262, xwHdg),
    downwind: at(ABEAM, TPA, dwHdg),
    abeamNumbers: at(add(T, N, OFF), TPA, dwHdg),
    base: at(add(add(T, U, -(PAST + RAD)), N, OFF / 2), 205, baseHdg),
    final: at(add(T, U, -750), 62, T.hdg),
    shortFinal: at(add(T, U, -260), 36, T.hdg),
    entry45: at(add(ABEAM, EV, -1500), TPA, entryHdg),
    entryFar: at(add(ABEAM, EV, -2600), TPA, entryHdg),
    runway: at(add(T, U, 300), 0, T.hdg),
    clear: at(add(E, N, -58), 0, hdgOf(neg(N))),
    holdShort: at(add(T, N, -45), 0, hdgOf(N)),
  };
  // the same legs on the other side of the runway: where a pilot who mixed up left and right would put them
  const mir = (p) => { const d = { x: p.x - T.x, y: p.y - T.y }, a = d.x * U.x + d.y * U.y, n = d.x * N.x + d.y * N.y; return add(add(T, U, a), N, -n); };
  const wrong = { downwind: at(mir(places.downwind), TPA, dwHdg), base: at(mir(places.base), 205, hdgOf(N)), crosswind: at(mir(places.crosswind), 262, hdgOf(neg(N))) };
  return { des, side, T, E, U, N, MID, ABEAM, path, legs, places, wrong, dwHdg, entryHdg, baseHdg, xwHdg, pts: P };
}

// a 3D path: at(d) gives the point d metres along it, with heading and a small bank in the turns
export function makePath3(P) {
  const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y));
  const L = cum[cum.length - 1];
  const hd = (i) => { const j = Math.max(0, Math.min(P.length - 2, i)); return Math.atan2(P[j + 1].x - P[j].x, P[j + 1].y - P[j].y) / D2R; };
  function at(d) {
    d = Math.max(0, Math.min(L, d)); let lo = 0, hi = cum.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= d) lo = m; else hi = m; }
    const f = (d - cum[lo]) / (cum[hi] - cum[lo] || 1), a = P[lo], b = P[hi]; let h0 = hd(lo), dh = hd(hi < P.length - 1 ? hi : lo) - h0; while (dh > 180) dh -= 360; while (dh < -180) dh += 360;
    const hdg = (h0 + dh * f + 360) % 360, seg = cum[hi] - cum[lo] || 1;
    return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f, hdg, bank: Math.max(-25, Math.min(25, dh / seg * 55)), pitch: Math.max(-8, Math.min(8, Math.atan2(b.z - a.z, seg) / D2R)) };
  }
  // distance along the path nearest to a point
  function near(p) { let best = 0, bd = 1e12; for (let d = 0; d <= L; d += 20) { const q = at(d), k = (q.x - p.x) ** 2 + (q.y - p.y) ** 2; if (k < bd) { bd = k; best = d; } } return best; }
  return { pts: P, L, at, near };
}

// ---------------- the board: Cedar Flats from above, north up ----------------
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, at = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; };
const XY = (p) => `${p.x.toFixed(0)},${(-p.y).toFixed(0)}`;

export function createBoard(ap, { onSlot } = {}) {
  const box = { x0: -3300, x1: 3300, y0: -3000, y1: 3300 };
  const svg = el('svg', { viewBox: `${box.x0} ${-box.y1} ${box.x1 - box.x0} ${box.y1 - box.y0}`, class: 'bd', role: 'img', 'aria-label': 'Cedar Flats airport and its surroundings from above (fictional), north up' });
  el('rect', { x: box.x0, y: -box.y1, width: box.x1 - box.x0, height: box.y1 - box.y0, class: 'bg' }, svg);
  const g = el('g', {}, svg);
  const txt = (x, y, s, c = 'lb', anchor = 'middle') => { const t = el('text', { x, y: -y, class: c, 'text-anchor': anchor }, g); t.textContent = s; return t; };
  // landmarks
  for (const L of ap.landmarks) {
    if (L.id === 'reservoir') { el('circle', { cx: L.x, cy: -L.y, r: L.r, class: 'water' }, g); txt(L.x, L.y - 20, 'RESERVOIR'); }
    if (L.id === 'town') { el('circle', { cx: L.x, cy: -L.y, r: L.r, class: 'town' }, g); txt(L.x, L.y - 20, 'TOWN'); }
    if (L.id === 'highway') { el('line', { x1: L.pts[0][0], y1: -L.pts[0][1], x2: L.pts[1][0], y2: -L.pts[1][1], class: 'road' }, g); txt(-1560, 2000, 'HIGHWAY', 'lb sm', 'start'); }
    if (L.id === 'grain elevator') { el('rect', { x: L.x - 50, y: -L.y - 50, width: 100, height: 100, class: 'bldg' }, g); txt(L.x, L.y - 190, 'GRAIN'); txt(L.x, L.y - 330, 'ELEVATOR'); }
  }
  // the airport: ramp, taxiway, runway with its numbers, segmented circle
  for (const r of ap.ramps) el('polygon', { points: r.poly.map((p) => `${p[0]},${-p[1]}`).join(' '), class: 'ramp' }, g);
  for (const t of ap.taxiways) el('polyline', { points: t.pts.map((p) => `${p[0]},${-p[1]}`).join(' '), class: 'twy' }, g);
  const rw = ap.runways[0], [a, b] = rw.ends;
  el('line', { x1: a.x, y1: -a.y, x2: b.x, y2: -b.y, class: 'rwy' }, g);
  for (const e of rw.ends) { const u = hv(e.hdg); const p = add(e, u, -190); txt(p.x, p.y - 45, e.des, 'no'); }
  el('circle', { cx: ap.segmented_circle.x, cy: -ap.segmented_circle.y, r: 60, class: 'seg' }, g);
  { const n = el('g', { transform: `translate(${box.x1 - 330},${-box.y1 + 420})` }, g); el('path', { d: 'M0,-190 L70,60 L0,10 L-70,60 Z', class: 'north' }, n); const t = el('text', { x: 0, y: 190, 'text-anchor': 'middle', class: 'lb' }, n); t.textContent = 'N'; }
  txt(box.x0 + 90, box.y1 - 190, 'CEDAR FLATS (KXYW)', 'ttl', 'start'); txt(box.x0 + 90, box.y1 - 370, 'FICTIONAL · not for navigation', 'warn', 'start');
  // scale: 1 nautical mile
  { const x = box.x0 + 100, y = box.y0 + 160; el('line', { x1: x, y1: -y, x2: x + 1852, y2: -y, class: 'scale' }, g); txt(x + 926, y + 60, '1 nautical mile', 'lb sm'); }
  const wind = el('g', { class: 'wind' }, g); const track = el('g', { class: 'track' }, svg), slotG = el('g', { class: 'slots' }, svg), tokG = el('g', { class: 'toks' }, svg);
  const mk = (cls) => { const m = el('g', { class: 'ac ' + cls }, svg); el('path', { d: 'M0,-110 L62,70 L0,36 L-62,70 Z' }, m); return m; };
  const you = mk('you'); you.style.display = 'none';
  let slots = [], tokens = [], placed = {}, sel = null, pat = null;

  function setWind(dir, kt) { wind.textContent = ''; if (dir == null) return; const u = hv(dir), c = { x: 2300, y: -2200 }, p0 = add(c, u, 330), p1 = add(c, u, -330); el('line', { x1: p0.x, y1: -p0.y, x2: p1.x, y2: -p1.y, class: 'warrow', 'marker-end': 'url(#wah)' }, wind);
    const t = el('text', { x: c.x, y: -(c.y - 520), class: 'lb', 'text-anchor': 'middle' }, wind); t.textContent = `Wind ${String(dir).padStart(3, '0')}° at ${kt} kt`; const t2 = el('text', { x: c.x, y: -(c.y + 420), class: 'lb sm', 'text-anchor': 'middle' }, wind); t2.textContent = 'blowing this way'; }
  { const d = el('defs', {}, svg), m = el('marker', { id: 'wah', viewBox: '0 0 10 10', refX: 7, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, d); el('path', { d: 'M0,0 L10,5 L0,10 z', class: 'wah' }, m); }
  // the pattern for a runway: its track (shown or hidden) and the places an airplane can be put
  function setPattern(p, { showTrack = false, entry = true } = {}) {
    pat = p; track.textContent = '';
    if (p && showTrack) { el('polyline', { points: p.pts.map(XY).join(' '), class: 'trk' }, track); if (entry) el('line', { x1: p.places.entryFar.x, y1: -p.places.entryFar.y, x2: p.ABEAM.x, y2: -p.ABEAM.y, class: 'trk ent' }, track); }
  }
  // slots: [{ id, x, y, name }] places the student can choose; names are read by screen readers and shown on hover
  function setSlots(list) {
    slots = list || []; slotG.textContent = '';
    for (const s of slots) { const d = el('g', { class: 'slot', 'data-slot': s.id, tabindex: '0', role: 'button', 'aria-label': s.name }, slotG); el('circle', { cx: s.x, cy: -s.y, r: 200, class: 'shit' }, d); el('circle', { cx: s.x, cy: -s.y, r: 105, class: 'sdot' }, d); const t = el('title', {}, d); t.textContent = s.name;
      if (s.label) { const tt = el('text', { x: s.x, y: -(s.y - 250), class: 'lb sm', 'text-anchor': 'middle' }, d); tt.textContent = s.label; }
      const go = () => onSlot && onSlot(s.id); d.addEventListener('click', go); d.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); go(); } }); }
    draw();
  }
  // tokens: [{ id, label, cls }] airplanes to be placed
  function setTokens(list) { tokens = list || []; placed = {}; sel = null; draw(); }
  function place(tok, slot) { for (const k in placed) if (placed[k] === slot && k !== tok) delete placed[k]; if (slot) placed[tok] = slot; else delete placed[tok]; draw(); }
  function select(tok) { sel = tok; draw(); }
  function draw() {
    tokG.textContent = '';
    for (const n of slotG.children) { n.classList.toggle('used', Object.values(placed).includes(n.dataset.slot)); n.classList.toggle('armed', !!sel); }
    for (const t of tokens) { const sid = placed[t.id]; if (!sid) continue; const s = slots.find((x) => x.id === sid) || t.at; if (!s) continue;
      const m = el('g', { class: 'tok ' + (t.cls || '') + (t.bad ? ' bad' : '') + (t.good ? ' good' : ''), transform: `translate(${s.x},${-s.y})` }, tokG); el('path', { d: 'M0,-110 L62,70 L0,36 L-62,70 Z', transform: `rotate(${s.hdg || 0})` }, m);
      const tt = el('text', { x: 0, y: 235, 'text-anchor': 'middle', class: 'tl' }, m); tt.textContent = t.label; }
  }
  function flag(tok, kind) { const t = tokens.find((x) => x.id === tok); if (t) { t.bad = kind === 'bad'; t.good = kind === 'good'; draw(); } }
  // show an airplane at a free position (not a slot), for demonstrations
  function show(tok, pos) { const t = tokens.find((x) => x.id === tok); if (!t) return; if (!pos) { delete placed[tok]; delete t.at; } else { t.at = pos; placed[tok] = '@' + tok; } draw(); }
  function setYou(p) { if (!p) { you.style.display = 'none'; return; } you.style.display = ''; you.setAttribute('transform', `translate(${p.x},${-p.y}) rotate(${p.hdg})`); }
  function zoom(k) { if (!k) { svg.setAttribute('viewBox', `${box.x0} ${-box.y1} ${box.x1 - box.x0} ${box.y1 - box.y0}`); return; } svg.setAttribute('viewBox', `${k.x0} ${-k.y1} ${k.x1 - k.x0} ${k.y1 - k.y0}`); }
  function reset() { setSlots([]); setTokens([]); setPattern(null); setYou(null); setWind(null); zoom(null); }
  return { svg, setPattern, setSlots, setTokens, place, select, selected: () => sel, placed: () => ({ ...placed }), flag, show, setYou, setWind, zoom, reset, get pattern() { return pat; } };
}
