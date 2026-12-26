// Section 9, Charts and navigation (navigation/). Stage 1: the chart and the 3D land side by side, joined, the plotter,
// and Study Part 1. Stage 2: Parts 2 and 3 (wind and heading; time, speed and fuel), the heading ladder, the E6B (both
// sides, both ways), See the wind, the cockpit compass, the nav log (filled, ETA, print), the word list. CHROME=/usr/bin/google-chrome node tests/navigation.cjs   (no server: request routing)
// Checks: the page and its 3D view load without errors; a symbol picked on the chart lights the same thing in 3D, and
// a click in 3D lights the symbol on the chart; the chart by keyboard; the plotter by mouse (drag, turn by a handle),
// by keys (arrows move, Shift + arrows turn 1°) and by its nudge buttons; every plotter mistake gets its message
// (reciprocal, statute miles, far meridian, edge off the line, magnetic); Part 1 from start to finish, saved; a reload
// carries on where the student stopped; reduced motion; a phone (sheet, swap, plotter, no sideways scroll); no WebGL.
// Stage 3: Part 4's flight (calls, the two questions and their named mistakes, the nav log's actual times), "Where am
// I?" by a tap on the chart and on a haze day, the VOR (predict, Fly the Needle, which airplane, Morse, GPS), Part 6's
// diversion (named mistakes, one of your own) and the VOR fix, a reload, and reduced motion (the flight jumps, the track).
// Stage 4: the Test of 40 (every question answered, marked, its evidence, sources and Study-step link; keys; results by
// part and by skill; the best score; a reload in the middle), the Review (the misses come back, two right answers on two
// visits clear one), Explore (a route by taps and presets, the wind, the numbers, Fly it in 3D, the endless "Where am I?"
// on a clear day, in haze and with the VOR, the VOR playground), the course page's Section 9, reduced motion, the dark
// theme, a phone at 375 px with no sideways scroll, and the still picture when there is no WebGL.
// ONLY=desktop,part1,stage2,e6b,stage3,rm3,rm,phone,stage4,stage4rm,stage4phone,direct,nogl runs just those blocks.
const { open, report } = require('./guided-lib.cjs');
const res = [], errs = [];
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null, want = (k) => !ONLY || ONLY.includes(k);
const ok = (c, m, d) => res.push((c ? 'ok   ' : 'FAIL ') + m + (!c && d ? `  (${d})` : ''));
const ready = (p) => p.waitForFunction(() => window.__nav && __nav.ready, null, { timeout: 240000 });
const settled = (p) => p.waitForFunction(() => !__nav.S || !__nav.S.state().busy, null, { timeout: 120000 }).catch(() => {});
const st = (p) => p.evaluate(() => __nav.study.state());
const saved = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('aviation-academy-navigation-v1') || 'null'));
const go = (p, i) => p.evaluate((i) => __nav.study.go(i), i);
const stepOf = (p, kind, extra = '') => p.evaluate(([k, x]) => __nav.PARTS[0].steps.findIndex((s) => s.kind === k && (!x || s.mode === x || s.name === x)), [kind, extra]);
const near = (a, b, e = 0.02) => Math.abs(a - b) <= e;
const __nav_sel_ok = (sel) => sel == null;            // a tap that adds a route point must not also open the symbol's card
const angd = (a, b) => { const d = Math.abs((((a - b) % 360) + 360) % 360); return Math.min(d, 360 - d); };
// write an answer in the measure step and press Check
const answer = async (p, tc, nm) => { await p.fill('#m-tc', String(tc)); await p.fill('#m-nm', String(nm)); await p.click('[data-act=check]'); await p.waitForTimeout(150); return st(p); };

