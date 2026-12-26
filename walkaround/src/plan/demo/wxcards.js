// The white cards of the Section 6 (Weather) video shots (see wxf.js): real report text in big type, one group at a time.
// A number stays hidden behind a grey pill until the voice says it.
//   metar   a report on one line. rep: [[key, 'code'], ...]; say: [{ t, k: key | [keys], head, body }] what each group means;
//           (t: -1 = already read: shown from the start, not lit); lit: [{ t: [a, b], k }] light a group without words; all: t (every group shown from then)
//   lines   a longer report (TAF, winds aloft, PIREP) line by line. rows: [[[key, 'code'], ...], ...], say / lit / all as above;
//           off: [{ t, r: [row numbers] }] rows that no longer apply
//   thermo  two thermometers. temp / dew: [[t, value], ...]; nt, nd: when each number is said; range: [low, high]; name, dname
//   tline   a Zulu clock line. from, to (hours), day0, off (local minus Zulu), zone; bars: [{ t, a, b, text, sub, tone, row, dx (where the text starts), on, dead }];
//           cur: [{ t, h }] the cursor's times; ct: when its label shows; lab: words on the cursor; local: t (the local scale shows)
//   sky8    how much of the sky is covered, in eighths: steps: [{ t, n: [a, b], name, code, tone }]
//   cat     one flight category in its color, changing: steps: [{ t, k, why }]
//   bigs    big words in a column: items: [{ t, a, b, tone, off }]
//   bigmap  the big weather map of the lesson, computed: see bigmap()
//   pic     a picture: src, w, h, marks: svg over it with times: [{ t, svg, out }]
import { ease, seg, lerp } from './anim.js';
import { esc, vis, span } from './wbcards.js';
import { pmap } from '../../wx/pmap.js';
const ART = '../../content/weather/videos/art/';

const group = (k, s) => `<span class="gp" data-k="${k}"><i class="pl"></i><b>${esc(s)}</b></span>`;
function report(c, body, rows) {
  const sub = c.sub !== false; body.innerHTML = `<div class="rp ${c.plain ? 'plain' : ''}">${rows.map((r, i) => `<p class="rl" data-row="${i}">${r.map(([k, s]) => group(k, s)).join('')}</p>`).join('')}</div>${sub && (c.say || []).some((s) => s.head) ? '<div class="rx"></div>' : ''}`;
  const gp = new Map([...body.querySelectorAll('.gp')].map((e) => [e.dataset.k, e])), lines = [...body.querySelectorAll('.rl')], rx = body.querySelector('.rx'), says = (c.say || []).map((s) => ({ ...s, k: [].concat(s.k) })), lits = (c.lit || []).map((s) => ({ ...s, t: span(s.t), k: [].concat(s.k) }));
  for (const s of [...says, ...lits]) for (const k of s.k) if (!gp.has(k)) throw new Error('no group ' + k + ' (has ' + [...gp.keys()].join(' ') + ')');
  const first = new Map(); for (const s of [...says.map((s) => ({ t: s.t, k: s.k })), ...lits.map((s) => ({ t: s.t[0], k: s.k }))]) for (const k of s.k) first.set(k, Math.min(first.get(k) ?? Infinity, s.t));
  const ex = rx ? says.filter((s) => s.head).map((s) => { const d = document.createElement('div'); d.className = 'ex ' + (s.tone || ''); d.innerHTML = `<b>${esc(s.head)}</b>${s.body ? `<span>${esc(s.body)}</span>` : ''}`; rx.appendChild(d); return { s, d }; }) : [];
  return (t) => {
    let now = null; for (const s of says) if (t >= s.t && !(s.out != null && t >= s.out)) now = s; const lit = new Set(now && now.t >= 0 ? now.k : []); for (const l of lits) if (t >= l.t[0] && (l.t[1] == null || t < l.t[1])) l.k.forEach((k) => lit.add(k));
    for (const [k, e] of gp) { const a0 = Math.min(first.get(k) ?? Infinity, c.all ?? Infinity), o = a0 === Infinity ? (c.hide === false ? 1 : 0) : ease(seg(t, a0 - .05, a0 + .22)); e.children[1].style.opacity = o.toFixed(3); e.children[0].style.opacity = (1 - o).toFixed(3); e.classList.toggle('now', lit.has(k)); }
    for (const f of c.off || []) for (const r of f.r) lines[r].classList.toggle('dead', t >= f.t);
    ex.forEach(({ s, d }, i) => { const nx = ex[i + 1]?.s.t ?? null, o = t < s.t ? 0 : vis(t, s.t, Math.min(nx ?? Infinity, s.out ?? Infinity) === Infinity ? null : Math.min(nx ?? Infinity, s.out ?? Infinity) + .02, .25, .12); d.style.opacity = o.toFixed(3); d.style.transform = `translateY(${((1 - ease(seg(t, s.t, s.t + .3))) * 12).toFixed(1)}px)`; });
  };
}
const metar = (c, body) => report(c, body, [c.rep]);
const lines = (c, body) => report(c, body, c.rows);

