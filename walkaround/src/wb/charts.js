// Section 5's figures, drawn as SVG (or HTML tables) from data.js, so the worksheet, the envelope, the handbook tables,
// the runway and the climb picture always show the same numbers. Each function returns markup; ui.js wires the clicks.
// Every figure takes `hide` options for Test: computed points, traces and readouts can be left out.
import { AC, ENVELOPE, fwdLimit, where, fmt, STATIONS, TABLES, CLIMB, TFD, CRUISE, daExact, isaTemp } from './data.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const n1 = (x) => Math.round(x * 10) / 10;

// ---------------------------------------------------------------- the CG envelope (CG inches across, weight up)
// mode 'cg' (Center of Gravity Limits) or 'moment' (Moment Envelope: moment/1000 across). points: [{ id, cg, w, kind,
// label, active }]; kind 'takeoff' | 'landing' | 'prev' | 'guess' | 'answer' | 'given'. cursor: { cg, w } (plotting).
export const ENV_BOX = { x0: 50, x1: 404, y0: 16, y1: 288, W: 420, H: 330 };
export function envAxes(mode = 'cg') {
  return mode === 'moment' ? { a: 50, b: 130, w0: 1500, w1: 2600, step: 10, lab: 'Loaded airplane moment ÷ 1,000 (lb-in)' } : { a: 34, b: 50, w0: 1500, w1: 2600, step: 1, lab: 'CG, inches aft of datum (station 0)' };
}
export function envXY(mode, cg, w) {
  const A = envAxes(mode), B = ENV_BOX, xv = mode === 'moment' ? (cg * w) / 1000 : cg;
  return [B.x0 + ((xv - A.a) / (A.b - A.a)) * (B.x1 - B.x0), B.y1 - ((w - A.w0) / (A.w1 - A.w0)) * (B.y1 - B.y0)];
}
// the inverse, for a click on the graph: returns { cg, w }
export function envFromXY(mode, x, y) {
  const A = envAxes(mode), B = ENV_BOX; const xv = A.a + ((x - B.x0) / (B.x1 - B.x0)) * (A.b - A.a), w = A.w0 + ((B.y1 - y) / (B.y1 - B.y0)) * (A.w1 - A.w0);
  return { cg: mode === 'moment' ? (xv * 1000) / w : xv, w };
}
export function envelopeSVG({ mode = 'cg', points = [], cursor = null, path = null, showLimits = true, emph = null, compact = false, title = '', arrows = null, move = null } = {}) {
  const A = envAxes(mode), B = ENV_BOX, XY = (cg, w) => envXY(mode, cg, w);
  let g = '';
  // grid
  for (let v = A.a; v <= A.b + 1e-9; v += A.step) { const [x] = XY(mode === 'moment' ? (v * 1000) / 2000 : v, 2000); const xx = mode === 'moment' ? B.x0 + ((v - A.a) / (A.b - A.a)) * (B.x1 - B.x0) : x; const major = mode === 'moment' ? v % 20 === 0 : v % 2 === 0;
    g += `<line x1="${xx}" y1="${B.y0}" x2="${xx}" y2="${B.y1}" class="grid${major ? ' maj' : ''}"/>`; if (major) g += `<text x="${xx}" y="${B.y1 + 15}" class="tick" text-anchor="middle">${v}</text>`; }
  for (let w = A.w0; w <= A.w1; w += 50) { const y = B.y1 - ((w - A.w0) / (A.w1 - A.w0)) * (B.y1 - B.y0), major = w % 100 === 0; if (!major) continue; g += `<line x1="${B.x0}" y1="${y}" x2="${B.x1}" y2="${y}" class="grid${w % 200 === 0 ? ' maj' : ''}"/>`; if (w % 200 === 0) g += `<text x="${B.x0 - 5}" y="${y + 4}" class="tick" text-anchor="end">${fmt(w)}</text>`; }
  // the envelope (normal category), from the TCDS limits
  const poly = mode === 'moment' ? envMomentPoly() : ENVELOPE;
  const pts = poly.map(([cg, w]) => XY(cg, w).map(n1).join(',')).join(' ');
  g += `<polygon points="${pts}" class="env${emph === 'env' ? ' emph' : ''}"/>`;
  if (showLimits) {
    const [fx1, fy1] = XY(AC.fwdLow, AC.fwdLowW), [fx2, fy2] = XY(AC.fwdHigh, AC.maxTakeoff), [ax, ay] = XY(AC.aft, AC.maxTakeoff), [, ay0] = XY(AC.aft, A.w0), [fx0, fy0] = XY(AC.fwdLow, A.w0);
    g += `<polyline points="${fx0},${fy0} ${fx1},${fy1} ${fx2},${fy2}" class="lim fwd${emph === 'fwd' ? ' emph' : ''}" data-ev="lim:fwd"/>`;
    g += `<line x1="${ax}" y1="${ay}" x2="${ax}" y2="${ay0}" class="lim aft${emph === 'aft' ? ' emph' : ''}" data-ev="lim:aft"/>`;
    g += `<line x1="${fx2}" y1="${fy2}" x2="${ax}" y2="${ay}" class="lim top${emph === 'top' ? ' emph' : ''}" data-ev="lim:top"/>`;
    if (!compact) {
      g += `<text x="${ax - 4}" y="${ay0 - 8}" class="limlab" text-anchor="end">Aft limit ${AC.aft}</text>`;
      g += `<text x="${fx2 + 4}" y="${fy2 - 6}" class="limlab" text-anchor="start">Max ${fmt(AC.maxTakeoff)} lb</text>`;
      const [mx, my] = XY(38, 2250); g += `<text x="${mx - 8}" y="${my - 4}" class="limlab" text-anchor="end" transform="rotate(${mode === 'moment' ? -62 : -50} ${mx - 8} ${my - 4})">Forward limit</text>`;
    }
  }
  // a path (fuel burn from takeoff to landing)
  if (path) { const [x1, y1] = XY(path[0].cg, path[0].w), [x2, y2] = XY(path[1].cg, path[1].w); g += `<line x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}" class="burn" marker-end="url(#arr)"/>`; }
  // a load moved at the same weight: an arrow from the old point to the new one and, when the move is small on this
  // scale, a close-up in the empty corner (CG mode only)
  let inset = '';
  if (move && mode === 'cg') {
    const [ax1, ay1] = XY(move.from.cg, move.from.w), [ax2, ay2] = XY(move.to.cg, move.to.w);
    if (Math.hypot(ax2 - ax1, ay2 - ay1) > 6) g += `<line x1="${n1(ax1)}" y1="${n1(ay1)}" x2="${n1(ax2)}" y2="${n1(ay2)}" class="movearrow" marker-end="url(#arr2)"/>`;
    const d = Math.abs(move.to.cg - move.from.cg);
    if (d < 2.5 && Math.abs(move.to.w - move.from.w) < 60 && !compact) {
      const bx = B.x0 + 4, by = B.y0 + 4, bw = 104, bh = 58, half = Math.max(0.4, d * 0.8), mid = (move.to.cg + move.from.cg) / 2, wm = (move.to.w + move.from.w) / 2;
      const ix = (cg) => bx + 6 + ((cg - (mid - half)) / (2 * half)) * (bw - 12), iy = (w) => by + bh / 2 + 4 - ((w - wm) / 120) * (bh - 20);
      let q = `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="4" class="inset"/><text x="${bx + 5}" y="${by + 11}" class="tick">Close-up</text>`;
      const lims = [[AC.aft, 'aft'], [fwdLimit(Math.min(wm, AC.maxTakeoff)), 'fwd']].filter(([v]) => v > mid - half && v < mid + half);
      for (const [v, k] of lims) { const x = n1(ix(v)); q += `<line x1="${x}" y1="${by + 15}" x2="${x}" y2="${by + bh - 4}" class="lim ${k}"/><text x="${n1(+x + (k === 'aft' ? -3 : 3))}" y="${by + 22}" class="limlab" text-anchor="${k === 'aft' ? 'end' : 'start'}">${k === 'aft' ? 'aft' : 'fwd'} ${fmt(v, 1)}</text>`; }
      const [fx, fy] = [ix(move.from.cg), iy(move.from.w)], [tx, ty] = [ix(move.to.cg), iy(move.to.w)], zin = where(move.to.cg, move.to.w).inside;
      q += `<line x1="${n1(fx)}" y1="${n1(fy)}" x2="${n1(tx + (fx > tx ? 7 : -7))}" y2="${n1(ty)}" class="movearrow" marker-end="url(#arr2)"/><circle cx="${n1(fx)}" cy="${n1(fy)}" r="4.5" class="iprev"/>`;
      q += zin ? `<circle cx="${n1(tx)}" cy="${n1(ty)}" r="5" class="iin"/>` : `<path d="M${n1(tx)} ${n1(ty - 6)} l6 6 l-6 6 l-6 -6 z" class="iout"/>`;
      q += `<text x="${n1((fx + tx) / 2)}" y="${n1(Math.max(fy, ty) + 17)}" class="tick" text-anchor="middle">${fmt(d, 2)} in, same weight</text>`;
      inset = `<g class="closeup" aria-label="Close-up of the move: ${fmt(move.from.cg, 2)} to ${fmt(move.to.cg, 2)} in">${q}</g>`;
    }
  }
  // points: inside and outside look different (shape, fill and a mark), and an outside point shows how far out it is
  let pl = '';
  const labels = [];
  for (const p of points) {
    if (p.cg == null || p.w == null || !isFinite(p.cg)) continue;
    const [x, y] = XY(p.cg, p.w).map(n1), z = where(p.cg, p.w), cls = `pt ${p.kind || ''}${p.active ? ' active' : ''}`;
    if (p.kind === 'prev') { pl += `<g class="${cls}" data-ev="point:${p.id || 'prev'}"><circle cx="${x}" cy="${y}" r="5.5"/></g>`; labels.push({ x, y, t: p.label || 'Before', cls: 'prev' }); continue; }
    if (p.kind === 'guess') { pl += `<g class="${cls}"><circle cx="${x}" cy="${y}" r="7"/><line x1="${x - 10}" y1="${y}" x2="${x + 10}" y2="${y}"/><line x1="${x}" y1="${y - 10}" x2="${x}" y2="${y + 10}"/></g>`; labels.push({ x, y, t: p.label || 'Your point', cls: 'guess' }); continue; }
    if (z.inside) {
      pl += `<g class="${cls} in${z.near ? ' near' : ''}" data-ev="point:${p.id || 'pt'}"><circle cx="${x}" cy="${y}" r="7"/>${z.near ? `<circle cx="${x}" cy="${y}" r="11" class="ring"/>` : ''}<path d="M${x - 3.2} ${y + 0.2} l2.3 2.4 l4.3 -4.8" class="mark"/></g>`;
      labels.push({ x, y, t: p.label, sub: p.sub || (z.near ? `inside, ${fmt(z.margin, 2)} in from a limit` : 'inside'), cls: 'in' });
    } else {
      const o = z.out.find((q) => q.k !== 'weight') || z.out[0];
      if (o.k !== 'weight') { const [bx] = XY(o.limit, p.w); pl += `<line x1="${x}" y1="${y}" x2="${n1(bx)}" y2="${y}" class="gap"/>`; }
      else { const [, by] = XY(p.cg, AC.maxTakeoff); pl += `<line x1="${x}" y1="${y}" x2="${x}" y2="${n1(by)}" class="gap"/>`; }
      pl += `<g class="${cls} out" data-ev="point:${p.id || 'pt'}"><path d="M${x} ${y - 9} L${x + 9} ${y} L${x} ${y + 9} L${x - 9} ${y} Z"/><path d="M${x - 3.5} ${y - 3.5} l7 7 M${x + 3.5} ${y - 3.5} l-7 7" class="mark"/></g>`;
      labels.push({ x, y, t: p.label, sub: p.sub || (o.k === 'weight' ? `${fmt(o.by, 0)} lb over` : `outside: ${fmt(o.by, 2)} in ${o.k === 'aft' ? 'aft' : 'forward'}`), cls: 'out' });
    }
  }
  // four candidate moves from a point, lettered (a Test question asks which one a weight shift makes)
  const placed = []; // label space already taken (arrows, printed labels, the close-up)
  if (arrows) {
    const [x, y] = XY(arrows.cg, arrows.w).map(n1), L = 40, d = L * 0.72;
    for (const [dx, dy] of [[-L, 0], [L, 0], [0, L], [-d, d]]) { const ex = x + dx * 1.32, ey = y + dy * 1.32 + 4; placed.push({ x: Math.min(x, ex) - 10, y: Math.min(y, ey) - 10, w: Math.abs(ex - x) + 20, h: Math.abs(ey - y) + 20 }); }
    const A4 = [['left', 'A', -L, 0], ['right', 'B', L, 0], ['down', 'C', 0, L], ['downleft', 'D', -d, d]];
    for (const [id, t, dx, dy] of A4) {
      const ex = n1(x + dx), ey = n1(y + dy), lx = n1(x + dx * 1.32), ly = n1(y + dy * 1.32 + 4);
      pl += `<g class="arw${arrows.right === id ? ' right' : ''}${arrows.wrong === id ? ' wrong' : ''}${arrows.sel === id ? ' sel' : ''}" data-ev="arrow:${id}" aria-label="Arrow ${t}"><line x1="${x}" y1="${y}" x2="${ex}" y2="${ey}" marker-end="url(#arr2)"/><circle cx="${lx}" cy="${n1(ly - 4)}" r="9"/><text x="${lx}" y="${ly}" text-anchor="middle">${t}</text></g>`;
    }
  }
  if (cursor) { const [x, y] = XY(cursor.cg, cursor.w).map(n1); pl += `<g class="cursor"><line x1="${B.x0}" y1="${y}" x2="${B.x1}" y2="${y}"/><line x1="${x}" y1="${B.y0}" x2="${x}" y2="${B.y1}"/><circle cx="${x}" cy="${y}" r="6"/></g>`;
    labels.push({ x, y, t: `${fmt(cursor.cg, 1)} in, ${fmt(cursor.w, 0)} lb`, cls: 'cur' }); }
  // labels: placed beside their points, nudged apart so two never overlap
  let lab = '';
  // the printed limit labels count as taken space
  if (showLimits && !compact) { const [fx2, fy2] = XY(AC.fwdHigh, AC.maxTakeoff); placed.push({ x: fx2 + 2, y: fy2 - 17, w: 78, h: 14 }); }
  if (inset) placed.push({ x: B.x0 + 4, y: B.y0 + 4, w: 104, h: 58 });
  const hits = (lx, ly, w, h) => placed.some((q) => lx < q.x + q.w && lx + w > q.x && ly < q.y + q.h && ly + h > q.y);
  const dRect = (px, py, x, y, w, h) => Math.hypot(Math.max(x - px, 0, px - x - w), Math.max(y - py, 0, py - y - h));
  const confusing = (L, x, y, w, h) => { const own = dRect(L.x, L.y, x, y, w, h); return labels.some((o) => o !== L && Math.hypot(o.x - L.x, o.y - L.y) > 1 && dRect(o.x, o.y, x, y, w, h) < own + 6); };
  for (const L of labels) {
    if (!L.t) continue;
    // a "before" point right beside another labelled point keeps no label of its own (the caption and the close-up
    // explain it): two labels for points a few pixels apart cannot both sit clearly by their own point
    if (L.cls === 'prev' && labels.some((o) => o !== L && o.t && Math.hypot(o.x - L.x, o.y - L.y) < 30)) continue; const w = Math.max(L.t.length, (L.sub || '').length) * 5.6 + 12, h = L.sub ? 28 : 17;
    // above right, above left, below right, below left: the first that fits inside the plot and covers no other label
    const cands = [[L.x + 12, L.y - h - 6], [L.x - 12 - w, L.y - h - 6], [L.x + 12, L.y + 10], [L.x - 12 - w, L.y + 10]];
    // prefer a spot that is clearly nearer its own point than any other point (two close points must not swap labels)
    const fits = ([x, y]) => x >= B.x0 && x + w <= B.x1 && y >= B.y0 && y + h <= B.y1 && !hits(x, y, w, h);
    let [lx, ly] = cands.find((c) => fits(c) && !confusing(L, c[0], c[1], w, h)) || cands.find(fits) || cands[0];
    if (lx + w > B.x1) lx = L.x - 12 - w; if (ly < B.y0) ly = L.y + 10;
    for (let k = 0; k < 6 && hits(lx, ly, w, h); k++) ly += h + 3;
    placed.push({ x: lx, y: ly, w, h });
    // a label pushed away from its point keeps a thin leader line to it
    const nx = Math.max(lx, Math.min(L.x, lx + w)), ny = Math.max(ly, Math.min(L.y, ly + h));
    if (!arrows && Math.hypot(nx - L.x, ny - L.y) > 24) lab += `<line x1="${n1(L.x)}" y1="${n1(L.y)}" x2="${n1(nx)}" y2="${n1(ny)}" class="leader"/>`;
    lab += `<g class="plab ${L.cls}"><rect x="${n1(lx)}" y="${n1(ly)}" width="${n1(w)}" height="${h}" rx="4"/><text x="${n1(lx + 6)}" y="${n1(ly + 12)}">${esc(L.t)}</text>${L.sub ? `<text x="${n1(lx + 6)}" y="${n1(ly + 24)}" class="sub">${esc(L.sub)}</text>` : ''}</g>`;
  }
  return `<svg class="fig envsvg" viewBox="0 0 ${B.W} ${B.H}" role="img" aria-label="${esc(title || (mode === 'moment' ? 'Center of gravity moment envelope' : 'Center of gravity limits'))}">
    <defs><marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#46525B"/></marker><marker id="arr2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#1D5FA8"/></marker></defs>
    <rect x="${B.x0}" y="${B.y0}" width="${B.x1 - B.x0}" height="${B.y1 - B.y0}" class="plot" data-plot="1"/>${g}${pl}${inset}${lab}
    <text x="${(B.x0 + B.x1) / 2}" y="${B.H - 8}" class="axl" text-anchor="middle">${A.lab}</text>
    <text x="13" y="${(B.y0 + B.y1) / 2}" class="axl" text-anchor="middle" transform="rotate(-90 13 ${(B.y0 + B.y1) / 2})">Loaded airplane weight (lb)</text></svg>`;
}
function envMomentPoly() {
  // the same limits drawn as moments: along each edge, moment = weight × CG limit (the forward edge bends, so sample it)
  const out = []; for (let w = AC.chartMinW; w <= AC.maxTakeoff; w += 25) out.push([fwdLimit(w), w]);
  out.push([AC.aft, AC.maxTakeoff], [AC.aft, AC.chartMinW]); return out;
}

