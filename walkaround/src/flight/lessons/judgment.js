// Lesson content for the guided flight: Pilot Judgment and Risk.
// A lesson chooses the phases it uses, the conditions of the scene, and its checkpoints. Each checkpoint is one
// question from the section's bank, attached to a named moment of the flight (see the flight plan) or to a time
// within a phase, for example { phase: 'taxi', time: 22 } or { moment: 'approach.base', after: 5 }.
// Add a checkpoint here and it appears at that moment: the flight itself does not change.
import { QUESTIONS } from '../../cockpit/bank/index.js';

// ---- The rest of the bank ----
// Every other question, grouped at the moment of the flight where a pilot would face it. Several questions at one
// moment are asked one after another while the flight is held there. Each id appears exactly once.
const PLACED = [
  { phase: 'taxi', at: 'taxi.engineStart', look: { yaw: 0, pitch: -6 }, cue: 'Engine running on the ramp, passengers aboard, before you start to taxi.',
    ids: ['FAA-PAR-08', 'PJR-WORK-02'] },
  { phase: 'taxi', at: { moment: 'taxi.onTaxiway', after: 4 }, look: { yaw: 0, pitch: -7 }, cue: 'Taxiing along taxiway A, following the yellow line and talking to the tower.',
    ids: ['PJR-NIGHT-12', 'PJR-WORK-09'] },
  { phase: 'taxi', at: 'taxi.holdShort', look: { target: 'traffic', fov: 46 }, cue: 'Still holding short of Runway 27 with the run-up done, waiting for your clearance.',
    ids: ['PJR-PRS-07', 'PJR-ATT-02'] },
  { phase: 'takeoff', at: 'takeoff.linedUp', look: { yaw: 0, pitch: -6 }, cue: 'Lined up on the centre line of Runway 27, about to add power.',
    ids: ['FAA-PAR-45'] },
  { phase: 'takeoff', at: 'takeoff.300agl', look: { yaw: 0, pitch: -13 }, cue: 'Still 300 feet above the runway you just left, with open fields ahead.',
    ids: ['FAA-CAX-14', 'PJR-EMER-08'] },
  { phase: 'takeoff', at: { moment: 'takeoff.500agl', after: -1 }, look: { yaw: 0, pitch: -10 }, cue: 'Climbing through 500 feet, nose high, the horizon low in the windshield.',
    ids: ['FAA-CAX-29'] },
  { phase: 'enroute', at: 'enroute.climbing', look: { yaw: 0, pitch: -2 }, cue: 'Climbing on course. This is the time to look outside for traffic and to listen on the radio.',
    ids: ['FAA-PAR-56', 'FAA-SPA-02', 'PJR-WORK-07', 'PJR-WORK-08', 'PJR-WORK-01', 'PJR-WORK-10', 'PJR-WORK-13', 'PJR-WORK-14', 'PJR-TOOL-10', 'PJR-AUTO-06'] },
  { phase: 'enroute', at: 'enroute.levelOff', look: { yaw: 0, pitch: -1, fov: 56 }, cue: 'Level at 2,000 feet. Settle into the cruise: navigation, fuel, and the equipment helping you.',
    ids: ['PJR-FUEL-10', 'PJR-FUEL-03', 'PJR-FUEL-04', 'PJR-FUEL-09', 'PJR-FUEL-11', 'PJR-FUEL-08', 'PJR-WORK-04', 'PJR-WORK-11', 'PJR-AUTO-01', 'PJR-AUTO-02', 'PJR-AUTO-03', 'PJR-AUTO-05', 'PJR-AUTO-07',
      'FAA-IRA-52', 'FAA-IRA-53', 'PJR-ATT-06', 'PJR-TOOL-03', 'PJR-TOOL-09', 'PJR-TOOL-11', 'PJR-TOOL-12'] },
  { phase: 'enroute', at: 'enroute.cruise', look: { yaw: -2.6, pitch: -22, fov: 40 }, cue: 'In cruise with the engine and flight instruments in front of you: what if something goes wrong with the airplane, or with you?',
    ids: ['PJR-ACFT-02', 'PJR-ACFT-07', 'PJR-ACFT-08', 'PJR-ATT-08', 'PJR-EMER-01', 'PJR-EMER-02', 'FAA-PAR-37', 'FAA-SPA-20', 'PJR-EMER-14', 'PJR-EMER-03', 'FAA-SPA-24', 'PJR-EMER-05', 'FAA-PAR-41',
      'PJR-EMER-04', 'PJR-EMER-07', 'PJR-EMER-11', 'PJR-EMER-15', 'PJR-EMER-09', 'PJR-EMER-10', 'PJR-EMER-12', 'PJR-FIT-09', 'FAA-IRA-45', 'PJR-FIT-11', 'FAA-PAR-47', 'PJR-FIT-12', 'PJR-FIT-13',
      'PJR-FIT-16', 'PJR-FUEL-05'] },
  { phase: 'enroute', at: 'enroute.decision', look: { yaw: 0, pitch: 1, fov: 56 }, cue: 'The line of storms is still across your course, and you have not turned yet.',
    ids: ['PJR-WX-19', 'PJR-WX-11', 'FAA-CAX-25', 'FAA-PAR-13', 'PJR-WX-07', 'PJR-WX-12', 'PJR-AUTO-04', 'PJR-WX-13', 'PJR-WX-10', 'PJR-WX-06', 'PJR-WX-05', 'PJR-MIN-08', 'PJR-ATT-03', 'PJR-PRS-03',
      'PJR-PRS-06', 'PJR-CHAIN-04'] },
  { phase: 'enroute', at: { moment: 'enroute.turnedAway', after: -2 }, look: { yaw: 0, pitch: -3, fov: 56 }, cue: 'You have turned away from the storms and are heading for another airport.',
    ids: ['PJR-FUEL-06', 'PJR-FUEL-07', 'PJR-WX-14', 'PJR-EMER-16'] },
  { phase: 'approach', at: { moment: 'approach.descending', after: 4 }, look: { yaw: 0, pitch: -6, fov: 52 }, cue: 'Descending toward the airport, still a few miles out: time to plan the arrival.',
    ids: ['PJR-WORK-05', 'PJR-LAND-09', 'PJR-LAND-03', 'PJR-LAND-04', 'PJR-LAND-06', 'PJR-CHAIN-06', 'PJR-LAND-11', 'FAA-PAR-22', 'PJR-LAND-07', 'PJR-WX-15', 'PJR-WX-16', 'PJR-WX-17', 'PJR-WX-08'] },
  { phase: 'approach', at: 'approach.base', look: { yaw: -38, pitch: -9, fov: 50 }, cue: 'On the base leg, with the runway to your left and the turn to final coming.',
    ids: ['PJR-WORK-06', 'PJR-WORK-12', 'PJR-LAND-12'] },
  { phase: 'approach', at: { moment: 'approach.finalEstablished', after: 12 }, look: { yaw: 0, pitch: -4, cuePitch: 0.5, fov: 27 }, cue: 'Still on final, about a mile from the narrow runway.',
    ids: ['PJR-NIGHT-05', 'PJR-LAND-05', 'PJR-ATT-04'] },
  { phase: 'landing', at: 'landing.shortFinal', look: { yaw: 0, pitch: -6, cuePitch: -0.5, fov: 34 }, cue: 'Still on short final at 200 feet, with the runway ahead.',
    ids: ['PJR-LAND-01', 'PJR-LAND-10'] },
  { phase: 'landing', at: { moment: 'landing.touchdown', after: 1 }, look: { yaw: 0, pitch: -6 }, cue: 'The main wheels have just touched the runway.',
    ids: ['PJR-LAND-02', 'PJR-LAND-08'] },
  { phase: 'landing', at: 'landing.stopped', look: { yaw: 0, pitch: -8 }, cue: 'Stopped on the taxiway, clear of the runway.',
    ids: ['PJR-EMER-13', 'PJR-EMER-17'] },
];
const APPROVED = ['PJR-ACFT-09', 'PJR-WORK-03', 'PJR-EMER-06', 'PJR-WX-18', 'PJR-FIT-18', 'FAA-SPA-32'];
const placedIds = new Set([...APPROVED, ...PLACED.flatMap((g) => g.ids)]);
// everything left is a planning, fitness or go/no-go decision made on the ground: it is asked on the ramp, after the fuel sample
const onTheRamp = QUESTIONS.filter((q) => !placedIds.has(q.id)).map((q) => q.id);
const more = [
  ...onTheRamp.map((id) => ({ id: 'ramp-' + id, phase: 'preflight', at: 'preflight.fuelSample', question: id, cue: 'Still on the ramp, before you board: the planning and go or no-go decisions for this flight.' })),
  ...PLACED.flatMap((g) => g.ids.map((id) => ({ id: g.phase + '-' + id, phase: g.phase, at: g.at, question: id, cue: g.cue, look: g.look }))),
];

