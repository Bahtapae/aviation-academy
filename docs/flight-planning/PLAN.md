# Plan a Complete Flight: build plan

Section 11 of the course (`course.js` id `planning`). Built from saz's brief of Dec 14, 2026 (kept word for word in the
project files as `flight-planning/brief.md`; that brief is the spec). This file says what gets added, how it fits the
site, and what worries me. It is written before the code and updated at the end of each stage.

## What I read first

- **The repo.** A static site on GitHub Pages. Each 3D section is an app: source in `walkaround/src/<app>/`, a page
  template `walkaround/<app>.html`, and a `walkaround/build-<app>.mjs` that bundles it with esbuild into
  `<section>/index.html`. Pages share the studio look in `assets/studio-app.css` (dark navy, glass cards, Inter Tight
  for headings, B612 for text, magenta for the one main action). Progress is kept in `localStorage`, one key per
  section, `aviation-academy-<id>-v1`, which the course page (`assets/course.js`) reads to show progress.
  Browser tests are Playwright scripts in `tests/` that serve the repo through request routing (`tests/guided-lib.cjs`).
- **The 3D Cessna.** The walkaround (Explore the Cessna, `walkaround/src/app.js`) is not touched. Section 5 already
  has a loading scene built for exactly this job: `walkaround/src/wb/scene.js` puts the Blender Cessna 172S on the
  ramp with a loading layer (four people, three bags, fuel in both wing tanks, glowing seat and baggage zones, camera
  views) and reports clicks (`pickAt`). This module reuses it as is.
- **The vault.** The brief's Obsidian vault is on saz's computer; the standing rule for this project is to work in
  the cloud and not use that folder, so I did not open it. I read the vault copy kept in the repo
  (`vault/Ground School/`): `03 Learning Design` (visual next to words, worked examples for beginners that fade,
  questions before teaching, feedback that explains), `S-19 Paper and hand calculation before the app`, and
  `Legal requirement, guidance, or rule of thumb` (every fact is labeled legal, guidance or rule of thumb). Those
  rules shape the module.

## Where things go

| What | Where |
|---|---|
| The page (built) | `planning/index.html`, `planning/app/*.js` (code split: the 3D loads only when Step 7 opens) |
| Data (read by the page at run time) | `planning/data/` |
| Source | `walkaround/src/plan/` |
| Page template and build | `walkaround/plan.html`, `walkaround/build-plan.mjs` (`node build-plan.mjs` from `walkaround/`) |
| Calculation tests | `tests/planning-calc.mjs` (`node tests/planning-calc.mjs`, no browser) |
| Data checks | `walkaround/check-plan.mjs` (sources exist, every lesson flagged, expected answers recomputed, VERIFY list) |
| Browser test | `tests/planning.cjs` (`CHROME=/usr/bin/google-chrome node tests/planning.cjs`) |
| Docs | `docs/flight-planning/PLAN.md` (this), `SCENARIO-FORMAT.md`, `VERIFY.md` (written by `check-plan.mjs --doc`) |

**Why the data is fetched, not bundled:** the CFI flag must be clearable lesson by lesson. With the data in
`planning/data/lessons.json`, a reviewer edits one line on GitHub (`"cfi": "pending"` to `"cfi": "reviewed"`) and the
live site changes with no rebuild. The same goes for tolerances and scenarios. The calc tests and the data check read
the same files.

**Why ES modules with code splitting** (the other sections bundle one IIFE): the brief asks that the 3D load lazily.
Steps 1 to 6 and 8 to 10 never download three.js or the airplane; Step 7 imports its 3D chunk the first time it opens.

## Files and components

`walkaround/src/plan/`
- `calc.js`: the calculation engine. Pure functions, no DOM. Wind triangle (WCA, TH, GS), the heading chain
  (TC, TH, MH, CH), time, distance and fuel per leg and in total, pressure altitude, ISA temperature, density altitude,
  headwind and crosswind components, weight, moment and CG (takeoff and landing after burn), the CG envelope test,
  VFR cruising altitude check (91.159), fuel reserve (91.151), unit conversions. The brief's formulas, written as given.
- `grade.js`: the grading engine. Compares an answer with the expected one using `planning/data/tolerances.json`;
  carry-forward (an answer that is right from the student's own earlier numbers counts, and the first mistake stays
  flagged); likely-cause checks (each a named wrong method the engine can compute, for example "variation applied the
  wrong way" or "arm used as the moment"); a lesson link for every result.
- `store.js`: progress per scenario and per step in `aviation-academy-planning-v1` (`{v:1, scenarios:{id:{steps:{}}},
  minimums, ...}`), the course page's pattern.
- `main.js`, `shell.js`: the page shell. Header with the back link, the always-visible notice "Training only. Not for
  actual flight planning or navigation.", the 10-step rail, the NWKRAFT tracker, routing by hash (`#/1` ... `#/10`,
  plus sub-pages like `#/7/fix`), keyboard focus on step change, phone layout.
