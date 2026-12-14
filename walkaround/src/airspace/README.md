# Section 8, Airspace (src/airspace/)

Section 8: the 3D "airspace cake" and the matching sectional-style chart of one fictional region, with Explore, Study and Test modes.

- `region.json` is the single source: airports, every airspace element (stable `id`), the land, the views ("pieces").
  Nautical miles east (x) and north (y) of KXYZ; altitudes in feet.
- `geo.js` reads it: `elevFt(x, y)`, `heightGrid()`, `outline(shape)`, `inShape`, `eFloorAgl`, `limitFt`, `airspaceAt`,
  `STYLE` (one color per kind, chart ink and 3D glow), `toWorld`, `ftToUnits` (heights are stretched `VEX` times in 3D).
- `chart.js`: the chart as SVG. `createChart(host)` returns `{ el, setView, highlight, setHover, setTfr, setPlane, on, toTexture }`.
- `scene3d.js`: the 3D scene. `createScene({ canvas, models })` returns `{ setView, highlight, setHover, setTower, setTfr, setPlane, setLayers, setGround, on, project, resize }`.
- Ids: an airspace element's `id` (for example `b-shelf1`) or its `group` (`b`). The chart and the scene both take either in `highlight()`
  and both emit `pick` with an element id.
- `info.js`: what the card says about each kind of airspace (rules from the checked fact sheet, with FAA source links).
- `main.js`: the page (template `walkaround/airspace.html`, built by `node build-airspace.mjs` into `airspace/index.html`): joins the chart and the 3D, the piece buttons, the 10 AM / 11 PM switch, the TFR. `window.__as` for tests (`tests/airspace.cjs`).
- Study and Test: `content.js` exports `BANK` (`bank.js`, the 30 Test questions) and `PARTS` (`lessons.js`, the five Study parts),
  in the shape `BANK-FORMAT.md` describes. `study.js` and `test.js` draw the card on the right; `ui-common.js` holds the shared
  pieces and the saved progress (localStorage `aviation-academy-airspace-v1`). Each scene moves the airplane and frames both views;
  `scene3d-sky.js` adds clouds, visibility haze, the course line and cloud distances, `scene3d-dress.js` the trees, buildings and runways.
- Before changing a question or a Study step, place its airplane with `geo.js` (`airspaceAt`, `elevFt`): the class, the height above
  the ground and the VFR cruising altitude must match what the facts say.
- Development pages (not published): `ENTRY=src/airspace/dev-chart.js TPL=src/airspace/dev-chart.html OUT=dist/as-chart node build-airspace.mjs`.

Everything here is fictional and marked so on the page. Not for navigation.