function thermo(c, body) {
  const [lo, hi] = c.range || [-10, 30], h = c.h || 420, y = (v) => 30 + (h - 60) * (1 - (v - lo) / (hi - lo)), tube = (x, col, k) => `<g data-g="${k}"><rect x="${x - 17}" y="14" width="34" height="${h - 14}" rx="17" fill="#EEF2F5" stroke="#14181B" stroke-width="4"/><rect class="m" x="${x - 9}" width="18" rx="6" fill="${col}"/><circle cx="${x}" cy="${h + 12}" r="32" fill="${col}" stroke="#14181B" stroke-width="4"/></g>`;
  let tk = ''; for (let v = Math.ceil(lo / 5) * 5; v <= hi; v += 5) tk += `<line x1="118" x2="${v % 10 ? 136 : 146}" y1="${y(v)}" y2="${y(v)}" stroke="#14181B" stroke-width="3"/><line x1="${v % 10 ? 264 : 254}" x2="282" y1="${y(v)}" y2="${y(v)}" stroke="#14181B" stroke-width="3"/>`;
  body.innerHTML = `<svg class="fig th" viewBox="0 0 400 ${h + 130}">${tk}<rect class="gap" x="118" width="164" fill="#FF5E1A" opacity=".28"/>${tube(92, '#E2452B', 'a')}${tube(308, '#2C7FD0', 'b')}<text class="n na" x="92" y="${h + 84}" text-anchor="middle"></text><text class="n nb" x="308" y="${h + 84}" text-anchor="middle"></text><text class="c" x="92" y="${h + 118}" text-anchor="middle">${esc(c.name || 'Temperature')}</text><text class="c" x="308" y="${h + 118}" text-anchor="middle">${esc(c.dname || 'Dewpoint')}</text></svg>`;
  const q = (s) => body.querySelector(s), val = (L, t) => { let v = L[0][1]; for (let i = 1; i < L.length; i++) v = lerp(v, L[i][1], ease(seg(t, L[i - 1][2] ?? L[i - 1][0], L[i][0]))); return v; }, ma = q('[data-g=a] .m'), mb = q('[data-g=b] .m'), na = q('.na'), nb = q('.nb'), gap = q('.gap'), f = (v) => (Math.round(v) < 0 ? '−' : '') + Math.abs(Math.round(v)) + '°';
  return (t) => { const a = val(c.temp, t), b = val(c.dew, t); for (const [m, v] of [[ma, a], [mb, b]]) { m.setAttribute('y', y(v)); m.setAttribute('height', h - y(v)); } gap.setAttribute('y', y(Math.max(a, b))); gap.setAttribute('height', Math.max(0, Math.abs(y(b) - y(a)))); gap.style.opacity = (c.gap == null ? 0 : .3 * ease(seg(t, c.gap, c.gap + .4))).toFixed(3);
    na.textContent = f(a); nb.textContent = f(b); na.style.opacity = (c.nt == null ? 0 : ease(seg(t, c.nt - .05, c.nt + .25)) * (c.nout ? 1 - ease(seg(t, c.nout, c.nout + .3)) : 1)).toFixed(3); nb.style.opacity = (c.nd == null ? 0 : ease(seg(t, c.nd - .05, c.nd + .25)) * (c.nout ? 1 - ease(seg(t, c.nout, c.nout + .3)) : 1)).toFixed(3); };
}

