# Guided flight

One continuous, automatically flown Cessna 172 flight, from the walkaround to the runway exit, that stops at
checkpoints to ask a question from a section's bank. Page: `flight/index.html` (built by `walkaround/build-flight.mjs`).

The flight and the lesson are separate:

| File | What it holds |
| --- | --- |
| `sequence.js` | The engine. Turns a list of legs into a flight that can be sampled at any time. |
| `plan-local.js` | The flight itself: legs, speeds, named moments, the two airports. No questions. |
| `world.js`, `airport.js` | Scenery, runways, signs, and the lesson's scene conditions (traffic, weather). |
| `lessons/<name>.js` | One section's lesson: phases, scene conditions, checkpoints, captions, view cues. |
| `lessons/index.js` | The list of lessons. `flight/?lesson=<id>` opens one; the first is the default. |
| `lesson.js` | Runs checkpoints: holds the flight clock, shows the card, resumes. |
| `host.js` | Joins the flight to the walkaround page (same airplane, door and Get in). |

## Add a checkpoint

Edit the lesson file, add one line to `checkpoints`, rebuild. The flight does not change.

```js
{ id: 'taxi-sign', phase: 'taxi', at: { moment: 'taxi.onTaxiway', after: 6 }, question: 'PJR-XXXX-00',
  cue: 'One sentence saying what the student is looking at.', look: { yaw: -20, pitch: -6 } },
```

- `question` is an id from the lesson's bank. Wording, choices, answer and explanations are read from the bank.
- `at` is a named moment (`'approach.base'`), a moment with an offset in seconds (`{ moment, after }`), or a time
  within a phase (`{ phase: 'taxi', time: 22 }`).
- `look` turns the view to the cue while the flight is held: `yaw` and `pitch` in degrees from the nose, `fov` to
  zoom, `cuePitch` if the cue sits above the centre of that view (used on phones, where the card is a bottom sheet),
  or `target: 'traffic'`.
- A phase can hold any number of checkpoints. Each fires once per run, in time order.

Named moments:

- Preflight: `preflight.fuelSample` (the student clicks "Sample the fuel")
- Taxi: `taxi.engineStart`, `taxi.rolling`, `taxi.onTaxiway`, `taxi.turnToRunway`, `taxi.trafficTouchdown`, `taxi.holdShort`
- Takeoff: `takeoff.lineUp`, `takeoff.linedUp`, `takeoff.cleared`, `takeoff.rolling`, `takeoff.rotate`,
  `takeoff.liftoff`, `takeoff.300agl`, `takeoff.500agl`
- In flight: `enroute.onCourse`, `enroute.climbing`, `enroute.levelOff`, `enroute.cruise`, `enroute.decision`,
  `enroute.turnAway`, `enroute.turnedAway`
- Approach: `approach.descending`, `approach.airportInSight`, `approach.base`, `approach.turnFinal`,
  `approach.finalEstablished`
- Landing: `landing.shortFinal`, `landing.overThreshold`, `landing.flare`, `landing.touchdown`, `landing.rollout`,
  `landing.exit`, `landing.clear`, `landing.stopped`

## Change the timing

Each leg in `plan-local.js` has a `dur` (seconds) or `dist` (metres). Change one and every later moment, and every
checkpoint attached to a moment, moves with it. `flight/?rate=2` plays the flight at double speed for checking.

## A lesson for another section

Copy `lessons/judgment.js`, point `bank` at that section's questions, choose `phases`, `scene` and `checkpoints`,
set `title` and `back`, and add it to `lessons/index.js`.

## Build and test

```
cd walkaround && node build-flight.mjs        # writes ../flight/index.html
node tests/flight.cjs                         # needs a static server on the repo root at port 8765
```
