// Section 11 (copied from Section 9's src/nav/e6b.js, unchanged except for its imports and starting numbers, so the
// flight planning page carries no Section 9 or 172 POH data): the E6B flight computer, with its two faces and two ways to use it.
//   Computer side: time, distance, groundspeed, fuel, true airspeed and conversions.
//   Wind side: wind correction angle and groundspeed.
//   "The wheel" looks and turns like the real one (a circular slide rule; a clear disk on a sliding grid).
//   "Step by step" is the same sums in number boxes, with the formula written out.
// Paper first: the page says "Work it on paper, then check it here." Sources: PHAK 16-11 to 16-15 (the sums, the wind
// triangle, the E6B), PHAK 8-9 (true airspeed: the flight computer, or 2% per 1,000 ft as a rule of thumb).
import { esc } from './ui.js';
import { windTri, tasRule, tasExact, pressRatio, isaC, d3, norm360, sdiff } from './e6bmath.js';

const D2R = Math.PI / 180, LOG = Math.log10;
const th = (v) => 360 * LOG(v / 10);                      // a value 10-100 to its angle on the wheel (clockwise from the top)
const val = (a) => 10 * Math.pow(10, (((a % 360) + 360) % 360) / 360);
const pol = (cx, cy, r, a) => [cx + r * Math.sin(a * D2R), cy - r * Math.cos(a * D2R)];
const f1 = (v) => (Math.round(v * 10) / 10).toLocaleString('en-US');
const f0 = (v) => Math.round(v).toLocaleString('en-US');
const n = (v) => { const x = Number(String(v).replace(',', '.')); return Number.isFinite(x) ? x : null; };

