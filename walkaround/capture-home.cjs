// Captures the homepage's pictures from its own 3D (build-home.mjs --dev first):
//   the opening scene's still pictures (assets/home/stage-*.webp): the first view, exactly as the live scene draws it;
//   cards: the old section pictures from the dioramas page. Since December 30, 2026 the section pictures are the Blender
//   covers of walkaround/covers/, so "cards" would write over them: only use it with OUT=dir.
// The sky in all of them is see-through (WebP with alpha): the page's own color shows behind.
// CHROME=/usr/bin/google-chrome node capture-home.cjs [stage|shots|cards] [ONLY=id,id]  (OUT=dir writes PNG proofs there instead)
// Pictures are drawn at twice their size and scaled down (Pillow, Lanczos) for clean edges.
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const L = require('../tests/guided-lib.cjs');
const ROOT = path.join(__dirname, '..'), DST = path.join(ROOT, 'assets', 'home'); fs.mkdirSync(DST, { recursive: true });
const what = new Set((process.argv[2] || 'stage').split(','));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const PROOF = process.env.OUT || null;
const shrink = (src, outs) => execFileSync('python3', ['-c', `
import sys, json
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGBA')
pre = im.convert('RGBa')  # scaled with premultiplied alpha, so no dark or light line shows round the edges
for dst, w, h, q in json.loads(sys.argv[2]):
    o = pre.resize((w, h), Image.LANCZOS).convert('RGBA')
    if dst.endswith('.webp'): o.save(dst, 'WEBP', quality=q, alpha_quality=90, method=6)
    else: o.save(dst)
`, src, JSON.stringify(outs)]);
const save = async (p, js, tmp) => fs.writeFileSync(tmp, Buffer.from((await p.evaluate(js)).split(',')[1], 'base64'));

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
    // each by day and by night (the dark look)
    const jobs = what.has('stage') ? [['stage-wide', 2000, 1100, 'home', 0.02], ['stage-phone', 900, 1500, 'home', -0.1], ['stage-wide-night', 2000, 1100, 'night', 0.02], ['stage-phone-night', 900, 1500, 'night', -0.1]] : [];
    if (what.has('shots')) for (const id of ['home', 'night']) jobs.push(['shot-' + id, 900, 900, id]);
    for (const [name, w, h, shot, lift = 0] of jobs) {
      if (ONLY && !ONLY.has(name) && !ONLY.has(shot)) continue;
      const ss = PROOF ? 1 : 1.5, t0 = Date.now();
      await grab(`walkaround/dist/home-dev.html?shot=${shot}&w=${w * ss}&h=${h * ss}&lift=${lift}`, w, h, ss, async (p) => {
        const tmp = `/tmp/home-${name}.png`; await save(p, () => { __stage.render(); return document.querySelector('canvas').toDataURL('image/png'); }, tmp);
        shrink(tmp, [[PROOF ? path.join(PROOF, name + '.png') : path.join(DST, name + '.webp'), w, h, 84]]);
      });
      console.log(name, `${((Date.now() - t0) / 1000).toFixed(0)} s`);
    }
  }
  if (what.has('cards')) {
    const WIDE = { systems: 'shift=0.2&drop=0.13&wide=1.16', airports: 'shift=0.22&drop=0.12&wide=1.1' }; // the title needs more sky on these two
    const ids = ['becoming', 'basics', 'flight', 'systems', 'performance', 'weather', 'airports', 'airspace', 'navigation', 'judgment', 'planning', 'maneuvers', 'explore', 'test'];
    for (const id of ids) {
      if (ONLY && !ONLY.has(id)) continue;
      const W = process.env.QUICK ? 640 : 1120, H = process.env.QUICK ? 400 : 700, ss = process.env.QUICK ? 1 : 2, t0 = Date.now();
      await grab(`walkaround/dist/home-dio.html?d=${id}&w=${W * ss}&h=${H * ss}`, W, H, ss, async (p) => {
        const tmp = `/tmp/home-sec-${id}.png`; await save(p, () => { __dio.render(); return __dio.canvas.toDataURL('image/png'); }, tmp);
        shrink(tmp, PROOF ? [[path.join(PROOF, `sec-${id}.png`), W, H, 0]] : [[path.join(DST, `sec-${id}-l.webp`), 1600, 1000, 78], [path.join(DST, `sec-${id}.webp`), W, H, 80], [path.join(DST, `sec-${id}-s.webp`), 560, 350, 80]]);
      });
      if (!PROOF && !['explore', 'test'].includes(id)) await grab(`walkaround/dist/home-dio.html?d=${id}&w=3300&h=1186&${WIDE[id] || 'shift=0.17'}`, 3300, 1186, 1, async (p) => { // the wide picture for the top of the section's own page
        const tmp = `/tmp/home-sec-${id}-w.png`; await save(p, () => { __dio.render(); return __dio.canvas.toDataURL('image/png'); }, tmp); shrink(tmp, [[path.join(DST, `sec-${id}-w.webp`), 2200, 790, 78], [path.join(DST, `sec-${id}-ws.webp`), 1000, 359, 78]]);
      });
      console.log('card', id, `${((Date.now() - t0) / 1000).toFixed(0)} s`);
    }
  }
})().catch((e) => { console.error(e); process.exit(1); });
