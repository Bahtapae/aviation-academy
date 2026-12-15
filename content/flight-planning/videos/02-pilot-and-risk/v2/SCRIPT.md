# fp-02-v2: Pilot and risk check: the key terms

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: fp-02-v2
- Module 2, video 2 of 5: Key terms
- Title: Pilot and risk check: the key terms
- Target length: 2:00
- Made: 2:02.867 (122.867 s), 233 words of narration as spoken (228 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Seven terms carry this whole step. Here they are, plain words first.
- Aeronautical decision-making, or ADM: thinking a decision through, the same careful way every time. The FAA calls it a systematic approach to the mental process pilots use to consistently determine the best course of action.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-1; PHAK, FAA-H-8083-25C (2023), Glossary, p. G-2 (Aeronautical decision-making)_
- Risk management: spotting what could go wrong, and making it smaller. Its goal is to proactively identify safety-related hazards and mitigate the associated risks. Like checking the forecast and packing a jacket.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-2 (Risk Management)_
- IMSAFE: a quick check of you. The FAA calls it one of the best ways a single pilot can lower risk. Illness, medication, stress, alcohol, fatigue, emotion.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-8_
- PAVE: four places risk comes from. Pilot, aircraft, environment, external pressures. It gives you a simple way to remember where to look for risk before each flight.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-8_
- Personal minimums: your own limits, set for your experience, and stricter than the legal ones. Like choosing a slower speed than the limit on an icy road.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-8_
- Hazardous attitudes: five ways of thinking that lead to poor decisions. Anti-authority, impulsivity, invulnerability, macho and resignation. Each one has an antidote, a thought that counters it, and the FAA says to memorize them.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-5, Figure 2-4; PHAK, FAA-H-8083-25C (2023), Glossary, p. G-14 (Hazardous attitudes)_
- External pressures: pulls from outside the flight to finish it anyway. Someone waiting for you, a passenger you don't want to disappoint, get-there-itis.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-9_
- ADM. Risk management. IMSAFE. PAVE. Personal minimums. Hazardous attitudes. External pressures.

## Shot list

SCENE shots are 3D renders of the site's own Cessna model (models/c172s.glb) and the Section 3 airport, recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site's real components in demo mode with the practice scenario's data (planning/data/scenarios/practice-tqe-sux.json).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 5.43 s | 3D: the airplane on the ramp, empty, a slow arc around the tail | "Seven terms carry this whole step. Here they are, plain words first." |
| 2 | TEACH | 4.93 s | 37.11 s | Board: ADM and risk management, plain words then the FAA wording | "Aeronautical decision-making, or ADM: thinking a decision through, the same careful way every time. The FAA calls it a systematic approach to the mental process pilots use to consistently determine the best course of action." "Risk management: spotting what could go wrong, and making it smaller. Its goal is to proactively identify safety-related hazards and mitigate the associated risks. Like checking the forecast and packing a jacket." |
| 3 | TEACH | 41.54 s | 14.78 s | Board: the six IMSAFE letters | "IMSAFE: a quick check of you. The FAA calls it one of the best ways a single pilot can lower risk. Illness, medication, stress, alcohol, fatigue, emotion." |
| 4 | TEACH | 55.82 s | 13.41 s | Board: the four PAVE letters | "PAVE: four places risk comes from. Pilot, aircraft, environment, external pressures. It gives you a simple way to remember where to look for risk before each flight." |
| 5 | TEACH | 68.73 s | 11.85 s | Board: personal minimums and the icy road comparison | "Personal minimums: your own limits, set for your experience, and stricter than the legal ones. Like choosing a slower speed than the limit on an icy road." |
| 6 | TEACH | 80.08 s | 20.23 s | Board: the five hazardous attitudes named | "Hazardous attitudes: five ways of thinking that lead to poor decisions. Anti-authority, impulsivity, invulnerability, macho and resignation. Each one has an antidote, a thought that counters it, and the FAA says to memorize them." |
| 7 | TEACH | 99.81 s | 11.57 s | 3D: the pilot on the ramp, the phone buzzing in the corner; the label External pressure | "External pressures: pulls from outside the flight to finish it anyway. Someone waiting for you, a passenger you don't want to disappoint, get-there-itis." |
| 8 | TEACH | 110.88 s | 10.22 s | Board: all seven terms lit in turn | "ADM. Risk management. IMSAFE. PAVE. Personal minimums. Hazardous attitudes. External pressures." |
| 9 | END | 120.60 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `plane3d`

```json
{"load": {"seats": {"pilot": 0, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [7.5, 2.4, -10.5], "at": [0, 1.2, -3.5], "fov": 40}, {"t": 5.43, "pos": [9.5, 2.0, -6.0], "at": [0, 1.2, -3.3], "fov": 40}], "grade": "saturate(1.05) sepia(.05)", "duration": 5.78, "scale": 0.75}
```

### Shot 2: TEACH, demo `board`

```json
{"kicker": "Pilot and risk check · Key terms", "title": "Deciding, and managing risk", "layout": "list", "cols": 2, "items": [{"t": 0.36, "head": "Aeronautical decision-making (ADM)", "body": "A systematic approach to the mental process pilots use to consistently determine the best course of action"}, {"t": 19.663, "head": "Risk management", "body": "Proactively identify safety-related hazards and mitigate the associated risks"}, {"t": 34.183, "head": "Like checking the forecast", "body": "and packing a jacket", "tone": "amber"}], "duration": 37.463}
```

### Shot 3: TEACH, demo `board`

```json
{"kicker": "Pilot and risk check · Key terms", "title": "IMSAFE", "layout": "letters", "cols": 3, "items": [{"t": 9.02, "head": "Illness", "big": "I"}, {"t": 10.18, "head": "Medication", "big": "M"}, {"t": 10.88, "head": "Stress", "big": "S"}, {"t": 12.04, "head": "Alcohol", "big": "A"}, {"t": 12.78, "head": "Fatigue", "big": "F"}, {"t": 13.68, "head": "Emotion", "big": "E"}], "duration": 15.13}
```

### Shot 4: TEACH, demo `board`

```json
{"kicker": "Pilot and risk check · Key terms", "title": "PAVE", "layout": "letters", "cols": 2, "items": [{"t": 3.56, "head": "Pilot in command", "big": "P"}, {"t": 4.42, "head": "Aircraft", "big": "A"}, {"t": 5.7, "head": "enVironment", "big": "V"}, {"t": 7.24, "head": "External pressures", "big": "E"}], "duration": 13.76}
```

### Shot 5: TEACH, demo `board`

```json
{"kicker": "Pilot and risk check · Key terms", "title": "Personal minimums", "layout": "list", "cols": 2, "items": [{"t": 0.36, "head": "Personal minimums", "body": "Your own limits, set for your experience, stricter than the legal ones"}, {"t": 7.92, "head": "Like an icy road", "body": "Slower than the speed limit, by your choice", "tone": "amber"}], "duration": 12.2}
```

### Shot 6: TEACH, demo `board`

```json
{"kicker": "Pilot and risk check · Key terms", "title": "Hazardous attitudes", "layout": "grid", "cols": 2, "items": [{"t": 7.28, "head": "Anti-authority"}, {"t": 8.32, "head": "Impulsivity"}, {"t": 9.98, "head": "Invulnerability"}, {"t": 10.8, "head": "Macho"}, {"t": 12.38, "head": "Resignation"}], "duration": 20.58}
```

### Shot 7: TEACH, demo `plane3d`

```json
{"load": {"seats": {"pilot": 1, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "rig": {"door_L": 1, "baggage_door": 0}, "phone": [{"t": [5.96, 7.06]}, {"t": [10.84, 11.94]}], "cam": [{"t": 0, "pos": [3.0, 1.35, -1.7], "at": [0.25, 1.15, -2.45], "fov": 36}, {"t": 11.57, "pos": [3.9, 1.55, -1.2], "at": [0.25, 1.15, -2.45], "fov": 36}], "labels": [{"t": [0.36, 11.57], "text": "External pressure", "at": {"st": 37, "y": 2.0, "x": 0.3}, "kind": "no"}], "grade": "saturate(1.05) sepia(.05)", "duration": 11.92, "scale": 0.75}
```

### Shot 8: TEACH, demo `board`

```json
{"kicker": "Pilot and risk check · Key terms", "title": "All seven", "layout": "grid", "cols": 2, "items": [{"t": 1.16, "head": "Aeronautical decision-making (ADM)"}, {"t": 2.8, "head": "Risk management"}, {"t": 3.46, "head": "IMSAFE"}, {"t": 3.94, "head": "PAVE"}, {"t": 5.7, "head": "Personal minimums"}, {"t": 7.66, "head": "Hazardous attitudes"}, {"t": 9.12, "head": "External pressures"}], "duration": 10.57}
```

