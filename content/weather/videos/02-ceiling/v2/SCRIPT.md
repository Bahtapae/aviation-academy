# wx-2-v2: Ceiling, visibility, mist and fog

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: wx-2-v2
- Module 2, video 2 of 5: Key terms
- Title: Ceiling, visibility, mist and fog
- Target length: 2:00
- Made: 1:59.267 (119.267 s), 247 words of narration as spoken (233 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.9 dBTP

## VERIFY

- VERIFY: Every report, forecast, chart and place in this video is simulated for training (KXYZ, KXYW and XYZ are fictional). Formats follow the FAA Aviation Weather Handbook, FAA-H-8083-28B.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Start with the ceiling: the lowest layer that is broken or overcast. Here, cloud is scattered at 1,200 feet, and broken at 2,500. So the ceiling is 2,500 feet, even with cloud below it.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.9, Table 24-4 (sky cover) and the ceiling definition; CLR at automated stations, p. 24-16_
- In thick fog there is no layer to see. So the report says how far you can see straight up. That is vertical visibility, V V, and it counts as a ceiling too.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.9, Table 24-4 (sky cover) and the ceiling definition; CLR at automated stations, p. 24-16_
- Visibility is how far you can see and recognize things along the ground, in statute miles. In this report it is 8 miles. So the power plant, 7 miles away, is still in sight.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.6, Visibility Group (prevailing visibility, statute miles), p. 24-11_
- Weather websites color each airport by its flight category. VFR, green: ceiling above 3,000 feet, and visibility above 5 miles. Marginal VFR, blue: 1,000 to 3,000 feet, or 3 to 5 miles. IFR, red: below 1,000 feet, or below 3 miles. Low IFR, purple: below 500 feet, or below 1 mile.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), Section 3, flight categories (LIFR, IFR, MVFR, VFR) and the note that they are not the basic VFR weather minimums of 14 CFR 91.155, p. 3-28_
- The worse of the two picks the color. And the colors are only there to warn you. They are not the legal limits.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), Section 3, flight categories (LIFR, IFR, MVFR, VFR) and the note that they are not the basic VFR weather minimums of 14 CFR 91.155, p. 3-28_
- Mist, B R, is a thin gray veil. Fog, F G, is thicker: you cannot even see five eighths of a mile. And its base is on the ground.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 18.1.2, Mist (visibility below 7 SM but at least 5/8 SM), p. 18-9; Aviation Weather Handbook, FAA-H-8083-28B (2026), 18.1.1, Fog (visibility below 5/8 SM, base at the surface; seldom forms with a spread above 2 °C), p. 18-2_
- And watch the spread: the gap between temperature and dewpoint. Fog seldom forms when the gap is more than 2 degrees Celsius. When the gap closes, look for fog.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 18.1.1, Fog (visibility below 5/8 SM, base at the surface; seldom forms with a spread above 2 °C), p. 18-2_

## Shot list

