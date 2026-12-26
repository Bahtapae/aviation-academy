// Activity 7: land and hold short (LAHSO). Landing on runway 36 and stopping before runway 9-27, when you may say yes,
// when you say "unable", the readback, and going around after you accepted. AIM 4-3-11 and 2-3-5.
import { K, tbl, q } from './util.js';
import { T, PCS } from './lines2.js';
import { patternOf, makePath3 } from './pattern.js';

const TWR = { com1: { act: 118300, sby: 121700 }, com2: { act: 125650, sby: 121500 }, rx: { com1: true, com2: false }, mic: 'com1' };
const P36 = patternOf({ runways: [K.runways[0]], pattern: { 36: 'left' } }, '36'), HOLD = { x: 0, y: K.lahso.y };
const FINAL = { ...P36.places.final, y: -1500, z: 88, pitch: -3 };
const LINES_VIEW = { p: [17, 936, 6.5], t: [-3, 966, 0], hfov: 58 }, OVER = { p: [-250, 520, 230], t: [70, 960, 0], hfov: 58 };
const NAMES = [{ x: 0, y: 700, z: 1, text: 'You land here, on runway 36' }, { x: 0, y: 962, z: 1, text: 'You stop here' }, { x: 385, y: 1000, z: 4, text: 'The Skylane, on runway 27' }];
const ALD = K.lahso.ald_ft.toLocaleString('en-US');
// what the 172S needs at this airport (short field table, 2,550 lb, 1,450 ft, 20 °C, dry, no wind), from src/wb/data.js
export const NEED = 1400;
const DECIDE = tbl([
  ['Are you a student pilot?', 'Then you say no. The FAA says that student pilots should not take part.'],
  ['Do you know how this works?', 'If it is new to you, say no.'],
  ['Is the weather good enough?', 'It is only used with clouds at 1,000 feet or higher and 3 miles of visibility.'],
  ['Can you surely stop in time?', `Compare two numbers: what you need, and the <b>available landing distance</b>. Here it is ${ALD} feet.`]], ['Ask yourself', 'And then']);