- `ui.js`: shared pieces. Sources link and drawer, "Pending CFI review" badge, legal/guidance/rule-of-thumb tags,
  multiple-choice and number-entry questions that call the grading engine and show expected, entered, likely cause and
  the lesson link.
- `steps/brief.js` (Module 1), `steps/risk.js` (Module 2: IMSAFE, PAVE and its sorting game, the personal minimums
  builder, the graded check), `steps/wb.js` (Module 7: Learn, Load the airplane, Work it yourself, Fix it),
  `steps/later.js` (the steps of later stages say what they will teach and when).
- `wbviz.js`: the envelope chart (SVG, live dot, fuel-burn line), the balance beam, the loading table, the verdict.
- `wb3d.js`: the lazy 3D driver for Step 7 (imports three.js and `../wb/scene.js`; mount, unmount, show a loading,
  glow the drop spots, project a seat to the screen, find the seat under the pointer). Without WebGL it hosts the 2D
  seat map from `walkaround/src/fallback3d.js`.
- Build stage 2: `steps/route.js` (Module 4: the chart, the course line, the plotter, the graded measurements,
  checkpoints, airspace along the line, the side view and the cruising altitude), `steps/navlog.js` (Module 5: the
  wind triangle with a close-up of its tip, the heading chain on the PHAK's worked example, the paper navigation log,
  the E6B), `steps/fuel.js` (Module 8: the tank gauge, the legal and personal reserve lines, the what-if sliders, the
  graded fuel plan). Shared by them: `chartview.js` (the sectional as one pan-and-zoom SVG in the FAA picture's own
  pixels; the full-size picture loads when zoomed in), `plotter.js` (a plotter drawn at chart scale: NM ruler and a
  full-circle protractor read at a meridian's north end), `navspec.js` (what Steps 4, 5 and 8 grade, field by field,
  with the likely causes and the exact lesson spot each one links to), `glossary.js` (tap or hover cards for terms),
  `e6b.js` and `e6bmath.js` (Section 9's E6B, imports switched, starting on this trip's numbers).
  Mistake links: every graded field and cause names a lesson and a `data-spot` inside it; `#/n/page?l=lesson&s=spot`
  scrolls to that spot and lights it. The browser test opens every one of them.
- `fixit.js`: the Fix it model. A loading is `{seat:{person:'pilot'|'front'|'rearL'|'rearR'|'off'}, bag:{id:'baggage'|'off'},
  fuel:{mainGal, auxGal}}`; one change = one person moved, one bag in or out, or one tank changed. `solve()` lists every
  fix with the fewest changes (fuel in whole gallons, grouped into ranges), so each challenge's par is checked, not typed.
- Build stage 3: `steps/weather.js` (Module 3: METAR and TAF tap decoders with the TAF on a timeline, the cockpit view,
  the 91.155 box, winds aloft interpolated into the navigation log, the G-AIRMET and PIREP on the route map, the graded
  go/no-go), `steps/perf.js` (Module 6: pressure and density altitude with Figure 8, wind components, the Figure 40 and
  37 chart reader, the graded check), `steps/airports.js` (Module 9: the Chart Supplement decoder for the three airports,
  Tekamah's diagram inside the pattern with the 45° entry flown, the frequency card, NOTAMs on a timeline, the TFR on
  the map, the graded check with the gotcha and the runway 35 re-plan). Shared by them: `wxdecode.js` (pure decoders:
  METAR, TAF and its periods, FB groups and interpolation, PIREP, NOTAM, AIM 7-1-7 categories), `wxspec.js` (what Steps 3
  and 9 grade, with causes and lesson spots), `cockpit.js` (the per-pixel cockpit picture: perspective ground and cloud
  deck, haze by Koschmieder's relation, distance marks, landmarks drawn 4 times their size), `perfcharts.js` (the FAA
  graphs digitized as curves; `readChart` follows them like a pencil), `perfspec.js`, `chartreader.js` (the draggable
  reader on the FAA picture), `worksheet.js` (the shared paper worksheet), `hints.js` (the hint ladder: three levels per
  graded step, each costs a point, saved with the step).
- Build stage 4: `steps/fly.js` (Module 10: the VFR flight plan on FAA Form 7233-4 graded box by box, opening and
  closing it and flight following, "Fly your plan" replaying the student's own heading and leg times through the real
  wind beside a ghost on the correct heading, the thunderstorm diversion graded on accuracy and speed) with `flyspec.js`;
  `capgen.js` (a capstone and a seed become a whole scenario: winds, temperatures, altimeter, weights, fuel, the reports,
  the NOTAMs with one gotcha; seeded, so a seed always gives the same flight; the engine works every answer out again),
  `capspec.js` (what each capstone task grades, built from the Steps' own specs), `extra.js` (the capstone runner and
  results, the checkride, the kneeboard card with its print view, the logbook). Data: `capstones.json`, Figure 80.

