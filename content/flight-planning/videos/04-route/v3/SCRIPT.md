# fp-04-v3: The line, the checkpoints, the airspace and the altitude

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: fp-04-v3
- Module 4, video 3 of 5: How it works
- Title: The line, the checkpoints, the airspace and the altitude
- Target length: 2:00
- Made: 2:00.233 (120.233 s), 253 words of narration as spoken (245 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- A route is four decisions: the line, the checkpoints, the airspace, and the altitude. Here's how each one works.
- The line first. Draw it from airport to airport, then measure the true course at a meridian near the middle of the route, because meridians come together toward the poles, so the angle changes along the line.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-5 (true course, measured at a meridian near the middle)_
- Lay the plotter's edge on the line, slide its centre hole onto the meridian, and read the angle where the meridian crosses the scale. Point it toward your destination, or you'll read the reciprocal: the way home.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-5 (true course, measured at a meridian near the middle); PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-20 (TC ± WCA = TH ± V = MH ± D = CH; the plotter)_
- For distance, use the plotter's nautical-mile scale for sectionals, or the chart's own scale bar.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-12 (sectional scale, plotter, pilotage, checkpoints, time and fuel)_
- Checkpoints: pick things that stand out and are hard to confuse, like a town with a bridge, a river bend, or a highway crossing. A town drawn as a yellow patch beats a small circle, which may be only a half-dozen houses.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-12 (sectional scale, plotter, pilotage, checkpoints, time and fuel); PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-18 (choosing checkpoints, checking airspace)_
- Airspace: follow the line and note every boundary. For VFR, Class E and Class G need no radio call. Class D and Class C need two-way radio contact before you enter. Class B needs a clearance.  
  _Source: AIM (effective July 9, 2026, Change 3), 3-2-6 (Class E); AIM (effective July 9, 2026, Change 3), 3-3-1 (Class G); 14 CFR 91.129(c)(1), Class D two-way radio (eCFR, read Dec 15, 2026); 14 CFR 91.130(c)(1), Class C two-way radio (eCFR, read Dec 15, 2026); 14 CFR 91.131(a)(1), Class B clearance (eCFR, read Dec 15, 2026)_
- Altitude: first, clear the ground. Away from towns, the legal minimum is 500 feet above the surface. Over a town, 1,000 feet above the highest obstacle.  
  _Source: 14 CFR 91.119(b) and (c), minimum safe altitudes (eCFR, read Dec 15, 2026)_
- Then, more than 3,000 feet above the surface, use the cruising rule. Magnetic course zero to one seventy-nine: odd thousands plus five hundred. One eighty to three fifty-nine: even thousands plus five hundred.  
  _Source: 14 CFR 91.159(a), VFR cruising altitudes (eCFR, read Dec 15, 2026)_

## Shot list

SCENE shots are 3D renders of the site's own Cessna model (models/c172s.glb) and the Section 3 airport, recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site's real components in demo mode with the practice scenario's data (planning/data/scenarios/practice-tqe-sux.json).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 9.66 s | 3D: the airplane in cruise high over farmland | "A route is four decisions: the line, the checkpoints, the airspace, and the altitude. Here's how each one works." |
| 2 | TEACH | 9.16 s | 39.54 s | The real plotter: the line drawn, the plotter laid on it at the middle meridian, then slid back to measure distance | "The line first. Draw it from airport to airport, then measure the true course at a meridian near the middle of the route, because meridians come together toward the poles, so the angle changes along the line." "Lay the plotter's edge on the line, slide its centre hole onto the meridian, and read the angle where the meridian crosses the scale. Point it toward your destination, or you'll read the reciprocal: the way home." "For distance, use the plotter's nautical-mile scale for sectionals, or the chart's own scale bar." |
| 3 | TEACH | 48.20 s | 18.64 s | The real chart: a town drawn in yellow, then a town drawn as a small circle | "Checkpoints: pick things that stand out and are hard to confuse, like a town with a bridge, a river bend, or a highway crossing. A town drawn as a yellow patch beats a small circle, which may be only a half-dozen houses." |
| 4 | TEACH | 66.34 s | 18.20 s | The real airspace part: each stretch of the route lit in turn, Class D last | "Airspace: follow the line and note every boundary. For VFR, Class E and Class G need no radio call. Class D and Class C need two-way radio contact before you enter. Class B needs a clearance." |
| 5 | TEACH | 84.04 s | 15.42 s | The real side view: the route over the ground | "Altitude: first, clear the ground. Away from towns, the legal minimum is 500 feet above the surface. Over a town, 1,000 feet above the highest obstacle." |
| 6 | TEACH | 98.96 s | 19.52 s | Board: the VFR cruising altitude rule, each part as the voice says it | "Then, more than 3,000 feet above the surface, use the cruising rule. Magnetic course zero to one seventy-nine: odd thousands plus five hundred. One eighty to three fifty-nine: even thousands plus five hundred." |
| 7 | END | 117.98 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `plane3d`

```json
{"place": {"x": -6000, "z": 600, "h": 900, "hdg": 0.05}, "fly": {"v": 55}, "prop": 2100, "load": {"seats": {"pilot": 1, "front": 1, "rearL": 1, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [-6, 3.0, -16], "at": [0, 1.0, 2], "fov": 40}, {"t": 9.66, "pos": [-9, 4.0, -13], "at": [0, 1.0, 2], "fov": 40}], "grade": "saturate(1.05) sepia(.05)", "duration": 10.01, "scale": 0.75}
```

### Shot 2: TEACH, demo `tour`

```json
{"page": "#/4/draw", "keys": [{"t": 0, "view": {"sel": "#rchart", "pad": 8, "max": 1.3}, "spot": "#rchart", "move": 0.01}, {"t": 2.64, "do": [{"type": "click", "sel": "#lesson-route-draw button[data-act=draw]"}, {"type": "click", "sel": "button[data-end=TQE]"}, {"type": "click", "sel": "button[data-end=SUX]"}]}, {"t": 17.37, "do": [{"type": "click", "sel": "button[data-act=show-course]"}]}, {"t": 32.72, "do": [{"type": "click", "sel": "button[data-act=show-dist]"}]}], "css": ".cite{visibility:hidden}.cands .pos,.astrip-l,.segs .sh b,#rnext{visibility:hidden}.vids{display:none!important}", "duration": 39.89}
```

### Shot 3: TEACH, demo `tour`

```json
{"page": "#/4/checkpoints", "keys": [{"t": 0, "view": {"sel": "#rchart", "pad": 8, "max": 1.3}, "spot": "#rchart", "move": 0.01}, {"t": 6.96, "do": [{"type": "chart", "box": [845, 1617, 1305, 2077], "dur": 1.6}]}, {"t": 14.54, "do": [{"type": "chart", "box": [675, 1380, 1135, 1840], "dur": 1.6}]}], "css": ".cite{visibility:hidden}.cands .pos,.astrip-l,.segs .sh b,#rnext{visibility:hidden}.vids{display:none!important}", "store": {"v": 1, "scenario": "practice-tqe-sux", "scenarios": {"practice-tqe-sux": {"steps": {"4": {"drawn": true}}}}}, "duration": 18.99}
```

### Shot 4: TEACH, demo `tour`

```json
{"page": "#/4/airspace", "keys": [{"t": 0, "view": {"sel": "#rchart", "pad": 8, "max": 1.3}, "spot": "#rchart", "move": 0.01}, {"t": 7.3, "do": [{"type": "focus", "sel": "li.seg[data-seg=enroute]"}]}, {"t": 11.04, "do": [{"type": "focus", "sel": "li.seg[data-seg=sux-d]"}, {"type": "chart", "box": [515, 604, 1175, 1264], "dur": 1.6}]}], "css": ".cite{visibility:hidden}.cands .pos,.astrip-l,.segs .sh b,#rnext{visibility:hidden}.vids{display:none!important}", "store": {"v": 1, "scenario": "practice-tqe-sux", "scenarios": {"practice-tqe-sux": {"steps": {"4": {"drawn": true}}}}}, "duration": 18.55}
```

### Shot 5: TEACH, demo `tour`

```json
{"page": "#/4/altitude", "keys": [{"t": 0, "view": {"sel": "figure.prof", "pad": 14, "max": 1.5}, "spot": "figure.prof svg", "move": 0.01}], "css": ".cite{visibility:hidden}.cands .pos,.astrip-l,.segs .sh b,#rnext{visibility:hidden}.vids{display:none!important}figure.prof svg text{visibility:hidden}", "store": {"v": 1, "scenario": "practice-tqe-sux", "scenarios": {"practice-tqe-sux": {"steps": {"4": {"drawn": true}}}}}, "duration": 15.77}
```

### Shot 6: TEACH, demo `board`

```json
{"kicker": "Route on the sectional · How it works", "title": "The cruising rule", "layout": "list", "cols": 2, "items": [{"t": 1.96, "head": "More than 3,000 ft above the surface", "body": "Use the cruising rule"}, {"t": 8.1, "head": "0° to 179° magnetic", "body": "Odd thousands + 500 ft", "tone": "amber"}, {"t": 14.0, "head": "180° to 359° magnetic", "body": "Even thousands + 500 ft", "tone": "ok"}], "duration": 19.87}
```

