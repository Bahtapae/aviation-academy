// Activity 8: recognize the airport at night. The lights carry the meaning: each colour has one job.
import { K, D2R, parked, panel, tbl, papiSeen, papiHtml } from './util.js';

const PAPI = { x: 44, y: K.papi.y, z: 0.6 }, THR = 1524 - 182.88;
// a place on final for runway 18 from which the PAPI is seen at `deg` degrees, `d` metres before it
const onFinal = (deg, d) => ({ x: 0, y: PAPI.y + d - 4, z: Math.tan(deg * D2R) * d + 0.55 - 2.2, hdg: 180, pitch: -3 });
const eyeOf = (p) => ({ x: p.x, y: p.y + 4, z: p.z + 2.2 });
const PAPI_ALL = tbl([[papiHtml(['W', 'W', 'W', 'W']), 'Four white: well above the path.'], [papiHtml(['W', 'W', 'W', 'R']), 'Three white, one red: a little high.'], [papiHtml(['W', 'W', 'R', 'R']), 'Two white, two red: on the path.'], [papiHtml(['W', 'R', 'R', 'R']), 'One white, three red: a little low.'], [papiHtml(['R', 'R', 'R', 'R']), 'Four red: well below the path.']]);
const COLOURS = tbl([['Blue, along the edges', 'A taxiway.'], ['White, along the edges', 'A runway.'], ['Green row across', 'The start of the runway, seen as you come in to land.'], ['Red row across', 'The end of the runway.'], ['Yellow, flashing in pairs', 'Runway guard lights: a runway holding position.'], ['Four lights beside the runway, white and red', 'The PAPI: whether you are above, on or below the approach path.'], ['White then green, turning, on the tower', 'The airport beacon: a civil land airport.']], ['What you see', 'What it is']);
const PAPI_Q = [['Too high: descend more steeply', ''], ['On the path: keep this descent', ''], ['A little low: descend less until two lights turn white', ''], ['Far too low: stop descending now', '']];
const PAPI_WHY = { WWWW: 'Four white lights: you are well above the path.', WWWR: 'Three white and one red: a little high.', WWRR: 'Two white and two red: on the path.', WRRR: 'One white and three red: a little low.', RRRR: 'Four red lights: well below the path.' };
const PAPI_ANS = { WWWW: 0, WWWR: 0, WWRR: 1, WRRR: 2, RRRR: 3 };

async function papiAsk(L, title, pose, intro) {
  const { c, S } = L; L.pose(pose); c.setZoom(true); L.lookAt(PAPI, -1);
  const seen = papiSeen(eyeOf(pose)), key = seen.join(''), ok = PAPI_ANS[key];
  const ch = PAPI_Q.map(([t], k) => [t, k === ok ? `${PAPI_WHY[key]} The more red you see, the lower you are.` : 'That is not what these lights show. Count how many are white and how many are red.']);
  await L.ask(title, `${intro}<p>The <b>PAPI</b> is the row of four lights to the left of the runway. What is it telling you?</p><details class="small"><summary>Hard to see? Show the four lights enlarged</summary><p>${papiHtml(seen)}</p></details>`, ch, ok);
  c.setZoom(false);
}

