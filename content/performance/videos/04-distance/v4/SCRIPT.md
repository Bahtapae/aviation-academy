# wb-4-v4: Between the rows, on grass, and into the wind

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: wb-4-v4
- Module 4, video 4 of 5: Watch it done
- Title: Between the rows, on grass, and into the wind
- Target length: 2:00
- Made: 1:59.969 (119.969 s), 256 words of narration as spoken (170 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: Table values are the ones Study uses: a third-party copy of the Cessna 172S Section 5 tables, checked against the Information Manual's summary figures only. Verify against the POH/AFM.
- VERIFY: The 50% margin is this course's own rule. The FAA and the handbook do not set one: ask your instructor what to use.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Three real questions. One: a pressure altitude of 2,500 feet, at 25 degrees. The table has no such row, and no such column.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, Interpolation; Density Altitude Charts; more adverse conditions for a margin, p. 11-20; Section 5 Study, transcribed Cessna 172S Section 5 table (third-party copy, checked against the Information Manual's summary figures only): VERIFY in the POH/AFM_
- So go halfway, twice. At 2,000 feet, halfway from 2,035 to 2,190 is about 2,113. At 3,000 feet, halfway from 2,240 to 2,420 is 2,330. Halfway between those two is 2,221 feet.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, Interpolation; Density Altitude Charts; more adverse conditions for a margin, p. 11-20; Section 5 Study, transcribed Cessna 172S Section 5 table (third-party copy, checked against the Information Manual's summary figures only): VERIFY in the POH/AFM_
- Two: a grass strip, 2,000 feet and 10 degrees. The table says 1,110 and 1,890. Grass adds 15 percent of 1,110, which is 167 feet. So the total is 2,057 feet.  
  _Source: Section 5 Study, transcribed Cessna 172S Section 5 table (third-party copy, checked against the Information Manual's summary figures only): VERIFY in the POH/AFM; Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, Takeoff Charts: ground roll, 50-ft obstacle, the short-field table's wind, tailwind and grass notes, p. 11-21 and 11-22_
- The strip is 2,800 feet long, with trees at the end. 2,057 fits. But with our 50 percent margin, we need 3,085 feet. That does not fit. So the answer is no.  
  _Source: Section 5 Study, the course's 50% planning margin: a personal minimum, not an FAA number; Private Pilot ACS, FAA-S-ACS-6C (Nov 2023), Area I, Task F, Performance and Limitations: PA.I.F.K1 (charts, tables and data), K2a to K2f (atmosphere, technique, configuration, airport, loading, weight and balance), K3, R1 to R3, S1, S2_
- Three: a landing, 4,000 feet and 20 degrees. The total is 1,495 feet. We have an 18-knot headwind. That is two steps of 9 knots, so 20 percent less: 1,196 feet.  
  _Source: Section 5 Study, transcribed Cessna 172S Section 5 table (third-party copy, checked against the Information Manual's summary figures only): VERIFY in the POH/AFM; Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, Takeoff Charts: ground roll, 50-ft obstacle, the short-field table's wind, tailwind and grass notes, p. 11-21 and 11-22_
- With no wind, on dry grass, add 45 percent of the 675-foot ground roll instead. That is 304 feet more: 1,799.  
  _Source: Section 5 Study, transcribed Cessna 172S Section 5 table (third-party copy, checked against the Information Manual's summary figures only): VERIFY in the POH/AFM_

## Shot list

3D shots are drawn frame by frame from the site's own Cessna 172S model with Section 5's people, bags and fuel (no AI footage). The worksheet, envelope, tables, conditions and graphs are Section 5's own, drawn from the same numbers Study uses (walkaround/src/wb/data.js). Every number stays hidden until the voice says it; a gray bar marks a table or worksheet cell that has not been read out. The 50-ft trees, the ridge and the seesaw are drawn for the video. The course airplane is fictional.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 41.57 s | Study's takeoff table above the parked airplane, with the four total distances lit as they are read; the halfway steps are written beside it | "Three real questions. One: a pressure altitude of 2,500 feet, at 25 degrees. The table has no such row, and no such column." "So go halfway, twice. At 2,000 feet, halfway from 2,035 to 2,190 is about 2,113. At 3,000 feet, halfway from 2,240 to 2,420 is 2,330. Halfway between those two is 2,221 feet." |
| 2 | TEACH | 41.07 s | 41.43 s | 3D: the airplane at the start of a grass strip; below, the takeoff to scale, then the margin past the end | "Two: a grass strip, 2,000 feet and 10 degrees. The table says 1,110 and 1,890. Grass adds 15 percent of 1,110, which is 167 feet. So the total is 2,057 feet." "The strip is 2,800 feet long, with trees at the end. 2,057 fits. But with our 50 percent margin, we need 3,085 feet. That does not fit. So the answer is no." |
| 3 | TEACH | 82.01 s | 36.21 s | 3D over the threshold; below, the landing to scale, with the headwind and then on grass | "Three: a landing, 4,000 feet and 20 degrees. The total is 1,495 feet. We have an 18-knot headwind. That is two steps of 9 knots, so 20 percent less: 1,196 feet." "With no wind, on dry grass, add 45 percent of the 675-foot ground roll instead. That is 304 feet more: 1,799." |
| 4 | END | 117.72 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `wbf`

```json
{"scene": {"load": {"seats": {"pilot": 1, "front": 0, "rearL": 1, "rearR": 1}, "bags": [{"id": "duffel", "at": "b1"}, {"id": "backpack", "at": "b1"}], "fuelGal": 24}, "cutaway": true, "scale": 1, "cam": [{"t": 0, "pos": [10.4, 2.4, 0.6], "at": [-1.2, 2.9, -5.6], "fov": 46}]}, "push": {"from": 1, "to": 1.04, "x": 25, "y": 70}, "cards": [{"type": "table", "box": [70, 90, 1000], "t": 0.3, "fs": 31, "tab": "to2550", "cols": [2, 3], "rows": [1, 2, 3, 4], "show": [{"t": 18.087, "k": ["p2"]}, {"t": 20.067, "k": ["c2.2.1"]}, {"t": 22.627, "k": ["c2.3.1"]}, {"t": 28.587, "k": ["p3"]}, {"t": 30.807, "k": ["c3.2.1"]}, {"t": 33.207, "k": ["c3.3.1"]}], "hi": [{"t": [18.087, 41.573], "k": "p2"}, {"t": [28.587, 41.573], "k": "p3"}], "hit": [{"t": [20.067, 28.687], "k": ["c2.2.1", "c2.3.1"]}, {"t": [30.807, 41.573], "k": ["c3.2.1", "c3.3.1"]}]}, {"type": "calc", "box": [1120, 130, 730], "t": 0.3, "fs": 48, "title": "Today", "lines": [[[6.462, "2,500 ft,"], [8.902, "25 °C"]], [[18.187, "At 2,000 ft:", "mut"], [25.667, "2,113", "hot"]], [[28.687, "At 3,000 ft:", "mut"], [35.307, "2,330", "hot"]], [[37.727, "Halfway:", "mut"], [39.007, "2,221 ft", "res"]]]}], "duration": 41.923}
```

### Shot 2: TEACH, demo `wbf`

```json
{"scene": {"load": {"seats": {"pilot": 1, "front": 0, "rearL": 1, "rearR": 1}, "bags": [{"id": "duffel", "at": "b1"}, {"id": "backpack", "at": "b1"}], "fuelGal": 24}, "world": true, "place": {"x": 300, "z": 62, "h": 1.45, "hdg": 3.14159}, "scale": 1, "cam": [{"t": 0, "pos": [321, 2.4, 72], "at": [282.7, -5.9, 63.9], "fov": 40}]}, "trees": {"x": -80, "z": 62, "n": 30, "w": 150}, "push": {"from": 1, "to": 1.05, "x": 60, "y": 30}, "cards": [{"type": "run", "box": [60, 572, 1800], "t": 0.3, "fs": 30, "trees": true, "h": 400, "rwy": 2800, "margin": true, "P": {"elev": 2000, "altim": 29.92, "oat": 10, "kind": "takeoff", "grass": true, "rwy": 2800, "margin": 0.5}, "runs": [{"t": [12.362, 21.862]}], "show": [{"t": 22.062, "k": ["tot"]}, {"t": 25.027, "k": ["end"]}, {"t": 31.867, "k": ["mar"]}, {"t": 35.547, "k": ["marn"]}]}, {"type": "calc", "box": [70, 60, 800], "t": 6.602, "fs": 44, "lines": [[[6.802, "Table:", "mut"], [7.882, "1,110"], [10.202, "and 1,890 ft"]], [[12.462, "Grass:", "mut"], [18.162, "+167 ft", "hot"]], [[20.122, "Total:", "mut"], [21.562, "2,057 ft", "res"]]]}], "duration": 41.783}
```

### Shot 3: TEACH, demo `wbf`

```json
{"scene": {"load": {"seats": {"pilot": 1, "front": 0, "rearL": 1, "rearR": 1}, "bags": [{"id": "duffel", "at": "b1"}, {"id": "backpack", "at": "b1"}], "fuelGal": 24}, "world": true, "place": {"x": -1420, "z": 0, "h": 16, "hdg": 0.0}, "scale": 1, "att": [{"t": 0, "pitch": -2}, {"t": 1, "pitch": -2}], "cam": [{"t": 0, "pos": [-1441, 17.0, -10], "at": [-1402.7, 8.7, -1.9], "fov": 40}]}, "push": {"from": 1, "to": 1.05, "x": 50, "y": 30}, "cards": [{"type": "run", "box": [60, 572, 1800], "t": 0.3, "fs": 30, "h": 400, "rwy": 2300, "P": {"elev": 4000, "altim": 29.92, "oat": 20, "kind": "landing"}, "runs": [{"t": [10.082, 19.062], "P": {"wind": 18}, "out": 22.247}, {"t": [22.247, 33.847], "P": {"grass": true}}], "show": [{"t": 19.062, "k": ["tot"]}, {"t": 33.847, "k": ["tot1"]}]}, {"type": "calc", "box": [70, 60, 840], "t": 6.542, "fs": 40, "lines": [[[6.742, "Table:", "mut"], [8.502, "1,495 ft"]], [[11.262, "Wind:", "mut"], [16.442, "−20%", "hot"], [18.862, "= 1,196 ft", "res"]], [[21.947, "No wind, grass:", "mut"], [30.787, "+304 ft", "hot"], [33.847, "= 1,799 ft", "res"]]]}], "duration": 36.563}
```

