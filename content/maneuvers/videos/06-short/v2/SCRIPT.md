# mn-6-v2: The short takeoff

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-6-v2
- Module 6, video 2 of 5: Step by step
- Title: The short takeoff
- Target length: 2:00
- Made: 1:56.500 (116.5 s), 271 words of narration as spoken (262 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.9 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- You stand at the very beginning. Flaps 10 degrees. Now hold the brakes, and give full power. The airplane shakes, but it does not move. You look at the engine instruments: does it give everything? Only then you let it go.  
  _Source: Cessna 172S Information Manual, section 4, Normal Procedures (short field, soft field, crosswind, speeds); Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area IV, Task E, Short-Field Takeoff and Maximum Performance Climb_
- Brakes off! The Cessna jumps forward. Let it roll on all three wheels, and pull very little. If you lift the nose too early, the wing only makes drag, and the roll gets longer.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs; Cessna 172S Information Manual, section 4, Normal Procedures (short field, soft field, crosswind, speeds)_
- At 51 knots, you pull. The wheels leave the ground. And now, hold 56 knots. The nose stands high, and it feels slow. That is right. Do not push, and do not pull more. Just hold these 56 knots.  
  _Source: Cessna 172S Information Manual, section 4, Normal Procedures (short field, soft field, crosswind, speeds); Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs_
- The trees go by, under you. Now you lower the nose a little, and get faster, to 74 knots. This is the speed for the fastest climb. Then the flaps come in, slowly. Not before the trees. Without flaps, the airplane would sink for a moment.  
  _Source: Cessna 172S Information Manual, section 4, Normal Procedures (short field, soft field, crosswind, speeds); Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs_
- So here is the whole takeoff again. Very beginning. Brakes and full power. Let go. 51 knots, pull. 56 knots, until the trees are behind you. Then 74 knots, and flaps in. The examiner lets you be 10 knots too fast, or 5 too slow.  
  _Source: Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area IV, Task E, Short-Field Takeoff and Maximum Performance Climb; Cessna 172S Information Manual, section 4, Normal Procedures (short field, soft field, crosswind, speeds)_
- You are in the air, at 56 knots, and the trees are still in front of you. Do you bring the flaps in now? Or do you wait?
- You wait, until the trees are behind you. Without the flaps, the airplane would sink a little, and right now, you need every foot. Next: why exactly 56 knots?  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 6, Takeoffs and Departure Climbs; Cessna 172S Information Manual, section 4, Normal Procedures (short field, soft field, crosswind, speeds)_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 17.20 s | 3D: the Cessna stands with full power | "You stand at the very beginning. Flaps 10 degrees. Now hold the brakes, and give full power. The airplane shakes, but it does not move. You look at the engine instruments: does it give everything? Only then you let it go." |
| 2 | TEACH | 16.70 s | 14.72 s | 3D from behind: the takeoff roll | "Brakes off! The Cessna jumps forward. Let it roll on all three wheels, and pull very little. If you lift the nose too early, the wing only makes drag, and the roll gets longer." |
| 3 | RULE | 30.92 s | 18.22 s | 3D from the side: lift off and the steep climb | "At 51 knots, you pull. The wheels leave the ground. And now, hold 56 knots. The nose stands high, and it feels slow. That is right. Do not push, and do not pull more. Just hold these 56 knots." |
| 4 | TEACH | 48.64 s | 20.12 s | 3D: over the trees, then the nose goes down a little | "The trees go by, under you. Now you lower the nose a little, and get faster, to 74 knots. This is the speed for the fastest climb. Then the flaps come in, slowly. Not before the trees. Without flaps, the airplane would sink for a moment." |
| 5 | LIST | 68.26 s | 22.54 s | 3D from the side of the runway: the whole takeoff; the steps | "So here is the whole takeoff again. Very beginning. Brakes and full power. Let go. 51 knots, pull. 56 knots, until the trees are behind you. Then 74 knots, and flaps in. The examiner lets you be 10 knots too fast, or 5 too slow." |
| 6 | LIST | 90.30 s | 24.45 s | A question about the flight; the choices: Flaps in now; Wait until the trees are behind me. The answer: Wait until the trees are behind me | "You are in the air, at 56 knots, and the trees are still in front of you. Do you bring the flaps in now? Or do you wait?" "You wait, until the trees are behind you. Without the flaps, the airplane would sink a little, and right now, you need every foot. Next: why exactly 56 knots?" |
| 7 | END | 114.25 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "shortOff", "ground": "short", "play": [[0, "power-1"], [6.229, "power"], [17.2, "go-.2"]], "views": [{"t": 0, "mode": "quarter", "d": 1.1}], "words": [{"t": [5.229, 11.254], "text": "Brakes on, full power", "xy": [960, 130], "kind": "big", "fs": 84}, {"t": [13.204, 17.2], "text": "Does the engine give everything?", "xy": [960, 130], "kind": "big hot", "fs": 68}], "duration": 17.55}
```

### Shot 2: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "shortOff", "ground": "short", "play": [[0, "go-.3"], [14.72, "rotate-3"]], "views": [{"t": 0, "mode": "chase", "d": 1.3, "sx": 0.1}], "cards": [{"type": "hud", "box": [1400, 180, 440], "t": 0.05, "fs": 80, "cols": 1, "items": ["ias"], "hot": []}], "words": [{"t": [0.7, 3.621], "text": "Brakes off!", "xy": [640, 130], "kind": "big hot", "fs": 84}, {"t": [7.796, 14.72], "text": "Not too early", "xy": [640, 130], "kind": "big", "fs": 84}], "duration": 15.07}
```

