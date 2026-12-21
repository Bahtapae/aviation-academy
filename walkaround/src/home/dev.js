// A bare page with only the opening scene, for the capture script (capture-home.cjs):
// ?shot=<id>&w=&h=&dpr=&lift=&spin=<degrees the world has turned>, and for trying a view: from=&el=&span=&bank=
// It draws the scene exactly as the homepage does, settles every prop and light, and tells the script when it's done.
import { createStage, SHOTS } from './stage.js';
const q = new URLSearchParams(location.search), num = (k, d) => (q.get(k) != null ? +q.get(k) : d);
const w = num('w', 1200), h = num('h', 1200);
const canvas = document.createElement('canvas'); canvas.style.cssText = `width:${w}px;height:${h}px;display:block`; document.body.appendChild(canvas);
createStage({ canvas, base: '../models/', art: '../../assets/home/', pixelRatio: num('dpr', 1), shadow: 4096 }).then((st) => {
  window.__stage = st; st.resize(w, h, num('lift', 0)); st.setMoving(false);
  const go = (id, o = {}) => { for (const k of ['from', 'el', 'span', 'bank']) if (o[k] != null) SHOTS[id][k] = o[k]; if (o.spin != null) { st.world.rotation.z = o.spin * Math.PI / 180; } if (o.csp != null) st.sky.rotation.z = o.csp * Math.PI / 180;
    st.focus(id); for (let i = 0; i < 4; i++) st.update(0.016, { snap: true }); st.render(); };
  window.__go = go; const o = {}; for (const k of ['from', 'el', 'span', 'bank', 'spin', 'csp']) if (q.get(k) != null) o[k] = +q.get(k);
  go(q.get('shot') || 'home', o);
  document.body.dataset.ready = '1';
}).catch((e) => { document.body.dataset.ready = 'error'; document.body.dataset.err = String(e && e.message || e); console.error(e); });
