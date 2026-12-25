# ap-14-v1: The colors at night

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: ap-14-v1
- Module 14, video 1 of 5: How it works
- Title: The colors at night
- Target length: 2:00
- Made: 1:57.367 (117.367 s), 255 words of narration as spoken (252 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.9 dBTP

## VERIFY

- VERIFY: The airport, its runways, signs and flights are fictional training places. Lines and signs are drawn a little larger than in real life, so that they can be read.
- VERIFY: Colors, shapes and meanings follow the FAA online edition of the Aeronautical Information Manual, chapter 2, sections 1 and 3 (read Dec 25, 2026). A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- It is night. The paint has disappeared. But look: the airport is full of lights. And every color has one meaning, always the same. There are 5 colors: white, yellow, green, red, and blue. Learn them, and the dark airport is easy.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 25, 2026), 2-1-4, Runway Edge Light Systems; Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 25, 2026), 2-1-10, Taxiway Lights (edge, centerline, runway guard lights, stop bar lights)_
- White: the edges of the runway. The white lights stand left and right, all the way down. You land between them. Near the end, they often turn yellow. Yellow says: careful, the runway ends soon. Only 2,000 feet are left. On a short runway, it is the last half.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 25, 2026), 2-1-4, Runway Edge Light Systems_
- Green and red stand across the runway. You come in to land, and you see green: here, it begins. At the other end, you see red: here, it ends. It is the same row of lights. From outside, it is green. From the runway, it is red.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 25, 2026), 2-1-4, Runway Edge Light Systems_
- Blue: the edges of the taxiway. And at some airports, there is a line of green lights in the middle of the taxiway. Easy: you follow the green. So where you see blue and green, you roll slowly.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 25, 2026), 2-1-10, Taxiway Lights (edge, centerline, runway guard lights, stop bar lights)_
- Big runways have lights in the middle, too, and they count down for you. First: all white. When 3,000 feet are left: white and red, one after the other. And the last 1,000 feet: only red. So without one word, you know where you are.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 25, 2026), 2-1-5, In-runway Lighting (runway centerline lights)_
- Your turn. It is night, and you roll. Left and right of you, there are blue lights. Where are you?
- On a taxiway. A runway has white lights at its edges.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 25, 2026), 2-1-10, Taxiway Lights (edge, centerline, runway guard lights, stop bar lights)_

## Shot list

