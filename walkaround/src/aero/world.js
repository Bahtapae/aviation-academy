// Section 3's surroundings: one landscape that every lesson flies in, so the sun, the haze, the scale and the scenery
// are the same from the cockpit, from outside and from one lesson to the next.
//
// The world frame: +x is south, +z is west, +y is up, metres. The runway (18/36) lies along x through the origin, and
// the airplane starts each scene somewhere in this frame with a real position, height and heading. The page keeps the
// airplane at the centre of its own scene, so this module turns and slides the whole world the other way (update()).
//
//   Near the runway: asphalt with shoulders, blast pads and painted markings, a parallel taxiway with connectors and
//     hold lines, a concrete apron with tie-downs, hangars, a small terminal and tower, a wind sock, runway lights,
//     parked airplanes and tree lines. Everything flat is painted by the land shader on ONE surface (nothing is laid
//     on top of the ground, so two surfaces can never fight over the same pixels).
//   Under the flight path: irregular fields, hedgerows, farmsteads, woods, a river with a lake, four curving roads
//     that meet at a small town, and rolling ground that rises to foothills in the west.
//   At the horizon: the haze, a far mountain range and distant cumulus painted on the sky, and cirrus above.
//   Clouds: scattered cumulus whose bases are far above every camera position. They can never come between a camera
//     and the ground (the fault that made the ground "flash white" in the first version of this section), and they
//     always appear above the horizon. Their shadows drift across the land.
//
// The land repeats every 48 km in both directions (every pattern below has that period), so a flight can go on for as
// long as a student likes without running out of world or precision. A second airport 48 km away is hidden by haze.
import * as THREE from 'three';
import { GLSL_HASH, hi } from '../cockpit/layout.js';
import { HAZE, ZENITH, MID, SUN_DIR } from '../cockpit/sky.js';
import { rng } from '../util.js';

export const L = 48000, HALF = L / 2, K = (2 * Math.PI) / L;
export const SUN = SUN_DIR.clone();                       // world frame: a mid-morning sun in the south-east, 46 degrees up
export const SHADOW = [-SUN.x / SUN.y, -SUN.z / SUN.y];   // metres of shadow on the ground per metre of height (x, z)
export const RWY = { half: 1350, hw: 22.5, name: ['18', '36'] };
export const FIELD_FT = 550;                              // field elevation shown on the altimeter
const f = (n) => (Number.isInteger(n) ? n.toFixed(1) : String(+n.toFixed(4)));
const v2 = (a, b) => `vec2(${f(a)}, ${f(b)})`;
const Y = new THREE.Vector3(0, 1, 0);

// ---- the lines of the country: a river, a highway, three smaller roads (each a gentle curve with the land's period) ----
const riverZ = (x) => 2500 + 420 * Math.sin(K * 5 * x + 0.8) + 160 * Math.sin(K * 13 * x + 2.1) + 70 * Math.sin(K * 29 * x + 4.0);
const hwyZ = (x) => -1700 + 260 * Math.sin(K * 3 * x + 0.6) + 120 * Math.sin(K * 7 * x + 2.0);
const c1X = (z) => 2650 + 300 * Math.sin(K * 4 * z + 1.0) + 100 * Math.sin(K * 10 * z + 0.3);
const c2X = (z) => -4100 + 350 * Math.sin(K * 3 * z + 2.5) + 90 * Math.sin(K * 11 * z + 1.1);
const r3Z = (x) => 4350 + 280 * Math.sin(K * 5 * x + 3.0) + 110 * Math.sin(K * 12 * x + 0.5);
export const LAKE = [-3400, riverZ(-3400)];
let _tx = 2650, _tz = 4350; for (let i = 0; i < 30; i++) { _tx = c1X(_tz); _tz = r3Z(_tx); }
export const TOWN = [_tx, _tz];                           // where the south road meets the west road
const ACCESS_X = -185, ACCESS_Z = hwyZ(ACCESS_X);         // the airport road runs east from the car park to the highway

// ---- the airport's buildings (painted as roofs and shadows by the land shader, and built in 3D on the same spots) ----
export const BUILDINGS = [
  { x: -455, z: -326, hx: 20, hz: 17, h: 9.5, kind: 'hangar', roof: [0.62, 0.65, 0.68] },
  { x: -398, z: -322, hx: 15, hz: 13, h: 7.5, kind: 'hangar', roof: [0.55, 0.60, 0.66] },
  { x: -356, z: -322, hx: 15, hz: 13, h: 7.5, kind: 'hangar', roof: [0.66, 0.66, 0.64] },
  { x: -262, z: -324, hx: 30, hz: 10, h: 6.5, kind: 'terminal', roof: [0.50, 0.50, 0.50] },
  { x: -212, z: -340, hx: 4, hz: 4, h: 21, kind: 'tower', roof: [0.74, 0.75, 0.76] },
  { x: -120, z: -318, hx: 46, hz: 7, h: 4.6, kind: 'tee', roof: [0.68, 0.69, 0.70] },
  { x: -120, z: -346, hx: 46, hz: 7, h: 4.6, kind: 'tee', roof: [0.68, 0.69, 0.70] },
  { x: 60, z: -330, hx: 27, hz: 23, h: 11.5, kind: 'hangar', roof: [0.58, 0.62, 0.66] },
  { x: 150, z: -322, hx: 15, hz: 13, h: 7.5, kind: 'hangar', roof: [0.64, 0.60, 0.55] },
];
const TANKS = [[216, -326], [233, -326]];
export const SOCK = [-60, -72];                           // wind sock, inside its segmented circle
const CONNECTORS = [-1320, -450, 380, 1320];
// trees near the airport stand on a 16 m grid inside these zones (x0, x1, z0, z1, how full); the same exact integer
// hash places the 3D trees and paints their shadows
const TREE_ZONES = [[-1900, 1900, 235, 335, 0.5], [-760, 520, -570, -440, 0.45], [1520, 1980, -330, -160, 0.4], [-2000, -1560, 140, 330, 0.4]];
const TREE_CELL = 16;
function treeAt(cx, cz) {
  // cx, cz: cell indices (offset by 4096 m so they are never negative). Returns null or { x, z, r, h }
  const x0 = cx * TREE_CELL - 4096, z0 = cz * TREE_CELL - 4096; let dens = 0;
  for (const [a, b, c, d, e] of TREE_ZONES) if (x0 >= a && x0 < b && z0 >= c && z0 < d) dens = e;
  if (!dens) return null;
  if (hi(Math.floor(cx / 6), Math.floor(cz / 6), 102) < 0.28) return null;      // gaps in the line
  if (hi(cx, cz, 101) > dens) return null;
  return { x: x0 + (0.5 + (hi(cx, cz, 103) - 0.5) * 0.7) * TREE_CELL, z: z0 + (0.5 + (hi(cx, cz, 104) - 0.5) * 0.7) * TREE_CELL, r: 3.0 + 2.4 * hi(cx, cz, 105), h: 7 + 6 * hi(cx, cz, 106) };
}

// ---- GLSL shared by the land's vertex and fragment shaders ----
const GLSL_LAND = `
  const float L = ${f(L)}; const float HALF = ${f(HALF)}; const float K = ${(2 * Math.PI / L).toExponential(8)};
  ${GLSL_HASH}
  float sat(float x){ return clamp(x, 0.0, 1.0); }
  float wrapd(float d){ return mod(d + HALF, L) - HALF; }
  vec2 wrap2(vec2 p){ return mod(p + HALF, L) - HALF; }
  float riverZ(float x){ return 2500.0 + 420.0 * sin(K * 5.0 * x + 0.8) + 160.0 * sin(K * 13.0 * x + 2.1) + 70.0 * sin(K * 29.0 * x + 4.0); }
  float footMask(vec2 p){ float c = cos(K * (p.y - 15000.0)); return c > 0.0 ? c * c * c : 0.0; }
  // height of the land above the airport, metres: gentle rolls, a flatter river valley, foothills in the west,
  // level ground around the airport and at the lake
  float terrainH(vec2 p){
    float roll = 22.0 * sin(K * (7.0 * p.x + 3.0 * p.y) + 1.3) + 16.0 * sin(K * (4.0 * p.x - 9.0 * p.y) + 4.1) + 12.0 * sin(K * (13.0 * p.x + 6.0 * p.y) + 0.4) + 9.0 * sin(K * (-11.0 * p.x + 14.0 * p.y) + 2.2);
    float dr = abs(wrapd(p.y - riverZ(p.x)));
    roll *= 1.0 - 0.75 * exp(-dr * dr / 1210000.0);
    float foot = footMask(p) * (300.0 + 130.0 * sin(K * 5.0 * p.x + 1.0) + 80.0 * sin(K * (11.0 * p.x + 4.0 * p.y) + 2.0) + 45.0 * sin(K * (23.0 * p.x - 9.0 * p.y) + 0.7));
    float h = roll + foot;
    vec2 q = wrap2(p);
    float da = length(vec2(max(abs(q.x) - 1500.0, 0.0), max(abs(q.y + 150.0) - 300.0, 0.0)));
    h *= smoothstep(700.0, 3600.0, da);
    float dl = length((q - ${v2(...LAKE)}) / vec2(1.0, 0.62));
    return mix(-4.0, h, smoothstep(650.0, 1500.0, dl));
  }
`;

