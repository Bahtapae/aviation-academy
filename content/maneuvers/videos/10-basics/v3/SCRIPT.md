# mn-10-v3: The turn: hand and foot together

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-10-v3
- Module 10, video 3 of 5: Step by step
- Title: The turn: hand and foot together
- Target length: 2:00
- Made: 1:59.305 (119.305 s), 277 words of narration as spoken (271 as captioned, numbers as numerals), mix -16.1 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- You want to turn right. So you turn the wheel to the right, like in a car. But look at the nose! For a moment, it goes to the left. Why does it do that?  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Basic Flight Maneuvers; Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 6, Flight Controls (trim, adverse yaw)_
- The wheel moves the ailerons, at the ends of the wings. For a right turn, the left one goes down. It lifts the left wing. But it also brakes this wing, and pulls the nose back to the left. Pilots call this adverse yaw. For a moment, the airplane leans to one side, and points to the other.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 6, Flight Controls (trim, adverse yaw); Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Basic Flight Maneuvers_
- The answer is your foot. Right wheel and right pedal, at the same time. Now the nose goes right at once. Hand and foot begin together, and they stop together. When it is right, the ball in this instrument stays in the middle.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Basic Flight Maneuvers_
- Now the whole turn. First, look to the right: is somebody there? Then wheel and foot. At 30 degrees of bank, bring both back to the middle. The airplane stays in the turn alone. And pull a little, because in a turn, a part of the lift is missing.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Basic Flight Maneuvers_
- And how do you stop on heading 090? An airplane needs time to roll out. So begin before: half of your bank. With 30 degrees of bank, begin 15 degrees early, at heading 075. Then the wings are level exactly at 090.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Basic Flight Maneuvers_
- You turn the wheel to the left. Which pedal do you press? The left one? Or the right one?
- The left one. The foot goes with the hand, always to the same side. Next: how to climb, and why your right foot gets work.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Basic Flight Maneuvers_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | CUES | 0.00 s | 12.48 s | 3D from the seat: the airplane rolls right, the nose swings left first | "You want to turn right. So you turn the wheel to the right, like in a car. But look at the nose! For a moment, it goes to the left. Why does it do that?" |
| 2 | TEACH | 11.98 s | 24.28 s | 3D from behind: the left aileron is down; an arrow pulls the left wing back | "The wheel moves the ailerons, at the ends of the wings. For a right turn, the left one goes down. It lifts the left wing. But it also brakes this wing, and pulls the nose back to the left. Pilots call this adverse yaw. For a moment, the airplane leans to one side, and points to the other." |
| 3 | RULE | 35.76 s | 19.18 s | 3D: the same turn with the foot; the turn coordinator, the ball in the middle | "The answer is your foot. Right wheel and right pedal, at the same time. Now the nose goes right at once. Hand and foot begin together, and they stop together. When it is right, the ball in this instrument stays in the middle." |
| 4 | LIST | 54.44 s | 20.96 s | 3D: the turn to 30 degrees; the steps | "Now the whole turn. First, look to the right: is somebody there? Then wheel and foot. At 30 degrees of bank, bring both back to the middle. The airplane stays in the turn alone. And pull a little, because in a turn, a part of the lift is missing." |
| 5 | RULE | 74.90 s | 23.20 s | 3D: the roll out at heading 075, level at 090 | "And how do you stop on heading 090? An airplane needs time to roll out. So begin before: half of your bank. With 30 degrees of bank, begin 15 degrees early, at heading 075. Then the wings are level exactly at 090." |
| 6 | LIST | 97.60 s | 19.95 s | A question about the flight; the choices: The left one; The right one. The answer: The left one | "You turn the wheel to the left. Which pedal do you press? The left one? Or the right one?" "The left one. The foot goes with the hand, always to the same side. Next: how to climb, and why your right foot gets work." |
| 7 | END | 117.06 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: CUES, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "turnNoFeet", "ground": "practice", "play": [[0, "in-1.2"], [5.85, "in"], [10.075, "in+1.9"], [12.48, "in+2.2"]], "views": [{"t": 0, "mode": "seat", "sp": -4, "sy": 2}], "words": [{"t": [8.425, 12.48], "text": "First to the left!", "xy": [960, 130], "kind": "big hot", "fs": 88}], "duration": 12.83}
```

### Shot 2: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"ias": 90, "up": 928, "bank": 4, "ail": 0}, "poses": [{"t": 0, "ias": 90, "up": 928, "bank": 4, "ail": 0}, {"t": 6.491, "ail": 0.9, "d": 0.8}, {"t": 8.691, "bank": 16, "d": 1.6}], "ground": "practice", "views": [{"t": 0, "mode": "rear", "d": 1.05}], "words": [{"t": [6.891, 15.516], "text": "Down: lifts, but brakes", "p": "left", "dy": 74}, {"t": [16.791, 24.28], "text": "Adverse yaw", "xy": [960, 130], "kind": "big hot", "fs": 92}], "duration": 24.63}
```

