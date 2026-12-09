// Activity 7: use a non-towered airport. Weather and runway from the AWOS, pattern direction from the airport entry,
// announce from 10 miles, join on the 45 to the downwind, announce each leg, announce clear of the runway.
import { W, tbl, q } from './util.js';
import { ME } from './script.js';
import { T, PCS } from './lines2.js';
import { patternOf, makePath3, TPA } from './pattern.js';

// the arrival: along the 45-degree line to the middle of the downwind leg, then downwind, base, final
function arrival(p) {
  const A = makePath3([{ ...p.places.entryFar }, { x: p.ABEAM.x, y: p.ABEAM.y, z: TPA }, ...p.pts.slice(p.legs.downwind + 1)]);
  return { A, d45: A.near(p.places.entry45), dAbeam: A.near(p.ABEAM), dBase: A.near(p.places.base) - 250, dFinal: A.near(p.places.final) - 120, end: A.L };
}
const V = 150;   // metres a second along the pattern: about three times faster than a real Skyhawk, to keep the lesson moving
const selfCall = (want, wrong = {}, missing = 'Say where you are in the pattern, and for which runway.') => async (ids, msg) => {
  if (!ids.has('traffic')) return { why: 'Begin with “Cedar Flats traffic”, so that every pilot on the frequency knows which airport you mean.' };
  if (!ids.has('cs')) return { why: 'Say who you are: your call sign.' };
  for (const k in wrong) if (ids.has(k)) return { why: wrong[k] };
  if (!ids.has(want)) return { why: missing };
  if (!ids.has('name') || (msg.pieces && msg.ids[msg.ids.length - 1] !== 'name')) return { why: 'End with the airport name: “…, Cedar Flats.”' };
  return null;
};
const ACTIVE = 'Say the runway number. “The active” means nothing to a pilot who does not already know which runway is in use.';
const ADVISE = '“Any traffic in the area, please advise” is not a recognised phrase, and the AIM says not to use it.';
const FIVE = tbl([['10 miles out', 'who you are, where you are, your altitude, that you are landing, which runway'], ['Entering downwind', '“on the forty-five, entering (left or right) downwind runway …”'], ['Base', '“(left or right) base runway …”'], ['Final', '“final runway …”, and “full stop” or “touch and go”'], ['Off the runway', '“clear of runway …”']], ['When', 'What you announce']);

