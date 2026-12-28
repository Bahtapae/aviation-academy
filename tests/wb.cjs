// Section 5, Weight, Balance and Performance (performance/), checked in the real pages with software WebGL.
// Run: node tests/wb.cjs   (CHROME=/path/to/chrome if Playwright's own browser is not installed; QUICK=1 skips the
// second Test run and the phone Test question; PARTS=2 or PARTS=1,4,6 runs only those, so they can run side by side). Screenshots go to test-output/wb-*.png, taken after the camera stops.
// Parts: 1 the course page leads to Section 5; 2 Study, every step of the 9 skills as a student does it; 3 the Test,
// all 50 questions through the page (four answered wrong on purpose), with a reload in the middle; 4 the workspace and
// the handbook drawer; 5 keyboard; 6 a phone.
const { open, report, OUT } = require('./guided-lib.cjs');
const path = require('path');
const res = [], errsAll = [];
const ok = (c, m) => { res.push((c ? 'ok   ' : 'FAIL ') + m); if (process.env.LIVE) console.log('  ..', res.at(-1)); };   // LIVE=1: each check at once, too
const QUICK = !!process.env.QUICK;
const PARTS = (process.env.PARTS || '1,2,3,4,6').split(','), part = (n) => PARTS.includes(String(n));
const shot = (p, name) => p.screenshot({ path: path.join(OUT, `wb-${name}.png`) });
const near = (a, b, d) => Math.abs(a - b) <= d;
const KEY = 'aviation-academy-performance-v1';
const COUNTS = { WB1: 6, WB2: 9, WB3: 6, WB4: 7, WB5: 8, WB6: 5, WB7: 5, WB8: 4 };

