import * as THREE from 'three';
import { P, pchip, applyCuts, withCuts, shapePatch, outlineStrip, outline, ccw, tubeAlong } from './util.js';

// Cross-sections: station s, top T, bottom B, half-width a, superellipse exponent n.
// Shaped to the 172's side and plan view: 8.28 m overall (with rudder), cabin about 1.12 m wide outside.
const ST = [
  [0.24, 1.38, 1.00, 0.30, 2.3], [0.28, 1.45, 0.93, 0.41, 2.4], [0.38, 1.50, 0.87, 0.47, 2.5],
  [0.65, 1.54, 0.80, 0.51, 2.7], [1.05, 1.57, 0.75, 0.545, 2.9], [1.55, 1.60, 0.72, 0.56, 3.2],
  [1.70, 1.68, 0.72, 0.563, 3.3], [1.85, 1.79, 0.72, 0.565, 3.4], [2.00, 1.91, 0.72, 0.565, 3.5],
  [2.15, 1.97, 0.72, 0.565, 3.5], [2.50, 1.99, 0.73, 0.565, 3.5], [3.10, 1.985, 0.75, 0.56, 3.4],
  [3.60, 1.94, 0.79, 0.53, 3.2], [4.10, 1.78, 0.85, 0.47, 3.0], [4.80, 1.58, 0.92, 0.38, 2.8],
  [5.70, 1.43, 0.99, 0.27, 2.6], [6.60, 1.33, 1.05, 0.17, 2.5], [7.40, 1.27, 1.09, 0.10, 2.4],
  [7.95, 1.235, 1.115, 0.05, 2.3], [8.10, 1.22, 1.13, 0.02, 2.2],
];
const col = (k) => ST.map((r) => r[k]);
const fT = pchip(col(0), col(1)), fB = pchip(col(0), col(2)), fA = pchip(col(0), col(3)), fN = pchip(col(0), col(4));
export const S0 = ST[0][0], S1 = ST[ST.length - 1][0];
export function section(s, inset = 0) { const T = fT(s) - inset, B = fB(s) + inset * 0.6, a = fA(s) - inset; return { T, B, a: Math.max(a, 0.004), n: fN(s), yc: (T + B) / 2, b: (T - B) / 2 }; }
// Lateral half-width of the skin at height y (side surfaces).
export function sideZ(s, y, inset = 0) { const q = section(s, inset); const u = Math.min(1, Math.abs((y - q.yc) / q.b)); return q.a * Math.pow(1 - Math.pow(u, q.n), 1 / q.n); }
// Height of the skin at lateral position z (top surfaces).
export function topY(s, z, inset = 0) { const q = section(s, inset); const w = Math.min(1, Math.abs(z / q.a)); return q.yc + q.b * Math.pow(1 - Math.pow(w, q.n), 1 / q.n); }
export const sidePt = (s, y, side, off = 0, inset = 0) => P(s, y, side * (sideZ(s, y, inset) + off));
export const topPt = (s, z, off = 0, inset = 0) => P(s, topY(s, z, inset) + off, z);

// ---------- cutouts (inner polygons in their 2D plane, grown by r) ----------
// Door: aft edge vertical, top edge under the wing root, front edge follows the windshield post, then drops straight to the hinges.
const doorPoly = ccw([[1.86, 0.86], [2.72, 0.86], [2.72, 1.84], [2.16, 1.84], [1.86, 1.50]]);
export const DOOR = { poly: doorPoly, r: 0.06 };
const doorWinPoly = ccw([[1.97, 1.30], [2.62, 1.30], [2.62, 1.76], [2.22, 1.76], [1.97, 1.47]]);
export const DOOR_WIN = { poly: doorWinPoly, r: 0.07 };
const rearWinPoly = ccw([[3.02, 1.36], [3.62, 1.36], [3.48, 1.80], [3.02, 1.80]]);
export const REAR_WIN = { poly: rearWinPoly, r: 0.09 };
const wsPoly = ccw([[1.64, -0.40], [2.02, -0.42], [2.02, 0.42], [1.64, 0.40]]);
export const WINDSHIELD = { poly: wsPoly, r: 0.05 };
const omniPoly = ccw([[3.86, -0.30], [4.30, -0.22], [4.30, 0.22], [3.86, 0.30]]);
export const OMNI = { poly: omniPoly, r: 0.05 };

