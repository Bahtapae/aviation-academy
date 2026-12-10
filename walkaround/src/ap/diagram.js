// Section 7: the airport diagram, drawn from the same data file as the 3D airport (src/ap/airports.json), so the two
// always agree. North up. It shows runways, taxiways, the ramp and parking spots, buildings, the hot spot, and the
// runway holding positions on each taxiway (this course draws those as bars; FAA diagrams usually don't).
// It can: show where you and the other airplane are, let you trace a route piece by piece, let you pick a stop point.
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, at = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; };
const P = (x, y) => `${x.toFixed(1)},${(-y).toFixed(1)}`;

// the route network: pieces between junctions (ids are what a route is made of)
export function network(ap) {
  const E = [];
  const add = (id, name, pts, twy) => E.push({ id, name, pts, twy });
  const ay = [-14, 8, 330, 380, 520, 640, 962, 1038, 1180, 1516, 1534];
  for (let i = 0; i < ay.length - 1; i++) add(`A:${ay[i]}-${ay[i + 1]}`, ay[i] === 962 ? 'Alpha across runway 9-27' : 'Alpha', [[-120, ay[i]], [-120, ay[i + 1]]], 'A');
  for (const [id, y] of [['A1', 8], ['A2', 330], ['A3', 640], ['A4', 1180], ['A5', 1516]]) add(id, id, [[-120, y], [-38.1, y]], id);
  add('C:A-bend', 'Charlie', [[-120, 640], [-470, 640]], 'C'); add('C:bend-962', 'Charlie', [[-470, 640], [-470, 962]], 'C'); add('C:962-1038', 'Charlie across runway 9-27', [[-470, 962], [-470, 1038]], 'C'); add('C:1038-end', 'Charlie', [[-470, 1038], [-470, 1215]], 'C');
  add('stub380', 'Ramp exit (north of the FBO)', [[-195, 315], [-175, 315], [-175, 380], [-120, 380]], 'ramp'); add('stub520', 'Ramp exit at the fuel island', [[-175, 315], [-175, 520], [-120, 520]], 'ramp');
  // which pieces meet at which point (end points within 2 m)
  const key = (p) => `${Math.round(p[0])},${Math.round(p[1])}`;
  for (const e of E) { e.a = key(e.pts[0]); e.b = key(e.pts[e.pts.length - 1]); }
  return E;
}

