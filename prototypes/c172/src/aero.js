import * as THREE from 'three';

// NACA 4-digit airfoil. Returns { up(x), lo(x) } as heights in chord units.
export function naca(m, p, t) {
  const yt = (x) => 5 * t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4);
  const yc = (x) => (m === 0 ? 0 : x < p ? (m / (p * p)) * (2 * p * x - x * x) : (m / ((1 - p) ** 2)) * (1 - 2 * p + 2 * p * x - x * x));
  return { up: (x) => yc(x) + yt(x), lo: (x) => yc(x) - yt(x), mid: yc };
}

// Closed loop of 2N points covering chord fraction [x0, x1], ordered upper (aft to fore) then lower (fore to aft).
function loop(af, x0, x1, N) {
  const pts = [], cs = (k) => x0 + (x1 - x0) * (0.5 - 0.5 * Math.cos(Math.PI * k));
  for (let i = 0; i < N; i++) { const x = cs(1 - i / (N - 1)); pts.push([x, af.up(x)]); }
  for (let i = 0; i < N; i++) { const x = cs(i / (N - 1)); pts.push([x, af.lo(x)]); }
  return pts;
}

// frames: [{ L: Vector3 leading edge, C: chord direction, U: thickness direction, c: chord, k: thickness scale }]
// x0, x1: chord fractions (number or function of frame index). Caps close both ends.
export function liftingLoft(frames, af, x0, x1, N = 26) {
  const pos = [], idx = [], M = 2 * N, f0 = typeof x0 === 'function' ? x0 : () => x0, f1 = typeof x1 === 'function' ? x1 : () => x1;
  frames.forEach((f, i) => {
    for (const [x, y] of loop(af, f0(i, f), f1(i, f), N)) {
      const p = f.L.clone().addScaledVector(f.C, x * f.c).addScaledVector(f.U, y * f.c * (f.k ?? 1));
      pos.push(p.x, p.y, p.z);
    }
  });
  for (let i = 0; i < frames.length - 1; i++) for (let j = 0; j < M; j++) {
    const a = i * M + j, b = i * M + ((j + 1) % M), c = (i + 1) * M + j, d = (i + 1) * M + ((j + 1) % M);
    idx.push(a, c, b, b, c, d);
  }
  // caps
  for (const [i, flip] of [[0, true], [frames.length - 1, false]]) {
    let cx = 0, cy = 0, cz = 0; for (let j = 0; j < M; j++) { cx += pos[(i * M + j) * 3]; cy += pos[(i * M + j) * 3 + 1]; cz += pos[(i * M + j) * 3 + 2]; }
    const ci = pos.length / 3; pos.push(cx / M, cy / M, cz / M);
    for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + ((j + 1) % M); if (flip) idx.push(ci, b, a); else idx.push(ci, a, b); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// A movable surface: geometry in airplane coordinates, hung on a hinge axis. deflect(rad) moves the trailing edge down (or left for a rudder).
export function hinged(geo, material, a, b, { sign = 1, slide = null } = {}) {
  const pivot = new THREE.Group(); pivot.position.copy(a);
  const mesh = new THREE.Mesh(geo, material); mesh.position.copy(a).negate(); mesh.castShadow = mesh.receiveShadow = true; pivot.add(mesh);
  const axis = b.clone().sub(a).normalize(), q = new THREE.Quaternion();
  pivot.userData.deflect = (rad, slideAmt = 0) => {
    q.setFromAxisAngle(axis, rad * sign); pivot.quaternion.copy(q);
    if (slide) pivot.position.copy(a).addScaledVector(slide, slideAmt);
  };
  pivot.userData.mesh = mesh; return pivot;
}
