// A small airport, drawn from a short description so every flight plan can lay out its own. Coordinates are local to
// the runway: u runs along the centre line from the threshold in the direction of flight, w is metres to the right.
//   { runway: { length, width, numbers: [near end, far end], aiming }, taxiways: [{ pts: [[u, w], ...], width }],
//     aprons: [[u0, w0, u1, w1]], lines: [[[u, w], ...]] (yellow taxi lines), holds: [{ u, w, width, along }],
//     signs: [{ u, w, text, kind: 'runway' | 'location' | 'direction', face }], hangars: [{ u, w, len, wid, h, turn }],
//     tower: { u, w }, windsock: { u, w }, papi: { u, w } }
// Pavement is flat paint on the ground: it is drawn straight after the land, without a depth test, so it can never
// flicker against the ground however far away it is. Signs, buildings and lights are ordinary 3D objects.
import * as THREE from 'three';
import { canvasTex, rng } from '../util.js';

const flat = (o = {}) => new THREE.MeshLambertMaterial({ depthTest: false, depthWrite: false, ...o });
const FONT = 'bold {px}px "Helvetica Neue", Helvetica, Arial, "Liberation Sans", sans-serif';

function asphaltTex(tone, seed) {
  const r = rng(seed);
  const t = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = tone; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.07})`; g.fillRect(r() * w, r() * h, 2, 2); }
    for (let i = 0; i < 5; i++) { g.strokeStyle = `rgba(15,15,15,${0.08 + r() * 0.1})`; g.lineWidth = 0.8 + r() * 0.7; g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 160; y += (r() - 0.5) * 160; g.lineTo(x, y); } g.stroke(); }
  }, { repeat: true });
  return t;
}
// aprons are concrete slabs, 6 metres square, with sealed joints and a few old oil marks
function slabTex(seed) {
  const r = rng(seed), N = 4;
  return canvasTex(1024, 1024, (g, w, h) => {
    const k = w / N; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const v = Math.round((r() - 0.5) * 9); g.fillStyle = `rgb(${165 + v},${166 + v},${160 + v})`; g.fillRect(i * k, j * k, k, k); }
    for (let i = 0; i < 26000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.06})`; g.fillRect(r() * w, r() * h, 2, 2); }
    for (let i = 0; i < 9; i++) { const x = (0.1 + r() * 0.8) * w, y = (0.1 + r() * 0.8) * h, q = 10 + r() * 26, gr = g.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, `rgba(52,50,46,${0.1 + r() * 0.12})`); gr.addColorStop(1, 'rgba(52,50,46,0)'); g.fillStyle = gr; g.fillRect(x - q, y - q, q * 2, q * 2); }
    g.strokeStyle = 'rgba(70,72,70,.75)'; g.lineWidth = 2.5; for (let i = 0; i < N; i++) { const q = i * k + 1; g.beginPath(); g.moveTo(q, 0); g.lineTo(q, h); g.moveTo(0, q); g.lineTo(w, q); g.stroke(); }
  }, { repeat: true, aniso: 8 });
}
// a flat strip along a polyline (round joints), with texture coordinates in metres so overlapping pieces match
function strip(pts, width, mat, order, uvScale = 1 / 24) {
  const pos = [], uv = [], idx = [], hw = width / 2, P = (u, w) => { pos.push(u, 0, w); uv.push(u * uvScale, w * uvScale); return pos.length / 3 - 1; };
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = (-dz / l) * hw, nz = (dx / l) * hw;
    const i0 = P(a[0] + nx, a[1] + nz), i1 = P(a[0] - nx, a[1] - nz), i2 = P(b[0] - nx, b[1] - nz), i3 = P(b[0] + nx, b[1] + nz); idx.push(i0, i2, i1, i0, i3, i2);
  }
  if (width > 1) for (const p of pts) { const c = P(p[0], p[1]), n = 14, ring = []; for (let k = 0; k < n; k++) ring.push(P(p[0] + Math.cos((k / n) * 6.2832) * hw, p[1] + Math.sin((k / n) * 6.2832) * hw)); for (let k = 0; k < n; k++) idx.push(c, ring[(k + 1) % n], ring[k]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(pos.length).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  const m = new THREE.Mesh(g, mat); m.renderOrder = order; m.frustumCulled = false; return m;
}
const rectPts = (u0, w0, u1, w1) => ({ pts: [[u0, (w0 + w1) / 2], [u1, (w0 + w1) / 2]], width: Math.abs(w1 - w0) });
// a painted decal: a canvas laid flat over [u0..u1] x [w0..w1]
function decal(u0, w0, u1, w1, px, draw, order = -2) {
  const L = Math.abs(u1 - u0), W = Math.abs(w1 - w0), cw = Math.round(px), ch = Math.max(8, Math.round((px * W) / L));
  const t = canvasTex(cw, ch, (g) => draw(g, cw, ch, cw / L), { aniso: 8 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(L, W), flat({ map: t, alphaTest: 0.45 })); /* cut out, not blended, so it keeps its place in the draw order */ m.rotation.x = -Math.PI / 2; m.position.set((u0 + u1) / 2, 0, (w0 + w1) / 2); m.renderOrder = order; return m;
}

export function buildAirport(spec) {
  const A = new THREE.Group(); A.name = 'airport ' + (spec.name || '');
  const rw = spec.runway, hw = rw.width / 2;
  const asphalt = flat({ map: asphaltTex('#55585A', 5) }), taxiMat = flat({ map: asphaltTex('#66696A', 9) }), apronMat = flat({ map: slabTex(13) }),   // aprons are pale concrete, as at most fields
    white = flat({ color: '#E9E9E4' }), yellow = flat({ color: '#E8B622' });
  // pavement
  for (const t of spec.taxiways || []) A.add(strip(t.pts, t.width, taxiMat, -4));
  for (const a of spec.aprons || []) { const r = rectPts(...a); A.add(strip(r.pts, r.width, apronMat, -4)); }
  A.add(strip([[0, 0], [rw.length, 0]], rw.width, asphalt, -3.5));
  // runway paint: edge lines, centre line stripes, aiming points, and a threshold block with the number at each end
  for (const s of [-1, 1]) A.add(strip([[0, s * (hw - 0.6)], [rw.length, s * (hw - 0.6)]], 0.45, white, -3));
  for (let u = 80; u < rw.length - 80; u += 61) A.add(strip([[u, 0], [u + 36.5, 0]], Math.min(0.9, rw.width / 24), white, -3));
  if (rw.aiming) for (const u of [rw.aiming, rw.length - rw.aiming - 45]) for (const s of [-1, 1]) A.add(strip([[u, s * hw * 0.42], [u + 45, s * hw * 0.42]], hw * 0.26, white, -3));
  const end = (num, flip) => {
    const n = rw.width >= 30 ? 12 : rw.width >= 22 ? 6 : 4, numH = Math.min(18, rw.width * 0.42), bars = 30;
    const d = decal(0, -hw, 70, hw, 1024, (g, w, h, k) => {
      g.clearRect(0, 0, w, h); g.fillStyle = '#E9E9E4';
      const gap = h / (n + 3), bw = gap * 0.6; for (let i = 0; i < n; i++) { const y = gap * (i + (i < n / 2 ? 1 : 2)) + gap / 2 - bw / 2 + (i < n / 2 ? 0 : 0); g.fillRect(6 * k, y, bars * k, bw); }
      g.save(); g.translate((6 + bars + 12 + numH / 2) * k, h / 2); g.rotate(Math.PI / 2); g.font = FONT.replace('{px}', Math.round(numH * k * 1.3)); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(num, 0, 0); g.restore();
    });
    if (flip) { d.position.x = rw.length - 35; d.rotation.z = Math.PI; }
    A.add(d);
  };
  end(rw.numbers[0], false); end(rw.numbers[1], true);
  // yellow taxi lines and holding position markings (two solid lines on the taxiway side, two dashed on the runway side)
  for (const l of spec.lines || []) A.add(strip(l, 0.3, yellow, -2.5));
  for (const hd of spec.holds || []) {
    const d = decal(-1.5, -hd.width / 2, 1.5, hd.width / 2, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#E8B622'; const s = w / 3; for (const x of [0.15, 0.75]) g.fillRect(x * s, 0, 0.3 * s, h); for (const x of [1.35, 1.95]) for (let y = 0; y < h; y += s * 1.8) g.fillRect(x * s, y, 0.3 * s, s * 0.9); });
    d.position.set(hd.u, 0, hd.w); d.rotation.z = hd.turn || 0; A.add(d);
  }
  // signs: lettered panels on short legs. face = the direction (degrees in the u-w plane) the panel looks toward
  for (const s of spec.signs || []) {
    const col = { runway: ['#B3201B', '#FFFFFF'], location: ['#101010', '#F2C21E'], direction: ['#F2C21E', '#101010'] }[s.kind], wM = 0.34 + s.text.length * 0.42, hM = 0.8;
    const t = canvasTex(Math.round(wM * 160), Math.round(hM * 160), (g, w, h) => { g.fillStyle = col[0]; g.fillRect(0, 0, w, h); if (s.kind === 'location') { g.strokeStyle = col[1]; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); } g.fillStyle = col[1]; g.font = FONT.replace('{px}', 96); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s.text, w / 2, h / 2 + 5); }, { aniso: 8 });
    const sg = new THREE.Group(), panel = new THREE.Mesh(new THREE.BoxGeometry(0.12, hM, wM), [new THREE.MeshLambertMaterial({ color: '#2A2A2A' }), new THREE.MeshLambertMaterial({ map: t, emissive: '#FFFFFF', emissiveMap: t, emissiveIntensity: 0.25 }), ...Array(4).fill(new THREE.MeshLambertMaterial({ color: '#2A2A2A' }))]);
    panel.position.y = 0.3 + hM / 2; sg.add(panel);
    for (const z of [-wM * 0.35, wM * 0.35]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 0.06), new THREE.MeshLambertMaterial({ color: '#C8B020' })); leg.position.set(0, 0.15, z); sg.add(leg); }
    // the lettered side of the box is its -x face; turn it to look along "face"
    sg.position.set(s.u, 0, s.w); sg.rotation.y = Math.PI - (s.face * Math.PI) / 180; A.add(sg);
  }
  // hangars, a control tower, a windsock and approach-slope lights
  const gable = (() => { const A = [-0.5, 0, -0.5], B = [0.5, 0, -0.5], C = [0.5, 0, 0.5], D = [-0.5, 0, 0.5], E = [-0.5, 1, 0], F = [0.5, 1, 0], v = []; for (const t of [[A, F, B], [A, E, F], [D, C, F], [D, F, E], [A, D, E], [B, F, C]]) for (const q of t) v.push(...q); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; })();
  const wall = new THREE.MeshLambertMaterial({ color: '#C9CCCB' }), roof = new THREE.MeshLambertMaterial({ color: '#7E8791' }), dark = new THREE.MeshLambertMaterial({ color: '#3A4047' });
  for (const hg of spec.hangars || []) {
    const g = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(hg.len, hg.h, hg.wid), wall); b.position.y = hg.h / 2; g.add(b);
    const rf = new THREE.Mesh(gable, new THREE.MeshLambertMaterial({ color: '#7E8791', side: THREE.DoubleSide })); rf.scale.set(hg.len + 0.8, hg.wid * 0.16, hg.wid + 0.8); rf.position.y = hg.h; g.add(rf);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(hg.len * 0.7, hg.h * 0.8), dark); door.position.set(0, hg.h * 0.4, -hg.wid / 2 - 0.05); door.rotation.y = Math.PI; g.add(door);
    g.position.set(hg.u, 0, hg.w); g.rotation.y = ((hg.turn || 0) * Math.PI) / 180; A.add(g);
  }
  if (spec.tower) {
    const g = new THREE.Group(), shaft = new THREE.Mesh(new THREE.BoxGeometry(5, 14, 5), wall); shaft.position.y = 7; g.add(shaft);
    const cab = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 3.8, 3.4, 8), new THREE.MeshLambertMaterial({ color: '#27475C' })); cab.position.y = 15.7; g.add(cab);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 0.5, 8), roof); cap.position.y = 17.6; g.add(cap);
    g.position.set(spec.tower.u, 0, spec.tower.w); A.add(g);
  }
  if (spec.windsock) {
    const g = new THREE.Group(), pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 6, 8), new THREE.MeshLambertMaterial({ color: '#D8D8D8' })); pole.position.y = 3; g.add(pole);
    const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.2, 3.2, 12, 1, true), new THREE.MeshLambertMaterial({ color: '#E8621C', side: THREE.DoubleSide })); sock.rotation.z = Math.PI / 2 + 0.25; sock.position.set(1.6, 5.6, 0); g.add(sock);
    g.position.set(spec.windsock.u, 0, spec.windsock.w); g.rotation.y = ((spec.windsock.turn || 0) * Math.PI) / 180; A.add(g);
  }
  const dot = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  if (spec.papi) for (let i = 0; i < 4; i++) {
    const on = i < 2 ? '#FF2A1A' : '#FFFFFF', b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.7), new THREE.MeshBasicMaterial({ color: on })); b.position.set(spec.papi.u, 0.45, spec.papi.w + (spec.papi.w < 0 ? -1 : 1) * i * 2.4);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: on, transparent: true, opacity: 0.95, depthWrite: false, fog: false })); glow.scale.set(2.6, 2.6, 1); glow.position.copy(b.position); A.add(b, glow);
  }
  return A;
}

