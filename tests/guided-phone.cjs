// The guided flight on a phone held upright, by touch: the briefing as a bottom sheet, then (skipping ahead on the
// flight clock) the en-route update, where the storm must stay visible above the sheet. Run: node tests/guided-phone.cjs
const { open } = require('./guided-lib.cjs');
(async () => {
  const fonts = process.env.PJR_FONTS ? require(process.env.PJR_FONTS) : null;
  const { b, p, errs, shot, ready, board, state } = await open({ fonts, w: 390, h: 844, touch: true });
  // tap a control in its padding: underlined words inside a choice open their definition instead
  const tapPad = async (l) => { l = typeof l === 'string' ? p.locator(l).first() : l; await l.scrollIntoViewIfNeeded(); const r = await l.boundingBox(); await p.touchscreen.tap(r.x + r.width - 5, r.y + r.height - 4); }; const res = [], ok = (c, m) => { res.push((c ? 'PASS ' : 'FAIL ') + m); console.log((c ? 'PASS ' : 'FAIL ') + m); };
  await ready(); await p.tap('#jgo-fly'); await p.waitForSelector('#fcard:not([hidden]) [role=tab]');
  const sheet = async () => p.evaluate(() => { const r = document.querySelector('#fcard').getBoundingClientRect(); return { top: r.top / innerHeight, bottom: Math.round(r.bottom), w: r.width, over: document.documentElement.scrollWidth > innerWidth, tabs: [...document.querySelectorAll('#fcard [role=tab]')].map((t) => t.getBoundingClientRect().height) }; });
  let sh = await sheet(); ok(sh.top >= 0.26 && sh.bottom === 844 && sh.w === 390 && !sh.over, `the briefing is a bottom sheet that leaves the top of the scene visible (starts at ${(sh.top * 100).toFixed(0)}% of the height)`);
  ok(sh.tabs.length === 3 && sh.tabs.every((h) => h >= 44), 'its three tabs are full-size touch targets'); await shot('pjr-30-phone-briefing');
  for (const t of await p.locator('#fcard [role=tab]').all()) await t.tap(); await p.tap('#fcard #snext'); await tapPad(p.locator('#sp-wx .jhot').nth(2)); await p.tap('#snext'); await tapPad(p.locator('#sp-msg .jhot').nth(1)); await p.tap('#snext');
  await tapPad('[data-plan=go]'); await p.tap('#sgo'); ok((await state()).sc.plan === 'go', 'a plan can be chosen by touch');
  // skip the walkaround and the early flight: this run is about the en-route card on a small screen
  await p.evaluate(() => { const f = __flight; f.runner.cps.forEach((c) => { if (c.t < f.flight.moments['enroute.decision'] - 1) c.fired = c.skipped = true; }); document.body.classList.remove('need-preflight'); __c172.refreshUI(); });
  await board(); await p.evaluate(() => { __flight.t = __flight.flight.moments['enroute.decision'] - 12; __flight.F.rate = 2; });
  await p.waitForFunction(() => __flight.runner.st.paused, null, { timeout: 600000, polling: 250 }); await p.evaluate(() => { __flight.F.rate = 1; });
  sh = await sheet(); const s = await state(); ok(s.active === 'storm-update' && sh.top >= 0.26, `the en-route update leaves the top ${(sh.top * 100).toFixed(0)}% of the screen to the windshield`);
  await shot('pjr-31-phone-decision', 4000);
  for (const t of await p.locator('#fcard [role=tab]').all()) await t.tap(); await p.tap('#fcard #snext'); await tapPad(p.locator('#sp-upd .jhot').nth(0)); await p.tap('#snext'); await tapPad('[data-go=divert]'); await p.tap('#sgo');
  await p.waitForFunction(() => !__flight.runner.st.paused, null, { timeout: 30000 }); ok((await state()).sc.enroute === 'divert', 'the decision can be made by touch, and the flight goes on');
  ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs[0] : ''));
  const fail = res.filter((r) => r.startsWith('FAIL')).length; console.log(`\n${res.length - fail} passed, ${fail} failed`); await b.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
