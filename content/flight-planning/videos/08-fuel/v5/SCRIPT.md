# fp-08-v5: Fuel planning: five mistakes and a recap

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: fp-08-v5
- Module 8, video 5 of 5: Mistakes and recap
- Title: Fuel planning: five mistakes and a recap
- Target length: 2:00
- Made: 1:58.700 (118.7 s), 234 words of narration as spoken (233 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Five fuel mistakes catch pilots again and again. Each one is easy to catch on the ground.
- Mistake one: planning with total fuel instead of usable fuel. The unusable part never reaches the engine. Catch it: every number in the plan is usable fuel.  
  _Source: AC 20-105C, Reciprocating Engine Power-Loss Accident Prevention and Trend Monitoring (12/18/23), 6.1 and 6.2.1_
- Mistake two: forgetting taxi and climb fuel. On a short trip like ours, that was about two gallons of the five. Catch it: start, taxi and climb are the first lines of the plan.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-12 (sectional scale, plotter, pilotage, checkpoints, time and fuel); Practice scenario fuel plan (the site's fuelPlan code; taxi and climb allowances VERIFY): made up for training_
- Mistake three: trusting the gauges without looking. Catch it: look in each tank before every flight, and compare what you see with the gauge.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 7, p. 7-26 (fuel gauges; check the fuel visually)_
- Mistake four: treating the legal reserve as the target. Load only what's required, and five knots more headwind puts you into the reserve. Catch it: carry more, and set a personal reserve above the legal one.  
  _Source: 14 CFR 91.151(a), VFR fuel reserve (eCFR, read Dec 15, 2026); PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-8; Practice scenario fuel plan (the site's fuelPlan code; taxi and climb allowances VERIFY): made up for training_
- Mistake five: skipping the fuel sample. Water settles in the sump. In cold weather it can freeze and block the fuel lines; in warm weather it can flow into the carburetor and stop the engine. Catch it: drain and check a sample before every flight.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 7, p. 7-27 (fuel strainers, sumps and drains: drain and check a sample before each flight; water can freeze or stop the engine)_
- Remember: by day, 30 minutes of reserve; at night, 45, both at normal cruising speed. Plan with usable fuel, include taxi and climb, look in the tanks, and drain a sample.  
  _Source: 14 CFR 91.151(a), VFR fuel reserve (eCFR, read Dec 15, 2026); AC 20-105C, Reciprocating Engine Power-Loss Accident Prevention and Trend Monitoring (12/18/23), 6.1 and 6.2.1; PHAK, FAA-H-8083-25C (2023), ch. 7, p. 7-26 (fuel gauges; check the fuel visually); PHAK, FAA-H-8083-25C (2023), ch. 7, p. 7-27 (fuel strainers, sumps and drains: drain and check a sample before each flight; water can freeze or stop the engine)_
- Now try it yourself. Open Step 8, slide the headwind, and find the point where the reserve runs out.

## Shot list

SCENE shots are 3D renders of the site's own Cessna model (models/c172s.glb) and the Section 3 airport, recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site's real components in demo mode with the practice scenario's data (planning/data/scenarios/practice-tqe-sux.json).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 9.44 s | 3D: the airplane on the ramp, a slow push toward the left wing | "Five fuel mistakes catch pilots again and again. Each one is easy to catch on the ground." |
| 2 | TEACH | 8.94 s | 29.95 s | Board: total instead of usable; forgetting taxi and climb | "Mistake one: planning with total fuel instead of usable fuel. The unusable part never reaches the engine. Catch it: every number in the plan is usable fuel." "Mistake two: forgetting taxi and climb fuel. On a short trip like ours, that was about two gallons of the five. Catch it: start, taxi and climb are the first lines of the plan." |
| 3 | TEACH | 38.40 s | 12.48 s | 3D: over the left wing, the tank glowing; label Look, then compare with the gauge | "Mistake three: trusting the gauges without looking. Catch it: look in each tank before every flight, and compare what you see with the gauge." |
| 4 | TEACH | 50.38 s | 18.96 s | Board: the legal reserve as a target | "Mistake four: treating the legal reserve as the target. Load only what's required, and five knots more headwind puts you into the reserve. Catch it: carry more, and set a personal reserve above the legal one." |
| 5 | TEACH | 68.83 s | 21.90 s | Board: skipping the fuel sample | "Mistake five: skipping the fuel sample. Water settles in the sump. In cold weather it can freeze and block the fuel lines; in warm weather it can flow into the carburetor and stop the engine. Catch it: drain and check a sample before every flight." |
| 6 | TEACH | 90.23 s | 16.82 s | Board: six things to remember | "Remember: by day, 30 minutes of reserve; at night, 45, both at normal cruising speed. Plan with usable fuel, include taxi and climb, look in the tanks, and drain a sample." |
| 7 | SCENE | 106.56 s | 10.38 s | 3D: the airplane on the ramp, the camera rising slowly over the wing | "Now try it yourself. Open Step 8, slide the headwind, and find the point where the reserve runs out." |
| 8 | END | 116.44 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `plane3d`

```json
{"load": {"seats": {"pilot": 0, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [8.5, 3.4, 3.0], "at": [1.4, 2.0, -2.6], "fov": 38}, {"t": 9.44, "pos": [6.2, 3.6, 0.4], "at": [1.6, 2.2, -2.7], "fov": 38}], "grade": "saturate(1.05) sepia(.05)", "duration": 9.79, "scale": 0.75}
```

### Shot 2: TEACH, demo `board`

```json
{"kicker": "Fuel planning · Mistakes", "title": "Mistakes 1 and 2", "layout": "grid", "cols": 2, "items": [{"t": 2.54, "head": "Total instead of usable", "body": "The unusable part never reaches the engine", "tone": "no"}, {"t": 10.6, "head": "Catch it", "body": "Every number is usable fuel", "tone": "ok"}, {"t": 16.135, "head": "Forgetting taxi and climb", "body": "About 2 of our 5 gallons", "tone": "no"}, {"t": 24.035, "head": "Catch it", "body": "Start, taxi and climb come first", "tone": "ok"}], "duration": 30.305}
```

### Shot 3: TEACH, demo `plane3d`

```json
{"load": {"seats": {"pilot": 0, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "cutaway": true, "zones": [{"t": 5.6, "st": "fuel"}], "labels": [{"t": [5.9, 12.48], "text": "Look, then compare with the gauge", "at": [2.1, 2.95, -2.75], "kind": "ok"}], "cam": [{"t": 0, "pos": [6.6, 4.8, 0.8], "at": [1.8, 2.4, -2.7], "fov": 40}, {"t": 12.48, "pos": [5.4, 5.0, -1.6], "at": [1.8, 2.4, -2.8], "fov": 40}], "grade": "saturate(1.05) sepia(.05)", "duration": 12.83, "scale": 0.75}
```

### Shot 4: TEACH, demo `board`

```json
{"kicker": "Fuel planning · Mistakes", "title": "Mistake 4: the reserve as a target", "layout": "list", "cols": 2, "items": [{"t": 6.56, "head": "How it shows up", "body": "Only the fuel required: 5 knots more headwind and you are into the reserve", "tone": "no"}, {"t": 12.9, "head": "Catch it", "body": "Carry more; set a personal reserve above the legal one", "tone": "ok"}], "duration": 19.31}
```

### Shot 5: TEACH, demo `board`

```json
{"kicker": "Fuel planning · Mistakes", "title": "Mistake 5: skipping the fuel sample", "layout": "list", "cols": 2, "items": [{"t": 7.86, "head": "Cold weather", "body": "Water can freeze and block the fuel lines", "tone": "no"}, {"t": 12.14, "head": "Warm weather", "body": "Water can reach the carburetor and stop the engine", "tone": "no"}, {"t": 17.1, "head": "Catch it", "body": "Drain and check a sample before every flight", "tone": "ok"}], "duration": 22.25}
```

### Shot 6: TEACH, demo `board`

```json
{"kicker": "Fuel planning · Recap", "title": "Remember", "layout": "grid", "cols": 2, "items": [{"t": 3.64, "head": "Day: 30 minutes", "body": "at normal cruising speed", "tone": "ok"}, {"t": 6.06, "head": "Night: 45 minutes", "tone": "ok"}, {"t": 10.86, "head": "Usable fuel only"}, {"t": 12.98, "head": "Taxi and climb included"}, {"t": 14.22, "head": "Look in the tanks", "tone": "ok"}, {"t": 15.48, "head": "Drain a sample", "tone": "ok"}], "duration": 17.17}
```

### Shot 7: SCENE, demo `plane3d`

```json
{"load": {"seats": {"pilot": 0, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [4.4, 1.7, -1.8], "at": [0.2, 1.1, -3.0], "fov": 40}, {"t": 10.38, "pos": [7.5, 3.2, 1.2], "at": [0.2, 1.0, -3.2], "fov": 40}], "grade": "saturate(1.05) sepia(.05)", "duration": 10.73, "scale": 0.75}
```

