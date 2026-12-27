# mn-15-v3: The horn, and the way back

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-15-v3
- Module 15, video 3 of 5: Mistakes
- Title: The horn, and the way back
- Target length: 2:00
- Made: 1:59.967 (119.967 s), 286 words of narration as spoken (284 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.8 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- You fly slowly, and you look at your map. The nose comes up a little, and you do not see it. Then you hear a long, high tone. This is the stall horn. It is not the stall. It is the last warning before it.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_
- Your answer: lower the nose a little, at once, and add power. A small movement is enough. The horn stops, and you lose nearly no height. When you hear it, do not think. Your hand must do it alone. And after that, find out why it sounded.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets); Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area VII, Task A, Maneuvering During Slow Flight_
- And if you pull, because you are afraid to lose height? Then the wing stalls. The nose drops, and now you lose much more than you wanted to save. So with the horn: never pull. A little height is cheap. A stall near the ground is not.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_
- The exercise is over, and you want to be fast again. It is like a go-around, only high up. Full power, and the right foot. Lower the nose, so that you do not climb. Then the flaps in, step by step. And when you are fast: less power, and trim. Without the trim, your arm must hold the airplane all the time.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_
- On the test, you fly slowly and turn, climb and go down. The altitude may be 100 feet wrong, the heading 10 degrees. The speed may be 10 knots faster, but not one knot slower. And the horn must stay quiet.  
  _Source: Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area VII, Task A, Maneuvering During Slow Flight_
- You fly at 50 knots, and the horn sounds. What do you do first? Lower the nose a little? Or look for the reason?
- Lower the nose a little, at once, and add power. Then you may think. Now fly it yourself.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | CUES | 0.00 s | 17.70 s | 3D from the side: the nose comes up, the horn | "You fly slowly, and you look at your map. The nose comes up a little, and you do not see it. Then you hear a long, high tone. This is the stall horn. It is not the stall. It is the last warning before it." |
| 2 | RULE | 17.20 s | 19.61 s | 3D from the side: the nose goes down a little, the airplane gets faster | "Your answer: lower the nose a little, at once, and add power. A small movement is enough. The horn stops, and you lose nearly no height. When you hear it, do not think. Your hand must do it alone. And after that, find out why it sounded." |
| 3 | WARN | 36.31 s | 19.34 s | 3D from the side: pulled, the wing stalls, the nose drops | "And if you pull, because you are afraid to lose height? Then the wing stalls. The nose drops, and now you lose much more than you wanted to save. So with the horn: never pull. A little height is cheap. A stall near the ground is not." |
| 4 | LIST | 55.15 s | 25.55 s | 3D from the side: faster, the flaps come in; the steps | "The exercise is over, and you want to be fast again. It is like a go-around, only high up. Full power, and the right foot. Lower the nose, so that you do not climb. Then the flaps in, step by step. And when you are fast: less power, and trim. Without the trim, your arm must hold the airplane all the time." |
| 5 | LIST | 80.20 s | 19.45 s | 3D from behind: slow flight; the limits | "On the test, you fly slowly and turn, climb and go down. The altitude may be 100 feet wrong, the heading 10 degrees. The speed may be 10 knots faster, but not one knot slower. And the horn must stay quiet." |
| 6 | LIST | 99.16 s | 19.06 s | A question about the flight; the choices: Lower the nose a little; Look for the reason. The answer: Lower the nose a little | "You fly at 50 knots, and the horn sounds. What do you do first? Lower the nose a little? Or look for the reason?" "Lower the nose a little, at once, and add power. Then you may think. Now fly it yourself." |
| 7 | END | 117.71 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: CUES, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "slowHorn", "ground": "practice", "play": [[0, 4], [17.695, "horn+.4"]], "views": [{"t": 0, "mode": "left", "d": 1.15, "sx": 0.08}], "cards": [{"type": "hud", "box": [1360, 180, 480], "t": 0.05, "fs": 64, "cols": 1, "items": ["ias", "pitch"], "hot": []}], "words": [{"t": [10.516, 14.241], "text": "The stall horn", "xy": [680, 130], "kind": "big hot", "fs": 88}, {"t": [14.541, 17.695], "text": "The last warning", "xy": [680, 130], "kind": "big", "fs": 84}], "duration": 18.045}
```

### Shot 2: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "slowHorn", "ground": "practice", "play": [[0, "horn+.2"], [2.135, "save"], [19.615, "good+4"]], "views": [{"t": 0, "mode": "left", "d": 1.15, "sx": 0.08}], "cards": [{"type": "hud", "box": [1360, 180, 480], "t": 0.05, "fs": 64, "cols": 1, "items": ["ias", "alt"], "hot": []}], "words": [{"t": [2.035, 7.91], "text": "Nose down a little, power", "xy": [680, 130], "kind": "big hot", "fs": 66}, {"t": [7.81, 19.615], "text": "Quiet again", "xy": [680, 130], "kind": "big", "fs": 84}], "duration": 19.965}
```

### Shot 3: WARN, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "slowStall", "ground": "practice", "play": [[0, "horn"], [19.335, "stall+6"]], "views": [{"t": 0, "mode": "left", "d": 1.2, "sx": 0.08}], "cards": [{"type": "hud", "box": [1360, 180, 480], "t": 0.05, "fs": 78, "cols": 1, "items": ["alt"], "hot": []}], "words": [{"t": [4.406, 11.406], "text": "Pulled: the wing stalls", "xy": [680, 130], "kind": "big hot", "fs": 70}, {"t": [12.806, 19.335], "text": "Never pull", "xy": [680, 130], "kind": "big hot", "fs": 96}], "duration": 19.685}
```

### Shot 4: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "slow", "ground": "practice", "play": [[0, "out-1"], [7.955, "out"], [16.33, "out+14"], [25.555, "out+20"]], "views": [{"t": 0, "mode": "left", "d": 1.25, "sx": -0.17}], "cards": [{"type": "letters", "box": [90, 190, 700], "t": 0.05, "fs": 54, "rows": [{"k": "1", "name": "Full power, right foot", "t": 7.855}, {"k": "2", "name": "Nose down", "t": 10.255}, {"k": "3", "name": "Flaps in, step by step", "t": 13.355}, {"k": "4", "name": "Less power, trim", "t": 16.23}]}, {"type": "hud", "box": [90, 880, 700], "t": 0.05, "fs": 50, "cols": 2, "items": ["ias", "alt"], "hot": []}], "duration": 25.905}
```

### Shot 5: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "slow", "ground": "practice", "play": [[0, "slow+6"], [19.455, "slow+17"]], "views": [{"t": 0, "mode": "chase", "d": 1.2, "sx": 0.18}], "cards": [{"type": "letters", "box": [1060, 200, 800], "t": 0.05, "fs": 54, "rows": [{"k": "1", "name": "Altitude: 100 feet", "t": 6.421}, {"k": "2", "name": "Heading: 10°", "t": 9.346}, {"k": "3", "name": "Speed: 10 faster, 0 slower", "t": 11.396}, {"k": "4", "name": "No horn", "t": 16.146}]}], "duration": 19.805}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "slowHorn", "ground": "practice", "play": [[0, "horn-3"], [19.058, "horn+.5"]], "views": [{"t": 0, "mode": "side", "d": 1.3, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 5.936, "text": "Lower the nose a little"}, {"t": 7.686, "text": "Look for the reason"}], "pick": {"t": 12.1, "i": 0}}, {"type": "turn", "box": [1050, 830, 640], "t": [9.537, 11.9], "fs": 32, "a": 9.537, "b": 11.9, "text": "Your turn"}], "duration": 19.408}
```

