// The virtual plotter for Step 4: a clear ruler with the sectional's nautical-mile scale along its left edge and a
// protractor centred on its middle hole, drawn in chart pixels on the chart view. Slide it (drag, or arrow keys),
// turn it (drag the round knob, or [ and ]), and read it like the real tool:
//   course: lay the edge on the course line, slide it along the line until the centre hole sits on a meridian, and
//           read the protractor where the meridian's north end crosses it;
//   distance: put the 0 mark on the departure airport with the edge on the line and read the scale at each point.
// The protractor is a full circle numbered so that the north end of a meridian through the hole reads the course
// directly. (Real plotters use a half circle with two rows of numbers; the PHAK says to follow the plotter's own
// directions, PHAK 16-20.) The scale comes from Figure 78's own scale bar (scenario route.plotter.pxPerNM).
import { norm360 } from './calc.js';

const D2R = Math.PI / 180;
export function createPlotter(cv, { pxPerNM, north = 0, onChange, live } = {}) {
  const P = pxPerNM, LEN = 50, L = LEN * P, WR = 4.4 * P, R = 8.6 * P;
  const st = { x: cv.W / 2, y: cv.H / 2, a: 0, on: false };
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.setAttribute('class', 'plotter'); g.setAttribute('tabindex', '0'); g.setAttribute('role', 'group');
  g.setAttribute('aria-label', 'Plotter. Arrow keys slide it, Shift with an arrow slides it a little. [ and ] turn it one degree, with Shift a tenth.');
  // ---------------------------------------------------------------- the drawing (local: forward is up, the edge is x = 0)
  let body = `<rect class="pl-ruler" data-pl="move" x="0" y="${-L / 2}" width="${WR}" height="${L}" rx="10"/>`;
  for (let n = 0; n <= LEN; n += 0.5) {
    const y = L / 2 - n * P, big = n % 10 === 0, mid = n % 5 === 0, whole = n % 1 === 0, len = big ? 46 : mid ? 32 : whole ? 20 : 10;
    body += `<line class="pl-t${big ? ' b' : ''}" x1="0" y1="${y.toFixed(1)}" x2="${len}" y2="${y.toFixed(1)}"/>`;
    if (big || mid) body += `<text class="pl-n${big ? ' b' : ''}" x="${len + 6}" y="${(y + 9).toFixed(1)}">${n}</text>`;
  }
  body += `<text class="pl-cap" x="${WR - 14}" y="${L / 2 - 30}" transform="rotate(-90 ${WR - 14} ${L / 2 - 30})">NAUTICAL MILES · SECTIONAL 1:500,000</text>`;
  // the protractor: a label at clockwise angle phi from forward reads (360 - phi), so a meridian's north end reads the course
  let ros = `<circle class="pl-rose" data-pl="move" r="${R}"/><circle class="pl-rose-in" r="${R - 62}"/>`;
  for (let d = 0; d < 360; d++) {
    const phi = d * D2R, big = d % 10 === 0, mid = d % 5 === 0, r0 = R - (big ? 40 : mid ? 28 : 16);
    ros += `<line class="pl-d${big ? ' b' : ''}" x1="${(Math.sin(phi) * r0).toFixed(1)}" y1="${(-Math.cos(phi) * r0).toFixed(1)}" x2="${(Math.sin(phi) * R).toFixed(1)}" y2="${(-Math.cos(phi) * R).toFixed(1)}"/>`;
    if (big) { const lab = (360 - d) % 360, rr = R - 56, x = Math.sin(phi) * rr, y = -Math.cos(phi) * rr; ros += `<text class="pl-deg${lab % 30 === 0 ? ' b' : ''}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" transform="rotate(${d} ${x.toFixed(1)} ${y.toFixed(1)})">${String(lab).padStart(3, '0')}</text>`; }
  }
  ros += `<line class="pl-fwd" x1="0" y1="${-R + 62}" x2="0" y2="${-R - 6}"/>`;
  const knob = `<g class="pl-knob" data-pl="turn" transform="translate(${WR / 2} ${-L / 2 - 70})"><circle r="46"/><path d="M-20 4a20 20 0 1 1 8 14" fill="none" stroke-width="7"/><path d="M-30 -2l10 10 9-12z" class="ar"/></g>`;
  g.innerHTML = `<g class="pl-rot">${body}${ros}<circle class="pl-hole" r="9"/><circle class="pl-hole-in" r="2.5"/>${knob}</g>`;
  const rot = g.querySelector('.pl-rot');
  function draw() {
    g.setAttribute('transform', `translate(${st.x.toFixed(1)} ${st.y.toFixed(1)})`);
    rot.setAttribute('transform', `rotate(${st.a.toFixed(2)})`);
    g.style.display = st.on ? '' : 'none';
    onChange?.(state());
  }
  // ---------------------------------------------------------------- reading it (the "reading aid" and the tests)
  const fwd = () => ({ x: Math.sin(st.a * D2R), y: -Math.cos(st.a * D2R) });
  /** where the 0 mark is, in chart pixels */
  const zero = () => { const f = fwd(); return { x: st.x - f.x * L / 2, y: st.y - f.y * L / 2 }; };
  /** a chart point's reading on the scale (NM from 0) and its distance off the edge (NM, + to the scale's side) */
  function scaleAt(p) { const z = zero(), f = fwd(), dx = p.x - z.x, dy = p.y - z.y; return { nm: (dx * f.x + dy * f.y) / P, off: (dx * -f.y + dy * f.x) / P }; }
  /** the protractor's reading where a true-north line through the hole crosses it */
  const course = () => norm360(st.a - north);
  const state = () => ({ ...st, course: course(), zero: zero() });

  // ---------------------------------------------------------------- dragging and the keyboard
  let drag = null;
  const prevDown = cv.onpointerdown, prevMove = cv.onpointermove, prevUp = cv.onpointerup;
  cv.onpointerdown = (e, p) => {
    const t = st.on && e.target.closest?.('[data-pl]');
    if (!t) return prevDown?.(e, p);
    e.preventDefault(); cv.box.setPointerCapture(e.pointerId); g.classList.add('drag');
    drag = t.dataset.pl === 'turn' ? { turn: true, id: e.pointerId } : { id: e.pointerId, dx: p.x - st.x, dy: p.y - st.y };
    return true;
  };
  cv.onpointermove = (e, p) => {
    if (!drag || drag.id !== e.pointerId) return prevMove?.(e, p);
    if (drag.turn) st.a = norm360(Math.atan2(p.x - st.x, -(p.y - st.y)) / D2R);
    else { st.x = p.x - drag.dx; st.y = p.y - drag.dy; }
    draw();
  };
  cv.onpointerup = (e, p) => { if (!drag || drag.id !== e.pointerId) return prevUp?.(e, p); drag = null; g.classList.remove('drag'); say(); };
  g.addEventListener('keydown', (e) => {
    const s = e.shiftKey ? 0.1 : 1, mv = (e.shiftKey ? 0.2 : 1) * P;
    const m = { ArrowLeft: [-mv, 0], ArrowRight: [mv, 0], ArrowUp: [0, -mv], ArrowDown: [0, mv] }[e.key];
    if (m) { st.x += m[0]; st.y += m[1]; }
    else if (e.key === ']' || e.key === '}') st.a = norm360(st.a + s);
    else if (e.key === '[' || e.key === '{') st.a = norm360(st.a - s);
    else return;
    e.preventDefault(); e.stopPropagation(); draw(); say();
  });
  let sayT = 0;
  const say = () => { if (!live) return; clearTimeout(sayT); sayT = setTimeout(() => { live.textContent = `Plotter turned to ${st.a.toFixed(1)} degrees on the page.`; }, 400); };
  cv.tools.appendChild(g);
  draw();
  return {
    el: g, state, scaleAt, course, zero,
    show(on = true) { st.on = on; draw(); },
    get on() { return st.on; },
    /** put it somewhere: { x, y } is the centre hole; a is the edge's direction on the page, clockwise from up */
    place(o) { Object.assign(st, o); draw(); },
    /** the 0 mark at p, the edge pointing at q (for "Show me" and the tests) */
    zeroOn(p, q) { const a = Math.atan2(q.x - p.x, -(q.y - p.y)); st.a = norm360(a / D2R); st.x = p.x + Math.sin(a) * L / 2; st.y = p.y - Math.cos(a) * L / 2; draw(); },
    /** slide along the edge until the centre hole is on the vertical line through x = mx (a meridian) */
    holeOnMeridian(lineAt) { const f = fwd(), m = lineAt; const t = ((m.x - st.x) * Math.cos(north * D2R) + (m.y - st.y) * Math.sin(north * D2R)) / (f.x * Math.cos(north * D2R) + f.y * Math.sin(north * D2R)); st.x += f.x * t; st.y += f.y * t; draw(); },
    destroy() { g.remove(); cv.onpointerdown = prevDown; cv.onpointermove = prevMove; cv.onpointerup = prevUp; },
    LEN, P,
  };
}
