# Flight planning: VERIFY notes and CFI review

Written by `walkaround/check-plan.mjs --doc`. Every `VERIFY:` note in the data and the code, and every lesson still waiting for a CFI.

## VERIFY notes (20)

- **planning/data/sources.json fact "nwkraft"**: NWKRAFT is not FAA wording; it is a common instructor memory aid. The NOTAMs item rests on 91.103's 'all available information' and on the PHAK's advice to check NOTAMs (PHAK 2-9). A CFI should confirm the wording.
- **planning/data/sources.json fact "akts-cruise"**: Figure 35's fuel flow column says 'per engine'. This module's sample training aircraft uses it as its fuel flow, because the testing supplement has no cruise table for the Figure 32 airplane.
- **planning/data/sources.json fact "scenario-taxi-climb"**: taxi fuel (1.0 gal) and the 5 minute climb allowance are scenario values; a real airplane's numbers come from its own flight manual.
- **planning/data/sources.json fact "fig78-graticule"**: line positions read by eye from the FAA figure; the page’s helper meridians are drawn parallel to the printed 96°30′ W line.
- **planning/data/sources.json fact "fig78-route-airspace"**: boundary crossings read by eye from the FAA figure (about 0.3 NM). A pilot checks a current sectional.
- **planning/data/sources.json fact "fig78-mefs"**: MEF digits and quadrangle edges read by eye from the FAA figure.
- **planning/data/sources.json fact "fig78-obstacles"**: obstacle numbers and positions read by eye from the FAA figure; heights above ground are printed for three of the five.
- **planning/data/sources.json fact "phak-chain-example"**: the PHAK reads the variation as 6.30°E and then uses 7°E; this page copies the PHAK’s own numbers.
- **planning/data/sources.json fact "da-rule"**: the 120 ft per °C approximation comes from this module's brief; the FAA handbooks show the chart (PHAK Figure 11-4, testing supplement Figure 8), not this formula. A CFI should confirm that teaching it as a cross-check is acceptable.
- **planning/data/sources.json fact "akts-fig37-example"**: following the printed curves of Figure 37 gives 1,115 ft and 1,763 ft for this example, 35 and 63 ft more than the printed answer. The FAA's own red example line leaves the temperature section about 30 ft below the 4,000 ft curve at 25 °C (measured at 1,298 ft on the distance scale); from that point the weight, wind and obstacle sections give 1,089 and 1,716 ft, within 20 ft of the printed answer. The module grades chart readings with ±75 ft.
- **planning/data/sources.json fact "xwind-sample-none"**: no demonstrated crosswind exists in the FAA sample data (Figures 32 to 40 checked). The brief asked for a comparison with the sample aircraft's demonstrated crosswind; this module shows the personal limit instead and says why.
- **planning/data/sources.json fact "fb-interpolate"**: the PHAK and AIM describe the FB groups but do not print a worked interpolation; halfway interpolation is the common practice taught with the E6B and should be confirmed by a CFI.
- **planning/data/aircraft/akts-sample.json cruise**: the table lists fuel flow per engine; this sample aircraft uses it as its fuel flow.
- **planning/data/scenarios/practice-tqe-sux.json.airports.LRJ**: runway 18-36 numbering is from the current Chart Supplement; Figure 78 prints only the longest length (4,600 ft) and RP 18.
- **planning/data/scenarios/practice-tqe-sux.json.route**: checkpoint positions read off Figure 78 by eye (about 0.3 NM). Rechecked in build stage 2 on the full-size picture: Decatur and Sergeant Bluff sit on the course line, Lakeport about 2.2 NM right of it.
- **planning/data/scenarios/practice-tqe-sux.json.route.plotter**: the plotter scale and the north line come from measuring the FAA picture. A plotter on this picture reads the course about 0.4° less and the distance about 1% longer than the engine's numbers from the airports' coordinates; both stay inside the grading tolerances (±2°, ±1 NM).
- **planning/data/scenarios/practice-tqe-sux.json.route**: towns read off Figure 78 (yellow patch or small circle) by eye; Sergeant Bluff's label sits over its roads, and no yellow patch is visible at the figure's resolution.
- **planning/data/scenarios/practice-tqe-sux.json.route**: each boundary crossing (toChart) read by eye from Figure 78; distances along the route are worked out from them.
- **planning/data/scenarios/practice-tqe-sux.json.fuelPlan**: taxi fuel and the climb allowance are scenario values (the testing supplement has no taxi or climb data for this airplane).
- **planning/data/scenarios/practice-tqe-sux.json.weather**: the made-up reports follow the formats in AIM 7-1-28 (METAR, TAF), AIM 7-1-18 (PIREP), AIM 7-1-6 (G-AIRMET) and PHAK Figure 13-9 (FB); a CFI should confirm the practice package reads as realistic.

