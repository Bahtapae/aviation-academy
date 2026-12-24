// Section 9, Charts and navigation: the plotter, a see-through ruler and protractor laid on Section 8's chart (in the
// chart's tools layer, in NM, so it keeps the chart's scale at every zoom). How it is used (PHAK 16-13, Figure 18,
// the steps printed on a real one): put the center hole where the course line crosses a meridian (a true north line),
// lay the edge along the course line, follow the meridian north to the curved scale and read the scale whose arrow
// points the way you fly. The straight edges carry a nautical-mile scale and a statute-mile scale (PHAK 16-12).
//
//   const P = createPlotter(chart, { tools })   tools: an HTML box for the nudge buttons (optional)
//   P.open({ hole: [x, y], brg }), P.close(), P.set({ hole, brg }), P.animateTo({ hole, brg }), P.state
//   P.assess(a, b)  -> where it is against the course line a-b: { onMeridian, meridian, courseDist, angleOff, along,
//                      edgeOn, alpha, outer, inner, northOnScale, towardB }
//   P.on('change', cb)
// Moving it: drag the plastic; drag a round handle to turn it about the hole; arrow keys move it (0.1 NM), Shift +
// arrows turn it 1° (Alt for finer); on a phone the nudge buttons do the same.
import { meridianLean, toLatLon, fmtLat, fmtLon, GEO, D2R as _D2R } from '../airspace/geo.js';
import { meridians } from './navgeo.js';

