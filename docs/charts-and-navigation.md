# Section 9: Charts and navigation (built from `walkaround/src/nav/`)

Written by `node check-nav.mjs --doc`. Every number below is computed from the fictional region (`src/airspace/region.json`) and checked a second way by check-nav.mjs. The region, its coordinates and its 10° West variation are fictional and for training only.

## The practice leg and the worked example

| Leg | True course | Magnetic course | NM | SM | Reciprocal |
|---|---|---|---|---|---|
| KXYZ to KXYW | 276° | 286° | 27.1 | 31.2 | 096° |
| KXYW to KXYN | 053° | 063° | 30.1 | 34.7 | 233° |

The course is read where the line crosses the drawn meridian nearest its middle (PHAK 16-5). Highest ground under the practice course: 4,270 ft MSL. The Ridge's peak, 5,800 ft, is about 3.8 NM north of the course.

## Maximum elevation figures

Rule (FAA Chart Users' Guide, 9 July 2026, PDF p.12): the highest terrain + 100 ft + 200 ft, or a taller obstacle's top + 100 ft, rounded up to the next 100 ft; printed as thousands and hundreds.

| Quadrant | Highest terrain (ft) | MEF (ft) | Printed |
|---|---|---|---|
| 44.0–44.5°N, 103.0–103.5°W | 3904 | 4300 | 43 |
| 44.0–44.5°N, 102.5–103.0°W | 1952 | 2300 | 23 |
| 44.0–44.5°N, 102.0–102.5°W | 2353 | 2700 | 27 |
| 44.0–44.5°N, 101.5–102.0°W | 2235 | 2600 | 26 |
| 44.0–44.5°N, 101.0–101.5°W | 1662 | 2000 | 20 |
| 44.5–45.0°N, 103.0–103.5°W | 5799 | 6100 | 61 |
| 44.5–45.0°N, 102.5–103.0°W | 5661 | 6000 | 60 |
| 44.5–45.0°N, 102.0–102.5°W | 4081 | 4400 | 44 |
| 44.5–45.0°N, 101.5–102.0°W | 1602 | 2000 | 20 |
| 44.5–45.0°N, 101.0–101.5°W | 1760 | 2100 | 21 |
| 45.0–45.5°N, 103.0–103.5°W | 5195 | 5500 | 55 |
| 45.0–45.5°N, 102.5–103.0°W | 1995 | 2300 | 23 |
| 45.0–45.5°N, 102.0–102.5°W | 5322 | 5700 | 57 |
| 45.0–45.5°N, 101.5–102.0°W | 2042 | 2400 | 24 |
| 45.0–45.5°N, 101.0–101.5°W | 2357 | 2700 | 27 |

## Part 2: the heading ladder of the practice leg

Forecast wind at 6,500 ft 320°T at 30 kt (fictional), 114 KTAS, 10° West, N172AV's fictional deviation card.

| True course | WCA | True heading | Variation | Magnetic heading | Deviation | Compass heading | Groundspeed |
|---|---|---|---|---|---|---|---|
| 276°T | +11° (10.53) | 287°T | +10° (W) | 297°M | +2° | 299°C | 90 kt (90.50) |

The deviation card of N172AV (fictional): for 360 steer 359; for 030 steer 029; for 060 steer 061; for 090 steer 091; for 120 steer 119; for 150 steer 151; for 180 steer 182; for 210 steer 213; for 240 steer 243; for 270 steer 272; for 300 steer 302; for 330 steer 331.

## Part 3: time and fuel of the practice leg

Cruise 6,500 ft, 2500 RPM: 113.5 KTAS (shown 114), 8.90 GPH (shown 8.9), from the 172S cruise table as Section 5 transcribed it (not checked against a handbook page). Climb from 1,450 ft (climb table, still air): 9.1 min, 1.8 gal, 11.6 NM. Start, taxi and runup: 1.3 gal (8 lb, the 172S Section 6 sample).

| | Minutes | Gallons |
|---|---|---|
| Climb | 9.1 | 1.8 |
| Cruise 15.5 NM at 90 kt | 10.33 | 1.533 |
| Taxi | | 1.3 |
| Total | 19.43 | 4.633 |

No reserve here: the reserve rules are Section 11's.

## The saved nav log (Section 11 reads it)

Stored in `localStorage['aviation-academy-navigation-v1'].navlog`. It is worked out from the Study progress each time the page saves (never typed twice). Below, the shape with Parts 1 to 3 done and a 14:05 departure:

```json
{
  "v": 1,
  "updated": "2026-12-14T00:00:00.000Z",
  "leg": {
    "from": "KXYZ",
    "to": "KXYW",
    "via": "Ridge Pass",
    "fictional": true
  },
  "filled": {
    "p1": true,
    "p2": true,
    "p3": true,
    "p4": false
  },
  "plan": {
    "aircraft": "N172AV (fictional)",
    "alt": 6500,
    "rpm": 2500,
    "tas": 114,
    "gph": 8.9,
    "wind": {
      "dir": 320,
      "spd": 30,
      "ref": "T"
    },
    "variation": "10W",
    "deviationCard": "N172AV"
  },
  "tc": 276,
  "nm": 27.1,
  "wca": 11,
  "th": 287,
  "mh": 297,
  "ch": 299,
  "gs": 90,
  "dep": "14:05",
  "rows": [
    {
      "id": "toc",
      "name": "Top of climb, 6,500 ft",
      "toc": true,
      "onChart": true,
      "legNm": 11.6,
      "remNm": 15.5,
      "ete": 9.1,
      "cum": 9.1,
      "eta": "14:14",
      "gal": 1.8,
      "ate": null,
      "ata": null,
      "gsAct": null
    },
    {
      "id": "pass",
      "name": "Highway 26 going through Ridge Pass",
      "toc": false,
      "onChart": true,
      "legNm": 1.6,
      "remNm": 13.9,
      "ete": 1.1,
      "cum": 10.2,
      "eta": "14:15",
      "gal": 0.16,
      "ate": null,
      "ata": null,
      "gsAct": null
    },
    {
      "id": "elevator",
      "name": "The grain elevator, 2.4 NM before Cedar Flats",
      "toc": false,
      "onChart": true,
      "legNm": 11.6,
      "remNm": 2.3,
      "ete": 7.7,
      "cum": 17.9,
      "eta": "14:23",
      "gal": 1.14,
      "ate": null,
      "ata": null,
      "gsAct": null
    },
    {
      "id": "apt:KXYW",
      "name": "Cedar Flats (KXYW)",
      "toc": false,
      "onChart": true,
      "legNm": 2.3,
      "remNm": 0,
      "ete": 1.5,
      "cum": 19.4,
      "eta": "14:24",
      "gal": 0.23,
      "ate": null,
      "ata": null,
      "gsAct": null
    }
  ],
  "actual": null,
  "totals": {
    "ete": 19.3,
    "gal": 4.62,
    "cruiseMin": 10.2,
    "cruiseGal": 1.52,
    "taxi": 1.3,
    "climb": {
      "min": 9.1,
      "gal": 1.8,
      "nm": 11.6
    }
  }
}
```

- `filled`: which Study parts have filled the log (`p4` is the leg flown in Part 4, Stage 3).
- `tc`, `nm`: the student's own Part 1 plotter answers. `wca` to `ch`, `gs`: the Part 2 ladder. `totals`: the student's own Part 3 answers (strings turned into numbers, or null).
- `rows`: in flying order. `legNm`/`remNm` NM, `ete`/`cum` minutes, `eta` local "hh:mm" from `dep`, `gal` gallons on that row.
- Once the leg is flown in Part 4 (`filled.p4`): `ate` (minutes from the row before), `ata` (clock time), `gsAct` (on the grain elevator row: the student's own groundspeed between the two checkpoints), and `actual` = { `ete` minutes takeoff to Cedar Flats, `gs`, `offAtPass` NM (positive = left of the line), `ih` and `nh` the student's headings back to the line and to hold it }. Before Part 4 they are null. With no departure time set, the flight's 14:05 is used for both.
- The region and the airplane are fictional; Section 11 should keep the "not for navigation" label.

## Part 4: the leg as flown

The flight flies the whole-degree heading from Part 2 (287°T, MH 297°M) in a real wind of 330°T at 40 kt (fictional), stronger than the 320°T 30 kt forecast.

| Checkpoint | NM from Aviationary | Minutes after takeoff | Off the course line |
|---|---|---|---|
| Highway 26 through Ridge Pass | 13.2 | 10.41 | 2.00 NM left |
| The grain elevator (after the correction) | 24.8 | 19.16 | 0.44 NM right |
| Cedar Flats | 27.1 | 20.86 | |

Abeam the pass, 2.0 NM off after 13.2 NM: the 1-in-60 rule (PHAK 16-27) gives 9.1°, about 9° (the true angle is 8.6°). The lesson's answer: MH 315°M back to the line (twice the angle: more than the angle off, no more than 90°, as the PHAK says), back on it at 15.6 min, then MH 306°M (the old heading plus the angle). Between the two checkpoints the groundspeed is about 79 kt against the 90 kt planned. (The test's airplane is called abeam at the exact minute; a student's call a little early or late changes these by a little.)

## Part 5: the VOR

AVIATIONARY VOR XYZ, 112.7 MHz (fictional), 0.9 NM east and 0.7 NM south of KXYZ. Radials are magnetic (10° West here). Cedar Flats is on the 287 radial, 28.1 NM out; the Ridge tower on the 263 radial, 8.7 NM out.

The needle (IFH 9-11): the edge of the center circle is 2° off, each dot 2° more, full scale 12° or more. Intercept and track: the 287 radial in the real wind needs MH 303°M at 114 KTAS (a 16.3° correction, groundspeed 85 kt). Only one VOR is used: the brief makes a second one optional, and it was not added.

## Part 6: the diversion to Northfork

The smoke from the fire TFR (3 NM round, surface to 7,500 ft MSL, over Ridge Pass) drops the visibility to 2 SM (fictional), under the 3 SM Class E minimum. The diversion starts 9.2 NM along the leg, over Highway 26.

| True course | Magnetic course | NM | Altitude | KTAS / GPH | WCA | True heading | Magnetic heading | Groundspeed | Minutes | Gallons |
|---|---|---|---|---|---|---|---|---|---|---|
| 017°T | 027°M | 21 (20.97) | 5,500 ft | 114 / 9.1 | -13° (-12.74) | 004°T | 014°M | 95 kt | 13.3 | 2.01 |

Forecast wind 320°T at 30 kt. 5,500 ft follows 14 CFR 91.159 (magnetic course 0° to 179°: odd thousands + 500). Highest ground on the line: 2,532 ft. Northfork (KXYN, fictional): elevation 1,620 ft, CTAF 123.0. KTAS and GPH come from the cruise table between 4,000 and 6,000 ft at 2,500 RPM.

## The Test (40 questions)

30 are on this section's fictional chart and land, 10 on figures of the FAA's Airman Knowledge Testing Supplement (linked at their page, not copied). The spread follows the Study parts, adjusted after reading the FAA's sample questions (2021): Part 1: 7, Part 2: 9, Part 3: 8, Part 4: 6, Part 5: 6, Part 6: 4. The FAA does not publish its real test questions: these are written from the ACS, the FAA sample questions and the handbooks. Each question's numbers are worked out again by check-nav.mjs (section 19); the figure answers were read off the FAA figures.

| # | Part | Study step | ACS | On | Question | Answer |
|---|---|---|---|---|---|---|
| NV-01 | 1 | Obstacles | PA.I.D.K2 | Aviationary | You fly right over the radio tower at 2,500 ft MSL. How far above its top are you? | About 688 ft |
| NV-02 | 1 | Highest figure | PA.I.D.K2 | Aviationary | What does the big blue 61 tell you? | The highest thing in that quadrant, terrain or obstacle, rounded up with margins: 6,100 ft MSL |
| NV-03 | 1 | Latitude and longitude | PA.I.D.K3a | Aviationary | About how many nautical miles north of Aviationary Field is Northfork Municipal? | 21 NM |
| NV-04 | 1 | Worked example | PA.VI.A.K5 | Aviationary | Measure it with the plotter: true course and distance from Aviationary Field to Pine Hollow? | About 244°T, 23 NM |
| NV-05 | 1 | Checkpoints | PA.VI.A.K4c | Aviationary | Which is the best checkpoint just before Cedar Flats? | The grain elevator, 2.4 NM before the field |
| NV-06 | 1 | Latitude and longitude | PA.VI.A.K5 | Figure 26 | Open Figure 26. Counting the ticks, about where is Jamestown Regional (area 4)? | 46°56′N, 98°41′W |
| NV-07 | 1 | Isogonic line | PA.VI.A.K5a | Figure 26 | Open Figure 26. What is the dashed magenta line marked 5°E, and what does it mean for a true course of 090° there? | An isogonic line: variation 5° east, so 085° magnetic |
| NV-08 | 2 | Variation | PA.VI.A.K5a | Aviationary | Which magnetic course goes in the nav log? | 286°M |
| NV-09 | 2 | Wind triangle | PA.VI.A.K5b | Aviationary | Which way do you correct for the wind, and by about how much? | About 11° right |
| NV-10 | 2 | Which north | PA.I.C.K2e | Aviationary | From which north is each wind? | The forecast from true north; the ATIS from magnetic north |
| NV-11 | 2 | Worked example | PA.VI.A.K5a | Aviationary | What compass heading do you steer? | 299° |
| NV-12 | 2 | Wind triangle | PA.VI.A.K5a | Aviationary | What groundspeed do you plan? | About 90 kt |
| NV-13 | 2 | Deviation | PA.VI.A.K2 | Aviationary | What makes the 2° between 300 and 302? | The airplane’s own magnetism: engine, radios and wiring |
| NV-14 | 2 | Predict first | PA.VI.A.K5b | Aviationary | Flying west, nose pointed straight at Ridge Pass, in a north wind. Where do you end up? | South of the pass |
| NV-15 | 2 | Which north | PA.I.C.K2e | Figure 17 | Open Figure 17. DEN at 9,000 ft reads 2321-04. What is the wind, and how do you use it in the wind triangle? | 230° true at 21 kt: use it as it is with the true course |
| NV-16 | 2 | Deviation | PA.VI.A.K2 | Figure 58 | Open Figure 58. What compass heading do you steer? | 116° |
| NV-17 | 3 | Time en route | PA.VI.A.K5c | Aviationary | How long does the cruise part take? | About 10 min |
| NV-18 | 3 | Fuel | PA.I.D.K3c | Aviationary | How much fuel do you plan for the leg, before any reserve? | About 4.6 gal |
| NV-19 | 3 | True airspeed | PA.VI.A.K5d | Aviationary | By the rule of thumb (2% for each 1,000 ft), about what is your true airspeed? | About 113 kt |
| NV-20 | 3 | Fuel | PA.I.D.K3c | Aviationary | Compared with calm air, how much fuel does the leg take? | More |
| NV-21 | 3 | True airspeed | PA.VI.A.K6 | Aviationary | What fuel flow do you plan at 6,500 ft? | About 8.9 GPH |
| NV-22 | 3 | On your own | PA.I.D.K3a | Aviationary | Time and fuel for the leg? | 24 min, 3.4 gal |
| NV-23 | 3 | Time en route | PA.VI.A.K6 | Figure 35 | Open Figure 35. About how long does the leg take? | 1 h 30 min |
| NV-24 | 3 | Fuel | PA.I.D.K3c | Figure 35 | Open Figure 35. About how much fuel does each engine burn on the leg? | 15.2 gal |
| NV-25 | 4 | Cruising altitude | PA.VI.A.K4b | Aviationary | Flying home, Cedar Flats to Aviationary Field: which altitude fits the rule and clears the pass well? | 5,500 ft |
| NV-26 | 4 | Worked example | PA.VI.A.K7 | Aviationary | About how many degrees off the course has the wind pushed you? | About 9° |
| NV-27 | 4 | Worked example | PA.VI.A.K7 | Aviationary | Which headings get you back to the course line, then keep you on it? | 315°M back to the line, then 306°M |
| NV-28 | 4 | Worked example | PA.VI.A.K7 | Aviationary | What groundspeed are you really making? | About 79 kt |
| NV-29 | 4 | Pilotage and dead reckoning | PA.VI.A.K1 | Aviationary | What is that called? | Dead reckoning, checked by pilotage |
| NV-30 | 4 | Cruising altitude | PA.VI.A.K4b | Figure 26 | Open Figure 26. Which cruising altitude fits the rule from Cooperstown to Jamestown? | 4,500 ft |
| NV-31 | 5 | Identify it | PA.VI.B.K1 | Aviationary | What do you do? | Don’t use it: the station is being worked on |
| NV-32 | 5 | The instrument | PA.VI.B.S2 | Aviationary | Over Cedar Flats, with 287 set and the needle centered, which flag shows? | FROM |
| NV-33 | 5 | Intercept and track | PA.VI.B.S3 | Aviationary | Which way do you turn to get back onto the radial? | Right, toward the needle |
| NV-34 | 5 | GPS | PA.VI.B.R3 | Aviationary | The GPS line runs through the TFR. What do you do? | Check the line against the chart and the NOTAMs, and plan around the TFR |
| NV-35 | 5 | The instrument | PA.VI.B.S2 | Figure 28 | Open Figure 28. Which two instruments both put the airplane on the 210 radial? | 2 and 8 |
| NV-36 | 5 | Intercept and track | PA.VI.B.S3 | Figure 26 | Open Figure 26. Eastbound on that airway, the needle centered, what is set and which flag shows? | 087 set, FROM |
| NV-37 | 6 | Worked example | PA.VI.C.S2 | Aviationary | Which magnetic heading do you fly to Northfork? | 014°M |
| NV-38 | 6 | Try it, with clues | PA.VI.C.S2 | Aviationary | Time and fuel to Northfork? | About 13 min, 2.0 gal |
| NV-39 | 6 | Lost procedures | PA.VI.D.S2 | Aviationary | What helps most next? | Climb, then use the VOR or call for help |
| NV-40 | 6 | Worked example | PA.VI.C.S1 | Figure 26 | Open Figure 26. You divert to Barnes County. Which frequency do you announce on, and how high is the field? | 122.8, field elevation 1,402 ft |

## Explore: Plan a route

The route planner works every leg as Part 2 does on paper: the course to a whole degree, the wind correction from the wind triangle, TC + WCA = TH, TH + 10 = MH, then time and fuel from the groundspeed (cruise only; the climb and the taxi are added as in Part 3). check-nav.mjs works the three ready-made routes again a second way (section 20). Saved in `practice.route` (see `walkaround/src/nav/README.md`).

## Sources

- PHAK chapter 11 (performance charts: interpolation 11-20, cruise power setting tables 11-24): https://www.faa.gov/sites/faa.gov/files/13_phak_ch11.pdf
- FAA sample questions, Private Pilot Airplane (2021): https://www.faa.gov/sites/faa.gov/files/training_testing/testing/test_questions/par_questions.pdf
- PHAK chapter 16: https://www.faa.gov/sites/faa.gov/files/18_phak_ch16.pdf
- PHAK glossary: https://www.faa.gov/sites/faa.gov/files/21_phak_glossary.pdf
- FAA Chart Users' Guide (9 July 2026): https://aeronav.faa.gov/user_guide/cug-complete_20260709.pdf
- Private Pilot ACS, FAA-S-ACS-6C: https://www.faa.gov/training_testing/testing/acs/private_airplane_acs_6.pdf
- PHAK chapter 8 (true airspeed, the magnetic compass): https://www.faa.gov/sites/faa.gov/files/10_phak_ch8.pdf
- AIM 7-1-5 (winds aloft, true) and 7-1-10 (ATIS wind, magnetic): https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap7_section_1.html
- AIM 4-3-6 (tower wind, magnetic): https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap4_section_3.html
- Airman Knowledge Testing Supplement FAA-CT-8080-2H (Figures 17, 22, 26, 28, 35 and 58): https://www.faa.gov/sites/faa.gov/files/training_testing/testing/supplements/sport_rec_private_akts.pdf
- AIM 1-1 (VOR identifier, the tone, T-E-S-T, GPS: 1-1-3, 1-1-7, 1-1-11, 1-1-17): https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap1_section_1.html
- AIM 4-1-15 (radar traffic information service, flight following): https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap4_section_1.html
- Instrument Flying Handbook FAA-H-8083-15B, 9-11 (CDI dots): https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/FAA-H-8083-15B.pdf#page=254
- Airplane Flying Handbook chapter 18 (precautionary landing): https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/19_afh_ch18.pdf
- 14 CFR 91.159 (VFR cruising altitudes): https://www.ecfr.gov/current/title-14/section-91.159

## Checks

`node check-nav.mjs`: 260 passed, 0 failed when this file was written.
