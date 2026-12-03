// 3D scenery standing on the painted land: farmstead buildings, grain bins and shelterbelts, town houses and backyard
// trees, downtown blocks, grain elevators, water towers, woodlots, windbreaks and the trees along the creeks.
// Everything is placed from the same exact hash as the ground shader (layout.js), so it lines up with the roofs,
// shadows and tree bands painted there.
//
// Levels of detail: trees are built within ~3.5 km, buildings within ~6.5 km, elevators and water towers (the
// landmarks you navigate by) within ~18 km. Each grows smoothly out of its painted footprint as it comes into range,
// so nothing pops in. Beyond that the painted ground carries the detail into the haze.
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { S, QQ, ROT, toLand, hi, isTown, isRail, blockPresent, isDowntown, lotHouse, ELEVATOR, TOWER, FARM, farmstead, isWood, windbreakV, windbreakH, creekY, CREEK } from './layout.js';

const srgb = (r, g, b) => new THREE.Color().setRGB(r, g, b, THREE.SRGBColorSpace);
const ROOF = [[0.30, 0.30, 0.32], [0.40, 0.29, 0.22], [0.58, 0.58, 0.57], [0.50, 0.24, 0.19], [0.20, 0.21, 0.23]];
const roofCol = (k) => srgb(...ROOF[k < 0.3 ? 0 : k < 0.55 ? 1 : k < 0.75 ? 2 : k < 0.9 ? 3 : 4]);
const WALLS = [[0.92, 0.91, 0.87], [0.86, 0.84, 0.74], [0.80, 0.82, 0.83], [0.74, 0.80, 0.86], [0.88, 0.86, 0.80], [0.66, 0.58, 0.50]];
// a phone or small laptop GPU gets shorter tree and building ranges
const LITE = typeof navigator !== 'undefined' && ((navigator.hardwareConcurrency || 8) <= 4 || (typeof matchMedia !== 'undefined' && matchMedia('(max-width: 700px)').matches));
const R = LITE ? { tree: [1800, 2600], bldg: [3800, 5000], mark: [12000, 16000] } : { tree: [2600, 3600], bldg: [5000, 6500], mark: [14000, 18000] };

// a cheap per-object random number that is the same every time the object is built
const rnd = (a, b, salt) => hi(a | 0, b | 0, salt);

function gableRoof() {
  // ridge along x, eaves at y = 0 spanning z -0.5..0.5, ridge at y = 1
  const v = [], P = (x, y, z) => v.push(x, y, z);
  const A = [-0.5, 0, -0.5], B = [0.5, 0, -0.5], C = [0.5, 0, 0.5], D = [-0.5, 0, 0.5], E = [-0.5, 1, 0], F = [0.5, 1, 0];
  for (const t of [[A, F, B], [A, E, F], [D, C, F], [D, F, E], [A, D, E], [B, F, C]]) for (const q of t) P(...q);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g;
}
function crownGeometry() {
  // 32 triangles, lumpy: plenty for a tree crown seen from 600 m and more, and cheap enough for 12,000 of them
  const o = new THREE.OctahedronGeometry(1, 1); o.deleteAttribute('normal'); o.deleteAttribute('uv');
  const g = mergeVertices(o), p = g.attributes.position, r = (i) => hi(i, 3, 41) - 0.5;
  for (let i = 0; i < p.count; i++) { const k = 1 + r(Math.round(p.getX(i) * 97 + p.getY(i) * 31 + p.getZ(i) * 13)) * 0.28; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k + 1, p.getZ(i) * k); }
  g.computeVertexNormals(); return g;
}

// Lambert material whose instances shrink to nothing beyond their range (and grow back in smoothly)
function fading(range, o = {}) {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff, ...o });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uFade = { value: new THREE.Vector2(...range) };
    sh.vertexShader = 'uniform vec2 uFade;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 ip = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        transformed *= 1.0 - smoothstep(uFade.x, uFade.y, distance(ip.xz, cameraPosition.xz));
      #endif`);
  };
  m.customProgramCacheKey = () => 'fade' + range.join('_');
  return m;
}

