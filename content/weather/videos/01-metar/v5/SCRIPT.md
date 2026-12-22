# wx-1-v5: Five ways to misread a METAR

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: wx-1-v5
- Module 1, video 5 of 5: Mistakes and recap
- Title: Five ways to misread a METAR
- Target length: 2:00
- Made: 1:58.000 (118.0 s), 231 words of narration as spoken (212 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: Every report, forecast, chart and place in this video is simulated for training (KXYZ, KXYW and XYZ are fictional). Formats follow the FAA Aviation Weather Handbook, FAA-H-8083-28B.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Mistake one: reading cloud heights as sea level heights. A METAR gives the height above the airport. This airport sits 1,450 feet above the sea. Cloud reported at 3,000 is 3,000 above the ground, so your altimeter will read about 4,450 when you reach it.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.9, Sky Condition Group (heights in feet AGL), p. 24-15_
- Mistake two: calling scattered cloud the ceiling. Only broken or overcast counts, because it covers more than half the sky. Here, scattered at 1,000 is not the ceiling. Broken at 1,800 is.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.9, Table 24-4 (sky cover) and the ceiling definition; CLR at automated stations, p. 24-16_
- Mistake three: forgetting how old the report is. Even the newest one can be an hour old. This morning, the ceiling fell 1,800 feet in 33 minutes. Read the time first, every time.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.3 and 24.4.3.4, Date and Time; Report Modifier (AUTO, COR), p. 24-9_
- Mistake four: mixing up the two norths. A METAR gives the wind from true north. The radio at the airport gives it from magnetic north, like the runway numbers.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), Table 3-5, Weather Element: Wind (true north in METAR, SPECI and TAF text; magnetic north in ATIS, ASOS and AWOS voice broadcasts), p. 3-15_
- Mistake five: thinking C L R means a clear sky. At an automatic station, it means no cloud was found at or below 12,000 feet. There can still be a whole layer of cloud above that.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.9, Table 24-4 (sky cover) and the ceiling definition; CLR at automated stations, p. 24-16_
- To recap. Read the time first. Read the rest in order. Heights are above the airport. The ceiling is the lowest broken or overcast layer. And METAR wind is from true north.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.9, Table 24-4 (sky cover) and the ceiling definition; CLR at automated stations, p. 24-16_
- Next: ceiling, visibility and fog.

## Shot list

The pictures are drawn frame by frame from the site's own 3D models (no AI footage): a slice of farmland, the Cessna 172S, and clouds computed by content/weather/videos/gen/art. Cloud and mountain heights are drawn to scale; airplanes, buildings and landmarks are larger than life, and distances along the ground are squeezed where a shot shows a whole ridge, front or storm. The reports are the ones Study uses (walkaround/src/wx/data.js). A number stays hidden behind a grey bar until the voice says it.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 25.88 s | 3D slice of the land down to sea level: the field at 1,450 feet, the cloud 3,000 feet above it, and the two heights added up | "Mistake one: reading cloud heights as sea level heights. A METAR gives the height above the airport. This airport sits 1,450 feet above the sea. Cloud reported at 3,000 is 3,000 above the ground, so your altimeter will read about 4,450 when you reach it." |
| 2 | TEACH | 25.38 s | 19.56 s | 3D from the side: scattered cloud at 1,000 feet crossed out, the ceiling line on the broken layer at 1,800 | "Mistake two: calling scattered cloud the ceiling. Only broken or overcast counts, because it covers more than half the sky. Here, scattered at 1,000 is not the ceiling. Broken at 1,800 is." |
| 3 | TEACH | 44.44 s | 19.12 s | 3D from the side: the cloud drops while a clock line runs from 17:53 to 18:26 Zulu | "Mistake three: forgetting how old the report is. Even the newest one can be an hour old. This morning, the ceiling fell 1,800 feet in 33 minutes. Read the time first, every time." |
| 4 | TEACH | 63.06 s | 15.06 s | 3D from above the runway with two north arrows, true and magnetic, a few degrees apart | "Mistake four: mixing up the two norths. A METAR gives the wind from true north. The radio at the airport gives it from magnetic north, like the runway numbers." |
| 5 | TEACH | 77.62 s | 18.62 s | 3D from the side, a taller view: the sensor looks up to 12,000 feet and finds nothing; a high layer sits above its reach | "Mistake five: thinking C L R means a clear sky. At an automatic station, it means no cloud was found at or below 12,000 feet. There can still be a whole layer of cloud above that." |
| 6 | LIST | 95.74 s | 20.50 s | A board of the five things to keep | "To recap. Read the time first. Read the rest in order. Heights are above the airport. The ceiling is the lowest broken or overcast layer. And METAR wind is from true north." "Next: ceiling, visibility and fog." |
| 7 | END | 115.73 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `wxf`

