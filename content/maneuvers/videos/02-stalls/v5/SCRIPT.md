# mn-2-v5: The nose that rises by itself, and the second stall

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-2-v5
- Module 2, video 5 of 5: Your turn
- Title: The nose that rises by itself, and the second stall
- Target length: 2:00
- Made: 1:57.505 (117.505 s), 262 words of narration as spoken (260 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- You are on final. You glide slowly, and you have set the trim for that. Trim is the small wheel that takes the pressure off your hand. So now, the trim holds the nose up for you. Now something is wrong, and you must go around. Full power!  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets); Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- Do you see it? Nobody pulls. But the power and the trim lift the nose, by themselves. Higher and higher. The speed falls, and the horn comes. This is the trim stall. It comes when you are low and very busy.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_
- So you must be stronger than the trim. Give power, and push the nose down at the same time. Push firmly. It can be heavy. When the airplane climbs safely, take the pressure away with the trim. And the flaps come up step by step.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets); Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- And the second stall? You had a stall. You pushed the nose down, the horn is quiet, good. But now, the ground looks big in the window. Everything in you wants to pull. And you pull, too early. The wing has no speed yet. It stalls a second time, and lower.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_
- So wait. Look at the speed. When it has come back, raise the nose gently. Yes, that costs you a few feet more. But a second stall costs much more, and you start it from lower down.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_
- Full power for a go-around. Which way will the nose go, all by itself? Up? Or down?
- Up. So push it down, and then trim. Now press Study. There, you stop a power-on stall with your own hands.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 20.40 s | 3D: the Cessna slow, then full power | "You are on final. You glide slowly, and you have set the trim for that. Trim is the small wheel that takes the pressure off your hand. So now, the trim holds the nose up for you. Now something is wrong, and you must go around. Full power!" |
| 2 | CUES | 19.90 s | 18.86 s | 3D: the nose rises, the speed falls | "Do you see it? Nobody pulls. But the power and the trim lift the nose, by themselves. Higher and higher. The speed falls, and the horn comes. This is the trim stall. It comes when you are low and very busy." |
| 3 | TEACH | 38.26 s | 20.06 s | 3D: the Cessna climbs safely; the hands | "So you must be stronger than the trim. Give power, and push the nose down at the same time. Push firmly. It can be heavy. When the airplane climbs safely, take the pressure away with the trim. And the flaps come up step by step." |
| 4 | SCENE | 57.82 s | 21.98 s | 3D: a stall, the nose down, a pull too early, the second stall | "And the second stall? You had a stall. You pushed the nose down, the horn is quiet, good. But now, the ground looks big in the window. Everything in you wants to pull. And you pull, too early. The wing has no speed yet. It stalls a second time, and lower." |
| 5 | RULE | 79.30 s | 16.70 s | 3D: the speed comes back, then the nose comes up | "So wait. Look at the speed. When it has come back, raise the nose gently. Yes, that costs you a few feet more. But a second stall costs much more, and you start it from lower down." |
| 6 | LIST | 95.50 s | 20.25 s | A question about the flight; the choices: Up; Down. The answer: Up | "Full power for a go-around. Which way will the nose go, all by itself? Up? Or down?" "Up. So push it down, and then trim. Now press Study. There, you stop a power-on stall with your own hands." |
| 7 | END | 115.25 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "trim", "ground": "practice", "play": [[0, "go-3"], [17.953, "go"], [20.4, "go+1.5"]], "views": [{"t": 0, "mode": "left", "d": 1.15}], "words": [{"t": [11.053, 14.378], "text": "The trim holds the nose up", "xy": [960, 130], "kind": "big", "fs": 76}, {"t": [17.853, 20.4], "text": "Full power!", "xy": [960, 130], "kind": "big hot", "fs": 92}], "duration": 20.75}
```

### Shot 2: CUES, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "trim", "ground": "practice", "play": [[0, "go+1"], [11.098, "horn"], [18.86, "horn+2"]], "views": [{"t": 0, "mode": "left", "d": 1.15, "sx": 0.13}], "cards": [{"type": "hud", "box": [1370, 150, 450], "t": 0.05, "fs": 66, "cols": 1, "items": ["pitch", "ias"], "hot": [{"t": [7.873, 9.723], "k": "pitch"}, {"t": [9.723, null], "k": "ias"}]}], "words": [{"t": [13.123, 18.86], "text": "Trim stall", "xy": [640, 130], "kind": "big hot", "fs": 92}], "duration": 19.21}
```

### Shot 3: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalOff", "ground": "strip", "play": [[0, "off+3"], [20.06, "end"]], "views": [{"t": 0, "mode": "chase", "d": 1.25, "sx": 0.18}], "cards": [{"type": "keysq", "box": [1010, 190, 840], "t": 0.05, "fs": 54, "rows": [{"k": "power", "t": 3.848, "text": "Full power"}, {"k": "yoke", "t": 4.898, "text": "Push the nose down, firmly"}, {"k": "trim", "t": 13.598, "text": "Then trim"}, {"k": "flaps", "t": 16.273, "text": "Flaps up, step by step"}]}], "duration": 20.41}
```

### Shot 4: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "second", "ground": "practice", "play": [[0, "stall-1"], [8.104, "early-.8"], [18.104, "again"], [21.98, "climb"]], "views": [{"t": 0, "mode": "left", "d": 1.25, "sx": 0.1}], "cards": [{"type": "hud", "box": [1390, 150, 430], "t": 0.05, "fs": 60, "cols": 1, "items": ["ias", "alt"], "hot": []}], "words": [{"t": [14.579, 18.104], "text": "Too early", "xy": [690, 130], "kind": "big", "fs": 84}, {"t": [18.004, 21.98], "text": "Secondary stall", "xy": [690, 130], "kind": "big hot", "fs": 84}], "duration": 22.33}
```

### Shot 5: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "powerOn", "ground": "practice", "play": [[0, "down+.5"], [16.7, "climb+5"]], "views": [{"t": 0, "mode": "left", "d": 1.25, "sx": 0.12}], "cards": [{"type": "hud", "box": [1370, 150, 450], "t": 0.05, "fs": 72, "cols": 1, "items": ["ias"], "hot": [{"t": [2.368, null], "k": "ias"}]}], "words": [{"t": [1.42, 3.918], "text": "Wait for the speed", "xy": [690, 130], "kind": "big", "fs": 80}, {"t": [5.093, 16.7], "text": "Then gently up", "xy": [690, 130], "kind": "big hot", "fs": 84}], "duration": 17.05}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "trim", "ground": "practice", "play": [[0, "go-2"], [11.315, "go"], [20.255, "horn"]], "views": [{"t": 0, "mode": "left", "d": 1.25, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 6.539, "text": "Up"}, {"t": 7.164, "text": "Down"}], "pick": {"t": 11.415, "i": 0}}, {"type": "turn", "box": [1050, 830, 640], "t": [8.36, 11.215], "fs": 32, "a": 8.36, "b": 11.215, "text": "Your turn"}], "duration": 20.605}
```

