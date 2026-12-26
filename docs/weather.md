# Section 6: Weather and Weather Reports

Built from `walkaround/src/wx/` into `weather/index.html` by `walkaround/build-wx.mjs`. This file is written by `node walkaround/check-wx.mjs --doc`.

Result of the last run: **1109 checks passed, 0 failed**.

Everything on the page is simulated for training. The airports KXYZ and KXYW, the reporting point XYZ and all their weather are fictional. Formats and rules follow the FAA Aviation Weather Handbook, FAA-H-8083-28B.

## Chapters to lessons

| Handbook chapter | Studied in | Scored questions |
|---|---|---|
| 3 Overview of Aviation Weather Information | 11 The big weather maps and the full briefing; 13 Briefings and data age; 14 The flight briefing | MET-02, TAF-07, ADV-05, INT-01, INT-02, INT-03, INT-05 |
| 11 Air Masses, Fronts, and the Wave Cyclone Model | 4 Fronts, clouds and stability | FUND-03, FUND-06, FUND-07 |
| 12 Vertical Motion and Clouds | 4 Fronts, clouds and stability | FUND-04, FUND-05 |
| 13 Atmospheric Stability | 4 Fronts, clouds and stability | FUND-02, FUND-04, HAZ-03 |
| 16 Mountain Weather | 6 Mountains and turbulence; 14 The flight briefing | HAZ-06, HAZ-08, INT-04 |
| 18 Weather and Obstructions to Visibility | 2 Ceiling, visibility and fog; 6 Mountains and turbulence | FUND-03, CLD-01, CLD-02, CLD-03, CLD-04, CLD-05, CLD-06, CLD-07, MET-08, ADV-02, INT-03 |
| 19 Turbulence | 6 Mountains and turbulence | HAZ-05, HAZ-06, HAZ-08, HAZ-09, ADV-03, INT-04 |
| 20 Icing | 7 Icing | HAZ-02, HAZ-07, MET-06, TAF-05, ADV-01 |
| 22 Thunderstorms | 5 Thunderstorms | HAZ-01, HAZ-03, HAZ-04, HAZ-05, MET-05, TAF-03, ADV-04, ADV-05, ADV-08, INT-02 |
| 24 Observations | 1 The airport report: METAR and SPECI; 2 Ceiling, visibility and fog; 8 Pilot reports, radar and satellite; 14 The flight briefing | FUND-06, CLD-01, CLD-02, CLD-05, CLD-06, MET-01, MET-02, MET-03, MET-04, MET-05, MET-06, MET-07, MET-08, ADV-01, ADV-05, ADV-06, INT-03, INT-04 |
| 25 Analysis | 4 Fronts, clouds and stability; 11 The big weather maps and the full briefing; 12 GFA and surface charts | FUND-06, ADV-07, ADV-09, ADV-10 |
| 26 Advisories | 10 SIGMETs and AIRMETs; 14 The flight briefing | HAZ-04, TAF-04, ADV-02, ADV-03, ADV-04, INT-02, INT-04 |
| 27 Forecasts | 9 TAFs and winds aloft; 11 The big weather maps and the full briefing; 14 The flight briefing | FUND-07, HAZ-08, HAZ-09, TAF-01, TAF-02, TAF-03, TAF-04, TAF-05, TAF-06, TAF-07, ADV-08, INT-02, ADV-09, ADV-11 |
| 28 Aviation Weather Tools | 12 GFA and surface charts; 14 The flight briefing | CLD-06, ADV-07 |

## Study: 14 lessons, 85 steps

| # | Lesson | Chapters | Steps |
|---|---|---|---|
| 1 | The airport report: METAR and SPECI | 24 | 1 see: One moment, seen three ways<br>2 worked: Read it group by group<br>3 guided: Why a special report?<br>4 fresh: A new report, no help |
| 2 | Ceiling, visibility and fog | 18, 24 | 1 worked: Which layer is the ceiling?<br>2 guided: Pick the ceiling<br>3 try: Experiment 1: lower the ceiling, keep the visibility<br>4 try: Experiment 2: lower the visibility, keep the cloud<br>5 fresh: Which one limits you?<br>6 try: Radiation fog: a clear, calm night<br>7 try: Advection fog: wind off the lake<br>8 fresh: Name the limit in the special |
| 3 | High and low pressure, and why the wind blows | 8, 10 | 1 try: Air has weight<br>2 worked: Highs, lows and the lines between them<br>3 try: Three things make the wind<br>4 guided: Find the strongest wind<br>5 guided: Which way does it blow at your airport?<br>6 try: From a high to a low, look out below<br>7 fresh: How high are you really?<br>8 fresh: What will tomorrow bring? |
| 4 | Fronts, clouds and stability | 11, 12, 13, 25 | 1 worked: Follow a parcel of rising air<br>2 try: The same lift in stable air<br>3 guided: Estimate a cumulus base<br>4 worked: A cold front: the map and the side view together<br>5 guided: Find the front in the reports<br>6 worked: A warm front arrives slowly<br>7 fresh: Expect, then confirm |
| 5 | Thunderstorms | 22 | 1 worked: Three stages of one cell<br>2 worked: From the cockpit, then from the side<br>3 worked: The same storm on radar, with the time<br>4 guided: How old is the picture?<br>5 see: A microburst on take-off<br>6 fresh: Pick the plan |
| 6 | Mountains and turbulence | 16, 19, 18 | 1 see: One ridge, three views<br>2 guided: Predict: where will the wind hurt?<br>3 worked: The reports, with every height in MSL<br>4 guided: Which report was made at the ridge?<br>5 fresh: Is the pass open? |
| 7 | Icing | 20 | 1 worked: Four pieces of evidence, one at a time<br>2 try: What ice does to the wing<br>3 guided: Which report matters to your flight?<br>4 fresh: What does “no icing” establish? |
| 8 | Pilot reports, radar and satellite | 24 | 1 worked: Place a pilot report<br>2 guided: Above the ground, or above sea level?<br>3 worked: Radar and satellite at the same moment<br>4 guided: Choose the observation for the question<br>5 fresh: What does this report establish? |
| 9 | TAFs and winds aloft | 27 | 1 worked: The parts of a TAF<br>2 try: Move your arrival along the forecast<br>3 guided: An 8:30 PM arrival<br>4 worked: Winds aloft: time, place, height<br>5 guided: Winds for a 2000Z flight<br>6 fresh: Another airport, another evening |
| 10 | SIGMETs and AIRMETs | 26 | 1 worked: Read an advisory as four facts<br>2 try: Change the time or the route<br>3 guided: Which advisory is about seeing the terrain?<br>4 see: AIRMET, SIGMET, Convective SIGMET<br>5 fresh: Is Zulu relevant to this flight? |
| 11 | The big weather maps and the full briefing | 25, 27, 3 | 1 worked: The whole country on one page<br>2 try: From now to tomorrow<br>3 guided: Pick your time<br>4 worked: A town in five signs<br>5 guided: Read three towns<br>6 worked: The map of trouble<br>7 fresh: Cross the brown area?<br>8 worked: A full briefing, in its order<br>9 fresh: VFR flight not recommended |
| 12 | GFA and surface charts | 28, 25 | 1 worked: Question: where is the front?<br>2 guided: Question: how far does the low cloud reach?<br>3 try: Observed now, forecast later<br>4 see: Question: could storms form today?<br>5 fresh: Question: turbulence over the ridge at 2100Z? |
| 13 | Briefings and data age | 3 | 1 worked: Put everything on one clock<br>2 guided: Which item is out of date?<br>3 try: Ask for an update, and see what changed<br>4 guided: What applies when you land?<br>5 guided: Which briefing do you ask for?<br>6 fresh: What is an old observation worth? |
| 14 | The flight briefing | 3, 16, 24, 26, 27, 28 | 1 see: The plan<br>2 worked: Read the briefing<br>3 guided: What applies when you land?<br>4 guided: Name the concern<br>5 guided: Point to the strongest evidence<br>6 guided: Decide<br>7 try: Same briefing, different departure time |

## Test: 58 scored questions

6 are FAA sample questions (PAR, 8/10/2021) used word for word; the FAA publishes no answer key, so each answer is checked against the handbook section listed. 1 is adapted from FAA sample question PAR Q12, whose figure could not be verified. 51 are original.

| ID | Source | Chapters and sections | ACS | Objective | Task | Correct answer | Study step |
|---|---|---|---|---|---|---|---|
| WX-FUND-01 | FAA sample, PAR Q55 | ch 10: 10.3.3, 10.5 | K3b | Explain why the surface wind differs from the wind aloft | choice | friction between the wind and the surface. | High and low pressure, and why the wind blows, step 3 |
| WX-FUND-02 | FAA sample, PAR Q57 | ch 13: 5.8.3, 13.3.1 | K3a, K3c | Recognize a temperature inversion | choice | an increase in temperature as altitude increases. | Fronts, clouds and stability, step 2 |
| WX-FUND-03 | FAA sample, PAR Q58 | ch 18, 11: 18.1.1.1.3, 11.2.2 | K3a, K3f | Predict the cloud type from the stability of the air | choice | produces stratus type clouds. | Fronts, clouds and stability, step 2 |
| WX-FUND-04 | Original | ch 13, 12: 13.2, 13.3, 12.3 | K3a | Judge stability by comparing a lifted parcel with the air around it | choice | Unstable air: the parcel keeps rising. Cumulus, bumpy air and possible showers, with good visibility outside them | Fronts, clouds and stability, step 1 |
| WX-FUND-05 | Original | ch 12: 12.2 | K3d, K3f | Estimate a cumulus base from temperature and dewpoint | choice | About 5,200 ft above the airport | Fronts, clouds and stability, step 3 |
| WX-FUND-06 | Original | ch 11, 25, 24: 11.3.2, 25.2.3 | K3e, K2b | Find a cold front passage in a series of reports | token | 30030G45KT | Fronts, clouds and stability, step 5 |
| WX-FUND-07 | Original | ch 11, 27: 11.3.1, 27.4.2.10.3 | K3e | Tell a reasonable expectation ahead of a warm front from what still needs confirming | choice | Cloud lowering and thickening through the evening with steady rain, well ahead of the front itself. How low and how soon still needs confirming with later reports and forecasts | Fronts, clouds and stability, step 6 |
| WX-CLD-01 | Original | ch 18, 24: 24.4.3.9, 18.2.1 | K2a, K3f | Select the group that sets the ceiling | token | BKN014 | Ceiling, visibility and fog, step 2 |
| WX-CLD-02 | Original | ch 18, 24: 24.4.3.6 | K2a, K3l | Turn a reported visibility into what can be seen from the runway | pick | Radio mast, 3 mi | Ceiling, visibility and fog, step 4 |
| WX-CLD-03 | Original | ch 18: 18.1.1.1.1 | K3j | Expect radiation fog from an evening report | choice | Radiation fog, forming in the low ground first | Ceiling, visibility and fog, step 6 |
| WX-CLD-04 | Original | ch 18: 18.1.1.1.2 | K3j | Predict what a stronger wind does to advection fog | choice | The fog lifts into a layer of low stratus: better visibility underneath, but still a low ceiling | Ceiling, visibility and fog, step 7 |
| WX-CLD-05 | Original | ch 24, 18: 24.4.3.9, 18.1.1 | K2a | Read vertical visibility as a ceiling | token | VV002 | Ceiling, visibility and fog, step 6 |
| WX-CLD-06 | Original | ch 18, 24, 28: 24.4.3.9, 24.4.3.6, 3.4.2.14, 28.2 | K2a, R2b | Identify the limiting condition and the group that shows it | token | OVC008 | Ceiling, visibility and fog, step 5 |
| WX-CLD-07 | Original | ch 18: 18.2.2, 24.4.3.9 | K3f, R2b | Compare a reported cloud base with nearby high ground | choice | The top of the hill is probably in cloud: the broken layer begins 1,100 ft above the field, below the hilltop | Ceiling, visibility and fog, step 3 |
| WX-HAZ-01 | FAA sample, PAR Q13 | ch 22: 22.3 | K3h | Name what marks the start of the mature stage | choice | the start of precipitation. | Thunderstorms, step 1 |
| WX-HAZ-02 | FAA sample, PAR Q11 | ch 20: 20.3.10 | K3k | Explain why frost is a hazard | choice | Frost spoils the smooth flow of air over the wings, thereby decreasing lifting capability. | Icing, step 2 |
| WX-HAZ-03 | Original | ch 22, 13: 22.2 | K3h | Recognize when all three thunderstorm ingredients are present | choice | Humid, unstable air with a cold front arriving | Thunderstorms, step 1 |
| WX-HAZ-04 | Original | ch 22, 26: 22.8.2, 26.2.4.2 | K3h, R1c | Choose a defensible plan near a line of thunderstorms | choice | Turn away, land at an airport well east of the line and at least 20 miles from the storms, and wait for it to pass | Thunderstorms, step 6 |
| WX-HAZ-05 | Original | ch 22, 19: 22.7.3, 22.7.3.1 | K3h, K3b | Predict the next phase of a microburst encounter after take-off | choice | A downdraft, then a tailwind: airspeed and climb fall away close to the ground | Thunderstorms, step 5 |
| WX-HAZ-06 | Original | ch 16, 19: 16.2.5, 16.2 | K3b, K3g | Locate the worst turbulence in a mountain wave | choice | On the east side, downwind of the ridge, at and below the height of the tops, in the rotor under the wave | Mountains and turbulence, step 2 |
| WX-HAZ-07 | Original | ch 20: 20.2, 20.3, 20.3.5 | K3i, R1c | Find where airframe ice is likely from a report, a profile and a pilot report | choice | Inside the cloud layer, from its base at about 4,950 ft MSL upward | Icing, step 1 |
| WX-HAZ-08 | Original | ch 19, 16, 27: 19.2.5.3, 27.2.1 | K3g, K2e | Select the winds aloft entry for ridge-top height and judge it | cell | XYZ at 6000 ft | Mountains and turbulence, step 2 |
| WX-HAZ-09 | Original | ch 27, 19: 27.4.2.9.4, 19.2.4.1 | K3b | Decode a low-level wind shear group in a TAF | choice | Low-level wind shear: 1,500 ft above the ground the wind is from 220° at 35 knots, while the surface wind is calm | TAFs and winds aloft, step 1 |
| WX-MET-01 | Original | ch 24: 24.4.3.5 | K2a | Read the wind group, with its direction reference | choice | Wind from 350° true at 8 knots | The airport report: METAR and SPECI, step 2 |
| WX-MET-02 | Original | ch 3, 24: 24.4.3.3, 3.2.2 | K2a, R2b | Convert a report time to local time and judge its age | choice | 47 minutes | Briefings and data age, step 1 |
| WX-MET-03 | Original | ch 24: 24.4.2 | K2a | Explain why a special report was issued | token | 2SM | The airport report: METAR and SPECI, step 3 |
| WX-MET-04 | Original | ch 24: 24.4.3.9, 24.4.3.4 | K2a, R2b | Know the limit of an automated sky report | choice | No cloud was detected at or below 12,000 ft. Higher cloud would not be reported | The airport report: METAR and SPECI, step 2 |
| WX-MET-05 | Original | ch 24, 22: 24.4.3.8, 24.4.3.8.2 | K2a | Read the vicinity qualifier | token | VCTS | Thunderstorms, step 2 |
| WX-MET-06 | Original | ch 24, 20: 24.4.3.10, 20.3.10 | K2a, K3k | Read sub-zero temperatures and expect frost | choice | Frost on the wings and tail, which must be removed before flight | Icing, step 2 |
| WX-MET-07 | Original | ch 24: 24.4.3.5 | K2a | Find and read a variable wind direction group | token | 180V250 | The airport report: METAR and SPECI, step 2 |
| WX-MET-08 | Original | ch 24, 18: 24.4.3.6, 24.4.3.9 | K2a, R1 | Read a fresh report with no picture and find what rules out a VFR take-off | token | 2 1/2SM | Ceiling, visibility and fog, step 4 |
| WX-TAF-01 | Original | ch 27: 27.4.2.3, 27.4.2.4 | K2c | Separate the issue time of a TAF from its valid period | token | 1218/1318 | TAFs and winds aloft, step 1 |
| WX-TAF-02 | Original | ch 27: 27.4.2.10.1 | K2c | Find the forecast group in force at an arrival time after the UTC date has changed | group | FM130600 12010KT 3SM -RA BR OVC015 | TAFs and winds aloft, step 3 |
| WX-TAF-03 | Original | ch 27, 22: 27.4.2.10.2 | K2c, R1 | Interpret a TEMPO group that covers the arrival time | choice | Between 2000Z and 2300Z expect thunderstorms with rain at times, each spell under an hour: 3 miles, with broken cumulonimbus at 3,000 ft | TAFs and winds aloft, step 2 |
| WX-TAF-04 | Original | ch 27, 26: 27.4, 18.2.2 | K2c, R2b | Know the area a TAF covers | choice | Nothing: a TAF covers the area within 5 statute miles of the airport. The pass needs other products, such as G-AIRMETs, the GFA and pilot reports | TAFs and winds aloft, step 1 |
| WX-TAF-05 | Original | ch 27, 20: 27.4.2.10.3 | K2c, R1c | Interpret a PROB30 group | choice | A 30 percent chance, between 0200Z and 0600Z on the 13th, of 1 mile in freezing rain and mist under a 600 ft overcast | TAFs and winds aloft, step 1 |
| WX-TAF-06 | Adapted from PAR Q12 | ch 27: 27.2.1 | K2e | Decode a winds and temperatures aloft entry | choice | 270° true at 55 knots. | TAFs and winds aloft, step 4 |
| WX-TAF-07 | Original | ch 27, 3: 27.2.1, 3.2.2 | K2e, R2b | Recognize when a winds aloft forecast no longer applies and what to update | choice | Get the next winds aloft forecast, the one for use from 2100Z. The TAF still covers the flight | TAFs and winds aloft, step 4 |
| WX-ADV-01 | Original | ch 24, 20: 24.5.1.4, 24.5.1.11 | K2a, K3i | Place an icing pilot report by altitude, in MSL and above the field | choice | About 4,550 ft above the field | Pilot reports, radar and satellite, step 2 |
| WX-ADV-02 | Original | ch 26, 18: 26.3.1.3, 18.2.2 | K2g, K2d | Find the advisory that covers terrain hidden by cloud when both airports are VFR | pick | G-AIRMET Sierra | SIGMETs and AIRMETs, step 3 |
| WX-ADV-03 | Original | ch 26, 19: 26.3.1.3, 26.3.3, 26.2.4.1 | K2g, R1c | Decide whether an advisory is relevant by route, altitude and time | choice | Moderate turbulence is forecast on your route, at your altitude, at your time. No SIGMET means only that severe turbulence is not forecast | SIGMETs and AIRMETs, step 1 |
| WX-ADV-04 | Original | ch 26, 22: 26.2.4.2, 26.2.4.2.3 | K2g, K3h | Know what every Convective SIGMET implies | choice | Severe or greater turbulence, severe icing and low-level wind shear | SIGMETs and AIRMETs, step 4 |
| WX-ADV-05 | Original | ch 24, 3, 22: 24.6.1.6, 3.2.2, 22.8.2 | K4, R2a, R2c | Allow for the age of a data-link radar picture | choice | East of where it is drawn: about 3 NM for the 8 minutes on the stamp, and possibly 10 NM or more allowing for the age of the scans | Thunderstorms, step 4 |
| WX-ADV-06 | Original | ch 24: 24.7.2, 24.7.2.1, 24.7.2.2, 24.7.2.3 | K2d | Choose the satellite image that works at night | choice | An infrared satellite image, which senses heat and so works at night | Pilot reports, radar and satellite, step 3 |
| WX-ADV-07 | Original | ch 28, 25: 28.2, 27.4 | K2b, K2d | Choose the product that shows ceiling and visibility between reporting stations | choice | The GFA ceiling and visibility display, checked against the airport reports | GFA and surface charts, step 2 |
| WX-ADV-08 | Original | ch 27, 22: 27.17.1 | K2f | Read a category on the convective outlook | choice | Scattered severe thunderstorms are possible there today: a step above TSTM, which marks general thunderstorms | GFA and surface charts, step 4 |
| WX-INT-01 | FAA sample, PAR Q10 | ch 3: 3.3.1 | K1, S1 | Give a briefer the background a briefing needs | choice | whether the flight is VFR or IFR. | Briefings and data age, step 3 |
| WX-INT-02 | Original | ch 3, 27, 26, 22: 3.3.1.1, 27.4.2.10.2, 26.2.4.2, 22.8.2 | R1b, S3 | Decide which products apply to a flight time and make a go or no-go decision | choice | Wait until the front and its storms have passed: from 0000Z the forecast is 31012KT P6SM SCT060. Confirm with a new report before going | The flight briefing, step 6 |
| WX-INT-03 | Original | ch 3, 18, 24: 3.3.4, 3.3.4.2, 24.4.2, 18.1.1.1.2 | R1a, R2c | Use the newest observation for each place and choose a diversion | choice | Turn back to Cedar Flats, which last reported clear sky and 10 miles, and get updates by radio | Briefings and data age, step 3 |
| WX-INT-04 | Original | ch 16, 19, 26, 24: 19.2.5.3, 16.2.5, 26.3.1.3, 24.5.1 | R1c, S2 | Combine terrain, wind, advisories and a pilot report into a route decision | choice | Do not cross the ridge today: wait for the wind to ease | Mountains and turbulence, step 5 |
| WX-FUND-08 | Original | ch 10: 10.3.1 | K3b | Find the strongest wind from the isobars | pick | at B | High and low pressure, and why the wind blows, step 4 |
| WX-FUND-09 | Original | ch 10: 10.5 | K3b | Describe the wind around a low | choice | Counterclockwise, and into it | High and low pressure, and why the wind blows, step 3 |
| WX-FUND-10 | Original | ch 8: 8.4 | K3a | Work out the altimeter error after flying into lower pressure | choice | About 400 ft lower, at 5,100 ft | High and low pressure, and why the wind blows, step 6 |
| WX-FUND-11 | Original | ch 10: 10.4, 10.5 | K3b | Predict the surface wind between a high and a low | choice | From the east or north-east | High and low pressure, and why the wind blows, step 5 |
| WX-ADV-09 | Original | ch 25, 27: 25.2, 27.10 | K2, K2b | Choose the map for tomorrow’s fronts | choice | The surface prog chart | The big weather maps and the full briefing, step 2 |
| WX-ADV-10 | Original | ch 25: 25.2.3.4 | K2b | Read a station plot | choice | Overcast, wind from the north-east at 15 knots, 41 °F | The big weather maps and the full briefing, step 4 |
| WX-ADV-11 | Original | ch 27: 27.9.1.2 | K2, K3k | Read the freezing level between two lines | choice | 10,000 ft above the sea | The big weather maps and the full briefing, step 6 |
| WX-INT-05 | Original | ch 3: 3.3.1.1 | K1, S1 | Know what a standard briefing starts with | choice | Adverse conditions: anything that could make you cancel or change the flight | The big weather maps and the full briefing, step 8 |

