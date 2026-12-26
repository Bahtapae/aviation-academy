// The four fixes of Dec 10, 2026, checked through the real pages (Playwright, software WebGL):
//   home     a first-time visitor sees the "Same weight. Different balance." preview play and hold, on desktop and phone,
//            with reduced motion getting the still before/after; no horizontal scroll; the link opens Section 5's try view
//   try      Section 5's guided first view: start and end values match the preview, move, undo, open the full workspace;
//            a saved loading and a test in progress are kept; a returning student can resume
//   s10      Section 10: the path says what it is about; the briefing, guided flight and question bank lead back to
//            a page headed "Pilot judgment and risk"; progress and deep links survive
//   nogl     each 3D page with WebGL unavailable: loading ends, the message and Retry 3D, one activity done without 3D
//   glb404   the same with the airplane (or scene) model failing to download
//   stall    a model download that stops: the page stops waiting (short stall time for the test)
//   slow     a model download that is slow but keeps arriving: the page waits, shows progress, then starts 3D
//   retry    Retry 3D: refused while WebGL is still missing; once it is back, the page reloads into 3D with progress kept
//   normal   each page with WebGL: 3D starts, no fallback, no errors
// Run: CHROME=/usr/bin/google-chrome node tests/fixes.cjs   (ONLY=home,try,... PAGES=walkaround,basics,...  SHOTS=1 DSF=2)
const L = require('./guided-lib.cjs');
const path = require('path'), fs = require('fs'), http = require('http');
const OUT = L.OUT, ONLY = new Set((process.env.ONLY || 'home,try,s10,nogl,glb404,stall,slow,retry,normal').split(','));
const SHOTS = !!process.env.SHOTS, DSF = +(process.env.DSF || 1);
const res = [], errsAll = [];
const ok = (c, m) => { res.push((c ? 'PASS ' : 'FAIL ') + m); console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const NOGL = (dynamic) => (dynamic
  ? () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { if (/webgl/i.test(t) && sessionStorage.getItem('nogl')) return null; return g.call(this, t, ...a); }; }
  : () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { if (/webgl/i.test(t)) return null; return g.call(this, t, ...a); }; });
const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: path.join(OUT, 'fix-' + name + '.png') }); };
const imgOK = (p, part) => p.waitForFunction((part) => { const i = document.querySelector('#fb3d .fb3d-alt img'); return i && i.src.includes(part) && i.complete && i.naturalWidth > 0; }, part, { timeout: 30000 }).then(() => true, () => false);
const imgSrc = (p) => p.evaluate(() => document.querySelector('#fb3d .fb3d-alt img')?.src.split('/').slice(-2).join('/') || '(none)');

