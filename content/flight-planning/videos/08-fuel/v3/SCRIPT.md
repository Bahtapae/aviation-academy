# fp-08-v3: The reserve rule, usable fuel and in-flight checks

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: fp-08-v3
- Module 8, video 3 of 5: How it works
- Title: The reserve rule, usable fuel and in-flight checks
- Target length: 2:00
- Made: 1:59.570 (119.57 s), 235 words of narration as spoken (230 as captioned, numbers as numerals), mix -16.1 LUFS, true peak -2.0 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- How much fuel is enough? The rule answers it in one sentence.
- 91.151: you may not begin a VFR flight unless, considering wind and forecast weather, there's enough fuel to fly to the first point of intended landing, and then, at normal cruising speed, at least 30 minutes more by day, or 45 at night.  
  _Source: 14 CFR 91.151(a), VFR fuel reserve (eCFR, read Dec 15, 2026)_
- Notice what it counts: the wind. A headwind stretches every leg, and fuel goes with time. And notice it's a floor. A personal reserve, set above it, is one of your personal minimums.  
  _Source: 14 CFR 91.151(a), VFR fuel reserve (eCFR, read Dec 15, 2026); PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-8_
- How much to carry? The FAA's advice: the safest course is to depart with each tank full. When you can't, because of weight and balance or performance, measure what is on board with something other than the gauge, such as a calibrated dipstick.  
  _Source: AC 20-105C, Reciprocating Engine Power-Loss Accident Prevention and Trend Monitoring (12/18/23), 6.1 and 6.2.1_
- What goes into the plan? Start and taxi. The climb, which burns more than cruise. Each leg, from the navigation log. Then the reserve on top. And only usable fuel counts toward it.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-12 (sectional scale, plotter, pilotage, checkpoints, time and fuel); AC 20-105C, Reciprocating Engine Power-Loss Accident Prevention and Trend Monitoring (12/18/23), 6.1 and 6.2.1_
- Exhaustion and starvation are both preventable. Exhaustion, with the plan and the reserve. Starvation, by knowing the fuel system: which tank is selected, and whether fuel is reaching the engine. And on every preflight, drain a fuel sample and check it for water.  
  _Source: AC 20-105C, Reciprocating Engine Power-Loss Accident Prevention and Trend Monitoring (12/18/23), 6.1 and 6.2.1; Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 13, p. 13-34 (fuel starvation, another tank); PHAK, FAA-H-8083-25C (2023), ch. 7, p. 7-27 (fuel strainers, sumps and drains: drain and check a sample before each flight; water can freeze or stop the engine)_
- In flight, compare the fuel used at each checkpoint with the plan. If it doesn't match, decide early, while you still have choices.  
  _Source: Private Pilot ACS, FAA-S-ACS-6C, PA.VI.A (Pilotage and Dead Reckoning) S1, S6, R3; Private Pilot ACS, FAA-S-ACS-6C, PA.I.D (Cross-Country Flight Planning) K3c, R6, S4_

## Shot list

SCENE shots are 3D renders of the site's own Cessna model (models/c172s.glb) and the Section 3 airport, recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site's real components in demo mode with the practice scenario's data (planning/data/scenarios/practice-tqe-sux.json).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 6.98 s | 3D: the airplane climbing out over farmland, seen from beside it | "How much fuel is enough? The rule answers it in one sentence." |
| 2 | TEACH | 6.48 s | 23.48 s | Board: 91.151 in parts, each lit as the voice reads it | "91.151: you may not begin a VFR flight unless, considering wind and forecast weather, there's enough fuel to fly to the first point of intended landing, and then, at normal cruising speed, at least 30 minutes more by day, or 45 at night." |
| 3 | TEACH | 29.46 s | 16.56 s | Board: wind counts; the legal reserve is a floor | "Notice what it counts: the wind. A headwind stretches every leg, and fuel goes with time. And notice it's a floor. A personal reserve, set above it, is one of your personal minimums." |
| 4 | TEACH | 45.52 s | 21.18 s | Board: full tanks, or measure | "How much to carry? The FAA's advice: the safest course is to depart with each tank full. When you can't, because of weight and balance or performance, measure what is on board with something other than the gauge, such as a calibrated dipstick." |
| 5 | TEACH | 66.20 s | 17.12 s | The real Step 8 tank gauge: each burn piece lit as the voice names it (no numbers) | "What goes into the plan? Start and taxi. The climb, which burns more than cruise. Each leg, from the navigation log. Then the reserve on top. And only usable fuel counts toward it." |
| 6 | TEACH | 82.82 s | 23.78 s | Board: how each is prevented | "Exhaustion and starvation are both preventable. Exhaustion, with the plan and the reserve. Starvation, by knowing the fuel system: which tank is selected, and whether fuel is reaching the engine. And on every preflight, drain a fuel sample and check it for water." |
| 7 | SCENE | 106.10 s | 11.72 s | 3D: the airplane in cruise over farmland, the camera slowly circling from behind | "In flight, compare the fuel used at each checkpoint with the plan. If it doesn't match, decide early, while you still have choices." |
| 8 | END | 117.32 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `plane3d`

