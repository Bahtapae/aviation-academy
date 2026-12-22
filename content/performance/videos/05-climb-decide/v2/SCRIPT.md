# wb-5-v2: Rate, gradient, range, endurance

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: wb-5-v2
- Module 5, video 2 of 5: Key terms
- Title: Rate, gradient, range, endurance
- Target length: 2:00
- Made: 1:59.967 (119.967 s), 270 words of narration as spoken (264 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.9 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Rate of climb is the height you gain each minute. The table gives it in feet per minute. It answers one question: how soon will I be high enough?  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, Climb Performance: angle of climb, rate of climb, VX and VY, p. 11-6 to 11-8; Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, Climb and Cruise Charts: fuel, time and distance to climb, p. 11-22 to 11-25_
- Climb gradient is the height you gain for each mile over the ground, in feet per nautical mile. The gradient is what gets you over a ridge. The faster you cross the ground, the smaller it is. And more weight or more altitude makes both of them smaller.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, Climb Performance: angle of climb, rate of climb, VX and VY, p. 11-6 to 11-8_
- Two speeds go with them. VX is the best angle of climb. It gains the most height in the shortest distance, so it is for obstacles. VY is the best rate of climb. It gains the most height in the shortest time.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, Climb Performance: angle of climb, rate of climb, VX and VY, p. 11-6 to 11-8_
- True airspeed is how fast you really move through the air. The cruise table lists it as KTAS, knots true airspeed. Add or subtract the wind, and you have groundspeed, how fast you move over the ground.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, Climb and Cruise Charts: fuel, time and distance to climb, p. 11-22 to 11-25; Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, Range Performance: range is distance, endurance is time, p. 11-9 and 11-10_
- Fuel flow is how many gallons the engine burns each hour. The table lists it as GPH. Multiply it by your time, and you know the fuel for the leg.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, Range Performance: range is distance, endurance is time, p. 11-9 and 11-10; Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, Climb and Cruise Charts: fuel, time and distance to climb, p. 11-22 to 11-25_
- Now two words that sound alike. Range is how far you can fly. Endurance is how long you can fly. A headwind cuts your range, because each hour covers fewer miles. It does not change your endurance, because the engine burns the same fuel each hour.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 11, Aircraft Performance, Range Performance: range is distance, endurance is time, p. 11-9 and 11-10_
- And reserve fuel is fuel you plan not to use. It is there for the day the plan is wrong. The rules ask for 30 minutes by day, and 45 at night.  
  _Source: 14 CFR 91.151(a), VFR fuel: 30 minutes after the first point of intended landing by day, 45 minutes at night, at normal cruising speed (eCFR, Dec 18, 2026)_

## Shot list

3D shots are drawn frame by frame from the site's own Cessna 172S model with Section 5's people, bags and fuel (no AI footage). The worksheet, envelope, tables, conditions and graphs are Section 5's own, drawn from the same numbers Study uses (walkaround/src/wb/data.js). Every number stays hidden until the voice says it; a gray bar marks a table or worksheet cell that has not been read out. The 50-ft trees, the ridge and the seesaw are drawn for the video. The course airplane is fictional.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 32.45 s | 3D from behind, climbing toward a ridge; the two terms | "Rate of climb is the height you gain each minute. The table gives it in feet per minute. It answers one question: how soon will I be high enough?" "Climb gradient is the height you gain for each mile over the ground, in feet per nautical mile. The gradient is what gets you over a ridge. The faster you cross the ground, the smaller it is. And more weight or more altitude makes both of them smaller." |
| 2 | TEACH | 31.95 s | 20.07 s | Two airplanes climb from the same spot for the same time: V X steeper, over the trees; V Y farther and higher (drawn for the idea, not to scale) | "Two speeds go with them. VX is the best angle of climb. It gains the most height in the shortest distance, so it is for obstacles. VY is the best rate of climb. It gains the most height in the shortest time." |
| 3 | TEACH | 51.52 s | 31.27 s | Study's cruise table: the airspeed and fuel flow columns light as they are explained; the terms beside it | "True airspeed is how fast you really move through the air. The cruise table lists it as KTAS, knots true airspeed. Add or subtract the wind, and you have groundspeed, how fast you move over the ground." "Fuel flow is how many gallons the engine burns each hour. The table lists it as GPH. Multiply it by your time, and you know the fuel for the leg." |
| 4 | TEACH | 82.29 s | 35.93 s | 3D in cruise: range and endurance defined; the headwind changes one and not the other | "Now two words that sound alike. Range is how far you can fly. Endurance is how long you can fly. A headwind cuts your range, because each hour covers fewer miles. It does not change your endurance, because the engine burns the same fuel each hour." "And reserve fuel is fuel you plan not to use. It is there for the day the plan is wrong. The rules ask for 30 minutes by day, and 45 at night." |
| 5 | END | 117.71 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `wbf`

```json
{"scene": {"load": {"seats": {"pilot": 1, "front": 1, "rearL": 1, "rearR": 1}, "bags": [], "fuelGal": 40}, "place": {"x": -1500, "z": 0, "h": 120, "hdg": 3.14159}, "fly": {"v": 38, "climb": 3}, "prop": 2300, "scale": 0.6, "cam": [{"t": 0, "pos": [-2.0, 3.4, -20], "at": [6.6, 0.6, 4], "fov": 42}, {"t": 32.447, "pos": [-1.0, 2.8, -17.5], "at": [6.6, 0.6, 4], "fov": 42}]}, "train": false, "ridge": {"x": -7200, "z": 0, "h": 427, "l": 14000, "d": 1500}, "cards": [{"type": "terms", "box": [70, 60, 860], "t": 0.3, "fs": 42, "items": [{"t": 2.568, "head": "Rate of climb", "body": "Height gained each minute"}, {"t": 13.982, "head": "Climb gradient", "body": "Height gained each mile over the ground"}]}], "duration": 32.797}
```

### Shot 2: TEACH, demo `wbf`

```json
{"scene": {"load": {"seats": {"pilot": 1, "front": 0, "rearL": 1, "rearR": 1}, "bags": [{"id": "duffel", "at": "b1"}, {"id": "backpack", "at": "b1"}], "fuelGal": 24}, "world": true, "place": {"x": 9000, "z": 9000, "h": 300, "hdg": 0.0}, "scale": 1, "cam": [{"t": 0, "pos": [900, 260, 1400], "at": [0, 500.0, 400], "fov": 52}]}, "push": {"from": 1, "to": 1.05, "x": 50, "y": 80}, "cards": [{"type": "paths", "box": [70, 190, 1120], "t": 0.3, "fs": 32, "xMax": 10, "yMax": 5.2, "note": "Not to scale", "trees": {"x": 4.1, "h": 1.45}, "level": 18.648, "lines": [{"t": [4.828, 12.288], "k": 0.66, "x": 5.0, "name": "VX", "nx": 2.4}, {"t": [14.168, 18.448], "k": 0.47, "x": 8.6, "tone": "b", "name": "VY", "nx": 6.4}]}, {"type": "terms", "box": [1230, 230, 620], "t": 2.448, "fs": 42, "items": [{"t": 4.428, "head": "VX: best angle", "body": "Most height in the shortest distance. For obstacles."}, {"t": 13.768, "head": "VY: best rate", "body": "Most height in the shortest time."}]}], "duration": 20.423}
```

### Shot 3: TEACH, demo `wbf`

```json
{"scene": {"load": {"seats": {"pilot": 1, "front": 0, "rearL": 1, "rearR": 1}, "bags": [{"id": "duffel", "at": "b1"}, {"id": "backpack", "at": "b1"}], "fuelGal": 24}, "cutaway": true, "scale": 1, "cam": [{"t": 0, "pos": [10.4, 2.4, 0.6], "at": [-1.2, 2.9, -5.6], "fov": 46}]}, "push": {"from": 1, "to": 1.04, "x": 25, "y": 70}, "cards": [{"type": "table", "box": [70, 90, 960], "t": 0.3, "fs": 30, "tab": "cruise", "cols": [0, 1, 3, 4], "rows": [9, 10, 11, 12, 13], "show": []}, {"type": "terms", "box": [1090, 170, 760], "t": 2.368, "fs": 40, "items": [{"t": 2.468, "head": "True airspeed (KTAS)", "body": "Speed through the air"}, {"t": 14.308, "head": "Groundspeed", "body": "Speed over the ground: true airspeed and the wind"}, {"t": 18.962, "head": "Fuel flow (GPH)", "body": "Gallons burned each hour"}]}], "duration": 31.617}
```

### Shot 4: TEACH, demo `wbf`

```json
{"scene": {"load": {"seats": {"pilot": 1, "front": 1, "rearL": 0, "rearR": 0}, "bags": [{"id": "carryon", "at": "b1"}], "fuelGal": 50}, "place": {"x": 900, "z": -500, "h": 420, "hdg": 1.2}, "fly": {"v": 55}, "prop": 2300, "scale": 0.6, "cam": [{"t": 0, "pos": [7.8, 2.6, 0.4], "at": [-0.6, 0.9, -5.0], "fov": 47}, {"t": 35.927, "pos": [8.3, 2.2, -0.4], "at": [-0.6, 0.9, -5.3], "fov": 46}]}, "train": false, "cards": [{"type": "terms", "box": [1020, 100, 820], "t": 4.628, "fs": 42, "items": [{"t": 4.728, "head": "Range: how far", "body": "A headwind cuts it"}, {"t": 7.688, "head": "Endurance: how long", "body": "The wind does not change it"}, {"t": 23.782, "head": "Reserve fuel", "body": "Fuel you plan not to use"}]}], "duration": 36.277}
```

