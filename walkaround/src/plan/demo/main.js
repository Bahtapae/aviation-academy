// Demo mode for the "Plan a Complete Flight" module videos (planning/demo/). Each demo plays a scripted sequence on
// the site's real components, driven by the scenario data, on a 1920x1080 stage.
//   planning/demo/?demo=cg-tail          plays live, looping, scaled to the window (Replay button)
//   planning/demo/?demo=cg-tail&rec=1    waits for the recorder: window.__demo.seek(t) draws the frame at t seconds
//   &cfg=<url of a JSON file>            settings for a demo that takes them (tour, board, plane3d); the recorder can
//                                        also set window.__demoCfg before the page loads
// The recorder (content/flight-planning/videos/tools/record-demo.cjs) screenshots one frame per 1/30 s.
import { cgTail } from './cg.js';
import { endCard } from './endcard.js';
import { rampLoad, liftoff } from './scenes3d.js';
import { tour } from './tour.js';
import { board } from './board.js';
import { plane3d } from './plane3d.js';
import { seesaw } from './seesaw.js';
import { envelope } from './envelope.js';
import { wbf, wboard, wend } from './wbf.js';
import { wxf } from './wxf.js';
import { rxf } from './rxf.js';

const DEMOS = Object.fromEntries([cgTail, endCard, rampLoad, liftoff, tour, board, plane3d, seesaw, envelope, wbf, wboard, wend, wxf, rxf].map((d) => [d.id, d]));
const get = (p) => fetch('../data/' + p, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(p + ' ' + r.status); return r.json(); });

async function start() {
  const q = new URLSearchParams(location.search), id = q.get('demo') || 'cg-tail', rec = q.has('rec');
  const demo = DEMOS[id], stage = document.getElementById('stage'), list = document.getElementById('list');
  if (!demo) { list.hidden = false; list.innerHTML = `<h1>Demo modes</h1><ul>${Object.values(DEMOS).map((d) => `<li><a href="?demo=${d.id}">${d.title}</a></li>`).join('')}</ul>`; return; }
  const cfg = window.__demoCfg || (q.get('cfg') ? await fetch(q.get('cfg'), { cache: 'no-cache' }).then((r) => r.json()) : {});
  const scenario = await get('scenarios/practice-tqe-sux.json'), aircraft = await get('aircraft/' + scenario.aircraft + '.json');
  await document.fonts.ready;
  await demo.setup(stage, { scenario, aircraft, get }, cfg);
  demo.seek(0);
  document.documentElement.classList.toggle('rec', rec);
  window.__demo = { id, duration: demo.duration, seek: (t) => demo.seek(t), sig: demo.sig ? () => demo.sig() : null, info: () => ({ firstOut: demo.firstOut ?? null, states: demo.states ?? null, ...(demo.info ? demo.info() : {}) }) };
  if (rec) { window.__demoReady = true; return; }
  // live: fit the stage to the window and loop
  const fit = () => { const s = Math.min(innerWidth / 1920, (innerHeight - 56) / 1080); stage.style.transform = `scale(${s})`; stage.parentElement.style.height = 1080 * s + 'px'; stage.parentElement.style.width = 1920 * s + 'px'; };
  addEventListener('resize', fit); fit();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let t0 = performance.now();
  const loop = (now) => { const t = (now - t0) / 1000; demo.seek(reduce ? demo.duration : Math.min(t, demo.duration)); if (t < demo.duration + 1.5) requestAnimationFrame(loop); };
  document.getElementById('replay').addEventListener('click', () => { t0 = performance.now(); requestAnimationFrame(loop); });
  requestAnimationFrame(loop);
  window.__demoReady = true;
}
start().catch((e) => { document.body.insertAdjacentHTML('beforeend', `<p class="err">Demo failed: ${String(e.message || e)}</p>`); window.__demoError = String(e); });
