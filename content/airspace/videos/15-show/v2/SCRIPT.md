# as-15-v2: Four places where it is never allowed

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: as-15-v2
- Module 15, video 2 of 5: The map
- Title: Four places where it is never allowed
- Target length: 2:00
- Made: 2:00.000 (120.0 s), 278 words of narration as spoken (278 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The land, the town and the flights are fictional training places. The biplane is our own model, not a real type. The figures are flown for the picture; this video does not teach how to fly them.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- You have the right airplane, and you have learned it. Where may you fly your loop? There are four places where it is never allowed. And behind all of them is the same thought: somebody else. People on the ground, or other airplanes.  
  _Source: 14 CFR Part 91 (eCFR, read Dec 26, 2026), 91.303 Aerobatic flight_
- Place one: above a town. The rule says: a congested area. That means houses, streets and people, close together. It can be a big city. But the rule also names a settlement, and that can be small. So go where there are only fields.  
  _Source: 14 CFR Part 91 (eCFR, read Dec 26, 2026), 91.303 Aerobatic flight_
- Place two: above people in the open. A football game, a market, a concert in a park. And there is no height in this rule. If they are under you, you may not do it. Not low, and not a mile up.  
  _Source: 14 CFR Part 91 (eCFR, read Dec 26, 2026), 91.303 Aerobatic flight_
- Place three: at an airport, where the airspace B, C, D or E begins at the ground. Think of a can around the airport. And here is the trap. You are high above the lid of the can. Is it allowed now? No. The rule looks at the edge on the map, not at the lid.  
  _Source: 14 CFR Part 91 (eCFR, read Dec 26, 2026), 91.303 Aerobatic flight_
- And place four: near an airway. This is a road in the sky. Many airplanes fly on it. On your chart, it is a blue line. From its middle, stay more than 4 nautical miles away, on both sides. So wide is the airway itself.  
  _Source: 14 CFR Part 91 (eCFR, read Dec 26, 2026), 91.303 Aerobatic flight; Instrument Flying Handbook, FAA-H-8083-15B, chapter 1, Victor airways (4 NM to each side of the centerline)_
- Under you are only fields. The middle of an airway is 3 nautical miles away. May you fly a loop here? Yes, there are no people? Or no?
- No. You are too near to the airway. It must be more than 4. Next: how high you must be.  
  _Source: 14 CFR Part 91 (eCFR, read Dec 26, 2026), 91.303 Aerobatic flight_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and models (no AI footage). The biplane, the people and the parachutes are drawn larger than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 18.73 s | 3D: the biplane rolls over the fields; a town lies in the distance | "You have the right airplane, and you have learned it. Where may you fly your loop? There are four places where it is never allowed. And behind all of them is the same thought: somebody else. People on the ground, or other airplanes." |
| 2 | LIST | 18.23 s | 20.98 s | 3D: a town in the fields with a red ring around it | "Place one: above a town. The rule says: a congested area. That means houses, streets and people, close together. It can be a big city. But the rule also names a settlement, and that can be small. So go where there are only fields." |
| 3 | LIST | 38.71 s | 16.79 s | 3D: many people and tents in a field, a red ring around them; the camera looks from above | "Place two: above people in the open. A football game, a market, a concert in a park. And there is no height in this rule. If they are under you, you may not do it. Not low, and not a mile up." |
| 4 | LIST | 54.99 s | 21.62 s | 3D: a blue can of airspace around the airport; an airplane high above it, inside its edge | "Place three: at an airport, where the airspace B, C, D or E begins at the ground. Think of a can around the airport. And here is the trap. You are high above the lid of the can. Is it allowed now? No. The rule looks at the edge on the map, not at the lid." |
| 5 | LIST | 76.12 s | 20.55 s | A drawing from above: the blue line of an airway, 4 nautical miles to both sides | "And place four: near an airway. This is a road in the sky. Many airplanes fly on it. On your chart, it is a blue line. From its middle, stay more than 4 nautical miles away, on both sides. So wide is the airway itself." |
| 6 | LIST | 96.17 s | 22.07 s | A question about the flight; the choices: Yes, there are no people; No. The answer: No | "Under you are only fields. The middle of an airway is 3 nautical miles away. May you fly a loop here? Yes, there are no people? Or no?" "No. You are too near to the airway. It must be more than 4. Next: how high you must be." |
| 7 | END | 117.73 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"x": 0, "y": 0, "up": 300, "hdg": 0, "ias": 100}, "poses": [{"t": 0, "x": 0, "y": 0, "up": 300, "hdg": 0, "ias": 100}], "ground": "practice", "views": [{"t": 0, "mode": "free", "p": [-30, -170, 236], "look": [20, 0, 205], "fov": 48}], "acts": [{"id": "bi", "fly": "roll", "p": [0, 0, 210], "hdg": 90, "t0": 7, "T": 6, "v": 14, "size": 3}, {"id": "town", "crowd": "town", "p": [240, 520], "r": 150, "color": "#7D8990"}], "you": false, "words": [{"t": [6.85, 9.775], "text": "4 places: never", "xy": [960, 130], "kind": "big hot", "fs": 88}, {"t": [12.8, 18.725], "text": "Because of somebody else", "xy": [960, 130], "kind": "big", "fs": 76}], "duration": 19.075}
```

### Shot 2: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"x": 0, "y": 0, "up": 300, "hdg": 0, "ias": 100}, "poses": [{"t": 0, "x": 0, "y": 0, "up": 300, "hdg": 0, "ias": 100}], "ground": "practice", "views": [{"t": 0, "mode": "free", "p": [-40, -430, 250], "look": [20, 0, 10], "fov": 46}], "acts": [{"id": "town", "crowd": "town", "p": [0, 0], "r": 170, "n": 90}], "you": false, "words": [{"t": [2.037, 11.187], "text": "1: above houses", "xy": [960, 130], "kind": "big hot", "fs": 88}, {"t": [17.462, 20.985], "text": "Go where there are only fields", "xy": [960, 130], "kind": "big", "fs": 76}], "duration": 21.335}
```

