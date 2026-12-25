// The airplane, the camera and the ramp of the guided flight: the Cessna 172S built in Blender (../plane2.js), the same one as in
// Explore the Cessna. Walk up, open the door, climb in; then host.js flies. The host (window.__WALK_HOST, set by setup.js before this file
// runs) supplies the surroundings, adds the pass that draws the world outside, hears when the student is seated and drives the airplane.
// The airplane itself never moves in this scene. window.__c172 is what the host and the automated tests use.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { OutlinePass } from 'three/examples/jsm/postprocessing/OutlinePass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { Sounds } from '../audio.js';
import { makeCollider } from '../collide.js';
import { fixOutline } from '../outlinefix.js';
import { loadPlane2, npWorld } from '../plane2.js';
import { partName } from '../parts-info.js';
import { ease, clamp, lerp, deg } from '../util.js';

const $ = (s) => document.querySelector(s), HOST = window.__WALK_HOST;
const V = (x, y, z) => new THREE.Vector3(x, y, z), C = (s, h, r) => npWorld(s, h, r);   // build coordinates (s aft of the spinner, h up, r toward the right wing) to world
const ui = { stage: $('#stage'), cowlBtn: $('#cowlbtn'), tip: $('#tip'), hint: $('#hint'), seatBar: $('#seatbar'), spots: $('#spots'), quality: $('#quality'), toast: $('#toast'), loading: $('#loading'), sound: $('#sound'), slow: $('#slow'), getin: $('#getin'), getin2: $('#getin2') };
const touchFirst = matchMedia('(hover: none)').matches;

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
const DPR = window.devicePixelRatio || 1;
const LEVELS = [{ name: 'Sharp', pr: Math.min(2.6, DPR * 1.6) }, { name: 'Standard', pr: DPR }, { name: 'Fast', pr: Math.max(0.7, DPR * 0.75) }];
let level = 0, levelLocked = false;
try { const saved = localStorage.getItem('c172-quality'); if (saved !== null && LEVELS[+saved]) { level = +saved; levelLocked = true; } } catch { /* not kept */ }
let pixelRatio = LEVELS[level].pr;
renderer.setPixelRatio(pixelRatio);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = THREE.SRGBColorSpace;
ui.stage.appendChild(renderer.domElement);
const el = renderer.domElement; el.tabIndex = 0;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(62, 1, 0.02, 6000); camera.rotation.order = 'YXZ';
HOST.world(scene, renderer);
const sounds = new Sounds();
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(2, 2, { samples: 4, type: THREE.HalfFloatType }));
const renderPass = new RenderPass(scene, camera); HOST.passes(composer, renderPass); composer.addPass(renderPass);
const outline = new OutlinePass(new THREE.Vector2(2, 2), scene, camera);
Object.assign(outline, { edgeStrength: 6, edgeGlow: 0.7, edgeThickness: 2, pulsePeriod: 0 }); outline.visibleEdgeColor.set('#FFB21E'); outline.hiddenEdgeColor.set('#000000'); fixOutline(outline);
composer.addPass(outline); composer.addPass(new OutputPass());
let W = 2, H = 2;
function resize() { W = ui.stage.clientWidth; H = ui.stage.clientHeight; renderer.setSize(W, H, false); composer.setPixelRatio(pixelRatio); composer.setSize(W, H); outline.setSize(W * pixelRatio, H * pixelRatio); camera.aspect = W / H; camera.updateProjectionMatrix(); }
new ResizeObserver(resize).observe(ui.stage);

// ---------- camera rig: one pose that every mode moves smoothly ----------
// yaw is measured from the nose direction (+x) toward the right wing (+z); pitch is up and down; roll stays zero.
const rig = { pos: C(3.6, 1.65, -1.6), yaw: 0, pitch: 0, yawT: 0, pitchT: 0, vel: V(0, 0, 0), mode: 'explore', fovTarget: 62 };
const aim = (from, to) => { const d = to.clone().sub(from); return { yaw: Math.atan2(d.z, d.x), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) }; };
const pose = (pos, look) => ({ pos: pos.clone(), ...(look.isVector3 ? aim(pos, look) : look) });
function applyCamera(dy = 0) { camera.position.copy(rig.pos); camera.position.y += dy; camera.rotation.set(rig.pitch, -rig.yaw - Math.PI / 2, 0); }
const lookDir = () => V(Math.cos(rig.pitch) * Math.cos(rig.yaw), Math.sin(rig.pitch), Math.cos(rig.pitch) * Math.sin(rig.yaw));
const exploring = () => rig.mode === 'explore', seated = () => rig.mode === 'seated';

