# mn-17-v3: Smoke in the cabin, fire at the start

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-17-v3
- Module 17, video 3 of 5: Step by step
- Title: Smoke in the cabin, fire at the start
- Target length: 2:00
- Made: 1:59.900 (119.9 s), 269 words of narration as spoken (269 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.9 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- It smells of burned plastic. Thin smoke comes out between the instruments. The engine runs well. So this is not the engine. Most of the time, it is an electric wire. And what feeds an electric fire? Electricity.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 18, Emergency Procedures (fires); Cessna 172S Information Manual (Revision 5, July 2004), section 3, Emergency Procedures_
- So first: the master switch, off. Do not worry, the engine runs on. It makes its own spark. But your radio is dead now. Then close the vents, because fresh air feeds the fire. Then use the fire extinguisher. Aim low, at the bottom of the flames.  
  _Source: Cessna 172S Information Manual (Revision 5, July 2004), section 3, Emergency Procedures; Airplane Flying Handbook, FAA-H-8083-3C, chapter 18, Emergency Procedures (fires)_
- Is it out? Now you need air. The smoke and the powder are not good for you. So open the vents again. And then, land as soon as you can. Do not fly home. Do not turn the electricity on again, only to call somebody.  
  _Source: Cessna 172S Information Manual (Revision 5, July 2004), section 3, Emergency Procedures; Airplane Flying Handbook, FAA-H-8083-3C, chapter 18, Emergency Procedures (fires)_
- And now a strange one. You are still on the ground. It is cold, the engine does not want to start, and you pumped too much fuel. Suddenly, flames come out under the nose. What does everybody do? They stop, and jump out. That is wrong.  
  _Source: Cessna 172S Information Manual (Revision 5, July 2004), section 3, Emergency Procedures_
- Go on turning the starter! The engine sucks the flames in, with the extra fuel. If it starts, let it run for some minutes, then stop it, and have it checked. If it does not start: fuel off, everybody out, and use the extinguisher.  
  _Source: Cessna 172S Information Manual (Revision 5, July 2004), section 3, Emergency Procedures_
- In the air, it smells of burned plastic, and the engine runs well. What do you do first? The mixture out? Or the master switch off?
- The master switch. It is an electric fire, and the engine is fine. Now do the drill, and learn the order by heart.  
  _Source: Cessna 172S Information Manual (Revision 5, July 2004), section 3, Emergency Procedures_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 19.54 s | 3D from the seat: the panel | "It smells of burned plastic. Thin smoke comes out between the instruments. The engine runs well. So this is not the engine. Most of the time, it is an electric wire. And what feeds an electric fire? Electricity." |
| 2 | LIST | 19.04 s | 21.52 s | 3D from the side: the airplane flies on; the steps | "So first: the master switch, off. Do not worry, the engine runs on. It makes its own spark. But your radio is dead now. Then close the vents, because fresh air feeds the fire. Then use the fire extinguisher. Aim low, at the bottom of the flames." |
| 3 | RULE | 40.06 s | 18.46 s | 3D from behind: the airplane goes down to an airport | "Is it out? Now you need air. The smoke and the powder are not good for you. So open the vents again. And then, land as soon as you can. Do not fly home. Do not turn the electricity on again, only to call somebody." |
| 4 | CUES | 58.03 s | 19.62 s | 3D from the front, on the ground: flames under the nose | "And now a strange one. You are still on the ground. It is cold, the engine does not want to start, and you pumped too much fuel. Suddenly, flames come out under the nose. What does everybody do? They stop, and jump out. That is wrong." |
| 5 | RULE | 77.15 s | 19.06 s | 3D from the front: the engine starts and sucks the flames in | "Go on turning the starter! The engine sucks the flames in, with the extra fuel. If it starts, let it run for some minutes, then stop it, and have it checked. If it does not start: fuel off, everybody out, and use the extinguisher." |
| 6 | LIST | 95.71 s | 22.43 s | A question about the flight; the choices: Mixture out; Master switch off. The answer: Master switch off | "In the air, it smells of burned plastic, and the engine runs well. What do you do first? The mixture out? Or the master switch off?" "The master switch. It is an electric fire, and the engine is fine. Now do the drill, and learn the order by heart." |
| 7 | END | 117.64 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "level", "ground": "practice", "play": [[0, 5], [19.542, 17]], "views": [{"t": 0, "mode": "seat", "sp": -21, "sy": 1}], "words": [{"t": [3.75, 11.675], "text": "Smoke behind the panel", "xy": [960, 130], "kind": "big", "fs": 80}, {"t": [14.875, 19.542], "text": "It lives on electricity", "xy": [960, 130], "kind": "big hot", "fs": 80}], "duration": 19.892}
```

### Shot 2: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "level", "ground": "practice", "play": [[0, 6], [21.522, 19]], "views": [{"t": 0, "mode": "left", "d": 1.2, "sx": -0.17}], "cards": [{"type": "letters", "box": [90, 230, 720], "t": 0.05, "fs": 60, "rows": [{"k": "1", "name": "Master switch off", "t": 1.692}, {"k": "2", "name": "Close the vents", "t": 10.667}, {"k": "3", "name": "Extinguisher: aim low", "t": 14.892}]}], "words": [{"t": [4.417, 10.767], "text": "The engine runs on", "xy": [1330, 130], "kind": "big", "fs": 74}], "duration": 21.872}
```

