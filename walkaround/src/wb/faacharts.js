// The two charts of the FAA's test book that Section 5's skill "The FAA's wind and cruise charts" and its videos teach, drawn
// again so that every line can be lit: the crosswind component graph (Figure 36) and the cruise power setting table (Figure 35)
// of the Airman Knowledge Testing Supplement FAA-CT-8080-2H. The table's numbers are the FAA's, copied from the text of the PDF.

// ---------------------------------------------------------------- Figure 35
const C = (s) => s.trim().split('\n').map((l) => l.trim().split(/\s+/).map(Number));
export const POW = {
  alt: [0, 2000, 4000, 6000, 8000, 10000, 12000, 14000, 16000],
  title: 'Cruise power settings', sub: '65% Maximum continuous power (or full throttle 2,800 pounds)',
  cols: [['IOAT', '°F'], ['IOAT', '°C'], ['Engine speed', 'RPM'], ['MAN. press', 'IN HG'], ['Fuel flow per engine', 'PSI'], ['Fuel flow per engine', 'GPH'], ['TAS', 'KTS'], ['TAS', 'MPH']],
  notes: ['Full throttle manifold pressure settings are approximate.', 'Shaded area represents operation with full throttle.'],
  // full: the first row of the shaded (full throttle) area
  blocks: {
    cold: { name: 'ISA −20 °C (−36 °F)', full: 6, rows: C(`27 -3 2450 20.7 6.6 11.5 147 169
      19 -7 2450 20.4 6.6 11.5 149 171
      12 -11 2450 20.1 6.6 11.5 152 175
      5 -15 2450 19.8 6.6 11.5 155 178
      -2 -19 2450 19.5 6.6 11.5 157 181
      -8 -22 2450 19.2 6.6 11.5 160 184
      -15 -26 2450 18.8 6.4 11.5 162 186
      -22 -30 2450 17.4 5.8 10.5 159 183
      -29 -34 2450 16.1 5.3 9.7 156 180`) },
    std: { name: 'Standard day (ISA)', full: 6, rows: C(`63 17 2450 21.2 6.6 11.5 150 173
      55 13 2450 21.0 6.6 11.5 153 176
      48 9 2450 20.7 6.6 11.5 156 180
      41 5 2450 20.4 6.6 11.5 158 182
      36 2 2450 20.2 6.6 11.5 161 185
      28 -2 2450 19.9 6.6 11.5 163 188
      21 -6 2450 18.8 6.1 10.9 163 188
      14 -10 2450 17.4 5.6 10.1 160 184
      7 -14 2450 16.1 5.1 9.4 156 180`) },
    hot: { name: 'ISA +20 °C (+36 °F)', full: 5, rows: C(`99 37 2450 21.8 6.6 11.5 153 176
      91 33 2450 21.5 6.6 11.5 156 180
      84 29 2450 21.3 6.6 11.5 159 183
      79 26 2450 21.0 6.6 11.5 161 185
      72 22 2450 20.8 6.6 11.5 164 189
      64 18 2450 20.3 6.5 11.4 166 191
      57 14 2450 18.8 5.9 10.6 163 188
      50 10 2450 17.4 5.4 9.8 160 184
      43 6 2450 16.1 4.9 9.1 155 178`) },
  },
};
export const powCell = (block, i, j) => { const v = POW.blocks[block].rows[i][j]; return (j === 2 ? v.toLocaleString('en-US') : [3, 4, 5].includes(j) ? v.toFixed(1) : String(v)).replace('-', '−'); };
export const powAlt = (i) => (POW.alt[i] ? POW.alt[i].toLocaleString('en-US') : 'SL');

