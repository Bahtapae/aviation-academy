// Section 8, Airspace (airspace/): the 3D airspace and the chart, joined, with the Study and Test screens.
// CHROME=/usr/bin/google-chrome node tests/airspace.cjs   (no server: the site is served through request routing)
// Checks: the page and its 3D view load without errors; every piece button moves both views and fills the card; a pick
// on the chart lights the same shell in 3D, and a click on a shell in 3D lights the same line on the chart; the clock
// turns Aviationary's Class D into a Class E surface area; the TFR switch; the chart by keyboard; the chart laid on the
// land; no WebGL (the chart and the cards still work); the phone layout. Study: the home, a part step by step (looks,
// worked example, a try with clues, a try on your own), progress saved and shown after a reload. Test: every question
// once in a saved shuffled order with shuffled choices, nothing lit until Check, the evidence after it, a reload in the
// middle carries on, the results list what was missed with links to the right Study part, the best score is saved.
// Study and Test on a phone and without WebGL.
const { open, report } = require('./guided-lib.cjs');
const res = [], errs = [];
const ok = (c, m) => res.push((c ? 'ok   ' : 'FAIL ') + m);
const ready = (p) => p.waitForFunction(() => window.__as && __as.ready, null, { timeout: 180000 });
const settled = (p) => p.waitForFunction(() => !__as.st.scene || !__as.st.scene.state().busy, null, { timeout: 120000 });
const chartHl = (p) => p.evaluate(() => [...document.querySelectorAll('#chart svg .hl[data-id]')].map((e) => e.dataset.id).filter((v, i, a) => a.indexOf(v) === i));
const sstep = (p) => p.evaluate(() => __as.study.step());
const tst = (p) => p.evaluate(() => __as.test.state());
const hl3 = (p) => p.evaluate(() => __as.st.scene ? __as.st.scene.state().highlight : __as.st.sel);
const shown = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); return !!e && !e.closest('[hidden]') && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0; }, sel);
const saved = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('aviation-academy-airspace-v1') || 'null'));
const near = (a, b) => a && b && Math.abs(a.x - b.x) < 0.05 && Math.abs(a.y - b.y) < 0.05 && Math.abs(a.alt - b.alt) < 5;

