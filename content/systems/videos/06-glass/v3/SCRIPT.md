# sy-6-v3: The magenta line: 6 seconds ahead

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: sy-6-v3
- Module 6, video 3 of 5: Step by step
- Title: The magenta line: 6 seconds ahead
- Target length: 2:00
- Made: 1:59.933 (119.933 s), 279 words of narration as spoken (268 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: A teaching drawing of two screens, not one real make: where each reading stands, and how a failure looks, differs from maker to maker. The Cessna in the picture is this site's own model.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- The screen can do something that no round dial can do. Look beside the speed. A thin line grows out of the box. It is magenta, a color between red and purple. This line looks into the future.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 8, Air Data Computer and Trend Vectors, p. 8-14_
- The computer looks at how fast your speed changes. And it draws where you will be in 6 seconds, if nothing changes. An example. The box says 90. The line goes up to 100. So in 6 seconds, you will have 100 knots.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 8, Air Data Computer and Trend Vectors, p. 8-14_
- The altitude has such a line, too. You want to stay at 4,500 feet. But a line grows down, to 4,400. You are still at 4,500. But you already know: I am going down. So you stop it, before it begins.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 8, Air Data Computer and Trend Vectors, p. 8-14_
- How do you use it? You want to climb with 80 knots, but the line goes down. So lower the nose a little. The line gets shorter. And when it is gone, the speed stays. It is like the brake lights of the car in front of you. You act early, and gently.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 8, Air Data Computer and Trend Vectors, p. 8-14_
- But be careful. The line is quick, and many beginners hunt it, up and down, up and down. Do not do that. Put the nose in its right place, at the real horizon outside. Then wait. The line only helps you to check.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 8, Air Data Computer and Trend Vectors, p. 8-14; Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Attitude Flying and Integrated Flight Instruction (most of the time outside)_
- The box says 80 knots, and the magenta line goes down to 70. What does it tell you? Six seconds ago you had 70? Or in 6 seconds you will have 70?
- In 6 seconds you will have 70, if you do nothing. Next: a red cross on the screen.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 8, Air Data Computer and Trend Vectors, p. 8-14_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model (no AI footage). The two screens are a teaching drawing; their numbers are those of the flight in the picture, or an example. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 17.43 s | 3D: the Cessna pushes its nose down and gets faster; the magenta line beside the speed grows | "The screen can do something that no round dial can do. Look beside the speed. A thin line grows out of the box. It is magenta, a color between red and purple. This line looks into the future." |
| 2 | RULE | 16.93 s | 20.29 s | The left screen, large: 90 in the box, the line grows up to 100, then the speed follows | "The computer looks at how fast your speed changes. And it draws where you will be in 6 seconds, if nothing changes. An example. The box says 90. The line goes up to 100. So in 6 seconds, you will have 100 knots." |
| 3 | CUES | 36.71 s | 21.01 s | The left screen, large: 4,500 in the box, the line goes down to 4,400 | "The altitude has such a line, too. You want to stay at 4,500 feet. But a line grows down, to 4,400. You are still at 4,500. But you already know: I am going down. So you stop it, before it begins." |
| 4 | TEACH | 57.22 s | 19.89 s | 3D: the Cessna climbs; when the line is gone, the speed stays | "How do you use it? You want to climb with 80 knots, but the line goes down. So lower the nose a little. The line gets shorter. And when it is gone, the speed stays. It is like the brake lights of the car in front of you. You act early, and gently." |
| 5 | WARN | 76.60 s | 18.37 s | 3D from the seat: the real horizon in the front window | "But be careful. The line is quick, and many beginners hunt it, up and down, up and down. Do not do that. Put the nose in its right place, at the real horizon outside. Then wait. The line only helps you to check." |
| 6 | LIST | 94.47 s | 23.70 s | A question about the flight; the choices: 6 seconds ago I had 70; In 6 seconds I will have 70. The answer: In 6 seconds I will have 70 | "The box says 80 knots, and the magenta line goes down to 70. What does it tell you? Six seconds ago you had 70? Or in 6 seconds you will have 70?" "In 6 seconds you will have 70, if you do nothing. Next: a red cross on the screen." |
| 7 | END | 117.67 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "pushDown", "ground": "practice", "play": [[0, "push-1.5"], [17.426, "push+8.5"]], "views": [{"t": 0, "mode": "side", "d": 1.55, "sx": 0.24}], "cards": [{"type": "glass", "box": [905, 150, 960], "t": 0.05, "fs": 32, "view": "pfd", "hl": [{"t": [4.806, 14.306], "k": ["spd"]}], "trend": true}], "words": [{"t": [14.206, 17.426], "text": "A look ahead", "xy": [470, 130], "kind": "big hot", "fs": 84}], "duration": 17.776}
```

### Shot 2: RULE, demo `rxf`

```json
{"flat": "sky", "train": "Training only", "cards": [{"type": "glass", "box": [110, 90, 1080], "t": 0.05, "fs": 32, "view": "pfd", "hl": [{"t": [10.931, 20.286], "k": ["spd"]}], "show": [{"t": 0, "ias": 90}, {"t": 15.981, "ias": 100, "d": 4}], "ev": [{"t": 13.006, "tvS": 10, "d": 1}, {"t": 15.981, "tvS": 0, "d": 4}]}], "words": [{"t": [6.306, 9.656], "text": "6 seconds ahead", "xy": [1540, 300], "kind": "big hot", "fs": 70}, {"t": [10.931, 15.881], "text": "Now: 90", "xy": [1540, 380], "kind": "big", "fs": 80}, {"t": [13.006, 15.881], "text": "Soon: 100", "xy": [1540, 520], "kind": "big hot", "fs": 80}, {"t": [16.181, 20.286], "text": "6 seconds later: 100", "xy": [1540, 450], "kind": "big hot", "fs": 58}], "marks": [{"type": "html", "t": [0, 20.286], "svg": "<g transform=\"translate(260 330) scale(0.9)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(1640 360) scale(1)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(140 720) scale(0.7)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(1790 690) scale(0.6)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><path d=\"M0 930Q320 850 700 915T1380 900T1920 905V1080H0Z\" fill=\"#A9D395\"/><path d=\"M0 985Q480 930 980 980T1920 965V1080H0Z\" fill=\"#7DB267\"/><g transform=\"translate(110 985) scale(0.8)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(190 992) scale(0.55)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(520 975) scale(0.5)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1450 985) scale(0.55)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1720 985) scale(0.9)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1830 990) scale(0.6)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g>"}], "duration": 20.636}
```

### Shot 3: CUES, demo `rxf`

```json
{"flat": "sky", "train": "Training only", "cards": [{"type": "glass", "box": [110, 90, 1080], "t": 0.05, "fs": 32, "view": "pfd", "hl": [{"t": [1.058, 21.006], "k": ["alt"]}], "show": [{"t": 0, "ias": 106}, {"t": 7.306, "vs": -1000, "d": 1.4}, {"t": 17.756, "vs": 0, "d": 1.6}], "ev": [{"t": 7.206, "tvA": -100, "d": 1.2}, {"t": 17.756, "tvA": 0, "d": 1.6}]}], "words": [{"t": [3.806, 21.006], "text": "Now: 4,500", "xy": [1540, 380], "kind": "big", "fs": 72}, {"t": [7.206, 17.756], "text": "Soon: 4,400", "xy": [1540, 520], "kind": "big hot", "fs": 72}, {"t": [17.656, 21.006], "text": "Stop it early", "xy": [1540, 520], "kind": "big", "fs": 72}], "marks": [{"type": "html", "t": [0, 21.006], "svg": "<g transform=\"translate(260 330) scale(0.9)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(1640 360) scale(1)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(140 720) scale(0.7)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(1790 690) scale(0.6)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><path d=\"M0 930Q320 850 700 915T1380 900T1920 905V1080H0Z\" fill=\"#A9D395\"/><path d=\"M0 985Q480 930 980 980T1920 965V1080H0Z\" fill=\"#7DB267\"/><g transform=\"translate(110 985) scale(0.8)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(190 992) scale(0.55)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(520 975) scale(0.5)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1450 985) scale(0.55)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1720 985) scale(0.9)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1830 990) scale(0.6)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g>"}], "duration": 21.356}
```

### Shot 4: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "climb", "opt": {"about": 1}, "ground": "practice", "play": [[0, "nose-1"], [6.078, "up+3.5"], [9.998, "up+12"], [19.886, "up+18"]], "views": [{"t": 0, "mode": "side", "d": 1.55, "sx": 0.24}], "cards": [{"type": "glass", "box": [905, 150, 960], "t": 0.05, "fs": 32, "view": "pfd", "hl": [{"t": [4.238, 12.938], "k": ["spd"]}], "trend": true}], "words": [{"t": [9.898, 12.938], "text": "No line: it stays", "xy": [470, 130], "kind": "big hot", "fs": 72}, {"t": [16.578, 19.886], "text": "Early, and gently", "xy": [470, 130], "kind": "big", "fs": 72}], "duration": 20.236}
```