// ---------------------------------------------------------------- the loading graph (load moment across, load weight up)
// Lines from each station's arm (moment = weight × arm). trace: { st, w } draws the reading.
export function loadingGraphSVG({ trace = null, hideRead = false, emph = null } = {}) {
  const W = 420, H = 320, x0 = 50, x1 = 404, y0 = 16, y1 = 278, M = 32, Wt = 400;
  const X = (m) => x0 + (m / M) * (x1 - x0), Y = (w) => y1 - (w / Wt) * (y1 - y0);
  let g = '';
  for (let m = 0; m <= M; m += 2) g += `<line x1="${X(m)}" y1="${y0}" x2="${X(m)}" y2="${y1}" class="grid${m % 4 === 0 ? ' maj' : ''}"/>${m % 4 === 0 ? `<text x="${X(m)}" y="${y1 + 15}" class="tick" text-anchor="middle">${m}</text>` : ''}`;
  for (let w = 0; w <= Wt; w += 25) g += `<line x1="${x0}" y1="${Y(w)}" x2="${x1}" y2="${Y(w)}" class="grid${w % 50 === 0 ? ' maj' : ''}"/>${w % 50 === 0 ? `<text x="${x0 - 5}" y="${Y(w) + 4}" class="tick" text-anchor="end">${w}</text>` : ''}`;
  const lines = [['front', 'Pilot and front passenger', 400], ['rear', 'Rear passengers', 400], ['fuel', 'Fuel', 318], ['b1', 'Baggage Area 1', 120], ['b2', 'Baggage Area 2', 50]];
  for (const [id, name, maxW] of lines) {
    const st = STATIONS.find((s) => s.id === id), wEnd = Math.min(maxW, (M * 1000) / st.arm), xe = X((wEnd * st.arm) / 1000), ye = Y(wEnd);
    g += `<line x1="${X(0)}" y1="${Y(0)}" x2="${n1(xe)}" y2="${n1(ye)}" class="sline s-${id}${emph === id ? ' emph' : ''}"/>`;
    // the two seat lines both end at the top edge: the front seats' long name is set to the left, clear of "Rear passengers"
    const anchor = id === 'front' || xe + 4 > x1 - 60 ? 'end' : 'start', lx = id === 'front' ? xe + 30 : anchor === 'end' ? xe - 4 : Math.min(xe + 4, x1 - 4);
    g += `<text x="${n1(lx)}" y="${n1(ye + (id === 'b2' ? 5 : -5))}" class="slab s-${id}" text-anchor="${anchor}">${esc(name)}</text>`;
  }
  if (trace) {
    const st = STATIONS.find((s) => s.id === trace.st), m = (trace.w * st.arm) / 1000, x = X(m), y = Y(trace.w);
    g += `<line x1="${x0}" y1="${y}" x2="${x}" y2="${y}" class="trace"/><circle cx="${x}" cy="${y}" r="4.5" class="tdot"/>`;
    if (!hideRead) g += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y1}" class="trace"/><text x="${x + 4}" y="${y1 - 6}" class="tread">${fmt(m, 2)}</text>`;
  }
  return `<svg class="fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="Loading graph"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" class="plot"/>${g}
    <text x="${(x0 + x1) / 2}" y="${H - 6}" class="axl" text-anchor="middle">Load moment ÷ 1,000 (lb-in)</text>
    <text x="13" y="${(y0 + y1) / 2}" class="axl" text-anchor="middle" transform="rotate(-90 13 ${(y0 + y1) / 2})">Load weight (lb)</text></svg>`;
}

