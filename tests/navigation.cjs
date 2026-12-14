// Section 9, Charts and navigation (navigation/), Stage 1: the chart and the 3D land side by side, joined, the plotter,
// and Study Part 1. CHROME=/usr/bin/google-chrome node tests/navigation.cjs   (no server: request routing)
// Checks: the page and its 3D view load without errors; a symbol picked on the chart lights the same thing in 3D, and
// a click in 3D lights the symbol on the chart; the chart by keyboard; the plotter by mouse (drag, turn by a handle),
// by keys (arrows move, Shift + arrows turn 1°) and by its nudge buttons; every plotter mistake gets its message
// (reciprocal, statute miles, far meridian, edge off the line, magnetic); Part 1 from start to finish, saved; a reload
// carries on where the student stopped; reduced motion; a phone (sheet, swap, plotter, no sideways scroll); no WebGL.
const { open, report } = require('./guided-lib.cjs');
const res = [], errs = [];
const ok = (c, m) => res.push((c ? 'ok   ' : 'FAIL ') + m);
const ready = (p) => p.waitForFunction(() => window.__nav && __nav.ready, null, { timeout: 240000 });
const settled = (p) => p.waitForFunction(() => !__nav.S || !__nav.S.state().busy, null, { timeout: 120000 }).catch(() => {});
const st = (p) => p.evaluate(() => __nav.study.state());
const saved = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('aviation-academy-navigation-v1') || 'null'));
const go = (p, i) => p.evaluate((i) => __nav.study.go(i), i);
const stepOf = (p, kind, extra = '') => p.evaluate(([k, x]) => __nav.PARTS[0].steps.findIndex((s) => s.kind === k && (!x || s.mode === x || s.name === x)), [kind, extra]);
const near = (a, b, e = 0.02) => Math.abs(a - b) <= e;
const angd = (a, b) => { const d = Math.abs((((a - b) % 360) + 360) % 360); return Math.min(d, 360 - d); };
// write an answer in the measure step and press Check
const answer = async (p, tc, nm) => { await p.fill('#m-tc', String(tc)); await p.fill('#m-nm', String(nm)); await p.click('[data-act=check]'); await p.waitForTimeout(150); return st(p); };

