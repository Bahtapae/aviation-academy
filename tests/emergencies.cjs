// Section 10, "When something goes wrong" (emergencies/): every exercise done wrong and right, with a mouse, keys and a finger, the saved
// place, the way back to Section 10. Needs `python3 -m http.server 8765` at the repo root. Half a minute. SHOTS=dir saves every exercise.
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:8765', KEY = 'aviation-academy-emergencies-v1', SHOTS = process.env.SHOTS;
let ok = 0, bad = 0; const t = (c, m) => { if (c) ok++; else { bad++; console.log('FAIL', m); } };
(async () => {
  const b = await chromium.launch();
  for (const [name, vp, extra] of [['computer', { width: 1280, height: 800 }, {}], ['phone', { width: 390, height: 844 }, { hasTouch: true, isMobile: true }]]) {
    const c = await b.newContext({ viewport: vp, reducedMotion: 'reduce', ...extra }), p = await c.newPage(), err = [];
    p.on('pageerror', (e) => err.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') err.push(m.text()); }); p.on('requestfailed', (r) => err.push('no answer: ' + r.url())); p.on('response', (r) => { if (r.status() >= 400) err.push(r.status() + ' ' + r.url()); });
    await p.goto(BASE + '/emergencies/'); await p.waitForFunction(() => window.__em);
    const wide = () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth), st = () => p.evaluate(() => __em.study.state());
    t(await p.locator('.pc').count() === 5, name + ' five parts'); t(await wide() <= 0, name + ' first page too wide'); t(await p.evaluate(() => [...document.querySelectorAll('.pp')].every((q) => { const a = q.getBoundingClientRect(), b = q.firstElementChild.getBoundingClientRect(); return b.top >= a.top && b.bottom <= a.bottom && b.left >= a.left && b.right <= a.right; })), name + ' a picture covers the words of its part'); if (SHOTS) await p.screenshot({ path: `${SHOTS}/${name}-home.png`, fullPage: true });
    const all = await p.evaluate(() => __em.PARTS.flatMap((P) => P.steps.map((s) => [P.id, s.id, s.kind]))); t(all.length === 36, name + ' 36 exercises, got ' + all.length);
    for (const [P, id, kind] of all) {
      for (const w of [1, 0]) {
        await p.evaluate((h) => { location.hash = h; }, `study/${P}/${id}`); await p.waitForFunction((q) => __em.study.state().step === q, id); if (!w) await p.evaluate(([a, i]) => __em.study.open(a, i), [P, id]);
        const q = await p.evaluate(() => ({ h: document.querySelector('.hd h1').textContent, i: document.querySelector('.idea').textContent, src: document.querySelectorAll('.src a').length, nx: document.querySelector('.nx').hidden }));
        t(q.h && q.i.length > 15 && q.src > 0 && q.nx, `${name} ${id} head ${JSON.stringify(q)}`);
        if (w) { await p.waitForFunction(() => [...document.images].every((i) => i.complete)); t(await p.evaluate(() => [...document.images].every((i) => i.naturalWidth > 0)), `${name} ${id} picture`); if (SHOTS) await p.screenshot({ path: `${SHOTS}/${name}-${P}-${id}.png` }); }
        await p.evaluate((x) => __em.study.solve(x), w); const r = await p.evaluate(() => ({ nx: !document.querySelector('.nx').hidden, go: document.querySelectorAll('.nx [data-primary]').length, say: (document.querySelector('.fb').textContent + document.querySelector('.scene').textContent).length, und: /undefined|NaN|\[object/.test(document.querySelector('#page').textContent) }));
        t(r.nx && r.go === 1 && r.say > 30 && !r.und, `${name} ${id} (${kind}) ${w ? 'wrong' : 'right'}: ${JSON.stringify(r)}`); t(await wide() <= 0, `${name} ${id} too wide by ${await wide()}`);
        if (!w && SHOTS) await p.screenshot({ path: `${SHOTS}/${name}-${P}-${id}-done.png`, fullPage: true });
      }
      const s = await p.evaluate((i) => __em.store.data.study[i], id); t(s && s.ok === s.of, `${name} ${id} best kept ${JSON.stringify(s)}`);
    }
    t(await p.locator('.nx [data-primary]').getAttribute('href') === '../course/judgment/', name + ' the last exercise leads back to Section 10');
    await p.evaluate(() => { location.hash = 'study'; }); await p.waitForFunction(() => __em.study.state().home); t((await st()).done === 36 && await p.locator('.fin a').count() === 1, name + ' all done, and a way back');
    const go = async (h) => { await p.evaluate((x) => { location.hash = x; }, h); await p.waitForTimeout(40); };
    await go('study/2/reject'); await p.locator('.bin').first().click(); t(await p.locator('.verdict').count() === 1, name + ' sort by click'); await p.locator('[data-next]').click(); t((await st()).x.i === 1, name + ' next thing');
    await go('study/1/fog'); await p.locator('.qc-a button').nth(1).click(); t(await p.locator('.verdict').count() === 1, name + ' answer by click');
    await go('study/2/point'); const v0 = (await st()).x.v; await p.locator('input[type=range]').focus(); await p.keyboard.press('ArrowRight'); t((await st()).x.v === v0 + 50, name + ' slider by key'); await p.locator('[data-check]').click(); t(/Not quite|Too short/.test(await p.locator('.fb').textContent()), name + ' slider checked');
    await go('study/3/spin'); await p.locator('.qc-order button', { hasText: 'Power to idle' }).click(); t((await st()).x.got === 1, name + ' order by click');
    await p.reload(); await p.waitForFunction(() => window.__em); t((await st()).step === 'spin', name + ' the same place after a reload'); t(await p.evaluate((k) => Object.keys(JSON.parse(localStorage.getItem(k)).study).length, KEY) === 36, name + ' saved');
    t(await p.evaluate(() => !localStorage.getItem('aviation-academy-becoming-v1')), name + ' Section 1 is not touched'); t(!err.length, name + ' errors: ' + err.slice(0, 3).join(' | ')); await c.close();
  }
  await b.close(); console.log(`${ok}/${ok + bad} passed`); process.exitCode = bad ? 1 : 0;
})();
