// Captures the pictures the homepage preview and Section 5's 2D view are drawn from, out of the real Section 5 page:
//   ../assets/wb/side.webp    the side cutaway of the course loading (performance/#workspace, "Side cutaway"), with
//                             the 50 lb duffel taken out
//   ../assets/wb/duffel.webp  the duffel alone, with transparency (drawn twice, over black and over white, so the edges
//                             keep their true alpha); backpack.webp the same for the 30 lb backpack in Area 1
//   ../assets/wb/side.json    where things are on the picture: the duffel in Area 2 and in Area 1, the two baggage
//                             areas' label points and the station scale (pixels per inch along the cabin)
// Run from walkaround/ with the site built: CHROME=/usr/bin/google-chrome node capture-wb-side.cjs
// Then node build-wb-preview.mjs writes ../assets/wb-preview.js from Section 5's own data.js and this side.json.
const L = require('../tests/guided-lib.cjs');
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, '..', 'assets', 'wb');
const VW = 1500, VH = 840;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const o = await L.open({ w: VW, h: VH, url: 'performance/#workspace' }), p = o.p;
  await p.waitForFunction(() => window.__wb && __wb.scene && __wb.scene.ready, null, { timeout: 180000 });
  await p.addStyleTag({ content: '#panel,#dock,#title,#labels,#toast,#start,#loading,#book{display:none!important}' });
  await p.evaluate(() => {
    const w = __wb, s = w.scene; s.ruler(false); s.datum(false);
    const S = w.W.S; S.bags.find((b) => b.id === 'duffel').at = 'b2'; w.sync(); s.view('side', { instant: true });
  });
  const settle = async () => { await p.waitForFunction(() => !__wb.scene.moving, null, { timeout: 60000 }); const f = await p.evaluate(() => __wb.scene.frames); await p.waitForFunction((f0) => __wb.scene.frames > f0 + 4, f, { timeout: 60000 }); };
  await settle();
  // where things are on the screen (CSS pixels = screenshot pixels at DSF 1)
  const geo = await p.evaluate(() => {
    const s = __wb.scene, pr = (v) => { const q = s.project(v); return [q.x, q.y]; };
    const st = (x) => pr(s.atStation(x, 0.62, 0.62));
    return { area1: pr(s.anchorPos('baggage_1', 0.42)), area2: pr(s.anchorPos('baggage_2', 0.42)), st0: st(0), st100: st(100), st95: st(95), st123: st(123), st150: st(150), st20: st(20),
      roof: pr(s.M(0, 1.95, -3.0)), floor: pr(s.M(0, 0.2, -3.0)) };
  });
  // the duffel alone, over black then white (only the inside scene is drawn, everything but the duffel hidden)
  async function sprite(id) {
    await p.evaluate((id) => {
      const s = __wb.scene, duffel = s.loads[id]; let root = duffel; while (root.parent) root = root.parent;
      const anc = new Set(); for (let q = duffel.parent; q; q = q.parent) anc.add(q);
      const inDuffel = (o) => { for (let q = o; q; q = q.parent) if (q === duffel) return true; return false; };
      window.__cap = { hid: [], mats: [] };
      root.traverse((o) => {
        if (!(o.isMesh || o.isLine || o.isPoints || o.isSprite) || inDuffel(o)) return;
        if (anc.has(o)) { const ms = [].concat(o.material); for (const m of ms) if (m.visible) { m.visible = false; __cap.mats.push(m); } return; }
        if (o.visible) { o.visible = false; __cap.hid.push(o); }
      });
      const R = s.renderer; __cap.render = R.render; __cap.root = root; R.render = function (sc, cam) { if (sc !== __cap.root) return; return __cap.render.call(this, sc, cam); };
    }, id);
    const shots = {};
    for (const bg of ['#000000', '#ffffff']) {
      await p.evaluate((c) => __wb.scene.renderer.setClearColor(c, 1), bg);
      const f = await p.evaluate(() => __wb.scene.frames); await p.waitForFunction((f0) => __wb.scene.frames > f0 + 3, f);
      shots[bg] = (await p.screenshot({ type: 'png' })).toString('base64');
    }
    await p.evaluate(() => { const s = __wb.scene; s.renderer.render = __cap.render; s.renderer.setClearColor('#000000', 1); for (const o of __cap.hid) o.visible = true; for (const m of __cap.mats) m.visible = true; });
    return shots;
  }
  const A = await sprite('bag_duffel'), K = await sprite('bag_backpack');
  await p.evaluate(() => { const S = __wb.W.S; S.bags.find((b) => b.id === 'duffel').at = 'b1'; __wb.sync(); });
  await settle();
  const B = await sprite('bag_duffel');
  // the background: the same loading with the duffel taken out (back in Area 2 first, so nothing else moves)
  await p.evaluate(() => { const S = __wb.W.S; S.bags.find((b) => b.id === 'duffel').at = 'b2'; __wb.sync(); __wb.scene.loads.bag_duffel.visible = false; });
  // setLoading runs on every sync and would show it again: keep it hidden for the shot
  await p.evaluate(() => { const s = __wb.scene, orig = s.setLoading; s.setLoading = (x) => { orig(x); s.loads.bag_duffel.visible = false; }; });
  await settle();
  const bgShot = (await p.screenshot({ type: 'png' })).toString('base64');

  // put it together in the page: alpha from the two backgrounds, the crop, WebP files
  const res = await p.evaluate(async ({ A, B, K, bgShot, geo, VW, VH }) => {
    const img = (b64) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = 'data:image/png;base64,' + b64; });
    const px = async (b64) => { const i = await img(b64), c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height); };
    async function cut(sh) {
      const k = await px(sh['#000000']), w = await px(sh['#ffffff']), W = k.width, H = k.height, out = new ImageData(W, H);
      let x0 = W, y0 = H, x1 = 0, y1 = 0;
      for (let i = 0; i < W * H; i++) {
        const j = i * 4, a = 1 - ((w.data[j] - k.data[j]) + (w.data[j + 1] - k.data[j + 1]) + (w.data[j + 2] - k.data[j + 2])) / (3 * 255);
        if (a < 0.02) continue;
        out.data[j] = Math.min(255, k.data[j] / a); out.data[j + 1] = Math.min(255, k.data[j + 1] / a); out.data[j + 2] = Math.min(255, k.data[j + 2] / a); out.data[j + 3] = Math.round(a * 255);
        const x = i % W, y = (i / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      return { out, box: [x0, y0, x1 + 1, y1 + 1] };
    }
    const a = await cut(A), b = await cut(B), k = await cut(K);
    // the crop: from just ahead of the firewall to just aft of Area 2, roof to below the floor
    const left = Math.round(Math.min(geo.st0[0], geo.st150[0]) - 30), right = Math.round(Math.max(geo.st0[0], geo.st150[0]) + 40);
    // top: the cabin roof; bottom: just under the belly (the top of the nose gear leg), never past the screen
    const top = Math.max(0, Math.round(Math.min(geo.roof[1], a.box[1], b.box[1]) - 24)), bottom = Math.min(VH, Math.round(geo.st0[1] + 18));
    const cw = right - left, ch = bottom - top;
    const bgI = await img(bgShot), cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; cv.getContext('2d').drawImage(bgI, -left, -top);
    const side = cv.toDataURL('image/webp', 0.82);
    const sw = a.box[2] - a.box[0], sh = a.box[3] - a.box[1], sc = document.createElement('canvas'); sc.width = sw; sc.height = sh;
    const tmp = document.createElement('canvas'); tmp.width = a.out.width; tmp.height = a.out.height; tmp.getContext('2d').putImageData(a.out, 0, 0); sc.getContext('2d').drawImage(tmp, -a.box[0], -a.box[1]);
    const duffel = sc.toDataURL('image/webp', 0.9);
    // the backpack (it stays in Area 1): drawn over the duffel once both share the area
    const kw = k.box[2] - k.box[0], kh = k.box[3] - k.box[1], kc = document.createElement('canvas'); kc.width = kw; kc.height = kh;
    const t2 = document.createElement('canvas'); t2.width = k.out.width; t2.height = k.out.height; t2.getContext('2d').putImageData(k.out, 0, 0); kc.getContext('2d').drawImage(t2, -k.box[0], -k.box[1]);
    const backpack = kc.toDataURL('image/webp', 0.9);
    const rel = (q) => [Math.round((q[0] - left) * 10) / 10, Math.round((q[1] - top) * 10) / 10];
    const ppi = (geo.st100[0] - geo.st0[0]) / 100;   // pixels per inch along the cabin (negative: forward is to the left?)
    return {
      side, duffel, backpack,
      json: { w: cw, h: ch, source: 'performance/#workspace, Side cutaway view, course loading (pilot 160, rear 190 + 180, backpack 30 lb in Area 1, 24 gal), captured at ' + VW + ' x ' + VH,
        duffel: { w: sw, h: sh, b2: [a.box[0] - left, a.box[1] - top], b1: [b.box[0] - left, b.box[1] - top] },
        backpack: { w: kw, h: kh, at: [k.box[0] - left, k.box[1] - top] },
        area1: rel(geo.area1), area2: rel(geo.area2), st95: rel(geo.st95), st123: rel(geo.st123), st0: rel(geo.st0), st150: rel(geo.st150), pxPerIn: Math.round(ppi * 1000) / 1000 },
    };
  }, { A, B, K, bgShot, geo, VW, VH });
  const dec = (u) => Buffer.from(u.split(',')[1], 'base64');
  if (!/^data:image\/webp/.test(res.side)) throw new Error('this browser did not encode WebP');
  fs.writeFileSync(path.join(OUT, 'side.webp'), dec(res.side));
  fs.writeFileSync(path.join(OUT, 'duffel.webp'), dec(res.duffel));
  fs.writeFileSync(path.join(OUT, 'backpack.webp'), dec(res.backpack));
  fs.writeFileSync(path.join(OUT, 'side.json'), JSON.stringify(res.json, null, 1) + '\n');
  console.log('side.webp', dec(res.side).length, 'bytes;', 'duffel.webp', dec(res.duffel).length, 'bytes;', JSON.stringify(res.json));
  if (o.errs.length) console.log('page errors:', o.errs.slice(0, 5));
  await o.b.close();
})().catch((e) => { console.error(e); process.exit(1); });
