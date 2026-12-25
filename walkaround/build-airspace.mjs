import * as esbuild from 'esbuild';
import fs from 'node:fs';
import { withShare } from '../scripts/site.mjs';
// Builds Section 8, Airspace (src/airspace/, airspace.html) into ../airspace/index.html: one file with three.js bundled in.
// The Cessna 172S is loaded from walkaround/models/. DEBUG=1 node build-airspace.mjs keeps the code readable.
// A development page of one module (not published):
//   ENTRY=src/airspace/dev-chart.js TPL=src/airspace/dev-chart.html OUT=dist/as-chart node build-airspace.mjs
const dev = !!process.env.ENTRY;
const r = await esbuild.build({ entryPoints: [process.env.ENTRY || 'src/airspace/main.js'], bundle: true, format: 'iife', minify: !process.env.DEBUG && !dev, target: 'es2020', write: false, legalComments: 'none', loader: { '.json': 'json' } });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const tpl = fs.readFileSync(process.env.TPL || 'airspace.html', 'utf8');
const out = process.env.OUT || '../airspace';
const models = process.env.MODELS || (dev ? '../../models/' : '../walkaround/models/');
const desc = 'Section 8 of the ground school: airspace and the rules of the air. The airspace classes as see-through 3D shells over a fictional region, beside the matching piece of a sectional-style chart.';
let html = tpl.replace('<script>/*BUNDLE*/</script>', () => `<script>window.__AA_MODELS='${models}';</script>\n<script>${js}</script>`);
const cut = html.indexOf('</style>') + '</style>'.length;
html = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="description" content="${desc}">\n${html.slice(0, cut)}\n</head>\n<body>\n${html.slice(cut)}\n</body>\n</html>\n`;
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(out + '/index.html', withShare(html, 'airspace', 'airspace'));
console.log('built ' + out + '/index.html,', (js.length / 1024).toFixed(0) + ' KB of script');
