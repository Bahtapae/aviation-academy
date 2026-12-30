// Section 3, How Airplanes Fly: the nine lessons, in the order they are taught. Each step gives a short prediction,
// one control to try and a visible result, then a plain-English explanation, one fact to remember and its source.
// The numbers the student sees come from the sources named with them; where a curve or an animation only shows a shape
// (drag curves, airflow, how fast things happen), the card or the conditions line says so.
import * as THREE from 'three';
import { tailSketch, wingSection, twoPlanes, dragGraph, DRAG, liftCurve, airflow, bankLift, approaches, geReduction, groundEffectGraph, wakeTop, COLORS as C } from './insets.js';
import { s } from './sources.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const D2R = Math.PI / 180;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const r0 = (x) => Math.round(x);

// ---------- the simple flight model behind the lessons (shapes, not certified data) ----------
// Drag in units of the least drag, least at 68 KIAS (the 172S best-glide speed in the POH, used here as the speed of least
// drag). Parasite drag grows with the square of airspeed and induced drag falls with it (PHAK Ch. 5).
export const Dn = (v) => DRAG.tot(v);
// propeller thrust falls a little as speed rises; full throttle balances drag near 122 knots, cruise power near 100
export const Tn = (thr, v) => thr * (4.105 - 0.01918 * v);
// the angle of attack needed to hold altitude: lift must equal weight, so it grows as speed falls (illustrative values)
export const aoaLevel = (v, flaps = 0) => 2.5 * (100 / v) ** 2 - flaps * 0.12;
export const CRIT = 16;          // this course's illustration: PHAK Ch. 5 says most wings stall at about 16 to 20 degrees
export const VS1 = 48;           // 172S: bottom of the green arc, KIAS (POH Fig. 2-2)
export const SPAN_FT = 36.08;    // 172S wing span 36 ft 1 in (POH Fig. 1-1)
export const WING_FT = 6.6;      // the model's wing is about 2.0 m (6.6 ft) above the wheels' contact points

// ---------- evidence helpers ----------
function liftDir(A) { const ax = A.axes(), pd = A.pathDir(), u = ax.up.clone(); u.addScaledVector(pd, -u.dot(pd)); return u.normalize(); }
export function forces(A, { show = ['lift', 'weight', 'thrust', 'drag'], mag = () => ({ lift: 1, weight: 1, thrust: 1, drag: 1 }), sub = {} } = {}) {
  const has = (k) => show.includes(k);
  A.arrow('lift', has('lift') ? { color: C.lift, label: 'Lift', sub: sub.lift, from: () => A.onPlane(3.0, 2.45, 0), dir: () => liftDir(A), len: () => 3.0 * mag().lift } : {});
  A.arrow('weight', has('weight') ? { color: C.weight, label: 'Weight', sub: sub.weight, from: () => A.onPlane(2.75, 0.75, 0), dir: () => V(0, -1, 0), len: () => 3.0 * mag().weight } : {});
  A.arrow('thrust', has('thrust') ? { color: C.thrust, label: 'Thrust', sub: sub.thrust, from: () => A.onPlane(-0.35, 1.32, 0), dir: () => A.axes().fwd.clone(), len: () => 2.2 * mag().thrust } : {});
  A.arrow('drag', has('drag') ? { color: C.drag, label: 'Drag', sub: sub.drag, from: () => A.onPlane(8.5, 1.5, 0), dir: () => A.pathDir().negate(), len: () => 2.2 * mag().drag } : {});
}
// a line through the centre of gravity along one of the airplane's axes
function axisRod(A, which) {
  const lab = { lat: 'Lateral axis: pitch', lon: 'Longitudinal axis: roll', vert: 'Vertical axis: yaw' }[which];
  const dir = () => { const a = A.axes(); return which === 'lat' ? a.right.clone() : which === 'lon' ? a.fwd.clone() : a.up.clone(); };
  const half = which === 'lat' ? 7.2 : which === 'lon' ? 6.4 : 3.4;
  A.rod('axis', { color: '#0E7C86', a: () => dir().multiplyScalar(-half), b: () => dir().multiplyScalar(half), dashed: true, w: 0.05, label: lab });
}
// the wing's chord line, the flight path, the relative wind and the horizon, drawn at the right wingtip
function wingLines(A, show) {
  const LE = () => A.onPlane(2.25, 2.02, 5.35), TE = () => A.onPlane(3.85, 2.0, 5.35);
  const ch = () => TE().sub(LE()).normalize();
  A.rod('chord', show.chord ? { color: C.chord, a: () => LE().addScaledVector(ch(), -1.6), b: () => TE().addScaledVector(ch(), 1.4), dashed: true, w: 0.03, label: 'Chord line', at: () => TE().addScaledVector(ch(), 1.6), dy: 14 } : {});
  A.arrow('path', show.path ? { color: C.path, label: 'Flight path', from: () => LE().add(V(0, 1.3, 0)), dir: () => A.pathDir(), len: () => 2.4, w: 0.04 } : {});
  A.arrow('rw', show.rw ? { color: C.rw, label: 'Relative wind', from: () => LE().addScaledVector(A.pathDir(), 3.2).add(V(0, -0.5, 0)), dir: () => A.pathDir().negate(), len: () => 2.4, w: 0.04, dy: 16 } : {});
  A.rod('hor', show.hor ? { color: C.hor, a: () => LE().add(V(-5, 0, 0)), b: () => LE().add(V(4, 0, 0)), dashed: true, w: 0.025, label: 'Horizon', at: () => LE().add(V(-4.6, 0.35, 0)) } : {});
  // the angle of attack itself, shaded between the chord line and the direction the relative wind comes from
  const on = () => (typeof show.angle === 'function' ? !!show.angle() : !!show.angle);
  A.wedge('aoa', show.angle ? { color: C.rw, at: LE, a: () => A.axes().fwd.clone(), b: () => A.pathDir(), r: () => (on() ? 1.5 : 0), label: () => `Angle of attack ${Math.round(A.sim.pitch - A.sim.path)}°`, dx: -30, dy: -30 } : {});
  // air moving past the wingtip section (an illustration): attached at small angles, letting go near the critical angle
  if (show.flow) { const L2 = () => A.onPlane(2.25, 2.02, 5.6), T2 = () => A.onPlane(3.85, 2.0, 5.6); A.airflow('flow', { le: L2, chord: () => T2().sub(L2()).normalize(), wind: () => A.pathDir().negate(), up: () => A.axes().up.clone(), c: 1.6, aoa: () => A.sim.pitch - A.sim.path, crit: CRIT }); } else A.airflow('flow', null);
}
// Two airplanes side by side from the same camera angle. What is given is always drawn (each flight path and the
// horizon). The chord line, the relative wind and the shaded angle of attack appear on both when reveal() is true,
// and the picture with the larger angle is marked. a, b: { pitch, path } in degrees.
function pairScene(A, st, { a, b, labels = ['A', 'B'], reveal = () => true, onPick } = {}) {
  A.compare({ a: { ...a }, b: { ...b }, labels, onPick });
  const LE = () => A.onPlane(2.25, 2.02, 5.35), fwd = () => A.axes().fwd.clone(), on = () => !!reveal();
  A.rod('hor', { color: C.hor, a: () => LE().add(V(-6.2, 0, 0)), b: () => LE().add(V(5.6, 0, 0)), dashed: true, w: 0.028, label: 'Horizon', at: () => LE().add(V(-5.2, 0, 0)), dy: 15 });
  A.arrow('path', { color: C.path, label: 'Flight path', from: () => LE().addScaledVector(A.pathDir(), -5.4), dir: () => A.pathDir(), len: () => 3.6, w: 0.055, at: () => LE().addScaledVector(A.pathDir(), -4.6), dy: -16 });
  A.rod('chord', { color: C.chord, a: () => (on() ? LE().addScaledVector(fwd(), -3.6) : LE()), b: () => (on() ? LE().addScaledVector(fwd(), 4.2) : LE()), dashed: true, w: 0.032, label: 'Chord line', at: () => (on() ? LE().addScaledVector(fwd(), -3.0) : null), dy: 16 });
  A.arrow('rw', { color: C.rw, label: 'Relative wind', from: () => LE().addScaledVector(A.pathDir(), 5.0), dir: () => A.pathDir().negate(), len: () => (on() ? 2.4 : 0), w: 0.055, at: () => LE().addScaledVector(A.pathDir(), 4.0), dy: 17 });
  A.wedge('aoa', { color: C.rw, at: LE, a: fwd, b: () => A.pathDir(), r: () => (on() ? 2.7 : 0), label: () => `Angle of attack ${Math.round(A.sim.pitch - A.sim.path)}°`, dy: -20 });
  st.pairMark = () => { const x = A.comparing; if (x) x.mark = x.b.pitch - x.b.path > x.a.pitch - x.a.path ? 1 : 0; };
}
// how high the wing is above the runway, drawn as a ruler under the right wingtip
function groundRuler(A) {
  const tip = () => A.onPlane(3.0, 2.0, 5.3), foot = () => { const p = tip(); p.y = A.groundY(); return p; };
  A.rod('gap', { color: C.path, a: tip, b: foot, w: 0.05, label: 'Wing height', sub: () => `${Math.max(0, (tip().y - A.groundY()) / 0.3048).toFixed(0)} ft`, at: () => tip().lerp(foot(), 0.5), dx: 58 });
}
const ball = (b) => ({ l: 'Ball', ball: clamp(b, -1, 1) });

