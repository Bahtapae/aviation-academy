# fp-04-v5: Route on the sectional: five mistakes and a recap

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: fp-04-v5
- Module 4, video 5 of 5: Mistakes and recap
- Title: Route on the sectional: five mistakes and a recap
- Target length: 2:00
- Made: 1:57.633 (117.633 s), 262 words of narration as spoken (252 as captioned, numbers as numerals), mix -16.1 LUFS, true peak -2.0 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Five route mistakes, and how to catch each one on the ground, before they catch you in the air.
- Mistake one: reading the reciprocal. Point the plotter the wrong way, and 347 becomes 167: the way home. Catch it: a course toward the north-north-west should read in the three hundreds.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-5 (true course, measured at a meridian near the middle)_
- Mistake two: measuring at the wrong place. Meridians come together toward the poles, so measure near the middle of the route, not at one end.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-5 (true course, measured at a meridian near the middle)_
- Mistake three: true course in the altitude rule. The rule uses the magnetic course. Here, 347 true, minus 3 east, is 344 magnetic, and both are even, but near north or south they can differ. Catch it: apply the variation first.  
  _Source: 14 CFR 91.159(a), VFR cruising altitudes (eCFR, read Dec 15, 2026); PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-6 (variation, isogonic lines)_
- Mistake four: a checkpoint that is easy to confuse, like a small circle town with nothing beside it. Catch it: pick towns with a bridge, a river, a highway or a railroad, and never rely on any single checkpoint. If you miss one, hold your heading and look for the next.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-18 (choosing checkpoints, checking airspace); PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-12 (sectional scale, plotter, pilotage, checkpoints, time and fuel)_
- Mistake five: missing a boundary. Sioux Gateway's Class D starts before you reach the field. Catch it: follow the whole line, note where the Class D begins, and plan the call to the tower before you get there.  
  _Source: 14 CFR 91.129(c)(1), Class D two-way radio (eCFR, read Dec 15, 2026)_
- Recap. Draw the line. Measure the true course at a middle meridian, and the distance in nautical miles. Pick checkpoints that stand out. Check every block of airspace. Pick an altitude that clears the ground and fits the rule.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-5 (true course, measured at a meridian near the middle); PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-18 (choosing checkpoints, checking airspace); 14 CFR 91.159(a), VFR cruising altitudes (eCFR, read Dec 15, 2026)_
- Now open Step 4 and plot it yourself.

## Shot list

SCENE shots are 3D renders of the site's own Cessna model (models/c172s.glb) and the Section 3 airport, recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site's real components in demo mode with the practice scenario's data (planning/data/scenarios/practice-tqe-sux.json).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 7.38 s | 3D: the airplane cruising toward the river valley | "Five route mistakes, and how to catch each one on the ground, before they catch you in the air." |
| 2 | TEACH | 6.88 s | 27.35 s | The real plotter on the course line at the middle meridian | "Mistake one: reading the reciprocal. Point the plotter the wrong way, and 347 becomes 167: the way home. Catch it: a course toward the north-north-west should read in the three hundreds." "Mistake two: measuring at the wrong place. Meridians come together toward the poles, so measure near the middle of the route, not at one end." |
| 3 | TEACH | 33.73 s | 22.16 s | The real altitude part: the cruising rule, then the magnetic course line | "Mistake three: true course in the altitude rule. The rule uses the magnetic course. Here, 347 true, minus 3 east, is 344 magnetic, and both are even, but near north or south they can differ. Catch it: apply the variation first." |
| 4 | TEACH | 55.39 s | 22.52 s | The real chart: a small circle town off the line, then Decatur with its bridge | "Mistake four: a checkpoint that is easy to confuse, like a small circle town with nothing beside it. Catch it: pick towns with a bridge, a river, a highway or a railroad, and never rely on any single checkpoint. If you miss one, hold your heading and look for the next." |
| 5 | TEACH | 77.41 s | 16.68 s | The real airspace part: the Class D stretch lit at the end of the line | "Mistake five: missing a boundary. Sioux Gateway's Class D starts before you reach the field. Catch it: follow the whole line, note where the Class D begins, and plan the call to the tower before you get there." |
| 6 | TEACH | 93.59 s | 18.60 s | Board: the five steps of the route | "Recap. Draw the line. Measure the true course at a middle meridian, and the distance in nautical miles. Pick checkpoints that stand out. Check every block of airspace. Pick an altitude that clears the ground and fits the rule." |
| 7 | SCENE | 111.69 s | 4.18 s | 3D: the airplane in cruise high over farmland | "Now open Step 4 and plot it yourself." |
| 8 | END | 115.37 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `plane3d`

```json
{"place": {"x": 400, "z": 3350, "h": 520, "hdg": 0}, "fly": {"v": 55}, "prop": 2100, "load": {"seats": {"pilot": 1, "front": 1, "rearL": 1, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [2.5, 6.5, -21], "at": [-10, -38, 150], "fov": 50}, {"t": 7.38, "pos": [-2.5, 7.5, -19], "at": [-14, -40, 150], "fov": 50}], "grade": "saturate(1.05) sepia(.05)", "duration": 7.73, "scale": 0.75}
```

