# fp-08-v4: Fuel for the Tekamah to Sioux City trip, leg by leg

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: fp-08-v4
- Module 8, video 4 of 5: Watch it done
- Title: Fuel for the Tekamah to Sioux City trip, leg by leg
- Target length: 2:00
- Made: 2:00.042 (120.042 s), 250 words of narration as spoken (225 as captioned, numbers as numerals), mix -16.1 LUFS, true peak -2.0 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Morning at Tekamah. The main tanks are full, and you've checked them with your own eyes. Now the numbers: how much of that fuel this trip will burn.  
  _Source: Practice scenario fuel plan (the site's fuelPlan code; taxi and climb allowances VERIFY): made up for training; PHAK, FAA-H-8083-25C (2023), ch. 7, p. 7-26 (fuel gauges; check the fuel visually)_
- Let's do the fuel for our trip, Tekamah to Sioux City, on the tank gauge in Step 8. Full main tanks: 44 gallons usable.  
  _Source: Practice scenario fuel plan (the site's fuelPlan code; taxi and climb allowances VERIFY): made up for training; Airman Knowledge Testing Supplement, FAA-CT-8080-2H (2018), Figure 32, p. 2-29_
- First, start and taxi: 1 gallon. Then the climb: 5 minutes, about 1 gallon more. Both are this scenario's allowances.  
  _Source: Practice scenario fuel plan (the site's fuelPlan code; taxi and climb allowances VERIFY): made up for training; PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-21 (the flight log, climb time added)_
- Then the legs from the navigation log, at 11.5 gallons an hour: Decatur 1.2. Lakeport 1.2. Sergeant Bluff 0.5. And Sioux Gateway 0.2.  
  _Source: Practice scenario navlog (expected.nav: wind 305 at 13 made up, TAS 158, GS 148): made up for training; PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-12 (sectional scale, plotter, pilotage, checkpoints, time and fuel)_
- The trip burns about 5 gallons.  
  _Source: Practice scenario fuel plan (the site's fuelPlan code; taxi and climb allowances VERIFY): made up for training_
- On the worksheet: the flight, climb included, about 4 gallons. The day reserve: 30 minutes at 11.5 gallons an hour is 5.8 gallons. Add it to the trip: 10.8 gallons required. We have 44, so about 39 are left at landing. No fuel stop needed.  
  _Source: 14 CFR 91.151(a), VFR fuel reserve (eCFR, read Dec 15, 2026); Practice scenario fuel plan (the site's fuelPlan code; taxi and climb allowances VERIFY): made up for training_
- Now the what-if. Twenty knots more headwind on every leg: the trip grows to about 5.5 gallons. With full tanks, that's no problem.  
  _Source: 14 CFR 91.151(a), VFR fuel reserve (eCFR, read Dec 15, 2026); Practice scenario fuel plan (the site's fuelPlan code; taxi and climb allowances VERIFY): made up for training_
- But suppose you'd loaded only the 10.8 gallons required. Just five knots more headwind, and you'd land with less than the reserve. The gauge turns red: not legal to start that way.  
  _Source: 14 CFR 91.151(a), VFR fuel reserve (eCFR, read Dec 15, 2026); Practice scenario fuel plan (the site's fuelPlan code; taxi and climb allowances VERIFY): made up for training_
- So the plan: full tanks, about 39 gallons left, legal by a wide margin, and a fuel check at every checkpoint on the way.  
  _Source: Practice scenario fuel plan (the site's fuelPlan code; taxi and climb allowances VERIFY): made up for training_

## Shot list

SCENE shots are 3D renders of the site's own Cessna model (models/c172s.glb) and the Section 3 airport, recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site's real components in demo mode with the practice scenario's data (planning/data/scenarios/practice-tqe-sux.json).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 12.61 s | 3D: the airplane on the ramp in the morning, seen from behind the left wing, the camera drifting in over the wing | "Morning at Tekamah. The main tanks are full, and you've checked them with your own eyes. Now the numbers: how much of that fuel this trip will burn." |
| 2 | TEACH | 12.11 s | 41.80 s | The real Step 8 parts table: each part and its gallons lit as the voice says them | "Let's do the fuel for our trip, Tekamah to Sioux City, on the tank gauge in Step 8. Full main tanks: 44 gallons usable." "First, start and taxi: 1 gallon. Then the climb: 5 minutes, about 1 gallon more. Both are this scenario's allowances." "Then the legs from the navigation log, at 11.5 gallons an hour: Decatur 1.2. Lakeport 1.2. Sergeant Bluff 0.5. And Sioux Gateway 0.2." "The trip burns about 5 gallons." |
| 3 | TEACH | 53.41 s | 25.05 s | The real Check your fuel plan worksheet, filled in as the voice says each number | "On the worksheet: the flight, climb included, about 4 gallons. The day reserve: 30 minutes at 11.5 gallons an hour is 5.8 gallons. Add it to the trip: 10.8 gallons required. We have 44, so about 39 are left at landing. No fuel stop needed." |
| 4 | TEACH | 77.96 s | 28.48 s | The real what-if sliders: +20 kt with full tanks, then only the fuel required with +5 kt; the status turns red | "Now the what-if. Twenty knots more headwind on every leg: the trip grows to about 5.5 gallons. With full tanks, that's no problem." "But suppose you'd loaded only the 10.8 gallons required. Just five knots more headwind, and you'd land with less than the reserve. The gauge turns red: not legal to start that way." |
| 5 | TEACH | 105.94 s | 12.35 s | Board: the fuel plan in four lines | "So the plan: full tanks, about 39 gallons left, legal by a wide margin, and a fuel check at every checkpoint on the way." |
| 6 | END | 117.79 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `plane3d`

```json
{"load": {"seats": {"pilot": 0, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [6.2, 4.6, -8.5], "at": [0.8, 2.0, -2.8], "fov": 40}, {"t": 12.609, "pos": [4.8, 5.0, -6.4], "at": [0.8, 2.1, -2.8], "fov": 40}], "grade": "saturate(1.12) sepia(.22) brightness(.93) hue-rotate(-6deg)", "duration": 12.959, "scale": 0.75}
```

### Shot 2: TEACH, demo `tour`

```json
{"page": "#/8/plan", "keys": [{"t": 0, "view": {"sel": "#ftank", "pad": 18, "max": 1.7}, "spot": "#ftank", "move": 0.01}, {"t": 13.365, "view": {"sel": "#fbars", "pad": 16, "max": 1.6}, "spot": "#fbars tbody tr:nth-child(1)", "move": 1.0, "do": [{"type": "class", "sel": "body", "cls": "g1"}]}, {"t": 15.225, "spot": "#fbars tbody tr:nth-child(2)", "do": [{"type": "class", "sel": "body", "cls": "g2"}]}, {"t": 29.097, "spot": "#fbars tbody tr:nth-child(3)", "do": [{"type": "class", "sel": "body", "cls": "g3"}]}, {"t": 31.317, "spot": "#fbars tbody tr:nth-child(4)", "do": [{"type": "class", "sel": "body", "cls": "g4"}]}, {"t": 33.917, "spot": "#fbars tbody tr:nth-child(5)", "do": [{"type": "class", "sel": "body", "cls": "g5"}]}, {"t": 36.357, "spot": "#fbars tbody tr:nth-child(6)", "do": [{"type": "class", "sel": "body", "cls": "g6"}]}, {"t": 38.508, "spot": "#fbars"}], "css": ".cite{visibility:hidden}#fdesk p.small:has(a[href=\"#/2/minimums\"]){visibility:hidden}#ftank .ft-ax{visibility:hidden}#ftank tspan.v{visibility:hidden}#fbars td.g{visibility:hidden}#fbars small{visibility:hidden}#fstat{visibility:hidden}#fbars tbody.sum{visibility:hidden}body.g1 #fbars tbody:not(.sum) tr:nth-child(1) td.g{visibility:visible!important}body.g2 #fbars tbody:not(.sum) tr:nth-child(2) td.g{visibility:visible!important}body.g3 #fbars tbody:not(.sum) tr:nth-child(3) td.g{visibility:visible!important}body.g4 #fbars tbody:not(.sum) tr:nth-child(4) td.g{visibility:visible!important}body.g5 #fbars tbody:not(.sum) tr:nth-child(5) td.g{visibility:visible!important}body.g6 #fbars tbody:not(.sum) tr:nth-child(6) td.g{visibility:visible!important}", "duration": 42.154}
```

### Shot 3: TEACH, demo `tour`

```json
{"page": "#/8/check", "keys": [{"t": 0, "view": {"sel": "#fcform", "pad": 16, "max": 1.5}, "spot": "#fcform", "move": 0.01}, {"t": 4.674, "spot": "#fc-flight", "do": [{"type": "value", "sel": "#fc-flight", "value": "4", "typing": 0.3}]}, {"t": 12.674, "spot": "#fc-reserve", "do": [{"type": "value", "sel": "#fc-reserve", "value": "5.8", "typing": 0.4}]}, {"t": 17.294, "spot": "#fc-required", "do": [{"type": "value", "sel": "#fc-required", "value": "10.8", "typing": 0.4}]}, {"t": 22.154, "spot": "#fcform fieldset.yn"}, {"t": 23.174, "spot": "#fcform [data-spot=stop]"}], "css": ".cite{visibility:hidden}", "duration": 25.399}
```

### Shot 4: TEACH, demo `tour`

```json
{"page": "#/8/plan", "keys": [{"t": 0, "view": {"sel": "#fdesk", "pad": 14, "max": 1.6}, "spot": "#fdesk", "move": 0.01}, {"t": 2.894, "spot": ".whatif", "do": [{"type": "slide", "sel": "#hw", "from": 0, "to": 20, "dur": 1.6}]}, {"t": 7.854, "spot": "#ftank"}, {"t": 15.785, "spot": ".whatif", "do": [{"type": "slide", "sel": "#hw", "from": 20, "to": 0, "dur": 0.8}, {"type": "click", "sel": ".whatif [data-ob]:nth-of-type(2)"}]}, {"t": 19.325, "do": [{"type": "slide", "sel": "#hw", "from": 0, "to": 5, "dur": 0.8}]}, {"t": 24.845, "spot": "#fdesk"}], "css": ".cite{visibility:hidden}#fdesk p.small:has(a[href=\"#/2/minimums\"]){visibility:hidden}#ftank .ft-ax{visibility:hidden}#ftank tspan.v{visibility:hidden}#fbars td.g{visibility:hidden}#fbars small{visibility:hidden}#fstat{visibility:hidden}#fstat{visibility:visible!important}#hwv,#obv{visibility:hidden}#fbars{display:none}", "duration": 28.831}
```

### Shot 5: TEACH, demo `board`

```json
{"kicker": "Fuel planning · Watch it done", "title": "The fuel plan", "layout": "list", "cols": 2, "items": [{"t": 3.114, "head": "Full main tanks", "body": "44 gal usable"}, {"t": 5.254, "head": "About 39 gal at landing", "body": "Reserve 5.8 gal: met", "tone": "ok"}, {"t": 8.914, "head": "Fuel check at every checkpoint", "tone": "ok"}], "duration": 12.699}
```

