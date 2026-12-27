# sy-6-v1: Two screens instead of round dials

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: sy-6-v1
- Module 6, video 1 of 5: Start here
- Title: Two screens instead of round dials
- Target length: 2:00
- Made: 1:56.105 (116.105 s), 263 words of narration as spoken (262 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: A teaching drawing of two screens, not one real make: where each reading stands, and how a failure looks, differs from maker to maker. The Cessna in the picture is this site's own model.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- You sit down in a newer Cessna, and the round dials are gone. Instead, there are two screens. Do not be afraid. Everything that you have learned is still there. It only looks different. Pilots call this a glass cockpit.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 8, Electronic Flight Display (EFD): airspeed tape, attitude indicator, altimeter, p. 8-12 and 8-13_
- The left screen is the one that you fly with. It is called the primary flight display, in short: P F D. Behind everything you see the horizon. Blue is the sky, brown is the earth. It goes across the whole screen. So you see at once when a wing is low.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 8, Electronic Flight Display (EFD): airspeed tape, attitude indicator, altimeter, p. 8-12 and 8-13_
- At the left stands your speed, on a tape that moves up and down. The number in the box is your speed now. At the right, it is the same with your altitude. And the small arrow beside it shows whether you climb or go down.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 8, Electronic Flight Display (EFD): airspeed tape, attitude indicator, altimeter, p. 8-12 and 8-13_
- Below the horizon is your heading: where the nose points. And at the top is a small bar, under a triangle. It does the work of the old ball. Here it slides to the right. So step on the right pedal, until it is back.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 8, Electronic Flight Display (EFD): airspeed tape, attitude indicator, altimeter, p. 8-12 and 8-13_
- The right screen has a longer name: multi-function display, or M F D. It shows a map, with your own airplane on it. And beside the map is the engine: how fast it turns, the fuel, and the oil.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 2, Situational Awareness and the moving map, p. 2-26; Instrument Flying Handbook, FAA-H-8083-15B, chapter 5, Multi-Function Display (MFD), the reversionary mode_
- You want to know whether you climb. Which screen do you look at? The left one? Or the right one?
- The left one. The altitude is there, and the small arrow beside it. Next: where all these numbers come from.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 8, Electronic Flight Display (EFD): airspeed tape, attitude indicator, altimeter, p. 8-12 and 8-13_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model (no AI footage). The two screens are a teaching drawing; their numbers are those of the flight in the picture, or an example. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 19.18 s | 3D: the Cessna in level flight; two screens, one beside the other | "You sit down in a newer Cessna, and the round dials are gone. Instead, there are two screens. Do not be afraid. Everything that you have learned is still there. It only looks different. Pilots call this a glass cockpit." |
| 2 | TEACH | 18.68 s | 22.46 s | 3D: the Cessna turns; the left screen, live | "The left screen is the one that you fly with. It is called the primary flight display, in short: P F D. Behind everything you see the horizon. Blue is the sky, brown is the earth. It goes across the whole screen. So you see at once when a wing is low." |
| 3 | LIST | 40.64 s | 19.20 s | 3D: the Cessna climbs; the two tapes move | "At the left stands your speed, on a tape that moves up and down. The number in the box is your speed now. At the right, it is the same with your altitude. And the small arrow beside it shows whether you climb or go down." |
| 4 | LIST | 59.34 s | 18.80 s | 3D from behind: a climb without the right foot; the small bar slides to the right | "Below the horizon is your heading: where the nose points. And at the top is a small bar, under a triangle. It does the work of the old ball. Here it slides to the right. So step on the right pedal, until it is back." |
| 5 | TEACH | 77.64 s | 18.14 s | 3D: level flight; the right screen with its map and the engine | "The right screen has a longer name: multi-function display, or M F D. It shows a map, with your own airplane on it. And beside the map is the engine: how fast it turns, the fuel, and the oil." |
| 6 | LIST | 95.28 s | 19.07 s | A question about the flight; the choices: The left one; The right one. The answer: The left one | "You want to know whether you climb. Which screen do you look at? The left one? Or the right one?" "The left one. The altitude is there, and the small arrow beside it. Next: where all these numbers come from." |
| 7 | END | 113.86 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "level", "ground": "practice", "play": [[0, 2], [19.18, 15]], "views": [{"t": 0, "mode": "chase", "d": 1.7, "su": -0.27}], "cards": [{"type": "glass", "box": [330, 90, 1260], "t": 7.324, "fs": 32, "view": "scr"}], "words": [{"t": [16.449, 19.18], "text": "A glass cockpit", "xy": [960, 660], "kind": "big hot", "fs": 84}], "duration": 19.53}
```

### Shot 2: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "turn", "ground": "practice", "play": [[0, "in-6"], [22.46, "steady+7"]], "views": [{"t": 0, "mode": "chase", "d": 1.5, "sx": 0.24}], "cards": [{"type": "glass", "box": [905, 150, 960], "t": 0.05, "fs": 32, "view": "pfd", "hl": [{"t": [11.018, 18.718], "k": ["att"]}]}], "words": [{"t": [8.093, 9.843], "text": "PFD: how you fly", "xy": [470, 130], "kind": "big hot", "fs": 72}, {"t": [18.618, 22.46], "text": "One wing low", "xy": [470, 130], "kind": "big", "fs": 76}], "duration": 22.81}
```

