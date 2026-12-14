// Section 9, Part 2: small pictures in the step card that the student can poke.
//   triangle   the wind triangle for the practice leg: drag the wind (or use the two sliders) and read the wind
//              correction angle, the true heading and the groundspeed; the 3D Cessna crabs to match
//   north      true north and magnetic north on the leg: 10° West here, 9° East in the PHAK's example
//   usa        a sketch of the lower 48 with the agonic line where PHAK 16-7 puts it (roughly; not to scale)
// Each widget: html(state) -> markup, mount(el, { onChange }) -> wires it. No three.js here; the page moves the 3D.
import { esc } from '../airspace/ui-common.js';
import { windTri, d3, sdiff, norm360, TRIP } from './navmath.js';

const D2R = Math.PI / 180;
const f0 = (v) => Math.round(v).toLocaleString('en-US');
const chipT = (d) => `${d3(d)}°<span class="unit u-t" title="true">T</span>`;
const chipM = (d) => `${d3(d)}°<span class="unit u-m" title="magnetic">M</span>`;

// ---------------------------------------------------------------- the wind triangle
// The picture is the PHAK's (16-13 to 16-15): the airplane's own motion through the air (true heading, TAS) plus the
// air's motion (the wind) makes the motion over the ground (the course, at the groundspeed).
export function triangle(state = {}) {
  const tc = TRIP.L.tc, tas = TRIP.tas, w = { dir: state.dir ?? TRIP.wind.dir, spd: state.spd ?? TRIP.wind.spd };
  const W = windTri(tc, tas, w);
  const K = 1.12, O = [328, 150];                      // px per knot; where the ground line starts (right: this course goes west)
  const v = (deg, len, from) => [from[0] + Math.sin(deg * D2R) * len * K, from[1] - Math.cos(deg * D2R) * len * K];
  let tri = '';
  if (W) {
    const H = v(W.th, tas, O), G = v(tc, W.gs, O);
    tri = `<line x1="${O[0]}" y1="${O[1]}" x2="${G[0].toFixed(1)}" y2="${G[1].toFixed(1)}" class="t-gs" marker-end="url(#ah-g)"/>
      <line x1="${O[0]}" y1="${O[1]}" x2="${H[0].toFixed(1)}" y2="${H[1].toFixed(1)}" class="t-h" marker-end="url(#ah-p)"/>
      ${w.spd > 0.5 ? `<line x1="${H[0].toFixed(1)}" y1="${H[1].toFixed(1)}" x2="${G[0].toFixed(1)}" y2="${G[1].toFixed(1)}" class="t-w" marker-end="url(#ah-b)"/>` : ''}
      <text x="${((O[0] + H[0]) / 2).toFixed(1)}" y="${((O[1] + H[1]) / 2 - 9).toFixed(1)}" class="t-lh">heading, TAS</text>
      <text x="${((O[0] + G[0]) / 2).toFixed(1)}" y="${((O[1] + G[1]) / 2 + 17).toFixed(1)}" class="t-lg">course, GS</text>`;
  }
  // the wind rose on the left: drag the tail of the arrow; it blows from the tail toward the centre
  const C = [70, 92], R = 52, tail = [C[0] + Math.sin(w.dir * D2R) * w.spd / 40 * R, C[1] - Math.cos(w.dir * D2R) * w.spd / 40 * R];
  const rose = `<circle cx="${C[0]}" cy="${C[1]}" r="${R}" class="t-rose"/><circle cx="${C[0]}" cy="${C[1]}" r="${R / 2}" class="t-rose2"/>
    ${['N', 'E', 'S', 'W'].map((l, i) => { const [x, y] = [C[0] + Math.sin(i * 90 * D2R) * (R + 9), C[1] - Math.cos(i * 90 * D2R) * (R + 9) + 4]; return `<text x="${x}" y="${y}" class="t-cardinal">${l}</text>`; }).join('')}
    ${w.spd > 0.5 ? `<line x1="${tail[0].toFixed(1)}" y1="${tail[1].toFixed(1)}" x2="${C[0]}" y2="${C[1]}" class="t-w" marker-end="url(#ah-b)"/>` : ''}
    <circle cx="${tail[0].toFixed(1)}" cy="${tail[1].toFixed(1)}" r="9" class="t-grab" data-tgrab/>
    <text x="${C[0]}" y="${C[1] + R + 24}" class="t-cap">Wind: drag the dot</text>`;
  const side = W ? (W.wca > 0.5 ? 'right' : W.wca < -0.5 ? 'left' : 'none') : '';
  return `<div class="tri" data-widget="triangle">
    <svg viewBox="0 0 340 230" class="tri-svg" aria-hidden="true">
      <defs>${[['g', '#66D69B'], ['p', '#FFB347'], ['b', '#8BBDF2']].map(([k, c]) => `<marker id="ah-${k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`).join('')}</defs>
      ${rose}<g>${tri}</g>
      <text x="336" y="16" class="t-n">↑ true north</text>
    </svg>
    <div class="tri-in">
      <label>Wind from <input type="range" min="0" max="355" step="5" value="${w.dir}" data-tri="dir" aria-valuetext="${d3(w.dir)} degrees true"><output>${chipT(w.dir || 360)}</output></label>
      <label>Wind speed <input type="range" min="0" max="40" step="1" value="${w.spd}" data-tri="spd" aria-valuetext="${w.spd} knots"><output>${w.spd} kt</output></label>
    </div>
    ${W ? `<dl class="tri-out" aria-live="polite"><div><dt>Wind correction</dt><dd>${f0(Math.abs(W.wca))}° ${side === 'none' ? '' : side}</dd></div><div><dt>True heading</dt><dd>${chipT(W.th)}</dd></div><div><dt>Groundspeed</dt><dd>${f0(W.gs)} kt</dd></div></dl>
      <p class="muted tri-say">${Math.abs(W.wca) < 0.5 ? 'With the wind straight along the course, there is nothing to correct: only the groundspeed changes.' : `The wind comes from the ${side === 'right' ? 'right' : 'left'} of the course, so the nose turns ${side} into it: ${side === 'right' ? 'add' : 'subtract'} the angle. ${W.head > 0.5 ? `It is also partly a headwind, so the groundspeed is lower than the ${tas} KTAS.` : W.head < -0.5 ? `It is also partly a tailwind, so the groundspeed is higher than the ${tas} KTAS.` : ''}`}</p>`
      : '<p class="tri-say">The crosswind is stronger than the airspeed here: no heading would hold this course.</p>'}
  </div>`;
}
export function mountTriangle(el, { onChange } = {}) {
  const st = {}; let q = 0;
  const at = (e) => { const s = el.querySelector('[data-widget="triangle"] svg'); if (!s) return null; const r = s.getBoundingClientRect(), x = (e.clientX - r.left) * 340 / r.width - 70, y = (e.clientY - r.top) * 230 / r.height - 92;
    return { dir: norm360(Math.round(Math.atan2(x, -y) / D2R / 5) * 5) || 0, spd: Math.max(0, Math.min(40, Math.round(Math.hypot(x, y) / 52 * 40))) }; };
  function wire() {
    const b = el.querySelector('[data-widget="triangle"]'); if (!b) return;
    st.dir = +b.querySelector('[data-tri="dir"]').value; st.spd = +b.querySelector('[data-tri="spd"]').value;
    b.addEventListener('input', (e) => { const k = e.target.dataset.tri; if (!k) return; st[k] = +e.target.value; redraw(k); });
    b.querySelector('[data-tgrab]').addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const mv = (ev) => { const p = at(ev); if (!p || (p.dir === st.dir && p.spd === st.spd)) return; st.dir = p.dir; st.spd = p.spd; if (!q) q = requestAnimationFrame(() => { q = 0; redraw(); }); };
      const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
      addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    });
  }
  function redraw(focus) {
    const b = el.querySelector('[data-widget="triangle"]'); if (!b) return;
    const tmp = document.createElement('div'); tmp.innerHTML = triangle(st); b.replaceWith(tmp.firstElementChild); wire();
    if (focus) el.querySelector(`[data-tri="${focus}"]`)?.focus();
    onChange?.({ ...st });
  }
  wire();
}

// ---------------------------------------------------------------- true north and magnetic north
// 'W': this region, 10° West: magnetic north is west of true north, so magnetic numbers are bigger (add).
// 'E': PHAK 16-7's example, 9° East: magnetic north is east of true north, so magnetic numbers are smaller (subtract).
export function north(state = {}) {
  const ex = state.ex === 'E' ? 'E' : 'W', varDeg = ex === 'W' ? 10 : 9, mnAt = ex === 'W' ? -varDeg : varDeg;
  const tc = ex === 'W' ? Math.round(TRIP.L.tc) : 90, mc = ex === 'W' ? tc + 10 : tc - 9;
  const C = [150, 128], R = 96, p = (a, r) => [C[0] + Math.sin(a * D2R) * r, C[1] - Math.cos(a * D2R) * r];
  const arc = (a0, a1, r, cls) => { const n = 24, pts = []; for (let i = 0; i <= n; i++) pts.push(p(a0 + (sdiff(a1, a0)) * i / n, r)); return `<polyline points="${pts.map((q) => q.map((x) => x.toFixed(1)).join(',')).join(' ')}" class="${cls}"/>`; };
  const [tx, ty] = p(0, R), [mx, my] = p(mnAt, R), [cx, cy] = p(tc, R * 0.98);
  return `<div class="northw" data-widget="north">
    <div class="seg" role="group" aria-label="Which example"><button type="button" data-north="W" aria-pressed="${ex === 'W'}">10° West (this region)</button><button type="button" data-north="E" aria-pressed="${ex === 'E'}">9° East (PHAK example)</button></div>
    <svg viewBox="0 0 300 250" aria-hidden="true">
      <circle cx="${C[0]}" cy="${C[1]}" r="${R}" class="n-rose"/>
      ${arc(0, mnAt, R * 0.42, 'n-var')}
      <line x1="${C[0]}" y1="${C[1]}" x2="${tx}" y2="${ty}" class="n-tn"/><text x="${tx}" y="${ty - 8}" class="n-lt">TN</text>
      <line x1="${C[0]}" y1="${C[1]}" x2="${mx.toFixed(1)}" y2="${my.toFixed(1)}" class="n-mn"/><text x="${(mx + (ex === 'W' ? -10 : 10)).toFixed(1)}" y="${(my - 6).toFixed(1)}" class="n-lm">MN</text>
      <line x1="${C[0]}" y1="${C[1]}" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}" class="n-course" marker-end="url(#ah-c)"/>
      <defs><marker id="ah-c" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#fff"/></marker></defs>
      <text x="${C[0]}" y="${C[1] + R + 20}" class="n-cap">Course ${d3(tc)} from TN · ${d3(mc)} from MN</text>
      <text x="${(p(mnAt / 2, R * 0.42 + 12)[0]).toFixed(1)}" y="${(p(mnAt / 2, R * 0.42 + 12)[1]).toFixed(1)}" class="n-vt">${varDeg}°</text>
    </svg>
    <p class="say">${ex === 'W'
      ? `Here magnetic north is 10° <b>west</b> of true north. Measured from it, every direction is 10° bigger: ${chipT(tc)} is ${chipM(mc)}. <b>West is best: add.</b>`
      : `In the PHAK’s example magnetic north is 9° <b>east</b> of true north. Every direction is 9° smaller: ${chipT(90)} is ${chipM(81)}, and ${chipT(360)} is ${chipM(351)}. <b>East is least: subtract.</b>`}</p>
  </div>`;
}
export function mountNorth(el, { onChange } = {}) {
  el.querySelector('[data-widget="north"]')?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-north]'); if (!b) return;
    const box = el.querySelector('[data-widget="north"]'), tmp = document.createElement('div'); tmp.innerHTML = north({ ex: b.dataset.north });
    box.replaceWith(tmp.firstElementChild); mountNorth(el, { onChange }); el.querySelector(`[data-north="${b.dataset.north}"]`)?.focus(); onChange?.({ ex: b.dataset.north });
  });
}

// ---------------------------------------------------------------- the lower 48 and the agonic line (PHAK 16-7)
// The outline is a rough sketch (about 60 points). The agonic line is drawn where PHAK 16-7 says it runs: "roughly west
// of the Great Lakes, south through Wisconsin, Illinois, western Tennessee, and along the border of Mississippi and
// Alabama." Lines move a little every year; that is why sectionals print the current value.
const US = [[-124.7, 48.4], [-123.1, 49], [-95.2, 49], [-95.2, 49.4], [-94.8, 48.8], [-89.6, 48], [-84.8, 46.5], [-83.6, 46.1], [-82.5, 45.3], [-82.4, 43], [-83.1, 42], [-81.2, 42.6], [-79, 42.9], [-79, 43.3], [-76.5, 43.5], [-75, 45], [-71.5, 45], [-70.6, 45.9], [-70, 46.7], [-69.2, 47.45], [-67.8, 47.1], [-67, 44.8], [-68.8, 44.3], [-70.2, 43.6], [-70.6, 42.6], [-70, 41.7], [-71.9, 41.3], [-74, 40.6], [-74.9, 38.9], [-75.5, 38.4], [-76, 36.9], [-75.5, 35.2], [-77.9, 33.9], [-79.9, 32.7], [-81.4, 30.4], [-80, 26.7], [-80.4, 25.2], [-81.8, 26.1], [-82.7, 28], [-83.6, 29.9], [-85.4, 29.7], [-87.6, 30.3], [-89.6, 30.2], [-89.2, 29.1], [-91, 29.5], [-93.8, 29.7], [-95, 29.3], [-97.4, 27.8], [-97.2, 25.9], [-99.5, 27.5], [-101.4, 29.8], [-103, 29], [-104.5, 29.6], [-106.5, 31.8], [-108.2, 31.8], [-108.2, 31.3], [-111.1, 31.3], [-114.8, 32.5], [-117.1, 32.5], [-118.5, 34], [-120.6, 34.6], [-122.5, 37.7], [-124.2, 40.4], [-124.5, 43], [-124, 46.2]];
const AGONIC = [[-90.3, 48.6], [-89.9, 46.6], [-89.6, 44.5], [-89.2, 41.8], [-88.9, 39], [-88.7, 36.6], [-88.5, 35], [-88.3, 32.6], [-88.2, 30.4]];
export function usa() {
  const k = 6.6, P = ([lo, la]) => [((lo + 125) * Math.cos(38 * D2R) * k + 8).toFixed(1), ((49.6 - la) * k + 8).toFixed(1)];
  const path = (pts, close) => 'M' + pts.map((q) => P(q).join(' ')).join('L') + (close ? 'Z' : '');
  const [ax, ay] = P(AGONIC[0]), [wx, wy] = P([-114, 41]), [ex, ey] = P([-79, 37.5]);
  return `<figure class="usa" data-widget="usa">
    <svg viewBox="0 0 320 185" role="img" aria-label="Sketch of the lower 48 states with the agonic line running from west of the Great Lakes south to the Gulf coast at the Mississippi and Alabama border">
      <path d="${path(US, true)}" class="us-land"/>
      <path d="${path(AGONIC)}" class="us-agonic"/>
      <text x="${(+ax + 6).toFixed(1)}" y="${(+ay + 4).toFixed(1)}" class="us-lab">0° agonic line</text>
      <text x="${wx}" y="${wy}" class="us-e">compass points</text><text x="${wx}" y="${(+wy + 12).toFixed(1)}" class="us-e">east of true north</text>
      <text x="${ex}" y="${ey}" class="us-w">compass points</text><text x="${ex}" y="${(+ey + 12).toFixed(1)}" class="us-w">west of true north</text>
    </svg>
    <figcaption>Sketch, not to scale. The agonic line where the PHAK puts it: roughly west of the Great Lakes, south through Wisconsin, Illinois, western Tennessee and along the Mississippi–Alabama border. West of it, variation is east (subtract); east of it, variation is west (add).</figcaption>
  </figure>`;
}

export const WIDGETS = { triangle: { html: triangle, mount: mountTriangle }, north: { html: north, mount: mountNorth }, usa: { html: usa, mount: () => {} } };
export { esc };
