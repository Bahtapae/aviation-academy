# ap-12-v4: Paint that says no

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: ap-12-v4
- Module 12, video 4 of 5: Watch out
- Title: Paint that says no
- Target length: 2:00
- Made: 1:57.345 (117.345 s), 251 words of narration as spoken (251 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The airport, its runways, signs and flights are fictional training places. Lines and signs are drawn a little larger than in real life, so that they can be read.
- VERIFY: Colors, shapes and meanings follow the FAA online edition of the Aeronautical Information Manual, chapter 2, sections 1 and 3 (read Dec 25, 2026). A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Not every gray strip is for landing. Some parts look like a runway, but your wheels may not touch down there. There are 3 signs for this. Learn them, and you never land in the wrong place.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition), 2-3-3, Runway Markings (runway designators: the whole number nearest one-tenth the magnetic azimuth; L, C and R for parallel runways)_
- Number one: white arrows. They point to a thick white line across the runway. Only behind this line, the part for landing begins. This is called a displaced threshold. That means: the beginning was moved. So you have less runway for landing than you think. Count only what is behind the line.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition), 2-3-3, Runway Markings (runway designators: the whole number nearest one-tenth the magnetic azimuth; L, C and R for parallel runways)_
- What may you do on the arrows? You may taxi there. You may start your takeoff there. And when you land from the other side, you may roll out there. Only one thing is not allowed: touching down on the arrows.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition), 2-3-3, Runway Markings (runway designators: the whole number nearest one-tenth the magnetic azimuth; L, C and R for parallel runways)_
- Number two: yellow chevrons. These are big yellow arrowheads before the runway. Yellow is not white, so this is no runway. No landing here, no takeoff, and no taxiing. Stay away from it.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition), 2-3-3, Runway Markings (runway designators: the whole number nearest one-tenth the magnetic azimuth; L, C and R for parallel runways)_
- Number three: a big yellow X, at each end of the runway. The runway is closed. Do not land. Go somewhere else. But be careful: sometimes a runway is closed, and nobody has put an X there. So, before every flight, read the NOTAMs, and listen to the ATIS.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 25, 2026), 2-3-6, Other Markings (nonmovement area boundary, closed runways and taxiways)_
- Your turn. You come in to land. First you see white arrows, then a thick white line. May your wheels touch down on the arrows?
- No. You fly over the arrows, and touch down behind the thick white line.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition), 2-3-3, Runway Markings (runway designators: the whole number nearest one-tenth the magnetic azimuth; L, C and R for parallel runways)_

## Shot list

