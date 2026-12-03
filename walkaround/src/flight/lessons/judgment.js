// Lesson content for the guided flight: Pilot Judgment and Risk.
// A lesson chooses the phases it uses, the conditions of the scene, and its checkpoints. Each checkpoint is one
// question from the section's bank, attached to a named moment of the flight (see the flight plan) or to a time
// within a phase, for example { phase: 'taxi', time: 22 } or { moment: 'approach.base', after: 5 }.
// Add a checkpoint here and it appears at that moment: the flight itself does not change.
import { QUESTIONS } from '../../cockpit/bank/index.js';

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
