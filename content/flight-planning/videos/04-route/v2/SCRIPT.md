# fp-04-v2: Route on the sectional: the key terms

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: fp-04-v2
- Module 4, video 2 of 5: Key terms
- Title: Route on the sectional: the key terms
- Target length: 2:00
- Made: 2:02.367 (122.367 s), 245 words of narration as spoken (236 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.8 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Thirteen terms help you read the chart. Here they are, in the order you use them.
- Sectional chart: the pilot's map for flying by what you see. It's drawn at one to 500,000: one inch is about 6.86 nautical miles.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-12 (sectional scale, plotter, pilotage, checkpoints, time and fuel)_
- Latitude and longitude: the grid that pins down any point. Lines of latitude run east and west. Meridians, the lines of longitude, run from pole to pole and point to true north.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-3 (latitude and longitude, meridians)_
- True course: the direction of your line, measured clockwise from true north at a meridian. You measure it with a plotter: a protractor and a ruler in one.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-5 (true course, measured at a meridian near the middle); PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-12 (sectional scale, plotter, pilotage, checkpoints, time and fuel)_
- Checkpoint: a landmark you plan to see on the way. Pilotage: finding your way by those landmarks. Dead reckoning: finding your way by heading, speed and time.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-12 (sectional scale, plotter, pilotage, checkpoints, time and fuel); PHAK, FAA-H-8083-25C (2023), ch. 16, pp. 16-13 to 16-15 (dead reckoning, the wind triangle)_
- Airspace classes: blocks of sky with their own entry rules. Classes A to E are controlled; Class G is not. Special use airspace: areas set aside for things like military training.  
  _Source: AIM (effective July 9, 2026, Change 3), 3-2-1 (controlled airspace: Classes A, B, C, D and E); AIM (effective July 9, 2026, Change 3), 3-3-1 (Class G); AIM (effective July 9, 2026, Change 3), 3-4-2 to 3-4-7 (special use airspace)_
- Maximum elevation figure: the big number in each box of the chart, the highest terrain or obstacle in it, rounded up. 24 means 2,400 feet.  
  _Source: Aeronautical Chart Users' Guide (July 9, 2026), VFR Terms and Symbols, p. 12 (maximum elevation figure)_
- Isogonic line: a magenta dashed line joining places with the same variation, the angle between true and magnetic north. VFR cruising altitude: the altitude rule for your direction of flight.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-6 (variation, isogonic lines); 14 CFR 91.159(a), VFR cruising altitudes (eCFR, read Dec 15, 2026)_
- Sectional, latitude and longitude, meridian, true course, plotter, checkpoint, pilotage, dead reckoning, airspace classes, special use airspace, MEF, isogonic line, and cruising altitude.

## Shot list

SCENE shots are 3D renders of the site's own Cessna model (models/c172s.glb) and the Section 3 airport, recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site's real components in demo mode with the practice scenario's data (planning/data/scenarios/practice-tqe-sux.json).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 5.95 s | 3D: the airplane cruising toward the river valley | "Thirteen terms help you read the chart. Here they are, in the order you use them." |
| 2 | TEACH | 5.45 s | 28.63 s | The real Figure 78 chart excerpt in Step 4: the whole chart, then its scale bar, then the helper meridians | "Sectional chart: the pilot's map for flying by what you see. It's drawn at one to 500,000: one inch is about 6.86 nautical miles." "Latitude and longitude: the grid that pins down any point. Lines of latitude run east and west. Meridians, the lines of longitude, run from pole to pole and point to true north." |
| 3 | TEACH | 33.58 s | 11.93 s | The real plotter laid on the course line at a meridian | "True course: the direction of your line, measured clockwise from true north at a meridian. You measure it with a plotter: a protractor and a ruler in one." |
| 4 | TEACH | 45.01 s | 12.91 s | The real checkpoints part: the numbered places along the line | "Checkpoint: a landmark you plan to see on the way. Pilotage: finding your way by those landmarks. Dead reckoning: finding your way by heading, speed and time." |
| 5 | TEACH | 57.42 s | 16.25 s | The real airspace part: the route coloured by class | "Airspace classes: blocks of sky with their own entry rules. Classes A to E are controlled; Class G is not. Special use airspace: areas set aside for things like military training." |
| 6 | TEACH | 73.17 s | 13.93 s | The real chart: zoom onto a maximum elevation figure | "Maximum elevation figure: the big number in each box of the chart, the highest terrain or obstacle in it, rounded up. 24 means 2,400 feet." |
| 7 | TEACH | 86.60 s | 17.25 s | Board: isogonic line and VFR cruising altitude | "Isogonic line: a magenta dashed line joining places with the same variation, the angle between true and magnetic north. VFR cruising altitude: the altitude rule for your direction of flight." |
| 8 | TEACH | 103.35 s | 17.26 s | Board: all thirteen terms lit in turn | "Sectional, latitude and longitude, meridian, true course, plotter, checkpoint, pilotage, dead reckoning, airspace classes, special use airspace, MEF, isogonic line, and cruising altitude." |
| 9 | END | 120.11 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `plane3d`

```json
{"place": {"x": 400, "z": 3350, "h": 520, "hdg": 0}, "fly": {"v": 55}, "prop": 2100, "load": {"seats": {"pilot": 1, "front": 1, "rearL": 1, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [2.5, 6.5, -21], "at": [-10, -38, 150], "fov": 50}, {"t": 5.95, "pos": [-2.5, 7.5, -19], "at": [-14, -40, 150], "fov": 50}], "grade": "saturate(1.05) sepia(.05)", "duration": 6.3, "scale": 0.75}
```

### Shot 2: TEACH, demo `tour`

```json
{"page": "#/4/draw", "keys": [{"t": 0, "view": {"sel": "#rchart", "pad": 8, "max": 1.3}, "spot": "#rchart", "move": 0.01}, {"t": 8.54, "do": [{"type": "chart", "box": [560, 2380, 1460, 2591], "dur": 1.6}]}, {"t": 14.623, "do": [{"type": "chart", "box": [700, 1500, 1700, 2100], "dur": 1.8}]}], "css": ".cite{visibility:hidden}.cands .pos,.astrip-l,.segs .sh b,#rnext{visibility:hidden}.vids{display:none!important}", "duration": 28.983}
```

### Shot 3: TEACH, demo `tour`

```json
{"page": "#/4/draw", "keys": [{"t": 0, "view": {"sel": "#rchart", "pad": 8, "max": 1.3}, "spot": "#rchart", "move": 0.01, "do": [{"type": "click", "sel": "#lesson-route-draw button[data-act=draw]"}, {"type": "click", "sel": "button[data-end=TQE]"}, {"type": "click", "sel": "button[data-end=SUX]"}]}, {"t": 7.52, "do": [{"type": "click", "sel": "button[data-act=show-course]"}]}], "css": ".cite{visibility:hidden}.cands .pos,.astrip-l,.segs .sh b,#rnext{visibility:hidden}.vids{display:none!important}", "duration": 12.28}
```

### Shot 4: TEACH, demo `tour`

```json
{"page": "#/4/checkpoints", "keys": [{"t": 0, "view": {"sel": "#rchart", "pad": 8, "max": 1.3}, "spot": "#rchart", "move": 0.01}, {"t": 4.38, "do": [{"type": "click", "sel": ".cand[data-cand=decatur]"}, {"type": "click", "sel": ".cand[data-cand=lakeport]"}, {"type": "click", "sel": ".cand[data-cand=sergeant-bluff]"}]}], "css": ".cite{visibility:hidden}.cands .pos,.astrip-l,.segs .sh b,#rnext{visibility:hidden}.vids{display:none!important}", "store": {"v": 1, "scenario": "practice-tqe-sux", "scenarios": {"practice-tqe-sux": {"steps": {"4": {"drawn": true}}}}}, "duration": 13.26}
```

### Shot 5: TEACH, demo `tour`

```json
{"page": "#/4/airspace", "keys": [{"t": 0, "view": {"sel": "#rchart", "pad": 8, "max": 1.3}, "spot": "#rchart", "move": 0.01}, {"t": 6.04, "view": {"sel": "#lesson-route-airspace .astrip", "pad": 60, "max": 1.6}, "spot": "#lesson-route-airspace .astrip", "move": 1.0}], "css": ".cite{visibility:hidden}.cands .pos,.astrip-l,.segs .sh b,#rnext{visibility:hidden}.vids{display:none!important}", "store": {"v": 1, "scenario": "practice-tqe-sux", "scenarios": {"practice-tqe-sux": {"steps": {"4": {"drawn": true}}}}}, "duration": 16.6}
```

### Shot 6: TEACH, demo `tour`

```json
{"page": "#/4/draw", "keys": [{"t": 0, "view": {"sel": "#rchart", "pad": 8, "max": 1.3}, "spot": "#rchart", "move": 0.01, "do": [{"type": "chart", "box": [700, 850, 1360, 2480], "dur": 0.1}]}, {"t": 3.3, "do": [{"type": "chart", "box": [939, 961, 1399, 1421], "dur": 2.2}]}], "css": ".cite{visibility:hidden}.cands .pos,.astrip-l,.segs .sh b,#rnext{visibility:hidden}.vids{display:none!important}.ov-tick,.ov-crs{display:none}", "duration": 14.28}
```

### Shot 7: TEACH, demo `board`

```json
{"kicker": "Route on the sectional · Key terms", "title": "Two more", "layout": "list", "cols": 2, "items": [{"t": 1.66, "head": "Isogonic line", "body": "Magenta dashed; joins places with the same variation", "tone": "amber"}, {"t": 13.42, "head": "VFR cruising altitude", "body": "The altitude rule for your direction of flight"}], "duration": 17.6}
```

### Shot 8: TEACH, demo `board`

```json
{"kicker": "Route on the sectional · Key terms", "title": "All thirteen", "layout": "grid", "cols": 3, "items": [{"t": 1.18, "head": "Sectional chart"}, {"t": 3.02, "head": "Latitude and longitude"}, {"t": 3.82, "head": "Meridian"}, {"t": 4.66, "head": "True course (TC)"}, {"t": 5.2, "head": "Plotter"}, {"t": 6.08, "head": "Checkpoint"}, {"t": 7.22, "head": "Pilotage"}, {"t": 8.34, "head": "Dead reckoning"}, {"t": 9.98, "head": "Airspace classes"}, {"t": 11.16, "head": "Special use airspace"}, {"t": 12.7, "head": "Maximum elevation figure (MEF)"}, {"t": 13.9, "head": "Isogonic line"}, {"t": 16.16, "head": "VFR cruising altitude"}], "duration": 17.61}
```

