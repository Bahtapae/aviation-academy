# fp-01-v3: Preflight action: what the rule asks, and why

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: fp-01-v3
- Module 1, video 3 of 5: How it works
- Title: Preflight action: what the rule asks, and why
- Target length: 2:00
- Made: 2:00.700 (120.7 s), 243 words of narration as spoken (235 as captioned, numbers as numerals), mix -16.1 LUFS, true peak -1.7 dBTP

## VERIFY

- VERIFY: NWKRAFT is a common instructor memory aid, not FAA wording; the narration says so (planning/data/sources.json "nwkraft").

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Before you fly, what exactly does the law ask you to know? And who's responsible if you don't?
- Start with who. Under 91.3, the pilot in command is directly responsible for, and is the final authority as to, the operation of that aircraft. So the planning is yours.  
  _Source: 14 CFR 91.3(a) (eCFR, current as of Dec 11, 2026)_
- Then what. 91.103, preflight action: before beginning a flight, the pilot in command must become familiar with all available information concerning that flight.  
  _Source: 14 CFR 91.103 (eCFR, current as of Dec 11, 2026)_
- For a flight away from the airport, that includes weather reports and forecasts, fuel requirements, alternatives if you can't complete the flight as planned, and any known traffic delays ATC has told you about.  
  _Source: 14 CFR 91.103 (eCFR, current as of Dec 11, 2026)_
- And for every flight: the runway lengths at the airports you will use, and takeoff and landing distance information.  
  _Source: 14 CFR 91.103 (eCFR, current as of Dec 11, 2026)_
- Why? Each one can stop a flight, and the FAA's advice is to make that call on the ground, where the information is easy to get.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-13 (the 5 Ps: the easiest point to cancel a flight)_
- Pilots remember the list as NWKRAFT. N, NOTAMs. W, weather. K, known ATC delays. R, runway lengths. A, alternatives. F, fuel requirements. T, takeoff and landing distances.  
  _Source: NWKRAFT: a common instructor memory aid for 14 CFR 91.103, not FAA wording (VERIFY)_
- Two honest notes. NOTAMs aren't named in the rule, but the AIM says preflight action means all available information, including NOTAMs. And NWKRAFT is a memory aid instructors use, not the rule's own wording.  
  _Source: AIM (effective July 9, 2026, Change 3), paragraph 5-1-3; NWKRAFT: a common instructor memory aid for 14 CFR 91.103, not FAA wording (VERIFY)_
- So: the pilot in command answers for the flight. Preflight action means all available information. And NWKRAFT makes sure you miss none of it.

## Shot list

SCENE shots are 3D renders of the site's own Cessna model (models/c172s.glb) and the Section 3 airport, recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site's real components in demo mode with the practice scenario's data (planning/data/scenarios/practice-tqe-sux.json).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 7.01 s | 3D: the pilot alone in the airplane on the ramp, the camera drifting in from the front | "Before you fly, what exactly does the law ask you to know? And who's responsible if you don't?" |
| 2 | TEACH | 6.51 s | 15.71 s | Board: 14 CFR 91.3, the pilot in command is the final authority | "Start with who. Under 91.3, the pilot in command is directly responsible for, and is the final authority as to, the operation of that aircraft. So the planning is yours." |
| 3 | TEACH | 21.72 s | 14.89 s | The real Step 1 page: the rule's text, lit | "Then what. 91.103, preflight action: before beginning a flight, the pilot in command must become familiar with all available information concerning that flight." |
| 4 | TEACH | 36.11 s | 24.77 s | Board: 91.103's two lists, away from the airport (a) and every flight (b) | "For a flight away from the airport, that includes weather reports and forecasts, fuel requirements, alternatives if you can't complete the flight as planned, and any known traffic delays ATC has told you about." "And for every flight: the runway lengths at the airports you will use, and takeoff and landing distance information." |
| 5 | TEACH | 60.38 s | 10.05 s | 3D: the airplane on the ramp from a low angle; the label Decide on the ground | "Why? Each one can stop a flight, and the FAA's advice is to make that call on the ground, where the information is easy to get." |
| 6 | TEACH | 69.93 s | 18.63 s | Board: the seven NWKRAFT letters, one at a time | "Pilots remember the list as NWKRAFT. N, NOTAMs. W, weather. K, known ATC delays. R, runway lengths. A, alternatives. F, fuel requirements. T, takeoff and landing distances." |
| 7 | TEACH | 88.06 s | 19.31 s | Board: two notes, NOTAMs come from the AIM, NWKRAFT is a memory aid | "Two honest notes. NOTAMs aren't named in the rule, but the AIM says preflight action means all available information, including NOTAMs. And NWKRAFT is a memory aid instructors use, not the rule's own wording." |
| 8 | TEACH | 106.87 s | 12.07 s | Board: the three-line recap | "So: the pilot in command answers for the flight. Preflight action means all available information. And NWKRAFT makes sure you miss none of it." |
| 9 | END | 118.44 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `plane3d`