### Shot 3: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalLand", "ground": "port", "play": [[0, 18], [18.462, 30]], "views": [{"t": 0, "mode": "chase", "d": 1.3, "tilt": 5}], "words": [{"t": [6.15, 8.45], "text": "Fire out: open the vents", "xy": [960, 130], "kind": "big hot", "fs": 80}, {"t": [9.125, 18.462], "text": "Land as soon as you can", "xy": [960, 130], "kind": "big", "fs": 80}], "duration": 18.812}
```

### Shot 4: CUES, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"x": -105, "y": 330, "up": 0, "hdg": 0, "ias": 0, "gs": 0, "vs": 0, "alpha": 0, "rpm": 0, "thr": 0, "gnd": 2, "trk": 0}, "poses": [{"t": 0, "x": -105, "y": 330, "up": 0, "hdg": 0, "ias": 0, "gs": 0, "vs": 0, "alpha": 0, "rpm": 0, "thr": 0, "gnd": 2, "trk": 0}, {"t": 0.3, "rpm": 150, "d": 0.4}], "ground": "port", "views": [{"t": 0, "mode": "front", "d": 0.95, "yaw": -20}], "fire": [[10.745, [0.8, 0.8], 1]], "words": [{"t": [9.17, 10.745], "text": "Too much fuel", "xy": [960, 130], "kind": "big", "fs": 84}, {"t": [17.545, 19.622], "text": "Do not stop!", "xy": [960, 130], "kind": "big hot", "fs": 96}], "duration": 19.972}
```

### Shot 5: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"x": -105, "y": 330, "up": 0, "hdg": 0, "ias": 0, "gs": 0, "vs": 0, "alpha": 0, "rpm": 150, "thr": 0.1, "gnd": 2, "trk": 0}, "poses": [{"t": 0, "x": -105, "y": 330, "up": 0, "hdg": 0, "ias": 0, "gs": 0, "vs": 0, "alpha": 0, "rpm": 150, "thr": 0.1, "gnd": 2, "trk": 0}, {"t": 7.244, "rpm": 1400, "d": 0.8}], "ground": "port", "views": [{"t": 0, "mode": "front", "d": 0.95, "yaw": -20}], "fire": [[0, [0.8, 0.8], 0.1], [3.169, [0.25, 0.6], 1.6], [7.644, [0, 0.15], 1]], "words": [{"t": [1.021, 7.344], "text": "Go on turning the starter", "xy": [960, 130], "kind": "big hot", "fs": 80}, {"t": [12.469, 19.062], "text": "No start: fuel off, everybody out", "xy": [960, 130], "kind": "big", "fs": 68}], "duration": 19.412}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "level", "ground": "practice", "play": [[0, 5], [22.433, 16]], "views": [{"t": 0, "mode": "seat", "sp": -19, "sy": 1, "sx": 0.12}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 7.55, "text": "Mixture out"}, {"t": 8.75, "text": "Master switch off"}], "pick": {"t": 13.172, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [10.741, 12.972], "fs": 32, "a": 10.741, "b": 12.972, "text": "Your turn"}], "duration": 22.783}
```

