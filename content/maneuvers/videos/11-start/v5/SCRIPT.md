# mn-11-v5: Say it out loud

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-11-v5
- Module 11, video 5 of 5: The why
- Title: Say it out loud
- Target length: 2:00
- Made: 1:59.976 (119.976 s), 276 words of narration as spoken (270 as captioned, numbers as numerals), mix -16.1 LUFS, true peak -1.9 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- You are ready. The next minute will be fast and loud. If something goes wrong then, there is no time to think. So think now, while it is quiet. And say it out loud, even if you are alone. Pilots call this the takeoff briefing.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 2, Ground Operations_
- First: what do I do? Normal takeoff, runway 36. The wind is from 340, with 8 knots. I raise the nose at 55 knots. Three short sentences. And then look: is this really runway 36? The number on the ground, the sign, and your compass must say the same.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 2, Ground Operations; Cessna 172S Information Manual (Revision 5, July 2004), section 4, Normal Procedures_
- Second: what if something is wrong on the runway? The engine sounds strange, a door opens, a deer runs out. Say: before 55 knots, I close the throttle, and I stop. Then your hand will do it, without a question.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 2, Ground Operations; Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs_
- Third: what if the engine stops in the air? Say: I lower the nose, and I land straight ahead. Not back to the runway. You are too low for that turn. The nose goes down first, because without the engine, you lose your speed in seconds.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 2, Ground Operations; Airplane Flying Handbook, FAA-H-8083-3C, chapter 18, Emergency Procedures (flight into a cloud by mistake)_
- That is all. What I do, what stops me, and what I do if the engine stops. 20 seconds of talking. Do not make it longer, or one day you will leave it out. And if there is an instructor beside you, say who flies.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 2, Ground Operations_
- You roll with 40 knots, and a door opens. What do you do? Close the throttle and stop? Or take off, and close the door in the air?
- Close the throttle, and stop. You said it before, so now it is easy. Next: the takeoff.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 2, Ground Operations; Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 19.11 s | 3D: the Cessna waits in front of the runway | "You are ready. The next minute will be fast and loud. If something goes wrong then, there is no time to think. So think now, while it is quiet. And say it out loud, even if you are alone. Pilots call this the takeoff briefing." |
| 2 | LIST | 18.61 s | 24.51 s | 3D from the seat on the runway; the three sentences | "First: what do I do? Normal takeoff, runway 36. The wind is from 340, with 8 knots. I raise the nose at 55 knots. Three short sentences. And then look: is this really runway 36? The number on the ground, the sign, and your compass must say the same." |
| 3 | RULE | 42.62 s | 18.87 s | 3D from the side: the takeoff roll | "Second: what if something is wrong on the runway? The engine sounds strange, a door opens, a deer runs out. Say: before 55 knots, I close the throttle, and I stop. Then your hand will do it, without a question." |
| 4 | RULE | 60.99 s | 19.29 s | 3D: after lift off, the land in front of the airplane | "Third: what if the engine stops in the air? Say: I lower the nose, and I land straight ahead. Not back to the runway. You are too low for that turn. The nose goes down first, because without the engine, you lose your speed in seconds." |
| 5 | LIST | 79.78 s | 18.35 s | Three lines: what I do, what stops me, engine out | "That is all. What I do, what stops me, and what I do if the engine stops. 20 seconds of talking. Do not make it longer, or one day you will leave it out. And if there is an instructor beside you, say who flies." |
| 6 | LIST | 97.62 s | 20.60 s | A question about the flight; the choices: Close the throttle, and stop; Take off, and close it later. The answer: Close the throttle, and stop | "You roll with 40 knots, and a door opens. What do you do? Close the throttle and stop? Or take off, and close the door in the air?" "Close the throttle, and stop. You said it before, so now it is easy. Next: the takeoff." |
| 7 | END | 117.73 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "taxi", "ground": "port", "play": [[0, "hold+.5"], [19.109, "hold+3"]], "views": [{"t": 0, "mode": "quarter", "d": 1.2, "drift": {"yaw": 3}}], "words": [{"t": [8.872, 11.822], "text": "Think now", "xy": [960, 130], "kind": "big", "fs": 88}, {"t": [16.647, 19.109], "text": "The takeoff briefing", "xy": [960, 130], "kind": "big hot", "fs": 84}], "duration": 19.459}
```

### Shot 2: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalOff", "ground": "port", "play": [[0, 0.2]], "views": [{"t": 0, "mode": "seat", "sp": -5, "sy": 2, "sx": 0.1}], "cards": [{"type": "letters", "box": [1010, 200, 850], "t": 0.05, "fs": 60, "rows": [{"k": "1", "name": "Runway 36, normal", "t": 2.44}, {"k": "2", "name": "Wind 340 at 8", "t": 5.79}, {"k": "3", "name": "Nose up at 55 knots", "t": 9.765}]}], "words": [{"t": [16.34, 24.509], "text": "Really runway 36?", "xy": [1435, 860], "kind": "big hot", "fs": 68}], "duration": 24.859}
```

### Shot 3: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalOff", "ground": "port", "play": [[0, "go"], [18.869, "rotate-1"]], "views": [{"t": 0, "mode": "side", "d": 1.35, "sx": 0.1}], "cards": [{"type": "hud", "box": [1360, 180, 480], "t": 0.05, "fs": 84, "cols": 1, "items": ["ias"], "hot": []}], "words": [{"t": [12.337, 18.869], "text": "Throttle closed, stop", "xy": [690, 130], "kind": "big hot", "fs": 72}], "duration": 19.219}
```

### Shot 4: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalOff", "ground": "port", "play": [[0, "off+2"], [19.289, "off+13"]], "views": [{"t": 0, "mode": "chase", "d": 1.4, "tilt": 6}], "words": [{"t": [1.393, 3.818], "text": "Engine out in the air?", "xy": [960, 130], "kind": "big", "fs": 80}, {"t": [4.518, 7.943], "text": "Nose down, land ahead", "xy": [960, 130], "kind": "big hot", "fs": 80}, {"t": [7.843, 19.289], "text": "Do not turn back", "xy": [960, 130], "kind": "big", "fs": 80}], "duration": 19.639}
```

### Shot 5: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "taxi", "ground": "port", "play": [[0, "hold+.5"], [18.349, "hold+3"]], "views": [{"t": 0, "mode": "chase", "d": 1.3, "sx": 0.18, "tilt": 6}], "cards": [{"type": "letters", "box": [1080, 230, 780], "t": 0.05, "fs": 64, "rows": [{"k": "1", "name": "What I do", "t": 2.087}, {"k": "2", "name": "What stops me", "t": 3.062}, {"k": "3", "name": "If the engine stops", "t": 4.287}]}], "words": [{"t": [7.262, 18.349], "text": "20 seconds", "xy": [1470, 140], "kind": "big hot", "fs": 80}], "duration": 18.699}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalOff", "ground": "port", "play": [[0, "go"], [20.601, "rotate-3"]], "views": [{"t": 0, "mode": "quarter", "d": 1.4, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 5.397, "text": "Close the throttle, and stop"}, {"t": 7.647, "text": "Take off, and close it later"}], "pick": {"t": 13.305, "i": 0}}, {"type": "turn", "box": [1050, 830, 640], "t": [10.834, 13.105], "fs": 32, "a": 10.834, "b": 13.105, "text": "Your turn"}], "duration": 20.951}
```

