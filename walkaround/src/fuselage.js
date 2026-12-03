import * as THREE from 'three';
import { P, pchip, applyCuts, withCuts, shapePatch, outlineStrip, outline, ccw, tubeAlong, sweepTrim } from './util.js';

// Cross-sections: station s, top T, bottom B, half-width a, superellipse exponent n.
// Shaped to the 172's side and plan view: 8.28 m overall (with rudder; the tail cone ends at the rudder post), cabin about 1.12 m wide outside.
const ST = [
  [0.22, 1.44, 0.96, 0.36, 2.4], [0.27, 1.49, 0.905, 0.44, 2.5], [0.38, 1.52, 0.865, 0.48, 2.6],
  [0.65, 1.54, 0.80, 0.51, 2.7], [1.05, 1.57, 0.75, 0.545, 2.9], [1.55, 1.60, 0.72, 0.56, 3.2],
  [1.70, 1.68, 0.72, 0.563, 3.3], [1.85, 1.79, 0.72, 0.565, 3.4], [2.00, 1.91, 0.72, 0.565, 3.5],
  [2.15, 1.97, 0.72, 0.565, 3.5], [2.50, 1.99, 0.73, 0.565, 3.5], [3.10, 1.985, 0.75, 0.56, 3.4],
  [3.60, 1.94, 0.79, 0.53, 3.2], [4.10, 1.78, 0.85, 0.47, 3.0], [4.80, 1.58, 0.92, 0.38, 2.8],
  [5.70, 1.43, 0.99, 0.27, 2.6], [6.60, 1.33, 1.05, 0.17, 2.5], [7.40, 1.27, 1.09, 0.10, 2.4],
  [7.70, 1.25, 1.102, 0.068, 2.35], [7.84, 1.24, 1.11, 0.046, 2.25],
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

// The upper cowling: a separate shell above the cowl split line, from the nose bowl back to the firewall, with the
// right-side oil access door (the 172S dipstick and filler are at the right rear of the engine).
export const OIL_DOOR = { poly: ccw([[1.14, 0.14], [1.34, 0.14], [1.34, 0.3], [1.14, 0.3]]), r: 0.02 };
export function buildUpperCowl(M) {
  const g = new THREE.Group(); g.name = 'Upper cowling';
  const inletCut = (z) => ({ poly: [[z - 0.028, 1.252], [z + 0.028, 1.252], [z + 0.028, 1.268], [z - 0.028, 1.268]], r: 0.046, plane: 'front', maxS: 0.3 });
  const cm = applyCuts(M.paint.clone(), [{ ...OIL_DOOR, plane: 'top', minY: 1.35 }], { extra: STRIPES, clip: 'vObjPos.y < 1.15', clipJS: (q) => q.y < 1.15 });
  const shellGeo = loft({ s0: S0, s1: 1.552, ns: 70, nt: 160 });
  const shell = withCuts(new THREE.Mesh(shellGeo, cm)); g.add(shell);
  // inside of the cowling: grey primer, seen when it is lifted off
  const im = applyCuts(new THREE.MeshStandardMaterial({ color: '#8E918C', roughness: 0.8, metalness: 0.1, side: THREE.BackSide }), [{ ...OIL_DOOR, plane: 'top', minY: 1.35 }], { clip: 'vObjPos.y < 1.15', clipJS: (q) => q.y < 1.15 });
  g.add(withCuts(new THREE.Mesh(shellGeo, im)));
  const nm = applyCuts(M.paint.clone(), [inletCut(-0.27), inletCut(0.27)], { clip: 'vObjPos.y < 1.15', clipJS: (q) => q.y < 1.15 }); nm.side = THREE.DoubleSide;
  const nose = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2), nm);
  const q0 = section(S0); nose.scale.set(q0.b, 0.04, q0.a); nose.rotation.z = -Math.PI / 2; nose.position.set(-S0, q0.yc, 0); nose.updateMatrix(); nose.geometry.applyMatrix4(nose.matrix); nose.position.set(0, 0, 0); nose.rotation.set(0, 0, 0); nose.scale.set(1, 1, 1); withCuts(nose); g.add(nose);
  // a lip along the split line so the shell has visible thickness when it is lifted off
  const lip = []; for (let i = 0; i <= 60; i++) { const s = S0 + 0.02 + (1.55 - S0 - 0.02) * (i / 60); lip.push(sidePt(s, 1.152, 1, -0.004)); }
  const lipL = lip.map((p) => p.clone().setZ(-p.z)).reverse();
  g.add(tubeAlong([...lip, ...lipL], 0.005, M.jamb, false));
  // oil access door, hinged on its inboard edge
  const pivotAt = topPt(1.24, 0.13, 0.004), pivot = new THREE.Group(); pivot.position.copy(pivotAt); g.add(pivot);
  const dg = shapePatch(OIL_DOOR, (s, z) => topPt(s, z, 0.0025), 20, 14); dg.translate(-pivotAt.x, -pivotAt.y, -pivotAt.z);
  const dm = M.paint.clone(); dm.side = THREE.DoubleSide; const doorMesh = withCuts(new THREE.Mesh(dg, dm)); pivot.add(doorMesh);
  const latch = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.004, 16), M.chromeDark); latch.position.copy(topPt(1.24, 0.29, 0.005)).sub(pivotAt); pivot.add(latch);
  g.add(tubeAlong(outline(OIL_DOOR.poly, OIL_DOOR.r + 0.002, 6).map(([s, z]) => topPt(s, z, 0.001)), 0.0025, M.rubber));
  pivot.name = 'Oil access door';
  // quarter-turn camloc fasteners along the split line, six per side; they turn before the cowling lifts
  const fasteners = [], headM = M.chromeDark, slotM = M.rubber;
  for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
    const s = 0.42 + i * 0.2, at = sidePt(s, 1.175, side, 0.0012);
    const f = new THREE.Group(); f.position.copy(at); f.rotation.y = side > 0 ? 0 : Math.PI; g.add(f);
    const spin = new THREE.Group(); f.add(spin);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0095, 0.003, 24), headM); head.rotation.x = Math.PI / 2; spin.add(head);
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.0016, 0.0012), slotM); slot.position.z = 0.0018; spin.add(slot);
    const well = new THREE.Mesh(new THREE.RingGeometry(0.0094, 0.0115, 24), M.rubber); well.position.z = -0.0004; f.add(well);
    fasteners.push(spin);
  }
  return { group: g, oilDoor: pivot, fasteners };
}

