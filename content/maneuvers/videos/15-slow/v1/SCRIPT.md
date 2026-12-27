# mn-15-v1: Slow, on purpose

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-15-v1
- Module 15, video 1 of 5: Start here
- Title: Slow, on purpose
- Target length: 2:00
- Made: 1:59.933 (119.933 s), 271 words of narration as spoken (266 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- An airplane is made to be fast. So why should you fly slowly? Because in every flight, there are some minutes when you are slow anyway. Just after the takeoff. Just before the landing. And in a go-around. Always near the ground.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_
- So you practice it high up, where a mistake costs nothing. Never lower than 1,500 feet above the ground. And what is slow? About 5 to 10 knots above the stall. So slow that you feel it, but the stall horn is still quiet.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets); Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area VII, Task A, Maneuvering During Slow Flight_
- How do you get there? First, look around: left and right. Then take power away. The airplane gets slower, and wants to go down. So raise the nose, little by little, just enough to stay at your altitude. Then the flaps, step by step.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets); Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area VII, Task A, Maneuvering During Slow Flight_
- And now comes the surprise. You are slow, and you give more power. Not less. More! The nose is so high, and the flaps are so big, that the air brakes you very hard. Without this power, you would go down.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_
- Look at this line. On the right, you are fast, and you need much power. In the middle, you need the least. And then, on the left, when you get even slower, you need more again. Pilots call this the back side of the power curve.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets); Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance_
- You fly at 55 knots with full flaps, and you want to stay at your altitude. Do you need less power than before? Or more?
- More. Slow, with a high nose and big flaps, the airplane needs a lot of power. Next: how it feels, and how you steer.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 20.14 s | 3D: the Cessna on final, slow | "An airplane is made to be fast. So why should you fly slowly? Because in every flight, there are some minutes when you are slow anyway. Just after the takeoff. Just before the landing. And in a go-around. Always near the ground." |
| 2 | RULE | 19.64 s | 20.48 s | 3D from the side: slow flight with full flaps; the airspeed | "So you practice it high up, where a mistake costs nothing. Never lower than 1,500 feet above the ground. And what is slow? About 5 to 10 knots above the stall. So slow that you feel it, but the stall horn is still quiet." |
| 3 | LIST | 39.63 s | 20.32 s | 3D from the side: from 90 knots into slow flight; the steps | "How do you get there? First, look around: left and right. Then take power away. The airplane gets slower, and wants to go down. So raise the nose, little by little, just enough to stay at your altitude. Then the flaps, step by step." |
| 4 | TEACH | 59.45 s | 18.20 s | 3D from the side: slow, and the power goes in again | "And now comes the surprise. You are slow, and you give more power. Not less. More! The nose is so high, and the flaps are so big, that the air brakes you very hard. Without this power, you would go down." |
| 5 | TEACH | 77.16 s | 18.60 s | A line: the speed on the bottom, the power on the side; high on the right, low in the middle, high again on the left | "Look at this line. On the right, you are fast, and you need much power. In the middle, you need the least. And then, on the left, when you get even slower, you need more again. Pilots call this the back side of the power curve." |
| 6 | LIST | 95.26 s | 22.91 s | A question about the flight; the choices: Less power; More power. The answer: More power | "You fly at 55 knots with full flaps, and you want to stay at your altitude. Do you need less power than before? Or more?" "More. Slow, with a high nose and big flaps, the airplane needs a lot of power. Next: how it feels, and how you steer." |
| 7 | END | 117.67 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalLand", "ground": "port", "play": [[0, 24], [20.144, 36]], "views": [{"t": 0, "mode": "left", "d": 1.25, "sx": -0.17}], "cards": [{"type": "letters", "box": [90, 230, 720], "t": 0.05, "fs": 60, "rows": [{"k": "1", "name": "After the takeoff", "t": 11.02}, {"k": "2", "name": "Before the landing", "t": 13.37}, {"k": "3", "name": "In a go-around", "t": 15.295}]}], "words": [{"t": [17.145, 20.144], "text": "Always near the ground", "xy": [1330, 130], "kind": "big hot", "fs": 70}], "duration": 20.494}
```

### Shot 2: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "slow", "opt": {"kt": 48}, "ground": "practice", "play": [[0, "slow+6"], [20.484, "slow+17"]], "views": [{"t": 0, "mode": "side", "d": 1.15, "sx": 0.1}], "cards": [{"type": "hud", "box": [1360, 180, 480], "t": 0.05, "fs": 84, "cols": 1, "items": ["ias"], "hot": []}], "words": [{"t": [5.662, 9.987], "text": "Not below 1,500 feet", "xy": [680, 130], "kind": "big", "fs": 76}, {"t": [11.637, 20.484], "text": "5 to 10 knots above the stall", "xy": [680, 130], "kind": "big hot", "fs": 62}], "duration": 20.834}
```

