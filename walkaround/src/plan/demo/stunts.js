// The small actors of the videos on aerobatics, parachutes and dropping things (Section 8, part 15), in world 'fly' (flyworld.js).
// The same models as in the lesson: the biplane, the people under parachutes and the bag of airspace/scene3d-show.js.
// cfg.acts: a list, every one with an id (a name for words and tags: p: 'bi'), t: [a, b] when it is there, size (the models are drawn larger than life):
//   { fly: 'loop' | 'roll' | 'up' | 'bank' | 'level', p: [x, y, up], hdg, t0, T, n, r, v, smoke }     the biplane
//        loop: p is its lowest point, r the radius (m), T the seconds of one loop, n how many, from t0; before and after it flies level
//        roll: once around in T seconds, from t0; it is at p in the middle    up: from t0 the nose goes up hard, to 60 degrees
//        bank: a circle of radius r around p, 65 degrees of bank (bank: other)    level: straight on, at p at t0
//   { jump: 0 | 1 | 2, p, t0, v }         a person under a parachute, v metres down per second, at p at t0
//   { bag: true, p, to: [x, y], t0, t1 }  the bag on its little parachute, from p down to the ground
//   { crowd: 'fair' | 'town', p: [x, y], r, n, seed }     people and tents in the open; or a small town
//   { disc: 460, p: [x, y], r }           a see-through orange disc at that height above the ground, with a post
// Metres: x east, y north, up above the ground.
import * as THREE from 'three';
import { biplane, jumper, bag } from '../../airspace/scene3d-show.js';
import { ease, seg } from './anim.js';
import { span } from './wbcards.js';

const D = Math.PI / 180, sm = (u) => { const k = Math.min(1, Math.max(0, u)); return k * k * (3 - 2 * k); }, basic = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, side: THREE.DoubleSide, depthWrite: o === 1, toneMapped: false });
const std = (c, r = .8) => new THREE.MeshStandardMaterial({ color: c, roughness: r });

// where the biplane is, and how it is turned: s metres along its heading, h metres above p, pitch and bank; yaw is added to the heading
const PATH = {
  loop: (a, t) => { const T = a.T || 9, n = a.n || 1, r = a.r || 70, v = 2 * Math.PI * r / T, u = t - a.t0; if (u < 0) return { s: v * u, h: 0, pitch: 0, bank: 0 }; if (u > n * T) return { s: v * (u - n * T), h: 0, pitch: 0, bank: 0 }; const k = u / T * 360; return { s: r * Math.sin(k * D), h: r * (1 - Math.cos(k * D)), pitch: k, bank: 0 }; },
  roll: (a, t) => { const T = a.T || 5, u = (t - a.t0) / T, v = a.v || 50; return { s: v * (t - a.t0 - T / 2), h: 7 * Math.sin(Math.min(1, Math.max(0, u)) * Math.PI), pitch: 7 * Math.cos(Math.min(1, Math.max(0, u)) * Math.PI) * (u > 0 && u < 1 ? 1 : 0), bank: 360 * sm(u) }; },
  up: (a, t) => { const u = t - a.t0, v = a.v || 50; if (u < 0) return { s: v * u, h: 0, pitch: 0, bank: 0 }; let s = 0, h = 0; const P = (x) => 62 * sm(x / 2.2), dt = .05; for (let x = 0; x < u; x += dt) { const w = v * Math.max(.45, 1 - x * .07), q = P(x) * D; s += w * Math.cos(q) * dt; h += w * Math.sin(q) * dt; } return { s, h, pitch: P(u), bank: 0 }; },
  level: (a, t) => ({ s: (a.v || 50) * (t - a.t0), h: 0, pitch: 0, bank: 0 }),
  bank: (a, t) => { const r = a.r || 90, v = a.v || 50, g = (t - a.t0) * v / r / D; return { turn: g, r, h: 0, pitch: 3, bank: a.bank || 65 }; },
};
function place(a, t) {
  const q = PATH[a.fly](a, t), h = (a.hdg || 0) * D, [x, y, up] = a.p;
  if (q.turn != null) { const g = h + q.turn * D; return { x: x - Math.cos(g) * q.r, y: y + Math.sin(g) * q.r, up: up + q.h, yaw: g, pitch: q.pitch, bank: q.bank }; }   // to the right, around p
  return { x: x + Math.sin(h) * q.s, y: y + Math.cos(h) * q.s, up: up + q.h, yaw: h, pitch: q.pitch, bank: q.bank };
}

