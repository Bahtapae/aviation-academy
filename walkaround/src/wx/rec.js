// Recording mode for the course videos (weather/?rec=1). The page's clock (clock.js) stands still between frames:
// window.__demo.seek(t) steps it at exactly 1/30 s and runs the shot's timed acts, so
// content/flight-planning/videos/tools/record-demo.cjs can take one screenshot per frame. A shot is window.__demoCfg
// (times in seconds into the shot):
//   study: ['metar', 1]          open that lesson step, as the page does (its scene, its reports and figures)
//   scene: {...}                 or show a scene directly (the lessons' scene spec: place, views, from, wx, p, mk)
//   reports: ['S1.m1753'], panes: [['map', {...}]]   the desk under the view (with scene)
//   views: ['seat', 'side']      the camera views at the start
//   dock: false                  no desk: the view fills the frame
//   acts: [{t, tap: id} | {t, ctl: id, v} | {t, slide: id, to, dur} | {t, pick: id} | {t, submit: true}
//          | {t, views: [...]} | {t, fx: {...}} | {t, scene: {...}} | {t, reports: [...]} | {t, tab: i}
//          | {t, mark: [ids], k} | {t, tween: ['wx'|'p', {...}, secs]} | {t, wx: {...}} | {t, p: {...}} | {t, study: [id, si]}]
//   reveal: [[t, 'S1.m1753#wind'], [t, 'S1.m1753']]   when each report group appears (an id, a report id for all its
//                               groups, or '*'); a group not revealed yet keeps its place but is not drawn
//   num: [[t0, t1, 'text']]     windows when a label or figure entry holding that text (or '*') may show its numbers
//   chip: [[t0, t1, 'METAR: the wind group']]   a title chip at the top left
//   cam: [{t, yaw, pitch, zoom, dolly, lift}]   a slow camera move, eased between keys (degrees, a zoom factor < 1 is
//                               closer for side views, metres forward and up for the 3D views)
//   ring: [[t0, t1, 'S1.m1753#wind']]   a pulse ring round a report group or figure entry while it is talked about
// A number is only ever on screen while the narration says it: every label, report group and figure entry that holds
// a digit is hidden unless a window lets it in.
const FPS = 30, DT = 1 / FPS;
const DIG = /[0-9¼-¾⅐-⅞]/;
const ease = (u) => u * u * (3 - 2 * u);