```json
{"load": {"seats": {"pilot": 1, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [1.5, 1.7, 8.0], "at": [0, 1.2, -1.6], "fov": 38}, {"t": 7.01, "pos": [1.1, 1.55, 5.4], "at": [0.1, 1.2, -1.8], "fov": 38}], "grade": "saturate(1.05) sepia(.05)", "duration": 7.36, "scale": 0.75}
```

### Shot 2: TEACH, demo `board`

```json
{"kicker": "Mission briefing · How it works", "title": "Who is responsible", "layout": "list", "cols": 2, "items": [{"t": 2.12, "head": "The pilot in command", "body": "Directly responsible for, and the final authority as to, the operation of that aircraft", "num": "14 CFR 91.3(a)", "tn": 3.24}, {"t": 14.36, "head": "So the planning is yours", "tone": "ok"}], "duration": 16.06}
```

### Shot 3: TEACH, demo `tour`

```json
{"page": "#/1", "keys": [{"t": 0, "view": {"sel": "#lesson-brief-nwkraft .card>p:first-child", "pad": 24, "max": 1.9}, "spot": "#lesson-brief-nwkraft .card>p:first-child", "move": 0.01}], "duration": 15.24}
```

### Shot 4: TEACH, demo `board`

```json
{"kicker": "Mission briefing · How it works", "title": "All available information includes", "layout": "grid", "cols": 2, "items": [{"t": 4.64, "head": "Weather reports and forecasts", "tag": "Away from the airport"}, {"t": 7.18, "head": "Fuel requirements", "tag": "Away from the airport"}, {"t": 8.34, "head": "Alternatives", "tag": "Away from the airport"}, {"t": 13.72, "head": "Known traffic delays from ATC", "tag": "Away from the airport"}, {"t": 19.043, "head": "Runway lengths", "tag": "Every flight", "tone": "ok"}, {"t": 23.403, "head": "Takeoff and landing distances", "tag": "Every flight", "tone": "ok"}], "duration": 25.123}
```

### Shot 5: TEACH, demo `plane3d`

```json
{"load": {"seats": {"pilot": 1, "front": 1, "rearL": 1, "rearR": 0}, "bags": [{"id": "duffel", "at": "b1"}, {"id": "carryon", "at": "b1"}, {"id": "backpack", "at": "b1"}], "fuelGal": 44}, "rig": {"door_L": 0, "baggage_door": 0}, "cam": [{"t": 0, "pos": [7.5, 0.7, 1.0], "at": [0, 1.2, -3.0], "fov": 38}, {"t": 10.05, "pos": [6.6, 0.8, -6.5], "at": [0, 1.2, -3.4], "fov": 38}], "labels": [{"t": [6.78, 10.05], "text": "Decide on the ground", "at": {"st": 80, "y": 2.7}, "kind": "ok"}], "grade": "saturate(1.05) sepia(.05)", "duration": 10.4, "scale": 0.75}
```

### Shot 6: TEACH, demo `board`

```json
{"kicker": "Mission briefing · How it works", "title": "NWKRAFT", "layout": "letters", "cols": 2, "items": [{"t": 5.16, "head": "NOTAMs", "big": "N"}, {"t": 6.22, "head": "Weather", "big": "W"}, {"t": 7.0, "head": "Known ATC delays", "big": "K"}, {"t": 10.24, "head": "Runway lengths", "big": "R"}, {"t": 12.84, "head": "Alternatives", "big": "A"}, {"t": 13.64, "head": "Fuel requirements", "big": "F"}, {"t": 16.12, "head": "Takeoff and landing distances", "big": "T"}], "duration": 18.98}
```

### Shot 7: TEACH, demo `board`

```json
{"kicker": "Mission briefing · How it works", "title": "Two honest notes", "layout": "list", "cols": 2, "items": [{"t": 3.26, "head": "NOTAMs", "body": "Not named in the rule; the AIM says all available information includes NOTAMs"}, {"t": 14.0, "head": "NWKRAFT", "body": "A memory aid instructors use, not the rule's wording", "tone": "amber"}], "duration": 19.66}
```

### Shot 8: TEACH, demo `board`

```json
{"kicker": "Mission briefing · Recap", "title": "Remember", "layout": "list", "cols": 2, "items": [{"t": 0.36, "head": "The pilot in command answers for the flight"}, {"t": 5.16, "head": "Preflight action: all available information"}, {"t": 9.82, "head": "NWKRAFT: miss none of it", "tone": "ok"}], "duration": 12.42}
```