export function fuselageCuts() {
  return [
    { ...DOOR, plane: 'side', side: -1, minAbsZ: 0.3 }, { ...DOOR, plane: 'side', side: 1, minAbsZ: 0.3 },
    { ...REAR_WIN, plane: 'side', side: -1, minAbsZ: 0.3 }, { ...REAR_WIN, plane: 'side', side: 1, minAbsZ: 0.3 },
    { ...WINDSHIELD, plane: 'top', minY: 1.35 }, { ...OMNI, plane: 'top', minY: 1.35 },
  ];
}

// Paint scheme drawn in the shader: two sweeping stripes along each side (the site's blue and magenta).
const STRIPES = `
  #define sm(v, w) (1.0 - smoothstep((w), (w) + fwidth(v) * 1.2, abs(v)))
  #define HSH(p) fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453)
  #define VN(p) mix(mix(HSH(floor(p)), HSH(floor(p) + vec2(1.0, 0.0)), smoothstep(0.0, 1.0, fract(p).x)), mix(HSH(floor(p) + vec2(0.0, 1.0)), HSH(floor(p) + vec2(1.0, 1.0)), smoothstep(0.0, 1.0, fract(p).x)), smoothstep(0.0, 1.0, fract(p).y))
  float wearR = 0.0, wearC = 0.0;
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
    // skin seams: cowl to fuselage joint, upper/lower cowl split line, oil access door, bulkhead joints aft
    float az = abs(vObjPos.z);
    float sl = sm(st - 1.55, 0.0011);
    sl = max(sl, sm(y - 1.15, 0.0011) * step(0.3, st) * step(st, 1.55) * step(0.22, az));
    float od = step(1.47, y) * step(st, 1.02) * step(0.72, st);
    sl = max(sl, od * max(max(sm(st - 0.72, 0.0011), sm(st - 1.02, 0.0011)) * step(az, 0.14), sm(az - 0.14, 0.0011)));
    sl = max(sl, 0.65 * max(max(sm(st - 3.95, 0.0009), sm(st - 5.05, 0.0009)), max(sm(st - 6.1, 0.0009), sm(st - 7.15, 0.0009))));
    // rivet rows along the aft joints, camloc fasteners along the cowl split line
    float rv = 0.0;
    for (int i = 0; i < 4; i++) { float js = 3.95 + float(i) * 1.067; if (i == 1) js = 5.05; if (i == 2) js = 6.1; if (i == 3) js = 7.15;
      vec2 d = vec2(st - js - 0.018, (fract(y / 0.04) - 0.5) * 0.04); rv = max(rv, 1.0 - smoothstep(0.0016, 0.0024, length(d))); }
    diffuseColor.rgb *= 1.0 - 0.17 * sl - 0.1 * rv;

    // ---- grime under the belly ----
    // height above the bottom of the fuselage (the belly line rises toward the tail)
    float hb = y - (0.72 + max(0.0, st - 3.1) * 0.108);
    float low = 1.0 - smoothstep(0.04, 0.2, hb);
    // exhaust soot: from the tailpipe (right side, just aft of the cowl) streaking back with the airflow, spreading and fading
    float sz = vObjPos.z, ze = 0.22 + (st - 1.3) * 0.05, we = 0.05 + max(0.0, st - 1.3) * 0.075;
    float soot = exp(-pow((sz - ze) / we, 2.0)) * smoothstep(1.3, 1.48, st) * (1.0 - smoothstep(1.9, 4.8, st)) * low;
    soot *= 0.35 + 0.8 * VN(vec2(sz * 60.0, st * 1.3)) * (0.6 + 0.4 * VN(vec2(sz * 13.0 + 7.0, st * 3.0)));
    // oil film blown back along the bottom centre from the breather and cowl, with a few darker runs
    float oil = exp(-pow(sz / 0.3, 2.0)) * smoothstep(1.5, 1.85, st) * (1.0 - smoothstep(3.2, 6.6, st)) * (1.0 - smoothstep(0.02, 0.13, hb));
    oil *= 0.3 + 0.7 * VN(vec2(sz * 34.0 + 3.0, st * 0.9));
    float runs = smoothstep(0.72, 0.9, VN(vec2(sz * 95.0, st * 0.55))) * oil;
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.6, 0.53, 0.4), clamp(oil * 0.32, 0.0, 1.0));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.36, 0.3, 0.22), clamp(runs * 0.45, 0.0, 1.0));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.27, 0.25, 0.23), clamp(soot * 0.62, 0.0, 1.0));
    wearR += soot * 0.35 + oil * 0.1; wearC += clamp(soot * 0.7, 0.0, 0.8);

    // ---- wear where hands and feet go (more on the pilot's side) ----
    float sideK = vObjPos.z < 0.0 ? 1.0 : 0.45, inDoor = step(1.8, st) * step(st, 2.8);
    // along the door's aft edge and bottom edge, on both sides of the seam
    float eA = (1.0 - smoothstep(0.008, 0.035, abs(st - 2.78))) * step(0.82, y) * (1.0 - smoothstep(1.45, 1.75, y));
    float eB = (1.0 - smoothstep(0.008, 0.035, abs(y - 0.80))) * step(1.86, st) * step(st, 2.8);
    float edge = max(eA, eB) * (0.4 + 0.6 * VN(vec2(st * 16.0, y * 16.0)));
    float tight = max(1.0 - smoothstep(0.004, 0.014, abs(st - 2.78)) * step(0.82, y), (1.0 - smoothstep(0.004, 0.014, abs(y - 0.80))) * inDoor);
    // around the outside handle, where fingers pull the door open
    float hnd = exp(-pow((st - 2.6) / 0.085, 2.0) - pow((y - 1.16) / 0.055, 2.0)) * (0.5 + 0.5 * VN(vec2(st * 60.0, y * 60.0)));
    // boot scuffs on the skin below the door, above the step
    float sill = (1.0 - smoothstep(0.83, 0.9, y)) * step(0.74, y) * smoothstep(1.92, 2.05, st) * (1.0 - smoothstep(2.6, 2.75, st));
    float boot = sill * smoothstep(0.45, 0.8, VN(vec2(st * 18.0, y * 70.0)));
    float chips = smoothstep(0.7, 0.8, VN(vec2(st * 260.0 + y * 37.0, y * 260.0 - st * 23.0))) * tight * (1.0 - smoothstep(1.4, 1.7, y));
    float wear = (edge * 0.55 + hnd * 0.5) * sideK, sc = boot * sideK;
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.86, 0.85, 0.82), clamp(wear * 0.6, 0.0, 1.0));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.66, 0.67, 0.68), clamp(chips * sideK * 0.7, 0.0, 1.0));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.41, 0.4), clamp(sc * 0.5, 0.0, 1.0));
    wearR += wear * 0.35 + chips * 0.25 + sc * 0.3; wearC += clamp(wear * 0.9 + sc, 0.0, 0.9);
  }`;

