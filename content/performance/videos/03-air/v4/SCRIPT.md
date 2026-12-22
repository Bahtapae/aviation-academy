# wb-3-v4: A hot afternoon at 5,000 feet

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: wb-3-v4
- Module 3, video 4 of 5: Watch it done
- Title: A hot afternoon at 5,000 feet
- Target length: 2:00
- Made: 1:58.600 (118.6 s), 255 words of narration as spoken (195 as captioned, numbers as numerals), mix -16.1 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The 120 ft per °C check is a common rule of thumb, not from the PHAK. Study uses it only as a check on the chart.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- It is a summer afternoon. The field elevation is 5,000 feet. The altimeter setting is 30.12, and it is 30 degrees Celsius. How high does this airplane feel?  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, Density Altitude: the airplane performs as though it were at that altitude, p. 11-3 to 11-5_
- First, pressure altitude. 29.92 minus 30.12 is minus 0.20. Times 1,000, that is minus 200 feet. So 5,000 minus 200 is 4,800 feet.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, Pressure Altitude: three ways to find it, Figure 11-3, p. 11-3_
- Does that make sense? The setting is above 29.92, so the pressure is high, and the pressure altitude is a little lower than the field. Yes.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, Pressure Altitude: three ways to find it, Figure 11-3, p. 11-3_
- Next, the standard temperature up here. 15, minus 2 times 4.8, is 5.4 degrees. It is 30 today. That is 24.6 degrees warmer than standard.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, Atmospheric Pressure: the standard atmosphere (15 °C, 29.92 inHg, 2 °C and about 1 inHg per 1,000 ft), p. 11-2 and 11-3_
- Now the chart. Start at 30 degrees. Go up to 4,800 feet. Go across. The density altitude is about 7,560 feet. The airplane is parked at 5,000 feet, and it will perform as if it were up there.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, Interpolation; Density Altitude Charts; more adverse conditions for a margin, p. 11-20; Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, Density Altitude: the airplane performs as though it were at that altitude, p. 11-3 to 11-5_
- Here is a quick check. Add 120 feet for each degree above standard. That gives about 7,750. It is close, so the chart was read correctly.
- One more, faster. The field is at 6,200 feet, and the setting is 29.72. That is 0.20 below standard, so add 200 feet. The pressure altitude is 6,400 feet.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, Pressure Altitude: three ways to find it, Figure 11-3, p. 11-3_

## Shot list

3D shots are drawn frame by frame from the site's own Cessna 172S model with Section 5's people, bags and fuel (no AI footage). The worksheet, envelope, tables, conditions and graphs are Section 5's own, drawn from the same numbers Study uses (walkaround/src/wb/data.js). Every number stays hidden until the voice says it; a gray bar marks a table or worksheet cell that has not been read out. The 50-ft trees, the ridge and the seesaw are drawn for the video. The course airplane is fictional.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 16.30 s | 3D: the airplane on the ramp beside Study's conditions card, filled in as each value is read | "It is a summer afternoon. The field elevation is 5,000 feet. The altimeter setting is 30.12, and it is 30 degrees Celsius. How high does this airplane feel?" |
| 2 | TEACH | 15.80 s | 48.02 s | The arithmetic written out line by line beside the field drawn to scale | "First, pressure altitude. 29.92 minus 30.12 is minus 0.20. Times 1,000, that is minus 200 feet. So 5,000 minus 200 is 4,800 feet." "Does that make sense? The setting is above 29.92, so the pressure is high, and the pressure altitude is a little lower than the field. Yes." "Next, the standard temperature up here. 15, minus 2 times 4.8, is 5.4 degrees. It is 30 today. That is 24.6 degrees warmer than standard." |
| 3 | TEACH | 63.32 s | 33.85 s | Study's density altitude chart traced, and the second airplane rising to the density altitude | "Now the chart. Start at 30 degrees. Go up to 4,800 feet. Go across. The density altitude is about 7,560 feet. The airplane is parked at 5,000 feet, and it will perform as if it were up there." "Here is a quick check. Add 120 feet for each degree above standard. That gives about 7,750. It is close, so the chart was read correctly." |
| 4 | TEACH | 96.67 s | 20.18 s | 3D: a different field; Study's conditions card and the answer | "One more, faster. The field is at 6,200 feet, and the setting is 29.72. That is 0.20 below standard, so add 200 feet. The pressure altitude is 6,400 feet." |
| 5 | END | 116.35 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `wbf`

```json
{"scene": {"load": {"seats": {"pilot": 1, "front": 0, "rearL": 1, "rearR": 1}, "bags": [{"id": "duffel", "at": "b1"}, {"id": "backpack", "at": "b1"}], "fuelGal": 24}, "cutaway": true, "scale": 1, "cam": [{"t": 0, "pos": [7.5, 2.6, -0.2], "at": [-0.6, 0.9, -5.3], "fov": 46}]}, "push": {"from": 1, "to": 1.05, "x": 25, "y": 55}, "cards": [{"type": "cond", "box": [980, 200, 860], "t": 0.3, "fs": 44, "P": {"elev": 5000, "altim": 30.12, "oat": 30, "kind": "takeoff"}, "load": "fixed", "items": ["elev", "altim", "oat", "pa", "isa", "da"], "show": [{"t": 4.8, "k": ["elev"]}, {"t": 8.42, "k": ["altim"]}, {"t": 11.32, "k": ["oat"]}]}], "duration": 16.65}
```

