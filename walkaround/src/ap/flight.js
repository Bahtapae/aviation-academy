// Section 7, Stage 3: the flight. One continuous scenario from parking spot 6 at Aviationary Field (KXYZ, towered) to
// parked at Cedar Flats (KXYW, no tower). The student does the radio and the decisions; the page moves the airplane,
// and the airplane never moves while a decision is on the card. Two moments come from the radio itself: one where
// waiting is right (another airplane is cleared to land on your runway) and one where asking is best (a clipped call
// that could be for you or for N127AV). A wrong readback is answered with a correction and the airplane does not move
// until the readback is right. It ends with a debrief: for each moment, what was heard, what you did, and the cue.
// Both airports are FICTIONAL. The cruise between them is skipped, and the pattern is flown about three times faster
// than real (as in the Study), to keep the flight to about 25 minutes.
import { roundPath } from './path.js';
import { LINES, PIECES, ATIS, piecesInText } from './script.js';
import { T, PCS } from './lines2.js';
import { patternOf, makePath3, TPA } from './pattern.js';
import { K, W, parked, compass } from './util.js';
import { makeLesson } from './study.js';

const LN = { ...LINES, ...T };
// ---- KXYZ: your taxi (nose positions), the other Cessna's, the line-up, the takeoff, the Skylane landing on 18
const OWN = roundPath([[-195, 315], [-175, 315], [-175, 380], [-120, 380], [-120, 1516], [-42, 1516]], [12, 12, 11, 14]);
const D = { exit: OWN.findGE('x', -149.5), creep: OWN.findGE('y', 922), hold: OWN.findGE('y', 962), across: OWN.findGE('y', 1060), end: OWN.L };
const OTH = roundPath([[-172, 520], [-120, 520], [-120, 640], [-470, 640], [-470, 1250]], [11, 14, 20]);
const DO = { hold: OTH.findGE('y', 960), clear: OTH.findGE('y', 1075), end: OTH.L };
const LU = roundPath([[-42, 1516], [0, 1516], [0, 1380]], [16]);
const TO = makePath3([{ x: 0, y: 1490, z: 0 }, { x: 0, y: 1170, z: 0 }, { x: 0, y: 960, z: 16 }, { x: 0, y: 300, z: 105 }, { x: 0, y: -700, z: 230 }]);
const LANE = makePath3([{ x: 0, y: 4300, z: 205 }, { x: 0, y: 2700, z: 84 }, { x: 0, y: 1250, z: 0.2 }, { x: 0, y: 1200, z: 0 }, { x: 0, y: 690, z: 0 }, { x: -22, y: 650, z: 0 }, { x: -46, y: 640, z: 0 }]);
const DL = { far: 0, mid: LANE.near({ x: 0, y: 2700 }), end: LANE.L };
// ---- KXYW: runway 15, left traffic; the arrival along the 45 and round the pattern (as in the Study)
const P = patternOf(W, '15'), PL = P.places;
const ARR = makePath3([{ ...PL.entryFar }, { x: P.ABEAM.x, y: P.ABEAM.y, z: TPA }, ...P.pts.slice(P.legs.downwind + 1)]);
const DA = { d45: ARR.near(PL.entry45), abeam: ARR.near(P.ABEAM), base: ARR.near(PL.base) - 250, final: ARR.near(PL.final) - 120, end: ARR.L };
const GAP = DA.abeam + 650 - (DA.d45 - 900);   // how far the Skyhawk flies ahead of you, along the same track
const PARK = roundPath([[PL.clear.x, PL.clear.y], [172.5, -498.8], [-86.6, -50], [-128, -74]], [14, 14]);
const V = 150;   // metres a second around the pattern: about three times faster than real
// the calls you build: the pieces are the same as in the Study, so every one has a recorded voice
const SPEC = {
  call: { pieces: PIECES.call, parse: (t) => piecesInText('call', t), good: ['ground', 'cs', 'ramp', 'ready', 'kilo'] },
  readback: { pieces: PIECES.readback, parse: (t) => piecesInText('readback', t), good: ['rwy18', 'viaA', 'hold27', 'cs'] },
  cross: { pieces: PIECES.cross, parse: (t) => piecesInText('cross', t), good: ['crossA', 'cs'] },
};
const ctafSelf = (want, wrong = {}, missing) => (ids, msg) => {
  if (ids.has('twr')) return { why: 'Cedar Flats has no tower. On the CTAF you talk to the other pilots: begin with “Cedar Flats traffic”.' };
  if (!ids.has('traffic')) return { why: 'Begin with “Cedar Flats traffic”, so that every pilot on the frequency knows which airport you mean.' };
  if (!ids.has('cs')) return { why: 'Say who you are: your call sign.' };
  for (const k in wrong) if (ids.has(k)) return { why: wrong[k] };
  if (want && !ids.has(want)) return { why: missing };
  if (!ids.has('name') || (msg.pieces && msg.ids[msg.ids.length - 1] !== 'name')) return { why: 'End with the airport name: “…, Cedar Flats.”' };
  return null;
};
const ACTIVE = 'Say the runway number. “The active” means nothing to a pilot who does not know which runway is in use.';
const ADVISE = '“Any traffic in the area, please advise” is not a recognised phrase, and the FAA says not to use it.';

