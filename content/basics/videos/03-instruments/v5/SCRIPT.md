# ab-3-v5: Instrument mistakes, and the recap

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: ab-3-v5
- Module 3, video 5 of 5: Mistakes and recap
- Title: Instrument mistakes, and the recap
- Target length: 2:00
- Made: 2:01.333 (121.333 s), 256 words of narration as spoken (255 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.9 dBTP

## VERIFY

- VERIFY: That this airplane has an alternate static source valve in the cabin is from the Cessna 172S POH as Section 2 cites it (p. 7-41); the POH was not re-opened for this video.
- VERIFY: That this airplane's attitude and heading indicators are vacuum driven is from the Cessna 172S POH as Section 2 cites it (pp. 7-43, 7-45). That its turn coordinator is electric is from the model's own dial (it reads D.C. ELEC.) and the usual layout in PHAK p. 8-16; Section 2 gives no POH page for it. The POH was not re-opened for this video.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Here are the instrument mistakes to avoid.
- One: leaving the pitot cover on, or missing a blocked pitot tube. The airspeed indicator is the only instrument that uses it, and it will read wrong.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 8, p. 8-2; PHAK, FAA-H-8083-25C (2023), ch. 8, p. 8-10_
- Two: a blocked static port. The altimeter freezes, the vertical speed indicator sits at zero, and the airspeed reads wrong. This airplane has an alternate static source in the cabin for that.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 8, p. 8-11; Cessna 172S Information Manual (POH), Rev. 5, as Section 2 cites it (VERIFY: not re-opened for this video)_
- Three: not setting the altimeter. Fly from high pressure to low without resetting it, and you're lower than it shows. High to low, look out below.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 8, p. 8-4_
- Four: forgetting the heading indicator. It drifts, so check it against the compass about every fifteen minutes.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 8, p. 8-22_
- Five: trusting the gyros when suction is low. They may not be reliable, so cross-check them against the other instruments.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 8, p. 8-16_
- Six: the lights. From sunset to sunrise, the position lights must be on. And if the airplane has anticollision lights, they must be on any time it is operating, day or night, unless the pilot in command turns them off for safety.  
  _Source: 14 CFR 91.209, Aircraft lights (eCFR, read Dec 16 2026)_
- The recap. The pitot tube and static port feed the airspeed indicator, the altimeter and the vertical speed indicator. Check both openings every flight.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 8, p. 8-1; PHAK, FAA-H-8083-25C (2023), ch. 8, p. 8-10_
- The vacuum pump spins the attitude and heading indicators. The turn coordinator is electric.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 8, p. 8-16; Cessna 172S Information Manual (POH), Rev. 5, as Section 2 cites it (VERIFY: not re-opened for this video)_
- The compass is just magnets on a float, and only reads right in straight, level, steady flight.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 8, p. 8-22; PHAK, FAA-H-8083-25C (2023), ch. 8, p. 8-23_
- And the position lights go on from sunset to sunrise.  
  _Source: 14 CFR 91.209, Aircraft lights (eCFR, read Dec 16 2026)_
- And that's airplane basics: the airframe, the engine and its systems, and the instruments you'll use on every flight.

## Shot list

All shots are 3D renders of the site's own Cessna model (models/c172s.glb), in the Section 3 airport or in the air, or boards drawn by the site's demo mode; all recorded frame by frame (no AI footage; saz, Dec 15 2026). No scenario data is used. Numbers on boards and labels are the ones the voice says; placards and dial markings printed on the model are part of the airplane.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 31.50 s | 3D on the ramp: the pitot tube lit, then the static port lit | "Here are the instrument mistakes to avoid." "One: leaving the pitot cover on, or missing a blocked pitot tube. The airspeed indicator is the only instrument that uses it, and it will read wrong." "Two: a blocked static port. The altimeter freezes, the vertical speed indicator sits at zero, and the airspeed reads wrong. This airplane has an alternate static source in the cabin for that." |
| 2 | TEACH | 31.00 s | 29.26 s | 3D from the seat: the altimeter, then the heading indicator and compass, then the suction gauge, each ringed | "Three: not setting the altimeter. Fly from high pressure to low without resetting it, and you're lower than it shows. High to low, look out below." "Four: forgetting the heading indicator. It drifts, so check it against the compass about every fifteen minutes." "Five: trusting the gyros when suction is low. They may not be reliable, so cross-check them against the other instruments." |
| 3 | TEACH | 59.76 s | 19.36 s | 3D on the ramp: the Cessna with the position lights ringed, then from behind, the beacon and strobes ringed | "Six: the lights. From sunset to sunrise, the position lights must be on. And if the airplane has anticollision lights, they must be on any time it is operating, day or night, unless the pilot in command turns them off for safety." |
| 4 | TEACH | 78.62 s | 40.96 s | Board: the recap cards | "The recap. The pitot tube and static port feed the airspeed indicator, the altimeter and the vertical speed indicator. Check both openings every flight." "The vacuum pump spins the attitude and heading indicators. The turn coordinator is electric." "The compass is just magnets on a float, and only reads right in straight, level, steady flight." "And the position lights go on from sunset to sunrise." "And that's airplane basics: the airframe, the engine and its systems, and the instruments you'll use on every flight." |
| 5 | END | 119.08 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `plane3d`

```json
{"load": {"seats": {"pilot": 0, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "grade": "saturate(1.05) sepia(.05)", "farNear": 0.5, "cam": [{"t": 0, "pos": [4.4, 1.5, 1.2], "at": [1.8, 1.7, -2.4], "fov": 46}, {"t": 4.23, "pos": [2.85, 1.6, -1.85], "at": [2.25, 1.99, -2.45], "fov": 34}, {"t": 15.1, "pos": [2.85, 1.6, -1.85], "at": [2.25, 1.99, -2.45], "fov": 30}, {"t": 16.2, "pos": [1.25, 1.2, -1.25], "at": [0.56, 1.15, -1.7], "fov": 26}, {"t": 31.5, "pos": [1.25, 1.2, -1.25], "at": [0.56, 1.15, -1.7], "fov": 30}], "parts": [{"t": [4.23, 15.6], "names": ["Pitot_Tube"]}, {"t": [16.2, 31.5], "names": ["Static_Port"]}], "labels": [{"t": [4.23, 15.6], "text": "Pitot tube", "at": [2.25, 1.99, -2.45], "dx": 0, "dy": 70}, {"t": [16.2, 31.5], "text": "Static port", "at": [0.56, 1.15, -1.7], "dx": 0, "dy": -70}], "duration": 31.85, "scale": 0.75}
```

### Shot 2: TEACH, demo `plane3d`

```json
{"load": {"seats": {"pilot": 0, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [0.21, 1.47, -2.33], "at": [0.21, 1.4, -1.87], "fov": 18}, {"t": 11.11, "pos": [0.21, 1.47, -2.33], "at": [0.21, 1.4, -1.87], "fov": 17}, {"t": 12.11, "pos": [0.27, 1.72, -2.75], "at": [0.2, 1.56, -1.6], "fov": 52}, {"t": 19.08, "pos": [0.27, 1.72, -2.75], "at": [0.2, 1.56, -1.6], "fov": 50}, {"t": 20.08, "pos": [0.47, 1.455, -2.2600000000000002], "at": [0.49, 1.235, -1.86], "fov": 17}, {"t": 25.8, "pos": [0.47, 1.455, -2.2600000000000002], "at": [0.49, 1.235, -1.86], "fov": 17}, {"t": 26.7, "pos": [0.32, 1.6, -2.55], "at": [0.32, 1.36, -1.87], "fov": 30}, {"t": 29.26, "pos": [0.32, 1.6, -2.6], "at": [0.32, 1.36, -1.87], "fov": 30}], "rig": [{"k": "master", "t": [0, 0.01], "to": 1}, {"k": "heading", "t": [0, 0.01], "to": 330}], "parts": [{"t": [1.0, 11.41], "names": ["Altimeter"], "ring": true, "pad": 1.25}, {"t": [12.11, 19.38], "names": ["Heading_Indicator"], "ring": true, "pad": 1.25}, {"t": [16.81, 19.38], "names": ["Magnetic_Compass"], "ring": true, "pad": 1.5}, {"t": [20.08, 26.3], "names": ["Vacuum_Ammeter_Gauge"], "ring": true, "pad": 1.25}, {"t": [26.7, 29.26], "names": ["Airspeed_Indicator", "Attitude_Indicator", "Altimeter", "Turn_Coordinator", "Heading_Indicator", "Vertical_Speed_Indicator"], "ring": true, "pad": 1.25}], "duration": 29.61, "scale": 0.75}
```

### Shot 3: TEACH, demo `plane3d`

```json
{"load": {"seats": {"pilot": 0, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "grade": "saturate(1.05) sepia(.05)", "cam": [{"t": 0, "pos": [8.6, 3.2, 3.6], "at": [0, 1.4, -3.0], "fov": 44}, {"t": 7.46, "pos": [8.2, 3.2, 3.0], "at": [0, 1.4, -3.0], "fov": 44}, {"t": 8.86, "pos": [3.2, 5.6, -15.5], "at": [0, 1.7, -3.6], "fov": 38}, {"t": 19.36, "pos": [3.2, 5.6, -15.5], "at": [0, 1.7, -3.6], "fov": 34}], "rig": [{"k": "master", "t": [0, 0.01], "to": 1}, {"k": "nav_lights", "t": [5.38, 5.48], "to": 1}, {"k": "beacon", "t": [10.58, 10.68], "to": 1}, {"k": "strobe", "t": [10.58, 10.68], "to": 1}], "parts": [{"t": [5.48, 7.76], "names": ["Nav_Light_L"], "ring": true, "pad": 10}, {"t": [5.48, 7.76], "names": ["Nav_Light_R"], "ring": true, "pad": 10}, {"t": [5.48, 7.76], "names": ["Tail_Position_Light"], "ring": true, "pad": 10}, {"t": [8.66, 19.36], "names": ["Beacon_Light"], "ring": true, "pad": 8}, {"t": [8.66, 19.36], "names": ["Strobe_Light_L"], "ring": true, "pad": 16}, {"t": [8.66, 19.36], "names": ["Strobe_Light_R"], "ring": true, "pad": 16}], "duration": 19.71, "scale": 0.75}
```

### Shot 4: TEACH, demo `board`

```json
{"kicker": "Module 3 recap", "title": "Instruments and lights", "layout": "grid", "cols": 2, "items": [{"t": 0.7, "head": "Pitot-static", "body": "Airspeed, altimeter, vertical speed"}, {"t": 10.52, "head": "Every flight", "body": "Pitot cover off; pitot and static openings clear", "tone": "amber"}, {"t": 13.19, "head": "Gyros", "body": "Vacuum: attitude and heading. Electric: turn coordinator"}, {"t": 20.88, "head": "Compass", "body": "Magnets on a float; true only straight, level and steady"}, {"t": 28.09, "head": "Lights", "body": "Position lights on from sunset to sunrise"}], "train": "For training. Your own airplane’s POH is the one that counts.", "duration": 41.31}
```

