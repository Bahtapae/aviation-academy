# Cessna 172S: Explore the Cessna and Airplane Basics

Two pages share one 3D airplane, the Cessna 172S modelled in Blender (`models/c172s.glb`):

- **Explore the Cessna** (`walkaround/`, linked from the site's top bar and home page). Walk round the airplane, point at any part to see its name, click it to read about it in one panel, open the doors and hatches, climb into the pilot seat, or lift the upper cowling to look at the engine.
- **Airplane Basics** (`basics/`, Section 3 of the course). The student starts beside the airplane with two choices, Study and Test. Both use the same 55 parts, shuffled into a new order every time a mode starts, and every part comes up once before any repeats. For each part the camera moves to a clear view of it and outlines only its shape. Study explains it and, where movement shows what it does, moves it on the model (with a small outside view while a control is worked from the seat). Test asks one question with every printed label hidden, then shows the answer, an explanation and the part's name, with one Next button.

Build: `npm install && node build.mjs` writes `index.html` (this folder) and `../basics/index.html`. Each is one self-contained page with three.js bundled in; `DEBUG=1` keeps the code readable.

## How it fits together

- `src/walk/main.js`: the page. Renderer and outline highlight, the camera rig (walking, moving along smooth paths that go round the airplane, seated, looking around one part, orbiting the engine), Get in and Get out through the pilot door, the engine inspection, picking (a clickable control first, else whichever part is seen), the hover name, and the one side panel. When the panel is open, the camera's centre of view moves into the open part of the screen, so whatever the camera looks at sits beside the panel (above it on a phone). `goView(view)` takes the camera to any part's view; only the latest request counts. The outline pass's depth target is swapped for an 8-bit one: with three.js's half-float target, a part merged into the static mesh lost its outline, because its copy could not be told apart from the surface it lies on. `highlight(names, true)` also draws an outline through whatever covers the part (used for the position light, which the model sets inside the wingtip).
- `src/walk/controls.js`: the controls list (every switch, lever and gauge input), shown in the same panel.
- `src/plane2.js`: loads the model and rebuilds every Blender driver (`models/c172s-rig.json`) so parts move exactly as in Blender, merges everything that never moves into one mesh per material (remembering which triangles belong to which part), runs the lights and a simple engine, and can give any part's box (`partBox`) or a mesh covering only its shape (`partShapes`, for the outline). Printed labels and placards stay separate objects so Test can hide them.
- `src/basics/parts.js`: the 55 parts. Each has the parts to outline, its camera view (`out(from, at)` outside, in airplane coordinates, or `seat(at, fov, lean)` from the pilot seat), the Study text, its sources and ACS element, an optional demonstration, any cover to hide while it is shown (`hideNodes`), and one Test question that never names the part. `node check-basics.mjs [--doc]` checks them and writes `../docs/airplane-basics.md`.
- `src/basics/basics.js`: Study and Test. `src/parts-info.js`: names and one-line notes for every other part, used in Explore.
- `src/collide.js`, `src/world.js`, `src/audio.js`, `src/util.js`: collision volumes (the model has the same outside dimensions the volumes were measured from), the ramp and sky, sounds, helpers.
- Re-exporting the model after a change in Blender: export the `C172S` hierarchy as GLB with modifiers applied, compress with `gltf-transform draco`, and write the drivers to `c172s-rig.json` (see the `build_*` text blocks inside the .blend).
- Tests: `node tests/walkaround.cjs` and `node tests/basics.cjs` (screenshots in `test-output/wa-*.png` and `ab-*.png`).

## The guided flight's airplane

The guided flight (`flight/`, Section 2) still flies the procedural airplane built in code: `src/app.js` (camera, door, Get in), `src/plane.js`, `src/fuselage.js`, `src/aero.js`, `src/details.js`, `src/engine.js`, `src/instruments.js` and `src/sim/`, with `template.html` as its page. `build-flight.mjs` builds it; it does not use the Blender model.