export function fuselageCuts() {
  return [
    { ...DOOR, plane: 'side', side: -1, minAbsZ: 0.3 }, { ...DOOR, plane: 'side', side: 1, minAbsZ: 0.3 },
    { ...REAR_WIN, plane: 'side', side: -1, minAbsZ: 0.3 }, { ...REAR_WIN, plane: 'side', side: 1, minAbsZ: 0.3 },
    { ...WINDSHIELD, plane: 'top', minY: 1.35 }, { ...OMNI, plane: 'top', minY: 1.35 },
  ];
}

// Paint scheme drawn in the shader: two sweeping stripes along each side (the site's blue and magenta).
const STRIPES = `
  {
    float st = -vObjPos.x; float y = vObjPos.y;
    float c = 1.06 + 0.012 * st + smoothstep(4.2, 7.6, st) * 0.16;
    float aa = fwidth(y) * 0.8;
    float blue = smoothstep(c - 0.055 - aa, c - 0.055 + aa, y) * (1.0 - smoothstep(c + 0.03 - aa, c + 0.03 + aa, y));
    float mag = smoothstep(c + 0.05 - aa, c + 0.05 + aa, y) * (1.0 - smoothstep(c + 0.072 - aa, c + 0.072 + aa, y));
    float fade = smoothstep(0.55, 0.9, st) * (1.0 - smoothstep(7.85, 8.0, st)) * step(0.12, abs(vObjPos.z));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.06, 0.25, 0.55), blue * fade);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.52, 0.06, 0.28), mag * fade);
    float belly = 1.0 - smoothstep(0.80, 0.86, y);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.9, belly);
  }`;

