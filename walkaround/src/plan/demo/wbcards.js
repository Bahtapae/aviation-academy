// The white cards of the Section 5 video shots (see wbf.js). They draw Section 5's own figures from its own numbers
// (src/wb/data.js, lessons.js, charts.js), so a video shows the same worksheet, tables and graphs the student meets in
// Study. A number stays hidden until its time comes in the card's `show` list (the moment the voice says it).
//
// Every card: { type, t: [in, out], box: [x, y, w], fs (px), title, show: [{ t, k }], hi: [{ t: [a, b], k }] }
//   ws      the loading worksheet. load: a LOADS name, { base, seats, bags, fuelGal, burnGal }, or [{ t, load }];
//           rows: ['empty','front','rear','b1','b2','fuel','ramp','taxi','takeoff','cg','burn','landing','lcg'];
//           cols: ['w','a','m','i']; keys: 'front.w' .a .m .i, 'front.n' (who or what is in it), 'cg.e' the sum, 'cg.v'
//   table   a handbook table. tab: to2550 | to2400 | to2200 | ld2550 | climb | tfd | cruise; rows/cols: a subset;
//           keys: 'cap', 'p<row>', 't<col>', 'c<row>.<col>' (climb, tfd, cruise) or 'c<row>.<col>.<0 roll|1 total>', 'h50'
//   cond    Study's conditions card. P (performance settings) or [{ t, P }], load (for the weight), items: [ids]; keys: ids
//   env     the CG envelope. pts: [{ t: [a, b], cg, w, path: [{ t: [a, b], cg, w }], name, num, nt, dx, dy }];
//           guides: [{ t, pt, cg, w }]; lim: [{ t: [a, b], k }]; shade: [{ t: [a, b], k, text }]; keys: aft fwd0 fwd1 w0 w1
//   fig     one of the page's graphs: states: [{ t, name: 'lg'|'da'|'climb', args }]; show: [{ t, m: 'text of a label' }]
//   run     a takeoff or landing on a runway, to scale. runs: [{ t: [a, b], P, load, faint }], rwy (ft), trees; keys: gr tot end mar
//   paths   climbs seen from the side, with a ridge or trees (see paths)
//   calc    arithmetic said part by part. lines: [[[t, 'text', 'tone'], ...], ...]
//   terms   items: [{ t, head, body, num, tn }], solo: one at a time
//   checks  items: [{ t, name, body, vt, ok, val, valt }]
//   lever   a seesaw: loads: [{ t, lb, arm, wt, at, tone }]
//   alt     how high the field is and how high it feels: field (ft), max, marks: [{ t, ft, to: [{ t: [a, b], ft }], name, num, nt,
//           tone: 'ink'|'blue'|'hot', dy, ghost: true (a second airplane at that height) }]
//   air     boxes of moving air particles: boxes: [{ label, n, hot, to: [{ t: [a, b], n, hot }] }]
import { ease, seg, lerp } from './anim.js';
import { AC, ST, TABLES, CLIMB, TFD, CRUISE, compute, perf, perfBlank, where, fwdLimit, ENVELOPE, fmt, clone, scenario } from '../../wb/data.js';
import { LOADS } from '../../wb/lessons.js';
import { envXY, ENV_BOX, loadingGraphSVG, daChartSVG, climbSVG } from '../../wb/charts.js';

export const esc = (s) => String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
// something that goes out when its shot ends ('@end') stays up through the dissolve to the next shot
let END = Infinity; export const setEnd = (d) => { END = d; };
export const vis = (t, a, b, i = 0.35, o = 0.3) => Math.min(ease(seg(t, a, a + i)), b == null || b > END - 0.6 ? 1 : 1 - ease(seg(t, b - o, b)));
export const span = (x) => (Array.isArray(x) ? [...x] : [x, null]);
const DOT = { empty: 'var(--empty)', front: 'var(--front)', rear: 'var(--rear)', b1: 'var(--b1)', b2: 'var(--b2)', fuel: 'var(--fuel)' };

/** a loading by name, or a named one with changes */
export function loading(l) {
  if (typeof l === 'string') { if (!LOADS[l]) throw new Error('no loading ' + l); return LOADS[l](); }
  const S = l.base ? LOADS[l.base]() : scenario({}); const o = clone(l); delete o.base;
  if (o.seats) o.seats = { ...S.seats, ...o.seats };
  if (o.bags) { const bags = clone(S.bags); for (const b of o.bags) { const i = bags.findIndex((q) => q.id === b.id); if (i >= 0) bags[i] = { ...bags[i], ...b }; else bags.push(b); } o.bags = bags; }
  return { ...S, ...o };
}
export function perfOf(P, load) { const w = typeof load === 'number' ? load : compute(loading(load || 's2')).takeoff.w; return perf({ ...perfBlank(), ...P }, w); }

// hide every [data-n] until its time; an entry with no such element stops the recording (a script typo)
function gate(body, show = []) {
  const at = new Map(); for (const s of show) for (const k of [].concat(s.k)) { if (at.has(k)) throw new Error('shown twice: ' + k); at.set(k, s.t); }
  const els = [...body.querySelectorAll('[data-n]')], have = new Set(els.map((e) => e.dataset.n));
  for (const k of at.keys()) if (!have.has(k)) throw new Error('nothing called ' + k + ' on this card (has ' + [...have].slice(0, 60).join(' ') + ')');
  const L = els.map((el) => ({ t: at.get(el.dataset.n), v: el.querySelector(':scope > .v') || el, pill: el.querySelector(':scope > .pill') }));
  return (t) => { for (const x of L) { const a = x.t == null ? 0 : ease(seg(t, x.t - 0.05, x.t + 0.25)); x.v.style.opacity = a.toFixed(3); if (x.pill) x.pill.style.opacity = (1 - a).toFixed(3); } };
}
function hiliter(body, hi = [], cls = 'now') {
  const H = hi.map((h) => { const els = [].concat(h.k).flatMap((k) => [...body.querySelectorAll(`[data-r="${k}"],[data-n="${k}"]`)]); if (!els.length) throw new Error('nothing to light: ' + h.k); return { ...h, t: span(h.t), els }; });
  return (t) => { const on = new Set(), all = new Set(); for (const h of H) for (const e of h.els) { all.add(e); if (t >= h.t[0] && (h.t[1] == null || t < h.t[1])) on.add(e); } for (const e of all) e.classList.toggle(cls, on.has(e)); };
}
const cell = (k, v = '', cls = '') => `<td data-n="${k}" class="${cls}"><i class="pill"></i><span class="v">${v}</span></td>`;

