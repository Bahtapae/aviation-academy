// Flight plan: a short local flight in a Cessna 172S. Engine start on the ramp at a towered airport with a
// 150-foot-wide Runway 27, taxi to the hold-short line at intersection A2 (440 m from the threshold, beyond the
// touchdown zone, so landing traffic touches down in view on the left and rolls past the nose), take off, climb out to the west-northwest, turn back toward
// the south and land on the 60-foot-wide Runway 9 of a small field a few miles away.
//
// Everything here is the flight itself: where the airplane goes, how fast, and the names of the moments along the
// way. Nothing here knows about questions. To retime the flight, change a leg's dur or dist; the moments move with it.
import { buildFlight } from './sequence.js';

const FIELD_FT = 800;      // both airfields, feet above sea level
const HOME = { name: 'home', threshold: { x: 0, z: 0 }, hdg: 270 };   // runway local u = world +x (heading 270), w = +z

export const LEGS = [
  // ---- taxi ----
  { id: 'engine-start', phase: 'taxi', ground: true, dur: 6, rpm: 1000, moments: { 'taxi.engineStart': 0 } },
  { id: 'taxi-out', phase: 'taxi', ground: true, dist: 30, v: 9, rpm: 1150, moments: { 'taxi.rolling': 3 } },
  { id: 'taxi-turn-1', phase: 'taxi', ground: true, turn: -90, radius: 20, v: 9 },
  { id: 'taxi-alpha', phase: 'taxi', ground: true, dist: 70, v: 12, moments: { 'taxi.onTaxiway': 2 } },
  { id: 'taxi-turn-2', phase: 'taxi', ground: true, turn: 90, radius: 20, v: 8, moments: { 'taxi.turnToRunway': 0 } },
  { id: 'taxi-to-hold', phase: 'taxi', ground: true, dist: 7, v: 0, rpm: 1000 },
  { id: 'hold-short', phase: 'taxi', ground: true, dur: 20, moments: { 'taxi.trafficTouchdown': 1, 'taxi.holdShort': 7.9 } },   // 6.9 s after touchdown the landing traffic is rolling past, straight ahead
  // ---- takeoff ----
  { id: 'line-up', phase: 'takeoff', ground: true, dist: 38, v: 8, rpm: 1200, moments: { 'takeoff.lineUp': 0 } },
  { id: 'line-up-turn', phase: 'takeoff', ground: true, turn: 90, radius: 20, v: 6 },
  { id: 'lined-up', phase: 'takeoff', ground: true, dist: 6, v: 0, rpm: 1000, moments: { 'takeoff.linedUp': 'end' } },
  { id: 'power-up', phase: 'takeoff', ground: true, dur: 4, rpm: 2300, moments: { 'takeoff.cleared': 0 } },
  { id: 'roll', phase: 'takeoff', ground: true, dur: 21, v: 55, rpm: 2400, moments: { 'takeoff.rolling': 4 } },
  { id: 'rotate', phase: 'takeoff', ground: true, dur: 3, v: 60, pitch: 7, moments: { 'takeoff.rotate': 0 } },
  { id: 'liftoff', phase: 'takeoff', dur: 24, v: 76, alt: 300, rpm: 2450, moments: { 'takeoff.liftoff': 0, 'takeoff.300agl': 'end' } },
  { id: 'climb-500', phase: 'takeoff', dur: 16, alt: 500, moments: { 'takeoff.500agl': 'end' } },
  // ---- en route ----
  { id: 'turn-on-course', phase: 'enroute', dur: 10, turn: 30, alt: 625, moments: { 'enroute.onCourse': 'end' } },
  { id: 'climb', phase: 'enroute', dur: 42, alt: 1150, v: 78, moments: { 'enroute.climbing': 5 } },
  { id: 'level-off', phase: 'enroute', dur: 8, alt: 1200, altEase: 'out', v: 95, rpm: 2400, moments: { 'enroute.levelOff': 0 } },
  { id: 'cruise', phase: 'enroute', dur: 66, v: 105, rpm: 2350, moments: { 'enroute.cruise': 0, 'enroute.decision': 22, 'enroute.lateDecision': 52 } },
  { id: 'turn-away', phase: 'enroute', dur: 40, turn: -120, v: 100, moments: { 'enroute.turnAway': 0, 'enroute.turnedAway': 'end' } },
  // ---- approach ----
  { id: 'descent-start', phase: 'approach', dur: 8, alt: 1160, altEase: 'in', v: 95, rpm: 2000, moments: { 'approach.descending': 0 } },
  { id: 'descent', phase: 'approach', dur: 50, alt: 660, v: 90, rpm: 1900, moments: { 'approach.airportInSight': 25 } },
  { id: 'base', phase: 'approach', dur: 14, alt: 520, v: 78, flaps: 10, rpm: 1700, moments: { 'approach.base': 0 } },
  { id: 'turn-final', phase: 'approach', dur: 30, turn: -90, alt: 450, v: 70, flaps: 20, moments: { 'approach.turnFinal': 0 } },
  { id: 'final', phase: 'approach', dur: 40, alt: 200, v: 65, flaps: 30, rpm: 1500, moments: { 'approach.finalEstablished': 4 } },
  // ---- landing ----
  { id: 'short-final', phase: 'landing', dur: 28.5, alt: 20, v: 62, moments: { 'landing.shortFinal': 0, 'landing.overThreshold': 26 } },
  { id: 'flare', phase: 'landing', dur: 6, alt: 0, altEase: 'out', v: 50, pitch0: -3, pitch: 6, rpm: 900, moments: { 'landing.flare': 0, 'landing.touchdown': 'end' } },
  { id: 'derotate', phase: 'landing', ground: true, dur: 3, v: 44, pitch0: 6, pitch: 0 },
  { id: 'rollout', phase: 'landing', ground: true, dist: 240, v: 12, rpm: 1000, moments: { 'landing.rollout': 2 } },
  { id: 'to-exit', phase: 'landing', ground: true, dist: 30, v: 10 },
  { id: 'exit-turn', phase: 'landing', ground: true, turn: -90, radius: 18, v: 8, moments: { 'landing.exit': 0 } },
  { id: 'clear', phase: 'landing', ground: true, dist: 35, v: 0, moments: { 'landing.clear': 6 } },
  { id: 'stopped', phase: 'landing', ground: true, dur: 3, moments: { 'landing.stopped': 0 } },
];