// Camera paths: a smooth curve through key poses, travelled at a speed set per stretch, easing in and out at the ends.
let move = null, slow = false;
function playPath(keys, { onEnd, kind = 'move' } = {}) {
  const pts = keys.slice();
  for (let i = 1; i < pts.length; i++) { let y = pts[i].yaw; while (y - pts[i - 1].yaw > Math.PI) y -= Math.PI * 2; while (y - pts[i - 1].yaw < -Math.PI) y += Math.PI * 2; pts[i] = { ...pts[i], yaw: y }; }
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => p.pos.clone()), false, 'centripetal'), ori = new THREE.CatmullRomCurve3(pts.map((p) => V(p.yaw, p.pitch, 0)), false, 'centripetal');
  const L = Math.max(curve.getLength(), 1e-4), N = 400, table = [0]; let tt = 0;
  for (let i = 1; i <= N; i++) {
    const u = i / N, t = curve.getUtoTmapping(u), f = t * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(f)), w = ease.inOutSine(f - k);
    let v = lerp(pts[k].speed ?? 1.2, pts[k + 1].speed ?? pts[k].speed ?? 1.2, w) * (slow ? 0.5 : 1);
    const sArc = u * L, rs = Math.min(0.55, L * 0.25), re = Math.min(0.3, L * 0.18); v *= (0.28 + 0.72 * ease.inOutSine(clamp(sArc / rs, 0, 1))) * (0.42 + 0.58 * ease.out(clamp((L - sArc) / re, 0, 1)));
    // never so slow that a short move drags, nor so fast that the turn outruns the eye
    const turn = Math.abs(ori.getPoint(t).x - ori.getPoint(curve.getUtoTmapping((i - 1) / N)).x);
    tt += (L / N) / Math.max(0.05, v) + turn * 0.22 * (slow ? 2 : 1); table.push(tt);
  }
  move = { curve, ori, table, T: tt, t: 0, onEnd, kind, pts };
  rig.mode = 'moving'; rig.vel.set(0, 0, 0); hover(null);
}
function stepMove(dt) {
  if (!move) return;
  move.t = Math.min(move.T, move.t + dt);
  const tb = move.table; let i = 1; while (i < tb.length - 1 && tb[i] < move.t) i++;
  const u = clamp((i - 1 + (move.t - tb[i - 1]) / Math.max(1e-6, tb[i] - tb[i - 1])) / (tb.length - 1), 0, 1);
  const p = move.curve.getPointAt(u), o = move.ori.getPoint(move.curve.getUtoTmapping(u));
  rig.pos.copy(p); rig.yaw = o.x; rig.pitch = o.y; rig.yawT = rig.yaw; rig.pitchT = rig.pitch;
  if (move.kind === 'enter' && !move.stepped && p.y > 1.74 && p.z > -1.05) { move.stepped = true; sounds.step(); }
  if (move.t >= move.T) { const m = move; move = null; m.onEnd && m.onEnd(); }
}
// a route from where the camera is to a target pose, going around the airplane when needed, always looking at `look`
function routeTo(target, look, speed = 2.4) {
  const start = { pos: rig.pos.clone(), yaw: rig.yaw, pitch: rig.pitch, speed };
  return [start, ...col.route(rig.pos, target.pos).map((p) => ({ ...pose(p, look), speed })), { ...target, speed }];
}
function toExplore() { rig.mode = 'explore'; rig.vel.set(0, 0, 0); rig.fovTarget = 62; refreshUI(); }

