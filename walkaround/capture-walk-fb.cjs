// Captures the pictures Explore the Cessna and Airplane Basics (Section 2) show when the 3D view can't start
// (src/fallback3d.js; the pages' fbAlt in src/walk/main.js):
//   models/fb/views/<id>.webp   seven views of the airplane (whole, nose, left wing, tail, pilot door, cockpit, engine)
//                               from the real Explore page, every part a student can learn about that is clearly seen
//                               from there found by casting rays at points on its surface
//   models/fb/parts/<id>.webp   one picture per Section 2 part: the Test's own view (labels hidden, the part outlined)
//   src/walk/fb-pics.json       the views, their labelled parts (where each pin goes, in % of the picture) and the parts
// Run from walkaround/ with the pages built: CHROME=/usr/bin/google-chrome node capture-walk-fb.cjs [views|parts]
const L = require('../tests/guided-lib.cjs');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const OUT = path.join(__dirname, 'models', 'fb'), JSON_OUT = path.join(__dirname, 'src', 'walk', 'fb-pics.json');
const VW = 1280, VH = 800, only = process.argv[2] || 'all';
// PNG -> WebP at width w (Pillow; the height keeps the aspect)
const webp = (png, out, w, q = 74) => { const tmp = out + '.png'; fs.writeFileSync(tmp, png); execFileSync('python3', ['-c', 'import sys;from PIL import Image;i=Image.open(sys.argv[1]).convert("RGB");w=int(sys.argv[3]);i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS);i.save(sys.argv[2],"WEBP",quality=int(sys.argv[4]),method=6)', tmp, out, String(w), String(q)]); fs.unlinkSync(tmp); return fs.statSync(out).size; };
const old = fs.existsSync(JSON_OUT) ? JSON.parse(fs.readFileSync(JSON_OUT, 'utf8')) : {};

async function frames(p, n = 6) { const f = await p.evaluate(() => window.__fbf || 0); await p.waitForFunction(([f0, n]) => (window.__fbf || 0) > f0 + n, [f, n], { timeout: 120000 }); }
async function countFrames(p) { await p.evaluate(() => { const go = () => { window.__fbf = (window.__fbf || 0) + 1; requestAnimationFrame(go); }; requestAnimationFrame(go); }); }

