// Shared by the Pilot Judgment and Risk tests: opens the built site through Playwright's request routing (no web
// server needed), with software WebGL, and offers helpers that drive the page the way a student would.
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'test-output'); fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.jpg': 'image/jpeg', '.png': 'image/png', '.css': 'text/css', '.mp3': 'audio/mpeg' };
exports.OUT = OUT;
exports.open = async ({ w = 1280, h = 800, url = 'flight/', reduced = false, touch = false, fonts = null, keep = null, dsf = 1 } = {}) => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, reducedMotion: reduced ? 'reduce' : 'no-preference', hasTouch: touch, isMobile: touch, storageState: keep || undefined });
  const p = await ctx.newPage(), errs = []; p.setDefaultTimeout(+process.env.WAIT || 30000);   // WAIT=ms on a slow machine
  await p.route('http://site.test/**', (r) => { let f = decodeURIComponent(new URL(r.request().url()).pathname); if (f.endsWith('/')) f += 'index.html'; const fp = path.join(ROOT, f); if (!fs.existsSync(fp)) return r.fulfill({ status: 404, body: 'not found' }); r.fulfill({ status: 200, body: fs.readFileSync(fp), contentType: TYPES[path.extname(fp)] || 'application/octet-stream' }); });
  if (fonts) await fonts(p); else await p.route('https://fonts.**', (r) => r.abort());
  p.on('pageerror', (e) => errs.push('PAGE ' + e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await p.addInitScript(() => { try { if (localStorage.getItem('c172-quality') === null) localStorage.setItem('c172-quality', '2'); } catch { /* ignore */ } });
  await p.goto('http://site.test/' + url);
  const shot = async (name, wait = 500) => { await p.waitForTimeout(wait); await p.screenshot({ path: path.join(OUT, name + '.png') }); };
  const ready = () => p.waitForFunction(() => window.__flight && __flight.runner, null, { timeout: 400000 });
  const card = (sel) => p.locator('#fcard ' + sel);
  // choose a control the way a student does who wants the control, not a word in it: underlined words inside a
  // choice open their definition, so press the control near its bottom-right corner, in its padding
  const pick = async (target) => { const l = typeof target === 'string' ? p.locator(target).first() : target; await l.scrollIntoViewIfNeeded(); const r = await l.boundingBox(), drawn = await l.evaluate((e) => e instanceof SVGElement);
    await (drawn ? p.mouse.click(r.x + r.width / 2, r.y + r.height / 2) : p.mouse.click(r.x + r.width - 5, r.y + r.height - 4)); };
  // read the three tabs of a scenario card, then press its "I have read" button
  const readTabs = async () => { for (const t of await p.locator('#fcard [role=tab]').all()) await t.click(); await p.click('#fcard #snext'); };
  // answer a bank question on the card (after pressing the "I have looked" button if there is one)
  const answer = async (wrong = false) => {
    if (await p.locator('#fcard #fseen').isVisible().catch(() => false)) await p.click('#fcard #fseen');
    const ans = await p.evaluate(() => __flight.runner.st.active.q.answer), pick = wrong ? ['A', 'B', 'C'].find((k) => k !== ans) : ans;
    const l = p.locator(`#fcard .qc-a [data-pick="${pick}"]`), r = (await l.scrollIntoViewIfNeeded(), await l.boundingBox()); await p.mouse.click(r.x + r.width - 5, r.y + r.height - 4); // one click answers; a word inside the answer would open its meaning
    await p.waitForSelector('#fresult .qc-res'); return ans;
  };
  // let the flight run (fast) until the next card opens or the flight ends
  const fly = async (rate = 16) => { await p.evaluate((r) => { __flight.F.rate = r; }, rate); await p.waitForFunction(() => __flight.runner.st.paused || __flight.F.mode === 'done', null, { timeout: 1500000, polling: 250 }); await p.evaluate(() => { __flight.F.rate = 1; }); return p.evaluate(() => __flight.runner.st.active && __flight.runner.st.active.id); };
  // open the door, climb aboard (skipping to the end of each move) and wait for the engine start
  const board = async () => {
    await p.evaluate(() => __c172.toggleDoor()); await p.waitForFunction(() => { const c = __c172; if (c.move) c.setT(1); return c.door.state === 'open' && !c.move; }, null, { timeout: 300000, polling: 200 });
    await p.click('#getin2', { timeout: 120000 });
    await p.waitForFunction(() => { const c = __c172; if (c.move && c.move.kind === 'enter' && c.move.t < c.move.T * 0.9) c.setT(0.9); return c.seated(); }, null, { timeout: 300000, polling: 200 });
    await p.waitForFunction(() => __flight.F.mode === 'flying', null, { timeout: 300000, polling: 200 });
  };
  const state = () => p.evaluate(() => { const f = __flight; return { t: f.t, mode: f.F.mode, paused: f.runner.st.paused, active: f.runner.st.active && f.runner.st.active.id, alt: f.F.s.alt, storm: f.world.stormLevel, near: f.world.storms.near, gloom: f.world.gloom, hdg: f.F.s.hdg, leg: f.F.s.leg, sc: { ...f.lesson.scenario.state }, fired: f.runner.cps.filter((c) => c.fired && !c.skipped).map((c) => c.id) }; });
  return { b, ctx, p, errs, shot, ready, card, pick, readTabs, answer, fly, board, state };
};
exports.report = (res, errs) => { const fail = res.filter((r) => r.startsWith('FAIL')).length; console.log(res.join('\n')); if (errs.length) console.log('page errors:\n' + errs.slice(0, 8).join('\n')); console.log(`\n${res.length - fail} passed, ${fail} failed`); return fail; };
