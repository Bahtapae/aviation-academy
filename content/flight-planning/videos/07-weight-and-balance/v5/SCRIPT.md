# fp-07-v5: Weight and balance: mistakes to avoid, and a recap

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: fp-07-v5
- Module 7, video 5 of 5: Mistakes and recap
- Title: Weight and balance: mistakes to avoid, and a recap
- Target length: 2:00
- Made: 2:01.410 (121.41 s), 266 words of narration as spoken (252 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Weight and balance goes wrong in the same few ways, again and again. Here are three traps, and how to catch each one.
- Trap one: the fuel. People write 44, the gallons, in the weight column, or leave the fuel out, or use the wrong pounds per gallon.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 10, pp. 10-4 to 10-5 (Terms and Definitions)_
- Catch it: fuel is weight. Avgas is six pounds a gallon, so 44 gallons is 264 pounds. Oil is seven and a half; in our airplane it's already in the empty weight.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 10, pp. 10-4 to 10-5 (Terms and Definitions); Airman Knowledge Testing Supplement, FAA-CT-8080-2H (2018), Figure 32, p. 2-29_
- Trap two: checking only the takeoff. Fuel burns, the airplane gets lighter, and the CG moves, and it can move out of the envelope. Catch it: work the landing line too, and make sure both points are inside.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 10, p. 10-3; Private Pilot ACS, FAA-S-ACS-6C (Nov 2023), PA.I.F_
- Trap three: a CG inside the range, on an airplane that's too heavy. Top off the auxiliary tanks, and the load comes to 2,958 pounds, over the 2,950 maximum.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 10, pp. 10-6 to 10-7 (Weight and Balance Restrictions); Practice scenario loading and the module's worked answer (practice-tqe-sux.json, load and expected.wb), with the FAA sample airplane of FAA-CT-8080-2H Figures 32 and 33; Airman Knowledge Testing Supplement, FAA-CT-8080-2H (2018), Figure 32, p. 2-29_
- Catch it: check the total weight against the maximum first, then the CG. A CG inside the range doesn't make an overweight airplane safe, or legal.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 10, pp. 10-6 to 10-7 (Weight and Balance Restrictions); 14 CFR 91.9(a) (eCFR, current as of Dec 11, 2026)_
- One picture to keep: the seesaw. The heavier the load, and the farther it sits from the middle, the harder it tips.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 10, p. 10-6, Figures 10-2 to 10-4_
- Five things to remember. Weight times arm equals moment. Total moment divided by total weight equals CG.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 10, p. 10-7 (Computational Method, Figure 10-5)_
- The envelope: maximum weight, and the CG limits.  
  _Source: Airman Knowledge Testing Supplement, FAA-CT-8080-2H (2018), Figure 32, p. 2-29_
- Fuel is weight: six pounds a gallon.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 10, pp. 10-4 to 10-5 (Terms and Definitions)_
- And landing: the CG after the fuel burns.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 10, p. 10-3_
- Now try it yourself. Load the airplane, work the numbers, and fix whatever falls outside the lines.

## Shot list

SCENE shots are 3D renders of the site's own Cessna model (models/c172s.glb) and the Section 3 airport, recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site's real components in demo mode with the practice scenario's data (planning/data/scenarios/practice-tqe-sux.json).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 9.40 s | 3D: the airplane at the tie-down, the camera low by the main wheel, drifting along the fuselage | "Weight and balance goes wrong in the same few ways, again and again. Here are three traps, and how to catch each one." |
| 2 | TEACH | 8.90 s | 26.81 s | The real worksheet: 44 typed as the fuel weight, flagged, then corrected to 264 | "Trap one: the fuel. People write 44, the gallons, in the weight column, or leave the fuel out, or use the wrong pounds per gallon." "Catch it: fuel is weight. Avgas is six pounds a gallon, so 44 gallons is 264 pounds. Oil is seven and a half; in our airplane it's already in the empty weight." |
| 3 | TEACH | 35.21 s | 16.66 s | 3D in flight: the fuel tanks glow as the fuel burns; the label The CG moves | "Trap two: checking only the takeoff. Fuel burns, the airplane gets lighter, and the CG moves, and it can move out of the envelope. Catch it: work the landing line too, and make sure both points are inside." |
| 4 | TEACH | 51.37 s | 30.11 s | The envelope: Fix it's topped-off load sits between the CG limits but above the maximum weight | "Trap three: a CG inside the range, on an airplane that's too heavy. Top off the auxiliary tanks, and the load comes to 2,958 pounds, over the 2,950 maximum." "Catch it: check the total weight against the maximum first, then the CG. A CG inside the range doesn't make an overweight airplane safe, or legal." |
| 5 | TEACH | 80.98 s | 29.88 s | Board: the seesaw memory aid, then the five things to remember in the lesson titles' own words | "One picture to keep: the seesaw. The heavier the load, and the farther it sits from the middle, the harder it tips." "Five things to remember. Weight times arm equals moment. Total moment divided by total weight equals CG." "The envelope: maximum weight, and the CG limits." "Fuel is weight: six pounds a gallon." "And landing: the CG after the fuel burns." |
| 6 | SCENE | 110.36 s | 9.30 s | 3D: the loaded airplane with the doors closing, the camera pulling back | "Now try it yourself. Load the airplane, work the numbers, and fix whatever falls outside the lines." |
| 7 | END | 119.16 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `plane3d`

```json
{"load": {"seats": {"pilot": 0, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [2.6, 0.55, -1.4], "at": [0.4, 1.0, -4.5], "fov": 44}, {"t": 9.4, "pos": [3.0, 0.75, -3.4], "at": [0.2, 1.05, -6.2], "fov": 44}], "grade": "saturate(1.05) sepia(.05)", "duration": 9.75, "scale": 0.75}
```

### Shot 2: TEACH, demo `tour`

```json
{"page": "#/7/work", "keys": [{"t": 0, "view": {"sel": "table.wst", "pad": 14, "max": 1.7}, "move": 0.01, "spot": "table.wst tbody tr:nth-child(5)"}, {"t": 3.9, "do": [{"type": "value", "sel": "#ws-w_fuelMain", "value": "44", "typing": 0.3}]}, {"t": 19.73, "do": [{"type": "value", "sel": "#ws-w_fuelMain", "value": "", "typing": 0}, {"type": "value", "sel": "#ws-w_fuelMain", "value": "264", "typing": 0.4}]}], "css": ".cite{visibility:hidden}table.wst td,table.wst input{font-family:var(--display)!important;font-variant-numeric:tabular-nums}table.wst tbody tr:nth-child(5) td:nth-child(3){color:transparent}", "duration": 27.16}
```

### Shot 3: TEACH, demo `plane3d`

```json
{"place": {"x": 1800, "z": -2400, "h": 1100, "hdg": 2.2}, "fly": {"v": 55}, "prop": 2100, "load": {"seats": {"pilot": 1, "front": 1, "rearL": 1, "rearR": 0}, "bags": [], "fuelGal": 44}, "zones": [{"t": 3.28, "st": "fuel"}], "cam": [{"t": 0, "pos": [-7.5, 3.4, -6.5], "at": [0, 1.4, -2.6], "fov": 38}, {"t": 16.66, "pos": [-9.0, 2.6, -2.0], "at": [0, 1.3, -2.8], "fov": 38}], "labels": [{"t": [4.38, 16.66], "text": "Fuel burns: the CG moves", "at": {"st": 75, "y": 2.55}}], "duration": 17.01, "scale": 0.75}
```

### Shot 4: TEACH, demo `envelope`

```json
{"kicker": "Weight and balance · Mistakes", "title": "Inside the CG range, over the weight", "numbers": false, "points": [{"t": 3.66, "from": "fx-aux", "label": "Topped off"}], "band": {"t": 3.66, "from": "fx-aux"}, "items": [{"t": 3.66, "head": "Topped off: auxiliary tanks full", "body": "The CG is between the limits", "num": "2,958 lb: over the 2,950 maximum", "tn": 12.76, "tone": "no"}, {"t": 17.65, "head": "Catch it", "body": "Check the total weight against the maximum first, then the CG", "tone": "ok"}], "duration": 30.46}
```

### Shot 5: TEACH, demo `board`

```json
{"kicker": "Weight and balance · Remember", "title": "Five things to remember", "layout": "list", "items": [{"t": 0.8, "head": "The seesaw", "body": "Heavier, and farther from the middle, tips harder", "tone": "amber"}, {"t": 13.17, "big": "1", "head": "Weight × arm = moment", "page": 1}, {"t": 17.93, "big": "2", "head": "Total moment ÷ total weight = CG", "page": 1}, {"t": 18.54, "big": "3", "head": "The envelope: maximum weight and the CG limits", "page": 1}, {"t": 22.83, "big": "4", "head": "Fuel is weight: 6 pounds a gallon", "page": 1}, {"t": 26.0, "big": "5", "head": "Landing: the CG after the fuel burns", "page": 1}], "out": 29.58, "duration": 30.23}
```

### Shot 6: SCENE, demo `plane3d`

```json
{"load": {"seats": {"pilot": 1, "front": 1, "rearL": 1, "rearR": 0}, "bags": [{"id": "duffel", "at": "b1"}, {"id": "carryon", "at": "b1"}, {"id": "backpack", "at": "b1"}], "fuelGal": 44}, "rig": [{"k": "door_L", "t": [0, 0], "to": 1}, {"k": "door_L", "t": [0.8, 2.4], "to": 0}], "cam": [{"t": 0, "pos": [4.4, 1.7, -1.8], "at": [0.2, 1.1, -3.0], "fov": 40}, {"t": 9.3, "pos": [8.0, 2.4, 1.6], "at": [0.2, 1.0, -3.2], "fov": 40}], "grade": "saturate(1.05) sepia(.05)", "duration": 9.65, "scale": 0.75}
```

