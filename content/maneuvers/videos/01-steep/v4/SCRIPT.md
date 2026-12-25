# mn-1-v4: You sink in the turn: what now?

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-1-v4
- Module 1, video 4 of 5: The trap
- Title: You sink in the turn: what now?
- Target length: 2:00
- Made: 1:59.967 (119.967 s), 256 words of narration as spoken (252 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- It happens to everybody. You look at your passenger, for just a moment. And when you look out again, the nose is low, the wind gets loud, and the altimeter runs down.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 10, Performance Maneuvers (steep turns)_
- Your hands want to pull. Hard. Do not do that! Look why. The wings stand at more than 45 degrees. So your pull does not lift the nose. It pulls the nose around. The turn gets tighter, the bank gets steeper, and the load grows.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 10, Performance Maneuvers (steep turns); Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_
- This is called a spiral. The airplane goes down in circles, faster and faster. And it can become so heavy on the wings that they break. So remember the right order. It is only two steps.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 10, Performance Maneuvers (steep turns); Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_
- Step one: take bank off. Roll toward level. Now the lift points up again. Step two: raise the nose. Pull softly, and the airplane climbs back. Then you roll into the 45 degrees again.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 10, Performance Maneuvers (steep turns)_
- Here are both together. The bank goes from 45 degrees to 20. The nose comes up. The altitude stops falling. A small loss, early seen, is easy to fix. A big one needs time. So look at the nose all the time, and do not look away.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 10, Performance Maneuvers (steep turns)_
- The bank is 45 degrees, the nose is low, and you sink fast. What comes first? Full power? Pull hard? Or take some bank off?
- Take some bank off. Then raise the nose. Full power would only take you down faster. Next: how do you stop the turn at the right heading? And then, you fly one yourself.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 10, Performance Maneuvers (steep turns)_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 14.97 s | 3D: the steep turn goes down | "It happens to everybody. You look at your passenger, for just a moment. And when you look out again, the nose is low, the wind gets loud, and the altimeter runs down." |
| 2 | CUES | 14.47 s | 20.57 s | 3D: the pilot only pulls: the airplane goes down in a tight turn | "Your hands want to pull. Hard. Do not do that! Look why. The wings stand at more than 45 degrees. So your pull does not lift the nose. It pulls the nose around. The turn gets tighter, the bank gets steeper, and the load grows." |
| 3 | WARN | 34.54 s | 17.23 s | 3D: the spiral from the side, the way it has flown | "This is called a spiral. The airplane goes down in circles, faster and faster. And it can become so heavy on the wings that they break. So remember the right order. It is only two steps." |
| 4 | TEACH | 51.26 s | 18.55 s | 3D: the pilot rolls out some bank, then raises the nose | "Step one: take bank off. Roll toward level. Now the lift points up again. Step two: raise the nose. Pull softly, and the airplane climbs back. Then you roll into the 45 degrees again." |
| 5 | TEACH | 69.31 s | 21.63 s | 3D: from the seat: bank off, nose up | "Here are both together. The bank goes from 45 degrees to 20. The nose comes up. The altitude stops falling. A small loss, early seen, is easy to fix. A big one needs time. So look at the nose all the time, and do not look away." |
| 6 | LIST | 90.44 s | 27.77 s | A question about the flight; the choices: Full power; Pull hard; Take some bank off. The answer: Take some bank off | "The bank is 45 degrees, the nose is low, and you sink fast. What comes first? Full power? Pull hard? Or take some bank off?" "Take some bank off. Then raise the nose. Full power would only take you down faster. Next: how do you stop the turn at the right heading? And then, you fly one yourself." |
| 7 | END | 117.71 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "steepFix", "ground": "practice", "play": [[0, "in+1"], [14.968, "shallow-.6"]], "views": [{"t": 0, "mode": "chase", "d": 1.15}], "cards": [{"type": "hud", "box": [1360, 620, 460], "t": 8.018, "fs": 56, "cols": 1, "items": ["alt", "ias"], "hot": [{"t": [11.918, null], "k": "alt"}]}], "words": [{"t": [3.193, 6.618], "text": "One look away", "xy": [960, 130], "kind": "big", "fs": 84}, {"t": [8.118, 14.968], "text": "The nose is low", "xy": [960, 130], "kind": "big hot", "fs": 92}], "duration": 15.318}
```

### Shot 2: CUES, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "steepSpiral", "ground": "practice", "play": [[0, "pull-1"], [20.568, "end-3"]], "views": [{"t": 0, "mode": "quarter", "d": 1.25, "sx": 0.14}], "cards": [{"type": "hud", "box": [1360, 150, 460], "t": 0.05, "fs": 56, "cols": 1, "items": ["bank", "g", "alt"], "hot": [{"t": [16.663, null], "k": "bank"}, {"t": [18.113, null], "k": "g"}]}], "words": [{"t": [3.413, 9.788], "text": "Do not pull now!", "xy": [700, 130], "kind": "big hot", "fs": 84}, {"t": [12.463, 20.568], "text": "The pull goes to the side", "xy": [700, 130], "kind": "big", "fs": 70}], "duration": 20.918}
```

