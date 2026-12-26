// Section 6, Weather: the figures of the "Report and map" workspace, drawn as SVG so they stay sharp on a phone.
// Every figure states what it is, whether it is observed or forecast, and its time. Anything that can be selected
// or highlighted carries data-id; the page decides which ids are selectable in a step or a question.
import { zHM, zDay, local, MONTHS, fmtInt, ageMin, durText, decodeFB, NM } from './codes.js';
import { PLACES, ROUTES, RIDGE, HILL, LAKE, caseOf, T, rep, advOf, fbOf } from './data.js';
import { pirepPos, routeSamples, advFor } from './derive.js';
import { pmap, air, hilo, station } from './pmap.js';

const W = 380, esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const f1 = (n) => (Math.round(n * 10) / 10).toString();
export const badge = (kind) => `<b class="badge ${kind}">${kind === 'obs' ? 'OBSERVED' : kind === 'fcst' ? 'FORECAST' : kind === 'adv' ? 'ADVISORY' : 'ANALYSIS'}</b>`;
const tms = (cid, t) => (Array.isArray(t) ? T(cid, t) : t);

// ---------------------------------------------------------------- one UTC timeline for everything in a briefing
// keys: 'm1853' (a report of the day), 'fb' or 'fb1', 'adv:sierra', 'radar', 'sat:vis'. Returns the rows to draw.
export function rowsOf(cid, keys) {
  const c = caseOf(cid), out = [];
  for (const k of keys) {
    if (k.startsWith('adv:')) { const a = advOf(cid).find((x) => x.id === k.slice(4)); if (a.snaps) out.push({ id: 'time#' + a.id, label: a.name, kind: 'adv', from: a.snaps[0], to: a.snaps[a.snaps.length - 1], ticks: a.snaps, issued: a.issued, text: 'snapshots ' + a.snaps.map((s) => zHM(s).slice(0, 2) + 'Z').join(', ') }); else out.push({ id: 'time#' + a.id, label: a.name, kind: 'adv', from: a.issued, to: a.until, text: `valid until ${zHM(a.until)}` }); continue; }
    if (k === 'radar') { out.push({ id: 'map#radar', label: 'Radar image', kind: 'obs', at: T(cid, c.radar.t), text: zHM(T(cid, c.radar.t)) }); continue; }
    if (k.startsWith('sat')) { const s = c.sat[k.slice(4) || 'vis']; out.push({ id: 'map#sat-' + (k.slice(4) || 'vis'), label: 'Satellite image', kind: 'obs', at: T(cid, s.t), text: zHM(T(cid, s.t)) }); continue; }
    if (/^fb\d?$/.test(k)) { const f = fbOf(cid, +k.slice(2) || 0); out.push({ id: `${cid}.fb${f.k}`, label: 'Winds aloft', kind: 'fcst', from: f.use[0], to: f.use[1], ticks: [f.valid], issued: f.based, text: `for use ${zHM(f.use[0]).slice(0, 4)}-${zHM(f.use[1])}` }); continue; }
    const r = rep(cid + '.' + k);
    if (r.kind === 'metar') out.push({ id: r.id, label: `${r.station} ${r.type === 'SPECI' ? 'special' : 'report'}`, kind: 'obs', at: r.time, text: zHM(r.time) });
    else if (r.kind === 'pirep') out.push({ id: r.id, label: 'Pilot report', kind: 'obs', at: r.time, text: zHM(r.time) });
    else out.push({ id: r.id, label: `${r.station} TAF`, kind: 'fcst', from: r.from, to: r.to, issued: r.issued, groups: r.groups, text: '' });
  }
  return out;
}
// cfg: { cid, keys | rows, span: [t0, t1], marks: [{ t, label, cls }] }
export function timeline(cfg) {
  const cid = cfg.cid, c = caseOf(cid), rows = cfg.rows || rowsOf(cid, cfg.keys), t0 = tms(cid, cfg.span[0]), t1 = tms(cid, cfg.span[1]);
  const L = 98, R = 10, top = 40, rh = 23, x = (t) => L + ((t - t0) / (t1 - t0)) * (W - L - R), cl = (v) => Math.max(L, Math.min(W - R, v));
  // a row's note goes after its bar, or under the bar when there is no room there; such a row is one line taller
  const tW = (r) => String(r.text || '').length * 5.3, underOf = (r) => !!r && r.at == null && !!r.text && cl(x(r.to)) + 4 + tW(r) > W - 2;
  const rowH = rows.map((r) => (underOf(r) ? rh + 11 : rh)), rowY = rowH.map((h, i) => top + rowH.slice(0, i).reduce((p, q) => p + q, 0) + 12), yR = top + rowH.reduce((p, q) => p + q, 0);
  // the marks (now, depart, land) get a band of their own under the rows, each label beside the foot of its line.
  // Every way of placing them is tried (left or right of the line, on one of a few levels) and the shallowest one is
  // kept in which no two labels touch and no line runs through another mark's label.
  const marks = (cfg.marks || []).map((m) => ({ ...m, X: x(tms(cid, m.t)), w: m.label.length * 5.6 + 2 })).filter((m) => m.X >= L - 1 && m.X <= W - R + 1).sort((p, q) => p.X - q.X);
  const spot = (m, end, k) => { const a = end ? m.X - 3 - m.w : m.X + 3; return { end, k, a, b: a + m.w }; };
  let placed = null;
  if (marks.length && marks.length <= 4) { const n = marks.length, opts = [], idx = new Array(n).fill(0); let bestScore = Infinity; for (let k = 0; k < n; k++) for (const end of [false, true]) opts.push([end, k]);
    for (;;) { const cand = marks.map((m, i) => spot(m, opts[idx[i]][0], opts[idx[i]][1])); let ok = cand.every((c) => c.a >= 2 && c.b <= W - 2);
      for (let i = 0; ok && i < n; i++) for (let j = 0; ok && j < n; j++) { if (i === j) continue; const c = cand[i], q = cand[j], X = marks[j].X;
        if (c.k === q.k && c.a < q.b + 5 && q.a < c.b + 5) ok = false;        // two labels on one level touch
        if (q.k >= c.k && X > c.a - 2 && X < c.b + 2) ok = false; }           // the line of mark j runs through label i
      if (ok) { const score = Math.max(...cand.map((c) => c.k)) * 100 + cand.reduce((t, c) => t + c.k * 4 + (c.end ? 1 : 0), 0); if (score < bestScore) { bestScore = score; placed = cand; } }
      let d = 0; while (d < n && ++idx[d] === opts.length) idx[d++] = 0; if (d === n) break; } }
  if (marks.length && !placed) placed = marks.map((m, i) => spot(m, m.X + 3 + m.w > W - 2, marks.length - 1 - i));   // a staircase always reads
  marks.forEach((m, i) => Object.assign(m, placed[i]));
  const nl = marks.length ? Math.max(...marks.map((m) => m.k)) + 1 : 0, yM = yR, H = yM + (nl ? nl * 11 + 5 : 0) + 30, markX = marks.map((m) => m.X);
  const hours = (t1 - t0) / 3600000, step = hours <= 8 ? 1 : hours <= 16 ? 2 : hours <= 30 ? 3 : 6; let s = '';
  for (let t = Math.ceil(t0 / 3600000) * 3600000; t <= t1; t += 3600000) { const d = new Date(t), h = d.getUTCHours(), X = x(t);
    if (h === 0) { const dt = `0000Z: ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} begins`, flip = X + 3 + dt.length * 5.7 > W - 2; s += `<line class="tl-day" x1="${f1(X)}" x2="${f1(X)}" y1="${top - 12}" y2="${yR + 4}"/><text class="tl-dayt" x="${f1(flip ? X - 3 : X + 3)}" y="${top - 3}" text-anchor="${flip ? 'end' : 'start'}">${dt}</text>`; }
    if (h % step) continue;
    const lo = local(t, c.tzo); s += `<line class="tl-tick" x1="${f1(X)}" x2="${f1(X)}" y1="${top - 4}" y2="${yR + 4}"/><text class="tl-utc" x="${f1(X > W - 17 ? W - 1 : X)}" y="${top - 18}" text-anchor="${X > W - 17 ? 'end' : 'middle'}">${String(h).padStart(2, '0')}Z</text><text class="tl-loc" x="${f1(X > W - 17 ? W - 1 : X)}" y="${H - 14}" text-anchor="${X > W - 17 ? 'end' : 'middle'}">${lo.text.replace(/:00 /, ' ').replace(' ' + c.tzo.name, '')}</text>`; }
  s += `<text class="tl-utc" x="4" y="${top - 18}">UTC (Zulu)</text><text class="tl-loc" x="4" y="${H - 14}">${c.tzo.name}, local</text><text class="tl-loc" x="4" y="${H - 3}">${local(t0, c.tzo).day}${local(t1, c.tzo).dom !== local(t0, c.tzo).dom ? ' to ' + local(t1, c.tzo).day : ''}</text>`;
  rows.forEach((r, i) => { const y = rowY[i]; s += `<g class="tl-row ${r.kind}" data-id="${r.id}"><rect class="hit" x="0" y="${y - 11}" width="${W}" height="${rowH[i] - 1}"/><text class="tl-lab" x="4" y="${y + 4}">${esc(r.label)}</text>`;
    if (r.at != null) { const X = cl(x(r.at)), off = r.at < t0 || r.at > t1, tw = (String(r.text).length + (off ? 2 : 0)) * 6.2, cut = (a, b) => markX.some((mx) => mx > a - 2 && mx < b + 2);
      const left = X + 9 > W - 44 || (cut(X + 9, X + 9 + tw) && X - 9 - tw >= 8 + String(r.label).length * 5.8 && !cut(X - 9 - tw, X - 9));
      s += `<path class="pt" d="M${f1(X)} ${y - 6}l6 6l-6 6l-6-6z"/><text class="tl-t" x="${f1(left ? X - 9 : X + 9)}" y="${y + 4}" text-anchor="${left ? 'end' : 'start'}">${off ? '← ' : ''}${esc(r.text)}</text>`; }
    else { const a = cl(x(r.from)), b = cl(x(r.to));
      if (r.groups) { for (const g of r.groups) { const ga = cl(x(g.from)), gb = cl(x(g.to)), prev = g.type === 'BASE' || g.type === 'FM'; if (gb - ga < 0.5) continue; s += `<rect class="bar ${prev ? '' : 'tempo'}" data-id="${r.id}#g${g.gi}" x="${f1(ga + 0.6)}" y="${prev ? y - 6 : y + 3}" width="${f1(Math.max(1, gb - ga - 1.2))}" height="${prev ? 9 : 5}"><title>${esc(g.type === 'BASE' ? 'first group' : g.raws[0])}</title></rect>`; } }
      else s += `<rect class="bar" x="${f1(a)}" y="${y - 5}" width="${f1(Math.max(2, b - a))}" height="9"/>`;
      for (const k of r.ticks || []) s += `<line class="tk" x1="${f1(cl(x(k)))}" x2="${f1(cl(x(k)))}" y1="${y - 8}" y2="${y + 7}"/>`;
      if (r.issued != null && r.issued >= t0) s += `<path class="iss" d="M${f1(x(r.issued))} ${y - 7}v13"/>`;
      if (r.text) { const under = underOf(r); s += `<text class="tl-t" x="${f1(under ? Math.max(L, Math.min(a + 3, W - 2 - tW(r))) : b + 4)}" y="${under ? y + 16 : y + 4}">${esc(r.text)}</text>`; } }
    s += '</g>'; });
  for (const m of marks) { const yb = yM + 12 + m.k * 11; s += `<g class="tl-mark ${m.cls || 'you'}"><line x1="${f1(m.X)}" x2="${f1(m.X)}" y1="${top - 1}" y2="${yb + 2}"/><text x="${f1(m.end ? m.X - 3 : m.X + 3)}" y="${yb}" text-anchor="${m.end ? 'end' : 'start'}">${esc(m.label)}</text></g>`; }
  return `<div class="pcap">One clock for everything: ${badge('obs')} a moment in the past · ${badge('fcst')} a period ahead</div><svg class="fig tl" viewBox="0 0 ${W} ${H}" role="img" aria-label="Timeline in UTC with local time underneath">${s}</svg>`;
}

