// A bare page with only the stage, for the capture script (capture-home.cjs): ?shot=<id>&w=&h=&dpr=
// It draws the scene exactly as the homepage does, settles every prop and light, and tells the script when it's done.
import { createStage } from './stage.js';
const q = new URLSearchParams(location.search);
const w = +q.get('w') || 1200, h = +q.get('h') || 1200, dpr = +q.get('dpr') || 1;
const canvas = document.createElement('canvas'); canvas.style.cssText = `width:${w}px;height:${h}px;display:block`; document.body.appendChild(canvas);
createStage({ canvas, base: '../models/', pixelRatio: dpr, shadow: 4096 }).then((st) => {
  window.__stage = st; st.resize(w, h, +(q.get('lift') || 0)); st.setSpin(false);
  const go = (id, yaw) => { st.focus(id); if (yaw != null) st.setYaw(yaw); st.update(0.016, { snap: true }); for (let i = 0; i < 3; i++) st.update(0.016, { snap: true }); st.render(); };
  window.__go = go; go(q.get('shot') || 'home', q.get('yaw') != null ? +q.get('yaw') : null);
  document.body.dataset.ready = '1';
}).catch((e) => { document.body.dataset.ready = 'error'; document.body.dataset.err = String(e && e.message || e); console.error(e); });
