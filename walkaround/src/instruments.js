import * as THREE from 'three';
import { canvasTex, deg } from './util.js';

const FONT = (px, w = 'bold') => `${w} ${px}px "B612", Helvetica, Arial, sans-serif`;
const W = '#F2F2EE';
const polar = (cx, cy, r, a) => [cx + Math.sin(a) * r, cy - Math.cos(a) * r];

function faceBase(g, S) { g.fillStyle = '#0B0D0F'; g.fillRect(0, 0, S, S); const gr = g.createRadialGradient(S / 2, S / 2, S * 0.1, S / 2, S / 2, S * 0.5); gr.addColorStop(0, '#16191C'); gr.addColorStop(1, '#0A0B0C'); g.fillStyle = gr; g.beginPath(); g.arc(S / 2, S / 2, S / 2, 0, 7); g.fill(); }
function tick(g, cx, cy, r0, r1, a, w, c = W) { const [x0, y0] = polar(cx, cy, r0, a), [x1, y1] = polar(cx, cy, r1, a); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
function arc(g, cx, cy, r, a0, a1, w, c) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'butt'; g.beginPath(); g.arc(cx, cy, r, a0 - Math.PI / 2, a1 - Math.PI / 2); g.stroke(); }
function label(g, txt, x, y, px, c = W, w = 'bold') { g.fillStyle = c; g.font = FONT(px, w); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, x, y); }

export const asiAngle = (v) => (v < 40 ? (v / 40) * 40 * deg : (40 + ((v - 40) / 160) * 300) * deg);
const altAngle = (ft) => ((ft % 1000) / 1000) * Math.PI * 2;
const vsiAngle = (fpm) => (-90 + (Math.max(-2000, Math.min(2000, fpm)) / 2000) * 170) * deg;
const tachAngle = (rpm) => (-135 + (rpm / 3500) * 270) * deg;

