# nv-15-v2: First turn, then calculate

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: nv-15-v2
- Module 15, video 2 of 5: Key steps
- Title: First turn, then calculate
- Target length: 2:00
- Made: 1:58.445 (118.445 s), 239 words of narration as spoken (234 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The region, its airports, towns, frequencies, VOR and chart in these videos are fictional (Section 9's own). Never use them for a real flight: use a current FAA chart, Chart Supplement and NOTAMs.
- VERIFY: Cruise speed and fuel flow in the examples come from a copy of the Cessna 172S handbook's tables, not from the handbook itself: check them against the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- At home you had a table, and time. In the airplane you have one free hand, and you must fly at the same time. So here, everything is quick and simple. And the right order is important. It has 4 steps.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 16, Navigation, p. 16-34 (lost procedures, flight diversion)_
- Step 1: fly the airplane, and choose the airport. It should be close, the weather must be good, and the runway long enough. Northfork is clear, and only 21 miles away.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 16, Navigation, p. 16-34 (lost procedures, flight diversion)_
- Step 2: turn! Only roughly, by eye. Northfork lies in the north, a little to the right. Do not draw lines first. Every minute in the wrong direction costs you fuel. The exact numbers come later. In an emergency, this is even more important, says the FAA: turn at once.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 16, Navigation, p. 16-34 (lost procedures, flight diversion)_
- Step 3: look at the clock. Where do you begin, and when? Best is a place that nobody can miss, like Highway 26. Write down the time and the place. From here, the new leg begins.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 16, Navigation, p. 16-34 (lost procedures, flight diversion)_
- Step 4: the direction, with a trick. Lay your pencil on the chart, from you to Northfork. Then push it sideways, to the middle of the blue VOR circle. Now read the number at the edge: 027. And this number is already magnetic!  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 16, Navigation, p. 16-34 (lost procedures, flight diversion)_
- And the distance? Your thumb! 1 thumb is almost 7 miles. So 3 thumbs: about 21.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 16, Navigation, p. 16-34 (lost procedures, flight diversion)_
- Your turn. You decide to divert. What comes first: calculate the fuel, or turn?
- Turn. Then calculate.  
  _Source: Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 16, Navigation, p. 16-34 (lost procedures, flight diversion)_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land, chart, instruments and Cessna (no AI footage). Heights are stretched 2 times, and landmarks and some airplanes are drawn larger than life, or they could not be seen. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 18.36 s | From the pilot seat: the panel and the land | "At home you had a table, and time. In the airplane you have one free hand, and you must fly at the same time. So here, everything is quick and simple. And the right order is important. It has 4 steps." |
| 2 | TEACH | 17.86 s | 15.82 s | The chart: Northfork in the north gets a ring | "Step 1: fly the airplane, and choose the airport. It should be close, the weather must be good, and the runway long enough. Northfork is clear, and only 21 miles away." |
| 3 | TEACH | 33.18 s | 24.56 s | The chart: the airplane turns from west to north and flies away | "Step 2: turn! Only roughly, by eye. Northfork lies in the north, a little to the right. Do not draw lines first. Every minute in the wrong direction costs you fuel. The exact numbers come later. In an emergency, this is even more important, says the FAA: turn at once." |
| 4 | TEACH | 57.24 s | 16.80 s | The highway from above and a line of the log: Highway 26, 10:07 | "Step 3: look at the clock. Where do you begin, and when? Best is a place that nobody can miss, like Highway 26. Write down the time and the place. From here, the new leg begins." |
| 5 | TEACH | 73.54 s | 21.14 s | The chart: a line from the airplane to Northfork; the same line beside it, through the middle of the blue circle, where it crosses 027 | "Step 4: the direction, with a trick. Lay your pencil on the chart, from you to Northfork. Then push it sideways, to the middle of the blue VOR circle. Now read the number at the edge: 027. And this number is already magnetic!" |
| 6 | TEACH | 94.18 s | 9.86 s | The chart with the line; three equal pieces along it | "And the distance? Your thumb! 1 thumb is almost 7 miles. So 3 thumbs: about 21." |
| 7 | LIST | 103.54 s | 13.15 s | Calculate or turn? The answer: turn first | "Your turn. You decide to divert. What comes first: calculate the fuel, or turn?" "Turn. Then calculate." |
| 8 | END | 116.19 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "nav", "cam": {"seat": true, "follow": "you", "yaw": 4, "pitch": -10, "hfov": 78}, "planes": {"you": {"k": 0.0065, "keys": [{"t": 0, "p": [-8.7, 0.8899999999999999, 4500], "hdg": 276}, {"t": 15, "p": [-9.2, 0.94, 4500], "hdg": 276}], "drop": false}}, "words": [{"t": [11.549, 18.36], "text": "Quick and simple", "xy": [960, 130], "kind": "big hot", "fs": 80}], "duration": 18.71}
```

### Shot 2: TEACH, demo `rxf`

```json
{"flat": "sky", "cards": [{"type": "sect", "box": [0, 0, 1920], "t": 0.05, "fs": 32, "w": 1920, "h": 1080, "s": 1.7, "view": [-34.0, -3.7, 14.0, 23.3], "still": true, "bare": true, "nav": true, "vor": false, "vorBox": false, "rings": [{"t": [0.05, null], "x": -14, "y": -0.6, "r": 120, "tone": "no"}, {"t": [10.538, null], "x": -3, "y": 21, "r": 70}], "you": {"keys": [{"t": 0, "x": -9.2, "y": 0.94, "hdg": 276}, {"t": 15.82, "x": -9.2, "y": 0.94, "hdg": 276}], "s": 1.2}}], "words": [{"t": [3.713, 15.82], "text": "1  Fly, and choose", "xy": [1600, 170], "kind": "big hot", "fs": 60}, {"t": [12.438, 15.82], "text": "21 miles", "xy": [1620, 310], "kind": "big", "fs": 66}], "duration": 16.17}
```

### Shot 3: TEACH, demo `rxf`

```json
{"flat": "sky", "cards": [{"type": "sect", "box": [0, 0, 1920], "t": 0.05, "fs": 32, "w": 1920, "h": 1080, "s": 1.7, "view": [-34.0, -3.7, 14.0, 23.3], "still": true, "bare": true, "nav": true, "vor": false, "vorBox": false, "rings": [{"t": [0.05, null], "x": -14, "y": -0.6, "r": 120, "tone": "no"}, {"t": [0.05, null], "x": -3, "y": 21, "r": 70}], "you": {"keys": [{"t": 0, "x": -9.2, "y": 0.94, "hdg": 276}, {"t": 2.313, "x": -9.2, "y": 0.94, "hdg": 276}, {"t": 4.113, "x": -9.5, "y": 1.54, "hdg": 370}, {"t": 24.56, "x": -8.7, "y": 5.539999999999999, "hdg": 370}], "s": 1.2}}], "words": [{"t": [2.213, 24.56], "text": "2  Turn, by eye", "xy": [1620, 170], "kind": "big hot", "fs": 66}, {"t": [15.488, 24.56], "text": "The numbers come later", "xy": [1580, 310], "kind": "big", "fs": 50}], "duration": 24.91}
```

### Shot 4: TEACH, demo `rxf`

```json
{"world": "nav", "cam": {"p": [-8.55, -0.55, 3700], "t": [-9.25, 1.6, 2500], "hfov": 56}, "planes": {"you": {"k": 0.17, "keys": [{"t": 0, "p": [-9.12, 0.25, 3350], "hdg": 14}, {"t": 15, "p": [-8.82, 1.35, 3350], "hdg": 14}], "drop": false}}, "marks": [{"type": "path", "t": [8.533, 16.8], "path": [[-12.319, 1.496, 2544], [-12.218, 1.484, 2438], [-12.118, 1.471, 2434], [-12.017, 1.458, 2503], [-11.917, 1.445, 2463], [-11.817, 1.431, 2449], [-11.717, 1.417, 2504], [-11.616, 1.402, 2521], [-11.516, 1.387, 2419], [-11.416, 1.371, 2310], [-11.316, 1.355, 2226], [-11.217, 1.338, 2179], [-11.117, 1.322, 2145], [-11.018, 1.304, 2134], [-10.918, 1.287, 2094], [-10.819, 1.269, 2058], [-10.72, 1.251, 2080], [-10.621, 1.233, 1997], [-10.522, 1.214, 1954], [-10.423, 1.195, 1950], [-10.325, 1.176, 1923], [-10.227, 1.157, 1964], [-10.129, 1.137, 1993], [-10.031, 1.117, 2037], [-9.933, 1.098, 2050], [-9.836, 1.078, 2002], [-9.739, 1.057, 1948], [-9.642, 1.037, 1911], [-9.546, 1.017, 1895], [-9.449, 0.996, 1873], [-9.353, 0.976, 1867], [-9.257, 0.955, 1848], [-9.162, 0.935, 1825], [-9.067, 0.914, 1815], [-8.972, 0.894, 1811], [-8.877, 0.872, 1802], [-8.783, 0.849, 1796], [-8.689, 0.825, 1794], [-8.595, 0.799, 1791], [-8.501, 0.772, 1789], [-8.408, 0.744, 1784], [-8.315, 0.714, 1784], [-8.222, 0.684, 1781], [-8.13, 0.652, 1769], [-8.037, 0.619, 1761], [-7.945, 0.585, 1756], [-7.853, 0.55, 1757], [-7.761, 0.514, 1771], [-7.67, 0.477, 1795], [-7.578, 0.439, 1820], [-7.487, 0.4, 1821], [-7.396, 0.361, 1793], [-7.305, 0.32, 1779], [-7.214, 0.279, 1769], [-7.124, 0.237, 1740], [-7.033, 0.194, 1724], [-6.943, 0.151, 1708], [-6.853, 0.107, 1698], [-6.763, 0.062, 1680], [-6.673, 0.017, 1670], [-6.583, -0.029, 1652], [-6.493, -0.075, 1640], [-6.403, -0.122, 1625], [-6.313, -0.169, 1616], [-6.224, -0.216, 1599]], "head": false, "dur": 1.6, "color": "#FFD43B", "w": 9}], "words": [{"t": [2.658, 16.8], "text": "3  Note the time", "xy": [960, 130], "kind": "big hot", "fs": 76}, {"t": [10.833, 16.8], "text": "Highway 26, 10:07", "xy": [1500, 640], "kind": "big", "fs": 62}], "duration": 17.15}
```

### Shot 5: TEACH, demo `rxf`

```json
{"flat": "sky", "cards": [{"type": "sect", "box": [0, 0, 1920], "t": 0.05, "fs": 32, "w": 1920, "h": 1080, "s": 1.9, "view": [-25.0, -4.38, 19.0, 20.38], "still": true, "bare": true, "nav": true, "vorBox": false, "lines": [{"t": [4.563, null], "pts": [[-9.2, 0.94], [-3, 21]], "tone": "hot", "d": 1.2}, {"t": [8.963, null], "pts": [[0.9, -0.7], [7.04, 19.38]], "tone": "blue", "d": 1.0}], "rings": [{"t": [15.063, null], "x": 2.76, "y": 5.37, "r": 54}], "you": {"keys": [{"t": 0, "x": -9.2, "y": 0.94, "hdg": 17}, {"t": 21.14, "x": -9.2, "y": 0.94, "hdg": 17}], "s": 1.1}}], "words": [{"t": [3.288, 21.14], "text": "4  The pencil trick", "xy": [1450, 130], "kind": "big hot", "fs": 62}, {"t": [15.263, 21.14], "text": "027, magnetic", "xy": [1450, 265], "kind": "big", "fs": 64}], "duration": 21.49}
```

### Shot 6: TEACH, demo `rxf`

```json
{"flat": "sky", "cards": [{"type": "sect", "box": [0, 0, 1920], "t": 0.05, "fs": 32, "w": 1920, "h": 1080, "s": 1.9, "view": [-25.0, -2.57, 19.0, 22.18], "still": true, "bare": true, "nav": true, "vor": false, "vorBox": false, "lines": [{"t": [0.05, null], "pts": [[-9.2, 0.94], [-3, 21]], "tone": "hot", "d": 0.1}], "rings": [{"t": [6.648, null], "x": -7.133333333333333, "y": 7.626666666666667, "r": 40, "tone": "blue"}, {"t": [6.998, null], "x": -5.066666666666666, "y": 14.313333333333333, "r": 40, "tone": "blue"}, {"t": [7.348, null], "x": -3.0, "y": 21.0, "r": 40, "tone": "blue"}], "tags": [{"t": [6.648, null], "x": -8.166666666666666, "y": 4.283333333333333, "text": "1", "dx": 80, "dy": 0, "tone": "blue"}, {"t": [6.998, null], "x": -6.1, "y": 10.969999999999999, "text": "2", "dx": 80, "dy": 0, "tone": "blue"}, {"t": [7.348, null], "x": -4.033333333333333, "y": 17.656666666666666, "text": "3", "dx": 80, "dy": 0, "tone": "blue"}]}], "words": [{"t": [2.398, 9.86], "text": "Three thumbs: 21 miles", "xy": [1420, 140], "kind": "big hot", "fs": 60}], "duration": 10.21}
```

### Shot 7: LIST, demo `rxf`

```json
{"flat": "sky", "train": "Training only", "cards": [{"type": "turn", "box": [640, 420, 640], "t": [7.46, 10.115], "fs": 32, "a": 7.46, "b": 10.115, "text": "What comes first?"}], "words": [{"t": [0.3, 4.998], "text": "You decide to divert", "xy": [960, 230], "kind": "big", "fs": 70}, {"t": [4.998, 13.155], "text": "Calculate, or turn?", "xy": [960, 230], "kind": "big", "fs": 70}, {"t": [10.215, 13.155], "text": "Turn first", "xy": [960, 480], "kind": "big hot", "fs": 110}], "marks": [{"type": "html", "t": [0, 13.155], "svg": "<g transform=\"translate(260 330) scale(0.9)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(1640 360) scale(1)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(140 720) scale(0.7)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(1790 690) scale(0.6)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><path d=\"M0 930Q320 850 700 915T1380 900T1920 905V1080H0Z\" fill=\"#A9D395\"/><path d=\"M0 985Q480 930 980 980T1920 965V1080H0Z\" fill=\"#7DB267\"/><g transform=\"translate(110 985) scale(0.8)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(190 992) scale(0.55)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(520 975) scale(0.5)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1450 985) scale(0.55)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1720 985) scale(0.9)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1830 990) scale(0.6)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g>"}, {"type": "sprite", "t": [0.05, 13.155], "svg": "<g transform=\"scale(0.4)\"><g stroke=\"#14181B\" stroke-width=\"5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M-150 -14L-172 -70H-140L-104 -22Z\" fill=\"#FF5E1A\"/><path d=\"M-160 -20C-110 -26 -60 -34 -40 -38L-14 -58H34C48 -52 58 -40 64 -28L112 -22C124 -18 126 6 112 12L60 20H-20C-70 14 -120 0 -160 -8Z\" fill=\"#FFFFFF\"/><path d=\"M-10 -52L-26 -32H8V-52ZM16 -52V-32H56C50 -42 42 -50 32 -52Z\" fill=\"#BFE4F7\" stroke-width=\"4\"/><path d=\"M-150 -6C-80 0 20 4 118 -4\" stroke=\"#FF5E1A\" stroke-width=\"7\" fill=\"none\"/><rect x=\"-36\" y=\"-70\" width=\"92\" height=\"13\" rx=\"6\" fill=\"#FFFFFF\"/><path d=\"M14 18L2 44M92 14L96 42M46 -56L30 14\" fill=\"none\"/><circle cx=\"0\" cy=\"46\" r=\"11\" fill=\"#39424A\"/><circle cx=\"97\" cy=\"44\" r=\"9\" fill=\"#39424A\"/><path d=\"M126 -44V34\" stroke=\"#56616A\" stroke-width=\"6\"/></g></g>", "keys": [{"t": 0, "x": -120, "y": 74, "rot": 0}, {"t": 13.155, "x": 1500, "y": 74, "rot": 0}], "lin": true}], "duration": 13.505}
```

