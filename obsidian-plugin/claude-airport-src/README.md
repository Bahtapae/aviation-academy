# Claude Airport 2.0 (source)

A 3D airport for Obsidian that shows what Claude is doing. Built with three.js, all from code: no model files.

- `src/airport.js` builds the scene: floating island, tower, hangars, terminal, radar, test pad, runway, bots.
- `src/ui.js` is the panel: status card, crew list, flight log.
- `src/main.js` is the Obsidian plugin entry.

Build: `npm install && npm run build`. Output goes to `dist/`; copy `main.js`, `manifest.json` and `styles.css` into `.obsidian/plugins/claude-airport/`.

Preview without Obsidian: build, then open `harness/index.html` (add `#dark` for night).

It reads `Claude Status/status.json` and never writes or sends anything. Stations: `research`, `plan`, `build`, `test`, `publish`, `you`. Idle bots park at the dock. Add a station by adding an entry to `STATIONS` and a building in `world()`.
