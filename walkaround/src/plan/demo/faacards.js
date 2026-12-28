// Cards of the Section 5 videos on the FAA's two charts (module 6; see wbf.js and wbcards.js for how a card works):
//   xw     the crosswind component graph (Figure 36), drawn by src/wb/faacharts.js. show: [{ t, k: 'arc'|'ang'|'left'|'bot' }] a layer
//          comes up (without show the whole graph is there); hi: [{ t: [a, b], k }] a layer lit; ways: [{ t: [in, out], kt, ang,
//          back, ray, arc, dot, down, left, nDown, nLeft, nArc (seconds: when each part is drawn), tDown, tLeft, tArc (its words) }]
//   pow    the cruise power table (Figure 35). blocks: ['cold','std','hot']; hi: [{ t: [a, b], b, i, j }] what is lit (any of block, row,
//          column; an array for more than one); hit: the same, lit strongly; dim: [{ t: [a, b], b: [...] }] only these blocks stay clear
//   rose   the runway and the wind from above, north up. rwys: [{ hdg, name, t, tone: [{ t, k: 'ok'|'no' }] }], plane: index or [{ t: [a, b], rwy }],
//          wind: { from, kt, t, text, nt }, line: { t, rwy } the runway's direction out to the ring, arc: [{ t: [a, b], rwy, a0, a1, text, nt }]
//   slips  mistakes, each with what is right under it. items: [{ t, name, fix, ft }]: the mistake at t, what is right at ft; cols: side by side
//   page   the FAA's own figure. src, h (height on screen), rings: [{ t: [a, b], r: [x, y, w, h] in parts of 1 }]
import { ease, seg, lerp } from './anim.js';
import { POW, powTable, xwSVG, xwWay, xwArc } from '../../wb/faacharts.js';

const R = Math.PI / 180, r1 = (v) => +v.toFixed(1), span = (x) => (Array.isArray(x) ? [...x] : [x, null]), on = (t, [a, b]) => t >= a && (b == null || t < b), arr = (v) => (v == null ? null : [].concat(v));
const up = (t, a, d = 0.35) => (a == null ? 0 : ease(seg(t, a, a + d)));

function xw(c, body) {
  body.innerHTML = xwSVG(); const ly = Object.fromEntries([...body.querySelectorAll('.ly')].map((g) => [g.dataset.l, g])), xs = body.querySelector('.xs'), rays = [...body.querySelectorAll('.ray')], tags = [...body.querySelectorAll('.tag')], arcs = [...body.querySelectorAll('.arc')];
  const sh = Object.fromEntries((c.show || []).map((s) => [s.k, s.t])), hi = (c.hi || []).map((h) => ({ ...h, t: span(h.t) })), ways = (c.ways || []).map((w) => ({ ...w, t: span(w.t) }));
  for (const h of [...hi, ...(c.show || [])]) if (!ly[h.k]) throw new Error('no layer ' + h.k);
  return (t) => {
    for (const k in ly) { ly[k].style.opacity = c.show ? (sh[k] == null ? 0.13 : lerp(0.13, 1, up(t, sh[k], 0.5))).toFixed(3) : 1; ly[k].classList.toggle('now', hi.some((h) => h.k === k && on(t, h.t))); }
    let s = '', ang = null, kt = null;
    for (const w of ways) {
      if (!on(t, w.t)) continue; const d = (k, len = 0.9) => up(t, w[k], len);
      s += `<g opacity="${(w.t[1] == null ? 1 : 1 - ease(seg(t, w.t[1] - 0.3, w.t[1]))).toFixed(3)}">${xwWay({ kt: w.kt, ang: w.ang, back: w.back, ray: d('ray', 1.1), arc: d('arc', 0.5), dot: d('dot', 0.3), down: d('down'), left: d('left'), nDown: d('nDown', 0.25), nLeft: d('nLeft', 0.25), nArc: d('nArc', 0.25), tDown: w.tDown, tLeft: w.tLeft, tArc: w.tArc })}</g>`;
      if (w.lit != null ? t >= w.lit : t >= w.ray) ang = w.ang; if (w.arc != null && t >= w.arc) kt = w.kt;
    }
    xs.innerHTML = s; for (const g of tags) g.classList.toggle('sel', +g.dataset.a === ang); for (const a of arcs) a.classList.toggle('sel', +a.dataset.k === kt);
  };
}

