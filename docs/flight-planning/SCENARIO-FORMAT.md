# Scenario format (Plan a Complete Flight)

Training only. Not for actual flight planning or navigation.

Every scenario is one JSON file in `planning/data/scenarios/`. The page fetches it at run time, so a fix to a scenario
needs no rebuild. `walkaround/check-plan.mjs` checks every file in that folder (see "What the data check enforces").
The practice scenario `practice-tqe-sux.json` is the worked example of everything below.

Rules that apply to every field:
- **No live data.** Weather, NOTAMs and TFRs are frozen, made up for training, and say so (`weather.fictional: true`).
- **Every fact points at a source.** A `facts` list holds ids from `planning/data/sources.json`. A fact the scenario
  invents (a taxi fuel value, a forecast) has kind `scenario` there, so the page labels it "scenario value".
- **Unsure means `verify`.** Any object may carry `"verify": "VERIFY: ..."`. The data check collects every one into
  `docs/flight-planning/VERIFY.md`, and the page shows it.
- **The expected answers are not typed in by hand.** `expected` must equal what the calculation engine works out
  (`walkaround/src/plan/expect.js`). Change an input, run `node walkaround/check-plan.mjs`, and copy the engine's
  numbers it prints if they differ.

## Top level

| Key | Type | What it is |
|---|---|---|
| `id` | string | File name without `.json`. Progress is stored under this id. |
| `v` | number | Format version, `1`. |
| `kind` | string | `practice` now; `capstone` in Stage 4. |
| `title` | string | Shown in the header and on the briefing. |
| `trainingOnly` | string | Exactly `Training only. Not for actual flight planning or navigation.` |
| `difficulty` | `{level, of, name}` | For example `{1, 4, "Practice"}`. |
| `acs` | string[] | ACS task element codes the scenario practices, for example `PA.I.D.K1`. |
| `facts` | string[] | Source fact ids for the scenario as a whole (chart, testing supplement figures). |
| `mission` | object | The briefing (below). |
| `aircraft` | string | File name in `planning/data/aircraft/`, for example `akts-sample`. |
| `chart` | object | The sectional excerpt (below). |
| `airports` | object | Keyed by identifier: departure, destination, alternate (below). |
| `route` | object | Course, variation, checkpoints (below). |
| `cruise` | object | `altitude` (ft MSL), `altimeter` (in Hg), `wind {dir, kt}` (true, knots), `tempC`, `how` (how they were found), and (stage 2) `options[]` (the altitudes Step 4 offers, thousands plus 500) and `optionsNote`. |
| `load` | object | The planned loading (below). |
| `fuelPlan` | object | `taxiGal`, `climbMin`, `fact`, `verify` (scenario values when the FAA source has none). |
| `weather` | object | Frozen package (below): `metars[]`, `tafs[]`, `windsAloft`, `gairmets[]`, `sigmets[]`, `pireps[]`, `eta`; `fictional: true`, `fact`, `verify`. |
| `notams` | object[] | `{id, raw, plain, affects, why, fact, gotcha?, reaction?, verify?}` (below). Exactly one has `gotcha: true`. |
| `tfrs` | object[] | `{id, kind, fictional: true, center {x, y}, radiusNM, floor, top, times, text, fact}` (below); may be empty. |
| `expected` | object | Engine answers: `nav`, `fuel`, `wb`, `route`, `navlog`, `fuelPlan`, `performance`, `weather`, `airports`, plus a `note`. |
| `risk` | object | `questions[]` for Step 2 (below). |
| `fixIt` | object | Step 7's Fix it challenges (below). |
| `performance` | object | Stage 3, Step 6: which runway and weather each chart reading uses (below). |
| `supplement` | string | Stage 3: file name in `planning/data/` holding the Chart Supplement entries (`supplement.json`). |
| `freqCard` | object[] | Stage 3, Step 9: the frequency card rows `{id, ap, use, mhz}`; `mhz` is a string as printed ("127.275"). |
| `gotcha` | object | Stage 3, Step 9: `{notam, newRunway, newRunwayHdg, newLengthFt, fact}`: the NOTAM id that closes the planned runway and the runway the student re-plans for. |

## mission

`purpose`, `pressure` (the external pressure PAVE asks about), `pilot` (what the student is in this story),
`date`, `dateNote`, `departLocal`, `departUtc`, `night` (boolean), `dayNight`, `fuel` (what the tanks hold at the
start), plus:
- `people[]`: `{id, name, weight, seat}`; `seat` is `pilot`, `front`, `rearL`, `rearR` or `off`.
- `bags[]`: `{id, name, weight, say}`; `say` is how a sentence names it ("Sam's duffel bag").

## chart

