// Section 9, Part 5: the VOR instrument, drawn in SVG. A course card under a top index (the course set with the OBS
// knob), a needle that swings left and right across the dots, and the TO / FROM / OFF flag.
// The scale is the FAA's (IFH FAA-H-8083-15B, 9-11): the outer edge of the center circle is 2° off course, each dot
// 2° more, and the needle at its stop means 12° or more. The needle shows where the selected course line is, as if you
// flew that course; the airplane's heading does not move it (PHAK 16-24).
// The knob: drag it round, use the mouse wheel, the arrow keys (1°; Shift 10°) or the − / + buttons.
import { needleWords } from './vormath.js';
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, a = {}, p = null) => { const e = document.createElementNS(NS, tag); for (const k in a) if (a[k] != null) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
const d3 = (d) => String(Math.round(((d % 360) + 360) % 360) || 360).padStart(3, '0');
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// host: an element; opts: { obs, knob (true: the student turns it), size, onObs(obs), label, still (true: the needle jumps to its place, for videos) }
export function createCDI(host, { obs = 360, knob = true, size = 220, onObs = null, label = 'VOR course deviation indicator', still = false } = {}) {
  const st = { obs: norm(obs), flag: 'OFF', dev: 0, shown: 0, raf: 0 };
  const box = document.createElement('div'); box.className = 'cdi' + (knob ? ' has-knob' : ''); host.appendChild(box);
  const svg = el('svg', { viewBox: '-110 -110 220 220', width: size, height: size, role: 'img', 'aria-label': label }, box);
  // the case and the face
  el('circle', { r: 108, fill: '#1b222a', stroke: '#0c1015', 'stroke-width': 2 }, svg);
  el('circle', { r: 98, fill: '#0f1419' }, svg);
  const card = el('g', { class: 'cdi-card' }, svg);
  for (let d = 0; d < 360; d += 5) {
    const a = d * Math.PI / 180, r0 = d % 30 === 0 ? 80 : d % 10 === 0 ? 84 : 88;
    el('line', { x1: Math.sin(a) * r0, y1: -Math.cos(a) * r0, x2: Math.sin(a) * 96, y2: -Math.cos(a) * 96, stroke: '#e9eef3', 'stroke-width': d % 10 === 0 ? 1.8 : 1 }, card);
    if (d % 30 === 0) { const t = el('text', { x: Math.sin(a) * 69, y: -Math.cos(a) * 69 + 4.5, 'font-size': 13, 'font-weight': 700, fill: '#e9eef3', 'text-anchor': 'middle', transform: `rotate(${d} ${Math.sin(a) * 69} ${-Math.cos(a) * 69})` }, card); t.textContent = d === 0 ? 'N' : d === 90 ? 'E' : d === 180 ? 'S' : d === 270 ? 'W' : String(d / 10); }
  }
  // the top index (the course set) and the bottom (its reciprocal)
  el('path', { d: 'M0,-99L-7,-111L7,-111Z', fill: '#ffd166' }, svg);
  el('path', { d: 'M0,99L-5,108L5,108Z', fill: '#9aa5b1' }, svg);
  // dots: the center circle (2°), then one dot every 2° (IFH 9-11); u px per 2°
  const u = 10;
  el('circle', { r: u, fill: 'none', stroke: '#e9eef3', 'stroke-width': 1.6 }, svg);
  for (const k of [2, 3, 4, 5]) for (const s of [-1, 1]) el('circle', { cx: s * k * u, cy: 0, r: 2.6, fill: '#e9eef3' }, svg);
  // the TO / FROM / OFF flag window
  const flagBox = el('g', { transform: 'translate(34,-36)' }, svg);
  el('rect', { x: -19, y: -10, width: 38, height: 20, rx: 3, fill: '#05080b', stroke: '#2b3540' }, flagBox);
  const flagBg = el('rect', { x: -17, y: -8, width: 34, height: 16, rx: 2, fill: '#c62828' }, flagBox);
  const flagT = el('text', { x: 0, y: 4.5, 'font-size': 11.5, 'font-weight': 800, 'text-anchor': 'middle', fill: '#fff' }, flagBox); flagT.textContent = 'OFF';
  // the course window: the selected course in figures
  const cw = el('g', { transform: 'translate(0,-46)' }, svg);
  el('rect', { x: -20, y: -11, width: 40, height: 20, rx: 3, fill: '#05080b', stroke: '#2b3540' }, cw);
  const cwT = el('text', { x: 0, y: 4.5, 'font-size': 14, 'font-weight': 800, 'text-anchor': 'middle', fill: '#ffd166', 'font-variant-numeric': 'tabular-nums' }, cw);
  // the needle, hinged at the top
  const needle = el('line', { x1: 0, y1: -62, x2: 0, y2: 62, stroke: '#ffffff', 'stroke-width': 4, 'stroke-linecap': 'round' }, svg);
  el('circle', { r: 4, cy: 70, fill: '#ffd166' }, svg);
  // the little airplane at the center (fixed: the instrument does not know the heading)
  el('path', { d: 'M0,-9L2,-2L10,1L10,3L2,2L1.5,7L5,9L5,10.5L0,9.5L-5,10.5L-5,9L-1.5,7L-2,2L-10,3L-10,1L-2,-2Z', fill: '#ffd166', opacity: 0.85 }, svg);

  // the knob and its buttons
  let knobEl = null;
  if (knob) {
    const row = document.createElement('div'); row.className = 'cdi-knob-row';
    row.innerHTML = `<button type="button" class="small" data-obs="-10" aria-label="Course selector minus 10 degrees">−10</button><button type="button" class="small" data-obs="-1" aria-label="Course selector minus 1 degree">−1</button>
      <span class="cdi-knob" role="slider" tabindex="0" aria-label="Course selector (OBS knob)" aria-valuemin="1" aria-valuemax="360"><svg viewBox="-20 -20 40 40" width="44" height="44" aria-hidden="true"><circle r="18" fill="#2a333d" stroke="#0c1015" stroke-width="2"/><g class="kmark">${Array.from({ length: 12 }, (_, i) => `<line x1="0" y1="-17" x2="0" y2="-12" stroke="#cfd8e1" stroke-width="2" transform="rotate(${i * 30})"/>`).join('')}</g><text y="4" font-size="9" font-weight="800" fill="#cfd8e1" text-anchor="middle">OBS</text></svg></span>
      <button type="button" class="small" data-obs="1" aria-label="Course selector plus 1 degree">+1</button><button type="button" class="small" data-obs="10" aria-label="Course selector plus 10 degrees">+10</button>`;
    box.appendChild(row); knobEl = row.querySelector('.cdi-knob');
    row.addEventListener('click', (e) => { const b = e.target.closest('[data-obs]'); if (b) setObs(st.obs + +b.dataset.obs, true); });
    knobEl.addEventListener('keydown', (e) => {
      const k = e.key, step = e.shiftKey ? 10 : 1;
      if (k === 'ArrowRight' || k === 'ArrowUp') { setObs(st.obs + step, true); e.preventDefault(); }
      else if (k === 'ArrowLeft' || k === 'ArrowDown') { setObs(st.obs - step, true); e.preventDefault(); }
      else if (k === 'PageUp') { setObs(st.obs + 10, true); e.preventDefault(); } else if (k === 'PageDown') { setObs(st.obs - 10, true); e.preventDefault(); }
    });
    knobEl.addEventListener('wheel', (e) => { e.preventDefault(); setObs(st.obs + (e.deltaY < 0 ? 1 : -1) * (e.shiftKey ? 10 : 1), true); }, { passive: false });
    // drag round the knob: each 6° of the pointer's angle is 1° of course (a fine knob)
    let drag = null;
    knobEl.addEventListener('pointerdown', (e) => { const r = knobEl.getBoundingClientRect(); drag = { cx: r.left + r.width / 2, cy: r.top + r.height / 2, a: null, acc: 0, id: e.pointerId }; knobEl.setPointerCapture(e.pointerId); e.preventDefault(); });
    knobEl.addEventListener('pointermove', (e) => { if (!drag || e.pointerId !== drag.id) return; const a = Math.atan2(e.clientX - drag.cx, -(e.clientY - drag.cy)) * 180 / Math.PI;
      if (drag.a != null) { let da = a - drag.a; if (da > 180) da -= 360; if (da < -180) da += 360; drag.acc += da / 3; const n = Math.trunc(drag.acc); if (n) { drag.acc -= n; setObs(st.obs + n, true); } } drag.a = a; });
    const up = (e) => { if (drag && e.pointerId === drag.id) drag = null; };
    knobEl.addEventListener('pointerup', up); knobEl.addEventListener('pointercancel', up);
  }
  function norm(d) { return Math.round(((d % 360) + 360) % 360) || 360; }
  function setObs(d, byUser = false) { st.obs = norm(d); draw(); if (byUser && onObs) onObs(st.obs); }
  // the reading: { flag, dev } from vormath.cdi()
  function set(c) { st.flag = c.flag; st.dev = c.flag === 'OFF' ? 0 : c.dev; animate(); flagT.textContent = c.flag === 'FROM' ? 'FR' : c.flag; flagBg.setAttribute('fill', c.flag === 'OFF' ? '#c62828' : '#f2f4f6'); flagT.setAttribute('fill', c.flag === 'OFF' ? '#fff' : '#0b0f14');
    svg.setAttribute('aria-label', `${label}: course ${d3(st.obs)}, ${c.flag === 'OFF' ? 'flag OFF (no usable signal here)' : `${c.flag === 'FROM' ? 'FROM' : 'TO'}, needle ${needleWords(st.dev)}`}`); }
  function draw() { card.setAttribute('transform', `rotate(${-st.obs})`); cwT.textContent = d3(st.obs); if (knobEl) { knobEl.setAttribute('aria-valuenow', String(st.obs)); knobEl.setAttribute('aria-valuetext', `${d3(st.obs)} degrees`); knobEl.querySelector('.kmark').setAttribute('transform', `rotate(${st.obs * 3})`); } }
  // the needle moves smoothly (a real one swings), at once with reduced motion
  function animate() {
    st.target = Math.max(-12, Math.min(12, st.dev)) / 2 * u;
    if (still || RM() || document.hidden) { st.shown = st.target; place(); return; }
    if (st.raf) return;
    const step = () => { st.raf = 0; const d = st.target - st.shown; st.shown += Math.abs(d) < 0.3 ? d : d * 0.25; place(); if (Math.abs(st.target - st.shown) > 0.05) st.raf = requestAnimationFrame(step); };
    st.raf = requestAnimationFrame(step);
  }
  function place() { needle.setAttribute('x1', st.shown.toFixed(2)); needle.setAttribute('x2', st.shown.toFixed(2)); }
  draw(); set({ flag: 'OFF', dev: 0 });
  return { el: box, set, setObs: (d) => setObs(d, false), get obs() { return st.obs; }, get reading() { return { flag: st.flag, dev: st.dev }; }, focusKnob: () => knobEl?.focus(), dispose() { cancelAnimationFrame(st.raf); box.remove(); } };
}
