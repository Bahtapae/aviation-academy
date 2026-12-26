// Section 7 Study: plays every part of the thirteen activities in a real browser, the way a student would: answers the
// questions, builds and transmits the calls, tunes the radios, presses places on the diagram and the map, turns the
// head to find things. The page says what each card is waiting for (window.__ap.q, set by study.js); this test acts
// on it through the page's own buttons.
// Run:  CHROME=/usr/bin/google-chrome node tests/ap-study.cjs
//   ACTS=locate,call   only these activities        PARTS=1,3   only these parts
//   MIST=1   a wrong answer (or a bad call) before each right one, and a check that the page explains it
//   TYPED=1  type the calls instead of pressing the pieces      PHONE=1  390 x 844 touch screen
//   SLOW=8   waits eight times longer, for a computer that is busy with other work
//   SHOTS=1  a picture of every card: test-output/aps-<activity>-<part>-<nn>.png
const { open, OUT } = require('./guided-lib.cjs');
const path = require('path');
const E = process.env, MIST = !!E.MIST, TYPED = !!E.TYPED, SHOTS = !!E.SHOTS, PHONE = !!E.PHONE;
const only = (E.ACTS || '').split(',').filter(Boolean), parts = (E.PARTS || '').split(',').filter(Boolean).map(Number);
const res = []; const ok = (c, m) => { res.push((c ? 'ok   ' : 'FAIL ') + m); console.log((c ? 'ok   ' : 'FAIL ') + m); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const url = E.APURL || 'airports/';   // APURL=apnext/ plays a temporary build
  const dsf = +E.DSF || 1, pre = E.SHOTPRE || 'aps';   // DSF=2 SHOTPRE=rep: sharp pictures for a report
  const { p, b, errs } = await open(PHONE ? { w: 390, h: 844, touch: true, url, dsf } : { w: +E.W || 1360, h: +E.H || 850, url, dsf });
  await p.addInitScript(() => { window.__AP_FAST = 1; });
  await p.reload();
  await p.waitForFunction(() => window.__ap && __ap.S && !document.querySelector('#home').hidden, null, { timeout: 300000 });
  const acts = await p.evaluate(() => __ap.ACTS.map((a) => ({ id: a.id, title: a.title, parts: a.parts.map((x) => x.k) })));
  ok(acts.length === 13 && acts.every((a) => a.parts.join() === 'look,try,own'), `13 activities, each with Example, Your turn, On your own (${acts.length})`);
  ok((await p.locator('#actlist li').count()) === 13, 'the list shows 13 activities');
  const fbState = () => p.evaluate(() => { const f = document.querySelector('#fb'); return f ? { cls: f.className + (f.querySelector('.qc-res.no') ? ' no' : ''), text: f.textContent } : { cls: '', text: '' }; });
  const tab = (t) => p.click(`#tabs [data-tab=${t}]`);
  const svgClick = (sel) => p.locator(sel).first().dispatchEvent('click');
  // press the middle of a dot on the diagram or the map, as a finger or a mouse would
  const dot = async (sel) => { const l = p.locator(sel).first(); await l.evaluate((e) => e.scrollIntoView({ block: 'center' })); const r = await l.boundingBox(); if (!r) throw new Error('not on screen: ' + sel); await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2); };
  const R = () => p.evaluate(() => { const r = __ap.radio.R; return { com1: { ...r.com1 }, com2: { ...r.com2 }, rx: { ...r.rx }, mic: r.mic }; });
  // set a radio the way a student does: type the frequency into a standby window, swap, and listen to that radio
  async function hearOn(khz, prefer = 'com2') {
    await tab('radio'); let r = await R(); let k = ['com1', 'com2'].find((x) => r[x].act === khz);
    if (!k) { k = ['com1', 'com2'].find((x) => r[x].sby === khz); if (!k) { k = prefer; await p.fill(`[data-com=${k}] .sby`, (khz / 1000).toFixed(3)); await p.locator(`[data-com=${k}] .sby`).dispatchEvent('change'); } await p.click(`[data-com=${k}] [data-flip]`); }
    r = await R(); if (!r.rx[k]) await p.click(`[data-rx=${k}]`); return k;
  }
  async function micOn(khz) { const r = await R(); if (r[r.mic].act === khz) return; const k = await hearOn(khz, r.mic); await p.click(`[data-mic=${k}]`); }
  const stat = () => p.evaluate(() => { const q = __ap.q || {}; const f = (k) => (q[k] === undefined ? null : q[k]);
    return { seq: f('seq'), kind: f('kind'), correct: f('correct'), n: f('n'), good: f('good'), freq: f('freq'), keys: f('keys'), none: f('none'), want: f('want'), stop: f('stop'), need: f('need'), places: f('places'), slots: f('slots'),
      done: document.body.dataset.done || '', title: (document.querySelector('#task .qc-sit h3, #task h2') || {}).textContent || '', hash: location.hash }; });
  let shots = 0;

  async function playPart(a, n) {
    const id = a.id, own = a.parts[n - 1] === 'own', tag = `${id}/${n}`;
    await p.evaluate((h) => { __ap.q = null; if (location.hash === h) __ap.route(); else location.hash = h; }, `#study/${id}/${n}`);
    let last = -1, steps = 0, t0 = Date.now(), k = 0, badSent = false, badAt = '', mistSeen = 0, mistExplained = 0;
    for (;;) {
      const st = await stat();
      if (errs.length) throw new Error('page error: ' + errs[0]);
      if (st.seq == null || st.seq === last || st.kind === 'wait') { if (st.seq != null && st.kind === 'wait') last = st.seq; if (Date.now() - t0 > 120000 * (+E.SLOW || 1)) throw new Error(`stuck at "${st.title}" (${st.kind}${st.need ? ' ' + JSON.stringify(st.need) : ''})`); await sleep(60); continue; }
      t0 = Date.now(); last = st.seq; steps++;
      if (SHOTS) { await sleep(PHONE ? 500 : 700); await p.screenshot({ path: path.join(OUT, `${pre}-${id}-${n}-${String(++k).padStart(2, '0')}.png`) }); shots++; }
      if (st.done === tag && (st.kind === 'next' || st.kind === 'end')) return { steps, mistSeen, mistExplained, title: st.title };
      const explained = async (what) => { mistSeen++; await sleep(150); const f = await fbState(); const note = await p.locator('#task .ci .bad').count(); if (/\bno\b/.test(f.cls) && f.text.length > 15 || note) mistExplained++; else ok(false, `${tag}: a wrong ${what} at "${st.title}" got no explanation (${f.cls} "${f.text.slice(0, 60)}")`); };
      if (st.kind !== 'compose' || st.title !== badAt) badSent = false;   // a new call to make: start again with a bad one
      if (st.kind === 'next') { await p.click('#qfoot button.primary'); }
      else if (st.kind === 'ask') {
        if (MIST) { const w = (st.correct + 1) % st.n; await p.locator('#ans .qc-a button').nth(w).click(); await explained('answer'); if (await p.locator('#ans .qc-a button').nth(st.correct).isEnabled()) await p.locator('#ans .qc-a button').nth(st.correct).click(); }
        else await p.keyboard.press(String(st.correct + 1));
      } else if (st.kind === 'phrases') { for (const key of st.keys) await p.click(`#task .phr [data-ph="${key}"]`); }
      else if (st.kind === 'compose') {
        if (!st.good) throw new Error(`${tag}: no model call for "${st.title}"`);
        if (st.freq && !(MIST && !badSent)) { await micOn(st.freq); }
        const send = async (ids) => {
          if (TYPED) { const texts = await p.evaluate((ids) => ids.map((i) => document.querySelector(`#task [data-pc="${i}"]`).textContent), ids); if (!(await p.locator('#typed').isVisible())) await p.click('#task .typ summary'); await p.fill('#typed', texts.join(', ')); await p.click('#ptt'); }
          else { for (const i of ids) await p.click(`#task [data-pc="${i}"]`); await p.keyboard.press('t'); }
        };
        if (MIST && !badSent) { badSent = true; badAt = st.title; await send([st.good[0]]); mistSeen++; continue; }
        if (MIST && badSent) { const note = await p.locator('#task .ci .bad').count(); if (note) mistExplained++; else ok(false, `${tag}: a bad call at "${st.title}" got no explanation`); if (st.freq) await micOn(st.freq); badSent = 'done'; }
        await send(st.good);
      } else if (st.kind === 'find') {
        if (MIST) { const off = await p.evaluate(() => { const t = __ap.q.at(); __ap.S.look(__ap.S.st.yaw > 0 ? -100 : 100, 10); return __ap.S.offAxis(t.x, t.y, t.z || 0); }); await sleep(120); if (off > 12) { await p.click('#qfoot [data-btn=sight]'); await explained('"in sight"'); } }
        await p.evaluate(() => { const t = __ap.q.at(), a = __ap.S.lookTo(t.x, t.y, t.z || 0); __ap.S.look(a.yaw, a.pitch); }); await sleep(150);
        await p.click('#qfoot [data-btn=sight]');
      } else if (st.kind === 'locate') {
        if (MIST) { await dot(`#dgwrap [data-place="${st.places.find((x) => x !== st.want.id)}"] .pdot`); await p.click(`#task .dirrow [data-dir="${st.want.hdg === 360 ? 90 : 360}"]`); await p.click('#qfoot button.primary'); await explained('place'); if (own) continue; }
        await dot(`#dgwrap [data-place="${st.want.id}"] .pdot`); await p.click(`#task .dirrow [data-dir="${st.want.hdg}"]`); await p.click('#qfoot button.primary');
      } else if (st.kind === 'hold') {
        if (MIST) { const other = await p.evaluate((w) => [...document.querySelectorAll('.dg [data-hold]')].map((e) => e.dataset.hold).find((h) => h !== w), st.want); await svgClick(`.dg [data-hold="${other}"]`); await p.click('#qfoot button.primary'); await explained('stop'); if (own) continue; }
        await svgClick(`.dg [data-hold="${st.want}"]`); await p.click('#qfoot button.primary');
      } else if (st.kind === 'trace') {
        if (MIST) { await svgClick(`.dg [data-edge="${st.good[0]}"]`); await p.click('#qfoot button.primary'); await explained('route'); await p.click('#acts button:has-text("Start over")'); }
        for (const e of st.good) await svgClick(`.dg [data-edge="${e}"]`); await svgClick(`.dg [data-hold="${st.stop}"]`); await p.click('#qfoot button.primary');
      } else if (st.kind === 'board') {
        const toks = Object.keys(st.want);
        const put = async (t, s) => { await p.click(`#task .tokrow [data-tok="${t}"]`); await dot(`#bdwrap [data-slot="${s}"] .sdot`); };
        if (MIST) { const free = st.slots.filter((s) => !Object.values(st.want).includes(s)); for (const [i, t] of toks.entries()) await put(t, i === 0 ? free[0] : st.want[t]); await p.click('#qfoot button.primary'); await explained('place on the map'); if (own) continue; }
        for (const t of toks) await put(t, st.want[t]); await p.click('#qfoot button.primary');
      } else if (st.kind === 'radio') {
        const nd = st.need; if (!nd) continue;
        if (nd.hear && !nd.mic) await hearOn(nd.hear); if (nd.mic) await micOn(nd.mic);
        if (nd.keys) { await micOn(nd.freq); await p.keyboard.press('k'); await p.evaluate((n) => { for (let i = 0; i < n; i++) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', bubbles: true })); }, nd.keys); }   // in one go: on a busy computer, seven real key presses take longer than the 5 seconds
      } else if (st.kind === 'tx') {
        if (MIST) { await p.click('#qfoot button.primary'); mistSeen++; await p.waitForFunction(() => document.querySelector('#fb.no, #fb .qc-res.no'), null, { timeout: 20000 }).then(() => { mistExplained++; }).catch(() => ok(false, `${tag}: a call on the wrong radio got no explanation`)); }
        await micOn(st.need.mic); await p.click('#qfoot button.primary');
      } else throw new Error(`${tag}: the test does not know how to play "${st.kind}"`);
    }
  }

  let played = 0;
  for (const a of acts) {
    if (only.length && !only.includes(a.id)) continue;
    for (let n = 1; n <= 3; n++) {
      if (parts.length && !parts.includes(n)) continue;
      const t = Date.now();
      try {
        const r = await playPart(a, n); played++;
        ok(true, `${a.id}/${n} (${a.parts[n - 1]}) played to its end: ${r.steps} cards, ${((Date.now() - t) / 1000).toFixed(0)} s` + (MIST ? `, ${r.mistExplained}/${r.mistSeen} mistakes explained` : ''));
        if (MIST) ok(r.mistSeen > 0 && r.mistExplained === r.mistSeen || a.parts[n - 1] === 'look', `${a.id}/${n}: every mistake was explained (${r.mistExplained}/${r.mistSeen})`);
      } catch (e) { ok(false, `${a.id}/${n}: ${String(e.message || e).split('\n')[0]}`); if (SHOTS) await p.screenshot({ path: path.join(OUT, `${pre}-${a.id}-${n}-FAIL.png`) }); errs.length = 0; }
    }
  }
  // saved progress shows on the list
  await p.evaluate(() => { location.hash = '#study'; }); await sleep(400);
  const prog = await p.locator('#homeprog').textContent(); ok(new RegExp(`^\\s*${played} of 39`).test(prog) || played === 0, `the list counts the finished parts (${prog.trim()})`);
  ok(await p.evaluate(() => !__ap.radio.busy() && !__ap.run), 'back on the list nothing is running or speaking');
  ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  // every fixed line and every call assembled from pieces has a recording; only a typed message is read by the device voice
  const vo = await p.evaluate(() => ({ noClip: __ap.radio.R.noClip.slice(), played: __ap.radio.R.played }));
  if (TYPED) console.log(`     (typed messages have no recording: ${vo.noClip.length} were read by the device voice or shown as text)`);
  else ok(vo.noClip.length === 0 && (vo.played.found > 0 || only.length > 0 || parts.length > 0), `every line and every assembled call has a recording (${vo.played.found} of ${vo.played.found + vo.noClip.length} transmissions; this fast run does not play them)` + (vo.noClip.length ? ': no clip for ' + JSON.stringify(vo.noClip.slice(0, 4)) : ''));
  await b.close();
  const fails = res.filter((x) => x.startsWith('FAIL')).length; console.log(`\n${res.length - fails}/${res.length} passed` + (SHOTS ? `, ${shots} pictures` : '')); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