`planning/data/`
- `sources.json`: every document, chapter or page, edition and link. Every fact in the module points at an id here.
- `lessons.json`: every lesson with its title, step, ACS codes, sources and `"cfi": "pending"`.
- `tolerances.json`: headings 2°, distances 1 NM, times 1 min, fuel 0.5 gal, weights 5 lb, CG 0.2 in (the brief's
  starting values), plus moment and altitude tolerances, explained in the file.
- `aircraft/akts-sample.json`: the "Sample training aircraft".
- `scenarios/practice-tqe-sux.json`: the practice scenario. Format in `SCENARIO-FORMAT.md`.
- `risk.json`: Module 2's IMSAFE and PAVE cards, the sorting items, the minimums fields and their legal floors.
- `glossary.json` (stage 2): every term card: `{term, def, lesson, cite[], aka?}`; each `lesson` must exist.
- `airspace.json` (stage 2): what each class asks of a VFR pilot (radio contact, clearance, transponder, ADS-B Out),
  each with its 14 CFR or AIM fact.
- `vfrmins.json` (stage 3): the 14 CFR 91.155(a) table for airplanes (rows by class and altitude, day and night) and the
  surface-area floor; Step 3 draws and grades from it. `check-plan.mjs` checks it against the engine's fallback.
- `supplement.json` (stage 3): the Chart Supplement entries for TQE and LRJ (current Chart Supplement North Central,
  Oct 29 to Dec 24, 2026) and SUX (testing supplement Figure 79, 2018), each item with its plain-English meaning.
- `hints.json` (stage 3): for Steps 2 to 9, a nudge, the idea and a worked example with different numbers, plus the
  cost per level.
- `charts/perf-akts.json` (stage 3): Figures 40 and 37 digitized (curves, reference lines, the FAA example) and Figure 8
  (density altitude) with its altimeter table. Pictures in `planning/img/`.

## The sample aircraft (and why it is a composite)

All aircraft numbers come from the FAA Airman Knowledge Testing Supplement for Sport Pilot, Recreational Pilot,
Remote Pilot, and Private Pilot (FAA-CT-8080-2H, 2018, still the edition the FAA lists):
- Weight and balance: Figures 32 and 33 (empty weight 2,015 lb, moment/100 1,554; front seats arm 85, rear seats
  arm 121, baggage arm 140, main tanks arm 75 (44 gal), auxiliary tanks arm 94 (19 gal); CG limits 77.0 to 85.7 in at
  2,475 lb or less, 77.5 to 85.7 at 2,525 lb, 82.1 to 84.7 at 2,950 lb, the maximum).
- Cruise true airspeed and fuel flow: Figure 35 (65% power).
- Later: density altitude (Figure 8), crosswind (Figure 36), takeoff and landing (Figures 37, 38, 40).

The testing supplement does not describe one complete airplane: Figures 32 and 33 are tables for one airplane,
Figure 35 is a power table whose fuel flow column says "per engine", and the takeoff and landing charts are for other
weights. The module says so on screen: the "Sample training aircraft" is built from the FAA's sample charts, and it is
not a Cessna 172. The 3D Cessna is only the stage for loading people and bags.

## How the 3D model is reused

