// Cards of the Section 12 (Flying exercises) video shots (see rxf.js; the picture itself is world 'fly', flyworld.js). The numbers are
// always those of the airplane in the picture at that moment: the same flight, the same instruments as in Study. Times are seconds.
//   panel    the six instruments (../../fly/panel.js). mark: [{ t: [a, b], k: ['asi'] }] a ring, only: [{ t, k: [...] }] the others get dark
//            (k: null = all again), fail: [{ t, k: [...] }] covered with a cross. k: asi ai alt tc hi vsi
//   gauge    one of them, big. k; marks: [{ t: [a, b], v, tone }] (asi only: a mark at that speed)
//   hud      large numbers. items: ['ias', 'bank', { k: 'g', t, name }] ...; cols; hot: [{ t: [a, b], k }]
//   curve    a line on squared paper: x: [lo, hi], y: [lo, hi], xt, yt: ticks [value | { v, s: text }], xl, yl, pts, line: [t0, t1] (it is drawn),
//            dots: [{ t: [a, b], keys: [{ t, x, d }], text: [[t, 'text']] , tone }], zones: [{ t, x0, x1, tone, text }], notes: [{ t, x, y, text, tone, dx, dy }]
//   wing     the wing from the side in the moving air: see below
//   keysq    what the hands and feet do. rows: [{ k: 'yoke' | 'rudder' | 'power' | 'brake' | 'flaps' | 'eyes', t, text, now: [a, b] }]
import { ease, seg, lerp } from './anim.js';
import { esc, vis, span } from './wbcards.js';
import { draw, gaugeAt, asA, ORDER } from '../../fly/panel.js';
import { HUD } from '../../fly/readout.js';

const HOT = '#FF5E1A', TONES = { hot: HOT, blue: '#1D5FA8', ok: '#1E7A46', no: '#C62A1F', ink: '#14181B', gold: '#B86E00' }, tone = (c) => TONES[c] || c || HOT;
const now = (L, t) => { let v = null; for (const m of L || []) { const s = span(m.t); if (t >= s[0] && (s[1] == null || t <= s[1])) v = m.k; } return v; };
const paper = (body, w, h) => { const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; c.style.cssText = `width:${w}px;height:${h}px;display:block`; body.appendChild(c); const g = c.getContext('2d'); return { g, clean: () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w * 2, h * 2); g.setTransform(2, 0, 0, 2, 0, 0); } }; };

