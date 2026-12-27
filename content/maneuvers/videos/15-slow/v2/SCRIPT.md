# mn-15-v2: Soft controls, new jobs

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-15-v2
- Module 15, video 2 of 5: Step by step
- Title: Soft controls, new jobs
- Target length: 2:00
- Made: 1:56.433 (116.433 s), 259 words of narration as spoken (256 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Move the wheel in slow flight. It feels soft, like a spoon in soup. Less wind blows over the ailerons and the tail. So you must move them further, to get the same answer. Nothing is broken. You are only slow. When you get faster, it feels normal again.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_
- And the hands change their jobs. As on final: the nose makes the speed, the power makes the height. You sink a little? Do not pull! Give a little power. You are too fast? Raise the nose a little.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets); Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- Why not pull? Because you are already near the limit. You pull, and you get slower. Slower means more drag, so you sink even more. So you pull again. This circle ends in a stall. On final, people have died like this.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_
- Now a turn. Bank only a little, 10 or 15 degrees, and add a little power. In a turn, the stall comes earlier. With 45 degrees of bank, a wing that stalls at 40 knots already stalls at 48. And you fly only 55.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets); Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 5, Aerodynamics of Flight (load factor, ground effect, stalls)_
- And your right foot works harder than ever. Much power, a high nose, a low speed: all three pull you to the left. Keep the ball in the middle. Because slow, with the ball out of the middle, is how a spin begins.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_
- You fly slowly, and you sink 50 feet. The speed is right. What do you do? Pull a little? Or give a little power?
- A little power. The power makes the height. Next: the horn, and the way back.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | CUES | 0.00 s | 22.78 s | 3D from the seat: slow flight, the nose high | "Move the wheel in slow flight. It feels soft, like a spoon in soup. Less wind blows over the ailerons and the tail. So you must move them further, to get the same answer. Nothing is broken. You are only slow. When you get faster, it feels normal again." |
| 2 | RULE | 22.28 s | 16.88 s | 3D from the side; two lines | "And the hands change their jobs. As on final: the nose makes the speed, the power makes the height. You sink a little? Do not pull! Give a little power. You are too fast? Raise the nose a little." |
| 3 | WARN | 38.66 s | 18.98 s | 3D from the side: pulled in slow flight, the wing stalls | "Why not pull? Because you are already near the limit. You pull, and you get slower. Slower means more drag, so you sink even more. So you pull again. This circle ends in a stall. On final, people have died like this." |
| 4 | RULE | 57.14 s | 21.64 s | 3D from behind: a small bank; two numbers | "Now a turn. Bank only a little, 10 or 15 degrees, and add a little power. In a turn, the stall comes earlier. With 45 degrees of bank, a wing that stalls at 40 knots already stalls at 48. And you fly only 55." |
| 5 | CUES | 78.28 s | 18.26 s | 3D from behind; the turn coordinator, the ball in the middle | "And your right foot works harder than ever. Much power, a high nose, a low speed: all three pull you to the left. Keep the ball in the middle. Because slow, with the ball out of the middle, is how a spin begins." |
| 6 | LIST | 96.04 s | 18.64 s | A question about the flight; the choices: Pull a little; Give a little power. The answer: Give a little power | "You fly slowly, and you sink 50 feet. The speed is right. What do you do? Pull a little? Or give a little power?" "A little power. The power makes the height. Next: the horn, and the way back." |
| 7 | END | 114.17 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: CUES, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "slow", "ground": "practice", "play": [[0, "slow+2"], [22.78, "slow+13"]], "views": [{"t": 0, "mode": "seat", "sp": -14, "sy": 1}], "words": [{"t": [3.878, 11.003], "text": "Soft, like a spoon in soup", "xy": [960, 130], "kind": "big hot", "fs": 76}, {"t": [10.903, 22.78], "text": "Move them further", "xy": [960, 130], "kind": "big", "fs": 84}], "duration": 23.13}
```

### Shot 2: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "slow", "ground": "practice", "play": [[0, "slow+4"], [16.88, "slow+15"]], "views": [{"t": 0, "mode": "side", "d": 1.2, "sx": 0.17}], "cards": [{"type": "keysq", "box": [1060, 250, 800], "t": 0.05, "fs": 60, "rows": [{"k": "yoke", "t": 5.08, "text": "Nose: the speed"}, {"k": "power", "t": 6.68, "text": "Power: the height"}]}], "words": [{"t": [10.005, 12.755], "text": "You sink? More power", "xy": [1460, 800], "kind": "big hot", "fs": 64}], "duration": 17.23}
```

### Shot 3: WARN, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "slowStall", "ground": "practice", "play": [[0, "pull-1"], [12.473, "stall-.4"], [18.98, "stall+2"]], "views": [{"t": 0, "mode": "left", "d": 1.2, "sx": -0.17}], "cards": [{"type": "letters", "box": [90, 230, 640], "t": 0.05, "fs": 60, "rows": [{"k": "1", "name": "You pull", "t": 4.548}, {"k": "2", "name": "You get slower", "t": 5.648}, {"k": "3", "name": "You sink more", "t": 8.998}, {"k": "4", "name": "You pull again", "t": 10.723}]}], "words": [{"t": [12.373, 18.98], "text": "It ends in a stall", "xy": [1330, 130], "kind": "big hot", "fs": 80}], "duration": 19.33}
```

### Shot 4: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"ias": 55, "up": 928, "pitch": 7, "flaps": 30, "alpha": 9}, "poses": [{"t": 0, "ias": 55, "up": 928, "pitch": 7, "flaps": 30, "alpha": 9}, {"t": 2.846, "bank": 13, "d": 1.4}, {"t": 10.971, "bank": 45, "d": 1.6}, {"t": 18.146, "bank": 13, "d": 1.4}], "ground": "practice", "views": [{"t": 0, "mode": "rear", "d": 1.15, "sx": 0.18}], "cards": [{"type": "letters", "box": [1060, 260, 800], "t": 0.05, "fs": 60, "rows": [{"k": "1", "name": "Level: stalls at 40", "t": 13.171}, {"k": "2", "name": "45° bank: at 48", "t": 15.646}]}], "words": [{"t": [2.646, 7.671], "text": "Only 10 or 15 degrees", "xy": [1460, 150], "kind": "big hot", "fs": 68}], "duration": 21.99}
```

### Shot 5: CUES, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "slow", "ground": "practice", "play": [[0, "slow+5"], [18.26, "slow+16"]], "views": [{"t": 0, "mode": "rear", "d": 1.2, "sx": 0.18}], "cards": [{"type": "gauge", "box": [1150, 230, 640], "t": 0.05, "fs": 32, "k": "tc"}], "words": [{"t": [10.249, 12.349], "text": "Ball in the middle", "xy": [1470, 130], "kind": "big hot", "fs": 72}, {"t": [15.074, 18.26], "text": "Slow and slipping: a spin", "xy": [1440, 130], "kind": "big", "fs": 60}], "duration": 18.61}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "slow", "ground": "practice", "play": [[0, "slow+2"], [18.635, "slow+11"]], "views": [{"t": 0, "mode": "side", "d": 1.3, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 6.924, "text": "Pull a little"}, {"t": 7.849, "text": "Give a little power"}], "pick": {"t": 12.215, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [9.56, 12.015], "fs": 32, "a": 9.56, "b": 12.015, "text": "Your turn"}], "duration": 18.985}
```

