# fp-02-v5: Pilot and risk check: three mistakes and a recap

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: fp-02-v5
- Module 2, video 5 of 5: Mistakes and recap
- Title: Pilot and risk check: three mistakes and a recap
- Target length: 2:00
- Made: 2:00.049 (120.049 s), 234 words of narration as spoken (230 as captioned, numbers as numerals), mix -16.1 LUFS, true peak -2.0 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Three risk-check mistakes trip up good pilots, and each one feels reasonable at the time. Here is how each one shows up, and how to catch it.
- Mistake one: personal minimums set equal to the legal ones. Then they add no margin at all. The FAA's point is knowing the difference between what's legal and what's smart for your experience. Catch it: every limit sits above the legal floor.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-8_
- Mistake two: deciding your limits in the moment, on the ramp, with people waiting. That's when external pressure is strongest. Catch it: set them in advance, in a calm, non-flying setting, and treat them as fixed.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-17; PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-10_
- Mistake three: "I feel fine." Fatigue and stress hide, and the FAA says fatigue may not show until you make serious errors. Catch it: answer every IMSAFE question honestly, out loud, every time.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-8_
- The memory aids. IMSAFE: illness, medication, stress, alcohol, fatigue, emotion. And PAVE: pilot, aircraft, environment, external pressures.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-8_
- Remember: no flying within 8 hours of a drink, under the influence, or at 0.04. Someone waiting at the destination is an external pressure. Your personal minimums are stricter than the law, and set before the trip. And when you catch a hazardous attitude, label it, then say its antidote.  
  _Source: 14 CFR 91.17(a) (eCFR, current as of Dec 11, 2026); PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-9; PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-17; PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-5, Figure 2-4_
- Now try it yourself. Open Step 2, run IMSAFE on you, sort the trip with PAVE, and set your personal minimums before you need them.

## Shot list

SCENE shots are 3D renders of the site's own Cessna model (models/c172s.glb) and the Section 3 airport, recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site's real components in demo mode with the practice scenario's data (planning/data/scenarios/practice-tqe-sux.json).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 12.48 s | 3D: the airplane on the ramp, a slow push toward the cabin | "Three risk-check mistakes trip up good pilots, and each one feels reasonable at the time. Here is how each one shows up, and how to catch it." |
| 2 | TEACH | 11.98 s | 21.04 s | Board: mistake one, minimums equal to the legal ones | "Mistake one: personal minimums set equal to the legal ones. Then they add no margin at all. The FAA's point is knowing the difference between what's legal and what's smart for your experience. Catch it: every limit sits above the legal floor." |
| 3 | TEACH | 32.51 s | 17.72 s | 3D: the pilot on the ramp, the phone buzzing; label Set limits in advance | "Mistake two: deciding your limits in the moment, on the ramp, with people waiting. That's when external pressure is strongest. Catch it: set them in advance, in a calm, non-flying setting, and treat them as fixed." |
| 4 | TEACH | 49.73 s | 18.66 s | Board: mistake three, ignoring fatigue or stress | "Mistake three: "I feel fine." Fatigue and stress hide, and the FAA says fatigue may not show until you make serious errors. Catch it: answer every IMSAFE question honestly, out loud, every time." |
| 5 | TEACH | 67.89 s | 14.56 s | Board: IMSAFE and PAVE letters | "The memory aids. IMSAFE: illness, medication, stress, alcohol, fatigue, emotion. And PAVE: pilot, aircraft, environment, external pressures." |
| 6 | TEACH | 81.94 s | 24.58 s | Board: three things to remember | "Remember: no flying within 8 hours of a drink, under the influence, or at 0.04. Someone waiting at the destination is an external pressure. Your personal minimums are stricter than the law, and set before the trip. And when you catch a hazardous attitude, label it, then say its antidote." |
| 7 | SCENE | 106.02 s | 12.28 s | 3D: the airplane on the ramp, the camera rising slowly over the wing | "Now try it yourself. Open Step 2, run IMSAFE on you, sort the trip with PAVE, and set your personal minimums before you need them." |
| 8 | END | 117.80 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `plane3d`