### Shot 2: TEACH, demo `wbf`

```json
{"scene": {"load": {"seats": {"pilot": 1, "front": 0, "rearL": 1, "rearR": 1}, "bags": [{"id": "duffel", "at": "b1"}, {"id": "backpack", "at": "b1"}], "fuelGal": 24}, "world": true, "place": {"x": 9000, "z": 9000, "h": 300, "hdg": 0.0}, "scale": 1, "cam": [{"t": 0, "pos": [900, 260, 1400], "at": [0, 500.0, 400], "fov": 52}]}, "push": {"from": 1, "to": 1.05, "x": 50, "y": 80}, "cards": [{"type": "calc", "box": [80, 110, 880], "t": 0.3, "fs": 50, "title": "Pressure altitude", "lines": [[[3.54, "29.92"], [5.84, "− 30.12"], [8.64, "="], [8.74, "−0.20", "hot"]], [[11.14, "× 1,000"], [13.44, "="], [13.54, "−200 ft", "hot"]], [[15.26, "5,000"], [16.68, "− 200"], [18.42, "="], [18.52, "4,800 ft", "res"]]]}, {"type": "calc", "box": [80, 590, 880], "t": 33.42, "fs": 50, "title": "Temperature", "lines": [[[35.18, "15"], [36.42, "− 2 ×"], [37.66, "4.8"], [39.76, "="], [39.86, "5.4 °C", "hot"]], [[41.52, "30 − 5.4 ="], [44.72, "24.6 °C warm", "res"]]]}, {"type": "alt", "box": [1010, 110, 830], "t": 0.3, "fs": 30, "field": 5000, "max": 9000, "h": 960, "marks": [{"t": 0.4, "ft": 5000, "name": "Field elevation", "num": "5,000 ft", "nt": 15.26, "dy": -70, "tone": "ink"}, {"t": 15.76, "ft": 5000, "name": "Pressure altitude", "num": "4,800 ft", "nt": 18.52, "dy": 60, "tone": "blue", "to": [{"t": [17.08, 19.62], "ft": 4800}]}]}], "duration": 48.37}
```

### Shot 3: TEACH, demo `wbf`

```json
{"scene": {"load": {"seats": {"pilot": 1, "front": 0, "rearL": 1, "rearR": 1}, "bags": [{"id": "duffel", "at": "b1"}, {"id": "backpack", "at": "b1"}], "fuelGal": 24}, "world": true, "place": {"x": 9000, "z": 9000, "h": 300, "hdg": 0.0}, "scale": 1, "cam": [{"t": 0, "pos": [900, 260, 1400], "at": [0, 500.0, 400], "fov": 52}]}, "push": {"from": 1, "to": 1.05, "x": 50, "y": 80}, "cards": [{"type": "fig", "box": [70, 90, 960], "t": 0.3, "fs": 30, "states": [{"t": -1, "name": "da", "args": {}}, {"t": 4.24, "name": "da", "args": {"trace": {"pa": 4800, "oat": 30}, "hideRead": true}}, {"t": 7.4, "name": "da", "args": {"trace": {"pa": 4800, "oat": 30}}}], "show": [{"t": 2.9, "m": "30", "exact": true}]}, {"type": "alt", "box": [1090, 90, 760], "t": 0.3, "fs": 30, "field": 5000, "max": 9000, "h": 900, "marks": [{"t": 0.4, "ft": 4800, "name": "Pressure altitude", "num": "4,800 ft", "nt": 5.2, "dy": 60, "tone": "blue"}, {"t": 9.28, "ft": 5000, "name": "Density altitude", "num": "about 7,560 ft", "nt": 11.66, "tone": "hot", "ghost": true, "to": [{"t": [9.38, 12.56], "ft": 7560}]}]}, {"type": "calc", "box": [1090, 850, 760], "t": 22.61, "fs": 40, "lines": [[[22.71, "+120 ft per °C:"], [28.15, "about 7,750", "ok"]]]}], "duration": 34.2}
```

### Shot 4: TEACH, demo `wbf`

```json
{"scene": {"load": {"seats": {"pilot": 1, "front": 1, "rearL": 1, "rearR": 0}, "bags": [{"id": "backpack", "at": "b1"}], "fuelGal": 40}, "cutaway": true, "scale": 1, "cam": [{"t": 0, "pos": [7.5, 2.6, -0.2], "at": [-0.6, 0.9, -5.3], "fov": 46}]}, "push": {"from": 1, "to": 1.05, "x": 25, "y": 55}, "cards": [{"type": "cond", "box": [980, 220, 860], "t": 0.3, "fs": 48, "P": {"elev": 6200, "altim": 29.72, "oat": 20, "kind": "takeoff"}, "load": "s2", "items": ["elev", "altim", "pa"], "show": [{"t": 4.06, "k": ["elev"]}, {"t": 7.54, "k": ["altim"]}, {"t": 18.34, "k": ["pa"]}]}, {"type": "calc", "box": [980, 726, 860], "t": 11.2, "fs": 50, "lines": [[[11.4, "0.20 low:"], [14.1, "+200 ft", "hot"]]]}], "duration": 20.53}
```

