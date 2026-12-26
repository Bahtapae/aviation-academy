# mn-10-v4: The climb: nose, power, right foot

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-10-v4
- Module 10, video 4 of 5: Step by step
- Title: The climb: nose, power, right foot
- Target length: 2:00
- Made: 1:59.983 (119.983 s), 275 words of narration as spoken (265 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.9 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- You fly at 4,500 feet, and you want to be at 5,000. Many people think: pull, and the airplane goes up. It does, for a moment. Then it gets slow, and it stops climbing. Pulling alone is not a climb.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Basic Flight Maneuvers_
- So this is the order. The nose, the power, the foot, the trim. First, raise the nose a little, and look at your new picture. The horizon is now lower, behind the nose. Then push the throttle in, smoothly, to full power.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Basic Flight Maneuvers_
- And now your right foot. With full power and a high nose, the airplane wants to go to the left. The propeller does this. Its right side pulls harder than its left side. And its wind turns around the body, and pushes against the tail.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Basic Flight Maneuvers_
- Look at the ball. It has rolled to the right. There is an old rule: step on the ball. The ball is on the right, so press the right pedal, until it is in the middle again. In every climb. In every takeoff, too.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Basic Flight Maneuvers_
- How fast do you climb? In the Cessna 172, the normal climb is 75 to 85 knots. The power is already full, so it cannot help you. You hold the speed with the nose. Too slow? Lower it a little. Too fast? Raise it a little.  
  _Source: Cessna 172S Information Manual (Revision 5, July 2004), section 4, Normal Procedures; Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Basic Flight Maneuvers_
- You climb with full power, but only with 68 knots. What do you do? Pull the nose higher? Or let it go a little lower?
- A little lower. The speed comes back, and you climb better than before. Next: how you stop a climb, exactly at your altitude.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Basic Flight Maneuvers; Cessna 172S Information Manual (Revision 5, July 2004), section 4, Normal Procedures_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 19.70 s | 3D from the side: the nose up without more power, the speed falls | "You fly at 4,500 feet, and you want to be at 5,000. Many people think: pull, and the airplane goes up. It does, for a moment. Then it gets slow, and it stops climbing. Pulling alone is not a climb." |
| 2 | TEACH | 19.20 s | 19.52 s | 3D from the side: the nose comes up, then full power | "So this is the order. The nose, the power, the foot, the trim. First, raise the nose a little, and look at your new picture. The horizon is now lower, behind the nose. Then push the throttle in, smoothly, to full power." |
| 3 | TEACH | 38.21 s | 19.77 s | 3D from behind: the climb without the foot, the heading creeps to the left | "And now your right foot. With full power and a high nose, the airplane wants to go to the left. The propeller does this. Its right side pulls harder than its left side. And its wind turns around the body, and pushes against the tail." |
| 4 | RULE | 57.48 s | 17.80 s | The turn coordinator, big: the ball at the right, then in the middle | "Look at the ball. It has rolled to the right. There is an old rule: step on the ball. The ball is on the right, so press the right pedal, until it is in the middle again. In every climb. In every takeoff, too." |
| 5 | RULE | 74.78 s | 21.36 s | 3D from behind: the steady climb and the airspeed indicator | "How fast do you climb? In the Cessna 172, the normal climb is 75 to 85 knots. The power is already full, so it cannot help you. You hold the speed with the nose. Too slow? Lower it a little. Too fast? Raise it a little." |
| 6 | LIST | 95.64 s | 22.60 s | A question about the flight; the choices: Pull the nose higher; Let the nose go a little lower. The answer: Let the nose go a little lower | "You climb with full power, but only with 68 knots. What do you do? Pull the nose higher? Or let it go a little lower?" "A little lower. The speed comes back, and you climb better than before. Next: how you stop a climb, exactly at your altitude." |
| 7 | END | 117.73 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "powerOn", "ground": "practice", "play": [[0, 1], [19.695, "power-.4"]], "views": [{"t": 0, "mode": "side", "d": 1.25, "sx": 0.1}], "cards": [{"type": "hud", "box": [1360, 180, 480], "t": 0.05, "fs": 70, "cols": 1, "items": ["ias", "alt"], "hot": []}], "words": [{"t": [12.686, 19.695], "text": "Pulling alone: it gets slow", "xy": [700, 130], "kind": "big hot", "fs": 68}], "duration": 20.045}
```

### Shot 2: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "climb", "ground": "practice", "play": [[0, "nose-2"], [5.637, "nose"], [14.417, "power"], [19.515, "up+3"]], "views": [{"t": 0, "mode": "side", "d": 1.25, "sx": -0.17}], "cards": [{"type": "letters", "box": [90, 230, 700], "t": 0.05, "fs": 60, "rows": [{"k": "1", "name": "Nose up a little", "t": 2.717}, {"k": "2", "name": "Full power", "t": 3.737}, {"k": "3", "name": "Right foot", "t": 4.357}, {"k": "4", "name": "Trim", "t": 4.957}]}], "duration": 19.865}
```

