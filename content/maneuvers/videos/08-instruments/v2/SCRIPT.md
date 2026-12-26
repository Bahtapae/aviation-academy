# mn-8-v2: Always back to the middle

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-8-v2
- Module 8, video 2 of 5: How to
- Title: Always back to the middle
- Target length: 2:00
- Made: 2:00.033 (120.033 s), 265 words of narration as spoken (265 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Six instruments, and you have two eyes. Where do you look? Here is the one that helps you most. The attitude indicator, on top, in the middle. It is a small window with its own horizon. Blue is the sky, brown is the ground.  
  _Source: Instrument Flying Handbook, FAA-H-8083-15B, chapter 6, Airplane Attitude Instrument Flying (cross-check, interpretation, control); Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 8, Flight Instruments_
- Imagine a wheel with spokes. The attitude indicator is the middle. From there, your eyes go out to one other instrument, for a moment, and then back to the middle. Out to the next one, and back again.  
  _Source: Instrument Flying Handbook, FAA-H-8083-15B, chapter 6, Airplane Attitude Instrument Flying (cross-check, interpretation, control)_
- Every look answers one question. Am I still at my altitude? The altimeter. Do I still fly to the east? The heading indicator. Do I get faster? The airspeed indicator. Do I climb or sink? The vertical speed indicator.  
  _Source: Instrument Flying Handbook, FAA-H-8083-15B, chapter 6, Airplane Attitude Instrument Flying (cross-check, interpretation, control)_
- And there are three mistakes that everybody makes. One: you stare at one needle, and forget the others. Two: you leave one out. You turn, and never look at the heading. Three: you believe only your favorite one, and never check it.  
  _Source: Instrument Flying Handbook, FAA-H-8083-15B, chapter 6, Airplane Attitude Instrument Flying (cross-check, interpretation, control)_
- And your hands? Move little. Hold the control wheel with two fingers, not with a fist. When you must correct, do it once, small, on the attitude indicator. Then wait, and look if it was enough. In a cloud, big moves are the enemy.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 18, Emergency Procedures (flight into a cloud by mistake); Instrument Flying Handbook, FAA-H-8083-15B, chapter 6, Airplane Attitude Instrument Flying (cross-check, interpretation, control)_
- In a cloud, you look at the altimeter for a long time, because it must not move. What can happen in this time? Nothing? Or does the airplane turn, and you do not see it?
- It turns, and you do not see it. One look, then back to the middle. Next: how you turn, only with the instruments.  
  _Source: Instrument Flying Handbook, FAA-H-8083-15B, chapter 6, Airplane Attitude Instrument Flying (cross-check, interpretation, control)_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 19.32 s | 3D in the cloud; the panel, a ring around the attitude indicator | "Six instruments, and you have two eyes. Where do you look? Here is the one that helps you most. The attitude indicator, on top, in the middle. It is a small window with its own horizon. Blue is the sky, brown is the ground." |
| 2 | RULE | 18.82 s | 17.42 s | The panel; the ring jumps from the middle to the others and back | "Imagine a wheel with spokes. The attitude indicator is the middle. From there, your eyes go out to one other instrument, for a moment, and then back to the middle. Out to the next one, and back again." |
| 3 | TEACH | 35.74 s | 20.18 s | The panel; four questions, each with a ring around its instrument | "Every look answers one question. Am I still at my altitude? The altimeter. Do I still fly to the east? The heading indicator. Do I get faster? The airspeed indicator. Do I climb or sink? The vertical speed indicator." |
| 4 | CUES | 55.41 s | 19.22 s | Three lines: staring, leaving one out, only the favorite | "And there are three mistakes that everybody makes. One: you stare at one needle, and forget the others. Two: you leave one out. You turn, and never look at the heading. Three: you believe only your favorite one, and never check it." |
| 5 | TEACH | 74.13 s | 19.32 s | 3D in the cloud, small corrections; two rows | "And your hands? Move little. Hold the control wheel with two fingers, not with a fist. When you must correct, do it once, small, on the attitude indicator. Then wait, and look if it was enough. In a cloud, big moves are the enemy." |
| 6 | LIST | 92.95 s | 25.32 s | A question about the flight; the choices: Nothing; It turns, and I do not see it. The answer: It turns, and I do not see it | "In a cloud, you look at the altimeter for a long time, because it must not move. What can happen in this time? Nothing? Or does the airplane turn, and you do not see it?" "It turns, and you do not see it. One look, then back to the middle. Next: how you turn, only with the instruments." |
| 7 | END | 117.77 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "ifrTurn", "ground": "practice", "play": [[0, "in-3"], [19.318, "in+12"]], "views": [{"t": 0, "mode": "chase", "d": 1.25, "sx": 0.2}], "cards": [{"type": "panel", "box": [1010, 190, 850], "t": 0.05, "fs": 32, "mark": [{"t": [7.941, null], "k": ["ai"]}], "only": [], "fail": []}], "words": [{"t": [7.841, 19.318], "text": "Attitude indicator", "xy": [500, 130], "kind": "big hot", "fs": 64}], "fog": 1, "duration": 19.668}
```

### Shot 2: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "ifrLevel", "ground": "practice", "play": [[0, 2], [17.418, 18]], "views": [{"t": 0, "mode": "chase", "d": 1.25, "sx": 0.22}], "cards": [{"type": "panel", "box": [880, 150, 980], "t": 0.05, "fs": 32, "mark": [{"t": [3.6, 4.58], "k": ["ai"]}, {"t": [4.65, 5.630000000000001], "k": ["alt"]}, {"t": [5.7, 6.68], "k": ["ai"]}, {"t": [6.75, 7.73], "k": ["hi"]}, {"t": [7.800000000000001, 8.780000000000001], "k": ["ai"]}, {"t": [8.85, 9.83], "k": ["asi"]}, {"t": [9.9, 10.88], "k": ["ai"]}, {"t": [10.950000000000001, 11.930000000000001], "k": ["vsi"]}, {"t": [12.0, 12.98], "k": ["ai"]}, {"t": [13.05, 14.030000000000001], "k": ["alt"]}], "only": [], "fail": []}], "words": [{"t": [11.573, 17.418], "text": "Middle, out, middle", "xy": [440, 130], "kind": "big hot", "fs": 60}], "fog": 1, "duration": 17.768}
```