const LAND_VERT = `
  uniform vec2 uSnap;
  varying vec3 vW; varying vec3 vN; varying vec3 vS; varying float vFogDepth;
  ${GLSL_LAND}
  void main(){
    vec2 w = position.xz + uSnap;
    float fade = 1.0 - smoothstep(24000.0, 29800.0, max(abs(position.x), abs(position.z)));     // level where the land meets its outer skirt
    float h = terrainH(w) * fade, e = 60.0;
    float hx = terrainH(w + vec2(e, 0.0)) * fade, hz = terrainH(w + vec2(0.0, e)) * fade;
    vN = normalize(vec3(h - hx, e, h - hz));
    vW = vec3(w.x, h, w.y);
    vec4 sp = modelMatrix * vec4(position.x, h, position.z, 1.0); vS = sp.xyz;
    vec4 mv = viewMatrix * sp; vFogDepth = -mv.z; gl_Position = projectionMatrix * mv;
  }
`;

const bld = (fn) => BUILDINGS.map(fn).join('\n          ');
const LAND_FRAG = `
  uniform vec3 uSunW; uniform vec3 uCamW; uniform float uTime;
  uniform vec4 uSh[16];
  uniform sampler2D uShMap; uniform mat4 uShMat; uniform vec2 uShOn;      // the airplane's shadow: strength, blur (texels)
  uniform vec4 uJet;                                                    // a second airplane's shadow: world x, z, height, strength
  uniform vec3 fogColor; uniform float fogDensity;
  varying vec3 vW; varying vec3 vN; varying vec3 vS; varying float vFogDepth;
  ${GLSL_LAND}
  const vec2 SH = ${v2(...SHADOW)};
  float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
  // value noise with the land's period: "cell" must divide 48,000 m
  float hp(vec2 c, float n, int salt){ return hi(ivec2(mod(c, n)), salt); }
  float vnp(vec2 p, float cell, int salt){ float n = L / cell; vec2 q = p / cell, i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hp(i, n, salt), hp(i + vec2(1.0, 0.0), n, salt), f.x), mix(hp(i + vec2(0.0, 1.0), n, salt), hp(i + vec2(1.0, 1.0), n, salt), f.x), f.y); }
  // how much of a pixel a shape covers: a band |d| < hw, an interval [a, b], a box, a disc; fw = metres per pixel
  float band(float d, float hw, float fw){ fw = max(fw, 1e-4); return sat((hw - abs(d)) / fw + 0.5) * min(1.0, 2.0 * hw / fw + 0.25); }
  float seg(float x, float a, float b, float fw){ fw = max(fw, 1e-4); return sat(min(x - a, b - x) / fw + 0.5) * min(1.0, (b - a) / fw + 0.25); }
  float box(vec2 p, vec2 lo, vec2 hi, vec2 fw){ return seg(p.x, lo.x, hi.x, fw.x) * seg(p.y, lo.y, hi.y, fw.y); }
  float disc(vec2 p, vec2 c, float r, float fw){ return sat((r - length(p - c)) / max(fw, 1e-4) + 0.5); }
  // the shadow of a box-shaped building: its footprint swept away from the sun by its height
  float bsh(vec2 q, vec2 c, vec2 e, float h, vec2 fw){ float s = 0.0; for (int i = 1; i <= 5; i++) s = max(s, box(q - SH * h * (float(i) / 5.0), c - e, c + e, fw * 1.5 + 0.3 * float(i))); return s; }
  float hwyZ(float x){ return -1700.0 + 260.0 * sin(K * 3.0 * x + 0.6) + 120.0 * sin(K * 7.0 * x + 2.0); }
  float c1X(float z){ return 2650.0 + 300.0 * sin(K * 4.0 * z + 1.0) + 100.0 * sin(K * 10.0 * z + 0.3); }
  float c2X(float z){ return -4100.0 + 350.0 * sin(K * 3.0 * z + 2.5) + 90.0 * sin(K * 11.0 * z + 1.1); }
  float r3Z(float x){ return 4350.0 + 280.0 * sin(K * 5.0 * x + 3.0) + 110.0 * sin(K * 12.0 * x + 0.5); }
  vec3 crop(float k){
    vec3 c = vec3(0.36, 0.47, 0.24);                       // alfalfa and corn, mid green
    c = mix(c, vec3(0.49, 0.56, 0.31), step(0.22, k));     // young crop, light green
    c = mix(c, vec3(0.71, 0.65, 0.44), step(0.40, k));     // ripening wheat, tan
    c = mix(c, vec3(0.54, 0.46, 0.35), step(0.55, k));     // fallow, brown
    c = mix(c, vec3(0.40, 0.46, 0.27), step(0.68, k));     // pasture
    c = mix(c, vec3(0.62, 0.60, 0.44), step(0.87, k));     // dry grass
    return c; }
  vec3 roofCol(float k){ vec3 c = vec3(0.32, 0.32, 0.34); c = mix(c, vec3(0.42, 0.31, 0.24), step(0.3, k)); c = mix(c, vec3(0.58, 0.58, 0.57), step(0.55, k)); c = mix(c, vec3(0.50, 0.26, 0.21), step(0.75, k)); c = mix(c, vec3(0.22, 0.23, 0.25), step(0.9, k)); return c; }
  // one block-letter runway numeral in a 6.1 m by 18.3 m box: d.x across (to the pilot's right), d.y along the runway
  float bar(vec2 d, vec2 lo, vec2 hi, vec2 fw){ return seg(d.x, lo.x, hi.x, fw.y) * seg(d.y, lo.y, hi.y, fw.x); }
  float digit(vec2 d, int n, vec2 fw){
    const float T = 1.5, W = 6.1, H = 18.3; float c = 0.0;
    if (n == 1) return bar(d, vec2(2.3, 0.0), vec2(3.8, H), fw);
    c = max(c, bar(d, vec2(0.0, H - T), vec2(W, H), fw)); c = max(c, bar(d, vec2(0.0, H * 0.5 - T * 0.5), vec2(W, H * 0.5 + T * 0.5), fw)); c = max(c, bar(d, vec2(0.0, 0.0), vec2(W, T), fw));
    if (n == 6 || n == 8) { c = max(c, bar(d, vec2(0.0, H * 0.5), vec2(T, H), fw)); c = max(c, bar(d, vec2(0.0, 0.0), vec2(T, H * 0.5), fw)); }
    if (n == 3 || n == 8) c = max(c, bar(d, vec2(W - T, H * 0.5), vec2(W, H), fw));
    c = max(c, bar(d, vec2(W - T, 0.0), vec2(W, H * 0.5), fw));
    return c; }

  void main(){
    vec2 p = vW.xz, q = wrap2(p);                 // q: metres from the middle of the runway, in the nearest copy of the land
    vec2 fq = fwidth(p); float fw = length(fq);   // metres per pixel, along x and z and overall
    float near1 = 1.0 - smoothstep(0.35, 1.5, fw), near4 = 1.0 - smoothstep(1.5, 6.0, fw);
    float shadow = 0.0, glint = 0.0, flatLit = 0.0;

    // ---- irregular fields: every point belongs to the nearest of a set of scattered field centres ----
    vec2 g = p / 375.0, ig = floor(g), fg = fract(g); float d1 = 9.0, d2 = 9.0; ivec2 cid = ivec2(0); vec2 rv = vec2(0.0);
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 o = vec2(float(i), float(j)); ivec2 ci = ivec2(mod(ig + o, 128.0));
      vec2 r = o + 0.1 + 0.8 * vec2(hi(ci, 41), hi(ci, 42)) - fg; float d = dot(r, r);
      if (d < d1) { d2 = d1; d1 = d; cid = ci; rv = -r * 375.0; } else if (d < d2) d2 = d;
    }
    float border = (sqrt(d2) - sqrt(d1)) * 187.5;                    // about the distance to the field's edge, metres
    float k = hi(cid, 43), ang = hi(cid, 44) * 3.14159; vec2 rd = vec2(cos(ang), sin(ang));
    float rowc = dot(rv, rd), acr = dot(rv, vec2(-rd.y, rd.x));
    vec3 col = crop(k) * (0.90 + 0.18 * hi(cid, 46));
    col *= 0.88 + 0.2 * vnp(p, 187.5, 47) + 0.08 * vnp(p, 46.875, 48);                              // soil and moisture
    col *= 1.0 + 0.055 * sin(rowc * 1.05) * (1.0 - smoothstep(0.5, 1.9, fw)) * step(k, 0.55);        // crop rows, close up
    col *= 1.0 + (step(0.5, fract(rowc / 24.0)) - 0.5) * 0.07 * near4 * step(0.40, k) * step(k, 0.55);   // harvest swaths
    col *= 1.0 + ((vn(vec2(acr / 3.5, rowc / 70.0) + vec2(cid) * 0.37) - 0.5) * 0.12) * near4;           // streaks along the rows
    // centre-pivot irrigation in a few fields: a green circle, the dry corners left over
    float piv = step(0.9, hi(cid, 49)), rp = length(rv);
    vec3 pc = vec3(0.37, 0.50, 0.26) * (0.92 + 0.16 * vnp(p, 93.75, 50)); pc *= 1.0 - 0.07 * band(abs(fract(rp / 44.0) - 0.5) * 44.0, 1.0, fw) * near4;
    col = mix(col, pc, piv * sat((150.0 - rp) / max(fw, 0.5) + 0.5) * smoothstep(0.0, 6.0, border));
    // field margins, and hedgerows on some of them
    col = mix(col, vec3(0.31, 0.39, 0.21), band(border, 2.4, fw) * 0.7);
    float hedge = step(0.5, hi(cid, 51));
    col *= 1.0 - 0.28 * hedge * band(border - 7.0, 5.0, fw);                                           // the hedge's shade on the field
    col = mix(col, vec3(0.17, 0.26, 0.13) * (0.8 + 0.4 * vnp(p, 6.0, 52)), hedge * band(border, 3.6, fw));
    // higher ground is range land, not ploughed
    float high = smoothstep(45.0, 150.0, vW.y);
    vec3 range = mix(vec3(0.50, 0.49, 0.33), vec3(0.40, 0.44, 0.28), vnp(p, 375.0, 53)) * (0.86 + 0.24 * vnp(p, 46.875, 54));
    col = mix(col, range, high);

    // ---- farmsteads in some fields: a yard, a house, a barn, a shed, grain bins, a clump of trees ----
    if (hi(cid, 55) > 0.84 && high < 0.5 && max(abs(rv.x), abs(rv.y)) < 70.0) {
      vec2 e = hi(cid, 56) > 0.5 ? rv : rv.yx; vec2 o = hi(cid, 56) > 0.5 ? SH : SH.yx; vec2 ff = vec2(fw);
      col = mix(col, vec3(0.42, 0.49, 0.28) * (0.9 + 0.2 * vnp(p, 12.0, 57)), box(e, vec2(-42.0, -34.0), vec2(42.0, 34.0), ff));
      col = mix(col, vec3(0.62, 0.59, 0.52), box(e, vec2(-20.0, -10.0), vec2(26.0, 8.0), ff) * 0.85);
      float bs = max(bsh(e, vec2(-28.0, 18.0), vec2(6.0, 4.5), 6.0, ff), max(bsh(e, vec2(8.0, 20.0), vec2(10.0, 6.0), 9.0, ff), bsh(e, vec2(24.0, -22.0), vec2(8.0, 5.0), 5.0, ff)));
      for (int b = 0; b < 2; b++) bs = max(bs, disc(e - o * 7.0, vec2(-12.0 + 9.0 * float(b), -22.0), 3.6, fw * 1.5));
      for (int t = 0; t < 4; t++) { vec2 tp = vec2(-36.0 + 3.0 * float(t), -26.0 + 17.0 * float(t)); bs = max(bs, disc(e - o * 8.0, tp, 6.0, fw * 1.5) * 0.9); }
      col *= 1.0 - 0.45 * bs;
      col = mix(col, roofCol(hi(cid, 58) * 0.55), box(e, vec2(-34.0, 13.5), vec2(-22.0, 22.5), ff));
      col = mix(col, hi(cid, 59) > 0.45 ? vec3(0.45, 0.18, 0.14) : vec3(0.66, 0.68, 0.70), box(e, vec2(-2.0, 14.0), vec2(18.0, 26.0), ff));
      col = mix(col, vec3(0.70, 0.72, 0.74), box(e, vec2(16.0, -27.0), vec2(32.0, -17.0), ff));
      for (int b = 0; b < 2; b++) col = mix(col, vec3(0.78, 0.80, 0.82), disc(e, vec2(-12.0 + 9.0 * float(b), -22.0), 3.6, fw));
      for (int t = 0; t < 4; t++) { vec2 tp = vec2(-36.0 + 3.0 * float(t), -26.0 + 17.0 * float(t)); col = mix(col, vec3(0.15, 0.25, 0.12) * (0.8 + 0.4 * vnp(p, 3.0, 60)), disc(e, tp, 6.0, fw)); }
    }

    // ---- woods: patches on the plain, more of them on the hills and along the river ----
    float dr = abs(wrapd(p.y - riverZ(p.x)));
    float dAir = length(vec2(max(abs(q.x) - 1700.0, 0.0), max(abs(q.y + 150.0) - 350.0, 0.0)));
    float W = 0.55 * vnp(p, 1500.0, 61) + 0.30 * vnp(p, 500.0, 62) + 0.15 * vnp(p, 187.5, 63);
    W += 0.30 * smoothstep(60.0, 260.0, vW.y) + 0.26 * exp(-dr * dr / 28900.0) - 0.5 * (1.0 - smoothstep(300.0, 1500.0, dAir));
    float wood = smoothstep(0.60, 0.635, W + 0.03 * (vnp(p, 23.4375, 64) - 0.5));
    vec3 canopy = mix(vec3(0.12, 0.21, 0.10), vec3(0.23, 0.33, 0.15), vnp(p, 12.0, 65)) * (0.84 + 0.3 * vnp(p, 46.875, 66));
    canopy *= 1.0 + 0.25 * (vnp(p, 4.0, 67) - 0.5) * near4;
    col = mix(col, canopy, wood);

    // ---- the river and the lake ----
    float hwR = 13.0 + 6.0 * sin(K * 37.0 * p.x);
    float dl = length((q - ${v2(...LAKE)}) / vec2(1.0, 0.62)) - 600.0 * (1.0 + 0.16 * (vnp(p, 375.0, 68) - 0.5) + 0.06 * (vnp(p, 93.75, 69) - 0.5));
    float water = max(band(dr, hwR, fw), sat(-dl / max(fw, 1e-3) + 0.5));
    float shore = max(band(dr, hwR + 5.0, fw), sat((9.0 - dl) / max(fw, 1e-3) + 0.5));
    col = mix(col, vec3(0.60, 0.56, 0.43), shore * 0.55);
    vec3 V = normalize(uCamW - vW);
    vec3 wcol = mix(vec3(0.06, 0.16, 0.22), vec3(0.42, 0.56, 0.70), 0.22 + 0.78 * pow(1.0 - sat(V.y), 4.0));
    wcol *= 0.96 + 0.08 * vn(p * 0.12 + uTime * 0.25);
    col = mix(col, wcol, water); flatLit = water;
    vec3 hv = normalize(V + uSunW); glint = water * pow(sat(hv.y + (vn(p * 0.4 + vec2(uTime * 0.9, uTime * 0.6)) - 0.5) * 0.05), 500.0) * 2.5;

    // ---- roads: a highway east of the airport, two cross-country roads, a gravel road up the valley ----
    float dH = abs(wrapd(p.y - hwyZ(p.x))), dC1 = abs(wrapd(p.x - c1X(p.y))), dC2 = abs(wrapd(p.x - c2X(p.y))), dR3 = abs(wrapd(p.y - r3Z(p.x)));
    float dAcc = abs(q.x - ${f(ACCESS_X)}); float accOn = seg(q.y, ${f(ACCESS_Z)}, -388.0, fq.y);
    float verge = max(max(band(dH, 17.0, fw), band(dC1, 10.0, fw)), max(max(band(dC2, 10.0, fw), band(dR3, 8.0, fw)), band(dAcc, 9.0, fq.x) * accOn));
    col = mix(col, vec3(0.37, 0.45, 0.25) * (0.92 + 0.14 * vnp(p, 23.4375, 70)), verge * 0.8 * (1.0 - water));
    vec3 asph = vec3(0.30, 0.30, 0.31) * (0.93 + 0.1 * vnp(p, 12.0, 71));
    float road = band(dH, 5.6, fw);
    col = mix(col, asph, road);
    col = mix(col, vec3(0.80, 0.79, 0.72), band(dH - 4.9, 0.14, fw) * near1);
    col = mix(col, vec3(0.80, 0.66, 0.20), band(dH, 0.14, fw) * step(0.5, fract(p.x / 12.0)) * near1);
    float rc = max(band(dC1, 3.3, fw), max(band(dC2, 3.3, fw), band(dAcc, 3.3, fq.x) * accOn));
    col = mix(col, asph * 1.12, rc);
    col = mix(col, vec3(0.80, 0.66, 0.20), max(band(dC1, 0.1, fw), band(dC2, 0.1, fw)) * near1);
    float rg = band(dR3, 2.8, fw);
    col = mix(col, vec3(0.66, 0.61, 0.50) * (0.92 + 0.12 * vnp(p, 6.0, 72)), rg);
    road = max(road, max(rc, rg));

    // ---- the town where the south road meets the valley road ----
    vec2 tl = q - ${v2(...TOWN)};
    if (max(abs(tl.x), abs(tl.y)) < 900.0) {
      vec2 tg = vec2(0.978 * tl.x - 0.208 * tl.y, 0.208 * tl.x + 0.978 * tl.y), o = vec2(0.978 * SH.x - 0.208 * SH.y, 0.208 * SH.x + 0.978 * SH.y), ff = vec2(fw);
      vec2 ib = floor((tg + 800.0) / 100.0), bl = tg + 800.0 - ib * 100.0; ivec2 ibi = ivec2(ib);
      bool present = ib.x >= 0.0 && ib.y >= 0.0 && ib.x < 16.0 && ib.y < 16.0 && length((ib - 7.5) / vec2(6.2, 5.2)) + 0.3 * hi(ibi, 81) < 1.0;
      if (present) {
        float street = 1.0 - box(bl, vec2(5.0), vec2(95.0), ff);
        bool downtown = abs(ib.x - 7.5) < 1.1 && abs(ib.y - 7.5) < 1.1, park = ibi == ivec2(5, 9), school = ibi == ivec2(10, 5);
        vec3 tc = mix(vec3(0.34, 0.46, 0.25), vec3(0.42, 0.50, 0.29), vnp(p, 12.0, 82));
        if (downtown) {
          tc = vec3(0.50, 0.50, 0.48);
          for (int n = 0; n < 2; n++) { vec2 c = vec2(30.0 + 40.0 * float(n), 46.0 + 8.0 * hi(ibi + n, 83)), e = vec2(14.0, 26.0 + 8.0 * hi(ibi + n, 84));
            tc *= 1.0 - 0.42 * bsh(bl, c, e, 9.0, ff); }
          for (int n = 0; n < 2; n++) { vec2 c = vec2(30.0 + 40.0 * float(n), 46.0 + 8.0 * hi(ibi + n, 83)), e = vec2(14.0, 26.0 + 8.0 * hi(ibi + n, 84));
            tc = mix(tc, mix(vec3(0.44, 0.40, 0.36), vec3(0.60, 0.58, 0.54), hi(ibi + n, 85)), box(bl, c - e, c + e, ff)); }
        } else if (park) {
          tc = vec3(0.33, 0.47, 0.25) * (0.9 + 0.2 * vnp(p, 23.4375, 86));
          tc = mix(tc, vec3(0.20, 0.36, 0.44), disc(bl, vec2(60.0, 40.0), 16.0, fw));
          for (int n = 0; n < 5; n++) tc = mix(tc, vec3(0.15, 0.26, 0.12), disc(bl, vec2(18.0 + 15.0 * float(n), 72.0 + 9.0 * hi(ibi + n, 87)), 6.0, fw));
        } else if (school) {
          tc = vec3(0.38, 0.50, 0.27);
          vec2 tr = bl - vec2(60.0, 50.0); float oval = length(vec2(max(abs(tr.y) - 16.0, 0.0), tr.x)) - 17.0;       // a running track
          tc = mix(tc, vec3(0.62, 0.33, 0.25), band(oval, 3.0, fw));
          tc *= 1.0 - 0.42 * bsh(bl, vec2(22.0, 50.0), vec2(11.0, 30.0), 8.0, ff);
          tc = mix(tc, vec3(0.56, 0.55, 0.52), box(bl, vec2(11.0, 20.0), vec2(33.0, 80.0), ff));
        } else {
          float lx = clamp(floor((bl.x - 5.0) / 18.0), 0.0, 4.0), ly = step(50.0, bl.y);
          ivec2 lid = ibi * 16 + ivec2(int(lx), int(ly));
          vec2 hc = vec2(5.0 + 18.0 * (lx + 0.5), ly < 0.5 ? 22.0 : 78.0), he = vec2(4.5 + 2.0 * hi(lid, 88), 4.0 + 1.5 * hi(lid, 89));
          float has = step(0.14, hi(lid, 90)), tre = step(0.35, hi(lid, 91));
          vec2 tp = vec2(hc.x + (hi(lid, 92) - 0.5) * 8.0, ly < 0.5 ? 41.0 : 59.0); float trr = 3.2 + 2.2 * hi(lid, 93);
          tc *= 1.0 - 0.42 * max(has * bsh(bl, hc, he, 6.0, ff), tre * disc(bl - o * 7.0, tp, trr, fw * 1.5) * 0.9);
          tc = mix(tc, vec3(0.60, 0.60, 0.58), has * band(bl.x - hc.x - he.x + 1.5, 1.5, fw) * step(abs(bl.y - (ly < 0.5 ? 11.0 : 89.0)), 7.0));
          tc = mix(tc, roofCol(hi(lid, 94)), has * box(bl, hc - he, hc + he, ff));
          tc = mix(tc, vec3(0.16, 0.26, 0.12) * (0.85 + 0.3 * vnp(p, 3.0, 95)), tre * disc(bl, tp, trr, fw));
        }
        col = mix(tc, vec3(0.39, 0.39, 0.39), street * (1.0 - 0.0)); flatLit = 0.0; water = 0.0; glint = 0.0;
      }
      // the water tower at the edge of town: its tank's shadow falls well away from its legs
      vec2 wt = tg - vec2(-330.0, 210.0);
      col *= 1.0 - 0.45 * disc(wt - o * 32.0, vec2(0.0), 6.0, fw * 1.5);
      col = mix(col, vec3(0.80, 0.83, 0.86), disc(wt, vec2(0.0), 6.0, fw));
    }

    // ---- the airport ----
    if (abs(q.x) < 2100.0 && q.y > -640.0 && q.y < 420.0) {
      float ax = abs(q.x), az = abs(q.y), u = ${f(RWY.half)} - ax, sgn = q.x < 0.0 ? 1.0 : -1.0, v = q.y * sgn;   // u: metres in from the nearer threshold; v: to the right of a pilot landing at that end
      // mown grass, striped by the mower along the runway
      vec3 grass = vec3(0.35, 0.45, 0.235) * (0.90 + 0.12 * vnp(p, 46.875, 96) + 0.08 * vnp(p, 12.0, 97));
      grass *= 1.0 + 0.07 * (step(0.5, fract(q.y / 18.0)) - 0.5) * (1.0 - smoothstep(2.0, 9.0, fw));
      grass *= 1.0 + 0.16 * (vnp(p, 0.75, 98) - 0.5) * (1.0 - smoothstep(0.04, 0.6, fw)) + 0.10 * (vnp(p, 3.0, 99) - 0.5) * near1;
      float inField = box(q, vec2(-1760.0, -470.0), vec2(1760.0, 190.0), vec2(40.0));
      col = mix(col, grass, inField);
      vec3 pave = vec3(0.50, 0.505, 0.51) * (0.92 + 0.10 * vnp(p, 23.4375, 100) + 0.07 * (vnp(p, 3.0, 111) - 0.5) * near1 + 0.05 * (vnp(p, 0.375, 112) - 0.5) * (1.0 - smoothstep(0.03, 0.4, fw)));
      // shoulders and blast pads, then the runway itself
      float shd = box(q, vec2(-1410.0, -29.5), vec2(1410.0, 29.5), fq);
      vec3 sc = pave * 0.82;
      sc = mix(sc, vec3(0.80, 0.68, 0.16), band(abs(fract((az + u) / 15.0 + 0.5) - 0.5) * 10.6, 0.45, fw) * seg(u, -58.0, -1.0, fq.x) * seg(az, 0.0, 22.5, fq.y) * 0.9);      // chevrons on the blast pads
      col = mix(col, sc, shd);
      float rw = box(q, vec2(-1350.0, -22.5), vec2(1350.0, 22.5), fq);
      vec3 rcol = pave * (1.0 + 0.05 * (1.0 - smoothstep(4.0, 13.0, az)));
      rcol *= 1.0 - 0.22 * band(abs(fract(q.y / 3.75 + 0.5) - 0.5) * 3.75, 0.05, fq.y) * near1;                 // paving lanes
      rcol *= 1.0 - 0.14 * band(abs(fract(q.x / 30.0 + 0.5) - 0.5) * 30.0, 0.06, fq.x) * near1;                 // cross joints
      float rub = smoothstep(90.0, 230.0, u) * (1.0 - smoothstep(520.0, 840.0, u)) * (1.0 - smoothstep(2.5, 10.0, az)) * (0.5 + 0.5 * vn(vec2(q.y * 1.4, q.x * 0.02)));
      rcol *= 1.0 - 0.45 * rub;                                                                               // rubber left by landings
      float m = band(az - 21.9, 0.45, fq.y);                                                                  // side stripes
      { float t = az - 1.75, n = floor(t / 3.5); m = max(m, seg(t - n * 3.5, 0.0, 1.75, fq.y) * step(0.0, t) * step(n, 5.5) * seg(u, 6.0, 51.7, fq.x)); }     // threshold stripes
      if (u > 58.0 && u < 88.0 && az < 9.5) { bool n18 = q.x < 0.0; m = max(m, digit(vec2(v + 8.4, u - 63.7), n18 ? 1 : 3, fq)); m = max(m, digit(vec2(v - 2.3, u - 63.7), n18 ? 8 : 6, fq)); }
      { float u18 = q.x + ${f(RWY.half)}; m = max(m, band(q.y, 0.45, fq.y) * seg(mod(u18 - 94.0, 61.0), 0.0, 36.6, fq.x) * seg(u18, 94.0, ${f(2 * RWY.half - 94)}, fq.x)); }         // centreline
      m = max(m, seg(u, 311.0, 356.7, fq.x) * seg(az, 11.0, 20.1, fq.y));                                      // aiming point
      { const float TU[5] = float[5](152.4, 457.2, 609.6, 762.0, 914.4); const float TN[5] = float[5](3.0, 2.0, 2.0, 1.0, 1.0);          // touchdown zone bars
        for (int i = 0; i < 5; i++) { float su = seg(u, TU[i], TU[i] + 22.9, fq.x); if (su > 0.0) { float t = az - 11.0, n = floor(t / 3.3); m = max(m, su * seg(t - n * 3.3, 0.0, 1.8, fq.y) * step(0.0, t) * step(n, TN[i] - 0.5)); } } }
      rcol = mix(rcol, vec3(0.86, 0.86, 0.84) * (0.92 + 0.08 * vnp(p, 3.0, 113)) * (1.0 - 0.35 * rub), m * 0.93);
      col = mix(col, rcol, rw);
      // the parallel taxiway, its connectors and the apron
      vec3 tax = vec3(0.45, 0.455, 0.46) * (0.93 + 0.1 * vnp(p, 23.4375, 114) + 0.06 * (vnp(p, 3.0, 115) - 0.5) * near1);
      float cdx = min(min(abs(q.x - ${f(CONNECTORS[0])}), abs(q.x - ${f(CONNECTORS[1])})), min(abs(q.x - ${f(CONNECTORS[2])}), abs(q.x - ${f(CONNECTORS[3])})));
      float inConn = seg(q.y, -130.0, -29.5, fq.y);
      float twy = max(box(q, vec2(-1329.0, -139.0), vec2(1329.0, -121.0), fq), band(cdx, 9.0, fq.x) * inConn);
      col = mix(col, tax, twy);
      float apr = box(q, vec2(-520.0, -302.0), vec2(262.0, -139.0), fq);
      vec3 conc = vec3(0.56, 0.55, 0.52) * (0.94 + 0.08 * vnp(p, 23.4375, 116));
      conc *= 1.0 - 0.18 * max(band(abs(fract(q.x / 7.5 + 0.5) - 0.5) * 7.5, 0.05, fq.x), band(abs(fract(q.y / 7.5 + 0.5) - 0.5) * 7.5, 0.05, fq.y)) * near1;
      conc *= 1.0 - 0.25 * smoothstep(0.62, 0.8, vnp(p, 6.0, 117)) * near4;                                    // stains
      col = mix(col, conc, apr);
      vec3 yel = vec3(0.84, 0.69, 0.13);
      float yl = max(band(q.y + 130.0, 0.2, fq.y) * seg(q.x, -1320.0, 1320.0, fq.x), band(cdx, 0.2, fq.x) * seg(q.y, -130.0, -24.0, fq.y));
      yl = max(yl, band(q.y + 178.0, 0.2, fq.y) * seg(q.x, -500.0, 245.0, fq.x));                               // apron taxilane
      // hold lines across each connector, 75 m from the runway centreline: two solid lines, then two dashed ones
      yl = max(yl, step(cdx, 9.0) * max(max(band(q.y + 76.5, 0.15, fq.y), band(q.y + 75.9, 0.15, fq.y)), max(band(q.y + 75.3, 0.15, fq.y), band(q.y + 74.7, 0.15, fq.y)) * step(0.5, fract(q.x / 1.8))));
      // tie-down marks in two rows
      { float xx = mod(q.x + 520.0, 15.0) - 7.5, on = seg(q.x, -500.0, 240.0, fq.x);
        for (int r = 0; r < 2; r++) { float z0 = -218.0 - 42.0 * float(r); yl = max(yl, on * max(seg(xx, -4.5, 4.5, fq.x) * band(q.y - z0, 0.12, fq.y), band(xx, 0.12, fq.x) * seg(q.y, z0 - 6.5, z0, fq.y))); } }
      col = mix(col, yel, yl * 0.92 * max(twy, apr));
      // the car park and its cars
      float lot = box(q, vec2(-255.0, -412.0), vec2(-115.0, -366.0), fq);
      vec3 lc = pave * 1.15;
      { float sx = (q.x + 255.0) / 2.7, row = q.y < -389.0 ? 0.0 : 1.0; vec2 cell = vec2(floor(sx), row);
        lc = mix(lc, vec3(0.82), band(abs(fract(sx + 0.5) - 0.5), 0.03, fq.x / 2.7) * (seg(q.y, -410.0, -404.5, fq.y) + seg(q.y, -373.5, -368.0, fq.y)) * near1);
        float car = step(0.45, hp(cell, 4096.0, 118)); vec2 cc = vec2((cell.x + 0.5) * 2.7 - 255.0, row < 0.5 ? -407.3 : -370.7);
        vec3 paint = mix(mix(vec3(0.75, 0.76, 0.78), vec3(0.12, 0.13, 0.15), step(0.4, hp(cell, 4096.0, 119))), mix(vec3(0.55, 0.12, 0.10), vec3(0.16, 0.26, 0.45), step(0.5, hp(cell, 4096.0, 120))), step(0.7, hp(cell, 4096.0, 119)));
        lc *= 1.0 - 0.4 * car * box(q - SH * 1.4, cc - vec2(0.95, 2.2), cc + vec2(0.95, 2.2), fq * 1.5);
        lc = mix(lc, paint, car * box(q, cc - vec2(0.9, 2.15), cc + vec2(0.9, 2.15), fq)); }
      col = mix(col, lc, lot);
      // the segmented circle around the wind sock
      { vec2 sc2 = q - ${v2(...SOCK)}; float a = atan(sc2.y, sc2.x); col = mix(col, vec3(0.86), band(length(sc2) - 9.0, 0.55, fw) * step(0.3, fract(a * 1.9099)) * inField); }
      // buildings: shadows first, then roofs (the 3D buildings stand on these same rectangles)
      if (q.x > -520.0 && q.x < 280.0 && q.y > -390.0 && q.y < -250.0) {
        float bs = 0.0;
        ${bld((b) => `bs = max(bs, bsh(q, ${v2(b.x, b.z)}, ${v2(b.hx, b.hz)}, ${f(b.h)}, fq));`)}
        ${TANKS.map(([x, z]) => `bs = max(bs, disc(q - SH * 3.0, ${v2(x, z)}, 5.0, fw * 1.5)); bs = max(bs, disc(q - SH * 6.0, ${v2(x, z)}, 5.0, fw * 1.5));`).join(' ')}
        shadow = max(shadow, bs * 0.85);
        ${bld((b) => `col = mix(col, vec3(${b.roof.map(f).join(', ')}), box(q, ${v2(b.x - b.hx, b.z - b.hz)}, ${v2(b.x + b.hx, b.z + b.hz)}, fq));`)}
        ${TANKS.map(([x, z]) => `col = mix(col, vec3(0.82, 0.83, 0.84), disc(q, ${v2(x, z)}, 5.0, fw));`).join(' ')}
      }
      // trees near the airport: the shade under each one and its shadow (the trees themselves are 3D)
      if ((q.y > 215.0 && q.y < 370.0) || (q.y < -420.0 && q.y > -600.0) || (q.x > 1480.0 && q.y < -140.0 && q.y > -360.0) || (q.x < -1540.0 && q.y > 120.0)) {
        ivec2 tc0 = ivec2(floor((q + 4096.0) / ${f(TREE_CELL)})); float ts = 0.0;
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
          ivec2 c = tc0 + ivec2(i, j); vec2 c0 = vec2(c) * ${f(TREE_CELL)} - 4096.0; float dens = 0.0;
          ${TREE_ZONES.map(([a, b, c, d, e]) => `if (c0.x >= ${f(a)} && c0.x < ${f(b)} && c0.y >= ${f(c)} && c0.y < ${f(d)}) dens = ${f(e)};`).join(' ')}
          if (dens == 0.0 || hi(ivec2(c.x / 6, c.y / 6), 102) < 0.28 || hi(c, 101) > dens) continue;
          vec2 tp = c0 + (0.5 + (vec2(hi(c, 103), hi(c, 104)) - 0.5) * 0.7) * ${f(TREE_CELL)}; float r = 3.0 + 2.4 * hi(c, 105), h = 7.0 + 6.0 * hi(c, 106);
          ts = max(ts, max(disc(q, tp, r * 0.85, fw * 1.5), max(disc(q - SH * h * 0.55, tp, r, fw * 1.5 + 0.6), disc(q - SH * h * 0.9, tp, r * 0.8, fw * 1.5 + 1.0))));
        }
        shadow = max(shadow, ts * 0.8);
      }
    }

    // ---- light: the sun on the slope of the land, cloud shadows, the airplanes' shadows ----
    float sh = 0.0;
    for (int i = 0; i < 16; i++) { vec4 c = uSh[i]; if (c.w <= 0.0) continue; float d = length((p - c.xy) / vec2(1.0, 0.82)); sh = max(sh, c.w * (1.0 - smoothstep(c.z * 0.4, c.z, d))); }
    shadow = max(shadow, sh * 0.62);
    if (uShOn.x > 0.0) {
      vec4 sc = uShMat * vec4(vS, 1.0); vec2 uv = sc.xy / sc.w;
      if (uv.x > 0.01 && uv.x < 0.99 && uv.y > 0.01 && uv.y < 0.99) {
        float a = 0.0, b = uShOn.y / 2048.0;
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec4 t = texture2D(uShMap, uv + vec2(float(i), float(j)) * b); a += step(t.r, 0.992); }      // the map is cleared to white (nothing there); anything drawn in it is the airplane
        shadow = max(shadow, uShOn.x * a / 9.0);
      }
    }
    if (uJet.w > 0.0) { vec2 j = p - uJet.xy - SH * uJet.z; float soft = 1.0 + uJet.z * 0.05; shadow = max(shadow, uJet.w * max(box(j, vec2(-19.0, -2.0), vec2(19.0, 2.0), vec2(fw + soft)), max(box(j, vec2(-6.0, -17.0), vec2(1.0, 17.0), vec2(fw + soft)), box(j, vec2(-19.0, -6.0), vec2(-14.0, 6.0), vec2(fw + soft))))); }
    vec3 lin = pow(max(col, 0.0), vec3(2.2));
    float ndl = max(dot(normalize(vN), uSunW), 0.0);
    float relief = mix(clamp(1.0 + 2.4 * (ndl - uSunW.y) / uSunW.y, 0.4, 1.6), 1.0, flatLit);
    lin *= 0.30 + 0.56 * relief * (1.0 - 0.8 * shadow);
    lin += vec3(1.0, 0.96, 0.88) * glint * (1.0 - shadow);
    gl_FragColor = vec4(lin, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    float fogF = 1.0 - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, fogF);
  }
`;

