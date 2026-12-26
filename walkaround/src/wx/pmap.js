// Section 6, Weather: the big weather map (lessons "High and low pressure" and "The big weather maps"), and two small
// figures about pressure. The map is computed: a field of pressure from a few highs and lows, the isobars every 4 mb, and
// at every point the wind that this pressure makes, with the forces of the Aviation Weather Handbook (FAA-H-8083-28B, 10.3
// to 10.5): the pressure gradient, the Coriolis force and, near the ground, friction. So the arrows always fit the lines.
// Everything is fictional. Distances in nautical miles from the lower left corner, times in hours after 1800Z.
const W = 380, NMX = 1200, NMY = 740, K = W / NMX, H = Math.round(NMY * K), f1 = (n) => (Math.round(n * 10) / 10).toString();
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const X = (x) => x * K, Y = (y) => H - y * K;

// ---------------------------------------------------------------- the days
// sys: { id, k: H or L, x, y, a: millibars above or below, r: size in NM, v: [NM an hour east, north] }
// fronts hang on a low: points from its center, and move with it
export const DAYS = {
  // a high in the west and a low in the east, KXYZ between them
  pair: { base: 1014, sys: [{ id: 'H', k: 'H', x: 270, y: 390, a: 16, r: 215, v: [22, 0] }, { id: 'L', k: 'L', x: 930, y: 420, a: -20, r: 190, v: [22, 4] }], fronts: [], st: [] },
  // a low with its fronts comes from the west, a high goes away in the east
  low: { base: 1014, sys: [{ id: 'L', k: 'L', x: 330, y: 500, a: -20, r: 190, v: [24, 5] }, { id: 'H', k: 'H', x: 1010, y: 300, a: 14, r: 230, v: [24, 2] }],
    fronts: [{ id: 'cold', on: 'L', type: 'cold', p: [[0, 0], [30, -110], [-20, -240], [-110, -370]] }, { id: 'warm', on: 'L', type: 'warm', p: [[0, 0], [130, -40], [260, -110], [370, -200]] }] },
};
export const APTS = { KXYZ: [640, 330] };
export const STATIONS = { west: { x: 210, y: 210, name: 'a town in the west', t: 48, d: 35, sky: 0 }, mid: { x: 520, y: 250, name: 'a town south of the low', t: 72, d: 61, sky: 0.5 }, east: { x: 800, y: 520, name: 'a town in the east', t: 55, d: 51, sky: 1 } };

const at = (s, t) => [s.x + s.v[0] * t, s.y + s.v[1] * t];
export function pressure(day, x, y, t = 0) { const D = DAYS[day]; let p = D.base; for (const s of D.sys) { const [sx, sy] = at(s, t), q = ((x - sx) ** 2 + (y - sy) ** 2) / (2 * s.r * s.r); p += s.a * Math.exp(-q); } return p; }
// the wind at a point: mode 'pgf' only the pressure, 'aloft' pressure and the turning of the earth, 'ground' friction too
export function wind(day, x, y, t = 0, mode = 'ground') {
  const d = 4, gx = (pressure(day, x + d, y, t) - pressure(day, x - d, y, t)) / (2 * d), gy = (pressure(day, x, y + d, t) - pressure(day, x, y - d, t)) / (2 * d), g = Math.hypot(gx, gy) || 1e-9;
  const u = -gx / g, v = -gy / g, a = ((mode === 'pgf' ? 0 : mode === 'aloft' ? 90 : 60) * Math.PI) / 180, kt = Math.min(60, g * 620) * (mode === 'ground' ? 0.55 : 1);
  const e = u * Math.cos(a) + v * Math.sin(a), n = -u * Math.sin(a) + v * Math.cos(a);   // turned to the right, as in the northern hemisphere
  return { e, n, kt, from: (Math.round((Math.atan2(-e, -n) * 180) / Math.PI) + 360) % 360 };
}
export const inHg = (mb) => Math.round((mb * 29.92 / 1013.2) * 100) / 100;