### Shot 3: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "slow", "ground": "practice", "play": [[0, "back-1.5"], [5.76, "back"], [20.324, "power-.5"]], "views": [{"t": 0, "mode": "left", "d": 1.2, "sx": -0.17}], "cards": [{"type": "letters", "box": [90, 190, 700], "t": 0.05, "fs": 54, "rows": [{"k": "1", "name": "Look around", "t": 2.41}, {"k": "2", "name": "Power away", "t": 5.66}, {"k": "3", "name": "Nose up, little by little", "t": 11.51}, {"k": "4", "name": "Flaps, step by step", "t": 16.585}]}, {"type": "hud", "box": [90, 880, 700], "t": 0.05, "fs": 50, "cols": 2, "items": ["ias", "alt"], "hot": []}], "duration": 20.674}
```

### Shot 4: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "slow", "ground": "practice", "play": [[0, "power-1"], [18.204, "slow+9"]], "views": [{"t": 0, "mode": "side", "d": 1.15, "sx": 0.1}], "cards": [{"type": "hud", "box": [1360, 180, 480], "t": 0.05, "fs": 60, "cols": 1, "items": ["thr", "ias", "alt"], "hot": [{"t": [4.665, null], "k": "thr"}]}], "words": [{"t": [4.565, 8.465], "text": "Slow: more power!", "xy": [680, 130], "kind": "big hot", "fs": 84}, {"t": [12.24, 18.204], "text": "The air brakes you", "xy": [680, 130], "kind": "big", "fs": 76}], "duration": 18.554}
```

### Shot 5: TEACH, demo `rxf`

```json
{"flat": "sky", "train": "Training only", "cards": [{"type": "curve", "box": [360, 120, 1200], "t": 0.05, "fs": 48, "title": "Power you need for level flight", "h": 790, "x": [40, 114], "y": [0, 110], "xt": [{"v": 50, "s": "slow"}, {"v": 70, "s": ""}, {"v": 105, "s": "fast"}], "yt": [{"v": 100, "s": "much"}, {"v": 20, "s": "little"}], "xl": "Speed (only the shape is shown)", "pts": [[44, 60.333911894158675], [46, 57.34653117577208], [48, 54.83288668182803], [50, 52.738747943708255], [52, 51.01990377606065], [54, 49.640108056256324], [56, 48.56950432162742], [58, 47.78340505788849], [60, 47.26133676118105], [62, 46.98628627323914], [64, 46.94410105351267], [66, 47.12300827093105], [68, 47.513226398785825], [70, 48.106649404775524], [72, 48.896588342784355], [74, 49.87755865463625], [76, 51.045104114398185], [78, 52.395650331331936], [80, 53.926382238792456], [82, 55.635141156422605], [84, 57.520337909859755], [86, 59.580879190256084], [88, 61.81610488276772], [90, 64.22573452416623], [92, 66.80982139138351], [94, 69.568712995135], [96, 72.50301697098487], [98, 75.61357153595266], [100, 78.90141982096526], [102, 82.36778750505655], [104, 86.01406327160062], [106, 89.84178168425323], [108, 93.85260814398508], [110, 98.04832564124014]], "line": [0.2, 2.539], "dots": [{"t": [2.639, null], "keys": [{"t": 0, "x": 105}, {"t": 6.539, "x": 66, "d": 1.6}, {"t": 9.039, "x": 48, "d": 1.6}], "text": [[2.739, "much"], [6.439, ""], [7.389, "least"], [8.839, ""], [12.164, "more again"]]}]}], "marks": [{"type": "html", "t": [0, 18.604], "svg": "<g transform=\"translate(260 330) scale(0.9)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(1640 360) scale(1)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(140 720) scale(0.7)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(1790 690) scale(0.6)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><path d=\"M0 930Q320 850 700 915T1380 900T1920 905V1080H0Z\" fill=\"#A9D395\"/><path d=\"M0 985Q480 930 980 980T1920 965V1080H0Z\" fill=\"#7DB267\"/><g transform=\"translate(110 985) scale(0.8)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(190 992) scale(0.55)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(520 975) scale(0.5)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1450 985) scale(0.55)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1720 985) scale(0.9)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1830 990) scale(0.6)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g>"}], "duration": 18.954}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "slow", "ground": "practice", "play": [[0, "slow"], [22.914, "slow+9"]], "views": [{"t": 0, "mode": "left", "d": 1.3, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 6.89, "text": "Less power"}, {"t": 9.165, "text": "More power"}], "pick": {"t": 13.021, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [10.371, 12.821], "fs": 32, "a": 10.371, "b": 12.821, "text": "Your turn"}], "duration": 23.264}
```

