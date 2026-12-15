# fp-05-v2: Navigation log and E6B: the key terms

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: fp-05-v2
- Module 5, video 2 of 5: Key terms
- Title: Navigation log and E6B: the key terms
- Target length: 2:00
- Made: 2:00.033 (120.033 s), 224 words of narration as spoken (224 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.9 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Eleven terms carry the navigation log. They come in a chain, so learn them in order.
- True airspeed: how fast the airplane moves through the air. Groundspeed: how fast it moves over the ground. The wind makes the difference: a headwind slows you over the ground, and a tailwind speeds you up.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 8, p. 8-9 (true airspeed); PHAK, FAA-H-8083-25C (2023), ch. 16, pp. 16-13 to 16-15 (dead reckoning, the wind triangle)_
- Wind correction angle: how far you turn the nose into the wind to stay on course. Wind from the right, add it. From the left, subtract it.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-16, and glossary, Wind correction angle_
- True heading: the true course with the wind correction applied. Magnetic variation: the angle between true north and magnetic north, from the magenta dashed lines on the chart. Apply it, and you have magnetic heading.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-20 (TC ± WCA = TH ± V = MH ± D = CH; the plotter); PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-6 (variation, isogonic lines)_
- Deviation: the compass's own error in this airplane, caused by its own magnetic influences, and read from the card mounted near the compass. Apply it, and you have compass heading, the number you fly.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-8 (east is least, west is best; deviation); PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-20 (TC ± WCA = TH ± V = MH ± D = CH; the plotter)_
- Estimated time en route: how long a leg takes. Distance divided by groundspeed, times sixty for minutes.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-12 (sectional scale, plotter, pilotage, checkpoints, time and fuel)_
- The navigation log is the trip's worksheet: every checkpoint, with its distance, time, headings, groundspeed and fuel. And the E6B is the pilot's slide rule: time, speed and fuel on one side, the wind triangle on the other.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-20 (TC ± WCA = TH ± V = MH ± D = CH; the plotter); PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-12 (sectional scale, plotter, pilotage, checkpoints, time and fuel)_
- True airspeed. Groundspeed. Wind correction angle. True heading. Variation. Magnetic heading. Deviation. Compass heading. Time en route. The log. The E6B.

## Shot list

SCENE shots are 3D renders of the site's own Cessna model (models/c172s.glb) and the Section 3 airport, recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site's real components in demo mode with the practice scenario's data (planning/data/scenarios/practice-tqe-sux.json).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 8.39 s | 3D: the airplane in cruise, a slow arc from the side to behind | "Eleven terms carry the navigation log. They come in a chain, so learn them in order." |
| 2 | TEACH | 7.89 s | 29.14 s | 3D: the crab from above; labels True airspeed (through the air), Groundspeed (over the ground), Wind correction angle | "True airspeed: how fast the airplane moves through the air. Groundspeed: how fast it moves over the ground. The wind makes the difference: a headwind slows you over the ground, and a tailwind speeds you up." "Wind correction angle: how far you turn the nose into the wind to stay on course. Wind from the right, add it. From the left, subtract it." |
| 3 | TEACH | 36.53 s | 35.50 s | Board: true heading, variation, magnetic heading, deviation, compass heading, as a chain | "True heading: the true course with the wind correction applied. Magnetic variation: the angle between true north and magnetic north, from the magenta dashed lines on the chart. Apply it, and you have magnetic heading." "Deviation: the compass's own error in this airplane, caused by its own magnetic influences, and read from the card mounted near the compass. Apply it, and you have compass heading, the number you fly." |
| 4 | TEACH | 71.53 s | 30.48 s | The real navigation log form: its columns lit as the voice names them | "Estimated time en route: how long a leg takes. Distance divided by groundspeed, times sixty for minutes." "The navigation log is the trip's worksheet: every checkpoint, with its distance, time, headings, groundspeed and fuel. And the E6B is the pilot's slide rule: time, speed and fuel on one side, the wind triangle on the other." |
| 5 | TEACH | 101.51 s | 16.77 s | Board: all eleven terms lit in turn | "True airspeed. Groundspeed. Wind correction angle. True heading. Variation. Magnetic heading. Deviation. Compass heading. Time en route. The log. The E6B." |
| 6 | END | 117.77 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `plane3d`

```json
{"place": {"x": -5000, "z": 500, "h": 900, "hdg": 0.05}, "fly": {"v": 55}, "prop": 2100, "load": {"seats": {"pilot": 1, "front": 1, "rearL": 1, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [-12, 1.5, 2], "at": [0, 1.0, -2], "fov": 40}, {"t": 8.386, "pos": [-8, 3.0, -12], "at": [0, 1.0, -1], "fov": 40}], "duration": 8.736, "scale": 0.75}
```

### Shot 2: TEACH, demo `plane3d`

```json
{"world": true, "place": {"x": -1700, "z": 0, "h": 45, "hdg": 0.35}, "prop": 2100, "fly": {"v": 40.0, "drift": [0, -13.716]}, "load": {"seats": {"pilot": 1, "front": 1, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [-1752.0, 75.0, 0.0], "at": [-1682.0, 45, 0], "fov": 44, "ease": "linear"}, {"t": 10, "pos": [-1376.25, 75.0, 0.0], "at": [-1306.25, 45, 0], "fov": 44, "ease": "linear"}, {"t": 20, "pos": [-1000.5, 75.0, 0.0], "at": [-930.5, 45, 0], "fov": 44, "ease": "linear"}, {"t": 30, "pos": [-624.75, 75.0, 0.0], "at": [-554.75, 45, 0], "fov": 44, "ease": "linear"}, {"t": 40, "pos": [-249.0, 75.0, 0.0], "at": [-179.0, 45, 0], "fov": 44, "ease": "linear"}, {"t": 50, "pos": [126.75, 75.0, 0.0], "at": [196.75, 45, 0], "fov": 44, "ease": "linear"}, {"t": 60, "pos": [502.49, 75.0, 0.0], "at": [572.49, 45, 0], "fov": 44, "ease": "linear"}, {"t": 70, "pos": [878.24, 75.0, 0.0], "at": [948.24, 45, 0], "fov": 44, "ease": "linear"}, {"t": 80, "pos": [1253.99, 75.0, 0.0], "at": [1323.99, 45, 0], "fov": 44, "ease": "linear"}], "labels": [{"t": [2.395, 6.135], "text": "True airspeed: through the air", "at": [0, 1.2, 30], "kind": "amber"}, {"t": [6.235, 18.768], "text": "Groundspeed: over the ground", "at": [10.29, 0.4, 28.18], "kind": "ok"}, {"t": [19.408, 29.14], "text": "Wind correction angle", "at": [2.61, 0.8, 15], "kind": "amber"}], "duration": 29.49, "scale": 0.75}
```

### Shot 3: TEACH, demo `board`

```json
{"kicker": "Navigation log and E6B · Key terms", "title": "From course to compass", "layout": "list", "cols": 2, "items": [{"t": 2.195, "head": "True heading", "body": "True course with the wind correction"}, {"t": 7.195, "head": "Variation", "body": "True north to magnetic north; from the chart", "tone": "amber"}, {"t": 17.795, "head": "Magnetic heading"}, {"t": 19.748, "head": "Deviation", "body": "The compass's own error; from the card in the airplane", "tone": "amber"}, {"t": 32.888, "head": "Compass heading", "body": "The number you fly", "tone": "ok"}], "duration": 35.85}
```

### Shot 4: TEACH, demo `tour`

```json
{"page": "#/5/log", "keys": [{"t": 0, "view": {"sel": "#nlform", "pad": 14, "max": 1.3}, "spot": "#nlform", "move": 0.01}, {"t": 2.635, "spot": "#nlform th[data-spot=leg-time]"}, {"t": 15.228, "spot": "#nlform"}, {"t": 21.208, "view": {"sel": "#lesson-nav-log", "pad": 14, "max": 1.2}, "spot": "#nlform button.btn.ghost", "move": 1.0}], "css": ".cite{visibility:hidden}table.nl caption{visibility:hidden}table.nl caption .tonly{visibility:visible}#nlform tbody tr:nth-child(3)>td:nth-child(4) small{visibility:hidden}#nlform td,#nlform td *{color:transparent!important}#nlform tr.climb th small{visibility:hidden}", "duration": 30.83}
```

### Shot 5: TEACH, demo `board`

```json
{"kicker": "Navigation log and E6B · Key terms", "title": "All eleven", "layout": "grid", "cols": 3, "items": [{"t": 2.395, "head": "True airspeed (TAS)"}, {"t": 3.635, "head": "Groundspeed (GS)"}, {"t": 5.315, "head": "Wind correction angle (WCA)"}, {"t": 6.035, "head": "True heading (TH)"}, {"t": 7.195, "head": "Variation"}, {"t": 8.855, "head": "Magnetic heading (MH)"}, {"t": 10.095, "head": "Deviation"}, {"t": 11.635, "head": "Compass heading (CH)"}, {"t": 13.075, "head": "Estimated time en route (ETE)"}, {"t": 13.955, "head": "Navigation log"}, {"t": 15.615, "head": "E6B flight computer"}], "duration": 17.116}
```

