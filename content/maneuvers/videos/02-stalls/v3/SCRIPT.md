# mn-2-v3: A stall at 68 knots

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-2-v3
- Module 2, video 3 of 5: The why
- Title: A stall at 68 knots
- Target length: 2:00
- Made: 1:57.280 (117.28 s), 272 words of narration as spoken (263 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- The handbook of the Cessna 172S says: with the flaps up, it stalls at 48 knots. So many pilots think: over 48 knots, I am safe. That is wrong. And it can kill you.  
  _Source: Cessna 172S Information Manual, section 4, Normal Procedures (short field, soft field, crosswind, speeds); Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_
- The 48 knots are true for one case only. The wings are level, and you pull very gently. Then the wing carries only the normal weight: 1 g. But in a turn, or with a hard pull, it carries more. And then it stalls earlier, at a higher speed.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets); Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 5, Aerodynamics of Flight (load factor, ground effect, stalls)_
- In a level turn with 60 degrees of bank, everything weighs twice as much: 2 g. The same wing now stalls at about 68 knots. That is 20 knots more. If you pull even harder, the number grows even more.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 10, Performance Maneuvers (steep turns); Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 5, Aerodynamics of Flight (load factor, ground effect, stalls)_
- Watch it happen. A steep turn, at more than 80 knots. The pilot wants to turn faster, and pulls. The load grows. The horn comes, the airplane shakes, and it stalls. The speed: 67 knots. This is the accelerated stall.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_
- The cure is quick. Let go of the pull. The angle gets small, the load goes away, and the wing flies again, at once. Then roll the wings level. So remember this sentence. A wing can stall at any speed, and with the nose anywhere.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_
- In a steep turn at 70 knots, the horn comes on. You are far above 48 knots. What do you do? Pull harder? Or let go of the pull?
- Let go of the pull. The horn is always right, the number is not. Next: the stall that waits in the last turn before the runway.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 5, Maintaining Aircraft Control: Upset Prevention and Recovery Training (stalls, spins, upsets)_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | CUES | 0.00 s | 16.48 s | The airspeed indicator, and the sentence with a cross | "The handbook of the Cessna 172S says: with the flaps up, it stalls at 48 knots. So many pilots think: over 48 knots, I am safe. That is wrong. And it can kill you." |
| 2 | TEACH | 15.98 s | 20.78 s | A line: the load on the bottom, the stall speed on the side | "The 48 knots are true for one case only. The wings are level, and you pull very gently. Then the wing carries only the normal weight: 1 g. But in a turn, or with a hard pull, it carries more. And then it stalls earlier, at a higher speed." |
| 3 | TEACH | 36.26 s | 18.16 s | The same line; the point moves to 2 g and 68 knots | "In a level turn with 60 degrees of bank, everything weighs twice as much: 2 g. The same wing now stalls at about 68 knots. That is 20 knots more. If you pull even harder, the number grows even more." |
| 4 | SCENE | 53.92 s | 20.10 s | 3D: a steep turn, a hard pull, and the stall at 67 knots | "Watch it happen. A steep turn, at more than 80 knots. The pilot wants to turn faster, and pulls. The load grows. The horn comes, the airplane shakes, and it stalls. The speed: 67 knots. This is the accelerated stall." |
| 5 | RULE | 73.52 s | 18.96 s | 3D: the pull is gone, the airplane flies on, wings level | "The cure is quick. Let go of the pull. The angle gets small, the load goes away, and the wing flies again, at once. Then roll the wings level. So remember this sentence. A wing can stall at any speed, and with the nose anywhere." |
| 6 | LIST | 91.98 s | 23.55 s | A question about the flight; the choices: Pull harder; Let go of the pull. The answer: Let go of the pull | "In a steep turn at 70 knots, the horn comes on. You are far above 48 knots. What do you do? Pull harder? Or let go of the pull?" "Let go of the pull. The horn is always right, the number is not. Next: the stall that waits in the last turn before the runway." |
| 7 | END | 115.03 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: CUES, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalOff", "ground": "practice", "play": [[0, "fifty+3"], [16.48, "end"]], "views": [{"t": 0, "mode": "chase", "d": 1.2, "sx": 0.2}], "cards": [{"type": "checks", "box": [1010, 330, 830], "t": 10.149, "fs": 60, "items": [{"t": 10.249, "name": "Over 48 knots, I am safe", "ok": false, "vt": 13.149}]}], "words": [{"t": [5.649, 16.48], "text": "Flaps up: stalls at 48 knots", "xy": [1425, 200], "kind": "big", "fs": 56}], "duration": 16.83}
```

### Shot 2: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"ias": 95, "up": 928, "hdg": 180}, "poses": [{"t": 0, "ias": 95, "up": 928, "hdg": 180}, {"t": 12.398, "bank": 45, "d": 1.6}], "ground": "practice", "views": [{"t": 0, "mode": "rear", "d": 1.2, "sx": 0.21}], "cards": [{"type": "curve", "box": [1010, 130, 840], "t": 0.1, "fs": 44, "title": "Stall speed, flaps up", "h": 640, "x": [1, 3.3], "y": [40, 90], "xt": [{"v": 1, "s": "1 g"}, {"v": 2, "s": "2 g"}, {"v": 3, "s": "3 g"}], "yt": [{"v": 48, "s": "48"}, {"v": 60, "s": "60"}, {"v": 70, "s": "70"}, {"v": 80, "s": "80"}], "xl": "Load", "pts": [[1.0, 48.0], [1.1, 50.34], [1.2, 52.58], [1.3, 54.73], [1.4, 56.79], [1.5, 58.79], [1.6, 60.72], [1.7000000000000002, 62.58], [1.8, 64.4], [1.9, 66.16], [2.0, 67.88], [2.1, 69.56], [2.2, 71.2], [2.3, 72.8], [2.4000000000000004, 74.36], [2.5, 75.89], [2.6, 77.4], [2.7, 78.87], [2.8, 80.32], [2.9000000000000004, 81.74], [3.0, 83.14], [3.1, 84.51], [3.2, 85.87], [3.3000000000000003, 87.2]], "line": [11.998, 17.098], "dots": [{"t": [0.7, null], "keys": [{"t": 0, "x": 1}, {"t": 12.398, "x": 1.41, "d": 1.6}], "text": [[0.7, "48 knots"], [14.998, "57 knots"]], "anchor": "start", "dx": 30, "dy": 60}]}], "duration": 21.13}
```

