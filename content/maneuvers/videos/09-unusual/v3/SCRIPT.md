# mn-9-v3: Nose high: power, nose, wings

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-9-v3
- Module 9, video 3 of 5: Step by step
- Title: Nose high: power, nose, wings
- Target length: 2:00
- Made: 1:56.605 (116.605 s), 244 words of narration as spoken (243 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.9 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- The airspeed falls: 60, 50, 45. The nose points into the sky, and the right wing is low. If you do nothing, the wing stalls in a few seconds, and one side falls down. So everything you do now has one goal: speed.  
  _Source: Instrument Flying Handbook, FAA-H-8083-15B, chapter 7, Airplane Basic Flight Maneuvers (by the instruments; unusual attitudes)_
- One: full power. The engine pulls you forward. Two, almost at the same moment: push the nose down, to the horizon or a little below it. Now the wing gets good air again. These two steps save you.  
  _Source: Instrument Flying Handbook, FAA-H-8083-15B, chapter 7, Airplane Basic Flight Maneuvers (by the instruments; unusual attitudes)_
- Three: level the wings, with the ball in the middle. Why only now? A wing that is low is not nice, but it does not stop you from flying. Too little speed does. So the speed comes first, and the wings can wait for a second.  
  _Source: Instrument Flying Handbook, FAA-H-8083-15B, chapter 7, Airplane Basic Flight Maneuvers (by the instruments; unusual attitudes)_
- And now look at your airspeed. 60, 70, 80. The airplane flies again. Do not hurry. Let it get faster, and then raise the nose softly, back to your altitude and your heading. Then take some power off.  
  _Source: Instrument Flying Handbook, FAA-H-8083-15B, chapter 7, Airplane Basic Flight Maneuvers (by the instruments; unusual attitudes)_
- Once more, from the beginning, with all the instruments. Slow, nose high. Power! Nose down! Wings level. And back. It took 9 seconds. The words are easy to remember: power, nose, wings.  
  _Source: Instrument Flying Handbook, FAA-H-8083-15B, chapter 7, Airplane Basic Flight Maneuvers (by the instruments; unusual attitudes)_
- The nose is high, one wing is low, and the airspeed falls. What do you do first? Level the wings? Or full power, and the nose down?
- Full power, and the nose down. The wings come after that. Next: the other one, with the nose low.  
  _Source: Instrument Flying Handbook, FAA-H-8083-15B, chapter 7, Airplane Basic Flight Maneuvers (by the instruments; unusual attitudes)_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 20.92 s | 3D: nose high in the cloud, the airspeed falls | "The airspeed falls: 60, 50, 45. The nose points into the sky, and the right wing is low. If you do nothing, the wing stalls in a few seconds, and one side falls down. So everything you do now has one goal: speed." |
| 2 | RULE | 20.42 s | 18.18 s | 3D: full power, the nose goes down | "One: full power. The engine pulls you forward. Two, almost at the same moment: push the nose down, to the horizon or a little below it. Now the wing gets good air again. These two steps save you." |
| 3 | TEACH | 38.10 s | 18.58 s | 3D: the wings come level | "Three: level the wings, with the ball in the middle. Why only now? A wing that is low is not nice, but it does not stop you from flying. Too little speed does. So the speed comes first, and the wings can wait for a second." |
| 4 | TEACH | 56.18 s | 19.54 s | 3D: level flight, the speed grows | "And now look at your airspeed. 60, 70, 80. The airplane flies again. Do not hurry. Let it get faster, and then raise the nose softly, back to your altitude and your heading. Then take some power off." |
| 5 | LIST | 75.22 s | 17.70 s | The panel during the whole recovery | "Once more, from the beginning, with all the instruments. Slow, nose high. Power! Nose down! Wings level. And back. It took 9 seconds. The words are easy to remember: power, nose, wings." |
| 6 | LIST | 92.42 s | 22.43 s | A question about the flight; the choices: Level the wings; Full power, nose down. The answer: Full power, nose down | "The nose is high, one wing is low, and the airspeed falls. What do you do first? Level the wings? Or full power, and the nose down?" "Full power, and the nose down. The wings come after that. Next: the other one, with the nose low." |
| 7 | END | 114.36 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "noseHigh", "ground": "practice", "play": [[0, 5.4], [20.92, "power-.1"]], "views": [{"t": 0, "mode": "quarter", "d": 1.3, "sx": 0.15}], "fog": 1, "cards": [{"type": "hud", "box": [1370, 400, 470], "t": 0.05, "fs": 60, "cols": 1, "items": ["pitch", "bank"], "hot": []}], "words": [{"t": [2.82, 3.8], "text": "60 knots", "xy": [1605, 290], "kind": "big", "fs": 84}, {"t": [3.8, 4.24], "text": "50 knots", "xy": [1605, 290], "kind": "big", "fs": 84}, {"t": [4.24, 20.92], "text": "45 knots", "xy": [1605, 290], "kind": "big hot", "fs": 84}, {"t": [18.7, 20.92], "text": "You need speed", "xy": [640, 130], "kind": "big hot", "fs": 84}], "duration": 21.27}
```

### Shot 2: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "noseHigh", "ground": "practice", "play": [[0, "power-.6"], [1.52, "power"], [7.971, "nose+.1"], [12.471, "nose+1.2"], [18.18, "nose+3.4"]], "views": [{"t": 0, "mode": "quarter", "d": 1.3, "sx": 0.18}], "fog": 1, "cards": [{"type": "letters", "box": [1060, 240, 800], "t": 0.05, "fs": 72, "rows": [{"k": "1", "name": "Full power", "t": 1.746}, {"k": "2", "name": "Nose down", "t": 7.871}]}], "duration": 18.53}
```

