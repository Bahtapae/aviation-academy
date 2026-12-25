import * as esbuild from 'esbuild';
import fs from 'node:fs';
import { withShare } from '../scripts/site.mjs';
// Builds Section 4, Aircraft Systems and Manuals (src/systems/, systems.html) into ../systems/index.html: one file with three.js bundled in.
// The Cessna 172S model is loaded from walkaround/models/. DEBUG=1 node build-systems.mjs keeps the code readable.
const r = await esbuild.build({ entryPoints: ['src/systems/main.js'], bundle: true, format: 'iife', minify: !process.env.DEBUG, target: 'es2020', write: false, legalComments: 'none' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const tpl = fs.readFileSync('systems.html', 'utf8');
const desc = 'Section 4 of the ground school: the Cessna 172S\'s systems and its handbook. Engine, fuel, ignition, oil, electrical power, pitot-static and gyro instruments, flaps, trim and brakes, cabin heat, and how to use the manuals, studied and tested in the cockpit.';
let html = tpl.replace('<script>/*BUNDLE*/</script>', () => `<script>window.__AA_MODELS='../walkaround/models/';</script>\n<script>${js}</script>`);
const cut = html.indexOf('</style>') + '</style>'.length;
html = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="description" content="${desc}">\n${html.slice(0, cut)}\n</head>\n<body>\n${html.slice(cut)}\n</body>\n</html>\n`;
fs.mkdirSync('../systems', { recursive: true });
fs.writeFileSync('../systems/index.html', withShare(html, 'systems', 'systems'));
console.log('built systems/index.html,', (js.length / 1024).toFixed(0) + ' KB of script');
