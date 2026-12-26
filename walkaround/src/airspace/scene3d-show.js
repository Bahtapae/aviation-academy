// Section 8, Study part 7: aerobatics, parachutes and dropping things.
// createShow({ scene, camera, addTag, removeTag, U, ground, line }) returns { set(spec, t), step(t, still), on, state() }.
//   spec: a list of things (or one, or null), each with the kind it is:
//     { stunt: 'loop' | 'roll' | 'up' | 'bank', x, y, alt, hdg?, big?, tag? }  a small biplane made for aerobatics (our own model, no real type)
//     { airway: [[x, y], [x, y]], half?, name }     a Federal airway: its middle line, and the strip of 4 NM on each side
//     { floor: 1500, x, y, r? }                     a disc that many feet above the ground, and a post with the number
//     { crowd: 'show' | 'town', x, y }              a mark on the ground: people in the open, or a town
//     { chutes: 3, x, y, alt }                      people under parachutes, coming down again and again
//     { drop: true, x, y, alt, tag? }               a small bag on a parachute falls into the empty field below the airplane
// Positions: NM east (x) and north (y), feet MSL. Models are in metres (nose +x, up +y, right +z) and keep about the same
// size on the screen from every distance, like the Cessna. Nothing here casts a shadow or takes a click.
import * as THREE from 'three';
import { loft, blade, tube, ball } from '../plan/demo/military.js';

const D = Math.PI / 180, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), sm = (u) => { const k = clamp(u, 0, 1); return k * k * (3 - 2 * k); };
const mat = (c, r = .5, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, side: THREE.DoubleSide, ...o });
const flat = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, side: THREE.DoubleSide, depthWrite: o === 1, toneMapped: false });
const RED = '#C8321F', WHITE = '#F6F4EE', BLUE = '#1D5FA8', NO = '#E03B24', INK = '#22303A';

/** a biplane made for aerobatics: 7 m from wing tip to wing tip, drawn at the size of the Cessna */
export function biplane() {
  const G = new THREE.Group(), red = mat(RED, .38), white = mat(WHITE, .42), dark = mat(INK, .5), glass = mat('#9CC7E4', .12, { transparent: true, opacity: .55 }), metal = mat('#C9CED2', .3, { metalness: .6 }), add = (o) => { G.add(o); return o; };
  // the body: a round nose, a deep middle, a thin tail; the belly white
  const F = [[2.75, 0, .5, .5], [2.4, 0, .56, .56], [1.5, .02, .56, .6], [.4, .04, .52, .64], [-.8, .06, .44, .54], [-2.2, .1, .28, .36], [-3.5, .14, .1, .2]];
  add(loft(F, red, { a0: -14, a1: 194 })); add(loft(F, white, { a0: 166, a1: 374, k: 1.004 }));
  add(loft([[3.25, 0, .02, .02], [3.12, 0, .16, .16], [2.9, 0, .26, .26], [2.75, 0, .5, .5]], white)); add(loft([[2.8, 0, .505, .505], [2.55, 0, .565, .565]], dark, { k: 1.01 }));
  add(ball(.42, glass, [-.35, .62, 0], [1.55, .9, .8])); add(ball(.2, dark, [-.45, .66, 0]));
  for (const s of [1, -1]) {
    // two wings, one above the other; the tips of the upper wing carry a white band
    add(blade({ le: [1.35, 1.32, 0], c: 1.12, th: .17 }, { le: [1.05, 1.36, 3.55 * s], c: 1.0, th: .13 }, red)); add(blade({ le: [1.15, 1.345, 2.75 * s], c: 1.05, th: .19 }, { le: [1.1, 1.352, 3.12 * s], c: 1.04, th: .17 }, white));
    add(blade({ le: [.8, -.3, .3 * s], c: 1.05, th: .16 }, { le: [.62, -.12, 3.3 * s], c: .95, th: .12 }, white)); add(blade({ le: [.7, -.18, 2.4 * s], c: 1.0, th: .17 }, { le: [.66, -.15, 2.8 * s], c: .98, th: .16 }, red));
    for (const [x0, x1] of [[.35, .75], [-.1, .3]]) add(tube([x0, -.12, 2.35 * s], [x1, 1.32, 2.5 * s], .045, dark));
    add(tube([1.0, .5, .3 * s], [.95, 1.3, .55 * s], .04, dark)); add(tube([.55, .55, .32 * s], [.5, 1.3, .55 * s], .04, dark));
    add(blade({ le: [-2.75, .16, .08 * s], c: .95, th: .09 }, { le: [-3.0, .16, 1.35 * s], c: .62, th: .06 }, red));
    // wheels with white covers
    add(tube([1.35, -.45, .3 * s], [1.25, -1.05, .85 * s], .06, red)); add(ball(.3, white, [1.2, -1.15, .88 * s], [1.35, .8, .5])); add(ball(.2, dark, [1.2, -1.28, .88 * s], [1, 1, .45]));
  }
  add(blade({ le: [-2.55, .3, 0], c: 1.05, th: .09 }, { le: [-3.15, 1.35, 0], c: .62, th: .06 }, red, [0, 0, 1])); add(blade({ le: [-2.92, .95, 0], c: .82, th: .1 }, { le: [-3.05, 1.18, 0], c: .7, th: .09 }, white, [0, 0, 1]));
  add(ball(.1, metal, [-3.35, -.1, 0]));
  const disc = add(new THREE.Mesh(new THREE.CircleGeometry(1.05, 40), flat('#33404A', .2))); disc.rotation.y = Math.PI / 2; disc.position.x = 3.0;
  const out = new THREE.Group(); G.scale.setScalar(11 / 7.1); out.add(G); return out;
}

