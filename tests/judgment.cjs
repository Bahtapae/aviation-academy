// Pilot Judgment and Risk study experience. Drives the live cockpit page with Playwright (software WebGL):
//  1. every question in the bank is reachable through the interface (topic practice), and checking an answer marks
//     the best answer, explains every choice and shows the source;
//  2. source filters, missed-question review, saved progress and keyboard use work;
//  3. weather follows the questions: clear → storm → clear, storm held across a scenario, cleared on restart and on
//     exit, on a desktop window and on a phone.
// Run: node tests/judgment.cjs [baseUrl]
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
const BASE = process.argv[2] || 'http://127.0.0.1:8765/', OUT = path.join(__dirname, '..', 'test-output');
const only = process.argv[3] || 'all';
fs.mkdirSync(OUT, { recursive: true });
const res = [], ok = (c, m) => { res.push((c ? 'PASS ' : 'FAIL ') + m); console.log((c ? 'PASS ' : 'FAIL ') + m); };

async function openCockpit(p, { fresh = false } = {}) {
  const slow = { timeout: +process.env.WAIT || 180000, waitUntil: 'domcontentloaded' };   // WAIT=ms: a busy machine needs long to load the airplane
  await p.goto(BASE + 'cockpit/', slow);
  if (fresh) { await p.evaluate(() => localStorage.clear()); await p.reload(slow); }
  await p.waitForFunction(() => window.__cockpit && document.querySelector('#fade').classList.contains('out'), null, { timeout: 300000 });
}
const scene = (p) => p.evaluate(() => ({ level: __cockpit.storm.level, target: __cockpit.storm.target, visible: __cockpit.storm.group.visible, sky: __cockpit.sky.material.uniforms.uStorm.value, ground: __cockpit.ground.uniforms.uStorm.value, t: __cockpit.t }));
const waitLevel = (p, cond, ms = 180000) => p.waitForFunction(cond, null, { timeout: ms, polling: 100 });
const watchErrors = (p, errs) => { p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/fonts|ERR_|Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 200)); }); };

