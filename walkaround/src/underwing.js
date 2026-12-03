// Underside of the wings: inspection covers held by screws, fuel sump drains, the fuel tank vent (left wing),
// and a tie-down ring at each strut attach point. Everything is placed on the real lower surface of the airfoil.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { naca } from './aero.js';

const af = naca(0.02, 0.4, 0.12);
const sh = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, ...o });

export function buildUnderWing(M, DM, plane, api) {
  const g = new THREE.Group(); g.name = 'Wing underside'; plane.add(g);
  const F = api.wingFrame;
  // point on the lower surface at span position zs and chord fraction x, plus the outward (downward) surface normal
  const lower = (zs, x) => { const f = F(zs); return f.L.clone().addScaledVector(f.C, x * f.c).addScaledVector(f.U, af.lo(x) * f.c * (f.k ?? 1)); };
  const at = (zs, x) => {
    const p = lower(zs, x), t1 = lower(zs, x + 0.01).sub(lower(zs, x - 0.01)), t2 = lower(zs + 0.02, x).sub(lower(zs - 0.02, x));
    const n = new THREE.Vector3().crossVectors(t1, t2).normalize(); if (n.y > 0) n.negate();
    return { p, n, t: t1.normalize() };
  };
  // local axes: +y into the wing, x spanwise, z chordwise
  const orient = (obj, a, lift = 0) => {
    const Y = a.n.clone().negate(), X = new THREE.Vector3().crossVectors(a.t, Y).normalize(), Z = new THREE.Vector3().crossVectors(X, Y).normalize();
    obj.position.copy(a.p).addScaledVector(a.n, lift); obj.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); return obj;
  };
  const plate = M.paint.clone(); plate.color.set('#E6E6E1'); plate.roughness = 0.42; plate.polygonOffset = true; plate.polygonOffsetFactor = -2; plate.polygonOffsetUnits = -4;
  const gap = std('#3A3C3E', { roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }), screw = std('#A9ADB1', { roughness: 0.3, metalness: 0.9 });
  const brass = std('#B8954B', { roughness: 0.3, metalness: 0.9 }), steel = std('#BFC3C6', { roughness: 0.25, metalness: 0.95 });

  // a screwed-on access cover: slightly proud plate, a dark seam around it, a ring of screw heads
  function cover(zs, x, w, h, screws) {
    const a = at(zs, x), c = new THREE.Group(); orient(c, a, 0.0012);
    // turn the cover so its long axis runs spanwise
    const spin = new THREE.Group(); c.add(spin);
    const disc = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.004, 40), plate)); disc.scale.set(w, 1, h); disc.position.y = 0.0002; spin.add(disc);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.53, 48), gap); ring.rotation.x = Math.PI / 2; ring.scale.set(w, h, 1); ring.position.y = 0.0001; spin.add(ring);
    for (let i = 0; i < screws; i++) {
      const t = (i / screws) * Math.PI * 2, s = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.0012, 10), screw);
      s.position.set(Math.cos(t) * w * 0.42, -0.0016, Math.sin(t) * h * 0.42); spin.add(s);
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.0004, 0.0008), gap); slot.position.copy(s.position).add(new THREE.Vector3(0, -0.0007, 0)); slot.rotation.y = t * 1.7; spin.add(slot);
    }
    g.add(c); return c;
  }
  // a quick-drain fuel sump valve: flush boss, hex body and a short probe you push the sampler cup against
  function drain(zs, x) {
    const a = at(zs, x), d = new THREE.Group(); orient(d, a);
    const boss = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.003, 24), steel)); boss.position.y = -0.0012; d.add(boss);
    const hex = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.009, 6), brass)); hex.position.y = -0.007; d.add(hex);
    const probe = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0036, 0.011, 12), brass)); probe.position.y = -0.016; d.add(probe);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.0033, 12, 8), brass); tip.position.y = -0.0215; d.add(tip);
    d.name = 'Fuel drain'; g.add(d); return d;
  }

  for (const side of [-1, 1]) {
    // inspection covers along the span: oval ones near the root, round ones outboard, one by the aileron bellcrank
    cover(side * 1.05, 0.42, 0.17, 0.11, 8);
    cover(side * 1.85, 0.36, 0.11, 0.11, 6);
    cover(side * 3.25, 0.36, 0.11, 0.11, 6);
    cover(side * 3.95, 0.4, 0.11, 0.11, 6);
    cover(side * 4.45, 0.62, 0.15, 0.1, 8);
    cover(side * 4.9, 0.36, 0.1, 0.1, 6);
    // fuel sump drains under the integral tank, inboard of the strut
    drain(side * 0.74, 0.5); drain(side * 1.38, 0.24); drain(side * 2.3, 0.48);
    // tie-down ring at the strut attach point
    const a = at(side * 2.72, 0.37), td = new THREE.Group(); orient(td, a); td.name = 'Tie-down ring';
    const bracket = sh(new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.026, 0.03, 2, 0.006), steel)); bracket.position.y = -0.012; td.add(bracket);
    const ring = sh(new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0055, 12, 32), steel)); ring.position.y = -0.045; ring.rotation.y = Math.PI / 2; td.add(ring);
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.036, 8), steel); bolt.rotation.x = Math.PI / 2; bolt.position.y = -0.022; td.add(bolt);
    g.add(td);
  }
  // fuel tank vent: a tube from the left wing's underside, bent to face forward into the airflow
  {
    const a = at(-2.5, 0.28), base = a.p.clone(), down = a.n.clone();
    const pts = [base.clone().addScaledVector(down, -0.01), base.clone().addScaledVector(down, 0.09), base.clone().addScaledVector(down, 0.13).add(new THREE.Vector3(0.025, 0, 0)), base.clone().addScaledVector(down, 0.135).add(new THREE.Vector3(0.09, 0, 0))];
    const vent = sh(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), 24, 0.0055, 10), steel)); vent.name = 'Fuel vent'; g.add(vent);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.0055, 0.0012, 6, 16), steel); lip.position.copy(pts[3]); lip.rotation.y = Math.PI / 2; g.add(lip);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.015, 0.003, 20), steel); orient(ring, a, 0.001); g.add(ring);
  }
  return g;
}
