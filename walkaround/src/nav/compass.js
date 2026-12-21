// Section 9, Part 2: the magnetic compass in the 3D cockpit of N172AV (the site's Cessna model, its Magnetic_Compass
// and Magnetic_Compass_Card parts), and what it does wrong. A small simulation:
//  - the card hangs on a pivot and tilts with the airplane, so in a bank, and when the airplane speeds up or slows down,
//    the down-pointing part of the earth's field pulls it round: the northerly and southerly turning errors and the
//    acceleration error (PHAK 8-26: "ANDS", accelerate north, decelerate south, on easterly and westerly headings);
//  - the card swings past and back as it settles (oscillation error, PHAK 8-27);
//  - the airplane's own magnetism adds the deviation of its card (FICTIONAL values, navmath.js DEVCARD).
// The heading indicator beside it shows the real heading, so the student can compare. The field's dip angle is a
// simulation value for the region's latitude, not a published figure.
import * as THREE from 'three';
import { esc } from '../airspace/ui-common.js';
import { DEVCARD, devAt, sdiff, norm360, d3 } from './navmath.js';

const D2R = Math.PI / 180, G = 9.81;
export const DIP = 68;                                               // degrees, the simulation's dip angle (about right for 45°N)

// the reading of a card that hangs level in the airplane's frame (bank phi, card pitch theta), magnetic heading psi
export function cardReading(psi, phi, theta, dip = DIP) {
  const H = 1, Z = Math.tan(dip * D2R), p = psi * D2R, th = theta * D2R, f = phi * D2R;
  const x1 = H * Math.cos(p), y1 = -H * Math.sin(p), z1 = Z;
  const x2 = x1 * Math.cos(th) - z1 * Math.sin(th), z2 = x1 * Math.sin(th) + z1 * Math.cos(th);
  const y3 = y1 * Math.cos(f) + z2 * Math.sin(f);
  return norm360(Math.atan2(-y3, x2) / D2R);
}

export function createCompassSim({ dip = DIP, tasKt = 110, devOn = true } = {}) {
  const s = { hdg: 90, bank: 0, bankT: 0, accel: 0, accelT: 0, card: 90, rate: 0, t: 0, devOn, auto: null };
  const V = tasKt * 0.5144;
  function step(dt) {
    dt = Math.min(dt, 0.05); s.t += dt;
    // roll toward the target bank (10°/s) and turn at the rate that bank gives (a 17° bank is about 3°/s)
    s.bank += Math.max(-10 * dt, Math.min(10 * dt, s.bankT - s.bank));
    s.hdg = norm360(s.hdg + (G * Math.tan(s.bank * D2R) / V) / D2R * dt);
    if (s.auto) s.auto(s, dt);
    s.accel += (s.accelT - s.accel) * Math.min(1, dt * 3);
    // where the card wants to be, then the card itself: a damped swing toward it
    const theta = -Math.atan(s.accel / G) / D2R, ind = cardReading(s.hdg, s.bank, theta, dip);
    const target = norm360(ind + (s.devOn ? devAt(ind) : 0));
    const w = 2.4, z = 0.42, e = sdiff(target, s.card);
    s.rate += (w * w * e - 2 * z * w * s.rate) * dt; s.card = norm360(s.card + s.rate * dt);
    return s;
  }
  return { s, step,
    turn(dir) { s.bankT = dir === 'left' ? -17 : dir === 'right' ? 17 : 0; },
    speed(k) { s.accelT = k === 'up' ? 1.1 : k === 'down' ? -1.1 : 0; if (k) setTimeout(() => { if (s.accelT === (k === 'up' ? 1.1 : -1.1)) s.accelT = 0; }, 4000); },
    set(h) { s.hdg = norm360(h); s.bank = s.bankT = 0; s.accel = s.accelT = 0; s.card = norm360(h + (s.devOn ? devAt(h) : 0)); s.rate = 0; s.auto = null; },
    // turn to a heading and roll out when the HEADING INDICATOR shows it (the real heading)
    turnTo(h, dir) { const want = norm360(h); s.bankT = dir === 'left' ? -17 : 17; s.auto = (q) => { if (Math.abs(sdiff(want, q.hdg)) < 1.6) { q.hdg = want; q.bankT = 0; q.auto = null; } }; },
  };
}

