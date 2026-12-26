# mn-9-v5: Without the small horizon

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: mn-9-v5
- Module 9, video 5 of 5: Your turn
- Title: Without the small horizon
- Target length: 2:00
- Made: 1:55.567 (115.567 s), 250 words of narration as spoken (250 as captioned, numbers as numerals), mix -16.1 LUFS, true peak -2.0 dBTP

## VERIFY

- VERIFY: The flights are computed with this site's own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.
- VERIFY: Written from FAA sources read in December 2026. A flight instructor should check these scripts.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- The attitude indicator is broken. It shows something, but it is wrong. You put a piece of paper over it, so that your eyes do not believe it. Can you still save the airplane? Yes. The other instruments know enough.  
  _Source: Instrument Flying Handbook, FAA-H-8083-15B, chapter 7, Airplane Basic Flight Maneuvers (by the instruments; unusual attitudes)_
- First the wings. Which instrument sees a turn? The turn coordinator. If its small airplane leans, you turn. So roll, until its wings are level. Now you do not turn anymore, and your real wings are level, too.  
  _Source: Instrument Flying Handbook, FAA-H-8083-15B, chapter 7, Airplane Basic Flight Maneuvers (by the instruments; unusual attitudes)_
- Then the nose. You go down, and you pull softly. When is the nose level? Watch the altimeter and the airspeed. They run, they get slower, and they stop. In exactly this moment, your nose goes through level. Then hold it there.  
  _Source: Instrument Flying Handbook, FAA-H-8083-15B, chapter 7, Airplane Basic Flight Maneuvers (by the instruments; unusual attitudes)_
- And one trap is still there: you pull too long. The speed falls, the altimeter climbs, and suddenly you have the other one, with the nose high. So when the needles stop, stop pulling. Small, and then look.  
  _Source: Instrument Flying Handbook, FAA-H-8083-15B, chapter 7, Airplane Basic Flight Maneuvers (by the instruments; unusual attitudes)_
- On the flight test, you do this with a special pair of glasses, so that you only see the instruments. The examiner brings you into one of the two, and you bring the airplane back. You have learned both. Look, then act.  
  _Source: Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), Area VIII, Task E, Recovery from Unusual Flight Attitudes_
- The small horizon is broken. You pull out of a dive. How do you know that the nose is level again? You feel it? Or do the altimeter and the airspeed stop?
- They stop, and that is the moment. Now press Study. There, you save the airplane yourself, two times.  
  _Source: Instrument Flying Handbook, FAA-H-8083-15B, chapter 7, Airplane Basic Flight Maneuvers (by the instruments; unusual attitudes)_

## Shot list

The pictures are drawn frame by frame from the site's own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises (no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 18.52 s | The panel; the attitude indicator is covered | "The attitude indicator is broken. It shows something, but it is wrong. You put a piece of paper over it, so that your eyes do not believe it. Can you still save the airplane? Yes. The other instruments know enough." |
| 2 | TEACH | 18.02 s | 18.68 s | The panel; a ring around the turn coordinator while the wings come level | "First the wings. Which instrument sees a turn? The turn coordinator. If its small airplane leans, you turn. So roll, until its wings are level. Now you do not turn anymore, and your real wings are level, too." |
| 3 | RULE | 36.20 s | 19.64 s | The panel; rings around altimeter and airspeed: they stop and turn back | "Then the nose. You go down, and you pull softly. When is the nose level? Watch the altimeter and the airspeed. They run, they get slower, and they stop. In exactly this moment, your nose goes through level. Then hold it there." |
| 4 | CUES | 55.34 s | 17.58 s | 3D: the nose goes up too far | "And one trap is still there: you pull too long. The speed falls, the altimeter climbs, and suddenly you have the other one, with the nose high. So when the needles stop, stop pulling. Small, and then look." |
| 5 | LIST | 72.42 s | 17.88 s | Clear sky: the Cessna flies level again | "On the flight test, you do this with a special pair of glasses, so that you only see the instruments. The examiner brings you into one of the two, and you bring the airplane back. You have learned both. Look, then act." |
| 6 | LIST | 89.80 s | 24.02 s | A question about the flight; the choices: I feel it; Altimeter and airspeed stop. The answer: Altimeter and airspeed stop | "The small horizon is broken. You pull out of a dive. How do you know that the nose is level again? You feel it? Or do the altimeter and the airspeed stop?" "They stop, and that is the moment. Now press Study. There, you save the airplane yourself, two times." |
| 7 | END | 113.31 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "noseLow", "ground": "practice", "play": [[0, 3.5], [18.52, "see"]], "views": [{"t": 0, "mode": "chase", "d": 1.3, "sx": 0.2}], "fog": 1, "cards": [{"type": "panel", "box": [1010, 190, 850], "t": 0.05, "fs": 32, "mark": [], "only": [], "fail": [{"t": [4.193, null], "k": ["ai"]}]}], "words": [{"t": [15.118, 18.52], "text": "The others know enough", "xy": [500, 130], "kind": "big hot", "fs": 52}], "duration": 18.87}
```

### Shot 2: TEACH, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "noseLow", "ground": "practice", "play": [[0, "see"], [10.289, "wings"], [18.68, "wings+2.8"]], "views": [{"t": 0, "mode": "chase", "d": 1.3, "sx": 0.2}], "fog": 1, "cards": [{"type": "panel", "box": [1010, 190, 850], "t": 0.05, "fs": 32, "mark": [{"t": [5.314, null], "k": ["tc"]}], "only": [], "fail": [{"t": [0.05, null], "k": ["ai"]}]}], "words": [{"t": [10.189, 18.68], "text": "Wings level", "xy": [500, 130], "kind": "big", "fs": 72}], "duration": 19.03}
```

