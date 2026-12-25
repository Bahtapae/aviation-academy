# mn-1-v5: Out of the turn, and the whole circle

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-1-v5
- Module 1, video 5 of 5: Your turn
- Title: Out of the turn, and the whole circle
- Target length: 2:00
- Made: 2:02.333 (122.333 s), 288 words of narration as spoken (259 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.9 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- You began this turn on heading 360, north. You want to stop it on 360 again. If you wait until the nose points north, you are too late. The wings need some seconds to become level. And until then, the airplane goes on turning.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 10, Performance Maneuvers (steep turns)_
- So begin earlier. How much? The rule is: half of the bank. Your bank is 45 degrees. Half of that is about 22. So you begin 22 degrees before north. That is heading 338.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 10, Performance Maneuvers (steep turns)_
- And do three things together. Roll the wings level. Let go of the pull. And take the extra power out. If you forget the last two, the airplane climbs. That is the mistake that almost everybody makes.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 10, Performance Maneuvers (steep turns)_
- Now the whole circle. Look around. 95 knots, and the point in front. Roll in: 10, 20, and before 30, pull and add power. 45 degrees. Hold the wheel a little against it. Nose on the horizon. A look at the altimeter. Good. Here comes the point. Now, 22 degrees before: roll out, let go, power back.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 10, Performance Maneuvers (steep turns); Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area V, Task A, Steep Turns_
- On the test, you fly one circle to the left, and one to the right. And in Study, you fly it yourself. One full turn at 4,500 feet. The computer watches the same limits as the examiner.  
  _Source: Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area V, Task A, Steep Turns_
- You began on heading 090, and you turn right with 45 degrees of bank. Where do you begin to roll out? At 068? At 090? Or at 112?
- At 068. That is 22 degrees before 090. Half of the bank. And now, press Study, and fly your first steep turn.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 10, Performance Maneuvers (steep turns)_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 19.61 s | 3D from above: the end of the circle; the airplane turns past north | "You began this turn on heading 360, north. You want to stop it on 360 again. If you wait until the nose points north, you are too late. The wings need some seconds to become level. And until then, the airplane goes on turning." |
| 2 | RULE | 19.11 s | 16.65 s | A compass rose from above: 360, and 22 degrees before it | "So begin earlier. How much? The rule is: half of the bank. Your bank is 45 degrees. Half of that is about 22. So you begin 22 degrees before north. That is heading 338." |
| 3 | TEACH | 35.26 s | 15.83 s | 3D: the roll out from behind; three rows | "And do three things together. Roll the wings level. Let go of the pull. And take the extra power out. If you forget the last two, the airplane climbs. That is the mistake that almost everybody makes." |
| 4 | TEACH | 50.59 s | 26.57 s | 3D: one full steep turn from behind and from the seat, with the numbers | "Now the whole circle. Look around. 95 knots, and the point in front. Roll in: 10, 20, and before 30, pull and add power. 45 degrees. Hold the wheel a little against it. Nose on the horizon. A look at the altimeter. Good. Here comes the point. Now, 22 degrees before: roll out, let go, power back." |
| 5 | LIST | 76.66 s | 16.49 s | 3D: two circles from above, one to each side | "On the test, you fly one circle to the left, and one to the right. And in Study, you fly it yourself. One full turn at 4,500 feet. The computer watches the same limits as the examiner." |
| 6 | LIST | 92.65 s | 27.93 s | A question about the flight; the choices: 068; 090; 112. The answer: 068 | "You began on heading 090, and you turn right with 45 degrees of bank. Where do you begin to roll out? At 068? At 090? Or at 112?" "At 068. That is 22 degrees before 090. Half of the bank. And now, press Study, and fly your first steep turn." |
| 7 | END | 120.08 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "steepR", "ground": "practice", "play": [[0, "out-6"], [19.61, "level"]], "views": [{"t": 0, "mode": "over", "h": 960, "lean": 12, "c": [236, 350, 928], "sx": 0.14}], "ways": [{"t": 0, "live": true, "color": "#ff5e1a", "w": 7, "ground": false}], "size": 6, "cards": [{"type": "hud", "box": [1360, 150, 460], "t": 0.05, "fs": 60, "cols": 1, "items": ["hdg", "bank"], "hot": []}], "words": [{"t": [10.84, 19.61], "text": "Too late", "xy": [640, 130], "kind": "big hot", "fs": 88}], "duration": 19.96}
```

### Shot 2: RULE, demo `rxf`

```json
{"flat": "sky", "train": "Training only", "cards": [{"type": "rose", "box": [110, 90, 900], "t": 0.05, "fs": 32, "size": 870, "keys": [{"t": 0, "hdg": 300}, {"t": 10.978, "hdg": 338, "d": 1.6}], "rays": [{"t": [0.1, null], "brg": 0, "tone": "blue"}], "arcs": [{"t": [11.703, null], "a": 338, "b": 360, "r": 330}]}], "words": [{"t": [4.128, 16.65], "text": "Half of the bank", "xy": [1440, 240], "kind": "big hot", "fs": 78}, {"t": [5.503, 16.65], "text": "45° ÷ 2 = about 22°", "xy": [1440, 440], "kind": "big", "fs": 68}, {"t": [14.678, 16.65], "text": "Begin at 338", "xy": [1440, 640], "kind": "big", "fs": 78}], "marks": [{"type": "html", "t": [0, 16.65], "svg": "<g transform=\"translate(260 330) scale(0.9)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(1640 360) scale(1)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(140 720) scale(0.7)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(1790 690) scale(0.6)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><path d=\"M0 930Q320 850 700 915T1380 900T1920 905V1080H0Z\" fill=\"#A9D395\"/><path d=\"M0 985Q480 930 980 980T1920 965V1080H0Z\" fill=\"#7DB267\"/><g transform=\"translate(110 985) scale(0.8)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(190 992) scale(0.55)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(520 975) scale(0.5)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1450 985) scale(0.55)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1720 985) scale(0.9)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1830 990) scale(0.6)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g>"}], "duration": 17.0}
```

### Shot 3: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "steepR", "ground": "practice", "play": [[0, "out-2"], [2.284, "out"], [15.83, "level+3"]], "views": [{"t": 0, "mode": "chase", "d": 1.2, "sx": 0.18}], "cards": [{"type": "keysq", "box": [1030, 180, 810], "t": 0.05, "fs": 58, "rows": [{"k": "yoke", "t": 2.184, "text": "Wings level"}, {"k": "yoke", "t": 4.259, "text": "Let go of the pull"}, {"k": "power", "t": 5.884, "text": "Extra power out"}]}], "words": [{"t": [8.559, 15.83], "text": "Forget it, and you climb", "xy": [1435, 790], "kind": "big hot", "fs": 58}], "duration": 16.18}
```