```json
{"land": {"kind": "flat", "base": 1.45, "floor": 0, "cutDepth": 1.6, "airport": true, "seed": 5, "shadowAt": [0, 1.4, -4], "landmarks": []}, "cam": {"pos": [0, 2.9, 17], "at": [0, 2.55, 0], "fov": 27}, "mood": "day", "clouds": [{"id": "deck2", "x": -2.7, "y": 4.45, "w": 7.4, "rows": [0, -2.4], "sh": true}, {"id": "deck3", "x": 4.9, "y": 4.45, "w": 5, "rows": [0.3, -2.8], "sh": true}], "planes": [{"k": 2.4, "keys": [{"t": 0, "p": [-6.8, 2.7, 1.2]}, {"t": 16, "p": [5, 3.4, 1.2], "pitch": 3}]}], "marks": [{"type": "level", "t": [4.54, 25.88], "y": 0, "x0": -6.6, "x1": 6.6, "z": 2.41, "color": "blue"}, {"type": "dim", "t": [10.4, 25.88], "a": [-4.79, 0, 2.45], "b": [-4.79, 1.45, 2.45], "color": "blue"}, {"type": "dim", "t": [17.54, 25.88], "a": [-5.2, 1.45, 1.2], "b": [-5.2, 4.45, 1.2]}, {"type": "dim", "t": [19.88, 25.88], "a": [4.51, 0, 2.45], "b": [4.9, 4.45, 1.2], "color": "ink"}], "words": [{"t": [0.25, 25.88], "text": "Mistake 1", "xy": [165, 62], "kind": "hot"}, {"t": [4.54, 25.88], "text": "Sea level", "p": [0, 0, 2.41], "dy": -34, "line": false, "kind": "sm"}, {"t": [10.4, 25.88], "text": "Airport", "p": [-4.79, 0.75, 2.45], "num": "1,450 ft", "dx": 170, "dy": 0, "line": false, "nt": 10.4}, {"t": [17.54, 25.88], "text": "Above ground", "p": [-5.2, 3, 1.2], "num": "3,000 ft", "dx": 220, "dy": 0, "line": false}, {"t": [19.88, 25.88], "text": "Altimeter", "p": [4.9, 2.6, 1.8], "num": "4,450 ft", "nt": 21.94, "dx": -215, "dy": 0, "line": false, "kind": "hot"}], "duration": 26.23}
```