// A flat panel across the fuselage at station s (firewall, toe board, bulkhead) whose outline follows the skin, inset so it
// never shows through. facing +1 faces the nose, -1 faces the tail.
export function crossPanel(s, y0, y1, { inset = 0.012, facing = 1, nz = 20, ny = 16 } = {}) {
  const q = section(s, inset), ya = Math.max(y0, q.B + 0.002), yb = Math.min(y1, q.T - 0.002), pos = [], uv = [], idx = [];
  for (let i = 0; i <= ny; i++) { const y = ya + (yb - ya) * (i / ny), w = sideZ(s, y, inset);
    for (let j = 0; j <= nz; j++) { const z = -w + 2 * w * (j / nz); pos.push(-s, y, z); uv.push(z + 0.5, y); } }
  for (let i = 0; i < ny; i++) for (let j = 0; j < nz; j++) { const a = i * (nz + 1) + j, b = a + 1, c = a + nz + 1, d = c + 1; if (facing > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// A floor that follows the inside of the skin from s0 to s1, at height y, rising where the belly rises.
export function cabinFloor(s0, s1, y, { inset = 0.012, ns = 40, nz = 12 } = {}) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= ns; i++) { const s = s0 + (s1 - s0) * (i / ns), q = section(s, inset), yf = Math.max(y, q.B + 0.03), w = sideZ(s, yf, inset);
    for (let j = 0; j <= nz; j++) { const z = -w + 2 * w * (j / nz); pos.push(-s, yf, z); uv.push((s - s0) / (s1 - s0), z / 1.02 + 0.5); } }
  for (let i = 0; i < ns; i++) for (let j = 0; j < nz; j++) { const a = i * (nz + 1) + j, b = a + 1, c = a + nz + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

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
  if (s1 === S1 && !flip) { // aft end: a shallow dome so the tail cone is closed behind the rudder post
    const q = section(s1, inset), base = ns * (nt + 1), ci = pos.length / 3; pos.push(-(s1 + 0.018), q.yc, 0); uv.push(1, 0.5);
    for (let j = 0; j < nt; j++) idx.push(ci, base + j + 1, base + j);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

export function buildFuselage(M) {
  const group = new THREE.Group();
  // outer skin
  const paint = applyCuts(M.paint.clone(), fuselageCuts(), { extra: STRIPES, clip: '-vObjPos.x < 1.552 && vObjPos.y > 1.15', clipJS: (q) => -q.x < 1.552 && q.y > 1.15 });
  const skin = withCuts(new THREE.Mesh(loft(), paint)); skin.name = 'skin'; group.add(skin);
  // nose bowl face with the two cooling-air inlets
  const inletCut = (z) => ({ poly: [[z - 0.028, 1.252], [z + 0.028, 1.252], [z + 0.028, 1.268], [z - 0.028, 1.268]], r: 0.046, plane: 'front', maxS: 0.3 });
  const noseM = applyCuts(M.paint.clone(), [], { clip: 'vObjPos.y > 1.15', clipJS: (q) => q.y > 1.15 });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2), noseM);
  const q0 = section(S0); nose.scale.set(q0.b, 0.04, q0.a); nose.rotation.z = -Math.PI / 2; nose.position.set(-S0, q0.yc, 0); nose.updateMatrix(); nose.geometry.applyMatrix4(nose.matrix); nose.position.set(0, 0, 0); nose.rotation.set(0, 0, 0); nose.scale.set(1, 1, 1); nose.material.side = THREE.DoubleSide; withCuts(nose); group.add(nose);
  // cabin lining (seen from inside), with the same openings
  // Cabin trim drawn in the lining shader: a padded headliner with sewn seams across the roof, molded side panels with
  // joints at the door posts and window line, an armrest-height joint, and darker kick panels low down.
  const LINING = `
  {
    float st = -vObjPos.x, y = vObjPos.y, az = abs(vObjPos.z);
    float head = smoothstep(1.86, 1.9, y);
    vec3 wall = vec3(0.63, 0.61, 0.57), liner = vec3(0.83, 0.81, 0.765), kick = vec3(0.34, 0.33, 0.315);
    vec3 c = mix(wall, liner, head);
    c = mix(kick, c, smoothstep(0.94, 0.965, y));
    float bp = fract((st - 1.95) / 0.27), dseam = min(bp, 1.0 - bp) * 0.27;
    float aa = fwidth(st) * 1.5 + 0.0008;
    float stitch = 1.0 - smoothstep(0.0012, 0.0012 + aa, dseam);
    float puff = 0.8 + 0.2 * pow(smoothstep(0.0, 0.12, dseam), 0.7);
    c *= mix(1.0, puff * (1.0 - 0.45 * stitch), head * step(st, 4.2));
    float vs = 0.0;
    vs = max(vs, 1.0 - smoothstep(0.0012, 0.0012 + aa, abs(st - 1.76)));
    vs = max(vs, 1.0 - smoothstep(0.0012, 0.0012 + aa, abs(st - 2.86)));
    vs = max(vs, 1.0 - smoothstep(0.0012, 0.0012 + aa, abs(st - 3.78)));
    float ay = fwidth(y) * 1.5 + 0.0008;
    float hs = max(1.0 - smoothstep(0.0012, 0.0012 + ay, abs(y - 1.07)), 1.0 - smoothstep(0.0012, 0.0012 + ay, abs(y - 1.86)));
    c *= 1.0 - 0.32 * max(vs * (1.0 - head), hs);
    float g = fract(sin(dot(floor(vObjPos.zy * 1400.0 + vObjPos.x * 700.0), vec2(12.9898, 78.233))) * 43758.5453);
    c *= 0.975 + 0.035 * g;
    diffuseColor.rgb = c;
  }`;
  const lineM = applyCuts(M.lining.clone(), fuselageCuts(), { extra: LINING });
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
  // inside trim: rounded posts around the windshield (thicker, it forms the windshield posts and header), the door openings and the rear windows
  const trim = M.trim || jamb;
  group.add(withCuts(new THREE.Mesh(sweepTrim(outline(WINDSHIELD.poly, WINDSHIELD.r, 14, 0.01), (s, z) => topPt(s, z, 0), (s, z) => topPt(s, z, 0, 0.042), { width: 0.034, overhang: 0.009, lip: 0.016, n: 2.6 }), trim)));
  group.add(withCuts(new THREE.Mesh(sweepTrim(outline(OMNI.poly, OMNI.r, 12, 0.01), (s, z) => topPt(s, z, 0), (s, z) => topPt(s, z, 0, 0.042), { width: 0.022, overhang: 0.006, lip: 0.011 }), trim)));
  for (const side of [-1, 1]) {
    group.add(withCuts(new THREE.Mesh(sweepTrim(outline(DOOR.poly, DOOR.r, 14, 0.01), (s, y) => sidePt(s, y, side, 0), (s, y) => sidePt(s, y, side, 0, 0.042), { width: 0.024, overhang: 0.004, lip: 0.012 }), trim)));
    group.add(withCuts(new THREE.Mesh(sweepTrim(outline(REAR_WIN.poly, REAR_WIN.r, 12, 0.01), (s, y) => sidePt(s, y, side, 0), (s, y) => sidePt(s, y, side, 0, 0.042), { width: 0.02, overhang: 0.007, lip: 0.011 }), trim)));
  }
  // glass
  const glassR = shapePatch(REAR_WIN, (s, y) => sidePt(s, y, 1, -0.004));
  const glassL = shapePatch(REAR_WIN, (s, y) => sidePt(s, y, -1, -0.004));
  for (const g of [glassL, glassR]) group.add(new THREE.Mesh(g, M.glass));
  group.add(new THREE.Mesh(shapePatch(WINDSHIELD, (s, z) => topPt(s, z, -0.004), 30, 30), M.wsGlass || M.glass));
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
  // rounded trim around the door window on the inside panel
  door.add(withCuts(new THREE.Mesh(sweepTrim(outline(win.poly, win.r, 12, 0.01), (s, y) => sidePt(s, y, side, 0.003), (s, y) => sidePt(s, y, side, 0, 0.05), { width: 0.02, overhang: 0.007, lip: 0.011 }), M.trim || M.jamb)));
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
    // screw heads on both hinge leaves
    for (const [k, dy] of [[0, -0.018], [0, 0.018], [1, -0.018], [1, 0.018]]) { const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.003, 10), M.chromeDark); sc.rotation.x = Math.PI / 2; sc.position.copy(sidePt(1.75 + k * 0.03, y + dy, side, 0.0085)); hinges.add(sc); const sc2 = sc.clone(); sc2.position.copy(sidePt(1.825 + k * 0.03, y + dy, side, 0.0085)); door.add(sc2); }
  }
  // keeper plate on the jamb where the latch engages
  const keeper = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.06, 0.03), M.chromeDark); keeper.position.copy(sidePt(2.795, hy, side, -0.02)); hinges.add(keeper);
  return { pivot, door, handle, latch, innerHandle: ih, hinges, side };
}
