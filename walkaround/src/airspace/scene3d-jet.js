// Section 8, Study part 6: a military jet beside the Cessna (our own model, src/plan/demo/military.js: no real type, no markings).
// createJet({ scene, plane, addTag, U, yaw }) returns { set(spec, t), step(t, reduced), on, state() }.
//   spec: { act, you } | null.  act, played again and again: 'look' (flies beside you) | 'rock' (rocks its wings, level flight)
//     | 'away' (turns off hard and climbs) | 'land' (wheels down) | 'cross' (crosses in front of you)
//   you: 'rock' = the Cessna rocks its wings once (after the answer) | 'follow' = it rocks, then both turn left
// Everything is in the Cessna's own frame, in metres of its model: nose +x, up +y, right +z. yaw() is the
// heading of the scene, so both can turn left together and stay side by side. The jet never banks with the Cessna.
import * as THREE from 'three';
import { fighter } from '../plan/demo/military.js';

const D = Math.PI / 180, sm = (u) => { const k = Math.min(1, Math.max(0, u)); return k * k * (3 - 2 * k); };
const PLACE = { x: 13, y: 4.2, z: -19 };                        // slightly above, ahead and to the left (AIM table 5-6-1, signal 1)
const ROCK = 1.25;                                              // seconds for one rock to both sides

// where the jet is, u seconds into its act: metres from its place, turned to the left (deg), banked (right wing down is plus), nose up
const ACTS = {
  look: { T: 6, f: (u) => ({ x: .5 * Math.sin(u * 1.05), y: .25 * Math.sin(u * 2.1), bank: 1.6 * Math.sin(u * 1.05) }), still: 0 },
  rock: { T: 6.4, f: (u) => ({ bank: u < 4 * ROCK ? 24 * Math.sin(u / ROCK * 2 * Math.PI) * sm(u / .3) * sm((4 * ROCK - u) / .4) : 0 }), still: ROCK / 4 },
  away: { T: 7, f: (u) => { const e = sm((u - 1.6) / 3.2), b = sm((u - 1.4) / .5) * (1 - sm((u - 4.4) / .8)); return { x: 34 * e * (1 - .55 * e), y: 24 * e, z: -46 * e * e, yaw: 98 * e, bank: -62 * b, pitch: 16 * b, gone: u > 5.4 }; }, still: 2.9 },
  land: { T: 6, gear: true, f: (u) => ({ y: -.6 + .2 * Math.sin(u * 1.05), pitch: 4 }), still: 0 },
  cross: { T: 6, f: (u) => { const e = sm((u - .8) / 3.6); return { x: 26 + 6 * Math.sin(Math.PI * e), y: -1.5 + 4 * e, z: 62 * e - 8, yaw: -74 * Math.sin(Math.PI * Math.min(1, e * .9 + .05)), bank: 34 * Math.sin(Math.PI * e), gone: u > 5 }; }, still: 2.4 },
};

export function createJet({ scene, plane, addTag, U, yaw }) {
  const G = new THREE.Group(), body = new THREE.Group(); G.add(body); G.visible = false; scene.add(G);
  let J = null, q = { gear: [] }, spec = null, t0 = 0, y0 = null;
  const at = new THREE.Vector3(), tag = addTag({ text: 'Military jet', kind: 'plane', at: () => { body.localToWorld(at.set(-1.5, 3.6, 0)); return [at.x, -at.z, at.y / U(1)]; }, prio: 12, align: 'above' }); tag.show = false;
  const build = () => { if (J) return; J = fighter(q); J.group.traverse((o) => { o.renderOrder = 40; if (o.isMesh) { o.castShadow = o.receiveShadow = false; o.frustumCulled = false; } }); body.add(J.group); };
  function set(s, t = 0) {
    const same = s && spec && s.act === spec.act; spec = s ? { ...s } : null; tag.show = !!s;
    if (!s) { G.visible = false; y0 = null; return; }
    build(); if (!same) t0 = t; y0 = s.you ? t : null;
  }
  /** moves the jet; returns what the Cessna does itself: { bank, turn } in degrees (turn = to the left, from its own heading) */
  function step(t, still = false) {
    if (!spec || !plane.visible) { G.visible = false; return null; }
    const A = ACTS[spec.act] || ACTS.look, u = still ? A.still : (t - t0) % A.T, w = { x: 0, y: 0, z: 0, yaw: 0, bank: 0, pitch: 0, ...A.f(u) };
    let me = { bank: 0, turn: 0 };
    if (y0 != null) {
      const v = still ? ROCK / 4 : (t - y0) % (spec.you === 'follow' ? 17 : 8);   // again and again: on a phone the picture may be above the text
      if (v < 3 * ROCK) me.bank = 20 * Math.sin(v / ROCK * 2 * Math.PI) * sm(v / .25) * sm((3 * ROCK - v) / .4);
      else if (spec.you === 'follow') { const e = sm((v - 3 * ROCK) / 5) * (1 - sm((v - 14) / 2.4)), b = sm((v - 3 * ROCK) / .8) * (1 - sm((v - 3 * ROCK - 4.2) / .8)); me = { bank: -18 * b, turn: 55 * e }; if (!still) Object.assign(w, { bank: -20 * b, yaw: 0, x: 0, z: 0, gone: false }); }
    }
    G.visible = true; G.position.copy(plane.position); G.scale.copy(plane.scale); G.rotation.set(0, yaw(), 0, 'YXZ');
    body.visible = !w.gone; tag.show = !w.gone; body.position.set(PLACE.x + w.x, PLACE.y + w.y, PLACE.z + w.z); body.rotation.set(w.bank * D, (w.yaw + me.turn) * D, w.pitch * D, 'YZX');
    q.gear = A.gear ? [[0, null]] : []; J.tick(still ? 0 : t); return me;
  }
  return { set, step, get on() { return !!spec; }, state: () => (spec ? { act: spec.act, you: spec.you || null, at: [...body.position.toArray(), body.rotation.x].map((v) => +v.toFixed(3)) } : null) };
}