// ---------------------------------------------------------------- the pages and one activity each without 3D
const PAGES = {
  walkaround: { url: 'walkaround/', what: 'labelled pictures of the airplane',
    async act(p) {
      await p.waitForSelector('#fb3d .fbpin', { timeout: 30000 });
      ok(await imgOK(p, 'views/whole.webp'), 'Explore: the labelled picture of the whole airplane loads where the 3D was');
      const name = await p.getAttribute('#fb3d .fbpin >> nth=0', 'aria-label');
      await p.click('#fb3d .fbpin >> nth=0');
      await p.waitForSelector('#panel:not([hidden]) #ptitle', { timeout: 10000 });
      ok((await p.textContent('#panel #ptitle')).trim() === name, `Explore: choosing the label "${name}" opens that part's information`);
      await p.click('#fb3d [data-fbview=cockpit]');
      ok(await imgOK(p, 'views/cockpit.webp') && (await p.locator('#fb3d .fbpin').count()) > 5, 'Explore: the Cockpit view shows its own labelled picture');
      const lay = await p.evaluate(() => { const f = document.querySelector('#fb3d').getBoundingClientRect(), q = document.querySelector('#panel').getBoundingClientRect(); return { overlap: !(f.right <= q.left || f.left >= q.right || f.bottom <= q.top || f.top >= q.bottom), w: f.width, h: f.height }; });
      ok(!lay.overlap && lay.w > 300 && lay.h > 300, `Explore: the pictures fill the space the 3D view had, beside the panel (${Math.round(lay.w)}×${Math.round(lay.h)} px, no overlap)`);
    } },
  basics: { url: 'basics/', what: 'a picture of each part',
    async act(p) {
      await p.waitForSelector('#bstart [data-mode=test]', { state: 'visible', timeout: 60000 });
      await p.click('#bstart [data-mode=test]');
      await p.waitForSelector('#panel .qtext', { timeout: 10000 });
      const st = await p.evaluate(() => __c172.basics.state);
      ok(await imgOK(p, `parts/${st.card}.webp`), `Section 2: the Test question shows its part's picture first (${st.card})`);
      const alt = await p.getAttribute('#fb3d .fb3d-alt img', 'alt'), nm = await p.evaluate((id) => __c172.PARTS.find((x) => x.id === id).name, st.card);
      ok(!alt.toLowerCase().includes(nm.toLowerCase()), 'Section 2: before the answer, nothing on the picture names the part');
      const ans = await p.evaluate((id) => __c172.PARTS.find((x) => x.id === id).q.answer, st.card);
      await p.click(`#panel [data-c="${ans}"]`);
      ok(/Right\./.test(await p.textContent('#panel .verdict')), 'Section 2: the question is answered and marked right without 3D');
    } },
  aero: { url: 'aero/', what: 'a picture of each step and the diagrams',
    async act(p) {
      await p.waitForFunction(() => window.__aero && __aero.ui, null, { timeout: 60000 });
      await p.evaluate(() => __aero.ui.startTest(['ca-1']));
      ok(await imgOK(p, 'q-ca-1-a'), 'Section 3: a picture-based Test question shows its situation before the answer');
      const s = await p.evaluate(() => __aero.ui.state());
      // the choices take a tap once the question has arrived (1.7 s, the same with or without 3D)
      ok(await p.waitForFunction(() => !document.querySelector('#panel').classList.contains('arriving'), null, { timeout: 10000 }).then(() => true, () => false), 'Section 3: the question becomes answerable without 3D (its arrival wait ends)');
      await p.evaluate((a) => document.querySelector(`#panel [data-choice="${a}"]`).click(), s.answer);
      await p.waitForSelector('#panel .verdict', { timeout: 10000 });
      ok(/Correct/.test(await p.textContent('#panel .verdict')) && await imgOK(p, 'q-ca-1-b'), 'Section 3: answered and marked, and the picture switches to the evidence');
      await p.evaluate(() => __aero.ui.openStep('forces-see'));
      ok(await imgOK(p, 's-forces-see-a'), 'Section 3: a Study step shows its picture');
    } },
  systems: { url: 'systems/', what: 'the schematic card, the handbook and a picture of each view',
    async act(p) {
      await p.waitForFunction(() => window.__sys && __sys.ui, null, { timeout: 60000 });
      await p.evaluate(() => __sys.ui.startTest(['thr-pick']));
      ok(await imgOK(p, 'q-thr-pick-a'), 'Section 4: a "point to the part" question shows the lettered parts before the answer');
      const a = await p.evaluate(() => __sys.ui.test.q.answer);
      await p.evaluate((a) => document.querySelector(`#panel [data-tchoice="${a}"]`).click(), a);
      await p.waitForTimeout(800);
      const s = await p.evaluate(() => __sys.ui.state());
      ok(s.checked && s.right === 1, 'Section 4: answered by letter and marked right without 3D');
      await p.evaluate(() => __sys.ui.openLesson('elec', 0));
      ok(await imgOK(p, 'm-elec-0') && await p.isVisible('#diagram'), 'Section 4: a lesson shows its picture with the live schematic card beside it');
    } },
  performance: { url: 'performance/#try', what: 'the worksheet and the graphs',
    async act(p) {
      await p.waitForSelector('#fb3d [data-fbst=b1]', { timeout: 30000 });
      await p.click('#fb3d [data-fbst=b1]');
      await p.waitForSelector('#try-say', { timeout: 10000 });
      ok(/47\.02/.test(await p.textContent('#try-say')) && /Inside limit/.test(await p.textContent('#panel .chip')), 'Section 5: the duffel is moved on the picture; CG 47.02 in, inside the limit');
    } },
  weather: { url: 'weather/', what: 'the reports and charts, with a picture of each view',
    async act(p) {
      await p.waitForFunction(() => window.__wx && __wx.S, null, { timeout: 90000 });
      const have = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'walkaround', 'src', 'wx', 'fb-pics.json'), 'utf8')).have;
      const id = (await p.evaluate(() => __wx.BANK.filter((q) => q.sc).map((q) => q.id))).find((x) => have.includes(`q-${x}-a`));
      await p.evaluate((id) => __wx.startTest({ ids: [id] }), id);
      ok(await imgOK(p, `q-${id}-a`), `Section 6: a Test question with a scene shows its picture first (${id})`);
      await p.evaluate((id) => { const q = __wx.BANK.find((x) => x.id === id); __wx.pick([].concat(q.type === 'choice' ? 'c' + q.ok : q.ok)[0]); __wx.submit(); }, id);
      await p.waitForSelector('#verdict', { timeout: 10000 });
      ok(/Correct/.test(await p.textContent('#verdict')), 'Section 6: answered from the report and the picture, and marked');
    } },
  airports: { url: 'airports/', what: 'the airport diagram, the transcript and a picture of each scene',
    async act(p) {
      await p.waitForFunction(() => window.__ap && __ap.S, null, { timeout: 90000 });
      ok(await p.isVisible('#fb3d .fb3d-bar') && await p.isVisible('#home'), 'Section 7: on the home page the message and Retry 3D sit above the page');
      const id = 'AR-SGN-01';
      await p.evaluate((id) => { location.hash = '#test/review/' + id; }, id);
      await p.waitForFunction((id) => window.__ap.tq && __ap.tq.id === id && __ap.q, id, { timeout: 60000 });
      ok(await imgOK(p, `q-${id}`), `Section 7: a Test question shows its scene first (${id})`);
      await p.click('#tabs button[data-tab=diagram]'); // the Diagram tab in the panel
      ok(await p.isVisible('#dgwrap svg') || await p.isVisible('#bdwrap svg'), 'Section 7: the airport diagram is in the panel');
      await p.click('#acts .choice >> nth=0');
      await p.waitForSelector('#fb .ev', { timeout: 20000 });
      ok(/deciding evidence/i.test(await p.textContent('#fb .ev')), 'Section 7: the question is answered and its deciding evidence shown');
      await p.evaluate(() => { location.hash = '#flight'; }); await p.waitForTimeout(1500);
      ok(/flight needs the 3D view/.test(await p.textContent('#fb3d')), 'Section 7: the flight says it needs 3D and offers Study and the Test');
    } },
};
const LOADING = { airports: '#veil' };
const pageList = (process.env.PAGES || Object.keys(PAGES).join(',')).split(',');