(async () => {
  if (want('desktop')) { // ------------------------------------------------------------ desktop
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
    ok(s.notes && s.notes[0] === 'reciprocal' && /reciprocal/.test(await p.textContent('.qc-res')), `reciprocal named (${s.notes})`);
    s = await answer(p, Math.round(L.tc), L.sm.toFixed(1));
    ok(s.notes && s.notes.includes('sm') && /statute/.test(await p.textContent('.qc-res')), `statute miles named (${s.notes})`);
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
    ok((await st(p)).clues === 2 && await p.locator('.qc-clue p').count() === 2, 'two clues, one at a time');
    s = await answer(p, Math.round(L.tc), L.nm.toFixed(0));
    ok(s.saved.guided && s.saved.guided.right && await p.locator('.qc-res.ok').count() === 1, `right answer ${Math.round(L.tc)}°T, ${L.nm.toFixed(0)} NM accepted and saved`);
    await b.close(); errs.push(...e);
  }

  if (want('part1')) { // ------------------------------------------------------------ Part 1 start to finish, then a reload
    const { b, p, errs: e } = await open({ w: 1366, h: 768, url: 'navigation/#study/1' });
    await ready(p);
    const steps = await p.evaluate(() => __nav.PARTS[0].steps.map((s) => ({ kind: s.kind, mode: s.mode, name: s.name, need: s.task && s.task.need })));
    for (let i = 0; i < steps.length; i++) {
      const s = steps[i]; await go(p, i); await p.waitForTimeout(120);
      if (s.kind === 'predict') { await p.click('[data-pick=lake]'); await p.click('[data-pick=hwy]'); await p.click('[data-act=reveal]'); ok(await p.locator('#panel .qc-a .right').count() === 2 && await p.locator('#panel .qc-a .wrong').count() === 0 && await p.locator('#panel .qc-res.ok').count() === 1, 'predict: lake and highway picked, both right after the fly-out'); }
      if (s.need) { for (const id of ['road:26', 'pass', 'lm:elevator']) await p.evaluate((id) => __nav.pick(id, 'chart'), id); const f = (await st(p)).found; ok(f.length === 3, `find three symbols: ${f.join(', ')}`); }
      if (s.kind === 'worked') { for (let k = 0; k < 7; k++) { await p.click('[data-act=more]'); await p.waitForTimeout(60); } ok((await st(p)).saved.worked && await p.locator('.answerbox').count() === 1, 'worked example: every step, then the answer'); }
      if (s.kind === 'measure' && s.mode === 'own') {
        const l1 = (await st(p)).leg; let r = await answer(p, Math.round(l1.tc), l1.nm.toFixed(1));
        ok(r.saved.own && r.saved.own.right, `own leg ${l1.name}: ${Math.round(l1.tc)}°T ${l1.nm.toFixed(1)} NM right`);
        await p.click('[data-act=another]'); const l2 = (await st(p)).leg;
        ok(l2.name !== l1.name || l2.tc !== l1.tc, `"Another one" draws a new leg (${l2.name})`);
        ok(await p.inputValue('#m-tc') === '' && await p.locator('.qc-res.ok').count() === 0, 'the new leg starts blank');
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
      if (s.kind === 'real') { await p.click('#panel [data-choice="0"]');
        ok((await st(p)).saved.real.right && /faa\.gov/.test(await p.getAttribute('#panel .qc-src a[href*="faa.gov"]', 'href')), 'real chart question answered, with the FAA figure linked'); }
      if (s.kind === 'checkride') { await p.fill('#oral', 'I measured at the middle meridian.'); await p.click('[data-act=model]'); ok(await p.locator('.model li').count() >= 4, 'checkride corner: a model answer after the student\'s own'); }
      if (s.kind === 'look' || s.kind === 'worked') ok(await p.locator('#panel :is(.src, .qc-src) a:is([href^="https://www.faa.gov"], [href^="https://aeronav.faa.gov"])').count() > 0, `${s.name}: FAA source linked`);
    }
    const end = await st(p);
    ok(end.kind === 'end' && /You finished Part 1/.test(await p.textContent('#panel h2')), `the end step says Part 1 is finished ("${await p.textContent('#panel h2')}")`);
    const sv = await saved(p);
    ok(sv && sv.v === 1 && sv.study['1'] && sv.study['1'].worked && sv.study['1'].guided.right && sv.study['1'].own.right && sv.study['1'].rank.right && sv.study['1'].real && sv.study['1'].oral.shown, 'progress saved under aviation-academy-navigation-v1');
    ok('test' in sv && 'testBest' in sv && 'navlog' in sv && 'practice' in sv, 'the saved record has the shape the brief gives (study, test, testBest, navlog, practice)');
    // home lists the part as done; a reload in the middle carries on
    await p.evaluate(() => { location.hash = 'study'; }); await p.waitForTimeout(300);
    ok(/Go over it again/.test(await p.textContent('.part:first-child .btn')) && await p.locator('.part.soon').count() === 0 && await p.locator('.part').count() === 6, 'Study home: Part 1 done, Parts 2 to 6 open (none marked as coming since Stage 3)');
    await p.evaluate(() => { __nav.store.data.study['1'] = { step: 5, looks: false, secs: 300 }; __nav.store.save(); });   // through the page's own store, which also saves when the page closes
    await p.reload(); await ready(p);
    ok(/Continue/.test(await p.textContent('.part:first-child .btn')) && /step 6/.test(await p.textContent('.part:first-child')), 'after a reload, the home offers to continue at step 6');
    await p.click('.part:first-child .btn'); await p.waitForTimeout(300);
    ok((await st(p)).step === 5, 'Continue opens step 6');
    await b.close(); errs.push(...e);
  }


  if (want('stage2')) { // ------------------------------------------------------------ Stage 2: Parts 2 and 3 start to finish, the ladder, the nav log
    const { b, p, errs: e } = await open({ w: 1440, h: 900, url: 'navigation/#study/2' });
    await ready(p);
    const fillCalc = async (ans, kind) => {
      for (const [k, v] of Object.entries(ans)) {
        if (k === 'wca') { await p.fill('#c-wca', String(Math.abs(v))); if (v) await p.click(`[data-side="${v < 0 ? 'L' : 'R'}"]`); }
        else await p.fill(`#c-${k}`, String(kind === 'ladder' ? v : Math.round(v * 100) / 100));
      }
      await p.click('[data-act=calccheck]'); await p.waitForTimeout(200); return st(p);
    };
    for (const pid of ['2', '3']) {
      if (pid === '3') { await p.evaluate(() => { location.hash = 'study/3'; }); await p.waitForTimeout(500); }
      const steps = await p.evaluate((pid) => __nav.PARTS.find((P) => P.id === pid).steps.map((s) => ({ kind: s.kind, mode: s.mode, name: s.name, choose: !!s.choose, right: s.options ? s.options.find((o) => o.right)?.id : null,
        quiz: s.quiz ? s.quiz.map((q) => [q.id, q.answer]) : null, e6b: !!s.e6b, widget: s.widget || null, cockpit: !!(s.tool && s.tool.compass), need: s.need || null })), pid);
      for (let i = 0; i < steps.length; i++) {
        const s = steps[i]; await go(p, i); await p.waitForTimeout(150);
        if (s.kind === 'predict') {
          await p.click(`[data-pick1="${s.right}"]`); await p.waitForTimeout(300);
          const r = await st(p); ok(r.saved.predict && r.saved.predict.shown && r.saved.predict.pick === s.right, `Part ${pid} predict: picked, revealed and saved`);
          const w = await p.evaluate(() => __nav.wind.state());
          ok(w.flight && w.see && w.streaks, `Part ${pid} predict: the airplane flies with the wind drawn (track ${w.flight && w.flight.track.toFixed(1)}°T)`);
          if (pid === '3') { await p.waitForTimeout(2500); ok(/min flown/.test(await p.textContent('#wclock')) && await p.isVisible('#wclock'), 'Part 3 predict: the flight clock runs'); }
        }
        if (s.quiz) {
          for (const [id, a] of s.quiz) await p.click(`[data-quiz="${id}"][data-qk="${a}"]`);
          const q = (await st(p)).saved.quiz || {}; ok(s.quiz.every(([id, a]) => q[id] === a), `Part ${pid} ${s.name}: ${s.quiz.length} quick question(s) answered and saved`);
        }
        if (s.kind === 'look' && await p.locator('[data-act=e6bstep]').count()) {
          await p.click('[data-act=e6bstep]'); await p.waitForTimeout(150);
          ok(await p.evaluate(() => __nav.e6b.state().open), `Part ${pid} ${s.name}: "On the E6B" opens it`);
        }
        if (s.kind === 'look' && s.name === 'Wind triangle') {
          const a = await p.evaluate(() => __nav.wind.state().flight.hdg);
          await p.evaluate(() => { const r = document.querySelector('[data-tri=spd]'); r.value = '45'; r.dispatchEvent(new Event('input', { bubbles: true })); });
          await p.waitForTimeout(200); const b2 = await p.evaluate(() => __nav.wind.state().flight.hdg);
          ok(Math.abs(b2 - a) > 2, `wind triangle: a stronger wind turns the 3D Cessna further into it (${a.toFixed(1)} -> ${b2.toFixed(1)}°T)`);
        }
        if (s.kind === 'look' && /Compass/.test(s.name)) {
          if (!(await p.evaluate(() => __nav.tools.compassOpen()))) await p.click('[data-act=cockpit]').catch(() => {});
          await p.waitForTimeout(3000);
          const c = await p.evaluate(() => __nav.compass && __nav.compass.state());
          ok(c && c.ok3d !== undefined, `compass errors: the cockpit compass is open (3D ${c && c.ok3d})`);
          if (c) {
            await p.click('[data-cp-set="0"]'); await p.waitForTimeout(300); await p.click('[data-cp="right"]'); await p.waitForTimeout(2200);
            const c2 = await p.evaluate(() => __nav.compass.state());
            ok(c2.bank > 5 && (c2.card > 300 || c2.card < c2.hdg - 3), `turning right from north, the compass lags (heading ${c2.hdg.toFixed(0)}°M, card ${c2.card.toFixed(0)}°)`);
          }
        }
        if (s.kind === 'worked') {
          for (let k = 0; k < 12 && await p.locator('[data-act=more]').count(); k++) { await p.click('[data-act=more]'); await p.waitForTimeout(80); }
          ok((await st(p)).saved.worked, `Part ${pid} worked example: every step, then the answer`);
          if (pid === '2') { const L = await p.evaluate(() => __nav.ladder.state); const T = await p.evaluate(() => __nav.TRIP.lad);
            ok(L && L.known && L.known.length === 7 && L.v.ch === T.ch && L.v.th === T.th, `the heading ladder fills rung by rung to ${T.ch}°C`); }
        }
        if (s.kind === 'calc' && s.mode === 'guided') {
          let r = await st(p); const A = r.calc.answer;
          if (r.calc.kind === 'ladder') {
            r = await fillCalc({ wca: A.wca, th: A.th, mh: (A.th - (A.mh - A.th) + 360) % 360 || 360, ch: A.ch }, 'ladder');
            ok(r.notes && r.notes.includes('var-way'), `Part 2 guided: variation the wrong way is named (${r.notes})`);
          } else {
            const G = await p.evaluate(() => [__nav.TRIP.gs, __nav.TRIP.tas]); r = await fillCalc({ cmin: A.cmin * G[0] / G[1], cgal: '', tmin: '', tgal: '' }, 'trip').catch(() => st(p));
            ok(r.notes && r.notes.includes('tas-gs'), `Part 3 guided: true airspeed for groundspeed is named (${r.notes})`);
          }
          r = await fillCalc(A, r.calc.kind);
          ok(r.saved.guided && r.saved.guided.right, `Part ${pid} guided: the right answer is accepted`);
        }
        if (s.kind === 'calc' && s.mode === 'own') {
          let n = 0;
          for (let k = 0; k < (s.need || 2); k++) {
            if (k) { await p.click('[data-act=another]'); await p.waitForTimeout(150); }
            const r0 = await st(p); const r = await fillCalc(r0.calc.answer, r0.calc.kind); if (r.saved.own && r.saved.own.right) n = r.saved.own.n;
          }
          ok(n >= (s.need || 2), `Part ${pid} on your own: ${n} problems right, new numbers each time`);
        }
        if (s.kind === 'real') { await p.click('#panel [data-choice="0"]');
          ok((await st(p)).saved.real.right && /faa\.gov/.test(await p.getAttribute('#panel .qc-src a[href*="faa.gov"]', 'href')), `Part ${pid} real chart question answered, the FAA figure linked`); }
        if (s.kind === 'checkride') { await p.fill('#oral', 'Wind first, then variation, then deviation.'); await p.click('[data-act=model]'); ok(await p.locator('.model li').count() >= 3, `Part ${pid} checkride corner: a model answer`); }
        if (s.kind !== 'end') ok(await p.locator('#panel :is(.src, .qc-src) a[href^="https://www.faa.gov"]').count() > 0, `Part ${pid} ${s.name}: FAA source linked`);
      }
      ok(new RegExp(`You finished Part ${pid}`).test(await p.textContent('#panel h2')), `the end step says Part ${pid} is finished`);
    }
    // the nav log: filled by Parts 2 and 3, departure time -> ETA, print
    const T = await p.evaluate(() => __nav.TRIP);
    await p.click('#navlog-btn'); await p.waitForTimeout(300);
    ok(await p.isVisible('#navlog .nl-card'), 'the nav log opens');
    let n = await p.evaluate(() => __nav.navlog.state().data);
    ok(n.filled.p2 && n.filled.p3 && n.ch === T.lad.ch && n.rows.every((r) => r.ete != null) && n.totals && n.totals.ete != null, `the nav log carries the Part 2 headings (${n.ch}°C) and the Part 3 times`);
    await p.fill('#nl-dep', '14:05'); await p.waitForTimeout(200);
    n = await p.evaluate(() => __nav.navlog.state().data);
    const last = n.rows[n.rows.length - 1], want = 14 * 60 + 5 + last.cum;
    ok(last.eta === `${String(Math.floor(want / 60)).padStart(2, '0')}:${String(Math.round(want % 60)).padStart(2, '0')}`, `departure 14:05 gives the ETA at Cedar Flats (${last.eta})`);
    const sv = await saved(p); ok(sv.navlog && sv.navlog.dep === '14:05' && sv.navlog.rows.length === n.rows.length, 'the nav log is saved with the progress');
    await p.emulateMedia({ media: 'print' });
    ok(await p.evaluate(() => getComputedStyle(document.querySelector('#app')).display === 'none' && getComputedStyle(document.querySelector('#navlog')).display === 'block' && getComputedStyle(document.querySelector('.nl-card')).backgroundColor === 'rgb(255, 255, 255)'), 'print: only the nav log, on white');
    await p.emulateMedia({ media: 'screen' });
    await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    ok(await p.evaluate(() => document.querySelector('#navlog').hidden), 'Escape closes the nav log');
    // Study home, the words, and a reload in the middle of Part 2
    await p.evaluate(() => { location.hash = 'study'; }); await p.waitForTimeout(300);
    ok(await p.locator('.part.soon').count() === 0 && await p.locator('.part').count() === 6, 'Study home: all six parts are open');
    await p.evaluate(() => { location.hash = 'words'; }); await p.waitForTimeout(300);
    ok(await p.locator('.gloss > div').count() >= 16 && await p.locator('.gloss a[href^="https://www.faa.gov"]').count() >= 16, 'the word list: every word with its FAA page');
    await p.evaluate(() => { __nav.store.data.study['2'].step = 7; __nav.store.save(); });
    await p.reload(); await ready(p); await p.evaluate(() => { location.hash = 'study'; }); await p.waitForTimeout(300);
    await p.click('.part:nth-child(2) .btn'); await p.waitForTimeout(300);
    const r = await st(p); ok(r.part === '2' && r.step === 7, `after a reload, Part 2 carries on at step 8 (${r.part}:${r.step + 1})`);
    await b.close(); errs.push(...e);
  }

  if (want('e6b')) { // ------------------------------------------------------------ Stage 2: the E6B, both sides, both ways
    const { b, p, errs: e } = await open({ w: 1440, h: 900, url: 'navigation/#explore' });
    await ready(p);
    await p.click('#e6b-btn'); await p.waitForTimeout(200);
    let s = await p.evaluate(() => __nav.e6b.state());
    ok(s.open && s.face === 'calc' && s.mode === 'wheel' && await p.isVisible('#e6b svg'), 'the E6B opens on the computer side, as the wheel');
    const TR = await p.evaluate(() => ({ gs: __nav.TRIP.gs, nm: __nav.TRIP.nm }));
    await p.evaluate((TR) => { __nav.e6b.setDisk(TR.gs); __nav.e6b.setCursorAtOuter(TR.nm); }, TR); s = await p.evaluate(() => __nav.e6b.state());
    ok(near(s.inner, TR.nm / TR.gs * 60, 0.15), `wheel: ▲ under ${TR.gs}, over ${TR.nm} the inner scale reads ${s.inner.toFixed(2)} (${(TR.nm / TR.gs * 60).toFixed(2)} min)`);
    const d0 = s.disk; await p.click('#e6b [data-n="disk:1"]').catch(async () => p.click('#e6b [data-n^="disk:"]')); s = await p.evaluate(() => __nav.e6b.state());
    ok(Math.abs(s.disk - d0) > 0.1, 'the turn buttons turn the disk');
    await p.click('#e6b [data-mode=steps]'); await p.click('#e6b [data-calc=time]').catch(() => {});
    await p.fill('#e6b [data-in=d]', String(TR.nm)); await p.fill('#e6b [data-in=gs]', String(TR.gs)); await p.waitForTimeout(100);
    ok((await p.textContent('#e6b .e-out')).includes((TR.nm / TR.gs * 60).toFixed(1)), `step by step: ${TR.nm} NM at ${TR.gs} kt = ${(await p.textContent('#e6b .e-out')).trim().replace(/\s+/g, ' ').slice(0, 70)}`);
    await p.click('#e6b [data-calc=fuel]').catch(() => {}); await p.waitForTimeout(100);
    ok(/gal/.test(await p.textContent('#e6b .e-out')), 'step by step: the fuel sum shows gallons');
    await p.click('#e6b [data-face=wind]'); await p.waitForTimeout(100);
    ok(/WCA|correction/i.test(await p.textContent('#e6b .e-out')) && new RegExp(`= ${TR.gs} kt`).test(await p.textContent('#e6b .e-out')), `wind side, step by step: ${(await p.textContent('#e6b .e-out')).trim().replace(/\s+/g, ' ').slice(0, 90)}`);
    await p.click('#e6b [data-mode=wheel]'); await p.waitForTimeout(100);
    // the wind side as the wheel: wind 320 at 30 marked, the course under the index, the dot slid onto the 114 arc
    const w = await p.evaluate(() => { const E = __nav.e6b; E.setRing(320); E.setSlide(100); E.markDot(30); E.setRing(276); let lo = 40, hi = 220;
      for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; E.setSlide(m); if (E.state().wind.arc > 114) hi = m; else lo = m; } return E.state().wind; });
    const T = await p.evaluate(() => __nav.TRIP.lad);
    ok(w && near(Math.abs(w.ang), T.exact.wca, 0.6) && w.ang > 0 && near(w.gs, T.exact.gs, 1.2), `wind side, the wheel: ${Math.abs(w.ang).toFixed(1)}° right and ${w.gs.toFixed(1)} kt (the triangle: ${T.exact.wca.toFixed(1)}°, ${T.exact.gs.toFixed(1)} kt)`);
    await p.keyboard.press('Escape'); await p.waitForTimeout(100);
    // See the wind, from the 3D pane's button
    await p.click('#wind-btn'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => __nav.wind.state().see && __nav.wind.state().streaks), 'See the wind: streaks and cloud shadows on');
    await p.click('#wind-btn'); await p.waitForTimeout(150);
    ok(await p.evaluate(() => !__nav.wind.state().see), 'and off again');
    await b.close(); errs.push(...e);
  }

  if (want('stage3')) { // ------------------------------------------------------------ Stage 3: Parts 4 to 6
    const { b, p, errs: e } = await open({ w: 1440, h: 900, url: 'navigation/#study/4' });
    await ready(p);
    const act = (f, a) => p.evaluate(([f, a]) => { const A = __nav.study.act; return A && (typeof A[f] === 'function' ? A[f](...(a || [])) : A[f]); }, [f, a || []]);
    const ast = () => p.evaluate(() => __nav.study.act && __nav.study.act.state());
    const idx = (pid, f) => p.evaluate(([pid, f]) => __nav.PARTS.find((P) => P.id === pid).steps.findIndex(new Function('s', 'return ' + f)), [pid, f]);
    const part = async (pid) => { await p.evaluate((pid) => { location.hash = 'study/' + pid; }, pid); await p.waitForTimeout(500); };
    const fillQ = async (o) => { for (const [k, v] of Object.entries(o)) await p.fill(`#fq-${k}`, String(v)); await p.click('[data-a=check]'); await p.waitForTimeout(200); return ast(); };
    // ---- Part 4: the flight
    await go(p, await idx('4', "s.act === 'flight'")); await p.waitForTimeout(400);
    await p.click('[data-a=takeoff]'); await p.waitForTimeout(600);
    let f = await ast(); ok(f.phase === 'fly1' && f.m > 0 && await p.isVisible('.fhud'), `Part 4 flight: takeoff, the clock runs (${f.m.toFixed(2)} min), the controls show over the 3D view`);
    await p.click('.fhud [data-h=abeam]'); await p.waitForTimeout(150);
    f = await ast(); ok(f.phase === 'fly1' && !(f.calls || []).length && /Not abeam yet/.test(await p.textContent('.fhud')), 'a call far before the pass is refused ("not abeam yet")');
    await act('seek', [f.trueAbeam[0].m - 0.03]); await p.click('.fhud [data-h=abeam]'); await p.waitForTimeout(300);
    f = await ast(); const c0 = f.calls[0];
    ok(f.phase === 'q1' && Math.abs(c0.m - f.trueAbeam[0].m) < 0.1 && c0.off > 1.5 && c0.off < 2.5, `abeam Ridge Pass at ${c0.m.toFixed(2)} min, ${c0.off.toFixed(2)} NM left of the course`);
    const off = Math.round(c0.off * 10) / 10, a = Math.round(60 * off / 13.2);
    f = await fillQ({ off, ang: (60 * off / 27.1).toFixed(1), ih: 297 + 2 * a, nh: 297 + a });
    ok(!f.q1 && f.notes && f.notes.includes('whole-leg'), 'the angle worked over the whole leg is named ("whole-leg")');
    f = await fillQ({ ang: a, ih: 297, nh: 297 + a }); ok(f.notes && f.notes.includes('old-heading') || f.notes.some((k) => /heading|intercept|steep|shallow/.test(k)), `a "get back" heading that is the old heading is named (${f.notes.join(',')})`);
    f = await fillQ({ ih: 297 + 2 * a }); ok(f.q1 && f.q1.right && f.ih === 297 + 2 * a && f.nh === 297 + a, `q1 right: ${a}° off, MH ${297 + 2 * a} to get back, ${297 + a} to hold`);
    await p.click('[data-a=flyon]'); await p.waitForTimeout(400); f = await ast();
    ok(f.phase === 'fly2' && f.trueAbeam[1] && f.back, `the airplane turns and flies back to the line (back on it at ${f.back && f.back.m.toFixed(1)} min)`);
    await act('seek', [f.trueAbeam[1].m - 0.03]); await p.click('.fhud [data-h=abeam]'); await p.waitForTimeout(300);
    f = await ast(); const c1 = f.calls[1], ate = c1.m - c0.m, gs = 11.6 / ate * 60, dep = 14 * 60 + 5, eta = dep + c1.m + 2.3 / gs * 60;
    const clk = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.round(m % 60) % 60).padStart(2, '0')}`;
    ok(f.phase === 'q2' && Math.abs(c1.off) < 1, `abeam the grain elevator at ${c1.m.toFixed(2)} min, ${Math.abs(c1.off).toFixed(2)} NM from the line`);
    f = await fillQ({ ate: ate.toFixed(2), gs: (11.6 / ate).toFixed(2), eta: clk(eta) }); ok(!f.q2 && f.notes.includes('hours'), 'NM per minute for knots is named ("hours")');
    f = await fillQ({ gs: gs.toFixed(1) }); ok(f.q2 && f.q2.right, `q2 right: ${ate.toFixed(2)} min between, ${gs.toFixed(1)} kt, new ETA ${clk(eta)}`);
    await p.click('[data-a=flyon]'); await p.waitForTimeout(300); f = await ast();
    await act('seek', [f.endM - 0.02]); await p.waitForFunction(() => __nav.study.act.state().phase === 'end', null, { timeout: 60000 }).catch(() => {});
    f = await ast(); let sv = await saved(p), fl = sv.study['4'].acts.flight;
    ok(f.phase === 'end' && fl.done && fl.toc > 8 && fl.toc < 10, `over Cedar Flats at ${f.end && f.end.toFixed(1)} min: the flight is saved (top of climb ${fl.toc && fl.toc.toFixed(1)} min)`);
    const nl = sv.navlog; ok(nl && nl.filled.p4 && nl.rows.find((r) => r.id === 'elevator').gsAct && nl.rows.find((r) => r.id === 'apt:KXYW').ata && nl.actual.ete, `the nav log has the actual times: ATA ${nl.rows.map((r) => r.ata).join(' / ')}`);
    // ---- Part 4: "Where am I?", by a tap on the chart, then the haze day
    for (const tick of ['where', 'haze']) {
      await go(p, await idx('4', `s.act === '${tick}'`)); await p.waitForTimeout(800);
      let w = await ast(); ok(w.drop && w.hintList.length >= 2 && await p.evaluate(() => document.body.classList.contains('where-on')), `"${tick}": a drop near the course, ${w.hintList.length} hints, names hidden in 3D`);
      if (tick === 'haze') ok(w.haze, 'haze day: the mist is in the 3D view');
      const xy = await p.evaluate((d) => { const r = __nav.chart.el.getBoundingClientRect(), q = __nav.chart.toPx(d.x + 0.4, d.y); return [r.left + q[0], r.top + q[1]]; }, w.drop);
      await p.mouse.click(xy[0], xy[1]); await p.waitForTimeout(400); w = await ast();
      ok(w.result && w.result.nm < 1 && /Spot on/.test(await p.textContent('#panel-body')), `"${tick}": a tap on the chart 0.4 NM from the drop is "Spot on" (${w.result && w.result.nm.toFixed(2)} NM)`);
      const n0 = w.n; await p.click('[data-a=next]'); await p.waitForTimeout(400); w = await ast(); ok(!w.result && w.drop && w.n >= n0, `"${tick}": the next drop`);
    }
    // ---- Part 5: the needle, which airplane, Morse, GPS
    await part('5');
    await go(p, await idx('5', "s.act === 'spin'")); await p.waitForTimeout(400);
    await p.click('[data-spin=stays]'); await p.waitForTimeout(500);
    let v = await ast(); ok(v.done && v.pick === 'stays', 'Part 5 predict: one click on "the needle stays" answers and is saved');
    await go(p, await idx('5', "s.act === 'needle'")); await p.waitForTimeout(500);
    await act('setObs', [287]); await act('put', [287, 12]); v = await ast(); ok(v.cdi.flag === 'FROM' && Math.abs(v.cdi.dev) < 1 && v.tasks.from, 'Fly the Needle: on the 287 radial with 287 set: FROM, centered');
    await act('put', [107, 6]); v = await ast(); ok(v.cdi.flag === 'TO' && Math.abs(v.cdi.dev) < 1 && v.tasks.to, 'on the 107 radial with 287 set: TO, centered');
    const dev0 = v.cdi.dev; for (let k = 0; k < 7; k++) await p.click('[data-a=tr]'); v = await ast();
    ok(v.done && v.tasks.turn && Math.abs(v.cdi.dev - dev0) < 1e-9, 'turning the airplane all the way round does not move the needle');
    const dragFrom = await p.evaluate(() => { const g = document.querySelector('.np-plane'); const r = g.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    const p0 = (await ast()).p; await p.mouse.move(...dragFrom); await p.mouse.down(); await p.mouse.move(dragFrom[0] + 60, dragFrom[1] + 20, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(200);
    v = await ast(); ok(Math.hypot(v.p[0] - p0[0], v.p[1] - p0[1]) > 0.5, `dragging the airplane on the chart moves it (${Math.hypot(v.p[0] - p0[0], v.p[1] - p0[1]).toFixed(1)} NM)`);
    await go(p, await idx('5', "s.act === 'which' && s.mode === 'guided'")); await p.waitForTimeout(400);
    v = await ast(); const wrong = (v.answer + 1) % 4; await p.click(`[data-a=pick][data-k="${wrong}"]`); await p.waitForTimeout(150);
    v = await ast(); ok(!v.right, 'which airplane: a wrong pick is not right');
    await p.click(`[data-a=pick][data-k="${v.answer}"]`); await p.waitForTimeout(150); v = await ast(); ok(v.right, `which airplane: ${v.letters[v.answer].letter} is right (${v.shown.flag})`);
    await go(p, await idx('5', "s.act === 'morse'")); await p.waitForTimeout(400);
    const clips = await p.$$eval('[data-a=use][data-v="1"]', (a) => a.map((x) => x.dataset.id));
    await p.click('[data-a=play][data-id=c1]'); await p.waitForTimeout(250); v = await ast();
    ok(v.playing === 'c1' && await p.locator('[data-mo=c1] i').count() === 12, 'Morse: Day 1 plays (12 marks for X Y Z)');
    await p.click('[data-a=use][data-id=c2][data-v="1"]'); v = await ast(); ok(v.picks.c2 === true && !v.done, 'Morse: "use it" for TEST is not right');
    for (const id of clips) await p.click(`[data-a=use][data-id="${id}"][data-v="${id === 'c1' ? 1 : 0}"]`);
    v = await ast(); ok(v.done && Object.keys(v.picks).length === 4, `Morse: use only XYZ; not TEST, silence or XZY (${clips.join(', ')})`);
    await go(p, await idx('5', "s.act === 'gps'")); await p.waitForTimeout(500);
    ok(await p.isVisible('.gpsmap') && await p.evaluate(() => __nav.chart.el.querySelector('[class*=tfr]') !== null), 'GPS: the moving map shows over the 3D view; the chart shows the TFR');
    await p.click('[data-a=fly]'); await p.waitForFunction(() => __nav.study.act.state().flown, null, { timeout: 60000 }).catch(() => {});
    v = await ast(); ok(v.flown, 'GPS: the magenta line flies to the edge of the TFR (the unit shows no TFR)');
    // ---- Part 6: predict, the guided diversion with its named mistakes, one of your own, the VOR fix
    await part('6');
    await go(p, 0); await p.waitForTimeout(500);
    ok(await p.evaluate(() => __nav.S.state().tfr && !!__nav.S.state().plane), 'Part 6 predict: the TFR and the airplane are in the 3D view');
    await p.click('[data-pick1="divert"]'); await p.waitForTimeout(300);
    let s6 = await st(p); ok(s6.saved.predict && s6.saved.predict.pick === 'divert', 'Part 6 predict: divert is picked and saved');
    await go(p, await idx('6', "s.kind === 'calc' && s.mode === 'guided'")); await p.waitForTimeout(300);
    const fillC = async (o) => { for (const [k, v2] of Object.entries(o)) await p.fill(`#c-${k}`, String(v2)); await p.click('[data-act=calccheck]'); await p.waitForTimeout(200); return st(p); };
    s6 = await fillC({ tc: 197, nm: 24.2, mh: 40, min: 0.22, gal: 121 });
    ok(['reciprocal', 'sm', 'hours'].every((k) => s6.notes.includes(k)), `the guided diversion names the mistakes: ${s6.notes.join(', ')}`);
    s6 = await fillC({ tc: 17, nm: 21, mh: 40, min: 13.3, gal: 2 }); ok(s6.notes.includes('wca-sign'), 'the wind correction the wrong way is named');
    s6 = await fillC({ mh: 14 }); ok(s6.saved.guided && s6.saved.guided.right, 'the guided diversion: 017°T, 21 NM, 014°M, 13.3 min, 2.0 gal');
    ok(await p.locator('[data-act=plotter]').count() === 1, 'the diversion step offers the plotter');
    await go(p, await idx('6', "s.kind === 'calc' && s.mode === 'own'")); await p.waitForTimeout(300);
    const ans = await p.evaluate(() => { const c = __nav.study.state().calc; return c && c.answer; });
    if (ans) { s6 = await fillC(ans); ok(s6.saved.own && s6.saved.own.right, `a diversion of your own, answered: ${JSON.stringify(ans)}`); }
    else ok(false, 'a diversion of your own: the problem is in the study state');
    await go(p, await idx('6', "s.act === 'fix'")); await p.waitForTimeout(800);
    let x = await ast(); const rad = Math.round(x.radialHere ?? 0) % 360 || 360;
    ok(x.drop && x.radialHere != null && await p.isVisible('.wa-cdi'), `VOR fix: a drop on the ${rad} radial, the VOR instrument shown`);
    await act('setObs', [rad]); await p.click('[data-a=radial]'); await p.waitForTimeout(200);
    x = await ast(); ok(x.drawn && x.drawn.flag === 'FROM' && Math.abs(x.drawn.dev) <= 2 && await p.evaluate(() => [...document.querySelectorAll('.wa-radial')].some((l) => getComputedStyle(l).display !== 'none')), `VOR fix: the ${rad} radial (FROM, centered) is drawn on the chart`);
    await act('answer', [[x.drop.x, x.drop.y]]); x = await ast(); ok(x.result && x.result.nm < 0.1, 'VOR fix: the answer on the radial is spot on');
    // ---- reload: the saved progress comes back
    await p.reload(); await ready(p); await part('4'); await go(p, await idx('4', "s.act === 'flight'")); await p.waitForTimeout(500);
    f = await ast(); sv = await saved(p);
    ok(f.phase === 'end' && sv.study['4'].acts.flight.done && sv.study['5'].acts.needle.done && sv.study['6'].guided.right, 'after a reload: the flight, Fly the Needle and the diversion are still done');
    await b.close(); errs.push(...e);
  }

  if (want('rm3')) { // ------------------------------------------------------------ Stage 3: reduced motion (the flight jumps; the track flies at once)
    const { b, p, errs: e } = await open({ w: 1280, h: 800, url: 'navigation/#study/4', reduced: true });
    await ready(p);
    const ast = () => p.evaluate(() => __nav.study.act && __nav.study.act.state());
    const i4 = await p.evaluate(() => __nav.PARTS.find((P) => P.id === '4').steps.findIndex((s) => s.act === 'flight'));
    await go(p, i4); await p.waitForTimeout(300); await p.click('[data-a=takeoff]'); await p.waitForTimeout(300);
    let f = await ast(); ok(f.phase === 'fly1' && f.paused && /Jump to the next/.test(await p.textContent('[data-a=flyon]')), 'reduced motion: after takeoff the flight waits, with "Jump to the next checkpoint"');
    await p.click('[data-a=flyon]'); await p.waitForTimeout(300);
    f = await ast(); ok(f.phase === 'q1' && Math.abs(f.calls[0].m - f.trueAbeam[0].m) < 1e-6, 'reduced motion: it jumps to the pass, called at the true abeam time');
    await p.evaluate(() => { location.hash = 'study/5'; }); await p.waitForTimeout(400);
    const i5 = await p.evaluate(() => __nav.PARTS.find((P) => P.id === '5').steps.findIndex((s) => s.act === 'track'));
    await go(p, i5); await p.waitForTimeout(300);
    await p.click('[data-a=int][data-h="257"]'); await p.waitForTimeout(150); let t = await ast(); ok(t.phase === 'pick', 'track: 257°M turns away from the radial and is refused');
    await p.click('[data-a=int][data-h="317"]'); await p.waitForTimeout(300); t = await ast(); ok(t.phase === 'turn', `track: a 30° intercept (317°M) centers the needle (${t.m.toFixed(1)} min)`);
    await p.click('[data-a=trk][data-h="303"]'); await p.waitForTimeout(300); t = await ast();
    ok(t.done && Math.abs(t.cdi.dev) <= 2, `track: MH 303°M (16° right for the wind) holds the needle centered for 3 min (${t.cdi.dev.toFixed(2)}°)`);
    await b.close(); errs.push(...e);
  }

  if (want('rm')) { // ------------------------------------------------------------ reduced motion
    const { b, p, errs: e } = await open({ w: 1280, h: 800, url: 'navigation/#study/1', reduced: true });
    await ready(p);
    const wi = await p.evaluate(() => __nav.PARTS[0].steps.findIndex((s) => s.kind === 'worked')); await go(p, wi);
    for (let k = 0; k < 3; k++) await p.click('[data-act=more]');
    const s = await p.evaluate(() => { const L = __nav.LEGS.worked, to = __nav.study.plotterOn(L, 'cross'), P = __nav.plotter.state; return { d: Math.hypot(P.hole[0] - to.hole[0], P.hole[1] - to.hole[1]), b: Math.abs(P.brg - to.brg) }; });
    ok(s.d < 1e-6 && s.b < 1e-6, 'reduced motion: the plotter jumps to its place, no animation');
    await p.evaluate(() => { location.hash = 'study/2'; }); await p.waitForTimeout(400); await go(p, 0);
    await p.click('[data-pick1="south"]').catch(async () => { const ids = await p.$$eval('[data-pick1]', (a) => a.map((x) => x.dataset.pick1)); await p.click(`[data-pick1="${ids[ids.length - 1]}"]`); });
    await p.waitForTimeout(100);
    const w = await p.evaluate(() => __nav.wind.state());
    ok(w.flight && w.flight.done && !w.flight.moving, 'reduced motion: the wind flight jumps to its end, no animation');
    await b.close(); errs.push(...e);
  }

  if (want('phone')) { // ------------------------------------------------------------ phone
    const { b, p, errs: e } = await open({ w: 390, h: 844, url: 'navigation/#study/1', touch: true });
    await ready(p);
    ok(await p.evaluate(() => document.body.classList.contains('sheet-open')), 'phone: the lesson sheet starts open');
    // a question stands under its picture: the bar over the picture changes it, and makes it bigger
    const pic = () => p.evaluate(() => { const r = (q) => document.querySelector(q).getBoundingClientRect(), v = (q) => getComputedStyle(document.querySelector(q)).visibility === 'visible'; return { bar: r('.qpic').height, sheet: r('#sheetbar').height, world: v('#world'), chart: v('#chartpane'), h: r('#world').height, ch: r('#chartpane').height, top: r('#side').top, W: innerHeight }; });
    let q = await pic(); ok(q.bar > 20 && !q.sheet && q.world && !q.chart && q.h > 150 && Math.abs(q.top - q.h) < 3, `phone: the question stands under the 3D picture (${Math.round(q.h)} of ${q.W} px)`);
    await p.tap('.qpic [data-v=chart]'); await p.waitForTimeout(300); q = await pic(); ok(q.chart && !q.world, 'phone: "Chart" puts the chart over the question');
    await p.tap('.qpic [data-v=big]'); await p.waitForTimeout(300); const h0 = q.ch; q = await pic(); ok(q.ch > h0 * 1.4 && q.sheet > 40 && !(await p.evaluate(() => document.body.classList.contains('sheet-open'))), `phone: "Bigger" puts the question aside for the whole chart (${Math.round(h0)} to ${Math.round(q.ch)} px)`);
    await p.tap('#sheetbar .toggle'); await p.waitForTimeout(350); q = await pic(); ok(q.bar > 20 && !q.sheet, 'phone: a tap on the bar at the bottom brings the question back');
    await p.tap('.qpic [data-v="3d"]'); await p.waitForTimeout(300);
    const gi = await stepOf(p, 'measure', 'guided'); await go(p, gi); await p.waitForTimeout(300);
    await p.tap('[data-act=plotter]'); await p.waitForTimeout(400);
    ok(await p.evaluate(() => __nav.plotter.state.open && document.body.classList.contains('swapped') && !document.body.classList.contains('sheet-open')), 'Open the plotter on a phone: the chart becomes the big view and the sheet lowers');
    const P0 = await p.evaluate(() => __nav.plotter.state);
    await p.tap('.pl-bar [data-n=r]'); await p.tap('.pl-bar [data-n=ccw]');
    const P1 = await p.evaluate(() => __nav.plotter.state);
    ok(near(P1.hole[0] - P0.hole[0], 0.1) && near(angd(P1.brg, P0.brg), 1, 1e-6), 'nudge buttons by touch move and turn it');
    ok(await p.evaluate(() => { const r = document.querySelector('.pl-bar').getBoundingClientRect(); return r.right <= innerWidth + 1 && r.left >= -1 && r.height < 70; }), 'the nudge bar fits on one row');
    ok(await p.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
    await p.evaluate(() => { location.hash = 'study/2'; }); await p.waitForTimeout(400); await go(p, 0); await p.waitForTimeout(200);
    if (!(await p.evaluate(() => document.body.classList.contains('sheet-open')))) { await p.tap('#sheetbar .toggle'); await p.waitForTimeout(350); }
    const ids = await p.$$eval('[data-pick1]', (a) => a.map((x) => x.dataset.pick1)); await p.tap(`[data-pick1="${ids[0]}"]`); await p.waitForTimeout(400);
    q = await pic(); ok(q.world && !/swapped|pic-chart/.test(await p.evaluate(() => document.body.className)), 'phone: after Predict, the 3D flight shows over the answer');
    await p.tap('.qpic [data-v=big]'); await p.waitForTimeout(300); await p.tap('#navlog-btn'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => { const c = document.querySelector('.nl-card').getBoundingClientRect(); return c.left >= -1 && c.right <= innerWidth + 1 && document.scrollingElement.scrollWidth <= innerWidth + 1; }), 'phone: the nav log fits the width (its table scrolls inside)');
    await b.close(); errs.push(...e);
  }

  if (want('stage4')) { // ------------------------------------------------------------ Stage 4: the Test, the Review, Explore, the course page
    const { b, p, errs: e } = await open({ w: 1440, h: 900, url: 'navigation/#test' });
    await ready(p); await settled(p);
    const ts = () => p.evaluate(() => __nav.test.state());
    ok(/Check yourself/.test(await p.textContent('#panel h2')) && /40 questions/.test(await p.textContent('#panel')) && await p.evaluate(() => document.querySelector('#modes a[href="#test"]')?.getAttribute('aria-current') === 'page'), 'Test: the start card, 40 questions, Test marked in the top bar');
    await p.click('[data-act=start]'); await p.waitForTimeout(300);
    let s = await ts();
    ok(s.started && s.total === 40 && s.order.some((id, i) => id !== `NV-${String(i + 1).padStart(2, '0')}`), `Test: started, 40 questions in a shuffled order (${s.order.slice(0, 4).join(', ')}…)`);
    const BANK = await p.evaluate(() => __nav.BANK.map((q) => ({ id: q.id, part: q.part, step: q.step, acs: q.acs, fig: q.fig ? { url: q.fig.url, page: q.fig.page } : null, feature: q.ev && q.ev.feature || null, skill: q.skill, n: q.choices.length })));
    const byId = new Map(BANK.map((q) => [q.id, q]));
    const wrongIds = new Set(), slow = [], bad = [], shuffledChoices = [];
    for (let i = 0; i < 40; i++) {
      s = await ts(); const q = byId.get(s.id), wrong = i % 4 === 1;       // 10 wrong, 30 right
      if (s.choices.some((c, k) => c !== k)) shuffledChoices.push(s.id);
      const pickI = wrong ? (s.answer + 1) % 3 : s.answer; if (wrong) wrongIds.add(s.id);
      const pre = await p.evaluate(() => ({ fig: document.body.classList.contains('fig-on') ? document.querySelector('[data-fig] img, .figimg img')?.naturalWidth ?? 0 : null, ask: document.querySelector('#ask')?.textContent.length || 0, res: !!document.querySelector('#panel .qc-res, #panel .qc-foot'), btn: document.querySelectorAll('#panel .qc-a button').length }));
      if (q.fig ? pre.fig === null : pre.fig !== null) bad.push(`${s.id} figure pane (${pre.fig})`);
      if (pre.res || pre.btn !== 3 || pre.ask < 10) bad.push(`${s.id} before the answer: ${JSON.stringify(pre)}`);
      if (i === 2 || i === 3) { const k = s.choices.indexOf(pickI); await p.keyboard.press(String(k + 1)); await p.waitForTimeout(60); }   // by keys: 1 to 3
      else {   // the answer pressed in the page, timed in the page: from the press to the second frame drawn after it (the result painted)
        const dt = await p.evaluate((i) => new Promise((res) => { const t0 = performance.now(); document.querySelector(`#panel [data-choice="${i}"]`).click(); const ok = !!document.querySelector('.qc-res'); requestAnimationFrame(() => requestAnimationFrame(() => res(ok ? performance.now() - t0 : 1e9))); }), pickI);
        if (dt > 1000) slow.push(`${s.id} ${Math.round(dt)} ms`); }
      const r = await p.evaluate(() => { const q = document.querySelector('#panel .qc-res'); return q && { verdict: q.querySelector('.verdict')?.textContent.trim(), ev: [...q.querySelectorAll('.qc-why')].reduce((a, x) => a + x.textContent.length, 0), src: [...document.querySelectorAll('#panel .qc-src a')].map((a) => a.href), link: document.querySelector('#panel .qc-learn a')?.getAttribute('href'), answer: !!document.querySelector('#panel .qc-a .right') && !!q.querySelector('.qc-mine'), sel: __nav.chart.featureId, w: __nav.W && __nav.W.highlighted }; });
      const sv = await ts();
      if (!r) { bad.push(`${s.id}: no result`); await p.evaluate(() => __nav.test.next()); continue; }
      const m = /#study\/(\d)\/([a-z0-9-]+)$/.exec(r.link || ''), si = m ? await p.evaluate(([a, b]) => __nav.stepIndex(a, b), [m[1], m[2]]) : null;
      const stepName = m ? await p.evaluate(([a, i]) => __nav.PARTS.find((P) => P.id === a).steps[i]?.name, [m[1], si]) : null;
      if ((sv.answers[s.id] === s.answer) === wrong) bad.push(`${s.id}: marked wrong`);
      if (wrong ? !/Not quite/.test(r.verdict) || !r.answer : !/^Right/.test(r.verdict)) bad.push(`${s.id}: verdict "${r.verdict}"`);
      if (r.ev < 20 || !r.src.length || r.src.some((u) => !/^https:\/\/|\/(airspace|airports|performance)\//.test(u)) || r.src.length < (q.fig ? 2 : 1)) bad.push(`${s.id}: evidence/sources`);
      if (wrong ? !m || +m[1] !== q.part || stepName !== q.step : r.link) bad.push(`${s.id}: step link ${r.link} -> ${stepName}`);
      if (q.feature && (r.sel !== q.feature || r.w !== q.feature)) bad.push(`${s.id}: evidence ${q.feature} not lit (chart ${r.sel}, 3D ${r.w})`);
      if (i === 19) {                                                  // a reload half way: the place and the answers come back
        await p.reload(); await ready(p); await p.waitForTimeout(300);
        const s2 = await ts(); ok(s2.at === 19 && s2.answered === 20 && !!(await p.$('#panel .qc-res')), `Test: a reload half way comes back to question 20, answered and marked (${s2.answered} answered)`);
      }
      await p.click('[data-act=next]'); await p.waitForTimeout(40);
    }
    ok(!bad.length, 'Test: all 40 questions shown, the FAA figure in its pane where there is one, marked right or wrong, with evidence and sources, and after a mistake a link to the exact Study step; the evidence lights up on the chart and in 3D', bad.slice(0, 6).join('; '));
    ok(!slow.length, 'Test: from the click to the explanation painted, under 1 s on every question (software graphics)', slow.join(', '));
    ok(shuffledChoices.length >= 20, `Test: the choices are shuffled too (${shuffledChoices.length} of 40 not in the written order)`);
    await p.waitForFunction(() => location.hash === '#test/results', null, { timeout: 5000 }).catch(() => {});
    s = await ts(); const sv = await saved(p);
    ok(/30 of 40 right/.test(await p.textContent('#panel h2')) && s.done && s.score === 30 && sv.testBest === 30 && sv.test.done, `Test results: 30 of 40, best 30 saved (${sv.testBest})`);
    { const l = await p.evaluate(() => { const e = document.querySelector('.passline'); return e ? [e.dataset.pass, e.textContent.replace(/\s+/g, ' ').trim(), e.querySelector('a[href^="../course/"]')?.getAttribute('href')] : null; }); ok(l && l[0] === '1' && /Section 9 is finished/.test(l[1]), `30 of 40 finishes Section 9 (${l})`); }
    const parts = await p.$$eval('table.byskill tbody tr', (rows) => rows.map((r) => r.textContent.replace(/\s+/g, ' ').trim()));
    const want4 = [1, 2, 3, 4, 5, 6].map((n) => { const all = BANK.filter((q) => q.part === n); return `${all.length - all.filter((q) => wrongIds.has(q.id)).length} of ${all.length}`; });
    ok(parts.length === 6 && parts.every((t, i) => t.includes(want4[i])), `Test results: the score by part (${want4.join(', ')})`);
    const skills = [...new Set(BANK.filter((q) => wrongIds.has(q.id)).map((q) => q.skill))];
    const missed = await p.$$eval('ul.missed li', (li) => li.map((x) => ({ k: x.querySelector('b').textContent, links: [...x.querySelectorAll('.study-link')].map((a) => a.getAttribute('href')) })));
    ok(missed.length === skills.length && missed.every((m) => skills.includes(m.k) && m.links.length >= 1), `Test results: what was missed, by skill (${missed.length} skills), each with its Study step`);
    await p.click('[data-act=review]'); await p.waitForTimeout(200);
    ok(await p.$$eval('ol.review li', (l) => l.length) === 40 && await p.$$eval('ol.review li.no', (l) => l.length) === 10, 'Test results: "Review answers" lists all 40, the 10 missed marked');
    const showId = await p.evaluate(() => { const b = document.querySelector('ol.review [data-show]'); const id = b.dataset.show; b.click(); return id; }); await p.waitForTimeout(300);
    const shown = byId.get(showId); ok(!shown.feature || await p.evaluate((f) => __nav.chart.featureId === f, shown.feature), `Test results: "Show it in 3D and on the chart" (${showId})`);
    // a missed question's Study link opens that exact step
    const link = missed[0].links[0]; await p.click(`ul.missed a[href="${link}"]`); await p.waitForTimeout(500);
    const [, lp, ls] = /#study\/(\d)\/(.+)$/.exec(link); const st0 = await st(p);
    ok(st0.part === lp && st0.step === await p.evaluate(([a, b]) => __nav.stepIndex(a, b), [lp, ls]), `the "Review this step" link opens Part ${lp}, step ${st0.step + 1} (${st0.name})`);
    // ---- the Review: the 10 misses come back; right on two visits clears them
    await p.evaluate(() => { location.hash = 'review'; }); await p.waitForTimeout(400);
    let rv = await p.evaluate(() => __nav.review.state());
    ok(rv.due.length === 10 && rv.due.every((k) => wrongIds.has(k.slice(2))), `Review: the 10 missed questions are due (${rv.due.length})`);
    const firstKey = rv.cur && rv.cur.key;
    for (let k = 0; k < 10; k++) { rv = await p.evaluate(() => __nav.review.state()); const a = rv.cur.answer, w = k === 0;
      await p.click(`#panel [data-choice="${w ? (a + 1) % 3 : a}"]`); await p.waitForTimeout(60);
      if (k === 0) ok(/Not quite/.test(await p.textContent('.qc-res .verdict')) && /next visit/.test(await p.textContent('.qc-res')), 'Review: a wrong answer says it comes back next visit');
      await p.click('[data-act=rnext]'); await p.waitForTimeout(60); }
    rv = await p.evaluate(() => __nav.review.state());
    ok(rv.due.length === 0 && /Done for this visit/.test(await p.textContent('#panel h2')) && Object.values(rv.items).filter((x) => x.box === 1).length === 9 && rv.items[firstKey].box === 0, 'Review: after one visit, 9 moved up a box and the one answered wrong stays in the first box; nothing more is due in this visit');
    await p.evaluate(() => sessionStorage.clear()); await p.reload(); await ready(p); await p.waitForTimeout(300);   // a new visit
    rv = await p.evaluate(() => __nav.review.state());
    ok(rv.due.length === 10, `Review: on the next visit all 10 are due again (${rv.due.length})`);
    for (let k = 0; k < 10; k++) { await p.evaluate(() => __nav.review.answer(__nav.review.state().cur.answer)); await p.evaluate(() => __nav.review.next()); }
    rv = await p.evaluate(() => __nav.review.state());
    ok(rv.cleared === 9 && Object.keys(rv.items).length === 1, `Review: right on two visits clears them (${rv.cleared} cleared, 1 still to come)`);
    // Study's named mistakes feed it: a mistake kind brings back the Test question on that idea
    await p.evaluate(() => { const d = __nav.store.data; (d.study['3'] ||= {}).missed = { 'tas-gs': 1 }; __nav.store.save(); location.hash = 'study'; }); await p.waitForTimeout(200);
    await p.evaluate(() => { location.hash = 'review'; }); await p.waitForTimeout(300);
    rv = await p.evaluate(() => __nav.review.state()); ok(rv.items['q:NV-17'] && rv.due.includes('q:NV-17'), 'Review: a Study mistake (TAS used for the time) brings back the Test question on that idea (NV-17)');
    // ---- Explore: plan a route
    await p.evaluate(() => { location.hash = 'explore/route'; }); await p.waitForTimeout(600);
    ok(await p.evaluate(() => document.querySelector('#modes a[href="#explore"]')?.getAttribute('aria-current') === 'page' && /Fictional/i.test(document.querySelector('#panel .count.fict').textContent)), 'Explore: marked in the top bar, "Fictional · not for navigation" on the card');
    const tap = async (x, y) => { await p.waitForFunction(() => { const v = JSON.stringify(__nav.chart.view); const same = window.__lastV === v; window.__lastV = v; return same; }, null, { polling: 250, timeout: 15000 }).catch(() => {});   // the chart has stopped moving
      const q = await p.evaluate(([x, y]) => { const r = __nav.chart.el.getBoundingClientRect(), px = __nav.chart.toPx(x, y); return { x: r.left + px[0], y: r.top + px[1] }; }, [x, y]); await p.mouse.click(q.x, q.y); await p.waitForTimeout(200); };
    const A = await p.evaluate(() => ['apt:KXYZ', 'apt:KXYN', 'apt:KXYW'].map((id) => { const f = __nav.featureOf(id); return [f.x, f.y]; }));
    if (await p.$('[data-x=clear]')) await p.click('[data-x=clear]');
    await tap(A[0][0] + 0.5, A[0][1] - 0.4); await tap(A[1][0] - 0.6, A[1][1] + 0.3); await tap(A[2][0] + 0.4, A[2][1] + 0.5);
    let x = await p.evaluate(() => __nav.explore.state());
    ok(x.route.pts.map((q) => q.id).join() === 'apt:KXYZ,apt:KXYN,apt:KXYW' && x.legs.length === 2 && await p.$$eval('table.xlegs tbody', (t) => t.length) === 2 && __nav_sel_ok(await p.evaluate(() => __nav.st.sel)), `Explore: three taps near airports snap to them and make two legs (${x.route.pts.map((q) => q.name).join(' → ')})`);
    const l1 = x.legs[0]; ok(l1.th === (l1.tc + l1.wca + 360) % 360 && l1.mh === (l1.th + 10) % 360 && l1.mc === (l1.tc + 10) % 360, `Explore: each leg adds up on paper (TC ${l1.tc} ${l1.wca > 0 ? '+' : ''}${l1.wca} = TH ${l1.th}, +10 = MH ${l1.mh})`);
    await p.click('[data-x=undo]'); x = await p.evaluate(() => __nav.explore.state()); ok(x.route.pts.length === 2, 'Explore: Undo takes the last point away');
    await p.click('[data-preset=practice]'); await p.waitForTimeout(200);
    x = await p.evaluate(() => __nav.explore.state()); const L0 = x.legs[0];
    ok(L0.tc === 276 && L0.mc === 286 && L0.wca === 11 && L0.th === 287 && L0.mh === 297 && Math.round(L0.gs) === 90 && Math.abs(L0.min - 18) < 0.2 && Math.abs(L0.gal - 2.67) < 0.05, `Explore: the practice leg, wind 320/30: 276°T, 286°M, 11 R, 287°T, 297°M, ${Math.round(L0.gs)} kt, ${L0.min.toFixed(1)} min, ${L0.gal.toFixed(1)} gal`);
    await p.fill('#x-wdir', '140'); await p.dispatchEvent('#x-wdir', 'change'); await p.waitForTimeout(150);
    x = await p.evaluate(() => __nav.explore.state()); ok(x.legs[0].wca < 0 && x.legs[0].gs > 114, `Explore: the wind from behind and the other side (140/30): WCA ${x.legs[0].wca}, GS ${Math.round(x.legs[0].gs)} kt`);
    await p.fill('#x-wdir', '320'); await p.dispatchEvent('#x-wdir', 'change'); await p.fill('#x-alt', '5500'); await p.dispatchEvent('#x-alt', 'change'); await p.waitForTimeout(150);
    ok(/cruising altitude rule/.test(await p.textContent('#panel')), 'Explore: 5,500 ft westbound is flagged by the cruising altitude rule (14 CFR 91.159)');
    await p.fill('#x-alt', '6500'); await p.dispatchEvent('#x-alt', 'change'); await p.waitForTimeout(150);
    await p.click('[data-x=fly]'); await p.waitForTimeout(800);
    x = await p.evaluate(() => __nav.explore.state());
    ok(x.flying && x.flyLeg === 0 && await p.evaluate(() => __nav.wind.state().see === true || document.querySelector('#wind-btn').getAttribute('aria-pressed') === 'true'), 'Explore: Fly it in 3D flies leg 1 with See the wind on');
    await p.waitForFunction(() => !__nav.explore.state().flying, null, { timeout: 120000 }).catch(() => {});
    ok(/Done: 1 leg, 27\.1 NM/.test(await p.textContent('#panel')), 'Explore: the flight ends at Cedar Flats ("Done: 1 leg, 27.1 NM")');
    // ---- Explore: "Where am I?" with no end
    await p.evaluate(() => { location.hash = 'explore/where'; }); await p.waitForTimeout(1000); await settled(p);
    x = await p.evaluate(() => __nav.explore.state());
    ok(x.where && x.where.drop && await p.evaluate(() => __nav.S.daySky === true && document.body.classList.contains('where-on')), 'Where am I? (Explore): a drop, out the windshield under a daytime sky, no names in 3D');
    let n0 = x.where.n;
    for (let k = 0; k < 4; k++) { const d = (await p.evaluate(() => __nav.explore.state())).where.drop; await tap(d.x + 0.4, d.y - 0.3); await p.waitForTimeout(150);
      if (k === 0) { const w = (await p.evaluate(() => __nav.explore.state())).where; ok(w.result && w.result.nm < 1 && await p.evaluate(() => __nav.S.daySky === false), `Where am I? (Explore): a tap on the chart answers (${w.result.nm.toFixed(2)} NM off), then the view goes back to the studio`); }
      await p.click('[data-a=next]'); await p.waitForTimeout(400); }
    x = await p.evaluate(() => __nav.explore.state());
    ok(x.where.n === n0 + 4 && !x.where.done && /Your last drops/.test(await p.textContent('#panel')) && new RegExp(`Drop ${n0 + 5}\\b`).test(await p.textContent('#panel')), `Where am I? (Explore): it does not end (${x.where.n} drops so far, now drop ${n0 + 5})`, `${x.where.n} ${x.where.done} ${(await p.textContent('#panel')).slice(0, 300)}`);
    await p.click('[data-wk=haze]'); await p.waitForTimeout(600); x = await p.evaluate(() => __nav.explore.state());
    ok(x.where.haze && await p.evaluate(() => __nav.store.data.practice.whereKind === 'haze'), 'Where am I? (Explore): a haze day');
    await p.click('[data-wk=vor]'); await p.waitForTimeout(600);
    x = await p.evaluate(() => __nav.explore.state()); const rr = Math.round(x.where.radialHere) % 360 || 360;
    await p.evaluate((o) => __nav.explore.whereAct().setObs(o), rr); await p.click('[data-a=radial]'); await p.waitForTimeout(200);
    x = await p.evaluate(() => __nav.explore.state()); ok(x.where.drawn && x.where.drawn.flag === 'FROM', `Where am I? (Explore) with the VOR: the ${rr} radial drawn`);
    // ---- Explore: the VOR playground
    await p.evaluate(() => { location.hash = 'explore/vor'; }); await p.waitForTimeout(800);
    await tap(-15, 9); x = await p.evaluate(() => __nav.explore.state());
    ok(Math.abs(x.vor.x + 15) < 0.2 && Math.abs(x.vor.y - 9) < 0.2 && await p.evaluate(() => [...document.querySelectorAll('.wa-radial')].some((l) => getComputedStyle(l).display !== 'none')), `VOR playground: a tap puts the airplane there; its radial is drawn (${Math.round(x.vor.radial)})`, JSON.stringify(x.vor));
    await p.click('[data-x=from]'); await p.waitForTimeout(200); x = await p.evaluate(() => __nav.explore.state());
    ok(x.vor.flag === 'FROM' && Math.abs(x.vor.dev) < 1 && x.vor.obs === (Math.round(x.vor.radial) % 360 || 360), `VOR playground: "Center it with FROM" sets the radial (${x.vor.obs}) and centers the needle`);
    const v0 = x.vor; await p.click('[data-h="30"]'); await p.click('[data-h="30"]'); await p.waitForTimeout(150); x = await p.evaluate(() => __nav.explore.state());
    ok(x.vor.hdg === ((v0.hdg + 59) % 360) + 1 && x.vor.dev === v0.dev && x.vor.flag === v0.flag, 'VOR playground: turning the heading does not move the needle or the flag', JSON.stringify([v0, x.vor]));
    await p.evaluate(() => __nav.explore.setHdg((__nav.explore.state().vor.obs + 180) % 360 || 360)); await p.waitForTimeout(150);
    ok(/reverse sensing/.test(await p.textContent('#panel')), 'VOR playground: flying opposite the course set, it explains reverse sensing');
    await p.click('[data-x=to]'); await p.waitForTimeout(200); x = await p.evaluate(() => __nav.explore.state());
    ok(x.vor.flag === 'TO' && Math.abs(x.vor.dev) < 1, `VOR playground: "Center it with TO" (${x.vor.obs}, TO)`);
    // ---- the panel is dark with light text, and the course page
    await p.emulateMedia({ colorScheme: 'dark' }); await p.evaluate(() => { location.hash = 'test'; }); await p.waitForTimeout(300);
    const lum = await p.evaluate(() => { const L = (c) => { const m = c.match(/\d+(\.\d+)?/g).map(Number); return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; }; return { bg: L(getComputedStyle(document.body).backgroundColor), fg: L(getComputedStyle(document.querySelector('#panel h2')).color) }; });
    ok(lum.bg > 0.8 && lum.fg < 0.2, `panel colors: light page, dark text (${lum.bg.toFixed(2)} / ${lum.fg.toFixed(2)})`);
    await p.goto('http://site.test/#/course/9'); await p.waitForSelector('.step3');
    const cp = await p.evaluate(() => ({ s: document.querySelector('#study-navigation')?.getAttribute('href'), t: document.querySelector('#test-navigation')?.getAttribute('href'), x: document.querySelector('#explore-navigation')?.getAttribute('href'), st: document.querySelector('.step3[data-step=test]')?.textContent, real: /Made up for practice/.test(document.body.textContent), later: /coming later/.test(document.querySelector('main').textContent) }));
    ok(cp.s === 'navigation/#study' && cp.t === 'navigation/#test' && cp.x === 'navigation/#explore' && cp.real && !cp.later, 'course page: Section 9 is open, with Study, Test and Explore and what is real and what is made up');
    ok(/30 of 40/.test(cp.st), `course page: it shows the saved best Test (${cp.st})`);
    await p.goto('http://site.test/#/'); await p.waitForTimeout(800);
    ok(/best test 30 of 40/.test(await p.evaluate(() => [...document.querySelectorAll('li')].find((l) => /Charts and navigation/.test(l.textContent))?.textContent || '')), 'home: the Section 9 card shows the best test, 30 of 40');
    await b.close(); errs.push(...e);
  }

  if (want('stage4rm')) { // ------------------------------------------------------------ Stage 4: reduced motion
    const { b, p, errs: e } = await open({ w: 1280, h: 800, url: 'navigation/#explore/route', reduced: true });
    await ready(p);
    await p.click('[data-preset=three]'); await p.waitForTimeout(200);
    await p.click('[data-x=fly]'); await p.waitForFunction(() => !__nav.explore.state().flying, null, { timeout: 20000 }).catch(() => {});
    ok(/Done: 3 legs/.test(await p.textContent('#panel')), 'reduced motion: Fly it in 3D jumps through the three legs at once');
    await p.evaluate(() => { location.hash = 'test'; }); await p.waitForTimeout(200); await p.click('[data-act=start]'); await p.waitForTimeout(200);
    const t0 = Date.now(); await p.evaluate(() => __nav.test.answer(__nav.test.state().answer)); await p.waitForSelector('.qc-res'); const dt = Date.now() - t0;
    ok(dt < 1000 && await p.evaluate(() => !__nav.S || !__nav.S.state().busy), `reduced motion: the answer shows at once and the views jump, no animation (${dt} ms)`);
    await b.close(); errs.push(...e);
  }

  if (want('stage4phone')) { // ------------------------------------------------------------ Stage 4: a phone, 375 px
    const { b, p, errs: e } = await open({ w: 375, h: 667, url: 'navigation/#test', touch: true });
    await ready(p);
    const sx = () => p.evaluate(() => document.scrollingElement.scrollWidth - innerWidth);
    if (!(await p.evaluate(() => document.body.classList.contains('sheet-open')))) { await p.tap('#sheetbar .toggle'); await p.waitForTimeout(350); }
    await p.tap('[data-act=start]'); await p.waitForTimeout(300);
    const s = await p.evaluate(() => __nav.test.state()); await p.tap(`#panel [data-choice="${s.answer}"]`); await p.waitForTimeout(300);
    ok(await p.isVisible('.qc-res') && await sx() <= 0, 'phone 375: a Test question answered, no sideways scroll');
    await p.evaluate(() => { location.hash = 'explore/route'; }); await p.waitForTimeout(500);
    if (!(await p.evaluate(() => document.body.classList.contains('sheet-open')))) { await p.tap('#sheetbar .toggle'); await p.waitForTimeout(350); }
    await p.tap('[data-preset=three]'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => { const t = document.querySelector('table.xlegs'), w = document.querySelector('.tscroll'); return t.scrollWidth <= w.clientWidth + 1; }) && await sx() <= 0, 'phone 375: the legs table fits without sideways scroll');
    await p.evaluate(() => { location.hash = 'explore/vor'; }); await p.waitForTimeout(500);
    ok(await p.evaluate(() => { const r = document.querySelector('.wa-cdi svg, .wa-cdi canvas')?.getBoundingClientRect(); return r && r.right <= innerWidth + 1; }) && await sx() <= 0, 'phone 375: the VOR playground instrument fits');
    await p.evaluate(() => { location.hash = 'review'; }); await p.waitForTimeout(400);
    ok(await sx() <= 0, 'phone 375: the Review fits');
    await b.close(); errs.push(...e);
  }

  if (want('direct')) { // ------------------------------------------------------------ an activity opened from a link or a reload, before the 3D is ready
    const KEY = 'aviation-academy-navigation-v1';
    const { b, p, errs: e } = await open({ w: 1440, h: 900, url: 'navigation/#study' });
    await ready(p);
    const whereStep = await p.evaluate(() => __nav.PARTS.find((P) => P.id === 4 || P.id === '4').steps.findIndex((s) => s.act === 'where'));
    const tagsShown = () => p.evaluate(() => [...document.querySelectorAll('#labels *')].filter((el) => el.offsetWidth > 0 && getComputedStyle(el).visibility === 'visible').length);
    const openFresh = async (hash, edit) => {
      await p.goto('http://site.test/robots-none.html');             // off the page first: leaving it saves its own copy of the progress
      await p.evaluate(([KEY, edit]) => { const d = JSON.parse(localStorage.getItem(KEY) || '{"v":1}'); new Function('d', edit)(d); localStorage.setItem(KEY, JSON.stringify(d)); }, [KEY, edit]);
      await p.goto('http://site.test/navigation/#' + hash, { waitUntil: 'commit' });
      await p.waitForFunction(() => window.__nav && document.querySelector('#panel-body h2'), null, { timeout: 60000 });
      return p.evaluate(() => ({ ready: !!__nav.ready, text: document.querySelector('#panel-body').textContent }));
    };
    let early = await openFresh('study/4', `d.study = d.study || {}; d.study['4'] = { ...(d.study['4'] || {}), step: ${whereStep} };`);
    ok(early.ready || (/still loading/.test(early.text) && !/could not start/.test(early.text)), 'opened by link before the 3D is ready: "Where am I?" says the view is loading, not that it failed', early.text.slice(0, 120));
    await ready(p); await settled(p); await p.waitForTimeout(400);
    let w = await p.evaluate(() => ({ on: document.body.classList.contains('where-on'), day: __nav.S.daySky, cam: __nav.S.state().camera, act: __nav.study.act?.state?.() }));
    ok(w.on && w.day && w.cam && Math.abs(w.cam.dist - 12 / Math.cos(11 * Math.PI / 180)) < 0.6 && w.act && w.act.drop, 'opened by link: once the 3D is ready, the view out the windshield of the drop (day sky, camera at the airplane)', JSON.stringify({ on: w.on, day: w.day, dist: w.cam && w.cam.dist }));
    ok((await tagsShown()) === 0, 'opened by link: no names showing in 3D during "Where am I?" (airport tags too)', String(await tagsShown()));
    ok(/Answer at the \+/.test(await p.textContent('#panel-body')), 'opened by link: the answer button is there once the view is');
    early = await openFresh('explore/where', '');
    await ready(p); await settled(p); await p.waitForTimeout(400);
    w = await p.evaluate(() => ({ on: document.body.classList.contains('where-on'), cam: __nav.S.state().camera, x: __nav.explore.state().where }));
    ok(w.on && w.cam && Math.abs(w.cam.dist - 12 / Math.cos(11 * Math.PI / 180)) < 0.6 && w.x && w.x.drop && (await tagsShown()) === 0, 'Explore "Where am I?" opened by link: the windshield view, no names', JSON.stringify({ on: w.on, dist: w.cam && w.cam.dist }));
    await openFresh('explore/route', `d.practice = d.practice || {}; d.practice.route = { pts: [{ x: 0, y: 0, name: 'A' }, { x: 6, y: 22, name: 'B' }, { x: -22, y: 18, name: 'C' }], wind: { dir: 320, spd: 30 }, tas: 114, gph: 8.9, alt: 6500 };`);
    await ready(p); await p.waitForTimeout(300);
    ok((await p.evaluate(() => __nav.S.state().route)) === 3, 'Explore route opened by link: the 3D shows the saved 3-point route, not the practice leg');
    await openFresh('explore/vor', `d.practice = d.practice || {}; d.practice.vor = { x: -15, y: 9, hdg: 290, obs: 290 };`);
    await ready(p); await p.waitForTimeout(300);
    const pl = await p.evaluate(() => __nav.S.state().plane);
    ok(pl && Math.abs(pl.x + 15) < 0.01 && Math.abs(pl.y - 9) < 0.01, 'VOR playground opened by link: the airplane is in the 3D where it was left', JSON.stringify(pl));
    await b.close(); errs.push(...e);
  }

  if (want('nogl')) { // ------------------------------------------------------------ no WebGL
    const { b, p, errs: e } = await open({ w: 1280, h: 800, url: 'navigation/' });
    await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
    await p.goto('http://site.test/navigation/#study/1'); await p.reload(); await ready(p);
    ok(await p.evaluate(() => document.body.classList.contains('no3d') && !document.querySelector('#still').hidden && document.querySelector('#still img').naturalWidth > 0 && /can’t draw the 3D view/.test(document.querySelector('#still').textContent)), 'no WebGL: a still picture of the region where the 3D was, saying why, with Retry 3D; the chart and the lesson stay');
    await p.click('#retry3d'); await p.waitForTimeout(200); ok(/still can’t/.test(await p.textContent('#retry3d-say')), 'no WebGL: Retry 3D checks first and says it still can’t (no reload loop)');
    const gi = await stepOf(p, 'measure', 'guided'); await go(p, gi); await p.waitForTimeout(200);
    await p.click('[data-act=plotter]');
    const L = await p.evaluate(() => __nav.LEGS.practice); const s = await answer(p, Math.round(L.tc), L.nm.toFixed(1));
    ok(s.saved.guided && s.saved.guided.right, 'no WebGL: the plotter and the measure step still work');
    await p.evaluate(() => { location.hash = 'explore'; }); await p.waitForTimeout(300);
    await p.evaluate(() => __nav.pick('lm:elevator', 'chart'));
    ok(/Grain elevator/.test(await p.textContent('#panel h2')), 'no WebGL: Explore card for a picked symbol');
    // opened straight on a 3D game: it first says the view is loading, then, when the 3D fails, that it can't run here
    const wi = await p.evaluate(() => __nav.PARTS.find((P) => P.id === 4 || P.id === '4').steps.findIndex((s) => s.act === 'where'));
    await p.goto('http://site.test/robots-none.html');             // off the page first: leaving it saves its own copy of the progress
    await p.evaluate((wi) => { const d = JSON.parse(localStorage.getItem('aviation-academy-navigation-v1')); d.study['4'] = { ...(d.study['4'] || {}), step: wi }; localStorage.setItem('aviation-academy-navigation-v1', JSON.stringify(d)); }, wi);
    await p.goto('http://site.test/navigation/#study/4'); await ready(p); await p.waitForTimeout(200);
    const t4 = await p.textContent('#panel-body');
    ok(/could not start on this device/.test(t4) && !/still loading/.test(t4), 'no WebGL: "Where am I?" opened by link says it needs the 3D view, not that it is loading', t4.slice(0, 140));
    await b.close(); errs.push(...e.filter((x) => !/WebGL|webgl/.test(x)));
  }
  process.exit(report(res, errs) || errs.length ? 1 : 0);
})().catch((e) => { console.error(e); report(res, errs); process.exit(1); });
