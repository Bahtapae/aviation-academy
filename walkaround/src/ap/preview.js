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
  show({ step: stepLabel('On the ramp'), title: 'Find your airplane', html: `<p>You are in <b>${ME.short}</b>, a Cessna 172S, parked at <b>spot 6</b> on the main ramp of Aviationary Field. The spot numbers are painted on the ramp in front of each airplane.</p><p class="do">On the diagram, click spot 6.</p>` });
  await Promise.race([c.r.dead, new Promise((r) => { c.onSpot((n) => { if (n === 6) { c.onSpot(null); r(); } else fb(`That's spot ${n}. Count from the south end (the bottom of the diagram): spot 6 is the sixth.`, 'no'); }); })]);
  record('Found your spot', true); fb('Right: spot 6. The magenta arrow on the diagram is you from now on.', 'ok'); dg.mode(''); await sleep(1400); dg.zoom(null);
  setView('seat');

  // 2. ATIS
  tab('radio');
  show({ step: stepLabel('Before you talk'), title: 'Get the airport information (ATIS)', html: `<p>Before you call anyone, listen to the recorded airport information, the ATIS. Its frequency is in the airport's entry (the <b>Airport</b> tab, or press <kbd>I</kbd>).</p><p class="do">Set the ATIS frequency on a radio, make sure you are listening to that radio, and listen to the whole recording once.</p><p class="small">Radios: the big number is the ACTIVE frequency (the one you hear and talk on); the small one is STANDBY. Tune the standby with − and +, then press ⇄ to swap. The AUDIO panel picks which radios you hear (LISTEN) and which one your microphone uses (MIC).</p>` });
  await untilHeard(KHZ.atis, 'the ATIS (125.65)');
  fb('Listening to the ATIS… The words appear at the bottom of the 3D view as they are spoken.', 'hint');
  while (radio.atisRuns() < 1) { if (!radio.hears(KHZ.atis)) { await untilHeard(KHZ.atis, 'the ATIS (125.65)'); fb('Listening to the ATIS… It starts again from the top.', 'hint'); } await sleep(200); }
  show({ step: stepLabel('Before you talk'), title: 'What did the ATIS say?', html: `<p>Which information is current, and which runway is in use?</p><p class="small">The ATIS keeps playing while you listen. The words are in the Transcript tab too.</p>`,
    choices: [{ t: 'Information Kilo, runway 18' }, { t: 'Information Kilo, runway 9-27' }, { t: 'Information Charlie, runway 36' }, { t: 'There is no information code; runway 18' }] });
  for (let tries = 0; ; tries++) { const a = await wait(); if (a.choice === 0) { record('Read the ATIS', tries === 0); fb('Right. You will tell Ground "with information Kilo". Runway 18 means you take off heading south (180°).', 'ok'); break; } fb(['No: the hot spot is at runway 9-27, but the ATIS says "Runway one eight in use".', 'No. Listen again: the letter is Kilo and the runway is one eight.', 'There is: "information Kilo", said at the start and the end.'][a.choice - 1], 'no'); }
  await sleep(1800);

  // 3. listen on Ground before you talk
  show({ step: stepLabel('Before you talk'), title: 'Tune Ground and listen first', html: `<p>Ground controls the taxiways. Its frequency is in the airport's entry.</p><p class="do">Put Ground in an ACTIVE window and listen before you say anything. Once you have the ATIS you can stop listening to it (switch that radio off under LISTEN, or retune it).</p>` });
  await untilHeard(KHZ.gnd, 'Ground (121.7)');
  fb('Listening on Ground…', 'hint'); await sleep(900);
  for (const id of ['o1', 'g1', 'o2']) { await radio.transmit(LINES[id]); await sleep(500); }
  othGo(DO.hold, 6.5);
  // 4. initial call
  show({ step: stepLabel('Your first call'), title: 'Call Ground', html: composer('call', 'Now the frequency is quiet. Make your first call to Ground. A first call says <b>who you are calling</b>, <b>who you are</b> (full call sign), <b>where you are</b>, and <b>what you want</b>, and that you have the ATIS (AIM 4-2-3, 4-1-13).') });
  let callOk = false, missingAtis = false;
  for (let tries = 0; !callOk; tries++) {
    const msg = await bindComposer('call');
    const f = radio.micFreq(); const ln = myLine(msg.text, f, msg.pieces); const r = await radio.talk(ln);
    if (r.blocked) { show({ step: stepNow('Your first call'), title: 'Call Ground', html: composer('call', 'You talked over another transmission, so neither was heard. Listen until the frequency is quiet, then call again.') }); continue; }
    if (f !== KHZ.gnd) { show({ step: stepNow('Your first call'), title: 'Call Ground', html: composer('call', `Nobody answered. Your microphone is on ${radio.R.mic.toUpperCase()}, which is set to ${fmt(f)} (${esc(STATION(f) || 'nothing here')}). Ground is 121.7: put it in the active window of the radio your MIC uses, or switch MIC to the radio that has Ground.`) }); continue; }
    const ids = new Set(msg.ids); const lacks = [];
    if (ids.has('tower') && !ids.has('ground')) { await radio.transmit(LINES.gWho); lacks.push('You called the Tower, on the Ground frequency.'); }
    if (ids.has('csOther')) lacks.push('That is the other Cessna\'s call sign (One Two Seven), not yours (One Seven Two).');
    if (!ids.has('cs') && !ids.has('csOther')) { await radio.transmit(LINES.gWho); lacks.push(ids.has('csShort') ? 'On a first call you say your full call sign. Shorten it only after the controller does (AIM 4-2-4).' : 'Ground did not hear who is calling: say your full call sign.'); }
    if (lacks.length) { show({ step: stepNow('Your first call'), title: 'Call Ground again', html: composer('call', lacks.join(' ') + ' Try again.') }); continue; }
    if (!ids.has('ramp')) { await radio.transmit(LINES.gSayPos); show({ step: stepNow('Your first call'), title: 'Ground wants your position', html: composer('call', 'Ground asked where you are. On the ground, your position is part of the first call (AIM 4-2-3). Call again with your position.') }); continue; }
    if (!ids.has('ready')) { await radio.transmit(LINES.gGo); show({ step: stepNow('Your first call'), title: 'Ground said "go ahead"', html: composer('call', 'Ground is waiting to hear what you want. Say it: you are ready to taxi.') }); continue; }
    missingAtis = !ids.has('kilo'); callOk = true; record('First call to Ground', tries === 0 && !missingAtis, missingAtis ? 'ATIS code missing' + (ids.has('numbers') ? ' ("with the numbers" is not the same as having the ATIS)' : '') : '');
  }
  const clr = missingAtis ? LINES.g2k : LINES.g2;
  await radio.transmit(clr);
  if (missingAtis) fb('Ground had to tell you the current information because your call did not say you have it. Say "with information Kilo" next time ("with the numbers" only means you have wind, runway and altimeter).', 'hint');
  await sleep(600);

  // 5. trace the route
  tab('diagram'); dg.clearRoute(); dg.mode('trace');
  show({ step: stepLabel('The clearance'), title: 'Trace your route on the diagram', html: `<p class="quote">“${esc(writtenOf(clr))}”</p><p class="do">Click the pieces of your route in order, starting where your airplane is (the ramp exit north of the FBO). Then click the bar where you must stop.</p><p class="small">Click the last piece again to take it back. The bars are the runway holding positions.</p>`, buttons: [{ id: 'check', t: 'Check my route', primary: true }, { id: 'replay', t: 'Replay the clearance' }, { id: 'reset', t: 'Start over' }] });
  c.onEdge((id) => { const r = dg.addEdge(id); if (!r.ok) fb(r.why, 'no'); else fb('', ''); });
  c.onHold((id) => { dg.setStop(id); });
  const GOOD = ['stub380', 'A:380-520', 'A:520-640', 'A:640-962'], STOP = 'hold:A:9/27:S';
  for (let tries = 0; ; ) {
    const a = await wait();
    if (a.button === 'replay') { replay(clr, ['hold', 'route', 'rwy']); continue; }
    if (a.button === 'reset') { dg.clearRoute(); fb('', ''); continue; }
    tries++; const rt = dg.route(), st = dg.stop();
    const crosses = rt.some((id) => /962-1038/.test(id)), viaC = rt.some((id) => /^C:/.test(id)), south = rt.some((id) => /A:330-380|A:8-330|A:-14-8/.test(id)), conn = rt.some((id) => /^A\d$/.test(id));
    if (rt.join() === GOOD.join() && st === STOP) { record('Traced the route and the stop', tries === 1); fb('Right: out of the ramp, north on Alpha, and stop at the runway 9-27 holding position on Alpha. That bar is where “hold short of runway two seven” puts you.', 'ok'); dg.highlight(-120, 962); break; }
    let why = '';
    if (crosses) why = 'Your route crosses runway 9-27. Ground said “hold short of runway two seven”: your clearance ends at the bar before it.';
    else if (viaC) why = 'Charlie was the other Cessna\'s route. Yours is “taxi via Alpha”.';
    else if (south) why = 'Runway 18 starts at the north end (you take off heading south), so you turn north on Alpha.';
    else if (conn) why = 'The A1 to A5 connectors lead onto runway 18-36. Ground did not clear you onto it.';
    else if (rt.join() !== GOOD.join()) why = 'Your route doesn\'t reach the hold-short point yet. Keep going north on Alpha until the bar before runway 9-27.';
    else if (st !== STOP) why = 'Your route is right. Now click the bar where you must stop: the holding position for runway 9-27 on Alpha (the one on your route, south of the runway).';
    fb(why + (st !== STOP && rt.join() === GOOD.join() ? '' : ' Listen again:'), 'no');
    // the replay plays while the student fixes the route: awaiting it would drop a click on Check made during it
    if (!(st !== STOP && rt.join() === GOOD.join())) { dg.highlight(-120, 962); replay(clr, ['hold']); }
  }
  c.onEdge(null); c.onHold(null); dg.mode(''); await sleep(1200);

  // 6. readback
  show({ step: stepLabel('The clearance'), title: 'Read back the clearance', html: composer('readback', 'Read back the parts the controller needs to hear, and end with your call sign. AIM 4-3-18: always read back the runway assignment and any instruction to hold short of a runway.') });
  for (let tries = 0; ; tries++) {
    const msg = await bindComposer('readback'); const f = radio.micFreq(); const ln = myLine(msg.text, f, msg.pieces); await radio.talk(ln);
    if (f !== KHZ.gnd) { show({ step: stepNow('The clearance'), title: 'Read back the clearance', html: composer('readback', `Nobody heard that: your microphone is on ${fmt(f)}. Ground is 121.7.`) }); continue; }
    const ids = new Set(msg.ids);
    if (ids.has('cross27') || ids.has('viaC') || ids.has('csOther')) { await radio.transmit(LINES.gWrong); show({ step: stepNow('The clearance'), title: 'Ground corrected you', html: composer('readback', (ids.has('csOther') ? 'You read it back with the other Cessna\'s call sign. ' : '') + (ids.has('cross27') ? 'You were not cleared to cross runway 27; you were told to hold short of it. ' : '') + (ids.has('viaC') ? 'Charlie was the other airplane\'s route. ' : '') + 'Read it back again.') }); continue; }
    if (!ids.has('hold27')) {
      await radio.transmit(LINES.gReadHold); dg.highlight(-120, 962); tab('diagram');
      show({ step: stepNow('The clearance'), title: 'Read back the hold-short instruction', html: `<p>The controller must hear you read back every hold-short instruction (AIM 4-3-18). Here is the sentence again; the hold-short point is pulsing on the diagram.</p>` + composer('readback', 'Read it back again.') });
      replay(clr, ['hold']); continue;   // not awaited: the new composer must take clicks while the sentence replays
    }
    if (!ids.has('cs')) { show({ step: stepNow('The clearance'), title: 'Add your call sign', html: composer('readback', 'End every readback with your call sign, so the controller knows who read it back. Try again.') }); continue; }
    if (!ids.has('rwy18')) { show({ step: stepNow('The clearance'), title: 'Add the runway', html: composer('readback', 'Read back the runway assignment too (AIM 4-3-18). Try again.') }); continue; }
    record('Read back the clearance', tries === 0, ids.has('viaA') ? '' : 'route not read back (good practice, not required)'); break;
  }
  fb('Good readback. Ground stays quiet: a correct readback needs no answer.', 'ok'); await sleep(1500);

  // 7. taxi to the ramp exit: which way?
  tab('diagram'); dg.highlight(null); othGo(DO.hold, Math.max(6.5, (DO.hold - oth) / 40));
  show({ step: stepLabel('Taxi'), title: 'Taxiing…', html: '<p>Your airplane taxis on its own between decision points. Look around with the arrow keys or by dragging the view; <kbd>C</kbd> looks ahead again.</p>' });
  await taxiTo(D.exit);
  show({ step: stepNow('Taxi'), title: 'Which way on Alpha?', html: `<p>You are at the edge of the ramp. The yellow solid-and-dashed line in front of you is the <b>non-movement area boundary</b>: past it you are on the taxiways that Ground controls.</p><p class="quote">“${esc(writtenOf(clr))}”</p><p>Which way do you turn onto Alpha?</p>`, choices: [{ t: 'Left (north)' }, { t: 'Right (south)' }] });
  { const a = await wait(); record('Turn onto Alpha', a.choice === 0); fb(a.choice === 0 ? 'Right. Runway 18 is used heading south, so its start is at the north end of the airport.' : 'No: south takes you to the runway 36 end. Runway 18 is used heading 180° (south), so you start from its north end: turn left. Continuing left.', a.choice === 0 ? 'ok' : 'no'); await cont(); }
  show({ step: stepNow('Taxi'), title: 'Taxiing north on Alpha…', html: '<p>Watch the signs and the paint go by.</p>' });
  await taxiTo(D.ac);

  // 8. the A/C intersection
  S.look(-48, -4);
  show({ step: stepLabel('Taxi'), title: 'The intersection with Charlie', html: `<p>The other Cessna turned left here, onto Charlie. Your view is turned to the left, toward the sign array: <b>yellow</b> signs with arrows say which way other taxiways go; the <b>black</b> sign with a yellow letter says which taxiway you are on.</p><p>Where do you go?</p>`, choices: [{ t: 'Left onto Charlie, following the other Cessna' }, { t: 'Straight ahead, staying on Alpha' }, { t: 'Right onto A3' }] });
  { const a = await wait(); record('Stayed on your route at the intersection', a.choice === 1);
    fb(a.choice === 1 ? 'Right. The black sign says you are on A, and your clearance is “taxi via Alpha”. The other airplane had a different route; never follow another airplane instead of your own clearance.' : a.choice === 0 ? 'No: Charlie was the other Cessna\'s route. Yours is “taxi via Alpha”. The black “A” sign says you are on Alpha, and you stay on it. Continuing straight.' : 'No: A3 leads onto runway 18-36, and you were not cleared onto it. Continuing straight on Alpha.', a.choice === 1 ? 'ok' : 'no'); await cont(); }
  S.look(0, -4);
  show({ step: stepNow('Taxi'), title: 'Taxiing north on Alpha…', html: '<p>Runway 9-27 is ahead. Your clearance ends before it.</p>' });
  await taxiTo(D.creep);

  // 9. stop at the hold-short point
  S.look(0, -6);
  show({ step: stepLabel('Hold short'), title: 'Stop at the hold-short point', html: `<p>You are creeping forward at a walking pace. Watch the paint and the signs.</p><p class="do">Press <b>Stop</b> (or <kbd>Space</kbd>) where you must stop for “hold short of runway two seven”.</p><p class="small">From the seat, the pavement just ahead of the nose is hidden: the lines disappear under the cowling before the nose reaches them.</p>`, buttons: [{ id: 'stop', t: 'Stop', primary: true }] });
  let stopped = false; wait().then(() => { stopped = true; }, () => {});
  // the creep is at walking pace whatever the "Faster" button says (rdt is the real time step)
  await Promise.race([c.r.dead, new Promise((resolve) => { moving = (dt, rdt) => { if (stopped || own >= D.hold + 12) { moving = null; resolve(); return; } own += 2.0 * rdt; placeOwn(); }; })]);
  c.drop();
  { const noseY = OWN.at(own).y, early = 962 - noseY; const ok = noseY <= 962.0; let note = '';
    if (!ok) note = `Your nose went ${(noseY - 962).toFixed(1)} m past the solid lines: that is over the holding position, a runway incursion if the runway is in use.`;
    else if (early > 25) note = `You stopped ${early.toFixed(0)} m before the lines. Legal, but too far back: stop just before the solid lines, so the airplanes behind you can move up.`;
    else note = `You stopped ${early.toFixed(1)} m before the solid lines. Good.`;
    record('Stopped at the hold-short point', ok && early <= 25, note);
    setView('shot', 'holdout');
    show({ step: stepNow('Hold short'), title: ok ? 'Where you stopped' : 'You crossed the hold line', html: `<p>${esc(note)}</p><p>The <b>holding position marking</b> is four yellow lines: two solid, two dashed. The <b>solid lines are on your side</b>: you stop before them. The red sign <b>9-27</b> on your left is the runway you must not enter; the black <b>A</b> sign says you are on Alpha. On this taxiway the same <b>9-27</b> is also painted in red on the pavement.</p>`, buttons: [{ id: 'ok', t: 'Back to the seat', primary: true }] });
    if (!ok) { dg.highlight(-120, 962); replay(clr, ['hold']); }
    await wait();
    if (!ok) { own = D.hold - 2.2; placeOwn(); }
    setView('seat'); S.look(0, -4); dg.highlight(null); }

  // 10. the similar call sign
  // make sure the other Cessna is at its hold point
  if (oth < DO.hold) { oth = DO.hold; placeOth(); } othV = 0;
  show({ step: stepLabel('Holding short'), title: 'Holding short of runway 27', html: '<p>You are holding short. Keep listening.</p>' });
  await sleep(1800);
  await radio.transmit(LINES.g3);
  show({ step: stepNow('Holding short'), title: 'Who was that for?', html: `<p class="quote">“${esc(textOf(LINES.g3))}”</p><p>What do you do?</p>`, choices: [{ t: 'Cross runway 27 now: that was my clearance' }, { t: 'Keep holding short: that was for another airplane' }, { t: 'Keep holding short and ask Ground to verify' }] });
  { const a = await wait();
    if (a.choice === 0) {
      record('Recognised a clearance for a similar call sign', false, 'took the other airplane\'s clearance');
      fb('Stop. Listen to the call sign: “One <b>Two Seven</b> Alpha Victor”. Yours is “One <b>Seven Two</b> Alpha Victor”. You would have crossed a runway without a clearance, at the same time as the other airplane crosses. The airplane at Charlie, on your left, is the one cleared.', 'no');
      await radio.transmit(LINES.gStop); S.look(-88, -2); await c.replay(LINES.g3, ['cs']);
    } else if (a.choice === 2) {
      record('Recognised a clearance for a similar call sign', true, 'asked to verify');
      fb('Good: when in doubt, hold your position and ask. AIM 4-2-4: “VERIFY CLEARANCE FOR (your complete call sign)”.', 'ok');
      const v = myLine(`Aviationary Ground, ${ME.cs}, verify clearance for ${ME.cs}`, radio.micFreq()); await radio.talk(v); await radio.transmit(LINES.gVerify);
    } else { record('Recognised a clearance for a similar call sign', true); fb('Right. The call sign was One <b>Two Seven</b> Alpha Victor, the Cessna holding at Charlie on your left. Yours is One <b>Seven Two</b>. You keep holding.', 'ok'); S.look(-88, -2); }
    await cont(); }
  await radio.transmit(LINES.o3); othGo(DO.end, 6); await sleep(1500);
  show({ step: stepNow('Holding short'), title: 'Watch the other Cessna cross', html: '<p>On your left, at Charlie, Cessna 127AV crosses runway 9-27. You are still holding short.</p>' });
  while (oth < DO.clear) await sleep(200);
  S.look(0, -4); await sleep(800);

  // 11. your crossing clearance
  await radio.transmit(LINES.g4);
  show({ step: stepLabel('Crossing'), title: 'This one is yours', html: `<p class="quote">“${esc(textOf(LINES.g4))}”</p>` + composer('cross', 'Read back the crossing clearance with your call sign (AIM 4-3-18 asks you to read back any clearance to enter a runway; crossing puts you on it).') });
  for (let tries = 0; ; tries++) {
    const msg = await bindComposer('cross'); const f = radio.micFreq(); const ln = myLine(msg.text, f, msg.pieces); await radio.talk(ln); const ids = new Set(msg.ids);
    if (f !== KHZ.gnd) { show({ step: stepNow('Crossing'), title: 'Read back the crossing', html: composer('cross', `Nobody heard that: your microphone is on ${fmt(f)}.`) }); continue; }
    if (ids.has('crossC') || ids.has('csOther') || !ids.has('crossA') || !ids.has('cs')) { show({ step: stepNow('Crossing'), title: 'Read back the crossing', html: composer('cross', (ids.has('crossC') ? 'You cross at Alpha (where you are), not Charlie. ' : '') + (ids.has('csOther') ? 'That is the other Cessna\'s call sign. ' : '') + (!ids.has('crossA') && !ids.has('crossC') ? 'Say the crossing: runway two seven at Alpha. ' : '') + (!ids.has('cs') && !ids.has('csOther') ? 'End with your call sign. ' : '') + 'Try again.') }); continue; }
    record('Read back the crossing clearance', tries === 0); break;
  }
  show({ step: stepNow('Crossing'), title: 'Crossing runway 9-27…', html: '<p>Look both ways along the runway as you cross. On the far side, the back of the sign array shows “A”: you are on Alpha again and clear of the runway once your whole airplane is past the holding position marking on that side.</p>' });
  await taxiTo(D.end, 6);

  // 12-13. connect the words, the diagram and the paint
  tab('diagram'); dg.zoom({ x: -150, y: 900 }); c.zoomBtn(true);
  const sum = results.map((r) => `<li class="${r.ok ? 'ok' : 'no'}">${r.ok ? '✓' : '✗'} ${esc(r.k)}${r.note ? ` <span>(${esc(r.note)})</span>` : ''}</li>`).join('');
  sn = steps - 1;
  show({ step: stepLabel('Debrief'), title: 'Words, diagram, paint: the same place', html: `<p>One instruction, three ways to find it:</p>
    <div class="trio"><button data-link="words"><b>The words</b><span>“…hold short of runway two seven.”</span></button><button data-link="dg"><b>The diagram</b><span>The bar on Alpha, south of runway 9-27</span></button><button data-link="paint"><b>The paint and signs</b><span>Solid lines on your side, red 9-27 sign</span></button></div>
    <p class="small">Press each one. Use Day / Dusk / Night above the 3D view to see the same place at night: the red sign glows, blue taxiway edge lights, and the flashing yellow runway guard lights at the hold line.</p>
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