// ---------------------------------------------------------------- the worksheet
function ws(c, body) {
  const states = (Array.isArray(c.load) ? c.load : [{ t: -1, load: c.load }]).map((s) => ({ t: s.t, c: compute(loading(s.load)), S: loading(s.load) }));
  const cols = c.cols || ['w', 'a', 'm', 'i'], HEAD = { w: 'Weight (lb)', a: 'Arm (in)', m: 'Moment (lb-in)', i: 'Moment ÷ 1,000' }, C0 = states[0].c, row = (C, id) => C.rows.find((r) => r.id === id);
  const names = { ramp: 'Ramp weight and moment', takeoff: 'Takeoff weight and moment', landing: 'Landing weight and moment', taxi: 'Start, taxi and runup fuel', burn: 'Fuel used in flight', cg: 'Takeoff CG', lcg: 'Landing CG', ...(c.names || {}) };
  const val = (s, id, k) => {
    const C = s.c;
    if (id === 'cg' || id === 'lcg') { const p = id === 'cg' ? C.takeoff : C.landing; return k === 'e' ? `${fmt(p.m, 0)} ÷ ${fmt(p.w, 0)} =` : `${fmt(p.cg, 2)} in`; }
    if (['ramp', 'takeoff', 'landing'].includes(id)) { const p = C[id]; return { w: fmt(p.w, 0), a: fmt(p.cg, 2), m: fmt(p.m, 0), i: fmt(p.m / 1000, 2) }[k]; }
    if (id === 'taxi' || id === 'burn') { const p = C[id]; return { w: fmt(p.w, 0), a: '48.0', m: fmt(p.m, 0), i: fmt(p.m / 1000, 2) }[k]; }
    const r = row(C, id);
    if (k === 'n') { if (id === 'fuel') return `${fmt(r.gal, r.gal % 1 ? 1 : 0)} gal × 6 lb/gal`; return (r.items || []).filter((i) => i[1] > 0).map(([n, w]) => `${n} ${fmt(w)}`).join(' · '); }
    return { w: fmt(r.w, 0), a: fmt(r.arm, r.given ? 2 : 1), m: fmt(r.m, 0), i: fmt(r.m / 1000, 2) }[k];
  };
  const nm = (id) => names[id] || (id === 'empty' ? 'Empty weight (course record)' : id === 'fuel' ? 'Fuel' : row(C0, id).name);
  const said = new Set((c.show || []).flatMap((q) => [].concat(q.k))), wantsN = (id) => said.has(id + '.n');   // a row says who or what is in it only if the script does
  const rows = c.rows || ['empty', 'front', 'rear', 'b1', 'b2', 'fuel', 'ramp', 'taxi', 'takeoff', 'cg'];
  body.innerHTML = `<table class="wst"><thead><tr><th>Item</th>${cols.map((k) => `<th${k === 'i' ? ' data-n="hi"' : ''}><span class="v">${HEAD[k]}</span></th>`).join('')}</tr></thead><tbody>${rows.map((id) => {
    if (id === 'cg' || id === 'lcg') return `<tr class="cg" data-r="${id}"><td>${nm(id)}</td><td colspan="${cols.length}"><span data-n="${id}.e" class="v">${''}</span> <span data-n="${id}.v" class="v"></span></td></tr>`;
    const tot = ['ramp', 'takeoff', 'landing'].includes(id);
    return `<tr class="${tot ? 'tot' : ''}" data-r="${id}"><td>${DOT[id] ? `<span class="dot" style="background:${DOT[id]}"></span>` : ''}${esc(nm(id))}${wantsN(id) ? `<small data-n="${id}.n" class="v"></small>` : ''}</td>${cols.map((k) => (tot && k === 'a' ? '<td></td>' : cell(id + '.' + k))).join('')}</tr>`; }).join('')}</tbody></table>`;
  if (cols.includes('i') && !(c.show || []).some((s) => [].concat(s.k).includes('hi'))) { const h = body.querySelector('[data-n="hi"]'); h.removeAttribute('data-n'); }
  const cells = [...body.querySelectorAll('[data-n]')].filter((e) => e.dataset.n.includes('.')).map((el) => { const [id, k] = el.dataset.n.split('.'); return { id, k, el, v: el.querySelector('.v') || el }; });
  const g = gate(body, c.show), trs = [...body.querySelectorAll('tr[data-r]')], order = (c.show || []).flatMap((s) => [].concat(s.k).map((k) => [s.t, k.split('.')[0]])).sort((a, b) => a[0] - b[0]);
  const manual = c.hi ? hiliter(body, c.hi) : null, bad = hiliter(body, c.bad, 'bad'); let cur = -1;
  return (t) => {
    let i = 0; states.forEach((s, k) => { if (t >= s.t) i = k; });
    if (i !== cur) { for (const x of cells) { const v = val(states[i], x.id, x.k), was = i ? val(states[i - 1], x.id, x.k) : v; x.v.textContent = v; x.el.classList.toggle('chg', i > 0 && v !== was); } cur = i; }
    g(t); bad(t);
    if (manual) manual(t); else { let now = null; for (const [t0, id] of order) if (t >= t0) now = id; if (c.nowOut != null && t >= c.nowOut) now = null; for (const tr of trs) tr.classList.toggle('now', tr.dataset.r === now); }
  };
}

// ---------------------------------------------------------------- a handbook table
function table(c, body) {
  const small = { climb: CLIMB, tfd: TFD, cruise: CRUISE }[c.tab], T = small || TABLES[c.tab]; if (!T) throw new Error('no table ' + c.tab);
  const name = T.name.split(/ (?=at )/), pick = (n, sub) => sub || Array.from({ length: n }, (_, i) => i);
  let head, rows;
  const th = (k, v, cls = '', tag = 'th') => `<${tag} data-n="${k}" class="${cls}"><i class="pill"></i><span class="v">${v}</span></${tag}>`;
  if (!small) {
    const J = pick(T.t.length, c.cols), I = pick(T.pa.length, c.rows);
    head = `<tr><th rowspan="2">Press. alt. (ft)</th>${J.map((j) => `<th colspan="2" data-n="t${j}"><i class="pill"></i><span class="v">${T.t[j]} °C</span></th>`).join('')}</tr><tr>${J.map((j) => `<th class="sub" data-r="g${j}">Grnd roll</th><th class="sub" data-n="${j === J[0] ? 'h50' : 'h50.' + j}"><i class="pill"></i><span class="v">50 ft</span></th>`).join('')}</tr>`;
    rows = I.map((i) => `<tr>${th('p' + i, T.pa[i] === 0 ? 'S.L.' : fmt(T.pa[i]))}${J.map((j) => [0, 1].map((k) => cell(`c${i}.${j}.${k}`, fmt(T.rows[i][j][k]))).join('')).join('')}</tr>`).join('');
  } else if (c.tab === 'climb') {
    const J = pick(T.t.length, c.cols), I = pick(T.pa.length, c.rows);
    head = `<tr><th>Press. alt. (ft)</th>${J.map((j) => th('t' + j, `${T.t[j]} °C`)).join('')}</tr>`;
    rows = I.map((i) => `<tr>${th('p' + i, T.pa[i] === 0 ? 'S.L.' : fmt(T.pa[i]))}${J.map((j) => cell(`c${i}.${j}`, T.rows[i][j] == null ? '—' : fmt(T.rows[i][j]))).join('')}</tr>`).join('');
  } else {
    const J = pick(T.cols.length, c.cols), I = pick(T.rows.length, c.rows);
    head = `<tr>${J.map((j) => `<th>${esc(T.cols[j])}</th>`).join('')}</tr>`;
    rows = I.map((i) => `<tr>${J.map((j) => (j === 0 ? th('p' + i, T.rows[i][0] === 0 ? 'S.L.' : fmt(T.rows[i][0])) : cell(`c${i}.${j}`, c.tab === 'tfd' && j === 4 || c.tab === 'cruise' && j === 4 ? T.rows[i][j].toFixed(1) : fmt(T.rows[i][j])))).join('')}</tr>`).join('');
  }
  body.innerHTML = `<table class="ptab"><caption>${esc(name[0])}${name[1] ? ` <span data-n="cap" class="v">${esc(name[1])}</span>` : ''}</caption><thead>${head}</thead><tbody>${rows}</tbody></table>${c.notes ? `<p class="cnd">${c.notes.map((n, i) => `<span data-n="n${i}" class="v">${n}</span>`).join('<br>')}</p>` : ''}`;
  // the '50 ft' heads come up together
  const show = (c.show || []).flatMap((s) => { const k = [].concat(s.k); return [{ t: s.t, k: k.includes('h50') ? [...k, ...[...body.querySelectorAll('[data-n^="h50."]')].map((e) => e.dataset.n)] : k }]; });
  const g = gate(body, show), used = hiliter(body, c.hi, 'used'), hit = hiliter(body, c.hit, 'hit');
  return (t) => { g(t); used(t); hit(t); };
}