function tline(c, body) {
  const W = 1600, x0 = 70, x1 = W - 40, X = (h) => x0 + (h - c.from) / (c.to - c.from) * (x1 - x0), rows = c.rows || 1, rh = c.rh || 112, y0 = 96, yb = y0 + rows * (rh + 14) + 8, two = (n) => String(n).padStart(2, '0'), st = c.step || 3; let g = '';
  const loc = (h) => { const v = ((h + (c.off ?? -6)) % 24 + 24) % 24; return `${v % 12 || 12} ${v < 12 ? 'AM' : 'PM'}`; };
  for (let h = c.from; h <= c.to; h += st) { const mid = h % 24 === 0; g += `<line x1="${X(h)}" x2="${X(h)}" y1="${y0 - 14}" y2="${yb}" stroke="${mid ? '#14181B' : '#C9D3DA'}" stroke-width="${mid ? 5 : 3}"/><text x="${X(h)}" y="${y0 - 28}" text-anchor="middle" class="z" data-h="${h}">${two(((h % 24) + 24) % 24)}Z</text><text x="${X(h)}" y="${yb + 40}" text-anchor="middle" class="l loc">${loc(h)}</text>`; }
  body.innerHTML = `<svg class="fig tl" viewBox="0 0 ${W} ${yb + (c.local != null ? 60 : 14)}">${g}<g class="bars">${c.bars.map((b, i) => `<g class="br ${b.tone || ''}" data-i="${i}"><rect x="${X(b.a) + 3}" y="${y0 + (b.row || 0) * (rh + 14)}" width="${X(b.b) - X(b.a) - 6}" height="${rh}" rx="12"/><text x="${X(b.a) + (b.dx ?? 24)}" y="${y0 + (b.row || 0) * (rh + 14) + (b.sub ? rh * .43 : rh * .62)}" class="bt">${esc(b.text)}</text>${b.sub ? `<text x="${X(b.a) + (b.dx ?? 24)}" y="${y0 + (b.row || 0) * (rh + 14) + rh * .80}" class="bs">${esc(b.sub)}</text>` : ''}</g>`).join('')}</g><g class="cu"><line y1="${y0 - 20}" y2="${yb}" stroke="#fff" stroke-width="16"/><line y1="${y0 - 20}" y2="${yb}" stroke="#FF5E1A" stroke-width="8"/><path d="M-22 ${y0 - 40} L22 ${y0 - 40} L0 ${y0 - 8} Z" fill="#FF5E1A" stroke="#fff" stroke-width="4"/></g></svg>${c.lab ? `<div class="cl"><b>${esc(c.lab)}</b></div>` : ''}`;
  const bars = [...body.querySelectorAll('.br')], cu = body.querySelector('.cu'), cl = body.querySelector('.cl'), zs = [...body.querySelectorAll('.z')], locs = [...body.querySelectorAll('.loc')], subs = bars.map((b) => b.querySelector('.bs')), txts = bars.map((b) => b.querySelector('.bt'));
  return (t) => { bars.forEach((e, i) => { const b = c.bars[i], a = t < b.t ? 0 : ease(seg(t, b.t, b.t + .35)), dead = b.dead != null && t >= b.dead, on = b.on ? t >= b.on[0] && (b.on[1] == null || t < b.on[1]) : false; e.style.opacity = (a * (dead ? .32 : 1)).toFixed(3); e.classList.toggle('on', on); if (subs[i]) subs[i].style.opacity = ease(seg(t, b.ts ?? b.t, (b.ts ?? b.t) + .3)).toFixed(3); if (b.tt != null) txts[i].style.opacity = ease(seg(t, b.tt, b.tt + .3)).toFixed(3); });
    if (c.cur?.length) { let h = c.cur[0].h; for (let i = 1; i < c.cur.length; i++) h = lerp(h, c.cur[i].h, ease(seg(t, c.cur[i].t - (c.cur[i].d ?? .9), c.cur[i].t))); const o = ease(seg(t, c.cur[0].t - .1, c.cur[0].t + .3)); cu.style.opacity = o; cu.setAttribute('transform', `translate(${X(h).toFixed(1)} 0)`); for (const z of zs) z.style.opacity = Math.abs(X(+z.dataset.h) - X(h)) < 62 ? (1 - o).toFixed(3) : 1; if (cl) { cl.style.opacity = o; cl.style.left = `${(X(h) / W * 100).toFixed(2)}%`; } } else cu.style.opacity = 0;
    for (const l of locs) l.style.opacity = c.local == null ? 0 : ease(seg(t, c.local, c.local + .4)); };
}

