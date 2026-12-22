# wx-2-v1: How high, and how far

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: wx-2-v1
- Module 2, video 1 of 5: Why it matters
- Title: How high, and how far
- Target length: 2:00
- Made: 1:57.600 (117.6 s), 250 words of narration as spoken (246 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: Every report, forecast, chart and place in this video is simulated for training (KXYZ, KXYW and XYZ are fictional). Formats follow the FAA Aviation Weather Handbook, FAA-H-8083-28B.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Two things decide whether you can fly by looking outside. How high the cloud is. And how far you can see. They are not the same thing, and either one can stop you.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.9, Table 24-4 (sky cover) and the ceiling definition; CLR at automated stations, p. 24-16; Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.6, Visibility Group (prevailing visibility, statute miles), p. 24-11_
- Watch the first one. Today you can see for 10 miles, all the way out to the power plant. Now the cloud comes down. 2,000 feet. 1,000. 800. You can still see just as far. But the top of the hill is gone.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 18.2.1 Low Ceiling and 18.2.2 Mountain Obscuration, p. 18-12_
- You are squeezed between the cloud and the ground. A low ceiling takes away your height. The usual cause is stratus, a flat gray layer. Over land it is lowest at night and early in the morning, and it often lifts by late morning.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 18.2.1 Low Ceiling and 18.2.2 Mountain Obscuration, p. 18-12_
- Now the other one. The cloud stays high. But the air turns thick. The power plant goes first. Then the wind turbines. Then the farm. Low visibility takes away your distance.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.6, Visibility Group (prevailing visibility, statute miles), p. 24-11_
- At an airport with controlled airspace down to the ground, the rules set a limit on both. Without a special clearance, no VFR flight beneath a ceiling below 1,000 feet. And no VFR takeoff or landing unless the visibility at the airport is at least 3 miles.  
  _Source: 14 CFR 91.155(c) and (d), Basic VFR weather minimums: ceiling of 1,000 ft and ground visibility of 3 SM within surface areas of controlled airspace (eCFR, current Dec 2026)_
- And fog takes away both at once. Fog is a cloud that sits on the ground. An airport can be clear at bedtime, and closed at dawn.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 18.1.1, Fog (visibility below 5/8 SM, base at the surface; seldom forms with a spread above 2 °C), p. 18-2_
- In this module: the key words, how to tell which limit you have, how fog forms, and the mistakes to avoid.

## Shot list

The pictures are drawn frame by frame from the site's own 3D models (no AI footage): a slice of farmland, the Cessna 172S, and clouds computed by content/weather/videos/gen/art. Cloud and mountain heights are drawn to scale; airplanes, buildings and landmarks are larger than life, and distances along the ground are squeezed where a shot shows a whole ridge, front or storm. The reports are the ones Study uses (walkaround/src/wx/data.js). A number stays hidden behind a grey bar until the voice says it.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 14.72 s | 3D from the side: the Cessna flies under a flat gray layer; one arrow measures up to the cloud, another measures out to the far landmarks | "Two things decide whether you can fly by looking outside. How high the cloud is. And how far you can see. They are not the same thing, and either one can stop you." |
| 2 | TEACH | 14.22 s | 20.50 s | 3D from the runway: far landmarks all in sight; the gray layer comes down step by step until the hilltop disappears in it | "Watch the first one. Today you can see for 10 miles, all the way out to the power plant. Now the cloud comes down. 2,000 feet. 1,000. 800. You can still see just as far. But the top of the hill is gone." |
| 3 | TEACH | 34.22 s | 20.02 s | 3D from the side: a cloud layer lies low over the fields with the hill sticking up into it; the Cessna is caught in the thin gap below | "You are squeezed between the cloud and the ground. A low ceiling takes away your height. The usual cause is stratus, a flat gray layer. Over land it is lowest at night and early in the morning, and it often lifts by late morning." |
| 4 | TEACH | 53.74 s | 16.78 s | 3D from the runway: the cloud stays high while the air thickens and the landmarks disappear, farthest first | "Now the other one. The cloud stays high. But the air turns thick. The power plant goes first. Then the wind turbines. Then the farm. Low visibility takes away your distance." |
| 5 | TEACH | 70.02 s | 23.90 s | 3D from the side: the cloud just at the limit line, 1,000 feet up, with the airport below; the visibility limit is drawn along the ground | "At an airport with controlled airspace down to the ground, the rules set a limit on both. Without a special clearance, no VFR flight beneath a ceiling below 1,000 feet. And no VFR takeoff or landing unless the visibility at the airport is at least 3 miles." |
| 6 | SCENE | 93.42 s | 12.50 s | 3D: night over a valley with the airport in clear air; by dawn the valley is full of fog and the airport is gone | "And fog takes away both at once. Fog is a cloud that sits on the ground. An airport can be clear at bedtime, and closed at dawn." |
| 7 | LIST | 105.42 s | 10.42 s | A board of the four videos that follow | "In this module: the key words, how to tell which limit you have, how fog forms, and the mistakes to avoid." |
| 8 | END | 115.34 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.6, -9.5], "k": 1.2}, {"id": "turbines", "at": [-5, -22], "k": 1.4}, {"id": "plant", "at": [1.9, -34], "k": 1.7}]}, "cam": {"pos": [0, 1.8, 17], "at": [0, 2.75, 0], "fov": 27}, "mood": "dull", "ceil": [{"y": 3, "z": [0.6, -120]}], "clouds": [{"id": "deck1", "x": 0, "y": 3, "z": 0.7, "w": 30, "tile": 2, "tint": [0.93, 0.95, 0.97]}], "socks": [{"p": [-0.75, 0, 1.4], "k": 0.5, "from": 320, "kt": 6}], "planes": [{"k": 2.6, "keys": [{"t": 0, "p": [-6.4, 1.3, 1.2]}, {"t": 18, "p": [1.2, 1.55, 1.2]}]}], "marks": [{"type": "dim", "t": [5.62, 14.72], "a": [3.9, 0, 1.0], "b": [3.9, 3, 1.0]}, {"type": "dim", "t": [7.42, 14.72], "a": [-5.6, 0.12, 1.6], "b": [5.0, 0.12, 1.6], "color": "blue"}], "words": [{"t": [5.62, 14.72], "text": "How high?", "p": [3.9, 2.2, 1.0], "dx": 190, "dy": 0, "line": false, "kind": "big"}, {"t": [7.42, 14.72], "text": "How far?", "p": [-1.0, 0.12, 1.6], "dy": -70, "line": false, "kind": "big"}], "duration": 15.07}
```

### Shot 2: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-2.35, -5.3], "k": 0.95}, {"id": "silo", "at": [-2.75, -10.6], "k": 1.2}, {"id": "turbines", "at": [-4.3, -26.4], "k": 1.5}, {"id": "plant", "at": [1.4, -37], "k": 1.6}]}, "cam": {"pos": [0.0, 0.42, 2.3], "at": [0, 1.02, -10], "fov": 26}, "mood": "dull", "haze": 0.006, "ceil": [{"y": 3, "z": [60, -120], "to": [{"t": [7.76, 10.74], "y": 2}, {"t": [11.14, 12.44], "y": 1}, {"t": [12.84, 13.66], "y": 0.8}]}], "clouds": [{"id": "fog1", "x": 6.4, "y": 2.9, "z": -18.2, "w": 12, "sy": 1.5, "o": 0, "tint": [0.86, 0.9, 0.94], "to": [{"t": [7.76, 10.74], "y": 1.9, "o": 0}, {"t": [11.14, 12.44], "y": 0.9, "o": 0.95}, {"t": [12.84, 13.66], "y": 0.7000000000000001, "o": 0.95}]}, {"id": "fog2", "x": 3.4, "y": 2.95, "z": -18.6, "w": 13, "sy": 1.4, "o": 0, "tint": [0.86, 0.9, 0.94], "to": [{"t": [7.76, 10.74], "y": 1.95, "o": 0}, {"t": [11.14, 12.44], "y": 0.95, "o": 0.9}, {"t": [12.84, 13.66], "y": 0.75, "o": 0.9}]}, {"id": "fog2", "x": 8.6, "y": 2.93, "z": -17.8, "w": 10, "sy": 1.3, "o": 0, "tint": [0.86, 0.9, 0.94], "to": [{"t": [7.76, 10.74], "y": 1.93, "o": 0}, {"t": [11.14, 12.44], "y": 0.9299999999999999, "o": 0.8}, {"t": [12.84, 13.66], "y": 0.73, "o": 0.8}]}], "words": [{"t": [5.32, 16.8], "text": "Power plant", "p": [1.4, 1.1, -37], "num": "10 miles of visibility", "nt": 5.32, "dx": -60, "dy": -170}, {"t": [10.24, 11.94], "text": "Ceiling", "xy": [1560, 200], "num": "2,000 ft", "kind": "big"}, {"t": [11.94, 13.16], "text": "Ceiling", "xy": [1560, 200], "num": "1,000 ft", "kind": "big"}, {"t": [13.16, 20.5], "text": "Ceiling", "xy": [1560, 200], "num": "800 ft", "kind": "big"}, {"t": [16.8, 20.5], "text": "Hilltop: in the cloud", "p": [6.3, 1.2, -19], "dx": -300, "dy": -190, "kind": "no"}], "duration": 20.85}
```

