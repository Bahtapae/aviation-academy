# mn-12-v4: Too early, and pushed to the side

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-12-v4
- Module 12, video 4 of 5: Mistakes
- Title: Too early, and pushed to the side
- Target length: 2:00
- Made: 1:55.445 (115.445 s), 263 words of narration as spoken (261 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Two things go wrong again and again. The first one is hurry. Someone wants to fly, and pulls at only 38 knots. The nose jumps up. And it feels good. But look.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs_
- The nose is so high that it works like a brake. The airplane drags its tail along the runway, and gets faster only very slowly. Then it hops into the air. Close to the ground, the air carries it. But higher up, it does not.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs_
- The stall horn sounds, a few feet over the ground. Now there is only one way out. Lower the nose a little, stay low, and let the speed grow. Only then may you climb. And next time, wait for 55 knots.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs; Cessna 172S Information Manual (Revision 5, July 2004), section 4, Normal Procedures_
- The second one is the wind from the side. On the ground, the wheels hold you. But in the moment when you lift off, nothing holds you anymore. The wind carries you away. Look at the runway: it slides to the left.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs_
- The answer is simple. When you are in the air, turn the nose a little into the wind, and level the wings again. Now the nose points to one side, but you fly straight along the runway. Pilots call this the crab, because a crab also walks like this.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs; Airplane Flying Handbook, FAA-H-8083-3C, chapter 8, Airport Traffic Patterns_
- You have just left the ground, and the wind comes from the right. Where does the nose go? A little to the right? Or a little to the left?
- To the right, into the wind. Then you stay over the line of the runway. Now fly your own takeoff in the exercise.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 15.48 s | 3D from the side: the nose comes up far too early | "Two things go wrong again and again. The first one is hurry. Someone wants to fly, and pulls at only 38 knots. The nose jumps up. And it feels good. But look." |
| 2 | CUES | 14.98 s | 20.38 s | 3D from the side: the tail nearly on the runway, the speed grows slowly | "The nose is so high that it works like a brake. The airplane drags its tail along the runway, and gets faster only very slowly. Then it hops into the air. Close to the ground, the air carries it. But higher up, it does not." |
| 3 | WARN | 34.86 s | 18.86 s | 3D from behind: a few feet over the runway, much too slow | "The stall horn sounds, a few feet over the ground. Now there is only one way out. Lower the nose a little, stay low, and let the speed grow. Only then may you climb. And next time, wait for 55 knots." |
| 4 | CUES | 53.22 s | 17.84 s | 3D from behind: after lift off the airplane drifts to the right of the runway | "The second one is the wind from the side. On the ground, the wheels hold you. But in the moment when you lift off, nothing holds you anymore. The wind carries you away. Look at the runway: it slides to the left." |
| 5 | TEACH | 70.56 s | 21.10 s | 3D from above: the nose points into the wind, the way goes straight along the runway | "The answer is simple. When you are in the air, turn the nose a little into the wind, and level the wings again. Now the nose points to one side, but you fly straight along the runway. Pilots call this the crab, because a crab also walks like this." |
| 6 | LIST | 91.16 s | 22.54 s | A question about the flight; the choices: A little to the right; A little to the left. The answer: A little to the right | "You have just left the ground, and the wind comes from the right. Where does the nose go? A little to the right? Or a little to the left?" "To the right, into the wind. Then you stay over the line of the runway. Now fly your own takeoff in the exercise." |
| 7 | END | 113.19 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "offEarly", "ground": "port", "play": [[0, "pull-2"], [10.354, "pull"], [15.48, "pull+2.6"]], "views": [{"t": 0, "mode": "side", "d": 1.35, "sx": 0.1}], "cards": [{"type": "hud", "box": [1360, 180, 480], "t": 0.05, "fs": 84, "cols": 1, "items": ["ias"], "hot": []}], "words": [{"t": [7.879, 15.48], "text": "Too early!", "xy": [680, 130], "kind": "big hot", "fs": 92}], "duration": 15.83}
```

### Shot 2: CUES, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "offEarly", "ground": "port", "play": [[0, "pull+2.6"], [20.38, "off+1"]], "views": [{"t": 0, "mode": "side", "d": 1.15, "sx": 0.1}], "cards": [{"type": "hud", "box": [1360, 180, 480], "t": 0.05, "fs": 70, "cols": 1, "items": ["ias", "agl"], "hot": []}], "words": [{"t": [3.668, 11.643], "text": "The nose is a brake", "xy": [680, 130], "kind": "big", "fs": 76}, {"t": [11.543, 20.38], "text": "In the air, but too slow", "xy": [680, 130], "kind": "big hot", "fs": 70}], "duration": 20.73}
```

### Shot 3: WARN, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "offEarly", "ground": "port", "play": [[0, "off+.6"], [18.86, "sink"]], "views": [{"t": 0, "mode": "chase", "d": 1.25}], "words": [{"t": [0.1, 7.568], "text": "The stall horn!", "xy": [960, 130], "kind": "big hot", "fs": 92}, {"t": [7.468, 14.443], "text": "Nose down a little, stay low", "xy": [960, 130], "kind": "big", "fs": 72}, {"t": [15.468, 18.86], "text": "Next time: wait for 55 knots", "xy": [960, 130], "kind": "big hot", "fs": 72}], "duration": 19.21}
```

### Shot 4: CUES, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "offWind", "opt": {"crab": false}, "ground": "port", "wind": [290, 12], "play": [[0, "off-1"], [17.84, "fifty+8"]], "views": [{"t": 0, "mode": "chase", "d": 1.35, "tilt": 9}], "windy": {"at": null, "span": 500, "up": 40, "len": 30, "w": 1.3, "k": 4}, "words": [{"t": [5.319, 7.069], "text": "On the ground: the wheels hold", "xy": [960, 130], "kind": "big", "fs": 68}, {"t": [10.894, 17.84], "text": "In the air: you drift away", "xy": [960, 130], "kind": "big hot", "fs": 76}], "duration": 18.19}
```

### Shot 5: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "offWind", "opt": {"crab": true}, "ground": "port", "wind": [290, 12], "play": [[0, "off"], [21.1, "fifty+15"]], "views": [{"t": 0, "mode": "chase", "d": 1.35, "tilt": 9}, {"t": 9.193, "mode": "chase", "d": 2.6, "tilt": 34}], "size": 1, "words": [{"t": [4.593, 9.243], "text": "Nose a little into the wind", "xy": [960, 130], "kind": "big hot", "fs": 74}, {"t": [11.993, 15.068], "text": "You fly straight", "xy": [960, 130], "kind": "big", "fs": 84}, {"t": [16.293, 21.1], "text": "The crab", "xy": [960, 130], "kind": "big hot", "fs": 96}], "duration": 21.45}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalOff", "ground": "port", "play": [[0, "off+2"], [22.535, "fifty+6"]], "views": [{"t": 0, "mode": "chase", "d": 1.5, "tilt": 8, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 7.174, "text": "A little to the right"}, {"t": 8.649, "text": "A little to the left"}], "pick": {"t": 13.255, "i": 0}}, {"type": "turn", "box": [1050, 830, 640], "t": [10.6, 13.055], "fs": 32, "a": 10.6, "b": 13.055, "text": "Your turn"}], "duration": 22.885}
```

