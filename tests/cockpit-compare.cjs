// Captures the same cockpit views for a before/after comparison:
//   seat.png        pilot-seat view straight ahead (question panel tucked away, clear weather)
//   panel.png       the six-pack, cropped from the seat view at the same camera, then the same crop at 2x
//   close.png       an instrument close-up: looking at the six-pack with the view narrowed 3x (zoom, or the same field of
//                   view set directly on a build without zoom)
//   side-a/b.png    the left side window, 4 s of scene time apart (motion)
//   side-c/d.png    the same, looking a little further forward
// Run: node tests/cockpit-compare.cjs <outDir> [baseUrl] [width] [height]
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const OUT = process.argv[2], BASE = process.argv[3] || 'http://127.0.0.1:8765/', W = +(process.argv[4] || 1600), H = +(process.argv[5] || 900);
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(BASE + 'cockpit/'); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__cockpit && document.querySelector('#fade').classList.contains('out'), null, { timeout: 180000 });
  await p.click('#sheet-handle');                                      // tuck the question panel away
  await p.waitForFunction(() => __cockpit.view.r === 0 && __cockpit.view.b === 0, null, { timeout: 60000 });
  const at = (t) => p.waitForFunction((tt) => __cockpit.t >= tt, t, { timeout: 300000, polling: 50 });
  await p.evaluate(() => __cockpit.setLook(0, -9 * Math.PI / 180)); await at(14);
  await p.screenshot({ path: path.join(OUT, 'seat.png') });
  // where the six-pack is on screen (from the model, so both versions crop the same place)
  const box = await p.evaluate(() => {
    const C = __cockpit, G = C.plane.gauges, pts = [];
    for (const k of ['asi', 'alt', 'tc', 'vsi']) { const v = new C.eye.constructor(); G[k].group ? G[k].group.getWorldPosition(v) : G[k].needle.getWorldPosition(v); pts.push(v.project(C.nearCam)); }
    const xs = pts.map((q) => (q.x + 1) / 2 * innerWidth), ys = pts.map((q) => (1 - q.y) / 2 * innerHeight);
    const pad = 70; return { x: Math.min(...xs) - pad, y: Math.min(...ys) - pad, width: Math.max(...xs) - Math.min(...xs) + 2 * pad, height: Math.max(...ys) - Math.min(...ys) + 2 * pad };
  });
  await p.screenshot({ path: path.join(OUT, 'panel.png'), clip: box });
  // instrument close-up at 3x
  await p.evaluate(() => {
    const C = __cockpit, d = Math.PI / 180; C.setLook(-2.6 * d, -25.5 * d);
    if (C.setZoom) C.setZoom(3); else for (const c of [C.farCam, C.nearCam]) { c.fov = 2 * Math.atan(Math.tan((c.fov * d) / 2) / 3) / d; c.updateProjectionMatrix(); }
  });
  await p.waitForFunction(() => !__cockpit.zoom || Math.abs(__cockpit.zoom.v - 3) < 0.003, null, { timeout: 120000 });
  { const t = await p.evaluate(() => __cockpit.t); await at(t + 1); }
  await p.screenshot({ path: path.join(OUT, 'close.png') });
  await p.evaluate(() => { const C = __cockpit, d = Math.PI / 180; if (C.setZoom) C.setZoom(1); else for (const c of [C.farCam, C.nearCam]) { c.fov = 2 * Math.atan(Math.tan((c.fov * d) / 2) * 3) / d; c.updateProjectionMatrix(); } });
  await p.waitForFunction(() => !__cockpit.zoom || Math.abs(__cockpit.zoom.v - 1) < 0.003, null, { timeout: 120000 });
  // side window, in motion
  await p.evaluate(() => __cockpit.setLook(-80 * Math.PI / 180, -14 * Math.PI / 180));
  const t0 = await p.evaluate(() => __cockpit.t); await at(t0 + 1.5);
  await p.screenshot({ path: path.join(OUT, 'side-a.png') });
  const t1 = await p.evaluate(() => __cockpit.t); await at(t1 + 4);
  await p.screenshot({ path: path.join(OUT, 'side-b.png') });
  // the same side window, looking a little further forward (more window, less door post)
  await p.evaluate(() => __cockpit.setLook(-64 * Math.PI / 180, -10 * Math.PI / 180));
  { const t = await p.evaluate(() => __cockpit.t); await at(t + 1.5); } await p.screenshot({ path: path.join(OUT, 'side-c.png') });
  { const t = await p.evaluate(() => __cockpit.t); await at(t + 4); } await p.screenshot({ path: path.join(OUT, 'side-d.png') });
  fs.writeFileSync(path.join(OUT, 'info.json'), JSON.stringify({ W, H, box, errs }, null, 1));
  console.log('captured', OUT, JSON.stringify(box), errs.length ? 'errors: ' + errs.join(' | ') : 'no errors');
  await b.close();
})();