export default {
  id: 'lahso', title: 'Land and hold short', where: 'Aviationary Field',
  blurb: 'Tower wants you to land and stop before the next runway. You may say no.',
  keep: ['<b>“Cleared to land, hold short of …”</b> means: land, and stop before that line, because somebody crosses behind it.',
    '<b>You may always say no:</b> “unable”. Student pilots should not accept it.',
    'Say yes only if you know the <b>available landing distance</b> and you are sure that you can stop in it.',
    'If you accept, read it back <b>with the words “hold short of”</b>. Then you must do it.',
    'You may still <b>go around</b>. Stay away from the other airplane, and tell Tower at once.'],
  src: 'AIM 4-3-11 (land and hold short operations), 2-3-5 (holding position markings on runways); PHAK Chapter 14; Airman Certification Standards PA.IV.B.R3b and PA.IV.N.R9; Cessna 172S handbook, short field landing distance. The airport, its runways and the available landing distance are fictional.',
  parts: [
    { k: 'look', done: 'You saw what “hold short” means for a landing, when to say yes, and that you may say no.', async run(L) {
      const { c, S, dg, radio } = L; radio.preset(TWR); L.pose(FINAL); c.setView('shot', OVER); c.tab('diagram'); dg.zoom({ x: 60, y: 880 }, 0.62);
      S.setOther('lane', { x: 385, y: 1000, z: 0, hdg: 270, spin: true, light: true, tint: '#d8c23a' }); c.setMarks(NAMES);
      await L.info('Two runways that cross', '<p>Runway 18-36 and runway 9-27 cross each other. When it is busy, Tower can use both at the same time, but only if the airplane that lands on runway 36 <b>stops before the crossing</b>.</p><p>That is called <b>land and hold short</b>.</p>');
      c.setMarks([]); dg.highlight(HOLD.x, HOLD.y); L.pose({ x: 0, y: 700, hdg: 0 }); c.setView('shot', LINES_VIEW);
      await L.info('Where you must stop', '<p>These yellow lines are painted across the runway, with a red sign on each side. You know them from the taxiway: <b>two solid, two dashed</b>. You stop before the solid ones.</p><p>Most runways do not have them. You find them only where airplanes land and hold short, or where the runway is used to taxi.</p>');
      L.pose(FINAL); c.setView('seat'); S.look(0, -4); c.tab('radio'); L.say('Listen…', '<p>You are on final for runway 36. Tower calls you.</p>'); await L.hear(T.tLahso);
      await L.phrases('What Tower said', '<p>The clearance, piece by piece.</p>', T.tLahso, {
        rwy: { tip: 'Runway 36. You land toward the north.', go: () => { c.setMarks([]); c.setView('seat'); dg.highlight(0, 60); c.tab('diagram'); } },
        land: { tip: 'You may land.', go: () => { c.setMarks([]); c.setView('seat'); } },
        hold: { tip: 'But you must stop before runway 9-27, or leave the runway before it. This is the part that you read back word for word.', go: () => { c.setMarks([]); dg.highlight(HOLD.x, HOLD.y); c.setView('shot', LINES_VIEW); } },
        why: { tip: 'This is the reason: a Skylane uses the crossing runway while you land. If you roll too far, you meet it.', go: () => { dg.highlight(385, 1000); c.setView('shot', OVER); c.setMarks(NAMES); } },
      });
      dg.highlight(null); c.setMarks([]); c.setView('seat');
      await L.info('Four questions before you answer', DECIDE + `<p class="small">You find the available landing distance in the airport’s entry (the Airport info tab), and Tower tells you when you ask.</p>`);
      await L.info('You need, you have', tbl([['The airplane needs', `about ${NEED.toLocaleString('en-US')} feet, from 50 feet high to a full stop`], ['The runway gives', `${ALD} feet, up to the yellow lines`]], ['', 'Here, today']) + '<p>The first number is from the handbook of the Cessna 172S: a <b>short field landing</b>, flown very well, on a dry runway with no wind. You will need more than that. A fast, late touchdown makes it much longer.</p>');
      L.say('A student says no', '<p>You are a student pilot. The page answers for you. Listen to how short it is.</p>'); await L.me(T.mUnable); await L.hear(T.tFull36);
      await L.info('No is a good answer', `${q(T.mUnable)}${q(T.tFull36)}<p>Now you have the whole runway. Tower lets the Skylane wait.</p><p>Nobody is angry. The FAA <b>expects</b> you to say no when you are not sure. The best moment is even earlier: say “student pilot” on your first call.</p>`, 'Finish'); S.setOther('lane', null); dg.zoom(null);
    } },
    { k: 'try', lead: 'Now you have your license. Tower asks you to land and hold short, and you decide, with help.', done: 'You compared the numbers, read the clearance back, picked where to leave the runway, and went around when it did not work.', async run(L) {
      const { c, S, dg, radio } = L; radio.preset(TWR); L.pose(FINAL); S.look(0, -4); c.tab('radio');
      const lane = (x = 385) => S.setOther('lane', { x, y: 1000, z: 0, hdg: 270, spin: true, light: true, tint: '#d8c23a' }); lane();
      L.sub('Case 1 of 3'); L.say('Listen…', '<p>You are a private pilot now, and you have trained for this. Tower calls you on final.</p>'); await L.hear(T.tLahso);
      await L.ask('Yes or no?', `${q(T.tLahso)}<p>The runway is dry, the sky is clear, the wind is calm. The available landing distance is ${ALD} feet. For today you worked out that you need 1,900 feet, with some room added.</p><p class="do">Can you say yes?</p>`, [['No: you are never allowed to say yes', 'With a license and training you may. Only student pilots, and pilots who do not know it, should stay out.'], ['Yes: 1,900 is well under 3,100, the weather is good, and you know how it works', 'All four questions have a good answer.'], ['Yes: Tower would not ask if it did not fit', 'Tower does not know how your airplane is loaded or how you fly. You decide.'], ['No: the whole runway is needed to land', 'The airplane needs 1,900 feet. There are 3,100 before the lines.']], 1);
      await L.compose('Say yes', 'You accept. Read the clearance back. One part must be in it, word for word.', PCS.rbLahso, async (ids) => {
        if (ids.has('cross27')) return { why: 'You do not cross runway 27. You stop before it.', again: 'Read it back again.' };
        if (ids.has('rwy18')) return { why: 'You land toward the north: runway three six.', again: 'Read it back again.' };
        if (!ids.has('hold27')) return { why: '<b>“Hold short of runway two seven”</b> is missing. Tower must hear it from you.', again: 'Read it back again.' };
        if (!ids.has('rwy36')) return { why: 'Say your runway.', again: 'Read it back again.' };
        if (!ids.has('land')) return { why: 'Say what you were cleared to do.', again: 'Read it back again.' };
        if (!ids.has('cs')) return { why: 'End with your call sign.', again: 'Read it back again.' };
        return null;
      }, { freq: 118300, freqName: 'Tower', top: q(T.tLahso) });
      L.sub('Case 2 of 3'); L.pose({ x: 0, y: 420, hdg: 0 }); S.look(0, -6); c.tab('diagram'); dg.zoom({ x: -30, y: 560 }, 0.62);
      await L.ask('Off the runway', '<p>You touched down early and slowed down. You are just past taxiway A2. Ahead on your left is A3, and then come the yellow lines before runway 9-27.</p><p class="do">Where do you go?</p>', [['Leave the runway on A3', 'You leave at the first taxiway that works for you, before the lines. Then nobody has to wait for you.'], ['Roll on and leave on A4', 'A4 is behind runway 9-27. You would cross right in front of the Skylane.'], ['Stop where you are and wait', 'You may stop on the runway before the lines when you cannot leave it. Here you can: A3 comes first.'], ['Turn around and roll back to A2', 'You do not turn around on a runway without a clearance.']], 0);
      L.sub('Case 3 of 3'); dg.zoom(null); L.pose({ x: 0, y: 560, z: 5, hdg: 0, pitch: 3 }); S.look(0, -4); lane(140);
      const RW = makePath3([{ x: 385, y: 1000, z: 0 }, { x: 60, y: 1000, z: 0 }, { x: -480, y: 1000, z: 55 }, { x: -2000, y: 1000, z: 300 }]); L.bg(L.moveOther('lane', RW, 0, RW.L, 34, { spin: true, light: true, tint: '#d8c23a' }));
      await L.ask('Too long', '<p>Another day. You accepted to hold short of runway 27. But you came in too fast. You are still floating, a few feet above the runway, and more than half of your landing distance is behind you.</p><p class="do">What do you do now?</p>', [['Put it down and brake as hard as you can', 'You need a lot of room to stop, and it is gone. If you slide over the lines, the Skylane is there.'], ['You accepted, so you must land', 'You must not cross the lines. But you may always go around.'], ['Go around now, stay away from the Skylane, and tell Tower', 'Accepting never takes away your right to go around. Full power, watch the other airplane, and say it at once.'], ['Land and roll across: the Skylane will see you', 'You promised to stop before the lines. Nobody expects you there.']], 2, { then: async () => { await L.me(T.mGoAround); await L.hear(T.tGoAround); } });
      S.setOther('lane', null); await L.info('Going around', `${q(T.mGoAround)}${q(T.tGoAround)}<p>First you fly the airplane. Then you talk. Tower is ready for it: this happens.</p>`, 'Finish');
    } },
    { k: 'own', lead: 'Three clearances. For each one: what is allowed? No hints until you answer.', done: 'You said no as a student, stopped before the lines, and used the whole runway when you were allowed to.', async run(L) {
      const { c, S, dg, radio } = L; radio.preset(TWR); L.pose(FINAL); S.look(0, -4); c.tab('radio');
      S.setOther('lane', { x: 385, y: 1000, z: 0, hdg: 270, spin: true, light: true, tint: '#d8c23a' });
      L.sub('Case 1 of 3'); L.say('Listen…', '<p>You are a student pilot, alone in the airplane. Tower calls you on final.</p>'); await L.hear(T.tLahso);
      await L.compose('Answer Tower', 'You are a student pilot. Answer this clearance.', PCS.unable, async (ids) => {
        if (ids.has('hold27') || ids.has('wilco') || (ids.has('land') && !ids.has('unable'))) return { why: 'That says yes. A student pilot should not accept to land and hold short.', again: 'Answer again.' };
        if (!ids.has('unable')) return { why: 'Tower needs a clear no. The word is “unable”.', again: 'Answer again.' };
        if (!ids.has('cs')) return { why: 'End with your call sign.', again: 'Answer again.' };
        return null;
      }, { freq: 118300, freqName: 'Tower', top: q(T.tLahso) });
      await L.hear(T.tFull36);
      await L.ask('And now?', `<p>Tower answered:</p>${q(T.tFull36)}<p>You land, and you roll toward the yellow lines painted across runway 36.</p><p class="do">Must you stop at the lines?</p>`, [['Yes: yellow lines always mean stop', 'On a taxiway, yes. On a runway these lines are only for a pilot who was told to hold short, or who taxis there.'], ['No: you were cleared to land without “hold short”, so the whole runway is yours', 'A plain “cleared to land” gives you the full length. You roll over the lines and leave where you can.'], ['Yes, until Tower says “cross runway two seven”', 'You need that when you taxi. Your landing clearance is for the whole runway.'], ['No, but only if no airplane is in sight', 'You always look. But it is the clearance that gives you the whole runway.']], 1);
      L.sub('Case 2 of 3'); L.pose({ x: 0, y: 900, hdg: 0 }); S.look(0, -6);
      await L.ask('Nobody there', '<p>Another day, with your license. You accepted “hold short of runway two seven”. You missed A3, and now you are rolling slowly toward the lines. You look both ways: runway 27 is empty.</p><p class="do">What do you do?</p>', [['Roll across: nobody is there', 'You accepted the clearance, so you must do it. The next airplane may start its takeoff any second.'], ['Stop before the lines and wait for Tower', 'When you accepted, you promised to stop there. Only a new clearance from Tower changes that.'], ['Say “crossing runway two seven” and go', 'Telling Tower is not the same as being cleared.'], ['Turn around and roll back to A3', 'You wait. Tower tells you where to go.']], 1);
      L.sub('Case 3 of 3'); L.pose(FINAL); S.look(0, -4);
      await L.ask('The weather', '<p>You read the weather for this airport before a flight: the lowest cloud layer covers the sky at 800 feet, and the visibility is 5 miles.</p><p class="do">Can Tower use land and hold short now?</p>', [['No: the clouds must be at 1,000 feet or higher', 'It needs clouds at 1,000 feet or higher <b>and</b> 3 miles of visibility. Here the clouds are too low.'], ['Yes: 5 miles of visibility is enough', 'The visibility is fine. But both numbers must fit, and the clouds are lower than 1,000 feet.'], ['Yes: the weather has nothing to do with it', 'There are two limits: clouds at 1,000 feet or higher, and 3 miles.'], ['No: it is only used at night', 'It has nothing to do with the night. It is about the clouds and the visibility.']], 0);
      S.setOther('lane', null);
      await L.info('Think about it before you fly', '<p>Look in the airport’s entry before you go. If land and hold short is used there, you decide at home, not on final, what you will say.</p>', 'Finish');
    } },
  ],
};
