# mn-5-v4: Landing with wind from the side

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-5-v4
- Module 5, video 4 of 5: Step by step
- Title: Landing with wind from the side
- Target length: 2:00
- Made: 1:58.205 (118.205 s), 263 words of narration as spoken (263 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.9 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Another day. Your height is right, and the flaps work. But the wind comes from the left, with 12 knots. You point the nose exactly at the runway. And look: it does not work. The wind carries you to the right, more and more.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- You know the answer from the rectangle. Turn the nose a little into the wind, here about 10 degrees to the left. The nose points beside the runway. But the airplane flies exactly along its middle. This is called the crab.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings; Airplane Flying Handbook, FAA-H-8083-3C, chapter 7, Ground Reference Maneuvers_
- But like this, you cannot land. The wheels would touch the runway sideways. That is hard on them, and the airplane can tip over. So, before the landing, you change to something else.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- Your feet make the nose straight. A little right pedal, until the nose points along the runway. Now the wind would push you away again. So your hands put the left wing down a little, into the wind. The low wing pulls to the left, the wind pushes to the right. And you stay in the middle.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- Keep the wing low, all the way to the ground. So the left main wheel touches first. Then the right one. Then the nose wheel. It looks strange. But for wind from the left, it is exactly right.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- The wind comes from the right. You land with one wing low. Which main wheel touches first? The left one? Or the right one?
- The right one. The low wing always goes into the wind, and its wheel comes first. Next: the wheels are down. But you are not finished.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 19.10 s | 3D from above: the airplane drifts away from the line to the runway | "Another day. Your height is right, and the flaps work. But the wind comes from the left, with 12 knots. You point the nose exactly at the runway. And look: it does not work. The wind carries you to the right, more and more." |
| 2 | TEACH | 18.60 s | 19.28 s | 3D from above: the nose to the left, the way straight along the line | "You know the answer from the rectangle. Turn the nose a little into the wind, here about 10 degrees to the left. The nose points beside the runway. But the airplane flies exactly along its middle. This is called the crab." |
| 3 | CUES | 37.38 s | 15.76 s | 3D from behind: just above the runway, the nose to the left | "But like this, you cannot land. The wheels would touch the runway sideways. That is hard on them, and the airplane can tip over. So, before the landing, you change to something else." |
| 4 | RULE | 52.64 s | 23.24 s | 3D: from behind: the nose gets straight, the left wing goes down | "Your feet make the nose straight. A little right pedal, until the nose points along the runway. Now the wind would push you away again. So your hands put the left wing down a little, into the wind. The low wing pulls to the left, the wind pushes to the right. And you stay in the middle." |
| 5 | TEACH | 75.38 s | 17.38 s | 3D: from in front, near the ground: the left main wheel touches first | "Keep the wing low, all the way to the ground. So the left main wheel touches first. Then the right one. Then the nose wheel. It looks strange. But for wind from the left, it is exactly right." |
| 6 | LIST | 92.26 s | 24.20 s | A question about the flight; the choices: The left main wheel; The right main wheel. The answer: The right main wheel | "The wind comes from the right. You land with one wing low. Which main wheel touches first? The left one? Or the right one?" "The right one. The low wing always goes into the wind, and its wheel comes first. Next: the wheels are down. But you are not finished." |
| 7 | END | 115.95 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "crossDrift", "ground": "strip", "wind": [270, 12], "play": [[0, 2], [19.1, 27]], "views": [{"t": 0, "mode": "top", "c": [30, -1090], "h": 1380, "lean": 12}], "size": 9, "windy": {"at": [0, -1090], "span": 1500, "up": 160, "len": 80, "w": 4, "k": 5}, "lines": [{"t": 0, "path": [[0, -2200, 0], [0, 0, 0]], "w": 7, "o": 0.85}], "ways": [{"t": [0.2, null], "live": true, "ground": true, "w": 9}], "words": [{"t": [5.404, 8.929], "text": "Wind: 12 knots from the left →", "xy": [960, 130], "kind": "big", "fs": 68}, {"t": [14.504, 19.1], "text": "You drift to the right", "xy": [960, 130], "kind": "big hot", "fs": 80}], "duration": 19.45}
```

### Shot 2: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "cross8", "ground": "strip", "wind": [270, 12], "play": [[0, "low-22"], [19.28, "low-10"]], "views": [{"t": 0, "mode": "over", "h": 78, "lean": 12}], "lines": [{"t": 0, "path": [[0, -2200, 0], [0, 0, 0]], "w": 5, "o": 0.85}], "words": [{"t": [3.926, 9.451], "text": "Nose into the wind", "xy": [960, 130], "kind": "big hot", "fs": 80}, {"t": [17.276, 19.28], "text": "The crab", "xy": [960, 130], "kind": "big", "fs": 92}], "duration": 19.63}
```

### Shot 3: CUES, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"x": 0, "y": 120, "up": 0.9, "bank": 0, "pitch": 3, "hdg": -11, "ias": 62, "flaps": 30, "thr": 0.1}, "poses": [{"t": 0, "x": 0, "y": 120, "up": 0.9, "bank": 0, "pitch": 3, "hdg": -11, "ias": 62, "flaps": 30, "thr": 0.1}, {"t": 0.1, "y": 520, "d": 17}], "ground": "strip", "views": [{"t": 0, "mode": "rear", "d": 1.0, "tilt": -4, "su": 0.04}], "words": [{"t": [3.753, 10.903], "text": "The wheels would touch sideways", "xy": [960, 130], "kind": "big hot", "fs": 68}], "duration": 16.11}
```

### Shot 4: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "cross8", "ground": "strip", "wind": [270, 12], "play": [[0, "low-1.5"], [11.221, "low+4"], [23.24, "fifty-1"]], "views": [{"t": 0, "mode": "chase", "d": 1.35, "sx": 0.17}], "cards": [{"type": "keysq", "box": [1030, 190, 810], "t": 0.05, "fs": 58, "rows": [{"k": "rudder", "t": 3.696, "text": "Feet: the nose straight"}, {"k": "yoke", "t": 11.121, "text": "Hands: the wing low"}]}], "words": [{"t": [20.396, 23.24], "text": "You stay in the middle", "xy": [1430, 660], "kind": "big hot", "fs": 62}], "duration": 23.59}
```

### Shot 5: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "cross8", "ground": "strip", "wind": [270, 12], "play": [[0, "flare-1"], [4.968, "touch-.4"], [7.843, "touch+.5"], [17.38, "nose+2"]], "views": [{"t": 0, "mode": "rear", "d": 1.05, "tilt": -5, "su": 0.04}], "words": [{"t": [4.868, 7.843], "text": "1: Left main wheel", "xy": [960, 130], "kind": "big hot", "fs": 80}, {"t": [7.743, 9.468], "text": "2: Right main wheel", "xy": [960, 130], "kind": "big", "fs": 80}, {"t": [9.368, 17.38], "text": "3: Nose wheel", "xy": [960, 130], "kind": "big", "fs": 80}], "duration": 17.73}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "cross8", "opt": {"dir": 90}, "ground": "strip", "wind": [90, 12], "play": [[0, "fifty"], [24.195, "touch-1.5"]], "views": [{"t": 0, "mode": "chase", "d": 1.4, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 8.016, "text": "The left main wheel"}, {"t": 9.166, "text": "The right main wheel"}], "pick": {"t": 13.215, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [10.56, 13.015], "fs": 32, "a": 10.56, "b": 13.015, "text": "Your turn"}], "duration": 24.545}
```

