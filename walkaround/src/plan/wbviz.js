// Step 7's pictures, drawn as SVG: the CG envelope (live dots, the fuel-burn line, the limits at this weight), the
// balance beam of the lessons, and the loading table. No three.js here, so they work without 3D too.
import { cgLimits } from './calc.js';
import { esc, fmt, reduced } from './ui.js';

// ---------------------------------------------------------------- the envelope
const M = { l: 62, r: 14, t: 16, b: 40 };
export function envScales(ac, w, h) {
  const c = ac.envelope.chart;
  const X = (cg) => M.l + ((cg - c.cgMin) / (c.cgMax - c.cgMin)) * (w - M.l - M.r);
  const Y = (wt) => h - M.b - ((wt - c.wMin) / (c.wMax - c.wMin)) * (h - M.t - M.b);
  return { X, Y, c };
}
/**
 * pts: [{ key, weight, cg, ok, label, hollow }]; burn: [from, to] draws the fuel-burn line between two of them.
 * band: a weight at which to draw the forward and aft limits as a bar.
 * numbers: false leaves out the scale numbers (the video demo mode shows a number only when the narration says it).
 */
export function envelopeSVG(ac, { pts = [], burn = null, band = null, w = 380, h = 300, title = 'CG envelope', desc = '', id = 'env', numbers = true } = {}) {
  const { X, Y, c } = envScales(ac, w, h), env = ac.envelope;
  // the forward line ends at max weight, the aft line starts there: the polygon goes up the front, across the top, down the back
  const fwdPts = [[c.wMin, env.fwd[0][1]], ...env.fwd], aftPts = [...env.aft].reverse().concat([[c.wMin, env.aft[0][1]]]);
  const path = [...fwdPts, ...aftPts].map(([wt, cg], i) => `${i ? 'L' : 'M'}${X(cg).toFixed(1)},${Y(wt).toFixed(1)}`).join(' ') + 'Z';
  let g = '';
  for (let cg = Math.ceil(c.cgMin); cg <= c.cgMax; cg++) g += `<line x1="${X(cg)}" x2="${X(cg)}" y1="${M.t}" y2="${h - M.b}" class="gl ${cg % 2 ? '' : 'gm'}"/>${cg % 2 || !numbers ? '' : `<text x="${X(cg)}" y="${h - M.b + 15}" class="ax" text-anchor="middle">${cg}</text>`}`;
  for (let wt = c.wMin; wt <= c.wMax; wt += 100) g += `<line y1="${Y(wt)}" y2="${Y(wt)}" x1="${M.l}" x2="${w - M.r}" class="gl ${wt % 500 ? '' : 'gm'}"/>${wt % 200 || !numbers ? '' : `<text x="${M.l - 6}" y="${Y(wt) + 4}" class="ax" text-anchor="end">${fmt(wt)}</text>`}`;
  const mx = Y(env.maxWeight);
  let bandS = '';
  if (band != null && Number.isFinite(band)) {
    const lim = cgLimits(env, band), y = Y(Math.min(band, c.wMax));
    bandS = `<g class="band"><line x1="${X(lim.fwd)}" x2="${X(lim.aft)}" y1="${y}" y2="${y}"/><line x1="${X(lim.fwd)}" x2="${X(lim.fwd)}" y1="${y - 6}" y2="${y + 6}"/><line x1="${X(lim.aft)}" x2="${X(lim.aft)}" y1="${y - 6}" y2="${y + 6}"/></g>`;
  }
  const placedL = [];
  const P = (p) => {
    if (!Number.isFinite(p.weight) || !Number.isFinite(p.cg)) return '';
    const x = Math.max(M.l - 8, Math.min(w - M.r + 8, X(p.cg))), y = Math.max(M.t - 8, Math.min(h - M.b + 8, Y(p.weight)));
    // two points close together (takeoff and landing after a small burn): the later label steps down so they never overlap
    // a label that would run off the right edge goes on the left of its dot
    let ly = 4; const lw = p.label ? p.label.length * 6.6 : 0, left = p.label && x + 10 + lw > w - 2;
    if (p.label) { const bx = left ? x - 10 - lw : x + 10; while (placedL.some((q) => Math.abs(q.y - (y + ly)) < 14 && bx < q.x + q.w && q.x < bx + lw)) ly += 14; placedL.push({ x: bx, y: y + ly, w: lw }); }
    return `<g class="pt ${p.ok ? 'in' : 'out'} ${p.hollow ? 'hollow' : ''} ${p.key || ''}" transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><circle r="${p.hollow ? 6 : 7}"/>${p.label ? `<text x="${left ? -10 : 10}" y="${ly}" class="pl"${left ? ' text-anchor="end"' : ''}>${esc(p.label)}</text>` : ''}</g>`;
  };
  let burnS = '';
  if (burn) {
    const [a, b] = burn.map((k) => pts.find((p) => p.key === k));
    if (a && b && Number.isFinite(a.cg) && Number.isFinite(b.cg)) burnS = `<g class="burn"><line x1="${X(a.cg)}" y1="${Y(a.weight)}" x2="${X(b.cg)}" y2="${Y(b.weight)}" marker-end="url(#${id}-ar)"/><circle class="mv" r="5" cx="${X(a.cg)}" cy="${Y(a.weight)}" opacity="0"/></g>`;
  }
  return `<svg class="env" id="${id}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="${id}-t ${id}-d">
    <title id="${id}-t">${esc(title)}</title><desc id="${id}-d">${esc(desc)}</desc>
    <defs><marker id="${id}-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#7A5600"/></marker></defs>
    <rect x="${M.l}" y="${M.t}" width="${w - M.l - M.r}" height="${h - M.t - M.b}" class="plot"/>
    ${g}
    <path d="${path}" class="envp"/>
    <line x1="${M.l}" x2="${w - M.r}" y1="${mx}" y2="${mx}" class="maxw"/><text x="${M.l + 6}" y="${mx - 5}" class="maxt" text-anchor="start">${numbers ? `Maximum ${fmt(env.maxWeight)} lb` : 'Maximum weight'}</text>
    ${bandS}${burnS}${pts.map(P).join('')}
    <text x="${(M.l + w - M.r) / 2}" y="${h - 6}" class="axt" text-anchor="middle">CG, inches aft of datum</text>
    <text transform="translate(13,${(M.t + h - M.b) / 2}) rotate(-90)" class="axt" text-anchor="middle">Weight, lb</text>
  </svg>`;
}
/** slide the burn dot from takeoff to landing (instant under reduced motion) */
export function playBurn(svg, ac, from, to, ms = 1600, onEnd) {
  const mv = svg?.querySelector('.burn .mv'); if (!mv) return;
  const vb = svg.viewBox.baseVal, { X, Y } = envScales(ac, vb.width, vb.height);
  const at = (k) => { mv.setAttribute('cx', X(from.cg + (to.cg - from.cg) * k)); mv.setAttribute('cy', Y(from.weight + (to.weight - from.weight) * k)); };
  mv.setAttribute('opacity', '1');
  if (reduced()) { at(1); onEnd?.(); return; }
  const t0 = performance.now();
  const step = (t) => { const k = Math.min(1, (t - t0) / ms); at(k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2); if (k < 1) requestAnimationFrame(step); else onEnd?.(); };
  requestAnimationFrame(step);
}

