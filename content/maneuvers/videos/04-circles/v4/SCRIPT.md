# mn-4-v4: S-turns over a road

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-4-v4
- Module 4, video 4 of 5: How to
- Title: S-turns over a road
- Target length: 2:00
- Made: 1:57.705 (117.705 s), 269 words of narration as spoken (268 as captioned, numbers as numerals), mix -16.1 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Here is a straight road, and the wind blows across it. You fly over the road, with the wind behind you. And then you draw a big letter S over it: a half circle on this side, a half circle on the other side. The idea is the same as before: fast means steep, slow means shallow.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 7, Ground Reference Maneuvers_
- The first half circle. You cross the road, wind behind you, fast over the ground. So: a steep bank, right away. Then you turn against the wind, and you get slower. So the bank gets less and less.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 7, Ground Reference Maneuvers_
- And now the most important moment. When you come back to the road, the wings are level, and the nose points straight across it. Exactly over the road, one turn ends, and the other one begins. So you start to roll out early, before the road.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 7, Ground Reference Maneuvers; Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area V, Task B, Ground Reference Maneuvers_
- The second half circle, to the other side. Now you begin against the wind, slowly. So: a shallow bank first. Then the wind comes behind you, you get faster, and the bank must grow. At the road: level again.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 7, Ground Reference Maneuvers_
- Did you fly it well? Look at the two halves. Both should be equally big. If one is bigger, you had too little bank there. And the altitude: did it stay within 100 feet? That is what the examiner looks at.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 7, Ground Reference Maneuvers; Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area V, Task B, Ground Reference Maneuvers_
- You reach the road again, and your wings are still banked. Is that right? Or should they be level now?
- They should be level, with the nose straight across the road. You began the roll out too late. Next: the whole circle, and then you fly it.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 7, Ground Reference Maneuvers_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 23.84 s | 3D from above: the road, and the way of the Cessna in two half circles | "Here is a straight road, and the wind blows across it. You fly over the road, with the wind behind you. And then you draw a big letter S over it: a half circle on this side, a half circle on the other side. The idea is the same as before: fast means steep, slow means shallow." |
| 2 | TEACH | 23.34 s | 17.46 s | 3D from above: the first half circle with bank and groundspeed | "The first half circle. You cross the road, wind behind you, fast over the ground. So: a steep bank, right away. Then you turn against the wind, and you get slower. So the bank gets less and less." |
| 3 | RULE | 40.30 s | 20.16 s | 3D: over the road with level wings | "And now the most important moment. When you come back to the road, the wings are level, and the nose points straight across it. Exactly over the road, one turn ends, and the other one begins. So you start to roll out early, before the road." |
| 4 | TEACH | 59.96 s | 18.34 s | 3D from above: the second half circle | "The second half circle, to the other side. Now you begin against the wind, slowly. So: a shallow bank first. Then the wind comes behind you, you get faster, and the bank must grow. At the road: level again." |
| 5 | LIST | 77.80 s | 17.40 s | 3D from above: the whole S | "Did you fly it well? Look at the two halves. Both should be equally big. If one is bigger, you had too little bank there. And the altitude: did it stay within 100 feet? That is what the examiner looks at." |
| 6 | LIST | 94.70 s | 21.25 s | A question about the flight; the choices: That is right; They should be level. The answer: They should be level | "You reach the road again, and your wings are still banked. Is that right? Or should they be level now?" "They should be level, with the nose straight across the road. You began the roll out too late. Next: the whole circle, and then you fly it." |
| 7 | END | 115.45 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "sturn", "ground": "practice", "wind": [270, 15], "play": [[0, "road0-6"], [23.84, "road2+2"]], "views": [{"t": 0, "mode": "top", "c": [0, 480], "h": 2300, "lean": 14, "yaw": -90, "sx": 0}], "size": 13, "windy": {"at": [0, 480], "span": 3300, "up": 300, "len": 130, "w": 7, "k": 5}, "lines": [{"t": 0, "path": [[0, -1500, 0], [0, 2500, 0]], "w": 16, "o": 0.9}], "ways": [{"t": [0, null], "live": true, "ground": true, "w": 15}], "words": [{"t": [0, null], "text": "Wind", "p": [-900, -1050, 0], "num": "↓", "nt": 0}, {"t": [9.896, 23.84], "text": "S-turns", "xy": [960, 110], "kind": "big hot", "fs": 84}], "duration": 24.19}
```

### Shot 2: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "sturn", "ground": "practice", "wind": [270, 15], "play": [[0, "road0-2"], [7.463, "road0+2"], [17.46, "road1-1"]], "views": [{"t": 0, "mode": "top", "c": [270, -470], "h": 1680, "lean": 12, "yaw": -90, "sx": 0.13}], "size": 10, "windy": {"at": [0, 480], "span": 3300, "up": 300, "len": 130, "w": 7, "k": 5}, "lines": [{"t": 0, "path": [[0, -1500, 0], [0, 2500, 0]], "w": 16, "o": 0.9}], "ways": [{"t": [0, null], "live": true, "ground": true, "w": 15}], "words": [{"t": [0, null], "text": "Wind", "p": [-900, -1050, 0], "num": "↓", "nt": 0}, {"t": [8.213, 10.813], "text": "Steep at first", "xy": [760, 130], "kind": "big hot", "fs": 72}, {"t": [13.938, 17.46], "text": "Then less and less", "xy": [760, 130], "kind": "big", "fs": 72}], "cards": [{"type": "hud", "box": [1390, 180, 450], "t": 0.05, "fs": 64, "cols": 1, "items": ["bank", "gs"], "hot": []}], "duration": 17.81}
```

