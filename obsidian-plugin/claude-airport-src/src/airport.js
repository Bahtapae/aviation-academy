// Claude Airport: a 3D diorama airport that shows Claude's work as bots.
// Everything is built from code (no model files), so it works offline inside Obsidian.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { mergeVertices, mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export const STATE_COLOR = { working: '#FFB547', done: '#41D38A', waiting: '#FF5FA8', idle: '#A9B6BD', error: '#FF5B52' };

// Stations: where each kind of work happens. `slots` is where bots stand (x, z).
export const STATIONS = {
  plan:     { label: 'Control tower', slots: grid(-23.5, -6.0, 3, 2) },
  build:    { label: 'Hangars',       slots: grid(-11.5, -4.4, 7, 2) },
  research: { label: 'Radar station', slots: grid(-30, 5.6, 3, 2, 2.4) },
  test:     { label: 'Test pad',      slots: ring(-11, 6.2, 2.4, 7) },
  publish:  { label: 'Runway',        slots: grid(13.5, 8.4, 5, 1) },
  you:      { label: 'Terminal',      slots: grid(14, -5.0, 5, 2) },
  parked:   { label: 'Bot dock',      slots: grid(-4.5, 3.0, 6, 2) },
};
export const BOT_SCALE = 1.7;
const HOME_DIR = new THREE.Vector3(46, 44, 58).normalize(), HOME_TARGET = new THREE.Vector3(-1, 1.5, 1.5);
const BOT_ACCENTS = ['#3D7DD8', '#E0558F', '#F29A2E', '#2FB09E', '#8B6BE0', '#E5664B', '#47A4E6', '#6DB04A'];
function grid(x0, z0, cols, rows, gap = 2.6) { const s = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) s.push([x0 + c * gap, z0 + r * gap]); return s; }
function ring(cx, cz, r, n) { const s = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; s.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } return s; }

const PAL = {
  grass: '#8DBE67', grass2: '#7BAE5A', earth: '#A77C55', earth2: '#8A6444', concrete: '#C9C4B8', asphalt: '#40464C',
  white: '#F4F2EC', warmWhite: '#EDE6D8', navy: '#2C4A6B', steel: '#8E9BA5', glass: '#9ED7E8', magenta: '#D4317F',
  blue: '#2F6FB5', trunk: '#7A5536', leaf1: '#4E8E4A', leaf2: '#68A653', leaf3: '#3F7A45', water: '#5FA8C9', sand: '#E6D3A3',
};

function rng(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
let rnd = rng(20261202);
const MAT_CACHE = new Map();
const mat = (color, o = {}) => { const k = color + JSON.stringify(o, (key, v) => (v && v.isTexture ? v.uuid : v)); let m = MAT_CACHE.get(k); if (!m) { m = new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0.0, ...o }); MAT_CACHE.set(k, m); } return m; };
const glow = (color, intensity = 2.2) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.4 });

