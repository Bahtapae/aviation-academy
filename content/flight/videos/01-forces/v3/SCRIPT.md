# hf-1-v3: Balanced, then unbalanced, then balanced again

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: hf-1-v3
- Module 1, video 3 of 5: How it works
- Title: Balanced, then unbalanced, then balanced again
- Target length: 2:00
- Made: 2:01.967 (121.967 s), 265 words of narration as spoken (265 as captioned, numbers as numerals), mix -16.1 LUFS, true peak -1.9 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Start in level cruise. Lift balances weight, thrust balances drag, and the airspeed and altitude stay where they are.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-2; PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-3_
- Now add power. The thrust arrow grows at once. Thrust is greater than drag, so the airplane accelerates.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-3_
- As long as thrust stays greater than drag, the airplane keeps accelerating. But as the speed builds, drag builds with it. When drag has grown to equal thrust again, the airspeed stops changing, at a new, higher value.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-3_
- Speed changes lift, too. At the same angle of attack, lift grows with the square of the airspeed: twice the speed, four times the lift.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-4_
- So to stay level as you speed up, you lower the nose a little and reduce the angle of attack. Lower it too fast and you descend; too slowly and you climb.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-3; PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-4_
- Take power away, and it runs in reverse. Drag is now greater than thrust, so the airplane slows, and drag shrinks with the speed until it matches the smaller thrust.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-3_
- To hold altitude while slowing, you raise the nose: a slower wing needs a bigger angle of attack to make the same lift. Slow down far enough, and that angle reaches the critical angle, where the wing stalls.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-3; PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-4_
- One refinement. In a climb, part of the weight acts backward, like extra drag; in a glide, part of it acts forward, like thrust. The forces still balance. They just tilt with the path.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-2_
- So remember the pattern. Power decides whether you speed up or slow down. The angle of attack, set with the control wheel, keeps lift equal to weight at each new speed.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-3_

## Shot list

3D shots are recorded frame by frame from Section 3's own lesson page (aero/?rec=1): the site's Cessna model, its force arrows, lines, airflow and vortex markers, and its diagram cards, driven by the lesson steps' own code (no AI footage; saz, Dec 15 2026). Boards are drawn by the site's demo mode. Arrows, airflow, vortices and curves show directions and shapes, not measured sizes. Numbers on screen are the ones the voice says; the page's other numbers are hidden while recording.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 10.54 s | 3D from the front quarter: all four force arrows on the airplane in level cruise | "Start in level cruise. Lift balances weight, thrust balances drag, and the airspeed and altitude stay where they are." |
| 2 | TEACH | 10.04 s | 27.97 s | 3D from the side: the throttle goes in, thrust grows first, then the drag arrow grows with the speed until the card reads equal | "Now add power. The thrust arrow grows at once. Thrust is greater than drag, so the airplane accelerates." "As long as thrust stays greater than drag, the airplane keeps accelerating. But as the speed builds, drag builds with it. When drag has grown to equal thrust again, the airspeed stops changing, at a new, higher value." |
| 3 | TEACH | 37.51 s | 23.99 s | 3D at the wingtip: the shaded angle of attack shrinks as the airplane speeds up and the nose comes down | "Speed changes lift, too. At the same angle of attack, lift grows with the square of the airspeed: twice the speed, four times the lift." "So to stay level as you speed up, you lower the nose a little and reduce the angle of attack. Lower it too fast and you descend; too slowly and you climb." |
| 4 | TEACH | 61.00 s | 30.03 s | 3D from the side: power comes back, the thrust arrow shrinks, the airplane slows and its nose rises | "Take power away, and it runs in reverse. Drag is now greater than thrust, so the airplane slows, and drag shrinks with the speed until it matches the smaller thrust." "To hold altitude while slowing, you raise the nose: a slower wing needs a bigger angle of attack to make the same lift. Slow down far enough, and that angle reaches the critical angle, where the wing stalls." |
| 5 | TEACH | 90.53 s | 15.40 s | 3D from the side: the force arrows on the airplane in a steady climb, then in a glide | "One refinement. In a climb, part of the weight acts backward, like extra drag; in a glide, part of it acts forward, like thrust. The forces still balance. They just tilt with the path." |
| 6 | TEACH | 105.43 s | 14.78 s | Board: what power does and what the angle of attack does | "So remember the pattern. Power decides whether you speed up or slow down. The angle of attack, set with the control wheel, keeps lift equal to weight at each new speed." |
| 7 | END | 119.71 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `aero`

```json
{"step": "forces-see", "view": "side", "orbit": [{"t": 0, "yaw": -0.45, "pitch": 0.08}, {"t": 10.54, "yaw": -0.25, "pitch": 0.05}], "acts": [{"t": 0, "run": 0}, {"t": 0, "run": 1}, {"t": 0, "run": 2}, {"t": 0, "run": 3}], "duration": 10.89}
```

### Shot 2: TEACH, demo `aero`

```json
{"step": "forces-power", "view": "side", "orbit": [{"t": 0, "yaw": 0.12, "pitch": 0.04}, {"t": 27.97, "yaw": 0.3, "pitch": 0.05}], "acts": [{"t": 1.8, "slide": 1, "dur": 1.6}], "cards": {"gauges": [{"t": [0, 27.97], "only": ["Thrust vs drag"]}]}, "duration": 28.32}
```

### Shot 3: TEACH, demo `aero`

```json
{"hide": ["hor"], "step": "stalls-cues", "view": "wing", "orbit": [{"t": 0, "yaw": 0.08, "pitch": 0.03}, {"t": 23.99, "yaw": 0.15, "pitch": 0.04}], "zoom": [{"t": 0, "k": 1.22}, {"t": 23.99, "k": 1.14}], "acts": [{"t": 0, "slide": 8, "dur": 0.05}, {"t": 15.13, "slide": 3, "dur": 3.0}], "duration": 24.34}
```

### Shot 4: TEACH, demo `aero`

```json
{"step": "forces-less", "view": "side", "orbit": [{"t": 0, "yaw": -0.15, "pitch": 0.03}, {"t": 30.03, "yaw": 0.05, "pitch": 0.04}], "acts": [{"t": 1.82, "slide": 0.42, "dur": 1.6}], "cards": {"gauges": [{"t": [0, 30.03], "only": ["Thrust vs drag"]}]}, "duration": 30.38}
```

### Shot 5: TEACH, demo `aero`

```json
{"step": "forces-see", "view": "side", "orbit": [{"t": 0, "yaw": 0.05, "pitch": 0.03}, {"t": 15.4, "yaw": 0.18, "pitch": 0.04}], "acts": [{"t": 0, "run": 0}, {"t": 0, "run": 1}, {"t": 0, "run": 2}, {"t": 0, "run": 3}, {"t": 0, "set": {"pitch": 9, "path": 6}}, {"t": 7.14, "set": {"pitch": -1, "path": -5, "thr": 0.15}}], "duration": 15.75}
```

### Shot 6: TEACH, demo `board`

```json
{"kicker": "How it works", "title": "Power and angle of attack", "layout": "grid", "cols": 2, "items": [{"t": 3.48, "head": "Thrust more than drag", "body": "The airplane speeds up"}, {"t": 5.56, "head": "Drag more than thrust", "body": "The airplane slows down"}, {"t": 7.48, "head": "Faster", "body": "Less angle of attack to stay level"}, {"t": 12.78, "head": "Slower", "body": "More angle of attack to stay level", "tone": "amber"}], "train": "For training. Your own airplane’s POH is the one that counts.", "duration": 15.13}
```

