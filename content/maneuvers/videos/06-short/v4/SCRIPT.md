# mn-6-v4: Landing on the short field

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-6-v4
- Module 6, video 4 of 5: Step by step
- Title: Landing on the short field
- Target length: 2:00
- Made: 1:59.933 (119.933 s), 282 words of narration as spoken (272 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Now you come back, and you want to land here. Before the runway stand trees, too. So you come down a little steeper than normal, over the trees, and down to a point near the beginning.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- The most important thing is the speed. For the Cessna 172, with all flaps out: 61 knots. Not 70. With every knot too many, you fly further over the runway before the wheels come down. And here, you do not have that room.  
  _Source: Cessna 172S Information Manual, section 4, Normal Procedures (short field, soft field, crosswind, speeds); Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- How do you see that it is good? You choose a point on the runway. If it stays still in the window, you will arrive there. If it moves up, you are too low: add power. If it moves down, you are too high: less power. The speed stays the same.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- And if there are gusts? Gusts are sudden, short pushes of wind. The wind has 15 knots, and the gusts have 25. That is 10 more. Take half of it, 5, and add it to your speed. 61 plus 5: today you fly 66 knots.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- Over the trees, take the power off, little by little. Not all at once, or you drop. Then raise the nose, and touch down slowly, on the main wheels. On the test, you may land at most 200 feet behind your point.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings; Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area IV, Task F, Short-Field Approach and Landing_
- You want to land short. The handbook says 61 knots, but you have 72. What will happen? A softer landing? Or do you float too far?
- You float too far, and at the end of the runway, there is no room left. Correct it early, or go around. Next: brakes, and when to give up.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings; Cessna 172S Information Manual, section 4, Normal Procedures (short field, soft field, crosswind, speeds)_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 14.92 s | 3D: the Cessna comes over the trees to the short runway | "Now you come back, and you want to land here. Before the runway stand trees, too. So you come down a little steeper than normal, over the trees, and down to a point near the beginning." |
| 2 | RULE | 14.42 s | 21.18 s | 3D from the side on final, the speed beside it | "The most important thing is the speed. For the Cessna 172, with all flaps out: 61 knots. Not 70. With every knot too many, you fly further over the runway before the wheels come down. And here, you do not have that room." |
| 3 | TEACH | 35.11 s | 19.50 s | 3D from the seat on final: the point in the window | "How do you see that it is good? You choose a point on the runway. If it stays still in the window, you will arrive there. If it moves up, you are too low: add power. If it moves down, you are too high: less power. The speed stays the same." |
| 4 | TEACH | 54.11 s | 21.40 s | The calculation beside the airspeed indicator | "And if there are gusts? Gusts are sudden, short pushes of wind. The wind has 15 knots, and the gusts have 25. That is 10 more. Take half of it, 5, and add it to your speed. 61 plus 5: today you fly 66 knots." |
| 5 | TEACH | 75.01 s | 17.74 s | 3D beside the runway: flare and touchdown | "Over the trees, take the power off, little by little. Not all at once, or you drop. Then raise the nose, and touch down slowly, on the main wheels. On the test, you may land at most 200 feet behind your point." |
| 6 | LIST | 92.25 s | 25.92 s | A question about the flight; the choices: A softer landing; I float too far. The answer: I float too far | "You want to land short. The handbook says 61 knots, but you have 72. What will happen? A softer landing? Or do you float too far?" "You float too far, and at the end of the runway, there is no room left. Correct it early, or go around. Next: brakes, and when to give up." |
| 7 | END | 117.67 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "shortLand", "ground": "short", "play": [[0, "fifty-16"], [14.923, "fifty-5"]], "views": [{"t": 0, "mode": "free", "p": [-105, -470, 44], "follow": true, "fov": 32}], "size": 1.4, "words": [{"t": [8.317, 11.467], "text": "A little steeper", "xy": [960, 130], "kind": "big", "fs": 84}, {"t": [11.992, 14.923], "text": "To a point near the beginning", "xy": [960, 130], "kind": "big hot", "fs": 72}], "duration": 15.273}
```

### Shot 2: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "shortLand", "ground": "short", "play": [[0, "fifty-14"], [21.183, "fifty-3"]], "views": [{"t": 0, "mode": "side", "d": 1.3, "sx": 0.13}], "cards": [{"type": "hud", "box": [1390, 180, 450], "t": 0.05, "fs": 70, "cols": 1, "items": ["ias"], "hot": [{"t": [8.187, null], "k": "ias"}]}], "words": [{"t": [8.087, 11.787], "text": "61 knots, all flaps", "xy": [640, 130], "kind": "big hot", "fs": 72}, {"t": [11.687, 21.183], "text": "Every knot too many costs room", "xy": [640, 130], "kind": "big", "fs": 56}], "duration": 21.533}
```

### Shot 3: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "shortLand", "ground": "short", "play": [[0, "fifty-15"], [19.503, "fifty-2"]], "views": [{"t": 0, "mode": "seat", "sp": -2}], "size": 1, "words": [{"t": [3.313, 8.813], "text": "Your point", "p": [0, 40, 0], "dy": -90, "fs": 52, "kind": "big hot"}, {"t": [8.713, 12.463], "text": "Up: too low, add power", "xy": [960, 130], "kind": "big", "fs": 76}, {"t": [12.363, 16.413], "text": "Down: too high, less power", "xy": [960, 130], "kind": "big", "fs": 76}, {"t": [16.313, 19.503], "text": "The speed stays: 61", "xy": [960, 130], "kind": "big hot", "fs": 84}], "duration": 19.853}
```

### Shot 4: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "shortLand", "ground": "short", "play": [[0, "fifty-14"], [21.403, "fifty-4"]], "views": [{"t": 0, "mode": "quarter", "d": 1.35, "sx": 0.17}], "windy": {"at": [0, -300], "span": 700, "up": 60, "len": 30, "w": 1.2, "k": 5}, "words": [{"t": [6.188, 21.403], "text": "Wind 15, gusts 25", "xy": [1420, 230], "kind": "big", "fs": 62}, {"t": [10.438, 21.403], "text": "10 more", "xy": [1420, 360], "kind": "big", "fs": 62}, {"t": [11.988, 21.403], "text": "Half: 5", "xy": [1420, 490], "kind": "big", "fs": 62}, {"t": [17.663, 21.403], "text": "61 + 5 = 66 knots", "xy": [1420, 620], "kind": "big hot", "fs": 62}], "duration": 21.753}
```

### Shot 5: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "shortLand", "ground": "short", "play": [[0, "fifty"], [7.272, "flare"], [17.743, "touch+1"]], "views": [{"t": 0, "mode": "free", "p": [-62, 40, 7], "follow": true, "fov": 34}], "size": 1, "words": [{"t": [2.172, 7.272], "text": "Power off, little by little", "xy": [960, 130], "kind": "big", "fs": 72}, {"t": [14.172, 17.743], "text": "At most 200 feet behind your point", "xy": [960, 130], "kind": "big hot", "fs": 68}], "duration": 18.093}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "shortLand", "ground": "short", "play": [[0, "fifty-9"], [25.916, "fifty+2"]], "views": [{"t": 0, "mode": "chase", "d": 1.5, "tilt": 4, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 8.568, "text": "A softer landing"}, {"t": 10.243, "text": "I float too far"}], "pick": {"t": 14.752, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [12.199, 14.552], "fs": 32, "a": 12.199, "b": 14.552, "text": "Your turn"}], "duration": 26.266}
```