function pow(c, body) {
  const blocks = c.blocks || ['cold', 'std', 'hot']; body.innerHTML = powTable({ blocks }) + (c.notes ? `<p class="pown">${POW.notes.map((n, i) => `<span>${i + 1}. ${n}</span>`).join('')}</p>` : '');
  if (c.head) body.insertAdjacentHTML('afterbegin', `<div class="powh"><b>${POW.title}</b><span>${POW.sub}</span></div>`);
  const all = [...body.querySelectorAll('th,td')].filter((e) => !e.classList.contains('gap')).map((e) => { const tr = e.parentElement, tb = tr.parentElement.tagName === 'TBODY'; return { e, b: e.dataset.b, i: tb ? +tr.dataset.i : null, j: e.dataset.u != null ? +e.dataset.u : null, alt: e.classList.contains('al'), tb }; });
  for (const x of all) if (x.tb && !x.alt) x.j = [...x.e.parentElement.querySelectorAll(`td[data-b="${x.b}"]`)].indexOf(x.e);
  const pick = (h) => { const b = arr(h.b), i = arr(h.i), j = arr(h.j); const L = all.filter((x) => (h.head ? !x.tb && x.b && (!b || b.includes(x.b)) && (!j || (x.j != null && j.includes(x.j))) : x.tb && (h.alt ? x.alt && (!i || i.includes(x.i)) : (!i || i.includes(x.i)) && (x.alt ? !j && h.alts !== false : (!b || b.includes(x.b)) && (!j || j.includes(x.j)))))); if (!L.length) throw new Error('nothing to light on the table: ' + JSON.stringify(h)); return { t: span(h.t), L }; };
  const H = (c.hi || []).map(pick), K = (c.hit || []).map(pick), D = (c.dim || []).map((d) => ({ t: span(d.t), b: arr(d.b) }));
  return (t) => {
    const a = new Set(), k = new Set(); for (const h of H) if (on(t, h.t)) for (const x of h.L) a.add(x); for (const h of K) if (on(t, h.t)) for (const x of h.L) k.add(x);
    for (const x of all) { x.e.classList.toggle('used', a.has(x)); x.e.classList.toggle('hit', k.has(x)); let o = 1; if (x.b) for (const d of D) if (!d.b.includes(x.b)) o = Math.min(o, 1 - 0.78 * ease(seg(t, d.t[0], d.t[0] + 0.4)) * (d.t[1] == null ? 1 : 1 - ease(seg(t, d.t[1] - 0.3, d.t[1])))); x.e.style.opacity = o === 1 ? '' : o.toFixed(3); }
  };
}

