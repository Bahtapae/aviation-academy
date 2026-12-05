// Diagram cards for Section 3. Each returns an SVG string; the UI puts it on the card beside the airplane.
// Where a diagram only shows a shape (a drag curve, airflow, a lift curve) it says so on the card.
const C = { lift: '#1D5FA8', weight: '#3A444B', thrust: '#A8236E', drag: '#C25E0C', par: '#7A4DB3', ind: '#C25E0C', rw: '#0E7C86', chord: '#18232B', path: '#A8236E', hor: '#5B7A2E', muted: '#6A757C', ok: '#1E7A46', no: '#B3261E' };
export const COLORS = C;
const D2R = Math.PI / 180;
const f1 = (n) => (Math.round(n * 10) / 10).toFixed(1);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// NACA 2412 (the 172's wing section family, used here as a typical cambered airfoil)
function naca(x) { const m = 0.02, p = 0.4, t = 0.12; const yt = 5 * t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4); const yc = x < p ? (m / (p * p)) * (2 * p * x - x * x) : (m / ((1 - p) ** 2)) * (1 - 2 * p + 2 * p * x - x * x); return [yc + yt, yc - yt]; }
// airfoil outline, nose to the right, chord `c` px, its quarter-chord at (cx, cy), nose up `pitch` degrees
function foil(cx, cy, c, pitch) {
  const th = pitch * D2R, pts = [];
  const put = (x, y) => { const u = (0.25 - x) * c, v = y * c; return [cx + u * Math.cos(th) - v * Math.sin(th), cy - (u * Math.sin(th) + v * Math.cos(th))]; };
  for (let i = 0; i <= 40; i++) { const x = 0.5 - 0.5 * Math.cos((Math.PI * i) / 40); pts.push(put(x, naca(x)[0])); }
  for (let i = 40; i >= 0; i--) { const x = 0.5 - 0.5 * Math.cos((Math.PI * i) / 40); pts.push(put(x, naca(x)[1])); }
  return { d: 'M' + pts.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join(' L') + ' Z', le: put(0, 0), te: put(1, 0), put };
}
const arrowDef = (id, color) => `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${color}"/></marker>`;
const defs = () => `<defs>${Object.entries(C).map(([k, v]) => arrowDef('ah-' + k, v)).join('')}</defs>`;
const line = (x1, y1, x2, y2, color, { w = 2.2, dash = '', arrow = '', cls = '' } = {}) => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${color}" stroke-width="${w}" ${dash ? `stroke-dasharray="${dash}"` : ''} ${arrow ? `marker-end="url(#ah-${arrow})"` : ''} class="${cls}" stroke-linecap="round"/>`;
const text = (x, y, s, color = C.chord, { size = 12, anchor = 'start', weight = 700, bg = false } = {}) => `${bg ? `<text x="${f1(x)}" y="${f1(y)}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" stroke="#F4F7F2" stroke-width="4" stroke-linejoin="round" fill="none">${esc(s)}</text>` : ''}<text x="${f1(x)}" y="${f1(y)}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${color}">${esc(s)}</text>`;
function arc(cx, cy, r, a0, a1, color) {
  // angles in degrees, maths sense (anticlockwise from +x), drawn on screen (y down)
  const p = (a) => [cx + r * Math.cos(a * D2R), cy - r * Math.sin(a * D2R)], [x0, y0] = p(a0), [x1, y1] = p(a1);
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0, sweep = a1 > a0 ? 0 : 1;
  return `<path d="M${f1(x0)} ${f1(y0)} A${r} ${r} 0 ${large} ${sweep} ${f1(x1)} ${f1(y1)}" fill="none" stroke="${color}" stroke-width="2.4"/>`;
}

// ---------- a wing section with the lines that define angle of attack ----------
// o: { pitch, path (flight path angle, deg), show: { chord, path, rw, hor, aoa }, pick: [lines picked], pickable, mark: {line: 'ok'|'no'} }
export function wingSection(o) {
  const W = 440, H = 250, cx = 215, cy = 128, c = 200, s = o.show || {};
  const f = foil(cx, cy, c, o.pitch), out = [defs()];
  const hit = (key, inner) => o.pickable ? `<g class="pick${(o.pick || []).includes(key) ? ' on' : ''}" data-line="${key}" role="button" tabindex="0" aria-label="${key === 'chord' ? 'Chord line' : key === 'rw' ? 'Relative wind' : key === 'path' ? 'Flight path' : 'Horizon'}">${inner}</g>` : inner;
  const mk = (key) => (o.mark && o.mark[key] ? (o.mark[key] === 'ok' ? C.ok : C.no) : null);
  if (s.hor) out.push(hit('hor', `${line(10, cy, W - 10, cy, mk('hor') || C.hor, { w: 2, dash: '7 6' })}<line x1="10" y1="${cy}" x2="${W - 10}" y2="${cy}" stroke="transparent" stroke-width="18" class="hit"/>${text(14, cy - 6, 'Horizon', mk('hor') || C.hor, { bg: true })}`));
  out.push(`<path d="${f.d}" fill="#DDE3E6" stroke="#3A444B" stroke-width="1.6"/>`);
  if (s.chord) {
    const th = o.pitch * D2R, ex = 70, [lx, ly] = f.le, [tx, ty] = f.te;
    const a = [tx - ex * Math.cos(th), ty + ex * Math.sin(th)], b = [lx + ex * Math.cos(th), ly - ex * Math.sin(th)];
    out.push(hit('chord', `${line(a[0], a[1], b[0], b[1], mk('chord') || C.chord, { w: 2.2, dash: '10 5' })}<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="transparent" stroke-width="18" class="hit"/>${text(a[0] + 2, a[1] + 16, 'Chord line', mk('chord') || C.chord, { bg: true })}`));
  }
  if (s.path) {
    const g = o.path * D2R, L = 120, [x0, y0] = [cx + 10, cy - 70];
    out.push(hit('path', `${line(x0, y0, x0 + L * Math.cos(g), y0 - L * Math.sin(g), mk('path') || C.path, { w: 3, arrow: 'path' })}<line x1="${x0}" y1="${y0}" x2="${f1(x0 + L * Math.cos(g))}" y2="${f1(y0 - L * Math.sin(g))}" stroke="transparent" stroke-width="18" class="hit"/>${text(x0 + 4, y0 - 10 - (o.path > 0 ? L * Math.sin(g) * 0.5 : 0), 'Flight path', mk('path') || C.path, { bg: true })}`));
  }
  if (s.rw) {
    // the air meets the wing from the direction the airplane is moving toward, parallel to the flight path, opposite in direction
    const g = o.path * D2R, [lx, ly] = f.le, ux = Math.cos(g), uy = -Math.sin(g), nx = -uy, ny = ux;
    const parts = [];
    for (const k of [-34, 0, 34]) {
      const sx = lx + ux * 120 + nx * k, sy = ly + uy * 120 + ny * k, ex = lx + ux * 22 + nx * k, ey = ly + uy * 22 + ny * k;
      parts.push(line(sx, sy, ex, ey, mk('rw') || C.rw, { w: k === 0 ? 3 : 1.6, arrow: 'rw' }));
    }
    parts.push(`<line x1="${f1(lx + ux * 120)}" y1="${f1(ly + uy * 120)}" x2="${f1(lx + ux * 22)}" y2="${f1(ly + uy * 22)}" stroke="transparent" stroke-width="22" class="hit"/>`);
    parts.push(text(Math.min(W - 6, lx + ux * 120), ly + uy * 120 + 52, 'Relative wind', mk('rw') || C.rw, { anchor: 'end', bg: true }));
    out.push(hit('rw', parts.join('')));
  }
  if (s.aoa) {
    const [lx, ly] = f.le, a = o.pitch - o.path;
    out.push(arc(lx, ly, 62, Math.min(o.path, o.pitch), Math.max(o.path, o.pitch), C.path));
    out.push(text(lx + 66, ly - 62 * Math.sin(((o.pitch + o.path) / 2) * D2R) + 4, `Angle of attack ${Math.round(a)}°`, C.path, { size: 13, bg: true }));
  }
  if (s.pitchArc) {
    const [lx, ly] = f.le;
    out.push(arc(lx, ly, 92, 0, o.pitch, C.hor));
    out.push(text(lx + 96, ly - 92 * Math.sin((o.pitch / 2) * D2R) + 14, `Pitch attitude ${Math.round(o.pitch)}°`, C.hor, { size: 12, bg: true }));
  }
  if (o.caption) out.push(text(10, H - 8, o.caption, C.muted, { size: 11, weight: 400 }));
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || 'Wing cross-section')}">${out.join('')}</svg>`;
}

