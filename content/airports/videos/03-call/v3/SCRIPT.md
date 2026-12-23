# ap-3-v3: Listen for your name

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: ap-3-v3
- Module 3, video 3 of 5: Watch it done
- Title: Listen for your name
- Target length: 2:00
- Made: 2:00.001 (120.001 s), 236 words of narration as spoken (241 as captioned, numbers as numerals), mix -16.1 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: Aviationary Field (KXYZ), Cedar Flats (KXYW), their frequencies and every aircraft call sign in these videos are fictional. Never use these frequencies for a real flight: look them up in the Chart Supplement.
- VERIFY: The calls follow the examples in the Aeronautical Information Manual. Controllers and pilots word things in slightly different ways: a flight instructor should check these scripts.
- VERIFY: The short way of writing a clearance (18, A, HS 27) is common practice, not an FAA rule. Every pilot has their own.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- The radio talks all day, and most of it is not for you. So listen for one thing: your name.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-2-4, Aircraft Call Signs_
- Ground: Cessna One Two Seven Alpha Victor, taxi to the T-hangars via Alpha, Charlie.
- Ground: Skyhawk Four Eight Six Lima Mike, hold position.
- Ground: Cessna One Seven Two Alpha Victor, say your position.
- That one was yours. The controller says your name first, so that you know to listen.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-2-4, Aircraft Call Signs_
- When you hear it, catch three things. Which runway. Which way to go. And where to stop. Write them down, short.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-3-18, Taxiing; Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-2-2, Radio Technique_
- Ground: Cessna One Seven Two Alpha Victor, runway one eight, taxi via Alpha, hold short of runway two seven.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-3-18, Taxiing_
- H S means hold short. Now you have everything, on paper. Nothing to remember.
- Your turn. You are at the T-hangars. Get a pencil. Write down what you hear.
- Ground: Cessna One Seven Two Alpha Victor, runway three six, taxi via Charlie, Alpha, hold short of runway two seven.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-3-18, Taxiing_
- Runway three six. Charlie, then Alpha. Hold short of two seven. Did you get all three?
- Missed it? Never guess. Ask for it again. Everyone does.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-4-1, Clearance; 14 CFR 91.123, Compliance with ATC clearances and instructions (eCFR)_
- You: Aviationary Ground, say again, Cessna One Seven Two Alpha Victor.  
  _Source: Pilot/Controller Glossary (FAA, faa.gov online edition, read Dec 22, 2026)_
- And if you only missed one part, ask for that part.  
  _Source: Pilot/Controller Glossary (FAA, faa.gov online edition, read Dec 22, 2026)_
- You: Say again the taxi route, Cessna One Seven Two Alpha Victor.  
  _Source: Pilot/Controller Glossary (FAA, faa.gov online edition, read Dec 22, 2026)_
- Hear your name. Catch the runway, the route, and the stop. Write it down. Then comes the most important part: saying it back.

## Shot list