async function views() {
  const o = await L.open({ w: VW, h: VH, url: 'walkaround/' }), p = o.p;
  await p.evaluate(() => localStorage.setItem('c172-quality', '0')); await p.reload();
  await p.waitForFunction(() => window.__c172 && __c172.np && __c172.items.length, null, { timeout: 240000 });
  await countFrames(p);
  await p.addStyleTag({ content: '#title,#tools,#hint,#bar,#panel,#toast,#tip,#getin,#pip,#loading{display:none!important}' });
  const finish = () => p.waitForFunction(() => { const c = __c172; if (c.move) c.finishMove(); return !c.move; }, null, { timeout: 60000, polling: 100 });
  const V = [
    ['whole', 'Whole airplane', async () => { await p.evaluate(() => __c172.fly('whole')); await finish(); await p.evaluate(() => { __c172.rig.fovTarget = 40; }); await p.waitForTimeout(2500); }],
    ['nose', 'Nose and engine cowling', async () => { await p.evaluate(() => __c172.fly('nose')); }],
    ['wing', 'Left wing', async () => { await p.evaluate(() => __c172.fly('wing')); }],
    ['tail', 'Tail', async () => { await p.evaluate(() => __c172.fly('tail')); }],
    ['door', 'Pilot door and cabin', async () => { await p.evaluate(() => __c172.fly('door')); }],
    ['cockpit', 'Cockpit', async () => { await p.evaluate(() => __c172.getIn(() => {})); await p.waitForFunction(() => { const c = __c172; if (c.move) c.finishMove(); return c.seatedHere; }, null, { timeout: 120000, polling: 100 }); await p.evaluate(() => { const r = __c172.rig; r.yawT = r.yaw = 0; r.pitchT = r.pitch = -16 * Math.PI / 180; r.fovTarget = 66; }); await p.waitForTimeout(1500); }],
    ['engine', 'Engine (upper cowling off)', async () => { await p.evaluate(() => __c172.inspectEngine()); await p.waitForTimeout(500); await finish(); await p.waitForTimeout(2800); }],
  ];
  const out = [];
  const want = process.env.VIEWS ? process.env.VIEWS.split(',') : null, prev = old.views || [];
  for (const [id, name, go] of V) {
    if (want && !want.includes(id)) { const o2 = prev.find((q) => q.id === id); if (o2) out.push(o2); continue; }
    await go(); await finish(); await p.waitForTimeout(600); await frames(p, 8);
    // every Section 2 part that is clearly seen from here: points on its surface the camera can see
    const pins = await p.evaluate(() => {
      const c = __c172, np = c.np, cam = c.camera, T = c.rayCtor, ray = new T(), V3 = cam.position.constructor; ray.camera = cam;
      cam.updateMatrixWorld(); const res = [];
      for (const card of c.PARTS) {
        const bx = np.partBox(card.nodes); if (bx.isEmpty()) continue;
        const ctr = bx.getCenter(new V3()), sp = ctr.clone().project(cam); if (sp.z > 1 || Math.abs(sp.x) > 1.3 || Math.abs(sp.y) > 1.3) continue;
        const shapes = np.partShapes(card.nodes), pts = [];
        for (const m of shapes) {
          if (m.userData.shapeOf) {
            const g = m.geometry, pos = g.attributes.position, idx = g.index, a = g.drawRange.start, n = g.drawRange.count, step = Math.max(1, Math.floor(n / 18));
            m.parent.updateMatrixWorld(true);
            for (let i = a; i < a + n; i += step) pts.push(new V3().fromBufferAttribute(pos, idx ? idx.getX(i) : i).applyMatrix4(m.parent.matrixWorld));
          } else m.traverse((q) => { if (!q.isMesh || q.userData.proxy || !q.geometry?.attributes?.position) return; const pos = q.geometry.attributes.position, step = Math.max(1, Math.floor(pos.count / 12)); q.updateMatrixWorld(true); for (let i = 0; i < pos.count; i += step) pts.push(new V3().fromBufferAttribute(pos, i).applyMatrix4(q.matrixWorld)); });
        }
        np.dropShapes(shapes);
        let seen = [], inView = 0;
        for (const w of pts) {
          const s = w.clone().project(cam); if (s.z > 1 || Math.abs(s.x) > 0.94 || Math.abs(s.y) > 0.92) continue;
          inView++;
          const d = w.distanceTo(cam.position), dir = w.clone().sub(cam.position).normalize(); ray.set(cam.position, dir); ray.far = d + 1;
          const h = np.partAt(ray, d + 1);
          if (h && card.nodes.includes(h.name) && h.distance >= d - 0.05) seen.push([(s.x + 1) / 2, (1 - s.y) / 2]);
        }
        if (seen.length < 3 || seen.length < inView * 0.12) continue;
        // the pin goes on the seen point nearest the middle of all the seen points
        const mx = seen.reduce((a, q) => a + q[0], 0) / seen.length, my = seen.reduce((a, q) => a + q[1], 0) / seen.length;
        const best = seen.reduce((b, q) => ((q[0] - mx) ** 2 + (q[1] - my) ** 2 < (b[0] - mx) ** 2 + (b[1] - my) ** 2 ? q : b));
        // how big it looks (spread of the seen points), to keep the larger, clearer parts when pins crowd
        const spread = Math.max(...seen.map((q) => q[0])) - Math.min(...seen.map((q) => q[0])) + Math.max(...seen.map((q) => q[1])) - Math.min(...seen.map((q) => q[1]));
        res.push({ id: card.id, name: card.name, node: card.nodes[0], x: best[0], y: best[1], n: seen.length, size: spread });
      }
      return res;
    });
    // keep pins apart (about 30 px on a 900 px wide picture); bigger parts first
    pins.sort((a, b) => b.size - a.size);
    const kept = [];
    for (const q of pins) if (kept.every((k) => Math.hypot((k.x - q.x) * 900, (k.y - q.y) * 562) > 30)) kept.push(q);
    // where each name goes: right of the pin, else left, else only the number (on a 900 px wide picture, 12.5 px type)
    const boxes = [], wpx = 900, hpx = 562;
    kept.sort((a, b) => a.y - b.y || a.x - b.x);
    for (const q of kept) {
      const tw = q.name.length * 6.6 + 14, x = q.x * wpx, y = q.y * hpx, cands = [['r', x + 11, y - 11], ['l', x - 11 - tw, y - 11]];
      q.side = null;
      for (const [side, bx, by] of cands) {
        const b = [bx, by, bx + tw, by + 22];
        if (b[0] < 2 || b[2] > wpx - 2 || b[1] < 2 || b[3] > hpx - 2) continue;
        if (boxes.some((o) => !(b[2] < o[0] || b[0] > o[2] || b[3] < o[1] || b[1] > o[3])) || kept.some((o) => o !== q && Math.hypot(o.x * wpx - (b[0] + b[2]) / 2, o.y * hpx - y) < tw / 2 && Math.abs(o.y * hpx - y) < 13 && o.x * wpx > b[0] - 8 && o.x * wpx < b[2] + 8)) continue;
        q.side = side; boxes.push(b); break;
      }
    }
    const png = await p.screenshot({ type: 'png' });
    const bytes = webp(png, path.join(OUT, 'views', id + '.webp'), 1040);
    console.log(`view ${id}: ${kept.length} pins (${kept.filter((q) => q.side).length} named on the picture), ${(bytes / 1024).toFixed(0)} KB`);
    out.push({ id, name, pins: kept.map(({ id, name, node, x, y, side }) => ({ id, name, node, x: +(x * 100).toFixed(2), y: +(y * 100).toFixed(2), side })) });
    old.views = out.concat(prev.filter((q) => !out.some((o2) => o2.id === q.id))); fs.writeFileSync(JSON_OUT, JSON.stringify({ ...old, viewAspect: +(VW / VH).toFixed(4) }, null, 1));
    if (id === 'cockpit') { await p.evaluate(() => __c172.getOut(() => {})); await p.waitForFunction(() => { const c = __c172; if (c.move) c.finishMove(); return !c.seatedHere && !c.move; }, null, { timeout: 120000, polling: 100 }); }
    if (id === 'engine') { await p.evaluate(() => __c172.exitInspect()); await finish(); }
  }
  console.log('page errors:', o.errs.length ? o.errs.slice(0, 5) : 'none');
  await o.b.close();
  return out;
}

