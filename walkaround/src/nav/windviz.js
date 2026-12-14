// Section 9, 3D: "See the wind", and course, heading and track drawn on the airplane.
// The air mass drifts across the land as faint streaks and moving cloud shadows. When a step flies the airplane, three
// lines come off it whenever they differ: the course (the line on the chart, dashed white), the heading (where the nose
// points, pink) and the track (where it really goes over the ground, green), with the angle between heading and track
// labelled. Time runs 60 times faster than real: one second on screen is one minute of flight.
// Directions in °T are turned into the scene's grid with the meridian's lean (navgeo.js), heights stretched VEX times.
import * as THREE from 'three';
import { ftToUnits } from '../airspace/geo.js';
import { lineMat, makeLine, setLinePoints } from '../airspace/scene3d-mat.js';
import { meridianLean, norm360 } from './navgeo.js';
import { drift, d3, sdiff } from './navmath.js';

const U = (ft) => ftToUnits(ft);
const D2R = Math.PI / 180;
const RATE = 60;                                                   // simulated seconds per real second
const AMBER = '#FFB347', GREEN = '#66D69B', WHITE = '#EAF2F8';     // heading amber (the route line in 3D is magenta)

export function createWindViz(S, { onState, clockEl } = {}) {
  const T = S.terrain, scene = S.scene, root = new THREE.Group(); root.name = 'nav-wind'; scene.add(root);
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const st = { see: false, wind: null, flight: null, raf: 0, last: 0, center: [-13.5, 1.5] };

  // ---------------------------------------------------------------- the air: streaks that drift with the wind
  const N = 650, R = 24, streak = 0.55;
  const seeds = Array.from({ length: N }, () => ({ x: (Math.random() * 2 - 1) * R, y: (Math.random() * 2 - 1) * R, ft: 2600 + Math.random() * 7400, ph: Math.random() }));
  const sPos = new Float32Array(N * 6), sCol = new Float32Array(N * 6);
  const sGeo = new THREE.BufferGeometry(); sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3)); sGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
  const streaks = new THREE.LineSegments(sGeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false }));
  streaks.frustumCulled = false; streaks.visible = false; root.add(streaks);
  // ---------------------------------------------------------------- cloud shadows on the land, and the clouds that make them
  const shTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const puffTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); for (let i = 0; i < 9; i++) { const x = 30 + Math.random() * 68, y = 44 + Math.random() * 40, r = 20 + Math.random() * 22, gr = g.createRadialGradient(x, y, 2, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } return new THREE.CanvasTexture(c); })();
  const K = 7, SEG = 14, shadows = [];
  for (let i = 0; i < K; i++) {
    const r = 1.6 + Math.random() * 1.4, geo = new THREE.PlaneGeometry(2 * r, 2 * r, SEG, SEG); geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: shTex, transparent: true, opacity: 0.32, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    m.renderOrder = 2; m.visible = false; root.add(m);
    const puff = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, opacity: 0.85, depthWrite: false })); puff.scale.set(r * 2.6, r * 1.3, 1); puff.visible = false; root.add(puff);
    shadows.push({ m, puff, r, x: (Math.random() * 2 - 1) * R, y: (Math.random() * 2 - 1) * R, base: geo.attributes.position.array.slice() });
  }
  function placeShadow(s) {
    const cx = st.center[0] + s.x, cy = st.center[1] + s.y, a = s.m.geometry.attributes.position, b = s.base;
    for (let i = 0; i < a.count; i++) { const x = cx + b[i * 3], y = cy - b[i * 3 + 2]; a.array[i * 3] = x; a.array[i * 3 + 1] = U(T.ft(x, y)) + 0.02; a.array[i * 3 + 2] = -y; }
    a.needsUpdate = true; s.m.geometry.computeBoundingSphere();
    s.puff.position.set(cx + 0.9, U(8200), -(cy - 0.7));
  }
  function placeStreaks(dt) {
    const w = st.wind, to = w ? (w.dir + 180) * D2R : 0, lean = meridianLean(st.center[0], st.center[1]) * D2R;
    const vx = w ? Math.sin(to + lean) * w.spd / 3600 * RATE : 0, vy = w ? Math.cos(to + lean) * w.spd / 3600 * RATE : 0;
    const ux = w ? Math.sin(to + lean) : 0, uy = w ? Math.cos(to + lean) : 0, L = streak * (w ? Math.min(1.6, 0.5 + w.spd / 30) : 0);
    for (let i = 0; i < N; i++) {
      const p = seeds[i]; p.x += vx * dt; p.y += vy * dt;
      if (p.x > R) p.x -= 2 * R; if (p.x < -R) p.x += 2 * R; if (p.y > R) p.y -= 2 * R; if (p.y < -R) p.y += 2 * R;
      const x = st.center[0] + p.x, y = st.center[1] + p.y, h = U(Math.max(p.ft, T.ft(x, y) + 700));
      sPos.set([x - ux * L, h, -(y - uy * L), x, h, -y], i * 6);
      const edge = Math.min(1, (R - Math.abs(p.x)) / 4, (R - Math.abs(p.y)) / 4), c = 0.55 + 0.45 * edge;
      sCol.set([0.2 * c, 0.3 * c, 0.4 * c, 0.85 * c, 0.93 * c, c], i * 6);
    }
    sGeo.attributes.position.needsUpdate = true; sGeo.attributes.color.needsUpdate = true;
    for (const s of shadows) {
      s.x += vx * dt; s.y += vy * dt;
      if (s.x > R) s.x -= 2 * R; if (s.x < -R) s.x += 2 * R; if (s.y > R) s.y -= 2 * R; if (s.y < -R) s.y += 2 * R;
      placeShadow(s);
    }
  }

  // ---------------------------------------------------------------- course, heading and track
  const mats = { course: lineMat({ color: WHITE, width: 2.2, opacity: 0.85, dashed: true, dash: 0.7, gap: 0.45 }), heading: lineMat({ color: AMBER, width: 3.4, opacity: 0.95 }), track: lineMat({ color: GREEN, width: 3.4, opacity: 0.95 }), arc: lineMat({ color: '#FFE08A', width: 2.4, opacity: 0.95 }) };
  const lines = {}; for (const k of ['course', 'heading', 'track', 'arc']) { lines[k] = makeLine([[0, 0, 0], [0, 0.01, 0]], mats[k]); lines[k].visible = false; lines[k].renderOrder = 6; root.add(lines[k]); }
  const tags = {};
  const tag = (k, text, at, color) => { if (!S.addTag) return; if (!tags[k]) tags[k] = S.addTag({ text, kind: 'alt', color, at, prio: 12, align: 'right' }); tags[k].d.textContent = text; tags[k].at = at; tags[k].show = true; };
  // the arc between heading and track: small when the camera is close on the airplane, bigger for the whole leg
  const arcR = (f) => (f.frame && (f.frame.dist ?? 12) < 20 ? 1.1 : Math.max(2.4, f.len * 0.12));
  const hideTags = () => { for (const k in tags) tags[k].show = false; };
  const grid = (deg, at) => norm360(deg + meridianLean(at[0], at[1]));   // a true direction at a point, in the scene's grid
  const ahead = (at, deg, nm) => [at[0] + Math.sin(grid(deg, at) * D2R) * nm, at[1] + Math.cos(grid(deg, at) * D2R) * nm];
  const P3 = (p, ft) => [p[0], U(ft), -p[1]];

  function drawFlight() {
    const f = st.flight; if (!f) { for (const k in lines) lines[k].visible = false; hideTags(); if (clockEl) clockEl.hidden = true; return; }
    const pos = f.pos, ft = f.alt;
    const courseEnd = ahead(f.start, f.tc, f.len), trackEnd = ahead(f.start, f.track, f.len);
    const differ = Math.abs(sdiff(f.hdg, f.track)) > 0.6, offCourse = Math.abs(sdiff(f.track, f.tc)) > 0.6;
    setLinePoints(lines.course, [P3(f.start, ft), P3(courseEnd, ft)]); lines.course.visible = f.showCourse !== false;
    setLinePoints(lines.track, [P3(f.start, ft), P3(trackEnd, ft)]); lines.track.visible = (differ || offCourse) && !f.hideTrack;
    const hEnd = ahead(pos, f.hdg, Math.max(5, f.len * 0.28));
    setLinePoints(lines.heading, [P3(pos, ft), P3(hEnd, ft)]); lines.heading.visible = differ;
    // the angle between heading and track, drawn as an arc just ahead of the airplane
    if (differ && !f.hideTrack) {
      const r = arcR(f), a0 = grid(f.track, pos), a1 = grid(f.hdg, pos), da = sdiff(a1, a0), pts = [];
      for (let i = 0; i <= 16; i++) { const a = (a0 + da * i / 16) * D2R; pts.push(P3([pos[0] + Math.sin(a) * r, pos[1] + Math.cos(a) * r], ft)); }
      setLinePoints(lines.arc, pts); lines.arc.visible = true;
    } else lines.arc.visible = false;
    tag('heading', `Heading ${d3(f.hdgShown ?? f.hdg)}°T`, () => [...hEnd, ft], AMBER); tags.heading && (tags.heading.show = differ && !f.quiet);
    tag('track', `Track ${d3(f.track)}°T`, () => [...ahead(f.start, f.track, f.len * 0.97), ft], GREEN); tags.track && (tags.track.show = (differ || offCourse) && !f.hideTrack && !f.quiet);
    tag('course', `Course ${d3(f.tc)}°T`, () => [...ahead(f.start, f.tc, f.len * 0.99), ft + 900], WHITE); tags.course && (tags.course.show = f.showCourse !== false && (differ || offCourse));
    const ang = Math.round(Math.abs(sdiff(f.hdg, f.track)));
    tag('angle', f.corrected ? `Wind correction ${ang}° ${sdiff(f.hdg, f.track) > 0 ? 'right' : 'left'}` : `Drift ${ang}° ${sdiff(f.track, f.hdg) > 0 ? 'right' : 'left'}`, () => { const r = arcR(f), a = (grid(f.hdg, pos) + sdiff(grid(f.track, pos), grid(f.hdg, pos)) / 2) * D2R; return [pos[0] + Math.sin(a) * r * 1.15, pos[1] + Math.cos(a) * r * 1.15, ft + 600]; }, '#FFE08A');
    tags.angle && (tags.angle.show = differ && !f.hideTrack && !f.quiet);
    // the clock: minutes flown and miles over the ground (one second on screen is one minute)
    // the clock: a card in the corner of the 3D view (a tag over the airplane hid behind its altitude label)
    if (f.clock && clockEl) { const m = f.t * 60, nm = Math.min(f.len, f.gs * f.t); clockEl.hidden = false; clockEl.innerHTML = `<b>${Math.floor(m)}:${String(Math.floor((m % 1) * 60)).padStart(2, '0')}</b> min flown<span>${nm.toFixed(1)} of ${f.len.toFixed(1)} NM · ${Math.round(f.gs)} kt GS</span>`; }
    else if (clockEl) clockEl.hidden = true;
    S.setPlane({ x: pos[0], y: pos[1], alt: ft, hdg: grid(f.hdg, pos) }, { animate: false });
  }

  // ---------------------------------------------------------------- the loop: only while something moves
  function loop(now) {
    st.raf = 0; const dt = st.last ? Math.min(0.1, (now - st.last) / 1000) : 1 / 60; st.last = now;
    let more = false;
    if (st.see && st.wind) { placeStreaks(dt); more = true; }
    const f = st.flight;
    if (f && f.moving) {
      f.t += dt * RATE / 3600;                                         // hours flown
      const nm = Math.min(f.len, f.gs * f.t), a = grid(f.track, f.start) * D2R;
      f.pos = [f.start[0] + Math.sin(a) * nm, f.start[1] + Math.cos(a) * nm];
      if (nm >= f.len - 1e-6) { f.moving = false; f.done = true; f.onEnd?.(); onState?.(state()); }
      drawFlight(); more = true;
    }
    S.kick?.();
    if (more) st.raf = requestAnimationFrame(loop); else st.last = 0;
  }
  const wake = () => { if (!st.raf) { st.last = 0; st.raf = requestAnimationFrame(loop); } };

  // ---------------------------------------------------------------- the page's calls
  function setWind(w) { st.wind = w ? { dir: w.dir, spd: w.spd } : null; if (st.see) { if (!st.wind) see(false); else { placeStreaks(0); wake(); } } }
  function see(on) {
    st.see = !!on && !!st.wind; streaks.visible = st.see; for (const s of shadows) { s.m.visible = s.puff.visible = st.see; if (st.see) placeShadow(s); }
    if (st.see) { placeStreaks(0); if (!reduced()) wake(); }
    S.kick?.(); onState?.(state());
  }
  // fly: { start:[x,y], tc, hdg, tas, wind, alt, len (NM along the track), corrected, showCourse, animate, onEnd }
  function fly(o) {
    const w = o.wind || { dir: 0, spd: 0 }, d = drift(o.hdg, o.tas, w);
    st.flight = { ...o, track: o.track ?? d.track, gs: o.gs ?? d.gs, t: 0, pos: o.start.slice(), moving: true, done: false };   // o.gs: the lesson's own rounded groundspeed, so the clock agrees with it
    if (o.frame) { const f0 = st.flight, a = grid(f0.track, f0.start) * D2R, half = o.len / 2; aim({ ...f0, pos: [f0.start[0] + Math.sin(a) * half, f0.start[1] + Math.cos(a) * half] }, o.frame, o.animate); }
    st.center = o.center || [o.start[0] + Math.sin(grid(d.track, o.start) * D2R) * o.len / 2, o.start[1] + Math.cos(grid(d.track, o.start) * D2R) * o.len / 2];
    if (o.wind) setWind(o.wind);
    if (o.animate === false || reduced()) { const f = st.flight; f.t = o.len / f.gs; const a = grid(f.track, f.start) * D2R; f.pos = [f.start[0] + Math.sin(a) * o.len, f.start[1] + Math.cos(a) * o.len]; f.moving = false; f.done = true; drawFlight(); S.kick?.(); o.onEnd?.(); onState?.(state()); return; }
    drawFlight(); wake(); onState?.(state());
  }
  // the camera on the airplane: frame { az (or 'behind': az from the track), el, dist, ahead: NM ahead of it }
  function aim(f, frame, animate) {
    if (!frame || !S.setView) return;
    const ahead = frame.ahead || 0, a = grid(f.track, f.pos) * D2R, t = [f.pos[0] + Math.sin(a) * ahead, f.pos[1] + Math.cos(a) * ahead];
    const az = frame.az != null ? frame.az : norm360(grid(f.track, f.pos) + 180 + (frame.off || 0));
    S.setView({ target: [t[0], t[1], f.alt], az, el: frame.el ?? 50, dist: frame.dist ?? 12 }, { animate: animate !== false && !reduced() });
  }
  // hold: the airplane still, part way along, heading and track drawn (the wind triangle step drags the wind)
  function hold(o) {
    const w = o.wind || { dir: 0, spd: 0 }, d = drift(o.hdg, o.tas, w);
    st.flight = { ...o, track: o.track ?? d.track, gs: d.gs, t: 0, moving: false, done: false };
    const f = st.flight, along = (o.at ?? 0.45) * o.len, a = grid(f.track, f.start) * D2R; f.pos = [f.start[0] + Math.sin(a) * along, f.start[1] + Math.cos(a) * along];
    if (o.wind) setWind(o.wind);
    drawFlight(); aim(f, o.frame, o.animate); S.kick?.(); onState?.(state());
  }
  function stop() { st.flight = null; drawFlight(); S.setPlane(null, { animate: false }); S.kick?.(); onState?.(state()); }
  const state = () => ({ see: st.see, wind: st.wind, flight: st.flight ? { tc: st.flight.tc, hdg: st.flight.hdg, track: st.flight.track, gs: st.flight.gs, moving: st.flight.moving, done: st.flight.done, pos: st.flight.pos.slice(), start: st.flight.start.slice(), len: st.flight.len } : null, streaks: streaks.visible, shadows: shadows.filter((s) => s.m.visible).length });
  return { setWind, see, fly, hold, stop, state, get seeing() { return st.see; } };
}
