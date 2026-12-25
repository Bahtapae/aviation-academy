# bc-2-v5: BasicMed has limits, and so have you

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: bc-2-v5
- Module 2, video 5 of 5: Your turn
- Title: BasicMed has limits, and so have you
- Target length: 2:00
- Made: 1:58.933 (118.933 s), 250 words of narration as spoken (240 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The people, the airplane’s owner, the workshop, the dates and the amounts of money in these videos are made up for training. All papers are samples.
- VERIFY: Written from FAA and NTSB texts read in December 2026. Rules change: look up the current rule. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- With BasicMed, you may not fly everything, and not everywhere. There are limits. Do they matter for our small Cessna? Let us check them, one by one.  
  _Source: 14 CFR Part 61 (eCFR, read Dec 25, 2026), 61.113 Private pilot privileges and limitations_
- The airplane: not more than 7 people, with you, and not heavier than 12,500 pounds. Our Cessna has 4 seats, and weighs 2,550. That fits easily.  
  _Source: 14 CFR Part 61 (eCFR, read Dec 25, 2026), 61.113 Private pilot privileges and limitations; FAA Type Certificate Data Sheet 3A12, Revision 80 (Cessna 172S: 2,550 lb, 4 seats)_
- The flight: not above 18,000 feet. Not faster than 250 knots. Not outside the United States. And never for money. For another country, you need the medical certificate, or that country says yes to BasicMed. For a normal trip in a Cessna, all that is no problem.  
  _Source: 14 CFR Part 61 (eCFR, read Dec 25, 2026), 61.113 Private pilot privileges and limitations_
- But now comes the most important part. It is for everybody, with a medical certificate, or with BasicMed. The paper says: you were healthy on that day. It does not know how you are today.  
  _Source: 14 CFR Part 61 (eCFR, read Dec 25, 2026), 61.53 Prohibition on operations during medical deficiency_
- So there is a law: when you know that something is wrong with you, you do not fly. A strong cold. A broken arm. A new medicine that makes you tired. The paper is still good. But you stay on the ground, until you are well. So ask yourself before every flight: am I well today? Section 10 gives you a checklist for this question.  
  _Source: 14 CFR Part 61 (eCFR, read Dec 25, 2026), 61.53 Prohibition on operations during medical deficiency_
- Your turn. Your medical certificate is good for one more year. But since yesterday, your back hurts so much that you can hardly turn. May you fly?
- No. You know that something is wrong. So today, you do not fly.  
  _Source: 14 CFR Part 61 (eCFR, read Dec 25, 2026), 61.53 Prohibition on operations during medical deficiency_

## Shot list

The pictures are drawn frame by frame from the site's own 3D people, rooms and Cessna (no AI footage); the papers are our own samples. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 13.02 s | Jordan walks along the Cessna with a clipboard | "With BasicMed, you may not fly everything, and not everywhere. There are limits. Do they matter for our small Cessna? Let us check them, one by one." |
| 2 | LIST | 12.52 s | 17.18 s | The Cessna; two limits and two green marks | "The airplane: not more than 7 people, with you, and not heavier than 12,500 pounds. Our Cessna has 4 seats, and weighs 2,550. That fits easily." |
| 3 | LIST | 29.20 s | 24.84 s | The Cessna in the air; four limits | "The flight: not above 18,000 feet. Not faster than 250 knots. Not outside the United States. And never for money. For another country, you need the medical certificate, or that country says yes to BasicMed. For a normal trip in a Cessna, all that is no problem." |
| 4 | SCENE | 53.54 s | 16.96 s | Jordan in the morning, not well | "But now comes the most important part. It is for everybody, with a medical certificate, or with BasicMed. The paper says: you were healthy on that day. It does not know how you are today." |
| 5 | LIST | 70.00 s | 26.42 s | Jordan sneezes; three examples appear | "So there is a law: when you know that something is wrong with you, you do not fly. A strong cold. A broken arm. A new medicine that makes you tired. The paper is still good. But you stay on the ground, until you are well. So ask yourself before every flight: am I well today? Section 10 gives you a checklist for this question." |
| 6 | LIST | 95.92 s | 21.25 s | Jordan thinks about a question; the choices: Yes, the paper is good; No, not today. The answer: No, not today | "Your turn. Your medical certificate is good for one more year. But since yesterday, your back hurts so much that you can hardly turn. May you fly?" "No. You know that something is wrong. So today, you do not fly." |
| 7 | END | 116.67 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "stage", "set": "ramp", "cam": {"p": [-7.6, -9.6, 1.7], "t": [1.9, -0.3, 1.15], "hfov": 46}, "folk": [{"id": "jordan", "at": [-3.4, -3.2, 0], "face": 200, "pose": "clip", "mood": "think", "hold": {"L": {"kind": "clipboard"}}, "keys": [{"t": 9.469, "look": "cam", "mood": "smile"}]}], "things": [], "plane": {"at": [0, 0], "hdg": 235, "props": {}}, "words": [{"t": [5.594, 13.02], "text": "Limits of BasicMed", "xy": [1330, 140], "kind": "big", "fs": 72}], "duration": 13.37}
```

### Shot 2: LIST, demo `rxf`

```json
{"world": "stage", "set": "ramp", "cam": {"p": [-7.6, -9.6, 1.7], "t": [0.8, -0.3, 1.15], "hfov": 46}, "folk": [{"id": "jordan", "at": [-4.4, -3.4, 0], "face": 205, "pose": "talk", "mood": "smile", "look": "cam"}], "things": [], "plane": {"at": [0, 0], "hdg": 235, "props": {}}, "cards": [{"type": "letters", "box": [1020, 90, 820], "t": 0.05, "fs": 50, "rows": [{"k": "7", "name": "people, at most", "t": 3.368, "ok": 10.768}, {"k": "lb", "name": "12,500 pounds, at most", "t": 6.543, "ok": 12.543}]}], "words": [{"t": [14.118, 17.18], "text": "It fits", "xy": [1430, 480], "kind": "big hot", "fs": 80}], "duration": 17.53}
```

### Shot 3: LIST, demo `rxf`

```json
{"world": "nav", "cam": {"follow": "you", "p": [-0.011, -0.033, 14], "t": [0.004, 0.06, -4], "hfov": 52, "turn": true}, "planes": {"you": {"k": 0.0065, "keys": [{"t": 0, "p": [-4, -9, 4500], "hdg": 90}, {"t": 24.84, "p": [-3.2, -9, 4500], "hdg": 90}], "drop": false}}, "cards": [{"type": "letters", "box": [1010, 150, 830], "t": 0.05, "fs": 50, "rows": [{"k": "1", "name": "Up to 18,000 feet", "t": 2.018}, {"k": "2", "name": "Up to 250 knots", "t": 4.693}, {"k": "3", "name": "In the United States", "t": 8.168}, {"k": "4", "name": "Not for money", "t": 10.468}]}], "duration": 25.19}
```

### Shot 4: SCENE, demo `rxf`

```json
{"world": "stage", "set": "room", "cam": {"p": [0.2, -5.2, 1.55], "t": [0, 0.4, 1.05], "hfov": 46}, "room": {"style": "home"}, "folk": [{"id": "jordan", "at": [-0.4, -0.1, 0], "face": 170, "pose": "head", "mood": "sad"}], "things": [{"kind": "bed", "at": [1.9, 0.9, 0], "face": 90}, {"kind": "nightstand", "at": [0.6, 1.5, 0], "face": 180}, {"kind": "plant", "at": [-2.3, 1.3, 0], "face": 180}], "words": [{"t": [9.944, 13.394], "text": "The paper: healthy that day", "xy": [960, 120], "kind": "big", "fs": 68}, {"t": [13.394, 16.96], "text": "And today?", "xy": [960, 120], "kind": "big hot", "fs": 84}], "duration": 17.31}
```

### Shot 5: LIST, demo `rxf`

```json
{"world": "stage", "set": "studio", "cam": {"p": [0, -3.9, 1.45], "t": [0.78, 0, 1.12], "hfov": 44}, "bg": ["#f6c5bd", "#fdefeb", "#f4d9d3"], "folk": [{"id": "jordan", "at": [0, 0, 0], "face": 172, "pose": "tissue", "mood": "sick", "look": "cam", "wear": ["rednose"], "hold": {"R": {"kind": "tissue"}}, "keys": [{"t": 14.12, "pose": "stop", "mood": "firm", "look": "cam", "hold": {}}, {"t": 17.345, "pose": "chin", "mood": "think"}]}], "things": [], "cards": [{"type": "letters", "box": [850, 250, 960], "t": 0.05, "fs": 52, "rows": [{"k": "1", "name": "A strong cold", "t": 6.07, "no": 6.67}, {"k": "2", "name": "A broken arm", "t": 7.695, "no": 8.295}, {"k": "3", "name": "A medicine that makes you tired", "t": 9.22, "no": 10.845}]}], "words": [{"t": [14.02, 17.245], "text": "Stay on the ground", "xy": [1330, 880], "kind": "big hot", "fs": 76}, {"t": [17.245, 26.42], "text": "Am I well today?", "xy": [1330, 880], "kind": "big hot", "fs": 76}], "duration": 26.77}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "stage", "set": "studio", "cam": {"p": [0, -3.9, 1.45], "t": [0.78, 0, 1.12], "hfov": 44}, "bg": ["#ffdcae", "#fff3e2", "#f6e2c6"], "folk": [{"id": "jordan", "at": [0, 0, 0], "face": 172, "pose": "chin", "mood": "think", "keys": [{"t": 15.735, "pose": "thumbs", "mood": "happy", "look": "cam", "d": 0.4}]}], "things": [], "cards": [{"type": "opts", "box": [850, 190, 980], "t": 0.05, "fs": 46, "opts": [{"t": 4.421, "text": "Yes, the paper is good"}, {"t": 11.221, "text": "No, not today"}], "q": "Good paper, bad back", "pick": {"t": 15.735, "i": 1}}, {"type": "turn", "box": [910, 800, 640], "t": [12.68, 15.535], "fs": 32, "a": 12.68, "b": 15.535, "text": "Your turn"}], "duration": 21.605}
```

