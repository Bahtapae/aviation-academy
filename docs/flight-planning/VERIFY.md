# Flight planning: VERIFY notes and CFI review

Written by `walkaround/check-plan.mjs --doc`. Every `VERIFY:` note in the data and the code, and every lesson still waiting for a CFI.

## VERIFY notes (10)

- **planning/data/sources.json fact "nwkraft"**: NWKRAFT is not FAA wording; it is a common instructor memory aid. The NOTAMs item rests on 91.103's 'all available information' and on the PHAK's advice to check NOTAMs (PHAK 2-9). A CFI should confirm the wording.
- **planning/data/sources.json fact "akts-cruise"**: Figure 35's fuel flow column says 'per engine'. This module's sample training aircraft uses it as its fuel flow, because the testing supplement has no cruise table for the Figure 32 airplane.
- **planning/data/sources.json fact "scenario-taxi-climb"**: taxi fuel (1.0 gal) and the 5 minute climb allowance are scenario values; a real airplane's numbers come from its own flight manual.
- **planning/data/aircraft/akts-sample.json cruise**: the table lists fuel flow per engine; this sample aircraft uses it as its fuel flow.
- **planning/data/scenarios/practice-tqe-sux.json.airports.TQE**: Class G at the surface for Tekamah is read from the chart (no Class E surface area symbol around TQE on Figure 78); confirm in Stage 3 with the airspace lesson.
- **planning/data/scenarios/practice-tqe-sux.json.airports.LRJ**: runway 18-36 numbering is from the current Chart Supplement; Figure 78 prints only the longest length (4,600 ft) and RP 18.
- **planning/data/scenarios/practice-tqe-sux.json.route**: checkpoint positions are read off Figure 78 with the fit above (about 0.5 NM); Stage 2 checks them again when the route lesson is built.
- **planning/data/scenarios/practice-tqe-sux.json.fuelPlan**: taxi fuel and the climb allowance are scenario values (the testing supplement has no taxi or climb data for this airplane).
- **planning/data/scenarios/practice-tqe-sux.json.weather**: report formats follow the FAA formats as Section 6 taught them; Stage 3 checks every group against the Aviation Weather Handbook and the AIM when the decoder is built.
- **planning/data/scenarios/practice-tqe-sux.json.notams.0**: NOTAM text format to be checked against the current FAA NOTAM format (AIM 5-1-3) in Stage 3.

## Lessons pending CFI review (15 of 15)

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
