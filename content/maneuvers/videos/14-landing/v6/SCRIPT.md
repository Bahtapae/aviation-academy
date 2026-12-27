# mn-14-v6: When it jumps

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-14-v6
- Module 14, video 6 of 5: Mistakes
- Title: When it jumps
- Target length: 2:00
- Made: 1:56.533 (116.533 s), 270 words of narration as spoken (270 as captioned, numbers as numerals), mix -16.1 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Every pilot in the world has had this. You pull too much over the runway, and the airplane goes up again, like a balloon. Now you are 20 feet high, the nose points to the sky, and the speed is nearly gone. Do not be afraid. There is a way out.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- What helps? Lower the nose a little, not much. Give some power, to win time. And then do the round out a second time. If you are too high for that, or not sure, give full power, and go around. Decide at once.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- The other one is the bounce. You began too late. The wheels hit hard, and the airplane jumps back into the air. A small jump, one or two feet? Hold the nose where it is, a little power, and let it sit down again.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- But what does the scared pilot do? They push the nose down, to get back to the ground. Now the nose wheel hits first. The airplane jumps higher. They push again. After two or three jumps, the nose wheel breaks, and the propeller hits the runway.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- So for a big jump, there is only one answer. Full power, at once. Hold the nose for a safe climb. Then the flaps, step by step, and fly around once more. And the next landing will be better, because you are awake now.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings; Cessna 172S Information Manual (Revision 5, July 2004), section 4, Normal Procedures_
- You bounce, and you are 10 feet high, with the nose up. What do you do? Push the nose down? Or give full power, and go around?
- Full power, and go around. Never push. Now try your own landing in the exercise.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | CUES | 0.00 s | 20.82 s | 3D from the side: the airplane goes up again during the round out | "Every pilot in the world has had this. You pull too much over the runway, and the airplane goes up again, like a balloon. Now you are 20 feet high, the nose points to the sky, and the speed is nearly gone. Do not be afraid. There is a way out." |
| 2 | RULE | 20.32 s | 17.70 s | 3D from the side: the nose a little lower, some power, and a second round out | "What helps? Lower the nose a little, not much. Give some power, to win time. And then do the round out a second time. If you are too high for that, or not sure, give full power, and go around. Decide at once." |
| 3 | CUES | 37.52 s | 18.22 s | 3D from the side: a small bounce, then it settles | "The other one is the bounce. You began too late. The wheels hit hard, and the airplane jumps back into the air. A small jump, one or two feet? Hold the nose where it is, a little power, and let it sit down again." |
| 4 | WARN | 55.24 s | 20.76 s | 3D from the side: the pilot pushes, the nose wheel hits first | "But what does the scared pilot do? They push the nose down, to get back to the ground. Now the nose wheel hits first. The airplane jumps higher. They push again. After two or three jumps, the nose wheel breaks, and the propeller hits the runway." |
| 5 | RULE | 75.50 s | 19.12 s | 3D from the side: a big bounce, full power, and the climb | "So for a big jump, there is only one answer. Full power, at once. Hold the nose for a safe climb. Then the flaps, step by step, and fly around once more. And the next landing will be better, because you are awake now." |
| 6 | LIST | 94.12 s | 20.66 s | A question about the flight; the choices: Push the nose down; Full power, go around. The answer: Full power, go around | "You bounce, and you are 10 feet high, with the nose up. What do you do? Push the nose down? Or give full power, and go around?" "Full power, and go around. Never push. Now try your own landing in the exercise." |
| 7 | END | 114.28 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: CUES, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "balloon", "ground": "port", "play": [[0, "flare-.5"], [20.82, "up+1.4"]], "views": [{"t": 0, "mode": "side", "d": 1.2, "sx": 0.1}], "cards": [{"type": "hud", "box": [1360, 180, 480], "t": 0.05, "fs": 70, "cols": 1, "items": ["ias", "agl"], "hot": []}], "words": [{"t": [8.379, 20.82], "text": "Up again, like a balloon", "xy": [680, 130], "kind": "big hot", "fs": 68}], "duration": 21.17}
```

### Shot 2: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "balloon", "ground": "port", "play": [[0, "up+1"], [2.193, "save"], [7.268, "hold2-3"], [17.7, "touch+.8"]], "views": [{"t": 0, "mode": "side", "d": 1.15, "sx": 0.1}], "words": [{"t": [2.093, 7.268], "text": "Nose a little lower, some power", "xy": [760, 130], "kind": "big hot", "fs": 62}, {"t": [7.168, 9.993], "text": "Round out again", "xy": [760, 130], "kind": "big", "fs": 76}, {"t": [9.893, 17.7], "text": "Not sure? Go around", "xy": [760, 130], "kind": "big hot", "fs": 80}], "duration": 18.05}
```

### Shot 3: CUES, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "bounce", "opt": {"how": "small"}, "ground": "port", "play": [[0, "hit-2"], [18.22, "air+5.5"]], "views": [{"t": 0, "mode": "side", "d": 1.15, "sx": 0.1}], "words": [{"t": [2.148, 9.698], "text": "The bounce", "xy": [760, 130], "kind": "big hot", "fs": 92}, {"t": [12.323, 18.22], "text": "Small: hold it, a little power", "xy": [760, 130], "kind": "big", "fs": 66}], "duration": 18.57}
```

### Shot 4: WARN, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "bounce", "opt": {"how": "push"}, "ground": "port", "play": [[0, "hit-.4"], [7.313, "nosefirst"], [20.76, "nosefirst+.35"]], "views": [{"t": 0, "mode": "side", "d": 1.1, "sx": 0.1}], "words": [{"t": [3.638, 7.313], "text": "Pushed down", "xy": [760, 130], "kind": "big", "fs": 84}, {"t": [7.213, 20.76], "text": "Nose wheel first: it breaks", "xy": [760, 130], "kind": "big hot", "fs": 68}], "duration": 21.11}
```

### Shot 5: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "bounce", "ground": "port", "play": [[0, "air"], [4.816, "go"], [19.12, "go+11"]], "views": [{"t": 0, "mode": "left", "d": 1.3, "sx": 0.06}], "words": [{"t": [4.716, 9.741], "text": "Big jump: full power", "xy": [960, 130], "kind": "big hot", "fs": 84}, {"t": [9.641, 19.12], "text": "Fly around once more", "xy": [960, 130], "kind": "big", "fs": 80}], "duration": 19.47}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "bounce", "ground": "port", "play": [[0, "hit-.8"], [20.655, "air+.6"]], "views": [{"t": 0, "mode": "side", "d": 1.35, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 5.999, "text": "Push the nose down"}, {"t": 7.674, "text": "Full power, go around"}], "pick": {"t": 13.035, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [10.38, 12.835], "fs": 32, "a": 10.38, "b": 12.835, "text": "Your turn"}], "duration": 21.005}
```

