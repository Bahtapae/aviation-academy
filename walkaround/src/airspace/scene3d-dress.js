// Section 8, Airspace, 3D: what stands on the land. Rivers and roads as ribbons laid on the terrain; every airport with
// its runways (markings and numbers), a parallel taxiway, an apron, hangars and, at a towered field, a small control
// tower; the towns' buildings; trees in the woods; and the lights that come on at night (runway edge and threshold
// lights, taxiway lights, beacons, the towns' lights, the tower cab when the tower is open).
// Heights are stretched VEX times like everything else (a 30 ft house is 240 ft tall here); runways, roads, rivers,
// buildings and trees are drawn wider than true so they can be seen at all from 30 or 100 miles away.
import * as THREE from 'three';
import { REGION, BOUNDS, ftToUnits, isWater, FT_PER_NM } from './geo.js';
import { rng, smoothLine, townLayout } from './scene3d-land.js';

const [X0, Y0, X1, Y1] = BOUNDS;
const U = (ft) => ftToUnits(ft);
const D2R = Math.PI / 180;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// a strip of the given width laid on the terrain along pts ([x, y], dense); uv: x across 0..1 (left to right looking
// along the strip), y along (distance / uvLen)
function ribbon(T, pts, width, lift, uvLen = 1) {
  const pos = [], uv = [], nor = [], idx = []; let run = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    if (i) run += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]);
    for (const s of [-1, 1]) { const px = x + ty * width / 2 * s, py = y - tx * width / 2 * s; pos.push(px, U(T.ft(px, py)) + lift, -py); uv.push((s + 1) / 2, run / uvLen); nor.push(0, 1, 0); }
  }
  for (let i = 0; i < pts.length - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  return g;
}
const straight = (x0, y0, x1, y1, step = 0.05) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / step)); return Array.from({ length: n + 1 }, (_, i) => [x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]); };
const surfMat = (opt) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, envMapIntensity: 0.3, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, side: THREE.DoubleSide, ...opt });
const segDist = (pts, x, y) => { let best = 1e9; for (let s = 1; s < pts.length; s++) { const [ax, ay] = pts[s - 1], [bx, by] = pts[s], dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); best = Math.min(best, Math.hypot(x - ax - dx * t, y - ay - dy * t)); } return best; };