### Shot 2: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.6, -9.5], "k": 1.2}]}, "cam": {"pos": [0, 1.7, 17], "at": [0, 1.95, 0], "fov": 27}, "mood": "dull", "ceil": [{"y": 3.5, "z": [0.6, -120]}], "clouds": [{"id": "deck1", "x": 0, "y": 3.5, "z": 0.7, "w": 30, "tile": 2, "tint": [0.93, 0.95, 0.97]}, {"id": "deck2", "x": -2.7, "y": 1.8, "w": 7.4, "rows": [0, -2.4], "sh": true}, {"id": "deck3", "x": 4.9, "y": 1.8, "w": 5, "rows": [0.3, -2.8], "sh": true}, {"id": "cu2", "x": -4.4, "y": 1.0, "z": -0.4, "w": 2.7, "sh": true, "sy": 0.8}, {"id": "cu4", "x": 0.4, "y": 1.0, "z": -1.4, "w": 3.0, "sh": true, "sy": 0.8}, {"id": "cu3", "x": 5.0, "y": 1.0, "z": 0.1, "w": 2.3, "sh": true, "sy": 0.8}], "socks": [{"p": [-0.75, 0, 1.4], "k": 0.5, "from": 320, "kt": 14}], "planes": [{"k": 1.15, "keys": [{"t": 0, "p": [0.02, 0.075, 1.1], "yaw": 90}, {"t": 400, "p": [0.02, 0.075, 1.1], "yaw": 90}], "prop": false}], "marks": [{"type": "level", "t": [15.38, 19.56], "y": 1.8, "x0": -5.7, "x1": 6.6, "z": 0.2}, {"type": "badge", "t": [13.76, 19.56], "p": [0.4, 1.3, 0.2], "ok": false, "r": 36}], "words": [{"t": [0.25, 19.56], "text": "Mistake 2", "xy": [165, 62], "kind": "hot"}, {"t": [11.7, 19.56], "text": "Scattered", "p": [-4.4, 1.0, 0.1], "num": "1,000 ft", "dx": 0, "dy": 62, "line": false}, {"t": [15.38, 19.56], "text": "Ceiling", "p": [3.2, 1.8, 0.2], "num": "1,800 ft", "dx": 0, "dy": -72, "line": false, "kind": "hot", "nt": 16.26}], "cards": [{"type": "metar", "t": 0.1, "box": [30, 842, 1860], "fs": 39, "rep": [["type", "METAR"], ["stn", "KXYZ"], ["time", "081853Z"], ["wind", "33014G22KT"], ["vis", "4SM"], ["wx", "-RA"], ["wx2", "BR"], ["sky1", "SCT010"], ["sky2", "BKN018"], ["sky3", "OVC035"], ["temp", "08/06"], ["alt", "A2988"]], "say": [{"t": -1, "k": ["type", "stn", "wx", "wx2"]}, {"t": 11.7, "k": ["sky1"], "head": "Scattered at 1,000 feet", "body": "not a ceiling", "tone": "no"}, {"t": 15.38, "k": ["sky2"], "head": "Broken", "tone": "ok"}, {"t": 16.26, "k": ["sky2"], "head": "Broken at 1,800 feet", "body": "this is the ceiling", "tone": "ok"}]}], "duration": 19.91}
```

### Shot 3: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.6, -9.5], "k": 1.2}]}, "cam": {"pos": [0, 1.8, 17], "at": [0, 2.75, 0], "fov": 27}, "mood": "dull", "moods": [{"t": [9.28, 14.92], "to": "grey"}], "ceil": [{"y": 5, "z": [0.6, -120], "to": [{"t": [9.28, 14.92], "y": 3}]}], "clouds": [{"id": "deck1", "x": 0, "y": 5, "z": 0.7, "w": 30, "tile": 2, "tint": [0.93, 0.95, 0.97], "to": [{"t": [9.28, 14.92], "y": 3}]}, {"id": "deck2", "x": -2.7, "y": 3, "w": 7.4, "rows": [0, -2.4], "sh": true, "to": [{"t": [9.28, 14.92], "y": 1.2}]}, {"id": "deck3", "x": 4.9, "y": 3, "w": 5, "rows": [0.3, -2.8], "sh": true, "to": [{"t": [9.28, 14.92], "y": 1.2}]}], "rain": [{"x": 0, "w": 15, "y0": 0, "y1": 3, "z": 0.8, "t": 0, "k": 0.8, "slant": 0.12, "to": [{"t": [9.28, 14.92], "y1": 1.4}]}], "socks": [{"p": [-0.75, 0, 1.4], "k": 0.5, "from": 320, "kt": 14}], "planes": [{"k": 1.15, "keys": [{"t": 0, "p": [0.02, 0.075, 1.1], "yaw": 90}, {"t": 400, "p": [0.02, 0.075, 1.1], "yaw": 90}], "prop": false}], "marks": [{"type": "ruler", "t": [0.2, 19.12], "x": -5.7, "y0": 0, "y1": 4, "z": 0.8}, {"type": "dim", "t": [10.56, 19.12], "a": [3.9, 3, 1], "b": [3.9, 1.2, 1], "color": "no", "one": true}], "words": [{"t": [0.25, 19.12], "text": "Mistake 3", "xy": [165, 62], "kind": "hot"}, {"t": [10.56, 19.12], "text": "Down", "p": [3.9, 2.1, 1], "num": "1,800 ft", "dx": 190, "dy": 0, "line": false, "kind": "no"}, {"t": [13.16, 19.12], "text": "In", "p": [3.9, 2.1, 1], "num": "33 minutes", "dx": 180, "dy": 90, "line": false}, {"t": [14.96, 19.12], "text": "Read the time first", "xy": [960, 130], "kind": "big hot"}], "duration": 19.47}
```

