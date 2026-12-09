// Activity 6: build a traffic picture from sound. At a non-towered airport each pilot says where they are; you put
// every airplane on the map in your head, then you look, because not every airplane talks.
import { W, D2R, compass, tbl, q } from './util.js';
import { T } from './lines2.js';
import { patternOf } from './pattern.js';

const TOKS = () => [{ id: 'sky', label: 'Skyhawk 486LM', cls: 't1' }, { id: 'lane', label: 'Skylane 93KE', cls: 't2' }, { id: 'ces', label: 'Cessna 55TG', cls: 't3' }];
const up = (s) => s.replace(/^./, (ch) => ch.toUpperCase());
const slotName = (s) => `${up(compass((Math.atan2(s.x, s.y) / D2R + 360) % 360))} of the airport, ${(Math.hypot(s.x, s.y) / 1852).toFixed(1)} nautical miles out, flying ${compass(s.hdg)}`;
const dep = (p) => ({ x: p.E.x + p.U.x * 560, y: p.E.y + p.U.y * 560, z: 150, hdg: p.T.hdg, pitch: 5 });
function slots(p) {
  const pl = p.places, w = p.wrong;
  return [['departure', dep(p)], ['crosswind', pl.crosswind], ['downwind', pl.downwind], ['base', pl.base], ['final', pl.final], ['entry45', pl.entry45], ['wdownwind', w.downwind], ['wbase', w.base], ['wcrosswind', w.crosswind]].map(([id, s]) => ({ id, x: s.x, y: s.y, hdg: s.hdg, name: slotName(s) }));
}
const LEG = { departure: 'the departure leg: straight ahead, beyond the far end of the runway', crosswind: 'the crosswind leg: just past the far end of the runway, flying across its line toward the pattern side', downwind: 'the downwind leg: alongside the runway on the pattern side, flying opposite to the landing direction',
  base: 'the base leg: before the approach end of the runway, flying across toward its line', final: 'final: lined up with the runway and flying toward it', entry45: 'the 45-degree entry: outside the pattern, flying at an angle toward the middle of the downwind leg' };
const why = (said, side) => (tok, slot) => { const s = said[tok]; return `The call said “${s[0]}”. That is ${LEG[s[1]]}. ${/^w/.test(slot) ? `You put it on the south-west side of the runway. Runway ${side[0]} uses ${side[1]} traffic here, so its whole pattern is north-east of the runway.` : `You put it on ${LEG[slot].split(':')[0]}.`}`; };
const fly = (p) => ({ ...p, spin: true, light: true });
// stopped at the hold line at a slight angle, turned toward the approach end: final is then in the side window, clear of the wing and its strut
const angled = (h) => ({ ...h, hdg: h.hdg - 14 });
const label = (p, text) => ({ x: p.x, y: p.y, z: (p.z || 0) + 45, text });

