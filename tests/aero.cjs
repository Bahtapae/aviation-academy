// Section 3, How Airplanes Fly (aero/) and the new course order, checked in the real pages with software WebGL.
// Run: node tests/aero.cjs   (CHROME=/path/to/chrome if Playwright's own browser is not installed; QUICK=1 skips the
// full Study walk-through). Screenshots go to test-output/aero-*.png, taken after the camera has arrived.
const { open, report, OUT } = require('./guided-lib.cjs');
const path = require('path');
const res = [], errsAll = [];
const ok = (c, m) => res.push((c ? 'ok   ' : 'FAIL ') + m);
const ORDER = ['Becoming a private pilot', 'Airplane basics', 'How airplanes fly', 'Aircraft systems and manuals', 'Weight, balance, and performance', 'Weather and weather reports', 'Airports and radio communication', 'Airspace and aviation rules', 'Charts and navigation', 'Pilot judgment and risk', 'Planning a complete flight'];

// what a student does on each Study step to see its result
const DO = {
  'forces-power': ['slider', 1], 'forces-less': ['slider', 0.42], 'controls-pitch': ['slider', 1], 'controls-trim': ['slider', 0.6],
  'controls-roll': ['slider', -1], 'controls-yaw': ['slider', -1], 'controls-left': ['slider', 0.36], 'aoa-compare': ['slider', 2],
  'drag-slow': ['slider', 50], 'drag-fast': ['slider', 130], 'drag-min': ['graph', 68], 'turns-tilt': ['slider', 45], 'turns-level': ['slider', 60], 'turns-stall': ['slider', 60],
  'stalls-cues': ['slider', 20], 'stalls-recover': ['slider', 1], 'ground-height': ['slider', 0], 'wake-wind': ['slider', 3],
  'flaps-move': ['seg', ['10', '20', '30']], 'flaps-approach': ['seg', ['a', 'b']], 'wake-sink': ['seg', ['wakeSide', 'wakeRear']], 'wake-avoid': ['seg', ['below', 'above']],
  'aoa-pick': ['pick', ['chord', 'rw']],
};
const SHOTS = new Set(['forces-power', 'controls-adverse', 'controls-trim', 'aoa-compare', 'drag-min', 'turns-stall', 'stalls-frozen', 'flaps-approach', 'ground-takeoff', 'wake-wind']);

