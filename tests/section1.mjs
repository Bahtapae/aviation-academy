// A new student's way through Section 1, with real clicks: the front page, the section page, Study, the test, and back with the
// section finished; by keyboard and on a phone, too. Run: node tests/section1.mjs [baseUrl] (Playwright, a static server on the
// repo root). The exercises themselves are tested in tests/becoming.cjs.
import { createRequire } from 'node:module';
import path from 'node:path';
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(path.join(process.env.NODE_PATH || '', 'playwright'))); }
const BASE = process.argv[2] || 'http://127.0.0.1:8765/'; let passed = 0; const fails = [];
const ok = (c, m) => { if (c) { passed++; console.log('  ok  ', m); } else { fails.push(m); console.log('  FAIL', m); } };
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const run = async (name, opt) => {
  const c = await b.newContext({ reducedMotion: 'reduce', ...opt }), p = await c.newPage(), errs = []; p.setDefaultTimeout(9000); p.on('pageerror', (e) => errs.push(e.message));
  const txt = (s) => p.locator(s).first().innerText().then((t) => t.replace(/\s+/g, ' ')), press = (l) => (opt.hasTouch ? l.tap() : l.click());
  await p.addInitScript(() => localStorage.setItem('aa-home3d', '0')); await p.goto(BASE);
  const box = await p.locator('.start-btn').boundingBox(); ok(box && box.y + box.height <= opt.viewport.height, `${name}: the start button is on the first screen`);
  ok(/start section 1/i.test(await txt('.start-card')) && (opt.hasTouch || /No experience needed/.test(await txt('.start-card'))), `${name}: it says where to start`);
  await press(p.locator('.start-btn')); await p.waitForURL(/course\/becoming\//); await p.waitForSelector('.step3');
  ok(await p.locator('.step3 h3').allInnerTexts().then((t) => t.map((x) => x.trim()).join() === 'Watch,Study,Test'), `${name}: three steps: Watch, Study, Test`);
  ok(/50 exercises/.test(await txt('[data-step=study]')) && /50 questions, 35 right to pass/.test(await txt('[data-step=test]')), `${name}: how much there is, and what passes`);
  await press(p.locator('#study-becoming')); await p.waitForURL(/becoming\/#study/); await p.waitForSelector('.pc'); ok(await p.locator('.pc.next').count() === 1 && /Part 1/.test(await txt('.pc.next')), `${name}: Study shows part 1 as the next one`);
  await press(p.locator('.pc').first()); await p.waitForSelector('.st'); ok(await p.locator('.item').count() === 1, `${name}: the first exercise is open`);
  // the first exercise, by the keyboard on a computer and by touch on a phone
  for (let i = 0; i < 6; i++) { if (opt.hasTouch) await press(p.locator('.bin').nth(i % 2)); else await p.keyboard.press(String(1 + (i % 2))); ok(/(Right|Not quite)/.test(await txt('.fb .verdict')), `${name}: thing ${i + 1} gets its answer and a reason`); if (i < 5) { if (opt.hasTouch) await press(p.locator('[data-next]')); else await p.keyboard.press('Enter'); } }
  await press(p.locator('.nx [data-primary]')); await p.waitForFunction(() => document.querySelector('.st')?.dataset.step === 'share'); ok(true, `${name}: "Next exercise" opens the next one`);
  // back on the section page, Study has begun
  await press(p.locator('.bar .back')); await p.waitForURL(/course\/becoming\//); await p.waitForSelector('.step3'); ok(/1 of 50 exercises done/.test(await txt('[data-step=study]')) && /Continue Study/.test(await txt('[data-step=study]')), `${name}: the section page counts the exercise`);
  // the test: 40 right of 50
  await press(p.locator('#test-becoming')); await p.waitForSelector('[data-act=start]'); await press(p.locator('[data-act=start]'));
  for (let i = 0; i < 50; i++) { const a = await p.evaluate(() => __bc.test.state().a); await press(p.locator(`.choices [data-c="${i < 40 ? a : (a + 1) % 3}"]`)); if (i === 3) { await p.goto(BASE + 'course/becoming/'); await p.waitForSelector('.step3'); ok(/4 of 50 answered/.test(await txt('[data-step=test]')), `${name}: a paused test shows on the section page`); await press(p.locator('#test-becoming')); await p.waitForSelector('.tq'); } await press(p.locator('[data-act=next]')); }
  await p.waitForSelector('.passline'); ok(/40 of 50 right/.test(await txt('h1')) && /Passed with 80 percent/.test(await txt('.passline')), `${name}: 40 of 50 passes`); ok(await p.locator('.missed li').count() === 10, `${name}: ten mistakes, each with its exercise and its video`);
  await press(p.locator('.missed a').first()); await p.waitForSelector('.st'); ok(true, `${name}: a mistake leads to its exercise`);
  await p.goto(BASE + 'course/becoming/'); await p.waitForSelector('.sec-done'); ok(/Section 1 is finished/.test(await txt('.sec-done')) && /Go to Section 2/.test(await txt('.sec-done')), `${name}: the section is finished, Section 2 is next`);
  await p.goto(BASE); await p.waitForSelector('.start-card'); ok(/Section 2 of 12/.test(await txt('.start-card')), `${name}: the front page leads to Section 2`);
  ok(!errs.length, `${name}: no page errors ${errs.slice(0, 2).join(' | ')}`); await c.close();
};
await Promise.all([run('computer', { viewport: { width: 1280, height: 860 } }), run('phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })]);
await b.close(); console.log(`${passed}/${passed + fails.length} passed`); process.exit(fails.length ? 1 : 0);