// ---- the sky: haze at the horizon, blue overhead, the sun, cirrus, and two things that are far enough away to be
// painted on it: a mountain range along the western horizon and a band of distant cumulus. uRot turns directions in
// the page's scene into the world frame, so the sky turns with the land when the airplane turns. ----
function buildSky() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uHaze: { value: HAZE.clone() }, uMid: { value: MID.clone() }, uZen: { value: ZENITH.clone() }, uSun: { value: SUN.clone() }, uRot: { value: new THREE.Matrix3() } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = (modelMatrix * vec4(position, 1.0)).xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w; }`,
    fragmentShader: `uniform vec3 uHaze, uMid, uZen, uSun; uniform mat3 uRot; varying vec3 vDir;
      float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
      // noise around the compass: n lobes in a full turn, so it joins up with itself
      float ring(float a, float n, float s){ float x = a / 6.2831853 * n, i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h21(vec2(mod(i, n), s)), h21(vec2(mod(i + 1.0, n), s)), f); }
      void main(){
        vec3 d = normalize(uRot * normalize(vDir)); float y = max(d.y, 0.0);
        vec3 c = mix(uHaze, uMid, smoothstep(0.0, 0.2, y));
        c = mix(c, uZen, pow(smoothstep(0.06, 0.95, y), 0.75));
        float s = max(dot(d, uSun), 0.0);
        c = mix(c, uHaze * 1.06, pow(s, 6.0) * 0.35 * (1.0 - y * 0.5));
        float az = atan(d.z, d.x), el = asin(clamp(d.y, -1.0, 1.0)), fe = max(fwidth(el), 1e-5);
        // high cirrus
        if (d.y > 0.02) {
          vec2 q = d.xz / (d.y + 0.08), r = vec2(q.x * 0.82 - q.y * 0.57, q.x * 0.57 + q.y * 0.82);
          float n = vn(vec2(r.x * 1.1, r.y * 7.0)) * 0.6 + vn(vec2(r.x * 2.6, r.y * 15.0)) * 0.3 + vn(vec2(r.x * 6.0, r.y * 30.0)) * 0.1;
          float ci = smoothstep(0.52, 0.8, n) * smoothstep(0.35, 0.75, vn(r * 0.35 + 3.0)) * smoothstep(0.02, 0.25, d.y) * (1.0 - smoothstep(0.75, 1.0, d.y));
          c = mix(c, vec3(0.97, 0.98, 1.0) * (1.0 + 0.25 * pow(s, 8.0)), ci * 0.45);
        }
        // distant cumulus low on the horizon, all the way round: bright tops, grey-blue bases, paler with distance
        { float base = 0.012 + 0.006 * ring(az, 24.0, 3.0), top = base + (0.012 + 0.05 * pow(ring(az, 40.0, 5.0), 2.0) + 0.02 * ring(az, 150.0, 7.0)) * smoothstep(0.38, 0.62, ring(az, 16.0, 9.0));
          float cu = smoothstep(base - fe, base + fe, el) * (1.0 - smoothstep(top - 0.004 - fe, top + fe, el));
          vec3 cc = mix(vec3(0.74, 0.79, 0.86), vec3(0.98, 0.98, 0.97), smoothstep(base, top, el));
          c = mix(c, mix(uHaze, cc, 0.62), cu * 0.85); }
        // the far range in the west and lower hills round the rest of the horizon, in two layers
        { float west = pow(max(cos(az - 1.5708), 0.0), 1.5);
          float far = (0.004 + 0.036 * west) * (0.45 + 0.4 * ring(az, 46.0, 11.0) + 0.25 * ring(az, 120.0, 13.0) + 0.1 * ring(az, 330.0, 15.0));
          float mf = 1.0 - smoothstep(far - fe, far + fe, el);
          vec3 mc = mix(vec3(0.50, 0.58, 0.70), vec3(0.86, 0.89, 0.94), 0.85 * smoothstep(0.034, 0.05, el) * step(0.6, west + 0.2 * ring(az, 200.0, 17.0)));   // snow on the highest ground
          c = mix(c, mix(uHaze, mc, 0.42), mf * step(0.0, d.y));
          float nearh = (0.003 + 0.016 * west) * (0.4 + 0.6 * ring(az, 70.0, 19.0) + 0.2 * ring(az, 240.0, 21.0));
          float mn = 1.0 - smoothstep(nearh - fe, nearh + fe, el);
          c = mix(c, mix(uHaze, vec3(0.36, 0.45, 0.50), 0.5), mn * step(0.0, d.y)); }
        c += vec3(1.0, 0.92, 0.78) * (pow(s, 900.0) * 6.0 + pow(s, 24.0) * 0.12);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32), mat);
  sky.scale.setScalar(80000); sky.frustumCulled = false; sky.renderOrder = -10;
  return sky;
}

