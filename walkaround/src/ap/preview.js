// Section 7: the taxi-and-radio warm-up (it was the Stage 1 preview). One fixed scenario at the FICTIONAL Aviationary
// Field: find your airplane, get the ATIS, listen, call Ground, trace the route, read back, taxi with stops at the
// decision points, stop at the hold-short point, hear a clearance for a similar call sign, cross when it is yours,
// then see how the words, the diagram and the paint fit together. It runs on the page's shared stage (ui.js) as one
// "run": everything it calls goes through the run's context `c`, so leaving it stops it.
import AP from './airports.json';
import { roundPath } from './path.js';
import { LINES, ME, KHZ, textOf, writtenOf } from './script.js';

const K = AP.KXYZ;
// ---- the two airplanes' taxi paths (nose positions), from the same layout as the model
const OWN = roundPath([[-195, 315], [-175, 315], [-175, 380], [-120, 380], [-120, 1080]], [12, 12, 11]);
const OTH = roundPath([[-172, 520], [-120, 520], [-120, 640], [-470, 640], [-470, 1250]], [11, 14, 20]);
const D = { exit: OWN.findGE('x', -149.5), ac: OWN.findGE('y', 600), creep: OWN.findGE('y', 912), hold: OWN.findGE('y', 962), end: OWN.findGE('y', 1066) };
const DO = { start: 0, hold: OTH.findGE('y', 960), clear: OTH.findGE('y', 1075), end: OTH.L };
const SHOTS = {
  ramp: { p: [-163, 293, 8], t: [-196, 314, 0.5], hfov: 56 },
  holdout: { p: [-101, 934, 9], t: [-120, 962, 0], hfov: 50 },
  holdsign: { p: [-124, 942, 4.0], t: [-129, 961, 0.4], hfov: 56 },
};

