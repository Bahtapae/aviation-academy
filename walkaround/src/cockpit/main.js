// Section 2 cockpit: the student sits in the left seat of the same Cessna 172S model used by "Explore the Cessna",
// cruising in daylight. The airplane never moves; the land, clouds and haze slide past it.
// This file has its own renderer, camera, controls and environment, so nothing here changes the walkaround.
import * as THREE from 'three';
import { buildPlane, applyState } from '../plane.js';
import { asiAngle, altAngle, vsiAngle } from '../instruments.js';
import { deg, clamp } from '../util.js';
import { buildSky, HAZE, SUN_DIR } from './sky.js';
import { buildGround } from './ground.js';
import { buildClouds } from './clouds.js';
import { Drone } from './drone.js';
import { buildStorm, StormSound } from './storm.js';
import { createStudy } from './study.js';

const KT = 0.514444, CRUISE_KT = 110, SPEED = CRUISE_KT * KT;   // about 57 m/s through the air
const AGL = 610;                                                  // about 2,000 ft above the farmland
const INDICATED_ALT = 3500;                                       // shown on the altimeter (field elevation ~1,500 ft)
// The walkaround's left-seat eye point, 8 cm lower: a natural seated height that sees over the panel and nose
// and still shows the underside of the wing and the strut through the top of the side window.
const EYE = new THREE.Vector3(-2.70, 1.72, -0.27);
const HOME = { yaw: 0, pitch: -9 * deg };
const $ = (s) => document.querySelector(s);

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.autoClear = false;
$('#stage').appendChild(renderer.domElement);

// Two scenes drawn one after the other: the outside world (kilometres deep) and then the airplane (metres deep).
// Everything outside is always farther away than the airplane, so this keeps depth precise at both scales.
const outside = new THREE.Scene(), inside = new THREE.Scene();
outside.fog = new THREE.FogExp2(HAZE, 6.5e-5);
const farCam = new THREE.PerspectiveCamera(62, 1, 1.5, 90000), nearCam = new THREE.PerspectiveCamera(62, 1, 0.02, 60);
farCam.rotation.order = nearCam.rotation.order = 'YXZ';

// sky, haze, land, clouds
const sky = buildSky(); outside.add(sky);
const ground = buildGround(AGL); outside.add(ground.mesh);
const clouds = buildClouds(AGL, SPEED); outside.add(clouds.group);
// the storm for storm-tagged questions: built now, hidden until a question asks for it
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const storm = buildStorm({ skyUniforms: sky.material.uniforms, groundUniforms: ground.uniforms, reducedMotion }); outside.add(storm.group);
outside.add(new THREE.HemisphereLight('#CFE3FF', '#7C8A5A', 0.9));
const sunOut = new THREE.DirectionalLight('#FFF1DC', 2.4); sunOut.position.copy(SUN_DIR).multiplyScalar(1000); outside.add(sunOut);

// reflections for the airplane's paint and glass come from the same sky
const envScene = new THREE.Scene(); envScene.add(buildSky());
const envGround = new THREE.Mesh(new THREE.CircleGeometry(3000, 32), new THREE.MeshBasicMaterial({ color: '#86826F' })); envGround.rotation.x = -Math.PI / 2; envGround.position.y = -60; envScene.add(envGround);
const pm = new THREE.PMREMGenerator(renderer); const env = pm.fromScene(envScene, 0.02).texture; pm.dispose();
inside.environment = env;

// ---------- the airplane: the complete walkaround model ----------
const plane = buildPlane(env); inside.add(plane.group);
inside.add(new THREE.HemisphereLight('#CFE3FF', '#A39E92', 0.75));
const sun = new THREE.DirectionalLight('#FFF1DC', 3.1); sun.position.copy(SUN_DIR).multiplyScalar(30).add(new THREE.Vector3(-3, 0, 0)); sun.target.position.set(-3, 1, 0);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.00025; sun.shadow.normalBias = 0.012; sun.shadow.radius = 3;
Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 5, far: 60 }); inside.add(sun, sun.target);
// things that only belong on the ramp
plane.group.traverse((o) => { if (o.isMesh && o.material === plane.M.chock) o.visible = false; });
// in flight: battery and alternator on, radios on, engine at cruise power, fuel on both, door shut
Object.assign(plane.state, { master: true, avionics: true, ign: 3, fuel: 'BOTH', throttle: 0.82, mixture: 0.78, engine: { running: true, rpm: 2400 } });
const G = plane.gauges; if (G.annunciators) G.annunciators.forEach((a) => (a.lit = false));
if (G.ai) { G.ai.ball.rotation.z = 0; G.ai.ball.position.y = 0; }
applyState(plane, 1);