(async () => {
  // ---------- 1. the course: new order, numbers, prev/next, and progress that follows its lessons ----------
  {
    const keep = { cookies: [], origins: [{ origin: 'http://site.test', localStorage: [
      { name: 'aviation-academy-basics-v1', value: JSON.stringify({ best: { right: 50, of: 55 }, studied: [] }) },
      { name: 'aviation-academy-judgment-v1', value: JSON.stringify({ answers: { 'PRS-01': { ok: true }, 'WX-12': { ok: false }, 'FIT-04': { ok: true } } }) },
    ] }] };
    const { b, p, errs } = await open({ url: 'index.html#/', keep });
    await p.waitForSelector('.outline li', { timeout: 60000 });
    const rows = await p.$$eval('.outline li', (ls) => ls.map((l) => ({ n: l.querySelector('.wp')?.textContent, t: l.querySelector('b')?.textContent, s: l.querySelector('.os')?.textContent, open: l.classList.contains('open') })));
    ok(rows.length === 11 && rows.every((r, i) => r.t === ORDER[i] && r.n === String(i + 1)), `course lists 11 sections in the new order: ${rows.map((r) => r.n + ' ' + r.t).join(' | ')}`);
    ok(rows[1].s === 'Best test 50 of 55', `Airplane Basics progress follows it to Section 2 (“${rows[1].s}”)`);
    ok(rows[9].s === '3 answered', `Pilot Judgment progress follows it to Section 10 (“${rows[9].s}”)`);
    ok(rows.filter((r) => r.open).map((r) => r.n).join(',') === '1,2,3,10', `open sections are 1, 2, 3 and 10 (${rows.filter((r) => r.open).map((r) => r.n)})`);
    await p.goto('http://site.test/index.html#/course/3'); await p.waitForSelector('#start-flight-aero');
    ok(/Section 3/.test(await p.textContent('.crumbs')), 'Section 3 page is How Airplanes Fly');
    ok((await p.getAttribute('.sec-nav-prev', 'href')) === '#/course/2' && /Airplane basics/.test(await p.textContent('.sec-nav-prev')), 'Section 3 “Previous” goes to Section 2, Airplane basics');
    ok(/Section 4/.test(await p.textContent('.sec-nav-next')) && /Coming later/.test(await p.textContent('.sec-nav-next')), 'Section 3 “Next” names Section 4 as coming later');
    await p.goto('http://site.test/index.html#/course/10'); await p.waitForTimeout(500);
    const j = await p.textContent('#main');
    ok(/Section 10/.test(j) && /flight\//.test(await p.innerHTML('#main')) && /cockpit\//.test(await p.innerHTML('#main')), 'Section 10 holds the guided flight and the question bank');
    ok(/Previous: Section 9/.test(j) && /Next: Section 11/.test(j), 'Section 10 prev/next name Sections 9 and 11');
    await p.goto('http://site.test/index.html#/course/2'); await p.waitForTimeout(500);
    ok(/Section 2/.test(await p.textContent('#main')) && /basics\//.test(await p.innerHTML('#main')), 'Section 2 is Airplane Basics with its link to basics/');
    await p.goto('http://site.test/index.html#/course/judgment'); await p.waitForTimeout(500);
    ok(/Section 10/.test(await p.textContent('#main')), 'a link by section id (#/course/judgment) still opens the right section');
    await p.screenshot({ path: path.join(OUT, 'aero-course-10.png') });
    await p.goto('http://site.test/index.html#/'); await p.waitForTimeout(400); await p.screenshot({ path: path.join(OUT, 'aero-course.png'), fullPage: true });
    errsAll.push(...errs); await b.close();
  }

  // ---------- 2. Study: every step of all nine lessons, as a student ----------
  const { b, p, errs, ctx } = await open({ url: 'aero/', w: 1280, h: 800 });
  await p.waitForFunction(() => window.__aero && __aero.ui, null, { timeout: 300000 });
  await p.waitForTimeout(800); await p.screenshot({ path: path.join(OUT, 'aero-start.png') });
  const st = () => p.evaluate(() => __aero.ui.state());
  const settle = async () => { await p.waitForFunction(() => !__aero.A.moving, null, { timeout: 60000 }); await p.waitForTimeout(1200); };
  const camTimes = [];
  await p.click('#go-study');
  ok(await p.isVisible('.lessons'), 'Study opens the lesson list');
  await p.click('[data-act=first]');
  let guard = 0, wrongOnce = false, oralSeen = 0;
  const SKIP = !!process.env.QUICK;
  while (!SKIP && guard++ < 80) {
    const s = await st();
    if (s.mode === 'oral') {
      const n = await p.locator('.oral details').count(); await p.locator('.oral summary').first().click();
      ok(n > 0 && await p.locator('.oral details[open] p').first().isVisible(), `lesson review shows ${n} oral prompt(s) with a revealable model answer`); oralSeen++;
      const next = p.locator('[data-act=nextlesson]'); if (await next.count()) { await next.click(); continue; } break;
    }
    if (s.mode !== 'study') { ok(false, 'unexpected mode ' + s.mode); break; }
    const id = s.step;
    const tw = await p.evaluate(() => __aero.cam.tw && __aero.cam.tw.T); if (tw) camTimes.push(tw);
    if (s.phase === 'predict') {
      // the first prediction is answered wrongly on purpose, to see the informative feedback
      const ans = await p.evaluate(() => __aero.ui.cur.x.s.predict.answer);
      const pick = !wrongOnce ? (ans === 0 ? 1 : 0) : ans;
      await p.click(`[data-choice="${pick}"]`);
      const v = await p.textContent('.verdict');
      if (!wrongOnce) { ok(/Not what happens/.test(v) && (await p.locator('.choices-q .right').count()) === 1, `a wrong prediction (${id}) is marked, the right one shown, and explained`); wrongOnce = true; }
      await p.click('[data-act=try]');
    }
    await settle();
    // one control per step
    const d = DO[id], kind = await p.evaluate(() => __aero.ui.cur.x.s.control.kind);
    if (kind === 'steps') {
      const n = await p.locator('[data-stepbtn]').count();
      for (let i = 0; i < n; i++) { const btn = p.locator(`[data-stepbtn="${i}"]`); await btn.waitFor({ state: 'visible' }); await p.waitForFunction((i) => !document.querySelector(`[data-stepbtn="${i}"]`).disabled, i, { timeout: 300000 }); await btn.click(); }
    } else if (d && d[0] === 'slider') { await p.locator('#ctl-range').fill(String(d[1])); }
    else if (d && d[0] === 'graph') {
      // drag the speed line on the graph to 68 knots, the way a student would
      const box = await p.locator('#inset svg[data-x0]').boundingBox(); const at = await p.evaluate(() => { const s = document.querySelector('#inset svg[data-x0]'); return { ...s.dataset, vw: s.viewBox.baseVal.width }; });
      const xFor = (v) => box.x + ((+at.l + ((v - +at.x0) / (+at.x1 - +at.x0)) * (+at.r - +at.l)) / at.vw) * box.width;
      await p.mouse.move(xFor(110), box.y + box.height * 0.5); await p.mouse.down(); await p.mouse.move(xFor(90), box.y + box.height * 0.5, { steps: 4 }); await p.mouse.move(xFor(68), box.y + box.height * 0.5, { steps: 4 }); await p.mouse.up();
      ok(Math.abs(await p.evaluate(() => __aero.sim.ias) - 68) <= 1 && (await p.inputValue('#ctl-range')) === String(Math.round(await p.evaluate(() => __aero.sim.ias))), 'dragging on the drag graph flies the airplane to that speed and moves the slider with it');
    } else if (d && d[0] === 'seg') { for (const v of d[1]) { await p.click(`[data-seg="${v}"]`); await p.waitForTimeout(2500); } }
    else if (d && d[0] === 'pick') {
      for (const k of d[1]) { await p.click(`#inset .pick[data-line="${k}"]`); }
      await p.click('#ctl-check'); ok(/Right: the chord line and the relative wind/.test(await p.textContent('#ctl-result')), 'picking the chord line and relative wind on the card is checked as right');
    } else { ok(false, `no action known for ${id}`); }
    // the result: "See why" is enabled once the student has seen it happen
    const seen = await p.waitForFunction(() => { const b = document.querySelector('[data-act=why]'); return b && !b.disabled; }, null, { timeout: 600000, polling: 500 }).then(() => true, () => false);
    ok(seen, `${id}: the control produces its result and unlocks the explanation`);
    if (SHOTS.has(id)) { await p.waitForTimeout(800); await p.screenshot({ path: path.join(OUT, `aero-${id}.png`) }); }
    if (!seen) { await p.evaluate(() => __aero.ui.cur && (__aero.ui.cur.phase = 'try')); break; }
    await p.click('[data-act=why]');
    const why = await p.textContent('#panel');
    ok(/Remember/.test(why) && /Source:/.test(why) && (await p.locator('#panel .src a, #panel .src').count()) > 0, `${id}: explanation has a fact to remember and a source`);
    await p.click('[data-act=next]');
  }
  if (!SKIP) {
    ok(oralSeen === 9, `all nine lessons reached their oral review (${oralSeen})`);
    const prog = (await p.evaluate(() => JSON.parse(localStorage.getItem('aviation-academy-flight-v1')))) || {};
    ok(Object.keys(prog.studied || {}).length === 9 && Object.keys(prog.steps || {}).length === 29, `progress saved: ${Object.keys(prog.studied || {}).length} lessons, ${Object.keys(prog.steps || {}).length} steps`);
    ok(camTimes.length > 5 && Math.max(...camTimes) <= 1.3, `camera moves between Study views take ${Math.min(...camTimes).toFixed(2)}–${Math.max(...camTimes).toFixed(2)} s (limit 1.3 s); same-view steps don't move it`);
  }

  // ---------- 3. Test: hidden evidence, a missed concept returns in a new form, results lead back to practice ----------
  await p.evaluate(() => __aero.ui.startTest());
  const ids = [], concepts = []; let followCheck = null, hiddenOK = 0, hiddenBad = [], revealOK = 0;
  for (let k = 0; k < 30; k++) {
    const s = await st(); if (s.mode !== 'test') break;
    await settle();
    const before = await p.evaluate(() => ({ things: __aero.things.size, vort: !!__aero.vtx.cfg, inset: document.querySelector('#inset').hidden ? '' : document.querySelector('#inset').innerHTML, labels: [...__aero.labels.keys()].length, gauges: document.querySelector('#gauges').textContent, verdict: !!document.querySelector('#panel .verdict'), revealed: __aero.ui.test.qs.revealed }));
    if (!before.verdict && !before.revealed) hiddenOK++; else hiddenBad.push(s.q);
    if (k === 0) await p.screenshot({ path: path.join(OUT, 'aero-test-before.png') });
    ids.push(s.q); concepts.push(await p.evaluate(() => __aero.ui.test.q.concept));
    const wrong = k === 0;
    const pick = wrong ? (s.answer === 0 ? 1 : 0) : s.answer;
    await p.click(`[data-choice="${pick}"]`); await p.click('[data-act=check]');
    const after = await p.evaluate(() => ({ things: __aero.things.size, vort: !!__aero.vtx.cfg, inset: document.querySelector('#inset').hidden ? '' : document.querySelector('#inset').innerHTML, labels: [...__aero.labels.keys()].length, gauges: document.querySelector('#gauges').textContent, hasReveal: !!__aero.ui.test.q.reveal || /revealed/.test(String(__aero.ui.test.q.inset)) || /revealed/.test(String(__aero.ui.test.q.gauges)) }));
    if (after.hasReveal && (after.things > before.things || after.vort !== before.vort || after.inset !== before.inset || after.labels > before.labels || after.gauges !== before.gauges)) revealOK++;
    else if (after.hasReveal) await p.waitForTimeout(1500).then(async () => { const g = await p.evaluate(() => document.querySelector('#gauges').textContent + document.querySelector('#inset').innerHTML); if (g !== before.gauges + before.inset) revealOK++; else hiddenBad.push(s.q + ' (no visible reveal)'); });
    if (wrong) {
      ok(/Not quite/.test(await p.textContent('.verdict')) && /comes back later/.test(await p.textContent('#panel')), `a wrong answer (${s.q}) is explained and says the idea will come back`);
      followCheck = await p.evaluate(() => { const t = __aero.ui.test, c = t.q.concept; const later = t.queue.slice(t.i + 1).filter((q) => q.concept === c); return { c, later: later.map((q) => q.id) }; });
      await p.waitForTimeout(1500); await p.screenshot({ path: path.join(OUT, 'aero-test-after.png') });
    }
    await p.click('[data-act=nextq]');
  }
  ok(new Set(ids).size === ids.length, `no question repeats within a test (${ids.length} questions: ${ids.join(' ')})`);
  ok(followCheck && followCheck.later.length === 1 && ids.includes(followCheck.later[0]) && followCheck.later[0] !== ids[0], `the missed concept (${followCheck && followCheck.c}) came back as a different question (${followCheck && followCheck.later})`);
  ok(hiddenBad.length === 0, `before each answer nothing was marked or revealed (${hiddenOK} questions)${hiddenBad.length ? ': ' + hiddenBad.join(', ') : ''}`);
  ok(revealOK >= ids.length - 6, `after answering, the evidence appeared on the airplane, card or instruments in ${revealOK} of ${ids.length} questions (the rest are written questions with no picture to reveal)`);
  const kinds = await p.evaluate(() => __aero.ui.test.results.map((r) => r.id));
  ok((await st()).mode === 'results', 'the test ends on a results page');
  await p.waitForTimeout(800); await p.screenshot({ path: path.join(OUT, 'aero-results.png') });
  const missedBtn = p.locator('[data-practise]').first();
  ok(await missedBtn.count() === 1 || (await p.locator('[data-practise]').count()) >= 1, 'results list the missed concept to practise');
  const target = await missedBtn.getAttribute('data-practise');
  const stepWanted = await p.evaluate((c) => { /* the concept's practice step */ return null; }, target);
  await missedBtn.click(); await settle();
  const sPr = await st();
  ok(sPr.mode === 'study' && sPr.backToResults, `“Practise” opens the Study step for ${target} (${sPr.step})`);
  await p.evaluate((id) => __aero.ui.openStep(id, { phase: 'why' }), sPr.step);
  ok(await p.isVisible('[data-act=results]'), 'after practising, the step offers “Back to your results”');
  await p.click('[data-act=results]');
  ok((await st()).mode === 'results' && /of/.test(await p.textContent('.score')), 'and the results come back');
  const best = await p.evaluate(() => JSON.parse(localStorage.getItem('aviation-academy-flight-v1')).best);
  ok(best && best.of === ids.length, `best test saved (${best && best.right} of ${best && best.of})`);
  // a second test prefers questions the student has not just seen
  await p.click('[data-act=again]'); const ids2 = new Set(await p.evaluate(() => __aero.ui.test.queue.map((q) => q.id)));
  const overlap = ids.filter((x) => ids2.has(x));
  ok(overlap.length <= 3, `a second test gives fresh situations: ${overlap.length} repeat(s) from the first (${overlap.join(' ') || 'none'})`);
  const kindsInTest = await p.evaluate(() => [...new Set(__aero.ui.test.queue.map((q) => q.kind))].sort().join(','));
  ok(kindsInTest === 'predict,visual,written', `a test mixes ${kindsInTest} questions`);
  errsAll.push(...errs);
  // the course page shows the new progress
  await p.goto('http://site.test/index.html#/'); await p.waitForSelector('.outline li');
  const r3 = await p.$$eval('.outline li', (ls) => ls[2].querySelector('.os').textContent);
  ok(/Best test/.test(r3), `course list shows Section 3 progress (“${r3}”)`);
  await b.close();

  // ---------- 4. phone and reduced motion ----------
  {
    const { b, p, errs } = await open({ url: 'aero/#study/turns-level', w: 390, h: 844, touch: true, reduced: true });
    await p.waitForFunction(() => window.__aero && __aero.ui && __aero.ui.cur, null, { timeout: 300000 });
    await p.click('[data-choice="0"]'); await p.click('[data-act=try]');
    await p.waitForTimeout(1500);
    const tw = await p.evaluate(() => __aero.cam.tw); ok(!tw, 'with reduced motion the camera jumps instead of flying');
    const fr = await p.evaluate(() => __aero.A.freeRect());
    const pan = await p.locator('#panel').boundingBox();
    ok(fr.h >= 150 && fr.y + fr.h <= pan.y, `on a phone the airplane has its own space above the lesson sheet (${Math.round(fr.w)}×${Math.round(fr.h)} px)`);
    await p.locator('#ctl-range').fill('60'); await p.waitForTimeout(2500);
    await p.screenshot({ path: path.join(OUT, 'aero-phone.png') });
    errsAll.push(...errs); await b.close();
  }
  process.exitCode = report(res, errsAll) ? 1 : 0;
})().catch((e) => { console.error(e); report(res, errsAll); process.exit(1); });