// ---------------------------------------------------------------- the route map
const EXT = { local: { e0: -60, e1: 22, n0: -20, n1: 30 }, region: { e0: -270, e1: 150, n0: -130, n1: 130 } };
const reliefs = new Map();
function relief(hgrid, X) {
  const key = [X.e0, X.e1, X.n0, X.n1].join(); if (reliefs.has(key) || !hgrid || typeof document === 'undefined') return reliefs.get(key) || null;
  const w = 246, h = Math.round(246 * (X.n1 - X.n0) / (X.e1 - X.e0)), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), im = g.createImageData(w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const e = (X.e0 + ((i + 0.5) / w) * (X.e1 - X.e0)) * 1000, n = (X.n1 - ((j + 0.5) / h) * (X.n1 - X.n0)) * 1000, z = hgrid(e, n), dx = hgrid(e + 400, n) - hgrid(e - 400, n), dy = hgrid(e, n + 400) - hgrid(e, n - 400);
    const sh = Math.max(-1, Math.min(1, (dy - dx) / 260)), k = Math.max(0, Math.min(1, z / 1300)), o = (j * w + i) * 4; const base = [214 - 62 * k, 222 - 78 * k, 196 - 96 * k];
    im.data[o] = base[0] + sh * 46; im.data[o + 1] = base[1] + sh * 46; im.data[o + 2] = base[2] + sh * 40; im.data[o + 3] = 255; }
  g.putImageData(im, 0, 0); reliefs.set(key, cv.toDataURL('image/png')); return reliefs.get(key);
}
const DBZ = [[50, '#C2185B', 'extreme, 50 dBZ and more'], [40.01, '#E8842A', 'heavy, over 40 to 50'], [26, '#F2D43D', 'moderate, 26 to 40'], [0, '#7BC96F', 'light, under 26']];
const dbzCol = (v) => DBZ.find((d) => v >= d[0])[1];
const CAT = { MVFR: ['#2F6FD0', 'MVFR: ceiling 1,000 to 3,000 ft or visibility 3 to 5 mi'], IFR: ['#D03A2F', 'IFR: ceiling 500 to under 1,000 ft or visibility 1 to under 3 mi'], LIFR: ['#C034B5', 'LIFR: ceiling under 500 ft or visibility under 1 mi'] };
// cfg: { cid, ext, routes: ['pass', 'north'], on: 'pass', layers: [[kind, opts]...], note }
export function map(cfg, env = {}) {
  const cid = cfg.cid, c = caseOf(cid), X = cfg.box || EXT[cfg.ext || 'local'], sc = W / (X.e1 - X.e0), H = Math.round((X.n1 - X.n0) * sc), px = (e) => (e - X.e0) * sc, py = (n) => (X.n1 - n) * sc, P = (e, n) => `${f1(px(e))} ${f1(py(n))}`;
  const local_ = (cfg.ext || 'local') === 'local', caps = [], legend = []; let s = '', top = '';
  const polyD = (pts) => 'M' + pts.map((p) => P(p[0], p[1])).join('L') + 'Z';
  const CW = 5.8, taken = [], hit = (b) => taken.some((o) => b.x0 < o.x1 + 2 && o.x0 < b.x1 + 2 && b.y0 < o.y1 + 1 && o.y0 < b.y1 + 1);
  if (local_) { const xr = px(RIDGE.e), yp = py(RIDGE.passN); taken.push({ x0: xr - 5, x1: xr + 5, y0: yp - 5, y1: yp + 5 }, { x0: xr + 7, x1: xr + 7 + 16 * CW, y0: yp - 15, y1: yp - 4 });
    for (const k of ['KXYZ', 'KXYW']) { const a = PLACES[k], ax = px(a.e), ay = py(a.n); taken.push({ x0: ax - 6, x1: ax + 6, y0: ay - 6, y1: ay + 6 }, k === 'KXYZ' ? { x0: ax + 7, x1: ax + 7 + 4 * CW, y0: ay + 6, y1: ay + 17 } : { x0: ax - 7 - 4 * CW, x1: ax - 7, y0: ay + 6, y1: ay + 17 }); } }
  if (local_) { const url = relief(env.hgrid, X); s += url ? `<image href="${url}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none"/>` : `<rect width="${W}" height="${H}" fill="#D9DEC6"/>`; s += `<ellipse class="lake" cx="${f1(px(LAKE.e))}" cy="${f1(py(LAKE.n))}" rx="${f1(LAKE.re * sc)}" ry="${f1(LAKE.rn * sc)}"/><text class="lk" x="${f1(px(LAKE.e))}" y="${f1(py(LAKE.n) + 3.4)}" text-anchor="middle">lake</text>`; }
  else { s += `<rect width="${W}" height="${H}" fill="#DCE3D2"/><rect class="box" x="${f1(px(-60))}" y="${f1(py(30))}" width="${f1(82 * sc)}" height="${f1(50 * sc)}"/><line class="ridge" x1="${f1(px(RIDGE.e))}" x2="${f1(px(RIDGE.e))}" y1="${f1(py(RIDGE.n1))}" y2="${f1(py(RIDGE.n0))}"/>`; }
  for (const [kind, o_] of cfg.layers || []) { const o = o_ || {};
    if (kind === 'sat') { const m = c.sat[o.mode || 'vis'], t = T(cid, m.t), ir = (o.mode || 'vis') === 'ir'; s += `<g data-id="map#sat-${o.mode || 'vis'}"><rect width="${W}" height="${H}" fill="#1c2630" opacity=".78"/>`;
      if (m.fog) for (const f of m.fog) s += `<ellipse cx="${f1(px(f[0]))}" cy="${f1(py(f[1]))}" rx="${f1(f[2] * sc)}" ry="${f1(f[3] * sc)}" transform="rotate(${-f[4]} ${f1(px(f[0]))} ${f1(py(f[1]))})" fill="#8fd0ff" opacity=".8"/>`;
      for (const k of m.cells || []) s += `<circle cx="${f1(px(k[0]))}" cy="${f1(py(k[1]))}" r="${f1(k[2] * sc)}" fill="#fff" opacity="${f1(k[3] * 0.92)}"/>`;
      s += '</g>'; caps.push(`${badge('obs')} Satellite, ${m.fog ? 'night fog (infrared)' : ir ? 'infrared' : 'visible'}, ${zHM(t)}`); legend.push(m.fog ? ['#8fd0ff', 'fog and low stratus (infrared difference, works at night)'] : ir ? ['#fff', 'infrared: brighter = colder, higher cloud tops. Works day and night'] : ['#fff', 'visible: brighter = thicker cloud. Daylight only']); }
    if (kind === 'gfa') { const src = c[o.src || 'gfa'], st = src.steps ? src.steps[o.step || 0] : src, t = T(cid, st.t), fc = src.kind === 'fcst'; for (const a of st.areas) s += `<path class="gfa" data-id="map#gfa-${a.cat}" d="${polyD(a.poly)}" fill="${CAT[a.cat][0]}"/>`;
      caps.push(`${badge(fc ? 'fcst' : 'obs')} GFA ceiling and visibility, ${fc ? 'forecast for' : 'analysis at'} ${zHM(t)}`); for (const k of Object.keys(CAT)) legend.push([CAT[k][0], CAT[k][1]]); legend.push(['none', 'no colour: VFR']); }
    if (kind === 'outlook') { const u = c.outlook; for (const a of u.areas) s += `<rect class="outl ${a.cat}" data-id="map#${a.cat}" x="${f1(px(Math.max(a.x0, X.e0)))}" y="0" width="${f1((Math.min(a.x1, X.e1) - Math.max(a.x0, X.e0)) * sc)}" height="${H}"/><text class="mt" x="${f1(px(Math.max(a.x0, X.e0)) + 4)}" y="${a.cat === 'SLGT' ? 26 : 12}">${a.cat}</text>`;
      caps.push(`${badge('fcst')} Convective outlook, day 1, issued ${zHM(T(cid, u.t))}`); legend.push(['#C1E9C1', 'TSTM: general thunderstorms, not expected to be severe'], ['#F6E27A', 'SLGT: slight risk, scattered severe storms possible']); }
    if (kind === 'radar') { const r = c.radar, t = T(cid, r.t), seen = T(cid, r.seen); s += '<g data-id="map#radar">';
      if (r.line) { const ln = r.line; for (const [k, col] of [[1, '#7BC96F'], [0.62, '#F2D43D'], [0.34, '#E8842A'], [0.14, '#C2185B']]) s += `<path d="${polyD([[ln.x + ln.tilt * ln.n0 - (ln.w * k) / 2, ln.n0], [ln.x + ln.tilt * ln.n1 - (ln.w * k) / 2, ln.n1], [ln.x + ln.tilt * ln.n1 + (ln.w * k) / 2, ln.n1], [ln.x + ln.tilt * ln.n0 + (ln.w * k) / 2, ln.n0]])}" fill="${col}" opacity=".85"/>`; }
      for (const k of [...(r.cells || [])].sort((a, b) => b[2] - a[2])) s += `<circle cx="${f1(px(k[0]))}" cy="${f1(py(k[1]))}" r="${f1(k[2] * sc)}" fill="${dbzCol(k[3])}" opacity=".85"/>`;
      s += '</g>'; caps.push(`${badge('obs')} Radar mosaic stamped ${zHM(t)}, seen at ${zHM(seen)}: ${ageMin(t, seen)} min old at least. Moving from ${String(r.motion.from).padStart(3, '0')}° at ${r.motion.kt} kt`); for (const d of DBZ) legend.push([d[1], d[2]]); }
    if (kind === 'adv') { const t0 = o.t0 != null ? tms(cid, o.t0) : null, t1 = o.t1 != null ? tms(cid, o.t1) : t0; for (const a of advOf(cid)) { if (o.ids && !o.ids.includes(a.id)) continue; const on = t0 == null ? true : advFor(a, t0, t1);
        const d = a.poly ? polyD(a.poly) : polyD([[a.line.x + a.line.tilt * a.line.n0 - a.line.w / 2, a.line.n0], [a.line.x + a.line.tilt * a.line.n1 - a.line.w / 2, a.line.n1], [a.line.x + a.line.tilt * a.line.n1 + a.line.w / 2, a.line.n1], [a.line.x + a.line.tilt * a.line.n0 + a.line.w / 2, a.line.n0]]);
        s += `<path class="adv ${a.id} ${on ? '' : 'off'}" data-id="map#${a.id}" d="${d}"><title>${esc(a.name + ': ' + a.hazard)}</title></path>`;
        const lab = a.poly ? [a.poly[1][0] + 1.5, a.poly[1][1] - (a.id === 'tango' ? 5.5 : 2)] : [Math.max(X.e0 + 6, a.line.x - a.line.w / 2), X.n1 - 14]; top += `<text class="mt adv-t ${a.id}" x="${f1(px(lab[0]))}" y="${f1(py(lab[1]) + 9)}">${esc(a.name.replace('G-AIRMET ', ''))}${on ? '' : ' (not at this time)'}</text>`;
        legend.push([`adv ${a.id}`, `${a.name}: ${a.hazard}${a.snaps ? '. Snapshots ' + a.snaps.map((x) => zHM(x)).join(', ') : `. Valid until ${zHM(a.until)}`}`]); }
      caps.push(`${badge('adv')} ${t0 != null ? `for a flight ${zHM(t0)}${t1 !== t0 ? ' to ' + zHM(t1) : ''}` : 'issued ' + zHM(advOf(cid)[0].issued)}`); }
    if (kind === 'front') { for (const f of c.fronts) { const t = o.t != null ? tms(cid, o.t) : T(cid, f.t), x = f.x + (f.kt * 1.852 * (t - T(cid, f.t))) / 3600000, cold = f.type === 'cold', N0 = X.n0 - 5, N1 = X.n1 + 5; let pips = '';
          for (let n = N0 + 12; n < N1; n += (X.n1 - X.n0) / 9) { const e = x + f.tilt * n, cx = px(e), cy = py(n), r = 5.5; pips += cold ? `<path d="M${f1(cx)} ${f1(cy - r)}L${f1(cx + r * 1.5)} ${f1(cy)}L${f1(cx)} ${f1(cy + r)}Z"/>` : `<path d="M${f1(cx)} ${f1(cy - r)}A${r} ${r} 0 0 1 ${f1(cx)} ${f1(cy + r)}Z"/>`; }
          s += `<g class="front ${f.type}" data-id="map#front"><path class="hitl" d="M${P(x + f.tilt * N0, N0)}L${P(x + f.tilt * N1, N1)}"/><path class="fl" d="M${P(x + f.tilt * N0, N0)}L${P(x + f.tilt * N1, N1)}"/>${pips}</g>`;
          caps.push(`${badge(t > T(cid, f.t) ? 'fcst' : 'ana')} ${t > T(cid, f.t) ? `Front moved on from the ${zHM(T(cid, f.t))} analysis at ${f.kt} kt: where it should be at ${zHM(t)}` : `Surface analysis, ${zHM(T(cid, f.t))}`}`); legend.push([cold ? 'front cold' : 'front warm', cold ? 'cold front: the triangles point the way it moves' : 'warm front: the half circles point the way it moves']); } }
    if (kind === 'tafArea') { const a = PLACES[o.at || 'KXYZ'], r = 5 * 1.609344; top += `<g class="tafarea" data-id="map#taf"><circle cx="${f1(px(a.e))}" cy="${f1(py(a.n))}" r="${f1(r * sc)}"/><text class="mt" x="${f1(Math.max(2, Math.min(px(a.e) - r * sc, W - 2 - 31 * CW)))}" y="${f1(py(a.n) - r * sc - 3)}">what the ${a.id} TAF covers: 5 SM</text></g>`; legend.push(['tafarea', 'the area a TAF describes: within 5 statute miles of the airport']); caps.push(`${badge('fcst')} Area covered by the ${a.id} TAF`); }
    if (kind === 'pirep') for (const id of o.ids) { const p = rep(id), q = pirepPos(p), qx = px(q.e), qy = py(q.n), lab = `UA ${zHM(p.time)} ${p.alt != null ? fmtInt(p.alt) + ' ft' : ''}`.trim(), w = lab.length * CW;
      const cands = [[qx + 8, qy + 1, 'start'], [qx + 8, qy + 13, 'start'], [qx - 8, qy + 13, 'end'], [qx - 8, qy + 1, 'end'], [qx + 8, qy - 10, 'start'], [qx - 8, qy - 10, 'end'], [qx - w / 2, qy + 16, 'start'], [qx - w / 2, qy - 12, 'start']];
      const box = (c) => { const x0 = c[2] === 'end' ? c[0] - w : c[0]; return { x0, x1: x0 + w, y0: c[1] - 9, y1: c[1] + 2 }; }, inside = (b) => b.x0 >= 1 && b.x1 <= W - 1 && b.y0 >= 1 && b.y1 <= H - 1;
      const c = cands.find((k) => inside(box(k)) && !hit(box(k))) || cands.find((k) => inside(box(k))) || cands[0]; taken.push(box(c), { x0: qx - 7, x1: qx + 7, y0: qy - 8, y1: qy + 5 });
      top += `<g class="pirep" data-id="${id}"><path d="M${f1(qx)} ${f1(qy - 7)}l6.5 11h-13z"/><text class="mt" x="${f1(c[0])}" y="${f1(c[1])}" text-anchor="${c[2]}">${lab}</text></g>`; if (!legend.some((l) => l[0] === 'pirep')) legend.push(['pirep', 'pilot report: place, time (UTC) and altitude (MSL)']); if (!caps.some((x) => /Pilot report/.test(x))) caps.push(`${badge('obs')} Pilot reports`); }
  }
  // routes, airports, the ridge and the hill
  for (const id of cfg.routes || []) { const r = ROUTES[id]; top = `<path class="route ${id === (cfg.on || cfg.routes[0]) ? 'on' : ''}" data-id="route#${id}" d="M${r.pts.map((p) => P(p[0], p[1])).join('L')}"/>` + top; }
  if (local_) top += `<text class="mt rg" x="${f1(px(RIDGE.e) + 5)}" y="${f1(py(RIDGE.n1 - 1))}">ridge</text><path class="pass" d="M${f1(px(RIDGE.e) - 4)} ${f1(py(RIDGE.passN) - 4)}h8v8h-8z"/><text class="mt" x="${f1(px(RIDGE.e) + 7)}" y="${f1(py(RIDGE.passN) - 6)}">Ridge Pass 4,100</text>`;
  for (const k of ['KXYZ', 'KXYW']) { const a = PLACES[k]; top += `<g class="apt" data-id="apt#${k}"><circle cx="${f1(px(a.e))}" cy="${f1(py(a.n))}" r="${local_ ? 4.5 : 3}"/><text class="mt" x="${f1(px(a.e) + (k === 'KXYZ' ? 7 : -7))}" y="${f1(py(a.n) + (local_ ? 15 : 12))}" text-anchor="${k === 'KXYZ' ? 'start' : 'end'}">${k}</text></g>`; }
  top += `<g class="north"><path d="M${W - 14} 24v-16m-4 5l4-6l4 6"/><text class="mt" x="${W - 14}" y="35" text-anchor="middle">N</text></g><g class="scale"><path d="M10 ${H - 9}h${f1((local_ ? 10 : 50) * 1.852 * sc)}"/><text class="mt" x="10" y="${H - 13}">${local_ ? 10 : 50} NM</text></g>`;
  const leg = legend.map((l) => `<li><i class="sw ${/^#/.test(l[0]) ? '' : l[0]}" ${/^#/.test(l[0]) ? `style="background:${l[0]}"` : ''}></i>${esc(l[1])}</li>`).join('');
  return `<div class="pcap">${caps.join('<br>') || 'Route map'}${cfg.note ? '<br>' + cfg.note : ''}</div><svg class="fig map" viewBox="0 0 ${W} ${H}" role="img" aria-label="Map of the route">${s}${top}</svg>${leg ? `<ul class="legend">${leg}</ul>` : ''}`;
}

