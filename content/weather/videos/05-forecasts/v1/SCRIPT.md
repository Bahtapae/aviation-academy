# wx-5-v1: A forecast for when you will be there

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: wx-5-v1
- Module 5, video 1 of 5: Why it matters
- Title: A forecast for when you will be there
- Target length: 2:00
- Made: 1:59.467 (119.467 s), 245 words of narration as spoken (240 as captioned, numbers as numerals), mix -16.1 LUFS, true peak -2.0 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Saturday morning at Aviationary Field. Light wind, a few high clouds, and good visibility. Out of the windshield it is a fine day to fly through the pass to Cedar Flats.
- And everything observed agrees. Both airports report 10 miles, and at 14 20 Zulu a pilot found the pass open, the ridge tops clear. But all of it was seen around 8 this morning, and you leave at 1 PM.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 3.2.2, Product Latency (all weather information has some age), p. 3-2_
- Weather changes, and every report has an age. What matters is the weather for the time you will actually be flying, and at the place where you will land.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 3.2.2, Product Latency (all weather information has some age), p. 3-2_
- The forecast for Cedar Flats says that from 18 hundred Zulu on the 16th: wind from 270 at 12, 5 miles in light rain showers, broken cloud at 2,500 feet, overcast at 4,000. That is what you would land in.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 27.4.2.10.1 and 27.4.2.10.2, From (FM) and Temporary (TEMPO) groups, p. 27-14 and 27-15_
- The rule says that before a flight away from the airport, the pilot in command must become familiar with all available information, including weather reports and forecasts.  
  _Source: 14 CFR 91.103, Preflight action (eCFR)_
- The private pilot test expects you to read a TAF, the winds aloft, AIRMETs and SIGMETs, the graphical forecasts and the convective outlook, and then to make a go or no-go decision from all of it.  
  _Source: Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area of Operation I, Task C, Weather Information (PA.I.C.K2a METAR, SPECI and PIREP; PA.I.C.S3 correlate weather information to make a go/no-go decision), p. 3 and 4_
- In this module: the key terms, how to find the forecast for the time you will actually be there, how to lay an advisory over your route, a whole briefing worked through, and the mistakes to avoid.

## Shot list

3D shots are recorded frame by frame from Section 6's own lesson page (weather/?rec=1): its airport, cloud, front, storm, ridge and wing scenes, the site's Cessna, and its report desk and figures, driven by the lessons' own code (no AI footage). All weather shown is simulated from the course's fictional reports. Side views stretch heights so thin layers can be seen. A report group, label or figure entry holding a number appears only when the voice says it; the page's other numbers are hidden while recording.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 16.12 s | 3D from the seat: a fine morning at the field, the wind sock barely moving | "Saturday morning at Aviationary Field. Light wind, a few high clouds, and good visibility. Out of the windshield it is a fine day to fly through the pass to Cedar Flats." |
| 2 | TEACH | 15.62 s | 31.71 s | The briefing desk: the two airport reports and the pilot report from the pass | "And everything observed agrees. Both airports report 10 miles, and at 14 20 Zulu a pilot found the pass open, the ridge tops clear. But all of it was seen around 8 this morning, and you leave at 1 PM." "Weather changes, and every report has an age. What matters is the weather for the time you will actually be flying, and at the place where you will land." |
| 3 | TEACH | 46.84 s | 23.22 s | The Cedar Flats forecast: the group in force when you would land, and the side view of that weather drawn at the field | "The forecast for Cedar Flats says that from 18 hundred Zulu on the 16th: wind from 270 at 12, 5 miles in light rain showers, broken cloud at 2,500 feet, overcast at 4,000. That is what you would land in." |
| 4 | TEACH | 69.56 s | 15.00 s | Board: 14 CFR 91.103, preflight action | "The rule says that before a flight away from the airport, the pilot in command must become familiar with all available information, including weather reports and forecasts." |
| 5 | TEACH | 84.06 s | 17.86 s | Board: the ACS weather products and the decision | "The private pilot test expects you to read a TAF, the winds aloft, AIRMETs and SIGMETs, the graphical forecasts and the convective outlook, and then to make a go or no-go decision from all of it." |
| 6 | SCENE | 101.42 s | 16.30 s | 3D from the seat and the side: the ridge with cloud on its tops | "In this module: the key terms, how to find the forecast for the time you will actually be there, how to lay an advisory over your route, a whole briefing worked through, and the mistakes to avoid." |
| 7 | END | 117.22 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `wx`

