# wx-2-v1: How high, and how far

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: wx-2-v1
- Module 2, video 1 of 5: Why it matters
- Title: How high, and how far
- Target length: 2:00
- Made: 2:01.800 (121.8 s), 272 words of narration as spoken (270 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -2.0 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Two things decide whether you can fly by looking outside: how high the cloud is, and how far you can see. Every METAR gives you both.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3, METAR/SPECI Format, p. 24-7_
- Stratus is the cloud most often behind a low ceiling. Over land it tends to be lowest at night and in the early morning, and to lift or burn off by late morning or early afternoon.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 18.2.1 Low Ceiling and 18.2.2 Mountain Obscuration, p. 18-12_
- Watch what a lower ceiling takes away. The visibility stays at 10 miles. But bring the overcast down, and the hill beside the departure path, 1,440 feet above the field, disappears into the cloud. You can still see for miles, but the room between the cloud and the ground is gone.
- Now lower the visibility instead. The cloud never moves, but the landmarks fade out one at a time, from the farthest in. That is what the report measures: how far you can see and identify things, in statute miles.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 24.4.3.6, Visibility Group (prevailing visibility, statute miles), p. 24-11_
- Near an airport with controlled airspace down to the surface, the federal rule on basic VFR weather minimums sets both limits. No VFR flight beneath a ceiling of less than 1,000 feet, and no takeoff or landing under VFR unless the ground visibility is at least 3 statute miles.  
  _Source: 14 CFR 91.155(c) and (d), Basic VFR weather minimums: ceiling of 1,000 ft and ground visibility of 3 SM within surface areas of controlled airspace (eCFR, current Dec 2026)_
- And fog takes both at once. It is a cloud whose base is on the ground. It forms when the air near the ground cools to its dewpoint, or when moist air drifts over colder ground or water.  
  _Source: Aviation Weather Handbook, FAA-H-8083-28B (2026), 18.1.1, Fog (visibility below 5/8 SM, base at the surface; seldom forms with a spread above 2 °C), p. 18-2; Aviation Weather Handbook, FAA-H-8083-28B (2026), 18.1.1.1.1, Radiation Fog (clear skies, light winds, moist surface layer; clears after sunrise), p. 18-2 and 18-3; Aviation Weather Handbook, FAA-H-8083-28B (2026), 18.1.1.1.2, Advection Fog (moist air over a colder surface; wind above about 15 kt lifts it into low stratus), p. 18-4_
- In this module: the key terms, how to find which limit you have, fog forming on a calm night and fog blowing in off a lake, and the mistakes to avoid.

## Shot list

3D shots are recorded frame by frame from Section 6's own lesson page (weather/?rec=1): its airport, cloud, front, storm, ridge and wing scenes, the site's Cessna, and its report desk and figures, driven by the lessons' own code (no AI footage). All weather shown is simulated from the course's fictional reports. Side views stretch heights so thin layers can be seen. A report group, label or figure entry holding a number appears only when the voice says it; the page's other numbers are hidden while recording.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 26.49 s | 3D from the air: gray morning light over the field and the low ground | "Two things decide whether you can fly by looking outside: how high the cloud is, and how far you can see. Every METAR gives you both." "Stratus is the cloud most often behind a low ceiling. Over land it tends to be lowest at night and in the early morning, and to lift or burn off by late morning or early afternoon." |
| 2 | TEACH | 25.99 s | 24.66 s | 3D: the pilot's view and the side view of Departure Hill; the overcast comes down until the hilltop is in cloud | "Watch what a lower ceiling takes away. The visibility stays at 10 miles. But bring the overcast down, and the hill beside the departure path, 1,440 feet above the field, disappears into the cloud. You can still see for miles, but the room between the cloud and the ground is gone." |
| 3 | TEACH | 50.15 s | 18.26 s | 3D: the same view; the visibility drops and the landmark labels drop out from the farthest in | "Now lower the visibility instead. The cloud never moves, but the landmarks fade out one at a time, from the farthest in. That is what the report measures: how far you can see and identify things, in statute miles." |
| 4 | TEACH | 67.91 s | 24.68 s | Board: 14 CFR 91.155(c) and (d) near an airport with a surface area | "Near an airport with controlled airspace down to the surface, the federal rule on basic VFR weather minimums sets both limits. No VFR flight beneath a ceiling of less than 1,000 feet, and no takeoff or landing under VFR unless the ground visibility is at least 3 statute miles." |
| 5 | SCENE | 92.09 s | 15.80 s | 3D from the air: a fog bank rolls in off the lake toward the field | "And fog takes both at once. It is a cloud whose base is on the ground. It forms when the air near the ground cools to its dewpoint, or when moist air drifts over colder ground or water." |
| 6 | SCENE | 107.39 s | 12.66 s | 3D from the air: the field and Departure Hill under a high overcast | "In this module: the key terms, how to find which limit you have, fog forming on a calm night and fog blowing in off a lake, and the mistakes to avoid." |
| 7 | END | 119.55 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `wx`

```json
{"study": ["ceiling", 5], "dock": false, "cam": [{"t": 0, "yaw": -6, "dolly": 0}, {"t": 26.49, "yaw": 4, "dolly": 320}], "duration": 26.84}
```

### Shot 2: TEACH, demo `wx`

```json
{"study": ["ceiling", 2], "dock": false, "acts": [{"t": 8.38, "slide": "c", "to": 1200, "dur": 5.0}], "num": [[14.64, 24.66, "1,440"]], "cam": [{"t": 0, "yaw": 2}, {"t": 24.66, "yaw": -3}], "duration": 25.01}
```

### Shot 3: TEACH, demo `wx`

```json
{"study": ["ceiling", 3], "dock": false, "acts": [{"t": 4.66, "slide": "v", "to": 5, "dur": 6.0}], "cam": [{"t": 0, "yaw": -8}, {"t": 18.26, "yaw": 8}], "duration": 18.61}
```

### Shot 4: TEACH, demo `board`

```json
{"kicker": "14 CFR 91.155, inside a surface area", "title": "Two limits, both in the rule", "layout": "grid", "cols": 2, "items": [{"t": 13.74, "head": "Ceiling", "body": "No VFR beneath a ceiling of less than", "num": "1,000 ft", "tn": 15.34, "tone": "amber"}, {"t": 18.2, "head": "Ground visibility", "body": "No VFR takeoff or landing unless it is at least", "num": "3 statute miles", "tn": 23.02, "tone": "amber"}], "train": "Simulated weather, for training only", "duration": 25.03}
```

### Shot 5: SCENE, demo `wx`

```json
{"study": ["ceiling", 6], "dock": false, "acts": [{"t": 12.24, "ctl": "go"}], "cam": [{"t": 0, "dolly": 0}, {"t": 15.8, "dolly": 300}], "duration": 16.15}
```

### Shot 6: SCENE, demo `wx`

```json
{"study": ["ceiling", 2], "dock": false, "cam": [{"t": 0, "yaw": -5}, {"t": 12.66, "yaw": 5}], "duration": 13.01}
```