function helpers(p) {
  const settle = async (extra = 300) => { await p.waitForFunction(() => window.__wb && __wb.scene && !__wb.scene.moving, null, { timeout: 120000, polling: 100 }); await p.waitForTimeout(extra); };
  const ready = () => p.waitForFunction(() => window.__wb && __wb.scene && (__wb.scene.ready || document.querySelector('#loading')?.hidden), null, { timeout: 300000 });
  // a pixel on the canvas where the airplane shows the thing (found with the page's own picking, then clicked as a
  // student would: a real pointer press and release on the canvas)
  const modelPoint = (kind, id) => p.evaluate(([kind, id]) => {
    const s = __wb.scene, AN = { b1: 'baggage_1', b2: 'baggage_2', fuel: 'fuel', pilot: 'pilot', front: 'front_passenger', rearL: 'rear_left', rearR: 'rear_right' };
    const c = kind === 'bag' ? s.loadPos('bag_' + id, -0.06) : s.anchorPos(AN[id] || id, kind === 'seat' ? 0.25 : 0.05); if (!c) return null;
    const q = s.project(c);
    for (let r = 0; r <= 90; r += 3) for (let a = 0; a < 24; a++) {
      const x = q.x + r * Math.cos((a * Math.PI) / 12), y = q.y + r * Math.sin((a * Math.PI) / 12), h = s.pickAt(x, y), el = document.elementFromPoint(x, y);
      if (h && h.kind === kind && h.id === id && el && el.tagName === 'CANVAS') return [x, y];
      if (r === 0) break;
    }
    return null;
  }, [kind, id]);
  const clickModel = async (kind, id) => { const at = await modelPoint(kind, id); if (!at) return false; await p.mouse.click(at[0], at[1]); await p.waitForTimeout(250); return true; };
  const setRange = (sel, v) => p.$eval(sel, (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, v);
  const cur = () => p.evaluate(() => { const c = __wb.cur; return c ? { L: c.L.id, si: c.si, k: c.step.k, done: !!c.st.done, right: !!c.st.right } : null; });
  const doneOf = (L) => p.evaluate((L) => __wb.store.lessons?.[L]?.done || [], L);
  return { settle, ready, modelPoint, clickModel, setRange, cur, doneOf };
}

(async () => {
  // ================================================================ 1. the course page leads to Section 5
  if (part(1)) {
    const keep = { cookies: [], origins: [{ origin: 'http://site.test', localStorage: [{ name: KEY, value: JSON.stringify({ lessons: { arm: { done: [0, 1, 2], at: 3 } } }) }] }] };
    const { b, p, errs } = await open({ url: 'index.html#/', keep });
    await p.waitForSelector('.outline li', { timeout: 60000 });
    const rows = await p.$$eval('.outline li', (ls) => ls.map((l) => ({ t: l.querySelector('b')?.textContent, s: l.querySelector('.os')?.textContent, open: l.classList.contains('open') })));
    ok(rows[4].t === 'Weight, balance, and performance' && rows[4].open, `Section 5 is listed fifth and open (“${rows[4].t}”)`);
    ok(rows[4].s === '3 of 63 Study steps', `Section 5 shows saved Study progress (“${rows[4].s}”)`);
    // normal course navigation: Section 4, then its "Next"
    await p.goto('http://site.test/index.html#/course/4'); await p.waitForSelector('#start-systems');
    ok((await p.getAttribute('.sec-nav-next', 'href')) === 'course/performance/', 'Section 4 “Next” opens Section 5');
    await p.click('.sec-nav-next'); await p.waitForSelector('#start-performance');
    ok(/Section 5/.test(await p.textContent('.crumbs')), 'Section 5 page is numbered 5');
    ok((await p.getAttribute('#start-performance', 'href')) === 'performance/#study', 'Section 5 page links to performance/');
    ok((await p.getAttribute('.sec-nav-prev', 'href')) === 'course/systems/', 'Section 5 “Previous” goes to Section 4');
    const nx = await p.textContent('.sec-nav-next');
    // Section 6 was built on Dec 7: "Next" now opens it
    ok(/Section 6/.test(nx) && /Weather/.test(nx) && !/Coming later/.test(nx) && (await p.getAttribute('.sec-nav-next', 'href')) === 'course/weather/', `Section 5 “Next” opens Section 6, now built: “${nx.replace(/\s+/g, ' ')}”`);
    ok(/3 of 63/.test(await p.textContent('.step3[data-step=study]')), 'Section 5 page repeats the saved progress');
    await shot(p, 'course');
    await p.goto('http://site.test/performance/');
    const h = helpers(p); await h.ready(); await h.settle(800);
    ok(await p.isVisible('#start [data-go=study]') && await p.isVisible('#start [data-go=test]'), 'the link opens Section 5 beside the parked Cessna, with Study and Test');
    ok(/3 of 63 steps done/.test(await p.textContent('#start [data-go=study]')), 'the page reads the same saved progress');
    await shot(p, 'start');
    errsAll.push(...errs); await b.close();
  }

  // Parts 2 to 4 share one page
  if (part(2) || part(3) || part(4)) {
    const { b, p, errs } = await open({ url: 'performance/', w: 1280, h: 800 });
    const h = helpers(p); await h.ready(); await h.settle(800);

    // ================================================================ 2. Study: every step, as a student
    if (part(2)) {
      await p.click('#start [data-go=study]');
      await p.waitForSelector('#panel .lessons');
      ok((await p.$$('#panel .lessons li')).length === 9, 'Study lists 9 skills');
      await p.click(`#panel [data-open=${process.env.FROM || 'arm'}]`); await h.settle();   // FROM=landing: only from that skill on
      const stepFails = [], worked = { lines: 0, lit: 0 }, firsts = {};
      let walked = 0, typedKept = null, solo = { fresh: 0, n: 0 };
      for (;;) {
        const s = await p.evaluate(() => { const c = __wb.cur, s = c.step; return { L: c.L.id, si: c.si, k: s.k, n: s.calc ? s.calc.length : 0, task: !!s.task, oks: s.choices ? s.choices.map((x) => !!x.ok) : null, right: s.right || null, last: c.si + 1 >= c.L.steps.length, lastL: c.L.n === __wb.LESSONS.length }; });
        const tag = `${s.L}/${s.si}`;
        if (s.k === 'worked') {
          let prev = await p.evaluate(() => document.querySelector('#dock').innerHTML + document.querySelector('#labels').innerHTML), prevFrom = null;
          for (let k = 0; k < s.n; k++) {
            await p.click(`#panel [data-calc="${k}"]`); await p.waitForTimeout(120);
            if (s.L === 'takeoff' && s.si === 1 && k === 2) firsts.trace = { mid: await p.evaluate(() => ({ rows: document.querySelectorAll('#dock .ptab tbody tr.used').length, cols: document.querySelectorAll('#dock .ptab thead th.used').length, hit: document.querySelectorAll('#dock .ptab td.hit, #dock .ptab td.right').length, marks: document.querySelectorAll('#dock svg.rwysvg .mk').length })) };
            const e = await p.evaluate((k) => ({ from: __wb.cur.step.calc[k].from || null, emph: __wb.W.emph, html: document.querySelector('#dock').innerHTML + document.querySelector('#labels').innerHTML }), k);
            if (e.from && e.from !== prevFrom) { worked.lines++; if (e.emph === e.from && e.html !== prev) worked.lit++; else stepFails.push(`${tag} line ${k + 1} (${e.from}) lit nothing`); }
            prev = e.html; prevFrom = e.from;
          }
          if (s.L === 'shift' && s.si === 1) { await h.settle(); await shot(p, 'study-shift-worked'); }
          if (s.L === 'takeoff' && s.si === 1) { await h.settle(); await shot(p, 'example-chart-runway'); firsts.trace = { ...(firsts.trace || {}), end: await p.evaluate(() => ({ right: document.querySelectorAll('#dock .ptab td.right').length, hit: document.querySelectorAll('#dock .ptab td.hit').length, marks: document.querySelectorAll('#dock svg.rwysvg .mk').length })) }; }
        } else if (s.k === 'guided' || s.k === 'solo') {
          const ask0 = await p.textContent('#panel .ask p');
          if (s.k === 'solo') {
            // fresh values: the question, the loading or the conditions change (some asks keep their words and change the airplane)
            const gen = () => p.evaluate(() => { const g = __wb.cur.st.gen; return JSON.stringify([g.ask, g.ans, g.setup.S ? g.setup.S() : null, g.setup.P || null]); });
            solo.n++; const g0 = await gen(); let g1 = g0; for (let t = 0; t < 3 && g1 === g0; t++) { await p.click('#panel [data-act=fresh]'); g1 = await gen(); } if (g1 !== g0) solo.fresh++;
          }
          const ans = await p.evaluate(() => { const c = __wb.cur, s = c.step; return s.k === 'solo' ? c.st.gen.ans : s.ans(__wb.X); });
          if (s.k === 'guided') {
            await p.fill('#ans', String(Math.round(ans * 1.6 + 37))); await p.press('#ans', 'Enter');
            const v = await p.textContent('#panel .verdict'); const clues = (await p.$$('#panel .qc-clue li')).length;
            if (!/Not quite/.test(v) || clues < 1) stepFails.push(`${tag}: a wrong answer gave “${v}” and ${clues} clue(s)`);
            if (!firsts.guided) { firsts.guided = { v, clues }; await shot(p, 'study-guided-clue'); }
            // the handbook drawer opens over the panel and closing it keeps what was typed
            if (typedKept == null) { await p.fill('#ans', '12.5'); await p.click('#panel [data-act=book]'); await p.waitForSelector('#book:not([hidden]) .bb'); await p.fill('#book input[type=search]', 'baggage'); await p.waitForTimeout(500); await p.click('#book [data-bk=close]'); typedKept = (await p.inputValue('#ans')) === '12.5' && (await p.evaluate(() => __wb.cur.st.typed)) === '12.5'; }
          }
          await p.fill('#ans', String(+ans.toFixed(4))); await p.press('#ans', 'Enter');
          const v2 = await p.textContent('#panel .verdict');
          if (!/^Right/.test(v2)) stepFails.push(`${tag}: the right answer ${ans} gave “${v2}”`);
          if (!(await p.$('#panel .qc-sol li'))) stepFails.push(`${tag}: no worked solution after the right answer`);
        } else if (s.k === 'predict') {
          const okIdx = s.oks.indexOf(true), wrongIdx = s.oks.indexOf(false);
          const pick = s.L === 'shift' ? wrongIdx : okIdx; // one wrong prediction, to see the comparison
          await p.click(`#panel [data-pred="${pick}"]`);
          if (tag === 'shift/0') {
            const before = await p.evaluate(() => ({ w: __wb.X.c.takeoff.w, cg: __wb.X.c.takeoff.cg }));
            const okBag = await h.clickModel('bag', 'duffel');
            const bagSel = await p.evaluate(() => __wb.W.bagSel);
            await p.click('#labels .lbl.b1');
            await h.settle(400);
            const after = await p.evaluate(() => ({ w: __wb.X.c.takeoff.w, cg: __wb.X.c.takeoff.cg, ok: __wb.X.c.ok, at: __wb.S ? null : __wb.W.S.bags.find((b) => b.id === 'duffel').at, prev: !!document.querySelector('#dock .envsvg [data-ev="point:prev"], #dock .envsvg .prev'), chg: document.querySelectorAll('#dock .wst .chg').length, done: __wb.cur.st.done }));
            ok(okBag && bagSel === 'duffel', 'clicking the duffel on the airplane picks it up');
            ok(after.at === 'b1' && after.done, 'clicking Area 1 then puts it there, and the step is done');
            ok(before.w === 2451 && after.w === 2451, `moving the bag keeps the weight: ${before.w} lb before, ${after.w} lb after`);
            ok(near(before.cg, 47.6, 0.01) && near(after.cg, 47.02, 0.01) && after.ok && before.cg > 47.3, `the CG moves from ${before.cg.toFixed(2)} in (outside) to ${after.cg.toFixed(2)} in, inside, and every check passes`);
            ok(after.prev && after.chg >= 2, `the graph keeps a hollow “Before” point and the worksheet crosses out the changed values (${after.chg})`);
            ok(/What happened:/.test(await p.textContent('#panel')), 'a wrong prediction is compared with what happened');
            await shot(p, 'example-bag-move');
          } else if (tag === 'takeoff/7') {
            await p.fill('#ec-oat', '35'); await h.settle();
            const chg = await p.evaluate(() => ({ cond: [...document.querySelectorAll('#dock .ci.chg')].map((e) => e.dataset.k), faint: document.querySelectorAll('#dock svg.rwysvg .faint').length, note: /Faint markers: before/.test(document.querySelector('#dock').textContent) }));
            ok(chg.cond.includes('cond:oat') && chg.cond.includes('cond:da') && !chg.cond.includes('cond:pa') && chg.faint >= 1 && chg.note, `cool to hot: the temperature and density altitude are marked as changed, pressure altitude is not, and the runway keeps faint “before” marks (${JSON.stringify(chg)})`);
            await shot(p, 'study-cool-hot');
          } else if (tag === 'decide/1') {
            await p.focus('#ed-fuel'); for (let k = 0; k < 10; k++) await p.keyboard.press('ArrowLeft');
            const f = await p.evaluate(() => __wb.W.S.fuelGal);
            // key presses within 1.5 seconds are one step for Undo; on a busy machine they can come slower, then it takes more than one
            let f2 = f, steps = 0; while (f2 < 24 && steps < 10) { await p.click('#panel [data-act=undo]'); steps++; f2 = await p.evaluate(() => __wb.W.S.fuelGal); }
            ok(f === 14 && f2 === 24, `less fuel: the slider takes it to ${f} gal by keyboard, Undo brings back ${f2} gal (${steps} step${steps > 1 ? 's' : ''})`);
          } else stepFails.push(`${tag}: no action written for this prediction`);
        } else if (s.k === 'see' && s.task) {
          if (tag === 'arm/0') { await p.click('#labels .lbl.b2'); const sel = await p.evaluate(() => ({ W: __wb.W.sel, row: document.querySelector('#dock .wst tr.sel')?.dataset.st, lbl: !!document.querySelector('#labels .lbl.b2.sel') })); ok(sel.W === 'b2' && sel.row === 'b2' && sel.lbl, 'selecting Area 2 on the airplane highlights its label and its worksheet row'); }
          else if (tag === 'shift/4') { await h.setRange('#ed-burn', 25.5); const c = await p.evaluate(() => ({ to: __wb.X.c.takeoff, ld: __wb.X.c.landing, pt: !!document.querySelector('#dock [data-ev="point:landing"]') })); ok(c.to.w - c.ld.w === 153 && c.pt, `fuel used 25.5 gal: the landing point appears, 153 lb below takeoff (${c.ld.w} lb at ${c.ld.cg.toFixed(2)} in)`); await shot(p, 'study-departure-arrival'); }
          else if (tag === 'faa/0') { await h.setRange('#ew-from', 90); const c = await p.evaluate(() => ({ tag: document.querySelector('#dock .xwg .tag.sel')?.dataset.a, say: document.querySelector('#dock [data-pane=xw]').textContent, out: document.querySelector('#o-wfrom').textContent })); ok(c.tag === '90' && /Crosswind: about 20 knots\. Headwind: about 0 knots\./.test(c.say) && c.out === '090', `the wind slider turns the wind on both pictures: 90 degrees off, 20 knots from the side, 0 along the runway (${c.out})`); await shot(p, 'study-crosswind-chart'); }
          else if (tag === 'landing/4') await p.fill('#ec-wind', '-4');
          else if (tag === 'decide/2') { const w0 = await p.evaluate(() => __wb.X.c.takeoff.w); await p.click('#panel [data-bagat="duffel:b1"]'); const c = await p.evaluate(() => ({ w: __wb.X.c.takeoff.w, ok: __wb.X.c.ok })); ok(c.ok && c.w === w0, `the departure decision: the fix keeps ${c.w} lb and passes every check`); }
          else if (tag === 'decide/6') { await p.fill('#ec-oat', '10'); const c = await p.evaluate(() => ({ fits: __wb.X.p.fits, need: __wb.X.p.need, rwy: __wb.P ? 0 : __wb.W.P.rwy })); ok(c.fits, `a cool morning (10 °C) makes the distance with margin fit (${Math.round(c.need || 0)} ft of ${c.rwy} ft)`); }
          else stepFails.push(`${tag}: no action written for this task`);
        } else if (s.k === 'judge') {
          const wrongIdx = s.oks.indexOf(false), okIdx = s.oks.indexOf(true);
          if (wrongIdx >= 0) { await p.click(`#panel [data-judge="${wrongIdx}"]`); if (!(await p.$(`#panel [data-judge="${wrongIdx}"].wrong`))) stepFails.push(`${tag}: a wrong choice was not marked`); }
          if (tag === 'decide/8') { await p.focus(`#panel [data-judge="${okIdx}"]`); await p.keyboard.press('Enter'); }
          else await p.click(`#panel [data-judge="${okIdx}"]`);
        } else if (s.k === 'evidence') {
          const wrong = ['row:front', 'row:empty', 'row:fuel'].find((x) => !s.right.includes(x));
          await p.click(`#dock [data-ev="${wrong}"]`);
          if (!(await p.$('#panel .verdict.no'))) stepFails.push(`${tag}: a wrong piece of evidence (${wrong}) was not answered`);
          if (tag === 'sheet/5') { await p.focus(`#dock [data-ev="${s.right[0]}"]`); await p.keyboard.press('Enter'); } // keyboard: Tab to a row, Enter
          else await p.click(`#dock [data-ev="${s.right[0]}"]`);
          if (tag === 'sheet/6') { await h.settle(); await shot(p, 'study-evidence-point'); }
        }
        await p.waitForTimeout(150);
        const done = (await h.doneOf(s.L)).includes(s.si);
        if (!done) stepFails.push(`${tag} (${s.k}) was not marked done`);
        walked++;
        if (s.last && s.lastL) break;
        await p.click('#panel [data-act=next]'); await h.settle(150);
      }
      ok(walked === 63, `Study walked every step: ${walked} of 63`);
      ok(!stepFails.length, `every step done the way a student does it${stepFails.length ? ': ' + stepFails.join('; ') : ''}`);
      ok(worked.lines > 30 && worked.lit === worked.lines, `worked examples: every number lights up where it comes from (${worked.lit} of ${worked.lines} lines)`);
      ok(firsts.guided && /Not quite/.test(firsts.guided.v) && firsts.guided.clues === 1, 'a wrong guided answer says which way it is off and gives a clue');
      ok(solo.n === 9 && solo.fresh === 9, `each independent attempt offers fresh values (${solo.fresh} of ${solo.n})`);
      ok(typedKept === true, 'opening the handbook and searching it keeps the typed answer');
      const tr = firsts.trace || {};
      ok(tr.mid && tr.mid.rows === 1 && tr.mid.cols >= 1 && tr.mid.hit === 0 && tr.mid.marks === 0 && tr.end && tr.end.right === 2 && tr.end.hit >= 1 && tr.end.marks >= 2, `the takeoff table is traced step by step: row and column first with no answer yet (${JSON.stringify(tr.mid)}), then the cells and the runway marks (${JSON.stringify(tr.end)})`);
      const total = await p.evaluate(() => Object.values(__wb.store.lessons).reduce((s, x) => s + x.done.length, 0));
      ok(total === 63, `progress saved: ${total} of 63 steps`);
      await p.click('#panel [data-act=next]'); await h.settle();
      ok(await p.evaluate(() => __wb.mode === 'menu'), 'finishing the last skill returns to the list of skills');
      await p.reload(); await h.ready(); await h.settle(500);
      ok(await p.evaluate(() => __wb.mode === 'study' && __wb.cur.L.id === 'decide' && __wb.cur.si === 8), 'a reload reopens the last Study step');
      await p.evaluate(() => __wb.go('')); await h.settle(300);
      ok(/63 of 63 steps done/.test(await p.textContent('#start [data-go=study]')), 'after a reload the start card still shows 63 of 63');
    }

    // ================================================================ 3. Test: all 50 through the page
    if (part(3)) {
      await p.click('#start [data-go=test]'); await p.waitForSelector('#panel [data-act=tfull]');
      await p.click('#panel [data-act=tfull]'); await h.settle();
      const run1 = await p.evaluate(() => __wb.store.run.ids.slice());
      const groups = {}; for (const id of run1) groups[id.slice(0, 3)] = (groups[id.slice(0, 3)] || 0) + 1;
      ok(run1.length === 50 && new Set(run1).size === 50, `a full run has 50 questions, none repeated (${new Set(run1).size} unique)`);
      ok(Object.entries(COUNTS).every(([g, n]) => groups[g] === n), `group counts 6/9/6/7/8/5/5/4: ${Object.keys(COUNTS).map((g) => groups[g]).join('/')}`);
      const WRONG = new Set(['WB5-04', 'WB5-02', 'WB2-04']); let wrongChoice = null;
      const seen = [], qFails = [], hiddenFails = [];
      let reloaded = false, bookKept = null, kbEnv = false, kbChoice = false, hotClicked = false, fb = {};
      for (let n = 0; n < 50; n++) {
        const q = await p.evaluate(() => { const t = __wb.test, a = t.q.a; return { id: t.q.id, i: __wb.store.run.i, kind: a.kind, on: a.on || null, multi: !!a.multi, opts: a.options ? a.options.map((o) => ({ id: o.id, label: o.label })) : null, right: a.right ?? null, v: a.v, cg: a.cg, w: a.w, ci: a.i, cj: a.j, cc: a.c, okIdx: a.choices ? a.choices.findIndex((c) => c.ok) : -1, order: t.order, study: t.q.study, hide: __wb.W.hide }; });
        seen.push(q.id);
        // before answering: the computed things are hidden
        const pre = await p.evaluate(() => { const a = __wb.test.q.a, c = __wb.X.c, to = !!document.querySelector('#dock .envsvg [data-ev="point:takeoff"]'), givesAnswer = a.kind === 'env' && Math.abs(c.takeoff.cg - a.cg) <= a.tolCG && Math.abs(c.takeoff.w - a.w) <= a.tolW; return { trace: document.querySelectorAll('#dock .steps-list li, #dock .ptab td.hit').length, pt: (to && givesAnswer) || !!document.querySelector('#dock .envsvg [data-ev="point:landing"], #dock .envsvg [data-ev="point:answer"]'), res: !!document.querySelector('#panel .qc-res') }; });
        if (pre.res) hiddenFails.push(`${q.id}: result shown before answering`);
        if (pre.trace) hiddenFails.push(`${q.id}: table trace shown before answering`);
        if (q.kind === 'env' && pre.pt) hiddenFails.push(`${q.id}: the computed point is drawn before answering`);
        // reload in the middle of the run: the same question comes back
        if (n === 20 && !reloaded) {
          reloaded = true; await p.reload(); await h.ready(); await h.settle(300);
          const t = await p.textContent('#panel [data-act=tresume]');
          ok(new RegExp(`Continue: question ${q.i + 1} of 50`).test(t), `after a reload the Test page offers to continue (“${t.trim()}”)`);
          await p.click('#panel [data-act=tresume]'); await h.settle();
          const back = await p.evaluate(() => ({ id: __wb.test.q.id, ids: __wb.store.run.ids.join() }));
          ok(back.id === q.id && back.ids === run1.join(), `the run resumes on the same question (${back.id}) in the same order`);
        }
        const wrong = WRONG.has(q.id) || (q.kind === 'choice' && !wrongChoice && (wrongChoice = q.id));
        if (q.kind === 'num') {
          let v = q.v;
          if (q.id === 'WB5-04') v = 1300; // the interpolated ground roll: the wrong distance
          await p.fill('#tans', String(+(+v).toFixed(4)));
          if (bookKept == null) { await p.click('#panel [data-act=book]'); await p.waitForSelector('#book:not([hidden])'); await p.click('#book [data-toc]'); await p.keyboard.press('Escape'); bookKept = (await p.inputValue('#tans')) === String(+(+v).toFixed(4)) && await p.isHidden('#book'); }
          await p.press('#tans', 'Enter');
        } else if (q.kind === 'choice') {
          const target = wrong ? q.order.find((k) => k !== q.okIdx) : q.okIdx, letter = 'abcd'[q.order.indexOf(target)];
          await p.keyboard.press(letter); kbChoice = true;
        } else if (q.kind === 'env') {
          const tgt = q.id === 'WB2-04' ? { cg: q.cg + 1.5, w: q.w } : { cg: q.cg, w: q.w };
          if (!kbEnv && q.id !== 'WB2-04') {
            // keyboard: Tab to the graph, arrows (Shift for bigger steps), Enter
            await p.focus('#dock .envwrap');
            let c = await p.evaluate(() => __wb.W.cursor || { cg: 41, w: 2200 });
            for (let g = 0; g < 200 && (Math.abs(c.cg - tgt.cg) > 0.06 || Math.abs(c.w - tgt.w) > 6); g++) {
              const dc = tgt.cg - c.cg, dw = tgt.w - c.w;
              if (Math.abs(dc) > 0.06) await p.keyboard.press((Math.abs(dc) >= 0.5 ? 'Shift+' : '') + (dc > 0 ? 'ArrowRight' : 'ArrowLeft'));
              else await p.keyboard.press((Math.abs(dw) >= 50 ? 'Shift+' : '') + (dw > 0 ? 'ArrowUp' : 'ArrowDown'));
              c = await p.evaluate(() => __wb.W.cursor);
            }
            await p.keyboard.press('Enter'); kbEnv = true;
          } else {
            const at = await p.evaluate(([cg, w]) => { const svg = document.querySelector('#dock svg.envsvg'), [x, y] = __wb.envXY(__wb.W.envMode, cg, w), pt = svg.createSVGPoint(); pt.x = x; pt.y = y; const s = pt.matrixTransform(svg.getScreenCTM()); return [s.x, s.y]; }, [tgt.cg, tgt.w]);
            await p.mouse.click(at[0], at[1]);
          }
          await p.click('#panel [data-act=submit]');
        } else if (q.kind === 'pick') {
          const right = [].concat(q.right);
          if (q.on === 'hot') {
            const label = q.opts.find((o) => o.id === right[0]).label;
            const btn = p.locator('#labels button.lbl', { hasText: new RegExp(`^${label}$`) }).first();
            if (await btn.isVisible().catch(() => false)) { await btn.click(); hotClicked = true; } else await p.click(`#panel [data-tpick="${right[0]}"]`);
          } else if (q.on === 'cond') { for (const r of right) await p.click(`#dock .ci[data-ev="${r}"]`); }
          else await p.click(`#dock [data-ev="${right[0]}"]`);
          if (q.multi) await p.click('#panel [data-act=submit]'); // one thing on the picture: the click is the answer
        } else if (q.kind === 'cell') {
          const cell = q.id === 'WB5-02' ? [q.ci, q.cj, 1] : [q.ci, q.cj, q.cc]; // WB5-02 wrong: the total instead of the ground roll
          await p.click(`#dock [data-cell="${cell.join(',')}"]`);
          await p.click('#panel [data-act=submit]');
        }
        await p.waitForSelector('#panel .qc-res', { timeout: 20000 }).catch(() => {});
        const r = await p.evaluate((id) => ({ ans: __wb.store.run.ans[id], verdict: document.querySelector('#panel .qc-res .verdict')?.className || '', sol: document.querySelectorAll('#panel .qc-sol li, #panel .qc-why').length, ref: document.querySelector('#panel .qc-learn [data-ref]')?.dataset.ref, fb: document.querySelector('#panel .qc-res')?.textContent || '', right: document.querySelectorAll('#dock td.right').length, wrong: document.querySelectorAll('#dock td.wrong').length, pt: !!document.querySelector('#dock .envsvg [data-ev="point:takeoff"], #dock .envsvg .ans, #dock .envsvg [data-ev="point:answer"]') }), q.id);
        const expectOk = !wrong;
        if (!r.ans || r.ans.ok !== expectOk) qFails.push(`${q.id} (${q.kind}${q.on ? ':' + q.on : ''}) graded ${r.ans ? r.ans.ok : 'not at all'}, expected ${expectOk}`);
        if (!/(^| )(ok|no)( |$)/.test(r.verdict) || r.sol < 1 || (wrong ? r.ref !== q.study : r.ref)) qFails.push(`${q.id}: feedback incomplete (verdict ${r.verdict}, ${r.sol} solution lines, study link ${r.ref})`);
        if (q.id === 'WB5-04') { fb.dist = r; await h.settle(); await shot(p, 'example-feedback'); }
        if (q.id === 'WB5-02') { fb.cell = r; await shot(p, 'test-cell-wrong'); }
        if (q.id === 'WB2-04') { fb.env = r; await shot(p, 'test-env-wrong'); }
        if (q.id === 'WB1-01') { await h.settle(); await shot(p, 'test-datum'); }
        if (q.id === 'WB3-01') await shot(p, 'test-arrows');
        if (q.id === 'WB5-08') await shot(p, 'test-runway-marks');
        await p.click('#panel [data-act=tnext]'); await h.settle(100);
      }
      ok(seen.length === 50 && new Set(seen).size === 50, `all 50 questions were shown, each once (${new Set(seen).size})`);
      ok(!hiddenFails.length, `before an answer, computed points, traces and results are hidden${hiddenFails.length ? ': ' + hiddenFails.join('; ') : ''}`);
      ok(!qFails.length, `every question graded as answered through the page, with a solution, and with a Study link after a mistake${qFails.length ? ': ' + qFails.join('; ') : ''}`);
      ok(fb.dist && /ground roll/.test(fb.dist.fb) && fb.dist.right === 4 && fb.dist.wrong === 4, `a wrong distance (1,300 ft, the ground roll) is named and both sets of entries are marked (${fb.dist && fb.dist.right} right, ${fb.dist && fb.dist.wrong} wrong)`);
      ok(fb.cell && fb.cell.right === 1 && fb.cell.wrong === 1 && /ground roll/.test(fb.cell.fb), 'a wrong cell: the chosen cell and the right one are both marked, with the reason');
      ok(fb.env && fb.env.pt && /aft of/.test(fb.env.fb), 'a wrong point: the answer point appears and the miss is described');
      ok(bookKept === true, 'opening the handbook during a question (Escape closes it) keeps the typed answer');
      ok(kbChoice && kbEnv, 'keyboard: letter keys answer written questions; arrows and Enter place a point on the graph');
      ok(hotClicked, 'a hotspot on the airplane answers a picture question');
      await p.waitForSelector('#panel .score');
      const sc = await p.evaluate(() => ({ t: document.querySelector('#panel .score').textContent, best: __wb.store.best, last: __wb.store.lastResult }));
      ok(sc.t === '46 of 50' && near(sc.best.full, 0.92, 1e-9), `results: ${sc.t}, best saved ${sc.best.full}`);
      { const l = await p.evaluate(() => { const e = document.querySelector('.passline'); return e ? [e.dataset.pass, e.textContent.replace(/\s+/g, ' ').trim(), e.querySelector('a[href^="../course/"]')?.getAttribute('href')] : null; }); ok(l && l[0] === '1' && /Section 5 is finished/.test(l[1]), `46 of 50 finishes Section 5 (${l})`); }
      ok(sc.last.miss.length === 4 && ['WB5-04', 'WB5-02', 'WB2-04', wrongChoice].every((id) => sc.last.miss.includes(id)), `the four misses are listed for review (${sc.last.miss.join(', ')})`);
      await shot(p, 'test-results');
      // a review link opens the Study step that teaches it
      const ref = await p.getAttribute('#panel .result-list [data-ref]', 'data-ref');
      await p.click('#panel .result-list [data-ref]'); await h.settle();
      const at = await p.evaluate(() => `${__wb.cur.L.id}/${__wb.cur.si}`);
      ok(at === ref, `a review link opens the Study step that teaches it (${ref})`);
      if (!QUICK) {
        await p.evaluate(() => __wb.go('test')); await p.click('#panel [data-act=tfull]');
        const run2 = await p.evaluate(() => __wb.store.run.ids.slice());
        ok(run2.join() !== run1.join() && new Set(run2).size === 50, 'a second run is shuffled differently');
      }
    }

    // ================================================================ 4. the workspace and the handbook
    if (part(4)) {
      await p.evaluate(() => __wb.go('workspace')); await h.settle();
      await p.fill('#ed-pilot', '185');
      const w1 = await p.evaluate(() => ({ front: __wb.X.c.rows.find((r) => r.id === 'front').w, cell: document.querySelector('#dock .wst tr[data-st="front"]')?.textContent }));
      ok(w1.front === 185 && /185/.test(w1.cell), 'workspace: typing 185 lb for the pilot updates the worksheet');
      await p.click('#panel [data-act=book]'); await p.fill('#book input[type=search]', 'density altitude'); await p.waitForTimeout(600);
      await p.click('#book [data-psg]'); await p.waitForTimeout(200); await shot(p, 'handbook');
      const psg = await p.textContent('#book .ref');
      await p.click('#book [data-bk=close]');
      const w2 = await p.evaluate(() => ({ pilot: __wb.W.S.seats.pilot, v: document.querySelector('#ed-pilot').value }));
      ok(w2.pilot === 185 && w2.v === '185', 'opening, searching and closing the handbook keeps the loading');
      ok(/Pilot’s Handbook|Information Manual|Section|Type Certificate/.test(psg), `a handbook passage names its document and page (“${psg.slice(0, 90)}…”)`);
      // picking a seat on the airplane goes to its input
      const seatOk = await h.clickModel('seat', 'rearL');
      const fo = await p.evaluate(() => document.activeElement?.id);
      ok(seatOk && fo === 'ed-rearL', `clicking a rear passenger on the airplane puts the cursor in that seat’s weight (${fo})`);
      await p.click('#panel [data-act=undo]');
      ok(await p.evaluate(() => __wb.W.S.seats.pilot === 160), 'Undo takes the pilot back to 160 lb');
      // keep the active station, its row and its point in view
      await p.click('#labels .lbl.b2'); await h.settle();
      const vis = await p.evaluate(() => { const r = document.querySelector('#dock .wst tr.sel'), pn = r?.closest('.pane'), a = r?.getBoundingClientRect(), b = pn?.getBoundingClientRect(), pt = document.querySelector('#dock .envsvg [data-ev="point:takeoff"]')?.getBoundingClientRect(), l = document.querySelector('#labels .lbl.b2.sel'); return { row: !!r && a.top >= b.top - 1 && a.bottom <= b.bottom + 1, pt: !!pt && pt.top >= 0 && pt.bottom <= innerHeight, lbl: !!l && !l.hidden }; });
      ok(vis.row && vis.pt && vis.lbl, `selected station: its label, its worksheet row and the point are all on screen (${JSON.stringify(vis)})`);
      await shot(p, 'workspace');
      await p.reload(); await h.ready(); await h.settle();
      ok(await p.evaluate(() => __wb.W.S.seats.pilot === 160 && __wb.mode === 'ws'), 'the workspace loading is kept after a reload');
    }
    errsAll.push(...errs); await b.close();
  }

  // ================================================================ 6. a phone
  if (part(6)) {
    const { b, p, errs } = await open({ url: 'performance/#workspace', w: 390, h: 844, touch: true });
    const h = helpers(p); await h.ready(); await h.settle(600);
    const m = await p.evaluate(() => { const svg = document.querySelector('#dock svg.envsvg'), r = svg?.getBoundingClientRect(), t = svg?.querySelector('text.tick')?.getBoundingClientRect(); return { over: document.documentElement.scrollWidth - innerWidth, w: r ? r.width : 0, tick: t ? t.height : 0 }; });
    ok(m.over <= 1, `phone: nothing wider than the screen (${m.over} px over)`);
    ok(m.w >= 320 && m.tick >= 9, `phone: the CG graph is ${Math.round(m.w)} px wide with ${m.tick.toFixed(1)} px tick labels`);
    await p.locator('#dock [data-zoom=env]').first().scrollIntoViewIfNeeded(); await shot(p, 'phone-workspace');
    await p.click('#dock [data-zoom=env]'); await p.click('#zoom [data-z=in]');
    const z = await p.evaluate(() => { const s = document.querySelector('#zoom svg')?.getBoundingClientRect(); return s ? s.width : 0; });
    ok(z > m.w, `phone: Enlarge opens the graph larger and + zooms it (${Math.round(z)} px)`);
    await shot(p, 'phone-zoom');
    await p.click('#zoom [data-z=close]');
    if (!QUICK) {
      await p.evaluate(() => { __wb.store.run = { kind: 'full', ids: ['WB5-02', ...__wb.BANK.map((q) => q.id).filter((x) => x !== 'WB5-02')], i: 0, ans: {}, order: {}, started: 1 }; __wb.showQuestion(); }); await h.settle();
      const t = await p.evaluate(() => { const c = document.querySelector('#dock [data-cell="3,2,0"]')?.getBoundingClientRect(); return { w: c ? c.width : 0, h: c ? c.height : 0, over: document.documentElement.scrollWidth - innerWidth }; });
      ok(t.h >= 28 && t.over <= 1, `phone: table cells can be tapped (${Math.round(t.w)} × ${Math.round(t.h)} px) and the page does not scroll sideways`);
      await p.locator('#dock [data-cell="3,2,0"]').scrollIntoViewIfNeeded(); await shot(p, 'phone-test-table');
    }
    errsAll.push(...errs); await b.close();
  }
  report(res, errsAll);
})().catch((e) => { console.error(e); report(res, errsAll); process.exit(1); });
