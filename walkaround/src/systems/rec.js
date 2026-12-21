// Recording mode for the course videos (systems/?rec=1). The page's clock (../wx/clock.js) stands still between frames:
// window.__demo.seek(t) steps it at exactly 1/30 s and runs the shot's timed acts, so
// content/flight-planning/videos/tools/record-demo.cjs can take one screenshot per frame. The panel, the title, the start
// card and the handbook drawer are hidden; the airplane, its labels, highlights and paths, the small second picture and
// (when a shot asks for it) the schematic card stay. A shot is window.__demoCfg (times in seconds into the shot):
//   lesson: ['elec', 2]          open that lesson moment, as the page does (its scenario, view, card, highlights, paths)
//   tasks: true                  let the moment's tasks run on (by default they stop where the moment opens, so a
//                                control the shot works does not move the lesson on to its next task)
//   setup: 'idle'                or start from a scenario directly ('cold', 'idle', 'cruise'), with no lesson
//   set: {thr: 0.5}, cond: {oilQt: 4}   controls and the airplane's condition after that
//   view: 'engine'               the camera view at the start, settled; defs: {name: {...}} extra views for this shot
//   diagram: 'elec' | null       the schematic card to show (default: the lesson's own, none without a lesson)
//   card: [[t0, t1]]             windows when the card is on screen (default: the whole shot)
//   acts: [{t, set: {id: v}} | {t, cond: {...}} | {t, view: name} | {t, run: ctlId} | {t, lesson: [id, mi]}
//          | {t, setup: name} | {t, hl: [key, parts, opts]} | {t, label: [key, {text, at, side, color}]}
//          | {t, path: [key, route | points, colour, opts]} | {t, pip: {view, label} | null} | {t, ghost: [part, on]}
//          | {t, hide: [parts, on]} | {t, diagram: id | null} | {t, freeze: bool} | {t, timeScale: v} | {t, place: name}
//          | {t, clear: true} | {t, crank: degrees} | {t, emph: key} | {t, air: {vs, levelAt, climbScale}} | {t, el: {chg}}
//          | {t, ind: {driftH}}]
//   slide: [{t, id, to, dur}]    a control moved smoothly (throttle, mixture, trim, flap lever)
//   cam: [{t, yaw, pitch, zoom}] a slow look around (degrees) and a zoom (< 1 closer), eased between keys
//   num: [[t0, t1, 'text']]      windows when a label or card text holding that text (or '*') may show its numbers
//   chip: [[t0, t1, 'Electrical: the master switch']]   a title chip at the top
//   screens: true                keep the radio and clock screens' own pictures (by default they are blanked: they hold numbers)
// A number is only ever on screen while the narration says it: every label and card text holding a digit is hidden
// unless a window lets it in.
import { ROUTES, COLORS } from './lessons.js';

const FPS = 30, DT = 1 / FPS;
const DIG = /[0-9¼-¾⅐-⅞]/;
const ease = (u) => u * u * (3 - 2 * u);

