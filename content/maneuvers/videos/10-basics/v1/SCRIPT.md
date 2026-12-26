# mn-10-v1: There are only four things

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-10-v1
- Module 10, video 1 of 5: Start here
- Title: There are only four things
- Target length: 2:00
- Made: 1:55.833 (115.833 s), 239 words of narration as spoken (239 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- The first flight can feel like too much. The wheel, the pedals, the instruments, the radio. So here is the good news. Everything that an airplane does is made of only four things. Learn these four, and you can fly.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Basic Flight Maneuvers_
- Number one: straight and level. The wings are level, so the heading stays. The nose stays where it is, so the altitude stays. You do this most of the time, on every flight.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Basic Flight Maneuvers_
- Number two: the turn. You bank the wings, and the airplane flies around. Not the nose makes the turn. The bank makes it.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Basic Flight Maneuvers_
- Number three: the climb. The nose goes a little higher, and the engine gives full power. The power lifts you, not your hands.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Basic Flight Maneuvers_
- And number four: the descent. Less power, and the nose a little lower. The airplane goes down slowly, as if it rolled down a long, soft hill.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Basic Flight Maneuvers_
- Now look at a whole flight. After the takeoff: a climb. Then a turn. Then straight and level. Another turn, and a descent to the runway. Four things, one after another. Even the hardest exercise in this section is only a mix of them.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Basic Flight Maneuvers_
- One question. The heading goes from north to east, and the altitude does not change. Which of the four is it? Straight and level? Or a turn?
- A turn. The altitude stays, but the heading changes. Next: how you fly straight, and why that is harder than it looks.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Basic Flight Maneuvers_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 18.76 s | 3D: the Cessna flies over the fields | "The first flight can feel like too much. The wheel, the pedals, the instruments, the radio. So here is the good news. Everything that an airplane does is made of only four things. Learn these four, and you can fly." |
| 2 | TEACH | 18.26 s | 15.38 s | 3D from behind: heading and altitude do not change | "Number one: straight and level. The wings are level, so the heading stays. The nose stays where it is, so the altitude stays. You do this most of the time, on every flight." |
| 3 | TEACH | 33.14 s | 11.82 s | 3D: the Cessna banks to the right and turns | "Number two: the turn. You bank the wings, and the airplane flies around. Not the nose makes the turn. The bank makes it." |
| 4 | TEACH | 44.46 s | 11.40 s | 3D from the side: the nose comes up, the altitude grows | "Number three: the climb. The nose goes a little higher, and the engine gives full power. The power lifts you, not your hands." |
| 5 | TEACH | 55.36 s | 13.32 s | 3D from the side: less power, the airplane goes down slowly | "And number four: the descent. Less power, and the nose a little lower. The airplane goes down slowly, as if it rolled down a long, soft hill." |
| 6 | LIST | 68.18 s | 21.82 s | 3D from above: once around the airport; the four things light up one after another | "Now look at a whole flight. After the takeoff: a climb. Then a turn. Then straight and level. Another turn, and a descent to the runway. Four things, one after another. Even the hardest exercise in this section is only a mix of them." |
| 7 | LIST | 89.50 s | 24.57 s | A question about the flight; the choices: Straight and level; A turn. The answer: A turn | "One question. The heading goes from north to east, and the altitude does not change. Which of the four is it? Straight and level? Or a turn?" "A turn. The altitude stays, but the heading changes. Next: how you fly straight, and why that is harder than it looks." |
| 8 | END | 113.58 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "level", "ground": "practice", "play": [[0, 2], [18.76, 14]], "views": [{"t": 0, "mode": "quarter", "d": 1.3, "drift": {"yaw": 3}}], "words": [{"t": [13.144, 18.76], "text": "Only four things", "xy": [960, 130], "kind": "big hot", "fs": 84}], "duration": 19.11}
```

### Shot 2: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "level", "ground": "practice", "play": [[0, 4], [15.38, 16]], "views": [{"t": 0, "mode": "chase", "d": 1.2, "sx": 0.1}], "cards": [{"type": "hud", "box": [1360, 180, 480], "t": 0.05, "fs": 70, "cols": 1, "items": [{"k": "hdg", "t": 5.198}, {"k": "alt", "t": 8.973}], "hot": []}], "words": [{"t": [2.198, 15.38], "text": "1. Straight and level", "xy": [700, 130], "kind": "big", "fs": 80}], "duration": 15.73}
```

### Shot 3: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "turn", "ground": "practice", "play": [[0, "in-.6"], [11.82, "steady+6"]], "views": [{"t": 0, "mode": "quarter", "d": 1.3}], "words": [{"t": [2.218, 7.143], "text": "2. The turn", "xy": [960, 130], "kind": "big", "fs": 84}, {"t": [9.268, 11.82], "text": "The bank makes the turn", "xy": [960, 130], "kind": "big hot", "fs": 80}], "duration": 12.17}
```

### Shot 4: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "climb", "ground": "practice", "play": [[0, "nose-.5"], [11.4, "up+6"]], "views": [{"t": 0, "mode": "side", "d": 1.3, "sx": 0.1}], "cards": [{"type": "hud", "box": [1360, 180, 480], "t": 0.05, "fs": 70, "cols": 1, "items": ["alt", "thr"], "hot": []}], "words": [{"t": [2.173, 7.698], "text": "3. The climb", "xy": [700, 130], "kind": "big", "fs": 84}, {"t": [7.598, 11.4], "text": "The power lifts you", "xy": [700, 130], "kind": "big hot", "fs": 76}], "duration": 11.75}
```

### Shot 5: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "descend", "ground": "practice", "play": [[0, "down-.5"], [13.32, "down+11"]], "views": [{"t": 0, "mode": "side", "d": 1.3, "sx": 0.1}], "cards": [{"type": "hud", "box": [1360, 180, 480], "t": 0.05, "fs": 70, "cols": 1, "items": ["alt", "thr"], "hot": []}], "words": [{"t": [2.354, 13.32], "text": "4. The descent", "xy": [700, 130], "kind": "big", "fs": 84}], "duration": 13.67}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "pattern", "ground": "port", "play": [[0, "off+3"], [6.298, "cross-1"], [7.673, "down+4"], [9.823, "base-1"], [21.82, "lined+8"]], "views": [{"t": 0, "mode": "quarter", "d": 1.7, "sx": 0.16}, {"t": 7.623, "mode": "chase", "d": 1.7, "sx": 0.16}, {"t": 9.773, "mode": "quarter", "d": 1.7, "sx": 0.16}], "cards": [{"type": "letters", "box": [1130, 200, 720], "t": 0.05, "fs": 60, "rows": [{"k": "1", "name": "Climb", "t": 5.073}, {"k": "2", "name": "Turn", "t": 6.198}, {"k": "3", "name": "Straight and level", "t": 7.573}, {"k": "4", "name": "Turn, and descent", "t": 9.723}]}], "duration": 22.17}
```

### Shot 7: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "turn", "ground": "practice", "play": [[0, "steady"], [24.575, "out"]], "views": [{"t": 0, "mode": "chase", "d": 1.45, "sx": 0.04}], "cards": [{"type": "hud", "box": [70, 170, 420], "t": 0.05, "fs": 58, "cols": 1, "items": ["hdg", "alt"], "hot": []}, {"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 9.343, "text": "Straight and level"}, {"t": 10.793, "text": "A turn"}], "pick": {"t": 14.795, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [12.14, 14.595], "fs": 32, "a": 12.14, "b": 14.595, "text": "Your turn"}], "duration": 24.925}
```

