// Captures the pictures Section 6 (Weather) shows when its 3D view can't start (src/fallback3d.js; the fallback in
// src/wx/ui.js). Each picture is the page's 3D area (#stage), with the view names and marks drawn over it:
//   models/fb/wx/s-<lesson>-<step>.webp   each Study step as it opens
//   models/fb/wx/q-<id>-a.webp            a Test question's scene as it is asked (only questions that show one)
//   models/fb/wx/q-<id>-b.webp            the scene shown with the answer (only questions that show one)
//   src/wx/fb-pics.json                   which pictures exist
// Run from walkaround/ with weather/ built: CHROME=/usr/bin/google-chrome node capture-wx-fb.cjs [study|test]
const L = require('../tests/guided-lib.cjs');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const OUT = path.join(__dirname, 'models', 'fb', 'wx'), JSON_OUT = path.join(__dirname, 'src', 'wx', 'fb-pics.json');
const VW = 1280, VH = 800, only = process.argv[2] || 'all';
const webp = (png, out, w, q = 72) => { const tmp = out + '.png'; fs.writeFileSync(tmp, png); execFileSync('python3', ['-c', 'import sys;from PIL import Image;i=Image.open(sys.argv[1]).convert("RGB");w=min(int(sys.argv[3]),i.width);i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS);i.save(sys.argv[2],"WEBP",quality=int(sys.argv[4]),method=6)', tmp, out, String(w), String(q)]); fs.unlinkSync(tmp); return fs.statSync(out).size; };

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const res = fs.existsSync(JSON_OUT) ? JSON.parse(fs.readFileSync(JSON_OUT, 'utf8')) : { have: [] };
  const have = new Set(res.have);
  const o = await L.open({ w: VW, h: VH, url: 'weather/' }), p = o.p;
  await p.waitForFunction(() => window.__wx && __wx.S && document.querySelector('#loading').classList.contains('gone'), null, { timeout: 300000 });
  await p.addStyleTag({ content: '#panel,#dock,#start,#toast,#title,#tools,#loading{visibility:hidden!important}' });
  const settle = async () => { await p.waitForTimeout(2200); };
  const snap = async (key) => {
    const veiled = await p.evaluate(() => !document.querySelector('#veil').hidden);
    if (veiled) { console.log(key, '(no picture: veiled)'); return; }
    const r = await p.evaluate(() => { const b = document.querySelector('#stage').getBoundingClientRect(); return { x: b.left, y: b.top, width: b.width, height: b.height }; });
    const png = await p.screenshot({ type: 'png', clip: r });
    const kb = webp(png, path.join(OUT, key + '.webp'), 900) / 1024;
    have.add(key); res.have = [...have].sort(); fs.writeFileSync(JSON_OUT, JSON.stringify(res));
    console.log(key, Math.round(r.width) + 'x' + Math.round(r.height), kb.toFixed(0) + ' KB');
  };
  if (only === 'all' || only === 'study') {
    const list = await p.evaluate(() => __wx.LESSONS.map((l) => l.steps.length));
    for (let li = 0; li < list.length; li++) for (let si = 0; si < list[li]; si++) {
      await p.evaluate(([li, si]) => __wx.goStudy(li, si), [li, si]); await settle();
      await snap(`s-${li}-${si}`);
    }
  }
  if (only === 'all' || only === 'test') {
    const qs = await p.evaluate(() => __wx.BANK.map((q) => ({ id: q.id, pre: !!q.sc, post: !!(q.rv && q.rv.sc), ok: [].concat(q.type === 'choice' ? 'c' + q.ok : q.ok)[0] })));
    for (const q of qs) {
      if (!q.pre && !q.post) continue;
      await p.evaluate((id) => __wx.startTest({ ids: [id] }), q.id); await settle();
      if (q.pre) await snap(`q-${q.id}-a`);
      await p.evaluate((ok) => { __wx.pick(ok); __wx.submit(); }, q.ok); await settle();
      if (q.post) await snap(`q-${q.id}-b`);
    }
  }
  console.log('page errors:', o.errs.length ? o.errs.slice(0, 5) : 'none');
  await o.b.close();
})().catch((e) => { console.error(e); process.exit(1); });
