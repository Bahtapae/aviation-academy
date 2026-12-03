// Daylight sky for the cruise scene: a gradient dome whose horizon colour is exactly the haze (fog) colour,
// so distant fields and clouds melt into the horizon with no visible edge. uStorm (0–1) darkens the sector
// toward uStormDir when a storm-tagged question is showing.
import * as THREE from 'three';

export const HAZE = new THREE.Color('#C7D6E2');
export const ZENITH = new THREE.Color('#3F78BF');
export const SUN_DIR = new THREE.Vector3(0.42, 0.72, -0.55).normalize(); // high afternoon sun, ahead and to the left

export function buildSky() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uHaze: { value: HAZE }, uZen: { value: ZENITH }, uSun: { value: SUN_DIR }, uStorm: { value: 0 }, uStormDir: { value: new THREE.Vector3(1, 0, 0) } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize((modelMatrix * vec4(position, 1.0)).xyz - cameraPosition); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w; }`,
    fragmentShader: `uniform vec3 uHaze, uZen, uSun, uStormDir; uniform float uStorm; varying vec3 vDir;
      void main(){
        vec3 d = normalize(vDir); float y = max(d.y, 0.0);
        vec3 c = mix(uHaze, uZen, pow(y, 0.42));
        float s = max(dot(d, uSun), 0.0);
        c += vec3(1.0, 0.92, 0.78) * (pow(s, 900.0) * 6.0 + pow(s, 24.0) * 0.12);   // sun disc and a soft halo
        // a storm ahead darkens the sky in its sector, most near the horizon; the sky behind stays clear
        if (uStorm > 0.0) {
          float face = smoothstep(0.2, 0.96, dot(normalize(vec3(d.x, 0.0, d.z) + 1e-5), uStormDir));
          float low = 1.0 - smoothstep(0.02, 0.6, y);
          c = mix(c, mix(vec3(0.10, 0.12, 0.155), vec3(0.20, 0.25, 0.33), smoothstep(0.0, 0.45, y)), uStorm * face * (0.35 + 0.6 * low));
        }
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), mat);
  sky.scale.setScalar(80000); sky.frustumCulled = false; sky.renderOrder = -10;
  return sky;
}