### Shot 3: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"x": 0, "y": 0, "up": 300, "hdg": 0, "ias": 100}, "poses": [{"t": 0, "x": 0, "y": 0, "up": 300, "hdg": 0, "ias": 100}], "ground": "practice", "views": [{"t": 0, "mode": "free", "p": [-26, -150, 92], "look": [4, 0, 2], "fov": 46}], "acts": [{"id": "fair", "crowd": "fair", "p": [0, 0], "r": 62, "n": 420, "size": 2.4}], "you": false, "words": [{"t": [2.112, 8.212], "text": "2: above people in the open", "xy": [960, 130], "kind": "big hot", "fs": 84}, {"t": [8.112, 16.785], "text": "At any height", "xy": [960, 130], "kind": "big", "fs": 84}], "duration": 17.135}
```

### Shot 4: LIST, demo `rxf`

```json
{"world": "region", "cam": {"p": [-9.6, -14.2, 6300], "t": [0.2, 0, 3250], "hfov": 56}, "air": [{"id": "d-xyz", "t": 7.812, "grow": 1.4}], "planes": {"you": {"k": 1.4, "keys": [{"t": 0, "p": [-2.6, -1.4, 4900], "hdg": 80}, {"t": 24, "p": [1.6, -0.8, 4900], "hdg": 80}], "drop": true, "t": [11.762, null]}}, "words": [{"t": [2.137, 10.337], "text": "3: B, C, D or E from the ground up", "xy": [960, 130], "kind": "big hot", "fs": 72}, {"t": [16.187, 21.625], "text": "Also not above the lid", "xy": [960, 130], "kind": "big", "fs": 80}], "duration": 21.975}
```

### Shot 5: LIST, demo `rxf`

```json
{"flat": "sky", "train": "Training only", "marks": [{"type": "html", "t": [0.05, 20.545], "svg": "<rect x=\"0\" y=\"0\" width=\"1920\" height=\"1080\" fill=\"#CFE0B5\"/><path d=\"M0 120L520 0H0ZM700 1080L1100 760L1500 1080ZM1400 0L1920 240V0Z\" fill=\"#BFD6A0\"/>"}, {"type": "html", "t": [11.35, 20.545], "svg": "<rect x=\"0\" y=\"260\" width=\"1920\" height=\"600\" fill=\"#1D5FA8\" fill-opacity=\".2\"/><path d=\"M0 260H1920M0 860H1920\" stroke=\"#1D5FA8\" stroke-width=\"6\" stroke-dasharray=\"26 18\"/><g stroke=\"#14181B\" stroke-width=\"8\" fill=\"none\"><path d=\"M1560 552V272M1540 300L1560 270L1580 300\"/><path d=\"M1560 568V848M1540 820L1560 850L1580 820\"/></g>"}, {"type": "html", "t": [9.6, 20.545], "svg": "<path d=\"M0 560H1920\" stroke=\"#1D5FA8\" stroke-width=\"12\"/><g transform=\"translate(330 560)\"><rect x=\"-74\" y=\"-34\" width=\"148\" height=\"68\" rx=\"12\" fill=\"#fff\" stroke=\"#1D5FA8\" stroke-width=\"6\"/><text y=\"17\" text-anchor=\"middle\" font-family=\"Archivo\" font-weight=\"800\" font-size=\"46\" fill=\"#1D5FA8\">V90</text></g>"}, {"type": "sprite", "t": [5.725, null], "svg": "<g transform=\"scale(0.95)\"><path d=\"M0-52c6 0 9 8 9 22v10l58 18v13L9 4v26l18 13v9L0 45l-27 7v-9l18-13V4l-58 7V-2L-9-20v-10c0-14 3-22 9-22z\" fill=\"#fff\" stroke=\"#fff\" stroke-width=\"14\" stroke-linejoin=\"round\"/><path d=\"M0-52c6 0 9 8 9 22v10l58 18v13L9 4v26l18 13v9L0 45l-27 7v-9l18-13V4l-58 7V-2L-9-20v-10c0-14 3-22 9-22z\" fill=\"#FF5E1A\" stroke=\"#14181B\" stroke-width=\"3.5\" stroke-linejoin=\"round\"/></g>", "keys": [{"t": 0, "x": 420, "y": 612, "rot": 90}, {"t": 20.545, "x": 1330, "y": 612, "rot": 90}], "lin": true}, {"type": "sprite", "t": [6.425, null], "svg": "<g transform=\"scale(0.95)\"><path d=\"M0-52c6 0 9 8 9 22v10l58 18v13L9 4v26l18 13v9L0 45l-27 7v-9l18-13V4l-58 7V-2L-9-20v-10c0-14 3-22 9-22z\" fill=\"#fff\" stroke=\"#fff\" stroke-width=\"14\" stroke-linejoin=\"round\"/><path d=\"M0-52c6 0 9 8 9 22v10l58 18v13L9 4v26l18 13v9L0 45l-27 7v-9l18-13V4l-58 7V-2L-9-20v-10c0-14 3-22 9-22z\" fill=\"#FF5E1A\" stroke=\"#14181B\" stroke-width=\"3.5\" stroke-linejoin=\"round\"/></g>", "keys": [{"t": 0, "x": 1500, "y": 508, "rot": 270}, {"t": 20.545, "x": 560, "y": 508, "rot": 270}], "lin": true}], "words": [{"t": [2.275, 11.45], "text": "4: near an airway", "xy": [960, 130], "kind": "big hot", "fs": 84}, {"t": [13.25, 20.545], "text": "4 NM", "xy": [1690, 420], "kind": "big hot", "fs": 62}, {"t": [15.1, 20.545], "text": "4 NM", "xy": [1690, 700], "kind": "big hot", "fs": 62}], "duration": 20.895}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"x": 0, "y": 0, "up": 300, "hdg": 0, "ias": 100}, "poses": [{"t": 0, "x": 0, "y": 0, "up": 300, "hdg": 0, "ias": 100}], "ground": "practice", "views": [{"t": 0, "mode": "free", "p": [20, -190, 236], "look": [40, 0, 205], "fov": 48}], "acts": [{"id": "bi", "fly": "roll", "p": [-30, 0, 210], "hdg": 90, "t0": 9, "T": 6, "v": 11, "size": 3}], "you": false, "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 9.13, "text": "Yes, there are no people"}, {"t": 10.98, "text": "No"}], "pick": {"t": 14.57, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [11.946, 14.37], "fs": 32, "a": 11.946, "b": 14.37, "text": "Your turn"}], "duration": 22.419}
```

