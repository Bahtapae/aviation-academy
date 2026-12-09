// Activity 1: find yourself on the airport. Match what you see from the seat to the diagram: position and direction.
import { compass, parked, panel, tbl } from './util.js';
import { T } from './lines2.js';

const TOWER = { x: -352, y: 470, z: 27 };
// far enough back that the signs show through the windshield (closer, the windshield post hides them)
const TRY = { x: -470, y: 1110, hdg: 180 }, OWN = { x: -100, y: 1180, hdg: 90 };
const PLACES_TRY = [
  { id: 'cn', x: -470, y: 1105, name: 'On Charlie, north of runway 9-27' }, { id: 'cs', x: -470, y: 930, name: 'On Charlie, south of runway 9-27' },
  { id: 'an', x: -120, y: 1105, name: 'On Alpha, north of runway 9-27' }, { id: 'as', x: -120, y: 930, name: 'On Alpha, south of runway 9-27' },
  { id: 'cw', x: -300, y: 640, name: 'On Charlie, between Alpha and the bend' },
];
const PLACES_OWN = [[1, 8], [2, 330], [3, 640], [4, 1180], [5, 1516]].map(([n, y]) => ({ id: 'a' + n, x: -80, y, name: `On connector A${n}, between Alpha and the runway` }))
  .concat([{ id: 'an', x: -120, y: 1100, name: 'On Alpha, north of runway 9-27' }, { id: 'cn', x: -470, y: 1100, name: 'On Charlie, north of runway 9-27' }]);