### Shot 3: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "climb", "ground": "practice", "play": [[0, "nose-3"], [19.2, "up+8"]], "views": [{"t": 0, "mode": "side", "d": 1.55, "sx": 0.24}], "cards": [{"type": "glass", "box": [905, 150, 960], "t": 0.05, "fs": 32, "view": "pfd", "hl": [{"t": [2.449, 9.599], "k": ["spd"]}, {"t": [9.499, 13.424], "k": ["alt"]}, {"t": [13.324, 19.2], "k": ["vsi"]}]}], "words": [{"t": [2.449, 9.599], "text": "Speed", "xy": [470, 130], "kind": "big", "fs": 84}, {"t": [9.499, 13.424], "text": "Altitude", "xy": [470, 130], "kind": "big", "fs": 84}, {"t": [13.324, 19.2], "text": "Up or down", "xy": [470, 130], "kind": "big", "fs": 84}], "duration": 19.55}
```

### Shot 4: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "climbNoFoot", "ground": "practice", "play": [[0, "power-1"], [18.8, "power+12"]], "views": [{"t": 0, "mode": "rear", "d": 1.45, "sx": 0.24}], "cards": [{"type": "glass", "box": [905, 150, 960], "t": 0.05, "fs": 32, "view": "pfd", "hl": [{"t": [2.768, 5.693], "k": ["hdg"]}, {"t": [6.718, 18.8], "k": ["slip"]}]}], "words": [{"t": [2.768, 5.693], "text": "Heading", "xy": [470, 130], "kind": "big", "fs": 84}, {"t": [14.268, 18.8], "text": "Step on that side", "xy": [470, 130], "kind": "big hot", "fs": 76}], "duration": 19.15}
```

### Shot 5: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "level", "ground": "practice", "play": [[0, 3], [18.14, 15]], "views": [{"t": 0, "mode": "chase", "d": 1.5, "sx": 0.24}], "cards": [{"type": "glass", "box": [905, 150, 960], "t": 0.05, "fs": 32, "view": "mfd", "hl": [{"t": [7.693, 11.243], "k": ["map"]}, {"t": [11.143, 18.14], "k": ["eng"]}]}], "words": [{"t": [6.118, 11.243], "text": "MFD: where you are", "xy": [470, 130], "kind": "big hot", "fs": 66}, {"t": [11.143, 18.14], "text": "And the engine", "xy": [470, 130], "kind": "big", "fs": 76}], "duration": 18.49}
```

### Shot 6: LIST, demo `rxf`

```json
{"flat": "sky", "train": "Training only", "cards": [{"type": "glass", "box": [60, 330, 900], "t": 0.05, "fs": 32, "view": "scr", "show": [{"t": 0}]}, {"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 4.799, "text": "The left one"}, {"t": 5.974, "text": "The right one"}], "pick": {"t": 10.055, "i": 0}}, {"type": "turn", "box": [1050, 830, 640], "t": [7.4, 9.855], "fs": 32, "a": 7.4, "b": 9.855, "text": "Your turn"}], "marks": [{"type": "html", "t": [0, 19.075], "svg": "<g transform=\"translate(260 330) scale(0.9)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(1640 360) scale(1)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(140 720) scale(0.7)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(1790 690) scale(0.6)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><path d=\"M0 930Q320 850 700 915T1380 900T1920 905V1080H0Z\" fill=\"#A9D395\"/><path d=\"M0 985Q480 930 980 980T1920 965V1080H0Z\" fill=\"#7DB267\"/><g transform=\"translate(110 985) scale(0.8)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(190 992) scale(0.55)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(520 975) scale(0.5)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1450 985) scale(0.55)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1720 985) scale(0.9)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1830 990) scale(0.6)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g>"}], "duration": 19.425}
```

