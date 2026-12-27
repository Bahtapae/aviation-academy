# mn-16-v2: The height it costs, and the spiral

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-16-v2
- Module 16, video 2 of 5: The why
- Title: The height it costs, and the spiral
- Target length: 2:00
- Made: 1:59.845 (119.845 s), 256 words of narration as spoken (246 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Look at the altimeter while it spins. The first turn costs about 1,000 feet. Every turn after it costs about 500 more. After three turns, 2,000 feet are gone. And then you still have to pull out.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_
- Now think of the traffic pattern. There, you are only 1,000 feet high. A spin at this height cannot be repaired. Nobody is good enough. There, you can only prevent it. Remember this. It is the most important sentence in this part.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_
- There is another thing that looks the same. The nose is low, and the airplane turns around, too. Even pilots mix them up. But this is a spiral, not a spin. In a spiral, the wing still flies, and it flies fast.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_
- How do you know which one it is? Look at one instrument: the airspeed. In a spin, it is low, and it stays low.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_
- In a spiral, it grows and grows, and it presses you into your seat.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_
- This matters, because the way out is different. In a spiral: power away, wings level, and then, gently, up. In a spin, you begin with the rudder and the wheel. If you pull in a spin, it only gets worse.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_
- The nose is low, you turn around, and the airspeed goes up: 110, 120, 130. What is it? A spin? Or a spiral?
- A spiral. The wing flies, and it flies too fast. Power away, wings level, gently up. Next: the way out of a real spin.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | RULE | 0.00 s | 19.24 s | 3D from the side: the spin; the altitude runs down | "Look at the altimeter while it spins. The first turn costs about 1,000 feet. Every turn after it costs about 500 more. After three turns, 2,000 feet are gone. And then you still have to pull out." |
| 2 | WARN | 18.74 s | 20.50 s | Two bars: the pattern, 1,000 feet, and a spin with two turns, 1,500 feet | "Now think of the traffic pattern. There, you are only 1,000 feet high. A spin at this height cannot be repaired. Nobody is good enough. There, you can only prevent it. Remember this. It is the most important sentence in this part." |
| 3 | CUES | 38.74 s | 19.40 s | 3D from behind: a steep spiral, the nose low | "There is another thing that looks the same. The nose is low, and the airplane turns around, too. Even pilots mix them up. But this is a spiral, not a spin. In a spiral, the wing still flies, and it flies fast." |
| 4 | RULE | 57.64 s | 10.54 s | 3D: the spin with its airspeed indicator, low and steady | "How do you know which one it is? Look at one instrument: the airspeed. In a spin, it is low, and it stays low." |
| 5 | RULE | 67.68 s | 7.24 s | 3D from behind: the spiral with its airspeed indicator, the needle climbs | "In a spiral, it grows and grows, and it presses you into your seat." |
| 6 | LIST | 74.42 s | 17.68 s | Two boxes: spiral and spin, each with its way out | "This matters, because the way out is different. In a spiral: power away, wings level, and then, gently, up. In a spin, you begin with the rudder and the wheel. If you pull in a spin, it only gets worse." |
| 7 | LIST | 91.60 s | 26.50 s | A question about the flight; the choices: A spin; A spiral. The answer: A spiral | "The nose is low, you turn around, and the airspeed goes up: 110, 120, 130. What is it? A spin? Or a spiral?" "A spiral. The wing flies, and it flies too fast. Power away, wings level, gently up. Next: the way out of a real spin." |
| 8 | END | 117.59 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "spinL", "opt": {"how": "none"}, "ground": "practice", "play": [[0, "drop"], [19.24, "drop+13"]], "views": [{"t": 0, "mode": "side", "d": 1.35, "sx": 0.1}], "cards": [{"type": "hud", "box": [1360, 180, 480], "t": 0.05, "fs": 84, "cols": 1, "items": ["alt"], "hot": []}], "words": [{"t": [5.623, 7.848], "text": "1st turn: 1,000 feet", "xy": [680, 130], "kind": "big hot", "fs": 80}, {"t": [9.723, 12.048], "text": "Each next one: 500", "xy": [680, 130], "kind": "big", "fs": 76}, {"t": [13.673, 19.24], "text": "3 turns: 2,000 feet", "xy": [680, 130], "kind": "big hot", "fs": 80}], "duration": 19.59}
```

### Shot 2: WARN, demo `rxf`

```json
{"flat": "sky", "train": "Training only", "marks": [{"type": "html", "t": [0.05, 20.5], "svg": "<rect y=\"900\" width=\"1920\" height=\"180\" fill=\"#8FB26B\"/><rect x=\"1180\" y=\"892\" width=\"640\" height=\"16\" fill=\"#3A4248\"/>"}, {"type": "html", "t": [4.543, 20.5], "svg": "<rect x=\"420\" y=\"560\" width=\"190\" height=\"340\" rx=\"10\" fill=\"#1D5FA8\"/>"}, {"type": "html", "t": [7.068, 20.5], "svg": "<rect x=\"860\" y=\"390\" width=\"190\" height=\"510\" rx=\"10\" fill=\"#D8352A\"/>"}], "words": [{"t": [4.543, 20.5], "text": "Pattern: 1,000 feet", "xy": [515, 510], "kind": "big", "fs": 48}, {"t": [7.068, 20.5], "text": "Two turns: 1,500 feet", "xy": [955, 335], "kind": "big hot", "fs": 48}, {"t": [12.843, 20.5], "text": "Too low to repair. Only prevent it", "xy": [960, 130], "kind": "big hot", "fs": 70}], "duration": 20.85}
```

### Shot 3: CUES, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "descent", "opt": {"bank": 40}, "ground": "practice", "play": [[0, "fast-4"], [19.4, "fast+6"]], "views": [{"t": 0, "mode": "quarter", "d": 1.3}], "words": [{"t": [2.573, 10.548], "text": "It looks the same", "xy": [960, 130], "kind": "big", "fs": 84}, {"t": [11.148, 19.4], "text": "A spiral: the wing flies", "xy": [960, 130], "kind": "big hot", "fs": 80}], "duration": 19.75}
```

