// Records a demo-mode sequence (planning/demo/?demo=<id>&rec=1) frame by frame into an MP4, or stills.
//   node record-demo.cjs <demo-id> <out.mp4> [--base http://127.0.0.1:8765/] [--fps 30] [--crf 12]
//   node record-demo.cjs <demo-id> --stills t1,t2,... <outdir>
//   --cfg settings.json   settings for the demos that take them (tour, board, plane3d)
//   --jpeg                frames travel as JPEG q95 (the 3D shots: about twice as fast)
// One frame = window.__demo.seek(t) then a 1920x1080 screenshot, so the timing is exact (no screen capture).
// Needs a static server over the repo root (python3 -m http.server 8765 --bind 127.0.0.1) and ffmpeg.
// CHROME=/path/to/chrome picks the browser (default: Playwright's own).
// Demo 'aero' is Section 3's own page (aero/?rec=1, walkaround/src/aero/rec.js): drawn at 1280x720 and 1.5x, so its labels and
// cards are the size they are on a laptop, with Math.random seeded so the same settings always give the same frames.
// Demo 'sys' is Section 4's own page (systems/?rec=1, walkaround/src/systems/rec.js); SYS_PATH works like AERO_PATH.
// Demo 'wx' is Section 6's own page the same way (weather/?rec=1, walkaround/src/wx/rec.js); WX_PATH works like AERO_PATH.
// AERO_PATH=aero-next/ records a test build of that page from another folder instead (stills only; renders use aero/).
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const id = args[0], base = opt('base', 'http://127.0.0.1:8765/'), fps = +opt('fps', 30), crf = opt('crf', '12');
// --jpeg: frames travel as JPEG (quality 95) instead of PNG, about twice as fast for the 3D shots
const jpeg = args.includes('--jpeg');
(async () => {
  // WebGL through SwiftShader (no GPU here): the 3D shots draw in software, about a second a frame at 1080p
  const b = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const aero = id === 'aero' || id === 'wx' || id === 'sys';
  const p = await b.newPage(aero ? { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 } : { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  if (aero) await p.addInitScript(() => { let a = 20261216; Math.random = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; });
  const errs = []; p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  p.on('response', (r) => { if (r.status() >= 400 && !/favicon\.ico$/.test(r.url())) errs.push(r.status() + ' ' + r.url()); });
  // --cfg file.json: the demo's settings (tour, board, plane3d), handed over before the page's own script runs
  const cfgFile = opt('cfg'); if (cfgFile) await p.addInitScript((c) => { window.__demoCfg = c; }, JSON.parse(fs.readFileSync(cfgFile, 'utf8')));
  await p.goto(id === 'sys' ? `${base}${process.env.SYS_PATH || 'systems/'}?rec=1` : id === 'wx' ? `${base}${process.env.WX_PATH || 'weather/'}?rec=1` : aero ? `${base}${process.env.AERO_PATH || 'aero/'}?rec=1` : `${base}planning/demo/?demo=${id}&rec=1`);
  await p.waitForFunction(() => window.__demoReady || window.__demoError, null, { timeout: 180000, polling: 200 });   // timed polling: the 'wx' page holds requestAnimationFrame for its own clock
  const err = await p.evaluate(() => window.__demoError); if (err) throw new Error(err);
  const dur = await p.evaluate(() => window.__demo.duration), info = await p.evaluate(() => window.__demo.info());
  const stills = opt('stills');
  if (stills) {
    const dir = args[args.indexOf('--stills') + 2]; fs.mkdirSync(dir, { recursive: true });
    for (const t of stills.split(',').map(Number).sort((x, y) => x - y)) { await p.evaluate((t) => window.__demo.seek(t), t); await p.screenshot({ path: `${dir}/${id}-${t.toFixed(2)}.png` }); }
  } else {
    const out = args[1], n = Math.round(dur * fps);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', jpeg ? 'mjpeg' : 'png', '-i', '-', '-c:v', 'libx264', '-preset', id === 'wxf' || id === 'rxf' ? 'veryfast' : 'slow', '-crf', crf, '-pix_fmt', 'yuv420p', '-r', String(fps), out], { stdio: ['pipe', 'inherit', 'inherit'] });
    let last = null, png = null;   // a demo that says when nothing changed (sig) has that frame used again
    for (let f = 0; f < n; f++) {
      const sig = await p.evaluate((t) => { window.__demo.seek(t); if (!window.__demo.sig) return null; const s = window.__demo.sig(); let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) | 0; return h + ':' + s.length; }, f / fps);
      if (sig === null || sig !== last || !png) png = await p.screenshot(jpeg ? { type: 'jpeg', quality: 95 } : { type: 'png' });
      last = sig;
      if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); await new Promise((r) => ff.on('close', r));
    console.log(`recorded ${id}: ${n} frames, ${dur} s -> ${out}`);
  }
  console.log(JSON.stringify({ id, duration: dur, info, errors: errs }));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