// ---------------------------------------------------------------- terrain along the route, heights above sea level
// cfg: { route, top, cruise, bases: [{ at: 'KXYW', agl, label }], points: [{ id, nm, alt, label, cls }], bands: [{ id, a, b, base, top, label, cls }], wind }
export function xsec(cfg, env = {}) {
  const r = ROUTES[cfg.route || 'pass'], H = 214, L = 42, R = 8, B = H - 24, top = cfg.top || 9000, x = (nm) => L + (nm / r.nm) * (W - L - R), y = (ft) => B - (ft / top) * (B - 22); let s = '';
  for (let a = 0; a <= top; a += 2000) s += `<line class="grid" x1="${L}" x2="${W - R}" y1="${f1(y(a))}" y2="${f1(y(a))}"/><text class="ax" x="${L - 4}" y="${f1(y(a) + 3.5)}" text-anchor="end">${fmtInt(a)}</text>`;
  s += `<text class="ax" x="4" y="9">ft MSL</text>`;
  // advisory areas: one that reaches above the figure is left open at the top, and no two labels share a line
  const bandLabs = [];
  for (const b of cfg.bands || []) { const x0 = x(b.a), x1 = x(b.b), yT = y(Math.min(b.top, top)), yB = y(Math.max(b.base, 0)), open = b.top > top, lx = x0 + 4, lw = String(b.label).length * 5.7; let ly = yT + 11;
    while (bandLabs.some((o) => Math.abs(o.y - ly) < 11 && lx < o.x + o.w + 4 && o.x < lx + lw + 4)) ly += 12;
    bandLabs.push({ x: lx, y: ly, w: lw });
    s += `<g class="band ${b.cls || ''}" data-id="${b.id || ''}"><path d="M${f1(x0)} ${f1(yT)}V${f1(yB)}H${f1(x1)}V${f1(yT)}${open ? '' : 'Z'}"/><text class="ax" x="${f1(lx)}" y="${f1(ly)}">${esc(b.label)}</text></g>`; }
  if (env.hgrid) { const sm = routeSamples(r, 150), ft = (m) => 1450 + m / 0.3048; let near = '', line = '';
    for (const p of sm) { let hi = -1e9; for (let d = -6; d <= 6; d += 1) hi = Math.max(hi, env.hgrid(p.e * 1000, (p.n + d) * 1000)); near += `${f1(x(p.nm))} ${f1(y(ft(hi)))} `; line += `${f1(x(p.nm))} ${f1(y(ft(env.hgrid(p.e * 1000, p.n * 1000))))} `; }
    s += `<polygon class="near" points="${L} ${B} ${near}${W - R} ${B}"/><polygon class="terr" points="${L} ${B} ${line}${W - R} ${B}"/>`; }
  else s += `<polygon class="terr" points="${L} ${B} ${x(0)} ${y(1450)} ${x(12)} ${y(1700)} ${x(14.1)} ${y(4100)} ${x(16)} ${y(1900)} ${x(r.nm)} ${y(1480)} ${W - R} ${B}"/>`;
  for (const b of cfg.bases || []) { const a = PLACES[b.at], nm = b.at === 'KXYZ' ? 0 : r.nm, ft = b.agl + a.elev, x0 = b.at === 'KXYZ' ? x(0) : x(r.nm - (b.span || 9)), x1 = b.at === 'KXYZ' ? x(b.span || 9) : x(r.nm);
    s += `<g class="base ${b.cls || ''}" data-id="${b.id || ''}"><line x1="${f1(x0)}" x2="${f1(x1)}" y1="${f1(y(ft))}" y2="${f1(y(ft))}"/><line class="up" x1="${f1(x(nm))}" x2="${f1(x(nm))}" y1="${f1(y(a.elev))}" y2="${f1(y(ft))}"/><text class="ax" x="${f1(b.at === 'KXYZ' ? x0 + 3 : x1 - 3)}" y="${f1(y(ft) - 4)}" text-anchor="${b.at === 'KXYZ' ? 'start' : 'end'}">${esc(b.label)} = ${fmtInt(ft)} ft MSL</text></g>`; }
  if (cfg.cruise) s += `<g class="cruise"><line x1="${f1(x(0.8))}" x2="${f1(x(r.nm - 0.8))}" y1="${f1(y(cfg.cruise))}" y2="${f1(y(cfg.cruise))}"/><text class="ax" x="${f1(x(1.2))}" y="${f1(y(cfg.cruise) - 4)}">planned ${fmtInt(cfg.cruise)} ft MSL</text></g>`;
  for (const p of cfg.points || []) s += `<g class="xp ${p.cls || ''}" data-id="${p.id || ''}"><path d="M${f1(x(p.nm))} ${f1(y(p.alt) - 7)}l6.5 11h-13z"/><text class="ax" x="${f1(x(p.nm) + 9)}" y="${f1(y(p.alt) + 3)}">${esc(p.label)}</text></g>`;
  s += `<text class="ax st" x="${x(0)}" y="${H - 9}">KXYZ 1,450</text><text class="ax st" x="${f1(x(14.1))}" y="${H - 9}" text-anchor="middle">Ridge Pass 4,100</text><text class="ax st" x="${W - R}" y="${H - 9}" text-anchor="end">KXYW 1,480</text>`;
  if (cfg.wind) s += `<text class="ax wd" x="${W - R - 2}" y="11" text-anchor="end">${esc(cfg.wind)}</text>`;
  return `<div class="pcap">Terrain along the route, in feet above sea level (MSL). ${cfg.note || 'The lighter shape is the ridge beside the pass, up to 5,800 ft.'}</div><svg class="fig xs" viewBox="0 0 ${W} ${H}" role="img" aria-label="Terrain cross-section along the route">${s}</svg>`;
}

