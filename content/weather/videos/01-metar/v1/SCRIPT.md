# wx-1-v1: One line that tells you the weather

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: wx-1-v1
- Module 1, video 1 of 5: Why it matters
- Title: One line that tells you the weather
- Target length: 2:00
- Made: 1:57.515 (117.515 s), 257 words of narration as spoken (250 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.9 dBTP

## VERIFY

- VERIFY: Every report, forecast, chart and place in this video is simulated for training (KXYZ, KXYW and XYZ are fictional). Formats follow the FAA Aviation Weather Handbook, FAA-H-8083-28B.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- You want to go flying. It is raining, the clouds are low, and the wind is gusting. You can see that much. But how low are the clouds? How strong are the gusts? You cannot measure that by looking.
- The airport measures it for you, and sends it out in one line. It is called a METAR: the routine weather report, made near the top of every hour.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.2, SPECI, and Table 24-2, SPECI Criteria, p. 24-6 and 24-7_
- It looks like a secret code. But every piece is something real, right outside. This piece is the wind.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.5, Wind Group (true north, gusts, variable, calm), p. 24-10_
- This one is how far you can see. This one is the weather: light rain. And these two are the clouds.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.6, Visibility Group (prevailing visibility, statute miles), p. 24-11; Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.8, Present Weather Group, Table 24-3, p. 24-12 and 24-13; Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.9, Sky Condition Group (heights in feet AGL), p. 24-15_
- Cloud heights are measured up from the airport, not from sea level. Here, the lowest big layer is 3,000 feet above the runway. That is all the room you have to fly in.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.9, Sky Condition Group (heights in feet AGL), p. 24-15_
- But remember: a report is a look at the past. This one was made at 17 53. Thirty-three minutes later, the cloud had come down to 1,200 feet, and the airport sent a special report, called a SPECI.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.2, SPECI, and Table 24-2, SPECI Criteria, p. 24-6 and 24-7; Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.3 and 24.4.3.4, Date and Time; Report Modifier (AUTO, COR), p. 24-9_
- The rules expect you to check. Before a flight, the pilot in command must become familiar with all available information. Away from the airport, that includes weather reports and forecasts.  
  _Source: 14 CFR 91.103, Preflight action (eCFR)_
- And on the private pilot checkride, you will read these reports and make the call: go, or no-go.  
  _Source: Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area of Operation I, Task C, Weather Information (PA.I.C.K2a METAR, SPECI and PIREP; PA.I.C.S3 correlate weather information to make a go/no-go decision), p. 3 and 4_
- In this module: the words you need, the code piece by piece, a real change in the weather, and the mistakes people make.

## Shot list

The pictures are drawn frame by frame from the site's own 3D models (no AI footage): a slice of farmland, the Cessna 172S, and clouds computed by content/weather/videos/gen/art. Cloud and mountain heights are drawn to scale; airplanes, buildings and landmarks are larger than life, and distances along the ground are squeezed where a shot shows a whole ridge, front or storm. The reports are the ones Study uses (walkaround/src/wx/data.js). A number stays hidden behind a grey bar until the voice says it.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 16.94 s | 3D: a gray, rainy day at the airport; low cloud, the wind sock swinging, the Cessna waiting on the runway; the camera moves in slowly | "You want to go flying. It is raining, the clouds are low, and the wind is gusting. You can see that much. But how low are the clouds? How strong are the gusts? You cannot measure that by looking." |
| 2 | TEACH | 16.44 s | 29.65 s | 3D from the side: the same field, two cloud layers and rain. The report sits below in big type; each piece lights up with the thing it describes | "The airport measures it for you, and sends it out in one line. It is called a METAR: the routine weather report, made near the top of every hour." "It looks like a secret code. But every piece is something real, right outside. This piece is the wind." "This one is how far you can see. This one is the weather: light rain. And these two are the clouds." |
| 3 | TEACH | 45.59 s | 15.80 s | 3D from the side: a ruler stands on the field, and the cloud layer sits at 3,000 feet on it; the Cessna flies underneath | "Cloud heights are measured up from the airport, not from sea level. Here, the lowest big layer is 3,000 feet above the runway. That is all the room you have to fly in." |
| 4 | TEACH | 60.89 s | 19.52 s | 3D from the side: the cloud sinks from 3,000 to 1,200 feet while the report below changes from a METAR to a SPECI | "But remember: a report is a look at the past. This one was made at 17 53. Thirty-three minutes later, the cloud had come down to 1,200 feet, and the airport sent a special report, called a SPECI." |
| 5 | TEACH | 79.91 s | 25.23 s | 3D: the Cessna on the runway with the weather ahead; the rule and the checkride task are listed beside it | "The rules expect you to check. Before a flight, the pilot in command must become familiar with all available information. Away from the airport, that includes weather reports and forecasts." "And on the private pilot checkride, you will read these reports and make the call: go, or no-go." |
| 6 | LIST | 104.64 s | 11.12 s | A board of the four videos that follow | "In this module: the words you need, the code piece by piece, a real change in the weather, and the mistakes people make." |
| 7 | END | 115.27 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-2.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.75, -10.6], "k": 1.35}, {"id": "turbines", "at": [-4.3, -26.4], "k": 3.1}, {"id": "plant", "at": [1.4, -37], "k": 3.1}]}, "cam": {"pos": [-0.95, 0.56, 4.6], "at": [0.32, 1.0, -4.6], "fov": 40}, "cams": [{"t": [0, 15], "pos": [-0.7, 0.48, 3.8], "at": [0.3, 1.0, -5]}], "mood": "dull", "haze": 0.03, "ceil": [{"y": 2.7, "z": [60, -120], "drift": 0.012}], "rain": [{"x": 0, "w": 22, "y0": -0.7, "y1": 2.8, "z": 1.8, "t": 0, "k": 0.5, "slant": 0.12}], "planes": [{"k": 1.15, "keys": [{"t": 0, "p": [0.02, 0.075, 1.0], "yaw": 90}, {"t": 99, "p": [0.02, 0.075, 1.0], "yaw": 90}], "prop": false}], "socks": [{"p": [0.62, 0, 1.6], "k": 0.42, "from": 320, "kt": 14}], "words": [{"t": [9.14, 16.94], "text": "How low?", "p": [-0.9, 2.4, -6], "dx": -150, "dy": -60, "kind": "big"}, {"t": [11.5, 16.94], "text": "How strong?", "p": [0.62, 0.5, 1.6], "dx": -40, "dy": -190, "kind": "big"}], "duration": 17.29}
```

### Shot 2: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.6, -9.5], "k": 1.2}, {"id": "turbines", "at": [-5, -22], "k": 1.4}, {"id": "plant", "at": [1.9, -34], "k": 1.7}]}, "cam": {"pos": [0, 1.7, 17], "at": [0, 1.95, 0], "fov": 27}, "mood": "dull", "ceil": [{"y": 5, "z": [0.6, -120]}], "clouds": [{"id": "deck1", "x": 0, "y": 5, "z": 0.7, "w": 30, "tile": 2, "tint": [0.93, 0.95, 0.97]}, {"id": "deck2", "x": -2.7, "y": 3, "w": 7.4, "rows": [0, -2.4], "sh": true}, {"id": "deck3", "x": 4.9, "y": 3, "w": 5, "rows": [0.3, -2.8], "sh": true}], "rain": [{"x": 0, "w": 15, "y0": 0, "y1": 3.0, "z": 0.8, "t": 0, "k": 0.7, "slant": 0.12}], "planes": [{"k": 1.15, "keys": [{"t": 0, "p": [0.02, 0.075, 1.1], "yaw": 90}, {"t": 400, "p": [0.02, 0.075, 1.1], "yaw": 90}], "prop": false}], "socks": [{"p": [-4.35, 0, 1.6], "k": 1.0, "from": 320, "kt": 14}], "push": {"from": 1, "to": 1.04, "x": 50, "y": 60}, "flow": [{"t": [18.495, 21.29], "path": [[-7.5, 0.5, -1.0], [-3, 0.5, -0.19999999999999996], [2, 0.5, 1.2], [7.5, 0.5, 2.4]], "n": 7, "sp": 3.2, "w": 8, "len": 1.6, "wob": 0.14, "color": "#FFFFFF"}, {"t": [18.495, 21.29], "path": [[-7.5, 0.85, -2.4], [-3, 0.85, -1.5999999999999999], [2, 0.85, -0.19999999999999996], [7.5, 0.85, 1.0]], "n": 7, "sp": 3.2, "w": 8, "len": 1.6, "wob": 0.14, "color": "#FFFFFF"}], "marks": [{"type": "ring", "t": [18.495, 21.29], "p": [-4.15, 1.2, 1.6], "r": 120}, {"type": "dim", "t": [21.29, 23.57], "a": [0, 0.08, 1.5], "b": [-5, 0.3, -22], "one": true}, {"type": "level", "t": [26.13, 29.65], "y": 3, "x0": -5.7, "x1": 6.6, "z": 0.2}, {"type": "level", "t": [26.13, 29.65], "y": 5, "x0": -5.7, "x1": 6.6, "z": 0.8}], "words": [{"t": [18.495, 21.29], "text": "Wind", "p": [-4.15, 1.2, 1.6], "dx": 230, "dy": -70, "kind": "big"}, {"t": [21.29, 23.57], "text": "How far you can see", "p": [-5, 1.0, -22], "dx": 120, "dy": -120, "kind": "big"}, {"t": [25.23, 26.13], "text": "Rain", "p": [3.4, 1.7, 0.8], "dx": 0, "dy": -60, "line": false, "kind": "big"}, {"t": [26.13, 29.65], "text": "Clouds", "p": [0, 4, 0.2], "dy": 0, "line": false, "kind": "big"}], "cards": [{"type": "metar", "t": 0.1, "box": [30, 808, 1860], "fs": 45, "rep": [["type", "METAR"], ["stn", "KXYZ"], ["time", "081753Z"], ["wind", "32012G20KT"], ["vis", "5SM"], ["wx", "-RA"], ["sky1", "BKN030"], ["sky2", "OVC050"], ["temp", "09/06"], ["alt", "A2985"]], "say": [{"t": 6.84, "k": ["type"], "head": "METAR", "body": "the routine weather report, every hour"}, {"t": 18.495, "k": ["wind"], "head": "Wind"}, {"t": 21.29, "k": ["vis"], "head": "Visibility", "body": "how far you can see"}, {"t": 23.57, "k": ["wx"], "head": "Weather", "body": "light rain"}, {"t": 26.13, "k": ["sky1", "sky2"], "head": "Clouds", "body": "how much of the sky, and how high"}], "hold": 1}], "duration": 30.0}
```

