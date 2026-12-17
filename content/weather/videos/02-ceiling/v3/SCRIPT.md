# wx-2-v3: Which one limits you?

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: wx-2-v3
- Module 2, video 3 of 5: How it works
- Title: Which one limits you?
- Target length: 2:00
- Made: 1:57.267 (117.267 s), 253 words of narration as spoken (248 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.9 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- A low ceiling and a low visibility are two different limits. To see the difference, keep one fixed and move the other.
- Start with 10 miles of visibility under an overcast at 3,000 feet. Bring the ceiling down. At 1,000 feet the field is marginal VFR, and below 1,000 it is IFR. Every landmark is still in sight, but the top of Departure Hill is in the cloud. Notice that the visibility never changed. Only the ceiling did.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), Section 3, flight categories (LIFR, IFR, MVFR, VFR) and the note that they are not the basic VFR weather minimums of 14 CFR 91.155, p. 3-28_
- Now put the cloud back at 3,000 feet and lower the visibility. The ceiling never moves. But below 3 miles the field is IFR anyway, and the far landmarks are gone.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), Section 3, flight categories (LIFR, IFR, MVFR, VFR) and the note that they are not the basic VFR weather minimums of 14 CFR 91.155, p. 3-28_
- So with a real report, check both, and the worse one decides. This one has broken cloud at 4,500 feet, which alone would be VFR. But the visibility is 2 miles in mist. That makes it IFR, because of the visibility. A high ceiling does not help much if you can only see 2 miles.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), Section 3, flight categories (LIFR, IFR, MVFR, VFR) and the note that they are not the basic VFR weather minimums of 14 CFR 91.155, p. 3-28; Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.9, Table 24-4 (sky cover) and the ceiling definition; CLR at automated stations, p. 24-16_
- Another day, a special report: overcast at 400 feet, and 2 miles in mist. The visibility alone is IFR. But a ceiling below 500 feet is low IFR, and the worse one wins: low IFR, because of the ceiling.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), Section 3, flight categories (LIFR, IFR, MVFR, VFR) and the note that they are not the basic VFR weather minimums of 14 CFR 91.155, p. 3-28_
- Low ceiling: you can see far, but you are pushed down toward the ground and anything that sticks up. Low visibility: you can climb, but there is little to see. When both are low, you have both problems at once. Know which one you have.

## Shot list

3D shots are recorded frame by frame from Section 6's own lesson page (weather/?rec=1): its airport, cloud, front, storm, ridge and wing scenes, the site's Cessna, and its report desk and figures, driven by the lessons' own code (no AI footage). All weather shown is simulated from the course's fictional reports. Side views stretch heights so thin layers can be seen. A report group, label or figure entry holding a number appears only when the voice says it; the page's other numbers are hidden while recording.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 36.91 s | 3D: the pilot's view and the side view of the hill; the overcast slides down from 3,000 to 900 feet | "A low ceiling and a low visibility are two different limits. To see the difference, keep one fixed and move the other." "Start with 10 miles of visibility under an overcast at 3,000 feet. Bring the ceiling down. At 1,000 feet the field is marginal VFR, and below 1,000 it is IFR. Every landmark is still in sight, but the top of Departure Hill is in the cloud. Notice that the visibility never changed. Only the ceiling did." |
| 2 | TEACH | 36.41 s | 15.54 s | 3D: the same views; the visibility falls step by step and the farthest landmarks fade first | "Now put the cloud back at 3,000 feet and lower the visibility. The ceiling never moves. But below 3 miles the field is IFR anyway, and the far landmarks are gone." |
| 3 | TEACH | 51.45 s | 25.12 s | 3D from the seat in mist: the ceiling group, then the visibility group, which is picked as the reason | "So with a real report, check both, and the worse one decides. This one has broken cloud at 4,500 feet, which alone would be VFR. But the visibility is 2 miles in mist. That makes it IFR, because of the visibility. A high ceiling does not help much if you can only see 2 miles." |
| 4 | TEACH | 76.07 s | 20.66 s | 3D from the seat under an overcast at 400 feet; the cloud group is picked as the reason | "Another day, a special report: overcast at 400 feet, and 2 miles in mist. The visibility alone is IFR. But a ceiling below 500 feet is low IFR, and the worse one wins: low IFR, because of the ceiling." |
| 5 | TEACH | 96.23 s | 19.27 s | Board: what a low ceiling takes, and what a low visibility takes | "Low ceiling: you can see far, but you are pushed down toward the ground and anything that sticks up. Low visibility: you can climb, but there is little to see. When both are low, you have both problems at once. Know which one you have." |
| 6 | END | 115.00 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `wx`

```json
{"study": ["ceiling", 2], "dock": false, "acts": [{"t": 16.99, "slide": "c", "to": 900, "dur": 7.0}], "chip": [[18.93, 23.41, "Marginal VFR"], [23.41, 36.91, "IFR: the ceiling"]], "cam": [{"t": 0, "yaw": 1}, {"t": 36.91, "yaw": -2}], "duration": 37.26}
```

### Shot 2: TEACH, demo `wx`

```json
{"study": ["ceiling", 3], "dock": false, "acts": [{"t": 5.42, "slide": "v", "to": 4, "dur": 6.0}], "chip": [[9.58, 15.54, "IFR: the visibility"]], "cam": [{"t": 0, "yaw": -6}, {"t": 15.54, "yaw": 6}], "duration": 15.89}
```

### Shot 3: TEACH, demo `wx`

```json
{"study": ["ceiling", 4], "acts": [{"t": 15.0, "pick": "S2.x3#vis"}, {"t": 17.58, "submit": true}], "reveal": [[0, "S2.x3#type"], [0, "S2.x3#station"], [9.64, "S2.x3#sky0"], [15.0, "S2.x3#vis"], [15.64, "S2.x3#wx0"]], "chip": [[17.68, 25.12, "IFR: the visibility"]], "ring": [[9.84, 13.96, "S2.x3#sky0"]], "duration": 25.47}
```

### Shot 4: TEACH, demo `wx`

```json
{"study": ["ceiling", 7], "acts": [{"t": 13.12, "pick": "S4.s1631#sky0"}, {"t": 16.74, "submit": true}], "reveal": [[0, "S4.s1631#type"], [0, "S4.s1631#station"], [4.74, "S4.s1631#sky0"], [6.6, "S4.s1631#vis"], [6.9, "S4.s1631#wx0"]], "chip": [[8.76, 11.02, "Visibility: IFR"], [11.02, 20.66, "Ceiling: low IFR"]], "cam": [{"t": 0, "yaw": 2}, {"t": 20.66, "yaw": -2}], "duration": 21.01}
```

### Shot 5: TEACH, demo `board`

```json
{"kicker": "How it works", "title": "Two different limits", "layout": "grid", "cols": 3, "items": [{"t": 1.62, "head": "Low ceiling", "body": "Takes away height: you are pushed toward the ground and the hills", "tone": "amber"}, {"t": 8.56, "head": "Low visibility", "body": "Takes away distance, at every height", "tone": "amber"}, {"t": 16.84, "head": "The category", "body": "Set by the worse of the two", "tone": "no"}], "train": "Simulated weather, for training only", "duration": 19.62}
```