## Explanations

**WX-FUND-01.** The wind at 5,000 feet AGL is southwesterly while the surface wind is southerly. This difference in direction is primarily due to  
Answer: friction between the wind and the surface.  
Friction with the ground slows the wind in the lowest few thousand feet. A slower wind is turned less by Coriolis force, so near the surface the wind backs toward lower pressure: southerly at the ground, south-westerly above the friction layer. The same pattern is in this course’s 10 April example below: 240° at 8 knots in the airport report, 260° at 22 knots at 6,000 ft in the winds aloft forecast.  
Source: FAA-H-8083-28B, 10.3.3 Friction Force and 10.5 Surface Wind

**WX-FUND-02.** When there is a temperature inversion, you would expect to experience  
Answer: an increase in temperature as altitude increases.  
An inversion is a layer in which the temperature increases with altitude. The figure shows one over KXYZ on a summer dawn: the temperature line leans to the right between 2,450 and 4,450 ft MSL.  
Source: FAA-H-8083-28B, 5.8.3 Temperature Inversion and 13.3.1 Absolute Stability

**WX-FUND-03.** When warm, moist, stable air flows upslope, it  
Answer: produces stratus type clouds.  
Air forced up a slope cools as it rises. Moist, stable air reaches its dewpoint and forms a flat layer: upslope fog on the slope, or low stratus. It does not build upward, because lifted stable air is colder than its surroundings.  
Source: FAA-H-8083-28B, 18.1.1.1.3 Upslope Fog and 11.2.2 Air Mass Modification

**WX-FUND-04.** The dashed line follows a parcel of air lifted from the surface at KXYZ. Above 5,450 ft MSL it is warmer than the air around it. What should you expect this afternoon?  
Answer: Unstable air: the parcel keeps rising. Cumulus, bumpy air and possible showers, with good visibility outside them  
At 8,000 ft MSL the parcel is about 9 °C and the air around it 4 °C. Warmer air is lighter, so the parcel keeps rising: unstable air. Expect cumulus, bumps and perhaps showers, with good visibility between them. The report already shows the first cumulus: FEW040.  
Source: FAA-H-8083-28B, 13.2 Using a Parcel as a Tool to Evaluate Stability and 13.3 Stability Types

**WX-FUND-05.** At 1753Z the cumulus bases are at 4,000 ft with 25/15. Later the temperature reaches 28 °C and the dewpoint is still 15 °C. About how high are the bases then?  
Answer: About 5,200 ft above the airport  
Rising air closes the gap between temperature and dewpoint at about 2.5 °C per 1,000 ft. The 1753Z report confirms the rule: 25 minus 15 is 10 °C, which gives 4,000 ft, and it reports FEW040. With 28/15 the spread is 13 °C: about 5,200 ft above the airport.  
Source: FAA-H-8083-28B, 12.2 Vertical Motion Effects on an Unsaturated Air Parcel

**WX-FUND-06.** The 1800Z surface analysis shows a cold front 85 NM west of KXYZ, moving east at 25 knots. Select the group that first shows the wind has shifted behind it.  
Answer: 30030G45KT  
30030G45KT in the 2137Z special: the wind swung from 210° to 300° with gusts to 45 knots. The same report shows the temperature down from 30 to 19 °C and PRESRR, pressure rising rapidly. Moving the 1800Z front east at 25 knots puts it at the field soon after 2120Z.  
Source: FAA-H-8083-28B, 11.3.2 Cold Front and 25.2.3 Surface Analysis Chart

**WX-FUND-07.** A warm front lies 124 NM west of KXYZ at 1800Z, moving east at 12 knots. Which is a reasonable expectation for the field, and what still needs confirming?  
Answer: Cloud lowering and thickening through the evening with steady rain, well ahead of the front itself. How low and how soon still needs confirming with later reports and forecasts  
The 1753Z report already shows the first sign: SCT120 BKN200, high cloud ahead of the front. The forecast lowers it step by step: BKN050 with rain from 0000Z, OVC015 from 0600Z, OVC006 from 1200Z. That pattern is the reasonable expectation with a warm front. The timing is the part to confirm.  
Source: FAA-H-8083-28B, 11.3.1 Warm Front

**WX-CLD-01.** Select the group in this report that sets the ceiling.  
Answer: BKN014  
BKN014: the lowest layer reported broken or overcast. The ceiling is 1,400 ft above the airport. SCT008 below it does not count, and OVC030 above it is not the lowest.  
Source: FAA-H-8083-28B, 24.4.3.9 Sky Condition Group and 18.2.1 Low Ceiling; 14 CFR 1.1 (ceiling)

**WX-CLD-02.** From the runway, which is the farthest landmark this report says you should be able to see?  
Answer: Radio mast, 3 mi  
4SM: the visibility is 4 statute miles. The radio mast at 3 miles is the farthest landmark inside that. The wind turbines at 5 miles are beyond it. The cloud has nothing to do with it: this is distance along the ground.  
Source: FAA-H-8083-28B, 24.4.3.6 Visibility Group

**WX-CLD-03.** This is the 7:53 PM report at KXYZ. You plan to leave at sunrise. What does it lead you to expect by then?  
Answer: Radiation fog, forming in the low ground first  
00000KT, CLR and 11/09: no wind, no cloud to hold the heat in, and a spread of 2 °C. The ground cools all night and chills the air on it to the dewpoint. The report at 1153Z the next morning: 1/4SM FG VV002.  
Source: FAA-H-8083-28B, 18.1.1.1.1 Radiation Fog

**WX-CLD-04.** Fog carried in from the lake has put the field at 1 mile under a 300 ft overcast. The east wind is forecast to rise to 18 knots. What is the most likely result?  
Answer: The fog lifts into a layer of low stratus: better visibility underneath, but still a low ceiling  
Advection fog deepens as the wind rises to about 15 knots. A stronger wind lifts it into a layer of low stratus or stratocumulus. The moisture is still there: expect a low ceiling, not a clear sky.  
Source: FAA-H-8083-28B, 18.1.1.1.2 Advection Fog

**WX-CLD-05.** No cloud layer is reported, yet this report has a ceiling. Select the group that gives it.  
Answer: VV002  
VV002: the sky is hidden by fog and you can see 200 ft straight up into it. Vertical visibility is a ceiling: an indefinite ceiling of 200 ft. With 1/4 mile visibility as well, the field is LIFR.  
Source: FAA-H-8083-28B, 24.4.3.9 Sky Condition Group (vertical visibility)

**WX-CLD-06.** This report makes the field IFR. Select the group that is the reason.  
Answer: OVC008  
OVC008: a ceiling of 500 to below 1,000 ft is IFR. The visibility, 3 miles, would only be marginal VFR. The worse of the two decides, and here it is the ceiling.  
Source: FAA-H-8083-28B, 24.4.3.6 and 24.4.3.9; flight categories as shown on the GFA (28.2)

**WX-CLD-07.** Departure Hill, beside the departure path, rises 1,440 ft above the field. What does this report tell you about it?  
Answer: The top of the hill is probably in cloud: the broken layer begins 1,100 ft above the field, below the hilltop  
BKN011 is 1,100 ft above the airport and the hill reaches 1,440 ft above it: the top 340 ft of the hill is inside the broken layer. A report gives the cloud over the airport. High ground nearby can be hidden while the field still has a usable ceiling.  
Source: FAA-H-8083-28B, 18.2.2 Mountain Obscuration and 24.4.3.9

**WX-HAZ-01.** The mature stage of a thunderstorm begins with  
Answer: the start of precipitation.  
A cell becomes mature when precipitation begins to fall. The falling rain drags air down with it, so the downdraft and the gust front appear at the same moment. The handbook: the cell “transitions to the mature stage when precipitation reaches the surface.”  
Source: FAA-H-8083-28B, 22.3 Thunderstorm Cell Life Cycle

**WX-HAZ-02.** Why is frost considered hazardous to flight?  
Answer: Frost spoils the smooth flow of air over the wings, thereby decreasing lifting capability.  
Frost is thin but rough. It breaks up the smooth airflow over the wing, so the wing makes less lift and more drag and stalls at a higher speed. The handbook: roughness no worse than coarse sandpaper can reduce lift by 30 percent. Remove all frost before flight.  
Source: FAA-H-8083-28B, 20.3.10 Icing Hazards

**WX-HAZ-03.** Which afternoon has all three ingredients a thunderstorm needs?  
Answer: Humid, unstable air with a cold front arriving  
Sufficient water vapour, unstable air and a lifting mechanism: a thunderstorm needs all three. Humid, unstable air supplies the first two and the front supplies the lift. This is the afternoon of 22 June at KXYZ: 31/14 ahead of a cold front.  
Source: FAA-H-8083-28B, 22.2 Necessary Ingredients for Thunderstorm Cell Formation

**WX-HAZ-04.** At 2105Z you are 40 NM east of KXYZ at 4,500 ft, flying west toward it. Which plan is the safe one?  
Answer: Turn away, land at an airport well east of the line and at least 20 miles from the storms, and wait for it to pass  
Convective SIGMET 31C: a line of thunderstorms 40 NM wide moving east at 25 knots, tops above FL400. Stay at least 20 miles from it, out from under the anvil, and let it go by. Cold fronts pass quickly: the 2353Z report behind this one is 10 miles with scattered cloud.  
Source: FAA-H-8083-28B, 22.8.2 Thunderstorm Avoidance Guidance and 26.2.4.2 Convective SIGMET

**WX-HAZ-05.** Just after lift-off toward a rain shaft, your airspeed jumps 15 knots with no change in power. What comes next?  
Answer: A downdraft, then a tailwind: airspeed and climb fall away close to the ground  
A microburst spreads outward where it hits the ground. An airplane flying through meets the outflow as a headwind first, so the airspeed rises; then the downdraft; then the outflow as a tailwind, and airspeed and climb are lost close to the ground. The sudden gain is the warning.  
Source: FAA-H-8083-28B, 22.7.3 Downburst and Microburst and 22.7.3.1 Encounter During Takeoff

**WX-HAZ-06.** With this wind across the ridge, where is the most severe turbulence most likely?  
Answer: On the east side, downwind of the ridge, at and below the height of the tops, in the rotor under the wave  
The pilot at 9,500 ft MSL, 12 NM west of XYZ, met a 1,000 ft-per-minute downdraft east of the ridge and saw lenticular clouds: a mountain wave. Near or below ridge level on the downwind side, under a wave crest, a rotor can form with severe to extreme turbulence.  
Source: FAA-H-8083-28B, 16.2.5 Persistent Horizontal Roll Vortices (Rotors)

