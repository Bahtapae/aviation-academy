# mn-5-v5: After the landing, and too much wind

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-5-v5
- Module 5, video 5 of 5: Your turn
- Title: After the landing, and too much wind
- Target length: 2:00
- Made: 1:59.300 (119.3 s), 277 words of narration as spoken (277 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- The wheels are on the runway. Many students relax now, and let the wheel go. But the wind is still there. It gets under the left wing, and wants to lift it. And you still roll with 50 knots.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- So turn the wheel into the wind, to the left. And as you get slower, turn it more and more, until it is all the way over. Why more? The ailerons need moving air. The slower you roll, the less they do. So you need more of them.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- And your feet are busy too. The tail is a big wall, and the wind pushes it to the side. So the nose wants to turn into the wind, like a weather vane on a roof. Hold it straight with the pedals, until you stand.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- Sometimes, there is too much wind. How do you see that? On final, the wing is low, and your right foot is all the way down. But the nose still points to the left. Then this runway does not work today. Do not try it. Full power, and go around.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- Then take another runway, one that points more into the wind. Or another airport, or wait an hour. All of these are good answers. And before every flight, compare the wind with your own limit. Yours, not the limit of the airplane.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings; Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area IV, Task B, Normal Approach and Landing_
- You landed, and the wind comes from the left. You roll slower and slower. What do you do with the control wheel? Make it straight? Or turn it more to the left?
- More to the left, until it is all the way over. Now press Study. There, you fly a forward slip yourself.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 17.54 s | 3D from the side: the Cessna rolls after the landing | "The wheels are on the runway. Many students relax now, and let the wheel go. But the wind is still there. It gets under the left wing, and wants to lift it. And you still roll with 50 knots." |
| 2 | TEACH | 17.04 s | 19.30 s | 3D from behind; the control wheel turns to the left | "So turn the wheel into the wind, to the left. And as you get slower, turn it more and more, until it is all the way over. Why more? The ailerons need moving air. The slower you roll, the less they do. So you need more of them." |
| 3 | TEACH | 35.84 s | 18.26 s | 3D from above: the wind on the tail; the nose turns to the left | "And your feet are busy too. The tail is a big wall, and the wind pushes it to the side. So the nose wants to turn into the wind, like a weather vane on a roof. Hold it straight with the pedals, until you stand." |
| 4 | WARN | 53.60 s | 21.16 s | 3D: from behind over the runway: the nose does not get straight | "Sometimes, there is too much wind. How do you see that? On final, the wing is low, and your right foot is all the way down. But the nose still points to the left. Then this runway does not work today. Do not try it. Full power, and go around." |
| 5 | LIST | 74.26 s | 20.00 s | Three lines beside the go-around | "Then take another runway, one that points more into the wind. Or another airport, or wait an hour. All of these are good answers. And before every flight, compare the wind with your own limit. Yours, not the limit of the airplane." |
| 6 | LIST | 93.76 s | 23.77 s | A question about the flight; the choices: Make it straight; Turn it more to the left. The answer: Turn it more to the left | "You landed, and the wind comes from the left. You roll slower and slower. What do you do with the control wheel? Make it straight? Or turn it more to the left?" "More to the left, until it is all the way over. Now press Study. There, you fly a forward slip yourself." |
| 7 | END | 117.03 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "cross8", "ground": "strip", "wind": [270, 12], "play": [[0, "nose"], [17.54, "nose+5"]], "views": [{"t": 0, "mode": "quarter", "d": 1.15}], "words": [{"t": [1.42, 7.668], "text": "The wheels are down", "xy": [960, 130], "kind": "big", "fs": 80}, {"t": [9.893, 17.54], "text": "The wind lifts the left wing", "xy": [960, 130], "kind": "big hot", "fs": 76}], "duration": 17.89}
```

### Shot 2: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "cross8", "ground": "strip", "wind": [270, 12], "play": [[0, "nose+1"], [19.3, "end"]], "views": [{"t": 0, "mode": "chase", "d": 1.2, "sx": 0.17}], "cards": [{"type": "keysq", "box": [1030, 200, 810], "t": 0.05, "fs": 58, "rows": [{"k": "yoke", "t": 1.42, "text": "Wheel to the left"}, {"k": "yoke", "t": 7.688, "text": "Slower: all the way"}]}], "words": [{"t": [13.563, 19.3], "text": "Slower means more", "xy": [1430, 660], "kind": "big hot", "fs": 66}], "duration": 19.65}
```

