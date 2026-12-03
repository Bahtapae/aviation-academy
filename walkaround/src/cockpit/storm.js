// A thunderstorm ahead of the airplane, for the questions that are about one. It is built once and stays hidden
// until a storm-tagged question asks for it. Then it fades in over a few seconds: a dark cumulonimbus tower about
// 33 km ahead and a little to the left, its anvil spreading toward you, a rain shaft beneath it, the sky ahead
// darkening, and lightning now and then. The sky behind stays clear. When a clear-weather question comes next it
// fades out again; clear() removes it at once (used on exit). Sound (only when the student has turned sound on):
// a faint crackle with each flash and a distant rumble a few seconds later.
import * as THREE from 'three';
import { rng } from '../util.js';

const CENTER = new THREE.Vector3(33000, 0, -2600);       // ~33 km (18 NM) ahead, ~5° left of the nose, clear of the compass
const BASE_Y = 950, TOP_Y = 7600, GROUND_Y = -610;          // y is relative to the cockpit eye; the ground is 610 m below

// cauliflower puffs: dense cores with fairly crisp edges, so the tower reads as solid cloud, not smoke
function puffs(seed, n, edge) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 70, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d * 0.85, rad = 26 + r() * 34;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(edge, 'rgba(255,255,255,0.92)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function soft(seed) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function rainTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'), r = rng(41);
  const fade = g.createLinearGradient(0, 0, 128, 0); fade.addColorStop(0, 'rgba(255,255,255,0)'); fade.addColorStop(0.25, 'rgba(255,255,255,0.75)'); fade.addColorStop(0.75, 'rgba(255,255,255,0.75)'); fade.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = fade; g.fillRect(0, 0, 128, 256);
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(0,0,0,${0.2 + r() * 0.35})`; g.fillRect(r() * 128, r() * 256, 1 + r() * 2.5, 40 + r() * 120); }
  const top = g.createLinearGradient(0, 0, 0, 256); top.addColorStop(0, 'rgba(0,0,0,0.35)'); top.addColorStop(0.15, 'rgba(0,0,0,0)'); top.addColorStop(0.85, 'rgba(0,0,0,0)'); top.addColorStop(1, 'rgba(0,0,0,0.55)');
  g.fillStyle = top; g.fillRect(0, 0, 128, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; return t;
}
function boltTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 512; const g = c.getContext('2d'), r = rng(9);
  const pts = [[64, 0]]; let x = 64;
  for (let y = 0; y < 512; y += 18 + r() * 26) { x = Math.max(14, Math.min(114, x + (r() - 0.5) * 34)); pts.push([x, y]); }
  pts.push([x, 512]);
  for (const [w, a] of [[10, 0.12], [5, 0.3], [2, 1]]) {
    g.strokeStyle = `rgba(235,240,255,${a})`; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); g.stroke();
  }
  g.strokeStyle = 'rgba(235,240,255,0.7)'; g.lineWidth = 1.5; g.beginPath(); const k = Math.floor(pts.length * 0.4); g.moveTo(...pts[k]); g.lineTo(pts[k][0] + 30, pts[k][1] + 70); g.lineTo(pts[k][0] + 22, pts[k][1] + 120); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function buildStorm({ skyUniforms, groundUniforms, reducedMotion = false } = {}) {
  const group = new THREE.Group(); group.visible = false; group.name = 'storm';
  const r = rng(2026), cauli = puffs(5, 26, 0.72), cauli2 = puffs(11, 20, 0.6), haze = soft(), parts = [];
  // glow: how strongly a part lights up in a lightning flash (the core and base most, the anvil and haze little)
  let glow = 0.2;
  const sprite = (tex, color, x, y, z, sx, sy, opacity = 1, rot = 0) => {
    const m = new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(color), transparent: true, depthWrite: false, fog: false, opacity: 0, rotation: rot });
    const s = new THREE.Sprite(m); s.position.set(CENTER.x + x, y, CENTER.z + z); s.scale.set(sx, sy, 1); group.add(s);
    parts.push({ m, base: m.color.clone(), alpha: opacity, glow: glow * (0.6 + 0.4 * Math.random()) }); return s;
  };
  const shade = (h, edge) => new THREE.Color('#4A535E').lerp(new THREE.Color('#B4BCC6'), Math.pow(h, 1.25)).lerp(new THREE.Color('#EEF1F5'), edge);
  // the storm wall: a dark, rain-hazed band low on the horizon in the storm's sector
  for (let i = 0; i < 11; i++) sprite(haze, '#3F4955', 4000 + r() * 4000, GROUND_Y + 420 + r() * 300, (i - 5) * 4200 + (r() - 0.5) * 1200, 11000, 2000, 0.85);
  glow = 0.45;
  // the tower: a solid core, then cauliflower turrets up its sides, brighter toward the top and on the sunlit left
  const H = TOP_Y - BASE_Y;
  for (let i = 0; i < 16; i++) { const h = i / 15; sprite(haze, shade(h * 0.8, 0), (r() - 0.5) * 1500, BASE_Y + 500 + h * (H - 1200), (r() - 0.5) * 1500, 7400 - 3200 * h, 2600, 1); }
  for (let i = 0; i < 96; i++) {
    const h = Math.pow(r(), 0.75), y = BASE_Y + 300 + h * (H - 700), half = 3600 - 1500 * h + Math.sin(h * 9 + 1) * 350;
    const u = r() * 2 - 1, z = Math.sign(u) * Math.pow(Math.abs(u), 0.6) * half, rad = 900 + r() * 1100 - 350 * h;
    const edge = z < 0 ? Math.max(0, 0.15 + 0.6 * h + (-z / half) * 0.2) : 0.1 * h;   // the sun is ahead and to the left
    const s = sprite(r() < 0.5 ? cauli : cauli2, shade(h, Math.min(1, edge)), (r() - 0.5) * 2400, y, z, rad * 2, rad * 1.85, 1, r() * 6);
    s.userData.tower = true;
  }
  glow = 0.12;
  // overshooting top
  for (let i = 0; i < 7; i++) sprite(cauli, '#EEF1F5', (r() - 0.5) * 1500, TOP_Y + 150 + r() * 600, -600 + (r() - 0.5) * 1600, 2000 + r() * 800, 1500, 1, r() * 6);
  // the anvil: a broad flat top spreading sideways and toward you on the winds aloft, bright above and grey below
  for (let i = 0; i < 34; i++) {
    const t = r(), x = 4000 - t * 15000, z = -1500 + (r() - 0.5) * (9000 + t * 20000);
    sprite(i % 4 ? haze : cauli2, i % 3 ? '#E2E6EB' : '#CDD3DA', x, TOP_Y - 250 + r() * 450, z, 6500 + r() * 5000, 800 + r() * 450, 0.95 - t * 0.35, (r() - 0.5) * 0.08);
  }
  for (let i = 0; i < 16; i++) { const t = r(); sprite(haze, '#717B88', 3000 - t * 13000, TOP_Y - 700 + r() * 150, -1500 + (r() - 0.5) * 20000, 8500, 500, 0.6 - t * 0.3); }
  glow = 0.6;
  // the flat, dark, rain-cooled base
  for (let i = 0; i < 18; i++) sprite(haze, '#2C343E', (r() - 0.5) * 5000, BASE_Y + 120 + r() * 300, (r() - 0.5) * 10000, 4500 + r() * 2500, 800 + r() * 400, 1);
  // the rain shaft under the core
  const rainTex = rainTexture(), rain = [];
  for (let i = 0; i < 4; i++) {
    const s = sprite(rainTex, '#8794A3', (i - 1.5) * 900, (GROUND_Y + BASE_Y + 250) / 2, (i - 1.5) * 1900, 3600 - Math.abs(i - 1.5) * 500, BASE_Y + 250 - GROUND_Y, 0.85 - Math.abs(i - 1.5) * 0.12);
    s.material.map = rainTex.clone(); s.material.map.needsUpdate = true; s.material.map.wrapT = THREE.RepeatWrapping; rain.push(s);
  }
  // lightning bolt (hidden until a strike)
  const bolt = new THREE.Sprite(new THREE.SpriteMaterial({ map: boltTexture(), transparent: true, depthWrite: false, fog: false, opacity: 0, blending: THREE.AdditiveBlending }));
  bolt.position.set(CENTER.x - 500, (GROUND_Y + BASE_Y) / 2, CENTER.z + 600); bolt.scale.set(1000, BASE_Y - GROUND_Y + 150, 1); group.add(bolt);

  for (const u of [skyUniforms, groundUniforms]) if (u) u.uStormDir.value.set(CENTER.x, 0, CENTER.z).normalize();

  let level = 0, target = 0, speed = 1 / 4.5, flash = 0, nextStrike = 4, strikes = [], audio = null;
  const FLASH = new THREE.Color('#F2F5FF');
  function setTarget(on, { fast = false } = {}) {
    target = on ? 1 : 0; speed = fast ? 1 / 1.2 : 1 / 4.5;
    if (on) { group.visible = true; nextStrike = Math.min(nextStrike, 3 + r() * 3); }
    if (!on && audio) audio.hush();
  }
  function clear() { target = level = 0; flash = 0; strikes = []; group.visible = false; apply(); if (audio) audio.hush(); }
  function apply() {
    const e = level * level * (3 - 2 * level);
    for (const p of parts) {
      p.m.opacity = p.alpha * e;
      if (flash > 0.01 || p.lit) { p.m.color.copy(p.base).lerp(FLASH, flash * p.glow * (reducedMotion ? 0.4 : 1)); p.lit = flash > 0.01 ? 1 : 0; }
    }
    if (skyUniforms) skyUniforms.uStorm.value = e;
    if (groundUniforms) groundUniforms.uStorm.value = e;
  }
  function step(dt) {
    if (level !== target) { level = target > level ? Math.min(target, level + dt * speed) : Math.max(target, level - dt * speed); if (level === 0 && target === 0) group.visible = false; }
    for (const s of rain) s.material.map.offset.y = (s.material.map.offset.y + dt * 0.35) % 1;
    // lightning: only once the storm is fully in view
    if (level > 0.85 && target === 1) {
      nextStrike -= dt;
      if (nextStrike <= 0) {
        const pulses = reducedMotion ? 1 : 1 + Math.floor(r() * 3);
        strikes = Array.from({ length: pulses }, (_, i) => ({ at: i * (0.09 + r() * 0.08), len: 0.07 + r() * 0.06 }));
        nextStrike = reducedMotion ? 9 + r() * 6 : 3.5 + r() * 5.5;
        bolt.position.x = CENTER.x - 500 + (r() - 0.5) * 2500; bolt.position.z = CENTER.z + (r() - 0.5) * 3500; bolt.material.rotation = (r() - 0.5) * 0.1;
        if (audio) audio.strike();
      }
    }
    let f = 0;
    strikes = strikes.filter((s) => { s.at -= dt; if (s.at <= 0) { f = 1; s.len -= dt; } return s.len > 0; });
    flash = f ? 1 : Math.max(0, flash - dt * 9);
    bolt.material.opacity = reducedMotion ? 0 : (f ? 0.95 : Math.max(0, bolt.material.opacity - dt * 14)) * level;
    apply();
  }
  return {
    group, step, setTarget, clear, center: CENTER,
    get level() { return level; }, get target() { return target; }, get flash() { return flash; },
    set audio(a) { audio = a; }, get audio() { return audio; },
  };
}

// Storm sound, built on the cockpit's audio context. Silent unless the student has turned sound on.
export class StormSound {
  constructor(drone) { this.drone = drone; this.timers = []; }
  get ctx() { return this.drone.on ? this.drone.ctx : null; }
  noise(c, seconds) {
    const len = Math.floor(c.sampleRate * seconds), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    let b = 0; for (let i = 0; i < len; i++) { b = (b + 0.04 * (Math.random() * 2 - 1)) / 1.04; d[i] = b * 6 + (Math.random() * 2 - 1) * 0.15; }
    const s = c.createBufferSource(); s.buffer = buf; return s;
  }
  strike() {
    const c = this.ctx; if (!c) return;
    if (!this.out) { this.out = c.createGain(); this.out.gain.value = 1; this.out.connect(c.destination); }
    this.out.gain.cancelScheduledValues(c.currentTime); this.out.gain.setValueAtTime(1, c.currentTime);
    // a faint crackle in the headset with the flash
    const k = this.noise(c, 0.3), hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1800;
    const kg = c.createGain(); kg.gain.setValueAtTime(0, c.currentTime); kg.gain.linearRampToValueAtTime(0.05, c.currentTime + 0.01); kg.gain.exponentialRampToValueAtTime(0.0005, c.currentTime + 0.28);
    k.connect(hp).connect(kg).connect(this.out); k.start();
    // a low rumble a few seconds later
    const delay = 2.5 + Math.random() * 2.5, t0 = c.currentTime + delay, n = this.noise(c, 5), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 110 + Math.random() * 60;
    const g = c.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.32, t0 + 0.5); g.gain.exponentialRampToValueAtTime(0.001, t0 + 4.6);
    n.connect(lp).connect(g).connect(this.out); n.start(t0); this.timers.push(n, k);
  }
  hush() {
    const c = this.drone.ctx; if (!c || !this.out) return;
    this.out.gain.cancelScheduledValues(c.currentTime); this.out.gain.setTargetAtTime(0, c.currentTime, 0.15);
    for (const s of this.timers) { try { s.stop(c.currentTime + 0.5); } catch { /* already stopped */ } }
    this.timers = [];
  }
}
