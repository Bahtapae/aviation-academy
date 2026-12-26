// Section 10 (Pilot judgment and risk) cockpit: the student sits in the left seat of the same Cessna 172S model used by "Explore the Cessna",
// cruising in daylight. The airplane never moves; the land, clouds and haze slide past it.
// This file has its own renderer, camera, controls and environment, so nothing here changes the walkaround.
import * as THREE from 'three';
import { buildPlane, applyState } from '../plane.js';
import { deg, clamp } from '../util.js';
import { buildSky, HAZE, SUN_DIR } from './sky.js';
import { buildGround } from './ground.js';
import { buildScenery } from './scenery.js';
import { buildClouds } from './clouds.js';
import { Drone } from './drone.js';
import { buildStorm, StormSound } from './storm.js';
import { createStudy } from './study.js';
import { makeRenderer, initFallback, threeReady, isFallback } from '../fallback3d.js';

const KT = 0.514444, CRUISE_KT = 110;                             // indicated airspeed
const INDICATED_ALT = 3500;                                       // shown on the altimeter (field elevation ~1,500 ft)
// true airspeed at 3,500 ft is about 7 percent above indicated (2 percent per 1,000 ft); with no wind that is also the
// speed over the ground, about 60 m/s, and what the GPS shows
const TAS_KT = 117, SPEED = TAS_KT * KT;
const AGL = 610;                                                  // about 2,000 ft above the farmland
// The walkaround's left-seat eye point, 8 cm lower: a natural seated height that sees over the panel and nose
// and still shows the underside of the wing and the strut through the top of the side window.
const EYE = new THREE.Vector3(-2.70, 1.72, -0.27);
const HOME = { yaw: 0, pitch: -9 * deg };
const $ = (s) => document.querySelector(s);

// ---------- renderer ----------
// without WebGL a stand-in that draws nothing: the questions and the test still work, beside a picture of the view
const renderer = makeRenderer({ antialias: true, powerPreference: 'high-performance' });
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
// The land starts where the flight path passes a creek, crosses a railroad after about a minute, flies past a small
// town off the left side at about two minutes and crosses a divided highway soon after.
const ground = buildGround(AGL, [-2395, 1792]); outside.add(ground.mesh);
const scenery = buildScenery(AGL); outside.add(scenery.group);
const clouds = buildClouds(AGL, SPEED); outside.add(clouds.group);
// the storm for storm-tagged questions: built now, hidden until a question asks for it
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const storm = buildStorm({ skyUniforms: sky.material.uniforms, groundUniforms: ground.uniforms, reducedMotion }); outside.add(storm.group);
outside.add(new THREE.HemisphereLight('#CFE3FF', '#7C8A5A', 0.9));
const sunOut = new THREE.DirectionalLight('#FFF1DC', 2.4); sunOut.position.copy(SUN_DIR).multiplyScalar(1000); outside.add(sunOut);

// reflections for the airplane's paint and glass come from the same sky
const envScene = new THREE.Scene(); envScene.add(buildSky({ cirrus: false }));
const envGround = new THREE.Mesh(new THREE.CircleGeometry(3000, 32), new THREE.MeshBasicMaterial({ color: '#86826F' })); envGround.rotation.x = -Math.PI / 2; envGround.position.y = -60; envScene.add(envGround);
const pm = new THREE.PMREMGenerator(renderer); const env = pm.fromScene(envScene, 0.02).texture; pm.dispose();
inside.environment = env;

// ---------- the airplane: the complete walkaround model ----------
const plane = buildPlane(env); inside.add(plane.group);
inside.add(new THREE.HemisphereLight('#E2E8EE', '#A39E92', 0.8));
const sun = new THREE.DirectionalLight('#FFF1DC', 3.1); sun.position.copy(SUN_DIR).multiplyScalar(30).add(new THREE.Vector3(-3, 0, 0)); sun.target.position.set(-3, 1, 0);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.00025; sun.shadow.normalBias = 0.012; sun.shadow.radius = 3;
Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 5, far: 60 }); inside.add(sun, sun.target);
// things that only belong on the ramp
plane.group.traverse((o) => { if (o.isMesh && o.material === plane.M.chock) o.visible = false; });
// in flight: battery and alternator on, radios on, engine at cruise power, fuel on both, door shut
Object.assign(plane.state, { master: true, avionics: true, ign: 3, fuel: 'BOTH', throttle: 0.82, mixture: 0.78, engine: { running: true, rpm: 2400 } });
const G = plane.gauges; if (G.annunciators) G.annunciators.forEach((a) => (a.lit = false));
applyState(plane, 1);

