# fp-04-v4: Plotting Tekamah to Sioux Gateway

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: fp-04-v4
- Module 4, video 4 of 5: Watch it done
- Title: Plotting Tekamah to Sioux Gateway
- Target length: 2:00
- Made: 2:02.210 (122.21 s), 246 words of narration as spoken (222 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Let's plot our practice route on Step 4: Tekamah to Sioux Gateway, on the FAA's Figure 78 chart excerpt.  
  _Source: Testing supplement FAA-CT-8080-2H, Figure 78 (p. 2-75), sectional excerpt (not to scale, not for navigation); Practice scenario route on Figure 78 (expected.route: TC 346.6, 39.4 NM, checkpoints read by eye): made up for training_
- Press Draw the course line, then Tekamah, then Sioux Gateway. There is our line.
- Now the plotter. Its centre hole goes on the meridian near Decatur, about the middle of the route. Read where the meridian's north end crosses the scale: about 347 degrees true.  
  _Source: Practice scenario route on Figure 78 (expected.route: TC 346.6, 39.4 NM, checkpoints read by eye): made up for training; PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-5 (true course, measured at a meridian near the middle)_
- Slide the ruler so its zero sits on Tekamah, and read the distances. Decatur and the Missouri River bridge, 14.8 nautical miles. Lakeport, abeam, 30.8. Sergeant Bluff, 36.7. Sioux Gateway, 39.4.  
  _Source: Practice scenario route on Figure 78 (expected.route: TC 346.6, 39.4 NM, checkpoints read by eye): made up for training; PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-12 (sectional scale, plotter, pilotage, checkpoints, time and fuel)_
- Checkpoints. Decatur, where the highway bridge crosses the river. Lakeport, at the river bend. Sergeant Bluff, with the interstate and the railroad, just before the airport. Macy, Salix and Homer are small circles off the line.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-18 (choosing checkpoints, checking airspace); Practice scenario route on Figure 78 (expected.route: TC 346.6, 39.4 NM, checkpoints read by eye): made up for training_
- Airspace. Class G under Class E most of the way, then Sioux Gateway's Class E surface area, then its Class D. Call the tower before that line.  
  _Source: 14 CFR 91.129(c)(1), Class D two-way radio (eCFR, read Dec 15, 2026); Practice scenario route on Figure 78 (expected.route: TC 346.6, 39.4 NM, checkpoints read by eye): made up for training_
- Altitude. The maximum elevation figures along the line are 19 and 24: 2,400 feet at most. Our magnetic course: 347 true, minus 3 east, is 344, so even thousands plus five hundred. 4,500 feet clears everything and fits the rule.  
  _Source: Aeronautical Chart Users' Guide (July 9, 2026), VFR Terms and Symbols, p. 12 (maximum elevation figure); 14 CFR 91.159(a), VFR cruising altitudes (eCFR, read Dec 15, 2026); Practice scenario route on Figure 78 (expected.route: TC 346.6, 39.4 NM, checkpoints read by eye): made up for training_
- That's the route: one line, three checkpoints, the airspace along it, and a cruising altitude. Next, Step 5 turns it into headings and times.

## Shot list

SCENE shots are 3D renders of the site's own Cessna model (models/c172s.glb) and the Section 3 airport, recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site's real components in demo mode with the practice scenario's data (planning/data/scenarios/practice-tqe-sux.json).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 15.85 s | The real Step 4 page: the course line drawn | "Let's plot our practice route on Step 4: Tekamah to Sioux Gateway, on the FAA's Figure 78 chart excerpt." "Press Draw the course line, then Tekamah, then Sioux Gateway. There is our line." |
| 2 | TEACH | 15.35 s | 37.35 s | The real plotter at the middle meridian, then slid to Tekamah; the measurements typed into the form as they are read | "Now the plotter. Its centre hole goes on the meridian near Decatur, about the middle of the route. Read where the meridian's north end crosses the scale: about 347 degrees true." "Slide the ruler so its zero sits on Tekamah, and read the distances. Decatur and the Missouri River bridge, 14.8 nautical miles. Lakeport, abeam, 30.8. Sergeant Bluff, 36.7. Sioux Gateway, 39.4." |
| 3 | TEACH | 52.20 s | 19.66 s | The real checkpoints part: Decatur, Lakeport and Sergeant Bluff picked, then checked | "Checkpoints. Decatur, where the highway bridge crosses the river. Lakeport, at the river bend. Sergeant Bluff, with the interstate and the railroad, just before the airport. Macy, Salix and Homer are small circles off the line." |
| 4 | TEACH | 71.36 s | 12.82 s | The real airspace part: each stretch lit in turn | "Airspace. Class G under Class E most of the way, then Sioux Gateway's Class E surface area, then its Class D. Call the tower before that line." |
| 5 | TEACH | 83.68 s | 24.94 s | The real altitude part: the magnetic course line, then 4,500 ft picked and the side view redrawn | "Altitude. The maximum elevation figures along the line are 19 and 24: 2,400 feet at most. Our magnetic course: 347 true, minus 3 east, is 344, so even thousands plus five hundred. 4,500 feet clears everything and fits the rule." |
| 6 | SCENE | 108.12 s | 12.34 s | 3D: the airplane cruising toward the river valley | "That's the route: one line, three checkpoints, the airspace along it, and a cruising altitude. Next, Step 5 turns it into headings and times." |
| 7 | END | 119.96 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `tour`

```json
{"page": "#/4/draw", "keys": [{"t": 0, "view": null, "spot": ".rside h2.step", "move": 0.01}, {"t": 4.02, "view": {"sel": "#rchart", "pad": 8, "max": 1.3}, "spot": "#rchart", "move": 1.2}, {"t": 10.87, "do": [{"type": "click", "sel": "#lesson-route-draw button[data-act=draw]"}]}, {"t": 12.67, "do": [{"type": "click", "sel": "button[data-end=TQE]"}]}, {"t": 13.95, "do": [{"type": "click", "sel": "button[data-end=SUX]"}]}], "css": ".cite{visibility:hidden}.cands .pos,.astrip-l,.segs .sh b,#rnext{visibility:hidden}.vids{display:none!important}.rside>.kicker{visibility:hidden}", "duration": 16.2}
```

### Shot 2: TEACH, demo `tour`

```json
{"page": "#/4/draw", "keys": [{"t": 0, "view": {"sel": "#rchart", "pad": 8, "max": 1.3}, "spot": "#rchart", "move": 0.01, "do": [{"type": "click", "sel": "#lesson-route-draw button[data-act=draw]"}, {"type": "click", "sel": "button[data-end=TQE]"}, {"type": "click", "sel": "button[data-end=SUX]"}]}, {"t": 2.88, "do": [{"type": "click", "sel": "button[data-act=show-course]"}]}, {"t": 15.04, "view": {"sel": "#meas", "pad": 14, "max": 1.5}, "spot": "#meas input[name=tc]", "move": 1.0, "do": [{"type": "value", "sel": "#meas input[name=\"tc\"]", "value": "347", "typing": 0.4}]}, {"t": 16.41, "view": {"sel": "#rchart", "pad": 8, "max": 1.3}, "spot": "#rchart", "move": 1.0, "do": [{"type": "click", "sel": "button[data-act=show-dist]"}, {"type": "value", "sel": "#meas input[name=\"tc\"]", "value": "347", "typing": 0}]}, {"t": 21.67, "view": {"sel": "#meas", "pad": 14, "max": 1.5}, "spot": "#meas", "move": 1.0}, {"t": 25.19, "do": [{"type": "value", "sel": "#meas input[name=\"d_decatur\"]", "value": "14.8", "typing": 0.4}]}, {"t": 29.57, "do": [{"type": "value", "sel": "#meas input[name=\"d_lakeport\"]", "value": "30.8", "typing": 0.4}]}, {"t": 32.87, "do": [{"type": "value", "sel": "#meas input[name=\"d_sergeant-bluff\"]", "value": "36.7", "typing": 0.4}]}, {"t": 35.85, "do": [{"type": "value", "sel": "#meas input[name=\"d_SUX\"]", "value": "39.4", "typing": 0.4}]}], "css": ".cite{visibility:hidden}.cands .pos,.astrip-l,.segs .sh b,#rnext{visibility:hidden}.vids{display:none!important}#measres{visibility:hidden}", "duration": 37.7}
```

### Shot 3: TEACH, demo `tour`

```json
{"page": "#/4/checkpoints", "keys": [{"t": 0, "view": {"sel": "#rchart", "pad": 8, "max": 1.3}, "spot": "#rchart", "move": 0.01}, {"t": 2.4, "do": [{"type": "click", "sel": ".cand[data-cand=decatur]"}]}, {"t": 5.84, "do": [{"type": "click", "sel": ".cand[data-cand=lakeport]"}]}, {"t": 8.68, "do": [{"type": "click", "sel": ".cand[data-cand=sergeant-bluff]"}]}, {"t": 15.7, "view": {"sel": "#lesson-route-checkpoints .cands", "pad": 14, "max": 1.4}, "spot": "#lesson-route-checkpoints .cands", "move": 1.0, "do": [{"type": "click", "sel": "button[data-act=cpcheck]"}]}], "css": ".cite{visibility:hidden}.cands .pos,.astrip-l,.segs .sh b,#rnext{visibility:hidden}.vids{display:none!important}.cands p.why{visibility:hidden}.cands p.why b{visibility:visible}", "store": {"v": 1, "scenario": "practice-tqe-sux", "scenarios": {"practice-tqe-sux": {"steps": {"4": {"drawn": true}}}}}, "duration": 20.01}
```

### Shot 4: TEACH, demo `tour`

```json
{"page": "#/4/airspace", "keys": [{"t": 0, "view": {"sel": "#rchart", "pad": 8, "max": 1.3}, "spot": "#rchart", "move": 0.01}, {"t": 2.32, "do": [{"type": "focus", "sel": "li.seg[data-seg=enroute]"}]}, {"t": 7.12, "do": [{"type": "focus", "sel": "li.seg[data-seg=sux-ext]"}]}, {"t": 9.3, "do": [{"type": "focus", "sel": "li.seg[data-seg=sux-d]"}, {"type": "chart", "box": [515, 604, 1175, 1264], "dur": 1.6}]}], "css": ".cite{visibility:hidden}.cands .pos,.astrip-l,.segs .sh b,#rnext{visibility:hidden}.vids{display:none!important}", "store": {"v": 1, "scenario": "practice-tqe-sux", "scenarios": {"practice-tqe-sux": {"steps": {"4": {"drawn": true}}}}}, "duration": 13.17}
```

### Shot 5: TEACH, demo `tour`

```json
{"page": "#/4/altitude", "keys": [{"t": 0, "view": {"sel": "figure.prof", "pad": 14, "max": 1.5}, "spot": "figure.prof svg", "move": 0.01}, {"t": 11.56, "view": {"sel": "#lesson-route-altitude [data-spot=mc]", "pad": 24, "max": 1.7}, "spot": "#lesson-route-altitude [data-spot=mc]", "move": 1.0}, {"t": 21.16, "view": {"sel": "figure.prof", "pad": 14, "max": 1.5}, "spot": "figure.prof svg", "move": 1.0, "do": [{"type": "click", "sel": "fieldset.altpick input[value=\"4500\"]"}]}], "css": ".cite{visibility:hidden}.cands .pos,.astrip-l,.segs .sh b,#rnext{visibility:hidden}.vids{display:none!important}figure.prof svg text{visibility:hidden}#lesson-route-altitude [data-spot=mc] .kind,#lesson-route-altitude [data-spot=mc] .tag,#lesson-route-altitude [data-spot=mc] .small{display:none}", "store": {"v": 1, "scenario": "practice-tqe-sux", "scenarios": {"practice-tqe-sux": {"steps": {"4": {"drawn": true}}}}}, "duration": 25.29}
```

### Shot 6: SCENE, demo `plane3d`

```json
{"place": {"x": 400, "z": 3350, "h": 520, "hdg": 0}, "fly": {"v": 55}, "prop": 2100, "load": {"seats": {"pilot": 1, "front": 1, "rearL": 1, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [2.5, 6.5, -21], "at": [-10, -38, 150], "fov": 50}, {"t": 12.34, "pos": [-2.5, 7.5, -19], "at": [-14, -40, 150], "fov": 50}], "grade": "saturate(1.05) sepia(.05)", "duration": 12.69, "scale": 0.75}
```

