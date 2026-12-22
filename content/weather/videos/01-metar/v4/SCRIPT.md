# wx-1-v4: The weather changes. Read the new report

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: wx-1-v4
- Module 1, video 4 of 5: Watch it done
- Title: The weather changes. Read the new report
- Target length: 2:00
- Made: 1:57.345 (117.345 s), 252 words of narration as spoken (225 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: Every report, forecast, chart and place in this video is simulated for training (KXYZ, KXYW and XYZ are fictional). Formats follow the FAA Aviation Weather Handbook, FAA-H-8083-28B.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- It is still the same rainy Sunday. The hourly report said 5 miles, and broken cloud at 3,000 feet. Now a new line comes in, and it does not start with METAR. It starts with SPECI. Something changed, enough that the station did not wait for the next hour.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.2, SPECI, and Table 24-2, SPECI Criteria, p. 24-6 and 24-7_
- Read it in order. The time is 18 26, so it is newer. The wind is a little stronger: 330 at 15, gusting 25. Visibility, 3 miles, in rain and mist. And the sky: broken at 1,200, overcast at 3,000.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3, METAR/SPECI Format, p. 24-7_
- So what set it off? A special is sent when the ceiling drops through certain heights. 3,000 feet is one. 1,500 is another. This cloud fell through both. In half an hour, you lost 1,800 feet of room.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.2, SPECI, and Table 24-2, SPECI Criteria, p. 24-6 and 24-7_
- Does it matter? Look at the hill beside the airport. Its top is 1,440 feet above the runway. With cloud at 3,000, you could see it. With cloud at 1,200, the top is inside the cloud.
- Now the runway. You are using runway 36, pointing north. The wind is from 330: ahead of you, and from the left. So plan for a crosswind from the left, stronger in the gusts.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.5, Wind Group (true north, gusts, variable, calm), p. 24-10_
- One detail. Runway numbers are magnetic. This wind is true. The wind you hear on the radio at the airport is magnetic, so use that one to land.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), Table 3-5, Weather Element: Wind (true north in METAR, SPECI and TAF text; magnetic north in ATIS, ASOS and AWOS voice broadcasts), p. 3-15_

## Shot list

