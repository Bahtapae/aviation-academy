// Demo "tour": a TEACH shot recorded from the module's real page (planning/#/<step>), loaded in a frame at a desktop
// size and filmed like a camera: it scrolls to a part of the page, zooms in on it, puts a spotlight on it (the rest
// blurred and dimmed, so no number shows that the narration does not say), and fills in or clicks the page's own
// controls at set times. Everything on screen is the page itself, with the scenario's real numbers.
//
// cfg: { page: '#/7/work', vw: 1600, vh: 900, duration, store,
//        keys: [{ t, view: { sel, pad, max } | null, spot: sel | null, move, do: [{ type: 'value'|'slide'|'click'|'class'|'change'|'focus'|'chart', sel, value, typing, from, to, dur, cls, on, box }] }] }
// view null = the whole page as it is. Times are seconds into the shot.
// store: the module's saved progress (aviation-academy-planning-v1) written before the page loads, so a shot can start from a
//   given plan (a log with a mistake in it, say). focus: the element's focus event (the page's own highlight on focus).
// chart: Step 4's chart view moves to a box of chart pixels [x0, y0, x1, y1] over dur seconds (zooming evenly).
import { ease, seg, lerp } from './anim.js';

const FRAME = { x: 70, y: 128, w: 1780, h: 730 };   // where a zoomed part may sit: clear of the label and the captions
const TRAIN = 'Training only. Not for actual flight planning or navigation.';

