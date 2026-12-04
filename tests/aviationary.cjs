// The student walkthrough on the Aviationary 172S (the new model on the walkaround page), run twice:
// open the pilot door by its handle, get in, get out, inspect the engine, orbit it, leave the inspection, close up.
// Needs no web server: files are served from the repository through Playwright's request routing.
// Run: node tests/aviationary.cjs        (software WebGL, so it is slow but real)
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'test-output'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 760 } }); const errs = [], res = [];
  const ok = (c, m) => { res.push((c ? 'PASS ' : 'FAIL ') + m); if (!c) console.log('FAIL', m); };
  await p.route('http://site.test/**', (r) => {
    let f = decodeURIComponent(new URL(r.request().url()).pathname); if (f.endsWith('/')) f += 'index.html';
    const fp = path.join(ROOT, f); if (!fs.existsSync(fp)) return r.fulfill({ status: 404, body: 'not found' });
    const ct = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary' }[path.extname(fp)] || 'application/octet-stream';
    r.fulfill({ status: 200, body: fs.readFileSync(fp), contentType: ct });
  });
  await p.route('https://fonts.**', (r) => r.abort());
  p.on('pageerror', (e) => errs.push('PAGE ' + e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 300)); });

  await p.goto('http://site.test/walkaround/');
  await p.waitForFunction(() => window.__np, null, { timeout: 300000 });
  await p.evaluate(() => { __c172.setLevel(1, false); window.avi = __c172.avi; });
  ok((await p.evaluate(() => __np.rigError)) < 1e-4, 'the rig rebuilds the Blender rest pose');
  const click = (sel) => p.evaluate((q) => document.querySelector(q).click(), sel);
  const until = (fn, arg, t = 240000) => p.waitForFunction(fn, arg, { timeout: t });
  const idle = () => until(() => !__c172.move && __c172.exploring());
  const shot = async (n) => { await p.waitForTimeout(900); await p.screenshot({ path: path.join(OUT, n + '.png') }); };
  // where a part is on screen
  const at = (name) => p.evaluate((n) => { const o = __np.byName(n), c = new __c172.THREE.Box3().setFromObject(o).getCenter(new __c172.THREE.Vector3()).project(__c172.camera), r = document.querySelector('#stage canvas').getBoundingClientRect(); return { x: r.left + (c.x + 1) / 2 * r.width, y: r.top + (1 - c.y) / 2 * r.height }; }, name);
  const tip = () => p.evaluate(() => (document.querySelector('#tip').hidden ? null : document.querySelector('#tip b').textContent));
  const hover = async (name) => { const q = await at(name); await p.mouse.move(q.x + 3, q.y + 3); await p.mouse.move(q.x, q.y); await p.waitForTimeout(1000); return q; };
  const press = async () => { await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(400); };

  await click('#np-switch [data-np="1"]'); await p.waitForTimeout(400); await idle();
  ok(await p.evaluate(() => !document.querySelector('#np-bar').hidden && avi.active), 'New model: its own bar of actions is showing');

  for (const round of [1, 2]) {
    const R = `round ${round}: `;
    if (round === 2) await p.evaluate(() => __c172.setLevel(2, false)); // no screenshots this time round, so render faster
    // ---- pilot door by its handle
    await hover('Door_Handle_Outer_L');
    ok((await tip()) === 'Open pilot door', R + 'hovering the door handle says "Open pilot door" (got ' + (await tip()) + ')');
    ok(await p.evaluate(() => __c172.composer.passes.some((ps) => ps.selectedObjects && ps.selectedObjects.length === 1)), R + 'the handle is highlighted');
    if (round === 1) await shot('av-01-handle-hover');
    await press();
    ok(await p.evaluate(() => __np.T.door_L === 1), R + 'a click on the handle starts the door opening');
    // click again while it is still moving: it should turn round smoothly, then open again
    await until(() => __np.P.door_L > 0.25); const mid = await p.evaluate(() => __np.P.door_L);
    // a second click while it is still swinging (through the part's own click action: software rendering is too slow to aim a real click at a moving handle)
    await p.evaluate(() => __c172.items.find((i) => i.id === 'np-Door_Handle_Outer_L').click());
    ok(await p.evaluate(() => __np.T.door_L === 0), R + 'a second click mid-swing sends it back (was at ' + mid.toFixed(2) + ')');
    await until(() => __np.P.door_L === 0);
    await hover('Door_Handle_Outer_L'); await press(); await until(() => __np.P.door_L > 0.98);
    await hover('Door_Handle_Outer_L'); ok((await tip()) === 'Close pilot door', R + 'once open, the label reads "Close pilot door" (got ' + (await tip()) + ')');
    // dragging across the open door only turns the view
    const yaw0 = await p.evaluate(() => __c172.rig.yawT), q = await at('Door_L');
    await p.mouse.move(q.x, q.y); await p.mouse.down(); await p.mouse.move(q.x + 90, q.y + 10, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(500);
    ok(await p.evaluate((y) => __np.T.door_L === 1 && Math.abs(__c172.rig.yawT - y) > 0.1, yaw0), R + 'dragging across the door turns the view and leaves the door alone');
    await p.mouse.move(q.x, q.y); await p.mouse.down(); await p.mouse.move(q.x - 90, q.y - 10, { steps: 6 }); await p.mouse.up();
    if (round === 1) { await p.evaluate(() => { const C = (s, h, r) => new __c172.THREE.Vector3(-s, h, 13 + r), a = C(3.2, 1.45, -1.9), t = C(2.25, 1.3, -0.4), g = __c172.rig; g.pos.copy(a); g.yaw = g.yawT = Math.atan2(t.z - a.z, t.x - a.x); g.pitch = g.pitchT = Math.atan2(t.y - a.y, Math.hypot(t.x - a.x, t.z - a.z)); }); await shot('av-02-door-open'); }
    // ---- get in, look around, get out
    ok(await p.evaluate(() => !document.querySelector('#np-getin2').hidden), R + '"Get in" is offered once the door is open');
    await click('#np-getin2'); await until(() => __c172.seated() && avi.seatedHere);
    const seat = await p.evaluate(() => __c172.rig.pos.toArray());
    ok(Math.hypot(seat[0] + 2.72, seat[1] - 1.76, seat[2] - 12.73) < 0.02, R + 'Get in ends at the pilot seat eye point of the new airplane');
    if (round === 1) await shot('av-03-seated');
    await hover('Master_Switch_BAT'); const mt = await tip(); await press();
    ok(/Master switch/.test(mt || '') && await p.evaluate(() => __np.T.master === 1), R + 'from the seat, the master switch is labelled and clicks on');
    await press(); // and off again
    await click('#out'); await idle();
    ok(await p.evaluate(() => !avi.seatedHere && __c172.rig.pos.z < 12.2), R + 'Get out returns outside the door');
    // ---- inspect the engine
    const before = await p.evaluate(() => ({ pos: __c172.rig.pos.toArray(), cowl: __np.T.cowl_lift }));
    await click('#np-inspect'); await until(() => __c172.rig.mode === 'inspect' && __np.P.cowl_lift > 0.999);
    // the cowling must be nowhere near the line from the eye to the engine, in every view
    const clear = () => p.evaluate(() => { const T = __c172.THREE, box = new T.Box3().setFromObject(__np.byName('Cowl_Upper')), eye = __c172.rig.pos, eng = new T.Vector3(-0.82, 1.2, 13); let dmin = 1e9; for (let i = 0; i <= 40; i++) dmin = Math.min(dmin, box.distanceToPoint(eye.clone().lerp(eng, i / 40))); return { dmin, eyeToEngine: eye.distanceTo(eng) }; });
    for (const v of ['start', 'front', 'left', 'right', 'top']) {
      if (v !== 'start') { await click(`#np-ibar [data-view="${v}"]`); await p.waitForTimeout(2600); }
      const c = await clear(); ok(c.dmin > 0.5, R + `engine view "${v}": the cowling is ${c.dmin.toFixed(2)} m clear of the sight line`);
      if (round === 1) await shot('av-04-engine-' + v);
    }
    const o0 = await p.evaluate(() => __c172.rig.pos.toArray());
    await p.mouse.move(700, 380); await p.mouse.down(); await p.mouse.move(520, 330, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(1500);
    const o1 = await p.evaluate(() => __c172.rig.pos.toArray()); ok(Math.hypot(o1[0] - o0[0], o1[2] - o0[2]) > 0.3, R + 'dragging orbits the engine');
    await p.mouse.wheel(0, -400); await p.waitForTimeout(1500);
    const o2 = await p.evaluate(() => __c172.rig.pos.distanceTo(new __c172.THREE.Vector3(-0.82, 1.2, 13))); ok(o2 < Math.hypot(o1[0] + 0.82, o1[1] - 1.2, o1[2] - 13) - 0.2, R + 'scrolling zooms in');
    await click('#np-lower'); await p.waitForTimeout(600); if (round === 1) await shot('av-05-engine-lower-cowl-hidden');
    await click('#np-done'); await idle(); await until(() => __np.P.cowl_lift < 0.001);
    const after = await p.evaluate(() => ({ pos: __c172.rig.pos.toArray(), cowl: __np.T.cowl_lift, lower: __np.byName('Cowl_Lower').visible }));
    ok(Math.hypot(after.pos[0] - before.pos[0], after.pos[1] - before.pos[1], after.pos[2] - before.pos[2]) < 0.05, R + 'leaving the inspection returns to where you stood');
    ok(after.cowl === before.cowl && after.lower, R + 'the cowling is back as it was');
    // ---- close up
    await click('#np-bar [data-npspot="door"]'); await p.waitForTimeout(300); await idle();
    await hover('Door_Handle_Outer_L'); await press(); await until(() => __np.P.door_L === 0);
    ok(await p.evaluate(() => document.querySelector('#np-getin2').hidden), R + 'door closed; Get in is withdrawn');
  }
  // other handles and panels
  for (const [spot, part, label, key] of [['baggage', 'Baggage_Door_Handle', 'Open baggage door', 'baggage_door'], ['door', 'Door_Window_L', 'Open pilot window', 'window_L']]) {
    await click(`#np-bar [data-npspot="${spot}"]`); await p.waitForTimeout(300); await idle(); await hover(part); const t = await tip(); await press();
    ok(t === label && await p.evaluate((k) => __np.T[k] === 1, key), `"${label}" on hover, and a click opens it (label was ${t})`);
    await until((k) => __np.P[k] > 0.98, key); if (part === 'Baggage_Door_Handle') await shot('av-06-baggage-open');
    await hover(part); await press(); await until((k) => __np.P[k] === 0, key);
  }
  // a part that does nothing still tells you what it is
  await click('#np-bar [data-npspot="wing"]'); await p.waitForTimeout(300); await idle();
  const named = await p.evaluate(() => { const out = {}; for (let i = 1; i < 12; i++) for (let j = 1; j < 8; j++) { const it = __c172.pick(i * 1280 / 12, j * 760 / 8); if (it && it.passive) out[it.name] = it.info(); } return out; });
  ok(Object.keys(named).length >= 2 && Object.values(named).some((t) => t.length > 20), 'pointing at parts names them: ' + Object.keys(named).join(', '));
  // the first airplane still works
  await click('#np-switch [data-np="0"]'); await p.waitForTimeout(400); await idle();
  await p.evaluate(() => __c172.toggleDoor()); await until(() => __c172.door.state === 'open' && !__c172.move); await p.evaluate(() => __c172.getIn()); await until(() => __c172.seated());
  ok(await p.evaluate(() => !avi.seatedHere && Math.abs(__c172.rig.pos.z + 0.27) < 0.02), 'the current airplane: door, Get in and the pilot seat still work');
  console.log(res.join('\n')); console.log(errs.length ? 'ERRORS:\n' + errs.slice(0, 12).join('\n') : 'no page errors');
  console.log(res.filter((r) => r.startsWith('FAIL')).length ? 'SOME CHECKS FAILED' : 'ALL ' + res.length + ' CHECKS PASSED');
  await b.close();
})();
