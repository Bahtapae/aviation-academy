# fp-05-v1: Why the wind changes your heading

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: fp-05-v1
- Module 5, video 1 of 5: Why it matters
- Title: Why the wind changes your heading
- Target length: 2:00
- Made: 2:00.067 (120.067 s), 276 words of narration as spoken (261 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: Drift with no wind correction is computed, not quoted: crosswind 13 kt x sin(346.6 - 305 = 41.6 deg) = 8.6 kt, over the 16 min of cruise legs = 2.3 NM (the scenario wind is made up; the climb is left out).

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Watch this airplane. Its nose points one way, but it moves another, sliding along the runway like a boat crossing a river.
- That is the wind at work. The airplane flies through the air, and the whole body of air is moving over the ground.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, pp. 16-13 to 16-15 (dead reckoning, the wind triangle)_
- Point the nose straight down the course with a wind from the right, and the airplane drifts off to the left.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, pp. 16-13 to 16-15 (dead reckoning, the wind triangle)_
- To hold a line over the ground, you turn the nose partly into the wind, just enough that your heading and the wind's push add up to the course you want.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-16, and glossary, Wind correction angle_
- Pilots draw it as a triangle: the airplane's heading and true airspeed, plus the wind, give the path over the ground and the groundspeed.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, pp. 16-13 to 16-15 (dead reckoning, the wind triangle)_
- On our trip, the wind at 4,500 feet is from 305 degrees at 13 knots. To hold the course of 347, the nose points 3.2 degrees left, at 344. And the groundspeed drops from 158 to 148 knots.  
  _Source: Practice scenario navlog (expected.nav: wind 305 at 13 made up, TAS 158, GS 148): made up for training; PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-16, and glossary, Wind correction angle_
- Ignore the wind on our trip, and by Sioux Gateway it would push you more than 2 nautical miles off the line: far enough to be looking at the wrong town. Fly the numbers from a navigation log, and each checkpoint shows up when you expect it.  
  _Source: Practice scenario navlog (expected.nav: wind 305 at 13 made up, TAS 158, GS 148): made up for training; PHAK, FAA-H-8083-25C (2023), ch. 16, pp. 16-13 to 16-15 (dead reckoning, the wind triangle)_
- On the practical test, you prepare and use a flight log, and reach each checkpoint within 5 minutes of your estimate.  
  _Source: Private Pilot ACS, FAA-S-ACS-6C, PA.VI.A (Pilotage and Dead Reckoning) S1, S6, R3_
- That's Step 5: the wind triangle, the heading chain from true course to compass heading, and the navigation log, with an E6B if you want one.
- Next, the eleven key terms behind the log.

## Shot list

SCENE shots are 3D renders of the site's own Cessna model (models/c172s.glb) and the Section 3 airport, recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site's real components in demo mode with the practice scenario's data (planning/data/scenarios/practice-tqe-sux.json).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 38.33 s | 3D: from high behind, the airplane flies along the runway with its nose turned into a crosswind (a crab); labels Points here, Moves here | "Watch this airplane. Its nose points one way, but it moves another, sliding along the runway like a boat crossing a river." "That is the wind at work. The airplane flies through the air, and the whole body of air is moving over the ground." "Point the nose straight down the course with a wind from the right, and the airplane drifts off to the left." "To hold a line over the ground, you turn the nose partly into the wind, just enough that your heading and the wind's push add up to the course you want." |
| 2 | TEACH | 37.83 s | 34.80 s | The real Step 5 wind triangle: its sides lit as the voice names them; the numbers show as they are said | "Pilots draw it as a triangle: the airplane's heading and true airspeed, plus the wind, give the path over the ground and the groundspeed." "On our trip, the wind at 4,500 feet is from 305 degrees at 13 knots. To hold the course of 347, the nose points 3.2 degrees left, at 344. And the groundspeed drops from 158 to 148 knots." |
| 3 | TEACH | 72.13 s | 28.44 s | Board: wind ignored, versus a navigation log; what the practical test asks | "Ignore the wind on our trip, and by Sioux Gateway it would push you more than 2 nautical miles off the line: far enough to be looking at the wrong town. Fly the numbers from a navigation log, and each checkpoint shows up when you expect it." "On the practical test, you prepare and use a flight log, and reach each checkpoint within 5 minutes of your estimate." |
| 4 | TEACH | 100.07 s | 13.44 s | The real Step 5 page: its three tabs lit in turn | "That's Step 5: the wind triangle, the heading chain from true course to compass heading, and the navigation log, with an E6B if you want one." |
| 5 | SCENE | 113.01 s | 5.30 s | 3D: the airplane in cruise over farmland, seen from behind and above | "Next, the eleven key terms behind the log." |
| 6 | END | 117.81 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `plane3d`

```json
{"world": true, "place": {"x": -1700, "z": 0, "h": 45, "hdg": 0.35}, "prop": 2100, "fly": {"v": 40.0, "drift": [0, -13.716]}, "load": {"seats": {"pilot": 1, "front": 1, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [-1752.0, 75.0, 0.0], "at": [-1682.0, 45, 0], "fov": 44, "ease": "linear"}, {"t": 10, "pos": [-1376.25, 75.0, 0.0], "at": [-1306.25, 45, 0], "fov": 44, "ease": "linear"}, {"t": 20, "pos": [-1000.5, 75.0, 0.0], "at": [-930.5, 45, 0], "fov": 44, "ease": "linear"}, {"t": 30, "pos": [-624.75, 75.0, 0.0], "at": [-554.75, 45, 0], "fov": 44, "ease": "linear"}, {"t": 40, "pos": [-249.0, 75.0, 0.0], "at": [-179.0, 45, 0], "fov": 44, "ease": "linear"}, {"t": 50, "pos": [126.75, 75.0, 0.0], "at": [196.75, 45, 0], "fov": 44, "ease": "linear"}, {"t": 60, "pos": [502.49, 75.0, 0.0], "at": [572.49, 45, 0], "fov": 44, "ease": "linear"}, {"t": 70, "pos": [878.24, 75.0, 0.0], "at": [948.24, 45, 0], "fov": 44, "ease": "linear"}, {"t": 80, "pos": [1253.99, 75.0, 0.0], "at": [1323.99, 45, 0], "fov": 44, "ease": "linear"}], "labels": [{"t": [4.293, 11.897], "text": "Points here", "at": [0, 1.2, 30], "dx": 150, "kind": "amber"}, {"t": [5.333, 11.897], "text": "Moves here", "at": [10.29, 0.4, 28.18], "dx": -60, "kind": "ok"}, {"t": [31.704, 38.329], "text": "Nose into the wind", "at": [0, 1.2, 30], "kind": "amber"}], "duration": 38.679, "scale": 0.75}
```

### Shot 2: TEACH, demo `tour`

```json
{"page": "#/5/wind", "keys": [{"t": 0, "view": {"sel": "#wt", "pad": 16, "max": 1.6}, "spot": "#wt", "move": 0.01}, {"t": 12.857, "view": {"sel": "#lesson-nav-wind", "pad": 10, "top": 60, "max": 1.25}, "spot": "#wt", "move": 1.2, "do": [{"type": "class", "sel": "body", "cls": "vs"}]}, {"t": 16.677, "do": [{"type": "class", "sel": "body", "cls": "ww"}]}, {"t": 22.097, "do": [{"type": "class", "sel": "body", "cls": "wc"}]}, {"t": 26.697, "spot": "#wtread", "do": [{"type": "class", "sel": "body", "cls": "wr"}]}, {"t": 27.257, "do": [{"type": "class", "sel": "body", "cls": "wh"}]}, {"t": 30.697, "do": [{"type": "class", "sel": "body", "cls": "wt"}]}, {"t": 32.217, "do": [{"type": "class", "sel": "body", "cls": "wg"}]}], "css": ".cite{visibility:hidden}#wt text,#wtread{visibility:hidden}#wtread{transition:none}body.vs #wt text.d{visibility:visible}body:not(.ww) #wt .wt-dial>text:last-of-type{visibility:hidden}body.ww #wt text.w{visibility:visible}body.wc #wt text.c,body.wc #wt text.g{visibility:visible}body:not(.wg) #wt text.g tspan:nth-child(2){visibility:hidden}body.wh #wt text.h{visibility:visible}body:not(.wt) #wt text.h tspan:nth-child(2){visibility:hidden}body.wr #wtread{visibility:visible}#wtread .wtread>div:nth-child(n+4){visibility:hidden}body:not(.wh) #wtread .wtread>div:nth-child(2){visibility:hidden}body:not(.wg) #wtread .wtread>div:nth-child(3){visibility:hidden}", "duration": 35.152}
```

### Shot 3: TEACH, demo `board`

```json
{"kicker": "Navigation log and E6B · Why it matters", "title": "The wind, ignored or planned", "layout": "grid", "cols": 2, "items": [{"t": 8.073, "head": "Ignored", "body": "More than 2 NM off the line by Sioux Gateway", "tone": "no"}, {"t": 13.473, "head": "Planned", "body": "Each checkpoint shows up when you expect it", "tone": "ok"}, {"t": 20.777, "head": "The practical test", "body": "Prepare and use a flight log"}, {"t": 26.297, "head": "Within 5 minutes", "body": "Of your estimate, at each checkpoint", "tone": "amber"}], "duration": 28.792}
```

### Shot 4: TEACH, demo `tour`

```json
{"page": "#/5/wind", "keys": [{"t": 0, "view": null, "spot": ".page.navlog h2.step", "move": 0.01}, {"t": 3.633, "view": {"sel": "#ntabs", "pad": 30, "max": 2.2}, "spot": "#ntabs nav.tabs a:nth-child(1)", "move": 1.0}, {"t": 4.693, "spot": "#ntabs nav.tabs a:nth-child(2)"}, {"t": 9.213, "spot": "#ntabs nav.tabs a:nth-child(3)"}], "css": ".cite{visibility:hidden}#wt text{visibility:hidden}#wtread{visibility:hidden}.page.navlog .kicker{visibility:hidden}", "duration": 13.788}
```

### Shot 5: SCENE, demo `plane3d`

```json
{"place": {"x": -6000, "z": 600, "h": 900, "hdg": 0.05}, "fly": {"v": 55}, "prop": 2100, "load": {"seats": {"pilot": 1, "front": 1, "rearL": 1, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [-6, 3.0, -16], "at": [0, 1.0, 2], "fov": 40}, {"t": 5.298, "pos": [-9, 4.0, -13], "at": [0, 1.0, 2], "fov": 40}], "duration": 5.648, "scale": 0.75}
```