function sky8(c, body) {
  // the sky seen from straight below: a disc in eight slices, the covered ones white with cloud
  const R = 190, sl = (i, r = R) => { const a = (i / 8) * Math.PI * 2 - Math.PI / 2, b = ((i + 1) / 8) * Math.PI * 2 - Math.PI / 2; return `M0 0 L${Math.cos(a) * r} ${Math.sin(a) * r} A${r} ${r} 0 0 1 ${Math.cos(b) * r} ${Math.sin(b) * r} Z`; };
  const id = 's8' + Math.random().toString(36).slice(2, 7), blue = `<radialGradient id="${id}b"><stop offset="0" stop-color="#2F86CF"/><stop offset=".72" stop-color="#58A9E4"/><stop offset="1" stop-color="#93CBEF"/></radialGradient>`;
  body.innerHTML = `<svg class="fig s8" viewBox="-210 -210 420 420"><defs>${blue}${Array.from({ length: 8 }, (_, i) => `<clipPath id="${id}${i}"><path d="${sl(i)}"/></clipPath>`).join('')}</defs><circle r="${R + 7}" fill="#14181B"/><circle r="${R}" fill="url(#${id}b)"/>${Array.from({ length: 8 }, (_, i) => `<g class="sl" clip-path="url(#${id}${i})"><image href="${ART}skyup.webp" x="${-R}" y="${-R}" width="${2 * R}" height="${2 * R}"/></g>`).join('')}${Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2 - Math.PI / 2; return `<line x1="0" y1="0" x2="${Math.cos(a) * R}" y2="${Math.sin(a) * R}" stroke="#14181B" stroke-width="3" opacity=".5"/>`; }).join('')}</svg>`;
  const s = [...body.querySelectorAll('.sl')];
  return (t) => { let n = 0; for (const q of c.steps) if (t >= q.t) n = lerp(n, q.n, ease(seg(t, q.t, q.t + .8))); s.forEach((e, i) => { e.style.opacity = Math.max(0, Math.min(1, n - i)).toFixed(3); }); };
}

function bigs(c, body) {
  body.className += ' bgs'; body.innerHTML = c.items.map((x) => `<div class="bg ${x.tone || ''}">${x.a != null ? `<b>${esc(x.a)}</b>` : ''}${x.b ? `<span>${esc(x.b)}</span>` : ''}</div>`).join(''); const e = [...body.children];
  return (t) => c.items.forEach((x, i) => { const a = ease(seg(t, x.t, x.t + .35)); e[i].style.opacity = (a * (x.off != null ? 1 - .7 * ease(seg(t, x.off, x.off + .3)) : 1)).toFixed(3); e[i].style.transform = `translateX(${((1 - a) * -18).toFixed(1)}px)`; const s = e[i].querySelector('span'); if (s) s.style.opacity = ease(seg(t, x.tb ?? x.t, (x.tb ?? x.t) + .3)).toFixed(3); e[i].classList.toggle('now', x.on ? t >= x.on[0] && (x.on[1] == null || t < x.on[1]) : false); });
}

