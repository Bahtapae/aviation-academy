// Section 11, Plan a Complete Flight (planning/). Stage 1: the shell (ten steps, the training-only notice on every
// screen, NWKRAFT, routing and lesson links, Sources and the Pending CFI review flags), Step 1 (mission briefing),
// Step 2 (IMSAFE, PAVE and its sorting game, the personal minimums builder, eight graded questions) and Step 7 (weight
// and balance: Learn, loading by drag-and-drop onto the 3D airplane, the live envelope and table, the graded worksheet
// with carry-forward, Fix it), saved progress across a reload, a phone at 375 px, the keyboard, reduced motion, and
// no WebGL (the seat map stands in for the 3D).
// CHROME=/usr/bin/google-chrome node tests/planning.cjs      (no server: request routing; about 4 minutes)
// ONLY=desktop,phone,keys,rm,nogl runs just those blocks.
const { open, report } = require('./guided-lib.cjs');
const path = require('path');
const res = [], errs = [];
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null, want = (k) => !ONLY || ONLY.includes(k);
const ok = (c, m, d) => res.push((c ? 'ok   ' : 'FAIL ') + m + (!c && d != null ? `  (${d})` : ''));
const NOTICE = 'Training only. Not for actual flight planning or navigation.';
const ready = (p) => p.waitForFunction(() => window.__plan && __plan.ready, null, { timeout: 90000 });
const ready3d = (p) => p.waitForFunction(() => __plan.wb && __plan.wb.W3 && __plan.wb.W3.ready, null, { timeout: 240000 });
const saved = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('aviation-academy-planning-v1') || 'null'));
const step = async (p, n) => (await saved(p))?.scenarios?.['practice-tqe-sux']?.steps?.[n] || {};
const go = async (p, h, wait = 450) => { await p.evaluate((h) => { location.hash = h; }, h); await p.waitForTimeout(wait); };
const ROUTES = ['#/1', '#/2/imsafe', '#/2/pave', '#/2/minimums', '#/2/check', '#/3', '#/4', '#/5', '#/6', '#/7/learn', '#/7/work', '#/8', '#/9', '#/10'];
// drag a chip from the tray to a place on the 3D airplane (or to an element), the way a student does with a mouse
async function dragTo(p, id, target) {
  if (/^[.\[#]/.test(target)) await p.locator(target).scrollIntoViewIfNeeded();
  const c = await p.locator(`.chip[data-id="${id}"] .cav`).boundingBox();
  const t = !/^[.\[#]/.test(target) ? await p.evaluate((t) => __plan.wb.W3.screenOf(t), target) : await p.locator(target).boundingBox().then((r) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 }));
  const x0 = c.x + c.width / 2, y0 = c.y + c.height / 2;
  await p.mouse.move(x0, y0); await p.mouse.down();
  for (let i = 1; i <= 12; i++) await p.mouse.move(x0 + (t.x - x0) * i / 12, y0 + (t.y - y0) * i / 12);
  await p.waitForTimeout(120); const ghost = await p.evaluate(() => document.querySelector('.dragghost')?.textContent || '');
  await p.mouse.up(); await p.waitForTimeout(250);
  return ghost;
}
const L = (p) => p.evaluate(() => __plan.wb.L);
const setFuel = async (p, k, v) => { await p.fill(`#f-${k}`, String(v)); await p.dispatchEvent(`#f-${k}`, 'change'); await p.waitForTimeout(250); };
const PERFECT = { w_fuelMain: 264, m_front: 27200, m_rear: 21175, m_baggage: 9800, m_fuelMain: 19800, w_total: 2844, m_total: 233375, cg: 82.06, ok_takeoff: 'yes', burn_lb: 24, w_land: 2820, m_land: 231575, cg_land: 82.12, ok_landing: 'yes' };
async function fillSheet(p, E) {
  for (const [k, v] of Object.entries(E)) {
    if (v === 'yes' || v === 'no') await p.check(`#ws-${k}-${v}`); else await p.fill(`#ws-${k}`, String(v));
  }
}

(async () => {
  if (want('desktop')) { // ------------------------------------------------------------ desktop
    const { b, p, errs: e } = await open({ w: 1440, h: 900, url: 'planning/#/1' });
    await ready(p);
    ok(await p.evaluate(() => document.querySelectorAll('#steps li').length === 10 && document.querySelectorAll('#nwk li').length === 7), 'ten steps on the rail and the seven NWKRAFT items');
    let allNotice = true, allCfi = true, heads = [];
    for (const r of ROUTES) {
      await go(p, r);
      const i = await p.evaluate((N) => { const n = document.querySelector('#notice'); const cs = getComputedStyle(n), rc = n.getBoundingClientRect(); return { notice: n.textContent.trim() === N && cs.display !== 'none' && cs.visibility !== 'hidden' && rc.height > 10 && rc.top >= 0, h2: document.querySelector('#view h2')?.textContent, cur: document.querySelector('#steps a[aria-current=step]')?.getAttribute('href'), lessons: document.querySelectorAll('#view .lesson').length, cfi: document.querySelectorAll('#view .lesson .lh .cfi').length, src: document.querySelectorAll('#view .lesson .lh .srcbtn').length }; }, NOTICE);
      if (!i.notice) allNotice = false; if (i.lessons !== i.cfi || i.lessons !== i.src) allCfi = false; heads.push(`${r} ${i.h2} ${i.cur}`);
    }
    ok(allNotice, 'the training-only notice shows on every step and part');
    ok(allCfi, 'every lesson on every page carries Pending CFI review and a Sources button');
    ok(heads.every((h) => { const [r, , cur] = [h.split(' ')[0], 0, h.split(' ').pop()]; return cur === '#/' + r.match(/#\/(\d+)/)[1]; }), 'routing: each address opens its step and marks it on the rail', heads.join(' | '));
    await go(p, '#/3'); ok(/build stage 3 of 4/.test(await p.textContent('#view')), 'a step that a later stage builds says so and lists what it will do');
    // Step 1
    await go(p, '#/1'); await p.click('[data-ap=SUX]'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => document.activeElement?.id === 'ap-SUX'), 'Step 1: an airport on the chart opens its card');
    await p.click('#lesson-brief-mission .srcbtn'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => { const d = document.getElementById('src'); return d.open && d.querySelectorAll('li').length >= 4 && [...d.querySelectorAll('a')].some((a) => /faa\.gov/.test(a.href)) && /Pending CFI review/.test(d.textContent); }), 'Sources opens with each fact, its FAA document link and the CFI status');
    await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    ok(await p.evaluate(() => !document.getElementById('src').open && document.activeElement?.classList.contains('srcbtn')), 'Sources closes with Escape and gives focus back');
    await go(p, '#/7/learn?l=wb-learn-fuel', 700);
    ok(await p.evaluate(() => document.getElementById('lesson-wb-learn-fuel')?.classList.contains('hl')), 'a lesson link (?l=) opens the step and lights the lesson');
    // Step 2
    await go(p, '#/2/imsafe');
    ok(await p.evaluate(() => [...document.querySelectorAll('.imc .big')].map((x) => x.textContent).join('') === 'IMSAFE'), 'IMSAFE: six cards, I M S A F E');
    await p.click('.imc:nth-child(4) .take summary'); ok(await p.evaluate(() => document.querySelector('.imc:nth-child(4) .take').open && /91\.17/.test(document.querySelector('.imc:nth-child(4) .take').textContent)), 'IMSAFE: "What the FAA says" opens, with its rule (alcohol: 14 CFR 91.17)');
    await go(p, '#/2/pave');
    ok(await p.evaluate(() => [...document.querySelectorAll('.pq .big')].map((x) => x.textContent).join('') === 'PAVE'), 'PAVE: four quadrants');
    await p.click('.sgi[data-it=s1] [data-pave=E]'); await p.click('.sgi[data-it=s2] [data-pave=A]'); await p.waitForTimeout(150);
    ok(await p.evaluate(() => document.querySelector('.sgi[data-it=s1]').classList.contains('ok') && document.querySelector('.sgi[data-it=s2]').classList.contains('no') && /It's P/.test(document.querySelector('.sgi[data-it=s2] .why').textContent) && document.querySelector('.sgi[data-it=s2] [data-pave=P]').disabled), 'PAVE sort: right and wrong are marked, the answer and reason shown, first answer locked');
    ok(await p.evaluate(() => [...document.querySelectorAll('.pq-E .sorted li')].some((x) => /noon/.test(x.textContent))), 'PAVE sort: a sorted item drops into its quadrant');
    for (const it of await p.evaluate(() => __plan.D.risk.sort.items.filter((x) => !['s1', 's2'].includes(x.id)).map((x) => [x.id, x.answer]))) await p.click(`.sgi[data-it=${it[0]}] [data-pave=${it[1]}]`);
    await p.waitForTimeout(300); ok(/7 of 8 right/.test(await p.textContent('#sg-score')) && Object.keys((await step(p, 2)).sort || {}).length === 8, 'PAVE sort: score 7 of 8, saved');
    await go(p, '#/2/minimums');
    await p.fill('#m-ceilingFt', '800'); await p.waitForTimeout(100);
    ok(await p.evaluate(() => !document.querySelector('[data-f=ceilingFt] .warn').hidden), 'minimums: below the legal floor warns at once');
    await p.click('#mins button[type=submit]'); await p.waitForTimeout(100);
    ok(/legal floor/.test(await p.textContent('#mins-msg')) && !(await p.evaluate(() => __plan.store.minimums())), 'minimums: cannot be saved below the legal floor');
    await p.fill('#m-ceilingFt', '3000'); await p.fill('#m-visSM', '5'); await p.fill('#m-windKt', '20'); await p.fill('#m-xwindKt', '10'); await p.check('input[name=night][value=no]'); await p.fill('#m-reserve', '45');
    await p.click('#mins button[type=submit]'); await p.waitForTimeout(150);
    const mins = await p.evaluate(() => __plan.store.minimums());
    ok(mins && mins.ceilingFt === 3000 && mins.visSM === 5 && mins.xwindKt === 10 && mins.night === 'no' && mins.reserveMin === 45 && /Saved/.test(await p.textContent('#mins-msg')), 'minimums: saved for the later steps', JSON.stringify(mins));
    await go(p, '#/2/check');
    const qs = await p.evaluate(() => __plan.D.scenario.risk.questions.map((q) => [q.id, q.answer, q.choices.find((c) => c.id !== q.answer).id]));
    await p.check(`input[name=q-${qs[0][0]}][value=${qs[0][1]}]`); await p.check(`input[name=q-${qs[1][0]}][value=${qs[1][2]}]`); await p.waitForTimeout(150);
    ok(await p.evaluate((q) => { const a = document.querySelector(`[data-q=${q[0][0]}] .fb.ok`), b2 = document.querySelector(`[data-q=${q[1][0]}] .fb.no`); return !!a && !!b2 && /Answer:/.test(b2.textContent) && b2.querySelector('a.go')?.getAttribute('href').includes('?l=risk-') && document.querySelector(`[data-q=${q[1][0]}] input`).disabled; }, qs), 'questions: right and wrong explained, with the answer, the source and a lesson link; first answer locked');
    for (const q of qs.slice(2)) await p.check(`input[name=q-${q[0]}][value=${q[1]}]`);
    await p.waitForTimeout(200);
    const s2 = await step(p, 2);
    ok(s2.done && s2.score?.right === 7 && s2.score?.total === 8 && /7 of 8/.test(await p.textContent('#q-score')), 'Step 2 is done once the minimums are saved and every question answered (7 of 8)', JSON.stringify(s2.score));
    ok(await p.evaluate(() => document.querySelector('#steps li:nth-child(2)').classList.contains('done')), 'the rail ticks Step 2');
    // Step 7: Learn
    await go(p, '#/7/learn');
    await p.fill('#box-arm', '140'); await p.dispatchEvent('#box-arm', 'input');
    ok(/14,000 lb-in/.test(await p.textContent('#box-ro')), 'Learn: the 100 lb box at 140 in has a moment of 14,000 lb-in');
    const cg1 = await p.textContent('#cg-ro'); await p.uncheck('[data-k=fuelMain]'); const cg2 = await p.textContent('#cg-ro');
    ok(/2,844 lb/.test(cg1) && /82\.06 in/.test(cg1) && /2,580 lb/.test(cg2) && cg1 !== cg2, 'Learn: the beam balances the planned loading at 82.06 in, and moves when the fuel comes off');
    await p.click('#play-b'); await p.waitForTimeout(1900);
    ok(await p.evaluate(() => document.querySelector('#env-b .burn .mv').getAttribute('opacity') === '1'), 'Learn: the fuel-burn dot slides from takeoff to landing');
    // Step 7: Load (3D)
    await go(p, '#/7/load', 300); await ready3d(p); await p.waitForTimeout(1500);
    ok(await p.evaluate(() => document.body.classList.contains('s3d') && !document.getElementById('stage').hidden && document.querySelector('#stage canvas')), 'Load: the 3D airplane is on stage behind the page');
    ok(/Nothing aboard yet/.test(await p.textContent('#stat')), 'Load: it starts empty');
    const g1 = await dragTo(p, 'you', 'pilot'), g2 = await dragTo(p, 'maya', 'front'), g3 = await dragTo(p, 'sam', 'rearL');
    ok(/Pilot seat/.test(g1) && /Front passenger seat/.test(g2) && /Rear seat/.test(g3), 'Load: while dragging, the chip names the seat it will take', [g1, g2, g3].join(' | '));
    let l = await L(p);
    ok(l.seat.you === 'pilot' && l.seat.maya === 'front' && l.seat.sam === 'rearL', 'Load: the pilot and the passengers dragged into the 3D seats', JSON.stringify(l.seat));
    await dragTo(p, 'duffel', 'pilot'); ok(/baggage area/.test(await p.textContent('#dropmsg')) && (await L(p)).bag.duffel === 'off', 'Load: a bag dropped on a seat is refused, with why');
    await dragTo(p, 'duffel', 'baggage'); await dragTo(p, 'carryon', 'baggage'); await p.selectOption('#wh-backpack', 'baggage'); await dragTo(p, 'fuel', 'fuel');
    l = await L(p);
    ok(Object.values(l.bag).every((x) => x === 'baggage') && l.fuel.mainGal === 44, 'Load: bags into the baggage area (by drag and by menu), fuel by dragging onto the airplane', JSON.stringify(l));
    const live = await p.evaluate(() => ({ stat: document.querySelector('#stat').textContent, rows: [...document.querySelectorAll('#tbl tbody tr')].map((r) => [...r.children].map((c) => c.textContent.replace(/\s+/g, ' ').trim()).join(' ')), dot: document.querySelector('#envbox .pt.to')?.classList.contains('in'), labels: document.querySelectorAll('#labels .lbl.who').length }));
    ok(/In limits at takeoff and landing/.test(live.stat) && /2,844 lb, CG 82\.06/.test(live.stat) && /2,820 lb, CG 82\.12/.test(live.stat), 'Load: takeoff 2,844 lb at 82.06 in and landing 2,820 lb at 82.12 in, in limits (the scenario’s numbers)', live.stat);
    ok(live.rows.some((r) => /^Front seats 320 85 27,200/.test(r)) && live.rows.some((r) => /^Main wing tanks 44 gal 264 75 19,800/.test(r)) && live.dot && live.labels === 3, 'Load: the table fills in (Front seats 320 lb, moment 27,200), the CG dot is green, and the people are labeled in 3D', live.rows.join(' | '));
    ok(!!(await step(p, 7)).loadDone, 'Load: a full, in-limits loading is saved as done');
    await setFuel(p, 'auxGal', 19);
    ok(await p.evaluate(() => /Out of limits/.test(document.querySelector('#stat').textContent) && /8 lb over/.test(document.querySelector('#stat').textContent) && document.querySelector('#envbox .pt.to').classList.contains('out')), 'Load: full auxiliary tanks put it 8 lb over: the dot turns red');
    await setFuel(p, 'auxGal', 0);
    await p.click('#play'); await p.waitForTimeout(400);
    ok(await p.evaluate(() => document.querySelector('#envbox .burn .mv').getAttribute('opacity') === '1'), 'Load: the fuel-burn line plays on the live envelope');
    // Step 7: Work it yourself
    await go(p, '#/7/work', 600);
    ok(/loading you made/.test(await p.textContent('#lesson-wb-work')), 'Work: the worksheet uses the student’s own loading');
    await fillSheet(p, PERFECT); await p.click('#ws-check'); await p.waitForTimeout(300);
    ok(/14 of 14 right/.test(await p.textContent('#ws-score')) && (await step(p, 7)).done, 'Work: a correct worksheet scores 14 of 14 and finishes Step 7');
    const slip = { ...PERFECT, m_front: 38720 }; slip.m_total = 233375 - 27200 + 38720; slip.cg = (slip.m_total / 2844).toFixed(2); slip.m_land = slip.m_total - 1800; slip.cg_land = (slip.m_land / 2820).toFixed(2);
    await fillSheet(p, slip); await p.click('#ws-check'); await p.waitForTimeout(300);
    const wr = await p.evaluate(() => ({ score: document.querySelector('#ws-score').textContent, front: document.querySelector('[data-f=m_front]').closest('td').className, tot: document.querySelector('[data-f=m_total]').closest('td').className, why: [...document.querySelectorAll('#ws-res .res li.no')].map((x) => x.textContent).join(' | '), carried: document.querySelectorAll('#ws-res .carried').length, link: document.querySelector('#ws-res .res li.no a.go')?.getAttribute('href') }));
    ok(/13 of 14/.test(wr.score) && /no/.test(wr.front) && /ok/.test(wr.tot) && /rear seats/.test(wr.why) && /expected 27,200/.test(wr.why) && wr.carried >= 3 && /#\/7\/learn\?l=wb-learn-moment/.test(wr.link), 'Work: one slip (front moment with the rear arm) is flagged with what was expected, the likely cause and the lesson; the totals after it count (carry-forward)', JSON.stringify(wr));
    // Step 7: Fix it
    await go(p, '#/7/fix', 1200); await ready3d(p);
    ok(await p.evaluate(() => __plan.wb.cur === 'fx-aux' && /Out of limits/.test(document.querySelector('#stat').textContent)), 'Fix it: the first challenge starts out of limits');
    await setFuel(p, 'auxGal', 17);
    let won = await p.evaluate(() => ({ par: !!document.querySelector('.won.par'), text: document.querySelector('#fxres')?.textContent || '' }));
    ok(won.par && /Fixed, at par/.test(won.text) && /Every way with 1 change/.test(won.text) && /leave Sam’s duffel bag/.test(won.text), 'Fix it: draining the auxiliary tanks fixes it at par; every one-change fix is listed', won.text.slice(0, 160));
    await p.click('#fx-next'); await p.waitForTimeout(700);
    ok(await p.evaluate(() => __plan.wb.cur === 'fx-q14' && !!document.querySelector('.fxq .q')), 'Fix it: FAA sample question 14 comes with its question');
    await p.check('.fxq input[value=b]'); await p.waitForTimeout(150);
    ok(/2,950 lb/.test(await p.textContent('.fxq .fb.ok')), 'Fix it: question 14 answered "drain 9 gallons", with the numbers');
    await setFuel(p, 'mainGal', 35); ok(!!(await p.$('.won.par')), 'Fix it: draining 9 gal (to 35) puts it at maximum gross weight, in limits, at par');
    await p.click('#fx-next'); await p.waitForTimeout(700);
    await p.selectOption('#wh-duffel', 'off'); await p.selectOption('#wh-jordan', 'front'); await p.waitForTimeout(250);
    ok(await p.evaluate(() => __plan.wb.cur === 'fx-tail' && !!document.querySelector('.won') && !document.querySelector('.won.par') && /Fixed in 2 changes/.test(document.querySelector('.won').textContent)), 'Fix it: a fix with more changes than needed says so');
    await p.click('#reset-btn'); await p.waitForTimeout(200); await p.selectOption('#wh-alex', 'front'); await p.waitForTimeout(250);
    ok(!!(await p.$('.won.par')), 'Fix it: tail heavy fixed at par by moving a heavy passenger forward');
    await p.click('#fx-next'); await p.waitForTimeout(700); await p.selectOption('#wh-chris', 'rearL'); await p.waitForTimeout(250);
    ok(await p.evaluate(() => __plan.wb.cur === 'fx-nose' && !!document.querySelector('.won.par')), 'Fix it: nose heavy fixed at par by moving the front passenger back');
    const fxs = (await step(p, 7)).fix || {};
    ok(['fx-aux', 'fx-q14', 'fx-tail', 'fx-nose'].every((k) => fxs[k]?.solved?.changes === 1), 'Fix it: all four saved as solved in one change', JSON.stringify(Object.fromEntries(Object.entries(fxs).map(([k, v]) => [k, v.solved]))));
    // a reload keeps everything
    await p.goto('http://site.test/robots-none.html'); await p.goto('http://site.test/planning/#/7/load'); await ready(p); await ready3d(p); await p.waitForTimeout(800);
    l = await L(p);
    ok(l.seat.maya === 'front' && l.fuel.mainGal === 44 && /2,844 lb/.test(await p.textContent('#stat')), 'reload: the loading comes back');
    ok(await p.evaluate(() => ['2', '7'].every((n) => document.querySelector(`#steps li:nth-child(${n})`).classList.contains('done')) && /Fix it 4\/4/.test(document.querySelector('.tabs').textContent)), 'reload: Steps 2 and 7 still ticked, Fix it 4/4');
    ok(/0 of 7/.test(await p.textContent('#nwk h2')), 'NWKRAFT: nothing ticked yet (its steps come in later stages)');
    await go(p, '#/1', 600);
    ok(await p.evaluate(() => !document.body.classList.contains('s3d') && document.getElementById('stage').hidden && __plan.wb.W3 === null || (__plan.wb.W3 && __plan.wb.W3.scene.paused)), 'leaving Step 7 hides the 3D and pauses it');
    await p.waitForTimeout(200);
    errs.push(...e); await b.close();
  }

  if (want('phone')) { // ------------------------------------------------------------ phone, 375 px
    const { b, p, errs: e } = await open({ w: 375, h: 812, url: 'planning/#/1', touch: true });
    await ready(p);
    let wide = [];
    for (const r of [...ROUTES, '#/7/load', '#/7/fix']) { await go(p, r, r.includes('/load') || r.includes('/fix') ? 1500 : 400); const w = await p.evaluate(() => [document.documentElement.scrollWidth, document.querySelector('#notice').getBoundingClientRect().height]); if (w[0] > 375 || w[1] < 10) wide.push(r + ' ' + w); }
    ok(!wide.length, 'phone: no sideways scrolling and the notice on every step', wide.join(', '));
    await go(p, '#/7/load', 600); await ready3d(p);
    for (const [id, v] of [['you', 'pilot'], ['maya', 'front'], ['sam', 'rearR'], ['duffel', 'baggage'], ['carryon', 'baggage'], ['backpack', 'baggage']]) await p.selectOption(`#wh-${id}`, v);
    await p.tap('[data-fill]'); await p.waitForTimeout(400);
    ok(/In limits/.test(await p.textContent('#stat')), 'phone: the airplane loads by the menus and the fill button');
    const reach = await p.evaluate(() => { const w = document.querySelector('.wb3d'); w.scrollTop = w.scrollHeight; const r = document.querySelector('#panel .next').getBoundingClientRect(); return r.bottom <= innerHeight + 2 && r.top >= 0; });
    ok(reach, 'phone: the panel scrolls to its end');
    const tray = await p.evaluate(() => { const c = document.querySelector('.chips'); return c.scrollWidth > c.clientWidth && getComputedStyle(document.querySelector('.chip')).touchAction; });
    ok(tray === 'pan-x', 'phone: the tray scrolls sideways; an upward drag lifts a chip', String(tray));
    errs.push(...e); await b.close();
  }

  if (want('keys')) { // ------------------------------------------------------------ the keyboard
    const { b, p, errs: e } = await open({ w: 1280, h: 800, url: 'planning/#/2/pave' });
    await ready(p);
    await p.keyboard.press('Tab'); ok(await p.evaluate(() => document.activeElement.classList.contains('skip')), 'keys: the first Tab reaches "Skip to the step"');
    await p.keyboard.press('Enter'); await p.waitForTimeout(150);
    ok(await p.evaluate(() => location.hash === '#/2/pave' && document.activeElement.matches('#view h2')), 'keys: the skip link moves to the step without changing it');
    await p.focus('.sgi[data-it=s3] [data-pave=A]'); await p.keyboard.press('Enter'); await p.waitForTimeout(150);
    ok(await p.evaluate(() => document.querySelector('.sgi[data-it=s3]').classList.contains('ok')), 'keys: the sorting buttons answer with Enter');
    await p.focus('#steps a[href="#/7"]'); await p.keyboard.press('Enter'); await p.waitForTimeout(500);
    ok(await p.evaluate(() => location.hash === '#/7'), 'keys: a step on the rail opens with Enter');
    await go(p, '#/7/load', 600); await ready3d(p);
    await p.focus('#wh-maya'); await p.keyboard.press('ArrowDown'); await p.waitForTimeout(250);
    ok((await L(p)).seat.maya === 'front', 'keys: a chip’s menu places it with the arrow keys');
    await p.focus('[data-fd=mainGal][data-d="1"]'); await p.keyboard.press('Enter'); await p.keyboard.press('Space'); await p.waitForTimeout(250);
    ok((await L(p)).fuel.mainGal === 2, 'keys: the fuel buttons add a gallon per press');
    errs.push(...e); await b.close();
  }

  if (want('rm')) { // ------------------------------------------------------------ reduced motion
    const { b, p, errs: e } = await open({ w: 1280, h: 800, url: 'planning/#/7/learn', reduced: true });
    await ready(p); await p.waitForTimeout(300);
    await p.click('#play-b'); await p.waitForTimeout(60);
    ok(await p.evaluate(() => { const svg = document.querySelector('#env-b'), mv = svg.querySelector('.mv'), ld = svg.querySelector('.pt.ld'); const t = ld.getAttribute('transform').match(/translate\(([\d.]+),([\d.]+)\)/); return Math.abs(+mv.getAttribute('cx') - +t[1]) < 1.5 && Math.abs(+mv.getAttribute('cy') - +t[2]) < 1.5; }), 'reduced motion: the fuel-burn dot jumps straight to landing');
    await go(p, '#/2/imsafe'); ok(await p.evaluate(() => getComputedStyle(document.querySelector('.imc')).animationName === 'none'), 'reduced motion: the cards do not slide in');
    errs.push(...e); await b.close();
  }

  if (want('nogl')) { // ------------------------------------------------------------ no WebGL
    const { b, p, errs: e } = await open({ w: 1280, h: 800, url: 'robots-none.html' });
    await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
    await p.goto('http://site.test/planning/#/7/load'); await ready(p); await p.waitForTimeout(1500);
    ok(await p.evaluate(() => { const f = document.getElementById('fb3d'); return f && !f.hidden && !!f.querySelector('.smap [data-drop=front]') && /Retry 3D/.test(f.textContent); }), 'no WebGL: a seat map stands in for the 3D, with Retry 3D');
    await dragTo(p, 'maya', '.smap [data-drop=front]'); await dragTo(p, 'you', '.smap [data-drop=pilot]');
    ok(await p.evaluate(() => __plan.wb.L.seat.maya === 'front' && /Maya/.test(document.querySelector('.smap [data-drop=front]').textContent)), 'no WebGL: people drag onto the seat map');
    await p.selectOption('#wh-sam', 'rearL'); await p.click('[data-fill]'); await p.waitForTimeout(300);
    ok(/Sam/.test(await p.textContent('.smap [data-drop=rearL]')) && /44 gal main/.test(await p.textContent('.smap .wingz')) && !!(await p.$('#envbox svg .pt.to')), 'no WebGL: the menus, the seat map, the table and the envelope still work');
    ok(await p.evaluate(() => { const l = document.getElementById('labels'); return !l || getComputedStyle(l).display === 'none' || ![...l.querySelectorAll('.lbl')].some((x) => x.getBoundingClientRect().width > 0); }), 'no WebGL: no 3D name tags float over the seat map');
    errs.push(...e.filter((x) => !/WebGL|webgl|THREE/.test(x))); await b.close();
  }
  process.exit(report(res, errs) || errs.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
