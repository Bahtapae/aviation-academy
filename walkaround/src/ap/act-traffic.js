// Activity 6: build a traffic picture from sound. At a non-towered airport each pilot says where they are; you put
// every airplane on the map in your head, then you look, because not every airplane talks.
import { W, D2R, compass, tbl, q } from './util.js';
import { T } from './lines2.js';
import { patternOf } from './pattern.js';

const TOKS = () => [{ id: 'sky', label: 'Skyhawk 486LM', cls: 't1' }, { id: 'lane', label: 'Skylane 93KE', cls: 't2' }, { id: 'ces', label: 'Cessna 55TG', cls: 't3' }];
const up = (s) => s.replace(/^./, (ch) => ch.toUpperCase());
const slotName = (s) => `${up(compass((Math.atan2(s.x, s.y) / D2R + 360) % 360))} of the airport, about ${(Math.hypot(s.x, s.y) / 1852).toFixed(1)} nautical miles out, pointing ${compass(s.hdg)}`;
const dep = (p) => ({ x: p.E.x + p.U.x * 560, y: p.E.y + p.U.y * 560, z: 150, hdg: p.T.hdg, pitch: 5 });
function slots(p) {
  const pl = p.places, w = p.wrong;
  return [['departure', dep(p)], ['crosswind', pl.crosswind], ['downwind', pl.downwind], ['base', pl.base], ['final', pl.final], ['entry45', pl.entry45], ['wdownwind', w.downwind], ['wbase', w.base], ['wcrosswind', w.crosswind]].map(([id, s]) => ({ id, x: s.x, y: s.y, hdg: s.hdg, name: slotName(s) }));
}
const LEG = { departure: 'the departure leg: straight ahead, beyond the far end of the runway', crosswind: 'the crosswind leg: just past the far end of the runway, flying across it toward the pattern side', downwind: 'the downwind leg: alongside the runway on the pattern side, flying opposite to the landing direction',
  base: 'the base leg: before the approach end, flying across toward the line of the runway', final: 'final: lined up with the runway and flying toward it', entry45: 'the 45-degree entry: outside the pattern, flying toward the middle of the downwind leg at an angle' };
const why = (said, side) => (tok, slot) => { const s = said[tok]; return `The call said “${s[0]}”. That is ${LEG[s[1]]}. ${/^w/.test(slot) ? `You put it on the south-west side of the runway. Runway ${side[0]} uses ${side[1]} traffic here, so its whole pattern is north-east of the runway.` : `You put it on ${LEG[slot].split(':')[0]}.`}`; };
const fly = (p) => ({ ...p, spin: true, light: true });
// stopped at the hold line at a slight angle, turned toward the approach end: final is then in the side window, clear of the wing and its strut
const angled = (h) => ({ ...h, hdg: h.hdg - 14 });
const label = (p, text) => ({ x: p.x, y: p.y, z: (p.z || 0) + 45, text });

