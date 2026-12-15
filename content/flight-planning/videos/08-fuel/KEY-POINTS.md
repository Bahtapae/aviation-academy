# Module 8 key points: Fuel planning

**Pending CFI review.** Checked against the FAA sources below on Dec 15, 2026: the eCFR text of 14 CFR 91.151; PHAK
FAA-H-8083-25C (2023) chapters 2, 7 and 16; AC 20-105C, Reciprocating Engine Power-Loss Accident Prevention and Trend
Monitoring (12/18/23); the testing supplement FAA-CT-8080-2H, Figures 32 and 35. The trip's numbers are the practice
scenario's, worked out by the site's own fuel code (walkaround/src/plan/expect.js, `fuelPlan`), the same numbers the
Step 8 tank gauge shows.

## Terms

| Term | Plain words first | FAA wording and source |
|---|---|---|
| Usable fuel | The fuel the engine can actually get | Plan with usable fuel only. AC 20-105C 6.2.1; the sample airplane's main tanks: 44 gal usable (testing supplement Figure 32) |
| Unusable fuel | Fuel left in the tanks that the engine can't use | "fuel in the tanks that due to the design of the tank cannot be used by the engine(s)"; "should not be considered as usable fuel when planning a flight". AC 20-105C 6.2.1 |
| Fuel burn | How many gallons an hour the engine uses | Fuel = time × the rate of burn. PHAK 16-12. The rate comes from the cruise table for the power setting (Figure 35: 11.5 gal/h in this scenario) |
| Fuel reserve | Fuel you plan to still have when you land | 30 minutes at normal cruising speed by day, 45 at night. 14 CFR 91.151(a) |
| Fuel exhaustion | No fuel left on board | "fuel exhaustion (no fuel on board the aircraft)". AC 20-105C 6.1 |
| Fuel starvation | Fuel on board, but not reaching the engine | "Fuel starvation (fuel on board the aircraft but not supplied to the engine)". AC 20-105C 6.1; the AFH notes power can often come back by selecting another tank (Airplane Flying Handbook FAA-H-8083-3C, 13-34) |
| Mixture | The fuel-to-air setting of the engine | "Leaning the mixture decreases fuel flow, which compensates for the decreased air density at high altitude." PHAK 7-9 |
| Fuel sump and drains | The low points of the fuel system, where water and dirt settle | "Fuel samples should be drained and checked visually for water and contaminants"; "Never take off until all water and contaminants have been removed." PHAK 7-27. Not taught on the site's Step 8 page; the video adds it (see Must know 10) |

## Must know

1. 14 CFR 91.151(a): no VFR flight may begin unless, considering wind and forecast weather, there is enough fuel to fly to
   the first point of intended landing and then, at normal cruising speed, at least 30 minutes more by day or 45
   minutes at night.
2. The legal reserve is the minimum, not the target: a personal reserve is one of your personal minimums. PHAK 2-8.
3. Plan with usable fuel only. AC 20-105C 6.2.1.
4. Fuel burn depends on the power setting and the mixture: use the fuel flow from the chart for the planned power
   setting (testing supplement Figure 35); leaning decreases fuel flow (PHAK 7-9).
5. Exhaustion (no fuel on board) and starvation (fuel on board, not reaching the engine) together "can be attributed to
   more than half of all engine power-loss accidents". AC 20-105C 6.1. Both are preventable with planning and fuel
   management.
6. Check the fuel visually before every flight: "Do not depend solely on the accuracy of the fuel quantity gauges.
   Always visually check the fuel level in each tank during the preflight inspection, and then compare it with the
   corresponding fuel quantity indication." PHAK 7-26. AC 20-105C 6.2.1: fuel gauge accuracy varies widely; when the
   tanks aren't full, measure in a way that doesn't rely on the gauges alone, such as a calibrated dipstick.
7. Include start, taxi and climb fuel: "When estimating consumption you must plan for cruise flight as well as startup and
   taxi, and higher fuel burn during climb."
   PHAK 16-12; the PHAK's worked example adds 5 minutes for the climb (16-21).
8. In flight, compare the fuel used at each checkpoint with the plan and decide early if it doesn't match. The private
   pilot test lists "unplanned fuel/power consumption" as a risk and asks you to recalculate fuel reserves in flight.
   ACS PA.VI.A.R3, PA.I.D.S4.

9. "The safest course of action is to depart with each fuel tank filled to capacity." When that isn't practical (fuel
   availability, performance, weight and balance), measure the usable fuel with something that does not rely entirely
   on the gauges, such as a pre-calibrated dipstick. AC 20-105C 6.2.1. Certification rules require fuel gauges to be
   accurate only when they read "empty". PHAK 7-26.
10. Sumps and drains: "The fuel strainer should be drained before each flight. Fuel samples should be drained and checked
    visually for water and contaminants." Water can freeze and block fuel lines in cold weather, or reach the carburetor
    and stop the engine in warm weather. "Never take off until all water and contaminants have been removed." PHAK 7-27.

## The practice trip (scenario data, the site's fuel code)

| Part | Fuel |
|---|---|
| Start and taxi | 1.0 gal (scenario allowance, VERIFY) |
| Climb, 5 min | 1.0 gal (scenario allowance, VERIFY) |
| Decatur, Lakeport, Sergeant Bluff, Sioux Gateway | 1.2 + 1.2 + 0.5 + 0.2 = 3.1 gal at 11.5 gal/h, groundspeed 148 knots |
| Trip | 5.0 gal |
| Day reserve, 30 min × 11.5 gal/h | 5.8 gal (5.75) |
| Required | 10.8 gal |
| On board (main tanks full, usable) | 44 gal; about 39 gal left at landing; no fuel stop needed |
| What if: 20 knots more headwind | trip 5.5 gal; still about 38.5 gal left |
| What if: only 10.8 gal on board and 5 knots more headwind | about 5.7 gal left at landing: less than the 5.8 gal reserve, so the flight may not begin that way |

## VERIFY and simplifications

- Taxi fuel and the climb allowance are scenario values (the testing supplement has no taxi or climb data for this
  airplane).
- Figure 35's fuel flow column says "per engine"; this module's sample airplane uses it as its fuel flow (the site's
  existing VERIFY).
- The tank drawn in the 3D scenes is a picture: the gauge numbers come from the site's tank gauge, not the 3D model.
