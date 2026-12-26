# mn-4-v2: Fast means steep, slow means shallow

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-4-v2
- Module 4, video 2 of 5: The why
- Title: Fast means steep, slow means shallow
- Target length: 2:00
- Made: 1:55.445 (115.445 s), 257 words of narration as spoken (251 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- You come from the south, and the wind is behind you. Your speed in the air is 95 knots. But over the ground, you make 113. And now you begin the circle. So here, you are fastest.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 7, Ground Reference Maneuvers_
- Fast over the ground makes a wide curve. To stay on the white circle, you need a steep bank here: about 37 degrees. This is the steepest bank of the whole circle.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 7, Ground Reference Maneuvers_
- Then you come to the north side. The wind blows from the side now. You are slower over the ground, and you take some bank off. Little by little, not in one step. And on this half, the nose points a little to the outside of the circle, into the wind.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 7, Ground Reference Maneuvers_
- And here, on the east side, you fly against the wind. Only 83 knots over the ground now. And here, a bank of about 22 degrees is enough. This is the most shallow part. After it, the bank grows again, all the way back to the beginning.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 7, Ground Reference Maneuvers_
- Here is the whole circle in one picture. Wind behind you: steep. Wind from the side: medium. Wind in front: shallow. From the side again: medium. The speed over the ground and the bank belong together.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 7, Ground Reference Maneuvers_
- You fly around a point, and right now the wind blows straight into your face. What bank do you need here? The steepest? Or the most shallow?
- The most shallow, because here you are slow over the ground. Next: how you choose the point, and where you begin.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 7, Ground Reference Maneuvers_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 17.58 s | 3D from above: the Cessna reaches the circle with the wind behind it | "You come from the south, and the wind is behind you. Your speed in the air is 95 knots. But over the ground, you make 113. And now you begin the circle. So here, you are fastest." |
| 2 | TEACH | 17.08 s | 15.50 s | 3D: from behind in the steep part of the circle | "Fast over the ground makes a wide curve. To stay on the white circle, you need a steep bank here: about 37 degrees. This is the steepest bank of the whole circle." |
| 3 | TEACH | 32.08 s | 20.26 s | 3D from above: the first quarter of the circle, the bank gets smaller | "Then you come to the north side. The wind blows from the side now. You are slower over the ground, and you take some bank off. Little by little, not in one step. And on this half, the nose points a little to the outside of the circle, into the wind." |
| 4 | TEACH | 51.84 s | 21.48 s | 3D from above: the east side, slow and shallow; then the bank grows | "And here, on the east side, you fly against the wind. Only 83 knots over the ground now. And here, a bank of about 22 degrees is enough. This is the most shallow part. After it, the bank grows again, all the way back to the beginning." |
| 5 | RULE | 72.82 s | 18.92 s | 3D from above: four places with their banks | "Here is the whole circle in one picture. Wind behind you: steep. Wind from the side: medium. Wind in front: shallow. From the side again: medium. The speed over the ground and the bank belong together." |
| 6 | LIST | 91.24 s | 22.45 s | A question about the flight; the choices: The steepest; The most shallow. The answer: The most shallow | "You fly around a point, and right now the wind blows straight into your face. What bank do you need here? The steepest? Or the most shallow?" "The most shallow, because here you are slow over the ground. Next: how you choose the point, and where you begin." |
| 7 | END | 113.19 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "point", "ground": "practice", "wind": [180, 15], "play": [[0, "turn-9"], [17.58, "turn+3"]], "views": [{"t": 0, "mode": "top", "c": [0, 0], "h": 1800, "lean": 18, "sx": 0.13}], "size": 11, "windy": {"at": [0, 0], "span": 2300, "up": 300, "len": 110, "w": 6, "k": 5}, "rings": [{"t": 0, "c": [0, 0], "r": 450, "w": 7, "o": 0.8}], "ways": [{"t": [0, null], "live": true, "ground": true, "w": 12}], "words": [{"t": [0, null], "text": "Wind", "p": [-1050, -520, 0], "num": "↑", "nt": 0}, {"t": [14.304, 17.58], "text": "Here: fastest", "xy": [300, 130], "kind": "big hot", "fs": 64}], "cards": [{"type": "hud", "box": [1390, 180, 450], "t": 0.05, "fs": 64, "cols": 1, "items": ["ias", "gs"], "hot": [{"t": [8.729, null], "k": "gs"}]}], "duration": 17.93}
```

### Shot 2: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "point", "opt": {"wind": 15}, "ground": "practice", "wind": [180, 15], "play": [[0, "round1-3"], [15.5, "round1+4"]], "views": [{"t": 0, "mode": "chase", "d": 1.3, "sx": 0.12}], "rings": [{"t": 0, "c": [0, 0], "r": 450, "w": 7, "o": 0.8}], "cards": [{"type": "hud", "box": [1390, 180, 450], "t": 0.05, "fs": 64, "cols": 1, "items": ["bank", "gs"], "hot": []}], "words": [{"t": [7.213, 15.5], "text": "Steep", "xy": [690, 130], "kind": "big hot", "fs": 92}], "duration": 15.85}
```