export function startRec(ui) {
  const cfg = window.__demoCfg || {};
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.body.classList.add('rec'); if (cfg.dock === false) document.body.classList.add('rec-nodock');
  const css = document.createElement('style');
  css.textContent = `body.rec{--pw:-28px}
    body.rec #panel,body.rec #title,body.rec #toast,body.rec #loading,body.rec #start,body.rec #fb3d{display:none!important}
    body.rec *{transition:none!important;animation:none!important}
    body.rec #stage::after{background-position:var(--rainx,0px) 0!important}
    body.rec #dock{width:calc(100vw - 24px)!important}
    body.rec .decode{display:none!important}
    body.rec .rep .rlab>span{display:none}
    body.rec-nodock #dock{display:none!important}
    body.rec-nodock #stage,body.rec-nodock #over,body.rec-nodock #veil{bottom:0!important}
    #recchip{position:fixed;left:14px;top:12px;z-index:8;padding:7px 13px 8px;border-radius:9px;background:rgba(14,22,30,.82);color:#fff;font:700 17px/1.2 Inter,system-ui,sans-serif;letter-spacing:.01em;box-shadow:0 4px 18px rgba(0,0,0,.25)}
    #recchip[hidden]{display:none}
    .recring{outline:3px solid #D6337E;outline-offset:3px;border-radius:6px;box-shadow:0 0 0 calc(3px + var(--rp,0px)) rgba(214,51,126,calc(.45 - var(--rp,0px) / 30))}`;
  document.head.appendChild(css);
  const chip = document.createElement('div'); chip.id = 'recchip'; chip.hidden = true; document.body.appendChild(chip);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const win = (list, t) => (list || []).filter((w) => t >= w[0] - 1e-6 && t < w[1]);
  let tt = 0, S = null, pend = 0;
  const done = new Set(), slides = [];
  const acts = (cfg.acts || []).map((a, i) => ({ ...a, i })).sort((a, b) => a.t - b.t || a.i - b.i);

  // ---------------------------------------------------------------- the camera move
  const keyAt = (keys, t) => {
    if (!keys || !keys.length) return null;
    if (t <= keys[0].t) return keys[0]; const last = keys[keys.length - 1]; if (t >= last.t) return last;
    for (let i = 0; i < keys.length - 1; i++) if (t >= keys[i].t && t <= keys[i + 1].t) {
      const a = keys[i], b = keys[i + 1], k = ease((t - a.t) / Math.max(1e-6, b.t - a.t)), o = {};
      for (const f of ['yaw', 'pitch', 'zoom', 'dolly', 'lift', 'fx', 'fy']) o[f] = (a[f] ?? dflt[f]) + ((b[f] ?? dflt[f]) - (a[f] ?? dflt[f])) * k; return o; }
    return last;
  };
  const dflt = { yaw: 0, pitch: 0, zoom: 1, dolly: 0, lift: 0, fx: 0.5, fy: 0.5 };
  let camNow = null;
  function camHook(c) {
    const k = camNow; if (!k) return; const g = (f) => k[f] ?? dflt[f];
    if (c.isOrthographicCamera) {
      const z = g('zoom'); if (z === 1) return; const fx = g('fx'), fy = g('fy');
      const cx = c.left + (c.right - c.left) * fx, cy = c.bottom + (c.top - c.bottom) * fy;
      c.left = cx + (c.left - cx) * z; c.right = cx + (c.right - cx) * z; c.bottom = cy + (c.bottom - cy) * z; c.top = cy + (c.top - cy) * z; c.updateProjectionMatrix(); return;
    }
    const yaw = (g('yaw') * Math.PI) / 180, pitch = (g('pitch') * Math.PI) / 180;
    if (yaw) c.rotateOnWorldAxis({ x: 0, y: 1, z: 0, isVector3: true, clone() { return this; } }, yaw);
    if (pitch) c.rotateX(pitch);
    if (g('dolly')) c.translateZ(-g('dolly'));
    if (g('lift')) c.position.y += g('lift');
    c.updateMatrixWorld(true);
  }

  // ---------------------------------------------------------------- acts: the page's own buttons and controls
  const click = (el) => { if (el) el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); return !!el; };
  const setRange = (id, v) => { const el = $('#ctl-' + id); if (!el) return; const s = +el.step || 1, lo = +el.min, hi = +el.max; v = Math.max(lo, Math.min(hi, lo + Math.round((v - lo) / s) * s)); if (+el.value === v && el.dataset.recv) return; el.value = String(v); el.dataset.recv = '1'; el.dispatchEvent(new Event('input', { bubbles: true })); };
  async function act(a) {
    if (a.study) await ui.goStudy(a.study[0], a.study[1]);
    if (a.scene) ui.rec.showScene(a.scene);
    if (a.reports) ui.rec.ctx.reports(a.reports, a.ro || {});
    if (a.tab != null) ui.rec.ctx.tab(a.tab);
    if (a.views) { S.setViews(a.views); ui.rec.drawViews(); }
    if (a.fx) ui.rec.fx(a.fx);
    if (a.wx) S.setWx(a.wx);
    if (a.p) S.setP(a.p);
    if (a.tween) S.tween(a.tween[0], a.tween[1], a.tween[2]);
    if (a.mark) ui.rec.ctx.mark(a.mark, a.k || 'on');
    if (a.tap) { if (!click($(`#dock [data-id="${a.tap}"]`))) throw new Error('rec: nothing to tap called ' + a.tap); }
    if (a.pick) { const el = /^c\d$/.test(a.pick) ? $(`.choices button[data-opt="${a.pick}"]`) : $(`#dock [data-id="${a.pick}"]`); if (!el) throw new Error('rec: no answer ' + a.pick); click(el); }
    if (a.submit) ui.submit();
    if (a.ctl) { const el = $(`[data-ctl="${a.ctl}"]${a.v != null && !$('#ctl-' + a.ctl) ? `[data-v="${a.v}"]` : ''}`); if (!el) throw new Error('rec: no control ' + a.ctl); if (el.tagName === 'INPUT') setRange(a.ctl, a.v); else click(el); }
    if (a.slide) { const el = $('#ctl-' + a.slide); if (!el) throw new Error('rec: no slider ' + a.slide); slides.push({ id: a.slide, from: +el.value, to: a.to, t0: a.t, dur: a.dur || 2 }); }
  }

  // ---------------------------------------------------------------- what is on screen at time t
  const revealed = (id, t) => (cfg.reveal || []).some(([t0, k]) => t >= t0 - 1e-6 && (k === '*' || k === id || id.startsWith(k + '#')));
  const ownDigits = (el) => { for (const n of el.childNodes) if (n.nodeType === 3 && DIG.test(n.nodeValue)) return true; return false; };
  function dress(t) {
    const st = $('#stage'); if (st) st.style.setProperty('--rainx', `${(-36 * ((window.__vclock.now / 500) % 1)).toFixed(2)}px`);
    const nw = win(cfg.num, t), allow = (el) => nw.some((w) => w[2] === '*' || el.textContent.includes(w[2]));
    for (const el of $$('#dock button.tk')) { const id = el.getAttribute('data-id'), show = cfg.reveal ? revealed(id, t) : !ownDigits(el) || allow(el); el.style.visibility = show ? '' : 'hidden'; }
    for (const el of $$('#over .labs .mk > span, #pane *, #illus')) {
      if (el.id === 'illus') { el.textContent = el.textContent.replace(/\s*·\s*side view heights.*$/, ''); continue; }
      if (!ownDigits(el)) { if (el.style.visibility === 'hidden' && !el.dataset.rech) el.style.visibility = ''; continue; }
      el.style.visibility = allow(el) ? '' : 'hidden';
    }
    fitDock();
    const c = win(cfg.chip, t)[0]; chip.hidden = !c; if (c && chip.textContent !== c[2]) chip.textContent = c[2];
    for (const el of $$('.recring')) el.classList.remove('recring');
    for (const w of win(cfg.ring, t)) { const el = $(`#dock [data-id="${w[2]}"]`); if (el) { el.classList.add('recring'); el.style.setProperty('--rp', `${(6 * (((t - w[0]) * 1.2) % 1)).toFixed(2)}px`); } }
  }

  // the desk is as tall as what is on it (the page lets it grow within a step and keeps a floor of 250 px)
  function fitDock() {
    const dock = $('#dock'); if (!dock || dock.hidden || cfg.dock === false) return;
    let need = 0; for (const col of $$('.col', dock)) { let h = 0; for (const k of col.children) { const cs = getComputedStyle(k); if (cs.display === 'none') continue; h += k.getBoundingClientRect().height + (parseFloat(cs.marginTop) || 0) + (parseFloat(cs.marginBottom) || 0); } need = Math.max(need, h); }
    const h = Math.round(Math.max(96, Math.min(innerHeight * 0.5, cfg.dh || need + 22)));
    if (document.body.style.getPropertyValue('--dh') !== h + 'px') { document.body.style.setProperty('--dh', h + 'px'); resized = true; }
  }
  let resized = false;
  async function settle() { for (let k = 0; k < 400 && pend; k++) await sleep(25); if (pend) throw new Error('rec: a scene did not load'); }
  async function runActs(t) { for (const a of acts) if (!done.has(a.i) && a.t <= t + 1e-6) { done.add(a.i); await act(a); await settle(); } }
  async function stepTo(t) {
    while (tt < t - 1e-6) {
      tt = Math.min(t, tt + DT); await runActs(tt);
      for (const s of slides) { if (tt < s.t0) continue; const u = Math.min(1, (tt - s.t0) / s.dur); setRange(s.id, s.from + (s.to - s.from) * ease(u)); }
      camNow = keyAt(cfg.cam, tt); window.__vclock.step(1000 * DT); await settle();
    }
  }
  async function seek(t) {
    if (t < tt - 1e-6) throw new Error('rec: seek goes forward only');
    await stepTo(t); camNow = keyAt(cfg.cam, t); S.kick(); window.__vclock.step(0.001); dress(t);
    // a taller or shorter desk resizes the 3D view: let the page lay it out again (its observers run in real time), then draw
    if (resized) { resized = false; await sleep(120); S.kick(); window.__vclock.step(0.001); dress(t); }
    await new Promise((r) => setTimeout(r, 0));
  }

  (async () => {
    try {
      await ui.ready; S = ui.S;
      const show = S.show; S.show = async (spec) => { pend++; try { return await show(spec); } finally { pend--; } };
      S.camHook = camHook; camNow = keyAt(cfg.cam, 0);
      if (cfg.study) await ui.goStudy(cfg.study[0], cfg.study[1]);
      else if (cfg.scene) { document.body.dataset.mode = 'study'; ui.V.reports = cfg.reports || []; ui.V.panes = cfg.panes || []; ui.V.tab = 0; ui.rec.drawDock(); await ui.rec.showScene(cfg.scene); }
      if (cfg.views) { S.setViews(cfg.views); ui.rec.drawViews(); }
      await settle(); await runActs(0); await settle();
      // let the page's own first animations finish (a tween started on open) before the first frame
      for (let k = 0; k < (cfg.warm ?? 45); k++) window.__vclock.step(1000 * DT);
      window.__vclock.step(0.001); dress(0); if (resized) { resized = false; await sleep(150); S.kick(); window.__vclock.step(0.001); dress(0); }
      window.__demo = { duration: cfg.duration || 10, info: () => ({ study: cfg.study || null, place: S.st.place, views: S.st.views }), seek };
      window.__demoReady = true;
    } catch (e) { window.__demoError = String((e && e.stack) || e); }
  })();
}