The pictures are drawn frame by frame from the site's own 3D models (no AI footage): a slice of farmland, the Cessna 172S, and clouds computed by content/weather/videos/gen/art. Cloud and mountain heights are drawn to scale; airplanes, buildings and landmarks are larger than life, and distances along the ground are squeezed where a shot shows a whole ridge, front or storm. The reports are the ones Study uses (walkaround/src/wx/data.js). A number stays hidden behind a grey bar until the voice says it.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 20.32 s | 3D from the side: scattered puffs low, a broken layer above; the ceiling line is drawn on the broken layer; the report below | "Start with the ceiling: the lowest layer that is broken or overcast. Here, cloud is scattered at 1,200 feet, and broken at 2,500. So the ceiling is 2,500 feet, even with cloud below it." |
| 2 | TEACH | 19.82 s | 14.86 s | 3D: the valley airport full of fog, with an arrow going straight up from the runway and stopping inside the fog | "In thick fog there is no layer to see. So the report says how far you can see straight up. That is vertical visibility, V V, and it counts as a ceiling too." |
| 3 | TEACH | 34.18 s | 17.10 s | 3D from the runway: the far power plant is still in sight; the report below with the visibility lit | "Visibility is how far you can see and recognize things along the ground, in statute miles. In this report it is 8 miles. So the power plant, 7 miles away, is still in sight." |
| 4 | TEACH | 50.78 s | 38.88 s | 3D from the side: the cloud layer steps down as each category is named, beside a table in the four colors | "Weather websites color each airport by its flight category. VFR, green: ceiling above 3,000 feet, and visibility above 5 miles. Marginal VFR, blue: 1,000 to 3,000 feet, or 3 to 5 miles. IFR, red: below 1,000 feet, or below 3 miles. Low IFR, purple: below 500 feet, or below 1 mile." "The worse of the two picks the color. And the colors are only there to warn you. They are not the legal limits." |
| 5 | TEACH | 89.16 s | 13.48 s | 3D from the runway: first a gray veil with the near farm still in sight, then fog in which even the control tower fades | "Mist, B R, is a thin gray veil. Fog, F G, is thicker: you cannot even see five eighths of a mile. And its base is on the ground." |
| 6 | TEACH | 102.14 s | 15.38 s | 3D: the valley at dusk; two thermometers move together, and as the gap closes the fog appears | "And watch the spread: the gap between temperature and dewpoint. Fog seldom forms when the gap is more than 2 degrees Celsius. When the gap closes, look for fog." |
| 7 | END | 117.02 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.6, -9.5], "k": 1.2}]}, "cam": {"pos": [0, 1.7, 17], "at": [0, 1.95, 0], "fov": 27}, "mood": "day", "clouds": [{"id": "deck2", "x": -2.7, "y": 2.5, "w": 7.4, "rows": [0, -2.4], "sh": true}, {"id": "deck3", "x": 4.9, "y": 2.5, "w": 5, "rows": [0.3, -2.8], "sh": true}, {"id": "cu2", "x": -4.4, "y": 1.2, "z": -0.4, "w": 2.7, "sh": true, "sy": 0.85}, {"id": "cu4", "x": 0.4, "y": 1.2, "z": -1.4, "w": 3.0, "sh": true, "sy": 0.85}, {"id": "cu3", "x": 5.0, "y": 1.2, "z": 0.1, "w": 2.3, "sh": true, "sy": 0.85}], "socks": [{"p": [-0.75, 0, 1.4], "k": 0.5, "from": 160, "kt": 6}], "planes": [{"k": 2.2, "keys": [{"t": 0, "p": [-6.6, 1.9, 1.2]}, {"t": 16, "p": [4.6, 2.05, 1.2]}]}], "marks": [{"type": "level", "t": [13.68, 20.32], "y": 2.5, "x0": -5.7, "x1": 6.6, "z": 0.2}], "words": [{"t": [7.88, 20.32], "text": "Scattered", "p": [-4.4, 1.2, 0], "num": "1,200 ft", "nt": 8.56, "dy": 48, "line": false}, {"t": [11.2, 13.68], "text": "Broken", "p": [4.4, 2.5, 0.2], "num": "2,500 ft", "nt": 11.94, "dy": -120, "line": false}, {"t": [13.68, 20.32], "text": "Ceiling", "p": [4.4, 2.5, 0.2], "num": "2,500 ft", "dy": -120, "line": false, "kind": "hot"}], "cards": [{"type": "metar", "t": 0.1, "box": [30, 802, 1860], "fs": 46, "rep": [["type", "METAR"], ["stn", "KXYZ"], ["time", "141753Z"], ["wind", "16006KT"], ["vis", "8SM"], ["sky1", "SCT012"], ["sky2", "BKN025"], ["temp", "12/09"], ["alt", "A3002"]], "say": [{"t": -1, "k": ["type", "stn"]}, {"t": 7.88, "k": ["sky1"], "head": "Scattered"}, {"t": 8.56, "k": ["sky1"], "head": "Scattered at 1,200 feet", "body": "not a ceiling"}, {"t": 11.2, "k": ["sky2"], "head": "Broken"}, {"t": 11.94, "k": ["sky2"], "head": "Broken at 2,500 feet"}, {"t": 13.68, "k": ["sky2"], "head": "Broken at 2,500 feet", "body": "this is the ceiling", "tone": "ok"}]}], "duration": 20.67}
```

### Shot 2: TEACH, demo `wxf`

```json
{"land": {"kind": "valley", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}]}, "cam": {"pos": [0, 0.95, 11], "at": [0, 0.62, 0], "fov": 22}, "mood": "fog", "clouds": [{"id": "fog1", "x": 0, "y": -0.05, "w": 14, "rows": [-1.9, -3.4, -5.5], "o": 0.9, "tint": [0.95, 0.98, 1.02]}, {"id": "fog2", "x": 0, "y": 0.1, "z": 0.2, "w": 14, "sy": 1.1, "o": 0.55}], "planes": [{"k": 1.15, "keys": [{"t": 0, "p": [0.02, 0.075, 1.1], "yaw": 90}, {"t": 400, "p": [0.02, 0.075, 1.1], "yaw": 90}], "prop": false}], "socks": [{"p": [-1.1, 0, 1.2], "k": 0.42, "from": 320, "kt": 0}], "marks": [{"type": "dim", "t": [6.98, 14.86], "a": [0.75, 0.04, 1.2], "b": [0.75, 0.72, 1.2], "color": "hot", "one": true, "w": 16}], "words": [{"t": [8.6, 14.86], "text": "Vertical visibility: VV", "p": [0.75, 0.8, 1.2], "dx": 0, "dy": -90, "line": false, "kind": "big"}], "duration": 15.21}
```

### Shot 3: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-2.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.75, -10.6], "k": 1.35}, {"id": "turbines", "at": [-4.3, -26.4], "k": 3.1}, {"id": "plant", "at": [1.4, -37], "k": 3.1}]}, "cam": {"pos": [0.0, 0.42, 2.3], "at": [0, 0.66, -10], "fov": 26}, "mood": "day", "haze": 0.018, "clouds": [{"id": "cu2", "x": -7, "y": 5.2, "z": -30, "w": 7}, {"id": "cu4", "x": 6, "y": 5.6, "z": -34, "w": 9}], "words": [{"t": [11.5, 17.1], "text": "Power plant", "p": [1.4, 2.6, -37], "num": "7 miles away", "nt": 12.9, "dx": 210, "dy": -120}], "cards": [{"type": "metar", "t": 0.1, "box": [30, 802, 1860], "fs": 46, "rep": [["type", "METAR"], ["stn", "KXYZ"], ["time", "141753Z"], ["wind", "16006KT"], ["vis", "8SM"], ["sky1", "SCT012"], ["sky2", "BKN025"], ["temp", "12/09"], ["alt", "A3002"]], "say": [{"t": -1, "k": ["type", "stn", "sky1", "sky2"]}, {"t": 1.52, "k": ["vis"], "head": "Visibility", "body": "statute miles"}, {"t": 10.52, "k": ["vis"], "head": "8 statute miles"}]}], "duration": 17.45}
```

