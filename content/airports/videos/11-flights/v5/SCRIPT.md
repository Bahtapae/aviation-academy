# ap-11-v5: Your turn: you talk, all the way

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: ap-11-v5
- Module 11, video 5 of 5: Your turn
- Title: Your turn: you talk, all the way
- Target length: 2:00
- Made: 2:02.033 (122.033 s), 206 words of narration as spoken (212 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.6 dBTP

## VERIFY

- VERIFY: Aviationary Field (KXYZ), Cedar Flats (KXYW), their frequencies and every aircraft call sign in these videos are fictional. Never use these frequencies for a real flight: look them up in the Chart Supplement.
- VERIFY: The calls follow the examples in the Aeronautical Information Manual. Controllers and pilots word things in slightly different ways: a flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Now you are the pilot. I tell you where you are. You talk. Then you hear how it could sound. One. You are at the main ramp, ready, with information Kilo. Call Ground.
- You: Aviationary Ground, Cessna One Seven Two Alpha Victor, student pilot, at the main ramp, ready to taxi, with information Kilo.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-3-18, Taxiing; Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-2-4, Aircraft Call Signs_
- Two. Ground answers. Say it back.
- Ground: Cessna One Seven Two Alpha Victor, Aviationary Ground, runway one eight, taxi via Alpha, hold short of runway two seven.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-3-18, Taxiing_
- You: Runway one eight, taxi via Alpha, hold short of runway two seven, Cessna One Seven Two Alpha Victor.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-3-18, Taxiing_
- Three. You are flying.
- Approach: Cessna One Seven Two Alpha Victor, traffic, two o'clock, three miles, a Skylane.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-1-15, Radar Traffic Information Service_
- You look, and you do not see it.
- You: Negative contact, Cessna One Seven Two Alpha Victor.  
  _Source: Pilot/Controller Glossary (FAA, faa.gov online edition, read Dec 22, 2026)_
- Four. Cedar Flats, no tower. You are ten miles south, at three thousand five hundred. You want runway one five.
- You: Cedar Flats traffic, Cessna One Seven Two Alpha Victor, one zero miles south, three thousand five hundred, inbound for landing runway one five, Cedar Flats.  
  _Source: Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 22, 2026), 4-1-9, Traffic Advisory Practices at Airports Without Operating Control Towers_
- You can do this. In the first video, it was only noise. Now it is a language, and you speak it. Next, open Study. The same airports are waiting for you.

## Shot list

