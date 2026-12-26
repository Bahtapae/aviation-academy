// Activity 6: stay off the wrong runway. Runway incursions, hot spots, the three checks before power, lining up on a
// taxiway on final, and looking both ways even with a clearance.
import { K, tbl, q, roundPath } from './util.js';
import { LINES } from './script.js';
import { T, PCS } from './lines2.js';
import { makePath3 } from './pattern.js';

const TWR = { com1: { act: 118300, sby: 121700 }, com2: { act: 125650, sby: 121500 }, rx: { com1: true, com2: false }, mic: 'com1' };
const G_A = ['stub380', 'A:380-520', 'A:520-640', 'A:640-962', 'A:962-1038'];
const SIGN18 = { p: [-51, 1523.5, 2.3], t: [-34, 1531.5, 0.5], hfov: 44 };   // the red 18, with the wing of your airplane out of the way
const NUM18 = { p: [0, 1330, 26], t: [0, 1262, 0], hfov: 50 };
const LINEUP = roundPath([[-42, 1516], [0, 1516], [0, 1440]], 14);
// on final toward the south, about a mile out: lined up with the runway (x 0), or with taxiway Alpha (x -120)
const FINAL_A = { x: K.taxiways[0].pts[0][0], y: 2650, z: 78, hdg: 180, pitch: -3 }, FINAL_18 = { x: 0, y: 2500, z: 72, hdg: 180, pitch: -3 };
const THR18 = { x: 0, y: 1341, z: 0.3 };
const CHECKS = { parts: [{ t: '1. The red sign', key: 'sign' }, { t: ' · ' }, { t: '2. The painted number', key: 'num' }, { t: ' · ' }, { t: '3. The heading', key: 'hdg' }] };

