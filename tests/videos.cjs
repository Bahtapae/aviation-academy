// The videos of the section pages (assets/basics-videos.js), used like a student: start, next, stop and come back, watched.
//   node tests/videos.cjs                    all sections, computer and phone
//   node tests/videos.cjs airports basics    only these
// The files of most sections are on Bunny Stream. The test answers every video address with one short local video, so it
// tests the page and the player, not the video host. OUT=dir keeps pictures.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = process.env.OUT; if (OUT) fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.vtt': 'text/vtt', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const DIRS = { becoming: 'becoming', basics: 'basics', flight: 'flight', systems: 'systems', performance: 'performance', weather: 'weather', airports: 'airports', airspace: 'airspace', navigation: 'navigation', judgment: 'judgment', planning: 'flight-planning', maneuvers: 'maneuvers' };
const FILM = fs.readFileSync(path.join(ROOT, 'assets/home/first-video.mp4')), LEN = 119;
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(DIRS), res = [];
const ok = (c, m) => { res.push(!!c); if (!c || process.env.V) console.log((c ? 'ok   ' : 'FAIL ') + m); };
async function one(b, id, phone) {
  const ix = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', DIRS[id], 'videos/index.json'), 'utf8')), ready = ix.modules.flatMap((m) => m.videos).filter((v) => v.status === 'ready'), T = `${id} ${phone ? 'phone' : 'computer'}:`;
  const ctx = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 } }), p = await ctx.newPage(), errs = [], films = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await ctx.route('**/*', (r) => {
    const u = new URL(r.request().url());
    if (u.pathname.endsWith('.mp4')) {
      films.push(u.href); const m = /bytes=(\d*)-(\d*)/.exec(r.request().headers().range || ''), a = m && m[1] ? +m[1] : 0, z = m && m[2] ? Math.min(+m[2], FILM.length - 1) : FILM.length - 1;
      return r.fulfill({ status: m ? 206 : 200, headers: { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', ...(m ? { 'Content-Range': `bytes ${a}-${z}/${FILM.length}` } : {}) }, body: FILM.subarray(a, z + 1) });
    }
    if (u.host !== 'site.test') return r.abort();
    let f = decodeURIComponent(u.pathname); if (f.endsWith('/')) f += 'index.html'; const fp = path.join(ROOT, f);
    return fs.existsSync(fp) ? r.fulfill({ body: fs.readFileSync(fp), contentType: TYPES[path.extname(fp)] || 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' });
  });
  const url = `http://site.test/course/${id}/`, key = `aviation-academy-${id}-${id === 'planning' ? 'v1' : 'videos-v1'}`;
  const go = async () => { await p.goto(url); await p.waitForSelector('.bv-mod'); };
  const vid = (f, a) => p.evaluate(new Function('a', `const v = document.querySelector('.bv-player video'); ${f}`), a), head = () => p.locator('.bv-hd2 h4').innerText();
  await go();
  const mods = ix.modules.filter((m) => m.videos.some((v) => v.status === 'ready'));
  ok(await p.locator('.bv-mod').count() === mods.length && await p.locator('.bv-mod[open]').count() === 1, `${T} ${mods.length} parts, one of them open`);
  ok(await p.locator('.bv-card.ready').count() === ready.length, `${T} ${ready.length} videos`);
  ok(await p.evaluate(() => { const a = document.querySelector('.way'), v = document.querySelector('.bv-mod'), s = document.querySelector('.ck-sources'); return a && v && s && a.compareDocumentPosition(v) & 4 && v.compareDocumentPosition(s) & 4; }), `${T} the three steps, then the videos, then the sources`);
  ok(!films.length, `${T} no video file is loaded before the student starts one`);
  await p.click(`#watch-${id}`); await p.waitForFunction(() => { const v = document.querySelector('.bv-player video'); return v && v.currentTime > 0.2; }, null, { timeout: 15000 });
  ok((await head()) === `1. ${ready[0].title}`, `${T} “Start watching” plays the first video`); await p.waitForTimeout(700);
  const pos = await p.evaluate(() => { const h = document.querySelector('.bv-hd2').getBoundingClientRect(), t = document.querySelector('.topbar').getBoundingClientRect(), v = document.querySelector('.bv-stage').getBoundingClientRect(); return { free: h.top - t.bottom, low: innerHeight - v.bottom, side: document.documentElement.scrollWidth - innerWidth }; });
  ok(pos.free >= -1 && pos.low > -2 && pos.side <= 1, `${T} the title and the whole picture are on the screen ${JSON.stringify(pos)}`);
  const inf = await p.evaluate(() => { const pl = document.querySelector('.bv-player'), t = pl.querySelector('track'); return { cap: pl.querySelector('video').textTracks[0]?.mode, chapters: pl.querySelectorAll('.bv-ch button').length, tr: pl.querySelector('.bv-tx').textContent.length, tryHref: pl.querySelector('.bv-try').getAttribute('href') }; });
  ok(inf.cap === 'showing' && inf.chapters >= 3 && inf.tr > 600, `${T} captions on, ${inf.chapters} chapters, a transcript`);
  const app = inf.tryHref.split(/[?#]/)[0]; ok(fs.existsSync(path.join(ROOT, app, 'index.html')), `${T} “Try it” leads to a page that exists (${inf.tryHref})`);
  await p.click('.bv-ch li:nth-child(2) button'); await p.waitForTimeout(400); ok(Math.abs(await vid('return v.currentTime') - ready[0].chapters[1].at) < 3, `${T} a chapter jumps to its place`);
  await p.click('[data-s="1.25"]'); ok(await vid('return v.playbackRate') === 1.25, `${T} speed`);
  // stop at 0:47 and come back
  await vid('v.currentTime = 47;'); await p.waitForTimeout(700); await vid('v.pause()'); await p.waitForTimeout(100);
  await go(); ok(/Continue watching/.test(await p.locator(`#watch-${id}`).innerText()), `${T} the button says Continue`);
  await p.click(`#watch-${id}`); await p.waitForFunction(() => document.querySelector('.bv-player video')?.readyState >= 2, null, { timeout: 15000 }); await p.waitForTimeout(300);
  const t2 = await vid('return v.currentTime'); ok(t2 > 45 && t2 < 52 && await p.locator('.bv-from').isVisible(), `${T} goes on where the student stopped (${t2.toFixed(0)} s)`); ok(await vid('return v.playbackRate') === 1.25, `${T} the speed is remembered`);
  // to the end: counted, end screen, next video
  await vid('v.currentTime = v.duration - 0.6; v.play();'); await p.waitForSelector('.bv-end:not([hidden])', { timeout: 15000 });
  ok(new RegExp(`^1 of ${ready.length} videos watched`).test((await p.locator('.step3[data-step=watch] .s3-n, .step3[data-step=watch]').first().innerText()).split('\n').find((x) => /watched/.test(x)) || ''), `${T} the video counts in the Watch step`);
  if (OUT) await p.screenshot({ path: `${OUT}/${id}-${phone ? 'phone' : 'desk'}-end.jpg`, type: 'jpeg', quality: 70 });
  await p.click('.bv-end .bv-next'); await p.waitForTimeout(600); ok((await head()) === `2. ${ready[1].title}`, `${T} “Next video” opens the second one`);
  // a link of the search, with the second where the answer is: the video starts there, not where the student stopped
  const c3 = ready[2].chapters[2] || ready[2].chapters.at(-1); await p.goto('about:blank'); await p.goto(`${url}#video-${ready[2].id}@${Math.round(c3.at)}`); await p.waitForSelector('.bv-player');
  ok((await head()) === `3. ${ready[2].title}` && /Starts at .* you searched for/.test(await p.locator('.bv-from').innerText()), `${T} a link with a time opens the video and says where it starts`);
  await vid('return v.play()'); await p.waitForFunction(() => document.querySelector('.bv-player video').readyState >= 2, null, { timeout: 15000 }); await p.waitForTimeout(300); const t3 = await vid('return v.currentTime'); ok(Math.abs(t3 - c3.at) < 3, `${T} it starts at that second (${t3.toFixed(0)} of ${c3.at})`);
  // the last video of a part leads to the next part; the very last one leads to Study
  if (mods[1]) {   // a section whose videos are published part by part starts with one
    await p.evaluate((v) => document.querySelector(`.bv-card[data-v="${v}"]`).click(), mods[0].videos.filter((v) => v.status === 'ready').at(-1).id); await p.waitForTimeout(300);
    await p.locator('.bv-bar .bv-next').click(); await p.waitForTimeout(500); ok(await p.locator('.bv-mod[open]').getAttribute('data-m') === String(mods[1].n), `${T} the next part opens by itself`);
  }
  await p.evaluate((v) => document.querySelector(`.bv-card[data-v="${v}"]`).click(), ready.at(-1).id); await p.waitForTimeout(300); ok(/Go to Study/.test(await p.locator('.bv-bar .bv-next').innerText()), `${T} after the last video: Study`);
  // all watched, on the page and on the front page
  await p.evaluate(({ key, ids, plan }) => { const s = JSON.parse(localStorage.getItem(key) || '{}'); if (plan) { s.videos ||= {}; for (const i of ids) s.videos[i] = { ...(s.videos[i] || {}), watched: true }; } else { s.watched ||= {}; for (const i of ids) s.watched[i] = 1; } localStorage.setItem(key, JSON.stringify(s)); localStorage.setItem('aa-home3d', '0'); }, { key, ids: ready.map((v) => v.id), plan: id === 'planning' });
  await go(); ok(/Watch again/.test(await p.locator(`#watch-${id}`).innerText()), `${T} all watched: Watch again`);
  await p.goto('http://site.test/'); await p.waitForSelector('.sec-card'); ok((await p.locator(`[data-sec=${id}]`).innerText()).includes(`${ready.length} of ${ready.length} videos`), `${T} the front page counts them too`);
  ok(!errs.length, `${T} no page errors ${errs.slice(0, 2).join(' | ')}`); await ctx.close();
}
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const id of ids) for (const phone of [false, true]) await one(b, id, phone).catch((e) => ok(false, `${id} ${phone ? 'phone' : 'computer'} stopped: ${e.message.split('\n')[0]}`));
  await b.close(); const bad = res.filter((x) => !x).length; console.log(`${ids.join(' ')}: ${res.length - bad}/${res.length} passed`); process.exit(bad ? 1 : 0);
})();
