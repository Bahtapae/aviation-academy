// The guided flight, ground branch: read the briefing, find the two cues, choose to delay. The airplane must stay on
// the ramp, the debrief must open with the reasoning, Study must open from it and return to it, and the decision can
// be replayed. Run: node tests/guided-delay.cjs
const { open, report } = require('./guided-lib.cjs');
(async () => {
  const fonts = process.env.PJR_FONTS ? require(process.env.PJR_FONTS) : null;
  const { b, p, errs, shot, ready, pick, readTabs, state } = await open({ fonts }); const res = [], ok = (c, m) => { res.push((c ? 'PASS ' : 'FAIL ') + m); if (!c) console.log('FAIL', m); };
  // the start screen is usable before the 3D scene has loaded
  await p.waitForSelector('#jgo-fly');
  const start = await p.evaluate(() => { const a = document.querySelector('#jgo-study').getBoundingClientRect(), f = document.querySelector('#jgo-fly').getBoundingClientRect(); return { sameRow: Math.abs(a.top - f.top) < 4, studyLeft: a.left < f.left, study: document.querySelector('#jgo-study').textContent, fly: document.querySelector('#jgo-fly').textContent, lines: [...document.querySelectorAll('.jway > p')].map((e) => e.textContent.length), resume: document.querySelector('#jresume').hidden, restart: document.querySelector('#jrestart').hidden }; });
  ok(start.sameRow && start.studyLeft && start.study === 'Study for This Flight' && start.fly === 'Start Guided Flight', 'Study for This Flight sits directly beside Start Guided Flight');
  ok(start.lines.length === 2 && start.lines.every((n) => n > 30 && n < 130), 'each has one short line to help choose');
  ok(start.resume && start.restart, 'a first-time student sees no resume or restart');
  await ready(); await shot('pjr-01-start');
  await p.click('#jgo-fly');
  await p.waitForSelector('#fcard:not([hidden]) [role=tab]');
  let s = await state(); ok(s.active === 'briefing' && s.mode === 'preflight' && s.paused, 'Start Guided Flight opens the briefing, on the ground');
  ok(await p.locator('#fcard #snext').isDisabled(), 'the next step waits until all three documents have been opened');
  // the way back to the two ways in, mid-flight: the flight waits, Study opens, and the same card is there afterwards
  await p.click('#fmenu'); ok(await p.locator('#jstart').isVisible() && (await p.locator('#jgo-fly').textContent()) === 'Continue the flight' && await p.locator('#jrestart').isVisible(), '“Study or restart” reopens the two ways in, now with Continue the flight and Restart the flight');
  await p.click('#jgo-study'); await p.waitForSelector('#jstudy .jhome'); await p.click('#jback'); await p.click('#jgo-fly');
  ok(!(await p.locator('#jstart').isVisible()) && (await state()).active === 'briefing' && await p.locator('#fcard [role=tab]').first().isVisible(), 'Continue the flight returns to the same card');
  await shot('pjr-02-briefing');
  await readTabs();
  // find the concern: a wrong line first, then the right one
  await pick(p.locator('#sp-wx .jhot').nth(0)); ok(/Not this one/.test(await p.locator('#sfb').textContent()) && /Review this concept: Personal minimums/.test(await p.locator('#fcard .sreview').textContent()), 'a line inside the limits is explained, not accepted, and Review this concept is offered');
  await pick(p.locator('#sp-wx .jhot').nth(2)); ok(/Yes\./.test(await p.locator('#sfb').textContent()), 'the thunderstorm line is the concern');
  await p.locator('#st-min').click(); ok(await p.locator('#sp-min [data-min=ts].hit').count() === 1, 'the matching personal minimum is highlighted beside it'); await shot('pjr-03-minimum-highlighted');
  await p.click('#snext');
  await pick(p.locator('#sp-msg .jhot').nth(1)); ok(/Yes\./.test(await p.locator('#sfb').textContent()), 'the deadline in the passenger message is the pressure'); await shot('pjr-04-message');
  await p.click('#snext');
  ok(await p.locator('[data-plan]').count() === 3, 'three plans to choose from');
  await pick('[data-plan=delay]'); await p.click('#sgo');
  await p.waitForSelector('#fend:not([hidden])');
  s = await state();
  ok(s.mode === 'preflight' && s.t === 0 && s.alt === 0 && s.sc.plan === 'delay', 'choosing to delay keeps the airplane on the ground');
  const deb = await p.evaluate(() => ({ h: document.querySelector('#fend h2').textContent, rows: document.querySelectorAll('#fend .sdebrief tbody tr').length, text: document.querySelector('#fend').textContent, links: [...document.querySelectorAll('#fend .sconcept a')].map((a) => a.href) }));
  ok(deb.rows === 3 && /Missed at first/.test(deb.text) && /Noticed first time/.test(deb.text) && /Delay/.test(deb.text), 'the debrief shows the cue missed at first, the cue noticed, and the decision');
  ok(deb.links.length === 3 && deb.links.every((u) => /faa\.gov/.test(u)), 'the debrief names the FAA concept with links to the sources');
  await shot('pjr-05-ground-debrief');
  // Study from the debrief, and back to the same place
  await p.click('#fend [data-study=pressure]'); await p.waitForSelector('#jstudy .jcard[data-card=pressure]');
  ok((await p.locator('#jstudy h1').textContent()) === 'External pressure' && /External pressure/.test(await p.locator('#fend [data-study=pressure]').first().textContent()) && (await p.locator('#jret').textContent()) === 'Back to the debrief', 'the debrief opens the study card with the same name');
  await p.click('#jret'); ok(await p.locator('#fend').isVisible() && !(await p.locator('#jstudy').isVisible()), 'and returns to the debrief');
  // replay the decision
  await p.click('#fredo'); await p.waitForSelector('#fcard:not([hidden]) [role=tab]');
  s = await state(); ok(s.active === 'briefing' && s.sc.plan === null && s.sc.wxCue === null, 'Replay this decision opens the briefing again with a clean slate');
  ok(errs.length === 0, 'no page errors'); const fail = report(res, errs); await b.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