// an airplane from above, its nose up
const TOP = 'M0-37C4-37 6-31 6-24L6-15 48-13Q51-6 47-1L6 0 3.5 24 16 28 16 34 0 35-16 34-16 28-3.5 24-6 0-47-1Q-51-6-48-13L-6-15-6-24C-6-31-4-37 0-37Z';
function rose(c, body) {
  const S = 640, m = S / 2, RR = 236, P = (a, r) => [r1(m + r * Math.sin(a * R)), r1(m - r * Math.cos(a * R))], rw = c.rwys || [], W = c.wind;
  let t0 = ''; for (let a = 0; a < 360; a += 10) { const p = P(a, RR), q = P(a, RR - (a % 30 ? 11 : 20)); t0 += `<path d="M${p}L${q}"/>`; }
  let lab = ''; for (let a = 30; a <= 360; a += 30) { const p = P(a, RR + 33); lab += `<text x="${p[0]}" y="${p[1] + 9}">${String(a).padStart(3, '0')}</text>`; }
  body.innerHTML = `<svg class="rs" viewBox="0 0 ${S} ${S}"><circle class="rr" cx="${m}" cy="${m}" r="${RR}"/><g class="rt">${t0}</g><g class="rl">${lab}</g><g class="r0"></g></svg>`;
  const g = body.querySelector('.r0'), len = c.len || 118, dir = (h) => ((h % 360) + 360) % 360;
  return (t) => {
    let s = '';
    for (const a of c.arc || []) { const T = span(a.t); if (!on(t, T)) continue; const k = up(t, T[0], 0.8), h = a.a0 ?? dir(rw[a.rwy || 0].hdg), w = a.a1 ?? W.from, d = ((w - h + 540) % 360) - 180, e = h + d * k, rr = a.r || 188, p = P(h, rr), q = P(e, rr); s += `<path class="ra ${a.kind || ''}" d="M${m} ${m}L${p}A${rr} ${rr} 0 0 ${d > 0 ? 1 : 0} ${q}Z"/>`; if (a.text) { const x = P(h + d / 2, a.tr || rr * 0.74), o = up(t, a.nt ?? T[0], 0.25); s += `<text class="rn" opacity="${o.toFixed(3)}" x="${x[0]}" y="${x[1] + 13}">${a.text}</text>`; } }
    for (const l of [].concat(c.line || [])) { const T = span(l.t); if (!on(t, T)) continue; const h = rw[l.rwy || 0].hdg, k = up(t, T[0], 0.7), q = P(h, lerp(len, RR, k)), p = P(h, len); s += `<path class="rd" d="M${p}L${q}"/>`; if (l.text) { const x = P(h + (l.da || 0), RR - (l.dr ?? 62)); s += `<g opacity="${up(t, l.nt ?? T[0], 0.25).toFixed(3)}" class="rq" transform="translate(${x})"><rect x="-46" y="-24" width="92" height="48" rx="9"/><text y="12">${l.text}</text></g>`; } }
    rw.forEach((r, i) => { const o = up(t, r.t ?? -9, 0.4); if (o <= 0) return; let tone = ''; for (const q of r.tone || []) if (t >= q.t) tone = q.k; s += `<g class="rw ${tone}" opacity="${((tone === 'no' ? 0.42 : 1) * o).toFixed(3)}" transform="translate(${m} ${m}) rotate(${r.hdg})"><rect x="-23" y="${-len}" width="46" height="${2 * len}" rx="3"/><path d="M0 ${-len + 14}V${len - 52}"/><text y="${len - 14}">${r.name}</text></g>`; });
    const pl = Array.isArray(c.plane) ? c.plane.filter((q) => on(t, span(q.t))).at(-1)?.rwy : c.plane; if (pl != null) { const r = rw[pl], p = P(r.hdg + 180, len + 48); s += `<g transform="translate(${p}) rotate(${r.hdg}) scale(.92)"><path class="pl" d="${TOP}"/></g>`; }
    if (W) { const o = up(t, W.t, 0.35); if (o > 0) { const k = up(t, W.t, 0.9), a = P(W.from, RR - 4), b = P(W.from, lerp(RR - 30, W.to || 62, k)), u = [Math.sin(W.from * R), -Math.cos(W.from * R)], n = [-u[1], u[0]], hx = [b[0] + u[0] * 40, b[1] + u[1] * 40];
      s += `<g opacity="${o.toFixed(3)}"><path class="qh" d="M${a}L${r1(hx[0])} ${r1(hx[1])}"/><path class="qa" d="M${a}L${r1(hx[0])} ${r1(hx[1])}"/><path class="qt" d="M${b}L${r1(hx[0] + n[0] * 24)} ${r1(hx[1] + n[1] * 24)}L${r1(hx[0] - n[0] * 24)} ${r1(hx[1] - n[1] * 24)}Z"/></g>`; } }
    g.innerHTML = s;
  };
}

