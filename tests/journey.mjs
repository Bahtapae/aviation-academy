// End-to-end learner journey test. Run: node tests/journey.mjs [baseUrl]
// Needs Playwright (npm i -D playwright, or a global install) and a static server on the repo root.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(path.join(process.env.NODE_PATH || '', 'playwright'))); }
const BASE = process.argv[2] || 'http://127.0.0.1:8765/';
const OUT = path.join(ROOT, 'test-output'); fs.mkdirSync(OUT, { recursive: true });
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/curriculum.json'), 'utf8'));
const fontCss = process.env.FONT_ROUTE ? (await import(process.env.FONT_ROUTE)).default : null;

let passed = 0; const fails = [];
const ok = (cond, msg) => { if (cond) { passed++; console.log('  ✓', msg); } else { fails.push(msg); console.log('  ✗', msg); } };
const wrongOf = (qid) => Object.keys(D.quizzes[qid].choicesHtml).find(c => c !== D.quizzes[qid].answer);

const browser = await chromium.launch();
async function newPage(viewport = { width: 1280, height: 900 }) {
  const ctx = await browser.newContext({ viewport, colorScheme: 'light' });
  await ctx.addInitScript(() => { window.__AA_NOW__ = () => Date.now() + (Number(localStorage.getItem('aa-test-offset')) || 0); });
  const page = await ctx.newPage();
  if (fontCss) await fontCss(page);
  page.errors = [];
  page.on('pageerror', e => page.errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)|ERR_TUNNEL|ERR_FAILED/.test(m.text())) page.errors.push(m.text()); });
  return page;
}
// Pin the element first: a ':not(.answered)' locator would jump to the next question once this one is answered.
async function answer(page, quizLocator, choice, { unsure = false } = {}) {
  const el = await quizLocator.elementHandle();
  await (await el.$(`input[type=radio][value="${choice}"]`)).check({ force: true });
  if (unsure) await (await el.$('[data-act="unsure"]')).check();
  await (await el.$('[data-act="check"]')).click();
  await el.waitForSelector('.feedback');
}
const seen = (loc) => loc.waitFor({ timeout: 5000 }).then(() => true).catch(() => false);
// Advance through a lesson, answering every unanswered top-level question correctly.
async function finishLesson(page) {
  for (let guard = 0; guard < 40; guard++) {
    const open = page.locator('.quiz:not(.answered)');
    const n = await open.count();
    for (let i = 0; i < n; i++) {
      const q = open.first(); const qid = await q.getAttribute('data-qid');
      await answer(page, q, D.quizzes[qid].answer);
    }
    if (await page.locator('.done-panel').count()) return true;
    const c = page.locator('#continue button');
    if (!(await c.count())) return false;
    await c.click();
  }
  return false;
}

