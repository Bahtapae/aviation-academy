# fp-02-v1: Why the pilot is checked first

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: fp-02-v1
- Module 2, video 1 of 5: Why it matters
- Title: Why the pilot is checked first
- Target length: 2:00
- Made: 1:59.933 (119.933 s), 243 words of narration as spoken (243 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.9 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- A perfect morning. Clear sky, light wind, the airplane ready. And the phone keeps buzzing. Everyone at the other end is waiting.  
  _Source: Practice scenario mission and risk items (practice-tqe-sux.json: mission, risk): made up for training_
- Today it's Maya's family. She told them you'd all be there by noon. Nothing on that screen is about the weather or the airplane. But it can still change the flight.  
  _Source: Practice scenario mission and risk items (practice-tqe-sux.json: mission, risk): made up for training_
- Here's why that matters. The FAA estimates that about 80 percent of all aviation accidents are related to human factors: the pilot's side of the flight, not the machine's.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-1_
- The FAA has a name for that pull: an external pressure. It's an influence from outside the flight that creates pressure to complete it, often at the expense of safety.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-9_
- And the handbook calls managing external pressure the single most important key to risk management, because it's the one risk that can make a pilot ignore all the others.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-10_
- That's why Step 2, Pilot and risk check, comes before the weather, the route or the airplane. It starts with you.
- IMSAFE checks you, the pilot: illness, medication, stress, alcohol, fatigue and emotion.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-8_
- PAVE sorts every risk of the trip into four places: the pilot, the aircraft, the environment, and external pressures, like that buzzing phone.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-8; PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-9_
- And personal minimums are the limits you set for yourself, calmly, before there's a trip to want. Step 3's weather check holds the forecast up against them.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-17_
- Next, the key terms. Then we'll run these checks on our own pilot, the one with the buzzing phone.

## Shot list

SCENE shots are 3D renders of the site's own Cessna model (models/c172s.glb) and the Section 3 airport, recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site's real components in demo mode with the practice scenario's data (planning/data/scenarios/practice-tqe-sux.json).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 24.30 s | 3D: the airplane on the ramp under a wide sky, the pilot in the left seat, door open; a phone in the corner buzzes three times (shapes only on its screen, no text) | "A perfect morning. Clear sky, light wind, the airplane ready. And the phone keeps buzzing. Everyone at the other end is waiting." "Today it's Maya's family. She told them you'd all be there by noon. Nothing on that screen is about the weather or the airplane. But it can still change the flight." |
| 2 | TEACH | 23.80 s | 42.28 s | Board: external pressure, the PHAK's definition, then why managing it matters most | "Here's why that matters. The FAA estimates that about 80 percent of all aviation accidents are related to human factors: the pilot's side of the flight, not the machine's." "The FAA has a name for that pull: an external pressure. It's an influence from outside the flight that creates pressure to complete it, often at the expense of safety." "And the handbook calls managing external pressure the single most important key to risk management, because it's the one risk that can make a pilot ignore all the others." |
| 3 | TEACH | 65.58 s | 10.17 s | The real Step 2 page: its title, its opening line and the four tabs | "That's why Step 2, Pilot and risk check, comes before the weather, the route or the airplane. It starts with you." |
| 4 | TEACH | 75.25 s | 9.35 s | The real IMSAFE cards, each lit as the voice names it | "IMSAFE checks you, the pilot: illness, medication, stress, alcohol, fatigue and emotion." |
| 5 | TEACH | 84.10 s | 12.73 s | The real PAVE quadrants, lit in turn; the external pressures card stays lit | "PAVE sorts every risk of the trip into four places: the pilot, the aircraft, the environment, and external pressures, like that buzzing phone." |
| 6 | TEACH | 96.33 s | 13.43 s | The real personal minimums form: the first two scales | "And personal minimums are the limits you set for yourself, calmly, before there's a trip to want. Step 3's weather check holds the forecast up against them." |
| 7 | SCENE | 109.26 s | 8.91 s | 3D: the airplane on the ramp, the camera rising slowly over the wing | "Next, the key terms. Then we'll run these checks on our own pilot, the one with the buzzing phone." |
| 8 | END | 117.68 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `plane3d`

```json
{"load": {"seats": {"pilot": 1, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "rig": {"door_L": 1, "baggage_door": 0}, "phone": [{"t": [7.03, 8.13]}, {"t": [10.43, 11.53]}, {"t": [22.842, 23.942]}], "cam": [{"t": 0, "pos": [6.0, 0.55, 5.5], "at": [0, 2.4, -2.5], "fov": 46}, {"t": 24.304, "pos": [4.4, 0.75, 3.2], "at": [0.1, 1.9, -2.6], "fov": 44}], "grade": "saturate(1.05) sepia(.05)", "duration": 24.654, "scale": 0.75}
```

### Shot 2: TEACH, demo `board`

```json
{"kicker": "Pilot and risk check · Why it matters", "title": "External pressure", "layout": "list", "cols": 2, "items": [{"t": 5.57, "head": "About 80 percent", "body": "of aviation accidents are related to human factors", "tone": "no"}, {"t": 19.702, "head": "External pressure", "body": "An influence from outside the flight that creates pressure to complete it, often at the expense of safety", "tone": "amber"}, {"t": 34.094, "head": "The single most important key to risk management", "body": "It can make a pilot ignore all the other risks", "tone": "no"}], "duration": 42.626}
```

### Shot 3: TEACH, demo `tour`

```json
{"page": "#/2", "keys": [{"t": 0, "view": null, "spot": ".page.risk h2.step", "move": 0.01}, {"t": 4.23, "view": {"sel": ".page.risk .tabs", "pad": 30, "max": 2.0}, "spot": ".page.risk .tabs", "move": 1.3}], "css": ".cite{visibility:hidden}.imc .ex,.imc .phq,.imc .take{visibility:hidden}.page.risk>.kicker,.page.risk .kicker{visibility:hidden}", "duration": 10.522}
```

### Shot 4: TEACH, demo `tour`

```json
{"page": "#/2", "keys": [{"t": 0, "view": {"sel": "ol.ims", "pad": 16}, "spot": "ol.ims", "move": 0.01}, {"t": 3.99, "spot": ".imc:nth-child(1)"}, {"t": 4.89, "spot": ".imc:nth-child(2)"}, {"t": 5.45, "spot": ".imc:nth-child(3)"}, {"t": 6.47, "spot": ".imc:nth-child(4)"}, {"t": 7.23, "spot": ".imc:nth-child(5)"}, {"t": 8.23, "spot": ".imc:nth-child(6)"}], "css": ".cite{visibility:hidden}.imc .ex,.imc .phq,.imc .take{visibility:hidden}", "duration": 9.698}
```

### Shot 5: TEACH, demo `tour`

```json
{"page": "#/2/pave", "keys": [{"t": 0, "view": {"sel": ".paveq", "pad": 16}, "spot": ".paveq", "move": 0.01}, {"t": 5.85, "spot": ".pq-P"}, {"t": 6.93, "spot": ".pq-A"}, {"t": 8.19, "spot": ".pq-V"}, {"t": 9.85, "spot": ".pq-E"}], "css": ".cite{visibility:hidden}.pq .here{visibility:hidden}.pq-E .here{visibility:visible}.sgi .why{visibility:hidden}", "duration": 13.082}
```

### Shot 6: TEACH, demo `tour`

```json
{"page": "#/2/minimums", "keys": [{"t": 0, "view": {"sel": "#mins", "pad": 10, "top": 10, "max": 1.3}, "spot": "#mins", "move": 0.01}], "css": ".cite{visibility:hidden}#mins .mf p.small,#mins>p.small{visibility:hidden}", "duration": 13.782}
```

### Shot 7: SCENE, demo `plane3d`

```json
{"load": {"seats": {"pilot": 1, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "rig": {"door_L": 1, "baggage_door": 0}, "cam": [{"t": 0, "pos": [4.4, 1.7, -1.8], "at": [0.2, 1.1, -3.0], "fov": 40}, {"t": 8.912, "pos": [7.5, 3.2, 1.2], "at": [0.2, 1.0, -3.2], "fov": 40}], "grade": "saturate(1.05) sepia(.05)", "duration": 9.262, "scale": 0.75}
```