// ---------------------------------------------------------------- the conditions card
const CN = { elev: 'Field elevation', altim: 'Altimeter setting', pa: 'Pressure altitude', oat: 'Outside air temperature', isa: 'Standard temperature there', da: 'Density altitude', wind: 'Wind along the runway', surf: 'Runway surface', rwy: 'Runway available', obst: 'Obstacle at the end', margin: 'Your planning margin', w: 'Takeoff weight' };
function cond(c, body) {
  const st = (Array.isArray(c.P) ? c.P : [{ t: -1, P: c.P }]).map((s) => ({ t: s.t, p: perfOf(s.P, s.load || c.load) }));
  const v = (p, id) => { const P = p.P, k = P.known || {}; return { elev: `${fmt(P.elev)} ft`, altim: `${P.altim.toFixed(2)} inHg`, pa: `${fmt(p.pa)} ft`, oat: k.oat === false ? 'not reported' : `${fmt(P.oat)} °C`, isa: `${fmt(p.isa, 1)} °C`, da: k.oat === false ? 'unknown' : `${(c.about ? 'about ' : '') + fmt(c.about ? Math.round(p.da / 100) * 100 : p.da, 0)} ft`,
    wind: P.wind > 0 ? `${fmt(P.wind)} kt headwind` : P.wind < 0 ? `${fmt(-P.wind)} kt tailwind` : 'calm', surf: P.grass ? 'dry grass' : 'paved, dry', rwy: `${fmt(P.rwy)} ft`, obst: P.obstacle ? '50 ft trees' : 'none', margin: `${fmt(P.margin * 100)}%`, w: `${fmt(p.weight, 0)} lb` }[id]; };
  body.innerHTML = `<div class="cgrid ${c.two ? 'two' : ''}">${c.items.map((id) => `<div class="ci ${['pa', 'isa', 'da'].includes(id) ? 'comp' : ''}" data-r="${id}"><span class="n">${CN[id]}</span><b data-n="${id}"><i class="pill"></i><span class="v"></span></b></div>`).join('')}</div>`;
  const g = gate(body, c.show), els = [...body.querySelectorAll('.ci')], order = (c.show || []).flatMap((s) => [].concat(s.k).map((k) => [s.t, k])).sort((a, b) => a[0] - b[0]), manual = c.hi ? hiliter(body, c.hi) : null; let cur = -1;
  return (t) => { let i = 0; st.forEach((s, k) => { if (t >= s.t) i = k; }); if (i !== cur) { for (const e of els) e.querySelector('.v').textContent = v(st[i].p, e.dataset.r); cur = i; }
    g(t); if (manual) manual(t); else { let now = null; for (const [t0, k] of order) if (t >= t0) now = k; if (c.nowOut != null && t >= c.nowOut) now = null; for (const e of els) e.classList.toggle('now', e.dataset.r === now); } };
}

