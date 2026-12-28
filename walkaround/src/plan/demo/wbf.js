// Demos "wbf", "wboard" and "wend": the Section 5 (Weight, Balance and Performance) video shots in the site's clear-day
// look. "wbf" is the site's own Cessna (plane3d.js, the same settings) with words, a station ruler, arms and force arrows
// tied to points on it, and white cards holding Study's own worksheet, tables and graphs (wbcards.js) over it.
//
// cfg: { duration, scene: {plane3d settings}, flat: 'sky'|'sec'|'warm'|'white' (no 3D), push: { from, to, x, y } a slow
//        push in on the picture, dim: [{ t: [a, b], k }], still (true: draw the airplane once),
//        wind: { from (deg), kt }, trees: { x, z, n, w } 50-ft trees in the world, ridge: { x, z, h, l, d }
//        words: [{ t: [a, b], text, num, nt, at: {st,y,x} or world: [x,y,z], dx, dy, kind, to, mt }]
//        ruler: { t: [a, b], y, x, from, to, marks: [{ t, st, kind, name, num, nt, dy, top }], band: { t, from, to } }
//        arms:  [{ t: [a, b], st, y, x, text, num, nt }]      an arrow from the datum to a station
//        arrows:[{ t: [a, b], at, len, dir: 'up'|'down', kind, text, side, grow: [{ t: [a, b], len }] }]
//        cg:    [{ t: [a, b], st, y, to: [{ t: [a, b], st }] }]  the CG symbol
//        say:   [{ t: [a, b], text, box: [x, y], fs, kind }]  big words on the picture
//        vec:   [{ t: [a, b], a, b: [x, y, z] in the world, kind, w, text, num, nt, dx, dy }] an arrow on the ground from a to b;
//               or { t, arc: { c: [x, y, z], r, a0, a1 (radians from +x toward +z) }, kind, text }: an angle
//        cards: [see wbcards.js, faacards.js], train: false hides the small training line }
// Section 5's page itself is not touched. Times are seconds (make.py turns the script's cues into seconds).
import * as THREE from 'three';
import { scene3d, V, ease, seg } from './s3d.js';
import { lerp } from './anim.js';
import { plane3d } from './plane3d.js';
import { FW, IN } from '../../wb/scene.js';
import { CARDS as WBCARDS, esc, vis, span, setEnd } from './wbcards.js';
import { FAACARDS, FAACSS } from './faacards.js';
import { XWCSS } from '../../wb/faacharts.js';
import { CSS } from './wbf.css.js';

const CARDS = { ...WBCARDS, ...FAACARDS };

const pt = (a) => (Array.isArray(a) ? a : [a.x || 0, a.y ?? 1, -(FW + IN * a.st)]);
const style = () => { if (!document.getElementById('wbf-css')) { const s = document.createElement('style'); s.id = 'wbf-css'; s.textContent = CSS + XWCSS + FAACSS; document.head.appendChild(s); } };
const el = (html, root) => { const d = document.createElement('div'); d.innerHTML = html.trim(); const e = d.firstElementChild; root.appendChild(e); return e; };

// when the 3D picture changes: outside these spans the last drawing stays up (it would be the same drawing)
function busy(s) {
  const I = [], add = (a, b) => I.push([a - 0.05, b + 0.05]), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const keys = (L, f) => { for (let i = 0; i + 1 < (L || []).length; i++) if (!same(f(L[i]), f(L[i + 1]))) add(L[i].t, L[i + 1].t); };
  keys((s.cam || []).slice().sort((a, b) => a.t - b.t), (k) => [k.pos, k.at, k.fov, k.fit]); keys(s.att, (k) => [k.roll, k.pitch, k.yaw]);
  for (const f of [...(s.fades || []), ...(s.moves || []), ...(Array.isArray(s.rig) ? s.rig : []), ...(s.parts || [])]) add(...f.t);
  for (const f of [...(s.zones || []), ...(Array.isArray(s.cutaway) ? s.cutaway : []), ...(s.datum || [])]) add(f.t, f.t);
  if (s.fly) add(s.fly.start || 0, 1e9); if (s.prop) add(s.propStart || 0, 1e9); if (s.remap) add(0, 1e9);
  return (t) => I.some(([a, b]) => t >= a && t <= b);
}

