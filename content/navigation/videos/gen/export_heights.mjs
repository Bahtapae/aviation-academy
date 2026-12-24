// The lesson's own heights (walkaround/src/airspace/geo.js) as a file for land_height.py and land_paint.py.
//   cd walkaround && npx esbuild ../content/navigation/videos/gen/export_heights.mjs --bundle --platform=node --format=esm --loader:.json=json --outfile=/tmp/export_heights.mjs
//   node /tmp/export_heights.mjs -38 -14 12 27 0.04 near.f32      then the same with  -100 -80 80 90 0.25 mid.f32
// x0 y0 x1 y1 step out: float32, feet above sea level, rows from south to north.
import { elevFt } from '../../../../walkaround/src/airspace/geo.js';
import fs from 'fs';
const [x0, y0, x1, y1, st] = process.argv.slice(2, 7).map(Number), out = process.argv[7];
const nx = Math.round((x1 - x0) / st) + 1, ny = Math.round((y1 - y0) / st) + 1, a = new Float32Array(nx * ny);
for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) a[j * nx + i] = elevFt(x0 + i * st, y0 + j * st);
fs.writeFileSync(out, Buffer.from(a.buffer)); console.log(nx, ny);