### Shot 3: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "turn", "ground": "practice", "play": [[0, "in-.8"], [7.218, "in+.6"], [19.18, "steady+7"]], "views": [{"t": 0, "mode": "chase", "d": 1.2, "sx": 0.17}], "cards": [{"type": "gauge", "box": [1190, 240, 620], "t": 13.593, "fs": 32, "k": "tc"}, {"type": "keysq", "box": [1130, 260, 720], "t": [3.043, 13.543], "fs": 60, "rows": [{"k": "yoke", "t": 3.243, "text": "Right wheel"}, {"k": "rudderR", "t": 4.543, "text": "Right pedal"}]}], "words": [{"t": [5.418, 13.893], "text": "At the same time", "xy": [700, 130], "kind": "big hot", "fs": 80}, {"t": [15.068, 19.18], "text": "The ball: in the middle", "xy": [700, 130], "kind": "big", "fs": 70}], "duration": 19.53}
```

### Shot 4: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "turn", "ground": "practice", "play": [[0, "in-2"], [6.546, "in"], [8.696, "steady"], [20.96, "steady+7"]], "views": [{"t": 0, "mode": "quarter", "d": 1.35, "sx": 0.17}], "cards": [{"type": "letters", "box": [1090, 190, 770], "t": 0.05, "fs": 56, "rows": [{"k": "1", "name": "Look to the right", "t": 3.846}, {"k": "2", "name": "Wheel and foot", "t": 6.446}, {"k": "3", "name": "30°: back to the middle", "t": 8.596}, {"k": "4", "name": "Pull a little", "t": 15.521}]}], "duration": 21.31}
```

### Shot 5: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "turn", "ground": "practice", "play": [[0, "out-4"], [15.128, "out"], [23.2, "level+1"]], "views": [{"t": 0, "mode": "chase", "d": 1.3, "sx": 0.1}], "cards": [{"type": "hud", "box": [1360, 180, 480], "t": 0.05, "fs": 70, "cols": 1, "items": ["hdg", "bank"], "hot": []}], "words": [{"t": [9.303, 11.028], "text": "Half of your bank before", "xy": [700, 130], "kind": "big hot", "fs": 68}, {"t": [13.428, 23.2], "text": "30° bank: 15° before", "xy": [700, 130], "kind": "big", "fs": 76}], "duration": 23.55}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "turn", "opt": {"left": true}, "ground": "practice", "play": [[0, "in-.5"], [19.955, "steady+5"]], "views": [{"t": 0, "mode": "rear", "d": 1.3, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 4.869, "text": "The left one"}, {"t": 5.969, "text": "The right one"}], "pick": {"t": 10.015, "i": 0}}, {"type": "turn", "box": [1050, 830, 640], "t": [7.36, 9.815], "fs": 32, "a": 7.36, "b": 9.815, "text": "Your turn"}], "duration": 20.305}
```

