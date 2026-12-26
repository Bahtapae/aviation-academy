// Section 7, Stage 3: plays the Test (50 of the 58 questions) and the flight from Aviationary Field to Cedar Flats in a real
// browser, the way a student would, through the page's own buttons. The page says what each card waits for
// (window.__ap.q); this test acts on it.
// Run:  CHROME=/usr/bin/google-chrome node tests/ap-test.cjs
//   ONLY=test,resume,stale,flight   only these parts      PHONE=1  390 x 844 touch screen
//   APURL=apnext/   a temporary build                     SHOTS=1 DSF=2   pictures for the report (test-output/apt-*.png)
// What it checks:
//   test    every one of the 58 questions plays (once, all in one long test), states its context and shows its deciding evidence after the answer;
//           all right gives every point; the order is shuffled for each new test; the result links each skill to the Study.
//   resume  a test left after 6 answers comes back at question 7 with the same order; wrong answers are scored and
//           explained with the evidence, listed on the result, and can be looked at again without changing the score.
//   stale   a transmission playing when the student leaves stops at once, and nothing of it plays or shows later.
//   flight  the whole flight plays to parked at Cedar Flats; a wrong readback gets a correction and does not move the
//           airplane; nothing moves while a decision is on the card; the debrief has a row for every moment.
const { open, OUT } = require('./guided-lib.cjs');
const path = require('path');
const E = process.env, SHOTS = !!E.SHOTS, PHONE = !!E.PHONE;
const ONLY = (E.ONLY || 'test,resume,stale,flight').split(','), WRONG = (E.WRONG || '').split(',').filter(Boolean);   // WRONG=AR-TWT-06,...: answer these wrongly in the resume part
const res = []; const ok = (c, m) => { res.push((c ? 'ok   ' : 'FAIL ') + m); console.log((c ? 'ok   ' : 'FAIL ') + m); return c; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const url = E.APURL || 'airports/', dsf = +E.DSF || 1, pre = E.SHOTPRE || 'apt';
  const { p, b, errs } = await open(PHONE ? { w: 390, h: 844, touch: true, url, dsf } : { w: +E.W || 1360, h: +E.H || 850, url, dsf });
  await p.addInitScript(() => { if (!sessionStorage.getItem('apSlow')) window.__AP_FAST = 1; });
  await p.reload();
  await p.waitForFunction(() => window.__ap && __ap.S && !document.querySelector('#home').hidden, null, { timeout: 300000 });
  // NOREND=1: no 3D pictures, except to find something in the view (a slow computer draws less than one a second, and the airplane and the voices wait for them)
  const draw = (on) => p.evaluate((x) => { __ap.S.st.noRender = !x; }, on); if (E.NOREND) await draw(false);
  const shot = async (name, wait = 700) => { if (!SHOTS) return; await sleep(wait); await p.screenshot({ path: path.join(OUT, `${pre}-${name}.png`) }); };
  const tab = (t) => p.click(`#tabs [data-tab=${t}]`);
  const svgClick = (sel) => p.locator(sel).first().dispatchEvent('click');
  const dot = async (sel) => { const l = p.locator(sel).first(); await l.evaluate((e) => e.scrollIntoView({ block: 'center' })); const r = await l.boundingBox(); if (!r) throw new Error('not on screen: ' + sel); await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2); };
  const R = () => p.evaluate(() => { const r = __ap.radio.R; return { com1: { ...r.com1 }, com2: { ...r.com2 }, rx: { ...r.rx }, mic: r.mic }; });
  async function hearOn(khz, prefer = 'com2') {
    await tab('radio'); let r = await R(); let k = ['com1', 'com2'].find((x) => r[x].act === khz);
    if (!k) { k = ['com1', 'com2'].find((x) => r[x].sby === khz); if (!k) { k = prefer; await p.fill(`[data-com=${k}] .sby`, (khz / 1000).toFixed(3)); await p.locator(`[data-com=${k}] .sby`).dispatchEvent('change'); } await p.click(`[data-com=${k}] [data-flip]`); }
    r = await R(); if (!r.rx[k]) await p.click(`[data-rx=${k}]`); return k;
  }
  async function micOn(khz) { const r = await R(); if (r[r.mic].act === khz) return; const k = await hearOn(khz, r.mic); await p.click(`[data-mic=${k}]`); }
  const stat = () => p.evaluate(() => { const q = __ap.q || {}; const f = (k) => (q[k] === undefined ? null : q[k]);
    return { seq: f('seq'), kind: f('kind'), correct: f('correct'), n: f('n'), good: f('good'), freq: f('freq'), want: f('want'), stop: f('stop'), need: f('need'), places: f('places'), slots: f('slots'), line: f('line'),
      tq: window.__ap.tq || null, title: (document.querySelector('#task .qc-sit h3, #task h2') || {}).textContent || '', hash: location.hash, page: !document.querySelector('#page').hidden }; });
  // the positions of everything that can move: yours and the other airplanes'
  const poses = () => p.evaluate(() => { const r = (o) => [o.x, o.y, o.z || 0, o.hdg].map((v) => Math.round(v * 10) / 10).join(','); const out = { you: r(__ap.S.pose) }; for (const [k, o] of Object.entries(__ap.S.others)) if (o.c.visible) out[k] = r(o.p); return out; });

  // answer whatever the card waits for. wrong: answer it wrongly (one answer only in the Test)
  async function act(st, { wrong = false } = {}) {
    if (st.kind === 'next') { await p.click('#qfoot button.primary'); return; }
    if (st.kind === 'ask') { const k = wrong ? (st.correct + 1) % st.n : st.correct; await p.locator('#ans .qc-a button').nth(k).click(); return; }
    if (st.kind === 'compose') { if (st.freq) await micOn(st.freq); for (const i of st.good) await p.click(`#task [data-pc="${i}"]`); await p.keyboard.press('t'); return; }
    if (st.kind === 'find') { if (E.NOREND) { await draw(true); await sleep(2500); } await p.evaluate(() => { const t = __ap.q.at(), a = __ap.S.lookTo(t.x, t.y, t.z || 0); __ap.S.look(a.yaw, a.pitch); }); await sleep(150); await p.click('#qfoot [data-btn=sight]'); if (E.NOREND) await draw(false); return; }
    if (st.kind === 'locate') { const pl = wrong ? st.places.find((x) => x !== st.want.id) : st.want.id; await dot(`#dgwrap [data-place="${pl}"] .pdot`); await p.click(`#task .dirrow [data-dir="${st.want.hdg}"]`); await p.click('#qfoot button.primary'); return; }
    if (st.kind === 'hold') { const h = wrong ? await p.evaluate((w) => [...document.querySelectorAll('.dg [data-hold]')].map((e) => e.dataset.hold).find((x) => x !== w), st.want) : st.want; await svgClick(`.dg [data-hold="${h}"]`); await p.click('#qfoot button.primary'); return; }
    if (st.kind === 'trace') { const g = wrong ? st.good.slice(0, 1) : st.good; for (const e of g) await svgClick(`.dg [data-edge="${e}"]`); await svgClick(`.dg [data-hold="${st.stop}"]`); await p.click('#qfoot button.primary'); return; }
    if (st.kind === 'board') { const free = st.slots.filter((s) => !Object.values(st.want).includes(s)); for (const [i, t] of Object.keys(st.want).entries()) { await p.click(`#task .tokrow [data-tok="${t}"]`); await dot(`#bdwrap [data-slot="${wrong && i === 0 ? free[0] : st.want[t]}"] .sdot`); } await p.click('#qfoot button.primary'); return; }
    if (st.kind === 'radio') { const nd = st.need; if (!nd) return; if (nd.hear && !nd.mic) await hearOn(nd.hear); if (nd.mic) await micOn(nd.mic); return; }
    throw new Error(`the test does not know how to play "${st.kind}"`);
  }
  // wait for the next card that wants something (or a page)
  let LAST = -1;   // the last card acted on: a card is new when its number differs
  async function next(what, ms = 120000) {
    const t0 = Date.now();
    for (;;) {
      const st = await stat(); if (errs.length) throw new Error('page error: ' + errs[0]);
      if (st.page) return st;
      if (st.seq != null && st.seq !== LAST && st.kind !== 'wait') { LAST = st.seq; return st; }
      if (Date.now() - t0 > ms) throw new Error(`stuck at "${st.title}" (${st.kind}${st.need ? ' ' + JSON.stringify(st.need) : ''}) ${what || ''}`);
      await sleep(120);
    }
  }
  // one Test question, from its first card to its Next button. Returns what was seen.
  async function question(wrongIf = () => false) {
    let st = await next('question'); const seen = { radioWaits: 0 };
    while (st.kind === 'radio') { seen.radioWaits++; await act(st); st = await next('question'); }
    seen.id = st.tq && st.tq.id; seen.kind = st.tq && st.tq.kind; seen.wrong = !!wrongIf(seen.kind, seen.id);
    seen.facts = seen.factsQ = await p.locator('#task .qc-sit dl, #task .facts1, #task .qc-q').count() > 0;
    seen.kindQ = st.kind; await act(st, { wrong: seen.wrong });
    st = await next(seen.id + ' after the answer');
    if (st.kind === 'radio') { seen.radioWaits++; await act(st); st = await next(seen.id); }
    seen.ev = await p.evaluate(() => { const e = document.querySelector('#fb .evd'); return e ? { text: e.textContent, src: !!e.querySelector('.qc-src'), quote: !!e.querySelector('.quote') } : null; });
    seen.verdict = await p.evaluate(() => (document.querySelector('#fb .qc-v') || {}).textContent || '');
    seen.marks = await p.evaluate(() => ({ info: document.querySelectorAll('#info mark').length, mk: document.querySelectorAll('#over .mk.ev').length, evhi: document.querySelectorAll('.evhi').length, pulse: document.querySelectorAll('.dg .pulse').length, hi: document.querySelectorAll('#task .tq .qt span.hi').length }));
    seen.afterKind = st.kind; seen.st = st;
    return seen;
  }
  const finishQ = async (st) => { if (st.kind === 'next') await p.click('#qfoot button.primary'); };

  // =============================== the Test, all right ===============================
  let order1 = null;
  if (ONLY.includes('test')) {
    const ALL = 58; await p.evaluate(() => { localStorage.removeItem('aviation-academy-airports-v1'); }); await p.reload();
    await p.waitForFunction(() => window.__ap && __ap.S && !document.querySelector('#home').hidden, null, { timeout: 300000 });
    ok(await p.locator('#extlist li').count() === 2, 'the Study list shows the Test and the flight');
    await p.evaluate(() => { location.hash = '#test'; }); await p.waitForSelector('#page:not([hidden]) a[data-go="new"]');
    ok(/50 questions/.test(await p.locator('#pagebody').textContent()), 'the Test page says 50 questions');
    await shot('intro'); await p.click('#pagebody a[data-go="new"]');
    order1 = await p.evaluate(() => __ap.store.test.order.slice());
    ok(order1.length === 50 && new Set(order1).size === 50, `a new test has 50 different questions (${order1.length})`);
    ok(['DIA', 'SGN', 'RAD', 'TWT', 'TWD', 'NT', 'UNC', 'INT'].map((k) => order1.filter((id) => id.startsWith('AR-' + k)).length).join() === '6,8,6,9,6,8,4,3', 'with 6/8/6/9/6/8/4/3 of the 8 topics');
    // from here on all questions, in one long test
    await p.evaluate(() => { window.__AP_ALL = 1; location.hash = '#test'; }); await p.waitForSelector('#page:not([hidden]) a[data-go="new"]'); await p.click('#pagebody a[data-go="new"]'); LAST = -1;
    order1 = await p.evaluate(() => __ap.store.test.order.slice()); ok(order1.length === ALL, `all ${ALL} questions in one test for this check (${order1.length})`);
    const ids = []; const t0 = Date.now(); let noFacts = [], noEv = [], noSrc = [], radio = [], notOk = [], noEvShown = [];
    for (let i = 0; i < ALL; i++) {
      let s;
      try { s = await question(); } catch (e) { ok(false, `question ${i + 1}: ${String(e.message).split('\n')[0]}`); await shot(`FAIL-${i + 1}`, 100); break; }
      ids.push(s.id); if (!s.facts && !s.factsQ) noFacts.push(s.id); if (!s.ev) noEv.push(s.id); else if (!s.ev.src) noSrc.push(s.id); if (s.radioWaits) radio.push(s.id); if (!/^Right\.$/.test(s.verdict)) notOk.push(`${s.id}:${s.verdict}`);
      // every evidence shows something beyond its text: replayed words, a mark, a label, an outline, a pulse
      const m = s.marks; if (!(s.ev && s.ev.quote) && !m.info && !m.mk && !m.evhi && !m.pulse) noEvShown.push(s.id);
      if (SHOTS && ['AR-DIA-05', 'AR-SGN-04', 'AR-INT-01', 'AR-NT-08', 'AR-RAD-01'].includes(s.id)) await shot(`right-${s.id}`);
      await finishQ(s.st);
    }
    ok(ids.length === ALL && new Set(ids).size === ALL, `all ${ALL} questions played (${ids.length} in ${((Date.now() - t0) / 1000).toFixed(0)} s)`);
    ok(ids.join() === order1.join(), 'they came in the order saved for this test');
    ok(!noFacts.length, `every question states its context (missing: ${noFacts.join(' ') || 'none'})`);
    ok(!noEv.length && !noSrc.length, `every answer shows its deciding evidence and its source (missing: ${[...noEv, ...noSrc].join(' ') || 'none'})`);
    ok(!radio.length, `no question needs the radios fixed before it can be heard (${radio.join(' ') || 'none'})`);
    ok(!notOk.length, `every right answer was marked Right (${notOk.join(' ') || 'all'})`);
    console.log(`     evidence with only text (no replay, mark, label or outline): ${noEvShown.length ? noEvShown.join(' ') : 'none'}`);
    await p.waitForFunction(() => location.hash === '#test/result' && !document.querySelector('#page').hidden, null, { timeout: 20000 });
    const r = await p.evaluate(() => __ap.result);
    ok(r && r.ok === ALL && r.n === ALL, `all right gives ${ALL} of ${ALL} (${r && r.ok} of ${r && r.n})`);
    ok(r && r.byCat.map((c) => c.n).join() === '7,9,6,11,10,8,4,3', `the result has the 8 topics (${r && r.byCat.map((c) => c.n).join('/')})`);
    ok(r && r.skills.length >= 12 && r.skills.every((s) => /^#study\/[a-z]+\/[123]$/.test(s.link)), `each skill links to a Study part (${r && r.skills.length} skills)`);
    await shot('result-all'); await p.evaluate(() => { window.__AP_ALL = 0; });
  }

  // =============================== shuffle, wrong answers, resume, review ===============================
  if (ONLY.includes('resume')) {
    await p.evaluate(() => { location.hash = '#test'; }); await p.waitForSelector('#page:not([hidden]) a[data-go="new"]');
    if (!order1) { await p.click('#pagebody a[data-go="new"]'); await next('a first test'); order1 = await p.evaluate(() => __ap.store.test.order.slice()); await p.evaluate(() => { location.hash = '#test'; }); await p.waitForSelector('#page:not([hidden]) a[data-go="new"]'); }
    const seed1 = await p.evaluate(() => __ap.store.test.seed); await p.click('#pagebody a[data-go="new"]'); await p.waitForFunction((x) => __ap.store.test.seed !== x, seed1);
    const order2 = await p.evaluate(() => __ap.store.test.order.slice());
    if (order1) ok(order2.join() !== order1.join(), 'a new test comes in a new order');
    let wrongN = 0; const wrongIds = [];
    for (let i = 0; i < 6; i++) {
      const s = await question((kind, id) => kind === 'choice' || WRONG.includes(id)); const w = s.wrong;
      if (w) { wrongN++; wrongIds.push(s.id); ok(/Not quite/.test(s.verdict) && /[A-D] is right|The answer is|is pulsing|now shows|orange arrow/.test(await p.locator('#fb').textContent()) && s.ev, `${s.id}: a wrong answer is marked, the right one named, and the evidence shown`); if (SHOTS) await shot(`wrong-${s.id}`); }
      await finishQ(s.st);
    }
    const saved = await p.evaluate(() => Object.keys(__ap.store.test.res).length);
    ok(saved === 6, `6 answers saved (${saved})`);
    // leave in the middle of question 7 and come back later
    await next('question 7'); const q7 = await p.evaluate(() => __ap.tq && __ap.tq.id);
    await p.reload(); await p.waitForFunction(() => window.__ap && __ap.S, null, { timeout: 300000 }); if (E.NOREND) await draw(false);
    await p.evaluate(() => { location.hash = '#test'; }); await p.waitForSelector('#page:not([hidden]) a[data-go="resume"]');
    ok(/question 7 of 50/.test(await p.locator('#pagebody a[data-go="resume"]').textContent()), 'the Test page offers to resume at question 7');
    await p.click('#pagebody a[data-go="resume"]');
    LAST = -1; await next('resumed'); const q7b = await p.evaluate(() => __ap.tq && __ap.tq.id);
    ok(q7b === q7 && q7b === order2[6], `it resumes at the same question 7 (${q7b})`);
    ok((await p.evaluate(() => __ap.store.test.order.join())) === order2.join(), 'and keeps the same order');
    LAST = -1;   // question 7 is on the card already: play it from there
    for (let i = 6; i < 50; i++) { const s = await question((kind, id) => WRONG.includes(id)); if (s.wrong) { wrongN++; wrongIds.push(s.id); if (SHOTS) await shot(`wrong-${s.id}`); } else if (SHOTS && ['AR-INT-01', 'AR-NT-08', 'AR-DIA-05', 'AR-SGN-04'].includes(s.id)) await shot(`right-${s.id}`); await finishQ(s.st); }
    await p.waitForFunction(() => location.hash === '#test/result' && !document.querySelector('#page').hidden, null, { timeout: 20000 });
    const r = await p.evaluate(() => __ap.result);
    ok(r.ok === 50 - wrongN && r.missed.join() === wrongIds.filter((x) => order2.includes(x)).sort((a, b) => order2.indexOf(a) - order2.indexOf(b)).join(), `the score counts the ${wrongN} wrong answers (${r.ok} of 50; missed ${r.missed.join(' ')})`);
    ok(await p.locator('#pagebody .tmiss li').count() === wrongN, 'the result lists each missed question');
    { const l = await p.evaluate(() => { const e = document.querySelector('.passline'); return e ? [e.dataset.pass, e.textContent.replace(/\s+/g, ' ').trim()] : null; }); ok(l && l[0] === (r.ok >= 35 ? '1' : '0'), `the result says passed or not (${l})`); }
    const links = await p.evaluate(() => [...document.querySelectorAll('#pagebody .tskills li.no a')].map((a) => a.getAttribute('href')));
    ok(links.length > 0 && links.every((h) => /^#study\/[a-z]+\/[123]$/.test(h)), `each missed skill links to its Study part (${links.join(' ')})`);
    await shot('result-missed');
    if (wrongIds.length) {
      await p.click(`#pagebody a[href="#test/review/${wrongIds[0]}"]`);
      const s = await question();
      ok(/^Right\.$/.test(s.verdict) && s.ev, `looking again at ${wrongIds[0]}: it can be answered, with the evidence`);
      const r2 = await p.evaluate((id) => __ap.store.test.res[id].ok, wrongIds[0]);
      ok(r2 === false, 'looking again does not change the score');
      await finishQ(s.st); await p.waitForFunction(() => location.hash === '#test/result', null, { timeout: 20000 });
    }
    // a click on a Study link from the result opens that part
    if (links[0]) { await p.click(`#pagebody a[href="${links[0]}"]`); await p.waitForFunction(() => document.body.dataset.route === 'act', null, { timeout: 30000 }); ok(true, `the link ${links[0]} opens that Study part`); }
  }

  // =============================== stale recordings ===============================
  if (ONLY.includes('stale')) {
    // real playback this time (not the fast mode): recordings and timings as a student hears them
    await p.evaluate(() => { sessionStorage.setItem('apSlow', '1'); location.hash = '#study'; }); await p.reload();
    await p.waitForFunction(() => window.__ap && __ap.S && !document.querySelector('#home').hidden, null, { timeout: 300000 });
    await p.click('#extlist a[href="#test"]'); await p.waitForSelector('#page:not([hidden])');
    await p.evaluate(() => { window.__evs = []; __ap.radio.on((ev, d) => { if (['start', 'word', 'end'].includes(ev)) __evs.push({ ev, id: d.line && d.line.id, t: performance.now() }); }); location.hash = '#test/review/AR-DIA-05'; });
    await p.waitForFunction(() => __evs.some((e) => e.ev === 'word' && e.id === 'g2'), null, { timeout: 60000 });
    const mid = await p.evaluate(() => ({ busy: __ap.radio.busy() && __ap.radio.busy().id, lastVoice: __ap.radio.R.lastVoice }));
    ok(mid.busy === 'g2', `Ground's clearance is playing (${mid.busy}, voice: ${mid.lastVoice})`);
    const tLeave = await p.evaluate(() => { location.hash = '#test/review/AR-RAD-04'; return performance.now(); });
    await sleep(3000);
    const after = await p.evaluate((t) => ({ late: __evs.filter((e) => e.t > t + 50 && e.id === 'g2' && e.ev !== 'end'), busy: __ap.radio.busy() && __ap.radio.busy().id, cap: document.querySelector('#cap').hidden || !/taxi via Alpha/.test(document.querySelector('#cap').textContent) }), tLeave);
    ok(after.late.length === 0 && after.busy !== 'g2' && after.cap, `after moving to another question, the old clearance stops at once and nothing of it plays or shows (${after.late.length} late events, busy: ${after.busy})`);
    // the flight's ATIS, then leaving the flight
    await p.evaluate(() => { __evs = []; location.hash = '#flight'; });
    await p.waitForFunction(() => __ap.q && __ap.q.kind === 'next', null, { timeout: 60000 }); await p.click('#qfoot button.primary');
    await hearOn(125650);
    await p.waitForFunction(() => __evs.some((e) => e.ev === 'word' && e.id === 'atis'), null, { timeout: 60000 });
    const tl2 = await p.evaluate(() => { location.hash = '#study'; return performance.now(); }); await sleep(3000);
    const a2 = await p.evaluate((t) => ({ late: __evs.filter((e) => e.t > t + 50 && e.ev !== 'end').length, busy: !!__ap.radio.busy() }), tl2);
    ok(a2.late === 0 && !a2.busy, `leaving the flight stops the ATIS at once (${a2.late} late events)`);
    await p.evaluate(() => sessionStorage.removeItem('apSlow')); await p.reload();
    await p.waitForFunction(() => window.__ap && __ap.S && !document.querySelector('#home').hidden, null, { timeout: 300000 });
  }

  // =============================== the flight ===============================
  if (ONLY.includes('flight')) {
    await p.evaluate(() => { __ap.q = null; location.hash = '#flight'; });
    let cards = 0, still = [], moved = [], badRb = null, stops = null, t0 = Date.now(), k = 0;
    const DECIDE = ['ask', 'compose', 'trace', 'board', 'find'];
    for (;;) {
      const st = await next('flight', +E.FLT_MS || 180000); cards++;
      if (cards === 3) { const fps = await p.evaluate(() => new Promise((r) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else r(n / ((performance.now() - t0) / 1000)); }; requestAnimationFrame(f); })); console.log(`     frames a second at this size: ${fps.toFixed(1)}`); }
      if (st.kind === 'end') break;
      if (SHOTS && (/Trace your route|The Skyhawk ahead|Was that for you|Your turn\?|traffic picture|Contact Tower|debrief/i.test(st.title))) await shot(`flight-${String(++k).padStart(2, '0')}`);
      if (DECIDE.includes(st.kind)) {
        const a = await poses(); await sleep(1200); const b2 = await poses();
        if (JSON.stringify(a) === JSON.stringify(b2)) still.push(st.title); else moved.push(`${st.title}: ${JSON.stringify(a)} -> ${JSON.stringify(b2)}`);
      }
      if (st.kind === 'compose' && st.title === 'Read back the clearance' && !badRb) {
        // a wrong readback: it says "cross runway two seven"
        const before = await poses(); await micOn(121700);
        for (const i of ['rwy18', 'viaA', 'cross27', 'cs']) await p.click(`#task [data-pc="${i}"]`); await p.keyboard.press('t');
        await p.waitForFunction(() => __ap.log.some((l) => l.id === 'gWrong'), null, { timeout: 60000 });
        const st2 = await next('after the wrong readback'); await sleep(800); const after = await poses();
        // and one with no hold-short in it
        for (const i of ['rwy18', 'viaA', 'cs']) await p.click(`#task [data-pc="${i}"]`); await p.keyboard.press('t');
        await p.waitForFunction(() => __ap.log.some((l) => l.id === 'gReadHold'), null, { timeout: 60000 });
        const st3 = await next('after the readback without hold short'); const after2 = await poses();
        badRb = { same: before.you === after.you && before.you === after2.you, again: st2.kind === 'compose' && st3.kind === 'compose', note: await p.locator('#task .ci .bad').textContent().catch(() => '') };
        await act(st3); continue;
      }
      if (st.kind === 'stop') {
        // press Stop when the nose is 2 to 6 m before the solid lines
        await p.waitForFunction((l) => __ap.S.pose.y >= l - 6, st.line, { timeout: 60000 }); const y = await p.evaluate(() => __ap.S.pose.y); await p.click('#qfoot button.primary'); stops = y; continue;
      }
      await act(st);
      if (SHOTS && /Trace your route|traffic picture/.test(st.title)) await shot(`flight-${String(++k).padStart(2, '0')}-checked`, 900);
      if (Date.now() - t0 > (+E.FLT_MAX || 40) * 60000) throw new Error(`the flight took more than ${+E.FLT_MAX || 40} minutes`);
    }
    const fl = await p.evaluate(() => ({ deb: __ap.flight.deb, store: __ap.store.flight, ap: __ap.S.pose, rows: document.querySelectorAll('#task table.deb tr').length - 1, title: document.querySelector('#task .qc-sit h3, #task h2').textContent }));
    ok(/Parked at Cedar Flats/.test(fl.title), `the flight ends parked at Cedar Flats (${cards} cards, ${((Date.now() - t0) / 60000).toFixed(1)} min)`);
    ok(badRb && badRb.same && badRb.again, `a wrong readback gets Ground's correction and the airplane does not move (${badRb && JSON.stringify(badRb)})`);
    ok(stops != null, `the student stops the airplane at the hold line (nose at y ${stops && stops.toFixed(1)}, line at 962)`);
    ok(!moved.length && still.length >= 20, `nothing moves while a decision waits (${still.length} decisions checked${moved.length ? '; moved: ' + moved.join(' | ') : ''})`);
    ok(fl.rows === fl.deb.length && fl.deb.length >= 18, `the debrief has a row for each moment (${fl.rows})`);
    ok(['A clipped call', 'Another airplane cleared to land'].every((k) => fl.deb.some((d) => d.k === k)), 'the debrief has the asking moment and the waiting moment');
    ok(fl.deb.every((d) => d.did && d.cue), 'each row says what you did and the key cue');
    ok(fl.store && fl.store.done && fl.store.of === fl.deb.length, 'the flight is saved as flown');
    await shot('flight-debrief');
  }
  ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  const vo = await p.evaluate(() => ({ noClip: __ap.radio.R.noClip.slice(), found: __ap.radio.R.played.found }));
  ok(vo.noClip.length === 0, `every line played has a recording (${vo.found} transmissions${vo.noClip.length ? '; none for: ' + vo.noClip.slice(0, 4).join(' | ') : ''})`);
  await b.close();
  const fails = res.filter((x) => x.startsWith('FAIL')).length; console.log(`\n${res.length - fails}/${res.length} passed`); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
