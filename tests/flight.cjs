// End-to-end test of the guided flight: preflight on the ramp through rollout at the destination.
// Run: node tests/flight.cjs [baseUrl]. Software WebGL is slow, so the flight clock runs 16x faster between
// checkpoints (the clock still stops exactly at each checkpoint) and the climb aboard is skipped to its end.
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const BASE = process.argv[2] || 'http://127.0.0.1:8765/', OUT = path.join(__dirname, '..', 'test-output'); fs.mkdirSync(OUT, { recursive: true });
const EXPECT = [['preflight', 'PJR-ACFT-09'], ['taxi', 'PJR-WORK-03'], ['takeoff', 'PJR-EMER-06'], ['enroute', 'PJR-WX-18'], ['approach', 'PJR-FIT-18'], ['landing', 'FAA-SPA-32']];
let pass = 0, fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); c ? pass++ : fail++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1100, height: 680 } }); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 200)); });
  await p.addInitScript(() => { try { localStorage.setItem('c172-quality', '2'); } catch {} });
  await p.goto(BASE + 'flight/'); await p.waitForFunction(() => window.__flight && document.querySelector('#loading').hidden, null, { timeout: 300000 });
  const snap = () => p.evaluate(() => { const f = __flight, tr = f.world.traffic[0], r = f.app.rig; return { t: f.t, mode: f.F.mode, paused: f.runner.st.paused, active: f.runner.st.active && { id: f.runner.st.active.id, q: f.runner.st.active.q.id, phase: f.runner.st.active.phase, at: f.runner.st.active.t },
    pos: f.pose.pos.toArray(), quat: f.pose.quat.toArray(), cam: f.farCam.position.toArray(), storm: f.world.stormLevel, traffic: tr && tr.group.visible ? tr.group.position.toArray() : null, yawT: r.yawT, pitchT: r.pitchT, yaw: r.yaw, pitch: r.pitch, s: f.state(), log: f.runner.st.log.map((l) => l.id) }; });
  const dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));

  // the lesson: six checkpoints, one per phase, in order, each on a question that is in the bank
  const cps = await p.evaluate(() => __flight.runner.cps.map((c) => ({ id: c.id, phase: c.phase, q: c.q.id, t: c.t })));
  ok(cps.length === 6 && cps.every((c, i) => c.phase === EXPECT[i]?.[0] && c.q === EXPECT[i]?.[1]) , 'six checkpoints, one per phase: ' + cps.map((c) => `${c.phase} ${c.q}`).join(', '));
  ok(new Set(cps.map((c) => c.q)).size === 6 && cps.slice(1).every((c, i) => i === 0 || c.t > cps[i].t), 'six different questions, in flight order');

  // ---------- preflight ----------
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('#getin2')).display === 'none' || document.querySelector('#getin2').hidden), 'Get in is not offered before the preflight checkpoint');
  await p.screenshot({ path: path.join(OUT, 'flight-01-preflight.png') });
  await p.click('#fsample', { timeout: 120000 });
  await p.waitForFunction(() => { const c = __flight.app; if (c.move) c.setT(1); return __flight.runner.st.paused; }, null, { timeout: 180000, polling: 200 });
  const answer = async (i, wrong) => {
    const s0 = await snap(); ok(s0.active && s0.active.phase === EXPECT[i][0] && s0.active.q === EXPECT[i][1], `checkpoint ${i + 1} (${EXPECT[i][0]}) shows ${s0.active && s0.active.q}`);
    if (s0.active.at >= 0) ok(Math.abs(s0.t - s0.active.at) < 1e-6, `  it stopped the clock exactly at its moment (${s0.t.toFixed(2)} s, ${s0.s.leg})`);
    const card = await p.evaluate(() => ({ stem: document.querySelector('#fcard h2').textContent, cue: document.querySelector('#fcard .cue').textContent, n: document.querySelectorAll('#fcard .choice').length, stemBank: __flight.runner.st.active.q.stem, choices: [...document.querySelectorAll('#fcard .choice span')].map((e) => e.textContent), bank: __flight.runner.st.active.q.choices.map((c) => c.text), ans: __flight.runner.st.active.q.answer }));
    ok(card.stem === card.stemBank && card.n === 3 && card.choices.join('|') === card.bank.join('|'), '  the card carries the bank’s wording and its three choices unchanged');
    // frozen: nothing moves while the card is open (the view may still be turning toward the cue)
    await p.waitForFunction(() => { const r = __flight.app.rig, L = __flight.F.look; return !L || (Math.abs(r.yaw - L.yaw) < 1e-4 && Math.abs(r.pitch - L.pitch) < 1e-4 && Math.abs(__flight.app.camera.fov - (L.fov || 62)) < 0.05); }, null, { timeout: 120000, polling: 250 });
    const s1 = await snap(); await p.waitForTimeout(3000); const s2 = await snap();
    ok(s2.t === s0.t && dist(s2.pos, s0.pos) === 0 && dist(s2.quat, s0.quat) === 0 && s2.storm === s0.storm && (!s0.traffic || dist(s2.traffic, s0.traffic) === 0), `  frozen while answering: clock, airplane, traffic and weather all held (${s0.s.altFt.toFixed(0)} ft, ${s0.s.ias.toFixed(0)} kt)`);
    ok(dist(s2.cam, s1.cam) < 1e-6 && s2.yawT === s1.yawT && Math.abs(s2.yaw - s1.yaw) < 1e-4, '  the view has settled on the cue and stays there');
    await p.screenshot({ path: path.join(OUT, `flight-0${i + 2}-${EXPECT[i][0]}.png`) });
    const pick = wrong ? ['A', 'B', 'C'].find((k) => k !== card.ans) : card.ans;
    await p.click(`#fcard input[value=${pick}]`, { force: true }); await p.click('#fcheck');
    const fb = await p.evaluate(() => ({ verdict: document.querySelector('#fresult .verdict').textContent, text: document.querySelector('#fresult').textContent.length, btn: document.querySelector('#fgo').textContent }));
    ok((wrong ? /Not this time/.test(fb.verdict) : /Correct/.test(fb.verdict)) && fb.text > 60 && /Continue/.test(fb.btn), `  feedback after a ${wrong ? 'wrong' : 'right'} answer, then “${fb.btn}”`);
    const before = await snap();
    await p.evaluate(() => { __flight.F.rate = 1; }); await p.click('#fgo'); await p.waitForFunction((t) => __flight.t > t || __flight.F.mode === 'preflight', before.t, { timeout: 120000, polling: 50 });
    const after = await snap();
    if (before.active.at >= 0) {
      const moved = dist(after.pos, before.pos), dt = after.t - before.t, lim = before.s.v * dt * 1.2 + 0.3;
      ok(dt > 0 && dt < 0.6 && moved <= lim, `  resumed from the same instant: ${dt.toFixed(2)} s later the airplane is ${moved.toFixed(2)} m on (limit ${lim.toFixed(1)} m)`);
      const turn = Math.hypot(after.yaw - before.yaw, after.pitch - before.pitch) * 180 / Math.PI;
      ok(after.yawT === before.yawT && after.pitchT === before.pitchT && turn < 0.5, `  no camera jump on resume (view moved ${turn.toFixed(2)} degrees)`);
    }
    ok(!after.paused && !(await p.isVisible('#fcard')), '  card closed, flight running');
  };
  await answer(0, false);
  ok(await p.evaluate(() => !document.body.classList.contains('need-preflight')), 'boarding is offered after the preflight checkpoint');
  // open the door with the handle, click Get in, climb aboard
  await p.evaluate(() => __c172.toggleDoor()); await p.waitForFunction(() => { const c = __c172; if (c.move) c.setT(1); return c.door.state === 'open' && !c.move; }, null, { timeout: 240000, polling: 200 });
  await p.click('#getin2', { timeout: 60000 });
  await p.waitForFunction(() => { const c = __c172; if (c.move && c.move.kind === 'enter' && c.move.t < c.move.T * 0.9) c.setT(0.9); return c.seated(); }, null, { timeout: 240000, polling: 200 });
  await p.waitForFunction(() => __flight.F.mode === 'flying', null, { timeout: 240000, polling: 200 });
  const seat = await snap(); ok(seat.mode === 'flying' && (await p.evaluate(() => __c172.door.state)) === 'closed', 'seated through the existing Get in; the door is closed and the flight has started');
  await p.screenshot({ path: path.join(OUT, 'flight-02b-seated.png') });

  // ---------- the flight ----------
  for (let i = 1; i < 6; i++) {
    await p.evaluate(() => { __flight.F.rate = 16; });
    await p.waitForFunction(() => __flight.runner.st.paused || __flight.F.mode === 'done', null, { timeout: 1200000, polling: 250 });
    await answer(i, i === 3);
  }
  // no checkpoint waits where an earlier one already fired; fly on to the end
  await p.evaluate(() => { __flight.F.rate = 16; });
  for (const [m, after, name] of [['landing.touchdown', 0.1, 'touchdown'], ['landing.exit', 2, 'runway-exit']]) { const t = await p.evaluate(([mm, aa]) => __flight.flight.moments[mm] + aa, [m, after]); await p.waitForFunction((tt) => __flight.t >= tt, t, { timeout: 600000, polling: 100 }); await p.evaluate(() => { __flight.F.rate = 0.2; }); await p.waitForTimeout(1500); await p.screenshot({ path: path.join(OUT, `flight-08-${name}.png`) }); await p.evaluate(() => { __flight.F.rate = 16; }); }
  await p.waitForFunction(() => __flight.F.mode === 'done', null, { timeout: 600000, polling: 250 });
  const end = await snap();
  ok(end.log.join() === cps.map((c) => c.id).join(), 'each checkpoint fired once, in order: ' + end.log.join(', '));
  const fin = await p.evaluate(() => { const f = __flight, s = f.flight.sample(f.flight.duration), l = f.flight.local(f.flight.dest, s); return { leg: s.leg, v: s.v, alt: s.alt, u: l[0], w: l[1], rows: document.querySelectorAll('#fend li').length, text: document.querySelector('#fend .lede').textContent }; });
  ok(fin.leg === 'stopped' && fin.v < 0.05 && fin.alt === 0 && Math.abs(fin.w) > 30, `the flight ends stopped on the taxiway, clear of the destination runway (${fin.u.toFixed(0)} m along, ${Math.abs(fin.w).toFixed(0)} m to the side)`);
  ok(fin.rows === 6 && /5 of 6/.test(fin.text), 'summary lists six checkpoints: ' + fin.text.trim());
  await p.screenshot({ path: path.join(OUT, 'flight-09-complete.png') });
  ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  console.log(`\n${pass} passed, ${fail} failed`); await b.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
