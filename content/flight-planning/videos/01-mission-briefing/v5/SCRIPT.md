# fp-01-v5: Mission briefing: three mistakes and a recap

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: fp-01-v5
- Module 1, video 5 of 5: Mistakes and recap
- Title: Mission briefing: three mistakes and a recap
- Target length: 2:00
- Made: 2:02.067 (122.067 s), 254 words of narration as spoken (253 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.9 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Three planning mistakes catch new pilots again and again, and each one is easy to fix on the ground. Here's how each one shows up, and how to catch it.
- Mistake one: treating planning as paperwork. The boxes get filled in, but nobody asks what the answers mean for this flight. Catch it with one question at every step: does this change my go or no-go decision?  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-13 (the 5 Ps: the easiest point to cancel a flight)_
- Mistake two: skipping the NOTAMs. They're temporary, so they aren't on your chart: a closed runway, a light out, a flight restriction. Catch it by reading the NOTAMs for every airport you'll use, and along your route. On our trip, a NOTAM closes the runway you planned to land on at Sioux City, for your whole visit.  
  _Source: AIM (effective July 9, 2026, Change 3), paragraph 5-1-3; PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-9; Practice scenario, Tekamah to Sioux City (planning/data/scenarios/practice-tqe-sux.json): made up for training_
- Mistake three: checking the runway at home, but not at the other end. The rule asks for runway lengths at every airport of intended use. Catch it by writing down the runway length at the destination, and it's smart to check the alternate too.  
  _Source: 14 CFR 91.103 (eCFR, current as of Dec 11, 2026)_
- The memory aid: NWKRAFT. NOTAMs, weather, known ATC delays, runway lengths, alternatives, fuel requirements, takeoff and landing distances.  
  _Source: NWKRAFT: a common instructor memory aid for 14 CFR 91.103, not FAA wording (VERIFY)_
- Four things to remember. The pilot in command is the final authority. Before every flight, become familiar with all available information. For every flight, that includes runway lengths and takeoff and landing distances. And NWKRAFT tells you what to check, and which step covers it.  
  _Source: 14 CFR 91.3(a) (eCFR, current as of Dec 11, 2026); 14 CFR 91.103 (eCFR, current as of Dec 11, 2026); NWKRAFT: a common instructor memory aid for 14 CFR 91.103, not FAA wording (VERIFY)_
- Now try it yourself. Open Step 1, read the mission card, and match each NWKRAFT letter to the step that covers it.

## Shot list

SCENE shots are 3D renders of the site's own Cessna model (models/c172s.glb) and the Section 3 airport, recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site's real components in demo mode with the practice scenario's data (planning/data/scenarios/practice-tqe-sux.json).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 12.22 s | 3D: the airplane on the ramp at Tekamah, a slow push toward the cabin | "Three planning mistakes catch new pilots again and again, and each one is easy to fix on the ground. Here's how each one shows up, and how to catch it." |
| 2 | TEACH | 11.72 s | 18.10 s | Board: mistake one, how it shows up and how to catch it | "Mistake one: treating planning as paperwork. The boxes get filled in, but nobody asks what the answers mean for this flight. Catch it with one question at every step: does this change my go or no-go decision?" |
| 3 | TEACH | 29.32 s | 25.18 s | Board: mistake two, skipping the NOTAMs | "Mistake two: skipping the NOTAMs. They're temporary, so they aren't on your chart: a closed runway, a light out, a flight restriction. Catch it by reading the NOTAMs for every airport you'll use, and along your route. On our trip, a NOTAM closes the runway you planned to land on at Sioux City, for your whole visit." |
| 4 | TEACH | 54.00 s | 19.36 s | Board: mistake three, runway length checked only at home | "Mistake three: checking the runway at home, but not at the other end. The rule asks for runway lengths at every airport of intended use. Catch it by writing down the runway length at the destination, and it's smart to check the alternate too." |
| 5 | TEACH | 72.86 s | 13.66 s | Board: NWKRAFT, the seven letters | "The memory aid: NWKRAFT. NOTAMs, weather, known ATC delays, runway lengths, alternatives, fuel requirements, takeoff and landing distances." |
| 6 | TEACH | 86.02 s | 23.90 s | Board: four things to remember, in the lesson words | "Four things to remember. The pilot in command is the final authority. Before every flight, become familiar with all available information. For every flight, that includes runway lengths and takeoff and landing distances. And NWKRAFT tells you what to check, and which step covers it." |
| 7 | SCENE | 109.42 s | 10.88 s | 3D: the airplane on the ramp, the camera rising slowly over the wing | "Now try it yourself. Open Step 1, read the mission card, and match each NWKRAFT letter to the step that covers it." |
| 8 | END | 119.80 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `plane3d`

```json
{"load": {"seats": {"pilot": 1, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "rig": {"door_L": 1, "baggage_door": 0}, "cam": [{"t": 0, "pos": [6.5, 2.2, 3.0], "at": [0, 1.1, -2.6], "fov": 38}, {"t": 12.22, "pos": [4.6, 1.8, 0.6], "at": [0.2, 1.1, -2.6], "fov": 38}], "grade": "saturate(1.05) sepia(.05)", "duration": 12.57, "scale": 0.75}
```

### Shot 2: TEACH, demo `board`

```json
{"kicker": "Mission briefing · Mistakes", "title": "Mistake 1: planning as paperwork", "layout": "list", "cols": 2, "items": [{"t": 5.08, "head": "How it shows up", "body": "Boxes filled in; nobody asks what the answers mean for this flight", "tone": "no"}, {"t": 10.88, "head": "How to catch it", "body": "At every step: does this change my go or no-go decision?", "tone": "ok"}], "duration": 18.45}
```

### Shot 3: TEACH, demo `board`

```json
{"kicker": "Mission briefing · Mistakes", "title": "Mistake 2: skipping the NOTAMs", "layout": "list", "cols": 2, "items": [{"t": 4.82, "head": "How it shows up", "body": "Temporary, so not on your chart: a closed runway, a light out, a flight restriction", "tone": "no"}, {"t": 11.28, "head": "How to catch it", "body": "Read the NOTAMs for every airport you'll use, and along your route", "tone": "ok"}, {"t": 17.98, "head": "On our trip", "body": "A NOTAM closes your planned landing runway at Sioux City", "tone": "amber"}], "duration": 25.53}
```

### Shot 4: TEACH, demo `board`

```json
{"kicker": "Mission briefing · Mistakes", "title": "Mistake 3: only the home runway", "layout": "list", "cols": 2, "items": [{"t": 6.58, "head": "How it shows up", "body": "Runway checked at home, not at the other end. The rule: every airport of intended use", "tone": "no"}, {"t": 11.84, "head": "How to catch it", "body": "Write down the destination's runway length; check the alternate too", "tone": "ok"}], "duration": 19.71}
```

### Shot 5: TEACH, demo `board`

```json
{"kicker": "Mission briefing · Recap", "title": "NWKRAFT", "layout": "letters", "cols": 2, "items": [{"t": 4.16, "head": "NOTAMs", "big": "N"}, {"t": 4.68, "head": "Weather", "big": "W"}, {"t": 5.94, "head": "Known ATC delays", "big": "K"}, {"t": 7.7, "head": "Runway lengths", "big": "R"}, {"t": 8.76, "head": "Alternatives", "big": "A"}, {"t": 10.42, "head": "Fuel requirements", "big": "F"}, {"t": 11.76, "head": "Takeoff and landing distances", "big": "T"}], "duration": 14.01}
```

### Shot 6: TEACH, demo `board`

```json
{"kicker": "Mission briefing · Recap", "title": "Four things to remember", "layout": "list", "cols": 2, "items": [{"t": 4.0, "head": "The pilot in command is the final authority"}, {"t": 7.68, "head": "Before every flight: all available information"}, {"t": 13.24, "head": "Every flight: runway lengths, takeoff and landing distances"}, {"t": 20.08, "head": "NWKRAFT: what to check, and which step covers it", "tone": "ok"}], "duration": 24.25}
```

### Shot 7: SCENE, demo `plane3d`

```json
{"load": {"seats": {"pilot": 0, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "rig": {"door_L": 1, "baggage_door": 0}, "cam": [{"t": 0, "pos": [4.4, 1.7, -1.8], "at": [0.2, 1.1, -3.0], "fov": 40}, {"t": 10.88, "pos": [7.5, 3.2, 1.2], "at": [0.2, 1.0, -3.2], "fov": 40}], "grade": "saturate(1.05) sepia(.05)", "duration": 11.23, "scale": 0.75}
```

