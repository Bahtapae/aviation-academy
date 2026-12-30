// What the front page, the outline and the section pages say to different students: new, half-way, failed, passed, finished.
// Every student is made by writing the same saved progress the lessons write (localStorage). Run: node tests/progress.cjs [computer|phone]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.vtt': 'text/vtt' };
const res = [], ok = (c, m, x = '') => { res.push(!!c); if (!c || process.env.V) console.log((c ? 'ok   ' : 'FAIL ') + m + (c ? '' : '  got: ' + x)); };
// how many weather videos are published now
const WX = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/weather/videos/index.json'), 'utf8')).modules.flatMap((m) => m.videos).filter((v) => v.status === 'ready').length;
const k = (id) => `aviation-academy-${id}-v1`, caps = (right) => Object.fromEntries([1, 2, 3, 4].map((n) => ['cap-' + n, { best: { score: right, total: 20 } }]));
// each section's test at a share of the questions, saved the way its lesson saves it
const TEST = {
  becoming: (r) => [k('becoming'), { v: 1, study: {}, testBest: Math.round(50 * r) }],
  basics: (r) => [k('basics'), { best: { right: Math.round(55 * r), of: 55 } }], flight: (r) => [k('flight'), { best: { right: Math.round(12 * r), of: 12 } }], systems: (r) => [k('systems'), { best: { right: Math.round(16 * r), of: 16 } }],
  performance: (r) => [k('performance'), { best: { full: r } }], weather: (r) => [k('weather'), { best: r }], airports: (r) => [k('airports'), { testBest: Math.round(50 * r) }], airspace: (r) => [k('airspace'), { v: 1, study: {}, testBest: Math.round(30 * r) }],
  navigation: (r) => [k('navigation'), { v: 1, study: {}, testBest: Math.round(40 * r) }], judgment: (r) => [k('judgment'), { v: 1, answers: {}, testBest: { right: Math.round(40 * r), of: 40 } }], planning: (r) => [k('planning'), { v: 1, scenarios: {}, caps: caps(Math.round(20 * r)) }],
  maneuvers: (r) => [k('maneuvers'), { v: 1, study: {}, testBest: Math.round(45 * r) }],
};
const IDS = Object.keys(TEST), all = (r, but = []) => Object.fromEntries(IDS.filter((i) => !but.includes(i)).map((i) => TEST[i](r)));
(async () => {
  const b = await chromium.launch();
  for (const phone of process.argv[2] ? [process.argv[2] === 'phone'] : [false, true]) {
    const T = phone ? 'phone:' : 'computer:', ctx = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 } }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    await ctx.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.host !== 'site.test') return r.abort(); let f = decodeURIComponent(u.pathname); if (f.endsWith('/')) f += 'index.html'; const fp = path.join(ROOT, f); return fs.existsSync(fp) ? r.fulfill({ body: fs.readFileSync(fp), contentType: TYPES[path.extname(fp)] || 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' }); });
    const as = async (state, url) => { await p.goto('http://site.test/how-it-works/'); await p.evaluate((s) => { localStorage.clear(); localStorage.setItem('aa-home3d', '0'); for (const [a, v] of Object.entries(s)) localStorage.setItem(a, JSON.stringify(v)); }, state); await p.goto('http://site.test/' + url); await p.waitForSelector(url.startsWith('course') ? '.sec-top h1' : '.start-card'); };
    const txt = (s) => p.locator(s).first().innerText({ timeout: 1500 }).then((t) => t.replace(/\s+/g, ' ').trim()).catch(() => '(nothing)');
    const has = async (s, re, m) => { const t = await txt(s); ok(re.test(t), `${T} ${m}`, t.slice(0, 220)); };

    // a new student
    await as({}, ''); await has('.start-btn', /^Start section 1$/, 'a new student starts with Section 1'); ok(await p.locator('.watch-band #home-video').count() === 1, `${T} a video on the front page`); ok(await p.locator('.sec-card.done').count() === 0, `${T} nothing is finished yet`);
    // Section 1 half done; then videos of Section 2 only
    await as(Object.fromEntries([TEST.becoming(1)]), ''); await has('.start-card', /Your next section: Section 2 of 12.*Start section 2/, 'after Section 1 comes Section 2'); await has('[data-sec=becoming]', /Complete: best test 50 of 50/, 'Section 1 shows as complete');
    await as({ 'aviation-academy-weather-videos-v1': { watched: { 'wx-1-v1': 1, 'wx-1-v2': 1 }, last: 'wx-1-v2' } }, ''); await has('[data-sec=weather]', new RegExp(`2 of ${WX} videos`), 'watched videos show on the front page');
    await p.goto('http://site.test/course/weather/'); await p.waitForSelector('.step3'); await has('.step3[data-step=watch]', new RegExp(`2 of ${WX} videos watched.*Continue watching`), 'and on the section page');
    // failed, just failed, just passed
    for (const id of IDS) {
      await as(Object.fromEntries([TEST[id](0.4)]), `course/${id}/`); await has('.step3[data-step=test]', /(Try again|try again|Not passed|You need|Each needs 70)/, `${id}: 40 percent is not a pass`); ok(await p.locator('.sec-done, .sec-st.done').count() === 0, `${T} ${id}: not shown as finished after 40 percent`);
      await as(Object.fromEntries([TEST[id](0.75)]), `course/${id}/`); ok(await p.locator('.sec-st.done').count() === 1 && await p.locator('.sec-done').count() === 1, `${T} ${id}: finished with 75 percent`, await txt('.crumbs')); const n = IDS.indexOf(id) + 1; await has('.sec-done', new RegExp(`Section ${n} is finished`), `${id}: says that Section ${n} is finished`);
      if (n < 12) await has('.sec-done', new RegExp(`Section ${n + 1}`), `${id}: leads on to Section ${n + 1}`);
    }
    // Section 1 had five questions until December 2026: who passed them stays finished, who did not takes the new test
    const old = (best) => ({ [k('course')]: { s1: { part: 3, scen: { lunch: 'yes', job: 'no', clouds: 'no', business: 'yes' }, seen: ['gs'], tf: {}, sorted: {}, check: {}, words: {}, best } } });
    await as(old(4), 'course/becoming/'); ok(await p.locator('.sec-st.done').count() === 1, `${T} the old Section 1 test, 4 of 5, keeps the section finished`); await has('.step3[data-step=study]', /1 of 51 exercises/, 'and what was done in Study counts');
    await as(old(3), 'course/becoming/'); ok(await p.locator('.sec-st.done').count() === 0, `${T} the old test with 3 of 5 does not`);
    await as({ ...old(5), [k('becoming')]: { v: 1, study: {}, testBest: 20 } }, 'course/becoming/'); ok(await p.locator('.sec-st.done').count() === 1, `${T} a weak new test does not take a finished Section 1 away`);
    // exactly at the line
    await as(Object.fromEntries([[k('airports'), { testBest: 35 }]]), 'course/airports/'); ok(await p.locator('.sec-st.done').count() === 1, `${T} 35 of 50 (70 percent) passes`);
    await as(Object.fromEntries([[k('airports'), { testBest: 34 }]]), 'course/airports/'); ok(await p.locator('.sec-st.done').count() === 0, `${T} 34 of 50 does not`); await has('.step3[data-step=test]', /35/, 'and the page says that 35 are needed');
    await as(Object.fromEntries([[k('flight'), { best: { right: 5, of: 5 } }]]), 'course/flight/'); ok(await p.locator('.sec-st.done').count() === 0, `${T} a test stopped after 5 questions does not finish Section 3`);
    await as({ [k('planning')]: { v: 1, scenarios: {}, caps: { ...caps(18), 'cap-3': { best: { score: 9, total: 20 } } } } }, 'course/planning/'); ok(await p.locator('.sec-st.done').count() === 0, `${T} one failed capstone keeps Section 11 open`); await has('.step3[data-step=test]', /3 of 4/, '3 of 4 capstones');
    // all but Section 10, then everything
    await as(all(0.8, ['judgment']), ''); await has('.start-card', /Section 10 of 12/, 'only Section 10 is left'); ok(await p.locator('.sec-card.done').count() === 11, `${T} eleven sections complete`);
    await as(all(0.8), ''); await has('.start-card', phone ? /You have finished the whole course/ : /You have finished the whole course.*Take a practice test/, 'the whole course is finished'); ok(await p.locator('.sec-card.done').count() === 12, `${T} twelve sections complete`);
    await p.click('#outline-btn'); ok(await p.locator('#outline-body li.done').count() === 12, `${T} the outline ticks all twelve`); await p.keyboard.press('Escape');
    await p.goto('http://site.test/course/maneuvers/'); await p.waitForSelector('.sec-done'); await has('.sec-done', /You have finished the whole course/, 'Section 12 says so too');
    // old pages are gone for students, and still open for the owner
    await as({}, '#/drafts'); ok(await p.locator('.start-card').count() === 1 && !(await p.evaluate(() => location.hash)), `${T} the old drafts lead to the front page`);
    ok(!/draft|review|github/i.test(await txt('.foot')), `${T} the footer has no old links`);
    await p.evaluate(() => localStorage.setItem('aa-dev', '1')); await p.goto('http://site.test/#/map'); await p.reload(); await p.waitForFunction(() => /lesson/i.test(document.querySelector('main h1')?.textContent || ''), null, { timeout: 10000 }).then(() => ok(true, `${T} the owner still sees the drafts`)).catch(async () => ok(false, `${T} the owner still sees the drafts`, await txt('main')));
    await p.evaluate(() => localStorage.removeItem('aa-dev')); await p.goto('http://site.test/#/method'); await p.waitForURL('**/how-it-works/'); ok(true, `${T} old "How it works" link`); await p.goto('http://site.test/#/sources'); await p.waitForURL('**/sources/'); ok(true, `${T} old "Sources" link`);
    // erase
    await as(all(0.8), 'course/weather/'); await p.click('#settings-btn'); await p.click('#erase'); await has('#erase-msg', /can’t be undone/, 'erasing asks first'); ok(await p.evaluate(() => !!localStorage.getItem('aviation-academy-weather-v1')), `${T} and nothing is gone yet`); await p.click('#erase');
    ok(await p.evaluate(() => !Object.keys(localStorage).some((x) => x.startsWith('aviation-academy-'))) && await p.locator('.sec-st.done').count() === 0, `${T} the second click erases all progress`);
    ok(!errs.length, `${T} no page errors`, errs.slice(0, 3).join(' | ')); await ctx.close();
  }
  await b.close(); const bad = res.filter((x) => !x).length; console.log(`${res.length - bad}/${res.length} passed`); process.exit(bad ? 1 : 0);
})();
