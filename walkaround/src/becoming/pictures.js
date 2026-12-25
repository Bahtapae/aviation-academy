// The pictures of Section 1. The papers are the ones of the videos (src/plan/demo/bccards.js), so that Study looks familiar.
import { DOCS, PL, MN } from '../plan/demo/bccards.js';
import { esc } from './ui.js';
export { DOCS, MN };
const T = (x, y, s, w, z, c, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" style="font:${w} ${z}px Archivo;fill:${c}">${esc(s)}</text>`;
let uid = 0;
/** one paper as a drawing. put: [[field, text]] */
export function paper(k, { q = {}, put = [], label = '', cls = '' } = {}) {
  const Q = DOCS[k], id = ++uid; let s = Q.d(q); s = s.replace(/id="(k|g|fc)([a-z0-9]+)"/g, `id="$1$2_${id}"`).replace(/url\(#(k|g|fc)([a-z0-9]+)\)/g, `url(#$1$2_${id})`);
  for (const [p, t] of put) s = s.replace(new RegExp(`<g class="put" data-p="${p}" data-x="([\\d.]+)" data-y="([\\d.]+)" data-s="([\\d.]+)"[^>]*></g>`), (_, x, y, z) => T(x, y, t, 740, z, '#1B3D8F'));
  return `<svg class="paper ${cls}" viewBox="0 0 ${Q.w} ${Q.h}" role="img" aria-label="${esc(label || NAMES[k] || k)}">${s}</svg>`;
}
export const NAMES = { pilot: 'A pilot certificate, a sample', medical: 'A medical certificate, a sample', airw: 'An airworthiness certificate, a sample', regis: 'A registration certificate, a sample', license: 'A driver’s license, a sample', logbook: 'A logbook', permit: 'A special flight permit, a sample' };
export const PARTNAMES = { kind: 'The kind of certificate', name: 'The name', rating: 'The ratings', number: 'The number', line: 'The ratings', class: 'The class', limits: 'The limitations', date: 'The day of the exam', sign: 'The signature', reg: 'The registration marks', cat: 'The category', terms: 'Terms and conditions', owner: 'The owner', exp: 'The last day' };
/** a calendar of months, for looking at */
export const calendar = (hot = [2, 11], n = 12) => `<svg class="paper" viewBox="0 0 420 300" role="img" aria-label="A calendar of months">${Array.from({ length: n }, (_, i) => { const x = 12 + (i % 4) * 101, y = 12 + Math.floor(i / 4) * 94, c = i === hot[0] ? '#FF5E1A' : i > hot[0] && i < hot[1] ? '#3FA45B' : i === hot[1] ? '#1E7A46' : '#fff'; return `<rect x="${x}" y="${y}" width="91" height="84" rx="12" fill="${c}" stroke="rgba(20,24,27,.16)" stroke-width="3"/>${T(x + 45, y + 53, MN[i], 760, 32, c === '#fff' ? '#56616A' : c === '#FF5E1A' ? '#14181B' : '#fff', 'middle')}`; }).join('')}</svg>`;
/** the hour meter with a bar under it */
export function tach(v, from, { due = null } = {}) {
  const s = v.toFixed(0).padStart(4, '0'), a = from - 10, b = from + 130, X = (q) => 30 + 640 * (q - a) / (b - a), late = due != null && v > due;
  return `<svg class="paper" viewBox="0 0 700 380" role="img" aria-label="Hour meter: ${v} hours"><rect x="150" y="10" width="400" height="140" rx="26" fill="#2B3238"/>${[...s].map((d, i) => `<rect x="${172 + i * 90}" y="34" width="82" height="92" rx="8" fill="#12171B"/>${T(213 + i * 90, 106, d, 760, 78, '#fff', 'middle')}`).join('')}
    <rect x="30" y="232" width="640" height="34" rx="17" fill="#fff" stroke="rgba(20,24,27,.2)" stroke-width="3"/><rect x="30" y="232" width="${Math.max(0, Math.min(640, X(v) - 30))}" height="34" rx="17" fill="${late ? '#F2911C' : '#3FA45B'}"/>
    <path d="M${X(from)} 218V280" stroke="#14181B" stroke-width="5"/>${T(X(from), 318, `${from.toLocaleString('en-US')}`, 780, 28, '#14181B', X(from) < 80 ? 'start' : 'middle')}${due != null ? `<path d="M${X(due)} 218V280" stroke="#C62A1F" stroke-width="6"/>${T(X(due), 318, due.toLocaleString('en-US'), 800, 28, '#C62A1F', 'middle')}` : ''}
    <g transform="translate(${Math.max(30, Math.min(670, X(v)))} 249) rotate(90) scale(.66)"><path d="${PL}" fill="#fff" stroke="#fff" stroke-width="16" stroke-linejoin="round"/><path d="${PL}" fill="#FF5E1A" stroke="#14181B" stroke-width="5"/></g></svg>`;
}
/** the bill: four people, what each side pays */
export function bill(v, all = 240, n = 4) {
  const me = all - v, part = all / n, P = (x, c, s, name) => `<g transform="translate(${x} 150)"><circle cy="-46" r="24" fill="${c}"/><path d="M-34 62C-34 4 34 4 34 62Z" fill="${c}"/>${T(0, 100, name, 700, 24, '#14181B', 'middle')}${T(0, 136, s, 840, 32, '#14181B', 'middle')}</g>`, f = (x) => '$' + (Math.round(x * 100) / 100).toString();
  return `<svg class="paper" viewBox="0 0 700 380" role="img" aria-label="The three friends pay ${f(v)} together, Maya pays ${f(me)}"><rect x="10" y="10" width="680" height="292" rx="22" fill="#fff" stroke="rgba(20,24,27,.14)" stroke-width="3"/>${P(100, me < part ? '#C62A1F' : '#FF5E1A', f(me), 'Maya')}<path d="M190 40V272" stroke="#DAE0E3" stroke-width="4"/>${[0, 1, 2].map((i) => P(290 + i * 150, '#1565A8', f(v / 3), ['Sam', 'Ana', 'Max'][i])).join('')}
    <rect x="10" y="326" width="680" height="34" rx="17" fill="#1565A8"/><rect x="10" y="326" width="${Math.max(0, 680 * me / all)}" height="34" rx="17" fill="${me < part ? '#C62A1F' : '#FF5E1A'}"/><path d="M${10 + 680 * part / all} 314V372" stroke="#14181B" stroke-width="5"/></svg>`;
}
/** simple scenes for the questions */
export const SCENES = {
  pilot: () => paper('pilot'), medical: () => paper('medical', { put: [['limits', 'None'], ['date', 'May 3, 2026']] }), regis: () => paper('regis', { put: [['exp', 'June 30, 2032']] }),
  days: () => ninety({ n: 119, marks: [7, 15, 24], today: 110 }),
  phone: () => `<svg class="paper" viewBox="0 0 700 420" role="img" aria-label="A message on a phone: three seats free, 60 dollars each"><rect x="170" y="10" width="360" height="400" rx="40" fill="#14181B"/><rect x="186" y="26" width="328" height="368" rx="28" fill="#F1F4F5"/><rect x="206" y="70" width="288" height="190" rx="16" fill="#fff"/><g transform="translate(350 118) rotate(38) scale(.7)"><path d="${PL}" fill="#FF5E1A"/></g>${T(350, 196, 'To the coast on Saturday', 760, 23, '#14181B', 'middle')}${T(350, 234, '3 seats free, $60 each', 840, 25, '#BF3E00', 'middle')}<rect x="206" y="284" width="288" height="50" rx="25" fill="#1565A8"/>${T(350, 317, 'Send to everybody', 740, 23, '#fff', 'middle')}</svg>`,
  battery: () => `<svg class="paper" viewBox="0 0 700 340" role="img" aria-label="The emergency transmitter and its battery"><rect x="70" y="90" width="260" height="150" rx="20" fill="#FF5E1A"/><path d="M286 90V14" stroke="#14181B" stroke-width="9" stroke-linecap="round"/>${T(200, 182, 'ELT', 880, 58, '#14181B', 'middle')}<rect x="400" y="112" width="220" height="106" rx="16" fill="#fff" stroke="#14181B" stroke-width="7"/><rect x="622" y="142" width="16" height="46" rx="6" fill="#14181B"/><rect x="412" y="124" width="98" height="82" rx="8" fill="#3C7FC2"/>${T(510, 270, 'Battery', 760, 30, '#14181B', 'middle')}</svg>`,
  ad: () => `<svg class="paper" viewBox="0 0 700 400" role="img" aria-label="An airworthiness directive: check the seat rails within the next 25 hours. Flown since then: 27 hours"><rect x="110" y="10" width="480" height="300" rx="14" fill="#fff" stroke="#C62A1F" stroke-width="7"/>${T(350, 70, 'Airworthiness Directive', 860, 34, '#C62A1F', 'middle')}${T(150, 136, 'What: a seat rail can crack', 660, 26, '#26323A')}${T(150, 186, 'Do: check the seat rails', 660, 26, '#26323A')}${T(150, 236, 'When: within the next 25 hours', 780, 26, '#14181B')}${T(350, 366, 'Flown since then: 27 hours', 840, 34, '#14181B', 'middle')}</svg>`,
  ntsb: () => `<svg class="paper" viewBox="0 0 700 420" role="img" aria-label="A phone: NTSB Response Operations Center, 844-373-9922"><rect x="190" y="10" width="320" height="400" rx="40" fill="#14181B"/><rect x="206" y="26" width="288" height="368" rx="28" fill="#157A43"/>${T(350, 110, 'NTSB', 880, 52, '#fff', 'middle')}${T(350, 150, 'Response Operations Center', 640, 19, '#DDF3E5', 'middle')}${T(350, 220, '844-373-9922', 820, 38, '#fff', 'middle')}<circle cx="350" cy="320" r="40" fill="#C62A1F"/><path d="M326 326C334 310 366 310 374 326" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round"/></svg>`,
};
/** the small picture of a part on the first page of Study, and the pictures that move with a slider */
export const PIC = { pilot: () => paper('pilot'), medical: () => paper('medical', { put: [['limits', 'None'], ['date', 'May 3, 2026']] }), months: () => calendar(), airw: () => paper('airw'), logbook: () => paper('logbook', { q: { title: 'AIRFRAME|LOGBOOK' } }), phone: () => SCENES.ntsb() };
export const SLIDE = { tach: (v, s) => tach(v, s.from), bill: (v) => bill(v) };
/** ninety days before today. A column is a week */
export function ninety({ n, marks, today }) {
  const W = Math.ceil(n / 7), cs = 44, X = (d) => Math.floor(d / 7) * cs, Y = (d) => (d % 7) * 40, inw = (d) => d >= today - 90 && d < today, k = marks.filter(inw).length; let g = '';
  for (let d = 0; d < n; d++) { const td = d === today, m = marks.includes(d), w = inw(d), f = td ? '#14181B' : m ? (w ? '#FF5E1A' : '#9AA7AF') : w ? '#CDEBD6' : '#fff'; g += `<rect x="${X(d) + 2}" y="${Y(d) + 2}" width="40" height="36" rx="8" fill="${f}" stroke="${w ? '#3FA45B' : 'rgba(20,24,27,.15)'}" stroke-width="2"/>${m ? `<g transform="translate(${X(d) + 22} ${Y(d) + 20}) rotate(90) scale(.24)"><path d="${PL}" fill="#fff"/></g>` : ''}`; }
  g += `<text x="${X(today) + 22}" y="${Y(today) + 25}" text-anchor="middle" style="font:850 12px Archivo;fill:#fff">Today</text>`;
  return `<svg class="paper days" viewBox="0 0 ${W * cs} 280" role="img" aria-label="Calendar of days. ${k} of the ${marks.length} landings are inside the last 90 days">${g}</svg>`;
}
