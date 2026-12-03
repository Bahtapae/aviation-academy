// Simulator regression test: arrives from the home page's "Explore the Cessna" link, then checks free flight (W key),
// the Fly-to camera moves, the door, getting in, slow motion, replay, getting out, and the link back to the course.
// Run: node tests/simulator.cjs [baseUrl]. It uses software WebGL, so moves take far longer than on a real screen.
const { chromium } = require('playwright');
const path = require('path'); const OUT = path.join(__dirname, '..', 'test-output'), tag = 'sim'; const BASE = process.argv[2] || 'http://127.0.0.1:8765/';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 800, height: 500 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/fonts|ERR_TUNNEL|Failed to load/.test(m.text())) errs.push(m.text()); });
  const res = []; const ok = (c, m) => { res.push((c ? 'PASS ' : 'FAIL ') + m); };
  // Arrive the way a student does: from the site's home page link
  await p.goto(BASE); await p.waitForTimeout(1500);
  const link = p.getByRole('link', { name: /Explore the (Cessna|plane)/ }).first();
  ok(await link.count() > 0, 'site has an Explore link to the simulator');
  await link.click(); await p.waitForURL(/walkaround/);
  await p.waitForFunction(() => window.__c172 && !document.querySelector('#loading:not([hidden])') , null, { timeout: 120000 }).catch(() => {});
  await p.waitForFunction(() => window.__c172, null, { timeout: 120000 });
  await p.evaluate(() => __c172.setLevel(2, false)); await p.waitForTimeout(3000);
  const click = (sel) => p.evaluate((sel) => document.querySelector(sel).click(), sel); // DOM click: real handlers, no pointer wait on a busy software-GL page
  const st = () => p.evaluate(() => { const c = __c172; return { mode: c.rig.mode, pos: c.rig.pos.toArray(), door: c.door.state, ang: c.door.angle, move: !!c.move }; });
  const waitIdle = (ms = 180000) => p.waitForFunction(() => !__c172.move, null, { timeout: ms });
  let s = await st(); ok(s.mode === 'explore' || s.mode === 'moving', 'loads in explore mode (' + s.mode + ')'); await waitIdle();
  // WASD free flight
  const before = (await st()).pos; await p.keyboard.down('w'); await p.waitForTimeout(3000); await p.keyboard.up('w'); await p.waitForTimeout(400);
  const after = (await st()).pos; const d = Math.hypot(after[0] - before[0], after[1] - before[1], after[2] - before[2]);
  ok(d > 0.3, `W key flies the camera forward (${d.toFixed(2)} m)`);
  // Camera moves via Fly-to buttons
  for (const spot of ['nose', 'tail', 'door']) {
    await click(`#spots [data-spot="${spot}"]`); await p.waitForTimeout(300); const m = await st();
    ok(m.move, `"${spot}" button starts a camera move`); await waitIdle(); ok((await st()).mode === 'explore', `"${spot}" move lands back in explore mode`);
  }
  await p.screenshot({ path: `${OUT}/${tag}-door-spot.png` });
  // Door: closed → opening → open
  ok((await st()).door === 'closed', 'door starts closed');
  await p.evaluate(() => __c172.toggleDoor()); await p.waitForTimeout(400); ok(['opening', 'open'].includes((await st()).door), 'door begins opening (handle, latch, swing)');
  await p.waitForFunction(() => __c172.door.state === 'open', null, { timeout: 90000 }); ok((await st()).ang > 1, `door swings open (${((await st()).ang * 57.3).toFixed(0)}°)`);
  // Cockpit entry via the on-screen button
  const gi = p.locator('#getin:not([hidden]), #getin2:not([hidden])').first(); ok(await gi.count() > 0, 'Get in button is visible with the door open');
  await gi.evaluate((e) => e.click()); await p.waitForTimeout(300); ok((await st()).move, 'Get in starts the entry move');
  const t0 = Date.now(); await p.waitForFunction(() => __c172.rig.mode === 'seated', null, { timeout: 180000 });
  ok(true, `seated in the left seat after ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  await p.waitForTimeout(800); await p.screenshot({ path: `${OUT}/${tag}-seated.png` });
  ok(!(await p.locator('#seatbar').isHidden()), 'seat bar (Get out, Replay, Slow motion, Look ahead) is shown');
  // Slow motion + replay transition
  await click('#slow'); ok((await p.locator('#slow').getAttribute('aria-pressed')) === 'true', 'slow motion toggles on');
  await click('#slow');
  await click('#replay'); await p.waitForTimeout(400); ok((await st()).move, 'Replay starts the exit move');
  await p.waitForFunction(() => __c172.rig.mode === 'seated', null, { timeout: 300000 }); ok(true, 'Replay gets out and back in to the seat');
  // Get out
  await p.waitForTimeout(600); await click('#out'); await p.waitForFunction(() => __c172.rig.mode === 'explore', null, { timeout: 180000 }); ok(true, 'Get out returns to explore mode');
  // Door closes
  await p.evaluate(() => __c172.toggleDoor()); await p.waitForFunction(() => __c172.door.state === 'closed', null, { timeout: 90000 }); ok(true, 'door closes and latches');
  // Back link to the course
  const back = await p.locator('a[href="../"]').count(); ok(back > 0, 'Back-to-course link present');
  ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
  console.log(res.join('\n')); await b.close(); if (res.some(r => r.startsWith('FAIL'))) process.exit(1);
})();
