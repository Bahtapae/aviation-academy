// world: 'fly' of the demo "rxf": the flights of Section 12 (../../fly/) for its videos. The same flight model, land, airplane and
// cameras as in Study, drawn frame by frame, so a video and its exercise look the same. Metres: [x east, y north, z above the ground].
//   flight: 'steepR', opt     a flight of fly/flights.js        ground, wind: [from, knots], windy: {...}, size, fog: 0..1 | [[t, k], ...]
//   play: [[t, 'in+2'], [t, 'out'], ...]   at the second t of the shot, the flight is at this mark (straight in between; still before and after)
//   pose: {...}               no flight: the airplane stands in this pose; poses: [{ t, bank, pitch, ... }] turns it from one to the next
//   views: [{ t, mode, d, lift, yaw, tilt, zoom, c, h, lean, p, look, fov, sy, sp, glide }]   the cameras of view.js; glide: seconds to go over
//          mode 'over': from above at the airplane's own height (c, h, lean, yaw); sx, su: the picture moves left, up by this part of its size (room for a card); drift: { yaw: 3 } a slow move, per second
//   ways: [{ t, flight, opt, from, to, color, w, ground, live }]   the way over the land or through the air (live: up to the airplane)
//   rings: [{ t, c, r, w, color }], lines: [{ t, path, w, color, ground }]
//   over, fire, other   see sample()        acts: [...]  a biplane, parachutes, a crowd ... (stunts.js); you: false  the Cessna is not there
//   arrows: [{ t: [a, b], kind, L, color, id }]   lift, up, side, weight, drag, thrust, wind, nose, go: on the airplane, turning with it
// Names for words and marks (p: 'you'): you, nose, tail, tab (the trim tab, on the right elevator), left, right, top, and the tip of every arrow by its id (or kind).
import './jdfast.js';
import * as THREE from 'three';
import { createView } from '../../fly/view.js';
import { flight } from '../../fly/flights.js';
import { FIELD_FT } from '../../fly/pilot.js';
import { ease, seg, lerp } from './anim.js';
import { span, vis } from './wbcards.js';
import { makeActs } from './stunts.js';

const W = 1920, H = 1080, D = Math.PI / 180, TONE = { lift: '#1f9d57', up: '#1f9d57', side: '#1565a8', weight: '#c0271c', drag: '#c0271c', thrust: '#ff5e1a', wind: '#1565a8', nose: '#ff5e1a', go: '#ffffff', pull: '#ff5e1a' };
const live = (t, s) => t >= s[0] && (s[1] == null || t <= s[1]);
const mark = (F, x) => { if (typeof x === 'number') return x; const m = /^(\w+?)([+-][\d.]+)?$/.exec(x); if (m[1] === 'end') return F.dur + (+m[2] || 0); if (!(m[1] in F.marks)) throw new Error(`no mark ${x}, there are ${Object.keys(F.marks)}`); return F.marks[m[1]] + (+m[2] || 0); };
const NUM = ['d', 'lift', 'yaw', 'tilt', 'zoom', 'h', 'lean', 'fov', 'sy', 'sp', 'sx', 'su'], VEC = ['c', 'p', 'look'];

