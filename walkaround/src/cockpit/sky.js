// Daylight sky for the cruise scene: a gradient dome whose horizon colour is exactly the haze (fog) colour,
// so distant fields and clouds melt into the horizon with no visible edge.
import * as THREE from 'three';

export const HAZE = new THREE.Color('#C7D6E2');
export const ZENITH = new THREE.Color('#3F78BF');
export const SUN_DIR = new THREE.Vector3(0.42, 0.72, -0.55).normalize(); // high afternoon sun, ahead and to the left

export function buildSky() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uHaze: { value: HAZE }, uZen: { value: ZENITH }, uSun: { value: SUN_DIR } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize((modelMatrix * vec4(position, 1.0)).xyz - cameraPosition); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w; }`,
    fragmentShader: `uniform vec3 uHaze, uZen, uSun; varying vec3 vDir;
      void main(){
        vec3 d = normalize(vDir); float y = max(d.y, 0.0);
        vec3 c = mix(uHaze, uZen, pow(y, 0.42));
        float s = max(dot(d, uSun), 0.0);
        c += vec3(1.0, 0.92, 0.78) * (pow(s, 900.0) * 6.0 + pow(s, 24.0) * 0.12);   // sun disc and a soft halo
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), mat);
  sky.scale.setScalar(80000); sky.frustumCulled = false; sky.renderOrder = -10;
  return sky;
}