const lam = (c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
// a row of conifers, the tallest 50 ft (15.24 m)
function trees(o) {
  const g = new THREE.Group(); let a = 4211; const R = () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; }, mats = ['#4A7F45', '#568C4B', '#3F7340'].map(lam), bark = lam('#5A4A3A');
  const n = o.n || 26, w = o.w || 120, cone = new THREE.ConeGeometry(1, 1, 7), tr = new THREE.CylinderGeometry(0.3, 0.4, 1, 6);
  for (let i = 0; i < n; i++) {
    const h = 15.24 * (i % 5 === 0 ? 1 : 0.72 + R() * 0.27), t = new THREE.Group(), m = mats[i % 3]; t.position.set((o.x || 0) + (R() - 0.5) * (o.d || 16), 0, (o.z || 0) + ((i + 0.5) / n - 0.5) * w + (R() - 0.5) * 2);
    const k = new THREE.Mesh(tr, bark); k.scale.set(1, h * 0.2, 1); k.position.y = h * 0.1; t.add(k);
    for (const [y0, hh, r] of [[0.12, 0.46, 0.21], [0.36, 0.4, 0.165], [0.6, 0.4, 0.115]]) { const c = new THREE.Mesh(cone, m); c.scale.set(h * r, h * hh, h * r); c.position.y = h * (y0 + hh / 2); c.rotation.y = R() * 6; t.add(c); }
    g.add(t);
  }
  return g;
}
// a long ridge across the way: its top h metres above the field
function ridge(o) {
  const L = o.l || 9000, D = o.d || 1500, nx = 70, nz = 14, pos = [], idx = [], N = (x) => 0.72 + 0.28 * Math.sin(x * 2.1 + 1) * Math.cos(x * 0.77) + 0.06 * Math.sin(x * 9.3);
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const u = j / nz * 2 - 1, k = Math.pow(1 - Math.abs(u), 1.25), jit = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; const r = jit - Math.floor(jit); const mid = Math.exp(-(((i / nx - 0.5) / 0.09) ** 2)); pos.push(u * D, k * o.h * Math.max(mid, N(i / nx * 14) * 0.93) * (1 - 0.1 * r * (k < 0.98 ? 1 : 0)), (i / nx - 0.5) * L); }
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = i * (nz + 1) + j, b = a + 1, c = a + nz + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: o.color || '#6E7F55', flatShading: true, side: THREE.DoubleSide })); m.position.set(o.x || 0, -4, o.z || 0); m.frustumCulled = false; return m;
}