```json
{"study": ["flight", 0], "dock": false, "cam": [{"t": 0, "yaw": -8}, {"t": 16.12, "yaw": 6}], "duration": 16.47}
```

### Shot 2: TEACH, demo `wx`

```json
{"study": ["flight", 1], "reveal": [[0, "J.m1353#type"], [0, "J.w1355#type"], [0, "J.m1353#station"], [0, "J.w1355#station"], [0, "J.ua#type"], [5.72, "J.m1353#vis"], [5.72, "J.w1355#vis"], [7.96, "J.ua#tm"], [12.18, "J.ua#rm"]], "ring": [[12.18, 13.78, "J.ua#rm"]], "dh": 300, "duration": 32.065}
```

### Shot 3: TEACH, demo `wx`

```json
{"study": ["flight", 2], "acts": [{"t": 0, "scene": {"place": "airport", "views": ["seat", "side"], "all": ["seat", "side"], "fromTaf": ["J.taf2", 1], "mk": [["layers", {"ceil": 0}], "ground"], "illus": "Simulated view of that forecast, drawn at KXYZ for scale"}}, {"t": 21.48, "pick": "J.taf2#g1"}, {"t": 21.98, "submit": true}], "reveal": [[0, "J.taf2#type"], [0, "J.taf2#station"], [6.58, "J.taf2#g1.fm"], [9.96, "J.taf2#g1.wind"], [11.04, "J.taf2#g1.vis"], [12.76, "J.taf2#g1.wx0"], [16.44, "J.taf2#g1.sky0"], [18.96, "J.taf2#g1.sky1"]], "num": [[16.44, 23.22, "2,500"], [18.96, 23.22, "4,000"]], "dh": 230, "duration": 23.57}
```

### Shot 4: TEACH, demo `board`

```json
{"kicker": "14 CFR 91.103, Preflight action", "title": "Reports and forecasts, before you go", "layout": "grid", "cols": 2, "items": [{"t": 4.54, "head": "Every pilot in command", "body": "Before a flight away from the vicinity of an airport"}, {"t": 10.26, "head": "All available information", "body": "Including weather reports and forecasts", "tone": "amber"}], "train": "Simulated weather, for training only", "duration": 15.35}
```

### Shot 5: TEACH, demo `board`

```json
{"kicker": "Private Pilot ACS, PA.I.C Weather Information", "title": "What the test expects you to know", "layout": "grid", "cols": 3, "items": [{"t": 4.58, "head": "TAF", "body": "The forecast for one airport"}, {"t": 5.9, "head": "Winds aloft", "body": "Wind and temperature at altitude"}, {"t": 7.58, "head": "AIRMET and SIGMET", "body": "Hazards along the route"}, {"t": 9.74, "head": "GFA and outlook", "body": "The picture between airports"}, {"t": 15.08, "head": "The decision", "body": "Go, wait, or change the plan", "tone": "amber"}], "train": "Simulated weather, for training only", "duration": 18.21}
```

### Shot 6: SCENE, demo `wx`

```json
{"study": ["advisories", 0], "dock": false, "acts": [{"t": 0, "p": {"cap": 0.6, "wave": true}}, {"t": 0, "fx": {"mk": [["mtn", {"flow": true, "seat": true}]]}}], "cam": [{"t": 0, "yaw": 4}, {"t": 16.3, "yaw": -4}], "duration": 16.65}
```

