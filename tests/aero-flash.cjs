// Section 3 ground-flash check. Drives the real lesson page through the camera moves a student makes (fast view
// changes, the wing close-up and back to the wide views, cockpit and exterior, cruise and runway scenes) and, after
// every animation frame, redraws just the surroundings (no airplane, arrows or labels) as a thumbnail with the
// page's own camera and counts how much of the GROUND in view is white or near white. Ground that turns white and
// then green again is the fault this file exists to catch. The sequence runs twice: straight after a fresh page
// load, and again once everything has loaded and the scene has been running for a while.
//   CHROME=/usr/bin/google-chrome node tests/aero-flash.cjs            (about 15 minutes in software rendering)
//   CLOUDS=off ...   hides the clouds, to tell a cloud from any other cause        LONG=1 ... adds a two-minute watch
//   HOLD=1 ...       only the case the fault was first caught in: fresh load, wing close-up, wait 100 seconds
const { open, report, OUT } = require('./guided-lib.cjs'); const path = require('path');
const LIMIT = +(process.env.LIMIT || 0.3);   // more than this share of the visible ground white = a flash
(async () => {
  const { b, p, errs } = await open({ url: process.env.URL || 'aero/', w: +(process.env.W || 1100), h: +(process.env.H || 680), fonts: async (p) => {
    await p.route('https://fonts.**', (r) => r.abort());
    await p.addInitScript(() => {
      const raf = window.requestAnimationFrame.bind(window); const P = (window.__probe = { log: [], on: true, note: '' });
      const RW = 96, RH = 60; let buf = null, dir = null;
      window.requestAnimationFrame = (cb) => raf((ts) => {
        cb(ts);
        try {
          const a = window.__aero; if (!P.on || !a || !a.ui || !a.probe) return;
          const { THREE, renderer, scenes, cams, hide } = a.probe(), cam = cams[1];
          buf = buf || new Uint8Array(RW * RH * 4); dir = dir || new THREE.Vector3();
          const was = hide.map((o) => o.visible); hide.forEach((o) => (o.visible = false));
          // drawn to the page's own canvas (a thumbnail in the bottom-left corner, overwritten by the next frame) so the
          // colours are exactly the ones on screen: a separate buffer would skip the tone mapping and read too dark
          const gl = renderer.getContext(), pr = renderer.getPixelRatio();
          renderer.setRenderTarget(null); renderer.setViewport(0, 0, RW / pr, RH / pr); renderer.setScissor(0, 0, RW / pr, RH / pr); renderer.setScissorTest(true); renderer.clear();
          scenes.forEach((s, i) => { if (i) renderer.clearDepth(); renderer.render(s, cams[i]); });
          gl.readPixels(0, 0, RW, RH, gl.RGBA, gl.UNSIGNED_BYTE, buf);
          renderer.setScissorTest(false); renderer.setViewport(0, 0, window.innerWidth, window.innerHeight);
          hide.forEach((o, i) => (o.visible = was[i]));
          let ground = 0, white = 0, sky = 0; const cols = new Array(8).fill(0), colN = new Array(8).fill(0);
          for (let j = 0; j < RH; j++) for (let i = 0; i < RW; i++) {
            dir.set(((i + 0.5) / RW) * 2 - 1, ((j + 0.5) / RH) * 2 - 1, 0.5).unproject(cam).sub(cam.position).normalize();
            const k = (j * RW + i) * 4, r = buf[k], g = buf[k + 1], bl = buf[k + 2], mn = Math.min(r, g, bl), mx = Math.max(r, g, bl);
            if (dir.y < -0.055) { ground++; const c = Math.min(7, Math.floor((i / RW) * 8)); colN[c]++; if (mn >= 178 && mx - mn <= 64) { white++; cols[c]++; } } else if (dir.y > 0.02) sky++;   // ground counted from about 3 degrees below the horizon: nearer than that the haze has not yet turned the land pale
          }
          P.log.push({ f: a.frames, t: +a.time.toFixed(2), view: a.cam.view, tw: a.cam.tw ? 1 : 0, env: a.sim.env, ground, white, share: ground > 40 ? +(white / ground).toFixed(3) : 0, cols: cols.map((c, i) => (colN[i] ? Math.round((c / colN[i]) * 9) : '-')).join(''), note: P.note });
        } catch (e) { P.err = String(e && e.stack || e); }
      });
    });
  } });
  const res = [], ok = (c, m) => res.push((c ? 'ok   ' : 'FAIL ') + m);
  await p.waitForFunction(() => window.__aero && __aero.ui, null, { timeout: 300000 });
  if (process.env.CLOUDS === 'off') await p.evaluate(() => __aero.probe().clouds.forEach((o) => { o.visible = false; Object.defineProperty(o, 'visible', { get: () => false, set: () => {} }); }));
  const note = (s) => p.evaluate((s) => { __probe.note = s; }, s);
  const settle = async (extra = 5) => { await p.waitForFunction(() => !__aero.A.moving, null, { timeout: 120000, polling: 100 }); const f = await p.evaluate(() => __aero.frames); await p.waitForFunction((n) => __aero.frames >= n, f + extra, { timeout: 120000, polling: 100 }); };
  const view = async (v) => { await note('view ' + v); await p.evaluate((v) => __aero.A.view(v), v); await settle(); };
  const step = async (id) => { await note('step ' + id); await p.evaluate((id) => __aero.ui.openStep(id, { phase: 'try' }), id); await settle(); };
  const take = async (label) => {
    const { log, err } = await p.evaluate(() => { const l = __probe.log; __probe.log = []; return { log: l, err: __probe.err }; }); if (err) console.log('PROBE ERROR', err);
    const worst = log.reduce((m, r) => (r.share > m.share ? r : m), { share: 0 }), bad = log.filter((r) => r.share > LIMIT);
    // a flash: the ground was not white, became white, and was not white again, inside this stretch
    console.log(`\n## ${label}: ${log.length} frames, t ${log[0]?.t} to ${log[log.length - 1]?.t} s; worst white share of visible ground ${worst.share}${worst.share ? ` (frame ${worst.f}, ${worst.note}, view ${worst.view}${worst.tw ? ' moving' : ''}, ${worst.env})` : ''}`);
    let last = null; for (const r of log) { if (!last || Math.abs(r.share - last.share) >= 0.1 || (process.env.ALL && r.note !== last.note)) { console.log(`   f${r.f} t${r.t} ${r.note} [${r.view}${r.tw ? '*' : ''} ${r.env}] white ${r.white}/${r.ground} = ${r.share}  across the picture ${r.cols}`); last = r; } }
    ok(!err, `${label}: the probe ran on every frame (${log.length} frames)`);
    ok(bad.length === 0, `${label}: the ground never turned white (worst ${Math.round(worst.share * 100)}% of the visible ground${bad.length ? `, ${bad.length} frames over ${LIMIT * 100}%, first at ${bad[0].note}` : ''})`);
    return { log, worst, bad };
  };
  const hasCockpit = await p.evaluate(() => !!__aero.VIEWS.cockpit);
  const sequence = async (label) => {
    // 1. fast camera moves around the airplane in cruise, including the wing close-up and back to the wide views
    await step('forces-see');
    for (const v of ['wing', 'hero', 'wing', 'top', 'wing', 'side', 'rear', 'flap', 'hero', 'tail', 'toprear', 'trim', 'side']) await view(v);
    // 2. cockpit and exterior, where the page has a cockpit view
    if (hasCockpit) for (const v of ['cockpit', 'hero', 'cockpit', 'wing', 'cockpit', 'side']) await view(v);
    await take(label + ', camera moves in cruise');
    // 3. steps that change the scene: runway, cruise, wake, close-up
    for (const id of ['ground-height', 'turns-level', 'wake-sink', 'aoa-lines', 'ground-takeoff', 'wake-avoid', 'stalls-cues', 'wake-wind', 'drag-slow', 'flaps-move']) { await step(id); if (id === 'aoa-lines' || id === 'stalls-cues') await view('hero'); }
    if (hasCockpit) { await step('ground-height'); await view('cockpit'); await view('runway'); }
    await take(label + ', changes of scene');
  };
  if (process.env.HOLD) {
    // exactly how the fault was first caught: a fresh load, straight into the wing close-up, and wait there
    await step('aoa-lines'); await note('wing close-up from a fresh load, held'); const f0 = await p.evaluate(() => __aero.time);
    await p.waitForFunction((t) => __aero.time > t + 100, f0, { timeout: 1800000, polling: 1000 });
    const r = await take('Fresh page load, wing close-up held for 100 seconds'); if (r.bad.length) await p.screenshot({ path: path.join(OUT, 'aero-flash-wing.png') });
    ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    const fail = report(res, errs); await b.close(); process.exit(fail ? 1 : 0);
  }
  await sequence('Fresh page load');
  if (process.env.LONG) {
    // the wing close-up, held for two simulated minutes (the first fault found here showed about a minute after loading)
    await step('aoa-lines'); await note('wing close-up, held'); const f0 = await p.evaluate(() => __aero.time);
    await p.waitForFunction((t) => __aero.time > t + 120, f0, { timeout: 1800000, polling: 1000 });
    const r = await take('Wing close-up held for two minutes'); if (r.bad.length) await p.screenshot({ path: path.join(OUT, 'aero-flash-wing.png') });
    await view('side'); await note('side view, held'); const f1 = await p.evaluate(() => __aero.time);
    await p.waitForFunction((t) => __aero.time > t + 60, f1, { timeout: 1800000, polling: 1000 });
    await take('Side view held for a minute');
  } else { const t0 = await p.evaluate(() => __aero.time); await p.waitForFunction((t) => __aero.time > t + 25, t0, { timeout: 900000, polling: 1000 }); await p.evaluate(() => { __probe.log = []; }); }
  await sequence('After everything has loaded');
  ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  const fail = report(res, errs); await b.close(); process.exit(fail ? 1 : 0);
})();
