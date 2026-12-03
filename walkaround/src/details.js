// Close-up detail: wheels, tires, landing gear, cowling inlets, spinner.
// Reference: Cessna 172S Skyhawk SP. Main tires 6.00-6 (about 17.5 in / 0.445 m), nose tire 5.00-5 (about 14 in / 0.36 m),
// Cleveland-style split wheels with disc brakes on the mains, tubular spring-steel main legs, oleo nose strut with torque links.
// Wheel fairings are removable on the real airplane; this model shows them off so tires, hubs and brakes can be inspected.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { P, canvasTex, deg, rng } from './util.js';

const sh = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });

export function detailMaterials() {
  return {
    rubber: std('#1C1C1D', { roughness: 0.92 }),
    hubPaint: std('#D9DBDC', { roughness: 0.35, metalness: 0.35, side: THREE.DoubleSide }),
    bolt: std('#B9BCBE', { roughness: 0.3, metalness: 0.9 }),
    disc: std('#8C8F91', { roughness: 0.35, metalness: 0.95 }),
    caliper: std('#3A3D40', { roughness: 0.55, metalness: 0.4 }),
    chrome: std('#E4E6E8', { roughness: 0.08, metalness: 1 }),
    strutGrey: std('#C9CCCE', { roughness: 0.4, metalness: 0.5 }),
    hose: std('#141414', { roughness: 0.7 }),
    duct: std('#121212', { roughness: 0.95, side: THREE.BackSide }),
    baffle: std('#2A2B2C', { roughness: 0.8 }),
    screen: std('#1A1A1A', { roughness: 0.7, map: meshTex(), transparent: false }),
  };
}

// Step tread: black non-skid grit, worn smooth and grey in the middle where boots land, with fore-aft scuffs.
function stepTex() {
  const r = rng(172);
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#1B1B1B'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const v = 20 + r() * 40; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(r() * w, r() * h, 1.5, 1.5); }
    const wg = g.createRadialGradient(w * 0.52, h * 0.55, 6, w * 0.52, h * 0.55, w * 0.42);
    wg.addColorStop(0, 'rgba(132,132,128,0.85)'); wg.addColorStop(0.5, 'rgba(100,100,97,0.55)'); wg.addColorStop(1, 'rgba(60,60,58,0)');
    g.save(); g.translate(w * 0.52, h * 0.55); g.scale(1, 1.25); g.translate(-w * 0.52, -h * 0.55); g.fillStyle = wg; g.fillRect(0, 0, w, h); g.restore();
    for (let i = 0; i < 40; i++) { const x = w * (0.2 + r() * 0.6), y = h * (0.15 + r() * 0.7), L = 10 + r() * 40, a = (r() - 0.5) * 0.35;
      g.strokeStyle = `rgba(${150 + r() * 50},${150 + r() * 50},${145 + r() * 50},${0.15 + r() * 0.3})`; g.lineWidth = 0.6 + r() * 1.2;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * L, y + Math.cos(a) * L); g.stroke(); }
    g.strokeStyle = 'rgba(140,140,136,0.55)'; g.lineWidth = 5; g.strokeRect(2, 2, w - 4, h - 4);
  });
}

function meshTex() {
  return canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#0C0C0C'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4A4A4A'; g.lineWidth = 2; for (let i = 0; i < w; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } }, { repeat: true });
}

// Tire: a lathed cross-section with bulging sidewalls and a crowned tread with circumferential rib grooves.
function tireGeometry(ro, rr, w) {
  const pts = [], rc = (ro + rr) / 2, A = (ro - rr) / 2 + 0.004, B = w / 2, n = 2.6, N = 64;
  // walk around the outside of the section, bead to bead
  for (let i = 0; i <= N; i++) {
    const a = -Math.PI / 2 + Math.PI * (i / N), c = Math.cos(a), s = Math.sin(a);
    const r = rc + A * Math.sign(c) * Math.pow(Math.abs(c), 2 / n) * 1.0, h = B * Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
    pts.push(new THREE.Vector2(Math.max(rr - 0.002, r), h));
  }
  pts.unshift(new THREE.Vector2(rr - 0.004, -B * 0.82)); pts.push(new THREE.Vector2(rr - 0.004, B * 0.82));
  const g = new THREE.LatheGeometry(pts, 96); g.rotateX(Math.PI / 2); // axle along z
  // uv.y follows the profile; build a matching groove/sidewall texture
  const prof = pts.map((p) => p);
  const tex = canvasTex(32, 512, (ctx, W, H) => {
    for (let y = 0; y < H; y++) {
      const t = y / (H - 1), idx = Math.min(prof.length - 1, Math.floor(t * (prof.length - 1))), p = prof[idx];
      let v = 34; const onTread = p.x > ro - 0.012;
      if (onTread) { v = 40; for (const gx of [-0.36, 0, 0.36]) if (Math.abs(p.y / B - gx) < 0.06) v = 12; }
      else if (p.x > rr + (ro - rr) * 0.55 && p.x < rr + (ro - rr) * 0.62) v = 46; // a moulded ring on the sidewall
      ctx.fillStyle = `rgb(${v},${v},${v + 1})`; ctx.fillRect(0, H - 1 - y, W, 1);
    }
  });
  return { g, tex };
}

