// Fair-weather cumulus. Each cloud is a cluster of soft puffs with a flatter, darker base. Every puff is lit as if it
// were a soft sphere: bright on the side facing the sun, blue-grey in its own shade and underneath, and its thin
// edges glow when you look toward the sun. All puffs are drawn in one batch, sorted far to near every frame.
// Clouds drift backward at the airplane's speed: near ones slide past quickly, distant ones barely move, and the
// cirrus painted on the sky (sky.js) does not move at all. A cloud that has passed far behind is moved far ahead,
// where the haze hides it, and fades in over several seconds, so nothing pops into view.
import * as THREE from 'three';
import { rng } from '../util.js';
import { SUN_DIR } from './sky.js';

function puffTexture() {
  // a billowy blob: a dense core and many small lobes with fairly crisp edges, like the cauliflower top of a cumulus
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const r = rng(7), blob = (x, y, rad, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(0.62, `rgba(255,255,255,${a * 0.85})`); gr.addColorStop(0.86, `rgba(255,255,255,${a * 0.3})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); };
  blob(128, 128, 92, 0.75);
  for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, d = 40 + r() * 46; blob(128 + Math.cos(a) * d, 128 + Math.sin(a) * d * 0.9, 18 + r() * 26, 0.55 + r() * 0.35); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

const MAX_CLOUDS = 48;
export function buildClouds(heightAGL, speed) {
  const r = rng(1172), list = [], puffs = [];
  function makeCloud(width) {
    // wider than tall, flat-bottomed, the tallest towers near the middle
    const ci = list.length, height = width * (0.38 + r() * 0.22), n = Math.min(60, 18 + Math.floor(width / 30));
    for (let i = 0; i < n; i++) {
      const rad = width * (0.09 + r() * 0.12), a = r() * Math.PI * 2, d = Math.sqrt(r());
      const x = Math.cos(a) * d * width * 0.45, z = Math.sin(a) * d * width * 0.32;
      const y = rad * 0.55 + r() * Math.max(1, height - rad) * (1 - d * 0.65);
      // puffs on the sunny side of the cloud are brighter, those tucked in on the far side are in its shade
      const len = Math.hypot(x, y - height * 0.4, z) || 1, sun = (x * SUN_DIR.x + (y - height * 0.4) * SUN_DIR.y + z * SUN_DIR.z) / len;
      puffs.push({ ci, x, y, z, size: rad * 2.4, h: Math.min(1, y / height + 0.05), rot: r() * 6.28, lum: 0.84 + 0.14 * (sun * 0.5 + 0.5) + r() * 0.05 });
    }
    // a darker, flatter base layer
    for (let i = 0; i < 4; i++) puffs.push({ ci, x: (r() - 0.5) * width * 0.6, y: width * 0.05, z: (r() - 0.5) * width * 0.3, size: width * 0.5, h: 0, rot: 0, lum: 0.95, flat: 0.32 });
    const c = { position: new THREE.Vector3(), userData: { width, fade: 1 } };
    list.push(c); return c;
  }
  const place = (c, x, z, y, fadeIn) => { c.position.set(x, y, z); c.userData.fade = fadeIn ? 0 : 1; c.userData.fadeIn = fadeIn; };
  const sideZ = () => (r() < 0.5 ? -1 : 1) * (700 + r() * 13000);
  // the scattered field around the airplane
  for (let i = 0; i < 30; i++) { const c = makeCloud(260 + r() * 700); place(c, -7000 + r() * 33000, sideZ(), -160 + r() * 650, false); }
  // two clouds placed so something is always passing close by in the first minute, one on each side
  place(makeCloud(520), 900, -1500, -120, false);
  place(makeCloud(460), 2600, 1900, -60, false);
  // the "hero" cloud: ahead and slightly left, it grows, slides to the edge of the windshield and passes beside the wing
  const hero = makeCloud(620); place(hero, 3300, -500, -150, false); hero.userData.hero = true;
  // big, distant clouds toward the horizon: they hardly seem to move
  for (let i = 0; i < 10; i++) { const c = makeCloud(1500 + r() * 1600); c.userData.far = true; place(c, -40000 + r() * 80000, (r() < 0.5 ? -1 : 1) * (16000 + r() * 22000), -100 + r() * 700, false); }
  let heroSide = -1;

  // one instanced batch of billboards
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
    uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), map: { value: null }, uClouds: { value: uClouds }, uSun: { value: SUN_DIR } },
    vertexShader: `
      attribute vec4 iPuff; attribute vec4 iData; uniform vec4 uClouds[${MAX_CLOUDS}];
      varying vec2 vUv; varying vec2 vQ; varying vec3 vC; varying float vH; varying float vO; varying float vLum; varying float vFlat;
      #include <fog_pars_vertex>
      void main(){
        vec4 cl = uClouds[int(iData.x)];
        vec3 centre = cl.xyz + iPuff.xyz; vC = centre;
        vec4 mvPosition = viewMatrix * modelMatrix * vec4(centre, 1.0);
        float c = cos(iData.z), s = sin(iData.z);
        vec2 q = position.xy * vec2(1.0, iData.w < 0.0 ? -iData.w : 1.0);
        vec2 corner = mat2(c, s, -s, c) * q;
        mvPosition.xy += corner * iPuff.w * 0.5;
        gl_Position = projectionMatrix * mvPosition;
        vUv = uv; vQ = mat2(c, s, -s, c) * position.xy; vH = fract(iData.y); vLum = floor(iData.y) / 100.0; vO = cl.w; vFlat = iData.w < 0.0 ? 1.0 : 0.0;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      uniform sampler2D map; uniform vec3 uSun;
      varying vec2 vUv; varying vec2 vQ; varying vec3 vC; varying float vH; varying float vO; varying float vLum; varying float vFlat;
      #include <fog_pars_fragment>
      void main(){
        float a = texture2D(map, vUv).a * vO; if (a < 0.004) discard;
        // the puff as a soft sphere: its normal in view space from the position on the billboard, then into the world
        vec2 q = vQ * 0.85; float q2 = min(dot(q, q), 1.0);
        vec3 n = transpose(mat3(viewMatrix)) * normalize(vec3(q, sqrt(1.0 - q2)));
        n = normalize(mix(n, vec3(0.0, -1.0, 0.0), vFlat * 0.7));
        float lit = clamp(dot(n, uSun) * 0.8 + 0.38, 0.0, 1.0);
        vec3 sunC = vec3(1.0, 0.98, 0.95) * 1.38, shadeC = vec3(0.50, 0.56, 0.67), baseC = vec3(0.40, 0.45, 0.56);
        vec3 col = mix(shadeC, sunC, lit);
        col = mix(baseC, col, smoothstep(0.02, 0.6, vH));                         // flat, shaded underside
        col += vec3(0.10, 0.13, 0.18) * (n.y * 0.5 + 0.5);                        // blue fill from the sky above
        // thin edges glow when the cloud is between you and the sun
        vec3 toPuff = normalize(vC - cameraPosition);
        float back = pow(max(dot(toPuff, uSun), 0.0), 3.0), edge = smoothstep(0.35, 0.95, q2);
        col += vec3(1.0, 0.96, 0.88) * back * edge * 0.9;
        gl_FragColor = vec4(col * vLum, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  mat.uniforms.map.value = puffTexture();
  const group = new THREE.Group(); const batch = new THREE.Mesh(geo, mat); batch.frustumCulled = false; group.add(batch);

  // sort far to near and write the instance data in that order
  const order = puffs.map((_, i) => i), dist = new Float32Array(N), tmp = new THREE.Vector3();
  function writeInstances(cam) {
    for (let i = 0; i < N; i++) { const p = puffs[i], c = list[p.ci].position; tmp.set(c.x + p.x - cam.x, c.y + p.y - cam.y, c.z + p.z - cam.z); dist[i] = tmp.lengthSq(); }
    order.sort((a, b) => dist[b] - dist[a]);
    for (let k = 0; k < N; k++) {
      const p = puffs[order[k]];
      aPuff.setXYZW(k, p.x, p.y, p.z, p.size);
      aData.setXYZW(k, p.ci, Math.floor(p.lum * 100) + p.h * 0.999, p.rot, p.flat ? -p.flat : 1);
    }
    aPuff.needsUpdate = aData.needsUpdate = true;
  }

  const sunOff = new THREE.Vector2(-SUN_DIR.x, -SUN_DIR.z).multiplyScalar(1 / SUN_DIR.y);
  let frame = 0;
  function step(dt, shadowUniforms, cam = new THREE.Vector3()) {
    list.forEach((c, i) => {
      c.position.x -= speed * dt;
      const u = c.userData;
      if (u.hero && c.position.x < -2500) { heroSide = -heroSide; place(c, 13000 + r() * 2000, heroSide * (480 + r() * 120), -170 + r() * 60, true); }
      else if (u.far && c.position.x < -42000) place(c, 42000 + r() * 6000, (r() < 0.5 ? -1 : 1) * (16000 + r() * 22000), -100 + r() * 700, true);
      else if (!u.hero && !u.far && c.position.x < -9000) place(c, 21000 + r() * 6000, sideZ(), -160 + r() * 650, true);
      if (u.fade < 1) { u.fade = Math.min(1, u.fade + dt / 12); }
      u.o = u.fade * u.fade * (3 - 2 * u.fade);
      uClouds[i].set(c.position.x, c.position.y, c.position.z, u.o);
    });
    if ((frame = (frame + 1) % 2) === 0 || dt === 0) writeInstances(cam);   // re-sorting every other frame is plenty
    // shadows of the nearest clouds, cast along the sun line onto the ground
    const near = list.filter((c) => !c.userData.far).sort((a, b) => Math.hypot(a.position.x, a.position.z) - Math.hypot(b.position.x, b.position.z)).slice(0, 24);
    near.forEach((c, i) => {
      const lift = heightAGL + c.position.y + c.userData.width * 0.2;
      shadowUniforms[i].set(c.position.x + sunOff.x * lift, c.position.z + sunOff.y * lift, c.userData.width * 0.62, 0.9 * (c.userData.o ?? 1));
    });
  }
  step(0, Array.from({ length: 24 }, () => new THREE.Vector4()));
  return { group, step, list, hero };
}