// the propeller at cruise rpm: blades become a faint, slowly sweeping disc (what the eye sees from the cockpit)
const blades = []; plane.prop.traverse((o) => { if (o.isMesh && o.material === plane.M.prop) blades.push(o); });
blades.forEach((b) => (b.visible = false));
const discTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), R = 128;
  const gr = g.createRadialGradient(R, R, 20, R, R, R); gr.addColorStop(0, 'rgba(30,32,34,0.16)'); gr.addColorStop(0.5, 'rgba(30,32,34,0.06)'); gr.addColorStop(0.97, 'rgba(30,32,34,0.035)'); gr.addColorStop(1, 'rgba(30,32,34,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(R, R, R, 0, 7); g.fill();
  for (const a0 of [0, Math.PI]) { const sw = g.createConicGradient ? g.createConicGradient(a0, R, R) : null; if (!sw) break; sw.addColorStop(0, 'rgba(20,22,24,0.05)'); sw.addColorStop(0.12, 'rgba(20,22,24,0)'); sw.addColorStop(1, 'rgba(20,22,24,0)'); g.fillStyle = sw; g.beginPath(); g.arc(R, R, R * 0.98, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const disc = new THREE.Mesh(new THREE.CircleGeometry(0.965, 64), new THREE.MeshBasicMaterial({ map: discTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
disc.rotation.y = Math.PI / 2; disc.position.copy(plane.prop.position).add(new THREE.Vector3(0.005, 0, 0)); plane.group.add(disc);

// cruise instruments
function setInstruments() {
  G.asi.needle.rotation.z = -asiAngle(CRUISE_KT);
  G.alt.needle.rotation.z = -altAngle(INDICATED_ALT); G.alt.needle2.rotation.z = -((INDICATED_ALT / 10000) * Math.PI * 2);
  G.vsi.needle.rotation.z = -vsiAngle(0);
}

// ---------- looking around: anchored to the seat ----------
const look = { yaw: HOME.yaw, pitch: HOME.pitch, yawT: HOME.yaw, pitchT: HOME.pitch };
const LIM = { yaw: 155 * deg, up: 40 * deg, down: -62 * deg };
const canvas = renderer.domElement; canvas.tabIndex = 0; canvas.setAttribute('aria-label', 'Cockpit view. Drag, or use the arrow keys, to look around.');
let drag = null;
canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; canvas.setPointerCapture(e.pointerId); hideHint(); });
canvas.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const k = (farCam.fov * deg) / canvas.clientHeight;
  look.yawT = clamp(look.yawT + (e.clientX - drag.x) * k, -LIM.yaw, LIM.yaw);
  look.pitchT = clamp(look.pitchT - (e.clientY - drag.y) * k, LIM.down, LIM.up);
  drag.x = e.clientX; drag.y = e.clientY;
});
const endDrag = () => (drag = null); canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag);
addEventListener('keydown', (e) => {
  const step = 12 * deg;
  if (e.target.closest && e.target.closest('button, #study, input, a')) return;
  if (e.key === 'ArrowLeft') look.yawT = clamp(look.yawT - step, -LIM.yaw, LIM.yaw);
  else if (e.key === 'ArrowRight') look.yawT = clamp(look.yawT + step, -LIM.yaw, LIM.yaw);
  else if (e.key === 'ArrowUp') look.pitchT = clamp(look.pitchT + step * 0.6, LIM.down, LIM.up);
  else if (e.key === 'ArrowDown') look.pitchT = clamp(look.pitchT - step * 0.6, LIM.down, LIM.up);
  else return;
  e.preventDefault(); hideHint();
});
const VIEWS = { left: { yaw: -80 * deg, pitch: -2 * deg }, ahead: HOME, right: { yaw: 78 * deg, pitch: -4 * deg } };
document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => { const v = VIEWS[b.dataset.view]; look.yawT = v.yaw; look.pitchT = v.pitch; hideHint(); }));

// ---------- page furniture ----------
const hint = $('#hint'); let hintT = null;
function hideHint() { if (hint && !hint.classList.contains('gone')) { hint.classList.add('gone'); } }
const drone = new Drone(), soundBtn = $('#sound');
storm.audio = new StormSound(drone);
soundBtn.addEventListener('click', () => { if (drone.on) { drone.stop(); storm.audio.hush(); } else drone.start(); soundBtn.setAttribute('aria-pressed', String(drone.on)); soundBtn.textContent = drone.on ? 'Sound on' : 'Sound off'; });
const fade = $('#fade');
$('#exit').addEventListener('click', () => {
  storm.clear(); drone.stop(); fade.classList.remove('out'); fade.classList.add('in');
  setTimeout(() => { location.href = '../#/course/2'; }, 650);
});
addEventListener('pagehide', () => { storm.clear(); drone.stop(); });

