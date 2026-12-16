# hf-5-v2: Ground effect, vortices and wake

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: hf-5-v2
- Module 5, video 2 of 5: Key terms
- Title: Ground effect, vortices and wake
- Target length: 2:00
- Made: 1:58.010 (118.01 s), 257 words of narration as spoken (253 as captioned, numbers as numerals), mix -16.1 LUFS, true peak -2.0 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Ground effect is the change in the airflow around the wing when it flies within about one wingspan of the surface. The ground restricts the upwash, the downwash and the wingtip vortices.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C (2021), ch. 6, p. 6-10; PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-11_
- The result is less induced drag for the same lift, so in ground effect the wing needs a smaller angle of attack to make the same lift.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-11_
- Floating is what extra speed does in ground effect. With little drag to slow it, the airplane keeps flying along just above the runway instead of settling onto it.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-12_
- Wingtip vortices form because the air under the wing is at higher pressure than the air on top. It curls around each tip, and behind the wing it rolls up into two counter-rotating vortices.  
  _Source: AIM (effective July 9, 2026, Change 3), 7-4-2, Vortex Generation; PHAK, FAA-H-8083-25C (2023), ch. 5, p. 5-7_
- Wake turbulence is those vortices behind another aircraft. Every aircraft makes it, from the moment it rotates on takeoff until it touches down, so before your own takeoff or landing, note where the one ahead rotated or touched down.  
  _Source: AIM (effective July 9, 2026, Change 3), 7-4-1, General; AIM (effective July 9, 2026, Change 3), 7-4-4, Vortex Behavior_
- Vortex strength depends on the airplane’s weight, speed and wing. The strongest come from an airplane that is heavy, clean and slow.  
  _Source: AIM (effective July 9, 2026, Change 3), 7-4-3, Vortex Strength_
- Induced roll is the usual hazard: a rolling motion stronger than the roll control of the airplane that flies into the wake. Counter-control works best when the wingspan and ailerons reach beyond the vortex’s swirling flow, so airplanes with short wingspans have the hardest time.  
  _Source: AIM (effective July 9, 2026, Change 3), 7-4-3, Vortex Strength_
- And the light quartering tailwind is the wind the AIM says needs maximum caution, because it can push the vortices forward into the touchdown zone.  
  _Source: AIM (effective July 9, 2026, Change 3), 7-4-4, Vortex Behavior_

## Shot list

3D shots are recorded frame by frame from Section 3's own lesson page (aero/?rec=1): the site's Cessna model, its force arrows, lines, airflow and vortex markers, and its diagram cards, driven by the lesson steps' own code (no AI footage; saz, Dec 15 2026). Boards are drawn by the site's demo mode. Arrows, airflow, vortices and curves show directions and shapes, not measured sizes. Numbers on screen are the ones the voice says; the page's other numbers are hidden while recording.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 25.31 s | 3D at the runway: the Cessna flies lower; its wingtip vortices shrink | "Ground effect is the change in the airflow around the wing when it flies within about one wingspan of the surface. The ground restricts the upwash, the downwash and the wingtip vortices." "The result is less induced drag for the same lift, so in ground effect the wing needs a smaller angle of attack to make the same lift." |
| 2 | TEACH | 24.81 s | 13.64 s | 3D at the runway: the Cessna held just above the surface | "Floating is what extra speed does in ground effect. With little drag to slow it, the airplane keeps flying along just above the runway instead of settling onto it." |
| 3 | TEACH | 37.95 s | 34.43 s | 3D: an airliner climbing out ahead; its two vortices trail behind it | "Wingtip vortices form because the air under the wing is at higher pressure than the air on top. It curls around each tip, and behind the wing it rolls up into two counter-rotating vortices." "Wake turbulence is those vortices behind another aircraft. Every aircraft makes it, from the moment it rotates on takeoff until it touches down, so before your own takeoff or landing, note where the one ahead rotated or touched down." |
| 4 | TEACH | 71.88 s | 44.38 s | Board: what makes a strong wake, and what it does | "Vortex strength depends on the airplane’s weight, speed and wing. The strongest come from an airplane that is heavy, clean and slow." "Induced roll is the usual hazard: a rolling motion stronger than the roll control of the airplane that flies into the wake. Counter-control works best when the wingspan and ailerons reach beyond the vortex’s swirling flow, so airplanes with short wingspans have the hardest time." "And the light quartering tailwind is the wind the AIM says needs maximum caution, because it can push the vortices forward into the touchdown zone." |
| 5 | END | 115.76 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `aero`

```json
{"iw": "460px", "step": "ground-height", "view": "runway", "acts": [{"t": 6.92, "slide": 3, "dur": 6.0}], "cards": {"inset": [[0, 25.31]]}, "duration": 25.66}
```

### Shot 2: TEACH, demo `aero`

```json
{"iw": "460px", "step": "ground-height", "view": "runway", "orbit": [{"t": 0, "yaw": 0.0, "pitch": 0.0}, {"t": 13.64, "yaw": 0.12, "pitch": 0.02}], "acts": [{"t": 0, "slide": 2, "dur": 0.05}], "cards": {"inset": [[0, 13.64]]}, "duration": 13.99}
```

### Shot 3: TEACH, demo `aero`

```json
{"step": "wake-sink", "view": "wakeRear", "orbit": [{"t": 0, "yaw": 0.0, "pitch": 0.0}, {"t": 34.43, "yaw": 0.06, "pitch": 0.01}], "duration": 34.78}
```

### Shot 4: TEACH, demo `board`

```json
{"kicker": "Key terms", "title": "Wake turbulence", "layout": "grid", "cols": 2, "items": [{"t": 1.7, "head": "Strength", "body": "Weight, speed, wingspan and wing shape"}, {"t": 9.86, "head": "Strongest", "body": "Heavy, clean and slow", "tone": "amber"}, {"t": 11.91, "head": "Induced roll", "body": "Can exceed your roll control"}, {"t": 30.53, "head": "Short wingspan", "body": "Hardest to counter the roll"}, {"t": 34.18, "head": "Light quartering tailwind", "body": "Maximum caution", "tone": "amber"}], "train": "For training. Your own airplane’s POH is the one that counts.", "duration": 44.73}
```

