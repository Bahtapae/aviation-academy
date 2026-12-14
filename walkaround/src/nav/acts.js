// Section 9: the "Try it" activities of Parts 4 to 6, by the name a study step gives in its `act`. Each one is made
// when its step opens (study.js actApi) and stopped when the step closes: it draws its own panel, and may take over the
// chart, the 3D view and the keys while it runs.
import { createFlightAct } from './legfly.js';
import { createWhereAct } from './whereami.js';
import { createSpinAct, createNeedleAct, createWhichAct, createTrackAct, createMorseAct } from './vorui.js';
import { createGpsAct } from './gpsmap.js';

export const ACTS = {
  flight: createFlightAct,                                                   // Part 4: fly the leg, call the checkpoints
  where: (a) => createWhereAct(a, { tick: 'where', drops: 3 }),             // Part 4: "Where am I?", a clear day
  haze: (a) => createWhereAct(a, { tick: 'haze', drops: 2, haze: 4 }),      // Part 4: the same, 4 NM of haze
  spin: createSpinAct,                                                       // Part 5: predict: turn in place
  morse: createMorseAct,                                                     // Part 5: identify the station
  needle: createNeedleAct,                                                   // Part 5: Fly the Needle
  which: (a) => createWhichAct(a, { mode: a.s.mode, need: a.s.need || 3 }), // Part 5: which airplane is where
  track: createTrackAct,                                                     // Part 5: intercept and track a radial
  gps: createGpsAct,                                                         // Part 5: the GPS map and its limits
  fix: (a) => createWhereAct(a, { tick: 'fix', drops: 2, vor: true }),      // Part 6: "Where am I?" with the VOR
};