The pictures are drawn frame by frame from the site's own 3D models (no AI footage): a slice of farmland, the Cessna 172S, and clouds computed by content/weather/videos/gen/art. Cloud and mountain heights are drawn to scale; airplanes, buildings and landmarks are larger than life, and distances along the ground are squeezed where a shot shows a whole ridge, front or storm. The reports are the ones Study uses (walkaround/src/wx/data.js). A number stays hidden behind a grey bar until the voice says it.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 23.84 s | 3D from the side: the hourly weather, then the SPECI slides in below | "It is still the same rainy Sunday. The hourly report said 5 miles, and broken cloud at 3,000 feet. Now a new line comes in, and it does not start with METAR. It starts with SPECI. Something changed, enough that the station did not wait for the next hour." |
| 2 | TEACH | 23.34 s | 23.90 s | 3D from the side: as the new report is read, the wind picks up, the air thickens and the cloud sinks to 1,200 feet | "Read it in order. The time is 18 26, so it is newer. The wind is a little stronger: 330 at 15, gusting 25. Visibility, 3 miles, in rain and mist. And the sky: broken at 1,200, overcast at 3,000." |
| 3 | TEACH | 46.74 s | 20.26 s | 3D from the side with a ruler: two trigger lines at 3,000 and 1,500 feet; the cloud falls through both and the lost room is measured | "So what set it off? A special is sent when the ceiling drops through certain heights. 3,000 feet is one. 1,500 is another. This cloud fell through both. In half an hour, you lost 1,800 feet of room." |
| 4 | TEACH | 66.50 s | 19.52 s | 3D: Departure Hill beyond the field; as the cloud comes down to 1,200 feet its top disappears | "Does it matter? Look at the hill beside the airport. Its top is 1,440 feet above the runway. With cloud at 3,000, you could see it. With cloud at 1,200, the top is inside the cloud." |
| 5 | TEACH | 85.52 s | 30.07 s | 3D from above: the Cessna lines up on runway 36 with the wind arriving from ahead and left; the two parts of the wind are drawn | "Now the runway. You are using runway 36, pointing north. The wind is from 330: ahead of you, and from the left. So plan for a crosswind from the left, stronger in the gusts." "One detail. Runway numbers are magnetic. This wind is true. The wind you hear on the radio at the airport is magnetic, so use that one to land." |
| 6 | END | 115.09 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.6, -9.5], "k": 1.2}, {"id": "turbines", "at": [-5, -22], "k": 1.4}, {"id": "plant", "at": [1.9, -34], "k": 1.7}]}, "cam": {"pos": [0, 1.7, 17], "at": [0, 1.95, 0], "fov": 27}, "mood": "dull", "ceil": [{"y": 5, "z": [0.6, -120]}], "clouds": [{"id": "deck1", "x": 0, "y": 5, "z": 0.7, "w": 30, "tile": 2, "tint": [0.93, 0.95, 0.97]}, {"id": "deck2", "x": -2.7, "y": 3, "w": 7.4, "rows": [0, -2.4], "sh": true}, {"id": "deck3", "x": 4.9, "y": 3, "w": 5, "rows": [0.3, -2.8], "sh": true}], "rain": [{"x": 0, "w": 15, "y0": 0, "y1": 3.0, "z": 0.8, "t": 0, "k": 0.7, "slant": 0.12}], "planes": [{"k": 1.15, "keys": [{"t": 0, "p": [0.02, 0.075, 1.1], "yaw": 90}, {"t": 400, "p": [0.02, 0.075, 1.1], "yaw": 90}], "prop": false}], "socks": [{"p": [-0.75, 0, 1.4], "k": 0.5, "from": 320, "kt": 14}], "marks": [{"type": "level", "t": [7.22, 23.84], "y": 3, "x0": -5.7, "x1": 6.6, "z": 0.2}], "words": [{"t": [7.22, 23.84], "text": "Broken", "p": [-5.7, 3, 0.2], "num": "3,000 ft", "nt": 8.5, "dx": 250, "dy": -70}], "cards": [{"type": "metar", "t": [0.1, 10.24], "box": [30, 808, 1860], "fs": 45, "rep": [["type", "METAR"], ["stn", "KXYZ"], ["time", "081753Z"], ["wind", "32012G20KT"], ["vis", "5SM"], ["wx", "-RA"], ["sky1", "BKN030"], ["sky2", "OVC050"], ["temp", "09/06"], ["alt", "A2985"]], "say": [{"t": 4.5, "k": ["type"], "head": "METAR", "body": "the hourly report"}, {"t": 5.82, "k": ["vis"], "head": "5 miles"}, {"t": 7.22, "k": ["sky1"], "head": "Broken"}, {"t": 8.5, "k": ["sky1"], "head": "Broken at 3,000 feet"}]}, {"type": "metar", "t": 10.44, "box": [30, 819, 1860], "fs": 43, "rep": [["type", "SPECI"], ["stn", "KXYZ"], ["time", "081826Z"], ["wind", "33015G25KT"], ["vis", "3SM"], ["wx", "RA"], ["wx2", "BR"], ["sky1", "BKN012"], ["sky2", "OVC030"], ["temp", "08/07"], ["alt", "A2987"]], "say": [{"t": 16.42, "k": ["type"], "head": "SPECI", "body": "a special report"}]}], "duration": 24.19}
```

### Shot 2: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.6, -9.5], "k": 1.2}, {"id": "turbines", "at": [-5, -22], "k": 1.4}, {"id": "plant", "at": [1.9, -34], "k": 1.7}]}, "cam": {"pos": [0, 1.7, 17], "at": [0, 1.95, 0], "fov": 27}, "mood": "dull", "moods": [{"t": [12.96, 16.56], "to": "grey"}], "ceil": [{"y": 5, "z": [0.6, -120], "to": [{"t": [16.56, 19.14], "y": 3}]}], "clouds": [{"id": "deck1", "x": 0, "y": 5, "z": 0.7, "w": 30, "tile": 2, "tint": [0.93, 0.95, 0.97], "to": [{"t": [16.56, 19.14], "y": 3}]}, {"id": "deck2", "x": -2.7, "y": 3, "w": 7.4, "rows": [0, -2.4], "sh": true, "to": [{"t": [16.56, 19.14], "y": 1.2}]}, {"id": "deck3", "x": 4.9, "y": 3, "w": 5, "rows": [0.3, -2.8], "sh": true, "to": [{"t": [16.56, 19.14], "y": 1.2}]}], "rain": [{"x": 0, "w": 15, "y0": 0, "y1": 3.0, "z": 0.8, "t": 0, "k": 0.7, "slant": 0.12, "to": [{"t": [15.2, 16.56], "k": 1.1}, {"t": [16.56, 19.14], "y1": 1.4}]}], "planes": [{"k": 1.15, "keys": [{"t": 0, "p": [0.02, 0.075, 1.1], "yaw": 90}, {"t": 400, "p": [0.02, 0.075, 1.1], "yaw": 90}], "prop": false}], "socks": [{"p": [-0.75, 0, 1.4], "k": 0.5, "from": 320, "kt": 14, "to": [{"t": [6.06, 8.42], "kt": 20}]}], "marks": [{"type": "level", "t": [17.78, 23.9], "y": 1.2, "x0": -5.7, "x1": 6.6, "z": 0.2}], "words": [{"t": [17.78, 23.9], "text": "New ceiling", "p": [-5.7, 1.2, 0.2], "num": "1,200 ft", "nt": 18.64, "dx": 280, "dy": -74, "kind": ""}], "cards": [{"type": "metar", "t": -1, "box": [30, 819, 1860], "fs": 43, "rep": [["type", "SPECI"], ["stn", "KXYZ"], ["time", "081826Z"], ["wind", "33015G25KT"], ["vis", "3SM"], ["wx", "RA"], ["wx2", "BR"], ["sky1", "BKN012"], ["sky2", "OVC030"], ["temp", "08/07"], ["alt", "A2987"]], "say": [{"t": -1, "k": ["type", "stn"]}, {"t": 3.8, "k": ["time"], "head": "18:26 Zulu", "body": "newer than the hourly report"}, {"t": 8.42, "k": ["wind"], "head": "330"}, {"t": 10.16, "k": ["wind"], "head": "330 at 15"}, {"t": 11.68, "k": ["wind"], "head": "330 at 15, gusting 25"}, {"t": 14.08, "k": ["vis"], "head": "3 miles"}, {"t": 15.2, "k": ["wx", "wx2"], "head": "Rain and mist"}, {"t": 17.78, "k": ["sky1"], "head": "Broken"}, {"t": 18.64, "k": ["sky1"], "head": "Broken at 1,200 feet"}, {"t": 20.46, "k": ["sky2"], "head": "Overcast at 3,000 feet"}]}], "duration": 24.25}
```