// ---------- the lessons ----------
export const LESSONS = [
  // ===== 1 =====
  {
    id: 'forces', title: 'Lift, weight, thrust and drag', short: 'The four forces', acs: 'PA.I.F.K3',
    oral: [
      { q: 'Your examiner asks: in straight-and-level, unaccelerated flight, how do the four forces compare?', a: 'They are balanced: lift equals weight and thrust equals drag, so nothing changes. If thrust becomes greater than drag, the airplane accelerates until drag has grown to match thrust again, at a higher airspeed.' },
      { q: 'Explain what happens, in order, when you add power and want to stay at the same altitude.', a: 'Thrust increases first. Because thrust is now greater than drag, the airplane accelerates. As airspeed rises, drag rises, and I lower the nose a little (less angle of attack) so lift still equals weight. When drag equals thrust again, the airplane flies steadily at the new, higher airspeed.' },
    ],
    steps: [
      {
        id: 'forces-see', title: 'Four forces in steady flight', view: 'side', cond: ['Straight and level', 'Constant airspeed', 'Arrows show which forces balance, not their true size'],
        setup(A, st) { A.set({ ias: 100, thr: 0.6, pitch: aoaLevel(100), path: 0 }); st.n = 0; },
        gauges: (m) => [{ l: 'Airspeed', v: r0(m.ias), u: 'kt' }, { l: 'Altitude', v: r0(m.alt), u: 'ft' }, { l: 'Vertical speed', v: 0, u: 'fpm' }],
        control: {
          kind: 'steps', labels: ['Show lift', 'Show weight', 'Show thrust', 'Show drag'],
          run(A, st, i) { st.n = i + 1; forces(A, { show: ['lift', 'weight', 'thrust', 'drag'].slice(0, st.n) }); },
          notes: [
            '<b>Lift</b> acts upward, at right angles to the flight path. The wing makes it from the air flowing over it.',
            '<b>Weight</b> pulls straight down, toward the center of the earth, whatever the airplane’s attitude.',
            '<b>Thrust</b> pulls the airplane forward. In the 172 the propeller makes it.',
            '<b>Drag</b> acts backward, along the flight path, opposing the motion.',
          ],
          done: (A, st) => st.n >= 4,
        },
        watch: 'Press the button four times. Each force appears on the airplane with a short definition.',
        why: '<p>In straight-and-level flight at a constant airspeed, the forces balance: lift equals weight and thrust equals drag. Nothing changes because nothing is unbalanced.</p><p>The FAA handbook adds a caution: balanced does not mean the airplane is “resting”. It is moving at a steady speed, and each pair of forces cancels out.</p>',
        remember: 'Steady, level, unaccelerated flight: lift = weight, thrust = drag.',
        src: [s('PHAK5', 'Forces Acting on the Aircraft')],
      },
      {
        id: 'forces-power', title: 'Add power and hold altitude', view: 'side', cond: ['Altitude held (the pilot lowers the nose a little as speed builds)', 'Heading held', 'Time sped up'],
        setup(A, st) {
          A.set({ ias: 100, thr: 0.6, pitch: aoaLevel(100), path: 0 }); st.bal = 0;
          forces(A, { mag: () => ({ lift: 1, weight: 1, thrust: Tn(A.sim.thr, A.sim.ias) / 1.312, drag: Dn(A.sim.ias) / 1.312 }) });
          A.tick((dt, m) => {
            const d = Tn(m.thr, m.ias) - Dn(m.ias); st.diff = d;
            // the order things happen in: the thrust arrow changes at once; the airspeed answers a moment later; drag follows the airspeed
            if (st.thr0 != null && Math.abs(m.thr - st.thr0) > 0.004) { st.lag = 0.9; st.told = false; A.emph('thrust', 1.6); } st.thr0 = m.thr;
            if (st.lag > 0) { st.lag -= dt; return; }
            if (!st.told && Math.abs(d) > 0.04) { st.told = true; A.emph('drag', 2.4); }
            m.ias = clamp(m.ias + d * 6 * dt, 50, 130); m.pitch = aoaLevel(m.ias); m.aoa = m.pitch;
          });
        },
        gauges: (m, st) => [{ l: 'Airspeed', v: r0(m.ias), u: 'kt' }, { l: 'Thrust vs drag', v: Math.abs(st.diff || 0) < 0.03 ? 'Equal' : st.diff > 0 ? 'Thrust > drag' : 'Drag > thrust', alert: Math.abs(st.diff || 0) >= 0.03 }, { l: 'Altitude', v: r0(m.alt), u: 'ft' }, { l: 'Angle of attack', v: m.aoa.toFixed(1), u: '°' }],
        predict: { q: 'The airplane is in steady, level flight. You push the throttle forward. Which force changes first?', choices: ['Thrust', 'Drag', 'Lift', 'Weight'], answer: 0,
          why: ['Right: the propeller’s pull changes as soon as the power does.', 'Drag depends on airspeed, and the airspeed has not changed yet. Drag rises later, as the airplane speeds up.', 'You are holding altitude, so lift stays equal to weight the whole time.', 'Adding power does not change how heavy the airplane is.'] },
        control: { kind: 'slider', label: 'Throttle', min: 0.6, max: 1, step: 0.01, value: 0.6, fmt: (v) => (v >= 0.99 ? 'Full' : r0((v - 0.6) / 0.4 * 100) + '% above cruise'), ends: ['Cruise', 'Full'], input(A, st, v) { A.set({ thr: v }); }, done: (A, st) => A.sim.thr > 0.9 && Math.abs(st.diff) < 0.03 && A.sim.ias > 115 },
        watch: 'Move the throttle to full. Watch the thrust arrow first, then the airspeed, then the drag arrow.',
        why: '<p>The thrust arrow grew at once. With thrust greater than drag, the airplane accelerated. As the airspeed rose, drag rose with it, until drag matched thrust again. Then the airspeed stopped changing: balanced again, but faster.</p><p>To stay at the same altitude while speeding up, the pilot lowered the nose a little. A faster wing needs a smaller angle of attack to make the same lift.</p>',
        remember: 'Thrust greater than drag means accelerating. The airplane settles at the speed where drag has grown to equal thrust.',
        src: [s('PHAK5', 'Thrust')],
      },
      {
        id: 'forces-less', title: 'Take power away and hold altitude', view: 'side', cond: ['Altitude held (the pilot raises the nose as speed falls)', 'Time sped up'],
        setup(A, st) {
          A.set({ ias: 100, thr: 0.6, pitch: aoaLevel(100), path: 0 });
          forces(A, { mag: () => ({ lift: 1, weight: 1, thrust: Tn(A.sim.thr, A.sim.ias) / 1.312, drag: Dn(A.sim.ias) / 1.312 }) });
          A.tick((dt, m) => {
            const d = Tn(m.thr, m.ias) - Dn(m.ias); st.diff = d;
            // the order things happen in: the thrust arrow changes at once; the airspeed answers a moment later; drag follows the airspeed
            if (st.thr0 != null && Math.abs(m.thr - st.thr0) > 0.004) { st.lag = 0.9; st.told = false; A.emph('thrust', 1.6); } st.thr0 = m.thr;
            if (st.lag > 0) { st.lag -= dt; return; }
            if (!st.told && Math.abs(d) > 0.04) { st.told = true; A.emph('drag', 2.4); }
            m.ias = clamp(m.ias + d * 6 * dt, 50, 130); m.pitch = aoaLevel(m.ias); m.aoa = m.pitch;
          });
        },
        gauges: (m, st) => [{ l: 'Airspeed', v: r0(m.ias), u: 'kt' }, { l: 'Thrust vs drag', v: Math.abs(st.diff || 0) < 0.03 ? 'Equal' : st.diff > 0 ? 'Thrust > drag' : 'Drag > thrust', alert: Math.abs(st.diff || 0) >= 0.03 }, { l: 'Altitude', v: r0(m.alt), u: 'ft' }, { l: 'Angle of attack', v: m.aoa.toFixed(1), u: '°' }],
        predict: { q: 'Now reduce power and keep the altitude the same. What happens next?', choices: ['The airplane slows until drag again equals the smaller thrust', 'Nothing changes: the forces stay balanced', 'The airplane keeps slowing down until it stalls, no matter what'], answer: 0,
          why: ['Right. Drag is now greater than thrust, so the airplane decelerates, and drag falls with the airspeed until the forces balance again.', 'Once thrust is reduced, thrust and drag are no longer equal, so the speed must change.', 'It settles at a new, slower speed. (Very low power could leave it too slow, but a small reduction finds a new balance.)'] },
        control: { kind: 'slider', label: 'Throttle', min: 0.42, max: 0.6, step: 0.01, value: 0.6, rev: true, fmt: (v) => (v >= 0.6 ? 'Cruise' : r0((0.6 - v) / 0.18 * 100) + '% less'), ends: ['Less', 'Cruise'], input(A, st, v) { A.set({ thr: v }); }, done: (A, st) => A.sim.thr < 0.47 && Math.abs(st.diff) < 0.03 && A.sim.ias < 90 },
        watch: 'Bring the power back. Drag is now bigger than thrust: watch the airspeed and the nose.',
        why: '<p>With drag greater than thrust, the airplane slowed. As it slowed, drag shrank until it equaled the smaller thrust, and the airspeed steadied. The nose came up because a slower wing needs a larger angle of attack to keep making enough lift to hold altitude.</p>',
        remember: 'Unbalanced forces change the airplane’s speed or path; balanced forces keep them steady.',
        src: [s('PHAK5', 'Forces Acting on the Aircraft'), s('PHAK5', 'Thrust')],
      },
    ],
  },
  // ===== 2 =====
  {
    id: 'controls', title: 'Pitch, roll, yaw and coordination', short: 'Controls and coordination', acs: 'PA.I.G.K1a, PA.V.A.K2a, PA.IV.C.K6',
    oral: [
      { q: 'Explain adverse yaw and what the pilot does about it.', a: 'When I roll with the ailerons, the down-going aileron on the rising wing makes more lift and more induced drag, so that wing is pulled back and the nose yaws away from the turn. I add rudder in the direction of the turn, at the same time as the aileron, to keep the ball centered.' },
      { q: 'Why does a single-engine airplane like the 172 tend to turn left at high power and low airspeed, and what do you do?', a: 'Four effects: torque reaction from the engine and propeller, the corkscrewing slipstream hitting the left side of the tail, gyroscopic precession, and P-factor, where the descending blade on the right takes a bigger bite at a high angle of attack. They are strongest at high power, low airspeed and high angle of attack, as on takeoff and climb. I hold right rudder to keep the nose straight and the ball centered.' },
      { q: 'What does the elevator trim do, and which way does the trim tab move?', a: 'Trim relieves the control pressure I would otherwise have to hold. The tab moves opposite to the way the elevator needs to go: for nose-up trim the tab moves down, and the air pushing on it holds the elevator trailing edge up.' },
    ],
    steps: [
      {
        id: 'controls-pitch', title: 'Elevator: pitch about the lateral axis', view: 'tail', cond: ['Speed held'],
        setup(A, st) { A.pip({ from: [2.68, 1.6, 0.0], at: [2.0, 1.3, -0.29], fov: 46, label: 'Control wheel' }); A.set({ ias: 100, pitch: 2, path: 0 }); st.p0 = 2; axisRod(A, 'lat'); A.label('elev', { text: 'Elevator', color: C.thrust, at: () => A.box.elevator ? A.box.elevator.clone().applyQuaternion(A.attitude()).add(V(0, 0.5, 0)) : null });
          A.tick((dt, m) => { const e = A.np ? A.np.P.yoke_pitch : m.yoke; m.pitch = clamp(m.pitch + e * 9 * dt, -10, 16); m.path += ((m.pitch - 2) - m.path) * dt * 0.8; }); },
        gauges: (m) => [{ l: 'Pitch attitude', v: m.pitch.toFixed(0), u: '°' }, { l: 'Control wheel', v: m.yoke > 0.05 ? 'Pulled' : m.yoke < -0.05 ? 'Pushed' : 'Centered' }],
        predict: { q: 'You pull the control wheel back. Which way does the elevator’s back edge (trailing edge) move?', choices: ['Up', 'Down', 'It doesn’t move; the whole tail tilts'], answer: 0,
          why: ['Right: pulling back raises the elevator’s trailing edge. The tail is pushed down and the nose pitches up.', 'Down is what pushing forward does.', 'The horizontal stabilizer is fixed in the 172; only the hinged elevator moves.'] },
        control: { kind: 'slider', label: 'Control wheel', min: -1, max: 1, step: 0.05, value: 0, fmt: (v) => (v > 0.05 ? 'Pull ' + r0(v * 100) + '%' : v < -0.05 ? 'Push ' + r0(-v * 100) + '%' : 'Centered'), ends: ['Push', 'Pull'], input(A, st, v) { A.set({ yoke: v }); }, done: (A, st) => Math.abs(A.sim.pitch - st.p0) > 5 },
        watch: 'Pull the wheel back and hold it. First the elevator moves, then the whole airplane pitches about the lateral axis (the dashed line from wingtip to wingtip).',
        why: '<p>Pulling back moved the elevator’s trailing edge up. The air pushed the tail down, and the airplane rotated nose-up about its lateral axis, the line through the center of gravity from wingtip to wingtip. Pushing does the opposite.</p>',
        remember: 'Control wheel back → elevator trailing edge up → tail down → nose up (pitch, lateral axis).',
        src: [s('PHAK6', 'Elevator'), s('PHAK5', 'Axes of an Aircraft')],
      },
      {
        id: 'controls-trim', title: 'Trim away the pressure', view: 'trim', cond: ['Slower speed, same attitude', 'You are holding the wheel back'],
        setup(A, st) { A.set({ ias: 80, pitch: 6, path: 0, yoke: 0.35, trim: 0 }); st.need = 0.6;
          A.label('tab', { text: 'Trim tab', color: C.thrust, at: () => A.box.trimTab ? A.box.trimTab.clone().applyQuaternion(A.attitude()).add(V(-0.35, 0.25, 0.25)) : null });
          A.label('elev', { text: 'Elevator', color: C.lift, at: () => A.box.elevator ? A.box.elevator.clone().applyQuaternion(A.attitude()).add(V(0, 0.12, 0.3)) : null }); },
        inset: (A) => ({ svg: tailSketch({ elev: 10 * 1.6, tab: A.sim.trim * 13 * 2 }), cap: 'The same tail drawn larger: the real tab is small and moves only a few degrees.' }),
        gauges: (m, st) => { const p = Math.abs(st.need - m.trim); return [{ l: 'Pressure you hold', v: p < 0.08 ? 'None' : p < 0.3 ? 'Light' : 'Heavy', alert: p >= 0.3 }, { l: 'Pitch attitude', v: r0(m.pitch), u: '°' }, { l: 'Trim', v: m.trim > 0.03 ? 'Nose up' : m.trim < -0.03 ? 'Nose down' : 'Neutral' }]; },
        predict: { q: 'You are holding back pressure to keep the nose up. You roll the trim wheel nose-up. Which way does the trim tab on the elevator move?', choices: ['Down', 'Up', 'It stays with the elevator'], answer: 0,
          why: ['Right. The tab moves opposite to the elevator. Air pushing up on the lowered tab holds the elevator’s trailing edge up for you.', 'Up is what nose-down trim does.', 'The tab is hinged to the elevator and moves on its own.'] },
        control: { kind: 'slider', label: 'Elevator trim wheel', min: -1, max: 1, step: 0.02, value: 0, fmt: (v) => (v > 0.03 ? 'Nose up' : v < -0.03 ? 'Nose down' : 'Neutral'), ends: ['Nose down', 'Nose up'], input(A, st, v) { A.set({ trim: v }); }, done: (A, st) => Math.abs(A.sim.trim - st.need) < 0.08 },
        watch: 'Roll the trim wheel until the pressure you hold reads None. The elevator stays where it is; the tab moves.',
        why: '<p>The elevator stayed up, holding the same attitude, but now the trim tab holds it there instead of your hand. The tab moved down, opposite to the elevator. With the airplane trimmed, you can relax on the wheel and it keeps the attitude.</p>',
        remember: 'Trim relieves control pressure. For nose-up trim the tab moves down.',
        src: [s('PHAK6', 'Trim Tabs')],
      },
      {
        id: 'controls-roll', title: 'Ailerons: roll about the longitudinal axis', view: 'rear', cond: ['Speed held'],
        setup(A, st) { A.pip({ from: [2.68, 1.6, 0.0], at: [2.0, 1.3, -0.29], fov: 46, label: 'Control wheel' }); A.set({ ias: 100, pitch: 2.5, path: 0, bank: 0 }); axisRod(A, 'lon');
          const ail = (k, side) => A.label(k, { text: side < 0 ? 'Left aileron' : 'Right aileron', color: C.thrust, at: () => A.onPlane(3.9, 2.25, side * 4.6).add(V(0, 0.8, 0)) });
          ail('ailL', -1); ail('ailR', 1);
          A.tick((dt, m) => { const e = A.np ? A.np.P.yoke_roll : m.roll; m.bank = clamp(m.bank + e * 26 * dt, -45, 45); }); },
        gauges: (m) => [{ l: 'Bank', v: Math.abs(r0(m.bank)) + '° ' + (m.bank < -1 ? 'left' : m.bank > 1 ? 'right' : ''), u: '' }, { l: 'Control wheel', v: m.roll < -0.05 ? 'Turned left' : m.roll > 0.05 ? 'Turned right' : 'Level' }],
        predict: { q: 'You turn the control wheel to the left. What does the left aileron do?', choices: ['It goes up', 'It goes down', 'It stays; only the right one moves'], answer: 0,
          why: ['Right. The left aileron rises (less lift on the left wing) and the right one lowers (more lift), so the airplane rolls left.', 'That is the right aileron, on the rising wing.', 'Both move, in opposite directions.'] },
        control: { kind: 'slider', label: 'Control wheel', min: -1, max: 1, step: 0.05, value: 0, fmt: (v) => (v < -0.05 ? 'Left ' + r0(-v * 100) + '%' : v > 0.05 ? 'Right ' + r0(v * 100) + '%' : 'Level'), ends: ['Turn left', 'Turn right'], input(A, st, v) { A.set({ roll: v }); }, done: (A) => Math.abs(A.sim.bank) > 12 },
        watch: 'Turn the wheel. First the ailerons move in opposite directions, then the airplane rolls about the longitudinal axis (the dashed line from nose to tail).',
        why: '<p>Turning the wheel left raised the left aileron and lowered the right one. The right wing made more lift, the left wing less, and the airplane rolled left about its longitudinal axis, the line from nose to tail through the center of gravity.</p>',
        remember: 'Wheel left → left aileron up, right aileron down → roll left (longitudinal axis).',
        src: [s('PHAK6', 'Ailerons'), s('PHAK5', 'Axes of an Aircraft')],
      },
      {
        id: 'controls-yaw', title: 'Rudder: yaw about the vertical axis', view: 'top', cond: ['Wings level', 'Speed held'],
        setup(A, st) { A.set({ ias: 100, pitch: 2.5, path: 0, bank: 0, yaw: 0 }); axisRod(A, 'vert'); A.label('rud', { text: 'Rudder', color: C.thrust, at: () => A.box.rudder ? A.box.rudder.clone().applyQuaternion(A.attitude()).add(V(-0.6, 1.2, 0)) : null });
          A.tick((dt, m) => { const e = A.np ? A.np.P.rudder : m.rud; m.yaw = clamp(m.yaw + e * 9 * dt, -30, 30); }); },
        gauges: (m) => [{ l: 'Nose has turned', v: Math.abs(r0(m.yaw)) + '° ' + (m.yaw < -0.5 ? 'left' : m.yaw > 0.5 ? 'right' : ''), u: '' }, { l: 'Pedals', v: m.rud < -0.05 ? 'Left pressed' : m.rud > 0.05 ? 'Right pressed' : 'Even' }],
        predict: { q: 'You press the left rudder pedal. Which way does the nose move?', choices: ['Left', 'Right', 'Up'], answer: 0,
          why: ['Right. The rudder’s trailing edge moves left, the tail is pushed right, and the nose yaws left.', 'The nose goes the way of the pedal you press.', 'Up is pitch, from the elevator.'] },
        control: { kind: 'slider', label: 'Rudder pedals', min: -1, max: 1, step: 0.05, value: 0, fmt: (v) => (v < -0.05 ? 'Left ' + r0(-v * 100) + '%' : v > 0.05 ? 'Right ' + r0(v * 100) + '%' : 'Even'), ends: ['Left pedal', 'Right pedal'], input(A, st, v) { A.set({ rud: v }); }, done: (A) => Math.abs(A.sim.yaw) > 6 },
        watch: 'Press a pedal. The rudder swings first, then the nose yaws about the vertical axis (the dashed line straight up through the airplane).',
        why: '<p>The left pedal swung the rudder’s trailing edge to the left. The air pushed the tail right and the nose yawed left, about the vertical axis. The rudder doesn’t turn the airplane by itself; it controls yaw, and its main job in a turn is keeping the airplane coordinated.</p>',
        remember: 'Left pedal → rudder left → nose yaws left (vertical axis).',
        src: [s('PHAK6', 'Rudder'), s('PHAK5', 'Axes of an Aircraft')],
      },
      {
        id: 'controls-adverse', title: 'Adverse yaw, and the coordinated turn', view: 'toprear', cond: ['Rolling into a 20° left turn', 'Watch the nose and the ball'],
        setup(A, st) {
          A.set({ ias: 100, pitch: 2.5, path: 0, bank: 0, yaw: 0, roll: 0, rud: 0 }); st.run = null; st.seen = 0;
          A.rod('nose', { color: C.path, a: () => A.onPlane(-0.2, 1.45, 0), b: () => A.onPlane(-0.2, 1.45, 0).addScaledVector(A.axes().fwd, 9), w: 0.045, label: 'Where the nose points', dy: -14 });
          A.tick((dt, m) => {
            if (!st.run) return; const r = st.run; r.t += dt; const t = r.t;
            const k = clamp(t / 1.6, 0, 1);
            m.roll = t < 1.6 ? -0.7 : t < 2.4 ? 0.15 : 0; m.bank = -20 * (1 - Math.cos(Math.PI * k)) / 2;
            if (r.rudder) { m.rud = t < 1.8 ? -0.45 : -0.08; m.yaw = -3.2 * Math.max(0, t - 0.5); m.ball = 0; }
            else { const bump = Math.sin(Math.PI * clamp(t / 2.2, 0, 1)); m.rud = 0; m.yaw = 7 * bump - 2.4 * Math.max(0, t - 1.8); m.ball = -0.8 * bump; }
            if (t > 4.2) { st.run = null; st.seen |= r.rudder ? 2 : 1; m.roll = 0; }
          });
        },
        gauges: (m) => [{ l: 'Bank', v: Math.abs(r0(m.bank)) + '° ' + (m.bank < -1 ? 'left' : ''), u: '' }, { l: 'Nose went', v: Math.abs(m.yaw) < 0.5 ? 'Straight' : (m.yaw > 0 ? 'Right ' : 'Left ') + Math.abs(m.yaw).toFixed(0) + '°' }, ball(m.ball)],
        predict: { q: 'You roll into a left turn using only the ailerons, with your feet flat. Which way does the nose first swing?', choices: ['Right, away from the turn', 'Left, into the turn', 'It doesn’t move until the airplane is banked'], answer: 0,
          why: ['Right. That is adverse yaw: the rising right wing has more lift and more induced drag, so it is pulled back and the nose swings right for a moment.', 'With the rudder used too, the nose swings left with the roll. Without it, the drag on the rising wing swings it the other way first.', 'The yaw starts with the aileron deflection, as the roll begins.'] },
        control: { kind: 'steps', labels: ['Roll left, ailerons only', 'Roll left with left rudder'],
          run(A, st, i) { A.set({ bank: 0, yaw: 0, ball: 0 }); st.run = { t: 0, rudder: i === 1 }; },
          notes: ['Watch the magenta line: the nose swings right as you roll left, and the ball slides off center.', 'Now the rudder goes in with the aileron: the nose leads into the turn and the ball stays centered.'],
          busy: (A, st) => !!st.run, done: (A, st) => st.seen === 3 },
        watch: 'Roll left twice: once with ailerons only, once with left rudder added at the same time.',
        why: '<p>With ailerons alone, the nose first swung right, away from the turn. The lowered right aileron makes more lift and more induced drag, and the extra drag pulls the right wing back. That is <b>adverse yaw</b>. The ball in the turn coordinator slid off center, showing the airplane was not coordinated.</p><p>Adding left rudder with the aileron canceled the adverse yaw. The nose led into the turn and the ball stayed in the middle. That is a coordinated turn.</p>',
        remember: 'Use rudder with aileron in the direction of the turn. Ball centered = coordinated.',
        src: [s('PHAK6', 'Adverse Yaw'), s('AFH5', 'Coordinated Flight')],
      },
      {
        id: 'controls-left', title: 'The left-turning tendencies', view: 'top', cond: ['Full power', 'Slow, nose high climb (about 70 knots)', 'Wings level'],
        setup(A, st) { A.pip({ from: [2.68, 1.6, 0.0], at: [2.0, 1.3, -0.29], fov: 46, label: 'Control wheel' }); A.set({ ias: 70, thr: 1, pitch: 11, path: 6, bank: 0, yaw: 0, rud: 0 }); st.ok = 0;
          A.rod('nose', { color: C.path, a: () => A.onPlane(-0.2, 1.45, 0), b: () => A.onPlane(-0.2, 1.45, 0).addScaledVector(A.axes().fwd, 9), w: 0.045, label: 'Nose', dy: -14 });
          A.rod('straight', { color: '#6A757C', a: () => V(0.3, 0.25, 0), b: () => V(9.3, 0.25, 0), w: 0.03, dashed: true, label: 'Straight ahead', dy: 14 });
          A.tick((dt, m) => { const pedal = A.np ? A.np.P.rudder : m.rud; const rate = -2.6 * (1 - pedal / 0.36); m.yaw = clamp(m.yaw + rate * dt, -25, 25); m.ball = clamp((0.36 - pedal) * 1.6, -1, 1); /* not enough right rudder: the nose yaws left and the ball sits right (step on the ball: PHAK 8-18) */ st.rate = rate; if (Math.abs(rate) < 0.35) m.yaw *= Math.exp(-dt * 0.6); st.ok = Math.abs(rate) < 0.35 ? st.ok + dt : 0; }); },
        gauges: (m, st) => [{ l: 'Nose drifting', v: Math.abs(st.rate || 0) < 0.35 ? 'Holding straight' : (st.rate < 0 ? 'Left' : 'Right'), alert: Math.abs(st.rate || 0) >= 0.35 }, ball(m.ball), { l: 'Right rudder', v: r0(m.rud * 100) + '%' }],
        predict: { q: 'Full power, low airspeed and a high nose, like the climb after takeoff. With your feet off the pedals, which way does the nose want to go?', choices: ['Left', 'Right', 'Straight; the propeller has no effect'], answer: 0,
          why: ['Right. Torque, the corkscrewing slipstream, gyroscopic effect and P-factor all pull the nose left in a single-engine airplane whose propeller turns clockwise as seen from the seat.', 'The effects in the 172 all act to the left; you correct with right rudder.', 'They are strongest at exactly this moment: high power, low airspeed, high angle of attack.'] },
        control: { kind: 'slider', label: 'Right rudder', min: 0, max: 0.8, step: 0.02, value: 0, fmt: (v) => r0(v * 100) + '%', ends: ['None', 'Lots'], input(A, st, v) { A.set({ rud: v }); }, done: (A, st) => st.ok > 1.2 },
        watch: 'The nose is creeping left of the dashed line. Add right rudder until it holds straight and the ball centers.',
        why: '<p>Four things push the nose left at high power and low speed:</p><ul><li><b>Torque reaction</b>: the engine turns the propeller one way, and the airplane is pushed the other way.</li><li><b>Corkscrew (spiraling slipstream)</b>: the propeller’s twisting slipstream strikes the left side of the vertical tail.</li><li><b>Gyroscopic action</b> of the spinning propeller when the nose pitches or yaws.</li><li><b>P-factor</b>: at a high angle of attack the descending blade, on the right, takes a bigger bite of air than the rising one.</li></ul><p>They are strongest at high power, low airspeed and high angle of attack: takeoff, climb and power-on stalls. Right rudder keeps the airplane straight and coordinated.</p>',
        remember: 'High power, low speed, high angle of attack: expect the nose to go left, and hold right rudder.',
        src: [s('PHAK5', 'Torque and P-Factor'), s('AFH6', 'Normal Takeoff')],
      },
      {
        id: 'controls-stability', title: 'Stability: the airplane returns to trim', view: 'side', cond: ['Trimmed for level flight', 'Hands off the controls after the gust', 'Time sped up'],
        setup(A, st) { A.set({ ias: 100, pitch: 2.5, path: 0 }); st.t = -1;
          A.label('cg', { text: 'Center of gravity', color: C.weight, at: () => A.onPlane(2.75, 1.45, 0), dy: 18 });
          A.label('cl', { text: 'Center of lift', color: C.lift, at: () => A.onPlane(3.3, 2.15, 0), dy: -16 });
          A.arrow('tail', { color: C.drag, label: 'Tail-down force', from: () => A.onPlane(7.6, 1.9, 0), dir: () => A.axes().up.clone().negate(), len: () => 1.1, w: 0.05, dy: 14 });
          A.tick((dt, m) => { if (st.t < 0) return; st.t += dt; const t = st.t; m.pitch = 2.5 + 9 * Math.exp(-t / 3.2) * Math.cos(t * 1.25); m.path = (m.pitch - 2.5) * 0.65; m.ias = 100 - 14 * Math.exp(-t / 3.2) * Math.sin(t * 1.25); m.alt = 3500 + 40 * Math.exp(-t / 3.2) * (1 - Math.cos(t * 1.25)); if (t > 9) { st.t = -2; m.pitch = 2.5; m.path = 0; m.ias = 100; m.alt = 3500; } }); },
        gauges: (m) => [{ l: 'Pitch attitude', v: m.pitch.toFixed(0), u: '°' }, { l: 'Airspeed', v: r0(m.ias), u: 'kt' }],
        predict: { q: 'The 172 is trimmed for level flight. A gust pitches the nose up and you let go. What does it tend to do?', choices: ['Return toward its trimmed attitude, perhaps after a few smaller swings', 'Keep pitching up further and further', 'Stay at the new, higher attitude'], answer: 0,
          why: ['Right. That is positive stability: the initial tendency is back toward where it was trimmed (static stability), and the swings get smaller over time (dynamic stability).', 'That would be an unstable airplane. Trainers are designed to be stable about the lateral axis.', 'That would be neutral stability: no tendency either way.'] },
        control: { kind: 'steps', labels: ['Let a gust pitch the nose up'], run(A, st) { st.t = 0; }, notes: ['Hands off. The nose rises, speed falls, the nose drops back, and each swing is smaller.'], busy: (A, st) => st.t >= 0, done: (A, st) => st.t === -2 },
        watch: 'Press the button, then watch the nose and the airspeed with nobody touching the controls.',
        why: '<p>The 172 is built nose-heavy: its center of gravity is ahead of the wing’s center of lift, and the horizontal tail pushes down to balance it. When the gust pitched the nose up, the airplane slowed; with less airspeed the tail pushed down less, and the nose dropped back. It overshot a little, then each swing got smaller. That is longitudinal stability.</p><p>The 172 is stable in roll as well (dihedral: the wingtips are higher than the roots) and in yaw (the fin and the fuselage behind the center of gravity act like a weathervane).</p>',
        remember: 'Center of gravity ahead of the center of lift plus a tail-down force makes the airplane want to return to its trimmed attitude.',
        src: [s('PHAK5', 'Longitudinal Stability (Pitching)'), s('PHAK5', 'Static Stability')],
      },
    ],
  },
  // ===== 3 =====
  {
    id: 'aoa', title: 'Angle of attack and relative wind', short: 'Angle of attack', acs: 'PA.VII.A.K1',
    oral: [
      { q: 'Define angle of attack, and say how it differs from pitch attitude.', a: 'Angle of attack is the acute angle between the wing’s chord line and the relative wind, which comes from the direction opposite the flight path. Pitch attitude is the angle between the airplane’s longitudinal axis and the horizon. The same pitch attitude can come with very different angles of attack, depending on where the airplane is actually going.' },
      { q: 'An airplane is in a nose-level attitude but descending steeply. Is its angle of attack small or large? Why?', a: 'Large. The relative wind comes from below, opposite the descending flight path, so the angle between the chord line and the relative wind is big even though the nose is level.' },
    ],
    steps: [
      {
        id: 'aoa-lines', title: 'Four lines, one at a time', view: 'wing', cond: ['A gentle climb', 'Nose 8° up, flight path 3° up'],
        setup(A, st) { A.set({ ias: 85, pitch: 8, path: 3, thr: 0.9 }); st.show = {}; },
        inset: (A, st) => ({ svg: wingSection({ pitch: 8, path: 3, show: st.show }), cap: 'An enlarged slice through the wing, nose to the right. The same lines are drawn at the wingtip on the airplane.' }),
        control: { kind: 'steps', labels: ['Show the chord line', 'Show the flight path', 'Show the relative wind', 'Show the horizon'],
          run(A, st, i) { st.show = { ...st.show, [['chord', 'path', 'rw', 'hor'][i]]: true }; wingLines(A, st.show); },
          notes: ['<b>Chord line</b>: a straight line through the wing from the leading edge to the trailing edge.', '<b>Flight path</b>: the direction the airplane is actually moving.', '<b>Relative wind</b>: the airflow the wing meets. It is parallel to the flight path and comes from the opposite direction.', '<b>Horizon</b>: the level reference for pitch attitude, how far the nose is above or below level.'],
          done: (A, st) => Object.keys(st.show).length === 4 },
        watch: 'Show the four lines one at a time and read each definition.',
        why: '<p>Two of these lines belong to the wing and the air: the chord line and the relative wind. The relative wind always comes straight at the airplane from wherever it is heading, so it follows the flight path, not the way the nose points.</p><p>The horizon is a different reference: it tells you the pitch attitude.</p>',
        remember: 'The relative wind is opposite the flight path, not opposite the nose.',
        src: [s('PHAK4', 'Airfoil Design'), s('PHAK5', 'Lift')],
      },
      {
        id: 'aoa-pick', title: 'Which two lines form the angle of attack?', view: 'wing', cond: ['Same climb: nose 8° up, flight path 3° up'],
        setup(A, st) { A.set({ ias: 85, pitch: 8, path: 3 }); st.pick = []; st.mark = null; wingLines(A, { chord: true, path: true, rw: true, hor: true, angle: () => !!st.mark && st.right }); },
        inset: (A, st) => ({ svg: wingSection({ pitch: 8, path: 3, show: { chord: true, path: true, rw: true, hor: true, aoa: !!st.mark && st.right }, pickable: !st.mark, pick: st.pick, mark: st.mark }), cap: 'Click or tap two lines on this card.' }),
        insetPick(A, st, key) { if (st.mark) return; const i = st.pick.indexOf(key); if (i >= 0) st.pick.splice(i, 1); else { st.pick.push(key); if (st.pick.length > 2) st.pick.shift(); } },
        control: { kind: 'check', label: 'Check my two lines', ready: (A, st) => st.pick.length === 2,
          run(A, st) { const ok = st.pick.includes('chord') && st.pick.includes('rw'); st.right = ok; st.mark = {}; for (const k of st.pick) st.mark[k] = ['chord', 'rw'].includes(k) ? 'ok' : 'no'; if (!ok) { st.mark.chord = st.mark.chord || 'ok'; st.mark.rw = st.mark.rw || 'ok'; } st.right = true; st.firstTry = ok; },
          result: (A, st) => (st.firstTry ? '<p class="verdict ok">Right: the chord line and the relative wind.</p>' : '<p class="verdict no">Not quite. The two lines are the chord line and the relative wind (green). The horizon gives pitch attitude, and the flight path only tells you where the relative wind comes from.</p>'),
          done: (A, st) => !!st.mark },
        watch: 'Select the two lines whose angle between them is the angle of attack, then check.',
        why: '<p>The FAA defines angle of attack as the acute angle between the chord line of the airfoil and the direction of the relative wind. Here the nose is 8° up and the airplane is climbing at 3°, so the angle of attack is 5°. The 8° to the horizon is the pitch attitude, a different angle.</p>',
        remember: 'Angle of attack = angle between the chord line and the relative wind.',
        src: [s('PHAK5', 'Lift')],
      },
      {
        id: 'aoa-compare', title: 'Same nose attitude, different flight paths', view: 'pair', cond: ['Both noses 6° up', 'Only the flight path differs', 'Same camera angle for both'],
        setup(A, st) { st.bPath = -6; st.reveal = false; A.set({ ias: 70, pitch: 6, path: 0, thr: 0.25 }); pairScene(A, st, { a: { pitch: 6, path: 0 }, b: { pitch: 6, path: -6 }, labels: ['A: level', 'B: descending'], reveal: () => st.reveal }); },
        predict: { q: 'Both noses are 6° above the horizon. A flies level; B is descending. Which wing has the larger angle of attack?', choices: ['B, the one descending', 'A, the one flying level', 'They are the same, because the noses are the same'], answer: 0,
          why: ['Right. B’s relative wind comes up from below, opposite its descending path, so the angle between its chord line and the relative wind is larger: 12° instead of 6°.', 'A’s relative wind comes straight from ahead, so its angle of attack equals its 6° pitch attitude. B’s is larger.', 'Pitch attitude is measured from the horizon. Angle of attack is measured from the relative wind, which depends on the flight path.'] },
        onTry(A, st) { st.reveal = true; st.pairMark(); },
        control: { kind: 'slider', label: 'Airplane B’s flight path', min: -10, max: 4, step: 1, value: -6, fmt: (v) => (v < 0 ? -v + '° down' : v > 0 ? v + '° up' : 'level'), ends: ['Descending', 'Climbing'], input(A, st, v) { st.bPath = v; st.moved = true; const x = A.comparing; if (x) { x.b.path = v; x.labels[1] = 'B: ' + (v < 0 ? 'descending' : v > 0 ? 'climbing' : 'level'); st.pairMark(); } }, done: (A, st) => !!st.moved },
        watch: 'The angles are now drawn on both airplanes. Move B’s flight path and watch its angle of attack change while its nose stays put.',
        why: '<p>With the nose fixed at 6°, B’s angle of attack is 6° minus its flight path angle: 12° when descending at 6°, 6° in level flight, 2° when climbing at 4°. The nose attitude alone can’t tell you the angle of attack; you also need to know where the airplane is going.</p>',
        remember: 'Same pitch attitude does not mean same angle of attack. Look at the flight path.',
        src: [s('PHAK5', 'Lift'), s('PHAK5', 'Stalls')],
      },
    ],
  },
  // ===== 4 =====
  {
    id: 'drag', title: 'Airspeed and drag', short: 'Airspeed and drag', acs: 'PA.I.F.K3',
    oral: [
      { q: 'Explain why total drag is high at both low and high airspeeds.', a: 'Total drag is parasite drag plus induced drag. Parasite drag, from the airplane pushing through the air, grows with the square of airspeed, so it dominates when fast. Induced drag, the cost of making lift, is largest at low airspeed and high angle of attack, so it dominates when slow. Their sum is least in between, at the speed for the best lift-to-drag ratio.' },
    ],
    steps: [
      {
        id: 'drag-slow', title: 'Slow down: which drag grows?', view: 'side', cond: ['Level flight: the pilot sets pitch and power to hold altitude', 'Curve shape is illustrative'], liveInset: true,
        setup(A, st) { A.set({ ias: 100, pitch: aoaLevel(100), path: 0 }); dragScene(A, st); },
        inset: (A, st) => ({ svg: dragGraph({ v: A.sim.ias, show: { par: true, ind: true, tot: true } }), cap: 'Drag against airspeed. Drag the line on the graph, or use the slider: the airplane follows.' }),
        insetDrag: (A, st, v) => setDragSpeed(A, st, v),
        gauges: (m) => dragGauges(m),
        predict: { q: 'You slow the airplane toward 55 knots and hold altitude. Which kind of drag gets much bigger?', choices: ['Induced drag', 'Parasite drag', 'Neither; drag always falls when you slow down'], answer: 0,
          why: ['Right. To hold altitude at low speed the wing needs a high angle of attack, and induced drag, the by-product of making lift, grows.', 'Parasite drag falls as you slow down: there is less air to push through each second.', 'Total drag falls at first, but at low speed induced drag grows faster than parasite drag shrinks, so total drag rises again.'] },
        control: { kind: 'slider', label: 'Airspeed', min: 50, max: 130, step: 1, value: 100, fmt: (v) => v + ' kt', ends: ['Slow', 'Fast'], bind: 'ias', input(A, st, v) { setDragSpeed(A, st, v); }, done: (A) => A.sim.ias <= 60 },
        watch: 'Slow the airplane below 60 knots. Watch the two drag arrows, the wingtip swirls and the curves.',
        why: '<p>Slowing down while holding altitude made the induced drag arrow and its curve climb steeply. The wing had to work at a high angle of attack, which strengthens the wingtip vortices and the downwash behind the wing: that is induced drag. Meanwhile parasite drag shrank.</p>',
        remember: 'Induced drag is greatest at low airspeed (high angle of attack).',
        src: [s('PHAK5', 'Induced Drag'), s('PHAK5', 'Wingtip Vortices')],
      },
      {
        id: 'drag-fast', title: 'Speed up: which drag grows?', view: 'side', cond: ['Level flight', 'Curve shape is illustrative'], liveInset: true,
        setup(A, st) { A.set({ ias: 80, pitch: aoaLevel(80), path: 0 }); dragScene(A, st); setDragSpeed(A, st, 80); },
        inset: (A, st) => ({ svg: dragGraph({ v: A.sim.ias }), cap: 'Drag against airspeed. Drag on the graph or use the slider.' }),
        insetDrag: (A, st, v) => setDragSpeed(A, st, v),
        gauges: (m) => dragGauges(m),
        predict: { q: 'Now speed up toward 120 knots, still level. Which kind of drag dominates?', choices: ['Parasite drag', 'Induced drag', 'They stay equal'], answer: 0,
          why: ['Right. Parasite drag (form, skin friction and interference drag) grows with the square of airspeed.', 'Induced drag falls as speed rises, because the wing needs less angle of attack.', 'They are equal at only one speed, near the bottom of the total-drag curve.'] },
        control: { kind: 'slider', label: 'Airspeed', min: 50, max: 130, step: 1, value: 80, fmt: (v) => v + ' kt', ends: ['Slow', 'Fast'], input(A, st, v) { setDragSpeed(A, st, v); }, done: (A) => A.sim.ias >= 118 },
        watch: 'Speed up past 118 knots and watch the parasite drag arrow and curve.',
        why: '<p>At high speed the parasite drag arrow dominated. Parasite drag is the drag of moving the airplane’s shape through the air: <b>form drag</b>, <b>skin friction</b> and <b>interference drag</b> where parts meet. Double the airspeed and it becomes about four times as large.</p>',
        remember: 'Parasite drag grows with the square of the airspeed.',
        src: [s('PHAK5', 'Parasite Drag')],
      },
      {
        id: 'drag-min', title: 'Find the least total drag', view: 'side', cond: ['Level flight', 'Curve shape is illustrative; the low point is placed at the 172S best-glide speed'], liveInset: true,
        setup(A, st) { A.set({ ias: 110, pitch: aoaLevel(110), path: 0 }); dragScene(A, st); setDragSpeed(A, st, 110); st.hold = 0; },
        inset: (A, st) => ({ svg: dragGraph({ v: A.sim.ias, min: st.hold > 0.8 }), cap: 'Find the bottom of the black total-drag curve.' }),
        insetDrag: (A, st, v) => setDragSpeed(A, st, v),
        gauges: (m) => dragGauges(m),
        predict: { q: 'Where on the speed range is total drag the lowest?', choices: ['In between, where induced and parasite drag are about equal', 'At the slowest speed', 'At the fastest speed'], answer: 0,
          why: ['Right. The two kinds trade off, and their sum is least where they cross.', 'At the slowest speed induced drag is at its largest.', 'At the fastest speed parasite drag is at its largest.'] },
        control: { kind: 'slider', label: 'Airspeed', min: 50, max: 130, step: 1, value: 110, fmt: (v) => v + ' kt', ends: ['Slow', 'Fast'], input(A, st, v) { setDragSpeed(A, st, v); }, done: (A, st) => st.hold > 0.8 },
        tick(A, st, dt) { st.hold = Math.abs(A.sim.ias - 68) <= 3 ? st.hold + dt : 0; },
        watch: 'Move the airspeed until the total-drag dot sits at the bottom of the black curve, and hold it there.',
        why: '<p>Total drag was least where the two curves crossed. That speed gives the best lift-to-drag ratio (L/D max). In this lesson the low point is drawn at 68 knots, the 172S best-glide speed in its POH, because gliding farthest happens at L/D max. Your own airplane’s handbook gives its speed.</p><p>Faster than that, parasite drag makes total drag rise; slower, induced drag does.</p>',
        remember: 'Total drag = parasite + induced, least at the L/D max speed, and it rises on both sides.',
        src: [s('PHAK5', 'Lift/Drag Ratio'), s('POH', 'Section 3, Engine failure: maximum glide 68 KIAS')],
      },
    ],
  },
  // ===== 5 =====
  {
    id: 'turns', title: 'Turns, load factor and stall speed', short: 'Turns and load factor', acs: 'PA.V.A.K2a–e',
    oral: [
      { q: 'Why does a level turn need more lift than straight flight?', a: 'In a bank, lift tilts with the wings. Part of it, the horizontal component, pulls the airplane around the turn, so only the vertical component holds it up. To keep the vertical component equal to the weight, total lift has to increase, so I add back pressure to increase the angle of attack (and power to hold airspeed).' },
      { q: 'What is load factor, and how does it change the stall speed?', a: 'Load factor is the lift the wings carry divided by the airplane’s weight, in Gs. In a level coordinated 60° bank it is 2 G. Stall speed rises with load factor; at 2 G it is about 41 percent higher than in level flight. The stall still happens at the same critical angle of attack, just at a higher airspeed.' },
    ],
    steps: [
      {
        id: 'turns-tilt', title: 'Bank without adding lift', view: 'rear', cond: ['Total lift held the same (same angle of attack and airspeed)', 'Coordinated'], liveInset: true,
        setup(A, st) { A.set({ ias: 95, pitch: 3, path: 0, bank: 0 }); turnScene(A, st, () => 1, () => st.parts); st.parts = false;
          A.tick((dt, m) => { const n = 1; m.vsi = -(1 - Math.cos(m.bank * D2R)) * 3000; m.path = (m.vsi / 60) / (m.ias * 1.689) / D2R; m.pitch = 3 + m.path; m.alt += (m.vsi / 60) * dt * 3; m.g = n; }); },
        onTry(A, st) { st.parts = true; A.emph('vert', 2.4); },
        inset: (A) => ({ svg: bankLift({ bank: A.sim.bank, lift: 1, level: false }) }),
        gauges: (m) => [{ l: 'Bank', v: r0(m.bank), u: '°' }, { l: 'Vertical speed', v: r0(m.vsi / 10) * 10, u: 'fpm', alert: m.vsi < -50 }, { l: 'Altitude', v: r0(m.alt / 10) * 10, u: 'ft' }],
        predict: { q: 'You bank to 30° but keep exactly the same total lift. What happens to your altitude?', choices: ['It starts to decrease', 'It stays the same', 'It increases'], answer: 0,
          why: ['Right. The tilted lift has a smaller vertical part, now less than the weight, so the airplane starts to descend.', 'Only if you add lift. With the same lift, its vertical part is smaller than the weight.', 'Nothing here adds upward force.'] },
        control: { kind: 'slider', label: 'Bank', min: 0, max: 60, step: 1, value: 0, fmt: (v) => v + '°', ends: ['Level', '60°'], input(A, st, v) { A.set({ bank: v }); }, done: (A) => A.sim.bank >= 30 },
        watch: 'Bank to 30° or more. Watch the dashed vertical part of the lift arrow compared with the weight.',
        why: '<p>Lift acts at right angles to the wings, so it tilted with the bank. Its horizontal part pulls the airplane around the turn; its vertical part is what still holds the airplane up. With the same total lift, that vertical part became smaller than the weight, and the airplane started to sink.</p>',
        remember: 'In a bank, only the vertical component of lift opposes weight.',
        src: [s('PHAK5', 'Forces in Turns')],
      },
      {
        id: 'turns-level', title: 'A level, coordinated turn', view: 'rear', cond: ['Altitude held', 'Coordinated (ball centered)', 'Airspeed held with power'], liveInset: true,
        setup(A, st) { A.set({ ias: 95, pitch: 3, path: 0, bank: 0, vsi: 0, alt: 3500 }); turnScene(A, st, () => 1 / Math.cos(A.sim.bank * D2R), () => st.parts); st.parts = false;
          A.tick((dt, m) => { m.g = 1 / Math.cos(m.bank * D2R); m.vsi = 0; m.pitch = 3 + (m.g - 1) * 2.5; }); },
        onTry(A, st) { st.parts = true; A.emph('vert', 2.4); },
        inset: (A) => ({ svg: bankLift({ bank: A.sim.bank, lift: 1 / Math.cos(A.sim.bank * D2R) }) }),
        gauges: (m) => [{ l: 'Bank', v: r0(m.bank), u: '°' }, { l: 'Load factor', v: m.g.toFixed(2), u: 'G' }, { l: 'Vertical speed', v: 0, u: 'fpm' }],
        predict: { q: 'To hold altitude in a coordinated 60° bank, how much lift must the wings make compared with level flight?', choices: ['Twice as much', 'The same', 'About 1.2 times as much'], answer: 0,
          why: ['Right. At 60° the vertical part is half of the total, so total lift must be twice the weight: a load factor of 2 G.', 'Then the vertical part would be only half the weight and the airplane would descend.', '1.2 times is about right for 35°, not 60°.'] },
        control: { kind: 'slider', label: 'Bank', min: 0, max: 60, step: 1, value: 0, fmt: (v) => v + '°', ends: ['Level', '60°'], input(A, st, v) { A.set({ bank: v }); }, done: (A) => A.sim.bank >= 55 },
        watch: 'Bank steeper while the airplane holds altitude. Watch the lift arrow grow and the load factor climb.',
        why: '<p>To hold altitude the lift had to grow until its vertical part equaled the weight again. The pilot does this by increasing the angle of attack with back pressure, and adds power to hold the airspeed. The extra lift is felt as load factor: 1.15 G at 30°, 1.41 G at 45°, 2 G at 60°. The load factor in a level turn is 1 divided by the cosine of the bank angle.</p><p>Load factor is also why maneuvering speed matters. The 172S POH gives V<sub>A</sub> as 105 KIAS at 2,550 lb, but only 90 KIAS at 1,900 lb: a lighter airplane has a lower maneuvering speed.</p>',
        remember: 'Level turn: more bank needs more lift. 60° bank = 2 G.',
        src: [s('PHAK5', 'Forces in Turns'), s('AFH5', 'Angle of Attack'), s('POH', 'Section 2, Airspeed Limitations')],
      },
      {
        id: 'turns-stall', title: 'Why stall speed rises in a steep turn', view: 'rear', cond: ['Level, coordinated turn', 'Flaps up', 'Stall speeds computed from the 172S’s 48 KIAS (bottom of the green arc) and the AFH’s 41% at 2 G'], liveInset: true,
        setup(A, st) { A.set({ ias: 80, pitch: 4, path: 0, bank: 0 }); turnScene(A, st, () => 1 / Math.cos(A.sim.bank * D2R));
          A.tick((dt, m) => { m.g = 1 / Math.cos(m.bank * D2R); m.vstall = VS1 * Math.sqrt(m.g); m.pitch = 4 + (m.g - 1) * 3; }); },
        inset: (A) => ({ svg: bankLift({ bank: A.sim.bank, lift: 1 / Math.cos(A.sim.bank * D2R) }) }),
        gauges: (m) => [{ l: 'Bank', v: r0(m.bank), u: '°' }, { l: 'Load factor', v: m.g.toFixed(2), u: 'G' }, { l: 'Stall speed', v: r0(m.vstall || VS1), u: 'KIAS', alert: (m.vstall || VS1) > m.ias - 12 }, { l: 'Airspeed', v: r0(m.ias), u: 'KIAS' }],
        predict: { q: 'Flying at 80 knots, you steepen a level turn to 60°. What happens to the airspeed at which the wing would stall?', choices: ['It rises, by about 41 percent', 'It stays at the wings-level stall speed', 'It falls, because the turn helps'], answer: 0,
          why: ['Right. At 2 G the stall speed is about 1.41 times the wings-level value: 48 becomes about 68 KIAS in the 172S, flaps up.', 'The critical angle of attack stays the same, but the wing reaches it at a higher airspeed because it has to make twice the lift.', 'The extra load makes it higher, not lower.'] },
        control: { kind: 'slider', label: 'Bank', min: 0, max: 60, step: 1, value: 0, fmt: (v) => v + '°', ends: ['Level', '60°'], input(A, st, v) { A.set({ bank: v }); }, done: (A) => A.sim.bank >= 55 },
        watch: 'Steepen the turn and watch the stall speed climb toward your 80 knots.',
        why: '<p>The wing still stalls at the same critical angle of attack. But in a steep level turn it must make more lift, so it needs a larger angle of attack at any given speed, and it reaches the critical angle at a higher airspeed. The FAA handbook’s example: in a coordinated, level 60° bank the load factor is 2 G and the airplane stalls at a speed 41 percent higher than its 1 G stall speed. The stall speed grows with the square root of the load factor (√2 ≈ 1.41).</p><p>A stall above 1 G like this is called an accelerated stall. It is one reason steep turns close to the ground are risky.</p>',
        remember: 'Stall speed rises with load factor: about +41% at 60° bank (2 G).',
        src: [s('AFH5', 'Angle of Attack'), s('AFH5', 'Accelerated Stalls'), s('POH', 'Section 2, Airspeed Indicator Markings')],
      },
    ],
  },
  // ===== 6 =====
  {
    id: 'stalls', title: 'Slow flight and stalls', short: 'Slow flight and stalls', acs: 'PA.VII.A.K1, PA.VII.B.K1–K4',
    oral: [
      { q: 'What causes a stall, and can an airplane stall at a high airspeed?', a: 'A wing stalls when it exceeds its critical angle of attack: the airflow separates from the upper surface and lift drops sharply. Yes. The critical angle doesn’t depend on airspeed, attitude or power, so it can be exceeded at any airspeed, for example in a steep turn or an abrupt pull-up.' },
      { q: 'What is the first and most important step in recovering from a stall?', a: 'Reduce the angle of attack: lower the nose with forward pressure until the wing is flying again. Then level the wings, add power as needed, and return to the desired flight path.' },
    ],
    steps: [
      {
        id: 'stalls-cues', title: 'Raise the angle of attack to a stall', view: 'wing', cond: ['Power at idle', 'Holding altitude as long as the wing can', 'Airflow and lift curve are illustrations; this wing’s critical angle is drawn at 16°'], liveInset: true,
        setup(A, st) { A.set({ ias: 90, thr: 0.15, pitch: aoaLevel(90), path: 0 }); st.aoa = 3;
          wingLines(A, { chord: true, rw: true, hor: true, angle: true, flow: true });
          A.vortex(null);
          A.tick((dt, m) => { const a = st.aoa; const stalled = a > CRIT; m.aoa = a; m.ias = clamp(100 * Math.sqrt(2.5 / Math.min(a, CRIT)), 45, 110); m.path = stalled ? -((a - CRIT) * 3) : 0; m.pitch = a + m.path; m.shake = a > CRIT - 1.5 ? (stalled ? 1 : 0.5) : 0; m.vsi = stalled ? -(a - CRIT) * 300 : 0; }); },
        inset: (A, st) => ({ svg: liftCurve({ aoa: st.aoa, crit: CRIT }), cap: 'Lift against angle of attack (shape only).', small: true }),
        gauges: (m, st) => [{ l: 'Angle of attack', v: m.aoa.toFixed(0), u: '°', alert: m.aoa > CRIT }, { l: 'Airspeed', v: r0(m.ias), u: 'kt' }, { l: 'Stall warning', v: m.aoa >= CRIT - 3 ? 'SOUNDING' : 'quiet', alert: m.aoa >= CRIT - 3 }, { l: 'Vertical speed', v: r0(m.vsi / 10) * 10, u: 'fpm', alert: m.vsi < -50 }],
        predict: { q: 'You keep raising the angle of attack until it passes the critical angle. What happens to lift?', choices: ['It drops sharply as the airflow separates from the top of the wing', 'It keeps increasing as long as you pull', 'It stays the same, but drag goes away'], answer: 0,
          why: ['Right. Past the critical angle the air can no longer follow the upper surface, and lift falls off: the wing has stalled.', 'Lift only grows with angle of attack up to the critical angle.', 'Drag increases sharply in a stall.'] },
        control: { kind: 'slider', label: 'Angle of attack (back pressure)', min: 3, max: 20, step: 0.5, value: 3, fmt: (v) => v + '°', ends: ['Small', 'Large'], input(A, st, v) { st.aoa = v; }, done: (A, st) => st.aoa >= CRIT + 1.5 },
        watch: 'Raise the angle of attack slowly. Notice the cues before the stall, then go past the critical angle.',
        why: '<p>As the angle of attack grew, the airspeed needed to hold altitude fell, and the cues came in: the stall warning, then buffet as the airflow began to separate near the trailing edge. Past the critical angle the airflow separated over much of the upper surface, lift dropped, and the airplane started to sink even with the nose up.</p><p>The FAA lists the cues of an approaching stall: a stall warning (horn) and buffet, “mushy” controls with less response, a change in the sound of the air, and the feel of the airplane. In the 172S the stall warning is a horn worked by air through an opening in the left wing’s leading edge.</p>',
        remember: 'A wing stalls when it exceeds its critical angle of attack, not because of a particular airspeed.',
        src: [s('PHAK5', 'Stalls'), s('AFH5', 'Slow Flight'), s('AFH5', 'Stall Recognition')],
      },
      {
        id: 'stalls-frozen', title: 'Which one is closer to a stall?', view: 'pair', cond: ['Two moments frozen in time', 'Critical angle of attack about 16° (illustration)'],
        setup(A, st) { st.reveal = false; A.set({ ias: 62, pitch: 3, path: 0, thr: 0.1 }); pairScene(A, st, { a: { pitch: 18, path: 14 }, b: { pitch: 3, path: -11 }, labels: ['A: climbing steeply', 'B: gliding down'], reveal: () => st.reveal }); },
        predict: { q: 'Which airplane’s wing is closer to its critical angle of attack?', choices: ['B, the one with the nose only 3° up', 'A, the one with the nose 18° up', 'Neither: you can’t tell without the airspeed'], answer: 0,
          why: ['Right. B’s relative wind comes from 11° below the horizon, so its angle of attack is 3° − (−11°) = 14°, close to 16°. A is climbing at 14°, so its angle of attack is only 4°.', 'A’s nose is high, but it is climbing almost as steeply, so its relative wind comes from high up too: its angle of attack is only 18° − 14° = 4°.', 'The angle of attack comes from the chord line and the relative wind, and both are visible here.'] },
        onTry(A, st) {},
        control: { kind: 'steps', labels: ['Draw the chord line and relative wind on both'], run(A, st) { st.reveal = true; st.pairMark(); }, done: (A, st) => st.reveal },
        watch: 'Reveal the geometry on both airplanes.',
        why: '<p>The highest nose is not the one closest to a stall. Angle of attack is measured from the relative wind, which comes from the flight path. A’s nose is high but so is its path; B’s nose is nearly level but it is sinking, so its relative wind comes up from below and meets the wing at a large angle.</p><p>That is how stalls catch pilots in a gliding turn to final or a low, slow approach: the nose looks normal while the angle of attack is high.</p>',
        remember: 'You can stall in any attitude. Judge angle of attack by the flight path, not by the nose.',
        src: [s('PHAK5', 'Stalls'), s('AFH5', 'Stalls')],
      },
      {
        id: 'stalls-recover', title: 'Recover: reduce the angle of attack', view: 'wing', cond: ['Wing stalled', 'Airflow is an illustration'], liveInset: true,
        setup(A, st) { st.aoa = 18.5; st.push = 0; A.set({ ias: 50, thr: 0.15, pitch: 9, path: -9.5 }); wingLines(A, { chord: true, rw: true, hor: true, angle: true, flow: true });
          A.tick((dt, m) => { st.aoa = clamp(18.5 - st.push * 15, 3, 18.5); const a = st.aoa, stalled = a > CRIT; m.aoa = a; m.path = stalled ? -((a - CRIT) * 3 + 2) : -4; m.pitch = a + m.path; m.shake = a > CRIT - 1.5 ? (stalled ? 1 : 0.5) : 0; m.ias = clamp(m.ias + (stalled ? 0 : 6) * dt, 45, 80); }); },
        inset: (A, st) => ({ svg: liftCurve({ aoa: st.aoa, crit: CRIT }), cap: 'Lift against angle of attack (shape only).', small: true }),
        gauges: (m) => [{ l: 'Angle of attack', v: m.aoa.toFixed(0), u: '°', alert: m.aoa > CRIT }, { l: 'Airspeed', v: r0(m.ias), u: 'kt' }, { l: 'Stall warning', v: m.aoa >= CRIT - 3 ? 'SOUNDING' : 'quiet', alert: m.aoa >= CRIT - 3 }],
        predict: { q: 'The wing is stalled. What is the first thing to do?', choices: ['Lower the nose to reduce the angle of attack', 'Add full power and keep the nose up', 'Roll the wings level with the ailerons, then think about pitch'], answer: 0,
          why: ['Right. The FAA calls reducing the angle of attack the most important action in any stall recovery.', 'Power helps afterward, but with the angle of attack still past critical the wing stays stalled.', 'Rolling level comes next. Using a lot of aileron while still stalled can make things worse.'] },
        control: { kind: 'slider', label: 'Control wheel: forward pressure', min: 0, max: 1, step: 0.05, value: 0, fmt: (v) => r0(v * 100) + '%', ends: ['None', 'Firm'], input(A, st, v) { st.push = v; A.set({ yoke: -v * 0.7 }); }, done: (A, st) => st.aoa < 10 },
        watch: 'Add forward pressure and watch the airflow reattach and the stall warning stop.',
        why: '<p>Lowering the nose reduced the angle of attack below critical, the airflow reattached and the wing made lift again. Then: level the wings, add power as needed, and return to the flight path you want. The FAA puts it plainly: reducing the angle of attack is crucial for all stall recoveries.</p>',
        remember: 'Stall recovery starts with reducing the angle of attack.',
        src: [s('AFH5', 'Fundamentals of Stall Recovery')],
      },
    ],
  },
  // ===== 7 =====
  {
    id: 'flaps', title: 'Flaps and the approach', short: 'Flaps', acs: 'PA.I.F.K2c, PA.VII.A.K1',
    oral: [
      { q: 'What do flaps do, and what is their effect on an approach?', a: 'Flaps change the wing’s shape to make more lift and more drag at a given angle of attack. On approach they let me fly slower, descend more steeply without picking up speed, see better over a lower nose, and land in a shorter distance. In the 172S, up to 10° is allowed below 110 KIAS and more than 10° only below 85 KIAS.' },
    ],
    steps: [
      {
        id: 'flaps-move', title: 'Lower the flaps', view: 'flap', cond: ['Airspeed 75 knots, inside the white arc', 'Level flight'],
        setup(A, st) { A.set({ ias: 75, pitch: aoaLevel(75), path: 0, flaps: 0 }); st.set = 0;
          A.label('flap', { text: 'Flap', color: C.thrust, at: () => A.box.flapR ? A.box.flapR.clone().applyQuaternion(A.attitude()).add(V(-0.6, 0.55, 0.6)) : null });
          A.tick((dt, m) => { const f = A.np ? A.np.P.flaps : m.flaps; m.flapsNow = f; m.pitch = aoaLevel(75, f) * 1 - f * 0.05; }); },
        gauges: (m) => [{ l: 'Flaps', v: r0(m.flapsNow ?? m.flaps), u: '°' }, { l: 'Airspeed', v: r0(m.ias), u: 'KIAS' }, { l: 'Flap limit', v: (m.flapsNow ?? m.flaps) > 10.5 ? '85' : '110', u: 'KIAS' }],
        predict: { q: 'As the flaps come down at a steady angle of attack, what do they change?', choices: ['They increase both lift and drag', 'They increase lift only', 'They increase drag only'], answer: 0,
          why: ['Right. The FAA handbook says flaps increase both lift and induced drag for any given angle of attack.', 'Flaps add drag too, and the drag grows a lot in the later degrees of travel.', 'Flaps add lift as well, which is why you can fly slower with them.'] },
        control: { kind: 'seg', label: 'Flap lever', options: [0, 10, 20, 30].map((v) => ({ v, label: v ? v + '°' : 'Up' })), value: 0, input(A, st, v) { A.set({ flaps: v }); st.set = Math.max(st.set, v); }, done: (A, st) => st.set >= 30 && (!A.np || A.np.P.flaps > 29) },
        watch: 'Move the lever through 10°, 20° and 30° and watch the real flaps slide back and down.',
        why: '<p>The 172S has single-slot flaps that move back and down, adding wing area and camber. That makes more lift and more drag at the same angle of attack. The FAA notes that the first part of travel (up to about 15°) mostly adds lift, and further extension adds a lot of drag.</p><p><b>172S limits (POH):</b> 10° below 110 KIAS; 10° to 30° below 85 KIAS. The white arc on the airspeed indicator, 40 to 85 KIAS, is the full-flap operating range.</p>',
        remember: 'Flaps add lift and drag. 172S: flaps beyond 10° only below 85 KIAS.',
        src: [s('PHAK6', 'Flaps'), s('AFH9', 'Use of Flaps'), s('POH', 'Section 2, Airspeed Limitations and Indicator Markings')],
      },
      {
        id: 'flaps-approach', title: 'Two approaches, one difference', view: 'side', cond: ['Same: 172S, 2,550 lb, 65 KIAS, same power, no wind', 'Different: flaps 0° (A) or 30° (B)', 'Path angles are illustrations'], liveInset: true,
        setup(A, st) { st.seen = {}; st.which = null; A.place('approach'); A.set({ ias: 65, flaps: 0, pitch: 3.5, path: -3.5, thr: 0.25 }); },
        inset: (A, st) => (st.seen.a && st.seen.b ? { small: true, svg: approaches({ a: { flaps: 0, angle: 3.5, aoa: 7 }, b: { flaps: 30, angle: 6.5, aoa: 4 }, reveal: true }), cap: 'Side view of two approaches to the same runway.' } : null),
        predict: { q: 'Approach B uses full flaps (30°). Same airplane, weight, airspeed (65 knots) and power as A. Compared with A, B’s descent path is…', choices: ['Steeper', 'Shallower', 'The same; only the speed would change'], answer: 0,
          why: ['Right. More drag at the same airspeed and power means a steeper descent. The FAA lists “greater drag, permitting a steeper descent angle” as a reason to use flaps.', 'Flaps add drag, which steepens the path for the same speed and power.', 'The speed is held the same here, so the extra drag shows up as a steeper path.'] },
        onTry(A, st) {
          A.compare({ a: { flaps: 0, pitch: 3.5, path: -3.5 }, b: { flaps: 30, pitch: -2.5, path: -6.5 }, labels: ['A: flaps 0°', 'B: flaps 30°'] });
          A.arrow('path', { color: C.path, label: 'Flight path', from: () => A.onPlane(-0.5, 1.2, 0), dir: () => A.pathDir(), len: () => 6, w: 0.06 });
          A.rod('hor', { color: C.hor, a: () => V(-9, 0, 0), b: () => V(9, 0, 0), dashed: true, w: 0.03, label: 'Horizon', at: () => V(-8, 0.45, 0) });
        },
        control: { kind: 'steps', labels: ['Draw both paths to the runway'], run(A, st) { st.seen = { a: true, b: true }; A.emph('path', 2.4); }, done: (A, st) => st.seen.a && st.seen.b },
        watch: 'Both approaches fly side by side, seen from the same angle. Compare the nose attitudes and the flight path arrows, then draw both paths on the card.',
        why: '<p>With full flaps at the same 65 knots and power, B came down a steeper path, and its nose sat lower: the extra lift lets the wing fly at a smaller angle of attack. The FAA lists four benefits of flaps on approach: more lift (lower approach and landing speeds), more drag (a steeper descent angle), better forward visibility from the lower pitch attitude, and a shorter landing roll.</p><p>The 172S POH gives normal approach speeds of 65–75 KIAS with flaps up and 60–70 KIAS with flaps down.</p>',
        remember: 'Same speed and power, more flap → steeper path and a lower nose.',
        src: [s('AFH9', 'Use of Flaps'), s('AFH9', 'Round Out (Flare)'), s('POH', 'Section 4, Airspeeds for Normal Operation')],
      },
    ],
  },
  // ===== 8 =====
  {
    id: 'ground', title: 'Ground effect', short: 'Ground effect', acs: 'PA.IV.C.K4',
    oral: [
      { q: 'What is ground effect and why does it matter on takeoff and landing?', a: 'Within about one wingspan of the surface, the ground interferes with the wingtip vortices and downwash, so induced drag falls (by nearly half at a tenth of the span). On landing, extra speed makes the airplane float. On takeoff, it can lift off below the normal speed and then settle back when it climbs out of ground effect, because induced drag returns. So I stay in ground effect until reaching at least VX.' },
    ],
    steps: [
      {
        id: 'ground-height', title: 'Fly lower: what happens to induced drag?', view: 'runway', env: 'runway', cond: ['Same airspeed (60 knots) and angle of attack at every height', 'Vortices drawn as an illustration'], liveInset: true,
        setup(A, st) { A.env('runway'); groundRuler(A); st.h = 40; st.low = false; A.set({ ias: 60, pitch: 5, path: 0, wheels: 40 * 0.3048 });
          A.vortex({ tips: () => A.tipsCessna(), back: 60, sink: 0, radius: 0.9, spin: 5, speed: 0.35, size: 0.35 });
          A.tick((dt, m) => { m.wheels += (st.h * 0.3048 - m.wheels) * Math.min(1, dt * 4); const hb = (m.wheels / 0.3048 + WING_FT) / SPAN_FT, red = geReduction(hb); m.ge = red; m.hb = hb; if (st.h <= 4) st.low = true;
            const v = A.sim; if (A.sim) { const cfg = { tips: () => A.tipsCessna(), back: 60, sink: 0, radius: 0.9 * (1 - red / 70), spin: 5, speed: 0.35, size: 0.35, opacity: 0.85 * (1 - red / 80) }; A.vortex(cfg); } }); },
        inset: (A) => ({ svg: groundEffectGraph({ hb: A.sim.hb || 1 }), cap: 'The three circles are the FAA handbook’s figures; the line between them is interpolated.' }),
        gauges: (m) => [{ l: 'Wheels above runway', v: r0(m.wheels / 0.3048), u: 'ft' }, { l: 'Wing height', v: (m.hb || 1).toFixed(2), u: 'spans' }, { l: 'Induced drag', v: '−' + r0(m.ge || 0) + '%' }],
        predict: { q: 'At the same airspeed and angle of attack, you fly lower and lower over the runway. What happens to induced drag?', choices: ['It decreases', 'It increases', 'It stays the same'], answer: 0,
          why: ['Right. The surface gets in the way of the wingtip vortices and the downwash, so induced drag falls.', 'Being close to the ground reduces induced drag; it does not add to it.', 'Within about one wingspan of the surface, the ground changes the airflow around the wing.'] },
        control: { kind: 'slider', label: 'Height of the wheels', min: 0, max: 40, step: 1, value: 40, fmt: (v) => v + ' ft', ends: ['On the runway', '40 ft'], input(A, st, v) { st.h = v; }, done: (A, st) => st.low },
        watch: 'Bring the airplane down to just above the runway. Watch the vortices and the induced drag reading.',
        why: '<p>Close to the surface, the ground blocks the downward flow behind the wing and squashes the wingtip vortices, so the wing makes the same lift with less induced drag. The FAA’s figures: with the wing one span above the ground, induced drag is only about 1.4 percent lower; at a quarter of the span it is 23.5 percent lower; at a tenth of the span, 47.6 percent lower. The 172S’s span is about 36 feet, and its high wing sits roughly 6 to 7 feet above the runway on the wheels (from this model), about a fifth of a span.</p>',
        remember: 'Ground effect: within about one wingspan of the surface, induced drag drops.',
        src: [s('PHAK5', 'Ground Effect'), s('AFH9', 'Ground Effect'), s('POH', 'Section 1, three-view drawing (span 36 ft 1 in)')],
      },
      {
        id: 'ground-takeoff', title: 'Lifting off is not the same as climbing', view: 'runway', env: 'runway', cond: ['Full power', 'Lift-off speed below the normal climb speed (illustration)', 'Time sped up'],
        setup(A, st) { A.env('runway'); groundRuler(A); st.run = null; st.seen = 0; A.set({ ias: 52, thr: 1, pitch: 6, path: 0, wheels: 0.9 });
          A.vortex({ tips: () => A.tipsCessna(), back: 60, sink: 0, radius: 0.5, spin: 5, speed: 0.35, size: 0.35, opacity: 0.5 });
          A.tick((dt, m) => {
            const r = st.run; if (!r) return; r.t += dt; const t = r.t;
            if (r.kind === 'early') { m.ias = 52 - Math.min(4, t * 0.8); const h = t < 3 ? 1 + t * 3.5 : Math.max(1, 11.5 - (t - 3) * 3.4); m.wheels = h * 0.3048; if (t > 6.5) { st.run = null; st.seen |= 1; } }
            else { m.ias = t < 4 ? 52 + t * 2.5 : 62; const h = t < 4 ? 1 : 1 + (t - 4) * 10; m.wheels = h * 0.3048; if (t > 9) { st.run = null; st.seen |= 2; } }
            m.pitch = m.wheels > 0.8 ? 7 : 5; const hb = (m.wheels / 0.3048 + WING_FT) / SPAN_FT; m.ge = geReduction(hb); m.hb = hb; m.vsi = 0;
          }); },
        inset: (A) => ({ svg: groundEffectGraph({ hb: A.sim.hb || 0.25 }) }),
        gauges: (m) => [{ l: 'Airspeed', v: r0(m.ias), u: 'KIAS' }, { l: 'Wheels above runway', v: r0(m.wheels / 0.3048), u: 'ft' }, { l: 'Induced drag', v: '−' + r0(m.ge || 0) + '%' }],
        predict: { q: 'An airplane lifts off early, below the normal climb speed, and the pilot climbs right away. Why might it settle back toward the runway?', choices: ['Climbing out of ground effect brings induced drag back while the speed is still low', 'The engine makes less power more than 10 feet up', 'The air is thinner just above the runway'], answer: 0,
          why: ['Right. The low induced drag in ground effect is “borrowed” performance. Leave it too slow and the drag returns, so the airplane can’t keep climbing.', 'Power doesn’t change with a few feet of height.', 'Density is effectively the same a few feet up.'] },
        control: { kind: 'steps', labels: ['Lift off early and climb now', 'Stay low, accelerate to VX (62 KIAS), then climb'],
          run(A, st, i) { A.set({ ias: 52, wheels: 0.3, pitch: 6 }); st.run = { t: 0, kind: i === 0 ? 'early' : 'right' }; },
          notes: ['It climbs a few feet, the induced drag comes back, and it sinks toward the runway even at full power.', 'Held just above the runway, it accelerates in ground effect, then climbs away cleanly.'],
          busy: (A, st) => !!st.run, done: (A, st) => st.seen === 3 },
        watch: 'Try both takeoffs and compare.',
        why: '<p>In ground effect the airplane may seem able to take off below the recommended airspeed. As it climbs out, induced drag returns to normal; if it is still slow, it may not climb at all and can settle back onto the runway even with full power. That is why the soft-field technique keeps the airplane in ground effect until it reaches at least V<sub>X</sub> (62 KIAS at sea level in the 172S POH).</p><p>On landing the same effect makes the airplane float if it arrives too fast.</p>',
        remember: 'Stay in ground effect until at least VX; leaving it too slow brings induced drag back.',
        src: [s('AFH6', 'Ground Effect on Takeoff'), s('AFH6', 'Soft/Rough-Field Takeoff and Climb'), s('PHAK5', 'Ground Effect'), s('POH', 'Section 4, Airspeeds for Normal Operation')],
      },
    ],
  },
  // ===== 9 =====
  {
    id: 'wake', title: 'Wingtip vortices and wake turbulence', short: 'Wake turbulence', acs: 'PA.IV.A.R2d (and the other takeoff and landing tasks)',
    oral: [
      { q: 'Where do a large airplane’s wingtip vortices go, and how do you avoid them?', a: 'They start when it rotates and end when it touches down. They sink below its flight path at several hundred feet per minute, and near the ground they spread sideways at about 2 to 3 knots, so a light crosswind can hold the upwind one over the runway, and a light quartering tailwind needs the most caution. I stay at or above its flight path, land beyond its touchdown point, and on takeoff rotate before its rotation point and climb above its path.' },
    ],
    steps: [
      {
        id: 'wake-sink', title: 'Where does the wake go?', view: 'wakeRear', env: 'wake', cond: ['An airliner climbing out ahead', 'Vortices drawn as an illustration', 'Speeds and heights shortened to fit the view'],
        setup(A, st) { A.env('wake'); st.seen = {}; st.show = false; wakeScene(A, st, { climb: 5, y: 20, reveal: () => st.show }); A.set({ ias: 95, pitch: 4, path: 2 }); },
        predict: { q: 'The airliner ahead is climbing away. Where is its wake?', choices: ['Below and behind its flight path, slowly sinking', 'Above its flight path, rising', 'Exactly where it flew, staying at that height'], answer: 0,
          why: ['Right. Vortices sink below the flight path that made them, at several hundred feet per minute.', 'Wingtip vortices sink; they don’t rise above the path.', 'They drift down and, with wind, sideways. That is why “below and behind” is the area to avoid.'] },
        onTry(A, st) { st.show = true; },
        control: { kind: 'seg', label: 'Look', options: [{ v: 'wakeRear', label: 'From behind' }, { v: 'wakeSide', label: 'From the side' }], value: 'wakeRear', input(A, st, v) { A.view(v); st.seen[v] = true; }, done: (A, st) => st.seen.wakeSide && st.seen.wakeRear },
        watch: 'Look from behind and from the side. The dashed line is the airliner’s flight path.',
        why: '<p>A wing making lift leaves a pair of vortices behind its tips. A large airplane’s vortices are strongest when it is <b>heavy, clean and slow</b>, they begin when it rotates on takeoff and end when it touches down, and they sink at several hundred feet per minute below the path that made them. The usual hazard for a small airplane is a rolling motion stronger than its ailerons can counter.</p>',
        remember: 'Wake sinks below and behind the airplane that made it. Stay at or above its path.',
        src: [s('AIM74', '7-4-3 Vortex Strength'), s('AIM74', '7-4-4 Vortex Behavior'), s('PHAK5', 'Wingtip Vortices')],
      },
      {
        id: 'wake-wind', title: 'Wind moves the wake', view: 'wakeRear', env: 'wake', cond: ['Near the ground after the airliner landed', 'Each vortex moves outward at about 2–3 knots over the ground (AIM)', 'Seen from above'], liveInset: true,
        setup(A, st) { A.env('wake'); st.wind = 0; st.moved = false; wakeScene(A, st, { climb: 0, y: 6, reveal: () => true, drift: () => st.wind });
          A.arrow('wind', { color: '#3A444B', label: 'Wind', sub: () => (st.wind ? st.wind + ' kt from the right' : 'calm'), from: () => V(96, 9, 44), dir: () => V(0, 0, -1), len: () => st.wind * 1.7, w: 0.35 });
          A.set({ ias: 95, pitch: 3, path: 0 }); },
        inset: (A, st) => ({ svg: wakeTop({ wind: -st.wind, secs: 60 }), cap: 'Where each vortex is over the next minute.' }),
        predict: { q: 'After an airliner lands, a light crosswind of about 3 knots blows from the right. Which vortex can stay over the runway?', choices: ['The one on the upwind (right) side', 'The one on the downwind (left) side', 'Neither: any wind blows both away'], answer: 0,
          why: ['Right. The right vortex moves outward to the right at about the same speed as the wind pushes it left, so it can sit over the runway.', 'The wind adds to the left one’s outward drift and carries it away faster.', 'A light crosswind can hold the upwind vortex in place. A stronger wind would move both.'] },
        control: { kind: 'slider', label: 'Crosswind from the right', min: 0, max: 10, step: 0.5, value: 0, fmt: (v) => v + ' kt', ends: ['Calm', '10 kt'], input(A, st, v) { st.wind = v; A.wind(Math.PI / 2, v); st.moved = st.moved || (v >= 2 && v <= 4); }, done: (A, st) => st.moved },
        watch: 'Set a light crosswind of 2 to 4 knots and see which vortex stays over the runway.',
        why: '<p>Near the ground, each vortex spreads outward at about 2 to 3 knots. A crosswind slows the upwind vortex and speeds up the downwind one, so a light crosswind of about 1 to 5 knots can leave the upwind vortex in the touchdown zone. The AIM also warns that a light quartering tailwind can move vortices forward into the touchdown zone, and calls for maximum caution then.</p>',
        remember: 'Light crosswind: the upwind vortex can linger on the runway. Light quartering tailwind: maximum caution.',
        src: [s('AIM74', '7-4-4 Vortex Behavior')],
      },
      {
        id: 'wake-avoid', title: 'Landing behind a larger airplane', view: 'wakeSide', env: 'wake', cond: ['An airliner on approach ahead of you, same runway', 'Vortices drawn as an illustration'],
        setup(A, st) { A.env('wake'); st.plan = null; wakeScene(A, st, { climb: -3, y: 22, reveal: () => true }); A.set({ ias: 80, pitch: 0, path: -3 }); },
        gauges: (m, st) => st.plan ? [{ l: 'Your path', v: st.plan === 'below' ? 'In the wake' : 'Clear of the wake', alert: st.plan === 'below' }] : [],
        predict: { q: 'You are landing behind a larger airplane on the same runway. Which plan avoids its wake?', choices: ['Stay at or above its approach path and land beyond its touchdown point', 'Stay below its path and land before its touchdown point', 'Follow exactly in its path'], answer: 0,
          why: ['Right. That is the AIM’s procedure: its vortices sink below its path and end where it touched down.', 'Below its path is exactly where its vortices sink to.', 'Its vortices settle just below its path, so following it exactly can still put you into them as they sink.'] },
        control: { kind: 'seg', label: 'Your approach', options: [{ v: 'below', label: 'Below its path' }, { v: 'above', label: 'At or above its path' }], value: null,
          input(A, st, v) { st.plan = v; A.set({}); A.sim.extra.cessY = v === 'below' ? 12 : 35; }, done: (A, st) => st.plan === 'above' },
        watch: 'Choose a path and see where it takes you compared with the sinking vortices.',
        why: '<p>The AIM’s advice for landing behind a larger airplane on the same runway: stay at or above its final approach path, note where it touched down, and land beyond that point. For departing behind one, rotate before its rotation point and keep climbing above its climb path until you turn clear. En route, avoid flying below and behind a large airplane’s path.</p>',
        remember: 'Behind a larger airplane: stay at or above its path; land beyond its touchdown, lift off before its rotation.',
        src: [s('AIM74', '7-4-6 Vortex Avoidance Procedures'), s('AFH6', 'Prior to Takeoff')],
      },
    ],
  },
];

