# mn-4-v1: Why the circle blows away

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-4-v1
- Module 4, video 1 of 5: Start here
- Title: Why the circle blows away
- Target length: 2:00
- Made: 1:58.633 (118.633 s), 265 words of narration as spoken (264 as captioned, numbers as numerals), mix -16.1 LUFS, true peak -1.9 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Below you, 2 roads cross. You want to fly a perfect circle around them, always at the same distance. On a day without wind, this is easy. You bank 30 degrees, you hold it, and the circle is round.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 7, Ground Reference Maneuvers_
- Now the wind blows, from the south, with 15 knots. You do exactly the same. 30 degrees, all the way around. And look at your way over the ground. The circle does not close. It moves away with the wind.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 7, Ground Reference Maneuvers_
- Why? In the air, it is still a perfect circle. But the air itself moves. It is as if you draw a circle on a sheet of paper, and somebody pulls the paper away under your pen. On the table, it becomes a long loop.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 7, Ground Reference Maneuvers_
- So one bank for the whole circle does not work. You must change the bank all the time. A little steeper here, a little less there. Then the way over the ground is round again. In the air, it is not. And that is fine.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 7, Ground Reference Maneuvers_
- This exercise is called turns around a point. Fly at least one full circle. In practice, fly two or more, because in the first one, you learn how the wind blows. The examiner wants your altitude within 100 feet, and your speed within 10 knots.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 7, Ground Reference Maneuvers; Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area V, Task B, Ground Reference Maneuvers_
- There is wind, and you hold 30 degrees of bank all the time. What does your way over the ground look like? A round circle? Or a loop that moves with the wind?
- A loop that moves with the wind. Next: where the bank must be steep, and where not.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 7, Ground Reference Maneuvers_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 18.12 s | 3D from above: a circle around the crossroads, no wind | "Below you, 2 roads cross. You want to fly a perfect circle around them, always at the same distance. On a day without wind, this is easy. You bank 30 degrees, you hold it, and the circle is round." |
| 2 | SCENE | 17.62 s | 18.48 s | 3D from above: the same bank with wind; the circle moves north | "Now the wind blows, from the south, with 15 knots. You do exactly the same. 30 degrees, all the way around. And look at your way over the ground. The circle does not close. It moves away with the wind." |
| 3 | TEACH | 35.60 s | 19.44 s | A drawing: a circle on a sheet of paper; the same circle while the paper is pulled away | "Why? In the air, it is still a perfect circle. But the air itself moves. It is as if you draw a circle on a sheet of paper, and somebody pulls the paper away under your pen. On the table, it becomes a long loop." |
| 4 | TEACH | 54.54 s | 18.86 s | 3D from above: a round circle over the ground, the bank changes | "So one bank for the whole circle does not work. You must change the bank all the time. A little steeper here, a little less there. Then the way over the ground is round again. In the air, it is not. And that is fine." |
| 5 | LIST | 72.90 s | 22.30 s | 3D from the side: the Cessna flies around the crossroads | "This exercise is called turns around a point. Fly at least one full circle. In practice, fly two or more, because in the first one, you learn how the wind blows. The examiner wants your altitude within 100 feet, and your speed within 10 knots." |
| 6 | LIST | 94.70 s | 22.18 s | A question about the flight; the choices: A round circle; A loop that moves away. The answer: A loop that moves away | "There is wind, and you hold 30 degrees of bank all the time. What does your way over the ground look like? A round circle? Or a loop that moves with the wind?" "A loop that moves with the wind. Next: where the bank must be steep, and where not." |
| 7 | END | 116.38 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "pointSame", "opt": {"wind": 0, "bank": 30}, "ground": "practice", "wind": [180, 0], "play": [[0, "turn-2"], [18.12, "end-14"]], "views": [{"t": 0, "mode": "top", "c": [0, 0], "h": 1650, "lean": 18}], "size": 11, "rings": [{"t": 0, "c": [0, 0], "r": 450, "w": 7, "o": 0.8}], "ways": [{"t": [0, null], "live": true, "ground": true, "w": 12}], "words": [{"t": [9.391, 15.341], "text": "No wind", "xy": [960, 130], "kind": "big", "fs": 84}, {"t": [15.241, 18.12], "text": "A round circle", "xy": [1500, 130], "kind": "big hot", "fs": 84}], "duration": 18.47}
```

### Shot 2: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "pointSame", "ground": "practice", "wind": [180, 15], "play": [[0, "turn-4"], [18.48, "end-2"]], "views": [{"t": 0, "mode": "top", "c": [200, 420], "h": 2300, "lean": 18, "sx": 0}], "size": 15, "windy": {"at": [200, 420], "span": 2300, "up": 300, "len": 110, "w": 6, "k": 5}, "rings": [{"t": 0, "c": [0, 0], "r": 450, "w": 7, "o": 0.8}], "ways": [{"t": [0, null], "live": true, "ground": true, "w": 12}], "words": [{"t": [0, null], "text": "Wind", "p": [-1050, -520, 0], "num": "↑", "nt": 0}, {"t": [7.499, 13.024], "text": "The same bank", "xy": [1500, 130], "kind": "big", "fs": 76}, {"t": [15.274, 18.48], "text": "It moves with the wind", "xy": [1440, 130], "kind": "big hot", "fs": 72}], "duration": 18.83}
```

