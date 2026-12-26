// Section 8, Study part 7: aerobatics, parachutes and dropping things.   node tests/airspace-show.cjs [computer|phone]
// Checks: the part opens with its guess and twelve steps; every step draws the things its text is about; a wrong answer is
// explained and the right one stays green; the answer draws the lowest height; the things are gone in part 1; the part
// counts as done; a test holds 30 questions, two of them from part 7, and a wrong answer to each of the four is explained;
// no sideways scrolling; reduced motion shows a still picture.
const { open, report } = require('./guided-lib.cjs');
const res = [], errs = [], ok = (c, m) => res.push((c ? 'ok   ' : 'FAIL ') + m);
const phone = process.argv[2] === 'phone', size = phone ? { w: 390, h: 844, touch: true } : { w: 1440, h: 900 };
const ready = (p) => p.waitForFunction(() => window.__as && __as.ready && __as.st.scene && __as.st.scene.state().planeLoaded, null, { timeout: 240000 });
const show = (p) => p.evaluate(() => __as.st.scene.state().show), step = (p) => p.evaluate(() => __as.study.step());
const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
(async () => {
  const { b, p, errs: e } = await open({ ...size, url: 'airspace/#study/7' }); await ready(p);
  ok(await p.evaluate(() => /parachute/i.test(document.querySelector('#panel').textContent) && !!document.querySelector('#panel [data-act="guess"], #panel [data-act="tell"], #panel button')), 'the part opens with a guess');
  await p.evaluate(() => __as.study.go(0)); let s = await step(p); ok(s.part === 7 && s.steps === 12, `Study part 7 opens, twelve steps (${s.steps})`);
  const want = await p.evaluate(() => { const P = __as.content.PARTS.find((x) => x.id === 7); return [...P.intro.map((x) => x.scene), P.worked.scene, P.guided.scene, P.own.scene].map((x) => (x.things || []).length); });
  const got = [], kinds = [], sides = []; for (let i = 0; i < want.length; i++) { await p.evaluate((i) => __as.study.go(i), i); await p.waitForTimeout(120); const h = await show(p); got.push(h ? h.kinds.length : 0); kinds.push(h ? h.kinds.join('+') : '-'); sides.push(await wide(p)); }
  ok(got.join() === want.join() && got.every((n) => n > 0), `every step draws what its text is about (${kinds.join(', ')})`); ok(sides.every((x) => x <= 0), 'no sideways scrolling on any step');
  await p.evaluate(() => __as.study.go(9)); const right = await p.evaluate(() => __as.content.PARTS.find((x) => x.id === 7).guided.choices.findIndex((c) => /^Right/.test(c[1])));
  await p.evaluate((r) => __as.study.pick(r === 0 ? 1 : 0), right); await p.waitForTimeout(300);
  const v = await p.evaluate(() => { const q = (x) => [...document.querySelectorAll('#panel ' + x)]; return { res: q('.qc-res').length, bad: q('.wrong').length, good: q('.right').length, text: (q('.qc-res')[0] || {}).textContent || '' }; });
  ok(v.res === 1 && v.bad === 1 && v.good === 1 && /^\s*Not quite/.test(v.text) && v.text.length > 40, `a wrong answer: red, the right one green, the reason below (“${v.text.trim().slice(0, 70)}…”)`);
  await p.evaluate(() => __as.study.go(10)); await p.evaluate(() => { const P = __as.content.PARTS.find((x) => x.id === 7); __as.study.pick(P.own.choices.findIndex((c) => /^Right/.test(c[1]))); });
  await p.waitForTimeout(300); ok(await p.evaluate(() => /^\s*Right/.test((document.querySelector('#panel .qc-res') || {}).textContent || '')), 'the right answer on your own: Right.');
  await p.evaluate(() => __as.study.next()); s = await step(p); ok(s.step === 11 && s.saved.own, 'the last page comes, and the part counts as done');
  await p.evaluate(() => __as.study.open(1)); await p.waitForTimeout(400); ok(await p.evaluate(() => !__as.st.scene.state().show && __as.st.scene.state().shells > 0), 'in part 1 the stunt plane is gone and the airspace is back');
  // the four test questions, and how a test is put together
  await p.evaluate(() => { location.hash = '#test'; }); await p.waitForFunction(() => document.querySelector('#panel [data-act="start"]')); const runs = [];
  for (let i = 0; i < 6; i++) { await p.evaluate(() => { __as.test.stop?.(); __as.test.start(); }); runs.push(await p.evaluate(() => { const o = __as.store.data.test.order, B = __as.content.BANK; return { n: o.length, x: o.filter((id) => B.find((q) => q.id === id).extra).length, u: new Set(o).size }; })); }
  ok(runs.every((r) => r.n === 30 && r.u === 30 && r.x === 2), `six new tests: 30 different questions each, two from part 7 (${runs.map((r) => `${r.n}/${r.x}`).join(', ')})`);
  const low = await p.evaluate(() => { const q = __as.content.BANK.find((x) => x.id === 'AS-31'), k = () => __as.st.scene.state().show.kinds.join('+'); __as.applyScene(q.scene, { animate: false }); const a = k(); __as.applyScene(q.scene, { animate: false, ev: q.ev }); return [a, k()]; });
  ok(!/floor/.test(low[0]) && /floor/.test(low[1]), `the lowest height is drawn only after the answer (${low.join(' > ')})`);
  const four = await p.evaluate(() => __as.content.BANK.filter((q) => q.extra).map((q) => ({ id: q.id, right: q.choices.filter((c) => /^Right/.test(c[1])).length, ans: q.answer, ri: q.choices.findIndex((c) => /^Right/.test(c[1])), all: q.choices.every((c) => c[1].length > 25), src: /^14 CFR/.test(q.src) && q.srcUrl.length > 0 })));
  ok(four.length === 4 && four.every((q) => q.right === 1 && q.ans === q.ri && q.all && q.src), 'its four questions: one right answer each, every answer explained, every one with its rule');
  errs.push(...e); await b.close();
  const r = await open({ ...size, url: 'airspace/#study/7', reduced: true }); await ready(r.p); await r.p.evaluate(() => __as.study.go(0)); await r.p.waitForTimeout(900);
  ok(await r.p.evaluate(() => new Promise((f) => setTimeout(() => f(!__as.st.scene.state().busy), 1500))), 'reduced motion: the picture stands still'); errs.push(...r.errs); await r.b.close();
  process.exitCode = report(res, errs) ? 1 : 0;
})();
