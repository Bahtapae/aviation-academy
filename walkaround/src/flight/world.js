// Everything outside the airplane for a guided flight: sky, land, 3D scenery, clouds, the airports of the flight
// plan, and whatever the lesson's scene asks for (traffic at the home field, a line of storms on the route).
// The world stays put and the airplane's camera moves through it, so the taxiways, runways and landmarks are real
// places the flight comes back to. All motion here is a function of the flight clock: when the clock is held,
// the world holds with it.
import * as THREE from 'three';
import { buildSky, HAZE, SUN_DIR } from '../cockpit/sky.js';
import { buildGround } from '../cockpit/ground.js';
import { buildScenery } from '../cockpit/scenery.js';
import { buildClouds } from '../cockpit/clouds.js';
import { buildStorm } from '../cockpit/storm.js';
import { toLand } from '../cockpit/layout.js';
import { buildAirport, buildTraffic } from './airport.js';

const D = Math.PI / 180, KT = 0.514444, LAND_OFF = [-2395, 1792], CLOUD_BASE = 760;
// a clear morning: a deep blue overhead, a clean pale horizon, and enough haze in the distance to give the land depth
export const MORNING = { haze: '#BFDCF5', mid: '#5A9FE8', zen: '#1450B2', fog: 4.8e-5, gain: 1.2, cirrus: 0.55 };

// Distant ridges: two rings of low hills far beyond the fields, each a little paler than the one in front, so the
// land has depth out to the horizon. They keep their distance from the camera (at 18 and 30 km nothing would be seen
// to move anyway). open: a bearing left flat, where the plain runs on under the weather the lesson puts there.
function buildHills({ radius, height, seed, top, base, open = null, gap = 0.6 }) {
  const N = 360, pos = [], col = [], idx = [], cTop = new THREE.Color(top), cBase = new THREE.Color(base);
  let r = seed; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  const waves = [2, 3, 5, 7, 11, 17, 29].map((k) => [k, 1 / Math.pow(k, 0.75), rnd() * 6.283]);
  const norm = waves.reduce((a, w) => a + w[1], 0);
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2; let h = 0; for (const [k, amp, ph] of waves) h += amp * Math.sin(k * a + ph);
    h = Math.pow(Math.max(0, 0.5 + 0.5 * (h / norm) * 1.9), 1.6);
    if (open !== null) { let d = Math.abs(a - open) % (Math.PI * 2); if (d > Math.PI) d = Math.PI * 2 - d; h *= Math.min(1, Math.max(0, (d - gap * 0.55) / (gap * 0.6))); }
    const x = Math.cos(a) * radius, z = Math.sin(a) * radius;
    pos.push(x, -60, z, x, 14 + h * height, z); col.push(cBase.r, cBase.g, cBase.b, cTop.r, cTop.g, cTop.b);
    if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide })); m.frustumCulled = false; m.renderOrder = -8; return m;
}

