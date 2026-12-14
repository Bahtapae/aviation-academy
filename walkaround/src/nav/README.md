# Section 9, Charts and navigation (src/nav/)

One fictional cross-country leg, KXYZ Aviationary Field to KXYW Cedar Flats past Ridge Pass, on a sectional-style chart
beside the same land in 3D. Built by `node build-nav.mjs` from the template `walkaround/nav.html` into
`navigation/index.html`. It reuses Section 8's region, chart and 3D scene (`../airspace/`); every change made to those
modules for this section is additive (new options and functions, nothing Section 8 uses was changed).

Everything here is fictional and marked so on the page. Not for navigation.

## Pages (hash routes)

- `#study`, `#study/<part>`, `#study/<part>/<step-slug>`: the six Study parts (`part1.js` to `part6.js`, run by `study.js`).
  A step slug is the step's name in lower case with dashes (`stepHref(part, name)` in `main.js` makes the link).
- `#test`, `#test/results`: the Test of 40 (`bank9.js`, run by `test9.js`).
- `#review`: what was missed, coming back (`review.js`).
- `#explore`, `#explore/route`, `#explore/where`, `#explore/vor`: the region card by card, Plan a route, "Where am I?" with
  no end, the VOR playground (`explore9.js`).
- `#words`: the word list (`terms.js`).

## Code map

| File | What it holds |
| --- | --- |
| `navgeo.js` | The leg, the checkpoints, the features, lat/long of the fictional region (`toLatLon`), `leg(a, b)` (TC, NM, SM, highest ground). |
| `navmath.js` | The wind triangle, the heading ladder (`ladder()`: paper numbers from the whole-degree course, plus `exact`), time/speed/distance/fuel, the deviation card, `TRIP`. |
| `navfly.js`, `legfly.js` | Part 4's flight in the real wind (330/40), abeam times, the diversion numbers (`DIV`). |
| `whereami.js` | "Where am I?": drops, hints, haze, the VOR version; endless when `drops` is `Infinity` (Explore). |
| `vormath.js`, `cdi.js`, `vorui.js`, `gpsmap.js` | The VOR (XYZ 112.7), the needle and flag, Morse, the GPS map. |
| `plotter.js`, `e6b.js`, `compass.js`, `windviz.js` | The tools: plotter on the chart, both sides of the E6B, the cockpit compass, See the wind. |
| `navlog.js` | The nav log of the practice leg, filled from the Study progress, printable (shape below). |
| `bank9.js` | The 40 Test questions (30 on this region's chart, 10 on FAA testing supplement figures, linked). |
| `test9.js`, `review.js`, `explore9.js` | The Test, the Review of missed ideas, Explore's three tools. |
| `main.js` | The page: joins the chart and the 3D, routes, `window.__nav` for the tests. |

## Saved progress

`localStorage['aviation-academy-navigation-v1']`:

```
{ v: 1,
  study:    { '1'..'6': { ...answers and steps of that part..., fin: true once every kind of step is done } },
  test:     { order: [ids], choices: { id: [shown order] }, answers: { id: choice }, at, done, started, ended, score } | null,
  testBest: number | null,           // best Test score, of 40
  navlog:   (below),
  practice: { route: { pts, wind, tas, gph, alt }, acts: { xwhere, xhaze, xfix }, whereKind, vor: { x, y, hdg, obs },
              review: { s, items: { 'q:NV-07' | 'quiz:<part>:<id>': { box, due, m } }, cleared } } }
```

The course page (`assets/course.js`, `navigationProgress()`) counts a Study part done when `fin` is true and the
section finished once `testBest` is set.

## The saved nav log (for Section 11)

`store.navlog` is worked out again from the Study progress every time the page saves, so it is never typed twice and
Section 11 always reads the latest. A value is `null` until the student has done the step that fills it
(`filled.p1` to `filled.p4`).

```
{ v: 1, updated: ISO time,
  leg:    { from: 'KXYZ', to: 'KXYW', via: 'Ridge Pass', fictional: true },
  filled: { p1, p2, p3, p4 },                  // Part 1 measured, Part 2 worked, Part 3 times and fuel, Part 4 flown
  plan:   { aircraft: 'N172AV (fictional)', alt: 6500, rpm: 2500, tas: 114, gph: 8.9,
            wind: { dir: 320, spd: 30, ref: 'T' }, variation: '10W', deviationCard: 'N172AV' },
  tc, nm,                                      // the student's own plotter measurement (Part 1), e.g. 276, 27.1
  wca, th, mh, ch, gs,                         // the heading ladder (Part 2): 11, 287, 297, 299, 90
  dep: 'HH:MM' | null,                         // departure time, typed on the log
  rows: [ { id, name, toc, onChart, legNm, remNm, ete, cum, eta, gal, ate, ata, gsAct } ],
                                               // top of climb, the two checkpoints, Cedar Flats; ate/ata/gsAct from Part 4
  actual: { ete, gs, offAtPass, ih, nh } | null,
  totals: { ete, gal, cruiseMin, cruiseGal, taxi, climb: { min, gal, nm } } | null }
```

A full example is in `docs/charts-and-navigation.md` ("The saved nav log"), written by `node check-nav.mjs --doc`.

## Checks

- `node check-nav.mjs` (from `walkaround/`): works every number out again on its own (courses, distances, the wind
  triangle, times, fuel, the 40 questions' numbers), checks every question has an ACS code that exists, a source with a
  link and evidence, bans "true and magnetic are the same" wording in Sections 8 and 9, and re-checks Section 8's cruising
  altitudes. `--doc` writes `docs/charts-and-navigation.md`.
- `CHROME=/usr/bin/google-chrome node tests/navigation.cjs` (from the repository root): the page in a browser.