export function createE6B(host, { live, onChange } = {}) {
  const st = { open: false, face: 'calc', mode: 'wheel', disk: 0, cursor: 0, calc: 'time', wdisk: 0, slide: 100, dot: null, dotSpd: 30, show: true,
    inp: { d: 14.8, gs: 148, t: 6, gph: 11.5, cas: 150, pa: 4400, oat: 15, nm: 14.8, sm: 17, min: 6, tc: 347, tas: 158, wd: 305, ws: 13 } };
  host.classList.add('e6b'); host.setAttribute('role', 'dialog'); host.setAttribute('aria-label', 'E6B flight computer'); host.hidden = true;

  // ---------------------------------------------------------------- computer side, the wheel
  const LABELS = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 24, 26, 28, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95];
  function logTicks(cx, cy, r, inward, cls) {
    let h = '';
    const tick = (v, len, w) => { const [x1, y1] = pol(cx, cy, r, th(v)), [x2, y2] = pol(cx, cy, r + (inward ? -len : len), th(v)); h += `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke-width="${w}"/>`; };
    for (let v = 10; v < 100; v += v < 20 ? 0.5 : v < 50 ? 1 : 2) tick(v, LABELS.includes(v) ? 9 : 5, LABELS.includes(v) ? 1.3 : 0.8);
    let t = '';
    for (const v of LABELS) { const [x, y] = pol(cx, cy, r + (inward ? -17 : 17), th(v)); t += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" transform="rotate(${th(v).toFixed(2)} ${x.toFixed(1)} ${y.toFixed(1)})">${v}</text>`; }
    return `<g class="${cls}"><g class="tk">${h}</g><g class="lb">${t}</g></g>`;
  }
  const OM = 180;                                          // where the true-airspeed window sits on the disk (bottom)
  const tAng = (c) => OM + 180 * LOG((c + 273.15) / 288.15);
  const pAng = (paK) => OM - 180 * LOG(1 / pressRatio(paK * 1000));
  function calcWheel() {
    const C = 180;
    // the base: the outer (miles / fuel) scale, the NAUT and STAT arrows, the temperature scale under the window
    let base = `<circle cx="${C}" cy="${C}" r="176" class="e-base"/>` + logTicks(C, C, 152, false, 'e-outer');
    for (const [v, lab] of [[66, 'NAUT'], [76, 'STAT']]) { const [x, y] = pol(C, C, 152, th(v)), [x2, y2] = pol(C, C, 141, th(v)); base += `<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" class="e-arrow"/><text class="e-conv" x="${pol(C, C, 136, th(v))[0]}" y="${pol(C, C, 136, th(v))[1]}">${lab}</text>`; }
    let temp = '';
    for (let c = -40; c <= 40; c += 5) { const a = tAng(c), [x1, y1] = pol(C, C, 72, a), [x2, y2] = pol(C, C, c % 10 ? 77 : 80, a); temp += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
      if (c % 20 === 0) { const [x, y] = pol(C, C, 64, a); temp += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" transform="rotate(${(a - 180).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})">${c}</text>`; } }
    base += `<g class="e-temp">${temp}</g>`;
    // the disk: the inner (minutes) scale, the hours, the speed index, the window with the pressure altitude scale
    const w0 = OM - 70, w1 = OM + 22, R0 = 56, R1 = 90, [ax, ay] = pol(C, C, R1, w0), [bx, by] = pol(C, C, R1, w1), [cx2, cy2] = pol(C, C, R0, w1), [dx, dy] = pol(C, C, R0, w0);
    const windowPath = `M${ax} ${ay} A${R1} ${R1} 0 0 1 ${bx} ${by} L${cx2} ${cy2} A${R0} ${R0} 0 0 0 ${dx} ${dy} Z`;
    let disk = `<path class="e-disk" fill-rule="evenodd" d="M${C} ${C - 148} A148 148 0 1 1 ${C - 0.01} ${C - 148} Z ${windowPath}"/>` + logTicks(C, C, 148, true, 'e-inner');
    let hrs = '';
    for (const [m, lab] of [[60, '1:00'], [70, '1:10'], [80, '1:20'], [90, '1:30'], [120, '2:00'], [150, '2:30'], [180, '3:00'], [240, '4:00'], [300, '5:00'], [360, '6:00'], [420, '7:00'], [480, '8:00'], [540, '9:00']]) {
      const a = th(m / 10), [x, y] = pol(C, C, 112, a); hrs += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" transform="rotate(${a.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})">${lab}</text>`; }
    disk += `<g class="e-hrs">${hrs}</g>`;
    { const a = th(60), [x, y] = pol(C, C, 124, a), [x1, y1] = pol(C, C, 131, a - 2.4), [x2, y2] = pol(C, C, 131, a + 2.4); disk += `<path class="e-index" d="M${x} ${y} L${x1} ${y1} L${x2} ${y2} Z"/><text class="e-idx" x="${pol(C, C, 100, a)[0]}" y="${pol(C, C, 100, a)[1]}" transform="rotate(${a} ${pol(C, C, 100, a)[0]} ${pol(C, C, 100, a)[1]})">SPEED</text>`; }
    let pa = '';
    for (let k = 0; k <= 20; k += 1) { const a = pAng(k), [x1, y1] = pol(C, C, R1, a), [x2, y2] = pol(C, C, R1 + (k % 2 ? 4 : 7), a); pa += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
      if (k % 4 === 0) { const [x, y] = pol(C, C, R1 + 14, a); pa += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" transform="rotate(${(a - 180).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})">${k}</text>`; } }
    disk += `<g class="e-pa">${pa}</g><text class="e-cap" x="${C}" y="${C + 32}">AIRSPEED · PRESS ALT (1,000 FT) / TEMP °C</text>`;
    const [hx, hy] = pol(C, C, 174, st.cursor), [hx0, hy0] = pol(C, C, 18, st.cursor);
    return `<svg class="e6-wheel" viewBox="0 0 360 360">
      <g>${base}</g>
      <g class="e-diskg" data-drag="disk" tabindex="0" role="slider" aria-label="Inner disk" aria-valuetext="${esc(diskText())}" transform="rotate(${st.disk.toFixed(2)} ${C} ${C})">${disk}<circle cx="${C}" cy="${C}" r="6" class="e-pivot"/></g>
      <g class="e-cursor" data-drag="cursor" tabindex="0" role="slider" aria-label="Reading line" aria-valuetext="${esc(cursorText())}"><line x1="${hx0}" y1="${hy0}" x2="${hx}" y2="${hy}"/><circle cx="${hx}" cy="${hy}" r="8"/></g>
    </svg>`;
  }
  const outerAt = (a) => val(a), innerAt = (a) => val(a - st.disk);
  const diskText = () => `The speed index (60) is under ${f1(outerAt(th(60) + st.disk))} on the outer scale`;
  const cursorText = () => `Reading line: outer ${f1(outerAt(st.cursor))}, inner ${f1(innerAt(st.cursor))}`;

  // ---------------------------------------------------------------- wind side, the wheel
  const K = 2.2, WC = [180, 196], WR = 150;                 // px per knot; the grommet; the window radius
  function windWheel() {
    const [cx, cy] = WC, oy = cy + st.slide * K;            // O: the centre of the speed arcs, below the window
    let grid = '';
    const lo = Math.max(20, Math.floor((st.slide - 72) / 2) * 2), hi = st.slide + 72;
    for (let s = lo; s <= hi; s += 2) { const r = s * K; grid += `<circle cx="${cx}" cy="${oy}" r="${r}" class="${s % 10 ? 'g2' : 'g10'}"/>`; if (s % 10 === 0) grid += `<text class="gl" x="${cx + 3}" y="${(oy - r - 2).toFixed(1)}">${s}</text>`; }
    for (let a = -40; a <= 40; a += 2) { const r0 = (st.slide - 80) * K, r1 = (st.slide + 80) * K, x0 = cx + r0 * Math.sin(a * D2R), y0 = oy - r0 * Math.cos(a * D2R), x1 = cx + r1 * Math.sin(a * D2R), y1 = oy - r1 * Math.cos(a * D2R);
      grid += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" class="${a % 10 ? 'd2' : 'd10'}"/>`;
      if (a % 10 === 0 && a) { const rr = (st.slide + 28) * K; grid += `<text class="dl" x="${(cx + rr * Math.sin(a * D2R)).toFixed(1)}" y="${(oy - rr * Math.cos(a * D2R)).toFixed(1)}">${Math.abs(a)}</text>`; } }
    let ring = '';
    for (let d = 0; d < 360; d += 5) { const [x1, y1] = pol(cx, cy, WR + 1, d), [x2, y2] = pol(cx, cy, WR + (d % 10 ? 5 : 9), d); ring += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
      if (d % 30 === 0) { const [x, y] = pol(cx, cy, WR + 19, d); ring += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" transform="rotate(${d} ${x.toFixed(1)} ${y.toFixed(1)})">${d3(d)}</text>`; } }
    // the disk is turned so the number under the true index is st.wdisk; the dot is drawn on the disk
    const dot = st.dot ? (() => { const [x, y] = pol(cx, cy, st.dot.r * K, st.dot.a - st.wdisk); return `<g class="e-dot"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.6" class="c"/></g>`; })() : '';
    return `<svg class="e6-wind" viewBox="0 0 360 380">
      <defs><clipPath id="e6win"><circle cx="${cx}" cy="${cy}" r="${WR}"/></clipPath></defs>
      <rect x="0" y="0" width="360" height="380" rx="18" class="e-base"/>
      <g clip-path="url(#e6win)" class="e-grid" data-drag="slide" tabindex="0" role="slider" aria-label="Sliding grid" aria-valuetext="${esc(`Grommet on the ${f0(st.slide)} knot arc`)}"><rect x="${cx - WR}" y="${cy - WR}" width="${WR * 2}" height="${WR * 2}" class="e-card"/>${grid}<line x1="${cx}" y1="${cy - WR}" x2="${cx}" y2="${cy + WR}" class="e-center"/></g>
      <g class="e-ringg" data-drag="ring" tabindex="0" role="slider" aria-label="Azimuth ring" aria-valuetext="${esc(`${d3(st.wdisk)} under the true index`)}" transform="rotate(${(-st.wdisk).toFixed(2)} ${cx} ${cy})"><circle cx="${cx}" cy="${cy}" r="${WR + 28}" class="e-ring"/><circle cx="${cx}" cy="${cy}" r="${WR}" class="e-clear"/><g class="e-ringt">${ring}</g></g>
      ${dot}<circle cx="${cx}" cy="${cy}" r="5.5" class="e-grommet"/>
      <path d="M${cx} ${cy - WR - 30} l-7 -10 h14 z" class="e-index"/><text class="e-cap" x="${cx}" y="18">TRUE INDEX</text>
    </svg>`;
  }
  function windReading() {
    if (!st.dot) return null;
    const [cx, cy] = WC, oy = cy + st.slide * K, [x, y] = pol(cx, cy, st.dot.r * K, st.dot.a - st.wdisk);
    const dx = x - cx, dy = oy - y; return { arc: Math.hypot(dx, dy) / K, ang: Math.atan2(dx, dy) / D2R, gs: st.slide };
  }

  // ---------------------------------------------------------------- step by step
  const box = (k, label, unit) => `<label class="e-in"><span>${label}</span><input data-in="${k}" inputmode="decimal" value="${esc(String(st.inp[k]))}"><i>${unit}</i></label>`;
  function calcSteps() {
    const I = st.inp, tabs = [['time', 'Time'], ['dist', 'Distance'], ['gs', 'Groundspeed'], ['fuel', 'Fuel'], ['tas', 'True airspeed'], ['conv', 'Convert']];
    let body = '', out = '';
    const ok = (...v) => v.every((x) => n(x) != null && n(x) > 0);
    if (st.calc === 'time') { body = box('d', 'Distance', 'NM') + box('gs', 'Groundspeed', 'kt');
      out = ok(I.d, I.gs) ? `<p class="e-f">Time = distance ÷ groundspeed</p><p class="e-f">= ${f1(n(I.d))} ÷ ${f0(n(I.gs))} = <b>${(n(I.d) / n(I.gs)).toFixed(3)} h</b></p><p class="e-f">× 60 = <b>${f1(n(I.d) / n(I.gs) * 60)} min</b></p>` : ''; }
    if (st.calc === 'dist') { body = box('gs', 'Groundspeed', 'kt') + box('t', 'Time', 'min');
      out = ok(I.gs, I.t) ? `<p class="e-f">Distance = groundspeed × time (in hours)</p><p class="e-f">= ${f0(n(I.gs))} × (${f1(n(I.t))} ÷ 60) = <b>${f1(n(I.gs) * n(I.t) / 60)} NM</b></p>` : ''; }
    if (st.calc === 'gs') { body = box('d', 'Distance', 'NM') + box('t', 'Time', 'min');
      out = ok(I.d, I.t) ? `<p class="e-f">Groundspeed = distance ÷ time (in hours)</p><p class="e-f">= ${f1(n(I.d))} ÷ (${f1(n(I.t))} ÷ 60) = <b>${f0(n(I.d) / (n(I.t) / 60))} kt</b></p>` : ''; }
    if (st.calc === 'fuel') { body = box('gph', 'Fuel flow', 'GPH') + box('t', 'Time', 'min');
      out = ok(I.gph, I.t) ? `<p class="e-f">Fuel = fuel flow × time (in hours)</p><p class="e-f">= ${f1(n(I.gph))} × (${f1(n(I.t))} ÷ 60) = <b>${f1(n(I.gph) * n(I.t) / 60)} gal</b></p>` : ''; }
    if (st.calc === 'tas') { body = box('cas', 'Calibrated airspeed', 'KCAS') + box('pa', 'Pressure altitude', 'ft') + box('oat', 'Outside air', '°C');
      out = ok(I.cas) && n(I.pa) != null && n(I.oat) != null ? `<p class="e-f">Flight computer: TAS = CAS corrected for pressure and temperature = <b>${f0(tasExact(n(I.cas), n(I.pa), n(I.oat)))} KTAS</b></p>
        <p class="e-f">Rule of thumb: add 2% for each 1,000 ft = ${f0(n(I.cas))} × (1 + 0.02 × ${f1(n(I.pa) / 1000)}) = <b>${f0(tasRule(n(I.cas), n(I.pa)))} KTAS</b></p>
        <p class="e-f muted">A standard day at ${f0(n(I.pa))} ft is ${f0(isaC(n(I.pa)))} °C. The rule of thumb is only close on a standard day.</p>` : ''; }
    if (st.calc === 'conv') { body = box('nm', 'Nautical miles', 'NM') + box('min', 'Minutes', 'min');
      out = ok(I.nm, I.min) ? `<p class="e-f">Statute miles = NM × 1.15 = <b>${f1(n(I.nm) * 1.15)} SM</b></p><p class="e-f">Hours = minutes ÷ 60 = <b>${(n(I.min) / 60).toFixed(2)} h</b></p>` : ''; }
    return `<div class="e-tabs" role="group" aria-label="Sum">${tabs.map(([k, l]) => `<button type="button" data-calc="${k}" aria-pressed="${st.calc === k}">${l}</button>`).join('')}</div><div class="e-ins">${body}</div><div class="e-out" aria-live="polite">${out}</div>`;
  }
  function windSteps() {
    const I = st.inp, tc = n(I.tc), tas = n(I.tas), wd = n(I.wd), ws = n(I.ws);
    let out = '';
    if ([tc, tas, wd, ws].every((v) => v != null) && tas > 0) {
      const W = windTri(tc, tas, { dir: wd, spd: ws }), ang = sdiff(wd, tc);
      out = W ? `<p class="e-f">Wind angle = wind direction − course = ${d3(wd)} − ${d3(tc)} = <b>${f0(ang)}°</b> (${ang > 0 ? 'from the right' : ang < 0 ? 'from the left' : 'head on'})</p>
        <p class="e-f">Crosswind = ${f0(ws)} × sin ${f0(Math.abs(ang))}° = <b>${f1(Math.abs(W.cross))} kt</b></p>
        <p class="e-f">Headwind = ${f0(ws)} × cos ${f0(Math.abs(ang))}° = <b>${f1(W.head)} kt</b>${W.head < 0 ? ' (a tailwind)' : ''}</p>
        <p class="e-f">WCA = arcsin(crosswind ÷ TAS) = arcsin(${f1(Math.abs(W.cross))} ÷ ${f0(tas)}) = <b>${f0(Math.abs(W.wca))}° ${W.wca >= 0 ? 'right' : 'left'}</b></p>
        <p class="e-f">True heading = ${d3(tc)} ${W.wca >= 0 ? '+' : '−'} ${f0(Math.abs(W.wca))} = <b>${d3(Math.round(tc) + Math.round(W.wca))}°T</b></p>
        <p class="e-f">Groundspeed = TAS × cos WCA − headwind = ${f0(tas)} × ${Math.cos(W.wca * D2R).toFixed(3)} − ${f1(W.head)} = <b>${f0(W.gs)} kt</b></p>`
        : '<p class="e-f">The crosswind is stronger than the airspeed: no heading keeps you on this course.</p>';
    }
    return `<div class="e-ins">${box('tc', 'True course', '°T')}${box('tas', 'True airspeed', 'KTAS')}${box('wd', 'Wind from', '°T')}${box('ws', 'Wind speed', 'kt')}</div><div class="e-out" aria-live="polite">${out}</div>`;
  }

  // ---------------------------------------------------------------- the window
  const HOW = {
    calc: [
      ['Time', 'Turn the disk so the speed index ▲ (60) is under the groundspeed on the outer scale. Find the distance on the outer scale: the time in minutes is under it on the inner scale.'],
      ['Fuel', 'Put ▲ under the fuel flow (GPH) on the outer scale. Over the time on the inner scale, read the fuel on the outer scale.'],
      ['True airspeed', 'In the window, put the pressure altitude over the outside air temperature. Over the calibrated airspeed on the inner scale, read the true airspeed on the outer scale.'],
      ['Decimal point', 'The wheel shows only the digits: 27 can be 2.7, 27 or 270. Decide where the point goes from a rough guess first.'],
    ],
    wind: [
      ['1', 'Turn the ring so the wind direction is under the true index. Slide the grid so the grommet sits on a round number, then mark the wind dot that many knots above the grommet.'],
      ['2', 'Turn the ring so the true course is under the true index.'],
      ['3', 'Slide the grid until the dot sits on the true airspeed arc.'],
      ['4', 'Read the wind correction angle: the dot’s line, left or right of the centre line. Read the groundspeed under the grommet.'],
    ],
  };
  function render() {
    if (!st.open) { host.hidden = true; return; }
    host.hidden = false;
    const r = windReading();
    host.innerHTML = `<div class="e6-head"><b>E6B</b>
        <div class="seg" role="group" aria-label="Side"><button type="button" data-face="calc" aria-pressed="${st.face === 'calc'}">Computer side</button><button type="button" data-face="wind" aria-pressed="${st.face === 'wind'}">Wind side</button></div>
        <div class="seg" role="group" aria-label="How"><button type="button" data-mode="wheel" aria-pressed="${st.mode === 'wheel'}">The wheel</button><button type="button" data-mode="steps" aria-pressed="${st.mode === 'steps'}">Step by step</button></div>
        <button type="button" class="ghost small x" data-e="close" aria-label="Close the E6B">×</button></div>
      <p class="e6-paper">Work it on paper first, then check it here.</p>
      <div class="e6-body">${st.mode === 'wheel' ? (st.face === 'calc' ? calcWheel() : windWheel()) : (st.face === 'calc' ? calcSteps() : windSteps())}</div>
      ${st.mode === 'wheel' ? `<div class="e6-ctl">${st.face === 'calc'
        ? `<span class="rd" aria-live="off">${esc(cursorText())}</span><span class="nudge" role="group" aria-label="Turn the disk"><button type="button" data-n="disk:-1">⟲ 1°</button><button type="button" data-n="disk:-0.2">⟲</button><button type="button" data-n="disk:0.2">⟳</button><button type="button" data-n="disk:1">⟳ 1°</button></span>`
        : `<span class="rd" aria-live="off">${r ? `Grommet on ${f0(r.gs)} kt · dot on the ${f0(r.arc)} arc, ${f0(Math.abs(r.ang))}° ${r.ang >= 0.5 ? 'right' : r.ang <= -0.5 ? 'left' : ''}` : `Grommet on ${f0(st.slide)} kt · no dot yet`}</span>
          <span class="nudge" role="group" aria-label="Turn the ring"><button type="button" data-n="ring:-10">⟲ 10°</button><button type="button" data-n="ring:-1">⟲</button><button type="button" data-n="ring:1">⟳</button><button type="button" data-n="ring:10">⟳ 10°</button></span>
          <span class="nudge" role="group" aria-label="Slide the grid"><button type="button" data-n="slide:5">▲ 5 kt</button><button type="button" data-n="slide:1">▲</button><button type="button" data-n="slide:-1">▼</button><button type="button" data-n="slide:-5">▼ 5 kt</button></span>
          <span class="dotset"><label>Dot <input data-in="dotSpd" inputmode="numeric" value="${esc(String(st.dotSpd))}" aria-label="Wind speed for the dot, knots"> kt above</label><button type="button" data-e="dot">Mark the wind dot</button><button type="button" data-e="erase" ${st.dot ? '' : 'disabled'}>Erase</button></span>`}</div>
        <details class="e6-how"><summary>How to use this side</summary><ol>${HOW[st.face].map(([k, t]) => `<li><b>${esc(k)}</b> ${esc(t)}</li>`).join('')}</ol></details>` : ''}`;
    onChange?.(state());
  }

  // ---------------------------------------------------------------- dragging and keys
  let drag = null;
  const angAt = (e, cx, cy) => { const svg = host.querySelector('svg'), r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, x = (e.clientX - r.left) * vb.width / r.width, y = (e.clientY - r.top) * vb.height / r.height; return { a: Math.atan2(x - cx, cy - y) / D2R, x, y }; };
  host.addEventListener('pointerdown', (e) => {
    const g = e.target.closest('[data-drag]'); if (!g) return;
    const kind = g.dataset.drag, c = st.face === 'calc' ? [180, 180] : WC, p = angAt(e, c[0], c[1]);
    drag = { kind, a0: p.a, y0: p.y, disk: st.disk, cursor: st.cursor, wdisk: st.wdisk, slide: st.slide, c };
    g.setPointerCapture?.(e.pointerId); e.preventDefault();
  });
  host.addEventListener('pointermove', (e) => {
    if (!drag) return; const p = angAt(e, drag.c[0], drag.c[1]), da = sdiff(p.a, drag.a0);
    if (drag.kind === 'disk') st.disk = drag.disk + da;
    if (drag.kind === 'cursor') st.cursor = norm360(drag.cursor + da);
    if (drag.kind === 'ring') st.wdisk = norm360(drag.wdisk - da);
    if (drag.kind === 'slide') st.slide = Math.max(40, Math.min(220, drag.slide + (p.y - drag.y0) / K));
    render();
  });
  const end = () => { drag = null; };
  host.addEventListener('pointerup', end); host.addEventListener('pointercancel', end);
  host.addEventListener('keydown', (e) => {
    const g = e.target.closest('[data-drag]'); if (!g) { if (e.key === 'Escape') { close(); e.stopPropagation(); } return; }
    const k = e.key, big = e.shiftKey ? 5 : 1, kind = g.dataset.drag; let used = true;
    if (kind === 'disk' && (k === 'ArrowLeft' || k === 'ArrowRight')) st.disk += (k === 'ArrowRight' ? 0.2 : -0.2) * big;
    else if (kind === 'cursor' && (k === 'ArrowLeft' || k === 'ArrowRight')) st.cursor = norm360(st.cursor + (k === 'ArrowRight' ? 0.2 : -0.2) * big);
    else if (kind === 'ring' && (k === 'ArrowLeft' || k === 'ArrowRight')) st.wdisk = norm360(st.wdisk + (k === 'ArrowRight' ? 1 : -1) * big);
    else if (kind === 'slide' && (k === 'ArrowUp' || k === 'ArrowDown')) st.slide = Math.max(40, Math.min(220, st.slide + (k === 'ArrowUp' ? 1 : -1) * big));
    else used = false;
    if (used) { e.preventDefault(); render(); host.querySelector(`[data-drag="${kind}"]`)?.focus(); }
  });
  host.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.face) { st.face = b.dataset.face; render(); host.querySelector(`[data-face="${st.face}"]`)?.focus(); return; }
    if (b.dataset.mode) { st.mode = b.dataset.mode; render(); host.querySelector(`[data-mode="${st.mode}"]`)?.focus(); return; }
    if (b.dataset.calc) { st.calc = b.dataset.calc; render(); host.querySelector(`[data-calc="${st.calc}"]`)?.focus(); return; }
    if (b.dataset.n) { const [k, v] = b.dataset.n.split(':'); if (k === 'disk') st.disk += +v; if (k === 'ring') st.wdisk = norm360(st.wdisk + +v); if (k === 'slide') st.slide = Math.max(40, Math.min(220, st.slide + +v)); render(); host.querySelector(`[data-n="${b.dataset.n}"]`)?.focus(); return; }
    if (b.dataset.e === 'close') { close(); return; }
    if (b.dataset.e === 'dot') { const s = n(st.dotSpd); if (s != null && s >= 0) { st.dot = { a: st.wdisk, r: s }; if (live) live.textContent = `Wind dot marked ${s} knots above the grommet, with ${d3(st.wdisk)} under the true index.`; } render(); host.querySelector('[data-e="dot"]')?.focus(); return; }
    if (b.dataset.e === 'erase') { st.dot = null; render(); return; }
  });
  host.addEventListener('input', (e) => {
    const k = e.target.dataset.in; if (!k) return; st.inp[k] = e.target.value; if (k === 'dotSpd') { st.dotSpd = e.target.value; return; }
    // redraw only the result, so the box being typed in keeps its focus
    const o = host.querySelector('.e-out'); if (!o) return;
    const tmp = document.createElement('div'); tmp.innerHTML = st.face === 'calc' ? calcSteps() : windSteps(); o.innerHTML = tmp.querySelector('.e-out').innerHTML; onChange?.(state());
  });

  // ---------------------------------------------------------------- the page's calls
  function open(o = {}) {
    Object.assign(st, { open: true }, o.face ? { face: o.face } : {}, o.mode ? { mode: o.mode } : {}, o.calc ? { calc: o.calc } : {});
    if (o.inp) Object.assign(st.inp, o.inp);
    render(); host.querySelector('.e6-head button[aria-pressed="true"]')?.focus({ preventScroll: true });
  }
  function close() { st.open = false; render(); onChange?.(state()); }
  // put the wheel where the student should have it (for "Show me" and the tests)
  function setDisk(gsOrIndexUnder) { st.disk = th(gsOrIndexUnder > 100 ? gsOrIndexUnder / 10 : gsOrIndexUnder) - th(60); render(); }
  function setCursorAtOuter(v) { st.cursor = th(v >= 100 ? v / 10 : v < 10 ? v * 10 : v); render(); }
  const state = () => ({ open: st.open, face: st.face, mode: st.mode, calc: st.calc, disk: st.disk, cursor: st.cursor, outer: outerAt(st.cursor), inner: innerAt(st.cursor), wdisk: st.wdisk, slide: st.slide, dot: st.dot, wind: windReading(), inp: { ...st.inp } });
  return { open, close, toggle: () => (st.open ? close() : open()), state, setDisk, setCursorAtOuter,
    setRing: (d) => { st.wdisk = norm360(d); render(); }, setSlide: (s) => { st.slide = s; render(); }, markDot: (spd) => { st.dot = { a: st.wdisk, r: spd }; render(); },
    setTasWindow: (paFt, oatC) => { st.disk = 360 * LOG(Math.sqrt((1 / pressRatio(paFt)) * ((oatC + 273.15) / 288.15))); render(); },
    get isOpen() { return st.open; } };
}