export function buildFlightWorld({ flight, scene: lessonScene = {}, reducedMotion = false }) {
  const outside = new THREE.Scene(); outside.fog = new THREE.FogExp2(MORNING.haze, MORNING.fog);
  const sky = buildSky(MORNING); outside.add(sky);
  const ground = buildGround(0, LAND_OFF, { clearings: flight.clearings }); ground.mesh.renderOrder = -6; outside.add(ground.mesh);
  const scenery = buildScenery(0, { clearings: flight.clearings.map(([x, z, r]) => [...toLand(x + LAND_OFF[0], z + LAND_OFF[1]), r + 40]) }); outside.add(scenery.group);
  // fair-weather cumulus, fixed in the world, bases about 2,500 ft above the fields
  const clouds = buildClouds(CLOUD_BASE, 0); clouds.group.position.y = CLOUD_BASE; outside.add(clouds.group);
  const hemi = new THREE.HemisphereLight('#D6E8FF', '#8C9A62', 1.0); outside.add(hemi);
  const sun = new THREE.DirectionalLight('#FFF3DF', 2.8); sun.position.copy(SUN_DIR).multiplyScalar(1000); outside.add(sun);

  // airports
  const yawOf = (hdg) => -(hdg - flight.plan.axis) * D;
  for (const ap of flight.airports) { const g = buildAirport(ap.spec); g.position.set(ap.threshold.x, 0, ap.threshold.z); g.rotation.y = yawOf(ap.hdg); outside.add(g); ap.group = g; }
  const place = (ap, u, w, y = 0) => { const [ax, az] = flight.dirOf(ap.hdg); return new THREE.Vector3(ap.threshold.x + ax * u - az * w, y, ap.threshold.z + az * u + ax * w); };

  // ---- scene conditions from the lesson ----
  // traffic: another airplane landing on the home runway, touching down at a named moment
  const traffic = (lessonScene.traffic || []).map((tr) => {
    const m = buildTraffic(), ap = flight.airports.find((a) => a.name === tr.airport), t0 = flight.resolve(tr.touchdown), V = 62 * KT, TD = tr.at ?? 250, SLOPE = Math.tan(3 * D);
    outside.add(m.group, m.shadow);
    return { ...m, update(t) {
      const dt = t - t0, vis = dt > -70 && dt < 40; m.group.visible = m.shadow.visible = vis; if (!vis) return null;
      let u, y = 0, pitch = 0, w = 0, yaw = 0;
      if (dt < 0) { u = TD + V * dt; y = Math.max(0, -V * dt * SLOPE - 0.4 * Math.min(1, -dt / 3) * 0); if (dt > -4) { const k = 1 + dt / 4; y *= 1 - 0.55 * k * k; pitch = 5 * k; } }
      else { const roll = Math.min(dt, 22), d = V * roll - (V - 6) * roll * roll / 44; u = TD + d; pitch = Math.max(0, 5 - dt * 3);
        if (dt > 22) { const k = Math.min(1, (dt - 22) / 9), e = k * k * (3 - 2 * k); u += 6 * (dt - 22) * (1 - e * 0.6); w = e * 60; yaw = e * 90; } }
      const p = place(ap, u, w, y); m.group.position.copy(p); m.group.rotation.set(0, yawOf(ap.hdg + yaw), pitch * D, 'YZX');
      m.shadow.position.set(p.x - (SUN_DIR.x / SUN_DIR.y) * y, 0, p.z - (SUN_DIR.z / SUN_DIR.y) * y); m.shadow.rotation.z = yawOf(ap.hdg + yaw); m.shadow.material.opacity = 0.32 / (1 + y * 0.05);
      return p;
    } };
  });
  // weather: a line of storm cells across a bearing from a moment of the flight, building from an earlier moment
  const storms = [], wx = lessonScene.storm; let stormAngle = null;
  if (wx) {
    const at = flight.sample(flight.resolve(wx.from)), bearing = wx.bearing ?? at.hdg, t0 = flight.resolve(wx.appears), build = wx.buildSeconds || 45;
    (wx.cells || [0]).forEach((off, i) => {
      const s = buildStorm(i === 0 ? { skyUniforms: sky.material.uniforms, groundUniforms: ground.uniforms, reducedMotion } : { reducedMotion });
      s.group.rotation.y = yawOf(bearing + off); s.group.position.set(at.x, 610, at.z); outside.add(s.group); storms.push(s);
    });
    const [bx, bz] = flight.dirOf(bearing), dir = new THREE.Vector3(bx, 0, bz); stormAngle = Math.atan2(bz, bx);
    sky.material.uniforms.uStormDir.value.copy(dir); ground.uniforms.uStormDir.value.copy(dir);
    storms.t0 = t0; storms.build = build; storms.bearing = bearing; storms.home = [at.x, at.z]; storms.dir = [bx, bz]; storms.near = 0; storms.gloom = 0;
    // the line can close in on the airplane between two moments, once the lesson switches that on (the student pressed on)
    if (wx.approach) storms.approach = { t0: flight.resolve(wx.approach.from), t1: flight.resolve(wx.approach.to), t2: wx.approach.clears ? flight.resolve(wx.approach.clears) : Infinity, metres: wx.approach.metres, on: false };
  }

  const hills = [buildHills({ radius: 30000, height: 1050, seed: 71, top: '#A9C4DE', base: MORNING.haze, open: stormAngle, gap: 0.75 }), buildHills({ radius: 18500, height: 430, seed: 29, top: '#7FA3B4', base: '#BFD6E4', open: stormAngle, gap: 0.9 })];
  outside.add(...hills);
  const camLocal = new THREE.Vector3();
  // dtFlight: flight seconds since the last frame (0 while the flight is held)
  function update(t, dtFlight, cam) {
    ground.mesh.position.set(cam.x, 0, cam.z); for (const h of hills) h.position.set(cam.x, 0, cam.z);
    scenery.step({ x: LAND_OFF[0], y: LAND_OFF[1] }, cam);
    clouds.step(dtFlight > 0 ? 1e-6 : 0, ground.uniforms.uSh.value, camLocal.set(cam.x, cam.y - CLOUD_BASE, cam.z));
    for (const tr of traffic) tr.update(t);
    if (storms.length) {
      const on = t >= storms.t0;
      // the build-up is a function of flight time, so the storm is the same size at a given moment however the clock got there
      const want = on ? Math.min(1, (t - storms.t0) / storms.build) : 0;
      const a = storms.approach; let near = 0;
      if (a && a.on) { const k = Math.max(0, Math.min(1, (t - a.t0) / (a.t1 - a.t0))); near = k * k * (3 - 2 * k); }
      // under the edge of the storm the daylight goes; it comes back as the airplane flies away from the line
      const gloom = near * (a ? 1 - Math.max(0, Math.min(1, (t - a.t2) / 28)) : 0); if (gloom !== storms.gloom) { storms.gloom = gloom; hemi.intensity = 1.0 * (1 - 0.45 * gloom); sun.intensity = 2.8 * (1 - 0.6 * gloom); }
      if (near !== storms.near) { storms.near = near; for (const s of storms) s.group.position.set(storms.home[0] - storms.dir[0] * a.metres * near, 610, storms.home[1] - storms.dir[1] * a.metres * near); }
      for (const s of storms) { if (on !== (s.target === 1)) s.setTarget(on); s.step(on && s.level < want - 0.02 ? (want - s.level) * 4.5 : dtFlight * (s.level < 1 && on ? 4.5 / storms.build : 1)); }
    }
  }
  return { outside, sky, ground, scenery, clouds, storms, traffic, lights: { hemi, sun }, update, place, yawOf, get stormLevel() { return storms.length ? storms[0].level * (1 + 1.4 * storms.near) : 0; }, get gloom() { return storms.gloom || 0; } };
}
