// The homepage's hangar stage: the Aviationary Cessna 172S (models/c172s.glb, the same model as Explore the Cessna and
// Sections 2 to 7) on a turntable in a dark studio. A soft key light, a cool rim light, reflections from a studio
// environment, and real shadows. A "shot" poses the airplane for one section of the course (the cowling raised for
// Section 4, the baggage door open for Section 5 ...) and moves the camera and the light to it.
// Used live by the homepage (main.js) and, unchanged, by the capture page that writes its still picture.
import * as THREE from 'three';
import { loadPlane2 } from '../plane2.js';

const D2R = Math.PI / 180;
const srgb = (hex) => { const c = new THREE.Color(hex); const o = {}; c.getRGB(o, THREE.SRGBColorSpace); return new THREE.Vector3(o.r, o.g, o.b); };

// The light of the room for each kind of shot. Colors of the backdrop are display colors (as in CSS).
export const MOODS = {
  studio: { key: '#fff3e6', keyI: 1, rim: '#9cc4ff', rimI: 1, fill: '#e9eef5', fillI: 1, env: 0.6, top: '#08131c', hor: '#152838', glow: '#2a4a63', glowI: 1, ring: 1, exp: 1 },
  night:  { key: '#c9d8ff', keyI: 0.32, rim: '#6f9cff', rimI: 0.9, fill: '#8aa4d6', fillI: 0.35, env: 0.22, top: '#03080d', hor: '#0a1520', glow: '#132a40', glowI: 0.8, ring: 1.4, exp: 1 },
  storm:  { key: '#d4e0ea', keyI: 0.55, rim: '#a8c0d8', rimI: 0.7, fill: '#b6c6d4', fillI: 0.8, env: 0.45, top: '#0c151d', hor: '#2a3a47', glow: '#46596a', glowI: 0.9, ring: 0.6, exp: 1 },
  dusk:   { key: '#ffd2a3', keyI: 1.0, rim: '#ff8fbf', rimI: 0.9, fill: '#8fa6d6', fillI: 0.55, env: 0.45, top: '#0a111d', hor: '#2c2433', glow: '#5a3440', glowI: 1, ring: 1, exp: 1 },
};

// One shot per section of the course (by its id in assets/course.js), plus the opening view. from: where the camera
// stands round the airplane, in degrees (0 the nose, -90 the left side, 180 the tail); el: how high it looks down;
// dist: metres from the target; at: the point it looks at, on the airplane (x forward of the spinner's plane... see
// npWorld in plane2.js: x = -station, y = height, z = toward the right wingtip).
export const SHOTS = {
  home:        { from: -38, el: 9, dist: 21, at: [-2.6, 1.15, 0], mood: 'studio', props: {} },
  becoming:    { from: -62, el: 9, dist: 9.5, at: [-1.9, 1.15, -0.6], mood: 'studio', props: { door_L: 1, window_L: 1 } },
  basics:      { from: -152, el: 24, dist: 17, at: [-3.2, 1.2, 0], mood: 'studio', props: {}, anim: true },
  flight:      { from: -158, el: 16, dist: 12, at: [-3.2, 1.7, -1.6], mood: 'studio', props: { flaps: 30 } },
  systems:     { from: -36, el: 19, dist: 6.2, at: [-0.9, 1.15, 0], mood: 'studio', props: { cowl_lift: 1, oil_door: 1 } },
  performance: { from: -104, el: 12, dist: 6.4, at: [-3.9, 1.15, -0.45], mood: 'studio', props: { baggage_door: 1 } },
  weather:     { from: -22, el: 6, dist: 19, at: [-2.4, 1.5, 0], mood: 'storm', props: { master: 1, pitot_heat: 1, nav_lights: 1 } },
  airports:    { from: 24, el: 7, dist: 15, at: [-2.2, 1.0, 0], mood: 'night', props: { master: 1, beacon: 1, nav_lights: 1, strobe: 1, landing_light: 1, taxi_light: 1 } },
  airspace:    { from: -130, el: 58, dist: 24, at: [-2.8, 0.8, 0], mood: 'studio', props: {} },
  navigation:  { from: -128, el: 5, dist: 2.7, at: [-1.95, 1.28, -0.3], mood: 'studio', cabin: 1, props: { door_L: 1, master: 1, avionics: 1 } },
  judgment:    { from: 32, el: 10, dist: 17, at: [-2.4, 1.2, 0], mood: 'dusk', props: { master: 1, beacon: 1, nav_lights: 1 } },
  planning:    { from: -62, el: 40, dist: 4.6, at: [-2.52, 2.15, -1.0], mood: 'studio', props: { fuel_cap_L: 1 } },
};
// What the paint and glass reflect: a dark room with soft boxes, as in a photo studio: a long one overhead, strips at
// the sides, a broad one behind the camera, and a faint warm floor bounce.
export function studioEnv() {
  const env = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(40, 20, 40), new THREE.MeshBasicMaterial({ color: '#0b1118', side: THREE.BackSide })); room.position.y = 8; env.add(room);
  const box = (w, h, x, y, z, rx, ry, c, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); env.add(m); };
  box(14, 3.2, 0, 17.5, 0, Math.PI / 2, 0, '#ffffff', 5.5);        // overhead strip, along the airplane
  box(4, 10, -19.5, 7, 0, 0, Math.PI / 2, '#f3f6ff', 2.4);         // left side
  box(3, 9, 19.5, 6, 4, 0, -Math.PI / 2, '#dfe9ff', 1.6);          // right side
  box(18, 6, 0, 6, 19.5, 0, Math.PI, '#ffffff', 1.4);              // behind the camera
  box(10, 4, 0, 5, -19.5, 0, 0, '#9cc4ff', 1.2);                   // cool, behind the airplane
  box(30, 30, 0, -1.9, 0, -Math.PI / 2, 0, '#2a2420', 0.6);        // the floor bounce
  return env;
}
export const IDLE_SPIN = 4.5; // degrees per second of the turntable while nothing is chosen

