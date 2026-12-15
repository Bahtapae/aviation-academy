// Caption overlays (transparent 1920x1080 PNGs in the STYLE.md caption look) and placeholder cards for SCENE shots
// whose AI clip does not exist yet.
//   node cards.cjs cards.json OUTDIR
// cards.json: {"captions": [{"id": "cap1", "text": "..."}],
//              "placeholders": [{"id": "sceneA", "n": 1, "len": "7 s clip, 6 s used", "what": "...", "bg": "<css background>"}]}
// Needs Playwright and network access to Google Fonts (Inter Tight, B612). CHROME=/path picks the browser.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const [spec, out] = process.argv.slice(2);
const C = JSON.parse(fs.readFileSync(spec, 'utf8'));
const FONT = '<link href="https://fonts.googleapis.com/css2?family=B612:wght@400;700&family=Inter+Tight:wght@500;600;700&display=swap" rel="stylesheet">';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  for (const s of C.placeholders || []) {
    await p.setContent(`<!doctype html>${FONT}<style>html,body{margin:0}body{width:1920px;height:1080px;background:${s.bg};display:grid;place-items:center;font-family:"Inter Tight",sans-serif}
      .c{max-width:1300px;text-align:center;color:#fff;text-shadow:0 2px 18px rgba(0,0,0,.35)}.k{font:700 30px "Inter Tight";letter-spacing:.16em;text-transform:uppercase;opacity:.9}
      h1{font:700 72px/1.1 "Inter Tight";margin:18px 0 18px;letter-spacing:-.02em}p{font:400 32px "B612";margin:0;opacity:.92}
      .tag{position:fixed;left:96px;top:64px;font:700 24px "Inter Tight";padding:10px 20px;border-radius:999px;background:rgba(7,16,26,.55);letter-spacing:.06em}</style>
      <div class="tag">PLACEHOLDER</div><div class="c"><div class="k">Scene ${s.n} · AI clip goes here · ${esc(s.len)}</div><h1>${esc(s.what)}</h1><p>Generate it with the prompt in sample/PROMPTS.md, then I swap it in.</p></div>`);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(out, `${s.id}.png`) });
  }
  // captions: Inter Tight 600 46 px, white on studio navy at 80%, bottom-centred inside the caption-safe area
  for (const c of C.captions || []) {
    await p.setContent(`<!doctype html>${FONT}<style>html,body{margin:0;background:transparent}body{width:1920px;height:1080px;position:relative}
      .cap{position:absolute;left:50%;bottom:66px;transform:translateX(-50%);max-width:1380px;width:max-content;text-align:center;font:600 46px/1.32 "Inter Tight";color:#fff;background:rgba(7,16,26,.8);padding:12px 28px 14px;border-radius:16px;box-decoration-break:clone}</style>
      <div class="cap">${esc(c.text)}</div>`);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(out, `${c.id}.png`), omitBackground: true });
  }
  await b.close(); console.log('cards done');
})();
