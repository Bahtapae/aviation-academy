# mn-17-v1: Down, as fast as you may

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-17-v1
- Module 17, video 1 of 5: Step by step
- Title: Down, as fast as you may
- Target length: 2:00
- Made: 2:00.073 (120.073 s), 299 words of narration as spoken (281 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.9 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Normally, you go down 500 feet in a minute. From 8,000 feet, that takes 16 minutes. But what if there is smoke in the cabin? Or somebody on board needs a doctor? Then you want to be on the ground now. For this, there is the emergency descent.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 18, Emergency Procedures (fires); Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area IX, Task A, Emergency Descent_
- First, power to idle. Now the propeller works like a brake. Then roll into a turn, with 30 to 45 degrees of bank. And then the nose down, up to the speed you want. We take 120 knots. Look at the altimeter! 2,500 feet and more, in one minute.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 18, Emergency Procedures (fires); Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area IX, Task A, Emergency Descent_
- Why a turn? You see what is under you: other airplanes, and a place to land. And there is one more reason. If you only push the nose down, everything in the cabin begins to fly, and you, too. In the turn, you stay pressed into your seat.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 18, Emergency Procedures (fires)_
- How fast may you go? Never over the red line. In this Cessna, that is 163 knots. The flaps are in. With flaps, the limits are much lower. And if the air gets rough, slow down to 105 knots, the maneuvering speed. An airplane that breaks does not help you.  
  _Source: Cessna 172S Information Manual (Revision 5, July 2004), section 2, Limitations; Airplane Flying Handbook, FAA-H-8083-3C, chapter 18, Emergency Procedures (fires)_
- And stop it in time. You know the rule already: 10 percent. If you go down 2,500 feet in a minute, begin 250 feet before. Wings level, nose up, gently. And tell somebody on the radio what you do. But first fly. Then talk.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 3, Basic Flight Maneuvers; Airplane Flying Handbook, FAA-H-8083-3C, chapter 18, Emergency Procedures (fires)_
- You want to go down as fast as possible. What do you do first? Push the nose down? Or take the power out?
- The power out. With the power in, you are over the red line in seconds. Next: the engine burns.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 18, Emergency Procedures (fires)_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 19.85 s | 3D from behind: the Cessna high above the fields | "Normally, you go down 500 feet in a minute. From 8,000 feet, that takes 16 minutes. But what if there is smoke in the cabin? Or somebody on board needs a doctor? Then you want to be on the ground now. For this, there is the emergency descent." |
| 2 | LIST | 19.35 s | 22.33 s | 3D: the descent begins; the steps | "First, power to idle. Now the propeller works like a brake. Then roll into a turn, with 30 to 45 degrees of bank. And then the nose down, up to the speed you want. We take 120 knots. Look at the altimeter! 2,500 feet and more, in one minute." |
| 3 | TEACH | 41.17 s | 18.25 s | 3D from the seat: the land is in the side window | "Why a turn? You see what is under you: other airplanes, and a place to land. And there is one more reason. If you only push the nose down, everything in the cabin begins to fly, and you, too. In the turn, you stay pressed into your seat." |
| 4 | RULE | 58.92 s | 22.23 s | 3D; the airspeed indicator: 120 now, the red line at 163, 105 in rough air | "How fast may you go? Never over the red line. In this Cessna, that is 163 knots. The flaps are in. With flaps, the limits are much lower. And if the air gets rough, slow down to 105 knots, the maneuvering speed. An airplane that breaks does not help you." |
| 5 | RULE | 80.64 s | 20.87 s | 3D from the side: the wings level, the nose comes up | "And stop it in time. You know the rule already: 10 percent. If you go down 2,500 feet in a minute, begin 250 feet before. Wings level, nose up, gently. And tell somebody on the radio what you do. But first fly. Then talk." |
| 6 | LIST | 101.01 s | 17.31 s | A question about the flight; the choices: Push the nose down; Take the power out. The answer: Take the power out | "You want to go down as fast as possible. What do you do first? Push the nose down? Or take the power out?" "The power out. With the power in, you are over the red line in seconds. Next: the engine burns." |
| 7 | END | 117.82 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "descent", "ground": "practice", "play": [[0, 0], [19.846, "power-.2"]], "views": [{"t": 0, "mode": "quarter", "d": 1.3, "drift": {"yaw": 3}}], "words": [{"t": [6.42, 8.12], "text": "16 minutes", "xy": [960, 130], "kind": "big", "fs": 92}, {"t": [17.42, 19.846], "text": "The emergency descent", "xy": [960, 130], "kind": "big hot", "fs": 84}], "duration": 20.196}
```

### Shot 2: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "descent", "ground": "practice", "play": [[0, "power-.5"], [5.617, "bank"], [14.642, "fast-2"], [22.326, "fast+6"]], "views": [{"t": 0, "mode": "chase", "d": 1.25, "sx": -0.17}], "cards": [{"type": "letters", "box": [90, 170, 700], "t": 0.05, "fs": 58, "rows": [{"k": "1", "name": "Power idle", "t": 0.767}, {"k": "2", "name": "Turn: 30 to 45°", "t": 5.517}, {"k": "3", "name": "Nose down", "t": 10.792}, {"k": "4", "name": "120 knots", "t": 14.542}]}, {"type": "hud", "box": [90, 860, 700], "t": 0.05, "fs": 50, "cols": 2, "items": ["ias", "alt"], "hot": []}], "duration": 22.676}
```