// ---------- two frozen airplanes side by side: attitude and flight path visible, the angle revealed after ----------
// a, b: { pitch, path, label } ; reveal: draw chord line, relative wind and the angle on both; pick: 'a'|'b'
export function twoPlanes({ a, b, reveal = false, pick = null, mark = null, crit = null }) {
  const W = 440, H = 230, out = [defs()];
  const one = (p, ox, key) => {
    const cx = ox + 110, cy = 120, th = p.pitch * D2R, g = p.path * D2R;
    const R = (u, v) => [cx + u * Math.cos(th) - v * Math.sin(th), cy - (u * Math.sin(th) + v * Math.cos(th))];
    const body = [[64, 0], [56, 8], [20, 10], [-60, 6], [-80, 4], [-86, 22], [-94, 22], [-92, 2], [-62, -4], [10, -8], [56, -6]].map(([u, v]) => R(u, v));
    const wing = [[30, 13], [-8, 13], [-8, 9], [30, 9]].map(([u, v]) => R(u, v));
    const tail = [[-70, 4], [-96, 4], [-96, 1], [-70, 1]].map(([u, v]) => R(u, v));
    const poly = (pts, fill) => `<path d="M${pts.map((q) => q.map(f1).join(' ')).join(' L')} Z" fill="${fill}" stroke="#3A444B" stroke-width="1.2"/>`;
    const border = mark && mark[key] ? (mark[key] === 'ok' ? C.ok : C.no) : pick === key ? '#1D5FA8' : 'rgba(24,35,43,.18)';
    out.push(`<g class="${pick !== undefined ? 'pick' : ''}" data-plane="${key}"><rect x="${ox + 4}" y="6" width="${212}" height="${H - 12}" rx="10" fill="${pick === key ? 'rgba(29,95,168,.07)' : '#fff'}" stroke="${border}" stroke-width="${pick === key || (mark && mark[key]) ? 3 : 1.2}"/>`);
    out.push(`<clipPath id="cp-${key}"><rect x="${ox + 5}" y="7" width="210" height="${H - 14}" rx="9"/></clipPath><g clip-path="url(#cp-${key})">`);
    out.push(text(ox + 16, 26, p.label, C.chord, { size: 14 }));
    out.push(line(ox + 10, cy, ox + 210, cy, C.hor, { w: 1.2, dash: '5 5' }));
    // the flight path: where it came from (dots) and where it is going (arrow)
    const ux = Math.cos(g), uy = -Math.sin(g);
    for (let i = 1; i <= 5; i++) out.push(`<circle cx="${f1(cx - ux * (24 + i * 14))}" cy="${f1(cy - uy * (24 + i * 14))}" r="2.2" fill="${C.path}" opacity="${1 - i * 0.15}"/>`);
    out.push(line(cx + ux * 30, cy + uy * 30, cx + ux * 92, cy + uy * 92, C.path, { w: 2.6, arrow: 'path' }));
    out.push(text(cx + ux * 92 + (uy > 0.2 ? 6 : 0), cy + uy * 92 + (uy < -0.2 ? -8 : 16), 'flight path', C.path, { size: 11, anchor: 'end', bg: true }));
    out.push(poly(body, '#F1F3F5'), poly(wing, '#C9D1D6'), poly(tail, '#C9D1D6'));
    out.push(text(ox + 16, H - 34, `Nose ${p.pitch >= 0 ? p.pitch + '° up' : -p.pitch + '° down'}`, C.hor, { size: 12 }));
    if (reveal) {
      const ch0 = R(-120, 11), ch1 = R(95, 11);
      out.push(line(ch0[0], ch0[1], ch1[0], ch1[1], C.chord, { w: 2, dash: '8 4' }));
      const le = R(30, 11);
      for (const k of [0]) out.push(line(le[0] + ux * 88, le[1] + uy * 88, le[0] + ux * 16, le[1] + uy * 16, C.rw, { w: 2.6, arrow: 'rw' }));
      out.push(arc(le[0], le[1], 46, Math.min(p.path, p.pitch), Math.max(p.path, p.pitch), C.path));
      const aoa = p.pitch - p.path;
      out.push(text(ox + 16, H - 16, `Angle of attack ${aoa}°${crit && aoa >= crit - 3 ? ': near critical' : ''}`, C.path, { size: 12.5 }));
    } else out.push(text(ox + 16, H - 16, 'Angle of attack: ?', C.muted, { size: 12 }));
    out.push('</g></g>');
  };
  one(a, 0, 'a'); one(b, 220, 'b');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Two airplanes, A and B, with their nose attitudes and flight paths">${out.join('')}</svg>`;
}