The pictures are drawn frame by frame from Section 7's own 3D airports and Cessna (no AI footage). Rings show who is transmitting; the speaker badges show who hears it. Airplanes are drawn larger than life where a shot says so. The voices are computer voices (Kokoro), and the radio sound is made by content/flight-planning/videos/tools/sfxlib.py.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 31.31 s | 3D: your Cessna on the ramp; three calls in a row, two for other airplanes and the third for you: your name lights up | "The radio talks all day, and most of it is not for you. So listen for one thing: your name." "Ground: Cessna One Two Seven Alpha Victor, taxi to the T-hangars via Alpha, Charlie." "Ground: Skyhawk Four Eight Six Lima Mike, hold position." "Ground: Cessna One Seven Two Alpha Victor, say your position." "That one was yours. The controller says your name first, so that you know to listen." |
| 2 | TEACH | 30.81 s | 18.77 s | 3D: your Cessna; the controller gives a taxi instruction, and a note sheet fills in: the runway, the taxiway, where to stop | "When you hear it, catch three things. Which runway. Which way to go. And where to stop. Write them down, short." "Ground: Cessna One Seven Two Alpha Victor, runway one eight, taxi via Alpha, hold short of runway two seven." |
| 3 | TEACH | 49.08 s | 37.08 s | An empty note sheet; you hear an instruction and have time to write; then the sheet fills in with the answer | "H S means hold short. Now you have everything, on paper. Nothing to remember." "Your turn. You are at the T-hangars. Get a pencil. Write down what you hear." "Ground: Cessna One Seven Two Alpha Victor, runway three six, taxi via Charlie, Alpha, hold short of runway two seven." "Runway three six. Charlie, then Alpha. Hold short of two seven. Did you get all three?" |
| 4 | TEACH | 85.66 s | 21.53 s | 3D: your Cessna on the ramp asks the controller to repeat the message, then asks for one part only | "Missed it? Never guess. Ask for it again. Everyone does." "You: Aviationary Ground, say again, Cessna One Seven Two Alpha Victor." "And if you only missed one part, ask for that part." "You: Say again the taxi route, Cessna One Seven Two Alpha Victor." |
| 5 | LIST | 106.69 s | 11.57 s | A board: hear your name, catch three things, write it down, say it back | "Hear your name. Catch the runway, the route, and the stop. Write it down. Then comes the most important part: saying it back." |
| 6 | END | 117.75 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"cam": {"p": [-158, 296, 5], "t": [-222, 338, 5], "hfov": 52}, "planes": {"you": {"k": 1.75, "keys": [{"t": 0, "p": [-203, 315, 0], "hdg": 90}]}}, "cards": [{"type": "chat", "box": [830, 90, 1010], "t": 0.2, "fs": 46, "h": 800}], "marks": [{"type": "badge", "t": [22.495, 31.31], "p": "you", "dy": -130, "ok": true}], "talk": [{"id": "g1", "who": "gnd", "t0": 8.988, "t1": 14.688, "env": "00138952386398532433253796463405786145185005520000000000049972233203525043333356422564315876686067981143165888623200043", "parts": [{"k": "x", "s": "Cessna One Two Seven Alpha Victor, taxi to the T-hangars via Alpha, Charlie."}], "color": "#8A949B", "strip": false}, {"id": "g2", "who": "gnd", "t0": 15.692, "t1": 19.232, "env": "0013269874881211988844741122832313443641188731000000001799600442675642100142", "parts": [{"k": "x", "s": "Skyhawk Four Eight Six Lima Mike, hold position."}], "color": "#8A949B", "strip": false}, {"id": "g3", "who": "gnd", "t0": 20.235, "t1": 23.835, "env": "00028941485497422219834104244728881151480036410000000129952572342286563200043", "parts": [{"k": "cs", "s": "Cessna One Seven Two Alpha Victor,"}, {"k": "x", "s": "say your position.", "t": 22.455}], "hl": ["cs:hl"], "strip": false}], "duration": 31.66}
```

### Shot 2: TEACH, demo `rxf`

```json
{"cam": {"p": [-158, 296, 5], "t": [-222, 338, 5], "hfov": 52}, "planes": {"you": {"k": 1.75, "keys": [{"t": 0, "p": [-203, 315, 0], "hdg": 90}]}}, "cards": [{"type": "sheet", "box": [1060, 70, 780], "t": 7.015, "fs": 66, "title": "What you write", "rows": [{"s": "18", "t": 13.428}, {"s": "A", "t": 15.228}, {"s": "HS 27", "t": 17.738}]}], "words": [{"t": [3.575, 7.015], "text": "1  Which runway", "xy": [1400, 260], "kind": "big"}, {"t": [4.595, 7.015], "text": "2  Which way", "xy": [1400, 420], "kind": "big"}, {"t": [5.915, 7.015], "text": "3  Where to stop", "xy": [1400, 580], "kind": "big"}], "talk": [{"id": "g4", "who": "gnd", "t0": 9.828, "t1": 17.588, "env": "0002397316751785222279452124336357651431740054100000000016985499648632099400010000000037775033321577657437792117510000028997245568966126632553033214329943300033", "parts": [{"k": "n", "s": "Cessna One Seven Two Alpha Victor,"}, {"k": "r", "s": "runway one eight,", "t": 12.048}, {"k": "v", "s": "taxi via Alpha,", "t": 13.428}, {"k": "h", "s": "hold short of runway two seven.", "t": 15.228}], "hl": ["r:hl", "v:hb", "h:hg"]}], "duration": 19.12}
```

### Shot 3: TEACH, demo `rxf`

```json
{"flat": "warm", "cards": [{"type": "sheet", "box": [180, 170, 760], "t": [0.1, 8.388], "fs": 92, "title": "HS = hold short", "rows": [{"s": "18", "t": -1}, {"s": "A", "t": -1}, {"s": "HS 27", "t": -1}]}, {"type": "sheet", "box": [180, 170, 760], "t": 10.868, "fs": 92, "title": "Your note", "rows": [{"s": "36", "t": 29.527}, {"s": "C  A", "t": 31.087}, {"s": "HS 27", "t": 32.527}]}, {"type": "turn", "box": [1060, 420, 760], "t": [23.853, 29.427], "fs": 32, "a": 23.853, "b": 29.427, "text": "Write it down"}], "words": [{"t": [14.363, 23.753], "text": "Listen", "xy": [1440, 500], "kind": "big", "fs": 84}], "talk": [{"id": "g5", "who": "gnd", "t0": 15.043, "t1": 23.603, "env": "00128952385497422269552124346357761341750045200000000039965696102442332593023310000000027886033321475550375788844432047883116520000000039986155679965147521542142213329953300043", "parts": [{"k": "n", "s": "Cessna One Seven Two Alpha Victor,"}, {"k": "r", "s": "runway three six,", "t": 17.263}, {"k": "v", "s": "taxi via Charlie, Alpha,", "t": 18.763}, {"k": "h", "s": "hold short of runway two seven.", "t": 21.163}], "strip": false}], "duration": 37.428}
```

### Shot 4: TEACH, demo `rxf`

```json
{"cam": {"p": [-158, 296, 5], "t": [-222, 338, 5], "hfov": 52}, "planes": {"you": {"k": 1.75, "keys": [{"t": 0, "p": [-203, 315, 0], "hdg": 90}]}}, "cards": [{"type": "chat", "box": [830, 150, 1010], "t": 0.2, "fs": 50, "h": 700}], "talk": [{"id": "y1", "who": "you", "t0": 6.348, "t1": 11.268, "env": "0089748896426643431264432222100000005876513222220000000000960298677750047477511466375640441630021110000", "parts": [{"k": "x", "s": "Aviationary Ground, say again, Cessna One Seven Two Alpha Victor."}], "strip": false}, {"id": "y2", "who": "you", "t0": 16.425, "t1": 20.345, "env": "00009895888851253103322222201000000000960498566650057376411466364540431630021110000", "parts": [{"k": "x", "s": "Say again the taxi route, Cessna One Seven Two Alpha Victor."}], "strip": false}], "duration": 21.877}
```

### Shot 5: LIST, demo `wboard`

```json
{"title": "When Ground calls you", "items": [{"t": 1.375, "head": "Hear your name", "big": "1"}, {"t": 2.335, "head": "Runway, route, stop", "big": "2"}, {"t": 5.055, "head": "Write it down", "big": "3"}, {"t": 9.235, "head": "Say it back", "big": "4"}], "cols": 2, "flat": "sky", "duration": 11.916}
```