export async function makeFly(cfg) {
  const canvas = document.createElement('canvas'), labels = document.createElement('div'); canvas.width = W; canvas.height = H;
  const V = await createView({ canvas, labels, base: '../../walkaround/models/', art: '../../content/weather/videos/art/' }); V.resize(W, H); await new Promise((r) => setTimeout(r, 50));
  V.setGround(cfg.ground || 'practice', cfg.wind || [0, 0]); V.setSize(cfg.size || 1); if (cfg.windy && cfg.wind?.[1]) V.windOn({ at: null, span: 900, up: 60, ...(cfg.windy === true ? {} : cfg.windy) });
  // Drawn in software, frame by frame: the flat ground gets its (constant) light as a number (f: measured against the page's own material),
  // its shadow is a small patch under the airplane, and what is inside the cowling and the cabin is only drawn from the seat.
  const G0 = V.scene.children.find((o) => o.material?.map?.image?.width >= 2048 && o.renderOrder === -10), shade = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: .52, depthWrite: false, fog: true }));
  if (G0) { const a = G0.material, b = new THREE.MeshBasicMaterial({ map: a.map, depthWrite: false }), f = [1.415, 1.483, 1.83]; b.color.setRGB(a.color.r * f[0], a.color.g * f[1], a.color.b * f[2]); b.onBeforeCompile = (s) => { a.onBeforeCompile(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vViewPosition;').replace('#include <project_vertex>', '#include <project_vertex>\nvViewPosition = - mvPosition.xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vViewPosition;').replace(/float ga =[^;]*;[^;]*;/, 'if (gd < 600.0) diffuseColor.rgb *= 1.0 + (texture2D(grain, vGr / 7.0).r - .5) * 1.15 * exp(-gd / 160.0); if (gd < 2400.0) diffuseColor.rgb *= 1.0 + (texture2D(grain, vGr / 61.0).r - .5) * .85 * exp(-gd / 900.0);'); }; a.map.anisotropy = 4; a.map.needsUpdate = true; G0.material = b; G0.receiveShadow = false; shade.receiveShadow = true; shade.position.y = -.05; shade.renderOrder = -9; V.scene.add(shade); }
  const dome = V.scene.children.find((o) => o.renderOrder === -20); if (dome) dome.geometry = new THREE.SphereGeometry(30000, 32, 14, 0, Math.PI * 2, 0, 94 * D);   // under the horizon there is only land
  const INSIDE = /^(Cylinder_Fin|Wire_|Instr_|Engine_Grey|Aluminum_Line|Ignition_Lead|Switch_|Dial_|Fire_Sleeve|Knob_Black|Vacuum_Hose|Baffle_|Mount_Steel|Avionics_|Screw_|Mixture_Red|Cadmium|Spark_Plug|Metal_Dark|Metal_Chrome|Hinge_Steel|Panel_Grey|Yoke_Black|Carpet)/, parts = [], small = [], skin = []; V.craft.traverse((o) => { if (!o.isMesh || !o.visible) return; const m = [].concat(o.material)[0]?.name || ''; if (INSIDE.test(m)) parts.push(o); if (/^Skin_Decals/.test(m)) skin.push(o); if (!/^(Paint_White|Rubber)/.test(m)) small.push(o); }); for (const o of small) o.castShadow = false;
  const F = cfg.flight ? flight(cfg.flight, cfg.opt) : null, PL = (cfg.play || [[0, 0]]).map(([t, x]) => [t, F ? mark(F, x) : 0]);
  const now = (t) => { let i = 0; while (i + 1 < PL.length && t >= PL[i + 1][0]) i++; const a = PL[i], b = PL[i + 1]; return !b || t <= a[0] ? a[1] : lerp(a[1], b[1], seg(t, a[0], b[0])); };
  // a pose without a flight: from key to key
  const base = { x: 0, y: 0, up: 928, hdg: 0, pitch: 0, bank: 0, ias: 95, alt: 4500, vs: 0, gs: 95, nz: 1, alpha: 4, beta: 0, slip: 0, turn: 0, rpm: 2300, thr: .6, elev: 0, ail: 0, rud: 0, flaps: 0 };
  const stand = (t) => { const K = cfg.poses || [{ t: 0, ...(cfg.pose || {}) }]; let q = { ...base, ...(cfg.pose || {}), ...K[0] }; for (let i = 1; i < K.length; i++) { const k = K[i], u = ease(seg(t, k.t, k.t + (k.d ?? 1.2))); if (u <= 0) break; for (const [n, v] of Object.entries(k)) if (n !== 't' && n !== 'd') q[n] = lerp(q[n], v, u); } return { ...q, alt: q.up / .3048 + FIELD_FT }; };
  // over: [[t, { rpm: 0, ... }, seconds], ...] what the flight does not have (an engine that stands still); fire: [[t, [flames, smoke], seconds], ...]; other: a second airplane { x, y, up, hdg, bank, pitch, size, keys: [[t, {...}, seconds], ...] }
  const glideTo = (K, t, a) => { for (const [t0, v, d = 1] of K) { const u = ease(seg(t, t0, t0 + d)); if (t < t0) break; for (const [n, x] of Object.entries(v)) a[n] = typeof x === 'number' && typeof a[n] === 'number' ? lerp(a[n], x, u) : x; } return a; };
  const sample = (s, t) => { const q = F ? { ...F.at(s) } : stand(t); return cfg.over ? glideTo(cfg.over, t, q) : q; };
  const fireAt = (t) => { const o = glideTo((cfg.fire || []).map(([a, [f, k], d]) => [a, { f, k }, d]), t, { f: 0, k: 0 }); return o.f || o.k ? [o.f, o.k] : null; }, otherAt = (t) => { const { keys = [], ...o } = cfg.other; return glideTo(keys, t, { bank: 0, pitch: 0, hdg: 0, ...o }); };
  // ---- the camera of the moment
  const VK = cfg.views || [{ t: 0, mode: 'chase' }], view = (t) => { let i = 0; while (i + 1 < VK.length && t >= VK[i + 1].t) i++; const b = VK[i], a = VK[i - 1], o = { mode: b.mode || 'chase', yaw: 0, tilt: 0, zoom: 1, d: 1, lift: 0, lean: 16, c: null, h: 1400, sp: -7, sy: 4, p: null, look: null, follow: false, fov: 46, sx: 0, su: 0, ...b }; if (a && b.glide) { const u = ease(seg(t, b.t, b.t + b.glide)), oa = { yaw: 0, tilt: 0, zoom: 1, d: 1, lift: 0, lean: 16, c: null, h: 1400, sp: -7, sy: 4, fov: 46, sx: 0, su: 0, ...a }; for (const n of NUM) o[n] = lerp(oa[n], o[n], u); for (const n of VEC) if (oa[n] && o[n]) o[n] = o[n].map((v, j) => lerp(oa[n][j], v, u)); }
    if (b.drift) for (const [n, v] of Object.entries(b.drift)) o[n] += v * (t - b.t); return o; };
  // the camera behind the airplane follows a little late: the mean heading of the last second
  const late = (s, t) => { let x = 0, y = 0; for (let i = 0; i < 8; i++) { const h = (F ? F.at(Math.max(0, s - i * .14)).hdg : stand(t).hdg) * D; x += Math.sin(h); y += Math.cos(h); } return Math.atan2(x, y) / D; };
  const fogAt = (t) => { const f = cfg.fog; if (!Array.isArray(f)) return f || 0; let i = 0; while (i + 1 < f.length && t >= f[i + 1][0]) i++; const a = f[i], b = f[i + 1]; return !b || t <= a[0] ? a[1] : lerp(a[1], b[1], ease(seg(t, a[0], b[0]))); };

  // ---- arrows on the airplane: from the wing (lift and its parts), the middle (weight), the nose and the tail
  const TIP = {}, X3 = THREE.Vector3, w2 = (v) => [v.x, -v.z, v.y];
  function arrows(t, q) {
    for (const [i, a] of (cfg.arrows || []).entries()) {
      const s = span(a.t), id = a.id || a.kind, key = 'ar' + i, on = live(t, s); if (!on) { V.del(key); if (TIP[id]?.key === key) TIP[id].on = false; continue; }
      const k = ease(seg(t, s[0], s[0] + .5)), L = (a.L || 6) * (a.k ? a.k(q) : 1) * (.05 + .95 * k), wing = new X3(...V.onPlane(2.4, 2.45, a.r || 0)), cg = new X3(...V.onPlane(2.5, 1.1, 0)), up = new X3(...V.onPlane(2.4, 3.45, a.r || 0)).sub(wing).normalize(), z = new X3(0, 0, 1), flat = up.clone().sub(z.clone().multiplyScalar(up.z));
      let p = wing, d = up.clone().multiplyScalar(L);
      if (a.kind === 'up') d = z.clone().multiplyScalar(L * up.z); if (a.kind === 'side') d = flat.multiplyScalar(L); if (a.kind === 'weight') { p = cg; d = z.multiplyScalar(-L); }
      const ax = new X3(...V.onPlane(-1, 1.1, 0)).sub(new X3(...V.onPlane(0, 1.1, 0))).normalize(); if (a.kind === 'thrust' || a.kind === 'nose') { p = new X3(...V.onPlane(-.3, 1.1, 0)); d = ax.multiplyScalar(L); } if (a.kind === 'drag') { p = new X3(...V.onPlane(8.1, 1.3, 0)); d = ax.multiplyScalar(-L); }
      if (a.kind === 'wind') { const h = ((cfg.wind?.[0] ?? 270) + 180) * D, v = new X3(Math.sin(h), Math.cos(h), 0); p = cg.clone().addScaledVector(v, -(a.off ?? 16)); d = v.multiplyScalar(L); } if (a.kind === 'go') { const g = a.dir * D || Math.atan2(q.vx || 0, q.vy || 1); d = new X3(Math.sin(g), Math.cos(g), 0).multiplyScalar(L); p = cg; } if (a.at) p = new X3(...a.at); if (a.to) d = new X3(...a.to).sub(p).multiplyScalar(k);
      const e = p.clone().add(d); V.arrow(key, p.toArray(), e.toArray(), { r: a.w || .16 * (cfg.size || 1), color: a.color || TONE[a.kind] || '#ff5e1a', head: a.head || 3.2 }); TIP[id] = { on: true, p: e.toArray(), key };
    }
  }
  const ways = (t, s) => { for (const [i, w] of (cfg.ways || []).entries()) { const sp = span(w.t ?? 0), key = 'way' + i; if (!live(t, sp)) { V.del(key); w._k = null; continue; } const G = w.flight ? flight(w.flight, w.opt) : F, a = mark(G, w.from ?? 0), b0 = w.live ? s : mark(G, w.to ?? 'end'), b = w.live ? b0 : lerp(a, b0, w.dur ? ease(seg(t, sp[0], sp[0] + w.dur)) : 1), k = `${b.toFixed(2)}`; if (w._k === k && V.scene) continue; w._k = k; const P = [], st = w.ground ? .4 : .15; for (let u = a; u < b; u += st) { const q = G.at(u); P.push([q.x, q.y, q.up]); } const e = G.at(Math.max(a, b)); P.push([e.x, e.y, e.up]); if (P.length > 1) V.ribbon(key, P, { w: w.w || (w.ground ? 13 : 1.2), color: w.color || '#ff5e1a', ground: !!w.ground, o: w.o ?? .95, over: !!w.over }); else V.del(key); } };
  const flats = (t) => { for (const [i, r] of (cfg.rings || []).entries()) { const s = span(r.t ?? 0), on = live(t, s), key = 'ring' + i; if (on && !r._on) V.ring(key, r.c, r.r, { w: r.w || 7, color: r.color || '#ffffff', o: r.o ?? .85 }); if (!on && r._on) V.del(key); r._on = on; } for (const [i, l] of (cfg.lines || []).entries()) { const s = span(l.t ?? 0), on = live(t, s), key = 'line' + i; if (on && !l._on) V.ribbon(key, l.path, { ground: l.ground !== false, color: l.color || '#ffffff', w: l.w || 7, o: l.o ?? .85 }); if (!on && l._on) V.del(key); l._on = on; } };

  // 'over': from above, at the height of the airplane: c (the place looked at; without it the airplane), h metres above it, north up, lean
  const NEAR = .74; function look(v, q) {
    const o = { ...v, t: v.look, d: v.d * NEAR };
    if (v.mode === 'over') { const c = v.c || [q.x, q.y], z = c[2] ?? q.up, a = v.yaw * D, l = (90 - v.lean) * D; o.mode = 'free'; o.t = [c[0], c[1], z]; o.p = [c[0] - Math.sin(a) * v.h * Math.cos(l), c[1] - Math.cos(a) * v.h * Math.cos(l), z + v.h * Math.sin(l)]; }
    if (v.track && acts) { const c = acts.at[v.track]; o.mode = 'free'; o.p = v.p.map((x, j) => x + c[j]); o.t = v.look.map((x, j) => x + c[j]); }   // the camera flies along with one of the actors
    Object.assign(V.view, o);
  }
  const acts = cfg.acts ? makeActs(V.scene, cfg.acts) : null; if (cfg.you === false) V.craft.visible = false;
  const mid = document.createElement('canvas'); mid.width = mid.height = 1;
  let ver = 0, sig = '', cur = null; const moving = !!(cfg.windy && cfg.wind?.[1]) || !!cfg.fog, spin = cfg.spin !== false;
  function draw(t) {
    const s = now(t), q = sample(s, t), v = view(t), f = fogAt(t); cur = { ...q, s };
    const k = [s.toFixed(4), JSON.stringify(v), f.toFixed(3), spin || moving ? t.toFixed(3) : '', F ? '' : JSON.stringify(q), (cfg.arrows || []).map((a) => { const p = span(a.t); return live(t, p) ? Math.min(1, t - p[0]).toFixed(2) : 0; }).join(), (cfg.ways || []).map((w) => { const p = span(w.t ?? 0); return live(t, p) ? Math.min(w.dur || 0, t - p[0]).toFixed(2) : '-'; }).join(), [...(cfg.rings || []), ...(cfg.lines || [])].map((r) => { const p = span(r.t ?? 0); return +live(t, p); }).join()].join('|');
    if (k !== sig || cfg.fire || cfg.other || cfg.over || acts) { sig = k; acts?.draw(t); if (Array.isArray(cfg.fog) || cfg.fog) V.fog(f); if (cfg.fire) V.fire(fireAt(t)); if (cfg.other) V.other(otherAt(t)); V.put(q); look(v, q); V.smooth.hdg = late(s, t); if (v.sx || v.su) V.cam.setViewOffset(W, H, v.sx * W, v.su * H, W, H); else V.cam.clearViewOffset(); for (const o of skin) o.visible = v.mode !== 'seat' && !/over|top|free/.test(v.mode) && v.d < 1.3; for (const o of parts) o.visible = v.mode === 'seat' || !!cfg.inside; const ex = cfg.you !== false && Math.max(0, q.up) * (cfg.size || 1) < 55; shade.visible = ex; if (ex) { shade.position.x = q.x; shade.position.z = -q.y; shade.scale.set(150 * (cfg.size || 1), 1, 150 * (cfg.size || 1)); } flats(t); ways(t, s); arrows(t, q); V.touch(); V.render(t, 1e-6, true); ver++; }
    return ver;
  }
  await V.R.compileAsync?.(V.scene, V.cam).catch(() => 0); draw(0); await new Promise((r) => setTimeout(r, 400)); sig = ''; draw(0); // (the clouds' pictures have arrived)
  const at = (s, h, r) => ({ get p() { return { p: V.onPlane(s, h, r), k: 0 }; }, vis: true, c: {} }), planes = { you: at(2.4, 2.9, 0), nose: at(-.4, 1.1, 0), tail: at(7.9, 2.6, 0), tab: at(7.9, 1.0, .46), left: at(2.4, 2.4, -5.3), right: at(2.4, 2.4, 5.3), top: at(2.4, 2.6, 0), wheels: at(2.6, 0, 0) };
  for (const a of cfg.arrows || []) { const id = a.id || a.kind; planes[id] = { get p() { return { p: TIP[id]?.p || [0, 0, -9e4], k: 0 }; }, vis: true, c: {} }; }
  for (const a of cfg.acts || []) planes[a.id] = { get p() { return { p: acts.at[a.id] || [0, 0, -9e4], k: 0 }; }, vis: true, c: {} };
  window.__fly = { V, F, cfg };
  return { draw, project: (p) => { const [x, y, ok] = V.project(p[0], p[1], p[2] || 0); return [x, y, ok]; }, back: canvas, mid, cabin: null, planes, poseAt: () => ({ p: [0, 0, 0], k: 0 }), gunNow: () => null, cam: V.cam, fly: true, get q() { return cur; }, get vis() { return vis; } };
}
