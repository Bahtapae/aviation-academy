// Section 7, Airports and Radio (airports/): Stage 1 taxi-and-radio preview, checked in the real page with software WebGL.
// Run: node tests/ap.cjs   (CHROME=/path/to/chrome if Playwright's own browser is not installed). SHOTS=1 saves pictures.
// The run plays the whole preview the way a student does: finds the spot on the diagram, tunes and listens to the
// ATIS, tunes Ground on the other radio, builds the first call and transmits it, traces the route, reads back,
// answers the three taxi decisions, stops at the hold line, decides about the similar call sign, reads back the
// crossing, and reaches the debrief. MISTAKES=1 makes the common mistakes first (wrong radio, missing hold short,
// following the other airplane, taking its clearance) and checks the page's answer to each.
const { open, OUT } = require('./guided-lib.cjs');
const path = require('path');
const res = []; const ok = (c, m) => { res.push((c ? 'ok   ' : 'FAIL ') + m); console.log((c ? 'ok   ' : 'FAIL ') + m); };
const SLOW = +(process.env.SLOW || 1), SHOTS = !!process.env.SHOTS, MIST = !!process.env.MISTAKES;

(async () => {
  const { p, b, errs } = await open({ w: 1440, h: 900, url: 'airports/#preview' }).then(async (o) => o);
  const shot = (name, wait = 600) => SHOTS ? p.waitForTimeout(wait).then(() => p.screenshot({ path: path.join(OUT, `ap-${name}.png`) })) : null;
  await p.addInitScript(() => { window.__AP_FAST = 1; });
  await p.reload();
  await p.waitForFunction(() => window.__ap && __ap.S, null, { timeout: 300000 });
  const title = () => p.locator('#task .qc-sit h3, #task h2').textContent();
  const waitTitle = async (re, t = 240000) => { await p.waitForFunction((s) => new RegExp(s).test((document.querySelector('#task .qc-sit h3, #task h2') || {}).textContent || ''), re.source, { timeout: t * SLOW, polling: 100 }); };
  const piece = (id) => p.click(`#task [data-pc="${id}"]`);
  const tx = () => p.click('#ptt');
  const setSby = async (com, f) => { await p.click('#tabs [data-tab=radio]'); await p.fill(`[data-com=${com}] .sby`, f); await p.press(`[data-com=${com}] .sby`, 'Enter'); await p.$eval(`[data-com=${com}] .sby`, (e) => e.dispatchEvent(new Event('change', { bubbles: true }))); };
  const flip = (com) => p.click(`[data-com=${com}] [data-flip]`);
  const fbText = () => p.locator('#fb').textContent();
  // decisions leave their explanation up until Continue is pressed (Enter or Space)
  const contin = async () => { await p.waitForSelector('#qfoot button.primary:has-text("Continue")', { timeout: 120000 }); await p.keyboard.press('Enter'); };

  await p.evaluate(() => __ap.setFast(6));
  await p.click('#go');
  await waitTitle(/Find your airplane/); await shot('01-ramp', 1500);
  await p.locator('.dg .spot[data-spot="5"]').dispatchEvent('click'); ok(/spot 5/.test(await fbText()), 'wrong spot explained');
  await p.locator('.dg .spot[data-spot="6"]').dispatchEvent('click');
  await waitTitle(/ATIS/); ok(true, 'found spot 6');
  // ATIS on COM2 first, without listening to COM2: the page must explain why nothing is heard
  await setSby('com2', '125.65'); await flip('com2'); await p.waitForTimeout(400);
  ok(/not listening to COM2/.test(await fbText()), 'hint: tuned but not listening (' + (await fbText()).slice(0, 80) + ')');
  await p.click('[data-rx=com2]');
  await waitTitle(/What did the ATIS say/); await shot('02-atis', 300);
  ok((await p.locator('#cap .txt').textContent()).includes('information Kilo'), 'ATIS caption shows the words');
  await p.keyboard.press('2'); ok(/hot spot/.test(await fbText()), 'wrong ATIS answer explained');
  await p.keyboard.press('1');
  await waitTitle(/Tune Ground/);
  // Ground on COM1 (MIC is on COM1), stop listening to the ATIS on COM2
  await setSby('com1', '121.7'); await flip('com1'); await p.click('[data-rx=com2]');
  await waitTitle(/Call Ground/, 120000);
  ok((await p.locator('#log li').count()) >= 4, 'heard the other Cessna\'s exchange (' + await p.locator('#log li').count() + ' lines)');
  if (MIST) { await piece('ground'); await piece('csShort'); await piece('ramp'); await piece('ready'); await tx(); await waitTitle(/Call Ground again/); ok(/full call sign/.test(await p.locator('#task').textContent()), 'abbreviated call sign on first contact is caught'); }
  await piece('ground'); await piece('cs'); await piece('ramp'); await piece('ready'); await piece('kilo'); await shot('03-call', 200); await tx();
  await waitTitle(/Trace your route/, 120000); await shot('04-trace', 400);
  for (const e of ['stub380', 'A:380-520', 'A:520-640']) await p.locator(`.dg [data-edge="${e}"]`).dispatchEvent('click');
  if (MIST) { await p.locator('.dg [data-edge="C:A-bend"]').dispatchEvent('click'); await p.locator('.dg [data-hold="hold:C:9/27:S"]').dispatchEvent('click'); await p.click('#qfoot button.primary'); await p.waitForTimeout(300); ok(/Charlie was the other/.test(await fbText()), 'following Charlie on the diagram is caught'); await p.locator('.dg [data-edge="C:A-bend"]').dispatchEvent('click'); }
  await p.locator('.dg [data-edge="A:640-962"]').dispatchEvent('click'); await p.locator('.dg [data-hold="hold:A:9/27:S"]').dispatchEvent('click');
  await shot('05-traced', 300); await p.click('#qfoot button.primary');
  await waitTitle(/Read back the clearance/, 60000);
  if (MIST) { await piece('rwy18'); await piece('viaA'); await piece('cs'); await tx(); await waitTitle(/Read back the hold-short/); ok(true, 'missing hold-short readback: Ground asks for it'); await shot('06-readhold', 400); }
  await piece('rwy18'); await piece('viaA'); await piece('hold27'); await piece('cs'); await tx();
  await waitTitle(/Which way on Alpha/, 180000); await shot('07-exit', 800);
  await p.keyboard.press('1'); ok(/north end/.test(await fbText()), 'turn onto Alpha explained'); await contin();
  await waitTitle(/intersection with Charlie/, 180000); await shot('08-intersection', 1200);
  if (MIST) { await p.keyboard.press('1'); await p.waitForFunction(() => ((document.querySelector('#fb') || {}).textContent || '').length > 0, null, { timeout: 5000 }).catch(() => {}); const t8 = await fbText(); ok(/other Cessna/.test(t8), 'following the other airplane is caught: ' + t8.slice(0, 70)); } else await p.keyboard.press('2');
  await shot('08b-intersection-answer', 300); await contin();
  await waitTitle(/Stop at the hold-short/, 180000);
  await p.waitForFunction(() => __ap.OWN.at(__ap.pos().own).y > 950, null, { timeout: 120000, polling: 50 }); await shot('09-creep', 0);
  await p.waitForFunction(() => __ap.OWN.at(__ap.pos().own).y > 957, null, { timeout: 120000, polling: 30 });
  await p.keyboard.press('Space');
  await waitTitle(/Where you stopped|crossed the hold line/, 60000); const t9 = await title(); ok(/Where you stopped/.test(t9), 'stopped before the line: ' + (await p.locator('#task p').first().textContent()).slice(0, 80)); await shot('10-holdout', 1200);
  await p.click('#qfoot button.primary');
  await waitTitle(/Who was that for/, 120000); await shot('11-similar', 300);
  if (MIST) { await p.keyboard.press('1'); ok(/Two Seven/.test(await fbText()), 'taking the other airplane\'s clearance is caught'); } else await p.keyboard.press('2');
  await contin();
  await waitTitle(/Watch the other Cessna cross/, 120000); await shot('12-othercross', 2500);
  await waitTitle(/This one is yours/, 180000);
  await piece('crossA'); await piece('cs'); await tx();
  await waitTitle(/Words, diagram, paint/, 180000); await shot('13-debrief', 800);
  ok(await p.evaluate(() => document.body.dataset.done === '1'), 'reached the debrief');
  const r = await p.evaluate(() => __ap.results); console.log(r.map((x) => (x.ok ? '  ✓ ' : '  ✗ ') + x.k + (x.note ? ' (' + x.note + ')' : '')).join('\n'));
  // the same place at night
  await p.click('#task [data-link=paint]'); await p.click('#tod [data-tod=night]'); await shot('14-night-sign', 1500);
  await p.click('#tod [data-tod=day]'); await shot('15-day-sign', 1500);
  ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  const fails = res.filter((x) => x.startsWith('FAIL')).length; console.log(`\n${res.length - fails}/${res.length} passed`); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