const NS = 'http://www.w3.org/2000/svg';
const D2R = _D2R || Math.PI / 180;
const LEN = 56, H = 3.4, R = 7.2, BAND = 1.75;             // NM: ruler length, ruler depth, protractor radius, its scale band
const NM_PER_SM = 0.868976;
const el = (tag, a = {}, p = null) => { const e = document.createElementNS(NS, tag); for (const k in a) if (a[k] != null) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
const f = (v) => (Math.round(v * 1000) / 1000).toString();
const norm = (d) => ((d % 360) + 360) % 360;
const d3 = (d) => String(Math.round(norm(d)) % 360 || 360).padStart(3, '0');
const angDiff = (a, b) => { const d = Math.abs(norm(a) - norm(b)); return Math.min(d, 360 - d); };

export function createPlotter(chart, { tools = null } = {}) {
  const LX = chart.layer(), svg = chart.el;
  const listeners = { change: [] }, emit = (v) => listeners.change.forEach((cb) => cb(v));
  const st = { open: false, hole: [0, 0], brg: 90, fine: false };
  // ---------------------------------------------------------------- the drawing (local frame: x along the edge, y = 0 the
  // measuring edge, the ruler below it (+y), the protractor above it (-y), the center hole at 0,0)
  const g = el('g', { class: 'plotter', tabindex: '0', role: 'application', 'aria-roledescription': 'plotter', 'aria-label': 'Plotter. Arrow keys move it, Shift and arrow keys turn it one degree. Press R to hear what it reads.' }, LX);
  g.style.display = 'none';
  const css = el('style', {}, g);
  css.textContent = `.plotter{outline:none;cursor:grab}.plotter:focus-visible .pl-body{stroke:#F2A900;stroke-width:3px}
.plotter .pl-body{fill:rgba(236,244,250,.42);stroke:rgba(20,40,60,.75);stroke-width:1.2px;vector-effect:non-scaling-stroke}
.plotter .pl-band{fill:rgba(236,244,250,.5);stroke:rgba(20,40,60,.55);stroke-width:1px;vector-effect:non-scaling-stroke}
.plotter .tk{stroke:#14283c;vector-effect:non-scaling-stroke;stroke-width:1px}.plotter .tk.b{stroke-width:1.4px}
.plotter .sm .tk{stroke:#7a2a12}.plotter text{font-family:"Archivo",system-ui,sans-serif;fill:#14283c;font-weight:700;paint-order:stroke;stroke:rgba(255,255,255,.8);stroke-width:.12px;stroke-linejoin:round}
.plotter .sm text{fill:#7a2a12}.plotter .pin text{fill:#7a2a12}
.plotter .hole{fill:rgba(255,255,255,.2);stroke:#D94A0C;stroke-width:1.6px;vector-effect:non-scaling-stroke}
.plotter .cross{stroke:#D94A0C;stroke-width:1px;vector-effect:non-scaling-stroke}
.plotter .handle{fill:#FF5E1A;stroke:#fff;stroke-width:2px;vector-effect:non-scaling-stroke;cursor:alias}
.plotter .handle-hit{fill:transparent;cursor:alias}
.plotter .lbl{font-weight:400}`;
  const body = el('g', {}, g);
  // the plastic: the ruler and the protractor, one outline
  const arc = (r, a0, a1, n = 90) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * D2R; return [r * Math.cos(a), -r * Math.sin(a)]; });
  { const top = arc(R, 0, 180); const pts = [[-LEN / 2, 0], [-R, 0], ...top.reverse().map(([x, y]) => [x, y]).reverse(), [R, 0], [LEN / 2, 0], [LEN / 2, H], [-LEN / 2, H]];
    void pts;
    el('path', { class: 'pl-body', d: `M${-LEN / 2},0H${-R}A${R},${R} 0 0 1 ${R},0H${LEN / 2}V${H}H${-LEN / 2}Z` }, body); }
  el('path', { class: 'pl-band', d: `M${-R},0A${R},${R} 0 0 1 ${R},0H${R - BAND}A${R - BAND},${R - BAND} 0 0 0 ${-(R - BAND)},0Z` }, body);
  // NM scale on the measuring edge (y = 0), zero at the left end; SM scale on the far edge (y = H)
  const nm = el('g', { class: 'nm' }, body), sm = el('g', { class: 'sm' }, body);
  for (let i = 0; i <= LEN; i++) { const x = -LEN / 2 + i, L5 = i % 5 === 0, L10 = i % 10 === 0; el('path', { class: 'tk' + (L5 ? ' b' : ''), d: `M${f(x)},0V${L10 ? 0.9 : L5 ? 0.65 : 0.38}` }, nm);
    if (L5 && i < LEN) { const t = el('text', { x: f(x), y: 1.55, 'font-size': 0.62, 'text-anchor': 'middle' }, nm); t.textContent = String(i); } }
  for (const k of [1.5, 5.5]) { const t = el('text', { x: -LEN / 2 + 5 * k, y: 1.5, 'font-size': 0.44, 'text-anchor': 'middle', class: 'lbl' }, nm); t.textContent = 'NAUTICAL MILES'; }
  const SMN = Math.floor(LEN / NM_PER_SM);
  for (let i = 0; i <= SMN; i++) { const x = -LEN / 2 + i * NM_PER_SM, L5 = i % 5 === 0, L10 = i % 10 === 0; el('path', { class: 'tk' + (L5 ? ' b' : ''), d: `M${f(x)},${H}V${f(H - (L10 ? 0.9 : L5 ? 0.65 : 0.38))}` }, sm);
    if (L5 && i < SMN) { const t = el('text', { x: f(x), y: f(H - 1.05), 'font-size': 0.58, 'text-anchor': 'middle' }, sm); t.textContent = String(i); } }
  for (const k of [1.5, 5.5, 9.5]) { const t = el('text', { x: -LEN / 2 + 5 * k * NM_PER_SM, y: f(H - 1.1), 'font-size': 0.42, 'text-anchor': 'middle', class: 'lbl' }, sm); t.textContent = 'STATUTE MILES'; }
  // the protractor: a tick every degree, longer every 5 and 10; two rows of numbers. Outer row: the true course when you
  // fly toward the right-hand end (its arrow points there); inner row: toward the left-hand end.
  const pro = el('g', { class: 'pro' }, body);
  for (let a = 0; a <= 180; a++) { const c = Math.cos(a * D2R), s = -Math.sin(a * D2R), L = a % 10 === 0 ? 0.62 : a % 5 === 0 ? 0.42 : 0.24;
    el('path', { class: 'tk' + (a % 10 === 0 ? ' b' : ''), d: `M${f(R * c)},${f(R * s)}L${f((R - L) * c)},${f((R - L) * s)}` }, pro); }
  for (let a = 10; a < 180; a += 10) { const c = Math.cos(a * D2R), s = -Math.sin(a * D2R);
    const o = el('text', { 'font-size': 0.5, 'text-anchor': 'middle', transform: `translate(${f((R - 0.95) * c)},${f((R - 0.95) * s)}) rotate(${f(90 - a)})`, y: 0.18 }, pro); o.textContent = d3(a);
    const i = el('text', { 'font-size': 0.4, 'text-anchor': 'middle', transform: `translate(${f((R - 1.5) * c)},${f((R - 1.5) * s)}) rotate(${f(90 - a)})`, y: 0.14, class: 'lbl' }, pro); i.textContent = d3(a + 180); }
  // the arrows that say which way each row is for, and words
  { const ar = el('g', { class: 'pin' }, pro);
    el('path', { d: `M${-2.4},${-R + 3.55}H${2.0}l-.45,-.28v.56l.45,-.28`, stroke: '#14283c', 'stroke-width': 0.08, fill: '#14283c' }, ar);
    const t1 = el('text', { x: -2.4, y: -R + 3.3, 'font-size': 0.42, class: 'lbl' }, ar); t1.textContent = 'outer numbers: flying this way';
    el('path', { d: `M${2.4},${-R + 4.35}H${-2.0}l.45,-.28v.56l-.45,-.28`, stroke: '#14283c', 'stroke-width': 0.08, fill: '#14283c' }, ar);
    const t2 = el('text', { x: 2.4, y: -R + 4.9, 'font-size': 0.42, 'text-anchor': 'end', class: 'lbl' }, ar); t2.textContent = 'inner numbers: flying this way'; }
  // the center hole, with a fine cross
  el('circle', { class: 'hole', r: 0.24 }, body);
  el('path', { class: 'cross', d: 'M-0.55,0H0.55M0,-0.55V0.55' }, body);
  // two round handles on the ruler, one each side of the protractor: drag to turn about the hole
  const handles = [-(R + 2.4), R + 2.4].map((x) => { const h = el('g', { class: 'hd', 'data-handle': '1' }, g); const hit = el('circle', { class: 'handle-hit', cx: x, cy: H / 2, r: 1.2 }, h); const c = el('circle', { class: 'handle', cx: x, cy: H / 2, r: 0.55 }, h);
    const ic = el('path', { d: `M${x - 0.28},${H / 2 - 0.1}a.3,.3 0 1 1 .2,.32`, fill: 'none', stroke: '#fff', 'stroke-width': 0.09 }, h); void ic; return { x, hit, c }; });

  function draw() {
    g.setAttribute('transform', `translate(${f(st.hole[0])},${f(-st.hole[1])}) rotate(${f(st.brg - 90)})`);
    // handles keep a finger-sized target at any zoom
    const ppn = chart.ppn || 10, rr = Math.max(1.2, 24 / ppn), rv = Math.max(0.55, 9 / ppn);
    for (const h of handles) { h.hit.setAttribute('r', f(rr)); h.c.setAttribute('r', f(rv)); }
  }
  chart.on('frame', () => { if (st.open) draw(); });

  // ---------------------------------------------------------------- moving it
  function set({ hole = st.hole, brg = st.brg } = {}, why = 'set') { st.hole = [hole[0], hole[1]]; st.brg = norm(brg); draw(); emit({ why, ...state() }); say(); }
  let anim = 0;
  function animateTo(to, dur = 900) {
    cancelAnimationFrame(anim); const from = { hole: st.hole.slice(), brg: st.brg }, db = ((to.brg - from.brg + 540) % 360) - 180, t0 = performance.now();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || dur <= 0) { set(to, 'auto'); return Promise.resolve(); }
    return new Promise((res) => { const step = (now) => { const t = Math.max(0, Math.min(1, (now - t0) / dur)), e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      st.hole = [from.hole[0] + (to.hole[0] - from.hole[0]) * e, from.hole[1] + (to.hole[1] - from.hole[1]) * e]; st.brg = norm(from.brg + db * e); draw();
      if (t < 1) anim = requestAnimationFrame(step); else { emit({ why: 'auto', ...state() }); say(); res(); } }; anim = requestAnimationFrame(step); });
  }
  function open(at) { st.open = true; g.style.display = ''; if (at) set(at, 'open'); else draw(); if (bar) bar.hidden = false; emit({ why: 'open', ...state() }); }
  function close() { st.open = false; g.style.display = 'none'; if (bar) bar.hidden = true; emit({ why: 'close', ...state() }); }
  const move = (dx, dy) => set({ hole: [st.hole[0] + dx, st.hole[1] + dy] }, 'nudge');
  const turn = (d) => set({ brg: st.brg + d }, 'nudge');

  // pointer: drag the plastic to move it, a handle to turn it; touch moves it with one finger (the chart keeps two)
  let drag = null;
  const stop = (e) => { e.stopPropagation(); };
  g.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.stopPropagation(); e.preventDefault();
    const [x, y] = chart.toNm(e.clientX, e.clientY), turning = !!e.target.closest('[data-handle]');
    drag = { id: e.pointerId, turning, start: [x, y], hole0: st.hole.slice(), brg0: st.brg, a0: Math.atan2(x - st.hole[0], y - st.hole[1]) / D2R };
    try { g.setPointerCapture(e.pointerId); } catch { /* gone */ }
    g.style.cursor = 'grabbing'; g.focus({ preventScroll: true });
  });
  g.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return; e.stopPropagation();
    const [x, y] = chart.toNm(e.clientX, e.clientY);
    if (drag.turning) { const a = Math.atan2(x - st.hole[0], y - st.hole[1]) / D2R; set({ brg: drag.brg0 + (a - drag.a0) }, 'drag'); }
    else set({ hole: [drag.hole0[0] + x - drag.start[0], drag.hole0[1] + y - drag.start[1]] }, 'drag');
  });
  const end = (e) => { if (!drag || e.pointerId !== drag.id) return; e.stopPropagation(); drag = null; g.style.cursor = ''; emit({ why: 'drop', ...state() }); };
  g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
  g.addEventListener('click', stop); g.addEventListener('dblclick', stop); g.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
  g.addEventListener('touchstart', (e) => { if (e.touches.length === 1) { e.preventDefault(); e.stopPropagation(); } }, { passive: false });
  g.addEventListener('touchmove', (e) => { if (e.touches.length === 1) { e.preventDefault(); e.stopPropagation(); } }, { passive: false });
  // keys
  g.addEventListener('keydown', (e) => {
    const k = e.key, fine = e.altKey || st.fine, mv = fine ? 0.02 : 0.1, rt = fine ? 0.25 : 1;
    let done = true;
    if (e.shiftKey && (k === 'ArrowLeft' || k === 'ArrowDown')) turn(-rt);
    else if (e.shiftKey && (k === 'ArrowRight' || k === 'ArrowUp')) turn(rt);
    else if (k === 'ArrowLeft') move(-mv, 0); else if (k === 'ArrowRight') move(mv, 0); else if (k === 'ArrowUp') move(0, mv); else if (k === 'ArrowDown') move(0, -mv);
    else if (k === 'r' || k === 'R') say(true);
    else done = false;
    if (done) { e.preventDefault(); e.stopPropagation(); }
  });

  // ---------------------------------------------------------------- the nudge buttons (phones, and anyone)
  let bar = null, live = null;
  if (tools) {
    bar = document.createElement('div'); bar.className = 'pl-bar'; bar.hidden = true;
    bar.innerHTML = `<span class="pl-t">Plotter</span>
      <span class="pl-g" role="group" aria-label="Move the plotter"><button type="button" data-n="l" aria-label="Move left">◀</button><button type="button" data-n="u" aria-label="Move up">▲</button><button type="button" data-n="d" aria-label="Move down">▼</button><button type="button" data-n="r" aria-label="Move right">▶</button></span>
      <span class="pl-g" role="group" aria-label="Turn the plotter"><button type="button" data-n="ccw" aria-label="Turn left one degree">⟲ 1°</button><button type="button" data-n="cw" aria-label="Turn right one degree">⟳ 1°</button></span>
      <button type="button" data-n="fine" aria-pressed="false" title="Smaller steps: 0.02 NM and a quarter of a degree">Fine</button>
      <button type="button" data-n="here" title="Bring the plotter to the middle of the chart view">To view</button>
      <button type="button" data-n="say" title="Hear what the plotter reads">Read it</button>
      <span class="pl-live sr" aria-live="polite"></span>`;
    tools.appendChild(bar); live = bar.querySelector('.pl-live');
    let rep = 0, repT = 0;
    const act = (n) => { const fine = st.fine, mv = fine ? 0.02 : 0.1, rt = fine ? 0.25 : 1;
      ({ l: () => move(-mv, 0), r: () => move(mv, 0), u: () => move(0, mv), d: () => move(0, -mv), ccw: () => turn(-rt), cw: () => turn(rt) })[n]?.(); };
    bar.addEventListener('pointerdown', (e) => { const b = e.target.closest('button[data-n]'); if (!b || !/^(l|r|u|d|ccw|cw)$/.test(b.dataset.n)) return; e.preventDefault(); act(b.dataset.n);
      clearTimeout(repT); clearInterval(rep); repT = setTimeout(() => { rep = setInterval(() => act(b.dataset.n), 70); }, 380); });
    const stopRep = () => { clearTimeout(repT); clearInterval(rep); };
    bar.addEventListener('pointerup', stopRep); bar.addEventListener('pointerleave', stopRep); bar.addEventListener('pointercancel', stopRep);
    bar.addEventListener('click', (e) => { const b = e.target.closest('button[data-n]'); if (!b) return;
      if (e.detail === 0 && /^(l|r|u|d|ccw|cw)$/.test(b.dataset.n)) act(b.dataset.n);      // keyboard Enter / Space
      if (b.dataset.n === 'fine') { st.fine = !st.fine; b.setAttribute('aria-pressed', String(st.fine)); }
      if (b.dataset.n === 'here') { const v = chart.bounds; set({ hole: [(v[0] + v[2]) / 2, (v[1] + v[3]) / 2] }, 'here'); }
      if (b.dataset.n === 'say') say(true); });
  }
  let sayT = 0;
  function say(now = false) { if (!live) return; clearTimeout(sayT); sayT = setTimeout(() => { live.textContent = describe(); }, now ? 0 : 700); }
  function describe() {
    const m = nearestMeridian(st.hole), [la, lo] = toLatLon(st.hole[0], st.hole[1]);
    const a = alphaAt(), onScale = a > 0 && a < 180;
    return `Hole at ${fmtLat(la)}, ${fmtLon(lo)}. ${m.dist < 0.3 ? `On the ${fmtMer(m.lon)} meridian.` : `${m.dist.toFixed(1)} NM from the ${fmtMer(m.lon)} meridian.`} Edge points ${d3(st.brg)} on the chart grid.`
      + (m.dist < 0.3 ? (onScale ? ` The meridian north of the hole crosses the scale at ${d3(a)} on the outer row and ${d3(a + 180)} on the inner row.` : ' The meridian north of the hole runs into the ruler, not the scale: turn the plotter round.') : '');
  }
  const fmtMer = (lon) => { const a = Math.abs(lon), d = Math.floor(a + 1e-9), mm = Math.round((a - d) * 60); return `${d}°${String(mm).padStart(2, '0')}′${lon < 0 ? 'W' : 'E'}`; };

  // ---------------------------------------------------------------- reading it
  const MER = meridians();
  function nearestMeridian([x, y]) { let best = null; for (const m of MER) { const d = Math.abs(x - m.xAt(y)) * Math.cos(meridianLean(x, y) * D2R); if (!best || d < best.dist) best = { lon: m.lon, dist: d }; } return best; }
  // CCW angle from the plotter's +x direction to true north at the hole: the number printed there on the outer row
  const alphaAt = () => norm(st.brg - meridianLean(st.hole[0], st.hole[1]));
  function assess(a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, px = st.hole[0] - a[0], py = st.hole[1] - a[1];
    const along = (px * ux + py * uy) / L, courseDist = Math.abs(px * uy - py * ux);
    const grid = norm(Math.atan2(dx, dy) / D2R), angleOff = Math.min(angDiff(st.brg, grid), angDiff(st.brg, grid + 180));
    const m = nearestMeridian(st.hole), alpha = alphaAt(), northOnScale = alpha > 0.2 && alpha < 179.8;
    return { open: st.open, hole: st.hole.slice(), brg: st.brg, meridian: m.lon, meridianDist: m.dist, onMeridian: m.dist < 0.3, courseDist, angleOff, along,
      edgeOn: angleOff <= 1.0 && courseDist <= 0.35, alpha, northOnScale, outer: northOnScale ? alpha : null, inner: northOnScale ? norm(alpha + 180) : null,
      towardB: angDiff(st.brg, grid) < 90 };
  }
  const state = () => ({ open: st.open, hole: st.hole.slice(), brg: st.brg, fine: st.fine });
  return { open, close, set, animateTo, assess, describe, get state() { return state(); }, on: (ev, cb) => { (listeners[ev] ||= []).push(cb); return () => { listeners[ev] = listeners[ev].filter((q) => q !== cb); }; }, el: g, bar, LEN, R, NM_PER_SM, GEO };
}

