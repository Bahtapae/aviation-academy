// Activity 8: when the runway is wet. How a tire can float on water, from which speed, how to land and brake, and what
// Tower means by "braking action". AFH Chapter 9 (hydroplaning), AIM 4-3-8 and 4-3-9.
import { K, tbl, q } from './util.js';
import { T, PCS } from './lines2.js';
import { patternOf } from './pattern.js';

const TWR = { com1: { act: 118300, sby: 121700 }, com2: { act: 125650, sby: 121500 }, rx: { com1: true, com2: false }, mic: 'com1' };
const P18 = patternOf({ runways: [K.runways[0]], pattern: { 18: 'left' } }, '18');
const ON = { p: [13, 1075, 3.4], t: [0, 1040, 0.6], hfov: 52 };
// 8.6 times the square root of the tire pressure in PSI (AFH Chapter 9), in knots
export const vp = (psi) => 8.6 * Math.sqrt(psi);
export const PSI = { main: 38, nose: 45 };
// a tire from the side: on the road, pushing the water away, or lifted onto a wedge of water. lift 0..1
export function tire(lift = 0, o = {}) {
  const y = 118 - 9 * lift, w = 10 + 6 * lift, dead = lift > 0.98;
  return `<svg class="wetfig" viewBox="0 0 320 172" role="img" aria-label="${dead ? 'The tire has left the ground and rides on a wedge of water' : lift > 0.3 ? 'Water builds up in front of the tire and starts to lift it' : 'The tire pushes the water away and touches the ground'}">
<rect x="0" y="0" width="320" height="172" rx="8" fill="#eaf3f8"/><rect x="0" y="150" width="320" height="22" fill="#6d7276"/><rect x="0" y="${150 - w}" width="320" height="${w}" fill="#7db6d6" opacity=".85"/>
<path d="M${206 + 6 * lift} 150 L${168 - 18 * lift} 150 Q${190} ${148 - 5 * lift} ${222} ${150 - w - 16 * lift - 4} Q${236} ${150 - w - 10 * lift} 258 ${150 - w} L258 150 Z" fill="#4f97bf" opacity="${0.35 + 0.65 * lift}"/>
<g transform="translate(160 ${y - 22})"><circle r="52" fill="#2b2f33"/><circle r="52" fill="none" stroke="#454b50" stroke-width="5" stroke-dasharray="9 7"/><circle r="25" fill="#d9dde0"/><circle r="7" fill="#6d7276"/>${[0, 60, 120, 180, 240, 300].map((a) => `<circle cx="${(16 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(16 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="3" fill="#8d959b"/>`).join('')}</g>
<path d="M286 26 h-34 m0 0 l9 -6 m-9 6 l9 6" transform="rotate(180 269 26)" stroke="#1d4e6e" stroke-width="3" fill="none"/><text x="282" y="46" text-anchor="end" font-size="13" fill="#1d4e6e">rolling this way</text>
<text x="12" y="24" font-size="14" font-weight="700" fill="#14344a">${o.label || (dead ? 'On top of the water' : lift > 0.3 ? 'The water starts to lift it' : 'On the ground')}</text>${dead ? '<text x="12" y="42" font-size="13" fill="#14344a">No steering, no brakes</text>' : ''}</svg>`;
}
// the speed slider: move it and see when the tire of this airplane leaves the ground
function speedFig(card) {
  const r = card.querySelector('#wv'), out = card.querySelector('#wvo'), fig = card.querySelector('#wfig'), seen = { lo: false, hi: false };
  const draw = () => { const v = +r.value, x = vp(PSI.main), lift = v >= x ? 1 : Math.max(0, (v - 25) / (x - 25)) ** 2 * 0.9; fig.innerHTML = tire(lift); out.innerHTML = `<b>${v} knots.</b> ${v >= x ? 'The water carries the airplane.' : lift > 0.3 ? 'The water pushes harder and harder.' : 'The tire still touches the ground.'}`; if (v >= x) seen.hi = true; else seen.lo = true; };
  r.addEventListener('input', draw); draw();
}
const SLIDER = `<div id="wfig"></div><label class="wetrow" for="wv">Speed <input id="wv" type="range" min="20" max="70" step="1" value="30"></label><p id="wvo" aria-live="polite"></p>`;
const KINDS = tbl([
  ['Fast, on deep water', 'Water of <b>1/10 inch</b> or more. The wheel rides up on it. No steering and no brakes. It starts at a high speed, and then it can go on when you are slower.'],
  ['Slower, on a smooth wet runway', 'A film <b>thinner than a hair</b> is enough when the runway is smooth, or black with rubber from many landings. It is as slippery as wet ice.'],
  ['With locked wheels', 'You brake too hard and the wheels stop turning. The rubber gets hot, the water turns to <b>steam</b>, and the steam carries the tire, even below 20 knots. Let go of the brakes so that the wheels turn again.']], ['Three ways to lose the ground', 'What happens']);
const LAND = [['Choose the runway', 'A long one, into the wind. The best is a runway with grooves cut into it: the water runs off.'], ['Touch down slowly', 'As slowly as is safe. Slow means less floating on the water.'], ['Lower the nosewheel, then brake gently', 'Brake up to just before the wheels slide. If they slide, let go at once and let them turn.'], ['Nothing happens? Raise the nose', 'The air slows you down. Brake again when you are slower.'], ['Steer with the rudder', 'It works in the air flow, also when the tires do not hold.']];

export default {
  id: 'wet', title: 'When the runway is wet', where: 'Aviationary Field',
  blurb: 'A tire can float on water. Then there is no steering and no brakes.',
  keep: ['On enough water the tires <b>float</b>. That is <b>hydroplaning</b>: no steering and no brakes.',
    `It can start at about <b>8.6 times the square root of the tire pressure</b>. For the main tires of the 172S (${PSI.main} PSI) that is about ${Math.round(vp(PSI.main))} knots.`,
    'Touch down as slowly as is safe. Brake gently, up to just before the wheels slide.',
    'Brakes do nothing? <b>Let go, raise the nose, let the air slow you down</b>, then brake again.',
    '<b>“Braking action”</b> goes from good to medium, poor and nil. Nil means none at all.'],
  src: 'Airplane Flying Handbook Chapter 9 (hydroplaning: 8.6 times the square root of the tire pressure in PSI, the three kinds, braking technique); AIM 4-3-8 (braking action reports) and 4-3-9 (runway condition); Cessna 172S handbook (tire pressures, landing distance on a dry runway). The airport is fictional.',
  parts: [
    { k: 'look', done: 'You saw how water lifts a tire, at which speed it can start, and how to land and brake.', async run(L) {
      const { c, S, radio } = L; radio.preset(TWR); S.setWet(true); L.pose({ x: 0, y: 1040, hdg: 180 }); c.setView('shot', ON); c.tab('radio');
      await L.info('The rain has just stopped', '<p>Runway 18 is wet, and there are puddles on it. A car can slide on a wet road. An airplane can do that too, and it is faster and lighter on its wheels.</p><p>When a tire <b>floats on water</b>, it is called <b>hydroplaning</b>.</p>', 'How does it happen?');
      await L.info('Move the speed', `${SLIDER}<p class="do">Move the slider until the tire leaves the ground.</p>`, 'Continue', { after: speedFig });
      await L.info('When does it start?', `<p>The FAA has a simple rule. Take the pressure in the tire, take the square root, and multiply it by <b>8.6</b>. That gives the speed in knots.</p>${tbl([['Main tires, ' + PSI.main + ' PSI', `8.6 × ${Math.sqrt(PSI.main).toFixed(1)} = about <b>${Math.round(vp(PSI.main))} knots</b>`], ['Nose tire, ' + PSI.nose + ' PSI', `8.6 × ${Math.sqrt(PSI.nose).toFixed(1)} = about <b>${Math.round(vp(PSI.nose))} knots</b>`]], ['Your Cessna 172S', 'It can start at'])}<p>You cross the start of the runway faster than that. And once the tire floats, it can keep floating when you are slower. A tire with too little air floats earlier.</p>`);
      await L.info('Three kinds', KINDS);
      await L.info('How to land on it', `<ol>${LAND.map((x) => `<li><b>${x[0]}.</b> ${x[1]}</li>`).join('')}</ol><p class="small">The landing distances in the handbook are for a dry runway. On a wet one you need more. Add room.</p>`);
      L.pose({ ...P18.places.final, pitch: -3 }); c.setView('seat'); S.look(0, -5); L.say('Listen…', '<p>You are on final for runway 18. Tower tells you something about the runway.</p>'); await L.hear(T.tWet);
      await L.info('“Braking action”', `${q(T.tWet)}<p>A pilot who landed before you said how well the brakes worked. There are six words for it, from best to worst:</p><p class="wetscale"><b>good</b> · good to medium · <b>medium</b> · medium to poor · <b>poor</b> · <b>nil</b></p><p><b>Nil</b> means that the brakes do nothing. Do not land there.</p>`, 'Finish');
    } },
    { k: 'try', lead: 'A wet runway, step by step, with help.', done: 'You found the speed, knew what to do when the brakes did nothing, and let go when the wheels were sliding.', async run(L) {
      const { c, S, radio } = L; radio.preset(TWR); S.setWet(true); c.tab('radio');
      L.sub('Case 1 of 4'); L.pose({ x: 0, y: 1040, hdg: 180 }); c.setView('shot', ON);
      await L.ask('The speed', `<p>Another airplane has 36 PSI in its main tires. The rule: 8.6 times the square root of the pressure. The square root of 36 is 6.</p><p class="do">From about which speed can its tires float?</p>`, [['36 knots', 'That is the pressure. Take the square root first: 6. Then multiply it by 8.6.'], ['52 knots', '8.6 times 6 is 51.6, so about 52 knots.'], ['310 knots', 'You multiplied by 36. Take the square root first: 6.'], ['6 knots', 'That is only the square root. Multiply it by 8.6.']], 1);
      L.sub('Case 2 of 4'); L.pose({ ...P18.places.shortFinal, pitch: -2 }); c.setView('seat'); S.look(0, -5);
      await L.ask('The touchdown', '<p>You are about to land on the wet runway 18. It has puddles.</p><p class="do">How do you want to touch down?</p>', [['Fast, so that you have good control', 'The faster you roll, the easier the tires float.'], ['As slowly as is safe', 'A slower touchdown means less floating, and less speed to get rid of.'], ['With the brakes on', 'Then the wheels are locked when they touch the water, and they slide at once.'], ['On the nosewheel first', 'Never. The main wheels touch first, like on every landing.']], 1);
      L.sub('Case 3 of 4'); L.pose({ x: 0, y: 1000, hdg: 180 }); S.look(0, -7);
      await L.ask('The brakes do nothing', `<div>${tire(1)}</div><p>All three wheels are on the ground. You brake gently. You do not get slower.</p><p class="do">What do you do?</p>`, [['Brake harder', 'The tires do not touch the runway. More brake only locks the wheels.'], ['Let go of the brakes, raise the nose, and let the air slow you down', 'The air still works when the tires do not. When you are slower, the tires touch again, and then you brake.'], ['Turn the airplane sideways', 'You would slide off the runway.'], ['Switch off the engine', 'Pull the power to idle, of course. But stopping the engine does not give your tires any grip.']], 1);
      L.sub('Case 4 of 4'); L.pose({ x: 0, y: 700, hdg: 180 });
      await L.ask('The wheels slide', '<p>You are slower now, and you brake again. The wheels lock, and the airplane slides straight ahead.</p><p class="do">What do you do first?</p>', [['Let go of the brakes, so that the wheels turn again', 'A wheel that turns can steer and brake. Then you brake again, a little less.'], ['Keep the brakes on: sliding slows you down', 'The rubber gets hot, the water turns to steam, and the steam carries the tire. That can go on until you are very slow.'], ['Pull the parking brake', 'That locks the wheels even more.'], ['Push the nose down hard', 'The wheels are still locked. Let go of the brakes first.']], 0);
      await L.info('The order again', `<ol>${LAND.map((x) => `<li><b>${x[0]}.</b> ${x[1]}</li>`).join('')}</ol>`, 'Finish');
    } },
    { k: 'own', lead: 'Your own landing in the rain. No hints until you answer.', done: 'You chose the runway, kept it straight in a crosswind, and told Tower how the brakes worked.', async run(L) {
      const { c, S, radio } = L; radio.preset(TWR); S.setWet(true); c.tab('info');
      L.sub('Case 1 of 4'); L.pose({ x: -1100, y: 1700, z: 300, hdg: 90 }); c.setView('seat'); S.look(30, -10);
      await L.ask('Which runway?', '<p>It rained hard. The wind is from 190 degrees at 8 knots. Runway 18-36 is 5,000 feet long. Runway 9-27 is 3,150 feet long. Both are wet.</p><p class="do">Which runway do you ask for?</p>', [['Runway 27', 'It is much shorter, and the wind comes from the side. On a wet runway that pushes you off the line.'], ['Runway 36', 'It is long. But the wind is behind you, so you touch down faster.'], ['Runway 18', 'It is the longest, and the wind comes from the front. You touch down slower and have more room.'], ['Runway 9', 'It is much shorter, and the wind comes from the side.']], 2);
      L.sub('Case 2 of 4'); L.pose({ ...P18.places.final, pitch: -3 }); S.look(0, -5); c.tab('radio');
      await L.ask('A report', '<p>The pilot in front of you has just landed on runway 18. Tower tells you: “Braking action nil, reported by a Cessna.”</p><p class="do">What does that mean for you?</p>', [['The brakes work well', 'That would be “good”. Nil is the other end of the list.'], ['The brakes worked a little', 'That would be “poor”.'], ['The brakes did nothing: do not land here now', 'Nil means none. You go around and choose another runway or another airport.'], ['The pilot did not use the brakes', 'The pilot used them, and they had no effect.']], 2);
      L.sub('Case 3 of 4'); L.pose({ x: 2.5, y: 900, hdg: 186 }); S.look(0, -7);
      await L.ask('Wind from the side', '<p>Now the wind blows from the right. Your tires float on a puddle. The nose turns to the right, into the wind, and the whole airplane slides to the left.</p><p class="do">What do you do?</p>', [['Hard left brake', 'The left tire floats too. When it touches again with a locked wheel, it can throw you off the runway.'], ['Off the brakes, and keep the nose straight with the rudder', 'The rudder works in the air, also when the tires do not. Without brakes the wheels turn, and they hold again as soon as they touch.'], ['Hold the brakes and wait', 'Locked wheels keep sliding.'], ['Turn the wheel to the left like in a car', 'That turns the ailerons, not the wheels on the ground. You steer with your feet.']], 1);
      L.sub('Case 4 of 4'); L.pose({ x: -60, y: 640, hdg: 270 }); S.look(0, -4); L.say('Listen…', '<p>You stopped safely and left the runway on A3. The first half was fine. On the last half the brakes hardly worked. Tower calls you.</p>'); await L.hear(T.tAskBrk);
      await L.compose('Help the next pilot', 'The first half was fine. On the last half the brakes hardly worked. Tell Tower: say how the brakes worked, and where.', PCS.braking, async (ids) => {
        if (ids.has('good')) return { why: 'On the last half the brakes hardly worked. That is not “good”.', again: 'Call again.' };
        if (!ids.has('poor')) return { why: ids.has('wet') ? 'That does not help much: Tower knows that it is wet. Say how the brakes worked, with one of the six words.' : 'Say how the brakes worked, with one of the six words.', again: 'Call again.' };
        if (!ids.has('half')) return { why: 'Say where it was slippery.', again: 'Call again.' };
        if (!ids.has('cs')) return { why: 'Say your call sign.', again: 'Call again.' };
        return null;
      }, { freq: 118300, freqName: 'Tower', top: q(T.tAskBrk) });
      await L.info('Now the next pilot knows', '<p>Tower tells it to everybody who lands after you. When reports like this come in, the recorded airport information (ATIS) says: “Braking action advisories are in effect.”</p>', 'Finish');
    } },
  ],
};
