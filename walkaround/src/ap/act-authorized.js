// Activity 5: know what you are authorized to do. Each instruction allows exactly what its words say.
import { K, tbl, q, roundPath } from './util.js';
import { LINES } from './script.js';
import { T, PCS } from './lines2.js';
import { patternOf, makePath3 } from './pattern.js';

const G_EX = ['stub380', 'A:380-520', 'A:520-640', 'A:640-962'], STOP_A = 'hold:A:9/27:S';
const HOLD_SIGN = { p: [-124, 942, 4.0], t: [-129, 961, 0.4], hfov: 56 };
const LINEUP = roundPath([[-42, 1516], [0, 1516], [0, 1440]], 14);
const PAT = patternOf({ runways: [K.runways[0]], pattern: { 18: 'left' } }, '18');
const WORDS = tbl([
  ['“Taxi via …”', 'Taxi that route. Stop before every runway on the way until you are cleared to cross it.'],
  ['“Cross runway two seven”', 'Cross that one runway, at the place named. Nothing more.'],
  ['“Contact Tower, one one eight point three”', 'Change frequency and call. It allows no movement at all.'],
  ['“Line up and wait”', 'Taxi onto the runway, line up on its centreline, and wait. It is not a takeoff clearance.'],
  ['“Cleared for takeoff”', 'Take off, on the runway named.'],
  ['“Number two, follow …”', 'Your place in the line to land. It is not a landing clearance.'],
  ['“Cleared to land”', 'Land, on the runway named.']], ['The words', 'What they allow']);