export default {
  id: 'runway', title: 'Stay off the wrong runway', where: 'Aviationary Field',
  blurb: 'Hot spots, three checks before you add power, and a taxiway that looks like a runway.',
  keep: ['A <b>runway incursion</b> is anything on the ground at a runway that could hit an airplane taking off or landing, or gets too close to it.',
    'A <b>hot spot</b> (HS on the diagram) is a place where this has happened, or easily could. Finish your checklist before it and look outside.',
    'Before you add power, three things must agree: <b>the red sign, the number on the runway, and your heading</b>.',
    'On final, find the <b>number and the white stripes</b>. A taxiway beside the runway has a yellow line and no number.',
    'Before you cross or enter any runway, <b>look both ways</b>, even when you are cleared.'],
  src: 'PHAK Chapter 14 (runway incursion avoidance, runway confusion, scanning the runway and the final approaches); Chart Users’ Guide (hot spots); AIM 4-3-18, 5-2-5 and 2-3-5; Airman Certification Standards PA.II.D and PA.IV.A. The airport is fictional.',
  parts: [
    { k: 'look', done: 'You saw what a hot spot is, the three checks before power, and how a taxiway can look like a runway.', async run(L) {
      const { c, S, dg } = L; L.pose({ x: -120, y: 760, hdg: 0 }); c.tab('diagram');
      await L.info('What can go wrong', '<p>At airports with a control tower, about <b>three times a day</b> somebody is on a runway who should not be there. The FAA calls that a <b>runway incursion</b>.</p><p>About two out of three are caused by <b>pilots</b>, not by controllers. There are three main reasons:</p><ol><li>They did not do what the controller said.</li><li>They did not know the airport well enough.</li><li>They did not follow the normal steps.</li></ol>', 'Where does it happen?');
      dg.showRoute(G_A, null); dg.highlight(-120, 1000); dg.zoom({ x: -150, y: 960 }, 0.62);
      await L.info('A hot spot', `<p>The diagram marks the dangerous place for you. <b>HS 1</b> means <b>hot spot 1</b>: a place where pilots have made this mistake, or easily could.</p><p>Here, taxiway Alpha runs straight across runway 9-27. Pilots going north to runway 18 have crossed it without a clearance.</p><p class="small">On a real FAA diagram the circle is brown, and a list in the same book says what the problem is.</p>`);
      await L.info('Before a hot spot', '<p>Do these things <b>before</b> you get there:</p><ol><li>Look at the diagram before you start to taxi, and find the hot spots on your route.</li><li>Write down the taxi clearance.</li><li>Do your checklists only while the airplane is <b>stopped</b>.</li><li>No talk about other things. Eyes outside.</li></ol>');
      dg.zoom(null); dg.clearRoute(); dg.highlight(null); L.pose({ x: -42, y: 1516, hdg: 90 }); c.setView('shot', SIGN18);
      await L.phrases('Three checks before you add power', '<p>You are at the north end now, ready for runway 18. In August 2006 a jet was cleared to take off on runway 22. The crew lined up on runway 26 by mistake. It was much too short, and the airplane crashed.</p><p>Three quick checks find that mistake in time:</p>', CHECKS, {
        sign: { tip: 'At the hold line, the red sign has the number of the runway in front of you. It says 18, and you were cleared for runway 18.', go: () => { L.pose({ x: -42, y: 1516, hdg: 90 }); c.setView('shot', SIGN18); } },
        num: { tip: 'On the pavement, the big white number is the same: 18.', go: () => { L.pose({ x: 0, y: 1440, hdg: 180 }); c.setView('shot', NUM18); } },
        hdg: { tip: 'Lined up, look at your heading. Runway 18 points to about 180 degrees. Your heading says 180, so all three agree. Now you may add power.', go: () => { L.pose({ x: 0, y: 1440, hdg: 180 }); c.setView('seat'); S.look(0, -14); } },
      }, '', { todo: 'Click each of the three checks.' });
      L.pose(FINAL_A); c.setView('seat'); S.look(0, 0); c.setZoom(true, 15); c.tab('diagram');
      c.setMarks([{ x: -120, y: 1500, z: 0.5, text: 'Taxiway Alpha' }, { x: 0, y: 1341, z: 0.5, text: 'Runway 18' }]);
      await L.info('The same mistake in the air', '<p>Now you are coming in to land on runway 18, about a mile out. You were cleared to land.</p><p>But look: the pavement straight ahead is <b>taxiway Alpha</b>. The runway is the wider one to its left. The view is zoomed in, and both are labeled.</p>');
      await L.info('How to tell them apart', tbl([['Number', 'Big and white: 18', 'None'], ['Line in the middle', 'White, broken', 'Yellow, in one piece'], ['At the start', 'White stripes', 'Nothing'], ['Your heading', '180', '180: the same! The heading does not help here.']], ['', 'Runway', 'Taxiway beside it']) + '<p>If you are not sure, do not land. Go around.</p>', 'Finish');
      c.setMarks([]); c.setZoom(false);
    } },
    { k: 'try', lead: 'From the hot spot to the runway, and back in to land. You check, with help.', done: 'You found the sign, checked the heading before power, and saw that you were lined up with a taxiway.', async run(L) {
      const { c, S, dg, radio } = L;
      L.sub('Case 1 of 3'); L.pose({ x: -120, y: 700, hdg: 0 }); c.tab('diagram'); dg.showRoute(G_A, null); dg.highlight(-120, 1000);
      await L.ask('Toward the hot spot', '<p>You are taxiing north on Alpha. Runway 9-27 and hot spot HS 1 are ahead. Your before-takeoff checklist is not done yet.</p><p class="do">When do you do the checklist?</p>', [['Now, while you taxi slowly', 'Then your eyes are inside just when you come to a runway. That is how pilots roll across it.'], ['While you cross runway 9-27', 'On a runway you look outside and get across without stopping.'], ['Later, stopped, before the hold line of runway 18', 'You do checklists with the airplane stopped. Until then your eyes are outside.'], ['On runway 18, before you add power', 'Being on a runway longer than needed is a risk. The checklist is finished before you enter it.']], 2);
      dg.highlight(null); dg.clearRoute();
      L.sub('Case 2 of 3'); L.pose({ x: -42, y: 1516, hdg: 90 }); radio.preset(TWR); c.tab('radio');
      const sg = S.signs.flatMap((s) => s.panels.map((p) => ({ s, p }))).filter((x) => x.p.text === '18').sort((a, b) => Math.hypot(a.p.c[0] + 42, a.p.c[1] - 1516) - Math.hypot(b.p.c[0] + 42, b.p.c[1] - 1516))[0], at = sg ? { x: sg.p.c[0], y: sg.p.c[1], z: sg.p.c[2] } : { x: -38, y: 1526, z: 0.9 };
      await L.find('First check: the red sign', '<p>You are at the hold line on A5. You want runway 18. The red sign stands beside the taxiway, on your left.</p><p class="do">Turn your head until the red sign is inside the ring, then press the button.</p>', at, { tol: 7, button: 'The sign says 18' });
      L.say('Listen…', '<p>You told Tower that you are ready. Tower answers.</p>'); await L.hear(T.tTo); L.say('Lining up…', '<p>You taxi onto the runway and line up.</p>'); S.look(0, -6); await L.move(LINEUP, 0, LINEUP.L, 5);
      await L.ask('Last check: the heading', `<p>You are lined up. Tower said:</p>${q(T.tTo)}<p class="do">Which heading do you want to see before you add power?</p>`, [['About 360', '360 is north. That is runway 36: the same pavement, but the other way.'], ['About 180', 'The number of a runway is its heading without the last zero. 18 means about 180, and that is what your heading shows.'], ['About 270', '270 is runway 27, the one that crosses this one.'], ['18', 'A heading has three digits. 18 on the runway means about 180.']], 1);
      L.sub('Case 3 of 3'); L.pose(FINAL_A); S.look(0, 0); c.setZoom(true, 24);
      await L.info('Back in to land', '<p>Later, you come back. You are about a mile from the airport, flying south, and Tower has cleared you to land on runway 18. The view is zoomed in.</p>', 'Look');
      await L.find('Where is runway 18?', '<p>There are two long strips ahead. One is the runway, one is a taxiway.</p><p class="do">Turn your head until the start of <b>runway 18</b> is inside the ring, then press the button.</p>', THR18, { tol: 1.6, button: 'That is the runway' });
      S.look(0, 0);
      await L.ask('What do you do?', '<p>You are looking straight ahead again. The strip in front of you is taxiway Alpha.</p><p class="do">What do you do now?</p>', [['Land on it: it is long enough', 'Other airplanes taxi there. You are cleared to land on runway 18, and on nothing else.'], ['Move left to line up with runway 18, and go around if that does not work out', 'You are far enough out to correct it calmly. If you are not lined up in time, or not sure, you go around.'], ['Ask Tower to clear you to land on Alpha', 'A taxiway is not a place to land. The fix is to line up with the runway.'], ['Keep going: your heading is 180, so this must be runway 18', 'Alpha points the same way, so the heading does not help here. Look for the number and the white stripes.']], 1);
      c.setZoom(false);
    } },
    { k: 'own', lead: 'Three moments at the runway. Some are fine, some are not. No hints until you answer.', done: 'You stopped a takeoff in the wrong direction, let a good approach go on, and did not cross in front of an airplane.', async run(L) {
      const { c, S, dg, radio } = L; radio.preset(TWR);
      L.sub('Case 1 of 3'); L.pose({ x: 0, y: 1190, hdg: 0 }); c.tab('diagram'); dg.zoom({ x: -40, y: 1150 }, 0.6); S.look(0, -8);
      L.say('Listen…', '<p>You taxied onto the runway from taxiway A4 and lined up. Tower calls you.</p>'); await L.hear(T.tToA4);
      await L.ask('Do you go?', `<p>You came onto the runway from A4 and turned left. Tower said:</p>${q(T.tToA4)}<p class="do">Look outside and at your heading. What do you do?</p>`, [['Add power: Tower cleared you for takeoff', 'You were cleared for runway <b>18</b>. Your heading is 360: you are pointing north, the wrong way on the same runway.'], ['Stay where you are and tell Tower', 'You were cleared for runway 18, to the south. Your heading is 360, so you turned the wrong way. No power until all three checks agree.'], ['Add power, and turn south after takeoff', 'Then you take off against the traffic for runway 18.'], ['Turn around quickly without a word', 'Tower thinks you are rolling south. Another airplane may be coming. Tell Tower first.']], 1);
      await L.compose('Tell Tower', 'Tell Tower how you are lined up and what you need.', PCS.wrongWay, async (ids) => {
        if (ids.has('ground')) return { why: 'You are on the runway, so you talk to Tower.', again: 'Call again.' };
        if (ids.has('ready')) return { why: 'You are not ready: you point the wrong way.', again: 'Call again.' };
        if (!ids.has('cs')) return { why: 'Say your call sign.', again: 'Call again.' };
        if (!ids.has('north')) return { why: 'Say what is wrong: which way you point.', again: 'Call again.' };
        if (!ids.has('turn')) return { why: 'Say what you want to do.', again: 'Call again.' };
        return null;
      }, { freq: 118300, freqName: 'Tower', top: q(T.tToA4) });
      L.say('Listen…', '<p>Tower answers.</p>'); await L.hear(T.tTurn); L.pose({ x: 0, y: 1190, hdg: 180 }); dg.zoom(null);
      L.sub('Case 2 of 3'); L.pose(FINAL_18); S.look(0, 0); c.setZoom(true, 15);
      await L.ask('Do you land?', `<p>Another day. You are on final, about a mile out. The view is zoomed in. Tower said:</p>${q(T.tLand)}<p class="do">Is this the runway you were cleared for?</p>`, [['Yes: the number 18, the white stripes, and a heading of 180', 'Everything agrees. You check it, and then you keep going.'], ['No: this is taxiway Alpha', 'A taxiway has no number and no white stripes. Here you see both.'], ['No: this is runway 36', 'Runway 36 is the same pavement from the other end. You are flying south, so it is runway 18.'], ['You cannot know this before you land', 'You can: the number, the stripes and the heading tell you.']], 0);
      c.setZoom(false);
      L.sub('Case 3 of 3'); L.pose({ x: -120, y: 957, hdg: 0 }); S.look(0, -4); radio.preset({ ...TWR, com1: { act: 121700, sby: 118300 } });
      const F27 = { x: 1010, y: 1000, z: 34, hdg: 270, pitch: -3 }; S.setOther('n127', { ...F27, spin: true, light: true });
      L.say('Listen…', '<p>You are on Alpha, holding short of runway 27. Ground calls you.</p>'); await L.hear(LINES.g4);
      const r = await L.find('Look both ways', `<p>Ground cleared you to cross runway 27. Airplanes land on runway 27 from the right, and take off to the left.</p><p class="do">Turn your head and look at both ends of the runway. If you see an airplane, put it inside the ring and press the button.</p>`, () => S.others.n127.p, { tol: 5, button: 'Airplane in the ring', none: 'Nobody is there' });
      if (r.none) { S.look(74, 0); L.say('Look to the right', '<p><b>There is one.</b> An airplane is on short final for runway 27. The view is turned toward it now.</p>'); await c.sleep(1800); }
      await L.ask('Do you cross?', '<p>You are cleared to cross runway 27. An airplane is about to land on it.</p><p class="do">What do you do?</p>', [['Cross quickly', 'It is only seconds away. If you are slow, or the engine stops, you are in its way.'], ['Stay behind the hold line and tell Ground', 'A clearance does not make the runway empty. You see something the controller may have missed. You hold short and say so.'], ['Cross: Ground must have seen it', 'Controllers make mistakes too. The FAA tells you to scan the whole runway and both final approaches, even with a clearance.'], ['Stop on the runway and wait', 'That is the worst place to be.']], 1, { then: async (ok) => { await L.me(T.mHoldTraf); await L.hear(T.gHoldRog); } });
      L.say('Watch', '<p>The airplane lands on runway 27, right in front of you.</p>'); S.look(20, -2);
      const P = makePath3([{ x: 1010, y: 1000, z: 34 }, { x: 330, y: 1000, z: 1 }, { x: 250, y: 1000, z: 0 }, { x: -420, y: 1000, z: 0 }]);
      await L.moveOther('n127', P, 0, P.L, 55, { spin: true, light: true }); S.setOther('n127', null);
      await L.info('That was the right call', '<p>You were cleared, and you still looked. That is what keeps you alive on the ground.</p><p>Now the runway is clear, and Ground will clear you again.</p>', 'Finish');
    } },
  ],
};
