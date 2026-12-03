// The land below the cockpit, shared by the ground shader (which paints it) and the 3D scenery (which builds the
// farmsteads, towns and trees on top of it). Both sides use the same exact integer hash, so a barn roof painted far
// away is exactly where the 3D barn stands when you get close.
//
// Land coordinates p are metres on a grid turned 20 degrees from the airplane's heading (US section lines):
//   p = R * (world.xz + offset),  R = [[cos20, -sin20], [sin20, cos20]]
// Sections are a mile (1,609 m) square, with roads on most section lines.

export const S = 1609, Q = 804.5, QQ = 402.25;
export const ROT = (20 * Math.PI) / 180, COS = Math.cos(ROT), SIN = Math.sin(ROT);
export const toLand = (x, z) => [COS * x - SIN * z, SIN * x + COS * z];

// ---- exact integer hash (the GLSL version in ground.js is the same arithmetic on uint) ----
const MUL = 1664525, ADD = 1013904223;
export function hu(x, y) {
  x = (Math.imul(x, MUL) + ADD) >>> 0; y = (Math.imul(y, MUL) + ADD) >>> 0;
  x = (x + Math.imul(y, MUL)) >>> 0; y = (y + Math.imul(x, MUL)) >>> 0;
  x = (x ^ (x >>> 16)) >>> 0; y = (y ^ (y >>> 16)) >>> 0;
  x = (x + Math.imul(y, MUL)) >>> 0; y = (y + Math.imul(x, MUL)) >>> 0;
  x = (x ^ (x >>> 16)) >>> 0; y = (y ^ (y >>> 16)) >>> 0;
  return (x ^ y) >>> 0;
}
export const hi = (cx, cy, salt) => (hu((cx + 100000 + salt * 7919) >>> 0, (cy + 100000 + salt * 104729) >>> 0) >>> 8) / 16777216;

export const GLSL_HASH = `
  uint hu(uvec2 v){ v = v * 1664525u + 1013904223u; v.x += v.y * 1664525u; v.y += v.x * 1664525u; v ^= v >> 16u;
    v.x += v.y * 1664525u; v.y += v.x * 1664525u; v ^= v >> 16u; return v.x ^ v.y; }
  float hi(ivec2 c, int salt){ return float(hu(uvec2(c + ivec2(100000 + salt * 7919, 100000 + salt * 104729))) >> 8u) / 16777216.0; }
`;

// ---- towns: one in every 6 x 5 sections, on an east-west railroad that runs every 5 sections ----
export const isTown = (sx, sy) => (sx + 600000) % 6 === 2 && (sy + 600000) % 5 === 1;
export const isRail = (sy) => (sy + 600000) % 5 === 1;           // railroad along the middle of this row of sections
export const isHighway = (lineX) => (lineX + 900000) % 9 === 4;   // divided highway on this north-south section line
export const TOWN = { half: 440, pitch: 110, street: 7, blocks: 8 };
export const blockPresent = (sx, sy, bx, by) => {
  const dx = (bx - 3.5) / 4.0, dy = (by - 3.5) / 3.6;
  return Math.hypot(dx, dy) + 0.35 * hi(sx * 8 + bx, sy * 8 + by, 11) < 1.05;
};
export const isDowntown = (bx, by) => (bx === 3 || bx === 4) && (by === 3 || by === 4);
// residential lots: 5 across and 2 deep in each block
export const LOT = { w: 19.2, d: 48 };
export const lotId = (sx, sy, bx, by, lx, ly) => [sx * 64 + bx * 5 + lx, sy * 64 + by * 2 + ly];
export function lotHouse(sx, sy, bx, by, lx, ly) {
  const [ix, iy] = lotId(sx, sy, bx, by, lx, ly);
  if (hi(ix, iy, 12) <= 0.12) return null;
  const cx = 7 + LOT.w * (lx + 0.5), cy = ly === 0 ? 21.5 : 88.5;  // block-local, front yards face the street
  return { cx, cy, hx: 4.5 + 2 * hi(ix, iy, 13), hy: 4 + 1.5 * hi(ix, iy, 14), roof: hi(ix, iy, 15), tree: hi(ix, iy, 16) > 0.35, tx: (hi(ix, iy, 17) - 0.5) * 8, tr: 3.5 + 2.5 * hi(ix, iy, 18) };
}
export const ELEVATOR = { x: 148, y: 24, r: 6, n: 4, step: 12.5, h: 34, head: [8, 7, 44] }; // town-local, north of the tracks
export const TOWER = { x: -120, y: -130, r: 8, h: 34 };

// ---- farmsteads: in about half the sections, near a road corner ----
// Buildings are given in yard coordinates q (yard centre, flipped per section), each [cx, cy, hx, hy, height].
export const FARM = {
  house: [-22, 18, 6.5, 5, 3.2], barn: [18, -14, 13, 7.5, 8.5], shed: [36, 24, 16, 7, 5.5],
  bins: { x0: -8, step: 11, y: -32, r: 4.5, h: 8 },
  yard: [0, 2, 62, 50], gravel: [6, -2, 30, 18],
  beltN: [-2, 57, 72, 8], beltW: [-63, 9, 8, 55],
};
export function farmstead(sx, sy) {
  if (isTown(sx, sy) || hi(sx, sy, 1) <= 0.45) return null;
  return {
    fc: [70 + 190 * hi(sx, sy, 2), 40 + 120 * hi(sx, sy, 3)],
    fl: [hi(sx, sy, 4) > 0.5 ? 1 : -1, hi(sx, sy, 5) > 0.5 ? 1 : -1],
    bins: 2 + Math.floor(hi(sx, sy, 6) * 2.99), houseRoof: hi(sx, sy, 7), redBarn: hi(sx, sy, 8) > 0.45,
  };
}

// ---- woodlots and windbreaks on the 402 m field grid ----
export const isWood = (ix, iy, sx, sy) => !isTown(sx, sy) && hi(ix, iy, 9) > 0.95;
export const windbreakV = (i, j) => (i + 400000) % 4 !== 0 && hi(i, j, 21) > 0.88;   // along x = i*QQ + 6
export const windbreakH = (i, j) => (j + 400000) % 4 !== 0 && hi(i, j, 22) > 0.88;   // along y = j*QQ + 6

// ---- a winding creek every 9.6 km, lined with trees ----
export const creekY = (x) => 900 * Math.sin(x / 2300 + 1.3) + 380 * Math.sin(x / 760 + 0.4);
export const CREEK = { period: 9600, water: 7, trees: 34 };