// ---------------------------------------------------------------- a takeoff or landing table (HTML)
// mark: { look (from data.lookup), col } highlights the rows and columns used and the four cells; wrong: [i, j, col]
// marks the student's entry; pick: cells are buttons (a Test question that answers by choosing a cell).
export function tableHTML(tab, { look = null, col = null, wrong = null, right = null, pick = false, compact = false, rowEm = null, colEm = null, cells = null, wrongs = null, capEm = false, sel = null } = {}) {
  const used = look && look.ok ? look : null;
  const rowUsed = (i) => (used && (i === used.i0 || i === used.i1)) || i === rowEm, colUsed = (j) => (used && (j === used.j0 || j === used.j1)) || j === colEm;
  const inList = (L, i, j, c) => L && L.some((x) => x[0] === i && x[1] === j && x[2] === c);
  const cellUsed = (i, j) => used && rowUsed(i) && colUsed(j);
  let h = `<div class="tabwrap"><table class="ptab${compact ? ' compact' : ''}"><caption class="${capEm ? 'em' : ''}">${esc(tab.name)}</caption><thead><tr><th rowspan="2" scope="col">Press. alt. (ft)</th>${tab.t.map((t, j) => `<th colspan="2" scope="colgroup" class="${colUsed(j) ? 'used' : ''}">${t} °C</th>`).join('')}</tr>
    <tr>${tab.t.map((t, j) => `<th scope="col" class="sub${colUsed(j) && col === 0 ? ' used' : ''}">Grnd roll</th><th scope="col" class="sub${colUsed(j) && col === 1 ? ' used' : ''}">50 ft</th>`).join('')}</tr></thead><tbody>`;
  tab.rows.forEach((r, i) => {
    h += `<tr class="${rowUsed(i) ? 'used' : ''}"><th scope="row">${tab.pa[i] === 0 ? 'S.L.' : fmt(tab.pa[i])}</th>`;
    r.forEach(([g, t], j) => {
      for (const [c, v] of [[0, g], [1, t]]) {
        const cls = [cellUsed(i, j) && c === col && used ? 'hit' : '', inList(cells, i, j, c) ? 'right' : '', inList(wrongs, i, j, c) ? 'wrong' : '', wrong && wrong[0] === i && wrong[1] === j && wrong[2] === c ? 'wrong' : '', right && right[0] === i && right[1] === j && right[2] === c ? 'right' : '', c === 1 ? 'tot' : ''].filter(Boolean).join(' ');
        h += pick ? `<td class="${cls}"><button type="button" data-cell="${i},${j},${c}" aria-pressed="${sel && sel[0] === i && sel[1] === j && sel[2] === c}" aria-label="${tab.pa[i]} feet, ${tab.t[j]} degrees, ${c ? 'total to clear 50 feet' : 'ground roll'}: ${v}">${fmt(v)}</button></td>` : `<td class="${cls}">${fmt(v)}</td>`;
      }
    });
    h += '</tr>';
  });
  return h + `</tbody></table></div><p class="cond"><b>Conditions:</b> ${esc(tab.cond)}</p>`;
}
// the steps of a lookup, in words (Study's trace and Test's feedback)
export function lookupSteps(tab, look, paFt, oat, col) {
  if (!look.ok) return [look.msg];
  const v = (i, j) => tab.rows[i][j][col], name = col ? 'total to clear 50 ft' : 'ground roll', P = tab.pa, T = tab.t, s = [];
  if (look.exact) { const i = look.exactP && Math.abs(look.fp) < 1e-9 ? look.i0 : look.i1, j = Math.abs(look.ft) < 1e-9 ? look.j0 : look.j1; s.push(`Row ${P[i] === 0 ? 'sea level' : fmt(P[i]) + ' ft'}, column ${T[j]} °C, ${name}: ${fmt(v(i, j))} ft.`); return s; }
  if (look.exactT) { const j = Math.abs(look.ft) < 1e-9 ? look.j0 : look.j1; s.push(`Column ${T[j]} °C, ${name}: ${fmt(v(look.i0, j))} ft at ${fmt(P[look.i0])} ft and ${fmt(v(look.i1, j))} ft at ${fmt(P[look.i1])} ft.`); s.push(`${fmt(paFt)} ft is ${fmt(look.fp * 100)}% of the way up: ${fmt(v(look.i0, j))} + ${fmt(look.fp, 2)} × (${fmt(v(look.i1, j))} − ${fmt(v(look.i0, j))}) = ${fmt(look.value, 1)} ft.`); return s; }
  const ft = look.ft, fp = look.fp;
  s.push(`${oat} °C lies between the ${T[look.j0]} and ${T[look.j1]} °C columns (${fmt(ft * 100)}% of the way).`);
  s.push(`At ${P[look.i0] === 0 ? 'sea level' : fmt(P[look.i0]) + ' ft'}: ${fmt(v(look.i0, look.j0))} + ${fmt(ft, 2)} × (${fmt(v(look.i0, look.j1))} − ${fmt(v(look.i0, look.j0))}) = ${fmt(look.lo, 1)} ft.`);
  if (look.exactP) return s;
  s.push(`At ${fmt(P[look.i1])} ft: ${fmt(v(look.i1, look.j0))} + ${fmt(ft, 2)} × (${fmt(v(look.i1, look.j1))} − ${fmt(v(look.i1, look.j0))}) = ${fmt(look.hi, 1)} ft.`);
  s.push(`${fmt(paFt)} ft is ${fmt(fp * 100)}% of the way between the rows: ${fmt(look.lo, 1)} + ${fmt(fp, 2)} × (${fmt(look.hi, 1)} − ${fmt(look.lo, 1)}) = ${fmt(look.value, 1)} ft.`);
  return s;
}

