// Recording mode for the course videos (aero/?rec=1). The page does not run its animation loop: window.__demo.seek(t)
// steps the lesson at exactly 1/30 s, so content/flight-planning/videos/tools/record-demo.cjs can take one screenshot
// per frame. A shot is described by window.__demoCfg (times in seconds into the shot):
//   step: 'forces-power'        the lesson step to open (none: the airplane in free flight, as on the start card)
//   phase: 'try'                'try' (default) runs the step's onTry at once; 'predict' waits for an act {try: true}
//   set: {...}                  flight values after the step's own setup (A.set)
//   view: 'side'                the camera view at the start, settled (any of the page's views, or one of defs)
//   defs: {name: {from, at, r, d}}   extra camera views for this shot
//   rect: [x0, y0, x1, y1]      the part of the frame the airplane is fitted into (fractions; default the whole frame)
//   orbit: [{t, yaw, pitch}]    a slow look around (radians, eased between keys); zoom: [{t, k}] (k < 1 is closer)
//   acts: [{t, run: i} | {t, slide: v, dur} | {t, seg: v} | {t, pick: [...]} | {t, check: true} | {t, try: true}
//          | {t, set: {...}} | {t, view: name} | {t, emph: key, secs} | {t, tick: 'name'}]
//   cards: {inset: [[t0, t1], ...] | true, cap: [[t0, t1]], cond: [[t0, t1]], gauges: [{t: [t0, t1], only: ['Airspeed']}]}
//   lab: {key: [{t: [t0, t1], text: 'Angle of attack 5°' | null}]}   a label's text, or null to hide it, inside a window
//   gaugenum: [[t0, t1, 'Bank']]   windows when that instrument reading may show its number
//   insetnum: [[t0, t1, '68 kt']]   windows when the diagram may show a number the voice says (only texts holding the
//                               third item, when given)
//   iw: '500px'                 the diagram card's width; ipos: 'right' puts it at the top right
//   tags: [{t: [t0, t1], a: 'A: flaps up', b: 'B: full flaps'}]   the comparison's two tags inside a window
//   hide: ['tail'] | [{t: [t0, t1], keys: ['tail']}]   arrows, lines and labels left out (by the step's own keys)
//   nonum: true                 (default) labels and diagrams show no numbers outside those windows
// A number is only ever on screen while the narration says it, so by default every digit is taken off the labels,
// the diagram card and the instruments; a shot lets one back in for the moment the voice says it.
const FPS = 30, DT = 1 / FPS;
const NUM = /\s*[−-]?\d[\d.,]*\s*(°|%|ft|kt|KIAS|fpm|G|spans)?/g;
const DIG = /[\d\u00BC-\u00BE\u2150-\u215E]/;   // digits and fractions such as ¼ (a diagram's axis ticks)