### Shot 3: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "shortOff", "ground": "short", "play": [[0, "rotate-1.2"], [5.054, "off+1.5"], [18.22, "off+7"]], "views": [{"t": 0, "mode": "side", "d": 1.45, "sx": 0.13}], "cards": [{"type": "hud", "box": [1390, 180, 450], "t": 0.05, "fs": 70, "cols": 1, "items": ["ias", "agl"], "hot": [{"t": [6.254, null], "k": "ias"}]}], "words": [{"t": [0.779, 5.054], "text": "51 knots: lift off", "xy": [640, 130], "kind": "big", "fs": 76}, {"t": [6.154, 18.22], "text": "Hold 56 knots", "xy": [640, 130], "kind": "big hot", "fs": 84}], "duration": 18.57}
```

### Shot 4: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "shortOff", "ground": "short", "play": [[0, "fifty-2.5"], [3.023, "vy"], [20.12, "end"]], "views": [{"t": 0, "mode": "free", "p": [-150, 470, 26], "look": [0, 640, 24], "fov": 56}, {"t": 2.973, "mode": "quarter", "d": 1.4, "sx": 0.12}], "size": 1, "cards": [{"type": "hud", "box": [1390, 180, 450], "t": 3.023, "fs": 64, "cols": 1, "items": ["ias", "agl"], "hot": []}], "words": [{"t": [0.7, 3.023], "text": "Over the trees", "xy": [960, 130], "kind": "big", "fs": 84}, {"t": [6.198, 11.473], "text": "74 knots", "xy": [640, 130], "kind": "big hot", "fs": 92}, {"t": [11.373, 20.12], "text": "Then the flaps", "xy": [640, 130], "kind": "big", "fs": 84}], "duration": 20.47}
```

### Shot 5: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "shortOff", "ground": "short", "play": [[0, "go"], [22.54, "vy+3"]], "views": [{"t": 0, "mode": "free", "p": [-62, 70, 9], "follow": true, "fov": 40, "sx": 0.16}, {"t": 10.146, "mode": "free", "p": [-120, 500, 24], "follow": true, "fov": 34, "sx": 0.16}], "size": 1.2, "ways": [{"t": [0, null], "live": true, "ground": false, "w": 2}], "cards": [{"type": "letters", "box": [1150, 130, 710], "t": 0.05, "fs": 50, "rows": [{"k": "1", "name": "Brakes, full power", "t": 4.546}, {"k": "2", "name": "51 knots: pull", "t": 7.946}, {"k": "3", "name": "56 knots: over the trees", "t": 10.146}, {"k": "4", "name": "74 knots: flaps in", "t": 13.771}]}], "duration": 22.89}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "shortOff", "ground": "short", "play": [[0, "off+1"], [24.45, "fifty+.5"]], "views": [{"t": 0, "mode": "chase", "d": 1.5, "tilt": 4, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 5.954, "text": "Flaps in now"}, {"t": 7.854, "text": "Wait until the trees are behind me"}], "pick": {"t": 11.45, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [9.2, 11.25], "fs": 32, "a": 9.2, "b": 11.25, "text": "Your turn"}], "duration": 24.8}
```

