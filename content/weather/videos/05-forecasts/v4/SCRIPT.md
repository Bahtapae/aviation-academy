# wx-5-v4: One briefing, two departure times

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: wx-5-v4
- Module 5, video 4 of 5: Watch it done
- Title: One briefing, two departure times
- Target length: 2:00
- Made: 1:58.200 (118.2 s), 224 words of narration as spoken (213 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Saturday, 8:50 in the morning. You plan to fly through Ridge Pass to Cedar Flats: 27 miles, about 20 minutes at 6,500 feet, leaving at 1 PM. Your personal minimums: a 3,000 foot ceiling, 5 miles, and 2,000 feet above the pass.
- Everything observed this morning says go. But you land at 19 20 Zulu, and the Cedar Flats forecast from 18 Zulu is 5 miles in rain showers, broken at 2,500. That is below your 3,000 foot minimum.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 27.4.2.10.1 and 27.4.2.10.2, From (FM) and Temporary (TEMPO) groups, p. 27-14 and 27-15_
- And it is worse than that. TAF cloud heights are above the airport. 2,500 above Cedar Flats is 3,980 feet above sea level: lower than the 4,100 foot pass.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 27.4.2.9.1, Cloud Group (heights in hundreds of feet AGL; the forecast ceiling), p. 27-14_
- And G-AIRMET Sierra, mountains obscured, lies across the pass for the time you would be there. Two forecasts agree. So at 1 PM, you do not go. You wait: the Cedar Flats forecast improves from 00 Zulu on the 17th, to more than 6 miles and scattered cloud at 5,000.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 26.3.1.1, AIRMETs over the CONUS (hazards; assume the hazard between snapshots; Sierra, Tango, Zulu), p. 26-16; Aviation Weather Handbook, FAA-H-8083-28B (2026), 27.4.2.10.1 and 27.4.2.10.2, From (FM) and Temporary (TEMPO) groups, p. 27-14 and 27-15_
- Now keep the briefing exactly as it is, and slide the departure earlier. Leave at 15 Zulu, 9 in the morning, and the same products support going. A briefing answers a question about one flight time.
- Whatever you choose, get an update before you leave: an abbreviated briefing, giving the time of the first one.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 3.3.1.2 and 3.3.1.3, Abbreviated Briefing (updates an earlier briefing or a delayed departure); Outlook Briefing (departure six or more hours away), p. 3-4_

## Shot list

3D shots are recorded frame by frame from Section 6's own lesson page (weather/?rec=1): its airport, cloud, front, storm, ridge and wing scenes, the site's Cessna, and its report desk and figures, driven by the lessons' own code (no AI footage). All weather shown is simulated from the course's fictional reports. Side views stretch heights so thin layers can be seen. A report group, label or figure entry holding a number appears only when the voice says it; the page's other numbers are hidden while recording.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 25.08 s | 3D from the seat at KXYZ, with the route map and the terrain along it | "Saturday, 8:50 in the morning. You plan to fly through Ridge Pass to Cedar Flats: 27 miles, about 20 minutes at 6,500 feet, leaving at 1 PM. Your personal minimums: a 3,000 foot ceiling, 5 miles, and 2,000 feet above the pass." |
| 2 | TEACH | 24.58 s | 39.17 s | The Cedar Flats forecast group for 1920Z and the terrain figure with the forecast cloud base | "Everything observed this morning says go. But you land at 19 20 Zulu, and the Cedar Flats forecast from 18 Zulu is 5 miles in rain showers, broken at 2,500. That is below your 3,000 foot minimum." "And it is worse than that. TAF cloud heights are above the airport. 2,500 above Cedar Flats is 3,980 feet above sea level: lower than the 4,100 foot pass." |
| 3 | TEACH | 63.26 s | 26.06 s | The briefing map at the flight time: Sierra across the pass, and the forecast that improves later | "And G-AIRMET Sierra, mountains obscured, lies across the pass for the time you would be there. Two forecasts agree. So at 1 PM, you do not go. You wait: the Cedar Flats forecast improves from 00 Zulu on the 17th, to more than 6 miles and scattered cloud at 5,000." |
| 4 | TEACH | 88.81 s | 27.64 s | 3D from the seat with the timeline: the departure slides to 1500Z and the forecast groups in force change | "Now keep the briefing exactly as it is, and slide the departure earlier. Leave at 15 Zulu, 9 in the morning, and the same products support going. A briefing answers a question about one flight time." "Whatever you choose, get an update before you leave: an abbreviated briefing, giving the time of the first one." |
| 5 | END | 115.95 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `wx`

```json
{"study": ["flight", 0], "reveal": [[0, "J.m1353#type"], [0, "J.m1353#station"]], "num": [[8.88, 25.08, "27"]], "chip": [[17.38, 25.08, "Minimums: 3,000 ft ceiling · 5 miles · 2,000 ft above the pass"]], "cam": [{"t": 0, "yaw": -4}, {"t": 25.08, "yaw": 4}], "dh": 230, "duration": 25.43}
```

### Shot 2: TEACH, demo `wx`

```json
{"study": ["flight", 2], "acts": [{"t": 0, "scene": {"place": "airport", "views": ["seat", "side"], "all": ["seat", "side"], "fromTaf": ["J.taf2", 1], "mk": [["layers", {"ceil": 0}], "ground"], "illus": "Simulated view of that forecast, drawn at KXYZ for scale"}}, {"t": 9.1, "pick": "J.taf2#g1"}, {"t": 17.68, "submit": true}], "reveal": [[0, "J.taf2#type"], [0, "J.taf2#station"], [10.42, "J.taf2#g1.fm"], [13.24, "J.taf2#g1.vis"], [13.24, "J.taf2#g1.wx0"], [16.1, "J.taf2#g1.sky0"]], "num": [[31.815, 39.175, "3,980"], [37.195, 39.175, "4,100"]], "dh": 330, "duration": 39.525}
```

### Shot 3: TEACH, demo `wx`

```json
{"study": ["flight", 3], "reveal": [[0, "J.taf2#type"], [0, "J.taf2#station"], [19.6, "J.taf2#g2.fm"], [21.6, "J.taf2#g2.vis"], [23.92, "J.taf2#g2.sky0"]], "ring": [[19.6, 26.06, "J.taf2#g2"]], "dh": 300, "duration": 26.41}
```

### Shot 4: TEACH, demo `wx`

```json
{"study": ["flight", 6], "acts": [{"t": 6.54, "slide": "dep", "to": 0, "dur": 5.0}], "reveal": [[0, "J.taf#type"], [0, "J.taf2#type"], [0, "J.taf#station"], [0, "J.taf2#station"]], "chip": [[8.36, 27.635, "Depart 1500Z: go"]], "cam": [{"t": 0, "yaw": -3}, {"t": 27.635, "yaw": 3}], "dh": 300, "duration": 27.985}
```