The pictures are drawn frame by frame from our own 3D airport and Cessna (no AI footage). Lines and signs are a little larger than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 16.38 s | 3D: a runway whose first part has white arrows and, before it, yellow chevrons | "Not every gray strip is for landing. Some parts look like a runway, but your wheels may not touch down there. There are 3 signs for this. Learn them, and you never land in the wrong place." |
| 2 | TEACH | 15.88 s | 24.90 s | 3D: white arrows lead to a thick white line, behind it the threshold stripes and the number | "Number one: white arrows. They point to a thick white line across the runway. Only behind this line, the part for landing begins. This is called a displaced threshold. That means: the beginning was moved. So you have less runway for landing than you think. Count only what is behind the line." |
| 3 | TEACH | 40.28 s | 16.84 s | 3D: the Cessna rolls and starts its takeoff on the arrows; then it lands from the other side and rolls out on them | "What may you do on the arrows? You may taxi there. You may start your takeoff there. And when you land from the other side, you may roll out there. Only one thing is not allowed: touching down on the arrows." |
| 4 | TEACH | 56.62 s | 17.92 s | 3D: yellow chevrons on the pavement before the runway | "Number two: yellow chevrons. These are big yellow arrowheads before the runway. Yellow is not white, so this is no runway. No landing here, no takeoff, and no taxiing. Stay away from it." |
| 5 | TEACH | 74.04 s | 22.40 s | 3D from the approach: a yellow X on the runway; then the same runway without the X | "Number three: a big yellow X, at each end of the runway. The runway is closed. Do not land. Go somewhere else. But be careful: sometimes a runway is closed, and nobody has put an X there. So, before every flight, read the NOTAMs, and listen to the ATIS." |
| 6 | LIST | 95.94 s | 19.66 s | Lee thinks about a question; the choices: Yes, it is runway; No, only behind the line. The answer: No, only behind the line | "Your turn. You come in to land. First you see white arrows, then a thick white line. May your wheels touch down on the arrows?" "No. You fly over the arrows, and touch down behind the thick white line." |
| 7 | END | 115.09 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "stage", "set": "final", "cam": {"p": [-96, -210, 74], "t": [0, 90, 0], "hfov": 54}, "plane": {"at": [-262, 470], "hdg": 60, "props": {}}, "ground": {"rwy": false, "field": {"rw": {"disp": 150, "pad": 70}, "cross": false}}, "train": "Training only. A made-up airport", "cams": [{"t0": 0, "t1": 16.38, "p": [-60, -170, 60], "t": [0, 90, 0]}], "words": [{"t": [6.823, 16.38], "text": "Not here!", "xy": [960, 130], "kind": "big hot", "fs": 92}], "duration": 16.73}
```

### Shot 2: TEACH, demo `rxf`

```json
{"world": "stage", "set": "final", "cam": {"p": [-30, -26, 34], "t": [0, 110, 0], "hfov": 56}, "plane": {"at": [-262, 470], "hdg": 60, "props": {}}, "ground": {"rwy": false, "field": {"rw": {"disp": 150, "pad": 70}, "cross": false}}, "train": "Training only. A made-up airport", "words": [{"t": [2.221, 24.9], "text": "Arrows", "p": [0, 24, 0], "fs": 58}, {"t": [4.246, 24.9], "text": "Landing begins here", "p": [0, 149, 0], "fs": 58}, {"t": [12.696, 24.9], "text": "Displaced threshold", "xy": [960, 130], "kind": "big hot", "fs": 80}, {"t": [18.271, 24.9], "text": "Less runway for landing", "xy": [960, 250], "kind": "big", "fs": 64}], "duration": 25.25}
```

### Shot 3: TEACH, demo `rxf`

```json
{"world": "stage", "set": "final", "cam": {"p": [-26, -12, 9], "t": [4, 60, 1], "hfov": 58}, "plane": {"at": [0, 0], "spin": true, "hdg": 0, "props": {}, "lin": true, "track": [{"t": 0, "at": [0, 8], "up": 0, "hdg": 0}, {"t": 4.918, "at": [0, 22], "up": 0, "hdg": 0}, {"t": 6.118, "at": [0, 34], "up": 0, "hdg": 0}, {"t": 6.993, "at": [0, 120], "up": 0, "hdg": 0}, {"t": 7.043, "at": [0, 300], "up": 0, "hdg": 180}, {"t": 10.993, "at": [0, 84], "up": 0, "hdg": 180}, {"t": 16.84, "at": [0, 56], "up": 0, "hdg": 180}]}, "ground": {"rwy": false, "field": {"rw": {"disp": 150, "pad": 70}, "cross": false}}, "train": "Training only. A made-up airport", "cards": [{"type": "checks", "box": [1160, 90, 690], "t": 0.2, "fs": 54, "items": [{"t": 3.293, "name": "Taxi", "ok": true, "vt": 3.293}, {"t": 4.818, "name": "Take off", "ok": true, "vt": 4.818}, {"t": 9.093, "name": "Roll out", "ok": true, "vt": 9.093}, {"t": 13.393, "name": "Touch down", "ok": false, "vt": 13.393}]}], "duration": 17.19}
```

### Shot 4: TEACH, demo `rxf`

```json
{"world": "stage", "set": "final", "cam": {"p": [-28, -96, 24], "t": [0, -20, 0], "hfov": 56}, "plane": {"at": [-262, 470], "hdg": 60, "props": {}}, "ground": {"rwy": false, "field": {"rw": {"disp": 0, "pad": 70}, "cross": false}}, "train": "Training only. A made-up airport", "words": [{"t": [2.146, 11.421], "text": "Yellow chevrons", "xy": [960, 130], "kind": "big hot", "fs": 84}, {"t": [11.321, 17.92], "text": "No landing", "xy": [430, 130], "kind": "big hot", "fs": 66}, {"t": [12.646, 17.92], "text": "No takeoff", "xy": [960, 130], "kind": "big hot", "fs": 66}, {"t": [13.646, 17.92], "text": "No taxiing", "xy": [1490, 130], "kind": "big hot", "fs": 66}], "duration": 18.27}
```

### Shot 5: TEACH, demo `rxf`

```json
{"world": "stage", "set": "final", "cam": {"p": [-34, -150, 62], "t": [0, 40, 0], "hfov": 48}, "plane": {"at": [-262, 470], "hdg": 60, "props": {}}, "ground": {"rwy": false, "field": {"rw": {"closed": [0, 13.774]}, "cross": false}}, "train": "Training only. A made-up airport", "words": [{"t": [5.574, 10.349], "text": "X: closed", "xy": [960, 130], "kind": "big hot", "fs": 92}, {"t": [13.774, 16.124], "text": "Closed, but no X", "xy": [960, 130], "kind": "big", "fs": 80}, {"t": [18.024, 22.4], "text": "NOTAMs and ATIS", "xy": [960, 130], "kind": "big hot", "fs": 84}], "duration": 22.75}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "stage", "set": "studio", "cam": {"p": [0, -3.9, 1.45], "t": [0.78, 0, 1.12], "hfov": 44}, "bg": ["#ffdcae", "#fff3e2", "#f6e2c6"], "folk": [{"id": "lee", "at": [0, 0, 0], "face": 172, "pose": "chin", "mood": "think", "keys": [{"t": 13.715, "pose": "thumbs", "mood": "happy", "look": "cam", "d": 0.4}]}], "things": [], "cards": [{"type": "opts", "box": [850, 190, 980], "t": 0.05, "fs": 46, "opts": [{"t": 3.796, "text": "Yes, it is runway"}, {"t": 7.696, "text": "No, only behind the line"}], "q": "White arrows, then a thick line", "pick": {"t": 13.715, "i": 1}}, {"type": "turn", "box": [910, 800, 640], "t": [10.66, 13.515], "fs": 32, "a": 10.66, "b": 13.515, "text": "Your turn"}], "duration": 20.005}
```