export function faceTexture(type) {
  const S = 1024, c = S / 2, R = S * 0.47;
  return canvasTex(S, S, (g) => {
    faceBase(g, S);
    if (type === 'asi') {
      arc(g, c, c, R * 0.86, asiAngle(40), asiAngle(85), 34, '#F4F4F0');
      arc(g, c, c, R * 0.93, asiAngle(48), asiAngle(129), 30, '#21A34A');
      arc(g, c, c, R * 0.93, asiAngle(129), asiAngle(163), 30, '#F2C230');
      tick(g, c, c, R * 0.78, R * 0.99, asiAngle(163), 12, '#E0322B');
      for (let v = 40; v <= 200; v += 5) tick(g, c, c, v % 10 ? R * 0.9 : R * 0.82, R * 0.99, asiAngle(v), v % 10 ? 5 : 8);
      for (let v = 40; v <= 200; v += 20) { const [x, y] = polar(c, c, R * 0.64, asiAngle(v)); label(g, String(v), x, y, 66); }
      label(g, 'AIRSPEED', c, c - R * 0.32, 38, '#C9CCCF'); label(g, 'KNOTS', c, c + R * 0.30, 40, '#C9CCCF');
    } else if (type === 'alt') {
      for (let i = 0; i < 50; i++) tick(g, c, c, i % 5 ? R * 0.9 : R * 0.8, R * 0.99, (i / 50) * Math.PI * 2, i % 5 ? 5 : 9);
      for (let i = 0; i < 10; i++) { const [x, y] = polar(c, c, R * 0.64, (i / 10) * Math.PI * 2); label(g, String(i), x, y, 78); }
      label(g, 'ALT', c, c - R * 0.36, 40, '#C9CCCF'); label(g, '100 FEET', c, c - R * 0.24, 30, '#C9CCCF');
      g.fillStyle = '#000'; g.fillRect(c + R * 0.2, c - 34, R * 0.42, 68); g.strokeStyle = '#555'; g.lineWidth = 4; g.strokeRect(c + R * 0.2, c - 34, R * 0.42, 68);
      label(g, 'IN.HG', c + R * 0.41, c + 60, 26, '#C9CCCF');
    } else if (type === 'vsi') {
      for (let f = -2000; f <= 2000; f += 100) tick(g, c, c, f % 500 ? R * 0.88 : R * 0.78, R * 0.99, vsiAngle(f), f % 500 ? 5 : 9);
      for (const f of [500, 1000, 1500, 2000]) { for (const sgn of [1, -1]) { const [x, y] = polar(c, c, R * 0.62, vsiAngle(f * sgn)); label(g, String(f / 100), x, y, 66); } }
      { const [x, y] = polar(c, c, R * 0.6, vsiAngle(0)); label(g, '0', x, y, 70); }
      label(g, 'UP', c - R * 0.34, c - R * 0.42, 40); label(g, 'DOWN', c - R * 0.3, c + R * 0.42, 40);
      label(g, 'VERTICAL SPEED', c + R * 0.12, c - R * 0.12, 30, '#C9CCCF'); label(g, '100 FEET PER MIN', c + R * 0.14, c + R * 0.14, 26, '#C9CCCF');
    } else if (type === 'tach') {
      arc(g, c, c, R * 0.92, tachAngle(2100), tachAngle(2700), 30, '#21A34A');
      tick(g, c, c, R * 0.76, R * 0.99, tachAngle(2700), 12, '#E0322B');
      for (let r = 0; r <= 3500; r += 100) tick(g, c, c, r % 500 ? R * 0.9 : R * 0.8, R * 0.99, tachAngle(r), r % 500 ? 5 : 9);
      for (let r = 0; r <= 35; r += 5) { const [x, y] = polar(c, c, R * 0.64, tachAngle(r * 100)); label(g, String(r), x, y, 68); }
      label(g, 'RPM', c, c - R * 0.3, 42, '#C9CCCF'); label(g, 'X100', c, c - R * 0.18, 30, '#C9CCCF');
      g.fillStyle = '#000'; g.fillRect(c - 110, c + R * 0.32, 220, 62); for (let i = 0; i < 5; i++) label(g, '01482'[i], c - 84 + i * 42, c + R * 0.32 + 32, 44, i === 4 ? '#000' : W);
      g.fillStyle = W; g.fillRect(c + 84 - 19, c + R * 0.32 + 4, 38, 54); label(g, '2', c + 84, c + R * 0.32 + 32, 44, '#000');
      label(g, 'HOURS', c, c + R * 0.62, 26, '#C9CCCF');
    } else if (type === 'tc') {
      for (const a of [-90, -70, 70, 90]) tick(g, c, c, R * 0.78, R * 0.97, a * deg, 14);
      label(g, 'L', c - R * 0.72, c + R * 0.32, 64); label(g, 'R', c + R * 0.72, c + R * 0.32, 64);
      label(g, 'TURN COORDINATOR', c, c - R * 0.55, 30, '#C9CCCF'); label(g, '2 MIN', c, c + R * 0.62, 34); label(g, 'NO PITCH', c, c + R * 0.76, 24, '#C9CCCF'); label(g, 'INFORMATION', c, c + R * 0.85, 24, '#C9CCCF');
      // inclinometer tube
      g.save(); g.strokeStyle = '#8A8F94'; g.lineWidth = 46; g.lineCap = 'round'; g.beginPath(); g.arc(c, c - R * 1.25, R * 1.62, Math.PI / 2 - 0.36, Math.PI / 2 + 0.36); g.stroke();
      g.strokeStyle = '#C4C8CC'; g.lineWidth = 38; g.beginPath(); g.arc(c, c - R * 1.25, R * 1.62, Math.PI / 2 - 0.355, Math.PI / 2 + 0.355); g.stroke();
      g.strokeStyle = '#111'; g.lineWidth = 6; for (const dx of [-30, 30]) { g.beginPath(); g.moveTo(c + dx, c + R * 0.27); g.lineTo(c + dx, c + R * 0.47); g.stroke(); } g.restore();
    } else if (type === 'ai-ring') {
      g.clearRect(0, 0, S, S);
      g.fillStyle = '#0B0D0F'; g.beginPath(); g.arc(c, c, S / 2, 0, 7); g.arc(c, c, R * 0.82, 0, 7, true); g.fill('evenodd');
      for (const a of [-60, -30, -20, -10, 10, 20, 30, 60]) tick(g, c, c, R * 0.84, Math.abs(a) >= 30 ? R * 0.99 : R * 0.93, a * deg, Math.abs(a) >= 30 ? 12 : 7);
      for (const a of [-45, 45]) { const [x, y] = polar(c, c, R * 0.9, a * deg); g.fillStyle = W; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }
      g.fillStyle = W; g.beginPath(); g.moveTo(c, c - R * 0.84); g.lineTo(c - 26, c - R * 0.99); g.lineTo(c + 26, c - R * 0.99); g.fill();
    } else if (type === 'ai-ball') {
      g.clearRect(0, 0, S, S);
      g.fillStyle = '#2F7DC9'; g.fillRect(0, 0, S, S / 2); g.fillStyle = '#7A4A23'; g.fillRect(0, S / 2, S, S / 2);
      g.fillStyle = W; g.fillRect(0, S / 2 - 4, S, 8);
      for (const p of [5, 10, 15, 20]) { const y = (p / 20) * 0.3 * S, w = p % 10 ? 70 : 140; g.fillRect(c - w / 2, S / 2 - y - 3, w, 6); g.fillRect(c - w / 2, S / 2 + y - 3, w, 6); if (p % 10 === 0) { label(g, String(p), c - w / 2 - 34, S / 2 - y, 34); label(g, String(p), c + w / 2 + 34, S / 2 - y, 34); } }
      g.strokeStyle = W; g.lineWidth = 6; for (const a of [-30, 30]) { g.beginPath(); g.moveTo(c, S / 2); g.lineTo(c + Math.sin(a * deg) * S, S / 2 + Math.cos(a * deg) * S); g.stroke(); }
    } else if (type === 'ai-symbol') {
      g.clearRect(0, 0, S, S);
      g.fillStyle = '#F28A1C'; g.strokeStyle = '#F28A1C'; g.lineWidth = 22; g.lineCap = 'round';
      g.beginPath(); g.moveTo(c - R * 0.55, c); g.lineTo(c - R * 0.2, c); g.lineTo(c - R * 0.1, c + 40); g.moveTo(c + R * 0.55, c); g.lineTo(c + R * 0.2, c); g.lineTo(c + R * 0.1, c + 40); g.stroke();
      g.beginPath(); g.arc(c, c, 14, 0, 7); g.fill();
      g.fillStyle = '#0B0D0F'; g.beginPath(); g.moveTo(c - R * 0.82, S); g.lineTo(c - R * 0.55, c + R * 0.55); g.quadraticCurveTo(c, c + R * 0.45, c + R * 0.55, c + R * 0.55); g.lineTo(c + R * 0.82, S); g.fill();
      label(g, 'ATTITUDE', c, c + R * 0.7, 30, '#C9CCCF');
    } else if (type === 'hi-card') {
      g.clearRect(0, 0, S, S); g.fillStyle = '#0B0D0F'; g.beginPath(); g.arc(c, c, R * 0.98, 0, 7); g.fill();
      for (let i = 0; i < 72; i++) tick(g, c, c, i % 2 ? R * 0.86 : R * 0.78, R * 0.96, (i / 72) * Math.PI * 2, i % 2 ? 5 : 8);
      const names = { 0: 'N', 9: 'E', 18: 'S', 27: 'W' };
      for (let i = 0; i < 36; i += 3) { const a = (i / 36) * Math.PI * 2; const [x, y] = polar(c, c, R * 0.62, a); g.save(); g.translate(x, y); g.rotate(a); label(g, names[i] || String(i), 0, 0, names[i] ? 80 : 62); g.restore(); }
    } else if (type === 'hi-glass') {
      g.clearRect(0, 0, S, S); g.fillStyle = '#F28A1C'; g.beginPath(); g.moveTo(c, c - R * 0.98); g.lineTo(c - 20, c - R * 1.0 + 70); g.lineTo(c + 20, c - R * 1.0 + 70); g.fill();
      g.fillStyle = W; g.strokeStyle = W; g.lineWidth = 16; g.lineCap = 'round';
      g.beginPath(); g.moveTo(c, c - 120); g.lineTo(c, c + 110); g.moveTo(c - 110, c - 10); g.lineTo(c + 110, c - 10); g.moveTo(c - 44, c + 100); g.lineTo(c + 44, c + 100); g.stroke();
      for (const a of [45, 90, 135, 180, 225, 270, 315]) tick(g, c, c, R * 1.0, R * 0.92, a * deg, 10, '#F28A1C');
    }
  });
}