### Shot 5: WARN, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "level", "ground": "practice", "play": [[0, 2], [18.366, 15]], "views": [{"t": 0, "mode": "seat", "sp": -5}], "cards": [{"type": "glass", "box": [600, 768, 1190], "t": 0, "fs": 32, "view": "scr"}], "words": [{"t": [7.331, 13.706], "text": "Nose to the real horizon", "xy": [960, 130], "kind": "big hot", "fs": 84}, {"t": [13.606, 18.366], "text": "The line only helps", "xy": [960, 130], "kind": "big", "fs": 84}], "duration": 18.716}
```

### Shot 6: LIST, demo `rxf`

```json
{"flat": "sky", "train": "Training only", "cards": [{"type": "glass", "box": [60, 200, 900], "t": 0.05, "fs": 32, "view": "pfd", "hl": [{"t": [0, null], "k": ["spd"]}], "show": [{"t": 0, "ias": 80}], "ev": [{"t": 0, "tvS": -10}]}, {"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 8.056, "text": "6 seconds ago I had 70"}, {"t": 10.581, "text": "In 6 seconds I will have 70"}], "pick": {"t": 16.269, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [13.818, 16.069], "fs": 32, "a": 13.818, "b": 16.069, "text": "Your turn"}], "marks": [{"type": "html", "t": [0, 23.697], "svg": "<g transform=\"translate(260 330) scale(0.9)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(1640 360) scale(1)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(140 720) scale(0.7)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(1790 690) scale(0.6)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><path d=\"M0 930Q320 850 700 915T1380 900T1920 905V1080H0Z\" fill=\"#A9D395\"/><path d=\"M0 985Q480 930 980 980T1920 965V1080H0Z\" fill=\"#7DB267\"/><g transform=\"translate(110 985) scale(0.8)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(190 992) scale(0.55)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(520 975) scale(0.5)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1450 985) scale(0.55)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1720 985) scale(0.9)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1830 990) scale(0.6)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g>"}], "duration": 24.047}
```

