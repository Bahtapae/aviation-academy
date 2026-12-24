// Cards of the Section 8 (airspace) video shots (see rxf.js; the others are in rxcards.js, wxcards.js, wbcards.js).
//   sect   Section 8's own chart, as large as the card. Places are miles east and north of KXYZ.
//          s: how much larger than on the page (2); view: [x0, y0, x1, y1]; views: [{ t, v, d }] later views, each d seconds long;
//          hl: [{ t: [a, b], id: 'd-xyz' }] the airspace the voice talks about (the rest fades); tfr: [{ t: [a, b] }];
//          rings: [{ t: [a, b], x, y, r (px) | nm, tone }]; tags: [{ t, x, y, text, dx, dy, tone, fs }];
//          lines: [{ t, pts, d, tone, dash, w, arrow }]; dots: [{ t, x, y, n, tone }]; you, oth: { keys: [{ t, x, y, hdg }], s }
//          boxes: [{ t: [a, b], x, y, w, h (px on the card), tone }]
//          Section 9: nav: true (the VOR, the landmarks, latitude and longitude), vor: false, vorBox: false (without the VOR, without its data box), mef: true, plot: { t: [a, b], keys: [{ t, hole, brg, d }] } the plotter,
//          angs: [{ t: [a, b], x, y, a, b (degrees on the chart), r (px), tone, text }]
import { ease, seg, lerp } from './anim.js';
import { esc, span } from './wbcards.js';
import { TONE } from './rxcards.js';
import { createChart } from '../../airspace/chart.js';
import { createPlotter } from '../../nav/plotter.js';
import { mefs } from '../../nav/navgeo.js';

const on = (t, a, d = .35) => ease(seg(t, a, a + d)), spans = (L) => (L || []).map((x) => ({ ...x, t: span(x.t) })), live = (x, t) => t >= x.t[0] && (x.t[1] == null || t < x.t[1]), gone = (x, t) => (x.t[1] == null ? 1 : 1 - ease(seg(t, x.t[1] - .3, x.t[1])));
const PLANE = 'M0-52c6 0 9 8 9 22v10l58 18v13L9 4v26l18 13v9L0 45l-27 7v-9l18-13V4l-58 7V-2L-9-20v-10c0-14 3-22 9-22z';
/** where something is at time t; keys: [{ t, x, y, hdg }] */
const pose = (K, t) => { let i = 0; while (i + 1 < K.length && t >= K[i + 1].t) i++; const a = K[i], b = K[Math.min(K.length - 1, i + 1)], k = a === b ? 0 : seg(t, a.t, b.t), h0 = a.hdg ?? 0, h1 = b.hdg ?? h0; return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), hdg: h0 + (((h1 - h0 + 540) % 360) - 180) * ease(seg(k, 0, .3)) }; };