// ---------------------------------------------------------------- the CG envelope
function env(c, body) {
  const mode = c.mode || 'cg', B = ENV_BOX, XY = (cg, w) => envXY(mode, cg, w), n1 = (x) => Math.round(x * 100) / 100;
  let g = '';
  if (mode === 'cg') for (let v = 34; v <= 50; v++) { const x = XY(v, 2000)[0]; g += `<line x1="${x}" y1="${B.y0}" x2="${x}" y2="${B.y1}" class="grid${v % 2 ? '' : ' maj'}"/>`; }
  else for (let v = 50; v <= 130; v += 10) { const x = B.x0 + ((v - 50) / 80) * (B.x1 - B.x0); g += `<line x1="${x}" y1="${B.y0}" x2="${x}" y2="${B.y1}" class="grid${v % 20 ? '' : ' maj'}"/>`; }
  for (let w = 1500; w <= 2600; w += 100) { const y = XY(40, w)[1]; g += `<line x1="${B.x0}" y1="${y}" x2="${B.x1}" y2="${y}" class="grid${w % 200 ? '' : ' maj'}"/>`; }
  const fwd = []; for (let w = 1500; w <= AC.maxTakeoff; w += 25) fwd.push(XY(fwdLimit(w), w).map(n1).join(','));
  const aft0 = XY(AC.aft, 1500), aft1 = XY(AC.aft, AC.maxTakeoff), top0 = XY(AC.fwdHigh, AC.maxTakeoff), k0 = XY(AC.fwdLow, 1500), k1 = XY(AC.fwdLow, AC.fwdLowW);
  const poly = [...fwd, aft1.map(n1).join(','), aft0.map(n1).join(',')].join(' ');
  const L = (cls, k, x, y, txt, a = 'start', extra = '') => `<text x="${n1(x)}" y="${n1(y)}" class="${cls}" text-anchor="${a}"${k ? ` data-n="${k}"` : ''}${extra}>${txt}</text>`;
  const SH = {
    aft: `<rect x="${aft1[0]}" y="${B.y0}" width="${B.x1 - aft1[0]}" height="${B.y1 - B.y0}" class="bad"/>`,
    fwd: `<polygon points="${B.x0},${B.y1} ${fwd.join(' ')} ${n1(top0[0])},${B.y0} ${B.x0},${B.y0}" class="bad"/>`,
    over: `<rect x="${B.x0}" y="${B.y0}" width="${B.x1 - B.x0}" height="${top0[1] - B.y0}" class="bad"/>`,
  };
  const SL = { aft: [(aft1[0] + B.x1) / 2, 170, 'middle'], fwd: [B.x0 + 8, 40, 'start'], over: [B.x0 + 8, 27, 'start'] };
  const ml = mode === 'cg' ? [XY(37.2, 2170), -50] : [XY(37.6, 2200), -57];
  body.innerHTML = `<svg class="fig" viewBox="22 -4 388 318"><rect x="${B.x0}" y="${B.y0}" width="${B.x1 - B.x0}" height="${B.y1 - B.y0}" class="plot"/>${g}
    ${(c.shade || []).map((s, i) => `<g data-sh="${i}">${SH[s.k]}${s.text ? L('badlab', '', SL[s.k][0], SL[s.k][1], '', SL[s.k][2]).replace('></text>', '>' + s.text.split('|').map((q, k) => `<tspan x="${n1(SL[s.k][0])}" dy="${k ? 14 : 0}">${esc(q)}</tspan>`).join('') + '</text>') : ''}</g>`).join('')}
    <polygon points="${poly}" class="env"/>
    <polyline points="${fwd.join(' ')}" class="lim" data-lim="fwd"/><line x1="${aft0[0]}" y1="${aft0[1]}" x2="${aft1[0]}" y2="${aft1[1]}" class="lim" data-lim="aft"/><line x1="${top0[0]}" y1="${top0[1]}" x2="${aft1[0]}" y2="${aft1[1]}" class="lim" data-lim="top"/>
    ${c.bareLimits ? '' : L('limlab', '', aft0[0] - 5, aft0[1] - 8, 'Aft limit', 'end', ' data-liml="aft"') + L('limlab', '', (top0[0] + aft1[0]) / 2 - 22, B.y0 - 5, 'Maximum weight', 'middle', ' data-liml="top"') + L('limlab', '', ml[0][0] - 7, ml[0][1] - 5, 'Forward limit', 'middle', ` transform="rotate(${ml[1]} ${n1(ml[0][0] - 7)} ${n1(ml[0][1] - 5)})" data-liml="fwd"`)}
    ${L('num', 'aft', aft0[0] + 5, aft0[1] - 8, '47.3')}${L('num', 'fwd0', k0[0] + 5, k0[1] - 8, '35.0')}${L('num', 'fwd1', top0[0] + 5, top0[1] + 15, '41.0')}
    ${L('num', 'w0', k1[0] + 6, k1[1] + 15, mode === 'cg' ? '1,950 lb' : '1,950')}${L('num', 'w1', aft1[0] + 4, B.y0 - 5, '2,550 lb')}
    <g class="dyn"></g>
    <text x="${(B.x0 + B.x1) / 2}" y="${B.y1 + 20}" class="axl" text-anchor="middle">${mode === 'moment' ? 'Moment ÷ 1,000 (lb-in)' : 'CG, inches aft of the datum'}</text>
    <text x="32" y="${(B.y0 + B.y1) / 2}" class="axl" text-anchor="middle" transform="rotate(-90 32 ${(B.y0 + B.y1) / 2})">Airplane weight (lb)</text></svg>`;
  const g8 = gate(body, c.show), dyn = body.querySelector('.dyn'), sh = [...body.querySelectorAll('[data-sh]')];
  const limEls = ['fwd', 'aft', 'top'].map((k) => [k, [...body.querySelectorAll(`[data-lim="${k}"],[data-liml="${k}"]`)]]);
  return (t) => {
    g8(t);
    sh.forEach((e, i) => { const s = span(c.shade[i].t); e.style.opacity = (t < s[0] ? 0 : vis(t, s[0], s[1])).toFixed(3); });
    const on = new Set(); for (const l of c.lim || []) { const s = span(l.t); if (t >= s[0] && (s[1] == null || t < s[1])) for (const k of [].concat(l.k)) on.add(k); }
    for (const [k, els] of limEls) els.forEach((e) => e.classList.toggle('emph', on.has(k)));
    let s = '';
    for (const p of c.pts || []) {
      const [a, b] = span(p.t); if (t < a) continue; const o = vis(t, a, b); if (o <= 0) continue;
      let cg = p.cg, w = p.w; const from = [cg, w];
      for (const q of p.path || []) { const k = ease(seg(t, q.t[0], q.t[1])); if (t >= q.t[0]) { cg = lerp(cg, q.cg ?? cg, k); w = lerp(w, q.w ?? w, k); } }
      const [x, y] = XY(cg, w), z = where(cg, Math.min(w, 1e9)); let q = '';
      if (p.trail && Math.hypot(cg - from[0], (w - from[1]) / 100) > 0.01) { const [fx, fy] = XY(...from); q += `<line x1="${n1(fx)}" y1="${n1(fy)}" x2="${n1(x)}" y2="${n1(y)}" class="trailp"/><circle cx="${n1(fx)}" cy="${n1(fy)}" r="5" fill="#fff" stroke="#8A949B" stroke-width="2"/>`; }
      if (p.plot) { const k = ease(seg(t, a, a + 0.9)); q += `<line x1="${B.x0}" y1="${n1(y)}" x2="${n1(lerp(B.x0, x, k))}" y2="${n1(y)}" class="guide"/><line x1="${n1(x)}" y1="${B.y1}" x2="${n1(x)}" y2="${n1(lerp(B.y1, y, k))}" class="guide"/>`; }
      if (z.inside) q += `<g class="pin"><circle cx="${n1(x)}" cy="${n1(y)}" r="7.5"/><path d="M${n1(x - 3.4)} ${n1(y + 0.2)} l2.4 2.6 l4.6 -5.2"/></g>`;
      else { const o1 = z.out.find((v) => v.k !== 'weight'); if (o1) { const bx = XY(o1.limit, w)[0]; q += `<line x1="${n1(x)}" y1="${n1(y)}" x2="${n1(bx)}" y2="${n1(y)}" class="gap"/>`; } else { const by = XY(cg, AC.maxTakeoff)[1]; q += `<line x1="${n1(x)}" y1="${n1(y)}" x2="${n1(x)}" y2="${n1(by)}" class="gap"/>`; }
        q += `<g class="pout"><path class="d" d="M${n1(x)} ${n1(y - 9)} l9 9 l-9 9 l-9 -9 z"/><path class="x" d="M${n1(x - 3.4)} ${n1(y - 3.4)} l6.8 6.8 M${n1(x + 3.4)} ${n1(y - 3.4)} l-6.8 6.8"/></g>`; }
      // keep: the name stays where the point started; an: the text's anchor
      const [nx, ny] = p.keep ? XY(...from) : [x, y], lx = nx + (p.dx ?? 13), ly = ny + (p.dy ?? -8), an = p.an || ((p.dx ?? 13) < 0 ? 'end' : 'start');
      if (p.name) q += `<text x="${n1(lx)}" y="${n1(ly)}" class="plb" text-anchor="${an}">${esc(p.name)}</text>`;
      for (const [i, m] of (p.nums || []).entries()) q += `<text x="${n1(lx)}" y="${n1(ly + 14 * (i + 1))}" class="plb n" text-anchor="${an}" opacity="${vis(t, m.t, m.out ?? null).toFixed(3)}">${esc(m.s)}</text>`;
      s += `<g opacity="${o.toFixed(3)}">${q}</g>`;
    }
    dyn.innerHTML = s;
  };
}

// ---------------------------------------------------------------- the page's other graphs, their numbers gated
function fig(c, body) {
  const MAKE = { lg: loadingGraphSVG, da: daChartSVG, climb: climbSVG };
  const st = c.states.map((s) => { const el = document.createElement('div'); el.style.cssText = 'position:absolute;inset:0'; el.innerHTML = MAKE[s.name](s.args || {}); body.appendChild(el); return { ...s, el }; });
  body.style.position = 'relative'; const vb = st[0].el.querySelector('svg').viewBox.baseVal; body.style.aspectRatio = `${vb.width} / ${vb.height}`;
  // every label with a digit waits for its time (a show entry whose m is in the label)
  const L = []; const used = new Set();
  for (const s of st) for (const tx of s.el.querySelectorAll('text')) { const txt = tx.textContent; const hits = (c.show || []).filter((h) => [].concat(h.m).some((m) => (h.exact ? txt.trim() === m : txt.includes(m)))); hits.forEach((h) => used.add(h)); if (/\d/.test(txt) || hits.length) L.push({ tx, t: hits.length ? Math.min(...hits.map((h) => h.t)) : null, txt }); }
  for (const h of c.show || []) if (!used.has(h)) throw new Error('no label with ' + h.m);
  for (const r of c.rename || []) for (const s of st) for (const tx of s.el.querySelectorAll('text')) if (tx.textContent.includes(r[0])) { tx.textContent = tx.textContent.replace(r[0], r[1]); const q = L.find((x) => x.tx === tx); if (q && !/\d/.test(tx.textContent)) q.t = -1; }
  return (t) => { let i = 0; st.forEach((s, k) => { if (t >= s.t) i = k; }); st.forEach((s, k) => { s.el.style.opacity = (k === i ? ease(seg(t, k ? s.t : -1, k ? s.t + 0.35 : 0)) : k === i - 1 ? 1 - ease(seg(t, st[i].t + 0.1, st[i].t + 0.35)) : 0).toFixed(3); });
    for (const x of L) x.tx.style.opacity = x.t == null ? 0 : ease(seg(t, x.t - 0.05, x.t + 0.25)).toFixed(3); };
}

