# as-15-v3: How high, and how far you must see

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: as-15-v3
- Module 15, video 3 of 5: Step by step
- Title: How high, and how far you must see
- Target length: 2:00
- Made: 2:00.014 (120.014 s), 282 words of narration as spoken (251 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The land, the town and the flights are fictional training places. The biplane is our own model, not a real type. The figures are flown for the picture; this video does not teach how to fly them.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- In a loop, you go up, and at the top you are slow. Then the nose points straight at the ground, and you come down, fast. If there is not enough air under you now, nobody can help you. So the FAA has built a floor, in the sky.  
  _Source: 14 CFR Part 91 (eCFR, read Dec 26, 2026), 91.303 Aerobatic flight_
- The floor is 1,500 feet above the ground. And you must stay above it all the time. Not only when you begin. The lowest point of your loop counts.  
  _Source: 14 CFR Part 91 (eCFR, read Dec 26, 2026), 91.303 Aerobatic flight_
- But your altimeter does not know the ground. It counts from the sea. So you must do a little sum. The ground here is 1,700 feet above the sea. Add 1,500. That makes 3,200. Your altimeter may never show less.  
  _Source: 14 CFR Part 91 (eCFR, read Dec 26, 2026), 91.303 Aerobatic flight_
- This is only the least that the rule wants. A good pilot begins much higher. You begin your loop at 5,000 feet? Then there are 1,800 feet of free air above the floor. If something goes wrong, you still have time.  
  _Source: 14 CFR Part 91 (eCFR, read Dec 26, 2026), 91.303 Aerobatic flight_
- One number is left. You must see at least 3 miles. Statute miles. Because in gray air, you lose the horizon, and then you do not know where up is. And before every figure, look around: turn a little to the left, and to the right. Is the air empty? Go.  
  _Source: 14 CFR Part 91 (eCFR, read Dec 26, 2026), 91.303 Aerobatic flight; Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 23, 2026), 4-4-15, Use of Visual Clearing Procedures and Scanning Techniques_
- The ground is 1,900 feet above the sea. Your altimeter shows 3,000. May you fly a loop here? Yes, 3,000 is enough? Or no?
- No. 1,900 and 1,500 make 3,400. You are 400 feet too low. Next: who needs a parachute?  
  _Source: 14 CFR Part 91 (eCFR, read Dec 26, 2026), 91.303 Aerobatic flight_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and models (no AI footage). The biplane, the people and the parachutes are drawn larger than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 18.50 s | 3D: the biplane loops above a see-through orange floor | "In a loop, you go up, and at the top you are slow. Then the nose points straight at the ground, and you come down, fast. If there is not enough air under you now, nobody can help you. So the FAA has built a floor, in the sky." |
| 2 | RULE | 18.00 s | 13.44 s | 3D from the side: the ground, the floor with its post, and the loop above it | "The floor is 1,500 feet above the ground. And you must stay above it all the time. Not only when you begin. The lowest point of your loop counts." |
| 3 | LIST | 30.93 s | 21.10 s | A drawing: the sea, the ground at 1,700 feet, the floor 1,500 feet above it | "But your altimeter does not know the ground. It counts from the sea. So you must do a little sum. The ground here is 1,700 feet above the sea. Add 1,500. That makes 3,200. Your altimeter may never show less." |
| 4 | TEACH | 51.53 s | 19.74 s | 3D: the biplane loops far above the orange floor | "This is only the least that the rule wants. A good pilot begins much higher. You begin your loop at 5,000 feet? Then there are 1,800 feet of free air above the floor. If something goes wrong, you still have time." |
| 5 | RULE | 70.77 s | 21.14 s | 3D: the biplane turns; the far land is lost in haze, then the air is clear | "One number is left. You must see at least 3 miles. Statute miles. Because in gray air, you lose the horizon, and then you do not know where up is. And before every figure, look around: turn a little to the left, and to the right. Is the air empty? Go." |
| 6 | LIST | 91.41 s | 26.86 s | A question about the flight; the choices: Yes, 3,000 is enough; No, too low. The answer: No, too low | "The ground is 1,900 feet above the sea. Your altimeter shows 3,000. May you fly a loop here? Yes, 3,000 is enough? Or no?" "No. 1,900 and 1,500 make 3,400. You are 400 feet too low. Next: who needs a parachute?" |
| 7 | END | 117.76 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"x": 0, "y": 0, "up": 300, "hdg": 0, "ias": 100}, "poses": [{"t": 0, "x": 0, "y": 0, "up": 300, "hdg": 0, "ias": 100}], "ground": "practice", "views": [{"t": 0, "mode": "free", "p": [40, -560, 560], "look": [10, 0, 545], "fov": 44}], "acts": [{"id": "bi", "fly": "loop", "p": [0, 0, 500], "hdg": 90, "t0": 2.6, "T": 11.5, "r": 95, "size": 3.8}, {"id": "fl", "disc": 457, "p": [0, 0], "r": 250, "t": 15.235}], "you": false, "words": [{"t": [15.335, 18.497], "text": "A floor", "xy": [960, 130], "kind": "big hot", "fs": 92}], "duration": 18.847}
```

### Shot 2: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"x": 0, "y": 0, "up": 300, "hdg": 0, "ias": 100}, "poses": [{"t": 0, "x": 0, "y": 0, "up": 300, "hdg": 0, "ias": 100}], "ground": "practice", "views": [{"t": 0, "mode": "free", "p": [90, -1000, 330], "look": [30, 0, 330], "fov": 42}], "acts": [{"id": "bi", "fly": "loop", "p": [0, 0, 505], "hdg": 90, "t0": 5, "T": 12, "r": 90, "size": 5}, {"id": "fl", "disc": 457, "p": [0, 0], "r": 250}], "you": false, "words": [{"t": [1.875, 13.437], "text": "1,500 ft above the ground", "xy": [1420, 700], "kind": "big hot", "fs": 58}, {"t": [9.9, 13.437], "text": "The lowest point counts", "xy": [960, 955], "kind": "big", "fs": 80}], "duration": 13.787}
```