function panel(c, body, X) {
  const w = c.box[2], h = w * 2 / 3, P = paper(body, w, h); let k = '', n = 0;
  const up = (t) => { const q = X.w3.q, m = now(c.mark, t), o = now(c.only, t), f = now(c.fail, t), beat = m ? (Math.floor(t * 30) % 30) : 0, s = [q.ias, q.pitch, q.bank, q.alt, q.vs, q.hdg, q.turn, q.slip].map((v) => v.toFixed(2)).join() + m + '|' + o + '|' + f; if (s === k) return; k = s; n++; P.clean(); draw(P.g, 0, 0, w, q, { mark: m, only: o, fail: f }); };
  up.sig = () => c.type + n; return up;
}
function gauge(c, body, X) {
  const w = c.box[2], P = paper(body, w, w), cx = w / 2, r = w * .44; let k = '', n = 0;
  // a mark: an arrow on the rim that points at one speed (airspeed indicator only)
  const M = c.k === 'asi' ? (c.marks || []).map((m) => ({ ...m, s: span(m.t) })) : [], mark = (m, o) => { if (o <= 0) return; const g = P.g; g.save(); g.globalAlpha = o; g.translate(cx, cx); g.rotate(asA(m.v) * Math.PI / 180); g.fillStyle = tone(m.tone); g.strokeStyle = '#fff'; g.lineWidth = r * .022; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, -r * .86); g.lineTo(-r * .095, -r * 1.1); g.lineTo(r * .095, -r * 1.1); g.closePath(); g.fill(); g.stroke(); g.restore(); };
  const up = (t) => { const q = X.w3.q, s = JSON.stringify([q.ias, q.pitch, q.bank, q.alt, q.vs, q.hdg, q.turn, q.slip].map((v) => +v.toFixed(2))) + (c.ring ? now([{ t: c.ring, k: 1 }], t) : '') + M.map((m) => vis(t, m.s[0], m.s[1], .3).toFixed(2)); if (s === k) return; k = s; n++; P.clean(); gaugeAt(P.g, c.k, cx, cx, r, q, { ring: c.ring && now([{ t: c.ring, k: 1 }], t) }); for (const m of M) mark(m, vis(t, m.s[0], m.s[1], .3)); };
  up.sig = () => c.type + c.k + n; return up;
}
function hud(c, body, X) {
  const I = c.items.map((i) => (typeof i === 'string' ? { k: i } : i)); body.innerHTML = `<div class="fh" style="grid-template-columns:repeat(${c.cols || 1},minmax(0,1fr))">${I.map((i) => `<div class="fq"><i>${esc(i.name || HUD[i.k][0])}</i><b></b></div>`).join('')}</div>`; const E = [...body.querySelectorAll('.fq')]; let fit = 0;
  // the widest text that a line can have (a big climb, four digits, a turn to the right) decides its size, so that nothing runs out of its card
  const WIDE = { ias: 108, alt: 4880, up: 1480, bank: 28, nz: 1.4, hdg: 288, gs: 108, vs: -580, thr: 1, pitch: -8, alpha: 12, rpm: 2480 }, size = () => { let k = 1; I.forEach((i, j) => { const b = E[j].lastChild, s = b.textContent; try { b.textContent = i.f ? s : HUD[i.k][1](WIDE); k = Math.min(k, b.clientWidth / b.scrollWidth); } catch { /* a line of its own */ } b.textContent = s; }); if (k < 1) for (const e of E) e.lastChild.style.fontSize = (1.24 * k * .985).toFixed(3) + 'em'; };
  return (t) => (fit || (fit = 1, size()), I).forEach((i, j) => { const e = E[j], o = i.t == null ? 1 : vis(t, i.t, null, .3), hot = (c.hot || []).some((x) => x.k === i.k && t >= span(x.t)[0] && (span(x.t)[1] == null || t <= span(x.t)[1])); e.style.opacity = o.toFixed(2); e.className = 'fq' + (hot ? ' hot' : ''); const s = i.f ? i.f(X.w3.q) : HUD[i.k][1](X.w3.q), b = e.lastChild; if (b.textContent !== s) b.textContent = s; });
}
function curve(c, body) {
  const w = c.box[2] - 56, h = c.h || Math.round(w * .62), L = c.yt ? 118 : 30, Bt = 92, x = (v) => L + (v - c.x[0]) / (c.x[1] - c.x[0]) * (w - L - 24), y = (v) => h - Bt - (v - c.y[0]) / (c.y[1] - c.y[0]) * (h - Bt - 24), T = (v) => (v.s != null ? [v.v, v.s] : [v, String(v)]);
  const P = c.pts, at = (v) => { let i = 1; while (i < P.length - 1 && P[i][0] < v) i++; return lerp(P[i - 1][1], P[i][1], (v - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); }, d = 'M' + P.map((p) => `${x(p[0]).toFixed(1)} ${y(p[1]).toFixed(1)}`).join('L'); let len = 0; for (let i = 1; i < P.length; i++) len += Math.hypot(x(P[i][0]) - x(P[i - 1][0]), y(P[i][1]) - y(P[i - 1][1]));
  const t_ = (px, py, s, a = 'middle', z = 34, f = '#38454e', wt = 720) => `<text x="${px}" y="${py}" text-anchor="${a}" style="font:${wt} ${z}px Archivo;fill:${f}">${esc(s)}</text>`;
  const grid = (c.xt || []).map(T).map(([v, s]) => `<path d="M${x(v)} ${y(c.y[0])}V${y(c.y[1])}" stroke="#D5DEE4" stroke-width="3"/>${t_(x(v), h - Bt + 42, s)}`).join('') + (c.yt || []).map(T).map(([v, s]) => `<path d="M${x(c.x[0])} ${y(v)}H${x(c.x[1])}" stroke="#D5DEE4" stroke-width="3"/>${t_(L - 14, y(v) + 12, s, 'end')}`).join('');
  body.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;overflow:visible"><g class="z"></g>${grid}<path d="M${x(c.x[0])} ${y(c.y[1])}V${y(c.y[0])}H${x(c.x[1])}" fill="none" stroke="#14181B" stroke-width="5"/>${c.xl ? t_((x(c.x[0]) + x(c.x[1])) / 2, h - 6, c.xl, 'middle', 34, '#14181B', 800) : ''}<path class="l" d="${d}" fill="none" stroke="${tone(c.tone)}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${len}"/><g class="n"></g></svg>`;
  const S = body.querySelector('svg'), l = S.querySelector('.l'), N = S.querySelector('.n'), Z = S.querySelector('.z'), key = (K, t) => { let v = K[0].x; for (const q of K.slice(1)) { if (t < q.t) break; v = lerp(v, q.x, ease(seg(t, q.t, q.t + (q.d ?? 1.2)))); } return v; };
  return (t) => {
    l.setAttribute('stroke-dashoffset', (c.line ? len * (1 - ease(seg(t, c.line[0], c.line[1]))) : 0).toFixed(1)); let z = '', g = '';
    for (const q of c.zones || []) { const s = span(q.t), o = t < s[0] ? 0 : vis(t, s[0], s[1], .4); if (o > 0) z += `<g opacity="${o.toFixed(3)}"><rect x="${x(q.x0)}" y="${y(c.y[1])}" width="${x(q.x1) - x(q.x0)}" height="${y(c.y[0]) - y(c.y[1])}" fill="${tone(q.tone)}" opacity=".16"/>${q.text ? t_((x(q.x0) + x(q.x1)) / 2, y(c.y[1]) + 44, q.text, 'middle', q.fs || 36, tone(q.tone), 820) : ''}</g>`; }
    for (const q of c.dots || []) { const s = span(q.t), o = t < s[0] ? 0 : vis(t, s[0], s[1], .3); if (o <= 0) continue; const v = key(q.keys, t), a = x(v), b = y(at(v)); let tx = ''; for (const [u, s2] of q.text || []) if (t >= u) tx = s2; g += `<g opacity="${o.toFixed(3)}"><path d="M${a} ${y(c.y[0])}V${b}H${x(c.x[0])}" fill="none" stroke="${tone(q.tone)}" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round"/><circle cx="${a}" cy="${b}" r="19" fill="${tone(q.tone)}" stroke="#fff" stroke-width="6"/>${tx ? `<text x="${a + (q.dx ?? -30)}" y="${b + (q.dy ?? -30)}" text-anchor="${q.anchor || 'end'}" stroke="#fff" stroke-width="14" stroke-linejoin="round" paint-order="stroke" style="font:850 ${q.fs || 58}px Archivo;fill:${tone(q.tone)}">${esc(tx)}</text>` : ''}</g>`; }
    for (const q of c.notes || []) { const s = span(q.t), o = t < s[0] ? 0 : vis(t, s[0], s[1], .3); if (o > 0) g += `<g opacity="${o.toFixed(3)}">${q.dot === false ? '' : `<circle cx="${x(q.x)}" cy="${y(q.y ?? at(q.x))}" r="15" fill="${tone(q.tone)}" stroke="#fff" stroke-width="5"/>`}<text x="${x(q.x) + (q.dx ?? -26)}" y="${y(q.y ?? at(q.x)) + (q.dy ?? -26)}" text-anchor="${q.anchor || 'end'}" stroke="#fff" stroke-width="14" stroke-linejoin="round" paint-order="stroke" style="font:830 ${q.fs || 46}px Archivo;fill:${tone(q.tone)}">${esc(q.text)}</text></g>`; }
    if (N.innerHTML !== g) N.innerHTML = g; if (Z.innerHTML !== z) Z.innerHTML = z;
  };
}
const KEYI = {
  yoke: '<path d="M8 20v14a8 8 0 0 0 8 8h32a8 8 0 0 0 8-8V20M32 42v14" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>', rudder: '<rect x="8" y="12" width="18" height="40" rx="6" fill="currentColor"/><rect x="38" y="20" width="18" height="40" rx="6" fill="currentColor" opacity=".55"/>',
  rudderR: '<rect x="8" y="20" width="18" height="40" rx="6" fill="currentColor" opacity=".55"/><rect x="38" y="12" width="18" height="40" rx="6" fill="currentColor"/>',
  power: '<circle cx="46" cy="32" r="14" fill="currentColor"/><rect x="4" y="27" width="34" height="10" rx="5" fill="currentColor"/>', brake: '<circle cx="32" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="8"/><circle cx="32" cy="32" r="9" fill="currentColor"/>',
  flaps: '<path d="M4 24c14-10 26-8 36-2l-2 10H8z" fill="currentColor"/><path d="M42 28l18 20-7 5-15-19z" fill="currentColor" opacity=".7"/>', eyes: '<path d="M4 32c14-22 42-22 56 0-14 22-42 22-56 0z" fill="none" stroke="currentColor" stroke-width="7"/><circle cx="32" cy="32" r="10" fill="currentColor"/>',
  radio: '<rect x="8" y="24" width="48" height="32" rx="6" fill="currentColor"/><path d="M16 24L38 6" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>', trim: '<circle cx="32" cy="32" r="25" fill="none" stroke="currentColor" stroke-width="8" stroke-dasharray="9 7"/><path d="M32 14v36" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>' };
function keysq(c, body) {
  body.innerHTML = `<div class="kq">${c.rows.map((r) => `<div class="kr"><svg viewBox="0 0 64 64">${KEYI[r.k] || ''}</svg><p>${esc(r.text)}</p></div>`).join('')}</div>`; const E = [...body.querySelectorAll('.kr')];
  return (t) => c.rows.forEach((r, i) => { const o = vis(t, r.t, null, .3), nx = c.rows[i + 1], a = r.now ? t >= r.now[0] && t < r.now[1] : t >= r.t && (!nx || t < nx.t); E[i].style.opacity = o.toFixed(3); E[i].className = 'kr' + (a ? ' now' : ''); });
}
// the wing from the side in the moving air. keys: [{ t, a, d }] its angle to the air, or live: true (the angle of the flight in the picture)
// crit: 16 the angle where the smooth air breaks away; ang: t (the angle is drawn), text: [[t, 'words']]
function wing(c, body, X) {
  const w = c.box[2], h = c.h || Math.round(w * .6), crit = c.crit || 16, cx = w * .46, cy = h * .54, L = w * .44; body.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;border-radius:.5em;background:linear-gradient(#cfe8f8,#f3fafe);border:5px solid #fff;box-shadow:0 14px 28px rgba(20,40,60,.22)"><g></g></svg>`; const G = body.querySelector('g');
  const foil = 'M-0.30 0.012C-0.30 -0.045 -0.20 -0.115 0 -0.120C0.22 -0.122 0.48 -0.055 0.70 0.012C0.45 0.030 0.10 0.045 -0.12 0.042C-0.24 0.040 -0.30 0.034 -0.30 0.012Z'; const key = (t) => { let v = c.keys[0].a; for (const q of c.keys.slice(1)) { if (t < q.t) break; v = lerp(v, q.a, ease(seg(t, q.t, q.t + (q.d ?? 1.4)))); } return v; };
  return (t) => {
    const a = c.live ? Math.max(0, X.w3.q.alpha) : key(t), A = a * Math.PI / 180, br = ease(seg(a, crit - 1.5, crit + 2.5)); let g = '';
    for (let i = 0; i < 9; i++) {   // the air: it comes from the left and follows the wing, above it only as long as the angle is small enough
      const y0 = (i - 4) * h * .105, up = i < 5, P = []; for (let k = 0; k <= 46; k++) { const u = k / 46, x = u * w, s = (x - cx) / L, near = Math.exp(-Math.abs(y0) / (h * .20)), body2 = s < -.45 ? 0 : s > 1.1 ? 1 : (s + .45) / 1.55;
        let y = cy + y0 * (up ? 1 : 1); const lift = Math.exp(-((s - .02) ** 2) * 5) * h * (up ? -.11 : .055) * near, down = Math.sin(A) * L * near * (up ? 1 - br * .95 : 1) * (s < -.3 ? 0 : ease(Math.min(1, (s + .3) / 1.0))) * .66; y += lift + down;
        if (up && br > 0 && s > -.05) y += br * near * (Math.sin(s * 13 - t * 9 + i) * h * .042 * Math.min(1, (s + .05) * 2) - h * .06 * Math.min(1, s + .05)); P.push(`${x.toFixed(1)} ${y.toFixed(1)}`); }
      g += `<path d="M${P.join('L')}" fill="none" stroke="${up && br > .5 && i > 1 ? '#C62A1F' : '#1D5FA8'}" stroke-width="7" stroke-linecap="round" stroke-dasharray="58 26" stroke-dashoffset="${(-t * 260 % 84).toFixed(1)}" opacity="${(i === 0 || i === 8 ? .45 : .85)}"/>`; }
    g += `<g transform="translate(${cx} ${cy}) rotate(${a.toFixed(2)}) scale(${L})"><path d="${foil}" fill="#fff" stroke="#14181B" stroke-width=".016"/><path d="M-.27 -.02C-.2 -.09 -.1 -.108 0 -.112" stroke="#FF5E1A" stroke-width=".03" fill="none"/></g>`;
    if (c.ang != null && t > c.ang) { const o = vis(t, c.ang, null, .35), nx = cx - L * .3 * Math.cos(A), ny = cy - L * .3 * Math.sin(A), R = L * .62, e = [nx - R * Math.cos(A), ny - R * Math.sin(A)]; g += `<g opacity="${o.toFixed(3)}"><path d="M${nx} ${ny}H${nx - R}M${nx} ${ny}L${e[0]} ${e[1]}" stroke="#fff" stroke-width="15" stroke-linecap="round"/><path d="M${nx} ${ny}H${nx - R}M${nx} ${ny}L${e[0]} ${e[1]}" stroke="#FF5E1A" stroke-width="7" stroke-linecap="round"/>${c.num === false ? '' : `<text x="${nx - R * .96}" y="${ny - R * Math.sin(A) - 26}" stroke="#fff" stroke-width="14" stroke-linejoin="round" paint-order="stroke" style="font:850 62px Archivo;fill:#BF3E00">${Math.round(a)}°</text>`}</g>`; }
    let tx = ''; for (const [u, q] of c.text || []) if (t >= u) tx = q; if (tx) g += `<text x="${w / 2}" y="${h - 34}" text-anchor="middle" stroke="#fff" stroke-width="16" stroke-linejoin="round" paint-order="stroke" style="font:840 58px Archivo;fill:${br > .5 ? '#C62A1F' : '#14181B'}">${esc(tx)}</text>`;
    G.innerHTML = g;
  };
}
export const FLCARDS = { panel, gauge, hud, curve, keysq, wing };
export const FLCSS = `.wc-panel,.wc-gauge,.wc-wing,.wc-hud,.wc-keysq{background:none;border:0;padding:0;box-shadow:none}.wc-panel canvas{border-radius:18px;box-shadow:0 14px 30px rgba(20,40,60,.30)}.wc-gauge canvas{filter:drop-shadow(0 12px 20px rgba(20,40,60,.32))}
.fh{display:grid;gap:.34em}.fq{background:#fff;border:3px solid rgba(20,24,27,.13);border-radius:.42em;padding:.3em .6em .34em;box-shadow:0 8px 18px rgba(20,40,60,.16)}.fq i{display:block;font:680 .56em/1.2 Archivo;font-style:normal;color:#4B575F}.fq b{display:block;font:850 1.24em/1.08 Archivo;letter-spacing:-.02em;color:#14181B;white-space:nowrap;font-variant-numeric:tabular-nums}.fq.hot{border-color:#FF5E1A;box-shadow:0 0 0 .1em #FF5E1A;background:#FFF0E7}.fq.hot b{color:#BF3E00}
.kq{display:grid;gap:.34em}.kr{display:grid;grid-template-columns:1.9em 1fr;gap:.55em;align-items:center;background:#fff;border:3px solid rgba(20,24,27,.13);border-radius:.45em;padding:.34em .6em .36em .4em;box-shadow:0 8px 18px rgba(20,40,60,.14)}.kr svg{width:1.7em;height:1.7em;color:#1D5FA8;display:block}.kr p{margin:0;font:760 1em/1.16 Archivo;color:#14181B}.kr.now{border-color:#FF5E1A;box-shadow:0 0 0 .1em #FF5E1A;background:#FFF0E7}.kr.now svg{color:#FF5E1A}`;
