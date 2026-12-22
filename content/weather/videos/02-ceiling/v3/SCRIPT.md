# wx-2-v3: Which one limits you?

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: wx-2-v3
- Module 2, video 3 of 5: How it works
- Title: Which one limits you?
- Target length: 2:00
- Made: 1:58.670 (118.67 s), 247 words of narration as spoken (233 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: Every report, forecast, chart and place in this video is simulated for training (KXYZ, KXYW and XYZ are fictional). Formats follow the FAA Aviation Weather Handbook, FAA-H-8083-28B.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Here is an experiment. The visibility stays at 10 miles. Only the cloud moves. At 3,500 feet, this airport is VFR. At 2,000, marginal VFR. Below 1,000, it is IFR. Every landmark is still in sight, but look at the hill. Its top is 1,440 feet above the airport, and now it is inside the cloud.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), Section 3, flight categories (LIFR, IFR, MVFR, VFR) and the note that they are not the basic VFR weather minimums of 14 CFR 91.155, p. 3-28_
- Now swap. The cloud goes back up and stays there. This time the visibility drops. 5 miles, marginal VFR. 2 miles, and it is IFR again. The cloud never moved. You could climb, but you could not see where you are going. Same red color, different problem.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), Section 3, flight categories (LIFR, IFR, MVFR, VFR) and the note that they are not the basic VFR weather minimums of 14 CFR 91.155, p. 3-28_
- So with a real report, find both numbers, then take the worse one. Try it. This one says broken at 4,500 feet. By itself, that is VFR. But the visibility is 2 miles in mist. That is IFR. So this airport is IFR, because of the visibility.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), Section 3, flight categories (LIFR, IFR, MVFR, VFR) and the note that they are not the basic VFR weather minimums of 14 CFR 91.155, p. 3-28; Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3, METAR/SPECI Format, p. 24-7_
- Another day. 2 miles again, so the visibility says IFR. But the sky is overcast at 400 feet, and below 500 is low IFR. This time the ceiling is worse. Low IFR, because of the ceiling.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), Section 3, flight categories (LIFR, IFR, MVFR, VFR) and the note that they are not the basic VFR weather minimums of 14 CFR 91.155, p. 3-28_
- Why does it matter which one? With a low ceiling you can see far, but you are pushed down toward hills and towers. With low visibility there may be room above you, but hills and towers show up late. Know which problem you have before you go.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 18.2.1 Low Ceiling and 18.2.2 Mountain Obscuration, p. 18-12_

## Shot list

