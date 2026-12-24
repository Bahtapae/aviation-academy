// Section 10 (Pilot judgment and risk) videos on the course page (#/course/judgment, assets/basics-videos.js, AAJudgmentVideos).
// The video files are on Bunny Stream: index.json gives each ready video a `url`; this test serves the local render under
// that address (matched by the video's dir), so the page, captions, chapters and watched state are tested without the CDN.
//   BASE=http://127.0.0.1:8765/ node tests/judgment-videos.cjs          (a static server at the repo root)
//   WEBM=/path/to/120s.webm  for a browser with no H.264: a VP9 copy is served under the mp4 name so playing, captions,
//                           speed, chapters and the watched state can still be tested (with H.264 the real files play)
//   OUT=dir                 screenshots (desktop and phone); CHROME=path to the browser (default /opt/pw-browsers/chromium)
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = process.env.BASE || 'http://127.0.0.1:8765/';
const OUT = process.env.OUT || '/tmp/judgment-videos';
fs.mkdirSync(OUT, { recursive: true });
const ix = JSON.parse(fs.readFileSync(__dirname + '/../content/judgment/videos/index.json', 'utf8'));
const all = ix.modules.flatMap((m) => m.videos), readyN = all.filter((v) => v.status === 'ready').length;
const local = Object.fromEntries(all.filter((v) => v.url).map((v) => [v.url, require('path').join(__dirname, '..', 'content/judgment/videos', v.dir, v.mp4)]));
const res = []; const ok = (n, c, x = '') => { res.push([c ? 'PASS' : 'FAIL', n, x]); };
(async () => {
  const br = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const mode of ['desk', 'phone']) {
    const ctx = await br.newContext(mode === 'desk' ? { viewport: { width: 1440, height: 900 } } : { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
    // the video files are served with HTTP Range support (as GitHub Pages does), so seeking works: the WEBM stand-in
    // when given, otherwise the real MP4 (python's http.server has no ranges)
    await ctx.route('**/*.mp4', (r) => {
      const f = process.env.WEBM || local[r.request().url()];
      if (!f) return r.fulfill({ status: 404, body: 'not a known video' });
      const buf = fs.readFileSync(f), ty = process.env.WEBM ? 'video/webm' : 'video/mp4', m = /bytes=(\d*)-(\d*)/.exec(r.request().headers().range || '');
      if (!m) return r.fulfill({ status: 200, headers: { 'Content-Type': ty, 'Accept-Ranges': 'bytes' }, body: buf });
      const a = m[1] ? +m[1] : buf.length - +m[2], b = m[1] && m[2] ? Math.min(+m[2], buf.length - 1) : buf.length - 1;
      r.fulfill({ status: 206, headers: { 'Content-Type': ty, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${a}-${b}/${buf.length}` }, body: buf.subarray(a, b + 1) });
    });
    const p = await ctx.newPage(); const errs = [], mp4 = [];
    p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    p.on('request', (r) => { if (/\.mp4$/.test(r.url())) mp4.push(r.url()); });
    try {
      await p.goto(BASE + '#/course/judgment'); await p.waitForSelector('#jd-videos .bv-card', { timeout: 20000 });
      const mods = await p.$$eval('#jd-videos .bv-mod', (a) => a.map((m) => m.querySelectorAll('.bv-card').length));
      ok(mode + ' every listed module has five cards', mods.length === ix.modules.length && mods.every((n) => n === 5), mods.join());
      const cnt = await p.$eval('#jd-videos .bv-count', (e) => e.textContent);
      ok(mode + ' count is out of the planned 85', ix.total === 85 && (readyN === 85 ? /^85 videos/.test(cnt) : cnt.startsWith(`${readyN} of 85 videos ready`)), cnt);
      if (ix.coming.length) { const cm = await p.$eval('#jd-videos .bv-coming', (e) => e.textContent).catch(() => ''); ok(mode + ' the modules still to come are named', ix.coming.every((m) => cm.includes(`Module ${m.n}, ${m.name}`)), cm); }
      const rc = await p.$$eval('#jd-videos .bv-card.ready', (a) => a.length);
      ok(mode + ' ready cards match index.json', rc === readyN, `${rc} of ${readyN}`);
      const lens = await p.$$eval('#jd-videos .bv-card.ready .bv-len', (a) => a.map((e) => e.textContent.trim()));
      ok(mode + ' card lengths are real times, 1:55 to 2:05', lens.every((l) => /^(1:5[5-9]|2:0[0-5])$/.test(l)), lens.join(' '));
      const order = await p.evaluate(() => { const v = document.querySelector('#jd-videos'); return [v.previousElementSibling?.className, v.nextElementSibling?.className]; });
      ok(mode + ' videos sit between the judgment card and the sources', /cockpit-card/.test(order[0]) && /ck-sources/.test(order[1]), order.join(' | '));
      ok(mode + ' no video file requested before play', mp4.length === 0, mp4.join());
      const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      ok(mode + ' no sideways scroll', wide <= 1, String(wide));
      await p.$eval('#jd-videos', (e) => e.scrollIntoView());
      await p.screenshot({ path: `${OUT}/${mode}-list.png` });
      // a script placeholder
      if (readyN < all.length) {
        await p.click('#jd-videos .bv-card.soon');
        const ph = await p.evaluate(() => { const pl = document.querySelector('#jd-videos .bv-player'); return { open: !pl.hidden, shots: pl.querySelectorAll('.bv-shot').length, focus: document.activeElement?.tagName, try: pl.querySelector('.bv-try')?.getAttribute('href') }; });
        ok(mode + ' a scripted video shows its script', ph.open && ph.shots >= 3 && ph.focus === 'H4' && /^flight\/\?start=(study|fly)$/.test(ph.try), JSON.stringify(ph));
      }
      if (readyN) {
        await p.click('#jd-videos .bv-card.ready');
        await p.waitForSelector('#jd-videos .bv-player video', { timeout: 5000 });
        const info = await p.evaluate(() => {
          const pl = document.querySelector('#jd-videos .bv-player'), v = pl.querySelector('video'), t = v.querySelector('track');
          return { under: pl.previousElementSibling?.className, preload: v.preload, poster: v.getAttribute('poster'), track: !!t && t.default, kind: t?.kind, src: v.querySelector('source')?.getAttribute('src'),
            speeds: [...pl.querySelectorAll('[data-s]')].map((b) => b.dataset.s), chapters: pl.querySelectorAll('.bv-ch button').length, marks: pl.querySelectorAll('.bv-marks i').length,
            tr: pl.querySelector('details')?.open, trlen: pl.querySelector('details')?.textContent.length, try: pl.querySelector('.bv-try')?.getAttribute('href'), focus: document.activeElement?.tagName };
        });
        ok(mode + ' player: poster, captions track on, 3 speeds, chapters, transcript, the 3D link', info.preload === 'none' && /poster\.jpg$/.test(info.poster) && info.track && info.kind === 'captions' && info.speeds.join() === '1,1.25,1.5' && info.chapters >= 3 && info.marks === info.chapters && info.tr && info.trlen > 600 && info.try === ix.modules[0].try && info.focus === 'H4' && /bv-mod/.test(info.under), JSON.stringify(info));
        const files = await p.evaluate(async () => { const pl = document.querySelector('#jd-videos .bv-player'); const urls = [pl.querySelector('video').getAttribute('poster'), pl.querySelector('track').getAttribute('src')]; return Promise.all(urls.map((u) => fetch(u).then((r) => r.status + ' ' + u))); });
        ok(mode + ' the video plays from its hosted address (Bunny), not from the repo', /^https:\/\/vz-[a-z0-9-]+\.b-cdn\.net\/[0-9a-f-]+\/play_1080p\.mp4$/.test(info.src) || (process.env.FAKEHOST && info.src.startsWith(process.env.FAKEHOST)), info.src);
        ok(mode + ' poster and captions files are there', files.every((f) => f.startsWith('200')), files.join(', '));
        await p.screenshot({ path: `${OUT}/${mode}-player.png` });
        const h264 = await p.evaluate(() => document.querySelector('#jd-videos video').canPlayType('video/mp4; codecs="avc1.640028"'));
        if (process.env.WEBM || h264) {
          await p.evaluate(() => { const v = document.querySelector('#jd-videos video'); v.muted = true; return v.play(); });
          await p.waitForTimeout(1500);
          const st = await p.evaluate(() => { const v = document.querySelector('#jd-videos video'); return { t: v.currentTime, mode: v.textTracks[0]?.mode, cues: v.textTracks[0]?.cues?.length }; });
          ok(mode + ' plays, captions showing by default', st.t > 0.3 && st.mode === 'showing' && st.cues > 10, JSON.stringify(st));
          await p.click('#jd-videos .bv-cc');
          ok(mode + ' captions can be turned off', await p.evaluate(() => document.querySelector('#jd-videos video').textTracks[0].mode === 'hidden'));
          await p.click('#jd-videos .bv-cc');
          await p.click('#jd-videos [data-s="1.25"]');
          ok(mode + ' speed 1.25', (await p.evaluate(() => document.querySelector('#jd-videos video').playbackRate)) === 1.25);
          const at3 = await p.$eval('#jd-videos .bv-ch li:nth-child(3) button', (b) => +b.dataset.t);
          await p.click('#jd-videos .bv-ch li:nth-child(3) button'); await p.waitForTimeout(500);
          const ct = await p.evaluate(() => document.querySelector('#jd-videos video').currentTime);
          ok(mode + ' chapter 3 seeks', ct >= at3 - 0.1 && ct < at3 + 3, `${ct} vs ${at3}`);
          await p.screenshot({ path: `${OUT}/${mode}-playing.png` });
          await p.evaluate(() => { const v = document.querySelector('#jd-videos video'); v.currentTime = v.duration - 3; });
          await p.waitForTimeout(4500);
          ok(mode + ' watched after the end', await p.evaluate(() => !!document.querySelector('#jd-videos .bv-card.ready.watched') && /watched/.test(document.querySelector('#jd-videos .bv-count').textContent)));
          await p.reload(); await p.waitForSelector('#jd-videos .bv-card', { timeout: 20000 });
          const kept = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('aviation-academy-judgment-videos-v1') || '{}'); return { card: !!document.querySelector('#jd-videos .bv-card.ready.watched'), w: Object.keys(s.watched || {}).length, speed: s.prefs?.speed }; });
          ok(mode + ' watched and speed survive a reload', kept.card && kept.w >= 1 && kept.speed === 1.25, JSON.stringify(kept));
        }
      }
      // the rest of the course still works: the page's own links to Section 10
      ok(mode + ' Study, Guided Flight and cockpit links still there', (await p.$eval('#start-study', (a) => a.getAttribute('href'))) === 'flight/?start=study' && (await p.$eval('#start-flight', (a) => a.getAttribute('href'))) === 'flight/?start=fly' && (await p.$eval('#enter-cockpit', (a) => a.getAttribute('href'))) === 'cockpit/');
      ok(mode + ' no page errors', errs.length === 0, errs.join(' | ').slice(0, 300));
    } catch (e) { ok(mode + ' run', false, String(e).slice(0, 300)); await p.screenshot({ path: `${OUT}/${mode}-fail.png` }).catch(() => {}); }
    await ctx.close();
  }
  await br.close();
  for (const r of res) console.log(r.join('  '));
  const f = res.filter((r) => r[0] === 'FAIL').length; console.log(`${res.length - f}/${res.length} passed`); process.exit(f ? 1 : 0);
})();