### Shot 3: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.6, -9.5], "k": 1.2}]}, "cam": {"pos": [0, 1.8, 17], "at": [0, 2.75, 0], "fov": 27}, "mood": "grey", "ceil": [{"y": 4.6, "z": [0.6, -120], "to": [{"t": [12.12, 14.48], "y": 3}]}], "clouds": [{"id": "deck1", "x": 0, "y": 4.6, "z": 0.7, "w": 30, "tile": 2, "tint": [0.93, 0.95, 0.97], "to": [{"t": [12.12, 14.48], "y": 3}]}, {"id": "deck2", "x": -2.7, "y": 3.35, "w": 7.4, "rows": [0, -2.4], "sh": true, "to": [{"t": [12.12, 14.48], "y": 1.2}]}, {"id": "deck3", "x": 4.9, "y": 3.35, "w": 5, "rows": [0.3, -2.8], "sh": true, "to": [{"t": [12.12, 14.48], "y": 1.2}]}], "rain": [{"x": 0, "w": 15, "y0": 0, "y1": 3.2, "z": 0.8, "t": 0, "k": 0.8, "slant": 0.12, "to": [{"t": [12.12, 14.48], "y1": 1.4}]}], "socks": [{"p": [-0.75, 0, 1.4], "k": 0.5, "from": 320, "kt": 20}], "planes": [{"k": 1.15, "keys": [{"t": 0, "p": [0.02, 0.075, 1.1], "yaw": 90}, {"t": 400, "p": [0.02, 0.075, 1.1], "yaw": 90}], "prop": false}], "marks": [{"type": "ruler", "t": [0.2, 20.26], "x": -5.7, "y0": 0, "y1": 4, "z": 0.8}, {"type": "level", "t": [7.06, 20.26], "y": 3, "x0": -5.7, "x1": 6.6, "z": 0.8, "color": "no"}, {"type": "level", "t": [9.24, 20.26], "y": 1.5, "x0": -5.7, "x1": 6.6, "z": 0.8, "color": "no"}, {"type": "dim", "t": [16.06, 20.26], "a": [5.6, 1.2, 0.9], "b": [5.6, 3.0, 0.9]}], "words": [{"t": [7.06, 20.26], "text": "Trigger", "p": [-5.7, 3, 0.8], "num": "3,000 ft", "dx": 230, "dy": -60}, {"t": [9.24, 20.26], "text": "Trigger", "p": [-5.7, 1.5, 0.8], "num": "1,500 ft", "dx": 230, "dy": -60}, {"t": [16.06, 20.26], "text": "Lost", "p": [5.6, 2.1, 0.9], "num": "1,800 ft", "nt": 16.78, "dx": -190, "dy": 0, "line": false, "kind": "no"}], "duration": 20.61}
```

### Shot 4: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": []}, "cam": {"pos": [2.6, 0.75, -3], "at": [5.4, 1.15, -21], "fov": 24}, "mood": "dull", "haze": 0.022, "ceil": [{"y": 3, "z": [60, -120], "front": true, "to": [{"t": [12.98, 16.26], "y": 1.2}]}], "clouds": [{"id": "fog1", "x": 6.4, "y": 2.9, "z": -18.2, "w": 12, "sy": 1.5, "o": 0, "tint": [0.86, 0.9, 0.94], "to": [{"t": [12.98, 13.88], "o": 0.95}, {"t": [12.98, 16.26], "y": 1.0}]}, {"id": "fog2", "x": 3.4, "y": 2.9, "z": -18.6, "w": 13, "sy": 1.4, "o": 0, "tint": [0.86, 0.9, 0.94], "to": [{"t": [12.98, 13.88], "o": 0.9}, {"t": [12.98, 16.26], "y": 1.1}]}, {"id": "fog2", "x": 8.6, "y": 2.9, "z": -17.8, "w": 10, "sy": 1.3, "o": 0, "tint": [0.86, 0.9, 0.94], "to": [{"t": [12.98, 13.88], "o": 0.8}, {"t": [12.98, 16.26], "y": 1.08}]}], "words": [{"t": [4.6, 12.98], "text": "Hilltop", "p": [6.2, 1.4, -21], "num": "1,440 ft", "nt": 5.56, "dx": -330, "dy": -130}, {"t": [16.06, 19.52], "text": "The top is in the cloud", "p": [6.2, 1.36, -18], "dx": -420, "dy": -150, "kind": "no"}], "duration": 19.87}
```

