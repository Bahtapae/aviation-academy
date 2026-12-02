# Cessna 172S walkaround (prototype)

Standalone 3D prototype, not linked from the site. Reference airplane: Cessna 172S Skyhawk SP with the classic round-gauge panel
(the version flight schools flew before the G1000 glass panel). Wheel fairings are shown removed, as many schools fly them,
so the tires, hubs and brakes can be inspected.

Build: `npm install && npm run build` writes `dist/c172.html`, one self-contained page with three.js 0.170 bundled in.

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