// Bezel + face + glass, facing local +z. Caller orients it.
export function gauge(M, r, faceTex, { glassOn = true } = {}) {
  const g = new THREE.Group(), R2 = r * 1.17;
  const front = new THREE.Mesh(new THREE.RingGeometry(r * 0.985, R2, 64), M.bezel); front.position.z = 0.02; g.add(front);
  const side = new THREE.Mesh(new THREE.CylinderGeometry(R2, R2, 0.02, 64, 1, true), M.bezel); side.rotation.x = Math.PI / 2; side.position.z = 0.01; g.add(side);
  const well = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.009, 64, 1, true), M.bezelInner); well.rotation.x = Math.PI / 2; well.position.z = 0.0155; g.add(well);
  if (faceTex) { const face = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.75, envMapIntensity: 0.25 })); face.position.z = 0.011; g.add(face); }
  if (glassOn) { const glass = new THREE.Mesh(new THREE.CircleGeometry(r, 48), M.gaugeGlass); glass.position.z = 0.0185; glass.renderOrder = 2; g.add(glass); }
  return g;
}
export function needle(M, len, w = 0.0032, tail = 0.25, color = M.needle) {
  const s = new THREE.Shape(); s.moveTo(-w, -len * tail); s.lineTo(w, -len * tail); s.lineTo(w * 0.7, len * 0.85); s.lineTo(0, len); s.lineTo(-w * 0.7, len * 0.85); s.closePath();
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s), color); const hub = new THREE.Mesh(new THREE.CircleGeometry(w * 2.2, 20), M.needleHub); hub.position.z = 0.0004;
  const grp = new THREE.Group(); grp.add(m, hub); return grp;
}
export function knob(M, r = 0.011, len = 0.016) {
  const k = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.05, len, 24), M.knob); k.rotation.x = Math.PI / 2; k.position.z = len / 2;
  const g = new THREE.Group(); g.add(k); const ridges = new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, 0.0012, 4, 24), M.knob); ridges.position.z = len * 0.6; g.add(ridges); return g;
}

// Small LCD/segment text texture with an update() helper.
export function lcd(w, h, color = '#FFB347') {
  const t = canvasTex(w, h, () => {}); const g = t.userData.ctx;
  t.userData.draw = (lines, on) => {
    g.fillStyle = on ? '#0D0A06' : '#060708'; g.fillRect(0, 0, w, h);
    if (on) { g.fillStyle = color; g.shadowColor = color; g.shadowBlur = 8; g.font = FONT(Math.floor(h * 0.62), 'bold'); g.textBaseline = 'middle'; g.textAlign = 'center'; lines.forEach((l, i) => g.fillText(l, (w / lines.length) * (i + 0.5), h / 2)); g.shadowBlur = 0; }
    t.needsUpdate = true;
  };
  return t;
}

export { altAngle, vsiAngle, tachAngle };
