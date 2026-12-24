// The 3D world of the Section 7 (radio) video shots: Section 7's own airports, tower and Cessna (src/ap/scene.js), in the
// site's clear-day light. The world is drawn once for a camera that stands still and kept as a picture; the airplanes
// (with true shadows) are drawn over it every frame, hidden where a building or a tree stands in front of them.
// The frame is the airport's: x east, y north, z up, metres. A pose is where the airplane's wheels are, under its middle.
import './rxenv.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createScene } from '../../ap/scene.js';
import { propBlur } from '../../home/stage.js';
import { ease, seg, lerp } from './anim.js';

const W = 1920, H = 1080, D2R = Math.PI / 180, B = (e, n, z = 0) => new THREE.Vector3(e, z, -n), lin = (h) => new THREE.Color(h).convertSRGBToLinear();
export const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const LIGHT = {
  day: { sun: 3.1, sunC: '#fff3df', el: 46, az: 150, hemi: 1.75, hs: '#dcefff', hg: '#b9b48f', hor: '#d3ebf8', mid: '#8fcdf2', zen: '#3f9ce0', glow: '#fff6e2', cl: '#ffffff', cd: '#c3d3e0', fog: 2.4e-5, exp: 1.0, env: 1.15, stars: 0, night: 0, tm: THREE.NeutralToneMapping },
  dusk: { sun: 1.3, sunC: '#ffc08a', el: 7, az: 250, hemi: 1.05, hs: '#b9bfe6', hg: '#6d6358', hor: '#ffc592', mid: '#c4a6c0', zen: '#4a68a8', glow: '#ff9a50', cl: '#ffd3ad', cd: '#8a7690', fog: 2.6e-5, exp: 1.05, env: 0.6, stars: 0.1, night: 0.65, tm: THREE.NeutralToneMapping },
  night: { sun: 0.35, sunC: '#a8c0ff', el: 40, az: 210, hemi: 0.55, hs: '#4a63a6', hg: '#20283a', hor: '#1c2b4e', mid: '#13203f', zen: '#0a1228', glow: '#000000', cl: '#2a3656', cd: '#141c30', fog: 2.6e-5, exp: 1.15, env: 0.22, stars: 0.9, night: 1, tm: THREE.NeutralToneMapping },
};
const TINT = { oth: '#2F8C9C', p1: '#2F8C9C', p2: '#E0B23A', p3: '#C9503F', p4: '#6E8F4E' };   // you stay white; other airplanes have a paint colour

// a lighter copy of a mesh for an airplane that is small on the screen: corners closer together than g metres become one
const LIGHTER = new Map();
export function lighter(geo, g, M) {
  const key = geo.uuid + g.toFixed(4); if (LIGHTER.has(key)) return LIGHTER.get(key);
  const P = geo.attributes.position, n = P.count, id = new Int32Array(n), seen = new Map(), v = new THREE.Vector3(), I = geo.index, out = [], tri = new Set();
  for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i); if (M) v.applyMatrix4(M); const k = Math.round(v.x / g) * 73856093 ^ Math.round(v.y / g) * 19349663 ^ Math.round(v.z / g) * 83492791; const q = seen.get(k); if (q === undefined) { seen.set(k, i); id[i] = i; } else id[i] = q; }
  const m = I ? I.count : n; for (let i = 0; i < m; i += 3) { const a = id[I ? I.getX(i) : i], b = id[I ? I.getX(i + 1) : i + 1], c = id[I ? I.getX(i + 2) : i + 2]; if (a === b || b === c || a === c) continue; const k = [a, b, c].sort((x, y) => x - y).join(); if (tri.has(k)) continue; tri.add(k); out.push(a, b, c); }
  const r = new THREE.BufferGeometry(); for (const k in geo.attributes) r.setAttribute(k, geo.attributes[k]); r.setIndex(out); r.boundingSphere = geo.boundingSphere; LIGHTER.set(key, r); return r;
}