// ---------------------------------------------------------------- textures
function roadTexture(kind) {
  const cv = document.createElement('canvas'); cv.width = 32; cv.height = 64; const g = cv.getContext('2d');
  g.fillStyle = '#3b3d40'; g.fillRect(0, 0, 32, 64);
  if (kind === 'interstate') { g.fillStyle = '#5d7046'; g.fillRect(13, 0, 6, 64); g.fillStyle = 'rgba(235,235,225,.85)'; for (const x of [6, 25]) g.fillRect(x, 0, 1.4, 26); g.fillStyle = 'rgba(235,235,225,.7)'; for (const x of [1, 30]) g.fillRect(x, 0, 1, 64); }
  else { g.fillStyle = 'rgba(236,196,74,.9)'; g.fillRect(15, 0, 2, 30); g.fillStyle = 'rgba(235,235,225,.55)'; for (const x of [1, 30]) g.fillRect(x, 0, 1, 64); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
// runway markings: side stripes, threshold bars, numbers, aiming points, a dashed centreline (canvas: x across, left
// to right looking along the runway from its start; y from the far end at the top to the start at the bottom)
function runwayTexture(len, wid, hdg, turf) {
  const W = 48, pxNm = W / wid, H = clamp(Math.round(len * pxNm), 64, 2048), k = H / len, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const R = rng(Math.round(len * 1000 + hdg));
  if (turf) {
    g.fillStyle = '#6f8a4c'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < H * 2; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '40,60,20' : '170,190,120'},${0.15 + R() * 0.15})`; g.fillRect(R() * W, R() * H, 2, 3); }
    g.fillStyle = 'rgba(245,245,240,.95)'; for (let y = 0; y < H; y += Math.max(12, 0.06 * k)) { g.fillRect(0, y, 4, 6); g.fillRect(W - 4, y, 4, 6); }
  } else {
    g.fillStyle = '#34373c'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < H * 3; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '0,0,0' : '255,255,255'},${0.03 + R() * 0.05})`; g.fillRect(R() * W, R() * H, 1.5, 1.5); }
    g.fillStyle = 'rgba(245,245,238,.95)'; g.fillRect(2, 0, 2, H); g.fillRect(W - 4, 0, 2, H);
    const n1 = ((Math.round(hdg / 10) + 35) % 36) + 1, n2 = ((n1 + 17) % 36) + 1;
    const thr = Math.max(8, 0.026 * k), num = Math.max(16, 0.04 * k), aim = 0.165 * k;
    const end = (flip, n) => {
      g.save(); if (flip) { g.translate(W, H); g.rotate(Math.PI); }
      const bw = (W - 14) / 17; for (let i = 0; i < 8; i++) g.fillRect(7 + i * bw * 2 + (i >= 4 ? bw : 0), H - 2 - thr, bw, thr);
      g.font = `700 ${Math.round(num)}px "IBM Plex Mono", ui-monospace, monospace`; g.textAlign = 'center'; g.textBaseline = 'bottom';
      g.save(); g.translate(W / 2, H - 6 - thr); g.scale(Math.min(1, (W - 14) / g.measureText(String(n)).width), 1); g.fillText(String(n), 0, 0); g.restore();
      if (H > 3 * aim) { g.fillRect(W * 0.24, H - aim - 0.025 * k, W * 0.12, 0.025 * k); g.fillRect(W * 0.64, H - aim - 0.025 * k, W * 0.12, 0.025 * k); }
      g.restore();
    };
    end(false, n1); end(true, n2);
    const top = thr + num + 14, dash = Math.max(6, 0.02 * k), gap = Math.max(4, 0.013 * k);
    for (let y = top; y < H - top - dash; y += dash + gap) g.fillRect(W / 2 - 1, y, 2, dash);
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// a soft round spot, for the lights
function lightMat() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false,
    uniforms: { uScale: { value: 500 }, uPR: { value: 1 }, uI: { value: 0 } },
    vertexShader: `attribute vec3 aCol; attribute float aSize; uniform float uScale, uPR; varying vec3 vC;
      void main(){ vC = aCol; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(aSize * uScale / -mv.z, 3.0, 18.0) * uPR; }`,
    fragmentShader: `uniform float uI; varying vec3 vC;
      void main(){ vec2 d = gl_PointCoord - 0.5; float r = length(d) * 2.0; float a = exp(-r * r * 3.5) * (1.0 - smoothstep(0.75, 1.0, r)) + 0.9 * (1.0 - smoothstep(0.0, 0.3, r));
        gl_FragColor = vec4(vC * a * uI, 1.0); }`,
  });
}

