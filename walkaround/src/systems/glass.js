// Section 4, lesson 8: the two screens of a glass cockpit, drawn as one large schematic card (diagrams.js, id 'glass').
// Left the primary flight display (PFD), right the multi-function display (MFD), below them the two boxes that feed the
// PFD (air data computer, AHRS), what they measure with, and the backup instruments with their own dials.
// A teaching drawing, not one real make: the FAA says that the place of the readings and the way a failure is shown differ
// from maker to maker (PHAK p. 8-12; Airplane Flying Handbook p. 18-15). The colored speed ranges are the 172S's own.
//
// What it shows comes from the shared state: S.ind and S.air (the simulated Cessna), and S.gl:
//   adc, ahrs, pfd, mfd: true = works      show: { ias, alt, vs, hdg, pitch, bank } numbers for a still example, or null
//   dark: the right screen does not show the flight instruments yet (a question is open)
//   tvS, tvA: the magenta trend lines (knots and feet to come in 6 seconds)      turn: turn trend in degrees
// Clickable parts carry data-id (spd att alt vsi hdg slip map eng adc ahrs mag pitot static ens bak pfd mfd).
const D = Math.PI / 180, r1 = (v) => Math.round(v * 10) / 10;
const CX = 165, CY = 100, KT = 2.6, FT = 0.16, PITCH = 3.2;       // middle of the screen; pixels per knot, per foot, per degree
const T = (x, y, s, o = {}) => `<text x="${r1(x)}" y="${r1(y)}" fill="${o.c || '#fff'}" font-size="${o.s || 11}" font-weight="${o.w || 600}" text-anchor="${o.a || 'middle'}"${o.id ? ` id="${o.id}"` : ''}${o.x || ''}>${s}</text>`;
const spot = (id, x, y, w, h, label) => `<g class="nd pick gl-hit" data-id="${id}" tabindex="0" role="button" aria-label="${label}"><rect class="b" x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/></g>`;
const cross = (x, y, w, h, t = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#10181E"/><path d="M${x + 3} ${y + 3}L${x + w - 3} ${y + h - 3}M${x + w - 3} ${y + 3}L${x + 3} ${y + h - 3}" stroke="#E5281C" stroke-width="5" stroke-linecap="round"/>${t ? `<rect x="${x + w / 2 - t.length * 3.7 - 5}" y="${y + h / 2 - 9}" width="${t.length * 7.4 + 10}" height="18" rx="3" fill="#10181E"/>` + T(x + w / 2, y + h / 2 + 4, t, { s: 12, w: 700, c: '#FF8A7A' }) : ''}`;

function ladder() {
  let s = ''; for (let p = -30; p <= 30; p += 5) { if (!p) continue; const w = p % 10 ? 13 : 26, y = CY - p * PITCH; s += `<path d="M${CX - w} ${y}H${CX + w}" stroke="#fff" stroke-width="1.6"/>`; if (p % 10 === 0) s += T(CX - w - 10, y + 4, Math.abs(p), { s: 10 }) + T(CX + w + 10, y + 4, Math.abs(p), { s: 10 }); }
  return s;
}
function tape(lo, hi, step, k, label, x0, w, side) {
  let s = ''; for (let v = lo; v <= hi; v += step) { const y = CY - v * k, big = v % label === 0; s += `<path d="M${side > 0 ? x0 : x0 + w} ${r1(y)}h${side * (big ? 9 : 5)}" stroke="#fff" stroke-width="1.4"/>`; if (big) s += T(side > 0 ? x0 + w - 6 : x0 - 14, y + 4, v, { s: 11.5, a: 'end' }); }
  return s;
}
const band = (a, b, c, x = 65, w = 5) => `<rect x="${x}" y="${r1(CY - b * KT)}" width="${w}" height="${r1((b - a) * KT)}" fill="${c}"/>`;
function rose() {
  const L = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' }; let s = '<circle r="46" fill="#1B262E" fill-opacity=".88" stroke="#5D6B75"/>';
  for (let a = 0; a < 360; a += 10) { const big = a % 30 === 0, q = a * D, r0 = big ? 37 : 41; s += `<path d="M${r1(r0 * Math.sin(q))} ${r1(-r0 * Math.cos(q))}L${r1(45 * Math.sin(q))} ${r1(-45 * Math.cos(q))}" stroke="#fff" stroke-width="${big ? 1.7 : 1}"/>`; if (big) s += `<text transform="rotate(${a}) translate(0 -27)" fill="#fff" font-size="${L[a] ? 12 : 9}" font-weight="700" text-anchor="middle">${L[a] || a / 10}</text>`; }
  return s;
}
// the face of the flight screen: one group, shown on the left and, when that screen is dark, small on the right one (<use>)
function face() {
  const roll = [10, 20, 30, 45, 60].flatMap((a) => [a, -a]).map((a) => { const q = a * D, r0 = 74, r = r0 + (a % 30 ? 6 : 10); return `<path d="M${r1(CX + r0 * Math.sin(q))} ${r1(CY - r0 * Math.cos(q))}L${r1(CX + r * Math.sin(q))} ${r1(CY - r * Math.cos(q))}" stroke="#fff" stroke-width="1.6"/>`; }).join('');
  return `<g id="gl-face"><g clip-path="url(#gl-scr)">
    <g id="gl-att"><rect x="-300" y="-400" width="930" height="500" fill="#2F7FD0"/><rect x="-300" y="100" width="930" height="500" fill="#8A5A2E"/><path d="M-300 100H630" stroke="#fff" stroke-width="2.2"/><g clip-path="url(#gl-lad)">${ladder()}</g></g>
    <path d="M${r1(CX - 74 * Math.sin(60 * D))} ${r1(CY - 74 * Math.cos(60 * D))}A74 74 0 0 1 ${r1(CX + 74 * Math.sin(60 * D))} ${r1(CY - 74 * Math.cos(60 * D))}" fill="none" stroke="#fff" stroke-width="1.6"/>${roll}<path d="M${CX} 26l-6 -10h12z" fill="#fff"/>
    <g id="gl-roll"><path d="M${CX} 28l-7 11h14z" fill="#FFD43B"/></g><g id="gl-slip"><path d="M${CX - 9} 42h18l2 5h-22z" fill="#FFD43B"/></g>
    <path d="M${CX - 58} ${CY}h30l8 9M${CX + 58} ${CY}h-30l-8 9" fill="none" stroke="#111" stroke-width="7"/><path d="M${CX - 58} ${CY}h30l8 9M${CX + 58} ${CY}h-30l-8 9" fill="none" stroke="#FFD43B" stroke-width="4"/><circle cx="${CX}" cy="${CY}" r="3.6" fill="#FFD43B" stroke="#111"/>
    <g id="gl-x-ahrs" style="display:none"><rect width="354" height="282" fill="#2A3740"/>${cross(80, 14, 166, 128, 'NO ATTITUDE')}</g>
    <rect x="12" y="22" width="58" height="156" rx="3" fill="#1B262E" fill-opacity=".78"/><g clip-path="url(#gl-tl)"><g id="gl-spd">${tape(0, 200, 5, KT, 10, 60, -44, -1)}${band(40, 85, '#fff', 66, 4)}${band(48, 129, '#2FA84F', 61, 5)}${band(129, 163, '#F2C230', 61, 5)}${band(163, 200, '#E5281C', 61, 9)}</g></g>
    <path d="M10 87h42l9 13l-9 13H10z" fill="#0A0F13" stroke="#fff" stroke-width="1.4"/>${T(50, 106, '', { s: 18, w: 700, a: 'end', id: 'gl-spdv' })}<rect id="gl-tvs" x="72" y="100" width="7" height="0" fill="#F23BD8"/>
    <rect x="252" y="22" width="60" height="156" rx="3" fill="#1B262E" fill-opacity=".78"/><g clip-path="url(#gl-tr)"><g id="gl-alt">${tape(2400, 7000, 100, FT, 200, 252, 60, 1)}</g></g>
    <path d="M316 87h-46l-9 13l9 13h46z" fill="#0A0F13" stroke="#fff" stroke-width="1.4"/>${T(312, 105.5, '', { s: 15.5, w: 700, a: 'end', id: 'gl-altv' })}<rect id="gl-tva" x="244" y="100" width="7" height="0" fill="#F23BD8"/>
    <rect x="317" y="40" width="13" height="120" fill="#1B262E" fill-opacity=".85"/>${[-2, -1, 1, 2].map((v) => `<path d="M317 ${100 - v * 26}h5" stroke="#fff" stroke-width="1.3"/>` + T(326.5, 103.5 - v * 26, Math.abs(v), { s: 8.5 })).join('')}<path d="M317 100h13" stroke="#9FB0BB"/><g id="gl-vs"><path d="M330 100l-12 -6v12z" fill="#fff"/></g>
    <g id="gl-x-adc" style="display:none">${cross(12, 22, 58, 156)}${cross(250, 22, 62, 156)}${cross(315, 40, 15, 120)}</g>
    <g transform="translate(${CX} 212)"><g id="gl-rose">${rose()}</g><path d="M0 -40l-5 -9h10z" fill="#FFD43B"/><path d="M0 -14v28M-9 2h18M-4 11h8" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path id="gl-turn" fill="none" stroke="#F23BD8" stroke-width="4"/></g>
    <rect x="${CX - 23}" y="148" width="46" height="17" rx="2" fill="#0A0F13" stroke="#fff"/>${T(CX, 161, '', { s: 12.5, w: 700, id: 'gl-hdgv' })}
    <g id="gl-x-hdg" style="display:none">${cross(106, 147, 114, 113, 'NO HEADING')}</g>
  </g></g>`;
}
const bar = (y, label, id, lo = .25, hi = .85) => `${T(8, y, label, { s: 10.5, a: 'start' })}<rect x="8" y="${y + 5}" width="74" height="6" rx="2" fill="#41505A"/><rect x="${r1(8 + 74 * lo)}" y="${y + 5}" width="${r1(74 * (hi - lo))}" height="6" fill="#2FA84F"/><path id="${id}" d="M8 ${y + 10}l-4.5 7h9z" fill="#fff"/>`;
function engine() {
  const arc = (a, b, c, w = 5) => { const p = (v) => `${r1(45 + 30 * Math.cos((150 + v * 240) * D))} ${r1(46 + 30 * Math.sin((150 + v * 240) * D))}`; return `<path d="M${p(a)}A30 30 0 ${(b - a) * 240 > 180 ? 1 : 0} 1 ${p(b)}" fill="none" stroke="${c}" stroke-width="${w}"/>`; };
  return `<rect width="92" height="256" fill="#131C22"/>${arc(0, 1, '#41505A')}${arc(.6, .77, '#2FA84F')}${arc(.77, .8, '#E5281C')}<g id="gl-rpm"><path d="M45 46h25" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g><circle cx="45" cy="46" r="4" fill="#fff"/>${T(45, 76, '', { s: 14, w: 700, id: 'gl-rpmv' })}${T(45, 90, 'RPM', { s: 9.5, c: '#B9C6CF' })}
    ${bar(110, 'Fuel left', 'gl-fl', .1, 1)}${bar(138, 'Fuel right', 'gl-fr', .1, 1)}${bar(166, 'Oil pressure', 'gl-op', .43, .78)}${bar(194, 'Oil temp', 'gl-ot', .15, 1)}${bar(222, 'Volts', 'gl-vo', .55, .75)}`;
}
function map() {
  return `<g clip-path="url(#gl-map)"><rect x="94" width="236" height="256" fill="#CFE0B5"/><path d="M94 0h110c10 30-16 44-34 62s-40 20-76 34z" fill="#E3D3A4"/><path d="M330 150c-40-6-52 24-86 34s-40 40-60 72h146z" fill="#B9D59B"/>
    <path d="M94 176c40-10 58 10 92 0s40-46 78-52s44 8 66 0" fill="none" stroke="#5B9BD5" stroke-width="7" stroke-linecap="round"/><path d="M150 0c4 60 40 90 44 140s-8 80 0 116" fill="none" stroke="#8C7A5C" stroke-width="2.4"/>
    <circle cx="268" cy="66" r="42" fill="none" stroke="#1D5FA8" stroke-width="2.2" stroke-dasharray="6 4"/><g transform="translate(268 66)"><circle r="7" fill="#1D5FA8"/><path d="M-4 3L4 -3" stroke="#fff" stroke-width="2.4"/></g><g transform="translate(132 214)"><circle r="6" fill="none" stroke="#B3266F" stroke-width="2.6"/></g>
    <path d="M132 214L212 142L268 66" fill="none" stroke="#C93A86" stroke-width="3.6"/><g transform="translate(212 142) rotate(36)"><path d="M0 -13l3 8l12 5v4l-12 -2l-1 7l5 3v3l-7 -1l-7 1v-3l5 -3l-1 -7l-12 2v-4l12 -5z" fill="#fff" stroke="#14181B" stroke-width="1.3"/></g>
    <rect x="100" y="234" width="50" height="16" rx="3" fill="#14181B" fill-opacity=".75"/>${T(125, 246, '10 NM', { s: 10 })}</g>`;
}
const wireG = (id, kind, d, c, w, dash = '') => `<g class="wr k-${kind}" data-id="${id}"><path class="halo" d="${d}" stroke-width="${w + 5}"/><path class="ln" d="${d}" stroke="${c}" stroke-width="${w}" ${dash ? `stroke-dasharray="${dash}"` : ''} ${kind === 'data' ? 'marker-end="url(#gl-ah)"' : ''}/><path class="fl" d="${d}" stroke-width="1.8"/></g>`;
const box = (id, x, y, w, h, a, b, label) => `<g class="nd pick" data-id="${id}" tabindex="0" role="button" aria-label="${label || a}"><rect class="b" x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/>${T(x + w / 2, y + (b ? h / 2 - 2 : h / 2 + 5), a, { s: 14.5, w: 700, c: '#14181B' })}${b ? T(x + w / 2, y + h / 2 + 14, b, { s: 12, w: 500, c: '#55616A' }) : ''}</g>`;

export const GLASS = {
  title: 'A glass cockpit: two screens', w: 720, h: 466, legend: ['data', 'pitot', 'static'], custom: true, big: true,
  note: 'A teaching drawing, not one real make. Where each reading stands, and how a failure looks, differs from maker to maker. The Cessna behind it has the round dials.',
  nodes: [['spd', 'Speed tape'], ['att', 'Attitude'], ['alt', 'Altitude tape'], ['vsi', 'Climb and descent'], ['hdg', 'Heading'], ['slip', 'Slip bar'], ['map', 'Moving map'], ['eng', 'Engine gauges'], ['adc', 'Air data computer'], ['ahrs', 'AHRS'], ['mag', 'Magnetometer'], ['pitot', 'Pitot tube'], ['static', 'Static port'], ['ens', 'Engine sensors'], ['bak', 'Backup instruments']].map(([id, label]) => ({ id, label })),
  svg() {
    const dial = (x, inner) => `<circle cx="${x}" cy="337" r="24" fill="#14181B" stroke="#7D8990" stroke-width="2.4"/>${inner}`, ticks = (x) => Array.from({ length: 10 }, (_, i) => `<path d="M${x} 316v4" stroke="#B9C6CF" stroke-width="1.6" transform="rotate(${i * 36} ${x} 337)"/>`).join(''), name = (x, t) => T(x, 374, t, { s: 11, w: 500, c: '#55616A' });
    return `<svg viewBox="0 0 720 466" class="dg gl" data-dg="glass" role="group" aria-label="Two screens of a glass cockpit, and the boxes and sensors behind them">
      <defs><clipPath id="gl-scr"><rect width="330" height="256"/></clipPath><clipPath id="gl-lad"><rect x="96" y="44" width="138" height="112"/></clipPath><clipPath id="gl-tl"><rect x="12" y="22" width="58" height="156"/></clipPath><clipPath id="gl-tr"><rect x="252" y="22" width="60" height="156"/></clipPath><clipPath id="gl-ball"><circle cx="623" cy="337" r="22"/></clipPath><clipPath id="gl-map"><rect x="94" width="236" height="256"/></clipPath>
        <marker id="gl-ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#22303A"/></marker></defs>
      ${wireG('w-adc', 'data', 'M150 318V284', '#22303A', 3.4)}${wireG('w-ahrs', 'data', 'M292 318V284', '#22303A', 3.4)}${wireG('w-ens', 'data', 'M430 318V284', '#22303A', 3.4)}
      ${wireG('w-pit', 'pitot', 'M50 404V340H92', '#1E8A4C', 4)}${wireG('w-sta', 'static', 'M168 404V363', '#1D5FA8', 4, '7 4')}${wireG('w-mag', 'data', 'M292 404V367', '#22303A', 3.4)}
      ${wireG('w-pitb', 'pitot', 'M50 440V457H566V371', '#1E8A4C', 4)}${wireG('w-stab', 'static', 'M168 440V449H680V371', '#1D5FA8', 4, '7 4')}
      <rect x="4" y="4" width="346" height="274" rx="13" fill="#262E34"/><g transform="translate(12 13)">${face()}<rect id="gl-dark" width="330" height="256" fill="#05080A" style="display:none"/></g>
      <rect x="370" y="4" width="346" height="274" rx="13" fill="#262E34"/><g transform="translate(378 13)"><g>${engine()}</g><g id="gl-mapg">${map()}</g><g id="gl-rev" style="display:none"><rect x="92" width="238" height="256" fill="#05080A"/><use href="#gl-face" transform="translate(95 34) scale(.705)"/></g><rect id="gl-dark2" width="330" height="256" fill="#05080A" style="display:none"/></g>
      ${spot('att', 92, 62, 164, 98, 'Attitude')}${spot('slip', 158, 52, 38, 13, 'Slip bar')}${spot('spd', 21, 32, 74, 162, 'Speed tape')}${spot('alt', 252, 32, 73, 162, 'Altitude tape')}${spot('vsi', 327, 50, 18, 126, 'Climb and descent')}${spot('hdg', 122, 162, 110, 106, 'Heading')}
      ${spot('eng', 380, 15, 88, 252, 'Engine gauges')}${spot('map', 472, 15, 235, 252, 'Moving map')}
      ${box('adc', 92, 318, 142, 45, 'Air data computer', 'speed, altitude, climb')}${box('ahrs', 244, 318, 104, 49, 'AHRS', 'tilt and turn', 'AHRS')}${box('ens', 370, 318, 124, 45, 'Engine sensors')}
      ${box('pitot', 6, 404, 96, 36, 'Pitot tube')}${box('static', 116, 404, 104, 36, 'Static port')}${box('mag', 234, 404, 122, 36, 'Magnetometer')}
      <g class="nd pick" data-id="bak" tabindex="0" role="button" aria-label="Backup instruments"><rect class="b" x="532" y="311" width="182" height="98" rx="8"/>${dial(566, `${ticks(566)}<g id="gl-bs"><path d="M566 337v-18" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>${name(566, 'speed')}`)}${dial(623, `<g clip-path="url(#gl-ball)"><g id="gl-ba"><rect x="560" y="270" width="126" height="67" fill="#2F7FD0"/><rect x="560" y="337" width="126" height="67" fill="#8A5A2E"/><path d="M560 337h126" stroke="#fff" stroke-width="2"/></g></g><path d="M607 337h11M628 337h11" stroke="#FFD43B" stroke-width="3.4"/>${name(623, 'attitude')}`)}${dial(680, `${ticks(680)}<g id="gl-bh"><path d="M680 337v-18" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>${name(680, 'altitude')}`)}${T(623, 397, 'Backup instruments', { s: 14.5, w: 700, c: '#14181B' })}</g>
    </svg>`;
  },
  sync(S, q, root, st) {
    const $ = (id) => root.querySelector('#' + id), g = S.gl, v = { ias: S.ind.ias, alt: S.ind.alt, vs: S.ind.vsi, hdg: S.air.hdg, pitch: S.air.pitch, bank: S.air.bank, ...(g.show || {}) }, on = (id, x) => { const e = $(id); if (e) e.style.display = x ? '' : 'none'; }, tr = (id, s) => $(id)?.setAttribute('transform', s);
    // on a phone only the half that the step is about (the screens, or the boxes below them), so that it can be read
    const small = typeof innerWidth === 'number' && innerWidth <= 760, box = st?.box || (small && st?.focus === 'pfd' ? '0 0 720 286' : small && st?.focus === 'left' ? '0 128 720 338' : '0 0 720 466'); if (root.getAttribute('viewBox') !== box) root.setAttribute('viewBox', box);
    tr('gl-att', `rotate(${r1(-v.bank)} ${CX} ${CY}) translate(0 ${r1(v.pitch * PITCH)})`); tr('gl-roll', `rotate(${r1(-v.bank)} ${CX} ${CY})`); tr('gl-slip', `translate(${r1((g.slip || 0) * 20)} 0)`);
    tr('gl-spd', `translate(0 ${r1(v.ias * KT)})`); tr('gl-alt', `translate(0 ${r1(v.alt * FT)})`); tr('gl-vs', `translate(0 ${r1(-Math.max(-2.2, Math.min(2.2, v.vs / 1000)) * 26)})`); tr('gl-rose', `rotate(${r1(-v.hdg)})`);
    q.text('gl-spdv', String(Math.round(v.ias))); q.text('gl-altv', String(Math.round(v.alt / 20) * 20)); q.text('gl-hdgv', String(Math.round(((v.hdg % 360) + 360) % 360) || 360).padStart(3, '0') + '°');
    const line = (id, px) => { const e = $(id), h = Math.min(74, Math.abs(px)); e.setAttribute('y', r1(px > 0 ? 100 - h : 100)); e.setAttribute('height', r1(h)); }; line('gl-tvs', (g.tvS || 0) * KT); line('gl-tva', (g.tvA || 0) * FT);
    const a = (g.turn || 0) * D; $('gl-turn').setAttribute('d', g.turn ? `M0 -50A50 50 0 0 ${a > 0 ? 1 : 0} ${r1(50 * Math.sin(a))} ${r1(-50 * Math.cos(a))}` : '');
    on('gl-x-adc', !g.adc); on('gl-x-ahrs', !g.ahrs); on('gl-x-hdg', !g.ahrs); on('gl-dark', !g.pfd); on('gl-dark2', !g.mfd); on('gl-rev', !g.pfd && g.mfd && !g.dark);
    q.bad('adc', !g.adc && g.mark); q.bad('ahrs', !g.ahrs && g.mark); q.live('w-adc', g.adc || !g.mark, g.adc && !g.still ? 1 : 0); q.live('w-ahrs', g.ahrs || !g.mark, g.ahrs && !g.still ? 1 : 0); q.live('w-ens', true, 1); q.live('w-mag', true, 1);
    tr('gl-bs', `rotate(${r1(v.ias * 1.9)} 566 337)`); tr('gl-ba', `rotate(${r1(-v.bank)} 623 337) translate(0 ${r1(v.pitch * 1.2)})`); tr('gl-bh', `rotate(${r1((v.alt % 1000) * .36)} 680 337)`);
    const e = S.e.rpm; tr('gl-rpm', `rotate(${r1(150 + 240 * Math.min(1, e / 3400))} 45 46)`); q.text('gl-rpmv', String(Math.round(e / 10) * 10));
    const m = (id, k) => tr(id, `translate(${r1(74 * Math.max(0, Math.min(1, k)))} 0)`); m('gl-fl', S.k.fuelL / 28); m('gl-fr', S.k.fuelR / 28); m('gl-op', S.e.oilP / 115); m('gl-ot', (S.e.oilT - 75) / 170); m('gl-vo', .65);
  },
};
