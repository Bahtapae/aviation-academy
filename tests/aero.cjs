// Section 3, How Airplanes Fly (aero/) and the new course order, checked in the real pages with software WebGL.
// Run: node tests/aero.cjs   (all of it takes about 40 minutes on a computer without a graphics card; in parts:
// "aero.cjs course", "aero.cjs study [first lesson, 0 to 8] [how many]", "aero.cjs rest", which is "test", "looks" and "phone")   (CHROME=/path/to/chrome if Playwright's own browser is not installed; QUICK=1 skips the
// full Study walk-through). Screenshots go to test-output/aero-*.png, taken after the camera has arrived.
const { open, report, OUT } = require('./guided-lib.cjs');
const path = require('path');
const res = [], errsAll = [];
const PART = process.argv[2] || 'all', want = (k) => PART === 'all' || PART === k, FROM = +(process.argv[3] || 0), MANY = +(process.argv[4] || 9);
const ok = (c, m) => res.push((c ? 'ok   ' : 'FAIL ') + m);
const ORDER = ['Becoming a private pilot', 'Airplane basics', 'How airplanes fly', 'Aircraft systems and manuals', 'Weight, balance, and performance', 'Weather and weather reports', 'Airports and radio communication', 'Airspace and the rules of the air', 'Charts and navigation', 'Pilot judgment and risk', 'Planning a complete flight', 'Flying exercises'];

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
  if (want('course')) {
    const keep = { cookies: [], origins: [{ origin: 'http://site.test', localStorage: [
      { name: 'aviation-academy-basics-v1', value: JSON.stringify({ best: { right: 50, of: 55 }, studied: [] }) },
      { name: 'aviation-academy-judgment-v1', value: JSON.stringify({ answers: { 'PRS-01': { ok: true }, 'WX-12': { ok: false }, 'FIT-04': { ok: true } } }) },
    ] }] };
    const { b, p, errs } = await open({ url: 'index.html#/', keep });
    await p.waitForSelector('.outline li', { timeout: 60000 });
    const rows = await p.$$eval('.outline li', (ls) => ls.map((l) => ({ n: l.querySelector('.wp')?.textContent, t: l.querySelector('b')?.textContent, s: l.querySelector('.os')?.textContent, open: l.classList.contains('open') })));
    ok(rows.length === 12 && rows.every((r, i) => r.t === ORDER[i] && r.n === String(i + 1)), `course lists 12 sections in the new order: ${rows.map((r) => r.n + ' ' + r.t).join(' | ')}`);
    ok(rows[1].s === 'Complete: best test 50 of 55', `Airplane Basics progress follows it to Section 2 (“${rows[1].s}”)`);
    ok(rows[9].s === '3 practice questions', `Pilot Judgment progress follows it to Section 10 (“${rows[9].s}”)`);
    ok(rows.filter((r) => r.open).map((r) => r.n).join(',') === '1,2,3,4,5,6,7,8,9,10,11,12', `all 12 sections are open (${rows.filter((r) => r.open).map((r) => r.n)})`);
    await p.goto('http://site.test/index.html#/course/3'); await p.waitForSelector('#start-flight-aero');
    ok(/Section 3/.test(await p.textContent('.crumbs')), 'Section 3 page is How Airplanes Fly');
    ok((await p.getAttribute('.sec-nav-prev', 'href')) === 'course/basics/' && /Airplane basics/.test(await p.textContent('.sec-nav-prev')), 'Section 3 “Previous” goes to Section 2, Airplane basics');
    ok(/Section 4/.test(await p.textContent('.sec-nav-next')) && !/Coming later/.test(await p.textContent('.sec-nav-next')), 'Section 3 “Next” goes to Section 4, now built');
    await p.goto('http://site.test/index.html#/course/10'); await p.waitForSelector('.sec-top h1');
    const j = await p.textContent('#main');
    ok(/Section 10/.test(j) && /flight\//.test(await p.innerHTML('#main')) && /cockpit\//.test(await p.innerHTML('#main')), 'Section 10 holds the guided flight and the question bank');
    ok(/Previous: Section 9/.test(j) && /Next: Section 11/.test(j), 'Section 10 prev/next name Sections 9 and 11');
    await p.goto('http://site.test/index.html#/course/2'); await p.waitForSelector('.sec-top h1');
    ok(/Section 2/.test(await p.textContent('#main')) && /basics\//.test(await p.innerHTML('#main')), 'Section 2 is Airplane Basics with its link to basics/');
    await p.goto('http://site.test/index.html#/course/judgment'); await p.waitForSelector('.sec-top h1');
    ok(/Section 10/.test(await p.textContent('#main')), 'a link by section id (#/course/judgment) still opens the right section');
    await p.screenshot({ path: path.join(OUT, 'aero-course-10.png') });
    await p.goto('http://site.test/index.html#/'); await p.waitForTimeout(400); await p.screenshot({ path: path.join(OUT, 'aero-course.png'), fullPage: true });
    errsAll.push(...errs); await b.close();
  }

  if (PART === 'course') { report(res, errsAll); return; }

  // ---------- 2. Study: every step of all nine lessons, as a student ----------
  if (PART !== 'looks' && PART !== 'phone') {
  const { b, p, errs, ctx } = await open({ url: 'aero/', w: 1280, h: 800 });
  await p.waitForFunction(() => window.__aero && __aero.ui, null, { timeout: 300000 });
  await p.waitForTimeout(800); await p.screenshot({ path: path.join(OUT, 'aero-start.png') });
  const st = () => p.evaluate(() => __aero.ui.state());
  const settle = async () => { await p.waitForFunction(() => !__aero.A.moving, null, { timeout: 60000 }); await p.waitForTimeout(1200); };
  const camTimes = [];
  await p.click('#go-study');
  ok(await p.isVisible('.lessons'), 'Study opens the lesson list');
  if (FROM) await p.click(`[data-lesson="${FROM}"]`); else await p.click('[data-act=first]');
  let guard = 0, wrongOnce = false, oralSeen = 0;
  const SKIP = !!process.env.QUICK || PART === 'rest' || PART === 'test';
  while (!SKIP && guard++ < 80) {
    const s = await st();
    if (s.mode === 'oral') {
      const n = await p.locator('.oral details').count(); await p.locator('.oral summary').first().click();
      ok(n > 0 && await p.locator('.oral details[open] p').first().isVisible(), `lesson review shows ${n} oral prompt(s) with a revealable model answer`); oralSeen++; if (oralSeen === MANY) break;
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
      if (!wrongOnce) { ok(/Not quite/.test(v) && (await p.locator('.qc-a .right').count()) === 1 && (await p.textContent('.qc-res')).length > 60, `a wrong prediction (${id}) is marked, the right one shown, and explained`); wrongOnce = true; }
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
  if (!SKIP && !FROM && MANY === 9) {
    ok(oralSeen === 9, `all nine lessons reached their oral review (${oralSeen})`);
    const prog = (await p.evaluate(() => JSON.parse(localStorage.getItem('aviation-academy-flight-v1')))) || {};
    ok(Object.keys(prog.studied || {}).length === 9 && Object.keys(prog.steps || {}).length === 29, `progress saved: ${Object.keys(prog.studied || {}).length} lessons, ${Object.keys(prog.steps || {}).length} steps`);
    ok(camTimes.length > 5 && Math.max(...camTimes) <= 1.3, `camera moves between Study views take ${Math.min(...camTimes).toFixed(2)}–${Math.max(...camTimes).toFixed(2)} s (limit 1.3 s); same-view steps don't move it`);
  }

  if (PART === 'study') { ok(oralSeen === Math.min(MANY, 9 - FROM), `${oralSeen} lessons reached their oral review`); errsAll.push(...errs); await b.close(); report(res, errsAll); return; }
  // ---------- 3. Test: hidden evidence, a missed concept returns in a new form, results lead back to practice ----------
  await p.evaluate(() => __aero.ui.startTest());
  const ids = [], concepts = []; let followCheck = null, hiddenOK = 0, hiddenBad = [], revealOK = 0, withReveal = 0;
  for (let k = 0; k < 30; k++) {
    const s = await st(); if (s.mode !== 'test') break;
    await settle();
    const before = await p.evaluate(() => ({ things: __aero.things.size, vort: !!__aero.vtx.cfg, inset: document.querySelector('#inset').hidden ? '' : document.querySelector('#inset').innerHTML, labels: [...__aero.labels.keys()].length, gauges: document.querySelector('#gauges').textContent, verdict: !!document.querySelector('#panel .verdict'), revealed: __aero.ui.test.qs.revealed, mark: __aero.cmp ? __aero.cmp.mark : null, nextq: !!document.querySelector('[data-act=nextq]') }));
    if (!before.verdict && !before.revealed && !before.nextq) hiddenOK++; else hiddenBad.push(s.q);
    if (k === 0) await p.screenshot({ path: path.join(OUT, 'aero-test-before.png') });
    ids.push(s.q); concepts.push(await p.evaluate(() => __aero.ui.test.q.concept));
    const wrong = k === 0;
    const pick = wrong ? (s.answer === 0 ? 1 : 0) : s.answer;
    await p.click(`[data-choice="${pick}"]`);      // one tap answers: there is no separate Check button any more
    const after = await p.evaluate(() => ({ things: __aero.things.size, vort: !!__aero.vtx.cfg, inset: document.querySelector('#inset').hidden ? '' : document.querySelector('#inset').innerHTML, labels: [...__aero.labels.keys()].length, gauges: document.querySelector('#gauges').textContent, mark: __aero.cmp ? __aero.cmp.mark : null, hasReveal: !!__aero.ui.test.q.reveal || /revealed/.test(String(__aero.ui.test.q.inset)) || /revealed/.test(String(__aero.ui.test.q.gauges)) }));
    if (after.hasReveal) withReveal++;
    if (after.hasReveal && (after.things > before.things || after.vort !== before.vort || after.inset !== before.inset || after.labels > before.labels || after.gauges !== before.gauges || after.mark !== before.mark)) revealOK++;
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
  ok(withReveal >= 3 && revealOK === withReveal, `after answering, the evidence appeared on the airplane, card or instruments in ${revealOK} of the ${withReveal} questions that have a picture to reveal (${ids.length - withReveal} of ${ids.length} were written questions)`);
  const kinds = await p.evaluate(() => __aero.ui.test.results.map((r) => r.id));
  ok((await st()).mode === 'results', 'the test ends on a results page');
  { const l = await p.evaluate(() => { const e = document.querySelector('.passline'); return e ? [e.dataset.pass, e.textContent.replace(/\s+/g, ' ').trim(), e.querySelector('a[href^="../course/"]')?.getAttribute('href')] : null; }); ok(l && /percent/.test(l[1]) && l[2], `the result says passed or not, and leads back to the course (${l})`); }
  await p.waitForTimeout(800); await p.screenshot({ path: path.join(OUT, 'aero-results.png') });
  const missedBtn = p.locator('[data-practise]').first();
  ok(await missedBtn.count() === 1 || (await p.locator('[data-practise]').count()) >= 1, 'results list the missed concept to practise');
  const target = await missedBtn.getAttribute('data-practise');
  const stepWanted = await p.evaluate((c) => { /* the concept's practice step */ return null; }, target);
  await missedBtn.click(); await settle();
  const sPr = await st();
  ok(sPr.mode === 'study' && sPr.backTo === 'results', `“Practise” opens the Study step for ${target} (${sPr.step})`);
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
  ok(/best test/.test(r3), `course list shows Section 3 progress (“${r3}”)`);
  await b.close();
  }

  // ---------- 3b. the polish: one landscape, the low pass, the turn, the wing close-up, the cockpit, and questions on the picture ----------
  if (['all', 'rest', 'looks'].includes(PART)) {
    const { b, p, errs } = await open({ url: 'aero/', w: 1280, h: 800 });
    await p.waitForFunction(() => window.__aero && __aero.ui, null, { timeout: 300000 });
    const settle = async (n = 6) => { await p.waitForFunction(() => !__aero.A.moving, null, { timeout: 120000, polling: 100 }); const f = await p.evaluate(() => __aero.frames); await p.waitForFunction((k) => __aero.frames >= k, f + n, { timeout: 240000, polling: 100 }); };
    const step = async (id, v) => { await p.evaluate((id) => __aero.ui.openStep(id, { phase: 'try' }), id); if (v != null) await p.locator('#ctl-range').fill(String(v)); await settle(); };
    const simFor = async (secs) => { const t0 = await p.evaluate(() => __aero.time); await p.waitForFunction((t) => __aero.time >= t, t0 + secs, { timeout: 600000, polling: 100 }); };
    const camUp = () => p.evaluate(() => { const c = __aero.farCam, e = c.matrixWorld.elements; return { rightY: e[1], y: c.position.y, floor: -__aero.sim.h }; });
    // every cloud is above every place a lesson's camera can be
    const w = await p.evaluate(() => ({ base: __aero.world.clouds.minBase, top: Math.max(...Object.values(__aero.PLACES).map((p) => p.h || 0), 900) }));
    ok(w.base >= w.top + 800, `the lowest cloud base (${w.base} m) is well above the highest scene (${w.top} m), so no cloud can come between a camera and the ground`);
    // the low pass down the runway
    await step('ground-height', 0); await simFor(1.5);
    const a0 = await p.evaluate(() => ({ x: __aero.sim.x, t: __aero.time, h: __aero.sim.h, place: __aero.sim.place, ias: __aero.sim.ias, sh: __aero.world.uniforms.uShOn.value.x })); await simFor(2);
    const a1 = await p.evaluate(() => ({ x: __aero.sim.x, t: __aero.time })), spd = (a1.x - a0.x) / (a1.t - a0.t), want = a0.ias * 0.514444, cu = await camUp();
    ok(a0.place === 'runway' && Math.abs(a0.h - 1.45) < 0.1, `low pass: the wheels come down to the runway (airplane reference ${a0.h.toFixed(2)} m above it)`);
    ok(Math.abs(spd - want) / want < 0.08, `low pass: the runway goes by at the airplane's speed (${spd.toFixed(1)} m/s for ${Math.round(a0.ias)} kt)`);
    ok(cu.y > cu.floor + 0.5 && Math.abs(cu.rightY) < 0.01 && a0.sh > 0.5, `low pass: the camera stays above the grass (${(cu.y - cu.floor).toFixed(1)} m), level, and the airplane casts its shadow on the runway`);
    ok(await p.evaluate(() => __aero.things.has('gap') && /ft/.test(__aero.labels.get('gap').el.textContent)), 'low pass: a ruler under the wingtip shows the wing height in feet');
    await p.screenshot({ path: path.join(OUT, 'aero-low-pass.png') });
    // from the cockpit and back, on the same low pass
    const f0 = await p.evaluate(() => { document.querySelector('#seatbtn').click(); return __aero.fade; }); await settle(4);
    const seat = await p.evaluate(() => { const s = __aero.A.onPlane(2.72, 1.76, -0.27); return { d: __aero.nearCam.position.distanceTo(s), view: __aero.cam.view, ov: __aero.craft.parent.children.find((o) => o.renderOrder === 20).visible, fade: __aero.fade }; });
    ok(f0 > 0.5 && seat.fade === 0 && seat.view === 'cockpit' && seat.d < 0.01 && !seat.ov, 'cockpit view: a short dissolve puts the camera at the pilot’s eyes, and the arrows are hidden there');
    await p.screenshot({ path: path.join(OUT, 'aero-cockpit-runway.png') });
    await p.click('#seatbtn'); await settle(4);
    ok((await p.evaluate(() => __aero.cam.view)) === 'runway' && (await p.evaluate(() => __aero.fade)) === 0, 'cockpit to exterior: the outside view comes back to the same low side view');
    // a banked turn: the land turns, the horizon stays level, the lift arrow tilts
    await step('turns-level', 45); await simFor(1);
    const h0 = await p.evaluate(() => ({ hdg: __aero.sim.hdg, t: __aero.time })); await simFor(3);
    const h1 = await p.evaluate(() => ({ hdg: __aero.sim.hdg, t: __aero.time, bank: __aero.sim.bank, ias: __aero.sim.ias, up: __aero.A.axes().up.toArray() })), rate = (h1.hdg - h0.hdg) / (h1.t - h0.t), wantR = 9.81 * Math.tan(h1.bank * Math.PI / 180) / (h1.ias * 0.514444), cu2 = await camUp();
    ok(Math.abs(h1.bank - 45) < 1 && Math.abs(rate - wantR) / wantR < 0.08, `banked turn: at ${Math.round(h1.bank)}° of bank the heading changes ${(rate * 57.3).toFixed(1)}°/s (g·tan(bank)/speed gives ${(wantR * 57.3).toFixed(1)})`);
    ok(Math.abs(cu2.rightY) < 0.01 && h1.up[2] > 0.6, 'banked turn: the camera stays level with the horizon while the airplane and its lift arrow tilt');
    ok(await p.evaluate(() => { const v = __aero.things.get('vert'); return v && v.obj.g.visible; }), 'banked turn: the vertical part of lift is drawn once the step is tried');
    await p.screenshot({ path: path.join(OUT, 'aero-turn.png') });
    await p.click('#seatbtn'); await settle(4); await p.screenshot({ path: path.join(OUT, 'aero-turn-cockpit.png') }); await p.click('#seatbtn'); await settle(4);
    // the wing close-up
    await step('stalls-cues', 17);
    ok(await p.evaluate(() => ['chord', 'rw', 'hor', 'aoa', 'flow'].every((k) => __aero.things.has(k)) && /Angle of attack 17/.test(__aero.labels.get('aoa').el.textContent)), 'wing close-up: chord line, relative wind, horizon, the shaded angle (labelled 17°) and the airflow are drawn at the wingtip');
    await p.screenshot({ path: path.join(OUT, 'aero-wing.png') });
    // a control and the surface it moves, together
    await step('controls-pitch', 0.6);
    ok(await p.evaluate(() => !!__aero.pip && !document.querySelector('#pip').hidden && /Control wheel/.test(document.querySelector('#pip').textContent)), 'controls: a small cockpit picture shows the control wheel beside the elevator it moves');
    await p.screenshot({ path: path.join(OUT, 'aero-controls-pip.png') });
    // power: thrust first, then the airspeed
    await step('forces-power'); await p.locator('#ctl-range').fill('1'); await simFor(0.4);
    const pw = await p.evaluate(() => ({ ias: __aero.sim.ias, thr: __aero.sim.thr })); await simFor(4);
    ok(pw.thr === 1 && Math.abs(pw.ias - 100) < 0.01 && (await p.evaluate(() => __aero.sim.ias)) > 103, 'adding power: the thrust arrow grows at once and the airspeed starts to answer a moment later');
    // a question answered on the picture: two airplanes, same camera angle
    await p.evaluate(() => __aero.ui.startTest(['ap-1', 'fb-1'])); await settle();
    const q0 = await p.evaluate(() => ({ cmp: !!__aero.cmp, pick: !!(__aero.cmp && __aero.cmp.onPick), keys: [...__aero.things.keys()], chordShown: __aero.things.get('chord').obj.g.visible, rs: __aero.paneRects(), free: { ...__aero.free }, n: document.querySelectorAll('#panel [data-choice]').length, check: !!document.querySelector('[data-act=check]'), cam: __aero.nearCam.position.toArray() }));
    ok(q0.cmp && q0.pick && q0.keys.includes('path') && !q0.chordShown && !q0.check, 'two-airplane question: both airplanes and their flight paths are in view, nothing that gives the answer away is drawn, and there is no separate Check button');
    await p.screenshot({ path: path.join(OUT, 'aero-question-before.png') });
    const rb = q0.rs[1]; await p.mouse.click(rb.x + rb.w / 2, rb.y + rb.h * 0.75);
    await p.waitForSelector('#panel .verdict', { timeout: 60000 }); await settle(4);
    const q1 = await p.evaluate(() => ({ s: { ...__aero.ui.state(), picked: __aero.ui.test.picked }, mark: __aero.cmp.mark, chordShown: __aero.things.get('chord').obj.g.visible, free: { ...__aero.free }, verdict: document.querySelector('#panel .verdict').textContent, btns: [...document.querySelectorAll('#panel .qc-foot button')].map((b) => b.textContent), cam: __aero.nearCam.position.toArray() }));
    ok(q1.s.checked && q1.s.picked === q1.s.answer && /Right/.test(q1.verdict), 'two-airplane question: clicking airplane B in the picture answers it, and the result shows in the same panel');
    ok(q1.chordShown && q1.mark === 1, 'after answering: the chord line and relative wind are drawn on both wings and the larger angle (B) is marked');
    ok(JSON.stringify(q1.free) === JSON.stringify(q0.free) && q1.cam.every((v, i) => Math.abs(v - q0.cam[i]) < 0.02), 'after answering: the picture keeps its framing (the camera does not move)');
    ok(q1.btns.length === 1 && /^Next question/.test(q1.btns[0]), `after answering: one button, “${q1.btns[0]}”`);
    await p.waitForTimeout(600); await p.screenshot({ path: path.join(OUT, 'aero-question-after.png') });
    // the keyboard answers too
    await p.click('[data-act=nextq]'); await settle(); await p.keyboard.press('a');
    ok((await p.evaluate(() => __aero.ui.state().checked)) === true, 'a question can be answered from the keyboard with the letter of a choice');
    errsAll.push(...errs); await b.close();
  }
  if (['all', 'rest', 'phone'].includes(PART)) {
    // the same question on a narrow screen
    const { b, p, errs } = await open({ url: 'aero/', w: 390, h: 844, touch: true });
    await p.waitForFunction(() => window.__aero && __aero.ui, null, { timeout: 300000 });
    await p.evaluate(() => __aero.ui.startTest(['sa-1', 'fb-1']));
    await p.waitForFunction(() => !__aero.A.moving && !document.querySelector('#panel').classList.contains('arriving'), null, { timeout: 120000, polling: 100 }); await p.waitForTimeout(1500);
    const m0 = await p.evaluate(() => ({ pan: document.querySelector('#panel').getBoundingClientRect().toJSON(), free: { ...__aero.free }, rs: __aero.paneRects(), H: innerHeight, fits: [...document.querySelectorAll('#panel [data-choice]')].every((b) => b.getBoundingClientRect().bottom <= innerHeight) }));
    ok(m0.pan.top >= m0.H * 0.45 && m0.free.h >= 280 && m0.free.y + m0.free.h <= m0.pan.top, `narrow screen: the question is a bottom panel (${Math.round(m0.pan.height)} px) and the picture keeps ${Math.round(m0.free.w)}×${Math.round(m0.free.h)} px above it`);
    ok(m0.rs[1].y > m0.rs[0].y + 50 && m0.fits, 'narrow screen: the two airplanes are stacked one above the other, and every choice is on screen without scrolling');
    await p.screenshot({ path: path.join(OUT, 'aero-phone-question.png') });
    await p.locator('#panel [data-choice]').first().tap(); await p.waitForSelector('#panel .verdict');
    const m1 = await p.evaluate(() => { const pr = document.querySelector('#panel').getBoundingClientRect(), v = document.querySelector('#panel .verdict').getBoundingClientRect(), c = document.querySelector('[data-act=nextq]').getBoundingClientRect(); return { h: pr.height, vIn: v.top >= pr.top && v.bottom <= pr.bottom, cIn: c.bottom <= innerHeight + 1, free: { ...__aero.free } }; });
    ok(m1.h <= m0.H * .7 && m1.vIn && m1.cIn && JSON.stringify(m1.free) === JSON.stringify(m0.free), 'narrow screen: after answering, the verdict and Next question are in view, the panel leaves airplane A free, and the picture does not shift');
    await p.waitForTimeout(800); await p.screenshot({ path: path.join(OUT, 'aero-phone-question-after.png') });
    errsAll.push(...errs); await b.close();
  }

  // ---------- 4. phone and reduced motion ----------
  if (['all', 'rest', 'phone'].includes(PART)) {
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
