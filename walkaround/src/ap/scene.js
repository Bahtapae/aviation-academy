// Section 7, Airports and Radio: the 3D stage. The airport built in Blender (models/ap/kxyz.glb) and the Cessna 172S,
// seen from the left seat or from outside. Airport lights come from the same build (models/ap/kxyz-meta.json) and are
// drawn as small points whose colour depends on where you look from (threshold green/red, PAPI white/red), so they
// never bloom. World frame as in Blender: x east, y north, z up (metres). Three.js: (x, y, z) = (e, z, -n).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { loadPlane2 } from '../plane2.js';

const MODELS = window.__AA_MODELS || '../walkaround/models/';
const B = (e, n, z = 0) => new THREE.Vector3(e, z, -n);
const D2R = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const lin = (hex) => new THREE.Color(hex).convertSRGBToLinear();

export async function createScene({ stage }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.AgXToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.autoClear = false;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75)); stage.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x9fb0c0, 3.912 / 30000);
  const [meta, gltfs] = await Promise.all([
    fetch(MODELS + 'ap/kxyz-meta.json').then((r) => { if (!r.ok) throw new Error('airport data ' + r.status); return r.json(); }),
    (async () => { const draco = new DRACOLoader().setDecoderPath(MODELS + 'draco/'); const g = await new GLTFLoader().setDRACOLoader(draco).loadAsync(MODELS + 'ap/kxyz.glb'); draco.dispose(); return g; })(),
  ]);

  // ---- sky: a gradient dome that follows the time of day
  const skyU = { hor: { value: new THREE.Color() }, zen: { value: new THREE.Color() }, glow: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 0.5, 1).normalize() } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 0.0); gl_Position = p.xyww; }',
    fragmentShader: `uniform vec3 hor, zen, glow, sunDir; varying vec3 vD;
      void main(){ vec3 d = normalize(vD); float y = max(d.y, 0.0); vec3 c = mix(hor, zen, pow(y, 0.5)); float s = max(dot(d, sunDir), 0.0); c += glow * pow(s, 6.0) * (1.0 - y);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` }));
  sky.frustumCulled = false; sky.renderOrder = -10; sky.layers.set(3); scene.add(sky);
  const sun = new THREE.DirectionalLight(0xfff2e0, 2.4); sun.layers.enableAll(); scene.add(sun);
  const hemi = new THREE.HemisphereLight(0xa9bfdc, 0x4c4a3c, 1.0); hemi.layers.enableAll(); scene.add(hemi);

  // ---- the airport
  const ap = gltfs.scene; const glow = []; const byName = {};
  ap.traverse((o) => {
    if (o.name) byName[o.name] = o;
    if (!o.isMesh) return; o.geometry.computeVertexNormals();
    const src = o.material, nm = src.name || '', c = src.color ? src.color.clone() : new THREE.Color(0.5, 0.5, 0.5);
    const m = new THREE.MeshLambertMaterial({ color: c, flatShading: true, name: nm });
    // draw order on the flat ground: grass behind pavement, runway above taxiway, paint above both
    const off = { Grass: 4, GrassDry: 4, Asphalt: -1, PaintRed: -2 }[nm] ?? (/^Paint/.test(nm) ? -3 : 0);
    if (off) { m.polygonOffset = true; m.polygonOffsetFactor = off; m.polygonOffsetUnits = off; }
    if (/^(SignRed|SignYellow|LegendWhite|LegendYellow)$/.test(nm)) { m.emissive = c.clone(); if (nm === 'LegendWhite') m.emissive.setRGB(1, 1, 1); m.emissiveIntensity = 0; m.userData.gk = { SignRed: 0.5, SignYellow: 0.5, LegendWhite: 1.0, LegendYellow: 0.8 }[nm]; glow.push(m); }
    if (nm === 'Glass') { m.color.setRGB(0.03, 0.05, 0.08); }
    o.material = m; o.layers.set(0);
  });
  scene.add(ap);

  // ---- airport lights as points
  const LK = { redge: 1, thr: 2, end: 3, tedge: 4, guard: 5, papi: 6, reil: 7, beacon: 8, flood: 9, sock: 10 };
  const lights = meta.lights.filter((l) => l.k !== 'flood' && l.k !== 'sock');
  const lp = new Float32Array(lights.length * 3), lc1 = new Float32Array(lights.length * 3), lc2 = new Float32Array(lights.length * 3), ld = new Float32Array(lights.length * 3), lprm = new Float32Array(lights.length);
  lights.forEach((l, i) => {
    const p = B(l.p[0], l.p[1], l.p[2]); lp.set([p.x, p.y, p.z], i * 3);
    const c1 = lin(l.c), c2 = l.c2 ? lin(l.c2) : new THREE.Color(0, 0, 0); lc1.set([c1.r, c1.g, c1.b], i * 3); lc2.set([c2.r, c2.g, c2.b], i * 3);
    ld.set([l.d ? l.d[0] : 0, l.d ? -l.d[1] : 0, LK[l.k] || 0], i * 3); lprm[i] = l.k === 'papi' ? l.angle : l.k === 'guard' ? (l.phase || 0) : 0;
  });
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(lp, 3)); lg.setAttribute('c1', new THREE.BufferAttribute(lc1, 3)); lg.setAttribute('c2', new THREE.BufferAttribute(lc2, 3)); lg.setAttribute('dk', new THREE.BufferAttribute(ld, 3)); lg.setAttribute('prm', new THREE.BufferAttribute(lprm, 1));
  const LU = { t: { value: 0 }, night: { value: 0 }, rwy: { value: 1 }, twy: { value: 1 }, px: { value: renderer.getPixelRatio() }, cam: { value: new THREE.Vector3() } };
  const lmat = new THREE.ShaderMaterial({ uniforms: LU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: `uniform float t, night, rwy, twy, px; uniform vec3 cam; attribute vec3 c1; attribute vec3 c2; attribute vec3 dk; attribute float prm; varying vec3 vC; varying float vA;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0); float dist = length(mv.xyz);
        mv.xyz *= max(dist - 0.45, 0.05) / dist; gl_Position = projectionMatrix * mv;   // drawn just in front of its fixture, so the fixture does not hide it
        vec3 tc = cam - position; vec2 h = normalize(tc.xz + vec2(1e-5)); float k = dk.z; vec3 col = c1; float a = 1.0;
        if (dot(dk.xy, dk.xy) > 0.0) { float f = dot(h, dk.xy); if (f < 0.0) { col = c2; if (dot(c2, c2) < 1e-5) a = 0.0; } }
        float lvl = 1.0, day = 0.0, big = 0.0;
        if (k < 3.5) lvl = rwy;                                      // runway edge, threshold, end: pilot-controlled
        else if (k < 4.5) lvl = twy;                                 // taxiway edge
        else if (k < 5.5) { lvl = step(0.5, fract(t * 0.8 + prm * 0.5)); day = 0.8; big = 0.4; }      // runway guard lights, alternating
        else if (k < 6.5) { float el = degrees(atan(tc.y, length(tc.xz))); col = el > prm ? c1 : c2; lvl = a; day = 0.9; big = 0.6; } // PAPI
        else if (k < 7.5) { lvl = rwy * step(fract(t * 2.0), 0.07); day = 0.9; big = 0.5; }            // REIL
        else if (k < 8.5) { float ph = fract(t / 2.4); lvl = step(ph, 0.1) + step(0.5, ph) * step(ph, 0.6); col = ph < 0.3 ? c1 : c2; day = 0.6; big = 0.7; } // beacon
        vA = a * lvl * mix(day, 1.0, night); vC = col;
        gl_PointSize = clamp((300.0 + big * 300.0) / dist, 2.6, 6.5 + big * 4.0) * px;
      }`,
    fragmentShader: `varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = (1.0 - smoothstep(0.45, 1.0, d)) * vA; if (a < 0.01) discard; gl_FragColor = vec4(vC * a * (1.25 - 0.5 * d), a); }` });
  const lpts = new THREE.Points(lg, lmat); lpts.frustumCulled = false; lpts.renderOrder = 4; lpts.layers.set(0); scene.add(lpts);
  // ramp floodlights (they light the ramp at night) and the lit windsock
  const floods = meta.lights.filter((l) => l.k === 'flood').map((l) => { const p = new THREE.PointLight(0xffd9a0, 0, 140, 1.2); p.position.copy(B(l.p[0], l.p[1], l.p[2])); p.layers.enableAll(); scene.add(p); return p; });

  // ---- windsock (swings with the wind)
  const sock = new THREE.Group(); { const ws = meta.lights.find((l) => l.k === 'sock'); sock.position.copy(B(ws.p[0], ws.p[1], 6.4)); for (let k = 0; k < 5; k++) { const g = new THREE.CylinderGeometry(0.42 - k * 0.055, 0.365 - k * 0.055, 0.8, 12, 1, true); g.rotateZ(Math.PI / 2); g.translate(0.4 + k * 0.8, 0, 0); sock.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: k % 2 ? 0xf2f2ee : 0xff6a13, side: THREE.DoubleSide }))); } scene.add(sock); }
  const wind = { dir: 190, kt: 8 };
  function setSock(t) { const v = wind.kt; const droop = lerp(80, 4, clamp(v / 15, 0, 1)) * D2R; sock.rotation.set(0, (90 - (wind.dir + 180)) * D2R + Math.sin(t * 1.3) * 0.06, -droop, 'YZX'); }

  // ---- airplanes: yours (drawn in a separate pass from the seat) and copies for the others
  const np = await loadPlane2({ base: MODELS, keep: ['Propeller'] });
  const craft = new THREE.Group(); craft.add(np.group); scene.add(craft);
  np.group.traverse((o) => { o.layers.set(1); if (o.isMesh) for (const mm of [].concat(o.material)) if (mm && mm.name === 'Glass') { mm.transparent = true; mm.opacity = 0.07; mm.depthWrite = false; } if (o.name && /Sun_Visor/.test(o.name)) o.visible = false; });
  Object.assign(np.T, { master: 1, avionics: 1, beacon: 1, mixture: 1, fuel_L: 20, fuel_R: 20, ignition: 3, throttle: 0.05 }); Object.assign(np.P, { master: 1, avionics: 1, mixture: 1, fuel_L: 20, fuel_R: 20, ignition: 3, throttle: 0.05 }); np.eng.running = true;
  craft.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(np.group); const NOSE = bb.max.x, FOOT = bb.min.y;
  const EYE = new THREE.Vector3(-2.56, 1.78, -0.27);
  const prop = np.byName('Propeller');
  // radio screens: draw the frequencies on the NavCom faces
  const screens = {};
  for (const [k, nm] of [['com1', 'NavCom_1_Screen'], ['com2', 'NavCom_2_Screen']]) {
    const node = np.byName(nm); if (!node) continue; const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 146; const tex = new THREE.CanvasTexture(cv); tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace;
    node.traverse((o) => { if (o.isMesh) { o.material.map = tex; o.material.emissiveMap = tex; o.material.emissive = new THREE.Color(1, 1, 1); o.material.needsUpdate = true; } }); screens[k] = { cv, tex };
  }
  function drawScreens(R) {
    for (const k of ['com1', 'com2']) { const s = screens[k]; if (!s) continue; const g = s.cv.getContext('2d'), r = R[k]; g.fillStyle = '#0b0602'; g.fillRect(0, 0, 1024, 146); g.textBaseline = 'middle';
      g.fillStyle = '#ffa52b'; g.font = 'bold 62px sans-serif'; g.fillText(r.act, 44, 80); g.globalAlpha = 0.8; g.font = 'bold 46px sans-serif'; g.fillText(r.sby, 295, 80); g.globalAlpha = 1;
      g.font = 'bold 62px sans-serif'; g.fillText(k === 'com1' ? '110.50' : '113.90', 568, 80); g.globalAlpha = 0.8; g.font = 'bold 46px sans-serif'; g.fillText(k === 'com1' ? '114.30' : '108.20', 818, 80); g.globalAlpha = 1;
      if (R.mic === k) { g.fillStyle = '#ffa52b'; g.font = 'bold 24px sans-serif'; g.fillText(R.tx ? 'TX' : 'MIC', 44, 22); }
      s.tex.needsUpdate = true; }
  }
  // the other airplanes: copies of the same model (static), on the world layer
  const others = {};
  function addOther(id) { const g = np.group.clone(true); g.traverse((o) => { o.layers.set(0); }); const c = new THREE.Group(); c.add(g); scene.add(c); const pr = g.getObjectByName('Propeller'); others[id] = { c, prop: pr, spin: false }; return others[id]; }

  // taxi light and landing light of your airplane (on at night)
  const taxiLight = new THREE.SpotLight(0xfff1dc, 0, 160, 0.42, 0.5, 1.0); taxiLight.layers.enableAll(); taxiLight.position.set(1.0, 1.0, -0.2); const tTarget = new THREE.Object3D(); tTarget.position.set(40, -1.2, 0); craft.add(taxiLight); craft.add(tTarget); taxiLight.target = tTarget;
  { // the 172S landing and taxi lights are in the left wing's leading edge: put the lamp where the model has its lens
    const lens = np.byName('Landing_Light_Lens'); if (lens) { craft.updateMatrixWorld(true); const w = lens.getWorldPosition(new THREE.Vector3()); craft.worldToLocal(w); taxiLight.position.copy(w); tTarget.position.set(w.x + 40, -1.2, w.z); } }

  // ---- poses
  let dirty = true;
  const pose = { x: -195, y: 315, hdg: 90 };
  function placeCraft(c, x, y, hdg) { const dx = Math.sin(hdg * D2R), dy = Math.cos(hdg * D2R); c.position.copy(B(x - dx * NOSE, y - dy * NOSE, -FOOT)); c.rotation.set(0, (90 - hdg) * D2R, 0); c.updateMatrixWorld(true); }
  function setPose(p) { Object.assign(pose, p); placeCraft(craft, pose.x, pose.y, pose.hdg); dirty = true; }
  function setOther(id, p) { const o = others[id] || addOther(id); if (p === null) { o.c.visible = false; return; } o.c.visible = true; placeCraft(o.c, p.x, p.y, p.hdg); o.spin = !!p.spin; dirty = true; }
  setPose(pose);

  // ---- time of day and lighting
  const st = { tod: 'day', view: 'seat', yaw: 0, pitch: -4, rwy: 1, twy: 1, live: 0, chase: { dist: 16, h: 5.5 }, focus: null };
  const TOD = {
    day: { sun: 2.4, el: 38, az: 200, hemi: 1.0, hor: '#c9d6e2', zen: '#5d8fc9', glow: '#fff2d8', fog: '#b9c7d4', night: 0, glowI: 0, exp: 1.0 },
    dusk: { sun: 0.7, el: 3, az: 245, hemi: 0.35, hor: '#e8a77a', zen: '#2c4470', glow: '#ff9a50', fog: '#8a7c80', night: 0.65, glowI: 1.2, exp: 1.0 },
    night: { sun: 0.0, el: -20, az: 250, hemi: 0.16, hor: '#0d1422', zen: '#02040a', glow: '#000000', fog: '#070a12', night: 1, glowI: 2.0, exp: 1.25 },
  };
  function applyTod() {
    const T = TOD[st.tod]; sun.intensity = T.sun; const az = T.az * D2R, el = Math.max(T.el, 4) * D2R; sun.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).multiplyScalar(1000);
    skyU.sunDir.value.copy(sun.position).normalize(); hemi.intensity = T.hemi; hemi.color.set(st.tod === 'night' ? 0x31406a : 0xa9bfdc);
    skyU.hor.value.copy(lin(T.hor)); skyU.zen.value.copy(lin(T.zen)); skyU.glow.value.copy(lin(T.glow)); scene.fog.color.copy(lin(T.fog)); scene.fog.density = 3.912 / (st.tod === 'night' ? 24000 : 30000);
    LU.night.value = T.night; for (const m of glow) m.emissiveIntensity = T.glowI * (m.userData.gk || 1); renderer.toneMappingExposure = T.exp;
    const lit = T.night > 0.5; taxiLight.intensity = lit ? 60 : 0; for (const f of floods) f.intensity = lit ? 26 : 0;
    ownLights(); dirty = true;
  }
  // your own taxi light's glow halo sits a metre from your eye: from the seat it would fill the side window, so it shows only from outside
  function ownLights() { const lit = TOD[st.tod].night > 0.5; Object.assign(np.T, { nav_lights: lit ? 1 : 0, taxi_light: lit && st.view !== 'seat' ? 1 : 0, strobe: 0 }); }
  function setTod(t) { st.tod = t; applyTod(); }
  function setLevels(rwy, twy) { st.rwy = rwy; st.twy = twy; LU.rwy.value = rwy; LU.twy.value = twy == null ? rwy : twy; dirty = true; }
  applyTod();

  // ---- cameras and views: seat (two passes: the world, then the cockpit on top), outside (chase), a fixed shot
  const cam = new THREE.PerspectiveCamera(60, 1, 0.3, 30000), cam2 = new THREE.PerspectiveCamera(60, 1, 0.05, 40);
  const tmp = new THREE.Vector3();
  let W = 1, H = 1;
  function layout() { W = stage.clientWidth; H = stage.clientHeight; if (!W || !H) return; renderer.setSize(W, H, false); dirty = true; }
  function fovFor(hfov) { return clamp(2 * Math.atan(Math.tan(hfov * D2R / 2) / (W / H)) / D2R, 30, 75); }
  function aim(c, from, yawDeg, pitchDeg) { c.position.copy(from); const h = yawDeg * D2R, p = pitchDeg * D2R; c.up.set(0, 1, 0); c.lookAt(tmp.set(Math.sin(h) * Math.cos(p), Math.sin(p), -Math.cos(h) * Math.cos(p)).add(from)); }
  function render() {
    renderer.setViewport(0, 0, W, H); renderer.setScissorTest(false);
    const T = TOD[st.tod]; renderer.setClearColor(lin(T.hor), 1); renderer.clear(true, true, true);
    const asp = W / H; cam.aspect = asp; cam2.aspect = asp;
    if (st.view === 'seat') {
      const eye = EYE.clone().applyMatrix4(craft.matrixWorld); cam.fov = cam2.fov = fovFor(st.hfov || 74);
      aim(cam, eye, pose.hdg + st.yaw, st.pitch); cam.near = 0.3; cam.far = 30000; cam.updateProjectionMatrix(); cam.layers.set(0); cam.layers.enable(3);
      sky.position.copy(cam.position); LU.cam.value.copy(cam.position); if (prop) prop.visible = false;
      renderer.render(scene, cam); renderer.clearDepth();
      cam2.position.copy(cam.position); cam2.quaternion.copy(cam.quaternion); cam2.near = 0.05; cam2.far = 40; cam2.updateProjectionMatrix(); cam2.layers.set(1); renderer.render(scene, cam2);
    } else {
      let from, yaw, pitch;
      if (st.view === 'shot' && st.shot) { const s = st.shot; from = B(...s.p); cam.position.copy(from); cam.up.set(0, 1, 0); cam.lookAt(B(...s.t)); cam.fov = fovFor(s.hfov || 50); }
      else { const h = (pose.hdg + st.yaw) * D2R, d = st.chase.dist; from = B(pose.x - Math.sin(h) * d, pose.y - Math.cos(h) * d, st.chase.h); aim(cam, from, pose.hdg + st.yaw, -12 + st.pitch * 0.5); cam.fov = fovFor(62); }
      cam.near = 0.3; cam.far = 30000; cam.updateProjectionMatrix(); cam.layers.set(0); cam.layers.enable(1); cam.layers.enable(3); sky.position.copy(cam.position); LU.cam.value.copy(cam.position); if (prop) prop.visible = true;
      renderer.render(scene, cam);
    }
  }
  // where a world point lands on screen (for labels); null if behind
  function project(x, y, z) { tmp.copy(B(x, y, z)).project(cam); if (tmp.z > 1) return null; return { x: (tmp.x + 1) / 2 * W, y: (1 - tmp.y) / 2 * H, onScreen: Math.abs(tmp.x) < 1 && Math.abs(tmp.y) < 1 }; }

  // ---- frame loop: render when something changed or while something moves
  let last = performance.now(), onFrame = null, R = null; void dirty;
  function frame() {
    const now = performance.now(), dt = Math.min(0.5, (now - last) / 1000); last = now; const t = now / 1000;
    if (onFrame) onFrame(dt, t);
    LU.t.value = t; setSock(t);
    np.step(dt, t); for (const k in others) { const o = others[k]; if (o.spin && o.prop) o.prop.rotation.x += dt * 9; }
    if (R && R.dirty) { drawScreens(R); R.dirty = false; }
    if (!W || !H) return; render(); stage.dataset.frames = String((+stage.dataset.frames || 0) + 1);
  }
  renderer.setAnimationLoop(frame);
  new ResizeObserver(layout).observe(stage); layout();

  // look around from the seat: drag, or the arrow keys
  let drag = null;
  renderer.domElement.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, yaw: st.yaw, pitch: st.pitch }; renderer.domElement.setPointerCapture(e.pointerId); });
  renderer.domElement.addEventListener('pointermove', (e) => { if (!drag) return; const k = 70 / Math.max(300, W); st.yaw = clamp(drag.yaw - (e.clientX - drag.x) * k, -150, 150); st.pitch = clamp(drag.pitch + (e.clientY - drag.y) * k, -40, 30); });
  renderer.domElement.addEventListener('pointerup', () => { drag = null; });
  function look(yaw, pitch) { if (yaw != null) st.yaw = clamp(yaw, -150, 150); if (pitch != null) st.pitch = clamp(pitch, -40, 30); }
  function setView(v, shot) { st.view = v; st.shot = shot || null; ownLights(); dirty = true; }

  return { st, setPose, setOther, pose, setTod, setLevels, setView, look, project, wind, NOSE, meta, byName, signs: meta.signs, onFrame: (f) => { onFrame = f; }, radio: (r) => { R = r; R.dirty = true; }, renderer, B };
}
