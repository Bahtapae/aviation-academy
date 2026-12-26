# mn-11-v2: Drive it with your feet

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-11-v2
- Module 11, video 2 of 5: Step by step
- Title: Drive it with your feet
- Target length: 2:00
- Made: 1:58.367 (118.367 s), 267 words of narration as spoken (267 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- The engine runs. A little more power, and the airplane begins to roll. Stop! The first thing you do is to try the brakes. Take the power back, and press both pedals at the top. Do they hold? Good. Now you know it, and not in front of a hangar.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 2, Ground Operations; Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area II, Task D, Taxiing_
- Now you want to go left. Everybody turns the wheel, as in a car. And nothing happens. On the ground, this wheel does not steer. It only moves the ailerons on the wings. You steer with your feet. Left pedal: the nose wheel turns left.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 2, Ground Operations; Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 6, Flight Controls (trim, adverse yaw)_
- For a tight corner, you can help with the brake. Each pedal has its own brake, at the top. A little left brake, and the airplane turns around its left wheel. But slow down before the corner, not inside it.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 2, Ground Operations_
- How fast? So slow that the airplane stops soon when you take the power away. And if you get too fast, remember the order. First the power out. Then the brakes. If you brake against the engine, the brakes get hot, and hot brakes do not hold.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 2, Ground Operations_
- Keep the yellow line under you, a little to the right of your knee? No. Exactly under the middle of the airplane. And look far ahead, not down. Your wings are long. Look at both tips, when something stands near: a fence, a fuel truck, another airplane.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 2, Ground Operations_
- You taxi, and you are too fast. What comes first? The brakes? Or the power?
- The power. Take it out, and then brake. Next: what the wind can do to you, while you are still on the ground.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 2, Ground Operations_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | RULE | 0.00 s | 20.84 s | 3D: the Cessna begins to roll, and stops for a moment | "The engine runs. A little more power, and the airplane begins to roll. Stop! The first thing you do is to try the brakes. Take the power back, and press both pedals at the top. Do they hold? Good. Now you know it, and not in front of a hangar." |
| 2 | TEACH | 20.34 s | 20.72 s | 3D from behind: the aileron moves, but the airplane goes straight; then the pedal, and it turns left | "Now you want to go left. Everybody turns the wheel, as in a car. And nothing happens. On the ground, this wheel does not steer. It only moves the ailerons on the wings. You steer with your feet. Left pedal: the nose wheel turns left." |
| 3 | TEACH | 40.56 s | 17.58 s | 3D from above: the corner to the runway | "For a tight corner, you can help with the brake. Each pedal has its own brake, at the top. A little left brake, and the airplane turns around its left wheel. But slow down before the corner, not inside it." |
| 4 | RULE | 57.64 s | 20.58 s | 3D from the side: the taxiing Cessna and its speed | "How fast? So slow that the airplane stops soon when you take the power away. And if you get too fast, remember the order. First the power out. Then the brakes. If you brake against the engine, the brakes get hot, and hot brakes do not hold." |
| 5 | CUES | 77.72 s | 21.22 s | 3D from the seat: the taxiway with its yellow line | "Keep the yellow line under you, a little to the right of your knee? No. Exactly under the middle of the airplane. And look far ahead, not down. Your wings are long. Look at both tips, when something stands near: a fence, a fuel truck, another airplane." |
| 6 | LIST | 98.44 s | 18.18 s | A question about the flight; the choices: The brakes; The power. The answer: The power | "You taxi, and you are too fast. What comes first? The brakes? Or the power?" "The power. Take it out, and then brake. Next: what the wind can do to you, while you are still on the ground." |
| 7 | END | 116.11 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "taxi", "ground": "port", "play": [[0, 0.8], [6.843, "move+1.5"], [14.993, "test+.8"], [20.84, "test+4.5"]], "views": [{"t": 0, "mode": "quarter", "d": 1.15}], "words": [{"t": [5.168, 6.843], "text": "It rolls", "xy": [960, 130], "kind": "big", "fs": 88}, {"t": [9.418, 20.84], "text": "First, try the brakes", "xy": [960, 130], "kind": "big hot", "fs": 84}], "duration": 21.19}
```

### Shot 2: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "taxi", "ground": "port", "play": [[0, "corner-8"], [16.046, "corner-.4"], [20.72, "corner+4"]], "views": [{"t": 0, "mode": "chase", "d": 1.0, "tilt": 10, "sx": 0.1}], "cards": [{"type": "keysq", "box": [1240, 240, 610], "t": 0.05, "fs": 54, "rows": [{"k": "yoke", "t": 3.046, "text": "Wheel: nothing"}, {"k": "rudder", "t": 15.946, "text": "Left pedal: left"}]}], "words": [{"t": [14.046, 20.72], "text": "You steer with your feet", "xy": [660, 130], "kind": "big hot", "fs": 72}], "duration": 21.07}
```

### Shot 3: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "taxi", "ground": "port", "play": [[0, "corner-6"], [17.58, "corner+10"]], "views": [{"t": 0, "mode": "free", "p": [-150, -30, 38], "look": [-92, 18, 0], "fov": 46}], "size": 1.2, "words": [{"t": [7.793, 12.843], "text": "A little left brake", "xy": [960, 130], "kind": "big", "fs": 76}, {"t": [13.943, 17.58], "text": "Slow down before the corner", "xy": [960, 130], "kind": "big hot", "fs": 80}], "duration": 17.93}
```

### Shot 4: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "taxi", "ground": "port", "play": [[0, 24], [20.58, 38]], "views": [{"t": 0, "mode": "side", "d": 1.2, "sx": 0.12}], "cards": [{"type": "hud", "box": [1360, 180, 480], "t": 0.05, "fs": 78, "cols": 1, "items": [{"k": "gs", "t": 1.42}], "hot": []}], "words": [{"t": [2.343, 7.393], "text": "Slow enough to stop soon", "xy": [690, 130], "kind": "big", "fs": 66}, {"t": [10.493, 20.58], "text": "1. Power out  2. Brakes", "xy": [690, 130], "kind": "big hot", "fs": 70}], "duration": 20.93}
```

### Shot 5: CUES, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "taxi", "ground": "port", "play": [[0, 40], [21.22, 56]], "views": [{"t": 0, "mode": "seat", "sp": -7, "sy": 2}, {"t": 11.423, "mode": "chase", "d": 1.05, "tilt": 14}], "words": [{"t": [7.123, 8.973], "text": "Line: under the middle", "xy": [960, 130], "kind": "big hot", "fs": 80}, {"t": [8.873, 11.473], "text": "Look far ahead", "xy": [960, 130], "kind": "big", "fs": 80}, {"t": [13.273, 21.22], "text": "Look at both wing tips", "xy": [960, 130], "kind": "big hot", "fs": 80}], "duration": 21.57}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "taxi", "ground": "port", "play": [[0, 58], [18.175, 70]], "views": [{"t": 0, "mode": "quarter", "d": 1.2, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 4.743, "text": "The brakes"}, {"t": 5.668, "text": "The power"}], "pick": {"t": 9.695, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [7.04, 9.495], "fs": 32, "a": 7.04, "b": 9.495, "text": "Your turn"}], "duration": 18.525}
```

