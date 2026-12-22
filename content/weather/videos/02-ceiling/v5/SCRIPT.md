# wx-2-v5: Clear enough to go?

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: wx-2-v5
- Module 2, video 5 of 5: Mistakes and recap
- Title: Clear enough to go?
- Target length: 2:00
- Made: 1:59.245 (119.245 s), 243 words of narration as spoken (235 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: Every report, forecast, chart and place in this video is simulated for training (KXYZ, KXYW and XYZ are fictional). Formats follow the FAA Aviation Weather Handbook, FAA-H-8083-28B.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Mistake one: checking only the ceiling. Here the cloud is broken at 4,500 feet. Plenty of room to climb. But the visibility is only 2 miles, so you cannot see where you are going. That is IFR. Always check both, and use the worse one.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), Section 3, flight categories (LIFR, IFR, MVFR, VFR) and the note that they are not the basic VFR weather minimums of 14 CFR 91.155, p. 3-28_
- Mistake two: treating the colors as the rules. Green, blue, red and purple are only a warning. The legal limits come from the rule on basic VFR weather minimums, fourteen C F R 91.155.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), Section 3, flight categories (LIFR, IFR, MVFR, VFR) and the note that they are not the basic VFR weather minimums of 14 CFR 91.155, p. 3-28; 14 CFR 91.155(c) and (d), Basic VFR weather minimums: ceiling of 1,000 ft and ground visibility of 3 SM within surface areas of controlled airspace (eCFR, current Dec 2026)_
- Mistake three: trusting a good report from the valley. The airport down here reports cloud well above the runway, and that is true. But the ridge is higher than the runway, and up there, the same cloud is on the ground.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 18.2.1 Low Ceiling and 18.2.2 Mountain Obscuration, p. 18-12_
- Mistake four: missing the fog in an evening report. Clear sky. Calm wind. Temperature 12, dewpoint 10. It feels like the best evening of the year. But if you plan to leave at sunrise, plan for fog.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 18.1.1.1.1, Radiation Fog (clear skies, light winds, moist surface layer; clears after sunrise), p. 18-2 and 18-3; Aviation Weather Handbook, FAA-H-8083-28B (2026), 18.1.1, Fog (visibility below 5/8 SM, base at the surface; seldom forms with a spread above 2 °C), p. 18-2_
- Mistake five: waiting for the wind to blow fog away. Fog that came in on the wind gets deeper as the wind picks up, to about 15 knots. Stronger than that, it lifts into low cloud. You still have a low ceiling.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 18.1.1.1.2, Advection Fog (moist air over a colder surface; wind above about 15 kt lifts it into low stratus), p. 18-4_
- To recap. Check the ceiling and the visibility. The worse one decides. The colors are a warning, not the rule. And a clear, calm night with a small spread means fog.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), Section 3, flight categories (LIFR, IFR, MVFR, VFR) and the note that they are not the basic VFR weather minimums of 14 CFR 91.155, p. 3-28; Aviation Weather Handbook, FAA-H-8083-28B (2026), 18.1.1.1.1, Radiation Fog (clear skies, light winds, moist surface layer; clears after sunrise), p. 18-2 and 18-3_
- Next: clouds, fronts and storms.

## Shot list

