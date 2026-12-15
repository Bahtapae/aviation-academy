# fp-sample: style sample, mini "Why it matters" (weight and balance)

**Pending CFI review.**

| Field | Value |
|---|---|
| ID | fp-sample (the 20-second style sample; not one of the 50 videos) |
| Module | 7, Weight and balance on the 3D 172 |
| Type | Video 1, Why it matters (mini) |
| Target length | 0:20, including the end card |
| Narration | 37 words in 3 lines (14.5 s of speech) |
| Version | v1 (Dec 15 2026): real voice, music, sound effects, captions, TEACH shot and end card; the two SCENE shots are placeholder cards until the AI clips exist |

## Narration and sources

| Line | Words (captions show exactly these) | Source |
|---|---|---|
| n1 | Every bag and every passenger changes how your airplane flies. | PHAK (FAA-H-8083-25C, 2023), ch. 10, p. 10-2: "Any item aboard an aircraft that increases the total weight is undesirable for performance", and the CG's "location depends on the distribution of weight in the aircraft". p. 10-3: "Placement of baggage and cargo items determines the CG location. The assignment of seats to passengers can also be used as a means of obtaining a favorable balance." |
| n2 | Load it wrong, and the balance point moves outside the safe range. | PHAK ch. 10, p. 10-2: "The CG is a point at which the aircraft would balance if it were suspended at that point" (the balance point), and the "CG range is certified for an aircraft by the manufacturer" (the safe range). p. 10-3: the fore and aft limits are those "beyond which the CG should not be located for flight". |
| n3 | In this module, you'll load the plane yourself and see exactly where the line is. | No fact: it says what Module 7 does (the student loads the sample airplane on the CG envelope). |

Plain words first: the full videos name the official terms (center of gravity, CG limits, CG envelope) the first time
they are used. This 20-second sample only shows the look and sound, so it stays in plain words.

## Shot list

The cut points are the brief's 6, 13 and 18 s; each cut is a 0.5 s dissolve centred on it.

| # | Type | On screen | Length in the edit | Narration | Sound |
|---|---|---|---|---|---|
| 1 | SCENE | 0:00 to 0:06. Sunrise on the ramp: the airplane, the pilot loading the duffel, two passengers bringing the carry-on and the backpack (prompt S1 in PROMPTS.md) | 6.25 s, from 0.3 s into the clip | n1 at 0.70 to 5.40 s | Wind, music |
| 2 | TEACH | 0:06 to 0:13. The CG envelope demo `cg-tail`: the people are loaded and the dot sits inside the envelope; the three bags slide into the baggage area one by one; as the carry-on goes in, the dot crosses the aft limit, turns red, and "Outside the CG limits" appears | 7.5 s | n2 at 6.38 to 10.78 s; the word "outside" lands at about 9.06 s, the moment the dot turns red (9.06 s) | A soft click as each bag lands (7.95, 9.65 and 11.45 s), music |
| 3 | SCENE | 0:13 to 0:18. The airplane lifting off smoothly into a clear sky (prompt S2) | 5.5 s, from 0.3 s into the clip | n3 at 12.55 to 17.93 s (starts 0.45 s before the cut) | Engine from 12.75 s, music swells |
| 4 | End card | 0:18 to 0:20. Aviationary end card | 2.25 s (2 s after the dissolve) | none | Music resolves |

## TEACH shot: demo `cg-tail`

- Page: `planning/demo/?demo=cg-tail` (plays live and loops; `&rec=1` is the frame-exact mode the recorder uses).
  Code: `walkaround/src/plan/demo/cg.js`, the module's own `envelopeSVG` from `wbviz.js` with scale numbers hidden,
  and `loadTotals` and `checkEnvelope` from `calc.js`.
- Data: Fix-it challenge `fx-tail` "Tail heavy" in `planning/data/scenarios/practice-tqe-sux.json` (pilot 140 lb in a
  front seat, Jordan 200 lb and Alex 200 lb in the rear seats, 20 gal in the main tanks; duffel 50 lb, carry-on 40 lb,
  backpack 30 lb in the baggage area) and `planning/data/aircraft/akts-sample.json`, labelled "Sample training
  aircraft".
- The sample airplane's numbers are the FAA's: Airman Knowledge Testing Supplement FAA-CT-8080-2H (2018), Figure 32,
  p. 2-29 (empty weight 2,015 lb, moment/100 1,554; front seats arm 85, rear seats 121, baggage 140, main tanks 75;
  CG limits 77.0 to 85.7 in at 2,475 lb or less, 77.5 to 85.7 in at 2,525 lb, 82.1 to 84.7 in at 2,950 lb).
- What the module's calculator gives (none of these numbers is on screen, because the narration says none):

| Loaded | Weight | CG | Aft limit at that weight | Dot |
|---|---|---|---|---|
| People and fuel | 2,675 lb | 84.00 in | 85.35 in | Inside (green) |
| + duffel | 2,725 lb | 85.03 in | 85.23 in | Inside (green) |
| + carry-on | 2,765 lb | 85.82 in | 85.14 in | Outside (red) |
| + backpack | 2,795 lb | 86.40 in | 85.06 in | Outside (red) |

- Timing inside the shot: bags start sliding at 1.3, 3.0 and 4.8 s and take 0.9 s each; the dot first crosses the
  aft limit at 3.31 s (9.06 s in the video).
- On screen: "Weight and balance", "CG envelope", "Sample training aircraft", the training-only label, axis titles
  ("Weight, lb", "CG, inches aft of datum", "Maximum weight"), "Within limits", "Outside the CG limits", and the loading
  list (Pilot, Jordan, Alex, Duffel bag, Carry-on, Backpack, with their stations).

## VERIFY

None in the narration. Open: the commercial licence of the Higgsfield plan used for the SCENE clips (STYLE.md
section 14).
