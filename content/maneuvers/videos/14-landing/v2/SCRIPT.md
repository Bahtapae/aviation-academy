# mn-14-v2: Two hands, two jobs

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-14-v2
- Module 14, video 2 of 5: Step by step
- Title: Two hands, two jobs
- Target length: 2:00
- Made: 1:55.545 (115.545 s), 259 words of narration as spoken (255 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- On final, your left hand holds the wheel. Your right hand is on the throttle, all the time. And each hand has its own job. The nose makes the speed. The power makes the way down. This sounds strange. So let us try it.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- You are too slow. What now? Lower the nose a little, and the speed comes back. You are too fast? Raise it a little. For the Cessna 172 with full flaps, the right speed is 60 to 70 knots. We fly 65.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings; Cessna 172S Information Manual (Revision 5, July 2004), section 4, Normal Procedures_
- You are too low. Now everybody wants to pull. Look what happens. The nose goes up, and for a moment, it looks better. But the speed is going away. Then the horn sounds. And the airplane sinks faster than before, into the grass.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- So: too low means more power. The right hand first. The nose only as much as the speed allows. And now look: the same speed, but the way gets flat, and it ends on the runway.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- And too high? Less power. If that is not enough, more flaps. In real life, both hands always work together, a little here, a little there. Make small changes. Then wait two seconds, and look what they do. Big changes only bring you to the other side.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- Your speed is right, but you are too low. What do you do? Pull the nose up? Or give a little power?
- A little power. With pulling, you only lose your speed. Next: how you know that it will be a good landing.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 19.66 s | 3D: the approach from the side; two lines | "On final, your left hand holds the wheel. Your right hand is on the throttle, all the time. And each hand has its own job. The nose makes the speed. The power makes the way down. This sounds strange. So let us try it." |
| 2 | RULE | 19.16 s | 20.28 s | 3D from behind; the airspeed indicator | "You are too slow. What now? Lower the nose a little, and the speed comes back. You are too fast? Raise it a little. For the Cessna 172 with full flaps, the right speed is 60 to 70 knots. We fly 65." |
| 3 | WARN | 38.94 s | 19.56 s | 3D from the side: the nose goes up, the speed is lost, the airplane sinks before the runway | "You are too low. Now everybody wants to pull. Look what happens. The nose goes up, and for a moment, it looks better. But the speed is going away. Then the horn sounds. And the airplane sinks faster than before, into the grass." |
| 4 | RULE | 58.00 s | 16.40 s | 3D from the side: power in, the speed stays, the airplane reaches the runway | "So: too low means more power. The right hand first. The nose only as much as the speed allows. And now look: the same speed, but the way gets flat, and it ends on the runway." |
| 5 | TEACH | 73.90 s | 21.54 s | 3D from the seat: a steady approach | "And too high? Less power. If that is not enough, more flaps. In real life, both hands always work together, a little here, a little there. Make small changes. Then wait two seconds, and look what they do. Big changes only bring you to the other side." |
| 6 | LIST | 94.94 s | 18.86 s | A question about the flight; the choices: Pull the nose up; Give a little power. The answer: Give a little power | "Your speed is right, but you are too low. What do you do? Pull the nose up? Or give a little power?" "A little power. With pulling, you only lose your speed. Next: how you know that it will be a good landing." |
| 7 | END | 113.30 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalLand", "ground": "port", "play": [[0, 20], [19.66, 31]], "views": [{"t": 0, "mode": "side", "d": 1.3, "sx": 0.17}], "cards": [{"type": "keysq", "box": [1060, 260, 800], "t": 0.05, "fs": 62, "rows": [{"k": "yoke", "t": 10.604, "text": "Nose: the speed"}, {"k": "power", "t": 12.629, "text": "Power: the way down"}]}], "duration": 20.01}
```

### Shot 2: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalLand", "ground": "port", "play": [[0, 26], [20.28, 37]], "views": [{"t": 0, "mode": "chase", "d": 1.25, "sx": 0.17}], "cards": [{"type": "gauge", "box": [1200, 240, 600], "t": 0.05, "fs": 32, "k": "asi", "marks": [{"t": [14.799, null], "v": 65}]}], "words": [{"t": [3.799, 7.074], "text": "Too slow: nose down", "xy": [680, 130], "kind": "big", "fs": 76}, {"t": [8.374, 10.049], "text": "Too fast: nose up", "xy": [680, 130], "kind": "big", "fs": 76}, {"t": [14.799, 20.28], "text": "Full flaps: 60 to 70 knots", "xy": [680, 130], "kind": "big hot", "fs": 64}], "duration": 20.63}
```

### Shot 3: WARN, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "stretch", "ground": "port", "play": [[0, 1], [10.148, "pull+3.5"], [12.398, "horn"], [19.56, "horn+7"]], "views": [{"t": 0, "mode": "side", "d": 1.3, "sx": 0.1}], "cards": [{"type": "hud", "box": [1360, 180, 480], "t": 0.05, "fs": 70, "cols": 1, "items": ["ias", "agl"], "hot": []}], "words": [{"t": [2.998, 10.148], "text": "Too low: pull?", "xy": [680, 130], "kind": "big hot", "fs": 80}, {"t": [12.298, 19.56], "text": "You cannot stretch it", "xy": [680, 130], "kind": "big hot", "fs": 76}], "duration": 19.91}
```

### Shot 4: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "stretch", "opt": {"power": true, "about": 5.5}, "ground": "port", "play": [[0, 0.2], [2.663, 1.2], [16.4, 7.8]], "views": [{"t": 0, "mode": "side", "d": 1.3, "sx": 0.1}], "cards": [{"type": "hud", "box": [1360, 180, 480], "t": 0.05, "fs": 70, "cols": 1, "items": ["thr", "ias"], "hot": []}], "words": [{"t": [2.763, 9.438], "text": "Too low: more power", "xy": [680, 130], "kind": "big hot", "fs": 80}, {"t": [10.613, 16.4], "text": "Same speed, flatter way", "xy": [680, 130], "kind": "big", "fs": 70}], "duration": 16.75}
```

### Shot 5: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalLand", "ground": "port", "play": [[0, 36], [21.54, 48]], "views": [{"t": 0, "mode": "seat", "sp": -3.5, "sy": 0, "zoom": 1.9}], "words": [{"t": [2.249, 6.649], "text": "Too high: less power", "xy": [960, 130], "kind": "big", "fs": 80}, {"t": [11.974, 21.54], "text": "Small change, wait, look", "xy": [960, 130], "kind": "big hot", "fs": 80}], "duration": 21.89}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "stretch", "opt": {"power": true}, "ground": "port", "play": [[0, 0.5], [18.855, 6]], "views": [{"t": 0, "mode": "side", "d": 1.4, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 5.174, "text": "Pull the nose up"}, {"t": 6.399, "text": "Give a little power"}], "pick": {"t": 10.695, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [8.04, 10.495], "fs": 32, "a": 8.04, "b": 10.495, "text": "Your turn"}], "duration": 19.205}
```