// Interior surfaces take their soft reflected light from a neutral, cabin-like environment (bright ahead and above
// through the windshield, the sunlit lining and seats behind), so the shaded panel reads as dark grey plastic instead
// of picking up the blue of the open sky. The darkest surfaces (panel, glareshield, dials, knobs) get the most of it:
// like an eye adjusting to the shade under the glareshield, it keeps the panel readable while the sunlit landscape
// keeps its own exposure. The paint, glass and metal outside keep reflecting the real sky.
const cabinEnv = (() => {
  const sc = new THREE.Scene();
  sc.add(new THREE.Mesh(new THREE.SphereGeometry(20, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vD; void main(){
      float fwd = smoothstep(-0.4, 0.9, vD.x * 0.8 + vD.y * 0.55);            // windshield and skylight
      float up = smoothstep(-0.2, 0.8, vD.y);
      vec3 c = mix(vec3(0.52, 0.51, 0.48), vec3(1.0, 1.0, 1.0), fwd) + vec3(0.12) * up;   // behind: the sunlit cabin lining and seats
      c = mix(c, vec3(0.44, 0.43, 0.41), smoothstep(0.0, -0.6, vD.y) * 0.6);   // the floor and the ground below the side windows
      gl_FragColor = vec4(c, 1.0); }` })));
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(sc, 0.03).texture; g.dispose(); return t;
})();
plane.group.traverse((o) => { if (!o.isMesh) return; for (const m of [].concat(o.material)) if (m && m.isMeshStandardMaterial && m.envMapIntensity < 0.45 && !m.transparent && !m.userData.cabin) { m.envMap = cabinEnv; m.envMapIntensity *= m.envMapIntensity <= 0.25 ? 4 : 1.8; m.userData.cabin = true; } });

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

// ---------- the flight: one set of values drives the instruments and the gentle motion you see outside ----------
// Smooth air with a little texture: slow, small wanders in pitch, bank, height and speed, made from a few sine waves
// that never quite repeat. The vertical speed indicator lags behind the real climb rate, as a real one does.
// In the storm scenarios the air gets rougher. Reduced motion keeps the airplane steady.
const wave = (t, parts) => parts.reduce((a, [amp, w, ph]) => a + amp * Math.sin(w * t + ph), 0);
const flight = { bank: 0, pitch: 0, ias: CRUISE_KT, alt: INDICATED_ALT, vsi: 0, turn: 0, slip: 0 };
function fly(t, dt) {
  const rough = reducedMotion ? 0 : 1 + storm.level * 2.5;
  flight.bank = rough * wave(t, [[0.9, 0.23, 0.4], [0.45, 0.61, 2.1], [0.2, 1.7, 0.7]]);
  flight.pitch = rough * wave(t, [[0.35, 0.17, 1.3], [0.15, 0.73, 0.2]]);
  const dAlt = rough * wave(t, [[9, 0.12, 0.9], [3, 0.47, 2.6]]), rate = rough * (9 * 0.12 * Math.cos(0.12 * t + 0.9) + 3 * 0.47 * Math.cos(0.47 * t + 2.6)) * 60;
  flight.alt = INDICATED_ALT + dAlt;
  flight.vsi += (rate - flight.vsi) * (1 - Math.exp(-dt / 2.5));
  flight.ias = CRUISE_KT + rough * wave(t, [[0.9, 0.09, 2.2], [0.4, 0.53, 0.3]]) - rate * 0.004;
  flight.turn = (1091 * Math.tan(flight.bank * deg)) / TAS_KT;           // rate of turn, degrees per second
  flight.slip = rough * wave(t, [[0.12, 0.8, 1.1], [0.06, 2.3, 0.4]]);
  Object.assign(plane.state, { ias: flight.ias, alt: flight.alt, vsi: flight.vsi, bank: flight.bank, pitch: flight.pitch, turn: flight.turn, slip: flight.slip });
  plane.state.engine.rpm = 2400 + wave(t, [[6, 0.31, 0.2], [3, 1.9, 1.4]]);
}

// ---------- looking around: anchored to the seat ----------
const look = { yaw: HOME.yaw, pitch: HOME.pitch, yawT: HOME.yaw, pitchT: HOME.pitch };
const LIM = { yaw: 155 * deg, up: 40 * deg, down: -62 * deg };
const canvas = renderer.domElement; canvas.tabIndex = 0; canvas.setAttribute('aria-label', 'Cockpit view. Drag, or use the arrow keys, to look around.');
let drag = null; const touches = new Map(); let pinch = 0;
canvas.addEventListener('pointerdown', (e) => {
  touches.set(e.pointerId, { x: e.clientX, y: e.clientY }); canvas.setPointerCapture(e.pointerId); hideHint();
  if (touches.size === 2) { const [a, b] = [...touches.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); drag = null; } else drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
});
canvas.addEventListener('pointermove', (e) => {
  if (touches.has(e.pointerId)) touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (touches.size === 2 && pinch) { const [a, b] = [...touches.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (d > 10) { setZoom(zoom.t * (d / pinch)); pinch = d; } return; }
  if (!drag || e.pointerId !== drag.id) return;
  const k = (farCam.fov * deg) / canvas.clientHeight;
  look.yawT = clamp(look.yawT + (e.clientX - drag.x) * k, -LIM.yaw, LIM.yaw);
  look.pitchT = clamp(look.pitchT - (e.clientY - drag.y) * k, LIM.down, LIM.up);
  drag.x = e.clientX; drag.y = e.clientY;
});
const endDrag = (e) => { touches.delete(e.pointerId); if (touches.size < 2) pinch = 0; drag = null; };
canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag);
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
// Zoom (mouse wheel, pinch, + and - keys, or the Instruments button) narrows the view like leaning in to read the
// smaller labels; the seat stays put.
const zoom = { v: 1, t: 1, min: 1, max: 4.5 };
const setZoom = (z) => { zoom.t = clamp(z, zoom.min, zoom.max); };
const VIEWS = { left: { yaw: -64 * deg, pitch: -10 * deg, zoom: 1 }, ahead: { ...HOME, zoom: 1 }, right: { yaw: 78 * deg, pitch: -4 * deg, zoom: 1 }, panel: { yaw: -2.6 * deg, pitch: -25.5 * deg } };
function panelZoom() {
  // fit the six-pack and the tachometer: about 24 degrees tall and 30 degrees wide in the part of the window you can see
  const vfov = 2 * Math.atan(Math.tan((farCam.fov * deg) / 2) * zoom.v * (Math.max(180, innerHeight - view.b) / (innerHeight + view.b)));
  const hfov = 2 * Math.atan(Math.tan(vfov / 2) * (Math.max(240, innerWidth - view.r) / Math.max(180, innerHeight - view.b)));
  return clamp(Math.min(Math.tan(vfov / 2) / Math.tan(12 * deg), Math.tan(hfov / 2) / Math.tan(15 * deg)), 1, zoom.max);
}
document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => { const v = VIEWS[b.dataset.view]; look.yawT = v.yaw; look.pitchT = v.pitch; setZoom(v.zoom ?? panelZoom()); hideHint(); }));
canvas.addEventListener('wheel', (e) => { e.preventDefault(); setZoom(zoom.t * Math.exp(-e.deltaY * 0.0016)); hideHint(); }, { passive: false });
addEventListener('keydown', (e) => {
  if (e.target.closest && e.target.closest('button, #study, input, a')) return;
  if (e.key === '+' || e.key === '=') setZoom(zoom.t * 1.25); else if (e.key === '-' || e.key === '_') setZoom(zoom.t / 1.25); else if (e.key === '0') setZoom(1); else return;
  e.preventDefault(); hideHint();
});

// ---------- page furniture ----------
const hint = $('#hint'); let hintT = null;
function hideHint() { if (hint && !hint.classList.contains('gone')) { hint.classList.add('gone'); } }
const drone = new Drone(), soundBtn = $('#sound');
storm.audio = new StormSound(drone);
soundBtn.addEventListener('click', () => { if (drone.on) { drone.stop(); storm.audio.hush(); } else drone.start(); soundBtn.setAttribute('aria-pressed', String(drone.on)); soundBtn.textContent = drone.on ? 'Sound on' : 'Sound off'; document.body.classList.toggle('sound-on', drone.on); });
// on a phone a card in the middle covers that button: while the sound is on, the card has its own
document.addEventListener('click', (e) => { if (e.target.closest?.('[data-act=sound]')) soundBtn.click(); });
const fade = $('#fade');
$('#exit').addEventListener('click', () => {
  storm.clear(); drone.stop(); fade.classList.remove('out'); fade.classList.add('in');
  setTimeout(() => { location.href = '../course/judgment/'; }, 650);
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
  onLayout: () => placePicture(),
});

// ---------- size ----------
// The question panel covers part of the window (the right side, or the bottom on a phone). The camera keeps its
// seat but shifts its centre of view into the part you can still see, so the windshield stays centred there.
const view = { r: 0, b: 0, w: 0, h: 0, z: 1 };
function applyView(inR, inB) {
  const W = innerWidth, H = innerHeight, vw = Math.max(240, W - inR), vh = Math.max(180, H - inB);
  // keep at least ~84 degrees across the visible part, so a phone held upright still sees the panel, the nose and the sky
  const vfov = clamp(2 * Math.atan(Math.tan((84 * deg) / 2) / (vw / vh)) / deg, 62, 98) * deg;
  const f = ((vh / 2) / Math.tan(vfov / 2)) * zoom.v, Wf = W + inR, Hf = H + inB, fov = (2 * Math.atan((Hf / 2) / f)) / deg;
  for (const c of [farCam, nearCam]) {
    c.aspect = Wf / Hf; c.fov = fov;
    if (inR || inB) c.setViewOffset(Wf, Hf, inR, inB, W, H); else c.clearViewOffset();
    c.updateProjectionMatrix();
  }
  Object.assign(view, { r: inR, b: inB, w: W, h: H, z: zoom.v });
}
function resize() { renderer.setSize(innerWidth, innerHeight, false); const i = study.inset(); applyView(i.right, i.bottom); placePicture(); }
// no 3D: the picture fills the part of the window that the questions leave free
function placePicture() { const el = document.getElementById('fb3d'); if (el && isFallback()) { const i = study.inset(); el.style.right = `${Math.round(i.right)}px`; el.style.bottom = `${Math.round(i.bottom)}px`; } }
addEventListener('resize', resize); resize();

// ---------- loop ----------
const attQ = new THREE.Quaternion(), attE = new THREE.Euler();
const clock = new THREE.Clock(); let t = 0, frames = 0, renderEvery = 1;   // tests on a software renderer may draw less often
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.25); t += dt;
  // follow the question panel as it opens, closes or changes height
  const want = study.inset(), kv = 1 - Math.exp(-dt * 9);
  const nr = Math.abs(want.right - view.r) < 0.5 ? want.right : view.r + (want.right - view.r) * kv;
  const nb = Math.abs(want.bottom - view.b) < 0.5 ? want.bottom : view.b + (want.bottom - view.b) * kv;
  zoom.v = Math.abs(zoom.t - zoom.v) < 0.002 ? zoom.t : zoom.v + (zoom.t - zoom.v) * (1 - Math.exp(-dt * 8));
  if (nr !== view.r || nb !== view.b || view.w !== innerWidth || view.h !== innerHeight || view.z !== zoom.v) applyView(nr, nb);
  // smooth, damped looking (the seat itself never moves)
  const k = 1 - Math.exp(-dt * 10);
  look.yaw += (look.yawT - look.yaw) * k; look.pitch += (look.pitchT - look.pitch) * k;
  // when the question sheet covers the bottom of a phone screen, tilt the view up a little so the windshield fills what is left
  const tilt = clamp(view.b / innerHeight, 0, 0.7) * 16 * deg;
  for (const c of [farCam, nearCam]) { c.position.copy(EYE); c.rotation.set(look.pitch + tilt, -look.yaw - Math.PI / 2, 0); }
  // the airplane's own small pitch and bank: the world outside tilts the other way around the seat
  fly(t, dt);
  attQ.setFromEuler(attE.set(flight.bank * deg, 0, flight.pitch * deg, 'YZX')); farCam.quaternion.premultiply(attQ);
  // the world slides backward under and around the airplane
  ground.uniforms.uOff.value.x += SPEED * dt;
  scenery.step(ground.uniforms.uOff.value, EYE);
  clouds.step(dt, ground.uniforms.uSh.value, EYE);
  storm.step(dt);
  sky.position.copy(EYE);
  disc.rotation.z = (disc.rotation.z - dt * 1.3) % (Math.PI * 2);   // slow stroboscopic sweep, not the true 40 rev/s
  applyState(plane, dt);
  if (frames % renderEvery === 0) { renderer.clear(); renderer.render(outside, farCam); renderer.clearDepth(); renderer.render(inside, nearCam); }
  if (++frames === 3) { threeReady(); fade.classList.add('out'); setTimeout(() => (hintT = setTimeout(hideHint, 9000)), 0); }
}
renderer.compile(outside, farCam); renderer.compile(inside, nearCam);
frame();
initFallback({ page: 'cockpit', host: document.body, cls: 'cp-fb', what: 'every question and the test',
  alt: (box) => { box.innerHTML = '<figure><img src="seat.webp" width="1200" height="750" alt="The view from the left seat: the instruments below, and farmland under a blue sky ahead."><figcaption>What you would see from the left seat.</figcaption></figure>'; },
  onShow: () => { fade.classList.add('out'); placePicture(); } });

// test and debug hooks
window.__cockpit = { look, VIEWS, zoom, flight, setZoom, scenery, plane, clouds, ground, storm, study, sky, eye: EYE, farCam, nearCam, speed: SPEED, get t() { return t; }, get view() { return { ...view }; }, set renderEvery(n) { renderEvery = Math.max(1, n | 0); }, setLook: (yaw, pitch) => { look.yaw = look.yawT = yaw; look.pitch = look.pitchT = pitch; } };
