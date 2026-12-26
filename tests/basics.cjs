// Section 3, Airplane Basics (basics/), checked the way a student uses it, plus the checks behind the camera:
//   - it starts beside the airplane, where Explore the Cessna starts, with two choices: Study and Test
//   - every start of either mode shuffles the parts into a new order, and each part comes up once before any repeats
//   - for every part, the camera ends on a clear view of that part: its own surface points are measured from the
//     camera, and enough of them must be unhidden and in the open area beside the panel (CAMERA=0 skips this pass)
//   - the control wheel puts you in the pilot seat, the nosewheel low outside at a front quarter, the flap with its wing
//   - Test hides every printed label and never names the part until the student answers; then the answer, the
//     explanation and the name appear with one Next button
//   - phone: the panel is a bottom sheet and the part sits in the space above it
// Run: node tests/basics.cjs   (software WebGL; the camera pass takes about 15 minutes; ALLSHOTS=<folder> also saves
//      a screenshot of every view there)
const { open } = require('./guided-lib.cjs');
const path = require('path');
(async () => {
  const fonts = process.env.PJR_FONTS ? require(process.env.PJR_FONTS) : null;
  const { PARTS } = await import(path.join(__dirname, '../walkaround/src/basics/parts.js'));
  const N = PARTS.length, ALL = PARTS.map((p) => p.id).sort().join();
  const res = [], ok = (c, m) => { res.push((c ? 'PASS ' : 'FAIL ') + m); console.log((c ? 'PASS ' : 'FAIL ') + m); };
  let { b, p, errs, shot } = await open({ url: 'basics/', fonts });
  const loaded = () => p.waitForFunction(() => window.__c172 && __c172.np && document.querySelector('#loading').hidden, null, { timeout: 300000, polling: 500 });
  // let the camera finish (moves are skipped to their end) and wait for the current part's arrival
  const arrive = async () => { for (let t = 0; t < 900; t++) { const done = await p.evaluate(() => { const c = __c172; if (c.move) c.finishMove(); const s = c.basics.state; return !c.move && (s.mode === null || (s.arrived && s.settled)); }); if (done) return true; await p.waitForTimeout(60); } return false; };
  const st = () => p.evaluate(() => __c172.basics.state);
  await loaded();

  // ---------- the start: beside the airplane, two choices ----------
  const s0 = await p.evaluate(() => ({ btns: [...document.querySelectorAll('#bstart button')].map((x) => x.firstChild.textContent.trim()), bar: document.querySelector('#bar').hidden, panel: document.querySelector('#panel').hidden, d: __c172.rig.pos.distanceTo(__c172.SPOTS.door.pos) }));
  ok(s0.btns.join() === 'Study,Test' && s0.bar && s0.panel, 'the page opens with just two choices, Study and Test');
  ok(s0.d < 0.05, 'and the student stands where Explore the Cessna starts, beside the pilot door');
  await shot('ab-01-start', 300);
  await p.mouse.move(700, 420); await p.waitForTimeout(400); await p.mouse.move(705, 425); await p.waitForTimeout(400);
  ok(await p.locator('#tip').isHidden(), 'no part names pop up under the pointer');

  // ---------- shuffling ----------
  const orderOf = async (mode) => { await p.click(`#bstart [data-mode=${mode}]`); const ids = (await st()).ids; await p.evaluate(() => __c172.basics.exit()); await arrive(); return ids; };
  const runs = { study1: await orderOf('study'), study2: await orderOf('study'), test1: await orderOf('test'), test2: await orderOf('test') };
  const perm = Object.values(runs).every((ids) => ids.length === N && ids.slice().sort().join() === ALL);
  const distinct = new Set(Object.values(runs).map((ids) => ids.join())).size === 4;
  ok(perm, `every start lays out all ${N} parts, each exactly once`);
  ok(distinct, 'four starts (Study twice, Test twice) gave four different orders');
  console.log('   first five of each:', Object.entries(runs).map(([k, v]) => `${k}: ${v.slice(0, 5).join(' ')}`).join(' | '));

  // Study picks up where the student left off: the parts already studied (by the starts above) sit at the front of the
  // order and Study opens at the first part not studied yet
  const before0 = await p.evaluate(() => [...new Set(JSON.parse(localStorage.getItem('aviation-academy-basics-v1')).studied)]);
  const studyPlac = await p.evaluate(() => document.querySelector('#bstart [data-mode=study] small').textContent + ' | ' + document.querySelector('#bstart .where').textContent);
  ok(before0.length > 0 && studyPlac.includes(`Continue: ${N - before0.length} parts to go`) && studyPlac.includes(`studied ${before0.length} of ${N}`), `the start says how much is studied and that Study continues (${studyPlac})`);
  await p.click('#bstart [data-mode=study]');
  const s0x = await st(), i0 = s0x.i, deck0 = s0x.ids;
  ok(i0 === before0.length && deck0.slice(0, i0).every((id) => before0.includes(id)) && !before0.includes(s0x.card) && /Study · \d+ of/.test(await p.locator('#panel .bprog').textContent()) && (await p.locator('#panel .bprog').textContent()).includes(`${i0 + 1} of ${N}`), `Study continues at part ${i0 + 1} of ${N}, the first one not studied yet`);
  // "Seen from above": every Study card has a plan view of the airplane with the part marked and the student's place
  const map0 = await p.evaluate(() => { const cv = document.querySelector('#panel .locmap canvas'); if (!cv) return null; const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let ink = 0, mark = 0, blue = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] > 200) ink++; if (d[i + 3] > 128 && d[i] > d[i + 1] + 60 && d[i + 1] > d[i + 2] + 25) mark++; if (d[i + 3] > 128 && d[i + 2] > d[i] + 80 && d[i + 2] > d[i + 1] + 40) blue++; } return { w: cv.clientWidth, ink, mark, blue, url: cv.toDataURL() }; });
  ok(map0 && map0.w >= 120 && map0.ink > 2000 && map0.mark >= 20 && map0.blue >= 10, `Study shows a map of the airplane from above, with the part (orange) and you (blue) on it (${map0 && JSON.stringify({ w: map0.w, ink: map0.ink, mark: map0.mark, blue: map0.blue })})`);
  const marks = await p.evaluate(() => __c172.PARTS.map((c) => { const k = __c172.locCheck(c.nodes, c.mapAt); return { id: c.id, lit: k.lit, small: k.rings.filter((q) => q.small).length, inside: k.rings.every((q) => q.x > 2 && q.x < k.w - 2 && q.y > 2 && q.y < k.h - 2) }; }));
  const unmarked = marks.filter((m) => !m.inside || (m.lit < 20 && !m.small));
  ok(unmarked.length === 0, `on the map, all ${N} parts are marked on the airplane: drawn in orange, with a ring where the part is too small to see` + (unmarked.length ? ': ' + unmarked.map((m) => m.id).join(' ') : ''));
  await p.mouse.move(300, 400); await p.mouse.down(); await p.mouse.move(120, 380, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(900);
  ok(await p.evaluate((u) => document.querySelector('#panel .locmap canvas').toDataURL() !== u, map0 && map0.url), 'the "you" mark follows the camera when the student drags the view');
  // every part once before any repeats, and a new round in a new order (Study)
  const seen = [s0x.card];
  let wrapNote = false;
  for (let k = 1; k < 2 * N - i0; k++) { await p.evaluate(() => __c172.basics.next()); seen.push((await st()).card); if (k === N - i0) wrapNote = await p.locator('#panel .wrap-note').count() === 1; }
  const r1 = deck0.slice(0, i0).concat(seen.slice(0, N - i0)), r2 = seen.slice(N - i0);
  ok(new Set(r1).size === N && new Set(r2).size === N && r1.join() !== r2.join() && r2[0] !== r1[N - 1], `Study: the first ${N} parts are all different, then a second round starts in a new order without repeating the last part`);
  ok(wrapNote, 'the second round tells the student it has started again in a new order');
  await p.evaluate(() => __c172.basics.exit()); await arrive();

  // ---------- Study: the camera teaches ----------
  if (process.env.CAMERA !== '0') {
    await p.click('#bstart [data-mode=study]');
    const ids = (await st()).ids, bad = [];
    for (let k = 0; k < N; k++) {
      if (!(await arrive())) { bad.push(ids[k] + ': never arrived'); }
      await p.waitForTimeout(350);
      const m = await p.evaluate(() => {
        // sample the part's own surface: in the clear area beside the panel, and not hidden behind another part?
        // (a part the model buries inside another, outlined through it, only needs to be in view)
        const c = __c172, np = c.np, cam = c.camera, s = c.basics.state, card = c.PARTS.find((x) => x.id === s.card), V = cam.position.constructor;
        const pr = document.querySelector('#panel').getBoundingClientRect(), W = innerWidth, H = innerHeight;
        const free = pr.left > W * 0.35 ? { x0: 0, x1: pr.left, y0: 0, y1: H } : { x0: 0, x1: W, y0: 0, y1: pr.top };
        cam.updateMatrixWorld(); const names = new Set([...card.nodes, ...(card.alias || [])]), shapes = np.partShapes(card.nodes), pts = [];
        for (const m of shapes) { m.updateMatrixWorld(true); const list = m.userData.shapeOf ? [m] : m.getObjectsByProperty('isMesh', true).filter((o) => !o.userData.proxy && o.material && o.material.visible !== false);
          for (const o of list) { const g = o.geometry, pos = g.attributes.position, idx = g.index, a = g.drawRange.start, e = Math.min(idx ? idx.count : pos.count, a + g.drawRange.count), step = Math.max(1, Math.floor((e - a) / 80)); for (let i = a; i < e; i += step) pts.push(new V().fromBufferAttribute(pos, idx ? idx.getX(i) : i).applyMatrix4(o.matrixWorld)); } }
        np.dropShapes(shapes); if (pts.length > 90) { const k = pts.length / 90; for (let i = 0; i < 90; i++) pts[i] = pts[Math.floor(i * k)]; pts.length = 90; }
        const ray = new c.rayCtor(); ray.camera = cam; let good = 0, sx = 0, sy = 0;
        for (const q of pts) {
          const n = q.clone().project(cam), x = (n.x + 1) / 2 * W, y = (1 - n.y) / 2 * H, inside = n.z < 1 && x >= free.x0 && x <= free.x1 && y >= free.y0 && y <= free.y1;
          const d = cam.position.distanceTo(q); ray.set(cam.position, q.clone().sub(cam.position).normalize()); ray.far = d + 0.05;
          const h = np.partAt(ray, d + 0.05); if (inside && (card.xray || !h || h.distance >= d - 0.02 || names.has(h.name) || c.cardForNode(h.name) === card)) { good++; sx += x; sy += y; }
        }
        // and the outline really is drawn: count the part's pixels in the outline pass's own mask (unhidden ones, or all
        // of them for a part outlined through what covers it)
        const R = c.renderer, o = c.outline; c.composer.render(); const rt = o.renderTargetMaskBuffer, px = new Uint8Array(rt.width * rt.height * 4); R.readRenderTargetPixels(rt, 0, 0, rt.width, rt.height, px);
        let lit = 0; for (let i = 0; i < px.length; i += 4) if (px[i] < 128 && (card.xray || px[i + 1] < 128)) lit++;
        const nose = card.id === 'nosewheel' ? { y: cam.position.y, ahead: -cam.position.x < 1.37, side: Math.abs(cam.position.z) > 0.5 } : null;
        const flapWing = card.id === 'flap' ? (() => { const wb = np.partBox('Wing_L'), corners = [wb.min, wb.max].map((v) => v.clone().project(cam)); return Math.abs(corners[0].x - corners[1].x) * W / 2; })() : null;
        return { door: c.np.T.door_L, id: card.id, kind: card.view.kind, mode: c.rig.mode, seated: c.seatedHere, framed: good / Math.max(1, pts.length), cx: good ? (sx / good - free.x0) / (free.x1 - free.x0) : -1, cy: good ? (sy / good - free.y0) / (free.y1 - free.y0) : -1, outlined: c.outlined.length, lit, nose, flapWing };
      });
      if (process.env.ALLSHOTS) await p.screenshot({ path: path.join(process.env.ALLSHOTS, `${String(k + 1).padStart(2, '0')}-${m.id}.png`) });   // every view, for a person to look over
      const where = m.kind === 'seat' ? m.seated && m.mode === 'seated' : m.mode === 'orbit';
      const centered = m.cx > 0.12 && m.cx < 0.88 && m.cy > 0.12 && m.cy < 0.88;
      if (m.kind !== 'seat' && m.door > 0.05) bad.push(`${m.id}: the pilot door is left open for a view outside`);
      if (!(m.framed >= 0.2 && centered && where && m.lit >= 40)) bad.push(`${m.id}: ${Math.round(m.framed * 100)}% of its surface in clear view, centre at ${Math.round(m.cx * 100)}%,${Math.round(m.cy * 100)}%, camera ${m.mode}, ${m.lit} outlined pixels`);
      if (m.id === 'yoke') { ok(m.seated && m.mode === 'seated', 'control wheel: the camera moves into the pilot seat and frames the yoke'); await shot('ab-02-study-yoke', 600); ok(await p.locator('#pip').isVisible(), 'its demonstration shows an outside view beside it'); await p.click('#panel [data-demo="0"]'); await p.waitForTimeout(1500); ok(await p.evaluate(() => __c172.np.P.yoke_roll < -0.6 && __c172.np.P.yoke_roll >= -1), 'pressing "Turn left" turns the wheel, and the surfaces move with it'); }
      if (m.id === 'nosewheel') { ok(m.mode === 'orbit' && m.nose.y < 0.8 && m.nose.ahead && m.nose.side, `nosewheel: the camera is outside, low (${m.nose.y.toFixed(2)} m) at a front quarter`); await shot('ab-03-study-nosewheel', 600); }
      if (m.id === 'flap') { ok(m.flapWing > 250, `flap: enough of the wing is in view to see where the flap sits (wing ${Math.round(m.flapWing)} px across)`); await shot('ab-04-study-flap', 600); }
      if (m.id === 'aileron') await shot('ab-05-study-aileron', 600);
      if (k < N - 1) await p.evaluate(() => __c172.basics.next());
    }
    ok(bad.length === 0, `every one of the ${N} views ends on its own part, with its outline drawn, in the clear area beside the panel, and the pilot door shut for views outside` + (bad.length ? ':\n    ' + bad.join('\n    ') : ''));
    await p.evaluate(() => __c172.basics.exit()); await arrive();
  }

  // ---------- Test: a test left part-way is kept and resumed ----------
  await p.click('#bstart [data-mode=test]');
  const tdeck = (await st()).ids; let tr = 0;
  for (let k = 0; k < 3; k++) { const a = await p.evaluate(() => { const c = __c172; return c.PARTS.find((x) => x.id === c.basics.state.card).q.answer; }); const pick = k === 1 ? (a + 1) % 4 : a; if (pick === a) tr++; await p.click(`#panel [data-c="${pick}"]`); await p.click('#panel [data-next]'); }
  ok((await p.locator('#panel [data-exit]').textContent()) === 'Stop for now', 'during a test, the leave button says Stop for now');
  await p.click('#panel [data-exit]'); await arrive();
  const pz = await p.evaluate(() => ({ small: document.querySelector('#bstart [data-mode=test] small').textContent, where: document.querySelector('#bstart .where').textContent, run: JSON.parse(localStorage.getItem('aviation-academy-basics-v1')).run }));
  ok(pz.small === 'Resume at question 4' && pz.where.includes(`paused after 3 of ${N} questions (${tr} right so far)`) && pz.run && pz.run.done === 3 && pz.run.ids.join() === tdeck.join(), `after Pause, the start offers to resume at question 4 and the test is saved (${pz.small} | ${pz.where})`);
  await p.click('#bstart [data-mode=test]');
  const rz = await st();
  ok(rz.i === 3 && rz.ids.join() === tdeck.join() && rz.score.asked === 3 && rz.score.right === tr && /^Question 4 of/.test((await p.locator('#panel .qc-n').textContent()).trim()), 'Resume opens question 4 of the same test, with the same score');
  await p.click('#panel [data-exit]'); await arrive();
  await p.click('#bstart [data-newtest]');
  const nz = await st(), nrun = await p.evaluate(() => JSON.parse(localStorage.getItem('aviation-academy-basics-v1')).run || null);
  ok(nz.i === 0 && nz.score.asked === 0 && nz.ids.join() !== tdeck.join() && !nrun, '"Start a new test instead" starts question 1 of a new order and drops the paused one');
  await p.evaluate(() => __c172.basics.exit()); await arrive();
  ok(await p.evaluate(() => document.querySelector('#bstart [data-mode=test] small').textContent) === '55 questions, 39 right to pass, about 30 minutes', 'a new test left before any answer leaves nothing to resume');

  // ---------- Test: labels hidden until the answer ----------
  await p.click('#bstart [data-mode=test]');
  let leaks = [], afterBad = [], right = 0;
  for (let k = 0; k < N; k++) {
    await p.waitForTimeout(80);
    const before = await p.evaluate(() => {
      const c = __c172, s = c.basics.state, card = c.PARTS.find((x) => x.id === s.card), txt = document.querySelector('#panel').textContent;
      return { id: card.id, name: card.name, labels: c.labelNodes.filter((n) => n.visible).map((n) => n.name), extra: (card.hideTest || []).filter((n) => c.np.byName(n)?.visible), named: txt.toLowerCase().includes(card.name.toLowerCase()), next: !!document.querySelector('#panel [data-next]'), tip: !document.querySelector('#tip').hidden, answer: card.q.answer };
    });
    if (before.labels.length || before.extra.length || before.named || before.next || before.tip) leaks.push(`${before.id}: ${[before.labels.length && 'labels ' + before.labels.join(' '), before.named && 'the panel names it', before.next && 'Next shown early', before.tip && 'a name under the pointer'].filter(Boolean).join(', ')}`);
    if (k === 0) { await arrive(); await shot('ab-06-test-question', 600); ok(await p.locator('#panel .locmap').count() === 0, 'Test shows no map: it would give the part away'); }
    const choice = k % 4 === 1 ? (before.answer + 1) % 4 : before.answer; if (choice === before.answer) right++;
    await p.click(`#panel [data-c="${choice}"]`);
    const after = await p.evaluate((name) => ({ labels: __c172.labelNodes.every((n) => n.visible), named: document.querySelector('#panel .qc-part').textContent.includes(name), why: document.querySelector('#panel .qc-why').textContent.length > 20, nexts: document.querySelectorAll('#panel [data-next]').length, nextShown: document.querySelector('#panel .qc-foot [data-next]').getBoundingClientRect().height > 30, marked: document.querySelectorAll('#panel .qc-a .right').length === 1 }), before.name);
    if (!(after.labels && after.named && after.why && after.nexts === 1 && after.nextShown && after.marked)) afterBad.push(before.id + ': ' + JSON.stringify(after));
    if (k === 1) { await arrive(); await shot('ab-07-test-answered', 400); }
    await p.click('#panel [data-next]');
  }
  ok(leaks.length === 0, `Test: before each of the ${N} answers, every printed label is hidden, nothing names the part, and Next is not shown` + (leaks.length ? ':\n    ' + leaks.join('\n    ') : ''));
  ok(afterBad.length === 0, 'after each answer: the right choice is marked, the part is named with a short explanation, labels come back, and one Next button continues' + (afterBad.length ? ':\n    ' + afterBad.join('\n    ') : ''));
  const result = await p.locator('#panel #ptitle').textContent();
  ok(result === `${right} of ${N} right`, `the round ends with the score: ${result}`);
  { const l = await p.evaluate(() => { const e = document.querySelector('.passline'); return e ? [e.dataset.pass, e.textContent.replace(/\s+/g, ' ').trim(), e.querySelector('a[href^="../course/"]')?.getAttribute('href')] : null; }); ok(l && l[0] === (right / N >= 0.7 ? '1' : '0'), `the result says passed or not (${l})`); }
  await shot('ab-08-test-result', 300);
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem('aviation-academy-basics-v1')).best.right) === right, 'the best score is saved for the course page');
  ok(await p.evaluate(() => !JSON.parse(localStorage.getItem('aviation-academy-basics-v1')).run), 'a finished test leaves nothing to resume');
  const missedN = N - right, missedSaved = await p.evaluate(() => JSON.parse(localStorage.getItem('aviation-academy-basics-v1')).missed);
  ok(missedSaved.length === missedN && (await p.locator('#panel [data-review]').textContent()) === `Study the ${missedN} you missed`, `the result offers "Study the ${missedN} you missed" and remembers them`);
  await p.click('#panel [data-review]'); const rv = await st();
  ok(rv.mode === 'study' && rv.ids.length === missedN && rv.ids.slice().sort().join() === missedSaved.slice().sort().join() && (await p.locator('#panel .bprog').textContent()).startsWith(`Review · 1 of ${missedN}`), `it opens a review of exactly those ${missedN} parts`);
  await p.evaluate(() => __c172.basics.exit()); await arrive();
  ok((await p.locator('#bstart .where').textContent()).includes(`Your last test missed ${missedN} parts`), 'the start remembers the missed parts for later');
  // a student clicking Next many times quickly: the camera must end where the last part wants it, and stay there once
  // the pilot door has finished moving (an older climb in or out must not take over)
  await p.evaluate(() => __c172.basics.start('study')); const race = [];
  for (const target of ['pitot', 'yoke', 'nosewheel']) {
    await p.evaluate((id) => { const b = __c172.basics; for (let g = 0; g < 120 && b.state.card !== id; g++) b.next(); }, target);
    await arrive();
    for (let t = 0; t < 120 && !(await p.evaluate(() => Math.abs(__c172.np.P.door_L - __c172.np.T.door_L) < 0.02 && !__c172.move)); t++) await p.waitForTimeout(250);
    await p.waitForTimeout(1500);
    const r = await p.evaluate(() => { const c = __c172, card = c.PARTS.find((x) => x.id === c.basics.state.card); return { id: card.id, kind: card.view.kind, mode: c.rig.mode, seated: c.seatedHere }; });
    if (!(r.kind === 'seat' ? r.seated && r.mode === 'seated' : !r.seated && r.mode === 'orbit')) race.push(JSON.stringify(r));
  }
  ok(race.length === 0, 'after many quick Next presses, the camera ends at the last part and stays there' + (race.length ? ': ' + race.join(' ') : ''));
  ok(errs.length === 0, 'no page errors (desktop)' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();

  // ---------- phone ----------
  ({ b, p, errs, shot } = await open({ url: 'basics/', fonts, w: 390, h: 844, touch: true }));
  await loaded();
  const ps = await p.evaluate(() => { const r = document.querySelector('#bstart').getBoundingClientRect(); return { fits: r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, btn: Math.min(...[...document.querySelectorAll('#bstart button')].map((x) => x.getBoundingClientRect().height)) }; });
  ok(ps.fits && ps.btn >= 44, 'phone: the two choices fit the screen with full-size buttons');
  await p.tap('#bstart [data-mode=study]'); await arrive(); await p.waitForTimeout(700);
  const pp = await p.evaluate(() => { const r = document.querySelector('#panel').getBoundingClientRect(); return { sheet: r.top > innerHeight * 0.4 && r.left < 20 && r.right > innerWidth - 20, ty: __c172.vo.ty, sw: document.documentElement.scrollWidth <= innerWidth }; });
  ok(pp.sheet && pp.ty > 50 && pp.sw, 'phone: the panel is a bottom sheet and the view centres the part in the space above it');
  await shot('ab-09-phone-study', 300);
  ok(errs.length === 0, 'no page errors (phone)' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  const fail = res.filter((r) => r.startsWith('FAIL')).length; console.log(`\n${res.length - fail} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
