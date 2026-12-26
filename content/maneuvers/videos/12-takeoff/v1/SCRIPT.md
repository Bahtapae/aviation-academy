# mn-12-v1: Which end, and which way?

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-12-v1
- Module 12, video 1 of 5: Start here
- Title: Which end, and which way?
- Target length: 2:00
- Made: 1:55.733 (115.733 s), 252 words of narration as spoken (241 as captioned, numbers as numerals), mix -16.1 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- A runway has two ends, and you can take off from both. So where do you begin? You do not look at the runway. You look at the wind. An airplane takes off into the wind. Always, when it can.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs_
- Why? The wing does not know how fast the wheels turn. It only feels the air. If the wind blows into your face with 10 knots, the wing already has 10 knots, and you have not moved yet. That is a present.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs_
- So you lift off earlier. You need less runway. The wheels turn slower. And you climb steeper over everything that stands behind the runway. With the wind behind you, all of this is the other way around, and the runway gets very short.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs_
- The runway has a big number. It is the direction, without the last zero. Runway 36 goes to 360 degrees, exactly north. Runway 09 goes to 90 degrees, east. If the wind comes from the north, you take runway 36.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs; Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 5, Aerodynamics of Flight (load factor, ground effect, stalls)_
- You are on the runway, on the white line. One last look. The number in front of you says 36. Does your heading indicator say about 360? If not, you may be on the wrong runway. It has happened, even to airline pilots.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 2, Ground Operations; Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs_
- The wind comes from the south. Which runway do you take? 36, to the north? Or 18, to the south?
- 18. You take off to the south, into the wind. Next: full power.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 16.16 s | 3D from high above: the runway with the wind from the north | "A runway has two ends, and you can take off from both. So where do you begin? You do not look at the runway. You look at the wind. An airplane takes off into the wind. Always, when it can." |
| 2 | TEACH | 15.66 s | 18.24 s | 3D from the side: the Cessna stands on the runway, the wind blows from the front: airspeed 10, groundspeed 0 | "Why? The wing does not know how fast the wheels turn. It only feels the air. If the wind blows into your face with 10 knots, the wing already has 10 knots, and you have not moved yet. That is a present." |
| 3 | LIST | 33.40 s | 20.30 s | 3D from the side of the runway: the takeoff into the wind | "So you lift off earlier. You need less runway. The wheels turn slower. And you climb steeper over everything that stands behind the runway. With the wind behind you, all of this is the other way around, and the runway gets very short." |
| 4 | RULE | 53.20 s | 23.10 s | 3D from above: the number 36 at the beginning of the runway | "The runway has a big number. It is the direction, without the last zero. Runway 36 goes to 360 degrees, exactly north. Runway 09 goes to 90 degrees, east. If the wind comes from the north, you take runway 36." |
| 5 | RULE | 75.80 s | 20.62 s | 3D from the seat on the runway; the heading indicator | "You are on the runway, on the white line. One last look. The number in front of you says 36. Does your heading indicator say about 360? If not, you may be on the wrong runway. It has happened, even to airline pilots." |
| 6 | LIST | 95.92 s | 18.05 s | A question about the flight; the choices: Runway 36, to the north; Runway 18, to the south. The answer: Runway 18, to the south | "The wind comes from the south. Which runway do you take? 36, to the north? Or 18, to the south?" "18. You take off to the south, into the wind. Next: full power." |
| 7 | END | 113.47 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalOff", "ground": "port", "wind": [350, 12], "play": [[0, "go"], [16.16, "go+.1"]], "views": [{"t": 0, "mode": "top", "c": [-60, 600], "h": 1750, "lean": 26}], "size": 9, "windy": {"at": [0, 600], "span": 1700, "up": 60, "len": 90, "w": 4.5, "k": 4}, "words": [{"t": [2.66, 6.885], "text": "Two ends", "xy": [960, 130], "kind": "big", "fs": 88}, {"t": [12.01, 16.16], "text": "Into the wind", "xy": [960, 130], "kind": "big hot", "fs": 92}], "duration": 16.51}
```

### Shot 2: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"x": 0, "y": 60, "up": 0, "hdg": 0, "ias": 10, "gs": 0, "vs": 0, "alpha": 0, "rpm": 900, "thr": 0.08, "gnd": 2, "trk": 0}, "poses": [{"t": 0, "x": 0, "y": 60, "up": 0, "hdg": 0, "ias": 10, "gs": 0, "vs": 0, "alpha": 0, "rpm": 900, "thr": 0.08, "gnd": 2, "trk": 0}], "ground": "port", "views": [{"t": 0, "mode": "side", "d": 1.35, "sx": 0.16}], "wind": [360, 10], "windy": {"at": [0, 60], "span": 60, "up": 9, "len": 7, "w": 0.3, "k": 2}, "cards": [{"type": "hud", "box": [1330, 180, 510], "t": 0.05, "fs": 66, "cols": 1, "items": [{"k": "ias", "t": 7.298}, {"k": "gs", "t": 7.298}], "hot": []}], "words": [{"t": [5.098, 7.398], "text": "The wing only feels the air", "xy": [660, 130], "kind": "big hot", "fs": 68}, {"t": [15.473, 18.24], "text": "10 knots, for free", "xy": [660, 130], "kind": "big", "fs": 76}], "duration": 18.59}
```

