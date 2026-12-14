// Section 8, Airspace: the 3D "airspace cake". The fictional region of region.json as a slab of land on a plinth in
// the homepage's dark studio, with every piece of airspace over it as a see-through shell: Class B and C as
// upside-down wedding cakes, Class D as a dashed cylinder, the Class E floors as sheets that follow the ground with
// Class G underneath, Class A as a lid at 18,000 ft, special use airspace as hatched boxes, a TFR in red.
// One unit is one nautical mile on the ground; heights are stretched VEX times (geo.js), land and airspace alike,
// so every "above the ground" and "MSL" relation stays true. The Cessna is drawn far larger than true scale.
//
//   const s = await createScene({ canvas, labels });   s.setView('b');   s.highlight('b-shelf1');   s.on('pick', (id) => ...)
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { REGION, BOUNDS, VEX, ftToUnits, heightGrid, eFloorAgl, inShape, STYLE, AIRSPACE, D2R } from './geo.js';
import { studioEnv } from '../home/stage.js';
import { loadPlane2 } from '../plane2.js';
import { canWebGL } from '../fallback3d.js';
import { buildLand } from './scene3d-land.js';
import { buildAirspace } from './scene3d-shells.js';

export const VEX_3D = VEX;                                        // how many times taller than true everything is drawn
const U = (ft) => ftToUnits(ft, VEX_3D);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const srgb = (hex) => { const o = {}; new THREE.Color(hex).getRGB(o, THREE.SRGBColorSpace); return new THREE.Vector3(o.r, o.g, o.b); };
const [X0, Y0, X1, Y1] = BOUNDS, CX = (X0 + X1) / 2, CY = (Y0 + Y1) / 2;

// Where the camera stands for each piece of region.json. target: [x east, y north, feet MSL]; az: the compass bearing
// from the target to the camera (180: the camera is south of it, looking north); el: degrees above level; dist: NM
// from the target; fit: the narrowest picture (width / height) that shows it all at that distance (the camera backs away on narrower ones).
export const POSES = {
  all: { target: [10, -6, 3000], az: 196, el: 33, dist: 222, fit: 1.5 },
  b:   { target: [36, -6, 5200], az: 218, el: 17, dist: 118, fit: 1.45 },
  c:   { target: [6, -26, 2800], az: 204, el: 19, dist: 62, fit: 1.4 },
  d:   { target: [0, 0.6, 2500], az: 208, el: 20, dist: 38, fit: 1.35 },
  eg:  { target: [-25, -2, 2300], az: 186, el: 13, dist: 60, fit: 1.45 },
  sua: { target: [-22, -3, 6500], az: 152, el: 27, dist: 150, fit: 1.4 },
  tfr: { target: [-13.5, -0.4, 4600], az: 118, el: 19, dist: 50, fit: 1.35 },
  a:   { target: [11, -3, 11500], az: 200, el: 7, dist: 250, fit: 1.6 },
};
const LAYERS0 = { b: true, c: true, d: true, esfc: true, e: true, g: true, a: true, veil: true, sua: true, tfr: false };
// one short tag per group: what it says, the element a click on it picks, where it stands
const GROUP_TAGS = [
  { id: 'b', text: 'Class B', pick: 'b-core', kind: 'B', at: () => [40, -6, 10000], up: 0.5 },
  { id: 'c', text: 'Class C', pick: 'c-core', kind: 'C', at: () => [6, -26, 5200], up: 0.4 },
  { id: 'd', text: 'Class D', pick: 'd-xyz', kind: 'D', at: () => [0, 0, 4000], up: 0.35 },
  { id: 'esfc', text: 'Class E to the surface', pick: 'e-sfc-xyn', kind: 'ESFC', at: (g) => [-3, 21, g(-3, 21) + 2600] },
  { id: 'e', text: 'Class E floor', pick: 'e1200', kind: 'E1200', at: (g) => [-36, 6.5, g(-36, 6.5) + 1200], prio: 3 },
  { id: 'g', text: 'Class G', pick: 'g', kind: 'G', at: (g) => [-21, -10, g(-21, -10) + 500], prio: 3 },
  { id: 'a', text: 'Class A', pick: 'a', kind: 'A', at: () => [X0 + 9, Y1 - 4, 18000], prio: 2 },
  { id: 'veil', text: 'Mode C veil', pick: 'b-veil', kind: 'VEIL', at: (g) => [14, 9, g(14, 9) + 300], prio: 3 },
  { id: 'r-9001', text: 'Restricted R-9001', pick: 'r-9001', kind: 'R', at: () => [-31, -25, 10000], up: 0.3 },
  { id: 'p-901', text: 'Prohibited P-901', pick: 'p-901', kind: 'P', at: () => [-10, -20, 5000], up: 0.3 },
  { id: 'moa-coyote', text: 'Coyote MOA', pick: 'moa-coyote', kind: 'MOA', at: () => [-29, 22, 5000] },
  { id: 'a-901', text: 'Alert A-901', pick: 'a-901', kind: 'ALERT', at: () => [-7.2, -9.4, 6000], up: 0.3 },
  { id: 'tfr-fire', text: 'TFR', pick: 'tfr-fire', kind: 'TFR', at: () => [-14, -0.6, 8000], up: 0.3 },
];
const TAG_CSS = `:where(.as-tags){position:absolute;inset:0;overflow:hidden;pointer-events:none;font:600 12px/1.2 "Inter Tight","B612",system-ui,sans-serif}
:where(.as-tag){position:absolute;left:0;top:0;white-space:nowrap;padding:4px 9px 4px 8px;border-radius:7px;background:rgba(9,18,28,.8);color:#e9eff3;border:1px solid rgba(255,255,255,.14);border-left:3px solid var(--c,#8BBDF2);box-shadow:0 6px 18px -10px rgba(0,0,0,.8);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);will-change:transform;transition:opacity .18s}
:where(.as-tag.is-off){visibility:hidden;opacity:0;pointer-events:none}
:where(.as-tag-group){pointer-events:auto;cursor:pointer;font-size:12.5px;letter-spacing:.01em}
:where(.as-tag-group.is-on){background:rgba(16,30,46,.95);border-color:var(--c);color:#fff}
:where(.as-tag-apt){font-weight:500;font-size:11px;padding:2px 6px;background:rgba(9,18,28,.62);border-left-width:1px;color:#cfd9e1}
:where(.as-tag-apt b){font-weight:700;color:#fff;margin-right:4px}
:where(.as-tag-alt){font-size:11px;padding:2px 7px;background:rgba(9,18,28,.9);border-left-width:2px}
:where(.as-tag-plane){font-size:11px;padding:2px 7px;border-left-color:#fff}
:where(.as-tag-scale){font-size:10.5px;font-weight:500;padding:1px 6px;background:rgba(9,18,28,.5);border-color:transparent;border-left:1px solid rgba(255,255,255,.5);color:#b9c6d0}`;