// ---------------------------------------------------------------- drawing
function isobars(day, t) {
  const S = 7, nx = Math.ceil(W / S), ny = Math.ceil(H / S), v = []; let lo = 1e9, hi = -1e9;
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const p = pressure(day, (i * S) / K, (H - j * S) / K, t); v.push(p); lo = Math.min(lo, p); hi = Math.max(hi, p); }
  const at2 = (i, j) => v[j * (nx + 1) + i], out = [];
  for (let L = Math.ceil(lo / 4) * 4; L <= hi; L += 4) { const seg = []; let best = null;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], p = [];
      for (let k = 0; k < 4; k++) { const a = c[k], b = c[(k + 1) % 4], pa = at2(a[0], a[1]) - L, pb = at2(b[0], b[1]) - L; if ((pa < 0) !== (pb < 0)) { const q = pa / (pa - pb); p.push([(a[0] + (b[0] - a[0]) * q) * S, (a[1] + (b[1] - a[1]) * q) * S]); } }
      for (let k = 0; k + 1 < p.length; k += 2) { seg.push(p[k], p[k + 1]); const m = [(p[k][0] + p[k + 1][0]) / 2, (p[k][1] + p[k + 1][1]) / 2]; if (m[0] > 26 && m[0] < W - 26 && m[1] > 14 && m[1] < H - 12 && (!best || m[1] > best[1])) best = m; } }
    out.push({ L, seg, lab: best }); }
  return out;
}
const PIP = (type, x, y, a, i) => { const r = 5, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx, P = (k, m) => `${f1(x + dx * k + nx * m)} ${f1(y + dy * k + ny * m)}`; return type === 'cold' ? `<path d="M${P(-r, 0)}L${P(0, -r * 1.5)}L${P(r, 0)}Z"/>` : `<path d="M${P(-r, 0)}A${r} ${r} 0 0 1 ${P(r, 0)}Z"/>`; };
function frontPath(day, f, t) { const s = DAYS[day].sys.find((q) => q.id === f.on), [sx, sy] = at(s, t); return f.p.map((q) => [X(sx + q[0]), Y(sy + q[1])]); }
// a smooth line through the points, as many short pieces
function smooth(p, n = 10) { const o = []; for (let i = 0; i + 1 < p.length; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const u = k / n, h = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u); o.push([h(0), h(1)]); } } o.push(p[p.length - 1]); return o; }
function front(day, f, t) {
  const p = smooth(frontPath(day, f, t)); let len = 0, next = 16, s = '';
  // the marks point the way the front moves: to the right of a cold front that runs south, to the left of a warm front that runs east
  for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); while (len + d >= next) { const q = (next - len) / d, x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * q, y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * q; s += PIP(f.type, x, y, Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0])); next += 21; } len += d; }
  const D = 'M' + p.map((q) => `${f1(q[0])} ${f1(q[1])}`).join('L');
  return `<g class="front ${f.type}" data-id="pc#${f.id}"><path class="hitl" d="${D}"/><path class="fl" d="${D}"/>${s}</g>`;
}
const arrow = (x, y, w, cls = '') => { const l = 7 + w.kt * 0.42, ex = w.e * l / 2, ey = -w.n * l / 2, a = Math.atan2(ey, ex), h = 4.2; const x1 = x + ex, y1 = y + ey; return `<path class="wa ${cls}" d="M${f1(x - ex)} ${f1(y - ey)}L${f1(x1)} ${f1(y1)}M${f1(x1 - h * Math.cos(a - 0.5))} ${f1(y1 - h * Math.sin(a - 0.5))}L${f1(x1)} ${f1(y1)}L${f1(x1 - h * Math.cos(a + 0.5))} ${f1(y1 - h * Math.sin(a + 0.5))}"/>`; };
// a station on the map: the circle is the sky, the line points to where the wind comes from, its feathers are the speed
export function plot(x, y, from, kt, { t, d, sky = 0, big = 1 } = {}) {
  const r = 4.4 * big, a = ((from - 90) * Math.PI) / 180, dx = Math.cos(a), dy = Math.sin(a), L = 27 * big, px = dy, py = -dx; let left = Math.round(kt / 5) * 5, at_ = L, s = `<line x1="${f1(x + dx * r)}" y1="${f1(y + dy * r)}" x2="${f1(x + dx * L)}" y2="${f1(y + dy * L)}"/>`;
  // the feathers stand on the side of the low pressure: to the left of somebody with the wind at the back
  const F = (k, len) => `<line x1="${f1(x + dx * k)}" y1="${f1(y + dy * k)}" x2="${f1(x + dx * (k + 2.5 * big) - px * -len)}" y2="${f1(y + dy * (k + 2.5 * big) - py * -len)}"/>`;
  while (left >= 50) { s += `<path class="pen" d="M${f1(x + dx * at_)} ${f1(y + dy * at_)}L${f1(x + dx * (at_ - 2.5 * big) + px * 10 * big)} ${f1(y + dy * (at_ - 2.5 * big) + py * 10 * big)}L${f1(x + dx * (at_ - 5 * big))} ${f1(y + dy * (at_ - 5 * big))}Z"/>`; at_ -= 7 * big; left -= 50; }
  while (left >= 10) { s += F(at_, 10 * big); at_ -= 4.6 * big; left -= 10; } if (left >= 5) s += F(kt < 10 ? at_ - 4.6 * big : at_, 5.5 * big);
  const tx = t != null ? `<text x="${f1(x - 7 * big)}" y="${f1(y - 3 * big)}" text-anchor="end">${t}</text><text x="${f1(x - 7 * big)}" y="${f1(y + 9 * big)}" text-anchor="end">${d}</text>` : '';
  return `<g class="stp"><circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${sky >= 1 ? '#1E2325' : '#fff'}"/>${sky > 0 && sky < 1 ? `<path d="M${f1(x)} ${f1(y - r)}A${r} ${r} 0 0 1 ${f1(x)} ${f1(y + r)}Z"/>` : ''}${s}${tx}</g>`;
}