### Shot 3: LIST, demo `rxf`

```json
{"flat": "sky", "train": "Training only", "marks": [{"type": "html", "t": [0.05, 21.097], "svg": "<rect y=\"930\" width=\"620\" height=\"150\" fill=\"#4C9BD1\"/><path d=\"M0 930H620C760 930 820 700 960 690H1920V1080H0Z\" fill=\"#8FB26B\"/><rect y=\"930\" width=\"620\" height=\"150\" fill=\"#4C9BD1\"/>"}, {"type": "html", "t": [8.109, 21.097], "svg": "<path d=\"M620 930H1240\" stroke=\"#fff\" stroke-width=\"6\" stroke-dasharray=\"20 14\"/><path d=\"M1160 930V712\" stroke=\"#fff\" stroke-width=\"12\"/><path d=\"M1136 730L1160 696L1184 730\" fill=\"none\" stroke=\"#fff\" stroke-width=\"12\"/>"}, {"type": "html", "t": [12.834, 21.097], "svg": "<path d=\"M860 440H1920\" stroke=\"#D9480F\" stroke-width=\"10\"/><rect x=\"860\" y=\"200\" width=\"1060\" height=\"240\" fill=\"#FF7A2E\" fill-opacity=\".14\"/><path d=\"M1160 686V462\" stroke=\"#D9480F\" stroke-width=\"12\"/><path d=\"M1136 480L1160 446L1184 480\" fill=\"none\" stroke=\"#D9480F\" stroke-width=\"12\"/>"}, {"type": "html", "t": [14.984, 21.097], "svg": "<g transform=\"translate(1560 330) rotate(0) scale(0.8)\"><path d=\"M-204 -14L-232 -106H-190L-132 -32Z\" fill=\"#fff\" stroke=\"#16202B\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-222 -74L-232 -106H-190L-167 -74Z\" fill=\"#FF5E1A\" stroke=\"#16202B\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M150 22L156 58\" stroke=\"#1D5FA8\" stroke-width=\"12\" stroke-linecap=\"round\"/><circle cx=\"159\" cy=\"68\" r=\"12\" fill=\"#16202B\"/><path d=\"M133.5 60q6.0 -15 27.0 -12.0q19.5 3.0 19.5 13.5q-3.0 9.0 -22.5 9.0h-12.0q-12.0 0 -12.0 -10.5z\" fill=\"#1D5FA8\" stroke=\"#16202B\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M12 30L-2 62\" stroke=\"#1D5FA8\" stroke-width=\"12\" stroke-linecap=\"round\"/><circle cx=\"1\" cy=\"72\" r=\"15\" fill=\"#16202B\"/><path d=\"M-29.0 64q7.2 -18 32.4 -14.4q23.400000000000002 3.6 23.400000000000002 16.2q-3.6 10.799999999999999 -27.0 10.799999999999999h-14.4q-14.4 0 -14.4 -12.6z\" fill=\"#1D5FA8\" stroke=\"#16202B\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-212 -18C-130 -34 -76 -44 -46 -54L-16 -86H54C74 -76 88 -56 98 -42L170 -32C192 -26 196 12 170 22L84 36H-30C-110 26 -172 8 -212 0Z\" fill=\"#fff\" stroke=\"#16202B\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-206 0C-110 26 -60 30 -30 34H84L170 20C178 16 184 10 186 2C80 12 -80 12 -206 0Z\" fill=\"#1D5FA8\"/><path d=\"M-8 -76L-34 -46H16V-76ZM28 -76V-46H86C78 -60 68 -74 54 -76Z\" fill=\"#33526B\" stroke=\"#16202B\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M66 -88L34 18\" stroke=\"#16202B\" stroke-width=\"13\" stroke-linecap=\"round\"/><path d=\"M66 -88L34 18\" stroke=\"#fff\" stroke-width=\"5\" stroke-linecap=\"round\"/><rect x=\"-46\" y=\"-104\" width=\"140\" height=\"18\" rx=\"9\" fill=\"#fff\" stroke=\"#16202B\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"-244\" y=\"-26\" width=\"74\" height=\"13\" rx=\"6.5\" fill=\"#FF5E1A\" stroke=\"#16202B\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M186 -26Q212 -8 186 10Z\" fill=\"#FF5E1A\" stroke=\"#16202B\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"198\" cy=\"-8\" rx=\"9\" ry=\"84\" fill=\"#16202B\" fill-opacity=\".16\"/></g>"}], "words": [{"t": [9.434, 21.097], "text": "1,700 ft", "xy": [1370, 830], "kind": "big", "fs": 62}, {"t": [12.834, 21.097], "text": "+ 1,500 ft", "xy": [1390, 560], "kind": "big hot", "fs": 62}, {"t": [14.984, 21.097], "text": "Never below 3,200 ft", "xy": [460, 440], "kind": "big hot", "fs": 68}], "duration": 21.447}
```

