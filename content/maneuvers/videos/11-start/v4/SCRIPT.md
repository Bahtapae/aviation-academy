# mn-11-v4: The last check, and the yellow lines

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-11-v4
- Module 11, video 4 of 5: Step by step
- Title: The last check, and the yellow lines
- Target length: 2:00
- Made: 1:59.875 (119.875 s), 263 words of narration as spoken (257 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.9 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- You come to the runway. Across the taxiway you see four yellow lines. Two are solid, and two are broken. This is the hold line. Behind it, an airplane may land at any moment. If you come from the solid side, you must stop.  
  _Source: Aeronautical Information Manual 2-3-5, Holding Position Markings; Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area II, Task D, Taxiing_
- And the whole airplane must stop there, not only the nose. You may go on when the tower says so. At an airport without a tower, you look, and you decide.  
  _Source: Aeronautical Information Manual 2-3-5, Holding Position Markings_
- Now you test everything once more. It is called the run-up. Set the brakes. Then move the wheel and the pedals, all the way, and look outside. Wheel to the left: the left aileron must go up. If it goes down, somebody has connected it wrong. Then you do not fly.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 2, Ground Operations; Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area II, Task F, Before Takeoff Check_
- Next, the engine. In this Cessna: 1,800 turns in a minute. The engine has two ignitions, called magnetos. You turn one off, then the other. Each time, the engine gets a little slower. A little is good. It shows that both work. More than 150, and you stay on the ground.  
  _Source: Cessna 172S Information Manual (Revision 5, July 2004), section 4, Normal Procedures; Airplane Flying Handbook, FAA-H-8083-3C, chapter 2, Ground Operations_
- And while you look at all the needles, look outside again and again. Do the brakes still hold? Airplanes have rolled over the hold line, because everybody looked inside. Then throttle back, trim, flaps, radio, doors. Read the list, line by line.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 2, Ground Operations; Cessna 172S Information Manual (Revision 5, July 2004), section 4, Normal Procedures_
- You turn the wheel to the right. Which aileron must go up? The left one? Or the right one?
- The right one. That wing goes down, and the airplane rolls right. Next: the last words before the takeoff.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 2, Ground Operations; Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 6, Flight Controls (trim, adverse yaw)_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | RULE | 0.00 s | 20.21 s | 3D: the Cessna rolls to the hold line and stops before the solid lines | "You come to the runway. Across the taxiway you see four yellow lines. Two are solid, and two are broken. This is the hold line. Behind it, an airplane may land at any moment. If you come from the solid side, you must stop." |
| 2 | RULE | 19.71 s | 12.93 s | 3D from closer: the propeller stands before the solid lines | "And the whole airplane must stop there, not only the nose. You may go on when the tower says so. At an airport without a tower, you look, and you decide." |
| 3 | CUES | 32.14 s | 22.45 s | 3D from behind: the wheel to the left, the left aileron goes up | "Now you test everything once more. It is called the run-up. Set the brakes. Then move the wheel and the pedals, all the way, and look outside. Wheel to the left: the left aileron must go up. If it goes down, somebody has connected it wrong. Then you do not fly." |
| 4 | TEACH | 54.10 s | 25.07 s | 3D: the engine at 1,800 RPM; the number falls a little and comes back, two times | "Next, the engine. In this Cessna: 1,800 turns in a minute. The engine has two ignitions, called magnetos. You turn one off, then the other. Each time, the engine gets a little slower. A little is good. It shows that both work. More than 150, and you stay on the ground." |
| 5 | WARN | 78.67 s | 20.77 s | 3D from the seat: the panel, then the view to the runway | "And while you look at all the needles, look outside again and again. Do the brakes still hold? Airplanes have rolled over the hold line, because everybody looked inside. Then throttle back, trim, flaps, radio, doors. Read the list, line by line." |
| 6 | LIST | 98.94 s | 19.18 s | A question about the flight; the choices: The left one; The right one. The answer: The right one | "You turn the wheel to the right. Which aileron must go up? The left one? Or the right one?" "The right one. That wing goes down, and the airplane rolls right. Next: the last words before the takeoff." |
| 7 | END | 117.62 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "taxi", "ground": "port", "play": [[0, "hold-9"], [18.291, "hold+.5"], [20.212, "hold+1"]], "views": [{"t": 0, "mode": "free", "p": [-66, -26, 17], "look": [-38, 12, 0], "fov": 52}], "words": [{"t": [7.016, 9.991], "text": "2 solid, 2 broken", "xy": [960, 130], "kind": "big", "fs": 84}, {"t": [10.616, 15.841], "text": "The hold line", "xy": [960, 130], "kind": "big hot", "fs": 92}, {"t": [17.891, 20.212], "text": "Solid side: stop", "xy": [960, 130], "kind": "big hot", "fs": 88}], "duration": 20.562}
```

### Shot 2: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "taxi", "ground": "port", "play": [[0, "hold+1"], [12.932, "hold+2.5"]], "views": [{"t": 0, "mode": "free", "p": [-60, -4, 7], "look": [-46, 12, 0.5], "fov": 44}], "words": [{"t": [1.455, 5.499], "text": "The whole airplane", "xy": [960, 130], "kind": "big hot", "fs": 80}, {"t": [6.324, 12.932], "text": "Wait for the tower", "xy": [960, 130], "kind": "big", "fs": 80}], "duration": 13.282}
```

