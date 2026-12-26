// The one list of mistakes: every question of every section's test can be written on the list, and a wrong answer in the
// test really gets there. Needs `python3 -m http.server 8765` at the root of the repo.
//   node tests/mistakes.cjs [section ...]      DUMP=file writes all items, to read them (a file that is there is completed); FAST=1 only
//   that; BASE=http://localhost:8766/ another server; WAIT=ms how long a page may take on a slow machine
const { chromium } = require('playwright'), fs = require('fs');
const PAGES = { becoming: 'becoming/#test', basics: 'basics/#test', flight: 'aero/#test', systems: 'systems/#test', performance: 'performance/#test', weather: 'weather/#test', airports: 'airports/#test', airspace: 'airspace/#test', navigation: 'navigation/#test', judgment: 'cockpit/#test', planning: 'planning/', maneuvers: 'maneuvers/#test' };
const only = process.argv.slice(2), base = process.env.BASE || 'http://localhost:8765/', all = {}; let bad = 0;
const say = (ok, t) => { if (!ok) bad++; console.log(ok ? 'ok ' : 'NO ', t); };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [sec, url] of Object.entries(PAGES)) {
    if (only.length && !only.includes(sec)) continue;
    const p = await b.newPage({ viewport: { width: 1200, height: 800 } }), errs = []; p.setDefaultTimeout(+process.env.WAIT || 30000); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(base + url, { timeout: Math.max(90000, +process.env.WAIT || 0) }); await p.waitForFunction((s) => window.__mistakes?.[s], sec, { timeout: Math.max(90000, +process.env.WAIT || 0) });
    const items = await p.evaluate((s) => { const m = window.__mistakes[s]; return m.bank.map((q) => { try { return { id: q.id, ...m.item(q) }; } catch (e) { return { id: q.id, error: String(e) }; } }); }, sec); all[sec] = items; if (process.env.DUMP) fs.writeFileSync(process.env.DUMP, JSON.stringify({ ...(fs.existsSync(process.env.DUMP) ? JSON.parse(fs.readFileSync(process.env.DUMP)) : {}), [sec]: items }));
    const wrongs = items.filter((x) => x.error || !x.q || !x.go || !x.src?.[0] || /undefined|\[object|NaN/.test(JSON.stringify(x)) || (x.c ? !(x.a >= 0 && x.a < x.c.length) || x.c.some((c) => !c) : !x.show));
    say(!wrongs.length, `${sec}: ${items.length} questions can go on the list${wrongs.length ? ': ' + wrongs.slice(0, 5).map((x) => x.id + ' ' + (x.error || '')).join(', ') : ''}`);
    if (!process.env.FAST && sec !== 'planning') {
      // answer like a student who always takes the first answer that is not right, until one mistake is on the list
      const has = () => p.evaluate((s) => Object.values(JSON.parse(localStorage['aviation-academy-mistakes-v1'] || '{"items":{}}').items).find((x) => x.sec === s) || null, sec);
      const click = (list, not = '') => p.evaluate(([l, n]) => { const b = [...document.querySelectorAll(l)].find((x) => !x.disabled && x.offsetParent && !(n && new RegExp(n, 'i').test(x.textContent))); b?.click(); return !!b; }, [list, not]);
      let got = null, n = 0; const end = Date.now() + Math.max(45000, +process.env.WAIT || 0);
      while (!(got = await has()) && Date.now() < end) {
        n++; await click('[data-act=start],[data-act=tfull],a[data-go=new],#go-test,#start-test,[data-act=begin],[data-a=start]');
        await p.waitForTimeout(700);
        if (sec === 'systems' && !(await p.$('.qc-a button'))) { await p.reload(); continue; }   // a question of another kind came first
        if (!await click('.qc-a button:nth-child(2)')) await click('[data-tpick]:nth-child(2), [data-tchoice]:nth-child(2), .choices:not(#start .choices) button[data-c]:nth-child(2), .choices button[data-opt]:nth-child(2), .choice, .cands button, .rep .tk, .cell, .tok', '^(Study|Test)');
        await p.evaluate(() => { const i = document.querySelector('#tans'); if (i && !i.disabled) { i.value = '1'; i.dispatchEvent(new Event('input', { bubbles: true })); } });
        await p.waitForTimeout(150);
        await click('[data-act=check],#check,#next[data-do=submit],[data-act=submit],[data-act=checkmulti]'); await p.waitForTimeout(300);
        if ((got = await has())) break;
        await click('[data-act=next],[data-act=nextq],[data-act=tnext],[data-next],#next:not([data-do=submit]):not([disabled]),#acts .primary');
      }
      say(!!got?.q && got.due > Date.now() + 864e5 * 0.95, `${sec}: a wrong answer in the test is on the list (after ${n} tries)`);
      if (!got && process.env.SHOT) await p.screenshot({ path: process.env.SHOT + sec + '.png' });
    }
    if (sec === 'planning') {
      await p.evaluate(() => { location.hash = '#/cap/1'; }); await p.waitForSelector('#cap-hand', { timeout: 30000 }); await p.click('#cap-hand'); await p.click('#cap-hand-yes'); await p.waitForTimeout(800);
      const n = await p.evaluate(() => Object.values(JSON.parse(localStorage['aviation-academy-mistakes-v1'] || '{"items":{}}').items).filter((x) => x.sec === 'planning' && x.d).length);
      say(n > 0, `planning: an empty capstone puts its ${n} tasks on the list`); say(await p.isVisible('a[href="../mistakes/"]'), 'planning: the result links to the list');
    }
    if (errs.length) say(false, `${sec}: ${errs[0]}`);
    await p.close();
  }
  await b.close(); console.log(bad ? `${bad} wrong` : 'all ok'); process.exit(bad ? 1 : 0);
})();
