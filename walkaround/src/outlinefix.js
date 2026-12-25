// Two corrections to three.js's OutlinePass that the merged Blender airplane needs (used by the walkaround and the guided flight).
import * as THREE from 'three';

export function fixOutline(outline) {
  // A part merged into the static mesh is outlined through a copy of its own triangles, which lie exactly on the surface
  // the outline's depth pass has just drawn. That pass packs depth into a half-float target, too coarse to tell the copy
  // from the surface it sits on, so most of the part counted as hidden and its outline vanished. An 8-bit target keeps
  // the packed depth exact, and a few millimetres of slack settle the tie in the part's favour.
  { const old = outline.renderTargetDepthBuffer, rt = new THREE.WebGLRenderTarget(old.width, old.height); rt.texture.name = 'OutlinePass.depth'; rt.texture.generateMipmaps = false; old.dispose(); outline.renderTargetDepthBuffer = rt;
    // The model's materials are double-sided in places, so the mask is drawn double-sided too.
    const m = outline.prepareMaskMaterial, from = '(-vPosition.z > viewZ)'; m.side = THREE.DoubleSide; if (m.fragmentShader.includes(from)) { m.fragmentShader = m.fragmentShader.replace(from, '(-vPosition.z > viewZ * 1.001 + 0.003)'); m.needsUpdate = true; } else console.warn('outline: depth test not patched'); }
  // To draw only the selected parts, OutlinePass hides every other mesh, and a hidden mesh hides its children. Some
  // moving parts hang from another mesh (the control wheel from its column, the trim tab from the elevator), so they
  // vanished with their parent and got no outline. Such parents are taken off the camera's layers instead, which keeps
  // them out of the picture but leaves their children drawn.
  { const hideAll = outline.changeVisibilityOfNonSelectedObjects.bind(outline), parked = new Map();
    outline.changeVisibilityOfNonSelectedObjects = (show) => {
      hideAll(show);
      if (!show) {
        for (const o of outline.selectedObjects) for (let a = o.parent; a; a = a.parent) {
          if (!(a.isMesh || a.isSprite) || parked.has(a) || outline._visibilityCache.get(a) !== true) continue;
          parked.set(a, a.layers.mask); a.layers.set(31); a.visible = true;
        }
      } else { for (const [a, mask] of parked) a.layers.mask = mask; parked.clear(); }
    };
  }
}