export const wbf = {
  id: 'wbf', title: 'Section 5: the Cessna with Study\'s own worksheet, tables and graphs', duration: 6, kind: '3d',
  async setup(stage, D, cfg = {}) {
    style(); this.duration = cfg.duration || this.duration; setEnd(this.duration);
    const S = cfg.scene;
    stage.innerHTML = `<div class="wbf ${cfg.flat ? 'flat-' + cfg.flat : ''}"><div class="wf-cam"><div class="wf-3d"></div><div class="wf-dim"></div><div class="wf-ov"><svg width="1920" height="1080" viewBox="0 0 1920 1080"></svg></div></div><div class="wf-cards"></div>${cfg.train === false ? '' : '<p class="wf-train">Training only</p>'}</div>`;
    const q = (s) => stage.querySelector(s), camEl = q('.wf-cam'), ov = q('.wf-ov'), svg = q('.wf-ov svg'), cards = q('.wf-cards'), dim = q('.wf-dim');
    let p3 = null, sc = null, isBusy = () => false, drawn = false;
    if (S) {
      sc = await scene3d(); const w = sc.video.world;
      if (this.extra) for (const x of this.extra) w.group.remove(x); this.extra = [];
      // the world's simple parked airplanes: through the long lens of a side view their red tails are flat red boxes
      w.group.traverse((o) => { if (o.children.length === 5 && o.children[1].geometry?.parameters?.width === 10.6) o.visible = false; });
      if (cfg.wind) w.wind((cfg.wind.from * Math.PI) / 180, cfg.wind.kt);
      for (const o of [].concat(cfg.trees || [])) this.extra.push(trees(o)); if (cfg.ridge) this.extra.push(ridge(cfg.ridge));
      for (const x of this.extra) w.group.add(x);
      // the 3D shot runs inside this one, on its own layer
      p3 = Object.create(plane3d); await p3.setup(q('.wf-3d'), D, { scale: 0.75, ...S, duration: this.duration });
      q('.wf-3d').style.cssText = ''; isBusy = busy(S);
      // a carried bag that starts on board is put back in its baggage area by setup: hand it to the airplane again, where seek places it
      for (const m of S.moves || []) sc.np.byName('C172S').add(sc.video.loads['bag_' + m.bag]);
    }
    const Y = V(0, 1, 0), project = (a) => { const sim = sc.video.sim, w = a.world ? V(a.world[0] - sim.x, a.world[1] - sim.h, a.world[2] - sim.z).applyAxisAngle(Y, sim.hdg) : sc.M(...pt(a)); const p = w.project(sc.nearCam); return [(p.x * 0.5 + 0.5) * 1920, (-p.y * 0.5 + 0.5) * 1080]; };
    const words = (cfg.words || []).map((w) => ({ ...w, el: el(`<div class="wl ${w.kind || ''}"><b>${esc(w.text)}</b>${w.num ? `<i>${esc(w.num)}</i>` : ''}</div>`, ov) }));
    const says = (cfg.say || []).map((w) => ({ ...w, el: el(`<p class="wt ${w.kind || ''}" style="left:${w.box[0]}px;top:${w.box[1]}px;${w.fs ? `font-size:${w.fs}px;` : ''}${w.box[2] ? `width:${w.box[2]}px;white-space:normal;` : ''}">${esc(w.text)}</p>`, cards) }));
    const deck = (cfg.cards || []).map((c) => {
      const [x, y, w] = c.box, e = el(`<section class="wc wc-${c.type} ${c.bare ? 'bare' : ''}" style="left:${x}px;top:${y}px;width:${w}px;font-size:${c.fs || 32}px">${c.title ? `<h3>${esc(c.title)}</h3>` : ''}<div class="wc-b"></div></section>`, cards);
      if (!CARDS[c.type]) throw new Error('no card type ' + c.type);
      // a card with no title waits for its first line: never an empty white box
      const first = c.title ? null : c.type === 'calc' ? Math.min(...c.lines.flat().map((q) => q[0])) : ['terms', 'checks'].includes(c.type) ? Math.min(...c.items.map((q) => q.t)) : null, tt = span(c.t);
      if (first != null) tt[0] = Math.max(tt[0], first - 0.2);
      return { c, e, t: tt, up: CARDS[c.type](c, e.querySelector('.wc-b')) };
    });
    // the ruler, the marks on it, the arms and the arrows are drawn again each frame in one SVG
    const rl = cfg.ruler, rmarks = (rl?.marks || []).map((m) => ({ ...m, el: el(`<div class="wl st k-${m.kind || ''}"><b>${esc(m.name)}</b>${m.num ? `<i>${esc(m.num)}</i>` : ''}</div>`, ov) }));
    const armEls = (cfg.arms || []).map((m) => ({ ...m, el: el(`<div class="wl hot"><b>${esc(m.text)}</b>${m.num ? `<i>${esc(m.num)}</i>` : ''}</div>`, ov) }));
    const arrEls = (cfg.arrows || []).map((m) => ({ ...m, el: m.text ? el(`<div class="wl ${m.lab || ''}"><b>${esc(m.text)}</b></div>`, ov) : null }));
    const vecs = (cfg.vec || []).map((m) => ({ ...m, el: m.text ? el(`<div class="wl ${m.lab || ''}"><b>${esc(m.text)}</b>${m.num ? `<i>${esc(m.num)}</i>` : ''}</div>`, ov) : null }));
    const imgs = [...stage.querySelectorAll('.wf-cards img')]; await Promise.all(imgs.map((i) => i.decode()));
    const put = (e, x, y, o, a = 0.5, b = 0.5) => { e.style.opacity = o.toFixed(3); e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${-a * 100}%,${-b * 100}%)`; };
    const numOn = (e, t, t0) => { const i = e.querySelector('i'); if (i) { const k = ease(seg(t, t0, t0 + 0.25)); i.style.opacity = k.toFixed(3); i.style.display = k > 0 ? '' : 'none'; } };
    const TONE = { front: '#1D5FA8', rear: '#7A4DB3', b1: '#0E7F5C', b2: '#C25E0C', fuel: '#2F8FD8', empty: '#6F7A82', hot: '#FF5E1A', ok: '#1E7A46', no: '#B3261E', ink: '#14181B', blue: '#1D5FA8', white: '#FFFFFF' };
    this.seek = (t) => {
      if (p3 && (!drawn || isBusy(t))) { p3.seek(t); drawn = true; }
      const P = cfg.push; if (P) { const k = seg(t, 0, this.duration), s = lerp(P.from ?? 1, P.to ?? 1.05, k); camEl.style.transformOrigin = `${P.x ?? 50}% ${P.y ?? 50}%`; camEl.style.transform = `scale(${s.toFixed(5)})`; }
      let d = 0; for (const x of cfg.dim || []) { const s = span(x.t); if (t >= s[0]) d = Math.max(d, vis(t, s[0], s[1], 0.6, 0.5) * (x.k ?? 0.5)); } dim.style.opacity = d.toFixed(3);
      let g = '';
      if (rl) {
        const s = span(rl.t), o = t < s[0] ? 0 : vis(t, s[0], s[1], 0.5), P0 = (st) => project({ st, y: rl.y, x: rl.x || 0 });
        if (o > 0) {
          const a = P0(rl.from ?? -20), b = P0(rl.to ?? 145), grow = ease(seg(t, s[0], s[0] + 0.9)), e = [lerp(a[0], b[0], grow), lerp(a[1], b[1], grow)];
          let q2 = `<line x1="${a[0]}" y1="${a[1]}" x2="${e[0]}" y2="${e[1]}" stroke="#fff" stroke-width="34" stroke-linecap="round"/><line x1="${a[0]}" y1="${a[1]}" x2="${e[0]}" y2="${e[1]}" stroke="#14181B" stroke-width="3"/>`;
          if (rl.band) { const bs = span(rl.band.t), bo = t < bs[0] ? 0 : vis(t, bs[0], bs[1]); if (bo > 0) { const u = P0(rl.band.from), v = P0(rl.band.to); q2 += `<line x1="${u[0]}" y1="${u[1]}" x2="${v[0]}" y2="${v[1]}" stroke="#1E9A55" stroke-width="34" opacity="${bo.toFixed(3)}"/>`; } }
          for (let st = Math.ceil((rl.from ?? -20) / 10) * 10; st <= (rl.to ?? 145); st += 10) { const p = P0(st); if (seg(p[0], a[0], b[0]) > grow + 1e-6) continue; q2 += `<line x1="${p[0]}" y1="${p[1] - (st % 50 ? 9 : 16)}" x2="${p[0]}" y2="${p[1] + (st % 50 ? 9 : 16)}" stroke="#14181B" stroke-width="${st === 0 ? 7 : 3}"/>`; }
          g += `<g opacity="${o.toFixed(3)}">${q2}</g>`;
        }
        for (const m of rmarks) {
          const ms = span(m.t), mo = Math.min(o, t < ms[0] ? 0 : vis(t, ms[0], ms[1])), p = P0(m.st); numOn(m.el, t, m.nt ?? ms[0]);
          put(m.el, p[0] + (m.dx || 0), p[1] + (m.dy ?? 62), mo); if (mo <= 0) continue;
          const c = TONE[m.kind] || '#14181B', topY = m.top != null ? project({ st: m.st, y: m.top, x: rl.x || 0 })[1] : p[1] - 20;
          g += `<g opacity="${mo.toFixed(3)}"><line x1="${p[0]}" y1="${topY}" x2="${p[0]}" y2="${p[1] + (m.dy ?? 62) * 0.6}" stroke="${c}" stroke-width="5" ${m.top != null ? 'stroke-dasharray="14 9"' : ''}/><circle cx="${p[0]}" cy="${p[1]}" r="13" fill="${c}" stroke="#fff" stroke-width="4"/>${m.top != null ? `<circle cx="${p[0]}" cy="${topY}" r="9" fill="${c}" stroke="#fff" stroke-width="3"/>` : ''}</g>`;
        }
      }
      for (const m of armEls) {
        const s = span(m.t), o = t < s[0] ? 0 : vis(t, s[0], s[1]); const a = o > 0 ? project({ st: 0, y: m.y, x: m.x || 0 }) : [0, 0], b = o > 0 ? project({ st: m.st, y: m.y, x: m.x || 0 }) : [0, 0], k = ease(seg(t, s[0], s[0] + 0.8)), e = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], dir = Math.sign(b[0] - a[0]) || 1;
        numOn(m.el, t, m.nt ?? s[0]); put(m.el, (a[0] + b[0]) / 2 + (m.dx || 0), (a[1] + b[1]) / 2 + (m.dy ?? -46), o * ease(seg(t, s[0] + 0.35, s[0] + 0.7))); if (o <= 0) continue;
        g += `<g opacity="${o.toFixed(3)}"><line x1="${a[0]}" y1="${a[1] - 34}" x2="${a[0]}" y2="${a[1] + 34}" stroke="#fff" stroke-width="13"/><line x1="${a[0]}" y1="${a[1]}" x2="${e[0] - dir * 22}" y2="${e[1]}" stroke="#fff" stroke-width="18"/><polygon points="${e[0] + dir * 6},${e[1]} ${e[0] - dir * 36},${e[1] - 25} ${e[0] - dir * 36},${e[1] + 25}" fill="#fff"/>
          <line x1="${a[0]}" y1="${a[1] - 30}" x2="${a[0]}" y2="${a[1] + 30}" stroke="#FF5E1A" stroke-width="7"/><line x1="${a[0]}" y1="${a[1]}" x2="${e[0] - dir * 24}" y2="${e[1]}" stroke="#FF5E1A" stroke-width="10"/><polygon points="${e[0]},${e[1]} ${e[0] - dir * 32},${e[1] - 18} ${e[0] - dir * 32},${e[1] + 18}" fill="#FF5E1A"/></g>`;
      }
      for (const m of arrEls) {
        const s = span(m.t), o = t < s[0] ? 0 : vis(t, s[0], s[1]); if (o <= 0) { if (m.el) m.el.style.opacity = 0; continue; }
        let len = m.len || 200, st = m.at.st; for (const w of m.grow || []) if (t >= w.t[0]) { const k = ease(seg(t, w.t[0], w.t[1])); len = lerp(len, w.len ?? len, k); if (w.st != null) st = lerp(st, w.st, k); }
        len *= ease(seg(t, s[0], s[0] + 0.6)); const p = project({ ...m.at, st }), up = m.dir !== 'down' ? -1 : 1, c = TONE[m.kind] || '#14181B', w2 = m.w || 17, h = Math.min(62, len * 0.5), y0 = p[1], y1 = p[1] + up * len, hw = w2 + 20;
        const poly = `${p[0] - w2},${y0} ${p[0] - w2},${y1 - up * h} ${p[0] - hw},${y1 - up * h} ${p[0]},${y1} ${p[0] + hw},${y1 - up * h} ${p[0] + w2},${y1 - up * h} ${p[0] + w2},${y0}`;
        g += `<polygon points="${poly}" fill="${c}" stroke="#fff" stroke-width="6" stroke-linejoin="round" opacity="${o.toFixed(3)}"/>`;
        if (m.el) put(m.el, p[0] + (m.dx ?? 0), y1 + (m.dy ?? up * 44), o * ease(seg(t, s[0] + 0.3, s[0] + 0.6)));
      }
      for (const m of vecs) {
        const s = span(m.t), o = t < s[0] ? 0 : vis(t, s[0], s[1]); if (o <= 0) { if (m.el) m.el.style.opacity = 0; continue; }
        const c = TONE[m.kind] || '#14181B', w = m.w || 18, k = ease(seg(t, s[0], s[0] + 0.9)); let q;
        if (m.arc) {
          const { c: C, r, a0, a1 } = m.arc, P = (a, rr = r) => project({ world: [C[0] + rr * Math.cos(a), C[1], C[2] + rr * Math.sin(a)] }), L = Array.from({ length: 25 }, (_, i) => P(lerp(a0, a1, (i / 24) * k)).map((v) => v.toFixed(1)).join(' ')), O = project({ world: C });
          g += `<g opacity="${o.toFixed(3)}"><path d="M${O[0].toFixed(1)} ${O[1].toFixed(1)}L${L.join('L')}Z" fill="${c}" opacity=".45"/><path d="M${L.join('L')}" fill="none" stroke="#fff" stroke-width="12"/><path d="M${L.join('L')}" fill="none" stroke="${c}" stroke-width="7"/></g>`; q = P((a0 + a1) / 2, r * (m.arc.at || 1.25));
        } else {
          const a = project({ world: m.a }), b = project({ world: m.b }), e = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]], hw = w * 1.9, hl = w * 2.7, h = [e[0] - u[0] * hl, e[1] - u[1] * hl], f = (v) => v.map((z) => z.toFixed(1)).join(','), pt2 = (p, x, y) => f([p[0] + n[0] * x + u[0] * y, p[1] + n[1] * x + u[1] * y]);
          g += `<polygon points="${pt2(a, w / 2, 0)} ${pt2(h, w / 2, 0)} ${pt2(h, hw, -4)} ${f(e)} ${pt2(h, -hw, -4)} ${pt2(h, -w / 2, 0)} ${pt2(a, -w / 2, 0)}" fill="${c}" stroke="#fff" stroke-width="7" stroke-linejoin="round" paint-order="stroke" opacity="${o.toFixed(3)}"/>`; q = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        }
        if (m.el) { numOn(m.el, t, m.nt ?? s[0]); put(m.el, q[0] + (m.dx || 0), q[1] + (m.dy || 0), o * ease(seg(t, s[0] + 0.3, s[0] + 0.6))); }
      }
      for (const m of cfg.cg || []) {
        const s = span(m.t), o = t < s[0] ? 0 : vis(t, s[0], s[1]); if (o <= 0) continue; let st = m.st; for (const w of m.to || []) if (t >= w.t[0]) st = lerp(st, w.st, ease(seg(t, w.t[0], w.t[1])));
        const p = project({ st, y: m.y ?? 1.1, x: m.x || 0 }), r = (m.r || 34) * lerp(1.5, 1, ease(seg(t, s[0], s[0] + 0.45)));
        g += `<g opacity="${o.toFixed(3)}" transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})"><circle r="${r + 5}" fill="#fff"/><circle r="${r}" fill="#14181B"/><path d="M0 0 L0 ${-r} A${r} ${r} 0 0 1 ${r} 0 Z M0 0 L0 ${r} A${r} ${r} 0 0 1 ${-r} 0 Z" fill="#FFD23F"/><circle r="${r}" fill="none" stroke="#14181B" stroke-width="4"/></g>`;
      }
      for (const w of words) {
        const s = span(w.t), o = t < s[0] ? 0 : vis(t, s[0], s[1]); if (o <= 0) { w.el.style.opacity = 0; continue; }
        const a0 = w.world ? { world: w.world } : w.at; let p = w.xy ? w.xy : project(a0); if (w.to) { const k = ease(seg(t, w.mt[0], w.mt[1])), b = project(w.to); p = [lerp(p[0], b[0], k), lerp(p[1], b[1], k)]; }
        numOn(w.el, t, w.nt ?? s[0]); const x = p[0] + (w.dx || 0), y = p[1] + (w.dy ?? -90); put(w.el, x, y, o);
        if (!w.xy && Math.hypot(w.dx || 0, w.dy ?? -90) > 30) g += `<g opacity="${o.toFixed(3)}"><line x1="${p[0]}" y1="${p[1]}" x2="${x}" y2="${y}" stroke="#fff" stroke-width="9"/><line x1="${p[0]}" y1="${p[1]}" x2="${x}" y2="${y}" stroke="#14181B" stroke-width="4"/><circle cx="${p[0]}" cy="${p[1]}" r="10" fill="#FF5E1A" stroke="#fff" stroke-width="4"/></g>`;
      }
      svg.innerHTML = g;
      for (const w of says) { const s = span(w.t), o = t < s[0] ? 0 : vis(t, s[0], s[1]); w.el.style.opacity = o.toFixed(3); w.el.style.transform = `translateY(${((1 - ease(seg(t, s[0], s[0] + 0.45))) * 26).toFixed(1)}px)`; }
      for (const c of deck) { const o = t < c.t[0] ? 0 : vis(t, c.t[0], c.t[1]); c.e.style.opacity = o.toFixed(3); c.e.style.visibility = o > 0 ? 'visible' : 'hidden'; if (o > 0) { c.e.style.transform = `translateY(${((1 - ease(seg(t, c.t[0], c.t[0] + 0.4))) * 26).toFixed(1)}px)`; c.up(t); } }
    };
    return this;
  },
};

