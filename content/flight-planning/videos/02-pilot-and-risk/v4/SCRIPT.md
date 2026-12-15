# fp-02-v4: Running IMSAFE, PAVE and personal minimums on our pilot

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: fp-02-v4
- Module 2, video 4 of 5: Watch it done
- Title: Running IMSAFE, PAVE and personal minimums on our pilot
- Target length: 2:00
- Made: 2:04.833 (124.833 s), 264 words of narration as spoken (258 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Let's run Step 2 on our pilot, the morning of the flight.  
  _Source: Practice scenario mission and risk items (practice-tqe-sux.json: mission, risk): made up for training_
- Start with IMSAFE.  
  _Source: Practice scenario mission and risk items (practice-tqe-sux.json: mission, risk): made up for training_
- Medication: last night, an allergy pill with diphenhydramine. It can cause drowsiness for a long time. If in doubt, ask an aviation medical examiner before you fly.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 17, p. 17-16; PHAK, FAA-H-8083-25C (2023), ch. 17, p. 17-18_
- Alcohol: two beers that ended at 11:00 PM, and takeoff at 9:30 AM. That clears the 8 hours, but a hangover would still mean under the influence.  
  _Source: 14 CFR 91.17(a) (eCFR, current as of Dec 11, 2026); PHAK, FAA-H-8083-25C (2023), ch. 17, p. 17-15_
- Fatigue: about four hours of sleep. The FAA calls fatigue one of the most insidious hazards, because you may not notice it until you make serious errors.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-8_
- Now PAVE. Maya's family expects you by noon: E, external pressures. Four hours of sleep: P, the pilot. A full load with the auxiliary tanks topped off would be overweight: A, the aircraft. Gusty winds at Sioux City: V, environment.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-8; PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-9; Practice scenario mission and risk items (practice-tqe-sux.json: mission, risk): made up for training_
- The external pressure is the one to manage first. The handbook suggests building in extra time, telling the people waiting that you may be late, and having another plan, like leaving early enough to drive.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-10_
- Last, personal minimums. The grey mark is the legal floor. Our pilot sets a ceiling of 3,000 feet, not the legal 1,000, and 5 miles of visibility, not 3.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-17; 14 CFR 91.155(c) and (d) (eCFR; the site's Step 2 legal floors, checked Dec 15, 2026)_
- Winds up to 15 knots, a crosswind of 10, as far as their experience goes, and day only for now. Then save.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-8_
- To double-check: 3,000 over 1,000, 5 miles over 3. Every limit sits above the legal floor, and you set it now, not on the ramp. Step 3's weather check holds the forecast up against these numbers.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-17; 14 CFR 91.155(c) and (d) (eCFR; the site's Step 2 legal floors, checked Dec 15, 2026)_

## Shot list

SCENE shots are 3D renders of the site's own Cessna model (models/c172s.glb) and the Section 3 airport, recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site's real components in demo mode with the practice scenario's data (planning/data/scenarios/practice-tqe-sux.json).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 4.37 s | 3D: the pilot alone in the left seat on the ramp, seen through the open door, the camera easing in | "Let's run Step 2 on our pilot, the morning of the flight." |
| 2 | TEACH | 3.87 s | 41.36 s | The real IMSAFE cards: Medication, Alcohol and Fatigue, each example lit as the voice reads it | "Start with IMSAFE." "Medication: last night, an allergy pill with diphenhydramine. It can cause drowsiness for a long time. If in doubt, ask an aviation medical examiner before you fly." "Alcohol: two beers that ended at 11:00 PM, and takeoff at 9:30 AM. That clears the 8 hours, but a hangover would still mean under the influence." "Fatigue: about four hours of sleep. The FAA calls fatigue one of the most insidious hazards, because you may not notice it until you make serious errors." |
| 3 | TEACH | 44.73 s | 20.90 s | The real PAVE sorting game: four items sorted as the voice names them | "Now PAVE. Maya's family expects you by noon: E, external pressures. Four hours of sleep: P, the pilot. A full load with the auxiliary tanks topped off would be overweight: A, the aircraft. Gusty winds at Sioux City: V, environment." |
| 4 | TEACH | 65.13 s | 15.69 s | Board: three ways the PHAK suggests to release the pressure | "The external pressure is the one to manage first. The handbook suggests building in extra time, telling the people waiting that you may be late, and having another plan, like leaving early enough to drive." |
| 5 | TEACH | 80.32 s | 25.50 s | The real personal minimums form, filled in field by field; each number shows as the voice says it | "Last, personal minimums. The grey mark is the legal floor. Our pilot sets a ceiling of 3,000 feet, not the legal 1,000, and 5 miles of visibility, not 3." "Winds up to 15 knots, a crosswind of 10, as far as their experience goes, and day only for now. Then save." |
| 6 | TEACH | 105.32 s | 17.75 s | Board: the saved minimums against the legal floors | "To double-check: 3,000 over 1,000, 5 miles over 3. Every limit sits above the legal floor, and you set it now, not on the ramp. Step 3's weather check holds the forecast up against these numbers." |
| 7 | END | 122.57 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `plane3d`

```json
{"load": {"seats": {"pilot": 1, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "rig": {"door_L": 1, "baggage_door": 0}, "cam": [{"t": 0, "pos": [4.4, 1.5, -1.3], "at": [0.25, 1.15, -2.45], "fov": 38}, {"t": 4.37, "pos": [3.3, 1.45, -1.5], "at": [0.25, 1.15, -2.45], "fov": 38}], "grade": "saturate(1.05) sepia(.05)", "duration": 4.72, "scale": 0.75}
```

### Shot 2: TEACH, demo `tour`

```json
{"page": "#/2", "keys": [{"t": 0, "view": {"sel": "ol.ims", "pad": 16}, "spot": "ol.ims", "move": 0.01}, {"t": 1.943, "view": {"sel": ".imc:nth-child(2)", "pad": 14, "max": 1.7}, "spot": ".imc:nth-child(2)", "move": 1.0}, {"t": 16.205, "view": {"sel": ".imc:nth-child(4)", "pad": 14, "max": 1.7}, "spot": ".imc:nth-child(4)", "move": 1.0, "do": [{"type": "class", "sel": ".imc:nth-child(4)", "cls": "vx"}]}, {"t": 28.908, "view": {"sel": ".imc:nth-child(5)", "pad": 14, "max": 1.7}, "spot": ".imc:nth-child(5)", "move": 1.0, "do": [{"type": "class", "sel": ".imc:nth-child(5)", "cls": "vx"}]}], "css": ".cite{visibility:hidden}.imc .take{visibility:hidden}.imc:nth-child(4) .phq{visibility:hidden}.imc:nth-child(4):not(.vx) .ex,.imc:nth-child(5):not(.vx) .ex{visibility:hidden}", "duration": 41.708}
```

### Shot 3: TEACH, demo `tour`

```json
{"page": "#/2/pave", "keys": [{"t": 0, "view": {"sel": ".sortgame", "pad": 14, "top": 10, "max": 1.25}, "spot": ".sgl", "move": 0.01}, {"t": 5.06, "spot": ".sgi[data-it=\"s1\"]", "do": [{"type": "click", "sel": ".sgi[data-it=\"s1\"] [data-pave=\"E\"]"}]}, {"t": 9.02, "spot": ".sgi[data-it=\"s2\"]", "do": [{"type": "click", "sel": ".sgi[data-it=\"s2\"] [data-pave=\"P\"]"}]}, {"t": 16.02, "spot": ".sgi[data-it=\"s3\"]", "do": [{"type": "click", "sel": ".sgi[data-it=\"s3\"] [data-pave=\"A\"]"}]}, {"t": 19.8, "spot": ".sgi[data-it=\"s4\"]", "do": [{"type": "click", "sel": ".sgi[data-it=\"s4\"] [data-pave=\"V\"]"}]}], "css": ".cite{visibility:hidden}.pq .here{visibility:hidden}.pq-E .here{visibility:visible}.sgi .why{visibility:hidden}.sortgame .score{visibility:hidden}", "duration": 21.25}
```

### Shot 4: TEACH, demo `board`

```json
{"kicker": "Pilot and risk check · Watch it done", "title": "Release the pressure", "layout": "list", "cols": 2, "items": [{"t": 7.38, "head": "Build in extra time", "tone": "ok"}, {"t": 9.56, "head": "Tell them you may be late", "tone": "ok"}, {"t": 12.32, "head": "Have another plan", "body": "Like leaving early enough to drive", "tone": "ok"}], "duration": 16.04}
```

### Shot 5: TEACH, demo `tour`

```json
{"page": "#/2/minimums", "keys": [{"t": 0, "view": {"sel": "#mins .mf:nth-of-type(1)", "pad": 20, "max": 1.45}, "spot": "#mins .mf:nth-of-type(1)", "move": 0.01}, {"t": 6.22, "do": [{"type": "slide", "sel": "#m-ceilingFt-r", "from": 1000, "to": 3000, "dur": 1.2}]}, {"t": 11.44, "view": {"sel": "#mins .mf:nth-of-type(2)", "pad": 20, "max": 1.45}, "spot": "#mins .mf:nth-of-type(2)", "move": 0.8, "do": [{"type": "slide", "sel": "#m-visSM-r", "from": 3, "to": 5, "dur": 1.2}]}, {"t": 14.803, "view": {"sel": "#mins .mf:nth-of-type(3)", "pad": 20, "max": 1.45}, "spot": "#mins .mf:nth-of-type(3)", "move": 0.8, "do": [{"type": "slide", "sel": "#m-windKt-r", "from": 0, "to": 15, "dur": 1.2}]}, {"t": 17.583, "view": {"sel": "#mins .mf:nth-of-type(4)", "pad": 20, "max": 1.45}, "spot": "#mins .mf:nth-of-type(4)", "move": 0.8, "do": [{"type": "slide", "sel": "#m-xwindKt-r", "from": 0, "to": 10, "dur": 1.2}]}, {"t": 22.063, "view": {"sel": "#mins fieldset.night", "pad": 30, "max": 1.6}, "spot": "#mins fieldset.night", "move": 0.8, "do": [{"type": "click", "sel": "#mins fieldset.night label:first-child input"}]}, {"t": 23.803, "view": {"sel": "#mins .mact", "pad": 30, "max": 1.6}, "spot": "#mins .mact", "move": 0.6, "do": [{"type": "click", "sel": "#mins .mact button"}]}], "css": ".cite{visibility:hidden}#mins .mf.res{visibility:hidden}#mins>p.small{visibility:hidden}#m-xwindKt-d,#m-windKt-d,#m-ceilingFt-d,#m-visSM-d{visibility:hidden}", "duration": 25.853}
```

### Shot 6: TEACH, demo `board`

```json
{"kicker": "Pilot and risk check · Watch it done", "title": "Double-check", "layout": "grid", "cols": 2, "items": [{"t": 1.48, "head": "Ceiling", "body": "Legal floor 1,000 ft; ours 3,000 ft", "tone": "ok"}, {"t": 4.96, "head": "Visibility", "body": "Legal floor 3 miles; ours 5 miles", "tone": "ok"}, {"t": 10.48, "head": "Set now, on the ground", "body": "Not on the ramp", "tone": "ok"}, {"t": 12.88, "head": "Step 3 uses them", "body": "The forecast against your numbers"}], "duration": 18.1}
```

