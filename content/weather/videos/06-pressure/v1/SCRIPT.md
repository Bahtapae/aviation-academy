# wx-6-v1: Why the wind blows

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: wx-6-v1
- Module 6, video 1 of 5: Why it matters
- Title: Why the wind blows
- Target length: 2:00
- Made: 1:55.310 (115.31 s), 272 words of narration as spoken (271 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: Every report, forecast, chart and place in this video is simulated for training (KXYZ, KXYW and XYZ are fictional). Formats follow the FAA Aviation Weather Handbook, FAA-H-8083-28B.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Air feels like nothing. But there are miles of it above you, and all of it has weight. That weight presses on the ground, on the airplane, and on you. We call it air pressure. At sea level it is almost 15 pounds on every square inch.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 8.2, Atmospheric Pressure (air has weight; pressure is the weight of the air above), Figure 8-1; Aviation Weather Handbook, FAA-H-8083-28B (2026), 8.2.4.1, Pressure Changes with Altitude, p. 8-4_
- Climb, and less air is left above you. So the pressure goes down, by about 1 inch of mercury for every 1,000 feet.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 8.2.4.1, Pressure Changes with Altitude, p. 8-4; Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 8, altimeter: nonstandard pressure and temperature (from a high to a low, look out below), pp. 8-4 and 8-5_
- Your altimeter is built on exactly that. It measures the pressure, and shows it to you as a height.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 8.4.1.2 and 8.4.1.2.1, Indicated Altitude; Altimeter Setting (adjust it frequently in flight to the nearest station), p. 8-11_
- The pressure is not the same everywhere. Where it is higher than all around, that is a high. Where it is lower, that is a low.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 25.2.3, Surface Analysis Chart (lines of equal pressure are isobars; highs, lows, fronts), p. 25-7_
- And air always gets pushed from the high to the low. That moving air is the wind.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 10.3.1, Pressure Gradient Force (across the isobars; the closer the isobars, the stronger), p. 10-2_
- On a weather map you see it from above. Each of these lines joins places that have the same pressure. It is called an isobar. Follow one of them with your finger, and the pressure stays the same, all the way.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 25.2.3, Surface Analysis Chart (lines of equal pressure are isobars; highs, lows, fronts), p. 25-7_
- Look here: the lines are close together. The pressure changes fast, like on a steep hill. So the push is strong, and the wind is strong.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 10.3.1, Pressure Gradient Force (across the isobars; the closer the isobars, the stronger), p. 10-2_
- And here they are far apart. The hill is almost flat, and the wind is light. So if you want to know where the wind is strong today, look for the lines that are close together.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 10.3.1, Pressure Gradient Force (across the isobars; the closer the isobars, the stronger), p. 10-2_
- So: air has weight. It gets pushed from high to low. And the closer the lines, the stronger the wind. But the wind does not go straight across. It turns. Why? That is the next video.

## Shot list

The pictures are drawn frame by frame from the site's own 3D models (no AI footage): a slice of farmland, the Cessna 172S, and clouds computed by content/weather/videos/gen/art. Cloud and mountain heights are drawn to scale; airplanes, buildings and landmarks are larger than life, and distances along the ground are squeezed where a shot shows a whole ridge, front or storm. The reports are the ones Study uses (walkaround/src/wx/data.js). A number stays hidden behind a grey bar until the voice says it.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 19.86 s | 3D from the side: the airport under a see-through column of air that reaches out of the picture; arrows press down on the ground | "Air feels like nothing. But there are miles of it above you, and all of it has weight. That weight presses on the ground, on the airplane, and on you. We call it air pressure. At sea level it is almost 15 pounds on every square inch." |
| 2 | TEACH | 19.36 s | 19.91 s | 3D from the side: the Cessna climbs beside a scale of heights; the number for the pressure falls with every thousand feet | "Climb, and less air is left above you. So the pressure goes down, by about 1 inch of mercury for every 1,000 feet." "Your altimeter is built on exactly that. It measures the pressure, and shows it to you as a height." |
| 3 | TEACH | 38.77 s | 17.38 s | 3D from the side: a tall blue dome of heavy air on the left, a small red one on the right; streams of air run over the fields from left to right | "The pressure is not the same everywhere. Where it is higher than all around, that is a high. Where it is lower, that is a low." "And air always gets pushed from the high to the low. That moving air is the wind." |
| 4 | TEACH | 55.65 s | 41.39 s | A weather map with a high, a low and the lines of equal pressure; first the place with close lines is marked, then one with wide lines; wind arrows appear | "On a weather map you see it from above. Each of these lines joins places that have the same pressure. It is called an isobar. Follow one of them with your finger, and the pressure stays the same, all the way." "Look here: the lines are close together. The pressure changes fast, like on a steep hill. So the push is strong, and the wind is strong." "And here they are far apart. The hill is almost flat, and the wind is light. So if you want to know where the wind is strong today, look for the lines that are close together." |
| 5 | LIST | 96.54 s | 17.02 s | A board with the three things to remember | "So: air has weight. It gets pushed from high to low. And the closer the lines, the stronger the wind. But the wind does not go straight across. It turns. Why? That is the next video." |
| 6 | END | 113.06 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "hill": false, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.6, -9.5], "k": 1.2}]}, "cam": {"pos": [0, 3.2, 21], "at": [0, 2.9, 0], "fov": 27}, "mood": "day", "clouds": [{"id": "cu2", "x": -7, "y": 3.6, "z": -4, "w": 3}, {"id": "cu3", "x": 7.5, "y": 3.4, "z": -4, "w": 3}], "mass": [{"pts": [[-1.7, 9], [1.7, 9], [1.7, 0], [-1.7, 0]], "top": 2, "z": [2.3, -7], "color": "#2F7FE0", "o": 0.3, "t": 3.676}], "flow": [{"t": [7.551, 19.86], "path": [[-1.1, 5.6, 1.4], [-1.1, 3.0, 1.4], [-1.1, 0.35, 1.4]], "n": 6, "sp": 2.6, "w": 13, "len": 1.2, "wob": 0.03, "color": "#2F7FE0"}, {"t": [7.551, 19.86], "path": [[0, 5.6, 1.4], [0, 3.0, 1.4], [0, 0.35, 1.4]], "n": 6, "sp": 2.6, "w": 13, "len": 1.2, "wob": 0.03, "color": "#2F7FE0"}, {"t": [7.551, 19.86], "path": [[1.1, 5.6, 1.4], [1.1, 3.0, 1.4], [1.1, 0.35, 1.4]], "n": 6, "sp": 2.6, "w": 13, "len": 1.2, "wob": 0.03, "color": "#2F7FE0"}], "words": [{"t": [3.976, 7.551], "text": "Miles of air", "p": [1.7, 4.6, 1], "dx": 300, "dy": -30, "kind": "big"}, {"t": [12.776, 19.86], "text": "Air pressure", "p": [1.7, 1.6, 1], "dx": 320, "dy": -60, "kind": "big hot"}, {"t": [15.276, 19.86], "text": "Almost 15 pounds", "p": [-1.7, 1.6, 1], "dx": -330, "dy": -60, "kind": "big"}], "duration": 20.21}
```

### Shot 2: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "hill": false, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.6, -9.5], "k": 1.2}]}, "cam": {"pos": [0, 2.3, 17], "at": [0, 2.35, 0], "fov": 27}, "mood": "day", "clouds": [{"id": "cu2", "x": 6.6, "y": 4.4, "z": -5, "w": 3}], "planes": [{"k": 2.6, "keys": [{"t": 0, "p": [-2.8, 0.25, 0.6], "yaw": 0, "pitch": 6}, {"t": 14.773, "p": [2.6, 3.0, 0.6], "yaw": 0, "pitch": 6}, {"t": 19.915, "p": [3.4, 3.05, 0.6], "yaw": 0, "pitch": 0}]}], "marks": [{"type": "ruler", "t": 0.4, "x": -5.6, "y0": 0, "y1": 4, "z": 0.8}, {"type": "level", "t": [4.495, 19.915], "y": 0, "x0": -5.6, "x1": 5.6, "z": 0.2}, {"type": "level", "t": [4.995, 19.915], "y": 1, "x0": -5.6, "x1": 5.6, "z": 0.2}, {"type": "level", "t": [5.495, 19.915], "y": 2, "x0": -5.6, "x1": 5.6, "z": 0.2}, {"type": "level", "t": [5.995, 19.915], "y": 3, "x0": -5.6, "x1": 5.6, "z": 0.2}], "words": [{"t": [6.92, 19.915], "text": "29.92 inches", "p": [5.6, 0, 0.6], "dx": 0, "dy": -34, "line": false}, {"t": [7.42, 19.915], "text": "28.92", "p": [5.6, 1, 0.6], "dx": 0, "dy": -34, "line": false}, {"t": [7.92, 19.915], "text": "27.92", "p": [5.6, 2, 0.6], "dx": 0, "dy": -34, "line": false}, {"t": [8.42, 19.915], "text": "26.92", "p": [5.6, 3, 0.6], "dx": 0, "dy": -34, "line": false}, {"t": [11.695, 19.915], "text": "Pressure in, height out", "xy": [960, 110], "kind": "big hot"}], "duration": 20.265}
```