**WX-HAZ-07.** You plan a local flight from KXYZ at 1800Z. Where is airframe ice most likely?  
Answer: Inside the cloud layer, from its base at about 4,950 ft MSL upward  
OVC035 puts the cloud base 3,500 ft above the field: 4,950 ft MSL, where it is about -5 °C. Liquid cloud below 0 °C ices an airplane, and the pilot report confirms it: light rime at 6,000 ft MSL, in cloud, at -6 °C. Below the base the air is as cold but clear: no visible moisture, no ice.  
Source: FAA-H-8083-28B, 20.2 Supercooled Water and 20.3 Structural Icing

**WX-HAZ-08.** The ridge tops beside the pass are 5,400 to 5,800 ft MSL. Select the winds aloft entry that tells you the wind at ridge-top height.  
Answer: XYZ at 6000 ft  
2735+04 at 6,000 ft MSL: from 270° true at 35 knots, +4 °C. That is the level nearest the ridge tops, and the wind blows straight across the ridge. With 20 knots or more at ridge level, expect moderate or greater turbulence with strong updrafts and downdrafts, particularly in a light airplane.  
Source: FAA-H-8083-28B, 19.2.5.3 Low-Level Mountain Flying and 27.2.1 FB Wind and Temperature Aloft Forecast

**WX-HAZ-09.** What does WS015/22035KT in this forecast mean?  
Answer: Low-level wind shear: 1,500 ft above the ground the wind is from 220° at 35 knots, while the surface wind is calm  
WS015/22035KT: a wind shear layer from the surface up to 1,500 ft AGL, with the wind at the top of it from 220° at 35 knots. The surface is calm, under fog. On the climb-out the wind changes by 35 knots in 1,500 ft.  
Source: FAA-H-8083-28B, 27.4.2.9.4 Non-Convective Low-Level Wind Shear (LLWS) Group

**WX-MET-01.** What does 35008KT in this report mean?  
Answer: Wind from 350° true at 8 knots  
35008KT: the first three digits are the direction the wind comes from, in degrees from true north. The next two are the speed in knots. On runway 36 this wind is almost straight down the runway.  
Source: FAA-H-8083-28B, 24.4.3.5 Wind Group

**WX-MET-02.** You read this report at 6:40 AM Mountain Daylight Time, which is UTC minus 6 hours. How old is it?  
Answer: 47 minutes  
131153Z: day 13, 1153 UTC. Subtract 6 hours for daylight time: 5:53 AM. At 6:40 AM the report is 47 minutes old. Fog can change a great deal in that time, so look for a newer report before you decide.  
Source: FAA-H-8083-28B, 24.4.3.3 Date and Time of Report and 3.2.2 Product Latency

**WX-MET-03.** Which group in the special report (SPECI) changed enough that the station had to send a special report?  
Answer: 2SM  
2SM: the visibility rose from 1/4 mile to 2 miles, passing 1/2, 1 and 2 miles on the way. A special report is required when the visibility crosses 3, 2, 1, 1/2 or 1/4 mile in either direction: specials report improvement as well as deterioration.  
Source: FAA-H-8083-28B, 24.4.2 SPECI and Table 24-2 (SPECI criteria)

**WX-MET-04.** What does CLR tell you in this report?  
Answer: No cloud was detected at or below 12,000 ft. Higher cloud would not be reported  
AUTO means no person checked the sky. An automated station uses CLR when it detects no layers at or below 12,000 ft. An observer who sees no cloud at all reports SKC. Higher cloud, or cloud away from the sensor, can be there.  
Source: FAA-H-8083-28B, 24.4.3.9 Sky Condition Group and 24.4.3.4 Report Modifier

**WX-MET-05.** Select the group that says a thunderstorm is between 5 and 10 miles from the airport.  
Answer: VCTS  
VCTS: VC means in the vicinity, 5 to 10 statute miles from the airport, and TS is thunderstorm. It is not at the field yet. SCT050CB, the cumulonimbus the observer can see, agrees. Forty-four minutes later the special report reads +TSRA.  
Source: FAA-H-8083-28B, 24.4.3.8.2 Proximity Qualifier

**WX-MET-06.** The airplane was parked outside overnight. What does this 6:53 AM report lead you to expect on it?  
Answer: Frost on the wings and tail, which must be removed before flight  
M06/M07: temperature -6 °C and dewpoint -7 °C, with calm wind under a clear sky. The airplane’s skin has cooled below freezing in nearly saturated air: frost. Even a thin, rough coat spoils the airflow over the wing and must come off before flight.  
Source: FAA-H-8083-28B, 24.4.3.10 Temperature/Dewpoint Group and 20.3.10 Icing Hazards

**WX-MET-07.** Select the group that says the wind direction is swinging from side to side.  
Answer: 180V250  
180V250: the direction is varying between 180° and 250°. The group is added when the direction swings by 60° or more and the speed is over 6 knots. On runway 18 that is anything from straight down the runway to 70° across it, with gusts to 20.  
Source: FAA-H-8083-28B, 24.4.3.5 Wind Group (variable wind direction)

**WX-MET-08.** Aviationary Field has a Class E surface area. Select the group in this report that rules out a VFR take-off.  
Answer: 2 1/2SM  
2 1/2SM: to take off under VFR in a surface area, the ground visibility at the airport must be at least 3 statute miles (14 CFR 91.155(d)). The ceiling, BKN011, is 1,100 ft, above the 1,000 ft in 91.155(c). Visibility is the limit here, not the cloud.  
Source: 14 CFR 91.155(c) and (d); FAA-H-8083-28B, 24.4.3.6 Visibility Group

**WX-TAF-01.** Select the group that gives the period this forecast covers.  
Answer: 1218/1318  
1218/1318: valid from 1800Z on the 12th to 1800Z on the 13th. 121730Z just before it is the time of issue. Use the issue time to judge how fresh the forecast is, and the valid period to see whether it covers your flight.  
Source: FAA-H-8083-28B, 27.4.2.3 Date/Time of Forecast Origin Group and 27.4.2.4 Valid Period

**WX-TAF-02.** You plan to land at KXYZ at 1:00 AM local time (MST, UTC minus 7) on the 13th. Select the forecast group that applies.  
Answer: FM130600 12010KT 3SM -RA BR OVC015  
1:00 AM MST is 0800Z on the 13th. Each FM group replaces everything before it, so FM130600 is in force from 0600Z until FM131200: wind 120° at 10 knots, 3 miles in light rain and mist, overcast at 1,500 ft. Marginal VFR at best, at night.  
Source: FAA-H-8083-28B, 27.4.2.10.1 From (FM) Group

**WX-TAF-03.** You expect to land at KXYZ at 2130Z. How should you read TEMPO 2220/2223 3SM TSRA BKN030CB?  
Answer: Between 2000Z and 2300Z expect thunderstorms with rain at times, each spell under an hour: 3 miles, with broken cumulonimbus at 3,000 ft  
TEMPO 2220/2223: at times between 2000Z and 2300Z on the 22nd, for less than an hour at a time and less than half the period in total. Your 2130Z arrival is inside it, so plan for a thunderstorm at the field. The report at 2137Z that day: +TSRA, 1 1/2 miles.  
Source: FAA-H-8083-28B, 27.4.2.10.2 Temporary (TEMPO) Group

**WX-TAF-04.** The KXYZ forecast is P6SM SCT150 all day. Your route crosses Ridge Pass, 14 NM west. What does this TAF tell you about the pass?  
Answer: Nothing: a TAF covers the area within 5 statute miles of the airport. The pass needs other products, such as G-AIRMETs, the GFA and pilot reports  
A TAF is a forecast for the airport: the area within 5 statute miles of the centre of its runways. On this day G-AIRMET Sierra forecasts the mountains obscured while the TAF, correctly, forecasts good weather at the field. Both can be true.  
Source: FAA-H-8083-28B, 27.4 Terminal Aerodrome Forecast (TAF)

**WX-TAF-05.** What does PROB30 1302/1306 1SM FZRA BR OVC006 tell you?  
Answer: A 30 percent chance, between 0200Z and 0600Z on the 13th, of 1 mile in freezing rain and mist under a 600 ft overcast  
PROB30 1302/1306: a 30 percent probability, from 0200Z to 0600Z on the 13th, of the conditions that follow. FZRA is freezing rain: liquid drops that freeze on contact. The 172S is not approved for flight into known icing, so plan not to be flying there then.  
Source: FAA-H-8083-28B, 27.4.2.10.3 Probability (PROB) Group

**WX-TAF-06.** What wind is forecast for XYZ at 12,000 feet?  
Answer: 270° true at 55 knots.  
2755-09 in the 12,000 ft column: the first two digits are the direction in tens of degrees, 270° true; the next two are the speed, 55 knots; then the temperature, -9 °C.  
Source: FAA-H-8083-28B, 27.2.1 FB Wind and Temperature Aloft Forecast

**WX-TAF-07.** Your departure slips to 2230Z. The winds aloft header reads VALID 091800Z FOR USE 1400-2100Z. What now?  
Answer: Get the next winds aloft forecast, the one for use from 2100Z. The TAF still covers the flight  
FOR USE 1400-2100Z: this block, valid at 1800Z, is meant for flights between 1400Z and 2100Z. For a 2230Z departure the next one applies: valid 0000Z, for use 2100Z to 0600Z. The TAF, valid until 1800Z on the 10th, still covers the flight.  
Source: FAA-H-8083-28B, 27.2.1 and Table 27-2 (FB valid and for-use times)

**WX-ADV-01.** The pilot report puts light rime ice at /FL060. How high is that above Aviationary Field, elevation 1,450 ft?  
Answer: About 4,550 ft above the field  
/FL060 is 6,000 ft MSL, and the field is at 1,450 ft: the ice was met 4,550 ft above it. The METAR for the same hour, OVC035, puts the cloud base 3,500 ft above the field, which is 4,950 ft MSL. The pilot was about 1,050 ft inside the cloud, at 1730Z, 20 NM east.  
Source: FAA-H-8083-28B, 24.5.1.4 Altitude/Flight Level (/FL) and 24.5.1.11 Icing (/IC)

**WX-ADV-02.** You plan to fly through Ridge Pass at 1800Z. Both airports report VFR. Select the one item on the desk that warns the terrain on your route may be hidden by cloud.  
Answer: G-AIRMET Sierra  
G-AIRMET Sierra: mountains obscured by cloud, drawn over the ridge and the pass, with snapshots at 1500Z, 1800Z and 2100Z. Your route crosses it. Both airport reports are true for their own airports; neither one observes the ridge.  
Source: FAA-H-8083-28B, 26.3.1.3 AIRMET Issuance Criteria and 18.2.2 Mountain Obscuration

**WX-ADV-03.** You plan to cross the ridge at 6,500 ft MSL at 1800Z. G-AIRMET Tango is in effect and there is no SIGMET. What does that tell you?  
Answer: Moderate turbulence is forecast on your route, at your altitude, at your time. No SIGMET means only that severe turbulence is not forecast  
Tango: moderate turbulence below 16,000 ft MSL over the ridge and its lee, with snapshots from 1500Z to 2100Z. Your route, altitude and time are all inside it. A SIGMET would mean severe turbulence; its absence does not make moderate turbulence comfortable in a 172. The pilot report confirms it: moderate turbulence and a 1,000 ft-per-minute downdraft.  
Source: FAA-H-8083-28B, 26.3 AIRMET (26.3.1.3 criteria, 26.3.3 times) and 26.2.4.1 Non-Convective SIGMET

**WX-ADV-04.** Convective SIGMET 31C describes a line of thunderstorms. What else does any Convective SIGMET imply?  
Answer: Severe or greater turbulence, severe icing and low-level wind shear  
Any Convective SIGMET implies severe or greater turbulence, severe icing and low-level wind shear. They are not spelled out in the text. 31C is valid until 2255Z, 2 hours after issue, and will be replaced by a new one if the line persists.  
Source: FAA-H-8083-28B, 26.2.4.2 Convective SIGMET

**WX-ADV-05.** On your tablet the radar mosaic is stamped 2104Z and you look at it at 2112Z. The line is moving east at 25 knots. Where is its leading edge now?  
Answer: East of where it is drawn: about 3 NM for the 8 minutes on the stamp, and possibly 10 NM or more allowing for the age of the scans  
Stamped 2104Z and read at 2112Z: 8 minutes, about 3 NM at 25 knots. The weather in a data-link mosaic can be 15 to 20 minutes older than the stamp: another 6 to 8 NM. The picture shows where the line was. Use it to stay far away, never to pick a gap.  
Source: FAA-H-8083-28B, 3.2.2 Product Latency, 24.6.1.6 Limitations and 22.8.2

**WX-ADV-06.** It is 0900Z, 3:00 AM local time, after this evening report. Which picture can show whether fog has formed in the valley?  
Answer: An infrared satellite image, which senses heat and so works at night  
Visible imagery needs daylight. Infrared senses emitted heat, so it is available 24 hours a day. At night, fog and low stratus show best on infrared products built for them: in the night-time GeoColor image they appear blue. Here the 0900Z image shows fog filling the low ground around KXYZ.  
Source: FAA-H-8083-28B, 24.7.2 Imagery Types

**WX-ADV-07.** KXYZ is down in fog and Cedar Flats, 27 NM west, is clear. Which product best shows how far the low cloud and fog reach between the two airports?  
Answer: The GFA ceiling and visibility display, checked against the airport reports  
The GFA fills the space between reporting stations. At 1400Z it shows LIFR around KXYZ, IFR toward the lake, and no colour (VFR) from about 3 NM west of the field to Cedar Flats. It is built from observations and models, so check it against the reports: here both agree with it.  
Source: FAA-H-8083-28B, 28.2 Graphical Forecasts for Aviation (GFA) Tool

**WX-ADV-08.** On the Day 1 convective outlook KXYZ lies in the area marked SLGT. What does that mean?  
Answer: Scattered severe thunderstorms are possible there today: a step above TSTM, which marks general thunderstorms  
The legend: SLGT, slight risk, means scattered severe storms are possible; TSTM means general thunderstorms that are not expected to be severe. Any thunderstorm is a hazard to a light airplane. The outlook says where storms may form today; radar and reports say where they are.  
Source: FAA-H-8083-28B, 27.17.1 Convective Outlook (AC); Storm Prediction Center category definitions

**WX-INT-01.** When speaking to a flight service weather briefer, you should state  
Answer: whether the flight is VFR or IFR.  
The briefer tailors the briefing to the flight. The handbook lists what to give: the type of briefing wanted, whether the flight is VFR or IFR, the aircraft identification and type, the departure point and time, altitude, route, destination and time en route.  
Source: FAA-H-8083-28B, 3.3.1 Weather Briefings

**WX-INT-02.** It is 2100Z. You planned a one-hour local flight from KXYZ leaving at 2115Z. Your personal minimums are a 3,000 ft ceiling and 5 miles. What does the briefing support?  
Answer: Wait until the front and its storms have passed: from 0000Z the forecast is 31012KT P6SM SCT060. Confirm with a new report before going  
Three products agree for 2115Z: the TAF’s TEMPO 2220/2223 (thunderstorms at times, 3 miles), Convective SIGMET 31C (a line moving east at 25 knots, valid until 2255Z) and the 2053Z report (VCTS: a storm within 10 miles). From FM230000 the forecast is a north-west wind, more than 6 miles and scattered cloud at 6,000 ft. Wait, then confirm with a fresh report. The 2353Z report: 10SM SCT060.  
Source: FAA-H-8083-28B, 3.3.1.1 Standard Briefing, 27.4.2.10, 26.2.4.2 and 22.8.2

**WX-INT-03.** It is 1420Z. You are returning to KXYZ from the west, over the ridge, when the airport’s recorded broadcast gives the weather in the 1418Z special. What now?  
Answer: Turn back to Cedar Flats, which last reported clear sky and 10 miles, and get updates by radio  
Use the newest observation for each place. KXYZ: the 1418Z special, 1 mile in mist under a 300 ft overcast, low IFR. Cedar Flats: clear and 10 miles at 1355Z. In flight, updates come from an airport’s automated broadcast, from Flight Service by radio, and from FIS-B.  
Source: FAA-H-8083-28B, 3.3.4 In-Flight Updates and 24.4.2 SPECI

**WX-INT-04.** You plan to fly from KXYZ to Cedar Flats through Ridge Pass at 6,500 ft MSL, leaving at 1800Z. Which decision does the briefing support?  
Answer: Do not cross the ridge today: wait for the wind to ease  
Four products point the same way. Winds aloft: 35 knots straight across the ridge at 6,000 ft, well over the 20 knots that means moderate or greater turbulence. G-AIRMET Tango: moderate turbulence below 16,000 ft over the ridge and its lee. The pilot report: a 1,000 ft-per-minute downdraft east of the ridge. G-AIRMET Sierra: mountains obscured. The two VFR airport reports are true, and beside the point.  
Source: FAA-H-8083-28B, 19.2.5.3 Low-Level Mountain Flying, 16.2.5, 26.3 and 24.5.1; Cessna 172S POH (rate of climb)

