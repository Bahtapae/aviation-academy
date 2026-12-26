# mn-7-v5: On the grass: hands off the brakes

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-7-v5
- Module 7, video 5 of 5: Your turn
- Title: On the grass: hands off the brakes
- Target length: 2:00
- Made: 1:56.633 (116.633 s), 271 words of narration as spoken (271 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- The main wheels roll on the wet grass. The nose wheel is still in the air. Keep it there! Pull more and more, as long as you can. It is the weakest wheel, and the first one to dig in. And as long as the nose is up, the wings still carry a part of the weight.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- What about the brakes? Leave them alone. Brakes push the nose down, into the soft ground. The nose wheel digs in, and the airplane can go over on its nose. And you do not need them. The grass stops you anyway, faster than you like.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- And the flaps? Leave them out for now. Do not look for the handle. Look outside, and keep the airplane straight. That is more important. You take care of the flaps later, on firm ground.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- Then the nose wheel comes down, slowly. A bit of power helps, so that it does not fall. And then? You know the first rule: do not stop. Roll on to firm ground, with the control wheel all the way back. Maybe you even need a lot of power for that.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- Here is everything about soft ground, in 4 lines. Keep rolling. Hold the nose wheel up. After the takeoff, stay low until you are fast. And for the landing, a little power, and no brakes.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs; Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- You have landed on the soft grass, and you are rolling. What do you do? Brake hard? Or hold the nose wheel up, and roll on?
- Hold the nose wheel up, and roll on to firm ground. Now press Study, and take off from the wet grass yourself.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 21.74 s | 3D from the side: rolling with the nose wheel in the air | "The main wheels roll on the wet grass. The nose wheel is still in the air. Keep it there! Pull more and more, as long as you can. It is the weakest wheel, and the first one to dig in. And as long as the nose is up, the wings still carry a part of the weight." |
| 2 | CUES | 21.24 s | 19.72 s | 3D from in front on the grass | "What about the brakes? Leave them alone. Brakes push the nose down, into the soft ground. The nose wheel digs in, and the airplane can go over on its nose. And you do not need them. The grass stops you anyway, faster than you like." |
| 3 | TEACH | 40.46 s | 15.80 s | 3D from behind: rolling straight | "And the flaps? Leave them out for now. Do not look for the handle. Look outside, and keep the airplane straight. That is more important. You take care of the flaps later, on firm ground." |
| 4 | TEACH | 55.76 s | 20.86 s | 3D: the Cessna rolls on over the grass | "Then the nose wheel comes down, slowly. A bit of power helps, so that it does not fall. And then? You know the first rule: do not stop. Roll on to firm ground, with the control wheel all the way back. Maybe you even need a lot of power for that." |
| 5 | LIST | 76.12 s | 17.30 s | Four lines beside the Cessna just above the grass | "Here is everything about soft ground, in 4 lines. Keep rolling. Hold the nose wheel up. After the takeoff, stay low until you are fast. And for the landing, a little power, and no brakes." |
| 6 | LIST | 92.92 s | 21.95 s | A question about the flight; the choices: Brake hard; Nose wheel up, roll on. The answer: Nose wheel up, roll on | "You have landed on the soft grass, and you are rolling. What do you do? Brake hard? Or hold the nose wheel up, and roll on?" "Hold the nose wheel up, and roll on to firm ground. Now press Study, and take off from the wet grass yourself." |
| 7 | END | 114.38 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "softLand", "ground": "soft", "play": [[0, "touch+1"], [21.74, "touch+7"]], "views": [{"t": 0, "mode": "side", "d": 1}], "words": [{"t": [7.218, 21.74], "text": "Keep the nose wheel up", "xy": [960, 130], "kind": "big hot", "fs": 84}], "duration": 22.09}
```

### Shot 2: CUES, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "softLand", "ground": "soft", "play": [[0, "touch+3"], [19.72, "end"]], "views": [{"t": 0, "mode": "front", "d": 1.05, "sx": 0.12}], "words": [{"t": [2.491, 13.041], "text": "No brakes", "xy": [1400, 130], "kind": "big hot", "fs": 88}, {"t": [14.841, 19.72], "text": "The grass stops you", "xy": [1400, 130], "kind": "big", "fs": 66}], "duration": 20.07}
```

### Shot 3: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "softLand", "ground": "soft", "play": [[0, "touch+4"], [15.8, "end"]], "views": [{"t": 0, "mode": "chase", "d": 1.15}], "words": [{"t": [2.339, 6.064], "text": "Flaps: later", "xy": [960, 130], "kind": "big", "fs": 84}, {"t": [5.964, 15.8], "text": "Look outside, stay straight", "xy": [960, 130], "kind": "big hot", "fs": 76}], "duration": 16.15}
```

### Shot 4: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "softOff", "ground": "soft", "play": [[0, 1.5], [20.86, 9]], "views": [{"t": 0, "mode": "rear", "d": 1.15}], "words": [{"t": [2.368, 8.018], "text": "The nose wheel comes down slowly", "xy": [960, 130], "kind": "big", "fs": 72}, {"t": [10.543, 20.86], "text": "Do not stop", "xy": [960, 130], "kind": "big hot", "fs": 92}], "duration": 21.21}
```

### Shot 5: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "softOff", "ground": "soft", "play": [[0, "off"], [17.3, "climb+3"]], "views": [{"t": 0, "mode": "quarter", "d": 1.25, "sx": 0.18}], "cards": [{"type": "letters", "box": [1040, 170, 820], "t": 0.05, "fs": 52, "rows": [{"k": "1", "name": "Keep rolling", "t": 5.191}, {"k": "2", "name": "Nose wheel up", "t": 6.566}, {"k": "3", "name": "Stay low until you are fast", "t": 10.216}, {"k": "4", "name": "Land with power, no brakes", "t": 13.941}]}], "duration": 17.65}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "softLand", "ground": "soft", "play": [[0, "touch+1"], [21.955, "touch+9"]], "views": [{"t": 0, "mode": "rear", "d": 1.15, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 5.879, "text": "Brake hard"}, {"t": 7.054, "text": "Nose wheel up, roll on"}], "pick": {"t": 12.675, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [10.02, 12.475], "fs": 32, "a": 10.02, "b": 12.475, "text": "Your turn"}], "duration": 22.305}
```