// ---------- drag against airspeed: parasite, induced and total (shape only) ----------
export const DRAG = { vmin: 68, par: (v) => 0.5 * (v / 68) ** 2, ind: (v) => 0.5 * (68 / v) ** 2 };
DRAG.tot = (v) => DRAG.par(v) + DRAG.ind(v);
export function dragGraph({ v = 100, show = { par: true, ind: true, tot: true }, min = false, x0 = 50, x1 = 130 }) {
  const W = 440, H = 250, L = 46, R = 424, T = 18, B = 206, ymax = 2.6;
  const X = (s) => L + ((s - x0) / (x1 - x0)) * (R - L), Y = (d) => B - (Math.min(d, ymax) / ymax) * (B - T);
  const path = (fn) => { let d = ''; for (let s = x0; s <= x1; s += 1) d += (d ? ' L' : 'M') + f1(X(s)) + ' ' + f1(Y(fn(s))); return d; };
  const out = [defs(), `<rect x="${L}" y="${T}" width="${R - L}" height="${B - T}" fill="#fff" stroke="rgba(24,35,43,.15)"/>`];
  for (let s = 60; s <= 130; s += 10) out.push(line(X(s), B, X(s), B + 4, C.muted, { w: 1 }), text(X(s), B + 16, String(s), C.muted, { size: 11, anchor: 'middle', weight: 400 }));
  out.push(text((L + R) / 2, H - 4, 'Indicated airspeed (knots)', C.muted, { size: 11, anchor: 'middle', weight: 400 }));
  out.push(`<text x="14" y="${(T + B) / 2}" font-size="11" fill="${C.muted}" text-anchor="middle" transform="rotate(-90 14 ${(T + B) / 2})">Drag</text>`);
  if (show.par) out.push(`<path d="${path(DRAG.par)}" fill="none" stroke="${C.par}" stroke-width="2.6"/>`, text(X(122), Y(DRAG.par(122)) - 8, 'Parasite', C.par, { anchor: 'end', bg: true }));
  if (show.ind) out.push(`<path d="${path(DRAG.ind)}" fill="none" stroke="${C.ind}" stroke-width="2.6"/>`, text(X(58), Y(DRAG.ind(58)) - 10, 'Induced', C.ind, { bg: true }));
  if (show.tot) out.push(`<path d="${path(DRAG.tot)}" fill="none" stroke="${C.chord}" stroke-width="3.2"/>`, text(X(126), Y(DRAG.tot(126)) - 8, 'Total', C.chord, { anchor: 'end', bg: true }));
  if (min) { out.push(line(X(68), Y(DRAG.tot(68)) + 4, X(68), B, C.ok, { w: 1.6, dash: '4 4' }), `<circle cx="${X(68)}" cy="${Y(DRAG.tot(68))}" r="6" fill="${C.ok}"/>`, text(X(68) + 8, Y(DRAG.tot(68)) + 22, 'Least total drag', C.ok, { bg: true })); }
  // the current airspeed: a line and a dot on each curve shown
  out.push(line(X(v), T, X(v), B, '#1D5FA8', { w: 2 }));
  for (const [k, fn, col] of [['par', DRAG.par, C.par], ['ind', DRAG.ind, C.ind], ['tot', DRAG.tot, C.chord]]) if (show[k]) out.push(`<circle cx="${f1(X(v))}" cy="${f1(Y(fn(v)))}" r="5" fill="${col}" stroke="#fff" stroke-width="1.5"/>`);
  out.push(text(Math.min(R - 4, X(v) + 6), T + 14, `${Math.round(v)} kt`, '#1D5FA8', { anchor: X(v) > R - 60 ? 'end' : 'start', bg: true }));
  out.push(`<rect class="drag-hit" x="${L}" y="${T}" width="${R - L}" height="${B - T}" fill="transparent" style="cursor:ew-resize"/>`);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Drag against airspeed" data-x0="${x0}" data-x1="${x1}" data-l="${L}" data-r="${R}">${out.join('')}</svg>`;
}

