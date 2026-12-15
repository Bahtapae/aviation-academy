# fp-08-v1: Why fuel planning matters

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: fp-08-v1
- Module 8, video 1 of 5: Why it matters
- Title: Why fuel planning matters
- Target length: 2:00
- Made: 2:01.867 (121.867 s), 260 words of narration as spoken (259 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Sunrise at Tekamah. Before anyone climbs in, the pilot does something simple: looks inside each fuel tank, with their own eyes.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 7, p. 7-26 (fuel gauges; check the fuel visually)_
- Why not just trust the gauges? Because the FAA says not to depend on them alone. Certification rules only require a fuel gauge to be accurate when it reads empty, and gauge accuracy varies widely, especially in small airplanes. So look, and if the tanks aren't full, measure: a calibrated dipstick tells you what's really there.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 7, p. 7-26 (fuel gauges; check the fuel visually); AC 20-105C, Reciprocating Engine Power-Loss Accident Prevention and Trend Monitoring (12/18/23), 6.1 and 6.2.1_
- Running out of fuel sounds like something that happens to other pilots. But the FAA says fuel exhaustion and fuel starvation together account for more than half of all engine power-loss accidents.  
  _Source: AC 20-105C, Reciprocating Engine Power-Loss Accident Prevention and Trend Monitoring (12/18/23), 6.1 and 6.2.1_
- And both can be prevented. The safest course, the FAA says, is to depart with each tank full. And it all starts on the ground, with a plan.  
  _Source: AC 20-105C, Reciprocating Engine Power-Loss Accident Prevention and Trend Monitoring (12/18/23), 6.1 and 6.2.1_
- Here's this trip's plan, drawn as a tank. The fuel burns off the top, piece by piece: start and taxi, the climb, then each leg to Sioux City.  
  _Source: Practice scenario fuel plan (the site's fuelPlan code; taxi and climb allowances VERIFY): made up for training; PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-12 (sectional scale, plotter, pilotage, checkpoints, time and fuel)_
- What must still be in the tank when you land is the reserve, the red line.  
  _Source: 14 CFR 91.151(a), VFR fuel reserve (eCFR, read Dec 15, 2026)_
- If anything takes longer than planned, a stronger headwind or a longer route, the pieces grow, and the reserve is what gets used up.  
  _Source: 14 CFR 91.151(a), VFR fuel reserve (eCFR, read Dec 15, 2026)_
- That's Step 8, Fuel planning. You'll add up the fuel leg by leg, check the legal reserve, and test the plan against a stronger headwind than forecast.
- In this module: the reserve rule, why only usable fuel counts, and what to watch in flight, so the tank never surprises you.
- Next, the key terms.

## Shot list

SCENE shots are 3D renders of the site's own Cessna model (models/c172s.glb) and the Section 3 airport, recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site's real components in demo mode with the practice scenario's data (planning/data/scenarios/practice-tqe-sux.json).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 37.61 s | 3D: the airplane on the ramp at sunrise, the camera over the left wing; the wing tanks glow as the voice says "looks inside"; label Look in each tank | "Sunrise at Tekamah. Before anyone climbs in, the pilot does something simple: looks inside each fuel tank, with their own eyes." "Why not just trust the gauges? Because the FAA says not to depend on them alone. Certification rules only require a fuel gauge to be accurate when it reads empty, and gauge accuracy varies widely, especially in small airplanes. So look, and if the tanks aren't full, measure: a calibrated dipstick tells you what's really there." |
| 2 | TEACH | 37.11 s | 28.49 s | Board: more than half of engine power-loss accidents; both preventable | "Running out of fuel sounds like something that happens to other pilots. But the FAA says fuel exhaustion and fuel starvation together account for more than half of all engine power-loss accidents." "And both can be prevented. The safest course, the FAA says, is to depart with each tank full. And it all starts on the ground, with a plan." |
| 3 | TEACH | 65.10 s | 30.10 s | The real Step 8 tank gauge: the burn pieces lit top to bottom, then the reserve line (no numbers yet) | "Here's this trip's plan, drawn as a tank. The fuel burns off the top, piece by piece: start and taxi, the climb, then each leg to Sioux City." "What must still be in the tank when you land is the reserve, the red line." "If anything takes longer than planned, a stronger headwind or a longer route, the pieces grow, and the reserve is what gets used up." |
| 4 | TEACH | 94.70 s | 12.60 s | The real Step 8 page: its title and its two tabs | "That's Step 8, Fuel planning. You'll add up the fuel leg by leg, check the legal reserve, and test the plan against a stronger headwind than forecast." |
| 5 | TEACH | 106.80 s | 10.86 s | Board: three things this module teaches | "In this module: the reserve rule, why only usable fuel counts, and what to watch in flight, so the tank never surprises you." |
| 6 | SCENE | 117.16 s | 2.94 s | 3D: the airplane on the ramp at sunrise, the camera rising slowly over the wing | "Next, the key terms." |
| 7 | END | 119.60 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `plane3d`

```json
{"load": {"seats": {"pilot": 0, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "cutaway": [{"t": 7.34, "on": true}], "zones": [{"t": 7.54, "st": "fuel"}], "labels": [{"t": [8.92, 11.97], "text": "Look in each tank", "at": [2.1, 2.95, -2.75], "kind": "ok"}, {"t": [34.61, 37.61], "text": "Measure what is really there", "at": [2.1, 2.95, -2.75], "kind": "ok"}], "cam": [{"t": 0, "pos": [7.5, 4.6, 2.5], "at": [1.6, 2.4, -2.6], "fov": 40}, {"t": 37.61, "pos": [5.4, 4.9, -0.6], "at": [1.8, 2.5, -2.8], "fov": 40}], "grade": "saturate(1.12) sepia(.22) brightness(.93) hue-rotate(-6deg)", "duration": 37.96, "scale": 0.75}
```

### Shot 2: TEACH, demo `board`

```json
{"kicker": "Fuel planning · Why it matters", "title": "Fuel and engine power loss", "layout": "list", "cols": 2, "items": [{"t": 13.46, "head": "More than half", "body": "of engine power-loss accidents: fuel exhaustion and fuel starvation together", "tone": "no"}, {"t": 18.67, "head": "Both can be prevented", "body": "It starts on the ground, with a plan", "tone": "ok"}, {"t": 24.15, "head": "The safest course", "body": "Depart with each tank full", "tone": "ok"}], "duration": 28.84}
```

### Shot 3: TEACH, demo `tour`

```json
{"page": "#/8/plan", "keys": [{"t": 0, "view": {"sel": "#ftank", "pad": 18, "max": 1.7}, "spot": "#ftank", "move": 0.01}, {"t": 15.69, "spot": "#ftank"}, {"t": 20.88, "do": [{"type": "slide", "sel": "#hw", "from": 0, "to": 25, "dur": 2.0}]}, {"t": 27.8, "do": [{"type": "slide", "sel": "#hw", "from": 25, "to": 0, "dur": 1.2}]}], "css": ".cite{visibility:hidden}#fdesk p.small:has(a[href=\"#/2/minimums\"]){visibility:hidden}#ftank .ft-ax{visibility:hidden}#ftank tspan.v{visibility:hidden}#fbars td.g{visibility:hidden}#fbars small{visibility:hidden}#fstat{visibility:hidden}", "duration": 30.45}
```

### Shot 4: TEACH, demo `tour`

```json
{"page": "#/8/plan", "keys": [{"t": 0, "view": {"sel": ".page.fuel h2.step", "pad": 40, "max": 1.8, "top": 220}, "spot": ".page.fuel h2.step", "move": 0.01}, {"t": 2.7, "view": {"sel": "#ftabs", "pad": 30, "max": 2.0}, "spot": "#ftabs", "move": 1.2}], "css": ".cite{visibility:hidden}#fdesk p.small:has(a[href=\"#/2/minimums\"]){visibility:hidden}#ftank .ft-ax{visibility:hidden}#ftank tspan.v{visibility:hidden}#fbars td.g{visibility:hidden}#fbars small{visibility:hidden}#fstat{visibility:hidden}.page.fuel>.kicker{visibility:hidden}", "duration": 12.95}
```

### Shot 5: TEACH, demo `board`

```json
{"kicker": "Fuel planning · In this module", "title": "What you'll learn", "layout": "list", "cols": 2, "items": [{"t": 3.2, "head": "The reserve rule", "body": "How much must be left when you land"}, {"t": 5.54, "head": "Only usable fuel counts"}, {"t": 7.48, "head": "What to watch in flight", "body": "Fuel used against the plan, at every checkpoint"}], "duration": 11.21}
```

### Shot 6: SCENE, demo `plane3d`

```json
{"load": {"seats": {"pilot": 0, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [4.4, 1.7, -1.8], "at": [0.2, 1.1, -3.0], "fov": 40}, {"t": 2.94, "pos": [7.5, 3.2, 1.2], "at": [0.2, 1.0, -3.2], "fov": 40}], "grade": "saturate(1.12) sepia(.22) brightness(.93) hue-rotate(-6deg)", "duration": 3.29, "scale": 0.75}
```