function sect(c, body) {
  const W = c.w || c.box[2], H = c.h || 1080, s = c.s || 2;
  body.innerHTML = `<div class="sect" style="width:${W}px;height:${H}px"><div class="sect-h" style="width:${W / s}px;height:${H / s}px;transform:scale(${s})"></div><svg class="sect-o" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"></svg></div>`;
  const ch = createChart(body.querySelector('.sect-h'), { film: true, zoom: false, ...(c.nav ? { nav: true } : {}), ...(c.mef ? { mef: mefs() } : {}), ...(c.vor === false ? { vor: false } : {}), ...(c.vorBox === false ? { vorBox: false } : {}) }), PL = c.plot ? createPlotter(ch) : null, PT = c.plot ? span(c.plot.t) : null, ov = body.querySelector('.sect-o'), V = [{ t: -9, v: c.view }, ...(c.views || [])], HL = spans(c.hl), TF = spans(c.tfr), L = Object.fromEntries(['rings', 'tags', 'lines', 'dots', 'boxes', 'angs'].map((k) => [k, spans(c[k])]));
  const P = (x, y) => { const [a, b] = ch.toPx(x, y); return [a * s, b * s]; }; let was = '', hl = null, tf = null, mark = 0, pk = '';
  const up = (t) => {
    let i = 0; while (i + 1 < V.length && t >= V[i + 1].t) i++; const b = V[i].v, a = V[Math.max(0, i - 1)].v, k = i ? ease(seg(t, V[i].t, V[i].t + (V[i].d ?? 1.8))) : 1, wa = a[2] - a[0], wb = b[2] - b[0], w = Math.exp(lerp(Math.log(wa), Math.log(wb), k)), u = Math.abs(wa - wb) < 1e-6 ? k : (w - wa) / (wb - wa), v = a.map((q, j) => lerp(q, b[j], u)), key = v.map((q) => q.toFixed(4)).join();
    if (key !== was) { was = key; ch.setView(v, { animate: false }); mark++; }
    const hs = [...new Set(HL.filter((q) => live(q, t)).map((q) => q.id))], h = hs.join(); if (h !== (hl ?? '')) { hl = h; ch.highlight(hs.length ? hs : null); mark++; }
    const f = TF.some((q) => live(q, t)); if (f !== tf) { tf = f; ch.setTfr(f); mark++; }
    if (PL) { const vis = t >= PT[0] && (PT[1] == null || t < PT[1]); if (vis !== PL.state.open) { vis ? PL.open() : PL.close(); mark++; } if (vis) { const K = c.plot.keys; let h = K[0].hole, r = K[0].brg; for (const q of K.slice(1)) { if (t < q.t) break; const k = ease(seg(t, q.t, q.t + (q.d ?? 1.6))); h = [lerp(h[0], q.hole[0], k), lerp(h[1], q.hole[1], k)]; r += (((q.brg - r + 540) % 360) + 360) % 360 * k - 180 * k; } const kk = h.map((n) => n.toFixed(3)).join() + r.toFixed(2); if (kk !== pk) { pk = kk; PL.set({ hole: h, brg: r }); mark++; } } }
    let g = ''; const col = (q, d) => TONE[q.tone] || q.tone || d;
    for (const q of L.lines) { if (!live(q, t)) continue; const pts = q.pts.map((p) => P(...p)), seglen = pts.slice(1).map((p, j) => Math.hypot(p[0] - pts[j][0], p[1] - pts[j][1])); let left = seglen.reduce((m, n) => m + n, 0) * ease(seg(t, q.t[0], q.t[0] + (q.d ?? 1.2))); const out = [pts[0]]; for (let j = 0; j < seglen.length && left > 0; j++) { const r = Math.min(1, left / seglen[j]); out.push([lerp(pts[j][0], pts[j + 1][0], r), lerp(pts[j][1], pts[j + 1][1], r)]); left -= seglen[j]; } const d = out.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' '), z = q.w || 10; g += `<g opacity="${gone(q, t).toFixed(3)}"><polyline points="${d}" fill="none" stroke="#fff" stroke-width="${z + 9}" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${d}" fill="none" stroke="${col(q, '#FF5E1A')}" stroke-width="${z}" stroke-linecap="round" stroke-linejoin="round" ${q.dash ? `stroke-dasharray="${z * 1.6} ${z * 1.9}"` : ''}/></g>`; }
    for (const q of L.angs) { if (!live(q, t)) continue; const [x, y] = P(q.x, q.y), k = ease(seg(t, q.t[0], q.t[0] + (q.d ?? 1))), r = q.r || 150, e = lerp(q.a, q.b, k), pt = (d, l) => [x + Math.sin(d * Math.PI / 180) * l, y - Math.cos(d * Math.PI / 180) * l], N = 44, A = Array.from({ length: N + 1 }, (_, i) => pt(lerp(q.a, e, i / N), r)), z = A[N], f = A[N - 1], an = Math.atan2(z[1] - f[1], z[0] - f[0]) * 180 / Math.PI, d = A.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L'), c2 = col(q, '#FF5E1A'), nn = pt(q.a, r * 1.25), m = pt((q.a + q.b) / 2, q.tr || r + 70); g += `<g opacity="${gone(q, t).toFixed(3)}"><path d="M${x} ${y}L${d}Z" fill="${c2}" opacity=".2"/>${q.north === false ? '' : `<path d="M${x} ${y}L${nn[0]} ${nn[1]}" stroke="#fff" stroke-width="13"/><path d="M${x} ${y}L${nn[0]} ${nn[1]}" stroke="#14181B" stroke-width="6"/>`}<path d="M${d}" fill="none" stroke="#fff" stroke-width="20"/><path d="M${d}" fill="none" stroke="${c2}" stroke-width="11"/>${Math.abs(e - q.a) > 5 ? `<path transform="translate(${z[0]} ${z[1]}) rotate(${an})" d="M14 0L-26 -20V20Z" fill="${c2}" stroke="#fff" stroke-width="4"/>` : ''}</g>`; if (q.text) L.tags.push({ ...q, tt: 1, xy: m, text: q.text, t: [q.tt ?? q.t[0] + .8, q.t[1]] }), q.text = null; }
    for (const q of L.rings) { if (!live(q, t)) continue; const o = on(t, q.t[0]), [x, y] = P(q.x, q.y), r = (q.nm ? q.nm * (P(1, 0)[0] - P(0, 0)[0]) : q.r || 90) * lerp(1.35, 1, o) * (1 + (q.nm ? 0 : .035 * Math.sin((t - q.t[0]) * 5))); g += `<g opacity="${(o * gone(q, t)).toFixed(3)}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="#fff" stroke-width="17"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${col(q, '#FF5E1A')}" stroke-width="9"/></g>`; }
    for (const q of L.boxes) { if (!live(q, t)) continue; const o = on(t, q.t[0]), z = 10 + (1 - o) * 18; g += `<g opacity="${(o * gone(q, t)).toFixed(3)}">${[['#fff', 17], [col(q, '#FF5E1A'), 9]].map(([k2, w2]) => `<rect x="${q.x - z}" y="${q.y - z}" width="${q.w + 2 * z}" height="${q.h + 2 * z}" rx="16" fill="none" stroke="${k2}" stroke-width="${w2}"/>`).join('')}</g>`; }
    for (const q of L.dots) { if (!live(q, t)) continue; const o = on(t, q.t[0], .25), [x, y] = P(q.x, q.y), r = (q.r || 34) * lerp(1.5, 1, o); g += `<g opacity="${(o * gone(q, t)).toFixed(3)}"><circle cx="${x}" cy="${y}" r="${r}" fill="${col(q, '#FF5E1A')}" stroke="#fff" stroke-width="6"/><text x="${x}" y="${y + r * .38}" text-anchor="middle" style="font:850 ${r * 1.1}px Archivo;fill:#fff">${esc(q.n ?? '')}</text></g>`; }
    for (const [id, c2] of [['oth', '#2F8C9C'], ['you', '#FF5E1A']]) if (c[id]) { const q = c[id]; if (q.t != null && t < q.t) continue; const p = pose(q.keys, t), [x, y] = P(p.x, p.y); g += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${p.hdg.toFixed(1)}) scale(${q.s || 1})"><path d="${PLANE}" fill="${c2}" stroke="#fff" stroke-width="14" stroke-linejoin="round" paint-order="stroke"/><path d="${PLANE}" fill="${c2}" stroke="#14181B" stroke-width="3.5" stroke-linejoin="round"/></g>`; }
    for (const q of L.tags) { if (!live(q, t)) continue; const o = on(t, q.t[0]), fs = q.fs || 46, [x, y] = q.xy || P(q.x, q.y), X = x + (q.dx || 0), Y = y + (q.dy || 0), w2 = (q.wd ??= (() => { const m = document.createElement('canvas').getContext('2d'); m.font = `800 ${fs}px Archivo`; return m.measureText(q.text).width; })()) + fs * 1.1; g += `<g opacity="${(o * gone(q, t)).toFixed(3)}">${q.dx || q.dy ? `<path d="M${x} ${y}L${X} ${Y}" stroke="#fff" stroke-width="10"/><path d="M${x} ${y}L${X} ${Y}" stroke="#14181B" stroke-width="4"/>` : ''}<rect x="${X - w2 / 2}" y="${Y - fs * .86}" width="${w2}" height="${fs * 1.72}" rx="${fs * .32}" fill="#fff" stroke="${col(q, '#14181B')}" stroke-width="5"/><text x="${X}" y="${Y + fs * .35}" text-anchor="middle" style="font:800 ${fs}px Archivo;fill:${col(q, '#14181B')}">${esc(q.text)}</text></g>`; }
    ov.innerHTML = g;
  };
  up.sig = () => mark + ov.innerHTML; return up;
}

export const ASCARDS = { sect };
export const ASCSS = `
.sect{position:relative;overflow:hidden;background:#EEF3DF;border-radius:inherit}.sect *{transition:none!important}
.sect-h{position:absolute;left:0;top:0;transform-origin:0 0}.sect-o{position:absolute;left:0;top:0;display:block}
.sect .as-chart-over,.sect .plotter .hd{display:none}
.wc-sect{padding:0!important;overflow:hidden}
`;