// ---------------------------------------------------------------- the panel: the 3D cockpit view, the reading, the card, the controls
export function createCompassPanel(host, { base = 'models/', onClose, live } = {}) {
  const sim = createCompassSim();
  host.innerHTML = `<div class="cp-head"><span class="chip">Cockpit</span><b>The magnetic compass</b><button type="button" class="ghost small" data-cp="close" aria-label="Close the cockpit view">×</button></div>
    <div class="cp-view"><canvas class="cp-c" aria-hidden="true"></canvas><div class="cp-fb" hidden></div><span class="cp-note">N172AV · deviation card FICTIONAL</span></div>
    <div class="cp-read" aria-live="off"><div><span>Compass reads</span><b data-cp-ind>---</b><span class="unit u-c">C</span></div><div><span>Heading indicator</span><b data-cp-hdg>---</b><span class="unit u-m">M</span></div><div><span>Bank</span><b data-cp-bank>0°</b></div></div>
    <svg class="cp-tape" viewBox="0 0 320 46" aria-hidden="true"></svg>
    <div class="cp-ctl" role="group" aria-label="Fly the airplane">
      <button type="button" data-cp="left">◀ Turn left</button><button type="button" data-cp="level">Level</button><button type="button" data-cp="right">Turn right ▶</button>
      <button type="button" data-cp="up">Speed up</button><button type="button" data-cp="down">Slow down</button></div>
    <div class="cp-ctl small" role="group" aria-label="Start on a heading"><span>Start on</span>${[0, 90, 180, 270].map((h) => `<button type="button" data-cp-set="${h}">${['North', 'East', 'South', 'West'][h / 90]}</button>`).join('')}</div>
    <table class="devcard"><caption>Deviation card, N172AV <span>(fictional)</span></caption><tbody>
      <tr><th scope="row">For (M)</th>${DEVCARD.for.slice(0, 6).map((f) => `<td>${['N', '', '', 'E', '', ''][f / 30] || f}</td>`).join('')}</tr>
      <tr><th scope="row">Steer (C)</th>${DEVCARD.steer.slice(0, 6).map((v) => `<td>${v}</td>`).join('')}</tr>
      <tr><th scope="row">For (M)</th>${DEVCARD.for.slice(6).map((f) => `<td>${['S', '', '', 'W', '', ''][(f - 180) / 30] || f}</td>`).join('')}</tr>
      <tr><th scope="row">Steer (C)</th>${DEVCARD.steer.slice(6).map((v) => `<td>${v}</td>`).join('')}</tr></tbody></table>`;
  const $ = (q) => host.querySelector(q), canvas = $('.cp-c'), tape = $('.cp-tape');
  let renderer = null, scene, camera, np = null, sky, raf = 0, last = 0, alive = true, ok3d = false;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // the tape: the compass card as you see it through the window of the compass, magnified
  function drawTape(v) {
    let h = '<rect x="0" y="0" width="320" height="46" rx="8" fill="#0d1620"/>';
    for (let d = Math.floor(v - 40); d <= v + 40; d++) {
      const x = 160 + (d - v) * 4, n = norm360(d);
      if (n % 5 === 0) h += `<line x1="${x.toFixed(1)}" y1="${n % 10 === 0 ? 4 : 4}" x2="${x.toFixed(1)}" y2="${n % 10 === 0 ? 16 : 11}" stroke="#e8eef3" stroke-width="${n % 10 === 0 ? 1.6 : 1}"/>`;
      if (n % 30 === 0) h += `<text x="${x.toFixed(1)}" y="36" text-anchor="middle" fill="#fff" font-family="IBM Plex Mono,monospace" font-size="15" font-weight="700">${({ 0: 'N', 90: 'E', 180: 'S', 270: 'W' })[n] ?? String(n / 10)}</text>`;
    }
    h += '<line x1="160" y1="0" x2="160" y2="46" stroke="#FF6B2C" stroke-width="2.4"/><rect x="0" y="0" width="320" height="46" rx="8" fill="none" stroke="rgba(255,255,255,.18)"/>';
    tape.innerHTML = h;
  }
  function readouts() {
    const s = sim.s; $('[data-cp-ind]').textContent = d3(s.card); $('[data-cp-hdg]').textContent = d3(s.hdg); $('[data-cp-bank]').textContent = `${Math.round(Math.abs(s.bank))}°${Math.abs(s.bank) > 0.5 ? (s.bank > 0 ? ' R' : ' L') : ''}`;
    drawTape(s.card);
  }
  // ---- the 3D cockpit (optional: without WebGL the tape and the numbers carry it)
  async function start3d() {
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.outputColorSpace = THREE.SRGBColorSpace;
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(22, 1, 0.02, 400);
      scene.add(new THREE.HemisphereLight('#dfeefe', '#4b4436', 1.6)); const sun = new THREE.DirectionalLight('#fff6e6', 1.8); sun.position.set(-3, 6, 2); scene.add(sun);
      // the world outside: a sky above, the land below, turning and banking around the airplane
      const c = document.createElement('canvas'); c.width = 64; c.height = 512; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 512);
      gr.addColorStop(0, '#2f6eb3'); gr.addColorStop(0.47, '#bcd8ef'); gr.addColorStop(0.5, '#e8eef0'); gr.addColorStop(0.505, '#7d8f5e'); gr.addColorStop(0.62, '#5f7246'); gr.addColorStop(1, '#3d4a2f'); g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
      for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(255,255,255,${0.15 + Math.random() * 0.2})`; g.fillRect(Math.random() * 64, 190 + Math.random() * 50, 6 + Math.random() * 10, 2); }
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping;
      sky = new THREE.Mesh(new THREE.SphereGeometry(200, 48, 24), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, depthWrite: false }));
      scene.add(sky);
      const { loadPlane2, npWorld } = await import('../plane2.js');
      np = await loadPlane2({ base });
      if (!alive) return;
      scene.add(np.group);
      // the compass card follows the simulation; the heading indicator follows the real heading
      np.override('Magnetic_Compass_Card', [{ path: 'rotation_euler', i: 2, f: () => sim.s.card * D2R }]);
      np.override('Heading_Indicator_Card', [{ path: 'rotation_euler', i: 1, f: () => sim.s.hdg * D2R }]);
      const eye = npWorld(2.42, 1.80, -0.14), at = npWorld(2.03, 1.85, -0.01);
      camera.position.copy(eye); camera.lookAt(at); sky.position.copy(eye);
      ok3d = true; resize(); host.classList.add('cp-3d');
    } catch (e) {
      ok3d = false; host.classList.add('cp-no3d'); $('.cp-fb').hidden = false; $('.cp-fb').textContent = 'The 3D cockpit can’t be drawn here. The tape below shows the compass card.';
    }
  }
  function resize() { if (!renderer) return; const r = canvas.getBoundingClientRect(); if (!r.width) return; renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); }
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null; ro?.observe(canvas);
  function frame(now) {
    raf = 0; if (!alive) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60; last = now;
    // the simulation runs 1.5 times faster than real, so a half turn takes about 40 s
    for (let i = 0; i < 3; i++) sim.step(dt / 2);
    if (ok3d) {
      np.wake(); np.step(dt, now / 1000);
      // the outside turns opposite the heading and banks opposite the bank
      sky.rotation.set(0, 0, 0); sky.rotateX(-sim.s.bank * D2R); sky.rotateY(sim.s.hdg * D2R);
      renderer.render(scene, camera);
    }
    readouts();
    raf = requestAnimationFrame(frame);
  }
  host.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const a = b.dataset.cp, set = b.dataset.cpSet;
    if (set != null) { sim.set(+set); if (live) live.textContent = `Flying straight and level, heading ${d3(+set)}. The compass reads ${d3(sim.s.card)}.`; return; }
    if (a === 'close') { onClose?.(); return; }
    if (a === 'left' || a === 'right') sim.turn(a); if (a === 'level') sim.turn(null);
    if (a === 'up' || a === 'down') sim.speed(a);
    if (live) live.textContent = ({ left: 'Turning left.', right: 'Turning right.', level: 'Wings level.', up: 'Speeding up.', down: 'Slowing down.' })[a] || '';
  });
  drawTape(sim.s.card); readouts();
  start3d();
  if (!raf) raf = requestAnimationFrame(frame);
  return {
    sim, get ok3d() { return ok3d; },
    state: () => ({ hdg: sim.s.hdg, card: sim.s.card, bank: sim.s.bank, accel: sim.s.accel, ok3d }),
    dispose() { alive = false; cancelAnimationFrame(raf); ro?.disconnect(); try { renderer?.dispose(); renderer?.forceContextLoss?.(); } catch { /* gone */ } host.innerHTML = ''; host.classList.remove('cp-3d', 'cp-no3d'); },
    reduced,
  };
}
