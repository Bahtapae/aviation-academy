// Keeps the free-flight camera outside the airplane and plans camera paths around it.
// The volumes follow the same measurements the model is built from, padded by a small margin.
import * as THREE from 'three';
import { section, S0, S1 } from './fuselage.js';
import { clamp, deg } from './util.js';

const DIH = Math.tan(1.73 * deg);
const chordAt = (z) => (z < 2.6 ? 1.63 : 1.63 - ((Math.min(z, 5.25) - 2.6) / 2.65) * 0.51);
const tmp = new THREE.Vector3();

function pushFromSegment(p, a, b, r) {
  const ab = tmp.copy(b).sub(a), t = clamp(p.clone().sub(a).dot(ab) / ab.lengthSq(), 0, 1);
  const c = a.clone().addScaledVector(ab, t), d = p.clone().sub(c), L = d.length();
  if (L >= r) return false; if (L < 1e-6) d.set(0, 1, 0); else d.divideScalar(L);
  p.copy(c).addScaledVector(d, r); return true;
}

export function makeCollider(door) {
  const struts = [-1, 1].map((side) => [new THREE.Vector3(-2.98, 0.86, side * 0.5), new THREE.Vector3(-2.35, 2.0, side * 2.62)]);
  const legs = [-1, 1].map((side) => [new THREE.Vector3(-2.97, 0.76, side * 0.47), new THREE.Vector3(-3.0, 0.27, side * 1.15)]);
  const wheels = [new THREE.Vector3(-3.0, 0.222, -1.265), new THREE.Vector3(-3.0, 0.222, 1.265), new THREE.Vector3(-1.33, 0.18, 0)];
  const nose = [new THREE.Vector3(-1.25, 0.2, 0), new THREE.Vector3(-1.25, 0.8, 0)];

  // Move p out of anything solid. Returns true if it had to move.
  function resolve(p, pad = 0.1) {
    let moved = false;
    for (let it = 0; it < 3; it++) {
      let m = false;
      const s = -p.x;
      // fuselage, using the real cross-sections
      const cowlGone = door.cowlOff && s < 1.53 && p.y > 1.15;
      if (cowlGone) { // engine block instead of the cowling skin
        const dx = (p.x + 0.78) / (0.58 + pad), dy = (p.y - 1.12) / (0.36 + pad), dz = p.z / (0.46 + pad), v = dx ** 4 + dy ** 4 + dz ** 4;
        if (v < 1) { const k = Math.pow(v, -0.25); p.x = -0.78 + (p.x + 0.78) * k; p.y = 1.12 + (p.y - 1.12) * k; p.z *= k; m = true; }
      }
      if (!cowlGone && s > S0 - 0.02 && s < S1 + 0.05) {
        const q = section(clamp(s, S0, S1)), dz = p.z, dy = p.y - q.yc, A = q.a + pad, B = q.b + pad;
        const v = Math.pow(Math.abs(dz) / A, q.n) + Math.pow(Math.abs(dy) / B, q.n);
        if (v < 1) { if (v < 1e-6) p.y = q.yc + B; else { const k = Math.pow(v, -1 / q.n); p.z = dz * k; p.y = q.yc + dy * k; } m = true; }
      }
      // spinner and propeller disc
      if (s > -0.05 - pad && s < S0 + 0.02) { const d = Math.hypot(p.y - 1.2, p.z); if (d < 0.22 + pad) { p.x = Math.max(p.x, 0.0 + pad); m = true; } }
      if (p.x > -0.16 - pad && p.x < -0.08 + pad && Math.hypot(p.y - 1.2, p.z) < 0.98 + pad) { p.x = p.x > -0.12 ? -0.08 + pad : -0.16 - pad; m = true; }
      // wing slab
      const az = Math.abs(p.z);
      if (az < 5.5 + pad) {
        const c = chordAt(az), le = 2.0, te = le + c;
        if (s > le - pad && s < te + pad) {
          const f = clamp((s - le) / c, 0, 1), yc = 2.035 + Math.max(0, az - 0.56) * DIH - (s - le) * 0.026, ht = 0.1 * (1 - 0.7 * f) + 0.015 + pad;
          if (Math.abs(p.y - yc) < ht) { p.y = p.y > yc ? yc + ht : yc - ht; m = true; }
        }
      }
      // horizontal tail and fin
      if (az < 1.75 + pad && s > 6.86 - pad && s < 8.15 + pad && Math.abs(p.y - 1.135) < 0.07 + pad) { p.y = p.y > 1.135 ? 1.135 + 0.07 + pad : 1.135 - 0.07 - pad; m = true; }
      if (p.y > 1.1 && p.y < 2.74 + pad) { const sle = 6.3 + 1.28 * clamp((p.y - 1.16) / 1.5, 0, 1); if (s > sle - pad && s < 8.28 + pad && az < 0.08 + pad) { p.z = Math.sign(p.z || 1) * (0.08 + pad); m = true; } }
      // struts, gear legs, wheels, nose strut
      for (const [a, b] of struts) m = pushFromSegment(p, a, b, 0.05 + pad) || m;
      for (const [a, b] of legs) m = pushFromSegment(p, a, b, 0.04 + pad) || m;
      for (const w of wheels) { const d = p.clone().sub(w), L = d.length(), R = 0.24 + pad; if (L < R) { p.copy(w).addScaledVector(L < 1e-6 ? new THREE.Vector3(0, 1, 0) : d.divideScalar(L), R); m = true; } }
      m = pushFromSegment(p, nose[0], nose[1], 0.06 + pad) || m;
      // the open door is a thin panel hanging from its forward hinge
      if (door.angle > 2 * deg) {
        const h = new THREE.Vector3(-1.8, 0, -0.577), rel = p.clone().sub(h).applyAxisAngle(new THREE.Vector3(0, 1, 0), door.angle); // undo the swing
        const along = -rel.x, out = rel.z;
        if (along > -pad && along < 1.0 + pad && p.y > 0.75 - pad && p.y < 1.95 + pad && Math.abs(out) < 0.05 + pad) {
          rel.z = out > 0 ? 0.05 + pad : -0.05 - pad; p.copy(rel.applyAxisAngle(new THREE.Vector3(0, 1, 0), -door.angle).add(h)); m = true;
        }
      }
      if (p.y < 0.12) { p.y = 0.12; m = true; }
      moved = moved || m; if (!m) break;
    }
    p.x = clamp(p.x, -70, 70); p.z = clamp(p.z, -70, 70); p.y = Math.min(p.y, 40);
    return moved;
  }
  const hits = (p, pad) => resolve(p.clone(), pad);
  function clear(a, b, pad = 0.3) { const n = Math.ceil(a.distanceTo(b) / 0.12); for (let i = 0; i <= n; i++) if (hits(a.clone().lerp(b, i / n), pad)) return false; return true; }
  // Waypoints in open air around the airplane: lanes beside the cabin, around the nose and tail, past the wingtips, and above.
  const NODES = [];
  for (const z of [-1, 1]) NODES.push(
    new THREE.Vector3(-3.35, 1.65, z * 1.25), new THREE.Vector3(-1.55, 1.6, z * 1.45), new THREE.Vector3(-3.1, 1.65, z * 3.6), new THREE.Vector3(-1.4, 1.6, z * 3.4),
    new THREE.Vector3(2.4, 1.6, z * 2.3), new THREE.Vector3(-10.6, 1.8, z * 2.7), new THREE.Vector3(-2.7, 1.65, z * 7.2), new THREE.Vector3(-2.7, 3.4, z * 7.2),
    new THREE.Vector3(-5.5, 1.7, z * 2.2), new THREE.Vector3(-0.4, 3.2, z * 2.0));
  NODES.push(new THREE.Vector3(3.2, 1.6, 0), new THREE.Vector3(-11.8, 1.8, 0), new THREE.Vector3(-3, 4.2, 0), new THREE.Vector3(0.8, 3.4, 0), new THREE.Vector3(-6.5, 3.6, 0));
  // Shortest clear route from a to b through those waypoints (Dijkstra). Returns the waypoints between a and b.
  function route(a, b, pad = 0.14) {
    if (clear(a, b, pad)) return [];
    const pts = [a, ...NODES, b], n = pts.length, dist = new Array(n).fill(Infinity), prev = new Array(n).fill(-1), done = new Array(n).fill(false), cache = new Map();
    const edge = (i, j) => { const k = i < j ? i * n + j : j * n + i; if (!cache.has(k)) cache.set(k, clear(pts[i], pts[j], pad) ? pts[i].distanceTo(pts[j]) : Infinity); return cache.get(k); };
    dist[0] = 0;
    for (;;) {
      let u = -1; for (let i = 0; i < n; i++) if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i;
      if (u < 0 || u === n - 1) break; done[u] = true;
      for (let v = 0; v < n; v++) if (!done[v] && v !== u) { const w = edge(u, v); if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; } }
    }
    if (prev[n - 1] < 0) return [];
    const out = []; for (let v = prev[n - 1]; v > 0; v = prev[v]) out.unshift(pts[v].clone());
    return out;
  }
  return { resolve, clear, route, hits };
}