export function wheel(DM, { ro, rr, w, brake = false, side = 1, load = 0 }) {
  const grp = new THREE.Group();
  const { g, tex } = tireGeometry(ro, rr, w);
  // the airplane's weight flattens the bottom of the tire into a contact patch and bulges the sidewalls just above it
  if (load > 0) {
    const p = g.attributes.position, nrm = g.attributes.normal, flat = -(ro - load), band = 0.035;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i); if (y > flat + band) continue;
      const t = Math.min(1, (flat + band - y) / band); p.setZ(i, p.getZ(i) * (1 + 0.075 * t * t));
      if (y < flat) { p.setY(i, flat); if (nrm && nrm.getY(i) < -0.5) nrm.setXYZ(i, 0, -1, 0); }
    }
    p.needsUpdate = true;
  }
  const tm = std('#FFFFFF', { roughness: 0.9, map: tex, bumpMap: tex, bumpScale: 1.2, side: THREE.DoubleSide });
  grp.add(sh(new THREE.Mesh(g, tm)));
  // split wheel: two dished halves, six through-bolts, bearing cap and axle nut
  const half = [[0.018, 0], [0.03, 0.006], [rr * 0.55, 0.012], [rr * 0.95, 0.018], [rr + 0.006, 0.026], [rr + 0.008, w * 0.42], [rr - 0.002, w * 0.46]].map(([r, h]) => new THREE.Vector2(r, h));
  for (const s of [-1, 1]) { const lg = new THREE.LatheGeometry(half, 48); lg.rotateX(Math.PI / 2); if (s < 0) lg.scale(1, 1, -1); grp.add(sh(new THREE.Mesh(lg, DM.hubPaint))); }
  const out = side; // outboard face is +z for side = 1
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, b = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.008, 6), DM.bolt)); b.rotation.x = Math.PI / 2; b.position.set(Math.cos(a) * rr * 0.68, Math.sin(a) * rr * 0.68, out * 0.016); grp.add(b);
    const nut = b.clone(); nut.position.z = -out * 0.016; grp.add(nut);
  }
  const cap = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.02, 24), DM.chrome)); cap.rotation.x = Math.PI / 2; cap.position.z = out * 0.022; grp.add(cap);
  const nutA = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.01, 6), DM.bolt)); nutA.rotation.x = Math.PI / 2; nutA.position.z = out * 0.034; grp.add(nutA);
  if (brake) {
    const disc = sh(new THREE.Mesh(new THREE.CylinderGeometry(rr * 1.02, rr * 1.02, 0.006, 40, 1, false), DM.disc)); disc.rotation.x = Math.PI / 2; disc.position.z = -out * (w * 0.5 + 0.006); grp.add(disc);
    const cal = sh(new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.05, 0.04, 3, 0.008), DM.caliper)); cal.position.set(-0.045, rr * 0.92, -out * (w * 0.5 + 0.008)); cal.rotation.z = 0.5; grp.add(cal);
    const pistons = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.012, 16), DM.bolt)); pistons.rotation.x = Math.PI / 2; pistons.position.copy(cal.position).add(new THREE.Vector3(0, 0, -out * 0.024)); grp.add(pistons);
  }
  return grp;
}

const tube = (a, b, r0, r1, mat) => { const len = a.distanceTo(b); const m = sh(new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 20), mat)); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); return m; };
const rbox = (w, h, d, r, mat) => sh(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat));

