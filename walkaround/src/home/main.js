// The homepage's live 3D stage (bundled into ../assets/home3d.js by build-home.mjs). The page (assets/course.js) shows
// a still picture of the same scene first and loads this only when it can: a wide screen with WebGL, or a tap on
// "Turn it in 3D". The canvas fades in over the picture once its first frame is drawn. If anything fails, the picture
// simply stays. window.AAStage: mount(host), focus(sectionId | 'home').
import { createStage } from './stage.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let st = null, canvas = null, host = null, raf = 0, lastT = 0, onScreen = true, want = 'home', ro = null, io = null, failed = false, started = false;

function loop(t) {
  raf = requestAnimationFrame(loop);
  if (!st || !host || !host.isConnected || document.hidden || !onScreen) { lastT = t; return; }
  const dt = Math.min(0.05, lastT ? (t - lastT) / 1000 : 0.016); lastT = t;
  st.update(dt); st.render();
  if (!host.classList.contains('live')) { host.classList.add('live'); host.dispatchEvent(new CustomEvent('stage:live', { bubbles: true })); }
}
function size() { if (!st || !host) return; const r = host.getBoundingClientRect(); if (r.width > 10 && r.height > 10) st.resize(Math.round(r.width), Math.round(r.height), r.width >= 600 ? 0.07 : 0); }
function watch() {
  ro?.disconnect(); io?.disconnect();
  ro = new ResizeObserver(size); ro.observe(host);
  io = new IntersectionObserver((es) => { onScreen = es.some((e) => e.isIntersecting); }, { threshold: 0.01 }); io.observe(host);
}
// drag to turn the airplane; on a touch screen only sideways drags are ours, so the page still scrolls
function bindDrag(el) {
  let id = null, x = 0, y = 0;
  el.addEventListener('pointerdown', (e) => { if (e.button > 0) return; id = e.pointerId; x = e.clientX; y = e.clientY; el.setPointerCapture(id); el.classList.add('grabbing'); });
  el.addEventListener('pointermove', (e) => { if (e.pointerId !== id || !st) return; const dx = e.clientX - x, dy = e.clientY - y; x = e.clientX; y = e.clientY; st.drag(dx, e.pointerType === 'touch' ? 0 : dy); host?.classList.add('dragged'); });
  const up = (e) => { if (e.pointerId !== id) return; id = null; el.classList.remove('grabbing'); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  // keyboard: the stage can take focus; arrow keys turn it
  el.addEventListener('keydown', (e) => { if (!st) return; if (e.key === 'ArrowLeft') { st.drag(-40, 0); e.preventDefault(); } else if (e.key === 'ArrowRight') { st.drag(40, 0); e.preventDefault(); } });
}

async function start() {
  started = true;
  canvas = document.createElement('canvas'); canvas.className = 'stage-canvas'; canvas.setAttribute('aria-hidden', 'true');
  host.querySelector('.stage-media')?.appendChild(canvas);
  host.classList.add('loading3d');
  try {
    st = await createStage({ canvas, base: 'walkaround/models/', pixelRatio: Math.min(window.devicePixelRatio || 1, 2) });
  } catch (e) {
    failed = true; console.warn('Home stage: the 3D Cessna could not be shown; the picture stays.', e);
    canvas.remove(); host.classList.remove('loading3d'); host.classList.add('no3d'); return;
  }
  host.classList.remove('loading3d');
  if (reduce) st.setSpin(false);
  window.__stage = st;
  bindDrag(canvas); watch(); size(); st.focus(want); st.update(0.016, { snap: true });
  raf = requestAnimationFrame(loop);
}

window.AAStage = {
  // a new home page puts its stage in a new element: move the same canvas (and its loaded airplane) there
  mount(el) {
    if (failed || !el) return;
    host = el;
    if (!started) { start(); return; }
    if (canvas) { el.querySelector('.stage-media')?.appendChild(canvas); watch(); size(); if (st) el.classList.add('live'); }
  },
  focus(id) { want = id || 'home'; if (st) st.focus(want); if (st && reduce) st.update(0.016, { snap: true }); },
  get ready() { return !!st; },
  get failed() { return failed; },
};
document.dispatchEvent(new CustomEvent('aastage:ready'));
