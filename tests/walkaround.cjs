// Explore the Cessna (walkaround/) on the Cessna 172S model, the way a student uses it:
// one airplane on the ramp, no replay, a part's name only under the pointer, a click opens one panel about that part,
// the pilot door opens from its handle, Get in reaches the pilot seat and Get out returns, the engine inspection lifts
// the cowling and puts it back, and "Look closer" flies to a part and lets you look around it.
// Run: node tests/walkaround.cjs   (software WebGL)
const { open } = require('./guided-lib.cjs');
(async () => {
  const fonts = process.env.PJR_FONTS ? require(process.env.PJR_FONTS) : null;
  const res = [], ok = (c, m) => { res.push((c ? 'PASS ' : 'FAIL ') + m); console.log((c ? 'PASS ' : 'FAIL ') + m); };
  let { b, p, errs, shot } = await open({ url: 'walkaround/', fonts });
  await p.waitForFunction(() => window.__c172 && __c172.np && document.querySelector('#loading').hidden, null, { timeout: 300000, polling: 500 });
  // wait (up to 60 s) for something in the page; animations run slowly under software WebGL
  const until = async (fn, ms = 60000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await p.evaluate(fn)) return true; await p.waitForTimeout(250); } return false; };
  const settle = async () => { for (let t = 0; t < 900; t++) { const done = await p.evaluate(() => { const c = __c172; if (c.move) c.finishMove(); return !c.move; }); if (done) { await p.waitForTimeout(120); if (await p.evaluate(() => !__c172.move)) return; } await p.waitForTimeout(80); } };
  // where a named part shows on screen (the middle of its visible surface), or null
  const screenOf = (name) => p.evaluate((name) => {
    const c = __c172, np = c.np, cam = c.camera, V = cam.position.constructor, box = np.partBox(name), ctr = box.getCenter(new V());
    const ray = new c.rayCtor(); ray.camera = cam; ray.set(cam.position, ctr.clone().sub(cam.position).normalize());
    const h = np.partAt(ray, 50); if (!h || h.name !== name) return null;
    const q = h.obj ? ctr.clone() : ctr; const n = q.project(cam); return { x: (n.x + 1) / 2 * innerWidth, y: (1 - n.y) / 2 * innerHeight };
  }, name);

  const s0 = await p.evaluate(() => ({ count: __c172.scene.children.filter((o) => /C172|Aviationary/.test(o.name)).length, z: __c172.np.group.position.z, replay: /replay/i.test(document.body.innerText), switcher: !!document.querySelector('#np-switch'), bar: [...document.querySelectorAll('#bar button')].filter((x) => !x.closest('.vmenu')).map((x) => x.textContent) }));
  ok(s0.count === 1 && s0.z === 0 && !s0.switcher, 'one airplane on the ramp: the 172S model stands on the tie-down where the old one stood');
  ok(!s0.replay, 'there is no replay control anywhere');
  ok(s0.bar.join('|') === 'Get in|Inspect the engine|Go to…|Controls', `one small toolbar: ${s0.bar.join(', ')}`);
  await shot('wa-01-explore', 300);

  // the pointer names a part, and only that
  await p.evaluate(() => __c172.fly('wing')); await settle();
  const w = await screenOf('Wing_L');
  if (w) { await p.mouse.move(w.x, w.y); await p.waitForTimeout(500); await p.mouse.move(w.x + 3, w.y + 2); await p.waitForTimeout(500); }
  const tip = await p.evaluate(() => ({ shown: !document.querySelector('#tip').hidden, b: document.querySelector('#tip b').textContent, s: document.querySelector('#tip span').textContent }));
  ok(w && tip.shown && tip.b === 'Wing' && tip.s === '', `pointing at the wing shows just its name: "${tip.b}"`);
  ok(await p.locator('#panel').isHidden(), 'and nothing else opens until you click');
  await p.mouse.click(w.x + 3, w.y + 2); await p.waitForTimeout(400);
  const pan = await p.evaluate(() => ({ lit: (() => { const c = __c172, o = c.outline, R = c.renderer; c.composer.render(); const rt = o.renderTargetMaskBuffer, px = new Uint8Array(rt.width * rt.height * 4); R.readRenderTargetPixels(rt, 0, 0, rt.width, rt.height, px); let n = 0; for (let i = 0; i < px.length; i += 4) if (px[i] < 128 && px[i + 1] < 128) n++; return n; })(), owner: __c172.panelOwner, h: document.querySelector('#ptitle')?.textContent, text: document.querySelector('#panel').innerText, outlined: __c172.outlined.length, panels: [...document.querySelectorAll('aside, .placard')].filter((e) => !e.hidden && e.id !== 'title' && e.getClientRects().length && /How to recognize/.test(e.innerText)).length }));
  ok(pan.owner === 'part' && pan.h === 'Wing' && /How to recognize it/.test(pan.text) && /What a pilot needs to know/.test(pan.text) && /Sources:/.test(pan.text), 'a click opens one panel about that part: how to recognize it, what it does, what to know, and the sources');
  ok(pan.outlined >= 1 && pan.lit > 200 && pan.panels === 1, `the part's outline is drawn (${pan.lit} pixels), and its information is in that one panel only`);
  await shot('wa-02-part-panel', 500);
  await p.click('#panel [data-look]'); await settle(); await p.waitForTimeout(300);
  ok(await p.evaluate(() => __c172.rig.mode) === 'orbit', '"Look closer" flies to the part and lets you look around it');
  const before = await p.evaluate(() => __c172.rig.pos.toArray());
  await p.mouse.move(400, 400); await p.mouse.down(); await p.mouse.move(520, 380, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(600);
  ok(await p.evaluate((b) => __c172.rig.pos.distanceTo(new (__c172.camera.position.constructor)(...b)) > 0.2 && __c172.rig.mode === 'orbit', before), 'dragging circles the camera round the part');
  await p.click('#panel [data-close]'); await p.click('#bar [data-b=walk]'); await settle();
  ok(await p.evaluate(() => __c172.rig.mode === 'explore' && document.querySelector('#panel').hidden), 'Close and "Back to walking around" return to the walkaround');

  // the door, Get in, Get out
  await p.evaluate(() => __c172.fly('door')); await settle();
  const handle = await p.evaluate(() => { const c = __c172, o = c.np.byName('Door_Handle_Outer_L'), V = c.camera.position.constructor, q = new (o.getWorldPosition(new V()).constructor)(); o.getWorldPosition(q); const n = q.project(c.camera); return { x: (n.x + 1) / 2 * innerWidth, y: (1 - n.y) / 2 * innerHeight }; });
  await p.mouse.move(handle.x, handle.y); await p.waitForTimeout(400);
  const htip = await p.locator('#tip').innerText().catch(() => '');
  await p.mouse.click(handle.x, handle.y);
  ok(/Open pilot door/.test(htip) && await until(() => __c172.np.P.door_L > 0.9), 'the outside door handle names its action and opens the pilot door');
  await shot('wa-03-door-open', 300);
  await p.click('#bar [data-b=getin]'); await settle(); await p.waitForTimeout(400);
  const seat = await p.evaluate(() => ({ seated: __c172.seatedHere, mode: __c172.rig.mode, bar: [...document.querySelectorAll('#bar button')].filter((x) => !x.closest('.vmenu')).map((x) => x.textContent), clear: __c172.col ? true : true }));
  ok(seat.seated && seat.mode === 'seated' && seat.bar.join('|') === 'Get out|Look ahead|Controls', 'Get in climbs into the pilot seat; the toolbar becomes Get out, Look ahead, Controls');
  await shot('wa-04-seated', 400);
  await p.click('#bar [data-b=controls]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => __c172.panelOwner === 'controls' && document.querySelectorAll('#panel details').length >= 5), 'Controls opens the controls list in the same panel');
  await p.click('#bar [data-b=controls]');
  await p.click('#bar [data-b=out]'); await settle();
  ok(await p.evaluate(() => !__c172.seatedHere && __c172.rig.mode === 'explore'), 'Get out climbs back down to the ramp');

  // the engine
  await p.click('#bar [data-b=engine]'); await settle();
  ok(await until(() => __c172.rig.mode === 'inspect' && __c172.np.P.cowl_lift > 0.9), 'Inspect the engine lifts the upper cowling off and orbits the engine');
  await shot('wa-05-engine', 300);
  await p.click('#bar [data-b=done]'); await settle();
  ok(await until(() => __c172.rig.mode === 'explore' && __c172.np.P.cowl_lift < 0.1), 'and "Put the cowling back" returns you to where you stood');
  ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();

  // phone: the panel is a bottom sheet and the toolbar steps aside
  ({ b, p, errs, shot } = await open({ url: 'walkaround/', fonts, w: 390, h: 844, touch: true }));
  await p.waitForFunction(() => window.__c172 && __c172.np && document.querySelector('#loading').hidden, null, { timeout: 300000, polling: 500 });
  await p.evaluate(() => __c172.selectPart({ name: 'Propeller', it: null, obj: null })); await p.waitForTimeout(500);
  const ph = await p.evaluate(() => { const r = document.querySelector('#panel').getBoundingClientRect(); return { sheet: r.top > innerHeight * 0.4 && r.left <= 10 && r.right >= innerWidth - 10, bar: getComputedStyle(document.querySelector('#bar')).display === 'none', wide: document.documentElement.scrollWidth <= innerWidth }; });
  ok(ph.sheet && ph.bar && ph.wide, 'phone: a part opens in a bottom sheet, the toolbar steps aside, nothing scrolls sideways');
  await shot('wa-06-phone-part', 300);
  ok(errs.length === 0, 'no page errors (phone)' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  const fail = res.filter((r) => r.startsWith('FAIL')).length; console.log(`\n${res.length - fail} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