// ---------------------------------------------------------------- temperature against altitude
// cfg: { rows: [[altMSL, temp, dew]...], top, cloud: [base, top], marks: [{ id, alt, label, cls }], parcel: { t, td }, title }
export function profile(cfg) {
  const H = 230, L = 46, R = 10, B = H - 24, top = cfg.top || 12000, x = (t) => L + ((t + 25) / 55) * (W - L - R), y = (ft) => B - (ft / top) * (B - 22), rows = cfg.rows; let s = '';
  for (let a = 0; a <= top; a += 2000) s += `<line class="grid" x1="${L}" x2="${W - R}" y1="${f1(y(a))}" y2="${f1(y(a))}"/><text class="ax" x="${L - 4}" y="${f1(y(a) + 3.5)}" text-anchor="end">${fmtInt(a)}</text>`;
  for (let t = -20; t <= 30; t += 10) s += `<line class="grid" x1="${f1(x(t))}" x2="${f1(x(t))}" y1="22" y2="${B}"/><text class="ax" x="${f1(x(t) > W - 16 ? W - 1 : x(t))}" y="${H - 10}" text-anchor="${x(t) > W - 16 ? 'end' : 'middle'}">${t} °C</text>`;
  s += `<text class="ax" x="4" y="9">ft MSL</text><line class="zero" x1="${f1(x(0))}" x2="${f1(x(0))}" y1="22" y2="${B}"/>`;
  const boxes = [], XR = W - R - 4, XL = L + 4;
  const place = (text, cands) => { const w = String(text).length * 5.7; let pick = null, first = null;
    for (const c of cands) { const x0 = c.a === 'end' ? c.x - w : c.x, bx = { x0, x1: x0 + w, y0: c.y - 9, y1: c.y + 2 }; if (bx.x0 < L - 2 || bx.x1 > W - 1 || bx.y0 < 12 || bx.y1 > B + 1) continue; first = first || { c, bx };
      if (!boxes.some((o) => bx.x0 < o.x1 + 3 && o.x0 < bx.x1 + 3 && bx.y0 < o.y1 + 1 && o.y0 < bx.y1 + 1)) { pick = { c, bx }; break; } }
    pick = pick || first || { c: cands[0], bx: { x0: 0, x1: 0, y0: 0, y1: 0 } }; boxes.push(pick.bx); return `x="${f1(pick.c.x)}" y="${f1(pick.c.y)}" text-anchor="${pick.c.a}"`; };
  const sides = (Y, right) => { const r = [{ x: XR, y: Y - 3, a: 'end' }, { x: XR, y: Y + 10, a: 'end' }], l = [{ x: XL, y: Y - 3, a: 'start' }, { x: XL, y: Y + 10, a: 'start' }]; return right ? [...r, ...l] : [...l, ...r]; };
  const markAt = (cfg.marks || []).map((m) => place(m.label, sides(y(m.alt), true)));
  let fz = null; for (let i = 1; i < rows.length; i++) if ((rows[i - 1][1] > 0) !== (rows[i][1] > 0)) { const a = rows[i - 1], b = rows[i]; fz = a[0] + ((0 - a[1]) / (b[1] - a[1])) * (b[0] - a[0]); break; }
  const fzText = fz != null && cfg.freeze !== false ? `freezing level about ${fmtInt(Math.round(fz / 100) * 100)} ft MSL` : '', fzAt = fzText ? place(fzText, sides(y(fz), false)) : '';
  if (cfg.cloud) { const ct = `cloud ${fmtInt(cfg.cloud[0])} to ${fmtInt(cfg.cloud[1])} ft MSL`, yt = y(cfg.cloud[1]) + 11, yb = y(cfg.cloud[0]) - 4;
    s += `<rect class="cloud" x="${L}" y="${f1(y(cfg.cloud[1]))}" width="${W - L - R}" height="${f1(y(cfg.cloud[0]) - y(cfg.cloud[1]))}"/><text class="ax" ${place(ct, [{ x: XR, y: yt, a: 'end' }, { x: XR, y: yb, a: 'end' }, { x: XL, y: yt, a: 'start' }, { x: XL, y: yb, a: 'start' }])}>${ct}</text>`; }
  if (fzText) s += `<line class="fz" x1="${L}" x2="${W - R}" y1="${f1(y(fz))}" y2="${f1(y(fz))}"/><text class="ax fzt" ${fzAt}>${fzText}</text>`;
  s += `<polyline class="dew" points="${rows.map((r) => `${f1(x(r[2]))},${f1(y(r[0]))}`).join(' ')}"/><polyline class="temp" points="${rows.map((r) => `${f1(x(r[1]))},${f1(y(r[0]))}`).join(' ')}"/>`;
  if (cfg.parcel) { const p = cfg.parcel, z0 = rows[0][0], lcl = z0 + ((p.t - p.td) / 2.5) * 1000, tl = p.t - 3 * ((lcl - z0) / 1000), zt = Math.min(top, p.to || top), pts = [[p.t, z0], [tl, lcl]]; if (zt > lcl) pts.push([tl - 1.5 * ((zt - lcl) / 1000), zt]); else pts[1] = [p.t - 3 * ((zt - z0) / 1000), zt];
    const ex = x(pts[pts.length - 1][0]), ey = y(pts[pts.length - 1][1]), mx = (x(pts[0][0]) + ex) / 2, my = (y(pts[0][1]) + ey) / 2;
    s += `<polyline class="parcel" points="${pts.map((q) => `${f1(x(q[0]))},${f1(y(q[1]))}`).join(' ')}"/>`;
    if (zt - z0 >= 1500) s += `<text class="ax pl" ${place('rising parcel', [{ x: ex + 5, y: ey + 12, a: 'start' }, { x: ex + 5, y: ey + 24, a: 'start' }, { x: mx + 8, y: my + 4, a: 'start' }, { x: ex - 5, y: ey + 12, a: 'end' }, { x: mx - 8, y: my + 4, a: 'end' }])}>rising parcel</text>`; }
  (cfg.marks || []).forEach((m, i) => { s += `<g class="xp ${m.cls || ''}" data-id="${m.id || ''}"><line class="ml" x1="${L}" x2="${W - R}" y1="${f1(y(m.alt))}" y2="${f1(y(m.alt))}"/><text class="ax" ${markAt[i]}>${esc(m.label)}</text></g>`; });
  return `<div class="pcap">${cfg.title || 'Temperature with height'}: <span class="k-temp">temperature</span> and <span class="k-dew">dewpoint</span>. Where the two lines meet, the air is saturated.</div><svg class="fig pf" viewBox="0 0 ${W} ${H}" role="img" aria-label="Temperature and dewpoint against altitude">${s}</svg>`;
}