// ---------- the airplane ----------
// door and cowl say what the host and the tests ask: 'closed' | 'opening' | 'open' | 'closing', and 'on' | 'moving' | 'off'
let np = null; const door = { angle: 0, cowlOff: false, state: 'closed' }, cowl = { state: 'on' }, col = makeCollider(door);
function toggleDoor() {
  if (!np) return; const open = np.T.door_L < 0.5; np.set('door_L', open ? 1 : 0); door.state = open ? 'opening' : 'closing'; if (open) { sounds.latch(); setTimeout(() => sounds.hinge(), 160); }
  // ease a little toward the doorway so the seat comes into view, then leave you standing outside
  if (open && exploring()) setTimeout(() => {
    if (!exploring() || keys.size) return; const view = C(3.0, 1.65, -1.72), d = rig.pos.distanceTo(view); if (d < 0.15) return;
    const to = rig.pos.clone().lerp(view, Math.min(1, Math.min(d * 0.45, 1.6) / d)), seat = C(2.58, 1.12, -0.27); to.y = clamp(to.y, 1.2, 3); col.resolve(to, 0.12);
    playPath(routeTo(pose(to, seat), seat, 1.3), { onEnd: toExplore });
  }, 280);
  refreshUI();
}
function toggleCowl() { if (!np || cowl.state === 'moving') return; const off = cowl.state === 'on'; cowl.state = 'moving'; cowl.to = off ? 'off' : 'on'; np.set('oil_door', 0); np.set('dipstick', 0); np.set('cowl_lift', off ? 1 : 0); sounds.detent(); refreshUI(); }
function stepPlane(dt, t) {
  if (!np) return;
  np.step(dt, t); door.angle = np.P.door_L * 85 * deg; door.cowlOff = np.P.cowl_lift > 0.3;
  if (door.state === 'opening' && np.P.door_L > 0.97) { door.state = 'open'; sounds.thunk(0.5); refreshUI(); } else if (door.state === 'closing' && np.P.door_L < 0.02) { door.state = 'closed'; sounds.close(); refreshUI(); }
  if (cowl.state === 'moving' && Math.abs(np.P.cowl_lift - np.T.cowl_lift) < 0.01) { cowl.state = cowl.to; sounds.thunk(0.5); refreshUI(); }
}
// the propeller: blades you can see while it turns over, a faint disc once it is running
const prop = { node: null, disc: null, angle: 0 };
function stepProp(rpm, dt) { if (!np) return; const fast = rpm > 380; np.P.rpm = np.T.rpm = rpm; prop.angle = (prop.angle + rpm * 6 * dt) % 360; np.P.prop_angle = np.T.prop_angle = prop.angle; if (prop.node) prop.node.visible = !fast; prop.disc.visible = fast; prop.disc.rotation.z = prop.angle * deg * 0.02; np.wake(); }
function discTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), R = 128, gr = g.createRadialGradient(R, R, 20, R, R, R);
  gr.addColorStop(0, 'rgba(30,32,34,0.16)'); gr.addColorStop(0.5, 'rgba(30,32,34,0.06)'); gr.addColorStop(0.97, 'rgba(30,32,34,0.035)'); gr.addColorStop(1, 'rgba(30,32,34,0)'); g.fillStyle = gr; g.beginPath(); g.arc(R, R, R, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// the climb in: forward-hinged left door, the step on the left main gear leg, then down to seated eye height (as in Explore the Cessna)
const COCKPIT = C(2.25, 1.3, -0.2), DOOR_OUT = pose(C(2.58, 1.65, -1.3), COCKPIT), SEAT = { pos: C(2.72, 1.76, -0.27), yaw: 0, pitch: -14 * deg }, SEAT_LABEL = C(2.6, 1.42, -0.32);
const IN_KEYS = [{ ...pose(C(2.57, 1.84, -0.93), C(2.3, 1.28, -0.22)), speed: 0.75 }, { pos: C(2.62, 1.78, -0.6), yaw: 50 * deg, pitch: -12 * deg, speed: 0.6 }, { pos: C(2.69, 1.78, -0.39), yaw: 18 * deg, pitch: -11 * deg, speed: 0.5 }, { ...SEAT, speed: 0.4 }];
function getIn() {
  if (move || !exploring()) return;
  if (door.state !== 'open') { toast('Open the door first. The handle is on the back edge of the door, below the window.'); return; }
  setHint(''); ui.spots.hidden = true; ui.getin.hidden = true;
  const near = rig.pos.distanceTo(DOOR_OUT.pos) < 0.25, path = near ? [{ pos: rig.pos.clone(), yaw: rig.yaw, pitch: rig.pitch, speed: 0.55 }] : routeTo({ ...DOOR_OUT }, COCKPIT, 2.2);
  path[path.length - 1].speed = 0.55;
  playPath([...path, ...IN_KEYS], { kind: 'enter', onEnd: () => { rig.mode = 'seated'; rig.settle = 0; sounds.seat(); refreshUI(); HOST.onSeated(); } });
}

// ---------- parts you can use before the flight ----------
const items = [];
function addItems() {
  const tog = (k, open, shut, pad) => ({ label: () => (np.T[k] > 0.5 ? shut : open), click: () => { np.set(k, np.T[k] > 0.5 ? 0 : 1); sounds.detent(); }, pad, when: exploring });
  const pilotDoor = { label: () => (door.state === 'open' ? 'Close the door' : 'Open the door'), click: toggleDoor, when: exploring };
  for (const [node, d] of [['Door_L', pilotDoor], ['Door_Handle_Outer_L', { ...pilotDoor, pad: 0.045 }], ['Oil_Door', tog('oil_door', 'Open the oil door', 'Close the oil door', 0.01)], ['Oil_Dipstick', tog('dipstick', 'Pull the oil dipstick', 'Put the dipstick back', 0.03)],
    ['Fuel_Cap_L', tog('fuel_cap_L', 'Remove the left fuel cap', 'Put the left fuel cap back', 0.03)], ['Fuel_Cap_R', tog('fuel_cap_R', 'Remove the right fuel cap', 'Put the right fuel cap back', 0.03)], ['Baggage_Door', tog('baggage_door', 'Open the baggage door', 'Close the baggage door')],
    ['Cowl_Upper', { label: () => (cowl.state === 'off' ? 'Put the cowling back' : 'Take the cowling off'), click: toggleCowl, when: exploring }]]) {
    const obj = np.byName(node); if (!obj) { console.warn('No part to click called', node); continue; }
    if (d.pad) np.addProxy(obj, d.pad); const it = { id: node, node, obj, ...d }; obj.traverse((o) => { o.userData.item = it; }); items.push(it);
  }
}

// ---------- picking ----------
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); ray.layers.enable(1);
function pick(x, y) {
  if (!np || move) return null;
  const r = el.getBoundingClientRect(); ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
  const far = seated() ? 2.2 : 14, live = items.filter((i) => i.when()), solid = np.partAt(ray, far);
  const hits = ray.intersectObjects(live.map((i) => i.obj), true).filter((h) => h.object.userData.item && (h.object.userData.proxy || (h.object.material && !h.object.material.transparent)));
  if (hits.length && hits[0].distance < far && (!solid || hits[0].distance <= solid.distance + 0.03 || (hits[0].object.userData.proxy && solid.name === hits[0].object.userData.item.node))) { const it = hits[0].object.userData.item; return { it, name: it.node, obj: it.obj }; }
  if (!solid || !solid.name || /^C172/.test(solid.name)) return null;
  const it = solid.obj.userData?.item; return { it: it && it.when() ? it : null, name: solid.name, obj: solid.obj };
}
let hovered = null, pointer = { x: 0, y: 0, inside: false };
function hover(h) {
  if ((hovered && h && hovered.name === h.name && hovered.obj === h.obj) || (!hovered && !h)) return;
  hovered = h; outline.selectedObjects = h && h.it ? [h.obj] : []; el.style.cursor = h && h.it ? 'pointer' : ''; updateTip();
}
function updateTip() {
  if (!hovered || !pointer.inside || touchFirst || down) { ui.tip.hidden = true; return; }
  ui.tip.hidden = false; ui.tip.querySelector('b').textContent = partName(hovered.name); ui.tip.querySelector('span').textContent = hovered.it ? hovered.it.label() : '';
  ui.tip.style.transform = `translate(${Math.min(pointer.x + 16, W - 260)}px, ${pointer.y + 14}px)`;
}