function page(c, body) {
  body.innerHTML = `<div class="pg" style="height:${c.h}px"><img src="${c.src}" alt="" style="height:${c.h}px">${(c.rings || []).map((r) => `<i style="left:${r.r[0] * 100}%;top:${r.r[1] * 100}%;width:${r.r[2] * 100}%;height:${r.r[3] * 100}%"></i>`).join('')}</div>`;
  const L = [...body.querySelectorAll('i')], T = (c.rings || []).map((r) => span(r.t));
  return (t) => L.forEach((e, k) => { e.style.opacity = (on(t, T[k]) ? up(t, T[k][0], 0.3) : 0).toFixed(3); });
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
function slips(c, body) {
  body.className += ' cks slp'; if (c.cols) body.style.gridTemplateColumns = `repeat(${c.cols}, 1fr)`;
  body.innerHTML = c.items.map((x) => `<div class="ck no"><span class="m">✕</span><div><b>${esc(x.name)}</b><p class="fix"><i>✓</i>${esc(x.fix)}</p></div></div>`).join('');
  const L = [...body.children], F = L.map((e) => e.querySelector('.fix'));
  return (t) => c.items.forEach((x, i) => { L[i].style.opacity = up(t, x.t, 0.35).toFixed(3); F[i].style.opacity = up(t, x.ft, 0.3).toFixed(3); });
}

export const FAACARDS = { xw, pow, rose, page, slips };
export const FAACSS = `
.wc-xw{padding:14px!important}.xwg .tag.sel rect{fill:#D84300}.xwg .arc.sel{stroke-width:7}
.wc-pow{padding:18px 20px!important}.pow td,.pow th{transition:none}
.pow .used{background:#FFD9C4!important}.pow td.hit,.pow th.hit{background:#FF8A55!important;font-weight:850;box-shadow:inset 0 0 0 4px #D84300}
.powh{background:#EDB74B;border-radius:8px;text-align:center;padding:.45em 1em .5em;margin:0 0 .55em;line-height:1.2}.powh b{display:block;font-weight:700;font-size:1.15em}.powh span{font-size:.92em}
.pown{margin:.6em .2em 0;font-size:.95em;line-height:1.3}.pown span{display:block}
.wc-rose{padding:10px!important}.rs{display:block;width:100%;font-family:"Archivo",system-ui,sans-serif}
.rs .rr{fill:#E9F5E4;stroke:#14181B;stroke-width:4}.rs .rt path{stroke:#14181B;stroke-width:3}.rs .rl text{font-size:27px;font-weight:700;text-anchor:middle;fill:#14181B}
.rs .rw rect{fill:#3C444B;stroke:#fff;stroke-width:3}.rs .rw path{stroke:#fff;stroke-width:4;stroke-dasharray:17 12}.rs .rw text{fill:#fff;font-weight:800;font-size:31px;text-anchor:middle}.rs .rw.ok rect{fill:#1E7A46}
.rs .ra{fill:#FFC2A3;stroke:#D84300;stroke-width:3}.rs .ra.bad{fill:#E7A9A4;stroke:#B3261E}.rs .rn{font-weight:850;font-size:40px;text-anchor:middle;fill:#14181B}
.rs .rd{stroke:#3C444B;stroke-width:5;stroke-dasharray:4 11;stroke-linecap:round;fill:none}.rs .rq rect{fill:#fff;stroke:#3C444B;stroke-width:3}.rs .rq text{font-weight:800;font-size:34px;text-anchor:middle;fill:#14181B}
.rs .pl{fill:#fff;stroke:#14181B;stroke-width:3.5;stroke-linejoin:round}
.rs .qh{stroke:#fff;stroke-width:27;stroke-linecap:butt}.rs .qa{stroke:#14181B;stroke-width:17}.rs .qt{fill:#14181B;stroke:#fff;stroke-width:4;stroke-linejoin:round}
.slp .ck .fix{color:#1E7A46;font-weight:750;font-variant-numeric:tabular-nums;display:grid;grid-template-columns:1.25em 1fr}.slp .fix i{font-style:normal;font-weight:900}
.wc-page{padding:10px!important;width:auto!important}.pg{position:relative;display:inline-block}.pg img{display:block;border-radius:8px}.pg i{position:absolute;border:8px solid #D84300;border-radius:16px;opacity:0;box-shadow:0 0 0 4px #fff}
`;
export { xwArc };
