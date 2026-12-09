// Activity 10: interpret light signals in context. Six signals from the tower; each means one thing on the ground
// and another in flight (14 CFR 91.125, AIM 4-3-13).
import { tbl } from './util.js';

const TWR = { x: -352, y: 470, z: 21.6 };
const SIG = [{ colour: 'green', flash: false, name: 'steady green' }, { colour: 'green', flash: true, name: 'flashing green' }, { colour: 'red', flash: false, name: 'steady red' }, { colour: 'red', flash: true, name: 'flashing red' }, { colour: 'white', flash: true, name: 'flashing white' }, { colour: 'redgreen', flash: true, name: 'alternating red and green' }];
// what each light means (the table and the answer buttons), and why, in the same order as SIG
const GROUND = ['Cleared for takeoff', 'Cleared to taxi', 'Stop where you are', 'Taxi clear of the runway in use', 'Return to your starting point', 'Exercise extreme caution'];
const AIR = ['Cleared to land', 'Return for landing', 'Give way and keep circling', 'Airport unsafe: do not land', null, 'Exercise extreme caution'];
const GROUND_WHY = ['A steady green on the ground means cleared for takeoff.',
  'A flashing green on the ground means cleared to taxi. You still stop at every runway you come to.',
  'A steady red on the ground means stop. Stay where you are until the light changes.',
  'A flashing red on the ground means taxi clear of the runway in use. Get all the way off it.',
  'A flashing white on the ground means return to your starting point on the airport.',
  'Alternating red and green means exercise extreme caution, on the ground and in flight.'];
const AIR_WHY = ['A steady green in flight means cleared to land.',
  'A flashing green in flight means return for landing: come to the airport to land. Wait for a steady green before you land.',
  'A steady red in flight means give way to other aircraft and keep circling. You are not cleared to land.',
  'A flashing red in flight means the airport is unsafe: do not land there.',
  null,
  'Alternating red and green means exercise extreme caution, in flight and on the ground.'];
const TABLE = tbl(SIG.map((s, i) => [s.name.replace(/^./, (ch) => ch.toUpperCase()), GROUND[i], AIR[i] || 'Not used in flight']), ['The light', 'On the ground', 'In flight']);
const G1 = { x: -470, y: 1150, hdg: 180 }, G2 = { x: -470, y: 1042, hdg: 180 }, G3 = { x: 0, y: 900, hdg: 180 }, G4 = { x: -470, y: 940, hdg: 180 };
const F1 = { x: 0, y: 3500, z: 260, hdg: 180 }, F2 = { x: 0, y: 2400, z: 85, hdg: 180, pitch: -3 };

function show(L, pose, i) {
  const { c, S } = L, air = (pose.z || 0) > 3; L.pose(pose); c.setView('seat'); c.banner(air ? 'IN FLIGHT' : 'ON THE GROUND', air ? 'air' : 'gnd'); S.gun(SIG[i]); L.lookAt(TWR, air ? 1 : 0); c.setZoom(true, 30); c.setMarks([{ x: TWR.x, y: TWR.y, z: 36, text: 'Tower' }]);
}
// what does this light mean here? The choices are every meaning for where you are (ground or flight).
async function askSig(L, title, pose, i, context) {
  const air = (pose.z || 0) > 3, M = air ? AIR : GROUND, W = air ? AIR_WHY : GROUND_WHY, where = air ? 'in flight' : 'on the ground', idx = M.map((m, k) => k).filter((k) => M[k]); show(L, pose, i);
  const ch = idx.map((k) => [M[k], k === i ? W[k] : `${where.replace(/^./, (x) => x.toUpperCase())}, the ${SIG[k].name} light means “${M[k]}”.${L.own ? '' : ' Look at the light again: its colour, and whether it is steady or flashing.'}`]);
  await L.ask(title, `<p>${context}</p><p>You are <b>${where}</b>, so each answer below is what a light means ${where}. Look at the light under the “Tower” label in the view.</p><p class="do">What does this light mean ${where}?</p><details class="small"><summary>Cannot see the light? Read it instead</summary><p>The light is <b>${SIG[i].name}</b>.</p></details>`, ch, idx.indexOf(i));
}