// ---------- lift against angle of attack (shape only), with the critical angle ----------
export function liftCurve({ aoa, crit = 16, mark = true }) {
  const W = 440, H = 160, L = 40, R = 424, T = 14, B = 128, X = (a) => L + (a / 22) * (R - L), cl = (a) => (a <= crit ? 0.25 + a * 0.085 : Math.max(0.6, 0.25 + crit * 0.085 - (a - crit) * 0.16)), Y = (c) => B - (c / 1.8) * (B - T);
  let d = ''; for (let a = 0; a <= 22; a += 0.25) d += (d ? ' L' : 'M') + f1(X(a)) + ' ' + f1(Y(cl(a)));
  const out = [defs(), `<rect x="${L}" y="${T}" width="${R - L}" height="${B - T}" fill="#fff" stroke="rgba(24,35,43,.15)"/>`, `<path d="${d}" fill="none" stroke="${C.lift}" stroke-width="3"/>`];
  for (let a = 0; a <= 20; a += 5) out.push(text(X(a), B + 14, a + '°', C.muted, { size: 11, anchor: 'middle', weight: 400 }));
  out.push(text((L + R) / 2, H - 4, 'Angle of attack', C.muted, { size: 11, anchor: 'middle', weight: 400 }), `<text x="13" y="${(T + B) / 2}" font-size="11" fill="${C.muted}" text-anchor="middle" transform="rotate(-90 13 ${(T + B) / 2})">Lift</text>`);
  out.push(line(X(crit), T, X(crit), B, C.no, { w: 1.4, dash: '4 4' }), text(X(crit) + 4, T + 12, 'Critical angle', C.no, { size: 11, bg: true }));
  if (mark) out.push(`<circle cx="${f1(X(aoa))}" cy="${f1(Y(cl(aoa)))}" r="6" fill="${aoa > crit ? C.no : C.lift}" stroke="#fff" stroke-width="1.5"/>`);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Lift against angle of attack">${out.join('')}</svg>`;
}

