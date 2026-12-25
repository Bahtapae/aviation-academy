# bc-2-v2: The doctor for pilots

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: bc-2-v2
- Module 2, video 2 of 5: The key idea
- Title: The doctor for pilots
- Target length: 2:00
- Made: 1:59.940 (119.94 s), 245 words of narration as spoken (245 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The people, the airplane’s owner, the workshop, the dates and the amounts of money in these videos are made up for training. All papers are samples.
- VERIFY: Written from FAA and NTSB texts read in December 2026. Rules change: look up the current rule. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- In the air, you cannot stop at the side of the road. If the pilot gets very sick up there, nobody else can land the airplane. That is why a doctor looks at pilots, before they fly.  
  _Source: 14 CFR Part 61 (eCFR, read Dec 25, 2026), 61.23 Medical certificates: requirement and duration_
- It is not every doctor. The FAA has its own list: aviation medical examiners. In short: A, M, E. You find them on the internet page of the FAA.  
  _Source: FAA, How do I get a Medical Certificate and what to expect during the AME examination (faa.gov, read Dec 25, 2026)_
- It goes like this. At home, you answer questions about your health, on a computer. The page is called MedXPress. At the end, you get a number. Bring this number to the doctor, together with your ID. Then come the eyes, the ears, the heart, and the blood pressure.  
  _Source: FAA, How do I get a Medical Certificate and what to expect during the AME examination (faa.gov, read Dec 25, 2026)_
- There are three classes. First class: for the captain of an airliner. Second class: for a commercial pilot. Third class: for private pilots and students. For us, the third class is enough.  
  _Source: 14 CFR Part 61 (eCFR, read Dec 25, 2026), 61.23 Medical certificates: requirement and duration_
- Look at this line: limitations. Here it says: must wear corrective lenses. That means glasses, or contact lenses. So Maya must wear them on every flight. It is a part of the certificate.  
  _Source: 14 CFR Part 67 (eCFR, read Dec 25, 2026), 67.303 Eye standards, third-class medical certificate_
- And what if the doctor finds something? That is not always the end. With more papers from your doctor, the FAA can still say yes. That is called a special issuance. Many pilots fly with one. So say the truth, always.  
  _Source: 14 CFR Part 67 (eCFR, read Dec 25, 2026), 67.401 Special issuance of medical certificates_
- Your turn. Your certificate says: must wear corrective lenses. Your glasses are in the car. May you fly?
- No. First you get the glasses.  
  _Source: 14 CFR Part 67 (eCFR, read Dec 25, 2026), 67.303 Eye standards, third-class medical certificate_

## Shot list

The pictures are drawn frame by frame from the site's own 3D people, rooms and Cessna (no AI footage); the papers are our own samples. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 16.02 s | In the cockpit: Sam looks worried at Maya, who holds the head | "In the air, you cannot stop at the side of the road. If the pilot gets very sick up there, nobody else can land the airplane. That is why a doctor looks at pilots, before they fly." |
| 2 | SCENE | 15.52 s | 15.30 s | In the practice: the doctor waits for Maya | "It is not every doctor. The FAA has its own list: aviation medical examiners. In short: A, M, E. You find them on the internet page of the FAA." |
| 3 | LIST | 30.33 s | 21.44 s | Four steps appear beside Maya at the computer | "It goes like this. At home, you answer questions about your health, on a computer. The page is called MedXPress. At the end, you get a number. Bring this number to the doctor, together with your ID. Then come the eyes, the ears, the heart, and the blood pressure." |
| 4 | LIST | 51.27 s | 16.46 s | Max, Ana and Maya with the numbers 1, 2, 3 | "There are three classes. First class: for the captain of an airliner. Second class: for a commercial pilot. Third class: for private pilots and students. For us, the third class is enough." |
| 5 | TEACH | 67.24 s | 17.30 s | The medical certificate; a ring around the line with the limitation | "Look at this line: limitations. Here it says: must wear corrective lenses. That means glasses, or contact lenses. So Maya must wear them on every flight. It is a part of the certificate." |
| 6 | SCENE | 84.04 s | 19.40 s | The doctor explains; Maya listens, then smiles | "And what if the doctor finds something? That is not always the end. With more papers from your doctor, the FAA can still say yes. That is called a special issuance. Many pilots fly with one. So say the truth, always." |
| 7 | LIST | 102.94 s | 15.25 s | Maya thinks about a question; the choices: Yes, I see well enough; No, get them first. The answer: No, get them first | "Your turn. Your certificate says: must wear corrective lenses. Your glasses are in the car. May you fly?" "No. First you get the glasses." |
| 8 | END | 117.69 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "stage", "set": "air", "cam": {"plane": true, "p": [1.5, 0, 1.62], "t": [3.2, 0, 1.64], "hfov": 66, "near": 0.55}, "plane": {"at": [0, 0], "hdg": 300, "props": {}, "spin": true}, "folk": [{"id": "maya", "seat": "L", "pose": "yoke", "mood": "smile", "wear": ["headset"], "keys": [{"t": 5.951, "pose": "head", "mood": "worry"}]}, {"id": "sam", "seat": "R", "pose": "ride", "mood": "smile", "wear": ["headset"], "keys": [{"t": 7.826, "look": "maya", "mood": "worry"}]}], "words": [{"t": [7.726, 16.024], "text": "Nobody else can land", "xy": [960, 130], "kind": "big hot", "fs": 76}], "duration": 16.374}
```

### Shot 2: SCENE, demo `rxf`

```json
{"world": "stage", "set": "room", "cam": {"p": [0.2, -5.2, 1.55], "t": [0, 0.4, 1.05], "hfov": 46}, "room": {"style": "clinic"}, "folk": [{"id": "doc", "at": [-1.0, 0.1, 0], "face": 165, "pose": "clip", "mood": "smile", "look": "cam", "hold": {"L": {"kind": "clipboard"}}}, {"id": "maya", "at": [0.6, 0.1, 0], "face": 200, "pose": "stand", "mood": "smile", "look": "doc"}], "things": [{"kind": "eyechart", "at": [1.9, 2.0, 1.5], "face": 180}, {"kind": "examtable", "at": [-2.3, 1.2, 0], "face": 90}], "words": [{"t": [5.377, 15.304], "text": "Aviation Medical Examiner", "xy": [960, 120], "kind": "big hot", "fs": 68}, {"t": [9.177, 15.304], "text": "AME", "xy": [960, 965], "kind": "big", "fs": 84}], "duration": 15.654}
```

### Shot 3: LIST, demo `rxf`

```json
{"world": "stage", "set": "room", "cam": {"p": [0.2, -5.2, 1.55], "t": [0, 0.4, 1.05], "hfov": 46}, "room": {"style": "home"}, "folk": [{"id": "maya", "at": [-1.0, 0, 0], "face": 180, "pose": "desk", "mood": "smile"}], "things": [{"kind": "desk", "at": [-1.0, -0.45, 0], "face": 0}, {"kind": "chair", "at": [-1.0, 0.05, 0], "face": 180}, {"kind": "laptop", "at": [-1.0, -0.45, 0.75], "face": 0, "screen": "list"}, {"kind": "mug", "at": [-1.55, -0.42, 0.75], "face": 180}, {"kind": "plant", "at": [2.2, 1.1, 0], "face": 180}], "mood": "day", "cards": [{"type": "letters", "box": [950, 190, 890], "t": 0.05, "fs": 48, "rows": [{"k": "1", "name": "Questions at home", "t": 3.251, "q": "on the page MedXPress"}, {"k": "2", "name": "Keep the number", "t": 10.851}, {"k": "3", "name": "Number and ID to the doctor", "t": 12.176}, {"k": "4", "name": "The examination", "t": 15.976, "q": "eyes, ears, heart, blood pressure"}]}], "duration": 21.794}
```

### Shot 4: LIST, demo `rxf`

```json
{"world": "stage", "set": "studio", "cam": {"p": [0, -5.6, 1.5], "t": [0, 0, 1.12], "hfov": 44}, "bg": ["#a9d6f3", "#e8f4fb", "#d3e7f2"], "folk": [{"id": "max", "at": [-1.5, 0, 0], "face": 172, "pose": "cross", "mood": "smug", "look": "cam", "t": [2.721, 999]}, {"id": "ana", "at": [0, 0, 0], "face": 180, "pose": "hips", "mood": "smile", "look": "cam", "t": [6.421, 999]}, {"id": "maya", "at": [1.5, 0, 0], "face": 188, "pose": "hips", "mood": "smile", "look": "cam", "t": [9.496, 999]}], "things": [], "words": [{"t": [0.1, 2.821], "text": "Three classes", "xy": [960, 130], "kind": "big", "fs": 80}, {"t": [2.821, 16.464], "text": "1: Airline captain", "xy": [420, 140], "kind": "big", "fs": 50}, {"t": [6.521, 16.464], "text": "2: Commercial", "xy": [960, 140], "kind": "big", "fs": 50}, {"t": [9.596, 16.464], "text": "3: Private, student", "xy": [1500, 140], "kind": "big hot", "fs": 50}], "duration": 16.814}
```

### Shot 5: TEACH, demo `rxf`

```json
{"flat": "sky", "train": "Training only", "cards": [{"type": "doc", "box": [420, 190, 1080], "t": 0.05, "fs": 32, "k": "medical", "q": {}, "put": [{"t": 0.1, "p": "date", "text": "May 12, 2026"}, {"t": 5.246, "p": "limits", "text": "Must wear corrective lenses."}], "hi": [{"t": [2.221, 17.304], "p": "limits"}]}], "words": [{"t": [7.721, 17.304], "text": "Glasses on, every flight", "xy": [960, 110], "kind": "big hot", "fs": 72}], "marks": [{"type": "html", "t": [0, 17.304], "svg": "<g transform=\"translate(260 330) scale(0.9)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(1640 360) scale(1)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(140 720) scale(0.7)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><g transform=\"translate(1790 690) scale(0.6)\" opacity=\".85\"><ellipse rx=\"120\" ry=\"34\" fill=\"#fff\"/><circle cx=\"-46\" cy=\"-24\" r=\"42\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-42\" r=\"56\" fill=\"#fff\"/><circle cx=\"68\" cy=\"-18\" r=\"36\" fill=\"#fff\"/></g><path d=\"M0 930Q320 850 700 915T1380 900T1920 905V1080H0Z\" fill=\"#A9D395\"/><path d=\"M0 985Q480 930 980 980T1920 965V1080H0Z\" fill=\"#7DB267\"/><g transform=\"translate(110 985) scale(0.8)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(190 992) scale(0.55)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(520 975) scale(0.5)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1450 985) scale(0.55)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1720 985) scale(0.9)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g><g transform=\"translate(1830 990) scale(0.6)\"><rect x=\"-7\" y=\"-30\" width=\"14\" height=\"34\" fill=\"#7A5A3A\"/><circle cy=\"-70\" r=\"48\" fill=\"#3F7F3A\"/><circle cx=\"-26\" cy=\"-48\" r=\"30\" fill=\"#4A9043\"/></g>"}], "duration": 17.654}
```

### Shot 6: SCENE, demo `rxf`

```json
{"world": "stage", "set": "room", "cam": {"p": [0.2, -5.2, 1.55], "t": [0, 0.4, 1.05], "hfov": 46}, "room": {"style": "clinic"}, "folk": [{"id": "doc", "at": [-0.9, 0.1, 0], "face": 160, "pose": "talk", "mood": "smile", "look": "maya"}, {"id": "maya", "at": [0.7, 0.1, 0], "face": 200, "pose": "stand", "mood": "worry", "look": "doc", "keys": [{"t": 8.082, "mood": "smile"}]}], "things": [{"kind": "eyechart", "at": [1.9, 2.0, 1.5], "face": 180}, {"kind": "examtable", "at": [-2.3, 1.2, 0], "face": 90}], "words": [{"t": [4.032, 12.032], "text": "Not always the end", "xy": [960, 120], "kind": "big", "fs": 76}, {"t": [12.032, 19.404], "text": "Special issuance", "xy": [960, 120], "kind": "big hot", "fs": 76}], "duration": 19.754}
```

### Shot 7: LIST, demo `rxf`

```json
{"world": "stage", "set": "studio", "cam": {"p": [0, -3.9, 1.45], "t": [0.78, 0, 1.12], "hfov": 44}, "bg": ["#ffdcae", "#fff3e2", "#f6e2c6"], "folk": [{"id": "maya", "at": [0, 0, 0], "face": 172, "pose": "chin", "mood": "think", "keys": [{"t": 12.19, "pose": "thumbs", "mood": "happy", "look": "cam", "d": 0.4}]}], "things": [], "cards": [{"type": "opts", "box": [850, 190, 980], "t": 0.05, "fs": 46, "opts": [{"t": 5.999, "text": "Yes, I see well enough"}, {"t": 7.974, "text": "No, get them first"}], "q": "The glasses are in the car", "pick": {"t": 12.19, "i": 1}}, {"type": "turn", "box": [910, 800, 640], "t": [9.288, 11.99], "fs": 32, "a": 9.288, "b": 11.99, "text": "Your turn"}], "duration": 15.596}
```

