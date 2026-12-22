# wx-1-v3: Read a METAR in order

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: wx-1-v3
- Module 1, video 3 of 5: How it works
- Title: Read a METAR in order
- Target length: 2:00
- Made: 1:59.900 (119.9 s), 238 words of narration as spoken (229 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: Every report, forecast, chart and place in this video is simulated for training (KXYZ, KXYW and XYZ are fictional). Formats follow the FAA Aviation Weather Handbook, FAA-H-8083-28B.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- A METAR always comes in the same order. Learn the order once, and you can read any airport in the country. First, the name: METAR, for KXYZ. The K means it is in the United States.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3, METAR/SPECI Format, p. 24-7; Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.3 and 24.4.3.4, Date and Time; Report Modifier (AUTO, COR), p. 24-9_
- Then the time. The first two numbers are the day of the month: the 8th. The rest is the clock: 17 53 Zulu.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.3 and 24.4.3.4, Date and Time; Report Modifier (AUTO, COR), p. 24-9_
- Next, the wind. Three numbers for the direction it comes from: 320. Then the speed: 12 knots. Then G, for gusts: 20.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.5, Wind Group (true north, gusts, variable, calm), p. 24-10_
- Then visibility: 5 statute miles. Then what is falling or floating: R A is rain. A minus sign means light. A plus means heavy. No sign means moderate. Two more to know: B R is mist, and F G is fog.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.6, Visibility Group (prevailing visibility, statute miles), p. 24-11; Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.8, Present Weather Group, Table 24-3, p. 24-12 and 24-13_
- Now the sky, from the lowest layer up. Three letters say how much. Three numbers say how high, in hundreds of feet above the airport. So add two zeros: broken at 3,000. Broken counts as a ceiling. Above it, overcast at 5,000.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.9, Sky Condition Group (heights in feet AGL), p. 24-15; Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.9, Table 24-4 (sky cover) and the ceiling definition; CLR at automated stations, p. 24-16_
- Then temperature and dewpoint, in Celsius: 9 and 6. Below zero, they put an M in front. Then the altimeter setting: 29.85. You set that in your altimeter. Last, the remarks. A O 2 means an automatic station that can tell rain from snow.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.10 to 24.4.3.12, Temperature/Dewpoint, Altimeter, Remarks, p. 24-18; Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.12, Remarks (RMK) (VC and DSNT distances), p. 24-19_
- So, in order. Airport, time, wind, visibility, weather, sky, temperature, altimeter, remarks. If something is missing, there was nothing to report.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3, METAR/SPECI Format, p. 24-7_

## Shot list

The pictures are drawn frame by frame from the site's own 3D models (no AI footage): a slice of farmland, the Cessna 172S, and clouds computed by content/weather/videos/gen/art. Cloud and mountain heights are drawn to scale; airplanes, buildings and landmarks are larger than life, and distances along the ground are squeezed where a shot shows a whole ridge, front or storm. The reports are the ones Study uses (walkaround/src/wx/data.js). A number stays hidden behind a grey bar until the voice says it.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 27.80 s | 3D from the side: the airport under low cloud with the report below it; the station and time groups light up | "A METAR always comes in the same order. Learn the order once, and you can read any airport in the country. First, the name: METAR, for KXYZ. The K means it is in the United States." "Then the time. The first two numbers are the day of the month: the 8th. The rest is the clock: 17 53 Zulu." |
| 2 | TEACH | 27.30 s | 13.37 s | 3D close to the wind sock: the wind streams past it from the north-west; the wind group is lit | "Next, the wind. Three numbers for the direction it comes from: 320. Then the speed: 12 knots. Then G, for gusts: 20." |
| 3 | TEACH | 40.18 s | 19.69 s | 3D from the runway: landmarks fading at 5 miles in light rain; the rain grows heavier and lighter as the signs are named | "Then visibility: 5 statute miles. Then what is falling or floating: R A is rain. A minus sign means light. A plus means heavy. No sign means moderate. Two more to know: B R is mist, and F G is fog." |
| 4 | TEACH | 59.37 s | 22.05 s | 3D from the side with a height ruler: the broken layer at 3,000 feet is marked as the ceiling, then the overcast at 5,000 | "Now the sky, from the lowest layer up. Three letters say how much. Three numbers say how high, in hundreds of feet above the airport. So add two zeros: broken at 3,000. Broken counts as a ceiling. Above it, overcast at 5,000." |
| 5 | TEACH | 80.92 s | 23.83 s | 3D behind three cards: two thermometers at 9 and 6 degrees, and the altimeter setting in big figures | "Then temperature and dewpoint, in Celsius: 9 and 6. Below zero, they put an M in front. Then the altimeter setting: 29.85. You set that in your altimeter. Last, the remarks. A O 2 means an automatic station that can tell rain from snow." |
| 6 | LIST | 104.25 s | 13.89 s | A board: the nine pieces in order | "So, in order. Airport, time, wind, visibility, weather, sky, temperature, altimeter, remarks. If something is missing, there was nothing to report." |
| 7 | END | 117.65 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.6, -9.5], "k": 1.2}, {"id": "turbines", "at": [-5, -22], "k": 1.4}, {"id": "plant", "at": [1.9, -34], "k": 1.7}]}, "cam": {"pos": [0, 1.7, 17], "at": [0, 1.95, 0], "fov": 27}, "mood": "dull", "ceil": [{"y": 5, "z": [0.6, -120]}], "clouds": [{"id": "deck1", "x": 0, "y": 5, "z": 0.7, "w": 30, "tile": 2, "tint": [0.93, 0.95, 0.97]}, {"id": "deck2", "x": -2.7, "y": 3, "w": 7.4, "rows": [0, -2.4], "sh": true}, {"id": "deck3", "x": 4.9, "y": 3, "w": 5, "rows": [0.3, -2.8], "sh": true}], "rain": [{"x": 0, "w": 15, "y0": 0, "y1": 3.0, "z": 0.8, "t": 0, "k": 0.7, "slant": 0.12}], "planes": [{"k": 1.15, "keys": [{"t": 0, "p": [0.02, 0.075, 1.1], "yaw": 90}, {"t": 400, "p": [0.02, 0.075, 1.1], "yaw": 90}], "prop": false}], "socks": [{"p": [-0.75, 0, 1.4], "k": 0.5, "from": 320, "kt": 14}], "push": {"from": 1, "to": 1.05, "x": 50, "y": 70}, "words": [{"t": [11.63, 27.804], "text": "KXYZ", "p": [1.35, 0.75, -1.8], "dx": 170, "dy": -130, "kind": "big mono"}], "cards": [{"type": "metar", "t": 0.1, "box": [30, 808, 1860], "fs": 45, "rep": [["type", "METAR"], ["stn", "KXYZ"], ["time", "081753Z"], ["wind", "32012G20KT"], ["vis", "5SM"], ["wx", "-RA"], ["sky1", "BKN030"], ["sky2", "OVC050"], ["temp", "09/06"], ["alt", "A2985"]], "say": [{"t": 10.35, "k": ["type"], "head": "METAR"}, {"t": 11.63, "k": ["stn"], "head": "The airport"}, {"t": 17.482, "k": ["time"], "head": "Day and time"}, {"t": 22.022, "k": ["time"], "head": "The 8th"}, {"t": 24.082, "k": ["time"], "head": "The 8th, at 17:53 Zulu"}]}], "duration": 28.154}
```

### Shot 2: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.6, -9.5], "k": 1.2}, {"id": "turbines", "at": [-5, -22], "k": 1.4}, {"id": "plant", "at": [1.9, -34], "k": 1.7}]}, "cam": {"pos": [-0.5, 0.95, 5.6], "at": [0.1, 0.72, 0], "fov": 30}, "mood": "dull", "haze": 0.03, "ceil": [{"y": 2.8, "z": [60, -120]}], "rain": [{"x": 0, "w": 14, "y0": 0, "y1": 2.8, "z": 0.6, "t": 0, "k": 0.7, "slant": 0.12}], "socks": [{"p": [-0.62, 0, 2.2], "k": 0.95, "from": 320, "kt": 13}], "planes": [{"k": 1.15, "keys": [{"t": 0, "p": [0.02, 0.075, 1.1], "yaw": 90}, {"t": 400, "p": [0.02, 0.075, 1.1], "yaw": 90}], "prop": false}], "flow": [{"t": 0, "path": [[-7.5, 0.85, 0.0], [-3, 0.85, 0.8], [2, 0.85, 2.2], [7.5, 0.85, 3.4]], "n": 7, "sp": 3.2, "w": 8, "len": 1.6, "wob": 0.14, "color": "#FFFFFF"}, {"t": 0, "path": [[-7.5, 1.2, -1.4], [-3, 1.2, -0.5999999999999999], [2, 1.2, 0.8000000000000003], [7.5, 1.2, 2.0]], "n": 7, "sp": 3.2, "w": 8, "len": 1.6, "wob": 0.14, "color": "#FFFFFF"}, {"t": 0, "path": [[-7.5, 0.5, -0.8], [-3, 0.5, 0.0], [2, 0.5, 1.4], [7.5, 0.5, 2.5999999999999996]], "n": 7, "sp": 3.2, "w": 8, "len": 1.6, "wob": 0.14, "color": "#FFFFFF"}, {"t": 0, "path": [[-7.5, 0.85, -2.2], [-3, 0.85, -1.4], [2, 0.85, 0.0], [7.5, 0.85, 1.1999999999999997]], "n": 7, "sp": 3.2, "w": 8, "len": 1.6, "wob": 0.14, "color": "#FFFFFF"}], "words": [{"t": [5.63, 13.373], "text": "From", "xy": [1500, 170], "num": "320°", "kind": "big"}, {"t": [8.43, 13.373], "text": "Speed", "xy": [1500, 285], "num": "12 knots", "kind": "big"}, {"t": [10.65, 13.373], "text": "Gusts", "xy": [1500, 400], "num": "20 knots", "nt": 11.81, "kind": "big"}], "cards": [{"type": "metar", "t": -1, "box": [30, 808, 1860], "fs": 45, "rep": [["type", "METAR"], ["stn", "KXYZ"], ["time", "081753Z"], ["wind", "32012G20KT"], ["vis", "5SM"], ["wx", "-RA"], ["sky1", "BKN030"], ["sky2", "OVC050"], ["temp", "09/06"], ["alt", "A2985"]], "say": [{"t": -1, "k": ["type", "stn", "time"]}, {"t": 1.95, "k": ["wind"], "head": "Wind"}, {"t": 5.63, "k": ["wind"], "head": "Wind from 320°"}, {"t": 8.43, "k": ["wind"], "head": "Wind from 320° at 12 knots"}, {"t": 11.81, "k": ["wind"], "head": "Wind from 320° at 12 knots, gusting 20"}]}], "duration": 13.723}
```