// ---------- airflow over a wing at an angle of attack: attached, then separating past the critical angle ----------
export function airflow({ aoa, crit = 16, labels = true }) {
  const W = 440, H = 230, cx = 210, cy = 120, c = 190, f = foil(cx, cy, c, aoa), out = [defs()];
  // streamlines in the wind's frame (wind from the right, horizontal). Lines near the upper surface follow it until the
  // separation point, which creeps forward from the trailing edge as the angle nears critical; beyond it they break up.
  const sepFrac = aoa < crit - 6 ? 1 : aoa < crit ? 1 - ((aoa - (crit - 6)) / 6) * 0.35 : 0.2;   // fraction of chord (from LE) still attached
  const th = aoa * D2R;
  const surf = (x) => f.put(x, naca(x)[0]);
  for (const k of [16, 32, 52, 76]) {
    let d = `M${W - 6} ${f1(cy - 34 - k * 0.9)}`; const pts = [];
    for (let i = 0; i <= 40; i++) {
      const x = i / 40; if (x > sepFrac + 0.02 && k < 40) break;
      const [sx, sy] = surf(x); pts.push([sx, sy - k * 0.55 - 4]);
    }
    pts.forEach(([x, y]) => (d += ` L${f1(x)} ${f1(y)}`));
    if (sepFrac >= 1 || k >= 40) { const [ex, ey] = pts[pts.length - 1]; d += ` L${f1(ex - 70)} ${f1(ey + 10 + th * 30)} L10 ${f1(ey + 18 + th * 40)}`; }
    out.push(`<path d="${d}" fill="none" stroke="${C.rw}" stroke-width="1.8" opacity=".9"/>`);
  }
  // below the wing the flow stays attached
  for (const k of [18, 44]) {
    let d = `M${W - 6} ${f1(cy + 18 + k * 0.8 - th * 60)}`;
    for (let i = 0; i <= 40; i++) { const x = i / 40, [sx, sy] = f.put(x, naca(x)[1]); d += ` L${f1(sx)} ${f1(sy + k * 0.6 + 4)}`; }
    d += ' L10 ' + f1(cy + 26 + k * 0.6 + th * 30);
    out.push(`<path d="${d}" fill="none" stroke="${C.rw}" stroke-width="1.8" opacity=".9"/>`);
  }
  out.push(`<path d="${f.d}" fill="#DDE3E6" stroke="#3A444B" stroke-width="1.6"/>`);
  if (sepFrac < 1) {
    // a churning wake behind the separation point
    const n = sepFrac < 0.5 ? 7 : 3;
    for (let i = 0; i < n; i++) { const x = sepFrac + (i / n) * (1.25 - sepFrac), [sx, sy] = surf(Math.min(1, x)); const dx = x > 1 ? -(x - 1) * c : 0; out.push(`<circle cx="${f1(sx + dx)}" cy="${f1(sy - 14 - i * 2.5)}" r="${6 + i * 1.6}" fill="none" stroke="${C.no}" stroke-width="1.6" stroke-dasharray="5 4" opacity=".85"/>`); }
    if (labels) { const [sx, sy] = surf(sepFrac); out.push(`<circle cx="${f1(sx)}" cy="${f1(sy)}" r="4" fill="${C.no}"/>`, text(sx - 6, sy - 40, aoa > crit ? 'Airflow separated: stalled' : 'Separation begins', C.no, { anchor: 'end', bg: true })); }
  }
  out.push(text(W - 8, 18, 'Relative wind', C.rw, { anchor: 'end', bg: true }), line(W - 20, 28, W - 90, 28, C.rw, { w: 2.4, arrow: 'rw' }));
  out.push(text(10, H - 8, `Angle of attack ${Math.round(aoa)}°. Airflow drawn as an illustration.`, C.muted, { size: 11, weight: 400 }));
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Airflow over a wing at ${Math.round(aoa)} degrees angle of attack">${out.join('')}</svg>`;
}