```json
{"place": {"x": -2600, "z": 180, "h": 420, "hdg": 0}, "fly": {"v": 55}, "prop": 2100, "load": {"seats": {"pilot": 1, "front": 1, "rearL": 1, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [-9, 1.2, 4], "at": [0, 0.9, -3], "fov": 42}, {"t": 6.98, "pos": [-11, 2.4, 0], "at": [0, 0.9, -3], "fov": 42}], "duration": 7.33, "scale": 0.75}
```

### Shot 2: TEACH, demo `board`

```json
{"kicker": "Fuel planning · How it works", "title": "Section 91.151", "layout": "list", "cols": 2, "items": [{"t": 9.88, "head": "Considering wind and forecast weather"}, {"t": 14.98, "head": "To the first point of intended landing"}, {"t": 20.26, "head": "Then 30 minutes more by day", "body": "at normal cruising speed", "tone": "ok"}, {"t": 22.16, "head": "45 minutes at night", "tone": "ok"}], "duration": 23.83}
```

### Shot 3: TEACH, demo `board`

```json
{"kicker": "Fuel planning · How it works", "title": "What the rule means", "layout": "list", "cols": 2, "items": [{"t": 3.74, "head": "Wind counts", "body": "Fuel goes with time; a headwind stretches every leg", "tone": "amber"}, {"t": 9.62, "head": "The legal reserve is a floor", "body": "Not a target", "tone": "no"}, {"t": 11.82, "head": "A personal reserve", "body": "One of your personal minimums", "tone": "ok"}], "duration": 16.91}
```

### Shot 4: TEACH, demo `board`

```json
{"kicker": "Fuel planning · How it works", "title": "How much to carry", "layout": "list", "cols": 2, "items": [{"t": 5.78, "head": "The safest course", "body": "Depart with each tank full", "tone": "ok"}, {"t": 9.4, "head": "When you cannot", "body": "Weight and balance or performance"}, {"t": 14.84, "head": "Measure it", "body": "Not with the gauge alone: a calibrated dipstick", "tone": "amber"}], "duration": 21.53}
```

### Shot 5: TEACH, demo `tour`

```json
{"page": "#/8/plan", "keys": [{"t": 0, "view": {"sel": "#ftank", "pad": 18, "max": 1.7}, "spot": "#ftank", "move": 0.01}, {"t": 11.86, "view": {"sel": "#fbars", "pad": 16, "max": 1.6}, "spot": "#fbars tbody.sum tr:nth-child(2)", "move": 1.0}, {"t": 14.44, "spot": "#fbars tbody.sum tr:nth-child(4)"}], "css": ".cite{visibility:hidden}#fdesk p.small:has(a[href=\"#/2/minimums\"]){visibility:hidden}#ftank .ft-ax{visibility:hidden}#ftank tspan.v{visibility:hidden}#fbars td.g{visibility:hidden}#fbars small{visibility:hidden}#fstat{visibility:hidden}#fbars tbody.sum tr:nth-child(4) small{visibility:visible!important}", "duration": 17.47}
```

### Shot 6: TEACH, demo `board`

```json
{"kicker": "Fuel planning · How it works", "title": "Prevent both", "layout": "grid", "cols": 2, "items": [{"t": 6.5, "head": "Exhaustion", "body": "Prevented by the plan and the reserve", "tone": "ok"}, {"t": 10.36, "head": "Starvation", "body": "Prevented by knowing the fuel system", "tone": "ok"}], "duration": 24.13}
```

### Shot 7: SCENE, demo `plane3d`

```json
{"place": {"x": -6000, "z": 600, "h": 900, "hdg": 0.05}, "fly": {"v": 55}, "prop": 2100, "load": {"seats": {"pilot": 1, "front": 1, "rearL": 1, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [-4, 2.2, 14], "at": [0, 1.0, -3], "fov": 40}, {"t": 11.72, "pos": [-12, 3.0, 7], "at": [0, 1.0, -3], "fov": 40}], "duration": 12.07, "scale": 0.75}
```