The pictures are drawn frame by frame from the site's own 3D models (no AI footage): a slice of farmland, the Cessna 172S, and clouds computed by content/weather/videos/gen/art. Cloud and mountain heights are drawn to scale; airplanes, buildings and landmarks are larger than life, and distances along the ground are squeezed where a shot shows a whole ridge, front or storm. The reports are the ones Study uses (walkaround/src/wx/data.js). A number stays hidden behind a grey bar until the voice says it.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 22.96 s | 3D from the runway: high cloud, but thick air has swallowed everything past the farm | "Mistake one: checking only the ceiling. Here the cloud is broken at 4,500 feet. Plenty of room to climb. But the visibility is only 2 miles, so you cannot see where you are going. That is IFR. Always check both, and use the worse one." |
| 2 | TEACH | 22.46 s | 21.08 s | 3D behind two cards: the four colors marked as a warning, the rule marked as the limit | "Mistake two: treating the colors as the rules. Green, blue, red and purple are only a warning. The legal limits come from the rule on basic VFR weather minimums, fourteen C F R 91.155." |
| 3 | TEACH | 43.04 s | 18.92 s | 3D slice of a ridge beside a valley airport: the same cloud layer is high above the runway and touches the ridge | "Mistake three: trusting a good report from the valley. The airport down here reports cloud well above the runway, and that is true. But the ridge is higher than the runway, and up there, the same cloud is on the ground." |
| 4 | TEACH | 61.46 s | 18.94 s | 3D: a clear, calm evening in the valley with its report; at the end it is dawn and the airport is in fog | "Mistake four: missing the fog in an evening report. Clear sky. Calm wind. Temperature 12, dewpoint 10. It feels like the best evening of the year. But if you plan to leave at sunrise, plan for fog." |
| 5 | TEACH | 79.90 s | 19.38 s | 3D from the side: fog over the field; the wind rises, the fog gets deeper, then lifts into a low layer | "Mistake five: waiting for the wind to blow fog away. Fog that came in on the wind gets deeper as the wind picks up, to about 15 knots. Stronger than that, it lifts into low cloud. You still have a low ceiling." |
| 6 | LIST | 98.78 s | 18.71 s | A board of the four things to keep | "To recap. Check the ceiling and the visibility. The worse one decides. The colors are a warning, not the rule. And a clear, calm night with a small spread means fog." "Next: clouds, fronts and storms." |
| 7 | END | 117.00 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-2.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.75, -10.6], "k": 1.35}, {"id": "turbines", "at": [-4.3, -26.4], "k": 3.1}, {"id": "plant", "at": [1.4, -37], "k": 3.1}]}, "cam": {"pos": [0.0, 0.42, 2.3], "at": [0, 1.02, -10], "fov": 26}, "mood": "dull", "haze": 0.02, "hazes": [{"t": [10.54, 13.7], "to": 0.22}], "ceil": [{"y": 4.5, "z": [60, -120]}], "words": [{"t": [0.25, 22.96], "text": "Mistake 1", "xy": [165, 62], "kind": "hot"}, {"t": [5.82, 22.96], "text": "Ceiling", "xy": [960, 170], "num": "4,500 ft", "kind": "big", "nt": 6.56}, {"t": [13.2, 22.96], "text": "Visibility", "xy": [960, 285], "num": "2 miles", "kind": "big no"}], "cards": [{"type": "cat", "t": 16.78, "box": [1320, 110, 540], "fs": 46, "label": "Flight category", "steps": [{"t": 16.78, "k": "ifr"}]}], "duration": 23.31}
```

### Shot 2: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.6, -9.5], "k": 1.2}]}, "cam": {"pos": [0, 1.8, 17], "at": [0, 2.75, 0], "fov": 27}, "mood": "day", "clouds": [{"id": "deck2", "x": -2.7, "y": 3.4, "w": 7.4, "rows": [0, -2.4], "sh": true}, {"id": "deck3", "x": 4.9, "y": 3.4, "w": 5, "rows": [0.3, -2.8], "sh": true}], "planes": [{"k": 2.2, "keys": [{"t": 0, "p": [-6.6, 0.9, 1.2]}, {"t": 15, "p": [4.6, 1.1, 1.2]}]}], "dim": [{"t": [0.3, 21.08], "k": 0.2}], "words": [{"t": [0.25, 21.08], "text": "Mistake 2", "xy": [165, 62], "kind": "hot"}, {"t": [7.5, 21.08], "text": "A warning", "xy": [545, 830], "kind": "big"}, {"t": [9.0, 21.08], "text": "The legal limit", "xy": [1400, 690], "kind": "big hot"}], "cards": [{"type": "cats", "t": 4.88, "box": [330, 200, 430], "fs": 46, "names": true, "show": [{"t": 4.88, "k": "vfr"}, {"t": 4.88, "k": "mvfr"}, {"t": 4.88, "k": "ifr"}, {"t": 4.88, "k": "lifr"}]}, {"type": "bigs", "box": [1110, 270, 620], "t": 9.0, "fs": 54, "items": [{"t": 9.0, "a": "The rule", "b": null}, {"t": 16.66, "a": "91.155", "b": "14 CFR", "tone": "hot"}]}], "duration": 21.43}
```

