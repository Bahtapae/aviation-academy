// Section 4, Aircraft Systems and Manuals (systems/), checked in the real pages with software WebGL.
// Run: node tests/systems.cjs   (CHROME=/path/to/chrome if Playwright's own browser is not installed; QUICK=1 skips the
// walk through every moment and every Test question). Screenshots go to test-output/systems-*.png, taken after the
// camera has arrived.
const { open, report, OUT } = require('./guided-lib.cjs');
const path = require('path');
const res = [], errsAll = [];
const ok = (c, m) => { res.push((c ? 'ok   ' : 'FAIL ') + m); if (process.env.LIVE) console.log('  ..', res.at(-1)); };   // LIVE=1: each check at once, too
const QUICK = !!process.env.QUICK;
const shot = (p, name) => p.screenshot({ path: path.join(OUT, `systems-${name}.png`) });
const near = (a, b, d) => Math.abs(a - b) <= d;

(async () => {
  // ---------- 1. the course page: Section 4 is open, with its progress, and leads on to Section 5 ----------
  {
    const keep = { cookies: [], origins: [{ origin: 'http://site.test', localStorage: [
      { name: 'aviation-academy-systems-v1', value: JSON.stringify({ lessons: { elec: { m: 6, done: true }, fuel: { m: 3 }, challenge: { m: 4, done: true } } }) },
    ] }] };
    const { b, p, errs } = await open({ url: 'index.html#/', keep });
    await p.waitForSelector('.outline li', { timeout: 60000 });
    const rows = await p.$$eval('.outline li', (ls) => ls.map((l) => ({ n: l.querySelector('.wp')?.textContent, t: l.querySelector('b')?.textContent, s: l.querySelector('.os')?.textContent, open: l.classList.contains('open') })));
    ok(rows[3].t === 'Aircraft systems and manuals' && rows[3].open, `Section 4 is listed and open (“${rows[3].t}”)`);
    ok(rows[3].s === '1 of 11 Study lessons', `Section 4 shows saved progress, not counting the final challenge as a lesson (“${rows[3].s}”)`);
    await p.goto('http://site.test/index.html#/course/4'); await p.waitForSelector('#start-systems');
    ok((await p.getAttribute('#start-systems', 'href')) === 'systems/#study', 'Section 4 page links to systems/');
    ok(/Section 4/.test(await p.textContent('.crumbs')), 'Section 4 page is numbered 4');
    ok((await p.getAttribute('.sec-nav-prev', 'href')) === 'course/flight/', 'Section 4 “Previous” goes to Section 3');
    const nx = await p.textContent('.sec-nav-next');
    ok(/Section 5/.test(nx) && /Weight, balance/.test(nx) && !/Coming later/.test(nx) && (await p.getAttribute('.sec-nav-next', 'href')) === 'course/performance/', `Section 4 “Next” opens Section 5, now built: “${nx.replace(/\s+/g, ' ')}”`);
    await shot(p, 'course');
    await p.goto('http://site.test/index.html#/course/3'); await p.waitForSelector('.sec-top h1');
    ok((await p.getAttribute('.sec-nav-next', 'href')) === 'course/systems/', 'Section 3 “Next” now opens Section 4');
    errsAll.push(...errs); await b.close();
  }

  if (process.argv[2] === 'course') { report(res, errsAll); return; }

  // ---------- 2. Study, as a student: the electrical lesson from the first prediction to the end ----------
  const { b, p, errs } = await open({ url: 'systems/', w: 1280, h: 800 });
  await p.waitForFunction(() => window.__sys && __sys.ui, null, { timeout: 300000 });
  const st = () => p.evaluate(() => __sys.ui.state());
  const settle = async (extra = 900) => { await p.waitForFunction(() => !__sys.A.moving, null, { timeout: 120000, polling: 100 }); await p.waitForTimeout(extra); };
  const until = (fn, arg, t = 120000) => p.waitForFunction(fn, arg, { timeout: t, polling: 150 });
  await settle(); await shot(p, 'start');
  ok(await p.isVisible('#go-study') && await p.isVisible('#go-test'), 'the page opens on the parked Cessna with Study and Test');
  await p.click('#go-study'); await settle();
  let s = await st();
  ok(s.mode === 'study' && s.lesson === 'elec' && s.mi === 0 && s.task === 'predict', 'Study starts in the electrical lesson, moment 1, with a prediction');
  const ptext = await p.textContent('#panel');
  ok(ptext.includes('The engine is stopped. Which of these devices do you expect to turn on when you switch on the battery?'), 'the opening prediction is the one in the brief, word for word');
  ok(await p.evaluate(() => __sys.A.inSeat), 'the student starts in the pilot’s seat');
  await p.click('[data-pchoice="0"]'); await p.click('[data-pchoice="1"]');
  ok(await p.isVisible('#panel [data-set="bat:1"]') && /click it on the airplane/.test(await p.textContent('#panel')), 'the switch to try is offered beside the prediction, in the panel and on the airplane');
  // operate the actual switch in the cockpit: click the BAT half where it is drawn
  const at = await p.evaluate(() => { const S = __sys, V = S.nearCam.position.constructor, v = S.np.partBox('Master_Switch_BAT').getCenter(new V()).project(S.nearCam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; });
  await p.mouse.click(at[0], at[1]);
  await until(() => __sys.sys.c.bat > 0.5, null, 30000).catch(() => {});
  const e0 = await p.evaluate(() => { const S = __sys.sys; return { bat: S.c.bat, bus: S.el.bus, av: S.el.avBus, volts: S.ann.volts, oil: S.ann.oil, vac: S.ann.vacL && S.ann.vacR, fuel: S.read.fuelL(), gyro: S.vac.gyro, ias: S.ind.ias, beacon: S.c.beacon, ti: __sys.ui.state().ti }; });
  ok(e0.bat > 0.5, 'clicking the BAT half of the master switch on the panel switches it on');
  ok(e0.bus && e0.fuel > 0 && e0.volts && e0.oil && e0.vac, 'BAT on, engine stopped: the bus has power, the fuel gauges read, and VOLTS, OIL PRESS and L VAC R light');
  ok(!e0.av && !e0.beacon && e0.gyro === 0 && e0.ias === 0, 'BAT on, engine stopped: radios dark (avionics master off), beacon off (its own switch), no gyro spin, airspeed zero');
  await p.waitForTimeout(1000);
  ok((await st()).ti === 1 && (await st()).mi === 0, 'after the switch moves, the lesson holds the result on screen before moving on');
  await settle(1500); await shot(p, 'study-switch-on');
  await until(() => __sys.ui.state().mi === 1, null, 60000); await settle();
  for (const t of ['battery', 'bus', 'own']) { await p.click(`[data-term="${t}"]`); await p.waitForTimeout(400); }
  await until(() => __sys.ui.state().mi === 2, null, 60000); await settle();
  const pip = await p.evaluate(() => __sys.pip && { label: document.querySelector('#pip span').textContent, shown: !document.querySelector('#pip').hidden });
  ok(pip && pip.shown && /Fuel quantity/.test(pip.label), 'tracing the path behind the panel, the fuel gauges stay in view in an inset');
  for (const n of ['battery', 'contactor', 'bus', 'fuelg']) { await p.click(`#panel [data-trace="${n}"]`); await p.waitForTimeout(500); }
  await until(() => __sys.ui.state().mi === 3, null, 60000); await settle();
  await p.click('[data-pchoice="0"]'); await until(() => __sys.ui.state().task === 'do'); await settle();
  await p.click('[data-set="alt:0"]');
  await until(() => __sys.sys.el.amps < -4 && __sys.sys.ann.volts, null, 60000).catch(() => {});
  const e1 = await p.evaluate(() => { const S = __sys.sys; return { amps: S.el.amps, volts: S.ann.volts, bus: S.el.bus, ghost: [...document.querySelectorAll('#labels .lbl')].some((l) => /Before/.test(l.textContent)) }; });
  ok(e1.amps < 0 && e1.volts && e1.bus, `ALT off in cruise: ammeter to discharge (${e1.amps.toFixed(1)} A), VOLTS on, and the bus still powered by the battery`);
  ok(e1.ghost, 'the original ammeter reading is kept as a faint “Before” needle');
  await settle(800); await shot(p, 'study-cause-effect');
  await until(() => __sys.ui.state().mi === 4, null, 60000); await settle();
  // the handbook from the view bar in the middle of a question: it opens beside the airplane, and closing it returns
  // to the same state, question and camera position
  await settle(600);
  const snap = () => p.evaluate(() => ({ s: __sys.ui.state(), eye: __sys.cam.eye.toArray(), at: __sys.cam.at.toArray(), frozen: __sys.sys.frozen, scroll: document.querySelector('#panel').scrollTop, amps: __sys.sys.el.amps, x: __sys.sim.x }));
  const before = await snap(); await shot(p, 'book-before');
  // a plain mouse click where the button is, as a student clicks it (Playwright's click would first scroll the panel
  // to bring the sticky view bar to its place in the flow, which no student does)
  { const bb = await p.locator('#panel [data-act=book]').boundingBox(); await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); }
  await p.waitForSelector('#book:not([hidden])');
  ok(await p.evaluate(() => __sys.sys.frozen && !!__sys.A.freeRect().w), 'the airplane pauses while the handbook is open, and stays in view beside it');
  await p.click('#book [data-bknav="toc"]'); await p.click('#book [data-toc="3"]'); await p.click('#book [data-psg="e-volts"]'); await p.waitForTimeout(400);
  const txt = await p.textContent('#book');
  ok(/Information Manual, Revision 5/.test(txt) && /p\. 3-11/.test(txt), 'the checklist names its document, revision and page');
  const m1 = await snap(); await p.waitForTimeout(1500); const m2 = await snap();
  ok(m2.amps === m1.amps && m2.x === m1.x, 'nothing moves while the handbook is open: not the needles, not the ground below');
  await shot(p, 'book-open');
  await p.click('#book [data-bk=close]'); await p.waitForTimeout(600);
  const after = await snap();
  ok(after.s.lesson === before.s.lesson && after.s.mi === before.s.mi && after.s.ti === before.s.ti && after.s.task === before.s.task, `closing the handbook returns to the same lesson, moment and question (${after.s.lesson} ${after.s.mi + 1}, ${after.s.task})`);
  const dEye = Math.max(...after.eye.map((v, i) => Math.abs(v - before.eye[i])), ...after.at.map((v, i) => Math.abs(v - before.at[i])));
  ok(dEye < 0.005 && Math.abs(after.scroll - before.scroll) < 4, `and to the same camera position and place in the panel (camera moved ${(dEye * 1000).toFixed(1)} mm, panel scrolled ${Math.round(after.scroll - before.scroll)} px)`);
  ok(after.frozen === before.frozen, 'the airplane runs again as before once the handbook closes');
  await settle(600); await shot(p, 'book-closed');
  await p.click('[data-cand="amm"]'); await until(() => __sys.ui.state().task === 'book');
  // the guided lookup: applies-to line, Section 3, the checklist, its title, then Figure 7-2 item 38 on the airplane
  await p.click('[data-act=booktask]'); await p.waitForSelector('#book:not([hidden])');
  for (const sel of ['[data-sel="applies"]', '[data-toc="3"]', '[data-psg="e-volts"]', '[data-sel="e-volts:title"]', '[data-bknav="toc"]', '[data-toc="7"]', '[data-psg="s-panel"]', '[data-fig="38"]']) {
    const l = p.locator('#book ' + sel).first(); if (await l.count()) { await l.click(); await p.waitForTimeout(350); } else ok(false, `handbook: ${sel} not found`);
  }
  const bk = await p.evaluate(() => ({ found: __sys.ui.book.found, hl: __sys.things.has('hl:book') }));
  ok(bk.found, 'the guided lookup (applies-to line, Section 3, the checklist, its title, then Figure 7-2 item 38) is completed');
  ok(bk.hl, 'choosing item 38 on the handbook’s panel figure highlights the master switch on the Cessna');
  await shot(p, 'book-figure');
  await p.click('#book [data-bk=close]'); await p.waitForTimeout(500);
  ok((await st()).advancing || (await st()).mi === 5, 'the lookup counts as done and the lesson moves on');
  await until(() => __sys.ui.state().mi === 5, null, 60000); await settle();
  await p.keyboard.press('a');
  await until(() => __sys.ui.state().finished, null, 30000).catch(() => {});
  ok((await st()).finished, 'the last moment is answered from the keyboard (letter A) and the lesson is finished');
  const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('aviation-academy-systems-v1')));
  ok(saved?.lessons?.elec?.done && saved.lessons.elec.m === 6, 'finishing the lesson saves it (aviation-academy-systems-v1)');

  // ---------- 3. the systems themselves, checked directly in the one shared state ----------
  const sysChk = await p.evaluate(() => {
    const S = __sys.sys, run = (n = 40) => { for (let i = 0; i < n; i++) S.step(0.1, 0); }, out = {};
    __sys.ui.showMenu();
    S.setup('cold', { bat: 1, avn: 1 }); run(10); out.avOn = S.el.avBus;
    S.setup('cold', { bat: 1, alt: 1 }); run(10); out.altOff = !S.el.altOnline && S.el.amps < 0;
    S.setup('cold', { bat: 1 }); S.k.breakers.FLAP = false; S.set('flapLever', 20); run(120); out.flapCB = S.ind.flaps;
    S.setup('cold', { bat: 1 }); S.set('flapLever', 20); run(120); out.flapOK = S.ind.flaps;
    S.setup('cold', { bat: 0 }); S.set('flapLever', 20); run(60); out.flapDead = S.ind.flaps;
    S.setup('idle'); run(20); out.idleAlt = S.el.altOnline && S.el.amps > 0 && !S.ann.volts;
    // pitot inlet blocked, drain open: airspeed to zero (PHAK p. 8-9)
    S.setup('cruise'); S.k.pitotIn = true; run(200); out.pitotDrainOpen = S.ind.ias;
    // inlet and drain blocked, then a 500 ft climb: airspeed reads higher (PHAK p. 8-10)
    S.setup('cruise'); const ias0 = S.ind.ias; S.k.pitotIn = true; S.k.pitotDrain = true; run(20); S.air.vs = 500; S.air.levelAt = S.air.altTrue + 500; run(700); out.pitotClimb = [ias0, S.ind.ias];
    // static port blocked, then a descent: altimeter frozen, VSI zero, airspeed high (PHAK pp. 8-10 to 8-11)
    S.setup('cruise'); S.k.staticPort = true; run(20); const a0 = S.ind.alt, i0 = S.ind.ias; S.air.vs = -500; S.air.levelAt = S.air.altTrue - 500; run(400); out.staticDesc = { alt: [a0, S.ind.alt], vsi: S.ind.vsi, ias: [i0, S.ind.ias] };
    // alternate static on: the static line is fed from the cabin again
    S.set('altStatic', 1); run(200); out.altStatic = S.ind.alt;
    // both vacuum pumps failed: suction to zero, both lights, turn coordinator still turning
    S.setup('cruise', { bank: 15 }); S.k.pumpL = false; S.k.pumpR = false; run(100); out.vac = { s: S.vac.suction, l: S.ann.vacL, r: S.ann.vacR, tc: S.ind.tc };
    // all electrical power lost: turn coordinator stops; pitot-static and vacuum carry on; the engine keeps running
    S.setup('cruise', { bank: 15 }); S.set('bat', 0); run(60); out.dead = { tc: S.ind.tc, ias: S.ind.ias, suction: S.vac.suction, running: S.e.running, fuel: S.read.fuelL() };
    // magneto check at 1,800 RPM
    S.setup('runup'); run(40); const both = S.e.rpm; S.set('key', 1); run(40); const r = S.e.rpm; S.set('key', 3); run(40); S.set('key', 2); run(40); const l = S.e.rpm; S.set('key', 3); run(20); out.mags = { both, r, l };
    // the fuel selector: LEFT with an empty left tank stops the engine; BOTH feeds from both
    S.setup('cruise', { fuelL: 0 }); S.set('sel', 1); run(400); out.leftDry = S.e.running;
    S.setup('cruise'); S.set('shutoff', 1); run(400); out.shutoff = S.e.running;
    S.setup('cold'); __sys.ui.showStart(); return out;
  });
  ok(sysChk.avOn, 'avionics master on (with the battery): the avionics bus has power');
  ok(sysChk.altOff, 'engine stopped with both halves on: the alternator is not online and the battery discharges');
  ok(sysChk.flapCB < 1 && sysChk.flapOK > 15 && sysChk.flapDead < 1, `flaps: move with power (${sysChk.flapOK.toFixed(0)}°), not with the FLAP breaker out (${sysChk.flapCB.toFixed(0)}°) or the master off (${sysChk.flapDead.toFixed(0)}°)`);
  ok(sysChk.idleAlt, 'engine running: the alternator charges and VOLTS is out');
  ok(sysChk.pitotDrainOpen < 5, `pitot inlet blocked with the drain open: the airspeed falls to zero (${sysChk.pitotDrainOpen.toFixed(1)} kt)`);
  ok(sysChk.pitotClimb[1] > sysChk.pitotClimb[0] + 5, `pitot inlet and drain blocked, then a climb: the airspeed reads higher (${sysChk.pitotClimb[0].toFixed(0)} to ${sysChk.pitotClimb[1].toFixed(0)} kt)`);
  ok(near(sysChk.staticDesc.alt[1], sysChk.staticDesc.alt[0], 5) && Math.abs(sysChk.staticDesc.vsi) < 20 && sysChk.staticDesc.ias[1] > sysChk.staticDesc.ias[0] + 3, `static port blocked, then a descent: altimeter frozen (${sysChk.staticDesc.alt.map((x) => x.toFixed(0)).join(' to ')} ft), VSI ${sysChk.staticDesc.vsi.toFixed(0)}, airspeed high (${sysChk.staticDesc.ias.map((x) => x.toFixed(0)).join(' to ')} kt)`);
  ok(Math.abs(sysChk.altStatic - sysChk.staticDesc.alt[0]) > 100, `alternate static on: the altimeter catches up with the real altitude (${sysChk.altStatic.toFixed(0)} ft)`);
  ok(sysChk.vac.s < 1 && sysChk.vac.l && sysChk.vac.r && sysChk.vac.tc !== 0, 'both vacuum pumps failed: suction near zero, L VAC R lit, the electric turn coordinator still shows the turn');
  ok(sysChk.dead.tc === 0 && sysChk.dead.ias > 60 && sysChk.dead.suction > 4 && sysChk.dead.running && sysChk.dead.fuel === null, 'no electrical power: turn coordinator and fuel gauges stop; airspeed, suction and the engine (magnetos) carry on');
  const dr = sysChk.mags.both - sysChk.mags.r, dl = sysChk.mags.both - sysChk.mags.l;
  ok(dr > 0 && dl > 0 && dr <= 150 && dl <= 150 && Math.abs(dr - dl) <= 50, `magneto check at ${sysChk.mags.both.toFixed(0)} RPM: drops ${dr.toFixed(0)} (R) and ${dl.toFixed(0)} (L), within 150 each and 50 apart (p. 4-23)`);
  ok(!sysChk.leftDry && !sysChk.shutoff, 'the engine stops on an empty selected tank, and with the fuel shutoff valve pulled');

  // ---------- 4. the views stay together: the card, the airplane and the handbook ----------
  {
    await p.evaluate(() => __sys.ui.openLesson('elec', 1)); await settle();
    await p.click('#diagram .nd[data-id="battery"]'); await p.waitForTimeout(500);
    ok(await p.evaluate(() => __sys.things.has('hl:dg')), 'choosing the battery on the card highlights the battery on the Cessna');
    await p.evaluate(() => __sys.ui.openLesson('fuel', 3)); await settle();
    ok(await p.evaluate(() => !__sys.things.has('hl:dg') && __sys.ui.state().lesson === 'fuel'), 'changing lesson clears the highlights of the last one');
    await until(() => __sys.ui.state().task === 'predict'); await p.click('[data-pchoice="0"]'); await until(() => __sys.ui.state().task === 'do');
    const cb = p.locator('#panel [data-ctlbook]').first();
    if (await cb.count()) { await cb.click(); await p.waitForTimeout(400); const o = await p.evaluate(() => ({ open: __sys.ui.state().book, pid: __sys.ui.book.pid })); ok(o.open && !!o.pid, `a cockpit control opens its source in one click (${o.pid})`); await p.click('#book [data-bk=close]'); }
    else ok(false, 'a cockpit control offers its handbook source');
  }

  // ---------- 5. Test: a full test, a benchmark with its reveal, a wrong answer and another on the same idea ----------
  {
    await p.evaluate(() => __sys.ui.startTest()); await settle();
    const q = await p.evaluate(() => { const t = __sys.ui.test, B = __sys.ui.bank; return { n: t.queue.length, ids: t.queue.map((x) => x.id), concepts: t.queue.map((x) => x.concept), bench: t.queue.map((x) => x.bench).filter(Boolean) }; });
    ok(q.n === 16 && new Set(q.ids).size === 16, `a test has 16 questions, none repeated`);
    ok(new Set(q.concepts).size >= 15, `a test spreads over the ideas (${new Set(q.concepts).size} different ones)`);
    ok(q.bench.includes('pitot-bench') && q.bench.includes('diag-bench'), 'every test includes one pitot benchmark and one diagnostic benchmark');
    const q2 = await p.evaluate(() => { __sys.ui.startTest(); return __sys.ui.test.queue.map((x) => x.id).join(','); });
    ok(q2 !== q.ids.join(','), 'a second test is shuffled differently');
    // the pitot benchmark: the conditions beside the picture, hidden pressures, then the reveal
    await p.evaluate(() => __sys.ui.startTest(['pb-descend', 'sb-climb'])); await settle(1200);
    const b0 = await p.evaluate(() => ({ given: document.querySelector('#panel .qc-sit')?.textContent || '', quiz: document.querySelector('#diagram svg')?.classList.contains('quiz'), vals: [...document.querySelectorAll('#diagram .t.val')].filter((e) => getComputedStyle(e).visibility !== 'hidden' && e.textContent.trim()).length, frozen: __sys.sys.frozen }));
    ok(/drain/i.test(b0.given) && /(inlet|opening)/i.test(b0.given), `the pitot benchmark states the blocked opening and the drain state beside the picture`);
    ok(b0.quiz && b0.vals === 0, 'before answering, the card hides its readings and pressures');
    await shot(p, 'test-benchmark');
    const ans = await p.evaluate(() => __sys.ui.test.q.answer);
    await p.keyboard.press('abcdef'[(await p.evaluate(() => __sys.ui.test.order)).indexOf(ans)]);
    await p.waitForSelector('#panel .verdict'); await p.waitForTimeout(400);
    const b1 = await p.evaluate(() => ({ right: __sys.ui.state().right, quiz: document.querySelector('#diagram svg')?.classList.contains('quiz'), paths: [...__sys.things.keys()].filter((k) => /^p|press|ps/.test(k)).length, why: document.querySelectorAll('#panel .qc-why').length }));
    ok(b1.right && !b1.quiz && b1.why === 1, 'answered from the keyboard; after the answer the card shows the pressures');
    ok(b1.paths > 0, 'after the answer, the pressure paths are drawn on the airplane');
    await until(() => !__sys.A.moving, null, 60000); await p.waitForTimeout(2500); await shot(p, 'test-benchmark-reveal');
    // a wrong answer: the specific mistake, a link to the worked example, another question on the same idea
    await p.evaluate(() => __sys.ui.startTest(['diag-volts'])); await settle(800);
    const wrongI = await p.evaluate(() => { const t = __sys.ui.test; return t.order.findIndex((i) => i !== t.q.answer); });
    await p.click(`[data-tchoice="${await p.evaluate((k) => __sys.ui.test.order[k], wrongI)}"]`); await p.waitForSelector('#panel .verdict');
    const w = await p.evaluate(() => ({ right: __sys.ui.state().right, worked: !!document.querySelector('[data-act=worked]'), another: !!document.querySelector('[data-act=another]'), text: document.querySelector('#panel').textContent }));
    ok(!w.right && w.worked && w.another, 'a wrong answer offers the worked example and another question on the same idea');
    await p.click('[data-act=another]'); await p.waitForTimeout(300); await p.click('[data-act=nextq]'); await p.waitForTimeout(800);
    const w2 = await p.evaluate(() => ({ id: __sys.ui.test.q.id, c: __sys.ui.test.q.concept }));
    ok(w2.id !== 'diag-volts' && w2.c === 'volts-discharge', `“another on this idea” gives a fresh question on the same idea (${w2.id})`);
    // an open-book question: no answer highlighting in the handbook before submitting
    await p.evaluate(() => __sys.ui.startTest(['cl-order'])); await settle(500);
    await p.click('[data-act=tbook]'); await p.waitForSelector('#book:not([hidden])');
    await p.click('#book [data-toc="3"]'); await p.click('#book [data-psg="e-volts"]'); await p.waitForTimeout(300);
    const ob = await p.evaluate(() => ({ marked: document.querySelectorAll('#book .right, #book .wrong, #book .found, #book .target').length, frozen: __sys.sys.frozen }));
    ok(ob.marked === 0, 'open-book question: the handbook marks nothing as right or wrong before the answer');
    await p.click('#book [data-bk=close]');
    if (!QUICK) {
      // every question in the bank, answered through the page
      const ids = await p.evaluate(() => __sys.ui.bank.map((x) => x.id)); const bad = [];
      for (const id of ids) {
        await p.evaluate((id) => __sys.ui.startTest([id]), id); await p.waitForTimeout(150);
        const r = await p.evaluate(() => {
          const q = __sys.ui.test.q, P = document.querySelector('#panel'), click = (sel) => { const e = P.querySelector(sel); if (e) e.click(); return !!e; };
          if (q.kind === 'choice' || (q.kind === 'book' && q.choices)) click(`[data-tchoice="${q.answer}"]`);
          else if (q.kind === 'multi') { for (const i of q.answer) click(`[data-tchoice="${i}"]`); click('[data-act=checkmulti]'); }
          else if (q.kind === 'pick') click(`[data-tchoice="${q.answer}"]`);
          else if (q.kind === 'trace') for (const o of q.order) click(`[data-ttrace="${o}"]`);
          else if (q.kind === 'oral') { click('[data-act=oralshow]'); click('[data-self="1"]'); }
          else if (q.kind === 'book') { click('[data-act=tbook]'); const [pid, lid] = q.target[0].split(':'); const B = document.querySelector('#book'), sec = B.querySelector(`[data-toc]`) && __sys.ui.openBook({ at: 'psg:' + pid, task: q, test: true }); B.querySelector(`[data-sel="${pid}:${lid}"]`)?.click(); B.querySelector('[data-bk=close]')?.click(); }
          const s = __sys.ui.state(); return { checked: s.checked, right: s.right };
        });
        if (!r.checked || !r.right) bad.push(id);
      }
      ok(!bad.length, `all ${ids.length} questions can be answered through the page and grade the right answer as right${bad.length ? ': ' + bad.join(', ') : ''}`);
    }
    // a full test, answered through the page, is saved and kept after a reload
    await p.evaluate(() => __sys.ui.startTest()); await settle(300);
    for (let i = 0; i < 16; i++) {
      await p.evaluate(() => { const q = __sys.ui.test.q, P = document.querySelector('#panel'), click = (sel) => P.querySelector(sel)?.click();
        if (q.kind === 'multi') { for (const i of q.answer) click(`[data-tchoice="${i}"]`); click('[data-act=checkmulti]'); }
        else if (q.kind === 'trace') for (const o of q.order) click(`[data-ttrace="${o}"]`);
        else if (q.kind === 'oral') { click('[data-act=oralshow]'); click('[data-self="1"]'); }
        else if (q.kind === 'book' && !q.choices) { click('[data-act=tbook]'); const [pid, lid] = q.target[0].split(':'); __sys.ui.openBook({ at: 'psg:' + pid, task: q, test: true }); document.querySelector(`#book [data-sel="${pid}:${lid}"]`)?.click(); document.querySelector('#book [data-bk=close]')?.click(); }
        else click(`[data-tchoice="${q.answer}"]`); });
      await p.waitForTimeout(250); await p.click('[data-act=nextq]'); await p.waitForTimeout(400);
    }
    const saved2 = await p.evaluate(() => JSON.parse(localStorage.getItem('aviation-academy-systems-v1')));
    ok(saved2.best && saved2.best.of === 16 && saved2.best.right === 16, `a finished test saves its score (${saved2.best && saved2.best.right} of ${saved2.best && saved2.best.of})`);
    { const l = await p.evaluate(() => { const e = document.querySelector('.passline'); return e ? [e.dataset.pass, e.textContent.replace(/\s+/g, ' ').trim(), e.querySelector('a[href^="../course/"]')?.getAttribute('href')] : null; }); ok(l && l[0] === '1' && /Section 4 is finished/.test(l[1]), `16 of 16 finishes Section 4 (${l})`); }
    await shot(p, 'test-results');
    await p.goto('http://site.test/systems/'); await p.waitForFunction(() => window.__sys && __sys.ui, null, { timeout: 300000 }); await settle(300);
    ok(/16 of 16/.test(await p.textContent('#start')), 'after a reload the start card still shows the saved score');
  }

  // ---------- 6. every moment of every lesson opens and frames its subject ----------
  if (!QUICK) {
    const bad = [];
    for (const id of ['elec', 'engine', 'fuel', 'start', 'oil', 'pitot', 'inst', 'controls', 'heat', 'manuals', 'challenge']) {
      const n = await p.evaluate((id) => __sys.ui.lessons.find((l) => l.id === id).moments.length, id);
      for (let mi = 0; mi < n; mi++) {
        const r = await p.evaluate(([id, mi]) => { try { __sys.ui.openLesson(id, mi); const s = __sys.ui.state(); return s.lesson === id && s.mi === mi && !!s.task; } catch (e) { return false; } }, [id, mi]);
        if (!r) bad.push(`${id}/${mi}`);
        await p.waitForTimeout(150);
      }
    }
    ok(!bad.length, `every moment of the 11 lessons and the challenge opens with a task${bad.length ? ': failed ' + bad.join(', ') : ''}`);
  }
  errsAll.push(...errs); await b.close();

  // ---------- 7. phone: the airplane above, the lesson as a bottom sheet; a question fits; touch works ----------
  {
    const { b, p, errs } = await open({ url: 'systems/', w: 390, h: 844, touch: true });
    await p.waitForFunction(() => window.__sys && __sys.ui, null, { timeout: 300000 });
    await p.evaluate(() => __sys.ui.openLesson('elec', 3)); await p.waitForFunction(() => !__sys.A.moving, null, { timeout: 120000 }); await p.waitForTimeout(1500);
    
    // since Dec 26 the question comes first on a phone: the drawing stands whole above it, and the question and its first answers are on the screen
    const seen = () => p.evaluate(() => { const r = (q) => document.querySelector(q)?.getBoundingClientRect(), pan = r('#panel'), dg = r('#diagram'), svg = r('#diagram svg'), q = r('.qc-q'), b = [...document.querySelectorAll('.qc-a button')].map((x) => x.getBoundingClientRect().bottom); return { pan: Math.round(pan.top), dg: Math.round(dg.bottom), svg: Math.round(svg.height), whole: svg.bottom <= pan.top + 1, q: q.top >= pan.top && q.bottom < innerHeight, n: b.filter((y) => y <= innerHeight).length, of: b.length }; });
    const v1 = await seen(); ok(v1.whole && v1.svg >= 100 && v1.q && v1.n >= 2, `phone, a lesson question: the whole drawing (${v1.svg} px) above the sheet (from ${v1.pan} px), the question and ${v1.n} of ${v1.of} answers on the screen`);
    await p.screenshot({ path: path.join(OUT, 'systems-phone-study.png') });
    await p.evaluate(() => __sys.ui.startTest(['pb-alt'])); await p.waitForFunction(() => !__sys.A.moving, null, { timeout: 120000 }); await p.waitForTimeout(1500);
    const v2 = await seen(); ok(v2.whole && v2.svg >= 100 && v2.q && v2.n === v2.of, `phone, a Test question: the whole drawing (${v2.svg} px) above the card (from ${v2.pan} px), the question and all ${v2.of} answers on the screen`);
    await p.screenshot({ path: path.join(OUT, 'systems-phone-test.png') });
    const a = await p.evaluate(() => __sys.ui.test.q.answer);
    await p.locator(`#panel [data-tchoice="${a}"]`).tap(); await p.waitForSelector('#panel .verdict');
    const v = await p.evaluate(() => { const pr = document.querySelector('#panel').getBoundingClientRect(), c = document.querySelector('[data-act=nextq]')?.getBoundingClientRect(); return { right: __sys.ui.state().right, cIn: !!c && c.bottom <= innerHeight + 1 }; });
    ok(v.right, 'phone: a question is answered by tapping');
    await p.waitForTimeout(1500); await p.screenshot({ path: path.join(OUT, 'systems-phone-test-after.png') });
    errsAll.push(...errs); await b.close();
  }
  process.exitCode = report(res, errsAll) ? 1 : 0;
})().catch((e) => { console.error(e); report(res, errsAll); process.exit(1); });
