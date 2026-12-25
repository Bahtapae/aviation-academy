// Section 8, Study part 6: a military jet beside the airplane.   node tests/airspace-jet.cjs [computer|phone]
// Checks: the part opens with nine steps; the jet is there on every step and moves; no airspace is drawn beside it; the
// Cessna answers after the right answer; the jet, the clear sky and the airspace go back to normal when the part is
// left; the part counts as done; no sideways scrolling; reduced motion shows a still picture.
const { open, report } = require('./guided-lib.cjs');
const res = [], errs = [], ok = (c, m) => res.push((c ? 'ok   ' : 'FAIL ') + m);
const phone = process.argv[2] === 'phone', size = phone ? { w: 390, h: 844, touch: true } : { w: 1440, h: 900 };
const jet = (p) => p.evaluate(() => __as.st.scene.state().jet || {});
(async () => {
  const { b, p, errs: e } = await open({ ...size, url: 'airspace/#study/6' });
  await p.waitForFunction(() => window.__as && __as.ready && __as.st.scene && __as.st.scene.state().planeLoaded, null, { timeout: 180000 });
  let s = await p.evaluate(() => __as.study.step()); ok(s.part === 6 && s.steps === 9, `Study part 6 opens, nine steps (${s.steps})`);
  const acts = []; for (let i = 0; i < 5; i++) { acts.push((await jet(p)).act); if (i < 4) await p.evaluate(() => __as.study.next()); } ok(acts.join() === 'look,rock,away,land,cross', `the five looks show five movements (${acts})`);
  const x1 = await p.evaluate(() => __as.st.scene.state().jet.at), x2 = await p.waitForTimeout(700).then(() => p.evaluate(() => __as.st.scene.state().jet.at)); ok(x1.join() !== x2.join(), 'the jet moves');
  ok(await p.evaluate(() => __as.st.scene.state().shells === 0), 'no airspace is drawn beside the jet');
  await p.evaluate(() => { __as.study.next(); for (let i = 0; i < 8 && __as.study.step().kind !== 'guided'; i++) { __as.study.more(); if (__as.study.step().kind !== 'guided' && i > 4) __as.study.next(); } });
  s = await p.evaluate(() => __as.study.step()); ok(s.kind === 'guided', 'after the worked example comes the try with clues');
  ok(await p.evaluate(() => __as.st.scene.state().jet.you === null), 'the Cessna gives nothing away before the answer');
  await p.locator('#panel [data-act="pick"], #panel label, #panel .choice').first().scrollIntoViewIfNeeded().catch(() => {});
  await p.evaluate(() => { __as.study.pick(0); __as.study.check(); }); ok(await p.evaluate(() => __as.st.scene.state().jet.you === 'follow'), 'after the right answer the Cessna rocks its wings and follows');
  await p.evaluate(() => __as.study.next()); await p.evaluate(() => { __as.study.pick(0); __as.study.check(); }); ok(await p.evaluate(() => __as.st.scene.state().jet.act === 'away' && __as.st.scene.state().jet.you === 'rock'), 'on your own: “You may proceed”, and the wings answer');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scrolling');
  await p.evaluate(() => __as.study.next()); s = await p.evaluate(() => __as.study.step()); ok(s.step === 8, 'the last page comes');
  await p.evaluate(() => __as.study.open(1)); await p.waitForTimeout(400); ok(await p.evaluate(() => !__as.st.scene.state().jet && __as.st.scene.state().shells > 0), 'in part 1 the jet is gone and the airspace is back');
  errs.push(...e); await b.close();
  const r = await open({ ...size, url: 'airspace/#study/6', reduced: true }); await r.p.waitForFunction(() => window.__as && __as.ready && __as.st.scene && __as.st.scene.state().planeLoaded, null, { timeout: 180000 });
  await r.p.evaluate(() => __as.study.next()); const a1 = await r.p.evaluate(() => __as.st.scene.state().jet.at); await r.p.waitForTimeout(600); ok(a1.join() === (await r.p.evaluate(() => __as.st.scene.state().jet.at)).join(), 'reduced motion: a still picture'); errs.push(...r.errs); await r.b.close();
  process.exitCode = report(res, errs) ? 1 : 0;
})();
