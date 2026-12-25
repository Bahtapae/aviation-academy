import * as esbuild from 'esbuild';
import fs from 'node:fs';
import { withShare } from '../scripts/site.mjs';
// Builds Section 1, Becoming a pilot (src/becoming/, becoming.html) into ../becoming/index.html: one file, no 3D.
// DEBUG=1 node build-becoming.mjs keeps the code readable.
const r = await esbuild.build({ entryPoints: ['src/becoming/main.js'], bundle: true, format: 'iife', minify: !process.env.DEBUG, target: 'es2020', write: false, legalComments: 'none' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const desc = 'Section 1 of the ground school: what a private pilot may do, the papers of the pilot and of the airplane, staying current, inspections, small repairs, and what to do after an accident. 47 exercises and a test of 50 questions.';
let html = fs.readFileSync('becoming.html', 'utf8').replace('<script>/*BUNDLE*/</script>', () => `<script>${js}</script>`);
const cut = html.indexOf('</style>') + '</style>'.length;
html = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="description" content="${desc}">\n${html.slice(0, cut)}\n</head>\n<body>\n${html.slice(cut)}\n</body>\n</html>\n`;
fs.mkdirSync('../becoming', { recursive: true });
fs.writeFileSync('../becoming/index.html', withShare(html, 'becoming', 'becoming'));
console.log('built ../becoming/index.html,', (js.length / 1024).toFixed(0) + ' KB of script');
