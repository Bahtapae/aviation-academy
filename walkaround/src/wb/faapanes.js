// The figures of Section 5's skill "The FAA's wind and cruise charts": the runway and the wind from above (rose), the crosswind
// chart (Figure 36) and the cruise power table (Figure 35). A step's setup says what they show:
//   xw:  { rwys: ['17'], from, kt, i: which runway the chart is read for, unk: 'kt' (the speed is the question), back: read from the bottom edge up }
//   pow: { b: 'cold' | 'std' | 'hot', rows: [..], cols: [..] }
// x.hide.trace hides the answer; W.emphList (a worked example, line by line) brings it back part by part.
import { POW, powTable, xwSVG, xwWay, xwParts } from './faacharts.js';

const R = Math.PI / 180, r1 = (v) => +v.toFixed(1), whole = (v) => Math.round(v + 1e-6); // 12.5 knots reads as 13, as in the FAA's example
export const deg3 = (h) => String(((h % 360) + 360) % 360 || 360).padStart(3, '0');
export const rwyHdg = (name) => +name * 10;
/** from one direction to another, the short way, with a sign (clockwise is plus) */
export const turn = (a, b) => ((((b - a) % 360) + 540) % 360) - 180;
export const offRunway = (name, from) => Math.abs(turn(rwyHdg(name), from));
const AKTS = '<a href="https://www.faa.gov/sites/faa.gov/files/training_testing/testing/supplements/sport_rec_private_akts.pdf" target="_blank" rel="noopener">the FAA’s test book</a>';

// which parts of the reading are shown: everything, nothing, or the lines of the example that were clicked
function parts(x, all) {
  const L = x.W.emphList; if (!x.hide.trace) return new Set(all);
  return new Set((L || []).filter((e) => all.some((a) => e.startsWith(a))));
}
const XW_ALL = ['xw:ang', 'xw:arc', 'xw:down', 'xw:left'];

// ---------------------------------------------------------------- the runway and the wind from above
const PLANE = 'M0-37C4-37 6-31 6-24L6-15 48-13Q51-6 47-1L6 0 3.5 24 16 28 16 34 0 35-16 34-16 28-3.5 24-6 0-47-1Q-51-6-48-13L-6-15-6-24C-6-31-4-37 0-37Z';
export function roseHTML(x) {
  const q = x.W.XW; if (!q) return '';
  const S = 640, m = S / 2, RR = 236, len = 118, P = (a, r) => [r1(m + r * Math.sin(a * R)), r1(m - r * Math.cos(a * R))], i = q.i || 0, name = q.rwys[i], hdg = rwyHdg(name), many = q.rwys.length > 1;
  const show = parts(x, XW_ALL).has('xw:ang'), d = turn(hdg, q.from), ang = Math.abs(d);
  let s = `<circle class="rr" cx="${m}" cy="${m}" r="${RR}"/><g class="rt">`;
  for (let a = 0; a < 360; a += 10) s += `<path d="M${P(a, RR)}L${P(a, RR - (a % 30 ? 11 : 20))}"/>`;
  s += '</g><g class="rl">'; for (let a = 30; a <= 360; a += 30) { const p = P(a, RR + 33); s += `<text x="${p[0]}" y="${p[1] + 9}">${deg3(a)}</text>`; } s += '</g>';
  if (show && ang > 0 && ang < 180) { const p = P(hdg, 188), e = P(hdg + d, 188), t = ang < 50 ? P(hdg - Math.sign(d) * 14, 166) : P(hdg + d / 2, 146); s += `<path class="ra" d="M${m} ${m}L${p}A188 188 0 0 ${d > 0 ? 1 : 0} ${e}Z"/><path class="rd" d="M${P(hdg, len)}L${P(hdg, RR)}"/>`; s += ang >= 20 ? `<text class="rn" x="${t[0]}" y="${t[1] + 13}">${ang}°</text>` : ''; }
  q.rwys.map((n, k) => [n, k]).sort((a, b) => (a[1] === i) - (b[1] === i)).forEach(([n, k]) => { s += `<g class="rw${many && k !== i ? ' dim' : ''}" transform="translate(${m} ${m}) rotate(${rwyHdg(n)})"><rect x="-23" y="${-len}" width="46" height="${2 * len}" rx="3"/><path d="M0 ${-len + 14}V${len - 52}"/><text y="${len - 14}">${n}</text></g>`; });
  s += `<g transform="translate(${P(hdg + 180, len + 48)}) rotate(${hdg}) scale(.92)"><path class="pl" d="${PLANE}"/></g>`;
  { const a = P(q.from, RR - 4), b = P(q.from, 128), u = [Math.sin(q.from * R), -Math.cos(q.from * R)], n = [-u[1], u[0]], h = [r1(b[0] + u[0] * 40), r1(b[1] + u[1] * 40)];
    s += `<path class="qh" d="M${a}L${h}"/><path class="qa" d="M${a}L${h}"/><path class="qt" d="M${b}L${r1(h[0] + n[0] * 24)} ${r1(h[1] + n[1] * 24)}L${r1(h[0] - n[0] * 24)} ${r1(h[1] - n[1] * 24)}Z"/>`; }
  const pick = many ? `<div class="powday seg on" role="group" aria-label="The runway on the chart">${q.rwys.map((n, k) => `<button type="button" data-xwrwy="${k}" aria-pressed="${k === i}">Runway ${n}</button>`).join('')}</div>` : '';
  return `${pick}<svg class="fig rs" viewBox="0 0 ${S} ${S}" role="img" aria-label="Runway ${name} and the wind from ${deg3(q.from)}, seen from above, north up">${s}</svg>
    <p class="pnote">Runway ${name} points to ${deg3(hdg)}. The wind is from ${deg3(q.from)}${q.unk === 'kt' ? '' : ` at ${q.kt} knots`}.${show ? ` <b>They are ${ang} degrees apart.</b>` : ''}</p>`;
}