// temperature against height. xr: [low, high] degrees C, yr: [low, high] ft, h (px); lines: [{ pts: [[ft, C], ...], t, dur, color, dash, w, name, nh, dx, dy }];
// levels: [{ ft, t, text, num, nt, color, x }]; bands: [{ a, b, t, color, text }]; dots: [{ t, keys: [[t, ft, C], ...], color, num: [[t, 'text'], ...], dx, dy }]; xt / yt: when the axis numbers show
const COL = { red: '#D8432C', blue: '#1D6FD0', ink: '#14181B', hot: '#E8500F', ok: '#1E7A46', grey: '#7D8A93', green: '#1E7A46' };
function prof(c, body) {
  const W = c.w || 900, H = c.h || 640, [x0, x1] = c.xr, [y0, y1] = c.yr, L = 110, R = 30, T = 24, B = 84, X = (v) => L + (v - x0) / (x1 - x0) * (W - L - R), Y = (v) => H - B - (v - y0) / (y1 - y0) * (H - B - T), xs = c.xs || 10, ys = c.ys || 2000; let g = `<rect x="${L}" y="${T}" width="${W - L - R}" height="${H - B - T}" fill="#F7FAFC" stroke="#14181B" stroke-width="3"/>`;
  for (let v = Math.ceil(x0 / xs) * xs; v <= x1; v += xs) g += `<line x1="${X(v)}" x2="${X(v)}" y1="${T}" y2="${H - B}" stroke="${v === 0 ? '#1D6FD0' : '#DCE4EA'}" stroke-width="${v === 0 ? 5 : 2}"/><text class="ax axx" x="${X(v)}" y="${H - B + 34}" text-anchor="middle">${String(v).replace('-', '−')}°</text>`;
  for (let v = Math.ceil(y0 / ys) * ys; v <= y1; v += ys) g += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#DCE4EA" stroke-width="2"/><text class="ax axy" x="${L - 12}" y="${Y(v) + 9}" text-anchor="end">${v.toLocaleString('en-US')}</text>`;
  body.innerHTML = `<svg class="fig pf" viewBox="0 0 ${W} ${H}">${g}<text class="at" x="${(L + W - R) / 2}" y="${H - 10}" text-anchor="middle">${esc(c.xl || 'Temperature, °C')}</text><text class="at" transform="translate(28 ${(T + H - B) / 2}) rotate(-90)" text-anchor="middle">${esc(c.yl || 'Height, feet')}</text><g class="dy"></g></svg>`;
  const dy = body.querySelector('.dy'), axx = [...body.querySelectorAll('.axx')], axy = [...body.querySelectorAll('.axy')], on = (t, a, d = .35) => ease(seg(t, a - .05, a + d));
  return (t) => { for (const e of axx) e.style.opacity = c.xt == null ? 0 : on(t, c.xt); for (const e of axy) e.style.opacity = c.yt == null ? 0 : on(t, c.yt); let s = '';
    for (const b of c.bands || []) if (t >= b.t) s += `<g opacity="${on(t, b.t).toFixed(3)}"><rect x="${L}" y="${Y(b.b)}" width="${W - L - R}" height="${Y(b.a) - Y(b.b)}" fill="${COL[b.color] || b.color}" opacity=".20"/><text class="bn" x="${b.x != null ? X(b.x) : W - R - 16}" y="${(Y(b.a) + Y(b.b)) / 2 + 11}" text-anchor="${b.x != null ? 'middle' : 'end'}">${esc(b.text || '')}</text></g>`;
    for (const l of c.lines || []) { if (t < l.t) continue; const p = l.pts.map(([h, v]) => [X(v), Y(h)]), k = seg(t, l.t, l.t + (l.dur ?? 1.2)); let tot = 0; const sg = p.slice(1).map((q, i) => { const d = Math.hypot(q[0] - p[i][0], q[1] - p[i][1]); tot += d; return d; }); let left = tot * k; const d = [p[0]]; for (let i = 0; i < sg.length && left > 0; i++) { const u = Math.min(1, left / sg[i]); d.push([lerp(p[i][0], p[i + 1][0], u), lerp(p[i][1], p[i + 1][1], u)]); left -= sg[i]; } const cl = COL[l.color] || l.color || '#14181B'; s += `<polyline points="${d.map((q) => q.map((v) => v.toFixed(1)).join()).join(' ')}" fill="none" stroke="${cl}" stroke-width="${l.w || 9}" stroke-linejoin="round" stroke-linecap="round" ${l.dash ? 'stroke-dasharray="4 18"' : ''} opacity="${(l.fade != null ? 1 - .7 * on(t, l.fade) : 1).toFixed(3)}"/>`; if (l.name) { const h = l.nh ?? l.pts[l.pts.length - 1][0]; let v = l.pts[0][1]; for (let i = 1; i < l.pts.length; i++) if (h >= l.pts[i - 1][0]) v = lerp(l.pts[i - 1][1], l.pts[i][1], seg(h, l.pts[i - 1][0], l.pts[i][0])); s += `<text class="ln" x="${X(v) + (l.dx ?? 20)}" y="${Y(h) + (l.dy ?? 0)}" text-anchor="${l.an || 'start'}" fill="${cl}" opacity="${on(t, l.nt ?? l.t + (l.dur ?? 1.2) * .6).toFixed(3)}">${esc(l.name)}</text>`; } }
    for (const l of c.levels || []) if (t >= l.t) { const o = on(t, l.t), y = Y(l.ft), cl = COL[l.color] || '#E8500F'; s += `<g opacity="${o.toFixed(3)}"><line x1="${L}" x2="${lerp(L, W - R, o)}" y1="${y}" y2="${y}" stroke="${cl}" stroke-width="6" stroke-dasharray="18 12"/><text class="ln" x="${l.x != null ? X(l.x) : L + 18}" y="${y + (l.dy ?? -14)}" fill="${cl}">${esc(l.text)}${l.num ? ` <tspan opacity="${on(t, l.nt ?? l.t).toFixed(3)}">${esc(l.num)}</tspan>` : ''}</text></g>`; }
    for (const q of c.dots || []) if (t >= q.t) { let h = q.keys[0][1], v = q.keys[0][2]; for (let i = 1; i < q.keys.length; i++) { const k = ease(seg(t, q.keys[i - 1][0], q.keys[i][0])); h = lerp(h, q.keys[i][1], k); v = lerp(v, q.keys[i][2], k); } let n = null; for (const m of q.num || []) if (t >= m[0]) n = m; s += `<g opacity="${on(t, q.t).toFixed(3)}"><circle cx="${X(v)}" cy="${Y(h)}" r="17" fill="${COL[q.color] || q.color || '#E8500F'}" stroke="#fff" stroke-width="5"/>${n ? `<text class="ln nm" x="${X(v) + (q.dx ?? 28)}" y="${Y(h) + (q.dy ?? 12)}" text-anchor="${(q.dx ?? 28) < 0 ? 'end' : 'start'}" opacity="${on(t, n[0], .2).toFixed(3)}">${esc(n[1])}</text>` : ''}</g>`; }
    dy.innerHTML = s; };
}

