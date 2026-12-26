# mn-7-v1: Wet grass: do not stop

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-7-v1
- Module 7, video 1 of 5: Start here
- Title: Wet grass: do not stop
- Target length: 2:00
- Made: 1:56.833 (116.833 s), 265 words of narration as spoken (265 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- This runway is long enough. But it is not made of stone. It is grass, and it rained all night. The ground is soft. Your enemy today is not the distance. Your enemy is the wheel that sinks in.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs_
- If you stop here, the wheels go down into the mud. Then you give power, and nothing happens. You are stuck. So the first rule is: keep moving. From the firm ground to the takeoff, you never stop.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs_
- But what about your checks, the engine test and the flaps? You do all of that before, while you still stand on firm ground. When everything is ready, and the runway is free, you roll onto the grass, and you go.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs; Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area IV, Task C, Soft-Field Takeoff and Climb_
- Now look at the 3 wheels. The nose wheel is the small, weak one. If it digs in, the airplane stops at once, and it can fall on its nose. So pull the control wheel all the way back, already when you taxi. That takes weight off the nose wheel.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs; Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- Do you remember the short runway? There you stood still, held the brakes, and gave full power. Here you do the opposite. No stop, no brakes. Many students mix the two up on the test. So say it: short means stop and power. Soft means roll. Say it out loud, once more.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs; Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area IV, Task C, Soft-Field Takeoff and Climb_
- The runway is wet grass. Where do you test the engine? On the grass, in the middle of the runway? Or before, on firm ground?
- Before, on firm ground. On the grass, you do not stop anymore. Next: a cushion of air that helps you.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 17.62 s | 3D: the grass runway from above | "This runway is long enough. But it is not made of stone. It is grass, and it rained all night. The ground is soft. Your enemy today is not the distance. Your enemy is the wheel that sinks in." |
| 2 | RULE | 17.12 s | 17.00 s | 3D: the Cessna rolls on the grass | "If you stop here, the wheels go down into the mud. Then you give power, and nothing happens. You are stuck. So the first rule is: keep moving. From the firm ground to the takeoff, you never stop." |
| 3 | LIST | 33.62 s | 17.20 s | Three lines: engine test, flaps, runway free | "But what about your checks, the engine test and the flaps? You do all of that before, while you still stand on firm ground. When everything is ready, and the runway is free, you roll onto the grass, and you go." |
| 4 | TEACH | 50.32 s | 21.00 s | 3D from the side: the nose wheel on the grass | "Now look at the 3 wheels. The nose wheel is the small, weak one. If it digs in, the airplane stops at once, and it can fall on its nose. So pull the control wheel all the way back, already when you taxi. That takes weight off the nose wheel." |
| 5 | CUES | 70.82 s | 22.72 s | Two boxes: short runway, soft runway | "Do you remember the short runway? There you stood still, held the brakes, and gave full power. Here you do the opposite. No stop, no brakes. Many students mix the two up on the test. So say it: short means stop and power. Soft means roll. Say it out loud, once more." |
| 6 | LIST | 93.04 s | 22.04 s | A question about the flight; the choices: On the grass runway; Before, on firm ground. The answer: Before, on firm ground | "The runway is wet grass. Where do you test the engine? On the grass, in the middle of the runway? Or before, on firm ground?" "Before, on firm ground. On the grass, you do not stop anymore. Next: a cushion of air that helps you." |
| 7 | END | 114.58 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "softOff", "ground": "soft", "play": [[0, 2]], "views": [{"t": 0, "mode": "free", "p": [-190, -210, 95], "look": [10, 230, 0], "fov": 50}], "words": [{"t": [5.568, 10.468], "text": "Wet grass: soft ground", "xy": [960, 130], "kind": "big", "fs": 80}, {"t": [14.593, 17.62], "text": "The wheels sink in", "xy": [960, 130], "kind": "big hot", "fs": 84}], "duration": 17.97}
```

### Shot 2: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "softOff", "ground": "soft", "play": [[0, 1], [17.0, 8]], "views": [{"t": 0, "mode": "quarter", "d": 1.15}], "words": [{"t": [1.42, 9.219], "text": "If you stop, you are stuck", "xy": [960, 130], "kind": "big", "fs": 80}, {"t": [11.069, 17.0], "text": "Keep moving", "xy": [960, 130], "kind": "big hot", "fs": 96}], "duration": 17.35}
```

