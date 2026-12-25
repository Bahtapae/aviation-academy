import * as esbuild from 'esbuild';
import fs from 'node:fs';
import { withShare } from '../scripts/site.mjs';
// Builds the two pages that share the Cessna 172S from Blender (src/walk/main.js, walk.html):
//   walkaround/index.html  Explore the Cessna: walk round, click any part, climb in, look at the engine
//   ../basics/index.html   Section 2, Airplane Basics: Study and Test on the same scene (src/basics/)
// Both are single files with three.js bundled in; the model is loaded from walkaround/models/.
// DEBUG=1 node build.mjs keeps the code readable. (The guided flight still uses template.html and src/app.js.)
const r = await esbuild.build({ entryPoints: ['src/walk/main.js'], bundle: true, format: 'iife', minify: !process.env.DEBUG, target: 'es2020', write: false, legalComments: 'none' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const tpl = fs.readFileSync('walk.html', 'utf8');
function page({ title, desc, h1, sub, back, flags = '' }) {
  let html = tpl.replace('<title>Cessna 172S Skyhawk</title>', `<title>${title}</title>`).replace('<h1>Cessna 172S Skyhawk</h1><p>Click any part to learn about it, or climb in.</p>', `<a class="crs" href="${back}" aria-label="Back to the course">Course</a><h1>${h1}</h1><p>${sub}</p>`)
    .replace('<script>/*BUNDLE*/</script>', () => `${flags ? `<script>${flags}</script>\n` : ''}<script>${js}</script>`);
  const cut = html.indexOf('</style>') + '</style>'.length;
  return `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="description" content="${desc}">\n${html.slice(0, cut)}\n</head>\n<body>\n${html.slice(cut)}\n</body>\n</html>\n`;
}
fs.writeFileSync('index.html', withShare(page({ title: 'Explore the Cessna 172S', desc: 'Walk around a Cessna 172S Skyhawk, click any part to learn what it is, open the doors and climb into the pilot seat.', h1: 'Cessna 172S Skyhawk', sub: 'Click any part to learn about it, or climb in. <a href="../">Back to the course</a>', back: '../' }), 'walkaround', 'explore'));
fs.mkdirSync('../basics', { recursive: true });
fs.writeFileSync('../basics/index.html', withShare(page({ title: 'Airplane Basics | Section 2', desc: 'Section 2 of the ground school: the parts of the Cessna 172S, studied and tested on the airplane itself.', h1: 'Airplane Basics', sub: 'Section 2 · <a href="../course/basics/">Back to the course</a>', back: '../course/basics/', flags: "window.__AA_PAGE='basics';window.__AA_MODELS='../walkaround/models/';" }), 'basics', 'basics'));
console.log('built walkaround/index.html and basics/index.html,', (js.length / 1024).toFixed(0) + ' KB of script');
