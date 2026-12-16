# hf-3-v3: How a wing stalls, and unstalls

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: hf-3-v3
- Module 3, video 3 of 5: How it works
- Title: How a wing stalls, and unstalls
- Target length: 2:00
- Made: 2:00.100 (120.1 s), 256 words of narration as spoken (254 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.5 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Here is what happens to the air over the wing as the angle of attack grows.
- At a small angle of attack, air flows smoothly over the top of the wing and follows it all the way back.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 5, p. 5-9_
- Raise the angle, and lift and drag both grow. To hold altitude as you slow down, you need a bigger angle, because lift depends on both airspeed and angle of attack.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 5, p. 5-9; PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-3; PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-4_
- Near the critical angle, the flow begins to break away from the top of the wing. You feel buffeting, the controls get soft, and the stall warning sounds.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 5, p. 5-13_
- Past the critical angle, the flow separates over much of the wing. Lift drops sharply, and the airplane sinks even with the nose up.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-25_
- Recovery is the same idea in reverse. Push forward to bring the angle of attack below critical, until the warning stops. The flow reattaches, and the wing flies again.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 5, p. 5-16_
- Then roll the wings level, add power as needed, and return to the flight path you want, using rudder to stop any yaw, so a stall cannot develop into a spin.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 5, p. 5-16_
- Because angle of attack depends on the flight path, not on where the nose points, a wing can stall at any attitude. A gliding airplane with a normal-looking nose can be close to the critical angle.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 5, p. 5-12; Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 5, p. 5-13_
- Most straight-wing airplanes are designed to stall at the wing root first, so the ailerons near the tips keep working. And most training airplanes drop the nose by themselves in a stall, which helps unstall the wing.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-25_

## Shot list

3D shots are recorded frame by frame from Section 3's own lesson page (aero/?rec=1): the site's Cessna model, its force arrows, lines, airflow and vortex markers, and its diagram cards, driven by the lesson steps' own code (no AI footage; saz, Dec 15 2026). Boards are drawn by the site's demo mode. Arrows, airflow, vortices and curves show directions and shapes, not measured sizes. Numbers on screen are the ones the voice says; the page's other numbers are hidden while recording.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 30.16 s | 3D at the wing: the airflow follows the top of the wing as the angle of attack rises | "Here is what happens to the air over the wing as the angle of attack grows." "At a small angle of attack, air flows smoothly over the top of the wing and follows it all the way back." "Raise the angle, and lift and drag both grow. To hold altitude as you slow down, you need a bigger angle, because lift depends on both airspeed and angle of attack." |
| 2 | TEACH | 29.66 s | 24.47 s | 3D at the wing, closer: the flow begins to break away, the airplane shakes, then the wing stalls | "Near the critical angle, the flow begins to break away from the top of the wing. You feel buffeting, the controls get soft, and the stall warning sounds." "Past the critical angle, the flow separates over much of the wing. Lift drops sharply, and the airplane sinks even with the nose up." |
| 3 | TEACH | 53.63 s | 16.03 s | 3D at the wing: forward pressure reduces the angle of attack and the airflow reattaches | "Recovery is the same idea in reverse. Push forward to bring the angle of attack below critical, until the warning stops. The flow reattaches, and the wing flies again." |
| 4 | TEACH | 69.16 s | 14.79 s | Board: the stall recovery steps in order | "Then roll the wings level, add power as needed, and return to the flight path you want, using rudder to stop any yaw, so a stall cannot develop into a spin." |
| 5 | TEACH | 83.45 s | 17.35 s | 3D: two airplanes frozen in time; the gliding one, nose nearly level, has the larger angle of attack | "Because angle of attack depends on the flight path, not on where the nose points, a wing can stall at any attitude. A gliding airplane with a normal-looking nose can be close to the critical angle." |
| 6 | TEACH | 100.31 s | 18.03 s | 3D: the Cessna from behind and below, its wings and ailerons | "Most straight-wing airplanes are designed to stall at the wing root first, so the ailerons near the tips keep working. And most training airplanes drop the nose by themselves in a stall, which helps unstall the wing." |
| 7 | END | 117.84 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `aero`

```json
{"hide": ["hor"], "step": "stalls-cues", "view": "wing", "orbit": [{"t": 0, "yaw": 0.08, "pitch": 0.03}, {"t": 30.162, "yaw": 0.15, "pitch": 0.04}], "zoom": [{"t": 0, "k": 1.22}, {"t": 30.162, "k": 1.14}], "acts": [{"t": 16.756, "slide": 11, "dur": 4.0}], "cards": {"gauges": [{"t": [0, 30.162], "only": ["Stall warning"]}], "inset": [[0, 30.162]]}, "duration": 30.512}
```

### Shot 2: TEACH, demo `aero`

```json
{"hide": ["hor"], "step": "stalls-cues", "view": "wing", "orbit": [{"t": 0, "yaw": 0.15, "pitch": 0.04}, {"t": 24.467, "yaw": 0.22, "pitch": 0.05}], "zoom": [{"t": 0, "k": 1.12}, {"t": 24.467, "k": 1.05}], "acts": [{"t": 0, "slide": 11, "dur": 0.05}, {"t": 2.748, "slide": 15.2, "dur": 2.5}, {"t": 14.642, "slide": 18.5, "dur": 2.0}], "cards": {"gauges": [{"t": [0, 24.467], "only": ["Stall warning"]}], "inset": [[0, 24.467]]}, "duration": 24.817}
```

### Shot 3: TEACH, demo `aero`

```json
{"hide": ["hor"], "step": "stalls-recover", "view": "wing", "orbit": [{"t": 0, "yaw": 0.08, "pitch": 0.03}, {"t": 16.033, "yaw": 0.15, "pitch": 0.04}], "zoom": [{"t": 0, "k": 1.22}, {"t": 16.033, "k": 1.14}], "acts": [{"t": 5.208, "slide": 0.9, "dur": 3.0}], "cards": {"inset": [[0, 16.033]], "gauges": [{"t": [0, 16.033], "only": ["Stall warning"]}]}, "duration": 16.383}
```

### Shot 4: TEACH, demo `board`

```json
{"kicker": "Stall recovery", "title": "In this order", "layout": "grid", "cols": 2, "items": [{"t": 0.3, "head": "1. Pitch nose-down", "body": "Reduce the angle of attack until the warning stops", "tone": "amber"}, {"t": 2.848, "head": "2. Roll wings level", "body": "Rudder stops any yaw"}, {"t": 4.408, "head": "3. Power as needed", "body": "Promptly, but not before the nose is down"}, {"t": 6.748, "head": "4. Back to your flight path", "body": "Smoothly: avoid a second stall"}], "train": "For training. Your own airplane’s POH is the one that counts.", "duration": 15.143}
```

### Shot 5: TEACH, demo `aero`

```json
{"step": "stalls-frozen", "view": "pair", "acts": [{"t": 9.068, "run": 0}], "duration": 17.703}
```

### Shot 6: TEACH, demo `aero`

```json
{"view": "rear", "orbit": [{"t": 0, "yaw": 0.25, "pitch": -0.02}, {"t": 18.033, "yaw": 0.5, "pitch": 0.03}], "duration": 18.383}
```

