# wb-3-v5: Five ways to get the air wrong

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: wb-3-v5
- Module 3, video 5 of 5: Mistakes and recap
- Title: Five ways to get the air wrong
- Target length: 2:00
- Made: 2:00.467 (120.467 s), 244 words of narration as spoken (233 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: Table values are the ones Study uses: a third-party copy of the Cessna 172S Section 5 tables, checked against the Information Manual's summary figures only. Verify against the POH/AFM.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Mistake one: getting the direction backwards. High pressure, lower pressure altitude. Low pressure, higher pressure altitude. If the setting is 30.42, the pressure altitude is 500 feet below the field, not 500 feet above it.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, Pressure Altitude: three ways to find it, Figure 11-3, p. 11-3_
- Mistake two: taking the density altitude to the 172S table. Its columns are already temperatures. If you start with density altitude, you count the heat twice. Use pressure altitude, and temperature.  
  _Source: Section 5 Study, transcribed Cessna 172S Section 5 table (third-party copy, checked against the Information Manual's summary figures only): VERIFY in the POH/AFM; Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, predicting the takeoff distance; what to consider; Landing Performance, p. 11-16 and 11-17; Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, Importance of Performance Data; Structure of the Atmosphere, p. 11-1_
- Mistake three: using the field elevation. It leaves out today's pressure. On a low-pressure day, the airplane is higher than the airport sign says, as far as the table is concerned.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, predicting the takeoff distance; what to consider; Landing Performance, p. 11-16 and 11-17_
- Mistake four: comparing today with 15 degrees at every field. 15 is standard only at sea level. At 5,000 feet, standard is about 5 degrees. So up there, a mild 15-degree day is already 10 degrees warmer than standard.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, Atmospheric Pressure: the standard atmosphere (15 °C, 29.92 inHg, 2 °C and about 1 inHg per 1,000 ft), p. 11-2 and 11-3_
- Mistake five: forgetting the humidity. Moist air is lighter than dry air. The chart does not show it, so on a hot, humid day, expect less and leave extra room.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, Effects of Pressure, Temperature and Humidity on Density, p. 11-5_
- So: correct the elevation for pressure, and you have pressure altitude. Correct that for temperature, and you have density altitude, how high the airplane feels. Then take pressure altitude and temperature to the table.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, Pressure Altitude: three ways to find it, Figure 11-3, p. 11-3; Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, Density Altitude: the airplane performs as though it were at that altitude, p. 11-3 to 11-5; Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, predicting the takeoff distance; what to consider; Landing Performance, p. 11-16 and 11-17_
- Now open Study, at Pressure and density altitude. You will work the hot afternoon, then a field of your own. When you can do that without help, the takeoff tables will make sense.  
  _Source: Private Pilot ACS, FAA-S-ACS-6C (Nov 2023), Area I, Task F, Performance and Limitations: PA.I.F.K1 (charts, tables and data), K2a to K2f (atmosphere, technique, configuration, airport, loading, weight and balance), K3, R1 to R3, S1, S2_

## Shot list

3D shots are drawn frame by frame from the site's own Cessna 172S model with Section 5's people, bags and fuel (no AI footage). The worksheet, envelope, tables, conditions and graphs are Section 5's own, drawn from the same numbers Study uses (walkaround/src/wb/data.js). Every number stays hidden until the voice says it; a gray bar marks a table or worksheet cell that has not been read out. The 50-ft trees, the ridge and the seesaw are drawn for the video. The course airplane is fictional.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 20.94 s | The field to scale: high pressure moves the pressure altitude line below it, low pressure above it | "Mistake one: getting the direction backwards. High pressure, lower pressure altitude. Low pressure, higher pressure altitude. If the setting is 30.42, the pressure altitude is 500 feet below the field, not 500 feet above it." |
| 2 | TEACH | 20.44 s | 33.01 s | Study's 172S takeoff table: its row and column headings light up; the wrong and right ways to enter it are marked | "Mistake two: taking the density altitude to the 172S table. Its columns are already temperatures. If you start with density altitude, you count the heat twice. Use pressure altitude, and temperature." "Mistake three: using the field elevation. It leaves out today's pressure. On a low-pressure day, the airplane is higher than the airport sign says, as far as the table is concerned." |
| 3 | TEACH | 52.95 s | 34.85 s | 3D: the airplane climbing out slowly; the last two mistakes listed | "Mistake four: comparing today with 15 degrees at every field. 15 is standard only at sea level. At 5,000 feet, standard is about 5 degrees. So up there, a mild 15-degree day is already 10 degrees warmer than standard." "Mistake five: forgetting the humidity. Moist air is lighter than dry air. The chart does not show it, so on a hot, humid day, expect less and leave extra room." |
| 4 | TEACH | 87.30 s | 31.41 s | Board: the module in three steps, then on to Study | "So: correct the elevation for pressure, and you have pressure altitude. Correct that for temperature, and you have density altitude, how high the airplane feels. Then take pressure altitude and temperature to the table." "Now open Study, at Pressure and density altitude. You will work the hot afternoon, then a field of your own. When you can do that without help, the takeoff tables will make sense." |
| 5 | END | 118.21 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `wbf`

```json
{"scene": {"load": {"seats": {"pilot": 1, "front": 0, "rearL": 1, "rearR": 1}, "bags": [{"id": "duffel", "at": "b1"}, {"id": "backpack", "at": "b1"}], "fuelGal": 24}, "world": true, "place": {"x": 9000, "z": 9000, "h": 300, "hdg": 0.0}, "scale": 1, "cam": [{"t": 0, "pos": [900, 260, 1400], "at": [0, 500.0, 400], "fov": 52}]}, "push": {"from": 1, "to": 1.05, "x": 50, "y": 80}, "cards": [{"type": "calc", "box": [80, 640, 800], "t": 12.16, "fs": 52, "title": "Example", "lines": [[[12.26, "30.42 inHg:"], [16.88, "500 ft below", "res"]]]}, {"type": "checks", "box": [80, 200, 800], "t": 0.3, "fs": 48, "items": [{"t": 4.88, "name": "High pressure", "body": "Pressure altitude is lower", "vt": 6.96, "ok": true}, {"t": 8.08, "name": "Low pressure", "body": "Pressure altitude is higher", "vt": 9.96, "ok": true}]}, {"type": "alt", "box": [940, 100, 900], "t": 0.3, "fs": 30, "field": 4000, "max": 9000, "h": 900, "marks": [{"t": 0.4, "ft": 4000, "name": "Field elevation", "dy": 6, "tone": "ink"}, {"t": 4.98, "ft": 4000, "name": "High pressure", "dy": 40, "tone": "blue", "to": [{"t": [5.18, 7.46], "ft": 2700}]}, {"t": 8.18, "ft": 4000, "name": "Low pressure", "dy": -20, "tone": "hot", "to": [{"t": [8.38, 10.46], "ft": 5300}]}]}], "duration": 21.29}
```

### Shot 2: TEACH, demo `wbf`

```json
{"scene": {"load": {"seats": {"pilot": 1, "front": 0, "rearL": 1, "rearR": 1}, "bags": [{"id": "duffel", "at": "b1"}, {"id": "backpack", "at": "b1"}], "fuelGal": 24}, "cutaway": true, "scale": 1, "cam": [{"t": 0, "pos": [10.4, 2.4, 0.6], "at": [-1.2, 2.9, -5.6], "fov": 46}]}, "push": {"from": 1, "to": 1.04, "x": 25, "y": 70}, "cards": [{"type": "table", "box": [70, 90, 960], "t": 0.3, "fs": 27, "tab": "to2550", "cols": [1, 2, 3, 4], "rows": [2, 3, 4, 5, 6], "show": [], "hi": [{"t": [7.66, 10.96], "k": ["t1", "t2", "t3", "t4"]}, {"t": [15.6, 33.01], "k": ["p2", "p3", "p4", "p5", "p6", "t1", "t2", "t3", "t4"]}]}, {"type": "checks", "box": [1090, 150, 750], "t": 3.0, "fs": 42, "items": [{"t": 3.1, "name": "Density altitude", "body": "Counts the heat twice", "vt": 13.08, "ok": false}, {"t": 15.6, "name": "Pressure altitude and temperature", "vt": 17.78, "ok": true}, {"t": 20.59, "name": "Field elevation", "body": "Leaves out today's pressure", "vt": 22.35, "ok": false}]}], "duration": 33.36}
```

### Shot 3: TEACH, demo `wbf`

```json
{"scene": {"load": {"seats": {"pilot": 1, "front": 0, "rearL": 1, "rearR": 1}, "bags": [{"id": "duffel", "at": "b1"}, {"id": "backpack", "at": "b1"}], "fuelGal": 24}, "place": {"x": 1300, "z": 0, "h": 60, "hdg": 3.14159}, "fly": {"v": 38, "climb": 2.4}, "att": [{"t": 0, "pitch": 6}, {"t": 34.85, "pitch": 7}], "prop": 2300, "scale": 0.6, "cam": [{"t": 0, "pos": [9.4, 2.4, 5.4], "at": [-2.4, 1.0, 1.3], "fov": 44}, {"t": 34.85, "pos": [10.2, 1.8, 3.6], "at": [-2.4, 1.0, 0.9], "fov": 43}]}, "train": false, "cards": [{"type": "terms", "box": [80, 90, 780], "t": 0.3, "fs": 38, "items": [{"t": 2.96, "head": "Standard changes with altitude", "body": "At sea level, then higher up:", "num": "15 °C, then about 5 °C", "tn": 12.68}, {"t": 22.69, "head": "Humid air is thinner too", "body": "Not on the chart: leave room"}]}], "duration": 35.2}
```

### Shot 4: TEACH, demo `wboard`

```json
{"title": "How high does it feel?", "items": [{"t": 2.42, "head": "Elevation + pressure", "body": "Gives pressure altitude"}, {"t": 6.6, "head": "+ temperature", "body": "Gives density altitude: how high it feels"}, {"t": 13.62, "head": "Into the table", "body": "Pressure altitude and temperature"}, {"t": 19.03, "head": "Next: Study", "body": "Skill: Pressure and density altitude", "big": "▶"}], "cols": 2, "flat": "sec", "duration": 31.76}
```