// ---- clouds: cumulus in the world frame, bases 1.9 to 2.4 km above the airport (a kilometre above cruise) ----
function puffTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const r = rng(7), blob = (x, y, rad, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(0.62, `rgba(255,255,255,${a * 0.85})`); gr.addColorStop(0.86, `rgba(255,255,255,${a * 0.3})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); };
  blob(128, 128, 92, 0.75);
  for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, d = 40 + r() * 46; blob(128 + Math.cos(a) * d, 128 + Math.sin(a) * d * 0.9, 18 + r() * 26, 0.55 + r() * 0.35); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const CLOUD_BOX = 40000, CLOUD_BASE = [1900, 2400], MAX_CLOUDS = 40;
function buildClouds() {
  const r = rng(2172), list = [], puffs = [];
  for (let ci = 0; ci < 30; ci++) {
    const width = 420 + r() * 900, height = width * (0.36 + r() * 0.2), n = Math.min(46, 16 + Math.floor(width / 34));
    for (let i = 0; i < n; i++) {
      const rad = width * (0.09 + r() * 0.12), a = r() * Math.PI * 2, d = Math.sqrt(r());
      const x = Math.cos(a) * d * width * 0.45, z = Math.sin(a) * d * width * 0.32, y = rad * 0.55 + r() * Math.max(1, height - rad) * (1 - d * 0.65);
      const len = Math.hypot(x, y - height * 0.4, z) || 1, sun = (x * SUN.x + (y - height * 0.4) * SUN.y + z * SUN.z) / len;
      puffs.push({ ci, x, y, z, size: rad * 2.4, h: Math.min(1, y / height + 0.05), rot: r() * 6.28, lum: 0.84 + 0.14 * (sun * 0.5 + 0.5) + r() * 0.05 });
    }
    for (let i = 0; i < 4; i++) puffs.push({ ci, x: (r() - 0.5) * width * 0.6, y: width * 0.05, z: (r() - 0.5) * width * 0.3, size: width * 0.5, h: 0, rot: 0, lum: 0.95, flat: 0.32 });
    // home position in a 40 km box that follows the airplane; kept clear of the 600 m around the box's seam lines
    list.push({ bx: (r() - 0.5) * CLOUD_BOX, bz: (r() - 0.5) * CLOUD_BOX, y: CLOUD_BASE[0] + r() * (CLOUD_BASE[1] - CLOUD_BASE[0]), width, pos: new THREE.Vector3(), o: 1 });
  }
  const N = puffs.length, geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  const aPuff = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4), aData = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4);
  aPuff.setUsage(THREE.DynamicDrawUsage); aData.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('iPuff', aPuff); geo.setAttribute('iData', aData); geo.instanceCount = N;
  const uClouds = Array.from({ length: MAX_CLOUDS }, () => new THREE.Vector4());
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: true,
    uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), map: { value: puffTexture() }, uClouds: { value: uClouds }, uSun: { value: new THREE.Vector3() } },
    vertexShader: `
      attribute vec4 iPuff; attribute vec4 iData; uniform vec4 uClouds[${MAX_CLOUDS}];
      varying vec2 vUv; varying vec2 vQ; varying vec3 vTo; varying float vH; varying float vO; varying float vLum; varying float vFlat;
      #include <fog_pars_vertex>
      void main(){
        vec4 cl = uClouds[int(iData.x)];
        vec4 wp = modelMatrix * vec4(cl.xyz + iPuff.xyz, 1.0); vTo = wp.xyz - cameraPosition;
        vec4 mvPosition = viewMatrix * wp;
        float c = cos(iData.z), s = sin(iData.z);
        vec2 q = position.xy * vec2(1.0, iData.w < 0.0 ? -iData.w : 1.0);
        mvPosition.xy += (mat2(c, s, -s, c) * q) * iPuff.w * 0.5;
        gl_Position = projectionMatrix * mvPosition;
        vUv = uv; vQ = mat2(c, s, -s, c) * position.xy; vH = fract(iData.y); vLum = floor(iData.y) / 100.0; vO = cl.w; vFlat = iData.w < 0.0 ? 1.0 : 0.0;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      uniform sampler2D map; uniform vec3 uSun;
      varying vec2 vUv; varying vec2 vQ; varying vec3 vTo; varying float vH; varying float vO; varying float vLum; varying float vFlat;
      #include <fog_pars_fragment>
      void main(){
        float a = texture2D(map, vUv).a * vO; if (a < 0.004) discard;
        vec2 q = vQ * 0.85; float q2 = min(dot(q, q), 1.0);
        vec3 n = transpose(mat3(viewMatrix)) * normalize(vec3(q, sqrt(1.0 - q2)));
        n = normalize(mix(n, vec3(0.0, -1.0, 0.0), vFlat * 0.7));
        float lit = clamp(dot(n, uSun) * 0.8 + 0.38, 0.0, 1.0);
        vec3 col = mix(vec3(0.50, 0.56, 0.67), vec3(1.0, 0.98, 0.95) * 1.38, lit);
        col = mix(vec3(0.40, 0.45, 0.56), col, smoothstep(0.02, 0.6, vH));
        col += vec3(0.10, 0.13, 0.18) * (n.y * 0.5 + 0.5);
        float back = pow(max(dot(normalize(vTo), uSun), 0.0), 3.0), edge = smoothstep(0.35, 0.95, q2);
        col += vec3(1.0, 0.96, 0.88) * back * edge * 0.9;
        gl_FragColor = vec4(col * vLum, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 2;
  const order = puffs.map((_, i) => i), dist = new Float32Array(N); let tick = 0;
  // eye, cam: the airplane and the camera in the world frame; sunScene: the sun's direction in the page's scene
  function step(dt, eye, cam, sunScene, shadows) {
    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      c.bx += 4.0 * dt; c.bz += 2.5 * dt;                                // a light wind carries them north-west... slowly
      const x = c.bx + CLOUD_BOX * Math.round((eye.x - c.bx) / CLOUD_BOX), z = c.bz + CLOUD_BOX * Math.round((eye.z - c.bz) / CLOUD_BOX);
      const d = Math.max(Math.abs(x - eye.x), Math.abs(z - eye.z));
      c.pos.set(x, c.y, z); c.o = 1 - THREE.MathUtils.smoothstep(d, 15000, 19400);    // gone before it reaches the seam, so none pops
      uClouds[i].set(x, c.y, z, c.o);
    }
    if ((tick = (tick + 1) % 2) === 0 || dt === 0) {
      for (let i = 0; i < N; i++) { const p = puffs[i], c = list[p.ci].pos; dist[i] = (c.x + p.x - cam.x) ** 2 + (c.y + p.y - cam.y) ** 2 + (c.z + p.z - cam.z) ** 2; }
      order.sort((a, b) => dist[b] - dist[a]);
      for (let k = 0; k < N; k++) { const p = puffs[order[k]]; aPuff.setXYZW(k, p.x, p.y, p.z, p.size); aData.setXYZW(k, p.ci, Math.floor(p.lum * 100) + p.h * 0.999, p.rot, p.flat ? -p.flat : 1); }
      aPuff.needsUpdate = aData.needsUpdate = true;
    }
    mat.uniforms.uSun.value.copy(sunScene);
    // the shadows of the 16 nearest clouds, cast along the sun line onto the land
    const near = list.filter((c) => c.o > 0).sort((a, b) => (a.pos.x - eye.x) ** 2 + (a.pos.z - eye.z) ** 2 - (b.pos.x - eye.x) ** 2 - (b.pos.z - eye.z) ** 2).slice(0, 16);
    for (let i = 0; i < 16; i++) { const c = near[i]; if (!c) { shadows[i].set(0, 0, 0, 0); continue; } const lift = c.y + c.width * 0.2; shadows[i].set(c.pos.x + SHADOW[0] * lift, c.pos.z + SHADOW[1] * lift, c.width * 0.62, 0.9 * c.o); }
  }
  return { mesh, step, list, minBase: CLOUD_BASE[0] };
}

// ---- the airport in 3D: buildings, the wind sock, runway lights, parked airplanes and trees (all inside the level area) ----
function buildAirport() {
  const g = new THREE.Group(); g.name = 'airport';
  const lam = (color, o = {}) => new THREE.MeshLambertMaterial({ color, ...o });
  const wall = lam('#C9CED2'), wall2 = lam('#B7C3CC'), door = lam('#8C979F'), roofM = lam('#AEB6BC'), glass = lam('#2E3E4C'), white = lam('#EEF0F1'), dark = lam('#3B4248'), beige = lam('#CFC6B4');
  const add = (m, x, y, z) => { m.position.set(x, y, z); g.add(m); return m; };
  for (const b of BUILDINGS) {
    const w = b.hx * 2, d = b.hz * 2, rc = new THREE.Color(...b.roof).convertSRGBToLinear();
    if (b.kind === 'hangar') {
      const eave = b.h * 0.78; add(new THREE.Mesh(new THREE.BoxGeometry(w, eave, d), b.h > 9 ? wall2 : wall), b.x, eave / 2, b.z);
      // a shallow gable roof with its ridge along z, and a wide door on the apron side (+z)
      const s = new THREE.Shape(); s.moveTo(-b.hx - 0.4, 0); s.lineTo(0, b.h - eave); s.lineTo(b.hx + 0.4, 0); s.closePath();
      const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d + 0.8, bevelEnabled: false }), new THREE.MeshLambertMaterial({ color: rc })); add(roof, b.x, eave, b.z - b.hz - 0.4);
      add(new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, eave * 0.86, 0.3), door), b.x, eave * 0.43, b.z + b.hz + 0.1);
    } else if (b.kind === 'terminal') {
      add(new THREE.Mesh(new THREE.BoxGeometry(w, b.h, d), beige), b.x, b.h / 2, b.z);
      add(new THREE.Mesh(new THREE.BoxGeometry(w * 0.94, b.h * 0.42, 0.3), glass), b.x, b.h * 0.5, b.z + b.hz + 0.1);
      add(new THREE.Mesh(new THREE.BoxGeometry(w + 1.2, 0.5, d + 1.2), dark), b.x, b.h + 0.25, b.z);
    } else if (b.kind === 'tower') {
      add(new THREE.Mesh(new THREE.BoxGeometry(w * 0.7, b.h - 4, d * 0.7), white), b.x, (b.h - 4) / 2, b.z);
      add(new THREE.Mesh(new THREE.CylinderGeometry(5.2, 4.2, 3.2, 8), glass), b.x, b.h - 2.4, b.z);
      add(new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 0.5, 8), white), b.x, b.h - 0.55, b.z);
    } else {
      add(new THREE.Mesh(new THREE.BoxGeometry(w, b.h, d), wall), b.x, b.h / 2, b.z);
      add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.35, d + 0.6), roofM), b.x, b.h + 0.17, b.z);
      for (let i = 0; i < 8; i++) add(new THREE.Mesh(new THREE.BoxGeometry(w / 8 - 1.2, b.h * 0.8, 0.25), door), b.x - b.hx + (i + 0.5) * (w / 8), b.h * 0.4, b.z + (b.z > -330 ? b.hz : -b.hz) * 1.01);
    }
  }
  for (const [x, z] of TANKS) add(new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 6, 20), white), x, 3, z);
  // the rotating beacon on its mast
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.4, 17, 6), dark), -300, 8.5, -352); add(new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 1.4), white), -300, 17.5, -352);
  // the wind sock: a mast and a tapered orange sleeve that swings to point downwind
  const sock = new THREE.Group(); sock.position.set(SOCK[0], 0, SOCK[1]); g.add(sock);
  sock.add(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 6.5, 8), white).translateY(3.25));
  const sleeve = new THREE.Group(); sleeve.position.y = 6.3; sock.add(sleeve);
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.5, 3.6, 12, 1, true), new THREE.MeshLambertMaterial({ color: '#E8641B', side: THREE.DoubleSide })); cone.rotation.z = Math.PI / 2; cone.position.x = 1.8; sleeve.add(cone);
  // runway edge lights every 60 m, threshold lights at each end, and blue taxiway lights (small boxes on short stems)
  const lights = []; const edge = 22.5 + 3;
  for (let x = -RWY.half; x <= RWY.half + 1; x += 60) lights.push([x, edge, '#F4F1E4'], [x, -edge, '#F4F1E4']);
  for (let z = -21; z <= 21; z += 3) lights.push([-RWY.half - 2, z, '#3DDC6A'], [RWY.half + 2, z, '#E8352A']);
  for (let x = -1320; x <= 1320; x += 60) lights.push([x, -119, '#3A6FE0'], [x, -141, '#3A6FE0']);
  const lm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.62, 0.34), new THREE.MeshBasicMaterial({ color: '#FFFFFF', fog: true }), lights.length), dummy = new THREE.Object3D(), col = new THREE.Color();
  lights.forEach(([x, z, c], i) => { dummy.position.set(x, 0.31, z); dummy.updateMatrix(); lm.setMatrixAt(i, dummy.matrix); lm.setColorAt(i, col.set(c)); }); lm.frustumCulled = false; g.add(lm);
  // the PAPI beside the aiming point of runway 18: four boxes, two white and two red (on the path)
  [0, 1, 2, 3].forEach((i) => add(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.9), new THREE.MeshBasicMaterial({ color: i < 2 ? '#FFFFFF' : '#E8352A' })), -RWY.half + 330, 0.45, -(22.5 + 15 + i * 9)));
  // parked airplanes on the tie-downs: a body, a wing, a tail
  const pr = rng(31);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 49; i++) {
    if (pr() > 0.2) continue;
    const x = -520 + 7.5 + i * 15, z = -218 - 42 * r - 2.2, a = new THREE.Group(), body = lam(['#F2F3F4', '#E9E4D6', '#DDE6EE'][Math.floor(pr() * 3)]), trim = lam(['#B3261E', '#1D5FA8', '#2F6B3F', '#3A444B'][Math.floor(pr() * 4)]);
    a.add(new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.25, 5.6), body).translateY(1.45).translateZ(-0.4));
    a.add(new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.16, 1.5), body).translateY(2.15).translateZ(0.5));
    a.add(new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.1, 0.9), body).translateY(1.6).translateZ(-3.4));
    a.add(new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.5, 1.1), trim).translateY(2.3).translateZ(-3.4));
    a.add(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.3, 1.2), trim).translateY(1.5).translateZ(2.4));
    a.position.set(x, 0, z); g.add(a);
  }
  // trees: a crown and a trunk each, on the spots where the land shader paints their shadows
  const trees = []; for (const [a, b, c, d] of TREE_ZONES) for (let cx = Math.floor((a + 4096) / TREE_CELL); cx <= Math.floor((b + 4096) / TREE_CELL); cx++) for (let cz = Math.floor((c + 4096) / TREE_CELL); cz <= Math.floor((d + 4096) / TREE_CELL); cz++) { const t = treeAt(cx, cz); if (t) trees.push(t); }
  const crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: '#FFFFFF', flatShading: true }), trees.length), trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.25, 0.35, 1, 5), lam('#5A4A3A'), trees.length);
  const tr = rng(77);
  trees.forEach((t, i) => {
    dummy.position.set(t.x, t.h * 0.62, t.z); dummy.scale.set(t.r, t.h * 0.42, t.r); dummy.rotation.set(0, tr() * 6.28, 0); dummy.updateMatrix(); crown.setMatrixAt(i, dummy.matrix);
    crown.setColorAt(i, col.setRGB(0.10 + tr() * 0.06, 0.20 + tr() * 0.10, 0.07 + tr() * 0.04));
    dummy.position.set(t.x, t.h * 0.2, t.z); dummy.scale.set(1, t.h * 0.4, 1); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); trunk.setMatrixAt(i, dummy.matrix);
  });
  dummy.scale.set(1, 1, 1); crown.frustumCulled = trunk.frustumCulled = false; g.add(crown, trunk);
  return { group: g, sleeve, trees: trees.length };
}

