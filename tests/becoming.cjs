// Section 1, Study and Test (becoming/): every exercise done right and wrong, the whole test with real clicks, the keyboard, saved
// places, the old progress, on a computer and a phone. Needs `python3 -m http.server 8765` at the repo root. About a minute.
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:8765', KEY = 'aviation-academy-becoming-v1';
let ok = 0, bad = 0; const t = (c, m) => { if (c) ok++; else { bad++; console.log('FAIL', m); } };
(async () => {
  const b = await chromium.launch();
  const run = async (name, vp, extra = {}) => {
    const c = await b.newContext({ viewport: vp, reducedMotion: 'reduce', ...extra }), p = await c.newPage(), err = [];
    p.on('pageerror', (e) => err.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') err.push(m.text()); });
    await p.goto(BASE + '/becoming/#study'); await p.waitForFunction(() => window.__bc);
    const wide = () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth), st = () => p.evaluate(() => __bc.study.state()), ts = () => p.evaluate(() => __bc.test.state());
    t(await p.locator('.pc').count() === 6, name + ' six parts'); t(await wide() <= 0, name + ' home too wide');
    const all = await p.evaluate(() => __bc.PARTS.flatMap((P) => P.steps.map((s) => [P.id, s.id, s.kind]))); t(all.length === 50, name + ' 50 exercises, got ' + all.length);
    // every exercise: wrong first, then again and right. What is said is never empty, nothing is wider than the page, a way on is there
    for (const [P, id, kind] of all) {
      for (const w of [1, 0]) {
        await p.evaluate(([h]) => { location.hash = h; }, [`study/${P}/${id}`]); await p.waitForFunction((q) => __bc.study.state().step === q, id);
        if (!w) await p.evaluate(([a, i]) => __bc.study.open(a, i), [P, id]);
        const q = await p.evaluate(() => ({ h: document.querySelector('.hd h1').textContent, i: document.querySelector('.idea').textContent, src: document.querySelectorAll('.src a').length, nx: document.querySelector('.nx').hidden }));
        t(q.h && q.i.length > 15 && q.src > 0 && q.nx, `${name} ${id} head ${JSON.stringify(q)}`);
        await p.evaluate((x) => __bc.study.solve(x), w); const r = await p.evaluate(() => ({ nx: !document.querySelector('.nx').hidden, go: document.querySelectorAll('.nx [data-primary]').length, say: (document.querySelector('.fb').textContent + document.querySelector('.scene').textContent).length, und: /undefined|NaN|\[object/.test(document.querySelector('#page').textContent) }));
        t(r.nx && r.go === 1 && r.say > 30 && !r.und, `${name} ${id} (${kind}) ${w ? 'wrong' : 'right'}: ${JSON.stringify(r)}`); t(await wide() <= 0, `${name} ${id} too wide by ${await wide()}`);
      }
      const s = await p.evaluate((i) => __bc.store.data.study[i], id); t(s && (['tell'].includes(kind) || s.ok === s.of), `${name} ${id} best kept ${JSON.stringify(s)}`);
    }
    await p.evaluate(() => { location.hash = 'study'; }); await p.waitForFunction(() => __bc.study.state().home); t((await st()).done === 50, name + ' all done'); t(await p.locator('.fin a').count() === 1, name + ' the way to the test');
    // real fingers: one exercise of each touchable kind
    const go = async (h) => { await p.evaluate((x) => { location.hash = x; }, h); await p.waitForTimeout(40); };
    await go('study/1/may'); await p.locator('.bin').first().click(); t(await p.locator('.verdict').count() === 1, name + ' sort by click'); await p.locator('[data-next]').click(); t((await st()).x.i === 1, name + ' next thing');
    await go('study/2/cert'); await p.locator('.hit[data-h="rating"]').click({ force: true }).catch(() => {}); t(await p.locator('.fb .verdict').count() === 1, name + ' tap a paper');
    await go('study/2/med28'); await p.locator('[data-m]:not(:disabled)').nth(5).click(); await p.locator('[data-check]').click(); t(/Not quite/.test(await p.locator('.fb').textContent()), name + ' month by click');
    await go('study/1/share'); await p.locator('[data-d="-1"]').click(); t(await p.locator('[data-check]').isEnabled(), name + ' slider by button'); await p.locator('input[type=range]').focus(); await p.keyboard.press('ArrowLeft'); t((await st()).x.v < 240, name + ' slider by key');
    // the test, all 50 with real clicks: every 5th one wrong
    await go('test'); await p.locator('[data-act="start"]').click();
    for (let i = 0; i < 50; i++) {
      const s = await ts(); t(s.at === i, `${name} test at ${i}`); const w = i % 5 === 4 ? (s.a + 1) % 3 : s.a;
      if (i === 2) await p.keyboard.press('1'); else await p.locator(`.qc-a [data-c="${w}"]`).click();
      if (i === 7) { await p.reload(); await p.waitForFunction(() => window.__bc); t((await ts()).at === 7 && await p.locator('.verdict').count() === 1, name + ' place kept after a reload'); }
      const v = await p.locator('.qc-res').textContent(); t(v.length > 18, `${name} ${s.id} reason`); t(await wide() <= 0, `${name} ${s.id} too wide`);
      if (i === 3) await p.keyboard.press('Enter'); else await p.locator('[data-act="next"]').click();
    }
    const best = await p.evaluate(() => __bc.store.data.testBest); await p.waitForSelector('.passline'); t(best >= 39 && best <= 41, name + ' best ' + best);
    t(await p.locator('.passline').getAttribute('data-pass') === '1', name + ' passed'); t(await p.locator('.byp li').count() === 6, name + ' by topic'); t(await p.locator('.missed li').count() === 50 - best, name + ' missed list'); t(await wide() <= 0, name + ' results too wide');
    const links = await p.evaluate(() => [...document.querySelectorAll('.missed a')].map((a) => a.getAttribute('href'))); t(links.length === (50 - best) * 2 && links.every((h) => /^#study\/\d\/\w+$/.test(h) || /^\.\.\/course\/becoming\/#video-bc-\d-v\d$/.test(h)), name + ' links of the missed ones');
    await go('test'); await p.locator('[data-act="start"]').click(); await p.locator('.qc-a button').first().click(); await p.locator('[data-act="next"]').click(); await p.locator('[data-act="stop"]').click(); t(/question 2/.test(await p.locator('[data-act="on"]').textContent()), name + ' stop for now keeps the place'); await p.locator('[data-act="restart"]').click(); t(/Really/.test(await p.locator('[data-act="restart"]').textContent()), name + ' start over asks'); await p.locator('[data-act="on"]').click(); t((await ts()).at === 1, name + ' and goes on at the same question');
    t(err.length === 0, name + ' errors ' + err.slice(0, 3).join(' | ')); await c.close();
  };
  await Promise.all([run('computer', { width: 1280, height: 800 }), run('phone', { width: 390, height: 844 }, { isMobile: true, hasTouch: true }), run('small phone', { width: 320, height: 640 }, { isMobile: true, hasTouch: true })]);
  // what was done in the old Section 1 counts here; a broken save starts fresh
  { const c = await b.newContext(), p = await c.newPage(); await p.addInitScript(() => { if (!localStorage.getItem('aviation-academy-course-v1')) localStorage.setItem('aviation-academy-course-v1', JSON.stringify({ s1: { scen: { 0: 1, 1: 1, 2: 1, 3: 1 }, tf: { 0: 1, 1: 0, 2: 1 }, seen: ['gs', 'solo'], best: 5 } })); }); await p.goto(BASE + '/becoming/'); await p.waitForFunction(() => window.__bc);
    const d = await p.evaluate(() => __bc.store.data); t(d.study.may && d.study.path && !d.study.tests && d.seen.length === 2, 'old progress ' + JSON.stringify(d)); await p.evaluate((k) => localStorage.setItem(k, '{broken'), KEY); await p.reload(); await p.waitForFunction(() => window.__bc); t(await p.locator('.pc').count() === 6, 'a broken save starts fresh'); await c.close(); }
  await b.close(); console.log(`${ok}/${ok + bad} passed`); process.exit(bad ? 1 : 0);
})();
