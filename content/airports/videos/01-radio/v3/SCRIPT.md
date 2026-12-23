# ap-1-v3: Frequencies: who hears you

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: ap-1-v3
- Module 1, video 3 of 5: How it works
- Title: Frequencies: who hears you
- Target length: 2:00
- Made: 1:57.440 (117.44 s), 251 words of narration as spoken (257 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.4 dBTP

## VERIFY

- VERIFY: Aviationary Field (KXYZ), Cedar Flats (KXYW), their frequencies and every aircraft call sign in these videos are fictional. Never use these frequencies for a real flight: look them up in the Chart Supplement.
- VERIFY: The calls follow the examples in the Aeronautical Information Manual. Controllers and pilots word things in slightly different ways: a flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- These are the radios in the Cessna. Each one is set to a number. The number is called a frequency. Think of it as a channel. Change the number, and you change the channel.  
  _Source: Pilot/Controller Glossary (FAA, faa.gov online edition, read Dec 22, 2026)_
- Everyone on the same number hears everyone else. Here are two: one for Ground, and one for Tower. You are on Ground right now. So is this pilot.  
  _Source: Pilot/Controller Glossary (FAA, faa.gov online edition, read Dec 22, 2026)_
- Cessna 127AV: Aviationary Ground, Cessna One Two Seven Alpha Victor, at the fuel island, ready to taxi.
- You heard that. The people on Tower heard nothing. Now, change your number to Tower.
- Skylane 93KE: Aviationary Tower, Skylane Niner Three Kilo Echo, left downwind, runway one eight.
- New number, new conversation. And you no longer hear Ground, even though they are still talking.
- Why split them up? Because only one person can talk at a time. So Ground takes the airplanes that are taxiing. Tower takes the runways, and the airplanes flying nearby.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-3-14, Communications_
- You say a frequency one digit at a time, with the word point. This is Ground.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-2-8, Figures_
- Ground: One two one point seven.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-2-8, Figures_
- And this is Tower.
- Tower: One one eight point three.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-2-8, Figures_
- These radio waves travel in a straight line. A hill can block them. So can the curve of the earth. Down low and far away, you may hear nobody.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-2-2, Radio Technique_
- Climb, and the line is clear. The higher you are, the farther away you can talk and hear.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-2-2, Radio Technique_
- So if you call and hear nobody, ask: is the number right? Is the volume up? Am I too low, or too far away?  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-2-2, Radio Technique_

## Shot list

The pictures are drawn frame by frame from Section 7's own 3D airports and Cessna (no AI footage). Rings show who is transmitting; the speaker badges show who hears it. Airplanes are drawn larger than life where a shot says so. The voices are computer voices (Kokoro), and the radio sound is made by content/flight-planning/videos/tools/sfxlib.py.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 15.34 s | 3D from the seat: the radios in the panel, close up, with their orange numbers; the first radio is circled | "These are the radios in the Cessna. Each one is set to a number. The number is called a frequency. Think of it as a channel. Change the number, and you change the channel." |
| 2 | TEACH | 14.84 s | 40.40 s | Two bands, one for each frequency, with everyone on them as name tags; a call fills only its own band. You move from the Ground band to the Tower band and hear different people | "Everyone on the same number hears everyone else. Here are two: one for Ground, and one for Tower. You are on Ground right now. So is this pilot." "Cessna 127AV: Aviationary Ground, Cessna One Two Seven Alpha Victor, at the fuel island, ready to taxi." "You heard that. The people on Tower heard nothing. Now, change your number to Tower." "Skylane 93KE: Aviationary Tower, Skylane Niner Three Kilo Echo, left downwind, runway one eight." "New number, new conversation. And you no longer hear Ground, even though they are still talking." |
| 3 | TEACH | 54.74 s | 15.86 s | 3D: the airport from above; the ramp and taxiways light up green for Ground, then the runways and the air around light up blue for Tower | "Why split them up? Because only one person can talk at a time. So Ground takes the airplanes that are taxiing. Tower takes the runways, and the airplanes flying nearby." |
| 4 | TEACH | 70.10 s | 15.34 s | The Ground and Tower frequencies in big digits, each one lighting up as it is said | "You say a frequency one digit at a time, with the word point. This is Ground." "Ground: One two one point seven." "And this is Tower." "Tower: One one eight point three." |
| 5 | TEACH | 84.94 s | 20.39 s | A drawing from the side: the tower's antenna, a hill, and your airplane behind it. Down low the radio line hits the hill; as you climb, it clears | "These radio waves travel in a straight line. A hill can block them. So can the curve of the earth. Down low and far away, you may hear nobody." "Climb, and the line is clear. The higher you are, the farther away you can talk and hear." |
| 6 | TEACH | 104.83 s | 10.86 s | 3D: your Cessna on the ramp; three checks appear beside it | "So if you call and hear nobody, ask: is the number right? Is the volume up? Am I too low, or too far away?" |
| 7 | END | 115.19 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"cam": {"seat": true, "pose": [-203, 315, 0, 90], "yaw": 27, "pitch": -29, "hfov": 30}, "planes": {}, "radioAt": [{"t": 0, "com1": {"act": "121.70", "sby": ""}, "com2": {"act": "", "sby": ""}}], "cabin": 4.5, "words": [{"t": [7.58, 15.34], "text": "Frequency", "xy": [560, 130], "kind": "big"}], "marks": [{"type": "ring", "t": [4.94, 15.34], "p": {"xy": [930, 600]}, "r": 310, "ry": 92}], "duration": 15.69}
```

### Shot 2: TEACH, demo `rxf`

```json
{"flat": "sky", "cards": [{"type": "lanes", "box": [80, 150, 1760], "t": 0.2, "fs": 32, "w": 1760, "h": 700, "lanes": [{"name": "Ground", "tone": "green", "freq": "121.7", "ft": 99}, {"name": "Tower", "tone": "blue", "freq": "118.3", "ft": 99}], "tok": [{"id": "gnd", "lane": 0, "x": 0.06, "name": "Controller"}, {"id": "you", "lane": 0, "x": 0.44}, {"id": "oth", "lane": 0, "x": 0.84}, {"id": "twr", "lane": 1, "x": 0.06, "name": "Controller"}, {"id": "p2", "lane": 1, "x": 0.84, "name": "Skylane 93KE"}], "lh": 318, "moves": [{"t": 23.84, "id": "you", "lane": 1}]}], "words": [{"t": [1.52, 13.175], "text": "Same number: everyone hears everyone", "xy": [960, 950], "kind": "big"}, {"t": [21.04, 23.1], "text": "Tower heard nothing", "xy": [960, 950], "kind": "big"}, {"t": [32.52, 40.4], "text": "New number, new conversation", "xy": [960, 950], "kind": "big"}], "talk": [{"id": "o1", "who": "oth", "t0": 13.255, "t1": 19.035, "env": "1038836998446777862698766531101881047567541334421296355467315317301665200052230237996676545321100773421214566110232100241", "parts": [{"k": "x", "s": "Aviationary Ground, Cessna One Two Seven Alpha Victor, at the fuel island, ready to taxi."}], "lane": 0, "strip": false}, {"id": "p1", "who": "p2", "t0": 26.535, "t1": 31.515, "env": "004952478453488721589874211137997765577765113630123679648603764216820049885454111187546852574236310000241", "parts": [{"k": "x", "s": "Aviationary Tower, Skylane Niner Three Kilo Echo, left downwind, runway one eight."}], "name": "Skylane 93KE", "lane": 1, "strip": false}], "duration": 40.75}
```

### Shot 3: TEACH, demo `rxf`

```json
{"cam": {"p": [-800, -330, 430], "t": [-60, 640, 0], "hfov": 54}, "planes": {"you": {"k": 5.5, "keys": [{"t": 0, "p": [-120, 330, 0], "hdg": 0}, {"t": 18, "p": [-120, 560, 0], "hdg": 0}]}, "p2": {"k": 5.5, "keys": [{"t": 0, "p": [330, 120, 150], "hdg": 0}, {"t": 18, "p": [330, 900, 150], "hdg": 0}]}}, "marks": [{"type": "path", "t": [6.44, 15.86], "path": [[-150, 380, 0], [-120, 380, 0], [-120, 1540, 0]], "straight": true, "color": "green", "w": 14, "dur": 1.2}, {"type": "path", "t": [6.44, 15.86], "path": [[-120, 380, 0], [-120, 0, 0]], "straight": true, "color": "green", "w": 14, "dur": 0.8}, {"type": "path", "t": [9.68, 15.86], "path": [[0, 0, 0], [0, 1524, 0]], "straight": true, "color": "blue", "w": 20, "dur": 0.8}, {"type": "path", "t": [9.68, 15.86], "path": [[-560, 1000, 0], [400, 1000, 0]], "straight": true, "color": "blue", "w": 18, "dur": 0.8}], "words": [{"t": [6.44, 15.86], "text": "Ground", "p": [-250, 300, 0], "dy": -130, "color": "green", "kind": "big"}, {"t": [9.68, 15.86], "text": "Tower", "p": "p2", "dy": -110, "color": "blue", "kind": "big"}], "duration": 16.21}
```

### Shot 4: TEACH, demo `rxf`

```json
{"flat": "warm", "words": [{"t": [0.1, 15.335], "text": "One digit at a time", "xy": [960, 170], "kind": "big"}], "cards": [{"type": "digits", "box": [100, 330, 1720], "t": 0.2, "fs": 140, "sets": [{"t": 5.98, "items": [{"d": "1", "w": "One", "t": 7.93}, {"d": "2", "w": "two", "t": 8.55}, {"d": "1", "w": "one", "t": 8.83}, {"d": ".", "w": "point", "t": 8.97, "sep": true}, {"d": "7", "w": "seven", "t": 9.31}], "label": "Ground"}, {"t": 10.675, "items": [{"d": "1", "w": "One", "t": 12.505}, {"d": "1", "w": "one", "t": 13.045}, {"d": "8", "w": "eight", "t": 13.205}, {"d": ".", "w": "point", "t": 13.405, "sep": true}, {"d": "3", "w": "three", "t": 13.645}], "label": "Tower"}]}], "talk": [{"id": "d2", "who": "gnd", "t0": 8.01, "t1": 9.67, "env": "00159942446432697423496302329953410034", "parts": [{"k": "x", "s": "One two one point seven."}], "strip": false}, {"id": "d4", "who": "twr", "t0": 12.585, "t1": 14.045, "env": "0017985479761773015851037632110034", "parts": [{"k": "x", "s": "One one eight point three."}], "strip": false}], "duration": 15.685}
```

### Shot 5: TEACH, demo `rxf`

```json
{"flat": "sky", "cards": [{"type": "sight", "t": -1, "box": [0, 0, 1920], "fs": 40, "h": 990, "full": true, "still": true, "lift": 150, "alt": [[0, 0], [13.335, 1, 2.4]], "on": [3.0, 20.395]}], "words": [{"t": [4.44, 13.335], "text": "Blocked", "xy": [700, 140], "kind": "big", "color": "no"}, {"t": [15.155, 20.395], "text": "Higher reaches farther", "xy": [700, 140], "kind": "big", "color": "ok"}], "duration": 20.745}
```

### Shot 6: TEACH, demo `rxf`

```json
{"cam": {"p": [-158, 296, 5], "t": [-222, 338, 5], "hfov": 52}, "planes": {"you": {"k": 1.75, "keys": [{"t": 0, "p": [-203, 315, 0], "hdg": 90}]}}, "cards": [{"type": "terms", "box": [980, 330, 840], "t": 3.96, "fs": 56, "items": [{"t": 3.96, "head": "Right number?"}, {"t": 5.4, "head": "Volume up?"}, {"t": 6.94, "head": "Too low, too far?"}]}], "talk": [{"id": "q", "who": "you", "t0": 2.08, "t1": 3.66, "parts": [], "strip": false}], "duration": 11.21}
```

