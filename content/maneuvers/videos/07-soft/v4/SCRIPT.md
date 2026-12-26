# mn-7-v4: Land as softly as you can

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-7-v4
- Module 7, video 4 of 5: Step by step
- Title: Land as softly as you can
- Target length: 2:00
- Made: 2:00.042 (120.042 s), 283 words of narration as spoken (283 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.9 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Now you want to land on this wet grass. What must not happen? A hard landing. It presses the wheels into the ground, the airplane stops too suddenly, and it can fall over its nose. The nose wheel is the first one that digs in.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- So you want to be slow, and you want to come down like a feather. The approach is normal, with all flaps, at the same speed as for the short field. Not faster, or you float and float.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- And now the difference. Normally, you take all the power off before the landing. Here, you keep a little bit in. And then you hold the airplane 1 or 2 feet above the grass. The ground effect carries you here, too. The airplane does not land yet. It flies, slower and slower.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- You pull more and more, and the nose comes up. Now the main wheels touch the grass, so softly that you almost do not feel it. The wings still carry a big part of the weight. The wheels only stroke the grass.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- And if it does not feel right? You bounce, or the ground looks worse than you thought? As long as the wings still carry the airplane, you can give full power, and fly again. If the runway is long enough. But when all the weight is on the wheels, it is too late. So decide quickly.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings; Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area IV, Task D, Soft-Field Approach and Landing_
- You are a few feet over the wet grass. What do you do with the power? Take it off early? Or keep a little, until the wheels touch?
- Keep a little. Then the airplane sits down slowly and softly. Next: the wheels are down. What must you not do now?  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 19.32 s | 3D: on final to the grass runway | "Now you want to land on this wet grass. What must not happen? A hard landing. It presses the wheels into the ground, the airplane stops too suddenly, and it can fall over its nose. The nose wheel is the first one that digs in." |
| 2 | TEACH | 18.82 s | 15.68 s | 3D from the side on final | "So you want to be slow, and you want to come down like a feather. The approach is normal, with all flaps, at the same speed as for the short field. Not faster, or you float and float." |
| 3 | RULE | 34.00 s | 22.78 s | 3D: level just above the grass, power in | "And now the difference. Normally, you take all the power off before the landing. Here, you keep a little bit in. And then you hold the airplane 1 or 2 feet above the grass. The ground effect carries you here, too. The airplane does not land yet. It flies, slower and slower." |
| 4 | TEACH | 56.27 s | 18.36 s | 3D from the side: the touchdown, nose high | "You pull more and more, and the nose comes up. Now the main wheels touch the grass, so softly that you almost do not feel it. The wings still carry a big part of the weight. The wheels only stroke the grass." |
| 5 | CUES | 74.13 s | 22.78 s | 3D from behind just after the touchdown | "And if it does not feel right? You bounce, or the ground looks worse than you thought? As long as the wings still carry the airplane, you can give full power, and fly again. If the runway is long enough. But when all the weight is on the wheels, it is too late. So decide quickly." |
| 6 | LIST | 96.41 s | 21.88 s | A question about the flight; the choices: Take it off early; Keep a little power. The answer: Keep a little power | "You are a few feet over the wet grass. What do you do with the power? Take it off early? Or keep a little, until the wheels touch?" "Keep a little. Then the airplane sits down slowly and softly. Next: the wheels are down. What must you not do now?" |
| 7 | END | 117.79 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "softLand", "ground": "soft", "play": [[0, "fifty-9"], [19.318, "fifty+2"]], "views": [{"t": 0, "mode": "free", "p": [-75, -60, 15], "follow": true, "fov": 25}], "size": 1.3, "words": [{"t": [5.346, 19.318], "text": "Never hard", "xy": [960, 130], "kind": "big hot", "fs": 92}], "duration": 19.668}
```

### Shot 2: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "softLand", "ground": "soft", "play": [[0, "fifty-5"], [15.678, "flare-1"]], "views": [{"t": 0, "mode": "side", "d": 1.3, "sx": 0.13}], "cards": [{"type": "hud", "box": [1390, 190, 450], "t": 0.05, "fs": 66, "cols": 1, "items": ["ias"], "hot": []}], "words": [{"t": [5.171, 11.471], "text": "Normal path, all flaps", "xy": [640, 130], "kind": "big", "fs": 68}, {"t": [11.371, 15.678], "text": "Not faster", "xy": [640, 130], "kind": "big hot", "fs": 84}], "duration": 16.028}
```

### Shot 3: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "softLand", "ground": "soft", "play": [[0, "flare-.5"], [22.778, "touch-1.2"]], "views": [{"t": 0, "mode": "free", "p": [-34, 215, 2.8], "follow": true, "fov": 29}], "size": 1, "words": [{"t": [7.276, 9.076], "text": "Keep a little power", "xy": [960, 130], "kind": "big hot", "fs": 84}, {"t": [10.626, 22.778], "text": "1 or 2 feet over the grass", "xy": [960, 130], "kind": "big", "fs": 80}], "duration": 23.128}
```

### Shot 4: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "softLand", "ground": "soft", "play": [[0, "touch-2.2"], [18.358, "touch+2.5"]], "views": [{"t": 0, "mode": "side", "d": 1}], "words": [{"t": [3.044, 4.844], "text": "Nose high", "xy": [960, 130], "kind": "big", "fs": 84}, {"t": [5.269, 11.069], "text": "The main wheels touch", "xy": [960, 130], "kind": "big hot", "fs": 80}, {"t": [10.969, 18.358], "text": "The wings still carry the weight", "xy": [960, 130], "kind": "big", "fs": 72}], "duration": 18.708}
```

### Shot 5: CUES, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "softLand", "ground": "soft", "play": [[0, "touch-.5"], [22.778, "touch+4"]], "views": [{"t": 0, "mode": "chase", "d": 1.2}], "words": [{"t": [3.126, 7.151], "text": "Not right?", "xy": [960, 130], "kind": "big", "fs": 84}, {"t": [10.876, 22.778], "text": "Full power, and fly again", "xy": [960, 130], "kind": "big hot", "fs": 80}], "duration": 23.128}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "softLand", "ground": "soft", "play": [[0, "flare"], [21.882, "touch-.5"]], "views": [{"t": 0, "mode": "quarter", "d": 1.15, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 5.547, "text": "Take it off early"}, {"t": 7.097, "text": "Keep a little power"}], "pick": {"t": 12.477, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [9.893, 12.277], "fs": 32, "a": 9.893, "b": 12.277, "text": "Your turn"}], "duration": 22.232}
```