### Shot 3: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "descent", "ground": "practice", "play": [[0, "fast+1"], [18.246, "level-4"]], "views": [{"t": 0, "mode": "seat", "sp": -5, "sy": 2, "yaw": -22}], "words": [{"t": [1.115, 5.84], "text": "You see what is under you", "xy": [960, 130], "kind": "big hot", "fs": 80}, {"t": [14.84, 18.246], "text": "You stay in your seat", "xy": [960, 130], "kind": "big", "fs": 84}], "duration": 18.596}
```

### Shot 4: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "descent", "ground": "practice", "play": [[0, "fast+2"], [22.226, "level-2"]], "views": [{"t": 0, "mode": "quarter", "d": 1.25, "sx": 0.18}], "cards": [{"type": "gauge", "box": [1180, 240, 640], "t": 0.05, "fs": 32, "k": "asi", "marks": [{"t": [5.37, 12.87], "v": 163}, {"t": [15.72, null], "v": 105}]}], "words": [{"t": [1.72, 12.87], "text": "Never over the red line", "xy": [1450, 130], "kind": "big hot", "fs": 62}, {"t": [15.72, 22.226], "text": "Rough air: 105 knots", "xy": [1450, 130], "kind": "big", "fs": 62}], "duration": 22.576}
```

### Shot 5: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "descent", "ground": "practice", "play": [[0, "level-4"], [20.866, "cruise"]], "views": [{"t": 0, "mode": "side", "d": 1.3, "sx": 0.1}], "cards": [{"type": "hud", "box": [1320, 180, 540], "t": 0.05, "fs": 78, "cols": 1, "items": ["alt"], "hot": []}], "words": [{"t": [8.998, 11.598], "text": "250 feet before", "xy": [680, 130], "kind": "big hot", "fs": 84}, {"t": [11.498, 14.723], "text": "Wings level, nose up, gently", "xy": [680, 130], "kind": "big", "fs": 62}, {"t": [17.848, 20.866], "text": "First fly, then talk", "xy": [680, 130], "kind": "big hot", "fs": 80}], "duration": 21.216}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "descent", "ground": "practice", "play": [[0, "power-3"], [17.313, "bank+3"]], "views": [{"t": 0, "mode": "chase", "d": 1.4, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 4.448, "text": "Push the nose down"}, {"t": 6.148, "text": "Take the power out"}], "pick": {"t": 10.057, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [8.049, 9.857], "fs": 32, "a": 8.049, "b": 9.857, "text": "Your turn"}], "duration": 17.663}
```