// ---------------------------------------------------------------- what went wrong: an answer against the leg and the plotter
// tc, nm: what the student wrote (numbers or null). L: navgeo leg(). A: plotter.assess() or null.
// Returns { tcRight, nmRight, notes: [{ kind, say }] }: the most likely mistake first.
export function judge({ tc, nm }, L, A, { dirWord = null } = {}) {
  const notes = [], tcOk = tc != null && angDiff(tc, L.tc) <= 1.5, nmOk = nm != null && Math.abs(nm - L.nm) <= 0.6;
  const way = dirWord || compass(L.tc);
  if (tc != null && !tcOk) {
    if (angDiff(tc, L.recip) <= 2.5) notes.push({ kind: 'reciprocal', say: `You read the reciprocal: ${d3(tc)}° instead of ${d3(L.tc)}°. Both numbers sit where the meridian crosses the scale. Read the row whose arrow points the way you fly (${way}).` });
    else if (angDiff(tc, L.mc) <= 1.5) notes.push({ kind: 'magnetic', say: `${d3(tc)}° is the magnetic course: the true course plus the 10° West variation. The plotter measures from a meridian, which points to true north, so it reads ${d3(L.tc)}°T. Variation comes in Part 2.` });
    else if (angDiff(tc, L.tc + 90) <= 3 || angDiff(tc, L.tc - 90) <= 3) notes.push({ kind: 'parallel', say: `${d3(tc)}° is 90° off. That happens when the hole sits on a parallel (an east-west line) instead of a meridian. Put the hole on a meridian, the line that runs north and south.` });
    else if (angDiff(tc, 360 - L.tc) <= 3 || angDiff(tc, 180 - L.tc) <= 3) notes.push({ kind: 'direction', say: `${d3(tc)}° looks like the angle counted the wrong way round. Directions are counted clockwise from north: north 360°, east 090°, south 180°, west 270°.` });
  }
  if (A && A.open && (!tcOk || !nmOk)) {
    if (!A.edgeOn && A.angleOff > 1.0) notes.push({ kind: 'edge', say: `The plotter's edge is ${A.angleOff.toFixed(1)}° off the course line. Lay the edge right along the line first.` });
    else if (!A.edgeOn && A.courseDist > 0.35) notes.push({ kind: 'edge', say: `The center hole is ${A.courseDist.toFixed(1)} NM off the course line. Slide the plotter along so the hole sits on the line.` });
    if (!A.onMeridian) notes.push({ kind: 'meridian', say: `The center hole is not on a meridian (it is ${A.meridianDist.toFixed(1)} NM from the nearest one). Put it where the course line crosses a meridian.` });
    else if (A.edgeOn && (A.along < 0.2 || A.along > 0.8)) notes.push({ kind: 'far', say: `You measured at a meridian ${A.along < 0 || A.along > 1 ? 'off the end of the line' : 'near one end of the line'}. Meridians lean toward the pole, so the angle changes along the line: measure at the meridian nearest the middle.` });
  }
  if (nm != null && !nmOk) {
    if (Math.abs(nm - L.sm) <= 0.7) notes.push({ kind: 'sm', say: `${fmt1(nm)} is the statute-mile scale: ${fmt1(L.sm)} SM. In nautical miles the leg is ${fmt1(L.nm)} NM. Use the edge marked NAUTICAL MILES.` });
    else if (Math.abs(nm - L.nm * 1.852) <= 1) notes.push({ kind: 'km', say: `${fmt1(nm)} looks like kilometres. Use the nautical-mile edge.` });
    else if (Math.abs(nm - L.nm / 2) <= 0.6) notes.push({ kind: 'half', say: `${fmt1(nm)} NM is about half the leg. Lay zero on the center of one airport and read at the center of the other.` });
  }
  return { tcRight: tc == null ? null : tcOk, nmRight: nm == null ? null : nmOk, notes };
}
const fmt1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
const compass = (d) => ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(norm(d) / 45) % 8];
export { d3, angDiff };