### Shot 4: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": []}, "cam": {"pos": [2.9, 1.3, 15], "at": [2.9, 1.75, 0], "fov": 26}, "mood": "dull", "ceil": [{"y": 3.5, "z": [0.6, -120], "to": [{"t": [13.26, 16.18], "y": 2.0}, {"t": [20.6, 22.3], "y": 0.75}, {"t": [25.24, 27.28], "y": 0.4}], "front": true}], "clouds": [{"id": "deck1", "x": 0, "y": 3.5, "z": 0.7, "w": 30, "tile": 2, "tint": [0.93, 0.95, 0.97], "to": [{"t": [13.26, 16.18], "y": 2.0}, {"t": [20.6, 22.3], "y": 0.75}, {"t": [25.24, 27.28], "y": 0.4}]}], "hazes": [{"t": [25.24, 26.88], "to": 0.05}], "haze": 0.02, "planes": [{"k": 1.15, "keys": [{"t": 0, "p": [0.02, 0.075, 1.1], "yaw": 90}, {"t": 400, "p": [0.02, 0.075, 1.1], "yaw": 90}], "prop": false}], "cards": [{"type": "cats", "t": 5.1, "box": [810, 130, 1080], "fs": 35.5, "show": [{"t": 5.4, "k": "vfr"}, {"t": 8.18, "k": "vfr.c"}, {"t": 11.54, "k": "vfr.v"}, {"t": 13.26, "k": "mvfr"}, {"t": 15.78, "k": "mvfr.c"}, {"t": 18.8, "k": "mvfr.v"}, {"t": 20.6, "k": "ifr"}, {"t": 21.9, "k": "ifr.c"}, {"t": 23.86, "k": "ifr.v"}, {"t": 25.24, "k": "lifr"}, {"t": 26.88, "k": "lifr.c"}, {"t": 28.52, "k": "lifr.v"}]}], "words": [{"t": [30.155, 32.455], "text": "The worse one decides", "xy": [1345, 880], "kind": "big hot"}, {"t": [35.295, 38.875], "text": "A warning, not the legal limit", "xy": [1345, 880], "kind": "big"}], "duration": 39.225}
```

### Shot 5: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-2.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.75, -10.6], "k": 1.35}, {"id": "turbines", "at": [-4.3, -26.4], "k": 3.1}, {"id": "plant", "at": [1.4, -37], "k": 3.1}]}, "cam": {"pos": [0.0, 0.42, 2.3], "at": [0, 1.02, -10], "fov": 26}, "mood": "dull", "moods": [{"t": [4.2, 6.34], "to": "fog"}], "haze": 0.03, "hazes": [{"t": [0.2, 2.84], "to": 0.1}, {"t": [4.2, 6.44], "to": 0.55}], "ceil": [{"y": 3, "z": [60, -120], "to": [{"t": [4.2, 6.24], "o": 0}]}], "words": [{"t": [1.52, 4.2], "text": "BR: mist", "xy": [960, 200], "kind": "big"}, {"t": [4.2, 13.48], "text": "FG: fog", "xy": [960, 200], "kind": "big", "num": "less than 5/8 mile", "nt": 8.1}], "duration": 13.83}
```

### Shot 6: TEACH, demo `wxf`

```json
{"land": {"kind": "valley", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}]}, "cam": {"pos": [1.9, 1.5, 15], "at": [2.6, 1.6, 0], "fov": 27}, "mood": "dusk", "moods": [{"t": [10.14, 13.18], "to": "dawn"}], "clouds": [{"id": "fog1", "x": 0, "y": -0.05, "w": 14, "rows": [2.36, 1.6, 0.6, -0.8, -2.6, -5], "o": 0, "tint": [0.95, 0.98, 1.02], "to": [{"t": [11.14, 13.58], "o": 0.9}]}], "cards": [{"type": "thermo", "t": 2.86, "box": [1290, 150, 520], "fs": 34, "range": [-2, 22], "h": 460, "temp": [[5.64, 16], [9.24, 11], [11.14, 11], [12.78, 8]], "dew": [[0, 8]], "gap": 2.86}], "words": [{"t": [9.24, 12.78], "text": "Spread", "xy": [1550, 110], "num": "2 °C or less", "nt": 9.24, "kind": ""}], "duration": 15.73}
```

