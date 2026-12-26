# mn-10-v5: Stop at your altitude, and go down

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-10-v5
- Module 10, video 5 of 5: Step by step
- Title: Stop at your altitude, and go down
- Target length: 2:00
- Made: 2:00.036 (120.036 s), 276 words of narration as spoken (255 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- You climb to 5,000 feet. If you wait until the altimeter shows 5,000, you are too late. An airplane is heavy. It goes on up, right through your altitude. So you begin a little before.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Basic Flight Maneuvers_
- How much before? 10 percent of your climb. If you climb 500 feet in a minute, 10 percent is 50 feet. So you begin at 4,950 feet. If you climb 700 feet in a minute, you begin 70 feet before.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Basic Flight Maneuvers_
- Now lower the nose, slowly, until you see your picture for level flight. But leave the power in! You are still slow. Wait, until the speed grows to your cruise speed. Only then bring the power back. And at the end, trim.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Basic Flight Maneuvers_
- And how do you go down? Many beginners push the nose down. Then the airplane goes down, but it gets faster and faster. Look at the speed. This is not a descent. This is a dive.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Basic Flight Maneuvers_
- Do it with the power. Take a little power away, and let the nose go a little lower by itself. The speed stays the same, and you go down 500 feet every minute. That is soft for your ears, and easy to plan. And you level off in the same way: 50 feet before.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Basic Flight Maneuvers_
- You climb 600 feet in a minute, and you want to stop at 3,000 feet. Where do you begin? At 2,940 feet? Or at 3,000 feet?
- At 2,940. 10 percent of 600 is 60. Next: a small wheel beside your knee that saves you a lot of work.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Basic Flight Maneuvers_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 17.32 s | 3D from the side: the climb, the altitude comes closer to 5,000 | "You climb to 5,000 feet. If you wait until the altimeter shows 5,000, you are too late. An airplane is heavy. It goes on up, right through your altitude. So you begin a little before." |
| 2 | RULE | 16.82 s | 20.22 s | A small table: climb 500, begin 50 before; climb 700, begin 70 before | "How much before? 10 percent of your climb. If you climb 500 feet in a minute, 10 percent is 50 feet. So you begin at 4,950 feet. If you climb 700 feet in a minute, you begin 70 feet before." |
| 3 | LIST | 36.55 s | 18.52 s | 3D from the side: the nose goes down, the speed grows, then less power | "Now lower the nose, slowly, until you see your picture for level flight. But leave the power in! You are still slow. Wait, until the speed grows to your cruise speed. Only then bring the power back. And at the end, trim." |
| 4 | WARN | 54.57 s | 15.92 s | 3D from the side: the nose low with the power on, the speed runs away | "And how do you go down? Many beginners push the nose down. Then the airplane goes down, but it gets faster and faster. Look at the speed. This is not a descent. This is a dive." |
| 5 | TEACH | 70.00 s | 22.04 s | 3D from the side: a soft descent, the speed stays | "Do it with the power. Take a little power away, and let the nose go a little lower by itself. The speed stays the same, and you go down 500 feet every minute. That is soft for your ears, and easy to plan. And you level off in the same way: 50 feet before." |
| 6 | LIST | 91.54 s | 26.75 s | A question about the flight; the choices: 2,940 feet; 3,000 feet. The answer: 2,940 feet | "You climb 600 feet in a minute, and you want to stop at 3,000 feet. Where do you begin? At 2,940 feet? Or at 3,000 feet?" "At 2,940. 10 percent of 600 is 60. Next: a small wheel beside your knee that saves you a lot of work." |
| 7 | END | 117.79 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "climb", "ground": "practice", "play": [[0, "level-9"], [17.324, "level-1"]], "views": [{"t": 0, "mode": "side", "d": 1.3, "sx": 0.1}], "cards": [{"type": "hud", "box": [1360, 180, 480], "t": 0.05, "fs": 70, "cols": 1, "items": ["alt", "vs"], "hot": []}], "words": [{"t": [7.302, 14.477], "text": "At 5,000: too late", "xy": [700, 130], "kind": "big hot", "fs": 80}, {"t": [14.377, 17.324], "text": "Begin a little before", "xy": [700, 130], "kind": "big", "fs": 76}], "duration": 17.674}
```

### Shot 2: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "climb", "ground": "practice", "play": [[0, "level-7"], [20.224, "level"]], "views": [{"t": 0, "mode": "chase", "d": 1.3, "sx": 0.18}], "cards": [{"type": "letters", "box": [1060, 260, 800], "t": 0.05, "fs": 56, "rows": [{"k": "1", "name": "500 a minute: 50 before", "t": 4.594}, {"k": "2", "name": "700 a minute: 70 before", "t": 14.019}]}], "words": [{"t": [2.394, 20.224], "text": "10 percent of the climb", "xy": [1460, 150], "kind": "big hot", "fs": 66}], "duration": 20.574}
```

### Shot 3: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "climb", "ground": "practice", "play": [[0, "level-.5"], [13.452, "cruise"], [18.524, "cruise+6"]], "views": [{"t": 0, "mode": "side", "d": 1.3, "sx": -0.17}], "cards": [{"type": "letters", "box": [90, 190, 700], "t": 0.05, "fs": 56, "rows": [{"k": "1", "name": "Nose down, slowly", "t": 1.477}, {"k": "2", "name": "Wait for the speed", "t": 9.602}, {"k": "3", "name": "Power back", "t": 13.352}, {"k": "4", "name": "Trim", "t": 16.077}]}, {"type": "hud", "box": [1420, 790, 410], "t": 0.05, "fs": 66, "cols": 1, "items": ["ias"], "hot": []}], "duration": 18.874}
```

### Shot 4: WARN, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "pushDown", "ground": "practice", "play": [[0, "push-1"], [15.924, "push+9.5"]], "views": [{"t": 0, "mode": "side", "d": 1.3, "sx": 0.1}], "cards": [{"type": "hud", "box": [1360, 180, 480], "t": 0.05, "fs": 70, "cols": 1, "items": ["ias", "alt"], "hot": [{"t": [10.097, null], "k": "ias"}]}], "words": [{"t": [7.672, 15.924], "text": "Only pushing: a dive", "xy": [700, 130], "kind": "big hot", "fs": 76}], "duration": 16.274}
```

### Shot 5: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "descend", "ground": "practice", "play": [[0, "down-1"], [22.044, "down+16"]], "views": [{"t": 0, "mode": "side", "d": 1.3, "sx": 0.1}], "cards": [{"type": "hud", "box": [1360, 180, 480], "t": 0.05, "fs": 62, "cols": 1, "items": ["thr", "ias", "vs"], "hot": []}], "words": [{"t": [2.494, 7.894], "text": "Less power", "xy": [700, 130], "kind": "big hot", "fs": 88}, {"t": [10.919, 17.319], "text": "500 feet every minute", "xy": [700, 130], "kind": "big", "fs": 72}, {"t": [19.194, 22.044], "text": "50 feet before: level off", "xy": [700, 130], "kind": "big", "fs": 70}], "duration": 22.394}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "climb", "ground": "practice", "play": [[0, "level-9"], [26.746, "level+2"]], "views": [{"t": 0, "mode": "quarter", "d": 1.4, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 8.047, "text": "2,940 feet"}, {"t": 10.672, "text": "3,000 feet"}], "pick": {"t": 15.39, "i": 0}}, {"type": "turn", "box": [1050, 830, 640], "t": [12.888, 15.19], "fs": 32, "a": 12.888, "b": 15.19, "text": "Your turn"}], "duration": 27.096}
```

