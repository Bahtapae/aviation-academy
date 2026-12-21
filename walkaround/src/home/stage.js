// The homepage's opening scene: the Cessna 172S (models/c172s.glb, the same model as Explore the Cessna and Sections 2
// to 7) in flight over a small round world of farmland that turns under it. The canvas is see-through: the sky is the
// page's own background, so the page can set its headline in the sky behind the airplane.
// A "shot" moves the camera and poses the airplane (the controls moving, flaps down, the cowling off, night lights).
// Used live by the homepage (main.js) and, unchanged, by the capture page that writes its still pictures.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { loadPlane2 } from '../plane2.js';
import { TREES, HOUSES } from './planet-data.js';

const D2R = Math.PI / 180, TAU = Math.PI * 2;
const R = 12;          // the little world's radius, in the airplane's metres
const GAP = 3.35;       // from the middle of the airplane down to the ground
const GROUND_RATE = 5; // degrees per second the world turns under the airplane

// The light of the day and of the night. sun: where it comes from, as seen from the opening view
export const MOODS = {
  day:   { sun: '#fff1d8', sunI: 2.7, sky: '#bfe0ff', gnd: '#93a95c', hemiI: 0.55, env: 0.55, rim: '#ffffff', rimI: 0.35, haze: '#d6eefb', hazeI: 0.55, windows: 0, exp: 1.0 },
  night: { sun: '#a9c4ff', sunI: 0.62, sky: '#5f7fc0', gnd: '#1a2440', hemiI: 0.42, env: 0.16, rim: '#8fb4ff', rimI: 1.2, haze: '#3f68a8', hazeI: 0.5, windows: 1, exp: 1.0 },
};

// from: where the camera stands round the airplane, degrees (0 off the nose, 90 off the right wing, 180 the tail);
// el: how high it looks down from; span: how many metres fit across the view; at: the point it looks at, in the model's
// own axes; side: how far right of the middle it sits on a wide screen, so the words on the left have room (x = -station: 0 at the propeller, about -8 at the tail; y = height; z toward the right wingtip)
export const SHOTS = {
  home:     { from: 44, el: 12, span: 13.0, at: null, bank: 13, mood: 'day', props: {} },
  controls: { from: 142, el: 26, span: 11.8, side: 0.09, at: [-4.4, 1.3, 0], bank: 0, mood: 'day', props: {}, anim: true },
  flaps:    { side: 0.13, from: 132, el: 10, span: 7.6, at: [-3.5, 1.6, 1.6], bank: 0, mood: 'day', props: { flaps: 30 } },
  engine:   { side: 0.15, from: 40, el: 24, span: 6.2, at: [-1.1, 1.5, 0], bank: 0, mood: 'day', still: true, props: { cowl_lift: 1, oil_door: 1 } },
  night:    { from: 34, el: 9, span: 12.4, side: 0.06, at: null, bank: 9, mood: 'night', props: { master: 1, beacon: 1, nav_lights: 1, strobe: 1, landing_light: 1, taxi_light: 1, avionics: 1 } },
};

