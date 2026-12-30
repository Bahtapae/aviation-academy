// Study for This Flight on its own, the way a student comes back to it: a card, its definitions and its practice,
// the deeper FAA reading one click away (which never shows the flight's own questions), progress that survives
// closing the browser, the keyboard, a phone, and reduced motion. The Study → flight handoff is tests/study-flight.cjs.
// Run: node tests/study.cjs
const { open } = require('./guided-lib.cjs');
const path = require('path');
(async () => {
  const W = path.join(__dirname, '../walkaround/src/judgment/');
  const { CARDS } = await import(W + 'cards.js'), { GLOSSARY } = await import(W + 'terms.js'), { FLIGHT_QUESTIONS } = await import(W + 'study.js');
  const fonts = process.env.PJR_FONTS ? require(process.env.PJR_FONTS) : null;
  const res = [], ok = (c, m) => { res.push((c ? 'PASS ' : 'FAIL ') + m); console.log((c ? 'PASS ' : 'FAIL ') + m); };
  let { b, ctx, p, errs, shot, ready } = await open({ fonts });
  const txt = (sel) => p.locator(sel).first().textContent();
  await p.waitForSelector('#jgo-study'); await p.click('#jgo-study'); await p.waitForSelector('#jstudy .jhome');

  // ---------- one card: definitions, practice, deeper reading ----------
  await p.click('#jstudy .jtimeline [data-go=pressure]'); await p.waitForSelector('#jstudy .jcard[data-card=pressure]');
  const term = p.locator('#jstudy .jidea .jterm[data-term=pressure]').first();
  ok(await term.evaluate((t) => getComputedStyle(t).textDecorationStyle) === 'dotted', 'hard words carry a dotted underline');
  await term.click(); let d = await p.evaluate(() => { const e = document.querySelector('#jstudy .jdef'); return { text: e.querySelector('.jdd').textContent, inView: (() => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth; })() }; });
  ok(d.text === GLOSSARY.pressure.def && /expectations or a deadline/.test(d.text) && d.inView, '“external pressure” opens as “when someone’s expectations or a deadline influence your decision to fly”');
  await p.keyboard.press('Escape'); ok(await p.evaluate(() => !document.querySelector('#jstudy .jdef') && document.activeElement.dataset.term === 'pressure'), 'Escape closes it and focus returns to the word');
  await p.keyboard.press('Enter'); ok(await p.locator('#jstudy .jdef').count() === 1, 'the keyboard opens it too'); await p.keyboard.press('Escape');
  const msg = await p.evaluate(() => [...document.querySelectorAll('#jstudy .jfig [data-pick]')].map((e) => e.textContent));
  ok(msg.length === 2 && msg.some((m) => /noon/.test(m)), 'the picture is a passenger text with a deadline in it, not the flight’s own message');
  await p.locator('#jstudy .jfig [data-pick="0"]').click(); const no = await txt('#jfb'); await p.locator('#jstudy .jfig [data-pick="1"]').click(); const yes = await txt('#jfb');
  ok(/^\s*Not quite\./.test(no) && /^\s*Right\./.test(yes), 'the student taps the phrase that creates the pressure; a wrong tap is explained');
  await shot('st-01-pressure-card');
  await p.click('#jstudy details.jdeep summary'); ok(await p.locator('#jstudy details.jdeep a').count() >= 1, 'More from the FAA opens the wider reading, with links');
  await p.click('#jlib'); await p.waitForSelector('#jstudy .jlesson');
  const stem = (await txt('#jstudy #jqh')).replace(/…$/, ''), bankId = await p.evaluate((s) => __flight.lesson.bank.find((q) => q.stem.endsWith(s))?.id, stem);
  ok(bankId && !FLIGHT_QUESTIONS.has(bankId), `the deeper lesson’s practice question (${bankId}) is not one the flight asks`);
  await p.locator('#jstudy #jq .qc-a button').first().click(); ok(/Source/.test(await txt('#jqfb')) && await p.evaluate(() => [...document.querySelectorAll('#jqfb .qc-src a')].every((a) => /faa\.gov|ecfr\.gov/.test(a.href))), 'it is answered with its objective and an official source');
  ok((await txt('#jbackc')) === 'Back to the card: External pressure', 'and leads back to the card'); await p.click('#jbackc'); await p.waitForSelector('#jstudy .jcard[data-card=pressure]');

  // ---------- progress ----------
  await p.click('#jall'); const row = await p.evaluate(() => { const b = document.querySelector('#jstudy .jtimeline [data-go=pressure]'); return { cls: b.className, em: b.querySelector('em').textContent, next: document.querySelector('#jstudy .jnext .jbtn').textContent }; });
  ok(/done/.test(row.cls) && row.em === 'Done' && row.next === 'Continue: ' + CARDS[0].title, 'the list shows the card as done, and Continue points at the first card not done');
  await p.click('#jback'); await p.waitForSelector('#jresume:not([hidden])');
  ok((await txt('#jresume')) === 'Resume at card 5: External pressure', 'back at the start, Study offers to resume at the last card');
  const keep = await ctx.storageState(); await b.close();
  ({ b, ctx, p, errs, shot, ready } = await open({ fonts, keep }));
  await p.waitForSelector('#jresume:not([hidden])'); ok(/1 of 16 cards done/.test(await p.locator('#jstudy-note').textContent()), 'after closing the browser and returning, progress is still there');
  await p.click('#jresume'); await p.waitForSelector('#jstudy .jcard[data-card=pressure]'); ok(true, 'and Resume opens that card'); ok(errs.length === 0, 'no page errors (desktop)' + (errs.length ? ': ' + errs[0] : '')); await b.close();

  // ---------- keyboard only ----------
  ({ b, p, errs } = await open({ fonts })); await p.waitForSelector('#jgo-study');
  await p.evaluate(() => document.querySelector('#jstart-h').focus()); await p.keyboard.press('Tab'); ok(await p.evaluate(() => document.activeElement.id) === 'jgo-study', 'keyboard: the first stop is Study for This Flight');
  ok(await p.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2; }), 'keyboard: focus is clearly visible');
  await p.keyboard.press('Enter'); await p.waitForSelector('#jstudy .jhome'); await p.keyboard.press('Tab'); ok(await p.evaluate(() => document.activeElement.textContent) === 'Start the briefing', 'keyboard: from the heading, the next stop is Start the briefing');
  await p.keyboard.press('Enter'); await p.waitForSelector('#jstudy .jcard[data-card=flight]');
  await p.evaluate(() => document.querySelector('#jstudy .jfig [data-pick="1"]').focus()); await p.keyboard.press('Enter'); ok(/^\s*Right\./.test(await p.locator('#jfb').textContent()), 'keyboard: a picture’s choices work with Enter');
  await p.keyboard.press('Escape'); ok(await p.locator('#jstudy .jhome').count() === 1, 'keyboard: Escape leaves a card for the list'); await p.keyboard.press('Escape'); ok(!(await p.locator('#jstudy').isVisible()), 'and Escape again closes Study');
  await b.close();

  // ---------- phone, touch: every card fits ----------
  ({ b, p, errs, shot } = await open({ fonts, w: 390, h: 844, touch: true })); await p.waitForSelector('#jgo-study');
  const st = await p.evaluate(() => { const a = document.querySelector('#jgo-study').getBoundingClientRect(), f = document.querySelector('#jgo-fly').getBoundingClientRect(); return { over: document.querySelector('#jstart').scrollWidth > innerWidth, a: a.height, f: f.height }; });
  ok(!st.over && st.a >= 44 && st.f >= 44, 'phone: both ways in fit the screen with full-size touch targets');
  await p.tap('#jgo-study'); await p.waitForSelector('#jstudy .jhome');
  const wide = [];
  for (const c of CARDS) { await p.evaluate((id) => __flight.study.openCard(id), c.id); await p.waitForSelector(`#jstudy .jcard[data-card=${c.id}]`);
    const w = await p.evaluate(() => { const s = document.querySelector('#jstudy'); const out = [...s.querySelectorAll('.jcard *')].filter((e) => !e.closest('.jcue') && e.getBoundingClientRect().right > innerWidth + 1).map((e) => e.className || e.tagName); return { over: s.scrollWidth > innerWidth + 1, out }; });
    if (w.over || w.out.length) wide.push(c.id + ': ' + w.out.slice(0, 3).join(', ')); }
  ok(!wide.length, 'phone: none of the 16 cards scrolls sideways or has anything past the screen edge' + (wide.length ? ' (' + wide.join('; ') + ')' : ''));
  await p.evaluate(() => __flight.study.openCard('taxi')); await p.waitForSelector('#jstudy .jcard[data-card=taxi]');
  await p.locator('#jstudy .jidea .jterm').first().tap(); const pd = await p.evaluate(() => { const r = document.querySelector('#jstudy .jdef').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 0.5; });
  ok(pd, 'phone: a tapped definition fits the screen'); await p.keyboard.press('Escape');
  await p.locator('#jstudy .jshot.findable').scrollIntoViewIfNeeded(); const box = await p.locator('#jstudy .jshot.findable .jcue[data-cue="0"]').boundingBox();
  await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); ok(/^\s*Right\./.test(await p.locator('#jfb').textContent()), 'phone: the photo task works by touch (the hold-short line on our cockpit view)');
  await shot('st-02-phone-taxi'); ok(errs.length === 0, 'no page errors (phone)'); await b.close();

  // ---------- reduced motion ----------
  ({ b, p, errs, ready } = await open({ fonts, reduced: true })); await p.waitForSelector('#jgo-fly'); await ready();
  const rm = await p.evaluate(() => ({ mq: matchMedia('(prefers-reduced-motion: reduce)').matches, fade: getComputedStyle(document.querySelector('#fade')).transitionDuration })); ok(rm.mq && /^0s/.test(rm.fade), 'reduced motion: fades are switched off');
  await p.click('#jgo-fly'); await p.waitForSelector('#fcard:not([hidden]) [role=tab]'); ok(true, 'reduced motion: the flight starts and the briefing opens');
  ok(errs.length === 0, 'no page errors (reduced motion)'); await b.close();
  const fail = res.filter((r) => r.startsWith('FAIL')).length; console.log(`\n${res.length - fail} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