// ---------- pointer: drag to look, click to use ----------
let down = null;
el.addEventListener('pointerdown', (e) => { sounds.ensure(); el.focus({ preventScroll: true }); el.setPointerCapture(e.pointerId); down = { lx: e.clientX, ly: e.clientY, h: pick(e.clientX, e.clientY), moved: 0 }; });
el.addEventListener('pointermove', (e) => {
  const r = el.getBoundingClientRect(); pointer = { x: e.clientX - r.left, y: e.clientY - r.top, inside: true };
  if (down) {
    const dx = e.clientX - down.lx, dy = e.clientY - down.ly, k = 0.0034 * (camera.fov / 62); down.lx = e.clientX; down.ly = e.clientY; down.moved += Math.abs(dx) + Math.abs(dy);
    if (exploring() || seated()) { rig.yawT += dx * k; rig.pitchT = clamp(rig.pitchT - dy * k, -1.45, 1.45); if (seated()) { rig.yawT = clamp(rig.yawT, -115 * deg, 115 * deg); rig.pitchT = clamp(rig.pitchT, -60 * deg, 38 * deg); } }
  } else pointer.dirty = { x: e.clientX, y: e.clientY };
  updateTip();
});
el.addEventListener('pointerleave', () => { pointer.inside = false; updateTip(); });
const endPointer = (e) => { if (!down) return; const d = down; down = null; if (e.type === 'pointerup' && d.moved < 7 && d.h?.it && d.h.it.when()) d.h.it.click(); pointer.dirty = { x: e.clientX, y: e.clientY }; };
el.addEventListener('pointerup', endPointer); el.addEventListener('pointercancel', endPointer);
el.addEventListener('wheel', (e) => { e.preventDefault(); if (seated()) rig.fovTarget = clamp(rig.fovTarget + e.deltaY * 0.03, 26, 66); else if (exploring()) rig.vel.addScaledVector(lookDir(), clamp(-e.deltaY * 0.006, -1.5, 1.5)); }, { passive: false });