// What the paint and the windows reflect: open sky, a bright horizon and fields below
export function skyEnv() {
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 d; void main(){ float y = normalize(d).y;
      vec3 c = y > 0.0 ? mix(vec3(0.92, 0.97, 1.0), vec3(0.20, 0.46, 0.80), pow(y, 0.62)) : mix(vec3(0.62, 0.70, 0.44), vec3(0.24, 0.34, 0.14), pow(-y, 0.5));
      gl_FragColor = vec4(c * 1.15, 1.0); }` })));
  const lamp = (w, h, x, y, z, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k * 0.96, k * 0.88), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  lamp(16, 16, -6, 30, 16, 7); lamp(26, 5, 4, 7, 34, 2.2); // the sun, and a bank of white cloud behind the camera
  return env;
}

// A puffy cloud with a flat base: a few lumps, joined, about 2.4 m long before scaling
export function cloudGeometry(seed) {
  let s = seed * 7919; const rnd = () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; };
  const n = 9 + Math.floor(rnd() * 4), parts = [];
  for (let i = 0; i < n; i++) {
    const t = n > 1 ? i / (n - 1) : 0.5, big = Math.sin(Math.PI * (0.14 + 0.72 * t));
    const r = 0.2 + 0.34 * big * (0.6 + rnd() * 0.65), g = new THREE.IcosahedronGeometry(r, 4); g.deleteAttribute('uv');
    const p = g.attributes.position; // the base is flat: lumps are squashed below it
    const cx = (t - 0.5) * 1.9, cy = r * 0.72 + rnd() * 0.12 * big, cz = (rnd() - 0.5) * 0.8 * big;
    for (let k = 0; k < p.count; k++) { let y = p.getY(k) + cy; if (y < 0.16) y = 0.16 + (y - 0.16) * 0.22; p.setXYZ(k, p.getX(k) + cx, y - 0.4, p.getZ(k) + cz); }
    parts.push(g);
  }
  const g = mergeGeometries(parts); return g;
}
export const cloudMaterial = () => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, metalness: 0, emissive: '#c4dbee', emissiveIntensity: 0.34, envMapIntensity: 0.25 });

// The small world: fields, woods, a river, roads and a runway (bake-planet.py), with its trees and houses standing on it.
// Its axis is z (along the wings); turning it about z by a positive angle moves the ground toward the tail.
export function buildPlanet({ radius = R, map, haze }) {
  const g = new THREE.Group(), U = 220, V = 110, pos = new Float32Array((U + 1) * (V + 1) * 3), uv = new Float32Array((U + 1) * (V + 1) * 2), idx = [];
  for (let j = 0, n = 0; j <= V; j++) { const la = -Math.PI / 2 + Math.PI * j / V; for (let i = 0; i <= U; i++, n++) { const lo = TAU * i / U, c = Math.cos(la); pos.set([c * Math.sin(lo) * radius, c * Math.cos(lo) * radius, Math.sin(la) * radius], n * 3); uv.set([lo / Math.PI, j / V], n * 2); } }
  for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i, b = a + 1, c = a + U + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
  geo.setAttribute('normal', new THREE.BufferAttribute(pos.map((v) => v / radius), 3));
  const mat = new THREE.MeshStandardMaterial({ map, roughness: 0.96, envMapIntensity: 0.3 });
  mat.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, haze); // a thin band of air round the edge of the world
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uHaze; uniform float uHazeI;')
      .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, uHaze, uHazeI * pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.6));\n#include <opaque_fragment>'); };
  const ball = new THREE.Mesh(geo, mat); ball.receiveShadow = true; g.add(ball);

  let s = 91; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), m = new THREE.Matrix4(), k = radius / 12, col = new THREE.Color();
  const place = (inst, i, d, h, sx, sy, sz) => { q.setFromUnitVectors(up, d).multiply(q2.setFromAxisAngle(up, rnd() * TAU)); m.compose(d.clone().multiplyScalar(radius + h), q, new THREE.Vector3(sx, sy, sz)); inst.setMatrixAt(i, m); };
  const nT = TREES.length / 3, crown = new THREE.IcosahedronGeometry(1, 1); crown.translate(0, 0.85, 0);
  const trees = new THREE.InstancedMesh(crown, new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true, envMapIntensity: 0.3 }), nT);
  for (let i = 0; i < nT; i++) { dir.fromArray(TREES, i * 3).normalize(); const r = (0.11 + rnd() * 0.10) * k; place(trees, i, dir, -0.01 * k, r, r * (1.15 + rnd() * 0.5), r); trees.setColorAt(i, col.setHSL(0.27 + rnd() * 0.07, 0.46, 0.24 + rnd() * 0.12)); }
  trees.castShadow = true; trees.receiveShadow = true; g.add(trees);

  const nH = HOUSES.length / 3; // white walls, a brick-red roof, and windows that light up at night
  const wall = new THREE.BoxGeometry(0.34, 0.2, 0.24); wall.translate(0, 0.1, 0);
  const roof = new THREE.CylinderGeometry(0.0001, 0.21, 0.14, 4, 1); roof.rotateY(Math.PI / 4); roof.scale(1.28, 1, 0.94); roof.translate(0, 0.27, 0);
  const win = new THREE.BoxGeometry(0.2, 0.07, 0.25); win.translate(0, 0.1, 0);
  const winMat = new THREE.MeshStandardMaterial({ color: '#5a6c7c', emissive: '#ffc766', emissiveIntensity: 0, roughness: 0.4 });
  const sets = [[wall, new THREE.MeshStandardMaterial({ color: '#f6f1e6', roughness: 0.9 })], [roof, new THREE.MeshStandardMaterial({ color: '#c8512f', roughness: 0.85, flatShading: true })], [win, winMat]].map(([a, b]) => new THREE.InstancedMesh(a, b, nH));
  const s0 = s; for (const inst of sets) { s = s0; for (let i = 0; i < nH; i++) { dir.fromArray(HOUSES, i * 3).normalize(); const r = (0.9 + rnd() * 0.45) * k; place(inst, i, dir, -0.01 * k, r, r, r); } inst.castShadow = true; inst.receiveShadow = true; g.add(inst); }
  g.userData = { winMat, ball }; return g;
}

// a turning two-blade propeller as the eye sees it: a faint disc, two soft sweeps, and the white tips as a thin ring
export function propBlur() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), M = 256;
  g.fillStyle = 'rgba(28,32,36,.10)'; g.beginPath(); g.arc(M, M, 250, 0, TAU); g.fill();
  const sw = g.createConicGradient(0, M, M); for (const h of [0, 0.5]) { sw.addColorStop(h, 'rgba(20,24,28,0)'); sw.addColorStop(h + 0.13, 'rgba(20,24,28,.34)'); sw.addColorStop(h + 0.26, 'rgba(20,24,28,0)'); if (h) sw.addColorStop(1, 'rgba(20,24,28,0)'); }
  g.fillStyle = sw; g.beginPath(); g.arc(M, M, 246, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 7; g.beginPath(); g.arc(M, M, 246, 0, TAU); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export async function createStage({ canvas, base = 'walkaround/models/', art = 'assets/home/', pixelRatio = Math.min(window.devicePixelRatio || 1, 2), shadow = 2048 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(pixelRatio); renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(22, 1, 0.5, 200);
  { const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(skyEnv(), 0.02).texture; pm.dispose(); }

  // ---- light: one sun, high over the viewer's left shoulder, the sky's own light, and a little light from behind
  const sun = new THREE.DirectionalLight('#ffffff', 1), rim = new THREE.DirectionalLight('#ffffff', 1), hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1);
  sun.position.set(-9, 22, 19); rim.position.set(-14, 8, -18);
  sun.castShadow = true; sun.shadow.mapSize.set(shadow, shadow); Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 8, far: 60 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
  scene.add(sun, sun.target, rim, hemi);

  // ---- the airplane and the world
  const haze = { uHaze: { value: new THREE.Color() }, uHazeI: { value: 0.5 } };
  const [np, map] = await Promise.all([loadPlane2({ base, keep: ['Propeller'] }), new THREE.TextureLoader().loadAsync(art + 'planet.webp')]);
  map.colorSpace = THREE.SRGBColorSpace; map.wrapS = THREE.RepeatWrapping; map.anisotropy = renderer.capabilities.getMaxAnisotropy();
  np.group.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(np.group), mid = box.getCenter(new THREE.Vector3()); mid.y = 1.25;
  const craft = new THREE.Group(); np.group.position.sub(mid); craft.add(np.group); craft.rotation.order = 'YZX'; scene.add(craft);
  const world = buildPlanet({ map, haze }); world.position.y = -(R + GAP); world.rotation.z = -0.5; scene.add(world);
  const cloudMat = cloudMaterial(), sky = new THREE.Group(); sky.position.copy(world.position); scene.add(sky);
  // clouds: angle round the world, height above the ground, distance along the wings (minus: behind the airplane), size
  for (const [a, h, z, k, sd] of [[8, 1.5, 4.8, 0.9, 1], [-58, 3.2, -9.5, 1.8, 2], [27, 5.2, -11.5, 2.0, 3], [62, 1.6, -4.4, 1.1, 4], [104, 3.6, 7.6, 1.0, 5], [141, 5.0, -10.5, 2.0, 1], [178, 1.8, 2.0, 1.2, 2], [212, 3.9, -8.4, 1.7, 4], [251, 4.4, -12.0, 2.3, 5], [287, 1.7, 6.4, 1.0, 3], [318, 5.4, -10.2, 1.5, 1]]) {
    const c = new THREE.Mesh(cloudGeometry(sd), cloudMat), hold = new THREE.Group(); c.scale.setScalar(k); c.position.set(0, R + h, z); c.rotation.y = sd * 0.37; c.castShadow = h < 3; hold.add(c); hold.rotation.z = -a * D2R; sky.add(hold);
  }

  // ---- the camera, the pose and the light: what they are now (S) and where they are going (G)
  const S = { from: 0, el: 0, span: 14, at: new THREE.Vector3(), bank: 0, run: 1, side: 0 }, G = { from: 0, el: 0, span: 14, at: new THREE.Vector3(), bank: 0, run: 1, side: 0 };
  const cols = ['sun', 'sky', 'gnd', 'rim', 'haze'], nums = ['sunI', 'hemiI', 'env', 'rimI', 'hazeI', 'windows', 'exp'];
  const moodOf = (n) => { const o = {}; for (const k of cols) o[k] = new THREE.Color(MOODS[n][k]); for (const k of nums) o[k] = MOODS[n][k]; return o; };
  const now = moodOf('day'); let goal = moodOf('day'), shot = 'home', touched = new Set(), user = 0, moving = true, clock = 0, animT = 0, look = { x: 0, y: 0 }, lookNow = { x: 0, y: 0 };
  function focus(id) {
    const s = SHOTS[id] || SHOTS.home; shot = SHOTS[id] ? id : 'home'; user = 0;
    for (const k of touched) if (!(k in s.props)) np.set(k, 0);
    touched = new Set([...Object.keys(s.props), 'yoke_roll', 'yoke_pitch', 'rudder']);
    for (const [k, v] of Object.entries(s.props)) np.set(k, v);
    if (!s.anim) for (const k of ['yoke_roll', 'yoke_pitch', 'rudder']) np.set(k, 0);
    G.from = s.from + Math.round((S.from - s.from) / 360) * 360; G.el = s.el; G.span = s.span; G.bank = s.bank; G.side = s.side || 0; G.run = s.still ? 0 : 1; goal = moodOf(s.mood);
    if (s.at) G.at.set(...s.at).sub(mid); else G.at.set(-0.62, -0.1, 0.6); // the whole airplane, wings and all, in the middle
  }
  let W = 1, H = 1, lift = 0;
  function resize(w, h, l = lift) { renderer.setSize(w, h, false); W = w; H = h; lift = l; }
  function frame() {
    const e = (S.el + lookNow.y) * D2R, a = (S.from + lookNow.x) * D2R, asp = W / H;
    const span = S.span * (asp < 1 ? 0.8 : 1), d = span / (2 * Math.tan(camera.fov * D2R / 2) * Math.min(asp, 1.28));
    camera.position.set(S.at.x + d * Math.cos(e) * Math.cos(a), S.at.y + d * Math.sin(e), S.at.z + d * Math.cos(e) * Math.sin(a)); camera.lookAt(S.at);
    camera.aspect = asp; camera.setViewOffset(W, H, asp < 1.2 ? 0 : -W * S.side, H * lift, W, H); camera.updateProjectionMatrix();
  }
  function light(k) {
    for (const c of cols) now[c].lerp(goal[c], k); for (const n of nums) now[n] += (goal[n] - now[n]) * k;
    sun.color.copy(now.sun); sun.intensity = now.sunI; rim.color.copy(now.rim); rim.intensity = now.rimI; hemi.color.copy(now.sky); hemi.groundColor.copy(now.gnd); hemi.intensity = now.hemiI;
    scene.environmentIntensity = now.env; haze.uHaze.value.copy(now.haze); haze.uHazeI.value = now.hazeI; world.userData.winMat.emissiveIntensity = 5 * now.windows; cloudMat.emissiveIntensity = 0.34 * (1 - 0.86 * now.windows); renderer.toneMappingExposure = now.exp;
  }
  // the propeller: a blur while it turns at cruise speed, two blades when it stops for the look under the cowling
  const blades = np.byName('Propeller'), blur = new THREE.Mesh(new THREE.CircleGeometry(0.98, 72), new THREE.MeshBasicMaterial({ map: propBlur(), transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  { const b = np.partBox('Propeller'), c = b.getCenter(new THREE.Vector3()); craft.updateMatrixWorld(true); craft.worldToLocal(c); blur.position.copy(c); blur.rotation.y = Math.PI / 2; blur.renderOrder = 3; craft.add(blur); }
  let spin = 0;
  np.eng.ext = (dt) => { const fast = S.run > 0.45; np.P.rpm = S.run < 0.02 ? 0 : 420 * S.run; np.P.prop_angle = S.run < 0.02 ? 62 : (np.P.prop_angle + np.P.rpm * 6 * dt) % 360; blades.visible = !fast; blur.visible = fast; spin += dt * 9; blur.rotation.z = spin; blur.material.opacity = Math.min(1, (S.run - 0.45) / 0.3) * (1 - 0.55 * now.windows); };
  // dt in seconds; snap: go straight to the goal (a still picture, or a visitor who asked for less motion)
  function update(dt, { snap = false } = {}) {
    clock += dt; if (user > 0) { user -= dt; if (user <= 0) focus(shot); }
    const k = snap ? 1 : 1 - Math.exp(-dt * 2.6), kl = snap ? 1 : 1 - Math.exp(-dt * 3);
    for (const p of ['from', 'el', 'span', 'bank', 'side']) S[p] += (G[p] - S[p]) * k; S.run += (G.run - S.run) * (snap ? 1 : 1 - Math.exp(-dt * 1.4)); S.at.lerp(G.at, k); light(k);
    for (const p of ['x', 'y']) lookNow[p] += ((shot === 'home' || shot === 'night' ? look[p] : 0) - lookNow[p]) * kl;
    const turn = moving ? S.run * dt : 0; world.rotation.z += GROUND_RATE * D2R * turn; sky.rotation.z += GROUND_RATE * 1.25 * D2R * turn;
    const air = moving ? S.run : 0; // the airplane rides the air a little
    craft.position.y = 0.09 * Math.sin(clock * 0.9) * air; craft.rotation.set((S.bank + 1.6 * Math.sin(clock * 0.62) * air) * D2R, 0, (1.0 * Math.sin(clock * 0.75 + 1) * air + 1.5) * D2R);
    if (SHOTS[shot].anim) { animT += dt; const t = animT; np.set('yoke_roll', Math.sin(t * 1.5) * 0.95); np.set('yoke_pitch', Math.sin(t * 1.05 + 1) * 0.8); np.set('rudder', Math.sin(t * 0.8 + 2) * 0.9); }
    np.step(snap ? 30 : dt, clock); if (snap) for (let i = 0; i < 40; i++) np.step(0.25, clock);
    frame();
  }
  const render = () => renderer.render(scene, camera);
  // dragging swings the camera round the airplane; a few seconds after the last drag it goes back
  function drag(dx, dy) { G.from += dx * 0.3; G.el = Math.max(-12, Math.min(62, G.el + dy * 0.2)); user = 6; }
  function parallax(x, y) { look.x = -x * 7; look.y = y * 4; }
  focus('home'); S.from = G.from; light(1);
  return { renderer, scene, camera, np, sun, world, sky, focus, update, render, resize, drag, parallax, setMoving: (on) => { moving = !!on; }, get shot() { return shot; }, S, G };
}