## Lessons pending CFI review (53 of 53)

- Step 1, `brief-mission`: Your mission
- Step 1, `brief-map`: The whole flight on the chart
- Step 1, `brief-nwkraft`: NWKRAFT: what 14 CFR 91.103 asks before every flight
- Step 2, `risk-imsafe`: IMSAFE: are you fit to fly?
- Step 2, `risk-pave`: PAVE: four places risk comes from
- Step 2, `risk-minimums`: Your personal minimums
- Step 2, `risk-check`: Check yourself: name the risk
- Step 7, `wb-learn-moment`: Weight × arm = moment
- Step 7, `wb-learn-cg`: Total moment ÷ total weight = CG
- Step 7, `wb-learn-limits`: The envelope: maximum weight and the CG limits
- Step 7, `wb-learn-fuel`: Fuel is weight: 6 pounds a gallon
- Step 7, `wb-learn-landing`: Landing: the CG after the fuel burns
- Step 7, `wb-load`: Load the airplane
- Step 7, `wb-work`: Work it yourself: weight, moment and CG
- Step 7, `wb-fix`: Fix it: out of limits
- Step 4, `route-draw`: Draw the course line
- Step 4, `route-plotter`: Measure with the plotter
- Step 4, `route-checkpoints`: Pick checkpoints
- Step 4, `route-airspace`: Airspace along the route
- Step 4, `route-terrain`: Terrain, obstacles and MEFs
- Step 4, `route-altitude`: Pick a cruising altitude
- Step 5, `nav-wind`: The wind triangle
- Step 5, `nav-chain`: From true course to compass heading
- Step 5, `nav-variation`: Variation: east is least, west is best
- Step 5, `nav-deviation`: Deviation and the compass card
- Step 5, `nav-time`: Time, distance and fuel per leg
- Step 5, `nav-log`: Fill in the navigation log
- Step 5, `nav-e6b`: The E6B flight computer (optional)
- Step 8, `fuel-parts`: Where the fuel goes
- Step 8, `fuel-reserve`: The legal reserve and yours
- Step 8, `fuel-whatif`: What if the headwind is stronger?
- Step 8, `fuel-check`: Check your fuel plan
- Step 6, `perf-pa`: Pressure altitude
- Step 6, `perf-da`: Density altitude
- Step 6, `perf-daviz`: Same airplane, two days
- Step 6, `perf-wind`: Wind on the runway
- Step 6, `perf-xwind`: Crosswind and your limit
- Step 6, `perf-read`: Reading a performance graph
- Step 6, `perf-takeoff`: Takeoff at Tekamah, runway 33
- Step 6, `perf-landing`: Landing at Sioux Gateway, runway 31
- Step 6, `perf-check`: Check your performance numbers
- Step 3, `wx-metar`: Read the METAR and TAF
- Step 3, `wx-cockpit`: See it from the seat
- Step 3, `wx-mins`: VFR weather minimums
- Step 3, `wx-aloft`: Winds and temperatures aloft
- Step 3, `wx-hazards`: AIRMETs, SIGMETs and PIREPs on the route
- Step 3, `wx-gonogo`: Go or no-go
- Step 9, `ap-cs`: Read the Chart Supplement
- Step 9, `ap-pattern`: The traffic pattern and the 45° entry
- Step 9, `ap-freq`: Build your frequency card
- Step 9, `ap-notam`: Read the NOTAMs and catch the gotcha
- Step 9, `ap-tfr`: TFRs on the route
- Step 9, `ap-check`: Check your airport plan