export default {
  id: 'authorized', title: 'Know what you are authorized to do', where: 'Aviationary Field',
  blurb: 'Taxi, cross, line up, take off, land: each needs its own words, with your call sign.',
  keep: ['An instruction allows <b>exactly what its words say</b>, and only for the call sign it names.',
    '<b>A taxi clearance never takes you across or onto a runway.</b> Each runway crossing needs its own “cross runway …”.',
    '<b>“Contact Tower”</b> is a frequency change, not permission to move.',
    '<b>“Line up and wait”</b> is not a takeoff clearance. Only “cleared for takeoff” is.',
    'Two checks on every clearance: <b>is it your call sign, and is it your runway?</b>'],
  src: 'AIM 4-3-18 (taxi clearances and runway crossings), 5-2-5 (line up and wait), 4-2-4 (similar call signs), 4-3-2; 14 CFR 91.129(i); FAA Order JO 7110.65 3-7-2 (taxi and runway crossing phraseology), 3-9-4 and 3-9-10 (line up and wait, takeoff clearance). The airport is fictional.',
  parts: [
    { k: 'look', done: 'You saw what one taxi clearance allows, and what the other common instructions allow.', async run(L) {
      const { c, dg } = L; L.pose({ x: -120, y: 520, hdg: 0 }); c.tab('diagram');
      await L.info('Exactly what the words say', `<p>At an airport with an operating control tower, you need a clearance (permission from the controller) to taxi on a taxiway, enter a runway, take off or land.</p><p>Each clearance allows <b>exactly what its words say</b>, and nothing more.</p><p>You are on taxiway Alpha, facing north. Ground has given you this clearance:</p>${q(LINES.g2)}`, 'What does it allow?');
      await L.phrases('What it allows, and what it does not', '<p>The clearance from Ground, piece by piece. The Diagram tab below shows each piece.</p>', LINES.g2, {
        rwy: { tip: '“Runway one eight” names the runway you are going to. It does not allow you onto runway 18. You stop at its holding position (the bar pulsing on the diagram, at the north end) and wait for Tower.', go: () => { c.setView('seat'); dg.showRoute(G_EX, null); dg.highlight(-38.1, 1516); } },
        route: { tip: '“Taxi via Alpha” allows you to taxi on Alpha, drawn in blue on the diagram. It does not allow you to cross runway 9-27, which lies across Alpha.', go: () => { c.setView('seat'); dg.highlight(null); dg.showRoute(G_EX, null); } },
        hold: { tip: '“Hold short of runway two seven” marks where you must stop on the way: the pulsing bar on the diagram. The 3D view shows the same place. Even without these words, you would have to stop here.', go: () => { dg.showRoute(G_EX, STOP_A); dg.highlight(-120, 962); c.setView('shot', HOLD_SIGN); } },
      });
      c.setView('seat'); dg.highlight(null); L.pose({ x: -120, y: 958, hdg: 0 }); c.tab('radio');
      L.say('Holding short', '<p>You taxied to the hold line before runway 27 (the yellow lines across the taxiway) and stopped. Listen to Ground.</p>'); await L.hear(LINES.g4);
      c.tab('diagram'); dg.showRoute([...G_EX, 'A:962-1038'], 'hold:A:9/27:N'); dg.zoom({ x: -150, y: 1000 }, 0.6);
      await L.info('A crossing has its own words', `${q(LINES.g4)}<p>Now you may cross. This allows <b>one runway, at one place</b>: runway 27, at Alpha.</p><p>On the far side, you continue on the route Ground gave you.</p><p>If your route crosses two runways, each one needs its own crossing clearance.</p>`);
      dg.zoom(null); dg.clearRoute();
      await L.info('The words and what they allow', WORDS, 'Finish');
    } },
    { k: 'try', lead: 'Three instructions on the way to the runway. You decide what each one allows, with help.', done: 'A taxi clearance with a runway in the way, a frequency change, and “line up and wait”: you kept each to what it allows.', async run(L) {
      const { c, S, dg, radio } = L;
      L.sub('Case 1 of 3'); L.pose({ x: -120, y: 500, hdg: 0 });
      await L.info('A clearance with no “hold short”', '<p>You are on taxiway Alpha, facing north. You asked Ground for a taxi clearance to runway 18. Listen to the answer.</p>', 'Listen');
      L.say('Listen…', '<p>Ground is answering.</p>'); await L.hear(T.gNoHold);
      await L.pickHold('Where you stop', `${q(T.gNoHold)}<p>This time Ground did not say “hold short” of anything. Alpha still crosses runway 9-27 on the way to runway 18.</p>`, STOP_A, (id) => (id === 'hold:A5:18/36:W' ? 'To get there you would cross runway 9-27. A taxi clearance never allows that: every runway crossing needs its own clearance.' : id === 'hold:A:9/27:N' ? 'That bar is on the far side of runway 9-27. To reach it, you would cross the runway without a clearance.' : 'That bar is not on your route. Follow Alpha north from your airplane to the first runway that lies across it.'), { right: 'You stop before runway 9-27 even though nobody said “hold short”. A taxi clearance takes you up to the first runway on the route and no further.' });
      c.tab('radio'); L.pose({ x: -120, y: 958, hdg: 0 }); L.say('Holding short', '<p>You stopped at the hold line and told Ground you are holding short of runway 27. Listen.</p>'); await L.hear(LINES.g4);
      await L.ask('The crossing clearance', `<p>You are at the hold line before runway 27. Ground answered you:</p>${q(LINES.g4)}<p class="do">What does this clearance allow you to do?</p>`, [['Cross runway 27 at Alpha, then continue on Alpha', 'The call sign is yours, and the clearance names the runway and taxiway where you are waiting. On the far side, your taxi route continues.'], ['Cross runway 27 at Alpha, then enter runway 18', 'The crossing clearance is for runway 27 only. Runway 18 needs its own clearance from Tower.'], ['Stay at the hold line: the call may be for someone else', 'The call sign was yours: One Seven Two Alpha Victor. This one is for you.']], 0);
      L.sub('Case 2 of 3'); L.pose({ x: -42, y: 1516, hdg: 90 }); dg.zoom({ x: -80, y: 1400 }, 0.6);
      radio.preset({ com1: { act: 121700, sby: 118300 }, com2: { act: 125650, sby: 121500 }, rx: { com1: true, com2: false }, mic: 'com1' });
      L.say('At the runway', '<p>You reached the end of Alpha. You stopped at the hold line on taxiway A5, before runway 18. Ground calls you.</p>'); await L.hear(T.gContactTwr);
      await L.ask('Ground’s instruction', `<p>You are at the hold line on A5, before runway 18. Ground said:</p>${q(T.gContactTwr)}<p class="do">What does this instruction allow you to do?</p>`, [['Change to the Tower frequency and call Tower', 'A frequency change moves your radio, not your airplane. You stay behind the hold line.'], ['Cross the hold line once you are on the Tower frequency', 'Being on Tower’s frequency allows nothing by itself. You need Tower to clear you onto the runway.'], ['Taxi onto the runway, line up, and wait', 'Only the words “line up and wait” allow that, and Ground did not say them.'], ['Take off when you are ready', 'Only the words “cleared for takeoff” allow a takeoff.']], 0);
      L.say('Tune Tower', `<p class="do">Put Tower (118.3) in the ACTIVE window of the radio your microphone uses (the one chosen under MIC on the audio panel).</p><p class="small">118.3 is already in the STANDBY window of COM1: press ⇄ to swap.</p>`);
      await L.until(() => radio.micFreq() === 118300 && radio.hears(118300), () => `Your microphone is on ${radio.R.mic.toUpperCase()}, which has ${c.fmt(radio.micFreq())} active. Press ⇄ on COM1 to bring 118.3 into its ACTIVE window, and keep COM1 selected under LISTEN.`, 6000, { mic: 118300, hear: 118300 });
      L.say('Calling Tower', '<p>You are on the Tower frequency now. The page makes your call for you: you tell Tower you are ready for takeoff.</p>'); await L.me(T.mReady);
      L.sub('Case 3 of 3'); await L.hear(T.tLuaw);
      await L.ask('Tower’s answer', `<p>You are still at the hold line on A5. Tower answered your call:</p>${q(T.tLuaw)}<p class="do">What do you do now?</p>`, [['Stay behind the hold line until Tower calls again', 'You are allowed to move: “line up and wait” tells you to taxi onto the runway and line up.'], ['Line up on runway 18 and wait there', 'You taxi onto the runway and line up on its centreline. You do not start the takeoff: “line up and wait” is not a takeoff clearance.'], ['Line up on runway 18 and start the takeoff', 'Tower said “wait”. Another airplane may be crossing or landing. Only “cleared for takeoff” lets you go.']], 1, { then: () => L.me(T.mRbLuaw) });
      L.say('Lining up…', '<p>You taxi past the hold line onto runway 18 and line up. Then you wait.</p>'); await L.move(LINEUP, 0, LINEUP.L, 5);
      await L.info('Lined up and waiting', '<p>You are on runway 18, on its centreline, facing south. You stay here until you hear your call sign with <b>“cleared for takeoff”</b>.</p>', 'Finish'); dg.zoom(null);
    } },
    { k: 'own', lead: 'On the runway and in the pattern: is each clearance yours? No hints until you answer.', done: 'You held for a takeoff clearance that was not yours, and for a landing clearance that had not come yet.', async run(L) {
      const { c, S, dg, radio } = L; radio.preset({ com1: { act: 118300, sby: 121700 }, com2: { act: 125650, sby: 121500 }, rx: { com1: true, com2: false }, mic: 'com1' });
      L.sub('Case 1 of 2'); L.pose({ x: 0, y: 1480, hdg: 180 }); dg.zoom({ x: 0, y: 1250 }, 0.9);
      const RW27 = makePath3([{ x: 385, y: 1000, z: 0 }, { x: 60, y: 1000, z: 0 }, { x: -480, y: 1000, z: 55 }, { x: -3000, y: 1000, z: 420 }]);
      S.setOther('n127', { ...RW27.at(0), spin: true, light: true }); dg.setOther({ x: 385, y: 1000, hdg: 270 }); S.look(-26, -3); c.setMarks([{ x: 385, y: 1000, z: 7, text: 'N127AV' }]);
      await L.info('Lined up and waiting', '<p>Tower told you “line up and wait”, and you are lined up on runway 18. Your call sign is Cessna One Seven Two Alpha Victor.</p><p>Another Cessna is at the start of runway 27, the runway that crosses yours. It is ahead on your left, and the view is turned toward it. Listen.</p>', 'Listen');
      L.say('Listen…', '<p>Tower is talking.</p>'); await L.hear(T.tOtherTo, 200);
      await L.ask('A takeoff clearance', `<p>You are lined up and waiting on runway 18. Tower said:</p>${q(T.tOtherTo)}<p class="do">What do you do now?</p>`, [['Start the takeoff roll', 'That clearance was for One <b>Two Seven</b> Alpha Victor on runway two seven, not for you. Taking off now would put you in the path of the airplane that was cleared.'], ['Keep waiting on the runway', 'Two things did not match: the call sign (One Two Seven, not One Seven Two) and the runway (two seven, not one eight). Either one alone is enough to stay put.'], ['Read back the takeoff clearance', 'That clearance was for One Two Seven Alpha Victor on runway two seven. Reading it back would block that pilot’s readback and confuse Tower.'], ['Taxi off the runway', 'Nobody told you to leave. Your last instruction still stands: “line up and wait”.']], 1);
      L.say('Watch', '<p>The other Cessna reads back and takes off across your runway, ahead of you.</p>'); c.setMarks([]); S.look(-12, -3); await L.hear(T.oRbTo, 100); dg.setOther(null);
      await L.moveOther('n127', RW27, 0, 1500, 42, { spin: true, light: true }); L.bg(L.moveOther('n127', RW27, 1500, RW27.L, 60, { spin: true, light: true }));
      S.look(0, -4); await L.hear(T.tTo);
      await L.compose('This one is yours', 'Tower’s new call has your call sign and your runway. Read the takeoff clearance back to Tower: the runway, what you are cleared to do, and your call sign at the end.', PCS.rbTo, async (ids) => {
        if (ids.has('csOther')) return { why: 'That is the other Cessna’s call sign.', again: 'Read it back again.' };
        if (ids.has('rwy27')) return { why: 'Your runway is one eight. Two seven was the other Cessna’s.', again: 'Read it back again.' };
        if (ids.has('luaw') && !ids.has('to')) return { why: 'Tower has now cleared you for takeoff. Read back what was said this time.', again: 'Read it back again.' };
        if (!ids.has('to')) return { why: '“Roger” is not enough for a takeoff clearance. Say what you were cleared to do.', again: 'Read it back again.' };
        if (!ids.has('rwy18')) return { why: 'Include the runway: it proves you and Tower mean the same one.', again: 'Read it back again.' };
        if (!ids.has('cs')) return { why: 'End with your call sign.', again: 'Read it back again.' };
        return null;
      }, { freq: 118300, freqName: 'Tower', top: q(T.tTo) });
      L.sub('Case 2 of 2'); S.setOther('n127', null); dg.zoom(null);
      L.pose({ ...PAT.places.downwind }); S.setOther('cesB', { ...PAT.places.base, x: 900, spin: true, light: true, tint: '#d8c23a' });
      await L.info('Later: coming back to land', '<p>You took off and flew around the traffic pattern (the set path airplanes fly around the runway to land). Now you are on the downwind leg for runway 18: alongside the runway, flying north, with the runway on your left.</p><p>You have told Tower where you are. Listen.</p>', 'Listen');
      L.say('Listen…', '<p>Tower is talking.</p>'); await L.hear(T.tNum2);
      await L.ask('On downwind', `<p>You are on the downwind leg for runway 18. Tower answered you:</p>${q(T.tNum2)}<p class="do">Are you cleared to land?</p>`, [['Yes: “number two” means you land second', '“Number two” is your place in line, not a clearance. Until you hear “cleared to land” with your call sign, you are not cleared to land.'], ['No: you follow the Cessna and wait for “cleared to land”', 'Tower gave you a place in line and an airplane to follow. The landing clearance is a separate instruction, and it has not come yet.'], ['No: you must leave the traffic pattern now', 'Tower gave you a place in the pattern, behind the Cessna. Stay in it and follow.']], 1);
      await L.find('Find the airplane you follow', '<p>Tower said the Cessna is on left base. The base leg is flown at a right angle to the runway, off the end where airplanes land. It goes from the downwind leg toward the line of the runway.</p><p>So the Cessna is ahead of you and to your left.</p><p class="do">Turn your head until the Cessna is inside the ring, then press Traffic in sight.</p>', () => S.others.cesB.p, { tol: 5, button: 'Traffic in sight' });
      await L.me(T.mTraffic);
      L.pose({ ...PAT.places.final, pitch: -3 }); S.setOther('cesB', { x: -150, y: 560, z: 0, hdg: 270, spin: true }); S.look(0, -6);
      L.say('On final', '<p>You followed the Cessna around the pattern. It landed and turned off the runway. You are now on final: lined up with runway 18 and flying toward it. Listen.</p>'); await L.hear(T.tLand);
      await L.compose('Your landing clearance', 'Now the landing clearance has come. Read it back to Tower: the runway, what you are cleared to do, and your call sign at the end.', PCS.rbLand, async (ids) => {
        if (ids.has('to')) return { why: 'You were cleared to land, not for takeoff.', again: 'Read it back again.' };
        if (!ids.has('land')) return { why: 'Say what you were cleared to do: cleared to land.', again: 'Read it back again.' };
        if (!ids.has('rwy18')) return { why: 'Include the runway.', again: 'Read it back again.' };
        if (!ids.has('cs')) return { why: 'End with your call sign.', again: 'Read it back again.' };
        return null;
      }, { freq: 118300, freqName: 'Tower', top: q(T.tLand) });
    } },
  ],
};