export const tour = {
  id: 'tour', title: 'TEACH: a tour of the real page', duration: 10, kind: '2d',
  async setup(stage, D, cfg) {
    this.duration = cfg.duration || this.duration;
    if (cfg.store) localStorage.setItem('aviation-academy-planning-v1', JSON.stringify(cfg.store));
    const vw = cfg.vw || 1600, vh = cfg.vh || 900, base = 1920 / vw;
    stage.innerHTML = `<div class="dm tour"><div class="tv"><iframe title="page" src="../${cfg.page || '#/1'}" style="width:${vw}px;height:${vh}px"></iframe></div>
      <div class="veil"><i></i><i></i><i></i><i></i><b class="ring"></b></div><p class="dm-train">${TRAIN}</p></div>`;
    const fr = stage.querySelector('iframe'), tv = stage.querySelector('.tv'), veil = stage.querySelector('.veil'), panes = [...veil.querySelectorAll('i')], ring = veil.querySelector('.ring'), label = stage.querySelector('.dm-train');
    await new Promise((res) => fr.addEventListener('load', res, { once: true }));
    const W = fr.contentWindow, doc = fr.contentDocument;
    for (let i = 0; i < 200 && !W.__plan?.ready; i++) await new Promise((r) => setTimeout(r, 50));
    await W.document.fonts?.ready; await new Promise((r) => setTimeout(r, 400));
    // the page as the camera sees it: no caret, no transitions, no smooth scrolling (each frame must stand alone)
    const st = doc.createElement('style');
    // (the step's video strip stays out of the videos themselves)
    st.textContent = '*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important;scroll-behavior:auto!important}.vids{display:none!important}' + (cfg.css || '');
    doc.head.appendChild(st);
    const scroller = doc.getElementById('view') || doc.scrollingElement;
    const keys = (cfg.keys || []).slice().sort((a, b) => a.t - b.t);
    const q = (sel) => (sel ? doc.querySelector(sel) : null);
    // a state: the page's scroll and the camera (scale and offset in frame pixels)
    const whole = () => ({ scroll: scroller.scrollTop, s: base, x: 0, y: 0 });
    function measure(view) {
      if (!view) return { scroll: scroller.scrollTop, s: base, x: 0, y: 0 };
      const el = q(view.sel); if (!el) throw new Error('tour: no element ' + view.sel);
      const pad = view.pad ?? 20, r0 = el.getBoundingClientRect(), sr = scroller.getBoundingClientRect();
      const want = scroller.scrollTop + (r0.top - sr.top) - (view.top ?? 24);
      const max = scroller.scrollHeight - scroller.clientHeight, scroll = Math.max(0, Math.min(max, want));
      const keep = scroller.scrollTop; scroller.scrollTop = scroll; const r = el.getBoundingClientRect(); scroller.scrollTop = keep;
      const w = r.width + 2 * pad, h = r.height + 2 * pad;
      const s = Math.min(FRAME.w / w, FRAME.h / h, view.max ?? 2.2);
      const cx = FRAME.x + FRAME.w / 2, cy = FRAME.y + FRAME.h / 2;
      return { scroll, s, x: cx - s * (r.left + r.width / 2), y: cy - s * (r.top + r.height / 2) };
    }
    let lastRing = null, ringNow = null;
    let cur = whole(), from = cur, to = cur, k0 = -1, moveT = 0, moveD = 1.2, spot = null, spotFrom = null, spotT = -9, applied = new Set();
    const chartFrom = new Map();
    function act(a, t, k) {
      if (a.type === 'chart') {
        const cv = W.__plan?.route?.cv; if (!cv) throw new Error('tour: no route chart on this page');
        if (!chartFrom.has(a)) { const v0 = { ...cv.v }; cv.fit(a.box, a.pad ?? 0.02); chartFrom.set(a, [v0, { ...cv.v }]); Object.assign(cv.v, v0); }
        const [p, q2] = chartFrom.get(a), e = ease(seg(t, k.t, k.t + (a.dur || 1.5)));
        cv.v.k = Math.exp(Math.log(p.k) + (Math.log(q2.k) - Math.log(p.k)) * e); cv.v.cx = p.cx + (q2.cx - p.cx) * e; cv.v.cy = p.cy + (q2.cy - p.cy) * e; cv.apply();
        return e >= 1;
      }
      const el = q(a.sel);
      if (!el) throw new Error('tour: no element ' + a.sel);
      if (a.type === 'value') {
        const n = a.typing ? Math.round(String(a.value).length * Math.min(1, (t - k.t) / a.typing)) : String(a.value).length;
        const v = String(a.value).slice(0, n); if (el.value !== v) { el.value = v; el.dispatchEvent(new W.Event('input', { bubbles: true })); }
        return n >= String(a.value).length;
      }
      if (a.type === 'slide') {
        // a range control moving from one value to another over dur seconds (the page redraws on each input event)
        const e = ease(seg(t, k.t, k.t + (a.dur || 1))), v = Math.round(a.from + (a.to - a.from) * e);
        if (+el.value !== v) { el.value = String(v); el.dispatchEvent(new W.Event('input', { bubbles: true })); }
        return t >= k.t + (a.dur || 1);
      }
      if (a.type === 'click') { el.click(); return true; }
      if (a.type === 'class') { el.classList.toggle(a.cls, a.on !== false); return true; }
      if (a.type === 'change') { el.dispatchEvent(new W.Event('change', { bubbles: true })); return true; }
      if (a.type === 'focus') { el.dispatchEvent(new W.FocusEvent('focus')); return true; }
      return true;
    }
    this.seek = (t) => {
      // the key in force, and the page actions due by now (each runs once; typing runs until its text is complete)
      keys.forEach((k, i) => {
        if (k.t > t) return;
        (k.do || []).forEach((a, j) => { const id = i + ':' + j; if (applied.has(id)) return; if (act(a, t, k)) applied.add(id); });
        if (i > k0) {
          k0 = i;
          if ('view' in k) { from = cur; to = measure(k.view); moveT = k.t; moveD = k.move ?? 1.2; }
          if ('spot' in k) { spotFrom = spot; lastRing = ringNow; spot = k.spot; spotT = k.t; }
        }
      });
      const e = ease(seg(t, moveT, moveT + moveD));
      // zoom moves in log scale, so a big zoom feels even
      const s = Math.exp(Math.log(from.s) + (Math.log(to.s) - Math.log(from.s)) * e);
      cur = { scroll: from.scroll + (to.scroll - from.scroll) * e, s, x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e };
      scroller.scrollTop = cur.scroll;
      tv.style.transform = `translate(${cur.x.toFixed(2)}px, ${cur.y.toFixed(2)}px) scale(${cur.s.toFixed(5)})`;
      // while the camera travels the page is blurred (a motion blur), so nothing the voice is not on can be read
      const mk = seg(t, moveT, moveT + moveD), mb = mk > 0 && mk < 1 && moveD > 0.2 ? 9 * Math.pow(Math.sin(Math.PI * mk), 0.6) : 0;
      tv.style.filter = mb > 0.05 ? `blur(${mb.toFixed(2)}px)` : '';
      // the spotlight: four blurred, dimmed panes around the element and a magenta ring on it
      const a = seg(t, spotT, spotT + 0.4), el = spot ? q(spot) : null;
      if (el) {
        const r = el.getBoundingClientRect(), p = 10;
        let L = cur.x + cur.s * r.left - p, T = cur.y + cur.s * r.top - p, R = cur.x + cur.s * r.right + p, B = cur.y + cur.s * r.bottom + p;
        if (spotFrom && lastRing) { const m = ease(seg(t, spotT, spotT + 0.6)); [L, T, R, B] = [lerp(lastRing[0], L, m), lerp(lastRing[1], T, m), lerp(lastRing[2], R, m), lerp(lastRing[3], B, m)]; }
        else lastRing = null;
        if (!spotFrom || seg(t, spotT, spotT + 0.6) >= 1) ringNow = [L, T, R, B];
        // a spotlight set by the opening key is on from the first frame: a fade-in would show the whole page, numbers and all, during the dissolve into the shot
        const op = spotFrom || spotT <= 0 ? 1 : a;
        panes[0].style.cssText = `left:0;top:0;width:1920px;height:${Math.max(0, T)}px`;
        panes[1].style.cssText = `left:0;top:${B}px;width:1920px;height:${Math.max(0, 1080 - B)}px`;
        panes[2].style.cssText = `left:0;top:${T}px;width:${Math.max(0, L)}px;height:${B - T}px`;
        panes[3].style.cssText = `left:${R}px;top:${T}px;width:${Math.max(0, 1920 - R)}px;height:${B - T}px`;
        ring.style.cssText = `left:${L}px;top:${T}px;width:${R - L}px;height:${B - T}px`;
        veil.style.opacity = op.toFixed(3);
      } else {
        veil.style.opacity = spotFrom ? (1 - a).toFixed(3) : '0';
        if (a >= 1) spotFrom = null;
      }
      // the page's own training banner is on screen at the whole-page view; when it is not, the label stands in
      const nb = doc.getElementById('notice'), rb = nb?.getBoundingClientRect();
      const bannerIn = rb && cur.y + cur.s * rb.top >= 0 && cur.y + cur.s * rb.bottom <= 1080 && cur.s * rb.width > 900;
      label.style.opacity = bannerIn ? '0' : '1';
    };
    return this;
  },
};
