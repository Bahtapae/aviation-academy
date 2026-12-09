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
    '<b>Then signs and paint.</b> A black sign with a yellow letter names the taxiway you are on. A red sign with white numbers names a runway ahead. Its numbers are in the same left-right order as the runway ends.',
    'If the clues do not agree, stop and sort it out, or ask Ground, before you move.'],
  src: 'AIM 2-3-8 (holding position signs), 2-3-9 (location signs), 4-3-18 (taxiing). The airport is fictional.',
  parts: [
    { k: 'look', done: 'You saw the three clues used once: your heading, the big things, and the signs and paint.', async run(L) {
      const { c, S, dg } = L; parked(S); L.pose({ x: -195, y: 315, hdg: 90 }); dg.showYou(false); c.tab('diagram');
      await L.info('Three clues, then the diagram', `<p>An airport diagram shows the whole airport from above, with north at the top. It cannot show where <b>you</b> are. You work that out from what you see, with the same three clues every time:</p><ol><li><b>Your heading:</b> which way the nose points.</li><li><b>Big things</b> you cannot mistake: the tower, a runway, the windsock (the cloth cone that shows the wind).</li><li><b>Signs and paint</b> close to you.</li></ol><p>You are in N172AV, your airplane, parked somewhere at Aviationary Field. The diagram in the Diagram tab below does not show you yet.</p>`, 'Clue 1: heading');
      await L.info('Clue 1: your heading', `<p>The heading indicator on the panel reads 090. The page also shows your heading at the bottom right of the 3D view. Heading 090 is east.</p><p>North is the top of the diagram, so east is its right side. Wherever you are, your nose points <b>toward the right side of the diagram</b>.</p>`, 'Clue 2: big things');
      S.look(-62, 1); c.setMarks([{ x: 45, y: 760, z: 9, text: 'Windsock' }, { x: 0, y: 560, z: 1, text: 'Runway' }]);
      await L.info('Clue 2: big things', `<p>Your head is now turned to the left. Far out, a runway runs across your view. The orange windsock stands beside it.</p><p>Your airplane faces east, and this runway crosses in front of it, so the runway runs north-south. The north-south runway on the diagram is runway 18-36. So you are <b>west of runway 18-36</b>.</p>`, 'Look behind you');
      c.setView('shot', { p: [-95, 235, 42], t: [-330, 430, 4], hfov: 60 }); c.setMarks([{ ...TOWER, text: 'Control tower' }, { x: -355, y: 330, z: 9, text: 'FBO' }, { x: -196, y: 315, z: 4, text: 'You' }]);
      await L.info('Clue 2: behind you', `<p>This view is from high up, ahead of your airplane and to its right, looking back over it. The control tower is behind your left shoulder. The FBO (fixed-base operator: the business that sells fuel and services to pilots) is straight behind you.</p><p>On the diagram, the tower (TWR) and the FBO stand on the west edge of the main ramp. You are west of the runway, with the tower close behind you on the left. So you are <b>on the main ramp</b>.</p>`, 'Clue 3: signs and paint');
      c.setView('shot', { p: [-163, 293, 8], t: [-196, 314, 0.5], hfov: 56 }); c.setMarks([{ x: -197, y: 315, z: 3.2, text: 'You' }, { x: -185, y: 311.6, z: 0.1, text: 'Painted 6', cls: 'below' }]);
      await L.info('Clue 3: signs and paint', `<p>The ramp has numbered parking spots. Each number is painted on the pavement in front of the airplane parked there. The label in the view points at yours: <b>6</b>.</p>`, 'Put it on the diagram');
      c.setView('seat'); S.look(0, -4); dg.showYou(true); dg.zoom({ x: -230, y: 360 }, 0.8); dg.highlight(-200, 315);
      await L.info('On the diagram', `<p>You are on the main ramp, in parking spot 6, facing east. The magenta arrow on the diagram is you.</p>${tbl([['Heading 090', 'You face east: the arrow points right.'], ['A runway across your view, the tower behind you', 'You are west of runway 18-36, on the main ramp.'], ['Painted 6', 'You are in parking spot 6.']], ['What you saw', 'What it tells you'])}`, 'Quick check');
      dg.highlight(null); dg.zoom(null);
      await L.ask('Quick check: heading 360', `<p>Later, you have turned, and the heading indicator reads <b>360</b>.</p><p class="do">Which way does your magenta arrow point on the diagram?</p>`, [['Toward the top', 'Heading 360 is north, and north is the top of the diagram.'], ['Toward the right side', 'The right side is east, which is heading 090.'], ['Toward the bottom', 'The bottom is south, which is heading 180.'], ['Toward the left side', 'The left side is west, which is heading 270.']], 0, { unscored: true });
    } },
    { k: 'try', lead: 'You are moved to another place on the airport. You work out where you are, with help.', done: 'Your heading and the signs put you on Charlie, north of runway 9-27, facing south.', async run(L) {
      const { c, S, dg } = L; L.pose(TRY); dg.showYou(false);
      await L.info('Somewhere else', `<p>You are now at another place at Aviationary Field. Work out where you are with the same three clues.</p><p>This time you answer the questions. If you pick a wrong answer, the page tells you why, and you try again.</p>`, 'Start');
      await L.ask('Clue 1: your heading', `<p>Your heading is shown at the bottom right of the 3D view and on the heading indicator on the panel.</p><p class="do">Which way are you facing?</p>`, [['North', 'North is heading 360. Read the number again.'], ['East', 'East is heading 090. Read the number again.'], ['South', 'Heading 180 is south, toward the bottom of the diagram.'], ['West', 'West is heading 270. Read the number again.']], 2);
      L.lookAt(panel(S, 'Sign_Hold_C_9-27_N', 'C', 0.2)); c.setZoom(true, 16); c.setMarks([{ ...panel(S, 'Sign_Hold_C_9-27_N', 'C', 1.0), text: '1', cls: 'num' }, { ...panel(S, 'Sign_Hold_C_9-27_N', '27-9', 1.0), text: '2', cls: 'num' }]);
      await L.ask('The black sign', `<p>The view is zoomed in on two signs ahead of you, left of the taxiway. The orange numbered markers in the view label them sign 1 and sign 2.</p><p>Sign 1 is black with a yellow letter. That is a <b>location sign</b>: it names the taxiway you are on.</p><p class="do">Where are you now?</p>`, [['On taxiway Alpha (A)', 'Look at sign 1 again. Its yellow letter is not A.'], ['On taxiway Charlie (C)', 'Sign 1 is black with a yellow C, so you are on taxiway Charlie.'], ['On runway 27', 'Sign 2 is the red one. It names a runway ahead of you, not the place where you are now.']], 1);
      await L.ask('The red sign', `<p>Sign 2 is red with white numbers: <b>27-9</b>. A red sign means a runway is ahead, and its numbers name that runway: runway 9-27. You must not enter it without a clearance (permission from the controller).</p><p>You face south, and runway 9-27 is ahead of you. The sign reads 27-9 because runway 27 begins at the end on your left.</p><p class="do">Which side of runway 9-27 are you on?</p>`, [['North of the runway', 'You face south and the runway is in front of you, so you are north of it.'], ['South of the runway', 'If you were south of the runway and facing south, the runway would be behind you.'], ['On the runway', 'The red sign stands before the runway, and the sign is still ahead of you. You have not reached the runway yet.']], 0);
      c.setZoom(false); S.look(0, -4); c.setMarks([]);
      await L.locate('Mark it on the diagram', `<p>Your clues: heading 180 (south), a black sign with a yellow C, and a red sign reading 27-9 just ahead.</p>`, PLACES_TRY, { id: 'cn', hdg: 180 }, (pid, hdg) => {
        const m = []; if (hdg !== 180) m.push(`Your heading is 180, which is south: the bottom of the diagram, not ${compass(hdg)}.`);
        if (/^a/.test(pid)) m.push('The black location sign says C. You are on Charlie, not Alpha.'); else if (pid === 'cs') m.push('If you were south of the runway and facing south, the runway would be behind you. It is ahead of you, so you are north of it.'); else if (pid === 'cw') m.push('That part of Charlie runs east-west and has no runway just ahead. The red 27-9 sign puts you just before runway 9-27.');
        return m.join(' ');
      }, { right: 'You are on Charlie, north of runway 9-27, facing south. The T-hangars (the rows of small hangars at the north end of Charlie) are behind you, and that fits too.' });
    } },
    { k: 'own', lead: 'A new place, and no hints until you check your answer.', done: 'You found your place from your heading and the signs. Then you used it to pick the correct turn onto the runway.', async run(L) {
      const { c, S, dg, radio } = L; L.pose(OWN); dg.showYou(false); radio.preset({ com1: { act: 118300, sby: 121700 } });
      await L.info('A new place', `<p>You are at a new place, and there are no hints this time. Look around first: drag the view, or use the arrow keys.</p><p>To read a sign, turn your head until the sign is in the middle of the view. Then press <b>Zoom</b> (or <kbd>Z</kbd>). When you know where you are, mark it on the diagram.</p>`, 'Start');
      await L.locate('Find your place', `<p>Use the same clues: your heading, the big things you can see, and the signs near you. Some dots are on connectors: the short taxiways between Alpha and the runway.</p>`, PLACES_OWN, { id: 'a4', hdg: 90 }, (pid, hdg) => {
        const m = []; if (hdg !== 90) m.push(`Your heading is 090, which is east: the right side of the diagram, not ${compass(hdg)}.`);
        if (pid !== 'a4') m.push(/^a\d/.test(pid) ? 'The connectors (the short taxiways from Alpha to the runway) look alike from the seat. The black location sign ahead, left of the taxiway, names this one: A4.' : 'The black location sign ahead, left of the taxiway, reads A4. The red sign beside it reads 18-36. So you are on connector A4, facing runway 18-36.');
        return m.join(' ');
      }, { right: 'Your heading is 090 (east). The black sign reads A4, and the red sign reads 18-36: the runway in front of you.' });
      c.tab('radio');
      L.say('Tower calls', '<p>Tower calls you. Listen to the call.</p>'); await L.hear(T.tToA4);
      await L.ask('The turn onto the runway', `<p>You are on connector A4, facing east, with runway 18-36 just ahead. Tower said:</p><p class="quote">“${T.tToA4.parts.map((p) => p.t).join('')}”</p><p class="do">Which way do you turn onto the runway?</p>`, [['Turn left', 'Facing east, a left turn points you north. Runway 18 is flown on heading 180, which is south.'], ['Turn right', 'Runway 18 means you take off on heading 180, south, and south is on your right when you face east. The red sign agrees: 18 is on its left, because runway 18 begins at the end on your left. You take off away from that end.']], 1);
    } },
  ],
};