// ---------- the lift vector in a bank, seen from behind ----------
export function bankLift({ bank, lift, weight = 1, showParts = true, level = true }) {
  const W = 440, H = 250, cx = 220, cy = 150, s = 70, b = bank * D2R, out = [defs()];
  const ux = Math.sin(b), uy = -Math.cos(b);    // lift direction on screen (right bank tilts it right)
  out.push(line(20, cy + 60, W - 20, cy + 60, C.hor, { w: 1.2, dash: '6 6' }));
  // the airplane from behind: wings, fuselage, fin
  const wx = Math.cos(b) * 120, wy = Math.sin(b) * 120;
  out.push(`<line x1="${f1(cx - wx)}" y1="${f1(cy - wy)}" x2="${f1(cx + wx)}" y2="${f1(cy + wy)}" stroke="#3A444B" stroke-width="7" stroke-linecap="round"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="14" fill="#F1F3F5" stroke="#3A444B" stroke-width="2"/>`);
  out.push(`<line x1="${cx}" y1="${cy}" x2="${f1(cx + ux * -26 * -1)}" y2="${f1(cy + uy * 26)}" stroke="#3A444B" stroke-width="5"/>`);
  out.push(line(cx, cy, cx + ux * s * lift, cy + uy * s * lift, C.lift, { w: 4, arrow: 'lift' }), text(cx + ux * s * lift + 8, cy + uy * s * lift, `Lift ${lift.toFixed(2)}`, C.lift, { bg: true }));
  if (showParts && bank > 1) {
    const vy = -Math.cos(b) * lift, hx = Math.sin(b) * lift;
    out.push(line(cx, cy, cx, cy + vy * s, C.lift, { w: 2.4, dash: '6 4', arrow: 'lift' }), text(cx - 8, cy + vy * s - 6, `Vertical ${(-vy).toFixed(2)}`, C.lift, { anchor: 'end', bg: true }));
    out.push(line(cx, cy, cx + hx * s, cy, C.thrust, { w: 2.4, dash: '6 4', arrow: 'thrust' }), text(cx + hx * s + 6, cy + 18, 'Horizontal: turns the airplane', C.thrust, { size: 11, anchor: hx * s > 120 ? 'end' : 'start', bg: true }));
  }
  out.push(line(cx, cy, cx, cy + s * weight, C.weight, { w: 4, arrow: 'weight' }), text(cx + 8, cy + s * weight + 4, 'Weight 1.00', C.weight, { bg: true }));
  out.push(text(10, H - 8, level ? 'Seen from behind. Forces as multiples of the airplane’s weight.' : 'Seen from behind. Total lift held the same as in level flight.', C.muted, { size: 11, weight: 400 }));
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Lift and weight in a ${Math.round(bank)} degree bank, seen from behind">${out.join('')}</svg>`;
}

// ---------- two approaches to the same runway, side view (heights exaggerated so the angles can be seen) ----------
// a, b: { flaps, angle (deg, illustrative), pitch }; reveal: draw both paths and attitudes
export function approaches({ a, b, reveal = false, which = null }) {
  const W = 440, H = 240, gx = 410, gy = 196, out = [defs(), line(10, gy, W - 10, gy, '#6E7A52', { w: 2 })];
  out.push(`<rect x="${gx - 120}" y="${gy - 3}" width="126" height="6" fill="#4E5254"/>`, text(gx - 60, gy + 18, 'Runway', C.muted, { size: 11, anchor: 'middle', weight: 400 }));
  const ex = 3;   // vertical exaggeration
  const plane = (x, y, pitch, col, lab, below) => { const th = pitch * D2R, R = (u, v) => [x + u * Math.cos(th) - v * Math.sin(th), y - (u * Math.sin(th) + v * Math.cos(th))]; const pts = [[16, 0], [10, 3], [-14, 2], [-20, 8], [-23, 8], [-22, 0], [8, -3]].map(([u, v]) => R(u, v)); return `<path d="M${pts.map((p) => p.map(f1).join(' ')).join(' L')} Z" fill="#fff" stroke="${col}" stroke-width="2"/>${text(x, below ? y + 24 : y - 14, lab, col, { size: 12, anchor: 'middle', bg: true })}`; };
  const P = (p, col, lab, below, at) => {
    const g = Math.tan(p.angle * D2R) * ex, x0 = 40, y0 = gy - (gx - 120 - x0) * g, px = x0 + (gx - 120 - x0) * at;
    return `${line(x0, y0, gx - 120, gy, col, { w: 3 })}${plane(px, gy - (gx - 120 - px) * g, -p.angle + p.aoa, col, lab, below)}${text(x0, below ? y0 + 20 : y0 - 10, `${lab}: flaps ${p.flaps}°, about ${p.angle}° path`, col, { size: 11.5, bg: true })}`;
  };
  if (reveal) { out.push(P(a, '#1D5FA8', 'A', true, 0.62), P(b, '#A8236E', 'B', false, 0.38)); out.push(text(10, 16, 'Heights drawn 3 times taller than true, so the angles show.', C.muted, { size: 11, weight: 400 })); }
  else { out.push(text(40, 60, '?', '#1D5FA8', { size: 26 }), text(90, 100, '?', '#A8236E', { size: 26 }), text(10, 16, 'Same airplane, weight and airspeed. Only the flaps differ.', C.muted, { size: 11.5, weight: 400 })); }
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Two approaches to the same runway">${out.join('')}</svg>`;
}