/** the table as HTML. blocks: which of cold, std, hot; attr(kind, block, i, j): extra attributes of a cell ('alt' or 'cell') */
export function powTable({ blocks = ['cold', 'std', 'hot'], attr = () => '' } = {}) {
  const n = blocks.length, gap = '<td class="gap"></td>', each = (f) => blocks.map((b, k) => (k ? gap : '') + f(b)).join('');
  return `<table class="pow"><thead>
    <tr class="ph"><th rowspan="2" class="pa">Press<br>ALT.</th>${each((b) => `<th colspan="8" class="isa" data-b="${b}">${POW.blocks[b].name}</th>`)}</tr>
    <tr class="pq">${each((b) => `<th colspan="2" data-b="${b}">IOAT</th><th data-b="${b}">Engine<br>speed</th><th data-b="${b}">MAN.<br>press</th><th colspan="2" data-b="${b}">Fuel flow<br>per engine</th><th colspan="2" data-b="${b}">TAS</th>`)}</tr>
    <tr class="pu"><th>Feet</th>${each((b) => POW.cols.map((c, j) => `<th data-b="${b}" data-u="${j}">${c[1]}</th>`).join(''))}</tr></thead><tbody>
    ${POW.alt.map((a, i) => `<tr data-i="${i}"><th class="al" ${attr('alt', null, i)}>${powAlt(i)}</th>${each((b) => POW.cols.map((c, j) => `<td data-b="${b}" class="${i >= POW.blocks[b].full ? 'full' : ''}" ${attr('cell', b, i, j)}>${powCell(b, i, j)}</td>`).join(''))}</tr>`).join('')}</tbody></table>${n === 3 ? '' : ''}`;
}

// ---------------------------------------------------------------- Figure 36
export const XW = { w: 930, h: 850, ox: 118, oy: 742, u: 9.75 };
const R = Math.PI / 180, r1 = (v) => +v.toFixed(1);
/** a wind of kt knots, ang degrees off the runway: its place on the graph */
export const xwAt = (kt, ang) => [XW.ox + kt * Math.sin(ang * R) * XW.u, XW.oy - kt * Math.cos(ang * R) * XW.u];
export const xwParts = (kt, ang) => ({ cross: kt * Math.sin(ang * R), head: kt * Math.cos(ang * R) });
export const xwArc = (kt, a0 = 0, a1 = 90) => { const p = xwAt(kt, a0), q = xwAt(kt, a1), r = r1(kt * XW.u); return `M${r1(p[0])} ${r1(p[1])} A${r} ${r} 0 0 1 ${r1(q[0])} ${r1(q[1])}`; };

/** the graph: four layers (angle lines, speed curves, the bottom edge, the left edge) that can be lit one by one, and an empty layer .xs for the answer */
export function xwSVG({ cls = '', label = 'The crosswind component graph' } = {}) {
  const { w, h, ox, oy, u } = XW, L = [];
  let grid = ''; for (let k = 0; k <= 80; k += 2) { const x = r1(ox + k * u), y = r1(oy - k * u), m = k % 10 === 0; if (x <= w - 12) grid += `<path class="${m ? 'gm' : 'gs'}" d="M${x} 14V${oy + 40}"/>`; if (y >= 14) grid += `<path class="${m ? 'gm' : 'gs'}" d="M${ox - 40} ${y}H${w - 12}"/>`; }
  for (let a = 5; a < 90; a += 5) { const e = xwAt(a % 10 ? 65 : 67.5, a); L.push(`<path class="ray" data-a="${a}" d="M${ox} ${oy}L${r1(e[0])} ${r1(e[1])}"/>`); }
  const tags = []; for (let a = 0; a <= 90; a += 10) { const e = xwAt(70.3, a); tags.push(`<g class="tag" data-a="${a}" transform="translate(${r1(e[0])} ${r1(e[1])})"><rect x="-27" y="-18" width="54" height="36" rx="7"/><text y="9">${a}°</text></g>`); }
  const arcs = [10, 20, 30, 40, 50, 60].map((k) => `<path class="arc" data-k="${k}" d="${xwArc(k)}"/>`).join(''), num = [10, 20, 30, 40, 50, 60];
  const wv = xwAt(62.2, 33);
  return `<svg class="xwg ${cls}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"><rect class="pp" x="${ox - 40}" y="14" width="${w - 12 - ox + 40}" height="${oy + 26}"/><g class="grid">${grid}</g>
    <g class="ly" data-l="arc">${arcs}<text class="wv" transform="translate(${r1(wv[0])} ${r1(wv[1])}) rotate(33)">Wind velocity</text></g>
    <g class="ly" data-l="ang"><path class="ray" data-a="0" d="M${ox} ${oy}V${r1(oy - 68 * u)}"/><path class="ray" data-a="90" d="M${ox} ${oy}H${r1(ox + 68 * u)}"/>${L.join('')}${tags.join('')}</g>
    <path class="ax" d="M${ox} ${r1(oy - 68 * u)}V${oy}H${r1(ox + 68 * u)}"/>
    <g class="ly" data-l="left">${[0, ...num].map((k) => `<text class="nl" x="${ox - 14}" y="${r1(oy - k * u + 9)}">${k}</text>`).join('')}<text class="at" transform="translate(${ox - 92} ${r1(oy - 32 * u)}) rotate(-90)">Headwind component</text><path class="edge" d="M${ox} ${r1(oy - 62 * u)}V${oy}"/></g>
    <g class="ly" data-l="bot">${num.map((k) => `<text class="nb" x="${r1(ox + k * u)}" y="${oy + 34}">${k}</text>`).join('')}<text class="at" x="${r1(ox + 32 * u)}" y="${oy + 82}">Crosswind component</text><path class="edge" d="M${ox} ${oy}H${r1(ox + 62 * u)}"/></g>
    <g class="xs"></g></svg>`;
}
/** the way to the answer, part by part (k from 0 to 1): the angle line out, the dot, down to the crosswind, left to the headwind.
 *  back: the other way round, from the crosswind up to the line, then the curve is the answer */
