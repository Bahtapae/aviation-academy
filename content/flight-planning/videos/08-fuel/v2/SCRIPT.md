# fp-08-v2: Fuel planning: the key terms

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: fp-08-v2
- Module 8, video 2 of 5: Key terms
- Title: Fuel planning: the key terms
- Target length: 2:00
- Made: 1:58.033 (118.033 s), 221 words of narration as spoken (215 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Eight terms carry fuel planning. Plain words first, then the FAA wording.
- Usable fuel: the fuel the engine can actually get. Unusable fuel is what's left in the tanks that, by their design, the engine can't use. You plan with usable fuel only.  
  _Source: AC 20-105C, Reciprocating Engine Power-Loss Accident Prevention and Trend Monitoring (12/18/23), 6.1 and 6.2.1_
- In our sample airplane, the main tanks hold 44 gallons of usable fuel.  
  _Source: Airman Knowledge Testing Supplement, FAA-CT-8080-2H (2018), Figure 32, p. 2-29_
- Fuel burn: how many gallons an hour the engine uses. It depends on the power setting, so it comes from the cruise table. On this trip, 11.5 gallons an hour.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-12 (sectional scale, plotter, pilotage, checkpoints, time and fuel); Testing supplement FAA-CT-8080-2H, Figure 35 (p. 2-32), cruise power settings (VERIFY: fuel flow is per engine); Practice scenario navlog (expected.nav: wind 305 at 13 made up, TAS 158, GS 148): made up for training_
- Mixture: the fuel-to-air setting. Leaning the mixture decreases fuel flow, to match the thinner air up high.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 7, p. 7-9 (mixture control, leaning)_
- Fuel reserve: the fuel you plan to still have when you land. By day, at least 30 minutes at normal cruising speed. At night, 45.  
  _Source: 14 CFR 91.151(a), VFR fuel reserve (eCFR, read Dec 15, 2026)_
- Fuel exhaustion: no fuel on board. Fuel starvation: fuel on board, but it isn't reaching the engine, like a tank selected that's run dry while the other is full.  
  _Source: AC 20-105C, Reciprocating Engine Power-Loss Accident Prevention and Trend Monitoring (12/18/23), 6.1 and 6.2.1; Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 13, p. 13-34 (fuel starvation, another tank)_
- Fuel sump and drains: the low points of the fuel system, where water and dirt settle. Before each flight, drain a sample and check it for water and contaminants. Never take off until they are gone.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 7, p. 7-27 (fuel strainers, sumps and drains: drain and check a sample before each flight; water can freeze or stop the engine)_
- Usable fuel. Fuel burn. Mixture. Reserve. Exhaustion. Starvation. Sump and drains. And the gauges? Check them against your own eyes, every time.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 7, p. 7-26 (fuel gauges; check the fuel visually)_

## Shot list

SCENE shots are 3D renders of the site's own Cessna model (models/c172s.glb) and the Section 3 airport, recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site's real components in demo mode with the practice scenario's data (planning/data/scenarios/practice-tqe-sux.json).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 8.46 s | 3D: the airplane on the ramp, a slow arc along the left wing | "Eight terms carry fuel planning. Plain words first, then the FAA wording." |
| 2 | TEACH | 7.96 s | 23.61 s | 3D: the wing tanks glowing in the cutaway; labels Usable fuel, then 44 gal usable as the voice says it | "Usable fuel: the fuel the engine can actually get. Unusable fuel is what's left in the tanks that, by their design, the engine can't use. You plan with usable fuel only." "In our sample airplane, the main tanks hold 44 gallons of usable fuel." |
| 3 | TEACH | 31.07 s | 24.88 s | Board: fuel burn, then mixture | "Fuel burn: how many gallons an hour the engine uses. It depends on the power setting, so it comes from the cruise table. On this trip, 11.5 gallons an hour." "Mixture: the fuel-to-air setting. Leaning the mixture decreases fuel flow, to match the thinner air up high." |
| 4 | TEACH | 55.45 s | 13.38 s | Board: the VFR fuel reserve, day and night | "Fuel reserve: the fuel you plan to still have when you land. By day, at least 30 minutes at normal cruising speed. At night, 45." |
| 5 | TEACH | 68.33 s | 15.50 s | Board: exhaustion and starvation side by side | "Fuel exhaustion: no fuel on board. Fuel starvation: fuel on board, but it isn't reaching the engine, like a tank selected that's run dry while the other is full." |
| 6 | TEACH | 83.33 s | 17.64 s | Board: the fuel sump and drains | "Fuel sump and drains: the low points of the fuel system, where water and dirt settle. Before each flight, drain a sample and check it for water and contaminants. Never take off until they are gone." |
| 7 | TEACH | 100.47 s | 15.80 s | Board: all the terms lit in turn | "Usable fuel. Fuel burn. Mixture. Reserve. Exhaustion. Starvation. Sump and drains. And the gauges? Check them against your own eyes, every time." |
| 8 | END | 115.77 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `plane3d`

```json
{"load": {"seats": {"pilot": 0, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [8.0, 2.6, 1.5], "at": [1.5, 2.2, -2.6], "fov": 40}, {"t": 8.46, "pos": [8.5, 3.0, -4.5], "at": [1.5, 2.2, -2.8], "fov": 40}], "grade": "saturate(1.05) sepia(.05)", "duration": 8.81, "scale": 0.75}
```

### Shot 2: TEACH, demo `plane3d`

```json
{"load": {"seats": {"pilot": 0, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "cutaway": true, "zones": [{"t": 2.64, "st": "fuel"}], "labels": [{"t": [2.44, 18.775], "text": "Usable fuel: the engine can get it", "at": [2.1, 2.95, -2.75], "kind": "ok"}, {"t": [20.495, 23.615], "text": "44 gal usable", "at": [2.1, 2.95, -2.75], "kind": "ok"}], "cam": [{"t": 0, "pos": [6.6, 4.8, 0.8], "at": [1.8, 2.4, -2.7], "fov": 40}, {"t": 23.615, "pos": [5.6, 5.1, -1.4], "at": [1.8, 2.4, -2.8], "fov": 40}], "grade": "saturate(1.05) sepia(.05)", "duration": 23.965, "scale": 0.75}
```

### Shot 3: TEACH, demo `board`

```json
{"kicker": "Fuel planning · Key terms", "title": "Fuel burn and mixture", "layout": "list", "cols": 2, "items": [{"t": 2.46, "head": "Fuel burn", "body": "Gallons an hour, from the cruise table for the power setting"}, {"t": 14.48, "head": "11.5 gal/h", "body": "This trip", "tone": "amber"}, {"t": 16.395, "head": "Mixture", "body": "Leaning it decreases fuel flow, to match thinner air"}], "duration": 25.225}
```

### Shot 4: TEACH, demo `board`

```json
{"kicker": "Fuel planning · Key terms", "title": "Fuel reserve", "layout": "list", "cols": 2, "items": [{"t": 2.54, "head": "Fuel reserve", "body": "Still in the tanks when you land"}, {"t": 8.68, "head": "Day: 30 minutes", "body": "at normal cruising speed", "tone": "ok"}, {"t": 11.8, "head": "Night: 45 minutes", "tone": "ok"}], "duration": 13.73}
```

### Shot 5: TEACH, demo `board`

```json
{"kicker": "Fuel planning · Key terms", "title": "Two ways to lose the engine", "layout": "grid", "cols": 2, "items": [{"t": 2.76, "head": "Fuel exhaustion", "body": "No fuel on board", "tone": "no"}, {"t": 5.64, "head": "Fuel starvation", "body": "Fuel on board, but it isn't reaching the engine", "tone": "no"}], "duration": 15.85}
```

### Shot 6: TEACH, demo `board`

```json
{"kicker": "Fuel planning · Key terms", "title": "Fuel sump and drains", "layout": "list", "cols": 2, "items": [{"t": 2.4, "head": "Fuel sump and drains", "body": "The low points, where water and dirt settle"}, {"t": 9.16, "head": "Before each flight", "body": "Drain a sample; check for water and contaminants", "tone": "amber"}, {"t": 14.96, "head": "Never take off until they are gone", "tone": "no"}], "duration": 17.99}
```

### Shot 7: TEACH, demo `board`

```json
{"kicker": "Fuel planning · Key terms", "title": "All together", "layout": "grid", "cols": 2, "items": [{"t": 2.64, "head": "Usable fuel"}, {"t": 3.76, "head": "Fuel burn"}, {"t": 4.56, "head": "Mixture"}, {"t": 5.3, "head": "Reserve"}, {"t": 6.46, "head": "Exhaustion"}, {"t": 7.78, "head": "Starvation"}, {"t": 9.52, "head": "Sump and drains"}, {"t": 11.06, "head": "The gauges: check them by eye"}], "duration": 16.15}
```