// ---------------------------------------------------------------- winds and temperatures aloft, as issued
// cfg: { cid, ks: [0, 1, 2] }
export function fb(cfg) {
  const out = []; for (const k of cfg.ks || [0]) { const f = fbOf(cfg.cid, k), id = `${cfg.cid}.fb${k}`;
    out.push(`<div class="fbb" data-id="${id}"><div class="fbh">DATA BASED ON ${String(zDay(f.based)).padStart(2, '0')}${zHM(f.based)}<br>VALID ${String(zDay(f.valid)).padStart(2, '0')}${zHM(f.valid)} &nbsp; FOR USE ${zHM(f.use[0]).slice(0, 4)}-${zHM(f.use[1])}. TEMPS NEG ABV 24000</div><table class="fbt"><tr><th>FT</th>${f.alts.map((a) => `<th>${a}</th>`).join('')}</tr>${f.rows.map((r) => `<tr><th>${r.id}</th>${r.codes.map((c, j) => `<td><span class="cell" data-id="${id}#${r.id}@${f.alts[j]}">${c || '&nbsp;'}</span></td>`).join('')}</tr>`).join('')}</table></div>`); }
  return `<div class="pcap">${badge('fcst')} Winds and temperatures aloft (FB). Altitudes are MSL, directions true.</div>${out.join('')}`;
}
export const sayCell = (id) => { const m = /^(\w+)\.fb(\d)#(\w+)@(\d+)$/.exec(id); if (!m) return ''; const f = fbOf(m[1], +m[2]), r = f.rows.find((x) => x.id === m[3]), code = r.codes[f.alts.indexOf(+m[4])], d = decodeFB(code, +m[4]); return `${code}: ${m[3]} at ${fmtInt(+m[4])} ft MSL, valid ${zHM(f.valid)}. ${d ? d.say : 'No forecast'}.`; };

export const TABS = { pmap: 'Map', air: 'Air', hilo: 'Altimeter', station: 'Town', timeline: 'Timeline', map: 'Map', xsec: 'Terrain', profile: 'Temperature', fb: 'Winds aloft', html: 'Table' };
export function pane(kind, cfg, env) {
  if (kind === 'timeline') return timeline(cfg); if (kind === 'map') return map(cfg, env); if (kind === 'xsec') return xsec(cfg, env); if (kind === 'profile') return profile(cfg); if (kind === 'fb') return fb(cfg);
  if (kind === 'pmap') return pmap(cfg, badge); if (kind === 'air') return air(cfg); if (kind === 'hilo') return hilo(cfg); if (kind === 'station') return station(cfg);
  if (kind === 'html') return typeof cfg.html === 'function' ? cfg.html(env) : cfg.html;
  throw new Error('no pane ' + kind);
}