### Shot 3: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"x": 0, "y": 420, "up": 0, "bank": 0, "pitch": 0, "hdg": 0, "ias": 12, "rpm": 800}, "poses": [{"t": 0, "x": 0, "y": 420, "up": 0, "bank": 0, "pitch": 0, "hdg": 0, "ias": 12, "rpm": 800}, {"t": 8.454, "hdg": -16, "d": 1.8}, {"t": 13.779, "hdg": 0, "d": 1.6}], "ground": "strip", "views": [{"t": 0, "mode": "over", "h": 30, "lean": 8, "sx": 0.1}], "wind": [270, 12], "arrows": [{"t": [3.504, null], "kind": "wind", "L": 7, "off": 15}], "words": [{"t": [3.504, 8.454], "text": "The wind pushes the tail →", "p": "tail", "dy": 70}, {"t": [11.054, 13.779], "text": "Like a weather vane", "xy": [960, 130], "kind": "big hot", "fs": 80}, {"t": [13.679, 18.26], "text": "Hold it with your feet", "xy": [960, 130], "kind": "big", "fs": 80}], "duration": 18.61}
```

### Shot 4: WARN, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"x": 2, "y": -430, "up": 30, "bank": -10, "pitch": 1, "hdg": -9, "ias": 66, "flaps": 30, "rud": 1}, "poses": [{"t": 0, "x": 2, "y": -430, "up": 30, "bank": -10, "pitch": 1, "hdg": -9, "ias": 66, "flaps": 30, "rud": 1}, {"t": 0.1, "y": -120, "up": 14, "d": 20}], "ground": "strip", "views": [{"t": 0, "mode": "chase", "d": 1.35, "sx": 0.17}], "cards": [{"type": "keysq", "box": [1030, 190, 810], "t": 0.05, "fs": 58, "rows": [{"k": "rudder", "t": 7.616, "text": "Foot all the way down"}]}], "words": [{"t": [10.441, 13.491], "text": "The nose is not straight", "xy": [1430, 520], "kind": "big", "fs": 60}, {"t": [13.391, 21.16], "text": "Too much wind: go around", "xy": [1430, 520], "kind": "big hot", "fs": 60}], "duration": 21.51}
```

### Shot 5: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalOff", "ground": "strip", "play": [[0, "off+2"], [20.0, "end"]], "views": [{"t": 0, "mode": "quarter", "d": 1.4, "sx": 0.18}], "cards": [{"type": "checks", "box": [1080, 190, 780], "t": 0.2, "fs": 58, "items": [{"t": 1.891, "name": "Another runway", "ok": true, "vt": 1.891}, {"t": 5.691, "name": "Another airport", "ok": true, "vt": 5.691}, {"t": 7.341, "name": "Another hour", "ok": true, "vt": 7.341}, {"t": 13.191, "name": "Know your own limit", "ok": true, "vt": 13.191}]}], "duration": 20.35}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "cross8", "ground": "strip", "wind": [270, 12], "play": [[0, "nose+1"], [23.775, "end"]], "views": [{"t": 0, "mode": "rear", "d": 1.2, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 9.049, "text": "Make it straight"}, {"t": 10.349, "text": "Turn it more to the left"}], "pick": {"t": 15.055, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [12.4, 14.855], "fs": 32, "a": 12.4, "b": 14.855, "text": "Your turn"}], "duration": 24.125}
```