// the little airplane of the two side views
const plane = (x, y, a) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})" class="pl"><path d="M-46 -10 L-40 -34 L-30 -34 L-22 -14 L26 -13 Q40 -11 44 -4 Q38 4 22 5 L-20 4 Z"/><rect x="-10" y="-27" width="34" height="6" rx="3"/><path d="M2 -21 L6 -13 M16 -21 L18 -12" stroke="#14181B" stroke-width="3"/><circle cx="-4" cy="10" r="6"/><circle cx="30" cy="10" r="5"/></g>`;

// ---------------------------------------------------------------- a takeoff or a landing on a runway, to scale along it
function run(c, body) {
  const W = 1600, runs = c.runs.map((r) => ({ ...r, p: perfOf({ ...(c.P || {}), ...(r.P || {}) }, r.load || c.load) })), P0 = runs[0].p.P, landing = P0.kind === 'landing';
  for (const r of runs) if (!r.p.ok) throw new Error('run: ' + r.p.msg);
  const max = Math.max(c.rwy || 0, c.treesAt || 0, ...runs.map((r) => Math.max(r.p.cor.total, c.margin ? r.p.withMargin : 0))) * 1.06, X = (ft) => 30 + (ft / max) * (W - 60 - (c.trees && !c.runs.some((r) => (r.P || c.P)?.kind === 'landing') ? 60 : 0)), ry = 104, rh = 62, gy = 386, hs = 1.6, end = c.rwy || c.treesAt ? X(c.rwy || c.treesAt) : W - 10;
  let g = `<rect x="${X(0)}" y="${ry}" width="${end - X(0)}" height="${rh}" class="rw ${P0.grass ? 'grass' : ''}"/>`;
  for (let f = 80; f < (c.rwy || max) - 200; f += 260) g += `<line x1="${X(f)}" y1="${ry + rh / 2}" x2="${X(f + 130)}" y2="${ry + rh / 2}" class="cl"/>`;
  g += `<line x1="10" y1="${gy}" x2="${W - 10}" y2="${gy}" class="gnd"/>`;
  // two runs: the first one's names go above the runway, the second one's below; nothing above it: no empty band
  const two = runs.some((r) => r.faint != null) && !landing, top = c.top ?? (c.rwy || (c.show || []).some((s) => [].concat(s.k).some((k) => /^marn/.test(k))) ? 0 : two ? 8 : 74);
  const tree = (x, y, h) => `<path class="tree" d="M${x} ${y} l${h * 0.3} ${-h} l${h * 0.3} ${h} z"/>`;
  const tx = landing ? X(0) - 34 : c.treesAt ? X(c.treesAt) : end;
  if (c.trees) g += tree(tx + 2, ry + rh, 60) + tree(tx + 22, ry + rh, 74) + tree(tx + 4, gy, 50 * hs) + tree(tx + 26, gy, 44 * hs);
  const nameAt = (x, y, nm, k, a, cls = '') => `<g class="mk ${cls}"><line x1="${x}" y1="${y[0]}" x2="${x}" y2="${y[1]}"/>`;
  body.innerHTML = `<svg class="fig run" viewBox="0 ${top} ${W} ${(c.h || 400) - top}">${g}<g class="dyn"></g>
    ${c.rwy ? `<text x="${end - 6}" y="${ry - 16}" text-anchor="end">Runway end <tspan data-n="end" class="nb" style="font-weight:850;fill:#BF3E00">${fmt(c.rwy)} ft</tspan></text>` : ''}</svg>`;
  const rw = body.querySelector('.rw'), dyn = body.querySelector('.dyn'), show = new Map((c.show || []).filter((s) => ![].concat(s.k).includes('end')).flatMap((s) => [].concat(s.k).map((k) => [k, s.t]))), ge = gate(body, (c.show || []).filter((s) => [].concat(s.k).includes('end')));
  return (t) => {
    ge(t); let s = ''; rw.classList.toggle('grass', !!P0.grass);
    runs.forEach((r, i) => {
      const [a, b] = r.t, o = r.out != null ? vis(t, a, r.out) : t >= a - 0.4 ? ease(seg(t, a - 0.4, a)) : 0; if (o <= 0) return;
      if (r.P && 'grass' in r.P && o > 0.5) rw.classList.toggle('grass', !!r.P.grass); // a run on another surface
      const { gr, total } = r.p.cor, faint = r.faint != null && t >= r.faint, k = faint ? ' faint' : '', K = (n) => (i ? n + i : n), sh = (n) => (show.has(K(n)) ? ease(seg(t, show.get(K(n)) - 0.05, show.get(K(n)) + 0.25)) : 0), ny = two && !i ? ry - 58 : ry + rh + 50, vy = two && !i ? ry - 24 : ry + rh + 86, l0 = two && !i ? ry - 86 : ry - 6, l1 = two && !i ? ry + rh + 6 : ry + rh + 22;
      let q = '', px, py, pa = 0;
      if (!landing) {
        // the two distances can sit close together: then the first name ends at its line instead of being centered on it
        const close = X(total) - 14 - 320 < X(gr) + 90, ga = close ? 'end' : 'middle', gx = X(gr) + (close ? 12 : 0);
        // the roll speeds up evenly from rest; past lift-off it keeps that speed over the ground
        const u = seg(t, a, b), tl = 2 * gr / (gr + total), d = u < tl ? gr * (u / tl) ** 2 : gr + (total - gr) * (u - tl) / (1 - tl), h = d <= gr ? 0 : 50 * ((d - gr) / (total - gr)) ** 1.35;
        q += `<rect x="${X(0)}" y="${ry + 20}" width="${(X(Math.min(d, gr)) - X(0)).toFixed(1)}" height="${rh - 40}" class="roll${k}"/>`;
        if (d > gr) { let pth = `M${X(gr).toFixed(1)} ${gy - 4}`; for (let m = 1; m <= 16; m++) { const dd = gr + (d - gr) * m / 16; pth += ` L${X(dd).toFixed(1)} ${(gy - 4 - 50 * hs * ((dd - gr) / (total - gr)) ** 1.35).toFixed(1)}`; } q += `<path d="${pth}" class="path${k}"/>`; }
        px = X(d); py = gy - 14 - h * hs; pa = d <= gr ? 0 : -7;
        if (d >= gr - 1) q += `<g class="mk ${faint ? 'faintmk' : ''}" opacity="${ease(seg(d, gr - 1, gr + (total - gr) * 0.12)).toFixed(3)}"><line x1="${X(gr)}" y1="${two && !i ? ry - 18 : l0}" x2="${X(gr)}" y2="${l1}"/><text x="${gx}" y="${two && !i ? ry - 28 : ny}" text-anchor="${ga}" class="nm">Ground roll</text><text x="${gx}" y="${vy}" text-anchor="${ga}" class="nb" opacity="${sh('gr').toFixed(3)}">${fmt(gr, 0)} ft</text></g>`;
        if (u >= 1) q += `<g class="mk ${faint ? 'faintmk' : ''} ${c.rwy && total > c.rwy ? 'bad' : ''}" opacity="${ease(seg(t, b, b + 0.3)).toFixed(3)}"><line x1="${X(total)}" y1="${two && !i ? l0 : ry - 4}" x2="${X(total)}" y2="${gy}"/><text x="${X(total) - 14}" y="${ny}" text-anchor="end" class="nm">Total to clear the trees</text><text x="${X(total) - 14}" y="${vy}" text-anchor="end" class="nb" opacity="${sh('tot').toFixed(3)}">${fmt(total, 0)} ft</text></g>`;
      } else {
        const air = total - gr, u = seg(t, a, b), ta = 2 * 0 + air / (air + 2 * gr), d = u < ta ? air * u / ta : air + gr * (1 - (1 - (u - ta) / (1 - ta)) ** 2), h = d < air ? 50 * (1 - d / air) : 0;
        q += `<path d="M${X(0)} ${gy - 4 - 50 * hs} L${X(Math.min(d, air)).toFixed(1)} ${(gy - 4 - h * hs).toFixed(1)}" class="path${k}"/>`;
        if (d > air) q += `<rect x="${X(air).toFixed(1)}" y="${ry + 20}" width="${(X(d) - X(air)).toFixed(1)}" height="${rh - 40}" class="roll${k}"/>`;
        px = X(d); py = gy - 14 - h * hs; pa = d < air ? 4 : 0;
        if (d >= air) q += `<g class="mk" opacity="${ease(seg(d, air, air + gr * 0.2)).toFixed(3)}"><line x1="${X(air)}" y1="${ry - 6}" x2="${X(air)}" y2="${ry + rh + 22}"/><text x="${X(air)}" y="${ry + rh + 50}" text-anchor="end" class="nm">Touchdown</text></g>`;
        if (u >= 1) q += `<g class="mk" opacity="${ease(seg(t, b, b + 0.3)).toFixed(3)}"><line x1="${X(total)}" y1="${ry - 14}" x2="${X(total)}" y2="${gy}"/><text x="${X(total) + 14}" y="${ry + rh + 50}" class="nm">Stops</text><text x="${X(total) + 14}" y="${ry + rh + 86}" class="nb" opacity="${sh('tot').toFixed(3)}">${fmt(total, 0)} ft total</text><text x="${(X(air) + X(total)) / 2}" y="${ry + rh + 86}" text-anchor="middle" class="nb" opacity="${sh('gr').toFixed(3)}">${fmt(gr, 0)} ft roll</text></g>`;
      }
      if (c.margin && show.has(K('mar')) && t >= show.get(K('mar')) - 0.05) { const e = ease(seg(t, show.get(K('mar')) - 0.05, show.get(K('mar')) + 0.7)), x0 = X(r.p.need), x1 = lerp(x0, X(r.p.withMargin), e); q += `<rect x="${x0}" y="${ry + 12}" width="${(x1 - x0).toFixed(1)}" height="${rh - 24}" class="mar"/>` + (show.has(K('marn')) ? `<g class="mk ${r.p.fits ? '' : 'bad'}"><text x="${x1 - 6}" y="${ry - 56}" text-anchor="end" class="nb" opacity="${sh('marn').toFixed(3)}">With the margin: ${fmt(r.p.withMargin, 0)} ft</text></g>` : ''); }
      if (show.has(K('left')) && c.rwy > total) q += `<g class="mk" opacity="${sh('left').toFixed(3)}"><text x="${X(total) + 14}" y="${ry + rh + 50}" class="nm">Left over</text><text x="${X(total) + 14}" y="${ry + rh + 86}" class="nb">${fmt(c.rwy - total, 0)} ft</text></g>`;
      if (!faint) q += plane(px, py, pa);
      s += `<g opacity="${o.toFixed(3)}">${q}</g>`;
    });
    dyn.innerHTML = s;
  };
}