```json
{"load": {"seats": {"pilot": 1, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "rig": {"door_L": 1, "baggage_door": 0}, "cam": [{"t": 0, "pos": [6.5, 2.2, 3.0], "at": [0, 1.1, -2.6], "fov": 38}, {"t": 12.477, "pos": [4.6, 1.8, 0.6], "at": [0.2, 1.1, -2.6], "fov": 38}], "grade": "saturate(1.05) sepia(.05)", "duration": 12.827, "scale": 0.75}
```

### Shot 2: TEACH, demo `board`

```json
{"kicker": "Pilot and risk check · Mistakes", "title": "Mistake 1: minimums equal to the law", "layout": "list", "cols": 2, "items": [{"t": 6.796, "head": "How it shows up", "body": "No margin at all", "tone": "no"}, {"t": 10.296, "head": "Legal is not the same as smart", "body": "For your experience and proficiency"}, {"t": 16.976, "head": "How to catch it", "body": "Every limit sits above the legal floor", "tone": "ok"}], "duration": 21.387}
```

### Shot 3: TEACH, demo `plane3d`

```json
{"load": {"seats": {"pilot": 1, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "rig": {"door_L": 1, "baggage_door": 0}, "phone": [{"t": [6.156, 7.256]}], "cam": [{"t": 0, "pos": [4.4, 1.5, -1.4], "at": [0.25, 1.15, -2.45], "fov": 38}, {"t": 17.717, "pos": [3.4, 1.6, -1.7], "at": [0.25, 1.15, -2.45], "fov": 38}], "labels": [{"t": [10.796, 17.717], "text": "Set limits in advance", "at": {"st": 37, "y": 2.0, "x": 0.3}, "kind": "ok"}], "grade": "saturate(1.05) sepia(.05)", "duration": 18.067, "scale": 0.75}
```

### Shot 4: TEACH, demo `board`

```json
{"kicker": "Pilot and risk check · Mistakes", "title": "Mistake 3: \"I feel fine\"", "layout": "list", "cols": 2, "items": [{"t": 5.256, "head": "How it shows up", "body": "Fatigue may not show until you make serious errors", "tone": "no"}, {"t": 11.956, "head": "How to catch it", "body": "Answer every IMSAFE question honestly, every time", "tone": "ok"}], "duration": 19.007}
```

### Shot 5: TEACH, demo `board`

```json
{"kicker": "Pilot and risk check · Recap", "title": "IMSAFE and PAVE", "layout": "letters", "cols": 3, "items": [{"t": 4.036, "head": "Illness", "big": "I"}, {"t": 4.976, "head": "Medication", "big": "M"}, {"t": 5.576, "head": "Stress", "big": "S"}, {"t": 6.516, "head": "Alcohol", "big": "A"}, {"t": 7.276, "head": "Fatigue", "big": "F"}, {"t": 8.056, "head": "Emotion", "big": "E"}, {"t": 9.576, "head": "Pilot", "big": "P", "tag": "PAVE"}, {"t": 10.496, "head": "Aircraft", "big": "A", "tag": "PAVE"}, {"t": 11.756, "head": "enVironment", "big": "V", "tag": "PAVE"}, {"t": 13.636, "head": "External pressures", "big": "E", "tag": "PAVE"}], "duration": 14.907}
```

### Shot 6: TEACH, demo `board`

```json
{"kicker": "Pilot and risk check · Recap", "title": "Remember", "layout": "list", "cols": 2, "items": [{"t": 2.936, "head": "Alcohol", "body": "Not within 8 hours, not under the influence, not at 0.04 or more", "tone": "no"}, {"t": 9.136, "head": "Someone waiting at the destination", "body": "is an external pressure", "tone": "amber"}, {"t": 14.756, "head": "Personal minimums", "body": "Stricter than the law, set before the trip", "tone": "ok"}, {"t": 19.376, "head": "A hazardous attitude?", "body": "Label it, then say its antidote", "tone": "ok"}], "duration": 24.927}
```

### Shot 7: SCENE, demo `plane3d`

```json
{"load": {"seats": {"pilot": 0, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "rig": {"door_L": 1, "baggage_door": 0}, "cam": [{"t": 0, "pos": [4.4, 1.7, -1.8], "at": [0.2, 1.1, -3.0], "fov": 40}, {"t": 12.277, "pos": [7.5, 3.2, 1.2], "at": [0.2, 1.0, -3.2], "fov": 40}], "grade": "saturate(1.05) sepia(.05)", "duration": 12.627, "scale": 0.75}
```

