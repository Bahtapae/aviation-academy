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

export function buildFlightWorld({ flight, scene: lessonScene = {}, reducedMotion = false }) {
  const outside = new THREE.Scene(); outside.fog = new THREE.FogExp2(HAZE, 6.5e-5);
  const sky = buildSky({ gain: 1.35 }); outside.add(sky);
  const ground = buildGround(0, LAND_OFF, { clearings: flight.clearings }); ground.mesh.renderOrder = -6; outside.add(ground.mesh);
  const scenery = buildScenery(0, { clearings: flight.clearings.map(([x, z, r]) => [...toLand(x + LAND_OFF[0], z + LAND_OFF[1]), r + 40]) }); outside.add(scenery.group);
  // fair-weather cumulus, fixed in the world, bases about 2,500 ft above the fields
  const clouds = buildClouds(CLOUD_BASE, 0); clouds.group.position.y = CLOUD_BASE; outside.add(clouds.group);
  outside.add(new THREE.HemisphereLight('#CFE3FF', '#7C8A5A', 0.9));
  const sun = new THREE.DirectionalLight('#FFF1DC', 2.4); sun.position.copy(SUN_DIR).multiplyScalar(1000); outside.add(sun);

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
  const storms = [], wx = lessonScene.storm;
  if (wx) {
    const at = flight.sample(flight.resolve(wx.from)), bearing = wx.bearing ?? at.hdg, t0 = flight.resolve(wx.appears), build = wx.buildSeconds || 45;
    (wx.cells || [0]).forEach((off, i) => {
      const s = buildStorm(i === 0 ? { skyUniforms: sky.material.uniforms, groundUniforms: ground.uniforms, reducedMotion } : { reducedMotion });
      s.group.rotation.y = yawOf(bearing + off); s.group.position.set(at.x, 610, at.z); outside.add(s.group); storms.push(s);
    });
    const [bx, bz] = flight.dirOf(bearing), dir = new THREE.Vector3(bx, 0, bz);
    sky.material.uniforms.uStormDir.value.copy(dir); ground.uniforms.uStormDir.value.copy(dir);
    storms.t0 = t0; storms.build = build; storms.bearing = bearing;
  }

  const camLocal = new THREE.Vector3();
  // dtFlight: flight seconds since the last frame (0 while the flight is held)
  function update(t, dtFlight, cam) {
    ground.mesh.position.set(cam.x, 0, cam.z);
    scenery.step({ x: LAND_OFF[0], y: LAND_OFF[1] }, cam);
    clouds.step(dtFlight > 0 ? 1e-6 : 0, ground.uniforms.uSh.value, camLocal.set(cam.x, cam.y - CLOUD_BASE, cam.z));
    for (const tr of traffic) tr.update(t);
    if (storms.length) {
      const on = t >= storms.t0;
      // the build-up is a function of flight time, so the storm is the same size at a given moment however the clock got there
      const want = on ? Math.min(1, (t - storms.t0) / storms.build) : 0;
      for (const s of storms) { if (on !== (s.target === 1)) s.setTarget(on); s.step(on && s.level < want - 0.02 ? (want - s.level) * 4.5 : dtFlight * (s.level < 1 && on ? 4.5 / storms.build : 1)); }
    }
  }
  return { outside, sky, ground, scenery, clouds, storms, traffic, update, place, yawOf, get stormLevel() { return storms.length ? storms[0].level : 0; } };
}
