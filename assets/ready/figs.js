// The FAA's figures (test book FAA-CT-8080-2H) beside a question, and the large view: zoom, drag, and a ruler that keeps its
// length. Used by the practice test, the mistakes (lib.js) and Section 9 (walkaround/src/nav/figs.js). Styles: assets/ready/figs.css
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const $ = (sel, el = document) => el.querySelector(sel);

export const figName = (f) => (f === 'L1' ? 'Chart legend' : /^P/.test(f) ? 'The sign' : `Figure ${f}`);
// a page in a folder of its own (navigation/) says where the pictures are
let dir = 'assets/practice/fig/';
export const figsIn = (d) => { dir = d; };
export const figSrc = (f) => `${dir}${f}.webp`;
export const isChart = (B, f) => /Sectional/.test(B.f[f]?.t || '');
export function figHTML(B, figs, { small = false } = {}) {
  return figs.map((f) => { const m = B.f[f]; return `<figure class="rd-fig${small ? ' small' : ''}${/^P/.test(f) ? ' sign' : ''}"><button type="button" data-fig="${f}" aria-label="Make ${figName(f)} larger"><img src="${figSrc(f)}" width="${m.w}" height="${m.h}" alt="${esc(figName(f))}: ${esc(m.t)}, from the FAA’s test book" decoding="async"></button><figcaption><b>${figName(f)}</b> ${esc(m.t)} <button type="button" class="link-btn" data-fig="${f}">Make it larger</button>${isChart(B, f) && f !== 'L1' ? ' <button type="button" class="link-btn" data-fig="L1">Chart legend</button>' : ''}</figcaption></figure>`; }).join('');
}
// the large view: buttons, mouse wheel, two fingers and dragging; and a ruler to measure on a chart
let dlg = null;
export function openFig(B, f) {
  if (!dlg) {
    dlg = document.createElement('dialog'); dlg.className = 'fig-dlg'; dlg.setAttribute('aria-labelledby', 'fig-h');
    dlg.innerHTML = `<div class="fig-bar"><b id="fig-h"></b><span class="fig-tools"><button type="button" class="btn small" data-z="out" aria-label="Smaller">−</button><button type="button" class="btn small" data-z="in" aria-label="Larger">+</button><button type="button" class="btn small" data-z="fit">Fit</button><button type="button" class="btn small" data-ruler aria-pressed="false">Ruler</button></span><button type="button" class="dlg-close" aria-label="Close the figure">×</button></div>
      <p class="fig-help" hidden></p><div class="fig-pan" tabindex="0" aria-label="The figure. Use the arrow keys to move it."><div class="fig-in"><img alt=""><svg aria-hidden="true"></svg></div></div>`;
    document.body.appendChild(dlg);
    const pan = $('.fig-pan', dlg), inn = $('.fig-in', dlg), img = $('img', dlg), svg = $('svg', dlg), help = $('.fig-help', dlg), rb = $('[data-ruler]', dlg);
    const st = dlg.st = { z: 1, fit: 1, w: 1, h: 1, ruler: null, on: false };
    const size = () => { inn.style.width = `${st.w * st.z}px`; inn.style.height = `${st.h * st.z}px`; svg.setAttribute('viewBox', `0 0 ${st.w} ${st.h}`); draw(); };
    dlg.zoom = (z, cx = pan.clientWidth / 2, cy = pan.clientHeight / 2) => { z = Math.max(st.fit * 0.6, Math.min(4, z)); const x = (pan.scrollLeft + cx) / st.z, y = (pan.scrollTop + cy) / st.z; st.z = z; size(); pan.scrollLeft = x * z - cx; pan.scrollTop = y * z - cy; };
    dlg.fit = () => { const w = pan.clientWidth, h = pan.clientHeight; st.fit = Math.min(w / st.w, h / st.h); st.z = Math.min(1.6, innerWidth < 700 ? Math.max(st.fit, w / st.w) : st.fit); size(); pan.scrollLeft = 0; pan.scrollTop = 0; };
    // ---------- the ruler: a line that keeps its length when you move it, so a distance can be laid on the scale of the chart ----------
    const NEAR = () => 26 / st.z;
    function draw() {
      const r = st.ruler; if (!st.on || !r) { svg.innerHTML = ''; return; }
      const k = 1 / st.z, a = Math.atan2(r.y2 - r.y1, r.x2 - r.x1), nx = -Math.sin(a) * 9 * k, ny = Math.cos(a) * 9 * k;
      const end = (x, y) => `<line x1="${x - nx}" y1="${y - ny}" x2="${x + nx}" y2="${y + ny}" stroke="#14181B" stroke-width="${3.4 * k}"/><circle cx="${x}" cy="${y}" r="${13 * k}" fill="#FF5E1A" fill-opacity=".28" stroke="#FF5E1A" stroke-width="${2 * k}"/>`;
      svg.innerHTML = `<line x1="${r.x1}" y1="${r.y1}" x2="${r.x2}" y2="${r.y2}" stroke="#fff" stroke-width="${7 * k}" stroke-opacity=".85"/><line x1="${r.x1}" y1="${r.y1}" x2="${r.x2}" y2="${r.y2}" stroke="#14181B" stroke-width="${2.6 * k}"/>${end(r.x1, r.y1)}${end(r.x2, r.y2)}`;
    }
    const at = (e) => { const b = inn.getBoundingClientRect(); return [(e.clientX - b.left) / st.z, (e.clientY - b.top) / st.z]; };
    rb.addEventListener('click', () => {
      st.on = !st.on; rb.setAttribute('aria-pressed', String(st.on)); help.hidden = !st.on;
      if (st.on) { const cx = (pan.scrollLeft + pan.clientWidth / 2) / st.z, cy = (pan.scrollTop + pan.clientHeight / 2) / st.z, d = 70 / st.z; st.ruler = { x1: cx - d, y1: cy, x2: cx + d, y2: cy }; help.innerHTML = 'Pull the two ends onto the two places. Then press <button type="button" class="link-btn" data-level>Lay it flat</button> and pull it by its middle onto the scale of the figure. Its length stays the same.'; }
      draw();
    });
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg || e.target.closest('.dlg-close')) return dlg.close();
      const z = e.target.closest('[data-z]')?.dataset.z; if (z === 'in') dlg.zoom(st.z * 1.35); if (z === 'out') dlg.zoom(st.z / 1.35); if (z === 'fit') dlg.fit();
      if (e.target.closest('[data-level]')) { const r = st.ruler, L = Math.hypot(r.x2 - r.x1, r.y2 - r.y1), cx = (r.x1 + r.x2) / 2, cy = (r.y1 + r.y2) / 2; Object.assign(r, { x1: cx - L / 2, x2: cx + L / 2, y1: cy, y2: cy }); draw(); }
    });
    const pts = new Map(); let drag = null, pinch = null;
    pan.addEventListener('pointerdown', (e) => {
      pts.set(e.pointerId, e); if (pts.size === 2) { const [p, q] = [...pts.values()]; pinch = { d: Math.hypot(p.clientX - q.clientX, p.clientY - q.clientY), z: st.z }; drag = null; return; }
      if (st.on && st.ruler) {
        const [x, y] = at(e), r = st.ruler, d1 = Math.hypot(x - r.x1, y - r.y1), d2 = Math.hypot(x - r.x2, y - r.y2), L2 = (r.x2 - r.x1) ** 2 + (r.y2 - r.y1) ** 2, t = Math.max(0, Math.min(1, ((x - r.x1) * (r.x2 - r.x1) + (y - r.y1) * (r.y2 - r.y1)) / (L2 || 1))), dm = Math.hypot(x - r.x1 - t * (r.x2 - r.x1), y - r.y1 - t * (r.y2 - r.y1));
        const what = d1 < NEAR() && d1 <= d2 ? 'a' : d2 < NEAR() ? 'b' : dm < NEAR() ? 'm' : null;
        if (what) { drag = { what, x, y, r: { ...r } }; pan.setPointerCapture(e.pointerId); e.preventDefault(); return; }
      }
      if (e.pointerType === 'mouse' && e.button === 0) { drag = { what: 'pan', cx: e.clientX, cy: e.clientY, l: pan.scrollLeft, t: pan.scrollTop }; pan.setPointerCapture(e.pointerId); pan.classList.add('drag'); }
    });
    pan.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, e);
      if (pinch && pts.size >= 2) { const [p, q] = [...pts.values()], b = pan.getBoundingClientRect(); dlg.zoom(pinch.z * Math.hypot(p.clientX - q.clientX, p.clientY - q.clientY) / pinch.d, (p.clientX + q.clientX) / 2 - b.left, (p.clientY + q.clientY) / 2 - b.top); return; }
      if (!drag) return;
      if (drag.what === 'pan') { pan.scrollLeft = drag.l - (e.clientX - drag.cx); pan.scrollTop = drag.t - (e.clientY - drag.cy); return; }
      const [x, y] = at(e), dx = x - drag.x, dy = y - drag.y, r = st.ruler, o = drag.r;
      if (drag.what !== 'b') { r.x1 = o.x1 + dx; r.y1 = o.y1 + dy; } if (drag.what !== 'a') { r.x2 = o.x2 + dx; r.y2 = o.y2 + dy; } draw();
    });
    const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) { drag = null; pan.classList.remove('drag'); } };
    pan.addEventListener('pointerup', up); pan.addEventListener('pointercancel', up);
    // while an end of the ruler is held, the finger must not scroll the figure
    pan.addEventListener('touchmove', (e) => { if ((drag && drag.what !== 'pan') || e.touches.length > 1) e.preventDefault(); }, { passive: false });
    pan.addEventListener('wheel', (e) => { e.preventDefault(); const b = pan.getBoundingClientRect(); dlg.zoom(st.z * Math.exp(-e.deltaY * 0.0016), e.clientX - b.left, e.clientY - b.top); }, { passive: false });
    addEventListener('resize', () => { if (dlg.open) dlg.fit(); });
    dlg.load = (g) => { const m = B.f[g]; st.w = m.w; st.h = m.h; st.on = false; st.ruler = null; rb.setAttribute('aria-pressed', 'false'); rb.hidden = !isChart(B, g) || g === 'L1'; help.hidden = true; $('#fig-h', dlg).textContent = `${figName(g)}: ${m.t}`; img.src = figSrc(g); img.alt = `${figName(g)}: ${m.t}`; };
  }
  dlg.load(f); if (!dlg.open) dlg.showModal(); dlg.fit(); $('.fig-pan', dlg).focus({ preventScroll: true });
}
export function bindFigs(root, B) { root.addEventListener('click', (e) => { const f = e.target.closest('[data-fig]')?.dataset.fig; if (f) openFig(B, f); }); }

