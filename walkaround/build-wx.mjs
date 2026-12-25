import * as esbuild from 'esbuild';
import fs from 'node:fs';
import { withShare } from '../scripts/site.mjs';
// Builds Section 6, Weather and Weather Reports (src/wx/, wx.html) into ../weather/index.html: one file with three.js bundled in.
// The weather scenes (models/wx/) and the Cessna 172S are loaded from walkaround/models/. DEBUG=1 node build-wx.mjs keeps the code readable.
const r = await esbuild.build({ entryPoints: [process.env.ENTRY || 'src/wx/main.js'], bundle: true, format: 'iife', minify: !process.env.DEBUG, target: 'es2020', write: false, legalComments: 'none', loader: { '.json': 'json' } });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const tpl = fs.readFileSync(process.env.TPL || 'wx.html', 'utf8');
const desc = 'Section 6 of the ground school: weather and weather reports. See the weather from the Cessna 172S, watch what the atmosphere is doing, read the METAR, TAF, pilot report and charts for the same moment, and make the flight decision. Study and a 50-question test.';
let html = tpl.replace('<script>/*BUNDLE*/</script>', () => `<script>window.__AA_MODELS='../walkaround/models/';</script>\n<script>${js}</script>`);
const cut = html.indexOf('</style>') + '</style>'.length;
html = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="description" content="${desc}">\n${html.slice(0, cut)}\n</head>\n<body>\n${html.slice(cut)}\n</body>\n</html>\n`;
const out = process.env.OUT || '../weather';
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(out + '/index.html', withShare(html, 'weather', 'weather'));
console.log('built ' + out + '/index.html,', (js.length / 1024).toFixed(0) + ' KB of script');
