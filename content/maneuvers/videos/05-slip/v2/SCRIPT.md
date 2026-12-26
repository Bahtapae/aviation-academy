# mn-5-v2: One wing down, the other foot

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-5-v2
- Module 5, video 2 of 5: How to
- Title: One wing down, the other foot
- Target length: 2:00
- Made: 1:59.900 (119.9 s), 279 words of narration as spoken (279 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.9 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- In almost every turn, your hands and your feet work together, to the same side. In a slip, they work against each other. That feels strange at first. So let us do it slowly.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- First you choose the side. Where does the wind come from? Today, a little from the left. So the left wing goes down, into the wind. Then the wind does not push you away from the runway. Without wind, take the side you like.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- Now the hands and the feet. One: power to idle. With power, the slip makes no sense. Two: turn the wheel to the left. The left wing goes down. Three: at the same time, push the right pedal. The nose turns to the right, and the airplane does not turn.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- Do you want to come down faster? Take more of both: more bank, and more foot. The end is reached when your foot is all the way down. If you bank even more then, the airplane begins to turn. And that you do not want.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- And how do you stop? Wings level, and rudder back. Both together, and softly. Let the nose go to the normal glide. If you just let the pedal jump back, the nose swings around, and you get too fast. After 2 seconds, you fly normally again.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- The wind comes from the left, and you want to slip. Which wing goes down, and which foot do you push? Left wing and right foot? Or left wing and left foot?
- Left wing down, right foot. Left wing and left foot would be a normal turn to the left. Next: what the handbook wants to tell you about slips.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 14.95 s | 3D: the slip from behind | "In almost every turn, your hands and your feet work together, to the same side. In a slip, they work against each other. That feels strange at first. So let us do it slowly." |
| 2 | TEACH | 14.45 s | 18.47 s | 3D: from behind, the wind from the left, the left wing goes down | "First you choose the side. Where does the wind come from? Today, a little from the left. So the left wing goes down, into the wind. Then the wind does not push you away from the runway. Without wind, take the side you like." |
| 3 | TEACH | 32.42 s | 22.53 s | 3D: from behind; three rows: power, wheel, pedal | "Now the hands and the feet. One: power to idle. With power, the slip makes no sense. Two: turn the wheel to the left. The left wing goes down. Three: at the same time, push the right pedal. The nose turns to the right, and the airplane does not turn." |
| 4 | TEACH | 54.45 s | 17.69 s | 3D from in front: a small slip, then a bigger one | "Do you want to come down faster? Take more of both: more bank, and more foot. The end is reached when your foot is all the way down. If you bank even more then, the airplane begins to turn. And that you do not want." |
| 5 | TEACH | 71.64 s | 20.37 s | 3D: from behind, out of the slip into the normal glide | "And how do you stop? Wings level, and rudder back. Both together, and softly. Let the nose go to the normal glide. If you just let the pedal jump back, the nose swings around, and you get too fast. After 2 seconds, you fly normally again." |
| 6 | LIST | 91.50 s | 26.64 s | A question about the flight; the choices: Left wing, right foot; Left wing, left foot. The answer: Left wing, right foot | "The wind comes from the left, and you want to slip. Which wing goes down, and which foot do you push? Left wing and right foot? Or left wing and left foot?" "Left wing down, right foot. Left wing and left foot would be a normal turn to the left. Next: what the handbook wants to tell you about slips." |
| 7 | END | 117.65 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "slip", "ground": "strip", "wind": [270, 8], "play": [[0, "slip+3"], [14.949, "slip+8"]], "views": [{"t": 0, "mode": "chase", "d": 1.25}], "words": [{"t": [1.094, 6.978], "text": "A turn: hands and feet to the same side", "xy": [960, 130], "kind": "big", "fs": 64}, {"t": [8.403, 14.949], "text": "A slip: against each other", "xy": [960, 130], "kind": "big hot", "fs": 76}], "duration": 15.299}
```

### Shot 2: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "slip", "ground": "strip", "wind": [270, 8], "play": [[0, "slip-1"], [7.587, "slip+1.5"], [18.469, "slip+9"]], "views": [{"t": 0, "mode": "chase", "d": 1.45, "tilt": 4}], "words": [{"t": [5.737, 7.587], "text": "Wind from the left →", "xy": [960, 130], "kind": "big", "fs": 80}, {"t": [7.787, 18.469], "text": "The low wing goes into the wind", "xy": [960, 130], "kind": "big hot", "fs": 72}], "duration": 18.819}
```

### Shot 3: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "slip", "ground": "strip", "wind": [270, 8], "play": [[0, "slip-2"], [8.547, "slip+1.6"], [22.529, "slip+10"]], "views": [{"t": 0, "mode": "chase", "d": 1.3, "sx": 0.18}], "cards": [{"type": "keysq", "box": [1020, 170, 820], "t": 0.05, "fs": 58, "rows": [{"k": "power", "t": 3.572, "text": "1: Power to idle"}, {"k": "yoke", "t": 9.172, "text": "2: Wheel to the left"}, {"k": "rudder", "t": 15.872, "text": "3: Right pedal"}]}], "duration": 22.879}
```

### Shot 4: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"bank": -6, "hdg": 8, "pitch": -5, "kias": 70}, "poses": [{"t": 0, "bank": -6, "hdg": 8, "pitch": -5, "kias": 70}, {"t": 4.672, "bank": -16, "hdg": 20, "d": 2.2}], "ground": "practice", "views": [{"t": 0, "mode": "front", "d": 1.3, "sx": 0.12}], "words": [{"t": [4.572, 7.197], "text": "More bank, more foot", "xy": [1420, 130], "kind": "big", "fs": 68}, {"t": [7.097, 17.689], "text": "The limit: foot all the way down", "xy": [1350, 130], "kind": "big hot", "fs": 56}], "duration": 18.039}
```

### Shot 5: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "slip", "ground": "strip", "wind": [270, 8], "play": [[0, "straight-3"], [2.398, "straight"], [20.369, "straight+9"]], "views": [{"t": 0, "mode": "chase", "d": 1.3}], "words": [{"t": [2.298, 10.548], "text": "Wings and rudder, both together", "xy": [960, 130], "kind": "big hot", "fs": 72}, {"t": [14.423, 20.369], "text": "Softly, not all at once", "xy": [960, 130], "kind": "big", "fs": 76}], "duration": 20.719}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "slip", "ground": "strip", "wind": [270, 8], "play": [[0, "slip+3"], [26.641, "straight-1"]], "views": [{"t": 0, "mode": "front", "d": 1.35, "sx": 0.22}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 7.517, "text": "Left wing, right foot"}, {"t": 9.842, "text": "Left wing, left foot"}], "pick": {"t": 14.825, "i": 0}}, {"type": "turn", "box": [1050, 830, 640], "t": [12.354, 14.625], "fs": 32, "a": 12.354, "b": 14.625, "text": "Your turn"}], "duration": 26.991}
```