### Shot 3: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"ias": 95, "up": 928, "hdg": 180, "bank": 45}, "poses": [{"t": 0, "ias": 95, "up": 928, "hdg": 180, "bank": 45}, {"t": 1.739, "bank": 60, "d": 1.2}], "ground": "practice", "views": [{"t": 0, "mode": "rear", "d": 1.2, "sx": 0.21}], "cards": [{"type": "curve", "box": [1010, 130, 840], "t": -1, "fs": 44, "title": "Stall speed, flaps up", "h": 640, "x": [1, 3.3], "y": [40, 90], "xt": [{"v": 1, "s": "1 g"}, {"v": 2, "s": "2 g"}, {"v": 3, "s": "3 g"}], "yt": [{"v": 48, "s": "48"}, {"v": 60, "s": "60"}, {"v": 70, "s": "70"}, {"v": 80, "s": "80"}], "xl": "Load", "pts": [[1.0, 48.0], [1.1, 50.34], [1.2, 52.58], [1.3, 54.73], [1.4, 56.79], [1.5, 58.79], [1.6, 60.72], [1.7000000000000002, 62.58], [1.8, 64.4], [1.9, 66.16], [2.0, 67.88], [2.1, 69.56], [2.2, 71.2], [2.3, 72.8], [2.4000000000000004, 74.36], [2.5, 75.89], [2.6, 77.4], [2.7, 78.87], [2.8, 80.32], [2.9000000000000004, 81.74], [3.0, 83.14], [3.1, 84.51], [3.2, 85.87], [3.3000000000000003, 87.2]], "dots": [{"t": [-1, null], "keys": [{"t": 0, "x": 1.41}, {"t": 1.839, "x": 2, "d": 1.4}, {"t": 14.314, "x": 2.7, "d": 2}], "text": [[10.189, "68 knots"], [14.214, ""]], "anchor": "start", "dx": 30, "dy": 60}]}], "duration": 18.51}
```

### Shot 4: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "accel", "ground": "practice", "play": [[0, "in+2"], [7.3, "pull"], [12.7, "stall-.09"], [20.1, "stall-.03"]], "views": [{"t": 0, "mode": "quarter", "d": 1.2, "sx": 0.13, "drift": {"yaw": 1.5}}], "cards": [{"type": "hud", "box": [1370, 150, 450], "t": 0.05, "fs": 60, "cols": 1, "items": ["ias", "bank"], "hot": [{"t": [13.7, null], "k": "ias"}]}], "words": [{"t": [8.06, 9.68], "text": "The load grows", "xy": [640, 130], "kind": "big", "fs": 80}, {"t": [17.48, 20.1], "text": "Accelerated stall", "xy": [640, 130], "kind": "big hot", "fs": 80}], "duration": 20.45}
```

### Shot 5: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "accel", "ground": "practice", "play": [[0, "stall"], [9.849, "level-.5"], [18.96, "level+9"]], "views": [{"t": 0, "mode": "quarter", "d": 1.2, "sx": 0.0}], "words": [{"t": [2.074, 9.849], "text": "1: Let go of the pull", "xy": [960, 130], "kind": "big", "fs": 84}, {"t": [9.749, 12.124], "text": "2: Wings level", "xy": [960, 130], "kind": "big", "fs": 84}, {"t": [14.174, 18.96], "text": "A wing can stall at any speed", "xy": [960, 130], "kind": "big hot", "fs": 80}], "duration": 19.31}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "accel", "ground": "practice", "play": [[0, "pull-.5"], [10.8, "horn"], [14.849, "level"], [23.55, "level+5"]], "views": [{"t": 0, "mode": "quarter", "d": 1.25, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 8.129, "text": "Pull harder"}, {"t": 9.179, "text": "Let go of the pull"}], "pick": {"t": 13.55, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [10.9, 13.35], "fs": 32, "a": 10.9, "b": 13.35, "text": "Your turn"}], "duration": 23.9}
```

