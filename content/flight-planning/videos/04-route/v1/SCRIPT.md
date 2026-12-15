# fp-04-v1: Why you plan the route on the chart

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: fp-04-v1
- Module 4, video 1 of 5: Why it matters
- Title: Why you plan the route on the chart
- Target length: 2:00
- Made: 1:59.867 (119.867 s), 274 words of narration as spoken (269 as captioned, numbers as numerals), mix -16.1 LUFS, true peak -2.0 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Fields, a few roads, a river, a small town. From a cruising airplane, a lot of the country looks like this, and the next town can look a lot like the last one.
- Without a plan, it's easy to follow the wrong road, or to fly right past the place you meant to see. Finding your way by landmarks is called pilotage, and it only works if you know which landmarks to look for.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-12 (sectional scale, plotter, pilotage, checkpoints, time and fuel)_
- That's why the route starts on the sectional chart, the pilot's map for flying by what you see. Step 4 uses the FAA's own chart excerpt, from Tekamah to Sioux Gateway.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-12 (sectional scale, plotter, pilotage, checkpoints, time and fuel); Testing supplement FAA-CT-8080-2H, Figure 78 (p. 2-75), sectional excerpt (not to scale, not for navigation)_
- Draw one line from airport to airport. Measure it, and the line gives you two numbers: a true course of about 347 degrees, and 39.4 nautical miles.  
  _Source: Practice scenario route on Figure 78 (expected.route: TC 346.6, 39.4 NM, checkpoints read by eye): made up for training; PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-5 (true course, measured at a meridian near the middle)_
- Along the line, you pick checkpoints: things you can spot from the air, like Decatur, with its highway bridge over the Missouri River.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-12 (sectional scale, plotter, pilotage, checkpoints, time and fuel); PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-18 (choosing checkpoints, checking airspace)_
- You check each block of airspace the line crosses. Near Sioux Gateway, it enters Class D, so you must talk to the tower before you get there.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-18 (choosing checkpoints, checking airspace); 14 CFR 91.129(c)(1), Class D two-way radio (eCFR, read Dec 15, 2026)_
- And you pick a cruising altitude that clears everything below you and fits the rule for your direction.  
  _Source: 14 CFR 91.119(b) and (c), minimum safe altitudes (eCFR, read Dec 15, 2026); 14 CFR 91.159(a), VFR cruising altitudes (eCFR, read Dec 15, 2026)_
- Do this on the ground, and the flight becomes a string of small, checkable steps. On the practical test you navigate by landmarks and by the numbers, and verify your position within 3 nautical miles of the planned route.  
  _Source: Private Pilot ACS, FAA-S-ACS-6C, PA.VI.A (Pilotage and Dead Reckoning) K4 (route, altitudes, checkpoints), S2, S3, S5 (verify position within three nautical miles of the flight-planned route)_
- Before you take off, you'll know what to look for, when to look for it, and who to talk to.
- Next, the key terms you need to read the chart.

## Shot list

SCENE shots are 3D renders of the site's own Cessna model (models/c172s.glb) and the Section 3 airport, recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site's real components in demo mode with the practice scenario's data (planning/data/scenarios/practice-tqe-sux.json).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 13.76 s | 3D: the airplane cruising over farmland toward a river and a small town, seen from behind and above | "Fields, a few roads, a river, a small town. From a cruising airplane, a lot of the country looks like this, and the next town can look a lot like the last one." |
| 2 | SCENE | 13.26 s | 17.06 s | 3D: the airplane from ahead and to the right, the river valley below and behind it | "Without a plan, it's easy to follow the wrong road, or to fly right past the place you meant to see. Finding your way by landmarks is called pilotage, and it only works if you know which landmarks to look for." |
| 3 | TEACH | 29.82 s | 29.23 s | The real Step 4 page: the course line drawn from Tekamah to Sioux Gateway, then the plotter laid on it | "That's why the route starts on the sectional chart, the pilot's map for flying by what you see. Step 4 uses the FAA's own chart excerpt, from Tekamah to Sioux Gateway." "Draw one line from airport to airport. Measure it, and the line gives you two numbers: a true course of about 347 degrees, and 39.4 nautical miles." |
| 4 | TEACH | 58.56 s | 11.20 s | The real checkpoints part: the seven numbered places on the chart, Decatur picked | "Along the line, you pick checkpoints: things you can spot from the air, like Decatur, with its highway bridge over the Missouri River." |
| 5 | TEACH | 69.26 s | 12.10 s | The real airspace part: the line coloured by airspace, the Class D stretch lit | "You check each block of airspace the line crosses. Near Sioux Gateway, it enters Class D, so you must talk to the tower before you get there." |
| 6 | TEACH | 80.86 s | 8.56 s | The real side view along the route: the ground, the obstacles and the cruising altitude | "And you pick a cruising altitude that clears everything below you and fits the rule for your direction." |
| 7 | TEACH | 88.92 s | 24.84 s | Board: what the planned route gives you | "Do this on the ground, and the flight becomes a string of small, checkable steps. On the practical test you navigate by landmarks and by the numbers, and verify your position within 3 nautical miles of the planned route." "Before you take off, you'll know what to look for, when to look for it, and who to talk to." |
| 8 | SCENE | 113.26 s | 4.84 s | 3D: the airplane in cruise high over farmland | "Next, the key terms you need to read the chart." |
| 9 | END | 117.61 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `plane3d`