// ---------------------------------------------------------------- the crosswind chart
export function xwHTML(x) {
  const q = x.W.XW; if (!q) return '';
  const name = q.rwys[q.i || 0], ang = offRunway(name, q.from), on = parts(x, XW_ALL), lit = on.size > 0, behind = ang > 90, c = xwParts(q.kt, ang), full = q.unk === 'kt' && !x.hide.trace;
  let svg = xwSVG({ cls: 'fig', label: 'The crosswind chart: straight lines for the angle, curves for the wind speed, the crosswind along the bottom, the headwind along the left side' });
  if (lit && !behind) {
    const arc = on.has('xw:arc');
    if (on.has('xw:ang')) svg = svg.replace(`class="tag" data-a="${ang}"`, `class="tag sel" data-a="${ang}"`);
    if (arc && q.kt % 10 === 0) svg = svg.replace(`class="arc" data-k="${q.kt}"`, `class="arc sel" data-k="${q.kt}"`);
    svg = svg.replace('<g class="xs"></g>', `<g class="xs">${xwWay({ kt: q.kt, ang, back: q.back, ray: on.has('xw:ang') ? 1 : 0, arc: arc && q.kt % 10 ? 1 : 0, dot: arc ? 1 : 0, down: on.has('xw:down') ? 1 : 0, left: on.has('xw:left') && !q.back ? 1 : 0, nDown: on.has('xw:down') ? 1 : 0, nLeft: on.has('xw:left') && !q.back ? 1 : 0, nArc: full ? 1 : 0, tDown: whole(c.cross), tLeft: whole(c.head) })}</g>`);
  }
  let say = '';
  if (behind) say = '<p class="warnline">More than 90 degrees: the wind comes from behind. Use the other end of the runway.</p>';
  else if (on.has('xw:down')) say = `<p class="pnote"><b>Crosswind: about ${whole(c.cross)} knots.</b>${on.has('xw:left') && !q.back ? ` <b>Headwind: about ${whole(c.head)} knots.</b>` : ''}</p>`;
  return `${svg}${say}<p class="pnote">Redrawn from ${AKTS}, Figure 36.</p>`;
}