### Shot 3: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.6, -9.5], "k": 1.2}]}, "cam": {"pos": [0, 0.62, 11], "at": [0, 0.86, 0], "fov": 24}, "mood": "dull", "ceil": [{"y": 0.8, "z": [0.6, -120], "front": true}], "clouds": [{"id": "deck1", "x": 0, "y": 0.8, "z": 0.7, "w": 30, "tile": 2, "tint": [0.93, 0.95, 0.97]}, {"id": "fog1", "x": 6.4, "y": 0.7000000000000001, "z": -18.2, "w": 12, "sy": 1.5, "o": 0.95, "tint": [0.86, 0.9, 0.94], "to": []}, {"id": "fog2", "x": 3.4, "y": 0.75, "z": -18.6, "w": 13, "sy": 1.4, "o": 0.9, "tint": [0.86, 0.9, 0.94], "to": []}, {"id": "fog2", "x": 8.6, "y": 0.73, "z": -17.8, "w": 10, "sy": 1.3, "o": 0.8, "tint": [0.86, 0.9, 0.94], "to": []}], "planes": [{"k": 1.5, "keys": [{"t": 0, "p": [-3.2, 0.42, 1.3]}, {"t": 18, "p": [1.1, 0.42, 1.3]}]}], "marks": [{"type": "dim", "t": [2.64, 20.02], "a": [2.0, 0.02, 1.3], "b": [2.0, 0.78, 1.3], "color": "no"}], "words": [{"t": [5.7, 7.38], "text": "Low ceiling: no height", "xy": [960, 150], "kind": "big hot"}, {"t": [9.14, 20.02], "text": "Stratus: a flat gray layer", "xy": [960, 150], "kind": "big"}], "duration": 20.37}
```

### Shot 4: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-2.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.75, -10.6], "k": 1.35}, {"id": "turbines", "at": [-4.3, -26.4], "k": 3.1}, {"id": "plant", "at": [1.4, -37], "k": 3.1}]}, "cam": {"pos": [0.0, 0.42, 2.3], "at": [0, 1.02, -10], "fov": 26}, "mood": "dull", "haze": 0.006, "hazes": [{"t": [4.38, 6.84], "to": 0.085}, {"t": [8.24, 10.0], "to": 0.16}, {"t": [10.14, 11.78], "to": 0.42}], "ceil": [{"y": 3, "z": [60, -120]}], "words": [{"t": [6.24, 10.44], "text": "Power plant", "p": [1.4, 1.9, -37], "dx": 130, "dy": -150, "kind": "no"}, {"t": [9.1, 11.62], "text": "Wind turbines", "p": [-4.3, 2.3, -26.4], "dx": -40, "dy": -160, "kind": "no"}, {"t": [11.08, 11.62], "text": "Farm", "p": [-2.75, 0.4, -10.6], "dx": -90, "dy": 150, "kind": "no"}, {"t": [13.5, 16.78], "text": "Low visibility: no distance", "xy": [960, 200], "kind": "big hot"}], "duration": 17.13}
```