// ---------------------------------------------------------------- the balance beam
/**
 * items: [{ name, weight, arm, cls }]; the fulcrum sits at the CG (where the beam balances); the limits at this weight
 * are a band on the ruler. Arms run 60 to 150 in.
 */
export function beamSVG(ac, items, { w = matchMedia('(max-width:560px)').matches ? 420 : 720, h = 210, lo = 60, hi = 150, id = 'beam', bare = false } = {}) {
  const X = (a) => 30 + ((a - lo) / (hi - lo)) * (w - 60), by = 120;
  const W = items.reduce((s, i) => s + i.weight, 0), Mo = items.reduce((s, i) => s + i.weight * i.arm, 0), cg = W ? Mo / W : NaN;
  const lim = cgLimits(ac.envelope, W), over = W > ac.envelope.maxWeight, ok = !over && cg >= lim.fwd - 1e-9 && cg <= lim.aft + 1e-9;
  let ticks = '';
  for (let a = lo; a <= hi; a += 5) ticks += `<line x1="${X(a)}" x2="${X(a)}" y1="${by + 6}" y2="${by + (a % 10 ? 11 : 16)}" class="tk"/>${a % 10 ? '' : `<text x="${X(a)}" y="${by + 30}" class="ax" text-anchor="middle">${a}</text>`}`;
  // stack circles that share an arm
  const stack = {};
  const balls = items.map((it) => { const r = Math.max(7, Math.sqrt(it.weight) * 1.15), k = Math.round(it.arm), base = stack[k] || 0; stack[k] = base + 2 * r + 3; return { ...it, r, cy: by - base - r - 1 }; });
  if (bare) return `<svg class="beam" id="${id}" viewBox="0 0 ${w} ${h}" role="img" aria-label="A ruler of arms from ${lo} to ${hi} inches with one ${fmt(W)} lb box at ${fmt(items[0]?.arm)} in"><line x1="${X(lo) - 6}" x2="${X(hi) + 6}" y1="${by + 3}" y2="${by + 3}" class="bar"/>${ticks}${balls.map((b) => `<g class="ball ${b.cls || ''}"><circle cx="${X(b.arm)}" cy="${b.cy}" r="${b.r}"/><line x1="${X(b.arm)}" x2="${X(b.arm)}" y1="${b.cy + b.r}" y2="${by - 1}" class="stem"/><text x="${X(b.arm)}" y="${b.cy - b.r - 6}" text-anchor="middle" class="bw">${fmt(b.weight)} lb at ${fmt(b.arm)} in</text></g>`).join('')}</svg>`;
  return `<svg class="beam" id="${id}" viewBox="0 0 ${w} ${h}" role="img" aria-label="Balance beam: total ${fmt(W)} lb, CG ${fmt(cg, 2)} in; limits at this weight ${fmt(lim.fwd, 2)} to ${fmt(lim.aft, 2)} in; ${ok ? 'in limits' : 'out of limits'}">
    <rect x="${X(lim.fwd)}" y="${by - 2}" width="${Math.max(0, X(lim.aft) - X(lim.fwd))}" height="10" class="lim ${over ? 'over' : ''}"/>
    <line x1="${X(lo) - 6}" x2="${X(hi) + 6}" y1="${by + 3}" y2="${by + 3}" class="bar"/>
    ${ticks}
    ${balls.map((b) => `<g class="ball ${b.cls || ''}"><circle cx="${X(b.arm)}" cy="${b.cy}" r="${b.r}"/><line x1="${X(b.arm)}" x2="${X(b.arm)}" y1="${b.cy + b.r}" y2="${by - 1}" class="stem"/>${b.r > 15 ? `<text x="${X(b.arm)}" y="${b.cy + 4}" text-anchor="middle" class="bw">${fmt(b.weight)}</text>` : ''}</g>`).join('')}
    ${Number.isFinite(cg) ? `<g class="fulc ${ok ? 'in' : 'out'}" transform="translate(${X(Math.max(lo, Math.min(hi, cg)))},${by + 8})"><path d="M0,0 L-12,22 L12,22 Z"/><text y="38" text-anchor="middle" class="cgt">CG ${fmt(cg, 2)} in</text></g>` : ''}
    <text x="${X((lim.fwd + lim.aft) / 2)}" y="${by + 64}" class="limt" text-anchor="middle">limits ${fmt(lim.fwd, 2)} to ${fmt(lim.aft, 2)}</text>
  </svg>`;
}