**WX-FUND-08.** At which letter is the wind strongest?  
Answer: at B  
Close isobars mean that the pressure changes a lot over a short distance, and that means a strong wind. The lines are closest at B, beside the low.  
Source: FAA-H-8083-28B, 10.3.1 Pressure Gradient Force

**WX-FUND-09.** How does the wind near the ground move around a low in the Northern Hemisphere?  
Answer: Counterclockwise, and into it  
The pressure pushes the air toward the low, the turning earth bends it to the right, and the ground slows it. The result is a wind that turns counterclockwise and drifts into the low. The air that meets there must rise, and rising air makes cloud.  
Source: FAA-H-8083-28B, 10.5 Surface Wind

**WX-FUND-10.** You leave with the altimeter set to 29.95 and never change it. At the destination the pressure is 29.55. Your altimeter shows 5,500 ft. Where are you really?  
Answer: About 400 ft lower, at 5,100 ft  
The difference is 0.40 inches, and one inch is about 1,000 ft: 400 ft. From high to low pressure you are lower than the altimeter shows. That is why you set it again along the way.  
Source: FAA-H-8083-28B, 8.4 Altimetry; PHAK FAA-H-8083-25C, chapter 8

**WX-FUND-11.** KXYZ, the star, has a high to the north and a low to the south. Where does its wind on the ground come from?  
Answer: From the east or north-east  
Clockwise around the high means westward on its south side. Counterclockwise around the low means westward on its north side. Both agree, so the wind comes from the east. The ground lets it slip toward the low, so it comes from a little north of east.  
Source: FAA-H-8083-28B, 10.4 Upper Air Wind and 10.5 Surface Wind

**WX-ADV-09.** You want to see where the fronts and the rain are expected tomorrow at noon. Which map shows that?  
Answer: The surface prog chart  
The prog charts are the forecast version of the surface map: highs, lows, fronts and likely rain or snow, each for one moment in the future.  
Source: FAA-H-8083-28B, 27.10 Short-Range Surface Prognostic (Prog) Charts and 25.2 Surface Analysis

**WX-ADV-10.** What is the weather in this town?  
Answer: Overcast, wind from the north-east at 15 knots, 41 °F  
A black circle: overcast. The line goes to the north-east, where the wind comes from. One long and one short feather: 10 + 5 = 15 knots. On top the temperature, 41, and under it the dewpoint, 38: the air is close to fog.  
Source: FAA-H-8083-28B, 25.2.3.4 Station Plots

**WX-ADV-11.** About how high is the freezing level at A, halfway between the two blue dashed lines?  
Answer: 10,000 ft above the sea  
The lines are marked 80 and 120: 8,000 and 12,000 ft above the sea. Halfway between them it freezes at about 10,000 ft.  
Source: FAA-H-8083-28B, 27.9.1.2.3 Freezing Levels

**WX-INT-05.** What does a standard briefing begin with?  
Answer: Adverse conditions: anything that could make you cancel or change the flight  
What could stop you comes first: dangerous weather, closed airports, long delays. Then come the warning about VFR, the big picture, the current weather, the forecasts for the route and the destination, the winds aloft and the NOTAMs.  
Source: FAA-H-8083-28B, 3.3.1.1 Standard Briefing

## Checks