### Shot 2: TEACH, demo `tour`

```json
{"page": "#/4/draw", "keys": [{"t": 0, "view": {"sel": "#rchart", "pad": 8, "max": 1.3}, "spot": "#rchart", "move": 0.01, "do": [{"type": "click", "sel": "#lesson-route-draw button[data-act=draw]"}, {"type": "click", "sel": "button[data-end=TQE]"}, {"type": "click", "sel": "button[data-end=SUX]"}]}, {"t": 4.44, "do": [{"type": "click", "sel": "button[data-act=show-course]"}]}], "css": ".cite{visibility:hidden}.cands .pos,.astrip-l,.segs .sh b,#rnext{visibility:hidden}.vids{display:none!important}", "duration": 27.7}
```

### Shot 3: TEACH, demo `tour`

```json
{"page": "#/4/altitude", "keys": [{"t": 0, "view": {"sel": "figure.prof", "pad": 14, "max": 1.5}, "spot": "figure.prof svg", "move": 0.01}, {"t": 7.68, "view": {"sel": "#lesson-route-altitude [data-spot=mc]", "pad": 24, "max": 1.7}, "spot": "#lesson-route-altitude [data-spot=mc]", "move": 1.0}], "css": ".cite{visibility:hidden}.cands .pos,.astrip-l,.segs .sh b,#rnext{visibility:hidden}.vids{display:none!important}figure.prof svg text{visibility:hidden}#lesson-route-altitude [data-spot=mc] .kind,#lesson-route-altitude [data-spot=mc] .tag,#lesson-route-altitude [data-spot=mc] .small{display:none}", "store": {"v": 1, "scenario": "practice-tqe-sux", "scenarios": {"practice-tqe-sux": {"steps": {"4": {"drawn": true}}}}}, "duration": 22.51}
```

### Shot 4: TEACH, demo `tour`

```json
{"page": "#/4/checkpoints", "keys": [{"t": 0, "view": {"sel": "#rchart", "pad": 8, "max": 1.3}, "spot": "#rchart", "move": 0.01, "do": [{"type": "chart", "box": [675, 1380, 1135, 1840], "dur": 0.1}]}, {"t": 9.12, "do": [{"type": "chart", "box": [845, 1617, 1305, 2077], "dur": 1.6}]}], "css": ".cite{visibility:hidden}.cands .pos,.astrip-l,.segs .sh b,#rnext{visibility:hidden}.vids{display:none!important}", "store": {"v": 1, "scenario": "practice-tqe-sux", "scenarios": {"practice-tqe-sux": {"steps": {"4": {"drawn": true}}}}}, "duration": 22.87}
```

### Shot 5: TEACH, demo `tour`

```json
{"page": "#/4/airspace", "keys": [{"t": 0, "view": {"sel": "#rchart", "pad": 8, "max": 1.3}, "spot": "#rchart", "move": 0.01, "do": [{"type": "chart", "box": [700, 850, 1360, 2480], "dur": 0.1}]}, {"t": 4.72, "do": [{"type": "focus", "sel": "li.seg[data-seg=sux-d]"}, {"type": "chart", "box": [515, 604, 1175, 1264], "dur": 1.6}]}], "css": ".cite{visibility:hidden}.cands .pos,.astrip-l,.segs .sh b,#rnext{visibility:hidden}.vids{display:none!important}", "store": {"v": 1, "scenario": "practice-tqe-sux", "scenarios": {"practice-tqe-sux": {"steps": {"4": {"drawn": true}}}}}, "duration": 17.03}
```

### Shot 6: TEACH, demo `board`

```json
{"kicker": "Route on the sectional · Recap", "title": "The route in five steps", "layout": "list", "cols": 2, "items": [{"t": 2.42, "head": "Draw the line"}, {"t": 3.96, "head": "True course at a middle meridian"}, {"t": 6.54, "head": "Distance in nautical miles"}, {"t": 9.56, "head": "Checkpoints that stand out"}, {"t": 12.42, "head": "Every block of airspace"}, {"t": 14.94, "head": "Clears the ground, fits the rule"}], "duration": 18.95}
```

### Shot 7: SCENE, demo `plane3d`

```json
{"place": {"x": -6000, "z": 600, "h": 900, "hdg": 0.05}, "fly": {"v": 55}, "prop": 2100, "load": {"seats": {"pilot": 1, "front": 1, "rearL": 1, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [-6, 3.0, -16], "at": [0, 1.0, 2], "fov": 40}, {"t": 4.18, "pos": [-9, 4.0, -13], "at": [0, 1.0, 2], "fov": 40}], "grade": "saturate(1.05) sepia(.05)", "duration": 4.53, "scale": 0.75}
```