### Shot 3: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "noseHigh", "ground": "practice", "play": [[0, "wings-.3"], [18.58, "wings+5"]], "views": [{"t": 0, "mode": "chase", "d": 1.3, "sx": 0.18}], "fog": 1, "cards": [{"type": "letters", "box": [1060, 240, 800], "t": 0.05, "fs": 72, "rows": [{"k": "1", "name": "Full power", "t": 0}, {"k": "2", "name": "Nose down", "t": 0}, {"k": "3", "name": "Wings level", "t": 1.814}]}], "words": [{"t": [13.164, 18.58], "text": "Speed first", "xy": [1460, 760], "kind": "big hot", "fs": 72}], "duration": 18.93}
```

### Shot 4: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "noseHigh", "ground": "practice", "play": [[0, 13.2], [3.3, 14.0], [4.32, 15.8], [4.94, 20.4], [19.54, "back+12"]], "views": [{"t": 0, "mode": "side", "d": 1.35, "sx": 0.15}], "fog": 1, "cards": [{"type": "hud", "box": [1370, 200, 470], "t": 0.05, "fs": 64, "cols": 1, "items": ["ias", "alt"], "hot": [{"t": [3.3, null], "k": "ias"}]}], "words": [{"t": [7.64, 19.54], "text": "Softly back", "xy": [640, 130], "kind": "big", "fs": 80}], "duration": 19.89}
```

### Shot 5: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "noseHigh", "ground": "practice", "play": [[0, 5.5], [6.54, "power"], [8.29, "wings+.5"], [17.7, "back+4"]], "views": [{"t": 0, "mode": "chase", "d": 1.3, "sx": 0.2}], "fog": 1, "cards": [{"type": "panel", "box": [1010, 190, 850], "t": 0.05, "fs": 32, "mark": [{"t": [0.2, 6.54], "k": ["asi"]}, {"t": [7.265, 9.24], "k": ["ai"]}], "only": [], "fail": []}], "words": [{"t": [6.44, 7.265], "text": "Power!", "xy": [500, 130], "kind": "big", "fs": 84}, {"t": [7.165, 8.29], "text": "Nose!", "xy": [500, 130], "kind": "big", "fs": 84}, {"t": [8.19, 12.265], "text": "Wings!", "xy": [500, 130], "kind": "big", "fs": 84}, {"t": [14.365, 17.7], "text": "Power, nose, wings", "xy": [500, 130], "kind": "big hot", "fs": 60}], "duration": 18.05}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "noseHigh", "ground": "practice", "play": [[0, 4.5], [11.3, "power-.2"], [22.435, "wings+2"]], "views": [{"t": 0, "mode": "quarter", "d": 1.35, "sx": 0.2}], "fog": 1, "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 7.266, "text": "Level the wings"}, {"t": 8.616, "text": "Full power, nose down"}], "pick": {"t": 14.055, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [11.4, 13.855], "fs": 32, "a": 11.4, "b": 13.855, "text": "Your turn"}], "duration": 22.785}
```