export async function makeWorld(cfg, root) {
  const div = document.createElement('div'); div.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;visibility:hidden;pointer-events:none`; root.appendChild(div);
  const S = await createScene({ stage: div, makeRenderer: (o) => new THREE.WebGLRenderer({ ...o, alpha: true, preserveDrawingBuffer: true }) }), R = S.renderer; R.setAnimationLoop(null);
  await new Promise((r) => setTimeout(r, 60)); R.setPixelRatio(1);
  if (cfg.ap && cfg.ap !== 'KXYZ') await S.useAirport(cfg.ap);
  const A = S.airport(), sc = S.scene, kids = sc.children, sky = kids.find((o) => o.renderOrder === -10), sun = kids.find((o) => o.isDirectionalLight), hemi = kids.find((o) => o.isHemisphereLight), craft = S.craft;
  const LU = A.grp.children.find((o) => o.isPoints && o.renderOrder === 4).material.uniforms, gunP = S.APS.KXYZ.grp.children.find((o) => o.isPoints && o.renderOrder === 6);
  for (const o of kids) if (o.isMesh && o.renderOrder === 3) o.visible = false;   // Section 7's soft shadow decals: true shadows here
  A.sock.rotation.set(0, (90 - ((cfg.wind ? cfg.wind[0] : 190) + 180)) * D2R, -lerp(80, 4, Math.min(1, (cfg.wind ? cfg.wind[1] : 11) / 15)) * D2R, 'YZX');
  // asphalt a little lighter than in the lesson, so a runway seen from far above is grey and not black
  A.grp.traverse((o) => { if (o.isMesh && o.material && /^Asphalt/.test(o.material.name || '')) o.material.color.set(o.material.name === 'Asphalt' ? '#7d8186' : '#8d9196'); });

  // the airport model has the numbers 36 and 9 painted, but not the ones at the other two ends: paint them
  if (A.id === 'KXYZ') for (const [text, x, y, turn] of [['18', 0, 1262, Math.PI], ['27', 386, 1000, Math.PI / 2]]) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 320; const g = cv.getContext('2d'); g.fillStyle = '#e4e1d8'; g.font = '700 330px "Liberation Sans Narrow", "Arial Narrow", Archivo, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const w = g.measureText(text).width; g.translate(128, 292); g.scale(Math.min(1, 230 / w), 1.12); g.fillText(text, 0, 0);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(15, 18.3), new THREE.MeshLambertMaterial({ map: tx, transparent: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.geometry.rotateX(-Math.PI / 2); m.position.copy(B(x, y, .05)); m.rotation.y = turn; m.renderOrder = 2; A.grp.add(m);
  }

  // ---- the airplanes: their own scene, with the same light
  const fs = new THREE.Scene(), fsun = sun.clone(), fhemi = hemi.clone(); fsun.layers.enableAll(); fhemi.layers.enableAll(); fs.add(fsun, fsun.target, fhemi); fs.environment = sc.environment;
  // what can stand in front of an airplane: buildings, the tower, signs and trees (shape only, no colour)
  const hide = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide }), bb = new THREE.Box3(), sz = new THREE.Vector3(); A.grp.updateMatrixWorld(true);
  // cut into pieces of 60 m, so that only the few near an airplane are drawn with it
  const front = [], pieces = (o) => { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, P = g.attributes.position, cells = new Map(), a = new THREE.Vector3(), q = [];
    for (let i = 0; i + 2 < P.count; i += 3) { q.length = 0; for (let k = 0; k < 3; k++) { a.fromBufferAttribute(P, i + k).applyMatrix4(o.matrixWorld); q.push(a.x, a.y, a.z); } const key = Math.floor((q[0] + q[3] + q[6]) / 180) + ',' + Math.floor((q[2] + q[5] + q[8]) / 180); let c = cells.get(key); if (!c) cells.set(key, c = []); c.push(...q); }
    return [...cells.values()].map((v) => { const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); return new THREE.Mesh(h, hide); }); };
  A.grp.traverse((o) => { if (!o.isMesh || o.material?.transparent || o === A.land.near || o === A.land.far) return; for (let q = o; q && q !== A.grp; q = q.parent) if (!q.visible) return; bb.setFromObject(o); bb.getSize(sz); if (sz.y < .7) return;
    if (!o.isInstancedMesh) return front.push(...pieces(o));
    const m = new THREE.InstancedMesh(o.geometry, hide, o.count); m.instanceMatrix = o.instanceMatrix; m.matrixAutoUpdate = false; m.matrix.copy(o.matrixWorld); m.renderOrder = -100; m.frustumCulled = false; fs.add(m); });
  for (const m of front) { m.renderOrder = -100; m.geometry.computeBoundingSphere(); fs.add(m); }
  const np = S.np; craft.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(np.group), MIDX = -2.6, FOOT = box.min.y - craft.position.y;
  const propAt = (() => { const c = np.partBox('Propeller').getCenter(new THREE.Vector3()); return np.group.worldToLocal(c); })();
  const blur = new THREE.MeshBasicMaterial({ map: propBlur(), transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  let shGeo = null;   // one mesh of the whole airplane, flattened onto the ground along the sunlight
  const shadowGeo = () => { if (shGeo) return shGeo; const inv = new THREE.Matrix4().copy(np.group.matrixWorld).invert(), g = []; np.group.traverse((o) => { if (!o.isMesh || !o.visible || !o.geometry.attributes.position || (o.material && (o.material.transparent || o.material.visible === false)) || o.userData.proxy) return; let q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); for (const k of Object.keys(q.attributes)) if (k !== 'position') q.deleteAttribute(k); q.morphAttributes = {}; q.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)); g.push(q); }); return (shGeo = lighter(mergeGeometries(g, false), .07)); };
  const shMat = new THREE.MeshBasicMaterial({ color: 0x10202c, transparent: true, opacity: .42, depthWrite: false, side: THREE.DoubleSide, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp, toneMapped: false });
  const planes = {};
  function addPlane(id, c) {
    const g = np.group.clone(true), out = new THREE.Group(), inn = new THREE.Group(); inn.add(g); out.add(inn); fs.add(out); g.position.x += -MIDX; g.position.y += -FOOT; g.traverse((o) => { o.layers.set(0); if (o.isMesh) { o.frustumCulled = false; const gr = grain(c); if (gr) { const s = new THREE.Vector3().setFromMatrixScale(o.matrixWorld).x || 1; o.geometry = lighter(o.geometry, gr / s); } } if (/Sun_Visor/.test(o.name)) o.visible = false; });
    const tint = c.tint === undefined ? TINT[id] : c.tint; if (tint) { const tc = lin(tint), done = new Map(); g.traverse((o) => { if (!o.isMesh) return; const fix = (m) => { if (!m || !/^(Paint_White|Livery_)/.test(m.name)) return m; if (!done.has(m)) { const k = m.clone(); if (m.name === 'Paint_White') k.color.copy(tc); else k.color.multiplyScalar(.55); done.set(m, k); } return done.get(m); }; o.material = Array.isArray(o.material) ? o.material.map(fix) : fix(o.material); }); }
    const pr = g.getObjectByName('Propeller'); let disc = null; if (c.prop !== false && pr) { pr.visible = false; disc = new THREE.Mesh(new THREE.CircleGeometry(.98, 40), blur); disc.position.copy(propAt); disc.renderOrder = 60; g.add(disc); }
    let sh = null; if (c.shadow !== false) { sh = new THREE.Mesh(shadowGeo(), shMat); sh.matrixAutoUpdate = false; sh.frustumCulled = false; sh.renderOrder = -50; fs.add(sh); }
    return (planes[id] = { id, c, out, inn, g, sh, disc, p: null, vis: false });
  }
  // the pose at time t: keys [{ t, p: [x, y, z], hdg, pitch, bank }]; curve: a smooth path; auto: heading along the path
  function poseAt(c, t) {
    const K = c.keys; let i = 0; while (i + 1 < K.length && t >= K[i + 1].t) i++; const a = K[i], b = K[Math.min(K.length - 1, i + 1)], u0 = a === b ? 0 : seg(t, a.t, b.t), u = b.ease === 'in' ? u0 * u0 : b.ease === 'out' ? 1 - (1 - u0) ** 2 : b.ease === 'both' ? u0 * u0 * (3 - 2 * u0) : u0;
    const at = (j, v) => { const A0 = K[j], B0 = K[Math.min(K.length - 1, j + 1)]; if (!c.curve || K.length < 3) return mix3(A0.p, B0.p, v); const p0 = K[Math.max(0, j - 1)].p, p3 = K[Math.min(K.length - 1, j + 2)].p; return [0, 1, 2].map((q) => { const [A1, B1, C1, D1] = [p0[q] ?? 0, A0.p[q] ?? 0, B0.p[q] ?? 0, p3[q] ?? 0]; return .5 * (2 * B1 + (C1 - A1) * v + (2 * A1 - 5 * B1 + 4 * C1 - D1) * v * v + (3 * B1 - A1 - 3 * C1 + D1) * v * v * v); }); };
    const p = at(i, u).map((v) => v ?? 0); let hdg; if (c.auto && a !== b) { const e = .02, q = at(i, Math.min(1, u + e)), r = at(i, Math.max(0, u - e)); hdg = Math.atan2(q[0] - r[0], q[1] - r[1]) / D2R; } else { const h0 = a.hdg ?? 0, h1 = b.hdg ?? h0; hdg = h0 + (((h1 - h0 + 540) % 360) - 180) * ease(u0); }
    return { p: [p[0], p[1], p[2] || 0], hdg, pitch: lerp(a.pitch || 0, b.pitch ?? a.pitch ?? 0, ease(u0)), bank: lerp(a.bank || 0, b.bank ?? a.bank ?? 0, ease(u0)), k: lerp(a.k ?? c.k ?? 1, b.k ?? c.k ?? 1, u0) };
  }
  const M1 = new THREE.Matrix4(), SH = new THREE.Matrix4(), phase = (t) => Math.round(Math.floor(t * 15 + .01) / 15 * 9 / (Math.PI / 10)) % 20;   // the turning propeller: 20 pictures a turn, a new one 15 times a second, so that an airplane standing still is drawn 20 times, not in every frame
  function placePlanes(t) {
    const L = sun.position; SH.set(1, -L.x / L.y, 0, 0, 0, 0, 0, .05, 0, -L.z / L.y, 1, 0, 0, 0, 0, 1);
    for (const id in planes) { const q = planes[id], s = q.c.t || [-1, null]; q.vis = t >= s[0] && (s[1] == null || t < s[1]); q.out.visible = q.vis; if (q.sh) q.sh.visible = q.vis && LIGHT[tod].night < .9; q.p = poseAt(q.c, t); if (!q.vis) continue;
      q.out.position.copy(B(...q.p.p)); q.out.rotation.set(q.p.bank * D2R, (90 - q.p.hdg) * D2R, q.p.pitch * D2R, 'YZX'); q.out.scale.setScalar(q.p.k); q.out.updateMatrixWorld(true); if (q.disc) q.disc.rotation.z = phase(t) * Math.PI / 10;
      if (q.sh) q.sh.matrix.multiplyMatrices(SH, M1.multiplyMatrices(q.g.matrixWorld, new THREE.Matrix4())); }
  }

  // how large an airplane gets on the screen in this shot decides how fine its mesh has to be
  function grain(c) { let best = 1e9; for (let i = 0; i <= 12; i++) { const t = i / 12 * (cfg.duration || 10), q = poseAt(c, t); setCam(t); const d = Math.hypot(cam.position.x - q.p[0], cam.position.z + q.p[1], cam.position.y - q.p[2]); best = Math.min(best, d / q.k); } const g = .55 * best * Math.tan(cam.fov * D2R / 2) / (H / 2); return g < .004 ? 0 : Math.min(.09, g); }

  // ---- light
  let tod = null;
  function setTod(k) {
    if (tod === k) return; tod = k; const L = LIGHT[k]; S.setTod(k); const az = L.az * D2R, el = L.el * D2R; sun.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).multiplyScalar(1000); sun.intensity = L.sun; sun.color.copy(lin(L.sunC)); hemi.intensity = L.hemi; hemi.color.copy(lin(L.hs)); hemi.groundColor.copy(lin(L.hg));
    const U = sky.material.uniforms; U.sunDir.value.copy(sun.position).normalize(); for (const [n, v] of [['hor', L.hor], ['mid', L.mid], ['zen', L.zen], ['glow', L.glow], ['cloudLit', L.cl], ['cloudDark', L.cd]]) U[n].value.copy(lin(v)); U.stars.value = L.stars; if (cfg.cu != null) U.cu.value = cfg.cu; U.ci.value = 0;
    sc.fog.color.copy(lin(L.hor)); sc.fog.density = cfg.fog ?? L.fog; sc.environmentIntensity = L.env; R.toneMapping = L.tm; R.toneMappingExposure = L.exp; LU.night.value = L.night;
    fsun.position.copy(sun.position); fsun.intensity = L.sun * .8; fsun.color.copy(sun.color); fhemi.intensity = L.hemi * .62; fhemi.color.copy(hemi.color); fhemi.groundColor.copy(hemi.groundColor); fs.environmentIntensity = L.env * .75; fs.fog = null;
  }
  setTod(cfg.tod || 'day');

  // ---- cameras
  const cam = S.cam, far = new THREE.PerspectiveCamera(60, W / H, 20, 150000), cab = new THREE.PerspectiveCamera(60, W / H, .05, 40), vfov = (h) => 2 * Math.atan(Math.tan(h * D2R / 2) / (W / H)) / D2R;
  const camAt = (t) => { let c = { p: [0, -900, 500], t: [0, 500, 0], hfov: 50, ...(cfg.cam || {}) }; for (const k of cfg.cams || []) { if (t < k.t0) break; const e = ease(seg(t, k.t0, k.t1)); c = { ...c, p: k.p ? mix3(c.p, k.p, e) : c.p, t: k.t ? mix3(c.t, k.t, e) : c.t, hfov: lerp(c.hfov, k.hfov ?? c.hfov, e), yaw: lerp(c.yaw || 0, k.yaw ?? c.yaw ?? 0, e), pitch: lerp(c.pitch || 0, k.pitch ?? c.pitch ?? 0, e) }; } return c; };
  const eu = new THREE.Euler(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
  function setCam(t) {
    const c = camAt(t); let foc = 200;
    if (c.seat) { // the pilot's eye: the airplane at c.pose (or following a plane's keys), then the look
      const q = c.follow ? poseAt(cfg.planes[c.follow], t) : null, P = q ? { x: q.p[0], y: q.p[1], z: q.p[2], hdg: q.hdg, pitch: q.pitch, bank: q.bank } : { x: c.pose[0], y: c.pose[1], z: c.pose[2] || 0, hdg: c.pose[3] || 0 };
      S.setPose({ ...P, alt: c.alt, ias: c.ias, rpm: c.rpm ?? 1400 }); craft.updateMatrixWorld(true); cam.position.copy(S.EYE.clone().applyMatrix4(craft.matrixWorld)); if (c.eye) cam.position.add(new THREE.Vector3(...c.eye).applyQuaternion(craft.quaternion)); craft.getWorldQuaternion(qa); qb.setFromEuler(eu.set((c.pitch ?? -4) * D2R, -(90 + (c.yaw || 0)) * D2R, 0, 'YXZ')); cam.quaternion.copy(qa).multiply(qb); foc = 40; }
    else { let p = c.p, tg = c.t; if (c.follow) { const q = poseAt(cfg.planes[c.follow], t); p = c.p.map((v, i) => v + q.p[i]); tg = c.t.map((v, i) => v + q.p[i]); if (c.turn) { const a = -q.hdg * D2R, r = (v) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]]; p = r(c.p).map((v, i) => v + q.p[i]); tg = r(c.t).map((v, i) => v + q.p[i]); } } cam.up.set(0, 1, 0); cam.position.copy(B(...p)); cam.lookAt(B(...tg)); foc = Math.hypot(...p.map((v, i) => v - tg[i])); }
    cam.fov = vfov(c.hfov); cam.aspect = W / H; cam.near = c.seat ? .3 : Math.max(.3, foc * .03); cam.far = 60000; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); LU.zm.value = Math.min(3, Math.max(1, 60 / c.hfov)); return c;
  }
  const v3 = new THREE.Vector3();
  const project = (p) => { v3.copy(B(p[0], p[1], p[2] || 0)).project(cam); return [(v3.x * .5 + .5) * W, (-v3.y * .5 + .5) * H, v3.z < 1]; };

  for (const id in cfg.planes || {}) addPlane(id, cfg.planes[id]);

  // ---- drawing. back: the world (kept while the camera and the lights stand still); mid: the airplanes; cabin: your own cockpit, in front
  const cv = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d'); };
  const back = cv(), mid = cv(), cabin = cfg.cam?.seat ? cv() : null; let bs = '', ms = '', cs = '', size = '', ver = 0; const kept = { pose: '', at: [], n: 0 };
  const fit = (w, h) => { const k = w + 'x' + h; if (size !== k) { size = k; R.setSize(w, h, false); } R.setViewport(0, 0, w, h); };
  const BUCKET = [[240, 180], [420, 300], [640, 420], [960, 640], [1400, 900], [W, H]];
  const mv = !!(cfg.cams || []).length || cfg.cam?.follow, SS = cfg.ss ?? (mv ? .8 : 1.34);   // a still camera is worth a sharper picture
  function draw(t) {
    if (cfg.tods) { let k = cfg.tod || 'day'; for (const q of cfg.tods) if (t >= q.t) k = q.to; setTod(k); }
    let lv = cfg.lights ?? 0; for (const q of cfg.lits || []) if (t >= q.t) lv = q.k; LU.rwy.value = lv; LU.twy.value = lv; LU.t.value = 0;
    placePlanes(t); const c = setCam(t), camSig = [...cam.matrixWorld.elements, cam.fov].map((v) => v.toFixed(3)).join() + tod + lv;
    if (camSig !== bs) {
      bs = camSig; ver++; const w = Math.round(W * SS), h = Math.round(H * SS); fit(w, h); sc.overrideMaterial = null; craft.visible = !!c.seat; if (gunP) gunP.visible = false;
      R.setClearColor(lin(LIGHT[tod].hor), 1); R.clear(true, true, true); far.position.copy(cam.position); far.quaternion.copy(cam.quaternion); far.fov = cam.fov; far.updateProjectionMatrix(); far.updateMatrixWorld(true); far.layers.set(3); far.layers.enable(4); sky.position.copy(cam.position); R.render(sc, far); R.clearDepth(); cam.layers.set(0); LU.cam.value.copy(cam.position); LU.px.value = SS; R.render(sc, cam);
      back.imageSmoothingQuality = 'high'; back.drawImage(R.domElement, 0, 0, w, h, 0, 0, W, H);
    }
    // the airplanes, only where they are on the screen
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, any = false, deep = 0; const sg = [];
    const grow = (p, r) => { const q = project(p); if (!q[2]) return; const d = Math.hypot(...[cam.position.x - p[0], cam.position.z + p[1], cam.position.y - (p[2] || 0)]), px = r / d / Math.tan(cam.fov * D2R / 2) * H / 2; if (q[0] + px < 0 || q[0] - px > W || q[1] + px < 0 || q[1] - px > H) return; any = true; deep = Math.max(deep, d + r); x0 = Math.min(x0, q[0] - px); x1 = Math.max(x1, q[0] + px); y0 = Math.min(y0, q[1] - px); y1 = Math.max(y1, q[1] + px); };
    for (const id in planes) { const q = planes[id]; if (!q.vis) continue; const [x, y, z] = q.p.p; grow([x, y, z + 1.3 * q.p.k], 6.4 * q.p.k); if (q.sh?.visible) grow([x - sun.position.x / sun.position.y * (z + 1), y + sun.position.z / sun.position.y * (z + 1), 0], 7 * q.p.k); sg.push(id, ...q.out.matrixWorld.elements.map((v) => v.toFixed(3)), q.disc ? 'd' : ''); }
    let gs = ''; for (const g of cfg.gun || []) if (t >= g.t[0] && (g.t[1] == null || t < g.t[1])) gs = g.colour + (g.flash ? (Math.floor((t - g.t[0]) * 2) % 2 ? 'b' : 'a') : 's');
    const pose = sg.join() + camSig, ph = any && Object.values(planes).some((q) => q.vis && q.disc) ? phase(t) : 0, sig = any || gs ? pose + gs + ph : ''; if (pose !== kept.pose) { kept.pose = pose; kept.at = []; kept.n = 0; } else kept.n++;
    if (sig !== ms) {
      ms = sig; ver++; mid.clearRect(0, 0, W, H);
      const old = any && kept.at[ph]; if (old) mid.drawImage(old.c, old.x, old.y); else if (any) {
        x0 = Math.max(0, Math.floor(x0) - 3); y0 = Math.max(0, Math.floor(y0) - 3); x1 = Math.min(W, Math.ceil(x1) + 3); y1 = Math.min(H, Math.ceil(y1) + 3); const w = x1 - x0, h = y1 - y0;
        if (w > 1 && h > 1) { // a canvas just large enough for them: reading it back is most of the work
          const [cw, ch] = BUCKET.find((b) => b[0] >= w && b[1] >= h); fit(cw, ch); R.setClearColor(0, 0); R.clear(true, true, true); cam.setViewOffset(W, H, x0, y0, cw, ch); cam.layers.set(0); for (const m of front) { const b = m.geometry.boundingSphere; m.visible = b.center.distanceTo(cam.position) - b.radius < deep; } R.render(fs, cam); cam.clearViewOffset(); cam.updateProjectionMatrix(); mid.drawImage(R.domElement, 0, 0, w, h, x0, y0, w, h); if (kept.n > 1) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(R.domElement, 0, 0, w, h, 0, 0, w, h); kept.at[ph] = { c, x: x0, y: y0 }; }
        }
      }
    }
    if (cabin) { const k = camSig + (cfg.radioKey ? cfg.radioKey(t) : '') + (c.follow ? t.toFixed(3) : ''); if (k !== cs) { cs = k; ver++; np.step(1, t); np.step(1, t); drawScreens(cfg.radioAt?.(t)); fit(W, H); R.setClearColor(0, 0); R.clear(true, true, true); cab.position.copy(cam.position); cab.quaternion.copy(cam.quaternion); cab.fov = cam.fov; cab.updateProjectionMatrix(); cab.updateMatrixWorld(true); cab.layers.set(1); const e0 = sc.environmentIntensity, h0 = hemi.intensity; const lk = cfg.cabin ?? 1.5, gc = hemi.groundColor.clone(), hc = hemi.color.clone(); sc.environmentIntensity = e0 * lk; hemi.intensity = h0 * lk; if (cfg.cabin) { hemi.color.copy(lin('#FFF3E2')); hemi.groundColor.copy(lin('#EFE6DA')); } sky.visible = false; R.render(sc, cab); sky.visible = true; sc.environmentIntensity = e0; hemi.intensity = h0; hemi.groundColor.copy(gc); hemi.color.copy(hc); cabin.clearRect(0, 0, W, H); cabin.drawImage(R.domElement, 0, 0); } }
    return ver;
  }
  // the radio faces in the cockpit (the same drawing as Section 7's): COM frequencies in amber
  const scr = {}; for (const [k, nm] of [['com1', 'NavCom_1_Screen'], ['com2', 'NavCom_2_Screen']]) { const o = np.byName(nm); o?.traverse((m) => { if (m.isMesh && m.material.map) scr[k] = m.material.map; }); }
  function drawScreens(q) { if (!q) return; for (const k of ['com1', 'com2']) { const tx = scr[k], r = q[k]; if (!tx || !r) continue; const g = tx.image.getContext('2d'); g.globalAlpha = 1; g.fillStyle = '#0b0602'; g.fillRect(0, 0, 1024, 146); g.textBaseline = 'middle'; g.fillStyle = '#ffa52b'; g.font = 'bold 74px sans-serif'; g.fillText(r.act || '', 40, 82); g.globalAlpha = .75; g.font = 'bold 54px sans-serif'; g.fillText(r.sby || '', 300, 82); g.globalAlpha = 1; tx.needsUpdate = true; } }
  // the GPS and transponder screens and the clock carry numbers nobody says: plain dark glass, unless a shot is about them
  if (cfg.screens !== true) for (const n of ['GPS_Receiver_Screen', 'Transponder_Screen', 'Clock_Face']) np.byName(n)?.traverse((o) => { if (o.isMesh) o.material = new THREE.MeshBasicMaterial({ color: '#0b0a08' }); });
  window.__rx = { fs, planes, mid: mid.canvas };
  return { S, draw, project, back: back.canvas, mid: mid.canvas, cabin: cabin?.canvas, planes, poseAt, cam, sizeOf: (id) => planes[id]?.p, gunNow: (t) => { for (const g of cfg.gun || []) if (t >= g.t[0] && (g.t[1] == null || t < g.t[1])) return g; return null; } };
}