export function loft({ s0 = S0, s1 = S1, inset = 0, ns = 230, nt = 120, flip = false } = {}) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= ns; i++) {
    const t = i / ns, s = s0 + (s1 - s0) * t, q = section(s, inset);
    for (let j = 0; j <= nt; j++) {
      const th = (j / nt) * Math.PI * 2, c = Math.cos(th), sn = Math.sin(th);
      const w = Math.sign(c) * Math.pow(Math.abs(c), 2 / q.n), u = Math.sign(sn) * Math.pow(Math.abs(sn), 2 / q.n);
      pos.push(-s, q.yc + q.b * u, q.a * w); uv.push(t, j / nt);
    }
  }
  for (let i = 0; i < ns; i++) for (let j = 0; j < nt; j++) { const a = i * (nt + 1) + j, b = a + 1, c = a + nt + 1, d = c + 1; if (flip) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

export function buildFuselage(M) {
  const group = new THREE.Group();
  // outer skin
  const paint = applyCuts(M.paint.clone(), fuselageCuts(), { extra: STRIPES });
  const skin = withCuts(new THREE.Mesh(loft(), paint)); skin.name = 'skin'; group.add(skin);
  // nose bowl face with the two cooling-air inlets
  const nose = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), M.paint);
  const q0 = section(S0); nose.scale.set(q0.b, 0.06, q0.a); nose.rotation.z = -Math.PI / 2; nose.position.set(-S0, q0.yc, 0); withCuts(nose); group.add(nose);
  for (const z of [-0.24, 0.24]) {
    const inlet = new THREE.Mesh(new THREE.CircleGeometry(0.075, 28), M.inlet); inlet.scale.set(1, 0.72, 1); inlet.rotation.y = Math.PI / 2; inlet.position.set(-S0 + 0.05, 1.24, z); group.add(inlet);
  }
  // cabin lining (seen from inside), with the same openings
  const lineM = applyCuts(M.lining.clone(), fuselageCuts());
  const lining = withCuts(new THREE.Mesh(loft({ s0: 1.62, s1: 4.32, inset: 0.042, ns: 120, nt: 120 }), lineM)); lining.material.side = THREE.BackSide; group.add(lining);
  // window and door frames: strips from the skin to the lining around every opening
  const jamb = M.jamb;
  for (const side of [-1, 1]) {
    for (const sh of [DOOR, REAR_WIN]) {
      const o = outline(sh.poly, sh.r, 12);
      group.add(withCuts(new THREE.Mesh(outlineStrip(o, (s, y) => sidePt(s, y, side, 0), (s, y) => sidePt(s, y, side, 0, 0.042)), jamb)));
    }
  }
  for (const sh of [WINDSHIELD, OMNI]) {
    const o = outline(sh.poly, sh.r, 12);
    group.add(withCuts(new THREE.Mesh(outlineStrip(o, (s, z) => topPt(s, z, 0), (s, z) => topPt(s, z, 0, 0.042)), jamb)));
  }
  // glass
  const glassR = shapePatch(REAR_WIN, (s, y) => sidePt(s, y, 1, -0.004));
  const glassL = shapePatch(REAR_WIN, (s, y) => sidePt(s, y, -1, -0.004));
  for (const g of [glassL, glassR]) group.add(new THREE.Mesh(g, M.glass));
  group.add(new THREE.Mesh(shapePatch(WINDSHIELD, (s, z) => topPt(s, z, -0.004), 30, 30), M.glass));
  group.add(new THREE.Mesh(shapePatch(OMNI, (s, z) => topPt(s, z, -0.004), 20, 16), M.glass));
  // rubber seals around the fixed windows
  for (const side of [-1, 1]) group.add(tubeAlong(outline(REAR_WIN.poly, REAR_WIN.r, 6).map(([s, y]) => sidePt(s, y, side, 0.001)), 0.0045, M.rubber));
  group.add(tubeAlong(outline(WINDSHIELD.poly, WINDSHIELD.r, 6).map(([s, z]) => topPt(s, z, 0.001)), 0.0035, M.rubber));
  // door outline seal on the skin (the visible gap line)
  for (const side of [-1, 1]) group.add(tubeAlong(outline(DOOR.poly, DOOR.r + 0.002, 8).map(([s, y]) => sidePt(s, y, side, 0.0)), 0.0032, M.rubber));
  return group;
}

