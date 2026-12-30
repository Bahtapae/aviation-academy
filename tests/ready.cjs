// "Ready for the real test?": the practice test, the list of mistakes, the oral exam, the word list and the search,
// used like a student on a computer and on a phone.
//   node tests/ready.cjs                        everything
//   node tests/ready.cjs test phone             one part, one screen (parts: test mistakes oral words search links)
// OUT=dir keeps pictures. V=1 prints every check.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = process.env.OUT; if (OUT) fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.vtt': 'text/vtt' };
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')), BANK = read('assets/practice/bank.json'), Q = Object.fromEntries(BANK.q.map((q) => [q.id, q])), ORAL = read('assets/practice/oral.json'), WORDS = read('assets/practice/words.json');
const res = [], ok = (c, m) => { res.push(!!c); if (!c || process.env.V) console.log((c ? 'ok   ' : 'FAIL ') + m); };
// the question of the card, with its situation and its small "(Refer to Figure 20.)", as one text
const said = (p) => p.evaluate(() => { const c = document.querySelector('.qc'), t = (s) => c.querySelector(s)?.innerText.trim() || ''; return [t('.qc-ref'), t('.qc-sit > p'), t('.qc-q')].filter(Boolean).join(' ').replace(/\s+/g, ' '); });
const get = (p, k) => p.evaluate((k) => JSON.parse(localStorage.getItem(`aviation-academy-${k}-v1`) || 'null'), k);

async function student(b, phone, name) {
  const ctx = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1360, height: 860 } }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/ERR_FAILED/.test(m.text()) && errs.push(m.text()));
  await ctx.route('**/*', (r) => {
    const u = new URL(r.request().url()); if (u.host !== 'site.test') return r.abort();
    let f = decodeURIComponent(u.pathname); if (f.endsWith('/')) f += 'index.html'; const fp = path.join(ROOT, f);
    if (!fs.existsSync(fp)) { errs.push(`404 ${u.pathname}`); return r.fulfill({ status: 404, body: '' }); }
    return r.fulfill({ body: fs.readFileSync(fp), contentType: TYPES[path.extname(fp)] || 'application/octet-stream' });
  });
  const T = `${name} ${phone ? 'phone' : 'computer'}:`;
  return { p, ctx, T, go: (u) => p.goto(`http://site.test/${u}`), fits: async (n) => { const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 0) ok(false, `${T} ${n} is ${o} px too wide`); },
    pic: (n) => OUT && p.screenshot({ path: `${OUT}/${name}-${phone ? 'phone' : 'desk'}-${n}.jpg`, type: 'jpeg', quality: 75 }), end: async () => { ok(!errs.length, `${T} no errors ${[...new Set(errs)].slice(0, 3).join(' | ')}`); await ctx.close(); } };
}