```
ok   58 scored questions, a test draws 50
ok   question ids are unique
ok   question stems are unique
ok   topic FUND: 11 questions, 7 of them in every test
ok   topic CLD: 7 questions, 7 of them in every test
ok   topic HAZ: 9 questions, 9 of them in every test
ok   topic MET: 8 questions, 8 of them in every test
ok   topic TAF: 7 questions, 7 of them in every test
ok   topic ADV: 11 questions, 8 of them in every test
ok   topic INT: 5 questions, 4 of them in every test
ok   WX-FUND-01: id matches its topic and position
ok   WX-FUND-02: id matches its topic and position
ok   WX-FUND-03: id matches its topic and position
ok   WX-FUND-04: id matches its topic and position
ok   WX-FUND-05: id matches its topic and position
ok   WX-FUND-06: id matches its topic and position
ok   WX-FUND-07: id matches its topic and position
ok   WX-CLD-01: id matches its topic and position
ok   WX-CLD-02: id matches its topic and position
ok   WX-CLD-03: id matches its topic and position
ok   WX-CLD-04: id matches its topic and position
ok   WX-CLD-05: id matches its topic and position
ok   WX-CLD-06: id matches its topic and position
ok   WX-CLD-07: id matches its topic and position
ok   WX-HAZ-01: id matches its topic and position
ok   WX-HAZ-02: id matches its topic and position
ok   WX-HAZ-03: id matches its topic and position
ok   WX-HAZ-04: id matches its topic and position
ok   WX-HAZ-05: id matches its topic and position
ok   WX-HAZ-06: id matches its topic and position
ok   WX-HAZ-07: id matches its topic and position
ok   WX-HAZ-08: id matches its topic and position
ok   WX-HAZ-09: id matches its topic and position
ok   WX-MET-01: id matches its topic and position
ok   WX-MET-02: id matches its topic and position
ok   WX-MET-03: id matches its topic and position
ok   WX-MET-04: id matches its topic and position
ok   WX-MET-05: id matches its topic and position
ok   WX-MET-06: id matches its topic and position
ok   WX-MET-07: id matches its topic and position
ok   WX-MET-08: id matches its topic and position
ok   WX-TAF-01: id matches its topic and position
ok   WX-TAF-02: id matches its topic and position
ok   WX-TAF-03: id matches its topic and position
ok   WX-TAF-04: id matches its topic and position
ok   WX-TAF-05: id matches its topic and position
ok   WX-TAF-06: id matches its topic and position
ok   WX-TAF-07: id matches its topic and position
ok   WX-ADV-01: id matches its topic and position
ok   WX-ADV-02: id matches its topic and position
ok   WX-ADV-03: id matches its topic and position
ok   WX-ADV-04: id matches its topic and position
ok   WX-ADV-05: id matches its topic and position
ok   WX-ADV-06: id matches its topic and position
ok   WX-ADV-07: id matches its topic and position
ok   WX-ADV-08: id matches its topic and position
ok   WX-INT-01: id matches its topic and position
ok   WX-INT-02: id matches its topic and position
ok   WX-INT-03: id matches its topic and position
ok   WX-INT-04: id matches its topic and position
ok   WX-FUND-08: id matches its topic and position
ok   WX-FUND-09: id matches its topic and position
ok   WX-FUND-10: id matches its topic and position
ok   WX-FUND-11: id matches its topic and position
ok   WX-ADV-09: id matches its topic and position
ok   WX-ADV-10: id matches its topic and position
ok   WX-ADV-11: id matches its topic and position
ok   WX-INT-05: id matches its topic and position
ok   sources: 6 official, 1 adapted, 51 original
ok   WX-FUND-01: FAA sample Q55 word for word, FAA order of choices, answer B
ok   WX-FUND-02: FAA sample Q57 word for word, FAA order of choices, answer C
ok   WX-FUND-03: FAA sample Q58 word for word, FAA order of choices, answer A
ok   WX-HAZ-01: FAA sample Q13 word for word, FAA order of choices, answer B
ok   WX-HAZ-02: FAA sample Q11 word for word, FAA order of choices, answer C
ok   WX-INT-01: FAA sample Q10 word for word, FAA order of choices, answer C
ok   PAR Q10: same words and answer as the copy in the Section 2 bank
ok   PAR Q11: same words and answer as the copy in the Section 2 bank
ok   PAR Q13: same words and answer as the copy in the Section 2 bank
ok   WX-FUND-01: handbook chapters 10
ok   WX-FUND-01: sections exist in FAA-H-8083-28B (all)
ok   WX-FUND-01: ACS code, source, objective and explanation present
ok   WX-FUND-01: Study link pressure/2 points to a real step
ok   WX-FUND-01: the answer (c1) is one of the things that can be selected
ok   WX-FUND-01: 3 distinct choices, each wrong one with its own explanation
ok   WX-FUND-01: every evidence mark exists after the reveal (2 marks)
ok   WX-FUND-01: the reveal points at evidence (marks, a view or a figure)
ok   WX-FUND-01: stem and choices are plain text
ok   WX-FUND-02: handbook chapters 13
ok   WX-FUND-02: sections exist in FAA-H-8083-28B (all)
ok   WX-FUND-02: ACS code, source, objective and explanation present
ok   WX-FUND-02: Study link fronts/1 points to a real step
ok   WX-FUND-02: the answer (c2) is one of the things that can be selected
ok   WX-FUND-02: 3 distinct choices, each wrong one with its own explanation
ok   WX-FUND-02: every evidence mark exists after the reveal (0 marks)
ok   WX-FUND-02: the reveal points at evidence (marks, a view or a figure)
ok   WX-FUND-02: stem and choices are plain text
ok   WX-FUND-03: handbook chapters 18, 11
ok   WX-FUND-03: sections exist in FAA-H-8083-28B (all)
ok   WX-FUND-03: ACS code, source, objective and explanation present
ok   WX-FUND-03: Study link fronts/1 points to a real step
ok   WX-FUND-03: the answer (c0) is one of the things that can be selected
ok   WX-FUND-03: 3 distinct choices, each wrong one with its own explanation
ok   WX-FUND-03: every evidence mark exists after the reveal (0 marks)
ok   WX-FUND-03: the reveal points at evidence (marks, a view or a figure)
ok   WX-FUND-03: stem and choices are plain text
ok   WX-FUND-04: handbook chapters 13, 12
ok   WX-FUND-04: sections exist in FAA-H-8083-28B (all)
ok   WX-FUND-04: ACS code, source, objective and explanation present
ok   WX-FUND-04: Study link fronts/0 points to a real step
ok   WX-FUND-04: the answer (c0) is one of the things that can be selected
ok   WX-FUND-04: 4 distinct choices, each wrong one with its own explanation
ok   WX-FUND-04: every evidence mark exists after the reveal (1 marks)
ok   WX-FUND-04: the reveal points at evidence (marks, a view or a figure)
ok   WX-FUND-04: scene report H.m1753 exists
ok   WX-FUND-04: stem and choices are plain text
ok   WX-FUND-05: handbook chapters 12
ok   WX-FUND-05: sections exist in FAA-H-8083-28B (all)
ok   WX-FUND-05: ACS code, source, objective and explanation present
ok   WX-FUND-05: Study link fronts/2 points to a real step
ok   WX-FUND-05: the answer (c1) is one of the things that can be selected
ok   WX-FUND-05: 4 distinct choices, each wrong one with its own explanation
ok   WX-FUND-05: every evidence mark exists after the reveal (2 marks)
ok   WX-FUND-05: the reveal points at evidence (marks, a view or a figure)
ok   WX-FUND-05: scene report H.m1753 exists
ok   WX-FUND-05: stem and choices are plain text
ok   WX-FUND-06: handbook chapters 11, 25, 24
ok   WX-FUND-06: sections exist in FAA-H-8083-28B (all)
ok   WX-FUND-06: ACS code, source, objective and explanation present
ok   WX-FUND-06: Study link fronts/4 points to a real step
ok   WX-FUND-06: the answer (D.s2137#wind) is one of the things that can be selected
ok   WX-FUND-06: every "why not" belongs to a selectable group, and there is a default
ok   WX-FUND-06: the answer is on the desk before the reveal
ok   WX-FUND-06: every evidence mark exists after the reveal (3 marks)
ok   WX-FUND-06: the reveal points at evidence (marks, a view or a figure)
ok   WX-FUND-06: stem and choices are plain text
ok   WX-FUND-07: handbook chapters 11, 27
ok   WX-FUND-07: sections exist in FAA-H-8083-28B (all)
ok   WX-FUND-07: ACS code, source, objective and explanation present
ok   WX-FUND-07: Study link fronts/5 points to a real step
ok   WX-FUND-07: the answer (c0) is one of the things that can be selected
ok   WX-FUND-07: 4 distinct choices, each wrong one with its own explanation
ok   WX-FUND-07: every evidence mark exists after the reveal (6 marks)
ok   WX-FUND-07: the reveal points at evidence (marks, a view or a figure)
ok   WX-FUND-07: stem and choices are plain text
ok   WX-CLD-01: handbook chapters 18, 24
ok   WX-CLD-01: sections exist in FAA-H-8083-28B (all)
ok   WX-CLD-01: ACS code, source, objective and explanation present
ok   WX-CLD-01: Study link ceiling/1 points to a real step
ok   WX-CLD-01: the answer (B.m1753#sky1) is one of the things that can be selected
ok   WX-CLD-01: every "why not" belongs to a selectable group, and there is a default
ok   WX-CLD-01: the answer is on the desk before the reveal
ok   WX-CLD-01: every evidence mark exists after the reveal (0 marks)
ok   WX-CLD-01: the reveal points at evidence (marks, a view or a figure)
ok   WX-CLD-01: scene report B.m1753 exists
ok   WX-CLD-01 reveal: scene report B.m1753 exists
ok   WX-CLD-01: stem and choices are plain text
ok   WX-CLD-02: handbook chapters 18, 24
ok   WX-CLD-02: sections exist in FAA-H-8083-28B (all)
ok   WX-CLD-02: ACS code, source, objective and explanation present
ok   WX-CLD-02: Study link ceiling/3 points to a real step
ok   WX-CLD-02: the answer (lm#mast) is one of the things that can be selected
ok   WX-CLD-02: every wrong pick has its own explanation
ok   WX-CLD-02: every evidence mark exists after the reveal (1 marks)
ok   WX-CLD-02: the reveal points at evidence (marks, a view or a figure)
ok   WX-CLD-02: scene report B.m1753 exists
ok   WX-CLD-02 reveal: scene report B.m1753 exists
ok   WX-CLD-02: stem and choices are plain text
ok   WX-CLD-03: handbook chapters 18
ok   WX-CLD-03: sections exist in FAA-H-8083-28B (all)
ok   WX-CLD-03: ACS code, source, objective and explanation present
ok   WX-CLD-03: Study link ceiling/5 points to a real step
ok   WX-CLD-03: the answer (c0) is one of the things that can be selected
ok   WX-CLD-03: 4 distinct choices, each wrong one with its own explanation
ok   WX-CLD-03: every evidence mark exists after the reveal (5 marks)
ok   WX-CLD-03: the reveal points at evidence (marks, a view or a figure)
ok   WX-CLD-03 reveal: scene report A.m1153 exists
ok   WX-CLD-03: stem and choices are plain text
ok   WX-CLD-04: handbook chapters 18
ok   WX-CLD-04: sections exist in FAA-H-8083-28B (all)
ok   WX-CLD-04: ACS code, source, objective and explanation present
ok   WX-CLD-04: Study link ceiling/6 points to a real step
ok   WX-CLD-04: the answer (c1) is one of the things that can be selected
ok   WX-CLD-04: 4 distinct choices, each wrong one with its own explanation
ok   WX-CLD-04: every evidence mark exists after the reveal (2 marks)
ok   WX-CLD-04: the reveal points at evidence (marks, a view or a figure)
ok   WX-CLD-04: scene report C.s1418 exists
ok   WX-CLD-04: stem and choices are plain text
ok   WX-CLD-05: handbook chapters 24, 18
ok   WX-CLD-05: sections exist in FAA-H-8083-28B (all)
ok   WX-CLD-05: ACS code, source, objective and explanation present
ok   WX-CLD-05: Study link ceiling/5 points to a real step
ok   WX-CLD-05: the answer (A.m1153#sky0) is one of the things that can be selected
ok   WX-CLD-05: every "why not" belongs to a selectable group, and there is a default
ok   WX-CLD-05: the answer is on the desk before the reveal
ok   WX-CLD-05: every evidence mark exists after the reveal (0 marks)
ok   WX-CLD-05: the reveal points at evidence (marks, a view or a figure)
ok   WX-CLD-05: scene report A.m1153 exists
ok   WX-CLD-05 reveal: scene report A.m1153 exists
ok   WX-CLD-05: stem and choices are plain text
ok   WX-CLD-06: handbook chapters 18, 24, 28
ok   WX-CLD-06: sections exist in FAA-H-8083-28B (all)
ok   WX-CLD-06: ACS code, source, objective and explanation present
ok   WX-CLD-06: Study link ceiling/4 points to a real step
ok   WX-CLD-06: the answer (B.s1921#sky0) is one of the things that can be selected
ok   WX-CLD-06: every "why not" belongs to a selectable group, and there is a default
ok   WX-CLD-06: the answer is on the desk before the reveal
ok   WX-CLD-06: every evidence mark exists after the reveal (0 marks)
ok   WX-CLD-06: the reveal points at evidence (marks, a view or a figure)
ok   WX-CLD-06: scene report B.s1921 exists
ok   WX-CLD-06 reveal: scene report B.s1921 exists
ok   WX-CLD-06: stem and choices are plain text
ok   WX-CLD-07: handbook chapters 18
ok   WX-CLD-07: sections exist in FAA-H-8083-28B (all)
ok   WX-CLD-07: ACS code, source, objective and explanation present
ok   WX-CLD-07: Study link ceiling/2 points to a real step
ok   WX-CLD-07: the answer (c1) is one of the things that can be selected
ok   WX-CLD-07: 4 distinct choices, each wrong one with its own explanation
ok   WX-CLD-07: every evidence mark exists after the reveal (1 marks)
ok   WX-CLD-07: the reveal points at evidence (marks, a view or a figure)
ok   WX-CLD-07 reveal: scene report B.m1853 exists
ok   WX-CLD-07: stem and choices are plain text
ok   WX-HAZ-01: handbook chapters 22
ok   WX-HAZ-01: sections exist in FAA-H-8083-28B (all)
ok   WX-HAZ-01: ACS code, source, objective and explanation present
ok   WX-HAZ-01: Study link storms/0 points to a real step
ok   WX-HAZ-01: the answer (c1) is one of the things that can be selected
ok   WX-HAZ-01: 3 distinct choices, each wrong one with its own explanation
ok   WX-HAZ-01: every evidence mark exists after the reveal (0 marks)
ok   WX-HAZ-01: the reveal points at evidence (marks, a view or a figure)
ok   WX-HAZ-01: stem and choices are plain text
ok   WX-HAZ-02: handbook chapters 20
ok   WX-HAZ-02: sections exist in FAA-H-8083-28B (all)
ok   WX-HAZ-02: ACS code, source, objective and explanation present
ok   WX-HAZ-02: Study link icing/1 points to a real step
ok   WX-HAZ-02: the answer (c2) is one of the things that can be selected
ok   WX-HAZ-02: 3 distinct choices, each wrong one with its own explanation
ok   WX-HAZ-02: every evidence mark exists after the reveal (0 marks)
ok   WX-HAZ-02: the reveal points at evidence (marks, a view or a figure)
ok   WX-HAZ-02: stem and choices are plain text
ok   WX-HAZ-03: handbook chapters 22, 13
ok   WX-HAZ-03: sections exist in FAA-H-8083-28B (all)
ok   WX-HAZ-03: ACS code, source, objective and explanation present
ok   WX-HAZ-03: Study link storms/0 points to a real step
ok   WX-HAZ-03: the answer (c2) is one of the things that can be selected
ok   WX-HAZ-03: 4 distinct choices, each wrong one with its own explanation
ok   WX-HAZ-03: every evidence mark exists after the reveal (2 marks)
ok   WX-HAZ-03: the reveal points at evidence (marks, a view or a figure)
ok   WX-HAZ-03: stem and choices are plain text
ok   WX-HAZ-04: handbook chapters 22, 26
ok   WX-HAZ-04: sections exist in FAA-H-8083-28B (all)
ok   WX-HAZ-04: ACS code, source, objective and explanation present
ok   WX-HAZ-04: Study link storms/5 points to a real step
ok   WX-HAZ-04: the answer (c3) is one of the things that can be selected
ok   WX-HAZ-04: 4 distinct choices, each wrong one with its own explanation
ok   WX-HAZ-04: every evidence mark exists after the reveal (3 marks)
ok   WX-HAZ-04: the reveal points at evidence (marks, a view or a figure)
ok   WX-HAZ-04: stem and choices are plain text
ok   WX-HAZ-05: handbook chapters 22, 19
ok   WX-HAZ-05: sections exist in FAA-H-8083-28B (all)
ok   WX-HAZ-05: ACS code, source, objective and explanation present
ok   WX-HAZ-05: Study link storms/4 points to a real step
ok   WX-HAZ-05: the answer (c1) is one of the things that can be selected
ok   WX-HAZ-05: 4 distinct choices, each wrong one with its own explanation
ok   WX-HAZ-05: every evidence mark exists after the reveal (0 marks)
ok   WX-HAZ-05: the reveal points at evidence (marks, a view or a figure)
ok   WX-HAZ-05: stem and choices are plain text
ok   WX-HAZ-06: handbook chapters 16, 19
ok   WX-HAZ-06: sections exist in FAA-H-8083-28B (all)
ok   WX-HAZ-06: ACS code, source, objective and explanation present
ok   WX-HAZ-06: Study link mountain/1 points to a real step
ok   WX-HAZ-06: the answer (c1) is one of the things that can be selected
ok   WX-HAZ-06: 4 distinct choices, each wrong one with its own explanation
ok   WX-HAZ-06: every evidence mark exists after the reveal (3 marks)
ok   WX-HAZ-06: the reveal points at evidence (marks, a view or a figure)
ok   WX-HAZ-06: stem and choices are plain text
ok   WX-HAZ-07: handbook chapters 20
ok   WX-HAZ-07: sections exist in FAA-H-8083-28B (all)
ok   WX-HAZ-07: ACS code, source, objective and explanation present
ok   WX-HAZ-07: Study link icing/0 points to a real step
ok   WX-HAZ-07: the answer (c1) is one of the things that can be selected
ok   WX-HAZ-07: 4 distinct choices, each wrong one with its own explanation
ok   WX-HAZ-07: every evidence mark exists after the reveal (6 marks)
ok   WX-HAZ-07: the reveal points at evidence (marks, a view or a figure)
ok   WX-HAZ-07: scene report F.m1753 exists
ok   WX-HAZ-07: stem and choices are plain text
ok   WX-HAZ-08: handbook chapters 19, 16, 27
ok   WX-HAZ-08: sections exist in FAA-H-8083-28B (all)
ok   WX-HAZ-08: ACS code, source, objective and explanation present
ok   WX-HAZ-08: Study link mountain/1 points to a real step
ok   WX-HAZ-08: the answer (E.fb0#XYZ@6000) is one of the things that can be selected
ok   WX-HAZ-08: every "why not" belongs to a selectable group, and there is a default
ok   WX-HAZ-08: the answer is on the desk before the reveal
ok   WX-HAZ-08: every evidence mark exists after the reveal (0 marks)
ok   WX-HAZ-08: the reveal points at evidence (marks, a view or a figure)
ok   WX-HAZ-08: stem and choices are plain text
ok   WX-HAZ-09: handbook chapters 27, 19
ok   WX-HAZ-09: sections exist in FAA-H-8083-28B (all)
ok   WX-HAZ-09: ACS code, source, objective and explanation present
ok   WX-HAZ-09: Study link taf/0 points to a real step
ok   WX-HAZ-09: the answer (c0) is one of the things that can be selected
ok   WX-HAZ-09: 4 distinct choices, each wrong one with its own explanation
ok   WX-HAZ-09: every evidence mark exists after the reveal (2 marks)
ok   WX-HAZ-09: the reveal points at evidence (marks, a view or a figure)
ok   WX-HAZ-09: stem and choices are plain text
ok   WX-MET-01: handbook chapters 24
ok   WX-MET-01: sections exist in FAA-H-8083-28B (all)
ok   WX-MET-01: ACS code, source, objective and explanation present
ok   WX-MET-01: Study link metar/1 points to a real step
ok   WX-MET-01: the answer (c0) is one of the things that can be selected
ok   WX-MET-01: 4 distinct choices, each wrong one with its own explanation
ok   WX-MET-01: every evidence mark exists after the reveal (1 marks)
ok   WX-MET-01: the reveal points at evidence (marks, a view or a figure)
ok   WX-MET-01: scene report B.m1753 exists
ok   WX-MET-01 reveal: scene report B.m1753 exists
ok   WX-MET-01: stem and choices are plain text
ok   WX-MET-02: handbook chapters 3, 24
ok   WX-MET-02: sections exist in FAA-H-8083-28B (all)
ok   WX-MET-02: ACS code, source, objective and explanation present
ok   WX-MET-02: Study link briefing/0 points to a real step
ok   WX-MET-02: the answer (c0) is one of the things that can be selected
ok   WX-MET-02: 4 distinct choices, each wrong one with its own explanation
ok   WX-MET-02: every evidence mark exists after the reveal (1 marks)
ok   WX-MET-02: the reveal points at evidence (marks, a view or a figure)
ok   WX-MET-02: stem and choices are plain text
ok   WX-MET-03: handbook chapters 24
ok   WX-MET-03: sections exist in FAA-H-8083-28B (all)
ok   WX-MET-03: ACS code, source, objective and explanation present
ok   WX-MET-03: Study link metar/2 points to a real step
ok   WX-MET-03: the answer (A.s1512#vis) is one of the things that can be selected
ok   WX-MET-03: every "why not" belongs to a selectable group, and there is a default
ok   WX-MET-03: the answer is on the desk before the reveal
ok   WX-MET-03: every evidence mark exists after the reveal (1 marks)
ok   WX-MET-03: the reveal points at evidence (marks, a view or a figure)
ok   WX-MET-03: scene report A.s1512 exists
ok   WX-MET-03 reveal: scene report A.s1512 exists
ok   WX-MET-03: stem and choices are plain text
ok   WX-MET-04: handbook chapters 24
ok   WX-MET-04: sections exist in FAA-H-8083-28B (all)
ok   WX-MET-04: ACS code, source, objective and explanation present
ok   WX-MET-04: Study link metar/1 points to a real step
ok   WX-MET-04: the answer (c1) is one of the things that can be selected
ok   WX-MET-04: 4 distinct choices, each wrong one with its own explanation
ok   WX-MET-04: every evidence mark exists after the reveal (2 marks)
ok   WX-MET-04: the reveal points at evidence (marks, a view or a figure)
ok   WX-MET-04: stem and choices are plain text
ok   WX-MET-05: handbook chapters 24, 22
ok   WX-MET-05: sections exist in FAA-H-8083-28B (all)
ok   WX-MET-05: ACS code, source, objective and explanation present
ok   WX-MET-05: Study link storms/1 points to a real step
ok   WX-MET-05: the answer (D.m2053#wx0) is one of the things that can be selected
ok   WX-MET-05: every "why not" belongs to a selectable group, and there is a default
ok   WX-MET-05: the answer is on the desk before the reveal
ok   WX-MET-05: every evidence mark exists after the reveal (2 marks)
ok   WX-MET-05: the reveal points at evidence (marks, a view or a figure)
ok   WX-MET-05: scene report D.m2053 exists
ok   WX-MET-05: stem and choices are plain text
ok   WX-MET-06: handbook chapters 24, 20
ok   WX-MET-06: sections exist in FAA-H-8083-28B (all)
ok   WX-MET-06: ACS code, source, objective and explanation present
ok   WX-MET-06: Study link icing/1 points to a real step
ok   WX-MET-06: the answer (c0) is one of the things that can be selected
ok   WX-MET-06: 4 distinct choices, each wrong one with its own explanation
ok   WX-MET-06: every evidence mark exists after the reveal (3 marks)
ok   WX-MET-06: the reveal points at evidence (marks, a view or a figure)
ok   WX-MET-06: stem and choices are plain text
ok   WX-MET-07: handbook chapters 24
ok   WX-MET-07: sections exist in FAA-H-8083-28B (all)
ok   WX-MET-07: ACS code, source, objective and explanation present
ok   WX-MET-07: Study link metar/1 points to a real step
ok   WX-MET-07: the answer (H.m1753#wvar) is one of the things that can be selected
ok   WX-MET-07: every "why not" belongs to a selectable group, and there is a default
ok   WX-MET-07: the answer is on the desk before the reveal
ok   WX-MET-07: every evidence mark exists after the reveal (1 marks)
ok   WX-MET-07: the reveal points at evidence (marks, a view or a figure)
ok   WX-MET-07: scene report H.m1753 exists
ok   WX-MET-07 reveal: scene report H.m1753 exists
ok   WX-MET-07: stem and choices are plain text
ok   WX-MET-08: handbook chapters 24, 18
ok   WX-MET-08: sections exist in FAA-H-8083-28B (all)
ok   WX-MET-08: ACS code, source, objective and explanation present
ok   WX-MET-08: Study link ceiling/3 points to a real step
ok   WX-MET-08: the answer (B.m1853#vis) is one of the things that can be selected
ok   WX-MET-08: every "why not" belongs to a selectable group, and there is a default
ok   WX-MET-08: the answer is on the desk before the reveal
ok   WX-MET-08: every evidence mark exists after the reveal (0 marks)
ok   WX-MET-08: the reveal points at evidence (marks, a view or a figure)
ok   WX-MET-08 reveal: scene report B.m1853 exists
ok   WX-MET-08: stem and choices are plain text
ok   WX-TAF-01: handbook chapters 27
ok   WX-TAF-01: sections exist in FAA-H-8083-28B (all)
ok   WX-TAF-01: ACS code, source, objective and explanation present
ok   WX-TAF-01: Study link taf/0 points to a real step
ok   WX-TAF-01: the answer (G.taf#valid) is one of the things that can be selected
ok   WX-TAF-01: every "why not" belongs to a selectable group, and there is a default
ok   WX-TAF-01: the answer is on the desk before the reveal
ok   WX-TAF-01: every evidence mark exists after the reveal (1 marks)
ok   WX-TAF-01: the reveal points at evidence (marks, a view or a figure)
ok   WX-TAF-01: stem and choices are plain text
ok   WX-TAF-02: handbook chapters 27
ok   WX-TAF-02: sections exist in FAA-H-8083-28B (all)
ok   WX-TAF-02: ACS code, source, objective and explanation present
ok   WX-TAF-02: Study link taf/2 points to a real step
ok   WX-TAF-02: the answer (G.taf#g3) is one of the things that can be selected
ok   WX-TAF-02: every "why not" belongs to a selectable group, and there is a default
ok   WX-TAF-02: each other forecast group has its own explanation
ok   WX-TAF-02: the answer is on the desk before the reveal
ok   WX-TAF-02: every evidence mark exists after the reveal (0 marks)
ok   WX-TAF-02: the reveal points at evidence (marks, a view or a figure)
ok   WX-TAF-02 reveal: scene forecast group exists
ok   WX-TAF-02: stem and choices are plain text
ok   WX-TAF-03: handbook chapters 27, 22
ok   WX-TAF-03: sections exist in FAA-H-8083-28B (all)
ok   WX-TAF-03: ACS code, source, objective and explanation present
ok   WX-TAF-03: Study link taf/1 points to a real step
ok   WX-TAF-03: the answer (c1) is one of the things that can be selected
ok   WX-TAF-03: 4 distinct choices, each wrong one with its own explanation
ok   WX-TAF-03: every evidence mark exists after the reveal (3 marks)
ok   WX-TAF-03: the reveal points at evidence (marks, a view or a figure)
ok   WX-TAF-03: stem and choices are plain text
ok   WX-TAF-04: handbook chapters 27, 26
ok   WX-TAF-04: sections exist in FAA-H-8083-28B (all)
ok   WX-TAF-04: ACS code, source, objective and explanation present
ok   WX-TAF-04: Study link taf/0 points to a real step
ok   WX-TAF-04: the answer (c1) is one of the things that can be selected
ok   WX-TAF-04: 4 distinct choices, each wrong one with its own explanation
ok   WX-TAF-04: every evidence mark exists after the reveal (2 marks)
ok   WX-TAF-04: the reveal points at evidence (marks, a view or a figure)
ok   WX-TAF-04: stem and choices are plain text
ok   WX-TAF-05: handbook chapters 27, 20
ok   WX-TAF-05: sections exist in FAA-H-8083-28B (all)
ok   WX-TAF-05: ACS code, source, objective and explanation present
ok   WX-TAF-05: Study link taf/0 points to a real step
ok   WX-TAF-05: the answer (c0) is one of the things that can be selected
ok   WX-TAF-05: 4 distinct choices, each wrong one with its own explanation
ok   WX-TAF-05: every evidence mark exists after the reveal (1 marks)
ok   WX-TAF-05: the reveal points at evidence (marks, a view or a figure)
ok   WX-TAF-05: stem and choices are plain text
ok   WX-TAF-06: handbook chapters 27
ok   WX-TAF-06: sections exist in FAA-H-8083-28B (all)
ok   WX-TAF-06: ACS code, source, objective and explanation present
ok   WX-TAF-06: Study link taf/3 points to a real step
ok   WX-TAF-06: the answer (c1) is one of the things that can be selected
ok   WX-TAF-06: 3 distinct choices, each wrong one with its own explanation
ok   WX-TAF-06: every evidence mark exists after the reveal (1 marks)
ok   WX-TAF-06: the reveal points at evidence (marks, a view or a figure)
ok   WX-TAF-06: stem and choices are plain text
ok   WX-TAF-07: handbook chapters 27, 3
ok   WX-TAF-07: sections exist in FAA-H-8083-28B (all)
ok   WX-TAF-07: ACS code, source, objective and explanation present
ok   WX-TAF-07: Study link taf/3 points to a real step
ok   WX-TAF-07: the answer (c1) is one of the things that can be selected
ok   WX-TAF-07: 4 distinct choices, each wrong one with its own explanation
ok   WX-TAF-07: every evidence mark exists after the reveal (1 marks)
ok   WX-TAF-07: the reveal points at evidence (marks, a view or a figure)
ok   WX-TAF-07: stem and choices are plain text
ok   WX-ADV-01: handbook chapters 24, 20
ok   WX-ADV-01: sections exist in FAA-H-8083-28B (all)
ok   WX-ADV-01: ACS code, source, objective and explanation present
ok   WX-ADV-01: Study link pirep/1 points to a real step
ok   WX-ADV-01: the answer (c1) is one of the things that can be selected
ok   WX-ADV-01: 4 distinct choices, each wrong one with its own explanation
ok   WX-ADV-01: every evidence mark exists after the reveal (5 marks)
ok   WX-ADV-01: the reveal points at evidence (marks, a view or a figure)
ok   WX-ADV-01: stem and choices are plain text
ok   WX-ADV-02: handbook chapters 26, 18
ok   WX-ADV-02: sections exist in FAA-H-8083-28B (all)
ok   WX-ADV-02: ACS code, source, objective and explanation present
ok   WX-ADV-02: Study link advisories/2 points to a real step
ok   WX-ADV-02: the answer (map#sierra) is one of the things that can be selected
ok   WX-ADV-02: every wrong pick has its own explanation
ok   WX-ADV-02: every evidence mark exists after the reveal (1 marks)
ok   WX-ADV-02: the reveal points at evidence (marks, a view or a figure)
ok   WX-ADV-02: stem and choices are plain text
ok   WX-ADV-03: handbook chapters 26, 19
ok   WX-ADV-03: sections exist in FAA-H-8083-28B (all)
ok   WX-ADV-03: ACS code, source, objective and explanation present
ok   WX-ADV-03: Study link advisories/0 points to a real step
ok   WX-ADV-03: the answer (c1) is one of the things that can be selected
ok   WX-ADV-03: 4 distinct choices, each wrong one with its own explanation
ok   WX-ADV-03: every evidence mark exists after the reveal (5 marks)
ok   WX-ADV-03: the reveal points at evidence (marks, a view or a figure)
ok   WX-ADV-03: stem and choices are plain text
ok   WX-ADV-04: handbook chapters 26, 22
ok   WX-ADV-04: sections exist in FAA-H-8083-28B (all)
ok   WX-ADV-04: ACS code, source, objective and explanation present
ok   WX-ADV-04: Study link advisories/3 points to a real step
ok   WX-ADV-04: the answer (c0) is one of the things that can be selected
ok   WX-ADV-04: 4 distinct choices, each wrong one with its own explanation
ok   WX-ADV-04: every evidence mark exists after the reveal (1 marks)
ok   WX-ADV-04: the reveal points at evidence (marks, a view or a figure)
ok   WX-ADV-04: stem and choices are plain text
ok   WX-ADV-05: handbook chapters 24, 3, 22
ok   WX-ADV-05: sections exist in FAA-H-8083-28B (all)
ok   WX-ADV-05: ACS code, source, objective and explanation present
ok   WX-ADV-05: Study link storms/3 points to a real step
ok   WX-ADV-05: the answer (c1) is one of the things that can be selected
ok   WX-ADV-05: 4 distinct choices, each wrong one with its own explanation
ok   WX-ADV-05: every evidence mark exists after the reveal (1 marks)
ok   WX-ADV-05: the reveal points at evidence (marks, a view or a figure)
ok   WX-ADV-05: stem and choices are plain text
ok   WX-ADV-06: handbook chapters 24
ok   WX-ADV-06: sections exist in FAA-H-8083-28B (all)
ok   WX-ADV-06: ACS code, source, objective and explanation present
ok   WX-ADV-06: Study link pirep/2 points to a real step
ok   WX-ADV-06: the answer (c1) is one of the things that can be selected
ok   WX-ADV-06: 4 distinct choices, each wrong one with its own explanation
ok   WX-ADV-06: every evidence mark exists after the reveal (1 marks)
ok   WX-ADV-06: the reveal points at evidence (marks, a view or a figure)
ok   WX-ADV-06: stem and choices are plain text
ok   WX-ADV-07: handbook chapters 28, 25
ok   WX-ADV-07: sections exist in FAA-H-8083-28B (all)
ok   WX-ADV-07: ACS code, source, objective and explanation present
ok   WX-ADV-07: Study link charts/1 points to a real step
ok   WX-ADV-07: the answer (c2) is one of the things that can be selected
ok   WX-ADV-07: 4 distinct choices, each wrong one with its own explanation
ok   WX-ADV-07: every evidence mark exists after the reveal (3 marks)
ok   WX-ADV-07: the reveal points at evidence (marks, a view or a figure)
ok   WX-ADV-07: stem and choices are plain text
ok   WX-ADV-08: handbook chapters 27, 22
ok   WX-ADV-08: sections exist in FAA-H-8083-28B (all)
ok   WX-ADV-08: ACS code, source, objective and explanation present
ok   WX-ADV-08: Study link charts/3 points to a real step
ok   WX-ADV-08: the answer (c1) is one of the things that can be selected
ok   WX-ADV-08: 4 distinct choices, each wrong one with its own explanation
ok   WX-ADV-08: every evidence mark exists after the reveal (2 marks)
ok   WX-ADV-08: the reveal points at evidence (marks, a view or a figure)
ok   WX-ADV-08: stem and choices are plain text
ok   WX-INT-01: handbook chapters 3
ok   WX-INT-01: sections exist in FAA-H-8083-28B (all)
ok   WX-INT-01: ACS code, source, objective and explanation present
ok   WX-INT-01: Study link briefing/2 points to a real step
ok   WX-INT-01: the answer (c2) is one of the things that can be selected
ok   WX-INT-01: 3 distinct choices, each wrong one with its own explanation
ok   WX-INT-01: every evidence mark exists after the reveal (0 marks)
ok   WX-INT-01: the reveal points at evidence (marks, a view or a figure)
ok   WX-INT-01: stem and choices are plain text
ok   WX-INT-02: handbook chapters 3, 27, 26, 22
ok   WX-INT-02: sections exist in FAA-H-8083-28B (all)
ok   WX-INT-02: ACS code, source, objective and explanation present
ok   WX-INT-02: Study link flight/5 points to a real step
ok   WX-INT-02: the answer (c2) is one of the things that can be selected
ok   WX-INT-02: 4 distinct choices, each wrong one with its own explanation
ok   WX-INT-02: every evidence mark exists after the reveal (6 marks)
ok   WX-INT-02: the reveal points at evidence (marks, a view or a figure)
ok   WX-INT-02: scene report D.m2053 exists
ok   WX-INT-02: stem and choices are plain text
ok   WX-INT-03: handbook chapters 3, 18, 24
ok   WX-INT-03: sections exist in FAA-H-8083-28B (all)
ok   WX-INT-03: ACS code, source, objective and explanation present
ok   WX-INT-03: Study link briefing/2 points to a real step
ok   WX-INT-03: the answer (c2) is one of the things that can be selected
ok   WX-INT-03: 4 distinct choices, each wrong one with its own explanation
ok   WX-INT-03: every evidence mark exists after the reveal (5 marks)
ok   WX-INT-03: the reveal points at evidence (marks, a view or a figure)
ok   WX-INT-03 reveal: scene report C.s1418 exists
ok   WX-INT-03: stem and choices are plain text
ok   WX-INT-04: handbook chapters 16, 19, 26, 24
ok   WX-INT-04: sections exist in FAA-H-8083-28B (all)
ok   WX-INT-04: ACS code, source, objective and explanation present
ok   WX-INT-04: Study link mountain/4 points to a real step
ok   WX-INT-04: the answer (c2) is one of the things that can be selected
ok   WX-INT-04: 4 distinct choices, each wrong one with its own explanation
ok   WX-INT-04: every evidence mark exists after the reveal (6 marks)
ok   WX-INT-04: the reveal points at evidence (marks, a view or a figure)
ok   WX-INT-04: stem and choices are plain text
ok   WX-FUND-08: handbook chapters 10
ok   WX-FUND-08: sections exist in FAA-H-8083-28B (all)
ok   WX-FUND-08: ACS code, source, objective and explanation present
ok   WX-FUND-08: Study link pressure/3 points to a real step
ok   WX-FUND-08: the answer (pc#B) is one of the things that can be selected
ok   WX-FUND-08: every wrong pick has its own explanation
ok   WX-FUND-08: every evidence mark exists after the reveal (0 marks)
ok   WX-FUND-08: the reveal points at evidence (marks, a view or a figure)
ok   WX-FUND-08: stem and choices are plain text
ok   WX-FUND-09: handbook chapters 10
ok   WX-FUND-09: sections exist in FAA-H-8083-28B (all)
ok   WX-FUND-09: ACS code, source, objective and explanation present
ok   WX-FUND-09: Study link pressure/2 points to a real step
ok   WX-FUND-09: the answer (c1) is one of the things that can be selected
ok   WX-FUND-09: 4 distinct choices, each wrong one with its own explanation
ok   WX-FUND-09: every evidence mark exists after the reveal (0 marks)
ok   WX-FUND-09: the reveal points at evidence (marks, a view or a figure)
ok   WX-FUND-09: stem and choices are plain text
ok   WX-FUND-10: handbook chapters 8
ok   WX-FUND-10: sections exist in FAA-H-8083-28B (all)
ok   WX-FUND-10: ACS code, source, objective and explanation present
ok   WX-FUND-10: Study link pressure/5 points to a real step
ok   WX-FUND-10: the answer (c0) is one of the things that can be selected
ok   WX-FUND-10: 4 distinct choices, each wrong one with its own explanation
ok   WX-FUND-10: every evidence mark exists after the reveal (0 marks)
ok   WX-FUND-10: the reveal points at evidence (marks, a view or a figure)
ok   WX-FUND-10: stem and choices are plain text
ok   WX-FUND-11: handbook chapters 10
ok   WX-FUND-11: sections exist in FAA-H-8083-28B (all)
ok   WX-FUND-11: ACS code, source, objective and explanation present
ok   WX-FUND-11: Study link pressure/4 points to a real step
ok   WX-FUND-11: the answer (c2) is one of the things that can be selected
ok   WX-FUND-11: 3 distinct choices, each wrong one with its own explanation
ok   WX-FUND-11: every evidence mark exists after the reveal (0 marks)
ok   WX-FUND-11: the reveal points at evidence (marks, a view or a figure)
ok   WX-FUND-11: stem and choices are plain text
ok   WX-ADV-09: handbook chapters 25, 27
ok   WX-ADV-09: sections exist in FAA-H-8083-28B (all)
ok   WX-ADV-09: ACS code, source, objective and explanation present
ok   WX-ADV-09: Study link maps/1 points to a real step
ok   WX-ADV-09: the answer (c3) is one of the things that can be selected
ok   WX-ADV-09: 4 distinct choices, each wrong one with its own explanation
ok   WX-ADV-09: every evidence mark exists after the reveal (0 marks)
ok   WX-ADV-09: the reveal points at evidence (marks, a view or a figure)
ok   WX-ADV-09: stem and choices are plain text
ok   WX-ADV-10: handbook chapters 25
ok   WX-ADV-10: sections exist in FAA-H-8083-28B (all)
ok   WX-ADV-10: ACS code, source, objective and explanation present
ok   WX-ADV-10: Study link maps/3 points to a real step
ok   WX-ADV-10: the answer (c0) is one of the things that can be selected
ok   WX-ADV-10: 4 distinct choices, each wrong one with its own explanation
ok   WX-ADV-10: every evidence mark exists after the reveal (3 marks)
ok   WX-ADV-10: the reveal points at evidence (marks, a view or a figure)
ok   WX-ADV-10: stem and choices are plain text
ok   WX-ADV-11: handbook chapters 27
ok   WX-ADV-11: sections exist in FAA-H-8083-28B (all)
ok   WX-ADV-11: ACS code, source, objective and explanation present
ok   WX-ADV-11: Study link maps/5 points to a real step
ok   WX-ADV-11: the answer (c1) is one of the things that can be selected
ok   WX-ADV-11: 4 distinct choices, each wrong one with its own explanation
ok   WX-ADV-11: every evidence mark exists after the reveal (2 marks)
ok   WX-ADV-11: the reveal points at evidence (marks, a view or a figure)
ok   WX-ADV-11: stem and choices are plain text
ok   WX-INT-05: handbook chapters 3
ok   WX-INT-05: sections exist in FAA-H-8083-28B (all)
ok   WX-INT-05: ACS code, source, objective and explanation present
ok   WX-INT-05: Study link maps/7 points to a real step
ok   WX-INT-05: the answer (c2) is one of the things that can be selected
ok   WX-INT-05: 4 distinct choices, each wrong one with its own explanation
ok   WX-INT-05: every evidence mark exists after the reveal (1 marks)
ok   WX-INT-05: the reveal points at evidence (marks, a view or a figure)
ok   WX-INT-05: stem and choices are plain text
ok   priority chapter 3 (Overview of Aviation Weather Information) contributes to 7 scored questions
ok   priority chapter 11 (Air Masses, Fronts, and the Wave Cyclone Model) contributes to 3 scored questions
ok   priority chapter 12 (Vertical Motion and Clouds) contributes to 2 scored questions
ok   priority chapter 13 (Atmospheric Stability) contributes to 3 scored questions
ok   priority chapter 16 (Mountain Weather) contributes to 3 scored questions
ok   priority chapter 18 (Weather and Obstructions to Visibility) contributes to 11 scored questions
ok   priority chapter 19 (Turbulence) contributes to 6 scored questions
ok   priority chapter 20 (Icing) contributes to 5 scored questions
ok   priority chapter 22 (Thunderstorms) contributes to 10 scored questions
ok   priority chapter 24 (Observations) contributes to 18 scored questions
ok   priority chapter 25 (Analysis) contributes to 4 scored questions
ok   priority chapter 26 (Advisories) contributes to 7 scored questions
ok   priority chapter 27 (Forecasts) contributes to 14 scored questions
ok   priority chapter 28 (Aviation Weather Tools) contributes to 2 scored questions
ok   task mix: 44 choice, 9 token, 3 pick, 1 cell, 1 group; 46 of 58 show a report or a figure to read
ok   WX-FUND-04: parcel from 25/15 reaches its dewpoint at 5450 ft MSL; at 8,000 ft it is 9.2 °C against 4 °C: unstable
ok   WX-FUND-05: 25/15 gives 4,000 ft and the report has FEW040; 28/15 gives 5,200 ft above the airport (the 4.4 trap gives about 3,000)
ok   WX-FUND-06: front 84.8 NM west at 1800Z, at the field 21:23Z; the 2137Z special is the first with a north-west wind (300°), 11 °C colder, PRESRR
ok   WX-FUND-07: warm front 124.2 NM west, at the field about 04:20Z on the 13th
ok   WX-FUND-07: the forecast has rain and lower cloud from 0000Z, hours ahead of the front
ok   WX-CLD-01: lowest broken or overcast layer in B 1753Z is BKN014 (second sky group)
ok   WX-CLD-02: with 4 SM the farthest landmark in sight is the Radio mast at 3 mi
ok   WX-CLD-03: calm, clear, spread 2 °C in the evening; fog in the report ten hours later
ok   WX-CLD-04: fog on an east wind (1 mile, 300 ft); above 15 knots the handbook has it lift into low stratus
ok   WX-CLD-05: VV002 is the only sky group and gives a 200 ft ceiling; LIFR
ok   WX-CLD-06: 3SM OVC008 is IFR by ceiling (3 miles alone is MVFR)
ok   WX-CLD-07: ceiling 1,100 ft, hilltop 1440 ft above the field: top 340 ft in the layer
ok   WX-HAZ-03: the answer names moisture, unstable air and a lifting mechanism
ok   WX-HAZ-04: the line's leading edge reaches the field at 21:20Z; SIGMET 40 NM wide, valid 2 h
ok   WX-HAZ-05: headwind, then downdraft, then tailwind
ok   WX-HAZ-06: pilot report at 9,500 ft MSL, 12 NM west, downdraft east of the ridge; rotor on the lee side at and below the tops
ok   WX-HAZ-07: OVC035 over a 1,450 ft field is 4,950 ft MSL at -5 °C, saturated; the pilot report (6,000 ft, -6 °C, light rime) is inside the layer; every level is below freezing
ok   WX-HAZ-08: nearest level to the ridge tops (5400 to 5800 ft) is 6000 ft: 270° at 35 kt, across the ridge, over 20 kt
ok   WX-HAZ-09: WS015/22035KT is 1,500 ft AGL, 220° at 35 kt, over a calm surface wind
ok   WX-MET-01: 35008KT is 350° true at 8 knots
ok   WX-MET-02: 1153Z is 5:53 AM MDT; read at 6:40 AM it is 47 minutes old
ok   WX-MET-03: between the two reports only the visibility crosses SPECI values (2, 1, 0.5 mile); ceiling 200 to 400 ft crosses none
ok   WX-MET-04: AUTO with CLR means nothing detected at or below 12,000 ft
ok   WX-MET-05: VCTS is the first weather group; the special 44 minutes later has +TSRA
ok   WX-MET-06: M06/M07, calm, clear at 6:53 AM MST: frost
ok   WX-MET-07: 180V250 swings 70° at 12 kt (the group needs 60° and more than 6 kt); up to 70° across runway 18
ok   WX-MET-08: 2 1/2 SM is below the 3 SM of 91.155(d); the 1,100 ft ceiling meets 91.155(c); no picture before the answer
ok   WX-TAF-01: issued 121730Z; valid 1800Z on the 12th to 1800Z on the 13th
ok   WX-TAF-02: 1:00 AM MST on the 13th is 0800Z on the 13th; FM130600 is in force and no PROB or TEMPO covers it
ok   WX-TAF-03: at 2130Z the first group is in force with TEMPO 2220/2223 on top of it
ok   WX-TAF-04: the pass is 14.1 NM (16.2 SM) from KXYZ and 2,650 ft higher: outside the 5 SM a TAF covers
ok   WX-TAF-05: PROB30 1302/1306 is 30 percent, 0200Z to 0600Z on the 13th, 1SM FZRA BR OVC006
ok   WX-TAF-06 (adapted from PAR Q12): 2755-09 at 12,000 ft is 270° true, 55 kt, -9 °C; the 70 kt trap is the 18,000 ft column
ok   WX-TAF-07: 2230Z is after the 1400-2100Z use period; the TAF (to 1800Z on the 10th) still covers it
ok   WX-ADV-01: FL060 is 6,000 ft MSL, 4,550 ft above the field and 1,050 ft above the 4,950 ft cloud base; 20 NM east at 1730Z
ok   WX-ADV-02: both airports VFR; Sierra (mountains obscured) lies across the pass on the route
ok   WX-ADV-03: route, 6,500 ft and 1800Z are all inside Tango (surface to 16,000 ft, 1500Z to 2100Z)
ok   WX-ADV-04: what every Convective SIGMET implies, in the handbook’s words; 31C valid until 2255Z
ok   WX-ADV-05: stamp 2104Z, read 2112Z: 8 min is 3.3 NM at 25 kt; with 15 to 20 min more, 9.6 to 11.7 NM, toward the east
ok   WX-ADV-06: 0900Z is 3:00 AM MDT: no sunlight for a visible image; the infrared fog image has fog on it
ok   WX-ADV-07: the GFA analysis has LIFR at KXYZ and VFR at KXYW, the same as the two reports; VFR from 3.2 NM west of the field
ok   WX-ADV-08: KXYZ is inside the SLGT area of the 1630Z outlook
ok   WX-INT-02: at 2115Z the TEMPO group, the Convective SIGMET and VCTS all apply; from 0000Z the forecast and the 2353Z report are VFR within 3,000 ft and 5 miles
ok   WX-INT-03: the newest KXYZ observation (1418Z) is LIFR and 25 minutes newer than the 1353Z report; Cedar Flats is VFR
ok   WX-INT-04: Tango and Sierra both cover the pass at 1800Z and 6,500 ft; 35 kt across the ridge; a 1,000 fpm downdraft reported
ok   WX-INT-01: VFR or IFR (handbook 3.3.1 lists it among what a briefer needs)
ok   official items: answers B, C, B, C, A match handbook 22.3, 20.3.10, 10.3.3, 5.8.3 and 18.1.1.1.3
ok   WX-FUND-08: strongest wind at B (22 kt, next 1 kt)
ok   pressure/3: strongest wind at A (26 kt, next 13 kt)
ok   WX-FUND-11: the wind at KXYZ comes from 70°
ok   pressure/4: the wind at KXYZ comes from 323°
ok   the arrows turn clockwise and out of the high, counterclockwise and into the low; high up they follow the lines
ok   maps/0 and /1: the cold front is 303 NM west of KXYZ now, 38 NM west 12 hours later, and 211 NM east after 24
ok   pressure/6 and WX-FUND-10: 0.30 inches is 300 ft, 0.40 inches is 400 ft, and lower
ok   WX-ADV-09, -10, -11, WX-INT-05 and WX-FUND-09: the answers fit the handbook
ok   14 lessons, 85 steps
ok   priority chapter 3 is studied in: The big weather maps and the full briefing; Briefings and data age; The flight briefing
ok   priority chapter 11 is studied in: Fronts, clouds and stability
ok   priority chapter 12 is studied in: Fronts, clouds and stability
ok   priority chapter 13 is studied in: Fronts, clouds and stability
ok   priority chapter 16 is studied in: Mountains and turbulence; The flight briefing
ok   priority chapter 18 is studied in: Ceiling, visibility and fog; Mountains and turbulence
ok   priority chapter 19 is studied in: Mountains and turbulence
ok   priority chapter 20 is studied in: Icing
ok   priority chapter 22 is studied in: Thunderstorms
ok   priority chapter 24 is studied in: The airport report: METAR and SPECI; Ceiling, visibility and fog; Pilot reports, radar and satellite; The flight briefing
ok   priority chapter 25 is studied in: Fronts, clouds and stability; The big weather maps and the full briefing; GFA and surface charts
ok   priority chapter 26 is studied in: SIGMETs and AIRMETs; The flight briefing
ok   priority chapter 27 is studied in: TAFs and winds aloft; The big weather maps and the full briefing; The flight briefing
ok   priority chapter 28 is studied in: GFA and surface charts; The flight briefing
ok   metar: has a worked example, a guided attempt and a fresh case (see worked guided fresh)
ok   metar/0: scene report S1.m1753 exists
ok   metar/1: scene report S1.m1753 exists
ok   metar/1: every group to select is on the desk (7 items)
ok   metar/2: scene report S1.s1826 exists
ok   metar/2: the guided answer can be selected (S1.s1826#sky0)
ok   metar/2: evidence marks exist (ok)
ok   metar/2 reveal: scene report S1.s1826 exists
ok   metar/3: scene report S1.m1853 exists
ok   metar/3: the guided answer can be selected (c1)
ok   metar/3: each wrong choice explains itself
ok   metar/3: evidence marks exist (ok)
ok   metar/3 reveal: scene report S1.m1853 exists
ok   ceiling: has a worked example, a guided attempt and a fresh case (worked guided try try fresh try try fresh)
ok   ceiling/0: scene report S2.m1753 exists
ok   ceiling/0: every group to select is on the desk (2 items)
ok   ceiling/1: scene report S2.m1853 exists
ok   ceiling/1: the guided answer can be selected (S2.m1853#sky2)
ok   ceiling/1: evidence marks exist (ok)
ok   ceiling/1 reveal: scene report S2.m1853 exists
ok   ceiling/4: scene report S2.x3 exists
ok   ceiling/4: the guided answer can be selected (S2.x3#vis)
ok   ceiling/4: evidence marks exist (ok)
ok   ceiling/4 reveal: scene report S2.x3 exists
ok   ceiling/6: scene report S4.m1553 exists
ok   ceiling/7: scene report S4.s1631 exists
ok   ceiling/7: the guided answer can be selected (S4.s1631#sky0)
ok   ceiling/7: evidence marks exist (ok)
ok   ceiling/7 reveal: scene report S4.s1631 exists
ok   pressure: has a worked example, a guided attempt and a fresh case (try worked try guided guided try fresh fresh)
ok   pressure/1: every group to select is on the desk (5 items)
ok   pressure/3: the guided answer can be selected (pc#A)
ok   pressure/3: evidence marks exist (ok)
ok   pressure/4: the guided answer can be selected (c1)
ok   pressure/4: each wrong choice explains itself
ok   pressure/4: evidence marks exist (ok)
ok   pressure/6: the guided answer can be selected (c0)
ok   pressure/6: each wrong choice explains itself
ok   pressure/6: evidence marks exist (ok)
ok   pressure/7: the guided answer can be selected (c2)
ok   pressure/7: each wrong choice explains itself
ok   pressure/7: evidence marks exist (ok)
ok   fronts: has a worked example, a guided attempt and a fresh case (worked try guided worked guided worked fresh)
ok   fronts/2: the guided answer can be selected (c2)
ok   fronts/2: each wrong choice explains itself
ok   fronts/2: evidence marks exist (ok)
ok   fronts/4: the guided answer can be selected (S5.s1928#wind)
ok   fronts/4: evidence marks exist (ok)
ok   fronts/6: the guided answer can be selected (c0)
ok   fronts/6: each wrong choice explains itself
ok   fronts/6: evidence marks exist (ok)
ok   storms: has a worked example, a guided attempt and a fresh case (worked worked worked guided see fresh)
ok   storms/1: every group to select is on the desk (2 items)
ok   storms/2: every group to select is on the desk (2 items)
ok   storms/3: the guided answer can be selected (c1)
ok   storms/3: each wrong choice explains itself
ok   storms/3: evidence marks exist (ok)
ok   storms/5: the guided answer can be selected (c3)
ok   storms/5: each wrong choice explains itself
ok   storms/5: evidence marks exist (ok)
ok   mountain: has a worked example, a guided attempt and a fresh case (see guided worked guided fresh)
ok   mountain/1: the guided answer can be selected (c2)
ok   mountain/1: each wrong choice explains itself
ok   mountain/1: evidence marks exist (ok)
ok   mountain/2: every group to select is on the desk (4 items)
ok   mountain/3: the guided answer can be selected (S8.ua)
ok   mountain/3: evidence marks exist (ok)
ok   mountain/4: the guided answer can be selected (c1)
ok   mountain/4: each wrong choice explains itself
ok   mountain/4: evidence marks exist (ok)
ok   icing: has a worked example, a guided attempt and a fresh case (worked try guided fresh)
ok   icing/0: every group to select is on the desk (4 items)
ok   icing/2: the guided answer can be selected (S9.ua)
ok   icing/2: evidence marks exist (ok)
ok   icing/3: the guided answer can be selected (c0)
ok   icing/3: each wrong choice explains itself
ok   icing/3: evidence marks exist (ok)
ok   pirep: has a worked example, a guided attempt and a fresh case (worked guided worked guided fresh)
ok   pirep/0: every group to select is on the desk (5 items)
ok   pirep/1: the guided answer can be selected (c0)
ok   pirep/1: each wrong choice explains itself
ok   pirep/1: evidence marks exist (ok)
ok   pirep/2: every group to select is on the desk (3 items)
ok   pirep/3: the guided answer can be selected (c2)
ok   pirep/3: each wrong choice explains itself
ok   pirep/3: evidence marks exist (ok)
ok   pirep/4: the guided answer can be selected (c3)
ok   pirep/4: each wrong choice explains itself
ok   pirep/4: evidence marks exist (ok)
ok   taf: has a worked example, a guided attempt and a fresh case (worked try guided worked guided fresh)
ok   taf/0: scene forecast group exists
ok   taf/0: every group to select is on the desk (5 items)
ok   taf/1: scene forecast group exists
ok   taf/2: the guided answer can be selected (S11.taf#g2)
ok   taf/2: evidence marks exist (ok)
ok   taf/2 reveal: scene forecast group exists
ok   taf/3: every group to select is on the desk (3 items)
ok   taf/4: the guided answer can be selected (S11.fb0#XYZ@9000)
ok   taf/4: evidence marks exist (ok)
ok   taf/5: the guided answer can be selected (S11.taf2#g1)
ok   taf/5: evidence marks exist (ok)
ok   taf/5 reveal: scene forecast group exists
ok   advisories: has a worked example, a guided attempt and a fresh case (worked try guided see fresh)
ok   advisories/0: every group to select is on the desk (4 items)
ok   advisories/2: the guided answer can be selected (map#sierra)
ok   advisories/2: evidence marks exist (ok)
ok   advisories/4: the guided answer can be selected (c1)
ok   advisories/4: each wrong choice explains itself
ok   advisories/4: evidence marks exist (ok)
ok   maps: has a worked example, a guided attempt and a fresh case (worked try guided worked guided worked fresh worked fresh)
ok   maps/0: every group to select is on the desk (5 items)
ok   maps/2: the guided answer can be selected (c1)
ok   maps/2: each wrong choice explains itself
ok   maps/2: evidence marks exist (ok)
ok   maps/3: every group to select is on the desk (5 items)
ok   maps/4: the guided answer can be selected (pc#st-east)
ok   maps/4: evidence marks exist (ok)
ok   maps/5: every group to select is on the desk (4 items)
ok   maps/6: the guided answer can be selected (c2)
ok   maps/6: each wrong choice explains itself
ok   maps/6: evidence marks exist (ok)
ok   maps/7: every group to select is on the desk (8 items)
ok   maps/8: the guided answer can be selected (c0)
ok   maps/8: each wrong choice explains itself
ok   maps/8: evidence marks exist (ok)
ok   charts: has a worked example, a guided attempt and a fresh case (worked guided try see fresh)
ok   charts/0: every group to select is on the desk (2 items)
ok   charts/1: scene report S4.s1631 exists
ok   charts/1: the guided answer can be selected (c2)
ok   charts/1: each wrong choice explains itself
ok   charts/1: evidence marks exist (ok)
ok   charts/2: scene report S4.s1631 exists
ok   charts/4: the guided answer can be selected (c0)
ok   charts/4: each wrong choice explains itself
ok   charts/4: evidence marks exist (ok)
ok   briefing: has a worked example, a guided attempt and a fresh case (worked guided try guided guided fresh)
ok   briefing/0: scene report S14.m1853 exists
ok   briefing/0: every group to select is on the desk (5 items)
ok   briefing/1: the guided answer can be selected (S14.w1755)
ok   briefing/1: evidence marks exist (ok)
ok   briefing/2: scene report S14.m1853 exists
ok   briefing/3: the guided answer can be selected (S14.tafA#g0)
ok   briefing/3: evidence marks exist (ok)
ok   briefing/4: scene report S14.m1853 exists
ok   briefing/4: the guided answer can be selected (c1)
ok   briefing/4: each wrong choice explains itself
ok   briefing/4: evidence marks exist (ok)
ok   briefing/5: the guided answer can be selected (c2)
ok   briefing/5: each wrong choice explains itself
ok   briefing/5: evidence marks exist (ok)
ok   flight: has a worked example, a guided attempt and a fresh case (see worked guided guided guided guided try)
ok   flight/0: scene report J.m1353 exists
ok   flight/1: scene report J.m1353 exists
ok   flight/1: every group to select is on the desk (5 items)
ok   flight/2: the guided answer can be selected (J.taf2#g1)
ok   flight/2: evidence marks exist (ok)
ok   flight/2 reveal: scene forecast group exists
ok   flight/3: scene report J.m1353 exists
ok   flight/3: the guided answer can be selected (c1)
ok   flight/3: each wrong choice explains itself
ok   flight/3: evidence marks exist (ok)
ok   flight/4: scene report J.m1353 exists
ok   flight/4: the guided answer can be selected (J.taf2#g1)
ok   flight/4: evidence marks exist (ok)
ok   flight/5: scene report J.m1353 exists
ok   flight/5: the guided answer can be selected (c1)
ok   flight/5: each wrong choice explains itself
ok   flight/5: evidence marks exist (ok)
ok   flight/6: scene forecast group exists
ok   metar/2: ceiling 3,000 to 1,200 ft crosses 3,000 and 1,500; visibility 5 to 3 miles does not go below 3
ok   ceiling/0 and /1: SCT012 BKN025 has a 2,500 ft ceiling; FEW009 SCT020 OVC040 has its ceiling in the third group
ok   ceiling/4 and /7: 2SM BKN045 is IFR by visibility; 2SM OVC004 is LIFR by ceiling
ok   fronts/2: 23/8 gives 6,000 ft above the ground
ok   fronts/3 and /4: front 32 NM west at 22 kt reaches the field at 19:28Z; the 1928Z special has the wind shift
ok   fronts/5: the warm front is still 13 NM west at the last report (0553Z)
ok   taf/2: 8:30 PM MDT on the 4th is 0230Z on the 5th; FM050200 applies
ok   taf/5: 6:15 PM MDT on the 4th is 0015Z on the 5th; FM042300 applies
ok   taf/3 and /4: 2000Z uses the first winds aloft block, 0230Z the second
ok   briefing/3: the first group of the amended TAF applies at 2020Z
ok   flight/2: FM161800 applies at 1920Z; BKN025 over Cedar Flats is 3,980 ft MSL, below the 4,100 ft pass
ok   flight/5 and /6: the same briefing gives proceed at 1500Z, update at 1630Z, delay at 1900Z and update at 0000Z
ok   mountain/2 and /4: BKN035 at Cedar Flats is 4,980 ft MSL: above the pass, below the ridge tops
ok   landmark Big hangar: 0.50 SM from the seat in the 3D scene (report scale 0.5 SM)
ok   landmark Water tower: 1.00 SM from the seat in the 3D scene (report scale 1 SM)
ok   landmark Grain elevator: 2.00 SM from the seat in the 3D scene (report scale 2 SM)
ok   landmark Radio mast: 3.00 SM from the seat in the 3D scene (report scale 3 SM)
ok   landmark Wind turbines: 5.00 SM from the seat in the 3D scene (report scale 5 SM)
ok   landmark Power plant stacks: 7.00 SM from the seat in the 3D scene (report scale 7 SM)
ok   landmark Table Butte: 10.00 SM from the seat in the 3D scene (report scale 10 SM)
ok   Departure Hill in the scene: 1437 ft above the field (text says 1440)
ok   Ridge Pass in the scene: 4098 ft MSL (text says 4100)
ok   highest ridge top in the scene: 5801 ft MSL (text says up to 5800)
ok   route through the pass: 27.2 NM
ok   the pass route crosses Sierra; the route around the north end does not
ok   A.m0153: observer on duty at 19:53 local (observer 6 AM to 10 PM)
ok   A.m0153: dewpoint not above temperature
ok   A.m1153: an AUTO report carries no CB or TCU
ok   A.m1153: AUTO at 5:53 local (observer 6 AM to 10 PM)
ok   A.m1153: FG only below 5/8 mile
ok   A.m1153: dewpoint not above temperature
ok   A.taf: forecast periods decode the same way twice (3 groups, 13T12Z to 14T12Z)
ok   A.s1512: observer on duty at 9:12 local (observer 6 AM to 10 PM)
ok   A.s1512: BR only from 5/8 to 6 miles
ok   A.s1512: dewpoint not above temperature
ok   A.m1653: observer on duty at 10:53 local (observer 6 AM to 10 PM)
ok   A.m1653: dewpoint not above temperature
ok   B.m1753: observer on duty at 10:53 local (observer 6 AM to 10 PM)
ok   B.m1753: BR only from 5/8 to 6 miles
ok   B.m1753: dewpoint not above temperature
ok   B.m1853: observer on duty at 11:53 local (observer 6 AM to 10 PM)
ok   B.m1853: BR only from 5/8 to 6 miles
ok   B.m1853: dewpoint not above temperature
ok   B.s1921: observer on duty at 12:21 local (observer 6 AM to 10 PM)
ok   B.s1921: BR only from 5/8 to 6 miles
ok   B.s1921: dewpoint not above temperature
ok   C.m1253: observer on duty at 6:53 local (observer 6 AM to 10 PM)
ok   C.m1253: dewpoint not above temperature
ok   C.m1353: observer on duty at 7:53 local (observer 6 AM to 10 PM)
ok   C.m1353: BR only from 5/8 to 6 miles
ok   C.m1353: dewpoint not above temperature
ok   C.s1418: observer on duty at 8:18 local (observer 6 AM to 10 PM)
ok   C.s1418: BR only from 5/8 to 6 miles
ok   C.s1418: dewpoint not above temperature
ok   C.w1355: an AUTO report carries no CB or TCU
ok   C.w1355: dewpoint not above temperature
ok   D.m1753: observer on duty at 11:53 local (observer 6 AM to 10 PM)
ok   D.m1753: dewpoint not above temperature
ok   D.taf: forecast periods decode the same way twice (3 groups, 22T18Z to 23T18Z)
ok   D.m2053: observer on duty at 14:53 local (observer 6 AM to 10 PM)
ok   D.m2053: dewpoint not above temperature
ok   D.s2137: observer on duty at 15:37 local (observer 6 AM to 10 PM)
ok   D.s2137: dewpoint not above temperature
ok   D.m2353: observer on duty at 17:53 local (observer 6 AM to 10 PM)
ok   D.m2353: dewpoint not above temperature
ok   D: radar image is 8 min old when it is read
ok   E.m1653: observer on duty at 10:53 local (observer 6 AM to 10 PM)
ok   E.m1653: dewpoint not above temperature
ok   E.w1655: an AUTO report carries no CB or TCU
ok   E.w1655: dewpoint not above temperature
ok   E.taf: forecast periods decode the same way twice (1 groups, 09T18Z to 10T18Z)
ok   E.ua: pilot report has place, time and altitude (9500 ft MSL)
ok   E winds aloft XYZ 3000: wind only within 2,500 ft of the station, none within 1,500 ft (2720)
ok   E winds aloft XYZ 6000: wind only within 2,500 ft of the station, none within 1,500 ft (2735+04)
ok   E winds aloft XYZ 9000: wind only within 2,500 ft of the station, none within 1,500 ft (2745-03)
ok   E winds aloft XYZ 12000: wind only within 2,500 ft of the station, none within 1,500 ft (2755-09)
ok   E winds aloft XYZ 18000: wind only within 2,500 ft of the station, none within 1,500 ft (2770-23)
ok   F.m1353: observer on duty at 6:53 local (observer 6 AM to 10 PM)
ok   F.m1353: dewpoint not above temperature
ok   F.m1753: observer on duty at 10:53 local (observer 6 AM to 10 PM)
ok   F.m1753: dewpoint not above temperature
ok   F.ua: pilot report has place, time and altitude (6000 ft MSL)
ok   F winds aloft XYZ 3000: wind only within 2,500 ft of the station, none within 1,500 ft (3310)
ok   F winds aloft XYZ 6000: wind only within 2,500 ft of the station, none within 1,500 ft (3215-06)
ok   F winds aloft XYZ 9000: wind only within 2,500 ft of the station, none within 1,500 ft (3020-11)
ok   G.m1753: observer on duty at 10:53 local (observer 6 AM to 10 PM)
ok   G.m1753: dewpoint not above temperature
ok   G.taf: forecast periods decode the same way twice (5 groups, 12T18Z to 13T18Z)
ok   H.m1053: an AUTO report carries no CB or TCU
ok   H.m1053: AUTO at 4:53 local (observer 6 AM to 10 PM)
ok   H.m1053: dewpoint not above temperature
ok   H.m1753: observer on duty at 11:53 local (observer 6 AM to 10 PM)
ok   H.m1753: dewpoint not above temperature
ok   S1.m1753: observer on duty at 10:53 local (observer 6 AM to 10 PM)
ok   S1.m1753: dewpoint not above temperature
ok   S1.s1826: observer on duty at 11:26 local (observer 6 AM to 10 PM)
ok   S1.s1826: BR only from 5/8 to 6 miles
ok   S1.s1826: dewpoint not above temperature
ok   S1.m1853: observer on duty at 11:53 local (observer 6 AM to 10 PM)
ok   S1.m1853: BR only from 5/8 to 6 miles
ok   S1.m1853: dewpoint not above temperature
ok   S1.w1855: an AUTO report carries no CB or TCU
ok   S1.w1855: dewpoint not above temperature
ok   S2.m1753: observer on duty at 10:53 local (observer 6 AM to 10 PM)
ok   S2.m1753: dewpoint not above temperature
ok   S2.m1853: observer on duty at 11:53 local (observer 6 AM to 10 PM)
ok   S2.m1853: dewpoint not above temperature
ok   S2.s1927: observer on duty at 12:27 local (observer 6 AM to 10 PM)
ok   S2.s1927: dewpoint not above temperature
ok   S2.x1: observer on duty at 13:53 local (observer 6 AM to 10 PM)
ok   S2.x1: dewpoint not above temperature
ok   S2.x2: observer on duty at 14:53 local (observer 6 AM to 10 PM)
ok   S2.x2: BR only from 5/8 to 6 miles
ok   S2.x2: dewpoint not above temperature
ok   S2.x3: observer on duty at 15:53 local (observer 6 AM to 10 PM)
ok   S2.x3: BR only from 5/8 to 6 miles
ok   S2.x3: dewpoint not above temperature
ok   S3.m0253: observer on duty at 20:53 local (observer 6 AM to 10 PM)
ok   S3.m0253: dewpoint not above temperature
ok   S3.m1153: an AUTO report carries no CB or TCU
ok   S3.m1153: AUTO at 5:53 local (observer 6 AM to 10 PM)
ok   S3.m1153: FG only below 5/8 mile
ok   S3.m1153: dewpoint not above temperature
ok   S3.m1553: observer on duty at 9:53 local (observer 6 AM to 10 PM)
ok   S3.m1553: BR only from 5/8 to 6 miles
ok   S3.m1553: dewpoint not above temperature
ok   S4.m1553: observer on duty at 9:53 local (observer 6 AM to 10 PM)
ok   S4.m1553: dewpoint not above temperature
ok   S4.s1631: observer on duty at 10:31 local (observer 6 AM to 10 PM)
ok   S4.s1631: BR only from 5/8 to 6 miles
ok   S4.s1631: dewpoint not above temperature
ok   S5.m1753: observer on duty at 11:53 local (observer 6 AM to 10 PM)
ok   S5.m1753: dewpoint not above temperature
ok   S5.s1928: observer on duty at 13:28 local (observer 6 AM to 10 PM)
ok   S5.s1928: dewpoint not above temperature
ok   S5.m2153: observer on duty at 15:53 local (observer 6 AM to 10 PM)
ok   S5.m2153: dewpoint not above temperature
ok   S6.m1753: observer on duty at 11:53 local (observer 6 AM to 10 PM)
ok   S6.m1753: dewpoint not above temperature
ok   S6.m2353: observer on duty at 17:53 local (observer 6 AM to 10 PM)
ok   S6.m2353: dewpoint not above temperature
ok   S6.m0553: an AUTO report carries no CB or TCU
ok   S6.m0553: AUTO at 23:53 local (observer 6 AM to 10 PM)
ok   S6.m0553: BR only from 5/8 to 6 miles
ok   S6.m0553: dewpoint not above temperature
ok   S7.m2053: observer on duty at 14:53 local (observer 6 AM to 10 PM)
ok   S7.m2053: dewpoint not above temperature
ok   S7.m2153: observer on duty at 15:53 local (observer 6 AM to 10 PM)
ok   S7.m2153: dewpoint not above temperature
ok   S7: radar image is 12 min old when it is read
ok   S8.m1753: observer on duty at 10:53 local (observer 6 AM to 10 PM)
ok   S8.m1753: dewpoint not above temperature
ok   S8.w1755: an AUTO report carries no CB or TCU
ok   S8.w1755: dewpoint not above temperature
ok   S8.ua: pilot report has place, time and altitude (4500 ft MSL)
ok   S8.ua2: pilot report has place, time and altitude (5500 ft MSL)
ok   S8 winds aloft XYZ 3000: wind only within 2,500 ft of the station, none within 1,500 ft (2618)
ok   S8 winds aloft XYZ 6000: wind only within 2,500 ft of the station, none within 1,500 ft (2732-04)
ok   S8 winds aloft XYZ 9000: wind only within 2,500 ft of the station, none within 1,500 ft (2741-10)
ok   S8 winds aloft XYZ 12000: wind only within 2,500 ft of the station, none within 1,500 ft (2750-17)
ok   S9.m1753: observer on duty at 10:53 local (observer 6 AM to 10 PM)
ok   S9.m1753: dewpoint not above temperature
ok   S9.ua: pilot report has place, time and altitude (5000 ft MSL)
ok   S9.ua2: pilot report has place, time and altitude (8500 ft MSL)
ok   S9 winds aloft XYZ 3000: wind only within 2,500 ft of the station, none within 1,500 ft (0310)
ok   S9 winds aloft XYZ 6000: wind only within 2,500 ft of the station, none within 1,500 ft (0215-05)
ok   S9 winds aloft XYZ 9000: wind only within 2,500 ft of the station, none within 1,500 ft (3620-11)
ok   S11.taf: forecast periods decode the same way twice (4 groups, 04T18Z to 05T18Z)
ok   S11.taf2: forecast periods decode the same way twice (3 groups, 04T18Z to 05T18Z)
ok   S11 winds aloft XYZ 3000: wind only within 2,500 ft of the station, none within 1,500 ft (2015)
ok   S11 winds aloft XYZ 6000: wind only within 2,500 ft of the station, none within 1,500 ft (2225+08)
ok   S11 winds aloft XYZ 9000: wind only within 2,500 ft of the station, none within 1,500 ft (2435+02)
ok   S11 winds aloft XYZ 12000: wind only within 2,500 ft of the station, none within 1,500 ft (2545-05)
ok   S11 winds aloft XYW 3000: wind only within 2,500 ft of the station, none within 1,500 ft (2112)
ok   S11 winds aloft XYW 6000: wind only within 2,500 ft of the station, none within 1,500 ft (2330+07)
ok   S11 winds aloft XYW 9000: wind only within 2,500 ft of the station, none within 1,500 ft (2540+01)
ok   S11 winds aloft XYW 12000: wind only within 2,500 ft of the station, none within 1,500 ft (2650-06)
ok   S11 winds aloft XYZ 3000: wind only within 2,500 ft of the station, none within 1,500 ft (2818)
ok   S11 winds aloft XYZ 6000: wind only within 2,500 ft of the station, none within 1,500 ft (2930+03)
ok   S11 winds aloft XYZ 9000: wind only within 2,500 ft of the station, none within 1,500 ft (2942-03)
ok   S11 winds aloft XYZ 12000: wind only within 2,500 ft of the station, none within 1,500 ft (3055-10)
ok   S11 winds aloft XYW 3000: wind only within 2,500 ft of the station, none within 1,500 ft (2916)
ok   S11 winds aloft XYW 6000: wind only within 2,500 ft of the station, none within 1,500 ft (3035+02)
ok   S11 winds aloft XYW 9000: wind only within 2,500 ft of the station, none within 1,500 ft (3045-04)
ok   S11 winds aloft XYW 12000: wind only within 2,500 ft of the station, none within 1,500 ft (3058-11)
ok   S11 winds aloft XYZ 3000: wind only within 2,500 ft of the station, none within 1,500 ft (3212)
ok   S11 winds aloft XYZ 6000: wind only within 2,500 ft of the station, none within 1,500 ft (3320-01)
ok   S11 winds aloft XYZ 9000: wind only within 2,500 ft of the station, none within 1,500 ft (3330-07)
ok   S11 winds aloft XYZ 12000: wind only within 2,500 ft of the station, none within 1,500 ft (3340-14)
ok   S11 winds aloft XYW 3000: wind only within 2,500 ft of the station, none within 1,500 ft (3210)
ok   S11 winds aloft XYW 6000: wind only within 2,500 ft of the station, none within 1,500 ft (3318-02)
ok   S11 winds aloft XYW 9000: wind only within 2,500 ft of the station, none within 1,500 ft (3328-08)
ok   S11 winds aloft XYW 12000: wind only within 2,500 ft of the station, none within 1,500 ft (3338-15)
ok   S14.m1853: observer on duty at 12:53 local (observer 6 AM to 10 PM)
ok   S14.m1853: dewpoint not above temperature
ok   S14.w1755: an AUTO report carries no CB or TCU
ok   S14.w1755: dewpoint not above temperature
ok   S14.taf: forecast periods decode the same way twice (2 groups, 10T18Z to 11T18Z)
ok   S14.ua: pilot report has place, time and altitude (6000 ft MSL)
ok   S14.w1855: an AUTO report carries no CB or TCU
ok   S14.w1855: dewpoint not above temperature
ok   S14.tafA: forecast periods decode the same way twice (2 groups, 10T19Z to 11T18Z)
ok   S14 winds aloft XYZ 3000: wind only within 2,500 ft of the station, none within 1,500 ft (2412)
ok   S14 winds aloft XYZ 6000: wind only within 2,500 ft of the station, none within 1,500 ft (2622+05)
ok   S14 winds aloft XYZ 9000: wind only within 2,500 ft of the station, none within 1,500 ft (2730-01)
ok   S14: radar image is 10 min old when it is read
ok   J.m1353: observer on duty at 7:53 local (observer 6 AM to 10 PM)
ok   J.m1353: dewpoint not above temperature
ok   J.w1355: an AUTO report carries no CB or TCU
ok   J.w1355: dewpoint not above temperature
ok   J.taf: forecast periods decode the same way twice (3 groups, 16T12Z to 17T12Z)
ok   J.taf2: forecast periods decode the same way twice (3 groups, 16T12Z to 17T12Z)
ok   J.ua: pilot report has place, time and altitude (6000 ft MSL)
ok   J winds aloft XYZ 3000: wind only within 2,500 ft of the station, none within 1,500 ft (2410)
ok   J winds aloft XYZ 6000: wind only within 2,500 ft of the station, none within 1,500 ft (2515+03)
ok   J winds aloft XYZ 9000: wind only within 2,500 ft of the station, none within 1,500 ft (2620-03)
ok   71 reports decoded; 13 of them cross the UTC date line (local date differs from the UTC date, or the forecast spans midnight UTC)
ok   data age: observations more than 2 hours old at departure are flagged (a course rule of thumb, labelled as such)
```
