// The light and the dark look, on a computer and on a phone, used like a student:
//   switch   the button on the front page; the choice stays on the section page, in a lesson and after a reload; back to light
//   pages    every page of the site in the dark look: it has the button inside the screen, its letters can be read (contrast),
//            and no big white area is left except charts, pages of a handbook and pictures
//   home     the front page: its headline, no buttons for controls, flaps or engine, and the Cessna by day and by night
//   node tests/theme.cjs                 everything        node tests/theme.cjs pages phone      one part, one screen
// OUT=dir keeps pictures. V=1 prints every check. ONLY=airspace/,oral-exam/ reads only these pages.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = process.env.OUT; if (OUT) fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.vtt': 'text/vtt', '.glb': 'model/gltf-binary' };
const res = [], ok = (c, m) => { res.push(!!c); if (!c || process.env.V) console.log((c ? 'ok   ' : 'FAIL ') + m); };
const SECTIONS = ['becoming', 'basics', 'flight', 'systems', 'performance', 'weather', 'airports', 'airspace', 'navigation', 'judgment', 'planning', 'maneuvers'];
const TEXT = ['', ...SECTIONS.map((s) => `course/${s}/`), 'how-it-works/', 'sources/', 'practice-test/', 'oral-exam/', 'mistakes/', 'words/', 'search/', 'for-instructors/', 'about/', 'contact/', 'privacy/', 'terms/', 'story/'];
const LESSONS = ['becoming/', 'becoming/#test', 'basics/', 'aero/', 'systems/', 'performance/', 'weather/', 'airports/', 'airspace/', 'navigation/', 'flight/', 'cockpit/', 'emergencies/', 'maneuvers/', 'walkaround/', 'test-yourself/', ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `planning/#/${n}`), 'planning/#/cap', 'planning/#/kneeboard'];

async function student(b, phone) {
  const ctx = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1360, height: 860 } });
  await ctx.route('**/*', (r) => {
    const u = new URL(r.request().url()); if (u.host !== 'site.test') return r.abort();
    let f = decodeURIComponent(u.pathname); if (f.endsWith('/')) f += 'index.html'; const fp = path.join(ROOT, f);
    if (!fs.existsSync(fp)) return r.fulfill({ status: 404, body: '' });
    return r.fulfill({ body: fs.readFileSync(fp), contentType: TYPES[path.extname(fp)] || 'application/octet-stream' });
  });
  // the 3D draws only now and then: this test reads the page around it
  await ctx.addInitScript(() => { const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => setTimeout(() => raf(f), 90); });
  return ctx;
}

// runs in the page: letters that are hard to read, and big light areas
function audit() {
  const parse = (s) => { const k = s.match(/^color\(srgb ([^)]*)\)/); if (k) { const q = k[1].split(/[\s/]+/).filter(Boolean).map(Number); return [q[0] * 255, q[1] * 255, q[2] * 255, q[3] ?? 1]; } const m = s.match(/^rgba?\(([^)]*)\)/), n = m ? m[1].split(/[\s,/]+/).filter(Boolean).map(Number) : [0, 0, 0, 0]; return [n[0], n[1], n[2], n[3] ?? 1]; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1), ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const name = (e) => e.tagName.toLowerCase() + (e.id ? `#${e.id}` : e.getAttribute('class') ? '.' + e.getAttribute('class').trim().split(/\s+/).slice(0, 2).join('.') : '');
  const seen = (e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }); };
  // the color behind an element, or null when a picture or the 3D view is behind it
  function ground(e) {
    const stack = [];
    for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x), c = parse(s.backgroundColor); if (s.backgroundImage !== 'none' && !/^url\("data/.test(s.backgroundImage)) return null; if (c[3] > 0) stack.push(c); if (c[3] > 0.97) break; if (/fixed|absolute/.test(s.position) && stack.reduce((a, b) => a + b[3], 0) < 0.8) return null; }
    return stack.reverse().reduce((b, c) => over(c, b), [18, 18, 18, 1]);
  }
  const bad = new Set(), white = new Set(), tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (tw.nextNode()) {
    const t = tw.currentNode.textContent.trim(), e = tw.currentNode.parentElement; if (!t || !e || e instanceof SVGElement || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(e.tagName) || !seen(e)) continue;
    const b = ground(e); if (!b) continue; const s = getComputedStyle(e), c = parse(s.color), px = parseFloat(s.fontSize); let op = 1; for (let x = e; x; x = x.parentElement) op *= +getComputedStyle(x).opacity; c[3] *= op;
    const r = ratio(over(c, b), b), need = px >= 24 || (px >= 18.6 && +s.fontWeight >= 700) || e.closest('button:disabled') ? 3 : 4.2;
    if (op > 0.25 && r < need) bad.add(`${name(e.parentElement)} > ${name(e)} ${r.toFixed(2)} “${t.slice(0, 24)}”`);
  }
  for (const e of document.querySelectorAll('body *')) { if (e.matches('button, a.btn') || !seen(e) || getComputedStyle(e).colorScheme === 'light') continue; const r = e.getBoundingClientRect(), c = parse(getComputedStyle(e).backgroundColor); if (r.width * r.height > innerWidth * innerHeight * 0.05 && c[3] > 0.5 && lum(c) > 0.45) white.add(`${name(e)} ${Math.round(r.width)}x${Math.round(r.height)}`); }
  return { bad: [...bad], white: [...white] };
}

