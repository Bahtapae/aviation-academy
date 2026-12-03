import * as THREE from 'three';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { canvasTex, rng } from './util.js';

export const SUN_DIR = new THREE.Vector3(0.45, 0.62, -0.64).normalize(); // morning sun over the pilot's side

export function buildWorld(scene, renderer) {
  // physically based sky, also used as the reflection environment
  const sky = new Sky(); sky.scale.setScalar(4500);
  const u = sky.material.uniforms; u.turbidity.value = 5; u.rayleigh.value = 1.4; u.mieCoefficient.value = 0.004; u.mieDirectionalG.value = 0.82; u.sunPosition.value.copy(SUN_DIR);
  scene.add(sky);
  const pm = new THREE.PMREMGenerator(renderer); const envScene = new THREE.Scene(); const sky2 = new Sky(); sky2.scale.setScalar(4500); Object.assign(sky2.material.uniforms.sunPosition.value, SUN_DIR); for (const k of ['turbidity', 'rayleigh', 'mieCoefficient', 'mieDirectionalG']) sky2.material.uniforms[k].value = u[k].value;
  envScene.add(sky2);
  const groundEnv = new THREE.Mesh(new THREE.CircleGeometry(4000, 32), new THREE.MeshBasicMaterial({ color: '#A3A19B' })); groundEnv.rotation.x = -Math.PI / 2; groundEnv.position.y = -5; envScene.add(groundEnv);
  const env = pm.fromScene(envScene, 0.02).texture; scene.environment = env; pm.dispose();
  scene.fog = new THREE.Fog('#C9D9E4', 160, 1400);

  // light
  const sun = new THREE.DirectionalLight('#FFF1DC', 3.1); sun.position.copy(SUN_DIR).multiplyScalar(30).add(new THREE.Vector3(-3, 0, 0)); sun.target.position.set(-3, 0, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.00025; sun.shadow.normalBias = 0.012; sun.shadow.radius = 3;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 5, far: 70 }); scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight('#CFE3FF', '#BBBDB9', 0.75));

  // ground: asphalt ramp with tie-down markings, grass beyond
  const r = rng(21);
  const maxA = renderer.capabilities.getMaxAnisotropy();
  const ramp = canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#5B5D5E'; g.fillRect(0, 0, w, h);
    const im = g.getImageData(0, 0, w, h); for (let i = 0; i < im.data.length; i += 4) { const n = (r() - 0.5) * 34 + (r() < 0.01 ? 30 : 0); im.data[i] += n; im.data[i + 1] += n; im.data[i + 2] += n * 0.95; } g.putImageData(im, 0, 0);
    for (let i = 0; i < 6; i++) { g.strokeStyle = `rgba(20,20,20,${0.12 + r() * 0.15})`; g.lineWidth = 2 + r() * 3; g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 140; y += (r() - 0.5) * 140; g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '210,205,195' : '25,25,25'},${0.12 + r() * 0.2})`; g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 2.5, 0, 7); g.fill(); }
  }, { repeat: true, aniso: maxA });
  const markings = canvasTex(2048, 2048, (g, w, h) => {
    // 60 m square; 1 m = 34.13 px. Plane parked nose east (+x), centered near x = -3.
    const m = w / 60, X = (x) => (x + 30) * m, Z = (z) => (z + 30) * m;
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(25,24,22,${0.04 + r() * 0.07})`; g.beginPath(); g.ellipse(r() * w, r() * h, 20 + r() * 110, 10 + r() * 50, r() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 30; i++) { g.strokeStyle = `rgba(18,18,18,${0.18 + r() * 0.2})`; g.lineWidth = 1.5 + r() * 2; g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (r() - 0.5) * 90; y += (r() - 0.5) * 90; g.lineTo(x, y); } g.stroke(); }
    g.strokeStyle = 'rgba(242,190,40,.92)'; g.lineWidth = 0.15 * m;
    g.beginPath(); g.moveTo(X(-30), Z(-14)); g.lineTo(X(30), Z(-14)); g.stroke();
    g.beginPath(); g.moveTo(X(6), Z(-14)); g.quadraticCurveTo(X(6), Z(0), X(-4), Z(0)); g.stroke();
    g.fillStyle = 'rgba(245,245,240,.82)';
    for (const [x, z] of [[-3, 0], [-3, 13], [-3, -27]]) { for (const dz of [-1.27, 1.27]) { g.fillRect(X(x - 0.15), Z(z + dz - 1.2), 0.3 * m, 2.4 * m); } g.fillRect(X(x - 2.6), Z(z - 0.12), 0.24 * m * 6, 0.24 * m); }
    g.strokeStyle = 'rgba(245,245,240,.6)'; g.lineWidth = 0.12 * m; g.strokeRect(X(-9.5), Z(-6.3), 12.5 * m, 12.6 * m);
  }, { aniso: maxA });
  const rampMat = new THREE.MeshStandardMaterial({ map: ramp, roughness: 0.92, envMapIntensity: 0.6 }); ramp.repeat.set(16, 16);
  const rampMesh = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), rampMat); rampMesh.rotation.x = -Math.PI / 2; rampMesh.receiveShadow = true; scene.add(rampMesh);
  const mk = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ map: markings, transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 })); mk.rotation.x = -Math.PI / 2; mk.position.y = 0.002; mk.receiveShadow = true; scene.add(mk);
  // Where the airplane meets the ground: ambient occlusion under the fuselage and wings, dark contact patches where
  // the tires press on the ramp, and oil drips under the engine. Drawn into one decal over the parking spot.
  {
    const x0 = -9, x1 = 1.5, z0 = -6, z1 = 6, W = 1024, H = 1170, PX = W / (x1 - x0), X = (x) => (x - x0) * PX, Z = (z) => (z - z0) * PX;
    const blob = (g, x, z, rx, rz, a, rot = 0, soft = 0) => { g.save(); g.translate(X(x), Z(z)); g.rotate(rot); g.scale(rx * PX, rz * PX); const gr = g.createRadialGradient(0, 0, soft, 0, 0, 1);
      gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(0.45, `rgba(0,0,0,${a * 0.55})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); };
    const ao = canvasTex(W, H, (g) => {
      // under the fuselage: deepest below the cabin where the belly is lowest, fading toward the tail as it rises
      for (let i = 0; i <= 24; i++) { const t = i / 24, x = -0.6 - t * 7.0; blob(g, x, 0, 0.55 + 0.25 * Math.sin(t * Math.PI), 0.75 - 0.45 * t, 0.26 * (1 - t * 0.75)); }
      // a faint broad shade under each wing
      for (const side of [-1, 1]) for (let i = 0; i <= 8; i++) blob(g, -2.85, side * (0.8 + i * 0.6), 1.1, 0.75, 0.045);
      // tire contact patches: a tight dark core where rubber meets pavement inside a softer occlusion ring
      for (const [x, z, r] of [[-3.0, -1.265, 0.222], [-3.0, 1.265, 0.222], [-1.33, 0, 0.18]]) {
        blob(g, x, z, r * 1.8, r * 1.3, 0.5); blob(g, x, z, r * 0.75, r * 0.55, 0.72); blob(g, x, z, 0.075, 0.055, 0.85, 0, 0.4);
      }
      // wheel chocks
      for (const z of [-1.265, 1.265]) for (const dx of [-0.3, 0.3]) blob(g, -3.0 + dx, z, 0.13, 0.17, 0.4);
    }, { srgb: false });
    const aoMesh = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshBasicMaterial({ map: ao, transparent: true, fog: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
    aoMesh.rotation.x = -Math.PI / 2; aoMesh.position.set((x0 + x1) / 2, 0.003, (z0 + z1) / 2); aoMesh.renderOrder = 1; scene.add(aoMesh);
    // oil: an old, wide, faded stain and a few fresher drips with darker, slightly glossy centres
    const rr = rng(1172);
    const oil = canvasTex(512, 512, (g, w, h) => {
      g.clearRect(0, 0, w, h); const S = w / 2.4, cx = (x) => (x + 2.2) * S, cz = (z) => (z + 1.2) * S; // covers x -2.2..0.2, z -1.2..1.2
      const stain = (x, z, r, a) => { for (let i = 0; i < 26; i++) { const ang = rr() * 7, d = rr() * r * 0.55, rad = r * (0.25 + rr() * 0.45);
        const gr = g.createRadialGradient(cx(x) + Math.cos(ang) * d * S, cz(z) + Math.sin(ang) * d * S, 0, cx(x) + Math.cos(ang) * d * S, cz(z) + Math.sin(ang) * d * S, rad * S);
        gr.addColorStop(0, `rgba(22,17,11,${a})`); gr.addColorStop(0.7, `rgba(26,20,13,${a * 0.6})`); gr.addColorStop(1, 'rgba(30,24,16,0)'); g.fillStyle = gr; g.beginPath(); g.arc(cx(x) + Math.cos(ang) * d * S, cz(z) + Math.sin(ang) * d * S, rad * S, 0, 7); g.fill(); } };
      stain(-1.08, 0.02, 0.42, 0.06);
      stain(-1.24, 0.06, 0.14, 0.32); stain(-1.22, 0.04, 0.05, 0.5);
      stain(-0.92, -0.09, 0.08, 0.3); stain(-1.47, 0.15, 0.06, 0.28); stain(-0.7, 0.03, 0.05, 0.24); stain(-1.62, -0.05, 0.035, 0.2);
    });
    const oilMat = new THREE.MeshStandardMaterial({ map: oil, transparent: true, depthWrite: false, roughness: 0.38, envMapIntensity: 0.7, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    const oilMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), oilMat); oilMesh.rotation.x = -Math.PI / 2; oilMesh.position.set(-1.0, 0.004, 0); oilMesh.receiveShadow = true; oilMesh.renderOrder = 2; scene.add(oilMesh);
  }
  const grassTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#6B8A45'; g.fillRect(0, 0, w, h); for (let i = 0; i < 20000; i++) { const v = r(); g.fillStyle = v < 0.5 ? `rgba(40,70,25,${r() * 0.25})` : `rgba(190,200,120,${r() * 0.15})`; g.fillRect(r() * w, r() * h, 2, 3); } }, { repeat: true, aniso: maxA });
  grassTex.repeat.set(220, 220);
  const grass = new THREE.Mesh(new THREE.CircleGeometry(2200, 64), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1, envMapIntensity: 0.4 })); grass.rotation.x = -Math.PI / 2; grass.position.y = -0.01; grass.receiveShadow = true; scene.add(grass);

  // hangar row across the ramp and a distant tree line
  const hm = new THREE.MeshStandardMaterial({ color: '#C9CDD0', roughness: 0.55, metalness: 0.35 }), dm = new THREE.MeshStandardMaterial({ color: '#7D868C', roughness: 0.6, metalness: 0.3 });
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group(); g.position.set(-28 + i * 17, 0, 40);
    const body = new THREE.Mesh(new THREE.BoxGeometry(15, 6, 14), hm); body.position.y = 3; body.castShadow = body.receiveShadow = true; g.add(body);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 14, 32, 1, false, -0.6, 1.2), hm); roof.rotation.x = Math.PI / 2; roof.rotation.z = Math.PI / 2; roof.position.y = -1.3; roof.scale.set(1, 1, 0.83); g.add(roof);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(13, 5.2), dm); door.position.set(0, 2.6, -7.01); door.rotation.y = Math.PI; g.add(door);
    for (let k = 1; k < 6; k++) { const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 5.2), new THREE.MeshStandardMaterial({ color: '#5E666C' })); ln.position.set(-6.5 + k * 2.17, 2.6, -7.02); ln.rotation.y = Math.PI; g.add(ln); }
    scene.add(g);
  }
  const treeM = new THREE.MeshStandardMaterial({ color: '#4C6B3A', roughness: 1 }), trees = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), treeM, 520), mtx = new THREE.Matrix4();
  for (let i = 0; i < 520; i++) { const a = r() * Math.PI * 2, d = 240 + r() * 260, s = 5 + r() * 9; mtx.compose(new THREE.Vector3(Math.cos(a) * d, s * 0.6, Math.sin(a) * d), new THREE.Quaternion(), new THREE.Vector3(s * (0.8 + r() * 0.6), s * (0.9 + r() * 0.5), s * (0.8 + r() * 0.6))); trees.setMatrixAt(i, mtx); }
  scene.add(trees);
  const hillM = new THREE.MeshStandardMaterial({ color: '#7F9A86', roughness: 1 });
  for (let i = 0; i < 14; i++) { const a = r() * Math.PI * 2, d = 1300 + r() * 500; const h = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), hillM); h.scale.set(260 + r() * 300, 60 + r() * 90, 260 + r() * 300); h.position.set(Math.cos(a) * d, -10, Math.sin(a) * d); scene.add(h); }
  // windsock
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 6, 10), new THREE.MeshStandardMaterial({ color: '#D6D6D2', metalness: 0.5, roughness: 0.4 })); pole.position.set(22, 3, -26); pole.castShadow = true; scene.add(pole);
  const sock = new THREE.Group(); sock.position.set(22, 5.8, -26); scene.add(sock);
  for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.42 - i * 0.055, 0.38 - i * 0.055, 0.55, 18, 1, true), new THREE.MeshStandardMaterial({ color: i % 2 ? '#F4F4F0' : '#F06A1D', side: THREE.DoubleSide, roughness: 0.8 })); s.rotation.z = Math.PI / 2; s.position.x = 0.3 + i * 0.55; sock.add(s); }
  sock.rotation.y = 0.8; sock.rotation.z = -0.12;
  return { sun, sky, sock };
}