console.log('Journey 1: first lesson → wrong answer → concept → retry → recheck');
const page = await newPage();
await page.goto(BASE + '#/');
await page.evaluate(() => localStorage.clear()); await page.reload();
ok(await page.getByRole('link', { name: /Start here.*Becoming a private pilot/s }).isVisible(), 'home leads with "Start here — Becoming a private pilot"');
await page.goto(BASE + '#/drafts');
const start = page.getByRole('link', { name: /Open GS-01/ });
ok(await start.isVisible(), 'the earlier lesson drafts page still offers GS-01');
await start.click();
await page.waitForURL(/#\/lesson\/GS-01/);
ok(await seen(page.locator('h1', { hasText: 'The path to your certificate' })), 'first lesson opens');
await page.locator('#continue button').click();     // decision → goals
await page.locator('#continue button').click();     // goals → predict
const predict = page.locator('.quiz[data-qid="GS-01-P"]');
ok(await page.locator('#continue button').isDisabled(), 'Continue is locked until the prediction is answered');
await answer(page, predict, 'a');
ok(await predict.locator('.feedback.predict').isVisible(), 'prediction gets explanatory, unscored feedback');
await page.locator('#continue button').click();     // predict → segment 1
const q1 = page.locator('.quiz[data-qid="GS-01-Q1"]');
const wrong = wrongOf('GS-01-Q1');
await answer(page, q1, wrong);
ok(await q1.locator('.feedback.no').isVisible(), 'wrong answer shows "Not quite" feedback');
ok(await q1.locator('.feedback').textContent().then(t => t.includes('tempting but wrong')), 'feedback explains why the chosen option was tempting but wrong');
ok(await q1.locator('.opt.is-answer').count() === 1, 'correct option is marked');
ok(await page.locator('#due-badge').textContent() === '1', 'missed concept appears in the review badge immediately');
await page.screenshot({ path: path.join(OUT, '01-wrong-answer.png'), fullPage: false });

await q1.getByRole('link', { name: /Review the concept/ }).click();
await page.waitForURL(/#\/concept\/eligibility-and-experience\?from=GS-01/);
ok(await seen(page.locator('h1', { hasText: 'Eligibility and aeronautical experience' })), 'one click lands on the exact concept that was missed');
ok(await seen(page.locator('.back-bar')), 'concept page offers a way back to the question');
await page.screenshot({ path: path.join(OUT, '02-concept.png'), fullPage: false });
await page.getByRole('link', { name: 'Back to the question' }).click();
await page.waitForURL(/#\/lesson\/GS-01\//);
const q1b = page.locator('.quiz[data-qid="GS-01-Q1"]');
ok(await seen(q1b.locator('.feedback.no')), 'back in the lesson, the missed question and its feedback are still there');
await q1b.getByRole('button', { name: /Try a different question/ }).click();
const retry = page.locator('.retry-wrap .quiz');
const retryId = await retry.getAttribute('data-qid');
ok(retryId && retryId !== 'GS-01-Q1' && D.quizzes[retryId].concept === 'eligibility-and-experience', `retry uses a different question on the same concept (${retryId})`);
await answer(page, retry, D.quizzes[retryId].answer);
ok(await retry.locator('.feedback.ok').isVisible(), 'retry answered correctly');
await page.screenshot({ path: path.join(OUT, '03-retry.png'), fullPage: false });

// finish the lesson; the recheck block should appear at "Before you go"
await page.locator('#continue button').click();
const done = await finishLesson(page);
ok(done, 'lesson can be completed start to finish');
const recheck = page.locator('.recheck .quiz');
ok(await recheck.count() === 1, 'end-of-lesson recheck re-asks the missed concept');
const recheckId = await recheck.first().getAttribute('data-qid');
ok(recheckId !== 'GS-01-Q1', `recheck uses a different question than the one missed (${recheckId})`);
ok(await page.locator('.done-panel').textContent().then(t => t.includes('Studied')), 'completion explains Studied vs Demonstrated');
ok(await seen(page.getByRole('link', { name: /Next lesson: ATM-01/ })), 'completion offers the next lesson');
await page.screenshot({ path: path.join(OUT, '04-complete.png'), fullPage: false });

console.log('Journey 2: resume');
await page.getByRole('link', { name: /Next lesson: ATM-01/ }).click();
await page.locator('#continue button').click();
await page.locator('#continue button').click();
await page.goto(BASE + '#/drafts');
const resume = page.getByRole('link', { name: /Resume ATM-01/ });
ok(await seen(resume), 'the drafts page offers "Resume ATM-01" after leaving mid-lesson');
await resume.click();
ok(await seen(page.locator('.sec[data-kind="predict"]')), 'resume returns to the furthest section reached');

console.log('Journey 3: review queue a day later');
const before = await page.evaluate(() => Object.keys(window.__AA__.S.concepts).length);
ok(before === 3, `GS-01's 3 concepts are scheduled (${before})`);
await page.evaluate(() => localStorage.setItem('aa-test-offset', String(25 * 3600e3)));
await page.goto(BASE + '#/review'); await page.reload();
const dueText = await page.locator('.review-summary div').first().locator('b').textContent();
ok(Number(dueText) === 3, `a day later, 3 concepts are due (${dueText})`);
await page.getByRole('button', { name: /Start review/ }).click();
let first = true, missedOnce = null, sawReturn = false;
for (let guard = 0; guard < 12; guard++) {
  const q = page.locator('#qslot .quiz'); await q.waitFor();
  const qid = await q.getAttribute('data-qid'); const cid = D.quizzes[qid].concept;
  if (first) { await answer(page, q, wrongOf(qid)); missedOnce = cid; first = false; }
  else { if (cid === missedOnce) sawReturn = true; await answer(page, q, D.quizzes[qid].answer); }
  await page.locator('#next').click();
  if (await page.locator('h1', { hasText: 'Review done' }).count()) break;
}
ok(sawReturn, 'a concept missed during review comes back later in the same session');
ok(await page.locator('.review .prose').textContent().then(t => /relearned/.test(t)), 'session summary reports relearned concepts');
await page.screenshot({ path: path.join(OUT, '05-review-done.png'), fullPage: false });
await page.goto(BASE + '#/drafts');
const demoTxt = await page.locator('.stat').nth(1).locator('b').textContent();
ok(/^2 of 25$/.test(demoTxt.trim()), `confident correct answers a day later count as Demonstrated, the missed one does not (${demoTxt})`);
ok(page.errors.length === 0, `no JavaScript errors (${page.errors.join(' | ') || 'none'})`);

console.log('Journey 4: phone layout');
const phone = await newPage({ width: 390, height: 844 });
for (const route of ['#/', '#/course/1', '#/course/1/2', '#/course/1/3', '#/course/1/4', '#/drafts', '#/lesson/PERF-01', '#/concept/density-altitude', '#/review', '#/map', '#/sources/PHAK-11', '#/method']) {
  await phone.goto(BASE + route); await phone.waitForTimeout(400);
  if (route.includes('lesson')) for (let i = 0; i < 4; i++) { const c = phone.locator('#continue button'); if (await c.isEnabled().catch(() => false)) await c.click(); }
  const overflow = await phone.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok(overflow <= 0, `no horizontal page scroll at 390px on ${route}`);
}
await phone.goto(BASE + '#/lesson/PERF-01'); await phone.screenshot({ path: path.join(OUT, '06-phone-lesson.png'), fullPage: false });
ok(phone.errors.length === 0, `no JavaScript errors on phone (${phone.errors.join(' | ') || 'none'})`);

console.log('Journey 5: every lesson completes and every question renders');
const all = await newPage();
await all.goto(BASE + '#/'); await all.evaluate(() => localStorage.clear());
let rendered = new Set();
for (const id of D.lessonOrder) {
  await all.goto(BASE + `#/lesson/${id}`); await all.waitForTimeout(150);
  const fin = await finishLesson(all);
  (await all.locator('.quiz[data-qid]').evaluateAll(n => n.map(x => x.dataset.qid))).forEach(q => rendered.add(q));
  ok(fin, `${id} completes`);
}
for (const cid of Object.keys(D.concepts)) {
  await all.goto(BASE + `#/concept/${cid}`); await all.waitForTimeout(80);
  (await all.locator('.quiz[data-qid]').evaluateAll(n => n.map(x => x.dataset.qid))).forEach(q => rendered.add(q));
}
const total = Object.keys(D.quizzes).length;
ok(rendered.size === total, `all ${total} questions render somewhere (${rendered.size})`);
const brokenLinks = await all.evaluate(async (lessonOrder) => {
  const bad = [];
  for (const a of document.querySelectorAll('a[href^="#/"]')) { const h = a.getAttribute('href'); if (/#\/(lesson|concept)\/$/.test(h)) bad.push(h); }
  return bad;
}, D.lessonOrder);
ok(brokenLinks.length === 0, 'no empty internal links');
ok(all.errors.length === 0, `no JavaScript errors across all lessons (${all.errors.join(' | ') || 'none'})`);

await browser.close();
console.log(`\n${passed} passed, ${fails.length} failed`);
if (fails.length) { console.log('Failures:\n - ' + fails.join('\n - ')); process.exit(1); }