Step 7 imports `walkaround/src/wb/scene.js` (Section 5's loading scene) and drives it with its own API: `setLoading`
for who sits where, the bags and the fuel level; `highlight` to make the valid drop spots glow while something is
dragged; `pickAt` to find the seat or the baggage area under the pointer when it is dropped; `view` for the camera;
`setLabel` for the name tags. Two additive changes to `scene.js`, both off unless a page asks for them, so Section 5
and the walkaround are unchanged (Section 5's page was not rebuilt):
1. `pause(true)` stops drawing while Step 7 is closed (the scene stays loaded, so going back is instant).
2. A `bounds` option: a page can hand the scene its own open area for the camera (`{x, y, w, h}`); Section 5 leaves it
   out and keeps its old layout.
No Cessna facts are taught in the 3D; the station ruler and datum (Section 5's 172 numbers) stay hidden here.
Without WebGL, Step 7 still works: a 2D seat map stands in for the airplane (drag onto it, or use each chip's menu),
with a Retry 3D button; the table, the envelope, the worksheet, Fix it and all graded questions work as before.

## Practice scenario

Tekamah, Nebraska (TQE) to Sioux Gateway, Sioux City, Iowa (SUX), alternate Le Mars, Iowa (LRJ), on the testing
supplement's sectional excerpt (Figure 78) and Chart Supplement excerpt for SUX (Figure 79). About 40 NM, true course
about 346°. The isogonic line on Figure 78 is 3°E. Weather and NOTAMs are made up for training and say so. The
"chart date, not current" label is on every chart.

## Stage plan

1. **Stage 1:** this plan, shell and routing for all 10 steps, notice, sources, CFI flags, scenario format and the
   practice scenario, full calc engine and tests, grading engine, Modules 1, 2 and 7.
2. **Stage 2 (built):** Modules 4 (route), 5 (navlog and E6B), 8 (fuel), glossary cards, mistake-to-lesson links.
3. **Stage 3 (built):** Modules 3 (weather, cockpit view), 6 (performance), 9 (airports, NOTAMs, airspace, the
   gotcha), hint ladder.
4. **Stage 4 (built):** Module 10 (file and fly, replay, diversion), four capstones, randomization, results, checkride
   mode, kneeboard, logbook, night look, motion, final QA, Section 11 on the course page.

## What worries me

1. **The sample airplane is a composite** (above). Fuel flow from a table that says "per engine" is the biggest
   stretch. It is labeled, carries a `VERIFY:` note, and the report lists it.
2. **No climb or taxi fuel data** in the testing supplement for this airplane. Scenario values for taxi and climb fuel
   are scenario givens, labeled "scenario value, not FAA data" with a `VERIFY:` note. The PHAK says to plan for start,
   taxi and climb (PHAK 16-12), which is what the module teaches.
3. **NWKRAFT is not FAA wording.** 14 CFR 91.103 lists the items; the acronym is an instructor memory aid. It is
   labeled that way with a `VERIFY:` note for the CFI.
4. **Chart and Chart Supplement dates.** Figure 78's chart date is not printed; the testing supplement is from 2018.
   Figure 79 (SUX) matches it. For TQE and LRJ there is no Chart Supplement excerpt in the testing supplement, so the
   scenario uses what Figure 78 prints, and notes where the current Chart Supplement (October 2026) differs.
5. **A heavier airplane on a 172 picture.** The sample airplane's maximum weight is 2,950 lb with arms like 121 and 140
   in; a 172 is smaller. The page says the model is a stage and keeps the 172's station ruler hidden.
6. **The vault on saz's computer was not read** (standing rule); the repo copy was.
7. **The plotter on a picture.** Figure 78 is a scan with its own small distortions. A plotter on the picture reads
   the course about 0.4° less and the distance about 1% longer than the engine's numbers from the airports'
   coordinates. Grading uses the engine's numbers with the brief's tolerances (±2°, ±1 NM), which a careful reading on
   the picture meets. The protractor is a full circle numbered so the meridian's north end reads the course directly;
   a real plotter uses a half circle with two rows of numbers (the lesson says so).
8. **Reading figures by eye.** Where a value comes from reading an FAA chart (not a table), the expected answer uses a
   tolerance wide enough for a careful reader, and the lesson says the value was read from the chart.
9. **No demonstrated crosswind in the FAA sample data** (Figures 32 to 40 checked). The brief asked to compare the
   crosswind with it; Step 6 compares it with the student's personal limit instead and says why (`VERIFY:` note).
10. **Figure 37's own example** does not quite follow its printed curves (1,115 / 1,763 ft by the curves against the
   printed 1,080 / 1,700). Grading uses ±75 ft for chart readings; the test checks the example both ways.
11. **Made-up weather, NOTAMs and TFR.** They follow the AIM and PHAK formats and say "made up" on every page. Real FB
   forecasts come for a fixed list of stations; the practice one is shown for Sioux City without checking that list.
   Interpolating winds aloft halfway between levels is common practice but not printed in the PHAK or AIM (`VERIFY:`).
12. **Two Chart Supplement editions.** TQE and LRJ come from today's Chart Supplement (the testing supplement has no
   page for them); SUX comes from the 2018 Figure 79, because Figure 78 and the rest of the trip are 2018. Today's SUX
   diagram shows runway 18-36 where 2018 had 17-35; the page says so.
13. **The cockpit view is a drawing.** Haze follows Koschmieder's relation (physics, labeled as such, not an FAA rule);
   the landmarks are drawn four times their size so they can be seen fading, and the page says so.
14. **Capstone 4 is on Figure 80 with no isogonic line.** Its 12° east comes from the variation the Chart Supplement
   prints for the Montrose and Cones VORs (`VERIFY:`); a real flight reads a current sectional.
15. **Invented NOTAMs.** The capstones' NOTAMs follow the AIM 5-1-3 shape and keywords but are made up, with no NOTAM
   numbers (`VERIFY:`). The checkride's pass mark (80% of the plan and 6 of 8 questions) is this module's, not the FAA's.
