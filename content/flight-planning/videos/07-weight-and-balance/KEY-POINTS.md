# Module 7 key points: Weight and balance on the 3D 172

**Pending CFI review.** Checked against the FAA sources below on Dec 15, 2026. Every number the videos show comes from the
practice scenario and the FAA sample airplane of FAA-CT-8080-2H (labeled "Sample training aircraft"), never from a POH.

## Terms (spoken, captioned and defined the same way in the lessons and checks)

| Term | Plain words first | FAA wording and source |
|---|---|---|
| Datum | The zero point every distance is measured from | "an imaginary vertical plane or line from which all measurements of arm are taken. The datum is established by the manufacturer." PHAK 10-5 |
| Arm | How far an item sits from the datum, in inches | "the horizontal distance in inches from the reference datum line to the CG of an item"; plus if aft of the datum, minus if forward. PHAK 10-4 |
| Moment | Weight times arm: how hard an item tips the airplane | "the product of the weight of an item multiplied by its arm. Moments are expressed in pound-inches." PHAK 10-5 (the lessons write lb-in) |
| Center of gravity (CG) | The balance point of the loaded airplane | "the point about which an aircraft would balance if it were possible to suspend it at that point." PHAK 10-4 |
| CG limits | The most forward and most aft places the CG may be | "the specified forward and aft points within which the CG must be located during flight." PHAK 10-5 |
| CG envelope | The shape of every weight and CG the airplane may fly at | The lesson's name for the sample airplane's limits drawn as a graph (Figure 32 limits, Figure 33 moment limits); PHAK 10-6 calls the safe zone the CG range |
| Basic empty weight | The airplane before anyone or anything is loaded | "the standard empty weight plus the weight of optional and special equipment that have been installed." PHAK 10-4. The sample airplane: 2,015 lb, oil included (AKTS Fig 32) |
| Useful load | Everything you can add | "the weight of the pilot, copilot, passengers, baggage, usable fuel, and drainable oil. It is the basic empty weight subtracted from the maximum allowable gross weight." PHAK 10-5 |
| Maximum weight (maximum gross weight) | The heaviest the airplane may be | "the maximum authorized weight of the aircraft and all of its equipment as specified in the TCDS." PHAK 10-5; the example on 10-7 says "maximum gross weight". Sample airplane: 2,950 lb (AKTS Fig 32) |
| Moment index | A moment divided by 100 (or 1,000) to keep numbers small | "a moment divided by a constant such as 100, 1,000, or 10,000." PHAK 10-5. The sample tables print moment/100 (AKTS Fig 32, 33) |

## Must know

1. Moment = weight x arm; CG = total moment / total weight. PHAK 10-6 (Figure 10-3), 10-7 (Computational Method, steps 1-4).
2. The datum is the manufacturer's reference point; arms are measured from it in inches, plus aft and minus forward. PHAK 10-4, 10-6.
3. Never exceed maximum weight. Overloading gives a higher takeoff speed, a longer takeoff run, a reduced rate and angle of climb, a higher stalling speed and a longer landing roll (the full list is on PHAK 10-2). "If not properly loaded, the initial indication of poor performance usually takes place during takeoff." PHAK 10-2.
4. Forward CG: the airplane stalls at a higher speed and needs higher elevator forces (PHAK 5-44); beyond the forward limit it can be difficult or impossible to flare for landing (PHAK 10-3). Aft CG: less stable (PHAK 5-44); tail heavy loading "reduces the capability to recover from stalls and spins" and gives very light control forces (PHAK 10-3).
5. Avgas weighs 6 lb per gallon; oil 7.5 lb per gallon (PHAK 10-5, standard weights). Use actual weights when you have them (PHAK 10-5).
6. The CG moves as fuel burns, so check takeoff and landing. In most small airplanes the wing tanks are near the CG and burning fuel has little effect (PHAK 10-3). The ACS asks the applicant to determine if the weight and balance "remains within limits during all phases of flight" (ACS PA.I.F.S1).
7. Weight shift: weight shifted / total weight = change of CG / distance the weight is shifted. PHAK 10-10 to 10-11. Moving weight changes the total moment, not the total weight.
8. If the CG is out of limits after loading, relocate items before flight; a tail heavy airplane gets heavy passengers in forward seats; often you must reduce fuel or baggage. PHAK 10-3 to 10-4.
9. Part 91 does not require a written computation before each flight, but 91.9 requires the PIC to comply with the flight manual's operating limits, which include weight and balance. PHAK 10-4; 14 CFR 91.9(a).
10. Use the specific airplane's own weight and balance records: the sample loading problems are for guidance only and "each aircraft must be treated separately." PHAK 10-6 to 10-7. The module's numbers are FAA sample data, labeled "Sample training aircraft."
11. An airplane can be inside the CG limits and still overloaded; another can be out of CG limits without exceeding the useful load. PHAK 10-7.

## The practice scenario's numbers (what the TEACH shots show)

From planning/data/scenarios/practice-tqe-sux.json and the sample airplane (FAA-CT-8080-2H Figures 32 and 33):

| Row | Weight | Arm | Moment |
|---|---|---|---|
| Empty airplane (oil included) | 2,015 lb | 77.12 in | 155,400 lb-in |
| Front seats: you 180 + Maya 140 | 320 lb | 85 in | 27,200 lb-in |
| Rear seats: Sam | 175 lb | 121 in | 21,175 lb-in |
| Baggage: 35 + 20 + 15 | 70 lb | 140 in | 9,800 lb-in |
| Main tanks: 44 gal x 6 | 264 lb | 75 in | 19,800 lb-in |
| **Takeoff** | **2,844 lb** | **82.06 in** | **233,375 lb-in** |
| Burn 4 gal (24 lb) | | | |
| **Landing** | **2,820 lb** | **82.12 in** | **231,575 lb-in** |

Limits at the takeoff weight: 80.96 to 84.95 in; at the landing weight 80.70 to 85.01 in. Maximum weight 2,950 lb.

## Memory aids
- The seesaw (PHAK Figures 10-3 and 10-4): a 50 lb weight 100 in from the fulcrum is balanced by 100 lb at 25 in plus 50 lb at 50 in: 2,500 + 2,500 = 5,000.
- "Weight times arm is moment; moment over weight is CG."

## VERIFY
- None for this module's facts. The "CG envelope" name is the lesson's; the PHAK's own words are "CG range" and "CG limits".