export default {
  id: 'night', title: 'Recognize the airport at night', where: 'Aviationary Field, at dusk and at night', tod: 'dusk',
  blurb: 'Blue, white, green, red, flashing yellow: what each light tells you, on the ground and on final.',
  keep: ['<b>Blue edges: taxiway. White edges: runway.</b> If the edge lights are white and you did not expect a runway, you are on one.',
    '<b>Green row:</b> where the landing runway starts. <b>Red row:</b> where it ends.',
    '<b>Flashing yellow pairs:</b> a runway holding position.',
    '<b>PAPI:</b> two white and two red is on the path. More red, you are low. More white, you are high.',
    'When the tower is closed the runway lights may be off. <b>Key the microphone 7 times in 5 seconds</b> on the published frequency to switch them on.'],
  src: 'AIM 2-1-4 (runway edge, threshold and end lights), 2-1-8 (pilot control of airport lighting), 2-1-9 (beacons), 2-1-10 (taxiway and runway guard lights), 2-1-2 (visual glideslope indicators); FAA Order JO 6850.2C figure 5-2 (PAPI light combinations). The airport is fictional and the lights are illustrative.',
  parts: [
    { k: 'look', done: 'You toured the lights of the airport from the ramp to final approach.', async run(L) {
      const { c, S, dg } = L; parked(S); L.pose({ x: -195, y: 315, hdg: 90 });
      await L.info('The airport after dark', `<p>At night the paint fades into the dark, and the <b>lights</b> carry the meaning. Each colour has one job, the same at every airport.</p><p>It is dusk at Aviationary Field: the sun has set, the airport's lights are on, and you can still make out the pavement. Use <b>Day</b>, <b>Dusk</b> and <b>Night</b> above the view whenever you want to compare.</p>`, 'Start the tour');
      c.setView('shot', { p: [-110, 330, 3], t: [-352, 470, 27], hfov: 52 }); c.setMarks([{ x: -352, y: 470, z: 31, text: 'Beacon' }]);
      await L.info('The beacon', `<p>On top of the tower a light turns and shows <b>white, then green</b>. That is the airport beacon, and white-and-green means a civil airport on land. From the air, at night, it is how you find the airport in the first place.</p>`);
      c.setView('seat'); L.pose({ x: -120, y: 690, hdg: 0 }); S.look(0, -5); c.setMarks([{ x: -126.5, y: 740, z: 1.2, text: 'Blue: taxiway edge' }]); c.tab('diagram'); dg.zoom({ x: -150, y: 850 }, 0.8);
      await L.info('Blue: a taxiway', `<p>You are on taxiway Alpha, facing north. The lights along both edges are <b>blue</b>. Blue edge lights always mean a taxiway.</p>`);
      L.pose({ x: -120, y: 932, hdg: 0 }); c.setMarks([{ x: -111.8, y: 960.8, z: 1.6, text: 'Flashing yellow: runway guard lights' }, { ...panel(S, 'Sign_Hold_A_9-27_S', '9-27', 1.3), text: 'Red sign, lit' }]);
      await L.info('Flashing yellow: a runway ahead', `<p>Further north, at the holding position for runway 9-27. Pairs of <b>yellow lights flash in turn</b> on each side: runway guard lights. The red sign is lit from inside, and beyond it you can see the runway's own edge lights.</p>`);
      L.pose({ x: 0, y: 1500, hdg: 180 }); S.look(0, -3); c.setZoom(true, 40); c.setMarks([{ x: 15.5, y: 1380, z: 1.2, text: 'White: runway edge' }]); dg.zoom(null);
      await L.info('White: a runway', `<p>Now you are lined up on runway 18, and the view is zoomed in a little. The edge lights here are <b>white</b>. White edge lights always mean a runway.</p><p>If you ever look down a strip of pavement at night and its edges are white when you expected blue, you are on a runway.</p>`);
      c.setZoom(false); const F = onFinal(3.0, 950); L.pose(F); S.look(0, -5); c.setMarks([{ x: 0, y: THR, z: 4, text: 'Green: the runway starts here' }, { ...PAPI, z: 0, text: 'PAPI', cls: 'below' }]);
      await L.info('From the air: green, and the PAPI', `<p>You are on final approach to runway 18. Across the runway, a row of <b>green</b> lights marks where the landing runway begins. A white light flashes at each end of that row, to help you pick the runway out. At the far end, a row of <b>red</b> lights marks where the runway ends.</p><p>Left of the runway is a row of four lights: the <b>PAPI</b>.</p>`);
      c.setZoom(true); L.lookAt(PAPI, -1); c.setMarks([]);
      await L.info('Reading the PAPI', `<p>The view is zoomed in. Each PAPI light shows white if you are above its angle and red if you are below it, so together they tell you where you are on the approach path:</p>${PAPI_ALL}<p>Right now you see ${papiHtml(papiSeen(eyeOf(F)))}: on the path.</p>`);
      c.setZoom(false); S.look(0, -5);
      await L.info('Every colour has one job', COLOURS, 'Finish');
    } },
    { k: 'try', lead: 'You read the lights yourself: where you are on the ground, and how high you are on final.', done: 'You told a runway from a taxiway by its lights, and read the PAPI three times.', async run(L) {
      const { c, S, dg } = L; dg.showYou(false); L.pose({ x: 150, y: 1000, hdg: 270 }); S.look(0, -3); c.setZoom(true, 40);
      await L.ask('Where are you?', `<p>You have been taxiing in the fading light and you have lost track of where you are. Look at the lights along the edges of the pavement you are on (the view is zoomed in a little).</p><p>What are you on?</p>`, [['A taxiway', 'Taxiway edge lights are blue. Look at the colour of these.'], ['A runway', 'Right. White edge lights mean a runway. This is runway 27, and the diagram now shows you on it.'], ['The ramp', 'A ramp has no rows of edge lights like these.']], 1);
      c.setZoom(false); dg.showYou(true);
      await papiAsk(L, 'PAPI, first look', onFinal(4.3, 1000), '<p>Now you are in the air, on final approach to runway 18.</p>');
      await papiAsk(L, 'PAPI, second look', onFinal(2.67, 1000), '<p>A little later on the same approach.</p>');
      await papiAsk(L, 'PAPI, third look', onFinal(3.0, 800), '<p>And later still.</p>');
    } },
    { k: 'own', tod: 'night', lead: 'It is 11 PM, the tower is closed and the runway is dark. No hints until you act.', done: 'You switched the runway lights on yourself and read them down to the runway.', async run(L) {
      const { c, S, radio } = L; c.lockTod(true); S.setLevels(0, 0); L.pose({ x: 0, y: 6500, z: 330, hdg: 180 }); S.look(0, -5);
      radio.preset({ com1: { act: 121700, sby: 118300 }, com2: { act: 125650, sby: 121500 }, rx: { com1: true, com2: false }, mic: 'com1' });
      let n = 0, lvl = 0, last = 0, wrong = false; L.tally.n++;
      const NAME = ['', 'low', 'medium', 'high'];
      c.onKey((k) => { n = k.n; last = performance.now();
        if (k.freq !== 118300) { if (k.n >= 3) { wrong = true; c.fb(`Nothing happened. You keyed ${c.fmt(k.freq)}${radio.stationOf(k.freq) ? ' (' + radio.stationOf(k.freq) + ')' : ''}. The lights listen on one particular frequency: it is in the airport entry.`, 'no'); } return; }
        const l = k.n >= 7 ? 3 : k.n >= 5 ? 2 : k.n >= 3 ? 1 : 0; if (l > lvl) { lvl = l; const v = [0, 0.35, 0.65, 1][l]; S.setLevels(v, v); c.fb(`The runway lights are on: ${NAME[l]}.`, 'ok'); } });
      L.say('A dark airport', `<p>It is 11 PM. You are 3 miles north of Aviationary Field, coming in to land on runway 18. The tower closed at 10 PM. The beacon is turning, but the runway is dark.</p><p class="do">Switch the airport lights on.</p><p class="small">Everything you need is in the Airport tab (<kbd>I</kbd>) and on the Radio tab.</p>`);
      await L.until(() => lvl === 3 || (lvl > 0 && performance.now() - last > 2500), null, 9000, { keys: 7, freq: 118300 });
      c.onKey(null); if (lvl === 3 && !wrong) L.tally.ok++;
      await L.info('Lights on', `<p>${lvl === 3 ? 'Seven presses of the microphone button within five seconds on 118.3 switched the lights on at full brightness.' : `You pressed ${n} times, so the lights came on ${NAME[lvl]}. The AIM suggests always pressing 7 times first: that makes sure every light comes on at full brightness. You can turn them down afterwards with 5 or 3 presses.`} They stay on for 15 minutes.</p><p>With the tower closed, 118.3 is also the frequency on which you announce yourself to other pilots, exactly as at Cedar Flats.</p>`);
      S.setLevels(1, 1); L.pose({ x: 0, y: 2400, z: 58, hdg: 180, pitch: -3 }); S.look(0, -5); c.setZoom(true, 34);
      await L.ask('Find the runway', '<p>You are lined up with runway 18, and the view is zoomed in. Which lights mark the place where the landing runway begins?</p>', [['The row of green lights across the runway', 'Green lights across the runway mark its start for landing. A flashing white light at each end helps you find it.'], ['The row of four lights to the left of the runway', 'Those four are the PAPI. They show whether you are high or low, and they stand well past the start of the runway.'], ['The row of red lights', 'Red lights across a runway mark its end.']], 0);
      await papiAsk(L, 'On final', onFinal(2.67, 900), '<p>You continue down final approach.</p>');
      L.pose({ x: -150, y: 640, hdg: 270 }); S.look(0, -3); c.setZoom(true, 40);
      await L.ask('After landing', '<p>You have landed and turned off. Which colour of edge lights tells you that you are now on a taxiway?</p>', [['White', 'White edge lights mean you are still on a runway.'], ['Blue', 'Blue edge lights mean a taxiway.'], ['Green', 'Green marks the start of a runway.']], 1);
      c.setZoom(false); c.lockTod(false);
    } },
  ],
};
