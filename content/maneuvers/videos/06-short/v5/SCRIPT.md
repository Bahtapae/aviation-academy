# mn-6-v5: Stop, or go around

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-6-v5
- Module 6, video 5 of 5: Your turn
- Title: Stop, or go around
- Target length: 2:00
- Made: 1:57.967 (117.967 s), 273 words of narration as spoken (273 as captioned, numbers as numerals), mix -16.1 LUFS, true peak -1.9 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- The main wheels are down, right behind your point. Now you must stop, and fast. The end of the runway comes closer. What do your hands and your feet do?  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- Let the nose wheel come down. Then step hard on both brakes, and pull the wheel all the way back. Why pull? The airplane leans forward when it brakes. Your pull puts the weight back on the main wheels. And they are the ones with the brakes.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- Hard, but not too hard. A wheel that stands still slides over the runway. Then it brakes badly, and the tire can break. If you feel it slide, let go for a moment, and press again.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- And now the most important part: when do you give up? If you cross the trees much too fast. If a third of the runway is gone, and you still float. If you are not sure. Then do not try to save it. Full power, and go around.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings; Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area IV, Task F, Short-Field Approach and Landing_
- Decide early, best before you are over the runway. Because at the other end, there are trees again, and you need room to climb over them. A go around is not a mistake. It is a good decision, and the examiner sees it like this, too. Fly the pattern once more, and do it better.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings; Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area IV, Task F, Short-Field Approach and Landing_
- You float over the short runway. One third of it is already behind you, and the wheels are not down. What do you do? Push the airplane down? Or full power, and go around?
- Full power, and go around. The runway will not get longer. Now press Study: there, you fly the takeoff over the trees yourself.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings; Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area IV, Task F, Short-Field Approach and Landing_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 13.26 s | 3D: after touchdown, from behind | "The main wheels are down, right behind your point. Now you must stop, and fast. The end of the runway comes closer. What do your hands and your feet do?" |
| 2 | TEACH | 12.76 s | 19.54 s | 3D from the side: the Cessna brakes hard | "Let the nose wheel come down. Then step hard on both brakes, and pull the wheel all the way back. Why pull? The airplane leans forward when it brakes. Your pull puts the weight back on the main wheels. And they are the ones with the brakes." |
| 3 | CUES | 31.80 s | 16.62 s | A drawing: a wheel that turns, and a wheel that slides and leaves a black line | "Hard, but not too hard. A wheel that stands still slides over the runway. Then it brakes badly, and the tire can break. If you feel it slide, let go for a moment, and press again." |
| 4 | WARN | 47.92 s | 19.22 s | 3D: over the short runway, still in the air; three lines | "And now the most important part: when do you give up? If you cross the trees much too fast. If a third of the runway is gone, and you still float. If you are not sure. Then do not try to save it. Full power, and go around." |
| 5 | LIST | 66.64 s | 22.50 s | 3D from the seat: over the short runway, the trees at its end | "Decide early, best before you are over the runway. Because at the other end, there are trees again, and you need room to climb over them. A go around is not a mistake. It is a good decision, and the examiner sees it like this, too. Fly the pattern once more, and do it better." |
| 6 | LIST | 88.64 s | 27.57 s | A question about the flight; the choices: Push the airplane down; Full power, go around. The answer: Full power, go around | "You float over the short runway. One third of it is already behind you, and the wheels are not down. What do you do? Push the airplane down? Or full power, and go around?" "Full power, and go around. The runway will not get longer. Now press Study: there, you fly the takeoff over the trees yourself." |
| 7 | END | 115.72 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "shortLand", "ground": "short", "play": [[0, "touch-.4"], [13.26, "touch+2.4"]], "views": [{"t": 0, "mode": "chase", "d": 1.3}], "words": [{"t": [4.969, 13.26], "text": "Now stop, and fast", "xy": [960, 130], "kind": "big hot", "fs": 84}], "duration": 13.61}
```

### Shot 2: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "shortLand", "ground": "short", "play": [[0, "nose"], [19.54, "stop-1"]], "views": [{"t": 0, "mode": "side", "d": 1.1, "sx": 0.15}], "cards": [{"type": "keysq", "box": [1050, 180, 800], "t": 0.05, "fs": 58, "rows": [{"k": "brake", "t": 3.798, "text": "Hard on both brakes"}, {"k": "yoke", "t": 5.823, "text": "Pull all the way back"}]}], "words": [{"t": [12.698, 19.54], "text": "More weight on the main wheels", "xy": [1440, 690], "kind": "big", "fs": 50}], "duration": 19.89}
```