// the big weather map, computed (src/wx/pmap.js, the map of the lesson). day: pair | low; hrs: [[t, hours], ...] the map's time moves between them;
// mode: [[t, 'pgf' | 'aloft' | 'ground' | null], ...]; at: { iso, wind, fronts, rain, sig, st, apt: t or [t, out] } when each part shows;
// letters, st, winds: as in pmap.js; view: [[t, [x, y, w]], ...] in map units (380 wide), moves from one to the next; lit: [{ t: [a, b], id }]
const PARTS_OF = { iso: '.isos,.il,.sys', wind: '[data-id="pc#wind"]', fronts: '.front', rain: '[data-id="pc#rain"]', sig: '[data-id="pc#ifr"],[data-id="pc#mvfr"],[data-id="pc#turb"],[data-id^="pc#frz"]', st: '.stg', apt: '.pa', letters: '.pl' };
function bigmap(c, body) {
  const at = c.at || {}, sp = Object.fromEntries(Object.entries(at).map(([k, v]) => [k, span(v)])), key = (L, t, f) => { let v = L[0][1]; for (let i = 1; i < L.length; i++) if (t > L[i][0] - (L[i][2] ?? 1.6)) v = f(v, L[i][1], ease(seg(t, L[i][0] - (L[i][2] ?? 1.6), L[i][0]))); return v; };
  const has = (k, t) => (at[k] == null ? k === 'iso' : t >= sp[k][0] - .3 && (sp[k][1] == null || t < sp[k][1] + .3)); let was = '';
  body.innerHTML = '<div class="bm"></div>'; const box = body.firstChild; let svg = null;
  return (t) => {
    const h = c.hrs ? key(c.hrs, t, lerp) : 0; let m = null; for (const q of c.mode || []) if (t >= q[0]) m = q[1];
    const f = Object.keys(PARTS_OF).filter((k) => has(k, t)), sig = `${h.toFixed(2)}|${m}|${f.join()}`;
    if (sig !== was) { was = sig; const o = pmap({ day: c.day || 'pair', t: h, mode: f.includes('wind') || c.mode && !at.wind ? m : null, iso: f.includes('iso'), fronts: f.includes('fronts'), rain: f.includes('rain'), sig: f.includes('sig'), st: f.includes('st') ? c.st : [], winds: c.winds, apt: f.includes('apt'), letters: f.includes('letters') ? c.letters : [] }, () => ''); box.innerHTML = o.slice(o.indexOf('<svg'), o.indexOf('</svg>') + 6); svg = box.firstChild; }
    if (c.view) { const v = [0, 1, 2].map((i) => key(c.view.map((q) => [q[0], q[1][i], q[2]]), t, lerp)), b = svg.dataset.vb || (svg.dataset.vb = svg.getAttribute('viewBox')), [, , W, H] = b.split(' ').map(Number); svg.setAttribute('viewBox', `${v[0].toFixed(2)} ${v[1].toFixed(2)} ${v[2].toFixed(2)} ${(v[2] * H / W).toFixed(2)}`); }
    for (const k of f) if (sp[k]) { const o = vis(t, sp[k][0], sp[k][1], .35, .25).toFixed(3); for (const e of svg.querySelectorAll(PARTS_OF[k])) e.style.opacity = o; }
    for (const e of svg.querySelectorAll('.on')) e.classList.remove('on');
    for (const l of c.lit || []) if (t >= l.t[0] && (l.t[1] == null || t < l.t[1])) for (const e of svg.querySelectorAll(`[data-id="pc#${l.id}"]`)) e.classList.add('on');
  };
}