// a board of cards on a flat color: lists, mistakes and the recap (the clear-day twin of board.js)
// cfg: { kicker, title, cols, flat, items: [{ t, big, head, body, num, tn, tone, page }] }
export const wboard = {
  id: 'wboard', title: 'Section 5: term cards and lists', duration: 10, kind: '2d',
  setup(stage, D, cfg = {}) {
    style(); this.duration = cfg.duration || this.duration;
    const items = (cfg.items || []).map((x, i) => ({ page: 0, ...x, i })), pages = [...new Set(items.map((x) => x.page))].sort((a, b) => a - b);
    stage.innerHTML = `<div class="wbf flat-${cfg.flat || 'sky'}"><header class="bh">${cfg.kicker ? `<p>${esc(cfg.kicker)}</p>` : ''}<h2>${esc(cfg.title)}</h2></header>${pages.map((p) => `<ol class="bp ${items.filter((x) => x.page === p).length < 4 ? 'few' : items.filter((x) => x.page === p).length < 7 ? 'mid' : ''}" style="--cols:${cfg.cols || 2}">${items.filter((x) => x.page === p).map((x) => `<li class="bc ${x.tone || ''}" data-i="${x.i}">${x.big ? `<span class="big">${esc(x.big)}</span>` : ''}<div><b>${esc(x.head)}</b>${x.body ? `<p>${esc(x.body)}</p>` : ''}${x.num ? `<p class="num">${esc(x.num)}</p>` : ''}</div></li>`).join('')}</ol>`).join('')}<p class="wf-train">Training only</p></div>`;
    const els = new Map([...stage.querySelectorAll('.bc')].map((e) => [+e.dataset.i, e])), pe = [...stage.querySelectorAll('.bp')], pt0 = pages.map((p) => Math.min(...items.filter((x) => x.page === p).map((x) => x.t)));
    this.seek = (t) => {
      let pi = 0; pt0.forEach((a, k) => { if (t >= a - 0.2) pi = k; }); pe.forEach((e, k) => { e.style.opacity = (k + 1 < pages.length ? 1 - ease(seg(t, pt0[k + 1] - 0.4, pt0[k + 1] - 0.05)) : 1).toFixed(3); e.style.visibility = k === pi || (k === pi - 1 && t < pt0[pi]) ? 'visible' : 'hidden'; });
      let now = null; for (const x of items) if (t >= x.t) now = x; if (cfg.out != null && t >= cfg.out) now = null;
      for (const x of items) { const e = els.get(x.i), a = ease(seg(t, x.t - 0.05, x.t + 0.35)); e.style.opacity = a.toFixed(3); e.style.transform = `translateY(${((1 - a) * 22).toFixed(1)}px)`; e.classList.toggle('now', x === now); const n = e.querySelector('.num'); if (n) n.style.opacity = ease(seg(t, x.tn ?? x.t, (x.tn ?? x.t) + 0.3)).toFixed(3); }
    };
    return this;
  },
};

