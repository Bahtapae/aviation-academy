# mn-1-v2: Why you get heavy in the turn

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-1-v2
- Module 1, video 2 of 5: The why
- Title: Why you get heavy in the turn
- Target length: 2:00
- Made: 2:00.100 (120.1 s), 286 words of narration as spoken (277 as captioned, numbers as numerals), mix -16.1 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- You fly straight. The wings make lift, straight up. It is as strong as the weight. So the airplane stays at its altitude.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 10, Performance Maneuvers (steep turns)_
- Now the airplane banks. The lift banks too. A part of it still holds you up. The other part pulls you to the side, around the circle. But the weight is the same as before. So the wing must make more lift.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 10, Performance Maneuvers (steep turns)_
- You feel this extra lift. It presses you into your seat, as if you were heavier. Pilots count it in g. 1 g is your normal weight. At 45 degrees of bank, it is about 1.4 g. At 60 degrees, it is 2 g: twice your weight.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 10, Performance Maneuvers (steep turns); Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 5, Aerodynamics of Flight (load factor, ground effect, stalls)_
- And one more thing grows: the stall speed. If a wing stalls at 50 knots in level flight, it stalls at 60 knots in this turn. At 60 degrees of bank, it stalls at 70. So a slow airplane in a steep turn is close to a stall.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 10, Performance Maneuvers (steep turns)_
- So not too slow. But not too fast! There is a speed that protects the airplane. It is called maneuvering speed, or V A. At this speed or below, the wing stalls before the load can break anything. In the Cessna 172S, it is 105 knots at full weight. And it is lower when the airplane is lighter.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 10, Performance Maneuvers (steep turns); Cessna 172S Information Manual, section 2, Limitations (maneuvering speed 105 KIAS at 2,550 lb)_
- Your handbook gives no speed for steep turns. How fast may you begin? As fast as you can? Or not faster than maneuvering speed?
- Not faster than maneuvering speed. At a higher speed, a hard pull can break the airplane before the wing stalls. In our exercise, you fly 95 knots. Next: what your hands do in the turn.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 10, Performance Maneuvers (steep turns)_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 10.04 s | 3D: the Cessna from the front, lift up and weight down | "You fly straight. The wings make lift, straight up. It is as strong as the weight. So the airplane stays at its altitude." |
| 2 | TEACH | 9.54 s | 15.90 s | 3D: the Cessna banks 45 degrees; the lift has two parts | "Now the airplane banks. The lift banks too. A part of it still holds you up. The other part pulls you to the side, around the circle. But the weight is the same as before. So the wing must make more lift." |
| 3 | TEACH | 24.94 s | 20.70 s | A line: the bank on the bottom, the load on the side; a point moves to 45 and to 60 degrees | "You feel this extra lift. It presses you into your seat, as if you were heavier. Pilots count it in g. 1 g is your normal weight. At 45 degrees of bank, it is about 1.4 g. At 60 degrees, it is 2 g: twice your weight." |
| 4 | TEACH | 45.14 s | 19.66 s | Three bars: level 50 knots, 45 degrees 60 knots, 60 degrees 70 knots | "And one more thing grows: the stall speed. If a wing stalls at 50 knots in level flight, it stalls at 60 knots in this turn. At 60 degrees of bank, it stalls at 70. So a slow airplane in a steep turn is close to a stall." |
| 5 | RULE | 64.30 s | 25.44 s | The airspeed indicator; the mark of maneuvering speed | "So not too slow. But not too fast! There is a speed that protects the airplane. It is called maneuvering speed, or V A. At this speed or below, the wing stalls before the load can break anything. In the Cessna 172S, it is 105 knots at full weight. And it is lower when the airplane is lighter." |
| 6 | LIST | 89.24 s | 29.10 s | A question about the flight; the choices: As fast as you can; Not faster than maneuvering speed. The answer: Not faster than maneuvering speed | "Your handbook gives no speed for steep turns. How fast may you begin? As fast as you can? Or not faster than maneuvering speed?" "Not faster than maneuvering speed. At a higher speed, a hard pull can break the airplane before the wing stalls. In our exercise, you fly 95 knots. Next: what your hands do in the turn." |
| 7 | END | 117.84 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"ias": 95, "up": 928, "hdg": 180}, "poses": [{"t": 0, "ias": 95, "up": 928, "hdg": 180}], "ground": "practice", "views": [{"t": 0, "mode": "front", "yaw": -26, "d": 1.5, "su": 0.03}], "arrows": [{"t": [1.767, null], "kind": "lift", "L": 5}, {"t": [5.592, null], "kind": "weight", "L": 5}], "words": [{"t": [2.167, 10.04], "text": "Lift", "p": "lift", "dy": 0, "dx": 110}, {"t": [5.892, 10.04], "text": "Weight", "p": "weight", "dy": 0, "dx": 130}], "duration": 10.39}
```

### Shot 2: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"ias": 95, "up": 928, "hdg": 180}, "poses": [{"t": 0, "ias": 95, "up": 928, "hdg": 180}, {"t": 0.842, "bank": 45, "d": 1.6}], "ground": "practice", "views": [{"t": 0, "mode": "front", "yaw": -26, "d": 1.6, "su": 0.01}], "arrows": [{"t": [-1, null], "kind": "lift", "L": 6}, {"t": [4.117, null], "kind": "up", "L": 6}, {"t": [6.567, null], "kind": "side", "L": 6}, {"t": [-1, null], "kind": "weight", "L": 5}], "words": [{"t": [2.242, 4.217], "text": "Lift", "p": "lift", "dy": -50}, {"t": [4.317, 15.9], "text": "Holds you up", "p": "up", "dy": -48}, {"t": [6.767, 15.9], "text": "Pulls you around", "p": "side", "dy": 60, "dx": -30}, {"t": [13.067, 15.9], "text": "The wing must make more lift", "xy": [960, 960], "kind": "big hot", "fs": 70}], "duration": 16.25}
```