function mergeChildren(group) {
  group.updateMatrix(); const byMat = new Map();
  for (const o of [...group.children]) { if (!o.isMesh) continue; o.updateMatrix(); const k = o.material.uuid + Object.keys(o.geometry.attributes).sort().join() + !!o.geometry.index; if (!byMat.has(k)) byMat.set(k, []); byMat.get(k).push(o); }
  for (const list of byMat.values()) { if (list.length < 2) continue; const geo = mergeGeometries(list.map(o => o.geometry.clone().applyMatrix4(o.matrix))); if (!geo) continue; list.forEach(o => group.remove(o)); group.add(shadowed(new THREE.Mesh(geo, list[0].material))); }
}
function shadowed(m) { m.castShadow = true; m.receiveShadow = true; return m; }
function mesh(geo, material, x = 0, y = 0, z = 0) { const m = shadowed(new THREE.Mesh(geo, material)); m.position.set(x, y, z); return m; }
const rbox = (w, h, d, r = 0.15, seg = 3) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2, h / 2, d / 2) * 0.999);

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export class Airport {
  constructor(container, { night = false, onBotClick = null } = {}) {
    this.container = container; this.night = night; this.onBotClick = onBotClick;
    this.bots = new Map(); this.clock = new THREE.Clock(); this.spinners = []; this.pulsers = []; this.flights = [];
    this.running = false; this.disposed = false;

    const w = container.clientWidth || 800, h = container.clientHeight || 520;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = night ? 0.95 : 0.92;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.domElement.className = 'ca3-canvas';
    container.appendChild(this.renderer.domElement);

    this.labels = new CSS2DRenderer(); this.labels.setSize(w, h);
    this.labels.domElement.className = 'ca3-labels';
    container.appendChild(this.labels.domElement);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(night ? '#13233D' : '#D9EAF4', 150, 260);
    this.camera = new THREE.PerspectiveCamera(32, w / h, 0.5, 400);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true; this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 14; this.controls.maxDistance = 240;
    this.controls.minPolarAngle = 0.35; this.controls.maxPolarAngle = 1.25;
    this.controls.autoRotate = true; this.controls.autoRotateSpeed = 0.35;
    this.controls.addEventListener('start', () => { this.controls.autoRotate = false; this.camAnim = null; clearTimeout(this._resume); });
    this.controls.addEventListener('end', () => { this._resume = setTimeout(() => { if (!this.userPaused && !this.reducedMotion) this.controls.autoRotate = true; }, 12000); });

    this.composer = new EffectComposer(this.renderer, new THREE.WebGLRenderTarget(w, h, { samples: 4, type: THREE.HalfFloatType }));
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(w, h), night ? 0.75 : 0.32, 0.55, 0.86);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());

    const pm = new THREE.PMREMGenerator(this.renderer);
    this.envTex = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
    this.scene.environment = this.envTex; this.scene.environmentIntensity = night ? 0.15 : 0.22;
    this.scene.background = this.skyTexture(night);
    rnd = rng(20261202); this.lights(); this.world(); this.bake(); this.resetCamera(); this.fitFog();

    this.raycaster = new THREE.Raycaster(); this.pointer = new THREE.Vector2();
    this._click = (e) => this.handleClick(e);
    this.renderer.domElement.addEventListener('click', this._click);
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(container);
    this._vis = () => (document.hidden ? this.stop() : this.start());
    document.addEventListener('visibilitychange', this._vis);
    this.start();
  }

  skyTexture(n) {
    return canvasTex(64, 512, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      if (n) { gr.addColorStop(0, '#040A16'); gr.addColorStop(0.55, '#0E1C35'); gr.addColorStop(1, '#273B62'); }
      else { gr.addColorStop(0, '#7DB9E6'); gr.addColorStop(0.5, '#BFDDF2'); gr.addColorStop(0.85, '#EAF1EE'); gr.addColorStop(1, '#F6EEDC'); }
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
  }

  // ---------------- lighting ----------------
  lights() {
    const n = this.night;
    this.scene.add(new THREE.HemisphereLight(n ? '#5B7BA6' : '#D6ECFF', n ? '#1E2A22' : '#8C7A5B', n ? 0.45 : 0.75));
    const sun = new THREE.DirectionalLight(n ? '#9DB8FF' : '#FFE2B8', n ? 0.9 : 2.4);
    sun.position.set(-38, 52, 30); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; sun.shadow.radius = 4;
    Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 40, bottom: -40, near: 1, far: 160 });
    this.scene.add(sun);
    const fill = new THREE.DirectionalLight(n ? '#2B3F66' : '#BFD9FF', n ? 0.25 : 0.55); fill.position.set(40, 20, -30); this.scene.add(fill);
  }

  // ---------------- the world ----------------
  world() {
    const S = this.scene, n = this.night;
    // floating island
    const top = mesh(rbox(70, 1.2, 46, 0.6, 4), mat(PAL.grass), 0, -0.6, 0); S.add(top);
    const cliff = mesh(rbox(69.2, 5, 45.2, 1.2, 4), mat(PAL.earth, { roughness: 0.95 }), 0, -3.4, 0); S.add(cliff);
    const base = mesh(rbox(64, 4, 40, 3, 4), mat(PAL.earth2, { roughness: 1 }), 0, -6.8, 0); S.add(base);
    // grass variation patches
    for (let i = 0; i < 26; i++) {
      const r = 1.2 + rnd() * 2.6, x = -33 + rnd() * 66, z = -21 + rnd() * 42;
      if (Math.abs(z - 12) < 5 || (z > -9 && z < 9 && x > -30 && x < 26)) continue;
      const p = new THREE.Mesh(new THREE.CircleGeometry(r, 24), mat(PAL.grass2)); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.01, z); p.receiveShadow = true; S.add(p);
    }
    // apron (concrete) and taxiway
    S.add(this.slab(56, 15, -2, 1.4, PAL.concrete, 0.02));
    S.add(this.slab(4, 7, 9.5, 8.5, PAL.asphalt, 0.025));
    // runway with painted markings
    const rwTex = canvasTex(2048, 192, (g, w, h) => {
      g.fillStyle = '#40464C'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * 0.035})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
      g.fillStyle = '#F2F2EE';
      g.fillRect(8, 8, w - 16, 5); g.fillRect(8, h - 13, w - 16, 5);
      for (let x = 260; x < w - 260; x += 110) g.fillRect(x, h / 2 - 3, 60, 6);
      for (let k = 0; k < 6; k++) { g.fillRect(40, 30 + k * 22, 120, 12); g.fillRect(w - 160, 30 + k * 22, 120, 12); }
      g.font = 'bold 64px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.save(); g.translate(215, h / 2); g.rotate(Math.PI / 2); g.fillText('09', 0, 0); g.restore();
      g.save(); g.translate(w - 215, h / 2); g.rotate(-Math.PI / 2); g.fillText('27', 0, 0); g.restore();
    });
    const rw = new THREE.Mesh(new THREE.PlaneGeometry(60, 5.6), new THREE.MeshStandardMaterial({ map: rwTex, roughness: 0.9 }));
    rw.rotation.x = -Math.PI / 2; rw.position.set(0, 0.03, 13); rw.receiveShadow = true; S.add(rw);
    // runway edge lights
    for (let x = -29; x <= 29; x += 3.2) for (const z of [10.05, 15.95]) {
      const l = mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.35, 8), glow(n ? '#FFE9A8' : '#FFF4D6', n ? 3.5 : 1.2), x, 0.18, z); S.add(l);
    }
    for (const z of [10.6, 11.6, 12.6, 13.4, 14.4, 15.4]) { S.add(mesh(new THREE.SphereGeometry(0.16, 12, 8), glow('#4CFF8F', n ? 3 : 1.2), -30.3, 0.15, z)); S.add(mesh(new THREE.SphereGeometry(0.16, 12, 8), glow('#FF4D4D', n ? 3 : 1.2), 30.3, 0.15, z)); }

    this.tower(-20, -11); this.hangar(-8, -11, true); this.hangar(4, -11); this.hangarSlot(16 - 1, -11 + 0.2);
    this.terminal(19.5, -10.5); this.radar(-27, 1); this.testPad(-11, 6.2); this.dock();
    this.pond(30, 1.5);
    // parked planes
    this.parked = [];
    this.parked.push(this.plane(PAL.white, PAL.magenta, 21.5, 0.0, 3.2, -Math.PI * 0.75));
    this.flyer = this.plane('#FFFFFF', '#FF8A3D', -27, 0.0, 13, 0); this.flyer.userData.home = this.flyer.position.clone(); this.flyer.userData.dynamic = true;
    // decor
    const treeSpots = [[-33, -19], [-30, -20.5], [-26.5, -19.5], [-33.5, -14], [-33.4, -8], [-33, 21], [-29, 21.5], [-24, 21], [32, -19], [29, -20.5], [33, -14], [32.5, -6.5], [32, 20], [28.5, 21.3], [22, 21], [-12, -20.5], [-2, -20.8], [9.5, -20.4], [-16.5, -19.8], [14, -20.8]];
    for (const [x, z] of treeSpots) this.tree(x + (rnd() - 0.5), z, 0.8 + rnd() * 0.55);
    for (const [x, z] of [[-30, -3], [30.5, -1.5], [-17, 20], [17, 20.5]]) this.bush(x, z);
    for (let x = -24; x <= 24; x += 12) this.lamp(x, -5.9);
    this.windsock(-24, 17.6); this.fuelTruck(13, 2.2);
    // fence along the runway
    const post = new THREE.CylinderGeometry(0.06, 0.06, 0.8, 6), pm = mat('#B9C1C7', { metalness: 0.4, roughness: 0.5 });
    for (let x = -31; x <= 31; x += 2) S.add(mesh(post, pm, x, 0.4, 18.5));
    const rail = mesh(new THREE.BoxGeometry(62, 0.05, 0.05), pm, 0, 0.75, 18.5); S.add(rail);
  }
  slab(w, d, x, z, color, y) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, d), mat(color, { roughness: 0.92 })); m.position.set(x, y, z); m.receiveShadow = true; return m; }

  tower(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    g.add(mesh(rbox(4.6, 1.6, 4.6, 0.3), mat(PAL.warmWhite), 0, 0.8, 0));
    g.add(mesh(new THREE.CylinderGeometry(1.25, 1.6, 9, 24), mat(PAL.white), 0, 6.1, 0));
    for (let i = 0; i < 4; i++) g.add(mesh(new THREE.CylinderGeometry(1.32 - i * 0.04, 1.32 - i * 0.04, 0.12, 24), mat(PAL.navy), 0, 3 + i * 2.2, 0));
    g.add(mesh(new THREE.CylinderGeometry(2.6, 2.1, 0.5, 8), mat(PAL.navy), 0, 10.85, 0));
    const glassM = new THREE.MeshPhysicalMaterial({ color: PAL.glass, roughness: 0.08, metalness: 0.1, transmission: 0, transparent: true, opacity: 0.82, emissive: this.night ? '#7CC7FF' : '#000', emissiveIntensity: this.night ? 0.7 : 0, clearcoat: 1 });
    g.add(mesh(new THREE.CylinderGeometry(2.7, 2.45, 2.1, 8, 1, true), glassM, 0, 12.15, 0));
    g.add(mesh(new THREE.CylinderGeometry(3.0, 2.75, 0.45, 8), mat(PAL.navy), 0, 13.4, 0));
    g.add(mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.2, 8), mat(PAL.steel, { metalness: 0.6 }), 0, 14.7, 0));
    const beacon = mesh(new THREE.SphereGeometry(0.42, 20, 14), glow(PAL.magenta, 3), 0, 16, 0); g.add(beacon);
    this.pulsers.push({ m: beacon.material, base: 3.2, amp: 2.8, speed: 2.4 });
    // rotating beam
    const fade = canvasTex(4, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff'); gr.addColorStop(0.35, '#555'); gr.addColorStop(1, '#000'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
    fade.colorSpace = THREE.NoColorSpace;
    const beamM = new THREE.MeshBasicMaterial({ color: '#FFD9EC', alphaMap: fade, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const bg = new THREE.Group(); bg.position.y = 16;
    for (const dir of [1, -1]) { const beam = new THREE.Mesh(new THREE.ConeGeometry(1.1, 9, 24, 1, true), beamM); beam.rotation.z = dir * Math.PI / 2; beam.position.x = dir * 4.5; bg.add(beam); }
    g.add(bg);
    bg.visible = this.night; bg.userData.dynamic = true; this.spinners.push({ o: bg, axis: 'y', speed: 1.2 });
    this.scene.add(g);
  }

  hangar(x, z, open = false) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const W = 10, D = 8, R = 4.2;
    g.add(mesh(rbox(W + 0.6, 0.4, D + 0.6, 0.15), mat('#C9C6BE'), 0, 0.2, 0));
    const shell = new THREE.CylinderGeometry(R, R, D, 48, 1, open, 0, Math.PI); shell.rotateZ(Math.PI / 2); shell.rotateY(Math.PI / 2);
    const roof = mesh(shell, mat('#D8DEE3', { metalness: 0.35, roughness: 0.45, side: open ? THREE.DoubleSide : THREE.FrontSide }), 0, 0.4, 0); roof.scale.set(W / (2 * R), 1, 1); g.add(roof);
    // ribs
    for (let i = -3; i <= 3; i++) { const t = new THREE.TorusGeometry(R + 0.02, 0.07, 6, 40, Math.PI); const rib = mesh(t, mat(PAL.steel, { metalness: 0.5, roughness: 0.4 }), 0, 0.4, i * 1.2); rib.scale.set(W / (2 * R), 1, 1); g.add(rib); }
    // door face
    const doorTex = canvasTex(512, 256, (c, w, h) => {
      c.fillStyle = '#2E3A46'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#3A4856'; for (let i = 0; i < 6; i++) c.fillRect(8 + i * 84, 8, 76, h - 16);
      c.fillStyle = '#E9C46A'; c.fillRect(0, h - 22, w, 10);
      c.fillStyle = 'rgba(255,255,255,.85)'; c.font = 'bold 34px sans-serif'; c.textAlign = 'center'; c.fillText('HANGAR', w / 2, 52);
    });
    const front = new THREE.Shape(); front.absarc(0, 0, R * 0.98, 0, Math.PI, false); front.lineTo(R * 0.98, 0);
    const fg = new THREE.ShapeGeometry(front, 40); fg.computeBoundingBox();
    const uv = fg.attributes.uv; for (let i = 0; i < uv.count; i++) { uv.setXY(i, (fg.attributes.position.getX(i) + R) / (2 * R), fg.attributes.position.getY(i) / R); }
    if (!open) { const door = mesh(fg, new THREE.MeshStandardMaterial({ map: doorTex, roughness: 0.6 }), 0, 0.42, D / 2 + 0.02); door.scale.set(W / (2 * R), 1, 1); g.add(door); }
    else {
      const wall = mesh(new THREE.ShapeGeometry(front, 40), mat('#3A4552', { roughness: 0.8 }), 0, 0.42, -D / 2 + 0.06); wall.scale.set(W / (2 * R), 1, 1); g.add(wall);
      g.add(mesh(new THREE.BoxGeometry(W - 0.4, 0.04, D - 0.2), mat('#B7BCC0', { roughness: 0.35, metalness: 0.1 }), 0, 0.42, 0));
      for (const lx of [-2.2, 0, 2.2]) g.add(mesh(new THREE.BoxGeometry(0.25, 0.08, D - 1), glow('#FFF1D2', 2.2), lx, 0.4 + R * 0.93 - Math.abs(lx) * 0.25, 0));
      const pl = new THREE.PointLight('#FFE6BF', this.night ? 40 : 22, 14, 1.6); pl.position.set(0, 3.2, 0.5); g.add(pl);
      this.plane(PAL.white, PAL.blue, x, 0.4, z + 0.2, -Math.PI / 2);
    }
    const back = mesh(new THREE.ShapeGeometry(front, 40), mat('#C3CAD0'), 0, 0.42, -D / 2 - 0.02); back.rotation.y = Math.PI; back.scale.set(W / (2 * R), 1, 1); g.add(back);
    g.add(mesh(new THREE.BoxGeometry(W * 0.9, 0.2, 0.3), glow('#FFD58A', this.night ? 2.5 : 0.6), 0, 0.55, D / 2 + 0.2));
    this.scene.add(g);
  }
  hangarSlot(x, z) {
    // an empty, marked pad: room for a future hangar
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const t = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#CFCBC1'; c.fillRect(0, 0, w, h); c.strokeStyle = '#E9C46A'; c.lineWidth = 14; c.setLineDash([46, 30]); c.strokeRect(24, 24, w - 48, h - 48); c.fillStyle = 'rgba(60,70,80,.55)'; c.font = 'bold 54px sans-serif'; c.textAlign = 'center'; c.fillText('FUTURE', w / 2, h / 2 - 10); c.fillText('HANGAR', w / 2, h / 2 + 50); });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(9, 7), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); p.rotation.x = -Math.PI / 2; p.position.y = 0.045; p.receiveShadow = true; g.add(p);
    for (const [a, b] of [[-4.3, -3.3], [4.3, -3.3], [-4.3, 3.3], [4.3, 3.3]]) g.add(mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.7, 10), mat('#E9C46A'), a, 0.35, b));
    this.scene.add(g);
  }

  terminal(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    g.add(mesh(rbox(14, 3.4, 6, 0.35), mat(PAL.white), 0, 1.7, 0));
    g.add(mesh(rbox(14.8, 0.45, 6.8, 0.2), mat(PAL.navy), 0, 3.6, 0));
    const winTex = canvasTex(1024, 128, (c, w, h) => { c.fillStyle = '#7FC1DA'; c.fillRect(0, 0, w, h); const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(.5, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#E8EEF1'; for (let i = 0; i <= 16; i++) c.fillRect(i * 64 - 3, 0, 6, h); });
    const wm = new THREE.MeshStandardMaterial({ map: winTex, roughness: 0.15, metalness: 0.2, emissive: '#FFE2A8', emissiveIntensity: this.night ? 0.9 : 0.0, emissiveMap: winTex });
    g.add(mesh(new THREE.PlaneGeometry(13, 1.6), wm, 0, 1.85, 3.02));
    g.add(mesh(rbox(4, 0.25, 2.2, 0.1), mat(PAL.navy), 0, 2.6, 3.9));
    for (const sx of [-1.6, 1.6]) g.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.5, 8), mat(PAL.steel), sx, 1.3, 4.8));
    // sign
    const sign = canvasTex(512, 96, (c, w, h) => { c.fillStyle = '#1F3550'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = 'bold 54px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TERMINAL', w / 2, h / 2 + 2); });
    g.add(mesh(new THREE.PlaneGeometry(4.4, 0.85), new THREE.MeshStandardMaterial({ map: sign, emissive: '#fff', emissiveMap: sign, emissiveIntensity: this.night ? 0.8 : 0.15 }), 0, 4.32, 3.42));
    // rooftop units
    for (const sx of [-4.5, 4.2]) g.add(mesh(rbox(1.6, 0.8, 1.2, 0.15), mat('#BFC6CC'), sx, 4.2, -1.2));
    this.scene.add(g);
  }

  radar(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    g.add(mesh(rbox(3.6, 2.2, 3, 0.25), mat(PAL.warmWhite), 0, 1.1, 0));
    g.add(mesh(new THREE.CylinderGeometry(0.35, 0.5, 3.2, 12), mat(PAL.steel, { metalness: 0.5, roughness: 0.4 }), 0, 3.8, 0));
    g.add(mesh(new THREE.SphereGeometry(2.1, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.62), mat(PAL.white, { roughness: 0.35 }), 4.4, 2.0, 1.5));
    g.add(mesh(new THREE.CylinderGeometry(1.75, 1.85, 1.0, 32), mat(PAL.warmWhite), 4.4, 0.5, 1.5));
    const head = new THREE.Group(); head.position.set(0, 5.5, 0);
    const dish = new THREE.Mesh(new THREE.SphereGeometry(1.7, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.32), mat('#E4E8EB', { side: THREE.DoubleSide, metalness: 0.3, roughness: 0.35 }));
    dish.rotation.x = Math.PI / 2.4; dish.castShadow = true; head.add(dish);
    head.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 6), mat(PAL.steel), 0, 0.2, 0.75));
    head.add(mesh(new THREE.SphereGeometry(0.15, 10, 8), glow('#FF5B52', 2.5), 0, 0.85, 0.75));
    g.add(head); head.userData.dynamic = true; this.spinners.push({ o: head, axis: 'y', speed: 0.9 });
    this.scene.add(g);
  }

  testPad(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    g.add(mesh(new THREE.CylinderGeometry(3.6, 3.8, 0.25, 48), mat('#5B6770', { roughness: 0.8 }), 0, 0.12, 0));
    const t = canvasTex(512, 512, (c, w, h) => {
      c.fillStyle = '#5B6770'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#F3F1EA'; c.lineWidth = 16; c.beginPath(); c.arc(w / 2, h / 2, 210, 0, Math.PI * 2); c.stroke();
      c.fillStyle = '#FFB547'; c.font = 'bold 230px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('T', w / 2, h / 2 + 10);
    });
    const top = new THREE.Mesh(new THREE.CircleGeometry(3.55, 48), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 })); top.rotation.x = -Math.PI / 2; top.position.y = 0.255; top.receiveShadow = true; g.add(top);
    const ringM = new THREE.MeshBasicMaterial({ color: '#7DFFB8', transparent: true, opacity: 0.0 });
    const ringMesh = new THREE.Mesh(new THREE.RingGeometry(3.7, 3.95, 64), ringM); ringMesh.rotation.x = -Math.PI / 2; ringMesh.position.y = 0.27; g.add(ringMesh);
    this.testRing = ringMesh; ringMesh.userData.dynamic = true;
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const l = mesh(new THREE.SphereGeometry(0.13, 10, 8), glow('#7DFFB8', 1.5), Math.cos(a) * 3.75, 0.3, Math.sin(a) * 3.75); g.add(l); this.pulsers.push({ m: l.material, base: 1.4, amp: 1.2, speed: 3, phase: i * 0.6 }); }
    // console
    g.add(mesh(rbox(1.4, 1.1, 0.8, 0.12), mat('#3F4A53'), 4.8, 0.55, 0));
    const scr = mesh(new THREE.PlaneGeometry(1.0, 0.5), glow('#7DFFB8', 1.6), 4.8, 0.85, 0.41); g.add(scr); this.pulsers.push({ m: scr.material, base: 1.6, amp: 0.6, speed: 5 });
    this.scene.add(g);
  }

  dock() {
    for (const [x, z] of STATIONS.parked.slots) {
      this.scene.add(mesh(new THREE.CylinderGeometry(1.0, 1.06, 0.12, 32), mat('#C2BEB4', { roughness: 0.6 }), x, 0.07, z));
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.74, 0.9, 40), glow('#5AA9E6', this.night ? 1.6 : 0.5)); ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.14, z); this.scene.add(ring);
    }
  }

  pond(x, z) {
    const sand = new THREE.Mesh(new THREE.CircleGeometry(3.6, 40), mat(PAL.sand)); sand.rotation.x = -Math.PI / 2; sand.position.set(x, 0.015, z); sand.scale.set(0.8, 1, 1.25); sand.receiveShadow = true; this.scene.add(sand);
    const water = new THREE.Mesh(new THREE.CircleGeometry(3.4, 40), new THREE.MeshPhysicalMaterial({ color: PAL.water, roughness: 0.05, metalness: 0.1, clearcoat: 1, transparent: true, opacity: 0.92 }));
    water.rotation.x = -Math.PI / 2; water.position.set(x, 0.04, z); water.scale.set(0.66, 1, 1.05); this.scene.add(water); this.water = water;
  }

  blob(r, seed, bump = 0.16) {
    const geo = mergeVertices(new THREE.IcosahedronGeometry(r, 4).deleteAttribute('uv').deleteAttribute('normal')), p = geo.attributes.position, v = new THREE.Vector3();
    const cols = [];
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); const n = v.clone().normalize();
      const d = 1 + bump * (Math.sin(n.x * 4.1 + seed) * Math.sin(n.y * 3.7 + seed * 1.3) + 0.6 * Math.sin(n.z * 5.3 + seed * 2.1));
      v.copy(n.multiplyScalar(r * d)); v.y *= 0.92; p.setXYZ(i, v.x, v.y, v.z);
      const k = 0.78 + 0.22 * (v.y / r + 1) / 2; cols.push(k, k, k);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals(); return geo;
  }
  tree(x, z, s = 1) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); g.rotation.y = rnd() * 6;
    const leaf = [PAL.leaf1, PAL.leaf2, PAL.leaf3][Math.floor(rnd() * 3)];
    const lm = new THREE.MeshStandardMaterial({ color: leaf, vertexColors: true, roughness: 0.85 });
    if (rnd() < 0.35) { // conifer
      g.add(mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.2, 10), mat(PAL.trunk), 0, 0.6, 0));
      const cm = new THREE.MeshStandardMaterial({ color: PAL.leaf3, roughness: 0.8 });
      [[1.5, 1.9, 1.2], [1.2, 1.6, 2.2], [0.85, 1.4, 3.1]].forEach(([r, h, y]) => g.add(mesh(new THREE.ConeGeometry(r, h, 18), cm, 0, y, 0)));
    } else {
      g.add(mesh(new THREE.CylinderGeometry(0.2, 0.3, 1.8, 10), mat(PAL.trunk), 0, 0.9, 0));
      const sd = rnd() * 10;
      g.add(mesh(this.blob(1.55, sd), lm, 0, 2.7, 0));
      g.add(mesh(this.blob(1.05, sd + 3), lm, 0.95, 2.15, 0.35));
      g.add(mesh(this.blob(0.95, sd + 5), lm, -0.85, 2.3, -0.4));
    }
    this.scene.add(g);
  }
  bush(x, z) { const m = new THREE.MeshStandardMaterial({ color: PAL.leaf2, vertexColors: true, roughness: 0.85 }); for (let i = 0; i < 3; i++) this.scene.add(mesh(this.blob(0.62 + rnd() * 0.3, i * 3 + x, 0.12), m, x + i * 0.75, 0.48, z + (i % 2) * 0.5)); }
  lamp(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    g.add(mesh(new THREE.CylinderGeometry(0.08, 0.12, 4, 8), mat('#5E6A73', { metalness: 0.5, roughness: 0.4 }), 0, 2, 0));
    g.add(mesh(rbox(0.9, 0.18, 0.35, 0.06), mat('#5E6A73'), 0.35, 4.0, 0));
    g.add(mesh(new THREE.BoxGeometry(0.6, 0.05, 0.25), glow('#FFE7B0', this.night ? 4 : 0.8), 0.4, 3.9, 0));
    this.scene.add(g);
  }
  windsock(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    g.add(mesh(new THREE.CylinderGeometry(0.07, 0.09, 3.4, 8), mat(PAL.steel), 0, 1.7, 0));
    const sock = new THREE.Group(); sock.position.y = 3.3;
    for (let i = 0; i < 5; i++) { const seg = mesh(new THREE.CylinderGeometry(0.34 - i * 0.045, 0.3 - i * 0.045, 0.42, 14, 1, true), mat(i % 2 ? '#FFFFFF' : '#FF7A2E', { side: THREE.DoubleSide }), 0.21 + i * 0.42, 0, 0); seg.rotation.z = Math.PI / 2; sock.add(seg); }
    g.add(sock); this.sock = sock; sock.userData.dynamic = true; this.scene.add(g);
  }
  fuelTruck(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = -0.4;
    g.add(mesh(rbox(1.6, 1.3, 1.6, 0.2), mat('#E9C46A'), -1.6, 0.95, 0));
    g.add(mesh(new THREE.PlaneGeometry(1.2, 0.5), mat('#2D3C4A', { roughness: 0.2 }), -1.6, 1.25, 0.81));
    const tank = mesh(new THREE.CylinderGeometry(0.75, 0.75, 3, 24), mat('#F4F2EC', { metalness: 0.3, roughness: 0.35 }), 0.7, 1.05, 0); tank.rotation.z = Math.PI / 2; g.add(tank);
    for (const [wx, wz] of [[-1.6, 0.75], [-1.6, -0.75], [0.3, 0.75], [0.3, -0.75], [1.5, 0.75], [1.5, -0.75]]) { const w = mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.25, 16), mat('#2A2F33'), wx, 0.32, wz); w.rotation.x = Math.PI / 2; g.add(w); }
    this.scene.add(g);
  }

  plane(body, accent, x, y, z, rot) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rot;
    const fus = mesh(new THREE.CapsuleGeometry(0.55, 3.4, 8, 20), mat(body, { roughness: 0.35 }), 0, 1.15, 0); fus.rotation.z = Math.PI / 2; g.add(fus);
    g.add(mesh(rbox(1.0, 0.12, 6.4, 0.05), mat(body, { roughness: 0.35 }), 0.3, 1.75, 0));
    g.add(mesh(rbox(1.02, 0.13, 1.1, 0.05), mat(accent), 0.3, 1.76, 2.7)); g.add(mesh(rbox(1.02, 0.13, 1.1, 0.05), mat(accent), 0.3, 1.76, -2.7));
    g.add(mesh(rbox(0.7, 0.1, 2.4, 0.04), mat(body), -2.1, 1.3, 0));
    g.add(mesh(rbox(0.9, 1.2, 0.1, 0.04), mat(accent), -2.15, 1.9, 0));
    g.add(mesh(new THREE.SphereGeometry(0.5, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#2F4A63', { roughness: 0.1, metalness: 0.4 }), 0.75, 1.5, 0));
    g.add(mesh(rbox(3.6, 0.12, 1.12, 0.05), mat(accent), 0, 1.15, 0.0)).scale.set(1, 1, 1.01);
    const prop = new THREE.Group(); prop.position.set(2.32, 1.15, 0);
    prop.add(mesh(new THREE.ConeGeometry(0.25, 0.45, 14), mat('#E9E9E9'), 0.12, 0, 0)).rotation.z = -Math.PI / 2;
    const blade = mesh(rbox(0.05, 2.0, 0.16, 0.02), mat('#2A2F33'), 0, 0, 0); prop.add(blade);
    g.add(prop); prop.userData.dynamic = true; this.spinners.push({ o: prop, axis: 'x', speed: 30 });
    for (const [wx, wz] of [[1.4, 0], [-0.1, 0.8], [-0.1, -0.8]]) { g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6, 6), mat('#555'), wx, 0.45, wz)); const w = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 14), mat('#2A2F33'), wx, 0.2, wz); w.rotation.x = Math.PI / 2; g.add(w); }
    this.scene.add(g); return g;
  }

  // Merge every static mesh that shares a material into one draw call (hundreds of calls become a few dozen).
  bake() {
    this.scene.updateMatrixWorld(true);
    const groups = new Map();
    this.scene.traverse(o => {
      if (o.userData.dynamic) o.traverse(c => (c.userData.skip = true));
      if (!o.isMesh || o.userData.skip || Array.isArray(o.material) || o.isInstancedMesh) return;
      const g = o.geometry, key = [o.material.uuid, o.castShadow, o.receiveShadow, Object.keys(g.attributes).sort().join(','), !!g.index].join('|');
      if (!groups.has(key)) groups.set(key, []); groups.get(key).push(o);
    });
    let merged = 0;
    for (const list of groups.values()) {
      if (list.length < 2) continue;
      const geo = mergeGeometries(list.map(o => o.geometry.clone().applyMatrix4(o.matrixWorld)));
      if (!geo) continue;
      const m = new THREE.Mesh(geo, list[0].material); m.castShadow = list[0].castShadow; m.receiveShadow = list[0].receiveShadow;
      this.scene.add(m); list.forEach(o => o.parent.remove(o)); merged += list.length;
    }
    this.bakedCount = merged;
  }

  // ---------------- bots ----------------
  makeBot(id) {
    const g = new THREE.Group(); g.userData.id = id; g.scale.setScalar(BOT_SCALE);
    const body = new THREE.Group(); g.add(body); g.userData.body = body;
    let h = 0; for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const accent = BOT_ACCENTS[h % BOT_ACCENTS.length];
    const shell = new THREE.MeshPhysicalMaterial({ color: '#FBFAF7', roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12 });
    const paint = new THREE.MeshPhysicalMaterial({ color: accent, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.15 });
    const dark = new THREE.MeshStandardMaterial({ color: '#27313A', roughness: 0.5, metalness: 0.3 });
    // torso: painted lower shell, white chest plate
    const torso = mesh(new THREE.CapsuleGeometry(0.46, 0.38, 10, 24), paint, 0, 0.98, 0); torso.scale.set(1, 1, 0.9); body.add(torso);
    const chest = mesh(rbox(0.56, 0.4, 0.1, 0.08, 3), shell, 0, 1.08, 0.4); body.add(chest);
    const light = mesh(new THREE.CircleGeometry(0.07, 16), glow(STATE_COLOR.idle, 2), 0, 1.1, 0.456); body.add(light); g.userData.chest = light;
    // neck + head
    body.add(mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.18, 16), dark, 0, 1.48, 0));
    body.add(mesh(rbox(1.04, 0.78, 0.88, 0.3, 5), shell, 0, 1.92, 0));
    for (const sx of [-1, 1]) { const ear = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.14, 20), paint, sx * 0.56, 1.92, 0); ear.rotation.z = Math.PI / 2; body.add(ear); }
    const face = canvasTex(256, 192, () => {}); g.userData.faceTex = face; g.userData.faceState = '';
    const screen = mesh(rbox(0.84, 0.54, 0.06, 0.16, 4), new THREE.MeshStandardMaterial({ color: '#0B141B', map: face, emissive: '#FFFFFF', emissiveMap: face, emissiveIntensity: 1.6, roughness: 0.15, metalness: 0.2 }), 0, 1.92, 0.43); body.add(screen);
    body.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.36, 8), dark, 0.2, 2.46, 0));
    const lamp = mesh(new THREE.SphereGeometry(0.1, 16, 12), glow(STATE_COLOR.idle, 2.5), 0.2, 2.68, 0); body.add(lamp); g.userData.lamp = lamp;
    // arms
    for (const sx of [-1, 1]) { const arm = mesh(new THREE.CapsuleGeometry(0.1, 0.3, 6, 12), shell, sx * 0.58, 0.98, 0.05); arm.rotation.z = sx * 0.32; body.add(arm); body.add(mesh(new THREE.SphereGeometry(0.12, 14, 10), paint, sx * 0.66, 0.74, 0.05)); }
    // hover thruster ring under the body
    body.add(mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.16, 24), dark, 0, 0.5, 0));
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.045, 10, 32), glow(STATE_COLOR.idle, 2)); belt.rotation.x = Math.PI / 2; belt.position.y = 0.42; body.add(belt); g.userData.belt = belt;
    mergeChildren(body);
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.6, 28), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.22, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.06; g.add(shadow); g.userData.shadow = shadow;
    // label
    const tw = document.createElement('div'); const el = document.createElement('div'); el.className = 'ca3-tag'; tw.appendChild(el);
    const tag = new CSS2DObject(tw); tag.position.set(0, 3.15, 0); g.add(tag); g.userData.tag = el;
    tw.className = 'ca3-tagwrap'; const bub = document.createElement('div'); bub.className = 'ca3-bubble'; tw.appendChild(bub); g.userData.bubble = bub;
    g.traverse(o => { if (o.isMesh) o.userData.botId = id; });
    this.scene.add(g); return g;
  }
  drawFace(g, state) {
    if (g.userData.faceState === state) return; g.userData.faceState = state;
    const c = g.userData.faceTex.image, x = c.getContext('2d'), col = STATE_COLOR[state] || STATE_COLOR.idle;
    x.fillStyle = '#0F1A22'; x.fillRect(0, 0, 256, 192);
    x.fillStyle = col; x.strokeStyle = col; x.lineWidth = 14; x.lineCap = 'round';
    if (state === 'done') { for (const ex of [82, 174]) { x.beginPath(); x.arc(ex, 100, 26, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); } }
    else if (state === 'waiting') { for (const ex of [82, 174]) { x.beginPath(); x.arc(ex, 92, 20, 0, Math.PI * 2); x.fill(); } x.beginPath(); x.arc(128, 150, 12, 0, Math.PI * 2); x.stroke(); }
    else if (state === 'idle') { for (const ex of [82, 174]) { x.fillRect(ex - 24, 92, 48, 12); } }
    else if (state === 'error') { for (const ex of [82, 174]) { x.beginPath(); x.moveTo(ex - 18, 76); x.lineTo(ex + 18, 112); x.moveTo(ex + 18, 76); x.lineTo(ex - 18, 112); x.stroke(); } }
    else { for (const ex of [82, 174]) { x.beginPath(); x.roundRect(ex - 18, 66, 36, 56, 16); x.fill(); } x.beginPath(); x.arc(128, 140, 20, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke(); }
    g.userData.faceTex.needsUpdate = true;
  }

  setStatus(status) {
    const st = status || { bots: [] };
    const want = new Set();
    const used = {};
    const bots = (st.bots || []).slice(0, 48);
    const leadId = st.lead || (bots.find(b => b.state === 'working') || {}).id;
    bots.forEach((b, i) => {
      want.add(b.id);
      let g = this.bots.get(b.id);
      const station = b.state === 'idle' || !STATIONS[b.station] ? 'parked' : b.station;
      const slots = STATIONS[station].slots; const k = used[station] = (used[station] || 0) + 1;
      const [sx, sz] = slots[(k - 1) % slots.length]; const ring = Math.floor((k - 1) / slots.length);
      const target = new THREE.Vector3(sx + ring * 0.9, 0, sz + ring * 0.9);
      if (!g) { g = this.makeBot(b.id); const p = STATIONS.parked.slots[i % STATIONS.parked.slots.length]; g.position.set(p[0], 0, p[1]); this.bots.set(b.id, g); }
      g.userData.target = target; g.userData.state = b.state || 'idle'; g.userData.note = b.note || '';
      const col = new THREE.Color(STATE_COLOR[g.userData.state] || STATE_COLOR.idle);
      g.userData.lamp.material.color.copy(col); g.userData.lamp.material.emissive.copy(col);
      g.userData.belt.material.color.copy(col); g.userData.belt.material.emissive.copy(col);
      g.userData.chest.material.color.copy(col); g.userData.chest.material.emissive.copy(col);
      this.drawFace(g, g.userData.state);
      const n = b.state === 'idle' ? '' : `<b>${i + 1}</b>`;
      g.userData.tag.innerHTML = `${n}<span>${escapeHtml(b.name || b.id)}</span>`;
      g.userData.tag.style.setProperty('--c', STATE_COLOR[g.userData.state] || STATE_COLOR.idle);
      g.userData.nameLen = String(b.name || b.id).length; g.userData.lead = b.id === leadId ? 1 : 0;
      const showBubble = b.id === leadId && b.task;
      g.userData.bubble.textContent = showBubble ? b.task : '';
      g.userData.bubble.style.display = showBubble ? '' : 'none';
      g.userData.bubble.classList.toggle('ca3-bubble-wait', b.state === 'waiting');
    });
    for (const [id, g] of this.bots) if (!want.has(id)) { this.scene.remove(g); g.traverse(o => { if (o.element) o.element.remove(); }); this.bots.delete(id); }
    if (this.testRing) this.testRing.material.opacity = bots.some(b => b.station === 'test' && b.state === 'working') ? 0.85 : 0.0;
  }

  takeoff() { if (!this.flight) this.flight = { t: 0 }; }

  // ---------------- loop ----------------
  start() { if (this.running || this.disposed) return; this.running = true; this.clock.getDelta(); const loop = () => { if (!this.running) return; this.frame(); this.raf = requestAnimationFrame(loop); }; loop(); }
  stop() { this.running = false; cancelAnimationFrame(this.raf); }
  frame() {
    const dt = Math.min(this.clock.getDelta(), 0.05), t = this.clock.elapsedTime;
    if (this.camAnim) { const a = this.camAnim; a.t = Math.min(1, a.t + dt / 1.1); const e = a.t < 0.5 ? 4 * a.t ** 3 : 1 - (-2 * a.t + 2) ** 3 / 2;
      this.controls.target.lerpVectors(a.fromT, a.toT, e); this.camera.position.lerpVectors(a.fromP, a.toP, e); if (a.t >= 1) this.camAnim = null; }
    this.controls.update();
    for (const s of this.spinners) s.o.rotation[s.axis] += s.speed * dt;
    for (const p of this.pulsers) p.m.emissiveIntensity = p.base + Math.sin(t * p.speed + (p.phase || 0)) * p.amp;
    if (this.sock) { this.sock.rotation.y = Math.sin(t * 0.5) * 0.35 - 0.3; this.sock.rotation.z = -0.08 + Math.sin(t * 1.7) * 0.06; }
    if (this.testRing && this.testRing.material.opacity > 0) this.testRing.scale.setScalar(1 + (Math.sin(t * 3) + 1) * 0.03);
    for (const g of this.bots.values()) {
      const tgt = g.userData.target; if (!tgt) continue;
      const d = tgt.clone().sub(g.position); d.y = 0; const dist = d.length();
      const body = g.userData.body;
      if (dist > 0.05) {
        const step = Math.min(dist, dt * 6.5); g.position.addScaledVector(d.normalize(), step);
        const ang = Math.atan2(d.x, d.z); g.rotation.y += ((((ang - g.rotation.y) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI) * Math.min(1, dt * 8);
        body.position.y = 0.12 + Math.abs(Math.sin(t * 12)) * 0.12; body.rotation.z = Math.sin(t * 12) * 0.05;
      } else {
        const s = g.userData.state;
        const face = Math.atan2(this.camera.position.x - g.position.x, this.camera.position.z - g.position.z);
        g.rotation.y += ((((face - g.rotation.y) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI) * Math.min(1, dt * 2.5);
        body.position.y = s === 'working' ? 0.18 + Math.sin(t * 5 + g.id) * 0.1 : s === 'waiting' ? 0.14 + Math.sin(t * 2.5) * 0.06 : 0.1;
        body.rotation.z = s === 'working' ? Math.sin(t * 3 + g.id) * 0.06 : s === 'done' ? Math.sin(t * 1.4) * 0.03 : 0;
        if (s === 'waiting') body.rotation.y = Math.sin(t * 1.5) * 0.4; else body.rotation.y *= 0.9;
      }
      const lm = g.userData.lamp.material; lm.emissiveIntensity = g.userData.state === 'working' ? 2.2 + Math.sin(t * 9) * 1.6 : g.userData.state === 'waiting' ? 2.2 + Math.sin(t * 3) * 1.4 : 1.8;
    }
    if (this.water) this.water.material.color.setHSL(0.55, 0.45, 0.55 + Math.sin(t * 0.8) * 0.02);
    if (this.flight) this.flyStep(dt);
    if ((this._f = (this._f || 0) + 1) % 6 === 0) this.declutter();
    this.composer.render();
    this.labels.render(this.scene, this.camera);
  }
  flyStep(dt) {
    const f = this.flight, p = this.flyer; f.t += dt;
    const home = p.userData.home;
    if (f.t < 5.5) { const a = f.t / 5.5; const x = home.x + (a * a) * 42; p.position.set(x, Math.max(0, (x - (home.x + 22)) * 0.16), home.z); p.rotation.z = p.position.y > 0 ? 0.12 : 0; }
    else if (f.t < 11) { const a = (f.t - 5.5) / 5.5; p.position.set(home.x + 42 + a * 40, 3.2 + a * 16, home.z - a * 8); p.rotation.z = 0.18; p.rotation.x = -a * 0.4; }
    else if (f.t < 12) { p.visible = false; }
    else { p.visible = true; p.position.copy(home); p.rotation.set(0, 0, 0); this.flight = null; }
  }

  handleClick(e) {
    const r = this.renderer.domElement.getBoundingClientRect();
    this.pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects([...this.bots.values()], true);
    const hit = hits.find(h => h.object.userData.botId);
    if (hit) { const id = hit.object.userData.botId, g = this.bots.get(id); this.focus(id); if (g && g.userData.note) this.onBotClick && this.onBotClick(g.userData.note); }
  }
  declutter() {
    const W = this.container.clientWidth, H = this.container.clientHeight, v = new THREE.Vector3(), items = [];
    for (const g of this.bots.values()) { v.copy(g.position); v.y += 3.15 * BOT_SCALE; v.project(this.camera); items.push({ g, x: v.x * W / 2, y: -v.y * H / 2, d: g.position.distanceToSquared(this.camera.position) }); }
    items.sort((a, b) => (b.g.userData.lead || 0) - (a.g.userData.lead || 0) || a.d - b.d);
    const placed = [], hit = (b) => placed.some(p => !(b.x1 < p.x0 || b.x0 > p.x1 || b.y1 < p.y0 || b.y0 > p.y1));
    for (const it of items) {
      const w = 36 + (it.g.userData.nameLen || 6) * 6.8, box = { x0: it.x - w / 2, x1: it.x + w / 2, y0: it.y - 12, y1: it.y + 12 };
      const min = !it.g.userData.hl && hit(box), chip = { x0: it.x - 11, x1: it.x + 11, y0: it.y - 11, y1: it.y + 11 }, gone = min && hit(chip);
      it.g.userData.tag.classList.toggle('ca3-tag-min', min); it.g.userData.tag.classList.toggle('ca3-tag-gone', gone);
      if (!gone) placed.push(min ? chip : box);
    }
  }
  snap() { for (const g of this.bots.values()) if (g.userData.target) g.position.copy(g.userData.target); }
  fitDistance() { const a = this.camera.aspect || 1.6; return 80 * Math.max(1, 1.85 / a) ** 0.62; }
  fitFog() { this.scene.fog.near = this.fitDistance() + 70; this.scene.fog.far = this.fitDistance() + 190; }
  resetCamera() { this.controls.target.copy(HOME_TARGET); this.camera.position.copy(HOME_DIR).multiplyScalar(this.fitDistance()).add(HOME_TARGET); this.controls.update(); }
  highlight(id, on) { const g = this.bots.get(id); if (!g) return; g.userData.hl = on; g.scale.setScalar(BOT_SCALE * (on ? 1.2 : 1)); g.userData.tag.classList.toggle('ca3-tag-hl', on); }
  focus(id) {
    const g = this.bots.get(id); if (!g) return; this.controls.autoRotate = false; clearTimeout(this._resume);
    const to = g.userData.target || g.position, tgt = new THREE.Vector3(to.x, 2.5, to.z);
    const dir = this.camera.position.clone().sub(this.controls.target).normalize();
    this.camAnim = { t: 0, fromT: this.controls.target.clone(), toT: tgt, fromP: this.camera.position.clone(), toP: tgt.clone().addScaledVector(dir, 24) };
    this._resume = setTimeout(() => { if (!this.userPaused && !this.reducedMotion) this.controls.autoRotate = true; }, 20000);
  }
  resize() {
    const w = this.container.clientWidth, h = this.container.clientHeight; if (!w || !h) return;
    this.renderer.setSize(w, h); this.labels.setSize(w, h); this.composer.setSize(w, h); this.bloom.setSize(w, h);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.fitFog();
  }
  dispose() {
    this.disposed = true; this.stop(); this.ro.disconnect(); document.removeEventListener('visibilitychange', this._vis);
    this.renderer.domElement.removeEventListener('click', this._click); this.controls.dispose();
    this.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); } });
    this.composer.dispose && this.composer.dispose(); this.renderer.dispose();
    this.renderer.domElement.remove(); this.labels.domElement.remove();
  }
}
function escapeHtml(s) { return String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