export function xwWay({ kt, ang, ray = 1, arc = 0, dot = 1, down = 1, left = 1, nDown = 1, nLeft = 1, nArc = 0, back = false, tDown, tLeft, tArc }) {
  const p = xwAt(kt, ang), { ox, oy } = XW, c = xwParts(kt, ang), o = []; let s;
  const pill = (x, y, t, cls, k, w = 78) => k > 0 ? `<g class="xp ${cls}" opacity="${k.toFixed(3)}" transform="translate(${r1(x)} ${r1(y)})"><rect x="${-w / 2}" y="-25" width="${w}" height="50" rx="10"/><text y="13">${t}</text></g>` : '';
  if (arc > 0) o.push(`<path class="xa" opacity="${arc.toFixed(3)}" d="${xwArc(kt)}"/>`);
  const full = xwAt(back ? kt : kt, ang); if (ray > 0) o.push(`<path class="xr" d="M${ox} ${oy}L${r1(ox + (full[0] - ox) * ray)} ${r1(oy + (full[1] - oy) * ray)}"/>`);
  if (left > 0) o.push(`<path class="xl" d="M${r1(p[0])} ${r1(p[1])}H${r1(p[0] + (ox - p[0]) * left)}"/>`);
  if (down > 0) o.push(back ? `<path class="xd" d="M${r1(p[0])} ${oy}V${r1(oy + (p[1] - oy) * down)}"/>` : `<path class="xd" d="M${r1(p[0])} ${r1(p[1])}V${r1(p[1] + (oy - p[1]) * down)}"/>`);
  if (dot > 0) o.push(`<circle class="xo" cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r1(13 * dot)}"/>`);
  o.push(pill(p[0], oy + 27, tDown ?? Math.round(c.cross), 'd', nDown), pill(ox - 44, p[1], tLeft ?? Math.round(c.head), 'l', nLeft, 74));
  if (nArc > 0) { s = xwAt(kt, Math.max(6, ang - 17)); o.push(pill(s[0], s[1], tArc ?? `${kt} kt`, 'a', nArc, 118)); }
  return o.join('');
}
export const XWCSS = `
.xwg{display:block;width:100%;height:auto;font-family:"Archivo",system-ui,sans-serif}
.xwg .pp{fill:#EAF6FC /*dark:keep*/}.xwg .gs{stroke:#CDE7F4 /*dark:keep*/;stroke-width:1;fill:none}.xwg .gm{stroke:#9CD0E8 /*dark:keep*/;stroke-width:1.6;fill:none}
.xwg .ray{stroke:#14181B /*dark:keep*/;stroke-width:2.2;fill:none}.xwg .arc{stroke:#14181B /*dark:keep*/;stroke-width:3;fill:none}.xwg .ax{stroke:#14181B /*dark:keep*/;stroke-width:4;fill:none}
.xwg .tag rect{fill:#14181B /*dark:keep*/}.xwg .tag text{fill:#fff /*dark:keep*/;font-weight:700;font-size:25px;text-anchor:middle}
.xwg .nl,.xwg .nb{fill:#0E5A9C /*dark:keep*/;font-weight:750;font-size:27px}.xwg .nl{text-anchor:end}.xwg .nb,.xwg .at,.xwg .wv{text-anchor:middle}
.xwg .at{fill:#0E5A9C /*dark:keep*/;font-weight:750;font-size:28px}.xwg .wv{fill:#14181B /*dark:keep*/;font-weight:700;font-size:24px}
.xwg .edge{stroke:none;fill:none}
.xwg .xr{stroke:#14181B /*dark:keep*/;stroke-width:9;stroke-linecap:round;fill:none}.xwg .xa{stroke:#14181B /*dark:keep*/;stroke-width:8;stroke-dasharray:20 11;fill:none}
.xwg .xd{stroke:#FF5E1A /*dark:keep*/;stroke-width:9;stroke-linecap:round;fill:none}.xwg .xl{stroke:#1D5FA8 /*dark:keep*/;stroke-width:9;stroke-linecap:round;fill:none}
.xwg .xo{fill:#14181B /*dark:keep*/;stroke:#fff /*dark:keep*/;stroke-width:4}
.xwg .xp text{font-weight:800;font-size:36px;text-anchor:middle;fill:#fff /*dark:keep*/}.xwg .xp.d rect{fill:#D84300 /*dark:keep*/}.xwg .xp.l rect{fill:#1D5FA8 /*dark:keep*/}.xwg .xp.a rect{fill:#14181B /*dark:keep*/}
.xwg .ly.now .ray{stroke:#D84300 /*dark:keep*/;stroke-width:4}.xwg .ly.now .tag rect{fill:#D84300 /*dark:keep*/}.xwg .ly.now .arc{stroke:#D84300 /*dark:keep*/;stroke-width:7}.xwg .ly.now .wv{fill:#D84300 /*dark:keep*/}
.xwg .ly.now .nl,.xwg .ly.now .nb,.xwg .ly.now .at{fill:#D84300 /*dark:keep*/}.xwg .ly.now .edge{stroke:#D84300 /*dark:keep*/;stroke-width:12}
.pow{border-collapse:separate;border-spacing:0;font-variant-numeric:tabular-nums;font-family:"Archivo",system-ui,sans-serif;color:#14181B /*dark:keep*/;width:100%}
.pow th,.pow td{padding:.24em .3em;text-align:right;border-right:2px solid #E9B24B /*dark:keep*/;font-weight:550;white-space:nowrap}
.pow td{background:#DCE1F3 /*dark:keep*/}.pow td.full{background:#A9ADB6 /*dark:keep*/}.pow td.gap{background:none;border:0;padding:0 .18em;min-width:.36em}
.pow thead th{text-align:center;line-height:1.08}.pow .ph .isa{background:#F9C9DC /*dark:keep*/;font-weight:750;padding:.4em}.pow .pa{background:#FBE9A6 /*dark:keep*/}
.pow .pq th{background:#F2F7FC /*dark:keep*/;font-weight:600}.pow .pu th{background:#D9C67C /*dark:keep*/;font-weight:650}
.pow .al{background:#EEF1FA /*dark:keep*/;font-weight:750;border-left:2px solid #E9B24B /*dark:keep*/}.pow .ph th,.pow .pa{border-top:2px solid #E9B24B /*dark:keep*/}.pow .pa{border-left:2px solid #E9B24B /*dark:keep*/}.pow .pu th:first-child{border-left:2px solid #E9B24B /*dark:keep*/}
.pow tbody tr:last-child>*{border-bottom:2px solid #E9B24B /*dark:keep*/}.pow tbody tr:last-child .gap{border:0}
`;