export default {
  id: 'traffic', title: 'Build a traffic picture from sound', where: 'Cedar Flats (no tower)', ap: 'KXYW',
  blurb: 'Other pilots say where they are. Put each one on the map, then look for the one who never called.',
  keep: ['At an airport with no tower, <b>pilots tell each other where they are</b>. A call has four parts: the airport, who is talking, where they are and what they plan, then the airport again.',
    'Turn every call into a <b>place</b>: which leg, which side of the runway, moving which way.',
    '<b>Left or right traffic</b> decides which side of the runway the pattern is on. “Right downwind runway 33” is on the right of a pilot landing on 33.',
    '<b>Then look.</b> Radios are not required at an airport like this, and a radio can fail. The picture from sound is never complete.',
    'Before you roll onto a runway, <b>look along final yourself</b>.'],
  src: 'AIM 4-1-9 (traffic advisory practices and self-announce phraseology at airports without operating towers); AC 90-66C (traffic patterns, 45-degree entry, radios not required, see and avoid); 14 CFR 91.113(g) (an aircraft on final approach to land has the right of way over aircraft on the surface). The airport is fictional, and the 1,200 m pattern spacing is illustrative. Airplanes far away are drawn larger than life so that they can be found on a screen.',
  parts: [
    { k: 'look', done: 'You heard four calls and saw where each one put its airplane.', async run(L) {
      const { c, S, bd } = L; const p = patternOf(W, '33'), pl = p.places; L.pose(pl.holdShort); bd.setWind(320, 8); c.tab('diagram');
      const AERIAL = { p: [-1300, -2500, 1300], t: [500, 100, 0], hfov: 58 };
      await L.info('No tower here', `<p>Cedar Flats has no tower, so nobody tells you where the other airplanes are. Each pilot says where they are on the airport’s shared frequency: the CTAF (Common Traffic Advisory Frequency), 122.8. From those calls, you build the picture in your head.</p><p>The Diagram tab below shows Cedar Flats from above, with north up. The wind is from the north-west, so everyone is using <b>runway 33</b>: taking off and landing toward the north-west.</p>`, 'The pattern');
      bd.setPattern(p, { showTrack: true }); c.setView('shot', AERIAL); c.setMarks([label({ x: 0, y: 0, z: 0 }, 'Runway 15-33')]);
      await L.info('The traffic pattern', `<p>The dashed loop in the Diagram tab is the traffic pattern: the path airplanes fly around runway 33. Pilots say where they are by naming its parts, the legs:</p>${tbl([['Departure', 'straight ahead after takeoff'], ['Crosswind', 'after the first turn: flying across, past the far end'], ['Downwind', 'alongside the runway, flying opposite to landing'], ['Base', 'flying across again, before the approach end'], ['Final', 'lined up with the runway, coming in to land'], ['45-degree entry', 'joining from outside: at an angle toward the middle of downwind (the straight dashed line)']])}<p>Here, runway 33 uses <b>right traffic</b>: every turn is to the right. So the whole pattern lies north-east of the runway. The 3D view looks at the airport from high up, south-west of it.</p>`, 'First call');
      bd.setTokens(TOKS());
      const put = (id, pos, text) => { S.setOther(id, fly(pos)); bd.show(id, pos); marks[id] = label(pos, text); c.setMarks(Object.values(marks)); }, marks = {};
      L.say('Listen…', '<p>A pilot is calling on 122.8.</p>'); await L.hear(T.xSkyDw33); put('sky', pl.downwind, 'Skyhawk 486LM');
      await L.phrases('The Skyhawk’s call', '<p>Look at the call one part at a time.</p>', T.xSkyDw33, {
        to: { tip: 'Who the call is for: every pilot at Cedar Flats. Other airports also use 122.8, so the airport name comes first.' },
        cs: { tip: 'Who is talking: a Skyhawk, N486LM.' },
        pos: { tip: '“Midfield right downwind runway three three”: on the downwind leg, level with the middle of the runway. “Right” means the right-hand pattern for runway 33, north-east of the runway. The Skyhawk is now on the map, and labelled in the 3D view.', go: () => c.tab('diagram') },
        name: { tip: 'The airport again, for anyone who missed the first words.' },
      });
      L.say('Listen…', '<p>Another pilot is calling.</p>'); await L.hear(T.xLane10S); bd.show('lane', { x: 0, y: -2780, hdg: 0 });
      await L.info('The Skylane', `${q(T.xLane10S)}<p>The Skylane is 10 miles south, at 3,500 feet, coming to land. That is far off this map, so its marker sits on the bottom edge. It is not in the pattern yet. In a few minutes it will join it, arriving from the south.</p>`, 'Next call');
      L.say('Listen…', '<p>The Skyhawk is calling again.</p>'); await L.hear(T.xSkyBase33); put('sky', pl.base, 'Skyhawk 486LM');
      await L.info('The Skyhawk has moved', `${q(T.xSkyBase33)}<p>It flew to the end of the downwind leg and is turning right onto base. Base is before the approach end of runway 33, flying across toward the runway’s line. One more turn puts it on final.</p><p>Keep your picture up to date: each new call moves an airplane.</p>`, 'Next call');
      L.say('Listen…', '<p>The Skyhawk is calling again.</p>'); await L.hear(T.xSkyFinal33); put('sky', { ...pl.final, pitch: -3 }, 'Skyhawk 486LM');
      c.setView('shot', { p: [190, -407, 6], t: [634, -1098, 52], hfov: 50 }); c.setMarks([label({ ...pl.final, z: pl.final.z - 20 }, 'Skyhawk 486LM, on final'), { x: pl.holdShort.x, y: pl.holdShort.y, z: 5, text: 'You' }]);
      await L.info('The Skyhawk from the ground', `${q(T.xSkyFinal33)}<p>You are at the hold line of runway 33: the yellow lines where you wait before entering the runway. This view looks past your airplane along the final approach. The Skyhawk is where its call said: lined up with the runway, coming toward it.</p><p>Hear it, place it, then find it with your eyes. That last step matters most, as you will see.</p>`, 'Finish');
      c.setView('seat'); c.setMarks([]);
    } },
    { k: 'try', lead: 'Three calls for runway 15. You place each airplane, then find one from the seat.', done: 'You placed three airplanes from their calls and found the one on final with your own eyes.', async run(L) {
      const { c, S, bd } = L; const p = patternOf(W, '15'), pl = p.places; L.pose(angled(pl.holdShort)); bd.setWind(160, 10); c.tab('diagram');
      const calls = [T.xCesDep15, T.xLane45L15, T.xSkyFinal15];
      await L.info('Your turn: runway 15', `<p>Another day. The wind is from the south-east, so the runway in use is 15: taking off and landing toward the south-east. At Cedar Flats, runway 15 uses <b>left traffic</b> (the Airport tab says so).</p><p>You are in N172AV at the hold line of runway 15, ready to depart. You stopped at a slight angle, nose turned a little toward the approach end. That puts the final approach in your side window, not behind the wing. Three pilots will call. Then you put each airplane on the map.</p><p class="small">This time the map shows no pattern line. Work out the legs from the runway and the turn direction.</p>`, 'Listen');
      S.setOther('ces', fly(dep(p))); S.setOther('lane', fly(pl.entry45)); S.setOther('sky', fly({ ...pl.final, pitch: -3 }));
      L.say('Listen…', '<p>Three calls on 122.8.</p>'); for (const l of calls) await L.hear(l, 700);
      await L.board('Your traffic picture', `<p>Runway 15 is in use, with left traffic.</p><details class="calls" open><summary>The three calls</summary>${calls.map(q).join('')}</details>`, TOKS(), slots(p), { ces: 'departure', lane: 'entry45', sky: 'final' },
        why({ ces: ['departing runway one five', 'departure'], lane: ['on the forty-five, entering left downwind runway one five', 'entry45'], sky: ['final runway one five', 'final'] }, ['15', 'left']),
        { buttons: [{ id: 'replay', t: 'Hear the calls again' }], onButton: async () => { for (const l of calls) await c.replay(l); }, right: 'The Cessna is climbing straight out beyond the far end. The Skylane is coming in at an angle toward the downwind leg, on the north-east side. The Skyhawk is lined up to land.' });
      await L.find('Find the Skyhawk', '<p>You are about to use runway 15, and the Skyhawk says it is on final for it. Never roll onto a runway because of a radio call alone. Look along final yourself.</p><p class="do">Final for runway 15 is off to your left. Turn your head left until the Skyhawk is in the ring, then press Traffic in sight.</p>', () => S.others.sky.p, { tol: 5, button: 'Traffic in sight' });
      c.setMarks([{ x: pl.final.x, y: pl.final.y, z: pl.final.z + 14, text: 'Skyhawk 486LM, on final' }]);
      await L.ask('Skyhawk on final', '<p>You see the Skyhawk on final, about half a mile from the runway. You are still at the hold line of runway 15.</p><p class="do">What do you do now?</p>', [['Wait until it lands and clears the runway', 'The airplane on final has the right of way over you on the ground. Stay behind the hold line until it is off the runway.'], ['Take off quickly, before it reaches the runway', 'An airplane on final approach has the right of way. Rolling onto the runway in front of it forces it to go around (give up the landing and climb away), or worse.'], ['Announce “departing runway one five” and take off', 'A radio call does not make it safe to go. The Skyhawk is half a mile out, and it has the right of way.']], 0);
      c.setMarks([]);
    } },
    { k: 'own', lead: 'New calls, and one check that only your eyes can make.', done: 'You built the picture from three calls, and you saw why the picture from sound is never the whole picture.', async run(L) {
      const { c, S, bd } = L; const p = patternOf(W, '15'), pl = p.places; L.pose(angled(pl.holdShort)); bd.setWind(160, 10); c.tab('diagram');
      const calls = [T.xSkyDw15, T.xCesBase15, T.xLaneXw15], nordo = { x: p.T.x - p.U.x * 300, y: p.T.y - p.U.y * 300, z: 36, hdg: p.T.hdg, pitch: -3 };
      S.setOther('sky', fly(pl.downwind)); S.setOther('ces', fly(pl.base)); S.setOther('lane', fly(pl.crosswind)); S.setOther('nordo', { ...nordo, spin: true, tint: '#e0b810' });
      await L.info('Runway 15 again', '<p>You are at the hold line of runway 15 at Cedar Flats, ready to depart. Runway 15 uses left traffic. Three pilots will call. Place each airplane on the map, then decide whether you can take the runway.</p>', 'Listen');
      L.say('Listen…', '<p>Three calls on 122.8.</p>'); for (const l of calls) await L.hear(l, 700);
      await L.board('Your traffic picture', '<p>Runway 15 is in use, with left traffic. The calls are also in the Transcript tab.</p>', TOKS(), slots(p), { sky: 'downwind', ces: 'base', lane: 'crosswind' },
        why({ sky: ['midfield left downwind runway one five', 'downwind'], ces: ['left base runway one five', 'base'], lane: ['left crosswind runway one five', 'crosswind'] }, ['15', 'left']),
        { buttons: [{ id: 'replay', t: 'Hear the calls again' }], onButton: async () => { for (const l of calls) await c.replay(l); }, right: 'The Skyhawk is on downwind, alongside the runway on the north-east side. The Cessna is on base, about to turn final. The Skylane has just turned crosswind after takeoff.' });
      const r = await L.find('Look before you go', '<p>From the calls, nobody is on final yet. The nearest is the Cessna on base. Final for runway 15 is off to your left.</p><p class="do">Look along final. If an airplane is there, put it in the ring and press Traffic in sight. If not, press Final is clear.</p>', nordo, { tol: 6, button: 'Traffic in sight', none: 'Final is clear' });
      c.setView('seat'); L.lookAt(nordo); c.setMarks([{ x: nordo.x, y: nordo.y, z: nordo.z + 12, text: 'No radio call' }]);
      await L.info(r.none ? 'Final was not clear' : 'An airplane nobody announced', `<p>${r.none ? 'Look again: your view is now turned toward it. ' : ''}A yellow airplane is on short final for runway 15, close in and about to land. It never made a call. Maybe its radio failed, or it has none. At an airport like Cedar Flats, a radio is not required.</p><p>${r.none ? 'If you had rolled onto the runway, you would have been in its way. ' : 'You found it because you looked. '}Your picture from sound holds only the pilots who talk. Before you enter a runway, look along final. In the pattern, keep looking outside.</p>`, 'Finish');
      c.setMarks([]);
    } },
  ],
};
