import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { withShare } from '../scripts/site.mjs';
// Builds Section 11, Plan a Complete Flight (src/plan/, plan.html, src/plan/css/*.css) into ../planning/:
// index.html plus ES modules in planning/app/. Code splitting keeps three.js and the 3D Cessna (Section 5's loading
// scene, src/wb/scene.js) in a chunk that loads only when Step 7 opens. The data the page reads (lessons, sources,
// tolerances, the aircraft, the scenarios) stays as JSON in planning/data/, edited there, not bundled.
// DEBUG=1 node build-plan.mjs keeps the code readable. OUT=dir builds somewhere else (tests).
const out = process.env.OUT || '../planning', app = path.join(out, 'app');
fs.rmSync(app, { recursive: true, force: true }); fs.mkdirSync(app, { recursive: true });
const r = await esbuild.build({ entryPoints: { main: 'src/plan/main.js' }, bundle: true, format: 'esm', splitting: true, outdir: app, chunkNames: 'c-[hash]', minify: !process.env.DEBUG, target: 'es2020', legalComments: 'none', metafile: true });
const css = fs.readdirSync('src/plan/css').filter((f) => f.endsWith('.css')).sort().map((f) => `/* ${f} */\n` + fs.readFileSync('src/plan/css/' + f, 'utf8')).join('\n');
const v = Date.now().toString(36);
const models = process.env.MODELS || '../walkaround/models/';
const desc = 'Section 11 of the ground school: plan a complete VFR cross-country flight, step by step, the way a pilot does: the mission, the pilot and risk check, weather, the route on the sectional, the navigation log, performance, weight and balance on the 3D airplane, fuel, airports and NOTAMs, and flying the plan. Training only, with fixed FAA sample data.';
const tpl = fs.readFileSync('plan.html', 'utf8').replace('/*STEP-CSS*/', () => css);
let html = tpl.replace('<script>/*BUNDLE*/</script>', () => `<script>window.__AA_MODELS='${models}';</script>\n<script type="module" src="app/main.js?v=${v}"></script>`);
const cut = html.indexOf('</style>') + '</style>'.length;
html = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="description" content="${desc}">\n${html.slice(0, cut)}\n</head>\n<body>\n${html.slice(cut)}\n</body>\n</html>\n`;
fs.writeFileSync(path.join(out, 'index.html'), withShare(html, 'planning', 'planning'));
const sizes = Object.entries(r.metafile.outputs).map(([f, o]) => `${path.basename(f)} ${(o.bytes / 1024).toFixed(0)} KB`).join(', ');
console.log('built ' + out + '/index.html; ' + sizes);