### Shot 3: TEACH, demo `wxf`

```json
{"land": {"file": "ridge", "base": 1.45, "seed": 5, "back": -60, "airport": {"x": 6.6, "z0": 1.6, "z1": -1.8}}, "cam": {"pos": [0, 5.4, 22], "at": [0, 4.0, 0], "fov": 27}, "mood": "dull", "clouds": [{"id": "deck1", "x": 0, "y": 4.6, "z": 0.7, "w": 30, "tile": 2, "sy": 1.6, "tint": [0.95, 0.97, 0.99]}, {"id": "fog1", "x": -0.6, "y": 4.42, "z": 1.7, "w": 9, "sy": 1.3, "o": 0.85}], "ceil": [{"y": 4.6, "z": [0.6, -120], "front": true}], "marks": [{"type": "dim", "t": [8.0, 18.92], "a": [4.5, 1.5, 1.0], "b": [4.5, 4.6, 1.0], "color": "ok"}], "words": [{"t": [0.25, 18.92], "text": "Mistake 3", "xy": [165, 62], "kind": "hot"}, {"t": [8.0, 18.92], "text": "Valley: plenty of room", "p": [6.7, 3.4, 1.0], "dx": 0, "dy": 0, "line": false, "kind": "ok"}, {"t": [15.18, 18.92], "text": "Ridge: in the cloud", "p": [-0.6, 4.7, 1.6], "dx": -330, "dy": -150, "kind": "no"}], "duration": 19.27}
```

### Shot 4: TEACH, demo `wxf`

```json
{"land": {"kind": "valley", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}]}, "cam": {"pos": [0.4, 1.7, 15], "at": [0.4, 1.05, 0], "fov": 27}, "mood": "dusk", "moods": [{"t": [14.26, 16.36], "to": "dawn"}], "socks": [{"p": [-1.4, 0, 1.6], "k": 0.5, "from": 320, "kt": 0}], "clouds": [{"id": "fog1", "x": 0, "y": -0.05, "w": 14, "rows": [2.36, 1.6, 0.6, -0.8, -2.6, -5], "o": 0, "tint": [0.95, 0.98, 1.02], "to": [{"t": [14.76, 16.96], "o": 0.9}]}], "words": [{"t": [0.25, 18.94], "text": "Mistake 4", "xy": [165, 62], "kind": "hot"}, {"t": [16.36, 18.94], "text": "Plan for fog", "xy": [960, 200], "kind": "big hot"}], "cards": [{"type": "metar", "t": 0.1, "box": [30, 802, 1860], "fs": 46, "rep": [["type", "METAR"], ["stn", "KXYZ"], ["time", "180253Z"], ["wind", "00000KT"], ["vis", "10SM"], ["sky1", "CLR"], ["temp", "12/10"], ["alt", "A3018"]], "say": [{"t": -1, "k": ["type", "stn"]}, {"t": 5.2, "k": ["sky1"], "head": "Clear sky"}, {"t": 6.32, "k": ["wind"], "head": "Calm wind"}, {"t": 7.42, "k": ["temp"], "head": "12", "tone": "no"}, {"t": 9.88, "k": ["temp"], "head": "12, dewpoint 10", "body": "a small spread", "tone": "no"}]}], "duration": 19.29}
```

### Shot 5: TEACH, demo `wxf`

