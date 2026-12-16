# hf-5-v5: Four mistakes near the runway

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: hf-5-v5
- Module 5, video 5 of 5: Mistakes and recap
- Title: Four mistakes near the runway
- Target length: 2:00
- Made: 1:59.933 (119.933 s), 263 words of narration as spoken (259 as captioned, numbers as numerals), mix -16.1 LUFS, true peak -2.0 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Four mistakes with ground effect and wake turbulence, and how to avoid each one.
- First: climbing out of ground effect too slow. The FAA lists trying to climb out before reaching enough climb speed as a common error, on takeoff and in a go-around close to the ground. Another is letting the airplane settle back onto the runway after lift-off. Accelerate first, then climb.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 6, p. 6-14; Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 9, p. 9-12_
- Second: arriving too fast. In ground effect there is little drag to slow you, so extra speed at the flare can mean a long float down the runway. The FAA warns you may touch down well past your landing point, with too little runway left. If you cannot land in the first third of the runway, go around.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-12; Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 9, p. 9-32_
- Third: flying below a larger airplane’s path, or landing short of its touchdown point. That is exactly where its wake is sinking.  
  _Source: AIM (effective July 9, 2026, Change 3), 7-4-6, Vortex Avoidance Procedures; AIM (effective July 9, 2026, Change 3), 7-4-4, Vortex Behavior_
- Fourth: relaxing because the wind is calm or light. That is when vortices can sit in the touchdown zone. And whether or not the tower warns you, avoiding the wake is your job.  
  _Source: AIM (effective July 9, 2026, Change 3), 7-4-5, Operations Problem Areas; AIM (effective July 9, 2026, Change 3), 7-4-6, Vortex Avoidance Procedures_
- To recap. Within about a wingspan of the ground, induced drag falls. Climb out and it comes back, so stay in ground effect until you reach climb speed.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 6, p. 6-10; Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 6, p. 6-13_
- Extra speed in the flare means a float.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-12_
- The wake is strongest behind airplanes that are heavy, clean and slow. It sinks, and near the ground it spreads and drifts with the wind.  
  _Source: AIM (effective July 9, 2026, Change 3), 7-4-3, Vortex Strength; AIM (effective July 9, 2026, Change 3), 7-4-4, Vortex Behavior_
- So stay at or above a larger airplane’s path, land beyond its touchdown point, and lift off before its rotation point.  
  _Source: AIM (effective July 9, 2026, Change 3), 7-4-6, Vortex Avoidance Procedures_

## Shot list

3D shots are recorded frame by frame from Section 3's own lesson page (aero/?rec=1): the site's Cessna model, its force arrows, lines, airflow and vortex markers, and its diagram cards, driven by the lesson steps' own code (no AI footage; saz, Dec 15 2026). Boards are drawn by the site's demo mode. Arrows, airflow, vortices and curves show directions and shapes, not measured sizes. Numbers on screen are the ones the voice says; the page's other numbers are hidden while recording.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 30.80 s | 3D at the runway: an early climb sinks back toward the runway | "Four mistakes with ground effect and wake turbulence, and how to avoid each one." "First: climbing out of ground effect too slow. The FAA lists trying to climb out before reaching enough climb speed as a common error, on takeoff and in a go-around close to the ground. Another is letting the airplane settle back onto the runway after lift-off. Accelerate first, then climb." |
| 2 | TEACH | 30.30 s | 24.61 s | 3D at the runway: the Cessna floats just above the surface | "Second: arriving too fast. In ground effect there is little drag to slow you, so extra speed at the flare can mean a long float down the runway. The FAA warns you may touch down well past your landing point, with too little runway left. If you cannot land in the first third of the runway, go around." |
| 3 | TEACH | 54.42 s | 26.56 s | 3D from the side: a path below the airliner’s, into its sinking wake | "Third: flying below a larger airplane’s path, or landing short of its touchdown point. That is exactly where its wake is sinking." "Fourth: relaxing because the wind is calm or light. That is when vortices can sit in the touchdown zone. And whether or not the tower warns you, avoiding the wake is your job." |
| 4 | TEACH | 80.48 s | 37.69 s | Board: the module recap | "To recap. Within about a wingspan of the ground, induced drag falls. Climb out and it comes back, so stay in ground effect until you reach climb speed." "Extra speed in the flare means a float." "The wake is strongest behind airplanes that are heavy, clean and slow. It sinks, and near the ground it spreads and drifts with the wind." "So stay at or above a larger airplane’s path, land beyond its touchdown point, and lift off before its rotation point." |
| 5 | END | 117.67 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `aero`

```json
{"iw": "460px", "step": "ground-takeoff", "view": "runway", "acts": [{"t": 9.182, "run": 0}], "cards": {"inset": [[0, 30.804]]}, "duration": 31.154}
```

### Shot 2: TEACH, demo `aero`

```json
{"iw": "460px", "step": "ground-height", "view": "runway", "orbit": [{"t": 0, "yaw": 0.1, "pitch": 0.0}, {"t": 24.613, "yaw": -0.05, "pitch": 0.02}], "acts": [{"t": 0, "slide": 4, "dur": 0.05}, {"t": 10.29, "slide": 2, "dur": 2.5}], "cards": {"inset": [[0, 24.613]]}, "duration": 24.963}
```

### Shot 3: TEACH, demo `aero`

```json
{"step": "wake-avoid", "phase": "predict", "view": "wakeSide", "acts": [{"t": 0.2, "try": true}, {"t": 2.59, "seg": "below"}], "cards": {"gauges": [{"t": [3.29, 26.564]}]}, "duration": 26.914}
```

### Shot 4: TEACH, demo `board`

```json
{"kicker": "Module 5 recap", "title": "Ground effect and wake turbulence", "layout": "grid", "cols": 2, "items": [{"t": 1.13, "head": "Ground effect", "body": "Within about a wingspan: less induced drag"}, {"t": 10.21, "head": "Takeoff", "body": "Stay low until climb speed"}, {"t": 13.282, "head": "Landing", "body": "Extra speed means a float"}, {"t": 16.534, "head": "Wake", "body": "Heavy, clean, slow; it sinks and drifts", "tone": "amber"}, {"t": 27.286, "head": "Avoid it", "body": "At or above its path; beyond its touchdown; before its rotation"}], "train": "For training. Your own airplane’s POH is the one that counts.", "duration": 38.038}
```