```json
{"place": {"x": 400, "z": 3350, "h": 520, "hdg": 0}, "fly": {"v": 55}, "prop": 2100, "load": {"seats": {"pilot": 1, "front": 1, "rearL": 1, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [2.5, 6.5, -21], "at": [-10, -38, 150], "fov": 50}, {"t": 13.762, "pos": [-2.5, 7.5, -19], "at": [-14, -40, 150], "fov": 50}], "grade": "saturate(1.05) sepia(.05)", "duration": 14.112, "scale": 0.75}
```

### Shot 2: SCENE, demo `plane3d`

```json
{"place": {"x": 1700, "z": 3350, "h": 520, "hdg": 0}, "fly": {"v": 55}, "prop": 2100, "load": {"seats": {"pilot": 1, "front": 1, "rearL": 1, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [-13, 2.5, 12], "at": [0, -1.5, -4], "fov": 42}, {"t": 17.062, "pos": [-15, 3.5, 6], "at": [0, -1.5, -4], "fov": 42}], "grade": "saturate(1.05) sepia(.05)", "duration": 17.412, "scale": 0.75}
```

### Shot 3: TEACH, demo `tour`

```json
{"page": "#/4/draw", "keys": [{"t": 0, "view": null, "spot": ".rside h2.step", "move": 0.01}, {"t": 8.161, "view": {"sel": "#rchart", "pad": 8, "max": 1.3}, "spot": "#rchart", "move": 1.2}, {"t": 15.992, "do": [{"type": "click", "sel": "#lesson-route-draw button[data-act=draw]"}]}, {"t": 16.712, "do": [{"type": "click", "sel": "button[data-end=TQE]"}]}, {"t": 17.652, "do": [{"type": "click", "sel": "button[data-end=SUX]"}]}, {"t": 18.572, "do": [{"type": "click", "sel": "button[data-act=show-course]"}]}], "css": ".cite{visibility:hidden}.cands .pos,.astrip-l,.segs .sh b,#rnext{visibility:hidden}.vids{display:none!important}.rside>.kicker{visibility:hidden}", "duration": 29.583}
```

### Shot 4: TEACH, demo `tour`

```json
{"page": "#/4/checkpoints", "keys": [{"t": 0, "view": {"sel": "#rchart", "pad": 8, "max": 1.3}, "spot": "#rchart", "move": 0.01}, {"t": 6.381, "do": [{"type": "click", "sel": ".cand[data-cand=decatur]"}, {"type": "chart", "box": [815, 1587, 1335, 2107], "dur": 1.6}]}], "css": ".cite{visibility:hidden}.cands .pos,.astrip-l,.segs .sh b,#rnext{visibility:hidden}.vids{display:none!important}", "store": {"v": 1, "scenario": "practice-tqe-sux", "scenarios": {"practice-tqe-sux": {"steps": {"4": {"drawn": true}}}}}, "duration": 11.552}
```

### Shot 5: TEACH, demo `tour`

```json
{"page": "#/4/airspace", "keys": [{"t": 0, "view": {"sel": "#rchart", "pad": 8, "max": 1.3}, "spot": "#rchart", "move": 0.01}, {"t": 7.341, "do": [{"type": "focus", "sel": "li.seg[data-seg=sux-d]"}, {"type": "chart", "box": [515, 604, 1175, 1264], "dur": 1.6}]}], "css": ".cite{visibility:hidden}.cands .pos,.astrip-l,.segs .sh b,#rnext{visibility:hidden}.vids{display:none!important}", "store": {"v": 1, "scenario": "practice-tqe-sux", "scenarios": {"practice-tqe-sux": {"steps": {"4": {"drawn": true}}}}}, "duration": 12.452}
```

### Shot 6: TEACH, demo `tour`

```json
{"page": "#/4/altitude", "keys": [{"t": 0, "view": {"sel": "figure.prof", "pad": 14, "max": 1.5}, "spot": "figure.prof svg", "move": 0.01}], "css": ".cite{visibility:hidden}.cands .pos,.astrip-l,.segs .sh b,#rnext{visibility:hidden}.vids{display:none!important}figure.prof svg text{visibility:hidden}", "store": {"v": 1, "scenario": "practice-tqe-sux", "scenarios": {"practice-tqe-sux": {"steps": {"4": {"drawn": true}}}}}, "duration": 8.912}
```

### Shot 7: TEACH, demo `board`

```json
{"kicker": "Route on the sectional · Why it matters", "title": "What the line gives you", "layout": "list", "cols": 2, "items": [{"t": 6.541, "head": "Small, checkable steps", "body": "Each checkpoint confirms where you are", "tone": "ok"}, {"t": 15.221, "head": "Within 3 NM of the route", "body": "What the practical test asks", "tone": "amber"}, {"t": 21.232, "head": "What to look for"}, {"t": 22.272, "head": "When to look for it"}, {"t": 23.712, "head": "Who to talk to"}], "duration": 25.19}
```

### Shot 8: SCENE, demo `plane3d`

```json
{"place": {"x": -6000, "z": 600, "h": 900, "hdg": 0.05}, "fly": {"v": 55}, "prop": 2100, "load": {"seats": {"pilot": 1, "front": 1, "rearL": 1, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [-6, 3.0, -16], "at": [0, 1.0, 2], "fov": 40}, {"t": 4.842, "pos": [-9, 4.0, -13], "at": [0, 1.0, 2], "fov": 40}], "grade": "saturate(1.05) sepia(.05)", "duration": 5.192, "scale": 0.75}
```