### Shot 3: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "point", "ground": "practice", "wind": [180, 15], "play": [[0, "turn+7"], [20.26, "q1+7"]], "views": [{"t": 0, "mode": "top", "c": [0, 0], "h": 1800, "lean": 18, "sx": 0.13}], "size": 11, "windy": {"at": [0, 0], "span": 2300, "up": 300, "len": 110, "w": 6, "k": 5}, "rings": [{"t": 0, "c": [0, 0], "r": 450, "w": 7, "o": 0.8}], "ways": [{"t": [0, null], "live": true, "ground": true, "w": 12}], "words": [{"t": [0, null], "text": "Wind", "p": [-1050, -520, 0], "num": "↑", "nt": 0}, {"t": [10.168, 14.643], "text": "Little by little", "xy": [1500, 620], "kind": "big", "fs": 62}, {"t": [14.543, 20.26], "text": "Nose into the wind", "xy": [1480, 620], "kind": "big hot", "fs": 58}], "cards": [{"type": "hud", "box": [1390, 180, 450], "t": 0.05, "fs": 64, "cols": 1, "items": ["bank", "gs"], "hot": [{"t": [8.268, null], "k": "bank"}]}], "duration": 20.61}
```

### Shot 4: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "point", "ground": "practice", "wind": [180, 15], "play": [[0, "q1+9"], [15.649, "q2+3"], [21.48, "round1"]], "views": [{"t": 0, "mode": "top", "c": [0, 0], "h": 1800, "lean": 18, "sx": 0.13}], "size": 11, "windy": {"at": [0, 0], "span": 2300, "up": 300, "len": 110, "w": 6, "k": 5}, "rings": [{"t": 0, "c": [0, 0], "r": 450, "w": 7, "o": 0.8}], "ways": [{"t": [0, null], "live": true, "ground": true, "w": 12}], "words": [{"t": [0, null], "text": "Wind", "p": [-1050, -520, 0], "num": "↑", "nt": 0}, {"t": [10.074, 15.649], "text": "Shallow", "xy": [1500, 620], "kind": "big hot", "fs": 76}, {"t": [15.549, 21.48], "text": "It grows again", "xy": [1500, 620], "kind": "big", "fs": 62}], "cards": [{"type": "hud", "box": [1390, 180, 450], "t": 0.05, "fs": 64, "cols": 1, "items": ["bank", "gs"], "hot": []}], "duration": 21.83}
```

### Shot 5: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "point", "ground": "practice", "wind": [180, 15], "play": [[0, "round1"], [6.736, "round1+11"], [9.486, "round1+27"], [11.911, "round1+43"], [18.92, "done"]], "views": [{"t": 0, "mode": "top", "c": [0, 0], "h": 2100, "lean": 18, "sx": 0}], "size": 13, "windy": {"at": [0, 0], "span": 2300, "up": 300, "len": 110, "w": 6, "k": 5}, "rings": [{"t": 0, "c": [0, 0], "r": 450, "w": 7, "o": 0.8}], "ways": [{"t": [0, null], "live": true, "ground": true, "w": 12}], "words": [{"t": [0, null], "text": "Wind", "p": [-1050, -520, 0], "num": "↑", "nt": 0}, {"t": [4.236, 18.92], "text": "Steep", "p": [-760, 40, 0], "dy": 0, "fs": 56, "kind": "big hot"}, {"t": [6.636, 18.92], "text": "Medium", "p": [0, 720, 0], "dy": 0, "fs": 56, "kind": "big"}, {"t": [9.386, 18.92], "text": "Shallow", "p": [760, 40, 0], "dy": 0, "fs": 56, "kind": "big"}, {"t": [11.811, 18.92], "text": "Medium", "p": [0, -640, 0], "dy": 0, "fs": 56, "kind": "big"}], "duration": 19.27}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "point", "ground": "practice", "wind": [180, 15], "play": [[0, "q2-5"], [22.455, "q2+9"]], "views": [{"t": 0, "mode": "top", "c": [0, 0], "h": 2000, "lean": 18, "sx": 0.17}], "size": 11, "windy": {"at": [0, 0], "span": 2300, "up": 300, "len": 110, "w": 6, "k": 5}, "rings": [{"t": 0, "c": [0, 0], "r": 450, "w": 7, "o": 0.8}], "ways": [{"t": [0, null], "live": true, "ground": true, "w": 12}], "words": [{"t": [0, null], "text": "Wind", "p": [-1050, -520, 0], "num": "↑", "nt": 0}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 8.374, "text": "The steepest"}, {"t": 9.649, "text": "The most shallow"}], "pick": {"t": 14.095, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [11.44, 13.895], "fs": 32, "a": 11.44, "b": 13.895, "text": "Your turn"}], "duration": 22.805}
```