export default {
  id: 'signals', title: 'Interpret light signals in context', where: 'Aviationary Field',
  blurb: 'If the radio fails, the tower talks to you with a light. The same light means different things on the ground and in flight.',
  keep: ['First question, every time: <b>am I on the ground or in flight?</b> The same light means different things. Below, the ground meaning comes first.',
    '<b>Steady green:</b> go (cleared for takeoff, or cleared to land). <b>Flashing green:</b> cleared to taxi, or come back to land.',
    '<b>Steady red:</b> stop, or give way and keep circling. <b>Flashing red:</b> get off the runway, or do not land here.',
    '<b>Flashing white</b> (ground only): go back to where you started. <b>Alternating red and green:</b> extreme caution.',
    'Show that you saw it: by day rock your wings in flight, or move the ailerons or rudder on the ground. At night, blink your landing or navigation lights.'],
  src: '14 CFR 91.125 (ATC light signals); AIM 4-3-13 and table 4-3-1 (traffic control light signals), 4-2-13 (radio failure at a towered airport, acknowledging signals). The airport is fictional; the light is drawn larger than life and the view is zoomed in, so that its colour can be read on a screen.',
  parts: [
    { k: 'look', done: 'You saw three signals on the ground and the whole table of six.', async run(L) {
      const { c, S } = L; L.pose(G1); c.banner('ON THE GROUND', 'gnd'); L.lookAt(TWR); c.setZoom(true, 30); c.setMarks([{ x: TWR.x, y: TWR.y, z: 36, text: 'Tower' }]);
      await L.info('When the radio is silent', `<p>If your radio fails at an airport with a tower, the tower can still tell you what to do. A controller points a bright signal lamp at your airplane. The light is green, red or white, and steady or flashing.</p><p>There are six signals. Each one means one thing <b>on the ground</b> and another <b>in flight</b>. So always ask first: am I on the ground or in flight?</p><p>You are at the T-hangars with a dead radio. You telephoned the tower before starting, so they are expecting you. The tower is ahead of you, across the runway, under the “Tower” label.</p>`, 'Watch the tower');
      show(L, G1, 1);
      await L.info('Flashing green, on the ground', `<p>The tower is flashing a green light at you. On the ground, that means <b>cleared to taxi</b>.</p><p>It takes the place of a taxi clearance on the radio. You still stop at every runway you come to, and wait for the next light.</p>`);
      show(L, G2, 2);
      await L.info('Steady red, on the ground', `<p>You have taxied to the hold line of runway 9-27: the painted lines where you wait before the runway. You will take off from runway 9-27. Now the light is steady red. On the ground, that means <b>stop</b>.</p><p>Stay where you are and keep watching the tower.</p>`);
      show(L, G2, 0);
      await L.info('Steady green, on the ground', `<p>The light changes to steady green. On the ground, that means <b>cleared for takeoff</b>.</p><p>Show the tower that you saw the signal. By day, move your ailerons or rudder. At night, blink your landing light or navigation lights.</p>`);
      S.gun(null);
      await L.info('All six signals', `${TABLE}<p class="small">In both columns, green means go and red means stop or stay away. Learn the flashing lights well: they are the hard ones.</p>`, 'Finish'); c.banner(null);
    } },
    { k: 'try', lead: 'Your radio fails in flight. You read four light signals from the tower, with hints.', done: 'You read four signals in flight and showed the tower that you saw them.', async run(L) {
      const { c, S } = L; L.pose(F1); c.banner('IN FLIGHT', 'air');
      await L.info('Radio failure in flight', `<p>You are flying back to Aviationary Field when your radio goes dead. First you stay outside the tower’s airspace and see which way the traffic is landing. Then you join the traffic pattern and watch the tower for a light.</p><p>You are in flight, so use the <b>In flight</b> column of the table.</p>${TABLE}<p class="small">A flashing green in flight does not clear you to land. A steady green will follow when you may land.</p>`, 'Watch the tower');
      await askSig(L, 'Signal 1', F1, 1, 'You are north of the airport, flying toward it. The tower has seen you.');
      await askSig(L, 'Signal 2', F2, 2, 'You are now on final for runway 18: lined up with it and coming down to land. Another airplane is about to take off.');
      await askSig(L, 'Signal 3', F2, 0, 'You flew around the pattern once more. Now you are back on final.');
      await askSig(L, 'Signal 4', F2, 5, 'Another day, another dead radio. You are on final, and vehicles are working beside the runway.');
      S.gun(null);
      await L.ask('Answering a signal', '<p>It is daytime and you are in flight. The tower has just sent you a light signal.</p><p class="do">How do you show the tower that you saw its signal?</p>', [['Rock your wings', 'By day, in flight, you rock your wings. At night you blink your landing or navigation lights.'], ['Blink your landing light', 'That is how you answer at night. In daylight, a blinking light is hard to see from the tower.'], ['Do nothing: the tower sees you', 'The controller needs to know that the signal reached you. Answer with something the tower can see in daylight.']], 0); c.banner(null);
    } },
    { k: 'own', lead: 'Five signals, some on the ground and some in flight. One answer each.', done: 'You read five signals in their context, on the ground and in flight.', async run(L) {
      const { c, S } = L;
      L.sub('Signal 1 of 5'); await askSig(L, 'On the runway', G3, 3, 'You have just landed on runway 18 with a dead radio, and you are still on the runway. Another airplane is on final behind you.');
      L.sub('Signal 2 of 5'); await askSig(L, 'On final', F2, 3, 'Your radio is dead, and you are on final for runway 18.');
      L.sub('Signal 3 of 5'); await askSig(L, 'On the taxiway', G4, 4, 'You have no radio. You left the T-hangars and you are taxiing south on taxiway Charlie. You have just crossed runway 9-27.');
      L.sub('Signal 4 of 5'); await askSig(L, 'At the hold line', G2, 0, 'You have no radio. By telephone, the tower told you which runway to expect for takeoff. You are stopped at its hold line.');
      L.sub('Signal 5 of 5'); await askSig(L, 'Coming in', F1, 2, 'Your radio is dead, and you are flying toward the airport to land. Several airplanes are in the pattern.');
      S.gun(null); c.banner(null); L.sub('');
    } },
  ],
};