// ---------- induced drag in ground effect, against height of the wing above the surface ----------
// The FAA PHAK gives three points: at a height equal to the span, about 1.4% less induced drag; at a quarter span, 23.5%;
// at a tenth of the span, 47.6%. Between them the curve is interpolated (log scale of height).
export const GE = [[0.1, 47.6], [0.25, 23.5], [1.0, 1.4], [1.5, 0]];
export function geReduction(hb) {
  if (hb <= GE[0][0]) return GE[0][1]; if (hb >= 1.5) return 0;
  for (let i = 0; i < GE.length - 1; i++) { const [h0, r0] = GE[i], [h1, r1] = GE[i + 1]; if (hb <= h1) { const t = (Math.log(hb) - Math.log(h0)) / (Math.log(h1) - Math.log(h0)); return r0 + (r1 - r0) * t; } }
  return 0;
}
export function groundEffectGraph({ hb }) {
  const W = 440, H = 170, L = 44, R = 424, T = 14, B = 132, X = (h) => L + (Math.min(h, 1.5) / 1.5) * (R - L), Y = (r) => B - (r / 50) * (B - T);
  let d = ''; for (let h = 0.1; h <= 1.5; h += 0.01) d += (d ? ' L' : 'M') + f1(X(h)) + ' ' + f1(Y(geReduction(h)));
  const out = [defs(), `<rect x="${L}" y="${T}" width="${R - L}" height="${B - T}" fill="#fff" stroke="rgba(24,35,43,.15)"/>`, `<path d="${d}" fill="none" stroke="${C.ind}" stroke-width="3"/>`];
  for (const [h, r] of GE.slice(0, 3)) out.push(`<circle cx="${f1(X(h))}" cy="${f1(Y(r))}" r="4.5" fill="#fff" stroke="${C.ind}" stroke-width="2"/>`, text(X(h) + 6, Y(r) - 6, `${r}%`, C.ind, { size: 11, bg: true }));
  for (const [h, s] of [[0.25, '¼'], [0.5, '½'], [1, '1'], [1.5, '1½']]) out.push(text(X(h), B + 14, s, C.muted, { size: 11, anchor: 'middle', weight: 400 }));
  out.push(text((L + R) / 2, H - 4, 'Height of the wing above the surface, in wingspans', C.muted, { size: 11, anchor: 'middle', weight: 400 }));
  out.push(`<text x="13" y="${(T + B) / 2}" font-size="10.5" fill="${C.muted}" text-anchor="middle" transform="rotate(-90 13 ${(T + B) / 2})">Less induced drag</text>`);
  out.push(line(X(hb), T, X(hb), B, '#1D5FA8', { w: 2 }), `<circle cx="${f1(X(hb))}" cy="${f1(Y(geReduction(hb)))}" r="6" fill="#1D5FA8" stroke="#fff" stroke-width="1.5"/>`);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Induced drag reduction in ground effect">${out.join('')}</svg>`;
}

// ---------- wake vortices near the ground, seen from above, with a crosswind ----------
// Each vortex moves outward over the ground at about 2-3 knots (AIM 7-4-4); the wind adds to one and subtracts from the other.
export function wakeTop({ wind = 0, secs = 60, reveal = true }) {
  const W = 440, H = 220, cx = 220, rw = 46, out = [defs()];
  const mPerPx = 1.1;   // 1 px = 1.1 m
  out.push(`<rect x="0" y="0" width="${W}" height="${H}" fill="#9DB27F" opacity=".35"/>`, `<rect x="0" y="${cx - rw / 2 - 30}" width="${W}" height="${rw / mPerPx}" fill="#4E5254" transform="translate(0 0)"/>`);
  const y0 = cx - rw / 2 - 30 + rw / mPerPx / 2;
  out.push(line(0, y0, W, y0, '#F2F2EC', { w: 1.4, dash: '14 10' }), text(8, y0 - rw / mPerPx / 2 - 6, 'Runway, seen from above', C.chord, { size: 11, bg: true }));
  if (wind) { const dir = wind > 0 ? 1 : -1; out.push(line(22, dir > 0 ? 30 : H - 30, 22, dir > 0 ? 70 : H - 70, C.rw, { w: 3, arrow: 'rw' }), text(32, dir > 0 ? 30 : H - 26, `Wind ${Math.abs(wind)} kt`, C.rw, { size: 11.5, anchor: 'start', bg: true })); }
  if (reveal) {
    const kt = 0.514;
    for (const side of [-1, 1]) {
      // side -1: the vortex from the left wingtip (top of the picture), +1: right
      for (let k = 0; k <= 4; k++) {
        const t = (secs * k) / 4, move = (side * 2.5 + wind) * kt * t, y = y0 + side * 17 / mPerPx + move / mPerPx;
        out.push(`<circle cx="${60 + k * 80}" cy="${f1(Math.max(6, Math.min(H - 6, y)))}" r="${k ? 7 : 5}" fill="none" stroke="${side < 0 ? C.thrust : C.lift}" stroke-width="2.4" opacity="${0.4 + k * 0.15}"/>`);
      }
      out.push(text(60 + 4 * 80 - 12, Math.max(14, Math.min(H - 6, y0 + side * 17 / mPerPx + (side * 2.5 + wind) * kt * secs / mPerPx)) + 4, side < 0 ? 'left vortex' : 'right vortex', side < 0 ? C.thrust : C.lift, { size: 11, anchor: 'end', bg: true }));
    }
    for (let k = 0; k <= 4; k++) out.push(text(60 + k * 80, H - 6, `${Math.round((secs * k) / 4)} s`, C.muted, { size: 10.5, anchor: 'middle', weight: 400 }));
  }
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Wake vortices drifting over a runway">${out.join('')}</svg>`;
}

