// Fair-weather cumulus. Each cloud is a cluster of soft puffs with a flat, slightly shaded base.
// Clouds drift backward at the airplane's speed. A cloud that has passed far behind is moved far ahead, where the
// haze hides it, and fades in over several seconds, so nothing pops into view.
import * as THREE from 'three';
import { rng } from '../util.js';
import { SUN_DIR } from './sky.js';

function puffTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const r = rng(7);
  for (let i = 0; i < 16; i++) {
    const x = 64 + (r() - 0.5) * 34, y = 64 + (r() - 0.5) * 30, rad = 26 + r() * 30;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, 'rgba(255,255,255,0.85)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.85, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function buildClouds(heightAGL, speed) {
  const group = new THREE.Group(), tex = puffTexture(), r = rng(1172), list = [];
  const top = new THREE.Color(1.35, 1.35, 1.36), base = new THREE.Color(0.62, 0.66, 0.74);
  function makeCloud(width) {
    const g = new THREE.Group(), height = width * (0.42 + r() * 0.25), n = 14 + Math.floor(width / 40), mats = [];
    for (let i = 0; i < n; i++) {
      const rad = width * (0.13 + r() * 0.14), a = r() * Math.PI * 2, d = Math.sqrt(r());
      const x = Math.cos(a) * d * width * 0.42, z = Math.sin(a) * d * width * 0.3;
      const y = rad * 0.45 + r() * Math.max(1, height - rad) * (1 - d * 0.5);
      const m = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: true, color: base.clone().lerp(top, Math.min(1, y / height + 0.15)), rotation: r() * 6.28 });
      const s = new THREE.Sprite(m); s.position.set(x, y, z); s.scale.setScalar(rad * 2.3); g.add(s); mats.push(m);
    }
    // a darker, flatter base layer
    for (let i = 0; i < 4; i++) {
      const m = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: true, color: base, rotation: r() * 6.28 });
      const s = new THREE.Sprite(m); s.position.set((r() - 0.5) * width * 0.6, width * 0.05, (r() - 0.5) * width * 0.3); s.scale.set(width * 0.55, width * 0.2, 1); g.add(s); mats.push(m);
    }
    g.userData = { width, mats, fade: 1 };
    group.add(g); return g;
  }
  const place = (c, x, z, y, fadeIn) => { c.position.set(x, y, z); c.userData.fade = fadeIn ? 0 : 1; c.userData.fadeIn = fadeIn; };
  const sideZ = () => (r() < 0.5 ? -1 : 1) * (700 + r() * 13000);
  // the scattered field
  for (let i = 0; i < 30; i++) { const c = makeCloud(260 + r() * 700); place(c, -7000 + r() * 33000, sideZ(), -160 + r() * 650, false); list.push(c); }
  // two clouds placed so something is always passing close by in the first minute, one on each side
  const nearL = makeCloud(520); place(nearL, 900, -1500, -120, false); list.push(nearL);
  const nearR = makeCloud(460); place(nearR, 2600, 1900, -60, false); list.push(nearR);
  // the "hero" cloud: ahead and slightly left, it grows, slides to the edge of the windshield and passes beside the wing
  const hero = makeCloud(620); place(hero, 3300, -500, -150, false); hero.userData.hero = true; list.push(hero);
  let heroSide = -1;

  const sunOff = new THREE.Vector2(-SUN_DIR.x, -SUN_DIR.z).multiplyScalar(1 / SUN_DIR.y);
  function step(dt, shadowUniforms) {
    for (const c of list) {
      c.position.x -= speed * dt;
      const u = c.userData;
      if (u.hero && c.position.x < -2500) { heroSide = -heroSide; place(c, 13000 + r() * 2000, heroSide * (480 + r() * 120), -170 + r() * 60, true); }
      else if (!u.hero && c.position.x < -9000) place(c, 21000 + r() * 6000, sideZ(), -160 + r() * 650, true);
      if (u.fade < 1) { u.fade = Math.min(1, u.fade + dt / 12); }
      const o = u.fade * u.fade * (3 - 2 * u.fade);
      if (u.o !== o) { u.o = o; for (const m of u.mats) m.opacity = o; }
    }
    // shadows of the nearest clouds, cast along the sun line onto the ground
    const near = list.slice().sort((a, b) => Math.hypot(a.position.x, a.position.z) - Math.hypot(b.position.x, b.position.z)).slice(0, 24);
    near.forEach((c, i) => {
      const lift = heightAGL + c.position.y + c.userData.width * 0.2;
      shadowUniforms[i].set(c.position.x + sunOff.x * lift, c.position.z + sunOff.y * lift, c.userData.width * 0.62, 0.9 * (c.userData.o ?? 1));
    });
  }
  return { group, step, list, hero };
}