const PARTS = {
  // five tests one after the other: 60 questions each, none of them twice; one failed, one empty, one with a break
  async test(b, phone) {
    const s = await student(b, phone, 'test'), { p, T } = s, seen = new Set(), plan = phone ? [30] : [60, 42, 41, 0, 51]; await s.go('practice-test/'); await p.waitForSelector('.pt-start');
    ok(/60/.test(await p.innerText('.pt-facts')) && /next 5 tests/.test(await p.innerText('.pt-go')), `${T} the start page says 60 questions and five fresh tests`);
    for (const [n, want] of plan.entries()) {
      await p.click('[data-go=new]'); await p.waitForSelector('.pt-q'); const ids = (await get(p, 'practice')).run.ids;
      ok(ids.length === 60 && new Set(ids).size === 60 && new Set(ids.map((i) => Q[i].s)).size === 60, `${T} test ${n + 1} has 60 questions, one of each kind`);
      const again = ids.filter((i) => seen.has(i)); ok(!again.length, `${T} test ${n + 1} repeats no question (${again.length})`); ids.forEach((i) => seen.add(i));
      let bad = 0; for (let k = 0; k < 60; k++) {
        const q = Q[ids[k]]; if (want) {
          /* a sentence without its end gets three dots */ const text = q.q.trim().replace(/\s+/g, ' ') + (/[?.!:]$/.test(q.q.trim()) ? '' : '…'); if (await said(p) !== text) { bad++; console.log('other words', q.id, await said(p)); } if (await p.locator('.pt-ask .qc-a button').count() !== 3) bad++; if (q.d && !(await p.evaluate((d) => { const t = document.querySelector('.pt-ask').innerText.replace(/\s+/g, ' '); return d.every((x) => x.split(': ').every((y) => t.includes(y))); }, q.d))) { bad++; console.log('data missing', q.id); }
          if (q.fig) { const w = await p.waitForFunction(() => { const i = [...document.querySelectorAll('.pt-figs img')]; return i.length && i.every((x) => x.complete && x.naturalWidth > 60); }, null, { timeout: 8000 }).catch(() => null); if (!w) { bad++; console.log('no figure', q.id); } if (n === 0) await s.fits(`question ${q.id}`); }
          const pick = `.pt-ask [data-a="${k < want ? q.a : (q.a + 1) % 3}"]`; await p.click(pick); if (await p.getAttribute(pick, 'aria-pressed') !== 'true' || await p.locator('.qc-res, .qc-a .right, .qc-a .wrong').count()) bad++;
        }
        if (n === 1 && k === 20) { await p.click('.pt-mark'); await p.reload(); ok(/21 of 60 answered/.test(await p.innerText('.pt-resume')), `${T} after closing the page the test goes on`); await p.click('[data-go=resume]'); await p.waitForSelector('.pt-q'); }
        if (n === 0 && k === 3) await s.pic('question'); if (k < 59 && want) await p.click('[data-go=next]'); if (!want) break;
      }
      ok(!bad, `${T} test ${n + 1}: every question with three answers and its figure (${bad} wrong)`);
      if (phone) await p.click('[data-go=over]'); await p.click('[data-go=hand]:visible'); await p.waitForSelector('.pt-over'); if (n === 1) ok(await p.locator('.pt-grid .marked').count() === 1, `${T} the marked question is marked in the list`); if (n === 1) { const look = await p.evaluate(() => ['.done', ':not(.done)'].map((c) => { const b = document.querySelector('.pt-grid button' + c); return b ? getComputedStyle(b).backgroundColor : ''; })); ok(look[0] && look[0] !== look[1], `${T} an answered question looks different from an empty one in the list`); } await s.fits('list of questions'); await p.click('[data-go=finish]'); await p.waitForSelector('.pt-score');
      const t = await p.innerText('.pt-score'); ok(t.includes(`${want} of 60 right`) && t.includes(`${Math.floor(want / .6)}%`) && /Passed/.test(t) === (want >= 42) && /Not passed/.test(t) === (want < 42), `${T} ${want} right: ${want >= 42 ? 'passed' : 'not passed'}`);
      ok(await p.locator('.pt-res > .pt-miss > .pt-item').count() === 60 - want && await p.locator('.pt-res > .pt-miss .qc-learn a[href*="#video-"]').count() === 60 - want, `${T} ${60 - want} mistakes, each with its video`);
      ok((await p.locator('.pt-topics .r').allInnerTexts()).reduce((a, x) => a + +x.split(' of ')[1], 0) === 60, `${T} the topics add up to 60`); await s.fits('result'); if (n === 0 || n === 2) await s.pic(`result${n}`); await p.click('.pt-res [data-go=home]'); await p.waitForSelector('.pt-start');
    }
    ok(seen.size === 60 * plan.length, `${T} ${plan.length} tests, ${seen.size} different questions`); if (!phone) { ok(!/that you have not seen/.test(await p.innerText('.pt-go')) || seen.size < 300, `${T} the page is honest when the questions come again`);
      // the time runs out
      await p.click('[data-go=new]'); await p.waitForSelector('.pt-q'); await p.reload(); await p.evaluate(() => { const k = 'aviation-academy-practice-v1', s = JSON.parse(localStorage[k]); s.run.left = 2; localStorage[k] = JSON.stringify(s); }); await p.reload(); await p.click('[data-go=resume]'); await p.waitForSelector('.pt-score', { timeout: 9000 }); ok(/The time was up/.test(await p.innerText('.pt-score')), `${T} after two hours the test closes by itself`); }
    await s.end();
  },
  // a mistake: due after 2 days, then after 5, then after 14, then known; a wrong answer starts again
  async mistakes(b, phone) {
    const s = await student(b, phone, 'mistakes'), { p, T } = s, DAY = 864e5, t0 = Date.parse('2027-03-01T16:00:00Z'); await p.clock.install({ time: t0 });
    await s.go('mistakes/'); await p.waitForSelector('#mistakes h2, #mistakes .ms-empty, #mistakes .ms-box'); await s.pic('empty');
    const ids = BANK.q.slice(0, 3).map((q) => q.id); await p.evaluate(async (ids) => { const m = await import('/assets/ready/store.js'); for (const id of ids) m.wrong({ sec: 'practice', id }); }, ids);
    const nums = async () => { await p.reload(); await p.waitForSelector('.ms-nums'); return (await p.locator('.ms-nums dd').allInnerTexts()).map(Number).join(' '); };
    ok(await nums() === '0 3 0', `${T} three new mistakes are for later`); await p.clock.setSystemTime(t0 + 2 * DAY); ok(await nums() === '3 0 0', `${T} after two days they are due`); await s.pic('due'); await s.fits('list');
    const round = async (good) => { await p.click('[data-go=due]'); for (let i = 0; i < 9; i++) { const q = BANK.q.find((x) => ids.includes(x.id) && x.q); void q; const pick = await p.evaluate(async ({ Q, good }) => { const q = document.querySelector('#mistakes .qc-q').innerText.trim().replace(/\s+/g, ' '), x = Q.find((y) => y.q.replace(/\s+/g, ' ').endsWith(q)), btn = [...document.querySelectorAll('#mistakes .qc-a button')].find((e) => (e.innerText.replace(/\s+/g, ' ').includes(x.c[x.a].replace(/\s+/g, ' '))) === good); btn.click(); return { id: x.id, told: document.querySelector('#mistakes .qc-v b')?.textContent, right: document.querySelectorAll('#mistakes .qc-a .right').length, wrong: document.querySelectorAll('#mistakes .qc-a .wrong').length, learn: document.querySelectorAll('#mistakes .qc-learn a').length }; }, { Q: BANK.q.slice(0, 3), good }); ok(pick.told === (good ? 'Right.' : 'Not quite.') && pick.right === 1 && pick.wrong === (good ? 0 : 1) && (good || pick.learn >= 1), `${T} ${pick.id}: “${pick.told}”, the right answer is green`); await p.click('[data-go=next]'); if (await p.locator('.ms-box').count()) break; } };
    await round(true); ok(await nums() === '0 3 0', `${T} right: they come back later`); await p.clock.setSystemTime(t0 + 7 * DAY); ok(await nums() === '3 0 0', `${T} five days later they are due again`);
    await round(true); await p.clock.setSystemTime(t0 + 20 * DAY); ok(await nums() === '0 3 0', `${T} now it takes 14 days`); await p.clock.setSystemTime(t0 + 21 * DAY); ok(await nums() === '3 0 0', `${T} and they are due a third time`);
    await round(true); ok(await nums() === '0 0 3', `${T} right three times: known`); await p.evaluate(async (id) => { const m = await import('/assets/ready/store.js'); m.wrong({ sec: 'practice', id }); }, ids[0]); ok(await nums() === '0 1 2', `${T} a known question that goes wrong again is back on the list`);
    await p.clock.setSystemTime(t0 + 24 * DAY); await nums(); await round(false); ok(await nums() === '0 1 2', `${T} a wrong answer starts it again`); await s.end();
  },
  async oral(b, phone) {
    const s = await student(b, phone, 'oral'), { p, T } = s; await s.go('oral-exam/'); await p.waitForSelector('.or-kinds'); await s.fits('start'); await p.click('[data-kind=short]'); await p.waitForTimeout(400); await p.click('[data-go=ask]');
    let good = 0; for (let i = 0; i < 9; i++) {
      await p.waitForSelector('[data-go=look]'); const id = (await get(p, 'oral')).run.ids[i], q = ORAL.q.find((x) => x.id === id);
      if (i % 3 === 0) await p.click('[data-go=dunno]'); else { await p.fill('#or-said', q.g); await p.click('[data-go=look]'); } await p.waitForSelector('.or-points');
      const [on, all] = await p.evaluate(() => [document.querySelectorAll('.or-points li.ok').length, document.querySelectorAll('.or-points li').length]); if (i % 3 === 0) ok(on === 0 && all >= 3, `${T} “I don't know” shows ${all} points, none ticked`); else { ok(on === all, `${T} the good answer to ${id} ticks all its points (${on} of ${all})`); good++; }
      await s.fits(`answer ${id}`); if (i === 1) await s.pic('look'); if (i === 4) { await p.reload(); await p.click('[data-go=resume]'); await p.waitForSelector('.or-points'); } await p.click('[data-go=next]');
    }
    await p.waitForSelector('.pt-big'); await s.fits('result'); await s.pic('result'); const m = await get(p, 'mistakes'); ok(Object.keys(m.items).filter((k) => k.startsWith('oral:')).length === 3, `${T} the three questions without an answer are on the list of mistakes`); ok(good === 6, `${T} the exam has nine questions`); await s.end();
  },
  async words(b, phone) {
    const s = await student(b, phone, 'words'), { p, T } = s; await s.go('words/'); const rows = p.locator('.wl-list > div'); ok(await rows.count() === WORDS.length, `${T} ${WORDS.length} words`); await s.fits('list');
    const see = async (q, sec = '') => { await p.fill('#wl-q', q); await p.selectOption('#wl-s', sec); await p.waitForTimeout(80); return p.locator('.wl-list > div:visible dt').allInnerTexts(); };
    ok((await see('metar')).join() === 'METAR', `${T} METAR is found alone`); ok((await see('right of way')).some((x) => /^Right-of-way/.test(x)), `${T} a word is found without its hyphens`); ok(!(await see('zzzz')).length && await p.locator('.wl-none').isVisible(), `${T} no such word: the page says so`);
    const w = await see('', 'weather'); ok(w.length === WORDS.filter((x) => x.s === 'weather').length && w.length > 10, `${T} only the words of Section 6 (${w.length})`);
    await p.goto('about:blank'); await s.go('words/#w-load-factor'); await p.waitForTimeout(300); ok(await p.evaluate(() => { const r = document.getElementById('w-load-factor').getBoundingClientRect(); return r.top > 80 && r.bottom < innerHeight && document.getElementById('w-load-factor').classList.contains('wl-on'); }), `${T} a link to one word shows it`); await s.pic('one'); await s.end();
  },
  async search(b, phone) {
    const s = await student(b, phone, 'search'), { p, T } = s; await s.go(''); await p.click('.top-search'); await p.waitForURL('**/search/'); await p.waitForSelector('#search input'); await s.fits('empty');
    // what a student types, and what has to be among the first answers
    for (const [q, want] of [['density altitude', 'Density altitude'], ['who has the right of way', 'Who goes first?'], ['How much fuel at night?', 'at night'], ['class c', 'Class C'], ['light gun', 'Tower talks with light'], ['carb ice', 'carburetor'], ['stall', 'stall'], ['can I drink alcohol before flying', 'alcohol'], ['CG', 'center of gravity'], ['flight review', 'flight review'], ['altimiter', 'Altimeter'], ['carburator ice', 'Carburetor ice'], ['piolt', 'pilot']]) {
      await p.fill('#search input', q); await p.waitForTimeout(450); const t = await p.evaluate(() => [...document.querySelectorAll('#search .se-word, #search .se-g li')].slice(0, 4).map((x) => x.innerText).join(' ')); ok(t.toLowerCase().includes(want.toLowerCase()), `${T} “${q}” finds ${want}`); await s.fits(q); }
    await p.fill('#search input', 'density altitude'); await p.waitForTimeout(450); await s.pic('answers'); ok(/\?q=density%20altitude/.test(p.url()), `${T} the question is in the address`);
    const v = p.locator('#search li.v a[href*="@"]').first(), h = await v.getAttribute('href'); await v.click(); await p.waitForSelector('.bv-player'); ok(p.url().endsWith(h) && await p.locator('.bv-from').isVisible(), `${T} a video opens at the place (${h})`);
    await p.goBack(); await p.waitForSelector('#search .se-g'); ok(await p.inputValue('#search input') === 'density altitude', `${T} Back brings the answers again`); await p.fill('#search input', 'qqqzz'); await p.waitForTimeout(450); ok(/Nothing found/.test(await p.innerText('#search')), `${T} nothing found: the page says so`); await s.end();
  },
  // every lesson and video that a question, an oral question or a word leads to is really there (no browser)
  async links() {
    const vids = new Map(), T = 'links:'; for (const d of fs.readdirSync(path.join(ROOT, 'content'))) { const f = path.join(ROOT, 'content', d, 'videos/index.json'); if (fs.existsSync(f)) for (const m of JSON.parse(fs.readFileSync(f, 'utf8')).modules) for (const v of m.videos) if (v.status === 'ready') vids.set(v.id, d === 'flight-planning' ? 'planning' : d); }
    const bad = new Set(), page = (u) => { const f = u.split(/[?#]/)[0]; if (!fs.existsSync(path.join(ROOT, f, 'index.html'))) bad.add(u); }, video = (id, s) => { if (!vids.has(id) || (s && vids.get(id) !== s)) bad.add(`video ${id} ${s || ''}`); };
    for (const x of [BANK, ORAL]) for (const [id, v] of Object.entries(x.v || {})) { video(id, v.s); if (v.go) page(v.go); } for (const q of BANK.q) if (!BANK.v[q.v]) bad.add(q.id); for (const w of WORDS) if (w.v) video(w.v[0], w.v[1]);
    ok(!bad.size, `${T} ${BANK.q.length} questions, ${ORAL.q.length} oral questions and ${WORDS.length} words lead to lessons and videos that exist ${[...bad].slice(0, 5).join(', ')}`);
    ok(BANK.q.length >= 300 && new Set(BANK.q.map((q) => q.s)).size === 60 && Object.values(BANK.q.reduce((a, q) => ((a[q.s] = (a[q.s] || 0) + 1), a), {})).every((n) => n >= 5), `${T} at least five questions of each of the 60 kinds`);
  },
};
(async () => {
  const a = process.argv.slice(2), parts = a.filter((x) => PARTS[x]), scr = a.filter((x) => x === 'phone' || x === 'computer'), b = await chromium.launch();
  await Promise.all((parts.length ? parts : Object.keys(PARTS)).map(async (n) => { for (const phone of n === 'links' ? [false] : [false, true]) if (!scr.length || scr.includes(phone ? 'phone' : 'computer')) await PARTS[n](b, phone).catch((e) => ok(false, `${n} ${phone ? 'phone' : 'computer'} stopped: ${e.message.split('\n').slice(0, 3).join(' ')}`)); }));
  await b.close(); const bad = res.filter((x) => !x).length; console.log(`${res.length - bad}/${res.length} passed`); process.exit(bad ? 1 : 0);
})();
