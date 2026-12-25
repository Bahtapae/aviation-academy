# bc-4-v5: Counting 100 hours

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: bc-4-v5
- Module 4, video 5 of 5: Your turn
- Title: Counting 100 hours
- Target length: 2:00
- Made: 1:57.140 (117.14 s), 275 words of narration as spoken (233 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The people, the airplane’s owner, the workshop, the dates and the amounts of money in these videos are made up for training. All papers are samples.
- VERIFY: Written from FAA and NTSB texts read in December 2026. Rules change: look up the current rule. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- In the cockpit is a small counter. It counts the hours that the engine has worked. The flight school looks at it every day, because every 100 hours, the airplane must go to the workshop.  
  _Source: 14 CFR Part 91 (eCFR, read Dec 25, 2026), 91.409 Inspections_
- The last inspection was at 2,310. Add 100. So the next one is at 2,410. That is easy.  
  _Source: 14 CFR Part 91 (eCFR, read Dec 25, 2026), 91.409 Inspections_
- But what if the airplane is far away from the workshop, when the counter reaches this number? There is one small exception. You may go over by up to 10 hours. But only for one reason: to fly to the place of the inspection. Not for one more lesson.  
  _Source: 14 CFR Part 91 (eCFR, read Dec 25, 2026), 91.409 Inspections_
- And now the trap. The airplane flew 6 hours over, to 2,416. There, it had its inspection. When is the next one? Not at 2,516. These 6 hours are not a present. We count from the old number: 2,410, plus 100. The next one is at 2,510.  
  _Source: 14 CFR Part 91 (eCFR, read Dec 25, 2026), 91.409 Inspections_
- One last thing. An annual can take the place of a 100-hour. The annual is the bigger one. But a 100-hour can not take the place of an annual, because the person who signs it often does not have the special permission.  
  _Source: 14 CFR Part 91 (eCFR, read Dec 25, 2026), 91.409 Inspections; Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 9, Flight Manuals and Other Documents, p. 9-8 (aircraft inspections)_
- Your turn. The last inspection was due at 1,500. The airplane needed 4 hours more to get to the workshop. It was done at 1,504. When is the next one?
- At 1,600. The 4 extra hours are part of the next 100.  
  _Source: 14 CFR Part 91 (eCFR, read Dec 25, 2026), 91.409 Inspections_

## Shot list

The pictures are drawn frame by frame from the site's own 3D people, rooms and Cessna (no AI footage); the papers are our own samples. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 16.02 s | The counter runs, Lee stands beside it | "In the cockpit is a small counter. It counts the hours that the engine has worked. The flight school looks at it every day, because every 100 hours, the airplane must go to the workshop." |
| 2 | TEACH | 15.52 s | 11.90 s | The bar runs from 2,310 to 2,410 | "The last inspection was at 2,310. Add 100. So the next one is at 2,410. That is easy." |
| 3 | TEACH | 26.92 s | 20.12 s | The bar goes over the limit into the 10 extra hours | "But what if the airplane is far away from the workshop, when the counter reaches this number? There is one small exception. You may go over by up to 10 hours. But only for one reason: to fly to the place of the inspection. Not for one more lesson." |
| 4 | TEACH | 46.54 s | 26.98 s | The next inspection is at 2,510 and not at 2,516 | "And now the trap. The airplane flew 6 hours over, to 2,416. There, it had its inspection. When is the next one? Not at 2,516. These 6 hours are not a present. We count from the old number: 2,410, plus 100. The next one is at 2,510." |
| 5 | LIST | 73.02 s | 18.30 s | Rosa beside two lines | "One last thing. An annual can take the place of a 100-hour. The annual is the bigger one. But a 100-hour can not take the place of an annual, because the person who signs it often does not have the special permission." |
| 6 | LIST | 90.82 s | 24.57 s | Lee thinks about a question; the choices: At 1,600; At 1,604; At 1,614. The answer: At 1,600 | "Your turn. The last inspection was due at 1,500. The airplane needed 4 hours more to get to the workshop. It was done at 1,504. When is the next one?" "At 1,600. The 4 extra hours are part of the next 100." |
| 7 | END | 114.89 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "stage", "set": "studio", "cam": {"p": [0, -3.9, 1.45], "t": [0.78, 0, 1.12], "hfov": 44}, "bg": ["#a9d6f3", "#e8f4fb", "#d3e7f2"], "folk": [{"id": "lee", "at": [0, 0, 0], "face": 168, "pose": "tablet", "mood": "smile", "hold": {"both": {"kind": "tablet", "screen": "list"}}}], "things": [], "cards": [{"type": "tach", "box": [860, 300, 940], "t": 0.05, "fs": 32, "keys": [{"t": 0.1, "v": 2309.6}, {"t": 0.2, "v": 2310.0, "d": 4}]}], "words": [{"t": [3.426, 10.626], "text": "Hours of the engine", "xy": [1330, 170], "kind": "big", "fs": 68}, {"t": [10.626, 16.02], "text": "Every 100 hours", "xy": [1330, 170], "kind": "big hot", "fs": 72}], "train": "Training only. The examples are made up", "duration": 16.37}
```

### Shot 2: TEACH, demo `rxf`

```json
{"flat": "sky", "train": "Training only", "cards": [{"type": "tach", "box": [260, 260, 1400], "t": 0.05, "fs": 32, "keys": [{"t": 0.1, "v": 2310}, {"t": 4.579, "v": 2410, "d": 2.0}], "bar": {"a": 2300, "b": 2430, "lim": {"t": 7.854, "v": 2410, "text": "2,410"}, "pts": [{"t": 0.1, "v": 2310, "text": "2,310"}]}}], "words": [{"t": [4.579, 11.9], "text": "2,310 + 100 = 2,410", "xy": [960, 160], "kind": "big", "fs": 76}], "marks": [{"type": "html", "t": [0, 11.9], "svg": "<g transform=\"translate(260 330) scale(0.9)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(1640 360) scale(1)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(140 720) scale(0.7)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(1790 690) scale(0.6)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><path d=\"M0 930Q320 850 700 915T1380 900T1920 905V1080H0Z\" fill=\"#A9D395\"/><path d=\"M0 985Q480 930 980 980T1920 965V1080H0Z\" fill=\"#7DB267\"/><g transform=\"translate(110 985) scale(0.8)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(190 992) scale(0.55)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(520 975) scale(0.5)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1450 985) scale(0.55)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1720 985) scale(0.9)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1830 990) scale(0.6)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g>"}], "duration": 12.25}
```

### Shot 3: TEACH, demo `rxf`

```json
{"flat": "sky", "train": "Training only", "cards": [{"type": "tach", "box": [260, 260, 1400], "t": 0.05, "fs": 32, "keys": [{"t": 0.1, "v": 2410}, {"t": 9.518, "v": 2416, "d": 2.2}], "bar": {"a": 2380, "b": 2430, "lim": {"t": 0.1, "v": 2410, "text": "2,410"}, "more": {"t": 10.843, "v": 2420, "text": "+ 10"}}}], "words": [{"t": [10.843, 17.493], "text": "Up to 10 hours, to get there", "xy": [960, 160], "kind": "big hot", "fs": 72}, {"t": [17.493, 20.12], "text": "Not for lessons", "xy": [960, 160], "kind": "big hot", "fs": 80}], "marks": [{"type": "html", "t": [0, 20.12], "svg": "<g transform=\"translate(260 330) scale(0.9)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(1640 360) scale(1)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(140 720) scale(0.7)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(1790 690) scale(0.6)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><path d=\"M0 930Q320 850 700 915T1380 900T1920 905V1080H0Z\" fill=\"#A9D395\"/><path d=\"M0 985Q480 930 980 980T1920 965V1080H0Z\" fill=\"#7DB267\"/><g transform=\"translate(110 985) scale(0.8)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(190 992) scale(0.55)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(520 975) scale(0.5)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1450 985) scale(0.55)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1720 985) scale(0.9)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1830 990) scale(0.6)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g>"}], "duration": 20.47}
```

### Shot 4: TEACH, demo `rxf`

```json
{"flat": "sky", "train": "Training only", "cards": [{"type": "tach", "box": [260, 260, 1400], "t": 0.05, "fs": 32, "keys": [{"t": 0.1, "v": 2416}, {"t": 23.131, "v": 2510, "d": 1.6}], "bar": {"a": 2380, "b": 2540, "lim": {"t": 24.331, "v": 2510, "text": "2,510"}, "pts": [{"t": 0.1, "v": 2410, "text": "2,410"}]}}], "words": [{"t": [9.906, 11.681], "text": "The next one?", "xy": [960, 160], "kind": "big", "fs": 80}, {"t": [11.681, 17.431], "text": "Not 2,516", "xy": [960, 160], "kind": "big", "fs": 80}, {"t": [17.431, 26.98], "text": "2,410 + 100 = 2,510", "xy": [960, 160], "kind": "big hot", "fs": 80}], "marks": [{"type": "html", "t": [0, 26.98], "svg": "<g transform=\"translate(260 330) scale(0.9)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(1640 360) scale(1)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(140 720) scale(0.7)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(1790 690) scale(0.6)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><path d=\"M0 930Q320 850 700 915T1380 900T1920 905V1080H0Z\" fill=\"#A9D395\"/><path d=\"M0 985Q480 930 980 980T1920 965V1080H0Z\" fill=\"#7DB267\"/><g transform=\"translate(110 985) scale(0.8)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(190 992) scale(0.55)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(520 975) scale(0.5)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1450 985) scale(0.55)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1720 985) scale(0.9)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1830 990) scale(0.6)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g>"}], "duration": 27.33}
```

### Shot 5: LIST, demo `rxf`

```json
{"world": "stage", "set": "studio", "cam": {"p": [0, -3.9, 1.45], "t": [0.78, 0, 1.12], "hfov": 44}, "bg": ["#b4e2cd", "#eefaf4", "#d6eee2"], "folk": [{"id": "rosa", "at": [0, 0, 0], "face": 172, "pose": "talk", "mood": "smile", "look": "cam"}], "things": [], "cards": [{"type": "letters", "box": [850, 300, 960], "t": 0.05, "fs": 46, "rows": [{"k": "1", "name": "Annual instead of 100-hour", "t": 2.096, "ok": 5.921}, {"k": "2", "name": "100-hour instead of annual", "t": 8.471, "no": 12.446}]}], "duration": 18.65}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "stage", "set": "studio", "cam": {"p": [0, -3.9, 1.45], "t": [0.78, 0, 1.12], "hfov": 44}, "bg": ["#ffdcae", "#fff3e2", "#f6e2c6"], "folk": [{"id": "lee", "at": [0, 0, 0], "face": 172, "pose": "chin", "mood": "think", "keys": [{"t": 18.27, "pose": "thumbs", "mood": "happy", "look": "cam", "d": 0.4}]}], "things": [], "cards": [{"type": "opts", "box": [850, 190, 980], "t": 0.05, "fs": 46, "opts": [{"t": 0.1, "text": "At 1,600"}, {"t": 0.1, "text": "At 1,604"}, {"t": 0.1, "text": "At 1,614"}], "q": "Due 1,500, done at 1,504", "pick": {"t": 18.27, "i": 0}}, {"type": "turn", "box": [910, 800, 640], "t": [15.62, 18.07], "fs": 32, "a": 15.62, "b": 18.07, "text": "Your turn"}], "duration": 24.92}
```