### Shot 3: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "softOff", "ground": "soft", "play": [[0, 0.5]], "views": [{"t": 0, "mode": "front", "d": 1.15, "sx": 0.18}], "cards": [{"type": "checks", "box": [1070, 190, 780], "t": 1.993, "fs": 60, "items": [{"t": 2.593, "name": "Engine test", "ok": true, "vt": 2.593}, {"t": 3.868, "name": "Flaps: 10 degrees", "ok": true, "vt": 3.868}, {"t": 11.393, "name": "Runway free", "ok": true, "vt": 11.393}]}], "words": [{"t": [8.018, 17.2], "text": "All on firm ground", "xy": [1460, 825], "kind": "big hot", "fs": 62}], "duration": 17.55}
```

### Shot 4: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "softOff", "ground": "soft", "play": [[0, 1], [21.0, 6]], "views": [{"t": 0, "mode": "side", "d": 0.95, "sx": 0.14}], "cards": [{"type": "keysq", "box": [1060, 220, 790], "t": 0.05, "fs": 64, "rows": [{"k": "yoke", "t": 12.453, "text": "All the way back"}]}], "words": [{"t": [3.378, 12.553], "text": "The weak one", "p": "nose", "dy": 150}, {"t": [17.253, 21.0], "text": "A light nose wheel", "xy": [1450, 560], "kind": "big hot", "fs": 66}], "duration": 21.35}
```

### Shot 5: CUES, demo `rxf`

```json
{"flat": "sky", "train": "Training only", "marks": [{"type": "html", "t": [0, 22.72], "svg": "<g transform=\"translate(260 330) scale(0.9)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(1640 360) scale(1)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(140 720) scale(0.7)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(1790 690) scale(0.6)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><path d=\"M0 930Q320 850 700 915T1380 900T1920 905V1080H0Z\" fill=\"#A9D395\"/><path d=\"M0 985Q480 930 980 980T1920 965V1080H0Z\" fill=\"#7DB267\"/><g transform=\"translate(110 985) scale(0.8)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(190 992) scale(0.55)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(520 975) scale(0.5)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1450 985) scale(0.55)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1720 985) scale(0.9)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1830 990) scale(0.6)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g>"}, {"type": "html", "t": [0.05, 22.72], "svg": "<rect x=\"150\" y=\"250\" width=\"770\" height=\"560\" rx=\"24\" fill=\"#fff\"/><rect x=\"1000\" y=\"250\" width=\"770\" height=\"560\" rx=\"24\" fill=\"#fff\"/><rect x=\"150\" y=\"250\" width=\"770\" height=\"150\" rx=\"24\" fill=\"#59636B\"/><rect x=\"1000\" y=\"250\" width=\"770\" height=\"150\" rx=\"24\" fill=\"#4E8A3C\"/>"}], "words": [{"t": [0.1, 22.72], "text": "Short runway", "xy": [535, 325], "kind": "plain", "fs": 62, "color": "#fff"}, {"t": [0.1, 22.72], "text": "Soft runway", "xy": [1385, 325], "kind": "plain", "fs": 62, "color": "#fff"}, {"t": [4.618, 22.72], "text": "Hold the brakes", "xy": [535, 500], "kind": "big", "fs": 58}, {"t": [5.493, 22.72], "text": "Full power, then go", "xy": [535, 650], "kind": "big", "fs": 58}, {"t": [9.168, 22.72], "text": "Do not stop", "xy": [1385, 500], "kind": "big hot", "fs": 58}, {"t": [10.093, 22.72], "text": "No brakes", "xy": [1385, 650], "kind": "big hot", "fs": 58}], "duration": 23.07}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "softOff", "ground": "soft", "play": [[0, 1], [22.035, 9]], "views": [{"t": 0, "mode": "rear", "d": 1.2, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 5.343, "text": "On the grass runway"}, {"t": 7.893, "text": "Before, on firm ground"}], "pick": {"t": 13.135, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [10.48, 12.935], "fs": 32, "a": 10.48, "b": 12.935, "text": "Your turn"}], "duration": 22.385}
```

