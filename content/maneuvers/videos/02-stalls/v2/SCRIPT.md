# mn-2-v2: Stop the stall: nose, wings, power

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-2-v2
- Module 2, video 2 of 5: How to
- Title: Stop the stall: nose, wings, power
- Target length: 2:00
- Made: 1:59.305 (119.305 s), 250 words of narration as spoken (249 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Full power, and the nose goes up, and up. Look at the speed. 60 knots, 55, 50. Now the horn. The airplane shakes. What do your hands do?  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_
- One: the nose. Push the wheel forward, until the horn is quiet. This is always first. Why? The stall came from the angle. And only a lower nose makes the angle small again. Then the air follows the wing, and the wing flies.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_
- Two: the wings. Now that the wing flies, make them level. Three: the power. Full power. In this stall, it is already in, so check it. And then climb gently, back to your altitude.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_
- Now look at the ball. With full power and a slow airplane, the propeller turns you to the left. The ball slides out to the right. So press the right rudder, until the ball is in the middle. Pilots say: step on the ball.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_
- Why is that so important? Look what happens when the foot is asleep. One wing stalls first. It falls, and the airplane rolls over. If you do nothing, a spin begins. With the ball in the middle, both wings stall together, and only the nose drops.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_
- The horn is on, and the airplane shakes. A friend says: more power, that helps! Is that enough? Or does something else come first?
- The nose comes first. Power alone does not stop the stall, because the angle stays too big. Nose, wings, power. Next: a stall at a speed where nobody expects it.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 14.26 s | 3D: the Cessna climbs too steeply, the speed falls | "Full power, and the nose goes up, and up. Look at the speed. 60 knots, 55, 50. Now the horn. The airplane shakes. What do your hands do?" |
| 2 | TEACH | 13.76 s | 20.10 s | The wing in the air: its angle gets small, the air follows again; the nose of the Cessna comes down | "One: the nose. Push the wheel forward, until the horn is quiet. This is always first. Why? The stall came from the angle. And only a lower nose makes the angle small again. Then the air follows the wing, and the wing flies." |
| 3 | TEACH | 33.36 s | 16.56 s | 3D: the Cessna gets faster, then climbs; the steps as a list | "Two: the wings. Now that the wing flies, make them level. Three: the power. Full power. In this stall, it is already in, so check it. And then climb gently, back to your altitude." |
| 4 | TEACH | 49.42 s | 19.18 s | The turn coordinator: the ball goes out to the right, and back to the middle | "Now look at the ball. With full power and a slow airplane, the propeller turns you to the left. The ball slides out to the right. So press the right rudder, until the ball is in the middle. Pilots say: step on the ball." |
| 5 | WARN | 68.10 s | 21.50 s | 3D: the ball is out, the left wing drops, the airplane rolls over | "Why is that so important? Look what happens when the foot is asleep. One wing stalls first. It falls, and the airplane rolls over. If you do nothing, a spin begins. With the ball in the middle, both wings stall together, and only the nose drops." |
| 6 | LIST | 89.10 s | 28.45 s | A question about the flight; the choices: More power is enough; First: nose down. The answer: First: nose down | "The horn is on, and the airplane shakes. A friend says: more power, that helps! Is that enough? Or does something else come first?" "The nose comes first. Power alone does not stop the stall, because the angle stays too big. Nose, wings, power. Next: a stall at a speed where nobody expects it." |
| 7 | END | 117.06 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "powerOn", "ground": "practice", "play": [[0, "power-3"], [9.089, "horn+3"], [14.26, "stall"]], "views": [{"t": 0, "mode": "left", "d": 1.15, "sx": 0.13}], "cards": [{"type": "hud", "box": [1370, 150, 450], "t": 0.05, "fs": 66, "cols": 1, "items": ["ias", "pitch"], "hot": [{"t": [4.389, null], "k": "ias"}]}], "words": [{"t": [11.764, 14.26], "text": "What now?", "xy": [640, 130], "kind": "big hot", "fs": 92}], "duration": 14.61}
```

### Shot 2: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "powerOn", "ground": "practice", "play": [[0, "stall-.8"], [2.721, "stall"], [4.996, "climb"], [20.1, "climb+4"]], "views": [{"t": 0, "mode": "left", "d": 1.4, "sx": 0.27}], "cards": [{"type": "wing", "box": [930, 210, 900], "t": 0.05, "fs": 32, "keys": [{"t": 0, "a": 21}, {"t": 3.796, "a": 6, "d": 1.6}], "h": 560, "ang": 0, "text": [[0, "Angle too big"], [4.696, "Small angle again"], [15.071, "It flies again"]]}], "words": [{"t": [1.746, 20.1], "text": "1: Nose down", "xy": [1380, 130], "kind": "big hot", "fs": 80}], "duration": 20.45}
```

### Shot 3: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "powerOn", "ground": "practice", "play": [[0, "down+2"], [16.56, "end-2"]], "views": [{"t": 0, "mode": "chase", "d": 1.2, "sx": 0.18}], "cards": [{"type": "letters", "box": [1010, 200, 830], "t": 0.05, "fs": 62, "rows": [{"k": "1", "name": "Nose down", "t": -1}, {"k": "2", "name": "Wings level", "t": 1.74}, {"k": "3", "name": "Full power", "t": 6.74}, {"k": "4", "name": "Climb gently", "t": 12.265}]}], "duration": 16.91}
```

### Shot 4: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"ias": 55, "up": 928, "pitch": 14, "thr": 1, "slip": 0}, "poses": [{"t": 0, "ias": 55, "up": 928, "pitch": 14, "thr": 1, "slip": 0}, {"t": 8.443, "slip": 0.13, "d": 1.2}, {"t": 11.418, "slip": 0, "d": 1.6}], "ground": "practice", "views": [{"t": 0, "mode": "chase", "d": 1.2, "sx": 0.2}], "cards": [{"type": "gauge", "box": [1080, 200, 640], "t": 0.05, "fs": 32, "k": "tc"}], "words": [{"t": [11.018, 15.268], "text": "Right foot", "xy": [1400, 930], "kind": "big", "fs": 72}, {"t": [16.543, 19.18], "text": "Step on the ball", "xy": [1400, 930], "kind": "big hot", "fs": 76}], "duration": 19.53}
```

### Shot 5: WARN, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "powerOnSkid", "ground": "practice", "play": [[0, "power+.4"], [6.216, "drop-.4"], [11.666, "save"], [21.5, "end"]], "views": [{"t": 0, "mode": "rear", "d": 1.5}], "words": [{"t": [4.491, 6.216], "text": "No right foot", "xy": [960, 130], "kind": "big", "fs": 84}, {"t": [6.116, 14.616], "text": "One wing falls", "xy": [960, 130], "kind": "big hot", "fs": 92}, {"t": [14.516, 21.5], "text": "Ball in the middle: only the nose drops", "xy": [960, 130], "kind": "big", "fs": 68}], "duration": 21.85}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "powerOn", "ground": "practice", "play": [[0, "horn"], [13.875, "stall"], [28.455, "climb+1"]], "views": [{"t": 0, "mode": "left", "d": 1.25, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 5.544, "text": "More power is enough"}, {"t": 8.669, "text": "First: nose down"}], "pick": {"t": 13.975, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [10.92, 13.775], "fs": 32, "a": 10.92, "b": 13.775, "text": "Your turn"}], "duration": 28.805}
```