export function buildGearDetailed(M, DM, plane, api) {
  // ---- mains: tubular spring-steel legs, axle fitting, brake, step on the left leg ----
  for (const side of [-1, 1]) {
    const axle = P(3.0, 0.212, side * 1.265);
    const wl = wheel(DM, { ro: 0.222, rr: 0.076, w: 0.152, brake: true, side, load: 0.01 }); wl.position.copy(axle); plane.add(wl);
    const top = P(2.97, 0.76, side * 0.47), foot = P(3.0, 0.27, side * 1.15);
    plane.add(tube(top, foot, 0.034, 0.026, M.paint));
    const fit = rbox(0.09, 0.07, 0.05, 0.01, M.paint); fit.position.copy(foot).add(new THREE.Vector3(0, -0.02, side * 0.03)); plane.add(fit);
    const ax = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.12, 16), DM.bolt)); ax.rotation.x = Math.PI / 2; ax.position.copy(axle).add(new THREE.Vector3(0, 0, -side * 0.06)); plane.add(ax);
    // brake line running down the back of the leg
    const hl = new THREE.CatmullRomCurve3([top.clone().add(new THREE.Vector3(-0.04, -0.02, 0)), top.clone().lerp(foot, 0.5).add(new THREE.Vector3(-0.04, 0, 0)), foot.clone().add(new THREE.Vector3(-0.06, 0.04, side * 0.03)), axle.clone().add(new THREE.Vector3(-0.045, 0.2, -side * 0.09))]);
    plane.add(sh(new THREE.Mesh(new THREE.TubeGeometry(hl, 40, 0.005, 6), DM.hose)));
    if (side < 0) { // the step you use to climb in
      const sp = top.clone().lerp(foot, 0.3);
      const plate = rbox(0.12, 0.012, 0.14, 0.004, M.metal); plate.position.copy(sp).add(new THREE.Vector3(-0.09, -0.01, 0.02)); plane.add(plate);
      const grip = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.12), std('#FFFFFF', { roughness: 0.82, map: stepTex() })); grip.rotation.x = -Math.PI / 2; grip.position.copy(plate.position).add(new THREE.Vector3(0, 0.0065, 0)); plane.add(grip);
      plane.add(tube(sp.clone().add(new THREE.Vector3(-0.02, 0, 0)), plate.position.clone().add(new THREE.Vector3(0.02, 0, 0)), 0.01, 0.01, M.metal));
      api.step = plate;
    }
    for (const dx of [-0.3, 0.3]) { const ch = rbox(0.11, 0.09, 0.2, 0.01, M.chock); ch.position.copy(axle).add(new THREE.Vector3(dx, -0.167, 0)); ch.rotation.z = dx > 0 ? -0.4 : 0.4; plane.add(ch); }
  }

  // ---- nose gear: steerable assembly pivoting about the strut axis ----
  const axisS = 1.25, nose = new THREE.Group(); nose.position.copy(P(axisS, 0, 0)); plane.add(nose); api.noseGear = nose;
  const L = (s, y, z = 0) => P(s, y, z).sub(nose.position);
  const nw = wheel(DM, { ro: 0.18, rr: 0.0635, w: 0.127, side: 1, load: 0.008 }); nw.position.copy(L(1.33, 0.172)); nose.add(nw);
  // fork: crown above the tire, two tapered arms down to the axle
  const crown = rbox(0.12, 0.045, 0.2, 0.012, M.paint); crown.position.copy(L(1.29, 0.41)); nose.add(crown);
  for (const z of [-0.085, 0.085]) { nose.add(tube(L(1.28, 0.395, z), L(1.33, 0.172, z), 0.017, 0.012, M.paint)); const b = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.01, 6), DM.bolt)); b.rotation.x = Math.PI / 2; b.position.copy(L(1.33, 0.18, z * 1.08)); nose.add(b); }
  // oleo: polished inner tube, painted upper barrel, steering collar
  nose.add(tube(L(axisS, 0.43), L(axisS, 0.64), 0.026, 0.026, DM.chrome));
  nose.add(tube(L(axisS, 0.62), L(axisS, 0.86), 0.042, 0.04, M.paint));
  const collar = sh(new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.009, 10, 32), DM.strutGrey)); collar.rotation.x = Math.PI / 2; collar.position.copy(L(axisS, 0.64)); nose.add(collar);
  // torque links (scissor) on the front of the strut
  const knee = L(axisS - 0.085, 0.53);
  nose.add(tube(L(axisS - 0.03, 0.62), knee, 0.011, 0.009, DM.strutGrey)); nose.add(tube(knee, L(axisS - 0.03, 0.44), 0.009, 0.011, DM.strutGrey));
  const kb = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.04, 12), DM.bolt)); kb.rotation.x = Math.PI / 2; kb.position.copy(knee); nose.add(kb);
  // shimmy damper beside the strut
  nose.add(tube(L(axisS + 0.02, 0.74, 0.07), L(axisS - 0.05, 0.68, 0.11), 0.014, 0.014, DM.strutGrey));
  nose.add(tube(L(axisS - 0.05, 0.68, 0.11), L(axisS - 0.09, 0.66, 0.13), 0.007, 0.007, DM.chrome));
  // tow-bar lugs on the axle ends
  for (const z of [-0.105, 0.105]) { const lug = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.03, 12), DM.bolt)); lug.rotation.x = Math.PI / 2; lug.position.copy(L(1.33, 0.172, z)); nose.add(lug); }
}

