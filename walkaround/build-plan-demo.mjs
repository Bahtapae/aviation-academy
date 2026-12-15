import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
// Builds the demo mode of "Plan a Complete Flight" (src/plan/demo/, plan-demo.html) into ../planning/demo/: the
// scripted sequences the module videos record from the site's real components (see src/plan/demo/main.js).
// It does not touch the module itself (planning/index.html, planning/app/). OUT=dir builds somewhere else.
const out = process.env.OUT || '../planning/demo', app = path.join(out, 'app');
fs.rmSync(app, { recursive: true, force: true }); fs.mkdirSync(app, { recursive: true });
const r = await esbuild.build({ entryPoints: { demo: 'src/plan/demo/main.js' }, bundle: true, format: 'esm', outdir: app, minify: !process.env.DEBUG, target: 'es2020', legalComments: 'none', metafile: true });
const v = Date.now().toString(36);
const tpl = fs.readFileSync('plan-demo.html', 'utf8');
let html = tpl.replace('<script>/*BUNDLE*/</script>', () => `<script type="module" src="app/demo.js?v=${v}"></script>`);
const cut = html.indexOf('</style>') + '</style>'.length;
html = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n${html.slice(0, cut)}\n</head>\n<body>\n${html.slice(cut)}\n</body>\n</html>\n`;
fs.writeFileSync(path.join(out, 'index.html'), html);
console.log('built ' + out + '/index.html; ' + Object.entries(r.metafile.outputs).map(([f, o]) => `${path.basename(f)} ${(o.bytes / 1024).toFixed(0)} KB`).join(', '));