(async () => {
  { // ------------------------------------------------------------ desktop
    const { b, p, errs: e } = await open({ w: 1440, h: 900, url: 'navigation/#study/1' });
    await ready(p);
    ok(!(await p.evaluate(() => __nav.no3d)), '3D view built');
    ok(await p.evaluate(() => document.querySelectorAll('#chart svg.as-chart.nav').length === 1 && document.querySelectorAll('#chart svg [data-feat]').length >= 20), 'chart drawn in navigation mode, with clickable symbols');
    ok(await p.evaluate(() => document.querySelectorAll('#chart svg .lbl.mef, #chart svg [class*=mef]').length > 0 || __nav.MEF.length >= 10), 'maximum elevation figures given to the chart');
    let s = await st(p);
    ok(s.part === '1' && s.kind === 'predict', `Part 1 opens on its first step (${s.kind})`);
    ok(await p.evaluate(() => /FICTIONAL/.test(document.querySelector('#chart').textContent) && /FICTIONAL/.test(document.querySelector('.fict3d').textContent)), 'both views say fictional, not for navigation');

    // chart -> 3D: the radio tower symbol
    await p.evaluate(() => { const g = document.querySelector('#chart svg [data-feat="obst:twr-ridge"]'); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
    await settled(p); await p.waitForTimeout(300);
    s = await p.evaluate(() => ({ sel: __nav.st.sel, w: __nav.W && __nav.W.highlighted, c: __nav.chart.featureId }));
    ok(s.sel === 'obst:twr-ridge' && s.w === 'obst:twr-ridge' && s.c === 'obst:twr-ridge', `chart pick of the tower lights it in 3D (${s.w})`);
    // chart by keyboard: focus a symbol, Enter
    await p.evaluate(() => { const g = document.querySelector('#chart svg [data-feat="pass"][tabindex="0"]') || document.querySelector('#chart svg [data-feat="pass"]'); g.focus(); });
    await p.keyboard.press('Enter'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => __nav.st.sel === 'pass' && __nav.W.highlighted === 'pass'), 'chart symbol by keyboard (Enter) lights Ridge Pass in 3D');
    // 3D -> chart: click on Mirror Lake
    await p.evaluate(() => { const f = __nav.featureOf('lake'); __nav.S.setView({ target: [f.x, f.y, f.elev], az: 180, el: 55, dist: 16 }, { animate: false }); }); await settled(p); await p.waitForTimeout(400);
    ok(await p.evaluate(() => document.querySelectorAll('#chart svg [data-feat="lake"]').length > 0), 'the lake is a symbol on the chart too');
    const lakePos = await p.evaluate(() => { const f = window.__nav.featureOf('lake'), r = document.querySelector('#c').getBoundingClientRect(), q = __nav.S.project(f.x, f.y, f.elev); return { x: r.left + q.x, y: r.top + q.y, v: q.visible }; });
    await p.mouse.click(lakePos.x, lakePos.y); await p.waitForTimeout(500);
    s = await p.evaluate(() => ({ sel: __nav.st.sel, c: __nav.chart.featureId }));
    ok(lakePos.v && s.sel === 'lake' && s.c === 'lake', `3D click on Mirror Lake lights the lake on the chart (${s.sel})`);
    // a drag in 3D is not a pick
    await p.mouse.move(lakePos.x, lakePos.y); await p.mouse.down(); await p.mouse.move(lakePos.x + 140, lakePos.y + 20, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(400);
    ok(await p.evaluate(() => __nav.st.sel === 'lake'), 'a drag in 3D does not change the pick');

    // ---------------------------------------------------------- the plotter
    const gi = await stepOf(p, 'measure', 'guided'); await go(p, gi); await settled(p);
    await p.click('[data-act=plotter]'); await p.waitForTimeout(200);
    let P0 = await p.evaluate(() => __nav.plotter.state);
    ok(P0.open && await p.evaluate(() => document.activeElement === __nav.plotter.el), 'Open the plotter: it shows and takes the keyboard focus');
    await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowUp');
    let P1 = await p.evaluate(() => __nav.plotter.state);
    ok(near(P1.hole[0] - P0.hole[0], 0.1) && near(P1.hole[1] - P0.hole[1], 0.1), `arrow keys move it 0.1 NM (${(P1.hole[0] - P0.hole[0]).toFixed(2)}, ${(P1.hole[1] - P0.hole[1]).toFixed(2)})`);
    await p.keyboard.press('Shift+ArrowRight'); await p.keyboard.press('Shift+ArrowRight'); await p.keyboard.press('Shift+ArrowLeft');
    let P2 = await p.evaluate(() => __nav.plotter.state);
    ok(near(angd(P2.brg, P1.brg), 1, 1e-6), `Shift + arrows turn it 1° (${(P2.brg - P1.brg).toFixed(2)}°)`);
    // nudge buttons (they also work for touch)
    await p.click('.pl-bar [data-n=l]'); await p.click('.pl-bar [data-n=cw]');
    let P3 = await p.evaluate(() => __nav.plotter.state);
    ok(near(P3.hole[0] - P2.hole[0], -0.1) && near(angd(P3.brg, P2.brg), 1, 1e-6), 'nudge buttons move it and turn it');
    // mouse: drag the plastic, then a handle
    // a point on the ruler 2 NM along the edge from the hole, half-way across the ruler
    const hb = await p.evaluate(() => { const s = __nav.plotter.state, [x, y] = s.hole, b = s.brg * Math.PI / 180, r = __nav.chart.el.getBoundingClientRect(); const px = __nav.chart.toPx(x + 3 * Math.sin(b) + 1.6 * Math.cos(b), y + 3 * Math.cos(b) - 1.6 * Math.sin(b)); return { x: r.left + px[0], y: r.top + px[1] }; });
    await p.mouse.move(hb.x, hb.y); await p.mouse.down(); await p.mouse.move(hb.x + 60, hb.y + 25, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(150);
    let P4 = await p.evaluate(() => __nav.plotter.state);
    ok(Math.hypot(P4.hole[0] - P3.hole[0], P4.hole[1] - P3.hole[1]) > 0.5 && near(angd(P4.brg, P3.brg), 0, 1e-6), `dragging the plastic moves it (${Math.hypot(P4.hole[0] - P3.hole[0], P4.hole[1] - P3.hole[1]).toFixed(2)} NM) without turning it`);
    const hd = await p.evaluate(() => { const h = [...__nav.plotter.el.querySelectorAll('.handle')].map((e) => e.getBoundingClientRect()).map((r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 })); const c = document.querySelector('#chart').getBoundingClientRect(); return h.find((q) => q.x > c.left + 10 && q.x < c.right - 10 && q.y > c.top + 10 && q.y < c.bottom - 10) || null; });
    if (hd) { await p.mouse.move(hd.x, hd.y); await p.mouse.down(); await p.mouse.move(hd.x + 10, hd.y - 60, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(150); }
    let P5 = await p.evaluate(() => __nav.plotter.state);
    ok(!!hd && angd(P5.brg, P4.brg) > 3 && Math.hypot(P5.hole[0] - P4.hole[0], P5.hole[1] - P4.hole[1]) < 1e-6, `dragging a handle turns it about the hole (${angd(P5.brg, P4.brg).toFixed(1)}°)`);

    // every mistake gets its message: put the plotter where a student would, then write an answer
    const L = await p.evaluate(() => __nav.LEGS.practice);
    const lay = (where) => p.evaluate((w) => { const L = __nav.LEGS.practice, to = __nav.study.plotterOn(L, 'cross'); if (w === 'far') { const c = L.cross.find((q) => q.t < 0); to.hole = c.at.slice(); } if (w === 'edge') to.brg += 5; __nav.plotter.set(to); return __nav.plotter.assess(L.a, L.b); }, where);
    let A = await lay('cross');
    ok(A.onMeridian && A.edgeOn && angd(A.inner, L.tc) < 0.6 && angd(A.outer, L.recip) < 0.6, `laid on 103°W, edge on the line: inner row ${A.inner.toFixed(1)} = the course, outer ${A.outer.toFixed(1)} = the reciprocal`);
    s = await answer(p, Math.round(L.recip), L.nm.toFixed(1));
    ok(s.notes && s.notes[0] === 'reciprocal' && /reciprocal/.test(await p.textContent('.notes')), `reciprocal named (${s.notes})`);
    s = await answer(p, Math.round(L.tc), L.sm.toFixed(1));
    ok(s.notes && s.notes.includes('sm') && /statute/.test(await p.textContent('.notes')), `statute miles named (${s.notes})`);
    s = await answer(p, Math.round(L.mc), L.nm.toFixed(1));
    ok(s.notes && s.notes.includes('magnetic'), `magnetic course named (${s.notes})`);
    A = await lay('far');
    s = await answer(p, Math.round(L.tc) + 4, L.nm.toFixed(1));
    ok(A.onMeridian && s.notes && s.notes.includes('far'), `meridian far from the middle named (${s.notes}; hole ${Math.round(A.along * 100)}% along)`);
    A = await lay('edge');
    s = await answer(p, Math.round(L.tc) + 5, L.nm.toFixed(1));
    ok(!A.edgeOn && s.notes && s.notes.includes('edge'), `edge off the course line named (${s.notes}; ${A.angleOff.toFixed(1)}° off)`);
    ok(await p.locator('[data-act=showme]').count() === 1, 'after wrong tries, "Show me" is offered');
    await p.click('[data-act=clue]'); await p.click('[data-act=clue]');
    ok((await st(p)).clues === 2 && await p.locator('.clue').count() === 2, 'two clues, one at a time');
    s = await answer(p, Math.round(L.tc), L.nm.toFixed(0));
    ok(s.saved.guided && s.saved.guided.right && await p.locator('.qresult.is-right').count() === 1, `right answer ${Math.round(L.tc)}°T, ${L.nm.toFixed(0)} NM accepted and saved`);
    await b.close(); errs.push(...e);
  }

  { // ------------------------------------------------------------ Part 1 start to finish, then a reload
    const { b, p, errs: e } = await open({ w: 1366, h: 768, url: 'navigation/#study/1' });
    await ready(p);
    const steps = await p.evaluate(() => __nav.PARTS[0].steps.map((s) => ({ kind: s.kind, mode: s.mode, name: s.name, need: s.task && s.task.need })));
    for (let i = 0; i < steps.length; i++) {
      const s = steps[i]; await go(p, i); await p.waitForTimeout(120);
      if (s.kind === 'predict') { await p.check('[data-pick=lake]'); await p.check('[data-pick=hwy]'); await p.click('[data-act=reveal]'); ok(await p.locator('.pick4 label.ok').count() === 4, 'predict: lake and highway ticked, all four marked right after the fly-out'); }
      if (s.need) { for (const id of ['road:26', 'pass', 'lm:elevator']) await p.evaluate((id) => __nav.pick(id, 'chart'), id); const f = (await st(p)).found; ok(f.length === 3, `find three symbols: ${f.join(', ')}`); }
      if (s.kind === 'worked') { for (let k = 0; k < 7; k++) { await p.click('[data-act=more]'); await p.waitForTimeout(60); } ok((await st(p)).saved.worked && await p.locator('.answerbox').count() === 1, 'worked example: every step, then the answer'); }
      if (s.kind === 'measure' && s.mode === 'own') {
        const l1 = (await st(p)).leg; let r = await answer(p, Math.round(l1.tc), l1.nm.toFixed(1));
        ok(r.saved.own && r.saved.own.right, `own leg ${l1.name}: ${Math.round(l1.tc)}°T ${l1.nm.toFixed(1)} NM right`);
        await p.click('[data-act=another]'); const l2 = (await st(p)).leg;
        ok(l2.name !== l1.name || l2.tc !== l1.tc, `"Another one" draws a new leg (${l2.name})`);
        ok(await p.inputValue('#m-tc') === '' && await p.locator('.qresult.is-right').count() === 0, 'the new leg starts blank');
        r = await answer(p, Math.round(l2.tc), l2.nm.toFixed(1)); ok(r.saved.own.right && r.saved.ownLeg.n >= 2, 'and it can be answered too');
      }
      if (s.kind === 'measure' && s.mode === 'guided') { const l = (await st(p)).leg; await answer(p, Math.round(l.tc), l.nm.toFixed(1)); }
      if (s.kind === 'rank') {
        const want = ['pass', 'elevator', 'tower', 'farm'];
        for (let k = 0; k < want.length; k++) { let o = (await st(p)).order; while (o.indexOf(want[k]) > k) { await p.click(`[data-up="${o.indexOf(want[k])}"]`); o = (await st(p)).order; } }
        await p.click('[data-see=elevator]'); await settled(p);
        ok(await p.evaluate(() => __nav.chart.featureId === 'lm:elevator' && __nav.W.highlighted === 'lm:elevator'), '"See it" shows the grain elevator from the course in 3D and on the chart');
        await p.click('[data-act=rankcheck]'); const r = (await st(p)).saved.rank;
        ok(r.checked && r.right && await p.locator('.rank li.ok').count() === 4, `checkpoints ranked ${r.order.join(' > ')}: right`);
      }
      if (s.kind === 'real') { const k = await p.evaluate(() => document.querySelector('.choices-q button[data-choice="0"]').dataset.k); await p.click(`.choices-q button[data-k="${k}"]`); await p.click('[data-act=realcheck]');
        ok((await st(p)).saved.real.right && /faa\.gov/.test(await p.getAttribute('.figure a', 'href')), 'real chart question answered, with the FAA figure linked'); }
      if (s.kind === 'checkride') { await p.fill('#oral', 'I measured at the middle meridian.'); await p.click('[data-act=model]'); ok(await p.locator('.model li').count() >= 4, 'checkride corner: a model answer after the student\'s own'); }
      if (s.kind === 'look' || s.kind === 'worked') ok(await p.locator('.src a[href^="https://www.faa.gov"], .src a[href^="https://aeronav.faa.gov"]').count() > 0, `${s.name}: FAA source linked`);
    }
    const end = await st(p);
    ok(end.kind === 'end' && /You finished Part 1/.test(await p.textContent('#panel h2')), `the end step says Part 1 is finished ("${await p.textContent('#panel h2')}")`);
    const sv = await saved(p);
    ok(sv && sv.v === 1 && sv.study['1'] && sv.study['1'].worked && sv.study['1'].guided.right && sv.study['1'].own.right && sv.study['1'].rank.right && sv.study['1'].real && sv.study['1'].oral.shown, 'progress saved under aviation-academy-navigation-v1');
    ok('test' in sv && 'testBest' in sv && 'navlog' in sv && 'practice' in sv, 'the saved record has the shape the brief gives (study, test, testBest, navlog, practice)');
    // home lists the part as done; a reload in the middle carries on
    await p.evaluate(() => { location.hash = 'study'; }); await p.waitForTimeout(300);
    ok(/Go over it again/.test(await p.textContent('.part:first-child .btn')) && await p.locator('.part.soon').count() === 5, 'Study home: Part 1 done, Parts 2 to 6 marked as coming');
    await p.evaluate(() => { __nav.store.data.study['1'] = { step: 5, looks: false, secs: 300 }; __nav.store.save(); });   // through the page's own store, which also saves when the page closes
    await p.reload(); await ready(p);
    ok(/Continue/.test(await p.textContent('.part:first-child .btn')) && /step 6/.test(await p.textContent('.part:first-child')), 'after a reload, the home offers to continue at step 6');
    await p.click('.part:first-child .btn'); await p.waitForTimeout(300);
    ok((await st(p)).step === 5, 'Continue opens step 6');
    await b.close(); errs.push(...e);
  }

  { // ------------------------------------------------------------ reduced motion
    const { b, p, errs: e } = await open({ w: 1280, h: 800, url: 'navigation/#study/1', reduced: true });
    await ready(p);
    const wi = await p.evaluate(() => __nav.PARTS[0].steps.findIndex((s) => s.kind === 'worked')); await go(p, wi);
    for (let k = 0; k < 3; k++) await p.click('[data-act=more]');
    const s = await p.evaluate(() => { const L = __nav.LEGS.worked, to = __nav.study.plotterOn(L, 'cross'), P = __nav.plotter.state; return { d: Math.hypot(P.hole[0] - to.hole[0], P.hole[1] - to.hole[1]), b: Math.abs(P.brg - to.brg) }; });
    ok(s.d < 1e-6 && s.b < 1e-6, 'reduced motion: the plotter jumps to its place, no animation');
    await b.close(); errs.push(...e);
  }

  { // ------------------------------------------------------------ phone
    const { b, p, errs: e } = await open({ w: 390, h: 844, url: 'navigation/#study/1', touch: true });
    await ready(p);
    ok(await p.evaluate(() => document.body.classList.contains('sheet-open')), 'phone: the lesson sheet starts open');
    await p.tap('#sheetbar .toggle'); await p.waitForTimeout(350);
    ok(await p.evaluate(() => !document.body.classList.contains('sheet-open') && document.querySelector('#sheetbar .toggle').getAttribute('aria-expanded') === 'false'), 'tapping the bar lowers the sheet');
    await p.tap('#world [data-swap]'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => document.body.classList.contains('swapped') && document.querySelector('#chartpane').getBoundingClientRect().top < document.querySelector('#world').getBoundingClientRect().top), 'Swap makes the chart the big view');
    await p.tap('#chartpane [data-swap]'); await p.waitForTimeout(300);
    await p.tap('#sheetbar .toggle'); await p.waitForTimeout(350);
    const gi = await stepOf(p, 'measure', 'guided'); await go(p, gi); await p.waitForTimeout(300);
    await p.tap('[data-act=plotter]'); await p.waitForTimeout(400);
    ok(await p.evaluate(() => __nav.plotter.state.open && document.body.classList.contains('swapped') && !document.body.classList.contains('sheet-open')), 'Open the plotter on a phone: the chart becomes the big view and the sheet lowers');
    const P0 = await p.evaluate(() => __nav.plotter.state);
    await p.tap('.pl-bar [data-n=r]'); await p.tap('.pl-bar [data-n=ccw]');
    const P1 = await p.evaluate(() => __nav.plotter.state);
    ok(near(P1.hole[0] - P0.hole[0], 0.1) && near(angd(P1.brg, P0.brg), 1, 1e-6), 'nudge buttons by touch move and turn it');
    ok(await p.evaluate(() => { const r = document.querySelector('.pl-bar').getBoundingClientRect(); return r.right <= innerWidth + 1 && r.left >= -1 && r.height < 70; }), 'the nudge bar fits on one row');
    ok(await p.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
    await b.close(); errs.push(...e);
  }

  { // ------------------------------------------------------------ no WebGL
    const { b, p, errs: e } = await open({ w: 1280, h: 800, url: 'navigation/' });
    await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
    await p.goto('http://site.test/navigation/#study/1'); await p.reload(); await ready(p);
    ok(await p.evaluate(() => document.body.classList.contains('no3d') && getComputedStyle(document.querySelector('#nodata')).display !== 'none'), 'no WebGL: the page says so and keeps the chart and the lesson');
    const gi = await stepOf(p, 'measure', 'guided'); await go(p, gi); await p.waitForTimeout(200);
    await p.click('[data-act=plotter]');
    const L = await p.evaluate(() => __nav.LEGS.practice); const s = await answer(p, Math.round(L.tc), L.nm.toFixed(1));
    ok(s.saved.guided && s.saved.guided.right, 'no WebGL: the plotter and the measure step still work');
    await p.evaluate(() => { location.hash = 'explore'; }); await p.waitForTimeout(300);
    await p.evaluate(() => __nav.pick('lm:elevator', 'chart'));
    ok(/Grain elevator/.test(await p.textContent('#panel h2')), 'no WebGL: Explore card for a picked symbol');
    await b.close(); errs.push(...e.filter((x) => !/WebGL|webgl/.test(x)));
  }
  process.exit(report(res, errs) || errs.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
