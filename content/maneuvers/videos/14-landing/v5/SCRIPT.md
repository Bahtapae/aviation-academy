# mn-14-v5: Touch down, and stay awake

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-14-v5
- Module 14, video 5 of 5: Step by step
- Title: Touch down, and stay awake
- Target length: 2:00
- Made: 1:57.533 (117.533 s), 254 words of narration as spoken (253 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- You fly almost level now, a few feet above the runway. The power is out, so you get slower, and the airplane wants to go down. Do not let it. Pull the wheel, little by little. The nose goes higher, and the airplane stays in the air.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- And then, the wing cannot carry it anymore. It sits down, softly, on the two main wheels. The nose wheel is still in the air. That is what you want. The main wheels are strong. The nose wheel is thin, and it breaks easily.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings; Cessna 172S Information Manual (Revision 5, July 2004), section 4, Normal Procedures_
- Now you are down, but it is not over. You still roll with 45 knots. Keep it straight with your feet. Let the nose wheel come down, gently. Then brake, softly. Look outside, to the end of the runway.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings; Cessna 172S Information Manual (Revision 5, July 2004), section 4, Normal Procedures_
- Many accidents happen now, after a good landing. The pilot is happy, looks for the flap switch, and the airplane runs into the grass. So touch nothing. The flaps, the lights, the radio, all of this can wait, until you have left the runway, and stand still.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- And leaving the runway means: the whole airplane is behind the yellow lines. Then stop. Now breathe, for the first time in minutes. Read the checklist: flaps up, lights, trim. And then taxi home. That was a landing.  
  _Source: Aeronautical Information Manual 2-3-5, Holding Position Markings; Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_
- You have just touched down. When do you put the flaps up? Now, while you roll? Or later, behind the yellow lines?
- Later. Now you look outside, and you steer. Next: what you do when the airplane jumps.  
  _Source: Airplane Flying Handbook, FAA-H-8083-3C, chapter 9, Approaches and Landings_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 19.88 s | 3D from the side: just above the runway, the nose comes up slowly | "You fly almost level now, a few feet above the runway. The power is out, so you get slower, and the airplane wants to go down. Do not let it. Pull the wheel, little by little. The nose goes higher, and the airplane stays in the air." |
| 2 | RULE | 19.38 s | 19.86 s | 3D from the side, close: the main wheels touch, the nose wheel is in the air | "And then, the wing cannot carry it anymore. It sits down, softly, on the two main wheels. The nose wheel is still in the air. That is what you want. The main wheels are strong. The nose wheel is thin, and it breaks easily." |
| 3 | LIST | 38.74 s | 18.64 s | 3D from behind: the landing roll | "Now you are down, but it is not over. You still roll with 45 knots. Keep it straight with your feet. Let the nose wheel come down, gently. Then brake, softly. Look outside, to the end of the runway." |
| 4 | WARN | 56.88 s | 21.92 s | 3D from the seat: the runway while the airplane rolls | "Many accidents happen now, after a good landing. The pilot is happy, looks for the flap switch, and the airplane runs into the grass. So touch nothing. The flaps, the lights, the radio, all of this can wait, until you have left the runway, and stand still." |
| 5 | LIST | 78.30 s | 19.22 s | 3D: the airplane stands on the taxiway, on the safe side of the hold line | "And leaving the runway means: the whole airplane is behind the yellow lines. Then stop. Now breathe, for the first time in minutes. Read the checklist: flaps up, lights, trim. And then taxi home. That was a landing." |
| 6 | LIST | 97.02 s | 18.75 s | A question about the flight; the choices: Now, while I roll; Later, behind the lines. The answer: Later, behind the lines | "You have just touched down. When do you put the flaps up? Now, while you roll? Or later, behind the yellow lines?" "Later. Now you look outside, and you steer. Next: what you do when the airplane jumps." |
| 7 | END | 115.28 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalLand", "ground": "port", "play": [[0, "touch-4.6"], [19.88, "touch-.4"]], "views": [{"t": 0, "mode": "side", "d": 0.95, "sx": 0.1}], "cards": [{"type": "hud", "box": [1360, 180, 480], "t": 0.05, "fs": 70, "cols": 1, "items": ["ias", "agl"], "hot": []}], "words": [{"t": [13.104, 19.88], "text": "Pull, little by little", "xy": [680, 130], "kind": "big hot", "fs": 80}], "duration": 20.23}
```

### Shot 2: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalLand", "ground": "port", "play": [[0, "touch-.6"], [19.86, "touch+1.1"]], "views": [{"t": 0, "mode": "side", "d": 0.8, "sx": 0.1}], "words": [{"t": [6.484, 12.959], "text": "Main wheels first", "xy": [680, 130], "kind": "big hot", "fs": 88}, {"t": [15.134, 19.86], "text": "The nose wheel is thin", "xy": [680, 130], "kind": "big", "fs": 76}], "duration": 20.21}
```

### Shot 3: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalLand", "ground": "port", "play": [[0, "touch+.6"], [18.64, "nose+7"]], "views": [{"t": 0, "mode": "chase", "d": 1.15, "tilt": 5, "sx": 0.17}], "cards": [{"type": "letters", "box": [1090, 230, 770], "t": 0.05, "fs": 54, "rows": [{"k": "1", "name": "Straight, with your feet", "t": 7.199}, {"k": "2", "name": "Nose wheel down, gently", "t": 9.299}, {"k": "3", "name": "Brake, softly", "t": 12.574}, {"k": "4", "name": "Eyes outside", "t": 14.749}]}], "duration": 18.99}
```

### Shot 4: WARN, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalLand", "ground": "port", "play": [[0, "nose+2"], [21.92, "nose+13"]], "views": [{"t": 0, "mode": "seat", "sp": -6, "sy": 1}], "words": [{"t": [11.371, 13.446], "text": "Touch nothing", "xy": [960, 130], "kind": "big hot", "fs": 96}, {"t": [17.596, 21.92], "text": "First leave the runway, and stop", "xy": [960, 130], "kind": "big", "fs": 68}], "duration": 22.27}
```

### Shot 5: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "pose": {"x": -62, "y": 12, "up": 0, "hdg": 270, "ias": 0, "gs": 0, "rpm": 900, "thr": 0.06, "gnd": 2, "trk": 270}, "poses": [{"t": 0, "x": -62, "y": 12, "up": 0, "hdg": 270, "ias": 0, "gs": 0, "rpm": 900, "thr": 0.06, "gnd": 2, "trk": 270}], "ground": "port", "views": [{"t": 0, "mode": "free", "p": [-40, -34, 22], "look": [-50, 12, 0], "fov": 54}], "words": [{"t": [3.324, 8.174], "text": "The whole airplane is over the lines", "xy": [960, 130], "kind": "big hot", "fs": 66}, {"t": [11.149, 16.724], "text": "Now the checklist", "xy": [960, 130], "kind": "big", "fs": 84}, {"t": [16.624, 19.22], "text": "That was a landing", "xy": [960, 130], "kind": "big hot", "fs": 88}], "duration": 19.57}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "normalLand", "ground": "port", "play": [[0, "touch"], [18.755, "nose+4"]], "views": [{"t": 0, "mode": "quarter", "d": 1.3, "sx": 0.2}], "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 4.699, "text": "Now, while I roll"}, {"t": 6.374, "text": "Later, behind the lines"}], "pick": {"t": 11.775, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [9.12, 11.575], "fs": 32, "a": 9.12, "b": 11.575, "text": "Your turn"}], "duration": 19.105}
```