### Shot 4: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"x": 0, "y": 0, "up": 300, "hdg": 0, "ias": 100}, "poses": [{"t": 0, "x": 0, "y": 0, "up": 300, "hdg": 0, "ias": 100}], "ground": "practice", "views": [{"t": 0, "mode": "free", "p": [120, -1650, 700], "look": [40, 0, 640], "fov": 42}], "acts": [{"id": "bi", "fly": "loop", "p": [0, 0, 1005], "hdg": 90, "t0": 5.5, "T": 12, "r": 90, "size": 6}, {"id": "fl", "disc": 457, "p": [0, 0], "r": 330}], "you": false, "words": [{"t": [4.272, 7.172], "text": "Begin much higher", "xy": [960, 130], "kind": "big hot", "fs": 84}, {"t": [11.322, 19.737], "text": "1,800 ft of free air", "xy": [1430, 560], "kind": "big", "fs": 60}], "duration": 20.087}
```

### Shot 5: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"x": 0, "y": 0, "up": 300, "hdg": 0, "ias": 100}, "poses": [{"t": 0, "x": 0, "y": 0, "up": 300, "hdg": 0, "ias": 100}], "ground": "practice", "views": [{"t": 0, "mode": "free", "p": [-40, -190, 345], "look": [20, 20, 215], "fov": 48}, {"t": 12.054, "mode": "free", "p": [-40, -260, 250], "look": [20, 0, 222], "fov": 48}], "acts": [{"id": "bi", "fly": "bank", "p": [30, 40, 230], "hdg": 60, "t0": 0, "r": 100, "v": 24, "bank": 42, "size": 3.4, "smoke": false}], "you": false, "fog": [[0, 0.42], [12.054, 0, 0.01]], "words": [{"t": [2.954, 6.704], "text": "3 statute miles", "xy": [960, 130], "kind": "big hot", "fs": 88}, {"t": [12.104, 21.137], "text": "First look: left and right", "xy": [960, 130], "kind": "big", "fs": 80}], "duration": 21.487}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"x": 0, "y": 0, "up": 472.4, "hdg": 0, "ias": 100}, "poses": [{"t": 0, "x": 0, "y": 0, "up": 472.4, "hdg": 0, "ias": 100}], "ground": "practice", "views": [{"t": 0, "mode": "free", "p": [20, -170, 232], "look": [34, 0, 200], "fov": 48}], "acts": [{"id": "bi", "fly": "level", "p": [-34, 0, 214], "hdg": 90, "t0": 9, "v": 2.4, "size": 3}], "you": false, "cards": [{"type": "gauge", "box": [240, 470, 520], "t": 0.05, "fs": 32, "k": "alt"}, {"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 9.275, "text": "Yes, 3,000 is enough"}, {"t": 11.75, "text": "No, too low"}], "pick": {"t": 15.237, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [12.776, 15.037], "fs": 32, "a": 12.776, "b": 15.037, "text": "Your turn"}], "duration": 27.209}
```