// A simple airplane to share the airport with: white, high wing, one stripe. Seen from a distance only.
export function buildTraffic() {
  const g = new THREE.Group(), w = new THREE.MeshLambertMaterial({ color: '#F1F1EE' }), s = new THREE.MeshLambertMaterial({ color: '#1F4E8C' }), k = new THREE.MeshLambertMaterial({ color: '#22262B' });
  const add = (geo, mat, x, y, z, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.z = rz; g.add(m); return m; };
  add(new THREE.CylinderGeometry(0.62, 0.5, 3.4, 10), w, 0.2, 1.35, 0, Math.PI / 2);                 // cabin
  add(new THREE.CylinderGeometry(0.5, 0.14, 4.2, 10), w, -3.5, 1.5, 0, Math.PI / 2);                  // tail cone
  add(new THREE.CylinderGeometry(0.5, 0.36, 1.3, 10), w, 2.5, 1.25, 0, -Math.PI / 2);                 // cowl
  add(new THREE.BoxGeometry(1.5, 0.16, 10.9), w, 0.3, 2.05, 0); add(new THREE.BoxGeometry(1.2, 0.5, 0.9), k, 1.0, 1.62, 0);   // wing, windshield
  add(new THREE.BoxGeometry(1.0, 0.1, 3.4), w, -5.1, 1.6, 0); add(new THREE.BoxGeometry(1.3, 1.5, 0.1), s, -5.0, 2.3, 0);     // tailplane, fin
  add(new THREE.BoxGeometry(3.6, 0.2, 1.26), s, 0.1, 1.2, 0);                                           // stripe
  for (const z of [-1.25, 1.25]) { add(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 12), k, 0.1, 0.22, z).rotation.set(Math.PI / 2, 0, 0); add(new THREE.BoxGeometry(0.1, 1.1, 0.1), w, 0.1, 0.75, z * 0.8); }
  add(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 12), k, 2.3, 0.2, 0).rotation.set(Math.PI / 2, 0, 0); add(new THREE.BoxGeometry(0.08, 0.9, 0.08), w, 2.3, 0.6, 0);
  const disc = add(new THREE.CircleGeometry(0.95, 20), new THREE.MeshBasicMaterial({ color: '#30343A', transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }), 3.2, 1.25, 0); disc.rotation.y = Math.PI / 2;
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 20), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.3, depthTest: false, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.scale.set(4.5, 5.5, 1); shadow.renderOrder = -2;
  return { group: g, shadow };
}
