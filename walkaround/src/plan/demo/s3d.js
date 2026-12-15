// The 3D stage of demo mode: the site's own Blender Cessna 172S (models/c172s.glb) with Section 5's loading layer
// (people, bags, fuel, zones; models/c172s-loading.glb) on the Section 3 airport, through Section 5's scene
// (src/wb/scene.js). The page's own loop stays paused; every frame is drawn from the time alone (scene.video.draw), so
// the recorder gets the same picture for the same t, whatever came before.
import * as THREE from 'three';
import { createScene } from '../../wb/scene.js';

let S = null, readyP = null;
export { ease, easeOut, clamp01, seg, lerp } from './anim.js';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/** the one 3D scene of the page, made on first use; resolves when the airplane and the loading layer are in */
export function scene3d() {
  if (readyP) return readyP;
  readyP = new Promise((res, rej) => {
    S = createScene({ antialias: !/[?&]noaa\b/.test(location.search), keepExtra: [/^Livery_Registration/], bounds: () => ({ x: 0, y: 0, w: 1920, h: 1080 }), onReady: () => {
      S.pause(true); S.ruler(false); S.datum(false);
      // the tail number is text and digits: the video shots leave it off (the site's own 3D pages keep it)
      S.np.root.traverse((o) => { if (/^Livery_Registration/.test(o.name)) o.visible = false; });
      res(S);
    }, onError: rej });
    S.pause(true);
    const cv = S.renderer.domElement; cv.classList.add('dm-3d');
  });
  return readyP;
}

/** bring the canvas to the front of this demo's layers (setup rebuilds the stage's HTML) */
export function attach(stage) { const cv = S.renderer.domElement; stage.prepend(cv); return cv; }

/** a person fades in or out: their meshes get their own materials once, so the opacity is theirs alone */
export function fade(node, a) {
  if (!node) return;
  node.visible = a > 0.002;
  node.traverse((o) => {
    if (!o.isMesh) return;
    if (!o.userData.ownMat) { o.material = o.material.clone(); o.userData.ownMat = true; }
    o.material.transparent = a < 0.999; o.material.opacity = a; o.material.depthWrite = a > 0.5; o.castShadow = a > 0.5;
  });
}

/** set a rig property at once (doors, prop): no follow rate, so a frame never depends on the one before */
export function rig(sc, k, v) { const np = sc.np; if (!np || !(k in np.P)) return; np.P[k] = np.T[k] = v; np.wake(); }

/** local transform of a node in the airplane's C172S frame */
export function inC(sc, node) {
  const C = sc.np.byName('C172S'); C.updateMatrixWorld(true); node.updateMatrixWorld(true);
  const m = new THREE.Matrix4().copy(C.matrixWorld).invert().multiply(node.matrixWorld), p = V(), q = new THREE.Quaternion(), s = V();
  m.decompose(p, q, s); return { p, q };
}