### Shot 3: TEACH, demo `rxf`

```json
{"flat": "sky", "train": "Training only", "marks": [{"type": "html", "t": [0.05, 19.44], "svg": "<rect y=\"180\" width=\"1920\" height=\"900\" fill=\"#D9B98C\"/><rect y=\"180\" width=\"1920\" height=\"14\" fill=\"#C09B68\"/>"}, {"type": "html", "t": [0.05, 11.371], "svg": "<g transform=\"translate(0 0)\"><rect x=\"420\" y=\"250\" width=\"760\" height=\"620\" rx=\"14\" fill=\"#fff\" stroke=\"#C9D3DA\" stroke-width=\"6\"/><path d=\"M420 330h760\" stroke=\"#DCE6EC\" stroke-width=\"4\"/><path d=\"M420 410h760\" stroke=\"#DCE6EC\" stroke-width=\"4\"/><path d=\"M420 490h760\" stroke=\"#DCE6EC\" stroke-width=\"4\"/><path d=\"M420 570h760\" stroke=\"#DCE6EC\" stroke-width=\"4\"/><path d=\"M420 650h760\" stroke=\"#DCE6EC\" stroke-width=\"4\"/><path d=\"M420 730h760\" stroke=\"#DCE6EC\" stroke-width=\"4\"/><path d=\"M420 810h760\" stroke=\"#DCE6EC\" stroke-width=\"4\"/></g><circle cx=\"800\" cy=\"560\" r=\"210\" fill=\"none\" stroke=\"#FF5E1A\" stroke-width=\"16\"/>"}, {"type": "html", "t": [11.071, 19.44], "svg": "<g transform=\"translate(260 0)\"><rect x=\"420\" y=\"250\" width=\"760\" height=\"620\" rx=\"14\" fill=\"#fff\" stroke=\"#C9D3DA\" stroke-width=\"6\"/><path d=\"M420 330h760\" stroke=\"#DCE6EC\" stroke-width=\"4\"/><path d=\"M420 410h760\" stroke=\"#DCE6EC\" stroke-width=\"4\"/><path d=\"M420 490h760\" stroke=\"#DCE6EC\" stroke-width=\"4\"/><path d=\"M420 570h760\" stroke=\"#DCE6EC\" stroke-width=\"4\"/><path d=\"M420 650h760\" stroke=\"#DCE6EC\" stroke-width=\"4\"/><path d=\"M420 730h760\" stroke=\"#DCE6EC\" stroke-width=\"4\"/><path d=\"M420 810h760\" stroke=\"#DCE6EC\" stroke-width=\"4\"/></g><path d=\"M1500.0 560.0L1699.7 560.0\" stroke=\"#fff\" stroke-width=\"36\" /><path d=\"M1760.0 560.0L1684.6 606.7L1684.6 513.3Z\" fill=\"#1D5FA8\" stroke=\"#fff\" stroke-width=\"6\" stroke-linejoin=\"round\" paint-order=\"stroke\"/><path d=\"M1500.0 560.0L1699.7 560.0\" stroke=\"#1D5FA8\" stroke-width=\"26\" />"}, {"type": "html", "t": [11.771, 19.44], "svg": "<path d=\"M800 350L833 352L865 356L897 364L928 374L957 387L985 402L1010 420L1034 440L1055 462L1073 485L1088 509L1100 534L1110 559L1116 584L1119 609L1119 633L1117 656L1112 678L1104 698L1094 716L1082 732L1068 745L1053 756L1036 763L1019 768L1002 770L984 769L967 764L950 757L935 747L921 734L908 719L898 701L889 682L884 660L881 637L881 613L883 589L889 563L898 538L910 513L924 489L942 466L962 444L985 424L1011 405L1038 389L1067 376L1097 365L1129 357L1161 352L1194 350L1227 351L1260 355L1292 362L1323 372L1352 384L1380 400L1406 417L1430 437\" fill=\"none\" stroke=\"#FF5E1A\" stroke-width=\"16\" stroke-linecap=\"round\"/>"}], "words": [{"t": [1.871, 5.296], "text": "In the air: a circle", "xy": [960, 105], "kind": "big", "fs": 72}, {"t": [14.996, 19.44], "text": "Over the ground: a loop", "xy": [960, 105], "kind": "big hot", "fs": 72}], "duration": 19.79}
```