### Shot 3: CUES, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"x": -52, "y": 12, "up": 0, "hdg": 90, "ias": 0, "gs": 0, "vs": 0, "alpha": 0, "rpm": 1000, "thr": 0.08, "gnd": 2, "trk": 90}, "poses": [{"t": 0, "x": -52, "y": 12, "up": 0, "hdg": 90, "ias": 0, "gs": 0, "vs": 0, "alpha": 0, "rpm": 1000, "thr": 0.08, "gnd": 2, "trk": 90}, {"t": 12.074, "ail": -1, "d": 1.1}, {"t": 15.874, "ail": 0, "d": 1}], "ground": "port", "views": [{"t": 0, "mode": "rear", "d": 0.74, "tilt": 8}], "words": [{"t": [3.699, 7.249], "text": "The run-up", "xy": [960, 130], "kind": "big", "fs": 88}, {"t": [13.349, 15.974], "text": "Wheel left: left aileron up", "xy": [960, 130], "kind": "big hot", "fs": 72}, {"t": [13.549, 15.974], "text": "Up", "p": "left", "dy": -60}], "duration": 22.802}
```

### Shot 4: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"x": -52, "y": 12, "up": 0, "hdg": 90, "ias": 0, "gs": 0, "vs": 0, "alpha": 0, "rpm": 1000, "thr": 0.08, "gnd": 2, "trk": 90}, "poses": [{"t": 0, "x": -52, "y": 12, "up": 0, "hdg": 90, "ias": 0, "gs": 0, "vs": 0, "alpha": 0, "rpm": 1000, "thr": 0.08, "gnd": 2, "trk": 90}, {"t": 3.893, "rpm": 1800, "thr": 0.35, "d": 1.2}, {"t": 11.193, "rpm": 1700, "d": 0.5}, {"t": 11.668, "rpm": 1800, "d": 0.35}, {"t": 12.318, "rpm": 1710, "d": 0.5}, {"t": 16.643, "rpm": 1800, "d": 0.4}], "ground": "port", "views": [{"t": 0, "mode": "front", "d": 0.95, "yaw": -30, "sx": 0.1}], "cards": [{"type": "hud", "box": [1360, 180, 480], "t": 0.05, "fs": 88, "cols": 1, "items": ["rpm"], "hot": []}], "words": [{"t": [4.093, 7.118], "text": "1,800 RPM", "xy": [690, 130], "kind": "big hot", "fs": 88}, {"t": [8.118, 16.743], "text": "Two ignitions: test both", "xy": [690, 130], "kind": "big", "fs": 68}, {"t": [20.493, 25.072], "text": "More than 150 down: do not fly", "xy": [690, 130], "kind": "big hot", "fs": 58}], "duration": 25.422}
```

### Shot 5: WARN, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"x": -52, "y": 12, "up": 0, "hdg": 90, "ias": 0, "gs": 0, "vs": 0, "alpha": 0, "rpm": 1000, "thr": 0.08, "gnd": 2, "trk": 90}, "poses": [{"t": 0, "x": -52, "y": 12, "up": 0, "hdg": 90, "ias": 0, "gs": 0, "vs": 0, "alpha": 0, "rpm": 1000, "thr": 0.08, "gnd": 2, "trk": 90}], "ground": "port", "views": [{"t": 0, "mode": "seat", "sp": -19, "sy": 1}, {"t": 2.903, "mode": "seat", "sp": -5, "sy": 2, "glide": 0.8}, {"t": 12.653, "mode": "chase", "d": 1.2, "tilt": 8, "sx": 0.17}], "cards": [{"type": "checks", "box": [1090, 220, 760], "t": 12.653, "fs": 58, "items": [{"t": 12.653, "name": "Throttle back", "ok": true, "vt": 12.653}, {"t": 14.053, "name": "Trim, flaps", "ok": true, "vt": 14.053}, {"t": 15.428, "name": "Radio, doors", "ok": true, "vt": 15.428}]}], "words": [{"t": [3.003, 12.753], "text": "Look outside, again and again", "xy": [960, 130], "kind": "big hot", "fs": 70}], "duration": 21.122}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"x": -52, "y": 12, "up": 0, "hdg": 90, "ias": 0, "gs": 0, "vs": 0, "alpha": 0, "rpm": 1000, "thr": 0.08, "gnd": 2, "trk": 90}, "poses": [{"t": 0, "x": -52, "y": 12, "up": 0, "hdg": 90, "ias": 0, "gs": 0, "vs": 0, "alpha": 0, "rpm": 1000, "thr": 0.08, "gnd": 2, "trk": 90}, {"t": 10.208, "ail": 1, "d": 1}], "ground": "port", "views": [{"t": 0, "mode": "rear", "d": 1.0, "tilt": 8, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 5.044, "text": "The left one"}, {"t": 6.119, "text": "The right one"}], "pick": {"t": 10.208, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [7.555, 10.008], "fs": 32, "a": 7.555, "b": 10.008, "text": "Your turn"}], "duration": 19.535}
```