export async function flight(c, env) {
  const act = { id: 'flight', title: 'Flight', ap: 'KXYZ', parts: [{ k: 'own', ap: 'KXYZ', tod: 'day' }] };
  let phase = 'Before you start';
  const head = () => `<a class="back" href="#study">‹ Leave the flight</a><span class="an">Flight · Aviationary Field to Cedar Flats</span><b class="pk pk-own">${c.esc(phase)}</b>`;
  const L = makeLesson(c, act, 0, { head });
  const { S, radio, dg, bd, esc } = c;
  const DEB = [];   // the debrief: { k, heard, did, ok, cue }
  const rec = (k, ok, did, heard, cue) => { DEB.push({ k, ok: !!ok, did, heard: heard || '', cue }); window.__ap.flight.deb = DEB; };
  const say = (line) => line.parts.map((p) => p.t).join('');
  const quote = (line) => `<p class="quote">“${esc(say(line))}”</p>`;
  // a call you build: the first try is kept for the debrief; the airplane waits until the call is right
  async function call(title, intro, spec, judge, o) {
    let first = null; const r = await L.compose(title, intro, spec, async (ids, msg) => { if (first == null) first = msg.text; return judge(ids, msg); }, o);
    return { ...r, first, text: r.msg.text, ok: r.tries === 1 };
  }
  const didCall = (r) => (r.ok ? `“${r.text}”` : `First: “${r.first}”. Right after ${r.tries} calls: “${r.text}”`);
  async function choose(title, html, choices, ans, o = {}) { const r = await L.ask(title, html, choices, ans, o); return { ...r, did: choices[r.choice][0] }; }
  // movement between decisions only: every move is awaited before the next card asks anything
  let own = 0;
  const placeOwn = (d) => { own = d; L.pose(OWN.at(d)); };
  window.__ap.flight = { deb: DEB, pose: () => ({ ...S.pose }), D, phase: () => phase };

  await L.begin();
  parked(S); placeOwn(0); S.look(0, -4); c.banner('ON THE GROUND · Aviationary Field', 'gnd');
  radio.preset({ com1: { act: 121700, sby: 118300, vol: 0.8 }, com2: { act: 121500, sby: 125650, vol: 0.8 }, rx: { com1: true, com2: false }, mic: 'com1' });
  S.setOther('n127av', { ...OTH.at(0), spin: true }); dg.setOther(OTH.at(0));
  await L.info('From Aviationary Field to Cedar Flats', `<p>You are in Cessna <b>N172AV</b> at parking spot 6 on the main ramp of <b>Aviationary Field</b> (KXYZ), a fictional airport with a control tower. It is 10 AM, so the tower is open. You will fly to <b>Cedar Flats</b> (KXYW), a fictional airport without a tower, and park there.</p>
    <p><b>You do the radio and the decisions. The airplane moves by itself</b>, and it never moves while a question is waiting for you.</p>
    <ul><li>Aviationary: the ATIS, Ground, your route, the hold line, a runway crossing, Tower, the takeoff.</li><li>Cedar Flats: the weather, the runway, the other traffic, your calls, the landing, and the taxi to parking.</li></ul>
    <p class="small">Turn your sound on: the radio calls play aloud. Every word is also written under the 3D view and in the Transcript tab. The 20-minute cruise between the airports is skipped. About 25 minutes in all.</p>`, 'Start the flight');

  // ======================= Aviationary Field: the ATIS =======================
  phase = 'ATIS'; radio.setBroadcast(radio.atisLine);
  L.say('Get the ATIS', '<p>Before you call Ground, get the airport information: the ATIS, a recording played over and over.</p><p class="do">Put the ATIS frequency (125.65) in the ACTIVE window of COM2, and turn on LISTEN for COM2.</p><p class="small">COM2 has 125.65 in its STANDBY window. Frequencies are in the Airport tab (press <kbd>I</kbd>).</p>');
  await L.tune(125650, 'the ATIS (125.65)', true);
  c.fb('Listening to the ATIS… Hear it once through.', 'hint');
  await L.until(() => radio.atisRuns() >= 1, null, 9000, { hear: 125650 });
  radio.setRx('com2', false);
  rec('ATIS', true, 'Listened to it once through.', '“…information Kilo… Runway one eight in use…”', 'The code letter (Kilo) goes in your first call; runway 18 is in use.');

  // ======================= Ground: listen first, then call =======================
  phase = 'Ground';
  L.say('Listen on Ground first', '<p>You have information Kilo. The page has turned LISTEN off for COM2, so the ATIS no longer talks over Ground. COM1 is on Ground, 121.7.</p><p>Listen before you talk: someone else is on the frequency.</p>');
  for (const id of ['o1', 'g1', 'o2']) await L.hear(LN[id], 350);
  const cg = await call('Call Ground', 'The frequency is quiet now. Call Ground and ask to taxi. Say who you are calling, who you are (in full), where you are, what you want, and that you have the ATIS.', SPEC.call, (ids) => {
    if (ids.has('tower') && !ids.has('ground')) return { why: 'You called the Tower, but this is the Ground frequency. Ground gives the taxi clearance.', reply: LINES.gWho };
    if (ids.has('csOther')) return { why: 'That is the other Cessna’s call sign (One Two Seven). Yours is One Seven Two.' };
    if (!ids.has('cs')) return { why: ids.has('csShort') ? 'On a first call, say your full call sign. The short form is only used after the controller uses it (AIM 4-2-4).' : 'Ground could not tell who was calling. Say your full call sign.', reply: LINES.gWho };
    if (ids.has('takeoff')) return { why: 'At the ramp you ask Ground to taxi. You tell Tower you are ready for takeoff later, at the runway.' };
    if (!ids.has('ramp')) return { why: 'Ground needs to know where you are on the airport.', reply: LINES.gSayPos };
    if (!ids.has('ready')) return { why: '“Go ahead” means Ground is waiting for your request: say what you want.', reply: LINES.gGo };
    return null;
  }, { freq: 121700, freqName: 'Aviationary Ground' });
  const kilo = cg.ids.has('kilo'), clr = kilo ? LINES.g2 : LINES.g2k;
  rec('First call to Ground', cg.ok && kilo, didCall(cg) + (kilo ? '' : ' (no ATIS code: Ground read you the current information)'), '', 'Who you call, who you are, where you are, what you want, and “with information Kilo”.');
  L.say('Ground answers', '<p>Ground answers with your taxi clearance.</p>'); await L.hear(clr);

  // ---- trace the route, then read it back
  phase = 'Your route';
  const GOOD = ['stub380', 'A:380-520', 'A:520-640', 'A:640-962'], STOP = 'hold:A:9/27:S';
  const tr = await L.trace('Trace your route', `${quote(clr)}<p>Your airplane is at spot 6 on the main ramp. Use the Diagram tab below.</p>`, {
    good: [GOOD], stop: STOP, right: 'Out of the ramp, north on Alpha, and stop at the bar before runway 9-27: “hold short of runway two seven”.',
    why: (rt, st) => (rt.some((id) => /962-1038/.test(id)) ? 'Your route crosses runway 9-27, but Ground said “hold short of runway two seven”: your clearance ends at the bar before it.'
      : rt.some((id) => /^C:/.test(id)) ? 'Charlie was the other Cessna’s route. Yours is “taxi via Alpha”.'
        : rt.some((id) => /A:330-380|A:8-330|A:-14-8/.test(id)) ? 'Runway 18 starts at the north end of the airport, so you turn north on Alpha.'
          : rt.join() !== GOOD.join() ? 'Your route does not reach the place to stop yet. Go north on Alpha until the bar before runway 9-27.'
            : 'The route is right, but not the stop: press the bar on Alpha south of runway 9-27.'),
  }, {});
  rec('Tracing the route', tr.ok, tr.ok ? 'Traced Alpha to the bar before runway 9-27, first time.' : 'The first trace was not right; the page showed the route.', say(clr), '“taxi via Alpha, hold short of runway two seven”: your route ends at the bar before runway 9-27.');
  c.tab('radio');
  const rb = await call('Read back the clearance', 'Read the clearance back to Ground, so the controller can check what you heard. End with your call sign.', SPEC.readback, (ids) => {
    if (ids.has('csOther')) return { why: 'That call sign is not yours. Ground said “negative” and gave the clearance again.', reply: LINES.gWrong };
    if (ids.has('cross27')) return { why: 'You were not cleared to cross runway 27. Ground said “negative” and gave the clearance again.', reply: LINES.gWrong };
    if (ids.has('viaC')) return { why: 'Your route is Alpha, not Charlie. Ground said “negative” and gave the clearance again.', reply: LINES.gWrong };
    if (!ids.has('hold27')) return { why: 'An instruction to hold short of a runway must always be read back (AIM 4-3-18).', reply: LINES.gReadHold };
    if (!ids.has('rwy18')) return { why: 'Read back the runway assignment too: “runway one eight” (AIM 4-3-18).' };
    if (!ids.has('cs')) return { why: 'End the readback with your call sign, so Ground knows who read it back.' };
    return null;
  }, { freq: 121700, freqName: 'Aviationary Ground' });
  rec('Readback of the taxi clearance', rb.ok, didCall(rb) + (rb.ok ? '' : '. The airplane waited until it was right.'), say(clr), 'Always read back the runway and the hold-short instruction (“hold short of runway two seven”).');

  // ---- taxi to the hold line; you stop it yourself
  phase = 'Taxi';
  L.say('Taxiing…', '<p>Ground is quiet: a correct readback needs no answer. The airplane taxis out of the ramp and north on Alpha. Watch the signs as you pass them.</p>');
  // N127AV taxis at the same time, a little faster, so it is at its hold line before you reach yours
  L.bg(L.moveOther('n127av', OTH, 0, DO.hold, 1.15 * DO.hold / (D.creep / 7), { spin: true }));
  await L.move(OWN, 0, D.creep, 7);
  own = D.creep; S.setOther('n127av', { ...OTH.at(DO.hold), spin: true }); dg.setOther(OTH.at(DO.hold));
  phase = 'Hold short';
  await L.info('Runway 9-27 ahead', '<p>Runway 9-27 is just ahead, and your clearance ends before it. Next, the airplane rolls forward at walking pace. <b>You stop it</b>: press Stop when the airplane is where it must hold.</p><p class="small">Look at the yellow lines across the taxiway, and the red sign on the left.</p>', 'Roll forward');
  S.look(0, -7);
  c.show({ stepHtml: head(), title: 'Stop at the hold line', html: '<p class="do">Press Stop (or Space) when your airplane is where “hold short of runway two seven” puts it.</p>', buttons: [{ id: 'stop', t: 'Stop', primary: true }] });
  L.Q({ kind: 'stop', line: 962 });
  let stopped = false; c.wait().then(() => { stopped = true; }, () => {});
  await L.live(new Promise((res) => { const off = c.tick((dt, t, rdt) => { if (stopped || own >= D.hold + 10) { off(); res(); return; } placeOwn(Math.min(D.hold + 10, own + 2.0 * rdt)); }); }));
  c.drop();
  { const y = OWN.at(own).y, ok = y <= 962.0, short = 962 - y;
    const note = !ok ? `Your nose went ${(y - 962).toFixed(1)} m past the solid lines: over the holding position, a runway incursion even with nobody near.` : short > 25 ? `You stopped ${short.toFixed(0)} m before the solid lines: safe, but further back than needed.` : `You stopped ${short.toFixed(1)} m before the solid lines.`;
    rec('Stopping at the hold line', ok && short <= 25, note, '“hold short of runway two seven”', 'Stop behind the solid yellow lines: no part of the airplane past them (AIM 2-3-5).');
    c.setView('shot', { p: [-101, 934, 9], t: [-120, 962, 0], hfov: 50 });
    await L.info(ok ? 'Holding short of runway 27' : 'Over the hold line', `<p>${esc(note)}</p><p>The solid lines are on your side: you hold behind them. Runway guard lights flash beside the marking, and the red sign names the runway ahead.</p>${ok ? '' : '<p>The airplane is moved back behind the line.</p>'}`, 'Back to the seat');
    if (!ok) placeOwn(D.hold - 2.5);
    c.setView('seat'); S.look(-60, -2); }

  // ======================= the ask moment: a clipped call =======================
  phase = 'Holding short';
  L.say('Holding short', '<p>You hold short of runway 27. On your left, at Charlie, the other Cessna (N127AV) is holding short of the same runway. Keep listening.</p>');
  await c.sleep(1200); await L.hear(LN.gClip, 300);
  const ask = await choose('Was that for you?', `${quote(LN.gClip)}<p>The start of the call was cut off: you heard only “…Alpha Victor, cross runway two seven at…”. Your call sign ends in Alpha Victor. So does N127AV’s.</p><p class="do">What do you do?</p>`, [
    ['Cross runway 27 now: it said Alpha Victor', 'Two airplanes here end in “Alpha Victor”, and the place was cut off. Crossing on a guess is how runway incursions happen.'],
    ['Keep holding, and ask Ground: “verify clearance for Cessna One Seven Two Alpha Victor”', 'You do not know whom it was for, so you stay where you are and ask. The AIM gives these words for a call you are not sure was for you (AIM 4-2-4).'],
    ['Keep holding and say nothing: it was probably for the other Cessna', 'Holding is safe, but Ground may be waiting for you to cross, and you do not know. Ask.'],
    ['Ask N127AV on the frequency whom the call was for', 'Ask the controller, who gave the instruction, not another pilot.'],
  ], 1);
  if (ask.choice === 0) { await L.hear(LN.gStop, 300); }
  else if (ask.choice === 1) { await L.me(LN.mVerify, 300); await L.hear(LN.gVerify, 300); }
  rec('A clipped call', ask.ok, ask.did + (ask.choice === 0 ? ' Ground stopped you: it was for N127AV.' : ''), '“…Alpha Victor, cross runway two seven at…”', 'The call sign was cut off, and two airplanes end in “Alpha Victor”. Hold, and ask: “verify clearance for (your full call sign)”.');
  L.say('N127AV crosses', '<p>The other Cessna reads back its crossing clearance and crosses runway 27 at Charlie, on your left.</p>');
  await L.hear(LN.o3, 300); S.look(-88, -2);
  await L.moveOther('n127av', OTH, DO.hold, DO.clear, 7, { spin: true }); dg.setOther(OTH.at(DO.clear));
  S.setOther('n127av', { ...OTH.at(DO.end), spin: true }); dg.setOther(OTH.at(DO.end));   // on its way to the T-hangars
  S.look(0, -4); await c.sleep(600);

  // ---- your own crossing clearance
  phase = 'Crossing';
  await L.hear(LN.g4, 350);
  const cr = await call('Read back the crossing', `${quote(LN.g4)}<p>This one has your call sign. Read the crossing clearance back, and end with your call sign.</p>`, SPEC.cross, (ids) => {
    if (ids.has('csOther')) return { why: 'That is the other Cessna’s call sign. Ground repeated the clearance.', reply: LN.g4 };
    if (ids.has('crossC')) return { why: 'You cross at Alpha, where you are, not at Charlie. Ground repeated the clearance.', reply: LN.g4 };
    if (!ids.has('crossA')) return { why: 'Read back the crossing instruction: “cross runway two seven at Alpha”.' };
    if (!ids.has('cs')) return { why: 'End with your call sign.' };
    return null;
  }, { freq: 121700, freqName: 'Aviationary Ground' });
  rec('Readback of the crossing', cr.ok, didCall(cr), say(LN.g4), 'Your full call sign, then the crossing at Alpha. Read back every runway crossing clearance.');
  L.say('Crossing runway 27…', '<p>Look both ways along the runway as you cross. You are clear of it once the whole airplane is past the holding position marking on the far side.</p>');
  await L.move(OWN, own, D.end, 7); own = D.end;

  // ======================= the frequency change =======================
  phase = 'To the runway';
  L.say('At the end of Alpha', '<p>You have taxied to the end of Alpha and turned onto A5. The airplane stopped at the hold line for runway 18: your taxi clearance (“runway one eight, taxi via Alpha”) took you this far, and no further.</p>');
  S.look(-6, -4); await c.sleep(900); await L.hear(LN.gContactTwr, 300);
  const fc = await choose('Contact Tower', `${quote(LN.gContactTwr)}<p class="do">What does this let you do?</p>`, [
    ['Change to 118.3 and call Tower, staying behind the hold line', 'A frequency change only moves you to Tower. Entering the runway needs Tower’s own words: “line up and wait” or “cleared for takeoff”.'],
    ['Taxi onto runway 18, then call Tower', 'Changing frequency is not permission to enter a runway. Without Tower’s clearance you would be on the runway uninvited.'],
    ['Change to 118.3 and take off if nobody is on final', 'At an airport with an operating tower, you need a takeoff clearance. Your own look does not replace it.'],
    ['Stay on Ground until Ground says you may go', 'Ground has just handed you to Tower. Ground will not call you again.'],
  ], 0);
  rec('“Contact Tower”', fc.ok, fc.did, say(LN.gContactTwr), 'A frequency change is not a clearance onto the runway. You stay behind the hold line until Tower clears you.');

  phase = 'Tower';
  L.say('Change to Tower', '<p class="do">Put Tower’s frequency, 118.3, in the ACTIVE window of COM1 (the radio your MIC is on).</p><p class="small">COM1 has 118.3 in its STANDBY window: press ⇄.</p>');
  await L.until(() => radio.micFreq() === 118300 && radio.hears(118300), () => (radio.R.com1.sby === 118300 ? 'Press ⇄ on COM1 to make 118.3 active.' : 'Set 118.3 in the ACTIVE window of the radio your MIC is on, and keep LISTEN on for it.'), 6000, { hear: 118300, mic: 118300 });
  const rdy = await choose('Call Tower', '<p>You are on Tower’s frequency, holding short of runway 18 at A5, ready to go.</p><p class="do">Which call do you make?</p>', [
    ['“Aviationary Tower, Cessna One Seven Two Alpha Victor, holding short of runway one eight at Alpha Five, ready for takeoff.”', 'Who you call, who you are, where you are, and what you want.'],
    ['“Aviationary Ground, Cessna One Seven Two Alpha Victor, ready for takeoff.”', 'You are now calling Tower, not Ground, and Tower needs to know where you are.'],
    ['“Tower, Two Alpha Victor, ready.”', 'Your first call to Tower uses your full call sign, says where you are and what you are ready for.'],
    ['“Aviationary Tower, Cessna One Seven Two Alpha Victor, taking runway one eight.”', 'You ask; you do not announce that you are taking the runway. Tower decides.'],
  ], 0);
  await L.me(LN.mReady, 300); await L.hear(LN.tHoldShort, 300);
  S.setOther('lane', { ...LANE.at(DL.far), spin: true, light: true }); L.lookAt({ x: 0, y: 4300, z: 205 });
  const hs = await choose('Tower answers', `${quote(LN.tHoldShort)}<p>An airplane is on final for runway 18: you can see it in the distance, to your left.</p><p class="do">How do you answer?</p>`, [
    ['“Roger, Cessna One Seven Two Alpha Victor.”', '“Roger” only says you received it. An instruction to hold short of a runway is always read back.'],
    ['“Holding short of runway one eight, Cessna One Seven Two Alpha Victor.”', 'You read back the hold-short instruction and your call sign.'],
    ['“Cleared for takeoff, runway one eight, Cessna One Seven Two Alpha Victor.”', 'You were not cleared for takeoff: you were told to hold short.'],
    ['Nothing: you are already holding short', 'An instruction to hold short of a runway is always read back.'],
  ], 1);
  await L.me(LN.mRbHold18, 300);
  rec('Calling Tower, and the hold-short', rdy.ok && hs.ok, `${rdy.ok ? 'A complete ready call.' : `Your call: ${rdy.did}`} ${hs.ok ? 'Read back the hold-short.' : `Your answer to “hold short”: ${hs.did}`}`, say(LN.tHoldShort), 'Read back every hold-short instruction, from Tower as from Ground.');

  // ======================= the wait moment: someone else is cleared to land =======================
  phase = 'Waiting';
  L.say('Holding short of runway 18', '<p>You hold short. The airplane on final comes closer.</p>');
  await Promise.all([L.moveOther('lane', LANE, DL.far, DL.mid, 55, { spin: true, light: true }), L.hear(LN.tLaneClr, 300)]);
  L.lookAt(LANE.at(DL.mid));
  const wt = await choose('Your turn?', `${quote(LN.tLaneClr)}<p>You are ready, and the Skylane is still more than a mile out.</p><p class="do">What do you do?</p>`, [
    ['Line up quickly and take off before it lands', 'Tower has cleared the Skylane to land on this runway, and told you to hold short. You would be on its runway.'],
    ['Keep holding short and keep listening: that clearance is for the Skylane', 'The call sign was “Skylane Niner Three Kilo Echo”: not you. You were told to hold short, and you wait for Tower to call you.'],
    ['Read back “cleared to land” to show you heard it', 'Only the airplane named reads back a clearance.'],
    ['Call Tower and ask to go before the Skylane', 'Tower knows you are waiting. Calling again only fills the frequency while Tower talks to the landing airplane.'],
  ], 1);
  rec('Another airplane cleared to land', wt.ok, wt.did, say(LN.tLaneClr), '“Skylane Niner Three Kilo Echo… cleared to land”: not your call sign. You were told to hold short, so you wait.');
  L.say('The Skylane lands', '<p>The Skylane lands on runway 18 and turns off at A3. Keep listening.</p>');
  await L.moveOther('lane', LANE, DL.mid, DL.end, 50, { spin: true, light: true });
  S.look(0, -4); await c.sleep(500);

  // ---- your takeoff clearance
  phase = 'Takeoff';
  await L.hear(LN.tTo, 300);
  const to = await call('Read back the takeoff clearance', `${quote(LN.tTo)}<p>This one has your call sign. Read it back: the runway, what you are cleared to do, and your call sign.</p>`, PCS.rbTo, (ids) => {
    if (ids.has('csOther')) return { why: 'That call sign is not yours. Tower repeated the clearance.', reply: LN.tTo };
    if (ids.has('rwy27')) return { why: 'Your runway is one eight. Tower repeated the clearance.', reply: LN.tTo };
    if (ids.has('luaw')) return { why: 'You were cleared for takeoff, not to line up and wait. Tower repeated the clearance.', reply: LN.tTo };
    if (!ids.has('to')) return { why: 'Read back what you are cleared to do: “cleared for takeoff”.' };
    if (!ids.has('rwy18')) return { why: 'Read back the runway: “runway one eight”.' };
    if (!ids.has('cs')) return { why: 'End with your call sign.' };
    return null;
  }, { freq: 118300, freqName: 'Aviationary Tower' });
  rec('Your takeoff clearance', to.ok, didCall(to), say(LN.tTo), 'Your own call sign, your runway, and “cleared for takeoff”: only then do you enter the runway.');
  S.setOther('lane', null);
  L.say('Taking off', '<p>You line up on runway 18 and take off. The part of the runway before the displaced threshold may be used for takeoff.</p>');
  await L.move(LU, 0, LU.L, 6); c.banner('TAKEOFF · runway 18', 'air');
  await L.move(TO, 0, TO.L, 38); c.banner('IN FLIGHT · leaving Aviationary Field', 'air');
  await L.hear(LN.tFreqChg, 300);
  const fq = await choose('Leaving Aviationary', `${quote(LN.tFreqChg)}<p>You have climbed out and turned north, toward Cedar Flats, and you are leaving Aviationary’s Class D airspace.</p><p class="do">What does Tower’s call mean?</p>`, [
    ['You may leave Tower’s frequency now and tune what you need next', 'Tower no longer needs you on 118.3. You can listen to the Cedar Flats weather and traffic.'],
    ['Tower wants you to call it on another frequency', 'That would be “contact (name) on (frequency)”. Here Tower lets you go.'],
    ['You must stay on 118.3 until you reach Cedar Flats', 'Tower approved the change: you may leave 118.3.'],
  ], 0);
  rec('“Frequency change approved”', fq.ok, fq.did, say(LN.tFreqChg), 'Tower lets you leave its frequency once you no longer need it.');

  // ======================= Cedar Flats =======================
  phase = 'Cruise';
  await L.info('Cruise', '<p>About 20 minutes north, at 3,500 ft. This part is skipped.</p><p>You are now 10 miles south of Cedar Flats. Cedar Flats has no tower: nobody will give you a runway or a clearance. You get the weather, pick the runway, listen to the other pilots, and say where you are on the common frequency, the CTAF.</p>', 'Arrive near Cedar Flats');
  await c.useAp('KXYW'); c.setTod('day'); S.setLevels(1, 1); S.hideOthers();
  L.pose({ x: 0, y: -18520, z: 616, hdg: 0 }); S.look(0, -4); bd.setYou(null); c.banner('IN FLIGHT · 10 miles south of Cedar Flats', 'air');
  radio.preset({ com1: { act: 118300, sby: 122800, vol: 0.8 }, com2: { act: 125650, sby: 119025, vol: 0.8 }, rx: { com1: true, com2: false }, mic: 'com1' });
  phase = 'Cedar Flats weather'; radio.setBroadcast(T.awos15);
  L.say('The Cedar Flats weather', '<p>Cedar Flats has an AWOS: an automated weather station that reads out the weather over and over.</p><p class="do">Listen to the AWOS: put its frequency (119.025) in the ACTIVE window of COM2, and turn on LISTEN for COM2.</p><p class="small">COM2 has 119.025 in its STANDBY window. The Cedar Flats entry is in the Airport tab.</p>');
  await L.tune(119025, 'the Cedar Flats AWOS (119.025)', true);
  c.fb('Listening to the AWOS… Hear it once through.', 'hint');
  await L.until(() => radio.atisRuns() >= 1, null, 9000, { hear: 119025 });
  const rw = await choose('Which runway?', '<p>You heard the AWOS. Its words are also in the Transcript tab. The runway is 15-33: you can land toward 150° (runway 15) or toward 330° (runway 33).</p><p class="do">Which runway do you land on?</p>', [
    ['Runway 33', 'The wind is from 160°. Landing on runway 33 would give you a tailwind.'],
    ['Runway 15', 'The wind is from 160° at 10 knots. Runway 15 points 150°, almost straight into it.'],
  ], 1);
  radio.setBroadcast(null); radio.setRx('com2', false); bd.setWind(160, 10); c.tab('info');
  rec('Runway from the wind', rw.ok, rw.did, '“Wind one six zero at one zero.”', 'Wind from 160°: land on runway 15, into the wind.');
  const ps = await choose('Which way round?', '<p>You will land on runway 15. The Cedar Flats entry is open in the Airport tab.</p><p class="do">Which way do you turn in the traffic pattern?</p>', [
    ['Left turns', 'The entry says “RWY 15 left traffic”. Left turns are also the standard, unless an airport says otherwise.'],
    ['Right turns', 'The entry gives right traffic for runway 33. Runway 15 has left traffic.'],
    ['Either way: there is no tower', 'With no tower, the published pattern is what keeps everyone on the same side.'],
  ], 0);
  rec('Pattern direction', ps.ok, ps.did, 'Airport entry: “RWY 15 left traffic; RWY 33 right traffic.”', 'Read the pattern direction in the airport entry (or the segmented circle): runway 15 has left turns.');

  // ---- listen on the CTAF, build the picture, then the 10-mile call
  phase = 'CTAF'; c.tab('radio');
  L.say('Tune the CTAF', '<p class="do">Put the Cedar Flats CTAF, 122.8, in the ACTIVE window of COM1 (your MIC radio). Then listen.</p><p class="small">COM1 has 122.8 in its STANDBY window.</p>');
  await L.until(() => radio.micFreq() === 122800 && radio.hears(122800), () => 'Press ⇄ on COM1 to make 122.8 active.', 6000, { hear: 122800, mic: 122800 });
  L.say('Listen first', '<p>Before you say anything, listen to who is already there.</p>');
  await c.sleep(600); await L.hear(T.xSkyDw15, 400); await L.hear(T.xCesDep15, 400);
  c.tab('diagram');
  const SL = (id, s, name) => ({ id, x: s.x, y: s.y, hdg: s.hdg, name });
  const bdr = await L.board('The traffic picture', `${quote(T.xSkyDw15)}${quote(T.xCesDep15)}<p>Put each airplane on the map where its call says it is. Runway 15 is in use, with left traffic.</p>`,
    [{ id: 'sky', label: 'Skyhawk 486LM', cls: 't1' }, { id: 'ces', label: 'Cessna 55TG', cls: 't3' }],
    [SL('dw', PL.downwind, `North-east of the runway, beside its middle, flying ${compass(PL.downwind.hdg)}`), SL('dep', PL.departure, `South-east of the runway, past its far end, climbing out, flying ${compass(PL.departure.hdg)}`), SL('final', PL.final, `North-west of the runway, lined up with runway 15, flying ${compass(PL.final.hdg)}`), SL('wdw', P.wrong.downwind, 'South-west of the runway, alongside it')],
    { sky: 'dw', ces: 'dep' },
    (tok, s) => (tok === 'sky' ? (s === 'wdw' ? 'Left traffic for runway 15 puts the downwind leg north-east of the runway, not south-west.' : '“Midfield left downwind”: beside the middle of the runway, flying the opposite way to landing.') : (s === 'final' ? 'That is where airplanes arrive. “Departing runway one five” means it has just taken off, flying south-east.' : '“Departing runway one five”: just past the far end of runway 15, climbing out.')),
    { right: 'The Skyhawk is on the downwind leg, north-east of the runway. The Cessna has just taken off from runway 15 and is climbing out to the south-east.' });
  rec('The traffic picture', bdr.ok, bdr.ok ? 'Placed both airplanes right first time.' : 'Not right first time; the map showed where they were.', `${say(T.xSkyDw15)} / ${say(T.xCesDep15)}`, '“midfield left downwind” and “departing runway one five”: each call says where that airplane is.');
  c.tab('radio');
  const c10 = await call('Your 10-mile call', 'Now tell the pilots on 122.8 that you are coming. You are 10 miles south at 3,500 ft, inbound to land. Airport name first and last.', PCS.ctaf10, ctafSelf('land', { advise: ADVISE, kilo: 'Cedar Flats has no ATIS: there is no information code to give.' }, 'Say what you intend: inbound for landing.'), { freq: 122800, freqName: 'The Cedar Flats CTAF' });
  { const miss = ['pos', 'alt'].filter((k) => !c10.ids.has(k)); rec('The 10-mile call', c10.ok && !miss.length, didCall(c10) + (miss.length ? ` (left out: ${miss.map((k) => ({ pos: 'where you are', alt: 'your altitude' }[k])).join(', ')})` : ''), '', 'Announce about 10 miles out: the airport name first and last, who you are, where you are, your altitude, and what you intend (AC 90-66C 10.4.1).'); }

  // ---- the 45, the Skyhawk ahead
  phase = 'Joining the pattern';
  await L.info('Some minutes later', '<p>You have flown round to the north-east of the field and descended to pattern altitude, 2,480 ft. The Cessna 55TG has landed and is taxiing in. The Skyhawk is still doing touch-and-goes.</p><p>You are on the 45-degree line toward the downwind leg, about half a mile from it.</p>', 'Continue');
  let me = DA.d45 - 900;
  const skyAt = (d) => { const k = Math.min(DA.end, d + GAP); return k >= DA.end ? null : { ...ARR.at(k), spin: true, light: true }; };
  const placeAll = (d) => { me = d; L.pose(ARR.at(d)); const s = skyAt(d); S.setOther('sky', s); bd.setOther && bd.setOther(s); };
  placeAll(me); c.banner('IN FLIGHT · pattern altitude, on the 45 to the left downwind, runway 15', 'air'); S.look(0, -5);
  L.say('Listen…', '<p>Another pilot is talking on 122.8.</p>'); await L.hear(T.xSkyDw15, 300);
  const fd = await L.find('Find the Skyhawk', `${quote(T.xSkyDw15)}<p>The Skyhawk is on the downwind leg you are about to join, beside the middle of the runway. The runway is ahead and to your left.</p><p class="do">Turn your head until the Skyhawk is in the ring, then press Traffic in sight.</p><p class="small">Far airplanes are small: <b>Zoom</b> (<kbd>Z</kbd>) makes them bigger.</p>`, () => S.others.sky.p, { tol: 5, button: 'Traffic in sight' });
  c.setMarks([{ at: () => (S.others.sky && S.others.sky.c.visible ? { ...S.others.sky.p, z: (S.others.sky.p.z || 0) + 35 } : null), text: 'Skyhawk 486LM: “midfield left downwind”' }]);   // the label sits above the airplane, not on it
  c.setZoom(true, 22);   // zoomed in on it while you decide: at this distance it is small
  rec('Finding the Skyhawk from the seat', fd.ok, fd.ok ? 'Found it in the ring first time.' : `Found it after ${fd.tries || 0} wrong tries${fd.tries ? '' : ' (with help)'}.`, say(T.xSkyDw15), '“midfield left downwind”: look ahead along the downwind leg, at the height of the pattern, a little right of your nose.');
  const fl = await choose('The Skyhawk ahead', '<p>The Skyhawk is on the downwind leg, ahead of where you will join it.</p><p class="do">What do you do?</p>', [
    ['Join the downwind behind it, follow it, and keep it in sight', 'It is ahead of you in the pattern: you are number two. Join behind it, with room, and keep watching it.'],
    ['Join the downwind ahead of it: you are faster', 'Cutting in front of an airplane already in the pattern is how collisions near airports happen.'],
    ['Leave the 45 and fly straight in to runway 15', 'A straight-in final would cut in front of the Skyhawk turning base. Join the pattern the standard way, behind it.'],
    ['Ask “any traffic in the area, please advise”', 'That phrase is not to be used. You have heard the Skyhawk and you can see it.'],
  ], 0);
  rec('Following the Skyhawk', fl.ok, fl.did, '', 'The airplane already in the pattern goes first. You follow it, keep it in sight, and leave room.');
  c.setZoom(false);
  await L.move(ARR, me, DA.d45, V, (p, d) => placeAll(d)); me = DA.d45;
  const cdw = await call('Announce: entering downwind', 'Tell the pilots on 122.8 that you are joining the pattern: on the 45, entering the downwind for runway 15. Say which downwind (left or right), and the airport name first and last.', PCS.nt15b, ctafSelf('dwL', { dwR: 'Runway 15 has <b>left</b> traffic: you are entering the left downwind.', dw33: 'You land on runway 15, not 33.' }, 'Say where you are: on the 45, entering the left downwind, runway one five.'), { freq: 122800, freqName: 'The Cedar Flats CTAF' });
  c.setMarks([]);
  L.say('Downwind', '<p>You turn onto the downwind leg behind the Skyhawk. The runway is on your left.</p>');
  await L.move(ARR, DA.d45, DA.abeam, V, (p, d) => placeAll(d)); S.look(-62, -14);
  await L.move(ARR, DA.abeam, DA.base, V, (p, d) => placeAll(d)); S.look(-30, -10);
  const cbs = await call('Announce: base', 'You have turned onto the base leg: flying across toward the runway’s line, before its approach end. Tell the pilots on 122.8, with the airport name first and last.', PCS.nt15c, ctafSelf('baseL', { baseR: 'Your turns are to the left: this is the <b>left</b> base.', final: 'You are not lined up with the runway yet: you are on base.' }, 'Say which leg you are on, and the runway: left base runway one five.'), { freq: 122800, freqName: 'The Cedar Flats CTAF' });
  L.say('Base', '<p>Descending on base. The Skyhawk ahead has touched down and is climbing out again: a touch-and-go.</p>');
  await L.move(ARR, DA.base, DA.final, V, (p, d) => placeAll(d)); S.look(0, -7); S.setOther('sky', { ...PL.departure, z: 200, spin: true, light: true });
  const cfn = await call('Announce: final', 'You are lined up with runway 15 and you will land and stop. Tell the pilots on 122.8, with the airport name first and last.', PCS.nt15d, ctafSelf('final', { baseL: 'You have turned again: you are on final now.', clear: 'You have not landed yet.' }, 'Say where you are: final, runway one five, and that it is a full stop.'), { freq: 122800, freqName: 'The Cedar Flats CTAF' });
  rec('Your calls in the pattern', cdw.ok && cbs.ok && cfn.ok, `Downwind: ${didCall(cdw)}. Base: ${didCall(cbs)}. Final: ${didCall(cfn)}.`, '', 'Each call: airport name first and last, your call sign, the leg, the runway by number, and left or right.');

  // ---- landing, clear of the runway, parking
  phase = 'Landing';
  L.say('Landing', '<p>The runway is clear: the Skyhawk is climbing out past the far end. You land on runway 15.</p>');
  await L.move(ARR, DA.final, DA.end, V * 0.7, (p, d) => placeAll(d)); S.setOther('sky', null);
  L.pose(PL.clear); S.look(0, -4); c.banner('ON THE GROUND · Cedar Flats', 'gnd');
  const ccl = await call('Announce: off the runway', 'You have turned off at the end of the runway, and your whole airplane is past the hold line. Tell the pilots on 122.8 that the runway is free, by its number, with the airport name first and last.', PCS.nt15e, ctafSelf('clear', { final: 'You have already landed.', active: ACTIVE }, 'Say that you are clear of the runway: “clear of runway one five”.'), { freq: 122800, freqName: 'The Cedar Flats CTAF' });
  rec('Clear of the runway', ccl.ok, didCall(ccl), '', 'Once the whole airplane is past the hold line, say so, by runway number: the next pilot knows the runway is free.');
  phase = 'Parking';
  L.say('Taxi to parking', '<p>At an airport without a tower nobody clears you to taxi: you keep a good lookout, and taxi on Alpha to the ramp.</p>');
  await L.move(PARK, 0, PARK.L, 8); S.look(-20, -4);

  // ======================= debrief =======================
  phase = 'Debrief'; c.banner('PARKED · Cedar Flats', 'gnd');
  const ok = DEB.filter((d) => d.ok).length;
  const fl0 = env.store.flight || {}; env.store.flight = { done: Date.now(), n: (fl0.n || 0) + 1, ok, of: DEB.length }; env.save();
  window.__ap.flight.done = true; document.body.dataset.done = 'flight';
  const rows = DEB.map((d) => `<tr class="${d.ok ? 'ok' : 'no'}"><td><b>${esc(d.k)}</b><br>${d.ok ? '✓ right first time' : '✗ not first time'}</td><td>${d.heard ? esc(d.heard) : '<span class="small">(your call)</span>'}</td><td>${esc(d.did)}</td><td>${esc(d.cue)}</td></tr>`).join('');
  c.show({ stepHtml: head(), title: 'Parked at Cedar Flats: the debrief', html: `<p>You flew from the ramp at Aviationary Field to parking at Cedar Flats. <b>${ok} of ${DEB.length}</b> moments right first time.</p>
    <p>The two moments that came from the radio: <b>asking</b> about the clipped call, and <b>waiting</b> while the Skylane was cleared to land on your runway.</p>
    <table class="deb"><tr><th>Moment</th><th>What you heard</th><th>What you did</th><th>The key cue</th></tr>${rows}</table>
    <p class="src">Sources: AIM 4-1-9, 4-1-13, 4-2-3, 4-2-4, 4-3-18, 2-3-5; AC 90-66C (pattern, calls, phrases not to use); 14 CFR 91.129. Both airports and every call are fictional.</p>`,
  buttons: [{ id: 'home', t: 'All activities', primary: true }, { id: 'test', t: 'Take the Test' }, { id: 'again', t: 'Fly it again' }] });
  L.Q({ kind: 'end' });
  const a = await c.wait();
  if (a.button === 'again') { history.replaceState(null, '', '#flight'); window.__ap.route(); } else location.hash = a.button === 'test' ? '#test' : '#study';
}
