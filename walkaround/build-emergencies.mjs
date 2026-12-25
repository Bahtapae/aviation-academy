import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { withShare } from '../scripts/site.mjs';
// Builds "When something goes wrong" (Section 10) into ../emergencies/index.html. It uses the engine and the page of Section 1
// (src/becoming/, becoming.html) with its own lessons, sources and pictures (src/emergency/). Its pictures are ../emergencies/pics/.
const own = { name: 'own', setup(b) { b.onResolve({ filter: /^\.\/(lessons|sources|pictures)\.js$/ }, (a) => (a.importer.includes(`${path.sep}becoming${path.sep}`) && !(a.path === './lessons.js' && a.importer.endsWith('pictures.js')) ? { path: path.resolve('src/emergency', a.path) } : null)); } };
const r = await esbuild.build({ entryPoints: ['src/emergency/main.js'], bundle: true, format: 'iife', minify: !process.env.DEBUG, target: 'es2020', write: false, legalComments: 'none', plugins: [own], define: { __KEY__: '"aviation-academy-emergencies-v1"' } });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const desc = 'Section 10 of the ground school: what to do when something goes wrong. Rejected takeoff, emergency descent, broken flaps, spins, parachutes, survival gear. 30 short exercises.';
let html = fs.readFileSync('becoming.html', 'utf8').replace('<script>/*BUNDLE*/</script>', () => `<script>${js}</script>`);
const swap = (a, b) => { if (!html.includes(a)) throw new Error('not in becoming.html: ' + a); html = html.replace(a, () => b); };
swap('<title>' + /<title>([^<]*)<\/title>/.exec(html)[1] + '</title>', '<title>When something goes wrong | Aviation Academy</title>');
swap('<a class="back" href="../course/becoming/"><span aria-hidden="true">←</span> <span>Section 1</span></a><span class="name">Becoming a pilot</span><nav class="tabs" aria-label="Study or Test"><a href="#study" data-tab="study">Study</a><a href="#test" data-tab="test">Test</a></nav>', '<a class="back" href="../course/judgment/"><span aria-hidden="true">←</span> <span>Section 10</span></a><span class="name">When something goes wrong</span>');
swap('</style>', '.still{display:block;width:100%;height:auto;border-radius:16px}.pp .still{width:100%;height:144px;object-fit:cover;border-radius:12px}@media (max-width:640px){.pp .still{height:78px;width:96px}}\n</style>');
const cut = html.indexOf('</style>') + '</style>'.length;
html = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="description" content="${desc}">\n${html.slice(0, cut)}\n</head>\n<body>\n${html.slice(cut)}\n</body>\n</html>\n`;
fs.mkdirSync('../emergencies', { recursive: true });
fs.writeFileSync('../emergencies/index.html', withShare(html, 'emergencies', 'judgment'));
console.log('built ../emergencies/index.html,', (js.length / 1024).toFixed(0) + ' KB of script');