### Shot 5: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.6, -9.5], "k": 1.2}]}, "cam": {"pos": [0, 9.8, 5.9], "at": [0.1, 0, -0.55], "fov": 27}, "mood": "dull", "socks": [{"p": [-1.6, 0, -0.5], "k": 1.25, "from": 330, "kt": 20}], "planes": [{"k": 2.4, "keys": [{"t": 0, "p": [0, 0.1, 1.05], "yaw": 90}, {"t": 99, "p": [0, 0.1, 1.05], "yaw": 90}]}], "flow": [{"t": [5.96, 30.075], "path": [[-3.4, 0.4, -4.8], [-1.4, 0.4, -1.6], [0.4, 0.4, 1.4], [1.8, 0.4, 3.6]], "n": 6, "sp": 3.4, "w": 8, "len": 1.5, "wob": 0.2}, {"t": [5.96, 30.075], "path": [[-1.0, 0.4, -5.0], [1.0, 0.4, -1.8], [2.8, 0.4, 1.2], [4.2, 0.4, 3.4]], "n": 6, "sp": 3.4, "w": 8, "len": 1.5, "wob": 0.2}, {"t": [5.96, 30.075], "path": [[-5.6, 0.4, -4.5], [-3.6, 0.4, -1.3], [-1.8000000000000003, 0.4, 1.7], [-0.40000000000000013, 0.4, 3.9]], "n": 6, "sp": 3.4, "w": 8, "len": 1.5, "wob": 0.2}, {"t": [5.96, 30.075], "path": [[1.0000000000000004, 0.4, -5.0], [3.0000000000000004, 0.4, -1.8], [4.800000000000001, 0.4, 1.2], [6.2, 0.4, 3.4]], "n": 6, "sp": 3.4, "w": 8, "len": 1.5, "wob": 0.2}], "marks": [{"type": "arrow", "t": [9.04, 30.075], "a": [0, 0.1, -2.1], "b": [0, 0.1, -0.1], "color": "blue", "w": 15}, {"type": "arrow", "t": [10.4, 30.075], "a": [-2.0, 0.1, 0.9], "b": [-0.62, 0.1, 0.9], "color": "hot", "w": 15}], "words": [{"t": [3.64, 17.115], "text": "Runway 36", "p": [0.1, 0, 1.7], "dx": 330, "dy": 20, "num": "north", "nt": 5.04}, {"t": [9.04, 30.075], "text": "Headwind", "p": [0, 0.1, -1.1], "dx": 170, "dy": -60, "line": false}, {"t": [12.74, 30.075], "text": "Crosswind", "p": [-2.0, 0.1, 0.9], "dx": -130, "dy": 0, "line": false, "kind": "hot"}], "cards": [{"type": "bigs", "box": [1170, 600, 700], "t": 18.215, "fs": 42, "items": [{"t": 18.215, "a": "Runway", "b": "magnetic"}, {"t": 20.375, "a": "METAR wind", "b": "true"}, {"t": 22.015, "a": "Radio wind", "b": "magnetic", "tone": "ok"}]}], "duration": 30.425}
```

