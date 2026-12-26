// Demo "rxf": the Section 7 (radio) video shots, in the site's clear-day look. Section 7's own airports, tower and Cessnas
// in 3D (rxworld.js); whoever talks sends out rings in their own color, and the words appear as they are spoken; cards for
// the radio, the frequencies, the conversation and the airport diagram (rxcards.js).
//
// All times are seconds (make.py turns the script's cues into seconds). Places are [x east, y north, z up] in metres.
// cfg: { duration, flat: 'sky'|'sec'|'warm'|'white' (no 3D),
//   ap: 'KXYZ'|'KXYW', tod: 'day'|'dusk'|'night', tods: [{ t, to }], lights: 0..1, lits: [{ t, k }]   the airport's lights
//   cam: { p, t, hfov } | { seat: true, pose: [x, y, z, hdg], yaw, pitch, hfov } | { follow: 'you', p, t }   cams: [{ t0, t1, p, t, hfov }]
//   planes: { you: { k, keys: [{ t, p, hdg, pitch, bank }], curve, auto, tint, t: [a, b] }, oth: {...} }
//   gun: [{ t: [a, b], colour, flash }]            the tower's light gun
//   zones: [{ c: [x, y], r, h: [low, high], color, t, o }]   a see-through block of airspace
//   talk: [{ id, who, name, t0, t1, parts: [{ k, s, t }], env, at: 'twr'|'you'|[x, y, z], hear: ['oth'], strip: false, hl: ['hold'], lane }]
//   radioAt: [{ t, com1: { act, sby }, com2 }]     the frequencies on the cockpit's radios
//   world: 'region': Section 8's region with its airspace instead of an airport (asworld.js: miles and feet)
//   world: 'nav': Section 9's land, the same region with better models (nvworld.js: miles and feet)
//   world: 'fly': Section 12's flights, land and airplane, as in Study (flyworld.js: metres)
//   world: 'stage': Section 10's ramp, rooms and cabin with people (jdstage.js: metres)
//   wet: true                                      water and puddles on runway 18-36 (KXYZ)
//   places: { twr: [x, y, z] }                     where somebody talks from, if not at KXYZ's tower
//   words, marks, cards, push, dim: see below; train: false hides the training line }
import * as THREE from 'three';
import { ease, seg, lerp } from './anim.js';
import { esc, vis, span, setEnd, CARDS } from './wbcards.js';
import { WXCARDS } from './wxcards.js';
import { RXCARDS, WHO, TONE, ICON, icon, bars, barsUp, wordsHtml, revealer } from './rxcards.js';
import { CSS } from './wbf.css.js';
import { WXCSS } from './wxf.css.js';
import { RXCSS } from './rxf.css.js';
import { makeWorld, mix3 } from './rxworld.js';
import { SIDE } from './rxart.js';
import { makeRegion } from './asworld.js';
import { makeNav } from './nvworld.js';
import { makeStage } from './jdstage.js';
import { ASCARDS, ASCSS } from './ascards.js';
import { NVCARDS, NVCSS } from './nvcards.js';
import { JDCARDS, JDCSS } from './jdcards.js';
import { BCCARDS, BCCSS } from './bccards.js';
import { FPCARDS, FPCSS } from './fpcards.js';
import { makeFly } from './flyworld.js';
import { FLCARDS, FLCSS } from './flcards.js';
import { GLCARDS, GLCSS } from './glcards.js';

