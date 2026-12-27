# mn-17-v2: The engine burns

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-17-v2
- Module 17, video 2 of 5: Step by step
- Title: The engine burns
- Target length: 2:00
- Made: 1:59.445 (119.445 s), 260 words of narration as spoken (258 as captioned, numbers as numerals), mix -16.1 LUFS, true peak -1.9 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Smoke comes out of the engine. Then flames. This is rare. But if it happens, you have to know what to do, without looking for a page. A fire needs three things: fuel, air, and heat. You cannot take the air away. But you can take the fuel.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 18, Emergency Procedures (fires); Cessna 172S Information Manual (Revision 5, July 2004), section 3, Emergency Procedures_
- So this is the order of the Cessna. Mixture: all the way out. Fuel valve: pull it, closed. Fuel pump: off. Now the engine stops. That is what you want. Then the master switch, off. And the cabin heat, off, so that no smoke comes in.  
  _Source: Cessna 172S Information Manual (Revision 5, July 2004), section 3, Emergency Procedures_
- Then the nose down, to 100 knots. The wind can blow the flames out, like a candle. Do they still burn? Then go faster, but stay inside the limits. There is a speed where the fire has too much air, and dies.  
  _Source: Cessna 172S Information Manual (Revision 5, July 2004), section 3, Emergency Procedures; Airplane Flying Handbook, FAA-H-8083-3C, chapter 18, Emergency Procedures (fires)_
- The fire is out. The engine stands still. And now a thought comes: maybe it runs again? No. Never. Something is broken, and the fuel would run out again. The next fire would be worse. The engine stays off.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 18, Emergency Procedures (fires); Cessna 172S Information Manual (Revision 5, July 2004), section 3, Emergency Procedures_
- Now you are a glider. You know this from the section about judgment. 68 knots, the best glide. Look for a field, into the wind if you can. And land, without the engine. It is not nice. But you have practiced it.  
  _Source: Cessna 172S Information Manual (Revision 5, July 2004), section 3, Emergency Procedures; Airplane Flying Handbook, FAA-H-8083-3C, chapter 18, Emergency Procedures (fires)_
- The engine burns. What do you do first? Go faster? Or take the fuel away with the mixture?
- The mixture. Without fuel, the fire dies. The speed comes after. Next: a fire behind the panel, and a fire on the ground.  
  _Source: Cessna 172S Information Manual (Revision 5, July 2004), section 3, Emergency Procedures_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 20.72 s | 3D from the front: smoke, then flames under the nose | "Smoke comes out of the engine. Then flames. This is rare. But if it happens, you have to know what to do, without looking for a page. A fire needs three things: fuel, air, and heat. You cannot take the air away. But you can take the fuel." |