// ONLY=explore,nogl,sizes,study,test,phone,nogl2 runs just those blocks
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null, want = (k) => !ONLY || ONLY.includes(k);
(async () => {
  if (want('explore')) { // desktop
    const { b, p, errs: e } = await open({ w: 1440, h: 900, url: 'airspace/' });
    await ready(p);
    ok(!(await p.evaluate(() => __as.no3d)), '3D view built');
    ok(await p.evaluate(() => document.querySelectorAll('#chart svg.as-chart').length === 1 && document.querySelectorAll('#chart svg.as-chart .hit[data-id]').length >= 15), 'chart drawn, with a hit line per airspace piece');
    ok(await p.evaluate(() => /One region, two ways/.test(document.querySelector('#info').textContent)), 'card starts with how to use it');
    // every piece: both views move, the card shows its airspace
    const pieces = await p.evaluate(() => [...document.querySelectorAll('#pieces button')].map((b) => b.dataset.piece));
    ok(pieces.length === 8, `8 piece buttons (${pieces.length})`);
    for (const id of pieces) {
      const before = await p.evaluate(() => JSON.stringify(__as.chart.view));
      await p.click(`#pieces button[data-piece="${id}"]`); await settled(p); await p.waitForTimeout(900);
      const s = await p.evaluate(() => ({ view: __as.st.scene.state().view, sel: __as.st.sel, card: document.querySelector('#info h2').textContent, x: JSON.stringify(__as.chart.view), hash: location.hash }));
      ok(s.view === id && (id === 'all' || s.hash === '#' + id), `piece ${id}: 3D view ${s.view}, address ${s.hash || '(none)'}`);
      ok(id === 'all' ? /One region/.test(s.card) : !!s.sel && s.card.length > 3, `piece ${id}: card "${s.card}"`);
      if (id !== 'all' && id !== 'a') ok(s.x !== before || id === pieces[0], `piece ${id}: chart moved`);
    }
    // chart -> 3D
    await p.click('#pieces button[data-piece="all"]'); await settled(p);
    await p.evaluate(() => { const h = document.querySelector('#chart svg [data-id="c-shelf"].hit'); h.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
    let s = await p.evaluate(() => ({ sel: __as.st.sel, hl: __as.st.scene.state().highlight, card: document.querySelector('#info h2').textContent }));
    ok(s.sel === 'c-shelf' && s.hl === 'c-shelf' && /Class C, shelf/.test(s.card), `chart pick c-shelf -> 3D highlight ${s.hl}, card "${s.card}"`);
    ok((await chartHl(p)).includes('c-shelf'), 'chart line c-shelf lit');
    // 3D -> chart: click the middle of Aviationary's Class D shell
    await p.click('#pieces button[data-piece="d"]'); await settled(p); await p.waitForTimeout(600);
    await p.evaluate(() => __as.select(null));
    const pt = await p.evaluate(() => { const r = document.querySelector('#c').getBoundingClientRect(), q = __as.st.scene.project(-2.2, -2.4, 2600); return { x: r.left + q.x, y: r.top + q.y, v: q.visible }; });
    await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(500);
    s = await p.evaluate(() => ({ sel: __as.st.sel, hl: __as.st.scene.state().highlight }));
    ok(s.sel === 'd-xyz', `3D click on the Class D shell picks ${s.sel}`);
    ok((await chartHl(p)).includes('d-xyz'), 'chart line d-xyz lit after the 3D pick');
    // a drag is not a pick
    await p.evaluate(() => __as.select('b'));
    await p.mouse.move(pt.x, pt.y); await p.mouse.down(); await p.mouse.move(pt.x + 120, pt.y + 30, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(400);
    ok(await p.evaluate(() => __as.st.sel === 'b'), 'a drag does not change the pick');
    // the clock
    await p.click('#t-night'); await p.waitForTimeout(400);
    s = await p.evaluate(() => ({ tower: __as.st.scene.state().tower, card: document.querySelector('#info h2').textContent, txt: document.querySelector('#info').textContent }));
    ok(s.tower === false && /Class E surface area/.test(s.card) && /No clearance and no radio contact/.test(s.txt), `11 PM: tower closed, card "${s.card}"`);
    await p.click('#t-day'); await p.waitForTimeout(300);
    s = await p.evaluate(() => ({ tower: __as.st.scene.state().tower, card: document.querySelector('#info h2').textContent }));
    ok(s.tower === true && s.card === 'Aviationary Class D', `10 AM: tower open, card "${s.card}"`);
    // the TFR (the TFR view switched it on earlier: start from off)
    if (await p.evaluate(() => __as.st.tfr)) { await p.click('#tfr'); await p.waitForTimeout(300); }
    ok(!(await p.evaluate(() => __as.st.scene.state().tfr || document.querySelector('#chart svg g.as-el[data-id="tfr-fire"]').style.display !== 'none')), 'TFR off');
    await p.click('#tfr'); await p.waitForTimeout(300);
    s = await p.evaluate(() => ({ t: __as.st.scene.state().tfr, chart: document.querySelector('#chart svg g.as-el[data-id="tfr-fire"]').style.display !== 'none', lbl: document.querySelector('#tfr').textContent }));
    ok(s.t && s.chart && s.lbl === 'Hide the TFR', 'TFR shown in 3D and on the chart');
    await p.click('#tfr'); await p.waitForTimeout(300);
    ok(!(await p.evaluate(() => __as.st.scene.state().tfr)), 'TFR hidden again');
    // keyboard on the chart
    await p.evaluate(() => __as.select(null));
    await p.focus('#chart svg [data-id="p-901"].hit'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
    s = await p.evaluate(() => ({ sel: __as.st.sel, hl: __as.st.scene.state().highlight }));
    ok(s.sel === 'p-901' && s.hl === 'p-901', `Enter on the chart's P-901 picks it in both (${s.sel}/${s.hl})`);
    // the chart laid on the land
    await p.click('#drape'); await p.waitForFunction(() => !document.querySelector('#drape').disabled, null, { timeout: 120000 }); await p.waitForTimeout(800);
    ok(await p.evaluate(() => document.querySelector('#drape').getAttribute('aria-pressed') === 'true'), 'chart laid on the land');
    await p.click('#drape'); await p.waitForTimeout(400);
    // card sources are real links
    await p.evaluate(() => __as.select('b-shelf1'));
    const links = await p.evaluate(() => [...document.querySelectorAll('#info .srcs a')].map((a) => a.href));
    ok(links.length >= 2 && links.every((h) => /^https:\/\/www\.(faa\.gov|ecfr\.gov)\//.test(h)), `card sources are FAA/eCFR links (${links.length})`);
    errs.push(...e); await b.close();
  }
  if (want('nogl')) { // no WebGL: the chart and the cards still work
    const { b, p, errs: e } = await open({ w: 1280, h: 800, url: 'about:blank' });
    await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
    await p.goto('http://site.test/airspace/#c'); await ready(p);
    const s = await p.evaluate(() => ({ no3d: document.body.classList.contains('no3d'), fb: getComputedStyle(document.querySelector('#fallback')).display, card: document.querySelector('#info h2').textContent }));
    ok(s.no3d && s.fb !== 'none' && /Class C/.test(s.card), `no WebGL: chart page with the message, card "${s.card}"`);
    await p.evaluate(() => document.querySelector('#chart svg [data-id="r-9001"].hit').dispatchEvent(new MouseEvent('click', { bubbles: true })));
    ok(await p.evaluate(() => /Restricted area R-9001/.test(document.querySelector('#info h2').textContent)), 'no WebGL: a chart pick fills the card');
    errs.push(...e.filter((x) => !/WebGL|webgl/.test(x))); await b.close();
  }
  if (want('sizes')) for (const [w, h] of [[390, 844], [360, 740], [820, 1180]]) { // phone and tablet
    const { b, p, errs: e } = await open({ w, h, url: 'airspace/#b', touch: true });
    await ready(p); await settled(p);
    const s = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, stage: document.querySelector('#stage').getBoundingClientRect().height, top: document.querySelector('#title').getBoundingClientRect().bottom, stageTop: document.querySelector('#stage').getBoundingClientRect().top, chartW: document.querySelector('#chart').getBoundingClientRect().width }));
    ok(s.over <= 0, `${w}x${h}: no sideways scroll (${s.over})`);
    ok(s.stage > 300 && s.top <= s.stageTop + 1, `${w}x${h}: title above a ${Math.round(s.stage)} px 3D view`);
    ok(s.chartW >= w - 40, `${w}x${h}: chart ${Math.round(s.chartW)} px wide`);
    const tp = await p.evaluate(() => { const h = document.querySelector('#chart svg [data-id="b-shelf2"].hit'); h.dispatchEvent(new MouseEvent('click', { bubbles: true })); return [__as.st.sel, __as.st.scene && __as.st.scene.state().highlight]; });
    ok(tp[0] === 'b-shelf2' && tp[1] === 'b-shelf2', `${w}x${h}: tap a chart line, 3D follows`);
    errs.push(...e); await b.close();
  }

  if (want('study')) { // Study, on a desktop
    const { b, p, errs: e } = await open({ w: 1440, h: 900, url: 'airspace/#study' });
    await ready(p); await settled(p);
    const P = await p.evaluate(() => __as.store && JSON.parse(JSON.stringify({ n: document.querySelectorAll('#panel .part').length })));
    let s = await p.evaluate(() => ({ mode: __as.mode, cur: document.querySelector('#modes [aria-current="page"]')?.dataset.mode, h2: document.querySelector('#panel h2')?.textContent, kick: document.querySelector('#title .kick').textContent }));
    ok(s.mode === 'study' && s.cur === 'study' && /part at a time/.test(s.h2), `#study opens the Study home ("${s.h2}")`);
    ok(s.kick === 'Section 8', `kicker "${s.kick}"`);
    ok(await shown(p, '#panel') && !(await shown(p, '#info')) && !(await shown(p, '#pieces')) && !(await shown(p, '#t-day')) && !(await shown(p, '#tfr')) && await shown(p, '#drape'), 'Study: the panel replaces the card; pieces, clock and TFR switch hidden; chart-on-land kept');
    ok(await p.evaluate(() => document.querySelector('#panel').getBoundingClientRect().top < document.querySelector('#chartcard').getBoundingClientRect().top), 'Study: the panel sits above the chart');
    ok(P.n >= 2 && await p.evaluate(() => [...document.querySelectorAll('#panel .part .btn')].every((a) => /^Start/.test(a.textContent))), `Study home: ${P.n} part cards, each with Start`);
    const part = await p.evaluate(() => { const L = [...document.querySelectorAll('#panel .part')][0]; return L.querySelector('a').getAttribute('href'); });
    await p.click('#panel .part a.btn'); await p.waitForFunction(() => location.hash === '#study/1'); await settled(p);
    s = await sstep(p);
    ok(part === '#study/1' && s.part === 1 && s.step === 0 && s.kind === 'look', `part 1 opens at its first look (${s.kind} ${s.step})`);
    ok(await p.evaluate(() => document.querySelector('#panel [data-act="back"]').disabled), 'first step: Back is off');
    // every part begins with a guess: something to do first, then the text
    const g0 = await p.evaluate(() => ({ n: document.querySelectorAll('#panel [data-guess]').length, say: document.querySelector('#panel').textContent.includes(__as.content.PARTS[0].intro[0].say), a: __as.content.PARTS.map((P) => P.guess && P.guess.c.length === 3 && P.guess.a >= 0 && P.guess.a < 3) }));
    ok(g0.n === 3 && !g0.say && g0.a.every(Boolean), 'the first thing in part 1 is a question with 3 answers, the text is not there yet; all parts have one');
    await p.click('#panel [data-guess="0"]'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => /Not quite/.test(document.querySelector('#panel .verdict').textContent) && !!document.querySelector('#panel .qc-a .right') && !!document.querySelector('#panel .qc-a .wrong') && document.querySelector('#panel').textContent.includes(__as.content.PARTS[0].intro[0].say)), 'a wrong guess: the right one is marked, and the text is the reason');
    // the looks: each moves both views and lights its piece
    const looks = s.steps - 4;
    for (let i = 1; i < looks; i++) {
      const chartBefore = await p.evaluate(() => JSON.stringify(__as.chart.view));
      await p.click('#panel [data-act="next"]'); await settled(p, 300);
      const q = await p.evaluate(() => ({ v: __as.st.scene.state().view, hl: __as.st.scene.state().highlight, x: JSON.stringify(__as.chart.view) }));
      const ch = await chartHl(p);
      // the looks come from lessons.js: the chart only moves when the look frames a new piece, and Class A has no chart line
      const L = await p.evaluate((k) => { const I = __as.content.PARTS[0].intro; return { same: JSON.stringify([I[k].scene.piece, I[k].scene.view]) === JSON.stringify([I[k - 1].scene.piece, I[k - 1].scene.view]), uncharted: I[k].hi === 'a' }; }, i);
      ok(q.hl && (ch.length > 0 || L.uncharted) && (q.x !== chartBefore || L.same), `look ${i + 1}: 3D view ${q.v}, lit ${q.hl} in 3D and ${ch.length} line(s) on the chart${L.uncharted ? ' (Class A is not charted)' : ''}, chart ${L.same ? 'stays on the same piece' : 'moved'}`);
    }
    await p.click('#panel [data-act="next"]'); await settled(p, 300);
    s = await sstep(p);
    ok(s.kind === 'worked' && s.saved.looks === true, 'after the looks: the worked example, looks saved');
    const wplane = await p.evaluate(() => __as.st.scene.state().plane), wwant = await p.evaluate(() => __as.content.PARTS[0].worked.scene.plane);
    ok(wplane && Math.abs(wplane.alt - wwant.alt) < 5 && Math.abs(wplane.x - wwant.x) < 0.05 && Math.abs(wplane.y - wwant.y) < 0.05, `worked example: the Cessna jumped to its scene (${wplane && Math.round(wplane.alt)} ft)`);
    ok(await p.evaluate(() => document.querySelectorAll('#panel .qc-sit :is(dt,li,p)').length >= 2 && !__as.st.scene.state().highlight), 'worked example: facts shown, nothing lit yet');
    let n = 0;
    while ((await sstep(p)).kind === 'worked' && !(await shown(p, '#panel .answerbox')) && n < 9) { await p.click('#panel [data-act="more"]'); n++; await p.waitForTimeout(120);
      if (n === 1) ok((await p.evaluate(() => document.querySelectorAll('#panel .wsteps li').length)) === 1 && !!(await hl3(p)), `worked step 1 shown and lit (${await hl3(p)})`); }
    s = await sstep(p);
    ok(n >= 2 && s.saved.worked === true && await shown(p, '#panel .answerbox'), `worked example: ${n - 1} steps then the answer, saved`);
    // the try with clues
    await p.click('#panel [data-act="next"]'); await settled(p, 300);
    s = await sstep(p);
    ok(s.kind === 'guided' && await p.evaluate(() => !document.querySelector('#panel [data-act="check"]') && document.querySelectorAll('#panel .qc-a button').length === 3), 'try with clues: 3 answers, one click answers');
    ok(!(await hl3(p)) && (await chartHl(p)).length === 0, 'try with clues: nothing lit before the answer');
    await p.click('#panel [data-act="clue"]'); await p.waitForTimeout(150);
    ok(await p.evaluate(() => document.querySelectorAll('#panel .qc-clue p').length === 1), 'Give me a clue: one clue shown');
    // pick a wrong one by keyboard: the shown position of a choice that is not the answer
    const gA = await p.evaluate(() => __as.content.PARTS[0].guided.answer);
    const gAnswer = await p.evaluate(() => [...document.querySelectorAll('#panel .qc-a button')].map((b) => +b.dataset.choice));
    const wrongK = gAnswer.findIndex((i) => i !== gA), rightK = gAnswer.indexOf(gA);
    await p.keyboard.press(String(wrongK + 1)); await settled(p, 300);
    ok((await sstep(p)).picked === gAnswer[wrongK], `key ${wrongK + 1} gives answer ${'ABC'[wrongK]}`);
    s = await sstep(p);
    ok(s.saved.guided && s.saved.guided.right === false && await shown(p, '#panel .qc-res.no') && await shown(p, '#panel .qc-mine') && await shown(p, '#panel .qc-a .right'), 'wrong, with why and the right answer, saved');
    const gHi = await p.evaluate(() => __as.content.PARTS[0].guided.ev.hi);
    ok(await hl3(p) === gHi && (await chartHl(p)).length > 0, `after the answer the evidence lights up: 3D ${await hl3(p)}, chart ${(await chartHl(p)).join(',')}`);
    ok(await p.evaluate(() => /Not quite/.test(document.querySelector('#panel-live').textContent)), 'the result is read out (aria-live)');
    await p.click('#panel [data-act="again"]'); await p.waitForTimeout(150);
    await p.click(`#panel [data-choice="${gAnswer[rightK]}"]`); await p.waitForTimeout(200);
    ok((await sstep(p)).saved.guided.right === true && await shown(p, '#panel .qc-res.ok'), 'Try again, then right');
    // on your own
    await p.keyboard.press('Enter'); await settled(p, 300);
    s = await sstep(p);
    ok(s.kind === 'own' && !(await shown(p, '#panel [data-act="clue"]')), 'on your own: no clues');
    const own = await p.evaluate(() => __as.content.PARTS[0].own);
    const oAns = await p.evaluate((a) => [...document.querySelectorAll('#panel .qc-a button')].findIndex((b) => +b.dataset.choice === a), own.answer);
    await p.keyboard.press('abc'[oAns]); await settled(p, 300);
    s = await sstep(p);
    ok(s.saved.own && s.saved.own.right === true && await hl3(p) === (own.ev.hi || null), `key ${'abc'[oAns]}: right, ${own.ev.hi} lit (${await hl3(p)})`);
    await p.keyboard.press('Enter'); await p.waitForTimeout(200);
    s = await sstep(p);
    ok(s.kind === 'end' && await p.evaluate(() => /finished part 1/.test(document.querySelector('#panel h2').textContent) && !!document.querySelector('#panel a[href="#study/2"]') && !!document.querySelector('#panel a[href="#test"]')), 'end of part: Next part and Take the test');
    // progress kept after a reload, shown on the home
    await p.goto('http://site.test/airspace/#study'); await p.reload(); await ready(p);
    s = await p.evaluate(() => ({ done: document.querySelectorAll('#panel .part:first-child .ticks li.done').length, btn: document.querySelector('#panel .part:first-child .btn').textContent, cnt: document.querySelector('#panel .count').textContent, part2: document.querySelector('#panel .part:nth-child(2) .btn').textContent }));
    ok(s.done === 4 && /again/.test(s.btn) && /^1 of/.test(s.cnt) && /^Start/.test(s.part2), `after a reload the home shows part 1 done (${s.done} ticks, "${s.btn.replace(/ part.*/, '')}", "${s.cnt}")`);
    const sv = await saved(p);
    ok(sv && sv.v === 1 && sv.study['1'].worked === true && sv.study['1'].own.right === true, 'saved under aviation-academy-airspace-v1');
    // a step left half way is where a part opens again
    await p.click('#panel .part:nth-child(2) .btn'); await settled(p, 200); await p.click('#panel [data-act="tell"]'); ok(await p.evaluate(() => document.querySelector('#panel .say').textContent === __as.content.PARTS[1].intro[0].say), '"Just tell me" shows the text without a guess'); await p.click('#panel [data-act="next"]'); await p.waitForTimeout(200);
    const at = (await sstep(p)).step;
    await p.reload(); await ready(p); await settled(p, 200);
    ok((await sstep(p)).part === 2 && (await sstep(p)).step === at, `a reload in part 2 opens it at step ${at + 1} again`);
    // back to Explore: the card, the pieces and the clock come back
    await p.click('#modes a[data-mode="explore"]'); await p.waitForTimeout(500);
    ok(await p.evaluate(() => __as.mode === 'explore') && await shown(p, '#info') && await shown(p, '#pieces') && await shown(p, '#t-day') && !(await shown(p, '#panel')), 'Explore: card, pieces and clock back, panel hidden');
    errs.push(...e); await b.close();
  }
  if (want('test')) { // Test, on a desktop
    const { b, p, errs: e } = await open({ w: 1440, h: 900, url: 'airspace/#test' });
    await ready(p); await settled(p);
    const N = await p.evaluate(() => __as.test.state().total);
    ok(N === 30 && await p.evaluate(() => __as.content.PARTS.length === 7 && [1, 2, 3, 4, 5, 7].every((n) => __as.content.BANK.some((q) => q.part === n))), `exactly 30 questions (${N}), 7 Study parts, parts 1 to 5 and 7 tested`);
    ok(await p.evaluate(() => /Check yourself/.test(document.querySelector('#panel h2').textContent) && !!document.querySelector('#panel [data-act="start"]')), `Test start screen (${N} questions)`);
    await p.click('#panel [data-act="start"]'); await settled(p);
    let t = await tst(p);
    const ids = await p.evaluate(() => JSON.parse(localStorage.getItem('aviation-academy-airspace-v1')).test.order);
    ok(t.started && t.at === 0 && t.total === N && ids.length === N && new Set(ids).size === N, `the test holds every question once (${N})`);
    ok(await p.evaluate(() => /Question 1 of/.test(document.querySelector('#panel .qc-n').textContent) && !document.querySelector('#panel .qc-foot')), '"Question 1 of N", no button until the answer');
    ok(!(await hl3(p)) && (await chartHl(p)).length === 0, 'an open question lights nothing');
    const pl = await p.evaluate(() => __as.st.scene.state().plane);
    const wantPl = await p.evaluate((id) => !!__as.content.BANK.find((x) => x.id === id).scene.plane, ids[0]);   // some questions on parachutes and aerobatics have no Cessna
    ok(!!pl === wantPl, `the Cessna is in the question's scene, if it belongs there (${ids[0]}: ${pl ? Math.round(pl.alt) + ' ft' : 'none'})`);
    // the first: wrong, by mouse
    const wrong = [0, 1, 2].find((i) => i !== t.answer);
    await p.click(`#panel [data-choice="${wrong}"]`); await settled(p, 200);
    t = await tst(p);
    const ev = await p.evaluate(() => ({ right: document.querySelector('#panel .qc-a .right') && +document.querySelector('#panel .qc-a .right').dataset.choice, wrong: !!document.querySelector('#panel .qc-a .wrong'), ev: !!document.querySelector('#panel .qc-res .qc-mine') && document.querySelectorAll('#panel .qc-res .qc-why').length >= 1, learn: !!document.querySelector('#panel .qc-learn a[href^="#study/"]'), src: [...document.querySelectorAll('#panel .qc-src a')].map((a) => a.href), live: document.querySelector('#panel-live').textContent }));
    ok(t.answered === 1 && ev.right === t.answer && ev.wrong && ev.ev && ev.learn, 'one click: wrong marked, the right answer marked, why and evidence shown, and the Study part that teaches it');
    ok(ev.src.length >= 1 && ev.src.every((h) => /^https:\/\/www\.(faa\.gov|ecfr\.gov)\//.test(h)) && /Not quite/.test(ev.live), `evidence sources are FAA/eCFR links (${ev.src.length}); result read out`);
    // the rest: right, by keyboard (1/2/3 and Enter), with a reload in the middle
    await p.keyboard.press('Enter'); await settled(p, 200);
    for (let k = 1; k < N; k++) {
      t = await tst(p);
      if (k === 2) { const before = t; await p.reload(); await ready(p); await settled(p, 200); t = await tst(p);
        ok(t.at === before.at && t.answered === before.answered && JSON.stringify(t.order) === JSON.stringify(before.order) && await p.evaluate((n) => document.querySelector('#panel .qc-n').textContent === `Question ${n} of ${__as.test.state().total}`, k + 1), `a reload mid-test carries on at question ${t.at + 1} with ${t.answered} answered`); }
      const pos = await p.evaluate((a) => [...document.querySelectorAll('#panel [data-choice]')].findIndex((b) => +b.dataset.choice === a), t.answer);
      ok(!(await hl3(p)), `question ${k + 1}: nothing lit before the answer`);
      await p.keyboard.press(String(pos + 1)); await p.waitForTimeout(150);
      ok(await shown(p, '#panel .qc-res.ok'), `question ${k + 1}: key ${pos + 1}, right`);
      await p.keyboard.press('Enter'); await p.waitForTimeout(150);
    }
    await p.waitForFunction(() => location.hash === '#test/results'); await settled(p, 200);
    const sv = await saved(p);
    let r = await p.evaluate(() => ({ h2: document.querySelector('#panel h2').textContent, missed: [...document.querySelectorAll('#panel .missed a')].map((a) => a.getAttribute('href')), n: document.querySelectorAll('#panel .missed li').length }));
    ok(r.h2 === `${N - 1} of ${N} right`, `results: "${r.h2}"`);
    { const l = await p.evaluate(() => { const e = document.querySelector('.passline'); return e ? [e.dataset.pass, e.textContent.replace(/\s+/g, ' ').trim(), e.querySelector('a[href^="../course/"]')?.getAttribute('href')] : null; }); ok(l && l[0] === '1' && /Section 8 is finished/.test(l[1]), `the result finishes Section 8 (${l})`); }
    ok(r.n === 1 && /^#study\/\d$/.test(r.missed[0] || ''), `results: the missed skill links to its Study part (${r.missed[0]})`);
    ok(sv.testBest === N - 1 && sv.test.done === true, `best saved (${sv.testBest})`);
    const perms = Object.values(sv.test.choices);
    ok(perms.length === N && perms.every((o) => o.length === 3 && new Set(o).size === 3) && perms.some((o) => o.join() !== '0,1,2'), 'choices shuffled per question, saved');
    // review the answers, and show one in the views
    await p.click('#panel [data-act="review"]'); await p.waitForTimeout(150);
    ok(await p.evaluate((n) => document.querySelectorAll('#panel .review li').length === n, N), 'Review answers lists every question');
    await p.click('#panel .review li.no [data-show]'); await settled(p, 200);
    const mq = await p.evaluate((id) => { const q = __as.content.BANK.find((x) => x.id === id); return { hi: q.ev.hi || null, plane: q.scene.plane }; }, sv.test.order[0]);
    const shownPl = await p.evaluate(() => __as.st.scene.state().plane);
    ok(await hl3(p) === mq.hi && (mq.plane ? near(shownPl, mq.plane) : !shownPl), `Show it: the missed question's scene, ${mq.hi || 'nothing'} lit (${await hl3(p)})`);
    // the Study link from the results
    await p.click('#panel [data-act="review"]'); await p.waitForTimeout(100);
    await p.click('#panel .missed a'); await p.waitForTimeout(300);
    ok(await p.evaluate((h) => location.hash === h && __as.mode === 'study' && !!__as.study.step().part, r.missed[0]), `the link opens Study at ${r.missed[0]}`);
    // take it again: a fresh shuffle from question 1; the best stays
    await p.goto('http://site.test/airspace/#test'); await ready(p);
    await p.click('#panel [data-act="start"]'); await p.waitForTimeout(300);
    t = await tst(p);
    ok(t.at === 0 && t.answered === 0 && t.best === N - 1, 'Take it again: from question 1, best kept');
    // Stop keeps the place; Start over needs two clicks
    await p.click(`#panel [data-choice="${t.answer}"]`); await p.waitForTimeout(150); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
    await p.click('#panel [data-act="stop"]'); await p.waitForTimeout(150); ok(await p.evaluate(() => /Go on: question 2 of/.test(document.querySelector('#panel [data-act="resume"]').textContent)), 'Stop for now keeps the place: “Go on: question 2”');
    await p.click('#panel [data-act="restart"]'); await p.waitForTimeout(100);
    ok((await tst(p)).at === 1, 'one click on Start over only asks');
    await p.click('#panel [data-act="restart"]'); await p.waitForTimeout(200);
    ok((await tst(p)).at === 0 && (await tst(p)).answered === 0, 'a second click starts over');
    // a scene's weather, route and time reach both views (the 3D ones only where the 3D view offers them)
    const xs = await p.evaluate(async () => {
      const B = __as.content.BANK, S = __as.st.scene, out = {};
      const cq = B.find((q) => q.scene.clouds && q.scene.clouds.length), rq = B.find((q) => q.scene.route);
      if (cq) { __as.applyScene(cq.scene, { animate: false }); const z = S.state(); out.clouds = { want: cq.scene.clouds.length, got: z.clouds, vis: z.vis, wantVis: cq.scene.vis ?? null, has: 'clouds' in z };
        __as.evidence({ hi: cq.ev.hi, clear: { below: 500, above: 1000, side: 2000 } }); out.clear = S.state().clearance; out.clearHl = S.state().highlight; }
      if (rq) { __as.applyScene(rq.scene, { animate: false }); out.route = { chart: document.querySelectorAll('#chart svg .rt-line').length, s3: S.state().route, has: 'route' in S.state(), clear: S.state().clearance }; }
      __as.applyScene({ piece: 'd', time: '11:10 PM', tower: false, plane: { x: -1.2, y: 7.6, alt: 3000, hdg: 172 } }, { animate: false });
      out.night = { mood: S.state().mood, tower: S.state().tower, has: 'mood' in S.state() };
      __as.applyScene({ piece: 'd', time: '10:00 AM' }, { animate: false }); out.day = S.state().mood;
      return out; });
    if (xs.clouds) ok(!xs.clouds.has || (xs.clouds.got === xs.clouds.want && xs.clouds.vis === xs.clouds.wantVis), `clouds and visibility in 3D (${xs.clouds.has ? `${xs.clouds.got} cloud(s), ${xs.clouds.vis} SM` : '3D view has no clouds yet'})`);
    if (xs.clouds) ok(!xs.clouds.has || (xs.clear && xs.clear.below === 500), `evidence can show the cloud distances in 3D (${JSON.stringify(xs.clear)})`);
    if (xs.route) ok(xs.route.chart >= 1 && (!xs.route.has || xs.route.s3 >= 2) && !xs.route.clear, `the route on the chart (${xs.route.chart}) and in 3D (${xs.route.s3}); the next scene clears the distances`);
    ok(!xs.night.has || (xs.night.mood === 'night' && xs.night.tower === false && xs.day === 'day'), `a scene at 11:10 PM turns the 3D view to night, tower closed (${xs.night.mood}, back to ${xs.day})`);
    errs.push(...e); await b.close();
  }
  if (want('phone')) for (const [w, h] of [[390, 844], [360, 740]]) { // Study and Test on a phone
    const { b, p, errs: e } = await open({ w, h, url: 'airspace/#study/1', touch: true });
    await ready(p); await settled(p);
    // the picture stays at the top, the question is under it; the bar on the picture changes it to the chart and back
    const look = () => p.evaluate(() => { const r = (q) => document.querySelector(q).getBoundingClientRect(); return { over: document.documentElement.scrollWidth - innerWidth, view: r('#view').bottom, vh: r('#view').height, panel: r('#panel').top, chart: r('#chartcard').height, bar: Math.min(...[...document.querySelectorAll('.qpic button')].map((a) => a.getBoundingClientRect().height)) }; });
    let s = await look();
    ok(s.over <= 0 && s.vh > h * .25 && s.panel >= s.view - 1 && s.chart === 0, `${w}x${h} Study: the 3D picture on top (${Math.round(s.vh)} px), the card under it; no sideways scroll (${s.over})`);
    ok(s.bar >= 36, `${w}x${h}: the buttons on the picture are ${Math.round(s.bar)} px tall`);
    await p.click('.qpic [data-v=chart]'); await p.waitForTimeout(250); const c = await look(); await p.click('.qpic [data-v=big]'); await p.waitForTimeout(250); const g = await look(); ok(c.chart > h * .25 && g.chart > h * .6, `${w}x${h}: the chart instead of the 3D view (${Math.round(c.chart)} px), and bigger (${Math.round(g.chart)} px)`);
    await p.click('.qpic [data-v=big]'); await p.click('.qpic [data-v="3d"]'); await p.waitForTimeout(250);
    for (let i = 0; i < 20 && (await sstep(p)).kind !== 'guided'; i++) { const k = (await sstep(p)).kind; await p.click(k === 'worked' && !(await shown(p, '#panel .answerbox')) ? '#panel [data-act="more"]' : k === 'look' && await shown(p, '#panel [data-act="tell"]') ? '#panel [data-act="tell"]' : '#panel [data-act="next"]'); await p.waitForTimeout(120); }
    s = await p.evaluate(() => ({ min: Math.min(...[...document.querySelectorAll('#panel .qc-a button')].map((x) => x.getBoundingClientRect().height)), over: document.documentElement.scrollWidth - innerWidth }));
    ok((await sstep(p)).kind === 'guided' && s.min >= 44 && s.over <= 0, `${w}x${h} Study: choices ${Math.round(s.min)} px tall, no sideways scroll`);
    await p.goto('http://site.test/airspace/#test'); await ready(p); await settled(p);
    await p.click('#panel [data-act="start"]'); await settled(p, 200);
    const t = await tst(p);
    await p.click(`#panel [data-choice="${t.answer}"]`); await p.waitForTimeout(900);
    s = await p.evaluate(() => { const r = document.querySelector('#panel .qc-res').getBoundingClientRect(); return { top: r.top, bottom: r.bottom, ih: innerHeight, over: document.documentElement.scrollWidth - innerWidth }; });
    ok(s.top < s.ih && s.bottom > 0 && s.over <= 0, `${w}x${h} Test: after the click the answer and evidence are in view (top ${Math.round(s.top)} of ${s.ih})`);
    errs.push(...e); await b.close();
  }
  if (want('nogl2')) { // no WebGL: Study and Test work with the chart and the cards
    const { b, p, errs: e } = await open({ w: 1280, h: 800, url: 'about:blank' });
    await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
    await p.goto('http://site.test/airspace/#study/1'); await ready(p);
    ok(await p.evaluate(() => document.body.classList.contains('no3d')) && await shown(p, '#modes') && await shown(p, '#panel') && await shown(p, '#chartcard'), 'no WebGL, Study: title with the modes, the panel and the chart');
    for (let i = 0; i < 20 && (await sstep(p)).kind !== 'guided'; i++) { const k = (await sstep(p)).kind; await p.click(k === 'worked' && !(await shown(p, '#panel .answerbox')) ? '#panel [data-act="more"]' : k === 'look' && await shown(p, '#panel [data-act="tell"]') ? '#panel [data-act="tell"]' : '#panel [data-act="next"]'); await p.waitForTimeout(80); }
    const gk = await p.evaluate(() => __as.content.PARTS[0].guided.answer);
    await p.click(`#panel [data-choice="${gk}"]`); await p.waitForTimeout(200);
    const nHi = await p.evaluate(() => __as.content.PARTS[0].guided.ev.hi);
    ok((!nHi || (await chartHl(p)).length > 0) && await shown(p, '#panel .qc-res.ok'), `no WebGL, Study: the answer lights the chart (${(await chartHl(p)).join(',')})`);
    await p.click('#modes a[data-mode="test"]'); await p.waitForTimeout(200);
    await p.click('#panel [data-act="start"]'); await p.waitForTimeout(200);
    const t = await tst(p);
    await p.click(`#panel [data-choice="${t.answer}"]`); await p.waitForTimeout(200);
    ok(await shown(p, '#panel .qc-res.ok') && (await tst(p)).answered === 1, 'no WebGL, Test: a question answered with its evidence');
    errs.push(...e.filter((x) => !/WebGL|webgl/.test(x))); await b.close();
  }
  process.exitCode = report(res, errs) ? 1 : 0;
})().catch((e) => { console.error(e); process.exit(1); });