export function createDiagram(ap, { onEdge, onHold, onSpot, onPlace } = {}) {
  const box = { x0: -640, x1: 480, y0: -90, y1: 1630 };
  const svg = el('svg', { viewBox: `${box.x0} ${-box.y1} ${box.x1 - box.x0} ${box.y1 - box.y0}`, class: 'dg', role: 'img', 'aria-label': 'Airport diagram of Aviationary Field (fictional)' });
  el('rect', { x: box.x0, y: -box.y1, width: box.x1 - box.x0, height: box.y1 - box.y0, fill: '#fff' }, svg);
  const g = el('g', {}, svg);
  // ramps and buildings
  for (const r of ap.ramps) el('polygon', { points: r.poly.map((p) => P(p[0], p[1])).join(' '), fill: '#d9dde1', stroke: '#8a9299', 'stroke-width': 1.5 }, g);
  for (const b of ap.buildings) el('rect', { x: b.x - b.w / 2, y: -(b.y + b.d / 2), width: b.w, height: b.d, fill: '#fff', stroke: '#222', 'stroke-width': 2 }, g);
  // taxiways (drawn wider than life so they read at this size)
  for (const t of ap.taxiways) el('polyline', { points: t.pts.map((p) => P(p[0], p[1])).join(' '), fill: 'none', stroke: '#9aa2a9', 'stroke-width': 16, 'stroke-linejoin': 'round', 'stroke-linecap': 'square' }, g);
  for (const l of ap.taxilanes) el('polyline', { points: l.pts.map((p) => P(p[0], p[1])).join(' '), fill: 'none', stroke: '#b9c0c6', 'stroke-width': 10, 'stroke-linejoin': 'round' }, g);
  // runways
  for (const r of ap.runways) {
    const [a, b] = r.ends, dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux, w = r.width * 1.3;
    const pts = [[a.x + nx * w / 2, a.y + ny * w / 2], [b.x + nx * w / 2, b.y + ny * w / 2], [b.x - nx * w / 2, b.y - ny * w / 2], [a.x - nx * w / 2, a.y - ny * w / 2]];
    el('polygon', { points: pts.map((p) => P(p[0], p[1])).join(' '), fill: '#2d3236' }, g);
    for (const [e, s] of [[a, 1], [b, -1]]) {
      const tx = e.x + ux * s * 42, ty = e.y + uy * s * 42, ang = Math.atan2(ux * s, uy * s) * 180 / Math.PI;
      // designation outside the runway end, readable from the south
      const ox = e.x - ux * s * 34, oy = e.y - uy * s * 34; const t = el('text', { x: ox, y: -oy, class: 'rwyno', 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g); t.textContent = e.des;
      if (e.displaced) { const d = e.displaced, cx = e.x + ux * s * d, cy = e.y + uy * s * d; el('line', { x1: cx + nx * w / 2, y1: -(cy + ny * w / 2), x2: cx - nx * w / 2, y2: -(cy - ny * w / 2), stroke: '#fff', 'stroke-width': 3 }, g); const tt = el('text', { x: cx + 40, y: -cy, class: 'small' }, g); tt.textContent = 'Displaced threshold RWY 18 (600 ft)'; }
      void tx; void ty; void ang;
    }
    const lab = el('text', { x: (a.x + b.x) / 2 + (Math.abs(ux) > 0.5 ? 140 : 26), y: -((a.y + b.y) / 2) + (Math.abs(ux) > 0.5 ? -22 : 0), class: 'small' }, g);
    lab.textContent = r.id === '18/36' ? '5,000 × 100' : '3,150 × 75';
  }
  // taxiway names
  const tl = [['A', -120, 200], ['A', -120, 800], ['A', -120, 1300], ['A1', -75, 8], ['A2', -75, 330], ['A3', -75, 640], ['A4', -75, 1180], ['A5', -75, 1516], ['C', -300, 640], ['C', -470, 820], ['C', -470, 1110]];
  for (const [n, x, y] of tl) { const t = el('g', { class: 'twl' }, g); el('rect', { x: x - 17, y: -y - 15, width: 34, height: 30, rx: 3 }, t); const s = el('text', { x, y: -y + 1, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, t); s.textContent = n; }
  const lbl = (x, y, s, c = 'small', anchor = 'start') => { const t = el('text', { x, y: -y, class: c, 'text-anchor': anchor }, g); t.textContent = s; return t; };
  lbl(-325, 520, 'MAIN RAMP'); lbl(-352, 445, 'TWR', 'small', 'middle'); lbl(-355, 290, 'FBO', 'small', 'middle'); lbl(-470, 1345, 'T-HANGARS', 'small', 'middle'); lbl(-190, 548, 'FUEL', 'small', 'middle');
  // hot spot
  for (const h of ap.hotspots) { el('circle', { cx: h.x, cy: -h.y, r: h.r, fill: 'none', stroke: '#A8236E', 'stroke-width': 4, 'stroke-dasharray': '12 8' }, g); const t = lbl(h.x - h.r - 8, h.y + 30, h.id, 'hs', 'end'); void t; }
  // parking spots
  const spotsG = el('g', { class: 'spots' }, g); const S = ap.spots;
  for (let i = 0; i < S.n; i++) { const y = S.y0 + i * S.dy, s = el('g', { class: 'spot', 'data-spot': i + 1, tabindex: '-1' }, spotsG); el('circle', { cx: S.x, cy: -y, r: 6.5 }, s); const t = el('text', { x: S.x - 13, y: -y + 1, 'text-anchor': 'end', 'dominant-baseline': 'middle' }, s); t.textContent = i + 1; s.addEventListener('click', () => onSpot && onSpot(i + 1)); }
  // route pieces (invisible, fat, clickable) and the traced route
  const E = network(ap); const edgeG = el('g', { class: 'edges' }, svg); const routeG = el('g', { class: 'route' }, svg);
  for (const e of E) { const p = el('polyline', { points: e.pts.map((q) => P(q[0], q[1])).join(' '), class: 'edge', 'data-edge': e.id }, edgeG); const t = el('title', {}, p); t.textContent = e.name; p.addEventListener('click', () => onEdge && onEdge(e.id)); }
  // runway holding positions on the taxiways
  const holdG = el('g', { class: 'holds' }, svg);
  for (const h of ap.holds) {
    const across = h.hold === 'W' ? [0, 1] : [1, 0], x = h.x, y = h.y, hw = 14;
    const id = `hold:${h.twy}:${h.rwy}:${h.hold}`, gg = el('g', { class: 'hold', 'data-hold': id }, holdG);
    el('line', { x1: x - across[0] * hw, y1: -(y - across[1] * hw), x2: x + across[0] * hw, y2: -(y + across[1] * hw), class: 'hbar' }, gg);
    el('circle', { cx: x, cy: -y, r: 18, class: 'hhit' }, gg); const t = el('title', {}, gg); t.textContent = `Holding position on ${h.twy} for runway ${h.rwy.replace('/', '-')}`;
    gg.addEventListener('click', () => onHold && onHold(id));
  }
  // markers: you and the other airplane
  const mk = (cls) => { const m = el('g', { class: 'ac ' + cls }, svg); el('path', { d: 'M0,-16 L9,10 L0,5 L-9,10 Z' }, m); return m; };
  const you = mk('you'), oth = mk('oth'); oth.style.display = 'none';
  const pulse = el('circle', { r: 30, class: 'pulse', cx: 0, cy: 0 }, svg); pulse.style.display = 'none';
  // "where am I" choices: dots the student can press, and an arrow for the position and direction they chose
  const placeG = el('g', { class: 'places' }, svg); const guess = mk('guess'); guess.style.display = 'none';
  function setPlaces(list) {
    placeG.textContent = '';
    for (const pl of list || []) { const d = el('g', { class: 'place', 'data-place': pl.id, tabindex: '0', role: 'button', 'aria-label': pl.name }, placeG); el('circle', { cx: pl.x, cy: -pl.y, r: 30, class: 'phit' }, d); el('circle', { cx: pl.x, cy: -pl.y, r: 13, class: 'pdot' }, d); const t = el('title', {}, d); t.textContent = pl.name;
      const go = () => onPlace && onPlace(pl.id); d.addEventListener('click', go); d.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); go(); } }); }
  }
  function setGuess(p) { if (!p) { guess.style.display = 'none'; return; } guess.style.display = ''; guess.setAttribute('transform', `translate(${p.x},${-p.y}) rotate(${p.hdg}) scale(1.5)`); for (const n of placeG.children) n.classList.toggle('picked', n.dataset.place === p.id); }
  const showYou = (on) => { you.style.display = on ? '' : 'none'; };
  // legend and chart notes
  const lg = el('g', { class: 'legend' }, svg);
  const ln = (x, y, s, c = 'small') => { const t = el('text', { x, y: -y, class: c }, lg); t.textContent = s; };
  ln(-625, 1590, 'AVIATIONARY FIELD (KXYZ)', 'ttl'); ln(-625, 1555, 'FICTIONAL — for this course, not for navigation', 'warn');
  ln(130, 1590, 'ATIS 125.65', 'frq'); ln(130, 1560, 'TOWER 118.3', 'frq'); ln(130, 1530, 'GND CON 121.7', 'frq'); ln(130, 1500, 'ELEV 1450', 'frq');
  ln(130, 40, 'HS 1: Taxiways A and C', 'small'); ln(130, 10, 'cross runway 9-27.', 'small'); ln(130, -20, 'Read back all hold-short', 'small'); ln(130, -50, 'instructions.', 'small');
  { const n = el('g', { transform: `translate(${box.x1 - 60},${-box.y1 + 260})` }, lg); el('path', { d: 'M0,-40 L12,10 L0,2 L-12,10 Z', fill: '#17222B' }, n); const t = el('text', { x: 0, y: 34, 'text-anchor': 'middle', class: 'small' }, n); t.textContent = 'N'; }

  // ---- state
  let route = [], stop = null; const byId = Object.fromEntries(E.map((e) => [e.id, e]));
  // where a route may begin: the piece the airplane is on, and which of its ends the airplane is at ('a' or 'b')
  let starts = { stub380: 'a', stub520: 'a' }, startWhy = 'Start at your airplane: the first piece leaves the ramp.';
  function setStarts(m, why) { starts = m || { stub380: 'a', stub520: 'a' }; startWhy = why || 'Start at your airplane: the first piece leaves the ramp.'; }
  function drawRoute(bad) {
    routeG.textContent = '';
    for (const id of route) { const e = byId[id]; el('polyline', { points: e.pts.map((q) => P(q[0], q[1])).join(' '), class: 'rt' + (bad && bad.includes(id) ? ' bad' : '') }, routeG); }
    for (const n of holdG.children) n.classList.toggle('picked', n.dataset.hold === stop);
  }
  const ends = () => { if (!route.length) return null; const f = byId[route[0]]; let end = starts[f.id] === 'b' ? f.a : f.b; for (let i = 1; i < route.length; i++) { const e = byId[route[i]]; end = e.a === end ? e.b : e.a; } return end; };
  function addEdge(id) {
    const e = byId[id]; if (!e) return { ok: false };
    if (route[route.length - 1] === id) { route.pop(); drawRoute(); return { ok: true, undo: true }; }
    if (!route.length) { if (!starts[e.id]) return { ok: false, why: startWhy }; route.push(id); drawRoute(); return { ok: true }; }
    if (route.includes(id)) return { ok: false, why: 'That piece is already in your route.' };
    const end = ends(); if (e.a !== end && e.b !== end) return { ok: false, why: 'Pick a piece that joins the end of your route.' };
    route.push(id); drawRoute(); return { ok: true };
  }
  function setStop(id) { stop = id; drawRoute(); }
  function clearRoute() { route = []; stop = null; drawRoute(); }
  function showRoute(ids, stopId, bad) { route = ids.slice(); stop = stopId || null; drawRoute(bad); }
  function setYou(p) { you.setAttribute('transform', `translate(${p.x},${-p.y}) rotate(${p.hdg}) scale(${p.s || 1.3})`); }
  function setOther(p) { if (!p) { oth.style.display = 'none'; return; } oth.style.display = ''; oth.setAttribute('transform', `translate(${p.x},${-p.y}) rotate(${p.hdg}) scale(${p.s || 1.3})`); }
  function highlight(x, y) { if (x == null) { pulse.style.display = 'none'; return; } pulse.style.display = ''; pulse.setAttribute('cx', x); pulse.setAttribute('cy', -y); }
  function zoom(c, k = 1) { if (!c) { svg.setAttribute('viewBox', `${box.x0} ${-box.y1} ${box.x1 - box.x0} ${box.y1 - box.y0}`); return; } const w = 560 * k, h = 860 * k; svg.setAttribute('viewBox', `${c.x - w / 2} ${-c.y - h / 2} ${w} ${h}`); }
  function mode(m) { svg.dataset.mode = m || ''; }
  return { svg, addEdge, setStop, clearRoute, showRoute, route: () => route.slice(), stop: () => stop, setYou, setOther, highlight, zoom, mode, E, byId, setPlaces, setGuess, showYou, setStarts };
}