### Shot 3: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "hill": false, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.6, -9.5], "k": 1.2}]}, "cam": {"pos": [0, 3.2, 21], "at": [0, 2.9, 0], "fov": 27}, "mood": "day", "mass": [{"pts": [[-8.3, 0.25], [-7.73, 1.59], [-7.17, 2.69], [-6.6, 3.55], [-6.03, 4.16], [-5.47, 4.53], [-4.9, 4.65], [-4.33, 4.53], [-3.77, 4.16], [-3.2, 3.55], [-2.63, 2.69], [-2.07, 1.59], [-1.5, 0.25], [-1.5000000000000004, 0], [-8.3, 0]], "top": 13, "z": [2.3, -7], "color": "#2F7FE0", "o": 0.42, "t": 3.774}, {"pts": [[1.5, 0.25], [2.07, 0.71], [2.63, 1.08], [3.2, 1.38], [3.77, 1.58], [4.33, 1.71], [4.9, 1.75], [5.47, 1.71], [6.03, 1.58], [6.6, 1.38], [7.17, 1.08], [7.73, 0.71], [8.3, 0.25], [8.3, 0], [1.5000000000000004, 0]], "top": 13, "z": [2.3, -7], "color": "#F2542D", "o": 0.42, "t": 7.249}], "flow": [{"t": [10.833, 17.375], "path": [[-3.4, 0.5, 1.8], [0, 0.45, 1.8], [3.6, 0.4, 1.8]], "n": 8, "sp": 3.6, "w": 13, "len": 1.5, "wob": 0.1, "color": "#1D6FD0"}, {"t": [10.833, 17.375], "path": [[-3.4, 1.1, 1.2], [0, 0.9900000000000001, 1.2], [3.6, 0.8800000000000001, 1.2]], "n": 8, "sp": 3.6, "w": 13, "len": 1.5, "wob": 0.1, "color": "#1D6FD0"}, {"t": [10.833, 17.375], "path": [[-3.4, 0.8, 0.3], [0, 0.7200000000000001, 0.3], [3.6, 0.6400000000000001, 0.3]], "n": 8, "sp": 3.6, "w": 13, "len": 1.5, "wob": 0.1, "color": "#1D6FD0"}], "socks": [{"p": [0.1, 0, 1.9], "k": 0.9, "from": 270, "kt": 3, "to": [{"t": [11.233, 13.133], "from": 270, "kt": 22}]}], "words": [{"t": [5.974, 17.375], "text": "High", "p": [-4.9, 4.9, 0], "dy": -30, "line": false, "kind": "big"}, {"t": [8.774, 17.375], "text": "Low", "p": [4.9, 2.1, 0], "dy": -30, "line": false, "kind": "big no"}, {"t": [14.008, 17.375], "text": "Wind", "p": [0, 1.7, 1.2], "dy": -60, "line": false, "kind": "big hot"}], "duration": 17.725}
```

### Shot 4: TEACH, demo `wxf`

```json
{"flat": "sky", "train": false, "cards": [{"type": "bigmap", "t": -1, "bare": true, "box": [110, 26, 1700], "day": "pair", "at": {"iso": 0.1, "wind": 23.851}, "mode": [[0, "pgf"]], "lit": [{"t": [4.279, 17.655], "id": "iso"}]}], "words": [{"t": [10.004, 17.655], "text": "Isobar: the same pressure", "xy": [960, 990], "kind": "big hot"}, {"t": [18.151, 27.99], "text": "Close lines: strong wind", "xy": [960, 990], "kind": "big hot"}, {"t": [28.419, 41.39], "text": "Wide lines: light wind", "xy": [960, 990], "kind": "big"}], "marks": [{"type": "ring", "t": [17.655, 27.99], "xy": [1187, 493], "r": 150}, {"type": "ring", "t": [27.99, 41.39], "xy": [280, 903], "r": 150}], "duration": 41.74}
```

### Shot 5: LIST, demo `wboard`

```json
{"title": "Why the wind blows", "items": [{"t": 1.913, "head": "Air has weight", "big": "1"}, {"t": 3.213, "head": "From high to low", "big": "2"}, {"t": 6.088, "head": "Close lines, strong wind", "big": "3"}], "cols": 3, "flat": "sky", "duration": 17.37}
```

