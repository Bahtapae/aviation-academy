import * as esbuild from 'esbuild';
import fs from 'node:fs';
await esbuild.build({ entryPoints: ['src/main.js'], bundle: true, format: 'cjs', platform: 'browser', external: ['obsidian'], minify: true, target: 'es2020', outfile: 'dist/main.js', legalComments: 'none',
  banner: { js: '/* Claude Airport 2.0 - 3D airport showing Claude\'s work. Bundles three.js (MIT, (c) 2010-2024 three.js authors). Source: github.com/Bahtapae/aviation-academy/tree/main/obsidian-plugin/claude-airport-src */' } });
await esbuild.build({ entryPoints: ['src/ui.js'], bundle: true, format: 'iife', globalName: 'CA3', platform: 'browser', outfile: 'harness/ca3.js' });
fs.copyFileSync('styles.css', 'dist/styles.css');
fs.writeFileSync('dist/manifest.json', JSON.stringify({ id: 'claude-airport', name: 'Claude Airport', version: '2.0.0', minAppVersion: '1.4.0',
  description: 'A 3D airport that shows what Claude is working on, read from Claude Status/status.json in your vault.', author: 'Claude (for Sajjad)', isDesktopOnly: false }, null, 2));
console.log('built', (fs.statSync('dist/main.js').size / 1024).toFixed(0) + ' KB');