The pictures are drawn frame by frame from Section 7's own 3D airports and Cessna (no AI footage). Rings show who is transmitting; the speaker badges show who hears it. Airplanes are drawn larger than life where a shot says so. The voices are computer voices (Kokoro), and the radio sound is made by content/flight-planning/videos/tools/sfxlib.py.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 31.10 s | 3D: your Cessna on the ramp; a ring runs down, then the call is heard | "Now you are the pilot. I tell you where you are. You talk. Then you hear how it could sound. One. You are at the main ramp, ready, with information Kilo. Call Ground." "You: Aviationary Ground, Cessna One Seven Two Alpha Victor, student pilot, at the main ramp, ready to taxi, with information Kilo." |
| 2 | LIST | 30.60 s | 28.90 s | The airport diagram with your airplane on the ramp; Ground gives the route; a ring runs down, then the read-back is heard and the route is drawn | "Two. Ground answers. Say it back." "Ground: Cessna One Seven Two Alpha Victor, Aviationary Ground, runway one eight, taxi via Alpha, hold short of runway two seven." "You: Runway one eight, taxi via Alpha, hold short of runway two seven, Cessna One Seven Two Alpha Victor." |
| 3 | LIST | 59.00 s | 19.35 s | 3D: your Cessna in the air; Approach warns you; a ring runs down, then: negative contact | "Three. You are flying." "Approach: Cessna One Seven Two Alpha Victor, traffic, two o'clock, three miles, a Skylane." "You look, and you do not see it." "You: Negative contact, Cessna One Seven Two Alpha Victor." |
| 4 | LIST | 77.85 s | 29.76 s | A map with a circle ten miles around Cedar Flats: you come from the south; your distance, height and runway stand beside it; a ring runs down, then the call | "Four. Cedar Flats, no tower. You are ten miles south, at three thousand five hundred. You want runway one five." "You: Cedar Flats traffic, Cessna One Seven Two Alpha Victor, one zero miles south, three thousand five hundred, inbound for landing runway one five, Cedar Flats." |
| 5 | LIST | 107.11 s | 13.16 s | 3D: your Cessna on the ramp in front of the tower; the words: you speak it now; next: Study | "You can do this. In the first video, it was only noise. Now it is a language, and you speak it. Next, open Study. The same airports are waiting for you." |
| 6 | END | 119.77 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"cam": {"p": [-158, 296, 5], "t": [-222, 338, 5], "hfov": 52}, "planes": {"you": {"k": 1.75, "keys": [{"t": 0, "p": [-203, 315, 0], "hdg": 90}]}}, "cards": [{"type": "turn", "box": [980, 110, 880], "t": [13.2, 20.95], "fs": 32, "a": 13.2, "b": 20.95, "text": "1  Call Ground"}], "talk": [{"id": "y1", "who": "you", "t0": 21.13, "t1": 30.35, "env": "008975789642664344126433222320000000009502887787730076487411667577620623500121100000000028686111755343000007099777787645532100000000197652401165220031110000007688609876642433112552111110000", "parts": [{"k": "x", "s": "Aviationary Ground, Cessna One Seven Two Alpha Victor, student pilot, at the main ramp, ready to taxi, with information Kilo."}]}], "duration": 31.45}
```

### Shot 2: LIST, demo `rxf`

```json
{"flat": "sky", "cards": [{"type": "dgm", "box": [60, 40, 760], "t": 0.1, "fs": 32, "w": 760, "h": 1000, "view": {"x": -80, "y": 772, "w": 1300}, "route": [{"t": 21.93, "d": 1.6, "pts": [[-203, 315], [-175, 345], [-120, 380], [-120, 950]]}], "holds": [{"t": [23.37, 28.9], "x": -120, "y": 962}], "you": {"keys": [{"t": 0, "x": -203, "y": 315, "hdg": 90}]}}, {"type": "chat", "box": [880, 60, 980], "t": 0.2, "fs": 46, "h": 640}, {"type": "turn", "box": [880, 740, 980], "t": [13.46, 20.71], "fs": 32, "a": 13.46, "b": 20.71, "text": "2  Say it back"}], "talk": [{"id": "g1", "who": "gnd", "t0": 3.61, "t1": 13.21, "env": "00137952277268622226954312433645766134164004520000000098614387465334552048877642001000000002996569847753069610010000000027775033221157765750677711472000000139986255669955137521541142214429952300043", "parts": [{"k": "x", "s": "Cessna One Seven Two Alpha Victor, Aviationary Ground, runway one eight, taxi via Alpha, hold short of runway two seven."}], "strip": false}, {"id": "y2", "who": "you", "t0": 20.89, "t1": 28.15, "env": "005999888874665166210100000000148511165274445354520132100000079763227768138776543125540054022210000000007820687778730076486321666365510513500111100000", "parts": [{"k": "x", "s": "Runway one eight, taxi via Alpha, hold short of runway two seven, Cessna One Seven Two Alpha Victor."}], "strip": false}], "duration": 29.25}
```

### Shot 3: LIST, demo `rxf`

```json
{"cam": {"p": [-330, -2600, 440], "t": [-170, -2380, 425], "hfov": 58}, "planes": {"you": {"k": 1.9, "keys": [{"t": 0, "p": [-317, -2546.5, 434], "hdg": 116}, {"t": 24, "p": [-309, -2552.5, 435], "hdg": 116}]}}, "cards": [{"type": "turn", "box": [1010, 140, 850], "t": [10.45, 14.7], "fs": 32, "a": 10.45, "b": 14.7, "text": "3  Answer"}], "talk": [{"id": "g2", "who": "app", "t0": 2.63, "t1": 7.93, "env": "000078206767886401965861248953666017155003754202457640670101238897034866401002788777555555123311165554322110043", "parts": [{"k": "x", "s": "Cessna One Seven Two Alpha Victor, traffic, two o'clock, three miles, a Skylane."}]}, {"id": "y3", "who": "you", "t0": 14.88, "t1": 18.6, "env": "0049983834601144332122110010000000095049756663057375411556364530431620021110000", "parts": [{"k": "x", "s": "Negative contact, Cessna One Seven Two Alpha Victor."}]}], "duration": 19.7}
```

### Shot 4: LIST, demo `rxf`

```json
{"flat": "sky", "marks": [{"type": "html", "t": [0.05, 29.76], "svg": "<rect x=\"60\" y=\"50\" width=\"1080\" height=\"980\" rx=\"22\" fill=\"#CFE3B4\"/><clipPath id=\"mp\"><rect x=\"60\" y=\"50\" width=\"1080\" height=\"980\" rx=\"22\"/></clipPath><g clip-path=\"url(#mp)\"><rect x=\"92\" y=\"99\" width=\"281\" height=\"216\" fill=\"#BFD9A0\"/><rect x=\"730\" y=\"148\" width=\"324\" height=\"196\" fill=\"#DCE9BE\"/><rect x=\"168\" y=\"658\" width=\"259\" height=\"294\" fill=\"#DCE9BE\"/><rect x=\"794\" y=\"697\" width=\"302\" height=\"255\" fill=\"#BFD9A0\"/><rect x=\"492\" y=\"814\" width=\"216\" height=\"196\" fill=\"#E9E3BD\"/><circle cx=\"620\" cy=\"560\" r=\"360\" fill=\"none\" stroke=\"#1D5FA8\" stroke-width=\"5\" stroke-dasharray=\"6 16\" stroke-linecap=\"round\"/><line x1=\"589\" y1=\"506\" x2=\"651\" y2=\"614\" stroke=\"#14181B\" stroke-width=\"17\"/><line x1=\"592\" y1=\"512\" x2=\"648\" y2=\"608\" stroke=\"#fff\" stroke-width=\"3\" stroke-dasharray=\"12 9\"/><rect x=\"490\" y=\"453\" width=\"260\" height=\"48\" rx=\"9\" fill=\"#fff\"/><text x=\"620\" y=\"489\" text-anchor=\"middle\" style=\"font:800 34px Archivo;fill:#14181B\">Cedar Flats</text></g><circle cx=\"130\" cy=\"142\" r=\"46\" fill=\"#fff\" stroke=\"#14181B\" stroke-width=\"5\"/><path d=\"M130 104 L143 130 L117 130Z\" fill=\"#FF5E1A\"/><text x=\"130\" y=\"168\" text-anchor=\"middle\" style=\"font:850 40px Archivo;fill:#14181B\">N</text>"}, {"type": "html", "t": [3.64, 29.76], "svg": "<rect x=\"755\" y=\"191\" width=\"255\" height=\"66\" rx=\"10\" fill=\"#fff\" stroke=\"#1D5FA8\" stroke-width=\"5\"/><text x=\"882\" y=\"242\" text-anchor=\"middle\" style=\"font:800 46px Archivo;fill:#1D5FA8\">10 miles</text>"}, {"type": "sprite", "t": [0.05, 29.76], "svg": "<g transform=\"scale(1.0)\"><path d=\"M0 -46 C5 -46 7 -38 7 -28 L7 -16 L58 -11 L58 3 L7 7 L4 34 L20 41 L20 49 L-20 49 L-20 41 L-4 34 L-7 7 L-58 3 L-58 -11 L-7 -16 L-7 -28 C-7 -38 -5 -46 0 -46Z\" fill=\"#FF5E1A\" stroke=\"#fff\" stroke-width=\"12\" stroke-linejoin=\"round\" paint-order=\"stroke\"/><path d=\"M0 -46 C5 -46 7 -38 7 -28 L7 -16 L58 -11 L58 3 L7 7 L4 34 L20 41 L20 49 L-20 49 L-20 41 L-4 34 L-7 7 L-58 3 L-58 -11 L-7 -16 L-7 -28 C-7 -38 -5 -46 0 -46Z\" fill=\"#FF5E1A\" stroke=\"#14181B\" stroke-width=\"3.5\" stroke-linejoin=\"round\"/></g>", "keys": [{"t": 0.1, "x": 620.0, "y": 956.0, "rot": 0}, {"t": 29.76, "x": 620.0, "y": 898.4, "rot": 0}]}], "words": [{"t": [3.64, 17.37], "text": "10 miles south", "xy": [1535, 240], "kind": "big", "fs": 58}, {"t": [5.14, 17.37], "text": "3,500 feet", "xy": [1535, 370], "kind": "big", "fs": 58}, {"t": [7.56, 17.37], "text": "Runway 15", "xy": [1535, 500], "kind": "big", "fs": 58}], "cards": [{"type": "chat", "box": [1190, 60, 690], "t": 0.2, "fs": 42, "h": 900}, {"type": "turn", "box": [1190, 720, 690], "t": [9.22, 17.47], "fs": 32, "a": 9.22, "b": 17.47, "text": "4  Tell everyone"}], "talk": [{"id": "y4", "who": "you", "t0": 17.65, "t1": 29.01, "env": "0010486871077610111544103201000000000950588677872008568732145727564053051022111000001798788416667888856655100344221000000004676318655724565024312110000000000999976556620654566757554677543332455500522211120000000355331002311100000000", "parts": [{"k": "x", "s": "Cedar Flats traffic, Cessna One Seven Two Alpha Victor, one zero miles south, three thousand five hundred, inbound for landing runway one five, Cedar Flats."}], "strip": false}], "duration": 30.11}
```

### Shot 5: LIST, demo `rxf`

```json
{"cam": {"p": [-150, 280, 8.5], "t": [-255, 375, 8], "hfov": 62}, "planes": {"you": {"k": 1.75, "keys": [{"t": 0, "p": [-203, 315, 0], "hdg": 90}]}}, "words": [{"t": [4.7, 7.5], "text": "You speak it now", "xy": [960, 130], "kind": "big", "fs": 60}, {"t": [7.5, 13.16], "text": "Next: Study", "xy": [960, 130], "kind": "big hot", "fs": 60}], "duration": 13.51}
```

