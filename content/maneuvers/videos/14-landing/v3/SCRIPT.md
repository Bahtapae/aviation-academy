# mn-14-v3: Steady, or go around

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-14-v3
- Module 14, video 3 of 5: The why
- Title: Steady, or go around
- Target length: 2:00
- Made: 1:55.845 (115.845 s), 259 words of narration as spoken (253 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Ask an old pilot how to make a good landing. Most of them say: make a good approach. If everything is steady on the way down, the landing is nearly easy. If you are fighting all the way, it will be bad.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- What does steady mean? You are in line with the runway. You are on the right way down. The speed is right: not more than 5 knots too slow, or 10 too fast. The flaps are set. And you only make small corrections.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings; Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area IV, Task B, Normal Approach and Landing_
- And now a simple rule for you. At 300 feet above the ground, look at this list. Is everything steady? Then land. Is one thing wrong? Then go around. Do not say: maybe I can still save it.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- A go-around has an order. First, full power, and your right foot. Then the nose up, but not too high. You may have to push, because the trim is still set for the landing. Then the flaps back to 20 degrees. Now you climb, with 60 knots.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings; Cessna 172S Information Manual (Revision 5, July 2004), section 4, Normal Procedures_
- The rest of the flaps must wait. If you take them all in at once, so low, the airplane sinks back to the ground. First look at the altimeter. It goes up? Then 10 degrees. More height, more speed: then all the way in.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings; Cessna 172S Information Manual (Revision 5, July 2004), section 4, Normal Procedures_
- You are at 250 feet, with 82 knots, and still getting faster. You want to fly 65. Land? Or go around?
- Go around. With this speed, you would float over half of the runway. Next: the last 20 feet.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 17.46 s | 3D: a calm approach to the runway | "Ask an old pilot how to make a good landing. Most of them say: make a good approach. If everything is steady on the way down, the landing is nearly easy. If you are fighting all the way, it will be bad." |
| 2 | LIST | 16.96 s | 18.94 s | 3D from the seat; the list | "What does steady mean? You are in line with the runway. You are on the right way down. The speed is right: not more than 5 knots too slow, or 10 too fast. The flaps are set. And you only make small corrections." |
| 3 | RULE | 35.40 s | 17.72 s | 3D from the side: the airplane comes down to 300 feet | "And now a simple rule for you. At 300 feet above the ground, look at this list. Is everything steady? Then land. Is one thing wrong? Then go around. Do not say: maybe I can still save it." |
| 4 | LIST | 52.62 s | 21.14 s | 3D from the side: the go-around, step by step | "A go-around has an order. First, full power, and your right foot. Then the nose up, but not too high. You may have to push, because the trim is still set for the landing. Then the flaps back to 20 degrees. Now you climb, with 60 knots." |
| 5 | WARN | 73.26 s | 19.50 s | 3D from behind: the flaps come in step by step | "The rest of the flaps must wait. If you take them all in at once, so low, the airplane sinks back to the ground. First look at the altimeter. It goes up? Then 10 degrees. More height, more speed: then all the way in." |
| 6 | LIST | 92.26 s | 21.84 s | A question about the flight; the choices: Land; Go around. The answer: Go around | "You are at 250 feet, with 82 knots, and still getting faster. You want to fly 65. Land? Or go around?" "Go around. With this speed, you would float over half of the runway. Next: the last 20 feet." |
| 7 | END | 113.59 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalLand", "ground": "port", "play": [[0, 28], [17.46, 39]], "views": [{"t": 0, "mode": "chase", "d": 1.3, "tilt": 6}], "words": [{"t": [5.855, 17.46], "text": "Good approach, good landing", "xy": [960, 130], "kind": "big hot", "fs": 76}], "duration": 17.81}
```

### Shot 2: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalLand", "ground": "port", "play": [[0, 32], [18.94, 45]], "views": [{"t": 0, "mode": "seat", "sp": -3.5, "sy": 0, "zoom": 1.9, "sx": 0.17}], "cards": [{"type": "checks", "box": [1040, 170, 820], "t": 2.836, "fs": 52, "items": [{"t": 3.136, "name": "In line with the runway", "ok": true, "vt": 3.136}, {"t": 5.911, "name": "The right way down", "ok": true, "vt": 5.911}, {"t": 7.436, "name": "Speed: 5 slower, 10 faster", "ok": true, "vt": 7.436}, {"t": 13.536, "name": "Flaps set", "ok": true, "vt": 13.536}, {"t": 16.286, "name": "Small corrections", "ok": true, "vt": 16.286}]}], "duration": 19.29}
```

### Shot 3: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalLand", "ground": "port", "play": [[0, 15], [3.735, 17], [17.72, 31]], "views": [{"t": 0, "mode": "side", "d": 1.3, "sx": 0.1}], "cards": [{"type": "hud", "box": [1360, 180, 480], "t": 0.05, "fs": 84, "cols": 1, "items": ["agl"], "hot": []}], "words": [{"t": [3.735, 7.16], "text": "At 300 feet: decide", "xy": [680, 130], "kind": "big hot", "fs": 80}, {"t": [8.71, 10.085], "text": "All steady: land", "xy": [680, 130], "kind": "big", "fs": 76}, {"t": [11.51, 17.72], "text": "One thing wrong: go around", "xy": [680, 130], "kind": "big hot", "fs": 64}], "duration": 18.07}
```

### Shot 4: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "goAround", "ground": "port", "play": [[0, "go-1.5"], [3.654, "go"], [14.504, "flap20"], [21.14, "climb+4"]], "views": [{"t": 0, "mode": "left", "d": 1.25, "sx": -0.17}], "cards": [{"type": "letters", "box": [90, 190, 720], "t": 0.05, "fs": 54, "rows": [{"k": "1", "name": "Full power, right foot", "t": 3.554}, {"k": "2", "name": "Nose up, not too high", "t": 7.129}, {"k": "3", "name": "Flaps to 20°", "t": 14.404}, {"k": "4", "name": "60 knots, climb", "t": 17.304}]}], "duration": 21.49}
```

### Shot 5: WARN, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "goAround", "ground": "port", "play": [[0, "climb+3"], [11.844, "flap10"], [19.5, "flap0+4"]], "views": [{"t": 0, "mode": "quarter", "d": 1.25}], "words": [{"t": [3.794, 9.619], "text": "All at once: you sink", "xy": [960, 130], "kind": "big hot", "fs": 84}, {"t": [11.744, 19.5], "text": "Step by step", "xy": [960, 130], "kind": "big", "fs": 88}], "duration": 19.85}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalLand", "ground": "port", "play": [[0, 34], [21.835, 42]], "views": [{"t": 0, "mode": "chase", "d": 1.4, "tilt": 5, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 8.996, "text": "Land"}, {"t": 9.821, "text": "Go around"}], "pick": {"t": 13.855, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [11.2, 13.655], "fs": 32, "a": 11.2, "b": 13.655, "text": "Your turn"}], "duration": 22.185}
```

