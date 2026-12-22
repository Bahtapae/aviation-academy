# Section 5 videos, module 1 key points: weight, arms, moments and the worksheet

**Pending CFI review.** Checked against the FAA sources below on Dec 21, 2026: Pilot's Handbook of Aeronautical
Knowledge FAA-H-8083-25C (the current edition on faa.gov), chapter 10; Weight and Balance Handbook FAA-H-8083-1B,
chapters 1 and 2; Type Certificate Data Sheet 3A12 Rev. 80 (Cessna 172S); 14 CFR 91.9; and the Private Pilot ACS
FAA-S-ACS-6C (Nov 2023), Area I Task F. The course airplane (1,705 lb at 40.00 in) is fictional. VERIFY every arm,
weight and limit in the POH/AFM and the records of the airplane you fly.

Covers Section 5 lesson 1 (Datum, arm and moment) and the first half of lesson 2 (The loading worksheet).

## Terms (spoken, captioned and defined the same way as the Section 5 lessons)

| Term | Plain words first | Source |
|---|---|---|
| Datum | An imaginary vertical plane every distance is measured from; on the 172S, the lower front face of the firewall | PHAK 10-5; TCDS 3A12 |
| Station | A distance from the datum, in inches; the datum is station 0 | PHAK 10-5 |
| Arm | The distance from the datum to the center of one load; minus if it is ahead of the datum | PHAK 10-4 |
| Moment | Weight times arm, in pound-inches: the turning effect about the datum | PHAK 10-5 |
| Moment index | The moment divided by 1,000 | PHAK 10-5 |
| Basic empty weight | The airplane before you load it: installed equipment, full oil, fuel that cannot be used | PHAK 10-4, 10-5 |
| Ramp weight | Everything on board before engine start | PHAK 10-5 |
| Takeoff weight | Ramp weight minus the fuel for start, taxi and runup | PHAK 10-5 |
| Center of gravity (CG) | The point where the loaded airplane would balance: total moment ÷ total weight | PHAK 10-4, 10-5 |

## Must know

1. Before any flight, check two things: how much the airplane weighs and where it balances. PHAK 10-4; WBH 1-2.
2. Too heavy: longer takeoff run, higher takeoff speed, worse climb, higher stalling speed, structure at risk. PHAK 10-1, 10-2.
3. In many airplanes you cannot fill every seat, the baggage area and the tanks and stay inside the limits. PHAK 10-4.
4. Weight and balance limits are operating limitations: 14 CFR 91.9(a).
5. The method: list the weights, multiply each by its arm, add both columns, divide total moment by total weight. PHAK 10-7, 10-8.
6. Avgas weighs 6 lb per gallon; the worksheet wants pounds. PHAK 10-2.
7. Never average the arms. Use the actual weights of people and bags when they are available. PHAK 10-5, 10-7.
8. Use the empty weight and moment from your own airplane's records, not the handbook's sample. PHAK 10-6.
9. On the checkride: compute weight and balance and correct a loading that is out of limits (PA.I.F).

## VERIFY (POH/AFM and the airplane's records)

- Arms: front seats 37 in, rear seats 73, fuel 48, Baggage Area 1 95, Baggage Area 2 123.
- Start, taxi and runup fuel: 8 lb.
- The course airplane's record: 1,705 lb at 40.00 in, moment index 68.20 (fictional).
- The worked loading: ramp 2,455 lb, takeoff 2,447 lb, moment 105,926 lb-in, CG 43.29 in.

## Videos

| ID | Type | Title | Prepares the student for (Study step) |
|---|---|---|---|
| wb-1-v1 | Why it matters | Under the maximum, and still not safe | The whole section: weight and CG are two separate checks |
| wb-1-v2 | Key terms | Datum, arm, moment: the words on the worksheet | Lesson 1 steps 1 and 2; the column names of lesson 2 step 1 |
| wb-1-v3 | How it works | Why distance counts as much as weight | Lesson 1 steps 2 to 5 (pilot, rear seats, a bag, the load ahead of the datum); lesson 2 step 2 |
| wb-1-v4 | Watch it done | A whole worksheet, one row at a time | Lesson 2 steps 1, 2, 4 and 5 |
| wb-1-v5 | Mistakes and recap | Five slips that give you the wrong CG | Lesson 2 steps 4 and 5 |

The airplane is the site's own 3D 172S; the worksheet, arms and results are the same data the Study steps use
(`walkaround/src/wb/data.js`), so the numbers match what a student sees after pressing Study.
