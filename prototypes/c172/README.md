# Cessna 172S walkaround (prototype 1)

Standalone 3D prototype, not linked from the site yet. Walk up to the plane, open the left door, click the pilot's seat to climb in.

Build: `npm install && npm run build` writes `dist/c172.html` (one self-contained page, three.js 0.170 bundled in).

- `src/fuselage.js`: lofted fuselage from measured cross-sections, door and window cutouts, the hinged door
- `src/aero.js`, `src/plane.js`: NACA 2412 wing with flaps and ailerons, tail, gear, prop, cabin, panel and controls
- `src/instruments.js`: six-pack faces (C172S airspeed arcs: white 40-85, green 48-129, yellow 129-163, red line 163 KIAS)
- `src/app.js`: walking, picking, the door sequence, the climb-in camera path