// Nose bowl: two round cooling-air inlets either side of the spinner with ducts and a baffle behind, and the induction air filter below.
export function buildCowlInlets(M, DM, plane, noseS, yc) {
  for (const z of [-0.27, 0.27]) {
    const at = new THREE.Vector3(-0.198, 1.26, z);
    const lip = sh(new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.013, 16, 56), M.paint)); lip.rotation.y = Math.PI / 2; lip.scale.set(1, 0.72, 1); lip.position.copy(at); plane.add(lip);
    const duct = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.07, 0.2, 40, 1, true), DM.duct); duct.rotation.z = Math.PI / 2; duct.scale.set(0.72, 1, 1); duct.position.copy(at).add(new THREE.Vector3(-0.1, 0, 0)); plane.add(duct);
    const back = new THREE.Mesh(new THREE.CircleGeometry(0.074, 32), DM.baffle); back.rotation.y = Math.PI / 2; back.scale.set(1, 0.72, 1); back.position.copy(at).add(new THREE.Vector3(-0.19, 0, 0)); plane.add(back);
    // a glimpse of cylinder fins behind the inlet
    for (let i = 0; i < 5; i++) { const fin = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.08, 0.1), DM.caliper); fin.position.copy(at).add(new THREE.Vector3(-0.16 + i * 0.012, 0, 0)); plane.add(fin); }
  }
  const filt = sh(new THREE.Mesh(new RoundedBoxGeometry(0.02, 0.06, 0.16, 3, 0.008), DM.screen)); filt.position.set(-0.192, 1.03, 0); plane.add(filt);
  const frame = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 8, 32), M.paint); frame.scale.set(1.5, 0.62, 1); frame.rotation.y = Math.PI / 2; frame.position.copy(filt.position).add(new THREE.Vector3(0.012, 0, 0)); plane.add(frame);
}

// Spinner with its backplate seam, plus blade shanks and the prop hub flange visible at the blade roots.
export function spinner(M, DM) {
  const g = new THREE.Group();
  const prof = [[0, 0.3], [0.035, 0.29], [0.075, 0.26], [0.115, 0.215], [0.15, 0.15], [0.175, 0.085], [0.188, 0.03], [0.19, 0.0]].map(([r, h]) => new THREE.Vector2(r, h));
  const sp = sh(new THREE.Mesh(new THREE.LatheGeometry(prof, 64), M.paint)); sp.rotation.z = -Math.PI / 2; g.add(sp);
  const seam = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.0025, 6, 64), DM.hose); seam.rotation.y = Math.PI / 2; seam.position.x = 0.002; g.add(seam);
  const plate = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.192, 0.192, 0.012, 64), M.paint)); plate.rotation.z = Math.PI / 2; plate.position.x = -0.006; g.add(plate);
  for (const k of [0, 1]) { const sh2 = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.08, 20), DM.strutGrey)); sh2.position.set(0.12, (k ? -1 : 1) * 0.17, 0); g.add(sh2); }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const s = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.004, 6), DM.bolt)); s.rotation.z = Math.PI / 2; s.position.set(0.012, Math.cos(a) * 0.178, Math.sin(a) * 0.178); g.add(s); }
  return g;
}
