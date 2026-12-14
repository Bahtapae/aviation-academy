// Section 8, the 3D airspace scene: the land. A slab of the fictional region cut out of the world and stood on the
// plinth: honest heights from geo.js (stretched like everything else), natural colors painted into one texture
// (fields in the valley, dry plains west of the ridge, forest on the slopes, rock and a dusting of snow on top),
// the lake, rivers, roads, towns and runways, and earth-colored skirts down the four cut sides.
import * as THREE from 'three';
import { REGION, BOUNDS, heightGrid } from './geo.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hash = (i, j) => { let h = (i * 374761393 + j * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; h ^= h >>> 16; return (h >>> 0) / 4294967296; };
function vnoise(x, y) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, f = (t) => t * t * (3 - 2 * t), a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
  return a + (b - a) * f(u) + (c - a + (a - b + d - c) * f(u)) * f(v); }
const fbm2 = (x, y) => vnoise(x, y) * 0.6 + vnoise(x * 2.3 + 7.1, y * 2.3 - 3.7) * 0.4;
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const FIELDS = ['#557a3a', '#628741', '#6f9044', '#8a964d', '#a39f58', '#7d6d44', '#5b7f3e', '#909d52', '#66853f', '#b0a765'].map(hex);
const L = REGION.land;

// The picture of the land, north up, px pixels to the nautical mile
function paint(px) {
  const [x0, y0, x1, y1] = BOUNDS, W = Math.round((x1 - x0) * px), H = Math.round((y1 - y0) * px), g = heightGrid(0.25);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d'), img = ctx.createImageData(W, H), d = img.data;
  const lk = L.lake, rot = 0.31, cs = Math.cos(rot), sn = Math.sin(rot), q = 0.22;
  for (let j = 0; j < H; j++) {
    const y = y1 - (j + 0.5) / px;
    for (let i = 0; i < W; i++) {
      const x = x0 + (i + 0.5) / px, e = g.sample(x, y), o = (j * W + i) * 4;
      const ld = Math.hypot((x - lk.x) / lk.rx, (y - lk.y) / lk.ry);
      if (ld < 1) { const k = smooth(1, 0.55, ld); d[o] = 52 - 16 * k; d[o + 1] = 104 - 26 * k; d[o + 2] = 138 - 22 * k; d[o + 3] = 255; continue; }
      const gx = (g.sample(x + q, y) - g.sample(x - q, y)) / (2 * q), gy = (g.sample(x, y + q) - g.sample(x, y - q)) / (2 * q), s = Math.hypot(gx, gy);   // feet per NM
      const n1 = fbm2(x / 6.5, y / 6.5), n2 = fbm2(x / 1.7 + 31, y / 1.7 - 12), n3 = vnoise(x * 5.1, y * 5.1);
      const dry = smooth(-8.5, -18.5, x + 5 * (n1 - 0.5));                                   // 0 in the green valley, 1 on the dry plains west of the ridge
      // open country
      let r = 104 + 22 * n2, gg = 128 + 14 * n2, b = 68 + 8 * n2;
      r += (166 - 104 + 10 * n3) * dry; gg += (150 - 128) * dry; b += (112 - 68) * dry;
      // fields: a patchwork on flat, low, watered ground
      const fa = (1 - smooth(170, 330, s)) * (1 - smooth(2050, 2450, e)) * (1 - smooth(0.3, 0.7, dry)) * smooth(0.3, 0.47, n1 * 0.6 + n2 * 0.4);
      if (fa > 0.01) { const u = (x * cs - y * sn) / 0.62, v = (x * sn + y * cs) / 0.44, ci = Math.floor(u), cj = Math.floor(v), fu = u - ci, fv = v - cj, c = FIELDS[Math.floor(hash(ci, cj) * FIELDS.length)];
        const lum = 0.95 + 0.1 * hash(ci * 3 + 1, cj * 7 + 2) + 0.05 * (n3 - 0.5), edge = Math.min(fu, 1 - fu, fv * 0.71, (1 - fv) * 0.71), k = fa * 0.5, dk = edge < 0.045 ? 0.9 : 1;
        r += (c[0] * lum * dk - r) * k; gg += (c[1] * lum * dk - gg) * k; b += (c[2] * lum * dk - b) * k; }
      // irrigated circles on the dry plains
      if (dry > 0.75 && s < 200 && e < 2150) { const ci = Math.floor(x / 1.15), cj = Math.floor(y / 1.15); if (hash(ci * 5 + 3, cj * 11 + 1) < 0.16) { const rr = Math.hypot(x - (ci + 0.5) * 1.15, y - (cj + 0.5) * 1.15);
        if (rr < 0.44) { const k = 0.8 * smooth(0.44, 0.39, rr), t = hash(ci, cj * 3 + 5); r += (88 + 30 * t - r) * k; gg += (128 + 10 * t - gg) * k; b += (62 - b) * k; } } }
      // woods on the slopes (junipers on the dry side), rock where it is steep or high, a dusting of snow on the summits
      const wood = smooth(240, 620, s + 240 * (n2 - 0.5)) * (1 - smooth(4250, 4750, e));
      if (wood > 0.01) { const wr = 62 + 40 * dry + 14 * n3, wg = 92 + 14 * dry + 12 * n3, wb = 56 + 16 * dry + 6 * n3; r += (wr - r) * wood * 0.92; gg += (wg - gg) * wood * 0.92; b += (wb - b) * wood * 0.92; }
      const rock = Math.max(smooth(4050, 4800, e + 350 * (n2 - 0.5)), smooth(1500, 2500, s));
      if (rock > 0.01) { const t = smooth(3600, 5800, e), rr = 128 + 34 * t + 16 * (n3 - 0.5); r += (rr - r) * rock; gg += (rr - 7 - gg) * rock; b += (rr - 18 - b) * rock; }
      const snow = smooth(5330, 5720, e + 160 * (n3 - 0.5)) * (1 - smooth(2600, 4200, s) * 0.5);
      if (snow > 0.01) { r += (232 - r) * snow; gg += (235 - gg) * snow; b += (238 - b) * snow; }
      if (ld < 1.07) { const k = smooth(1.07, 1.01, ld) * 0.8; r += (178 - r) * k; gg += (168 - gg) * k; b += (130 - b) * k; }   // the shore
      d[o] = r; d[o + 1] = gg; d[o + 2] = b; d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  // ---- everything people built, and the rivers: drawn in nautical miles, y up
  ctx.setTransform(px, 0, 0, -px, -x0 * px, y1 * px); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const path = (pts, close) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    if (close || pts.length < 3) { for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); if (close) ctx.closePath(); return; }
    for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); } ctx.lineTo(pts.at(-1)[0], pts.at(-1)[1]); };
  for (const rv of L.rivers) { const big = rv.name === 'Bend River'; path(rv.pts); ctx.strokeStyle = 'rgba(74,104,66,.55)'; ctx.lineWidth = big ? 0.42 : 0.28; ctx.stroke(); path(rv.pts); ctx.strokeStyle = '#3d7397'; ctx.lineWidth = big ? 0.17 : 0.1; ctx.stroke(); }
  // towns: pale blocks and a street grid inside an uneven outline
  for (const c of L.cities) {
    const pts = []; for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2, rr = c.r * (0.72 + 0.5 * vnoise(Math.cos(a) * 1.7 + c.seed * 9.1, Math.sin(a) * 1.7 - c.seed * 4.3)); pts.push([c.x + Math.cos(a) * rr, c.y + Math.sin(a) * rr]); }
    ctx.save(); path(pts, true); ctx.fillStyle = 'rgba(126,123,114,.92)'; ctx.fill(); ctx.clip();
    const st = c.big ? 0.3 : 0.2, a = (c.seed * 0.37) % 0.9; ctx.translate(c.x, c.y); ctx.rotate(a);
    for (let u = -c.r * 1.4; u < c.r * 1.4; u += st) for (let v = -c.r * 1.4; v < c.r * 1.4; v += st) { const t = hash(Math.round(u / st) + c.seed * 13, Math.round(v / st)), core = Math.hypot(u, v) < c.r * 0.28;
      ctx.fillStyle = core ? `rgb(${168 + 18 * t},${168 + 17 * t},${166 + 16 * t})` : t < 0.14 ? 'rgb(112,132,88)' : `rgb(${138 + 18 * t},${135 + 17 * t},${126 + 16 * t})`; ctx.fillRect(u + st * 0.09, v + st * 0.09, st * 0.82, st * 0.82); }
    ctx.restore();
  }
  for (const rd of L.roads) { const hw = rd.kind === 'interstate'; path(rd.pts); ctx.strokeStyle = 'rgba(40,40,36,.75)'; ctx.lineWidth = hw ? 0.21 : 0.15; ctx.stroke(); path(rd.pts); ctx.strokeStyle = hw ? '#d9d2bd' : '#c3bca6'; ctx.lineWidth = hw ? 0.11 : 0.07; ctx.stroke(); }
  // airports: mown ground, an apron, and the runways at their true length (their width is drawn about five times too wide to be seen)
  for (const ap of REGION.airports) {
    const big = ap.longest >= 70, R = Math.max(0.5, ap.longest * 100 / 6076 * 0.66);
    ctx.save(); ctx.translate(ap.x, ap.y);
    const gr = ctx.createRadialGradient(0, 0.2 * R, R * 0.3, 0, 0.2 * R, R * 1.25); gr.addColorStop(0, 'rgba(148,164,104,.9)'); gr.addColorStop(1, 'rgba(148,164,104,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(0, 0.2 * R, R * 1.25, R * 1.25, 0, 0, 7); ctx.fill();
    for (const rw of ap.runways) { const len = rw.len / 6076, w = rw.surface === 'turf' ? 0.07 : big ? 0.1 : 0.075;
      ctx.save(); ctx.translate(rw.cx || 0, rw.cy || 0); ctx.rotate(-rw.hdg * Math.PI / 180);
      ctx.fillStyle = rw.surface === 'turf' ? '#8fae62' : '#2b2e31'; ctx.fillRect(-w / 2, -len / 2, w, len);
      if (rw.surface !== 'turf') { ctx.fillStyle = '#e9e9e2'; ctx.fillRect(-w * 0.32, -len / 2 + 0.01, w * 0.64, 0.03); ctx.fillRect(-w * 0.32, len / 2 - 0.04, w * 0.64, 0.03); ctx.fillRect(-0.006, -len * 0.36, 0.012, len * 0.72); }
      ctx.restore(); }
    if (ap.fuel) { ctx.fillStyle = '#9b9a92'; ctx.fillRect(big ? 0.25 : -0.3, big ? -0.25 : 0.1, big ? 0.7 : 0.2, big ? 0.5 : 0.24); }
    ctx.restore();
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  return cv;
}

// Layers of earth for the cut sides
function strata() {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const c = cv.getContext('2d');
  const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#8a7558'); gr.addColorStop(0.45, '#75624b'); gr.addColorStop(0.8, '#5c4c3c'); gr.addColorStop(1, '#3a322b'); c.fillStyle = gr; c.fillRect(0, 0, 512, 256);
  for (let k = 0; k < 26; k++) { const y0 = 6 + k * 9.6 + 4 * hash(k, 3); c.beginPath(); for (let x = 0; x <= 512; x += 8) { const y = y0 + 5 * Math.sin(x / 512 * Math.PI * 2 * (1 + (k % 3)) + k) + 2 * Math.sin(x / 512 * Math.PI * 14 + k * 2.1); if (x) c.lineTo(x, y); else c.moveTo(x, y); }
    c.strokeStyle = k % 4 === 1 ? 'rgba(214,190,150,.13)' : 'rgba(0,0,0,.2)'; c.lineWidth = 1 + 2.4 * hash(k, 9); c.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t;
}

// U: feet to world units. Returns { group, mesh, groundU(x, y), setMap(canvas | null), lake }
export function buildLand({ U, px = 24, anisotropy = 8 }) {
  const g = heightGrid(0.25), [x0, y0, x1, y1] = BOUNDS, { nx, ny, step, data } = g;
  const pos = new Float32Array(nx * ny * 3), uv = new Float32Array(nx * ny * 2), idx = new Uint32Array((nx - 1) * (ny - 1) * 6);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const o = j * nx + i; pos[o * 3] = x0 + i * step; pos[o * 3 + 1] = U(data[o]); pos[o * 3 + 2] = -(y0 + j * step); uv[o * 2] = i / (nx - 1); uv[o * 2 + 1] = j / (ny - 1); }
  let k = 0; for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d2 = c + 1; idx[k++] = a; idx[k++] = b; idx[k++] = c; idx[k++] = b; idx[k++] = d2; idx[k++] = c; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeVertexNormals();
  const own = new THREE.CanvasTexture(paint(px)); own.colorSpace = THREE.SRGBColorSpace; own.anisotropy = anisotropy;
  const mat = new THREE.MeshStandardMaterial({ map: own, roughness: 0.94, metalness: 0, envMapIntensity: 0.3, fog: false });
  const mesh = new THREE.Mesh(geo, mat); mesh.receiveShadow = true; mesh.castShadow = true; mesh.name = 'land';
  const group = new THREE.Group(); group.add(mesh);
  // the lake: still water that catches the studio lights
  const lk = REGION.land.lake, ls = new THREE.Shape(); ls.absellipse(lk.x, lk.y, lk.rx * 0.995, lk.ry * 0.995, 0, Math.PI * 2);
  const lg = new THREE.ShapeGeometry(ls, 72); lg.rotateX(-Math.PI / 2); lg.translate(0, U(lk.elev) + 0.012, 0);
  const lake = new THREE.Mesh(lg, new THREE.MeshPhysicalMaterial({ color: '#1f4f72', roughness: 0.22, metalness: 0, envMapIntensity: 0.55, clearcoat: 0.6, clearcoatRoughness: 0.25, fog: false })); lake.receiveShadow = true; group.add(lake);
  // the four cut sides, from the land's edge down to sea level (the top of the plinth)
  const sp = [], su = [], si = [], tex = strata(); let run = 0;
  const side = (n, at) => { const base = sp.length / 3; for (let i = 0; i < n; i++) { const [x, y, e] = at(i); sp.push(x, U(e), -y, x, 0, -y); su.push((run + i * step) / 22, Math.min(1, e / 6200), (run + i * step) / 22, 0);
      if (i) { const a = base + (i - 1) * 2; si.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } } run += n * step; };
  side(nx, (i) => [x0 + i * step, y0, data[i]]);                                            // south, seen from the south
  side(ny, (j) => [x1, y0 + j * step, data[j * nx + nx - 1]]);                               // east
  side(nx, (i) => [x1 - i * step, y1, data[(ny - 1) * nx + nx - 1 - i]]);                    // north
  side(ny, (j) => [x0, y1 - j * step, data[(ny - 1 - j) * nx]]);                             // west
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(su, 2)); sg.setIndex(si); sg.computeVertexNormals();
  const skirt = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, metalness: 0, envMapIntensity: 0.25, side: THREE.DoubleSide, fog: false })); skirt.receiveShadow = true; skirt.castShadow = true; group.add(skirt);
  let draped = null;
  const setMap = (canvas) => { if (draped) { draped.dispose(); draped = null; }
    if (canvas) { draped = new THREE.CanvasTexture(canvas); draped.colorSpace = THREE.SRGBColorSpace; draped.anisotropy = anisotropy; mat.map = draped; } else mat.map = own; mat.needsUpdate = true; };
  const groundU = (x, y) => U(g.sample(x, y));
  return { group, mesh, lake, skirt, groundU, setMap, dispose() { own.dispose(); tex.dispose(); if (draped) draped.dispose(); geo.dispose(); sg.dispose(); lg.dispose(); } };
}
