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

## Sources

- PHAK chapter 16: https://www.faa.gov/sites/faa.gov/files/18_phak_ch16.pdf
- PHAK glossary: https://www.faa.gov/sites/faa.gov/files/21_phak_glossary.pdf
- FAA Chart Users' Guide (9 July 2026): https://aeronav.faa.gov/user_guide/cug-complete_20260709.pdf
- Private Pilot ACS, FAA-S-ACS-6C: https://www.faa.gov/training_testing/testing/acs/private_airplane_acs_6.pdf
- Airman Knowledge Testing Supplement FAA-CT-8080-2H (Figure 22): https://www.faa.gov/sites/faa.gov/files/training_testing/testing/supplements/sport_rec_private_akts.pdf

## Checks

`node check-nav.mjs`: 81 passed, 0 failed when this file was written.