The pictures are drawn frame by frame from the site's own 3D models (no AI footage): a slice of farmland, the Cessna 172S, and clouds computed by content/weather/videos/gen/art. Cloud and mountain heights are drawn to scale; airplanes, buildings and landmarks are larger than life, and distances along the ground are squeezed where a shot shows a whole ridge, front or storm. The reports are the ones Study uses (walkaround/src/wx/data.js). A number stays hidden behind a grey bar until the voice says it.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 30.18 s | 3D from the runway: only the ceiling moves; a colored tag shows the flight category changing while all landmarks stay in sight | "Here is an experiment. The visibility stays at 10 miles. Only the cloud moves. At 3,500 feet, this airport is VFR. At 2,000, marginal VFR. Below 1,000, it is IFR. Every landmark is still in sight, but look at the hill. Its top is 1,440 feet above the airport, and now it is inside the cloud." |
| 2 | TEACH | 29.68 s | 24.02 s | 3D from the runway: the cloud stays high while the landmarks fade; the tag goes from green to blue to red | "Now swap. The cloud goes back up and stays there. This time the visibility drops. 5 miles, marginal VFR. 2 miles, and it is IFR again. The cloud never moved. You could climb, but you could not see where you are going. Same red color, different problem." |
| 3 | TEACH | 53.20 s | 24.60 s | 3D from the side: a high broken layer over a hazy field; the report below; two tags, then the worse one wins | "So with a real report, find both numbers, then take the worse one. Try it. This one says broken at 4,500 feet. By itself, that is VFR. But the visibility is 2 miles in mist. That is IFR. So this airport is IFR, because of the visibility." |
| 4 | TEACH | 77.30 s | 20.52 s | 3D from the side: a gray layer lies just above the field and the hill is gone; the report below; the worse tag wins | "Another day. 2 miles again, so the visibility says IFR. But the sky is overcast at 400 feet, and below 500 is low IFR. This time the ceiling is worse. Low IFR, because of the ceiling." |
| 5 | TEACH | 97.32 s | 19.60 s | 3D from the side, two halves of one flight: first a low lid pressing the Cessna toward the hill, then a high lid with thick air hiding what is ahead | "Why does it matter which one? With a low ceiling you can see far, but you are pushed down toward hills and towers. With low visibility there may be room above you, but hills and towers show up late. Know which problem you have before you go." |
| 6 | END | 116.42 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-2.35, -5.3], "k": 0.95}, {"id": "silo", "at": [-2.75, -10.6], "k": 1.2}, {"id": "turbines", "at": [-4.3, -26.4], "k": 1.5}, {"id": "plant", "at": [1.4, -37], "k": 1.6}]}, "cam": {"pos": [0.0, 0.42, 2.3], "at": [0, 1.02, -10], "fov": 26}, "mood": "dull", "haze": 0.006, "ceil": [{"y": 3.5, "z": [60, -120], "to": [{"t": [12.0, 13.3], "y": 2}, {"t": [15.48, 16.98], "y": 0.9}]}], "clouds": [{"id": "fog1", "x": 6.4, "y": 3.4, "z": -18.2, "w": 12, "sy": 1.5, "o": 0, "tint": [0.86, 0.9, 0.94], "to": [{"t": [12.0, 13.3], "y": 1.9, "o": 0}, {"t": [15.48, 16.98], "y": 0.8, "o": 0.95}]}, {"id": "fog2", "x": 3.4, "y": 3.45, "z": -18.6, "w": 13, "sy": 1.4, "o": 0, "tint": [0.86, 0.9, 0.94], "to": [{"t": [12.0, 13.3], "y": 1.95, "o": 0}, {"t": [15.48, 16.98], "y": 0.85, "o": 0.9}]}, {"id": "fog2", "x": 8.6, "y": 3.43, "z": -17.8, "w": 10, "sy": 1.3, "o": 0, "tint": [0.86, 0.9, 0.94], "to": [{"t": [12.0, 13.3], "y": 1.93, "o": 0}, {"t": [15.48, 16.98], "y": 0.8300000000000001, "o": 0.8}]}], "words": [{"t": [4.96, 30.18], "text": "Visibility", "xy": [330, 160], "num": "10 miles"}, {"t": [7.82, 12.3], "text": "Ceiling", "xy": [330, 240], "num": "3,500 ft", "nt": 8.1}, {"t": [12.8, 15.78], "text": "Ceiling", "xy": [330, 240], "num": "2,000 ft"}, {"t": [16.28, 30.18], "text": "Ceiling", "xy": [330, 240], "num": "below 1,000 ft", "kind": "hot"}, {"t": [21.98, 30.18], "text": "The hill is in the cloud", "p": [5.6, 1.12, -19], "dx": -560, "dy": -70, "kind": "no"}], "cards": [{"type": "cat", "t": 10.52, "box": [1320, 110, 540], "fs": 46, "label": "Flight category", "steps": [{"t": 10.52, "k": "vfr"}, {"t": 14.28, "k": "mvfr"}, {"t": 17.96, "k": "ifr"}]}], "duration": 30.53}
```

### Shot 2: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-2.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.75, -10.6], "k": 1.35}, {"id": "turbines", "at": [-4.3, -26.4], "k": 3.1}, {"id": "plant", "at": [1.4, -37], "k": 3.1}]}, "cam": {"pos": [0.0, 0.42, 2.3], "at": [0, 1.02, -10], "fov": 26}, "mood": "dull", "haze": 0.006, "hazes": [{"t": [6.74, 8.24], "to": 0.08}, {"t": [10.02, 11.42], "to": 0.21}], "ceil": [{"y": 3.5, "z": [60, -120]}], "words": [{"t": [4.44, 24.02], "text": "Ceiling", "xy": [330, 240], "num": "3,500 ft", "nt": 4.44}, {"t": [7.74, 10.52], "text": "Visibility", "xy": [330, 160], "num": "5 miles"}, {"t": [10.92, 24.02], "text": "Visibility", "xy": [330, 160], "num": "2 miles", "kind": "hot"}], "cards": [{"type": "cat", "t": 4.22, "box": [1320, 110, 540], "fs": 46, "label": "Flight category", "steps": [{"t": 4.22, "k": "vfr"}, {"t": 8.92, "k": "mvfr"}, {"t": 12.26, "k": "ifr"}]}], "duration": 24.37}
```

