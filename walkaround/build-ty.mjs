import * as esbuild from 'esbuild';
import fs from 'node:fs';
import { withShare } from '../scripts/site.mjs';
// Builds Test Yourself (src/ty/, ty.html) into ../test-yourself/index.html: one file with three.js bundled in. The airport
// (models/ap/), the Cessna 172S and the pattern landmarks (models/ty/) load from walkaround/models/. DEBUG=1 keeps the code readable.
const r = await esbuild.build({ entryPoints: ['src/ty/main.js'], bundle: true, format: 'iife', minify: !process.env.DEBUG, target: 'es2020', write: false, legalComments: 'none', loader: { '.json': 'json' } });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const tpl = fs.readFileSync('ty.html', 'utf8');
const desc = 'Test Yourself: fly our Cessna 172S yourself at a towered airport. Taxi, take off, fly the traffic pattern and land, with a flight model checked against the Cessna 172S POH. Keyboard, mouse, gamepad or touch.';
let html = tpl.replace('<script>/*BUNDLE*/</script>', () => `<script>window.__AA_MODELS='../walkaround/models/';</script>\n<script>${js}</script>`);
const cut = html.indexOf('</style>') + '</style>'.length;
html = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="description" content="${desc}">\n${html.slice(0, cut)}\n</head>\n<body>\n${html.slice(cut)}\n</body>\n</html>\n`;
const out = process.env.OUT || '../test-yourself';
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(out + '/index.html', withShare(html, 'test-yourself', 'test'));
console.log('built ' + out + '/index.html,', (js.length / 1024).toFixed(0) + ' KB of script');