export async function createScene({ canvas, labels = null, models = (typeof window !== 'undefined' && window.__AA_MODELS) || 'models/', onProgress = () => {} } = {}) {
  if (!canWebGL()) throw new Error('nogl');
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = Math.min(innerWidth, innerHeight) < 620 || matchMedia('(pointer: coarse)').matches;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' }); } catch { throw new Error('nogl'); }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  canvas.style.touchAction = 'none';
  const scene = new THREE.Scene();
  { const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(studioEnv(), 0.02).texture; pm.dispose(); }
  scene.environmentIntensity = 0.55;
  const camera = new THREE.PerspectiveCamera(30, 1.5, 1, 5000);

  // ---------------------------------------------------------------- the studio: the homepage's dark room, six times the size
  const M = { top: '#08131c', hor: '#16293a', glow: '#2f5470', key: '#fff3e2', rim: '#9cc4ff', hemiS: '#b7d3ee', hemiG: '#2a2418' };
  scene.fog = new THREE.Fog(new THREE.Color(M.hor), 110, 640);
  const backdrop = new THREE.Mesh(new THREE.SphereGeometry(2400, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { top: { value: srgb(M.top) }, hor: { value: srgb(M.hor) }, glow: { value: srgb(M.glow) }, glowDir: { value: new THREE.Vector3(0.25, 0.1, -1).normalize() } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 top, hor, glow, glowDir; varying vec3 vD;
      void main(){ vec3 d = normalize(vD); float y = max(d.y, 0.0); vec3 c = mix(hor, top, smoothstep(0.0, 0.62, y));
        float g = pow(max(dot(d, glowDir), 0.0), 4.0); c = mix(c, glow, clamp(g, 0.0, 1.0) * smoothstep(0.0, 0.09, y) * (1.0 - smoothstep(0.15, 0.65, y)));
        gl_FragColor = vec4(c, 1.0); }` }));
  backdrop.renderOrder = -10; backdrop.position.set(CX, 0, -CY); scene.add(backdrop);
  const PH = 2.2;                                                  // the plinth's height; its top is sea level
  const floor = new THREE.Mesh(new THREE.CircleGeometry(1900, 96), new THREE.MeshStandardMaterial({ color: '#0a141c', roughness: 0.62, envMapIntensity: 0.3 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(CX, -PH, -CY); floor.receiveShadow = true; scene.add(floor);
  const key = new THREE.DirectionalLight(M.key, 3.0); key.position.set(CX - 95, 150, -CY + 105); key.target.position.set(CX, 0, -CY); key.castShadow = true;
  key.shadow.mapSize.set(small ? 2048 : 4096, small ? 2048 : 4096); Object.assign(key.shadow.camera, { left: -86, right: 86, top: 70, bottom: -70, near: 20, far: 420 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.16; key.shadow.radius = 3;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(M.rim, 1.7); rim.position.set(CX + 84, 54, -CY - 108); rim.target.position.set(CX, 0, -CY); scene.add(rim, rim.target);
  scene.add(new THREE.HemisphereLight(M.hemiS, M.hemiG, 0.6));
  {                                                                 // the plinth, with the thin magenta light round its top edge
    const w = X1 - X0 + 5, d = Y1 - Y0 + 5, body = new THREE.Mesh(new THREE.BoxGeometry(w, PH, d), new THREE.MeshStandardMaterial({ color: '#0d1822', roughness: 0.3, metalness: 0.45, envMapIntensity: 0.6 }));
    body.material.fog = false; body.position.set(CX, -PH / 2 - 0.004, -CY); body.receiveShadow = true; body.castShadow = true; scene.add(body);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color: '#0b151d', roughness: 0.5, metalness: 0.3, envMapIntensity: 0.4 })); top.material.fog = false; top.rotation.x = -Math.PI / 2; top.position.set(CX, -0.002, -CY); top.receiveShadow = true; scene.add(top);
    const ringM = new THREE.MeshStandardMaterial({ color: '#2a0b1c', emissive: '#e0469a', emissiveIntensity: 1.4, fog: false });
    for (const [x, z, len, ry] of [[CX, -CY + d / 2, w, 0], [CX, -CY - d / 2, w, 0], [CX + w / 2, -CY, d, Math.PI / 2], [CX - w / 2, -CY, d, Math.PI / 2]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(len + 0.2, 0.16, 0.16), ringM); b.position.set(x, -0.2, z); b.rotation.y = ry; scene.add(b); }
  }
  onProgress(0.1, 'studio');
  await new Promise((r) => setTimeout(r, 0));

  // ---------------------------------------------------------------- the land and the airspace
  const land = buildLand({ U, px: small ? 16 : 24, anisotropy: Math.min(8, renderer.capabilities.getMaxAnisotropy()) }); scene.add(land.group);
  const G = heightGrid(0.25), groundFt = (x, y) => G.sample(x, y);
  onProgress(0.45, 'land');
  await new Promise((r) => setTimeout(r, 0));
  const air = buildAirspace({ U, groundU: land.groundU }); scene.add(air.root);
  const els = air.els;
  onProgress(0.7, 'airspace');

  // ---------------------------------------------------------------- tags (HTML over the canvas)
  if (!labels) { labels = document.createElement('div'); (canvas.parentElement || document.body).appendChild(labels); const cs = getComputedStyle(canvas.parentElement || document.body); if (cs.position === 'static') (canvas.parentElement || document.body).style.position = 'relative'; }
  labels.classList.add('as-tags');
  if (!document.getElementById('as-tag-css')) { const st = document.createElement('style'); st.id = 'as-tag-css'; st.textContent = TAG_CSS; document.head.prepend(st); }
  const tags = [];
  const mkTag = (cls, html, pos, prio, o = {}) => { const el = document.createElement('div'); el.className = 'as-tag ' + cls; el.innerHTML = html; el.classList.add('is-off'); if (o.color) el.style.setProperty('--c', o.color); if (o.id) el.dataset.id = o.id; labels.appendChild(el);
    const t = { ...o, el, pos, prio, on: true, off: true, w: 0, h: 0 }; tags.push(t); return t; };
  const W3 = (x, y, ft) => new THREE.Vector3(x, U(ft), -y);
  const groupTags = new Map();
  for (const gt of GROUP_TAGS) { const [x, y, ft] = gt.at(groundFt), t = mkTag('as-tag-group', gt.text, W3(x, y, ft).add(new THREE.Vector3(0, gt.up || 0, 0)), gt.prio || 5, { color: STYLE[gt.kind].glow, id: gt.id, pick: gt.pick, layer: els.get(gt.pick)?.layer });
    t.el.addEventListener('click', (e) => { e.stopPropagation(); emit('pick', gt.pick, { tag: true, group: gt.id }); }); groupTags.set(gt.id, t); }
  for (const ap of REGION.airports) mkTag('as-tag-apt', `<b>${ap.id}</b>${ap.name}`, W3(ap.x, ap.y, ap.elev + 150), ap.tower === 'none' ? 1 : 2, { color: ap.tower === 'none' ? STYLE.C.glow : STYLE.B.glow, below: true });
  const altTags = []; for (const el of els.values()) for (const tg of el.tags) { const t = mkTag('as-tag-alt', tg.text, tg.pos, 8, { color: STYLE[el.kind].glow, owner: el, what: tg.what, hideClosed: el.id === 'd-xyz' && tg.what === 'ceil' }); t.on = false; altTags.push(t); }
  const scaleTags = [mkTag('as-tag-scale', '18,000 ft MSL', new THREE.Vector3(), 0.5, {}), mkTag('as-tag-scale', '10,000 ft MSL', new THREE.Vector3(), 0.4, {}), mkTag('as-tag-scale', 'Sea level', new THREE.Vector3(), 0.3, {})];
  const planeTag = mkTag('as-tag-plane', '', new THREE.Vector3(), 7, {}); planeTag.on = false;

  // ---------------------------------------------------------------- the Cessna (far larger than true scale)
  const plane = { holder: new THREE.Group(), yaw: new THREE.Group(), pitch: new THREE.Group(), roll: new THREE.Group(), np: null, at: null, tw: null, drop: null, ringG: null };
  plane.holder.add(plane.yaw); plane.yaw.add(plane.pitch); plane.pitch.add(plane.roll); plane.holder.visible = false; scene.add(plane.holder);
  {
    const dm = new THREE.LineDashedMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, dashSize: 0.22, gapSize: 0.16, depthWrite: false, toneMapped: false });
    plane.drop = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, -1, 0)]), dm); plane.drop.computeLineDistances(); plane.drop.visible = false; plane.drop.renderOrder = 1500; scene.add(plane.drop);
    plane.ringG = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 48), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8 }));
    plane.ringG.rotation.x = -Math.PI / 2; plane.ringG.visible = false; plane.ringG.renderOrder = 1500; scene.add(plane.ringG);
  }
  const planeReady = loadPlane2({ base: models }).then((np) => {
    plane.np = np; Object.assign(np.T, { master: 1, nav_lights: 1, beacon: 1, strobe: 1 }); Object.assign(np.P, { master: 1, nav_lights: 1, beacon: 1, strobe: 1 });
    np.eng.ext = (dt) => { np.P.rpm = np.T.rpm = 2300; np.P.prop_angle = (np.P.prop_angle + 2300 * 6 * dt) % 360; };
    np.group.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    np.group.position.set(2.7, -1.25, 0); plane.roll.add(np.group); np.step(0.05, 0); invalidate();
  }).catch((e) => { console.warn('airspace scene: the airplane model did not load', e); });

  // ---------------------------------------------------------------- camera and controls
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.09, rotateSpeed: 0.55, zoomSpeed: 0.9, panSpeed: 0.8, screenSpacePanning: false, minDistance: 7, maxDistance: 460, minPolarAngle: 8 * D2R, maxPolarAngle: 86.5 * D2R });
  const pose = { t: new THREE.Vector3(CX, U(3000), -CY), az: 196, el: 33, dist: 222 };
  const place = (p) => { const a = p.az * D2R, e = p.el * D2R; camera.position.set(p.t.x + p.dist * Math.cos(e) * Math.sin(a), p.t.y + p.dist * Math.sin(e), p.t.z - p.dist * Math.cos(e) * Math.cos(a)); controls.target.copy(p.t); camera.lookAt(p.t); };
  const readPose = () => { const d = camera.position.clone().sub(controls.target), dist = d.length(); pose.t.copy(controls.target); pose.dist = dist; pose.el = Math.asin(clamp(d.y / dist, -1, 1)) / D2R; pose.az = (Math.atan2(d.x, -d.z) / D2R + 360) % 360; };
  let camTw = null, userMoved = false;
  controls.addEventListener('start', () => { camTw = null; userMoved = true; });
  controls.addEventListener('change', () => invalidate());
  const fitDist = (p) => { const asp = camera.aspect, f = p.fit || 1.45; return p.dist * clamp(f / asp, 1, 2.1); };
  let lastView = 'all';
  function setView(v, { animate = true } = {}) {
    let p = v, piece = null;
    if (typeof v === 'string') { p = POSES[v]; piece = REGION.pieces.find((q) => q.id === v); if (!p) throw new Error('no view ' + v); lastView = v; } else lastView = null;
    const to = { t: W3(p.target[0], p.target[1], p.target[2] || 0), az: p.az, el: clamp(p.el, 4, 82), dist: fitDist(p) };
    if (piece && piece.plane) setPlane(piece.plane, { animate }); else if (piece && !piece.plane && typeof v === 'string') setPlane(null);
    userMoved = false;
    if (!animate || reduced()) { camTw = null; Object.assign(pose, { az: to.az, el: to.el, dist: to.dist }); pose.t.copy(to.t); place(pose); controls.update(); invalidate(); return; }
    readPose(); const from = { t: pose.t.clone(), az: pose.az, el: pose.el, dist: pose.dist }; to.az = from.az + ((to.az - from.az + 540) % 360) - 180;
    camTw = { from, to, t: 0, T: 1.25 }; invalidate();
  }

  // ---------------------------------------------------------------- state: layers, highlight, tower, TFR
  const layers = { ...LAYERS0 }; let towerOpen = true, tw = 1, footOn = true, time = 0;
  const hi = new Set(), hov = new Set();
  const HI_GAIN = { A: 5.5, VEIL: 3.6, MOA: 2.4, E1200: 3.4, E700: 2.6 };
  const idsOf = (id) => { if (!id) return []; if (els.has(id)) return [id]; const byGroup = [...els.values()].filter((e) => e.a.group === id); return (byGroup.length ? byGroup : [...els.values()].filter((e) => e.layer === id)).map((e) => e.id); };
  let gOn = 0, gT = 0;                                              // Class G lit: the sheets above it glow in its color
  function retarget() {
    const any = hi.size > 0, gHi = hi.has('g'), gHov = hov.has('g');
    for (const el of els.values()) {
      const isSheet = el.kind === 'E700' || el.kind === 'E1200';
      let t = any ? (hi.has(el.id) || (gHi && isSheet) ? 1 : -1) : 0; if ((hov.has(el.id) || (gHov && isSheet)) && t < 1) t = Math.max(t, 0) + 0.45;
      el.emT = t;
      const stack = el.a.group === 'b' || el.a.group === 'c'; el.soloT = stack && hi.has(el.id) && !idsOf(el.a.group).every((i) => hi.has(i)) ? 1 : 0;
    }
    gT = gHi ? 1 : gHov ? 0.5 : 0;
    for (const t of altTags) { const o = t.owner, stack = o.a.group === 'b' || o.a.group === 'c'; t.on = hi.has(o.id) && !!layers[o.layer] && (t.what !== 'ceil' || !stack || !!o.soloT || idsOf(o.a.group).at(-1) === o.id); }
    for (const [id, t] of groupTags) t.el.classList.toggle('is-on', idsOf(id).some((i) => hi.has(i)) || (id === 'e' && [...hi].some((i) => els.get(i)?.kind === 'E700')));
    invalidate();
  }
  function highlight(id) { hi.clear(); for (const i of idsOf(id)) hi.add(i); retarget(); }
  function setHover(id) { hov.clear(); for (const i of idsOf(id)) hov.add(i); retarget(); }
  function setLayers(o = {}) { Object.assign(layers, o); for (const el of els.values()) el.group.visible = !!layers[el.layer]; for (const t of tags) if (t.layer) t.on = !!layers[t.layer]; retarget(); }
  const setTfr = (on) => setLayers({ tfr: !!on });
  function setTower(open) { towerOpen = !!open; const t = groupTags.get('d'); t.el.textContent = towerOpen ? 'Class D' : 'Class E to the surface (tower closed)'; t.el.style.setProperty('--c', STYLE[towerOpen ? 'D' : 'ESFC'].glow); t.w = 0;
    invalidate(); }
  function setGround(cv, { footprints = false } = {}) { land.setMap(cv || null); footOn = cv ? !!footprints : true; invalidate(); }

  // every frame that something is changing: ease each element toward its target and write it into its materials
  function styleStep(dt) {
    let busy = false; const k = Math.min(1, dt * 9), go = (v, t) => (Math.abs(t - v) < 0.004 ? t : v + (t - v) * k);
    const tw0 = tw; tw = reduced() ? (towerOpen ? 1 : 0) : go(tw, towerOpen ? 1 : 0); if (tw !== tw0) busy = true;
    const g0 = gOn; gOn = go(gOn, gT); if (gOn !== g0) busy = true;
    const pulsing = layers.tfr && !reduced(), pulse = pulsing ? 0.5 + 0.5 * Math.sin(time * 2.4) : 0.5;
    for (const el of els.values()) {
      const e0 = el.em, s0 = el.solo; el.em = go(el.em, el.emT); el.solo = go(el.solo, el.soloT); if (el.em !== e0 || el.solo !== s0) busy = true;
      const em = el.em, hg = HI_GAIN[el.kind] || 2.3, gf = em >= 0 ? 1 + (hg - 1) * Math.min(1, em) : 1 + 0.62 * em, gl = em >= 0 ? 1 : 1 + 0.62 * em, wl = 1 + 0.5 * clamp(em, 0, 1);
      for (const p of el.parts) {
        let vis = (p.solo ? el.solo : 1) * (p.when === 'open' ? tw : p.when === 'closed' ? 1 - tw : 1); if (p.foot && !footOn) vis = 0;
        p.obj.visible = vis > 0.01; if (!p.obj.visible) continue;
        if (p.sheet) { const u = p.obj.material.uniforms; u.uGain.value = gf; u.uMix.value = gOn; }
        else if (p.fill) { const u = p.obj.material.uniforms; u.uGain.value = gf * vis; u.uPulse.value = el.kind === 'TFR' ? 0.3 * (pulse - 0.5) : 0; }
        else if (p.band) p.obj.material.uniforms.uGain.value = (em >= 0 ? 1 + 0.5 * em : 1 + 0.55 * em) * vis;
        else if (p.line) { p.obj.material.opacity = clamp(p.base * gl * vis * (p.pulse ? 0.55 + 0.45 * pulse : 1), 0, 1); p.obj.material.linewidth = p.width * wl * (p.pulse ? 0.9 + 0.5 * pulse : 1); }
      }
    }
    const any = hi.size > 0, kindsHi = new Set([...hi].map((i) => els.get(i).kind)), cu = air.cutMat.uniforms;
    const tg = !layers.g ? 0 : kindsHi.has('G') ? 2.3 : any ? 0.5 : 1 + 0.6 * gOn, te = !layers.e ? 0 : (kindsHi.has('E1200') || kindsHi.has('E700')) ? 2.6 : any ? 0.6 : 1, ta = !layers.a ? 0 : kindsHi.has('A') ? 2.6 : any ? 0.7 : 1;
    for (const [u, t] of [[cu.uG, tg], [cu.uE, te], [cu.uA, ta]]) { const v0 = u.value; u.value = go(u.value, t); if (u.value !== v0) busy = true; }
    return busy || pulsing;
  }

  // ---------------------------------------------------------------- the airplane: where it is, and the jump to the next place
  const hdgYaw = (h) => (90 - h) * D2R;
  function poseAirplane(x, y, alt, hdg, pitch = 0, bank = 0) { plane.holder.position.set(x, U(alt), -y); plane.yaw.rotation.y = hdgYaw(hdg); plane.pitch.rotation.z = pitch; plane.roll.rotation.x = bank; plane.cur = { x, y, alt, hdg }; }
  function setPlane(p, { animate = true } = {}) {
    if (!p) { plane.at = null; plane.tw = null; plane.holder.visible = plane.drop.visible = plane.ringG.visible = false; planeTag.on = false; invalidate(); return; }
    const from = plane.cur && plane.holder.visible ? { ...plane.cur } : null; plane.at = { ...p }; plane.holder.visible = plane.drop.visible = plane.ringG.visible = true; planeTag.on = true;
    planeTag.el.textContent = `${Math.round(p.alt).toLocaleString('en-US')} ft MSL`; planeTag.w = 0;
    if (!animate || reduced() || !from || Math.hypot(from.x - p.x, from.y - p.y) < 0.05) { plane.tw = null; poseAirplane(p.x, p.y, p.alt, p.hdg); invalidate(); return; }
    const d = Math.hypot(p.x - from.x, p.y - from.y); plane.tw = { from, to: { ...p }, t: 0, T: clamp(0.9 + d / 45, 1.1, 2.4), bump: clamp(d * 110, 600, 5200), course: (Math.atan2(p.x - from.x, p.y - from.y) / D2R + 360) % 360 }; invalidate();
  }
  const turn = (a, b, t) => a + (((b - a + 540) % 360) - 180) * t;
  function planeStep(dt) {
    if (!plane.holder.visible) return false; let busy = false;
    if (plane.tw) { const w = plane.tw; w.t = Math.min(1, w.t + dt / w.T); const k = ease(w.t), f = w.from, t = w.to;
      const hdg = w.t < 0.5 ? turn(f.hdg, w.course, ease(clamp(w.t / 0.28, 0, 1))) : turn(w.course, t.hdg, ease(clamp((w.t - 0.62) / 0.38, 0, 1)));
      poseAirplane(f.x + (t.x - f.x) * k, f.y + (t.y - f.y) * k, f.alt + (t.alt - f.alt) * k + w.bump * Math.sin(Math.PI * k), hdg, 0.5 * Math.cos(Math.PI * k) * clamp(w.bump / 9000, 0, 0.3), 0);
      if (w.t >= 1) { plane.tw = null; poseAirplane(t.x, t.y, t.alt, t.hdg); } busy = true; }
    // a steady size on the screen (clamped), a dashed line down to the ground under it, and a ring there
    const c = plane.cur, d = camera.position.distanceTo(plane.holder.position), span = clamp(clamp(size.h * 0.085, 40, 74) * 2 * d * Math.tan(camera.fov * D2R / 2) / size.h, 0.5, 9);   // about 60 px of wingspan plane.holder.scale.setScalar(span / 11);
    const gy = Math.max(land.groundU(clamp(c.x, X0, X1), clamp(c.y, Y0, Y1)), 0) + 0.05, p = plane.holder.position, a = plane.drop.geometry.attributes.position;
    a.setXYZ(0, p.x, p.y - span * 0.08, p.z); a.setXYZ(1, p.x, gy, p.z); a.needsUpdate = true; plane.drop.computeLineDistances(); plane.drop.geometry.computeBoundingSphere();
    plane.ringG.position.set(p.x, gy, p.z); plane.ringG.scale.setScalar(span * 0.2);
    planeTag.pos.set(p.x, p.y + span * 0.2, p.z);
    if (plane.np) plane.np.step(Math.min(dt, 0.05), time);
    return busy;
  }

  // ---------------------------------------------------------------- tags: where each one goes this frame
  const _v = new THREE.Vector3();
  function tagStep(w, h) {
    // the three height marks stand on the far corner of the block
    let far = null, fd = -1; for (const [x, y] of [[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]]) { const d = (camera.position.x - x) ** 2 + (camera.position.z + y) ** 2; if (d > fd) { fd = d; far = [x, y]; } }
    scaleTags[0].pos.set(far[0], U(18000), -far[1]); scaleTags[1].pos.set(far[0], U(10000), -far[1]); scaleTags[2].pos.set(far[0], 0, -far[1]);
    scaleTags[0].on = layers.a || layers.e; scaleTags[1].on = layers.e; scaleTags[2].on = false;
    const shown = [];
    for (const t of tags) {
      let on = t.on && !(t.hideClosed && !towerOpen); if (on) { _v.copy(t.pos).project(camera); on = _v.z > -1 && _v.z < 1 && Math.abs(_v.x) < 1.02 && Math.abs(_v.y) < 1.04; }
      if (!on) { if (!t.off) { t.off = true; t.el.classList.add('is-off'); } continue; }
      if (!t.w) { t.w = t.el.offsetWidth; t.h = t.el.offsetHeight; }
      const x = (_v.x * 0.5 + 0.5) * w, y = (-_v.y * 0.5 + 0.5) * h; t.sx = x; t.sy = y;
      t.box = t.below ? [x - t.w / 2, y + 5, x + t.w / 2, y + 5 + t.h] : [x - t.w / 2, y - 8 - t.h, x + t.w / 2, y - 8];
      t.rank = t.prio + (t.el.classList.contains('is-on') ? 6 : 0); shown.push(t);
    }
    shown.sort((a, b) => b.rank - a.rank); const kept = [];
    for (const t of shown) { const b = t.box; let ok = b[0] > -4 && b[2] < w + 4 && b[1] > -2 && b[3] < h + 2;
      if (ok) for (const o of kept) { const c = o.box; if (b[0] < c[2] + 3 && b[2] > c[0] - 3 && b[1] < c[3] + 2 && b[3] > c[1] - 2) { ok = false; break; } }
      if (ok) { kept.push(t); t.el.style.transform = `translate(${Math.round(b[0])}px,${Math.round(b[1])}px)`; if (t.off) { t.off = false; t.el.classList.remove('is-off'); } } else if (!t.off) { t.off = true; t.el.classList.add('is-off'); } }
  }

  // ---------------------------------------------------------------- the frame: only when something moved
  let raf = 0, last = 0, size = { w: 1, h: 1 }, frames = 0, lastMs = 0, idleWait = [];
  const stats = { get frames() { return frames; }, get lastMs() { return lastMs; } };
  function invalidate() { if (!raf && !dead) raf = requestAnimationFrame(frame); }
  function frame(now) {
    raf = 0; const dt = last ? Math.min(0.1, (now - last) / 1000) : 0.016; last = now; time += dt; let busy = false;
    if (camTw) { const w = camTw; w.t = Math.min(1, w.t + dt / w.T); const k = ease(w.t), lift = Math.sin(Math.PI * k) * clamp(w.from.t.distanceTo(w.to.t) * 0.22, 0, 26);
      pose.t.lerpVectors(w.from.t, w.to.t, k); pose.az = w.from.az + (w.to.az - w.from.az) * k; pose.el = w.from.el + (w.to.el - w.from.el) * k; pose.dist = w.from.dist + (w.to.dist - w.from.dist) * k + lift; place(pose);
      if (w.t >= 1) camTw = null; busy = true; controls.update(); }
    else if (controls.update()) busy = true;
    // the camera stays over the table and above the ground
    const tg = controls.target; tg.x = clamp(tg.x, X0 - 4, X1 + 4); tg.z = clamp(tg.z, -Y1 - 4, -Y0 + 4); tg.y = clamp(tg.y, 0, U(16000));
    const cx = camera.position.x, cy = -camera.position.z; if (cx > X0 && cx < X1 && cy > Y0 && cy < Y1) camera.position.y = Math.max(camera.position.y, land.groundU(cx, cy) + 0.7); else camera.position.y = Math.max(camera.position.y, 0.4);
    if (planeStep(dt)) busy = true;
    if (styleStep(dt)) busy = true;
    for (const m of air.sides) { const c = m.userData.cut; m.visible = _v.copy(camera.position).sub(c.point).dot(c.inward) > 0; }
    // back to front: the groups farthest from the camera are drawn first
    const order = [...els.values()].filter((e) => e.centre3).sort((a, b) => b.centre3.distanceToSquared(camera.position) - a.centre3.distanceToSquared(camera.position));
    order.forEach((e, i) => { if (e.rank !== i) { e.rank = i; for (const p of e.parts) if (p.fill && !p.sheet) p.obj.renderOrder = 100 + i * 10 + (p.order0 - 10); } });
    const t0 = performance.now(); renderer.render(scene, camera); lastMs = performance.now() - t0; frames++;
    tagStep(size.w, size.h);
    if (busy) invalidate(); else { const w = idleWait; idleWait = []; for (const r of w) r(); }
  }
  for (const el of els.values()) { const s = el.a.shape; if (el.kind === 'A' || el.kind === 'E1200' || el.kind === 'G') continue; const c = el.centre || [s.cx, s.cy]; el.centre3 = W3(c[0], c[1], 4000); for (const p of el.parts) if (p.fill) p.order0 = p.obj.renderOrder; }
  // settled: nothing left to animate (the TFR's slow pulse does not count)
  const idle = () => new Promise((res) => { const chk = () => { if (!camTw && !plane.tw && [...els.values()].every((e) => Math.abs(e.em - e.emT) < 0.01 && Math.abs(e.solo - e.soloT) < 0.01) && Math.abs(tw - (towerOpen ? 1 : 0)) < 0.01) requestAnimationFrame(() => requestAnimationFrame(res)); else { invalidate(); setTimeout(chk, 60); } }; chk(); });

  function resize() { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; size = { w, h }; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    if (lastView && !userMoved && !camTw) { const p = POSES[lastView]; pose.dist = fitDist(p); pose.t.copy(W3(p.target[0], p.target[1], p.target[2])); pose.az = p.az; pose.el = p.el; place(pose); controls.update(); }
    for (const t of tags) t.w = 0; invalidate(); }
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => resize()) : null; if (ro) ro.observe(canvas);

  // ---------------------------------------------------------------- picking
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), handlers = { pick: [], hover: [] };
  const emit = (ev, ...a) => { for (const f of handlers[ev]) f(...a); };
  const shownObj = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
  function pickAt(cx, cy) {
    const r = canvas.getBoundingClientRect(); ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(air.pick, false).filter((h) => shownObj(h.object));
    const solid = hits.find((h) => !h.object.userData.pri); if (solid) return solid.object.userData.id;
    // the sheets: walk down the ray to where it meets the Class E floor (or the ground, inside a surface area)
    if (layers.e) { const o = ray.ray.origin, d = ray.ray.direction; let prev = null;
      for (let s = 0; s < 900; s += 0.35) { const x = o.x + d.x * s, y = -(o.z + d.z * s), h = o.y + d.y * s; if (h < 0) break; if (x < X0 || x > X1 || y < Y0 || y > Y1) { prev = null; continue; }
        const f = eFloorAgl(x, y), top = U(groundFt(x, y) + f); if (h <= top) { if (f === 0 || prev === null && h < top - 0.4) break; const a = AIRSPACE.find((q) => q.kind === 'E700' && inShape(q.shape, x, y)); return f === 700 && a ? a.id : 'e1200'; } prev = h; } }
    const veil = hits.find((h) => h.object.userData.pri === 1); if (veil) return veil.object.userData.id;
    const side = hits.find((h) => h.object.userData.pri === 2); if (side) { const p = side.point, x = clamp(p.x, X0, X1), y = clamp(-p.z, Y0, Y1), alt = p.y / U(1), g = groundFt(x, y), f = eFloorAgl(x, y); if (alt >= g) return alt >= 18000 ? (layers.a ? 'a' : null) : alt < g + f ? (layers.g ? 'g' : null) : layers.e ? 'e1200' : null; }
    const lid = hits.find((h) => h.object.userData.pri === 3); return lid ? lid.object.userData.id : null;
  }
  let down = null, hoverId = null, hoverRaf = 0, lastMove = null;
  const onDown = (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; };
  const onUp = (e) => { if (!down || down.id !== e.pointerId) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), dt = performance.now() - down.t; down = null; if (moved < 7 && dt < 700) emit('pick', pickAt(e.clientX, e.clientY), {}); };
  const onMove = (e) => { if (e.pointerType !== 'mouse' || e.buttons) return; lastMove = e; if (!hoverRaf) hoverRaf = requestAnimationFrame(() => { hoverRaf = 0; const id = pickAt(lastMove.clientX, lastMove.clientY); if (id !== hoverId) { hoverId = id; canvas.style.cursor = id ? 'pointer' : 'grab'; emit('hover', id); } }); };
  const onLeave = () => { if (hoverId !== null) { hoverId = null; canvas.style.cursor = 'grab'; emit('hover', null); } };
  canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointerup', onUp); canvas.addEventListener('pointermove', onMove); canvas.addEventListener('pointerleave', onLeave); canvas.style.cursor = 'grab';

  // ---------------------------------------------------------------- start
  let dead = false;
  setLayers({}); resize(); setView('all', { animate: false });
  renderer.shadowMap.needsUpdate = true; frame(performance.now());
  onProgress(1, 'ready');
  function project(x, y, ft = 0) { _v.copy(W3(x, y, ft)).project(camera); return { x: (_v.x * 0.5 + 0.5) * size.w, y: (-_v.y * 0.5 + 0.5) * size.h, visible: _v.z > -1 && _v.z < 1 }; }
  function dispose() { dead = true; cancelAnimationFrame(raf); if (ro) ro.disconnect(); controls.dispose(); canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointerup', onUp); canvas.removeEventListener('pointermove', onMove); canvas.removeEventListener('pointerleave', onLeave);
    for (const t of tags) t.el.remove(); land.dispose(); scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) for (const m of [].concat(o.material)) m.dispose(); }); renderer.dispose(); }
  return { setView, highlight, setHover, setTower, setTfr, setPlane, setLayers, setGround, project, resize, dispose, idle, planeReady, pickAt, invalidate, stats, vex: VEX_3D, poses: POSES,
    on(ev, cb) { handlers[ev].push(cb); return () => { handlers[ev] = handlers[ev].filter((f) => f !== cb); }; },
    get layers() { return { ...layers }; }, get towerOpen() { return towerOpen; }, camera, controls, scene, renderer };
}