// cfg: { day, t, mode: null | pgf | aloft | ground, fronts, st: [station ids], apt, letters: [[A, x, y]], rain, cap, kind: ana | fcst, note }
export function pmap(cfg, badge) {
  const day = cfg.day || 'pair', t = cfg.t || 0, D = DAYS[day]; let s = `<rect width="${W}" height="${H}" fill="#EEF2E6"/>`, top = '';
  if (cfg.rain) { const L = D.sys.find((q) => q.k === 'L'), [lx, ly] = at(L, t), C = frontPath(day, D.fronts[0], t), Q = frontPath(day, D.fronts[1], t);
    s += `<g data-id="pc#rain"><path class="rain" d="M${f1(X(lx) - 26)} ${f1(Y(ly) - 22)}Q${f1(X(lx) + 26)} ${f1(Y(ly) - 40)} ${f1(Q[1][0] + 10)} ${f1(Q[1][1] - 34)}L${f1(Q[3][0] + 26)} ${f1(Q[3][1] - 22)}L${Q.slice().reverse().map((q) => `${f1(q[0])} ${f1(q[1])}`).join('L')}L${C.map((q) => `${f1(q[0] + 9)} ${f1(q[1])}`).join('L')}L${C.slice().reverse().map((q) => `${f1(q[0] - 9)} ${f1(q[1])}`).join('L')}Z"/></g>`; }
  s += '<g class="isos" data-id="pc#iso">'; for (const b of isobars(day, t)) { let d = ''; for (let i = 0; i < b.seg.length; i += 2) d += `M${f1(b.seg[i][0])} ${f1(b.seg[i][1])}L${f1(b.seg[i + 1][0])} ${f1(b.seg[i + 1][1])}`; s += `<path class="ih" d="${d}"/><path class="is" d="${d}"/>`; if (b.lab) top += `<g class="il"><rect x="${f1(b.lab[0] - 11)}" y="${f1(b.lab[1] - 5.5)}" width="22" height="11" rx="2"/><text x="${f1(b.lab[0])}" y="${f1(b.lab[1] + 3.3)}" text-anchor="middle">${b.L}</text></g>`; } s += '</g>';
  if (cfg.mode) { s += '<g data-id="pc#wind">'; for (let j = 0; j < 7; j++) for (let i = 0; i < 11; i++) { const x = 50 + i * 110, y = 60 + j * 104, w = wind(day, x, y, t, cfg.mode); if (w.kt > 3 && !D.sys.some((q) => { const [sx, sy] = at(q, t); return Math.hypot(sx - x, sy - y) < 48; })) s += arrow(X(x), Y(y), w); } s += '</g>'; }
  if (cfg.fronts !== false) for (const f of D.fronts) s += front(day, f, t);
  for (const q of D.sys) { const [sx, sy] = at(q, t); if (sx < 20 || sx > NMX - 20) continue; const p = Math.round(pressure(day, sx, sy, t)); top += `<g class="sys ${q.k}" data-id="pc#${q.id}"><circle cx="${f1(X(sx))}" cy="${f1(Y(sy))}" r="15"/><text x="${f1(X(sx))}" y="${f1(Y(sy) + 6.5)}" text-anchor="middle">${q.k}</text><text class="sp" x="${f1(X(sx))}" y="${f1(Y(sy) + 24)}" text-anchor="middle">${p}</text></g>`; }
  for (const id of cfg.st || []) { const q = STATIONS[id], w = wind(day, q.x, q.y, t); top += `<g data-id="pc#st-${id}"><circle class="hitc" cx="${f1(X(q.x))}" cy="${f1(Y(q.y))}" r="17"/>${plot(X(q.x), Y(q.y), cfg.winds?.[id]?.[0] ?? w.from, cfg.winds?.[id]?.[1] ?? w.kt, q)}</g>`; }
  if (cfg.apt !== false) { const [ax, ay] = APTS.KXYZ; top += `<g class="pa" data-id="pc#KXYZ"><path d="M${f1(X(ax))} ${f1(Y(ay) - 6)}l1.8 4 4.2.4-3.2 2.8 1 4.2-3.8-2.3-3.8 2.3 1-4.2-3.2-2.8 4.2-.4z"/><text x="${f1(X(ax) + 8)}" y="${f1(Y(ay) + 4)}">KXYZ</text></g>`; }
  for (const [l, x, y] of cfg.letters || []) top += `<g class="pl" data-id="pc#${l}"><circle cx="${f1(X(x))}" cy="${f1(Y(y))}" r="10"/><text x="${f1(X(x))}" y="${f1(Y(y) + 4)}" text-anchor="middle">${l}</text></g>`;
  top += `<g class="scale"><path d="M10 ${H - 9}h${f1(200 * K)}"/><text class="mt" x="10" y="${H - 13}">200 NM</text></g><text class="mt" x="${W - 8}" y="13" text-anchor="end">N ↑</text>`;
  const leg = [['iso', 'isobar: a line of equal pressure, one every 4 millibars'], ...(cfg.mode ? [['wa', cfg.mode === 'aloft' ? 'the wind high up, a longer arrow is a stronger wind' : cfg.mode === 'pgf' ? 'the push of the pressure alone' : 'the wind near the ground, a longer arrow is a stronger wind']] : []), ...(cfg.fronts !== false && D.fronts.length ? [['front cold', 'cold front'], ['front warm', 'warm front']] : []), ...(cfg.rain ? [['rainl', cfg.rain === true ? 'rain likely' : cfg.rain]] : [])];
  const kind = cfg.kind || (t > 0 ? 'fcst' : 'ana');
  return `<div class="pcap">${badge(kind)} ${esc(cfg.cap || 'Surface map, fictional')}${cfg.note ? '<br>' + cfg.note : ''}</div><svg class="fig pm" viewBox="0 0 ${W} ${H}" role="img" aria-label="Weather map with isobars, highs and lows">${s}${top}</svg><ul class="legend">${leg.map((l) => `<li><i class="sw ${l[0]}"></i>${esc(l[1])}</li>`).join('')}</ul>`;
}

