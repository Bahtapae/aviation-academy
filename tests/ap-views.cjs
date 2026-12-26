// Section 7 Stage 1: fixed pictures of the same places in the real page, for the checkpoint report.
// Run: CHROME=/usr/bin/google-chrome node tests/ap-views.cjs   -> test-output/apv-*.png
// Each place is shown from the seat (or a fixed outside camera) by day, at dusk and at night, and the
// diagram is zoomed to the same point, so the cockpit view and the chart can be compared side by side.
const { open, OUT } = require('./guided-lib.cjs');
const path = require('path');

(async () => {
  const { p, b, errs } = await open({ w: 1440, h: 900, url: 'airports/#preview' });
  await p.addInitScript(() => { window.__AP_FAST = 1; });
  await p.reload();
  await p.waitForFunction(() => window.__ap && __ap.S, null, { timeout: 300000 });
  await p.click('#go');
  await p.waitForFunction(() => /Find your airplane/.test((document.querySelector('#task .qc-sit h3, #task h2') || {}).textContent || ''), null, { timeout: 120000 });
  const view3d = { x: 0, y: 0, width: 988, height: 900 };
  const snap = async (name, wait = 1800) => { await p.waitForTimeout(wait); await p.screenshot({ path: path.join(OUT, `apv-${name}.png`), clip: view3d }); console.log('saved apv-' + name); };
  const dgSnap = async (name) => { await p.click('#tabs [data-tab=diagram]').catch(() => {}); await p.waitForTimeout(300); await p.locator('#dgwrap').screenshot({ path: path.join(OUT, `apv-${name}.png`) }); console.log('saved apv-' + name); };
  const tod = (t) => p.evaluate((t) => { __ap.S.setTod(t); for (const b of document.querySelectorAll('#tod [data-tod]')) b.classList.toggle('on', b.dataset.tod === t); }, t);
  const seat = (x, y, hdg, yaw, pitch) => p.evaluate(([x, y, hdg, yaw, pitch]) => { __ap.S.setView('seat'); __ap.S.setPose({ x, y, hdg }); __ap.S.look(yaw, pitch); __ap.dg.setYou({ x, y, hdg }); }, [x, y, hdg, yaw, pitch]);
  const shotAt = (s) => p.evaluate((s) => { __ap.S.setView('shot', s); }, s);
  // keep the other Cessna out of these pictures
  await p.evaluate(() => { __ap.S.setOther('n127av', null); __ap.dg.setOther(null); });

  // 1. the A/C intersection from the seat, the sign array on the left (the same freeze point as the preview)
  const ac = await p.evaluate(() => __ap.OWN.at(__ap.D.ac));
  for (const t of ['day', 'dusk', 'night']) { await tod(t); await seat(ac.x, ac.y, ac.hdg, -48, -4); await snap(`intersection-seat-${t}`); }
  await p.evaluate(() => { __ap.dg.zoom({ x: -135, y: 630 }, 0.6); __ap.dg.highlight(-135, 612); });
  await dgSnap('intersection-diagram');
  // 2. approaching the hold line from the seat, 18 m before it
  for (const t of ['day', 'night']) { await tod(t); await seat(-120, 944, 0, 0, -6); await snap(`hold-seat-${t}`); }
  // 3. the hold line and its sign from outside, your airplane stopped 2 m before the solid lines
  await p.evaluate(() => { __ap.S.setPose({ x: -120, y: 959.8, hdg: 0 }); });
  for (const t of ['day', 'night']) { await tod(t); await shotAt({ p: [-124, 942, 4.0], t: [-129, 961, 0.4], hfov: 56 }); await snap(`hold-out-${t}`); }
  await p.evaluate(() => { __ap.dg.zoom({ x: -150, y: 960 }, 0.6); __ap.dg.highlight(-120, 962); });
  await dgSnap('hold-diagram');
  // 4. runway 18 from its north end: displaced threshold, threshold bar, PAPI on the left, REIL
  await p.evaluate(() => { __ap.S.setPose({ x: -195, y: 315, hdg: 90 }); });
  for (const t of ['day', 'night']) { await tod(t); await shotAt({ p: [0, 1620, 14], t: [0, 1250, 0], hfov: 44 }); await snap(`rwy18-${t}`); }
  // 5. the whole field from above, south-west
  await tod('day'); await shotAt({ p: [-900, -500, 700], t: [-120, 700, 0], hfov: 50 }); await snap('field-day', 2500);
  console.log(errs.length ? 'page errors: ' + errs.slice(0, 3).join(' | ') : 'no page errors');
  await b.close();
})().catch((e) => { console.error(e); process.exit(2); });