### Shot 3: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-2.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.75, -10.6], "k": 1.35}, {"id": "turbines", "at": [-4.3, -26.4], "k": 3.1}]}, "cam": {"pos": [0.0, 0.42, 2.3], "at": [0, 0.62, -10], "fov": 26}, "mood": "dull", "haze": 0.04, "ceil": [{"y": 3, "z": [60, -120]}], "rain": [{"x": 0, "w": 8, "y0": 0, "y1": 2.6, "z": 0.3, "t": 0, "k": 0.45, "slant": 0.12, "to": [{"t": [10.45, 12.31], "k": 1.6}, {"t": [12.45, 14.37], "k": 0.9}, {"t": [14.79, 16.21], "k": 0.4}]}], "words": [{"t": [2.63, 6.61], "text": "The farthest you can see", "p": [-4.3, 2.3, -26.4], "num": "5 miles", "dx": 90, "dy": -150}], "cards": [{"type": "metar", "t": -1, "box": [30, 808, 1860], "fs": 45, "rep": [["type", "METAR"], ["stn", "KXYZ"], ["time", "081753Z"], ["wind", "32012G20KT"], ["vis", "5SM"], ["wx", "-RA"], ["sky1", "BKN030"], ["sky2", "OVC050"], ["temp", "09/06"], ["alt", "A2985"]], "say": [{"t": -1, "k": ["type", "stn", "time", "wind"]}, {"t": 1.83, "k": ["vis"], "head": "Visibility"}, {"t": 2.63, "k": ["vis"], "head": "5 statute miles"}, {"t": 4.79, "k": ["wx"], "head": "Weather"}, {"t": 6.61, "k": ["wx"], "head": "RA: rain"}, {"t": 7.95, "k": ["wx"], "head": "-RA: light rain"}]}, {"type": "bigs", "box": [1330, 130, 510], "t": 7.95, "fs": 40, "items": [{"t": 7.95, "a": "-RA", "b": "light", "tone": "mono"}, {"t": 10.45, "a": "+RA", "b": "heavy", "tone": "mono"}, {"t": 12.45, "a": "RA", "b": "moderate", "tone": "mono"}, {"t": 15.91, "a": "BR", "b": "mist", "tone": "mono"}, {"t": 17.57, "a": "FG", "b": "fog", "tone": "mono"}]}], "duration": 20.042}
```

### Shot 4: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.6, -9.5], "k": 1.2}, {"id": "turbines", "at": [-5, -22], "k": 1.4}, {"id": "plant", "at": [1.9, -34], "k": 1.7}]}, "cam": {"pos": [0, 1.7, 17], "at": [0, 1.95, 0], "fov": 27}, "mood": "dull", "ceil": [{"y": 5, "z": [0.6, -120]}], "clouds": [{"id": "deck1", "x": 0, "y": 5, "z": 0.7, "w": 30, "tile": 2, "tint": [0.93, 0.95, 0.97]}, {"id": "deck2", "x": -2.7, "y": 3, "w": 7.4, "rows": [0, -2.4], "sh": true}, {"id": "deck3", "x": 4.9, "y": 3, "w": 5, "rows": [0.3, -2.8], "sh": true}], "rain": [{"x": 0, "w": 15, "y0": 0, "y1": 3.0, "z": 0.8, "t": 0, "k": 0.7, "slant": 0.12}], "planes": [{"k": 1.15, "keys": [{"t": 0, "p": [0.02, 0.075, 1.1], "yaw": 90}, {"t": 400, "p": [0.02, 0.075, 1.1], "yaw": 90}], "prop": false}], "socks": [{"p": [-0.75, 0, 1.4], "k": 0.5, "from": 320, "kt": 14}], "marks": [{"type": "ruler", "t": [7.47, 22.052], "x": -5.7, "y0": 0, "y1": 5, "z": 0.8}, {"type": "level", "t": [13.17, 22.052], "y": 3, "x0": -5.7, "x1": 6.6, "z": 0.2}, {"type": "level", "t": [18.65, 22.052], "y": 5, "x0": -5.7, "x1": 6.6, "z": 0.8, "color": "ink"}], "words": [{"t": [13.17, 22.052], "text": "Broken", "p": [-5.7, 3, 0.8], "num": "3,000 ft", "dx": 250, "dy": -62}, {"t": [15.19, 22.052], "text": "Ceiling", "p": [3.6, 3, 0.2], "dy": 66, "line": false, "kind": "hot big"}, {"t": [18.65, 22.052], "text": "Overcast", "p": [-5.7, 5, 0.8], "num": "5,000 ft", "dx": 270, "dy": 64}], "cards": [{"type": "metar", "t": -1, "box": [30, 808, 1860], "fs": 45, "rep": [["type", "METAR"], ["stn", "KXYZ"], ["time", "081753Z"], ["wind", "32012G20KT"], ["vis", "5SM"], ["wx", "-RA"], ["sky1", "BKN030"], ["sky2", "OVC050"], ["temp", "09/06"], ["alt", "A2985"]], "say": [{"t": -1, "k": ["type", "stn", "time", "wind", "vis", "wx"]}, {"t": 1.79, "k": ["sky1", "sky2"], "head": "Sky", "body": "lowest layer first"}, {"t": 13.17, "k": ["sky1"], "head": "Broken at 3,000 feet"}, {"t": 15.19, "k": ["sky1"], "head": "Broken at 3,000 feet", "body": "this is the ceiling"}, {"t": 18.65, "k": ["sky2"], "head": "Overcast at 5,000 feet"}]}], "duration": 22.402}
```