// the four flight categories (names: true = only the colored names). show: [{ t, k: 'vfr'|'vfr.c'|'vfr.v'|... }]; hi: [{ t: [a, b], k }] (a row, or one of its cells)
const CATS = [['vfr', 'VFR', 'above 3,000 ft', 'above 5 miles', '#1E8E4A'], ['mvfr', 'MVFR', '1,000 to 3,000 ft', '3 to 5 miles', '#1D6FD0'], ['ifr', 'IFR', '500 to below 1,000 ft', '1 to below 3 miles', '#D3302A'], ['lifr', 'LIFR', 'below 500 ft', 'below 1 mile', '#B526B0']];
function cats(c, body) {
  body.innerHTML = `<div class="cts${c.names ? ' nm1' : ''}">${c.names ? '' : '<div class="ch"><i></i><b>Ceiling</b><b>Visibility</b></div>'}${CATS.map(([k, n, a, b, col]) => `<div class="cr" data-k="${k}"><i style="background:${col}">${n}</i><span data-k="${k}.c">${a}</span><span data-k="${k}.v">${b}</span></div>`).join('')}</div>`;
  const e = new Map([...body.querySelectorAll('[data-k]')].map((x) => [x.dataset.k, x])), sh = new Map((c.show || []).flatMap((s) => [].concat(s.k).map((k) => [k, s.t]))), hi = (c.hi || []).map((h) => ({ ...h, t: span(h.t), k: [].concat(h.k) })); for (const k of [...sh.keys(), ...hi.flatMap((h) => h.k)]) if (!e.has(k)) throw new Error('no category ' + k);
  return (t) => { for (const [k, x] of e) { const row = !k.includes('.'), a = sh.has(k) ? ease(seg(t, sh.get(k) - .05, sh.get(k) + .3)) : c.all ? 1 : row ? (sh.has(k + '.c') || sh.has(k + '.v') ? ease(seg(t, Math.min(sh.get(k + '.c') ?? 1e9, sh.get(k + '.v') ?? 1e9) - .3, Math.min(sh.get(k + '.c') ?? 1e9, sh.get(k + '.v') ?? 1e9))) : 0) : 0; x.style.opacity = a.toFixed(3); x.classList.toggle('now', hi.some((h) => h.k.includes(k) && t >= h.t[0] && (h.t[1] == null || t < h.t[1]))); } };
}


// one flight category, changing: steps: [{ t, k: 'vfr'|'mvfr'|'ifr'|'lifr'|null, why }]; label
function cat(c, body) {
  const st = c.steps.map((s) => ({ ...s, q: CATS.find((q) => q[0] === s.k) })); body.innerHTML = `<div class="cat1">${c.label ? `<p>${esc(c.label)}</p>` : ''}<div class="pw">${st.map((s) => `<div class="ps"><i style="background:${s.q ? s.q[4] : '#56616A'}">${s.q ? s.q[1] : '?'}</i>${s.why ? `<span>${esc(s.why)}</span>` : ''}</div>`).join('')}</div></div>`;
  const e = [...body.querySelectorAll('.ps')]; return (t) => e.forEach((x, i) => { const a = ease(seg(t, st[i].t, st[i].t + .3)), b = i + 1 < st.length ? ease(seg(t, st[i + 1].t - .05, st[i + 1].t + .15)) : 0; x.style.opacity = (a * (1 - b)).toFixed(3); x.style.transform = `scale(${(.9 + .1 * a).toFixed(3)})`; });
}
export const WXCARDS = { bigmap, metar, lines, thermo, tline, sky8, bigs, prof, cats, cat };
