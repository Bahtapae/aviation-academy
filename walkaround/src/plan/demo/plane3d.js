// Demo "plane3d": a 3D shot of the site's own Cessna (models/c172s.glb, with Section 5's people, bags and fuel), set up
// by a settings file, so each video gets its own camera moves and story beats without new code.
//
// cfg: {
//   duration,
//   place: { x, z, h, hdg }            where the airplane is in the Section 3 world (default: the tie-down on the ramp)
//   fly:   { v, climb, turn, acc, start, drift }  moving: metres a second along the heading, metres a second up, radians a second;
//          acc speeds it up (m/s2) from start (s); drift: [vx, vz] world metres a second added (a crosswind carrying it sideways)
//   load:  { seats: { pilot, front, rearL, rearR }, bags: [{ id, at }], fuelGal }   the loading at t = 0
//   fades: [{ who: 'rearL', t: [t0, t1], to: 1 }]                                     people fading in or out
//   moves: [{ bag: 'duffel', to: 'b1', t: [t0, t1] }]                                bags carried (an arc)
//   rig:   { door_L: 0|1, baggage_door: 0|1 } or [{ k, t: [t0, t1], to }]            doors
//   prop:  degrees a second (0 = still); propStart: when it starts turning (the shot's story time)
//   cutaway: [{ t, on }] or true       the Blender cutaway (cabin walls hidden); a soft light from the camera with it
//   zones: [{ t, st: 'front'|'rear'|'b1'|'b2'|'fuel'|null, soft: [] }]                 stations glowing
//   cam:   [{ t, pos: [x,y,z], at: [x,y,z], fov, ease }]   in the airplane's C172S frame (so it rides along in flight);
//          with world: true, pos and at are in the Section 3 world frame (a camera standing beside the runway)
//          fit: share of the frame width the wingspan fills (the lens zooms each frame to keep it; with at: 'plane')
//   labels:[{ t: [t0, t1], text, at: [x,y,z], to, mt: [t0, t1], dx, dy, kind }]   words tied to a point on the airplane (no number
//          unless the narration says it at that moment)
//   datum: [{ t, on }]                  Section 5's datum plane (station 0)
//   grade: a CSS filter on the picture (a warmer morning, say)
//   remap: [[t, tSrc], ...]  play the shot's own time differently (piecewise straight lines): a rewind runs tSrc backwards
//   rewind: [t0, t1]         the rewind look in that span: a cooler, flatter picture and a "◀◀" mark in the corner (no words)
//   phone: [{ t: [t0, t1] }] a phone in the corner that buzzes in those spans; its screen holds shapes only, no text
//   att:   [{ t, roll, pitch, yaw }] degrees, the airplane turned about its own axes (not with fly): roll right wing down,
//          pitch nose up, yaw nose right
//   farNear: the outside world's near plane in metres (default 1.5): set it nearer for a low camera close to a wheel
//   parts: [{ t: [t0, t1], names: [Blender node names], through }]   parts lit in amber, Airplane Basics' highlight colour
//          (a soft glow laid on the part's own surface, so it moves with it); through: seen through what hides it
//          ring: an amber ring drawn round the part instead (an instrument dial, whose needle and face stay readable)
// Any point may be { st, y, x } instead of [x, y, z]: st is the station (inches aft of the datum), as in Figure 32.
// }
import * as THREE from 'three';
import { scene3d, attach, fade, rig, inC, V, ease, seg } from './s3d.js';
import { FW, IN } from '../../wb/scene.js';

// a point on the airplane: [x, y, z] in its C172S frame, or { st: station in inches from the datum, y, x }
const pt = (a) => (Array.isArray(a) ? a : [a.x || 0, a.y ?? 1, -(FW + IN * a.st)]);

const BAGS = ['duffel', 'carryon', 'backpack'];
const PEOPLE = { pilot: 'pilot', front: 'front_passenger', rearL: 'rear_passenger_l', rearR: 'rear_passenger_r' };
const lerp3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

function track(keys, t, pick) {
  // the camera between keyframes: hold before the first and after the last, ease in between
  if (!keys.length) return null;
  let i = 0; while (i < keys.length - 1 && keys[i + 1].t <= t) i++;
  const a = keys[i], b = keys[i + 1];
  if (!b || t <= a.t) return pick(a, a, 0);
  const k = seg(t, a.t, b.t), e = b.ease === 'linear' ? k : ease(k);
  return pick(a, b, e);
}

