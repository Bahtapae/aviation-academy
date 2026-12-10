// Captures the pictures Section 7 (Airports and Radio) shows when its 3D view can't start (src/fallback3d.js; the
// fallback in src/ap/ui.js). Each picture is the page's 3D area (#stage) beside the panel:
//   models/fb/ap/q-<ID>.webp           each Test question's scene as it is asked (from its "Looking again" route)
//   models/fb/ap/s-<act>-<part>.webp   each Study part as it opens
//   src/ap/fb-pics.json                which pictures exist
// Run from walkaround/ with airports/ built: CHROME=/usr/bin/google-chrome node capture-ap-fb.cjs [test|study]
const L = require('../tests/guided-lib.cjs');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const OUT = path.join(__dirname, 'models', 'fb', 'ap'), JSON_OUT = path.join(__dirname, 'src', 'ap', 'fb-pics.json');
const VW = 1280, VH = 800, only = process.argv[2] || 'all';
const webp = (png, out, w, q = 72) => { const tmp = out + '.png'; fs.writeFileSync(tmp, png); execFileSync('python3', ['-c', 'import sys;from PIL import Image;i=Image.open(sys.argv[1]).convert("RGB");w=min(int(sys.argv[3]),i.width);i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS);i.save(sys.argv[2],"WEBP",quality=int(sys.argv[4]),method=6)', tmp, out, String(w), String(q)]); fs.unlinkSync(tmp); return fs.statSync(out).size; };
const IDS = [...fs.readFileSync(path.join(__dirname, 'src', 'ap', 'bank.js'), 'utf8').matchAll(/id: '(AR-[A-Z]+-\d+)'/g)].map((m) => m[1]);

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const res = fs.existsSync(JSON_OUT) ? JSON.parse(fs.readFileSync(JSON_OUT, 'utf8')) : { have: [] };
  const have = new Set(res.have);
  const o = await L.open({ w: VW, h: VH, url: 'airports/' }), p = o.p;
  await p.waitForFunction(() => window.__ap && __ap.S && !document.querySelector('#home').hidden, null, { timeout: 300000 });
  await p.addStyleTag({ content: '#panel,#topleft,#hud,#ff,#cap,#toast,#home,#page,#start{visibility:hidden!important}' });
  const snap = async (key) => {
    const r = await p.evaluate(() => { const b = document.querySelector('#stage').getBoundingClientRect(); return { x: b.left, y: b.top, width: b.width, height: b.height }; });
    if (await p.evaluate(() => !document.querySelector('#veil').hidden)) { console.log(key, '(veiled)'); return; }
    const png = await p.screenshot({ type: 'png', clip: r });
    const kb = webp(png, path.join(OUT, key + '.webp'), 900) / 1024;
    have.add(key); res.have = [...have].sort(); fs.writeFileSync(JSON_OUT, JSON.stringify(res));
    console.log(key, Math.round(r.width) + 'x' + Math.round(r.height), kb.toFixed(0) + ' KB');
  };
  if (only === 'all' || only === 'test') {
    for (const id of IDS) {
      await p.evaluate((id) => { window.__ap.tq = null; location.hash = '#test/review/' + id; }, id);
      await p.waitForFunction((id) => window.__ap.tq && __ap.tq.id === id, id, { timeout: 120000 });
      await p.waitForTimeout(2200);
      await snap('q-' + id);
    }
  }
  if (only === 'all' || only === 'study') {
    const acts = await p.evaluate(() => __ap.ACTS.map((a) => ({ id: a.id, n: a.parts.length })));
    for (const a of acts) for (let k = 1; k <= a.n; k++) {
      const seq = await p.evaluate(() => window.__ap.qn || 0);
      await p.evaluate(([id, k]) => { location.hash = `#study/${id}/${k}`; }, [a.id, k]);
      await p.waitForFunction((s) => (window.__ap.qn || 0) > s || (window.__ap.q && window.__ap.q.seq > s), seq, { timeout: 120000 }).catch(() => {});
      await p.waitForTimeout(2200);
      await snap(`s-${a.id}-${k}`);
    }
  }
  console.log('page errors:', o.errs.length ? o.errs.slice(0, 5) : 'none');
  await o.b.close();
})().catch((e) => { console.error(e); process.exit(1); });