// ---------------------------------------------------------------- the runway, to scale
// r = data.perf() result; o: { hide (Test: no markers), showMargin, kind, emph, compare (a second result, drawn faint) }
export function runwaySVG(r, { hide = false, compare = null, emph = null, marks = null } = {}) {
  const P = r.P, W = 420, H = 200, x0 = 16, x1 = 404, kind = P.kind;
  const span = Math.max(P.rwy * 1.12, r.ok ? r.withMargin * 1.05 : 0, compare && compare.ok ? compare.withMargin * 1.05 : 0, 1000);
  const X = (ft) => x0 + (ft / span) * (x1 - x0), ry = 46, rh = 26;
  let g = `<rect x="${X(0)}" y="${ry}" width="${n1(X(P.rwy) - X(0))}" height="${rh}" class="rwy"/>`;
  for (let f = 0; f < P.rwy - 120; f += 200) g += `<line x1="${n1(X(f + 60))}" y1="${ry + rh / 2}" x2="${n1(X(f + 160))}" y2="${ry + rh / 2}" class="cl"/>`;
  g += `<rect x="${X(0)}" y="${ry - 8}" width="${n1(X(P.rwy) - X(0))}" height="8" class="${P.grass ? 'grassedge' : 'edge'}"/>`;
  // scale bar: 500 ft
  g += `<line x1="${X(0)}" y1="${H - 14}" x2="${X(500)}" y2="${H - 14}" class="scale"/><text x="${X(500) + 4}" y="${H - 10}" class="tick">500 ft</text>`;
  g += `<text x="${X(0)}" y="${ry - 14}" class="tick">${kind === 'landing' ? 'Threshold' : 'Start of takeoff'}</text><text x="${X(P.rwy) - 2}" y="${ry + rh + 12}" class="tick" text-anchor="end">Runway end: ${fmt(P.rwy)} ft available</text>`;
  if (P.obstacle) g += `<g class="obst"><path d="M${X(P.rwy) + 8} ${ry + rh} l6 -18 l6 18 z M${X(P.rwy) + 16} ${ry + rh} l6 -22 l6 22 z"/><text x="${X(P.rwy) + 4}" y="${ry + rh + 24}" class="tick">50-ft trees</text></g>`;
  // side view under it: height exaggerated, labelled
  const gy = 150, hs = 1.2; // pixels per foot of height
  g += `<line x1="${x0}" y1="${gy}" x2="${x1}" y2="${gy}" class="ground"/><text x="${x0}" y="${gy + 13}" class="tick">Side view (height ×${fmt(((x1 - x0) / span) ? (hs / ((x1 - x0) / span)) : 1, 0)})</text>`;
  if (P.obstacle) g += `<line x1="${X(P.rwy)}" y1="${gy}" x2="${X(P.rwy)}" y2="${gy - 50 * hs}" class="pole"/><text x="${X(P.rwy) + 4}" y="${gy - 4}" class="tick">50 ft</text>`;
  const draw = (rr, faint) => {
    if (!rr || !rr.ok) return '';
    const c = rr.cor, k = faint ? ' faint' : '', gr = X(c.gr), tot = X(c.total), mg = X(rr.withMargin);
    let s = '';
    if (kind === 'landing') {
      // over the threshold at 50 ft, touch down, then the ground roll to a stop: the total ends where the airplane stops
      const air = c.total - c.gr; s += `<path d="M${X(0)} ${gy - 50 * hs} L${X(air)} ${gy}" class="climb${k}"/><rect x="${X(air)}" y="${ry + 6}" width="${n1(X(c.total) - X(air))}" height="${rh - 12}" class="roll${k}"/>`;
      if (!hide) s += mark(tot, ry, 'Stops', `${fmt(c.total, 0)} ft total`, 'tot' + k, emph === 'total') + mark(X(air), ry + rh + 26, 'Touchdown', `${fmt(c.gr, 0)} ft roll`, 'gr' + k, emph === 'gr', true);
    } else {
      s += `<rect x="${X(0)}" y="${ry + 6}" width="${n1(gr - X(0))}" height="${rh - 12}" class="roll${k}"/><path d="M${gr} ${gy} Q${n1((gr + tot) / 2)} ${gy - 8} ${tot} ${gy - 50 * hs}" class="climb${k}"/>`;
      if (!hide) s += mark(gr, ry + rh + 26, 'Lift-off', `${fmt(c.gr, 0)} ft`, 'gr' + k, emph === 'gr', true) + mark(tot, ry, '50 ft high', `${fmt(c.total, 0)} ft`, 'tot' + k, emph === 'total');
    }
    if (!hide && !faint) s += `<line x1="${n1(mg)}" y1="${ry - 4}" x2="${n1(mg)}" y2="${ry + rh + 4}" class="margin${emph === 'margin' ? ' emph' : ''}"/><text x="${n1(mg)}" y="${ry + rh + 50}" class="mlab${rr.fits ? '' : ' bad'}" text-anchor="${mg > x1 - 80 ? 'end' : 'middle'}">With ${fmt(P.margin * 100)}% margin: ${fmt(rr.withMargin, 0)} ft</text>`;
    return s;
  };
  g += draw(compare, true) + draw(r, false);
  if (marks && r.ok) {
    const at = { A: r.cor.gr, B: r.cor.total, C: r.withMargin, D: P.rwy }, used = [];
    // marks closer than a circle's width drop a row, so each letter stays clear to click
    for (const [t, ft] of Object.entries(at).sort((a, b) => a[1] - b[1])) { const x = n1(X(ft)), row = used.some((u) => Math.abs(u.x - x) < 23 && u.row === 0) ? 1 : 0; used.push({ x, row }); const cy = gy + 19 + row * 23;
      g += `<g class="rmark${marks.right === t ? ' right' : ''}${marks.wrong === t ? ' wrong' : ''}${marks.sel === t ? ' sel' : ''}" data-ev="mark:${t}" aria-label="Mark ${t}"><line x1="${x}" y1="${ry - 4}" x2="${x}" y2="${cy - 11}"/><circle cx="${x}" cy="${cy}" r="10"/><text x="${x}" y="${cy + 4}" text-anchor="middle">${t}</text></g>`; }
  }
  if (!r.ok && !hide) g += `<text x="${(x0 + x1) / 2}" y="${ry + rh + 34}" class="nodata" text-anchor="middle">No distance: ${esc(r.msg || 'the chart cannot answer this')}</text>`;
  const HH = marks && r.ok ? H + 24 : H;
  return `<svg class="fig rwysvg" viewBox="0 0 ${W} ${HH}" role="img" aria-label="Runway drawn to scale with the takeoff or landing distances">${g}</svg>`;
}
function mark(x, y, t, sub, cls, em, below) {
  const yy = below ? y : y - 10;
  // the faint marks of a comparison carry no words (the panel states the before value), so labels never pile up
  if (/faint/.test(cls)) return `<g class="mk ${cls}"><line x1="${n1(x)}" y1="${below ? y - 26 : y - 4}" x2="${n1(x)}" y2="${below ? y - 14 : y + 30}"/></g>`;
  return `<g class="mk ${cls}${em ? ' emph' : ''}"><line x1="${n1(x)}" y1="${below ? y - 26 : y - 4}" x2="${n1(x)}" y2="${below ? y - 14 : y + 30}"/><text x="${n1(x)}" y="${below ? yy : yy - 12}" text-anchor="middle">${esc(t)}</text><text x="${n1(x)}" y="${below ? yy + 11 : yy - 1}" class="sub" text-anchor="middle">${esc(sub)}</text></g>`;
}