// ---------------------------------------------------------------- the cruise power table
const DAYS = [['cold', 'Cold day'], ['std', 'Standard day'], ['hot', 'Hot day']];
export function powHTML(x) {
  const q = x.W.POW; if (!q) return '';
  const L = (x.hide.trace ? x.W.emphList || [] : []).filter((e) => e.startsWith('pow:')).map((e) => { const [k, ...v] = e.slice(4).split(','); return { k, b: v[0], i: +v[1], j: +v[2] }; });
  if (!x.hide.trace && q.b) { L.push({ k: 'b', b: q.b }); for (const i of q.rows || []) { L.push({ k: 'r', b: q.b, i }); for (const j of q.cols || []) L.push({ k: 'c', b: q.b, i, j }); } }
  const day = x.W.powB || L[0]?.b || 'std';
  let t = powTable({ attr: (kind, b, i, j) => {
    if (kind === 'alt') return L.some((e) => e.k !== 'b' && e.i === i) ? 'data-u="r"' : '';
    return L.some((e) => e.k === 'c' && e.b === b && e.i === i && e.j === j) ? 'data-u="c"' : L.some((e) => e.k === 'r' && e.b === b && e.i === i) ? 'data-u="r"' : '';
  } });
  for (const e of L) if (e.k === 'b') t = t.replace(`class="isa" data-b="${e.b}"`, `class="isa now" data-b="${e.b}"`);
  return `<div class="powp" data-day="${day}"><div class="powday seg" role="group" aria-label="The day">${DAYS.map(([b, n]) => `<button type="button" data-powb="${b}" aria-pressed="${b === day}">${n}</button>`).join('')}</div>
    <div class="powt"><p class="powh"><b>${POW.title}</b> <span>${POW.sub}</span></p>${t}</div>
    <p class="pnote">Gray: full throttle. IOAT is the temperature on your gauge. From ${AKTS}, Figure 35.</p></div>`;
}

export const FAAPCSS = `
#dock.one{grid-template-columns:minmax(0,1fr)}
.rs{display:block;margin:0 auto;font-family:"Archivo",system-ui,sans-serif}.xwg.fig,.rs.fig{max-height:calc(100% - 44px);min-height:200px;background:#fff /*dark:keep*/;border-radius:8px}.powday.on+.rs.fig{max-height:calc(100% - 88px)}
.rs .rr{fill:#E9F5E4 /*dark:keep*/;stroke:#14181B /*dark:keep*/;stroke-width:4}.rs .rt path{stroke:#14181B /*dark:keep*/;stroke-width:3}.rs .rl text{font-size:27px;font-weight:700;text-anchor:middle;fill:#14181B /*dark:keep*/}
.rs .rw rect{fill:#3C444B /*dark:keep*/;stroke:#fff /*dark:keep*/;stroke-width:3}.rs .rw path{stroke:#fff /*dark:keep*/;stroke-width:4;stroke-dasharray:17 12}.rs .rw text{fill:#fff /*dark:keep*/;font-weight:800;font-size:31px;text-anchor:middle}.rs .rw.dim{opacity:.38}
.rs .ra{fill:#FFC2A3 /*dark:keep*/;stroke:#D84300 /*dark:keep*/;stroke-width:3}.rs .rn{font-weight:850;font-size:40px;text-anchor:middle;fill:#14181B /*dark:keep*/}
.rs .rd{stroke:#3C444B /*dark:keep*/;stroke-width:5;stroke-dasharray:4 11;stroke-linecap:round;fill:none}
.rs .pl{fill:#fff /*dark:keep*/;stroke:#14181B /*dark:keep*/;stroke-width:3.5;stroke-linejoin:round}
.rs .qh{stroke:#fff /*dark:keep*/;stroke-width:27}.rs .qa{stroke:#14181B /*dark:keep*/;stroke-width:17}.rs .qt{fill:#14181B /*dark:keep*/;stroke:#fff /*dark:keep*/;stroke-width:4;stroke-linejoin:round}
.xwg .tag.sel rect{fill:#D84300 /*dark:keep*/}.xwg .arc.sel{stroke-width:7}
.powp{container-type:inline-size}.powt{overflow-x:auto}.powday{display:none;margin:0 0 8px}.powday.on{display:flex}
.powh{background:#EDB74B /*dark:keep*/;color:#14181B /*dark:keep*/;border-radius:6px;text-align:center;padding:4px 8px;margin:0 0 6px;font-size:12px}
.powt .pow{font-size:clamp(10.5px,1.33cqw,16px)}
.pow td[data-u=r],.pow th[data-u=r]{background:#FFD9C4 /*dark:keep*/}.pow td[data-u=c]{background:#FF8A55 /*dark:keep*/;font-weight:850;box-shadow:inset 0 0 0 2px #D84300 /*dark:keep*/}.pow .ph .isa.now{background:#FF8A55 /*dark:keep*/}
@media (max-width:760px){.rs.fig,.powday.on+.rs.fig{max-height:270px}.xwg.fig{max-height:none}}
@container (max-width:800px){.powday{display:flex}.powt .pow{font-size:clamp(10.5px,3.35cqw,12.5px)}.powt .powh{display:none}.pow .gap,.powp[data-day=cold] .pow [data-b]:not([data-b=cold]),.powp[data-day=std] .pow [data-b]:not([data-b=std]),.powp[data-day=hot] .pow [data-b]:not([data-b=hot]){display:none}}
`;