### Shot 5: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.6, -9.5], "k": 1.2}, {"id": "turbines", "at": [-5, -22], "k": 1.4}, {"id": "plant", "at": [1.9, -34], "k": 1.7}]}, "cam": {"pos": [0, 1.7, 17], "at": [0, 1.95, 0], "fov": 27}, "mood": "dull", "ceil": [{"y": 5, "z": [0.6, -120]}], "clouds": [{"id": "deck1", "x": 0, "y": 5, "z": 0.7, "w": 30, "tile": 2, "tint": [0.93, 0.95, 0.97]}, {"id": "deck2", "x": -2.7, "y": 3, "w": 7.4, "rows": [0, -2.4], "sh": true}, {"id": "deck3", "x": 4.9, "y": 3, "w": 5, "rows": [0.3, -2.8], "sh": true}], "rain": [{"x": 0, "w": 15, "y0": 0, "y1": 3.0, "z": 0.8, "t": 0, "k": 0.7, "slant": 0.12}], "planes": [{"k": 1.15, "keys": [{"t": 0, "p": [0.02, 0.075, 1.1], "yaw": 90}, {"t": 400, "p": [0.02, 0.075, 1.1], "yaw": 90}], "prop": false}], "socks": [{"p": [-0.75, 0, 1.4], "k": 0.5, "from": 320, "kt": 14}], "dim": [{"t": [0.1, 23.832], "k": 0.45}], "cards": [{"type": "thermo", "t": [1.83, 23.832], "box": [330, 90, 500], "fs": 34, "range": [-6, 22], "h": 400, "temp": [[0, 9]], "dew": [[0, 6]], "nt": 4.31, "nd": 5.27}, {"type": "bigs", "box": [980, 120, 620], "t": 5.73, "fs": 50, "items": [{"t": 5.73, "a": "M04", "b": "4 below zero", "tone": "mono"}, {"t": 9.15, "a": "Altimeter", "b": null}, {"t": 10.85, "a": "29.85", "b": "set this", "tone": "hot"}]}, {"type": "metar", "t": -1, "box": [30, 836, 1860], "fs": 40, "rep": [["type", "METAR"], ["stn", "KXYZ"], ["time", "081753Z"], ["wind", "32012G20KT"], ["vis", "5SM"], ["wx", "-RA"], ["sky1", "BKN030"], ["sky2", "OVC050"], ["temp", "09/06"], ["alt", "A2985"], ["rmk", "RMK AO2"]], "say": [{"t": -1, "k": ["type", "stn", "time", "wind", "vis", "wx", "sky1", "sky2"]}, {"t": 1.83, "k": ["temp"], "head": "Temperature and dewpoint"}, {"t": 4.31, "k": ["temp"], "head": "9 and 6 degrees Celsius"}, {"t": 9.15, "k": ["alt"], "head": "Altimeter setting"}, {"t": 10.85, "k": ["alt"], "head": "Altimeter 29.85"}, {"t": 16.73, "k": ["rmk"], "head": "Remarks"}, {"t": 17.79, "k": ["rmk"], "head": "Remarks", "body": "an automatic station that knows rain from snow"}]}], "duration": 24.182}
```

### Shot 6: LIST, demo `wboard`

```json
{"title": "Always in this order", "items": [{"t": 2.19, "head": "Airport", "big": "1", "tone": ""}, {"t": 3.19, "head": "Time", "big": "2", "tone": ""}, {"t": 3.61, "head": "Wind", "big": "3", "tone": ""}, {"t": 4.07, "head": "Visibility", "big": "4", "tone": ""}, {"t": 5.19, "head": "Weather", "big": "5", "tone": ""}, {"t": 5.57, "head": "Sky", "big": "6", "tone": ""}, {"t": 6.07, "head": "Temperature", "big": "7", "tone": ""}, {"t": 6.97, "head": "Altimeter", "big": "8", "tone": ""}, {"t": 8.05, "head": "Remarks", "big": "9", "tone": ""}], "cols": 3, "flat": "sky", "duration": 14.243}
```

