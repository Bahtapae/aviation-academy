import * as esbuild from 'esbuild';
import fs from 'node:fs';
import { withShare } from '../scripts/site.mjs';
// Builds Section 7, Airports and Radio (src/ap/, ap.html) into ../airports/index.html: one file with three.js bundled in.
// The airport (models/ap/) and the Cessna 172S are loaded from walkaround/models/. DEBUG=1 node build-ap.mjs keeps the code readable.
const r = await esbuild.build({ entryPoints: [process.env.ENTRY || 'src/ap/main.js'], bundle: true, format: 'iife', minify: !process.env.DEBUG, target: 'es2020', write: false, legalComments: 'none', loader: { '.json': 'json' } });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const tpl = fs.readFileSync(process.env.TPL || 'ap.html', 'utf8');
const desc = 'Section 7 of the ground school: airports and radio communication. Ten Study activities from the seat of a Cessna 172S at two fictional airports, one with a control tower and one without: find yourself on the airport diagram, read signs, markings and lights, make and read back radio calls, tell an instruction from a clearance, build the traffic picture from what you hear, and handle unclear calls and light signals.';
let html = tpl.replace('<script>/*BUNDLE*/</script>', () => `<script>window.__AA_MODELS='../walkaround/models/';</script>\n<script>${js}</script>`);
const cut = html.indexOf('</style>') + '</style>'.length;
html = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="description" content="${desc}">\n${html.slice(0, cut)}\n</head>\n<body>\n${html.slice(cut)}\n</body>\n</html>\n`;
const out = process.env.OUT || '../airports';
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(out + '/index.html', withShare(html, 'airports', 'airports'));
console.log('built ' + out + '/index.html,', (js.length / 1024).toFixed(0) + ' KB of script');