export function startRec(ctx) {
  const { A, ui, sys: S, cam } = ctx;
  const cfg = window.__demoCfg || {};
  window.__rec = ctx;   // for the recorder's own checks
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.body.classList.add('rec');
  const css = document.createElement('style');
  css.textContent = `body.rec #panel,body.rec #title,body.rec #toast,body.rec #loading,body.rec #start,body.rec #seatbtn,body.rec #book,body.rec #fb3d{display:none!important}
    body.rec *{transition:none!important;animation:none!important}
    #recchip{position:fixed;right:14px;top:12px;z-index:8;padding:7px 13px 8px;border-radius:9px;background:rgba(14,22,30,.82);color:#fff;font:700 17px/1.2 Inter,system-ui,sans-serif;letter-spacing:.01em;box-shadow:0 4px 18px rgba(0,0,0,.25)}
    #recchip[hidden]{display:none}
    body.rec #diagram [data-dgact]{visibility:hidden}`;
  document.head.appendChild(css);
  const chip = document.createElement('div'); chip.id = 'recchip'; chip.hidden = true; document.body.appendChild(chip);
  const win = (list, t) => (list || []).filter((w) => t >= w[0] - 1e-6 && t < w[1]);
  const keyAt = (keys, t) => {
    if (!keys || !keys.length) return null;
    const g = (k, f) => k[f] ?? (f === 'zoom' ? 1 : 0);
    if (t <= keys[0].t) return keys[0]; const last = keys[keys.length - 1]; if (t >= last.t) return last;
    for (let i = 0; i < keys.length - 1; i++) if (t >= keys[i].t && t <= keys[i + 1].t) {
      const a = keys[i], b = keys[i + 1], k = ease((t - a.t) / Math.max(1e-6, b.t - a.t)), o = {};
      for (const f of ['yaw', 'pitch', 'zoom']) o[f] = g(a, f) + (g(b, f) - g(a, f)) * k; return o; }
    return last;
  };
  let tt = 0;
  const done = new Set(), slides = [];
  const acts = (cfg.acts || []).map((a, i) => ({ ...a, i })).sort((a, b) => a.t - b.t || a.i - b.i);
  const CTL = ui.CTL;
  const ctlSet = (id, v) => { if (id === 'crank') { S.e.crank = v; return; } const c = CTL[id]; if (c?.set) c.set(S, v); else S.set(id, v); };
  const hold = () => { if (cfg.tasks || !ui.cur) return; ui.cur.advancing = true; };   // the lesson's tasks stop where they are
  function openLesson(id, mi) { ui.openLesson(id, mi); hold(); }
  function path(key, route, color, o = {}) {
    if (route == null) { A.path(key, null); return; }
    const pts = typeof route === 'string' ? ROUTES[route] : route; if (!pts) throw new Error('rec: no route ' + route);
    A.path(key, { pts, color: COLORS[color] || color, w: o.w || 0.011, flow: o.flow, style: o.style, dir: o.dir, xray: o.xray });
  }
  function act(a) {
    if (a.lesson) openLesson(a.lesson[0], a.lesson[1]);
    if (a.setup) S.setup(a.setup);
    if (a.place) A.place(a.place);
    if (a.clear) A.clear();
    if (a.set) for (const [k, v] of Object.entries(a.set)) ctlSet(k, v);
    if (a.cond) Object.assign(S.k, a.cond);
    if (a.air) Object.assign(S.air, a.air);   // the flight: vs, levelAt, climbScale (a climb shown faster), hdg
    if (a.el) Object.assign(S.el, a.el);      // the electrical state, e.g. chg (how much the battery is owed after a start)
    if (a.ind) Object.assign(S.ind, a.ind);   // the instruments' own errors, e.g. driftH (heading indicator drift)
    if (a.vac) Object.assign(S.vac, a.vac);   // the vacuum state, e.g. gyro (how fast the gyros still spin, 0..1: a run-down already under way)
    if (a.run) CTL[a.run].run(S, ui.cur?.st || {});
    if (a.crank != null) S.e.crank = a.crank;
    if (a.view) A.view(a.view, a.instant ? { instant: true } : undefined);
    if (a.hl) A.hl(a.hl[0], a.hl[1], a.hl[2] || {});
    if (a.label) A.label(a.label[0], a.label[1] || {});
    if (a.path) path(...a.path);
    if (a.pip !== undefined) A.pip(a.pip);
    if (a.ghost) A.ghost(a.ghost[0], a.ghost[1] !== false);
    if (a.hide) A.hide(a.hide[0], a.hide[1] !== false);
    if (a.diagram !== undefined) ui.showDiagram(a.diagram);
    if (a.freeze !== undefined) S.freeze(a.freeze);
    if (a.timeScale != null) S.timeScale = a.timeScale;
    if (a.emph) $$('#labels .lbl').forEach((el) => el.classList.toggle('emph', el.textContent.startsWith(a.emph)));
  }
  function runActs(t) { for (const a of acts) if (!done.has(a.i) && a.t <= t + 1e-6) { done.add(a.i); act(a); } }
  function drive(t) {
    for (const s of cfg.slide || []) {
      if (t < s.t - 1e-6 || s.over) continue;
      if (s.from == null) s.from = s.id === 'crank' ? S.e.crank : S.c[s.id] ?? 0;
      const u = Math.min(1, (t - s.t) / (s.dur || 2)); ctlSet(s.id, s.from + (s.to - s.from) * ease(u)); if (u >= 1) s.over = true;
    }
    const k = keyAt(cfg.cam, t);
    if (k) { cam.orbit.yaw = (k.yaw || 0) * Math.PI / 180; cam.orbit.pitch = (k.pitch || 0) * Math.PI / 180; A.recZoom = k.zoom ?? 1; }
  }
  // what is on screen at time t
  const ownDigits = (el) => DIG.test(el.textContent);
  function dress(t) {
    const nw = win(cfg.num, t), allow = (el) => nw.some((w) => w[2] === '*' || el.textContent.includes(w[2]));
    for (const el of $$('#labels .lbl')) { if (el.hidden) continue; el.style.visibility = !ownDigits(el) || allow(el) ? '' : 'hidden'; }
    const dg = $('#diagram');
    if (dg) {
      dg.style.visibility = !cfg.card || win(cfg.card, t).length ? '' : 'hidden';
      for (const el of $$('text, tspan, .dgro, output, b, span', dg)) {
        if (el.children && el.children.length && el.tagName !== 'text') continue;
        el.style.visibility = !ownDigits(el) || allow(el) ? '' : 'hidden';
      }
    }
    const ps = $('#pip span'); if (ps) ps.style.visibility = !ownDigits(ps) || allow(ps) ? '' : 'hidden';
    const c = win(cfg.chip, t)[0]; chip.hidden = !c; if (c && chip.textContent !== c[2]) chip.textContent = c[2];
  }
  function stepTo(t) {
    while (tt < t - 1e-6) { tt = +Math.min(t, tt + DT).toFixed(6); runActs(tt); drive(tt); A.recSkip = tt < t - 1e-6; window.__vclock.step(1000 * DT); }
    A.recSkip = false;
  }
  function seek(t) {
    if (t < tt - 1e-6) throw new Error('rec: seek goes forward only');
    stepTo(t); dress(t); return tt;
  }
  try {
    const scale = cfg.scale || 0.75;
    ctx.renderer.setPixelRatio((window.devicePixelRatio || 1) * scale); ctx.renderer.setSize(innerWidth, innerHeight, false);
    if (cfg.defs) Object.assign(A.VIEWS, cfg.defs);
    // the radio, transponder and GPS screens and the clock carry numbers nobody says: in a recording they are plain dark glass
    if (cfg.screens !== true) for (const n of ['NavCom_1_Screen', 'NavCom_2_Screen', 'GPS_Receiver_Screen', 'Transponder_Screen', 'Clock_Face']) A.np?.byName(n)?.traverse((o) => {
      if (!o.isMesh) return; for (const m of [].concat(o.material)) { m.map = null; m.emissiveMap = null; m.color?.set('#0d1012'); m.emissive?.set('#1c1407'); m.needsUpdate = true; } });
    // the clock face is not kept apart from the static parts (they are merged into one mesh per material): find its picture by material name
    if (cfg.screens !== true) A.np?.root?.traverse((o) => {
      if (!o.isMesh) return; for (const m of [].concat(o.material)) if (m.name === 'TX_clock') { m.map = null; m.emissiveMap = null; m.color?.set('#0d1012'); m.emissive?.set('#1c1407'); m.needsUpdate = true; } });
    // the compass deviation card is a table of headings nobody reads out: in a recording it is a plain card
    if (cfg.screens !== true) A.np?.root?.traverse((o) => {
      if (!o.isMesh) return; for (const m of [].concat(o.material)) if (m.name === 'TX_lbl_deviation') { m.map = null; m.color?.set('#d9d4c4'); m.needsUpdate = true; } });
    if (cfg.lesson) openLesson(cfg.lesson[0], cfg.lesson[1]);
    else { ui.showDiagram(null); S.setup(cfg.setup || 'cold'); }
    if (cfg.set) for (const [k, v] of Object.entries(cfg.set)) ctlSet(k, v);
    if (cfg.cond) Object.assign(S.k, cfg.cond);
    if (cfg.diagram !== undefined) ui.showDiagram(cfg.diagram);
    if (cfg.place) A.place(cfg.place);
    if (cfg.view) A.view(cfg.view, { instant: true });
    runActs(0); drive(0);
    // let the page settle (the model's first frames, a dissolve, the systems coming up to their state) before frame 0
    A.recSkip = true; for (let k = 0; k < (cfg.warm ?? 45); k++) window.__vclock.step(1000 * DT); A.recSkip = false;
    A.finishCamera(); window.__vclock.step(0.001); dress(0);
    window.__demo = { duration: cfg.duration || 10, info: () => ({ lesson: cfg.lesson || null, view: cam.view, state: ui.state() }), seek };
    window.__demoReady = true;
  } catch (e) { window.__demoError = String((e && e.stack) || e); }
}
