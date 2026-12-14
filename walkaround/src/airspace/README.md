# Section 8, Airspace (src/airspace/)

Stage 1 of the section: the 3D "airspace cake" and the matching sectional-style chart of one fictional region.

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
- Development pages (not published): `ENTRY=src/airspace/dev-chart.js TPL=src/airspace/dev-chart.html OUT=dist/as-chart node build-airspace.mjs`.

Everything here is fictional and marked so on the page. Not for navigation.