| 2 | LIST | 20.22 s | 21.02 s | 3D from the front: the steps one by one; the propeller stops | "So this is the order of the Cessna. Mixture: all the way out. Fuel valve: pull it, closed. Fuel pump: off. Now the engine stops. That is what you want. Then the master switch, off. And the cabin heat, off, so that no smoke comes in." |
| 3 | RULE | 40.74 s | 18.68 s | 3D from the side: the airplane dives, the flames get small and go out | "Then the nose down, to 100 knots. The wind can blow the flames out, like a candle. Do they still burn? Then go faster, but stay inside the limits. There is a speed where the fire has too much air, and dies." |
| 4 | WARN | 58.92 s | 18.64 s | 3D from the front: the propeller stands still, no flames | "The fire is out. The engine stands still. And now a thought comes: maybe it runs again? No. Never. Something is broken, and the fuel would run out again. The next fire would be worse. The engine stays off." |
| 5 | LIST | 77.06 s | 19.38 s | 3D from the side: the gliding Cessna, the propeller stands | "Now you are a glider. You know this from the section about judgment. 68 knots, the best glide. Look for a field, into the wind if you can. And land, without the engine. It is not nice. But you have practiced it." |
| 6 | LIST | 95.94 s | 21.75 s | A question about the flight; the choices: Go faster; Mixture out: no fuel. The answer: Mixture out: no fuel | "The engine burns. What do you do first? Go faster? Or take the fuel away with the mixture?" "The mixture. Without fuel, the fire dies. The speed comes after. Next: a fire behind the panel, and a fire on the ground." |
| 7 | END | 117.19 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "level", "ground": "practice", "play": [[0, 4], [20.72, 16]], "views": [{"t": 0, "mode": "front", "d": 1.15, "yaw": 14}], "fire": [[0.4, [0, 0.7], 2], [3.513, [0.9, 1], 1.2]], "words": [{"t": [11.038, 15.688], "text": "Fuel, air, heat", "xy": [960, 130], "kind": "big hot", "fs": 88}, {"t": [17.813, 20.72], "text": "Take the fuel away", "xy": [960, 130], "kind": "big", "fs": 88}], "duration": 21.07}
```

### Shot 2: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "descent", "ground": "practice", "play": [[0, "power"], [21.02, "fast"]], "views": [{"t": 0, "mode": "front", "d": 1.15, "yaw": 14, "sx": -0.17}], "fire": [[0, [0.9, 1], 0.1], [10.718, [0.5, 0.9], 3]], "over": [[10.418, {"rpm": 0}, 1.4]], "cards": [{"type": "letters", "box": [90, 150, 700], "t": 0.05, "fs": 54, "rows": [{"k": "1", "name": "Mixture: out", "t": 3.843}, {"k": "2", "name": "Fuel valve: closed", "t": 6.243}, {"k": "3", "name": "Fuel pump: off", "t": 8.843}, {"k": "4", "name": "Master switch: off", "t": 13.943}, {"k": "5", "name": "Cabin heat: off", "t": 16.118}]}], "duration": 21.37}
```

### Shot 3: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "descent", "ground": "practice", "play": [[0, "nose+2"], [18.68, "fast+7"]], "views": [{"t": 0, "mode": "left", "d": 1.15, "sx": 0.08}], "fire": [[0, [0.6, 0.9], 0.1], [8.373, [0.75, 1], 0.8], [15.748, [0, 0.3], 1.2]], "over": [[0, {"rpm": 0}, 0.01]], "cards": [{"type": "hud", "box": [1320, 180, 540], "t": 0.05, "fs": 84, "cols": 1, "items": ["ias"], "hot": []}], "words": [{"t": [2.673, 8.373], "text": "100 knots", "xy": [680, 130], "kind": "big hot", "fs": 96}, {"t": [9.898, 18.68], "text": "Still burning: faster", "xy": [680, 130], "kind": "big", "fs": 76}], "duration": 19.03}
```

### Shot 4: WARN, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "descent", "ground": "practice", "play": [[0, "fast+4"], [18.64, "level-1"]], "views": [{"t": 0, "mode": "front", "d": 1.05, "yaw": 14}], "over": [[0, {"rpm": 0}, 0.01]], "fire": [[0, [0, 0.25], 0.1], [2, [0, 0], 2]], "words": [{"t": [6.694, 8.419], "text": "Maybe it runs again?", "xy": [960, 130], "kind": "big", "fs": 80}, {"t": [8.319, 18.64], "text": "Never start it again", "xy": [960, 130], "kind": "big hot", "fs": 88}], "duration": 18.99}
```

### Shot 5: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "stretch", "ground": "practice", "play": [[0, 0], [19.38, 1.4]], "views": [{"t": 0, "mode": "left", "d": 1.3, "sx": 0.08}], "over": [[0, {"rpm": 0, "flaps": 0}, 0.01]], "words": [{"t": [6.449, 9.649], "text": "68 knots: best glide", "xy": [700, 130], "kind": "big hot", "fs": 80}, {"t": [9.549, 12.724], "text": "A field, into the wind", "xy": [700, 130], "kind": "big", "fs": 80}], "duration": 19.73}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "level", "ground": "practice", "play": [[0, 5], [21.755, 15]], "views": [{"t": 0, "mode": "front", "d": 1.3, "yaw": 14, "sx": 0.2}], "fire": [[0, [0.9, 1], 0.1]], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 4.194, "text": "Go faster"}, {"t": 5.394, "text": "Mixture out: no fuel"}], "pick": {"t": 10.695, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [8.04, 10.495], "fs": 32, "a": 8.04, "b": 10.495, "text": "Your turn"}], "duration": 22.105}
```

