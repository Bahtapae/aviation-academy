# hf-5-v3: What the ground and the wake do to the air

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: hf-5-v3
- Module 5, video 3 of 5: How it works
- Title: What the ground and the wake do to the air
- Target length: 2:00
- Made: 1:57.240 (117.24 s), 273 words of narration as spoken (261 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.9 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- A wing makes lift by pushing air down behind it, and the high-pressure air under it curls around the tips into vortices. Together they are the source of induced drag.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-11; PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-7_
- Bring the wing down near the ground, and the surface gets in the way. At a height of one wingspan, induced drag is only about 1.4 percent lower. At a quarter of the span, 23.5 percent. At a tenth, 47.6, nearly half.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-11_
- So ground effect matters most in the last few feet: the lift-off, and the flare just before touchdown. The static pressure near the ground rises a little too, so the airspeed indicator and altimeter can read slightly low.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-11; Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 6, p. 6-10_
- Climb out of it, and the reverse happens. The wing needs more angle of attack for the same lift, the induced drag comes back, and the nose tends to pitch up. Heavy, hot and high, an airplane may lift off and then be unable to climb out of ground effect at all.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-12; Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 6, p. 6-10; Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 6, p. 6-11_
- Now the wake. Behind a large airplane, the two vortices sink at several hundred feet per minute, slowing their descent and weakening with time and distance.  
  _Source: AIM (effective July 9, 2026, Change 3), 7-4-4, Vortex Behavior_
- Higher up, they stay a little less than a wingspan apart and drift with the wind. Close to the ground, within about 100 to 200 feet, they spread sideways, each at about two or three knots.  
  _Source: AIM (effective July 9, 2026, Change 3), 7-4-4, Vortex Behavior_
- A light crosswind, one to five knots, slows the upwind vortex and can hold it over the touchdown zone, while it hurries the other one away. A light quartering tailwind can carry them forward onto the runway.  
  _Source: AIM (effective July 9, 2026, Change 3), 7-4-4, Vortex Behavior_

## Shot list

3D shots are recorded frame by frame from Section 3's own lesson page (aero/?rec=1): the site's Cessna model, its force arrows, lines, airflow and vortex markers, and its diagram cards, driven by the lesson steps' own code (no AI footage; saz, Dec 15 2026). Boards are drawn by the site's demo mode. Arrows, airflow, vortices and curves show directions and shapes, not measured sizes. Numbers on screen are the ones the voice says; the page's other numbers are hidden while recording.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 51.72 s | 3D at the runway: the Cessna flies lower; the card shows the FAA’s three figures as the voice says them | "A wing makes lift by pushing air down behind it, and the high-pressure air under it curls around the tips into vortices. Together they are the source of induced drag." "Bring the wing down near the ground, and the surface gets in the way. At a height of one wingspan, induced drag is only about 1.4 percent lower. At a quarter of the span, 23.5 percent. At a tenth, 47.6, nearly half." "So ground effect matters most in the last few feet: the lift-off, and the flare just before touchdown. The static pressure near the ground rises a little too, so the airspeed indicator and altimeter can read slightly low." |
| 2 | TEACH | 51.22 s | 20.56 s | 3D at the runway: the Cessna accelerates low, then climbs out of ground effect | "Climb out of it, and the reverse happens. The wing needs more angle of attack for the same lift, the induced drag comes back, and the nose tends to pitch up. Heavy, hot and high, an airplane may lift off and then be unable to climb out of ground effect at all." |
| 3 | TEACH | 71.28 s | 13.10 s | 3D from the side: the airliner’s wake trails down below its flight path | "Now the wake. Behind a large airplane, the two vortices sink at several hundred feet per minute, slowing their descent and weakening with time and distance." |
| 4 | TEACH | 83.88 s | 31.61 s | 3D from behind after the airliner landed, with the runway card seen from above: a light crosswind holds one vortex over the runway | "Higher up, they stay a little less than a wingspan apart and drift with the wind. Close to the ground, within about 100 to 200 feet, they spread sideways, each at about two or three knots." "A light crosswind, one to five knots, slows the upwind vortex and can hold it over the touchdown zone, while it hurries the other one away. A light quartering tailwind can carry them forward onto the runway." |
| 5 | END | 114.99 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `aero`

```json
{"iw": "460px", "step": "ground-height", "view": "runway", "acts": [{"t": 14.03, "slide": 26, "dur": 3.0}, {"t": 25.47, "slide": 2, "dur": 3.0}], "cards": {"inset": [[0, 51.72]]}, "insetnum": [[23.13, 51.72, "1.4%"], [27.77, 51.72, "23.5%"], [31.61, 51.72, "47.6%"]], "duration": 52.07}
```

### Shot 2: TEACH, demo `aero`

```json
{"iw": "460px", "step": "ground-takeoff", "view": "runway", "acts": [{"t": 1.06, "run": 1}], "cards": {"inset": [[0, 20.56]]}, "duration": 20.91}
```

### Shot 3: TEACH, demo `aero`

```json
{"step": "wake-sink", "view": "wakeSide", "duration": 13.45}
```

### Shot 4: TEACH, demo `aero`

```json
{"iw": "460px", "step": "wake-wind", "view": "wakeRear", "acts": [{"t": 16.77, "slide": 3, "dur": 2.0}], "cards": {"inset": [[0, 31.61]]}, "duration": 31.96}
```

