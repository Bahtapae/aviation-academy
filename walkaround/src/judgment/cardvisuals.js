// The pictures for Study for This Flight. Each returns markup for one card's figure. Parts the student can choose
// carry data-pick="n", matching option n of the card's task. Photos are views from the site's own Cessna, rendered
// from the guided flight, with cue boxes the student can reveal. Text inside figures goes through markTerms, so the
// words in a picture open the same definitions as everywhere else.
import { markTerms, GLOSSARY } from './terms.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const svg = (w, h, alt, body) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(alt)}">${body}</svg>`;
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 12}"${o.bold ? ' font-weight="700"' : ''} fill="${o.fill || '#18232B'}"${o.anchor ? ` text-anchor="${o.anchor}"` : ''}>${esc(s)}</text>`;
const zone = (i, inner, label) => `<g class="jzone" data-pick="${i}" role="button" tabindex="0" aria-label="${esc(label)}">${inner}</g>`;
const BLUE = '#1D5FA8', INK = '#18232B', MUTE = '#4A5761', AMBER = '#B98200';

export const CARD_VISUALS = {
  // the planned route, with the three places as choices
  route(v) {
    const g = `<rect width="440" height="240" rx="10" fill="#E7EFE3"/>
      <path d="M40 60 C 120 40, 150 90, 230 80 S 360 40, 420 70" fill="none" stroke="#B9CDB0" stroke-width="10" opacity=".7"/>
      <path d="M70 200 C 150 210, 220 150, 300 120 S 360 80, 380 60" fill="none" stroke="#9DB7D6" stroke-width="3" opacity=".8"/>
      <path d="M360 190 L 86 62" stroke="${BLUE}" stroke-width="3" stroke-dasharray="9 6" fill="none"/>
      <path d="M100 69 l-14 -7 l4 15z" fill="${BLUE}"/>
      ${T(222, 112, '1 hour 10 minutes', { size: 11, fill: BLUE, bold: true, anchor: 'middle' })}
      ${zone(0, `<circle cx="360" cy="190" r="16" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M350 196 L370 184" stroke="${INK}" stroke-width="3"/>${T(360, 224, 'Home airport', { anchor: 'middle', bold: true })}`, 'Home airport')}
      ${zone(1, `<circle cx="168" cy="160" r="14" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M160 160 H176" stroke="${INK}" stroke-width="3"/>${T(168, 192, 'Cedar Flats', { anchor: 'middle', bold: true })}${T(168, 206, '12 miles south of the route', { anchor: 'middle', size: 10, fill: MUTE })}`, 'Cedar Flats')}
      ${zone(2, `<circle cx="86" cy="62" r="16" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M76 66 L96 58" stroke="${INK}" stroke-width="3"/>${T(86, 34, 'Ridgeview', { anchor: 'middle', bold: true })}`, 'Ridgeview')}
      <path d="M206 132 L196 150" stroke="${MUTE}" stroke-width="1.2" stroke-dasharray="3 3"/>
      ${T(412, 228, 'N ↑', { anchor: 'end', size: 11, fill: MUTE, bold: true })}`;
    return svg(440, 240, v.alt, g);
  },

  // a source line taken apart, and the publications sorted into law, guidance and the test standards
  citation(v, task, seen) {
    const parts = [['PHAK', 'the book'], ['(FAA-H-8083-25C)', 'its edition'], ['Ch. 7, Aircraft Systems', 'the chapter'], ['ACS PA.I.B.R1', 'the test item']];
    return `<div class="jcite-demo" role="img" aria-label="${esc(v.alt)}"><p class="jcl"><span class="jcl-lead">FAA source:</span> ${parts.map(([t, n], i) => `<span class="jcl-part"><span class="jcl-t">${markTerms(t, seen)}</span><span class="jcl-n"><i>${i + 1}</i> ${esc(n)}</span></span>`).join(' ')}</p>
      <div class="jsort"><div><h4>Law</h4><p>${markTerms('14 CFR: the regulations', seen)}</p></div><div><h4>Guidance</h4><p>${markTerms('PHAK, AFH, AIM, Risk Management Handbook', seen)}</p></div><div><h4>Test standards</h4><p>${markTerms('ACS: what the private pilot test expects', seen)}</p></div></div></div>`;
  },

  // an annotated practice briefing: each line is a choice; labels sit under the line they explain
  brief(v, task, seen) {
    return `<div class="jbrief"><p class="jbrief-h">${esc(v.title)}</p><ol>${v.lines.map((l, i) => `<li class="${l.key ? 'key' : ''}">
      <button type="button" class="jhot" data-pick="${i}">${markTerms(l.text, seen, { inControl: true })}</button>
      ${l.key ? '<p class="jkeyline">The kind of line you will need to read most closely</p>' : ''}
      <ul class="jnotes">${l.notes.map(([k, n]) => `<li><b>${esc(GLOSSARY[k].label)}</b> ${esc(n)}</li>`).join('')}</ul></li>`).join('')}</ol></div>`;
  },

  // two lists side by side: the minimums, and a briefing whose rows are the choices
  compare(v, task, seen) {
    const L = v.left, R = v.right;
    return `<div class="jcmp" role="group" aria-label="${esc(v.alt)}"><div><h4>${esc(L.title)}</h4><ul>${L.rows.map(([n, val], i) => `<li data-row="${i}"><span>${esc(n)}</span><b>${esc(val)}</b></li>`).join('')}</ul></div>
      <div><h4>${esc(R.title)}</h4><ul>${R.rows.map(([n, val, i]) => `<li><button type="button" class="jhot" data-pick="${i}"><span>${markTerms(n, seen, { inControl: true })}</span><b>${markTerms(val, seen, { inControl: true })}</b></button></li>`).join('')}</ul></div></div>`;
  },

  message(v) {
    return `<div class="jphone" role="group" aria-label="${esc(v.alt)}"><p class="who">${esc(v.who)} <span>${esc(v.time)}</span></p><p class="bubble">${v.parts.map((p) => (p.pick !== undefined ? `<button type="button" class="jhot inline" data-pick="${p.pick}">${esc(p.text)}</button>` : esc(p.text))).join('')}</p></div>`;
  },

  plans(v) {
    const panel = (x, title, body) => `<g transform="translate(${x} 0)"><rect x="4" y="4" width="138" height="150" rx="10" fill="#fff" stroke="#D3DCE3"/>${T(73, 26, title, { anchor: 'middle', bold: true, size: 11.5 })}${body}</g>`;
    const dep = (x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
    const g = panel(0, 'Go as planned', `${dep(28, 128)}${dep(118, 48)}<path d="M28 128 L118 48" stroke="${BLUE}" stroke-width="2.5"/>${T(118, 72, 'destination', { anchor: 'middle', size: 9.5, fill: MUTE })}`)
      + panel(148, 'Go with a way out', `${dep(28, 128)}${dep(118, 48)}${dep(110, 128)}<path d="M28 128 L64 96" stroke="${BLUE}" stroke-width="2.5"/><path d="M64 96 L118 48" stroke="${BLUE}" stroke-width="2.5"/><path d="M64 96 Q 92 108 110 128" stroke="${AMBER}" stroke-width="2.5" stroke-dasharray="5 4" fill="none"/><path d="M64 88 l6 8 -6 8 -6 -8z" fill="${AMBER}"/>${T(70, 84, 'decision point', { size: 9.5, fill: '#7A5200' })}${T(110, 146, 'alternate', { anchor: 'middle', size: 9.5, fill: MUTE })}`)
      + panel(296, 'Delay', `<circle cx="73" cy="82" r="30" fill="none" stroke="${BLUE}" stroke-width="2.5"/><path d="M73 82 V62 M73 82 L88 92" stroke="${BLUE}" stroke-width="2.5" stroke-linecap="round"/><path d="M40 132 h66" stroke="${INK}" stroke-width="3"/><path d="M60 128 l16 -6 l16 6z" fill="${INK}"/>${T(73, 148, 'on the ground', { anchor: 'middle', size: 9.5, fill: MUTE })}`);
    return svg(444, 160, v.alt, g);
  },

  // the drain photo, and a practice cup with water beads
  fuel(v) {
    const cup = `<rect x="70" y="10" width="80" height="140" rx="8" fill="#F3F7F9" stroke="${INK}" stroke-width="2.5"/>
      ${zone(2, `<rect x="73" y="13" width="74" height="30" fill="#F3F7F9"/>${T(158, 32, 'air', { size: 11, fill: MUTE })}`, 'The top of the cup, above the sample')}
      ${zone(0, `<rect x="73" y="43" width="74" height="86" fill="#7FB6E6"/>`, 'The blue liquid filling most of the cup')}
      ${zone(1, `<rect x="73" y="129" width="74" height="18" fill="#7FB6E6"/><circle cx="92" cy="139" r="6" fill="#E9F3F7" stroke="#A9C3CF"/><circle cx="110" cy="141" r="4.5" fill="#E9F3F7" stroke="#A9C3CF"/><circle cx="125" cy="138" r="6.5" fill="#E9F3F7" stroke="#A9C3CF"/>`, 'The clear beads resting on the bottom')}`;
    return `<div class="jfuel"><div class="jphoto"><img src="img/cessna-preflight.jpg" alt="" width="1200" height="700" loading="lazy"><span class="jpin" style="left:79.3%;top:41.7%"><i>1</i><b class="d">Fuel drains, under the wing</b></span><span class="jpin" style="left:61.8%;top:35.7%"><i>2</i><b class="u">Fuel cap</b></span></div>
      ${svg(220, 160, 'A practice fuel sample cup: blue fuel, with three clear beads resting on the bottom.', cup)}</div>`;
  },

  workload(v) {
    const W = 440, base = 150, bw = 70;
    const g = v.phases.map(([n, h], i) => { const x = 14 + i * 85, hh = Math.round(h * 110); return zone(i, `<rect x="${x}" y="${base - hh}" width="${bw}" height="${hh}" rx="5" fill="${h > 0.8 ? '#A8236E' : h > 0.5 ? '#C98A2B' : '#6FA06B'}" opacity=".85"/><text x="${x + bw / 2}" y="${base + 16}" font-size="10.5" text-anchor="middle" fill="${INK}">${n.split(' and ').map((s, k) => `<tspan x="${x + bw / 2}" dy="${k ? 12 : 0}">${esc(k ? 'and ' + s : s)}</tspan>`).join('')}</text>`, n); }).join('');
    return svg(W, 190, v.alt, `<path d="M8 ${base} H${W - 8}" stroke="${MUTE}"/>${T(8, 14, 'How busy the pilot is', { size: 11, bold: true, fill: MUTE })}${g}`);
  },

  // a radio exchange; the last call's parts are the choices
  radio(v) {
    const [a, b, c] = v.calls, parts = ['Cessna 678AB', 'Runway 22', 'line up and wait'];
    const bubble = (who, html, mine) => `<li class="${mine ? 'me' : ''}"><b>${esc(who)}</b><p>${html}</p></li>`;
    return `<ol class="jradio" aria-label="${esc(v.alt)}">${bubble(a[0], esc(a[1]))}${bubble(b[0], esc(b[1]), true)}${bubble(c[0], `“${parts.map((p, i) => `<button type="button" class="jhot inline" data-pick="${i}">${esc(p)}</button>`).join(', ')}.”`)}</ol>`;
  },

  // a cockpit view with cue boxes; tapping the picture is the "find" task, the button reveals every label
  photo(v) { return shot(v) + (v.alt2 === 'altitude' ? CARD_VISUALS.altitude() : ''); },

  // height above sea level and above the ground, for the takeoff card
  altitude() {
    // drawn to scale: 0.12 px per foot, sea level at y 170, the runway (800 ft) at y 74, the airplane (1,100 ft) at y 38
    const g = `<rect width="440" height="192" fill="#EEF4FA"/><path d="M0 74 H440 V170 H0z" fill="#C9D9B8"/><path d="M0 170 H440" stroke="#7DA5C8" stroke-width="2"/>${T(8, 185, 'sea level', { size: 10, fill: '#3B6E99' })}
      <path d="M40 74 H200" stroke="#59636B" stroke-width="5"/>${T(120, 92, 'runway, 800 feet above sea level', { anchor: 'middle', size: 10.5 })}
      <path d="M200 74 L252 41" stroke="${BLUE}" stroke-width="2" stroke-dasharray="5 4"/><path d="M247 34 l14 1 -7 12z" fill="${BLUE}"/><path d="M262 38 H296" stroke="${MUTE}" stroke-width="1" stroke-dasharray="2 3"/>
      <path d="M278 38 V170" stroke="${MUTE}" stroke-width="1.5"/><path d="M272 38 h12 M272 170 h12" stroke="${MUTE}" stroke-width="1.5"/>${T(300, 132, 'altimeter: 1,100 feet', { size: 10.5, bold: true })}${T(300, 146, '(above sea level)', { size: 10 })}
      <path d="M292 38 V74" stroke="#A8236E" stroke-width="2.5"/><path d="M287 74 h10" stroke="#A8236E" stroke-width="2"/>${T(300, 56, '300 feet above', { size: 10.5, bold: true, fill: '#8A1D5B' })}${T(300, 69, 'the runway', { size: 10.5, bold: true, fill: '#8A1D5B' })}`;
    return `<figure class="jfig2">${svg(440, 192, 'A side view drawn to scale: the runway sits 800 feet above sea level. The airplane climbing above it is 1,100 feet above sea level on the altimeter, which is 300 feet above the runway.', g)}<figcaption>The altimeter counts from sea level, not from the runway: 1,100 − 800 = 300 feet.</figcaption></figure>`;
  },

  closing(v) {
    // to scale along the track: 8.8 px a mile, the airplane's nose at x 66, the storm line at x 330 (30 miles)
    const g = `<rect width="440" height="170" rx="10" fill="#EEF3F7"/>
      <path d="M330 18 v134" stroke="#5B6470" stroke-width="16" stroke-linecap="round" opacity=".55"/>${T(330, 166, 'storm line', { anchor: 'middle', size: 10.5, bold: true })}
      <path d="M154 18 v134" stroke="#A8236E" stroke-width="2" stroke-dasharray="6 5"/>${T(154, 14, '20 miles from the line', { anchor: 'middle', size: 10, fill: '#8A1D5B', bold: true })}
      <path d="M66 86 l-26 -8 v16z" fill="${BLUE}"/>${T(36, 112, 'you, 105 knots →', { anchor: 'start', size: 10.5, fill: BLUE, bold: true })}
      <path d="M66 86 H318" stroke="${MUTE}" stroke-width="1.2"/>${T(242, 80, '30 miles', { anchor: 'middle', size: 11, bold: true })}
      ${T(392, 90, '← 15 knots', { anchor: 'middle', size: 10.5, bold: true, fill: '#5B6470' })}
      <circle cx="66" cy="142" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>${T(78, 146, 'alternate', { size: 10, fill: MUTE })}`;
    return svg(440, 170, v.alt, g);
  },

  // a practice airport: the runway ends are the choices
  airport(v) {
    // drawn true to north (up): runway 4/22 lies along 040°/220°; the wind arrow shows air moving from 210° toward 030°
    const g = `<rect width="440" height="230" rx="10" fill="#E7EFE3"/>
      <path d="M152.5 200.4 L287.5 39.6" stroke="#59636B" stroke-width="20" stroke-linecap="butt"/><path d="M152.5 200.4 L287.5 39.6" stroke="#fff" stroke-width="1.5" stroke-dasharray="10 8"/>
      ${zone(0, `<rect x="94" y="186" width="46" height="32" rx="6" fill="#fff" stroke="${INK}" stroke-width="1.5"/>${T(117, 207, 'Rwy 4', { anchor: 'middle', bold: true, size: 11 })}`, 'Runway 4, landing toward the northeast')}
      ${zone(1, `<rect x="300" y="22" width="56" height="32" rx="6" fill="#fff" stroke="${INK}" stroke-width="1.5"/>${T(328, 43, 'Rwy 22', { anchor: 'middle', bold: true, size: 11 })}`, 'Runway 22, landing toward the southwest')}
      <g transform="translate(52 52)"><circle r="26" fill="#fff" stroke="#C9D3DA"/><path d="M-9 15.6 L4 -6.9" stroke="${INK}" stroke-width="3"/><path d="M9 -15.6 L8.3 -4.4 L-0.3 -9.4z" fill="${INK}"/>${T(0, 44, 'wind 210 at 9', { anchor: 'middle', size: 10.5, bold: true })}${T(0, 57, 'from the southwest', { anchor: 'middle', size: 10 })}</g>
      ${T(430, 222, 'N ↑', { anchor: 'end', size: 11, fill: MUTE, bold: true })}`;
    return svg(440, 230, v.alt, g);
  },
};

// one photo with its cue boxes and a reveal button (n: which photo on the card)
export function shot(v, n = 1) {
  const boxes = v.cues.map((q, i) => `<span class="jcue" data-cue="${i}" style="left:${q.x * 100}%;top:${q.y * 100}%;width:${q.w * 100}%;height:${q.h * 100}%"><b class="${q.side || 'b'}">${esc(q.label)}</b></span>`).join('');
  return `<div class="jshotwrap${n > 1 ? ' small' : ''}"><div class="jshot" data-shot="${n}"><img src="${esc(v.src)}" alt="${esc(v.alt)}" width="${v.w || 1440}" height="${v.h || 855}" loading="lazy">${boxes}</div>
    ${v.caption2 ? `<p class="jshot-cap">${esc(v.caption2)}</p>` : ''}<p class="jreveal"><button type="button" class="jbtn" data-reveal="${n}" aria-pressed="false">${esc(v.reveal || 'Reveal the cue')}</button></p></div>`;
}

// a PAPI picture: four lights, W for white and R for red, left to right as the pilot sees them
export const papiLights = (s) => `<span class="jpapi" aria-hidden="true">${[...s].map((c) => `<i class="${c === 'W' ? 'w' : 'r'}"></i>`).join('')}</span>`;
