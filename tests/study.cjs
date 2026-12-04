// The Study path of Pilot Judgment and Risk, the way a student uses it: start a lesson, look at its picture, open a
// definition, make the lesson's decision, answer the question, follow the FAA citation, leave, come back and resume.
// Then every lesson is checked for its parts, and the page is tried with a keyboard, on a phone and with reduced motion.
// Run: node tests/study.cjs
const { open, report } = require('./guided-lib.cjs');
const fonts = process.env.PJR_FONTS ? require(process.env.PJR_FONTS) : null;
const res = [], ok = (c, m) => { res.push((c ? 'PASS ' : 'FAIL ') + m); console.log((c ? 'PASS ' : 'FAIL ') + m); };
const IDS_SET = ['risk', 'pilot', 'aircraft', 'environment', 'pressure', 'attitudes', 'tools', 'ahead', 'reassess'];
const IDS = ['risk', 'pilot', 'aircraft', 'environment', 'pressure', 'attitudes', 'tools', 'ahead', 'reassess'];
// complete a lesson's decision with a wrong pick first (where there is one), then the right one
const doTask = (p, wrongFirst) => p.evaluate((wrongFirst) => {
  const root = document.querySelector('#jstudy'), fb = () => root.querySelector('#jfb').textContent, out = {};
  const btns = [...root.querySelectorAll('#jtask .jopt, #jtask .jhot, .jfig [data-pick]')];
  const tryAll = () => { for (const b of btns) { b.dispatchEvent(new MouseEvent('click', { bubbles: true })); if (/^Yes\./.test(fb())) return b; if (!out.wrong) out.wrong = fb(); } return null; };
  const hit = tryAll(); out.right = fb(); out.n = btns.length; out.marked = !!hit && (hit.classList.contains('right') || root.querySelector('.jzone.sel') !== null); return out;
}, wrongFirst);
(async () => {
  let { b, ctx, p, errs, shot, ready } = await open({ fonts });
  await p.waitForSelector('#jgo-study'); await ready();
  await p.click('#jgo-study'); await p.waitForSelector('#jstudy .jhome');
  const list = await p.evaluate(() => [...document.querySelectorAll('.jlist b')].map((e) => e.textContent));
  ok(list.length === 9 && list[0] === 'What makes a situation risky?' && list[4] === 'External pressure' && list[8] === 'Delay, divert or stop', 'nine lessons in order, starting with “What makes a situation risky?” and ending with reassessing');
  await shot('pjr-20-study-home');

  // ---------- one lesson, start to finish ----------
  await p.click('.jnext .jbtn'); await p.waitForSelector('.jlesson[data-lesson=risk]');
  const fig = await p.evaluate(() => { const f = document.querySelector('.jfig'), im = f.querySelector('[role=img]'); return { alt: im && im.getAttribute('aria-label'), cap: f.querySelector('figcaption').textContent, w: f.getBoundingClientRect().width }; });
  ok(fig.alt && fig.alt.length > 60 && fig.cap.length > 30, 'the lesson has a picture with a text alternative and a caption');
  // a definition opens where the student is reading and does not move the text
  const term = p.locator('.jterm').first(); const before = await p.evaluate(() => ({ top: document.querySelector('#jstudy').scrollTop, y: document.querySelector('.jfig').getBoundingClientRect().top }));
  await term.click();
  const d = await p.evaluate(() => { const e = document.querySelector('.jdef'), t = document.querySelector('.jterm[aria-expanded=true]'), r = e.getBoundingClientRect(), tr = t.getBoundingClientRect(); return { text: e.textContent, below: r.top - tr.bottom, inView: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth, y: document.querySelector('.jfig').getBoundingClientRect().top, top: document.querySelector('#jstudy').scrollTop, style: getComputedStyle(t).textDecorationStyle }; });
  ok(/hazard/i.test(d.text) && d.below >= 0 && d.below < 24 && d.inView, 'clicking a dotted word opens a short definition right under it');
  ok(d.style === 'dotted', 'glossary words carry a dotted underline'); ok(d.y === before.y && d.top === before.top, 'nothing the student was reading moved');
  await p.keyboard.press('Escape'); ok(await p.locator('.jdef').count() === 0 && await p.evaluate(() => document.activeElement.classList.contains('jterm')), 'Escape closes the definition and focus returns to the word');
  await p.keyboard.press('Enter'); ok(await p.locator('.jdef').count() === 1, 'the keyboard opens it too'); await p.keyboard.press('Escape');
  let t = await doTask(p); ok(t.n === 3 && /^Yes\./.test(t.right) && t.marked, 'the lesson’s decision can be made, and the right choice is explained');
  const rem = await p.evaluate(() => ({ h: document.querySelector('.jrem h2').textContent, n: document.querySelectorAll('.jrem li').length, src: document.querySelector('.jsrc a').textContent, href: document.querySelector('.jsrc a').href, tgt: document.querySelector('.jsrc a').target, label: document.querySelector('.jsrc span').textContent }));
  ok(rem.h === 'What to remember' && rem.n === 3, 'the lesson has a “What to remember” takeaway');
  ok(rem.src === 'Read the FAA source' && /faa\.gov/.test(rem.href) && rem.tgt === '_blank' && /Chapter 4/.test(rem.label) && /FAA-H-8083-2A/.test(rem.label), 'and a “Read the FAA source” link naming the publication, edition and chapter');
  // the application question: miss it, get a fresh one, get that right
  const q1 = await p.locator('.jstem').textContent(); const info = await p.evaluate(() => { const l = document.querySelector('.jlesson').dataset.lesson, f = __flight.lesson.bank; return { l, bank: f.length }; });
  const pick = async (right) => { const stem = await p.locator('.jstem').textContent(); const key = await p.evaluate((st) => __flight.lesson.bank.find((q) => q.stem === st).answer, stem); const k = right ? key : ['A', 'B', 'C'].find((x) => x !== key); await p.click(`#jq .jopt[data-k=${k}]`); };
  await pick(false); const fb1 = await p.locator('#jqfb').textContent();
  ok(/Not this time/.test(fb1) && /Objective PA\./.test(fb1) && /Source/.test(fb1) && /marked for review/.test(fb1), 'a missed question is explained with its objective and source, and the lesson is marked for review');
  const cite = await p.evaluate(() => [...document.querySelectorAll('#jqfb .jcite a')].map((a) => a.href)); ok(cite.length >= 1 && cite.every((u) => /faa\.gov|ecfr\.gov/.test(u)), 'the citation links to the official source');
  await p.click('#jtry'); const q2 = await p.locator('.jstem').textContent(); ok(q2 !== q1, 'the missed idea comes back as a different question'); await pick(true);
  ok(/Correct/.test(await p.locator('#jqfb').textContent()), 'answered correctly the second time'); await shot('pjr-21-lesson-answered');
  ok((await p.locator('#jnextl').textContent()) === 'Next: Checking the pilot', 'the next lesson is one click away');
  // leave, and come back
  await p.click('#jall'); let home = await p.evaluate(() => ({ first: document.querySelector('.jlist button').className, em: document.querySelector('.jlist em').textContent, next: document.querySelector('.jnext .jbtn').textContent }));
  ok(/done/.test(home.first) && home.em === 'Done' && /Continue: Checking the pilot/.test(home.next), 'progress shows on the lesson list');
  await p.click('#jback'); ok(await p.locator('#jresume').isVisible() && /Resume lesson 1: What makes a situation risky\?/.test(await p.locator('#jresume').textContent()), 'back at the start, Study offers to resume the last lesson');
  const keep = await ctx.storageState(); await b.close();
  ({ b, ctx, p, errs, shot, ready } = await open({ fonts, keep }));
  await p.waitForSelector('#jresume:not([hidden])'); ok(/1 of 9 lessons finished/.test(await p.locator('#jstudy-note').textContent()), 'after closing the browser and returning, progress is still there');
  await p.click('#jresume'); await p.waitForSelector('.jlesson[data-lesson=risk]'); const q3 = await p.locator('.jstem').textContent(); ok(q3 !== q1 && q3 !== q2, 'resuming the lesson brings a fresh application question');
  await ready();

  // ---------- every lesson has its parts, and its decision works ----------
  for (const id of IDS) {
    await p.evaluate(() => document.querySelector('#jall').click()); await p.evaluate((i) => document.querySelector(`.jlist [data-go=${i}]`).click(), id); await p.waitForSelector(`.jlesson[data-lesson=${id}]`);
    const L = await p.evaluate(() => { const r = document.querySelector('.jlesson'); const terms = [...r.querySelectorAll('.jterm')]; return { h1: r.querySelector('h1').textContent, eye: r.querySelector('.jeye').textContent, fig: !!r.querySelector('.jfig [role=img], .jfig .jcmp, .jfig .jphone'), alt: (r.querySelector('.jfig [role=img]') || { getAttribute: () => 'x'.repeat(50) }).getAttribute('aria-label').length, terms: terms.length, rem: r.querySelectorAll('.jrem li').length, src: r.querySelector('.jsrc a').href, deep: r.querySelectorAll('.jdeep p').length, q: !!r.querySelector('.jstem'), img: [...r.querySelectorAll('img')].every((i) => i.complete && i.naturalWidth > 0) }; });
    const tk = await doTask(p);
    ok(L.fig && L.alt > 40 && L.terms >= 2 && L.rem === 3 && /faa\.gov|ecfr\.gov/.test(L.src) && L.deep >= 2 && L.q && L.img && /^Yes\./.test(tk.right), `${id}: picture, ${L.terms} glossary words, decision (${tk.n} choices), takeaway, FAA source, deeper notes and a question`);
    if (id === 'environment') { ok(await p.locator('.jcmp [data-row].hit').count() === 1 && await p.locator('.jcmp .jhot.right').count() === 1, 'personal minimums: the briefing detail and the limit it breaks are highlighted together'); await shot('pjr-22-minimums'); }
    if (id === 'pressure') { await p.locator('.jterm', { hasText: 'external pressure' }).first().click(); ok(/An outside influence, such as a passenger’s schedule/.test(await p.locator('.jdef').textContent()), 'external pressure: the definition reads as written for students'); await shot('pjr-23-definition-open'); await p.keyboard.press('Escape'); }
    if (id === 'aircraft') await shot('pjr-24-cessna');
  }
  // the last lesson leads into the flight
  await p.click('#jfly'); await p.waitForSelector('#fcard:not([hidden]) [role=tab]', { timeout: 60000 }); const names = await p.evaluate(() => __flight.runner.cps.map((c) => c.topic));
  ok(!(await p.locator('#jstudy').isVisible()) && /External pressure/.test(await p.locator('#fcard .eyebrow').textContent()) && names.every((t) => IDS_SET.includes(t)), 'the last lesson starts the guided flight; every card of the flight carries a Study topic');
  ok(errs.length === 0, 'no page errors (desktop)' + (errs.length ? ': ' + errs[0] : '')); await b.close();

  // ---------- keyboard only ----------
  ({ b, p, errs, ready } = await open({ fonts })); await p.waitForSelector('#jgo-study'); await ready();
  await p.evaluate(() => document.querySelector('#jstart-h').focus()); await p.keyboard.press('Tab'); ok(await p.evaluate(() => document.activeElement.id) === 'jgo-study', 'keyboard: the first stop is Study');
  const ring = await p.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2; }); ok(ring, 'keyboard: focus is clearly visible');
  await p.keyboard.press('Enter'); await p.waitForSelector('.jhome'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForSelector('.jlesson');
  await p.keyboard.press('Escape'); ok(await p.locator('.jhome').count() === 1, 'keyboard: Escape leaves a lesson for the list'); await p.keyboard.press('Escape'); ok(!(await p.locator('#jstudy').isVisible()), 'and Escape again closes Study');
  await b.close();

  // ---------- phone, touch ----------
  ({ b, p, errs, shot, ready } = await open({ fonts, w: 390, h: 844, touch: true })); await p.waitForSelector('#jgo-study'); await ready();
  const st = await p.evaluate(() => { const a = document.querySelector('#jgo-study').getBoundingClientRect(), f = document.querySelector('#jgo-fly').getBoundingClientRect(); return { over: document.querySelector('#jstart').scrollWidth > innerWidth, a: a.height, f: f.height, order: a.top < f.top }; });
  ok(!st.over && st.a >= 44 && st.f >= 44 && st.order, 'phone: both ways in fit the screen with full-size touch targets'); await shot('pjr-25-phone-start');
  await p.tap('#jgo-study'); await p.evaluate(() => document.querySelector('.jlist [data-go=environment]').click()); await p.waitForSelector('.jlesson');
  await p.locator('.jterm').first().tap(); const pd = await p.evaluate(() => { const r = document.querySelector('.jdef').getBoundingClientRect(); return { fit: r.left >= 0 && r.right <= innerWidth + 0.5, over: document.querySelector('#jstudy').scrollWidth > innerWidth + 1 }; });
  ok(pd.fit && !pd.over, 'phone: a tapped definition fits the screen, and the lesson never scrolls sideways'); await shot('pjr-26-phone-lesson');
  await p.locator('.jcmp .jhot').nth(2).tap(); ok(/^Yes\./.test(await p.locator('#jfb').textContent()), 'phone: the comparison works by touch');
  ok(errs.length === 0, 'no page errors (phone)'); await b.close();

  // ---------- reduced motion ----------
  ({ b, p, errs, ready } = await open({ fonts, reduced: true })); await p.waitForSelector('#jgo-fly'); await ready();
  const rm = await p.evaluate(() => ({ mq: matchMedia('(prefers-reduced-motion: reduce)').matches, fade: getComputedStyle(document.querySelector('#fade')).transitionDuration })); ok(rm.mq && /^0s/.test(rm.fade), 'reduced motion: fades are switched off');
  await p.click('#jgo-fly'); await p.waitForSelector('#fcard:not([hidden]) [role=tab]'); ok(true, 'reduced motion: the flight starts and the briefing opens');
  ok(errs.length === 0, 'no page errors (reduced motion)'); await b.close();
  const fail = res.filter((r) => r.startsWith('FAIL')).length; console.log(`\n${res.length - fail} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
