# Guided flight

One continuous, automatically flown Cessna 172 flight, from the walkaround to the runway exit. The airplane's motion
is guided; the student makes the pilot's decisions. Page: `flight/index.html` (built by `walkaround/build-flight.mjs`).

The page opens on a start screen with two ways in, side by side: **Study** (nine short lessons, `../judgment/`) and
**Start Guided Flight**. `flight/?start=study` and `flight/?start=fly` go straight to one of them. The flight stops
at checkpoints. A checkpoint is either a question from the section's bank or a card the lesson draws itself, which is
how the scenario shows a briefing, a pilot's personal minimums and a passenger's message, and lets the choice change
what happens next (stay on the ground, divert early, or press on and turn late).

The flight and the lesson are separate:

| File | What it holds |
| --- | --- |
| `sequence.js` | The engine. Turns a list of legs into a flight that can be sampled at any time. |
| `plan-local.js` | The flight itself: legs, speeds, named moments, the two airports. No questions. |
| `world.js`, `airport.js` | Scenery, runways, signs, and the lesson's scene conditions (traffic, weather). |
| `lessons/<name>.js` | One section's lesson: phases, scene conditions, checkpoints, captions, view cues. |
| `lessons/index.js` | The list of lessons. `flight/?lesson=<id>` opens one; the first is the default. |
| `lesson.js` | Runs checkpoints: holds the flight clock, shows the card, resumes. Scenario cards may `skip` a later checkpoint, `jump` the clock, or `rewind` to replay a decision. |
| `host.js` | Joins the flight to the walkaround page (same airplane, door and Get in), and owns the start screen, the Study overlay and the debriefs. |
| `../judgment/content.js` | The nine Study lessons, the glossary and the topic names shared with the flight's cards. |
| `../judgment/study.js`, `visuals.js` | The Study overlay: lesson list, pictures, definitions in place, each lesson's decision, the application question, saved progress (`localStorage` key `aviation-academy-pjr-v2`). |
| `../judgment/scenario.js` | The flight's scenario, “the lunch flight”: its cards, branches and debrief. |

## Add a checkpoint

Edit the lesson file, add one line to `checkpoints`, rebuild. The flight does not change.

```js
{ id: 'taxi-sign', phase: 'taxi', at: { moment: 'taxi.onTaxiway', after: 6 }, question: 'PJR-XXXX-00',
  cue: 'One sentence saying what the student is looking at.', look: { yaw: -20, pitch: -6 } },
```

- `question` is an id from the lesson's bank. Wording, choices, answer and explanations are read from the bank.
- `observe` (optional) is one sentence telling the student what to look at. The choices stay hidden until they press
  "I have looked. Show the question".
- `topic` (optional) names the Study topic; by default it comes from the question's subtopic. The card shows the
  topic's name and, after the answer, a "Study card" button that opens that lesson and returns to the same moment.
- Instead of `question`, a checkpoint may give `render(api)` and draw its own card (see `../judgment/scenario.js`).
  `api.done(result)` closes it and resumes the flight.
- `at` is a named moment (`'approach.base'`), a moment with an offset in seconds (`{ moment, after }`), or a time
  within a phase (`{ phase: 'taxi', time: 22 }`).
- `look` turns the view to the cue while the flight is held: `yaw` and `pitch` in degrees from the nose, `fov` to
  zoom, `cuePitch` if the cue sits above the centre of that view (used on phones, where the card is a bottom sheet),
  or `target: 'traffic'`.
- A phase can hold any number of checkpoints. Each fires once per run, in time order.

Named moments:

- Preflight: `preflight.briefing` (fired when the student presses Start Guided Flight), `preflight.fuelSample` (the student clicks "Sample the fuel")
- Taxi: `taxi.engineStart`, `taxi.rolling`, `taxi.onTaxiway`, `taxi.turnToRunway`, `taxi.trafficTouchdown`, `taxi.holdShort`
- Takeoff: `takeoff.lineUp`, `takeoff.linedUp`, `takeoff.cleared`, `takeoff.rolling`, `takeoff.rotate`,
  `takeoff.liftoff`, `takeoff.300agl`, `takeoff.500agl`
- In flight: `enroute.onCourse`, `enroute.climbing`, `enroute.levelOff`, `enroute.cruise`, `enroute.decision`,
  `enroute.lateDecision`, `enroute.turnAway`, `enroute.turnedAway`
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
node tests/study.cjs                          # the Study path: lesson, definition, decision, question, citation, resume
node tests/guided-delay.cjs                   # the flight's ground branch: briefing, cues, delay, debrief, replay
node tests/guided-flight.cjs                  # the whole flight twice: divert early, then replay and press on
```

The tests need no web server (Playwright serves the repository itself) and use software WebGL, so the full flight
takes about half an hour.

## The scene

The flight has its own morning sky (`MORNING` in `world.js`), two rings of distant ridges for depth, and the lesson's
weather: the sky stays clear through the climb, the line of storms from the briefing builds once level, and it closes
in only if the student presses on past the decision point (`scene.storm.approach`).
