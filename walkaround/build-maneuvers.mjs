import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { withShare } from '../scripts/site.mjs';
// Builds Section 12, Flying exercises (src/maneuvers/, src/fly/) into ../maneuvers/: the page, and app.js with the 3D. It uses the page and
// the engine of Section 1 (becoming.html, src/becoming/) with its own lessons, questions, sources, pictures and kinds of exercises.
// The pictures of ../maneuvers/pics/ come from capture-maneuvers.cjs.
const OWN = /^\.\/(lessons|sources|pictures|bank|steps)\.js$/;
const own = { name: 'own', setup(b) { b.onResolve({ filter: OWN }, (a) => { const f = path.basename(a.importer), eng = a.importer.includes(`${path.sep}becoming${path.sep}`); if (!eng) return null; if (f === 'steps.js' || f === 'pictures.js') return a.path === './pictures.js' ? { path: path.resolve('src/maneuvers/pictures.js') } : null; return { path: path.resolve('src/maneuvers', a.path) }; }); } };
// a link to a video only when the video is there (index.json is written when a part is finished)
const VIX = '../content/maneuvers/videos/index.json', vids = fs.existsSync(VIX) ? JSON.parse(fs.readFileSync(VIX, 'utf8')).modules.flatMap((m) => m.videos.map((v) => v.id.replace(/^mn-/, ''))) : [];
const r = await esbuild.build({ entryPoints: ['src/maneuvers/main.js'], bundle: true, format: 'iife', minify: !process.env.DEBUG, target: 'es2020', write: false, legalComments: 'none', plugins: [own], define: { __KEY__: '"aviation-academy-maneuvers-v1"', __VIDS__: JSON.stringify(vids) } });
const js = r.outputFiles[0].text;
const desc = 'Section 12 of the ground school: learn to fly the Cessna in 3D, from the first takeoff, the traffic pattern and the landing to the exercises of the FAA flight test: slow flight, stalls, spins, steep turns, slips, short and soft fields, instruments. Watch, decide, and fly them yourself.';
let html = fs.readFileSync('becoming.html', 'utf8').replace('<script>/*BUNDLE*/</script>', '<script src="app.js" defer></script>');
const swap = (a, b) => { if (!html.includes(a)) throw new Error('not in becoming.html: ' + a); html = html.replace(a, () => b); };
swap('<title>' + /<title>([^<]*)<\/title>/.exec(html)[1] + '</title>', '<title>Flying exercises: Study and Test | Section 12</title>');
swap('<a class="back" href="../course/becoming/"><span aria-hidden="true">←</span> <span>Section 1</span></a><span class="name">Becoming a pilot</span>', '<a class="back" href="../course/maneuvers/"><span aria-hidden="true">←</span> <span>Section 12</span></a><span class="name">Flying exercises</span>');
swap('</style>', fs.readFileSync('src/maneuvers/style.css', 'utf8') + '</style>');
const cut = html.indexOf('</style>') + '</style>'.length;
html = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="description" content="${desc}">\n${html.slice(0, cut)}\n</head>\n<body>\n${html.slice(cut)}\n</body>\n</html>\n`;
fs.mkdirSync('../maneuvers', { recursive: true }); fs.writeFileSync('../maneuvers/app.js', js);
fs.writeFileSync('../maneuvers/index.html', withShare(html, 'maneuvers', 'maneuvers'));
console.log('built ../maneuvers/index.html, app.js', (js.length / 1024).toFixed(0) + ' KB');