// clearings: [x, y, radius] circles in land coordinates where nothing is built (airfields)
export function buildScenery(heightAGL, { clearings = [] } = {}) {
  const group = new THREE.Group(); group.rotation.y = ROT; group.position.y = -heightAGL;
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 14, 1, true).translate(0, 0.5, 0);
  const cone = new THREE.ConeGeometry(1.05, 0.34, 14, 1, true).translate(0, 0.17, 0);
  const pine = new THREE.ConeGeometry(1, 1, 8).translate(0, 0.5, 0);
  const sphere = new THREE.SphereGeometry(1, 16, 10);
  const kinds = {
    crown: [crownGeometry(), fading(R.tree), 26000], pine: [pine, fading(R.tree), 8000],
    walls: [box, fading(R.bldg), 5000], roof: [gableRoof(), fading(R.bldg, { side: THREE.DoubleSide }), 4000],
    bin: [cyl, fading(R.bldg, { side: THREE.DoubleSide }), 900], binRoof: [cone, fading(R.bldg), 900],
    markCyl: [cyl, fading(R.mark, { side: THREE.DoubleSide }), 200], markBox: [box, fading(R.mark), 60], markCone: [cone, fading(R.mark), 200], tank: [sphere, fading(R.mark), 40],
  };
  const mesh = {};
  for (const [k, [geo, mat, n]] of Object.entries(kinds)) { const im = new THREE.InstancedMesh(geo, mat, n); im.count = 0; im.frustumCulled = false; im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); group.add(im); mesh[k] = im; }

  // ---------- what stands in one section (land coordinates, metres) ----------
  const cache = new Map();
  function section(sx, sy) {
    const key = sx + ',' + sy; if (cache.has(key)) return cache.get(key);
    const out = { tree: [], bldg: [], mark: [] }, ox = sx * S, oy = sy * S;
    const crownCol = (s) => srgb(0.17 + 0.07 * s, 0.27 + 0.08 * s, 0.12 + 0.04 * s), pineCol = (s) => srgb(0.11 + 0.04 * s, 0.20 + 0.05 * s, 0.11 + 0.03 * s);
    const tree = (x, y, r, h, s, isPine = false) => out.tree.push(isPine ? ['pine', x, y, r, h, 0, pineCol(s)] : ['crown', x, y, r, h, 0, crownCol(s)]);
    // walls (and a gable roof on top) for a building centred at x, y with half sizes hx, hy
    const house = (list, x, y, hx, hy, wallH, rise, wallC, roofC) => {
      list.push(['walls', x, y, hx * 2, hy * 2, wallH, wallC]);
      if (rise > 0) list.push(['roof', x, y, hx * 2 + 0.8, hy * 2 + 0.9, rise, roofC, wallH, hy > hx]);
    };

    // farmstead
    const fs = farmstead(sx, sy);
    if (fs) {
      const P = (qx, qy) => [ox + fs.fc[0] + qx * fs.fl[0], oy + fs.fc[1] + qy * fs.fl[1]];
      const [hx0, hy0] = P(FARM.house[0], FARM.house[1]);
      house(out.bldg, hx0, hy0, FARM.house[2], FARM.house[3], FARM.house[4], 2.4, srgb(...WALLS[Math.floor(rnd(sx, sy, 31) * 5)]), roofCol(fs.houseRoof * 0.55));
      const [bx, by] = P(FARM.barn[0], FARM.barn[1]);
      house(out.bldg, bx, by, FARM.barn[2], FARM.barn[3], FARM.barn[4] - 3.5, 3.5, fs.redBarn ? srgb(0.55, 0.15, 0.11) : srgb(0.78, 0.79, 0.80), fs.redBarn ? srgb(0.42, 0.16, 0.13) : srgb(0.66, 0.68, 0.70));
      const [shx, shy] = P(FARM.shed[0], FARM.shed[1]);
      house(out.bldg, shx, shy, FARM.shed[2], FARM.shed[3], FARM.shed[4] - 1.2, 1.2, srgb(0.82, 0.83, 0.84), srgb(0.70, 0.72, 0.74));
      for (let b = 0; b < fs.bins; b++) { const [x, y] = P(FARM.bins.x0 + FARM.bins.step * b, FARM.bins.y); out.bldg.push(['bin', x, y, FARM.bins.r, FARM.bins.h, 0, srgb(0.78, 0.80, 0.82)], ['binRoof', x, y, FARM.bins.r, 1.6, 0, srgb(0.80, 0.82, 0.84), FARM.bins.h]); }
      // shelterbelt: an outer row of evergreens and an inner row of broadleaf trees on the north and west sides
      const [nx, ny, nhx, nhy] = FARM.beltN, [wx, wy, whx, why] = FARM.beltW;
      for (let i = 0, qx = nx - nhx + 3; qx < nx + nhx - 2; qx += 7, i++) for (const [row, pineRow] of [[ny + 4, true], [ny - 3, false]]) { const j = rnd(sx * 97 + i, sy * 89 + row, 32); const [x, y] = P(qx + (j - 0.5) * 3, row + (j - 0.5) * 2); tree(x, y, pineRow ? 3.4 : 4.6, pineRow ? 11 : 10, j, pineRow); }
      for (let i = 0, qy = wy - why + 3; qy < wy + why - 2; qy += 7, i++) for (const [col, pineRow] of [[wx - 4, true], [wx + 3, false]]) { const j = rnd(sx * 83 + col, sy * 79 + i, 33); const [x, y] = P(col + (j - 0.5) * 2, qy + (j - 0.5) * 3); tree(x, y, pineRow ? 3.4 : 4.6, pineRow ? 11 : 10, j, pineRow); }
    }

    // town
    if (isTown(sx, sy)) {
      const cx = ox + S / 2, cy = oy + S / 2;
      for (let bx = 0; bx < 8; bx++) for (let by = 0; by < 8; by++) {
        if (!blockPresent(sx, sy, bx, by)) continue;
        const x0 = cx - 440 + bx * 110, y0 = cy - 440 + by * 110;
        if (isDowntown(bx, by)) {
          for (let s = 0; s < 3; s++) { const j = rnd(sx * 8 + bx, sy * 8 + by + s * 31, 34); out.bldg.push(['walls', x0 + 27 + s * 28, y0 + 30, 27.2, 28, 6 + j * 5, srgb(...(j < 0.5 ? [0.52, 0.36, 0.29] : [0.64, 0.58, 0.48]))]); }
          continue;
        }
        for (let lx = 0; lx < 5; lx++) for (let ly = 0; ly < 2; ly++) {
          const h = lotHouse(sx, sy, bx, by, lx, ly); if (!h) { continue; }
          house(out.bldg, x0 + h.cx, y0 + h.cy, h.hx, h.hy, 3, 2.2, srgb(...WALLS[Math.floor(h.roof * 997) % 6]), roofCol(h.roof));
        }
        for (let lx = 0; lx < 5; lx++) for (let ly = 0; ly < 2; ly++) {
          const [ix, iy] = [sx * 64 + bx * 5 + lx, sy * 64 + by * 2 + ly];
          if (hi(ix, iy, 16) <= 0.35) continue;
          const tr = 3.5 + 2.5 * hi(ix, iy, 18);
          tree(x0 + 7 + 19.2 * (lx + 0.5) + (hi(ix, iy, 17) - 0.5) * 8, y0 + (ly === 0 ? 42 : 68), tr, tr * 2.3, hi(ix, iy, 19));
        }
      }
    }

    // woodlots: trees around the edge and scattered through
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
      const ix = sx * 4 + a, iy = sy * 4 + b; if (!isWood(ix, iy, sx, sy)) continue;
      const x0 = ix * QQ, y0 = iy * QQ;
      for (let t = 4; t < QQ - 4; t += 9) for (const [x, y] of [[x0 + t, y0 + 5], [x0 + t, y0 + QQ - 5], [x0 + 5, y0 + t], [x0 + QQ - 5, y0 + t]]) { const j = rnd(x, y, 35); tree(x + (j - 0.5) * 5, y + (rnd(y, x, 36) - 0.5) * 5, 4.5 + j * 2, 11 + j * 5, j); }
      for (let u = 14; u < QQ - 10; u += 18) for (let v = 14; v < QQ - 10; v += 18) { const j = rnd(x0 + u, y0 + v, 37); if (j < 0.45) continue; tree(x0 + u + (rnd(u, v + ix, 38) - 0.5) * 12, y0 + v + (rnd(v, u + iy, 39) - 0.5) * 12, 5 + j * 2, 12 + j * 6, j); }
    }
    // windbreaks along some field edges (not on the section lines, which carry roads)
    if (!isTown(sx, sy)) for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
      const i = sx * 4 + a, j = sy * 4 + b;
      if (windbreakV(i, j)) for (let t = 3; t < QQ; t += 7) { const k = rnd(i * 61 + t, j, 40); tree(i * QQ + 6 + (k - 0.5) * 2, j * QQ + t, 4 + k * 1.5, 9 + k * 4, k, k > 0.7); }
      if (windbreakH(i, j)) for (let t = 3; t < QQ; t += 7) { const k = rnd(i, j * 61 + t, 41); tree(i * QQ + t, j * QQ + 6 + (k - 0.5) * 2, 4 + k * 1.5, 9 + k * 4, k, k > 0.7); }
    }
    // creek trees on both banks
    for (let x = ox + 5; x < ox + S; x += 10) {
      const yc = creekY(x);
      for (let kk = Math.floor((oy - yc - 60) / CREEK.period); kk <= Math.ceil((oy + S - yc + 60) / CREEK.period); kk++) {
        const y = yc + kk * CREEK.period;
        for (const side of [-1, 1]) {
          const j = rnd(Math.round(x), kk * 2 + side, 42); if (j < 0.25) continue;
          const ty = y + side * (11 + j * 19); if (ty < oy || ty >= oy + S) continue;
          tree(x + (rnd(x, side, 43) - 0.5) * 8, ty, 4.5 + j * 2.5, 11 + j * 6, j);
        }
      }
    }

    // landmarks: grain elevator and water tower in town
    if (isTown(sx, sy)) {
      const cx = ox + S / 2, cy = oy + S / 2, ex = cx + ELEVATOR.x, ey = cy + ELEVATOR.y, conc = srgb(0.82, 0.82, 0.80);
      for (let b = 0; b < ELEVATOR.n; b++) { const x = ex - ELEVATOR.step * 1.5 + ELEVATOR.step * b; out.mark.push(['markCyl', x, ey, ELEVATOR.r, ELEVATOR.h, 0, conc], ['markCone', x, ey, ELEVATOR.r, 2.5, 0, conc, ELEVATOR.h]); }
      out.mark.push(['markBox', ex + ELEVATOR.step * 2 + 6, ey + 2, ELEVATOR.head[0], ELEVATOR.head[1], ELEVATOR.head[2], srgb(0.76, 0.76, 0.74)]);
      const tx = cx + TOWER.x, ty = cy + TOWER.y, tc = srgb(0.72, 0.77, 0.82);
      out.mark.push(['markCyl', tx, ty, 1.6, TOWER.h + 2, 0, tc], ['tank', tx, ty, TOWER.r, TOWER.r * 0.85, 0, tc, TOWER.h + TOWER.r]);
    }
    cache.set(key, out); return out;
  }

  // ---------- rebuild the instance lists when the airplane moves into a new section ----------
  const o3 = new THREE.Object3D(); let last = null;
  // every item is [kind, x, y, a, b, c, color, base height, turned 90 degrees]
  function put(item) {
    const [kind, x, y, a, b, c, color, base = 0, turn = false] = item, im = mesh[kind], i = im.count;
    if (i >= im.instanceMatrix.count) return;
    o3.position.set(x, base, y); o3.rotation.set(0, turn ? Math.PI / 2 : 0, 0);
    if (kind === 'walls' || kind === 'markBox') o3.scale.set(a, c, b);           // a, b: size along x and y; c: height
    else if (kind === 'roof') o3.scale.set(turn ? b : a, c, turn ? a : b);        // the ridge runs along the longer side
    else if (kind === 'crown') o3.scale.set(a, b / 2, a);                         // radius, height
    else if (kind === 'binRoof' || kind === 'markCone') o3.scale.set(a, b / 0.34, a);
    else o3.scale.set(a, b, a);                                                   // bins, pines, columns, the tank: radius, height
    o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); im.setColorAt(i, color); im.count = i + 1;
  }
  // Rebuilt every 300 m of travel. An item is included while it is within its fade-out range plus that margin, so
  // anything newly included is still far enough away to be shrunk to nothing: it grows in, it never pops.
  const LIM = { tree: R.tree[1] + 450, bldg: R.bldg[1] + 450, mark: R.mark[1] + 450 };
  function update(c) {
    if (last && Math.hypot(c[0] - last[0], c[1] - last[1]) < 300) return false; last = c.slice();
    for (const im of Object.values(mesh)) im.count = 0;
    const csx = Math.floor(c[0] / S), csy = Math.floor(c[1] / S), reach = Math.ceil(LIM.mark / S) + 1, keep = new Set();
    const clear = (it) => { for (const k of clearings) if (Math.hypot(it[1] - k[0], it[2] - k[1]) < k[2]) return false; return true; };
    const within = (it, lim) => Math.hypot(it[1] - c[0], it[2] - c[1]) <= lim && clear(it);
    for (let dx = -reach; dx <= reach; dx++) for (let dy = -reach; dy <= reach; dy++) {
      const sx = csx + dx, sy = csy + dy;
      const nx = Math.max(0, Math.abs(c[0] - (sx + 0.5) * S) - S / 2), ny = Math.max(0, Math.abs(c[1] - (sy + 0.5) * S) - S / 2), dn = Math.hypot(nx, ny);
      if (dn > LIM.mark || (dn > LIM.bldg && !isTown(sx, sy))) continue;     // far away, only towns have landmarks
      const sec = section(sx, sy); keep.add(sx + ',' + sy);
      for (const it of sec.mark) if (within(it, LIM.mark)) put(it);
      if (dn <= LIM.bldg) for (const it of sec.bldg) if (within(it, LIM.bldg)) put(it);
      if (dn <= LIM.tree) for (const it of sec.tree) if (within(it, LIM.tree)) put(it);
    }
    for (const k of cache.keys()) if (!keep.has(k)) cache.delete(k);
    for (const im of Object.values(mesh)) { im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; }
    return true;
  }
  // follow the land: offset is the ground shader's uOff (metres the land has slid backward)
  function step(offset, eye) {
    group.position.set(-offset.x, group.position.y, -offset.y);
    update(toLand(eye.x + offset.x, eye.z + offset.y));
  }
  return { group, step, mesh, counts: () => Object.fromEntries(Object.entries(mesh).map(([k, m]) => [k, m.count])) };
}
