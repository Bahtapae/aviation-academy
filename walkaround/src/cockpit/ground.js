// Farmland seen from about 2,000 ft, painted procedurally so it never repeats and never runs out. The airplane stays
// put; uOff slides the land backward underneath it.
//   Near: section-line roads (gravel and paved, with ditches), field edges and windbreaks, crop and harvest patterns,
//         farmsteads (yard, gravel apron, roofs and their shadows), backyard trees in town.
//   Middle: small railroad towns on a street grid with grain elevators and water towers, a divided highway,
//         wooded creeks, woodlots and centre-pivot circles.
//   Far: detail averages out to the field colours and fades into the haze.
// Discrete features use the exact integer hash in layout.js, so the 3D scenery (scenery.js) stands exactly on them.
import * as THREE from 'three';
import { GLSL_HASH, FARM, ELEVATOR, TOWER, S, Q, QQ, COS, SIN } from './layout.js';
import { SUN_DIR } from './sky.js';

const f = (n) => (Number.isInteger(n) ? n.toFixed(1) : String(n));
const v2 = (a, b) => `vec2(${f(a)}, ${f(b)})`;
const rect4 = (r) => `${v2(r[0], r[1])}, ${v2(r[2], r[3])}`;

// shadow direction on the land: metres of shadow per metre of height, in land coordinates
const sw = [-SUN_DIR.x / SUN_DIR.y, -SUN_DIR.z / SUN_DIR.y];
export const SHADOW_DIR = [COS * sw[0] - SIN * sw[1], SIN * sw[0] + COS * sw[1]];

