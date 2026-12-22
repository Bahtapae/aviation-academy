# Section 5 videos, module 5 key points: climb, cruise, fuel and the go or no-go decision

**Pending CFI review.** Checked against the FAA sources below on Dec 21, 2026: Pilot's Handbook of Aeronautical
Knowledge FAA-H-8083-25C (the current edition on faa.gov), chapters 10 and 11; 14 CFR 91.103 and 91.151; and the
Private Pilot ACS FAA-S-ACS-6C (Nov 2023), Area I Task F. Table values are the ones Study uses: a third-party copy of
the Cessna 172S Section 5 tables. VERIFY them in the POH/AFM of the airplane you fly.

Covers Section 5 lessons 7 (Climb and cruise) and 8 (The departure decision).

## Terms (spoken, captioned and defined the same way as the Section 5 lessons)

| Term | Plain words first | Source |
|---|---|---|
| Rate of climb | Height gained each minute, in feet per minute | PHAK 11-7, 11-8 |
| Climb gradient | Height gained for each nautical mile over the ground | PHAK 11-7 (angle of climb) |
| VX | Best angle of climb: the most height in the shortest distance | PHAK 11-7 |
| VY | Best rate of climb: the most height in the shortest time | PHAK 11-8 |
| True airspeed (KTAS) | How fast you really move through the air | PHAK 11-23 |
| Groundspeed | True airspeed plus or minus the wind | PHAK 11-9 |
| Fuel flow (GPH) | Gallons burned each hour | PHAK 11-9, 11-23 |
| Range | How far you can fly | PHAK 11-9 |
| Endurance | How long you can fly | PHAK 11-9 |
| Reserve fuel | Fuel you plan not to use | 14 CFR 91.151 |

## Must know

1. A ridge is a question of feet per mile, not feet per minute. Gradient = rate × 60 ÷ groundspeed. PHAK 11-7.
2. A tailwind makes the climb shallower over the ground; a headwind makes it steeper. PHAK 11-7.
3. The time, fuel and distance to climb table counts from sea level: subtract the row for the height you start from. PHAK 11-22, 11-23.
4. A headwind cuts range but not endurance. PHAK 11-9.
5. VFR fuel: enough to reach the first point of intended landing and then fly 30 minutes by day, 45 at night. 14 CFR 91.151(a). A legal minimum, not a plan.
6. The decision: weight, CG and baggage; pressure altitude and temperature; the distance, corrected; the margin; then compare with the runway. ACS PA.I.F; 14 CFR 91.103.
7. Off the edge of the table, or with a value missing: there is no answer yet. Do not guess and do not stretch the numbers.
8. After any change, check everything again.

## VERIFY

- Climb at 4,000 ft and 20 °C: 555 ft/min at 73 kt. 63 kt over the ground gives 529 ft/NM; 83 kt gives 401 ft/NM. Study uses the indicated climb speed as the true airspeed, so the real gradient is a little lower (PHAK 8-9: true airspeed rises with altitude); video 3 says so.
- Climb from 2,000 to 6,000 ft: 7 minutes, 1.4 gallons, 9 NM.
- Cruise at 6,000 ft and 2,500 RPM: 114 KTAS, 9.0 GPH. 120 NM at 100 kt: 1.2 hours, 10.8 gallons.
- The decision: 4,600 ft pressure altitude, 30 °C, 2,859 ft; 4,289 ft with the margin; 3,668 ft with the margin at 10 °C; 3,800 ft of runway (made up).
- The 50% margin is this course's planning rule, not an FAA number.

## Videos

| ID | Type | Title | Prepares the student for (Study step) |
|---|---|---|---|
| wb-5-v1 | Why it matters | The ridge, the wind and the fuel | Lesson 7 step 1; lesson 8 |
| wb-5-v2 | Key terms | Rate, gradient, range, endurance | Lesson 7 steps 1 and 6 |
| wb-5-v3 | How it works | From the tables to the ridge and the fuel | Lesson 7 steps 2 to 5 |
| wb-5-v4 | Watch it done | Go or no go: one whole departure | Lesson 8 steps 1 to 7 |
| wb-5-v5 | Mistakes and recap | Five last mistakes, and all of Section 5 | Lesson 7 step 6; lesson 8 steps 7 to 9; the Test |

The tables and the decision steps are the same data the Study steps use (`walkaround/src/wb/data.js`), so the numbers
match what a student sees after pressing Study.