export function buildDress(T, { small = false } = {}) {
  const group = new THREE.Group(); group.name = 'dress';
  const lights = [];                                  // [x, y(units), z, r, g, b, size]
  const light = (x, y, yU, col, size) => { const c = new THREE.Color(col); lights.push(x, yU, -y, c.r, c.g, c.b, size); };
  const L = REGION.land;

  // ---- rivers and roads
  const water = surfMat({ color: '#3c7194', roughness: 0.2, metalness: 0.05, envMapIntensity: 1.0 });
  for (const r of L.rivers) { const m = new THREE.Mesh(ribbon(T, smoothLine(r.pts, 3, 0.06), r.name === 'Bend River' ? 0.11 : 0.075, 0.016), water); m.receiveShadow = true; m.renderOrder = 1; group.add(m); }
  const roads = L.roads.map((r) => ({ kind: r.kind, pts: smoothLine(r.pts, 3, 0.06) }));
  const roadMat = { interstate: surfMat({ map: roadTexture('interstate') }), highway: surfMat({ map: roadTexture('highway') }) };
  for (const r of roads) { const w = r.kind === 'interstate' ? 0.085 : 0.05; const m = new THREE.Mesh(ribbon(T, r.pts, w, 0.02, 0.22), roadMat[r.kind] || roadMat.highway); m.receiveShadow = true; m.renderOrder = 1; group.add(m); }

  // ---- airports
  const towers = [];
  const taxiMat = surfMat({ color: '#45484d' }), apronMat = surfMat({ color: '#8f9398', roughness: 0.8 });
  const hangarMat = new THREE.MeshStandardMaterial({ color: '#c3c8ce', roughness: 0.55, metalness: 0.25, envMapIntensity: 0.5 });
  const shaftMat = new THREE.MeshStandardMaterial({ color: '#d8d3c8', roughness: 0.7 }), roofMat = new THREE.MeshStandardMaterial({ color: '#2a2e33', roughness: 0.6 });
  const fieldR = [];
  for (const ap of REGION.airports) {
    const big = ap.longest >= 80, mid = ap.longest >= 60;
    const rws = ap.runways.map((r) => { const b = (r.hdg || 0) * D2R; return { r, x: ap.x + (r.cx || 0), y: ap.y + (r.cy || 0), ux: Math.sin(b), uy: Math.cos(b), len: r.len / FT_PER_NM, wid: r.surface === 'turf' ? 0.07 : big ? 0.1 : mid ? 0.09 : 0.08, turf: r.surface === 'turf', hdg: r.hdg || 0 }; }).sort((a, b) => b.len - a.len);
    let far = 0;
    for (const w of rws) {
      const a = [w.x - w.ux * w.len / 2, w.y - w.uy * w.len / 2], b = [w.x + w.ux * w.len / 2, w.y + w.uy * w.len / 2];
      far = Math.max(far, Math.hypot(a[0] - ap.x, a[1] - ap.y), Math.hypot(b[0] - ap.x, b[1] - ap.y));
      const mat = surfMat({ map: runwayTexture(w.len, w.wid, w.hdg, w.turf), polygonOffsetUnits: -6 });
      const m = new THREE.Mesh(ribbon(T, straight(...a, ...b), w.wid, 0.024, w.len), mat); m.receiveShadow = true; m.renderOrder = 2; group.add(m);
      if (!w.turf) {      // night: edge lights, green thresholds
        const px = w.uy, py = -w.ux, n = Math.max(4, Math.round(w.len / 0.07));
        for (let i = 0; i <= n; i++) for (const s of [-1, 1]) { const x = a[0] + (b[0] - a[0]) * i / n + px * s * w.wid * 0.55, y = a[1] + (b[1] - a[1]) * i / n + py * s * w.wid * 0.55; light(x, y, U(T.ft(x, y)) + 0.03, '#ffe6b0', 0.09); }
        for (const e of [a, b]) for (let i = -2; i <= 2; i++) { const x = e[0] + px * i * w.wid * 0.25, y = e[1] + py * i * w.wid * 0.25; light(x, y, U(T.ft(x, y)) + 0.03, '#5dff94', 0.1); }
      }
    }
    fieldR.push([ap.x, ap.y, far + 0.35]);
    // the apron and the taxiway go on the side of the main runway that is farther from the other runways
    const M = rws[0], px = M.uy, py = -M.ux, others = rws.slice(1).map((w) => [[w.x - w.ux * w.len / 2, w.y - w.uy * w.len / 2], [w.x + w.ux * w.len / 2, w.y + w.uy * w.len / 2]]);
    const off = big ? 0.42 : 0.24, side = [1, -1].map((s) => [s, others.length ? Math.min(...others.map((o) => segDist(o, M.x + px * s * off, M.y + py * s * off))) : 9]).sort((p, q) => q[1] - p[1])[0][0];
    const tOff = side * (big ? 0.22 : 0.15), tw = big ? 0.04 : 0.032, tl = M.len * 0.92;
    const ta = [M.x - M.ux * tl / 2 + px * tOff, M.y - M.uy * tl / 2 + py * tOff], tb = [M.x + M.ux * tl / 2 + px * tOff, M.y + M.uy * tl / 2 + py * tOff];
    if (!M.turf) {
      group.add(new THREE.Mesh(ribbon(T, straight(...ta, ...tb), tw, 0.02), taxiMat));
      for (const e of [ta, tb, [M.x + px * tOff, M.y + py * tOff]]) group.add(new THREE.Mesh(ribbon(T, straight(e[0], e[1], e[0] - px * tOff, e[1] - py * tOff, 0.03), tw, 0.02), taxiMat));
      const n = Math.round(tl / 0.09); for (let i = 0; i <= n; i++) for (const s of [-1, 1]) { const x = ta[0] + (tb[0] - ta[0]) * i / n + px * s * tw * 0.7, y = ta[1] + (tb[1] - ta[1]) * i / n + py * s * tw * 0.7; light(x, y, U(T.ft(x, y)) + 0.025, '#4f8cff', 0.06); }
    }
    // apron, hangars
    const aAlong = big ? 0.8 : mid ? 0.45 : 0.32, aAcross = big ? 0.24 : mid ? 0.16 : 0.13, ac = [M.x + px * side * (big ? 0.4 : 0.26) + M.ux * (big ? 0.2 : 0.08), M.y + py * side * (big ? 0.4 : 0.26) + M.uy * (big ? 0.2 : 0.08)];
    group.add(new THREE.Mesh(ribbon(T, straight(ac[0] - M.ux * aAlong / 2, ac[1] - M.uy * aAlong / 2, ac[0] + M.ux * aAlong / 2, ac[1] + M.uy * aAlong / 2), aAcross, 0.021, 1), apronMat));
    if (!M.turf) group.add(new THREE.Mesh(ribbon(T, straight(ac[0] - px * side * aAcross * 0.5, ac[1] - py * side * aAcross * 0.5, ac[0] - px * side * (big ? 0.2 : 0.13), ac[1] - py * side * (big ? 0.2 : 0.13), 0.02), tw, 0.02), taxiMat));
    const R = rng(ap.id.charCodeAt(3) * 31 + 7), nh = big ? 6 : mid ? 4 : 2;
    for (let i = 0; i < nh; i++) {
      const f = (i + 0.5) / nh - 0.5, w = (big ? 0.075 : 0.05) * (0.8 + R() * 0.4), d = (big ? 0.06 : 0.042) * (0.8 + R() * 0.3), h = U(big ? 55 : 35) * (0.8 + R() * 0.4);
      const x = ac[0] + M.ux * f * aAlong * 0.92 + px * side * (aAcross / 2 + d / 2 + 0.008), y = ac[1] + M.uy * f * aAlong * 0.92 + py * side * (aAcross / 2 + d / 2 + 0.008);
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hangarMat); m.position.set(x, U(T.ft(x, y)) + h / 2, -y); m.rotation.y = Math.atan2(M.uy, M.ux); m.castShadow = true; m.receiveShadow = true; group.add(m);
    }
    for (let i = 0; i < (big ? 6 : 3); i++) { const f = (i + 0.5) / (big ? 6 : 3) - 0.5, x = ac[0] + M.ux * f * aAlong, y = ac[1] + M.uy * f * aAlong; light(x, y, U(T.ft(x, y)) + 0.05, '#ffd28a', 0.12); }
    // the control tower: a concrete shaft, a glass cab that glows at night while the tower is open, a dark roof
    const towerAt = [ac[0] + M.ux * (aAlong / 2 + 0.07) + px * side * 0.02, ac[1] + M.uy * (aAlong / 2 + 0.07) + py * side * 0.02];
    const gy = U(T.ft(...towerAt));
    if (ap.tower && ap.tower !== 'none') {
      const s = big ? 1.25 : 1, tg = new THREE.Group(); tg.position.set(towerAt[0], gy, -towerAt[1]); tg.scale.setScalar(s);
      const cabMat = new THREE.MeshStandardMaterial({ color: '#1f3746', roughness: 0.12, metalness: 0.4, envMapIntensity: 1.2, emissive: new THREE.Color('#ffcf87'), emissiveIntensity: 0 });
      const add = (geo, mat, y) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.castShadow = true; m.receiveShadow = true; tg.add(m); return m; };
      add(new THREE.CylinderGeometry(0.03, 0.038, 0.02, 8), shaftMat, 0.01);
      add(new THREE.CylinderGeometry(0.017, 0.024, 0.24, 8), shaftMat, 0.12);
      add(new THREE.CylinderGeometry(0.03, 0.022, 0.018, 8), shaftMat, 0.249);
      add(new THREE.CylinderGeometry(0.046, 0.034, 0.05, 8), cabMat, 0.283);
      add(new THREE.CylinderGeometry(0.052, 0.05, 0.012, 8), roofMat, 0.314);
      add(new THREE.CylinderGeometry(0.0025, 0.0025, 0.06, 4), roofMat, 0.35);
      group.add(tg);
      towers.push({ id: ap.id, part: ap.tower === 'part', cabMat, open: true });
      light(towerAt[0], towerAt[1], gy + 0.4 * s, '#6dffa0', 0.3); light(towerAt[0] + 0.012, towerAt[1], gy + 0.4 * s, '#ffffff', 0.22);   // the beacon, green and white
    } else { const bx = ac[0] - M.ux * (aAlong / 2 + 0.05), by = ac[1] - M.uy * (aAlong / 2 + 0.05); light(bx, by, U(T.ft(bx, by)) + 0.12, '#6dffa0', 0.18); light(bx + 0.012, by, U(T.ft(bx, by)) + 0.12, '#ffffff', 0.14); }
  }

  // ---- the towns' buildings (one instanced mesh): tall in the middle of Riverbend, low everywhere else
  const bl = [];
  for (const t of L.cities) {
    const lay = townLayout(t), R = rng(t.seed * 131 + 17), s = lay.step * 0.84, cr = Math.cos(lay.rot), sr = Math.sin(lay.rot);
    for (const b of lay.blocks) {
      if (fieldR.some(([x, y, r]) => Math.hypot(b.x - x, b.y - y) < r)) continue;
      const core = t.big ? 1 - smooth(0.1, 0.38, b.d) : 1 - smooth(0.08, 0.5, b.d), n = core > 0.5 ? 1 + (R() < 0.5) : 1 + Math.floor(R() * 3);
      if (core < 0.5 && R() < 0.15 + b.d * 0.35) continue;
      for (let i = 0; i < n; i++) {
        const u = (R() - 0.5) * s * 0.55, v = (R() - 0.5) * s * 0.55, x = b.x + u * cr - v * sr, y = b.y + u * sr + v * cr;
        const w = core > 0.5 ? 0.05 + R() * 0.045 : 0.026 + R() * 0.022, d = core > 0.5 ? 0.045 + R() * 0.04 : 0.024 + R() * 0.02;
        const hFt = core > 0.5 ? (t.big ? 70 + Math.pow(R(), 1.6) * 420 * core : 35 + R() * 55) : 20 + R() * 22 + (R() < 0.08 ? 40 : 0);
        bl.push([x, y, w, d, U(hFt), lay.rot, core > 0.5 ? R() : 0.5 + R() * 0.5, core]);
        if (R() < (core > 0.5 ? 0.9 : 0.4)) light(x, y, U(T.ft(x, y)) + U(hFt) * 0.6, R() < 0.8 ? '#ffc477' : '#fff1d6', core > 0.5 ? 0.1 : 0.07);
      }
    }
  }
  const box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, 0.5, 0);
  const bMesh = new THREE.InstancedMesh(box, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.75, metalness: 0.05, envMapIntensity: 0.45 }), bl.length);
  const o = new THREE.Object3D(), col = new THREE.Color();
  bl.forEach(([x, y, w, d, h, rot, tone, core], i) => {
    o.position.set(x, U(T.ft(x, y)) - 0.004, -y); o.rotation.set(0, rot, 0); o.scale.set(w, h, d); o.updateMatrix(); bMesh.setMatrixAt(i, o.matrix);
    bMesh.setColorAt(i, core > 0.5 ? col.setHSL(0.58 + tone * 0.06, 0.08 + tone * 0.1, 0.6 + tone * 0.2, THREE.SRGBColorSpace) : col.setHSL(0.06 + tone * 0.05, 0.14, 0.62 + tone * 0.2, THREE.SRGBColorSpace));
  });
  bMesh.castShadow = true; bMesh.receiveShadow = true; group.add(bMesh);

  // ---- trees: round broadleaf trees low down and along the rivers, pointed conifers higher up, small olive juniper
  // in the dry west; only where the land is forest (T.forest, the same mask the shader darkens), off roads and water
  // cells within a road's width of a road: no trees there
  const GS = 0.05, gw = Math.ceil((X1 - X0) / GS) + 1, gh = Math.ceil((Y1 - Y0) / GS) + 1, onRoad = new Uint8Array(gw * gh);
  for (const r of roads) for (const [x, y] of r.pts) { const i0 = Math.round((x - X0) / GS), j0 = Math.round((y - Y0) / GS); for (let j = j0 - 2; j <= j0 + 2; j++) for (let i = i0 - 2; i <= i0 + 2; i++) if (i >= 0 && j >= 0 && i < gw && j < gh) onRoad[j * gw + i] = 1; }
  const R = rng(4242), sp = small ? 0.2 : 0.15, round = [], cone = [], cap = small ? 3500 : 8000;
  for (let y = Y0 + sp / 2; y < Y1; y += sp) for (let x = X0 + sp / 2; x < X1; x += sp) {
    const jx = x + (R() - 0.5) * sp * 0.9, jy = y + (R() - 0.5) * sp * 0.9, f = T.forest(jx, jy), roll = R();
    if (f < 0.42 || roll > (f - 0.38) * 1.9) continue;
    if (isWater(jx, jy) || onRoad[Math.round((jy - Y0) / GS) * gw + Math.round((jx - X0) / GS)]) continue;
    const h = T.ft(jx, jy), west = smooth(-12, -20, jx), conifer = h > 2900 + R() * 600 && west < 0.5;
    (conifer ? cone : round).push([jx, jy, R(), west]);
  }
  const thin = (arr, n) => { if (arr.length <= n) return arr; const out = [], k = arr.length / n; for (let i = 0; i < n; i++) out.push(arr[Math.floor(i * k)]); return out; };
  const nAll = round.length + cone.length, rr = thin(round, Math.round(cap * round.length / Math.max(1, nAll))), cc = thin(cone, Math.round(cap * cone.length / Math.max(1, nAll)));
  const treeMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, envMapIntensity: 0.12 });
  const ico = new THREE.IcosahedronGeometry(1, 0), coneG = new THREE.ConeGeometry(1, 1, 6); coneG.translate(0, 0.5, 0);
  const trees = [];
  for (const [list, geo, isCone] of [[rr, ico, false], [cc, coneG, true]]) {
    if (!list.length) continue;
    const m = new THREE.InstancedMesh(geo, treeMat, list.length);
    list.forEach(([x, y, r, west], i) => {
      const g = U(T.ft(x, y));
      if (isCone) { const rad = 0.034 + r * 0.02, hh = 0.11 + r * 0.07; o.position.set(x, g - 0.01, -y); o.scale.set(rad, hh, rad); col.setHSL(0.33 + r * 0.04, 0.4, 0.2 + r * 0.07, THREE.SRGBColorSpace); }
      else { const sc = west > 0.5 ? 0.65 : 1, rad = (0.045 + r * 0.03) * sc, hh = (0.05 + r * 0.03) * sc; o.position.set(x, g + hh * 0.7, -y); o.scale.set(rad, hh, rad); col.setHSL(0.25 + r * 0.06 - west * 0.06, 0.45 - west * 0.15, 0.24 + r * 0.08 + west * 0.08, THREE.SRGBColorSpace); }
      o.rotation.set(0, r * 6.28, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, col);
    });
    m.castShadow = true; m.receiveShadow = true; group.add(m); trees.push(m);
  }

  // ---- the night lights (one points object; off by day)
  const lg = new THREE.BufferGeometry(), n = lights.length / 7, P = new Float32Array(n * 3), C = new Float32Array(n * 3), S = new Float32Array(n);
  for (let i = 0; i < n; i++) { P.set(lights.slice(i * 7, i * 7 + 3), i * 3); C.set(lights.slice(i * 7 + 3, i * 7 + 6), i * 3); S[i] = lights[i * 7 + 6]; }
  lg.setAttribute('position', new THREE.BufferAttribute(P, 3)); lg.setAttribute('aCol', new THREE.BufferAttribute(C, 3)); lg.setAttribute('aSize', new THREE.BufferAttribute(S, 1));
  const lm = lightMat(), points = new THREE.Points(lg, lm); points.visible = false; points.renderOrder = 35; points.frustumCulled = false; group.add(points);

  let night = 0;
  const towerGlow = () => { for (const t of towers) t.cabMat.emissiveIntensity = t.open ? 0.25 + night * 2.4 : 0; };
  return {
    group, towers, trees, buildings: bMesh, lights: points, counts: { trees: rr.length + cc.length, buildings: bl.length, lights: n },
    setNight(k) { night = k; lm.uniforms.uI.value = k; points.visible = k > 0.01; towerGlow(); },
    setTower(open) { for (const t of towers) if (t.part) t.open = !!open; towerGlow(); },
    resize(h, fov, pr) { lm.uniforms.uScale.value = h / 2 / Math.tan(fov * D2R / 2); lm.uniforms.uPR.value = pr; },
  };
}
