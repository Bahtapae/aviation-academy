import * as esbuild from 'esbuild';
import fs from 'node:fs';
import { withShare } from '../scripts/site.mjs';
import { XWCSS } from './src/wb/faacharts.js';
import { FAAPCSS } from './src/wb/faapanes.js';
// Builds Section 5, Weight, Balance and Performance (src/wb/, wb.html) into ../performance/index.html: one file with three.js bundled in.
// The Cessna 172S model and its loading layer are loaded from walkaround/models/. DEBUG=1 node build-wb.mjs keeps the code readable.
const r = await esbuild.build({ entryPoints: ['src/wb/main.js'], bundle: true, format: 'iife', minify: !process.env.DEBUG, target: 'es2020', write: false, legalComments: 'none' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const tpl = fs.readFileSync('wb.html', 'utf8');
const desc = 'Section 5 of the ground school: weight, balance and performance in the Cessna 172S. Load the airplane, work the worksheet, plot the CG, read the takeoff and landing tables, and make the departure decision, studied and tested on the parked airplane.';
// the styles of the FAA's two charts stand beside their drawings (src/wb/faacharts.js, src/wb/faapanes.js)
let html = tpl.replace('</style>', () => `${XWCSS}${FAAPCSS}</style>`).replace('<script>/*BUNDLE*/</script>', () => `<script>window.__AA_MODELS='../walkaround/models/';</script>\n<script>${js}</script>`);
const cut = html.indexOf('</style>') + '</style>'.length;
html = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="description" content="${desc}">\n${html.slice(0, cut)}\n</head>\n<body>\n${html.slice(cut)}\n</body>\n</html>\n`;
fs.mkdirSync('../performance', { recursive: true });
fs.writeFileSync('../performance/index.html', withShare(html, 'performance', 'performance'));
console.log('built performance/index.html,', (js.length / 1024).toFixed(0) + ' KB of script');