### Shot 4: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.6, -9.5], "k": 1.2}]}, "cam": {"pos": [0, 9.4, 5.6], "at": [0.1, 0, -0.95], "fov": 27}, "mood": "day", "socks": [{"p": [-1.2, 0, 0.6], "k": 1.25, "from": 320, "kt": 14}], "planes": [{"k": 1.15, "keys": [{"t": 0, "p": [0.02, 0.075, 1.1], "yaw": 90}, {"t": 400, "p": [0.02, 0.075, 1.1], "yaw": 90}], "prop": false}], "push": {"from": 1, "to": 1.05, "x": 45, "y": 40}, "marks": [{"type": "arrow", "t": [6.64, 15.06], "xy": true, "a": [470, 860], "b": [470, 290], "color": "ink", "w": 15}, {"type": "arrow", "t": [10.54, 15.06], "xy": true, "a": [470, 860], "b": [570, 300], "color": "hot", "w": 15}], "words": [{"t": [0.25, 15.06], "text": "Mistake 4", "xy": [165, 62], "kind": "hot"}, {"t": [6.64, 15.06], "text": "True north: METAR", "xy": [268, 235]}, {"t": [10.54, 15.06], "text": "Magnetic north: radio", "xy": [702, 235], "kind": "hot"}, {"t": [11.72, 15.06], "text": "Runway numbers: magnetic", "p": [0.1, 0, 1.0], "dx": 400, "dy": -60}], "duration": 15.41}
```

### Shot 5: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.6, -9.5], "k": 1.2}]}, "cam": {"pos": [0, 1.8, 17], "at": [0, 2.75, 0], "fov": 27}, "vs": 0.36, "mood": "day", "clouds": [{"id": "ci1", "x": -1.8, "y": 13.2, "z": -2, "w": 9, "o": 0, "to": [{"t": [13.52, 14.42], "o": 1}]}, {"id": "ci2", "x": 4.4, "y": 13.6, "z": -3, "w": 9, "o": 0, "to": [{"t": [13.52, 14.42], "o": 1}]}], "planes": [{"k": 1.15, "keys": [{"t": 0, "p": [0.02, 0.075, 1.1], "yaw": 90}, {"t": 400, "p": [0.02, 0.075, 1.1], "yaw": 90}], "prop": false}], "socks": [{"p": [-0.75, 0, 1.4], "k": 0.5, "from": 320, "kt": 14}], "marks": [{"type": "area", "t": [7.72, 18.62], "pts": [[0.9, 0, 0], [-1.3, 12, 0], [3.1, 12, 0]], "color": "blue", "o": 0.18, "line": false}, {"type": "level", "t": [11.7, 18.62], "y": 12, "x0": -6, "x1": 6.4, "z": 0, "color": "blue"}], "words": [{"t": [0.25, 18.62], "text": "Mistake 5", "xy": [165, 62], "kind": "hot"}, {"t": [3.5, 18.62], "text": "CLR", "xy": [960, 720], "kind": "big mono"}, {"t": [11.7, 18.62], "text": "Sensor looks up to", "p": [-6, 12, 0], "num": "12,000 ft", "dx": 290, "dy": 56, "line": false}, {"t": [13.52, 18.62], "text": "Cloud it cannot see", "p": [3.4, 14.4, -2], "dx": 60, "dy": -20, "line": false, "kind": "no"}], "duration": 18.97}
```

### Shot 6: LIST, demo `wboard`

```json
{"title": "Keep these five", "items": [{"t": 2.44, "head": "Time first", "big": "1"}, {"t": 3.86, "head": "Then read in order", "big": "2"}, {"t": 5.68, "head": "Heights are above the airport", "big": "3"}, {"t": 7.98, "head": "Ceiling: lowest broken or overcast", "big": "4"}, {"t": 12.66, "head": "Wind is from true north", "big": "5"}], "cols": 2, "flat": "sky", "duration": 20.845}
```