const W = 1920, H = 1080, el = (html, root) => { const d = document.createElement('div'); d.innerHTML = html.trim(); const e = d.firstElementChild; root.appendChild(e); return e; };
let styled = false; const style = () => { if (styled) return; styled = true; for (const [id, css] of [['wbf-css', CSS], ['wxf-css', WXCSS], ['rxf-css', RXCSS], ['as-css', ASCSS], ['nv-css', NVCSS], ['jd-css', JDCSS], ['bc-css', BCCSS], ['fp-css', FPCSS], ['fl-css', FLCSS], ['gl-css', GLCSS]]) { if (document.getElementById(id)) continue; const s = document.createElement('style'); s.id = id; s.textContent = css; document.head.appendChild(s); } };
const PLACE = { twr: [-352, 470, 31], gnd: [-352, 470, 31], atis: [-352, 470, 31], app: [-3000, -6000, 900], uni: [-355, 330, 9], fss: [-352, 470, 31] };
const at = (v0, L, key, t, mix = lerp) => { let v = v0; for (const q of L || []) { if (q[key] == null || t < q.t[0]) continue; v = mix(v, q[key], ease(seg(t, q.t[0], q.t[1]))); } return v; };
const hull = (P) => { P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = []; for (const p of P) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (const p of P.reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } return [...lo.slice(0, -1), ...up.slice(0, -1)]; };