// ---------- shared scenes ----------
function dragScene(A, st) {
  forces(A, { show: ['lift', 'weight', 'thrust'], mag: () => ({ lift: 1, weight: 1, thrust: Dn(A.sim.ias) / 1.312 }) });
  A.arrow('par', { color: C.par, label: 'Parasite drag', from: () => A.onPlane(8.5, 1.35, 0), dir: () => A.pathDir().negate(), len: () => 2.2 * DRAG.par(A.sim.ias) / 0.656 * 0.5, w: 0.06, dy: 16 });
  A.arrow('ind', { color: C.ind, label: 'Induced drag', from: () => A.onPlane(4.2, 2.3, 0), dir: () => A.pathDir().negate(), len: () => 2.2 * DRAG.ind(A.sim.ias) / 0.656 * 0.5, w: 0.06, dy: -16 });
  const vcfg = () => ({ tips: () => A.tipsCessna(), back: 40, sink: 1.5, radius: 0.25 + 0.9 * DRAG.ind(A.sim.ias), spin: 5, speed: 0.3, size: 0.3, opacity: clamp(0.25 + DRAG.ind(A.sim.ias) * 0.7, 0, 0.95) });
  A.vortex(vcfg()); st.vcfg = vcfg;
}
function setDragSpeed(A, st, v) { v = clamp(Math.round(v), 50, 130); A.set({ ias: v, pitch: aoaLevel(v), path: 0, aoa: aoaLevel(v), thr: clamp(0.3 + (Dn(v) - 1) * 0.5, 0.2, 1) }); if (st.vcfg) A.vortex(st.vcfg()); st.ctlValue = v; }
function dragGauges(m) { return [{ l: 'Airspeed', v: r0(m.ias), u: 'kt' }, { l: 'Parasite', v: DRAG.par(m.ias).toFixed(2) }, { l: 'Induced', v: DRAG.ind(m.ias).toFixed(2) }, { l: 'Total', v: Dn(m.ias).toFixed(2) }]; }
function turnScene(A, st, liftN, parts = () => true) {
  A.arrow('lift', { color: C.lift, label: 'Lift', from: () => A.onPlane(2.9, 2.4, 0), dir: () => A.axes().up.clone(), len: () => 3.0 * liftN(), w: 0.07 });
  A.arrow('vert', { color: C.lift, label: 'Vertical part', from: () => A.onPlane(2.9, 2.4, 0), dir: () => V(0, 1, 0), len: () => (parts() ? 3.0 * liftN() * Math.cos(A.sim.bank * D2R) : 0), w: 0.045, dx: -60 });
  A.arrow('horiz', { color: C.thrust, label: 'Horizontal part', from: () => A.onPlane(2.9, 2.4, 0), dir: () => { const u = A.axes().up.clone(); u.y = 0; return u.lengthSq() < 1e-6 ? V(0, 0, 1) : u.normalize(); }, len: () => (parts() ? 3.0 * liftN() * Math.sin(Math.abs(A.sim.bank) * D2R) : 0), w: 0.045, dy: 16 });
  A.arrow('weight', { color: C.weight, label: 'Weight', from: () => A.onPlane(2.75, 0.75, 0), dir: () => V(0, -1, 0), len: () => 3.0, w: 0.07 });
}
// the airliner ahead with its flight path and vortices. climb: its path angle (deg); y: its height above us (m)
function wakeScene(A, st, { climb = 0, y = 10, reveal = () => true, drift = () => 0 }) {
  const jet = A.jet, X = 150; A.sim.extra.jetY = y; A.place(climb > 0 ? 'departure' : climb < 0 ? 'final' : 'landed');
  jet.position.set(X, y, 0); jet.rotation.set(0, 0, climb * D2R);
  const tips = () => { jet.updateMatrixWorld(); return jet.userData.tips.map((p) => p.clone().applyMatrix4(jet.matrixWorld)); };
  const g = Math.tan(climb * D2R);
  A.rod('jetpath', { color: C.path, a: () => V(X - 260, y - 260 * g, 0), b: () => V(X - 5, y, 0), dashed: true, w: 0.2, label: 'Its flight path', at: () => V(X - 230, y - 230 * g + 6, 0) });
  A.tick((dt, m) => {
    const on = reveal();
    // sink grows with distance behind (about 2.5 m/s of sink, AIM: several hundred feet per minute), drift with any wind
    if (on) A.vortex({ tips: () => { const [L, R] = tips(); return [L, R]; }, back: 260, sink: 260 * g + 26, drift: -drift() * 2.2, spread: 6, radius: 2.4, spin: 3.5, speed: 0.1, size: 1.6, opacity: 0.9 }); else A.vortex(null);
    if (m.extra.cessY != null) { A.P.craft.position.y += (m.extra.cessY - A.P.craft.position.y) * Math.min(1, dt * 3); A.P.craft.position.x = -40; }
  });
  A.label('jet', { text: 'Larger airplane', color: '#3A444B', at: () => V(X + 4, y + 8, 0) });
  A.label('you', { text: 'You', color: '#1F5FA8', at: () => (A.viewName === 'wakeSide' ? A.P.craft.position.clone().add(V(0, 9, 0)) : null) });
  A.label('vort', { text: 'Its wake (illustration)', color: '#0E7C86', at: () => (reveal() ? V(X - 200, y - 200 * g - 22, 0) : null) });
}

