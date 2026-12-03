// Farmland seen from about 2,000 ft: a mile-square road grid (US section lines), fields of different crops with
// crop rows, centre-pivot circles, farmsteads with trees, and a winding creek. It is drawn procedurally, so it
// never repeats and never runs out. The airplane stays put; uOff slides the land backward underneath it.
import * as THREE from 'three';

export function buildGround(heightAGL) {
  const uniforms = { uOff: { value: new THREE.Vector2() }, uSh: { value: Array.from({ length: 24 }, () => new THREE.Vector4()) }, uStorm: { value: 0 }, uStormDir: { value: new THREE.Vector3(1, 0, 0) } };
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = 'varying vec3 vW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW; uniform vec2 uOff; uniform vec4 uSh[24]; uniform float uStorm; uniform vec3 uStormDir;
      float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
      vec3 crop(float k){
        vec3 c = vec3(0.40, 0.50, 0.27);                    // soybeans / corn, mid green
        c = mix(c, vec3(0.56, 0.60, 0.36), step(0.28, k));   // young crop, light green
        c = mix(c, vec3(0.74, 0.67, 0.47), step(0.48, k));   // ripe wheat, tan
        c = mix(c, vec3(0.53, 0.44, 0.33), step(0.64, k));   // ploughed, brown
        c = mix(c, vec3(0.33, 0.43, 0.25), step(0.78, k));   // pasture, dark green
        c = mix(c, vec3(0.68, 0.64, 0.52), step(0.90, k));   // stubble, pale
        return c; }
      float line(float dist, float halfw, float fw){ return (1.0 - smoothstep(halfw - fw * 0.5, halfw + fw * 0.5, dist)) * min(1.0, 2.0 * halfw / max(fw, 1e-3)); }
    `).replace('#include <color_fragment>', `#include <color_fragment>
      {
        vec2 w = vW.xz + uOff;
        vec2 p = vec2(0.9397 * w.x - 0.3420 * w.y, 0.3420 * w.x + 0.9397 * w.y);   // grid turned 20 degrees from our heading
        float fw = length(fwidth(p));
        const float S = 1609.0, Q = 804.5, QQ = 402.25;
        vec2 sec = floor(p / S), quad = floor(p / Q), qq = floor(p / QQ);
        float m = h21(quad + 7.1);
        vec2 fid = m < 0.35 ? quad : (m < 0.55 ? vec2(quad.x, qq.y) : qq);
        float k = h21(fid * 1.37 + 3.3);
        vec3 col = crop(k);
        col *= 0.86 + 0.18 * vn(p / 160.0 + fid * 3.1) + 0.10 * vn(p / 37.0);
        float rowc = mix(p.y, p.x, step(0.5, h21(fid + 11.0)));
        col *= 1.0 + sin(rowc * 0.85) * 0.06 * (1.0 - smoothstep(0.8, 2.5, fw)) * step(k, 0.80);
        // centre-pivot irrigation circles in some quarter sections
        float piv = step(0.88, h21(quad + 19.0));
        float dc = length(p - (quad + 0.5) * Q);
        float inC = 1.0 - smoothstep(Q * 0.47 - fw, Q * 0.47 + fw, dc);
        vec3 pc = mix(crop(0.6 + 0.3 * h21(quad + 4.0)), mix(vec3(0.40, 0.52, 0.28), vec3(0.52, 0.58, 0.34), step(0.5, h21(quad + 3.0))) * (0.9 + 0.2 * vn(p / 60.0)), inC);
        col = mix(col, pc, piv);
        // field edges: grass strips and fence lines
        vec2 g4 = abs(p - floor(p / QQ + 0.5) * QQ);
        col = mix(col, vec3(0.30, 0.40, 0.20), line(min(g4.x, g4.y), 2.5, fw) * 0.6);
        // farmsteads: a block of trees with a few roofs, near a road corner
        vec2 ls = p - sec * S;
        if (h21(sec + 5.0) > 0.45) {
          vec2 fc = vec2(mix(70.0, 260.0, h21(sec + 8.0)), mix(40.0, 160.0, h21(sec + 9.0)));
          vec2 q = abs(ls - fc);
          float yard = line(max(q.x / 1.25, q.y), 55.0, fw);
          float trees = yard * (0.55 + 0.45 * vn((p + 50.0) / 18.0));
          col = mix(col, vec3(0.17, 0.27, 0.13), trees);
          float roofs = line(max(abs(ls.x - fc.x - 12.0) / 1.6, abs(ls.y - fc.y + 8.0)), 8.0, fw) + line(max(abs(ls.x - fc.x + 22.0), abs(ls.y - fc.y - 14.0) / 1.4), 7.0, fw);
          col = mix(col, mix(vec3(0.78, 0.78, 0.76), vec3(0.62, 0.22, 0.18), step(0.6, h21(sec + 2.0))), clamp(roofs, 0.0, 1.0));
        }
        // a winding creek every few miles, lined with trees
        float f = 900.0 * sin(p.x / 2300.0 + 1.3) + 380.0 * sin(p.x / 760.0 + 0.4);
        float dr = abs(mod(p.y - f + 4800.0, 9600.0) - 4800.0);
        col = mix(col, vec3(0.18, 0.28, 0.14), line(dr, 34.0, fw) * (0.6 + 0.4 * vn(p / 22.0)));
        col = mix(col, vec3(0.30, 0.38, 0.42), line(dr, 7.0, fw));
        // roads on most section lines: some paved, some gravel
        vec2 gs = abs(p - floor(p / S + 0.5) * S);
        float hx = step(0.18, h21(vec2(floor(p.x / S + 0.5), 1.7))), hz = step(0.18, h21(vec2(floor(p.y / S + 0.5), 4.2)));
        float rx = line(gs.x, 4.5, fw) * hx, rz = line(gs.y, 4.5, fw) * hz;
        vec3 rc = mix(vec3(0.46, 0.46, 0.45), vec3(0.72, 0.68, 0.58), step(0.55, h21(sec + 13.0)));
        col = mix(col, rc, clamp(rx + rz, 0.0, 1.0));
        // broad brightness variation so the far landscape doesn't look tiled; fine detail averages out with distance
        col *= 0.86 + 0.28 * vn(p / 4200.0);
        col = mix(col, vec3(0.48, 0.52, 0.32), smoothstep(25.0, 140.0, fw));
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
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(140000, 140000), mat);
  ground.rotation.x = -Math.PI / 2; ground.position.y = -heightAGL; ground.frustumCulled = false;
  return { mesh: ground, uniforms };
}
