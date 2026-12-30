// Section 2 cockpit test. Starts from the home page, opens Section 2, clicks "Enter cockpit", then looks left at the
// wing for 30 seconds and checks: the seat and the wing stay put on screen while the ground and the clouds travel
// past. Then exits back to Section 2.  Run: node tests/cockpit.cjs [baseUrl]   (software WebGL: slow but real time)
const { chromium } = require('playwright');
const path = require('path');
const BASE = process.argv[2] || 'http://127.0.0.1:8765/', OUT = path.join(__dirname, '..', 'test-output');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 900, height: 560 } }); const errs = [], res = [];
  const ok = (c, m) => res.push((c ? 'PASS ' : 'FAIL ') + m);
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/fonts|ERR_/.test(m.text())) errs.push(m.text().slice(0, 200)); });

  await p.goto(BASE); await p.waitForTimeout(600);
  await p.click('#outline-btn'); await p.locator('#outline-dlg .outline a[href="course/judgment/"]').click();
  ok(await p.locator('h1', { hasText: 'Pilot judgment and risk' }).isVisible(), 'Section 10 opens from the course outline');
  const enter = p.getByRole('link', { name: /cockpit/i });
  ok(await enter.isVisible(), 'Section 10 has its own "Enter cockpit" button');
  await enter.click(); await p.waitForURL(/\/cockpit\/$/, { timeout: 90000, waitUntil: 'commit' });
  await p.waitForFunction(() => window.__cockpit && document.querySelector('#fade').classList.contains('out'), null, { timeout: 120000 });
  ok(true, 'the cockpit fades in (no walkaround, boarding or takeoff)');
  const c0 = await p.evaluate(() => ({ eye: __cockpit.eye.toArray(), cam: __cockpit.nearCam.position.toArray(), t: __cockpit.t }));
  ok(Math.hypot(c0.cam[0] - c0.eye[0], c0.cam[1] - c0.eye[1], c0.cam[2] - c0.eye[2]) < 1e-6, 'the camera starts at the left-seat eye point');
  await p.screenshot({ path: path.join(OUT, '20-cockpit-ahead.png') });

  // the question panel starts open in clear weather; tuck it away so the whole view can be checked
  const s0 = await p.evaluate(() => ({ open: document.querySelector('#study').dataset.open, storm: __cockpit.storm.level }));
  ok(s0.open === 'true' && s0.storm === 0, 'the question panel is open and the weather is clear on arrival');
  await p.click('#sheet-handle'); await p.waitForTimeout(1500);
  // look left at the wing
  // (the head turns for about a second of scene time; a slow computer needs longer for that)
  { const t0 = await p.evaluate(() => __cockpit.t); await p.click('[data-view="left"]'); await p.waitForTimeout(2500); await p.waitForFunction((t) => __cockpit.t >= t + 3, t0, { timeout: 120000 }); }
  const sample = () => p.evaluate(() => {
    const C = __cockpit, T = C.plane.group.parent; // project fixed points of the airplane and of the moving world to the screen
    const V = (x, y, z) => new C.nearCam.position.constructor(x, y, z);
    const px = (v, cam) => { const q = v.clone().project(cam); return [(q.x + 1) / 2 * innerWidth, (1 - q.y) / 2 * innerHeight, q.z]; };
    const wing = px(V(-2.75, 1.97, -2.4), C.nearCam);                         // a point on the underside of the left wing
    const cl = C.clouds.list.map((c) => ({ x: c.position.x, z: c.position.z, s: px(c.position.clone().add(V(0, c.userData.width * 0.25, 0)), C.farCam) }));
    return { t: C.t, off: C.ground.uniforms.uOff.value.x, cam: C.nearCam.position.toArray(), rot: [C.nearCam.rotation.x, C.nearCam.rotation.y], wing, cl };
  });
  const shots = [], samples = [];
  for (let i = 0; i <= 3; i++) {
    // wait for 10 s of scene time (the software renderer here runs below real time; on a normal screen it is real time)
    if (i) await p.waitForFunction((t) => __cockpit.t >= t, samples[0].t + i * 10, { timeout: 120000, polling: 200 });
    samples.push(await sample()); const f = path.join(OUT, `21-cockpit-left-${i * 10}s.png`); await p.screenshot({ path: f }); shots.push(f);
  }
  const a = samples[0], z = samples[3], secs = z.t - a.t;
  ok(secs >= 29.9, `30 seconds of cruise passed in the scene (${secs.toFixed(1)} s)`);
  ok(samples.every(s => Math.hypot(s.cam[0] - a.cam[0], s.cam[1] - a.cam[1], s.cam[2] - a.cam[2]) < 1e-6 && Math.abs(s.rot[0] - a.rot[0]) < 1e-6 && Math.abs(s.rot[1] - a.rot[1]) < 1e-6), 'the viewpoint stays anchored to the seat: no drift, no shake');
  ok(samples.every(s => Math.hypot(s.wing[0] - a.wing[0], s.wing[1] - a.wing[1]) < 0.5), `the wing stays at the same spot on screen (${a.wing.map(n => n.toFixed(0)).slice(0, 2).join(', ')} px)`);
  const moved = z.off - a.off;
  const spd = await p.evaluate(() => __cockpit.speed);
  ok(moved > 0.97 * spd * secs && moved < 1.03 * spd * secs, `the ground slid back ${moved.toFixed(0)} m beneath the wing (${(spd / 0.514444).toFixed(0)} kt true airspeed ≈ ${spd.toFixed(0)} m/s)`);
  // a cloud on the left that was visible on screen at the start has travelled across the view
  const vis = (s) => s[2] < 1 && s[0] > 0 && s[0] < 900 && s[1] > 0 && s[1] < 560;
  const passing = a.cl.map((c, i) => ({ c, d: z.cl[i] })).filter(({ c }) => c.z < 0 && vis(c.s));
  const travelled = passing.map(({ c, d }) => (vis(d.s) ? Math.hypot(d.s[0] - c.s[0], d.s[1] - c.s[1]) : 900)).sort((x, y) => y - x);
  ok(passing.length > 0 && travelled[0] > 120, `clouds visibly travel past (${passing.length} in view, fastest moved ${travelled[0]?.toFixed(0)} px or left the view)`);
  // pixels: the wing patch stays the same while the ground seen through the window changes (decoded in the page with a 2D canvas)
  const fs = require('fs'), b64 = (f) => fs.readFileSync(f).toString('base64');
  const [wx, wy] = a.wing.map(Math.round);
  const px = await p.evaluate(async ([A, B, wx, wy]) => {
    const load = (d) => new Promise((r) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); r(g); }; im.src = 'data:image/png;base64,' + d; });
    const [g0, g3] = await Promise.all([load(A), load(B)]);
    const diff = (x, y, r) => { const d0 = g0.getImageData(x - r, y - r, 2 * r + 1, 2 * r + 1).data, d3 = g3.getImageData(x - r, y - r, 2 * r + 1, 2 * r + 1).data; let s = 0, n = 0; for (let i = 0; i < d0.length; i += 4) { s += Math.abs(d0[i] - d3[i]) + Math.abs(d0[i + 1] - d3[i + 1]) + Math.abs(d0[i + 2] - d3[i + 2]); n += 3; } return s / n; };
    return { wing: diff(wx, wy, 6), ground: diff(700, 470, 30) };
  }, [b64(shots[0]), b64(shots[3]), wx, wy]);
  ok(px.wing < 4, `the wing pixels are unchanged after 30 s (mean difference ${px.wing.toFixed(1)} of 255)`);
  ok(px.ground > 6, `the ground seen through the window has changed after 30 s (mean difference ${px.ground.toFixed(1)} of 255)`);
  // exit
  await p.click('#exit'); await p.waitForURL(/\/course\/judgment\/$/, { timeout: 15000 }); await p.waitForTimeout(500);
  ok(await p.locator('h1', { hasText: 'Pilot judgment and risk' }).isVisible(), 'Exit cockpit returns to Section 2');
  ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
  console.log(res.join('\n')); await b.close();
  if (res.some(r => r.startsWith('FAIL'))) process.exit(1);
})();