export default {
  id: 'locate', title: 'Find yourself on the airport', where: 'Aviationary Field',
  blurb: 'Match what you see from the seat to the airport diagram: where you are, and which way you face.',
  keep: ['<b>Heading first.</b> The diagram has north at the top, so your heading tells you which way your arrow points on it.',
    '<b>Then the big things:</b> the tower, a runway, the windsock, the ramp.',
    '<b>Then signs and paint.</b> A black sign with a yellow letter names the taxiway you are on. A red sign with white numbers names a runway ahead, and its numbers are in the same left-right order as the runway ends.',
    'If the clues do not agree, stop and sort it out, or ask Ground, before you move.'],
  src: 'AIM 2-3-8 (holding position signs), 2-3-9 (location signs), 4-3-18 (taxiing). The airport is fictional.',
  parts: [
    { k: 'look', done: 'You saw the three clues used once: heading, big things, signs and paint.', async run(L) {
      const { c, S, dg } = L; parked(S); L.pose({ x: -195, y: 315, hdg: 90 }); dg.showYou(false); c.tab('diagram');
      await L.info('Three clues, then the diagram', `<p>An airport diagram shows the whole airport from above, with north at the top. It cannot show where <b>you</b> are. You work that out from what you see, with the same three clues every time:</p><ol><li><b>Your heading:</b> which way the nose points.</li><li><b>Big things</b> you cannot mistake: the tower, a runway, the windsock.</li><li><b>Signs and paint</b> close to you.</li></ol><p>You are in N172AV, parked somewhere at Aviationary Field. The diagram below has no “you” on it yet.</p>`, 'Clue 1: heading');
      await L.info('Clue 1: your heading', `<p>The heading indicator on the panel reads <b>090</b>. This page also shows your heading at the bottom right of the 3D view. 090 is east.</p><p>North is the top of the diagram, so east is its right-hand edge. Wherever you are, your nose points <b>toward the right side of the diagram</b>.</p>`, 'Clue 2: big things');
      S.look(-62, 1); c.setMarks([{ x: 45, y: 760, z: 9, text: 'Windsock' }, { x: 0, y: 560, z: 1, text: 'Runway' }]);
      await L.info('Clue 2: big things', `<p>Your head is now turned to the left. Out there is a <b>runway</b> that runs across your view, and the orange <b>windsock</b> beside it.</p><p>You face east, and the runway crosses in front of you, so it runs north-south. On the diagram that is runway 18-36, and you are <b>west</b> of it.</p>`, 'Look behind you');
      c.setView('shot', { p: [-95, 235, 42], t: [-330, 430, 4], hfov: 60 }); c.setMarks([{ ...TOWER, text: 'Control tower' }, { x: -355, y: 330, z: 9, text: 'FBO' }, { x: -196, y: 315, z: 4, text: 'You' }]);
      await L.info('Clue 2: big things', `<p>This view is from above and behind your airplane. The <b>control tower</b> is behind your left shoulder, and the FBO building is straight behind you.</p><p>On the diagram, the tower (TWR) and the FBO stand on the west edge of the <b>main ramp</b>. West of the runway, tower close behind you on the left: you are on the main ramp.</p>`, 'Clue 3: signs and paint');
      c.setView('shot', { p: [-163, 293, 8], t: [-196, 314, 0.5], hfov: 56 }); c.setMarks([{ x: -197, y: 315, z: 3.2, text: 'You' }, { x: -185, y: 311.6, z: 0.1, text: 'Painted 6', cls: 'below' }]);
      await L.info('Clue 3: signs and paint', `<p>The ramp has numbered parking spots. The number is painted on the pavement in front of each airplane. Yours says <b>6</b>.</p>`, 'Put it on the diagram');
      c.setView('seat'); S.look(0, -4); dg.showYou(true); dg.zoom({ x: -230, y: 360 }, 0.8); dg.highlight(-200, 315);
      await L.info('On the diagram', `<p>Main ramp, spot 6, facing east. The magenta arrow on the diagram is you.</p>${tbl([['Heading 090', 'The arrow points right (east).'], ['Runway across your view, tower behind', 'West of runway 18-36, on the main ramp.'], ['Painted 6', 'Parking spot 6.']])}`, 'One check');
      dg.highlight(null); dg.zoom(null);
      await L.ask('One check', `<p>Later, the heading indicator reads <b>360</b>. Which way does your arrow point on the diagram?</p>`, [['Up', '360 is north, and north is the top of the diagram.'], ['Right', 'Right is east, 090.'], ['Down', 'Down is south, 180.'], ['Left', 'Left is west, 270.']], 0, { unscored: true });
    } },
    { k: 'try', lead: 'You are put somewhere else on the airport and work out where, with help.', done: 'Heading, then the signs: Charlie, north of runway 9-27, facing south.', async run(L) {
      const { c, S, dg } = L; L.pose(TRY); dg.showYou(false);
      await L.info('Somewhere else', `<p>You have been moved to another place at Aviationary Field. Work out where you are with the same clues. This time you answer, and the page helps if you slip.</p>`, 'Start');
      await L.ask('Clue 1: your heading', `<p>Read your heading at the bottom right of the 3D view, or on the heading indicator on the panel.</p><p>Which way are you facing?</p>`, [['North', 'North is 360. Read the number again.'], ['East', 'East is 090. Read the number again.'], ['South', 'Right. 180 is south: the bottom of the diagram.'], ['West', 'West is 270. Read the number again.']], 2);
      L.lookAt(panel(S, 'Sign_Hold_C_9-27_N', 'C', 0.2)); c.setZoom(true, 16); c.setMarks([{ ...panel(S, 'Sign_Hold_C_9-27_N', 'C', 1.0), text: '1', cls: 'num' }, { ...panel(S, 'Sign_Hold_C_9-27_N', '27-9', 1.0), text: '2', cls: 'num' }]);
      await L.ask('The signs: where are you?', `<p>The view is zoomed in on two signs ahead of you, left of the taxiway. Sign <b>1</b> is black with a yellow letter. A sign like that is a <b>location sign</b>: it names the taxiway you are on.</p><p>Which taxiway are you on?</p>`, [['Alpha (A)', 'Look at sign 1 again: the yellow letter is C.'], ['Charlie (C)', 'Right. Black sign, yellow letter C: you are on Charlie.'], ['Runway 27', 'The red sign (2) names a runway ahead of you. It does not say where you are now.']], 1);
      await L.ask('The signs: what is ahead?', `<p>Sign <b>2</b> is red with white numbers: <b>27-9</b>. A red sign means there is a runway ahead that you must not enter without a clearance, and it names that runway.</p><p>You face south and runway 9-27 is ahead of you. Which side of that runway are you on?</p>`, [['North of it', 'Right. You face south and the runway is in front of you, so you are north of it.'], ['South of it', 'If you were south of the runway and facing south, the runway would be behind you.'], ['On it', 'The red sign stands before the runway. You have not reached it.']], 0);
      c.setZoom(false); S.look(0, -4); c.setMarks([]);
      await L.locate('Now mark it on the diagram', `<p>Heading 180. Black sign: C. Red sign 27-9 just ahead.</p>`, PLACES_TRY, { id: 'cn', hdg: 180 }, (pid, hdg) => {
        const m = []; if (hdg !== 180) m.push(`Your heading is 180, which is south: the bottom of the diagram, not ${compass(hdg)}.`);
        if (/^a/.test(pid)) m.push('The black location sign says C. You are on Charlie, not Alpha.'); else if (pid === 'cs') m.push('South of the runway and facing south, the runway would be behind you. It is ahead of you, so you are north of it.'); else if (pid === 'cw') m.push('That part of Charlie runs east-west and has no runway just ahead. The red 27-9 sign puts you right before runway 9-27.');
        return m.join(' ');
      }, { right: 'Right: on Charlie, north of runway 9-27, facing south. Behind you are the T-hangars; that fits too.' });
    } },
    { k: 'own', lead: 'A new place, and no hints until you check.', done: 'You located yourself from the heading and the signs, then used it to turn the right way.', async run(L) {
      const { c, S, dg, radio } = L; L.pose(OWN); dg.showYou(false); radio.preset({ com1: { act: 118300, sby: 121700 } });
      await L.info('A new place', `<p>New position, and no hints this time. Look around first: drag the view or use the arrow keys, and press <b>Zoom</b> (or <kbd>Z</kbd>) to look closer at a sign: first turn your head until the sign is in the middle of the view. Then mark where you are.</p>`, 'Start');
      await L.locate('Where are you?', `<p>Use your heading, the big things you can see, and the signs.</p>`, PLACES_OWN, { id: 'a4', hdg: 90 }, (pid, hdg) => {
        const m = []; if (hdg !== 90) m.push(`Your heading is 090, which is east: the right side of the diagram, not ${compass(hdg)}.`);
        if (pid !== 'a4') m.push(/^a\d/.test(pid) ? 'The connectors look alike from the seat. The black location sign ahead, left of the taxiway, names this one: A4.' : 'The black location sign ahead, left of the taxiway, reads A4, and the red sign beside it reads 18-36: you are on connector A4, facing runway 18-36.');
        return m.join(' ');
      }, { right: 'Right. Heading 090; the black sign reads A4; the red sign reads 18-36, the runway in front of you.' });
      c.tab('radio');
      L.say('Use it', '<p>Tower calls you.</p>'); await L.hear(T.tToA4);
      await L.ask('Use it', `<p class="quote">“${T.tToA4.parts.map((p) => p.t).join('')}”</p><p>Which way do you turn onto the runway?</p>`, [['Left', 'Left is north. Runway 18 is flown heading 180, which is south.'], ['Right', 'Runway 18 means you take off heading 180: south. You face east, so south is on your right. The red sign agrees: it reads 18-36 with 18 on the left, because the runway 18 end is to your left, and you take off away from that end.']], 1);
    } },
  ],
};