// clearings: up to four [x, z, radius] circles (world metres) kept as plain mown grass, for airfields
export function buildGround(heightAGL, startOffset = [0, 0], { clearings = [] } = {}) {
  const uniforms = { uClear: { value: Array.from({ length: 4 }, (_, i) => new THREE.Vector3(...(clearings[i] || [0, 0, 0]))) }, uOff: { value: new THREE.Vector2(...startOffset) }, uSh: { value: Array.from({ length: 24 }, () => new THREE.Vector4()) }, uStorm: { value: 0 }, uStormDir: { value: new THREE.Vector3(1, 0, 0) } };
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = 'varying vec3 vW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW; uniform vec2 uOff; uniform vec3 uClear[4]; uniform vec4 uSh[24]; uniform float uStorm; uniform vec3 uStormDir;
      const vec2 SH = ${v2(...SHADOW_DIR.map((n) => +n.toFixed(4)))};
      float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
      ${GLSL_HASH}
      vec3 crop(float k){
        vec3 c = vec3(0.40, 0.50, 0.27);                    // soybeans / corn, mid green
        c = mix(c, vec3(0.56, 0.60, 0.36), step(0.28, k));   // young crop, light green
        c = mix(c, vec3(0.74, 0.67, 0.47), step(0.48, k));   // ripe wheat, tan
        c = mix(c, vec3(0.53, 0.44, 0.33), step(0.64, k));   // ploughed, brown
        c = mix(c, vec3(0.33, 0.43, 0.25), step(0.78, k));   // pasture, dark green
        c = mix(c, vec3(0.68, 0.64, 0.52), step(0.90, k));   // stubble, pale
        return c; }
      float line(float dist, float halfw, float fw){ return (1.0 - smoothstep(halfw - fw * 0.5, halfw + fw * 0.5, dist)) * min(1.0, 2.0 * halfw / max(fw, 1e-3)); }
      float rect(vec2 q, vec2 c, vec2 e, float fw){ vec2 d = abs(q - c) - e; return 1.0 - smoothstep(-fw * 0.5, fw * 0.5, max(d.x, d.y)); }
      float disc(vec2 q, vec2 c, float r, float fw){ return 1.0 - smoothstep(r - fw * 0.5, r + fw * 0.5, length(q - c)); }
      // a building's shadow: its footprint swept away from the sun by its height
      float rshadow(vec2 q, vec2 c, vec2 e, vec2 o, float fw){ float s = 0.0; for (int i = 1; i <= 4; i++) s = max(s, rect(q - o * (float(i) / 4.0), c, e, fw * 1.5)); return s; }
      float dshadow(vec2 q, vec2 c, float r, vec2 o, float fw){ float s = 0.0; for (int i = 1; i <= 4; i++) s = max(s, disc(q - o * (float(i) / 4.0), c, r, fw * 1.5)); return s; }
      vec3 roofCol(float k){ vec3 c = vec3(0.30, 0.30, 0.32); c = mix(c, vec3(0.40, 0.29, 0.22), step(0.3, k)); c = mix(c, vec3(0.58, 0.58, 0.57), step(0.55, k)); c = mix(c, vec3(0.50, 0.24, 0.19), step(0.75, k)); c = mix(c, vec3(0.20, 0.21, 0.23), step(0.9, k)); return c; }
    `).replace('#include <color_fragment>', `#include <color_fragment>
      {
        vec2 w = vW.xz + uOff;
        vec2 p = vec2(${f(COS)} * w.x - ${f(SIN)} * w.y, ${f(SIN)} * w.x + ${f(COS)} * w.y);
        float fw = length(fwidth(p));
        const float S = ${f(S)}, Q = ${f(Q)}, QQ = ${f(QQ)};
        float nearDetail = 1.0 - smoothstep(1.5, 6.0, fw);       // fine detail only where it is big enough to see
        ivec2 sec = ivec2(floor(p / S)), quad = ivec2(floor(p / Q)), qq = ivec2(floor(p / QQ));
        bool town = (sec.x + 600000) % 6 == 2 && (sec.y + 600000) % 5 == 1;
        vec2 ls = p - vec2(sec) * S;

        // ---- fields ----
        float m = h21(vec2(quad) + 7.1);
        vec2 fid = m < 0.35 ? vec2(quad) : (m < 0.55 ? vec2(quad.x, qq.y) : vec2(qq));
        float k = h21(fid * 1.37 + 3.3);
        vec3 col = crop(k);
        col *= 0.84 + 0.2 * vn(p / 160.0 + fid * 3.1) + 0.1 * vn(p / 37.0);          // soil and moisture patches
        float rowAxis = step(0.5, h21(fid + 11.0)), rowc = mix(p.y, p.x, rowAxis);
        col *= 1.0 + sin(rowc * 0.85) * 0.05 * (1.0 - smoothstep(0.6, 2.0, fw)) * step(k, 0.80);   // crop rows up close
        col *= 1.0 + (step(0.5, fract(rowc / 26.0)) - 0.5) * 0.07 * step(0.48, k) * step(k, 0.64) * nearDetail;  // harvest swaths in the wheat
        // streaks along the planting direction and small soil patches: the texture a field has from 2,000 ft
        float across = mix(p.x, p.y, rowAxis);
        col *= 1.0 + ((vn(vec2(across / 3.5, rowc / 70.0) + fid * 5.0) - 0.5) * 0.12 + (vn(p / 5.0) - 0.5) * 0.08) * nearDetail;
        // centre-pivot irrigation circles in some quarter sections
        float piv = step(0.88, h21(vec2(quad) + 19.0));
        float dc = length(p - (vec2(quad) + 0.5) * Q);
        float inC = 1.0 - smoothstep(Q * 0.47 - fw, Q * 0.47 + fw, dc);
        vec3 pc = mix(crop(0.6 + 0.3 * h21(vec2(quad) + 4.0)), mix(vec3(0.40, 0.52, 0.28), vec3(0.52, 0.58, 0.34), step(0.5, h21(vec2(quad) + 3.0))) * (0.9 + 0.2 * vn(p / 60.0)), inC);
        pc *= 1.0 - 0.06 * inC * line(abs(fract(dc / 55.0) - 0.5) * 55.0, 1.2, fw) * nearDetail;              // wheel tracks of the pivot
        col = mix(col, pc, piv * (town ? 0.0 : 1.0));
        // field edges: grass strips and fence lines
        vec2 g4 = abs(p - floor(p / QQ + 0.5) * QQ);
        col = mix(col, vec3(0.30, 0.40, 0.20), line(min(g4.x, g4.y), 2.5, fw) * 0.6);
        // woodlots: a few 40-acre cells of woods, crowns mottled light and dark
        if (!town && hi(qq, 9) > 0.95) {
          vec2 lq = p - vec2(qq) * QQ; float edge = min(min(lq.x, QQ - lq.x), min(lq.y, QQ - lq.y));
          float wood = smoothstep(2.0, 8.0, edge + vn(p / 23.0) * 10.0 - 5.0);
          vec3 canopy = mix(vec3(0.15, 0.25, 0.11), vec3(0.26, 0.36, 0.16), vn(p / 7.0)) * (0.85 + 0.3 * vn(p / 31.0));
          col = mix(col, canopy, wood);
        }
        // windbreaks: tree rows along some field edges, with their shadows
        {
          int i = int(floor(p.x / QQ + 0.5)), j = int(floor(p.y / QQ)), i2 = int(floor(p.x / QQ)), j2 = int(floor(p.y / QQ + 0.5));
          float rowV = ((i + 400000) % 4 != 0 && hi(ivec2(i, j), 21) > 0.88) ? 1.0 : 0.0;
          float rowH = ((j2 + 400000) % 4 != 0 && hi(ivec2(i2, j2), 22) > 0.88) ? 1.0 : 0.0;
          float xv = p.x - (float(i) * QQ + 6.0), yh = p.y - (float(j2) * QQ + 6.0);
          float tv = rowV * line(abs(xv), 4.5, fw), th = rowH * line(abs(yh), 4.5, fw);
          float sv = rowV * line(abs(xv - SH.x * 5.0), 5.0 + abs(SH.x) * 4.0, fw), shh = rowH * line(abs(yh - SH.y * 5.0), 5.0 + abs(SH.y) * 4.0, fw);
          col *= 1.0 - 0.35 * max(sv, shh) * (town ? 0.0 : 1.0);
          col = mix(col, vec3(0.16, 0.26, 0.12) * (0.8 + 0.4 * vn(p / 6.0)), max(tv, th) * (town ? 0.0 : 1.0));
        }

        // ---- a winding creek every 9.6 km, lined with trees ----
        float f = 900.0 * sin(p.x / 2300.0 + 1.3) + 380.0 * sin(p.x / 760.0 + 0.4);
        float dr = abs(mod(p.y - f + 4800.0, 9600.0) - 4800.0);
        col = mix(col, vec3(0.18, 0.28, 0.14) * (0.8 + 0.4 * vn(p / 9.0)), line(dr, 34.0, fw) * (0.6 + 0.4 * vn(p / 22.0)));
        col = mix(col, vec3(0.28, 0.36, 0.40), line(dr, 7.0, fw));

        // ---- farmsteads ----
        if (!town && hi(sec, 1) > 0.45) {
          vec2 fc = vec2(70.0 + 190.0 * hi(sec, 2), 40.0 + 120.0 * hi(sec, 3));
          vec2 fl = vec2(hi(sec, 4) > 0.5 ? 1.0 : -1.0, hi(sec, 5) > 0.5 ? 1.0 : -1.0);
          vec2 q = (ls - fc) * fl, o = SH * fl;
          col = mix(col, vec3(0.63, 0.61, 0.55), line(abs(ls.x - fc.x - 6.0 * fl.x), 2.5, fw) * step(ls.y, fc.y));   // drive out to the road
          if (max(abs(q.x), abs(q.y)) < 140.0) {      // the yard, its buildings, trees and their shadows all lie within 140 m
          col = mix(col, vec3(0.38, 0.50, 0.27) * (0.9 + 0.2 * vn(p / 9.0)), rect(q, ${rect4(FARM.yard)}, fw));
          col = mix(col, vec3(0.63, 0.61, 0.55), rect(q, ${rect4(FARM.gravel)}, fw) * 0.85);
          // shelterbelt along the north and west sides of the yard, and its shadow
          float belt = max(rect(q, ${rect4(FARM.beltN)}, fw), rect(q, ${rect4(FARM.beltW)}, fw));
          float beltSh = max(rshadow(q, ${rect4(FARM.beltN)}, o * 9.0, fw), rshadow(q, ${rect4(FARM.beltW)}, o * 9.0, fw));
          col *= 1.0 - 0.4 * beltSh;
          col = mix(col, vec3(0.14, 0.24, 0.11) * (0.8 + 0.4 * vn(p / 5.0)), belt);
          // building shadows first, then the roofs (seen from straight above, they are what you see from far away)
          float bs = rshadow(q, ${v2(FARM.house[0], FARM.house[1])}, ${v2(FARM.house[2], FARM.house[3])}, o * ${f(FARM.house[4] + 2)}, fw);
          bs = max(bs, rshadow(q, ${v2(FARM.barn[0], FARM.barn[1])}, ${v2(FARM.barn[2], FARM.barn[3])}, o * ${f(FARM.barn[4] + 3)}, fw));
          bs = max(bs, rshadow(q, ${v2(FARM.shed[0], FARM.shed[1])}, ${v2(FARM.shed[2], FARM.shed[3])}, o * ${f(FARM.shed[4] + 1)}, fw));
          int nb = 2 + int(hi(sec, 6) * 2.99);
          for (int b = 0; b < 4; b++) if (b < nb) bs = max(bs, dshadow(q, vec2(${f(FARM.bins.x0)} + ${f(FARM.bins.step)} * float(b), ${f(FARM.bins.y)}), ${f(FARM.bins.r)}, o * ${f(FARM.bins.h + 1.5)}, fw));
          col *= 1.0 - 0.45 * bs;
          col = mix(col, roofCol(hi(sec, 7) * 0.55), rect(q, ${v2(FARM.house[0], FARM.house[1])}, ${v2(FARM.house[2], FARM.house[3])}, fw));
          col = mix(col, hi(sec, 8) > 0.45 ? vec3(0.42, 0.16, 0.13) : vec3(0.66, 0.68, 0.70), rect(q, ${v2(FARM.barn[0], FARM.barn[1])}, ${v2(FARM.barn[2], FARM.barn[3])}, fw));
          col = mix(col, vec3(0.70, 0.72, 0.74), rect(q, ${v2(FARM.shed[0], FARM.shed[1])}, ${v2(FARM.shed[2], FARM.shed[3])}, fw));
          for (int b = 0; b < 4; b++) if (b < nb) col = mix(col, vec3(0.78, 0.80, 0.82), disc(q, vec2(${f(FARM.bins.x0)} + ${f(FARM.bins.step)} * float(b), ${f(FARM.bins.y)}), ${f(FARM.bins.r)}, fw));
          }
        }

        // ---- towns: a street grid with houses, backyard trees, a downtown, a grain elevator and a water tower ----
        if (town) {
          vec2 tl = p - (vec2(sec) + 0.5) * S;
          if (max(abs(tl.x), abs(tl.y)) < 440.0) {
            ivec2 ib = ivec2(floor((tl + 440.0) / 110.0)); vec2 bl = tl + 440.0 - vec2(ib) * 110.0;
            vec2 bd = (vec2(ib) - 3.5) / vec2(4.0, 3.6);
            bool present = length(bd) + 0.35 * hi(sec * 8 + ib, 11) < 1.05;
            if (present) {
              float street = 1.0 - min(rect(bl, vec2(55.0), vec2(48.0), fw), 1.0);
              bool downtown = (ib.x == 3 || ib.x == 4) && (ib.y == 3 || ib.y == 4);
              vec3 lawn = mix(vec3(0.36, 0.48, 0.26), vec3(0.44, 0.52, 0.30), vn(p / 12.0));
              vec3 tc = downtown ? vec3(0.52, 0.52, 0.50) : lawn;
              float shade = 0.0, trees = 0.0;
              if (downtown) {
                shade = rshadow(bl, vec2(55.0, 30.0), vec2(42.0, 14.0), SH * 9.0, fw);
                tc *= 1.0 - 0.4 * shade;
                tc = mix(tc, mix(vec3(0.44, 0.40, 0.36), vec3(0.56, 0.54, 0.50), vn(vec2(ib) * 3.0 + floor(bl.x / 12.0))), rect(bl, vec2(55.0, 30.0), vec2(42.0, 14.0), fw));
              } else {
                int lx = int(clamp(floor((bl.x - 7.0) / 19.2), 0.0, 4.0)), ly = bl.y < 55.0 ? 0 : 1;
                ivec2 lid = ivec2(sec.x * 64 + ib.x * 5 + lx, sec.y * 64 + ib.y * 2 + ly);
                // check this lot and its neighbours, so shadows and tree crowns can spill over lot lines
                for (int dx = -1; dx <= 1; dx++) {
                  int nx = lx + dx; if (nx < 0 || nx > 4) continue;
                  ivec2 nid = ivec2(sec.x * 64 + ib.x * 5 + nx, lid.y);
                  float cx = 7.0 + 19.2 * (float(nx) + 0.5), cy = ly == 0 ? 21.5 : 88.5;
                  if (hi(nid, 12) > 0.12) {
                    vec2 he = vec2(4.5 + 2.0 * hi(nid, 13), 4.0 + 1.5 * hi(nid, 14));
                    shade = max(shade, rshadow(bl, vec2(cx, cy), he, SH * 7.0, fw));
                  }
                  if (hi(nid, 16) > 0.35) {
                    vec2 tp = vec2(cx + (hi(nid, 17) - 0.5) * 8.0, ly == 0 ? 42.0 : 68.0); float tr = 3.5 + 2.5 * hi(nid, 18);
                    shade = max(shade, dshadow(bl, tp, tr * 0.9, SH * 9.0, fw) * 0.8);
                    trees = max(trees, disc(bl, tp, tr, fw) * (0.75 + 0.25 * vn(p / 3.0)));
                  }
                }
                tc *= 1.0 - 0.42 * shade;
                if (hi(lid, 12) > 0.12) {
                  float cx = 7.0 + 19.2 * (float(lx) + 0.5), cy = ly == 0 ? 21.5 : 88.5;
                  vec2 he = vec2(4.5 + 2.0 * hi(lid, 13), 4.0 + 1.5 * hi(lid, 14));
                  tc = mix(tc, vec3(0.60, 0.60, 0.58), line(abs(bl.x - cx - he.x + 1.5), 1.6, fw) * step(abs(bl.y - (ly == 0 ? 12.0 : 98.0)), 6.0));  // driveway
                  tc = mix(tc, roofCol(hi(lid, 15)), rect(bl, vec2(cx, cy), he, fw));
                }
                tc = mix(tc, vec3(0.16, 0.26, 0.12) * (0.85 + 0.3 * vn(p / 2.5)), trees);
              }
              col = mix(tc, vec3(0.40, 0.40, 0.39), street);
            }
            // the grain elevator by the tracks and the water tower (their tank's shadow falls well away from the legs)
            vec2 el = tl - vec2(${f(ELEVATOR.x)}, ${f(ELEVATOR.y)});
            float es = rshadow(el, vec2(0.0), vec2(${f(ELEVATOR.step * 2 + ELEVATOR.r)}, ${f(ELEVATOR.r)}), SH * ${f(ELEVATOR.h)}, fw);
            es = max(es, rshadow(el, vec2(${f(ELEVATOR.step * 2 + 6)}, 2.0), vec2(${f(ELEVATOR.head[0] / 2)}, ${f(ELEVATOR.head[1] / 2)}), SH * ${f(ELEVATOR.head[2])}, fw));
            col *= 1.0 - 0.45 * es;
            for (int b = 0; b < ${ELEVATOR.n}; b++) col = mix(col, vec3(0.80, 0.80, 0.78), disc(el, vec2(${f(-ELEVATOR.step * 1.5)} + ${f(ELEVATOR.step)} * float(b), 0.0), ${f(ELEVATOR.r)}, fw));
            col = mix(col, vec3(0.74, 0.74, 0.72), rect(el, vec2(${f(ELEVATOR.step * 2 + 6)}, 2.0), vec2(${f(ELEVATOR.head[0] / 2)}, ${f(ELEVATOR.head[1] / 2)}), fw));
            vec2 wt = tl - vec2(${f(TOWER.x)}, ${f(TOWER.y)});
            col *= 1.0 - 0.45 * disc(wt - SH * ${f(TOWER.h + TOWER.r)}, vec2(0.0), ${f(TOWER.r)}, fw * 1.5);
            col = mix(col, vec3(0.70, 0.74, 0.78), disc(wt, vec2(0.0), 2.2, fw));
          }
        }

        // ---- railroad: a ballast line through the towns, across the whole country ----
        if ((sec.y + 600000) % 5 == 1) {
          float ry = abs(p.y - (float(sec.y) + 0.5) * S);
          col = mix(col, vec3(0.36, 0.44, 0.25), line(ry, 16.0, fw) * 0.5);
          col = mix(col, vec3(0.42, 0.38, 0.33), line(ry, 3.2, fw));
          col = mix(col, vec3(0.22, 0.20, 0.18), line(abs(ry - 0.75), 0.12, fw) * nearDetail);
        }
        // ---- roads on most section lines: gravel or paved, with grassy ditches; a divided highway every 9 miles ----
        vec2 gs = abs(p - floor(p / S + 0.5) * S);
        ivec2 li = ivec2(floor(p / S + 0.5));
        float hx = hi(ivec2(li.x, 7), 23) > 0.18 ? 1.0 : 0.0, hz = hi(ivec2(7, li.y), 24) > 0.18 ? 1.0 : 0.0;
        float hwy = (li.x + 900000) % 9 == 4 ? 1.0 : 0.0;
        hx = max(hx, hwy);
        float rx = line(gs.x, hwy > 0.5 ? 23.0 : 3.6, fw) * hx, rz = line(gs.y, 3.6, fw) * hz;
        float ditch = max(line(gs.x, hwy > 0.5 ? 34.0 : 9.0, fw) * hx, line(gs.y, 9.0, fw) * hz);
        col = mix(col, vec3(0.32, 0.42, 0.22), ditch * 0.7);
        float pavedX = max(hwy, hi(ivec2(li.x, 3), 25) > 0.55 ? 1.0 : 0.0), pavedZ = hi(ivec2(3, li.y), 26) > 0.55 ? 1.0 : 0.0;
        vec3 gravel = vec3(0.70, 0.66, 0.56) * (0.92 + 0.12 * vn(p / 4.0)), asphalt = vec3(0.35, 0.35, 0.355);
        col = mix(col, mix(gravel, asphalt, pavedX), rx);
        col = mix(col, mix(gravel, asphalt, pavedZ), rz);
        // the highway: two carriageways with a grass median, lane lines up close
        float med = line(gs.x, 10.0, fw) * hwy;
        col = mix(col, vec3(0.32, 0.42, 0.22), med);
        col = mix(col, vec3(0.86, 0.84, 0.70), line(abs(gs.x - 16.5), 0.12, fw) * hwy * nearDetail);
        col = mix(col, vec3(0.78, 0.66, 0.24), line(gs.x, 0.1, fw) * hx * pavedX * (1.0 - hwy) * nearDetail);
        col = mix(col, vec3(0.78, 0.66, 0.24), line(gs.y, 0.1, fw) * hz * pavedZ * nearDetail);

        // airfields: mown grass, with a soft, slightly ragged edge where the farmland begins
        for (int i = 0; i < 4; i++) { vec3 c = uClear[i]; if (c.z <= 0.0) continue;
          float m = 1.0 - smoothstep(c.z * 0.82, c.z, length(vW.xz - c.xy) + (vn(vW.xz / 90.0) - 0.5) * 120.0);
          vec3 grass = vec3(0.37, 0.47, 0.25) * (0.86 + 0.16 * vn(vW.xz / 17.0) + 0.1 * vn(vW.xz / 3.1) + 0.14 * (vn(vW.xz / 0.55) - 0.5) * (1.0 - smoothstep(0.05, 0.6, fw)));
          col = mix(col, grass, m); }
        // broad brightness variation so the far landscape doesn't look tiled; fine detail averages out with distance
        col *= 0.86 + 0.28 * vn(p / 4200.0);
        col = mix(col, vec3(0.47, 0.51, 0.32), smoothstep(30.0, 160.0, fw));
        col = pow(col, vec3(2.2));
        // cloud shadows sliding across the fields
        float sh = 0.0;
        for (int i = 0; i < 24; i++) { vec4 c = uSh[i]; if (c.w <= 0.0) continue; float d = length((vW.xz - c.xy) / vec2(1.0, 0.8)); sh = max(sh, c.w * (1.0 - smoothstep(c.z * 0.45, c.z, d))); }
        col *= 1.0 - 0.42 * sh;
        diffuseColor.rgb = col;
      }`).replace('#include <fog_fragment>', `
      #ifdef USE_FOG
        float fogFactor = 1.0 - exp(- fogDensity * fogDensity * vFogDepth * vFogDepth);
        // toward a storm the haze is rain-darkened, matching the sky there; elsewhere it is the normal haze
        vec3 fdir = normalize(vec3(vW.x - cameraPosition.x, 0.0, vW.z - cameraPosition.z) + 1e-5);
        float face = uStorm * smoothstep(0.2, 0.96, dot(fdir, uStormDir));
        gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(fogColor, vec3(0.10, 0.12, 0.155), face * 0.95), fogFactor);
      #endif`);
  };
  mat.customProgramCacheKey = () => 'land-v3';
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(140000, 140000), mat);
  ground.rotation.x = -Math.PI / 2; ground.position.y = -heightAGL; ground.frustumCulled = false;
  return { mesh: ground, uniforms };
}