// answer the question on screen through the UI (one click answers); returns what was shown
async function answer(p, bank, pickWrong) {
  const id = await p.locator('#study-body .qc[data-qid]').getAttribute('data-qid'), q = bank.get(id);
  const key = pickWrong ? ['A', 'B', 'C'].find((k) => k !== q.answer) : q.answer;
  const at0 = await p.evaluate(() => Math.round(document.querySelector('#stem').getBoundingClientRect().top + document.querySelector('#study-body').scrollTop));
  await p.click(`.qc-a [data-key="${key}"]`);
  const checkedOk = await p.locator(`.qc-a [data-key="${key}"]`).evaluate((b) => b.getAttribute('aria-pressed') === 'true' && (b.classList.contains('right') || b.classList.contains('wrong')));
  const after = await p.evaluate((y) => ({
    best: [...document.querySelectorAll('.qc-a .right')].map((b) => b.dataset.key),
    whys: document.querySelectorAll('.qc-res .qc-mine, .qc-res .qc-truth, .qc-res > .qc-why').length + document.querySelectorAll('.qc-res .rest p').length,
    verdict: document.querySelector('.qc-res .verdict')?.textContent.trim(),
    src: document.querySelector('#source')?.textContent || '',
    stillThere: Math.abs(Math.round(document.querySelector('#stem').getBoundingClientRect().top + document.querySelector('#study-body').scrollTop) - y) < 3,
  }), at0);
  return { id, q, key, checkedOk, after };
}

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

  // ---------------- 1 + 2: reachability, answering, filters, review, progress (desktop) ----------------
  if (only === 'all' || only === 'bank') {
    const p = await b.newPage({ viewport: { width: 860, height: 640 } }); const errs = []; watchErrors(p, errs);
    await openCockpit(p, { fresh: true });
    // This pass clicks through every question. The software renderer used here draws the 3D view at about one frame a
    // second, so it is asked to redraw the view only every 30th frame; the panel, the answers and the weather
    // switching all run exactly as normal. (The weather pass below runs at full rendering.)
    await p.evaluate(() => { __cockpit.renderEvery = 30; });
    const bankArr = await p.evaluate(() => __cockpit.study.bank), bank = new Map(bankArr.map((q) => [q.id, q]));
    const n = (s) => bankArr.filter((q) => s === 'all' || q.source === s).length;
    ok(bankArr.length > 0 && bank.size === bankArr.length, `the bank loads with ${bankArr.length} unique IDs`);
    const s0 = await scene(p);
    ok(s0.level === 0 && s0.target === 0 && !s0.visible && s0.sky === 0, 'the cockpit starts in clear-weather cruise');
    const segs = await p.locator('#filter label').allTextContents();
    ok(segs.join('|').replace(/\s+/g, ' ').includes(`All ${n('all')}`) && segs.join('|').includes(`FAA samples ${n('official')}`) && !/Study books/.test(segs.join('|')) && segs.join('|').includes(`Original ${n('original')}`), `the source filter shows All ${n('all')}, FAA samples ${n('official')} and Original ${n('original')}`);

    // every question, topic by topic, through the interface
    await p.click('[data-act=subs]');
    const subs = await p.$$eval('[data-sub]', (bs) => bs.map((x) => x.dataset.sub));
    await p.click('[data-act=back]');
    const seen = [], problems = [], envBad = [], order = [];
    let k = 0;
    for (const sub of subs) {
      await p.click('[data-act=subs]'); await p.click(`[data-sub="${sub}"]`);
      while (await p.locator('#stem').count()) {
        const shownEnv = await p.evaluate(() => __cockpit.storm.target);
        const r = await answer(p, bank, k++ % 2 === 1);
        seen.push(r.id); order.push(r.id);
        if ((r.q.env === 'storm') !== (shownEnv === 1)) envBad.push(r.id);
        if (!r.checkedOk || r.after.best.length !== 1 || r.after.best[0] !== r.q.answer || r.after.whys < 3 || r.after.verdict !== (r.key === r.q.answer ? 'Right.' : 'Not quite.') || !r.after.src.includes(`Question ID ${r.id}`) || !r.after.stillThere) problems.push(r.id);
        if (r.q.source === 'official' && !r.after.src.includes('The FAA published no answer key')) problems.push(r.id + ' (answer-key note)');
        await p.click('#next');
      }
      ok(await p.locator('h2', { hasText: 'Session complete' }).isVisible(), `topic ${sub}: finished all its questions`);
      await p.click('[data-act=menu]');
    }
    const uniq = new Set(seen);
    ok(uniq.size === seen.length, `no question was shown twice across the topics (${seen.length} shown)`);
    const missing = bankArr.filter((q) => !uniq.has(q.id)).map((q) => q.id);
    ok(uniq.size === bankArr.length && !missing.length, `every question in the bank was reached in the live interface: ${uniq.size} of ${bankArr.length}${missing.length ? ' missing ' + missing.join(', ') : ''}`);
    ok(!problems.length, `each click kept the question in place, marked the best answer, explained all three choices and showed the source${problems.length ? ': ' + problems.slice(0, 8).join(', ') : ''}`);
    ok(!envBad.length, `each question showed the weather it is tagged for${envBad.length ? ': ' + envBad.join(', ') : ''}`);
    const scenarios = {}; order.forEach((id, i) => { const sc = bank.get(id).scenario; if (sc) (scenarios[sc] ||= []).push(i); });
    ok(Object.values(scenarios).every((ix) => ix.every((v, j) => !j || v === ix[j - 1] + 1)), `scenario questions stayed together and in order (${Object.keys(scenarios).join(', ')})`);

    // saved progress and missed review
    const wrong = new Set(order.filter((_, i) => i % 2 === 1));
    await p.reload(); await p.waitForFunction(() => window.__cockpit && document.querySelector('#tally'), null, { timeout: 120000 });
    await p.evaluate(() => { __cockpit.renderEvery = 30; });
    const tally = await p.locator('#tally').textContent();
    ok(tally.includes(`answered ${bankArr.length} of ${bankArr.length}`) && tally.includes(`${wrong.size} to review`), `progress survives a reload: “${tally.trim()}”`);
    await p.click('[data-act=missed]');
    const reviewIds = await p.evaluate(() => __cockpit.study.session.ids);
    ok([...wrong].every((id) => reviewIds.includes(id)), `“Review what you missed” brings back all ${wrong.size} missed questions (with their scenario partners: ${reviewIds.length} in all)`);
    await p.click('[data-act=end]');

    // source filters
    await p.click('#filter input[value=official]', { force: true });
    await p.click('[data-act=short]');
    const offIds = await p.evaluate(() => __cockpit.study.session.ids);
    ok(offIds.length > 0 && offIds.every((id) => id.startsWith('FAA-')), `“FAA samples” filter gives only official questions (${offIds.length} in a short session)`);
    await p.click('[data-act=end]');
    await p.click('#filter input[value=original]', { force: true });
    await p.click('[data-act=short]');
    const origIds = await p.evaluate(() => __cockpit.study.session.ids);
    ok(origIds.length >= 10 && origIds.every((id) => id.startsWith('PJR-')), `“Original” filter gives only original questions (${origIds.length} in a short session)`);

    // keyboard: a letter answers, Enter goes on to the next question; focus is visible
    await p.keyboard.press('c');
    const afterLetter = await p.locator('.qc-a [data-key=C]').evaluate((b) => b.getAttribute('aria-pressed') === 'true');
    const revealed = await p.locator('#source').isVisible(), id1 = await p.locator('#stem').innerText();
    await p.keyboard.press('Tab');
    const outline = await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle + ' ' + getComputedStyle(document.activeElement).outlineWidth);
    ok(afterLetter && revealed, 'keyboard: the letter C answers, and the result stands below');
    ok(!/^none/.test(outline), `keyboard focus is visible (${outline})`);
    await p.evaluate(() => document.activeElement?.blur()); await p.keyboard.press('Enter'); await p.waitForTimeout(150);
    ok(await p.locator('#stem').innerText() !== id1 && !(await p.locator('.qc-res').count()), 'keyboard: Enter goes on to the next question, which is not answered yet');
    // resume
    await p.reload(); await p.waitForFunction(() => window.__cockpit && document.querySelector('[data-act=resume]'), null, { timeout: 120000 });
    await p.evaluate(() => { __cockpit.renderEvery = 1; }); await p.waitForTimeout(1500);
    ok((await p.locator('[data-act=resume]').textContent()).includes('question 2 of'), 'an unfinished session is offered as “Continue” after a reload');
    await p.screenshot({ path: path.join(OUT, '30-judgment-menu.png') });
    ok(errs.length === 0, 'no page errors in the bank run' + (errs.length ? ': ' + errs.join(' | ') : ''));
    await p.close();
  }

  // ---------------- 3: weather follows the questions (desktop and phone) ----------------
  if (only === 'all' || only === 'weather') {
    const devicesToRun = process.argv[4] ? process.argv[4].split(',') : ['desktop', 'phone'];
    for (const [name, opts] of [['desktop', { viewport: { width: 1100, height: 700 } }], ['phone', (({ defaultBrowserType, ...d }) => ({ ...d, deviceScaleFactor: 1 }))(devices['iPhone 13'])]]) {
      if (!devicesToRun.includes(name)) continue;
      const ctx = await b.newContext(opts), p = await ctx.newPage(); const errs = []; watchErrors(p, errs);
      await openCockpit(p, { fresh: true });
      const ids = ['PJR-WX-10', 'PJR-WX-11', 'PJR-WX-12', 'PJR-WX-13', 'PJR-WX-14', 'PJR-FUEL-01'];
      // start that exact sequence, then move through it with the interface's own buttons
      await p.evaluate((x) => __cockpit.study.startWith(x, 'Weather test'), ids);
      await p.waitForTimeout(1500);
      let s = await scene(p);
      ok(s.level === 0 && s.target === 0 && !s.visible, `${name}: a clear-weather question keeps clear weather (${ids[0]})`);
      // screen positions of points inside the storm's core, and of a far point in clear sky well to the right
      const proj = () => p.evaluate(() => {
        const C = __cockpit, inset = C.study.inset(), out = [];
        for (const h of [1800, 2600, 3400]) for (const dz of [-1200, 0, 1200]) {
          const v = C.storm.center.clone(); v.y = h; v.z += dz; const q = v.project(C.farCam);
          const x = (q.x + 1) / 2 * innerWidth, y = (1 - q.y) / 2 * innerHeight;
          out.push({ x, y, inView: q.z < 1 && x > 0 && x < innerWidth - inset.right && y > 0 && y < innerHeight - inset.bottom });
        }
        return out;
      });
      // the head turns slowly on a slow machine: wait until the view stands still
      const still = async () => { let a = null; for (let k = 0; k < 60; k++) { await p.waitForTimeout(400); const b = JSON.stringify(await sideProj()); if (b === a) return; a = b; } };
      const sideProj = () => p.evaluate(() => {
        // a small field of the sky, not one point: one point can lie on a cloud or in the haze when the card, and with it the view, has another size
        const C = __cockpit, D = Math.PI / 180, out = [];
        for (const a of [77, 79, 81, 83]) for (const e of [3, 4, 5, 6]) { const q = C.eye.clone().add(new C.eye.constructor(Math.cos(a * D) * Math.cos(e * D), Math.sin(e * D), Math.sin(a * D) * Math.cos(e * D)).multiplyScalar(60000)).project(C.farCam); out.push({ x: (q.x + 1) / 2 * innerWidth, y: (1 - q.y) / 2 * innerHeight }); }
        return out;
      });
      // the brightness is measured on the view alone: the card, and the light veil behind it, stay out of the picture
      const shot = async (f) => { const file = path.join(OUT, f), v = await p.addStyleTag({ content: '.study{visibility:hidden!important}body::before{display:none!important}' }); await p.screenshot({ path: file }); await v.evaluate((n) => n.remove()); return file; };
      const before = await shot(`31-${name}-clear.png`), posClear = await proj();
      await p.click('.qc-a [data-key=A]'); await p.click('#next');
      s = await scene(p);
      ok(s.target === 1 && s.visible, `${name}: the storm-tagged question loads the storm (${ids[1]})`);
      await waitLevel(p, () => __cockpit.storm.level >= 0.999);
      s = await scene(p);
      ok(s.sky > 0.99 && s.ground > 0.99, `${name}: storm fully in: the sky and the haze ahead darken`);
      const pos = await proj();
      ok(pos.every((q) => q.inView), `${name}: the storm is ahead, in the part of the windshield the panel leaves visible (core at ${pos[4].x.toFixed(0)}, ${pos[4].y.toFixed(0)})`);
      const during = await shot(`32-${name}-storm.png`);
      // look right, away from the storm: that sky stays clear. Then look back.
      await p.evaluate(() => __cockpit.setLook(1.36, -0.07)); await still();
      const sidePt = await sideProj();
      const sideStorm = await shot(`33-${name}-storm-right.png`);
      await p.evaluate(() => __cockpit.setLook(0, -9 * Math.PI / 180)); await p.waitForTimeout(500);
      // hold the storm through the rest of the scenario
      let minLevel = 1, targets = new Set();
      for (let i = 2; i <= 4; i++) {
        await p.click('.qc-a [data-key=B]'); await p.click('#next');
        for (let j = 0; j < 5; j++) { const x = await scene(p); minLevel = Math.min(minLevel, x.level); targets.add(x.target); await p.waitForTimeout(150); }
        const id = await p.locator('#study-body .qc[data-qid]').getAttribute('data-qid'); if (id !== ids[i]) ok(false, `${name}: expected ${ids[i]}, got ${id}`);
      }
      ok(minLevel >= 0.999 && targets.size === 1 && targets.has(1), `${name}: consecutive questions in the same scenario share the storm (lowest level ${minLevel.toFixed(3)})`);
      await p.click('.qc-a [data-key=C]'); await p.click('#next');
      s = await scene(p);
      ok(s.target === 0, `${name}: the next clear-weather question calls for clear weather (${ids[5]})`);
      await waitLevel(p, () => __cockpit.storm.level === 0 && !__cockpit.storm.group.visible);
      s = await scene(p);
      ok(s.sky === 0 && s.ground === 0 && !s.visible, `${name}: the storm fades out completely`);
      const after = await shot(`34-${name}-clear-again.png`);
      // pixels: the storm darkens the storm sector; the sky to the right barely changes; afterwards it is clear again
      await p.evaluate(() => __cockpit.setLook(1.36, -0.07)); await still();
      const sidePt2 = await sideProj();   // the card of this question has another size, and with it the view another width: the same piece of sky stands elsewhere
      const sideClear = await shot(`35-${name}-clear-right.png`);
      await p.evaluate(() => __cockpit.setLook(0, -9 * Math.PI / 180));
      const b64 = (f) => fs.readFileSync(f).toString('base64');
      const lum = await p.evaluate(async ([files, pts, side, side2]) => {
        const load = (d) => new Promise((r) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); r({ g, sx: im.width / innerWidth }); }; im.src = 'data:image/png;base64,' + d; });
        const imgs = await Promise.all(files.map(load));
        const L = ({ g, sx }, x, y, r = 8) => { const d = g.getImageData(Math.round(x * sx) - r, Math.round(y * sx) - r, 2 * r + 1, 2 * r + 1).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; return s / (d.length / 4); };
        const med = (img, P = pts) => { const v = P.map((q) => L(img, q.x, q.y, 5)).sort((a, b) => a - b); return v[Math.floor(v.length / 2)]; };
        return { before: med(imgs[0]), during: med(imgs[1]), after: med(imgs[2]), sideStorm: med(imgs[3], side), sideClear: med(imgs[4], side2) };
      }, [[before, during, after, sideStorm, sideClear].map(b64), posClear, sidePt, sidePt2]);
      ok(lum.during < lum.before - 25 && Math.abs(lum.after - lum.before) < 8, `${name}: ahead, the view darkens with the storm and returns to clear (brightness ${lum.before.toFixed(0)} → ${lum.during.toFixed(0)} → ${lum.after.toFixed(0)})`);
      // the clouds drift and the edge of the storm reaches a little into this window: it must stay bright, and lose far less than the view ahead
      ok(lum.sideClear > 140 && lum.sideStorm > 150 && lum.sideClear - lum.sideStorm < (lum.before - lum.during) / 3, `${name}: looking away from the storm, the sky stays clear (brightness ${lum.sideClear.toFixed(0)} clear, ${lum.sideStorm.toFixed(0)} with the storm ahead)`);

      // restart: storm and its sound clear
      // (on a phone a card in the middle covers the button: it is switched on at a question about the storm, whose card leaves the view free)
      await p.evaluate(() => __cockpit.study.startWith(['PJR-WX-15', 'PJR-WX-16'], 'Restart test')); await p.waitForTimeout(600);
      await p.click('#sound');
      await waitLevel(p, () => __cockpit.storm.level >= 0.999);
      await waitLevel(p, () => __cockpit.storm.flash > 0.5 || __cockpit.t > 1e9, 120000).catch(() => {});
      const hadSound = await p.evaluate(() => !!__cockpit.storm.audio.out);
      await p.click('[data-act=end]');
      const t0 = (await scene(p)).t;
      await waitLevel(p, () => __cockpit.storm.level === 0 && !__cockpit.storm.group.visible);
      const t1 = (await scene(p)).t;
      await p.waitForTimeout(800);
      const gain = await p.evaluate(() => (__cockpit.storm.audio.out ? __cockpit.storm.audio.out.gain.value : 0));
      ok(t1 - t0 < 2, `${name}: ending the session clears the storm quickly (${(t1 - t0).toFixed(1)} s of scene time)`);
      ok(gain < 0.05, `${name}: ending the session silences the storm sound (${hadSound ? 'thunder was playing' : 'no strike yet'}; gain ${gain.toFixed(3)})`);
      await p.click('#sound');
      // exit: storm cleared at once
      await p.evaluate(() => __cockpit.study.startWith(['PJR-WX-18'], 'Exit test'));
      await waitLevel(p, () => __cockpit.storm.level >= 0.999);
      const atExit = await p.evaluate(() => { document.querySelector('#exit').click(); return { level: __cockpit.storm.level, visible: __cockpit.storm.group.visible, sky: __cockpit.sky.material.uniforms.uStorm.value }; });
      ok(atExit.level === 0 && !atExit.visible && atExit.sky === 0, `${name}: Exit cockpit clears the storm immediately`);
      await p.waitForURL(/\/course\/judgment\/$/, { timeout: 20000 });
      ok(await p.locator('h1', { hasText: 'Pilot judgment and risk' }).isVisible(), `${name}: Exit returns to Section 10`);
      ok(errs.length === 0, `${name}: no page errors` + (errs.length ? ': ' + errs.join(' | ') : ''));
      await ctx.close();
    }
  }

  // ---------------- guided start: lessons, study notes, choice feedback ----------------
  if (only === 'all' || only === 'guided') {
    const p = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; watchErrors(p, errs);
    await openCockpit(p, { fresh: true });
    await p.evaluate(() => { __cockpit.renderEvery = 30; });
    const bankArr = await p.evaluate(() => __cockpit.study.bank), bank = new Map(bankArr.map((q) => [q.id, q]));
    const expectLessons = { 'FAA-PAR-08': 'Who is in charge', 'FAA-PAR-10': 'Getting a weather briefing', 'FAA-PAR-11': 'Frost on the wings', 'FAA-PAR-13': 'How a thunderstorm grows', 'FAA-PAR-34': 'Density altitude', 'FAA-PAR-37': 'When the engine quits', 'FAA-PAR-45': 'Being seen', 'FAA-PAR-47': 'Hyperventilation' };
    await p.click('[data-act=guided]');
    const seenOrder = [], lessonBefore = {}, links = new Set(), problems = [];
    for (let i = 0; i < 10; i++) {
      // a lesson, if this question starts a new concept
      if (await p.locator('#lh').count()) {
        const title = await p.locator('#lh').textContent();
        const worked = await p.locator('.worked ol li').count(), ans = await p.locator('.worked > p', { hasText: 'Answer:' }).count();
        const lsrc = await p.$$eval('.qc-src a', (as) => as.map((a) => a.href));
        if (!worked || !ans || !lsrc.length) problems.push('lesson ' + title + ' incomplete');
        lsrc.forEach((h) => links.add(h));
        const next = await p.locator('#lesson-go').textContent();
        if (!next.includes(`question ${i + 1}`)) problems.push(`lesson ${title} button says “${next}”`);
        await p.click('#lesson-go');
        lessonBefore[i] = title;
      }
      const id = await p.locator('#study-body .qc[data-qid]').getAttribute('data-qid'); seenOrder.push(id); const q = bank.get(id);
      // study note: closed by default, opens before answering
      const nb = p.locator('#note-btn');
      if (!(await nb.count())) { problems.push(id + ' has no Study note button'); continue; }
      const closed = (await nb.getAttribute('aria-expanded')) === 'false' && !(await p.locator('#study-note').isVisible());
      await nb.click();
      const opened = await p.locator('#study-note').isVisible();
      const note = await p.locator('#study-note').textContent();
      const hrefs = await p.$$eval('#study-note .nsrc a', (as) => as.map((a) => a.href)); hrefs.forEach((h) => links.add(h));
      if (!closed || !opened || !/Here:/.test(note) || !/Remember:/.test(note) || !hrefs.length) problems.push(id + ' study note');
      await nb.click();
      // answer: right on even questions, wrong on odd ones; feedback must match the choice
      const key = i % 2 ? ['A', 'B', 'C'].find((k) => k !== q.answer) : q.answer;
      await p.click(`.qc-a [data-key="${key}"]`);
      const res = await p.locator('.qc-res').textContent();
      const fb = await p.evaluate(([qid, k]) => __cockpit.study.feedbackFor(qid, k), [id, key]);
      if (!fb || !res.includes(fb)) problems.push(id + ' feedback for ' + key);
      // the note still opens after answering
      await nb.click(); if (!(await p.locator('#study-note').isVisible())) problems.push(id + ' note after answering');
      if (await p.locator('#note-lesson').count() && !links.has('back')) { links.add('back');   // after a mistake: look at the lesson again, then come back to the same answered question
        await p.click('#note-lesson'); const t = await p.locator('#lh').textContent(); await p.click('#lesson-go');
        const back = await p.locator('#study-body .qc[data-qid]').getAttribute('data-qid'), still = await p.locator('.qc-a .right').count();
        if (!t || back !== id || !still) problems.push('review lesson from ' + id);
      }
      await p.click('#next');
    }
    ok(JSON.stringify(seenOrder) === JSON.stringify(['FAA-PAR-08', 'FAA-PAR-10', 'FAA-PAR-11', 'FAA-PAR-13', 'FAA-PAR-22', 'FAA-PAR-34', 'FAA-PAR-37', 'FAA-PAR-41', 'FAA-PAR-45', 'FAA-PAR-47']), `guided start shows the first 10 questions in bank order (${seenOrder.join(', ')})`);
    ok(links.delete('back'), 'after a mistake the lesson opens again from the card, and leads back to the same answered question');
    const want = Object.entries(expectLessons).map(([qid, t]) => [seenOrder.indexOf(qid), t]);
    ok(want.every(([i, t]) => lessonBefore[i]?.includes(t)) && Object.keys(lessonBefore).length === 8, `a lesson comes before each new concept, and only then (before questions ${Object.keys(lessonBefore).map((i) => +i + 1).join(', ')})`);
    ok(!lessonBefore[4] && !lessonBefore[7], 'questions 5 and 8 practice an earlier lesson instead of repeating it');
    ok(!problems.length, `all 10 have a closed-by-default study note with the rule, “Here”, “Remember” and a source, and feedback for the chosen answer${problems.length ? ': ' + problems.join('; ') : ''}`);
    ok(await p.locator('h2', { hasText: 'Session complete' }).isVisible(), 'the guided start ends with the results screen');
    fs.writeFileSync(path.join(OUT, 'guided-links.txt'), [...links].sort().join('\n') + '\n');
    ok(links.size >= 10, `${links.size} distinct source links collected (written to test-output/guided-links.txt)`);
    ok(errs.length === 0, 'guided start: no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
    await p.close();
  }

  // ---------------- Section 2 page ----------------
  if (only === 'all' || only === 'page') {
    const p = await b.newPage({ viewport: { width: 1000, height: 760 } }); const errs = []; watchErrors(p, errs);
    await p.goto(BASE + '#/course/10'); await p.waitForSelector('.step3');
    const txt = await p.locator('main').textContent();
    const sum = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'cockpit', 'bank-summary.json'), 'utf8'));
    ok(txt.includes(`${sum.total}`), `Section 10 states the bank’s size (${sum.total})`);
    ok(await p.getByRole('link', { name: /cockpit/i }).isVisible(), 'Section 2 still has its “Enter cockpit” button');
    await p.screenshot({ path: path.join(OUT, '36-section2.png'), fullPage: true });
    ok(errs.length === 0, 'Section 2: no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
    await p.close();
  }

  await b.close();
  console.log(`\n${res.filter((r) => r.startsWith('PASS')).length} passed, ${res.filter((r) => r.startsWith('FAIL')).length} failed`);
  if (res.some((r) => r.startsWith('FAIL'))) process.exit(1);
})();