// ---------- the four forces as a side-view sketch (used in written questions) ----------
export function climbSketch({ path = 0, pitch = 0 }) {
  return wingSection({ pitch, path, show: { chord: true, path: true, rw: true, hor: true } });
}

// ---------- the horizontal tail from the side: stabilizer, elevator and trim tab (not to scale) ----------
// elev: elevator trailing edge up (+) or down (-), degrees; tab: tab trailing edge down (+) or up (-) relative to the elevator
export function tailSketch({ elev = 0, tab = 0, labels = true, air = true }) {
  const W = 440, H = 200, hx = 250, hy = 92, out = [defs()], R = (a) => a * D2R;
  const stab = `M420 ${hy} C405 ${hy - 16} 370 ${hy - 18} 320 ${hy - 13} L${hx} ${hy - 7} L${hx} ${hy + 7} L320 ${hy + 11} C370 ${hy + 14} 405 ${hy + 13} 420 ${hy} Z`;
  out.push(line(10, hy, 430, hy, C.hor, { w: 1, dash: '4 6' }));
  out.push(`<path d="${stab}" fill="#E8ECEF" stroke="#3A444B" stroke-width="1.6"/>`);
  const L = 130, ea = R(elev), ex = hx - L * Math.cos(ea), ey = hy - L * Math.sin(ea), nx = Math.sin(ea), ny = Math.cos(ea);
  out.push(`<path d="M${hx} ${hy - 7} L${f1(ex - nx * 2)} ${f1(ey - ny * 2)} L${f1(ex + nx * 2)} ${f1(ey + ny * 2)} L${hx} ${hy + 7} Z" fill="#C9D1D6" stroke="#3A444B" stroke-width="1.6"/>`);
  const T = 48, ta = R(elev - tab), tx = ex - T * Math.cos(ta), ty = ey - T * Math.sin(ta);
  out.push(line(ex, ey, tx, ty, C.thrust, { w: 5 }));
  out.push(`<circle cx="${f1(ex)}" cy="${f1(ey)}" r="3.4" fill="#fff" stroke="#3A444B" stroke-width="1.4"/>`, `<circle cx="${hx}" cy="${hy}" r="3.6" fill="#fff" stroke="#3A444B" stroke-width="1.4"/>`);
  if (labels) {
    out.push(text(350, hy + 34, 'Stabilizer (fixed)', C.muted, { size: 11.5, anchor: 'middle', weight: 400 }));
    out.push(text((hx + ex) / 2 + 6, Math.max(ey, hy) + 26, `Elevator${Math.abs(elev) > 0.5 ? `: trailing edge ${elev > 0 ? 'up' : 'down'}` : ''}`, C.lift, { size: 12.5, anchor: 'middle', bg: true }));
    out.push(text(Math.min(tx, ex) - 2, Math.min(ty, ey) - 12, `Trim tab${Math.abs(tab) > 0.5 ? ` ${tab > 0 ? 'down' : 'up'}` : ''}`, C.thrust, { size: 12.5, anchor: 'start', bg: true }));
    if (air && Math.abs(tab) > 0.5) {
      const mx = (ex + tx) / 2, my = (ey + ty) / 2, d = tab > 0 ? 1 : -1;
      out.push(line(mx, my + d * 40, mx, my + d * 9, C.rw, { w: 2.8, arrow: 'rw' }));
      out.push(text(16, H - 28, `Air pushes the tab ${tab > 0 ? 'up' : 'down'}, which holds the elevator ${tab > 0 ? 'up' : 'down'}.`, C.rw, { size: 12, bg: true }));
    }
  }
  out.push(text(16, H - 8, 'Side view, nose to the right. Not to scale; angles exaggerated.', C.muted, { size: 11, weight: 400 }));
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="The horizontal tail from the side, with the elevator and trim tab">${out.join('')}</svg>`;
}