### Shot 4: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "steepR", "ground": "practice", "play": [[0, "in-2.5"], [6.336, "in"], [10.986, "steady"], [21.336, "out"], [26.57, "level+3"]], "views": [{"t": 0, "mode": "chase", "d": 1.2}, {"t": 14.811, "mode": "seat", "sp": -5, "sy": 3}, {"t": 21.136, "mode": "chase", "d": 1.2}], "cards": [{"type": "hud", "box": [1390, 130, 430], "t": 0.05, "fs": 50, "cols": 1, "items": ["bank", "alt", "ias", "hdg"], "hot": []}], "words": [{"t": [9.086, 10.986], "text": "Pull, power", "xy": [640, 130], "kind": "big", "fs": 84}, {"t": [12.761, 14.911], "text": "Against the turn", "xy": [640, 130], "kind": "big", "fs": 84}, {"t": [21.236, 26.57], "text": "Roll out, let go, power back", "xy": [640, 130], "kind": "big hot", "fs": 68}], "duration": 26.92}
```

### Shot 5: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "steepBoth", "ground": "practice", "play": [[0, "in+4"], [16.49, "level2"]], "views": [{"t": 0, "mode": "over", "h": 1450, "lean": 18, "c": [0, 520, 928]}], "ways": [{"t": 0, "live": true, "color": "#ff5e1a", "w": 9, "ground": false}], "size": 9, "words": [{"t": [1.744, 5.344], "text": "One to the left, one to the right", "xy": [960, 960], "kind": "big", "fs": 72}, {"t": [6.419, 16.49], "text": "In Study, you fly it", "xy": [960, 960], "kind": "big hot", "fs": 84}], "duration": 16.84}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "steepR", "ground": "practice", "play": [[0, "steady+12"], [27.933, "out+3"]], "views": [{"t": 0, "mode": "quarter", "d": 1.25, "sx": 0.2, "drift": {"yaw": 2}}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 8.519, "text": "068"}, {"t": 10.244, "text": "090"}, {"t": 12.244, "text": "112"}], "pick": {"t": 16.623, "i": 0}}, {"type": "turn", "box": [1050, 830, 640], "t": [14.22, 16.423], "fs": 32, "a": 14.22, "b": 16.423, "text": "Your turn"}], "duration": 28.283}
```