### Shot 4: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "point", "ground": "practice", "wind": [180, 15], "play": [[0, "turn-1"], [18.86, "round1+2"]], "views": [{"t": 0, "mode": "top", "c": [0, 0], "h": 1750, "lean": 18, "sx": 0.13}], "size": 11, "windy": {"at": [0, 0], "span": 2300, "up": 300, "len": 110, "w": 6, "k": 5}, "rings": [{"t": 0, "c": [0, 0], "r": 450, "w": 7, "o": 0.8}], "ways": [{"t": [0, null], "live": true, "ground": true, "w": 12}], "words": [{"t": [0, null], "text": "Wind", "p": [-1050, -520, 0], "num": "↑", "nt": 0}, {"t": [4.793, 10.943], "text": "Change the bank", "xy": [1500, 130], "kind": "big hot", "fs": 60}], "cards": [{"type": "hud", "box": [1400, 200, 440], "t": 0.05, "fs": 80, "cols": 1, "items": ["bank"], "hot": []}], "duration": 19.21}
```

### Shot 5: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "point", "opt": {"wind": 15}, "ground": "practice", "wind": [180, 15], "play": [[0, "q1"], [22.3, "q3+4"]], "views": [{"t": 0, "mode": "free", "p": [-640, -960, 560], "look": [20, 60, 60], "fov": 50}], "size": 12, "rings": [{"t": 0, "c": [0, 0], "r": 450, "w": 6, "o": 0.8}], "ways": [{"t": [0, null], "live": true, "ground": true, "w": 9}], "words": [{"t": [2.991, 5.066], "text": "Turns around a point", "xy": [960, 130], "kind": "big hot", "fs": 80}, {"t": [4.966, 22.3], "text": "One full circle, better two", "xy": [960, 130], "kind": "big", "fs": 76}], "duration": 22.65}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "pointSame", "ground": "practice", "wind": [180, 15], "play": [[0, "turn+6"], [22.175, "end-10"]], "views": [{"t": 0, "mode": "top", "c": [150, 330], "h": 2500, "lean": 18, "sx": 0.17}], "size": 15, "windy": {"at": [150, 330], "span": 2300, "up": 300, "len": 110, "w": 6, "k": 5}, "rings": [{"t": 0, "c": [0, 0], "r": 450, "w": 7, "o": 0.8}], "ways": [{"t": [0, null], "live": true, "ground": true, "w": 12}], "words": [{"t": [0, null], "text": "Wind", "p": [-1050, -520, 0], "num": "↑", "nt": 0}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 8.444, "text": "A round circle"}, {"t": 10.094, "text": "A loop that moves away"}], "pick": {"t": 15.455, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [12.8, 15.255], "fs": 32, "a": 12.8, "b": 15.255, "text": "Your turn"}], "duration": 22.525}
```