### Shot 3: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"ias": 95, "up": 928, "hdg": 180}, "poses": [{"t": 0, "ias": 95, "up": 928, "hdg": 180}, {"t": 11.32, "bank": 45, "d": 1.6}, {"t": 16.32, "bank": 60, "d": 1.2}], "ground": "practice", "views": [{"t": 0, "mode": "rear", "d": 1.2, "sx": 0.21}], "cards": [{"type": "curve", "box": [1010, 130, 840], "t": 5.945, "fs": 44, "title": "Load in a level turn", "h": 640, "x": [0, 72], "y": [0, 3], "xt": [{"v": 0, "s": "0°"}, {"v": 30, "s": "30°"}, {"v": 45, "s": "45°"}, {"v": 60, "s": "60°"}], "yt": [{"v": 1, "s": "1 g"}, {"v": 2, "s": "2 g"}, {"v": 3, "s": "3 g"}], "xl": "Bank", "pts": [[0, 1.0], [2, 1.0006095442988217], [4, 1.0024418980811722], [6, 1.0055082795635164], [8, 1.009827572518618], [10, 1.0154266118857451], [12, 1.0223405948650293], [14, 1.0306136293498982], [16, 1.040299435861602], [18, 1.0514622242382672], [20, 1.064177772475912], [22, 1.0785347426775833], [24, 1.0946362785060468], [26, 1.1126019404751888], [28, 1.132570050689039], [30, 1.1547005383792515], [32, 1.1791784033620965], [34, 1.2062179485039055], [36, 1.2360679774997896], [38, 1.2690182150725788], [40, 1.3054072893322786], [42, 1.3456327296063761], [44, 1.3901635910166787], [46, 1.4395565396257264], [48, 1.4944765498646086], [50, 1.5557238268604123], [52, 1.624269245482744], [54, 1.7013016167040798], [56, 1.7882916499714008], [58, 1.8870799147998585], [60, 1.9999999999999996], [62, 2.1300544681895124], [64, 2.281172032704859], [66, 2.458593335574238], [68, 2.6694671625540147], [70, 2.9238044001630863]], "line": [8.42, 11.32], "dots": [{"t": [8.42, null], "keys": [{"t": 0, "x": 0}, {"t": 11.32, "x": 45, "d": 1.4}, {"t": 16.32, "x": 60, "d": 1.1}], "text": [[13.945, "1.4 g"], [16.02, ""], [17.67, "2 g"]]}]}], "duration": 21.05}
```

### Shot 4: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"ias": 95, "up": 928, "hdg": 180}, "poses": [{"t": 0, "ias": 95, "up": 928, "hdg": 180}, {"t": 6.778, "bank": 45, "d": 1.4}, {"t": 11.078, "bank": 60, "d": 1.2}], "ground": "practice", "views": [{"t": 0, "mode": "rear", "d": 1.2, "sx": 0.2}], "cards": [{"type": "letters", "box": [990, 200, 860], "t": 0.05, "fs": 56, "rows": [{"k": "1", "name": "Level: stalls at 50 knots", "t": 3.928}, {"k": "2", "name": "45° bank: at 60 knots", "t": 7.478}, {"k": "3", "name": "60° bank: at 70 knots", "t": 12.903}]}], "words": [{"t": [2.203, 15.003], "text": "The stall speed grows", "xy": [1425, 130], "kind": "big", "fs": 66}, {"t": [14.903, 19.66], "text": "Slow and steep: close to a stall", "xy": [1390, 130], "kind": "big hot", "fs": 56}], "duration": 20.01}
```

### Shot 5: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "steepR", "ground": "practice", "play": [[0, "in-2"], [25.44, "steady+7"]], "views": [{"t": 0, "mode": "chase", "d": 1.2, "sx": 0.18}], "cards": [{"type": "gauge", "box": [1130, 230, 640], "t": 3.344, "fs": 32, "k": "asi"}], "words": [{"t": [0.369, 3.544], "text": "Not too slow, not too fast", "xy": [1300, 130], "kind": "big", "fs": 62}, {"t": [7.369, 25.44], "text": "Maneuvering speed: VA", "xy": [1330, 130], "kind": "big hot", "fs": 64}, {"t": [19.094, 25.44], "text": "105 knots at full weight", "xy": [1450, 930], "kind": "big", "fs": 56}], "duration": 25.79}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "steepR", "ground": "practice", "play": [[0, "steady+4"], [29.104, "steady+16"]], "views": [{"t": 0, "mode": "quarter", "d": 1.2, "sx": 0.2, "drift": {"yaw": 2}}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 5.847, "text": "As fast as you can"}, {"t": 7.647, "text": "Not faster than maneuvering speed"}], "pick": {"t": 13.012, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [10.549, 12.812], "fs": 32, "a": 10.549, "b": 12.812, "text": "Your turn"}], "duration": 29.454}
```