export const plane3d = {
  id: 'plane3d', title: '3D: the site\'s own Cessna, set by a settings file', duration: 6, kind: '3d',
  async setup(stage, D, cfg = {}) {
    this.duration = cfg.duration || this.duration;
    const sc = await scene3d();
    stage.innerHTML = '<div class="dm dm3"><div class="p3-labels"></div>' +
      (cfg.rewind ? '<div class="p3-rw" aria-hidden="true"><i></i><i></i></div>' : '') +
      (cfg.phone ? '<div class="p3-phone" aria-hidden="true"><div class="ph-body"><div class="ph-scr"><i class="b1"></i><i class="b2"></i><i class="b3"></i><i class="dot"></i></div></div><span class="ph-buzz l"></span><span class="ph-buzz r"></span></div>' : '') + '</div>';
    const cv = attach(stage); cv.style.filter = cfg.grade || '';
    const v = sc.video, labelsEl = stage.querySelector('.p3-labels');
    const load = cfg.load || { seats: { pilot: 1, front: 0, rearL: 0, rearR: 0 }, bags: [], fuelGal: 30 };
    const moves = cfg.moves || [];
    // bags that get carried: where they start and end, in the airplane's frame
    const from = {}, to = {};
    if (moves.length) {
      const atStart = Object.fromEntries((load.bags || []).map((b) => [b.id, b.at]));
      const startBags = BAGS.map((id) => ({ id, lb: 1, at: atStart[id] || 'ramp' }));
      sc.setLoading({ ...load, bags: startBags });
      for (const m of moves) from[m.bag] = inC(sc, v.loads['bag_' + m.bag]);
      sc.setLoading({ ...load, bags: BAGS.map((id) => ({ id, lb: 1, at: (moves.find((m) => m.bag === id) || {}).to || atStart[id] || 'ramp' })) });
      for (const m of moves) to[m.bag] = inC(sc, v.loads['bag_' + m.bag]);
      const C = sc.np.byName('C172S'); for (const m of moves) C.add(v.loads['bag_' + m.bag]);
    }
    sc.setLoading({ ...load, bags: (load.bags || []).map((b) => ({ lb: 1, ...b })) });
    if (moves.length) for (const m of moves) v.loads['bag_' + m.bag].visible = true;
    // bags not in the load and not carried stay out of the picture
    const shown = new Set([...(load.bags || []).map((b) => b.id), ...moves.map((m) => m.bag)]);
    for (const id of BAGS) if (v.loads['bag_' + id]) v.loads['bag_' + id].visible = shown.has(id);
    const seats = { pilot: 0, front: 0, rearL: 0, rearR: 0, ...(load.seats || {}) };
    const rigKeys = Array.isArray(cfg.rig) ? cfg.rig : Object.entries(cfg.rig || {}).map(([k, val]) => ({ k, t: [0, 0], to: val }));
    const rig0 = { door_L: 0, baggage_door: 0 };
    const cut = Array.isArray(cfg.cutaway) ? cfg.cutaway : [{ t: 0, on: !!cfg.cutaway }];
    const zones = cfg.zones || [];
    const place = { x: -137.5, z: -214, h: 1.45, hdg: Math.PI / 2, ...(cfg.place || {}) };
    const fly = cfg.fly;
    const camKeys = (cfg.cam || [{ t: 0, pos: [4.6, 2.1, -8.2], at: [0, 1, -3], fov: 38 }]).slice().sort((a, b) => a.t - b.t);
    const labels = (cfg.labels || []).map((l) => { const el = document.createElement('div'); el.className = 'p3-label ' + (l.kind || ''); el.innerHTML = l.kind === 'pivot' ? `<i></i><span>${l.text}</span>` : `<span>${l.text}</span>`; labelsEl.appendChild(el); return { ...l, el }; });

    const rwEl = stage.querySelector('.p3-rw'), phEl = stage.querySelector('.p3-phone');
    // parts to light: an amber layer drawn on each part's own triangles (a merged part through a copy of its range, a
    // moving part as a child of its own node, so the glow travels with an aileron or a door)
    const lit = (cfg.parts || []).map((p) => {
      const mat = new THREE.MeshBasicMaterial({ color: p.color || '#FFB21E', transparent: true, opacity: 0, depthWrite: false, depthTest: !p.through,
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, toneMapped: false, side: THREE.DoubleSide });
      const layers = [];
      if (p.ring) {
        // the part's bounding sphere, kept in the airplane's own frame (the airplane may move); the ring is drawn on top
        const C = sc.np.byName('C172S'); C.updateMatrixWorld(true);
        // the box in the airplane's frame (x across, y up, z along): the ring fits the face across and up, on its aft side
        const wb = sc.np.partBox(p.names), inv = new THREE.Matrix4().copy(C.matrixWorld).invert(), lb = new THREE.Box3();
        for (let k = 0; k < 8; k++) lb.expandByPoint(V(k & 1 ? wb.max.x : wb.min.x, k & 2 ? wb.max.y : wb.min.y, k & 4 ? wb.max.z : wb.min.z).applyMatrix4(inv));
        const size = lb.getSize(V()), mid = lb.getCenter(V()), c = V(mid.x, mid.y, p.face === 'fwd' ? lb.max.z : lb.min.z), sph = { radius: Math.max(size.x, size.y) / 2 };
        const el = document.createElement('div'); el.className = 'p3-ring';
        el.style.cssText = 'position:absolute;left:0;top:0;border-radius:50%;border:6px solid #FFB21E;box-shadow:0 0 18px rgba(255,178,30,.75),inset 0 0 12px rgba(255,178,30,.45);opacity:0;pointer-events:none';
        labelsEl.before(el);
        return { ...p, mat, layers, el, c: [c.x, c.y, c.z], r: sph.radius * (p.pad || 1.15) };
      }
      for (const m of sc.np.partShapes(p.names)) {
        if (m.userData.shapeOf) { m.material = mat; m.renderOrder = 8; m.visible = false; layers.push(m); continue; }
        const meshes = []; m.traverse((o) => { if (o.isMesh && !o.userData.proxy && !o.userData.litLayer) meshes.push(o); });
        for (const o of meshes) { const c = new THREE.Mesh(o.geometry, mat); c.userData.litLayer = true; c.raycast = () => {}; c.renderOrder = 8; c.visible = false; o.add(c); layers.push(c); }
      }
      return { ...p, mat, layers };
    });
    // a null source time carries on from the key before at normal speed (so a rewind can start wherever the story is)
    if (cfg.remap) for (let i = 0; i < cfg.remap.length; i++) if (cfg.remap[i][1] == null) cfg.remap[i][1] = i ? cfg.remap[i - 1][1] + (cfg.remap[i][0] - cfg.remap[i - 1][0]) : cfg.remap[i][0];
    const remap = (t) => { const m = cfg.remap; if (!m || !m.length) return t; if (t <= m[0][0]) return m[0][1] + (t - m[0][0]);
      for (let i = 0; i < m.length - 1; i++) if (t <= m[i + 1][0]) return m[i][1] + (m[i + 1][1] - m[i][1]) * (t - m[i][0]) / Math.max(1e-6, m[i + 1][0] - m[i][0]);
      const L = m[m.length - 1]; return L[1] + (t - L[0]); };
    this.seek = (tOut) => {
      const t = remap(tOut);
      // the rewind look and the buzzing phone follow the shot's own clock
      if (rwEl) { const a = Math.min(seg(tOut, cfg.rewind[0], cfg.rewind[0] + 0.3), 1 - seg(tOut, cfg.rewind[1] - 0.3, cfg.rewind[1])); rwEl.style.opacity = a.toFixed(3); cv.style.filter = (cfg.grade || '') + (a > 0 ? ` saturate(${(1 - 0.45 * a).toFixed(3)}) hue-rotate(${(-12 * a).toFixed(2)}deg) brightness(${(1 - 0.06 * a).toFixed(3)})` : ''); }
      if (phEl) { const on = (cfg.phone || []).some((p) => tOut >= p.t[0] && tOut < p.t[1]); const p0 = cfg.phone.length ? cfg.phone[0].t[0] : 0, show = ease(seg(tOut, p0 - 0.6, p0));
        phEl.style.opacity = show.toFixed(3); phEl.classList.toggle('on', on); const dx = on ? Math.sin(tOut * 2 * Math.PI * 17) * 5 : 0, rz = on ? Math.sin(tOut * 2 * Math.PI * 13) * 2.2 : 0; phEl.querySelector('.ph-body').style.transform = `translateX(${dx.toFixed(2)}px) rotate(${rz.toFixed(2)}deg)`; }
      // where the airplane is
      if (fly) {
        // the nose points along world (cos hdg, 0, sin hdg) (world.toWorld); a steady turn is an arc
        // a takeoff roll: acc (m/s2); lift: { t, rate, pow } climbs after t; rot: { t: [a, b], deg } raises the nose
        // start: the airplane holds still until then (a taxi that begins mid-shot)
        const tf = Math.max(0, t - (fly.start || 0)), w = fly.turn || 0, sp = fly.v || 0, h0 = place.hdg, hdg = h0 + w * tf, d = sp * tf + 0.5 * (fly.acc || 0) * tf * tf;
        const L = fly.lift, h = place.h + (fly.climb || 0) * tf + (L && t > L.t ? (L.rate || 2) * Math.pow(t - L.t, L.pow || 1.5) : 0);
        const dx = Math.abs(w) < 1e-6 ? Math.cos(h0) * d : (sp / w) * (Math.sin(hdg) - Math.sin(h0));
        const dz = Math.abs(w) < 1e-6 ? Math.sin(h0) * d : (sp / w) * (Math.cos(h0) - Math.cos(hdg));
        const dr = fly.drift || [0, 0];
        Object.assign(v.sim, { x: place.x + dx + dr[0] * tf, z: place.z + dz + dr[1] * tf, h, hdg });
        const pitch = (fly.pitch || 0) + (fly.rot ? (fly.rot.deg * Math.PI / 180) * ease(seg(t, fly.rot.t[0], fly.rot.t[1])) : 0);
        v.craft.rotation.set(fly.bank || 0, 0, pitch);
        // on the ground the airplane turns about its main wheels
        v.craft.position.set(0, fly.rot ? Math.sin(pitch) * 0.9 : 0, 0);
      } else {
        Object.assign(v.sim, place);
        // att: the airplane turned about its own axes (degrees: roll right wing down, pitch nose up, yaw nose right), eased
        // from key to key; used up in the air to show the three axes
        const at = cfg.att && cfg.att.length ? track(cfg.att, t, (a, b, e) => ['roll', 'pitch', 'yaw'].map((k) => ((a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * e) * Math.PI / 180)) : [0, 0, 0];
        // the scene frame has the nose along +x and the right wing along +z: +x rotation drops the right wing, +y swings
        // the nose left, +z raises it
        v.craft.rotation.set(at[0], -at[2], at[1]);
        v.craft.position.set(0, 0, 0);
      }
      v.craft.updateMatrixWorld(true);
      // people
      const who = { ...seats };
      for (const f of cfg.fades || []) { const k = ease(seg(t, f.t[0], f.t[1])); const a0 = f.from ?? (f.to ? 0 : 1); if (t >= f.t[0]) who[f.who] = a0 + (f.to - a0) * k; }
      for (const [k, node] of Object.entries(PEOPLE)) fade(v.loads[node], who[k]);
      // bags carried
      for (const m of moves) {
        const n = v.loads['bag_' + m.bag], k = ease(seg(t, m.t[0], m.t[1])), a = from[m.bag], b = to[m.bag];
        n.position.copy(a.p).lerp(b.p, k); n.position.y += Math.sin(Math.PI * k) * (m.arc ?? 0.55); n.quaternion.copy(a.q).slerp(b.q, k);
      }
      // doors, prop, cutaway, zones
      const r = { ...rig0 };
      for (const x of rigKeys) { if (t < x.t[0]) continue; const a0 = x.from ?? r[x.k] ?? 0; r[x.k] = a0 + (x.to - a0) * ease(seg(t, x.t[0], x.t[1] || x.t[0] + 1e-6)); }
      for (const [k, val] of Object.entries(r)) rig(sc, k, val);
      rig(sc, 'prop_angle', cfg.prop ? (Math.max(0, t - (cfg.propStart || 0)) * cfg.prop + 32) % 360 : 32);
      let cutOn = false; for (const c of cut) if (t >= c.t) cutOn = c.on; v.setCutaway(cutOn);
      let z = null; for (const k of zones) if (t >= k.t) z = k; v.highlight(z ? z.st : null, { soft: z?.soft || [], still: true });
      let dOn = false; for (const k of cfg.datum || []) if (t >= k.t) dOn = k.on; sc.datum(dOn);
      // parts lit: in over 0.4 s, a slow breath while lit, out over 0.4 s
      for (const p of lit) {
        const a = Math.min(ease(seg(tOut, p.t[0], p.t[0] + 0.4)), 1 - ease(seg(tOut, p.t[1] - 0.4, p.t[1])));
        p.mat.opacity = a > 0 ? a * (0.46 + 0.1 * Math.sin(2 * Math.PI * (tOut - p.t[0]) / 1.8)) : 0;
        for (const l of p.layers) l.visible = a > 0.001;
      }
      // the camera
      // at: 'plane' keeps a world camera turned toward the airplane (a camera beside the runway panning with it)
      // (the camera keeps the shot's own clock, so it glides on while a rewind runs the airplane's story backwards)
      const c = track(camKeys, tOut, (a, b, e) => ({ pos: lerp3(pt(a.pos), pt(b.pos), e), at: a.at === 'plane' ? null : lerp3(pt(a.at), pt(b.at), e), fov: (a.fov ?? 38) + ((b.fov ?? 38) - (a.fov ?? 38)) * e, fit: a.fit ? a.fit + ((b.fit ?? a.fit) - a.fit) * e : 0 }));
      // world frame to scene: about the airplane, turned by its heading (as world.toScene, for this frame's position)
      const toS = (p) => (cfg.world ? V(p[0] - v.sim.x, p[1] - v.sim.h, p[2] - v.sim.z).applyAxisAngle(V(0, 1, 0), v.sim.hdg) : sc.M(...p));
      const eye = toS(c.pos), at = c.at ? toS(c.at) : sc.M(0, 1.0, -3.0);
      // fit: a long lens that zooms with the distance, so the airplane stays the same size in the frame (11 m wingspan)
      if (c.fit) c.fov = Math.min(50, Math.max(4, 2 * Math.atan(11 / (c.fit * 2 * (16 / 9) * eye.distanceTo(at))) * 180 / Math.PI));
      // scale: draw the 3D at a fraction of 1920x1080 (the canvas is still shown at full size; the words on top stay sharp)
      const k = cfg.scale || 1;
      v.draw({ dt: 1 / 30, t, eye, at, fov: c.fov, fillLight: cutOn ? 1.6 : 0, w: Math.round(1920 * k), h: Math.round(1080 * k), farNear: cfg.farNear || 1.5 });
      // rings round parts: projected through the camera that just drew the frame, sized by the distance
      for (const p of lit) {
        if (!p.el) continue;
        const a = Math.min(ease(seg(tOut, p.t[0], p.t[0] + 0.4)), 1 - ease(seg(tOut, p.t[1] - 0.4, p.t[1])));
        if (a <= 0) { p.el.style.opacity = '0'; continue; }
        const w = sc.M(...p.c), q = w.clone().project(sc.nearCam), d = sc.nearCam.position.distanceTo(w);
        const R = p.r / (d * Math.tan((sc.nearCam.fov * Math.PI) / 360)) * 540;
        p.el.style.opacity = a.toFixed(3);
        p.el.style.width = p.el.style.height = (2 * R).toFixed(1) + 'px';
        p.el.style.transform = `translate(${((q.x * 0.5 + 0.5) * 1920 - R).toFixed(1)}px, ${((-q.y * 0.5 + 0.5) * 1080 - R).toFixed(1)}px)`;
      }
      // words on the airplane: projected through the camera that just drew the frame
      for (const l of labels) {
        const a = Math.min(seg(tOut, l.t[0], l.t[0] + 0.35), 1 - seg(tOut, l.t[1] - 0.35, l.t[1]));
        if (a <= 0) { l.el.style.opacity = '0'; continue; }
        // a label can travel (to, over mt): the CG marker sliding to its new place after a fix
        const a0 = pt(l.at), at = l.to ? lerp3(a0, pt(l.to), ease(seg(tOut, l.mt[0], l.mt[1]))) : a0;
        const p = sc.M(...at).project(sc.nearCam);
        l.el.style.opacity = a.toFixed(3);
        l.el.style.transform = `translate(${((p.x * 0.5 + 0.5) * 1920 + (l.dx || 0)).toFixed(1)}px, ${((-p.y * 0.5 + 0.5) * 1080 + (l.dy || 0)).toFixed(1)}px)`;
      }
    };
    return this;
  },
};