export default {
  id: 'traffic', title: 'Build a traffic picture from sound', where: 'Cedar Flats (no tower)', ap: 'KXYW',
  blurb: 'Other pilots say where they are. Put each one on the map, then look for the one who never called.',
  keep: ['At an airport with no tower, <b>pilots tell each other where they are</b>. Each call: the airport, who is talking, where they are and what they intend, the airport again.',
    'Turn every call into a <b>place</b>: which leg, which side of the runway, moving which way.',
    '<b>Left or right traffic</b> decides the side. “Right downwind runway 33” is on the right of a pilot landing on 33.',
    '<b>Then look.</b> Radios are not required at an airport like this, and a radio can fail. The picture from sound is never complete.',
    'Before you roll onto a runway, <b>look along final yourself</b>.'],
  src: 'AIM 4-1-9 (traffic advisory practices and self-announce phraseology at airports without operating towers); AC 90-66C (traffic patterns, 45-degree entry, radios not required, see and avoid); 14 CFR 91.113(g) (an aircraft on final approach to land has the right of way over aircraft on the surface). The airport is fictional, and the 1,200 m pattern spacing is illustrative. Airplanes far away are drawn larger than life so that they can be found on a screen.',
  parts: [
    { k: 'look', done: 'You heard four calls and saw where each one put its airplane.', async run(L) {
      const { c, S, bd } = L; const p = patternOf(W, '33'), pl = p.places; L.pose(pl.holdShort); bd.setWind(320, 8); c.tab('diagram');
      const AERIAL = { p: [-1300, -2500, 1300], t: [500, 100, 0], hfov: 58 };
      await L.info('No controller: you build the picture', `<p>Cedar Flats has no tower. Nobody tells you where the other airplanes are. Each pilot says it on the airport's common frequency (CTAF, 122.8), and you build the picture in your head.</p><p>The map in the tab below shows Cedar Flats from above, north up. The wind is from the north-west, so everyone is using <b>runway 33</b>: taking off and landing toward the north-west.</p>`, 'The pattern');
      bd.setPattern(p, { showTrack: true }); c.setView('shot', AERIAL); c.setMarks([label({ x: 0, y: 0, z: 0 }, 'Runway 15-33')]);
      await L.info('The traffic pattern', `<p>The dashed line on the map is the path airplanes fly around runway 33. Pilots say where they are by naming its parts:</p>${tbl([['Departure', 'straight ahead after takeoff'], ['Crosswind', 'the first turn, across the far end'], ['Downwind', 'back alongside the runway, opposite to landing'], ['Base', 'the turn toward the runway, before its approach end'], ['Final', 'lined up with the runway, coming in to land']])}<p>At this airport runway 33 uses <b>right</b> traffic: every turn is to the right, so the whole pattern lies north-east of the runway. The 3D view shows it from high above the south-west.</p>`, 'First call');
      bd.setTokens(TOKS());
      const put = (id, pos, text) => { S.setOther(id, fly(pos)); bd.show(id, pos); marks[id] = label(pos, text); c.setMarks(Object.values(marks)); }, marks = {};
      L.say('Listen…', '<p>A pilot is calling on 122.8.</p>'); await L.hear(T.xSkyDw33); put('sky', pl.downwind, 'Skyhawk 486LM');
      await L.phrases('Where is the Skyhawk?', '<p>Take the call apart.</p>', T.xSkyDw33, {
        to: { tip: 'Who the call is for: every pilot flying at Cedar Flats. Other airports share 122.8, so the name comes first.' },
        cs: { tip: 'Who is talking: a Skyhawk, N486LM.' },
        pos: { tip: '“Midfield right downwind runway three three”: on the downwind leg, level with the middle of the runway, on the right-hand side for runway 33. The Skyhawk is on the map now, and labelled in the view from above.', go: () => c.tab('diagram') },
        name: { tip: 'The airport again, for anyone who missed the first words.' },
      });
      L.say('Listen…', '<p>Another pilot.</p>'); await L.hear(T.xLane10S); bd.show('lane', { x: 0, y: -2780, hdg: 0 });
      await L.info('Where is the Skylane?', `${q(T.xLane10S)}<p>Ten miles south, at 3,500 ft, coming to land. That is far off the bottom of this map, so its marker sits on the bottom edge. It is not in the pattern yet, but in a few minutes it will be, arriving from the south.</p>`, 'Next call');
      L.say('Listen…', '<p>The Skyhawk again.</p>'); await L.hear(T.xSkyBase33); put('sky', pl.base, 'Skyhawk 486LM');
      await L.info('The Skyhawk has moved', `${q(T.xSkyBase33)}<p>It flew to the end of the downwind leg and is now turning right onto base: before the approach end of runway 33, flying toward the line of the runway. One more turn and it will be on final.</p><p>A picture from sound has to be kept up to date. Each new call moves an airplane.</p>`, 'Next call');
      L.say('Listen…', '<p>The Skyhawk again.</p>'); await L.hear(T.xSkyFinal33); put('sky', { ...pl.final, pitch: -3 }, 'Skyhawk 486LM');
      c.setView('shot', { p: [190, -407, 6], t: [634, -1098, 52], hfov: 50 }); c.setMarks([label({ ...pl.final, z: pl.final.z - 20 }, 'Skyhawk 486LM, on final'), { x: pl.holdShort.x, y: pl.holdShort.y, z: 5, text: 'You' }]);
      await L.info('From the ground: there it is', `${q(T.xSkyFinal33)}<p>You are at the hold line of runway 33, and this view looks past your airplane along the final approach. The Skyhawk is where its call said: lined up with the runway, coming toward it.</p><p>Hear it, place it, then find it with your eyes. That last step matters most, as you will see.</p>`, 'Finish');
      c.setView('seat'); c.setMarks([]);
    } },
    { k: 'try', lead: 'Three calls for runway 15. You place each airplane, then find one from the seat.', done: 'You placed three airplanes from their calls and found the one on final with your own eyes.', async run(L) {
      const { c, S, bd } = L; const p = patternOf(W, '15'), pl = p.places; L.pose(angled(pl.holdShort)); bd.setWind(160, 10); c.tab('diagram');
      const calls = [T.xCesDep15, T.xLane45L15, T.xSkyFinal15];
      await L.info('Your turn: runway 15', `<p>Another day. The wind is from the south-east, so the runway in use is <b>15</b>: taking off and landing toward the south-east. At Cedar Flats, runway 15 uses <b>left</b> traffic (it is in the Airport tab).</p><p>You are in N172AV at the hold line of runway 15, ready to depart. You stopped at a slight angle, turned toward the approach end, so that the final approach is in your side window and not behind the wing. Three pilots will call. Then you put each airplane on the map.</p><p class="small">The map shows no pattern line this time. Work out where the legs are from the runway and the turn direction.</p>`, 'Listen');
      S.setOther('ces', fly(dep(p))); S.setOther('lane', fly(pl.entry45)); S.setOther('sky', fly({ ...pl.final, pitch: -3 }));
      L.say('Listen…', '<p>Three calls on 122.8.</p>'); for (const l of calls) await L.hear(l, 700);
      await L.board('Where is everyone?', `<details class="calls" open><summary>The three calls</summary>${calls.map(q).join('')}</details>`, TOKS(), slots(p), { ces: 'departure', lane: 'entry45', sky: 'final' },
        why({ ces: ['departing runway one five', 'departure'], lane: ['on the forty-five, entering left downwind runway one five', 'entry45'], sky: ['final runway one five', 'final'] }, ['15', 'left']),
        { buttons: [{ id: 'replay', t: 'Hear the calls again' }], onButton: async () => { for (const l of calls) await c.replay(l); }, right: 'Right. The Cessna is climbing straight out beyond the far end, the Skylane is coming in at an angle toward the downwind leg on the north-east side, and the Skyhawk is lined up to land.' });
      await L.find('Now find the one that matters to you', '<p>You are about to use runway 15, and the Skyhawk said it is on final for it. Never roll onto a runway on the strength of a radio call alone: look along final yourself.</p><p>Final for runway 15 is off to your left. Drag the view to the left until you see along the final approach, find the Skyhawk and put it in the ring.</p>', () => S.others.sky.p, { tol: 5, button: 'Traffic in sight' });
      c.setMarks([{ x: pl.final.x, y: pl.final.y, z: pl.final.z + 14, text: 'Skyhawk 486LM, on final' }]);
      await L.ask('The Skyhawk is on final', '<p>You have it in sight, about half a mile from the runway. What do you do?</p>', [['Stay behind the hold line until it has landed and is off the runway', 'Right. The airplane on final has the right of way over you on the ground.'], ['Take off quickly before it gets here', 'An airplane on final approach has the right of way. Pulling out in front of it forces it to go around, or worse.'], ['Announce “departing runway one five” and go', 'Announcing does not make it safe. The Skyhawk is half a mile out and it has the right of way.']], 0);
      c.setMarks([]);
    } },
    { k: 'own', lead: 'New calls, and one check that only your eyes can make.', done: 'You built the picture from three calls, and you saw why the picture from sound is never the whole picture.', async run(L) {
      const { c, S, bd } = L; const p = patternOf(W, '15'), pl = p.places; L.pose(angled(pl.holdShort)); bd.setWind(160, 10); c.tab('diagram');
      const calls = [T.xSkyDw15, T.xCesBase15, T.xLaneXw15], nordo = { x: p.T.x - p.U.x * 300, y: p.T.y - p.U.y * 300, z: 36, hdg: p.T.hdg, pitch: -3 };
      S.setOther('sky', fly(pl.downwind)); S.setOther('ces', fly(pl.base)); S.setOther('lane', fly(pl.crosswind)); S.setOther('nordo', { ...nordo, spin: true, tint: '#e0b810' });
      await L.info('Runway 15 again', '<p>You are at the hold line of runway 15 at Cedar Flats, ready to depart. Runway 15 uses left traffic. Three pilots call. Place each airplane, then decide whether you can go.</p>', 'Listen');
      L.say('Listen…', '<p>Three calls on 122.8.</p>'); for (const l of calls) await L.hear(l, 700);
      await L.board('Where is everyone?', '<p class="small">The calls are in the Transcript tab, and “Hear the calls again” replays them.</p>', TOKS(), slots(p), { sky: 'downwind', ces: 'base', lane: 'crosswind' },
        why({ sky: ['midfield left downwind runway one five', 'downwind'], ces: ['left base runway one five', 'base'], lane: ['left crosswind runway one five', 'crosswind'] }, ['15', 'left']),
        { buttons: [{ id: 'replay', t: 'Hear the calls again' }], onButton: async () => { for (const l of calls) await c.replay(l); }, right: 'The Skyhawk is alongside the runway on the north-east side, the Cessna is on base about to turn final, and the Skylane has just turned crosswind after takeoff.' });
      const r = await L.find('Can you take the runway?', '<p>By the calls, nobody is on final yet: the nearest is the Cessna on base. Check final for runway 15 yourself, off to your left.</p><p>If you see an airplane on final, put it in the ring and press <b>Traffic in sight</b>. If final is clear, press <b>Final is clear</b>.</p>', nordo, { tol: 6, button: 'Traffic in sight', none: 'Final is clear' });
      c.setView('seat'); L.lookAt(nordo); c.setMarks([{ x: nordo.x, y: nordo.y, z: nordo.z + 12, text: 'No radio call' }]);
      await L.info(r.none ? 'Final was not clear' : 'An airplane nobody announced', `<p>${r.none ? 'Look again: your view is now turned toward it. ' : ''}A yellow airplane is on short final for runway 15. It never made a call. Perhaps its radio has failed, perhaps it has none: at an airport like Cedar Flats a radio is not required.</p><p>${r.none ? 'Had you rolled onto the runway, you would have been in its way. ' : 'You found it because you looked. '}The picture you build from sound holds only the pilots who talk. Before you enter a runway, look along final. In the pattern, keep looking outside.</p>`, 'Finish');
      c.setMarks([]);
    } },
  ],
};
