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

The deviation card of N172AV (fictional): for 360 steer 359; for 030 steer 028; for 060 steer 058; for 090 steer 088; for 120 steer 119; for 150 steer 151; for 180 steer 182; for 210 steer 213; for 240 steer 243; for 270 steer 272; for 300 steer 302; for 330 steer 331.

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
- `rows`: in flying order. `legNm`/`remNm` NM, `ete`/`cum` minutes, `eta` local "hh:mm" from `dep`, `gal` gallons on that row; `ate`, `ata`, `gsAct` stay null until Part 4.
- The region and the airplane are fictional; Section 11 should keep the "not for navigation" label.

## Sources

- PHAK chapter 16: https://www.faa.gov/sites/faa.gov/files/18_phak_ch16.pdf
- PHAK glossary: https://www.faa.gov/sites/faa.gov/files/21_phak_glossary.pdf
- FAA Chart Users' Guide (9 July 2026): https://aeronav.faa.gov/user_guide/cug-complete_20260709.pdf
- Private Pilot ACS, FAA-S-ACS-6C: https://www.faa.gov/training_testing/testing/acs/private_airplane_acs_6.pdf
- PHAK chapter 8 (true airspeed, the magnetic compass): https://www.faa.gov/sites/faa.gov/files/10_phak_ch8.pdf
- AIM 7-1-5 (winds aloft, true) and 7-1-10 (ATIS wind, magnetic): https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap7_section_1.html
- AIM 4-3-6 (tower wind, magnetic): https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap4_section_3.html
- Airman Knowledge Testing Supplement FAA-CT-8080-2H (Figures 22, 35 and 58): https://www.faa.gov/sites/faa.gov/files/training_testing/testing/supplements/sport_rec_private_akts.pdf

## Checks

`node check-nav.mjs`: 138 passed, 0 failed when this file was written.