// ---------- walking: keys move you around the airplane ----------
const keys = new Set(), keyName = (e) => (e.code === 'Space' ? 'space' : e.key === 'Control' ? 'control' : e.key === 'Shift' ? 'shift' : e.key.toLowerCase());
addEventListener('keydown', (e) => {
  if (e.target.closest && ((e.target.closest('button') && (e.code === 'Space' || e.key === 'Enter')) || e.target.closest('input, textarea, #jstudy, #fcard, #fend'))) return;
  const k = keyName(e); keys.add(k); if (['space', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k) && (exploring() || seated()) && document.activeElement === el) e.preventDefault();
});
addEventListener('keyup', (e) => { keys.delete(keyName(e)); if (e.key === 'Control') keys.delete('control'); });
addEventListener('blur', () => keys.clear());
function stepFly(dt) {
  if (!exploring()) return;
  const f = lookDir(), flat = V(Math.cos(rig.yaw), 0, Math.sin(rig.yaw)), rgt = V(-flat.z, 0, flat.x), input = V(0, 0, 0);
  if (keys.has('w') || keys.has('arrowup')) input.add(f); if (keys.has('s') || keys.has('arrowdown')) input.sub(f); if (keys.has('d')) input.add(rgt); if (keys.has('a')) input.sub(rgt);
  if (keys.has('space') || keys.has('e')) input.y += 1; if (keys.has('control') || keys.has('c') || keys.has('q')) input.y -= 1;
  if (keys.has('arrowleft')) rig.yawT -= 1.5 * dt; if (keys.has('arrowright')) rig.yawT += 1.5 * dt;
  const has = input.lengthSq() > 0, target = has ? input.normalize().multiplyScalar(keys.has('shift') ? 7 : 2.6) : V(0, 0, 0);
  rig.vel.lerp(target, 1 - Math.exp(-dt * (has ? 3.2 : 5.5))); if (!has && rig.vel.lengthSq() < 1e-5) rig.vel.set(0, 0, 0);
  const before = rig.pos.clone(); rig.pos.addScaledVector(rig.vel, dt);
  if (col.resolve(rig.pos, 0.08)) { const pushed = rig.pos.clone().sub(before).sub(rig.vel.clone().multiplyScalar(dt)); if (pushed.lengthSq() > 0) { const n = pushed.normalize(), vn = rig.vel.dot(n); if (vn < 0) rig.vel.addScaledVector(n, -vn); } }
}