// ---------------------------------------------------------------- the weight of the air: cfg { alt }
export function air(cfg) {
  const A = cfg.alt || 0, HH = 214, B = HH - 22, y = (ft) => B - (ft / 10000) * (B - 16), p = 29.92 - A / 1000; let s = '', r = 7;
  const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
  for (let i = 0; i < 420; i++) { const q = -Math.log(1 - rnd() * 0.72) / 1.27, yy = B - 3 - Math.min(0.99, q) * (B - 16), above = yy < y(A); s += `<circle cx="${f1(60 + rnd() * 128)}" cy="${f1(yy)}" r="1.5" class="${above ? 'ab' : 'be'}"/>`; }
  for (let a = 0; a <= 10000; a += 2000) s += `<text class="ax" x="54" y="${f1(y(a) + 3.5)}" text-anchor="end">${a.toLocaleString('en-US')} ft</text>`;
  s += `<rect class="ground" x="0" y="${B}" width="${W}" height="${HH - B}"/><line class="lev" x1="60" x2="300" y1="${f1(y(A))}" y2="${f1(y(A))}"/><path class="pl8" transform="translate(196 ${f1(y(A) - 3)}) scale(.9)" d="M0 2h22l6-5h3l-2 7H12l-4 5H5l2-5H0z"/>`;
  s += `<g class="baro"><rect x="244" y="26" width="126" height="64" rx="8"/><text x="307" y="44" text-anchor="middle" class="ax">pressure here</text><text x="307" y="66" text-anchor="middle" class="big">${p.toFixed(2)}</text><text x="307" y="81" text-anchor="middle" class="ax">inches of mercury</text></g><text class="ax" x="244" y="${f1(Math.min(B - 8, Math.max(108, y(A) + 4)))}">${A ? 'only the air above you presses' : 'all of the air presses on you'}</text>`;
  return `<div class="pcap">The air above you has weight. The orange dots are the air that presses on the airplane.</div><svg class="fig ar" viewBox="0 0 ${W} ${HH}" role="img" aria-label="The air above the airplane, and its pressure">${s}</svg>`;
}