export default {
  id: 'pilot-judgment', title: 'Pilot judgment and risk', back: '../#/course/2', bank: QUESTIONS,
  phases: ['preflight', 'taxi', 'takeoff', 'enroute', 'approach', 'landing'],
  scene: {
    // an airplane lands on Runway 27 while you hold short
    traffic: [{ airport: 'home', touchdown: 'taxi.trafficTouchdown' }],
    // a line of storm cells builds across the course during the climb
    storm: { appears: { moment: 'enroute.climbing', after: -4 }, from: 'enroute.decision', cells: [0, -23, 24], buildSeconds: 55 },
  },
  checkpoints: [
    { id: 'fuel-sample', phase: 'preflight', at: 'preflight.fuelSample', question: 'PJR-ACFT-09',
      cue: 'You drained a fuel sample from the left wing. Blue fuel floats on a clear layer at the bottom of the cup.', figure: 'fuel-sample' },
    { id: 'hold-short', phase: 'taxi', at: 'taxi.holdShort', question: 'PJR-WORK-03',
      cue: 'You are stopped at the hold-short line for Runway 27. The airplane that just landed is rolling out on the runway in front of you.', look: { target: 'traffic', fov: 46 } },
    { id: 'climb-300', phase: 'takeoff', at: 'takeoff.300agl', question: 'PJR-EMER-06',
      cue: 'The altimeter is passing 1,100 feet: you are 300 feet above the runway you just left. Open fields lie ahead.', look: { yaw: 0, pitch: -13 } },
    { id: 'storm-line', phase: 'enroute', at: 'enroute.decision', question: 'PJR-WX-18',
      cue: 'A line of storms has built across your course. Under its dark base there is a strip of daylight.', look: { yaw: 0, pitch: 1, fov: 56 } },
    { id: 'narrow-runway', phase: 'approach', at: { moment: 'approach.finalEstablished', after: 12 }, question: 'PJR-FIT-18',
      cue: 'Runway 9 is straight ahead, about a mile away. It is 60 feet wide; the runway you took off from is 150.', look: { yaw: 0, pitch: -4, cuePitch: 0.5, fov: 27 } },
    { id: 'short-final', phase: 'landing', at: 'landing.shortFinal', question: 'FAA-SPA-32',
      cue: 'Short final, 200 feet up: 65 knots, lined up with the centre line, two red and two white lights beside the runway.', look: { yaw: 0, pitch: -6, cuePitch: -0.5, fov: 34 } },
    ...more,
  ],
  // where the view turns by itself at a few moments, so the student is looking at what matters (yaw and pitch in
  // degrees from the nose, fov = how wide the view is). Dragging the view takes it back; these never fight the student.
  views: [
    { at: 'taxi.rolling', yaw: 0, pitch: -7, fov: 62 },
    { at: 'takeoff.rolling', yaw: 0, pitch: -6, fov: 58 },
    { at: 'enroute.levelOff', yaw: 0, pitch: -1, fov: 56 },
    { at: 'enroute.turnAway', yaw: -30, pitch: -6, fov: 58 },
    { at: 'approach.descending', yaw: -24, pitch: -9, fov: 52 },
    { at: 'approach.turnFinal', yaw: -38, pitch: -9, fov: 50 },
    { at: { moment: 'approach.finalEstablished', after: -5 }, yaw: 0, pitch: -5, fov: 36 },
    { at: 'landing.flare', yaw: 0, pitch: -5, fov: 50 },
    { at: 'landing.rollout', yaw: 0, pitch: -6, fov: 60 },
    { at: 'landing.exit', yaw: -22, pitch: -8, fov: 62 },
    { at: 'landing.clear', yaw: 0, pitch: -7, fov: 62 },
  ],
  // what you hear and what the flight is doing, shown as one line under the phase name
  captions: [
    { at: 'taxi.engineStart', secs: 6, text: 'Door closed, seat belts on, engine start.' },
    { at: 'taxi.rolling', secs: 9, text: 'Taxiing to Runway 27 by taxiway A and intersection A2. Follow the yellow line.' },
    { at: 'taxi.turnToRunway', secs: 5, text: 'Right turn onto A2. The red sign and the four yellow lines mark the hold-short point.' },
    { at: { moment: 'taxi.holdShort', after: -8 }, secs: 18, radio: 'Tower', text: '“Cessna 12345, hold short Runway 27, landing traffic.”' },
    { at: 'takeoff.lineUp', secs: 12, radio: 'Tower', text: '“Cessna 12345, Runway 27 at A2, line up and wait.”' },
    { at: { moment: 'takeoff.cleared', after: -3 }, secs: 5, radio: 'Tower', text: '“Cessna 12345, Runway 27, cleared for takeoff.”' },
    { at: { moment: 'takeoff.cleared', after: 2 }, secs: 6, text: 'Lined up on the centre line. Full power.' },
    { at: 'takeoff.rotate', secs: 5, text: '55 knots: rotate.' },
    { at: 'takeoff.liftoff', secs: 12, text: 'Climbing at 76 knots.' },
    { at: 'enroute.onCourse', secs: 10, text: 'On course, heading 300, climbing to 2,000 feet.' },
    { at: 'enroute.cruise', secs: 12, text: 'Level at 2,000 feet. The sky ahead is getting darker.' },
    { at: { moment: 'enroute.decision', after: -8 }, secs: 8, radio: 'Another pilot', text: '“I’m going under. It’s just rain.”' },
    { at: 'enroute.turnAway', secs: 14, text: 'Turning left, away from the line, toward a small airfield in clear air.' },
    { at: 'approach.descending', secs: 12, text: 'Descending. The airfield is ahead and to the left.' },
    { at: 'approach.base', secs: 10, text: 'Flaps 10. Slowing to 78 knots.' },
    { at: 'approach.turnFinal', secs: 12, text: 'Left turn onto final for Runway 9.' },
    { at: { moment: 'approach.finalEstablished', after: 14 }, secs: 10, text: 'Full flaps, 65 knots. The approach is stable.' },
    { at: 'landing.flare', secs: 6, text: 'Power to idle. Round out and hold it off.' },
    { at: 'landing.touchdown', secs: 6, text: 'Main wheels down, then the nose wheel.' },
    { at: 'landing.exit', secs: 10, text: 'Slow enough to turn. Left onto the taxiway.' },
    { at: 'landing.clear', secs: 12, text: 'Past the hold line: clear of the runway.' },
  ],
};
