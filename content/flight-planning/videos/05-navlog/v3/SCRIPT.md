# fp-05-v3: The wind triangle and the heading chain

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: fp-05-v3
- Module 5, video 3 of 5: How it works
- Title: The wind triangle and the heading chain
- Target length: 2:00
- Made: 2:00.180 (120.18 s), 232 words of narration as spoken (216 as captioned, numbers as numerals), mix -16.1 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The heading chain uses the PHAK worked example (PHAK 16-20) as the site does: the site note says the PHAK reads the variation as 6.30 deg E and then uses 7 deg E; the video copies the PHAK numbers (site VERIFY note on #/5/chain, hidden in this shot).

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Think of swimming across a river. Aim straight for the far bank, and the current carries you downstream. Aim a little upstream, and you land where you meant to.
- The wind triangle does the same sum: heading and true airspeed, plus the wind, give track and groundspeed. Winds aloft forecasts give the direction from true north, so solve the triangle against the true course, then convert.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, pp. 16-13 to 16-15 (dead reckoning, the wind triangle); PHAK, FAA-H-8083-25C (2023), ch. 13, pp. 13-12 to 13-13 (winds aloft forecast: true direction)_
- The FAA's own example: true course 090, wind from 045 at 40 knots, true airspeed 120. The triangle gives a true heading of 076, fourteen degrees left, and a groundspeed of 88 knots.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, pp. 16-13 to 16-15 (dead reckoning, the wind triangle)_
- Then the chain. True course, plus or minus the wind correction, is true heading. Plus or minus variation, magnetic heading. Plus or minus deviation, compass heading. Here is the FAA's own example.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-20 (TC ± WCA = TH ± V = MH ± D = CH; the plotter)_
- True course 031. The wind needs 3 degrees left: true heading 028. Variation 7 east, subtract: magnetic heading 021. The card says add 2: compass heading 023.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-20 (TC ± WCA = TH ± V = MH ± D = CH; the plotter)_
- To remember which way variation goes: east is least, west is best. Subtract east variation, add west. Deviation comes from the card mounted near the compass.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-8 (east is least, west is best; deviation)_
- Last, time and fuel. Time is distance divided by groundspeed. Fuel is time times the burn. And add the climb, which takes longer and burns more: the FAA example adds 5 minutes.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-12 (sectional scale, plotter, pilotage, checkpoints, time and fuel); PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-21 (the flight log, climb time added)_

## Shot list

SCENE shots are 3D renders of the site's own Cessna model (models/c172s.glb) and the Section 3 airport, recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site's real components in demo mode with the practice scenario's data (planning/data/scenarios/practice-tqe-sux.json).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 11.86 s | 3D: the crab from above, the airplane holding the runway line with its nose turned into the wind | "Think of swimming across a river. Aim straight for the far bank, and the current carries you downstream. Aim a little upstream, and you land where you meant to." |
| 2 | TEACH | 11.36 s | 18.96 s | The real wind triangle (numbers hidden): heading side, wind side, track side lit | "The wind triangle does the same sum: heading and true airspeed, plus the wind, give track and groundspeed. Winds aloft forecasts give the direction from true north, so solve the triangle against the true course, then convert." |
| 3 | TEACH | 29.82 s | 21.26 s | Board: the PHAK's wind triangle example, each number as the voice says it | "The FAA's own example: true course 090, wind from 045 at 40 knots, true airspeed 120. The triangle gives a true heading of 076, fourteen degrees left, and a groundspeed of 88 knots." |
| 4 | TEACH | 50.58 s | 36.71 s | The real heading chain with the PHAK's worked example, one step per click as the voice reads it | "Then the chain. True course, plus or minus the wind correction, is true heading. Plus or minus variation, magnetic heading. Plus or minus deviation, compass heading. Here is the FAA's own example." "True course 031. The wind needs 3 degrees left: true heading 028. Variation 7 east, subtract: magnetic heading 021. The card says add 2: compass heading 023." |
| 5 | TEACH | 86.79 s | 14.76 s | The real East is least, west is best card on the Step 5 page | "To remember which way variation goes: east is least, west is best. Subtract east variation, add west. Deviation comes from the card mounted near the compass." |
| 6 | TEACH | 101.05 s | 17.38 s | Board: time, fuel and the climb | "Last, time and fuel. Time is distance divided by groundspeed. Fuel is time times the burn. And add the climb, which takes longer and burns more: the FAA example adds 5 minutes." |
| 7 | END | 117.93 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `plane3d`

```json
{"world": true, "place": {"x": -1250, "z": 0, "h": 45, "hdg": 0.35}, "prop": 2100, "fly": {"v": 40.0, "drift": [0, -13.716]}, "load": {"seats": {"pilot": 1, "front": 1, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [-1252.0, 93.0, 0.0], "at": [-1244.0, 45, 0], "fov": 40, "ease": "linear"}, {"t": 10, "pos": [-876.25, 93.0, 0.0], "at": [-868.25, 45, 0], "fov": 40, "ease": "linear"}, {"t": 20, "pos": [-500.5, 93.0, 0.0], "at": [-492.5, 45, 0], "fov": 40, "ease": "linear"}, {"t": 30, "pos": [-124.75, 93.0, 0.0], "at": [-116.75, 45, 0], "fov": 40, "ease": "linear"}, {"t": 40, "pos": [251.0, 93.0, 0.0], "at": [259.0, 45, 0], "fov": 40, "ease": "linear"}, {"t": 50, "pos": [626.75, 93.0, 0.0], "at": [634.75, 45, 0], "fov": 40, "ease": "linear"}, {"t": 60, "pos": [1002.49, 93.0, 0.0], "at": [1010.49, 45, 0], "fov": 40, "ease": "linear"}, {"t": 70, "pos": [1378.24, 93.0, 0.0], "at": [1386.24, 45, 0], "fov": 40, "ease": "linear"}, {"t": 80, "pos": [1753.99, 93.0, 0.0], "at": [1761.99, 45, 0], "fov": 40, "ease": "linear"}], "duration": 12.21, "scale": 0.75}
```

### Shot 2: TEACH, demo `tour`

```json
{"page": "#/5/wind", "keys": [{"t": 0, "view": {"sel": "#wt", "pad": 16, "max": 1.6}, "spot": "#wt", "move": 0.01}], "css": ".cite{visibility:hidden}#wt text{visibility:hidden}#wtread{visibility:hidden}", "duration": 19.31}
```

### Shot 3: TEACH, demo `board`

```json
{"kicker": "Navigation log and E6B · How it works", "title": "The FAA's wind triangle example", "layout": "list", "cols": 2, "items": [{"t": 4.92, "head": "True course 090°"}, {"t": 8.54, "head": "Wind 045° at 40 kt"}, {"t": 10.88, "head": "True airspeed 120 kt"}, {"t": 17.34, "head": "True heading 076°", "body": "14° left", "tone": "ok"}, {"t": 20.16, "head": "Groundspeed 88 kt", "tone": "ok"}], "duration": 21.61}
```

### Shot 4: TEACH, demo `tour`

```json
{"page": "#/5/chain", "keys": [{"t": 0, "view": {"sel": "#chain", "pad": 14, "max": 1.4}, "spot": "#chain", "move": 0.01}, {"t": 19.09, "do": [{"type": "click", "sel": "#chain button.btn.sm"}]}, {"t": 22.61, "do": [{"type": "click", "sel": "#chain button.btn.sm"}]}, {"t": 23.51, "do": [{"type": "click", "sel": "#chain button.btn.sm"}]}, {"t": 25.89, "do": [{"type": "click", "sel": "#chain button.btn.sm"}]}, {"t": 29.77, "do": [{"type": "click", "sel": "#chain button.btn.sm"}]}, {"t": 32.79, "do": [{"type": "click", "sel": "#chain button.btn.sm"}]}, {"t": 34.35, "do": [{"type": "click", "sel": "#chain button.btn.sm"}]}], "css": ".cite{visibility:hidden}#chainwhy,#chain .verify{visibility:hidden}", "duration": 37.06}
```

### Shot 5: TEACH, demo `tour`

```json
{"page": "#/5/chain", "keys": [{"t": 0, "view": {"sel": "[data-spot=east-least]", "pad": 18, "max": 1.6}, "spot": "[data-spot=east-least]", "move": 0.01}, {"t": 10.38, "view": {"sel": "#lesson-nav-deviation", "pad": 18, "max": 1.6}, "spot": "#lesson-nav-deviation", "move": 1.0}], "css": ".cite{visibility:hidden}[data-spot=east-least] p.small,#lesson-nav-deviation [data-spot=dev-card]{visibility:hidden}", "duration": 15.11}
```

### Shot 6: TEACH, demo `board`

```json
{"kicker": "Navigation log and E6B · How it works", "title": "Time and fuel", "layout": "list", "cols": 2, "items": [{"t": 3.4, "head": "Time = distance ÷ groundspeed"}, {"t": 6.88, "head": "Fuel = time × burn"}, {"t": 10.14, "head": "Add the climb", "body": "The FAA example adds 5 minutes", "tone": "amber"}], "duration": 17.73}
```

