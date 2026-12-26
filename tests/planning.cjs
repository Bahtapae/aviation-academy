// Section 11, Plan a Complete Flight (planning/). Stage 1: the shell (ten steps, the training-only notice on every
// screen, NWKRAFT, routing and lesson links, Sources and the Pending CFI review flags), Step 1 (mission briefing),
// Step 2 (IMSAFE, PAVE and its sorting game, the personal minimums builder, eight graded questions) and Step 7 (weight
// and balance: Learn, loading by drag-and-drop onto the 3D airplane, the live envelope and table, the graded worksheet
// with carry-forward, Fix it), saved progress across a reload, a phone at 375 px, the keyboard, reduced motion, and
// no WebGL (the seat map stands in for the 3D).
// Build stage 2 adds Step 4 (route on the sectional: the chart, drawing the course line, the plotter, the graded
// measurements, checkpoints, airspace, the side view and the altitude), Step 5 (the wind triangle, the heading chain,
// the graded paper navigation log with carry-forward, the E6B), Step 8 (the tank gauge, the reserve lines, the what-if
// sliders, the graded fuel check), the glossary cards and the mistake-to-lesson links (every one opens its exact spot).
// Build stage 3 adds Step 3 (weather: the decoders, the cockpit view, the 91.155 box, winds aloft into the log, hazards on
// the map, the graded go/no-go), Step 6 (performance: density altitude, wind components, the chart reader, the graded
// check), Step 9 (airports: the Chart Supplement decoder, the pattern with the 45° entry, the frequency card, NOTAMs,
// the TFR, the gotcha re-plan) and the hint ladder on every graded step.
// Build stage 4 adds Step 10 (the flight plan form, open/close, Fly your plan, the diversion), the four capstones (packet,
// task sheets with no lessons, hints that cost points, hand-in, results with every mistake explained, Retry with new
// numbers, the night look), the checkride (locked until the four are done, the clock, no hints, the examiner's questions),
// the kneeboard card (and its print view), the logbook, phone, keyboard and reduced motion on all of them.
// CHROME=/usr/bin/google-chrome node tests/planning.cjs      (no server: request routing; about 14 minutes)
// ONLY=desktop,phone,keys,rm,nogl,route,navlog,fuel,links,gloss,phone2,keys2,rm2,weather,perf,airports,hints,links3,phone3,keys3,rm3,fly,caps,ride,kb,phone4,keys4,rm4 runs just those blocks.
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
const ROUTES = ['#/1', '#/2/imsafe', '#/2/pave', '#/2/minimums', '#/2/check', '#/3', '#/4', '#/4/checkpoints', '#/4/airspace', '#/4/altitude', '#/5', '#/5/chain', '#/5/log', '#/6', '#/7/learn', '#/7/work', '#/8', '#/8/check', '#/9', '#/10', '#/3/cockpit', '#/3/minimums', '#/3/aloft', '#/3/hazards', '#/3/check', '#/6/wind', '#/6/takeoff', '#/6/landing', '#/6/check', '#/9/pattern', '#/9/freqs', '#/9/notams', '#/9/tfr', '#/9/check', '#/10/form', '#/10/open', '#/10/divert', '#/10/check'];
// Stage 4: fill a capstone's (or the checkride's) task sheets with the engine's own answers, except the planted slips
const hhmm4 = (m) => String(Math.floor(Math.round(m) / 60)).padStart(2, '0') + String(Math.round(m) % 60).padStart(2, '0');
async function fillCap(p, base, slips = {}) {
  const tasks = await p.evaluate(() => __plan.capstone.def.tasks);
  for (const t of tasks) {
    await go(p, `${base}/${t}`, 450);
    const exp = await p.evaluate((t) => __plan.capstone.grade().tasks[t].results.map((r) => ({ id: r.id, expected: r.expected })), t);
    for (const r of exp) {
      let v = typeof r.expected === 'number' ? String(Math.round(r.expected * 100) / 100) : r.expected;
      if (t === 'file' && (r.id === 'eet' || r.id === 'endurance')) v = hhmm4(r.expected);
      if (slips[t + '.' + r.id] != null) v = String(slips[t + '.' + r.id](r.expected));
      if (await p.$(`#k-${t}-${r.id}`)) await p.fill(`#k-${t}-${r.id}`, v);
      else { const rb = await p.$(`input[name="k-${t}-${r.id}"][value="${v}"]`); if (rb) await rb.check(); }
    }
  }
  await p.waitForTimeout(250);
  return tasks;
}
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
    await go(p, '#/10'); ok(/File and fly/.test(await p.textContent('#view h2')) && !/build stage/.test(await p.textContent('#view')), 'Step 10 is built: no step says a later stage builds it');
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
    ok(await p.evaluate(() => document.querySelector('.sgi[data-it=s1]').classList.contains('ok') && document.querySelector('.sgi[data-it=s2]').classList.contains('no') && /Not quite\. /.test(document.querySelector('.sgi[data-it=s2] .why').textContent) && document.querySelector('.sgi[data-it=s2] [data-pave=P]').disabled), 'PAVE sort: right and wrong are marked, the answer and reason shown, first answer locked');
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
    const card = () => p.evaluate(() => { const c = document.querySelector('.qz'); return { id: c.dataset.q, res: c.querySelector('.qc-res')?.className || '', text: c.textContent, link: c.querySelector('.qc-learn a')?.getAttribute('href') || '', off: [...c.querySelectorAll('[data-a]')].every((b) => b.disabled), n: document.querySelectorAll('.qz').length }; });
    await p.click(`.qz [data-a=${qs[0][1]}]`); await p.waitForTimeout(100); const c1 = await card(); await p.click('.qz [data-go="1"]'); await p.click(`.qz [data-a=${qs[1][2]}]`); await p.waitForTimeout(100); const c2 = await card();
    ok(c1.id === qs[0][0] && c1.n === 1 && / ok/.test(c1.res) && c2.id === qs[1][0] && / no/.test(c2.res) && / is right\./.test(c2.text) && c2.link.includes('?l=risk-') && c2.off, 'questions: one at a time; right and wrong explained, with the answer, the source and a lesson link; first answer locked', JSON.stringify([c1.res, c2.res, c2.link]));
    for (const q of qs.slice(2)) { await p.keyboard.press('Enter'); await p.click(`.qz [data-a=${q[1]}]`); }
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
    ok(await p.evaluate(() => __plan.wb.cur === 'fx-q14' && !!document.querySelector('.fxq .qz')), 'Fix it: FAA sample question 14 comes with its question');
    await p.click('.fxq [data-a=b]'); await p.waitForTimeout(150);
    ok(/2,950 lb/.test(await p.textContent('.fxq .qc-res.ok')), 'Fix it: question 14 answered "drain 9 gallons", with the numbers');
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
    await p.waitForFunction(() => { const e = document.querySelector('.smap [data-drop=front]'), t = performance.now(); if (window.__sm !== e) { window.__sm = e; window.__smt = t; } return e && t - window.__smt > 2500; });   // the map is drawn once more when the airplane's picture is there
    ok(await p.evaluate(() => { const f = document.getElementById('fb3d'); return f && !f.hidden && !!f.querySelector('.smap [data-drop=front]') && /Retry 3D/.test(f.textContent); }), 'no WebGL: a seat map stands in for the 3D, with Retry 3D');
    await dragTo(p, 'maya', '.smap [data-drop=front]'); await dragTo(p, 'you', '.smap [data-drop=pilot]');
    ok(await p.evaluate(() => __plan.wb.L.seat.maya === 'front' && /Maya/.test(document.querySelector('.smap [data-drop=front]').textContent)), 'no WebGL: people drag onto the seat map');
    await p.selectOption('#wh-sam', 'rearL'); await p.click('[data-fill]'); await p.waitForTimeout(300);
    ok(/Sam/.test(await p.textContent('.smap [data-drop=rearL]')) && /44 gal main/.test(await p.textContent('.smap .wingz')) && !!(await p.$('#envbox svg .pt.to')), 'no WebGL: the menus, the seat map, the table and the envelope still work');
    ok(await p.evaluate(() => { const l = document.getElementById('labels'); return !l || getComputedStyle(l).display === 'none' || ![...l.querySelectorAll('.lbl')].some((x) => x.getBoundingClientRect().width > 0); }), 'no WebGL: no 3D name tags float over the seat map');
    errs.push(...e.filter((x) => !/WebGL|webgl|THREE/.test(x))); await b.close();
  }

  // ================================================================ build stage 2
  // the screen point of a chart pixel (the chart is one SVG in the picture's own pixels)
  const chartPt = (p, x, y) => p.evaluate(([x, y]) => { const m = __plan.route.cv.svg.getScreenCTM(); return { x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f }; }, [x, y]);
  // every field's right answer from the right numbers before it (the spec on the page computes it)
  const truthOf = (p, which, ctx = {}) => p.evaluate(([w, c]) => { const s = __plan[w].spec, t = {}; for (const f of s.fields) t[f.id] = f.compute(t, c); return t; }, [which, ctx]);
  const r1 = (x) => Math.round(x * 10) / 10;

  if (want('route')) { // ------------------------------------------------------------ Step 4
    const { b, p, errs: e } = await open({ w: 1440, h: 900, url: 'planning/#/4/draw' });
    await ready(p); await p.waitForTimeout(600);
    const A = await p.evaluate(() => { const sc = __plan.D.scenario; return { from: sc.route.from, to: sc.route.to, alt: sc.route.alternate, ap: sc.airports }; });
    ok(await p.evaluate(() => { const v = __plan.route.cv; return v.k > 0.1 && /^[-\d.]+ [-\d.]+ [\d.]+ [\d.]+$/.test(v.svg.getAttribute('viewBox')) && !!document.querySelector('.cv-img'); }), 'Step 4: the chart opens, fitted to the route');
    ok(await p.evaluate(() => document.querySelectorAll('.cv-grid .ov-mer').length === 6), 'Step 4: six helper meridians are drawn');
    // drawing the line by pressing the airports on the chart, the wrong way first
    await p.click('[data-act=draw]'); await p.waitForTimeout(200);
    let q = await chartPt(p, A.ap[A.to].chart.x, A.ap[A.to].chart.y); await p.mouse.click(q.x, q.y); await p.waitForTimeout(200);
    ok(/Start at the departure airport/.test(await p.textContent('#drawmsg')), 'Step 4: starting the line at the destination is caught');
    await p.evaluate(() => __plan.route.cv.fit([600, 0, 1500, 2500])); await p.waitForTimeout(200);   // Le Mars, the alternate, is north of the route's view
    q = await chartPt(p, A.ap[A.alt].chart.x, A.ap[A.alt].chart.y); await p.mouse.click(q.x, q.y); await p.waitForTimeout(200);
    ok(/alternate/.test(await p.textContent('#drawmsg')), 'Step 4: starting at the alternate is caught');
    await p.evaluate(() => __plan.route.cv.fitRoute()); await p.waitForTimeout(200);
    q = await chartPt(p, A.ap[A.from].chart.x, A.ap[A.from].chart.y); await p.mouse.click(q.x, q.y); await p.waitForTimeout(200);
    q = await chartPt(p, A.ap[A.to].chart.x, A.ap[A.to].chart.y); await p.mouse.click(q.x, q.y); await p.waitForTimeout(300);
    ok((await step(p, 4)).drawn && !!(await p.$('.cv-over .ov-course')), 'Step 4: pressing the two airports on the chart draws the course line');
    // zoom: the wheel zooms, Fit goes back, the full-size picture loads when zoomed in
    const k0 = await p.evaluate(() => __plan.route.cv.k);
    const bx = await p.locator('.cv-box').boundingBox(); await p.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2);
    for (let i = 0; i < 6; i++) { await p.mouse.wheel(0, -300); await p.waitForTimeout(60); }
    await p.waitForTimeout(400);
    ok(await p.evaluate((k0) => __plan.route.cv.k > k0 * 2 && /fig78-full/.test(document.querySelector('.cv-img').getAttribute('href')), k0), 'Step 4: the wheel zooms in and the full-size chart picture takes over');
    await p.click('.cv-ui [data-z=fit]'); await p.waitForTimeout(300);
    ok(await p.evaluate((k0) => Math.abs(__plan.route.cv.k - k0) / k0 < 0.05, k0), 'Step 4: Fit shows the whole route again');
    // the plotter
    await p.click('[data-act=plotter]'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => __plan.route.plotter.on && getComputedStyle(__plan.route.plotter.el).display !== 'none'), 'Step 4: the plotter shows on the chart');
    const pl0 = await p.evaluate(() => __plan.route.plotter.state());
    const hole = await chartPt(p, pl0.x, pl0.y); await p.mouse.move(hole.x + 8, hole.y + 30); await p.mouse.down(); await p.mouse.move(hole.x + 60, hole.y + 60, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(150);
    const pl1 = await p.evaluate(() => __plan.route.plotter.state());
    ok(Math.abs(pl1.x - pl0.x) > 20 && Math.abs(pl1.a - pl0.a) < 0.01, 'Step 4: dragging the ruler slides the plotter without turning it', `${pl0.x}->${pl1.x}`);
    await p.click('[data-act=show-course]'); await p.waitForTimeout(400);
    const crs = await p.evaluate(() => ({ c: __plan.route.plotter.course(), tc: __plan.route.G.tc }));
    ok(Math.abs(crs.c - crs.tc) < 1, 'Step 4: “Show me: course” lays the plotter so it reads the true course within 1° of the engine', `${crs.c.toFixed(2)} vs ${crs.tc.toFixed(2)}`);
    const dist = await p.evaluate(() => { const r = __plan.route; r.plotter.zeroOn(r.G.legs[0] && __plan.D.scenario.airports[__plan.D.scenario.route.from].chart, __plan.D.scenario.airports[__plan.D.scenario.route.to].chart); return { nm: r.plotter.scaleAt(__plan.D.scenario.airports[__plan.D.scenario.route.to].chart).nm, d: r.G.distNM }; });
    ok(Math.abs(dist.nm - dist.d) < 1, 'Step 4: the plotter’s NM scale reads the distance within 1 NM of the engine', `${dist.nm.toFixed(2)} vs ${dist.d.toFixed(2)}`);
    await p.check('[data-act=aid]'); await p.waitForTimeout(150);
    ok(/Protractor at the north end of a meridian: 3\d\d\.\d°/.test(await p.textContent('#aid')), 'Step 4: the reading aid reads the plotter');
    // typed-but-unchecked entries survive the panel redraw that “Show me” does
    await p.fill('#meas [name=tc]', '123'); await p.click('[data-act=show-dist]'); await p.waitForTimeout(400);
    ok(await p.inputValue('#meas [name=tc]') === '123', 'Step 4: a typed true course stays in its box after “Show me: distance” redraws the panel');
    // the measurements: a reciprocal course first, then the right numbers
    const rt = await truthOf(p, 'route');
    await p.fill('#meas [name=tc]', String(Math.round(rt.tc + 180) % 360));
    for (const k of Object.keys(rt).filter((k) => k.startsWith('d_'))) await p.fill(`#meas [name="${k}"]`, String(Math.round(rt[k] * 1.15078)));
    await p.click('#meas button[type=submit]'); await p.waitForTimeout(300);
    let txt = await p.textContent('#measres');
    ok(/0 of \d right/.test(txt) && /reciprocal/.test(txt) && /statute-mile/.test(txt), 'Step 4: a reciprocal course and statute miles are named as the likely mistakes', txt.slice(0, 160));
    const href = await p.getAttribute('#measres .res li.no .go', 'href');
    ok(/#\/4\/draw\?l=route-draw&s=reciprocal/.test(href), 'Step 4: the reciprocal mistake links to the exact spot in its lesson', href);
    await p.click('#measres .res li.no .go'); await p.waitForTimeout(500);
    ok(await p.evaluate(() => document.querySelector('#lesson-route-draw [data-spot=reciprocal]').classList.contains('hl')), 'Step 4: following the link lights up that spot');
    await p.fill('#meas [name=tc]', String(Math.round(rt.tc)));
    for (const k of Object.keys(rt).filter((k) => k.startsWith('d_'))) await p.fill(`#meas [name="${k}"]`, String(r1(rt[k])));
    await p.click('#meas button[type=submit]'); await p.waitForTimeout(300);
    txt = await p.textContent('#measres .score'); const nF = Object.keys(rt).length;
    ok(txt.trim() === `${nF} of ${nF} right`, 'Step 4: the right course and distances all check', txt);
    // checkpoints: pick on the chart and in the list
    await go(p, '#/4/checkpoints', 700);
    const cands = await p.evaluate(() => __plan.route.G.candidates.map((c) => ({ id: c.id, good: !!c.good, x: c.chart.x, y: c.chart.y })));
    const g1 = cands.find((c) => c.good); q = await chartPt(p, g1.x, g1.y); await p.mouse.click(q.x, q.y); await p.waitForTimeout(300);
    ok(await p.getAttribute(`.cand[data-cand="${g1.id}"]`, 'aria-pressed') === 'true', 'Step 4: pressing a numbered place on the chart picks it');
    const bad = cands.find((c) => !c.good); await p.click(`.cand[data-cand="${bad.id}"]`); await p.waitForTimeout(200);
    await p.click('[data-act=cpcheck]'); await p.waitForTimeout(300);
    txt = await p.textContent('.rpanel');
    ok(/Not a good checkpoint/.test(txt) && /You left out a good one/.test(txt) && /Good pick/.test(txt), 'Step 4: checkpoints are graded one by one with the reason');
    for (const c of cands) { const on = await p.getAttribute(`.cand[data-cand="${c.id}"]`, 'aria-pressed') === 'true'; if (on !== c.good) { await p.click(`.cand[data-cand="${c.id}"]`); await p.waitForTimeout(150); } }
    await p.click('[data-act=cpcheck]'); await p.waitForTimeout(300);
    ok(new RegExp(`^${cands.length} of ${cands.length} choices right`).test((await p.textContent('.rpanel .score')).trim()), 'Step 4: the good checkpoints alone score them all right');
    ok(/The longest is \d+\.\d NM/.test(await p.textContent('.spc')), 'Step 4: the spacing bar names the longest gap');
    // airspace
    await go(p, '#/4/airspace', 700);
    ok(await p.evaluate(() => document.querySelectorAll('.segs .seg').length === __plan.route.G.airspace.length && document.querySelectorAll('.cv-over .ov-seg').length === __plan.route.G.airspace.length), 'Step 4: every airspace part along the line is listed and coloured on the chart');
    await p.hover('.segs .seg:last-child'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => document.querySelector('.cv-over .ov-seg.hot')?.dataset.seg === document.querySelector('.segs .seg:last-child').dataset.seg), 'Step 4: pointing at an airspace part lights it on the chart');
    ok(/Class D/.test(await p.textContent('.segs .seg:last-child')) && /Needed/.test(await p.textContent('.segs .seg:last-child .segs .req, .segs .seg:last-child dl')), 'Step 4: Class D says radio contact is needed');
    // the side view and the altitude
    await go(p, '#/4/altitude', 700);
    ok(await p.evaluate(() => !!document.querySelector('svg.profile .pground') && document.querySelectorAll('svg.profile .pobs').length === __plan.route.G.obstacles.length && document.querySelectorAll('svg.profile .pmef').length === __plan.route.G.mefs.length), 'Step 4: the side view draws the ground, every obstacle and the MEFs');
    await p.check('.altpick input[value="5500"]'); await p.waitForTimeout(200);
    ok(/this is not/.test(await p.textContent('#altchk')), 'Step 4: 5,500 ft (westbound) is flagged by 91.159 as soon as it is picked');
    await p.check('.reasons input[value=east]'); await p.click('[data-act=altcheck]'); await p.waitForTimeout(250);
    ok(/breaks the cruising altitude rule/.test(await p.textContent('#altres')), 'Step 4: a wrong altitude is graded with the reason');
    await p.check('.altpick input[value="4500"]'); await p.check('.reasons input[value=west]'); await p.click('[data-act=altcheck]'); await p.waitForTimeout(250);
    txt = await p.textContent('#altres');
    ok(/legal and clear of the terrain/.test(txt) && /Reason: right/.test(txt.replace(/\s+/g, ' ')), 'Step 4: 4,500 ft for the westbound reason is right', txt.slice(0, 160));
    ok((await step(p, 4)).done, 'Step 4: done once measured, checkpoints checked and the altitude graded');
    ok(await p.evaluate(() => document.querySelector('#steps a[href="#/4"]').getAttribute('aria-label').includes('done')), 'Step 4: the rail shows it done');
    errs.push(...e); await b.close();
  }

  if (want('navlog')) { // ------------------------------------------------------------ Step 5
    const { b, p, errs: e } = await open({ w: 1440, h: 900, url: 'planning/#/5/wind' });
    await ready(p); await p.waitForTimeout(500);
    let rd = await p.textContent('#wtread');
    ok(/−3\.2°/.test(rd) && /344°/.test(rd) && /148 kt/.test(rd), 'Step 5: the wind triangle reads this trip: WCA −3.2°, TH 344°, GS 148 kt', rd.replace(/\s+/g, ' '));
    // the PHAK's example on the triangle: wind 360/10, TC 031, TAS 115 gives about 3° left and GS 106 (PHAK 16-20)
    await p.evaluate(() => { const t = __plan.navlog.tri; t.tc = 31; }); await p.fill('#wd', '360'); await p.dispatchEvent('#wd', 'change'); await p.fill('#ws', '10'); await p.dispatchEvent('#ws', 'change');
    await p.evaluate(() => { const s = document.querySelector('#tas'); s.value = 115; s.dispatchEvent(new Event('input')); }); await p.waitForTimeout(200);
    rd = await p.textContent('#wtread');
    ok(/−2\.\d°/.test(rd) && /106 kt/.test(rd), 'Step 5: the triangle gives the PHAK’s worked example (about 3° left, 106 kt)', rd.replace(/\s+/g, ' '));
    const kn = await p.locator('[data-knob]').boundingBox(), dl = await p.evaluate(() => { const svg = document.querySelector('.wtri'), m = svg.getScreenCTM(); return { x: m.a * 520 + m.e, y: m.d * 262 + m.f, k: m.a }; });
    await p.mouse.move(kn.x + kn.width / 2, kn.y + kn.height / 2); await p.mouse.down(); await p.mouse.move(dl.x + 30 * 1.9 * dl.k, dl.y, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(200);
    ok(await p.evaluate(() => { const t = __plan.navlog.tri; return t.wd === 90 && t.ws === 30; }), 'Step 5: dragging the wind dot to the east at the 30 kt ring sets wind 090 at 30', JSON.stringify(await p.evaluate(() => __plan.navlog.tri)));
    await p.click('[data-act=plan]'); await p.waitForTimeout(150);
    // the heading chain
    await go(p, '#/5/chain', 500);
    await p.click('[data-act=step]'); await p.click('[data-act=step]'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => document.querySelectorAll('#chain td.in').length === 2 && /WCA/.test(document.querySelector('#chainwhy').textContent)), 'Step 5: Next step fills the chain one column at a time and says why');
    await p.click('[data-act=play]'); await p.waitForTimeout(8500);
    ok(await p.evaluate(() => document.querySelectorAll('#chain td.in').length === 7 && /023/.test(document.querySelector('#chainwhy').textContent)), 'Step 5: Play it all ends on the compass heading 023°');
    // the navigation log: one wrong sign first, carried forward, then the rest right
    await go(p, '#/5/log', 600);
    const t = await truthOf(p, 'navlog');
    const val = (k) => (/^(tc|th|mh|ch)$/.test(k) ? Math.round(t[k]) : k === 'gs' ? Math.round(t[k]) : r1(t[k]));
    for (const k of Object.keys(t)) { const el = await p.$(`#nlform [name="${k}"]`); if (el) await el.fill(String(val(k))); }
    await p.fill('#nlform [name=wca]', String(-val('wca'))); await p.fill('#nlform [name=th]', String(Math.round(t.tc - t.wca))); await p.fill('#nlform [name=mh]', String(Math.round(t.tc - t.wca - 3))); await p.fill('#nlform [name=ch]', String(Math.round(t.tc - t.wca - 3)));
    await p.click('#nlform button[type=submit]'); await p.waitForTimeout(400);
    let g = await p.evaluate(() => __plan.navlog.grade());
    const wr = g.results.filter((r) => !r.ok).map((r) => r.id), car = g.results.filter((r) => r.carried).map((r) => r.id);
    ok(wr.join() === 'wca' && car.includes('th') && car.includes('mh') && car.includes('ch'), 'Step 5: a flipped wind correction is the one mistake; the headings built on it are right from the student’s own numbers', `wrong ${wr} carried ${car}`);
    ok(await p.evaluate(() => document.querySelector('#nlform td.in.no input[name=wca]') && document.querySelectorAll('#nlform td.in.ok').length > 10), 'Step 5: the log marks each cell right or wrong');
    const lk = await p.getAttribute('#nlres .res li.no .go', 'href');
    await p.click('#nlres .res li.no .go'); await p.waitForTimeout(600);
    ok(await p.evaluate((h) => { const m = h.match(/l=([\w-]+)&s=([\w-]+)/); return !!m && document.querySelector(`#lesson-${m[1]} [data-spot="${m[2]}"]`)?.classList.contains('hl'); }, lk), 'Step 5: the mistake’s lesson link lights its exact spot', lk);
    await go(p, '#/5/log', 600);
    await p.fill('#nlform [name=wca]', String(val('wca'))); await p.fill('#nlform [name=th]', String(val('th'))); await p.fill('#nlform [name=mh]', String(val('mh'))); await p.fill('#nlform [name=ch]', String(val('ch')));
    await p.click('#nlform button[type=submit]'); await p.waitForTimeout(400);
    g = await p.evaluate(() => __plan.navlog.grade());
    ok(g.score.right === g.score.total && g.score.total >= 20, 'Step 5: the right log checks in every cell', `${g.score.right}/${g.score.total}`);
    ok((await step(p, 5)).done, 'Step 5: done once the log is checked');
    // the E6B opens beside the log
    await p.click('[data-act=e6b]'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => { const h = document.querySelector('#e6host'); return !h.hidden && !!h.querySelector('.e6-wind, .e6-wheel') && getComputedStyle(h).position !== 'absolute'; }), 'Step 5: the E6B opens beside the log');
    errs.push(...e); await b.close();
  }

  if (want('fuel')) { // ------------------------------------------------------------ Step 8
    const { b, p, errs: e } = await open({ w: 1440, h: 900, url: 'planning/#/8/plan' });
    await ready(p); await p.waitForTimeout(500);
    const fp = await p.evaluate(() => { const f = __plan.fuel.cur(); return { left: f.leftGal, res: f.reserveGal, req: f.requiredGal, legs: f.L.rows.length }; });
    ok(await p.evaluate((n) => document.querySelectorAll('.ftank .ft-seg').length === n + 2 && !!document.querySelector('.ftank .ft-res') && document.querySelectorAll('.fbt .fbar.leg').length === n, fp.legs), 'Step 8: the gauge shows taxi, climb and each leg as bars, and the red reserve line');
    ok(Math.abs(fp.left - 39) < 0.06 && Math.abs(fp.res - 5.75) < 0.01 && Math.abs(fp.req - 10.75) < 0.06, 'Step 8: 39.0 gal left at landing, reserve 5.8, required 10.8', JSON.stringify(fp));
    ok(/Legal reserve met/.test(await p.textContent('#fstat')), 'Step 8: full tanks meet the legal reserve');
    await p.click('[data-try=b]'); await p.waitForTimeout(300);
    ok(/not legal to start/.test(await p.textContent('#fstat')) && !!(await p.$('.ftank .ft-short')) && /no longer legal/.test(await p.textContent('#trywhy')), 'Step 8: only the fuel required plus 5 kt more headwind cuts into the reserve, and says so');
    await p.click('[data-try=c]'); await p.waitForTimeout(300);
    ok(/Legal reserve met/.test(await p.textContent('#fstat')), 'Step 8: exactly the fuel required, no extra wind, is just legal');
    const before = await p.evaluate(() => __plan.fuel.cur().leftGal);
    await p.evaluate(() => { const s = document.querySelector('#hw'); s.value = 20; s.dispatchEvent(new Event('input')); }); await p.waitForTimeout(200);
    const after = await p.evaluate(() => __plan.fuel.cur().leftGal);
    ok(after < before - 0.3 && /\+20 kt/.test(await p.textContent('#hwv')), 'Step 8: the headwind slider shrinks what is left at landing', `${before} -> ${after}`);
    await p.click('[data-act=reset]'); await p.waitForTimeout(200);
    ok(!(await p.$('.ftank .ft-pers')) && /Set one in Step 2/.test(await p.textContent('#fdesk')), 'Step 8: without a personal reserve there is one line and a pointer to Step 2');
    await p.evaluate(() => __plan.store.setMinimums({ ...(__plan.store.minimums() || {}), reserveMin: 60 })); await go(p, '#/8/check', 300); await go(p, '#/8/plan', 500);
    ok(!!(await p.$('.ftank .ft-pers')) && /Your 60 min reserve met/.test(await p.textContent('#fstat')), 'Step 8: the personal reserve from Step 2 shows as a second line');
    // the check: own navlog total carried forward, then a night reserve mistake
    await p.evaluate(() => __plan.store.setStep(5, { entries: { ...(__plan.store.step(5).entries || {}), totGal: '5.0' } }));
    await go(p, '#/8/check', 600);
    ok(/5\.0 gal/.test(await p.textContent('#lesson-fuel-check')), 'Step 8: the check names the student’s own navigation log total');
    await p.fill('#fc-flight', '5.0'); await p.fill('#fc-reserve', '8.6'); await p.fill('#fc-required', '14.6');
    await p.check('input[name=fc-met][value=yes]'); await p.check('input[name=fc-stop][value=no]');
    await p.click('#fc-check'); await p.waitForTimeout(400);
    let g = await p.evaluate(() => __plan.fuel.grade());
    const res = Object.fromEntries(g.results.map((r) => [r.id, r]));
    ok(res.flight.ok && res.flight.carried, 'Step 8: the flight fuel from the student’s own log counts (carried forward)');
    ok(!res.reserve.ok && res.reserve.cause.id === 'night' && res.required.ok && res.required.carried, 'Step 8: a 45-minute reserve is named as the night rule; the total built on it still counts');
    const lk = await p.getAttribute('#fc-res .res li.no .go', 'href');
    ok(/#\/8\/plan\?l=fuel-reserve&s=rule/.test(lk), 'Step 8: the reserve mistake links to the rule in its lesson', lk);
    await p.click('#fc-res .res li.no .go'); await p.waitForTimeout(600);
    ok(await p.evaluate(() => document.querySelector('#lesson-fuel-reserve [data-spot=rule]').classList.contains('hl')), 'Step 8: the link lights up the 91.151 rule');
    await go(p, '#/8/check', 600);
    await p.fill('#fc-reserve', '5.8'); await p.fill('#fc-required', '11.8'); await p.click('#fc-check'); await p.waitForTimeout(400);
    g = await p.evaluate(() => __plan.fuel.grade());
    ok(g.score.right === g.score.total, 'Step 8: the corrected plan checks', `${g.score.right}/${g.score.total}`);
    ok((await step(p, 8)).done && /1 of 7/.test(await p.textContent('#nwk h2')) && await p.evaluate(() => [...document.querySelectorAll('#nwk li')].find((li) => /Fuel/.test(li.textContent)).classList.contains('on')), 'Step 8: done, and NWKRAFT ticks F (fuel requirements)');
    await p.reload(); await ready(p); await p.waitForTimeout(500);
    ok(await p.inputValue('#fc-reserve') === '5.8' && /of \d right/.test(await p.textContent('#fc-res')), 'Step 8: the answers and the marks survive a reload');
    errs.push(...e); await b.close();
  }

  if (want('links')) { // ------------------------------------------------------------ every mistake link opens its exact spot
    const { b, p, errs: e } = await open({ w: 1440, h: 900, url: 'planning/#/4/draw' });
    await ready(p); await p.waitForTimeout(500);
    const pairs = new Map();
    const collect = async (w) => { for (const [l, s] of await p.evaluate((w) => { const out = []; for (const f of __plan[w].spec.fields) { if (f.spot) out.push([f.lesson, f.spot]); for (const c of f.causes || []) out.push([c.lesson || f.lesson, c.spot || f.spot]); } return out; }, w)) if (l && s) pairs.set(l + '|' + s, [l, s]); };
    await collect('route'); await go(p, '#/5/log', 600); await collect('navlog'); await go(p, '#/8/check', 600); await collect('fuel');
    for (const x of [['route-checkpoints', 'combos'], ['route-checkpoints', 'yellow'], ['route-altitude', 'rule'], ['route-altitude', 'mc']]) pairs.set(x.join('|'), x);
    const miss = [];
    for (const [l, s] of pairs.values()) {
      const url = await p.evaluate(([l, s]) => { const d = __plan.D.lessonById[l]; return `#/${d.step}/${d.page || ''}?l=${l}&s=${s}`.replace('/?', '?'); }, [l, s]);
      await go(p, url, 700);
      const hit = await p.evaluate(([l, s]) => { const el = document.querySelector(`#lesson-${l} [data-spot="${s}"]`); if (!el) return 'missing'; const r = el.getBoundingClientRect(); return el.classList.contains('hl') && r.bottom > 0 && r.top < innerHeight ? 'ok' : 'not lit or off screen'; }, [l, s]);
      if (hit !== 'ok') miss.push(`${l}/${s}: ${hit}`);
    }
    ok(!miss.length && pairs.size >= 20, `mistake links: all ${pairs.size} lesson spots named by the Step 4, 5 and 8 grading exist, scroll into view and light up`, miss.join('; '));
    errs.push(...e); await b.close();
  }

  if (want('gloss')) { // ------------------------------------------------------------ glossary cards
    const { b, p, errs: e } = await open({ w: 1440, h: 900, url: 'planning/#/5/wind' });
    await ready(p); await p.waitForTimeout(500);
    const terms = await p.evaluate(() => Object.keys(__plan.D.glossary.terms).length);
    ok(terms >= 30, 'glossary: the terms load', String(terms));
    await p.hover('button.gl[data-gl=wca]'); await p.waitForTimeout(250);
    ok(await p.evaluate(() => { const c = document.getElementById('gl-card'); return c && !c.hidden && /Wind correction angle/i.test(c.textContent) && /PHAK|FAA/.test(c.querySelector('.glc').textContent); }), 'glossary: hovering a term shows its card with the FAA source');
    await p.click('button.gl[data-gl=wca]'); await p.waitForTimeout(250);
    ok(await p.evaluate(() => document.getElementById('gl-card').classList.contains('pinned') && document.activeElement?.classList.contains('glgo')), 'glossary: a tap pins the card and moves focus to its lesson link');
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => document.getElementById('gl-card').hidden && document.activeElement?.dataset.gl === 'wca'), 'glossary: Escape closes it and puts focus back on the term');
    await p.click('button.gl[data-gl=wca]'); await p.waitForTimeout(200); await p.click('#gl-card .glgo'); await p.waitForTimeout(600);
    ok(await p.evaluate(() => /l=/.test(location.hash) && document.getElementById('gl-card').hidden), 'glossary: the card’s link goes to the lesson');
    // every term in the pages so far points at a lesson that exists
    const bad = await p.evaluate(() => Object.entries(__plan.D.glossary.terms).filter(([, t]) => !__plan.D.lessonById[t.lesson]).map(([k]) => k));
    ok(!bad.length, 'glossary: every term links to a lesson that exists', bad.join());
    await go(p, '#/7/learn', 800);
    ok(await p.evaluate(() => document.querySelectorAll('button.gl[data-gl]').length >= 5), 'glossary: Step 7 (from stage 1) now has term cards too');
    errs.push(...e); await b.close();
  }

  if (want('phone2')) { // ------------------------------------------------------------ the new steps on a phone
    const { b, p, errs: e } = await open({ w: 375, h: 812, url: 'planning/#/4/draw', touch: true });
    await ready(p); await p.waitForTimeout(500);
    const wide = [];
    for (const r of ['#/4/draw', '#/4/checkpoints', '#/4/airspace', '#/4/altitude', '#/5/wind', '#/5/chain', '#/5/log', '#/8/plan', '#/8/check']) {
      await go(p, r, 700);
      const w = await p.evaluate(() => [document.documentElement.scrollWidth, document.querySelector('#view').scrollWidth, document.querySelector('#view').clientWidth, getComputedStyle(document.querySelector('#notice')).display]);
      if (w[0] > 375 || w[1] > w[2] + 1 || w[3] === 'none') wide.push(r + ' ' + w.join('/'));
    }
    ok(!wide.length, 'phone: no sideways scrolling and the notice on every new page', wide.join(', '));
    await go(p, '#/4/checkpoints', 800);
    ok(await p.evaluate(() => document.querySelector('.rchart').getBoundingClientRect().height >= 320), 'phone: the chart gets most of the screen');
    const c = await p.evaluate(() => { const g = __plan.route.G.candidates[0], m = __plan.route.cv.svg.getScreenCTM(); document.querySelector('.rchart').scrollIntoView(); return g.id; });
    await p.waitForTimeout(300);
    const q = await p.evaluate(() => { const g = __plan.route.G.candidates[0].chart, m = __plan.route.cv.svg.getScreenCTM(); return { x: m.a * g.x + m.e, y: m.d * g.y + m.f }; });
    await p.touchscreen.tap(q.x, q.y); await p.waitForTimeout(300);
    ok(await p.getAttribute(`.cand[data-cand="${c}"]`, 'aria-pressed') === 'true', 'phone: tapping a numbered place on the chart picks it');
    await go(p, '#/5/log', 700);
    ok(await p.evaluate(() => { const w = document.querySelector('.nlwrap'); return w.scrollWidth > w.clientWidth && getComputedStyle(document.querySelector('.nl th.cp')).position === 'sticky'; }), 'phone: the navigation log scrolls sideways inside its box with the checkpoint column held');
    await go(p, '#/5/wind', 700);
    ok(await p.evaluate(() => /^0 0 340 /.test(document.querySelector('.wtri').getAttribute('viewBox'))), 'phone: the wind triangle stacks the dial under the drawing');
    await go(p, '#/8/plan', 700);
    ok(await p.evaluate(() => { const t = document.querySelector('.ftank').getBoundingClientRect(); return t.width >= 300 && t.width <= 375; }), 'phone: the tank gauge fits the width');
    errs.push(...e); await b.close();
  }

  if (want('keys2')) { // ------------------------------------------------------------ the keyboard on the new steps
    const { b, p, errs: e } = await open({ w: 1280, h: 800, url: 'planning/#/4/draw' });
    await ready(p); await p.waitForTimeout(600);
    await p.focus('.cv-box'); const v0 = await p.evaluate(() => ({ ...__plan.route.cv.v }));
    await p.keyboard.press('+'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(200);
    const v1 = await p.evaluate(() => ({ ...__plan.route.cv.v }));
    ok(v1.k > v0.k * 1.2 && v1.cx > v0.cx, 'keys: the chart zooms with + and pans with the arrows');
    await p.keyboard.press('0'); await p.waitForTimeout(200);
    ok(await p.evaluate((k) => Math.abs(__plan.route.cv.k - k) / k < 0.05, v0.k), 'keys: 0 fits the route again');
    await p.focus('[data-act=draw]'); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => document.activeElement?.dataset.end === __plan.D.scenario.route.from), 'keys: Draw moves focus to the first airport button');
    await p.keyboard.press('Enter'); await p.waitForTimeout(150); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
    ok((await step(p, 4)).drawn, 'keys: the two airport buttons draw the line');
    await p.focus('[data-act=plotter]'); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
    const a0 = await p.evaluate(() => __plan.route.plotter.state());
    await p.evaluate(() => __plan.route.plotter.el.focus()); await p.keyboard.press(']'); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(150);
    const a1 = await p.evaluate(() => __plan.route.plotter.state());
    ok(Math.abs(a1.a - a0.a - 1) < 0.01 && a1.y < a0.y, 'keys: ] turns the plotter a degree and the arrows slide it');
    await go(p, '#/4/checkpoints', 600);
    await p.focus('.cand >> nth=1'); await p.keyboard.press('Enter'); await p.waitForTimeout(250);
    ok(await p.evaluate(() => document.activeElement?.classList.contains('cand') && document.activeElement.getAttribute('aria-pressed') === 'true'), 'keys: Enter picks a checkpoint and keeps the focus on it');
    await go(p, '#/5/wind', 600);
    await p.focus('[data-knob]'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => { const t = __plan.navlog.tri, w = __plan.D.scenario.cruise.wind; return t.wd === (w.dir + 5) % 360 && t.ws === w.kt + 1 && document.activeElement?.hasAttribute('data-knob'); }), 'keys: the wind dot turns and grows with the arrows, keeping focus');
    await p.focus('button.gl[data-gl=tas]'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => !document.getElementById('gl-card').hidden), 'keys: focusing a glossary term shows its card');
    await go(p, '#/8/plan', 600);
    await p.focus('#hw'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => __plan.fuel.wi.hw === 2), 'keys: the headwind slider moves with the arrows');
    await go(p, '#/8/check', 600);
    await p.focus('#fc-flight'); await p.keyboard.type('4'); await p.keyboard.press('Tab');
    ok(await p.evaluate(() => document.activeElement?.id === 'fc-reserve'), 'keys: Tab moves through the fuel worksheet in order');
    errs.push(...e); await b.close();
  }

  if (want('rm2')) { // ------------------------------------------------------------ reduced motion on the new steps
    const { b, p, errs: e } = await open({ w: 1280, h: 800, url: 'planning/#/5/chain', reduced: true });
    await ready(p); await p.waitForTimeout(400);
    ok(await p.evaluate(() => document.querySelectorAll('#chain td.in').length === 7), 'reduced motion: the heading chain starts filled');
    await p.click('[data-act=reset]'); await p.click('[data-act=play]'); await p.waitForTimeout(100);
    ok(await p.evaluate(() => document.querySelectorAll('#chain td.in').length === 7 && getComputedStyle(document.querySelector('.nl.mini td .v')).transitionDuration === '0s'), 'reduced motion: Play fills the chain at once, without animation');
    await go(p, '#/8/plan', 500);
    ok(await p.evaluate(() => getComputedStyle(document.querySelector('.fbar i')).transitionDuration === '0s'), 'reduced motion: the fuel bars jump instead of sliding');
    await go(p, '#/4/draw', 600); await p.click('[data-act=draw]'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => getComputedStyle(document.querySelector('.ov-apt.pick')).animationName === 'none'), 'reduced motion: the airport targets do not pulse');
    errs.push(...e); await b.close();
  }
  const fillWs = async (p, prefix, E) => { for (const [k, v] of Object.entries(E)) { const inp = await p.$(`#${prefix}-${k}`); if (inp) await inp.fill(String(v)); else { const r = await p.$(`input[name="${prefix}-${k}"][value="${v}"]`); if (r) await r.check(); else throw new Error('no field ' + prefix + '-' + k); } } };
  const spOf = (p, w) => p.evaluate((w) => { const x = __plan[w]; const sp = typeof x.spec === 'function' ? x.spec() : x.spec; return sp.fields.map((f) => [f.lesson, f.spot, ...(f.causes || []).map((c) => [c.lesson || f.lesson, c.spot || f.spot])]); }, w);

  if (want('weather')) { // ------------------------------------------------------------ Step 3
    const { b, p, errs: e } = await open({ w: 1440, h: 900, url: 'planning/#/3/reports' });
    await ready(p); await p.waitForTimeout(500);
    ok(await p.evaluate(() => document.querySelectorAll('.wxreps .wxrep').length === 3 && document.querySelectorAll('.catb').length >= 3), 'Step 3: three METARs, each with its flight category');
    await p.click('.dec[data-dec=mSUX] .tok[data-i="5"]'); await p.waitForTimeout(150);
    ok(/FEW050/.test(await p.textContent('#dx-mSUX')) && /ceiling/i.test(await p.textContent('#dx-mSUX')) && !!(await p.$('#dx-mSUX .cite')), 'Step 3: tapping FEW050 explains it (not a ceiling) with its source');
    await p.focus('.dec[data-dec=mSUX] .tok[data-i="5"]'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(100);
    ok(await p.evaluate(() => document.activeElement?.dataset.i === '6' && document.activeElement.classList.contains('on')), 'Step 3: the arrow keys walk through the groups');
    ok(await p.evaluate(() => document.querySelectorAll('svg.ttl .tt-p').length === 3 && document.querySelectorAll('svg.ttl .tt-m').length === 3), 'Step 3: the TAF timeline shows three forecast periods and the departure, arrival and return');
    await go(p, '#/3/cockpit', 900);
    const px = () => p.evaluate(() => { const c = document.querySelector('#seat'), g = c.getContext('2d'); const a = g.getImageData(Math.round(c.width / 2), Math.round(c.height * 0.3), 1, 1).data, z = g.getImageData(Math.round(c.width / 2), Math.round(c.height * 0.62), 1, 1).data; return [[...a].slice(0, 3), [...z].slice(0, 3)]; });
    const p0 = await px();
    ok(p0[0].reduce((x, y) => x + y) > 300 && p0[1].reduce((x, y) => x + y) > 150 && p0[0].join() !== p0[1].join(), 'Step 3: the cockpit view draws a sky and the ground (no black frame)', JSON.stringify(p0));
    ok(/pick out/.test(await p.textContent('#seatsay')), 'Step 3: the words say which landmarks you can see');
    await p.click('[data-pre=floor]'); await p.waitForTimeout(400);
    ok(/does not fit/.test(await p.textContent('#seatsay')) && (await p.evaluate(() => __plan.weather.view.eye)) === 500, 'Step 3: at OVC010 the picture starts at 500 ft and says a 1,000 ft pattern does not fit under it');
    await p.click('[data-eye="1000"]'); await p.waitForTimeout(400);
    const p1 = await px();
    ok(/in the cloud/.test(await p.textContent('#seatsay')) && Math.abs(p1[0][0] - p1[1][0]) < 30, 'Step 3: climbing to 1,000 ft puts you in the cloud: the picture goes grey', JSON.stringify(p1));
    await go(p, '#/3/minimums', 600);
    const t0 = await p.textContent('.minbox');
    await p.click('[data-mcls=G]'); await p.waitForTimeout(250);
    ok(t0 !== await p.textContent('.minbox') && /clear of clouds|1 SM/i.test(await p.textContent('#lesson-wx-mins')), 'Step 3: the 91.155 box redraws for Class G');
    await go(p, '#/3/aloft', 600);
    await p.evaluate(() => { const s = document.querySelector('#al-alt'); s.value = 7500; s.dispatchEvent(new Event('input')); }); await p.waitForTimeout(250);
    ok(/310° 18 kt/.test(await p.textContent('svg.aloft')), 'Step 3: at 7,500 ft the interpolated wind is 310° at 18 kt');
    await go(p, '#/3/hazards', 1200);
    ok(await p.evaluate(() => document.querySelectorAll('.cv-over .hz-airmet').length === 1 && !!document.querySelector('.cv-over .hz-pirep')), 'Step 3: the G-AIRMET area and the PIREP pin are on the route map at 1800Z');
    await p.click('[data-snap="0"]'); await p.waitForTimeout(250);
    ok(await p.evaluate(() => document.querySelectorAll('.cv-over .hz-airmet').length === 0), 'Step 3: at 1500Z there is no G-AIRMET area');
    await go(p, '#/3/check', 700);
    await fillWs(p, 'wc', { adir: 305, akt: 13, atemp: 15, mvis: 3, mbelow: 500, mabove: 1000, mhoriz: 2000, ceil: 'none', cat: 'VFR', airmet: 'return', go: 'go', why: 'ok' });
    await p.click('#wc-check'); await p.waitForTimeout(400);
    ok(/12 of 12 right/.test(await p.textContent('#wc-res')) && (await step(p, 3)).aloft?.dir === 305, 'Step 3: a correct weather check scores 12 of 12 and keeps the wind aloft');
    ok(await p.evaluate(() => [...document.querySelectorAll('#nwk li')].some((l) => /Weather/.test(l.textContent) && l.classList.contains('on'))), 'Step 3: the W of NWKRAFT ticks');
    await go(p, '#/5/log', 800);
    ok(/✓ Step 3/.test(await p.textContent('.nl')), 'Step 3: the navigation log marks the wind column with the Step 3 answer');
    await go(p, '#/3/check', 700);
    await fillWs(p, 'wc', { mbelow: 1000, ceil: '5000', why: 'pressure' });
    await p.click('#wc-check'); await p.waitForTimeout(400);
    const r3 = await p.textContent('#wc-res');
    ok(/9 of 12 right/.test(r3) && /distance above clouds/.test(r3) && /FEW is not a ceiling/.test(r3) && /PAVE/.test(r3), 'Step 3: three mistakes, each caught by name with its lesson');
    errs.push(...e); await b.close();
  }

  if (want('perf')) { // ------------------------------------------------------------ Step 6
    const { b, p, errs: e } = await open({ w: 1440, h: 900, url: 'planning/#/6/density' });
    await ready(p); await p.waitForTimeout(600);
    ok(await p.evaluate(() => !!document.querySelector('#lesson-perf-pa') && !!document.querySelector('#lesson-perf-da')), 'Step 6: pressure and density altitude lessons');
    await go(p, '#/6/takeoff', 1200);
    ok(await p.evaluate(() => !!__plan.perf.reader && document.querySelectorAll('.cr-stages li').length === 5), 'Step 6: the Figure 40 reader opens with its five sections');
    await p.focus('.cr-box'); for (let i = 0; i < 3; i++) await p.keyboard.press('ArrowRight'); await p.waitForTimeout(150);
    ok(await p.evaluate(() => /°C/.test(document.querySelector('.cr-stages li[data-i="0"] .v')?.textContent || '')), 'Step 6: the arrow keys move the marker along the temperature scale');
    await go(p, '#/6/check', 800);
    const E6 = { pa: 907, isa: 13.2, da: 1843, thw: 6.7, txw: 4.4, tgr: 866, ttot: 1416, tmar: 2584, tok: 'yes', lhw: 7.8, lxw: 1.8, lgr: 995, ltot: 1534, lmar: 7468, lok: 'yes' };
    await fillWs(p, 'pc', E6); await p.click('#pc-check'); await p.waitForTimeout(400);
    ok(/15 of 15 right/.test(await p.textContent('#pc-res')), 'Step 6: a correct performance check scores 15 of 15', (await p.textContent('#pc-res')).slice(0, 120));
    await fillWs(p, 'pc', { lhw: 5.1, ttot: 866 }); await p.click('#pc-check'); await p.waitForTimeout(400);
    const r6 = await p.textContent('#pc-res');
    ok(/13 of 15 right/.test(r6) && /ground roll/i.test(r6), 'Step 6: the ground roll entered as the total is caught by name', r6.slice(0, 200));
    errs.push(...e); await b.close();
  }

  if (want('airports')) { // ------------------------------------------------------------ Step 9
    const { b, p, errs: e } = await open({ w: 1440, h: 900, url: 'planning/#/9/supplement' });
    await ready(p); await p.waitForTimeout(500);
    ok(await p.evaluate(() => document.querySelectorAll('.cscard .csline').length >= 8), 'Step 9: the Tekamah Chart Supplement entry, line by line');
    await p.click('[data-dec=csTQE2] .tok[data-i="1"]'); await p.waitForTimeout(150);
    ok(/4,000 ft long/.test(await p.textContent('#dx-csTQE2')), 'Step 9: tapping H4000X75 explains it');
    await p.click('[data-csap=SUX]'); await p.waitForTimeout(250);
    ok(/Sioux Gateway/.test(await p.textContent('.cscard h4')) && /118\.7/.test(await p.textContent('.cscard')), 'Step 9: the Sioux Gateway entry shows the tower frequency');
    await go(p, '#/9/pattern', 900);
    const t1 = await p.evaluate(() => document.querySelector('#ptplane').getAttribute('transform'));
    ok(await p.evaluate(() => !!document.querySelector('.patsvg image') && document.querySelectorAll('[data-leg]').length === 4 && /106°/.test(document.querySelector('#ptsay').textContent)), 'Step 9: the diagram inside the pattern, four legs, the 45° entry heading 106°');
    await p.click('#ptplay'); await p.waitForTimeout(1500);
    ok(t1 !== await p.evaluate(() => document.querySelector('#ptplane').getAttribute('transform')), 'Step 9: Fly the arrival moves the airplane along the entry');
    await p.click('[data-leg="2"]'); await p.waitForTimeout(200);
    ok(/061°/.test(await p.textContent('#ptsay')) && (await p.getAttribute('[data-leg="2"]', 'aria-pressed')) === 'true', 'Step 9: the base leg for left traffic on runway 33 is 061°');
    await go(p, '#/9/freqs', 600);
    const F = { 'tqe-wx': '127.275', 'tqe-ctaf': '123.0', 'sux-atis': '119.45', 'sux-app': '124.6', 'sux-twr': '118.7', 'sux-gnd': '121.9', 'lrj-ctaf': '122.8' };
    for (const [k, v] of Object.entries(F)) await p.fill(`[data-fc="${k}"]`, v);
    await p.waitForTimeout(400);
    ok(Object.keys((await step(p, 9)).card || {}).length === 7, 'Step 9: the frequency card saves as you type');
    await go(p, '#/9/notams', 600);
    ok(await p.evaluate(() => document.querySelectorAll('.ntcard').length === 5 && document.querySelectorAll('.ntcard svg.ntl .nt-bar').length === 5), 'Step 9: five NOTAMs, each decoded and on a timeline');
    await go(p, '#/9/tfr', 1200);
    ok(await p.evaluate(() => !!document.querySelector('.cv-over .ap-tfr') && /7\.5 NM/.test(document.querySelector('.cv-over').textContent)), 'Step 9: the TFR is a shape on the route map, 7.5 NM from the course line');
    await go(p, '#/9/check', 700);
    await fillWs(p, 'ac', { gotcha: 'sux-rwy', react: 'rwy', nhw: 4.8, nxw: 6.4, ntot: 1626, nmar: 4974, nok: 'yes', tfr: 'no' });
    await p.click('#ac-check'); await p.waitForTimeout(400);
    ok(/15 of 15 right/.test(await p.textContent('#ac-res')) && !!(await p.$('.replan .rp-x')), 'Step 9: the frequency card and the re-plan score 15 of 15, and the closed runway is crossed out');
    ok(await p.evaluate(() => ['NOTAMs', 'Runway lengths'].every((t) => [...document.querySelectorAll('#nwk li')].some((l) => l.textContent.includes(t) && l.classList.contains('on')))), 'Step 9: the N and R of NWKRAFT tick');
    await p.evaluate(() => { document.querySelector('#r35').open = true; }); await p.waitForTimeout(800);
    ok(await p.evaluate(() => !!__plan.airports.reader && !!document.querySelector('#r35 .cr-box')), 'Step 9: the Figure 37 reader opens for runway 35');
    await fillWs(p, 'ac', { nhw: 7.8, gotcha: 'sux-ils' }); await p.click('#ac-check'); await p.waitForTimeout(400);
    const r9 = await p.textContent('#ac-res');
    ok(/13 of 15 right/.test(r9) && /runway 31's headwind/.test(r9) && /Not this one/.test(r9) && !(await p.$('.replan')), 'Step 9: the old runway\'s headwind and the wrong NOTAM are caught by name; no re-plan until the gotcha is caught', r9.slice(0, 200));
    errs.push(...e); await b.close();
  }

  if (want('hints')) { // ------------------------------------------------------------ the hint ladder
    const { b, p, errs: e } = await open({ w: 1280, h: 800, url: 'planning/#/2/check' });
    await ready(p); await p.waitForTimeout(400);
    const where = { 2: '#/2/check', 3: '#/3/check', 4: '#/4/draw', 5: '#/5/log', 6: '#/6/check', 7: '#/7/work', 8: '#/8/check', 9: '#/9/check' };
    const miss = [];
    for (const [n, h] of Object.entries(where)) { await go(p, h, 900); if (!(await p.$(`[data-hints="${n}"] .hb-more`))) miss.push(n); }
    ok(!miss.length, 'hints: every graded step (2 to 9) has the ladder', miss.join(','));
    await go(p, '#/8/check', 700);
    for (let i = 0; i < 3; i++) { await p.click('[data-hints="8"] .hb-more'); await p.waitForTimeout(150); }
    const h = await p.evaluate(() => ({ n: document.querySelectorAll('[data-hints="8"] .hb-l li').length, more: !!document.querySelector('[data-hints="8"] .hb-more'), cite: document.querySelector('[data-hints="8"] .cite')?.textContent || '', focus: document.activeElement?.closest('.hb-l') != null }));
    ok(h.n === 3 && !h.more && h.cite.length > 5 && h.focus, 'hints: three levels (nudge, the idea, a worked example), then the sources; focus moves to each new hint', JSON.stringify(h));
    ok(/different numbers/i.test(await p.textContent('[data-hints="8"] .hl3')), 'hints: the third level is a worked example with different numbers');
    await p.click('#fc-check'); await p.waitForTimeout(400);
    ok(/hints used: −3 points/.test(await p.textContent('#fc-res')), 'hints: the score shows the 3 points the hints cost');
    await p.reload(); await ready(p); await p.waitForTimeout(600);
    ok((await step(p, 8)).hint === 3 && (await p.$$('[data-hints="8"] .hb-l li')).length === 3, 'hints: a reload keeps the hints used (they are not free again)');
    errs.push(...e); await b.close();
  }

  if (want('links3')) { // ------------------------------------------------------------ mistake links on Steps 3, 6, 9
    const { b, p, errs: e } = await open({ w: 1440, h: 900, url: 'planning/#/3/check' });
    await ready(p); await p.waitForTimeout(500);
    const pairs = new Map();
    const add = (rows) => { for (const r of rows) { const [l, s, ...cs] = r; if (l && s) pairs.set(l + '|' + s, [l, s]); for (const [cl, cs2] of cs) if (cl && cs2) pairs.set(cl + '|' + cs2, [cl, cs2]); } };
    add(await spOf(p, 'weather')); await go(p, '#/6/check', 700); add(await spOf(p, 'perf')); await go(p, '#/9/check', 700); add(await spOf(p, 'airports'));
    const miss = [];
    for (const [l, s] of pairs.values()) {
      const url = await p.evaluate(([l, s]) => { const d = __plan.D.lessonById[l]; return `#/${d.step}/${d.page || ''}?l=${l}&s=${s}`.replace('/?', '?'); }, [l, s]);
      await go(p, url, 900);
      const hit = await p.evaluate(([l, s]) => { const el = document.querySelector(`#lesson-${l} [data-spot="${s}"]`); if (!el) return 'missing'; const r = el.getBoundingClientRect(); return el.classList.contains('hl') && r.bottom > 0 && r.top < innerHeight ? 'ok' : 'not lit or off screen'; }, [l, s]);
      if (hit !== 'ok') miss.push(`${l}/${s}: ${hit}`);
    }
    ok(!miss.length && pairs.size >= 15, `mistake links: all ${pairs.size} lesson spots named by the Step 3, 6 and 9 grading exist, scroll into view and light up`, miss.join('; '));
    errs.push(...e); await b.close();
  }

  if (want('phone3')) { // ------------------------------------------------------------ Steps 3, 6, 9 on a phone
    const { b, p, errs: e } = await open({ w: 375, h: 812, url: 'planning/#/3/reports', touch: true });
    await ready(p); await p.waitForTimeout(500);
    const wide = [];
    for (const r of ['#/3/reports', '#/3/cockpit', '#/3/minimums', '#/3/aloft', '#/3/hazards', '#/3/check', '#/6/density', '#/6/wind', '#/6/takeoff', '#/6/landing', '#/6/check', '#/9/supplement', '#/9/pattern', '#/9/freqs', '#/9/notams', '#/9/tfr', '#/9/check']) {
      await go(p, r, 900);
      const w = await p.evaluate(() => [document.documentElement.scrollWidth, document.querySelector('#view').scrollWidth, document.querySelector('#view').clientWidth, getComputedStyle(document.querySelector('#notice')).display]);
      if (w[0] > 375 || w[1] > w[2] + 1 || w[3] === 'none') wide.push(r + ' ' + w.join('/'));
    }
    ok(!wide.length, 'phone: no sideways scrolling and the notice on every Step 3, 6 and 9 page', wide.join(', '));
    await go(p, '#/3/cockpit', 900);
    ok(await p.evaluate(() => { const c = document.querySelector('#seat').getBoundingClientRect(); return c.width >= 320 && c.width <= 375 && c.height > 150; }), 'phone: the cockpit view fills the width');
    await go(p, '#/9/freqs', 700);
    ok(await p.evaluate(() => getComputedStyle(document.querySelector('.fct td.w')).display === 'none' && getComputedStyle(document.querySelector('.fct .w2')).display === 'block'), 'phone: the frequency card folds the "when" words under each name');
    errs.push(...e); await b.close();
  }

  if (want('keys3')) { // ------------------------------------------------------------ the keyboard on Steps 3, 6, 9
    const { b, p, errs: e } = await open({ w: 1280, h: 800, url: 'planning/#/3/cockpit' });
    await ready(p); await p.waitForTimeout(700);
    await p.focus('#s-vis'); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(250);
    ok(await p.evaluate(() => __plan.weather.view.vis < 10), 'keys: the visibility slider moves with the arrows');
    await go(p, '#/9/pattern', 700);
    await p.focus('[data-leg="3"]'); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
    ok(/331°/.test(await p.textContent('#ptsay')), 'keys: Enter on a leg button shows that leg');
    await go(p, '#/9/check', 700);
    await p.focus('#ac-nhw'); await p.keyboard.type('4.8'); await p.keyboard.press('Tab');
    ok(await p.evaluate(() => document.activeElement?.id === 'ac-nxw'), 'keys: Tab moves through the airport check in order');
    await go(p, '#/9/supplement', 600);
    await p.focus('[data-dec=csTQE0] .tok[data-i="0"]'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(100);
    ok(await p.evaluate(() => document.activeElement?.dataset.i === '1' && document.activeElement.classList.contains('on')), 'keys: the arrow keys walk through the Chart Supplement items');
    errs.push(...e); await b.close();
  }

  if (want('rm3')) { // ------------------------------------------------------------ reduced motion on Steps 3 and 9
    const { b, p, errs: e } = await open({ w: 1280, h: 800, url: 'planning/#/9/pattern', reduced: true });
    await ready(p); await p.waitForTimeout(600);
    ok(/Next leg/.test(await p.textContent('#ptplay')), 'reduced motion: the pattern offers Next leg instead of an animation');
    await p.click('#ptplay'); await p.waitForTimeout(200);
    ok(/Downwind/.test(await p.textContent('#ptsay')) && !(await p.evaluate(() => /Pause/.test(document.querySelector('#ptplay').textContent))), 'reduced motion: Next leg jumps to the downwind without moving the airplane along the way');
    errs.push(...e); await b.close();
  }
  if (want('fly')) { // ------------------------------------------------------------ Step 10
    const { b, p, errs: e } = await open({ w: 1440, h: 900, url: 'planning/#/10/form' });
    await ready(p); await p.waitForTimeout(600);
    const F = await p.evaluate(() => __plan.fly10.fpSpec.f), L = await p.evaluate(() => ({ climb: __plan.D.scenario.fuelPlan.climbMin }));
    const v = { rules: 'V', wake: 'L', dep: F.dep, depTime: F.depTime, speed: F.speedText, level: F.level, route: 'DCT', dest: F.dest, eet: hhmm4(F.eetMin - L.climb), altn: F.altn, endurance: F.endurance, pob: String(F.pob - 1) };
    for (const [k, x] of Object.entries(v)) await p.fill('#fp-' + k, x);
    await p.click('#fp-check'); await p.waitForTimeout(500);
    const fr = await p.evaluate(() => ({ no: document.querySelectorAll('#fp-res li.no').length, ok: document.querySelectorAll('#fp-res li.ok').length, t: document.querySelector('#fp-res').textContent, links: [...document.querySelectorAll('#fp-res li.no a.go')].map((a) => a.getAttribute('href')) }));
    ok(fr.no === 2 && /climb/i.test(fr.t) && /pilot|you too/i.test(fr.t) && fr.links.every((h) => /^#\/10\//.test(h)), 'Step 10 form: the two planted slips (EET without the climb, the pilot left out) are wrong, explained and linked to the lesson', `${fr.no} wrong, ${fr.ok} right`);
    await go(p, '#/10/open', 700);
    const q1 = await p.evaluate(() => { const q = document.querySelector('.qz'); return { id: q.dataset.q }; });
    const ans = await p.evaluate((id) => __plan.D.scenario.fly.questions.find((q) => q.id === id).answer, q1.id);
    await p.click(`.qz[data-q="${q1.id}"] [data-a="${ans}"]`); await p.waitForTimeout(250);
    ok(/Right\./.test(await p.textContent(`.qz[data-q="${q1.id}"] .qc-res`)), 'Step 10 open/close: a right answer says so');
    // fly a log with the east variation added to the heading: the airplane drifts and the table says why
    await p.evaluate(() => { const n = __plan.fly10.replay().truth; __plan.store.setStep(5, { entries: { ...(__plan.store.step(5).entries || {}), mh: String(Math.round((n.mh + 6) % 360)) } }); __plan.store.save(true); });
    await go(p, '#/10/fly', 1500);
    await p.evaluate(() => __plan.fly.set(__plan.fly.end)); await p.waitForTimeout(600);
    const vt = await p.textContent('#y-verdict');
    ok(/0 of \d checkpoints/.test(vt) && /\d° right of/.test(vt), 'Fly your plan: a heading 6° off misses every checkpoint, and the verdict says by how much and which side', vt.replace(/\s+/g, ' ').slice(0, 140));
    await go(p, '#/10/divert', 900); await p.click('#dv-start'); await p.waitForTimeout(900);
    const f = await p.evaluate(() => { const x = __plan.divert.facts('TQE'); return { mh: x.mh, d: x.distNM, min: x.min, gal: x.gal }; });
    await p.check('input[name=dv-pick][value=TQE]');
    await p.fill('#dv-dmh', String(Math.round(f.mh))); await p.fill('#dv-ddist', String(Math.round(f.d))); await p.fill('#dv-dmin', f.min.toFixed(0)); await p.fill('#dv-dgal', f.gal.toFixed(1));
    await p.click('#dv-check'); await p.waitForTimeout(600);
    ok(await p.evaluate(() => document.querySelectorAll('#dv-res li.no').length === 0 && /speed|min/i.test(document.querySelector('#dv-res').textContent)), 'Divert: a good estimate to Tekamah grades right, with points for speed');
    errs.push(...e); await b.close();
  }

  if (want('caps')) { // ------------------------------------------------------------ the four capstones
    const { b, p, errs: e } = await open({ w: 1440, h: 900, url: 'planning/#/cap' });
    await ready(p); await p.waitForTimeout(800);
    ok(await p.evaluate(() => document.querySelectorAll('.capcards .capcard').length === 4 && document.querySelector('.crcard.locked') && document.querySelectorAll('#more li').length === 4), 'hub: four capstones, the checkride locked, and the four pages after the plan on the rail');
    await go(p, '#/cap/1', 1200);
    const c1 = await p.evaluate((N) => ({ lessons: document.querySelectorAll('#view .lesson').length, notice: document.querySelector('#notice').textContent.trim() === N, tabs: document.querySelectorAll('[data-pk]').length, tasks: document.querySelectorAll('.tasks .tabs a').length, want: __plan.capstone.def.tasks.length, night: document.body.classList.contains('night'), hints: document.querySelectorAll('#view .hints').length }), NOTICE);
    ok(c1.lessons === 0 && c1.notice && c1.tabs >= 5 && c1.tasks === c1.want && c1.tasks >= 7 && !c1.night && c1.hints === 1, `capstone 1: the packet and its ${c1.tasks} task sheets, no lessons in view, a hint ladder, the notice, day look`, JSON.stringify(c1));
    const seed1 = await p.evaluate(() => __plan.capstone.sc.seed);
    await fillCap(p, '#/cap/1', { 'nav.mh': (x) => Math.round((x + 6) % 360) });
    await go(p, '#/cap/1/wx', 500); const hb = await p.$('#view .hb-more'); if (hb) { await hb.click(); await p.waitForTimeout(250); }
    await p.reload(); await ready(p); await p.waitForTimeout(900);
    ok(await p.evaluate(() => Object.keys(__plan.capstone.rec.en || {}).length === __plan.capstone.def.tasks.length && __plan.capstone.sc.seed), 'capstone 1: the answers and the numbers survive a reload');
    await p.click('#cap-hand'); await p.waitForTimeout(1200);
    const r1 = await p.evaluate(() => ({ h: location.hash, sc: document.querySelector('.scorecard')?.textContent || '', rows: document.querySelectorAll('.sumt tbody tr').length, wrong: [...document.querySelectorAll('.restask li.no')].map((li) => li.textContent), links: [...document.querySelectorAll('.restask li.no a.go')].map((a) => a.getAttribute('href')), head: document.querySelector('#top .scn .long')?.textContent }));
    ok(r1.h === '#/cap/1/results' && r1.rows === c1.want && /minus 1 point for hints/.test(r1.sc) && r1.head === 'Capstone 1:', 'results: a score by task, the hint cost taken off, the capstone named in the header', r1.sc.slice(0, 90));
    ok(r1.wrong.length === 1 && /variation/i.test(r1.wrong[0]) && r1.links.length === 1 && /^#\/5\//.test(r1.links[0]), 'results: the planted heading slip is the only mistake, explained (variation) with a link to its lesson', r1.wrong.join(' | ').slice(0, 160));
    await p.click('.restask li.no a.go'); await p.waitForTimeout(900);
    ok(await p.evaluate(() => /^#\/5\//.test(location.hash) && !document.body.classList.contains('capmode')), 'the lesson link opens the practice flight’s lesson (and leaves the capstone look)');
    await go(p, '#/cap/1/results', 900); await p.click('#cap-retry'); await p.waitForTimeout(1200);
    ok(await p.evaluate((s) => __plan.capstone.sc.seed !== s && !Object.keys(__plan.capstone.rec.en || {}).length && !!__plan.capstone.rec.best, seed1), 'Retry with new numbers: a new set of numbers, empty sheets, the best score kept');
    await go(p, '#/cap/3', 1200);
    ok(await p.evaluate(() => document.body.classList.contains('night') && /Night/.test(document.querySelector('.page.cap .kicker').textContent)), 'capstone 3: the night look is on');
    await go(p, '#/cap/4/wb', 1200);
    const c4 = await p.evaluate(() => ({ fix: !!document.querySelector('[name="k-wb-fix"], #k-wb-fix'), over: !!document.querySelector('#k-wb-over'), night: document.body.classList.contains('night') }));
    await p.click('[data-pk=chart]'); await p.waitForTimeout(1000);
    const img = await p.evaluate(() => document.querySelector('.cv-img')?.getAttribute('href') || '');
    await p.click('[data-pk=figs]'); await p.waitForTimeout(400);
    const fig = await p.evaluate(() => document.querySelector('.pk-figs img')?.getAttribute('src') || '');
    ok(c4.fix && c4.over && !c4.night && /fig80/.test(img) && /fig40/.test(fig), 'capstone 4: the weight problem and its fix, the Figure 80 chart, the takeoff graph', JSON.stringify({ ...c4, img, fig }));
    await go(p, '#/logbook', 800);
    ok(await p.evaluate(() => document.querySelectorAll('.logt tbody tr').length >= 1 && /KTQE/.test(document.querySelector('.logt').textContent)), 'logbook: the handed-in capstone has its line');
    errs.push(...e); await b.close();
  }

  if (want('ride')) { // ------------------------------------------------------------ the checkride
    const { b, p, errs: e } = await open({ w: 1440, h: 900, url: 'planning/#/checkride' });
    await ready(p); await p.waitForTimeout(800);
    ok(/opens when all four/.test(await p.textContent('#view')) && await p.$('#ride-go') === null, 'checkride: locked until the four capstones are handed in');
    await p.evaluate(() => { for (const n of [1, 2, 3, 4]) __plan.store.setCap('cap-' + n, { seed: 500 + n, best: { score: 40, total: 45 } }); __plan.store.save(true); });
    await go(p, '#/cap', 500); await go(p, '#/checkride', 900);
    await p.click('#ride-go'); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => ({ h: location.hash, clock: document.querySelector('#ride-clock')?.textContent, hints: document.querySelectorAll('#view .hints, #view .hb-more').length, lessons: document.querySelectorAll('#view .lesson').length, head: document.querySelector('#top .scn .long')?.textContent }));
    ok(r.h === '#/checkride/plan' && /^2\d:\d\d$/.test(r.clock) && r.hints === 0 && r.lessons === 0 && r.head === 'Checkride:', 'checkride: the clock runs, no hints, no lessons', JSON.stringify(r));
    await go(p, '#/checkride/plan/route', 500); await p.fill('#k-route-tc', '1');
    await p.evaluate(() => __plan.store.setCheckride({ endsAt: Date.now() + 1500 })); await p.waitForTimeout(3500);
    ok(await p.evaluate(() => location.hash === '#/checkride/oral' && /of 8/.test(document.querySelector('#oralq .qc-n').textContent)), 'checkride: when the clock runs out the plan is handed in and the 8 examiner questions open');
    let first = '', codes = 0;
    for (let i = 0; i < 8; i++) {
      const c = await p.evaluate(() => ({ a: document.querySelector('#oralq [data-a]').dataset.a, off: document.querySelector('#oralq .primary').disabled, told: !!document.querySelector('#oralq .qc-res') })); first += c.a; if (c.off && !c.told) codes++;
      if (i === 0) { await p.click('#oralq [data-a=b]'); await p.waitForTimeout(80); }
      await p.click('#oralq [data-a=a]'); await p.waitForTimeout(80); if (await p.$('#oralq .qc-res')) codes--; await p.click('#oralq .primary'); await p.waitForTimeout(80);
    }
    ok(first !== 'aaaaaaaa' && codes === 8, 'checkride: the right answer is not always first, an answer can be changed, no question can be left out, and nothing is told before the end', first + ' ' + codes);
    await p.waitForTimeout(1200);
    const rr = await p.evaluate(() => ({ h: location.hash, h2: document.querySelector('#view h2').textContent, t: document.querySelector('.scorecard').textContent, fb: document.querySelectorAll('.restask .qc-res.ok').length }));
    ok(rr.h === '#/checkride/results' && /Not yet satisfactory/.test(rr.h2) && /8 of 8/.test(rr.t) && rr.fb === 8, 'checkride results: all 8 questions right but an unfinished plan is not satisfactory, and says so', rr.h2);
    await go(p, '#/logbook', 800);
    ok(await p.evaluate(() => /Checkride/i.test(document.querySelector('.logt').textContent)), 'logbook: the checkride has its line');
    errs.push(...e); await b.close();
  }

  if (want('kb')) { // ------------------------------------------------------------ the kneeboard card and its print view
    const { b, p, errs: e } = await open({ w: 1280, h: 800, url: 'planning/#/kneeboard' });
    await ready(p); await p.waitForTimeout(900);
    const k = await p.evaluate(() => ({ t: document.querySelector('.kb')?.textContent || '', print: !!document.querySelector('#kb-print') }));
    ok(/KTQE/.test(k.t) && /KSUX/.test(k.t) && /\d{3}\.\d/.test(k.t) && k.print, 'kneeboard: the practice flight’s card with route, frequencies and a print button');
    await p.emulateMedia({ media: 'print' }); await p.waitForTimeout(300);
    const pr = await p.evaluate(() => ({ rail: getComputedStyle(document.querySelector('#rail')).display, notice: getComputedStyle(document.querySelector('#notice')).display, kb: getComputedStyle(document.querySelector('.kb')).display }));
    ok(pr.rail === 'none' && pr.notice !== 'none' && pr.kb !== 'none', 'print: only the card and the training-only notice print', JSON.stringify(pr));
    await p.emulateMedia({ media: 'screen' });
    await go(p, '#/kneeboard/cap-4', 900);
    ok(/KTEX/.test(await p.textContent('.kb')) && /KMTJ/.test(await p.textContent('.kb')), 'kneeboard: a capstone’s card uses that capstone’s numbers');
    errs.push(...e); await b.close();
  }

  if (want('phone4')) { // ------------------------------------------------------------ Step 10 and the pages after it on a phone
    const { b, p, errs: e } = await open({ w: 375, h: 812, url: 'planning/#/10/form', touch: true });
    await ready(p); await p.waitForTimeout(600);
    const wide = [];
    for (const r of ['#/10/form', '#/10/open', '#/10/fly', '#/10/divert', '#/10/check', '#/cap', '#/cap/1/wx', '#/cap/1/route', '#/cap/2/nav', '#/cap/3/fuel', '#/cap/4/wb', '#/cap/4/perf', '#/checkride', '#/kneeboard', '#/logbook']) {
      await go(p, r, 1000);
      const w = await p.evaluate(() => [document.documentElement.scrollWidth, document.querySelector('#view').scrollWidth, document.querySelector('#view').clientWidth, getComputedStyle(document.querySelector('#notice')).display]);
      if (w[0] > 375 || w[1] > w[2] + 1 || w[3] === 'none') wide.push(r + ' ' + w.join('/'));
    }
    ok(!wide.length, 'phone: no sideways scrolling and the notice on Step 10, the capstones, the checkride, the kneeboard and the logbook', wide.join(', '));
    await go(p, '#/cap/1/route', 900); await p.click('[data-pk=chart]'); await p.waitForTimeout(900);
    ok(await p.evaluate(() => { const c = document.querySelector('#capchart')?.getBoundingClientRect(); return c && c.width >= 300 && c.height > 200; }), 'phone: the capstone chart fills the width');
    errs.push(...e); await b.close();
  }

  if (want('keys4')) { // ------------------------------------------------------------ the keyboard on the capstones
    const { b, p, errs: e } = await open({ w: 1280, h: 800, url: 'planning/#/cap/2/wx' });
    await ready(p); await p.waitForTimeout(900);
    await p.focus('[data-pk][aria-selected=true]'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => document.activeElement?.dataset.pk === 'wx' && document.activeElement.getAttribute('aria-selected') === 'true' && /METAR/.test(document.querySelector('#pkbody').textContent)), 'keys: the arrow keys move along the packet tabs and open each one');
    await p.keyboard.press('End'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => document.activeElement?.getAttribute('aria-selected') === 'true' && document.activeElement === [...document.querySelectorAll('[data-pk]')].at(-1)), 'keys: End jumps to the last packet tab');
    const first = await p.evaluate(() => document.querySelector('.taskbody input:not([type=radio])')?.id);
    await p.focus('#' + first); await p.keyboard.type('270'); await p.keyboard.press('Tab');
    ok(await p.evaluate((f) => document.activeElement && document.activeElement.id !== f && document.activeElement.closest('.taskbody'), first), 'keys: Tab moves through the task sheet');
    errs.push(...e); await b.close();
  }

  if (want('rm4')) { // ------------------------------------------------------------ reduced motion on the new pages
    const { b, p, errs: e } = await open({ w: 1280, h: 800, url: 'planning/#/5/log', reduced: true });
    await ready(p); await p.waitForTimeout(800);
    ok(await p.evaluate(() => { const w = document.querySelector('.nlwrap'); return w.classList.contains('nlin') && getComputedStyle(w).animationName === 'none' && getComputedStyle(w.querySelector('tbody tr')).animationName === 'none'; }), 'reduced motion: the navigation log appears without sliding in');
    ok(await p.evaluate(() => { const t = document.querySelector('#taxi'); return t && getComputedStyle(t).transitionDuration.split(',').every((x) => parseFloat(x) === 0); }), 'reduced motion: the rail airplane jumps to the step instead of taxiing');
    await go(p, '#/cap/1/wx', 1000);
    ok(await p.evaluate(() => getComputedStyle(document.querySelector('.taskbody')).animationName === 'none'), 'reduced motion: the capstone task sheets don’t slide in');
    await go(p, '#/10/fly', 1200);
    ok(/Next checkpoint/.test(await p.textContent('#y-play')), 'reduced motion: Fly your plan steps checkpoint by checkpoint');
    errs.push(...e); await b.close();
  }
  process.exit(report(res, errs) || errs.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