async function failCase(mode, name) {
  const P = PAGES[name], o = await L.open({ w: 1280, h: 800, url: '', dsf: DSF }), p = o.p;
  if (mode === 'nogl') await p.addInitScript(NOGL(false));
  if (mode === 'glb404') await p.route(/\.glb(\?|$)/, (r) => r.fulfill({ status: 404, body: 'not found' }));
  const t0 = Date.now();
  await p.goto('http://site.test/' + P.url);
  const shown = await p.waitForSelector('#fb3d:not([hidden])', { timeout: 60000 }).then(() => true, () => false);
  const secs = (Date.now() - t0) / 1000;
  const why = shown ? (await p.textContent('#fb3d .fb3d-why')).trim() : '';
  const want = mode === 'nogl' ? 'The 3D view couldn’t start in this browser.' : mode === 'glb404' ? 'The 3D view couldn’t load the airplane.' : '';
  ok(shown && secs < 30, `${name} (${mode}): the fallback shows ${secs.toFixed(1)} s after opening`);
  ok(why === want && (await p.textContent('#fb3d .fb3d-what')).trim() === `You can continue with ${P.what}.`, `${name} (${mode}): "${why} You can continue with ${P.what}."`);
  const ld = await p.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return 'none'; const s = getComputedStyle(e); return e.hidden || s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05 ? 'ended' : 'showing: ' + e.textContent.trim().slice(0, 60); }, LOADING[name] || '#loading');
  ok(ld === 'ended' || ld === 'none', `${name} (${mode}): the loading screen has ended (${ld})`);
  if (mode === 'nogl') {
    ok(await p.evaluate(() => { const c = document.querySelector('canvas.fb3d-stub'); return !c || getComputedStyle(c).display === 'none'; }), `${name} (nogl): the empty 3D canvas is taken away`);
    await p.evaluate(() => { window.__still = 1; });
    await p.click('#fb3d .fb3d-retry');
    await p.waitForTimeout(600);
    ok(await p.evaluate(() => window.__still === 1) && /still can’t start 3D graphics/.test(await p.textContent('#fb3d .fb3d-note')), `${name} (nogl): Retry 3D tries again, says WebGL is still missing, and keeps the page as it is`);
  }
  if (mode === 'nogl' || name === 'walkaround' || name === 'basics' || name === 'performance' || name === 'aero') await P.act(p).catch((e) => ok(false, `${name} (${mode}): the activity stopped: ${String(e.message).split('\n')[0]}`));
  else if (name === 'systems') {
    await p.waitForSelector('#fb3d [data-fbdg]', { timeout: 30000 });
    await p.click('#fb3d [data-fbdg=fuel]');
    ok(await p.isVisible('#fb3d .fbdg svg[data-dg=fuel]'), 'systems (glb404): with no airplane, the schematic cards can be read on their own (Fuel delivery)');
  } else {
    // the scene may still build without its models (then the lessons run on the pictures), or fail outright (then the
    // page says its data didn't download and offers Retry 3D and the way back)
    await p.waitForFunction(() => /didn’t download|still work/i.test(document.querySelector('#fb3d')?.textContent || ''), null, { timeout: 60000 }).catch(() => {});
    const t = await p.textContent('#fb3d');
    if (/didn’t download/.test(t)) ok(/Retry 3D/.test(t) && await p.locator('#fb3d a[href*="../course/"]').count() === 1, `${name} (glb404): the scene could not be built; says the data didn't download, offers Retry 3D and the way back to the course`);
    else {
      ok(await p.evaluate(() => window.__fb3d.state) === 'failed', `${name} (glb404): the scene was built without its models; the page stays on the pictures (state ${await p.evaluate(() => window.__fb3d.state)})`);
      await P.act(p).catch((e) => ok(false, `${name} (${mode}): the activity stopped: ${String(e.message).split('\n')[0]}`));
    }
  }
  await shot(p, `${mode}-${name}`);
  errsAll.push(...o.errs.filter((e) => !/404|Failed to load|could not load|did not load|glb|weather data|airport data|THREE\.GLTFLoader|Couldn't load texture/i.test(e)).map((e) => `${name}/${mode}: ${e}`));
  await o.b.close();
}

(async () => {
  // ---------------------------------------------------------------- 1. the homepage preview
  if (ONLY.has('home')) {
    console.log('Home: the preview');
    for (const [w, h, name, reduced] of [[1280, 800, 'desktop', false], [390, 844, 'phone', false], [1280, 800, 'reduced motion', true]]) {
      const o = await L.open({ w, h, url: '#/', reduced, dsf: DSF }), p = o.p;
      await p.evaluate(() => localStorage.clear()); await p.reload();
      await p.waitForSelector('#wbp');
      const top = await p.evaluate(() => { const r = document.querySelector('.start-btn, .start-card').getBoundingClientRect(); return r.top; });
      ok(await p.isVisible('.start-card .start-btn') && /Start section 1/i.test(await p.textContent('.start-card')) && top < h, `${name}: "Start section 1" stays the main action, on the first screen`);
      const h0 = await p.evaluate(() => document.querySelector('#wbp').getBoundingClientRect().height);
      await p.evaluate(() => document.querySelector('#wbp').scrollIntoView({ block: 'center' }));
      if (!reduced) {
        const first = await p.evaluate(() => ({ ph: document.querySelector('#wbp').dataset.phase, cg: document.querySelector('.wbp-cgv').textContent, w: document.querySelector('#wbp').textContent.includes('2,451 lb') }));
        await p.waitForFunction(() => document.querySelector('#wbp').dataset.phase === 'move', null, { timeout: 10000 });
        await shot(p, `home-${name}-move`);
        const mid = await p.evaluate(() => ({ cg: document.querySelector('.wbp-cgv').textContent, w: /2,451 lb/.test(document.querySelector('.wbp-data').textContent) }));
        await p.waitForFunction(() => document.querySelector('#wbp').dataset.phase === 'done', null, { timeout: 10000 });
        await p.waitForTimeout(2500);
        const end = await p.evaluate(() => ({ cg: document.querySelector('.wbp-cgv').textContent, chip: document.querySelector('.wbp-chip, .wbp-data em')?.textContent, ph: document.querySelector('#wbp').dataset.phase, w: /2,451 lb/.test(document.querySelector('.wbp-data').textContent), ghost: getComputedStyle(document.querySelector('.wbp-was')).opacity }));
        ok(/47\.60/.test(first.cg) && mid.w && end.w, `${name}: 2,451 lb stays on screen from the start (CG ${first.cg}) through the move (${mid.cg}) to the end`);
        ok(/47\.02/.test(end.cg) && end.ph === 'done' && +end.ghost > 0, `${name}: it ends at CG ${end.cg}, held, with a faint marker at the old point`);
        await shot(p, `home-${name}-done`);
      } else {
        await p.waitForTimeout(800);
        const s = await p.evaluate(() => ({ ph: document.querySelector('#wbp').dataset.phase, t: document.querySelector('#wbp').textContent }));
        ok(s.ph === 'still' && /47\.60/.test(s.t) && /47\.02/.test(s.t) && /Outside limit/.test(s.t) && /Inside limit/.test(s.t), 'reduced motion: a still before/after (47.60 in outside, 47.02 in inside), no animation');
        await shot(p, 'home-reduced');
      }
      const h1 = await p.evaluate(() => document.querySelector('#wbp').getBoundingClientRect().height);
      ok(Math.abs(h1 - h0) < 0.5, `${name}: no layout shift while it plays (preview height ${h0.toFixed(1)} → ${h1.toFixed(1)} px)`);
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: no horizontal scroll`);
      ok(await p.locator('.outline li').count() >= 11, `${name}: the 11-section path is still on the page`);
      ok(await p.evaluate(() => !document.querySelector('#wbp audio, #wbp video') && !document.querySelector('#wbp canvas')), `${name}: the preview is silent and draws no 3D`);
      if (name === 'phone') {
        await p.click('#wbp a[href="performance/#try"]');
        await p.waitForURL(/performance\/#try/, { timeout: 20000 });
        await p.waitForSelector('#try-h', { timeout: 120000 });
        ok(/Move the 50 lb duffel forward\. What changes\?/.test(await p.textContent('#try-h')), 'phone: "Try the loading exercise" opens Section 5 at the duffel exercise');
        await shot(p, 'try-phone');
      }
      errsAll.push(...o.errs.map((e) => `home/${name}: ${e}`));
      await o.b.close();
    }
  }

  // ---------------------------------------------------------------- 2. Section 5's guided first view
  if (ONLY.has('try')) {
    console.log('Section 5: the guided first view');
    const prev = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'assets', 'wb-preview.js'), 'utf8').replace(/^[^{]*/, '').replace(/;\s*$/, ''));
    const o = await L.open({ w: 1280, h: 800, url: 'index.html#/', dsf: DSF }), p = o.p;
    await p.evaluate(() => localStorage.clear());
    await p.goto('http://site.test/index.html#/'); await p.waitForSelector('#wbp');
    await p.click('#wbp a[href="performance/#try"]');
    await p.waitForSelector('#try-h', { timeout: 120000 });
    const r0 = await p.evaluate(() => ({ w: document.querySelector('#try-w').textContent, cg: document.querySelector('#try-cg').textContent, chip: document.querySelector('#panel .chip').textContent }));
    ok(r0.w === `${prev.weight.toLocaleString('en-US')} lb` && r0.cg === `${prev.before.cg.toFixed(2)} in` && r0.chip === 'Outside limit', `start agrees with the preview: ${r0.w}, ${r0.cg}, ${r0.chip}`);
    await p.waitForFunction(() => window.__wb && __wb.scene && __wb.scene.ready, null, { timeout: 180000 });
    await p.click('#try-b1'); await p.waitForSelector('#try-say');
    const r1 = await p.evaluate(() => ({ w: document.querySelector('#try-w').textContent, cg: document.querySelector('#try-cg').textContent, chip: document.querySelector('#panel .chip').textContent, say: document.querySelector('#try-say').textContent }));
    ok(r1.w === r0.w && r1.cg === `${prev.after.cg.toFixed(2)} in` && r1.chip === 'Inside limit', `after the move it agrees with the preview: ${r1.w}, ${r1.cg}, ${r1.chip}`);
    ok(/^The duffel’s 50 lb now sits 28 in further forward/.test(r1.say) && r1.say.split(/\.\s/).length === 1, 'one sentence explains it');
    await shot(p, 'try-desktop-after');
    await p.click('#panel [data-act=undo]');
    const r2 = await p.evaluate(() => ({ cg: document.querySelector('#try-cg').textContent, chip: document.querySelector('#panel .chip').textContent, say: !!document.querySelector('#try-say') }));
    ok(r2.cg === r0.cg && r2.chip === 'Outside limit' && !r2.say, `Undo puts the duffel back (${r2.cg}, ${r2.chip})`);
    // the bag can also be moved on the airplane itself: pick the duffel, then Baggage Area 1
    const mv = await p.evaluate(() => { const s = __wb.scene, a = s.project(s.loads.bag_duffel.getWorldPosition(new s.loads.bag_duffel.position.constructor())), b = s.project(s.anchorPos('baggage_1', 0.42)); return { a, b }; });
    await p.mouse.click(mv.a.x, mv.a.y); await p.waitForTimeout(300); await p.mouse.click(mv.b.x, mv.b.y); await p.waitForTimeout(600);
    ok(await p.evaluate(() => document.querySelector('#try-cg').textContent) === `${prev.after.cg.toFixed(2)} in`, 'the duffel can be moved on the airplane too (click it, then Baggage Area 1)');
    await p.click('#panel [data-act=tryws]');
    await p.waitForFunction(() => location.hash === '#workspace', null, { timeout: 10000 });
    const ws = await p.evaluate(() => JSON.parse(localStorage.getItem('aviation-academy-performance-v1')).ws);
    ok(ws && ws.S.bags.find((b) => b.id === 'duffel').at === 'b1', 'Open full workspace carries the moved duffel into the workspace (first visit: nothing of the student’s to keep)');
    // a returning student: their own saved loading and a test in progress stay as they were
    await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('aviation-academy-performance-v1')); s.ws.S.bags.find((b) => b.id === 'duffel').lb = 44; s.run = { kind: 'full', ids: ['WB1-01', 'WB1-02'], i: 1, ans: { 'WB1-01': { given: 'x', ok: false } }, order: {}, started: 1, marker: 'kept' }; localStorage.setItem('aviation-academy-performance-v1', JSON.stringify(s)); });
    const before = await p.evaluate(() => localStorage.getItem('aviation-academy-performance-v1'));
    // a new visit (a fresh page: going from #workspace to #try in the same page would keep the page's own copy)
    await p.goto('about:blank'); await p.goto('http://site.test/performance/#try'); await p.waitForSelector('#try-h', { timeout: 120000 });
    await p.waitForFunction(() => window.__wb && __wb.scene && __wb.scene.ready, null, { timeout: 180000 });
    await p.click('#try-b1'); await p.waitForTimeout(500);
    ok(await p.evaluate(() => localStorage.getItem('aviation-academy-performance-v1')) === before, 'moving the duffel in the exercise saves nothing over the student’s loading or test');
    await p.click('#panel [data-act=tryws]'); await p.waitForSelector('#panel .carry', { timeout: 10000 });
    const s2 = await p.evaluate(() => JSON.parse(localStorage.getItem('aviation-academy-performance-v1')));
    ok(s2.ws.S.bags.find((b) => b.id === 'duffel').lb === 44 && s2.run && s2.run.marker === 'kept', 'Open full workspace keeps the saved loading (44 lb duffel) and the test, and offers the exercise’s loading beside it');
    await p.click('#panel [data-act=wsfromtry]'); await p.waitForTimeout(400);
    ok(await p.evaluate(() => __wb.W.S.bags.find((b) => b.id === 'duffel').at) === 'b1', '"Use the duffel exercise’s loading instead" switches only when asked');
    errsAll.push(...o.errs.map((e) => `try: ${e}`));
    await o.b.close();
    for (const [w, h, name] of [[390, 844, 'phone']]) {
      const q = await L.open({ w, h, url: 'performance/#try', dsf: DSF });
      await q.p.waitForSelector('#try-h', { timeout: 120000 }); await q.p.waitForTimeout(1500);
      const vis = await q.p.evaluate(() => ['#try-w', '#try-cg', '#try-b1', '#try-b2', '.trygraph svg'].map((s) => { const r = document.querySelector(s)?.getBoundingClientRect(); return r && r.bottom <= innerHeight + 1 && r.top >= 0 && r.width > 0; }));
      ok(vis.every(Boolean), `${name}: weight, CG, both baggage-area buttons and the envelope graph are on screen together`);
      await q.p.click('#try-b1'); await q.p.waitForSelector('#try-say');
      ok(/47\.02/.test(await q.p.textContent('#try-say')), `${name}: the move works and is explained`);
      await shot(q.p, 'try-phone-after');
      errsAll.push(...q.errs.map((e) => `try/${name}: ${e}`));
      await q.b.close();
    }
  }

  // ---------------------------------------------------------------- 3. Section 10
  if (ONLY.has('s10')) {
    console.log('Section 10: the path entry and the ways back');
    const keep = { cookies: [], origins: [{ origin: 'http://site.test', localStorage: [{ name: 'aviation-academy-judgment-v1', value: JSON.stringify({ v: 1, answers: { 'PJR-MIN-01': { last: 0, ok: true, n: 1, t: 1765400000000 }, 'PJR-MIN-02': { last: 1, ok: false, n: 1, t: 1765400060000 }, 'PJR-MIN-03': { last: 2, ok: true, n: 1, t: 1765400120000 } }, filter: 'all', session: null, ui: {} }) }] }] };
    const o = await L.open({ w: 1280, h: 800, url: 'index.html#/', keep }), p = o.p;
    await p.waitForSelector('.outline li');
    const fresh = await L.open({ w: 1280, h: 800, url: 'index.html#/' });
    await fresh.p.evaluate(() => localStorage.clear()); await fresh.p.reload(); await fresh.p.waitForSelector('.outline li');
    const rowsOf = (pg, sel) => pg.evaluate((sel) => [...document.querySelectorAll(sel)].find((l) => /Pilot judgment/i.test(l.textContent))?.textContent || '', sel);
    const card = await rowsOf(fresh.p, '.path-ahead .outline li');
    ok(card && !/Question bank/.test(card), `the homepage does not call Section 10 a question bank (${card.replace(/\s+/g, ' ').trim()})`);
    await fresh.p.click('#outline-btn'); await fresh.p.waitForSelector('#outline-dlg[open] .outline li');
    const row = await rowsOf(fresh.p, '#outline-dlg .outline li');
    ok(/spot risk early/.test(row) && !/Question bank/.test(row), `the course outline says what Section 10 is about, not "Question bank" (${row.replace(/\s+/g, ' ').trim()})`);
    await fresh.b.close();
    const row2 = await p.evaluate(() => [...document.querySelectorAll('.outline li')].find((l) => /Pilot judgment/i.test(l.textContent))?.textContent || '');
    ok(/3 practice questions/.test(row2), `a returning student still sees their progress on the path (${row2.replace(/\s+/g, ' ').trim()})`);
    const heading = async () => { await p.waitForFunction(() => /Pilot judgment and risk/i.test(document.querySelector('#main h1')?.textContent || ''), null, { timeout: 20000 }).catch(() => {}); return (await p.textContent('#main h1').catch(() => '')).trim(); };
    for (const deep of ['#/course/10', '#/course/judgment']) { await p.goto('http://site.test/index.html' + deep); ok(/^Pilot judgment and risk$/i.test(await heading()), `deep link ${deep} opens "${await heading()}"`); }
    ok(await p.locator('#enter-cockpit').count() === 1 && /\/cockpit\/$/.test(await p.evaluate(() => document.querySelector('#enter-cockpit').href)), 'the question bank is still reachable inside the section');
    // the briefing (Study for This Flight), the guided flight and the flight's menu: the "Back to the course" link a
    // student can see there (the briefing's is at the foot of its list; the flight's is on its title placard)
    const back = async (url, scope, what) => {
      await p.goto('http://site.test/' + url);
      const link = p.locator(scope + ' a', { hasText: 'Back to the course' }).last();
      await link.waitFor({ state: 'visible', timeout: 120000 }); await p.waitForTimeout(1500);
      const href = await link.getAttribute('href'); await link.scrollIntoViewIfNeeded(); await link.click({ timeout: 15000 });
      const h = await heading();
      ok(/^Pilot judgment and risk$/i.test(h) && /course\/judgment\/$/.test(href), `${what}: "Back to the course" (${href}) lands on "${h}"`);
    };
    await back('flight/?start=study', '#jstudy', 'the briefing (Study for This Flight), link at the foot of its card list');
    await back('flight/?start=fly', '#title', 'the guided flight, link on its title placard');
    await back('flight/', '#jstart', 'the flight menu');
    // the briefing's Close goes to the flight menu, whose link goes to the course
    await p.goto('http://site.test/flight/?start=study'); await p.waitForSelector('#jstudy #jback', { timeout: 120000 });
    await p.click('#jstudy #jback'); await p.locator('#jstart a', { hasText: 'Back to the course' }).waitFor({ state: 'visible', timeout: 20000 });
    await p.locator('#jstart a', { hasText: 'Back to the course' }).click({ timeout: 15000 });
    ok(/^Pilot judgment and risk$/i.test(await heading()), `the briefing's Close, then the menu's "Back to the course", lands on "${await heading()}"`);
    const built = fs.readFileSync(path.join(__dirname, '..', 'flight', 'index.html'), 'utf8');
    ok(!/course\/2"/.test(built) && (built.match(/\.\.\/course\/judgment\/"/g) || []).length >= 3, 'the ways back of the flight page (title, menu, briefing) go to Section 10');
    // the question bank (cockpit/): Exit
    await p.goto('http://site.test/cockpit/');
    await p.waitForSelector('#exit', { timeout: 120000 });
    await p.click('#exit', { force: true });
    ok(/^Pilot judgment and risk$/i.test(await heading()), `the question bank's Exit lands on "${await heading()}"`);
    const prog = await p.evaluate(() => JSON.parse(localStorage.getItem('aviation-academy-judgment-v1')));
    ok(prog && prog.v === 1 && ['PJR-MIN-01', 'PJR-MIN-02', 'PJR-MIN-03'].every((k) => prog.answers[k]) && prog.answers['PJR-MIN-02'].ok === false, 'progress in this browser survives the round trip (the 3 saved answers, right and wrong, are still there)');
    await p.goto('http://site.test/index.html#/'); await p.waitForSelector('.outline li');
    const row3 = await p.evaluate(() => [...document.querySelectorAll('.outline li')].find((l) => /Pilot judgment/i.test(l.textContent))?.textContent || '');
    ok(/3 practice questions/.test(row3), `after visiting the flight and the bank, the path still says ${row3.replace(/\s+/g, ' ').trim()}`);
    errsAll.push(...o.errs.filter((e) => !/WebGL|GPU|webgl/.test(e)).map((e) => `s10: ${e}`));
    await o.b.close();
  }

  // ---------------------------------------------------------------- 4. no WebGL, and a failed model
  for (const mode of ['nogl', 'glb404']) {
    if (!ONLY.has(mode)) continue;
    console.log(mode === 'nogl' ? 'No WebGL in this browser' : 'The model fails to download');
    for (const name of pageList) await failCase(mode, name);
  }

  // ---------------------------------------------------------------- 5. a download that stops, and one that is slow
  if (ONLY.has('stall')) {
    console.log('A model download that stops');
    const o = await L.open({ w: 1280, h: 800, url: '' }), p = o.p;
    await p.addInitScript(() => { window.__fb3dStallMs = 5000; });
    await p.route(/c172s\.glb/, () => { /* never answered: the download hangs */ });
    const t0 = Date.now(); await p.goto('http://site.test/walkaround/');
    await p.waitForSelector('#fb3d:not([hidden])', { timeout: 40000 }).catch(() => {});
    const s = (Date.now() - t0) / 1000, why = await p.textContent('#fb3d .fb3d-why').catch(() => '');
    ok(/taking too long/.test(why) && s < 20, `a download with nothing arriving for the stall time (5 s here, 30 s on the site) ends the wait after ${s.toFixed(1)} s: "${why.trim()}"`);
    ok(await p.isVisible('#fb3d .fbpin'), 'and the labelled pictures take over');
    await shot(p, 'stall');
    await o.b.close();
  }
  if (ONLY.has('slow')) {
    console.log('A slow download that keeps arriving');
    // the whole page comes from a local server (so the model is same-origin), which sends the model in 24 KB pieces,
    // 5 a second (about 17 s for 2 MB) and every other file at once
    const ROOTDIR = path.join(__dirname, '..'), TY = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.mp3': 'audio/mpeg' };
    const srv = http.createServer((q, r) => {
      let f = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (f.endsWith('/')) f += 'index.html';
      const fp = path.join(ROOTDIR, f); if (!fp.startsWith(ROOTDIR) || !fs.existsSync(fp)) { r.writeHead(404); return r.end('not found'); }
      const file = fs.readFileSync(fp); r.writeHead(200, { 'Content-Type': TY[path.extname(fp)] || 'application/octet-stream', 'Content-Length': file.length });
      if (!/c172s\.glb$/.test(f)) return r.end(file);
      let i = 0; const step = 24 * 1024; const t = setInterval(() => { if (i >= file.length) { clearInterval(t); r.end(); return; } r.write(file.subarray(i, i + step)); i += step; }, 200); q.on('close', () => clearInterval(t));
    });
    await new Promise((d) => srv.listen(8781, '127.0.0.1', d));
    const o = await L.open({ w: 1280, h: 800, url: '' }), p = o.p;
    await p.addInitScript(() => { window.__fb3dStallMs = 6000; });
    await p.goto('http://127.0.0.1:8781/walkaround/');
    await p.waitForTimeout(12000);
    const mid = await p.evaluate(() => ({ st: __fb3d.state, showing: __fb3d.showing, loading: !document.querySelector('#loading').hidden, prog: document.querySelector('#loading .fb3d-prog')?.textContent || '' }));
    ok(mid.st === 'loading' && !mid.showing && mid.loading, `12 s into a 17 s download the page is still waiting for it (state ${mid.st}, no fallback), though no piece has taken longer than the 6 s stall time`);
    ok(/MB/.test(mid.prog), `the loading screen shows the download's progress ("${mid.prog}")`);
    // the download is what the short stall time was for; building the scene on a slow computer gets the site's own 30 s
    await p.evaluate(() => { __fb3d.stallMs = 30000; });
    await p.waitForFunction(() => __fb3d.state === 'ready', null, { timeout: 240000 }).catch(() => {});
    const end = await p.evaluate(() => ({ st: __fb3d.state, showing: __fb3d.showing }));
    ok(end.st === 'ready' && !end.showing, 'once it has arrived, the 3D view starts and no fallback was shown');
    await o.b.close(); srv.close();
  }

  // ---------------------------------------------------------------- 6. Retry 3D, with progress and typed values kept
  if (ONLY.has('retry')) {
    console.log('Retry 3D');
    const o = await L.open({ w: 1280, h: 800, url: '' }), p = o.p;
    await p.addInitScript(() => { if (!sessionStorage.getItem('nogl-init')) { sessionStorage.setItem('nogl-init', '1'); sessionStorage.setItem('nogl', '1'); } });
    await p.addInitScript(NOGL(true));
    await p.goto('http://site.test/basics/');
    await p.waitForSelector('#fb3d:not([hidden])', { timeout: 30000 });
    await p.waitForSelector('#bstart [data-mode=test]', { state: 'visible', timeout: 60000 });
    await p.click('#bstart [data-mode=test]');
    for (let k = 0; k < 2; k++) { await p.waitForSelector('#panel .qtext'); const st = await p.evaluate(() => __c172.basics.state); const a = await p.evaluate((id) => __c172.PARTS.find((x) => x.id === id).q.answer, st.card); await p.click(`#panel [data-c="${a}"]`); await p.click('#panel [data-next]'); }
    await p.evaluate(() => sessionStorage.removeItem('nogl'));   // the browser can draw 3D again
    const nav = p.waitForNavigation({ timeout: 30000 });
    await p.click('#fb3d .fb3d-retry'); await nav;
    await p.waitForFunction(() => window.__fb3d && __fb3d.state === 'ready', null, { timeout: 240000 }).catch(() => {});
    const st = await p.evaluate(() => ({ st: __fb3d.state, showing: __fb3d.showing, url: location.pathname }));
    ok(st.st === 'ready' && !st.showing && st.url === '/basics/', 'Retry 3D, once WebGL works, reloads the same page into 3D');
    await p.waitForSelector('#bstart [data-mode=test]', { state: 'visible', timeout: 60000 });
    ok(/Resume at question 3/.test(await p.textContent('#bstart [data-mode=test]')), 'the Test left at question 3 without 3D resumes there in 3D');
    await o.b.close();
    // a typed value survives the reload (Section 5's worksheet, typed while 3D was off)
    const q = await L.open({ w: 1280, h: 800, url: '' }), pp = q.p;
    await pp.addInitScript(() => { if (!sessionStorage.getItem('nogl-init')) { sessionStorage.setItem('nogl-init', '1'); sessionStorage.setItem('nogl', '1'); } });
    await pp.addInitScript(NOGL(true));
    await pp.goto('http://site.test/performance/#workspace');
    await pp.waitForSelector('#fb3d:not([hidden])', { timeout: 30000 });
    const id = await pp.evaluate(() => [...document.querySelectorAll('#panel input[type=number][id]')].find((e) => e.offsetParent)?.id);
    await pp.fill('#' + id, '17');
    await pp.evaluate(() => sessionStorage.removeItem('nogl'));
    const nav2 = pp.waitForNavigation({ timeout: 30000 }); await pp.click('#fb3d .fb3d-retry'); await nav2;
    await pp.waitForSelector('#' + id, { timeout: 120000 }); await pp.waitForTimeout(3000);
    ok(await pp.inputValue('#' + id) === '17', `a value typed without 3D (#${id} = 17) is still there after Retry 3D reloads into 3D`);
    await q.b.close();
  }

  // ---------------------------------------------------------------- 7. a normal 3D launch on every page
  if (ONLY.has('normal')) {
    console.log('A normal 3D launch');
    for (const name of pageList) {
      const P = PAGES[name], o = await L.open({ w: 1280, h: 800, url: P.url }), p = o.p;
      await p.waitForFunction(() => window.__fb3d && __fb3d.state === 'ready', null, { timeout: 300000 }).catch(() => {});
      const s = await p.evaluate(() => ({ st: __fb3d.state, showing: __fb3d.showing, stub: __fb3d.stub, fb: !!document.querySelector('#fb3d:not([hidden])') }));
      ok(s.st === 'ready' && !s.showing && !s.stub && !s.fb, `${name}: 3D starts normally (state ${s.st}), no fallback`);
      errsAll.push(...o.errs.map((e) => `${name}/normal: ${e}`));
      await o.b.close();
    }
  }
  const fail = L.report(res, errsAll);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
