# ap-12-v5: The line where you stop

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: ap-12-v5
- Module 12, video 5 of 5: The most important line
- Title: The line where you stop
- Target length: 2:00
- Made: 1:56.405 (116.405 s), 259 words of narration as spoken (259 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The airport, its runways, signs and flights are fictional training places. Lines and signs are drawn a little larger than in real life, so that they can be read.
- VERIFY: Colors, shapes and meanings follow the FAA online edition of the Aeronautical Information Manual, chapter 2, sections 1 and 3 (read Dec 25, 2026). A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Now the yellow paint. The way is easy: one solid yellow line in the middle of the taxiway. Keep your nose wheel on it. But look at your wings, too. The line does not promise that they fit past other airplanes.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 25, 2026), 2-3-4, Taxiway Markings_
- At some airports, the line suddenly gets dashes, left and right. That is a warning: a runway is near! And then you see it, across your way. The most important line of the whole airport: the holding line.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 25, 2026), 2-3-4, Taxiway Markings; Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 2-3-5, Holding Position Markings_
- It has 4 lines: 2 solid, and 2 dashed. Think of it like this: solid is a wall, dashed is a door. Are the solid lines on your side? Then stop. And no part of your airplane may be over the line. Not the wheels, not the nose, not the propeller.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 2-3-5, Holding Position Markings_
- When may you go? With a tower: only when the controller says so. For example: cross runway niner. Or: cleared for takeoff. Without a tower, it is your job. Look left and right, look up to where airplanes come in, say it on the radio, and go only when it is free.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 2-3-5, Holding Position Markings; Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-1-9, Traffic Advisory Practices at Airports Without Operating Control Towers_
- After landing, it is the other way around. You leave the runway, and the dashed lines come first: the door. Go through it, and roll on, until the whole airplane is past the line. Only then are you off the runway.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 2-3-5, Holding Position Markings; Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-3-21, Exiting the Runway After Landing_
- Your turn. You come to the holding line. The solid lines are on your side, and the tower has said nothing. What do you do?
- I stop before the line, and I wait for the clearance.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 2-3-5, Holding Position Markings_

## Shot list

The pictures are drawn frame by frame from our own 3D airport and Cessna (no AI footage). Lines and signs are a little larger than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 18.70 s | 3D: the Cessna rolls along the yellow line of Taxiway Alpha | "Now the yellow paint. The way is easy: one solid yellow line in the middle of the taxiway. Keep your nose wheel on it. But look at your wings, too. The line does not promise that they fit past other airplanes." |
| 2 | SCENE | 18.20 s | 17.80 s | 3D: dashes beside the yellow line, then the holding line and the red sign | "At some airports, the line suddenly gets dashes, left and right. That is a warning: a runway is near! And then you see it, across your way. The most important line of the whole airport: the holding line." |
| 3 | TEACH | 35.50 s | 21.50 s | 3D: the Cessna stands before the holding line; the solid lines are on its side | "It has 4 lines: 2 solid, and 2 dashed. Think of it like this: solid is a wall, dashed is a door. Are the solid lines on your side? Then stop. And no part of your airplane may be over the line. Not the wheels, not the nose, not the propeller." |
| 4 | TEACH | 56.50 s | 23.18 s | 3D: the Cessna waits at the holding line while another airplane lands | "When may you go? With a tower: only when the controller says so. For example: cross runway niner. Or: cleared for takeoff. Without a tower, it is your job. Look left and right, look up to where airplanes come in, say it on the radio, and go only when it is free." |
| 5 | TEACH | 79.18 s | 18.32 s | 3D: the Cessna leaves the runway on Taxiway Bravo and rolls over the holding line | "After landing, it is the other way around. You leave the runway, and the dashed lines come first: the door. Go through it, and roll on, until the whole airplane is past the line. Only then are you off the runway." |
| 6 | LIST | 97.00 s | 17.66 s | Sam thinks about a question; the choices: Roll slowly across; Stop before the line. The answer: Stop before the line | "Your turn. You come to the holding line. The solid lines are on your side, and the tower has said nothing. What do you do?" "I stop before the line, and I wait for the clearance." |
| 7 | END | 114.16 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `rxf`

```json
{"world": "stage", "set": "final", "cam": {"follow": true, "p": [-6, -17, 6], "t": [1, 14, -1], "hfov": 56, "turn": true}, "plane": {"at": [0, 0], "spin": true, "hdg": 0, "props": {}, "lin": true, "track": [{"t": 0, "at": [-108, 660], "up": 0, "hdg": 0}, {"t": 18.7, "at": [-108, 735], "up": 0, "hdg": 0}]}, "ground": {"rwy": false, "field": {}}, "train": "Training only. A made-up airport", "words": [{"t": [4.696, 10.996], "text": "Nose wheel on the line", "xy": [960, 130], "kind": "big", "fs": 76}, {"t": [10.896, 18.7], "text": "Look at your wings, too", "xy": [960, 130], "kind": "big hot", "fs": 76}], "duration": 19.05}
```