### Shot 5: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.6, -9.5], "k": 1.2}]}, "cam": {"pos": [0, 0.95, 11.5], "at": [0, 0.98, 0], "fov": 24}, "mood": "dull", "ceil": [{"y": 1.55, "z": [0.6, -120]}], "clouds": [{"id": "deck1", "x": 0, "y": 1.55, "z": 0.7, "w": 30, "tile": 2, "tint": [0.93, 0.95, 0.97]}], "planes": [{"k": 1.15, "keys": [{"t": 0, "p": [0.02, 0.075, 1.1], "yaw": 90}, {"t": 400, "p": [0.02, 0.075, 1.1], "yaw": 90}], "prop": false}], "socks": [{"p": [-0.75, 0, 1.4], "k": 0.34, "from": 320, "kt": 14}], "marks": [{"type": "level", "t": [13.02, 23.9], "y": 1, "x0": -4.1, "x1": 4.1, "z": 1}, {"type": "dim", "t": [13.02, 23.9], "a": [-3.2, 0, 1], "b": [-3.2, 1, 1]}, {"type": "dim", "t": [21.46, 23.9], "a": [-2.4, 0.1, 1.7], "b": [3.6, 0.1, 1.7], "color": "blue"}], "words": [{"t": [13.02, 23.9], "text": "Ceiling at least", "p": [-3.2, 0.62, 1], "num": "1,000 ft", "dx": 250, "dy": 0, "line": false}, {"t": [21.46, 23.9], "text": "Visibility at least", "p": [1.9, 0.1, 1.7], "num": "3 miles", "dy": -52, "line": false}], "duration": 24.25}
```

### Shot 6: SCENE, demo `wxf`

```json
{"land": {"kind": "valley", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}]}, "cam": {"pos": [0.6, 1.5, 15], "at": [0.6, 1.2, 0], "fov": 26}, "mood": "night", "moods": [{"t": [5.84, 10.14], "to": "dawn"}], "clouds": [{"id": "fog1", "x": 0, "y": -0.05, "w": 14, "rows": [2.36, 1.6, 0.6, -0.8, -2.6, -5], "o": 0, "tint": [0.95, 0.98, 1.02], "to": [{"t": [6.44, 10.54], "o": 0.9}]}], "push": {"from": 1, "to": 1.06, "x": 45, "y": 62}, "words": [{"t": [10.1, 12.5], "text": "The airport is in there", "p": [0.0, 0.15, 1.0], "dx": 260, "dy": -250, "kind": "big"}], "duration": 12.85}
```

### Shot 7: LIST, demo `wboard`

```json
{"title": "In this module", "items": [{"t": 2.74, "head": "The key words", "big": "1"}, {"t": 3.94, "head": "Which limit do you have?", "big": "2"}, {"t": 5.86, "head": "How fog forms", "big": "3"}, {"t": 7.66, "head": "The mistakes", "big": "4"}], "cols": 2, "flat": "sky", "duration": 10.77}
```