// the end card, in the same colors: the same words and timing as endcard.js
export const wend = {
  id: 'wend', title: 'End card, clear-day colors', duration: 2.25, kind: '2d',
  setup(stage, D, cfg = {}) {
    style();
    stage.innerHTML = `<div class="wbf flat-sec"><div class="ecw"><svg viewBox="0 0 60 40" aria-hidden="true"><path fill="none" stroke="#14181B" stroke-width="4" stroke-linecap="round" d="M4 3v35"/><path fill="#14181B" d="M7 4l13 1.7v15.6L7 23zM33 7.4l12 1.6v9L33 19.6z"/><path fill="#fff" d="M20 5.7l13 1.7v12.2l-13 1.7zM45 9l11 1.4v5.8L45 18z"/></svg><p class="nm">Aviationary</p><p class="sb">${esc(cfg.sub || 'Weight, Balance and Performance')}</p></div></div>`;
    const inn = stage.querySelector('.ecw'), sub = stage.querySelector('.sb'), e3 = (k) => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);
    this.seek = (t) => { inn.style.transform = `scale(${(0.97 + 0.03 * e3(t / 1.2)).toFixed(4)})`; sub.style.opacity = String(Math.min(1, Math.max(0, (t - 0.25) / 0.6))); };
    return this;
  },
};