// ---- the whole world ----
export function buildWorld() {
  const group = new THREE.Group(); group.name = 'world';
  // the land: a 200 m grid 60 km across that follows the airplane in whole steps (so its points never slide over the
  // hills), with a level skirt out to the limit of sight
  const inner = []; for (let i = -150; i <= 150; i++) inner.push(i * 200);
  const skirt = [400, 900, 1900, 4000, 9000, 20000, 45000], axis = [...skirt.map((s) => -30000 - s).reverse(), ...inner, ...skirt.map((s) => 30000 + s)], n = axis.length;
  const pos = new Float32Array(n * n * 3), idx = new Uint32Array((n - 1) * (n - 1) * 6);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = (j * n + i) * 3; pos[k] = axis[i]; pos[k + 1] = 0; pos[k + 2] = axis[j]; }
  for (let j = 0, k = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, b = a + 1, c = a + n, d = c + 1; idx[k++] = a; idx[k++] = c; idx[k++] = b; idx[k++] = b; idx[k++] = c; idx[k++] = d; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(new THREE.BufferAttribute(idx, 1));
  const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.needsUpdate = true;
  const uniforms = {
    ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
    uSnap: { value: new THREE.Vector2() }, uSunW: { value: SUN.clone() }, uCamW: { value: new THREE.Vector3() }, uTime: { value: 0 },
    uSh: { value: Array.from({ length: 16 }, () => new THREE.Vector4()) }, uShMap: { value: white }, uShMat: { value: new THREE.Matrix4() }, uShOn: { value: new THREE.Vector2(0, 1) }, uJet: { value: new THREE.Vector4(0, 0, 0, 0) },
  };
  const land = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms, vertexShader: LAND_VERT, fragmentShader: LAND_FRAG, fog: true }));
  land.frustumCulled = false; land.name = 'land'; group.add(land);
  const airport = buildAirport(); group.add(airport.group);
  const clouds = buildClouds(); group.add(clouds.mesh);
  const sky = buildSky();
  const sunScene = new THREE.Vector3(), eye = new THREE.Vector3(), camW = new THREE.Vector3(), m4 = new THREE.Matrix4();
  const state = { x: 0, z: 0, alt: 900, hdg: 0 };
  // x, z: where the airplane is in the world (metres); alt: its height above the airport; hdg: its track, radians, turned
  // to the right from south; camScene: the camera in the page's scene (airplane at the origin, nose along +x)
  function update(dt, s, camScene, time) {
    Object.assign(state, s);
    group.rotation.y = s.hdg; eye.set(s.x, s.alt, s.z);
    group.position.copy(eye).applyAxisAngle(Y, s.hdg).negate();
    const sx = Math.round(s.x / 200) * 200, sz = Math.round(s.z / 200) * 200;
    land.position.set(sx, 0, sz); uniforms.uSnap.value.set(sx, sz);
    sunScene.copy(SUN).applyAxisAngle(Y, s.hdg);
    camW.copy(camScene).applyAxisAngle(Y, -s.hdg).add(eye); uniforms.uCamW.value.copy(camW); uniforms.uTime.value = time;
    clouds.step(dt, eye, camW, sunScene, uniforms.uSh.value);
    sky.position.copy(camScene); sky.material.uniforms.uRot.value.setFromMatrix4(m4.makeRotationY(-s.hdg));
    group.updateMatrixWorld(true);
  }
  // the wind sock points downwind: from = the direction the wind comes from in the world frame (radians from +x toward +z), kt = speed
  function wind(from, kt) { airport.sleeve.rotation.y = -(from + Math.PI); airport.sleeve.rotation.z = -Math.max(0.08, 1.25 - kt * 0.11); }
  wind(Math.PI * 0.5, 4);
  return { group, sky, land, uniforms, clouds, airport, update, wind, sunScene, state, toWorld: (v) => v.clone().applyAxisAngle(Y, -state.hdg).add(eye), toScene: (v) => v.clone().sub(eye).applyAxisAngle(Y, state.hdg) };
}
export const wrap = (v) => ((((v + HALF) % L) + L) % L) - HALF;
// a second copy of the sky, for the reflections on the airplane's paint and glass
export function envSky() { return buildSky(); }
