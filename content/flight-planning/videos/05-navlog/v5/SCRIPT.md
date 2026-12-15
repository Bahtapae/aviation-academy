# fp-05-v5: Navigation log: five mistakes and a recap

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: fp-05-v5
- Module 5, video 5 of 5: Mistakes and recap
- Title: Navigation log: five mistakes and a recap
- Target length: 2:00
- Made: 1:58.767 (118.767 s), 250 words of narration as spoken (246 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Five navigation log mistakes, and how Step 10's replay catches them: it flies your log exactly, so any miss is the plan's.  
  _Source: Private Pilot ACS, FAA-S-ACS-6C, PA.VI.A (Pilotage and Dead Reckoning) S1, S6, R3_
- Mistake one: variation backwards. Adding 3 east instead of subtracting gives 347, not 341. Six degrees off, and the replay drifts away from the line. Catch it: east is least.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-8 (east is least, west is best; deviation)_
- Mistake two: correcting the wrong way for the wind. Turn the nose away from the wind, and the drift doubles. Catch it: wind from the left, subtract; from the right, add.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-16, and glossary, Wind correction angle_
- Mistake three: a magnetic wind with a true course. ATIS and ASOS give wind from magnetic north; forecasts aloft give it from true. Catch it: solve the triangle in true.  
  _Source: AIM (effective July 9, 2026, Change 3), 7-1 (METAR and TAF winds true; voice broadcasts magnetic); PHAK, FAA-H-8083-25C (2023), ch. 13, pp. 13-12 to 13-13 (winds aloft forecast: true direction)_
- Mistake four: forgetting the climb. It takes longer and burns more, so every time after it runs late. Catch it: the climb is the first line of the log.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-21 (the flight log, climb time added)_
- Mistake five: flying the plan without checking it. If Decatur comes up two minutes late, the rest of the trip will be late too. Catch it: note the real time at each checkpoint, work out the groundspeed you are really getting, and revise the times and fuel ahead.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-21 (the flight log, climb time added); Private Pilot ACS, FAA-S-ACS-6C, PA.VI.A (Pilotage and Dead Reckoning) S1, S6, R3_
- Remember the chain: true course, plus or minus wind correction, true heading; plus or minus variation, magnetic heading; plus or minus deviation, compass heading. East is least, west is best.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-20 (TC ± WCA = TH ± V = MH ± D = CH; the plotter); PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-8 (east is least, west is best; deviation)_
- Now try it yourself. Open Step 5, fill in the log, then fly it in Step 10 and see if every checkpoint shows up on time.

## Shot list

SCENE shots are 3D renders of the site's own Cessna model (models/c172s.glb) and the Section 3 airport, recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site's real components in demo mode with the practice scenario's data (planning/data/scenarios/practice-tqe-sux.json).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 11.44 s | 3D: the airplane in cruise, seen from behind | "Five navigation log mistakes, and how Step 10's replay catches them: it flies your log exactly, so any miss is the plan's." |
| 2 | TEACH | 10.94 s | 17.64 s | Step 10's real replay flying a log with variation added: the track drifts off the course line | "Mistake one: variation backwards. Adding 3 east instead of subtracting gives 347, not 341. Six degrees off, and the replay drifts away from the line. Catch it: east is least." |
| 3 | TEACH | 28.08 s | 40.90 s | Board: three more mistakes and their catches | "Mistake two: correcting the wrong way for the wind. Turn the nose away from the wind, and the drift doubles. Catch it: wind from the left, subtract; from the right, add." "Mistake three: a magnetic wind with a true course. ATIS and ASOS give wind from magnetic north; forecasts aloft give it from true. Catch it: solve the triangle in true." "Mistake four: forgetting the climb. It takes longer and burns more, so every time after it runs late. Catch it: the climb is the first line of the log." |
| 4 | SCENE | 68.48 s | 20.86 s | 3D: the airplane cruising toward the river valley and a small town; label Note the time | "Mistake five: flying the plan without checking it. If Decatur comes up two minutes late, the rest of the trip will be late too. Catch it: note the real time at each checkpoint, work out the groundspeed you are really getting, and revise the times and fuel ahead." |
| 5 | TEACH | 88.84 s | 17.36 s | Board: the heading chain | "Remember the chain: true course, plus or minus wind correction, true heading; plus or minus variation, magnetic heading; plus or minus deviation, compass heading. East is least, west is best." |
| 6 | SCENE | 105.70 s | 11.30 s | 3D: the crab from above, the airplane holding the line | "Now try it yourself. Open Step 5, fill in the log, then fly it in Step 10 and see if every checkpoint shows up on time." |
| 7 | END | 116.50 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `plane3d`

```json
{"place": {"x": -6000, "z": 600, "h": 900, "hdg": 0.05}, "fly": {"v": 55}, "prop": 2100, "load": {"seats": {"pilot": 1, "front": 1, "rearL": 1, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [-5, 2.6, -15], "at": [0, 1.0, 2], "fov": 40}, {"t": 11.44, "pos": [-2, 3.2, -12], "at": [0, 1.0, 2], "fov": 40}], "duration": 11.79, "scale": 0.75}
```

### Shot 2: TEACH, demo `tour`

```json
{"page": "#/10/fly", "keys": [{"t": 0, "view": {"sel": "#ychart", "pad": 12, "max": 2.4}, "spot": "#ychart", "move": 0.01}, {"t": 11.16, "do": [{"type": "slide", "sel": "#y-t", "from": 0, "to": 21, "dur": 5.0}]}, {"t": 15.64, "spot": "#ychart"}], "css": ".cite{visibility:hidden}#y-now,#y-verdict{visibility:hidden}", "store": {"v": 1, "scenario": "practice-tqe-sux", "scenarios": {"practice-tqe-sux": {"steps": {"5": {"entries": {"mh": "347", "t_decatur": "6", "f_decatur": "1.2", "t_lakeport": "6.5", "f_lakeport": "1.2", "t_sergeant-bluff": "2.4", "f_sergeant-bluff": "0.5", "t_SUX": "1.1", "f_SUX": "0.2"}}}}}}, "duration": 17.99}
```

### Shot 3: TEACH, demo `board`

```json
{"kicker": "Navigation log and E6B · Mistakes", "title": "Three more", "layout": "grid", "cols": 2, "items": [{"t": 1.98, "head": "Wrong way for the wind", "body": "The drift doubles", "tone": "no"}, {"t": 8.88, "head": "From the left, subtract; from the right, add", "tone": "ok"}, {"t": 14.83, "head": "A magnetic wind with a true course", "tone": "no"}, {"t": 25.47, "head": "Solve the triangle in true", "tone": "ok"}, {"t": 29.88, "head": "Forgetting the climb", "body": "Every time after it runs late", "tone": "no"}, {"t": 37.14, "head": "The climb is the first line", "tone": "ok"}], "duration": 41.25}
```

### Shot 4: SCENE, demo `plane3d`

```json
{"place": {"x": 400, "z": 3350, "h": 520, "hdg": 0}, "fly": {"v": 55}, "prop": 2100, "load": {"seats": {"pilot": 1, "front": 1, "rearL": 1, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [2.5, 6.5, -21], "at": [-10, -38, 150], "fov": 50}, {"t": 20.86, "pos": [-2.5, 7.5, -19], "at": [-14, -40, 150], "fov": 50}], "grade": "saturate(1.05) sepia(.05)", "labels": [{"t": [10.4, 20.86], "text": "Note the time, revise", "at": [0, 2.2, -1.0], "kind": "ok"}], "duration": 21.21, "scale": 0.75}
```

### Shot 5: TEACH, demo `board`

```json
{"kicker": "Navigation log and E6B · Recap", "title": "The chain", "layout": "list", "cols": 2, "items": [{"t": 3.1, "head": "True course"}, {"t": 5.48, "head": "± wind correction"}, {"t": 6.26, "head": "True heading"}, {"t": 8.72, "head": "± variation"}, {"t": 10.34, "head": "Magnetic heading"}, {"t": 12.86, "head": "± deviation"}, {"t": 13.98, "head": "Compass heading"}], "duration": 17.71}
```

### Shot 6: SCENE, demo `plane3d`

```json
{"world": true, "place": {"x": -1700, "z": 0, "h": 45, "hdg": 0.35}, "prop": 2100, "fly": {"v": 40.0, "drift": [0, -13.716]}, "load": {"seats": {"pilot": 1, "front": 1, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [-1760.0, 67.0, -14], "at": [-1690.0, 45, 0], "fov": 40, "ease": "linear"}, {"t": 10, "pos": [-1384.25, 67.0, -14], "at": [-1314.25, 45, 0], "fov": 40, "ease": "linear"}, {"t": 20, "pos": [-1008.5, 67.0, -14], "at": [-938.5, 45, 0], "fov": 40, "ease": "linear"}, {"t": 30, "pos": [-632.75, 67.0, -14], "at": [-562.75, 45, 0], "fov": 40, "ease": "linear"}, {"t": 40, "pos": [-257.0, 67.0, -14], "at": [-187.0, 45, 0], "fov": 40, "ease": "linear"}, {"t": 50, "pos": [118.75, 67.0, -14], "at": [188.75, 45, 0], "fov": 40, "ease": "linear"}, {"t": 60, "pos": [494.49, 67.0, -14], "at": [564.49, 45, 0], "fov": 40, "ease": "linear"}, {"t": 70, "pos": [870.24, 67.0, -14], "at": [940.24, 45, 0], "fov": 40, "ease": "linear"}, {"t": 80, "pos": [1245.99, 67.0, -14], "at": [1315.99, 45, 0], "fov": 40, "ease": "linear"}], "duration": 11.65, "scale": 0.75}
```