async function parts() {
  const o = await L.open({ w: VW, h: VH, url: 'basics/' }), p = o.p;
  await p.evaluate(() => { localStorage.setItem('c172-quality', '0'); localStorage.removeItem('aviation-academy-basics-v1'); }); await p.reload();
  await p.waitForFunction(() => window.__c172 && __c172.basics, null, { timeout: 240000 });
  await countFrames(p);
  // the open part of the screen beside the panel; the panel stays laid out (the camera centres on the space beside it)
  await p.addStyleTag({ content: '#title,#tools,#hint,#bar,#toast,#tip,#getin,#pip,#loading,#bstart{display:none!important}#panel{visibility:hidden!important}' });
  await p.evaluate(() => __c172.basics.start('test', true));
  const list = [];
  const N = await p.evaluate(() => __c172.PARTS.length);
  for (let k = 0; k < N; k++) {
    await p.waitForFunction(() => { const c = __c172; if (c.move) c.finishMove(); const s = c.basics.state; return s.arrived && s.settled && !c.move; }, null, { timeout: 120000, polling: 150 });
    await p.waitForTimeout(700); await frames(p, 8);
    const st = await p.evaluate(() => __c172.basics.state), box = await p.evaluate(() => { const r = document.querySelector('#panel').getBoundingClientRect(); return { left: r.left, top: r.top, w: innerWidth, h: innerHeight }; });
    const clipW = Math.round(box.left - 8);
    const png = await p.screenshot({ type: 'png', clip: { x: 0, y: 0, width: clipW, height: VH } });
    const bytes = webp(png, path.join(OUT, 'parts', st.card + '.webp'), 640, 72);
    list.push(st.card);
    process.stdout.write(`${k + 1}/${N} ${st.card} ${(bytes / 1024).toFixed(0)} KB\n`);
    await p.evaluate(() => { const b = __c172.basics; b.choose(0); b.next(); });
  }
  const aspect = +(await p.evaluate(() => (document.querySelector('#panel').getBoundingClientRect().left - 8) / innerHeight)).toFixed(4);
  console.log('page errors:', o.errs.length ? o.errs.slice(0, 5) : 'none');
  await o.b.close();
  return { list, aspect };
}

(async () => {
  fs.mkdirSync(path.join(OUT, 'views'), { recursive: true }); fs.mkdirSync(path.join(OUT, 'parts'), { recursive: true });
  const res = { ...old };
  if (only === 'all' || only === 'views') res.views = await views();
  if (only === 'all' || only === 'parts') { const r = await parts(); res.parts = r.list.sort(); res.partAspect = r.aspect; }
  res.viewAspect = +(VW / VH).toFixed(4);
  fs.writeFileSync(JSON_OUT, JSON.stringify(res, null, 1));
  console.log('wrote', JSON_OUT);
})().catch((e) => { console.error(e); process.exit(1); });
