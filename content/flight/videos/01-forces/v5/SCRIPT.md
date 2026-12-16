# hf-1-v5: Four mistakes about forces and drag

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: hf-1-v5
- Module 1, video 5 of 5: Mistakes and recap
- Title: Four mistakes about forces and drag
- Target length: 2:00
- Made: 1:57.767 (117.767 s), 248 words of narration as spoken (244 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Four mistakes pilots make about forces and drag.
- First: thinking that balanced means all four forces are the same size. They are not. In level flight, lift and weight are larger than thrust and drag. Balanced means each opposing pair cancels.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-2_
- The arrows here only show which forces balance, not their real sizes.
- Second: believing a wing lifts only because the air over its curved top has farther to go. The FAA handbook points out that symmetrical wings, and even a flat paper airplane, make lift.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 4, p. 4-8; PHAK, FAA-H-8083-25C (2023), ch. 4, p. 4-9_
- Lift comes from the whole flow: lower pressure above the wing, and air turned downward behind it, which pushes the wing up in reaction.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 4, p. 4-8_
- Third: assuming slower always means less drag. Near the stall, total drag climbs again, because induced drag rises so sharply.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-8_
- Fourth, and the most dangerous: stretching a glide. With the engine out and the field looking far away, it is tempting to pull the nose up. The FAA calls not doing that a cardinal rule.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 3, p. 3-23_
- Pulling back below best-glide speed adds drag, so you land shorter, and you may stall.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 3, p. 3-22; Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 3, p. 3-23_
- To recap. Lift, weight, thrust and drag act on every flight, and in steady flight the opposing pairs cancel.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-2_
- Thrust greater than drag speeds you up; drag greater than thrust slows you down. The angle of attack keeps lift equal to weight.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-3_
- Induced drag rules at low speed, parasite drag at high speed, and total drag is least at L/D max, the best-glide speed.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-8; Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 3, p. 3-22_

## Shot list

3D shots are recorded frame by frame from Section 3's own lesson page (aero/?rec=1): the site's Cessna model, its force arrows, lines, airflow and vortex markers, and its diagram cards, driven by the lesson steps' own code (no AI footage; saz, Dec 15 2026). Boards are drawn by the site's demo mode. Arrows, airflow, vortices and curves show directions and shapes, not measured sizes. Numbers on screen are the ones the voice says; the page's other numbers are hidden while recording.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 26.24 s | 3D from the front quarter: the four force arrows, drawn the same length, on the airplane in cruise | "Four mistakes pilots make about forces and drag." "First: thinking that balanced means all four forces are the same size. They are not. In level flight, lift and weight are larger than thrust and drag. Balanced means each opposing pair cancels." "The arrows here only show which forces balance, not their real sizes." |
| 2 | TEACH | 25.74 s | 26.33 s | 3D at the wingtip: air markers flow over and under the wing section and leave it turned downward | "Second: believing a wing lifts only because the air over its curved top has farther to go. The FAA handbook points out that symmetrical wings, and even a flat paper airplane, make lift." "Lift comes from the whole flow: lower pressure above the wing, and air turned downward behind it, which pushes the wing up in reaction." |
| 3 | TEACH | 51.57 s | 11.94 s | 3D from the side with the drag card: below the bottom of the curve, total drag rises as the airplane slows | "Third: assuming slower always means less drag. Near the stall, total drag climbs again, because induced drag rises so sharply." |
| 4 | TEACH | 63.01 s | 21.85 s | 3D at the wingtip: the nose comes up, the angle of attack grows toward the stall and the airplane shakes | "Fourth, and the most dangerous: stretching a glide. With the engine out and the field looking far away, it is tempting to pull the nose up. The FAA calls not doing that a cardinal rule." "Pulling back below best-glide speed adds drag, so you land shorter, and you may stall." |
| 5 | TEACH | 84.36 s | 31.64 s | Board: the module recap | "To recap. Lift, weight, thrust and drag act on every flight, and in steady flight the opposing pairs cancel." "Thrust greater than drag speeds you up; drag greater than thrust slows you down. The angle of attack keeps lift equal to weight." "Induced drag rules at low speed, parasite drag at high speed, and total drag is least at L/D max, the best-glide speed." |
| 6 | END | 115.50 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `aero`

```json
{"step": "forces-see", "view": "side", "orbit": [{"t": 0, "yaw": -0.4, "pitch": 0.07}, {"t": 26.24, "yaw": -0.18, "pitch": 0.04}], "acts": [{"t": 0, "run": 0}, {"t": 0, "run": 1}, {"t": 0, "run": 2}, {"t": 0, "run": 3}, {"t": 12.95, "emph": "lift", "secs": 1.6}, {"t": 13.55, "emph": "weight", "secs": 1.6}, {"t": 15.85, "emph": "thrust", "secs": 1.6}, {"t": 16.45, "emph": "drag", "secs": 1.6}], "duration": 26.59}
```

### Shot 2: TEACH, demo `aero`

```json
{"hide": ["hor", "aoa", "rw", "chord"], "step": "stalls-cues", "view": "wing", "orbit": [{"t": 0, "yaw": 0.06, "pitch": 0.02}, {"t": 26.33, "yaw": 0.13, "pitch": 0.03}], "zoom": [{"t": 0, "k": 1.2}, {"t": 26.33, "k": 1.12}], "acts": [{"t": 0, "slide": 7, "dur": 0.05}], "duration": 26.68}
```

### Shot 3: TEACH, demo `aero`

```json
{"iw": "500px", "step": "drag-min", "view": "side", "rect": [0.32, 0.02, 0.97, 1], "orbit": [{"t": 0, "yaw": 0.25, "pitch": 0.04}, {"t": 11.94, "yaw": 0.35, "pitch": 0.05}], "acts": [{"t": 0, "slide": 75, "dur": 0.05}, {"t": 4.56, "slide": 51, "dur": 3.5}], "cards": {"inset": [[0, 11.94]]}, "duration": 12.29}
```

### Shot 4: TEACH, demo `aero`

```json
{"hide": ["hor"], "step": "stalls-cues", "view": "wing", "orbit": [{"t": 0, "yaw": 0.1, "pitch": 0.03}, {"t": 21.85, "yaw": 0.16, "pitch": 0.04}], "zoom": [{"t": 0, "k": 1.22}, {"t": 21.85, "k": 1.14}], "acts": [{"t": 0, "slide": 5, "dur": 0.05}, {"t": 10.32, "slide": 12, "dur": 3.0}, {"t": 20.53, "slide": 15.5, "dur": 2.0}], "duration": 22.2}
```

### Shot 5: TEACH, demo `board`

```json
{"kicker": "Module 1 recap", "title": "The four forces and drag", "layout": "grid", "cols": 2, "items": [{"t": 3.88, "head": "Four forces", "body": "In steady flight, opposing pairs cancel"}, {"t": 9.75, "head": "Power", "body": "Thrust more than drag: faster. Less: slower"}, {"t": 16.67, "head": "Angle of attack", "body": "Keeps lift equal to weight at each speed"}, {"t": 19.6, "head": "Two kinds of drag", "body": "Induced when slow, parasite when fast"}, {"t": 26.32, "head": "L/D max", "body": "Least drag, best glide", "tone": "amber"}, {"t": 29.64, "head": "Never stretch a glide", "body": "Hold best-glide speed", "tone": "amber"}], "train": "For training. Your own airplane’s POH is the one that counts.", "duration": 31.99}
```

