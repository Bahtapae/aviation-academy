// The guided flight, flown twice in one session. First: leave with a way out and divert at the decision point.
// Then, from the debrief, replay the en-route decision, press on instead, and see what that changes.
// Checks that every card stops the clock, that there is something to look at before the choices, that the choices
// change the flight (route, weather, later cards), that Study opens from the debrief and returns to it, and that the
// debrief says what actually happened. Run: node tests/guided-flight.cjs   (software WebGL: allow about 30 minutes)
const { open, report } = require('./guided-lib.cjs');
(async () => {
  const fonts = process.env.PJR_FONTS ? require(process.env.PJR_FONTS) : null;
  const { b, p, errs, shot, ready, pick, readTabs, answer, fly, board, state } = await open({ fonts }); const res = [], ok = (c, m) => { res.push((c ? 'PASS ' : 'FAIL ') + m); console.log((c ? 'PASS ' : 'FAIL ') + m); };
  const M = (name) => p.evaluate((n) => __flight.flight.moments[n], name);
  const held = async (what) => { const a = await state(); await p.waitForTimeout(1500); const z = await state(); ok(a.paused && z.t === a.t, `${what}: the flight is held while the card is open (${a.t.toFixed(1)} s)`); return z; };
  const go = () => p.click('#fcard #fgo');
  await ready(); await p.click('#jgo-fly'); await p.waitForSelector('#fcard:not([hidden]) [role=tab]');

  // ---------- before departure ----------
  await readTabs(); await pick(p.locator('#sp-wx .jhot').nth(2)); await p.click('#snext'); await pick(p.locator('#sp-msg .jhot').nth(1)); await p.click('#snext');
  await pick('[data-plan=revised]'); ok(/alternate/.test(await p.locator('#sfb').textContent()), 'plan “Go, with a way out” is explained before it is flown'); await p.click('#sgo');
  let s = await state(); ok(!s.paused && s.mode === 'preflight' && s.sc.plan === 'revised', 'the plan leads to the airplane: preflight continues');
  ok(await p.evaluate(() => document.body.classList.contains('need-preflight')), 'boarding waits for the fuel sample');
  await p.click('#fsample', { timeout: 120000 }); await p.waitForFunction(() => { const c = __c172; if (c.move) c.setT(1); return __flight.runner.st.paused; }, null, { timeout: 240000, polling: 200 });
  ok(await p.locator('#fcard #fseen').isVisible() && !(await p.locator('#fcard .qc-a').isVisible()), 'fuel sample: the cup is shown first; the answers wait'); await shot('pjr-10-fuel-sample');
  await answer(); ok(/Right/.test(await p.locator('#fresult .verdict').textContent()) && await p.locator('#fstudy').count() === 0, 'one click answers, and the result stands under the answers'); await go();
  await board(); ok((await state()).mode === 'flying', 'aboard through Get in; the flight starts');

  // ---------- taxi and takeoff ----------
  ok((await fly()) === 'passenger-brief', 'engine start: the passenger briefing'); await held('engine start'); await answer(); await go();
  ok((await fly()) === 'hold-short', 'hold short of the runway'); s = await held('hold short');
  ok(await p.locator('#fcard #fseen').isVisible() && !(await p.locator('#fcard .qc-a').isVisible()), 'hold short: look at the runway before the question'); await shot('pjr-11-hold-short', 2500);
  await answer(true); ok(/Not quite/.test(await p.locator('#fresult .verdict').textContent()) && /^Study card: /.test(await p.locator('#fstudy').textContent()), 'a wrong answer is explained, with its study card by name');
  // Study from a flight explanation, and back to the same moment
  await p.click('#fstudy'); await p.waitForSelector('#jstudy .jcard'); ok((await p.locator('#jret').textContent()) === 'Back to the flight', 'Study opens over the flight with a way back'); await p.click('#jret');
  ok(await p.locator('#fcard #fgo').isVisible() && (await state()).active === 'hold-short', 'returning from Study lands on the same card'); await go();
  ok((await fly()) === 'climb-300', '300 feet after takeoff'); s = await held('climb'); ok(s.storm === 0, 'the sky is clear through the climb'); await shot('pjr-12-climb', 2500); await answer(); await go();

  // ---------- en route: the update ----------
  ok((await fly()) === 'storm-update', 'en route: the update card opens at the decision point'); s = await held('decision point');
  ok(s.storm > 0.9 && Math.abs(s.t - (await M('enroute.decision'))) < 1e-6, `the line of storms is in the windshield when the update arrives (level ${s.storm.toFixed(2)})`);
  const cardBox = await p.locator('#fcard').boundingBox(); ok(cardBox.x > 1280 * 0.5, 'the card leaves the left half of the view, and the horizon, clear');
  await p.locator('#st-plan').click(); ok(/Alternate: Cedar Flats/.test(await p.locator('#sp-plan').textContent()), 'the original plan can be reopened, and it is the plan chosen on the ground');
  await p.locator('#st-alt').click(); ok(/2,950 feet/.test(await p.locator('#sp-alt').textContent()), 'the alternate can be inspected');
  await p.locator('#st-upd').click(); await p.click('#snext'); await shot('pjr-13-decision-evidence', 2500);
  await pick(p.locator('#sp-upd .jhot').nth(3)); await pick(p.locator('#sp-upd .jhot').nth(0)); await p.click('#snext');
  await pick('[data-go=divert]'); await p.click('#sgo'); await p.waitForFunction(() => !__flight.runner.st.paused, null, { timeout: 30000 });
  s = await state(); const tTurn = await M('enroute.turnAway');
  ok(s.t >= tTurn - 1.6 && s.t < tTurn + 3 && !s.fired.includes('storm-late') && s.near === 0, `diverting changes the route now: the clock is at the turn (${s.t.toFixed(1)} s), and the later storm card is gone`);
  const h0 = s.hdg; ok((await fly()) === 'arrival-check', 'after the turn: what to check before the descent'); s = await held('arrival check');
  ok(Math.abs(s.hdg - h0) > 90, `the airplane has turned away from the line (${h0.toFixed(0)}° to ${s.hdg.toFixed(0)}°)`);
  for (const i of [0, 1, 2]) await pick(p.locator('.schecks button').nth(i)); await p.click('#scheck'); ok(/Those three/.test(await p.locator('#sfb').textContent()), 'runway, wind and fuel are the three worth checking'); await shot('pjr-14-arrival-check'); await p.click('#sgo');

  // ---------- arrival ----------
  ok((await fly()) === 'narrow-runway', 'final: the narrow runway'); await held('final'); await shot('pjr-15-final', 2500); await answer(); await go();
  ok((await fly()) === 'short-final', 'short final: the go-around decision'); await held('short final'); await answer(); await go();
  ok((await fly()) === null, 'the flight runs to the end'); await p.waitForSelector('#fend:not([hidden])');
  let deb = await p.locator('#fend').textContent();
  ok(/Diverted at the decision point/.test(deb) && /Go, with a way out/.test(deb) && /in clear air, with fuel to spare/.test(deb), 'the debrief describes the flight that was flown: way out planned, diverted at the decision point');
  ok(await p.locator('#fend .fsum li').count() === 9 && /5 of 6/.test(deb), 'it lists every decision of the flight and the score');
  await shot('pjr-16-debrief');
  await p.locator('#fend .fsum [data-study=reassess]').first().click(); await p.waitForSelector('#jstudy .jcard[data-card=reassess]');
  ok((await p.locator('#jstudy h1').textContent()) === 'Reassessing in flight', 'a debrief row opens the study card of the same name'); await p.click('#jret'); ok(await p.locator('#fend').isVisible(), 'and Study returns to the debrief');

  // ---------- replay the en-route decision: press on ----------
  await p.click('#fredo'); await p.waitForFunction(() => __flight.F.mode === 'flying' && !__flight.runner.st.paused, null, { timeout: 30000 });
  s = await state(); ok(s.t < (await M('enroute.decision')) && s.sc.enroute === null && s.sc.plan === 'revised', 'Replay puts the airplane back before the decision point, with the ground plan kept');
  ok((await fly(4)) === 'storm-update', 'the update arrives again'); await readTabs(); await pick(p.locator('#sp-upd .jhot').nth(0)); await p.click('#snext');
  await pick('[data-go=cont]'); await p.click('#sgo');
  ok((await fly(4)) === 'storm-late', 'pressing on leads to a second, later decision'); s = await held('late decision');
  ok(s.near > 0.95 && s.storm > 1.8 && s.gloom > 0.9, `the line has closed in, the light has gone and the air is rougher (near ${s.near.toFixed(2)}, level ${s.storm.toFixed(2)})`); await shot('pjr-17-late-decision', 2500);
  await pick('[data-l=push]'); ok(/takes the decision out of your hands/.test(await p.locator('#sfb').textContent()), 'pressing on again: the flight says plainly that it turns for you'); await p.click('#sgo');
  ok((await fly()) === 'arrival-check', 'the late turn reaches the same arrival check'); for (const i of [0, 1, 3]) await pick(p.locator('.schecks button').nth(i)); await p.click('#scheck'); ok(/Not quite/.test(await p.locator('#sfb').textContent()), 'a wrong pick is explained against the three'); await p.click('#sgo');
  await fly(); await answer(); await go(); await fly(); await answer(); await go(); await fly(); await p.waitForSelector('#fend:not([hidden])');
  deb = await p.locator('#fend').textContent();
  ok(/Continued/.test(deb) && /pressed on until the flight turned for you/.test(deb) && /less margin than it needed/.test(deb), 'the second debrief describes the second flight: continued, then turned late');
  await shot('pjr-18-debrief-late');
  const log = await p.evaluate(() => JSON.parse(localStorage.getItem('aviation-academy-pjr-flight')));
  ok(log.flights === 2 && /pressed on/.test(log.last), 'both flights are recorded for the start screen');
  await p.click('#fhome'); ok(await p.locator('#jstart').isVisible() && (await p.locator('#jgo-fly').textContent()) === 'Back to the debrief' && await p.locator('#jrestart').isVisible(), 'Done returns to the two ways in, with Restart the flight offered');
  ok(errs.length === 0, 'no page errors'); const fail = res.filter((r) => r.startsWith('FAIL')).length; if (errs.length) console.log('page errors:\n' + errs.slice(0, 8).join('\n')); console.log(`\n${res.length - fail} passed, ${fail} failed`); await b.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