// ---------------------------------------------------------------- climbs seen from the side: straight paths from lift-off
// xMax, yMax: the picture's size in the lines' own units (x and y each to scale). lines: [{ t: [a, b], k: height per unit
// of distance, x: how far it goes, name, nx: where the name sits, below, tone: 'b', num: { t, x, s }, hit: t (it meets the
// ridge) }]; ridge: { x, y, l, r, num: { t, s } }; trees: { x, h }; along: { t, x, s } a distance; level: t (both ends' heights)
function paths(c, body) {
  const W = 1200, H = c.h || 620, x0 = 46, x1 = W - 40, gy = H - 74, X = (x) => x0 + (x / c.xMax) * (x1 - x0), Y = (y) => gy - (y / c.yMax) * (gy - 40);
  const R = c.ridge, tr = c.trees; let g = '';
  if (R) g += `<path class="rdg" d="M${X(R.x - R.l)} ${gy} L${X(R.x - R.l * 0.42)} ${Y(R.y * 0.6)} L${X(R.x)} ${Y(R.y)} L${X(R.x + R.r * 0.45)} ${Y(R.y * 0.62)} L${X(R.x + R.r)} ${gy} Z"/><text x="${X(R.x)}" y="${gy - 62}" text-anchor="middle" class="in">Ridge</text>`;
  if (tr) for (const [d, h] of [[-0.16, 0.8], [0, 1], [0.17, 0.86]]) g += `<path class="tree" d="M${X(tr.x + d) - 26} ${gy} L${X(tr.x + d)} ${Y(tr.h * h)} L${X(tr.x + d) + 26} ${gy} Z"/>`;
  body.innerHTML = `<svg class="fig run pth" viewBox="0 0 ${W} ${H}">${g}<line x1="14" y1="${gy}" x2="${W - 14}" y2="${gy}" class="gnd"/><text x="${x0}" y="${H - 22}" class="ax">Distance over the ground</text>${c.note ? `<text x="${x1}" y="${H - 22}" text-anchor="end" class="ax">${esc(c.note)}</text>` : ''}<g class="dyn"></g></svg>`;
  const dyn = body.querySelector('.dyn'), on = (t, a) => ease(seg(t, a - 0.05, a + 0.3)).toFixed(3);
  return (t) => {
    let s = '';
    if (c.along && t >= c.along.t - 0.05) s += `<g opacity="${on(t, c.along.t)}" class="mk"><line x1="${X(0)}" y1="${gy + 18}" x2="${X(c.along.x)}" y2="${gy + 18}" class="dim"/><text x="${X(c.along.x) - 8}" y="${H - 22}" text-anchor="end" class="nb">${esc(c.along.s)}</text></g>`;
    if (R?.num && t >= R.num.t - 0.05) s += `<text x="${X(R.x)}" y="${gy - 24}" text-anchor="middle" class="in nbi" opacity="${on(t, R.num.t)}">${esc(R.num.s)}</text>`;
    c.lines.forEach((l, i) => {
      if (t < l.t[0] - 0.3) return;
      const o = ease(seg(t, l.t[0] - 0.3, l.t[0])), d = l.x * (0.02 + 0.98 * seg(t, l.t[0], l.t[1])), a = (Math.atan2(Y(0) - Y(l.k), X(1) - X(0)) * 180) / Math.PI, px = X(d), py = Y(l.k * d);
      s += `<g opacity="${o.toFixed(3)}"><line x1="${X(0)}" y1="${Y(0)}" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}" class="path ${l.tone || ''}"/>`;
      if (l.name) { const nx = X(l.nx), ny = Y(l.k * l.nx), q = ease(seg(d, l.nx * 1.18, l.nx * 1.18 + l.x * 0.06)); s += `<text transform="translate(${nx.toFixed(1)} ${(ny + (l.below ? 40 : -22)).toFixed(1)}) rotate(${(-a).toFixed(1)})" text-anchor="middle" class="pn ${l.tone || ''}" opacity="${q.toFixed(3)}">${esc(l.name)}</text>`; }
      if (l.num && t >= l.num.t - 0.05) { const nx = X(l.num.x), ny = Y(l.k * l.num.x); s += `<g opacity="${on(t, l.num.t)}"><circle cx="${nx}" cy="${ny}" r="9" class="dot ${l.tone || ''}"/><text x="${nx + (l.num.dx ?? 0)}" y="${ny + (l.num.dy ?? -24)}" text-anchor="${l.num.an || 'end'}" class="nb ${l.hit != null ? 'no' : ''}">${esc(l.num.s)}</text></g>`; }
      if (c.level != null && t >= c.level) s += `<line x1="${px}" y1="${py}" x2="${x1}" y2="${py}" class="lv ${l.tone || ''}" opacity="${on(t, c.level)}"/>`;
      if (l.hit != null && t >= l.hit) s += `<g transform="translate(${px.toFixed(1)} ${py.toFixed(1)})" opacity="${on(t, l.hit)}"><circle r="34" class="xr"/><path d="M-14 -14 L14 14 M14 -14 L-14 14" class="xx"/></g>`;
      else s += `<g transform="translate(${px.toFixed(1)} ${(py - 6).toFixed(1)}) scale(1.35)">${plane(0, -8, -a)}</g>`;
      s += '</g>';
    });
    dyn.innerHTML = s;
  };
}

