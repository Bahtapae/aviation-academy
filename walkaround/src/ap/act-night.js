// Activity 8: recognize the airport at night. The lights carry the meaning: each colour has one job.
import { K, D2R, parked, panel, tbl, papiSeen, papiHtml } from './util.js';

const PAPI = { x: 44, y: K.papi.y, z: 0.6 }, THR = 1524 - 182.88;
// a place on final for runway 18 from which the PAPI is seen at `deg` degrees, `d` metres before it
const onFinal = (deg, d) => ({ x: 0, y: PAPI.y + d - 4, z: Math.tan(deg * D2R) * d + 0.55 - 2.2, hdg: 180, pitch: -3 });
const eyeOf = (p) => ({ x: p.x, y: p.y + 4, z: p.z + 2.2 });
const PAPI_ALL = tbl([[papiHtml(['W', 'W', 'W', 'W']), 'Four white: well above the path.'], [papiHtml(['W', 'W', 'W', 'R']), 'Three white, one red: a little high.'], [papiHtml(['W', 'W', 'R', 'R']), 'Two white, two red: on the path.'], [papiHtml(['W', 'R', 'R', 'R']), 'One white, three red: a little low.'], [papiHtml(['R', 'R', 'R', 'R']), 'Four red: well below the path.']]);
const COLOURS = tbl([['Blue, along the edges', 'A taxiway.'], ['White, along the edges', 'A runway.'], ['Green row across', 'The start of the runway, seen as you come in to land.'], ['Red row across', 'The end of the runway.'], ['Yellow, flashing in pairs', 'Runway guard lights: a runway holding position.'], ['Four lights beside the runway, white and red', 'The PAPI: whether you are above, on or below the approach path.'], ['White then green, turning, on the tower', 'The airport beacon: a civil land airport.']], ['What you see', 'What it is']);
const PAPI_Q = [['Too high: descend more steeply', ''], ['On the path: keep this descent', ''], ['A little low: descend less steeply', ''], ['Far too low: stop descending now', '']];
const PAPI_WHY = { WWWW: 'You see four white lights, so you are well above the path. Descend more steeply until two lights turn red.', WWWR: 'You see three white and one red, so you are a little high. Descend more steeply until two lights are red.', WWRR: 'You see two white and two red, so you are on the path. Keep this descent.', WRRR: 'You see one white and three red, so you are a little low. Descend less steeply until two lights turn white.', RRRR: 'You see four red lights, so you are well below the path. Stop descending now.' };
const PAPI_ANS = { WWWW: 0, WWWR: 0, WWRR: 1, WRRR: 2, RRRR: 3 };

async function papiAsk(L, title, pose, intro) {
  const { c, S } = L; L.pose(pose); c.setZoom(true); L.lookAt(PAPI, -1);
  const seen = papiSeen(eyeOf(pose)), key = seen.join(''), ok = PAPI_ANS[key];
  const ch = PAPI_Q.map(([t], k) => [t, k === ok ? `${PAPI_WHY[key]} The more red you see, the lower you are.` : 'The PAPI is not showing that now. Count its white lights and its red lights again.']);
  await L.ask(title, `${intro}<p>The view is zoomed in. The <b>PAPI</b> is the row of four lights to the left of the runway.</p><details class="small"><summary>Hard to see? Show the four lights enlarged</summary><p>${papiHtml(seen)}</p></details><p class="do">What do the four PAPI lights tell you now?</p>`, ch, ok);
  c.setZoom(false);
}