### Shot 3: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.6, -9.5], "k": 1.2}, {"id": "turbines", "at": [-5, -22], "k": 1.4}, {"id": "plant", "at": [1.9, -34], "k": 1.7}]}, "cam": {"pos": [0, 1.8, 17], "at": [0, 2.75, 0], "fov": 27}, "mood": "dull", "ceil": [{"y": 5, "z": [0.6, -120]}], "clouds": [{"id": "deck1", "x": 0, "y": 5, "z": 0.7, "w": 30, "tile": 2, "tint": [0.93, 0.95, 0.97]}, {"id": "deck2", "x": -2.7, "y": 3, "w": 7.4, "rows": [0, -2.4], "sh": true}, {"id": "deck3", "x": 4.9, "y": 3, "w": 5, "rows": [0.3, -2.8], "sh": true}], "rain": [{"x": 0, "w": 15, "y0": 0, "y1": 3.0, "z": 0.8, "t": 0, "k": 0.7, "slant": 0.12}], "planes": [{"k": 2.4, "keys": [{"t": 0, "p": [-6.6, 1.5, 1.2]}, {"t": 16, "p": [2.6, 1.7, 1.2]}]}], "marks": [{"type": "ruler", "t": [0.2, 15.8], "x": -5.7, "y0": 0, "y1": 5, "z": 0.8}, {"type": "level", "t": [8.68, 15.8], "y": 3, "x0": -5.7, "x1": 6.6, "z": 0.2}, {"type": "dim", "t": [11.3, 15.8], "a": [3.9, 0, 1.0], "b": [3.9, 3, 1.0]}], "words": [{"t": [8.68, 15.8], "text": "Lowest big layer", "p": [-5.7, 3, 0.8], "num": "3,000 ft", "dx": 300, "dy": -70}, {"t": [11.3, 15.8], "text": "Your room to fly", "p": [3.9, 1.5, 1.0], "dx": 0, "dy": -150, "line": false}], "duration": 16.15}
```

### Shot 4: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.6, -9.5], "k": 1.2}, {"id": "turbines", "at": [-5, -22], "k": 1.4}, {"id": "plant", "at": [1.9, -34], "k": 1.7}]}, "cam": {"pos": [0, 1.7, 17], "at": [0, 1.95, 0], "fov": 27}, "mood": "dull", "moods": [{"t": [7.9, 14.08], "to": "grey"}], "ceil": [{"y": 5, "z": [0.6, -120], "to": [{"t": [7.9, 14.08], "y": 3}]}], "clouds": [{"id": "deck1", "x": 0, "y": 5, "z": 0.7, "w": 30, "tile": 2, "tint": [0.93, 0.95, 0.97], "to": [{"t": [7.9, 14.08], "y": 3}]}, {"id": "deck2", "x": -2.7, "y": 3, "w": 7.4, "rows": [0, -2.4], "sh": true, "to": [{"t": [7.9, 14.08], "y": 1.2}]}, {"id": "deck3", "x": 4.9, "y": 3, "w": 5, "rows": [0.3, -2.8], "sh": true, "to": [{"t": [7.9, 14.08], "y": 1.2}]}], "rain": [{"x": 0, "w": 15, "y0": 0, "y1": 3.0, "z": 0.8, "t": 0, "k": 0.7, "slant": 0.12, "to": [{"t": [7.9, 14.08], "k": 1, "y1": 1.4}]}], "planes": [{"k": 1.15, "keys": [{"t": 0, "p": [0.02, 0.075, 1.1], "yaw": 90}, {"t": 400, "p": [0.02, 0.075, 1.1], "yaw": 90}], "prop": false}], "socks": [{"p": [-0.75, 0, 1.4], "k": 0.5, "from": 320, "kt": 14}], "marks": [{"type": "level", "t": [4.66, 19.52], "y": 3, "x0": -5.7, "x1": 6.6, "z": 0.2, "to": [{"t": [7.9, 14.08], "y": 1.2}]}], "words": [{"t": [12.08, 19.52], "text": "Cloud now", "p": [-5.7, 1.2, 0.2], "num": "1,200 ft", "dx": 250, "dy": -74}], "cards": [{"type": "metar", "t": [0.1, 7.9], "box": [30, 808, 1860], "fs": 45, "rep": [["type", "METAR"], ["stn", "KXYZ"], ["time", "081753Z"], ["wind", "32012G20KT"], ["vis", "5SM"], ["wx", "-RA"], ["sky1", "BKN030"], ["sky2", "OVC050"], ["temp", "09/06"], ["alt", "A2985"]], "say": [{"t": -1, "k": ["wind", "vis", "wx", "sky1", "sky2"]}, {"t": 0.1, "k": ["type"], "head": "METAR", "body": "a look at the past"}, {"t": 6.22, "k": ["time"], "head": "Made at 17:53", "body": "every report has a time on it"}]}, {"type": "metar", "t": 8.0, "box": [30, 819, 1860], "fs": 43, "rep": [["type", "SPECI"], ["stn", "KXYZ"], ["time", "081826Z"], ["wind", "33015G25KT"], ["vis", "3SM"], ["wx", "RA"], ["wx2", "BR"], ["sky1", "BKN012"], ["sky2", "OVC030"], ["temp", "08/07"], ["alt", "A2987"]], "say": [{"t": 7.9, "k": ["type"], "head": "SPECI", "body": "a new report"}, {"t": 12.08, "k": ["sky1"], "head": "Cloud at 1,200 feet"}, {"t": 15.8, "k": ["type"], "head": "SPECI", "body": "a special report, sent when the weather changes"}]}], "duration": 19.87}
```