### Shot 2: SCENE, demo `rxf`

```json
{"world": "stage", "set": "final", "cam": {"follow": true, "p": [-3.4, -13, 5], "t": [1, 14, 0], "hfov": 58, "turn": true}, "plane": {"at": [0, 0], "spin": true, "hdg": 0, "props": {}, "lin": false, "track": [{"t": 0, "at": [-108, 866], "up": 0, "hdg": 0}, {"t": 17.8, "at": [-108, 926], "up": 0, "hdg": 0}]}, "ground": {"rwy": false, "field": {}}, "train": "Training only. A made-up airport", "words": [{"t": [3.849, 9.849], "text": "Dashes: a runway is near", "xy": [960, 130], "kind": "big", "fs": 76}, {"t": [15.274, 17.8], "text": "The holding line", "xy": [960, 130], "kind": "big hot", "fs": 88}], "duration": 18.15}
```

### Shot 3: TEACH, demo `rxf`

```json
{"world": "stage", "set": "final", "cam": {"p": [-122, 925, 4.6], "t": [-106, 940, 0.4], "hfov": 56}, "plane": {"at": [0, 0], "spin": true, "hdg": 0, "props": {}, "track": [{"t": 0, "at": [-108, 926], "up": 0, "hdg": 0}, {"t": 2.5, "at": [-108, 931.5], "up": 0, "hdg": 0}, {"t": 2.6, "at": [-108, 931.5], "up": 0, "hdg": 0}, {"t": 21.5, "at": [-108, 931.5], "up": 0, "hdg": 0}]}, "ground": {"rwy": false, "field": {}}, "train": "Training only. A made-up airport", "words": [{"t": [2.804, 21.5], "text": "2 solid: wall", "p": [-101.5, 938.4, 0], "fs": 56}, {"t": [3.804, 21.5], "text": "2 dashed: door", "p": [-112, 941.5, 0], "fs": 56}, {"t": [13.954, 21.5], "text": "No part over the line", "xy": [960, 130], "kind": "big hot", "fs": 80}], "duration": 21.85}
```

### Shot 4: TEACH, demo `rxf`

```json
{"world": "stage", "set": "final", "cam": {"p": [-126, 912, 8], "t": [-92, 975, 0], "hfov": 62}, "plane": {"at": [0, 0], "spin": true, "hdg": 0, "props": {}, "track": [{"t": 0, "at": [-108, 931.5], "up": 0, "hdg": 0}, {"t": 23.18, "at": [-108, 931.5], "up": 0, "hdg": 0}]}, "ground": {"rwy": false, "field": {}}, "train": "Training only. A made-up airport", "cards": [{"type": "checks", "box": [1080, 90, 760], "t": 0.2, "fs": 50, "items": [{"t": 3.441, "name": "Tower: wait for the words", "ok": true, "vt": 3.441}, {"t": 14.391, "name": "No tower: look", "ok": true, "vt": 14.391}, {"t": 18.466, "name": "Say it on the radio", "ok": true, "vt": 18.466}, {"t": 19.991, "name": "Go when it is free", "ok": true, "vt": 19.991}]}], "duration": 23.53}
```

### Shot 5: TEACH, demo `rxf`

```json
{"world": "stage", "set": "final", "cam": {"p": [-84, 502, 9], "t": [-52, 522, 0], "hfov": 58}, "plane": {"at": [0, 0], "spin": true, "hdg": 0, "props": {}, "track": [{"t": 0, "at": [-20, 520], "up": 0, "hdg": 270}, {"t": 11.679, "at": [-58, 520], "up": 0, "hdg": 270}, {"t": 18.32, "at": [-72, 520], "up": 0, "hdg": 270}]}, "ground": {"rwy": false, "field": {}}, "train": "Training only. A made-up airport", "words": [{"t": [6.129, 11.679], "text": "Dashed first: go", "xy": [960, 130], "kind": "big", "fs": 80}, {"t": [11.579, 18.32], "text": "The whole airplane past the line", "xy": [960, 130], "kind": "big hot", "fs": 72}], "duration": 18.67}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "stage", "set": "studio", "cam": {"p": [0, -3.9, 1.45], "t": [0.78, 0, 1.12], "hfov": 44}, "bg": ["#ffdcae", "#fff3e2", "#f6e2c6"], "folk": [{"id": "sam", "at": [0, 0, 0], "face": 172, "pose": "chin", "mood": "think", "keys": [{"t": 13.255, "pose": "thumbs", "mood": "happy", "look": "cam", "d": 0.4}]}], "things": [], "cards": [{"type": "opts", "box": [850, 190, 980], "t": 0.05, "fs": 46, "opts": [{"t": 4.173, "text": "Roll slowly across"}, {"t": 6.773, "text": "Stop before the line"}], "q": "Solid lines on your side", "pick": {"t": 13.255, "i": 1}}, {"type": "turn", "box": [910, 800, 640], "t": [10.2, 13.055], "fs": 32, "a": 10.2, "b": 13.055, "text": "Your turn"}], "duration": 18.005}
```

