// Captures the homepage's pictures from its own 3D (build-home.mjs --dev first):
//   the stage's still picture (assets/home/stage-*.webp): the opening view, exactly as the live stage draws it;
//   each section's cover (assets/home/sec-<id>.webp, -s small, -l large for the section's own page), from the dioramas page.
// CHROME=/usr/bin/google-chrome node capture-home.cjs [stage|shots|cards] [ONLY=id,id]  (OUT=dir writes PNG proofs there instead)
// Pictures are drawn at twice their size and scaled down (Pillow, Lanczos) for clean edges.
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const L = require('../tests/guided-lib.cjs');
const ROOT = path.join(__dirname, '..'), DST = path.join(ROOT, 'assets', 'home'); fs.mkdirSync(DST, { recursive: true });
const what = new Set((process.argv[2] || 'stage,cards').split(','));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const PROOF = process.env.OUT || null;
const shrink = (src, dst, w, h, q = 84) => execFileSync('python3', ['-c', `
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB').resize((int(sys.argv[3]), int(sys.argv[4])), Image.LANCZOS)
if sys.argv[2].endswith('.webp'): im.save(sys.argv[2], 'WEBP', quality=int(sys.argv[5]), method=6)
else: im.save(sys.argv[2])
`, src, dst, String(w), String(h), String(q)]);

async function grab(url, w, h, ss, fn) {
  const o = await L.open({ w: w * ss, h: h * ss, url });
  const p = o.p;
  await p.waitForFunction(() => document.body.dataset.ready, null, { timeout: 600000 });
  const st = await p.evaluate(() => document.body.dataset.ready); if (st !== '1') throw new Error('page failed: ' + await p.evaluate(() => document.body.dataset.err));
  await fn(p);
  if (o.errs.length) console.log('  page errors:', o.errs.slice(0, 4).join(' | '));
  await o.b.close();
}

(async () => {
  if (what.has('stage') || what.has('shots')) {
    // the opening view for a wide screen (about square) and for a phone (wider than tall); shots: every section's pose (proofs)
    const jobs = what.has('stage') ? [['stage-wide', 840, 1000, 'home', 0.07], ['stage-phone', 780, 440, 'home', 0]] : [];
    if (what.has('shots')) for (const id of ['home', 'becoming', 'basics', 'flight', 'systems', 'performance', 'weather', 'airports', 'airspace', 'navigation', 'judgment', 'planning']) jobs.push(['shot-' + id, 900, 900, id]);
    for (const [name, w, h, shot, lift = 0] of jobs) {
      if (ONLY && !ONLY.has(name) && !ONLY.has(shot)) continue;
      const ss = 2, t0 = Date.now();
      await grab(`walkaround/dist/home-dev.html?shot=${shot}&w=${w * ss}&h=${h * ss}&lift=${lift}`, w, h, ss, async (p) => {
        await p.waitForTimeout(400); const tmp = `/tmp/home-${name}.png`; await p.locator('canvas').screenshot({ path: tmp });
        const out = PROOF ? path.join(PROOF, name + '.png') : path.join(DST, name + '.webp');
        shrink(tmp, out, w, h, 86);
      });
      console.log(name, `${((Date.now() - t0) / 1000).toFixed(0)} s`);
    }
  }
  if (what.has('cards')) {
    const ids = ['becoming', 'basics', 'flight', 'systems', 'performance', 'weather', 'airports', 'airspace', 'navigation', 'judgment', 'planning', 'explore', 'test'];
    for (const id of ids) {
      if (ONLY && !ONLY.has(id)) continue;
      const W = process.env.QUICK ? 640 : 1120, H = process.env.QUICK ? 400 : 700, ss = process.env.QUICK ? 1 : 2, t0 = Date.now();
      await grab(`walkaround/dist/home-dio.html?d=${id}&w=${W * ss}&h=${H * ss}`, W, H, ss, async (p) => {
        await p.waitForTimeout(400); const tmp = `/tmp/home-sec-${id}.png`; await p.locator('canvas').screenshot({ path: tmp });
        if (PROOF) shrink(tmp, path.join(PROOF, `sec-${id}.png`), W, H);
        else { shrink(tmp, path.join(DST, `sec-${id}-l.webp`), 1600, 1000, 80); shrink(tmp, path.join(DST, `sec-${id}.webp`), W, H, 82); shrink(tmp, path.join(DST, `sec-${id}-s.webp`), 560, 350, 80); }
      });
      console.log('card', id, `${((Date.now() - t0) / 1000).toFixed(0)} s`);
    }
  }
})().catch((e) => { console.error(e); process.exit(1); });
