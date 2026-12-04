# Cessna 172S walkaround (prototype)

3D walkaround, linked from the site's home page and top menu as "Explore the plane". It lives at `/walkaround/`. Reference airplane: Cessna 172S Skyhawk SP with the classic round-gauge panel
(the version flight schools flew before the G1000 glass panel). Wheel fairings are shown removed, as many schools fly them,
so the tires, hubs and brakes can be inspected.

Build: `npm install && node build.mjs --site .` rewrites `walkaround/index.html`, one self-contained page with three.js 0.170 bundled in.

## How it fits together

- `src/sim/core.js`: the simulation core. One plain state object, systems that step it each frame, and modes that choose
  which systems run. The 3D model only reads the state.
- `src/sim/systems.js`: controls, electrical (bus volts, electric flaps at about 3.5 degrees per second),
  engine (first-order model: rpm, oil pressure and temperature, EGT, fuel flow) and aerodynamics (lift from airspeed,
  angle of attack and flaps). Engine and aerodynamics are built but switched off in the Explore mode.
- Modes registered today: `explore` (active), `engine-test` and `aerodynamics` (defined, no lesson UI yet).
  Adding Engine Testing means building its panel UI and calling `sim.setMode('engine-test')`; the tachometer already reads `state.engine.rpm`.
- `src/fuselage.js`, `src/aero.js`, `src/plane.js`, `src/details.js`: the airplane, built from measured cross-sections and airfoils.
- `src/collide.js`: keeps the free-flight camera outside the airplane and routes camera moves around it.
- `src/app.js`: camera modes (explore, moving, seated), the door, Get In / Get Out, interactions, and a path clearance check
  (`__c172.checkPath()`) used by the tests.

## The new model (Aviationary 172S, from Blender)

A second airplane is parked on the next tie-down: the Cessna 172S built in Blender (`Cessna172S_Stage5.blend`).
The "Current model / New model" switch under the title moves between the two. The first airplane is unchanged.

- `models/c172s.glb`: the Blender export (Draco-compressed, about 2 MB). `models/c172s-rig.json`: every Blender driver
  (custom properties on the `C172S` object and the expression that moves each part). `models/draco/`: the decoder.
- `src/plane2.js`: loads the model, rebuilds the drivers so parts move exactly as in Blender, merges everything that
  never moves into one mesh per material (remembering which triangles belong to which Blender object, so any part can
  be named on hover), and runs the lights and a simple engine.
- `src/aviationary.js`: the interactions. Clickable handles and panels with action labels ("Open pilot door"),
  the pilot door → Get in → pilot seat flow, "Inspect engine" (the upper cowling lifts off and is set down on the ramp,
  the camera orbits the engine, and leaving restores where you stood and how the cowling was), and the controls panel.
- `src/parts-info.js`: display names and one-line explanations for the parts.
- Re-exporting after a change in Blender: export the `C172S` hierarchy as GLB with modifiers applied, compress with
  `gltf-transform draco`, and write the drivers to `c172s-rig.json` (see the `build_*` text blocks inside the .blend).
- Test: `node tests/aviationary.cjs` runs the student walkthrough twice (door, get in, get out, inspect engine, orbit,
  leave, close) and writes screenshots to `test-output/av-*.png`. It needs no web server.