/** a person under a square parachute; feet at 0, the canopy at 7 m */
export function jumper(i) {
  const G = new THREE.Group(), cols = [[RED, WHITE], [BLUE, '#FFC93C'], ['#1E7A46', WHITE]][i % 3], cells = 7, W = 6.4, C = 2.6;
  for (let k = 0; k < cells; k++) {
    const a0 = (k / cells - .5) * 64 * D, a1 = ((k + 1) / cells - .5) * 64 * D, R = W / (64 * D), P = [], pt = (a, x) => [x, 7 - R + R * Math.cos(a) + .1 * Math.cos(x / C * Math.PI), R * Math.sin(a)];
    const q = (a, b, c, d) => P.push(...a, ...b, ...c, ...a, ...c, ...d); for (let j = 0; j < 4; j++) { const x0 = C / 2 - C * j / 4, x1 = C / 2 - C * (j + 1) / 4; q(pt(a0, x0), pt(a0, x1), pt(a1, x1), pt(a1, x0)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); G.add(new THREE.Mesh(g, mat(cols[k % 2], .7, { emissive: cols[k % 2], emissiveIntensity: .18 })));
  }
  const cord = mat('#5D6B75', .9), suit = mat(INK, .8); for (const z of [-3, -1.5, 1.5, 3]) for (const x of [-1, 1]) G.add(tube([x, 6.6 - Math.abs(z) * .22, z], [0, 1.5, z > 0 ? .22 : -.22], .022, cord));
  G.add(ball(.32, suit, [0, 1.05, 0], [.8, 1.4, 1])); G.add(ball(.2, mat(cols[0], .5), [0, 1.72, 0])); for (const s of [1, -1]) { G.add(tube([0, .75, .14 * s], [.12, .02, .2 * s], .1, suit)); G.add(tube([0, 1.35, .28 * s], [.02, 1.85, .34 * s], .07, suit)); }
  return G;
}
/** a small bag under a round parachute of cloth */
export function bag() {
  const G = new THREE.Group(), g = new THREE.SphereGeometry(1.5, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2.3), m = new THREE.Mesh(g, mat('#FF8A3D', .7, { emissive: '#FF8A3D', emissiveIntensity: .2 })); m.position.y = 2.6; m.scale.y = .8; G.add(m);
  for (let k = 0; k < 6; k++) { const a = k * 60 * D; G.add(tube([1.42 * Math.cos(a), 2.85, 1.42 * Math.sin(a)], [0, .6, 0], .02, mat('#5D6B75', .9))); }
  const b = new THREE.Mesh(new THREE.BoxGeometry(.85, .85, .85), mat('#B98A4E', .85)); b.position.y = .25; G.add(b); return G;
}

// the path of the biplane, u seconds into its act: metres from its own place, x along its heading
// pitch is its nose above the horizon, bank to the right; R is the radius of the loop
const R = 15;
const ACTS = {
  loop: { T: 7.5, still: 2.6, f: (u) => { const k = (u / 7.5) * 1.18 - .09, a = clamp(k, 0, 1) * 360, over = k < 0 ? k : k > 1 ? k - 1 : 0; return { x: R * Math.sin(a * D) + over * 2 * Math.PI * R, y: R * (1 - Math.cos(a * D)) - R, pitch: a, bank: 0 }; } },
  roll: { T: 6, still: 2.4, f: (u) => { const k = u / 6; return { x: -26 + 52 * k, y: 1.5 * Math.sin(k * Math.PI), pitch: 6 * Math.cos(k * Math.PI), bank: 360 * sm((k - .16) / .68) }; } },
  up: { T: 6, still: 3.6, f: (u) => { const a = 45 * sm((u - .6) / 1.6), e = clamp(u - .6, 0, 9); return { x: -22 + 6.5 * u - 1.1 * Math.max(0, u - 2.2), y: -9 + (e > 0 ? 5.6 * Math.max(0, u - 1.3) : 0), pitch: a, bank: 0 }; } },
  bank: { T: 8, still: 0, f: () => ({ x: 0, y: 0, pitch: 2, bank: 65 }) },
};

export function createShow({ scene, camera, addTag, removeTag, U, ground, line }) {
  const root = new THREE.Group(); root.name = 'show'; root.visible = false; scene.add(root);
  let things = [], tags = [], spec = [], t0 = 0;
  const tag = (o) => { const t = addTag({ prio: 12, kind: 'plane', align: 'above', ...o }); tags.push(t); return t; };
  const wipe = () => { for (const t of tags) removeTag(t); tags = []; things = []; root.traverse((o) => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) m.dispose(); }); root.clear(); };
  const V = (x, y, ft) => [x, U(ft), -y], put = (o, ord = 40) => { o.traverse((q) => { q.renderOrder = ord; if (q.isMesh) { q.castShadow = q.receiveShadow = false; q.frustumCulled = false; } }); root.add(o); return o; };
  const distTo = (x, y, ft) => camera.position.distanceTo(new THREE.Vector3(...V(x, y, ft)));

  const BUILD = {
    stunt(q) {
      const G = new THREE.Group(), body = biplane(), yaw = Math.atan2(Math.cos((q.hdg || 0) * D), Math.sin((q.hdg || 0) * D)), A = ACTS[q.stunt] || ACTS.loop, N = 90;
      const puffs = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .62, depthWrite: false, toneMapped: false }), N), m = new THREE.Matrix4();
      G.add(body, puffs); put(G); G.rotation.y = yaw; const at = new THREE.Vector3();
      // from far away: a line down to the ground, so that its place on the land can be seen
      if (!q.big) { const g0 = ground(q.x, q.y); root.add(line([[q.x, U(q.alt) - .25, -q.y], [q.x, g0 + .05, -q.y]], { color: '#ffffff', width: 1.6, opacity: .85, dashed: true, dash: .25, gap: .18 })); root.add(line(Array.from({ length: 33 }, (_, i) => { const a = i / 32 * Math.PI * 2, x = q.x + .3 * Math.cos(a), y = q.y + .3 * Math.sin(a); return [x, ground(x, y) + .06, -y]; }), { color: '#ffffff', width: 2, opacity: .95 })); }
      if (q.tag !== false) tag({ text: q.tag || 'An aerobatic airplane', at: () => { body.localToWorld(at.set(0, 3.4, 0)); return [at.x, -at.z, at.y / U(1)]; } });
      return (t, still) => {
        const u = still ? A.still : t % A.T, s = clamp(distTo(q.x, q.y, q.alt) * (q.big ? .02 : .0062), .012, .6), w = A.f(u);
        G.position.set(...V(q.x, q.y, q.alt)); G.scale.setScalar(s); body.position.set(w.x, w.y, 0); body.rotation.set(w.bank * D, 0, w.pitch * D, 'ZXY');
        // the white smoke behind it shows the way it has flown
        const back = q.stunt === 'bank' ? 0 : N; for (let i = 0; i < N; i++) { const v = u - .35 - i * .045, r = i < back && v > 0 ? .4 + .011 * i : 0, z = A.f(Math.max(0, v)); m.makeScale(r, r, r); m.setPosition(z.x, z.y, 0); puffs.setMatrixAt(i, m); } puffs.instanceMatrix.needsUpdate = true;
        return !still && q.stunt !== 'bank';
      };
    },
    airway(q) {
      const [[ax, ay], [bx, by]] = q.airway, half = q.half || 4, len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len, n = Math.ceil(len / .5), at = (s, o) => [ax + ux * s - uy * o, ay + uy * s + ux * o], G = new THREE.Group();
      const run = (o, h) => Array.from({ length: n + 1 }, (_, i) => { const [x, y] = at(len * i / n, o); return [x, ground(x, y) + h, -y]; });
      G.add(line(run(0, .09), { color: '#0B57A4', width: 4.2, opacity: 1 })); for (const s of [half, -half]) G.add(line(run(s, .08), { color: '#0B57A4', width: 2, opacity: .9, dashed: true, dash: .7, gap: .45 }));
      const P = [], I = [], M = 10; for (let j = 0; j <= M; j++) for (const p of run(-half + 2 * half * j / M, .06)) P.push(...p); for (let j = 0; j < M; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); G.add(new THREE.Mesh(g, flat('#2C7BD0', .24))); put(G, 12);
      const [mx, my] = at(len * (q.at ?? .5), 0), [sx, sy] = at(len * (q.at ?? .5) + 3, 0), [ex, ey] = at(len * (q.at ?? .5) + 3, half), rise = (x, y) => ground(x, y) / U(1) + 160; G.add(line([[sx, ground(sx, sy) + .14, -sy], [ex, ground(ex, ey) + .14, -ey]], { color: '#ffffff', width: 2.6, opacity: 1 }));
      tag({ text: `Federal airway ${q.name || ''}`.trim(), kind: 'wx', at: () => [mx, my, rise(mx, my)], prio: 12.2, align: 'below' }); tag({ text: `${half} NM`, kind: 'dim', at: () => [(sx + ex) / 2, (sy + ey) / 2, rise((sx + ex) / 2, (sy + ey) / 2)], prio: 12.1 });
      return () => false;
    },
    floor(q) {
      const r = q.r || 3, g0 = ground(q.x, q.y) / U(1), h = g0 + q.floor, G = new THREE.Group(), c = V(q.x, q.y, h), ring = Array.from({ length: 65 }, (_, i) => { const a = i / 64 * Math.PI * 2; return [c[0] + Math.cos(a) * r, c[1], c[2] + Math.sin(a) * r]; });
      const d = new THREE.Mesh(new THREE.CircleGeometry(r, 48), flat('#FF7A2E', .3)); d.rotation.x = -Math.PI / 2; d.position.set(...c); const w = new THREE.Mesh(new THREE.CylinderGeometry(r, r, U(q.floor), 48, 1, true), flat('#FF7A2E', .13)); w.position.set(c[0], c[1] - U(q.floor) / 2, c[2]);
      G.add(d, w, line(ring, { color: '#D9480F', width: 2.6, opacity: 1 }), line([V(q.x, q.y, g0), c], { color: '#D9480F', width: 2.6, opacity: 1 })); put(G, 14);
      tag({ text: `${q.floor.toLocaleString('en-US')} ft above the ground`, kind: 'dim', at: () => [q.x, q.y, h], prio: 12.3, align: 'below' }); return () => false;
    },
    crowd(q) {
      const G = new THREE.Group(), r = q.r || 1.1, y0 = ground(q.x, q.y) + .1, ring = Array.from({ length: 49 }, (_, i) => { const a = i / 48 * Math.PI * 2, x = q.x + Math.cos(a) * r, y = q.y + Math.sin(a) * r; return [x, ground(x, y) + .1, -y]; }); G.add(line(ring, { color: NO, width: 3.4, opacity: 1 }));
      const n = q.crowd === 'show' ? 90 : 46, box = q.crowd === 'show' ? new THREE.SphereGeometry(.035, 6, 5) : new THREE.BoxGeometry(.11, .16, .11), I = new THREE.InstancedMesh(box, mat('#ffffff', .8), n), m = new THREE.Matrix4(), C = new THREE.Color(), cols = q.crowd === 'show' ? [RED, BLUE, '#FFC93C', '#1E7A46', WHITE] : ['#D9C6A5', '#C9CED2', '#B8654A', '#E8E1D2'];
      for (let i = 0; i < n; i++) { const a = i * 2.39996, d = r * .8 * Math.sqrt((i + .5) / n), h = q.crowd === 'show' ? 1 : .6 + ((i * 37) % 11) / 7; m.makeScale(1, h, 1); m.setPosition(q.x + Math.cos(a) * d, y0 + (q.crowd === 'show' ? 0 : .06 * h), -q.y + Math.sin(a) * d); I.setMatrixAt(i, m); I.setColorAt(i, C.set(cols[i % cols.length])); } G.add(I); put(G, 16);
      tag({ text: q.tag || (q.crowd === 'show' ? 'People in the open' : 'A town'), kind: 'wx', at: () => [q.x, q.y, y0 / U(1) + 240], prio: 12.2 }); return () => false;
    },
    chutes(q) {
      const list = Array.from({ length: q.chutes }, (_, i) => put(jumper(i))), at = new THREE.Vector3(); tag({ text: q.tag || 'Parachutes', at: () => { list[0].localToWorld(at.set(0, 8, 0)); return [at.x, -at.z, at.y / U(1)]; } });
      return (t, still) => { const s = clamp(distTo(q.x, q.y, q.alt) * (q.big ? .017 : .0068), .01, .6); list.forEach((o, i) => { const u = ((still ? 4 : t) + i * 4.1) % 14, k = u / 14; o.scale.setScalar(s); o.position.set(...V(q.x, q.y, q.alt)); o.position.x += ((i - 1) * 9 + 3 * Math.sin(u * .5 + i)) * s; o.position.y += (12 - 24 * k - (i % 2) * 3) * s; o.position.z += ((i % 2) * 7 - 3) * s; o.rotation.set(.1 * Math.sin(u * .9 + i), .4 * Math.sin(u * .25 + i * 2), 0); }); return !still; };
    },
    drop(q) {
      const o = put(bag()), G = new THREE.Group(), r = q.r || .5, g0 = ground(q.x, q.y), ring = Array.from({ length: 49 }, (_, i) => { const a = i / 48 * Math.PI * 2, x = q.x + Math.cos(a) * r, y = q.y + Math.sin(a) * r; return [x, ground(x, y) + .06, -y]; }), at = new THREE.Vector3(); G.add(line(ring, { color: '#1E7A46', width: 3.4, opacity: 1 })); put(G, 16);
      tag({ text: q.tag || 'The bag', at: () => { o.localToWorld(at.set(0, 4.2, 0)); return [at.x, -at.z, at.y / U(1)]; } }); if (q.field) tag({ text: q.field, kind: 'wx', at: () => [q.x, q.y, g0 / U(1)], align: 'below', prio: 11.5 });
      return (t, still) => { const u = still ? .5 : clamp(((t % 9) - .6) / 6.4, 0, 1), top = U(q.alt) - .12; o.scale.setScalar(clamp(distTo(q.x, q.y, q.alt) * .0085, .01, .5)); o.position.set(q.x + .12 * Math.sin(u * 7), top + (g0 + .03 - top) * u, -q.y); o.rotation.z = .12 * Math.sin(u * 16) * (1 - u); return !still; };
    },
  };
  function set(s, t = 0) {
    const next = [].concat(s || []); if (JSON.stringify(next) === JSON.stringify(spec)) return; spec = next; wipe(); t0 = t; root.visible = spec.length > 0;
    for (const q of spec) { const kind = Object.keys(BUILD).find((k) => q[k] != null); if (kind) things.push(BUILD[kind](q)); }
  }
  /** moves everything; true while something moves */
  function step(t, still = false) { let moving = false; for (const f of things) if (f(t - t0, still)) moving = true; return moving; }
  return { set, step, get on() { return spec.length > 0; }, state: () => (spec.length ? { n: things.length, kinds: spec.map((q) => Object.keys(BUILD).find((k) => q[k] != null)), tags: tags.map((x) => x.d.textContent) } : null) };
}
