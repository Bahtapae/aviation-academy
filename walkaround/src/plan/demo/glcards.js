// Card 'glass' of the videos: the two screens of the glass cockpit, the same drawing as in the lesson (../../systems/glass.js).
//   view: 'scr' both screens | 'pfd' | 'mfd' | 'low' the boxes below | 'left' the left screen and its boxes | 'all' | 'x y w h' of the drawing;  views: [[t, view, seconds], ...] a slow move
//   paper: true         a white sheet behind it (the boxes and their lines need it)
//   ev: [{ t, d, adc, ahrs, pfd, mfd, mark, dark, tvS, tvA, turn, slip }]    what works (at once), and the magenta lines (in d seconds)
//   show: [{ t, d, ias, alt, vs, hdg, pitch, bank, rpm }]    the numbers; without it they are those of the airplane in the picture (world 'fly')
//   trend: true         the magenta lines come from the flight in the picture: where it will be in 6 seconds
//   bare: [a, b]        only the screens in this time, none of the boxes and lines below them
//   hl: [{ t: [a, b], k: ['spd', 'adc'] }]      a frame around parts;   only: [{ t: [a, b], k: [...] }]    all other boxes and lines get pale
import { GLASS } from '../../systems/glass.js';
import { ease, seg, lerp } from './anim.js';
import { span } from './wbcards.js';

const BOX = { scr: '0 0 720 282', pfd: '0 0 354 282', mfd: '366 0 354 282', low: '0 300 720 166', left: '-4 0 365 466', all: '0 0 720 466' }, num = (s) => (BOX[s] || s).split(' ').map(Number);
const NUM = ['tvS', 'tvA', 'turn', 'slip'], REST = { ias: 106, alt: 4500, vs: 0, hdg: 340, pitch: 1.5, bank: 0, rpm: 2260 };
const keys = (K, t, base) => { const o = { ...base }; for (const k of K || []) { if (t < k.t) break; const u = ease(seg(t, k.t, k.t + (k.d ?? .8))); for (const [n, v] of Object.entries(k)) if (n !== 't' && n !== 'd') o[n] = typeof v === 'number' ? lerp(o[n] ?? 0, v, u) : v; } return o; };

function glass(c, body, X) {
  const w = c.box[2] - (c.paper ? 48 : 0), v0 = num(c.view || c.views?.[0]?.[1] || 'scr'), h = (!c.paper && c.h) || Math.round(w * v0[3] / v0[2]);   // on white paper: the margin of 24 all round is inside the box
  body.innerHTML = GLASS.svg(); const svg = body.firstElementChild; svg.style.cssText = `display:block;width:${w}px;height:${h}px;overflow:hidden`; svg.setAttribute('preserveAspectRatio', 'xMidYMid meet'); if (c.paper) body.classList.add('gl-paper');
  const $ = (id) => svg.querySelector('#' + id), part = (id) => [...svg.querySelectorAll(`[data-id="${id}"]`)], all = [...svg.querySelectorAll('[data-id]')], flow = [...svg.querySelectorAll('.fl')];
  const q = { text: (id, s) => { const e = $(id); if (e && e.textContent !== s) e.textContent = s; }, bad: (id, on) => part(id).forEach((e) => e.classList.toggle('bad', !!on)), live: (id, on) => part(id).forEach((e) => e.classList.toggle('dead', !on)) };
  const ON = { adc: true, ahrs: true, pfd: true, mfd: true, dark: false, mark: true, still: false, tvS: 0, tvA: 0, turn: 0, slip: 0 };
  let n = 0, last = '';
  const up = (t) => {
    const f = X.w3?.fly && !c.show ? X.w3.q : null, v = f || keys(c.show, t, REST), g = keys(c.ev, t, ON);
    if (f && c.trend && window.__fly?.F) { const F = window.__fly.F, z = F.at(Math.min(F.dur, f.s + 6)); g.tvS = z.ias - f.ias; g.tvA = z.alt - f.alt; g.turn = ((z.hdg - f.hdg + 540) % 360) - 180; if (Math.abs(g.turn) < 1) g.turn = 0; }
    if (f && !(c.ev || []).some((e) => 'slip' in e)) g.slip = Math.max(-1.1, Math.min(1.1, f.slip * 6));
    let b = v0; for (const [t0, to, d = 1.2] of c.views || []) { if (t < t0) break; const u = ease(seg(t, t0, t0 + d)), e = num(to); b = b.map((x, i) => lerp(x, e[i], u)); }
    g.show = { ias: v.ias, alt: v.alt, vs: v.vs, hdg: v.hdg, pitch: v.pitch, bank: v.bank };
    GLASS.sync({ gl: g, ind: { ias: v.ias, alt: v.alt, vsi: v.vs }, air: { hdg: v.hdg, pitch: v.pitch, bank: v.bank }, e: { rpm: v.rpm || 2260, oilP: 74, oilT: 186 }, k: { fuelL: 21, fuelR: 20 } }, q, svg, { box: b.map((x) => +x.toFixed(2)).join(' ') });
    const hl = new Set((c.hl || []).filter((x) => { const s = span(x.t); return t >= s[0] && (s[1] == null || t <= s[1]); }).flatMap((x) => x.k)), on = (c.only || []).filter((x) => { const s = span(x.t); return t >= s[0] && (s[1] == null || t <= s[1]); }).flatMap((x) => x.k);
    for (const e of all) { e.classList.toggle('hl', hl.has(e.dataset.id)); e.classList.toggle('pale', on.length > 0 && !on.includes(e.dataset.id) && !e.classList.contains('gl-hit')); }
    if (c.bare) { const s = span(c.bare), a = t < s[0] || (s[1] != null && t > s[1]) ? (s[1] != null ? ease(seg(t, s[1], s[1] + .8)) : 1) : 0; for (const e of all) if (!e.classList.contains('gl-hit') && !e.closest('.gl-scr')) e.style.opacity = a >= 1 ? '' : a.toFixed(2); }
    for (const e of flow) e.style.strokeDashoffset = (-t * 34 % 16).toFixed(1);
    const s = svg.outerHTML.length + '|' + t.toFixed(3); if (s !== last) { last = s; n++; }
  };
  up.sig = () => c.type + n; return up;
}
export const GLCARDS = { glass };
export const GLCSS = `.wc-glass{background:none;border:0;padding:0;box-shadow:none}.wc-glass svg{font-family:Archivo,sans-serif;filter:drop-shadow(0 14px 24px rgba(20,40,60,.30))}.wc-glass .gl-paper{background:#fff;border-radius:22px;box-shadow:0 14px 30px rgba(20,40,60,.22);padding:24px}.wc-glass .gl-paper svg{filter:none}
.wc-glass .b{fill:#fff;stroke:#7D8990;stroke-width:1.6}.wc-glass .gl-hit .b{fill:transparent;stroke:transparent}.wc-glass .bad .b{fill:#FBE7E6;stroke:#B3261E;stroke-width:2.8}.wc-glass .hl .b{stroke:#FF5E1A;stroke-width:4}.wc-glass .gl-hit.hl .b{stroke-width:4.4}
.wc-glass .wr path{fill:none}.wc-glass .halo{stroke:#fff}.wc-glass .fl{stroke:#fff;stroke-dasharray:5 11;opacity:.9}.wc-glass .dead .ln{opacity:.22}.wc-glass .dead .fl{display:none}.wc-glass .pale{opacity:.16}`;
