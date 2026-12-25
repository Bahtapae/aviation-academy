// The eleven section pages (course/<id>/) in the clear-day look: each opens with its title and its cover, keeps the
// buttons the other suites and links use, and has no sideways scrolling, on wide, laptop, tablet and phone screens.
// Run: CHROME=/usr/bin/google-chrome node tests/section-pages.cjs   (SIZES=1440x900,390x844 to pick screens)
const { open, OUT } = require('./guided-lib.cjs'); const path = require('path'), fs = require('fs'); const links = new Set();
const res = [], ok = (c, m) => res.push((c ? 'ok   ' : 'FAIL ') + m);
// the button (id and link) each built section must still have, and what its title says
const PAGES = {
  1: { h1: 'Becoming a private pilot', ids: { 's1-go': null, 's1-test': null } },
  2: { h1: 'Airplane basics', ids: { 'start-basics': 'basics/#study', 'test-basics': 'basics/#test' } },
  3: { h1: 'How airplanes fly', ids: { 'start-flight-aero': 'aero/#study', 'test-flight-aero': 'aero/#test' } },
  4: { h1: 'Aircraft systems and manuals', ids: { 'start-systems': 'systems/#study', 'test-systems': 'systems/#test' } },
  5: { h1: 'Weight, balance, and performance', ids: { 'start-performance': 'performance/#study', 'test-performance': 'performance/#test' } },
  6: { h1: 'Weather and weather reports', ids: { 'start-weather': 'weather/#study', 'test-weather': 'weather/#test' } },
  7: { h1: 'Airports and radio communication', ids: { 'start-airports': 'airports/#study', 'test-airports': 'airports/#test', 'flight-airports': 'airports/#flight', 'warm-airports': 'airports/#preview' } },
  8: { h1: 'Airspace and the rules of the air', ids: { 'study-airspace': 'airspace/#study', 'test-airspace': 'airspace/#test', 'explore-airspace': 'airspace/#explore' } }, 9: { h1: 'Charts and navigation', ids: { 'study-navigation': 'navigation/#study', 'test-navigation': 'navigation/#test', 'explore-navigation': 'navigation/#explore' } },
  10: { h1: 'Pilot judgment and risk', ids: { 'start-study': 'flight/?start=study', 'start-flight': 'flight/?start=fly', 'enter-cockpit': 'cockpit/', 'test-judgment': 'cockpit/#test' } },
  11: { h1: 'Planning a complete flight', ids: { 'steps-planning': 'planning/#/1', 'caps-planning': 'planning/#/cap', 'checkride-planning': 'planning/#/checkride' } },
};
const COVER = ['becoming', 'basics', 'flight', 'systems', 'performance', 'weather', 'airports', 'airspace', 'navigation', 'judgment', 'planning'];
(async () => {
  const errsAll = [];
  for (const size of (process.env.SIZES || '1440x900,1280x800,1024x768,820x1180,390x844,360x740').split(',')) {
    const [w, h] = size.split('x').map(Number), phone = w < 600;
    const { b, p, errs } = await open({ w, h, url: 'index.html#/', touch: phone });
    await p.evaluate(() => { localStorage.clear(); localStorage.setItem('aa-home3d', '0'); });
    for (const [n, P] of Object.entries(PAGES)) {
      await p.goto(`http://site.test/course/${COVER[n - 1]}/`); await p.waitForSelector('.sec-top h1');
      await p.waitForFunction(() => { const i = document.querySelector('.sec-top .ck-cover img'); return i && i.complete; }, null, { timeout: 30000 }).catch(() => {});
      const r = await p.evaluate(() => {
        const img = document.querySelector('.sec-top .ck-cover img'), h1 = document.querySelector('.sec-top h1'), ib = img.getBoundingClientRect(), hb = h1.getBoundingClientRect();
        return { h1: h1.textContent, crumbs: document.querySelector('.sec-top .crumbs').textContent, src: img.currentSrc, nat: img.naturalWidth, alt: img.alt, sx: document.documentElement.scrollWidth - innerWidth,
          coverOnScreen: ib.top < innerHeight && ib.bottom > 0 && ib.height > 120, h1OnScreen: hb.top >= 0 && hb.bottom <= innerHeight, oldDrawing: !!document.querySelector('.ck-view'), title: document.title, desc: document.querySelector('meta[name=description]').content, pic: document.querySelector('meta[property="og:image"]').content, steps: [...document.querySelectorAll('.step3 h3')].map((x) => x.textContent.trim()).join(), broken: [...document.querySelectorAll('main a[href], .topbar a[href], .foot a[href]')].map((a) => a.href).filter((x) => x.startsWith('http://site.test/')),
          prev: document.querySelector('.sec-nav-prev')?.textContent || '', next: document.querySelector('.sec-nav-next')?.textContent || '', main: document.querySelector('main').textContent,
          navPics: [...document.querySelectorAll('.sec-nav img')].map((i) => i.getAttribute('src')), page: getComputedStyle(document.body).backgroundColor };
      });
      const tag = `${size} Section ${n}:`;
      ok(r.h1 === P.h1 && new RegExp(`Section ${n} of 11$`).test(r.crumbs.trim()), `${tag} title “${r.h1}”, crumbs “${r.crumbs.trim()}”`);
      ok(r.nat > 0 && r.src.includes(`sec-${COVER[n - 1]}`) && r.alt.length > 20, `${tag} its own cover loads (${r.src.split('/').pop()}) with a description`);
      ok(r.coverOnScreen && r.h1OnScreen && !r.oldDrawing, `${tag} cover and title are on the first screen, the old flat drawing is gone`);
      ok(r.sx <= 0, `${tag} no sideways scrolling (${r.sx})`);
      ok(r.page === 'rgb(255, 255, 255)', `${tag} the page is white (${r.page})`);
      const nn = +n, prevOk = nn === 1 ? r.prev === '' : new RegExp(`Previous: Section ${nn - 1}`).test(r.prev), nextOk = nn === 11 ? r.next === '' : new RegExp(`Next: Section ${nn + 1}`).test(r.next);
      ok(prevOk && nextOk && r.navPics.length === (nn === 1 || nn === 11 ? 1 : 2), `${tag} previous/next name the right sections, each with its cover`);
      ok(r.steps === 'Watch,Study,Test', `${tag} the three steps (${r.steps})`);
      ok(r.title.startsWith(P.h1) && /Section \d+ of 11/.test(r.desc) && r.pic.endsWith(`/assets/share/${COVER[n - 1]}.jpg`) && fs.existsSync(path.join(__dirname, '..', 'assets/share', COVER[n - 1] + '.jpg')), `${tag} its own title, description and share picture (${r.title})`);
      for (const u of r.broken) links.add(u);
      if (P.later) ok(/coming later/.test(r.main), `${tag} says it is coming later`);
      for (const [id, href] of Object.entries(P.ids || {})) {
        const el = p.locator('#' + id);
        ok(await el.count() === 1 && (href === null || (await el.getAttribute('href')) === href), `${tag} #${id}${href ? ' → ' + href : ''}`);
      }
      if (size === '1440x900' || size === '390x844') await p.screenshot({ path: path.join(OUT, `sections-${size}-${n}.png`) });
    }
    // the old links still work: they go on to the new address
    await p.goto('http://site.test/index.html#/course/3'); await p.waitForURL('**/course/flight/'); await p.waitForSelector('.sec-top h1'); ok(true, `${size} an old link (#/course/3) leads to the new page`);
    // Section 1: "Start part 1" takes you to the parts, and changing part scrolls to the parts (not back up to the cover)
    await p.goto('http://site.test/course/becoming/'); await p.waitForSelector('#s1-go');
    await p.click('#s1-go'); await p.waitForTimeout(1200);
    const top = await p.evaluate(() => document.getElementById('s1-parts').getBoundingClientRect().top);
    ok(top > 40 && top < 140, `${size} Section 1: “Start part 1” scrolls the parts to the top (${Math.round(top)} px)`);
    await p.click('#parts [data-part="2"]'); await p.waitForTimeout(1200);
    const r2 = await p.evaluate(() => ({ top: document.getElementById('s1-parts').getBoundingClientRect().top, h: location.hash, h2: document.querySelector('#stage h2')?.textContent, end: scrollY + innerHeight >= document.documentElement.scrollHeight - 2 }));
    ok(r2.h === '#part-3' && r2.top > 40 && (r2.top < 140 || (r2.end && r2.top < h)), `${size} Section 1: part 3 opens (${r2.h}, “${r2.h2}”) with the parts in view (${Math.round(r2.top)} px${r2.end ? ', page scrolled to its end' : ''})`);
    errsAll.push(...errs.map((e) => size + ' ' + e)); await b.close();
  }
  // every link on every section page leads to a file of the site
  const dead = [...links].filter((u) => { const x = new URL(u); let f = decodeURIComponent(x.pathname); if (f.endsWith('/')) f += 'index.html'; return !fs.existsSync(path.join(__dirname, '..', f)); });
  ok(dead.length === 0, `${links.size} links on the section pages, none is dead (${dead.slice(0, 4).join(' ')})`);
  ok(errsAll.length === 0, `no page errors (${errsAll.slice(0, 4).join(' | ') || 'none'})`);
  const fail = res.filter((x) => x.startsWith('FAIL')).length; console.log(res.join('\n')); console.log(`\n${res.length - fail}/${res.length} passed`); process.exit(fail ? 1 : 0);
})();