// ---------------------------------------------------------------- arithmetic, terms, checks
function calc(c, body) {
  body.className += ' calc'; body.innerHTML = c.lines.map((l, i) => `<p class="${(c.sm || []).includes(i) ? 'sm' : ''}">${l.map((x) => `<span class="${x[2] || ''}">${esc(x[1])}</span>`).join('')}</p>`).join('');
  const el = [...body.querySelectorAll('p')].map((p) => [...p.children]);
  return (t) => c.lines.forEach((l, i) => l.forEach((x, k) => { const a = ease(seg(t, x[0] - 0.05, x[0] + 0.22)); el[i][k].style.opacity = a.toFixed(3); }));
}
function terms(c, body) {
  body.className += ' tms' + (c.solo ? ' solo' : '');
  body.innerHTML = c.items.map((x) => `<div class="tm"><b>${esc(x.head)}</b>${x.body ? `<p>${esc(x.body)}</p>` : ''}${x.num ? `<p class="num">${esc(x.num)}</p>` : ''}</div>`).join('');
  const el = [...body.children];
  return (t) => { let now = -1; c.items.forEach((x, i) => { if (t >= x.t) now = i; }); c.items.forEach((x, i) => {
    const o = c.solo ? vis(t, x.t, c.items[i + 1] ? c.items[i + 1].t : null, 0.35, 0.2) : vis(t, x.t, null); el[i].style.opacity = (t < x.t ? 0 : o).toFixed(3); el[i].style.transform = `translateY(${((1 - ease(seg(t, x.t, x.t + 0.35))) * 14).toFixed(1)}px)`; el[i].classList.toggle('seen', !c.solo && i !== now);
    const n = el[i].querySelector('.num'); if (n) n.style.opacity = ease(seg(t, x.tn ?? x.t, (x.tn ?? x.t) + 0.3)).toFixed(3); }); };
}
function checks(c, body) {
  body.className += ' cks';
  body.innerHTML = c.items.map((x) => `<div class="ck"><span class="m"></span><div><b>${esc(x.name)}</b>${x.body ? `<p>${esc(x.body)}</p>` : ''}${x.val ? `<p class="val">${esc(x.val)}</p>` : ''}</div></div>`).join('');
  const el = [...body.children];
  return (t) => c.items.forEach((x, i) => { el[i].style.opacity = ease(seg(t, x.t, x.t + 0.35)).toFixed(3); const d = x.vt != null && t >= x.vt; el[i].classList.toggle('ok', d && x.ok !== false); el[i].classList.toggle('no', d && x.ok === false); el[i].querySelector('.m').textContent = d ? (x.ok === false ? '✕' : '✓') : ''; const v = el[i].querySelector('.val'); if (v) v.style.opacity = ease(seg(t, x.valt ?? x.vt, (x.valt ?? x.vt) + 0.3)).toFixed(3); });
}

// ---------------------------------------------------------------- air: the same box, more or fewer particles
function air(c, body) {
  const bw = c.bw || 560, bh = c.bh || 420, gap = c.gap ?? 40; body.style.cssText = `display:flex;gap:${gap}px`;
  const boxes = c.boxes.map((b, i) => {
    const w = document.createElement('div'); w.style.cssText = 'flex:1 1 0;min-width:0'; w.innerHTML = `<canvas width="${bw}" height="${bh}" style="display:block;width:100%;box-sizing:border-box;border-radius:14px;border:4px solid #14181B;background:#EAF5FC"></canvas><p style="margin:.5em 0 0;font-weight:750;text-align:center">${esc(b.label || '')}</p>`; body.appendChild(w);
    let a = 9176 + i * 77; const R = () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; };
    const N = Math.max(b.n, ...(b.to || []).map((q) => q.n)), ps = Array.from({ length: N }, () => { const an = R() * 6.283, v = 0.75 + R() * 0.5; return [R() * (bw - 30), R() * (bh - 30), Math.cos(an) * v, Math.sin(an) * v]; });
    return { ...b, ps, el: w, lab: w.querySelector('p'), g: w.querySelector('canvas').getContext('2d') };
  });
  const fold = (x, L) => { const m = ((x % (2 * L)) + 2 * L) % (2 * L); return m > L ? 2 * L - m : m; };
  return (t) => boxes.forEach((b) => {
    if (b.t != null) b.el.style.opacity = ease(seg(t, b.t, b.t + 0.35)).toFixed(3); if (b.lt != null) b.lab.style.opacity = ease(seg(t, b.lt, b.lt + 0.3)).toFixed(3);
    let n = b.n, hot = b.hot || 0; for (const q of b.to || []) if (t >= q.t[0]) { const k = ease(seg(t, q.t[0], q.t[1])); n = lerp(n, q.n, k); hot = lerp(hot, q.hot ?? hot, k); }
    const g = b.g, sp = 55 + hot * 95; g.clearRect(0, 0, bw, bh); const bg = [lerp(226, 255, hot), lerp(241, 232, hot), lerp(251, 214, hot)].map(Math.round); g.fillStyle = `rgb(${bg})`; g.fillRect(0, 0, bw, bh);
    g.fillStyle = hot > 0.5 ? '#D9480F' : '#1D5FA8';
    b.ps.forEach((p, i) => { const al = Math.max(0, Math.min(1, n - i)); if (al <= 0) return; g.globalAlpha = al; g.beginPath(); g.arc(15 + fold(p[0] + p[2] * sp * t, bw - 30), 15 + fold(p[1] + p[3] * sp * t, bh - 30), 8, 0, 6.283); g.fill(); }); g.globalAlpha = 1;
  });
}

