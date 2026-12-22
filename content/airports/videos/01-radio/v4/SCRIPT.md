# ap-1-v4: The radio, knob by knob

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: ap-1-v4
- Module 1, video 4 of 5: Watch it done
- Title: The radio, knob by knob
- Target length: 2:00
- Made: 1:56.615 (116.615 s), 239 words of narration as spoken (241 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: Aviationary Field (KXYZ), Cedar Flats (KXYW), their frequencies and every aircraft call sign in these videos are fictional. Never use these frequencies for a real flight: look them up in the Chart Supplement.
- VERIFY: The calls follow the examples in the Aeronautical Information Manual. Controllers and pilots word things in slightly different ways: a flight instructor should check these scripts.
- VERIFY: Radio panels differ from airplane to airplane. The panel in this video is a drawing of a common layout: learn the real one with your instructor and the airplane's manual.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Here are the radios, in the middle of the Cessna's panel. Yours may look different, but almost all of them work the same way.
- Look at one radio. It shows two numbers. The big one is active: that is the frequency you are using now. This is Ground. The other one is standby. It waits, and does nothing yet.  
  _Source: Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area of Operation III, Task A, Communications, Light Signals, and Runway Lighting Systems_
- You are on Ground, and you want Tower. Turn this knob until standby shows one one eight point three. You are still on Ground.  
  _Source: Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area of Operation III, Task A, Communications, Light Signals, and Runway Lighting Systems_
- Then press swap. The two numbers trade places. Now you are on Tower. Ground waits in standby, in case you need it again.  
  _Source: Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area of Operation III, Task A, Communications, Light Signals, and Runway Lighting Systems_
- Tower: Skylane Niner Three Kilo Echo, runway one eight, cleared to land.
- Most trainers have two radios. The buttons marked microphone choose which one you talk on. The listen buttons choose which ones you hear. You can hear both at once.
- Here is the classic mistake: Tower is in the second radio, but the microphone is on the first. You are talking to the wrong people.
- Your turn. You are on Tower. You want the airport's weather recording, on one two five point six five. What do you do?
- Dial it into standby. Then swap.  
  _Source: Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area of Operation III, Task A, Communications, Light Signals, and Runway Lighting Systems_
- ATIS: Aviationary Field information Kilo. One six five three Zulu.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-1-13, Automatic Terminal Information Service (ATIS)_
- Last, the volume. Turn it up until voices are clear, before you need them.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-2-2, Radio Technique_
- So: active is where you are. Standby is where you go next. Swap takes you there.

## Shot list

The pictures are drawn frame by frame from Section 7's own 3D airports and Cessna (no AI footage). Rings show who is transmitting; the speaker badges show who hears it. Airplanes are drawn larger than life where a shot says so. The voices are computer voices (Kokoro), and the radio sound is made by content/flight-planning/videos/tools/sfxlib.py.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 11.42 s | 3D from the seat: the view moves from the runway ahead down to the radios in the panel | "Here are the radios, in the middle of the Cessna's panel. Yours may look different, but almost all of them work the same way." |
| 2 | TEACH | 10.92 s | 41.70 s | One radio, drawn large: the active and standby windows, the tuning knob turning, the swap button pressed and the numbers trading places | "Look at one radio. It shows two numbers. The big one is active: that is the frequency you are using now. This is Ground. The other one is standby. It waits, and does nothing yet." "You are on Ground, and you want Tower. Turn this knob until standby shows one one eight point three. You are still on Ground." "Then press swap. The two numbers trade places. Now you are on Tower. Ground waits in standby, in case you need it again." "Tower: Skylane Niner Three Kilo Echo, runway one eight, cleared to land." |
| 3 | TEACH | 52.12 s | 25.34 s | Both radios and the audio panel under them: the microphone buttons, then the listen buttons, then the mistake, marked in red | "Most trainers have two radios. The buttons marked microphone choose which one you talk on. The listen buttons choose which ones you hear. You can hear both at once." "Here is the classic mistake: Tower is in the second radio, but the microphone is on the first. You are talking to the wrong people." |
| 4 | TEACH | 76.95 s | 23.96 s | One radio on the Tower frequency and a ring that runs down while you think; then the answer: standby, swap, and the recording is heard | "Your turn. You are on Tower. You want the airport's weather recording, on one two five point six five. What do you do?" "Dial it into standby. Then swap." "ATIS: Aviationary Field information Kilo. One six five three Zulu." |
| 5 | TEACH | 100.41 s | 14.46 s | One radio, drawn large: the volume knob turns up; then active, standby and swap light up one more time | "Last, the volume. Turn it up until voices are clear, before you need them." "So: active is where you are. Standby is where you go next. Swap takes you there." |
| 6 | END | 114.36 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"cam": {"seat": true, "pose": [-120, 700, 0, 0], "yaw": 0, "pitch": -5, "hfov": 74}, "planes": {}, "cams": [{"t0": 1.4, "t1": 4.4, "yaw": 27, "pitch": -27, "hfov": 34}], "radioAt": [{"t": 0, "com1": {"act": "", "sby": ""}, "com2": {"act": "", "sby": ""}}], "ss": 1, "cabin": 4.5, "marks": [{"type": "ring", "t": [4.24, 11.42], "p": {"xy": [960, 640]}, "r": 330, "ry": 430}], "duration": 11.77}
```

### Shot 2: TEACH, demo `rxf`

```json
{"flat": "sky", "cards": [{"type": "com", "box": [90, 220, 1740], "t": 0.2, "fs": 32, "radios": 1, "audio": false, "st": {"com1": {"act": "121.70", "sby": ""}, "com2": {"act": "", "sby": ""}, "mic": 1, "rx": [1]}, "keys": [{"t": 9.36, "set": {"com1": {"act": "121.70"}}}, {"t": 23.415, "set": {"com1": {"sby": "118.30"}}, "press": "tune1"}, {"t": 27.11, "flip": 1}], "hot": [{"t": [4.48, 10.76], "k": "act1"}, {"t": [10.76, 16.335], "k": "sby1"}, {"t": [18.775, 23.515], "k": "tune1"}, {"t": [23.515, 26.13], "k": "act1"}, {"t": [27.11, 27.35], "k": "flip1"}, {"t": [29.51, 30.99], "k": "act1"}, {"t": [30.99, 36.105], "k": "sby1"}]}], "words": [{"t": [4.48, 10.76], "text": "Active: in use now", "xy": [960, 880], "kind": "big"}, {"t": [10.76, 16.335], "text": "Standby: waiting", "xy": [960, 880], "kind": "big"}, {"t": [18.775, 23.515], "text": "Dial it into standby", "xy": [960, 880], "kind": "big"}, {"t": [23.515, 26.13], "text": "Still on Ground", "xy": [960, 880], "kind": "big", "color": "green"}, {"t": [27.11, 29.51], "text": "Swap", "xy": [960, 880], "kind": "big"}, {"t": [29.51, 30.99], "text": "You are on Tower", "xy": [960, 880], "kind": "big", "color": "blue"}, {"t": [30.99, 36.105], "text": "Ground waits", "xy": [960, 880], "kind": "big", "color": "green"}, {"t": [36.105, 41.695], "text": "You hear Tower", "xy": [960, 880], "kind": "big", "color": "blue"}], "talk": [{"id": "p1", "who": "twr", "t0": 36.185, "t1": 40.405, "env": "00002988879866676667301275201237698357205865410189665874475326520110326661254554331110034", "parts": [{"k": "x", "s": "Skylane Niner Three Kilo Echo, runway one eight, cleared to land."}], "strip": false}], "duration": 42.045}
```

### Shot 3: TEACH, demo `rxf`

```json
{"flat": "sky", "cards": [{"type": "com", "box": [280, 60, 1360], "t": 0.2, "fs": 32, "st": {"com1": {"act": "121.70", "sby": ""}, "com2": {"act": "118.30", "sby": ""}, "mic": 1, "rx": [1]}, "keys": [{"t": 11.44, "set": {"rx": [1, 2]}}], "tx": [[21.635, 25.335]], "hot": [{"t": [2.92, 3.78], "k": "com1"}, {"t": [2.92, 3.78], "k": "com2"}, {"t": [3.78, 8.1], "k": "mic"}, {"t": [8.1, 14.455], "k": "rx"}, {"t": [16.375, 25.335], "k": "act2"}, {"t": [18.835, 25.335], "k": "mic1"}]}], "words": [{"t": [3.78, 8.1], "text": "MIC: which radio you talk on", "xy": [960, 980], "kind": "big"}, {"t": [8.1, 14.455], "text": "LISTEN: which ones you hear", "xy": [960, 980], "kind": "big"}, {"t": [21.635, 25.335], "text": "Wrong radio, wrong people", "xy": [960, 980], "kind": "big", "color": "no"}], "duration": 25.685}
```

### Shot 4: TEACH, demo `rxf`

```json
{"flat": "warm", "cards": [{"type": "com", "box": [230, 150, 1460], "t": 0.2, "fs": 32, "radios": 1, "audio": false, "st": {"com1": {"act": "118.30", "sby": ""}}, "keys": [{"t": 16.075, "set": {"com1": {"sby": "125.65"}}, "press": "tune1"}, {"t": 17.215, "flip": 1}], "hot": [{"t": [14.895, 16.475], "k": "tune1"}, {"t": [17.215, 18.39], "k": "flip1"}, {"t": [18.39, 23.96], "k": "act1"}]}, {"type": "turn", "box": [480, 640, 960], "t": [9.94, 14.895], "fs": 32, "a": 9.94, "b": 14.895, "text": "What do you do?"}], "words": [{"t": [18.39, 23.96], "text": "The weather recording", "xy": [960, 760], "kind": "big"}], "talk": [{"id": "r1", "who": "atis", "t0": 18.47, "t1": 22.67, "env": "00696267962236664006981531355772232005767640000000000048852081110787700146540387585300043", "parts": [{"k": "x", "s": "Aviationary Field information Kilo. One six five three Zulu."}], "strip": false}], "duration": 24.31}
```

### Shot 5: TEACH, demo `rxf`

```json
{"flat": "sky", "cards": [{"type": "com", "box": [90, 220, 1740], "t": 0.2, "fs": 32, "radios": 1, "audio": false, "st": {"com1": {"act": "118.30", "sby": "121.70"}, "vol1": 0.25}, "keys": [{"t": 2.9, "set": {"vol1": 0.55}}, {"t": 3.8, "set": {"vol1": 0.8}}, {"t": 12.275, "flip": 1}], "hot": [{"t": [2.5, 7.575], "k": "vol1"}, {"t": [8.175, 9.575], "k": "act1"}, {"t": [9.575, 11.775], "k": "sby1"}, {"t": [11.775, 14.455], "k": "flip1"}]}], "words": [{"t": [2.5, 7.575], "text": "Volume up, before you need it", "xy": [960, 880], "kind": "big"}, {"t": [8.175, 9.575], "text": "Active: where you are", "xy": [960, 880], "kind": "big"}, {"t": [9.575, 11.775], "text": "Standby: where you go next", "xy": [960, 880], "kind": "big"}, {"t": [11.775, 14.455], "text": "Swap: takes you there", "xy": [960, 880], "kind": "big"}], "duration": 14.805}
```