### Shot 4: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "spinL", "opt": {"how": "none"}, "ground": "practice", "play": [[0, 9], [10.54, 18]], "views": [{"t": 0, "mode": "side", "d": 1.35, "sx": 0.18}], "cards": [{"type": "gauge", "box": [1190, 230, 620], "t": 0.05, "fs": 32, "k": "asi"}], "words": [{"t": [5.844, 10.54], "text": "Spin: low, and it stays", "xy": [1450, 130], "kind": "big hot", "fs": 60}], "duration": 10.89}
```

### Shot 5: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "descent", "opt": {"bank": 40}, "ground": "practice", "play": [[0, "fast-9"], [7.24, "fast+1"]], "views": [{"t": 0, "mode": "quarter", "d": 1.35, "sx": 0.18}], "cards": [{"type": "gauge", "box": [1190, 230, 620], "t": 0.05, "fs": 32, "k": "asi"}], "words": [{"t": [2.326, 7.24], "text": "Spiral: it grows", "xy": [1450, 130], "kind": "big", "fs": 68}], "duration": 7.59}
```

### Shot 6: LIST, demo `rxf`

```json
{"flat": "sky", "train": "Training only", "marks": [{"type": "html", "t": [0, 17.68], "svg": "<g transform=\"translate(260 330) scale(0.9)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(1640 360) scale(1)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(140 720) scale(0.7)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(1790 690) scale(0.6)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><path d=\"M0 930Q320 850 700 915T1380 900T1920 905V1080H0Z\" fill=\"#A9D395\"/><path d=\"M0 985Q480 930 980 980T1920 965V1080H0Z\" fill=\"#7DB267\"/><g transform=\"translate(110 985) scale(0.8)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(190 992) scale(0.55)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(520 975) scale(0.5)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1450 985) scale(0.55)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1720 985) scale(0.9)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1830 990) scale(0.6)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g>"}, {"type": "html", "t": [0.05, 17.68], "svg": "<rect x=\"150\" y=\"170\" width=\"770\" height=\"700\" rx=\"24\" fill=\"#fff\"/><rect x=\"1000\" y=\"170\" width=\"770\" height=\"700\" rx=\"24\" fill=\"#fff\"/>"}], "words": [{"t": [0.1, 17.68], "text": "Spiral", "xy": [535, 260], "kind": "plain", "fs": 70, "color": "#1D5FA8"}, {"t": [0.1, 17.68], "text": "Spin", "xy": [1385, 260], "kind": "plain", "fs": 70, "color": "#C2410C"}, {"t": [5.768, 17.68], "text": "Power away", "xy": [535, 410], "kind": "plain", "fs": 56, "color": "#14181B"}, {"t": [6.918, 17.68], "text": "Wings level", "xy": [535, 540], "kind": "plain", "fs": 56, "color": "#14181B"}, {"t": [8.618, 17.68], "text": "Gently up", "xy": [535, 670], "kind": "plain", "fs": 56, "color": "#14181B"}, {"t": [11.743, 17.68], "text": "Rudder", "xy": [1385, 410], "kind": "plain", "fs": 56, "color": "#14181B"}, {"t": [12.468, 17.68], "text": "Wheel forward", "xy": [1385, 540], "kind": "plain", "fs": 56, "color": "#14181B"}, {"t": [13.543, 17.68], "text": "Never pull first", "xy": [1385, 670], "kind": "plain", "fs": 56, "color": "#C62A1F"}], "duration": 18.03}
```

### Shot 7: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "descent", "ground": "practice", "play": [[0, "fast-6"], [26.495, "fast+3"]], "views": [{"t": 0, "mode": "chase", "d": 1.4, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 10.193, "text": "A spin"}, {"t": 11.218, "text": "A spiral"}], "pick": {"t": 15.475, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [12.82, 15.275], "fs": 32, "a": 12.82, "b": 15.275, "text": "Your turn"}], "duration": 26.845}
```