### Shot 3: WARN, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "steepSpiral", "ground": "practice", "play": [[0, "pull+3"], [17.228, "end"]], "views": [{"t": 0, "mode": "free", "p": [10, 170, 960], "look": [330, 500, 838], "fov": 50}], "ways": [{"t": 0, "live": true, "color": "#ff5e1a", "w": 4}], "size": 7, "words": [{"t": [2.032, 17.228], "text": "Spiral", "xy": [960, 130], "kind": "big hot", "fs": 100}], "duration": 17.578}
```

### Shot 4: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "steepFix", "ground": "practice", "play": [[0, "shallow-.8"], [7.847, "raise"], [14.272, "raise+9"], [18.548, "back+2"]], "views": [{"t": 0, "mode": "chase", "d": 1.2, "sx": 0.17}], "arrows": [{"t": [5.722, 14.272], "kind": "lift", "L": 6}], "cards": [{"type": "letters", "box": [1040, 220, 800], "t": 0.05, "fs": 68, "rows": [{"k": "1", "name": "Take bank off", "t": 1.184}, {"k": "2", "name": "Raise the nose", "t": 7.747}]}], "words": [{"t": [14.172, 18.548], "text": "Then 45 degrees again", "xy": [1440, 690], "kind": "big", "fs": 58}], "duration": 18.898}
```

### Shot 5: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "steepFix", "ground": "practice", "play": [[0, "shallow-1.2"], [8.33, "raise+3"], [21.628, "raise+14"]], "views": [{"t": 0, "mode": "seat", "sp": -5, "sy": 3}], "cards": [{"type": "hud", "box": [1390, 640, 430], "t": 0.05, "fs": 54, "cols": 1, "items": ["bank", "alt"], "hot": []}], "words": [{"t": [2.655, 6.555], "text": "1: The bank", "xy": [960, 130], "kind": "big", "fs": 84}, {"t": [6.455, 10.93], "text": "2: The nose", "xy": [960, 130], "kind": "big", "fs": 84}, {"t": [10.83, 21.628], "text": "Seen early, fixed early", "xy": [960, 130], "kind": "big hot", "fs": 80}], "duration": 21.978}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "steepFix", "ground": "practice", "play": [[0, "shallow-2"], [11.344, "shallow-1"], [15.471, "raise"], [27.77, "raise+12"]], "views": [{"t": 0, "mode": "chase", "d": 1.25, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 7.482, "text": "Full power"}, {"t": 8.582, "text": "Pull hard"}, {"t": 9.657, "text": "Take some bank off"}], "pick": {"t": 14.367, "i": 2}}, {"type": "turn", "box": [1050, 830, 640], "t": [11.444, 14.167], "fs": 32, "a": 11.444, "b": 14.167, "text": "Your turn"}], "duration": 28.12}
```