// ---------------------------------------------------------------- climb: rate against gradient, on one side view
// planes: [{ fpm, gs, name, cls }]; ridge: { nm, ft } (height above the runway); hide: no readouts
export function climbSVG({ planes = [], ridge = null, nmMax = 6, ftMax = 3000, hide = false, minutes = true } = {}) {
  const W = 420, H = 260, x0 = 52, x1 = 404, y0 = 16, y1 = 222;
  const X = (nm) => x0 + (nm / nmMax) * (x1 - x0), Y = (ft) => y1 - (ft / ftMax) * (y1 - y0);
  let g = '';
  for (let nm = 0; nm <= nmMax; nm += 1) g += `<line x1="${X(nm)}" y1="${y0}" x2="${X(nm)}" y2="${y1}" class="grid maj"/><text x="${X(nm)}" y="${y1 + 15}" class="tick" text-anchor="middle">${nm}</text>`;
  for (let ft = 0; ft <= ftMax; ft += 500) g += `<line x1="${x0}" y1="${Y(ft)}" x2="${x1}" y2="${Y(ft)}" class="grid${ft % 1000 === 0 ? ' maj' : ''}"/>${ft % 1000 === 0 ? `<text x="${x0 - 5}" y="${Y(ft) + 4}" class="tick" text-anchor="end">${fmt(ft)}</text>` : ''}`;
  if (ridge) g += `<path d="M${X(ridge.nm - 0.6)} ${y1} L${X(ridge.nm)} ${Y(ridge.ft)} L${X(ridge.nm + 0.5)} ${y1} Z" class="ridge"/><text x="${X(ridge.nm)}" y="${y1 - 19}" class="tick" text-anchor="middle">Ridge</text><text x="${X(ridge.nm)}" y="${y1 - 7}" class="tick" text-anchor="middle">${fmt(ridge.ft)} ft</text>`; // inside it: above it the climb lines would cross the words
  for (const p of planes) {
    const grad = (p.fpm * 60) / p.gs, nmTop = Math.min(nmMax, ftMax / grad), ftTop = nmTop * grad;
    g += `<line x1="${X(0)}" y1="${Y(0)}" x2="${n1(X(nmTop))}" y2="${n1(Y(ftTop))}" class="cpath ${p.cls || ''}"/>`;
    if (minutes) for (let m = 1; m < 20; m++) { const nm = (p.gs / 60) * m; if (nm > nmTop) break; g += `<circle cx="${n1(X(nm))}" cy="${n1(Y(p.fpm * m))}" r="3" class="tick-dot ${p.cls || ''}"/>`; }
    if (!hide) g += `<text x="${n1(Math.min(X(nmTop), x1 - 4))}" y="${n1(Y(ftTop) + (p.cls === 'b' ? 16 : -6))}" class="clab ${p.cls || ''}" text-anchor="end">${esc(p.name)}: ${fmt(p.fpm)} fpm at ${fmt(p.gs)} kt = ${fmt(grad, 0)} ft/NM</text>`;
  }
  return `<svg class="fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="Climb side view"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" class="plot"/>${g}
    <text x="${(x0 + x1) / 2}" y="${H - 6}" class="axl" text-anchor="middle">Ground distance from lift-off (NM)${minutes ? ' · dots: one minute apart' : ''}</text>
    <text x="13" y="${(y0 + y1) / 2}" class="axl" text-anchor="middle" transform="rotate(-90 13 ${(y0 + y1) / 2})">Height gained (ft)</text></svg>`;
}