export async function preview(c) {
  const { S, radio, dg, $, $$, esc, fmt } = c;
  const show = c.show, fb = c.fb, wait = c.wait, cont = c.cont, tab = c.tab, setView = c.setView, sleep = c.sleep, composer = c.composer, bindComposer = c.bindComposer, myLine = c.myLine, untilHeard = c.untilHeard;
  const STATION = (f) => radio.stationOf(f);
  // a replay that plays while the student keeps working: not waited for, and silent if the run ends meanwhile
  const replay = (line, hi) => { c.replay(line, hi).catch(() => {}); };
  const results = [];
  c.setShots(SHOTS);

  // ---------------- motion ----------------
  let own = 0, oth = 0, othV = 0, othTo = 0, moving = null;
  const placeOwn = () => { const p = OWN.at(own); S.setPose(p); dg.setYou(p); if (c.zoomOn()) dg.zoom(p); };
  const placeOth = () => { const p = OTH.at(oth); S.setOther('n127av', { ...p, spin: true }); dg.setOther(p); };
  placeOwn(); placeOth(); setView('seat'); S.look(0, -4);
  Object.assign(window.__ap, { results, D, DO, OWN, OTH, pos: () => ({ own, oth }), done: false });
  // parked airplanes on the ramp (spots 2, 3, 5, 8), nose east like yours
  for (const n of [2, 3, 5, 8]) S.setOther('p' + n, { x: -195, y: K.spots.y0 + (n - 1) * K.spots.dy, hdg: 90 });
  // dt here is already multiplied by the "Faster" button
  c.tick((dt, t, rdt) => {
    if (othV > 0 && oth < othTo) { oth = Math.min(othTo, oth + othV * dt); placeOth(); }
    if (moving) moving(dt, rdt);
  });
  const taxiTo = (d, v = 7) => Promise.race([c.r.dead, new Promise((resolve) => { c.ff(true); moving = (dt) => { const step = v * dt; if (own + step >= d) { own = d; placeOwn(); moving = null; c.ff(false); resolve(); return; } own += step; placeOwn(); }; })]);
  const othGo = (to, v) => { othTo = to; othV = v; };

  // =====================================================================================================
  const steps = 13; let sn = 0; const stepLabel = (t) => `Step ${++sn} of ${steps} · ${t}`, stepNow = (t) => `Step ${sn} of ${steps} · ${t}`;
  const record = (k, ok, note) => results.push({ k, ok, note });
  $('#start').hidden = false;
  await Promise.race([c.r.dead, new Promise((r) => $('#go').addEventListener('click', r, { once: true }))]);
  radio.unlock(); $('#start').hidden = true;

  // 1. find your airplane
  tab('diagram'); setView('shot', 'ramp'); dg.mode('spots'); dg.zoom({ x: -230, y: 300 }, 0.42);
  show({ step: stepLabel('On the ramp'), title: 'Find your airplane', html: `<p>Your airplane is <b>${ME.short}</b>, a Cessna 172S. It is parked at spot 6 on the main ramp (the parking area) of Aviationary Field. Each parking spot has its number painted on the ramp.</p><p class="do">In the Diagram tab below, press spot 6.</p>` });
  await Promise.race([c.r.dead, new Promise((r) => { c.onSpot((n) => { if (n === 6) { c.onSpot(null); r(); } else fb(`<b>Not this one.</b> That is spot ${n}. The spots are numbered from 1 at the south end (the bottom of the diagram), so spot 6 is the sixth one up.`, 'no'); }); })]);
  record('Found your spot', true); fb('<b>Correct.</b> That is spot 6. From now on, the orange arrow on the diagram shows your airplane.', 'ok'); dg.mode(''); await sleep(1400); dg.zoom(null);
  setView('seat');

  // 2. ATIS
  tab('radio');
  show({ step: stepLabel('Before you talk'), title: 'Get the airport information (ATIS)', html: `<p>Before you call anyone, listen to the <b>ATIS</b>. It is a recording, played over and over, of the weather, the runway in use and other notes. Each new recording gets a code letter. The ATIS frequency is in the Airport tab (press <kbd>I</kbd>).</p><p class="do">Put the ATIS frequency in the ACTIVE window of a radio, turn on LISTEN for that radio, and hear the whole recording once.</p><p class="small">On each radio (COM1, COM2), the big ACTIVE window is the frequency you hear and talk on. The small STANDBY window holds the next one: set it with − and +, then press ⇄ to swap the two. On the audio panel, LISTEN picks the radios you hear and MIC picks the radio you talk on.</p>` });
  await untilHeard(KHZ.atis, 'the ATIS (125.65)');
  fb('Listening to the ATIS… The words also appear at the bottom of the 3D view as they are spoken.', 'hint');
  while (radio.atisRuns() < 1) { if (!radio.hears(KHZ.atis)) { await untilHeard(KHZ.atis, 'the ATIS (125.65)'); fb('Listening to the ATIS again… Hear it through to the end once.', 'hint'); } await sleep(200); }
  show({ step: stepLabel('Before you talk'), title: 'What did the ATIS say?', html: `<p>You heard the whole ATIS. It keeps playing, and its words are also in the Transcript tab.</p><p class="do">Which code letter and which runway in use did the ATIS give?</p>`,
    choices: [{ t: 'Information Kilo, runway 18' }, { t: 'Information Kilo, runway 9-27' }, { t: 'Information Charlie, runway 36' }, { t: 'No code letter, runway 18' }], correct: 0 });
  for (let tries = 0; ; tries++) { const a = await wait(); if (a.choice === 0) { record('Read the ATIS', tries === 0); fb('<b>Correct.</b> The ATIS is information Kilo, and runway 18 is in use. On your first call you will tell Ground “with information Kilo”. Runway 18 points south (about 180°), so you take off heading south.', 'ok'); break; } fb(['<b>Not this one.</b> Runway 9-27 is in the ATIS only in the hot spot note. A hot spot is a place on the airport with a higher risk of collisions, where pilots need extra care. Listen for the runway “in use”. Try another answer.', '<b>Not this one.</b> Charlie is a taxiway in the hot spot note, and runway 36 is not in the ATIS. Listen for the word right after “information”, and for the runway “in use”. Try another answer.', '<b>Not this one.</b> Every ATIS has a code letter. This one says it right after “information”, at the start and at the end. Try another answer.'][a.choice - 1], 'no'); }
  await sleep(1800);

  // 3. listen on Ground before you talk
  show({ step: stepLabel('Before you talk'), title: 'Tune Ground and listen first', html: `<p>Ground is the controller for the taxiways: you need Ground’s permission to taxi. Its frequency is in the Airport tab (press <kbd>I</kbd>). Always listen before you talk, so you do not cut into someone else’s call.</p><p class="do">Put Ground’s frequency in the ACTIVE window of a radio, and turn on LISTEN for that radio.</p><p class="small">You have the ATIS now, so you can stop listening to it: under LISTEN, switch off the radio that plays it, or tune that radio to another frequency.</p>` });
  await untilHeard(KHZ.gnd, 'Ground (121.7)');
  fb('Listening on Ground…', 'hint'); await sleep(900);
  for (const id of ['o1', 'g1', 'o2']) { await radio.transmit(LINES[id]); await sleep(500); }
  othGo(DO.hold, 6.5);
  // 4. initial call
  show({ step: stepLabel('Your first call'), title: 'Call Ground', html: composer('call', 'You just heard another Cessna, N127AV, get its taxi clearance. The frequency is quiet now. Call Ground and ask to taxi. A first call says who you are calling, who you are (your full call sign), where you are, and what you want. It also says that you have the ATIS (AIM 4-2-3, 4-1-13). Build the call from the pieces below, then press Transmit.') });
  let callOk = false, missingAtis = false;
  for (let tries = 0; !callOk; tries++) {
    const msg = await bindComposer('call');
    const f = radio.micFreq(); const ln = myLine(msg.text, f, msg.pieces); const r = await radio.talk(ln);
    if (r.blocked) { show({ step: stepNow('Your first call'), title: 'Call Ground', html: composer('call', 'Your call went out at the same time as another one, so neither was heard. Listen until the frequency is quiet, then call Ground again.') }); continue; }
    if (f !== KHZ.gnd) { show({ step: stepNow('Your first call'), title: 'Call Ground', html: composer('call', `Nobody answered. Your MIC is on ${radio.R.mic.toUpperCase()}, and that radio is set to ${fmt(f)} (${esc(STATION(f) || 'no station')}). Ground is 121.7. Put 121.7 in the ACTIVE window of that radio, or press MIC on the radio that has Ground. Then call again.`) }); continue; }
    const ids = new Set(msg.ids); const lacks = [];
    if (ids.has('tower') && !ids.has('ground')) { await radio.transmit(LINES.gWho); lacks.push('You called the Tower, but this is the Ground frequency.'); }
    if (ids.has('csOther')) lacks.push('You used the other Cessna’s call sign (One Two Seven). Yours is One Seven Two.');
    if (!ids.has('cs') && !ids.has('csOther')) { await radio.transmit(LINES.gWho); lacks.push(ids.has('csShort') ? 'On a first call, say your full call sign. Use the short form only after the controller uses it (AIM 4-2-4).' : 'Ground could not tell who was calling. Say your full call sign.'); }
    if (lacks.length) { show({ step: stepNow('Your first call'), title: 'Call Ground again', html: composer('call', lacks.join(' ') + ' Try again.') }); continue; }
    if (!ids.has('ramp')) { await radio.transmit(LINES.gSayPos); show({ step: stepNow('Your first call'), title: 'Ground wants your position', html: composer('call', 'Ground asked where you are. On the ground, your first call includes where you are (AIM 4-2-3). Call again with your position.') }); continue; }
    if (!ids.has('ready')) { await radio.transmit(LINES.gGo); show({ step: stepNow('Your first call'), title: 'Ground said “go ahead”', html: composer('call', '“Go ahead” means Ground is waiting for your request. Call again and say what you want: you are ready to taxi.') }); continue; }
    missingAtis = !ids.has('kilo'); callOk = true; record('First call to Ground', tries === 0 && !missingAtis, missingAtis ? 'ATIS code missing' + (ids.has('numbers') ? ' (“with the numbers” is not the same as having the ATIS)' : '') : '');
  }
  const clr = missingAtis ? LINES.g2k : LINES.g2;
  await radio.transmit(clr);
  if (missingAtis) fb('Your call did not say that you have the ATIS, so Ground read you the current information. Next time, say “with information Kilo”. (“With the numbers” only means you have the wind, runway and altimeter.)', 'hint');
  await sleep(600);

  // 5. trace the route
  tab('diagram'); dg.clearRoute(); dg.mode('trace');
  show({ step: stepLabel('The clearance'), title: 'Trace your route on the diagram', html: `<p>Ground gave you this taxi clearance (your permission to taxi, and the route):</p><p class="quote">“${esc(writtenOf(clr))}”</p><p class="do">In the Diagram tab below, press the pieces of your route in order, starting at your airplane (the orange arrow). Then press the red bar where you must stop.</p><p class="small">The short red bars across the taxiways are the runway holding positions: the places where you stop before a runway. Press the last piece again to take it back. When you are done, press Check my route.</p>`, buttons: [{ id: 'check', t: 'Check my route', primary: true }, { id: 'replay', t: 'Replay the clearance' }, { id: 'reset', t: 'Start over' }] });
  c.onEdge((id) => { const r = dg.addEdge(id); if (!r.ok) fb(r.why, 'no'); else fb('', ''); });
  c.onHold((id) => { dg.setStop(id); });
  const GOOD = ['stub380', 'A:380-520', 'A:520-640', 'A:640-962'], STOP = 'hold:A:9/27:S';
  for (let tries = 0; ; ) {
    const a = await wait();
    if (a.button === 'replay') { replay(clr, ['hold', 'route', 'rwy']); continue; }
    if (a.button === 'reset') { dg.clearRoute(); fb('', ''); continue; }
    tries++; const rt = dg.route(), st = dg.stop();
    const crosses = rt.some((id) => /962-1038/.test(id)), viaC = rt.some((id) => /^C:/.test(id)), south = rt.some((id) => /A:330-380|A:8-330|A:-14-8/.test(id)), conn = rt.some((id) => /^A\d$/.test(id));
    if (rt.join() === GOOD.join() && st === STOP) { record('Traced the route and the stop', tries === 1); fb('<b>Correct.</b> Out of the ramp, north on Alpha, and stop at the runway 9-27 holding position on Alpha. That bar is where “hold short of runway two seven” puts you.', 'ok'); dg.highlight(-120, 962); break; }
    let why = '';
    if (crosses) why = 'Your route crosses runway 9-27. Ground said “hold short of runway two seven”: your clearance ends at the bar before that runway.';
    else if (viaC) why = 'Charlie was the other Cessna’s route. Yours is “taxi via Alpha”.';
    else if (south) why = 'Runway 18 starts at the north end of the airport (you take off heading south), so you turn north on Alpha.';
    else if (conn) why = 'The connectors A1 to A5 lead onto runway 18-36. Ground did not clear you onto that runway.';
    else if (rt.join() !== GOOD.join()) why = 'Your route does not reach the place to stop yet. Keep going north on Alpha until the bar before runway 9-27.';
    else if (st !== STOP) why = 'Your route is correct, but the stop is not. Press the red bar where you must stop: the holding position for runway 9-27 on Alpha (on your route, south of the runway).';
    fb('<b>Not this one.</b> ' + why + (st !== STOP && rt.join() === GOOD.join() ? '' : ' Listen to the clearance again.'), 'no');
    // the replay plays while the student fixes the route: awaiting it would drop a click on Check made during it
    if (!(st !== STOP && rt.join() === GOOD.join())) { dg.highlight(-120, 962); replay(clr, ['hold']); }
  }
  c.onEdge(null); c.onHold(null); dg.mode(''); await sleep(1200);

  // 6. readback
  show({ step: stepLabel('The clearance'), title: 'Read back the clearance', html: composer('readback', 'Read the clearance back to Ground, so the controller can check what you heard. Always read back the runway and any instruction to hold short of a runway (AIM 4-3-18). End with your call sign.') });
  for (let tries = 0; ; tries++) {
    const msg = await bindComposer('readback'); const f = radio.micFreq(); const ln = myLine(msg.text, f, msg.pieces); await radio.talk(ln);
    if (f !== KHZ.gnd) { show({ step: stepNow('The clearance'), title: 'Read back the clearance', html: composer('readback', `Nobody heard that. The radio your MIC uses is set to ${fmt(f)}, and Ground is 121.7. Fix the radio, then read back again.`) }); continue; }
    const ids = new Set(msg.ids);
    if (ids.has('cross27') || ids.has('viaC') || ids.has('csOther')) { await radio.transmit(LINES.gWrong); show({ step: stepNow('The clearance'), title: 'Ground corrected you', html: composer('readback', 'Ground said “negative”: your readback was wrong. ' + (ids.has('csOther') ? 'You used the other Cessna’s call sign. ' : '') + (ids.has('cross27') ? 'You were not cleared to cross runway 27; you were told to hold short of it. ' : '') + (ids.has('viaC') ? 'Charlie was the other airplane’s route. ' : '') + 'Read it back again.') }); continue; }
    if (!ids.has('hold27')) {
      await radio.transmit(LINES.gReadHold); dg.highlight(-120, 962); tab('diagram');
      show({ step: stepNow('The clearance'), title: 'Read back the hold-short instruction', html: `<p>Ground asked you to read back the hold-short instruction. You must read back every instruction to hold short of a runway (AIM 4-3-18). The clearance plays again, and the place to stop pulses in the Diagram tab.</p>` + composer('readback', 'Read back the clearance again, this time with the hold-short instruction.') });
      replay(clr, ['hold']); continue;   // not awaited: the new composer must take clicks while the sentence replays
    }
    if (!ids.has('cs')) { show({ step: stepNow('The clearance'), title: 'Add your call sign', html: composer('readback', 'End every readback with your call sign, so the controller knows who read it back. Try again.') }); continue; }
    if (!ids.has('rwy18')) { show({ step: stepNow('The clearance'), title: 'Add the runway', html: composer('readback', 'Your readback needs the runway assignment too (AIM 4-3-18). Try again.') }); continue; }
    record('Read back the clearance', tries === 0, ids.has('viaA') ? '' : 'route not read back (good practice, not required)'); break;
  }
  fb('<b>Correct.</b> Good readback. Ground stays quiet: a correct readback needs no reply.', 'ok'); await sleep(1500);

  // 7. taxi to the ramp exit: which way?
  tab('diagram'); dg.highlight(null); othGo(DO.hold, Math.max(6.5, (DO.hold - oth) / 40));
  show({ step: stepLabel('Taxi'), title: 'Taxiing…', html: '<p>Your airplane now taxis by itself. It stops wherever you have to decide something. To look around, use the arrow keys or drag the view. Press <kbd>C</kbd> to look ahead again.</p>' });
  await taxiTo(D.exit);
  show({ step: stepNow('Taxi'), title: 'Which way on Alpha?', html: `<p>You are at the edge of the ramp, about to turn onto taxiway Alpha. The two yellow lines in front of you, one solid and one dashed, mark the edge of the <b>movement area</b> (the taxiways and runways that Ground and Tower control). Past it, Ground controls where you go. Your clearance:</p><p class="quote">“${esc(writtenOf(clr))}”</p><p class="do">Which way do you turn onto Alpha?</p>`, choices: [{ t: 'Left, toward the north' }, { t: 'Right, toward the south' }], correct: 0 });
  { const a = await wait(); record('Turn onto Alpha', a.choice === 0); fb(a.choice === 0 ? '<b>Correct.</b> Runway 18 points south (180°), so you take off from its north end. You turn left, toward the north end of the airport.' : '<b>Not this one.</b> South takes you to the runway 36 end. Runway 18 points south (180°), so you take off from its north end. Your airplane turns left now.', a.choice === 0 ? 'ok' : 'no'); await cont(); }
  show({ step: stepNow('Taxi'), title: 'Taxiing north on Alpha…', html: '<p>Watch the signs and the paint markings as you pass them.</p>' });
  await taxiTo(D.ac);

  // 8. the A/C intersection
  S.look(-48, -4);
  show({ step: stepLabel('Taxi'), title: 'The intersection with Charlie', html: `<p>You reach taxiway Charlie. The other Cessna turned left here. Your view now looks left, at the signs: the <b>black</b> sign with a yellow letter shows the taxiway you are on. The yellow signs with arrows show where other taxiways go.</p><p class="do">Which way do you taxi here?</p>`, choices: [{ t: 'Left onto Charlie, like the other Cessna' }, { t: 'Straight ahead, staying on Alpha' }, { t: 'Right onto taxiway A3' }], correct: 1 });
  { const a = await wait(); record('Stayed on your route at the intersection', a.choice === 1);
    fb(a.choice === 1 ? '<b>Correct.</b> The black sign says you are on Alpha, and your clearance says “taxi via Alpha”. The other airplane had its own route. Follow your own clearance, never another airplane.' : a.choice === 0 ? '<b>Not this one.</b> Charlie was the other Cessna’s route. Yours is “taxi via Alpha”, and the black “A” sign says you are on Alpha. Your airplane goes straight on.' : '<b>Not this one.</b> A3 leads onto runway 18-36, and you were not cleared onto it. Your airplane goes straight on along Alpha.', a.choice === 1 ? 'ok' : 'no'); await cont(); }
  S.look(0, -4);
  show({ step: stepNow('Taxi'), title: 'Taxiing north on Alpha…', html: '<p>Runway 9-27 is ahead. Your clearance ends before it.</p>' });
  await taxiTo(D.creep);

  // 9. stop at the hold-short point
  S.look(0, -6);
  show({ step: stepLabel('Hold short'), title: 'Stop at the hold-short point', html: `<p>You are rolling slowly, at walking speed, toward runway 9-27. Ground told you: “hold short of runway two seven”. So you must stop before the runway holding position: yellow lines painted across the taxiway, with a red sign beside them.</p><p class="do">Press Stop (or <kbd>Space</kbd>) when your nose is just before those yellow lines.</p><p class="small">From your seat you cannot see the pavement just in front of the nose: the lines disappear under the engine cowling before the nose reaches them.</p>`, buttons: [{ id: 'stop', t: 'Stop', primary: true }] });
  let stopped = false; wait().then(() => { stopped = true; }, () => {});
  // the creep is at walking pace whatever the "Faster" button says (rdt is the real time step)
  await Promise.race([c.r.dead, new Promise((resolve) => { moving = (dt, rdt) => { if (stopped || own >= D.hold + 12) { moving = null; resolve(); return; } own += 2.0 * rdt; placeOwn(); }; })]);
  c.drop();
  { const noseY = OWN.at(own).y, early = 962 - noseY; const ok = noseY <= 962.0; let note = '';
    if (!ok) note = `Your nose went ${(noseY - 962).toFixed(1)} m past the solid lines. That is over the holding position: a runway incursion, even if no other airplane is near.`;
    else if (early > 25) note = `You stopped ${early.toFixed(0)} m before the lines. That is allowed, but too far back. Stop just before the solid lines, so the airplanes behind you can move up.`;
    else note = `You stopped ${early.toFixed(1)} m before the solid lines. Good.`;
    record('Stopped at the hold-short point', ok && early <= 25, note);
    setView('shot', 'holdout');
    show({ step: stepNow('Hold short'), title: ok ? 'Where you stopped' : 'You crossed the hold line', html: `<p>${esc(note)}</p><p>The <b>holding position marking</b> is four yellow lines across the taxiway: two solid and two dashed. The solid lines are on your side, and you stop before them. The red “9-27” sign on your left names the runway you must not enter. The black “A” sign says you are on Alpha. On this taxiway, “9-27” is also painted in red on the pavement.</p>`, buttons: [{ id: 'ok', t: 'Back to the seat', primary: true }] });
    if (!ok) { dg.highlight(-120, 962); replay(clr, ['hold']); }
    await wait();
    if (!ok) { own = D.hold - 2.2; placeOwn(); }
    setView('seat'); S.look(0, -4); dg.highlight(null); }

  // 10. the similar call sign
  // make sure the other Cessna is at its hold point
  if (oth < DO.hold) { oth = DO.hold; placeOth(); } othV = 0;
  show({ step: stepLabel('Holding short'), title: 'Holding short of runway 27', html: '<p>You are holding short: stopped before the runway, waiting for permission to cross. Keep listening to Ground.</p>' });
  await sleep(1800);
  await radio.transmit(LINES.g3);
  show({ step: stepNow('Holding short'), title: 'Who was that for?', html: `<p>While you hold short, Ground says:</p><p class="quote">“${esc(textOf(LINES.g3))}”</p><p class="do">What do you do now?</p>`, choices: [{ t: 'Cross runway 27 now: that clearance is yours' }, { t: 'Keep holding short: that clearance is not yours' }, { t: 'Keep holding short and ask Ground to verify' }], correct: 1 });
  { const a = await wait();
    if (a.choice === 0) {
      record('Recognised a clearance for a similar call sign', false, 'took the other airplane’s clearance');
      fb('<b>Not this one.</b> Listen to the call sign: “One <b>Two Seven</b> Alpha Victor”. Yours is “One <b>Seven Two</b> Alpha Victor”. You would have crossed a runway without a clearance, at the same time as the other airplane. The airplane cleared is the one holding at Charlie, on your left.', 'no');
      await radio.transmit(LINES.gStop); S.look(-88, -2); await c.replay(LINES.g3, ['cs']);
    } else if (a.choice === 2) {
      record('Recognised a clearance for a similar call sign', true, 'asked to verify');
      fb('<b>Correct.</b> When in doubt, stay where you are and ask. AIM 4-2-4 gives the words: “VERIFY CLEARANCE FOR (your complete call sign)”.', 'ok');
      const v = myLine(`Aviationary Ground, ${ME.cs}, verify clearance for ${ME.cs}`, radio.micFreq()); await radio.talk(v); await radio.transmit(LINES.gVerify);
    } else { record('Recognised a clearance for a similar call sign', true); fb('<b>Correct.</b> The call sign was One <b>Two Seven</b> Alpha Victor: the Cessna holding at Charlie, on your left. Yours is One <b>Seven Two</b>, so you keep holding.', 'ok'); S.look(-88, -2); }
    await cont(); }
  await radio.transmit(LINES.o3); othGo(DO.end, 6); await sleep(1500);
  show({ step: stepNow('Holding short'), title: 'Watch the other Cessna cross', html: '<p>On your left, at Charlie, the other Cessna (N127AV) crosses runway 9-27. You are still holding short.</p>' });
  while (oth < DO.clear) await sleep(200);
  S.look(0, -4); await sleep(800);

  // 11. your crossing clearance
  await radio.transmit(LINES.g4);
  show({ step: stepLabel('Crossing'), title: 'This one is yours', html: `<p>Now Ground calls you, with your own call sign:</p><p class="quote">“${esc(textOf(LINES.g4))}”</p>` + composer('cross', 'Read this crossing clearance back to Ground: say the crossing instruction, then your call sign. You read back every clearance to enter a runway, and crossing puts you on one (AIM 4-3-18).') });
  for (let tries = 0; ; tries++) {
    const msg = await bindComposer('cross'); const f = radio.micFreq(); const ln = myLine(msg.text, f, msg.pieces); await radio.talk(ln); const ids = new Set(msg.ids);
    if (f !== KHZ.gnd) { show({ step: stepNow('Crossing'), title: 'Read back the crossing', html: composer('cross', `Nobody heard that. The radio your MIC uses is set to ${fmt(f)}, and Ground is 121.7.`) }); continue; }
    if (ids.has('crossC') || ids.has('csOther') || !ids.has('crossA') || !ids.has('cs')) { show({ step: stepNow('Crossing'), title: 'Read back the crossing', html: composer('cross', (ids.has('crossC') ? 'You cross at Alpha (where you are), not at Charlie. ' : '') + (ids.has('csOther') ? 'That is the other Cessna’s call sign. ' : '') + (!ids.has('crossA') && !ids.has('crossC') ? 'Say the crossing: runway two seven at Alpha. ' : '') + (!ids.has('cs') && !ids.has('csOther') ? 'End with your call sign. ' : '') + 'Try again.') }); continue; }
    record('Read back the crossing clearance', tries === 0); break;
  }
  show({ step: stepNow('Crossing'), title: 'Crossing runway 9-27…', html: '<p>Look both ways along the runway as you cross. On the far side, the back of the signs shows “A”: you are on Alpha again. You are clear of the runway once your whole airplane is past the holding position marking on that side.</p>' });
  await taxiTo(D.end, 6);

  // 12-13. connect the words, the diagram and the paint
  tab('diagram'); dg.zoom({ x: -150, y: 900 }); c.zoomBtn(true);
  const sum = results.map((r) => `<li class="${r.ok ? 'ok' : 'no'}">${r.ok ? '✓' : '✗'} ${esc(r.k)}${r.note ? ` <span>(${esc(r.note)})</span>` : ''}</li>`).join('');
  sn = steps - 1;
  show({ step: stepLabel('Debrief'), title: 'Words, diagram, paint: the same place', html: `<p>You can find the place where you hold short in three ways:</p>
    <div class="trio"><button data-link="words"><b>The words</b><span>“…hold short of runway two seven.”</span></button><button data-link="dg"><b>The diagram</b><span>The bar on Alpha, south of runway 9-27</span></button><button data-link="paint"><b>The paint and signs</b><span>Solid lines on your side, red 9-27 sign</span></button></div>
    <p class="small">Press each one to see it. Then press Night above the 3D view to see the same place in the dark. The red sign is lit, blue lights mark the taxiway edges, and yellow runway guard lights flash at the hold line.</p>
    <h3>Your run</h3><ul class="res">${sum}</ul>`, buttons: [{ id: 'study', t: 'Go to the Study activities', primary: true }, { id: 'again', t: 'Run the warm-up again' }] });
  // bound to the buttons' own box (replaced with the card's content), and safe after the run has ended
  $('.trio', c.card).addEventListener('click', (e) => {
    const b = e.target.closest('[data-link]'); if (!b || !c.r.alive) return; for (const x of $$('[data-link]', c.card)) x.classList.toggle('on', x === b);
    dg.highlight(-120, 962);
    if (b.dataset.link === 'words') { replay(clr, ['hold']); setView('shot', 'holdout'); }
    if (b.dataset.link === 'dg') { tab('diagram'); dg.showRoute(GOOD, STOP); }
    if (b.dataset.link === 'paint') { own = D.hold - 2.2; placeOwn(); setView('shot', 'holdsign'); }
  });
  window.__ap.done = true; document.body.dataset.done = '1';
  const a = await wait(); if (a.button === 'again') location.reload(); else location.hash = '#study';
}
