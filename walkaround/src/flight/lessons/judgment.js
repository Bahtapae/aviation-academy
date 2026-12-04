// Lesson content for the guided flight: Pilot Judgment and Risk.
// One flight is one story: "the lunch flight." A fictional pilot, Maya, takes a passenger to a family lunch on a
// morning when a line of thunderstorms is forecast across her route. The student makes Maya's decisions; the
// airplane's motion stays guided. The flight asks a small, coherent set of decisions, each at the moment a pilot
// would face it. The complete question bank stays available on the practice page (../cockpit/).
//
// A checkpoint is either a question from the bank (question: id) or a card the scenario draws itself (render).
// It is attached to a named moment of the flight (see the flight plan) or to a time within a phase, for example
// { phase: 'taxi', time: 22 } or { moment: 'approach.base', after: 5 }. topic is the Study topic it belongs to, so
// the card can carry the same name as the lesson and open it. observe hides the choices until the student has looked.
import { QUESTIONS, OBJECTIVES } from '../../cockpit/bank/index.js';
import { TOPIC_OF_SUB } from '../../judgment/content.js';
import { SCENARIO_CHECKPOINTS, bindScenario, debriefHtml, resetScenario, S } from '../../judgment/scenario.js';

const [BRIEFING, UPDATE, LATE, ARRIVAL] = SCENARIO_CHECKPOINTS;

export default {
  id: 'pilot-judgment', title: 'Pilot judgment and risk', back: '../#/course/2', bank: QUESTIONS, objectives: OBJECTIVES,
  phases: ['preflight', 'taxi', 'takeoff', 'enroute', 'approach', 'landing'],
  topicOf: (q) => TOPIC_OF_SUB[q.sub] || null,
  scenario: { bind: bindScenario, debrief: debriefHtml, reset: resetScenario, state: S },
  scene: {
    // an airplane lands on Runway 27 while you hold short
    traffic: [{ airport: 'home', touchdown: 'taxi.trafficTouchdown' }],
    // the sky is clear through the climb; the line of storms in the briefing builds across the course once level. If the student presses on past
    // the decision point, it closes in (approach) until the late decision.
    storm: { appears: { moment: 'enroute.levelOff', after: -3 }, from: 'enroute.decision', cells: [0, -23, 24], buildSeconds: 30,
      approach: { from: 'enroute.decision', to: 'enroute.lateDecision', metres: 15000, clears: 'enroute.turnedAway' } },
  },
  checkpoints: [
    BRIEFING,
    { id: 'fuel-sample', phase: 'preflight', at: 'preflight.fuelSample', question: 'PJR-ACFT-09',
      cue: 'You drained a fuel sample from the left wing. Look at the cup before you decide.', figure: 'fuel-sample',
      observe: 'In the cup, find where the blue fuel ends. What is underneath it?' },
    { id: 'passenger-brief', phase: 'taxi', at: 'taxi.engineStart', question: 'PJR-WORK-02', look: { yaw: 0, pitch: -6 },
      cue: 'Engine running on the ramp. Sam is in the right seat, excited, and has not stopped talking since the door closed.' },
    { id: 'hold-short', phase: 'taxi', at: 'taxi.holdShort', question: 'PJR-WORK-03', look: { target: 'traffic', fov: 46 },
      cue: 'You are stopped at the hold-short line for Runway 27, with the run-up done.',
      observe: 'Look at the runway in front of you. Find the airplane that has just landed before you read on.' },
    { id: 'climb-300', phase: 'takeoff', at: 'takeoff.300agl', question: 'PJR-EMER-06', topic: 'ahead', look: { yaw: 0, pitch: -13 },
      cue: 'The altimeter is passing 1,100 feet: you are 300 feet above the runway you just left. The engine is running normally. A pilot who is ahead of the airplane has already decided what to do if it stops here.',
      observe: 'Look over the nose. Where could you land from here?' },
    UPDATE, LATE, ARRIVAL,
    { id: 'narrow-runway', phase: 'approach', at: { moment: 'approach.finalEstablished', after: 12 }, question: 'PJR-FIT-18', look: { yaw: 0, pitch: -4, cuePitch: 0.5, fov: 27 },
      cue: 'Cedar Flats, Runway 9, is straight ahead, about a mile away. It is 60 feet wide; the runway you took off from is 150.',
      observe: 'Look at the runway. Does it look the way the runway at home looks from a mile out?' },
    { id: 'short-final', phase: 'landing', at: 'landing.shortFinal', question: 'FAA-SPA-32', topic: 'reassess', look: { yaw: 0, pitch: -6, cuePitch: -0.5, fov: 34 },
      cue: 'Short final, 200 feet up: 65 knots, lined up with the centre line, two red and two white lights beside the runway. This approach is stable. The decision to go around is one you make before you need it.' },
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
    { at: 'enroute.cruise', secs: 14, text: 'Level at 2,000 feet. The sky ahead is getting darker, earlier than forecast.' },
    { at: { moment: 'enroute.decision', after: -8 }, secs: 8, radio: 'Another pilot', text: '“I’m going under. It’s just rain.”' },
    { at: { moment: 'enroute.decision', after: 3 }, secs: 12, text: 'Holding your course toward the line. The air is getting rough.' },
    { at: { moment: 'enroute.lateDecision', after: -12 }, secs: 12, radio: 'Sam', text: '“Is it supposed to look like that?”' },
    { at: 'enroute.turnAway', secs: 14, text: 'Turning left, away from the line, toward Cedar Flats in clear air.' },
    { at: 'approach.descending', secs: 12, text: 'Descending. Cedar Flats is ahead and to the left.' },
    { at: 'approach.base', secs: 10, text: 'Flaps 10. Slowing to 78 knots.' },
    { at: 'approach.turnFinal', secs: 12, text: 'Left turn onto final for Runway 9.' },
    { at: { moment: 'approach.finalEstablished', after: 14 }, secs: 10, text: 'Full flaps, 65 knots. The approach is stable.' },
    { at: 'landing.flare', secs: 6, text: 'Power to idle. Round out and hold it off.' },
    { at: 'landing.touchdown', secs: 6, text: 'Main wheels down, then the nose wheel.' },
    { at: 'landing.exit', secs: 10, text: 'Slow enough to turn. Left onto the taxiway.' },
    { at: 'landing.clear', secs: 12, text: 'Past the hold line: clear of the runway.' },
  ],
};
