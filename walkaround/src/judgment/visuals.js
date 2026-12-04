// The pictures for the Study lessons. Each returns markup for one figure. Static figures are SVG with a text
// alternative; figures the student clicks are built from real buttons so they work with a keyboard and a screen reader.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const INK = '#18232B', BLUE = '#1D5FA8', MUTE = '#5A666E', LINE = '#C9D2D8';
const svg = (w, h, alt, inner) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(alt)}" xmlns="http://www.w3.org/2000/svg" font-family="inherit">${inner}</svg>`;
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 12}" font-weight="${o.bold ? 700 : 400}" fill="${o.fill || INK}" text-anchor="${o.anchor || 'start'}"${o.rot ? ` transform="rotate(${o.rot} ${x} ${y})"` : ''}>${esc(s)}</text>`;

// risk matrix: risk rises toward the top right. Only the cells the handbook text states outright are named.
function matrix(v, state) {
  const L = ['Improbable', 'Remote', 'Occasional', 'Probable'], S = ['Negligible', 'Marginal', 'Critical', 'Catastrophic'], x0 = 96, y0 = 16, c = 62, r = 40;
  const shade = ['#E4F1E7', '#EEF3D6', '#F7E9C4', '#F6D5C2', '#EFB8AE'];
  let g = '';
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const k = Math.min(4, Math.round((i + j) * 0.72)); g += `<rect x="${x0 + j * c}" y="${y0 + (3 - i) * r}" width="${c - 3}" height="${r - 3}" rx="5" fill="${shade[k]}"/>`; }
  for (let i = 0; i < 4; i++) g += T(x0 - 8, y0 + (3 - i) * r + 23, L[i], { anchor: 'end', size: 11.5 }) + T(x0 + i * c + c / 2 - 1, y0 + 4 * r + 14, S[i], { anchor: 'middle', size: 11.5 });
  g += T(14, y0 + 2 * r, 'Likelihood', { rot: -90, anchor: 'middle', bold: true, fill: MUTE, size: 11.5 }) + T(x0 + 2 * c, y0 + 4 * r + 32, 'Severity', { anchor: 'middle', bold: true, fill: MUTE, size: 11.5 });
  g += T(x0 + 3 * c + c / 2 - 1, y0 + 24, 'High', { anchor: 'middle', bold: true, size: 11.5, fill: '#8C1D18' }) + T(x0 + c / 2 - 1, y0 + 3 * r + 24, 'Low', { anchor: 'middle', bold: true, size: 11.5, fill: '#1B5E36' });
  const mark = (i, j, label, col, dy = 0) => `<g><circle cx="${x0 + j * c + c / 2 - 1}" cy="${y0 + (3 - i) * r + r / 2 - 1 + dy}" r="${dy ? 10 : 12}" fill="${col}"/><text x="${x0 + j * c + c / 2 - 1}" y="${y0 + (3 - i) * r + r / 2 + 3 + dy}" font-size="11.5" font-weight="700" fill="#fff" text-anchor="middle">${label}</text></g>`;
  g += mark(1, 1, 'A', BLUE) + mark(2, 2, 'B', '#12406F', 6) + T(x0 + 2 * c + c / 2 - 1, y0 + 1 * r + 11, 'Serious', { anchor: 'middle', size: 9.5, fill: '#7A3B12', bold: true });
  return svg(360, 212, v.alt, g);
}
function imsafe(v) {
  const rows = [['I', 'Illness', 'Even a minor illness can degrade your flying.', ''], ['M', 'Medication', 'Safest: none, unless the FAA approves it.', '14 CFR 91.17'], ['S', 'Stress', 'Unusually heavy? Consider delaying.', ''],
    ['A', 'Alcohol', 'Guidance: wait 12 to 24 hours.', '14 CFR 91.17'], ['F', 'Fatigue', 'You may not notice it in yourself.', ''], ['E', 'Emotion', 'An upsetting event can make flying unsafe.', '']];
  let g = '';
  rows.forEach(([l, n, t, reg], i) => { const y = 8 + i * 33; g += `<rect x="6" y="${y}" width="348" height="28" rx="6" fill="${reg ? '#E8F0FA' : '#F1F4F2'}"/><circle cx="24" cy="${y + 14}" r="10.5" fill="${BLUE}"/>` + T(24, y + 18.5, l, { anchor: 'middle', bold: true, fill: '#fff', size: 12.5 }) + T(42, y + 12.5, n, { bold: true, size: 11.5 }) + T(42, y + 24, t, { size: 10.5, fill: MUTE }) + (reg ? T(348, y + 18, reg, { anchor: 'end', size: 10.5, bold: true, fill: BLUE }) : ''); });
  return svg(360, 208, v.alt, g);
}
function attitudes(v) {
  const A = [['Anti-authority', '“Don’t tell me.”', 'Follow the rules. They are usually right.'], ['Impulsivity', '“Do it quickly.”', 'Not so fast. Think first.'], ['Invulnerability', '“It won’t happen to me.”', 'It could happen to me.'],
    ['Macho', '“I can do it.”', 'Taking chances is foolish.'], ['Resignation', '“What’s the use?”', 'I’m not helpless. I can make a difference.']];
  return `<div class="jatt" role="img" aria-label="${esc(v.alt)}">${A.map(([n, q, a]) => `<div><b>${esc(n)}</b><i>${esc(q)}</i><span>${esc(a)}</span></div>`).join('')}</div>`;
}
function timeline(v) {
  const x0 = 20, x1 = 340, y = 92, pts = [['Preflight', 0.12], ['Before takeoff', 0.3], ['Midpoint', 0.55], ['Before descent', 0.76], ['Pattern', 0.93]];
  let g = `<rect x="6" y="6" width="96" height="46" rx="7" fill="#E8F0FA"/>` + T(54, 24, 'IMSAFE', { anchor: 'middle', bold: true, fill: BLUE }) + T(54, 41, 'PAVE', { anchor: 'middle', bold: true, fill: BLUE }) + T(112, 24, 'Before you go: check yourself,', { size: 11, fill: MUTE }) + T(112, 39, 'then sort every hazard.', { size: 11, fill: MUTE });
  g += `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`;
  for (const [n, f] of pts) { const x = x0 + (x1 - x0) * f; g += `<circle cx="${x}" cy="${y}" r="7" fill="#fff" stroke="${BLUE}" stroke-width="2.5"/>` + T(x, y + 4, 'P', { anchor: 'middle', size: 9, bold: true, fill: BLUE }) + T(x, y + 24, n, { anchor: 'middle', size: 9.5, fill: MUTE }); }
  g += T(x0, y - 16, '5P check at each decision point', { size: 11, bold: true }) + `<path d="M${x0} 150 H${x1}" stroke="${LINE}" stroke-width="12" stroke-linecap="round"/>` + T(180, 154, 'Perceive  →  Process  →  Perform  →  again', { anchor: 'middle', size: 10.5, bold: true, fill: MUTE }) + T(x0, 138, '3P: all the time', { size: 11, bold: true });
  const fx = x0 + (x1 - x0) * 0.66; g += `<path d="M${fx} ${y - 8} V${y - 40}" stroke="#12406F" stroke-width="2"/><path d="M${fx} ${y - 40} h44 l-8 8 l8 8 h-44z" fill="#12406F"/>` + T(fx + 6, y - 28, 'DECIDE', { size: 9.5, bold: true, fill: '#fff' }) + T(fx + 50, y - 28, 'when something changes', { size: 9.5, fill: MUTE });
  return svg(404, 172, v.alt, g);
}
// labels placed on a picture of the site's own Cessna; positions are fractions of the image, taken from the model.
// On a narrow screen the labels would not fit beside their pins, so the pins keep their numbers and a list below names them.
function cessna(v) {
  const L = v.labels || [];
  return `<div class="jphoto" role="img" aria-label="${esc(v.alt)}"><img src="img/cessna-preflight.jpg" alt="" width="1200" height="700" loading="lazy">${L.map((l, i) => `<span class="jpin" style="left:${(l.x * 100).toFixed(1)}%;top:${(l.y * 100).toFixed(1)}%"><i>${i + 1}</i><b class="${l.side || 'r'}">${esc(l.text)}</b></span>`).join('')}</div><ol class="jpinlist" aria-hidden="true">${L.map((l) => `<li>${esc(l.text)}</li>`).join('')}</ol>`;
}
// interactive figures: the lesson's task supplies the data; study.js wires the clicks
function compare(v, task) {
  return `<div class="jcmp"><div><h4>My written minimums</h4><ul>${task.mins.map(([k, val], i) => `<li data-row="${i}"><span>${esc(k)}</span><b>${esc(val)}</b></li>`).join('')}</ul></div>
    <div><h4>This morning’s briefing</h4><ul>${task.brief.map(([k, val], i) => `<li><button type="button" class="jhot" data-pick="${i}"><span>${esc(k)}</span><b>${esc(val)}</b></button></li>`).join('')}</ul></div></div>`;
}
function message(v, task) {
  return `<div class="jphone"><p class="who">${esc(v.who || 'Priya')} <span>${esc(v.time || '8:05 AM')}</span></p><p class="bubble">${task.parts.map((p, i) => (p.text.trim() && (p.ok || p.why) ? `<button type="button" class="jhot inline" data-pick="${i}">${esc(p.text)}</button>` : esc(p.text))).join('')}</p></div>`;
}
function workload(v, task) {
  const x0 = 30, w = 82, base = 150, cap = [44, 50, 58, 70], need = [112, 62, 122, 58];
  let g = `<line x1="${x0}" y1="${base}" x2="${x0 + 4 * w}" y2="${base}" stroke="${INK}" stroke-width="1.5"/>` + T(12, 90, 'Task load', { rot: -90, anchor: 'middle', size: 10.5, fill: MUTE });
  task.phases.forEach((p, i) => { g += `<rect class="jzone" data-pick="${i}" tabindex="0" role="button" aria-label="${esc(p)}" x="${x0 + i * w + 2}" y="20" width="${w - 4}" height="${base - 20}" rx="6" fill="#fff" fill-opacity="0.01" stroke="${LINE}"/>` + T(x0 + i * w + w / 2, base + 16, p, { anchor: 'middle', size: 10.5 }); });
  g += `<path d="M${x0} ${cap[0]} C ${x0 + w} ${cap[0] + 2}, ${x0 + 2.4 * w} ${cap[2]}, ${x0 + 4 * w} ${cap[3] + 6}" fill="none" stroke="${BLUE}" stroke-width="2.5" pointer-events="none"/>` + T(x0 + 2, 13, 'What the pilot can handle', { size: 10.5, bold: true, fill: BLUE }) + `<path d="M${x0 + 150} 9 h16" stroke="${BLUE}" stroke-width="2.5"/>` + T(x0 + 196, 13, 'Work to be done', { size: 10.5, bold: true, fill: '#8A1D5B' }) + `<path d="M${x0 + 290} 9 h16" stroke="#A8236E" stroke-width="2.5"/>`;
  g += `<path d="M${x0} ${need[0] + 10} C ${x0 + 0.6 * w} ${need[0]}, ${x0 + 1.1 * w} ${need[1] - 14}, ${x0 + 1.5 * w} ${need[1] + 6} S ${x0 + 2.2 * w} ${need[2] + 6}, ${x0 + 2.7 * w} ${need[2]} S ${x0 + 3.4 * w} ${need[3] + 14}, ${x0 + 3.62 * w} ${need[3] + 22} S ${x0 + 3.9 * w} ${need[3] + 60}, ${x0 + 4 * w} ${need[3] + 64}" fill="none" stroke="#A8236E" stroke-width="2.5" pointer-events="none"/>`;
  return svg(392, 176, v.alt, g);
}
function route(v) {
  const g = `<rect x="0" y="0" width="360" height="180" rx="8" fill="#EAF2E6"/><path d="M0 132 C 80 120, 150 150, 360 138 V180 H0z" fill="#DCE8D6"/>
    <path d="M318 62 L52 62" stroke="${INK}" stroke-width="1.5" stroke-dasharray="5 5"/><path d="M186 62 L176 132" stroke="${BLUE}" stroke-width="1.5" stroke-dasharray="3 4"/>
    <g fill="#8E9AA3" opacity="0.92"><ellipse cx="104" cy="50" rx="34" ry="15"/><ellipse cx="88" cy="68" rx="30" ry="13"/><ellipse cx="118" cy="74" rx="26" ry="11"/></g>` + T(104, 26, 'Cloud lower than forecast', { anchor: 'middle', size: 10.5, bold: true, fill: MUTE }) +
    `<path d="M186 62 l-9 -5 v10z" fill="${INK}"/>` + T(186, 50, 'You are here', { anchor: 'middle', size: 10.5, bold: true }) +
    [['dest', 52, 62, 'Destination', 96], ['alt', 176, 132, 'Alternate', 152], ['home', 318, 62, 'Departure', 96]].map(([id, x, y, n, ly]) => `<g class="jzone" data-pick="${id}" tabindex="0" role="button" aria-label="${n}"><circle cx="${x}" cy="${y}" r="17" fill="#fff" fill-opacity="0.01"/><circle cx="${x}" cy="${y}" r="8" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M${x - 5} ${y} h10" stroke="${INK}" stroke-width="2.5"/></g>` + T(x, ly, n, { anchor: 'middle', size: 11, bold: true })).join('');
  return svg(360, 180, v.alt, g);
}
export const VISUALS = { matrix, imsafe, attitudes, timeline, cessna, compare, message, workload, route };
