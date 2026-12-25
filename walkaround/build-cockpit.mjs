import * as esbuild from 'esbuild';
import fs from 'node:fs';
import { withShare } from '../scripts/site.mjs';
// Builds the Section 2 cockpit scene into one self-contained page at <site>/cockpit/index.html.
// It bundles src/cockpit/main.js, which imports the same airplane model code as the walkaround but has its own
// renderer, camera, controls and environment. The walkaround page (walkaround/index.html) is not touched.
const r = await esbuild.build({ entryPoints: ['src/cockpit/main.js'], bundle: true, format: 'iife', minify: true, target: 'es2020', write: false, legalComments: 'none' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const tpl = fs.readFileSync('cockpit.html', 'utf8').replace('/*BUNDLE*/', () => js);
const cut = tpl.indexOf('</style>') + '</style>'.length, head = tpl.slice(0, cut), body = tpl.slice(cut);
const page = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="description" content="Sit in the left seat of a Cessna 172 in cruise and look around.">\n${head}\n</head>\n<body>\n${body}\n</body>\n</html>\n`;
const out = (process.argv[2] || '..') + '/cockpit';
fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(out + '/index.html', withShare(page, 'cockpit', 'judgment'));
// a small summary of the question bank for the Section 2 page
const { QUESTIONS, OBJECTIVES } = await import('./src/cockpit/bank/index.js');
const n = (src) => QUESTIONS.filter((q) => q.source === src).length;
fs.writeFileSync(out + '/bank-summary.json', JSON.stringify({ total: QUESTIONS.length, official: n('official'), published: n('published'), original: n('original'), storm: QUESTIONS.filter((q) => q.env === 'storm').length, objectives: OBJECTIVES.length }) + '\n');
console.log('built', out + '/index.html', (page.length / 1024).toFixed(0) + ' KB');