export default {
  id: 'nontowered', title: 'Use a non-towered airport', where: 'Cedar Flats (no tower)', ap: 'KXYW',
  blurb: 'Pick the runway from the weather, join the pattern on the correct side, and say where you are on every leg.',
  keep: ['<b>Weather first:</b> the AWOS gives the wind, and the wind picks the runway.',
    '<b>Pattern direction</b> comes from its entry in the Airport tab, or from the segmented circle (a ring of markers on the field). Left turns unless it says right.',
    '<b>Announce from 10 miles</b>, then entering downwind, base, final, and clear of the runway.',
    'Every call starts and ends with the <b>airport name</b>, and names the <b>runway by number</b>.',
    'Join on a <b>45-degree line to the middle of the downwind leg</b>, at pattern altitude. Listen before you talk, and keep each call short.'],
  src: 'AIM 4-1-9 (self-announce, 10 miles, recommended calls), 7-1-10 (AWOS broadcasts); AC 90-66C (pattern altitude, 45-degree entry, runway by number, phrases not to use); 14 CFR 91.126(b) (direction of turns). The airport is fictional; the pattern is flown about three times faster than real to keep the lesson short.',
  parts: [
    { k: 'look', done: 'You watched one whole arrival: weather, runway, pattern side, and the five calls.', async run(L) {
      const { c, S, bd, radio } = L; const p = patternOf(W, '33'), R = arrival(p);
      L.pose({ x: 0, y: 18520, z: 616, hdg: 180 }); bd.setYou(null);
      await L.info('Arriving with no tower', `<p>You are 10 miles north of Cedar Flats at 3,500 ft, and you are going to land there. Cedar Flats has no control tower. Nobody will tell you which runway to use or when to turn.</p><p>You do five jobs yourself, in this order:</p><ol><li>Get the <b>weather</b> and pick the <b>runway</b>.</li><li>Find out which way the <b>pattern</b> goes.</li><li><b>Announce</b> yourself from 10 miles.</li><li><b>Join</b> the pattern the standard way.</li><li><b>Announce</b> each leg, and when you are off the runway.</li></ol>`, 'Job 1: the weather');
      radio.setBroadcast(T.awos33); radio.setRx('com2', true);
      L.say('The AWOS', '<p>Cedar Flats has an <b>AWOS</b>, an automated weather station. It reads out the current weather over and over, on 119.025.</p><p>COM2 is tuned to it, and the page has turned on LISTEN for COM2. Listen to it once through.</p><p class="small">The words appear under the 3D view and in the Transcript tab.</p>');
      await L.until(() => radio.atisRuns() >= 1);
      await L.ask('Job 1: runway from the wind', `<p>The AWOS said “wind three two zero at eight”: the wind blows from 320°, at 8 knots. The runway is 15-33, so you can land toward 150° (runway 15) or toward 330° (runway 33). You land into the wind.</p><p class="do">Which runway do you land on?</p>`, [['Runway 33', 'Runway 33 points 330°. A wind from 320° is almost straight on the nose.'], ['Runway 15', 'Runway 15 points 150°. A wind from 320° would be behind you, which makes the landing roll much longer.']], 0, { unscored: true });
      radio.setBroadcast(null); radio.setRx('com2', false); bd.setWind(320, 8); bd.setPattern(p, { showTrack: true }); c.tab('info');
      await L.info('Job 2: the pattern direction', `<p>The traffic pattern is the set path that airplanes fly around the runway to land. The standard pattern uses left turns. An airport can publish right turns for a runway, and Cedar Flats does.</p><p>Its entry in the Airport tab (open now) says:</p><p class="quote">RWY 15 left traffic; RWY 33 right traffic. Traffic pattern altitude 2,480 ft MSL.</p><p>So for runway 33 every turn is to the <b>right</b>. The pattern lies north-east of the runway, away from the town. The map in the Diagram tab now shows it as a dashed line.</p>`, 'Job 3: announce');
      c.tab('diagram'); L.say('Job 3: announce from 10 miles', '<p>The page makes your call for you. It goes out on 122.8, the CTAF (Common Traffic Advisory Frequency). Pilots near Cedar Flats listen and talk on it.</p>'); await L.me(T.m10N);
      await L.info('Job 3: announce from 10 miles', `${q(T.m10N)}<p>The call has the airport name first and last. In between: who you are, where you are, your altitude, what you intend, and the runway.</p><p>Nobody answers. Other pilots now know you are coming.</p>`, 'Job 4: join the pattern');
      L.pose({ ...R.A.at(0) }); S.look(0, -6);
      await L.info('Job 4: join the pattern', `<p>You have descended to pattern altitude, 2,480 ft, and flown round to the north-east. The downwind leg is the part of the pattern beside the runway, flown the opposite way to landing.</p><p>The standard way in is a <b>45-degree line toward the middle of the downwind leg</b>. It is the thin dashed line on the map in the Diagram tab. The magenta arrow is you.</p><p>Coming in at an angle lets you see the airplanes already on downwind, and lets them see you.</p><p class="small">From here the flight runs about three times faster than real. The ⏩ button makes it faster still.</p>`, 'Fly it');
      L.say('On the 45', '<p>Flying toward the downwind leg…</p>'); await L.move(R.A, 0, R.d45, V); await L.me(T.mDw33);
      L.say('Entering downwind', `${q(T.mDw33)}<p>You turn onto the downwind leg. The runway is on your right, and the view is turned toward it.</p>`); await L.move(R.A, R.d45, R.dAbeam, V); S.look(62, -14); await L.move(R.A, R.dAbeam, R.dBase, V); S.look(30, -10); await L.me(T.mBase33);
      L.say('Base', `${q(T.mBase33)}<p>You descend on the base leg: flying across toward the runway’s line, before its approach end.</p>`); await L.move(R.A, R.dBase, R.dFinal, V); S.look(0, -7); await L.me(T.mFinal33);
      L.say('Final', `${q(T.mFinal33)}<p>You are on final: lined up with runway 33.</p>`); await L.move(R.A, R.dFinal, R.end, V * 0.7);
      L.pose(p.places.clear); S.look(0, -4); await L.me(T.mClear33);
      await L.info('Job 5: say where you are, every leg', `${q(T.mClear33)}<p>You are off the runway and past its hold line (the painted lines across the taxiway at the edge of the runway area). You said so. Now the next pilot knows the runway is free.</p>${FIVE}`, 'Finish');
    } },
    { k: 'try', lead: 'You do the five jobs yourself for the other runway, with help.', done: 'You picked the runway from the wind, joined on the correct side, and made the calls.', async run(L) {
      const { c, S, bd, radio } = L; const p = patternOf(W, '15'), R = arrival(p), pl = p.places;
      L.pose({ x: 18520, y: 0, z: 616, hdg: 270 }); bd.setYou(null); radio.setBroadcast(T.awos15);
      radio.preset({ com1: { act: 122800, sby: 121500 }, com2: { act: 121500, sby: 119025 }, rx: { com1: true, com2: false }, mic: 'com1' });
      L.say('Job 1: the weather', `<p>Another day. You are 10 miles east of Cedar Flats at 3,500 ft, and you are going to land there.</p><p class="do">Get the weather: put the AWOS frequency in an ACTIVE window, and turn on LISTEN for that radio.</p><p class="small">The AWOS frequency is in the Airport tab (press <kbd>I</kbd>). COM2 already has it in its STANDBY window. Keep COM1 on 122.8.</p>`);
      await L.tune(119025, 'the Cedar Flats AWOS (119.025)'); c.fb('Listening to the AWOS… Hear it once through.', 'hint'); await L.until(() => radio.atisRuns() >= 1);
      await L.ask('Job 1: runway from the wind', '<p>You heard the wind in the AWOS report. You land into the wind, on runway 15 or runway 33.</p><p class="small">The AWOS keeps repeating. Its words are also in the Transcript tab.</p><p class="do">Which runway do you land on?</p>', [['Runway 33', 'The wind is from 160°. Runway 33 points 330°: the wind would be behind you.'], ['Runway 15', 'The wind is from 160°. Runway 15 points 150°: almost straight into the wind.']], 1);
      radio.setBroadcast(null); bd.setWind(160, 10); c.tab('info');
      await L.ask('Job 2: the pattern direction', '<p>You will land on runway 15. Read the Cedar Flats entry in the Airport tab (open now), below the Aviationary Field entry.</p><p class="do">Which way do you turn in the pattern for runway 15?</p>', [['Left turns', 'The entry says “RWY 15 left traffic”. Left turns are also the standard when nothing else is published.'], ['Right turns', 'Runway 33 is the one with right traffic. Read what the entry says for runway 15.']], 0);
      c.tab('radio');
      await L.compose('Job 3: announce from 10 miles', 'Call the pilots near Cedar Flats on the CTAF, 122.8, so they know you are coming. You are 10 miles east at 3,500 ft, landing on runway 15. Say who you are, where you are, your altitude, and what you will do, with the airport name first and last.', PCS.nt15a, async (ids, msg) => {
        if (ids.has('land33')) return { why: 'The wind picked runway 15 for you, not 33.' };
        if (ids.has('active')) return { why: ACTIVE }; if (ids.has('advise')) return { why: ADVISE };
        if (ids.has('traffic') && ids.has('cs') && !ids.has('pos')) return { why: 'Say where you are: your distance and direction from the airport.' };
        return selfCall('land15', {}, 'Say what you intend: inbound for landing, and on which runway.')(ids, msg);
      }, { freq: 122800, freqName: 'The Cedar Flats common frequency (CTAF)' });
      const SL = (id, s, name) => ({ id, x: s.x, y: s.y, hdg: s.hdg, name });
      const mir = { x: 2 * p.MID.x - pl.entry45.x, y: 2 * p.MID.y - pl.entry45.y, hdg: (pl.entry45.hdg + 180) % 360 }, straight = { x: p.T.x - p.U.x * 2300, y: p.T.y - p.U.y * 2300, hdg: p.T.hdg };
      await L.board('Job 4: where you join', '<p>You have descended to pattern altitude. You land on runway 15, which has left traffic.</p><p>Each circle on the map is a place you could join the pattern from. Put your airplane on the circle where you join the standard way.</p>', [{ id: 'you', label: 'N172AV (you)', cls: 'you' }],
        [SL('e45', pl.entry45, 'East of the airport, flying west-north-west toward the middle of the runway’s north-east side'), SL('mir', mir, 'West of the airport, flying east-south-east toward the middle of the runway’s south-west side'), SL('str', straight, 'North-west of the airport, lined up with runway 15, about 1.2 nautical miles out'), SL('dw', p.wrong.downwind, 'South-west of the runway, alongside it')], { you: 'e45' },
        (tok, slot) => (slot === 'str' ? 'A long straight-in final cuts in front of airplanes already flying the pattern, and they are not looking for you there. The standard entry is at 45 degrees to the downwind leg.' : 'That is the south-west side of the runway. With left turns for runway 15, the downwind leg is on the north-east side.'), { right: 'You join on a 45-degree line toward the middle of the downwind leg. With left traffic on runway 15, that leg is north-east of the runway.' });
      bd.setSlots([]); bd.setTokens([]); bd.setPattern(p, { showTrack: true }); L.pose({ ...R.A.at(0) }); S.look(0, -6); c.tab('radio');
      L.say('On the 45', '<p>Flying the 45-degree line toward the downwind leg…</p>'); await L.move(R.A, 0, R.d45, V);
      await L.compose('Announce: entering downwind', 'Tell the pilots on 122.8 that you are joining the pattern. You are on the 45-degree line, about to turn onto the downwind leg for runway 15. Say which downwind (left or right) and the runway number, with the airport name first and last.', PCS.nt15b, selfCall('dwL', { dwR: 'Runway 15 uses left traffic here: you are entering the <b>left</b> downwind.', dw33: 'The runway in use is 15.' }), { freq: 122800, freqName: 'The Cedar Flats common frequency (CTAF)' });
      L.say('Downwind', '<p>You are on the downwind leg. The runway is on your left, and the view is turned toward it.</p>'); await L.move(R.A, R.d45, R.dAbeam, V); S.look(-62, -14); await L.move(R.A, R.dAbeam, R.dBase, V); S.look(-30, -10);
      await L.compose('Announce: base', 'Tell the pilots on 122.8 where you are now. You have turned again, and you are flying across toward the runway’s line, before its approach end. Say which leg you are on and the runway number, with the airport name first and last.', PCS.nt15c, selfCall('baseL', { baseR: 'Your turns are to the left: this is the <b>left</b> base.', final: 'Not yet. You are flying across toward the runway’s line, not along it: this leg is base.' }), { freq: 122800, freqName: 'The Cedar Flats common frequency (CTAF)' });
      L.say('Base', '<p>Descending on base…</p>'); await L.move(R.A, R.dBase, R.dFinal, V); S.look(0, -7);
      await L.ask('Announce: final', '<p>You are on final, lined up with runway 15. You will land and come to a stop (a “full stop”).</p><p class="do">Which call do you make on 122.8?</p>', [['“Cedar Flats traffic, Cessna One Seven Two Alpha Victor, final runway one five, full stop, Cedar Flats.”', 'It is short, and it has the airport name, the runway number, and what you will do after touchdown.'], ['“Cedar Flats traffic, Cessna One Seven Two Alpha Victor is on final for the active, landing.”', ACTIVE], ['“Cessna One Seven Two Alpha Victor, final.”', 'This call does not say which airport or which runway. Pilots at other airports on 122.8 hear it too.']], 0, { then: () => L.meText('Cedar Flats traffic, Cessna One Seven Two Alpha Victor, final runway one five, full stop, Cedar Flats', ['Cedar Flats traffic', ME.cs, 'final runway one five, full stop', 'Cedar Flats']) });
      L.say('Final', '<p>Landing on runway 15…</p>'); await L.move(R.A, R.dFinal, R.end, V * 0.7); L.pose(pl.clear); S.look(0, -4);
      await L.compose('Announce: off the runway', 'Tell the pilots on 122.8 that the runway is free. You have landed and turned off, and your whole airplane is past the hold line. Say that you are clear of the runway, by its number, with the airport name first and last.', PCS.nt15e, selfCall('clear', { final: 'You have already landed.', active: ACTIVE }), { freq: 122800, freqName: 'The Cedar Flats common frequency (CTAF)' });
    } },
    { k: 'own', lead: 'Runway 33 on a busy frequency. No hints until you transmit.', done: 'You fitted short, complete calls into a busy frequency and followed the airplane ahead.', async run(L) {
      const { c, S, bd, radio } = L; const p = patternOf(W, '33'), R = arrival(p), pl = p.places;
      const skyDw = { x: p.ABEAM.x + Math.sin(p.dwHdg * Math.PI / 180) * 650, y: p.ABEAM.y + Math.cos(p.dwHdg * Math.PI / 180) * 650, z: TPA, hdg: p.dwHdg };
      L.pose({ ...R.A.at(R.d45 - 700) }); bd.setWind(320, 8); bd.setPattern(p, { showTrack: true }); S.setOther('sky', { ...skyDw, spin: true, light: true }); S.setOther('ces', { ...pl.holdShort, spin: true });
      await L.info('A busy afternoon', '<p>Cedar Flats again. The AWOS gave wind 320 at 8, so you land on runway 33, with right traffic. You made your 10-mile call.</p><p>Now you are on the 45-degree line at pattern altitude, about to enter the downwind leg.</p><p>Other pilots are talking. Listen first, and make each call when nobody else is talking.</p>', 'Start');
      L.say('Listen…', '<p>Another pilot is talking on 122.8.</p>'); await L.hear(T.xSkyDw33, 250);
      await L.compose('Announce: entering downwind', 'Tell the pilots on 122.8 that you are joining the pattern. You are on the 45-degree line, about to turn onto the downwind leg for runway 33. Make your call.', PCS.nt33a, selfCall('dwR', { dwL: 'Runway 33 uses right traffic here: you are entering the <b>right</b> downwind.', active: ACTIVE }), { freq: 122800, freqName: 'The Cedar Flats common frequency (CTAF)', onShow: (tries) => { if (!tries) L.bg(radio.transmit(T.xCesDep33)); } });
      S.setOther('ces', { x: p.E.x + p.U.x * 400, y: p.E.y + p.U.y * 400, z: 120, hdg: p.T.hdg, pitch: 6, spin: true, light: true });
      await L.ask('The Skyhawk ahead', '<p>Just before your call, the Skyhawk reported “midfield right downwind runway three three”. It is on the downwind leg, beside the middle of the runway. You are about to turn onto the same leg.</p><p class="do">What do you do next?</p>', [['Turn base early and land ahead of it', 'Cutting inside an airplane that is ahead of you in the pattern takes away its room. The airplane ahead lands first.'], ['Find it, then enter the downwind leg behind it', 'It is ahead of you on the same leg, so you are number two: second to land. You keep it in sight, follow it round, and leave it room to land and clear the runway.'], ['Ask “any traffic in the area, please advise”', ADVISE + ' You already know where the Skyhawk is: it told you.'], ['Circle where you are until the frequency is quiet', 'Circling beside the downwind leg puts you where nobody expects you. Enter behind the Skyhawk and follow it.']], 1);
      await L.find('Find the Skyhawk', '<p>The Skyhawk reported midfield on the downwind leg. That is ahead of you in the pattern.</p><p class="do">Turn your head until the Skyhawk is in the ring, then press Traffic in sight.</p>', () => S.others.sky.p, { tol: 5, button: 'Traffic in sight' });
      L.say('Following the Skyhawk', '<p>You follow it along the downwind leg and round the base turn…</p>'); S.setOther('sky', { ...pl.runway, spin: true }); S.setOther('ces', null); S.look(0, -7);
      await L.move(R.A, R.dBase, R.dFinal, V);
      await L.compose('Announce: final', 'Tell the pilots on 122.8 where you are now. The Skyhawk has touched down ahead of you. You are lined up with runway 33, and you will land and stop. Make your call.', PCS.nt33b, selfCall('final', { baseR: 'You are past base: you are lined up with the runway, on final.', clear: 'You have not landed yet.' }), { freq: 122800, freqName: 'The Cedar Flats common frequency (CTAF)', onShow: (tries) => { if (!tries) { S.setOther('sky', { ...pl.clear, spin: true }); L.bg(radio.transmit(T.xSkyClear33)); } } });
      await L.ask('Before you land', '<p>You are on final. The Skyhawk reported clear of runway 33, and you can see it on the taxiway.</p><p class="do">What do you need before you land?</p>', [['The call, and your own look at an empty runway', 'A call tells you what one pilot believes. Your own look tells you what is true: the runway must be clear before you touch down.'], ['The call alone, since it says the runway is clear', 'The call helps, but it only covers that one airplane. Look at the runway yourself, every time.'], ['A clearance to land from someone on the radio', 'There is no controller here. Nobody clears you to land at a non-towered airport: you decide, after looking.']], 0);
    } },
  ],
};
