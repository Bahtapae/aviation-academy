// Section 8, Airspace: the 3D "airspace cake". The fictional region of region.json as a block of land on a plinth in
// the homepage's dark studio, with every airspace element over it as a see-through shell: Class B and Class C as
// upside-down wedding cakes, Class D, the Class E floors, Class G under them, Class A from 18,000 ft, the special use
// areas and a TFR. Heights are stretched VEX times (geo.js), and the page says so. The Cessna 172S is drawn far larger
// than true scale, or it could not be seen at all, and it "jumps" from scene to scene along a smooth arc.
//
//   const S = await createScene({ canvas, labels, models, onProgress })    (throws Error('nogl') without WebGL 2)
//   S.setView('b' | { target: [x, y, altFt], az, el, dist })   camera (and airplane) to a piece of region.json
//   S.highlight(id | group | null), S.setHover(...)              the shell lights up, the others dim
//   S.setTower(open), S.setTfr(on), S.setLayers({ b, c, d, esfc, e, g, a, veil, sua, tfr }), S.setGround(canvas | null)
//   S.setPlane({ x, y, alt, hdg } | null, { animate })
//   S.on('pick' | 'hover', cb) -> off()                          element id (a tag can give a group id: 'b', 'c')
//   S.project(x, y, altFt) -> { x, y, visible }, S.resize(), S.dispose(), S.state()
//
// For the Study and Test scenes (all take null to clear; x, y in NM as in region.json, heights in feet MSL):
//   S.setClouds([{ x, y, r, base, top, label?, marks? }] | null)
//        r >= 2.5 NM draws a layer (puffs over the whole disc), smaller r a buildup (a column with a cauliflower top).
//        The base is flat and exactly at `base`, nothing rises above `top` (both stretched VEX times like the airspace).
//        label: a tag over the cloud; marks: true adds "Base 3,000 ft MSL" and "Tops 8,000 ft MSL" tags. Not pickable.
//   S.setShow([things] | null, calm)   Study part 7: aerobatics, an airway, parachutes ... (scene3d-show.js); calm: no airspace is drawn
//   S.setVis(sm | null)          flight visibility, statute miles: a haze bubble of that radius round the airplane,
//                                with a dashed ring at its altitude and a "Flight visibility 3 SM" tag (illustrative)
//   S.setRoute([[x, y], ...] | null)   a magenta course line on the ground, arrowheads the way it is flown, white
//                                rings at the points, and a faint dashed copy at the airplane's altitude
//   S.setClearance({ below, above, side } | { clear: true } | null)   round the airplane: dimension lines up, down and
//                                sideways (feet; side is horizontal feet), a faint cylinder of that size, and tags
//                                "500 ft below", "1,000 ft above", "2,000 ft horizontal"; { clear: true }: a "Clear of
//                                clouds" tag. Everything follows the airplane (setPlane), so set the airplane too.
//                                The airplane is drawn far larger than true; a close camera (dist 8 to 14) reads best.
//   S.setMood('day' | 'night')   night: moonlight, a darker room, runway, taxiway and town lights, beacons, the
//                                airplane's navigation lights; the tower cab is lit only while the tower is open
//                                (setTower). The page calls it for the 11 PM state; setTower does not.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { REGION, BOUNDS, AIRSPACE, STYLE, ftToUnits, eFloorAgl, inShape, VEX } from './geo.js';
import { canWebGL } from '../fallback3d.js';
import { loadPlane2 } from '../plane2.js';
import { studio, buildTerrain, landMaterial, paintFeatures, buildBlock } from './scene3d-land.js';
import { buildAirspace, RO, sayFt } from './scene3d-shells.js';
import { lineMat, makeLine, setLinePoints } from './scene3d-mat.js';
import { buildDress } from './scene3d-dress.js';
import { buildSky } from './scene3d-sky.js';
import { createJet } from './scene3d-jet.js';
import { createShow } from './scene3d-show.js';

const [X0, Y0, X1, Y1] = BOUNDS;
const U = (ft) => ftToUnits(ft);
const D2R = Math.PI / 180;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const fmt = (ft) => Math.round(ft).toLocaleString('en-US');

// Camera for each piece of region.json: az = compass bearing from the target to the camera, el = degrees above the
// horizon, top = the highest altitude that must stay in the picture (feet), k = extra distance factor
export const POSES = {
  all: { az: 196, el: 34, top: 11000, k: 0.98 },
  b:   { az: 214, el: 21, top: 10000, k: 0.92 },
  c:   { az: 245, el: 17, top: 5200, k: 0.95 },
  d:   { az: 28, el: 24, top: 4000, k: 0.74 },
  eg:  { az: 160, el: 24, top: 2600, k: 0.92 },
  sua: { az: 152, el: 30, top: 10000, k: 0.95 },
  tfr: { az: 112, el: 21, top: 8000, k: 0.9 },
  a:   { az: 200, el: 28, top: 18000, k: 0.98 },
};
const GROUP_OF_LAYER = { b: ['b'], c: ['c'], d: ['d'], esfc: ['esfc'], e: ['e', 'e700'], g: ['g'], a: ['a'], veil: ['veil'], sua: ['sua'], tfr: ['tfr'] };