`fact` (source id), `image` and `small` (paths under `planning/`), `full` (stage 2: the full-size picture the chart
view loads when zoomed in, same coordinates), `w`, `h` (pixels of the coordinate space), `dateLabel` (must
contain "not current"), `scale {pxPerNM, note}` (from the chart's own scale bar), `georef {ax, ay, how}`
(straight-line fit from longitude and latitude to picture pixels: `x = ax[0]*lon + ax[1]*lat + ax[2]`, same for `y` with `ay`; checked on the three airport symbols).

## airports.\<ID\>

`id`, `name`, `city`, `lat`, `lon` (decimal degrees), `latText`, `lonText`, `elev` (ft MSL), `chart {x, y}`,
`runways[] {id, length, width, surface, lights}`, `freqs[] {use, mhz}`, `pattern`, `airspace`, `facts[]`,
and optional `note`, `dateNote`, `verify`.

Stage 3 adds, where the airport has them:
- `diagram {fact, image, box [x0, y0, x1, y1], label, note?, runways}`: the FAA airport diagram picture under
  `planning/`, the crop box (points on the 1x page), and for each runway either `{ends {id: [x, y]}, lengthFt,
  widthPt}` (TQE, used to draw the pattern) or just the runway names (SUX, where the re-plan marks 13-31 closed).
- `patternData {runway, heading, side, altitudeAGL, tpa, downwindMag, entryMag, note, fact}` (TQE): the pattern Step 9
  draws. `heading` is the runway's magnetic heading; `downwindMag` and `entryMag` (the 45° entry) follow from it.
- `airspaceNote`: one line on the airspace above the field.

## route

`from`, `to`, `alternate` (airport ids), `variation` (for example `3E`; east is subtracted from true), `variationFact`,
`deviation` (degrees, from the scenario's compass card), `checkpoints[] {id, name, lat, lon, latText, lonText,
chart {x, y}, desc, fromChart}`, `verify`.

Stage 2 adds:
- `plotter {pxPerNM, north, how, verify}`: the plotter's scale (from the chart's printed NM scale bar) and the tilt of
  the printed meridians (degrees, clockwise from straight up).
- `candidates[] {id, name, chart {x, y}, good, why, facts[], checkpoint?}`: the numbered places offered as
  checkpoints; `good` ones carry the `checkpoint` they match. `candidatesVerify`.
- `airspace[] {id, cls, floorAGL, ceilingMSL?, toChart {x, y}?, text, facts[]}`: the airspace along the course in
  order; `toChart` is where each part ends on the chart (the last part runs to the destination). `airspaceVerify`.
- `terrain {mefs[] {ft, toLat, chart}, obstacles[] {id, msl, agl?, chart}, facts[], note}`: the MEFs (each to the
  latitude where its quadrangle ends) and the obstacles within 2 NM of the course.

## load

- `seats`: `{pilot|front|rearL|rearR: {who, weight}}` (`who` is a `mission.people` id).
- `bags[]`: `{id, weight, at}`; `at` is `baggage` or `off`.
- `fuel`: `{mainGal, auxGal}`.
- `note`: one line on why this is the plan.

## expected

- `nav`: `tc`, `distNM`, `mc`, `cruiseAltOk`, `tas`, `gph`, `wca`, `th`, `mh`, `ch`, `gs`, `cruiseMin`, `timeMin`.
- `fuel`: `flightGal`, `tripGal`, `reserveGal`, `requiredGal`, `legalReserve`.
- `wb`: `burnGal`; `rows {empty, front, rear, baggage, fuelMain, fuelAux?: {weight, moment}}`;
  `takeoff` and `landing`: `{weight, moment, cg, fwd, aft, ok}` (`fwd` and `aft` are the CG limits at that weight).
- Stage 3: `performance {takeoff, landing}`, each `{pa, isa, da, hw, xw, weight, groundRoll, total, lengthFt, margin,
  enough}`; `weather {aloft {dir, kt, tempC}, eta, depCategory, destCategory, destCeiling, cruiseMins {row, vis,
  below, above, horizFt}, airmetOnTrip, airmetOnReturn, legalOk}`; `airports {freqs {cardId: mhz}, gotcha,
  newRunway, hw, xw, groundRoll, total, margin, enough, tfrOnRoute, tfrClearNM}`.
- Stage 2: `route {tc, distNM, legs[] {to, distNM, cumNM}, goodCheckpoints[], altitudesOk[]}`, `navlog {gs, legs[] {to,
  timeMin, fuelGal}, climbMin, climbGal, totalNM, totalMin, flightGal}`, `fuelPlan {taxiGal, flightGal, tripGal,
  reserveMin, reserveGal, requiredGal, onboardGal, leftGal, legal, stop}`.

## weather (Stage 3)

All of it is made up for the scenario date and labeled so on screen.
- `metars[]`, `tafs[]`: `{station, raw}`. `raw` is a full report in the AIM 7-1 format; the page decodes it with
  `walkaround/src/plan/wxdecode.js`, and the data check decodes it too.
- `windsAloft {header[], station, levels[] {ft, raw}, cruiseFt, note}`: an FB product row. `raw` is the FB group
  (`3116+12`); the levels must bracket `cruiseFt` so the engine can interpolate.
- `pireps[]`: `{raw, chart {x, y}, vor {x, y}, fact}`; `chart` is where the report sits on the sectional and `vor` the
  navaid it is measured from.
- `gairmets[]`: `{id, name, hazard, issued, snaps[] {valid, area}, fact}`. `area` is a polygon in chart pixels, or
  `null` when that snapshot does not touch the chart. The page draws each snapshot.
- `sigmets[]` and `sigmetNote` (what the empty list means), `eta` (the arrival time the weather check uses, `HHMMZ`).

## performance (Stage 3)

`fact`, `charts` (file under `planning/data/`, here `charts/perf-akts.json`: the digitized AKTS Figures 37 and 40),
`takeoff {airport, runway, rwyHdg, lengthFt, metar, weight}`, `landing {airport, runway, rwyHdg, lengthFt, metar,
windFrom, taf, weight}` and `days {cool, hot} {name, pa, oat}` (the two "same airplane, different day" readings).
`weight` names the W&B result to use (`takeoff` or `landing`); `windFrom: "taf"` means the landing wind comes from
the TAF at the ETA, not the METAR.

## notams and tfrs (Stage 3)

- A NOTAM: `raw` in the AIM 5-1-3 shape (`!LOC LOC CLASS ... YYMMDDHHMM-YYMMDDHHMM`), `plain` (plain English; the
  page uses it as the timeline's screen-reader label), `affects` (does it touch this trip), `why` (shown in Step 9's
  check when a student picks this NOTAM as the one that changes the plan). The one with `gotcha: true` also carries
  `reaction` (what a pilot does about it) and must be active at the ETA. `affects` and `reaction` are kept for review;
  the page does not show them (the check's own choices carry the reaction).
- A TFR: `kind` (the 14 CFR 91.137 paragraph it is modeled on), `fictional: true`, `center` (chart pixels),
  `radiusNM`, `floor`, `top`, `times`, `text` (what the page prints).

## risk.questions[]

`{id, q, choices[] {id, text, why}, answer, lesson, facts[], src}`. Every choice has a `why` (shown after the
answer). `lesson` is an id in `planning/data/lessons.json`. At least six questions.

## fixIt

`about` (the rules, shown on screen), `burnGal` and `minMainGal` (this trip's burn and fuel required; the data check
ties them to `expected.fuel`), and `challenges[]`:

| Key | What it is |
|---|---|
| `id`, `title`, `story` | Shown on the challenge card. |
| `people[]` | `{id, name, weight, role?, lock?, shows?}`. `role: "pilot"` must sit in the left seat; `lock: true` cannot move; `shows` lists the seats a locked group fills in the picture. |
| `bags[]` | `{id, name, weight, say}`. |
| `start` | A loading: `{seat: {personId: seat}, bag: {bagId: "baggage"|"off"}, fuel: {mainGal, auxGal}}`. Must be out of limits and break no rule. |
| `minMainGal` | Optional override; `null` means no fuel floor (used when the FAA question gives none). |
| `par` | Fewest changes. Must equal what `fixit.js solve()` finds. One change = one person moved, one bag in or out, or one tank changed. |
| `lesson`, `facts[]`, `hint` | Required. |
| `question` | Optional multiple-choice question with the same shape as a risk question (used for the FAA's sample question 14, with its exact wording). |

## What the data check enforces

For every scenario: the training-only notice; every fact id exists; each airport has elevation, runways,
frequencies, pattern and sources; at least two checkpoints with coordinates; a frozen weather package labeled
fictional; at least one gotcha NOTAM; the chart labeled "not current"; difficulty and ACS codes; `expected` equal to
the engine's; at least six risk questions with an answer among the choices, a reason for each choice, a lesson and
sources; Fix it tied to the trip's fuel; and each challenge out of limits at the start with par equal to the solver's.
Stage 2 adds: checkpoints in order along the course and legs that add up to it; each candidate's "left/right/on the
line" wording matches where the chart puts it; at least three good candidates; airspace parts that cover the course,
the last one Class D to its ceiling; obstacles within 2 NM and every height named in the facts; MEFs that cover the
course; altitude options that are thousands plus 500, the plan's altitude passing every check and the wrong ones
breaking 91.159; the plotter scale within 1.5% of the airports' spacing and its angle within 1° of the engine; the
navigation log's fuel equal to Stage 1's; the fuel what-if; every glossary term's lesson and source; every airspace
class's requirements with a fact.
Stage 3 adds: the VFR minimums table equal to the engine's 91.155 rows; every Chart Supplement item explained; hints
for Steps 2 to 9; every METAR, TAF, FB row and PIREP decodes; each NOTAM in the AIM 5-1-3 shape; exactly one gotcha,
active at the ETA and closing the planned runway; the re-plan runway exists and the airplane fits on it; the TFR
labeled made up and clear of the course; every frequency card entry printed in the Chart Supplement entry; the
pattern side matching the supplement ("Rgt tfc" or not) and its numbers adding up; the weather legal and the winds
aloft at the cruise altitude equal to the plan's cruise wind.
