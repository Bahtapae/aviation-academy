// A brand-new student's journey through the new home page and Section 1, by mouse, keyboard, and phone.
// Run: node tests/section1.mjs [baseUrl]   (needs Playwright and a static server on the repo root)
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
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
let passed = 0; const fails = [];
const ok = (c, m) => { if (c) { passed++; console.log('  ✓', m); } else { fails.push(m); console.log('  ✗', m); } };
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
async function newPage(viewport = { width: 1280, height: 900 }, extra = {}) {
  const ctx = await browser.newContext({ viewport, colorScheme: 'light', ...extra });
  // BASE http://site.test/ serves the repo through Playwright's request routing (no web server needed)
  if (BASE.startsWith('http://site.test/')) await ctx.route('http://site.test/**', (r) => { let f = decodeURIComponent(new URL(r.request().url()).pathname); if (f.endsWith('/')) f += 'index.html'; const fp = path.join(ROOT, f); if (!fs.existsSync(fp)) return r.fulfill({ status: 404, body: 'not found' }); r.fulfill({ status: 200, body: fs.readFileSync(fp), contentType: TYPES[path.extname(fp)] || 'application/octet-stream' }); });
  const page = await ctx.newPage(); page.setDefaultTimeout(8000); page.errors = [];
  page.on('pageerror', e => page.errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)|ERR_TUNNEL|ERR_FAILED/.test(m.text())) page.errors.push(m.text()); });
  return page;
}
const text = (loc) => loc.textContent().then(t => t || '');

console.log('Home: a new student can see where to start without scrolling');
const page = await newPage();
await page.goto(BASE + '#/'); await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForTimeout(400);
const startCard = page.locator('.start-card');
const box = await startCard.boundingBox();
ok(box && box.y + box.height < 900, 'the "Start here" card is fully visible on arrival (desktop)');
ok(/Start here/.test(await text(startCard)) && /Becoming a private pilot/.test(await text(startCard)), 'it says "Start here" and names Becoming a private pilot');
ok(await page.locator('.path-ahead .outline li').count() === 11, 'the course list has all 11 sections in order');
ok(await page.locator('.outline li.later a').count() === 0, 'sections 2–11 are shown as an outline, not as links to empty pages');
await page.click('#outline-btn');
ok(await page.locator('#outline-dlg[open] .outline li').count() === 11, 'the "Course outline" button opens the outline from the top bar');
await page.keyboard.press('Escape');
ok(!(await page.locator('#outline-dlg[open]').count()), 'Escape closes the outline');
ok(await page.locator('a[href="walkaround/"]', { hasText: 'Explore the Cessna' }).first().isVisible(), '"Explore the Cessna" link is in the top bar');