export function makeActs(scene, list) {
  const root = new THREE.Group(); scene.add(root); const at = {}, M = new THREE.Matrix4(), C = new THREE.Color();
  const put = (o) => { o.traverse((q) => { if (q.isMesh) { q.castShadow = q.receiveShadow = false; q.frustumCulled = false; } }); root.add(o); return o; }, rnd = (s) => { let k = s * 9301 + 49297; return () => { k = (k * 9301 + 49297) % 233280; return k / 233280; }; };
  const MAKE = {
    fly(a) {
      const G = put(new THREE.Group()), B = biplane(), N = a.smoke === false || a.fly === 'level' ? 0 : 150, size = a.size || 2.6, gap = a.fly === 'loop' ? .055 : Math.min(.055, .45 * size / (a.v || 50)); G.add(B); B.scale.setScalar(size);
      const S = N ? put(new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), basic('#ffffff', .55), N)) : null;
      return (t) => { const q = place(a, t); G.position.set(q.x, q.up, -q.y); G.rotation.y = Math.PI / 2 - q.yaw; B.rotation.set(q.bank * D, 0, q.pitch * D, 'ZXY'); at[a.id] = [q.x, q.y, q.up + 3.2 * size];
        if (S) { for (let i = 0; i < N; i++) { const u = .42 + i * gap, w = place(a, t - u), r = (a.smoke0 != null && t - u < a.smoke0) ? 0 : size * (.34 + .012 * i) * Math.min(1, (N - i) / 40); M.makeScale(r, r, r); M.setPosition(w.x, w.up, -w.y); S.setMatrixAt(i, M); } S.instanceMatrix.needsUpdate = true; } };
    },
    jump(a) { const J = put(jumper(a.jump)), z = a.size || 1; J.scale.setScalar(z); return (t) => { const u = t - (a.t0 || 0), up = Math.max(0, a.p[2] - (a.v || 5) * u), x = a.p[0] + 4 * Math.sin(u * .5 + a.jump), y = a.p[1] + 2 * Math.cos(u * .4); J.position.set(x, up, -y); J.rotation.set(.1 * Math.sin(u * .9 + a.jump), .5 * Math.sin(u * .25 + a.jump * 2) + (a.yaw || 0) * D, 0); at[a.id] = [x, y, up + 8.4 * z]; }; },
    bag(a) { const O = put(bag()), z = a.size || 2; O.scale.setScalar(z); const to = a.to || a.p; return (t) => { const u = Math.min(1, Math.max(0, (t - a.t0) / (a.t1 - a.t0))), up = a.p[2] * (1 - u), x = a.p[0] + (to[0] - a.p[0]) * u + 1.6 * Math.sin(u * 9) * (1 - u), y = a.p[1] + (to[1] - a.p[1]) * u; O.visible = t >= a.t0 - .02 && O.parent.visible; O.position.set(x, up, -y); O.rotation.z = .16 * Math.sin(u * 20) * (1 - u); at[a.id] = [x, y, up + 4.4 * z]; }; },
    crowd(a) {
      const G = put(new THREE.Group()), z = a.size || 2.4, R = rnd(a.seed || 7), [cx, cy] = a.p, r = a.r || 90, spot = () => { const d = r * Math.sqrt(R()) * .94, g = R() * 6.2832; return [cx + Math.cos(g) * d, cy + Math.sin(g) * d]; };
      if (a.crowd === 'fair') {
        const n = a.n || 420, coat = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.27, .95, 4, 8), std('#ffffff'), n), head = new THREE.InstancedMesh(new THREE.SphereGeometry(.17, 8, 6), std('#C98F6B'), n), cols = ['#C8321F', '#1D5FA8', '#FFC93C', '#1E7A46', '#F6F4EE', '#7A4A9E', '#22303A', '#FF7A2E'];
        for (let i = 0; i < n; i++) { const [x, y] = spot(); M.makeScale(z, z, z); M.setPosition(x, .75 * z, -y); coat.setMatrixAt(i, M); coat.setColorAt(i, C.set(cols[Math.floor(R() * cols.length)])); M.makeScale(z, z, z); M.setPosition(x, 1.62 * z, -y); head.setMatrixAt(i, M); } G.add(coat, head);
        for (let i = 0; i < 9; i++) { const g = i / 9 * 6.2832 + .3, x = cx + Math.cos(g) * r * .8, y = cy + Math.sin(g) * r * .8, c = [['#C8321F', '#F6F4EE'], ['#1D5FA8', '#F6F4EE'], ['#FFC93C', '#FF7A2E']][i % 3], w = 3.4 * z; const wall = new THREE.Mesh(new THREE.CylinderGeometry(w, w, 2.4 * z, 10), std(c[1])), roof = new THREE.Mesh(new THREE.ConeGeometry(w * 1.16, 2.6 * z, 10), std(c[0])); wall.position.set(x, 1.2 * z, -y); roof.position.set(x, 3.7 * z, -y); G.add(wall, roof); }
      } else {
        const n = a.n || 70, W = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), std('#ffffff'), n), g = new THREE.CylinderGeometry(.0001, .72, .55, 4, 1); g.rotateY(Math.PI / 4); const T = new THREE.InstancedMesh(g, std('#ffffff'), n), side = Math.ceil(Math.sqrt(n)), step = 2 * r / side, E = new THREE.Euler(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(); let k = 0;
        for (let i = 0; i < side; i++) for (let j = 0; j < side && k < n; j++) { const x = cx - r + (i + .5) * step + (R() - .5) * step * .25, y = cy - r + (j + .5) * step + (R() - .5) * step * .25; if (Math.hypot(x - cx, y - cy) > r || i === Math.floor(side / 2)) continue; const w = step * (.42 + R() * .18), d = step * (.36 + R() * .14), h = step * (.26 + R() * .22); Q.setFromEuler(E.set(0, R() < .5 ? 0 : Math.PI / 2, 0)); M.compose(P.set(x, h / 2, -y), Q, S.set(w, h, d)); W.setMatrixAt(k, M); W.setColorAt(k, C.set(['#EFE6D6', '#DCCDB4', '#F6F4EE', '#D9B99B', '#C9D3DA'][Math.floor(R() * 5)])); M.compose(P.set(x, h + step * .13, -y), Q, S.set(w * 1.12, step * .48, d * 1.12)); T.setMatrixAt(k, M); T.setColorAt(k, C.set(['#A8482F', '#8C3B2A', '#6B7177', '#B8654A'][Math.floor(R() * 4)])); k++; }
        W.count = T.count = k; G.add(W, T);
      }
      const ring = new THREE.Mesh(new THREE.RingGeometry(r * 1.06, r * 1.06 + Math.max(2.5, r * .035), 72), basic(a.color || '#E03B24', .95)); ring.rotation.x = -Math.PI / 2; ring.position.set(cx, .6, -cy); ring.renderOrder = 6; G.add(ring); at[a.id] = [cx, cy, (a.crowd === 'fair' ? 7 : 22) * (z / 2.4)]; return () => {};
    },
    disc(a) {
      const G = put(new THREE.Group()), r = a.r || 260, h = a.disc, [cx, cy] = a.p, top = new THREE.Mesh(new THREE.CircleGeometry(r, 72), basic('#FF7A2E', .3)), rim = new THREE.Mesh(new THREE.RingGeometry(r - 4, r + 3, 72), basic('#D9480F', .95)), wall = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 72, 1, true), basic('#FF7A2E', .12)), post = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, h, 10), basic('#D9480F'));
      for (const o of [top, rim]) { o.rotation.x = -Math.PI / 2; o.position.set(cx, h, -cy); } wall.position.set(cx, h / 2, -cy); post.position.set(cx, h / 2, -cy); [wall, top, rim].forEach((o, i) => { o.renderOrder = 20 + i; }); G.add(top, rim, wall, post); at[a.id] = [cx, cy, h];
      return (t) => { const k = ease(seg(t, span(a.t ?? 0)[0], span(a.t ?? 0)[0] + .9)); G.scale.set(1, Math.max(.001, k), 1); };
    },
  };
  const all = list.map((a) => { const kind = Object.keys(MAKE).find((k) => a[k] != null); if (!kind) throw new Error('acts: ' + JSON.stringify(a)); const n0 = root.children.length, step = MAKE[kind](a); return { a, step, own: root.children.slice(n0) }; });
  return { at, draw: (t) => { for (const { a, step, own } of all) { const s = span(a.t ?? 0), on = t >= s[0] && (s[1] == null || t <= s[1]); for (const o of own) o.visible = on; if (on) step(t); } } };
}
