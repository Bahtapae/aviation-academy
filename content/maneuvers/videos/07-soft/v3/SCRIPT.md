# mn-7-v3: Take off from the grass

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-7-v3
- Module 7, video 3 of 5: Step by step
- Title: Take off from the grass
- Target length: 2:00
- Made: 2:00.102 (120.102 s), 269 words of narration as spoken (265 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- You roll onto the grass, flaps at 10 degrees, and you do not stop. The control wheel is all the way back. Now push the power in, smoothly, until it is full. The grass holds the wheels, so it takes a while. Your feet keep the airplane in the middle.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs; Cessna 172S Information Manual, section 4, Normal Procedures (short field, soft field, crosswind, speeds)_
- After a moment, the nose comes up. Now let the wheel go forward a little, but only a little. The nose wheel must stay just above the grass. If you hold the nose too high, the tail hits the ground.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs_
- You go faster. And with every knot, the wings carry more, and the wheels carry less. You do not pull the airplane off the ground. It lifts off by itself, at about 55 knots. That is very slow, and only the ground effect makes it possible.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs_
- And now comes the step that everybody forgets. Lower the nose, right away, and stay low. Only 2 or 3 feet over the grass. If you climb now, the airplane sinks back. The wheels are free, the drag is small, and the speed grows quickly.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs_
- At 62 knots or more, you leave the cushion and climb. Are there trees ahead? Then first the steep way: the best angle. No trees? Then go to 74 knots. And when you climb well, the flaps come in.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs; Cessna 172S Information Manual, section 4, Normal Procedures (short field, soft field, crosswind, speeds); Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area IV, Task C, Soft-Field Takeoff and Climb_
- The wheels just left the grass. You have 55 knots. What now? Pull, and climb away at once? Or lower the nose, and stay low?
- Lower the nose and stay low, until you are fast enough. Then climb. Next: how you land on soft ground.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 21.05 s | 3D from behind: the Cessna begins to roll on the grass | "You roll onto the grass, flaps at 10 degrees, and you do not stop. The control wheel is all the way back. Now push the power in, smoothly, until it is full. The grass holds the wheels, so it takes a while. Your feet keep the airplane in the middle." |
| 2 | TEACH | 20.55 s | 16.67 s | 3D from the side: nose wheel in the air | "After a moment, the nose comes up. Now let the wheel go forward a little, but only a little. The nose wheel must stay just above the grass. If you hold the nose too high, the tail hits the ground." |
| 3 | TEACH | 36.73 s | 21.09 s | 3D: the wheels leave the grass | "You go faster. And with every knot, the wings carry more, and the wheels carry less. You do not pull the airplane off the ground. It lifts off by itself, at about 55 knots. That is very slow, and only the ground effect makes it possible." |
| 4 | RULE | 57.32 s | 20.77 s | 3D: level, just above the grass, the speed grows | "And now comes the step that everybody forgets. Lower the nose, right away, and stay low. Only 2 or 3 feet over the grass. If you climb now, the airplane sinks back. The wheels are free, the drag is small, and the speed grows quickly." |
| 5 | TEACH | 77.59 s | 18.37 s | 3D: the Cessna climbs away from the grass | "At 62 knots or more, you leave the cushion and climb. Are there trees ahead? Then first the steep way: the best angle. No trees? Then go to 74 knots. And when you climb well, the flaps come in." |
| 6 | LIST | 95.47 s | 22.89 s | A question about the flight; the choices: Pull and climb; Lower the nose, stay low. The answer: Lower the nose, stay low | "The wheels just left the grass. You have 55 knots. What now? Pull, and climb away at once? Or lower the nose, and stay low?" "Lower the nose and stay low, until you are fast enough. Then climb. Next: how you land on soft ground." |
| 7 | END | 117.85 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "softOff", "ground": "soft", "play": [[0, 0.5], [21.053, "light-.5"]], "views": [{"t": 0, "mode": "chase", "d": 1.2, "sx": 0.16}], "cards": [{"type": "keysq", "box": [1030, 210, 810], "t": 0.05, "fs": 60, "rows": [{"k": "yoke", "t": 6.054, "text": "All the way back"}, {"k": "power", "t": 9.154, "text": "Smoothly, full power"}]}], "duration": 21.403}
```

### Shot 2: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "softOff", "ground": "soft", "play": [[0, "light-.8"], [16.673, "light+9"]], "views": [{"t": 0, "mode": "side", "d": 1}], "words": [{"t": [2.202, 7.902], "text": "The nose comes up", "xy": [960, 130], "kind": "big", "fs": 80}, {"t": [9.577, 11.552], "text": "Just above the grass", "xy": [960, 130], "kind": "big hot", "fs": 80}, {"t": [11.452, 16.673], "text": "Too high: the tail hits the ground", "xy": [960, 130], "kind": "big", "fs": 72}], "duration": 17.023}
```

### Shot 3: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "softOff", "ground": "soft", "play": [[0, "off-7"], [21.093, "off+1"]], "views": [{"t": 0, "mode": "quarter", "d": 1.1, "sx": 0.1}], "cards": [{"type": "hud", "box": [1410, 190, 430], "t": 0.05, "fs": 80, "cols": 1, "items": ["ias"], "hot": []}], "words": [{"t": [3.879, 7.779], "text": "The wings carry more and more", "xy": [680, 130], "kind": "big", "fs": 64}, {"t": [10.754, 21.093], "text": "It lifts off by itself", "xy": [680, 130], "kind": "big hot", "fs": 76}], "duration": 21.443}
```

### Shot 4: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "softOff", "ground": "soft", "play": [[0, "off"], [20.773, "climb+.6"]], "views": [{"t": 0, "mode": "side", "d": 1.15, "sx": 0.13}], "cards": [{"type": "hud", "box": [1390, 190, 450], "t": 0.05, "fs": 80, "cols": 1, "items": ["ias"], "hot": []}], "words": [{"t": [4.631, 14.731], "text": "Lower the nose, stay low", "xy": [640, 130], "kind": "big hot", "fs": 68}, {"t": [17.681, 20.773], "text": "The speed grows", "xy": [640, 130], "kind": "big", "fs": 76}], "duration": 21.123}
```

### Shot 5: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "softOff", "ground": "soft", "play": [[0, "climb"], [18.373, "climb+14"]], "views": [{"t": 0, "mode": "quarter", "d": 1.4, "sx": 0.13}], "cards": [{"type": "hud", "box": [1390, 190, 450], "t": 0.05, "fs": 66, "cols": 1, "items": ["ias", "agl"], "hot": []}], "words": [{"t": [1.452, 5.402], "text": "62 knots: climb", "xy": [640, 130], "kind": "big hot", "fs": 80}, {"t": [11.902, 14.502], "text": "Then 74 knots", "xy": [640, 130], "kind": "big", "fs": 80}, {"t": [15.827, 18.373], "text": "Flaps in", "xy": [640, 130], "kind": "big", "fs": 80}], "duration": 18.723}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "softOff", "ground": "soft", "play": [[0, "off-1"], [22.887, "climb+2"]], "views": [{"t": 0, "mode": "chase", "d": 1.3, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 6.296, "text": "Pull and climb"}, {"t": 8.571, "text": "Lower the nose, stay low"}], "pick": {"t": 13.862, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [11.248, 13.662], "fs": 32, "a": 11.248, "b": 13.662, "text": "Your turn"}], "duration": 23.237}
```