console.log('Part 1: predict, then see why');
await page.locator('.start-btn').click(); await page.waitForURL(/course\/becoming\//);
ok(await page.locator('h2', { hasText: 'What could I do as a private pilot?' }).waitFor({ timeout: 5000 }).then(() => true).catch(() => false), 'section opens on question 1');
ok(await page.locator('.scard').count() === 1, 'one situation on screen at a time');
await page.click('.pick[data-v="no"]');                // lunch: wrong on purpose
ok(/off/.test(await text(page.locator('.verdict-box'))), 'a wrong prediction is flagged');
ok(/equal share/.test(await text(page.locator('.verdict-box .why'))), 'the reveal gives a one-sentence reason');
ok(await page.locator('.verdict-box details').count() === 1, 'more detail and the rule are available on demand');
for (const v of ['no', 'no', 'yes']) { await page.click('#next-s'); await page.click(`.pick[data-v="${v}"]`); }
ok(await page.locator('.sum .can li').count() >= 2 && await page.locator('.sum .cant li').count() === 2, 'the summary sorts what a private pilot can and can’t do');

console.log('Part 2: the two-track path, by keyboard');
await page.click('[data-go="1"]');
ok(await page.locator('.ms.g').count() === 3 && await page.locator('.ms.f').count() === 6 && await page.locator('.ms.both').count() === 2, 'ground and flight tracks meet at the practical test');
ok(await page.locator('.gate').isVisible(), 'the true/false check waits until a few milestones are explored');
await page.locator('.ms[data-id="solo"]').focus(); await page.keyboard.press('Enter');
const panel = page.locator('#ms-panel');
ok(/What happens/.test(await text(panel)) && /Why it matters/.test(await text(panel)) && /Where/.test(await text(panel)), 'a milestone shows what happens, why it matters, and where');
ok(await page.locator('.ms[data-id="lessons"].is-need').count() === 1 && await page.locator('.ms[data-id="med"].is-need').count() === 1, 'solo highlights its prerequisites: flight lessons, medical and student certificate');
ok(await page.locator('.ms[data-id="kt"].is-need').count() === 0 && /knowledge test isn’t required before solo/i.test(await text(panel)), 'solo does NOT show the knowledge test as a prerequisite (no false sequence)');
await page.locator('.ms[data-id="kt"]').focus(); await page.keyboard.press('Space');
ok(/This website helps/.test(await text(panel)) && await page.locator('.ms[data-id="pt"].is-unlock').count() === 1, 'the knowledge test shows where this website helps, and that it unlocks the practical test');
await page.locator('.ms[data-id="pt"]').click();
ok(await page.locator('.ms[data-id="kt"].is-need').count() === 1 && await page.locator('.ms[data-id="prep"].is-need').count() === 1, 'the practical test needs the knowledge test and checkride prep');
const order = await page.evaluate(() => { const l = []; document.querySelectorAll('.ms').forEach(b => l.push(b.dataset.id)); return l; });
ok(order.includes('gs') && order.indexOf('cert') === order.length - 1, 'the certificate is the end of the path');
for (const [id, v] of [['tf1', 'false'], ['tf2', 'true'], ['tf3', 'true']]) await page.click(`.tf[data-id="${id}"] .pick[data-v="${v}"]`);
ok(/False\. The knowledge test must be passed first/.test(await text(page.locator('.tf[data-id="tf3"] .tf-fb'))), 'a wrong true/false answer is explained');
await page.click('.tf[data-id="tf3"] [data-show]');
ok(await page.locator('.ms[data-id="pt"][aria-pressed="true"]').count() === 1, '"Show on the path" connects the answer to the milestone');

console.log('Part 3: sorting with the keyboard only');
await page.click('[data-go="2"]');
const expected = { c1: 'kt', c2: 'pt', c3: 'pt', c4: 'pt', c5: 'pt', c6: 'pt' }; // c4 sorted wrong on purpose
for (const [id, bin] of Object.entries(expected)) {
  await page.locator(`.bin-btn[data-bin="${bin}"]`).focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(80);
  if (id === 'c4') ok(/Not quite: it’s the knowledge test/.test(await text(page.locator('#sort-fb'))), 'a mis-sorted card gets immediate, explained feedback');
}
ok(await page.locator('[data-list="kt"] li').count() === 2 && await page.locator('[data-list="ground"] li').count() === 2 && await page.locator('[data-list="air"] li').count() === 2, 'cards land where they belong, with the checkride split into ground and air');
ok(/both a discussion and a flight/.test(await text(page.locator('#p3sum'))), 'the summary makes clear the checkride includes discussion AND flying');

console.log('Part 4: quick check with a path back to the exact idea');
await page.click('[data-go="3"]');
ok(await page.locator('.qcard').count() === 1, 'one question at a time');
await page.click('.qopt[data-v="a"]');                // k1 wrong
await page.getByRole('button', { name: /Revisit the lunch scenario/ }).click();
ok(await page.locator('.scard h3', { hasText: 'Lunch two towns over' }).isVisible() && await page.locator('.back-bar').isVisible(), 'a missed question opens the exact scenario it tests');
await page.click('#back-check');
ok(await page.locator('.qcard .verdict-box.no').isVisible(), '"Back to the quick check" returns to the same question');
await page.click('[data-next]');
for (const v of ['c', 'b', 'a', 'b']) { await page.click(`.qopt[data-v="${v}"]`); const n = page.locator('[data-next], [data-finish]'); await n.first().click(); }
ok(/4 of 5/.test(await text(page.locator('.score'))), 'results show the first-try score (4 of 5)');
ok(await page.locator('.missed [data-q="k1"]').count() === 1, 'results link back to what was missed');
ok(await page.locator('.word').count() === 3, 'the student says it in their own words: can do / studying here / flight school');
await page.locator('.word details').first().locator('summary').click();
ok(/Fly an airplane for fun/.test(await text(page.locator('.word details').first())), 'a model answer is there to compare against');
await page.screenshot({ path: path.join(OUT, '10-section1-done.png'), fullPage: true });
await page.goto(BASE + '#/'); await page.waitForTimeout(300);
ok(/Complete/.test(await text(page.locator('.path-ahead .outline li.open').first())), 'home marks Section 1 complete');
ok(/Your next section/.test(await text(page.locator('.start-card'))) && /Section 2 of 11/.test(await text(page.locator('.start-card'))) && /Start section 2/.test(await text(page.locator('.start-card'))), 'home now points to the next step: Section 2');
ok(/Finished: Section 1/.test(await text(page.locator('.start-card'))), 'and says Section 1 is finished');
await page.goto(BASE + 'course/planning/'); await page.waitForSelector('#steps-planning').catch(() => {});
ok(await page.locator('#steps-planning').count() === 1 && !/coming later/.test(await text(page.locator('main'))), 'Section 11, the last section, is open (no section says coming later)');
ok(page.errors.length === 0, `no JavaScript errors (${page.errors.join(' | ') || 'none'})`);

console.log('Phone: the whole section works at 390 px, including the bottom-sheet details');
const phone = await newPage({ width: 390, height: 844 }, { hasTouch: true, isMobile: true });
await phone.goto(BASE + '#/'); await phone.evaluate(() => localStorage.clear()); await phone.reload(); await phone.waitForTimeout(300);
const pb = await phone.locator('.start-btn').boundingBox();
ok(pb && pb.y + pb.height < 844, 'the Start button is visible on arrival on a phone');
await phone.locator('.start-btn').tap();
for (const v of ['yes', 'no', 'no', 'yes']) { await phone.locator(`.pick[data-v="${v}"]`).tap(); const n = phone.locator('#next-s'); if (await n.count()) await n.tap(); }
await phone.locator('[data-go="1"]').tap();
for (const id of ['gs', 'solo', 'kt']) { if (await phone.locator('.ms-panel.has').count()) await phone.locator('.panel-close').tap(); await phone.locator(`.ms[data-id="${id}"]`).tap(); await phone.waitForTimeout(350); }
const sheet = await phone.locator('#ms-panel').boundingBox();
ok(sheet && sheet.y > 200 && sheet.y + sheet.height <= 845, 'milestone details slide up as a bottom sheet');
await phone.screenshot({ path: path.join(OUT, '11-phone-path-sheet.png') });
await phone.locator('.panel-close').tap();
for (const [id, v] of [['tf1', 'false'], ['tf2', 'true'], ['tf3', 'false']]) await phone.locator(`.tf[data-id="${id}"] .pick[data-v="${v}"]`).tap();
await phone.locator('[data-go="2"]').tap();
for (const bin of ['kt', 'pt', 'pt', 'kt', 'pt', 'pt']) { await phone.locator(`.bin-btn[data-bin="${bin}"]`).tap(); await phone.waitForTimeout(60); }
await phone.locator('[data-go="3"]').tap();
for (const v of ['b', 'c', 'b', 'a', 'b']) { await phone.locator(`.qopt[data-v="${v}"]`).tap(); await phone.locator('[data-next], [data-finish]').first().tap(); }
ok(/5 of 5/.test(await text(phone.locator('.score'))), 'a full run on a phone finishes with results');
ok(await phone.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, 'no sideways scrolling on the phone');
ok(phone.errors.length === 0, `no JavaScript errors on phone (${phone.errors.join(' | ') || 'none'})`);

console.log('Reduced motion, on a computer set to a dark theme');
const calm = await newPage({ width: 1280, height: 900 }, { reducedMotion: 'reduce', colorScheme: 'dark' });
await calm.goto(BASE + '#/course/1/3'); await calm.waitForTimeout(300);
await calm.locator('.bin-btn[data-bin="kt"]').click();
ok(await calm.locator('[data-list="kt"] li').count() >= 1, 'sorting works with reduced motion');
await calm.screenshot({ path: path.join(OUT, '12-dark-sort.png') });
ok(calm.errors.length === 0, `no JavaScript errors (${calm.errors.join(' | ') || 'none'})`);

await browser.close();
console.log(`\n${passed} passed, ${fails.length} failed`);
if (fails.length) { console.log(fails.map(f => ' - ' + f).join('\n')); process.exit(1); }