export function buildLocalFlight() {
  const flight = buildFlight({ axis: HOME.hdg, start: { x: 550, z: 135, hdg: 180, rpm: 0 }, legs: LEGS });
  flight.fieldFt = FIELD_FT;
  // the destination runway is laid under the touchdown point: 250 m beyond its threshold, on the landing heading
  const td = flight.sample(flight.moments['landing.touchdown']), [dx, dz] = flight.dirOf(td.hdg), TD = 250;
  const dest = { name: 'dest', threshold: { x: td.x - dx * TD, z: td.z - dz * TD }, hdg: td.hdg };
  // the ground track at each field, in that field's runway coordinates, becomes its yellow taxi line
  const local = (ap, s) => { const [ax, az] = flight.dirOf(ap.hdg), px = s.x - ap.threshold.x, pz = s.z - ap.threshold.z; return [px * ax + pz * az, -px * az + pz * ax]; };
  const track = (ap, t0, t1) => { const pts = []; for (let t = t0; t <= t1; t += 0.25) pts.push(local(ap, flight.sample(t))); return pts; };
  const M = flight.moments, exitU = local(dest, flight.sample(M['landing.exit']))[0] + 18;
  flight.airports = [
    { ...HOME, spec: {
      name: 'home', runway: { length: 1500, width: 45.7, numbers: ['27', '9'], aiming: 300 },
      taxiways: [{ pts: [[33, 85], [1005, 85]], width: 12 }, ...[40, 440, 710, 1000].map((u) => ({ pts: [[u, 22], [u, 85]], width: 14 })), { pts: [[550, 85], [550, 100]], width: 14 }],
      aprons: [[490, 97, 632, 182]],
      lines: [track(HOME, flight.moments['taxi.rolling'] - 3, M['takeoff.linedUp']), [[40, 85], [1000, 85]], ...[40, 710, 1000].map((u) => [[u, 85], [u, 24]])],
      holds: [40, 440, 710, 1000].map((u) => ({ u, w: 52, width: 14, turn: Math.PI / 2 })),
      signs: [
        { u: 430.5, w: 54, text: '27-9', kind: 'runway', face: 90 }, { u: 449.5, w: 54, text: 'A2', kind: 'location', face: 90 },
        { u: 462, w: 94, text: 'A', kind: 'location', face: 0 }, { u: 464.4, w: 94, text: '27 →', kind: 'direction', face: 0 },
        { u: 540, w: 96, text: '← A', kind: 'direction', face: 90 },
      ],
      hangars: [{ u: 520, w: 205, len: 36, wid: 26, h: 7 }, { u: 590, w: 205, len: 36, wid: 26, h: 7 }, { u: 662, w: 150, len: 30, wid: 22, h: 6, turn: 90 }],
      tower: { u: 700, w: 215 }, windsock: { u: 300, w: -45, turn: 180 }, papi: { u: 300, w: -32 },
    } },
    { ...dest, spec: {
      name: 'dest', runway: { length: 900, width: 18.3, numbers: ['9', '27'] },
      taxiways: [{ pts: [[exitU, -8], [exitU, -62]], width: 11 }],
      aprons: [[exitU - 55, -48, exitU + 55, -104]],
      lines: [track(dest, M['landing.exit'] - 1, flight.duration)],
      holds: [{ u: exitU, w: -34, width: 11, turn: -Math.PI / 2 }],
      signs: [{ u: exitU + 8, w: -36, text: '9-27', kind: 'runway', face: -90 }],
      hangars: [{ u: exitU - 30, w: -122, len: 28, wid: 20, h: 6, turn: 180 }, { u: exitU + 34, w: -122, len: 28, wid: 20, h: 6, turn: 180 }],
      windsock: { u: 300, w: 30 }, papi: { u: 250, w: -15 },
    } },
  ];
  flight.clearings = [{ ap: HOME, u: 750, w: 70, r: 950 }, { ap: dest, u: 450, w: -30, r: 580 }].map((c) => { const [ax, az] = flight.dirOf(c.ap.hdg); return [c.ap.threshold.x + ax * c.u - az * c.w, c.ap.threshold.z + az * c.u + ax * c.w, c.r]; });
  flight.local = local; flight.home = HOME; flight.dest = dest;
  return flight;
}