### Shot 3: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.6, -9.5], "k": 1.2}, {"id": "turbines", "at": [-5, -22], "k": 1.4}, {"id": "plant", "at": [1.9, -34], "k": 1.7}]}, "cam": {"pos": [0, 1.7, 17], "at": [0, 1.95, 0], "fov": 27}, "mood": "dull", "haze": 0.02, "hazes": [{"t": [14.3, 16.8], "to": 0.1}], "clouds": [{"id": "deck2", "x": -2.7, "y": 4.5, "w": 7.4, "rows": [0, -2.4], "sh": true}, {"id": "deck3", "x": 4.9, "y": 4.5, "w": 5, "rows": [0.3, -2.8], "sh": true}], "socks": [{"p": [-0.75, 0, 1.4], "k": 0.5, "from": 150, "kt": 5}], "planes": [{"k": 1.15, "keys": [{"t": 0, "p": [0.02, 0.075, 1.1], "yaw": 90}, {"t": 400, "p": [0.02, 0.075, 1.1], "yaw": 90}], "prop": false}], "marks": [{"type": "level", "t": [8.26, 14.3], "y": 4.5, "x0": -5.7, "x1": 6.6, "z": 0.2}], "words": [{"t": [8.26, 24.6], "text": "Ceiling", "p": [-4.4, 4.5, 0.2], "num": "4,500 ft", "dx": 0, "dy": 80, "line": false, "nt": 9.14}, {"t": [16.4, 24.6], "text": "Visibility", "p": [-4.4, 3.0, 0.2], "num": "2 miles", "dx": 0, "dy": 60, "line": false}], "cards": [{"type": "cat", "t": [12.78, 24.6], "box": [560, 170, 330], "fs": 38, "label": "Ceiling says", "steps": [{"t": 12.78, "k": "vfr"}]}, {"type": "cat", "t": [17.88, 24.6], "box": [560, 385, 330], "fs": 38, "label": "Visibility says", "steps": [{"t": 17.88, "k": "ifr"}]}, {"type": "cat", "t": [19.74, 24.6], "box": [1180, 255, 590], "fs": 50, "label": "The worse one wins", "steps": [{"t": 19.74, "k": "ifr", "why": "visibility"}]}, {"type": "metar", "t": 0.1, "box": [30, 802, 1860], "fs": 46, "rep": [["type", "METAR"], ["stn", "KXYZ"], ["time", "142253Z"], ["wind", "15005KT"], ["vis", "2SM"], ["wx", "BR"], ["sky1", "BKN045"], ["temp", "10/09"], ["alt", "A2997"]], "say": [{"t": -1, "k": ["type", "stn"]}, {"t": 8.26, "k": ["sky1"], "head": "Broken"}, {"t": 9.14, "k": ["sky1"], "head": "Broken at 4,500 feet"}, {"t": 16.4, "k": ["vis", "wx"], "head": "2 miles, in mist"}, {"t": 21.88, "k": ["vis"], "head": "The visibility is the limit", "tone": "no"}]}], "duration": 24.95}
```

### Shot 4: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.6, -9.5], "k": 1.2}]}, "cam": {"pos": [0, 1.0, 14], "at": [0, 1.02, 0], "fov": 24}, "mood": "dull", "haze": 0.07, "ceil": [{"y": 0.4, "z": [0.6, -120], "front": true}], "clouds": [{"id": "deck1", "x": 0, "y": 0.4, "z": 0.7, "w": 30, "tile": 2, "tint": [0.93, 0.95, 0.97]}], "planes": [{"k": 1.15, "keys": [{"t": 0, "p": [0.02, 0.075, 1.1], "yaw": 90}, {"t": 400, "p": [0.02, 0.075, 1.1], "yaw": 90}], "prop": false}], "socks": [{"p": [-0.75, 0, 1.4], "k": 0.3, "from": 80, "kt": 9}], "cards": [{"type": "cat", "t": [4.28, 20.52], "box": [150, 90, 330], "fs": 38, "label": "Visibility says", "steps": [{"t": 4.28, "k": "ifr"}]}, {"type": "cat", "t": [10.44, 20.52], "box": [560, 90, 330], "fs": 38, "label": "Ceiling says", "steps": [{"t": 12.04, "k": "lifr"}]}, {"type": "cat", "t": [16.34, 20.52], "box": [1190, 80, 590], "fs": 50, "label": "The worse one wins", "steps": [{"t": 16.34, "k": "lifr", "why": "ceiling"}]}, {"type": "metar", "t": 0.1, "box": [30, 802, 1860], "fs": 46, "rep": [["type", "SPECI"], ["stn", "KXYZ"], ["time", "021631Z"], ["wind", "08010KT"], ["vis", "2SM"], ["wx", "BR"], ["sky1", "OVC004"], ["temp", "09/08"], ["alt", "A3010"]], "say": [{"t": -1, "k": ["type", "stn"]}, {"t": 2.42, "k": ["vis", "wx"], "head": "2 miles, in mist"}, {"t": 7.56, "k": ["sky1"], "head": "Overcast"}, {"t": 8.68, "k": ["sky1"], "head": "Overcast at 400 feet"}, {"t": 13.64, "k": ["sky1"], "head": "The ceiling is the limit", "tone": "no"}]}], "duration": 20.87}
```

### Shot 5: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.6, -9.5], "k": 1.2}]}, "cam": {"pos": [1.2, 0.8, 12], "at": [1.2, 0.98, 0], "fov": 25}, "mood": "dull", "haze": 0.02, "hazes": [{"t": [9.22, 11.06], "to": 0.16}], "ceil": [{"y": 0.85, "z": [0.6, -120], "front": true, "to": [{"t": [8.92, 11.06], "y": 2.6}]}], "clouds": [{"id": "deck1", "x": 0, "y": 0.85, "z": 0.7, "w": 30, "tile": 2, "tint": [0.93, 0.95, 0.97], "to": [{"t": [8.92, 11.06], "y": 2.6}]}], "planes": [{"k": 1.7, "keys": [{"t": 0, "p": [-3.4, 0.45, 1.4]}, {"t": 9.22, "p": [-0.6, 0.45, 1.4]}, {"t": 19.6, "p": [1.7, 0.95, 1.4]}]}], "words": [{"t": [3.08, 9.22], "text": "Low ceiling: pushed down", "xy": [960, 200], "kind": "big"}, {"t": [9.22, 19.6], "text": "Low visibility: seen too late", "xy": [960, 200], "kind": "big"}], "duration": 19.95}
```

