// Interior surfaces take their soft reflected light from a neutral, cabin-like environment (bright ahead and above
// through the windshield, the sunlit lining and seats behind), so the shaded panel reads as dark grey plastic instead
// of picking up the blue of the open sky. The same treatment the cockpit page applies, shared with the guided flight.
import * as THREE from 'three';

export function applyCabinLight(renderer, plane) {
  const cabinEnv = (() => {
    const sc = new THREE.Scene();
    sc.add(new THREE.Mesh(new THREE.SphereGeometry(20, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec3 vD; void main(){
        float fwd = smoothstep(-0.4, 0.9, vD.x * 0.8 + vD.y * 0.55);            // windshield and skylight
        float up = smoothstep(-0.2, 0.8, vD.y);
        vec3 c = mix(vec3(0.52, 0.51, 0.48), vec3(1.0, 1.0, 1.0), fwd) + vec3(0.12) * up;   // behind: the sunlit cabin lining and seats
        c = mix(c, vec3(0.44, 0.43, 0.41), smoothstep(0.0, -0.6, vD.y) * 0.6);   // the floor and the ground below the side windows
        gl_FragColor = vec4(c, 1.0); }` })));
    const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(sc, 0.03).texture; g.dispose(); return t;
  })();
  plane.group.traverse((o) => { if (!o.isMesh) return; for (const m of [].concat(o.material)) if (m && m.isMeshStandardMaterial && m.envMapIntensity < 0.45 && !m.transparent && !m.userData.cabin) { m.envMap = cabinEnv; m.envMapIntensity *= m.envMapIntensity <= 0.25 ? 4 : 1.8; m.userData.cabin = true; } });
}