// ---------------------------------------------------------------- from a high to a low with the old altimeter setting: cfg { k: 0 to 1, set }
export function hilo(cfg) {
  const k = cfg.k || 0, HH = 214, B = HH - 20, y = (ft) => B - ((ft - 1000) / 3600) * (B - 26), x = (q) => 20 + q * (W - 40), p0 = 30.2, p1 = 29.6, p = p0 + (p1 - p0) * k, ind = 3500, reset = !!cfg.set, tru = (q) => ind - (p0 - (p0 + (p1 - p0) * q)) * 1000, alt = reset ? ind : tru(k); let s = `<rect width="${W}" height="${HH}" fill="#E7F1F8"/>`;
  for (const d of [-1200, -600, 0, 600]) s += `<line class="sfc" x1="${x(0)}" y1="${f1(y(ind + d))}" x2="${x(1)}" y2="${f1(y(tru(1) + d))}"/>`;
  s += `<path class="ground" d="M0 ${HH}V${f1(y(1450))}H${x(0.62)}C${x(0.7)} ${f1(y(1450))} ${x(0.76)} ${f1(y(2700))} ${x(0.84)} ${f1(y(2750))}S${x(0.95)} ${f1(y(1700))} ${W} ${f1(y(1500))}V${HH}Z"/><text class="ax" x="${x(0.84)}" y="${f1(y(2700) + 16)}" text-anchor="middle">hill 2,750 ft</text>`;
  s += `<line class="want" x1="${x(0)}" x2="${x(1)}" y1="${f1(y(ind))}" y2="${f1(y(ind))}"/><text class="ax" x="${x(0)}" y="${f1(y(ind) - 6)}">3,500 ft</text>`;
  s += `<path class="flown" d="M${x(0)} ${f1(y(ind))}L${x(k)} ${f1(y(reset ? tru(k) : alt))}"/><path class="pl8" transform="translate(${f1(x(k) - 14)} ${f1(y(alt) - 3)}) scale(.9)" d="M0 2h22l6-5h3l-2 7H12l-4 5H5l2-5H0z"/>`;
  s += `<text class="hl H" x="${x(0) + 4}" y="${B + 12}">H 30.20</text><text class="hl L" x="${x(1) - 4}" y="${B + 12}" text-anchor="end">L 29.60</text>`;
  const bx = k < 0.5 ? 246 : 14, by = 30; s += `<g class="baro"><rect x="${bx}" y="${by}" width="122" height="60" rx="8"/><text x="${bx + 61}" y="${by + 17}" text-anchor="middle" class="ax">your altimeter shows</text><text x="${bx + 61}" y="${by + 38}" text-anchor="middle" class="big">3,500 ft</text><text x="${bx + 61}" y="${by + 53}" text-anchor="middle" class="ax">set to ${(reset ? p : p0).toFixed(2)}</text></g>`;
  return `<div class="pcap">You hold 3,500 feet on the altimeter, from the high to the low. Thin lines: equal pressure.</div><svg class="fig hi" viewBox="0 0 ${W} ${HH}" role="img" aria-label="Flight from high to low pressure">${s}<text class="ax tru" x="${f1(Math.min(W - 60, Math.max(60, x(k))))}" y="${f1(y(alt) + 18)}" text-anchor="middle">really ${Math.round(alt / 10) * 10 >= 1000 ? (Math.round(alt / 10) * 10).toLocaleString('en-US') : alt} ft</text></svg>`;
}