### Shot 3: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "sturn", "ground": "practice", "wind": [270, 15], "play": [[0, "road1-5"], [5.904, "road1+1.2"], [10.429, "road1+1.5"], [20.16, "road1+2.7"]], "views": [{"t": 0, "mode": "chase", "d": 1.6, "tilt": 10}], "size": 1, "windy": {"at": [0, 480], "span": 3300, "up": 300, "len": 130, "w": 7, "k": 5}, "lines": [{"t": 0, "path": [[0, -1500, 0], [0, 2500, 0]], "w": 16, "o": 0.9}], "ways": [{"t": [0, null], "live": true, "ground": true, "w": 15}], "words": [{"t": [0, null], "text": "Wind", "p": [-900, -1050, 0], "num": "↓", "nt": 0}, {"t": [5.804, 12.254], "text": "Over the road: wings level", "xy": [960, 130], "kind": "big hot", "fs": 80}, {"t": [12.154, 20.16], "text": "One turn ends, the next begins", "xy": [960, 130], "kind": "big", "fs": 76}], "duration": 20.51}
```

### Shot 4: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "sturn", "ground": "practice", "wind": [270, 15], "play": [[0, "road1"], [18.34, "road2+.5"]], "views": [{"t": 0, "mode": "top", "c": [-250, 610], "h": 1640, "lean": 12, "yaw": -90, "sx": 0.13}], "size": 10, "windy": {"at": [0, 480], "span": 3300, "up": 300, "len": 130, "w": 7, "k": 5}, "lines": [{"t": 0, "path": [[0, -1500, 0], [0, 2500, 0]], "w": 16, "o": 0.9}], "ways": [{"t": [0, null], "live": true, "ground": true, "w": 15}], "words": [{"t": [0, null], "text": "Wind", "p": [-900, -1050, 0], "num": "↓", "nt": 0}, {"t": [8.194, 10.444], "text": "Shallow at first", "xy": [600, 950], "kind": "big hot", "fs": 72}, {"t": [13.294, 18.34], "text": "Then more and more", "xy": [600, 950], "kind": "big", "fs": 72}], "cards": [{"type": "hud", "box": [1390, 180, 450], "t": 0.05, "fs": 64, "cols": 1, "items": ["bank", "gs"], "hot": []}], "duration": 18.69}
```

### Shot 5: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "sturn", "ground": "practice", "wind": [270, 15], "play": [[0, "road2-3"], [17.4, "road3+1"]], "views": [{"t": 0, "mode": "top", "c": [0, 570], "h": 2400, "lean": 14, "yaw": -90}], "size": 13, "windy": {"at": [0, 480], "span": 3300, "up": 300, "len": 130, "w": 7, "k": 5}, "lines": [{"t": 0, "path": [[0, -1500, 0], [0, 2500, 0]], "w": 16, "o": 0.9}], "ways": [{"t": [0, null], "live": true, "ground": true, "w": 15}], "words": [{"t": [0, null], "text": "Wind", "p": [-900, -1050, 0], "num": "↓", "nt": 0}, {"t": [4.468, 6.718], "text": "Both halves equally big", "xy": [960, 110], "kind": "big", "fs": 72}, {"t": [6.618, 9.968], "text": "Too big? Too little bank", "xy": [960, 110], "kind": "big", "fs": 72}, {"t": [9.868, 17.4], "text": "Altitude: 100 feet", "xy": [960, 110], "kind": "big hot", "fs": 76}], "duration": 17.75}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "sturn", "ground": "practice", "wind": [270, 15], "play": [[0, "road1-6"], [21.255, "road1+3"]], "views": [{"t": 0, "mode": "top", "c": [60, -20], "h": 1200, "lean": 12, "yaw": -90, "sx": 0.18}], "size": 9, "windy": {"at": [0, 480], "span": 3300, "up": 300, "len": 130, "w": 7, "k": 5}, "lines": [{"t": 0, "path": [[0, -1500, 0], [0, 2500, 0]], "w": 16, "o": 0.9}], "ways": [{"t": [0, null], "live": true, "ground": true, "w": 15}], "words": [{"t": [0, null], "text": "Wind", "p": [-900, -1050, 0], "num": "↓", "nt": 0}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 5.049, "text": "That is right"}, {"t": 6.274, "text": "They should be level"}], "pick": {"t": 10.775, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [8.12, 10.575], "fs": 32, "a": 8.12, "b": 10.575, "text": "Your turn"}], "duration": 21.605}
```