const PARTS = {
  async switch(b, phone, T) {
    const ctx = await student(b, phone), p = await ctx.newPage(), look = () => p.evaluate(() => ({ t: document.documentElement.dataset.theme, paper: getComputedStyle(document.body).backgroundColor, btn: [...document.querySelectorAll('.theme-btn')].map((x) => x.getAttribute('aria-pressed')).join() }));
    await p.goto('http://site.test/'); let l = await look(); ok(l.t === 'light' && l.paper === 'rgb(255, 255, 255)' && l.btn === 'false', `${T} a new visitor gets the light look (${JSON.stringify(l)})`);
    await p.click('.topbar .theme-btn'); l = await look(); ok(l.t === 'dark' && l.paper === 'rgb(21, 24, 26)' && l.btn === 'true', `${T} the button turns the front page dark (${JSON.stringify(l)})`);
    for (const u of ['course/weather/', 'practice-test/', 'becoming/', 'planning/#/1', 'airports/']) { await p.goto('http://site.test/' + u, { waitUntil: 'domcontentloaded' }); await p.waitForSelector('.theme-btn', { state: 'attached' }); l = await look(); ok(l.t === 'dark' && /^(true,?)+$/.test(l.btn), `${T} ${u} opens dark (${l.btn})`); }
    const first = await p.evaluate(() => { const s = [...document.head.querySelectorAll('script[src$="theme.js"], link[rel=stylesheet], style')].map((e) => e.tagName); return s[0]; }); ok(first === 'SCRIPT' || first === 'STYLE', `${T} the look is set before the styles load, so nothing flashes white`);
    await p.goto('http://site.test/becoming/'); await p.click('.theme-btn'); l = await look(); ok(l.t === 'light' && l.btn === 'false', `${T} a lesson page turns it off again`);
    await p.goto('http://site.test/'); l = await look(); ok(l.t === 'light', `${T} the front page is light again`);
    await p.evaluate(() => { localStorage.setItem('aa-theme', 'dark'); }); await p.goto('http://site.test/planning/#/kneeboard'); await p.waitForTimeout(500); await p.emulateMedia({ media: 'print' }); ok(await p.evaluate(() => getComputedStyle(document.documentElement).colorScheme) === 'light', `${T} a dark page prints light`);
    await ctx.close();
  },
  async pages(b, phone, T) {
    const ctx = await student(b, phone); await ctx.addInitScript(() => localStorage.setItem('aa-theme', 'dark')); const list = [...TEXT, ...LESSONS].filter((u) => !process.env.ONLY || process.env.ONLY.split(',').includes(u));
    await Promise.all([1, 2, 3].map(async () => {
      while (list.length) {
        const u = list.shift(), p = await ctx.newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message));
        await p.goto('http://site.test/' + u, { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.waitForTimeout(LESSONS.includes(u) ? 3500 : 700);
        const r = await p.evaluate(audit), btn = await p.evaluate(() => [...document.querySelectorAll('.theme-btn')].some((e) => { const q = e.getBoundingClientRect(); return e.checkVisibility() && q.width >= 30 && q.height >= 30 && q.left >= 0 && q.right <= innerWidth && q.top >= 0 && q.bottom <= innerHeight; })), wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        ok(btn, `${T} /${u} has the button on the screen`); ok(!r.bad.length, `${T} /${u} can be read in the dark: ${r.bad.slice(0, 4).join(' | ')}`); ok(!r.white.length, `${T} /${u} has no big white area: ${r.white.slice(0, 3).join(' | ')}`); ok(wide <= 0, `${T} /${u} is ${wide} px too wide`); ok(!errs.length, `${T} /${u} no errors ${errs[0] || ''}`);
        if (OUT) await p.screenshot({ path: `${OUT}/${phone ? 'phone' : 'desk'}-${u.replace(/\W+/g, '_') || 'home'}.jpg`, type: 'jpeg', quality: 75 }); await p.close();
      }
    }));
    await ctx.close();
  },
  async home(b, phone, T) {
    const ctx = await student(b, phone), p = await ctx.newPage(); await p.goto('http://site.test/');
    const r = await p.evaluate(() => { const h = document.querySelector('#hero-h'), q = h.getBoundingClientRect(); return { h: h.textContent, in: q.top > 0 && q.left >= 0 && q.right <= innerWidth, words: document.querySelector('.hstage').innerText, pic: document.querySelector('.stage-poster').currentSrc, go: document.querySelector('.start-btn').getBoundingClientRect().bottom <= innerHeight }; });
    ok(r.h === 'Private pilot ground school' && r.in && r.go, `${T} the headline and the start button are on the first screen (${r.h})`); ok(!/\b(Controls|Flaps|Engine|Learn to fly)\b/.test(r.words), `${T} no buttons for controls, flaps and engine`); ok(!/night/.test(r.pic), `${T} by day: ${r.pic.split('/').pop()}`);
    await p.click('.topbar .theme-btn'); await p.waitForTimeout(300); const n = await p.evaluate(() => document.querySelector('.stage-poster').currentSrc); ok(/-night\.webp$/.test(n), `${T} by night: ${n.split('/').pop()}`); await ctx.close();
  },
};
(async () => {
  const args = process.argv.slice(2), parts = args.filter((a) => PARTS[a]), only = args.find((a) => /^(phone|computer)$/.test(a)), b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const phone of [false, true]) { if (only && (only === 'phone') !== phone) continue; for (const k of parts.length ? parts : Object.keys(PARTS)) await PARTS[k](b, phone, `${k} ${phone ? 'phone' : 'computer'}:`).catch((e) => ok(false, `${k} ${phone ? 'phone' : 'computer'} stopped: ${e.message.split('\n')[0]}`)); }
  await b.close(); const n = res.filter(Boolean).length; console.log(`${n}/${res.length} passed`); process.exit(n === res.length ? 0 : 1);
})();