// ---------- what each Test concept sends you back to ----------
export const CONCEPTS = {
  'forces-balance': { title: 'Balanced forces in steady flight', step: 'forces-see' },
  'forces-change': { title: 'What changes when power changes', step: 'forces-power' },
  'controls-axes': { title: 'Control surfaces and the three axes', step: 'controls-pitch' },
  'trim': { title: 'Elevator trim', step: 'controls-trim' },
  'adverse-yaw': { title: 'Adverse yaw and coordination', step: 'controls-adverse' },
  'left-turning': { title: 'Left-turning tendencies', step: 'controls-left' },
  'stability': { title: 'Stability', step: 'controls-stability' },
  'aoa-def': { title: 'What angle of attack is', step: 'aoa-pick' },
  'aoa-vs-pitch': { title: 'Angle of attack versus pitch attitude', step: 'aoa-compare' },
  'drag-types': { title: 'Parasite and induced drag', step: 'drag-slow' },
  'drag-curve': { title: 'The total-drag curve', step: 'drag-min' },
  'turn-lift': { title: 'Lift in a turn', step: 'turns-tilt' },
  'load-factor': { title: 'Load factor and maneuvering speed', step: 'turns-level' },
  'stall-speed': { title: 'Stall speed in a turn', step: 'turns-stall' },
  'critical-aoa': { title: 'The critical angle of attack', step: 'stalls-cues' },
  'stall-attitude': { title: 'Stalls in any attitude', step: 'stalls-frozen' },
  'stall-recovery': { title: 'Stall recovery', step: 'stalls-recover' },
  'flaps': { title: 'What flaps do', step: 'flaps-move' },
  'flap-approach': { title: 'Flaps on approach', step: 'flaps-approach' },
  'ground-effect': { title: 'Ground effect', step: 'ground-height' },
  'ge-takeoff': { title: 'Ground effect on takeoff', step: 'ground-takeoff' },
  'wake-behavior': { title: 'Where wake turbulence goes', step: 'wake-sink' },
  'wake-wind': { title: 'Wind and wake turbulence', step: 'wake-wind' },
  'wake-avoid': { title: 'Avoiding wake turbulence', step: 'wake-avoid' },
};
export { liftDir, wingLines, axisRod, wakeScene, turnScene, dragScene, setDragSpeed, pairScene, groundRuler };
