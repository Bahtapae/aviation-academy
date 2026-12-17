# wx-5-v3: Find the forecast for your arrival

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: wx-5-v3
- Module 5, video 3 of 5: How it works
- Title: Find the forecast for your arrival
- Target length: 2:00
- Made: 1:57.867 (117.867 s), 246 words of narration as spoken (238 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.9 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- A TAF is a timeline. Its first group is in force from the start, until the first FM replaces it. Move your arrival along it, and the view shows what each group expects.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 27.4.2.10.1 and 27.4.2.10.2, From (FM) and Temporary (TEMPO) groups, p. 27-14 and 27-15_
- Say you land at 8:30 PM Mountain Daylight Time on the 4th. Add six hours for Zulu: that is 02 30 Zulu, and the date is now the 5th. The last FM at or before that is FM, the 5th, 02 hundred: wind from 300 at 12, gusting 20, 4 miles in light rain, broken at 2,000. Everything before that FM no longer applies.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 27.4.2.10.1 and 27.4.2.10.2, From (FM) and Temporary (TEMPO) groups, p. 27-14 and 27-15_
- For the winds aloft, make three choices: the block whose for-use period holds your flight time, the station nearest that part of the route, and the altitude nearest your cruise. For 02 30 Zulu that is the second block, not the first on the page. Near Cedar Flats at 6,000 feet: from 300 degrees at 35 knots, and plus 2 degrees.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 27.2.1, FB Wind and Temperature Aloft Forecast (direction true in tens of degrees; no wind within 1,500 ft, no temperature within 2,500 ft of the station), p. 27-4; Aviation Weather Handbook, FAA-H-8083-28B (2026), 27.4, Terminal Aerodrome Forecast (within 5 SM of the runway complex; METAR codes), and Table 27-2 FOR USE periods, p. 27-6_
- An advisory comes down to four facts: what, where, how high, and when. Here, Sierra: mountains obscured, over the pass. Tango: moderate turbulence, below 14,000 feet, over the whole route.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 26.3.1.1, AIRMETs over the CONUS (hazards; assume the hazard between snapshots; Sierra, Tango, Zulu), p. 26-16_
- G-AIRMETs are snapshots no more than three hours apart. Between two of them, assume the hazard is there. And an advisory matters to you only when your route, your altitude and your time are all inside it. So check every snapshot that covers your flight, not only the first one.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 26.3 and 26.3.1.1, AIRMET; AIRMETs over the CONUS (for all pilots, especially VFR; graphic snapshots no more than three hours apart), p. 26-15; Aviation Weather Handbook, FAA-H-8083-28B (2026), 26.3.1.1, AIRMETs over the CONUS (hazards; assume the hazard between snapshots; Sierra, Tango, Zulu), p. 26-16_

## Shot list

3D shots are recorded frame by frame from Section 6's own lesson page (weather/?rec=1): its airport, cloud, front, storm, ridge and wing scenes, the site's Cessna, and its report desk and figures, driven by the lessons' own code (no AI footage). All weather shown is simulated from the course's fictional reports. Side views stretch heights so thin layers can be seen. A report group, label or figure entry holding a number appears only when the voice says it; the page's other numbers are hidden while recording.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 15.82 s | 3D from the seat: the weather each forecast group expects, as the arrival time slides along the forecast | "A TAF is a timeline. Its first group is in force from the start, until the first FM replaces it. Move your arrival along it, and the view shows what each group expects." |
| 2 | TEACH | 15.32 s | 31.68 s | The KXYZ forecast and its timeline: the group in force at 0230Z on the 5th is picked | "Say you land at 8:30 PM Mountain Daylight Time on the 4th. Add six hours for Zulu: that is 02 30 Zulu, and the date is now the 5th. The last FM at or before that is FM, the 5th, 02 hundred: wind from 300 at 12, gusting 20, 4 miles in light rain, broken at 2,000. Everything before that FM no longer applies." |
| 3 | TEACH | 46.50 s | 29.34 s | The three winds aloft blocks and their for-use periods on the timeline | "For the winds aloft, make three choices: the block whose for-use period holds your flight time, the station nearest that part of the route, and the altitude nearest your cruise. For 02 30 Zulu that is the second block, not the first on the page. Near Cedar Flats at 6,000 feet: from 300 degrees at 35 knots, and plus 2 degrees." |
| 4 | TEACH | 75.34 s | 40.77 s | The advisories over the route, in the terrain figure and on the timeline | "An advisory comes down to four facts: what, where, how high, and when. Here, Sierra: mountains obscured, over the pass. Tango: moderate turbulence, below 14,000 feet, over the whole route." "G-AIRMETs are snapshots no more than three hours apart. Between two of them, assume the hazard is there. And an advisory matters to you only when your route, your altitude and your time are all inside it. So check every snapshot that covers your flight, not only the first one." |
| 5 | END | 115.61 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `wx`

```json
{"study": ["taf", 1], "acts": [{"t": 10.42, "slide": "eta", "to": 600, "dur": 7.0}], "reveal": [[0, "S11.taf#type"], [0, "S11.taf#station"]], "cam": [{"t": 0, "yaw": -3}, {"t": 15.82, "yaw": 3}], "dh": 230, "duration": 16.17}
```

### Shot 2: TEACH, demo `wx`

```json
{"study": ["taf", 2], "acts": [{"t": 0, "scene": {"place": "airport", "views": ["seat", "side"], "all": ["seat", "side"], "fromTaf": ["S11.taf", 2], "mk": ["landmarks", ["layers", {"ceil": 0}], "ground"], "illus": "Simulated view of what the forecast group expects"}}, {"t": 16.66, "pick": "S11.taf#g2"}, {"t": 27.7, "submit": true}], "reveal": [[0, "S11.taf#type"], [0, "S11.taf#station"], [19.38, "S11.taf#g2.fm"], [23.68, "S11.taf#g2.wind"], [25.56, "S11.taf#g2.vis"], [25.56, "S11.taf#g2.wx0"], [27.0, "S11.taf#g2.sky0"]], "num": [[27.0, 31.68, "2,000"]], "chip": [[11.12, 31.68, "8:30 PM MDT on the 4th = 0230Z on the 5th"]], "dh": 230, "duration": 32.03}
```

### Shot 3: TEACH, demo `wx`

```json
{"study": ["taf", 3], "views": ["seat"], "acts": [{"t": 0, "scene": {"place": "mtn", "views": ["seat"], "p": {"cap": 0, "wave": false}, "illus": "Illustration: cruising west toward the ridge"}}, {"t": 18.08, "tap": "S11.fb1"}, {"t": 23.2, "tap": "S11.fb1#XYW@6000"}], "num": [[22.7, 29.34, "6000"], [27.4, 29.34, "3035+02"]], "dh": 330, "duration": 29.69}
```

### Shot 4: TEACH, demo `wx`

```json
{"study": ["advisories", 0], "acts": [{"t": 0, "p": {"cap": 0.6, "wave": true}}, {"t": 0, "fx": {"mk": [["mtn", {"flow": true, "seat": true}]]}}, {"t": 7.48, "tap": "map#sierra"}, {"t": 11.32, "tap": "map#tango"}, {"t": 14.88, "tab": 1}, {"t": 15.08, "tap": "alt#tango"}, {"t": 19.735, "tab": 2}, {"t": 19.835, "tap": "time#sierra"}], "num": [[14.88, 40.775, "14,000"]], "dh": 330, "duration": 41.125}
```