export const rxf = {
  id: 'rxf', title: 'Section 7: airport, radios and who is talking', duration: 6, kind: '3d',
  async setup(stage, D, cfg = {}) {
    style(); this.duration = cfg.duration || this.duration; setEnd(this.duration); await Promise.all(['700 40px "IBM Plex Mono"', '800 40px Archivo'].map((f) => document.fonts.load(f).catch(() => 0))); await Promise.all((cfg.cards || []).filter((c) => c.src).map((c) => { const i = new Image(); i.src = c.src; return i.decode(); }));
    const D3 = !!cfg.cam, talk = (cfg.talk || []).map((q) => ({ ...q, parts: q.parts.map((p) => ({ ...p })) }));
    stage.innerHTML = `<div class="wbf wxf rxf ${cfg.flat ? 'flat-' + cfg.flat : ''}">${D3 ? '<div class="rx-w"></div><canvas class="rx-comp" width="1920" height="1080"></canvas>' : ''}<div class="wf-ov"><svg width="1920" height="1080" viewBox="0 0 1920 1080"></svg></div><div class="wf-cards"></div>${cfg.train === false ? '' : `<p class="wf-train">${typeof cfg.train === 'string' ? cfg.train : cfg.world === 'fly' ? 'Training only, not a real place' : cfg.world === 'stage' ? 'Training only. The people and places are made up' : cfg.world === 'nav' ? 'Training only, not a real place. Heights are stretched' : cfg.world === 'region' ? 'Training only, not real airspace. Heights are stretched' : ((cfg.cards || []).some((c) => c.type === 'sect') ? 'Training only, not a real chart' : 'Training only, not a real airport')}${D3 && Object.entries(cfg.planes || {}).some(([id, p]) => (cfg.world === 'nav' ? p.k > .02 : (p.k || 1) > 1.4) && !(cfg.cam?.seat && (id === 'you' || id === cfg.cam.follow))) ? ', airplanes drawn larger' : ''}</p>`}</div>`;
    const q = (s) => stage.querySelector(s), ov = q('.wf-ov'), svg = q('.wf-ov svg'), cards = q('.wf-cards'), comp = q('.rx-comp')?.getContext('2d'); let w3 = null, zoom = 1, zx = W / 2, zy = H / 2, key = '';
    if ((cfg.cards || []).some((c) => c.box[0] <= 0 && c.box[2] >= W)) ov.style.zIndex = 4;   // a card as large as the picture: the words go on top of it
    if (D3) { const RA = cfg.radioAt; if (RA) { cfg.radioKey = (t) => { let i = 0; RA.forEach((r, j) => { if (t >= r.t) i = j; }); return 'r' + i; }; const L = RA; cfg.radioAt = (t) => { let r = L[0]; for (const x of L) if (t >= x.t) r = { com1: { ...r.com1, ...x.com1 }, com2: { ...r.com2, ...x.com2 } }; return r; }; } w3 = await (cfg.world === 'fly' ? makeFly : cfg.world === 'stage' ? makeStage : cfg.world === 'nav' ? makeNav : cfg.world === 'region' ? makeRegion : makeWorld)(cfg, q('.rx-w')); }
    const P0 = (p) => (w3 ? w3.project(p) : [p[0], p[1], true]), P = (p) => { const a = P0(p); return zoom === 1 ? a : [zx + (a[0] - zx) * zoom, zy + (a[1] - zy) * zoom, a[2]]; };
    // a place: a name (an airplane, the tower), a point, or a point on the screen { xy }
    const place = (a, t) => { if (a == null) return null; if (typeof a === 'string') { if (cfg.places?.[a]) return P(cfg.places[a]); const pl = w3?.planes[a]; if (pl) { const p = pl.p || w3.poseAt(pl.c, t); return P([p.p[0], p.p[1], p.p[2] + (w3.region ? 0 : 1.7 * (p.k || 0))]); } return PLACE[a] && w3 ? P(PLACE[a]) : null; } if (a.xy) return [...a.xy, true]; return P(a); };

    const words = (cfg.words || []).map((w) => ({ ...w, el: el(`<div class="wl ${w.kind || ''}"${w.color || w.fs ? ` style="${w.color ? `border-color:${TONE[w.color] || w.color};border-width:4px;` : ''}${w.fs ? `font-size:${w.fs}px` : ''}"` : ''}><b>${esc(w.text)}</b>${w.num ? `<i>${esc(w.num)}</i>` : ''}</div>`, ov) }));
    const strips = talk.filter((k) => k.strip !== false).map((k) => { const [n, c, i] = WHO[k.who] || WHO.p1, len = k.parts.reduce((a, p) => a + p.s.length + 1, 0); const e = el(`<section class="tk ${len > 175 ? 's' : len > 112 ? 'm' : ''}" style="--c:${k.color || c}"><header><div>${icon(i, 44)}<b>${esc(k.name || n)}</b></div>${bars(26)}</header><p>${wordsHtml(k)}</p></section>`, cards); for (const h of k.hl || []) { const [kk, cl] = h.split(':'); e.querySelectorAll('.k-' + kk).forEach((x) => x.classList.add(cl || 'hl')); } return { k, e, up: revealer(k, e) }; });
    const ALL = { ...CARDS, ...WXCARDS, ...RXCARDS, ...ASCARDS, ...NVCARDS, ...JDCARDS, ...BCCARDS, ...FPCARDS, ...FLCARDS, ...GLCARDS }, X = { talk, ov, svg, w3 };
    const deck = (cfg.cards || []).map((c) => { const [x, y, w] = c.box; if (!ALL[c.type]) throw new Error('no card type ' + c.type); const e = el(`<section class="wc wc-${c.type} ${c.cls || ""} ${c.bare ? 'bare' : ''}" style="left:${x}px;top:${y}px;width:${w}px;font-size:${c.fs || 40}px">${c.title ? `<h3>${esc(c.title)}</h3>` : ''}<div class="wc-b"></div></section>`, cards); return { c, e, t: span(c.t), up: ALL[c.type](c, e.querySelector('.wc-b'), X) }; });
    const put = (e, x, y, o, a = .5, b = .5) => { e.style.opacity = o.toFixed(3); e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${-a * 100}%,${-b * 100}%)`; };

    const MARK = {
      // a path over the ground or through the air, drawn from its start: { path, color, dash, dur, head, w }
      path(m, t) { const s = span(m.t), k = m.dur === 0 ? 1 : ease(seg(t, s[0], s[0] + (m.dur || 1.2))), cv = m.cv ||= m.straight ? null : new THREE.CatmullRomCurve3(m.path.map((p) => new THREE.Vector3(p[0], p[1], p[2] || 0)), false, 'centripetal'), n = 80, d = []; const pt = m.straight ? (() => { const L = [0]; for (let i = 1; i < m.path.length; i++) L.push(L[i - 1] + Math.hypot(...m.path[i].map((v, j) => v - m.path[i - 1][j]))); return (u) => { const x = u * L[L.length - 1]; let i = 1; while (i < L.length - 1 && L[i] < x) i++; return mix3(m.path[i - 1], m.path[i], (x - L[i - 1]) / (L[i] - L[i - 1] || 1)); }; })() : (u) => cv.getPoint(u).toArray(); for (let i = 0; i <= n * k; i++) { const p = P(pt(i / n)); if (p[2]) d.push(p); } if (d.length < 2) return ''; const c = TONE[m.color] || m.color || '#FF5E1A', S2 = d.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L'), e = d[d.length - 1], f = d[d.length - 2], an = Math.atan2(e[1] - f[1], e[0] - f[0]) * 180 / Math.PI, w = m.w || 9; return `<path d="M${S2}" fill="none" stroke="#fff" stroke-width="${w + 8}" stroke-linecap="round" stroke-linejoin="round" opacity=".92"/><path d="M${S2}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${m.dash ? 'stroke-dasharray="26 20"' : ''}/>${m.head ? `<polygon transform="translate(${e[0]} ${e[1]}) rotate(${an})" points="${w * 3},0 ${-w * 1.6},${w * 2.1} ${-w * 1.6},${-w * 2.1}" fill="${c}" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>` : ''}`; },
      ring(m, t) { const s = span(m.t), p = place(m.p, t); if (!p?.[2]) return ''; const k = lerp(1.4, 1, ease(seg(t, s[0], s[0] + .4))) * (1 + .04 * Math.sin((t - s[0]) * 5)), r = m.r || 70, c = TONE[m.color] || m.color || '#FF5E1A'; return `<ellipse cx="${p[0]}" cy="${p[1]}" rx="${r * k}" ry="${(m.ry || r) * k}" fill="none" stroke="#fff" stroke-width="16"/><ellipse cx="${p[0]}" cy="${p[1]}" rx="${r * k}" ry="${(m.ry || r) * k}" fill="none" stroke="${c}" stroke-width="9"/>`; },
      arrow(m, t) { const s = span(m.t), k = ease(seg(t, s[0], s[0] + .6)), A = place(m.a, t), B0 = place(m.b, t); if (!A?.[2] || !B0?.[2]) return ''; const B = [lerp(A[0], B0[0], k), lerp(A[1], B0[1], k)], L2 = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L2 < 12) return ''; const u = [(B[0] - A[0]) / L2, (B[1] - A[1]) / L2], n = [-u[1], u[0]], w = m.w || 14, h = Math.min(w * 3.1, L2 * .6), hw = w * 2.2, g = (d, e) => `${(A[0] + u[0] * d + n[0] * e).toFixed(1)},${(A[1] + u[1] * d + n[1] * e).toFixed(1)}`; return `<polygon points="${g(0, w)} ${g(L2 - h, w)} ${g(L2 - h, hw)} ${g(L2, 0)} ${g(L2 - h, -hw)} ${g(L2 - h, -w)} ${g(0, -w)}" fill="${TONE[m.color] || m.color || '#FF5E1A'}" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>`; },
      // a measured distance, arrowheads at both ends
      dim(m, t) { const s = span(m.t), k = ease(seg(t, s[0], s[0] + .7)), A = place(m.a, t), B0 = place(m.b, t), B = [lerp(A[0], B0[0], k), lerp(A[1], B0[1], k)], c = TONE[m.color] || m.color || '#FF5E1A', an = Math.atan2(B[1] - A[1], B[0] - A[0]), h = (p, r) => { const u = [Math.cos(an + r), Math.sin(an + r)], n = [-u[1], u[0]]; return `<polygon points="${p[0]},${p[1]} ${p[0] - u[0] * 30 + n[0] * 17},${p[1] - u[1] * 30 + n[1] * 17} ${p[0] - u[0] * 30 - n[0] * 17},${p[1] - u[1] * 30 - n[1] * 17}" fill="${c}" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>`; }; if (Math.hypot(B[0] - A[0], B[1] - A[1]) < 4) return ''; return `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="#fff" stroke-width="17"/><line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${c}" stroke-width="9"/>${h(A, Math.PI)}${h(B, 0)}`; },
      badge(m, t) { const s = span(m.t), p = place(m.p, t); if (!p?.[2]) return ''; const x = p[0] + (m.dx || 0), y = p[1] + (m.dy || 0), r = (m.r || 40) * lerp(1.5, 1, ease(seg(t, s[0], s[0] + .35))), c = m.ok ? TONE.ok : TONE.no; return `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#fff" stroke-width="7"/><path transform="translate(${x} ${y}) scale(${r / 40})" d="${m.ok ? 'M-17 1L-5 14L18 -13' : 'M-14 -14L14 14M14 -14L-14 14'}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`; },
      // a radio wave that a hill or the ground stops: a straight line from a to b, cut at k
      beam(m, t) { const s = span(m.t), A = place(m.a, t), B0 = place(m.b, t), k = Math.min(m.k ?? 1, seg(t, s[0], s[0] + (m.dur || .9))), B = [lerp(A[0], B0[0], k), lerp(A[1], B0[1], k)], c = TONE[m.color] || m.color || '#FF5E1A'; return `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="#fff" stroke-width="17" stroke-linecap="round"/><line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${c}" stroke-width="9" stroke-linecap="round" stroke-dasharray="4 20" stroke-dashoffset="${(-t * 70).toFixed(1)}"/>`; },
      html(m) { return m.svg || ''; },
      // a small picture that moves over the screen: { svg (drawn around 0,0), keys: [{ t, x, y, rot, s }] }
      // along: a line of points; then the keys are { t, x } and the picture follows the line. side: the Cessna from the side, that wide, flying right
      sprite(m, t) { if (m.side) m.svg = `<image href="${SIDE[0]}" width="${m.side}" height="${m.side * SIDE[2] / SIDE[1]}" x="${-m.side / 2}" y="${-m.side * SIDE[2] / SIDE[1] * .55}"/>`; if (m.along) { const K = m.keys; let i = 0; while (i + 1 < K.length && t >= K[i + 1].t) i++; const a = K[i], b = K[Math.min(K.length - 1, i + 1)], x = lerp(a.x, b.x, a === b ? 0 : ease(seg(t, a.t, b.t))), yy = (q) => { const L = m.along; let j = 1; while (j + 1 < L.length && L[j][0] < q) j++; return lerp(L[j - 1][1], L[j][1], seg(q, L[j - 1][0], L[j][0])); }, y = yy(x) - (m.up || 0), an = Math.atan2(yy(x + 26) - yy(x - 26), 52) * 180 / Math.PI; return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(an * .8).toFixed(1)})">${m.svg}</g>`; } const K = m.keys; let i = 0; while (i + 1 < K.length && t >= K[i + 1].t) i++; const a = K[i], b = K[Math.min(K.length - 1, i + 1)], u = a === b ? 0 : seg(t, a.t, b.t), k = m.lin ? u : ease(u), r0 = a.rot ?? 0, r1 = b.rot ?? r0; return `<g transform="translate(${lerp(a.x, b.x, k).toFixed(1)} ${lerp(a.y, b.y, k).toFixed(1)}) rotate(${(r0 + (((r1 - r0 + 540) % 360) - 180) * ease(seg(u, 0, .3))).toFixed(1)}) scale(${lerp(a.s ?? 1, b.s ?? a.s ?? 1, k).toFixed(3)})">${m.svg}</g>`; },
    };
    // a block of airspace, seen through
    const zone = (z, t) => { const s = span(z.t ?? 0), o = vis(t, s[0], s[1], .6, .5) * (z.o ?? 1), [h0, h1] = z.h, c = TONE[z.color] || z.color || '#1D5FA8', N = 72, circ = (h) => Array.from({ length: N }, (_, i) => { const a = i / N * 2 * Math.PI; return P([z.c[0] + Math.cos(a) * z.r, z.c[1] + Math.sin(a) * z.r, h]); }), a = circ(h0), b = circ(h1), S2 = (L) => L.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '); if ([...a, ...b].some((p) => !p[2])) return ''; return `<g opacity="${o.toFixed(3)}"><polygon points="${S2(hull([...a, ...b]))}" fill="${c}" fill-opacity=".17"/><polygon points="${S2(b)}" fill="${c}" fill-opacity=".16" stroke="${c}" stroke-width="5"/><polygon points="${S2(a)}" fill="none" stroke="${c}" stroke-width="5" ${z.dash === false ? '' : 'stroke-dasharray="18 12"'}/></g>`; };

    // whoever talks sends out rings; whoever is on the same frequency lights up when they reach them
    function rings(t) {
      let g = ''; if (!w3) return g;
      for (const k of talk) {
        if (k.rings === false || t < k.t0 - .02 || t > k.t1 + 1.6) continue; const p = place(k.at ?? k.who, t); const col = k.color || (WHO[k.who] || WHO.p1)[1], V = 330, max = k.reach || 620;
        if (p?.[2]) for (let e = Math.max(0, Math.floor((t - k.t0 - max / V) / .42)); k.t0 + e * .42 <= Math.min(t, k.t1); e++) { const r = 34 + (t - k.t0 - e * .42) * V; if (r > max) continue; const o = Math.min(1, (r - 30) / 40) * (1 - r / max) ** 1.15; g += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="#fff" stroke-width="12" opacity="${(o * .5).toFixed(3)}"/><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${col}" stroke-width="6.5" opacity="${o.toFixed(3)}"/>`; }
        for (const h of k.hear || []) { const b = place(h, t); if (!b?.[2]) continue; const o = vis(t, k.t0 + .45, k.t1 + .5, .3, .3); if (o <= 0) continue; const y = b[1] - (k.hdy ?? 34), x = b[0] + (k.hdx ?? 62); g += `<g opacity="${o.toFixed(3)}"><circle cx="${x}" cy="${y}" r="${(33 + 2.5 * Math.sin(t * 9)).toFixed(1)}" fill="${col}" stroke="#fff" stroke-width="6"/><g transform="translate(${x - 21} ${y - 21}) scale(1.75)" fill="#fff" stroke="#fff" stroke-width="0">${ICON.rec}</g></g>`; }
      }
      return g;
    }

    let ver = -1;
    this.seek = (t) => {
      const Pu = cfg.push; if (Pu) { const k = seg(t, Pu.t ? Pu.t[0] : 0, Pu.t ? Pu.t[1] : this.duration); zoom = lerp(Pu.from ?? 1, Pu.to ?? 1.05, Pu.t ? ease(k) : k); zx = (Pu.x ?? 50) / 100 * W; zy = (Pu.y ?? 50) / 100 * H; }
      if (w3) {
        const v = w3.draw(t); let d = 0; for (const x of cfg.dim || []) { const s = span(x.t); d = Math.max(d, vis(t, s[0], s[1], .5, .4) * (x.k ?? .55)); } const kk = v + '|' + zoom.toFixed(5) + '|' + d.toFixed(3);
        if (kk !== key) { key = kk; comp.setTransform(1, 0, 0, 1, 0, 0); comp.globalAlpha = 1; comp.imageSmoothingQuality = 'high'; comp.setTransform(zoom, 0, 0, zoom, zx * (1 - zoom), zy * (1 - zoom)); comp.drawImage(w3.back, 0, 0); comp.drawImage(w3.mid, 0, 0); if (w3.cabin) comp.drawImage(w3.cabin, 0, 0); comp.setTransform(1, 0, 0, 1, 0, 0); if (d > 0) { comp.globalAlpha = d; comp.fillStyle = cfg.tod === 'night' ? '#0E1A33' : '#EAF4FA'; comp.fillRect(0, 0, W, H); comp.globalAlpha = 1; } ver++; }
      }
      let g = ''; for (const z of cfg.zones || []) if (t >= span(z.t ?? 0)[0]) g += zone(z, t);
      for (const m of cfg.marks || []) { const s = span(m.t), o = t < s[0] ? 0 : vis(t, s[0], s[1], .3, .35); if (o > 0) g += `<g opacity="${o.toFixed(3)}">${MARK[m.type](m, t)}</g>`; }
      g += rings(t);
      // the light gun: a lamp in the tower's window, and its beam
      const G = w3?.gunNow(t); if (G) { const p = P([-352, 470, 26]), c = { green: '#19C24A', red: '#F0261A', white: '#FFFFFF' }, f = Math.floor((t - G.t[0]) * 2) % 2, col = G.colour === 'redgreen' ? (f ? c.green : c.red) : c[G.colour], lit = !G.flash || G.colour === 'redgreen' || !f, r = G.r || 22; const to = G.to ? place(G.to, t) : null; if (lit && to?.[2]) { const an = Math.atan2(to[1] - p[1], to[0] - p[0]), n = [-Math.sin(an), Math.cos(an)], w = 30; g += `<polygon points="${p[0]},${p[1]} ${to[0] + n[0] * w},${to[1] + n[1] * w} ${to[0] - n[0] * w},${to[1] - n[1] * w}" fill="${col}" opacity=".42"/>`; } g += `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="#14181B" stroke="#fff" stroke-width="4"/>${lit ? `<circle cx="${p[0]}" cy="${p[1]}" r="${r * .74}" fill="${col}"/><circle cx="${p[0]}" cy="${p[1]}" r="${r * 2.1}" fill="${col}" opacity=".32"/>` : ''}`; }
      for (const w of words) { const s = span(w.t), o = t < s[0] ? 0 : vis(t, s[0], s[1]); const p = w.xy ? [...at(w.xy, w.to, 'xy', t, mix3), true] : place(w.p, t); if (o <= 0 || !p?.[2]) { w.el.style.opacity = 0; continue; } const i = w.el.querySelector('i'); if (i && w.nt != null) { i.style.opacity = ease(seg(t, w.nt, w.nt + .25)).toFixed(3); i.style.display = t > w.nt ? '' : 'none'; } let x = p[0] + (w.dx || 0); let y = p[1] + (w.dy ?? (w.xy ? 0 : -96)); if (!w.xy && w.ay == null) y = Math.max(74, y); if (!w.xy && w.ax == null) { const hw = (w.hw ??= w.el.offsetWidth / 2) + 24; if (p[0] > -200 && p[0] < 2120) x = Math.max(hw, Math.min(1920 - hw, x)); } put(w.el, x, y, o, w.ax ?? .5, w.ay ?? .5); if (!w.xy && w.line !== false && Math.hypot(w.dx || 0, w.dy ?? -96) > 34) g += `<g opacity="${o.toFixed(3)}"><line x1="${p[0]}" y1="${p[1]}" x2="${x}" y2="${y}" stroke="#fff" stroke-width="9"/><line x1="${p[0]}" y1="${p[1]}" x2="${x}" y2="${y}" stroke="#14181B" stroke-width="4"/></g>`; }
      svg.innerHTML = g;
      strips.forEach(({ k, e, up }, i) => { const nx = strips[i + 1], b = k.out ?? (nx ? Math.min(nx.k.t0 - .12, k.t1 + (k.hold ?? 2.4)) : k.t1 + (k.hold ?? 60)), o = t < k.t0 - .3 ? 0 : vis(t, k.t0 - .3, b + .25, .25, .25); e.style.opacity = o.toFixed(3); e.style.visibility = o > 0 ? 'visible' : 'hidden'; if (o > 0) { up(t); barsUp(e, k, t); } });
      for (const c of deck) { const o = t < c.t[0] ? 0 : vis(t, c.t[0], c.t[1]); c.e.style.opacity = o.toFixed(3); c.e.style.visibility = o > 0 ? 'visible' : 'hidden'; if (o > 0) { c.e.style.transform = c.c.still ? '' : `translateY(${((1 - ease(seg(t, c.t[0], c.t[0] + .4))) * 26).toFixed(1)}px)`; c.up(t); } }
    };
    // nothing on the screen changed since the last frame: the recorder can use that frame again
    const big = deck.some((c) => c.up.sig);
    this.sig = () => ver + ov.innerHTML + (big ? deck.map((c) => c.e.style.cssText + (c.up.sig ? c.up.sig() : c.e.innerHTML)).join('|') + strips.map((x) => x.e.outerHTML).join('') : cards.innerHTML);   // ov: the drawing and every word on it
    this.talk = talk; return this;
  },
};
