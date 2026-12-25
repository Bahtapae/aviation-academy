import * as esbuild from 'esbuild';
import fs from 'node:fs';
import { withShare } from '../scripts/site.mjs';
// Builds Section 9, Charts and navigation (src/nav/, nav.html) into ../navigation/index.html: one file with three.js
// bundled in. It imports Section 8's region, chart and 3D modules (src/airspace/) rather than copying them, and takes
// Section 8's card styles (the Study panel: choices, results, steps) from airspace.html, so the two sections match.
// DEBUG=1 node build-nav.mjs keeps the code readable. OUT=dir builds somewhere else (tests).
const r = await esbuild.build({ entryPoints: ['src/nav/main.js'], bundle: true, format: 'iife', minify: !process.env.DEBUG, target: 'es2020', write: false, legalComments: 'none', loader: { '.json': 'json' } });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const as = fs.readFileSync('airspace.html', 'utf8');
const a0 = as.indexOf('/* ---------------------------------------------------------------- the Study and Test card */'), a1 = as.indexOf('@media (prefers-reduced-motion:reduce){.bar i');
if (a0 < 0 || a1 < 0) throw new Error('airspace.html: the shared card styles moved; update build-nav.mjs');
const shared = as.slice(a0, a1);
const tpl = fs.readFileSync('nav.html', 'utf8').replace('/*SHARED-PANEL-CSS*/', () => shared);
const out = process.env.OUT || '../navigation';
const models = process.env.MODELS || '../walkaround/models/';
const desc = 'Section 9 of the ground school: charts and navigation. One trip across a fictional region, Aviationary Field to Cedar Flats through Ridge Pass, with a sectional-style chart and the 3D land side by side, and a plotter to measure the course.';
let html = tpl.replace('<script>/*BUNDLE*/</script>', () => `<script>window.__AA_MODELS='${models}';</script>\n<script>${js}</script>`);
const cut = html.indexOf('</style>') + '</style>'.length;
html = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="description" content="${desc}">\n${html.slice(0, cut)}\n</head>\n<body>\n${html.slice(cut)}\n</body>\n</html>\n`;
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(out + '/index.html', withShare(html, 'navigation', 'navigation'));
console.log('built ' + out + '/index.html,', (js.length / 1024).toFixed(0) + ' KB of script');