The pictures are drawn frame by frame from our own 3D airport and Cessna (no AI footage). Lines and signs are a little larger than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 20.32 s | 3D: the airport from above at night with all its lights | "It is night. The paint has disappeared. But look: the airport is full of lights. And every color has one meaning, always the same. There are 5 colors: white, yellow, green, red, and blue. Learn them, and the dark airport is easy." |
| 2 | TEACH | 19.82 s | 23.02 s | 3D: along the runway at night: white lights left and right, farther on yellow lights | "White: the edges of the runway. The white lights stand left and right, all the way down. You land between them. Near the end, they often turn yellow. Yellow says: careful, the runway ends soon. Only 2,000 feet are left. On a short runway, it is the last half." |
| 3 | TEACH | 42.34 s | 20.66 s | 3D: a row of green lights at the beginning of the runway; then the row of red lights at the end | "Green and red stand across the runway. You come in to land, and you see green: here, it begins. At the other end, you see red: here, it ends. It is the same row of lights. From outside, it is green. From the runway, it is red." |
| 4 | TEACH | 62.50 s | 17.14 s | 3D: the Cessna on the taxiway between blue lights; then green lights in the middle | "Blue: the edges of the taxiway. And at some airports, there is a line of green lights in the middle of the taxiway. Easy: you follow the green. So where you see blue and green, you roll slowly." |
| 5 | TEACH | 79.14 s | 20.96 s | 3D: the middle lights of a long runway: white, then red and white, then only red | "Big runways have lights in the middle, too, and they count down for you. First: all white. When 3,000 feet are left: white and red, one after the other. And the last 1,000 feet: only red. So without one word, you know where you are." |
| 6 | LIST | 99.60 s | 16.02 s | Sam thinks about a question; the choices: On a runway; On a taxiway. The answer: On a taxiway | "Your turn. It is night, and you roll. Left and right of you, there are blue lights. Where are you?" "On a taxiway. A runway has white lights at its edges." |
| 7 | END | 115.11 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "stage", "set": "final", "cam": {"p": [-330, -420, 190], "t": [-30, 480, 0], "hfov": 52}, "plane": {"at": [-262, 470], "hdg": 60, "props": {}}, "ground": {"rwy": false, "field": {"cross": false, "lights": {"edge": 1, "end": 1, "taxi": 1}}}, "train": "Training only. A made-up airport", "mood": "night", "cams": [{"t0": 0, "t1": 20.32, "p": [-240, -330, 150], "t": [-30, 480, 0]}], "words": [{"t": [7.774, 11.274], "text": "Every color has one meaning", "xy": [960, 130], "kind": "big hot", "fs": 76}, {"t": [12.874, 20.32], "text": "White", "xy": [290, 130], "kind": "big", "fs": 64}, {"t": [13.524, 20.32], "text": "Yellow", "xy": [640, 130], "kind": "big", "fs": 64}, {"t": [14.174, 20.32], "text": "Green", "xy": [985, 130], "kind": "big", "fs": 64}, {"t": [14.849, 20.32], "text": "Red", "xy": [1290, 130], "kind": "big", "fs": 64}, {"t": [15.324, 20.32], "text": "Blue", "xy": [1590, 130], "kind": "big", "fs": 64}], "duration": 20.67}
```

### Shot 2: TEACH, demo `rxf`

```json
{"world": "stage", "set": "final", "cam": {"p": [0, 260, 12], "t": [0, 420, 0], "hfov": 58}, "plane": {"at": [-262, 470], "hdg": 60, "props": {}}, "ground": {"rwy": false, "field": {"cross": false, "rw": {"aim": false}, "lights": {"edge": 1, "end": 1, "taxi": 1}}}, "train": "Training only. A made-up airport", "mood": "night", "cams": [{"t0": 8.871, "t1": 12.746, "p": [0, 780, 12], "t": [0, 940, 0]}], "words": [{"t": [1.746, 9.471], "text": "White: the edges", "xy": [960, 130], "kind": "big", "fs": 84}, {"t": [10.246, 23.02], "text": "Yellow: the end is near", "xy": [960, 130], "kind": "big hot", "fs": 84}], "duration": 23.37}
```

### Shot 3: TEACH, demo `rxf`

```json
{"world": "stage", "set": "final", "cam": {"p": [0, -120, 20], "t": [0, 60, 0], "hfov": 50}, "plane": {"at": [-262, 470], "hdg": 60, "props": {}}, "ground": {"rwy": false, "field": {"cross": false, "lights": {"edge": 1, "end": 1, "taxi": 1}}}, "train": "Training only. A made-up airport", "mood": "night", "cams": [{"t0": 8.718, "t1": 8.768, "p": [0, 1392, 9], "t": [0, 1500, 0], "lin": true}, {"t0": 14.793, "t1": 14.843, "p": [0, -120, 20], "t": [0, 60, 0], "lin": true}, {"t0": 17.193, "t1": 17.243, "p": [0, 1392, 9], "t": [0, 1500, 0], "lin": true}], "words": [{"t": [6.943, 8.918], "text": "Green: here it begins", "xy": [960, 130], "kind": "big", "fs": 84}, {"t": [10.893, 12.468], "text": "Red: here it ends", "xy": [960, 130], "kind": "big hot", "fs": 84}], "duration": 21.01}
```

### Shot 4: TEACH, demo `rxf`

```json
{"world": "stage", "set": "final", "cam": {"follow": true, "p": [-8, -22, 9], "t": [1, 22, -1], "hfov": 56, "turn": true}, "plane": {"at": [0, 0], "spin": true, "hdg": 0, "props": {}, "lin": true, "track": [{"t": 0, "at": [-108, 60], "up": 0, "hdg": 0}, {"t": 17.14, "at": [-108, 112], "up": 0, "hdg": 0}]}, "ground": {"rwy": false, "field": {"cross": false, "lights": {"edge": 1, "end": 1, "taxi": 1, "green": [5.368, 1000000.0]}}}, "train": "Training only. A made-up airport", "mood": "night", "words": [{"t": [1.42, 4.118], "text": "Blue: the taxiway", "xy": [960, 130], "kind": "big", "fs": 84}, {"t": [10.393, 17.14], "text": "Follow the green", "xy": [960, 130], "kind": "big hot", "fs": 84}], "duration": 17.49}
```

### Shot 5: TEACH, demo `rxf`

```json
{"world": "stage", "set": "final", "cam": {"p": [0, 240, 8], "t": [0, 360, 0], "hfov": 56}, "plane": {"at": [-262, 470], "hdg": 60, "props": {}}, "ground": {"rwy": false, "field": {"cross": false, "ramp": false, "rw": {"len": 2400, "w": 45.7, "aim": false}, "lights": {"edge": 1, "end": 1, "taxi": 1, "center": 1}}, "fields": [{"box": [-470, 1700, 520, 3000], "kind": "grass"}]}, "train": "Training only. A made-up airport", "mood": "night", "cams": [{"t0": 7.238, "t1": 10.563, "p": [0, 1500, 8], "t": [0, 1620, 0]}, {"t0": 12.988, "t1": 15.963, "p": [0, 2060, 8], "t": [0, 2180, 0]}], "words": [{"t": [6.663, 8.038], "text": "All white", "xy": [960, 130], "kind": "big", "fs": 84}, {"t": [10.263, 13.588], "text": "3,000 feet left", "xy": [960, 130], "kind": "big", "fs": 84}, {"t": [15.663, 20.96], "text": "The last 1,000 feet", "xy": [960, 130], "kind": "big hot", "fs": 84}], "duration": 21.31}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "stage", "set": "studio", "cam": {"p": [0, -3.9, 1.45], "t": [0.78, 0, 1.12], "hfov": 44}, "bg": ["#ffdcae", "#fff3e2", "#f6e2c6"], "folk": [{"id": "sam", "at": [0, 0, 0], "face": 172, "pose": "chin", "mood": "think", "keys": [{"t": 10.835, "pose": "thumbs", "mood": "happy", "look": "cam", "d": 0.4}]}], "things": [], "cards": [{"type": "opts", "box": [850, 190, 980], "t": 0.05, "fs": 46, "opts": [{"t": 4.149, "text": "On a runway"}, {"t": 5.224, "text": "On a taxiway"}], "q": "Blue lights left and right", "pick": {"t": 10.835, "i": 1}}, {"type": "turn", "box": [910, 800, 640], "t": [7.78, 10.635], "fs": 32, "a": 7.78, "b": 10.635, "text": "Your turn"}], "duration": 16.365}
```

