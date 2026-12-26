// Section 12, Flying exercises (maneuvers/): every exercise done wrong and right without 3D (the still pictures); in 3D the nineteen flights with a
// robot pilot, a flight by keys and by finger, a film and the views; and the test of 45 questions; on a computer and two phones.
// Needs `python3 -m http.server 8765` at the root of the repo. About two minutes.   node tests/maneuvers.cjs [computer|phone|small|3d ...]
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:8765', KEY = 'aviation-academy-maneuvers-v1', only = process.argv.slice(2);
let ok = 0, bad = 0; const t = (c, m) => { if (c) ok++; else { bad++; console.log('FAIL', m); } };
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
(async () => {
  const b = await chromium.launch({ args: GL }), wants = (n) => !only.length || only.includes(n);
  const page = async (name, vp, extra, url) => { const c = await b.newContext({ viewport: vp, ...extra }), p = await c.newPage(), err = []; p.on('pageerror', (e) => err.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/GL Driver|Failed to load/.test(m.text())) err.push(m.text()); }); p.on('response', (r) => { if (r.status() >= 400) err.push(`${r.status()} ${r.url()}`); }); await p.goto(BASE + url); await p.waitForFunction(() => window.__mn); return { c, p, err }; };
  const tools = (p) => ({ wide: () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth), st: () => p.evaluate(() => __mn.study.state()), ts: () => p.evaluate(() => __mn.test.state()), go: async (h) => { await p.evaluate((x) => { location.hash = x; }, h); await p.waitForTimeout(50); } });

  const run = async (name, vp, extra) => {
    if (!wants(name)) return; const { c, p, err } = await page(name, vp, { reducedMotion: 'reduce', ...extra }, '/maneuvers/?no3d'), { wide, st, ts, go } = tools(p);
    t(await p.locator('.pc').count() === 17, name + ' seventeen parts'); t(await wide() <= 0, name + ' first page too wide');
    for (const im of await p.locator('.pc img').all()) { await im.scrollIntoViewIfNeeded(); } await p.waitForFunction(() => [...document.images].every((i) => i.complete)); t(await p.evaluate(() => [...document.images].every((i) => i.naturalWidth > 0)), name + ' pictures of the parts');
    const all = await p.evaluate(() => { __mn.stage().manual(true); return __mn.PARTS.flatMap((P) => P.steps.map((s) => [P.id, s.id, s.kind])); }); t(all.length === 168, name + ' exercises ' + all.length);
    for (const [P, id, kind] of all) {
      for (const w of [1, 0]) {
        await p.evaluate((h) => { location.hash = h; }, `study/${P}/${id}`); await p.waitForFunction((q) => __mn.study.state().step === q, id); if (!w) await p.evaluate(([a, i]) => __mn.study.open(a, i), [P, id]);
        const q = await p.evaluate(() => ({ h: document.querySelector('.hd h1').textContent, i: document.querySelector('.idea').textContent, src: document.querySelectorAll('.src a').length, nx: document.querySelector('.nx').hidden, still: !!document.querySelector('.is3d .s3-still') && !document.querySelector('.is3d .s3-still').hidden }));
        t(q.h && q.i.length > 15 && q.src > 0 && q.nx === (kind !== 'fly'), `${name} ${id} head ${JSON.stringify(q)}`);
        if (w && q.still) { await p.waitForFunction(() => document.querySelector('.s3-still').complete); t(await p.evaluate(() => document.querySelector('.s3-still').naturalWidth > 0 && !document.querySelector('.s3-still').hidden), `${name} ${id} still picture`); }
        if (kind === 'fly') { t(await p.locator('[data-start]').isDisabled() && /no 3D/.test(await p.locator('.fb').innerText()), `${name} ${id} says why it cannot be flown`); } else await p.evaluate((x) => __mn.study.solve(x), w);
        const r = await p.evaluate(() => ({ nx: !document.querySelector('.nx').hidden, go: document.querySelectorAll('.nx [data-primary]').length, say: (document.querySelector('.fb').textContent + document.querySelector('.nx').textContent).length, und: /undefined|NaN|\[object/.test(document.body.innerText) }));
        t(r.nx && r.go === 1 && r.say > 30 && !r.und, `${name} ${id} (${kind}) ${w ? 'wrong' : 'right'}: ${JSON.stringify(r)}`); t(await wide() <= 0, `${name} ${id} too wide by ${await wide()}`);
      }
      const s = await p.evaluate((i) => __mn.store.data.study[i], id); t(s && (kind === 'fly' || s.ok === s.of), `${name} ${id} best kept ${JSON.stringify(s)}`);
    }
    await go('study'); await p.waitForFunction(() => __mn.study.state().home); t((await st()).done === 168, name + ' all done'); t(await p.locator('.fin a[href="#test"]').count() === 1, name + ' the way to the test');
    // real fingers
    await go('study/1/before'); await p.locator('.bin').first().click(); t(await p.locator('.verdict').count() === 1, name + ' sort by click'); await go('study/1/pull'); await p.locator('.qc-a button').nth(1).click(); t(await p.locator('.verdict').count() === 1, name + ' answer by click');
    await go('study/1/load'); const v0 = (await st()).x.v; await p.locator('.fb input[type=range]').focus(); await p.keyboard.press('ArrowRight'); t((await st()).x.v === v0 + 1, name + ' slider by key'); await go('study/2/where'); await p.locator('.fb button, .scene button').first().click(); await go('study/2/cure'); await p.locator('.qc-order button', { hasText: 'Nose down' }).click(); t((await st()).x.i === 1, name + ' order by click ' + JSON.stringify((await st()).x));
    await p.reload(); await p.waitForFunction(() => window.__mn); t((await st()).step === 'cure', name + ' the same place after a reload'); t(await p.evaluate((k) => Object.keys(JSON.parse(localStorage.getItem(k)).study).length, KEY) === 168, name + ' saved');
    // the test, all 45 with real clicks: every 5th one wrong
    await go('test'); await p.locator('[data-act="start"]').click();
    for (let i = 0; i < 45; i++) {
      const s = await ts(); t(s.at === i, `${name} test at ${i}`); const w = i % 5 === 4 ? (s.a + 1) % 3 : s.a; if (i === 2) await p.keyboard.press('1'); else await p.locator(`.qc-a [data-c="${w}"]`).click();
      if (i === 7) { await p.reload(); await p.waitForFunction(() => window.__mn); t((await ts()).at === 7 && await p.locator('.verdict').count() === 1, name + ' place kept after a reload'); }
      t((await p.locator('.qc-res').textContent()).length > 18, `${name} ${s.id} reason`); t(await wide() <= 0, `${name} ${s.id} too wide`); if (i === 3) await p.keyboard.press('Enter'); else await p.locator('[data-act="next"]').click();
    }
    const best = await p.evaluate(() => __mn.store.data.testBest); await p.waitForSelector('.passline'); t(best >= 35 && best <= 37, name + ' best ' + best); t(await p.locator('.passline').getAttribute('data-pass') === '1', name + ' passed'); t(await p.locator('.byp li').count() === 17, name + ' by topic'); t(await p.locator('.missed li').count() === 45 - best, name + ' missed list');
    const links = await p.evaluate(() => [...document.querySelectorAll('.missed a')].map((a) => a.getAttribute('href'))); t(links.length >= 45 - best && links.every((h) => /^#study\/\d+\/[\w-]+$/.test(h) || /^\.\.\/course\/maneuvers\/#video-mn-\d+-v\d$/.test(h)), name + ' links of the missed ones');
    t(await p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('aviation-academy-mistakes-v1')).items).length) === 45 - best, name + ' the mistakes are on the list'); t(!err.length, name + ' errors: ' + [...new Set(err)].slice(0, 3).join(' | ')); await c.close();
  };
  await Promise.all([run('computer', { width: 1280, height: 800 }, {}), run('phone', { width: 390, height: 844 }, { isMobile: true, hasTouch: true }), run('small', { width: 320, height: 640 }, { isMobile: true, hasTouch: true })]);

  // the 3D picture: a film, the views, a flight by keys, a flight by finger
  if (wants('3d')) for (const [name, vp, extra] of [['3d computer', { width: 1000, height: 700 }, {}], ['3d phone', { width: 390, height: 844 }, { isMobile: true, hasTouch: true, deviceScaleFactor: 1 }]]) {
    const { c, p, err } = await page(name, vp, extra, '/maneuvers/#study/1/pull'), { go, st } = tools(p);
    // seen: how many different colors the picture has (an empty one has very few)
    const seen = () => p.evaluate(() => { const S = __mn.stage(); S.V.touch(); S.tick(.016); const c = document.querySelector('.s3-gl'), k = document.createElement('canvas'); k.width = 60; k.height = 40; const g = k.getContext('2d'); g.drawImage(c, 0, 0, 60, 40); const d = g.getImageData(0, 0, 60, 40).data, s = new Set(); for (let i = 0; i < d.length; i += 4) s.add((d[i] >> 4) << 8 | (d[i + 1] >> 4) << 4 | d[i + 2] >> 4); return s.size; });
    await p.evaluate(async () => { const S = __mn.stage(); S.manual(true); await S.load(); S.size(); }); t(await seen() > 40, `${name} a picture, ${await seen()} colors`);
    await p.locator('.qc-a button').first().click(); await p.evaluate(() => { const S = __mn.stage(); for (let i = 0; i < 20; i++) S.tick(.1); }); t(await p.locator('.s3-bar').isVisible(), name + ' the film has a bar'); t(/kt|ft|°/.test(await p.locator('.s3-hud').innerText()), name + ' numbers on the picture');
    const n = await p.locator('.s3-views button').count(); t(n >= 2, name + ' views'); await p.locator('.s3-views button').nth(1).click(); t(await seen() > 15, name + ' from the seat');
    await go('study/1/fly-steep'); await p.evaluate(async () => { const S = __mn.stage(); await S.load(); S.size(); }); await p.locator('[data-start]').click();
    if (!extra.hasTouch) { await p.keyboard.down('ArrowRight'); await p.evaluate(() => { for (let i = 0; i < 45; i++) __mn.stage().live.step(1 / 30); }); await p.keyboard.up('ArrowRight'); const q = await p.evaluate(() => __mn.study.x.G.st.bank); t(q > 15, `${name} right arrow banks to the right: ${q.toFixed(0)}`); await p.keyboard.down('ArrowDown'); const a = await p.evaluate(() => { const s = __mn.study.x.G.st, x = s.pitch; for (let i = 0; i < 30; i++) __mn.stage().live.step(1 / 30); return s.pitch - x; }); await p.keyboard.up('ArrowDown'); t(a > 1, `${name} arrow down pulls the nose up: ${a.toFixed(1)}`); }
    else { const box = await p.locator('.fl-stick').boundingBox(); await p.locator('.fl-stick').dispatchEvent('pointerdown', { pointerId: 1, pointerType: 'touch', isPrimary: true, clientX: box.x + box.width * .92, clientY: box.y + box.height / 2 }); const q = await p.evaluate(() => { for (let i = 0; i < 45; i++) __mn.stage().live.step(1 / 30); return __mn.study.x.G.st.bank; }); t(q > 15, `${name} the pad banks to the right: ${q.toFixed(0)}`); }
    t(await seen() > 40, name + ' the airplane is in the picture while you fly'); await go('study/1/lead'); t(!(await st()).x.going && !await p.locator('.s3-fly').isVisible(), name + ' leaving the flight stops it');
    // the nineteen flights, flown to the end by the robot pilot with the student's own controls
    for (const [P, id] of await p.evaluate(() => __mn.PARTS.flatMap((P) => P.steps.filter((s) => s.kind === 'fly').map((s) => [P.id, s.id])))) { await go(`study/${P}/${id}`); await p.waitForFunction(() => __mn.study.x?.G, null, { timeout: 60000 }); const R = await p.evaluate(() => __mn.study.solve()); t(R?.length && R.every((r) => r.ok), `${name} ${id}: ${R?.filter((r) => !r.ok).map((r) => r.t)}`); t(await p.locator('.res li.ok').count() === R.length && await p.locator('[data-again]').isVisible() && await p.locator('.nx [data-primary]').isVisible(), `${name} ${id} the result`); t(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, `${name} ${id} too wide`); }
    t(!err.length, name + ' errors: ' + [...new Set(err)].slice(0, 3).join(' | ')); await c.close();
  }
  await b.close(); console.log(`${ok}/${ok + bad} passed`); process.exit(bad ? 1 : 0);
})();
