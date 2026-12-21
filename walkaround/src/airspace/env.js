import * as THREE from 'three';
// A plain studio for reflections: light panels in a dark room (the land's materials were tuned under it).
export function studioEnv() {
  const env = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(40, 20, 40), new THREE.MeshBasicMaterial({ color: '#0b1118', side: THREE.BackSide })); room.position.y = 8; env.add(room);
  const box = (w, h, x, y, z, rx, ry, c, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); env.add(m); };
  box(14, 3.2, 0, 17.5, 0, Math.PI / 2, 0, '#ffffff', 5.5);        // overhead strip, along the airplane
  box(4, 10, -19.5, 7, 0, 0, Math.PI / 2, '#f3f6ff', 2.4);         // left side
  box(3, 9, 19.5, 6, 4, 0, -Math.PI / 2, '#dfe9ff', 1.6);          // right side
  box(18, 6, 0, 6, 19.5, 0, Math.PI, '#ffffff', 1.4);              // behind the camera
  box(10, 4, 0, 5, -19.5, 0, 0, '#9cc4ff', 1.2);                   // cool, behind the airplane
  box(30, 30, 0, -1.9, 0, -Math.PI / 2, 0, '#2a2420', 0.6);        // the floor bounce
  return env;
}