### Shot 3: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalOff", "ground": "port", "wind": [360, 10], "play": [[0, "rotate-2"], [20.3, "fifty+2"]], "views": [{"t": 0, "mode": "side", "d": 1.75, "sx": 0.2, "tilt": 3}], "cards": [{"type": "letters", "box": [1090, 190, 770], "t": 0.05, "fs": 56, "rows": [{"k": "1", "name": "You lift off earlier", "t": 1.42}, {"k": "2", "name": "Less runway", "t": 3.121}, {"k": "3", "name": "Slower wheels", "t": 5.096}, {"k": "4", "name": "A steeper climb", "t": 7.246}]}], "duration": 20.65}
```

### Shot 4: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"x": 0, "y": 8, "up": 0, "hdg": 0, "ias": 0, "gs": 0, "vs": 0, "alpha": 0, "rpm": 1000, "thr": 0.08, "gnd": 2, "trk": 0}, "poses": [{"t": 0, "x": 0, "y": 8, "up": 0, "hdg": 0, "ias": 0, "gs": 0, "vs": 0, "alpha": 0, "rpm": 1000, "thr": 0.08, "gnd": 2, "trk": 0}], "ground": "port", "views": [{"t": 0, "mode": "free", "p": [-6, -34, 26], "look": [0, 34, 0], "fov": 50}], "words": [{"t": [3.471, 17.446], "text": "36: direction 360°", "xy": [960, 130], "kind": "big hot", "fs": 80}, {"t": [17.346, 23.1], "text": "Wind from the north: runway 36", "xy": [960, 130], "kind": "big", "fs": 68}], "duration": 23.45}
```

### Shot 5: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalOff", "ground": "port", "play": [[0, 0.2]], "views": [{"t": 0, "mode": "seat", "sp": -5, "sy": 2, "sx": 0.17}], "cards": [{"type": "gauge", "box": [1210, 230, 600], "t": 9.178, "fs": 32, "k": "hi"}], "words": [{"t": [4.553, 9.378], "text": "One last look", "xy": [960, 130], "kind": "big", "fs": 88}, {"t": [11.003, 20.62], "text": "Runway 36: heading 360", "xy": [660, 130], "kind": "big hot", "fs": 68}], "duration": 20.97}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalOff", "ground": "port", "wind": [180, 12], "play": [[0, 0.2]], "views": [{"t": 0, "mode": "top", "c": [-60, 600], "h": 1750, "lean": 26, "sx": 0.2}], "size": 9, "windy": {"at": [0, 600], "span": 1700, "up": 60, "len": 90, "w": 4.5, "k": 4}, "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 6.286, "text": "Runway 36, to the north"}, {"t": 8.211, "text": "Runway 18, to the south"}], "pick": {"t": 11.935, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [9.28, 11.735], "fs": 32, "a": 9.28, "b": 11.735, "text": "Your turn"}], "duration": 18.405}
```