export async function createStage({ canvas, base = 'walkaround/models/', pixelRatio = Math.min(window.devicePixelRatio || 1, 2), shadow = 2048, onProgress } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  renderer.setPixelRatio(pixelRatio);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer); const envRT = pm.fromScene(studioEnv(), 0.02); scene.environment = envRT.texture; pm.dispose();
  scene.environmentIntensity = 0.6;
  const M = MOODS.studio;
  scene.fog = new THREE.Fog(new THREE.Color(M.hor), 26, 70);

  // ---- the room: a backdrop that falls from a lit horizon to near black, a soft glow behind the airplane, and a floor
  // that disappears into the same horizon color (the fog), so there is no edge anywhere
  const bgU = { top: { value: srgb(M.top) }, hor: { value: srgb(M.hor) }, glow: { value: srgb(M.glow) }, glowI: { value: 1 }, glowDir: { value: new THREE.Vector3(0, 0.12, -1).normalize() } };
  const backdrop = new THREE.Mesh(new THREE.SphereGeometry(95, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: bgU,
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 top, hor, glow; uniform float glowI; uniform vec3 glowDir; varying vec3 vD;
      void main(){ vec3 d = normalize(vD); float y = max(d.y, 0.0);
        vec3 c = mix(hor, top, smoothstep(0.0, 0.62, y));
        float g = pow(max(dot(d, glowDir), 0.0), 5.0) * glowI; c = mix(c, glow, clamp(g, 0.0, 1.0) * smoothstep(0.0, 0.09, y) * (1.0 - smoothstep(0.12, 0.6, y)));
        gl_FragColor = vec4(c, 1.0); }`,
  }));
  backdrop.renderOrder = -10; scene.add(backdrop);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(90, 96), new THREE.MeshStandardMaterial({ color: '#0a141c', roughness: 0.4, metalness: 0.0, envMapIntensity: 0.4 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  // ---- the turntable: a low dark platter with a thin magenta ring light round its edge (the course line's color)
  const turn = new THREE.Group(); scene.add(turn);
  const PLR = 6.3, PLH = 0.16;
  const platter = new THREE.Mesh(new THREE.CylinderGeometry(PLR, PLR + 0.06, PLH, 128, 1), new THREE.MeshStandardMaterial({ color: '#0d1822', roughness: 0.28, metalness: 0.4, envMapIntensity: 0.55 }));
  platter.position.y = PLH / 2; platter.receiveShadow = true; platter.castShadow = false; turn.add(platter);
  const ringMat = new THREE.MeshStandardMaterial({ color: '#2a0b1c', emissive: new THREE.Color('#e0469a'), emissiveIntensity: 1.25, roughness: 0.4 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(PLR + 0.035, 0.016, 10, 220), ringMat); ring.rotation.x = Math.PI / 2; ring.position.y = PLH - 0.012; turn.add(ring);
  const ring2Mat = new THREE.MeshBasicMaterial({ color: '#7db1ec', transparent: true, opacity: 0.32 });
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(PLR - 0.5, 0.006, 6, 220), ring2Mat); ring2.rotation.x = Math.PI / 2; ring2.position.y = PLH + 0.002; turn.add(ring2);
  // the ring's light on the floor: a faint magenta halo just outside the platter
  const haloTex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'); const gr = g.createRadialGradient(256, 256, 0, 256, 256, 256);
    const r0 = PLR / (PLR + 2.2); gr.addColorStop(0, 'rgba(224,70,154,0)'); gr.addColorStop(r0 * 0.985, 'rgba(224,70,154,0)'); gr.addColorStop(r0, 'rgba(224,70,154,0.55)'); gr.addColorStop(Math.min(1, r0 + 0.05), 'rgba(224,70,154,0.16)'); gr.addColorStop(1, 'rgba(224,70,154,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 512, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const halo = new THREE.Mesh(new THREE.PlaneGeometry((PLR + 2.2) * 2, (PLR + 2.2) * 2), new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false }));
  halo.rotation.x = -Math.PI / 2; halo.position.y = 0.004; turn.add(halo);

  // ---- light
  const key = new THREE.SpotLight(M.key, 2600, 0, 0.5, 1, 2); key.position.set(-9, 17, 11); key.target.position.set(0, 0.6, 0);
  key.castShadow = true; key.shadow.mapSize.set(shadow, shadow); key.shadow.bias = -0.00012; key.shadow.normalBias = 0.025; key.shadow.camera.near = 8; key.shadow.camera.far = 45; key.shadow.radius = 3;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(M.rim, 2.2); rim.position.set(10, 7, -13); scene.add(rim);
  const fill = new THREE.DirectionalLight(M.fill, 0.25); fill.position.set(12, 4, 9); scene.add(fill);
  const hemi = new THREE.HemisphereLight('#a9c4e0', '#0b1520', 0.25); scene.add(hemi);
  // a soft lamp inside the cabin, for the shots that look in through the door
  const cabin = new THREE.PointLight('#fff1dc', 0, 2.1, 1.6);
  const BASE = { key: 3000, rim: 2.4, fill: 0.25, hemi: 0.2 };

  // ---- the airplane
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 400);
  if (onProgress) onProgress('model');
  const np = await loadPlane2({ base });
  const holder = new THREE.Group(); holder.add(np.group); turn.add(holder);
  cabin.position.set(-2.35, 1.55, -0.05); holder.add(cabin);
  // centre it on the turntable (round the middle of its footprint), wheels on the platter
  np.group.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(np.group); const mid = bb.getCenter(new THREE.Vector3());
  const CEN = new THREE.Vector3(mid.x, 0, mid.z); holder.position.set(-mid.x, PLH, -mid.z); // the model's tyres stand on its own y = 0
  np.group.traverse((o) => { if (o.isMesh && o.material && /Paint_White/.test(o.material.name || '')) { o.material.envMapIntensity = 1.0; } });

  // ---- camera and shots
  const S = { yaw: 0, el: 9, dist: 21, at: new THREE.Vector3(...SHOTS.home.at), fov: 24 }; // the state now
  const G = { ...S, at: S.at.clone() }; // the goal
  const moodNow = {}, moodGoal = {};
  const cols = ['key', 'rim', 'fill', 'top', 'hor', 'glow']; const nums = ['keyI', 'rimI', 'fillI', 'env', 'glowI', 'ring', 'exp'];
  const setMoodVals = (dst, m) => { for (const k of cols) dst[k] = new THREE.Color(m[k]); for (const k of nums) dst[k] = m[k]; };
  setMoodVals(moodNow, M); setMoodVals(moodGoal, M);
  let cabinNow = 0, cabinGoal = 0, spinOn = true, shot = 'home', idle = true, touched = new Set(), spin = 0, user = 0, animT = 0;
  const yawFor = (from) => (from - 90); // the turntable turn that brings that side of the airplane to the camera
  function focus(id) {
    const s = SHOTS[id] || SHOTS.home; shot = SHOTS[id] ? id : 'home'; idle = shot === 'home';
    // props: put back what the last shot moved, then set this one's
    for (const k of touched) if (!(k in s.props)) np.set(k, k === 'fuel_L' || k === 'fuel_R' ? 26.5 : 0);
    touched = new Set(Object.keys(s.props)); if (s.anim) touched.add('yoke_roll').add('yoke_pitch').add('rudder');
    for (const [k, v] of Object.entries(s.props)) np.set(k, v);
    if (!s.anim) { np.set('yoke_roll', 0); np.set('yoke_pitch', 0); np.set('rudder', 0); }
    if (!idle) { let y = yawFor(s.from); const cur = S.yaw; y += Math.round((cur - y) / 360) * 360; G.yaw = y; } // the short way round
    G.el = s.el; G.dist = s.dist; G.at.set(...s.at); cabinGoal = s.cabin || 0; setMoodVals(moodGoal, MOODS[s.mood] || M);
  }
  function frame() { // place the camera from the state: it stands on the +z side and the turntable brings the airplane round
    turn.rotation.y = S.yaw * D2R;
    const at = S.at.clone().sub(CEN).applyAxisAngle(new THREE.Vector3(0, 1, 0), S.yaw * D2R); at.y = S.at.y + PLH;
    const tall = shot === 'home' ? 1 : Math.max(1, 1 / camera.aspect) ** 0.85, d = S.dist * tall;
    const e = S.el * D2R; camera.position.set(at.x, at.y + d * Math.sin(e), at.z + d * Math.cos(e)); camera.lookAt(at);
    camera.fov = S.fov; if (vw) camera.setViewOffset(vw, vh, 0, vh * lift, vw, vh); camera.updateProjectionMatrix();
  }
  // the opening view fits the whole airplane, whatever the shape of the stage
  function fitHome() {
    const r = 6.4, vf = camera.fov * D2R, hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect), f = Math.min(vf, hf);
    return Math.max(15, r / Math.tan(f / 2) * 0.9);
  }
  function applyMood(k) {
    for (const c of cols) moodNow[c].lerp(moodGoal[c], k); for (const n of nums) moodNow[n] += (moodGoal[n] - moodNow[n]) * k;
    key.color.copy(moodNow.key); key.intensity = BASE.key * moodNow.keyI; rim.color.copy(moodNow.rim); rim.intensity = BASE.rim * moodNow.rimI; fill.color.copy(moodNow.fill); fill.intensity = BASE.fill * moodNow.fillI;
    hemi.intensity = BASE.hemi * (0.4 + 0.6 * moodNow.fillI); scene.environmentIntensity = moodNow.env;
    const tv = (c) => { const o = {}; c.getRGB(o, THREE.SRGBColorSpace); return o; };
    const t = tv(moodNow.top), h = tv(moodNow.hor), g = tv(moodNow.glow); bgU.top.value.set(t.r, t.g, t.b); bgU.hor.value.set(h.r, h.g, h.b); bgU.glow.value.set(g.r, g.g, g.b); bgU.glowI.value = moodNow.glowI;
    scene.fog.color.copy(moodNow.hor); ringMat.emissiveIntensity = 1.25 * moodNow.ring; halo.material.opacity = Math.min(1, moodNow.ring) * 0.75; renderer.toneMappingExposure = moodNow.exp;
  }
  let vw = 0, vh = 0, lift = 0;
  // lift: how far the subject sits above the middle, as a share of the height (the page's caption covers the bottom)
  function resize(w, h, l = lift) { renderer.setSize(w, h, false); camera.aspect = w / h; vw = w; vh = h; lift = l; camera.setViewOffset(w, h, 0, h * lift, w, h); camera.updateProjectionMatrix(); if (shot === 'home') { G.dist = fitHome(); } }

  let last = 0, clock = 0;
  // dt in seconds; snap: jump straight to the goal (the still picture, a reduced-motion visitor)
  function update(dt, { snap = false } = {}) {
    clock += dt;
    if (shot === 'home') G.dist = fitHome();
    if (idle && user <= 0 && spinOn) { G.yaw += IDLE_SPIN * dt; }
    if (user > 0) user -= dt;
    const k = snap ? 1 : 1 - Math.exp(-dt * 2.2), km = snap ? 1 : 1 - Math.exp(-dt * 1.6);
    if (idle && user <= 0 && !snap) S.yaw += (G.yaw - S.yaw) * Math.min(1, dt * 6); else S.yaw += (G.yaw - S.yaw) * k;
    S.el += (G.el - S.el) * k; S.dist += (G.dist - S.dist) * k; S.at.lerp(G.at, k); applyMood(km); cabinNow += (cabinGoal - cabinNow) * km; cabin.intensity = 9 * cabinNow;
    if (SHOTS[shot].anim) { animT += dt; const t = animT; np.set('yoke_roll', Math.sin(t * 1.3) * 0.85); np.set('yoke_pitch', Math.sin(t * 0.9 + 1) * 0.7); np.set('rudder', Math.sin(t * 0.7 + 2) * 0.8); }
    np.step(snap ? 30 : dt, clock); if (snap) for (let i = 0; i < 40; i++) np.step(0.25, clock);
    frame();
  }
  function render() { renderer.render(scene, camera); }
  // dragging turns the turntable (and tips the view a little); it lets go to the idle spin a few seconds later
  function drag(dx, dy) { G.yaw += dx * 0.32; S.yaw += dx * 0.32; G.el = Math.max(3, Math.min(48, G.el + dy * 0.12)); user = 3.5; }
  function setYaw(y) { S.yaw = G.yaw = y; }

  focus('home'); S.dist = G.dist = fitHome(); setYaw(SHOTS.home.from - 90); applyMood(1); frame();
  return { renderer, scene, camera, np, focus, setSpin: (on) => { spinOn = !!on; }, update, render, resize, drag, setYaw, get shot() { return shot; }, S, G, turn };
}