### Shot 3: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "climbNoFoot", "ground": "practice", "play": [[0, "power+1"], [19.775, "power+15"]], "views": [{"t": 0, "mode": "rear", "d": 1.15, "sx": 0.1}], "cards": [{"type": "hud", "box": [1360, 180, 480], "t": 0.05, "fs": 78, "cols": 1, "items": [{"k": "hdg", "t": 6.09}], "hot": []}], "words": [{"t": [6.09, 8.99], "text": "Full power: it goes left", "xy": [700, 130], "kind": "big", "fs": 68}, {"t": [8.89, 19.775], "text": "The propeller does this", "xy": [700, 130], "kind": "big hot", "fs": 70}], "duration": 20.125}
```

### Shot 4: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"ias": 78, "up": 928, "pitch": 8, "slip": 0.17, "rud": 0}, "poses": [{"t": 0, "ias": 78, "up": 928, "pitch": 8, "slip": 0.17, "rud": 0}, {"t": 9.461, "slip": 0, "rud": 0.35, "d": 1.6}], "ground": "practice", "views": [{"t": 0, "mode": "rear", "d": 1.2, "sx": 0.18}], "cards": [{"type": "gauge", "box": [1130, 230, 680], "t": 0.05, "fs": 32, "k": "tc"}], "words": [{"t": [5.786, 13.086], "text": "Step on the ball", "xy": [1470, 130], "kind": "big hot", "fs": 72}, {"t": [12.986, 17.795], "text": "In every climb", "xy": [1470, 130], "kind": "big", "fs": 72}], "duration": 18.145}
```

### Shot 5: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "climb", "ground": "practice", "play": [[0, "up+4"], [21.355, "level-4"]], "views": [{"t": 0, "mode": "chase", "d": 1.2, "sx": 0.17}], "cards": [{"type": "gauge", "box": [1190, 240, 620], "t": 0.05, "fs": 32, "k": "asi", "marks": [{"t": [6.828, null], "v": 75}, {"t": [8.003, null], "v": 85}]}], "words": [{"t": [6.828, 10.003], "text": "75 to 85 knots", "xy": [700, 130], "kind": "big hot", "fs": 84}, {"t": [13.378, 15.828], "text": "The nose holds the speed", "xy": [700, 130], "kind": "big", "fs": 68}, {"t": [16.878, 18.203], "text": "Too slow: nose down", "xy": [700, 130], "kind": "big", "fs": 72}, {"t": [19.203, 21.355], "text": "Too fast: nose up", "xy": [700, 130], "kind": "big", "fs": 72}], "duration": 21.705}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "climb", "ground": "practice", "play": [[0, "up+3"], [22.598, "up+14"]], "views": [{"t": 0, "mode": "quarter", "d": 1.4, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 6.461, "text": "Pull the nose higher"}, {"t": 8.061, "text": "Let the nose go a little lower"}], "pick": {"t": 12.42, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [9.857, 12.22], "fs": 32, "a": 9.857, "b": 12.22, "text": "Your turn"}], "duration": 22.948}
```