// ---------- the study panel; each question says which weather it needs ----------
const study = createStudy({
  root: $('#study'),
  // q is the question being shown, or null on the menu and results screens (a restart clears the storm quickly)
  onEnv: (env, q) => {
    const on = env === 'storm';
    if (on && storm.target !== 1 && Math.abs(look.yawT) > 25 * deg) { look.yawT = HOME.yaw; look.pitchT = HOME.pitch; }   // face the storm
    storm.setTarget(on, { fast: !on && !q });
  },
  onLayout: () => {},
});

// ---------- size ----------
// The question panel covers part of the window (the right side, or the bottom on a phone). The camera keeps its
// seat but shifts its centre of view into the part you can still see, so the windshield stays centred there.
const view = { r: 0, b: 0, w: 0, h: 0 };
function applyView(inR, inB) {
  const W = innerWidth, H = innerHeight, vw = Math.max(240, W - inR), vh = Math.max(180, H - inB);
  // keep at least ~84 degrees across the visible part, so a phone held upright still sees the panel, the nose and the sky
  const vfov = clamp(2 * Math.atan(Math.tan((84 * deg) / 2) / (vw / vh)) / deg, 62, 98) * deg;
  const f = (vh / 2) / Math.tan(vfov / 2), Wf = W + inR, Hf = H + inB, fov = (2 * Math.atan((Hf / 2) / f)) / deg;
  for (const c of [farCam, nearCam]) {
    c.aspect = Wf / Hf; c.fov = fov;
    if (inR || inB) c.setViewOffset(Wf, Hf, inR, inB, W, H); else c.clearViewOffset();
    c.updateProjectionMatrix();
  }
  Object.assign(view, { r: inR, b: inB, w: W, h: H });
}
function resize() { renderer.setSize(innerWidth, innerHeight, false); const i = study.inset(); applyView(i.right, i.bottom); }
addEventListener('resize', resize); resize();

// ---------- loop ----------
const clock = new THREE.Clock(); let t = 0, frames = 0, renderEvery = 1;   // tests on a software renderer may draw less often
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.25); t += dt;
  // follow the question panel as it opens, closes or changes height
  const want = study.inset(), kv = 1 - Math.exp(-dt * 9);
  const nr = Math.abs(want.right - view.r) < 0.5 ? want.right : view.r + (want.right - view.r) * kv;
  const nb = Math.abs(want.bottom - view.b) < 0.5 ? want.bottom : view.b + (want.bottom - view.b) * kv;
  if (nr !== view.r || nb !== view.b || view.w !== innerWidth || view.h !== innerHeight) applyView(nr, nb);
  // smooth, damped looking (the seat itself never moves)
  const k = 1 - Math.exp(-dt * 10);
  look.yaw += (look.yawT - look.yaw) * k; look.pitch += (look.pitchT - look.pitch) * k;
  // when the question sheet covers the bottom of a phone screen, tilt the view up a little so the windshield fills what is left
  const tilt = clamp(view.b / innerHeight, 0, 0.7) * 16 * deg;
  for (const c of [farCam, nearCam]) { c.position.copy(EYE); c.rotation.set(look.pitch + tilt, -look.yaw - Math.PI / 2, 0); }
  // the world slides backward under and around the airplane
  ground.uniforms.uOff.value.x += SPEED * dt;
  clouds.step(dt, ground.uniforms.uSh.value);
  storm.step(dt);
  sky.position.copy(EYE);
  disc.rotation.z = (disc.rotation.z - dt * 1.3) % (Math.PI * 2);   // slow stroboscopic sweep, not the true 40 rev/s
  applyState(plane, dt); setInstruments();
  if (frames % renderEvery === 0) { renderer.clear(); renderer.render(outside, farCam); renderer.clearDepth(); renderer.render(inside, nearCam); }
  if (++frames === 3) { fade.classList.add('out'); setTimeout(() => (hintT = setTimeout(hideHint, 9000)), 0); }
}
renderer.compile(outside, farCam); renderer.compile(inside, nearCam);
frame();

// test and debug hooks
window.__cockpit = { look, VIEWS, plane, clouds, ground, storm, study, sky, eye: EYE, farCam, nearCam, speed: SPEED, get t() { return t; }, get view() { return { ...view }; }, set renderEvery(n) { renderEvery = Math.max(1, n | 0); }, setLook: (yaw, pitch) => { look.yaw = look.yawT = yaw; look.pitch = look.pitchT = pitch; } };