// ---------------------------------------------------------------- the loading table
/** rows from expect.wbRows, totals; landing optional */
export function loadTable(rows, to, ld, { burnGal, lbPerGal = 6, fuelArm, newIds = [] } = {}) {
  const r = (x) => `<tr class="${newIds.includes(x.id) ? 'new' : ''}"><th scope="row">${esc(x.name)}${x.gal != null ? ` <small>${fmt(x.gal)} gal</small>` : ''}</th><td>${fmt(x.weight)}</td><td>${fmt(x.arm, x.id === 'empty' ? 2 : 0)}</td><td>${fmt(x.moment)}</td></tr>`;
  return `<table class="lt"><caption class="sr">Loading table: weight, arm and moment of each item</caption>
    <thead><tr><th scope="col">Item</th><th scope="col">Weight <small>lb</small></th><th scope="col">Arm <small>in</small></th><th scope="col">Moment <small>lb-in</small></th></tr></thead>
    <tbody>${rows.map(r).join('')}</tbody>
    <tfoot><tr class="tot"><th scope="row">Takeoff</th><td>${fmt(to.weight)}</td><td class="cg">${fmt(to.cg, 2)}</td><td>${fmt(to.moment)}</td></tr>
    ${ld ? `<tr class="burnr"><th scope="row">Fuel burned <small>${fmt(burnGal, 1)} gal</small></th><td>−${fmt(burnGal * lbPerGal)}</td><td>${fmt(fuelArm)}</td><td>−${fmt(burnGal * lbPerGal * fuelArm)}</td></tr>
    <tr class="tot"><th scope="row">Landing</th><td>${fmt(ld.weight)}</td><td class="cg">${fmt(ld.cg, 2)}</td><td>${fmt(ld.moment)}</td></tr>` : ''}</tfoot></table>`;
}
/** plain words for a check from calc.checkEnvelope */
export function verdict(chk, weight, cg) {
  if (chk.ok) return `In limits: ${fmt(weight)} lb, CG ${fmt(cg, 2)} in (limits ${fmt(chk.fwd, 2)} to ${fmt(chk.aft, 2)} in at this weight).`;
  const out = [];
  if (chk.reasons.includes('over')) out.push(`${fmt(chk.overBy)} lb over the ${fmt(chk.maxWeight)} lb maximum`);
  if (chk.reasons.includes('forward')) out.push(`CG ${fmt(chk.fwd - cg, 2)} in forward of the ${fmt(chk.fwd, 2)} in limit (nose heavy)`);
  if (chk.reasons.includes('aft')) out.push(`CG ${fmt(cg - chk.aft, 2)} in aft of the ${fmt(chk.aft, 2)} in limit (tail heavy)`);
  return `Out of limits: ${out.join('; ')}.`;
}
