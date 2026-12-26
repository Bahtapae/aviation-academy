# mn-5-v1: Much too high

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-5-v1
- Module 5, video 1 of 5: Start here
- Title: Much too high
- Target length: 2:00
- Made: 2:00.116 (120.116 s), 268 words of narration as spoken (254 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- You are on the way to the runway, and something is wrong. The runway is already close, but you are still 1,100 feet high. The power is at idle. And today, the flaps do not work. What now?  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- The first idea: you wait, and glide on. That is a flat way down. The wheels touch the runway 1,800 feet behind its beginning. On a short runway, that is too far. There is not enough room to stop.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- The second idea: push the nose down. Now the height goes away. But it does not disappear. It becomes speed. Look: 97 knots, and you want about 65 for the landing. This airplane does not want to land. It floats.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- The third idea is the forward slip. One wing goes down, and your foot pushes the nose to the other side. Now the airplane flies a little sideways. The air hits its whole side. That is a lot of drag. So you come down fast, but you do not get faster.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- Here are the numbers of our Cessna. A normal glide: about 850 feet down in every minute. In the slip: about 1,650. That is almost twice as fast. And the speed? 70 knots, before and after.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- You are too high, and you have no flaps. You want to come down quickly, but not get faster. What do you do? Push the nose down? Or fly a forward slip?
- The forward slip. It turns your height into drag, not into speed. Next: which wing, and which foot?  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 17.53 s | 3D: from behind, high above the runway ahead | "You are on the way to the runway, and something is wrong. The runway is already close, but you are still 1,100 feet high. The power is at idle. And today, the flaps do not work. What now?" |
| 2 | CUES | 17.03 s | 18.45 s | 3D: the Cessna glides along the runway and touches down far behind the beginning | "The first idea: you wait, and glide on. That is a flat way down. The wheels touch the runway 1,800 feet behind its beginning. On a short runway, that is too far. There is not enough room to stop." |
| 3 | CUES | 34.98 s | 20.19 s | 3D: the Cessna dives at the runway; the speed grows | "The second idea: push the nose down. Now the height goes away. But it does not disappear. It becomes speed. Look: 97 knots, and you want about 65 for the landing. This airplane does not want to land. It floats." |
| 4 | RULE | 54.67 s | 21.57 s | 3D: from in front, one wing low, the nose turned away | "The third idea is the forward slip. One wing goes down, and your foot pushes the nose to the other side. Now the airplane flies a little sideways. The air hits its whole side. That is a lot of drag. So you come down fast, but you do not get faster." |
| 5 | TEACH | 75.74 s | 20.33 s | 3D from the side: the glide, then the slip, with the vertical speed | "Here are the numbers of our Cessna. A normal glide: about 850 feet down in every minute. In the slip: about 1,650. That is almost twice as fast. And the speed? 70 knots, before and after." |
| 6 | LIST | 95.56 s | 22.80 s | A question about the flight; the choices: Push the nose down; Fly a forward slip. The answer: Fly a forward slip | "You are too high, and you have no flaps. You want to come down quickly, but not get faster. What do you do? Push the nose down? Or fly a forward slip?" "The forward slip. It turns your height into drag, not into speed. Next: which wing, and which foot?" |
| 7 | END | 117.87 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "slip", "ground": "strip", "wind": [270, 8], "play": [[0, "slip-2.4"], [17.529, "slip-.4"]], "views": [{"t": 0, "mode": "chase", "d": 1.6, "tilt": 7}], "words": [{"t": [7.178, 12.778], "text": "1,100 feet: too high", "xy": [960, 130], "kind": "big", "fs": 84}, {"t": [13.653, 17.529], "text": "No flaps", "xy": [960, 130], "kind": "big hot", "fs": 84}], "duration": 17.879}
```

### Shot 2: CUES, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "highGlide", "ground": "strip", "play": [[0, "low-4"], [7.287, "touch-1.6"], [18.449, "touch+1.3"]], "views": [{"t": 0, "mode": "free", "p": [70, 480, 15], "follow": true, "fov": 22}], "words": [{"t": [2.387, 7.287], "text": "1: Glide on", "xy": [960, 130], "kind": "big", "fs": 84}, {"t": [9.137, 18.449], "text": "1,800 feet too far", "xy": [960, 130], "kind": "big hot", "fs": 84}], "duration": 18.799}
```

### Shot 3: CUES, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "highDive", "ground": "strip", "play": [[0, "dive+3"], [8.138, "dive+16"], [15.463, "flare-1"], [20.189, "touch-.6"]], "views": [{"t": 0, "mode": "side", "d": 1.35, "sx": 0.12}, {"t": 15.413, "mode": "free", "p": [-66, 45, 9], "follow": true, "fov": 42, "sx": 0.08}], "cards": [{"type": "hud", "box": [1390, 180, 450], "t": 0.05, "fs": 64, "cols": 1, "items": ["ias", "agl"], "hot": [{"t": [8.138, null], "k": "ias"}]}], "words": [{"t": [2.263, 8.138], "text": "2: Nose down", "xy": [640, 130], "kind": "big", "fs": 80}, {"t": [8.038, 20.189], "text": "Height becomes speed", "xy": [640, 130], "kind": "big hot", "fs": 72}], "duration": 20.539}
```

### Shot 4: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "slip", "ground": "strip", "wind": [270, 8], "play": [[0, "slip-.5"], [9.292, "slip+4.5"], [21.569, "straight-1"]], "views": [{"t": 0, "mode": "front", "d": 1.35, "sx": 0.1}], "words": [{"t": [2.392, 4.017], "text": "The forward slip", "xy": [1440, 130], "kind": "big hot", "fs": 80}, {"t": [3.917, 9.292], "text": "One wing down", "xy": [1440, 130], "kind": "big", "fs": 72}, {"t": [11.242, 17.267], "text": "A little sideways: much drag", "xy": [1360, 130], "kind": "big", "fs": 60}, {"t": [17.167, 21.569], "text": "Fast down, same speed", "xy": [1400, 130], "kind": "big hot", "fs": 68}], "duration": 21.919}
```

### Shot 5: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "slip", "ground": "strip", "wind": [270, 8], "play": [[0, "straight+22"], [9.007, "straight+31"], [9.037, "slip+6"], [20.329, "straight-1"]], "views": [{"t": 0, "mode": "quarter", "d": 1.3, "sx": 0.15}], "cards": [{"type": "hud", "box": [1330, 200, 520], "t": 0.05, "fs": 58, "cols": 1, "items": ["vs", "ias"], "hot": [{"t": [10.337, null], "k": "vs"}, {"t": [16.837, null], "k": "ias"}]}], "words": [{"t": [3.337, 9.137], "text": "Normal glide", "xy": [640, 130], "kind": "big", "fs": 80}, {"t": [9.037, 20.329], "text": "Forward slip", "xy": [640, 130], "kind": "big hot", "fs": 80}], "duration": 20.679}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "slip", "ground": "strip", "wind": [270, 8], "play": [[0, "slip+2"], [22.801, "straight-1"]], "views": [{"t": 0, "mode": "chase", "d": 1.4, "tilt": 5, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 8.348, "text": "Push the nose down"}, {"t": 10.023, "text": "Fly a forward slip"}], "pick": {"t": 14.645, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [12.174, 14.445], "fs": 32, "a": 12.174, "b": 14.445, "text": "Your turn"}], "duration": 23.151}
```

