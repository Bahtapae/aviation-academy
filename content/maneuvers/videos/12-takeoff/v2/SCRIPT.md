# mn-12-v2: Full power

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-12-v2
- Module 12, video 2 of 5: Step by step
- Title: Full power
- Target length: 2:00
- Made: 1:56.667 (116.667 s), 256 words of narration as spoken (251 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- The runway is free. You stand on the white line. Push the throttle all the way in. Not suddenly, but smoothly, in about three seconds. Your heels are on the floor, away from the brakes.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs_
- Look what happens when your feet sleep. The nose goes to the left, by itself, and the airplane runs off the line. There is no wind. It is the propeller. So your right foot goes forward together with the throttle.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs; Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Basic Flight Maneuvers_
- And look far away, to the end of the runway. Then you see at once when the nose moves. Do not look at the line under you. Now one quick look inside. Are the engine needles in the green? Does the airspeed move? If not, close the throttle, and stop. Nobody will laugh at you for that.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs_
- 55 knots. This is the number of the Cessna 172. Now pull, very gently. The nose wheel comes up. And then, wait. The airplane lifts off by itself, some moments later. You do not pull it into the air. You only show it the way.  
  _Source: Cessna 172S Information Manual (Revision 5, July 2004), section 4, Normal Procedures; Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs_
- So here is the whole roll again. Power, smoothly. Right foot. One look at the needles. 55 knots, nose up. And off the ground. From the first roll to the air, it takes about 20 seconds.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs; Cessna 172S Information Manual (Revision 5, July 2004), section 4, Normal Procedures_
- You give full power, and the nose goes to the left. What do you use? The wheel? Or the right pedal?
- The right pedal. On the ground, the direction comes from your feet. Next: how fast you climb.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 17.04 s | 3D: the Cessna begins to roll | "The runway is free. You stand on the white line. Push the throttle all the way in. Not suddenly, but smoothly, in about three seconds. Your heels are on the floor, away from the brakes." |
| 2 | CUES | 16.54 s | 17.94 s | 3D from behind: the takeoff without the feet; the airplane leaves the line to the left | "Look what happens when your feet sleep. The nose goes to the left, by itself, and the airplane runs off the line. There is no wind. It is the propeller. So your right foot goes forward together with the throttle." |
| 3 | CUES | 33.98 s | 23.18 s | 3D from the seat: the runway, then the airspeed indicator | "And look far away, to the end of the runway. Then you see at once when the nose moves. Do not look at the line under you. Now one quick look inside. Are the engine needles in the green? Does the airspeed move? If not, close the throttle, and stop. Nobody will laugh at you for that." |
| 4 | RULE | 56.66 s | 22.74 s | 3D from the side: the nose comes up at 55 knots, the airplane lifts off | "55 knots. This is the number of the Cessna 172. Now pull, very gently. The nose wheel comes up. And then, wait. The airplane lifts off by itself, some moments later. You do not pull it into the air. You only show it the way." |
| 5 | LIST | 78.90 s | 17.96 s | 3D from behind and beside: the whole takeoff; the steps | "So here is the whole roll again. Power, smoothly. Right foot. One look at the needles. 55 knots, nose up. And off the ground. From the first roll to the air, it takes about 20 seconds." |
| 6 | LIST | 96.36 s | 18.55 s | A question about the flight; the choices: The wheel, to the right; The right pedal. The answer: The right pedal | "You give full power, and the nose goes to the left. What do you use? The wheel? Or the right pedal?" "The right pedal. On the ground, the direction comes from your feet. Next: how fast you climb." |
| 7 | END | 114.42 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalOff", "ground": "port", "play": [[0, 0.2], [5.518, "go"], [17.04, "go+6"]], "views": [{"t": 0, "mode": "quarter", "d": 1.2}], "words": [{"t": [9.593, 12.318], "text": "Smoothly: three seconds", "xy": [960, 130], "kind": "big hot", "fs": 80}, {"t": [12.218, 17.04], "text": "Heels on the floor", "xy": [960, 130], "kind": "big", "fs": 80}], "duration": 17.39}
```

### Shot 2: CUES, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "offNoFoot", "ground": "port", "play": [[0, "go+1"], [10.024, "edge"], [17.94, "edge+.2"]], "views": [{"t": 0, "mode": "chase", "d": 1.25, "tilt": 7}], "words": [{"t": [4.824, 10.024], "text": "It goes to the left!", "xy": [960, 130], "kind": "big hot", "fs": 84}, {"t": [13.199, 17.94], "text": "Throttle and right foot, together", "xy": [960, 130], "kind": "big", "fs": 68}], "duration": 18.29}
```

### Shot 3: CUES, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalOff", "ground": "port", "play": [[0, "go+4"], [23.18, "rotate-3"]], "views": [{"t": 0, "mode": "seat", "sp": -4, "sy": 2, "sx": 0.12}], "cards": [{"type": "gauge", "box": [1290, 260, 540], "t": 9.354, "fs": 32, "k": "asi"}], "words": [{"t": [1.479, 9.554], "text": "Look to the end of the runway", "xy": [760, 130], "kind": "big", "fs": 68}, {"t": [14.454, 23.18], "text": "Does the airspeed move?", "xy": [640, 130], "kind": "big hot", "fs": 68}], "duration": 23.53}
```

### Shot 4: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalOff", "ground": "port", "play": [[0, "rotate-1"], [22.74, "off+5"]], "views": [{"t": 0, "mode": "side", "d": 1.35, "sx": 0.1}], "cards": [{"type": "hud", "box": [1360, 180, 480], "t": 0.05, "fs": 70, "cols": 1, "items": ["ias", "agl"], "hot": []}], "words": [{"t": [0.1, 12.089], "text": "55 knots: pull gently", "xy": [680, 130], "kind": "big hot", "fs": 76}, {"t": [11.989, 22.74], "text": "It lifts off by itself", "xy": [680, 130], "kind": "big", "fs": 72}], "duration": 23.09}
```

### Shot 5: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalOff", "ground": "port", "play": [[0, "go"], [17.96, "off+3"]], "views": [{"t": 0, "mode": "quarter", "d": 1.7, "sx": 0.18}], "cards": [{"type": "letters", "box": [1110, 170, 750], "t": 0.05, "fs": 56, "rows": [{"k": "1", "name": "Power, smoothly", "t": 3.843}, {"k": "2", "name": "Right foot", "t": 5.693}, {"k": "3", "name": "Look at the needles", "t": 6.843}, {"k": "4", "name": "55 knots: nose up", "t": 8.768}]}], "duration": 18.31}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "offNoFoot", "ground": "port", "play": [[0, "go+2"], [18.555, "go+9"]], "views": [{"t": 0, "mode": "chase", "d": 1.4, "tilt": 6, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 5.749, "text": "The wheel, to the right"}, {"t": 6.649, "text": "The right pedal"}], "pick": {"t": 10.835, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [8.18, 10.635], "fs": 32, "a": 8.18, "b": 10.635, "text": "Your turn"}], "duration": 18.905}
```