// ---------------------------------------------------------------- the seesaw: weight times distance on each side
// loads: [{ t, lb, arm (inches, minus left), name, tone, wt, at }] (wt, at: when the weight and the distance show); px: per inch
function lever(c, body) {
  const W = 1500, H = c.h || 560, cx = 750, cy = H - 170, px = c.px || 5.4, L = c.loads.map((x, i) => ({ i, ...x }));
  body.innerHTML = `<svg class="fig" viewBox="0 0 ${W} ${H}"><polygon points="${cx},${cy + 10} ${cx - 62},${cy + 116} ${cx + 62},${cy + 116}" fill="#14181B"/><line x1="90" y1="${cy + 116}" x2="${W - 90}" y2="${cy + 116}" stroke="#46525B" stroke-width="5"/>
    <g class="bd"><rect x="${cx - 670}" y="${cy - 16}" width="1340" height="26" rx="13" fill="#FF8244" stroke="#14181B" stroke-width="4"/>${L.map((x) => { const X = cx + x.arm * px, r = 44 + x.lb * 0.42; return `<g data-k="${x.i}"><rect x="${X - r}" y="${cy - 16 - r * 1.5}" width="${2 * r}" height="${r * 1.5}" rx="12" fill="${x.tone || '#1D5FA8'}" stroke="#14181B" stroke-width="4"/><text x="${X}" y="${cy - 16 - r * 0.75 + 14}" text-anchor="middle" style="font:850 42px Archivo;fill:#fff" data-w="1">${x.lb} lb</text>
      <line x1="${cx}" y1="${cy + 46}" x2="${X}" y2="${cy + 46}" stroke="#14181B" stroke-width="4" data-a="1"/><circle cx="${X}" cy="${cy + 46}" r="9" fill="#14181B" data-a="1"/><text x="${(cx + X) / 2 + (x.arm < 0 ? -30 : 30)}" y="${cy + 94}" text-anchor="middle" style="font:800 40px Archivo;fill:#BF3E00" data-a="1">${Math.abs(x.arm)} in</text></g>`; }).join('')}</g></svg>`;
  const bd = body.querySelector('.bd'), gs = [...body.querySelectorAll('[data-k]')], ev = [0, ...L.map((x) => x.t + 0.25)].sort((a, b) => a - b), target = (t) => Math.max(-7, Math.min(7, L.filter((x) => t >= x.t + 0.25).reduce((q, x) => q + x.lb * x.arm, 0) / 700));
  return (t) => {
    let a = 0; for (const e of ev) { if (t < e) break; a = lerp(a, target(e), ease(seg(t, e, e + 1))); } bd.setAttribute('transform', `rotate(${a.toFixed(3)} ${cx} ${cy})`);
    L.forEach((x, i) => { const o = ease(seg(t, x.t, x.t + 0.35)); gs[i].style.opacity = o.toFixed(3); gs[i].setAttribute('transform', `translate(0 ${(-(1 - o) * 60).toFixed(1)})`); for (const e of gs[i].querySelectorAll('[data-w]')) e.style.opacity = ease(seg(t, x.wt ?? x.t, (x.wt ?? x.t) + 0.25)).toFixed(3); for (const e of gs[i].querySelectorAll('[data-a]')) e.style.opacity = ease(seg(t, x.at ?? x.t, (x.at ?? x.t) + 0.25)).toFixed(3); });
  };
}

// ---------------------------------------------------------------- heights: the field, and where the airplane performs
function alt(c, body) {
  const W = 1000, H = c.h || 800, max = c.max || 9000, Y = (ft) => H - 60 - (ft / max) * (H - 130), TONE = { ink: '#14181B', blue: '#1565A8', hot: '#BF3E00' };
  const fy = Y(c.field), plane = (x, y, o) => `<g transform="translate(${x} ${y.toFixed(1)}) scale(2.1)" opacity="${o}"><path d="M-46 -10 L-40 -34 L-30 -34 L-22 -14 L26 -13 Q40 -11 44 -4 Q38 4 22 5 L-20 4 Z" fill="#fff" stroke="#14181B" stroke-width="3"/><rect x="-10" y="-27" width="34" height="6" rx="3" fill="#FF5E1A" stroke="#14181B" stroke-width="2"/><path d="M2 -21 L6 -13 M16 -21 L18 -12" stroke="#14181B" stroke-width="3"/><circle cx="-4" cy="10" r="6" fill="#14181B"/><circle cx="30" cy="10" r="5" fill="#14181B"/></g>`;
  body.innerHTML = `<svg class="fig" viewBox="0 0 ${W} ${H}"><rect x="0" y="0" width="${W}" height="${H}" rx="14" fill="#DDF0FB"/><path d="M0 ${H} L0 ${fy + 70} L60 ${fy + 34} L110 ${fy} L390 ${fy} L450 ${fy + 60} L540 ${(fy + H) / 2 + 20} L640 ${H - 44} L${W} ${H - 44} L${W} ${H} Z" fill="#7C9A5B" stroke="#14181B" stroke-width="4" stroke-linejoin="round"/><rect x="120" y="${fy - 3}" width="260" height="12" fill="#46525B"/><text x="${W - 16}" y="${H - 14}" text-anchor="end" style="font:750 30px Archivo;fill:#14181B">Sea level</text><g class="dyn"></g></svg>`;
  const dyn = body.querySelector('.dyn');
  return (t) => {
    let s = '';
    for (const m of c.marks) {
      if (t < m.t) continue; let ft = m.ft, dy = m.dy || 0; for (const q of m.to || []) { const k = ease(seg(t, q.t[0], q.t[1])); ft = lerp(ft, q.ft, k); dy = lerp(dy, q.dy ?? dy, k); }
      const o = ease(seg(t, m.t, m.t + 0.4)), y = Y(ft), col = TONE[m.tone || 'ink'], ly = y + dy, x1 = lerp(400, 560, o);
      s += `<g opacity="${o.toFixed(3)}"><line x1="110" y1="${y.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${col}" stroke-width="6" stroke-dasharray="${m.ghost ? '18 12' : 'none'}"/><line x1="${x1.toFixed(1)}" y1="${y.toFixed(1)}" x2="600" y2="${(ly - 8).toFixed(1)}" stroke="${col}" stroke-width="6"/>
        <text x="614" y="${ly.toFixed(1)}" style="font:800 38px Archivo;fill:${col}">${esc(m.name)}</text>${m.num ? `<text x="614" y="${(ly + 46).toFixed(1)}" style="font:850 46px Archivo;fill:${col}" opacity="${ease(seg(t, m.nt ?? m.t, (m.nt ?? m.t) + 0.3)).toFixed(3)}">${esc(m.num)}</text>` : ''}
        ${m.ghost ? plane(250, y - 34, (0.62 * o).toFixed(2)) + (fy - y > 190 ? `<path d="M250 ${fy - 100} L250 ${(y + 34).toFixed(1)} M232 ${(y + 58).toFixed(1)} L250 ${(y + 34).toFixed(1)} L268 ${(y + 58).toFixed(1)}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` : '') : ''}</g>`;
    }
    dyn.innerHTML = plane(250, fy - 34, 1) + s;
  };
}

export const CARDS = { alt, ws, table, cond, env, fig, run, paths, calc, terms, checks, air, lever };
