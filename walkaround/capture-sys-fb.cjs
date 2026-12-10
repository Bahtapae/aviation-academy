// Captures the pictures Section 4 (Aircraft Systems and Manuals) shows when its 3D view can't start (src/fallback3d.js;
// fbAlt in src/systems/main.js). Each picture is the part of the screen the 3D airplane fills (the page's own "free"
// rectangle beside the lesson panel and the schematic card), with its labels:
//   models/fb/systems/m-<lesson>-<moment>.webp   each lesson moment as it opens (its view of the airplane)
//   models/fb/systems/q-<id>-a.webp, -b.webp     each "point to the part" Test question, as asked (lettered parts) and
//                                                after it is answered
//   src/systems/fb-pics.json                     which pictures exist
// Run from walkaround/ with systems/ built: CHROME=/usr/bin/google-chrome node capture-sys-fb.cjs [study|test]
const L = require('../tests/guided-lib.cjs');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const OUT = path.join(__dirname, 'models', 'fb', 'systems'), JSON_OUT = path.join(__dirname, 'src', 'systems', 'fb-pics.json');
const VW = 1280, VH = 800, only = process.argv[2] || 'all';
const webp = (png, out, w, q = 72) => { const tmp = out + '.png'; fs.writeFileSync(tmp, png); execFileSync('python3', ['-c', 'import sys;from PIL import Image;i=Image.open(sys.argv[1]).convert("RGB");w=min(int(sys.argv[3]),i.width);i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS);i.save(sys.argv[2],"WEBP",quality=int(sys.argv[4]),method=6)', tmp, out, String(w), String(q)]); fs.unlinkSync(tmp); return fs.statSync(out).size; };

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const res = fs.existsSync(JSON_OUT) ? JSON.parse(fs.readFileSync(JSON_OUT, 'utf8')) : { have: [] };
  const have = new Set(res.have);
  const o = await L.open({ w: VW, h: VH, url: 'systems/' }), p = o.p;
  await p.waitForFunction(() => window.__sys && __sys.ui && document.querySelector('#loading').hidden, null, { timeout: 300000 });
  await p.addStyleTag({ content: '#panel,#start,#book,#diagram,#title,#toast,#tools,#loading{visibility:hidden!important}' });
  const settle = async () => { await p.waitForFunction(() => !__sys.A.moving, null, { timeout: 60000 }); await p.waitForTimeout(1300); };
  const snap = async (key) => {
    const f = await p.evaluate(() => ({ ...__sys.free }));
    const clip = { x: Math.max(0, f.x), y: Math.max(0, f.y), width: Math.min(VW - Math.max(0, f.x), f.w), height: Math.min(VH - Math.max(0, f.y), f.h) };
    const png = await p.screenshot({ type: 'png', clip });
    const kb = webp(png, path.join(OUT, key + '.webp'), 900) / 1024;
    have.add(key); res.have = [...have].sort();
    fs.writeFileSync(JSON_OUT, JSON.stringify(res));
    console.log(key, Math.round(clip.width) + 'x' + Math.round(clip.height), kb.toFixed(0) + ' KB');
  };
  if (only === 'all' || only === 'study') {
    const list = await p.evaluate(() => __sys.ui.lessons.map((l) => ({ id: l.id, n: (l.moments || []).length })));
    for (const l of list) for (let mi = 0; mi < l.n; mi++) {
      await p.evaluate(([id, mi]) => __sys.ui.openLesson(id, mi), [l.id, mi]); await settle();
      await snap(`m-${l.id}-${mi}`);
    }
  }
  if (only === 'all' || only === 'test') {
    const picks = await p.evaluate(() => __sys.ui.bank.filter((q) => q.kind === 'pick').map((q) => ({ id: q.id, answer: q.answer ?? 0 })));
    for (const q of picks) {
      await p.evaluate((id) => __sys.ui.startTest([id]), q.id); await settle();
      await snap(`q-${q.id}-a`);
      const ans = await p.evaluate(() => __sys.ui.test.q.answer);
      await p.evaluate((a) => document.querySelector(`#panel [data-tchoice="${a}"]`).click(), ans);
      await settle(); await p.waitForTimeout(1000);
      await snap(`q-${q.id}-b`);
    }
  }
  console.log('page errors:', o.errs.length ? o.errs.slice(0, 5) : 'none');
  await o.b.close();
})().catch((e) => { console.error(e); process.exit(1); });
