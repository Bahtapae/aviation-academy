// SCENE shots made in 3D from the site's own airplane (saz, Dec 15 2026: "use the plane model we already have", "the
// vids better be 3d"). Mood and story only: no numbers, no instruments in view.
//   ramp-load  the airplane on the ramp in the morning: two passengers take the rear seats, three bags go into the
//              baggage area, the camera pushes in slowly (style sample 0:00 to 0:06, and Module 7 video 1)
//   liftoff    the airplane lifts off and climbs away past a camera beside the runway (style sample 0:13 to 0:18)
import * as THREE from 'three';
import { scene3d, attach, fade, rig, inC, V, ease, easeOut, seg } from './s3d.js';

const SEATS_EMPTY = { pilot: 0, front: 0, rearL: 0, rearR: 0 };

function camC(sc, pos, target) { return { eye: sc.M(...pos), at: sc.M(...target) }; }
const mixv = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

export const rampLoad = {
  id: 'ramp-load', title: 'SCENE: loading on the ramp (3D)', duration: 6.6, kind: '3d',
  async setup(stage, D) {
    const sc = await scene3d(); stage.innerHTML = '<div class="dm dm3"></div>'; attach(stage);
    const v = sc.video, fx = D.scenario.fixIt.challenges.find((f) => f.id === 'fx-tail');
    const bags = fx.bags.map((b) => b.id);   // duffel, carryon, backpack: the same three bags as the CG envelope shot
    // where each bag starts (its ramp spot) and ends (side by side in the baggage area), in the airplane's frame
    sc.setLoading({ seats: SEATS_EMPTY, bags: bags.map((id) => ({ id, lb: 1, at: 'ramp' })), fuelGal: 20 });
    const from = Object.fromEntries(bags.map((id) => [id, inC(sc, v.loads['bag_' + id])]));
    sc.setLoading({ seats: { pilot: 1, front: 0, rearL: 1, rearR: 1 }, bags: bags.map((id) => ({ id, lb: 1, at: 'b1' })), fuelGal: 20 });
    const to = Object.fromEntries(bags.map((id) => [id, inC(sc, v.loads['bag_' + id])]));
    const C = sc.np.byName('C172S');
    for (const id of bags) { const n = v.loads['bag_' + id]; C.add(n); }
    rig(sc, 'door_L', 1); rig(sc, 'baggage_door', 1); rig(sc, 'prop_angle', 32);
    const people = { rearL: v.loads.rear_passenger_l, rearR: v.loads.rear_passenger_r, pilot: v.loads.pilot };
    const T = { rearL: [0.7, 1.5], rearR: [1.4, 2.2], bag: [[2.2, 3.3], [3.3, 4.4], [4.4, 5.5]] };
    this.seek = (t) => {
      fade(people.pilot, 1); fade(people.rearL, ease(seg(t, ...T.rearL))); fade(people.rearR, ease(seg(t, ...T.rearR)));
      bags.forEach((id, i) => {
        const n = v.loads['bag_' + id], k = ease(seg(t, ...T.bag[i])), a = from[id], b = to[id];
        n.position.copy(a.p).lerp(b.p, k); n.position.y += Math.sin(Math.PI * k) * 0.55; n.quaternion.copy(a.q).slerp(b.q, k);
      });
      // a slow push-in from behind the left wing toward the open baggage door
      const k = ease(t / this.duration), cam = camC(sc, mixv([6.4, 2.3, -10.6], [3.9, 1.85, -6.6], k), mixv([0.3, 1.0, -3.1], [0.15, 1.08, -3.35], k));
      v.draw({ dt: 1 / 30, t, ...cam, fov: 36 + 4 * k });
    };
    return this;
  },
};

// the runway (Section 3's airport): 18/36 along world x through the origin, 2,700 m long; this takeoff is on 18 (south)
export const liftoff = {
  id: 'liftoff', title: 'SCENE: liftoff (3D)', duration: 5.9, kind: '3d',
  async setup(stage) {
    const sc = await scene3d(); stage.innerHTML = '<div class="dm dm3"></div>'; attach(stage);
    const v = sc.video;
    sc.setLoading({ seats: { pilot: 1, front: 0, rearL: 0, rearR: 0 }, bags: [], fuelGal: 30 });
    for (const id of ['bag_duffel', 'bag_carryon', 'bag_backpack']) if (v.loads[id]) v.loads[id].visible = false;
    fade(v.loads.pilot, 1);
    rig(sc, 'door_L', 0); rig(sc, 'baggage_door', 0);
    // ground roll, rotation at 1.3 s, liftoff at 1.8 s, then a steady climb; speeds in metres a second (picture only)
    const x0 = -1180, v0 = 24, acc = 2.2, tRot = 1.3, tOff = 1.8;
    const xAt = (t) => x0 + v0 * t + 0.5 * acc * t * t;
    const pitchAt = (t) => (7.5 * Math.PI / 180) * ease(seg(t, tRot, tRot + 1.2));
    const climb = (t) => (t <= tOff ? 0 : 1.9 * Math.pow(t - tOff, 1.55));
    const camW = V(-1072, 2.4, -31);   // a camera beside the runway, on the taxiway side
    this.seek = (t) => {
      const x = xAt(t), h = 1.45 + climb(t), p = pitchAt(t);
      Object.assign(v.sim, { x, z: 0, h, hdg: 0 });
      // the airplane turns about its main wheels while they are on the ground
      v.craft.rotation.set(0, 0, p); v.craft.position.set(0, t <= tOff ? Math.sin(p) * 0.9 : Math.sin(p) * 0.9, 0);
      rig(sc, 'prop_angle', (t * 30 * 37) % 360);
      const eye = camW.clone().sub(V(x, h, 0)), at = V(2.5 + 3 * easeOut(seg(t, 0, 5.9)), 0.3, 0);
      v.draw({ dt: 1 / 30, t, eye, at, fov: 31 });
    };
    return this;
  },
};