```json
{"land": {"kind": "field", "airport": true, "seed": 5, "landmarks": [{"id": "tower", "at": [-1.35, -5.3], "k": 1.15}, {"id": "silo", "at": [-2.6, -9.5], "k": 1.2}], "lakes": [{"x": 6.6, "z": -3.0, "rx": 3.0, "rz": 5.6}]}, "cam": {"pos": [0, 1.5, 14], "at": [0, 1.35, 0], "fov": 26}, "mood": "dull", "haze": 0.03, "clouds": [{"id": "fog1", "x": 1.8, "y": -0.04, "z": 2.0, "w": 10.5, "o": 0.92, "sy": 0.8, "tint": [0.94, 0.97, 1.0], "to": [{"t": [7.7, 11.3], "sy": 1.5}, {"t": [12.42, 14.56], "o": 0, "y": 0.5}]}, {"id": "fog2", "x": -2.4, "y": -0.04, "z": 0.8, "w": 10.5, "o": 0.92, "sy": 0.8, "tint": [0.94, 0.97, 1.0], "to": [{"t": [7.7, 11.3], "sy": 1.5}, {"t": [12.42, 14.56], "o": 0, "y": 0.5}]}, {"id": "fog1", "x": 3.0, "y": -0.04, "z": -0.8, "w": 10.5, "o": 0.92, "sy": 0.8, "tint": [0.94, 0.97, 1.0], "to": [{"t": [7.7, 11.3], "sy": 1.5}, {"t": [12.42, 14.56], "o": 0, "y": 0.5}]}, {"id": "fog2", "x": -1.6, "y": -0.04, "z": -2.8, "w": 10.5, "o": 0.92, "sy": 0.8, "tint": [0.94, 0.97, 1.0], "to": [{"t": [7.7, 11.3], "sy": 1.5}, {"t": [12.42, 14.56], "o": 0, "y": 0.5}]}, {"id": "fog1", "x": 2.0, "y": -0.04, "z": -5.4, "w": 10.5, "o": 0.92, "sy": 0.8, "tint": [0.94, 0.97, 1.0], "to": [{"t": [7.7, 11.3], "sy": 1.5}, {"t": [12.42, 14.56], "o": 0, "y": 0.5}]}, {"id": "st1", "x": -3.4, "y": 0.5, "z": 0.5, "w": 9, "flip": false, "o": 0, "to": [{"t": [12.92, 14.66], "o": 1, "y": 1.0}]}, {"id": "st1", "x": 4.2, "y": 0.5, "z": -0.6, "w": 9, "flip": true, "o": 0, "to": [{"t": [12.92, 14.66], "o": 1, "y": 1.0}]}], "socks": [{"p": [-1.4, 0, 1.6], "k": 0.6, "from": 80, "kt": 6, "to": [{"t": [7.7, 11.3], "kt": 15}, {"t": [12.42, 13.96], "kt": 25}]}], "flow": [{"t": [8.68, 19.38], "path": [[8.4, 0.35, 1.4], [3, 0.35, 1.4], [-6, 0.35, 1.4]], "n": 6, "sp": 2.0, "w": 9, "len": 1.5, "wob": 0.12}, {"t": [8.68, 19.38], "path": [[8.4, 0.7, 0.2], [3, 0.7, 0.2], [-6, 0.7, 0.2]], "n": 6, "sp": 2.0, "w": 9, "len": 1.5, "wob": 0.12}], "words": [{"t": [0.25, 19.38], "text": "Mistake 5", "xy": [165, 62], "kind": "hot"}, {"t": [8.68, 12.42], "text": "Up to", "xy": [960, 170], "num": "15 knots: deeper", "nt": 11.3, "kind": "big"}, {"t": [13.96, 19.38], "text": "Then a low ceiling", "xy": [960, 170], "kind": "big hot"}], "duration": 19.73}
```

### Shot 6: LIST, demo `wboard`

```json
{"title": "Keep these four", "items": [{"t": 2.44, "head": "Check ceiling and visibility", "big": "1"}, {"t": 4.7, "head": "The worse one decides", "big": "2"}, {"t": 6.56, "head": "Colors warn; 91.155 is the rule", "big": "3", "tn": 0}, {"t": 9.66, "head": "Clear, calm, small spread: fog", "big": "4"}], "cols": 2, "flat": "sky", "duration": 19.065}
```

