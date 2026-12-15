# fp-02-v3: IMSAFE, PAVE, the rules and the attitudes

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: fp-02-v3
- Module 2, video 3 of 5: How it works
- Title: IMSAFE, PAVE, the rules and the attitudes
- Target length: 2:00
- Made: 2:01.833 (121.833 s), 249 words of narration as spoken (237 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- How do you know you're fit to fly, and that the trip is worth the risk? There's a method, and it starts with you.
- IMSAFE, one question per letter. Illness: am I sick? Medication: could anything I took make me drowsy? Stress: pressure from work, money or family? Alcohol: have I been drinking within 8 hours? Within 24? Fatigue: am I rested? Emotion: am I upset?  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-8_
- The rule behind the A is 91.17: no flying within 8 hours of a drink, while under the influence, on a drug that affects your faculties against safety, or at 0.04 or more. And a hangover still counts as under the influence.  
  _Source: 14 CFR 91.17(a) (eCFR, current as of Dec 11, 2026); PHAK, FAA-H-8083-25C (2023), ch. 17, p. 17-15_
- Medical conditions are covered by 61.53: don't act as pilot in command if you know of a condition, or take a medication for one, that would keep you from meeting your medical certificate's requirements.  
  _Source: 14 CFR 61.53(a) (eCFR, current as of Dec 11, 2026)_
- PAVE widens the view: the pilot, where IMSAFE gives the answers; the aircraft; the environment, from weather to NOTAMs; and external pressures.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-8; PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-9_
- To use it all, the FAA's 3P model. Perceive the hazards. Process their effect on safety. Perform the best course of action. And keep doing it, the whole flight.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-15_
- Last, your own thinking. Each hazardous attitude has an antidote. Anti-authority: follow the rules, they are usually right. Impulsivity: not so fast, think first. Invulnerability: it could happen to me. Macho: taking chances is foolish. Resignation: I'm not helpless, I can make a difference.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-5, Figure 2-4_

## Shot list

SCENE shots are 3D renders of the site's own Cessna model (models/c172s.glb) and the Section 3 airport, recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site's real components in demo mode with the practice scenario's data (planning/data/scenarios/practice-tqe-sux.json).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 8.32 s | 3D: the pilot alone in the airplane, the camera drifting in from the front | "How do you know you're fit to fly, and that the trip is worth the risk? There's a method, and it starts with you." |
| 2 | TEACH | 7.82 s | 23.02 s | Board: IMSAFE, each letter with its PHAK question | "IMSAFE, one question per letter. Illness: am I sick? Medication: could anything I took make me drowsy? Stress: pressure from work, money or family? Alcohol: have I been drinking within 8 hours? Within 24? Fatigue: am I rested? Emotion: am I upset?" |
| 3 | TEACH | 30.34 s | 21.10 s | Board: 14 CFR 91.17(a), its four parts, then the hangover note; each number shows as the voice says it | "The rule behind the A is 91.17: no flying within 8 hours of a drink, while under the influence, on a drug that affects your faculties against safety, or at 0.04 or more. And a hangover still counts as under the influence." |
| 4 | TEACH | 50.94 s | 17.96 s | Board: 14 CFR 61.53(a) in plain words | "Medical conditions are covered by 61.53: don't act as pilot in command if you know of a condition, or take a medication for one, that would keep you from meeting your medical certificate's requirements." |
| 5 | TEACH | 68.40 s | 12.50 s | The real PAVE quadrants, lit in turn | "PAVE widens the view: the pilot, where IMSAFE gives the answers; the aircraft; the environment, from weather to NOTAMs; and external pressures." |
| 6 | TEACH | 80.40 s | 14.52 s | Board: Perceive, Process, Perform | "To use it all, the FAA's 3P model. Perceive the hazards. Process their effect on safety. Perform the best course of action. And keep doing it, the whole flight." |
| 7 | TEACH | 94.42 s | 25.66 s | Board: the five hazardous attitudes with their antidotes, word for word from the PHAK | "Last, your own thinking. Each hazardous attitude has an antidote. Anti-authority: follow the rules, they are usually right. Impulsivity: not so fast, think first. Invulnerability: it could happen to me. Macho: taking chances is foolish. Resignation: I'm not helpless, I can make a difference." |
| 8 | END | 119.58 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `plane3d`

```json
{"load": {"seats": {"pilot": 1, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [1.5, 1.7, 8.0], "at": [0, 1.2, -1.6], "fov": 38}, {"t": 8.32, "pos": [1.1, 1.55, 5.4], "at": [0.1, 1.2, -1.8], "fov": 38}], "grade": "saturate(1.05) sepia(.05)", "duration": 8.67, "scale": 0.75}
```

### Shot 2: TEACH, demo `board`

```json
{"kicker": "Pilot and risk check · How it works", "title": "IMSAFE", "layout": "letters", "cols": 2, "items": [{"t": 3.88, "head": "Illness", "body": "Am I sick?", "big": "I"}, {"t": 5.84, "head": "Medication", "body": "Anything that could make me drowsy?", "big": "M"}, {"t": 9.44, "head": "Stress", "body": "Work, money or family pressure?", "big": "S"}, {"t": 13.78, "head": "Alcohol", "body": "Drinking within 8 hours? Within 24?", "big": "A"}, {"t": 18.2, "head": "Fatigue", "body": "Am I rested?", "big": "F"}, {"t": 20.74, "head": "Emotion", "body": "Am I upset?", "big": "E"}], "duration": 23.37}
```

### Shot 3: TEACH, demo `board`

```json
{"kicker": "Pilot and risk check · How it works", "title": "Alcohol and drugs", "layout": "grid", "cols": 2, "items": [{"t": 5.7, "head": "Within 8 hours of a drink", "num": "14 CFR 91.17(a)", "tn": 4.4, "tone": "no"}, {"t": 9.58, "head": "While under the influence", "tone": "no"}, {"t": 10.32, "head": "On a drug that affects your faculties against safety", "tone": "no"}, {"t": 14.6, "head": "At 0.04 or more", "tone": "no"}, {"t": 17.76, "head": "A hangover still counts as under the influence", "tone": "amber"}], "duration": 21.45}
```

### Shot 4: TEACH, demo `board`

```json
{"kicker": "Pilot and risk check · How it works", "title": "Medical conditions", "layout": "list", "cols": 2, "items": [{"t": 5.96, "head": "Don't act as pilot in command", "body": "with a condition, or a medication for one, that would keep you from meeting your medical certificate's requirements", "num": "14 CFR 61.53(a)", "tn": 5.1, "tone": "no"}], "duration": 18.31}
```

### Shot 5: TEACH, demo `tour`

```json
{"page": "#/2/pave", "keys": [{"t": 0, "view": {"sel": ".paveq", "pad": 16}, "spot": ".paveq", "move": 0.01}, {"t": 3.26, "spot": ".pq-P"}, {"t": 6.36, "spot": ".pq-A"}, {"t": 7.74, "spot": ".pq-V"}, {"t": 11.4, "spot": ".pq-E"}], "css": ".cite{visibility:hidden}.pq .here{visibility:hidden}.pq-E .here{visibility:visible}.sgi .why{visibility:hidden}", "duration": 12.85}
```

### Shot 6: TEACH, demo `board`

```json
{"kicker": "Pilot and risk check · How it works", "title": "The 3P model", "layout": "letters", "cols": 2, "items": [{"t": 4.66, "head": "Perceive", "body": "the hazards (PAVE helps)", "big": "1"}, {"t": 6.26, "head": "Process", "body": "their effect on safety", "big": "2"}, {"t": 8.98, "head": "Perform", "body": "the best course of action", "big": "3"}, {"t": 12.66, "head": "Again and again", "body": "the whole flight", "tone": "ok"}], "duration": 14.87}
```

### Shot 7: TEACH, demo `board`

```json
{"kicker": "Pilot and risk check · How it works", "title": "Attitudes and antidotes", "layout": "grid", "cols": 2, "items": [{"t": 7.1, "head": "Anti-authority", "body": "Follow the rules. They are usually right."}, {"t": 11.58, "head": "Impulsivity", "body": "Not so fast. Think first."}, {"t": 16.08, "head": "Invulnerability", "body": "It could happen to me."}, {"t": 18.38, "head": "Macho", "body": "Taking chances is foolish."}, {"t": 21.62, "head": "Resignation", "body": "I'm not helpless. I can make a difference."}], "duration": 26.01}
```