// ---------------------------------------------------------------- density altitude chart (computed from the standard atmosphere)
export function daChartSVG({ trace = null, hideRead = false } = {}) {
  const W = 420, H = 320, x0 = 52, x1 = 404, y0 = 16, y1 = 278, t0 = -20, t1 = 45, d0 = -2000, d1 = 14000;
  const X = (t) => x0 + ((t - t0) / (t1 - t0)) * (x1 - x0), Y = (d) => y1 - ((d - d0) / (d1 - d0)) * (y1 - y0);
  let g = '';
  for (let t = t0; t <= t1; t += 5) g += `<line x1="${X(t)}" y1="${y0}" x2="${X(t)}" y2="${y1}" class="grid${t % 10 === 0 ? ' maj' : ''}"/>${t % 10 === 0 ? `<text x="${X(t)}" y="${y1 + 15}" class="tick" text-anchor="middle">${t}</text>` : ''}`;
  for (let d = d0; d <= d1; d += 1000) g += `<line x1="${x0}" y1="${Y(d)}" x2="${x1}" y2="${Y(d)}" class="grid${d % 2000 === 0 ? ' maj' : ''}"/>${d % 2000 === 0 ? `<text x="${x0 - 5}" y="${Y(d) + 4}" class="tick" text-anchor="end">${fmt(d)}</text>` : ''}`;
  for (let p = 0; p <= 10000; p += 1000) {
    const pts = []; for (let t = t0; t <= t1; t += 2.5) { const d = daExact(p, t); if (d >= d0 && d <= d1) pts.push(`${n1(X(t))},${n1(Y(d))}`); }
    g += `<polyline points="${pts.join(' ')}" class="paline${p % 2000 === 0 ? ' maj' : ''}"/>`;
    const lt = t1 - 1, ld = daExact(p, lt); if (ld <= d1 && p % 2000 === 0) g += `<text x="${X(lt) - 2}" y="${Y(ld) - 3}" class="palab" text-anchor="end">${fmt(p)}</text>`;
  }
  const std = []; for (let p = 0; p <= 12000; p += 500) std.push(`${n1(X(isaTemp(p)))},${n1(Y(daExact(p, isaTemp(p))))}`);
  g += `<polyline points="${std.join(' ')}" class="stdline"/><text x="${X(isaTemp(12000)) + 6}" y="${Y(12000) + 3}" class="palab std">Standard temperature</text>`;
  if (trace) {
    const d = daExact(trace.pa, trace.oat), x = X(trace.oat), y = Y(d);
    g += `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y}" class="trace"/><circle cx="${x}" cy="${y}" r="4.5" class="tdot"/>`;
    if (!hideRead) g += `<line x1="${x}" y1="${y}" x2="${x0}" y2="${y}" class="trace"/><text x="${x0 + 4}" y="${y - 4}" class="tread">${fmt(d, 0)} ft</text>`;
  }
  return `<svg class="fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="Density altitude chart"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" class="plot"/>${g}
    <text x="${(x0 + x1) / 2}" y="${H - 6}" class="axl" text-anchor="middle">Outside air temperature (°C) · lines: pressure altitude (ft)</text>
    <text x="13" y="${(y0 + y1) / 2}" class="axl" text-anchor="middle" transform="rotate(-90 13 ${(y0 + y1) / 2})">Density altitude (ft)</text></svg>`;
}