export default {
  id: 'night', title: 'Recognize the airport at night', where: 'Aviationary Field, at dusk and at night', tod: 'dusk',
  blurb: 'Blue, white, green, red, flashing yellow: what each light tells you, on the ground and on final.',
  keep: ['<b>Blue edges: taxiway. White edges: runway.</b> If the edge lights are white and you did not expect a runway, you are on one.',
    '<b>Green row:</b> where the landing runway starts. <b>Red row:</b> where it ends.',
    '<b>Flashing yellow pairs:</b> a runway holding position.',
    '<b>Red lights in the pavement before a runway: stop.</b> Never cross them, even with a clearance. Tell the tower. At some airports they come on by themselves when the runway is not safe.',
    '<b>In fog, the tower may not see you.</b> While you roll, do nothing else: no checklist, no talk. And say it at once if you are not sure where you are.',
    '<b>PAPI:</b> two white and two red is on the path. More red, you are low. More white, you are high.',
    'When the tower is closed, the runway lights may be off. To switch them on, <b>press the microphone button 7 times within 5 seconds</b> on the airport’s published frequency.'],
  src: 'AIM 2-1-4 (runway edge, threshold and end lights), 2-1-6 (runway status lights), 4-3-19 (taxi during low visibility), 2-1-8 (pilot control of airport lighting), 2-1-9 (beacons), 2-1-10 (taxiway and runway guard lights), 2-1-2 (visual glideslope indicators), 2-1-3 (runway end identifier lights), 2-3-3 (displaced threshold); FAA AC 150/5340-30J 2.3.2 (threshold lights, red edge lights before a displaced threshold); FAA Order JO 6850.2C figure 5-2 (PAPI light combinations). The airport is fictional and the lights are illustrative.',
  parts: [
    { k: 'look', done: 'You toured the lights of the airport from the ramp to final approach.', async run(L) {
      const { c, S, dg } = L; parked(S); L.pose({ x: -195, y: 315, hdg: 90 });
      await L.info('The airport after dark', `<p>At night you can hardly see the paint on the pavement. The lights carry the meaning instead. <b>Each colour has one job</b>, the same at every airport.</p><p>It is dusk at Aviationary Field. The sun has set and the airport’s lights are on, but you can still make out the pavement. To compare, press the Day, Dusk and Night buttons above the view at any time.</p>`, 'Start the tour');
      c.setView('shot', { p: [-110, 330, 3], t: [-352, 470, 27], hfov: 52 }); c.setMarks([{ x: -352, y: 470, z: 31, text: 'Beacon' }]);
      await L.info('The beacon', `<p>Look at the top of the tower, where the label points in the view. A light there turns and shows <b>white, then green</b>. This is the airport beacon.</p><p>White and green means a civil (not military) airport on land. At night, the beacon helps you find the airport from the air.</p>`);
      c.setView('seat'); L.pose({ x: -120, y: 690, hdg: 0 }); S.look(0, -5); c.setMarks([{ x: -126.5, y: 740, z: 1.2, text: 'Blue: taxiway edge' }]); c.tab('diagram'); dg.zoom({ x: -150, y: 850 }, 0.8);
      await L.info('Blue: a taxiway', `<p>You are on taxiway Alpha, facing north. Look at the lights along both edges of the pavement in the view. They are <b>blue</b>. Blue edge lights always mean a taxiway.</p>`);
      L.pose({ x: -120, y: 932, hdg: 0 }); c.setMarks([{ x: -111.8, y: 960.8, z: 1.6, text: 'Flashing yellow: runway guard lights' }, { ...panel(S, 'Sign_Hold_A_9-27_S', '9-27', 1.3), text: 'Red sign, lit' }]);
      await L.info('Flashing yellow: a runway ahead', `<p>You are further north on Alpha, at the holding position for runway 9-27 (the place where you stop and wait before a runway). On each side of the taxiway is a pair of <b>yellow lights that flash in turn</b>. These are runway guard lights. They warn you that a runway is just ahead.</p><p>The red sign is lit from inside. Beyond it you can see the runway’s own edge lights.</p>`);
      L.pose({ x: 0, y: 1500, hdg: 180 }); S.look(0, -3); c.setZoom(true, 40); c.setMarks([{ x: 15.5, y: 1380, z: 1.2, text: 'White: runway edge' }]); dg.zoom(null);
      await L.info('White: a runway', `<p>Now you are lined up on runway 18. The view is zoomed in a little. The edge lights here are <b>white</b>. White edge lights always mean a runway.</p><p>At night, check the edge lights of the pavement you are on. If they are white where you expected blue, you are on a runway.</p>`);
      c.setZoom(false); const F = onFinal(3.0, 950); L.pose(F); S.look(0, -5); c.setMarks([{ x: 0, y: THR, z: 4, text: 'Green: the runway starts here' }, { ...PAPI, z: 0, text: 'PAPI', cls: 'below' }]);
      await L.info('From the air: green, and the PAPI', `<p>You are on final approach to runway 18: lined up with it and descending to land. Short rows of <b>green</b> lights, one at each side of the runway, mark the threshold: where the landing part of the runway begins. A white light flashes beside each row to help you find it.</p><p>Runway 18 has a displaced threshold: its first part is not for landing. The edge lights along that part show red toward you.</p><p>At the far end, a row of red lights across the runway marks where it ends. To the left of the runway is a row of four lights: the PAPI (precision approach path indicator).</p>`);
      c.setZoom(true); L.lookAt(PAPI, -1); c.setMarks([]);
      await L.info('Reading the PAPI', `<p>The view is zoomed in on the PAPI. Each of its four lights is aimed at its own angle. A light shows white if you are above its angle, and red if you are below it.</p><p>Together the four lights show where you are on the approach path (the slope that leads down to the runway):</p>${PAPI_ALL}<p>Right now you see ${papiHtml(papiSeen(eyeOf(F)))}: two white and two red, so you are <b>on the path</b>.</p>`);
      c.setZoom(false); S.look(0, -5);
      await L.info('Every colour has one job', COLOURS, 'Finish');
    } },
    { k: 'try', lead: 'You read the lights yourself: where you are on the ground, and how high you are on final.', done: 'You told a runway from a taxiway by its lights, and read the PAPI three times.', async run(L) {
      const { c, S, dg } = L; dg.showYou(false); L.pose({ x: 150, y: 1000, hdg: 270 }); S.look(0, -3); c.setZoom(true, 40);
      await L.ask('Lost while taxiing', `<p>You have been taxiing as the light fades, and you have lost track of where you are. Look at the lights along both edges of the pavement in the view. The view is zoomed in a little.</p><p class="do">What kind of pavement are you on?</p>`, [['A taxiway', 'Taxiway edge lights are blue. Look again at the colour of these lights.'], ['A runway', 'These edge lights are white, and white edge lights mean a runway. This is runway 27: the Diagram tab will show you on it.'], ['The ramp', 'The ramp (the parking area) has no rows of edge lights like these.']], 1);
      c.setZoom(false); dg.showYou(true);
      await papiAsk(L, 'PAPI, first look', onFinal(4.3, 1000), '<p>Now you are in the air, on final approach to runway 18: lined up with it and descending to land.</p>');
      await papiAsk(L, 'PAPI, second look', onFinal(2.67, 1000), '<p>You are still on final approach to runway 18.</p>');
      await papiAsk(L, 'PAPI, third look', onFinal(3.0, 800), '<p>You are still on final approach to runway 18, now closer to the runway.</p>');
    } },
    { k: 'own', tod: 'night', lead: 'It is 11 PM, the tower is closed and the runway is dark. No hints until you act.', done: 'You switched the runway lights on yourself and read them down to the runway.', async run(L) {
      const { c, S, radio } = L; c.lockTod(true); S.setLevels(0, 0); L.pose({ x: 0, y: 6500, z: 330, hdg: 180 }); S.look(0, -5);
      radio.preset({ com1: { act: 121700, sby: 118300 }, com2: { act: 125650, sby: 121500 }, rx: { com1: true, com2: false }, mic: 'com1' });
      let n = 0, lvl = 0, last = 0, wrong = false; L.tally.n++;
      const NAME = ['', 'low', 'medium', 'high'];
      c.onKey((k) => { n = k.n; last = performance.now();
        if (k.freq !== 118300) { if (k.n >= 3) { wrong = true; c.fb(`Nothing happened. You keyed ${c.fmt(k.freq)}${radio.stationOf(k.freq) ? ' (' + radio.stationOf(k.freq) + ')' : ''}. The lights listen on one particular frequency: it is in the Airport tab.`, 'no'); } return; }
        const l = k.n >= 7 ? 3 : k.n >= 5 ? 2 : k.n >= 3 ? 1 : 0; if (l > lvl) { lvl = l; const v = [0, 0.35, 0.65, 1][l]; S.setLevels(v, v); c.fb(`The runway lights are on: ${NAME[l]}.`, 'ok'); } });
      L.say('A dark airport', `<p>It is 11 PM. You are 3 miles north of Aviationary Field, coming in to land on runway 18. The tower closed at 10 PM. The beacon is turning, but the runway lights are off.</p><p class="do">Switch the runway lights on.</p><p class="small">Everything you need is in the Airport tab (press <kbd>I</kbd>) and the Radio tab.</p>`);
      await L.until(() => lvl === 3 || (lvl > 0 && performance.now() - last > 2500), null, 9000, { keys: 7, freq: 118300 });
      c.onKey(null); if (lvl === 3 && !wrong) L.tally.ok++;
      await L.info('Lights on', `<p>${lvl === 3 ? 'You pressed the microphone button 7 times within 5 seconds on 118.3. That switched the lights on at full brightness.' : `You pressed ${n} times, so the lights came on at ${NAME[lvl]} brightness. The AIM suggests always pressing 7 times first. That makes sure every light comes on at full brightness. Afterwards you can turn them down with 5 or 3 presses.`} <b>The lights stay on for 15 minutes.</b></p><p>With the tower closed, you also use 118.3 to announce yourself to other pilots, just as at Cedar Flats.</p>`);
      S.setLevels(1, 1); L.pose({ x: 0, y: 2400, z: 58, hdg: 180, pitch: -3 }); S.look(0, -5); c.setZoom(true, 34);
      await L.ask('Start of the runway', '<p>The runway lights are on. You are lined up with runway 18, and the view is zoomed in. Look at the lights in the view.</p><p class="do">Which lights mark where the landing runway begins?</p>', [['The green lights at each side of the runway', 'Short rows of green lights at each side of the runway mark where it begins for landing. A flashing white light beside each row helps you find it.'], ['The four lights left of the runway', 'Those four lights are the PAPI. They show whether you are high or low, and they stand well past the start of the runway.'], ['The red row across the runway', 'A red row across the runway marks where it ends.']], 0);
      await papiAsk(L, 'On final', onFinal(2.67, 900), '<p>You continue down final approach to runway 18.</p>');
      L.pose({ x: -150, y: 640, hdg: 270 }); S.look(0, -3); c.setZoom(true, 40);
      await L.ask('After landing', '<p>You have landed on runway 18 and taxied off it. Look at the edge lights of the pavement in the view.</p><p class="do">Which colour of edge lights tells you that you are now on a taxiway?</p>', [['White', 'White edge lights mean you are still on a runway.'], ['Blue', 'Blue edge lights always mean a taxiway.'], ['Green', 'A green row across a runway marks where it begins for landing, not a taxiway edge.']], 1);
      c.setZoom(false); c.lockTod(false);
    } },
  ],
};
