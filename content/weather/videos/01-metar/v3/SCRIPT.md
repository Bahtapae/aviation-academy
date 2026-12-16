# wx-1-v3: One report, group by group

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: wx-1-v3
- Module 1, video 3 of 5: How it works
- Title: One report, group by group
- Target length: 2:00
- Made: 2:01.200 (121.2 s), 240 words of narration as spoken (235 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- A METAR always runs in the same order, so you can read any report the same way. Here is the one from Aviationary Field.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3, METAR/SPECI Format, p. 24-7_
- First the type, METAR, and the station, KXYZ. Then the day and time: the 8th, at 17 53 Zulu. Zulu time is the same everywhere, so convert it: here, that is 10 53 in the morning, local time.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.3 and 24.4.3.4, Date and Time; Report Modifier (AUTO, COR), p. 24-9_
- Next, the wind: from 320 degrees true, at 12 knots, gusting 20. Find the wind sock beside the runway.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.5, Wind Group (true north, gusts, variable, calm), p. 24-10_
- Then the visibility, 5 statute miles, and the weather: light rain. A minus sign means light, a plus sign heavy, and no sign moderate. Mist is written BR, and fog FG.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.6, Visibility Group (prevailing visibility, statute miles), p. 24-11; Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.8, Present Weather Group, Table 24-3, p. 24-12 and 24-13_
- Then the sky, from the lowest layer up. Broken at 3,000 feet: more than half the sky is covered, so this layer is the ceiling. Above it, overcast at 5,000. The side view shows both layers to scale, measured from the ground.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.9, Sky Condition Group (heights in feet AGL), p. 24-15; Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.9, Table 24-4 (sky cover) and the ceiling definition; CLR at automated stations, p. 24-16_
- Then temperature and dewpoint, in degrees Celsius: 9 and 6. A minus temperature would start with an M.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.10 to 24.4.3.12, Temperature/Dewpoint, Altimeter, Remarks, p. 24-18_
- The altimeter setting comes next, with an A and no decimal point: 29 85, which is 29.85 inches of mercury.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.10 to 24.4.3.12, Temperature/Dewpoint, Altimeter, Remarks, p. 24-18_
- Last, the remarks, after RMK. AO2 means an automated station that can tell rain from snow.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.10 to 24.4.3.12, Temperature/Dewpoint, Altimeter, Remarks, p. 24-18_
- Station, time, wind, visibility, weather, sky, temperature and dewpoint, altimeter, remarks. Always in that order. When a group has nothing to report, it is simply left out.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3, METAR/SPECI Format, p. 24-7_

## Shot list

3D shots are recorded frame by frame from Section 6's own lesson page (weather/?rec=1): its airport, cloud, front, storm, ridge and wing scenes, the site's Cessna, and its report desk and figures, driven by the lessons' own code (no AI footage). All weather shown is simulated from the course's fictional reports. Side views stretch heights so thin layers can be seen. A report group, label or figure entry holding a number appears only when the voice says it; the page's other numbers are hidden while recording.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 29.29 s | 3D from the seat with the desk: the first three groups appear as they are read | "A METAR always runs in the same order, so you can read any report the same way. Here is the one from Aviationary Field." "First the type, METAR, and the station, KXYZ. Then the day and time: the 8th, at 17 53 Zulu. Zulu time is the same everywhere, so convert it: here, that is 10 53 in the morning, local time." |
| 2 | TEACH | 28.79 s | 10.96 s | 3D from the seat: the wind group is selected and the wind sock is labelled | "Next, the wind: from 320 degrees true, at 12 knots, gusting 20. Find the wind sock beside the runway." |
| 3 | TEACH | 39.25 s | 15.94 s | 3D from the seat: the visibility and weather groups are selected; the turbines at 5 miles are labelled | "Then the visibility, 5 statute miles, and the weather: light rain. A minus sign means light, a plus sign heavy, and no sign moderate. Mist is written BR, and fog FG." |
| 4 | TEACH | 54.69 s | 20.16 s | 3D: the pilot's view and the side view; each cloud group lights its layer, and the ceiling ruler appears | "Then the sky, from the lowest layer up. Broken at 3,000 feet: more than half the sky is covered, so this layer is the ceiling. Above it, overcast at 5,000. The side view shows both layers to scale, measured from the ground." |
| 5 | TEACH | 74.35 s | 30.50 s | 3D from the seat; the last groups of the report appear and are picked in turn | "Then temperature and dewpoint, in degrees Celsius: 9 and 6. A minus temperature would start with an M." "The altimeter setting comes next, with an A and no decimal point: 29 85, which is 29.85 inches of mercury." "Last, the remarks, after RMK. AO2 means an automated station that can tell rain from snow." |
| 6 | TEACH | 104.35 s | 15.10 s | Board: the groups of a METAR in order | "Station, time, wind, visibility, weather, sky, temperature and dewpoint, altimeter, remarks. Always in that order. When a group has nothing to report, it is simply left out." |
| 7 | END | 118.95 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `wx`

```json
{"study": ["metar", 1], "reveal": [[11.61, "S1.m1753#type"], [13.15, "S1.m1753#station"], [16.01, "S1.m1753#time"]], "cam": [{"t": 0, "yaw": 3}, {"t": 29.29, "yaw": 0}], "ring": [[16.01, 29.29, "S1.m1753#time"]], "duration": 29.64}
```

### Shot 2: TEACH, demo `wx`

```json
{"study": ["metar", 1], "acts": [{"t": 1.68, "tap": "S1.m1753#wind"}], "reveal": [[0, "S1.m1753#type"], [0, "S1.m1753#station"], [0, "S1.m1753#time"], [1.68, "S1.m1753#wind"]], "num": [[8.28, 10.96, "wind sock"]], "cam": [{"t": 0, "yaw": 0}, {"t": 10.96, "yaw": -8}], "duration": 11.31}
```

### Shot 3: TEACH, demo `wx`

```json
{"study": ["metar", 1], "acts": [{"t": 2.02, "tap": "S1.m1753#vis"}, {"t": 4.36, "tap": "S1.m1753#wx0"}], "reveal": [[0, "S1.m1753#type"], [0, "S1.m1753#station"], [0, "S1.m1753#time"], [0, "S1.m1753#wind"], [2.02, "S1.m1753#vis"], [4.36, "S1.m1753#wx0"]], "num": [[2.42, 4.36, "Wind turbines"]], "cam": [{"t": 0, "yaw": -3}, {"t": 15.94, "yaw": 3}], "duration": 16.29}
```

### Shot 4: TEACH, demo `wx`

```json
{"study": ["metar", 1], "acts": [{"t": 5.52, "tap": "S1.m1753#sky0"}, {"t": 11.5, "tap": "S1.m1753#sky1"}], "reveal": [[0, "S1.m1753#type"], [0, "S1.m1753#station"], [0, "S1.m1753#time"], [0, "S1.m1753#wind"], [0, "S1.m1753#vis"], [0, "S1.m1753#wx0"], [5.52, "S1.m1753#sky0"], [11.5, "S1.m1753#sky1"]], "num": [[5.52, 20.16, "3,000"], [13.62, 20.16, "5,000"]], "duration": 20.51}
```

### Shot 5: TEACH, demo `wx`

```json
{"study": ["metar", 1], "acts": [{"t": 2.5, "tap": "S1.m1753#td"}], "reveal": [[0, "S1.m1753#type"], [0, "S1.m1753#station"], [0, "S1.m1753#time"], [0, "S1.m1753#wind"], [0, "S1.m1753#vis"], [0, "S1.m1753#wx0"], [0, "S1.m1753#sky0"], [0, "S1.m1753#sky1"], [2.5, "S1.m1753#td"], [10.89, "S1.m1753#alt"], [22.56, "S1.m1753#rmk"]], "cam": [{"t": 0, "yaw": 1, "pitch": 3}, {"t": 30.5, "yaw": -2, "pitch": 5}], "ring": [[10.89, 21.74, "S1.m1753#alt"], [22.56, 30.5, "S1.m1753#rmk"]], "duration": 30.85}
```

### Shot 6: TEACH, demo `board`

```json
{"kicker": "How it works", "title": "A METAR, in order", "layout": "grid", "cols": 4, "items": [{"t": 1.4, "head": "Station and time", "body": "KXYZ, day and time in Zulu"}, {"t": 2.2, "head": "Wind", "body": "From, in degrees true; knots; gusts"}, {"t": 3.3, "head": "Visibility", "body": "Statute miles"}, {"t": 3.72, "head": "Weather", "body": "Light, moderate or heavy; rain, mist, fog..."}, {"t": 4.08, "head": "Sky", "body": "Lowest layer first, feet above the ground"}, {"t": 5.84, "head": "Temperature / dewpoint", "body": "Degrees Celsius; M is minus"}, {"t": 6.74, "head": "Altimeter", "body": "A, then inches of mercury"}, {"t": 7.52, "head": "Remarks", "body": "After RMK"}], "train": "Simulated weather, for training only", "duration": 15.45}
```

