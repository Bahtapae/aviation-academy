# fp-01-v4: Turning the mission card into a NWKRAFT checklist

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: fp-01-v4
- Module 1, video 4 of 5: Watch it done
- Title: Turning the mission card into a NWKRAFT checklist
- Target length: 2:00
- Made: 2:00.170 (120.17 s), 246 words of narration as spoken (243 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Let's turn the practice mission card into a NWKRAFT checklist, so nothing in the rule gets missed.  
  _Source: Practice scenario, Tekamah to Sioux City (planning/data/scenarios/practice-tqe-sux.json): made up for training_
- Open Step 1, Mission briefing, and read the card first.  
  _Source: Practice scenario, Tekamah to Sioux City (planning/data/scenarios/practice-tqe-sux.json): made up for training_
- Tekamah to Sioux City, about 39 nautical miles, with Le Mars as the alternate. Saturday, June 16, at 9:30 in the morning, in daylight.  
  _Source: Practice scenario, Tekamah to Sioux City (planning/data/scenarios/practice-tqe-sux.json): made up for training_
- You, Maya and Sam, three bags, and the main tanks full. And one pressure: Maya's family expects you by noon. Remember that for Step two.  
  _Source: Practice scenario, Tekamah to Sioux City (planning/data/scenarios/practice-tqe-sux.json): made up for training_
- Now the checklist, letter by letter, with the step that covers each one. N, NOTAMs, and R, runway lengths: both in Step 9, Airports, NOTAMs and airspace, where you read the NOTAMs and the Chart Supplement for all three airports.  
  _Source: NWKRAFT: a common instructor memory aid for 14 CFR 91.103, not FAA wording (VERIFY)_
- W, weather: Step 3, the reports and forecasts for the route and both ends.  
  _Source: 14 CFR 91.103 (eCFR, current as of Dec 11, 2026)_
- K, known ATC delays, and A, alternatives: Step 10, File and fly, where you file the flight plan and plan a diversion.  
  _Source: 14 CFR 91.103 (eCFR, current as of Dec 11, 2026)_
- F, fuel requirements: Step 8, the fuel for the trip plus the reserve. And T, takeoff and landing distances: Step 6, Performance, worked out for today's weight and temperature.  
  _Source: 14 CFR 91.103 (eCFR, current as of Dec 11, 2026); 14 CFR 91.151(a), VFR fuel reserve (eCFR, read Dec 15, 2026)_
- Now lay it out as a checklist. N, Step 9. W, 3. K, 10. R, 9. A, 10. F, 8. T, 6. Seven letters, five steps.  
  _Source: NWKRAFT: a common instructor memory aid for 14 CFR 91.103, not FAA wording (VERIFY)_
- To double-check, count: seven letters, and each one has a step. Before you fly, the tracker should read 7 of 7. If a letter isn't ticked, that item isn't planned yet, and the flight isn't ready.  
  _Source: NWKRAFT: a common instructor memory aid for 14 CFR 91.103, not FAA wording (VERIFY)_

## Shot list

SCENE shots are 3D renders of the site's own Cessna model (models/c172s.glb) and the Section 3 airport, recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site's real components in demo mode with the practice scenario's data (planning/data/scenarios/practice-tqe-sux.json).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 8.82 s | 3D: the loaded airplane on the ramp at Tekamah, seen from above the left wing, the camera settling toward the cabin | "Let's turn the practice mission card into a NWKRAFT checklist, so nothing in the rule gets missed." |
| 2 | TEACH | 8.32 s | 6.42 s | The real Step 1 page from the top, then in on the mission card | "Open Step 1, Mission briefing, and read the card first." |
| 3 | TEACH | 14.24 s | 25.07 s | The real mission card, lit part by part; the date and time show as the voice reads them | "Tekamah to Sioux City, about 39 nautical miles, with Le Mars as the alternate. Saturday, June 16, at 9:30 in the morning, in daylight." "You, Maya and Sam, three bags, and the main tanks full. And one pressure: Maya's family expects you by noon. Remember that for Step two." |
| 4 | TEACH | 38.81 s | 51.67 s | The real NWKRAFT tiles, each lit with its step as the voice names it | "Now the checklist, letter by letter, with the step that covers each one. N, NOTAMs, and R, runway lengths: both in Step 9, Airports, NOTAMs and airspace, where you read the NOTAMs and the Chart Supplement for all three airports." "W, weather: Step 3, the reports and forecasts for the route and both ends." "K, known ATC delays, and A, alternatives: Step 10, File and fly, where you file the flight plan and plan a diversion." "F, fuel requirements: Step 8, the fuel for the trip plus the reserve. And T, takeoff and landing distances: Step 6, Performance, worked out for today's weight and temperature." |
| 5 | TEACH | 89.98 s | 13.28 s | Board: the finished checklist, letter, item and step, each step number showing as the voice says it | "Now lay it out as a checklist. N, Step 9. W, 3. K, 10. R, 9. A, 10. F, 8. T, 6. Seven letters, five steps." |
| 6 | TEACH | 102.76 s | 15.66 s | The real page's tracker, zoomed in: the seven letters tick one by one | "To double-check, count: seven letters, and each one has a step. Before you fly, the tracker should read 7 of 7. If a letter isn't ticked, that item isn't planned yet, and the flight isn't ready." |
| 7 | END | 117.92 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `plane3d`

```json
{"load": {"seats": {"pilot": 1, "front": 1, "rearL": 1, "rearR": 0}, "bags": [{"id": "duffel", "at": "b1"}, {"id": "carryon", "at": "b1"}, {"id": "backpack", "at": "b1"}], "fuelGal": 44}, "rig": {"door_L": 1, "baggage_door": 0}, "cam": [{"t": 0, "pos": [3.2, 5.8, 4.2], "at": [0, 0.9, -2.4], "fov": 40}, {"t": 8.82, "pos": [5.2, 2.6, 1.6], "at": [0, 1.1, -2.6], "fov": 40}], "grade": "saturate(1.05) sepia(.05)", "duration": 9.17, "scale": 0.75}
```

### Shot 2: TEACH, demo `tour`

```json
{"page": "#/1", "keys": [{"t": 0, "view": null, "spot": "h2.step"}, {"t": 3.92, "view": {"sel": ".mission.card", "pad": 18}, "spot": ".mission .strip", "move": 1.4}], "css": ".mission .strip .altn small{visibility:hidden}.mission .who li>span:last-child{visibility:hidden}.mission .facts small{visibility:hidden}.mission .facts>div:nth-child(2) b{visibility:hidden}.mission .strip .leg small{visibility:hidden}", "duration": 6.77}
```

### Shot 3: TEACH, demo `tour`

```json
{"page": "#/1", "keys": [{"t": 0, "view": {"sel": ".mission.card", "pad": 18}, "spot": ".mission .strip", "move": 0.01}, {"t": 8.54, "spot": ".mission .facts>div:first-child"}, {"t": 13.61, "spot": ".mission .loads>div:nth-child(1)"}, {"t": 15.89, "spot": ".mission .loads>div:nth-child(2)"}, {"t": 17.13, "spot": ".mission .loads>div:nth-child(3)"}, {"t": 18.87, "spot": ".mission .press"}], "css": ".mission .strip .altn small{visibility:hidden}.mission .who li>span:last-child{visibility:hidden}.mission .facts small{visibility:hidden}.mission .loads>div:nth-child(3) li b{font-size:0}.mission .loads>div:nth-child(3) li b::after{content:\"Main tanks full\";font-size:15px}", "duration": 25.42}
```

### Shot 4: TEACH, demo `tour`

```json
{"page": "#/1", "keys": [{"t": 0, "view": {"sel": ".nwk-tiles", "pad": 20}, "spot": ".nwk-tiles", "move": 0.01}, {"t": 6.86, "spot": ".nwk-tiles li:nth-child(1)"}, {"t": 8.12, "spot": ".nwk-tiles li:nth-child(4)"}, {"t": 19.57, "spot": ".nwk-tiles li:nth-child(2)"}, {"t": 25.84, "spot": ".nwk-tiles li:nth-child(3)"}, {"t": 29.7, "spot": ".nwk-tiles li:nth-child(5)"}, {"t": 36.47, "spot": ".nwk-tiles li:nth-child(6)"}, {"t": 42.59, "spot": ".nwk-tiles li:nth-child(7)"}], "css": ".nwk-tiles li:nth-child(1) a{visibility:hidden}.nwk-tiles li:nth-child(2) a{visibility:hidden}.nwk-tiles li:nth-child(3) a{visibility:hidden}.nwk-tiles li:nth-child(4) a{visibility:hidden}.nwk-tiles li:nth-child(5) a{visibility:hidden}.nwk-tiles li:nth-child(6) a{visibility:hidden}.nwk-tiles li:nth-child(7) a{visibility:hidden}", "duration": 52.02}
```

### Shot 5: TEACH, demo `board`

```json
{"kicker": "Mission briefing · Watch it done", "title": "Your NWKRAFT checklist", "layout": "letters", "cols": 2, "items": [{"t": 2.82, "head": "NOTAMs", "big": "N", "num": "Step 9", "tn": 4.24}, {"t": 2.92, "head": "Weather", "big": "W", "num": "Step 3", "tn": 5.36}, {"t": 3.02, "head": "Known ATC delays", "big": "K", "num": "Step 10", "tn": 6.16}, {"t": 3.12, "head": "Runway lengths", "big": "R", "num": "Step 9", "tn": 7.28}, {"t": 3.22, "head": "Alternatives", "big": "A", "num": "Step 10", "tn": 8.22}, {"t": 3.32, "head": "Fuel requirements", "big": "F", "num": "Step 8", "tn": 9.24}, {"t": 3.42, "head": "Takeoff and landing distances", "big": "T", "num": "Step 6", "tn": 10.36}], "duration": 13.63}
```

### Shot 6: TEACH, demo `tour`

```json
{"page": "#/1", "keys": [{"t": 0, "view": {"sel": "#nwk", "pad": 16, "max": 2.0}, "spot": "#nwk ol", "move": 0.01}, {"t": 3.54, "do": [{"type": "class", "sel": "#nwk li:nth-child(1)", "cls": "on"}, {"type": "class", "sel": "#nwk-h small", "cls": "k1"}]}, {"t": 3.84, "do": [{"type": "class", "sel": "#nwk li:nth-child(2)", "cls": "on"}, {"type": "class", "sel": "#nwk-h small", "cls": "k2"}]}, {"t": 4.14, "do": [{"type": "class", "sel": "#nwk li:nth-child(3)", "cls": "on"}, {"type": "class", "sel": "#nwk-h small", "cls": "k3"}]}, {"t": 4.44, "do": [{"type": "class", "sel": "#nwk li:nth-child(4)", "cls": "on"}, {"type": "class", "sel": "#nwk-h small", "cls": "k4"}]}, {"t": 4.74, "do": [{"type": "class", "sel": "#nwk li:nth-child(5)", "cls": "on"}, {"type": "class", "sel": "#nwk-h small", "cls": "k5"}]}, {"t": 5.04, "do": [{"type": "class", "sel": "#nwk li:nth-child(6)", "cls": "on"}, {"type": "class", "sel": "#nwk-h small", "cls": "k6"}]}, {"t": 5.34, "do": [{"type": "class", "sel": "#nwk li:nth-child(7)", "cls": "on"}, {"type": "class", "sel": "#nwk-h small", "cls": "k7"}]}, {"t": 7.88, "spot": "#nwk"}], "css": "#nwk li a{visibility:hidden}#rail>:not(#nwk){display:none!important}#nwk-h small[class*=k]{font-size:0}#nwk-h small.k1::after{content:\"1 of 7\";font:600 10.5px var(--display)}#nwk-h small.k2::after{content:\"2 of 7\";font:600 10.5px var(--display)}#nwk-h small.k3::after{content:\"3 of 7\";font:600 10.5px var(--display)}#nwk-h small.k4::after{content:\"4 of 7\";font:600 10.5px var(--display)}#nwk-h small.k5::after{content:\"5 of 7\";font:600 10.5px var(--display)}#nwk-h small.k6::after{content:\"6 of 7\";font:600 10.5px var(--display)}#nwk-h small.k7::after{content:\"7 of 7\";font:600 10.5px var(--display)}#nwk-h small:not(.k7){visibility:hidden}#nwk>p{visibility:hidden}", "duration": 16.01}
```

