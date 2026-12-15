# fp-05-v4: One leg of the navigation log, Tekamah to Decatur

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: fp-05-v4
- Module 5, video 4 of 5: Watch it done
- Title: One leg of the navigation log, Tekamah to Decatur
- Target length: 2:00
- Made: 1:59.405 (119.405 s), 226 words of narration as spoken (184 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.9 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Let's fill in the first leg of our navigation log: Tekamah to Decatur and the Missouri River bridge. The given numbers are already in: 4,500 feet, wind 305 at 13, true airspeed 158.  
  _Source: Practice scenario navlog (expected.nav: wind 305 at 13 made up, TAS 158, GS 148): made up for training_
- True course from the chart: 347. The wind from the left front needs about 3 degrees left: minus three. True heading 344.  
  _Source: Practice scenario route on Figure 78 (expected.route: TC 346.6, 39.4 NM, checkpoints read by eye): made up for training; PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-16, and glossary, Wind correction angle_
- Variation is 3 degrees east. East is least: subtract. Magnetic heading 341. Deviation is zero in this practice airplane, so compass heading is 341 too.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-8 (east is least, west is best; deviation); Testing supplement FAA-CT-8080-2H, Figure 78 (p. 2-75), sectional excerpt (not to scale, not for navigation)_
- Distance to Decatur: 14.8 miles. Groundspeed from the wind triangle: 148 knots. Time: 14.8 divided by 148, times sixty: 6 minutes. Fuel: 6 minutes at 11.5 gallons an hour, 1.2 gallons.  
  _Source: Practice scenario navlog (expected.nav: wind 305 at 13 made up, TAS 158, GS 148): made up for training; PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-12 (sectional scale, plotter, pilotage, checkpoints, time and fuel)_
- Then Lakeport: 16 miles, 6.5 minutes, 1.2 gallons. Sergeant Bluff: 5.9 miles, 2.4 minutes, 0.5 gallon. And Sioux Gateway: 2.8 miles, 1.1 minutes.  
  _Source: Practice scenario navlog (expected.nav: wind 305 at 13 made up, TAS 158, GS 148): made up for training; PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-12 (sectional scale, plotter, pilotage, checkpoints, time and fuel)_
- With the 5 minute climb, the whole trip is about 21 minutes and 4 gallons.  
  _Source: Practice scenario navlog (expected.nav: wind 305 at 13 made up, TAS 158, GS 148): made up for training_
- In flight, write the real time at each checkpoint. If Decatur shows up a minute late, the wind is stronger than forecast: work out the new groundspeed, and revise the times and the fuel ahead.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 16, p. 16-21 (the flight log, climb time added); Private Pilot ACS, FAA-S-ACS-6C, PA.VI.A (Pilotage and Dead Reckoning) S1, S6, R3_

## Shot list

SCENE shots are 3D renders of the site's own Cessna model (models/c172s.glb) and the Section 3 airport, recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site's real components in demo mode with the practice scenario's data (planning/data/scenarios/practice-tqe-sux.json).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 20.38 s | The real navigation log form, the given numbers lit | "Let's fill in the first leg of our navigation log: Tekamah to Decatur and the Missouri River bridge. The given numbers are already in: 4,500 feet, wind 305 at 13, true airspeed 158." |
| 2 | TEACH | 19.88 s | 29.70 s | The real log: the heading cells typed in as the voice says each number | "True course from the chart: 347. The wind from the left front needs about 3 degrees left: minus three. True heading 344." "Variation is 3 degrees east. East is least: subtract. Magnetic heading 341. Deviation is zero in this practice airplane, so compass heading is 341 too." |
| 3 | TEACH | 49.08 s | 25.12 s | The real log: distance, groundspeed, time and fuel for the first leg | "Distance to Decatur: 14.8 miles. Groundspeed from the wind triangle: 148 knots. Time: 14.8 divided by 148, times sixty: 6 minutes. Fuel: 6 minutes at 11.5 gallons an hour, 1.2 gallons." |
| 4 | TEACH | 73.69 s | 19.62 s | The real log: the time and fuel for the other three legs typed in as the voice says them | "Then Lakeport: 16 miles, 6.5 minutes, 1.2 gallons. Sergeant Bluff: 5.9 miles, 2.4 minutes, 0.5 gallon. And Sioux Gateway: 2.8 miles, 1.1 minutes." |
| 5 | TEACH | 92.81 s | 8.28 s | Board: the whole trip | "With the 5 minute climb, the whole trip is about 21 minutes and 4 gallons." |
| 6 | SCENE | 100.59 s | 17.06 s | 3D: the airplane cruising toward the river valley and a small town | "In flight, write the real time at each checkpoint. If Decatur shows up a minute late, the wind is stronger than forecast: work out the new groundspeed, and revise the times and the fuel ahead." |
| 7 | END | 117.16 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `tour`

```json
{"page": "#/5/log", "keys": [{"t": 0, "view": {"sel": "#nlform", "pad": 14, "max": 1.3}, "spot": "#nlform", "move": 0.01}, {"t": 10.94, "spot": "#nlform tbody tr:nth-child(3)"}, {"t": 11.62, "do": [{"type": "class", "sel": "body", "cls": "ga"}]}, {"t": 14.42, "do": [{"type": "class", "sel": "body", "cls": "gw"}]}, {"t": 17.88, "do": [{"type": "class", "sel": "body", "cls": "gt"}]}], "css": ".cite{visibility:hidden}#nlform tr.climb td.giv,#nlform tr.climb th small{visibility:hidden}table.nl caption{visibility:hidden}table.nl caption .tonly{visibility:visible}#nlform tbody tr:nth-child(3)>td:nth-child(4) small{visibility:hidden}body:not(.nv) #nlform tbody tr:nth-child(3)>td:nth-child(8),body:not(.nv) #nlform tbody tr:nth-child(3)>td:nth-child(8) *{color:transparent!important}body:not(.nd) #nlform tbody tr:nth-child(3)>td:nth-child(10),body:not(.nd) #nlform tbody tr:nth-child(3)>td:nth-child(10) *{color:transparent!important}body:not(.ga) #nlform tbody tr:nth-child(3)>td:nth-child(3),body:not(.ga) #nlform tbody tr:nth-child(3)>td:nth-child(3) *{color:transparent!important}body:not(.gw) #nlform tbody tr:nth-child(3)>td:nth-child(4),body:not(.gw) #nlform tbody tr:nth-child(3)>td:nth-child(4) *{color:transparent!important}body:not(.gt) #nlform tbody tr:nth-child(3)>td:nth-child(5),body:not(.gt) #nlform tbody tr:nth-child(3)>td:nth-child(5) *{color:transparent!important}", "duration": 20.73}
```

### Shot 2: TEACH, demo `tour`

```json
{"page": "#/5/log", "keys": [{"t": 0, "view": {"sel": "#nlform", "pad": 14, "max": 1.3}, "spot": "#nlform tbody tr:nth-child(3)", "move": 0.01}, {"t": 3.42, "spot": "#nlform input[name=tc]", "do": [{"type": "value", "sel": "#nlform input[name=tc]", "value": "347", "typing": 0.4}]}, {"t": 9.76, "spot": "#nlform input[name=wca]", "do": [{"type": "value", "sel": "#nlform input[name=wca]", "value": "-3", "typing": 0.4}]}, {"t": 11.24, "spot": "#nlform input[name=th]", "do": [{"type": "value", "sel": "#nlform input[name=th]", "value": "344", "typing": 0.4}]}, {"t": 14.595, "spot": "#nlform tbody tr:nth-child(3)>td:nth-child(8)", "do": [{"type": "class", "sel": "body", "cls": "nv"}]}, {"t": 19.935, "spot": "#nlform input[name=mh]", "do": [{"type": "value", "sel": "#nlform input[name=mh]", "value": "341", "typing": 0.4}]}, {"t": 22.675, "spot": "#nlform tbody tr:nth-child(3)>td:nth-child(10)", "do": [{"type": "class", "sel": "body", "cls": "nd"}]}, {"t": 26.595, "spot": "#nlform input[name=ch]", "do": [{"type": "value", "sel": "#nlform input[name=ch]", "value": "341", "typing": 0.4}]}], "css": ".cite{visibility:hidden}#nlform tr.climb td.giv,#nlform tr.climb th small{visibility:hidden}table.nl caption{visibility:hidden}table.nl caption .tonly{visibility:visible}#nlform tbody tr:nth-child(3)>td:nth-child(4) small{visibility:hidden}body:not(.nv) #nlform tbody tr:nth-child(3)>td:nth-child(8),body:not(.nv) #nlform tbody tr:nth-child(3)>td:nth-child(8) *{color:transparent!important}body:not(.nd) #nlform tbody tr:nth-child(3)>td:nth-child(10),body:not(.nd) #nlform tbody tr:nth-child(3)>td:nth-child(10) *{color:transparent!important}", "duration": 30.045}
```

### Shot 3: TEACH, demo `tour`

```json
{"page": "#/5/log", "keys": [{"t": 0, "view": {"sel": "#nlform", "pad": 14, "max": 1.3}, "spot": "#nlform tbody tr:nth-child(3)", "move": 0.01}, {"t": 3.4, "spot": "#nlform input[name=d_decatur]", "do": [{"type": "value", "sel": "#nlform input[name=d_decatur]", "value": "14.8", "typing": 0.4}]}, {"t": 9.86, "spot": "#nlform input[name=gs]", "do": [{"type": "value", "sel": "#nlform input[name=gs]", "value": "148", "typing": 0.4}]}, {"t": 17.0, "spot": "#nlform input[name=t_decatur]", "do": [{"type": "value", "sel": "#nlform input[name=t_decatur]", "value": "6", "typing": 0.4}]}, {"t": 22.86, "spot": "#nlform input[name=f_decatur]", "do": [{"type": "value", "sel": "#nlform input[name=f_decatur]", "value": "1.2", "typing": 0.4}]}], "css": ".cite{visibility:hidden}table.nl caption{visibility:hidden}table.nl caption .tonly{visibility:visible}#nlform tbody tr:nth-child(3)>td:nth-child(4) small{visibility:hidden}#nlform tr.climb td.giv,#nlform tr.climb th small{visibility:hidden}", "duration": 25.47}
```

### Shot 4: TEACH, demo `tour`

```json
{"page": "#/5/log", "keys": [{"t": 0, "view": {"sel": "#nlform", "pad": 14, "max": 1.3}, "spot": "#nlform", "move": 0.01, "do": [{"type": "value", "sel": "#nlform input[name=tc]", "value": "347", "typing": 0}, {"type": "value", "sel": "#nlform input[name=wca]", "value": "-3", "typing": 0}, {"type": "value", "sel": "#nlform input[name=th]", "value": "344", "typing": 0}, {"type": "value", "sel": "#nlform input[name=mh]", "value": "341", "typing": 0}, {"type": "value", "sel": "#nlform input[name=ch]", "value": "341", "typing": 0}, {"type": "value", "sel": "#nlform input[name=d_decatur]", "value": "14.8", "typing": 0}, {"type": "value", "sel": "#nlform input[name=gs]", "value": "148", "typing": 0}, {"type": "value", "sel": "#nlform input[name=t_decatur]", "value": "6", "typing": 0}, {"type": "value", "sel": "#nlform input[name=f_decatur]", "value": "1.2", "typing": 0}]}, {"t": 4.92, "spot": "#nlform input[name=t_lakeport]", "do": [{"type": "value", "sel": "#nlform input[name=t_lakeport]", "value": "6.5", "typing": 0.4}]}, {"t": 6.72, "spot": "#nlform input[name=f_lakeport]", "do": [{"type": "value", "sel": "#nlform input[name=f_lakeport]", "value": "1.2", "typing": 0.4}]}, {"t": 11.78, "spot": "#nlform input[name=\"t_sergeant-bluff\"]", "do": [{"type": "value", "sel": "#nlform input[name=t_sergeant-bluff]", "value": "2.4", "typing": 0.4}]}, {"t": 12.7, "spot": "#nlform input[name=\"f_sergeant-bluff\"]", "do": [{"type": "value", "sel": "#nlform input[name=f_sergeant-bluff]", "value": "0.5", "typing": 0.4}]}, {"t": 18.02, "spot": "#nlform input[name=t_SUX]", "do": [{"type": "value", "sel": "#nlform input[name=t_SUX]", "value": "1.1", "typing": 0.4}]}], "css": ".cite{visibility:hidden}table.nl caption{visibility:hidden}table.nl caption .tonly{visibility:visible}#nlform tbody tr:nth-child(3)>td:nth-child(4) small{visibility:hidden}#nlform tr.climb td.giv,#nlform tr.climb th small{visibility:hidden}", "duration": 19.97}
```

### Shot 5: TEACH, demo `board`

```json
{"kicker": "Navigation log and E6B · Watch it done", "title": "The whole trip", "layout": "list", "cols": 2, "items": [{"t": 5.64, "head": "About 21 minutes", "body": "Climb included"}, {"t": 6.9, "head": "About 4 gallons"}], "duration": 8.63}
```

### Shot 6: SCENE, demo `plane3d`

```json
{"place": {"x": 400, "z": 3350, "h": 520, "hdg": 0}, "fly": {"v": 55}, "prop": 2100, "load": {"seats": {"pilot": 1, "front": 1, "rearL": 1, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [2.5, 6.5, -21], "at": [-10, -38, 150], "fov": 50}, {"t": 17.06, "pos": [-2.5, 7.5, -19], "at": [-14, -40, 150], "fov": 50}], "grade": "saturate(1.05) sepia(.05)", "duration": 17.41, "scale": 0.75}
```