### Shot 3: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "ifrLevel", "ground": "practice", "play": [[0, 2], [20.178, 20]], "views": [{"t": 0, "mode": "chase", "d": 1.25, "sx": 0.2}], "cards": [{"type": "panel", "box": [950, 260, 900], "t": 0.05, "fs": 32, "mark": [{"t": [4.052, 7.552], "k": ["alt"]}, {"t": [7.652, 11.477], "k": ["hi"]}, {"t": [11.577, 14.927], "k": ["asi"]}, {"t": [15.027, null], "k": ["vsi"]}], "only": [], "fail": []}], "words": [{"t": [3.952, 7.652], "text": "My altitude?", "xy": [1400, 140], "kind": "big", "fs": 72}, {"t": [7.552, 11.577], "text": "My heading?", "xy": [1400, 140], "kind": "big", "fs": 72}, {"t": [11.477, 15.027], "text": "Faster, slower?", "xy": [1400, 140], "kind": "big", "fs": 72}, {"t": [14.927, 20.178], "text": "Up or down?", "xy": [1400, 140], "kind": "big", "fs": 72}], "fog": 1, "duration": 20.528}
```

### Shot 4: CUES, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "ifrFix", "ground": "practice", "play": [[0, 4], [19.218, 30]], "views": [{"t": 0, "mode": "chase", "d": 1.25, "sx": 0.2}], "cards": [{"type": "letters", "box": [1010, 220, 850], "t": 0.05, "fs": 68, "rows": [{"k": "1", "name": "Stare at one", "t": 5.248}, {"k": "2", "name": "Leave one out", "t": 9.448}, {"k": "3", "name": "Only the favorite", "t": 14.623}]}], "fog": 1, "duration": 19.568}
```

### Shot 5: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "ifrDescend", "ground": "practice", "play": [[0, "down-3"], [19.318, "down+16"]], "views": [{"t": 0, "mode": "chase", "d": 1.25, "sx": 0.2}], "cards": [{"type": "keysq", "box": [1010, 230, 850], "t": 0.05, "fs": 60, "rows": [{"k": "yoke", "t": 5.002, "text": "Two fingers, not a fist"}, {"k": "eyes", "t": 12.402, "text": "Correct a little, then look"}]}], "words": [{"t": [16.327, 19.318], "text": "Small moves", "xy": [1430, 660], "kind": "big hot", "fs": 72}], "fog": 1, "duration": 19.668}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "ifrFix", "ground": "practice", "play": [[0, 2], [25.322, 34]], "views": [{"t": 0, "mode": "chase", "d": 1.25, "sx": 0.2}], "fog": 1, "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 8.902, "text": "Nothing"}, {"t": 10.027, "text": "It turns, and I do not see it"}], "pick": {"t": 16.157, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [13.573, 15.957], "fs": 32, "a": 13.573, "b": 15.957, "text": "Your turn"}], "duration": 25.672}
```