### Shot 3: CUES, demo `rxf`

```json
{"flat": "sky", "train": "Training only", "marks": [{"type": "html", "t": [0.05, 16.62], "svg": "<rect y=\"750\" width=\"1920\" height=\"330\" fill=\"#59636B\"/><rect y=\"750\" width=\"1920\" height=\"10\" fill=\"#fff\"/><g transform=\"translate(560 560)\"><circle r=\"190\" fill=\"#23303B\"/><circle r=\"104\" fill=\"#E6EDF1\"/><circle r=\"26\" fill=\"#23303B\"/><path d=\"M104 0L0 0\" stroke=\"#23303B\" stroke-width=\"12\"/><path d=\"M52 90L0 0\" stroke=\"#23303B\" stroke-width=\"12\"/><path d=\"M-52 90L0 0\" stroke=\"#23303B\" stroke-width=\"12\"/><path d=\"M-104 0L0 0\" stroke=\"#23303B\" stroke-width=\"12\"/><path d=\"M-52 -90L0 0\" stroke=\"#23303B\" stroke-width=\"12\"/><path d=\"M52 -90L0 0\" stroke=\"#23303B\" stroke-width=\"12\"/><path d=\"M-150 -236a280 280 0 0 1 300 0\" fill=\"none\" stroke=\"#1E7A46\" stroke-width=\"16\"/><path d=\"M168 -262l-6 50l-44 -26z\" fill=\"#1E7A46\"/></g>"}, {"type": "html", "t": [3.473, 16.62], "svg": "<rect x=\"700\" y=\"752\" width=\"620\" height=\"16\" fill=\"#0E151B\"/><g transform=\"translate(1360 560)\"><circle r=\"190\" fill=\"#23303B\"/><circle r=\"104\" fill=\"#E6EDF1\"/><circle r=\"26\" fill=\"#23303B\"/></g>"}], "words": [{"t": [0.3, 16.62], "text": "It still turns: good", "xy": [560, 215], "kind": "big", "fs": 54}, {"t": [3.473, 16.62], "text": "It slides: bad", "xy": [1360, 215], "kind": "big hot", "fs": 54}, {"t": [12.873, 16.62], "text": "Let go for a moment, press again", "xy": [960, 930], "kind": "big", "fs": 62}], "duration": 16.97}
```

### Shot 4: WARN, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "shortOff", "ground": "short", "play": [[0, "off+1"], [19.22, "end"]], "views": [{"t": 0, "mode": "quarter", "d": 1.4, "sx": 0.18}], "cards": [{"type": "checks", "box": [1040, 170, 820], "t": 4.314, "fs": 54, "items": [{"t": 4.914, "name": "Much too fast", "ok": false, "vt": 4.914}, {"t": 7.889, "name": "A third is gone, still in the air", "ok": false, "vt": 7.889}, {"t": 11.689, "name": "Not sure", "ok": false, "vt": 11.689}]}], "words": [{"t": [15.689, 19.22], "text": "Full power, go around", "xy": [1450, 740], "kind": "big hot", "fs": 60}], "duration": 19.57}
```

### Shot 5: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "shortLand", "ground": "short", "play": [[0, "fifty-7"], [22.5, "fifty+2"]], "views": [{"t": 0, "mode": "seat", "sp": -2}], "words": [{"t": [1.42, 5.171], "text": "Decide early", "xy": [960, 130], "kind": "big hot", "fs": 88}, {"t": [10.421, 22.5], "text": "A go-around is a good decision", "xy": [960, 130], "kind": "big", "fs": 72}], "duration": 22.85}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "shortLand", "ground": "short", "play": [[0, "fifty+1"], [27.575, "touch-.5"]], "views": [{"t": 0, "mode": "chase", "d": 1.4, "tilt": 3, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 9.574, "text": "Push the airplane down"}, {"t": 11.549, "text": "Full power, go around"}], "pick": {"t": 16.835, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [14.18, 16.635], "fs": 32, "a": 14.18, "b": 16.635, "text": "Your turn"}], "duration": 27.925}
```

