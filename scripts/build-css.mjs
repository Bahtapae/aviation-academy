// The style sheets of the site: written in styles/ in light colors, made into assets/ with the dark look beside them
// (scripts/dark-css.mjs). Edit styles/*.css, then: node scripts/build-css.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { darkCss } from './dark-css.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = { 'styles.css': 'assets/', 'question.css': 'assets/', 'studio-app.css': 'assets/', 'ready.css': 'assets/ready/', 'review.css': 'assets/ready/', 'figs.css': 'assets/ready/' };
for (const [f, dir] of Object.entries(OUT)) {
  const css = `/* made by scripts/build-css.mjs from styles/${f}: do not edit by hand */\n${darkCss(fs.readFileSync(path.join(ROOT, 'styles', f), 'utf8'))}`;
  fs.writeFileSync(path.join(ROOT, dir, f), css); console.log(`wrote ${dir}${f}, ${(css.length / 1024).toFixed(0)} KB`);
}