### Shot 5: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-2.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.75, -10.6], "k": 1.35}, {"id": "turbines", "at": [-4.3, -26.4], "k": 3.1}, {"id": "plant", "at": [1.4, -37], "k": 3.1}]}, "cam": {"pos": [-1.35, 0.55, 3.6], "at": [1.5, 0.75, -4], "fov": 40}, "mood": "dull", "haze": 0.03, "ceil": [{"y": 2.7, "z": [60, -120], "drift": 0.012}], "planes": [{"k": 1.9, "keys": [{"t": 0, "p": [-0.42, 0.11, 1.15], "yaw": 62}, {"t": 99, "p": [-0.42, 0.11, 1.15], "yaw": 62}], "prop": false}], "push": {"from": 1, "to": 1.05, "x": 30, "y": 70}, "cards": [{"type": "terms", "box": [1000, 110, 850], "t": 3.32, "fs": 42, "items": [{"t": 3.32, "head": "The rule (91.103)", "body": "Know all available information. Away from the airport: weather reports and forecasts too.", "num": "", "tn": 0}, {"t": 18.575, "head": "The checkride", "body": "Read the reports. Decide: go, or no-go."}]}], "duration": 25.585}
```

### Shot 6: LIST, demo `wboard`

```json
{"title": "In this module", "items": [{"t": 2.74, "head": "The words", "big": "1"}, {"t": 4.08, "head": "The code, piece by piece", "big": "2"}, {"t": 5.84, "head": "A real change", "big": "3"}, {"t": 8.24, "head": "The mistakes", "big": "4"}], "cols": 2, "flat": "sky", "duration": 11.47}
```

