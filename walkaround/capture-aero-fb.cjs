// Captures the pictures Section 3 (How Airplanes Fly) shows when its 3D view can't start (src/fallback3d.js; fbAlt in
// src/aero/main.js). Each picture is the part of the screen the 3D airplane fills (the page's own "free" rectangle,
// beside the lesson panel and the cards), with the arrows, lines and their labels drawn on it:
//   models/fb/aero/s-<step>-a.webp   a Study step as it opens (before the student predicts or moves anything)
//   models/fb/aero/s-<step>-b.webp   the same step once its control has done its job (the result the step explains)
//   models/fb/aero/q-<id>-a.webp     a Test question as it is asked (nothing that gives the answer away is drawn yet)
//   models/fb/aero/q-<id>-b.webp     the same question after it is answered (its evidence drawn)
//   src/aero/fb-pics.json            which pictures exist
// Run from walkaround/ with aero/ built: CHROME=/usr/bin/google-chrome node capture-aero-fb.cjs [steps|test] [ids,...]
const L = require('../tests/guided-lib.cjs');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const OUT = path.join(__dirname, 'models', 'fb', 'aero'), JSON_OUT = path.join(__dirname, 'src', 'aero', 'fb-pics.json');
const VW = 1280, VH = 800, only = process.argv[2] || 'all', ids = process.argv[3] ? process.argv[3].split(',') : null;
const webp = (png, out, w, q = 72) => { const tmp = out + '.png'; fs.writeFileSync(tmp, png); execFileSync('python3', ['-c', 'import sys;from PIL import Image;i=Image.open(sys.argv[1]).convert("RGB");w=min(int(sys.argv[3]),i.width);i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS);i.save(sys.argv[2],"WEBP",quality=int(sys.argv[4]),method=6)', tmp, out, String(w), String(q)]); fs.unlinkSync(tmp); return fs.statSync(out).size; };
const DO = {
  'forces-power': ['slider', 1], 'forces-less': ['slider', 0.42], 'controls-pitch': ['slider', 1], 'controls-trim': ['slider', 0.6],
  'controls-roll': ['slider', -1], 'controls-yaw': ['slider', -1], 'controls-left': ['slider', 0.36], 'aoa-compare': ['slider', 2],
  'drag-slow': ['slider', 50], 'drag-fast': ['slider', 130], 'drag-min': ['slider', 68], 'turns-tilt': ['slider', 45], 'turns-level': ['slider', 60], 'turns-stall': ['slider', 60],
  'stalls-cues': ['slider', 20], 'stalls-recover': ['slider', 1], 'ground-height': ['slider', 0], 'wake-wind': ['slider', 3],
  'flaps-move': ['seg', ['30']], 'flaps-approach': ['seg', ['a', 'b']], 'wake-sink': ['seg', ['wakeRear']], 'wake-avoid': ['seg', ['above']],
  'aoa-pick': ['pick', ['chord', 'rw']],
};
const lessonsSrc = fs.readFileSync(path.join(__dirname, 'src', 'aero', 'lessons.js'), 'utf8');
const STEPS = [...lessonsSrc.matchAll(/^\s+id: '([a-z0-9-]+)', title: [^\n]*view: '/gm)].map((m) => m[1]);
const bankSrc = fs.readFileSync(path.join(__dirname, 'src', 'aero', 'bank.js'), 'utf8');
const QS = [...bankSrc.matchAll(/\{ id: '([a-z0-9-]+)', concept: '[^']+', kind: '(\w+)'/g)].map((m) => ({ id: m[1], kind: m[2] }));

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const res = fs.existsSync(JSON_OUT) ? JSON.parse(fs.readFileSync(JSON_OUT, 'utf8')) : { have: [] };
  const have = new Set(res.have);
  const o = await L.open({ w: VW, h: VH, url: 'aero/' }), p = o.p;
  await p.waitForFunction(() => window.__aero && __aero.ui && document.querySelector('#loading').hidden, null, { timeout: 300000 });
  // the cards and the panel keep their places (the free rectangle is measured from them) but are not in the picture
  await p.addStyleTag({ content: '#panel,#start,#inset,#gauges,#cond,#title,#toast,#tools,#loading{visibility:hidden!important}' });
  const settle = async () => { await p.waitForFunction(() => !__aero.A.moving, null, { timeout: 60000 }); await p.waitForTimeout(1300); };
  const snap = async (key) => {
    const f = await p.evaluate(() => ({ ...__aero.free }));
    const clip = { x: Math.max(0, f.x), y: Math.max(0, f.y), width: Math.min(VW - Math.max(0, f.x), f.w), height: Math.min(VH - Math.max(0, f.y), f.h) };
    const png = await p.screenshot({ type: 'png', clip });
    const kb = webp(png, path.join(OUT, key + '.webp'), 900) / 1024;
    have.add(key); res.have = [...have].sort(); res.size = res.size || {}; res.size[key] = [Math.round(clip.width), Math.round(clip.height)];
    fs.writeFileSync(JSON_OUT, JSON.stringify(res));
    console.log(key, Math.round(clip.width) + 'x' + Math.round(clip.height), kb.toFixed(0) + ' KB');
  };
  if (only === 'all' || only === 'steps') {
    for (const id of STEPS) {
      if (ids && !ids.includes(id)) continue;
      await p.evaluate((id) => __aero.ui.openStep(id), id); await settle();
      await snap(`s-${id}-a`);
      const s = await p.evaluate(() => __aero.ui.state());
      // the panel is hidden from the picture, so its buttons are pressed from the page itself
      const press = (sel) => p.evaluate((sel) => document.querySelector(sel).click(), sel);
      if (s.phase === 'predict') { await press('[data-choice="0"]'); await press('[data-act=try]'); await settle(); }
      const d = DO[id], kind = await p.evaluate(() => __aero.ui.cur.x.s.control?.kind);
      if (kind === 'steps') {
        const n = await p.locator('[data-stepbtn]').count();
        for (let i = 0; i < n; i++) { await p.waitForFunction((i) => { const b = document.querySelector(`[data-stepbtn="${i}"]`); return b && !b.disabled; }, i, { timeout: 300000 }); await press(`[data-stepbtn="${i}"]`); }
      } else if (d && d[0] === 'slider') await p.evaluate((v) => { const r = document.querySelector('#ctl-range'); r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); }, String(d[1]));
      else if (d && d[0] === 'seg') { for (const v of d[1]) { await press(`[data-seg="${v}"]`); await p.waitForTimeout(2500); } }
      else if (d && d[0] === 'pick') { for (const k of d[1]) await p.evaluate((k) => document.querySelector(`#inset .pick[data-line="${k}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true })), k); await press('#ctl-check'); }
      await p.waitForFunction(() => { const b = document.querySelector('[data-act=why]'); return b && !b.disabled; }, null, { timeout: 600000, polling: 500 }).catch(() => console.log('  (no result for', id + ')'));
      await settle();
      await snap(`s-${id}-b`);
    }
  }
  if (only === 'all' || only === 'test') {
    for (const q of QS) {
      if (q.kind === 'written' || (ids && !ids.includes(q.id))) continue;
      await p.evaluate((id) => __aero.ui.startTest([id]), q.id); await settle();
      await snap(`q-${q.id}-a`);
      const s = await p.evaluate(() => __aero.ui.state());
      await p.evaluate((a) => document.querySelector(`#panel [data-choice="${a}"]`).click(), s.answer);
      await settle(); await p.waitForTimeout(1200);
      await snap(`q-${q.id}-b`);
    }
  }
  console.log('page errors:', o.errs.length ? o.errs.slice(0, 5) : 'none');
  await o.b.close();
})().catch((e) => { console.error(e); process.exit(1); });
