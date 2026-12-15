# fp-01-v1: Why the planning comes first

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: fp-01-v1
- Module 1, video 1 of 5: Why it matters
- Title: Why the planning comes first
- Target length: 2:00
- Made: 1:59.100 (119.1 s), 274 words of narration as spoken (266 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.9 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Saturday morning in Tekamah. Three people on board, bags in the back, a clear blue sky, and a pilot who looks completely calm as the airplane starts to roll.  
  _Source: Practice scenario, Tekamah to Sioux City (planning/data/scenarios/practice-tqe-sux.json): made up for training_
- How can they be that calm? Let's rewind, to before anyone got in.
- Before they touched the airplane, they flew the whole trip on the ground: the route, the weather, the people and the bags, the fuel, and the runways at both ends.  
  _Source: 14 CFR 91.103 (eCFR, current as of Dec 11, 2026)_
- The FAA's handbook puts it plainly. The easiest point to cancel a flight due to bad weather is before the pilot and passengers walk out the door and load the aircraft.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-13 (the 5 Ps: the easiest point to cancel a flight)_
- So the best place to find a problem is on the ground, before the engine starts.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 2, p. 2-13 (the 5 Ps: the easiest point to cancel a flight)_
- That's what this module is about. In Step 1, Mission briefing, you see the whole flight before you plan any of it: Tekamah to Sioux City, about 39 nautical miles, with Le Mars as the alternate.  
  _Source: Practice scenario, Tekamah to Sioux City (planning/data/scenarios/practice-tqe-sux.json): made up for training_
- On board: you, Maya and Sam, and three bags. And there's a catch. Maya has told her family you'll be there by noon.  
  _Source: Practice scenario, Tekamah to Sioux City (planning/data/scenarios/practice-tqe-sux.json): made up for training_
- Then the rule behind all of it. 14 CFR 91.103, preflight action, says the pilot in command must become familiar with all available information concerning the flight.  
  _Source: 14 CFR 91.103 (eCFR, current as of Dec 11, 2026)_
- Pilots remember what that covers with NWKRAFT: seven items, and each one is a step in your plan.  
  _Source: NWKRAFT: a common instructor memory aid for 14 CFR 91.103, not FAA wording (VERIFY)_
- The tracker on the left starts at 0 of 7, and ticks each letter as you finish its step.
- Next: the key terms, then the rule itself, letter by letter. Plan it on the ground, and you take off already knowing what's ahead.

## Shot list

SCENE shots are 3D renders of the site's own Cessna model (models/c172s.glb) and the Section 3 airport, recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site's real components in demo mode with the practice scenario's data (planning/data/scenarios/practice-tqe-sux.json).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 18.51 s | 3D: the airplane full on the ramp at Tekamah, the prop turning; it starts to roll. Then the picture rewinds: doors open, the people and bags go back out | "Saturday morning in Tekamah. Three people on board, bags in the back, a clear blue sky, and a pilot who looks completely calm as the airplane starts to roll." "How can they be that calm? Let's rewind, to before anyone got in." |
| 2 | TEACH | 18.01 s | 12.32 s | Board: the five things the pilot planned on the ground, each appearing as the voice names it | "Before they touched the airplane, they flew the whole trip on the ground: the route, the weather, the people and the bags, the fuel, and the runways at both ends." |
| 3 | TEACH | 29.83 s | 19.79 s | Board: the PHAK's sentence on the easiest point to cancel a flight, then the module's rule of thumb | "The FAA's handbook puts it plainly. The easiest point to cancel a flight due to bad weather is before the pilot and passengers walk out the door and load the aircraft." "So the best place to find a problem is on the ground, before the engine starts." |
| 4 | TEACH | 49.12 s | 26.03 s | The real Step 1 page: the mission card, lit part by part (route strip, the people, the bags, the pressure); numbers the voice does not say are hidden | "That's what this module is about. In Step 1, Mission briefing, you see the whole flight before you plan any of it: Tekamah to Sioux City, about 39 nautical miles, with Le Mars as the alternate." "On board: you, Maya and Sam, and three bags. And there's a catch. Maya has told her family you'll be there by noon." |
| 5 | TEACH | 74.65 s | 25.53 s | The real Step 1 page: the 91.103 text, then the seven NWKRAFT tiles | "Then the rule behind all of it. 14 CFR 91.103, preflight action, says the pilot in command must become familiar with all available information concerning the flight." "Pilots remember what that covers with NWKRAFT: seven items, and each one is a step in your plan." |
| 6 | TEACH | 99.68 s | 7.94 s | The real page's NWKRAFT tracker on the left, zoomed in; the letters tick one by one | "The tracker on the left starts at 0 of 7, and ticks each letter as you finish its step." |
| 7 | SCENE | 107.12 s | 10.22 s | 3D: the airplane in cruise over the river valley, a slow move along its side | "Next: the key terms, then the rule itself, letter by letter. Plan it on the ground, and you take off already knowing what's ahead." |
| 8 | END | 116.84 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `plane3d`

```json
{"load": {"seats": {"pilot": 0, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "moves": [{"bag": "duffel", "to": "b1", "t": [0.4, 1.5]}, {"bag": "carryon", "to": "b1", "t": [1.0, 2.1]}, {"bag": "backpack", "to": "b1", "t": [1.6, 2.7]}], "fades": [{"who": "pilot", "t": [1.6, 2.2], "to": 1}, {"who": "front", "t": [2.0, 2.6], "to": 1}, {"who": "rearL", "t": [2.5, 3.1], "to": 1}], "rig": [{"k": "door_L", "t": [0, 0], "to": 1}, {"k": "baggage_door", "t": [0, 0], "to": 1}, {"k": "baggage_door", "t": [2.9, 3.5], "to": 0}, {"k": "door_L", "t": [3.3, 4.3], "to": 0}], "prop": 1300, "propStart": 4.5, "world": true, "place": {"x": -137.5, "z": -214, "h": 1.45, "hdg": 1.5707963}, "fly": {"v": 0, "acc": 0.25, "start": 16.74}, "remap": [[0, 4.4], [16.15, null], [18.15, 0], [999, 0]], "rewind": [16.15, 18.15], "cam": [{"t": 0, "pos": [-149, 1.5, -200], "at": "plane", "fit": 0.66}, {"t": 18.51, "pos": [-147.5, 1.7, -198.5], "at": "plane", "fit": 0.74}], "grade": "saturate(1.05) sepia(.05)", "duration": 18.86, "scale": 0.75}
```

### Shot 2: TEACH, demo `board`

```json
{"kicker": "Mission briefing · Why it matters", "title": "Planned on the ground", "layout": "list", "cols": 2, "items": [{"t": 5.7, "head": "The route"}, {"t": 6.46, "head": "The weather"}, {"t": 8.12, "head": "The people and the bags"}, {"t": 8.82, "head": "The fuel"}, {"t": 11.22, "head": "The runways at both ends"}], "duration": 12.67}
```

### Shot 3: TEACH, demo `board`

```json
{"kicker": "Mission briefing · Why it matters", "title": "The FAA's advice", "layout": "list", "cols": 2, "items": [{"t": 4.54, "head": "“The easiest point to cancel a flight due to bad weather is before the pilot and passengers walk out the door and load the aircraft.”", "tag": "Pilot's Handbook of Aeronautical Knowledge"}, {"t": 13.69, "head": "Find the problem on the ground, before the engine starts", "tone": "ok"}], "duration": 20.14}
```

### Shot 4: TEACH, demo `tour`

```json
{"page": "#/1", "keys": [{"t": 0, "view": {"sel": ".mission.card", "pad": 18}, "spot": ".mission .strip", "move": 0.01}, {"t": 11.56, "do": [{"type": "class", "sel": "body", "cls": "nm"}]}, {"t": 16.95, "spot": ".mission .loads>div:nth-child(1)"}, {"t": 20.05, "spot": ".mission .loads>div:nth-child(2)"}, {"t": 22.79, "spot": ".mission .press"}], "css": ".mission .strip .altn small{visibility:hidden}.mission .who li>span:last-child{visibility:hidden}.mission .facts small{visibility:hidden}.mission .facts>div:nth-child(2) b{visibility:hidden}.mission .facts{visibility:hidden}body:not(.nm) .mission .strip .leg small{visibility:hidden}", "duration": 26.38}
```

### Shot 5: TEACH, demo `tour`

```json
{"page": "#/1", "keys": [{"t": 0, "view": {"sel": "#lesson-brief-nwkraft .card", "pad": 18}, "spot": "#lesson-brief-nwkraft .card>p:first-child", "move": 0.01}, {"t": 20.91, "spot": ".nwk-tiles"}], "css": ".nwk-tiles a{visibility:hidden}", "duration": 25.88}
```

### Shot 6: TEACH, demo `tour`

```json
{"page": "#/1", "keys": [{"t": 0, "view": {"sel": "#nwk", "pad": 16, "max": 2.0}, "spot": "#nwk", "move": 0.01}, {"t": 5.34, "do": [{"type": "class", "sel": "#nwk li:nth-child(1)", "cls": "on"}, {"type": "class", "sel": "#nwk-h small", "cls": "k1"}]}, {"t": 5.59, "do": [{"type": "class", "sel": "#nwk li:nth-child(2)", "cls": "on"}, {"type": "class", "sel": "#nwk-h small", "cls": "k2"}]}, {"t": 5.84, "do": [{"type": "class", "sel": "#nwk li:nth-child(3)", "cls": "on"}, {"type": "class", "sel": "#nwk-h small", "cls": "k3"}]}, {"t": 6.09, "do": [{"type": "class", "sel": "#nwk li:nth-child(4)", "cls": "on"}, {"type": "class", "sel": "#nwk-h small", "cls": "k4"}]}, {"t": 6.34, "do": [{"type": "class", "sel": "#nwk li:nth-child(5)", "cls": "on"}, {"type": "class", "sel": "#nwk-h small", "cls": "k5"}]}, {"t": 6.59, "do": [{"type": "class", "sel": "#nwk li:nth-child(6)", "cls": "on"}, {"type": "class", "sel": "#nwk-h small", "cls": "k6"}]}, {"t": 6.84, "do": [{"type": "class", "sel": "#nwk li:nth-child(7)", "cls": "on"}, {"type": "class", "sel": "#nwk-h small", "cls": "k7"}]}], "css": "#nwk li a{visibility:hidden}#rail>:not(#nwk){display:none!important}#nwk-h small[class*=k]{font-size:0}#nwk-h small.k1::after{content:\"1 of 7\";font:600 10.5px var(--display)}#nwk-h small.k2::after{content:\"2 of 7\";font:600 10.5px var(--display)}#nwk-h small.k3::after{content:\"3 of 7\";font:600 10.5px var(--display)}#nwk-h small.k4::after{content:\"4 of 7\";font:600 10.5px var(--display)}#nwk-h small.k5::after{content:\"5 of 7\";font:600 10.5px var(--display)}#nwk-h small.k6::after{content:\"6 of 7\";font:600 10.5px var(--display)}#nwk-h small.k7::after{content:\"7 of 7\";font:600 10.5px var(--display)}", "duration": 8.29}
```

### Shot 7: SCENE, demo `plane3d`

```json
{"place": {"x": -1800, "z": 2200, "h": 1050, "hdg": 0.9}, "fly": {"v": 55}, "prop": 2100, "load": {"seats": {"pilot": 1, "front": 1, "rearL": 1, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [9.5, 2.6, 2.5], "at": [0, 1.1, -2.6], "fov": 36}, {"t": 10.22, "pos": [10.5, 1.8, -5.5], "at": [0, 1.1, -3.0], "fov": 34}], "duration": 10.57, "scale": 0.75}
```

