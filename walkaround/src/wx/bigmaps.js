// Section 6, Weather: two Study lessons that start from zero. "High and low pressure, and why the wind blows", and "The
// big weather maps and the full briefing". Their figures are in pmap.js: the map computes its lines and its wind arrows
// from the same pressure. Facts from the Aviation Weather Handbook, FAA-H-8083-28B: 8.2 to 8.4 (pressure, altimeter), 10.3
// to 10.5 (what makes the wind), 25.2 (surface analysis), 27.9.1 (significant weather), 27.10 (prog charts), 3.3.1.1 (the
// standard briefing), and for the altimeter also PHAK chapter 8, FAA-H-8083-25C.
// Steps as in lessons.js. fig: the step has no 3D picture, its figure gets the room.
import { fmtInt } from './codes.js';
import { orderList } from './pmap.js';

const PAIR = (o = {}) => ['pmap', { day: 'pair', cap: 'A map of the air pressure, fictional', ...o }];
const ABC = [['A', 760, 410], ['B', 470, 640], ['C', 120, 120]];
const near = (v) => (Math.round(v * 100) / 100).toFixed(2);

export const PRESSURE = { id: 'pressure', title: 'High and low pressure, and why the wind blows', ch: [8, 10], about: 'What the air weighs, what the lines on a weather map mean, and which way the wind goes.', src: 'FAA-H-8083-28B, 8.2 to 8.4 (pressure and altimeter) and 10.3 to 10.5 (wind)',
  steps: [
    { k: 'try', fig: true, h: 'Air has weight', pn: [['air', { alt: 0 }]], src: 'FAA-H-8083-28B, 8.2 (atmospheric pressure)',
      t: 'Air is light, but there are many miles of it above you, and it presses down on everything. That push is the [[pressure|air pressure]]. Climb, and watch how much air is still above the airplane.',
      do: { ctl: [{ id: 'h', type: 'range', label: 'Your height above the sea', min: 0, max: 10000, step: 1000, val: 0, fmt: (v) => `${fmtInt(v)} ft` }],
        run: (s, x) => { x.pane(0, 'air', { alt: s.h }); x.note(s.h ? `${fmtInt(s.h)} ft up, about ${(29.92 - s.h / 1000).toFixed(2)} inches. The air below you no longer presses on you.` : 'At sea level, on a standard day: 29.92 inches of mercury. On weather maps the same push is written as 1013.2 millibars.'); },
        goal: (s) => s.h >= 6000, goalText: 'Drag the slider to 6,000 ft or higher and watch the pressure go down.' },
      ok: 'The higher you are, the less air is above you, so the pressure falls: by about 1 inch of mercury for every 1,000 ft in the air you fly in. Your altimeter is built on exactly this. It measures the pressure and shows it as a height.' },
    { k: 'worked', fig: true, h: 'Highs, lows and the lines between them', pn: [PAIR({ letters: [['A', 760, 410], ['B', 120, 640]] })], src: 'FAA-H-8083-28B, 25.2 (surface analysis: isobars, highs and lows)',
      t: 'The pressure is not the same everywhere. A weather map draws a line through all the places that have the same pressure. Such a line is an [[isobar]]. The number on it is the pressure in millibars.',
      do: { tap: [
        ['pc#H', 'The H', null, '<b>High.</b> Here the pressure is higher than all around it. Highs usually bring fair weather. In winter, fog can lie in the valleys.'],
        ['pc#L', 'The L', null, '<b>Low.</b> Here the pressure is lower than all around it. Lows usually bring clouds and rain.'],
        ['pc#iso', 'A line', null, '<b>Isobar.</b> The same pressure everywhere on the line. From one line to the next it is 4 millibars.'],
        ['pc#A', 'A: lines close together', null, 'At A the pressure changes a lot over a short distance. It is like a steep hill: the push is strong.'],
        ['pc#B', 'B: lines far apart', null, 'At B the pressure hardly changes. It is like nearly flat ground: the push is weak.'],
      ] },
      ok: 'H is a high, L is a low, and the lines show how the pressure falls from one to the other. Close lines mean a strong push, wide lines a weak one.' },
    { k: 'try', fig: true, h: 'Three things make the wind', pn: [PAIR({ mode: 'pgf' })], src: 'FAA-H-8083-28B, 10.3 to 10.5',
      t: 'Wind is air that moves from where the pressure is higher to where it is lower. But it does not go straight. Add the three forces one after another and watch the arrows.',
      do: { ctl: [{ id: 'm', type: 'seg', label: 'What acts on the air', val: 'pgf', opts: [['pgf', '1 The pressure'], ['aloft', '2 Add the turning earth'], ['ground', '3 Add the ground']] }],
        run: (s, x) => { x.pane(0, 'pmap', PAIR({ mode: s.m })[1]);
          x.note({ pgf: '<b>The pressure alone.</b> It pushes the air straight across the lines, from the high to the low. Where the lines are close, the arrows are long.', aloft: '<b>The earth turns under the air.</b> In the Northern Hemisphere this bends the wind to the right. High up, it ends up blowing along the lines, not across them.', ground: '<b>Near the ground, hills, trees and houses slow the wind.</b> A slower wind is bent less, so it crosses the lines at an angle, toward the low.' }[s.m]); },
        goal: (s, seen) => seen.m.size >= 3, goalText: 'Press 2, then 3, and watch which way the arrows turn.' },
      ok: 'In the Northern Hemisphere the wind near the ground goes clockwise around a high and out of it. It goes counterclockwise around a low and into it. High up it follows the lines.' },
    { k: 'guided', fig: true, h: 'Find the strongest wind', pn: [PAIR({ letters: ABC, apt: false })], src: 'FAA-H-8083-28B, 10.3.1 (pressure gradient force)',
      t: 'The arrows are gone. You only need the lines.',
      do: { ask: { type: 'pick', stem: 'Where is the wind strongest: at A, at B or at C?', ok: 'pc#A', hint: 'Look at how close the lines are at each letter.', opts: [
        ['pc#A', 'at A', ''], ['pc#B', 'at B', 'At B the lines are farther apart than at A. The push is weaker there.'], ['pc#C', 'at C', 'At C the lines are far apart. The pressure hardly changes, so the wind is light.']],
        ex: 'At A the lines are closest. The pressure falls fast over a short distance, so the push on the air is strong and so is the wind.', rv: { pn: [PAIR({ mode: 'ground', letters: ABC, apt: false })] } } } },
    { k: 'guided', fig: true, h: 'Which way does it blow at your airport?', pn: [PAIR({})], src: 'FAA-H-8083-28B, 10.4 and 10.5 (wind around highs and lows)',
      t: 'Your airport, KXYZ, is the star. The high is to the west of it and the low is to the east.',
      do: { ask: { type: 'choice', stem: 'Where does the wind on the ground at KXYZ come from?', ok: 1, hint: 'Follow the circle around the high with your finger: clockwise. Which way do you move on its east side?', c: [
        { t: 'From the south-east', w: 'That is the wrong way around. It would be clockwise around the low and counterclockwise around the high.' },
        { t: 'From the north-west', w: '' },
        { t: 'Straight from the west, from the high to the low', w: 'The pressure pushes it that way, but the turning earth bends it to the right.' }],
        ex: 'Clockwise around the high means southward on its east side. Counterclockwise around the low means southward on its west side. Both agree: the wind comes from the north. The ground lets it slip a little toward the low, so it comes from the north-west.', rv: { pn: [PAIR({ mode: 'ground' })] } } } },
    { k: 'try', fig: true, h: 'From a high to a low, look out below', pn: [['hilo', { k: 0 }]], src: 'FAA-H-8083-28B, 8.4 (altimetry); PHAK FAA-H-8083-25C, chapter 8',
      t: 'You leave in the high with your altimeter set to 30.20. You hold exactly 3,500 ft on it, all the way to the low.',
      do: { ctl: [{ id: 'd', type: 'range', label: 'How far you have flown', min: 0, max: 100, step: 5, val: 0, fmt: (v) => `${v} of 100 NM` }, { id: 'set', type: 'seg', label: 'Your altimeter', val: 0, opts: [[0, 'Still set to 30.20'], [1, 'Set to the pressure here']] }],
        run: (s, x) => { const p = 30.2 - 0.6 * (s.d / 100), low = Math.round((30.2 - p) * 1000 / 10) * 10; x.pane(0, 'hilo', { k: s.d / 100, set: s.set });
          x.note(s.set ? `Set to ${near(p)}, the pressure at this place. Now 3,500 ft on the altimeter is really 3,500 ft.` : s.d < 5 ? 'Here the setting is right: 3,500 ft on the altimeter, 3,500 ft in truth.' : `The pressure here is ${near(p)}. The altimeter still shows 3,500 ft, but you are ${low} ft lower than it says.${s.d >= 80 ? ' <b>The hill is close below you.</b>' : ''}`); },
        goal: (s, seen) => s.d >= 80 && s.set === 1 && seen.set.size >= 2 || (seen.d && Math.max(...seen.d) >= 80 && seen.set.size >= 2), goalText: 'Fly to 80 NM or farther. Then set the altimeter to the pressure at that place.' },
      ok: 'The airplane went down with the lines of equal pressure, and the altimeter did not show it. Pilots say: from a high to a low, look out below. Flying from warm air into cold air does the same. Get the new altimeter setting again and again along the way.' },
    { k: 'fresh', fig: true, h: 'How high are you really?', pn: [['hilo', { k: 1, p0: 30.1, p1: 29.8, ind: 4500, hide: true }]], src: 'PHAK FAA-H-8083-25C, chapter 8 (altimeter errors)',
      t: 'You took off with 30.10 set and did not change it. The airport you are coming to reports 29.80.',
      do: { ask: { type: 'choice', stem: 'Your altimeter shows 4,500 ft. About how high are you above the sea?', ok: 0, c: [
        { t: 'About 4,200 ft', w: '' }, { t: '4,500 ft', w: 'Only if the setting were right. The pressure here is lower than the one you set.' }, { t: 'About 4,800 ft', w: 'That is the other direction. You would be higher than the altimeter shows only after flying into higher pressure.' }, { t: 'About 1,500 ft', w: 'That would be 3 inches of mercury. The difference is 0.3 inches: about 300 ft.' }],
        ex: '30.10 minus 29.80 is 0.30 inches. One inch is about 1,000 ft, so 0.30 inches is about 300 ft. The pressure went down, so you are lower than the altimeter shows: about 4,200 ft.', rv: { pn: [['hilo', { k: 1, p0: 30.1, p1: 29.8, ind: 4500 }]] } } } },
    { k: 'fresh', fig: true, h: 'What will tomorrow bring?', pn: [['pmap', { day: 'pair', t: 14, cap: 'The same highs and lows, 14 hours later' }]], src: 'FAA-H-8083-28B, 25.2 (highs, lows and the weather they bring)',
      t: 'The map has moved on. The high is now next to your airport and the low has gone off to the east.',
      do: { ask: { type: 'choice', stem: 'What weather do you expect at KXYZ now?', ok: 2, c: [
        { t: 'Thick cloud and rain all day', w: 'That is what a low usually brings, and the low is far away now.' }, { t: 'The strongest wind of the week', w: 'Around the middle of the high the lines are far apart, so the wind is light.' }, { t: 'Fair weather and a light wind', w: '' }],
        ex: 'Highs usually bring fair weather, and near their middle the lines are far apart, so the wind is light. It is only the first look: read the reports and forecasts of your airport too. In winter a high can hold fog in the valleys.' } } },
  ] };