// ---------- the buttons ----------
function setHint(html) { ui.hint.innerHTML = html; ui.hint.hidden = !html; }
function refreshUI() {
  ui.spots.hidden = !exploring(); ui.seatBar.hidden = !seated(); ui.getin2.hidden = !(exploring() && door.state === 'open');
  ui.cowlBtn.textContent = cowl.state === 'off' ? 'Put the cowling back' : cowl.state === 'on' ? 'Take the cowling off' : 'Working…'; ui.cowlBtn.disabled = cowl.state === 'moving';
}
let toastT = 0; function toast(msg, ms = 3200) { ui.toast.textContent = msg; ui.toast.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (ui.toast.hidden = true), ms); }
const spot = (p, t) => ({ ...pose(p, t), target: t });
const SPOTS = { door: spot(C(3.6, 1.65, -1.6), C(2.35, 1.45, -0.56)), nose: spot(C(-1.7, 1.45, -1.9), C(0.2, 1.2, 0)), nosegear: spot(C(0.4, 0.55, -1.0), C(1.3, 0.32, 0)), wheel: spot(C(2.55, 0.5, -2.05), C(3.0, 0.22, -1.27)),
  wing: spot(C(1.6, 1.6, -6.2), C(2.6, 1.9, -3.6)), tail: spot(C(11.2, 2.1, -3.8), C(7.3, 1.5, 0)), whole: spot(C(-3.2, 3.4, -8.6), C(3.3, 1.1, 0)), engine: spot(C(-0.35, 1.95, -1.55), C(0.75, 1.15, 0)) };
function goTo(s) { if (!exploring() || move) return; playPath(routeTo(s, s.target, 4.5), { onEnd: toExplore }); }
ui.cowlBtn.addEventListener('click', () => { const off = cowl.state === 'on'; toggleCowl(); if (off) setTimeout(() => goTo(SPOTS.engine), 700); });
ui.getin.addEventListener('click', getIn); ui.getin2.addEventListener('click', getIn);
ui.sound.addEventListener('click', () => { sounds.setOn(!sounds.on); ui.sound.setAttribute('aria-pressed', !sounds.on); ui.sound.textContent = sounds.on ? 'Sound on' : 'Sound off'; });
document.querySelectorAll('#spots [data-spot]').forEach((b) => b.addEventListener('click', () => goTo(SPOTS[b.dataset.spot])));
$('#reset').addEventListener('click', () => goTo(SPOTS.door));
function setLevel(i, manual) { level = i; pixelRatio = LEVELS[i].pr; renderer.setPixelRatio(pixelRatio); resize(); ui.quality.textContent = 'Quality: ' + LEVELS[i].name; if (manual) { levelLocked = true; try { localStorage.setItem('c172-quality', String(i)); } catch { /* not kept */ } } }
ui.quality.addEventListener('click', () => setLevel((level + 1) % LEVELS.length, true));
const fsBtn = $('#fullscreen'); if (!document.documentElement.requestFullscreen) fsBtn.hidden = true;
fsBtn.addEventListener('click', async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch { toast('Full screen is not available here. Try opening the page in its own browser tab.'); } });
document.addEventListener('fullscreenchange', () => { fsBtn.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; });

// "Get in" pinned beside the pilot's seat while the door stands open
const tmpV = V(0, 0, 0);
function placeGetIn() {
  const show = exploring() && door.state === 'open'; if (!show) { ui.getin.hidden = true; return; }
  tmpV.copy(SEAT_LABEL).project(camera); const on = tmpV.z < 1 && Math.abs(tmpV.x) < 0.92 && Math.abs(tmpV.y) < 0.9 && rig.pos.distanceTo(SEAT_LABEL) < 14;
  ui.getin.hidden = !on; if (on) ui.getin.style.transform = `translate(${((tmpV.x + 1) / 2) * W}px, ${((1 - tmpV.y) / 2) * H}px) translate(-50%, -100%)`;
}
// attention ring on the door handle until the door has been opened once
const ringTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 12; g.beginPath(); g.arc(64, 64, 48, 0, 7); g.stroke(); g.strokeStyle = '#FF5E1A'; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 48, 0, 7); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const marker = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTex, transparent: true, depthTest: false, opacity: 0 })); marker.renderOrder = 10; scene.add(marker); let handleAt = null, opened = false;
function stepMarker(t) {
  if (door.state !== 'closed') opened = true; const on = !!handleAt && exploring() && !opened;
  marker.material.opacity = lerp(marker.material.opacity, on ? 0.85 : 0, 0.12); if (on) { marker.position.copy(handleAt); marker.scale.setScalar(0.09 + Math.sin(t * 3.2) * 0.012); }
}