export function startRec(ctx) {
  const { A, ui, rec, labels, cam } = ctx;
  const cfg = window.__demoCfg || {};
  const css = document.createElement('style');
  css.textContent = `#title,#panel,#start,#toast,#loading,#seatbtn{display:none!important}
    *{transition:none!important;animation:none!important}
    #inset .cap{display:none}body.rec-cap #inset .cap{display:block}`;
  document.head.appendChild(css);
  if (cfg.iw) document.documentElement.style.setProperty('--iw', cfg.iw);       // a wider diagram card for video
  const scale = cfg.scale || 0.75;
  ctx.renderer.setPixelRatio((window.devicePixelRatio || 1) * scale);
  ctx.renderer.setSize(innerWidth, innerHeight, false);
  const win = (list, t) => (list === true ? true : Array.isArray(list) && list.some((w) => t >= w[0] - 1e-6 && t < w[1]));
  const keyAt = (keys, t, f) => {
    if (!keys || !keys.length) return null;
    let a = keys[0], b = keys[keys.length - 1];
    for (let i = 0; i < keys.length - 1; i++) if (t >= keys[i].t && t <= keys[i + 1].t) { a = keys[i]; b = keys[i + 1]; break; }
    if (t <= keys[0].t) return f(keys[0], keys[0], 0);
    if (t >= keys[keys.length - 1].t) return f(b, b, 0);
    const u = (t - a.t) / Math.max(1e-6, b.t - a.t), k = u * u * (3 - 2 * u);
    return f(a, b, k);
  };
  let tt = 0, started = false;
  const done = new Set(), slides = [];
  const cur = () => ui.cur;
  function control() { return cur()?.x.s.control; }
  function begin() {
    ctx.setDots(cfg.dots ?? 2.2);
    if (cfg.defs) Object.assign(A.VIEWS, cfg.defs);
    if (cfg.step) ui.openStep(cfg.step, { phase: cfg.phase || 'try' });
    if (cfg.set) A.set(cfg.set);
    if (cfg.view) A.view(cfg.view, { instant: true });
    A.finishCamera();
    rec.rect = cfg.rect || [0, 0, 1, 1];
  }
  function act(a) {
    const c = control(), st = cur()?.st;
    if (a.run != null && c) c.run(A, st, a.run);
    if (a.slide != null && c) slides.push({ t0: a.t, dur: a.dur || 2, from: st.ctlValue ?? lastSlide ?? c.value, to: a.slide });
    if (a.seg != null && c) c.input(A, st, a.seg);
    if (a.pick && st) st.pick = a.pick.slice();
    if (a.check && c) c.run(A, st);
    if (a.try) cur()?.x.s.onTry?.(A, st);
    if (a.set) A.set(a.set);
    if (a.view) A.view(a.view);
    if (a.emph) A.emph(a.emph, a.secs || 1.8);
  }
  let lastSlide = null;
  function drive() {
    (cfg.acts || []).forEach((a, i) => { if (!done.has(i) && tt >= a.t - 1e-6) { done.add(i); act(a); } });
    const c = control(), st = cur()?.st;
    for (const s of slides) {
      if (tt < s.t0 - 1e-6 || s.over) continue;
      const u = Math.min(1, (tt - s.t0) / s.dur), k = u * u * (3 - 2 * u), v = s.from + (s.to - s.from) * k;
      if (c) c.input(A, st, v); lastSlide = v; if (u >= 1) s.over = true;
    }
    rec.orbit = keyAt(cfg.orbit, tt, (a, b, k) => ({ yaw: (a.yaw || 0) + ((b.yaw || 0) - (a.yaw || 0)) * k, pitch: (a.pitch || 0) + ((b.pitch || 0) - (a.pitch || 0)) * k })) || { yaw: 0, pitch: 0 };
    rec.zoom = keyAt(cfg.zoom, tt, (a, b, k) => a.k + (b.k - a.k) * k) || 1;
  }
  // what is on the cards and labels at this moment
  function dress() {
    const cards = cfg.cards || {}, nonum = cfg.nonum !== false;
    const inset = document.getElementById('inset'), gauges = document.getElementById('gauges'), cond = document.getElementById('cond');
    inset.style.visibility = win(cards.inset, tt) ? '' : 'hidden';
    if (cfg.ipos === 'right') Object.assign(inset.style, { left: 'auto', right: '14px' });   // clear of the A tag of a comparison
    document.body.classList.toggle('rec-cap', win(cards.cap, tt));
    cond.style.visibility = win(cards.cond, tt) ? '' : 'hidden';
    // a window may name the one text it lets through (e.g. '68 kt'), so axis numbers the voice doesn't say stay hidden
    const nw = (cfg.insetnum || []).filter((w) => tt >= w[0] - 1e-6 && tt < w[1]);
    inset.querySelectorAll('text, .cap').forEach((el) => {
      const s = el.textContent, ok = !nonum || !DIG.test(s) || nw.some((w) => !w[2] || s.includes(w[2]));
      el.style.visibility = ok ? '' : 'hidden';
    });
    const g = (cards.gauges || []).find((w) => tt >= w.t[0] - 1e-6 && tt < w.t[1]);
    gauges.style.visibility = g ? '' : 'hidden';
    // the instruments' readings lose their numbers too ('18° left' reads 'left'); a reading that was only a number is
    // left out, unless a gaugenum window [t0, t1, 'Bank'] lets that one through while the voice says it
    const gn = (cfg.gaugenum || []).filter((w) => tt >= w[0] - 1e-6 && tt < w[1]);
    // The page redraws a card only when its readings change, so each reading is put back from its own copy every frame
    // before the numbers come off again: a number taken off earlier can still come back inside its window.
    let shown = 0;
    if (g) gauges.querySelectorAll('.g').forEach((el) => {
      const l = el.querySelector('small')?.textContent, b = el.querySelector('b');
      if (b) { if (b.dataset.o === undefined) b.dataset.o = b.innerHTML; else b.innerHTML = b.dataset.o; }
      let show = !g.only || g.only.includes(l);
      if (show && nonum && b && DIG.test(b.textContent) && !gn.some((w) => w[2] === l)) {
        for (const n of [...b.childNodes]) if (n.nodeType === 3) n.textContent = n.textContent.replace(NUM, ' ').replace(/\s+/g, ' ').trim();
        b.querySelector('em')?.remove();
        if (!b.textContent.trim()) show = false;
      }
      el.style.display = show ? '' : 'none';
      shown += show ? 1 : 0;
    });
    if (g && !shown) gauges.style.visibility = 'hidden';
    // the A and B tags of a comparison: their text inside a window, else without numbers
    const tg = (cfg.tags || []).find((w) => tt >= w.t[0] - 1e-6 && tt < w.t[1]);
    document.querySelectorAll('#cmp .tag').forEach((el, i) => {
      if (tg) el.textContent = i ? tg.b : tg.a;
      else if (nonum && /\d/.test(el.textContent)) el.textContent = el.textContent.replace(NUM, '').replace(/[:,]\s*$/, '');
    });
    const hidden = new Set(hideAt(tt));
    for (const [key, L] of labels) {
      const rules = (cfg.lab || {})[key] || [], r = hidden.has(key) ? { text: null } : rules.find((w) => tt >= w.t[0] - 1e-6 && tt < w.t[1]);
      for (const el of [L.el, L.el2]) {
        if (!el) continue;
        if (r && r.text === null) { el.style.visibility = 'hidden'; continue; }
        el.style.visibility = '';
        if (r) { el.innerHTML = r.text; el.dataset.rec = '1'; continue; }
        if (el.dataset.rec) { el.innerHTML = L.html; delete el.dataset.rec; }
        if (nonum && /\d/.test(el.textContent)) {
          el.querySelectorAll('small').forEach((sm) => { if (/\d/.test(sm.textContent)) sm.remove(); });
          for (const n of el.childNodes) if (n.nodeType === 3) n.textContent = n.textContent.replace(NUM, '');
        }
      }
    }
  }
  // things drawn on the airplane that a shot leaves out: hide: ['tail'] for the whole shot, or [{t: [t0, t1], keys: [...]}]
  const hideAt = (t) => (cfg.hide || []).flatMap((h) => (typeof h === 'string' ? [h] : t >= h.t[0] - 1e-6 && t < h.t[1] ? h.keys : []));
  rec.pre = () => { for (const k of hideAt(tt)) { const th = ctx.things.get(k); if (th?.obj?.g) th.obj.g.visible = false; } };
  function step(dt, draw) { ctx.setQuiet(!draw); drive(); ctx.advance(dt); if (draw) dress(); }
  window.__demo = {
    duration: cfg.duration || 10,
    info: () => ({ step: cfg.step || null, view: cam.view }),
    seek(T) {
      if (!started) { started = true; begin(); step(0, T < DT / 2); }
      if (T < tt - 1e-6) throw new Error('aero rec: seek backward (' + T + ' < ' + tt + ')');
      const n = Math.round((T - tt) * FPS);
      for (let i = 0; i < n; i++) { tt = +(tt + DT).toFixed(6); step(DT, i === n - 1); }
      return tt;
    },
  };
  window.__demoReady = true;
}
