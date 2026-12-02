import * as esbuild from 'esbuild';
import fs from 'node:fs';
// Builds two copies: dist/c172.html (content only, for the standalone preview) and, with --site <dir>,
// a full HTML page for the website with a link back to the course.
const r = await esbuild.build({ entryPoints: ['src/app.js'], bundle: true, format: 'iife', minify: true, target: 'es2020', write: false, legalComments: 'none' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const tpl = fs.readFileSync('template.html', 'utf8');
const html = tpl.replace('/*BUNDLE*/', () => js);
fs.mkdirSync('dist', { recursive: true }); fs.writeFileSync('dist/c172.html', html);
console.log('built', (html.length / 1024).toFixed(0) + ' KB');
const i = process.argv.indexOf('--site');
if (i > 0) {
  const dir = process.argv[i + 1]; const cut = html.indexOf('</style>') + '</style>'.length;
  const head = html.slice(0, cut), body = html.slice(cut).replace('<p>Walk up, open the door, climb in.</p>', '<p>Walk up, open the door, climb in. <a href="../">Back to the course</a></p>');
  const page = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="description" content="Walk around a Cessna 172S, open the door and climb into the pilot's seat.">\n${head}\n</head>\n<body>\n${body}\n</body>\n</html>\n`;
  fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(dir + '/index.html', page);
  console.log('site page', dir + '/index.html');
}