// A door hung on its forward hinge line. Returns { pivot, door, handle, latch, innerHandle, openTo }.
export function buildDoor(M, side) {
  const hingeS = 1.80, hingeZ = side * (sideZ(hingeS, 1.15) + 0.012);
  const pivot = new THREE.Group(); pivot.position.set(-hingeS, 0, hingeZ);
  const door = new THREE.Group(); door.position.set(hingeS, 0, -hingeZ); pivot.add(door);
  const gap = 0.004, shape = { poly: DOOR.poly, r: DOOR.r - gap }, win = DOOR_WIN;
  const winCut = [{ ...win, plane: 'side', side: 0, minAbsZ: 0.0 }];
  const outerM = applyCuts(M.paint.clone(), winCut, { extra: STRIPES });
  const innerM = applyCuts(M.doorTrim.clone(), winCut);
  const outer = withCuts(new THREE.Mesh(shapePatch(shape, (s, y) => sidePt(s, y, side, 0.003), 40, 34), outerM));
  const inner = withCuts(new THREE.Mesh(shapePatch(shape, (s, y) => sidePt(s, y, side, 0, 0.05), 40, 34), innerM));
  outer.material.side = inner.material.side = THREE.DoubleSide;
  door.add(outer, inner);
  const o = outline(shape.poly, shape.r, 12);
  door.add(withCuts(new THREE.Mesh(outlineStrip(o, (s, y) => sidePt(s, y, side, 0.003), (s, y) => sidePt(s, y, side, 0, 0.05)), M.doorEdge)));
  const wo = outline(win.poly, win.r, 12);
  door.add(withCuts(new THREE.Mesh(outlineStrip(wo, (s, y) => sidePt(s, y, side, 0.003), (s, y) => sidePt(s, y, side, 0, 0.05)), M.jamb)));
  door.add(new THREE.Mesh(shapePatch(win, (s, y) => sidePt(s, y, side, -0.006)), M.glass));
  door.add(tubeAlong(wo.map(([s, y]) => sidePt(s, y, side, 0.004)), 0.0042, M.rubber));
  // small opening storm window outline in the lower front of the door window
  const storm = outline(ccw([[2.03, 1.36], [2.24, 1.36], [2.24, 1.52], [2.03, 1.52]]), 0.03, 6).map(([s, y]) => sidePt(s, y, side, -0.004));
  door.add(tubeAlong(storm, 0.0035, M.rubber));
  // armrest and map pocket on the inside
  const ar = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.42, 6, 12), M.doorTrimDark); ar.rotation.z = Math.PI / 2; ar.position.copy(sidePt(2.30, 1.10, side, 0, 0.085)); ar.castShadow = true; door.add(ar);
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.13, 0.012), M.doorTrimDark); pocket.position.copy(sidePt(2.28, 0.97, side, 0, 0.058)); door.add(pocket);

  // exterior handle: a flush lever in a recessed cup, pivoting at its forward end
  const hs = 2.56, hy = 1.16, hp = sidePt(hs, hy, side, 0.003);
  const cup = new THREE.Mesh(new THREE.CircleGeometry(0.05, 32), M.handleCup); cup.scale.set(1.9, 0.62, 1); cup.position.copy(sidePt(hs + 0.05, hy, side, 0.0035)); cup.rotation.y = side < 0 ? Math.PI : 0; door.add(cup);
  const handle = new THREE.Group(); handle.position.copy(hp).add(new THREE.Vector3(0, 0, side * 0.007)); door.add(handle);
  const lever = new THREE.Mesh(new THREE.CapsuleGeometry(0.0095, 0.105, 6, 16), M.chrome); lever.rotation.z = Math.PI / 2; lever.position.x = -0.06; lever.castShadow = true; handle.add(lever);
  const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.014, 24), M.chrome); boss.rotation.x = Math.PI / 2; handle.add(boss);
  handle.name = 'Door handle';
  // latch bolt on the aft edge (retracts when the handle turns)
  const latch = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.035, 12), M.chrome); latch.rotation.z = Math.PI / 2;
  latch.position.copy(sidePt(2.77, hy, side, -0.02)); door.add(latch); latch.userData.home = latch.position.clone();
  // interior handle
  const ih = new THREE.Group(); ih.position.copy(sidePt(2.58, 1.17, side, 0, 0.065)); door.add(ih);
  const ilever = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.09, 6, 14), M.chromeDark); ilever.rotation.z = Math.PI / 2; ilever.position.x = -0.05; ih.add(ilever);
  const ib = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 24), M.doorTrimDark); ib.rotation.x = Math.PI / 2; ih.add(ib);
  ih.name = 'Inside door handle';
  // hinges (fixed to the fuselage) and a door stop arm
  const hinges = new THREE.Group();
  for (const y of [0.98, 1.40]) {
    const k = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.075, 16), M.hinge); k.position.set(-hingeS, y, hingeZ); k.castShadow = true; hinges.add(k);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.004), M.hinge); leaf.position.copy(sidePt(hingeS - 0.035, y, side, 0.006)); hinges.add(leaf);
    const leaf2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.055, 0.004), M.hinge); leaf2.position.copy(sidePt(hingeS + 0.04, y, side, 0.006)); door.add(leaf2);
  }
  // keeper plate on the jamb where the latch engages
  const keeper = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.06, 0.03), M.chromeDark); keeper.position.copy(sidePt(2.795, hy, side, -0.02)); hinges.add(keeper);
  return { pivot, door, handle, latch, innerHandle: ih, hinges, side };
}
