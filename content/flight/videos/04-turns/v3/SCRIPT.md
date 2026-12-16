# hf-4-v3: Why a turn needs more lift, and what flaps change

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: hf-4-v3
- Module 4, video 3 of 5: How it works
- Title: Why a turn needs more lift, and what flaps change
- Target length: 2:00
- Made: 2:00.035 (120.035 s), 264 words of narration as spoken (254 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.4 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Watch what happens if you bank and change nothing else. Lift tilts with the wings. Its vertical part is now smaller than the weight, so the airplane starts to sink.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-23_
- To hold altitude, add back pressure. A bigger angle of attack makes more lift, until its vertical part equals the weight again.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-23_
- More lift means more induced drag, so the airspeed falls unless you add power. The steeper the bank, the more of both you need.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-23_
- The load factor in a level turn depends only on the bank. At 30 degrees it is about 1.15 G. At 45, 1.41. At 60, 2. Beyond that it climbs fast.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 10, p. 10-2; PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-34_
- Stall speed rises with the square root of the load factor. At 2 G, it is about 41 percent higher. An airplane that stalls at 50 knots in level flight stalls at about 70 in a 60-degree bank.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 5, p. 5-9; Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 10, p. 10-2_
- The critical angle of attack has not changed. The wing just reaches it at a higher airspeed, because it has to make more lift.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-27; Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 5, p. 5-9_
- Flaps change the wing’s shape. They add camber, and flaps that slide back on tracks add wing area too, so the wing makes more lift and more drag at the same angle of attack.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 6, p. 6-8; PHAK, FAA-H-8083-25C (2023), ch. 6, p. 6-9_
- The first part of their travel, up to about 15 degrees, mostly adds lift. Beyond that, they add a lot of drag.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 9, p. 9-2_
- On approach, that drag lets you come down a steeper path without gaining speed, and the extra lift lets the nose sit lower, so you see the runway better.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 9, p. 9-1_

## Shot list

3D shots are recorded frame by frame from Section 3's own lesson page (aero/?rec=1): the site's Cessna model, its force arrows, lines, airflow and vortex markers, and its diagram cards, driven by the lesson steps' own code (no AI footage; saz, Dec 15 2026). Boards are drawn by the site's demo mode. Arrows, airflow, vortices and curves show directions and shapes, not measured sizes. Numbers on screen are the ones the voice says; the page's other numbers are hidden while recording.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 14.03 s | 3D from behind: the airplane banks with the same total lift, and starts to descend | "Watch what happens if you bank and change nothing else. Lift tilts with the wings. Its vertical part is now smaller than the weight, so the airplane starts to sink." |
| 2 | TEACH | 13.53 s | 39.21 s | 3D from behind: a level turn steepened to 30, 45 and 60 degrees; the lift arrow grows and the load factor shows as it is said | "To hold altitude, add back pressure. A bigger angle of attack makes more lift, until its vertical part equals the weight again." "More lift means more induced drag, so the airspeed falls unless you add power. The steeper the bank, the more of both you need." "The load factor in a level turn depends only on the bank. At 30 degrees it is about 1.15 G. At 45, 1.41. At 60, 2. Beyond that it climbs fast." |
| 3 | TEACH | 52.24 s | 29.42 s | Board: load factor and stall speed, with the FAA’s example | "Stall speed rises with the square root of the load factor. At 2 G, it is about 41 percent higher. An airplane that stalls at 50 knots in level flight stalls at about 70 in a 60-degree bank." "The critical angle of attack has not changed. The wing just reaches it at a higher airspeed, because it has to make more lift." |
| 4 | TEACH | 81.16 s | 24.48 s | 3D at the right wing: the flaps run back and down in steps | "Flaps change the wing’s shape. They add camber, and flaps that slide back on tracks add wing area too, so the wing makes more lift and more drag at the same angle of attack." "The first part of their travel, up to about 15 degrees, mostly adds lift. Beyond that, they add a lot of drag." |
| 5 | TEACH | 105.14 s | 13.15 s | 3D: two approaches side by side at the same speed and power, flaps up and full flaps; both paths drawn on the card | "On approach, that drag lets you come down a steeper path without gaining speed, and the extra lift lets the nose sit lower, so you see the runway better." |
| 6 | END | 117.78 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `aero`

```json
{"step": "turns-tilt", "view": "rear", "orbit": [{"t": 0, "yaw": 0.02, "pitch": 0.01}, {"t": 14.026, "yaw": 0.1, "pitch": 0.03}], "acts": [{"t": 5.495, "slide": 35, "dur": 2.5}, {"t": 8.395, "emph": "vert", "secs": 2.0}], "cards": {"inset": [[0, 14.026]]}, "duration": 14.376}
```

### Shot 2: TEACH, demo `aero`

```json
{"gaugenum": [[29.942, 31.362, "Load factor"], [33.362, 34.222, "Load factor"], [35.262, 39.213, "Load factor"], [27.362, 31.362, "Bank"], [31.862, 34.222, "Bank"], [34.722, 39.213, "Bank"]], "step": "turns-level", "view": "rear", "orbit": [{"t": 0, "yaw": 0.02, "pitch": 0.01}, {"t": 39.213, "yaw": 0.1, "pitch": 0.03}], "acts": [{"t": 3.855, "slide": 20, "dur": 2.0}, {"t": 9.055, "emph": "vert", "secs": 1.8}, {"t": 26.862, "slide": 30, "dur": 0.8}, {"t": 31.362, "slide": 45, "dur": 0.8}, {"t": 34.222, "slide": 60, "dur": 0.8}], "cards": {"inset": [[0, 39.213]], "gauges": [{"t": [0, 39.213], "only": ["Load factor", "Bank"]}]}, "duration": 39.563}
```

### Shot 3: TEACH, demo `board`

```json
{"kicker": "How it works", "title": "Stall speed in a level turn", "layout": "grid", "cols": 2, "items": [{"t": 2.775, "head": "Rule", "body": "Stall speed rises with √(load factor)"}, {"t": 9.115, "head": "At 2 G", "body": "About 41% higher"}, {"t": 13.015, "head": "Level flight", "body": "Stalls at 50 kt (FAA example)"}, {"t": 15.995, "head": "60° bank", "body": "Stalls at about 70 kt"}, {"t": 18.888, "head": "Same wing", "body": "Same critical angle, higher airspeed", "tone": "amber"}], "train": "For training. Your own airplane’s POH is the one that counts.", "duration": 29.77}
```

### Shot 4: TEACH, demo `aero`

```json
{"step": "flaps-move", "view": "flap", "acts": [{"t": 4.395, "seg": 10}, {"t": 21.448, "seg": 20}, {"t": 22.668, "seg": 30}], "duration": 24.83}
```

### Shot 5: TEACH, demo `aero`

```json
{"ipos": "right", "step": "flaps-approach", "phase": "predict", "view": "pair", "zoom": [{"t": 0, "k": 0.85}], "acts": [{"t": 0.3, "try": true}, {"t": 4.515, "run": 0}], "cards": {"inset": [[0, 13.146]]}, "tags": [{"t": [0, 13.146], "a": "A: flaps up", "b": "B: full flaps"}], "duration": 13.496}
```

