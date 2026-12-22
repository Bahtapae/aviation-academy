# Section 5 videos, module 3 key points: pressure altitude and density altitude

**Pending CFI review.** Checked against the FAA sources below on Dec 21, 2026: Pilot's Handbook of Aeronautical
Knowledge FAA-H-8083-25C (the current edition on faa.gov), chapter 11, pages 11-1 to 11-20, and the Private Pilot ACS
FAA-S-ACS-6C (Nov 2023), Area I Task F. Table values are the ones Study uses: a third-party copy of the Cessna 172S
Section 5 tables. VERIFY them in the POH/AFM of the airplane you fly.

Covers Section 5 lesson 4 (Pressure and density altitude).

## Terms (spoken, captioned and defined the same way as the Section 5 lessons)

| Term | Plain words first | Source |
|---|---|---|
| Standard atmosphere | An agreed, average day: 15 °C and 29.92 inHg at sea level, about 2 °C and 1 inHg less per 1,000 ft | PHAK 11-2 |
| Altimeter setting | Today's pressure, from the weather report | PHAK 11-3 |
| Pressure altitude | Your height on the standard scale: what the altimeter reads with 29.92 set | PHAK 11-3 |
| Density altitude | Pressure altitude corrected for temperature: how high the airplane feels | PHAK 11-3, 11-4 |
| Outside air temperature | The temperature the tables use, in °C | PHAK 11-20 |
| Humidity | Water vapor in the air; it thins the air, and no chart includes it | PHAK 11-5 |
| Performance | What the airplane can do: runway, climb, range | PHAK 11-5 |

## Must know

1. Thin air means less engine power, less propeller thrust and less lift. PHAK 11-2, 11-4.
2. Air gets thinner with lower pressure (including altitude), higher temperature and more moisture. PHAK 11-4, 11-5.
3. Pressure altitude = field elevation + (29.92 − altimeter setting) × 1,000. PHAK 11-3.
4. Setting above 29.92: pressure altitude is below the field elevation. Setting below 29.92: it is above. PHAK 11-3.
5. Standard temperature = 15 °C − 2 °C per 1,000 ft. Warmer than that: density altitude is above pressure altitude. PHAK 11-2, 11-4.
6. The density altitude chart: temperature up to the pressure altitude line, then straight across. PHAK 11-20.
7. The 172S takeoff and landing tables ask for pressure altitude and temperature, not density altitude and not field elevation. PHAK 11-21; table VERIFY.
8. Work out the takeoff distance before every flight, however long the runway is. PHAK 11-16, 11-19.

## VERIFY

- 3,000 ft pressure altitude, 2,550 lb, total over 50 ft: 2,080 ft at 10 °C; 2,513 ft at 35 °C (interpolated between 30 and 40 °C).
- Worked example: 5,000 ft field, 30.12 inHg, 30 °C: pressure altitude 4,800 ft, standard 5.4 °C, density altitude about 7,560 ft.
- The quick check of 120 ft per °C above standard is a common rule of thumb, not an FAA number.

## Videos

| ID | Type | Title | Prepares the student for (Study step) |
|---|---|---|---|
| wb-3-v1 | Why it matters | Same runway, thinner air | Lesson 4 step 6; lesson 5 step 8 |
| wb-3-v2 | Key terms | Pressure altitude and density altitude | Lesson 4 step 1 |
| wb-3-v3 | How it works | What thins the air, and how to measure it | Lesson 4 steps 1, 3 and 6 |
| wb-3-v4 | Watch it done | A hot afternoon at 5,000 feet | Lesson 4 steps 2, 3 and 4 |
| wb-3-v5 | Mistakes and recap | Five ways to get the air wrong | Lesson 4 steps 3 to 6 |

The density altitude chart and the tables are the same data the Study steps use (`walkaround/src/wb/data.js`), so the
numbers match what a student sees after pressing Study.