// ---------- loop ----------
const clock = new THREE.Clock(); let frames = 0, ftAcc = 0, adaptT = 0;
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.1), t = clock.elapsedTime;
  stepMove(dt); stepFly(dt);
  if (!move) { const k = 1 - Math.exp(-dt * 18); rig.yaw += (rig.yawT - rig.yaw) * k; rig.pitch += (rig.pitchT - rig.pitch) * k; }
  let settle = 0; if (seated() && rig.settle !== undefined && rig.settle < 1) { rig.settle = Math.min(1, rig.settle + dt / 0.7); settle = -Math.sin(Math.PI * rig.settle) * 0.012 * (1 - rig.settle * 0.4); }
  if (Math.abs(camera.fov - rig.fovTarget) > 0.01) { camera.fov = lerp(camera.fov, rig.fovTarget, Math.min(1, dt * 8)); camera.updateProjectionMatrix(); }
  applyCamera(settle);
  if (np) HOST.drive(np, dt, t);
  stepPlane(dt, t); stepMarker(t); placeGetIn();
  if (pointer.dirty && !down) { hover(pick(pointer.dirty.x, pointer.dirty.y)); pointer.dirty = null; }
  if (hovered) updateTip();
  HOST.beforeRender(dt, t);
  if (!HOST.covered()) composer.render();   // the start screen or Study covers the whole scene: nothing to draw then
  frames++; ftAcc += dt; adaptT += dt;
  if (adaptT > 3) { const avg = ftAcc / frames; if (!levelLocked && avg > 0.03 && level < 1 && clock.elapsedTime > 6) { setLevel(level + 1, false); toast('Switched to Standard quality to keep things smooth. Use the Quality button to change it.', 4200); } frames = 0; ftAcc = 0; adaptT = 0; }
}

// ---------- start ----------
Object.assign(rig, { yaw: SPOTS.door.yaw, pitch: SPOTS.door.pitch, yawT: SPOTS.door.yaw, pitchT: SPOTS.door.pitch });
resize(); refreshUI(); setHint(''); ui.quality.textContent = 'Quality: ' + LEVELS[level].name;
window.__c172 = { THREE, scene, composer, renderer, camera, sounds, toast, refreshUI, exploring, seated, cowl, toggleCowl, door, toggleDoor, getIn, goTo, SPOTS, items, col, setLevel, rig, pick, prop, stepProp, C, get plane() { return np; }, get move() { return move; }, setT(k) { if (move) move.t = Math.max(move.t, move.T * k); }, keys };
export const ready = loadPlane2({ base: '../walkaround/models/', keep: ['Propeller', 'Cowl_Lower'] }).then((m) => {
  np = m; scene.add(np.group); np.set('beacon', 1); np.set('master', 0); np.eng.ext = () => {};
  prop.node = np.byName('Propeller'); const c = np.partBox('Propeller').getCenter(new THREE.Vector3());
  prop.disc = new THREE.Mesh(new THREE.CircleGeometry(0.965, 64), new THREE.MeshBasicMaterial({ map: discTexture(), transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); prop.disc.rotation.y = Math.PI / 2; prop.disc.position.copy(np.group.worldToLocal(c)); prop.disc.visible = false; np.group.add(prop.disc);
  addItems(); const hb = np.partBox('Door_Handle_Outer_L'); handleAt = hb.getCenter(new THREE.Vector3()).add(V(0, 0, -0.05));
  renderer.compile(scene, camera); return window.__c172;
});
ready.then(() => requestAnimationFrame(() => { ui.loading.classList.add('done'); setTimeout(() => (ui.loading.hidden = true), 600); }), (e) => { console.error(e); ui.loading.querySelector('div').textContent = 'The airplane did not load. Check your connection and reload the page. Study works without it.'; });
frame();
