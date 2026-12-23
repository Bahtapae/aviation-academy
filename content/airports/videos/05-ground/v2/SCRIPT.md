# ap-5-v2: Follow the words on the map

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: ap-5-v2
- Module 5, video 2 of 5: How it works
- Title: Follow the words on the map
- Target length: 2:00
- Made: 1:58.405 (118.405 s), 249 words of narration as spoken (251 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: Aviationary Field (KXYZ), Cedar Flats (KXYW), their frequencies and every aircraft call sign in these videos are fictional. Never use these frequencies for a real flight: look them up in the Chart Supplement.
- VERIFY: The calls follow the examples in the Aeronautical Information Manual. Controllers and pilots word things in slightly different ways: a flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Ground answers with a route made of words. Put your finger on the map, and follow it.
- Ground: Runway one eight, taxi via Alpha, hold short of runway two seven.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-3-18, Taxiing_
- It always comes in this order. First, where you are going: runway one eight. Then the road: Alpha. Then the place to stop: before runway two seven. Write it down while you listen: it goes fast.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-3-18, Taxiing_
- Careful with the first part. Runway one eight does not mean that you may drive onto it. It only tells you where you are going. You stop before it. The red sign with the white numbers says: here begins the runway.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-3-18, Taxiing; Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 2-3-8, Mandatory Instruction Signs_
- And how do you find Alpha? Look at the signs. Black, with a yellow letter: you are on it. Yellow, with a black letter and an arrow: it is over there.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 2-3-9, Location Signs; Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 2-3-10, Direction Signs_
- Another one. Now you are at the hangars. Follow the words.
- Ground: Cessna One Seven Two Alpha Victor, runway three six, taxi via Charlie, Alpha, hold short of runway two seven.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-3-18, Taxiing_
- Charlie first, then Alpha: the order is the route. And look: the runway is right in the way. So say all of it back.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-3-18, Taxiing_
- Your turn. You just landed, and you are on Alpha, at Alpha Three. Trace it with your finger.
- Ground: Cessna One Seven Two Alpha Victor, taxi to the T-hangars via Alpha, Charlie, hold short of runway two seven.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-3-18, Taxiing_
- A little way on Alpha, left on Charlie, and stop before the runway. Not sure? Then do not move. Ask.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-3-18, Taxiing_

## Shot list

The pictures are drawn frame by frame from Section 7's own 3D airports and Cessna (no AI footage). Rings show who is transmitting; the speaker badges show who hears it. Airplanes are drawn larger than life where a shot says so. The voices are computer voices (Kokoro), and the radio sound is made by content/flight-planning/videos/tools/sfxlib.py.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 30.07 s | The airport diagram: a ring around the start of runway 18, an orange line along Taxiway Alpha, a red bar before runway 27, each as it is said | "Ground answers with a route made of words. Put your finger on the map, and follow it." "Ground: Runway one eight, taxi via Alpha, hold short of runway two seven." "It always comes in this order. First, where you are going: runway one eight. Then the road: Alpha. Then the place to stop: before runway two seven. Write it down while you listen: it goes fast." |
| 2 | TEACH | 29.57 s | 18.50 s | 3D: your Cessna at the hold line in front of runway 18; the red bar: you stop here | "Careful with the first part. Runway one eight does not mean that you may drive onto it. It only tells you where you are going. You stop before it. The red sign with the white numbers says: here begins the runway." |
| 3 | TEACH | 47.58 s | 12.92 s | Two taxiway signs, drawn large: a black one with a yellow A, and a yellow one with a black C and an arrow | "And how do you find Alpha? Look at the signs. Black, with a yellow letter: you are on it. Yellow, with a black letter and an arrow: it is over there." |
| 4 | TEACH | 59.99 s | 25.43 s | The diagram: from the hangars down Charlie, then along Alpha to runway 36; a red bar where Charlie meets runway 27 | "Another one. Now you are at the hangars. Follow the words." "Ground: Cessna One Seven Two Alpha Victor, runway three six, taxi via Charlie, Alpha, hold short of runway two seven." "Charlie first, then Alpha: the order is the route. And look: the runway is right in the way. So say all of it back." |
| 5 | LIST | 84.93 s | 31.73 s | The diagram with your airplane at Alpha Three; after a pause the route is drawn: Alpha, Charlie, and a red bar before runway 27 | "Your turn. You just landed, and you are on Alpha, at Alpha Three. Trace it with your finger." "Ground: Cessna One Seven Two Alpha Victor, taxi to the T-hangars via Alpha, Charlie, hold short of runway two seven." "A little way on Alpha, left on Charlie, and stop before the runway. Not sure? Then do not move. Ask." |
| 6 | END | 116.16 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"flat": "sky", "cards": [{"type": "dgm", "box": [60, 40, 760], "t": 0.1, "fs": 32, "w": 760, "h": 1000, "view": {"x": -80, "y": 772, "w": 1300}, "you": {"keys": [{"t": 0, "x": -203, "y": 315, "hdg": 90}]}, "route": [{"t": 8.91, "pts": [[-203, 315], [-175, 345], [-120, 380], [-120, 950]], "d": 1.8}], "rings": [{"t": [7.63, 30.075], "x": 0, "y": 1492, "r": 62}], "holds": [{"t": [10.45, 30.075], "x": -120, "y": 955}]}, {"type": "chat", "box": [880, 60, 980], "t": 0.2, "fs": 46, "h": 300}], "words": [{"t": [16.335, 30.075], "text": "1  Where to: runway 18", "xy": [1370, 470], "kind": "big", "fs": 56}, {"t": [18.775, 30.075], "text": "2  Which way: Alpha", "xy": [1370, 610], "kind": "big", "fs": 56, "color": "blue"}, {"t": [20.715, 30.075], "text": "3  Stop before 27", "xy": [1370, 750], "kind": "big", "fs": 56, "color": "green"}], "talk": [{"id": "g1", "who": "gnd", "t0": 7.71, "t1": 12.57, "env": "001599449872763248720010000000048751332216665570577711372000029986145669762147521541132213338942300033", "parts": [{"k": "r", "s": "Runway one eight,"}, {"k": "v", "s": "taxi via Alpha,", "t": 8.87}, {"k": "h", "s": "hold short of runway two seven.", "t": 10.41}], "hl": ["r:hl", "v:hb", "h:hg"], "strip": false}], "duration": 30.425}
```

### Shot 2: TEACH, demo `rxf`

```json
{"cam": {"p": [-79, 1485, 6.5], "t": [-22, 1528, 1.4], "hfov": 62}, "planes": {"you": {"k": 1.35, "keys": [{"t": 0, "p": [-66, 1516.5, 0], "hdg": 90}, {"t": 4.5, "p": [-49.5, 1516.5, 0], "hdg": 90}]}}, "words": [{"t": [7.7, 18.5], "text": "You stop before the runway", "xy": [960, 130], "kind": "big", "fs": 60}], "duration": 18.85}
```

### Shot 3: TEACH, demo `rxf`

```json
{"flat": "sky", "marks": [{"type": "html", "t": [4.48, 12.92], "svg": "<g transform=\"translate(470 420)\"><rect x=\"-110.0\" y=\"165.0\" width=\"26\" height=\"90\" fill=\"#5D6A73\"/><rect x=\"84.0\" y=\"165.0\" width=\"26\" height=\"90\" fill=\"#5D6A73\"/><rect x=\"-150.0\" y=\"-165.0\" width=\"300\" height=\"330\" rx=\"14\" fill=\"#14181B\" stroke=\"#14181B\" stroke-width=\"10\"/><rect x=\"-128.0\" y=\"-143.0\" width=\"256\" height=\"286\" rx=\"6\" fill=\"none\" stroke=\"#FFC72C\" stroke-width=\"10\"/><text y=\"82\" text-anchor=\"middle\" style=\"font:850 230px Archivo;fill:#FFC72C\">A</text></g>"}, {"type": "html", "t": [7.36, 12.92], "svg": "<g transform=\"translate(1450 420)\"><rect x=\"-245.0\" y=\"165.0\" width=\"26\" height=\"90\" fill=\"#5D6A73\"/><rect x=\"219.0\" y=\"165.0\" width=\"26\" height=\"90\" fill=\"#5D6A73\"/><rect x=\"-285.0\" y=\"-165.0\" width=\"570\" height=\"330\" rx=\"14\" fill=\"#FFC72C\" stroke=\"#14181B\" stroke-width=\"10\"/><text y=\"82\" text-anchor=\"middle\" style=\"font:850 230px Archivo;fill:#14181B\">← C</text></g>"}], "words": [{"t": [0.1, 4.38], "text": "How do you find Alpha?", "xy": [960, 540], "kind": "big", "fs": 92}, {"t": [6.46, 12.92], "text": "You are on Alpha", "xy": [470, 720], "kind": "big", "fs": 60}, {"t": [10.36, 12.92], "text": "Charlie is to the left", "xy": [1450, 720], "kind": "big", "fs": 60}], "duration": 13.27}
```

### Shot 4: TEACH, demo `rxf`

```json
{"flat": "sky", "cards": [{"type": "dgm", "box": [60, 40, 760], "t": 0.1, "fs": 32, "w": 760, "h": 1000, "view": {"x": -80, "y": 772, "w": 1300}, "you": {"keys": [{"t": 0, "x": -470, "y": 1180, "hdg": 180}]}, "route": [{"t": 9.93, "pts": [[-470, 1180], [-470, 1050]], "d": 0.6}, {"t": 15.735, "pts": [[-470, 950], [-470, 640], [-120, 640], [-120, 8], [-52, 8]], "d": 3.2, "dash": true}], "rings": [{"t": [8.43, 25.435], "x": 0, "y": 32, "r": 62}], "holds": [{"t": [12.33, 25.435], "x": -470, "y": 1046}]}, {"type": "chat", "box": [880, 60, 980], "t": 0.2, "fs": 46, "h": 430}], "words": [{"t": [15.735, 25.435], "text": "1  Charlie", "xy": [1370, 570], "kind": "big", "fs": 56, "color": "blue"}, {"t": [16.875, 25.435], "text": "2  Alpha", "xy": [1370, 700], "kind": "big", "fs": 56, "color": "blue"}, {"t": [19.155, 25.435], "text": "Runway 27 is in the way", "xy": [1370, 850], "kind": "big", "fs": 56, "color": "no"}], "talk": [{"id": "g2", "who": "gnd", "t0": 6.17, "t1": 14.73, "env": "00128952385497422269552124346357761341750045200000000039965696102442332593023310000000027886033321475550375788844432047883116520000000039986155679965147521542142213329953300043", "parts": [{"k": "n", "s": "Cessna One Seven Two Alpha Victor,"}, {"k": "r", "s": "runway three six,", "t": 8.39}, {"k": "v", "s": "taxi via Charlie, Alpha,", "t": 9.89}, {"k": "h", "s": "hold short of runway two seven.", "t": 12.29}], "hl": ["r:hl", "v:hb", "h:hg"], "strip": false}], "duration": 25.785}
```

### Shot 5: LIST, demo `rxf`

```json
{"flat": "warm", "cards": [{"type": "dgm", "box": [60, 40, 760], "t": 0.1, "fs": 32, "w": 760, "h": 1000, "view": {"x": -250, "y": 880, "w": 680}, "you": {"keys": [{"t": 0, "x": -112, "y": 640, "hdg": 270}]}, "route": [{"t": 22.865, "pts": [[-112, 640], [-120, 640], [-470, 640], [-470, 940]], "d": 2.6}], "holds": [{"t": [25.525, 31.725], "x": -470, "y": 955}], "rings": [{"t": [3.36, 8.48], "x": -112, "y": 640, "r": 78}]}, {"type": "chat", "box": [880, 60, 980], "t": 0.2, "fs": 46, "h": 430}, {"type": "turn", "box": [1030, 560, 680], "t": [17.11, 22.765], "fs": 32, "a": 17.11, "b": 22.765, "text": "Trace the route"}], "words": [{"t": [22.865, 31.725], "text": "1  A little way on Alpha", "xy": [1370, 560], "kind": "big", "fs": 56}, {"t": [24.365, 31.725], "text": "2  Left on Charlie", "xy": [1370, 690], "kind": "big", "fs": 56}, {"t": [25.525, 31.725], "text": "3  Stop before 27", "xy": [1370, 820], "kind": "big", "fs": 56, "color": "green"}, {"t": [27.405, 31.725], "text": "Not sure? Ask.", "xy": [1370, 950], "kind": "big hot", "fs": 56}], "talk": [{"id": "g3", "who": "gnd", "t0": 8.56, "t1": 16.86, "env": "001399423884497432229835211535471577811514800253000000000003898423331241511513333564225533067766840679711421657884243100000000005998625568996612686326541142224429942300043", "parts": [{"k": "x", "s": "Cessna One Seven Two Alpha Victor, taxi to the T-hangars via Alpha, Charlie, hold short of runway two seven."}], "strip": false}], "duration": 32.075}
```

