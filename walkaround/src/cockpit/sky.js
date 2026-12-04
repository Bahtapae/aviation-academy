// Daylight sky for the cruise scene: a gradient dome from a deep blue overhead to a pale horizon whose colour is
// exactly the haze (fog) colour, so distant fields and clouds melt into the horizon with no visible edge. A faint
// layer of high cirrus is painted on the dome: it sits "at infinity", so the cumulus around the airplane slide past
// in front of it. uStorm (0-1) darkens the sector toward uStormDir when a storm-tagged question is showing.
import * as THREE from 'three';

export const HAZE = new THREE.Color('#C7D6E2');
export const ZENITH = new THREE.Color('#2C65B4');
export const MID = new THREE.Color('#7FA9D8');
export const SUN_DIR = new THREE.Vector3(0.42, 0.72, -0.55).normalize(); // high afternoon sun, ahead and to the left

// gain brightens the whole sky, for pages that tone-map the finished picture (the sky is authored for display as is)
// haze, mid and zen recolour the dome for a page with its own time of day; cirrus may be a strength from 0 to 1
export function buildSky({ cirrus = true, gain = 1, haze = HAZE, mid = MID, zen = ZENITH } = {}) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uHaze: { value: new THREE.Color(haze) }, uMid: { value: new THREE.Color(mid) }, uZen: { value: new THREE.Color(zen) }, uSun: { value: SUN_DIR }, uStorm: { value: 0 }, uStormDir: { value: new THREE.Vector3(1, 0, 0) }, uCirrus: { value: cirrus === true ? 1 : +cirrus || 0 }, uGain: { value: gain } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize((modelMatrix * vec4(position, 1.0)).xyz - cameraPosition); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w; }`,
    fragmentShader: `uniform vec3 uHaze, uMid, uZen, uSun, uStormDir; uniform float uStorm, uCirrus, uGain; varying vec3 vDir;
      float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
      void main(){
        vec3 d = normalize(vDir); float y = max(d.y, 0.0);
        // pale haze at the horizon, a soft sky blue a little higher, deep blue overhead
        vec3 c = mix(uHaze, uMid, smoothstep(0.0, 0.2, y));
        c = mix(c, uZen, pow(smoothstep(0.06, 0.95, y), 0.75));
        float s = max(dot(d, uSun), 0.0);
        c = mix(c, uHaze * 1.06, pow(s, 6.0) * 0.35 * (1.0 - y * 0.5));             // the sky pales toward the sun
        // high cirrus: thin streaks on a layer far above, brighter near the sun
        if (uCirrus > 0.0 && d.y > 0.02) {
          vec2 q = d.xz / (d.y + 0.08);
          vec2 r = vec2(q.x * 0.82 - q.y * 0.57, q.x * 0.57 + q.y * 0.82);
          float n = vn(vec2(r.x * 1.1, r.y * 7.0)) * 0.6 + vn(vec2(r.x * 2.6, r.y * 15.0)) * 0.3 + vn(vec2(r.x * 6.0, r.y * 30.0)) * 0.1;
          float band = smoothstep(0.35, 0.75, vn(r * 0.35 + 3.0));
          float ci = smoothstep(0.52, 0.8, n) * band * smoothstep(0.02, 0.25, d.y) * (1.0 - smoothstep(0.75, 1.0, d.y));
          c = mix(c, vec3(0.97, 0.98, 1.0) * (1.0 + 0.25 * pow(s, 8.0)), ci * 0.5 * uCirrus);
        }
        c += vec3(1.0, 0.92, 0.78) * (pow(s, 900.0) * 6.0 + pow(s, 24.0) * 0.12);   // sun disc and a soft halo
        // a storm ahead darkens the sky in its sector, most near the horizon; the sky behind stays clear
        if (uStorm > 0.0) {
          float face = smoothstep(0.2, 0.96, dot(normalize(vec3(d.x, 0.0, d.z) + 1e-5), uStormDir));
          float low = 1.0 - smoothstep(0.02, 0.6, y);
          c = mix(c, mix(vec3(0.10, 0.12, 0.155), vec3(0.20, 0.25, 0.33), smoothstep(0.0, 0.45, y)), uStorm * face * (0.35 + 0.6 * low));
        }
        gl_FragColor = vec4(c * uGain, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), mat);
  sky.scale.setScalar(80000); sky.frustumCulled = false; sky.renderOrder = -10;
  return sky;
}