### Shot 3: RULE, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "noseLow", "ground": "practice", "play": [[0, "nose"], [13.368, "nose+3"], [19.64, "back"]], "views": [{"t": 0, "mode": "side", "d": 1.4, "sx": 0.2}], "fog": 1, "cards": [{"type": "panel", "box": [1010, 190, 850], "t": 0.05, "fs": 32, "mark": [{"t": [7.018, 10.043], "k": ["alt"]}, {"t": [10.043, 13.368], "k": ["asi"]}, {"t": [13.368, null], "k": ["alt"]}], "only": [], "fail": [{"t": [0.05, null], "k": ["ai"]}]}], "words": [{"t": [12.043, 19.64], "text": "They stop: nose is level", "xy": [500, 130], "kind": "big hot", "fs": 50}], "duration": 19.99}
```

### Shot 4: CUES, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "noseHigh", "ground": "practice", "play": [[0, 3], [17.58, "see-.4"]], "views": [{"t": 0, "mode": "side", "d": 1.4, "sx": 0.15}], "fog": 1, "cards": [{"type": "hud", "box": [1370, 200, 470], "t": 0.05, "fs": 60, "cols": 1, "items": ["pitch", "ias", "alt"], "hot": []}], "words": [{"t": [11.454, 17.58], "text": "The needles stop: stop pulling", "xy": [640, 130], "kind": "big hot", "fs": 56}], "duration": 17.93}
```

### Shot 5: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "noseLow", "ground": "practice", "play": [[0, "back+1"], [17.88, "end"]], "views": [{"t": 0, "mode": "quarter", "d": 1.25}], "fog": 0, "words": [{"t": [8.279, 13.404], "text": "You bring it back", "xy": [960, 130], "kind": "big", "fs": 80}, {"t": [15.004, 17.88], "text": "Look, then act", "xy": [960, 130], "kind": "big hot", "fs": 92}], "duration": 18.23}
```

### Shot 6: LIST, demo `rxf`

```json
{"world": "fly", "cam": {}, "flight": "noseLow", "ground": "practice", "play": [[0, "nose-1"], [24.015, "back+2"]], "views": [{"t": 0, "mode": "side", "d": 1.4, "sx": 0.2}], "fog": 1, "cards": [{"type": "opts", "box": [1010, 170, 830], "t": 0.05, "fs": 44, "opts": [{"t": 8.419, "text": "I feel it"}, {"t": 9.669, "text": "Altimeter and airspeed stop"}], "pick": {"t": 15.675, "i": 1}}, {"type": "turn", "box": [1050, 830, 640], "t": [13.02, 15.475], "fs": 32, "a": 13.02, "b": 15.475, "text": "Your turn"}], "duration": 24.365}
```

