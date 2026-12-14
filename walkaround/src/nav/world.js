// Section 9, Charts and navigation, 3D: what Section 8's scene does not have, added to the same scene (scene3d.js's
// additive hooks: scene, camera, addTag, terrain, kick). The route landmarks as schematic models (the radio tower, the
// grain elevator, the water tower, the farm with a red barn and a silo), the link between a chart symbol and the
// thing itself (glow, tag and camera move), picking in 3D, and views from an altitude.
// Like everything in the region: heights stretched VEX times, small things drawn wider than true so they can be seen.
import * as THREE from 'three';
import { REGION, VEX, ftToUnits, features, feature, distNm } from '../airspace/geo.js';
import { lineMat, makeLine } from '../airspace/scene3d-mat.js';

const U = (ft) => ftToUnits(ft);
const D2R = Math.PI / 180;
const L = REGION.land;
const GOLD = '#FFC94D';

export function createWorld(S, { onPick } = {}) {
  const T = S.terrain, scene = S.scene, camera = S.camera;
  const root = new THREE.Group(); root.name = 'nav-world'; scene.add(root);
  const gy = (x, y) => U(T.ft(x, y));
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.05, ...o });
  const pickables = [];
  const put = (m, x, y, feat, lift = 0) => { m.position.set(x, gy(x, y) + lift, -y); m.castShadow = true; m.receiveShadow = true; m.traverse((o) => { o.userData.feat = feat; if (o.isMesh) { o.castShadow = true; pickables.push(o); } }); root.add(m); return m; };

  // ---------------------------------------------------------------- the models
  const W = 2.6;                                         // how much wider than true small things are drawn
  // the radio tower: a red and white lattice mast (drawn as a banded tapering mast) with a light on top
  function radioTower(o) {
    const g = new THREE.Group(), h = U(o.agl), n = 7, red = std('#d0362c'), white = std('#f1f1ee');
    for (let i = 0; i < n; i++) { const r0 = 0.024 * (1 - i / n * 0.6), r1 = 0.024 * (1 - (i + 1) / n * 0.6); const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h / n, 4, 1), i % 2 ? white : red); m.position.y = h / n * (i + 0.5); m.rotation.y = Math.PI / 4; g.add(m); }
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), new THREE.MeshStandardMaterial({ color: '#ff3b30', emissive: '#ff2a1f', emissiveIntensity: 1.6 })); lamp.position.y = h + 0.01; g.add(lamp);
    // guy wires: thin lines to three anchors
    const gm = new THREE.LineBasicMaterial({ color: '#d9dde2', transparent: true, opacity: 0.55 });
    for (let k = 0; k < 3; k++) { const a = k * 2.094, ax = Math.cos(a) * h * 0.45, az = Math.sin(a) * h * 0.45; g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, h * 0.85, 0), new THREE.Vector3(ax, 0, az)]), gm)); }
    return g;
  }
  // the grain elevator: a row of tall concrete bins with a taller head house
  function grainElevator(o) {
    const g = new THREE.Group(), h = U(o.agl), c = std('#d9d4c7', { roughness: 0.85 }), roof = std('#8c8f93'), r = 0.012 * W;
    for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h * 0.78, 14), c); m.position.set((i - 1.5) * r * 2.05, h * 0.39, 0); g.add(m);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.95, r, 0.006, 14), roof); cap.position.set((i - 1.5) * r * 2.05, h * 0.78 + 0.003, 0); g.add(cap); }
    const head = new THREE.Mesh(new THREE.BoxGeometry(r * 1.6, h, r * 1.7), c); head.position.set(r * 5.4, h / 2, 0); g.add(head);
    const hr = new THREE.Mesh(new THREE.BoxGeometry(r * 1.7, 0.008, r * 1.8), roof); hr.position.set(r * 5.4, h + 0.004, 0); g.add(hr);
    g.rotation.y = 0.35; return g;
  }
  // the water tower: a round tank on four legs
  function waterTower(o) {
    const g = new THREE.Group(), h = U(o.agl), r = 0.016 * W, leg = std('#9aa3ab', { metalness: 0.4 }), tank = std('#e9eef2', { metalness: 0.25, roughness: 0.4 });
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4, m = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0045, h * 0.72, 5), leg); m.position.set(Math.cos(a) * r * 0.62, h * 0.36, Math.sin(a) * r * 0.62); g.add(m); }
    const t = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), tank); t.scale.set(1, (h * 0.28) / r * 0.62, 1); t.position.y = h * 0.82; g.add(t);
    return g;
  }
  // the farm: a red barn with a grey gable roof and a silo with a dome. Not on the chart.
  function farm(o) {
    const g = new THREE.Group(), red = std('#a8342a'), roofM = std('#5b5f63'), silo = std('#cfd2d4', { metalness: 0.3 });
    const bw = 0.03 * W, bd = 0.018 * W, bh = U(26);
    const barn = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), red); barn.position.y = bh / 2; g.add(barn);
    const rs = new THREE.Shape([new THREE.Vector2(-bd / 2 - 0.002, 0), new THREE.Vector2(bd / 2 + 0.002, 0), new THREE.Vector2(0, U(14))]);
    const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(rs, { depth: bw + 0.004, bevelEnabled: false }), roofM); roof.rotation.y = Math.PI / 2; roof.position.set(-bw / 2 - 0.002, bh, 0); g.add(roof);
    const sh = U(o.agl) * 0.9, sr = 0.007 * W; const s = new THREE.Mesh(new THREE.CylinderGeometry(sr, sr, sh, 14), silo); s.position.set(bw / 2 + sr * 1.6, sh / 2, 0); g.add(s);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(sr, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), silo); dome.position.set(bw / 2 + sr * 1.6, sh, 0); g.add(dome);
    g.rotation.y = -0.4; return g;
  }
  for (const o of L.obstacles) if (o.id === 'twr-ridge') put(radioTower(o), o.x, o.y, 'obst:' + o.id);
  for (const m of L.landmarks) {
    if (m.kind === 'tank') put(waterTower(m), m.x, m.y, 'lm:' + m.id);
    else if (m.kind === 'landmark') put(grainElevator(m), m.x, m.y, 'lm:' + m.id);
    else if (m.kind === 'farm') put(farm(m), m.x, m.y, 'lm:' + m.id);
  }
  // the VOR station on the field (Stage 3): a white round building with a cone on top, as VORs often look. Drawn wider
  // than true, like the other small things.
  function vorStation() {
    const g = new THREE.Group(), w = std('#f3f5f7', { roughness: 0.5 }), grey = std('#aeb6bd'), r = 0.02 * W, h = U(14);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), w); base.position.y = h / 2; g.add(base);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.25, r * 1.25, U(2), 24), grey); roof.position.y = h + U(1); g.add(roof);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r * 0.55, U(16), 18), w); cone.position.y = h + U(2) + U(8); g.add(cone);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.9, 0.0025, 6, 40), grey); ring.rotation.x = Math.PI / 2; ring.position.y = h + U(1); g.add(ring);
    return g;
  }
  for (const n of REGION.navaids || []) put(vorStation(), n.x, n.y, 'nav:' + n.id);
  // the other charted towers (Section 8 has them on the chart only): plain masts
  for (const o of L.obstacles) if (o.id !== 'twr-ridge') put(radioTower(o), o.x, o.y, 'obst:' + o.id);

  // ---------------------------------------------------------------- a feature lit up: glow, tag, camera
  const FEATS = new Map(features().map((f) => [f.id, f]));
  let hl = null;
  const glow = lineMat({ color: GOLD, width: 4.5, opacity: 0.95 });
  const glowSoft = lineMat({ color: GOLD, width: 11, opacity: 0.28 });
  const beamMat = new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending });
  const draped = (pts, lift = 0.05) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 0.08)); for (let k = 0; k < n; k++) { const t = k / n, x = ax + (bx - ax) * t, y = ay + (by - ay) * t; out.push([x, gy(x, y) + lift, -y]); } } const [x, y] = pts.at(-1); out.push([x, gy(x, y) + lift, -y]); return out; };
  const ring = (x, y, r, n = 64) => draped(Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }));
  const ellipse = (x, y, rx, ry, n = 72) => draped(Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI * 2; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; }));
  function clearHl() { if (!hl) return; root.remove(hl.g); hl.g.traverse((o) => o.geometry && o.geometry.dispose()); if (hl.tag) S.removeTag(hl.tag); hl = null; if (lmTags.length) syncTags(); }
  function highlight(id, { fly = true, animate = true } = {}) {
    clearHl(); const f = id && FEATS.get(id); if (!f) { S.kick(); return false; }
    const g = new THREE.Group(); let pts = null, r = 0.35;
    if (f.pts) pts = draped(chaikin(f.pts));
    else if (f.kind === 'lake') pts = ellipse(f.x, f.y, L.lake.rx + 0.25, L.lake.ry + 0.25);
    else if (f.r) { r = f.r + 0.45; pts = ring(f.x, f.y, r); }
    else if (f.kind === 'airport') { r = 0.9; pts = ring(f.x, f.y, r); }
    else if (f.kind === 'pass' || f.kind === 'peak') { r = 0.8; pts = ring(f.x, f.y, r); }
    else pts = ring(f.x, f.y, r);
    g.add(makeLine(pts, glowSoft)); g.add(makeLine(pts, glow));
    if (!f.pts) {                                        // a beam of light over a point, so it can be found from far away
      const top = gy(f.x, f.y) + (f.agl ? U(f.agl) : 0) + 1.4, b = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.06, top - gy(f.x, f.y), 10, 1, true), beamMat);
      b.position.set(f.x, (top + gy(f.x, f.y)) / 2, -f.y); g.add(b);
    }
    g.traverse((o) => { o.renderOrder = 30; });
    root.add(g);
    const tagAt = f.pts ? labelPoint(f) : [f.x, f.y, T.ft(f.x, f.y) + (f.agl || 0) + 600];
    const tag = S.addTag({ text: f.name, kind: 'wx', at: tagAt, prio: 20, align: 'above' });
    hl = { id, g, tag }; if (typeof syncTags === 'function') syncTags();
    if (fly) flyTo(f, { animate });
    S.kick(); return true;
  }
  // a point on a river or road near the middle of what is on screen, for its tag
  function labelPoint(f) { const m = f.pts[Math.floor(f.pts.length / 2)]; return [m[0], m[1], T.ft(m[0], m[1]) + 500]; }
  // the camera to a feature: closer for a small thing, the whole line for a river or road
  function flyTo(f, { animate = true } = {}) {
    const st = S.state().camera, az = st ? st.az : 200;
    if (f.pts) {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of f.pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
      const span = Math.max(x1 - x0, y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      S.setView({ target: [cx, cy, T.ft(cx, cy)], az, el: 38, dist: Math.min(150, span * 1.35 + 8) }, { animate });
      return;
    }
    const big = f.r ? f.r * 6 + 6 : f.kind === 'lake' ? 16 : f.kind === 'airport' ? 9 : f.kind === 'pass' || f.kind === 'peak' ? 12 : 5.5;
    S.setView({ target: [f.x, f.y, T.ft(f.x, f.y) + (f.agl ? f.agl * 0.5 : 0)], az, el: f.agl ? 22 : 32, dist: big }, { animate });
  }
  // a pilot's-eye look: from a point at an altitude (feet MSL), toward a feature
  function lookFrom(from, altFt, at, { animate = true } = {}) {
    const f = typeof at === 'string' ? FEATS.get(at) : { x: at[0], y: at[1] }; if (!f) return;
    const tx = f.x, ty = f.y, tft = T.ft(tx, ty) + (f.agl ? f.agl * 0.4 : 0);
    const dx = from[0] - tx, dy = from[1] - ty, horiz = Math.hypot(dx, dy), az = (Math.atan2(dx, dy) / D2R + 360) % 360;
    const dz = U(altFt) - U(tft), dist = Math.hypot(horiz, dz), el = Math.atan2(dz, horiz) / D2R;
    S.setView({ target: [tx, ty, tft], az, el: Math.max(4, el), dist }, { animate });
  }

  // ---------------------------------------------------------------- picking in 3D: a model, else what is on the ground there
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), canvas = S.renderer.domElement;
  function pickAt(cx, cy) {
    const r = canvas.getBoundingClientRect(); ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(pickables, false)[0]; if (hit) return hit.object.userData.feat;
    const o = ray.ray.origin, d = ray.ray.direction;
    for (let t = 0.3; t < 700; t += 0.08) { const x = o.x + d.x * t, y = -(o.z + d.z * t), py = o.y + d.y * t; if (py < gy(x, y)) return groundFeature(x, y); }
    return null;
  }
  // nearest named thing at a ground point (NM): a model or a point feature close by, a town or the lake under it, a
  // river or road within reach (the reach grows with the camera's distance, so a far click still finds the line)
  function groundFeature(x, y) {
    const reach = Math.max(0.25, camera.position.distanceTo(new THREE.Vector3(x, gy(x, y), -y)) * 0.012);
    let best = null, bd = 1e9;
    for (const f of FEATS.values()) {
      let d;
      if (f.pts) d = lineDist(f.pts, x, y) - reach;
      else if (f.kind === 'lake') d = Math.hypot((x - f.x) / L.lake.rx, (y - f.y) / L.lake.ry) <= 1 ? -1 : 9;
      else if (f.r) d = Math.hypot(x - f.x, y - f.y) - f.r - 0.15;
      else if (f.kind === 'airport') d = Math.hypot(x - f.x, y - f.y) - 0.8;
      else if (f.kind === 'pass' || f.kind === 'peak') d = Math.hypot(x - f.x, y - f.y) - 0.9;
      else d = Math.hypot(x - f.x, y - f.y) - Math.max(0.3, reach);
      if (d <= 0 && d < bd) { bd = d; best = f.id; }
    }
    return best;
  }
  let down = null;
  const onDown = (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; };
  const onUp = (e) => { if (!down || down.id !== e.pointerId) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), dt = performance.now() - down.t; down = null;
    if (moved < 6 && dt < 700) { const id = pickAt(e.clientX, e.clientY); if (onPick) onPick(id); } };
  canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointerup', onUp);
  // hover: the pointer over a model
  let hovT = 0;
  canvas.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || e.buttons) return; const now = performance.now(); if (now - hovT < 80) return; hovT = now;
    const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
    if (ray.intersectObjects(pickables, false)[0]) canvas.style.cursor = 'pointer'; });

  // small tags for the route landmarks (they hide when they would cover something more important)
  const lmTags = [];
  for (const id of ['obst:twr-ridge', 'lm:elevator', 'lm:watertank', 'lm:farm']) { const f = FEATS.get(id); if (!f) continue;
    const t = S.addTag({ text: f.name.replace(/^Farm with a red barn and a silo$/, 'Red barn and silo'), kind: 'airport', at: [f.x, f.y, T.ft(f.x, f.y) + (f.agl || 0) + 250], prio: 1.5, align: 'above', occlude: true }); t.fid = id; lmTags.push(t); }
  // a landmark's small tag hides while it is lit up (the lit one has its own, bigger tag)
  let lmOn = true;
  const syncTags = () => { for (const t of lmTags) t.show = lmOn && !(hl && hl.id === t.fid); S.kick(); };
  const showLandmarkTags = (on) => { lmOn = !!on; syncTags(); };

  // ---------------------------------------------------------------- Part 6: smoke from the wildfire on the Ridge (under
  // the TFR), a leaning column of soft grey puffs drifting downwind (the wind from about 320°T carries it south-east)
  let smoke = null, puffTex = null;
  function setSmoke(on) {
    if (!!on === !!smoke) return;
    if (!on) { root.remove(smoke); smoke.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); smoke = null; S.kick(); return; }
    if (!puffTex) {                                   // one soft round puff, drawn once
      const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 4, 64, 64, 62);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
      puffTex = new THREE.CanvasTexture(c); puffTex.colorSpace = THREE.SRGBColorSpace;
    }
    const tfr = REGION.airspace.find((a) => a.id === 'tfr-fire'), cx = tfr.shape.cx + 0.3, cy = tfr.shape.cy + 1.2, g = new THREE.Group(), base = gy(cx, cy);
    const down = 140 * D2R, dx = Math.sin(down), dy = Math.cos(down), n = 46;
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1), drift = f * f * 6 + rnd() * 0.6, h = U(300 + f * 8200);
      const col = new THREE.Color().lerpColors(new THREE.Color('#5c534c'), new THREE.Color('#c9c4bd'), Math.min(1, f * 1.6));
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: col, transparent: true, opacity: 0.62 - f * 0.34, depthWrite: false, fog: false }));
      const sc = 0.9 + f * 3.4 + rnd() * 0.6; m.scale.set(sc, sc * 0.85, 1);
      m.position.set(cx + dx * drift + (rnd() - 0.5) * (0.4 + f), base + h, -(cy + dy * drift + (rnd() - 0.5) * (0.4 + f))); m.renderOrder = -2; g.add(m);
    }
    // the fire itself: a few orange glows on the slope
    for (let i = 0; i < 5; i++) { const gx = cx + (i - 2) * 0.35, gyy = cy + Math.sin(i * 1.9) * 0.3, m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: i % 2 ? '#ff8a2a' : '#ffb347', transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      m.scale.set(0.55, 0.4, 1); m.position.set(gx, gy(gx, gyy) + 0.08, -gyy); m.renderOrder = -2; g.add(m); }
    smoke = g; root.add(g); S.kick();
  }

  S.kick();
  return { highlight, clear: clearHl, setSmoke, flyTo: (id, o) => { const f = FEATS.get(id); if (f) flyTo(f, o); }, lookFrom, pickAt, groundFeature, showLandmarkTags, get highlighted() { return hl ? hl.id : null; }, root,
    dispose() { clearHl(); setSmoke(false); puffTex?.dispose(); scene.remove(root); canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointerup', onUp); } };
}

function chaikin(pts) { if (pts.length < 3) return pts; const o = [pts[0]]; for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1]; o.push([ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25], [ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75]); } o.push(pts.at(-1)); return o; }
function lineDist(pts, x, y) { let best = 1e9; for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L2)); best = Math.min(best, Math.hypot(x - ax - dx * t, y - ay - dy * t)); } return best; }
export { distNm, feature, VEX };
