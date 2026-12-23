// The land of the Section 8 videos as two pictures from straight above (light and shadows in them), for shots with a moving
// camera: art/land.jpg (the region) and art/far.jpg (everything out to the horizon). Run again after a change to the land:
//   NODE_PATH=$(npm root -g) node bakeland.cjs      (needs http://127.0.0.1:8765/ over the repo, and ffmpeg)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.addInitScript(() => { window.__demoCfg = { world: 'region', duration: 1, bake: true, cam: { p: [0, -40, 9000], t: [0, 0, 0], hfov: 45 } }; });
  await p.goto('http://127.0.0.1:8765/planning/demo/?demo=rxf&rec=1'); await p.waitForFunction(() => window.__demoReady || window.__demoError, null, { timeout: 60000, polling: 200 });
  const out = path.join(__dirname, '../art'), tmp = fs.mkdtempSync('/tmp/bake-'); fs.mkdirSync(out, { recursive: true });
  for (const [name, far, W, N] of [['land', 0, 8192, 4], ['far', 1, 4096, 2]]) {
    const [x0, y0, x1, y1] = await p.evaluate((f) => (f ? window.__as3.OUT : window.__as3.BOUNDS), far), H = Math.round(W * (y1 - y0) / (x1 - x0) / N) * N, w = W / N, h = H / N, parts = [];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = await p.evaluate((a) => window.__as3.bake(...a), [far, x0 + (x1 - x0) * i / N, y1 - (y1 - y0) * (j + 1) / N, x0 + (x1 - x0) * (i + 1) / N, y1 - (y1 - y0) * j / N, w, h]); const f = `${tmp}/${name}-${j}-${i}.png`; fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); parts.push(f); }
    const lay = parts.map((_, k) => `${(k % N) * w}_${Math.floor(k / N) * h}`).join('|');
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...parts.flatMap((f) => ['-i', f]), '-filter_complex', `${parts.map((_, k) => `[${k}]`).join('')}xstack=inputs=${parts.length}:layout=${lay}`, '-q:v', '4', `${out}/${name}.jpg`]);
    console.log(name, W, H, Math.round(fs.statSync(`${out}/${name}.jpg`).size / 1024) + ' KB');
  }
  await b.close(); fs.rmSync(tmp, { recursive: true });
})();