// ---------------------------------------------------------------- climb and cruise tables (HTML)
export function climbTableHTML({ hit = null } = {}) {
  return `<div class="tabwrap"><table class="ptab"><caption>${esc(CLIMB.name)}</caption><thead><tr><th>Press. alt. (ft)</th><th>Climb speed (KIAS)</th>${CLIMB.t.map((t) => `<th>${t} °C</th>`).join('')}</tr></thead><tbody>
    ${CLIMB.rows.map((r, i) => `<tr class="${hit && hit[0] === i ? 'used' : ''}"><th scope="row">${CLIMB.pa[i] === 0 ? 'S.L.' : fmt(CLIMB.pa[i])}</th><td>${CLIMB.kias[i]}</td>${r.map((v, j) => `<td class="${hit && hit[0] === i && hit[1] === j ? 'hit' : ''}">${v == null ? '—' : fmt(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="cond"><b>Conditions:</b> ${esc(CLIMB.cond)} Rate of climb in feet per minute.</p>`;
}
export function tfdTableHTML({ hit = [] } = {}) {
  return `<div class="tabwrap"><table class="ptab"><caption>${esc(TFD.name)}</caption><thead><tr>${TFD.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>
    ${TFD.rows.map((r, i) => `<tr class="${hit.includes(i) ? 'used' : ''}">${r.map((v, j) => (j === 0 ? `<th scope="row">${v === 0 ? 'S.L.' : fmt(v)}</th>` : `<td class="${hit.includes(i) && j >= 3 ? 'hit' : ''}">${j === 4 ? v.toFixed(1) : fmt(v)}</td>`)).join('')}</tr>`).join('')}</tbody></table></div><p class="cond"><b>Conditions:</b> ${esc(TFD.cond)}</p>`;
}
export function cruiseTableHTML({ hit = null } = {}) {
  return `<div class="tabwrap"><table class="ptab"><caption>${esc(CRUISE.name)}</caption><thead><tr>${CRUISE.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>
    ${CRUISE.rows.map((r, i) => `<tr class="${hit === i ? 'used' : ''}">${r.map((v, j) => (j === 0 ? `<th scope="row">${fmt(v)}</th>` : `<td class="${hit === i ? 'hit' : ''}">${j === 4 ? v.toFixed(1) : fmt(v)}</td>`)).join('')}</tr>`).join('')}</tbody></table></div><p class="cond"><b>Conditions:</b> ${esc(CRUISE.cond)}</p>`;
}
export { esc };