const LOW = (t, o = {}) => ['pmap', { day: 'low', t, ...o }];
const ANA = LOW(0, { cap: 'Surface analysis, valid 1800Z (fictional)' });
const PROG = (t) => LOW(t, { rain: true, cap: t === 12 ? 'Surface prog chart, valid 0600Z (fictional)' : 'Surface prog chart, valid 1800Z tomorrow (fictional)' });
const WINDS = { west: [360, 20], mid: [190, 20], east: [180, 15] };
const ST = LOW(0, { st: ['west', 'mid', 'east'], winds: WINDS, apt: false, cap: 'Surface analysis with three towns, valid 1800Z (fictional)' });
const SIG = LOW(12, { sig: true, iso: false, fronts: false, cap: 'Low-level significant weather chart, valid 0600Z (fictional)' });

export const MAPS = { id: 'maps', title: 'The big weather maps and the full briefing', ch: [25, 27, 3], about: 'The map of now, the maps of tomorrow, a town in five signs, and the order of a full briefing.', src: 'FAA-H-8083-28B, 25.2, 27.9.1, 27.10 and 3.3.1.1',
  steps: [
    { k: 'worked', fig: true, h: 'The whole country on one page', pn: [ANA], src: 'FAA-H-8083-28B, 25.2 (surface analysis chart)',
      t: 'Before you look at one airport, look at the big picture. The surface analysis is the map of the weather at the ground at one moment. It is drawn eight times a day, from what the stations measured.',
      do: { tap: [
        ['pc#L', 'The low', null, 'The center of the bad weather. The fronts turn around it.'],
        ['pc#cold', 'The blue line with triangles', null, '<b>Cold front.</b> Cold air pushes in behind it. The triangles point the way it moves: here, east.'],
        ['pc#warm', 'The red line with half circles', null, '<b>Warm front.</b> Warm air follows it. The half circles point the way it moves: here, north-east.'],
        ['pc#H', 'The high', null, 'Fair weather, moving away to the east.'],
        ['pc#KXYZ', 'Your airport', null, 'KXYZ is south of the warm front and east of the cold front: in the warm air. The cold front is still about 300 NM to the west.'],
      ] },
      ok: 'First find the low, then its fronts, then yourself. This map says what was at 1800Z. It does not say what comes next.' },
    { k: 'try', fig: true, h: 'From now to tomorrow', pn: [ANA], src: 'FAA-H-8083-28B, 27.10 (short-range surface prog charts)',
      t: 'The maps of what comes next are the prog charts. Prog is short for prognostic: a forecast. Each one is a single moment in the future, and it also shows where rain or snow is likely. Step through them and follow the cold front.',
      do: { ctl: [{ id: 't', type: 'seg', label: 'The map for', val: 0, opts: [[0, '1800Z, now'], [12, '0600Z'], [24, '1800Z tomorrow']] }],
        run: (s, x) => { x.pane(0, 'pmap', s.t ? PROG(s.t)[1] : ANA[1]); x.note({ 0: '<b>Analysis: measured.</b> KXYZ is in the warm air. The cold front is far to the west.', 12: '<b>Forecast for 0600Z.</b> The front stands just west of KXYZ, and the green band of rain lies along it. A bad moment to fly.', 24: '<b>Forecast for 1800Z tomorrow.</b> The front and its rain have gone by to the east. A high follows from the west.' }[s.t]); },
        goal: (s, seen) => seen.t.size >= 3, goalText: 'Press the three times one after another. Watch the front pass your airport.' },
      ok: 'Look at the word above the map first: analysis is what was, forecast is what somebody expects. Then follow one thing, the front, from map to map. That tells you when your hours are.' },
    { k: 'guided', fig: true, h: 'Pick your time', pn: [PROG(12)], src: 'FAA-H-8083-28B, 27.10',
      t: 'You want to fly around KXYZ, only in good weather. This is the map for 0600Z.',
      do: { ask: { type: 'choice', stem: 'Can you say from this map what the weather at KXYZ is at 1000Z?', ok: 1, hint: 'How long does one prog chart hold?', c: [
        { t: 'Yes: rain, because the map shows rain at KXYZ', w: 'It shows rain for 0600Z. Four hours later the front has moved on.' },
        { t: 'No: this map is one moment, 0600Z. Look at the next one, and at the forecast for the airport', w: '' },
        { t: 'Yes: dry, because fronts move about 25 knots', w: 'A good thought, but a guess. The map does not say how fast this front moves.' }],
        ex: 'Every prog chart is a snapshot of one time. Between two maps you follow the movement, and for the hours at one airport there is a better tool: its TAF.' } } },
    { k: 'worked', fig: true, h: 'A town in five signs', pn: [['station', { from: 190, kt: 25, t: 72, d: 61, sky: 0.5, cap: 'One town on the surface analysis, drawn large' }]], src: 'FAA-H-8083-28B, 25.2.3.4 (station plots)',
      t: 'On the surface analysis every town has a small drawing. It holds a whole report. Click its parts.',
      do: { tap: [
        ['sp#temp', 'Upper left', null, '<b>Temperature: 72.</b> On this map it is in degrees Fahrenheit, not in Celsius as in a METAR.'],
        ['sp#dew', 'Lower left', null, '<b>Dewpoint: 61,</b> also in Fahrenheit. Close to the temperature means moist air.'],
        ['sp#sky', 'The circle', null, '<b>The sky.</b> The more of the circle is filled, the more of the sky is covered. Empty is clear, black is overcast.'],
        ['sp#dir', 'The line', null, '<b>Wind direction.</b> The line points to where the wind comes from: here, from the south.'],
        ['sp#spd', 'The feathers', null, '<b>Wind speed.</b> A long feather is 10 knots, a short one 5, a small flag 50. Here 10 + 10 + 5: 25 knots.'],
      ] },
      ok: 'Left the temperatures, in the middle the sky, on the line the wind. The line goes toward the place the wind comes from, and you add up the feathers.' },
    { k: 'guided', fig: true, h: 'Read three towns', pn: [ST], src: 'FAA-H-8083-28B, 25.2.3.4 (station plots)',
      t: 'Three towns around the low. Each has its own weather.',
      do: { ask: { type: 'pick', stem: 'Which town has an overcast sky and a wind from the south at 15 knots?', ok: 'pc#st-east', hint: 'Overcast is a black circle.', opts: [
        ['pc#st-west', 'the town in the west', 'Its circle is empty: the sky is clear. The line points north, so the wind comes from the north.'], ['pc#st-mid', 'the town in the middle', 'Its circle is half filled, and it has two long feathers: 20 knots.'], ['pc#st-east', 'the town in the east', '']],
        ex: 'The town in the east: a black circle for overcast, the line pointing south, one long and one short feather for 15 knots. It lies north of the warm front, where low cloud is common.' } } },
    { k: 'worked', fig: true, h: 'The map of trouble', pn: [SIG], src: 'FAA-H-8083-28B, 27.9.1 (low-level significant weather charts)',
      t: 'One more forecast map comes with the prog charts. It shows no fronts. It shows trouble for the next 12 and 24 hours, from the ground up to 24,000 ft: where the weather is IFR or marginal, where it is bumpy, and how high the air freezes.',
      do: { tap: [
        ['pc#ifr', 'The red line', null, '<b>Inside it: IFR weather.</b> Low ceilings or poor visibility. Not for a VFR pilot.'],
        ['pc#mvfr', 'The blue line of small arcs', null, '<b>Inside it: MVFR,</b> marginal weather. Outside of both lines the weather is VFR, and that is not drawn.'],
        ['pc#turb', 'The brown dashes', null, '<b>Inside them: moderate turbulence or worse.</b> 080/ means its top is at 8,000 ft and it goes down to the ground. Top first, then base.'],
        ['pc#frz80', 'The blue dashes with 80', null, '<b>Freezing level.</b> On this line the air is at 0 °C at 8,000 ft above the sea. Halfway between 40 and 80 it freezes at 6,000 ft.'],
      ] },
      ok: 'Red line IFR, blue arcs MVFR, brown dashes rough air, blue dashes the freezing level. Two things are not on this map: icing, and the turbulence of thunderstorms.' },
    { k: 'fresh', fig: true, h: 'Cross the brown area?', pn: [SIG], src: 'FAA-H-8083-28B, 27.9.1.2.2',
      t: 'Your route goes through the area with the brown dashes. You plan to fly at 6,500 ft.',
      do: { ask: { type: 'choice', stem: 'What does the 080/ in it tell you?', ok: 2, c: [
        { t: 'The rough air begins at 8,000 ft. At 6,500 ft you are below it', w: 'The number before the line is the top, not the bottom.' }, { t: 'There are 80 knots of wind in it', w: 'The number is a height in hundreds of feet.' }, { t: 'At 6,500 ft you are in it: it reaches from the ground up to 8,000 ft', w: '' }],
        ex: 'Top first, then base, in hundreds of feet. 080 is 8,000 ft. Nothing stands after the line, so the rough air reaches the ground. At 6,500 ft you would be in moderate turbulence or worse. Go around it, go over it, or go another day.' } } },
    { k: 'worked', fig: true, h: 'A full briefing, in its order', pn: [['html', { html: orderList }]], src: 'FAA-H-8083-28B, 3.3.1.1 (standard briefing)',
      t: 'Before a flight you get a standard briefing: from Flight Service at 1-800-WX-BRIEF, or by yourself on a briefing website. It always comes in the same order, and the order makes sense: first what could stop you.',
      do: { tap: [
        ['ord#adv', '1 Adverse conditions', null, 'Dangerous weather, a closed airport, long delays. Anything that could make you cancel. It comes first, so you can stop right here.'],
        ['ord#vnr', '2 VFR not recommended', null, 'The briefer says so when flying by sight looks doubtful. It is advice. You decide. A website does not say it to you.'],
        ['ord#syn', '3 The big picture', null, 'The highs, lows and fronts, and where they move. What you read from the big maps.'],
        ['ord#cur', '4 Current conditions', null, 'Reports, pilot reports, radar and satellite along your route. Not included if you leave more than 2 hours from now, unless you ask.'],
        ['ord#enr', '5 The route', null, 'What is forecast while you climb, cruise and descend. Heights are above the sea unless the briefer says otherwise.'],
        ['ord#dest', '6 The destination', null, 'The forecast for the time you arrive, and what changes within 1 hour before or after it.'],
        ['ord#wind', '7 Winds aloft', null, 'Wind at your height, in knots, from true north. You ask for the temperatures.'],
        ['ord#notam', '8 NOTAMs and the rest', null, 'Closed runways, lights that do not work, delays. Then ask everything you did not understand.'],
      ] },
      ok: 'First what could stop you, then the big picture, then now, then the route, then the place where you land. If you brief yourself, keep the same order. Then nothing is forgotten.' },
    { k: 'fresh', fig: true, h: 'VFR flight not recommended', pn: [['html', { html: orderList }]], src: 'FAA-H-8083-28B, 3.3.1.1',
      t: 'You are on the phone with Flight Service. The briefer describes low cloud on your route and says: “VFR flight not recommended.”',
      do: { ask: { type: 'choice', stem: 'What does that mean for you?', ok: 0, c: [
        { t: 'It is advice. The decision is yours, and you need a very good reason to go', w: '' }, { t: 'You are not allowed to take off', w: 'The briefer cannot forbid the flight. The sentence is advice, and the pilot decides.' }, { t: 'Nothing: they say it on every call', w: 'They say it when, in their judgment, the ceiling or visibility makes flying by sight doubtful. Take it seriously.' }],
        ex: 'The words are advice, and the final decision is only yours. Compare the weather with your own experience, your airplane and your personal limits. For a pilot without an instrument rating it is almost always a reason to wait.', rv: { ev: ['ord#vnr'] } } } },
  ] };