export async function createScene({ canvas, labels, models = (typeof window !== 'undefined' && window.__AA_MODELS) || '../walkaround/models/', onProgress, backdrop } = {}) {
  if (!canWebGL()) throw new Error('nogl');
  const prog = (f, what) => { try { onProgress && onProgress(f, what); } catch { /* ignore */ } };
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = Math.min(innerWidth, innerHeight) < 560;
  // ---------------------------------------------------------------- renderer, scene, camera
  let raf = 0, lastT = 0, renderMs = 0, frames = 0, W = 0, H = 0;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' }); } catch (e) { throw new Error('nogl'); }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 6000);
  const lights = studio(renderer, scene, { shadow: small ? 2048 : 4096, sky: backdrop });
  prog(0.1, 'land');
  await new Promise((r) => setTimeout(r, 0));

  // ---------------------------------------------------------------- the land
  const loadMs = {}, lt0 = performance.now(); let lt = lt0; const lap = (k) => { const n = performance.now(); loadMs[k] = Math.round(n - lt); lt = n; };
  const T = buildTerrain(small ? 0.32 : 0.25, { fine: true }); lap('terrain');
  const feat = paintFeatures(small ? 2048 : 4096); feat.anisotropy = renderer.capabilities.getMaxAnisotropy(); lap('paint');
  const landMat = landMaterial(feat);
  const land = new THREE.Mesh(T.geo, landMat); land.receiveShadow = true; land.castShadow = true; scene.add(land);
  const block = buildBlock(T); scene.add(block.group);
  prog(0.35, 'towns');
  await new Promise((r) => setTimeout(r, 0));
  lt = performance.now(); const dress = buildDress(T, { small }); scene.add(dress.group); lap('dress');
  prog(0.5, 'airspace');
  await new Promise((r) => setTimeout(r, 0));

  // ---------------------------------------------------------------- the airspace
  let towerOpen = true, tfrOn = false;
  lt = performance.now(); const A = buildAirspace(T, { towerOpen }); scene.add(A.root); lap('airspace');
  const layers = { b: true, c: true, d: true, esfc: true, e: true, g: true, a: true, veil: true, sua: true, tfr: false };
  const groupVisible = (grp) => { for (const [k, gs] of Object.entries(GROUP_OF_LAYER)) if (gs.includes(grp)) return layers[k]; return true; };
  let quiet = false;                                                    // while a jet is beside the airplane, no airspace is drawn
  const applyLayers = () => { for (const el of A.els.values()) { el.visible = groupVisible(el.group) && !quiet; el.obj.visible = el.visible; } dirty(); };
  applyLayers();
  // line widths are in device pixels: scale them with the pixel ratio so lines look the same on every screen
  const PR = renderer.getPixelRatio();
  const scaleLine = (m) => { if (m && m.isLineMaterial && !m.userData.scaled) { m.userData.width = (m.userData.width || m.linewidth) * PR; m.linewidth = m.userData.width; m.userData.scaled = true; } };
  for (const el of A.els.values()) for (const p of el.parts) scaleLine(p.mat);
  prog(0.7, 'airplane');

  // ---------------------------------------------------------------- orbit controls
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.09, screenSpacePanning: false, minDistance: 4, maxDistance: 330, maxPolarAngle: 84 * D2R, minPolarAngle: 3 * D2R, rotateSpeed: 0.6, zoomSpeed: 0.9, panSpeed: 0.9 });
  controls.addEventListener('change', () => kick());

  // ---------------------------------------------------------------- labels (HTML over the canvas)
  let host = labels;
  if (!host) { host = document.createElement('div'); host.className = 'as-labels'; host.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden'; (canvas.parentElement || document.body).appendChild(host); }
  const tags = [];
  const TAGCSS = {
    group: 'font:600 12px/1.25 "Archivo",system-ui,sans-serif;color:#fff;background:rgba(20,24,27,.8);padding:3px 8px 3px 7px;border-radius:6px;border-left:3px solid var(--c);box-shadow:0 6px 16px -8px rgba(0,0,0,.7);pointer-events:auto;cursor:pointer;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)',
    airport: 'font:600 10.5px/1.2 "Archivo",system-ui,sans-serif;color:#fff;background:rgba(20,24,27,.74);padding:2px 6px;border-radius:5px;pointer-events:none',
    alt: 'font:700 10.5px/1.2 "IBM Plex Mono",ui-monospace,monospace;color:var(--c);background:rgba(20,24,27,.82);padding:2px 6px;border-radius:4px;border:1px solid var(--c);pointer-events:none',
    ruler: 'font:600 10px/1.2 "Archivo",system-ui,sans-serif;color:#a9bccb;padding:1px 4px;pointer-events:none;text-shadow:0 1px 3px #000',
    plane: 'font:700 11px/1.2 "Archivo",system-ui,sans-serif;color:#14181B;background:#fff;padding:2px 7px;border-radius:999px;pointer-events:none;box-shadow:0 4px 12px -4px rgba(0,0,0,.6)',
    wx: 'font:600 11px/1.2 "Archivo",system-ui,sans-serif;color:#14181B;background:rgba(236,242,247,.94);padding:2px 7px;border-radius:5px;pointer-events:none;box-shadow:0 4px 12px -6px rgba(0,0,0,.6)',
    dim: 'font:700 10.5px/1.2 "IBM Plex Mono",ui-monospace,monospace;color:#fff;background:rgba(20,24,27,.86);padding:2px 6px;border-radius:4px;border:1px solid rgba(207,230,255,.7);pointer-events:none',
  };
  // align: where the tag sits relative to its anchor (above, right, left)
  function addTag({ text, kind = 'group', color = '#fff', at, prio = 5, id = null, align = 'above', dx = 0, occlude = false }) {
    const d = document.createElement('div'); d.className = 'as-tag as-' + kind + (id ? ' as-tag-' + id : ''); d.textContent = text;
    d.style.cssText = `position:absolute;left:0;top:0;white-space:nowrap;will-change:transform;transition:opacity .18s;opacity:0;--c:${color};` + TAGCSS[kind];
    if (id) { d.dataset.id = id; d.setAttribute('role', 'button'); d.tabIndex = -1; }
    host.appendChild(d);
    const t = { d, kind, at, prio, id, align, dx, occlude, w: 0, h: 0, show: true, on: false };
    tags.push(t); return t;
  }
  const removeTag = (t) => { const i = tags.indexOf(t); if (i >= 0) tags.splice(i, 1); t.d.remove(); };
  host.addEventListener('click', (e) => { const d = e.target.closest && e.target.closest('.as-tag[data-id]'); if (d) emit('pick', d.dataset.id); });
  host.addEventListener('pointerover', (e) => { const d = e.target.closest && e.target.closest('.as-tag[data-id]'); if (d) { setHoverInt(d.dataset.id); emit('hover', d.dataset.id); } });
  host.addEventListener('pointerout', (e) => { const d = e.target.closest && e.target.closest('.as-tag[data-id]'); if (d) { setHoverInt(null); emit('hover', null); } });

  // side tags and the height ruler stand at the corner of the block nearest the camera
  let corner = 0;
  const cornerXY = () => A.corners[corner];
  const sideTagAt = (ft) => () => { const [cx, cy] = cornerXY(), nx = cx === X0 ? 1 : -1, ny = cy === Y0 ? 1 : -1, cam = camera.position;
    // along the side that faces the camera more squarely
    const alongX = Math.abs(cam.x - (X0 + X1) / 2) / (X1 - X0) < Math.abs(-cam.z - (Y0 + Y1) / 2) / (Y1 - Y0);
    const x = alongX ? cx + nx * 6 : cx, y = alongX ? cy : cy + ny * 6, g = T.ft(x, y);
    return [x, y, ft === 'g' ? g + Math.min(600, eFloorAgl(x, y) / 2) : ft]; };
  function elTags() {
    for (const el of A.els.values()) {
      if (el.tagObj) { removeTag(el.tagObj); el.tagObj = null; }
      if (!el.tag) continue;
      const pickId = ['b', 'c'].includes(el.group) ? el.group : el.id;
      const at = el.tag.side !== undefined ? sideTagAt(el.tag.side) : () => el.tag.at;
      el.tagObj = addTag({ text: el.tag.text, color: el.st.glow, at, prio: el.tag.prio, id: pickId, align: el.tag.side !== undefined ? 'right' : 'above' });
      el.tagObj.el = el;
    }
  }
  elTags();
  // an airport's tag stands just off the near edge of its field (seen from the camera), so it never hides the runways
  for (const ap of REGION.airports) {
    const far = Math.max(...ap.runways.map((r) => Math.hypot(r.cx || 0, r.cy || 0) + r.len / 6076.12 / 2)) + 0.3;
    addTag({ text: `${ap.id} ${ap.name}`, kind: 'airport', at: () => { const a = Math.atan2(-camera.position.z - ap.y, camera.position.x - ap.x); return [ap.x + Math.cos(a) * far, ap.y + Math.sin(a) * far, ap.elev + 100]; }, prio: ap.tower === 'none' ? 1 : 2, align: 'below', occlude: true }).ap = ap;
  }
  const rulerTags = [5000, 10000, A.A_FT].map((ft) => addTag({ text: `${fmt(ft)} ft`, kind: 'ruler', at: () => [...cornerXY(), ft], prio: 4, align: 'left' }));
  rulerTags.push(addTag({ text: `Heights ×${VEX}`, kind: 'ruler', at: () => [...cornerXY(), A.A_FT + 2600], prio: 4, align: 'left' }));
  // the ruler itself: a vertical line with ticks, at each corner (the nearest one is shown)
  const rulers = A.corners.map(([cx, cy]) => { const g = new THREE.Group(), m = lineMat({ color: '#a9bccb', width: 1.2, opacity: 0.75 }), gy = U(T.ft(cx, cy));
    g.add(makeLine([[cx, gy, -cy], [cx, U(A.A_FT + 2600), -cy]], m));
    for (let ft = 2000; ft <= A.A_FT; ft += 1000) { const big = ft % 5000 === 0 || ft === A.A_FT, L = big ? 0.9 : 0.45; if (U(ft) < gy) continue; g.add(makeLine([[cx - L, U(ft), -cy], [cx + L, U(ft), -cy]], big ? m : lineMat({ color: '#a9bccb', width: 1, opacity: 0.45 }))); }
    g.traverse((o) => { o.renderOrder = RO.top; if (o.material) scaleLine(o.material); }); g.visible = false; scene.add(g); return g; });

  // altitude tags for what is highlighted
  let altTags = [];
  function clearAlt() { for (const t of altTags) removeTag(t); altTags = []; }
  // an altitude tag stands on the edge nearest the camera, but not where the airplane's own tag already is
  const nearPlane = (x, y) => P.set && Math.hypot(x - P.x, y - P.y) < 3;
  function nearestOnLoop(loop) { const c = camera.position; let best = loop[0], bd = 1e18; for (const p of loop) { const d = (p[0] - c.x) ** 2 + (p[1] + c.z) ** 2 + (nearPlane(p[0], p[1]) ? 1e7 : 0); if (d < bd) { bd = d; best = p; } } return best; }
  function ringPoint(r) { const c = camera.position, a0 = Math.atan2(-c.z - r.cy, c.x - r.cx); for (const da of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) { const p = [r.cx + Math.cos(a0 + da) * r.r1, r.cy + Math.sin(a0 + da) * r.r1]; if (!nearPlane(p[0], p[1])) return p; } return [r.cx + Math.cos(a0) * r.r1, r.cy + Math.sin(a0) * r.r1]; }
  function buildAlt(set) {
    clearAlt(); const seen = new Set();
    for (const id of set) {
      const el = A.els.get(id); if (!el || !el.visible) continue; const a = el.def, col = el.st.glow;
      const add = (text, at) => { const key = ['b', 'c'].includes(el.group) ? text : text + id; if (seen.has(key)) return; seen.add(key); altTags.push(addTag({ text, kind: 'alt', color: col, at, prio: 10, align: 'right' })); };
      // Class G and the Class E floor are everywhere: their tags stand on the land in the middle of the view
      const mid = (agl) => () => { const t = controls.target, x = clamp(t.x, X0 + 1, X1 - 1), y = clamp(-t.z, Y0 + 1, Y1 - 1); return [x, y, T.ft(x, y) + agl(x, y)]; };
      if (el.kind === 'G') { add('Ground up to the Class E floor', mid((x, y) => eFloorAgl(x, y) * 0.45)); continue; }
      if (el.kind === 'A') { add('From 18,000 ft MSL', () => [...cornerXY(), A.A_FT]); add('up to FL600 (not drawn)', () => [...cornerXY(), A.A_FT + 2400]); continue; }
      if (el.kind === 'E1200') { add('Floor 1,200 ft AGL', mid(() => 1200)); add('up to 18,000 ft MSL', () => { const p = sideTagAt(0)(); return [p[0], p[1], 16500]; }); continue; }
      if (el.kind === 'E700') { add('Floor 700 ft AGL', () => { const p = nearestOnLoop(el.loop); return [p[0], p[1], T.ft(p[0], p[1]) + 700]; }); continue; }
      const pt = () => (el.ring ? ringPoint(el.ring) : nearestOnLoop(el.loop || [[0, 0]]));
      const fl = a.floor, ce = el.kind === 'ESFC' ? { ft: 17999, ref: 'MSL' } : a.ceil;
      add(el.kind === 'ESFC' ? 'continues up to 18,000 ft' : sayFt(ce, true), () => { const p = pt(); return [p[0], p[1], el.kind === 'ESFC' ? 7000 : Math.min(ce.ft, 17999)]; });
      add(sayFt(fl), () => { const p = pt(); return [p[0], p[1], fl.ref === 'SFC' ? T.ft(p[0], p[1]) : fl.ft]; });
    }
  }

  // ---------------------------------------------------------------- the airplane
  const plane = new THREE.Group(); plane.visible = false; scene.add(plane);
  const planeDrop = makeLine([[0, 0, 0], [0, 1, 0]], lineMat({ color: '#ffffff', width: 1.2, opacity: 0.7, dashed: true, dash: 0.25, gap: 0.18 })); planeDrop.renderOrder = RO.top; planeDrop.visible = false; scaleLine(planeDrop.material); scene.add(planeDrop);
  const planeRing = makeLine([[0, 0, 0], [1, 0, 0]], lineMat({ color: '#ffffff', width: 1.4, opacity: 0.85 })); planeRing.renderOrder = RO.top; planeRing.visible = false; scaleLine(planeRing.material); scene.add(planeRing);
  const planeTag = addTag({ text: '', kind: 'plane', at: () => [P.x, P.y, P.alt], prio: 11, align: 'right', dx: 22 }); planeTag.show = false;
  const P = { x: 0, y: 0, alt: 3000, hdg: 0, set: false };
  // a soft shadow on the ground under the airplane (straight below, as a diorama's would be), fainter the higher it flies
  const blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.45, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const planeBlob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: 0.5, color: '#000000', polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }));
  planeBlob.rotation.x = -Math.PI / 2; planeBlob.renderOrder = 5; planeBlob.visible = false; scene.add(planeBlob);
  // navigation lights at night: red on the left wingtip, green on the right, white on the tail (model axes: nose +x, right +z)
  const navMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, uniforms: { uI: { value: 0 }, uPx: { value: 7 * renderer.getPixelRatio() } },
    vertexShader: 'attribute vec3 aCol; uniform float uPx; varying vec3 vC; void main(){ vC = aCol; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = uPx; }',
    fragmentShader: 'uniform float uI; varying vec3 vC; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vC * (exp(-r * r * 3.0) + 0.8 * (1.0 - smoothstep(0.0, 0.35, r))) * uI, 1.0); }' });
  const navGeo = new THREE.BufferGeometry(); navGeo.setAttribute('position', new THREE.Float32BufferAttribute([0.3, 0.9, -5.4, 0.3, 0.9, 5.4, -4.2, 0.6, 0], 3)); navGeo.setAttribute('aCol', new THREE.Float32BufferAttribute([1, 0.15, 0.12, 0.2, 1, 0.4, 1, 1, 1], 3));
  const navPts = new THREE.Points(navGeo, navMat); navPts.visible = false; navPts.renderOrder = 41; navPts.frustumCulled = false; plane.add(navPts);
  const planeMats = [];
  let planeSpan = 1, sky = null, show = null;
  let npLoaded = false;
  const planeLoad = (async () => {
    try {
      const np = await loadPlane2({ base: models });
      for (const [k, v] of Object.entries({ nav_lights: 0, beacon: 0, strobe: 0 })) np.set(k, v);
      for (let i = 0; i < 40; i++) np.step(0.25, i * 0.25);
      const inner = new THREE.Group(); inner.add(np.group); const box = new THREE.Box3().setFromObject(np.group), c = box.getCenter(new THREE.Vector3());
      np.group.position.sub(c); np.group.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } if (o.isSprite) o.visible = false; });
      inner.traverse((o) => { o.renderOrder = 40; if (o.isMesh) for (const m of [].concat(o.material)) if (m.emissive && !planeMats.includes(m)) { m.userData.em0 = m.emissive.clone(); m.userData.ei0 = m.emissiveIntensity; planeMats.push(m); } });
      setPlaneNight();
      plane.add(inner); npLoaded = true; placePlane(); scalePlane(); prog(1, 'ready'); dirty();   // a view set before the model arrived shows it now
    } catch (e) { console.warn('Section 8: the airplane model did not load', e); prog(1, 'ready'); }
  })();
  // an interception (Study part 6): setJet({ act, you } | null), see scene3d-jet.js. The clock runs only while a jet is there
  const jet = createJet({ scene, plane, addTag, U, yaw: () => Math.atan2(Math.cos(P.hdg * D2R), Math.sin(P.hdg * D2R)) });
  let calm = false;                                                     // a close-up of Study part 7 without airspace
  const setQuiet = () => { const q = jet.on || calm; if (quiet !== q) { quiet = q; lights.daySky(quiet); applyLayers(); buildAlt(hiSet); } };
  function setJet(s) { jet.set(s || null, performance.now() / 1000); setQuiet();
    if (P.bank0 || P.turn0) { P.bank0 = P.turn0 = 0; } placePlane(); dirty(); }
  function jetStep() {
    const me = jet.step(performance.now() / 1000, reduced); if (!me) return false;
    if (me.bank !== (P.bank0 || 0) || me.turn !== (P.turn0 || 0)) { P.bank0 = me.bank; P.turn0 = me.turn; placePlane(); jet.step(performance.now() / 1000, reduced); }
    return !reduced;
  }
  function placePlane() {
    if (!P.set) { plane.visible = planeDrop.visible = planeRing.visible = planeBlob.visible = false; planeTag.show = false; sky && sky.follow(); return; }
    const y = U(P.alt), g = U(T.ft(P.x, P.y)); plane.position.set(P.x, y, -P.y);
    const h = (P.hdg - (P.turn0 || 0)) * D2R; plane.rotation.set(0, Math.atan2(Math.cos(h), Math.sin(h)), 0, 'YXZ'); plane.rotation.x = ((P.bank || 0) + (P.bank0 || 0)) * D2R;
    plane.visible = npLoaded; planeDrop.visible = planeRing.visible = true; planeTag.show = true;
    setLinePoints(planeDrop, [[P.x, y - 0.25, -P.y], [P.x, g + 0.04, -P.y]]);
    const rr = clamp(planeSpan * 0.16, 0.12, 0.6), ring = Array.from({ length: 49 }, (_, i) => { const a = i / 48 * Math.PI * 2, x = P.x + Math.cos(a) * rr, yy = P.y + Math.sin(a) * rr; return [x, U(T.ft(x, yy)) + 0.05, -yy]; });
    setLinePoints(planeRing, ring);
    planeBlob.visible = npLoaded; planeBlob.position.set(P.x, g + 0.03, -P.y); planeBlob.rotation.z = -h;
    const agl = Math.max(0, P.alt - T.ft(P.x, P.y)); planeBlob.material.opacity = 0.5 * clamp(1.15 - agl / 9000, 0.3, 1); planeBlob.scale.set(planeSpan * 0.95 * (1 + agl / 20000), planeSpan * 0.7 * (1 + agl / 20000), 1);
    planeTag.d.textContent = `${fmt(P.alt)} ft MSL`;
    sky && sky.follow();
  }
  function scalePlane() {
    if (!plane.visible) return;
    const d = camera.position.distanceTo(plane.position), span = clamp(d * (jet.on ? (camera.aspect < 1 ? 0.15 : 0.3) : sky && sky.small() ? 0.03 : 0.055), 0.16, 7);   // wingspan in NM: about the same size on screen at every distance
    if (Math.abs(span - planeSpan) > planeSpan * 0.02) { planeSpan = span; placePlane(); }
    plane.scale.setScalar(span / 11.0);                                                          // the model is in metres, 11 m span
  }

  // ---------------------------------------------------------------- highlight and hover
  let hiId = null, hoverId = null, hoverExt = null;
  const resolve = (id) => { if (!id) return new Set(); if (A.els.has(id)) return new Set([id]); const s = new Set(); for (const el of A.els.values()) if (el.group === id) s.add(el.id); if (id === 'e') for (const el of A.els.values()) if (el.group === 'e700') s.add(el.id); return s; };
  let hiSet = new Set(), hoverSet = new Set();
  function levels() {
    for (const el of A.els.values()) {
      el.level = hiSet.has(el.id) ? 'hi' : hoverSet.has(el.id) ? 'hover' : hiSet.size ? 'dim' : 'normal';
      el.solo = hiSet.size === 1 && hiSet.has(el.id);
    }
    // the Class E floors are the ceiling of Class G: they take Class G's colour when it is chosen
    const g = A.els.get('g'); A.gTint = g ? (g.level === 'hi' ? 1 : g.level === 'hover' ? 0.6 : 0) : 0; A.gLevel = g && g.level;
    dirty();
  }
  function highlight(id) {
    hiId = id || null; hiSet = resolve(hiId); levels(); buildAlt(hiSet); return hiSet.size > 0;
  }
  function setHoverInt(id) { hoverId = id || null; hoverSet = resolve(hoverId); levels(); }
  function setHover(id) { hoverExt = id || null; setHoverInt(hoverExt); }

  // per-frame easing of every part toward its level
  const FILL = { normal: 1, hover: 1.9, hi: 2.7, dim: 0.26 }, LINE = { normal: 1, hover: 1.15, hi: 1.3, dim: 0.3 }, WIDTH = { normal: 1, hover: 1.4, hi: 1.85, dim: 0.85 };
  let tNow = 0;
  function stepParts(dt) {
    const k = 1 - Math.exp(-dt * 11); let moving = false;
    for (const el of A.els.values()) {
      if (!el.visible) continue;
      for (const p of el.parts) {
        let target, w = null;
        const lv = el.level;
        if (p.role === 'internal') target = el.solo ? 1 : 0;
        else if (p.role === 'fill' || p.role === 'band') target = FILL[lv];
        else if (p.role === 'sheet') { const gl = A.gLevel && A.gLevel !== 'normal' && A.gLevel !== 'dim' ? A.gLevel : null; target = Math.max(FILL[lv], gl ? FILL[gl] * 0.9 : 0); if (lv === 'dim' && gl) target = FILL[gl] * 0.9; }
        else if (p.role === 'seam') target = { normal: 1, hover: 1.6, hi: 2.4, dim: 0.3 }[lv];
        else { target = LINE[lv]; w = WIDTH[lv]; }
        if (el.pulse && (lv === 'hi' || lv === 'hover')) { p.cur = target * (1 + 0.45 * (0.5 + 0.5 * Math.sin(tNow * 2.6))); }
        else { p.cur += (target - p.cur) * k; if (Math.abs(target - p.cur) > 0.004) moving = true; else p.cur = target; }
        const m = p.mat;
        if (p.role === 'internal') { p.obj.visible = p.cur > 0.01; m.uniforms.uOpacity.value = m.userData.base * p.cur; }
        else if (m.uniforms && m.uniforms.uOpacity) { m.uniforms.uOpacity.value = m.userData.base * p.cur; if (m.uniforms.uBright) m.uniforms.uBright.value = lv === 'hi' ? 1.3 : lv === 'hover' ? 1.12 : 1; if (m.uniforms.uG) { const tg = A.gTint || 0; m.uniforms.uG.value += (tg - m.uniforms.uG.value) * k; if (Math.abs(tg - m.uniforms.uG.value) > 0.004) moving = true; } }
        else { m.opacity = Math.min(1, m.userData.base * p.cur); if (w !== null) { const tw = m.userData.width * w; m.linewidth += (tw - m.linewidth) * k; } }
      }
    }
    return moving;
  }

  // ---------------------------------------------------------------- camera poses and flights
  const camState = () => { const t = controls.target, v = camera.position.clone().sub(t), dist = v.length(); return { target: t.clone(), dist, az: (Math.atan2(v.x, -v.z) / D2R + 360) % 360, el: Math.asin(clamp(v.y / dist, -1, 1)) / D2R }; };
  const camAt = (target, az, el, dist) => { const a = az * D2R, e = el * D2R; return new THREE.Vector3(target.x + dist * Math.cos(e) * Math.sin(a), target.y + dist * Math.sin(e), target.z - dist * Math.cos(e) * Math.cos(a)); };
  function fitDist(view, az, el, topFt, k = 1) {
    const [vx0, vy0, vx1, vy1] = view, target = new THREE.Vector3((vx0 + vx1) / 2, U(topFt * 0.32), -(vy0 + vy1) / 2);
    const pts = []; for (const x of [vx0, vx1]) for (const y of [vy0, vy1]) for (const ft of [1000, topFt]) pts.push(new THREE.Vector3(x, U(ft), -y));
    const cam = camera.clone(); let lo = 2, hi = 600;
    const xs = 0.94 * (1 + Math.max(0, 1 - camera.aspect) * 1.4);   // a tall phone view may crop the sides of the box a little, or the airspace would be tiny
    for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; cam.position.copy(camAt(target, az, el, mid)); cam.lookAt(target); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
      const yTop = 0.9 - (H > 0 ? 2 * safeTop / H : 0);   // leave the strip under a title card that sits over the view
      const ok = pts.every((p) => { const q = p.clone().project(cam); return Math.abs(q.x) <= xs && q.y <= yTop && q.y >= -0.9 && q.z < 1; }); if (ok) hi = mid; else lo = mid; }
    return { target, dist: hi * k };
  }
  const tweens = [];
  const tween = (dur, fn, done) => { if (reduced || dur <= 0) { fn(1); done && done(); kick(); return; } tweens.push({ t0: performance.now(), dur, fn, done }); kick(); };
  let viewId = null;
  function setView(v, { animate = true } = {}) {
    let pose, piece = null;
    if (typeof v === 'string') { piece = REGION.pieces.find((p) => p.id === v); if (!piece) return false; const ps = POSES[v] || POSES.all; const f = fitDist(piece.view, ps.az, ps.el, ps.top, ps.k); pose = { target: f.target, az: ps.az, el: ps.el, dist: f.dist }; viewId = v; }
    else { pose = { target: new THREE.Vector3(v.target[0], U(v.target[2] || 0), -v.target[1]), az: v.az, el: v.el, dist: v.dist }; viewId = null; }
    const from = camState(); let daz = ((pose.az - from.az + 540) % 360) - 180;
    tweens.length = 0;
    tween(animate ? 1250 : 0, (t) => { const e = ease(t), tg = from.target.clone().lerp(pose.target, e);
      const dist = Math.exp(Math.log(from.dist) + (Math.log(pose.dist) - Math.log(from.dist)) * e);
      controls.target.copy(tg); camera.position.copy(camAt(tg, from.az + daz * e, from.el + (pose.el - from.el) * e, dist)); camera.lookAt(tg); });
    if (piece && piece.plane) setPlane(piece.plane, { animate });
    return true;
  }
  let planeTween = null;
  function setPlane(p, { animate = true } = {}) {
    if (!p) { P.set = false; placePlane(); dirty(); return; }
    const to = { x: p.x, y: p.y, alt: p.alt, hdg: p.hdg ?? 0 };
    if (!P.set || !animate || reduced) { Object.assign(P, to, { set: true, bank: 0 }); placePlane(); dirty(); return; }
    const from = { x: P.x, y: P.y, alt: P.alt, hdg: P.hdg }, dh = ((to.hdg - from.hdg + 540) % 360) - 180, dist = Math.hypot(to.x - from.x, to.y - from.y), lift = Math.min(9000, dist * 260);
    if (planeTween) planeTween.dead = true;
    const tw = { dead: false }; planeTween = tw;
    tween(1400, (t) => { if (tw.dead) return; const e = ease(t); P.x = from.x + (to.x - from.x) * e; P.y = from.y + (to.y - from.y) * e; P.alt = from.alt + (to.alt - from.alt) * e + Math.sin(Math.PI * e) * lift; P.hdg = from.hdg + dh * e; P.bank = Math.sin(Math.PI * e) * clamp(dh * 0.4, -25, 25); P.set = true; placePlane(); }, () => { if (!tw.dead) { Object.assign(P, to, { bank: 0 }); placePlane(); } });
  }

  // ---------------------------------------------------------------- picking: shells by ray, the land and the Class E floors by marching the ray
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const SFC_PRIO = ['TFR', 'P', 'R', 'D', 'ESFC', 'B', 'C', 'ALERT'];
  function groundPick(x, y) {
    let best = null, bp = 99;
    for (const el of A.els.values()) { if (!el.visible || el.def.floor.ref !== 'SFC' || !el.def.shape || el.def.shape.type === 'all') continue; const i = SFC_PRIO.indexOf(el.kind); if (i < 0 || i >= bp) continue; if (inShape(el.def.shape, x, y)) { best = el.id; bp = i; } }
    return best;
  }
  function pickAt(cx, cy) {
    const r = canvas.getBoundingClientRect(); ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
    const objs = []; for (const el of A.els.values()) if (el.visible) for (const o of el.pick) objs.push(o);
    const hits = ray.intersectObjects(objs, false); const first = hits[0];
    const o = ray.ray.origin, d = ray.ray.direction, tMax = Math.min(first ? first.distance : 900, 900);
    const eVis = layers.e; let prevAbove = null, prevSheet = null;
    for (let t = 0.5; t < tMax; t += 0.1) {
      const x = o.x + d.x * t, y = -(o.z + d.z * t), py = o.y + d.y * t;
      if (x < X0 - 0.01 || x > X1 + 0.01 || y < Y0 - 0.01 || y > Y1 + 0.01) { prevSheet = null; continue; }
      const gy = U(T.ft(x, y));
      if (py < gy) return groundPick(x, y);
      if (eVis && py < gy + U(1300)) {
        const f = eFloorAgl(x, y), sy = gy + U(f), above = py > sy;
        if (f > 0 && prevSheet !== null && prevAbove !== above) { if (f === 700) { for (const el of A.els.values()) if (el.kind === 'E700' && el.visible && inShape(el.def.shape, x, y)) return el.id; } return 'e1200'; }
        prevAbove = above; prevSheet = f > 0 ? f : null;
      } else prevSheet = null;
    }
    return first ? first.object.userData.id : null;
  }
  const listeners = { pick: new Set(), hover: new Set() };
  function emit(name, v) { for (const f of listeners[name]) { try { f(v); } catch (e) { console.error(e); } } }
  let down = null, hoverT = 0, lastHover;
  const onDown = (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; };
  const onUp = (e) => { if (!down || down.id !== e.pointerId) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), dt = performance.now() - down.t; down = null;
    if (moved < 6 && dt < 700) emit('pick', pickAt(e.clientX, e.clientY)); };
  const onMove = (e) => { if (e.pointerType !== 'mouse' || e.buttons) return; const now = performance.now(); if (now - hoverT < 70) return; hoverT = now;
    const id = pickAt(e.clientX, e.clientY); if (id !== lastHover) { lastHover = id; canvas.style.cursor = id ? 'pointer' : ''; setHoverInt(id || hoverExt); emit('hover', id); } };
  const onLeave = () => { if (lastHover) { lastHover = null; canvas.style.cursor = ''; setHoverInt(hoverExt); emit('hover', null); } };
  canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointerup', onUp); canvas.addEventListener('pointermove', onMove); canvas.addEventListener('pointerleave', onLeave);

  // ---------------------------------------------------------------- render on demand
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  function dirty() { kick(); }
  function resize() {
    const w = canvas.clientWidth || canvas.parentElement?.clientWidth || 800, h = canvas.clientHeight || canvas.parentElement?.clientHeight || 600;
    if (w === W && h === H) return; W = w; H = h; renderer.setSize(w, h, false); camera.aspect = w / h; applyOffset(); camera.updateProjectionMatrix(); for (const t of tags) t.w = 0;
    dress.resize(h, camera.fov, renderer.getPixelRatio()); kick();
  }
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => resize()) : null; if (ro) ro.observe(canvas);
  // a band at the top of the view that a card covers (pixels): the picture's centre moves down by half of it, and
  // fitDist keeps the airspace out of it. Picking and the labels follow, because they read the same projection.
  let safeTop = 0;
  function applyOffset() { if (safeTop > 0 && W > 0 && H > 0) camera.setViewOffset(W, H, 0, -Math.round(safeTop / 2), W, H); else camera.clearViewOffset(); }
  function setSafe(top = 0) { const t = Math.max(0, Math.round(+top || 0)); if (t === safeTop) return; safeTop = t; applyOffset(); for (const tg of tags) tg.w = 0; kick(); }
  function keepInside() {
    const t = controls.target; t.x = clamp(t.x, X0 - 6, X1 + 6); t.z = clamp(t.z, -Y1 - 6, -Y0 + 6); t.y = clamp(t.y, 0, U(20000));
    const c = camera.position, gx = clamp(c.x, X0, X1), gy = clamp(-c.z, Y0, Y1), floorY = (c.x === gx && -c.z === gy ? U(T.ft(gx, gy)) : 0) + 0.8;
    if (c.y < floorY) c.y = floorY;
  }
  function frame(now) {
    raf = 0; const dt = lastT ? Math.min(0.1, (now - lastT) / 1000) : 1 / 60; lastT = now; tNow = now / 1000;
    let active = false;
    for (let i = tweens.length - 1; i >= 0; i--) { const tw = tweens[i], t = Math.min(1, (performance.now() - tw.t0) / tw.dur); tw.fn(t); if (t >= 1) { tweens.splice(i, 1); tw.done && tw.done(); } else active = true; }
    if (!active && controls.update()) active = true;
    keepInside();
    if (stepParts(dt)) active = true;
    const tfr = A.els.get('tfr-fire');
    // nearest corner: the ruler and the side tags stand there
    let best = 0, bd = 1e18; A.corners.forEach(([x, y], i) => { const d = (x - camera.position.x) ** 2 + (y + camera.position.z) ** 2; if (d < bd) { bd = d; best = i; } });
    if (best !== corner) { corner = best; }
    rulers.forEach((r, i) => { r.visible = i === corner && !lights.dayOn; });   // Section 9: no height ruler out the windshield
    scalePlane(); const flying = [jet.on && jetStep(), show && show.on && show.step(performance.now() / 1000, reduced)].some(Boolean);
    sky.update();
    const t0 = performance.now(); renderer.render(scene, camera); renderMs = performance.now() - t0; frames++;
    placeTags();
    settled = !active;
    if (active || flying) kick(); else if (tfr && tfr.visible && (tfr.level === 'hi' || tfr.level === 'hover') && !reduced) { lastT = 0; clearTimeout(pulseT); pulseT = setTimeout(kick, 60); } else lastT = 0;
  }
  let settled = false, pulseT = 0;
  // is a point behind the land, seen from the camera? (march the line of sight over the terrain)
  const c3 = new THREE.Vector3();
  function hidden(at) {
    const c = camera.position, tx = at[0], ty = U(at[2]), tz = -at[1], dx = tx - c.x, dy = ty - c.y, dz = tz - c.z, L = Math.hypot(dx, dy, dz), n = Math.min(400, Math.ceil(L / 0.3));
    for (let i = 1; i < n - 2; i++) { const f = i / n, x = c.x + dx * f, z = c.z + dz * f, y = c.y + dy * f; if (x < X0 || x > X1 || -z < Y0 || -z > Y1) continue; if (y < U(T.ft(x, -z)) - 0.05) return true; }
    return false;
  }
  // tags: project, then place the most important first and drop any that would cover one already placed
  const v3 = new THREE.Vector3();
  // Calm labels: the chosen element's tags first, then by priority; a tag never covers another (a little air round each);
  // airports only near what is chosen, and only the towered ones from far away; at most `budget` area and airport
  // tags at once (fewer on a small screen)
  const LEVEL_BOOST = { hi: 20, hover: 10 };
  const eff = (t) => t.prio + (t.el ? LEVEL_BOOST[t.el.level] || 0 : 0);
  const airportShown = (ap, far) => {
    if (quiet) return false;
    if (hiSet.size) { for (const id of hiSet) { const el = A.els.get(id); if (el && el.def.shape && el.def.shape.type !== 'all' && inShape(el.def.shape, ap.x, ap.y)) return true; } return [...hiSet].some((id) => { const el = A.els.get(id); return el && el.def.shape && el.def.shape.type === 'all'; }) && !far; }
    return !far || ap.tower !== 'none';
  };
  function placeTags() {
    const placed = [], list = tags.slice().sort((a, b) => eff(b) - eff(a));
    const budget = clamp(Math.round(W * H / 30000), 6, 16), far = camera.position.distanceTo(controls.target) > 140; let used = 0;
    for (const t of list) {
      let ok = t.show !== false; const el = t.el;
      if (el && !el.visible) ok = false;
      if (ok && t.ap && !airportShown(t.ap, far)) ok = false;
      const counted = t.kind === 'group' || t.kind === 'airport';
      if (ok && counted && used >= budget) ok = false;
      if (ok) { const at = typeof t.at === 'function' ? t.at() : t.at; v3.set(at[0], U(at[2]), -at[1]).project(camera); ok = v3.z < 1 && Math.abs(v3.x) < 1.02 && Math.abs(v3.y) < 1.02;
        if (ok) { if (!t.w) { t.w = t.d.offsetWidth; t.h = t.d.offsetHeight; }
          const px = (v3.x + 1) / 2 * W, py = (1 - v3.y) / 2 * H;
          if (t.occlude && hidden(at)) ok = false;
          // altitude tags may move to another side of their point rather than vanish behind a tag already placed
          const aligns = t.kind === 'alt' || t.kind === 'dim' || t.kind === 'wx' ? [t.align, ...['right', 'left', 'above', 'below'].filter((a) => a !== t.align)] : [t.align];
          let put = null;
          if (ok) for (const al of aligns) {
            let x = px, y = py;
            if (al === 'above') { x -= t.w / 2; y -= t.h + 6; } else if (al === 'below') { x -= t.w / 2; y += 4; } else if (al === 'right') { x += 8 + t.dx; y -= t.h / 2; } else { x -= t.w + 8; y -= t.h / 2; }
            x = clamp(x, 2, W - t.w - 2); y = clamp(y, 2, H - t.h - 2);
            const box = [x - 4, y - 3, x + t.w + 4, y + t.h + 3];
            if (!placed.some((b) => b[0] < box[2] && box[0] < b[2] && b[1] < box[3] && box[1] < b[3])) { put = [x, y, box]; break; }
          }
          if (!put) ok = false;
          else { placed.push(put[2]); if (counted) used++; t.d.style.transform = `translate(${Math.round(put[0])}px,${Math.round(put[1])}px)`; } } }
      const dim = ok && el && el.level === 'dim';
      const op = ok ? (dim ? '0.45' : '1') : '0';
      if (t.d.style.opacity !== op) t.d.style.opacity = op;
      t.d.style.visibility = ok ? 'visible' : 'hidden';
    }
  }

  // ---------------------------------------------------------------- the rest of the API
  function setTower(open) {
    if (!!open === towerOpen) return; towerOpen = !!open;
    const old = A.els.get('d-xyz'); if (old && old.tagObj) { removeTag(old.tagObj); old.tagObj = null; }
    const el = A.rebuild('d-xyz', towerOpen ? undefined : 'ESFC'); el.visible = layers.d; el.obj.visible = layers.d; for (const p of el.parts) scaleLine(p.mat);
    elTags(); levels(); buildAlt(hiSet); dress.setTower(towerOpen); dirty();
  }
  function setTfr(on) { tfrOn = !!on; layers.tfr = tfrOn; applyLayers(); }
  function setLayers(o) { for (const k of Object.keys(o || {})) if (k in layers) layers[k] = !!o[k]; tfrOn = layers.tfr; applyLayers(); buildAlt(hiSet); }
  let groundTex = null;
  function setGround(cv) {
    const TU = landMat.userData.TU;
    if (groundTex) { groundTex.dispose(); groundTex = null; }
    if (cv) { groundTex = new THREE.CanvasTexture(cv); groundTex.colorSpace = THREE.SRGBColorSpace; groundTex.anisotropy = renderer.capabilities.getMaxAnisotropy(); TU.uGround.value = groundTex; TU.uGroundMix.value = 1; }
    else { TU.uGround.value = landMat.userData.blank; TU.uGroundMix.value = 0; }
    dress.group.visible = block.lake.visible = !cv;   // the chart draws its own water, roads, towns and airports
    renderer.shadowMap.needsUpdate = true;
    dirty();
  }
  // ---------------------------------------------------------------- weather, course and clearances; day and night
  sky = buildSky({ scene, T, sunDir: lights.sunDir, scaleLine, addTag, removeTag, getPlane: () => P, camera });
  show = createShow({ scene, camera, addTag, removeTag, U, ground: (x, y) => U(T.ft(clamp(x, X0, X1), clamp(y, Y0, Y1))), line: (pts, o) => { const l = makeLine(pts, lineMat(o)); scaleLine(l.material); l.renderOrder = RO.top; return l; } });
  function setShow(list, still = false) { show.set(list || null, performance.now() / 1000); calm = !!(list && still); setQuiet(); dirty(); }
  function setClouds(list) { sky.setClouds(list); sky.setNight(moodK); renderer.shadowMap.needsUpdate = true; dirty(); }
  function setVis(sm) { sky.setVis(sm); dirty(); }
  function setRoute(pts) { sky.setRoute(pts); dirty(); }
  function setClearance(o) { sky.setClearance(o); scalePlane(); dirty(); }
  let mood = 'day', moodK = 0, moodTw = null;
  function setPlaneNight() { for (const m of planeMats) { m.emissive.copy(m.userData.em0).lerp(new THREE.Color('#7f93ad'), moodK * 0.6); m.emissiveIntensity = m.userData.ei0 + moodK * 0.35; } navMat.uniforms.uI.value = moodK; navPts.visible = moodK > 0.01; }
  function applyMood(k) { moodK = k; lights.mood(k); dress.setNight(k); sky.setNight(k); setPlaneNight(); }
  function setMood(m, { animate = true } = {}) {
    if (m !== 'night' && m !== 'day') return false; if (m === mood) return true; mood = m;
    const from = moodK, to = m === 'night' ? 1 : 0, tw = {}; moodTw = tw;
    tween(animate ? 700 : 0, (t) => { if (moodTw === tw) applyMood(from + (to - from) * ease(t)); });
    return true;
  }
  function project(x, y, altFt) { v3.set(x, U(altFt || 0), -y).project(camera); return { x: (v3.x + 1) / 2 * W, y: (1 - v3.y) / 2 * H, visible: v3.z < 1 && Math.abs(v3.x) <= 1 && Math.abs(v3.y) <= 1 }; }
  function on(name, cb) { listeners[name].add(cb); return () => listeners[name].delete(cb); }
  function dispose() {
    cancelAnimationFrame(raf); raf = 0; clearTimeout(pulseT); ro && ro.disconnect(); controls.dispose();
    canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointerup', onUp); canvas.removeEventListener('pointermove', onMove); canvas.removeEventListener('pointerleave', onLeave);
    scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach((m) => { for (const v of Object.values(m)) if (v && v.isTexture) v.dispose(); m.dispose(); }); });
    feat.dispose(); renderer.dispose(); for (const t of tags.slice()) removeTag(t); if (!labels) host.remove();
  }
  const state = () => ({ busy: !settled || tweens.length > 0, view: viewId, highlight: hiId, hover: hoverId, tower: towerOpen, tfr: tfrOn, layers: { ...layers }, plane: P.set ? { x: P.x, y: P.y, alt: P.alt, hdg: P.hdg } : null, planeLoaded: npLoaded, renderMs, frames, camera: camState(), mood, ...sky.state(), dress: dress.counts, loadMs, jet: jet.state(), show: show.state(), shells: [...A.els.values()].filter((e) => e.obj.visible).length });

  // first picture: the whole region, the airplane over the valley
  resize();
  camera.position.copy(camAt(new THREE.Vector3(11, 2, 3), 196, 34, 200)); controls.target.set(11, 2, 3); camera.lookAt(controls.target);
  setView('all', { animate: false });
  { const d0 = REGION.pieces.find((p) => p.id === 'd'); if (d0 && d0.plane) setPlane(d0.plane, { animate: false }); }
  renderer.shadowMap.needsUpdate = true;
  kick();
  return { setView, highlight, setHover, setTower, setTfr, setPlane, setLayers, setGround, setClouds, setVis, setRoute, setClearance, setMood, setSafe, setJet, setShow, on, project, resize, dispose, state, groundFt: (x, y) => T.ft(x, y), planeReady: planeLoad, scene, camera, renderer, controls, els: A.els,
    // Section 9 (additive): its own tags, objects and redraws on the same scene
    addTag, removeTag, kick, terrain: T, isHidden: hidden, get settled() { return settled; },
    setDaySky: (on) => { lights.daySky(on); for (const t of rulerTags) t.show = !on; dirty(); }, get daySky() { return lights.dayOn; } };
}
