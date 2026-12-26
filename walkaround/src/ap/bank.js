// Section 7, Stage 3: the Test. 58 questions; each test takes 50 of them, split as the brief asks (6/8/6/9/6/8/4/3), each with one
// primary category, a stable ID, its source, its ACS element, the answer, and the deciding evidence shown after it is
// answered. Three are FAA sample knowledge-test questions (PAR, 8/10/2021) used word for word; the other 55 are
// original and set at the two FICTIONAL airports. Every question sets up its own scene: airport, time of day, where
// the airplane is, what the radios are set to, what was said before.
// Kinds: 'choice' (one answer), 'hold' (press the bar on the diagram), 'trace' (route and stop), 'board' (place an
// airplane on the map of Cedar Flats), 'locate' (where you are and which way you face).
import { K, W, compass, panel, papiSeen, papiHtml, parked } from './util.js';
import { LINES, ATIS } from './script.js';
import { T } from './lines2.js';
import { patternOf, TPA } from './pattern.js';

export const LN = { ...LINES, ...T, atis: ATIS };

// n: how many of each topic one test asks
export const CATS = {
  DIA: { n: 6, name: 'Airport diagrams, Chart Supplement, runway identification, and hot spots' },
  SGN: { n: 8, name: 'Airport signs, markings, lighting, and visual approach aids' },
  RAD: { n: 6, name: 'Radio setup, frequency selection, listening, and initial calls' },
  TWT: { n: 9, name: 'Towered taxi, runway crossings, hold-short instructions, and incursion prevention' },
  TWD: { n: 6, name: 'Towered departures, arrivals, sequencing, and runway instructions' },
  NT: { n: 8, name: 'Non-towered operations, CTAF communication, traffic patterns, and collision avoidance' },
  UNC: { n: 4, name: 'Uncertain instructions, communication failures, and light signals' },
  INT: { n: 3, name: 'Integrated airport and radio scenarios' },
};

// what each question practises, and the Study exercise that practises it (linked from the result)
export const SKILLS = {
  chart: { name: 'Reading the airport entry and the diagram', act: 'locate', part: 2, good: 'You found what you needed in the airport entry and on the diagram.', work: 'Practise reading the airport entry and the diagram before you move.' },
  orient: { name: 'Finding yourself on the airport', act: 'locate', part: 3, good: 'You worked out where you were from the signs and the diagram.', work: 'Practise using a sign, your heading and the diagram to find where you are.' },
  signs: { name: 'Signs and pavement markings', act: 'windshield', part: 2, good: 'You read the signs and the paint correctly.', work: 'Practise telling location, direction and holding position signs apart, and reading the hold lines.' },
  lights: { name: 'Airport lights and the PAPI', act: 'night', part: 2, good: 'You read the airport lights correctly.', work: 'Practise reading the lights at dusk: taxiway, runway, guard lights and the PAPI.' },
  radio: { name: 'Setting up the radios', act: 'call', part: 1, good: 'You worked out why the radios did what they did.', work: 'Practise the radio panel: ACTIVE and STANDBY, MIC and LISTEN.' },
  calls: { name: 'Making calls', act: 'call', part: 2, good: 'Your calls had what they need, in the right words.', work: 'Practise building a first call: who you call, who you are, where you are, what you want.' },
  restrict: { name: 'Hold-short instructions and readbacks', act: 'clearance', part: 3, good: 'You picked out the restrictions and where to stop.', work: 'Practise picking out the restriction in a taxi clearance, especially when the route changes.' },
  authority: { name: 'What each instruction allows', act: 'authorized', part: 2, good: 'You kept each instruction to exactly what it allows.', work: 'Practise what each instruction allows: taxi, cross, contact Tower, line up and wait, takeoff, landing.' },
  addressee: { name: 'Whose clearance it is', act: 'authorized', part: 3, good: 'You recognised which calls were yours.', work: 'Practise checking the call sign before you act on a clearance.' },
  traffic: { name: 'Building a traffic picture', act: 'traffic', part: 2, good: 'You placed the traffic from the calls and kept looking.', work: 'Practise placing airplanes from their calls, and looking for the ones that do not call.' },
  pattern: { name: 'Non-towered arrivals and calls', act: 'nontowered', part: 2, good: 'You picked the runway, the pattern side and the calls correctly.', work: 'Practise the non-towered arrival: weather, runway, pattern side, the 45-degree entry and the calls.' },
  unclear: { name: 'When something is unclear or the radio fails', act: 'unclear', part: 3, good: 'You asked when something was unclear.', work: 'Practise what to do with a clipped call, a doubtful clearance or a failed radio.' },
  wrongrwy: { name: 'Staying off the wrong runway', act: 'runway', part: 2, good: 'You checked the runway before you used it.', work: 'Practise the three checks before power, and telling a runway from the taxiway beside it.' },
  lahso: { name: 'Land and hold short', act: 'lahso', part: 2, good: 'You knew when to accept land and hold short, and when not.', work: 'Practise when to say yes to land and hold short, when to say “unable”, and what to do if it does not work.' },
  wet: { name: 'Wet runways', act: 'wet', part: 2, good: 'You knew how to land and brake on water.', work: 'Practise what to do when the brakes do nothing on a wet runway.' },
  signals: { name: 'Light signals', act: 'signals', part: 2, good: 'You read the light signals for where you were.', work: 'Practise the light signals, on the ground and in flight.' },
};

// ---------------- shared scene pieces ----------------
const RAD = {
  gnd: { com1: { act: 121700, sby: 118300, vol: 0.8 }, com2: { act: 125650, sby: 121500, vol: 0.8 }, rx: { com1: true, com2: false }, mic: 'com1' },
  twr: { com1: { act: 118300, sby: 121700, vol: 0.8 }, com2: { act: 125650, sby: 121500, vol: 0.8 }, rx: { com1: true, com2: false }, mic: 'com1' },
  ctaf: { com1: { act: 122800, sby: 119025, vol: 0.8 }, com2: { act: 119025, sby: 121500, vol: 0.8 }, rx: { com1: true, com2: false }, mic: 'com1' },
};
const SPOT6 = { x: -195, y: 315, hdg: 90 };
const HOLD_OUT = { p: [-101, 934, 9], t: [-120, 962, 0], hfov: 50 };
const NMAB = { p: [-160, 362, 6], t: [-140, 381, 0], hfov: 52 };
const TWR = { x: -352, y: 470, z: 21.6 };
const PAPI = { x: 44, y: 1097, z: 0.55 };
const G_A = ['stub380', 'A:380-520', 'A:520-640', 'A:640-962'];
const P18 = patternOf({ runways: [K.runways[0]], pattern: { 18: 'left' } }, '18');
const P33 = patternOf(W, '33'), P15 = patternOf(W, '15');
const P36 = patternOf({ runways: [K.runways[0]], pattern: { 36: 'left' } }, '36'), FINAL36 = { ...P36.places.final, y: -1500, z: 88, pitch: -3 };
const HOLD_RWY = { p: [17, 936, 6.5], t: [-3, 966, 0], hfov: 58 };
const ahead = (p, d) => ({ x: p.x + Math.sin(p.hdg * Math.PI / 180) * d, y: p.y + Math.cos(p.hdg * Math.PI / 180) * d, z: p.z, hdg: p.hdg });
function seat(L, pose, look, zoom, dp = 0) { L.pose(pose); L.c.setView('seat'); if (look) L.lookAt(look, dp); else L.S.look(0, -4); L.c.setZoom(!!zoom, zoom || 22); }
const eyeOf = (p) => ({ x: p.x, y: p.y + 4, z: p.z + 2.2 });
// the PAPI question: whatever the lights show from this pose decides the answer
const PAPI_POSE = { x: 0, y: 2400, z: 59, hdg: 180, pitch: -3 };
const PAPI_KEY = papiSeen(eyeOf(PAPI_POSE)).join('');
const PAPI_ANS = { WWWW: 0, WWWR: 0, WWRR: 1, WRRR: 2, RRRR: 3 }[PAPI_KEY];
// names of places around Cedar Flats for the board (they describe the place, never the leg's name)
const slot = (id, p, name) => ({ id, x: p.x, y: p.y, hdg: p.hdg, name });

// ---------------- the 50 questions ----------------
// fields: id, cat, kind ('choice' when left out), title, skill, obj (ACS element), src, origin (when not original),
// ap, tod, tower ('open' | 'closed' | null), where / radio / before (the context lines), set(L) (the scene),
// hear (transmissions played before the question), html, ask, choices [[answer, why]], ans,
// ev (the deciding evidence, shown after the answer), evLine + evKeys (the words replayed), show(L, E) (evidence in place)
export const BANK = [
  // ======================= DIA: diagrams, the airport entry, runway numbers, hot spots (6) =======================
  { id: 'AR-DIA-01', cat: 'DIA', title: 'Ground frequency', skill: 'chart', obj: 'PA.II.D.K1', ap: 'KXYZ', tower: 'open',
    src: 'Aviationary Field entry (fictional, in the style of the Chart Supplement); AIM 4-3-18 (taxi instructions come from ground control)',
    where: 'Parking spot 6 on the main ramp, engine running', radio: 'Not yet set for Ground', before: 'You have heard the ATIS and are ready to ask for taxi.',
    set(L) { parked(L.S); L.pose(SPOT6); L.radio.preset({ ...RAD.gnd, com1: { act: 118300, sby: 122950, vol: 0.8 } }); L.c.tab('info'); },
    html: '<p>The Airport tab (open below) has the entry for Aviationary Field.</p>', ask: 'Which frequency do you tune to call Ground?',
    choices: [['121.7', 'The entry says “Ground 121.7”. Ground gives the clearances to taxi.'], ['118.3', 'That is the Tower. You call Tower at the runway, once Ground sends you there.'], ['125.65', 'That is the ATIS: a recording. Nobody answers on it.'], ['122.95', 'That is UNICOM, for things like fuel. It gives no clearances.']], ans: 0,
    ev: 'The entry line “ATIS 125.65. Tower 118.3 (CTAF when the tower is closed). Ground 121.7. UNICOM 122.95.”, marked in the Airport tab.',
    show(L, E) { E.info('Ground 121.7'); } },

  { id: 'AR-DIA-02', cat: 'DIA', title: 'Displaced threshold', skill: 'signs', obj: 'PA.II.D.K3', ap: 'KXYZ', tower: 'open',
    src: 'AIM 2-3-3 (displaced threshold); Aviationary Field entry (“RWY 18: displaced threshold 600 ft”)',
    where: 'At the hold line on A5, at the north end of runway 18', radio: 'Tower, 118.3', before: 'Tower has cleared you for takeoff on runway 18.',
    set(L) { L.pose({ x: -42, y: 1516, hdg: 90 }); L.radio.preset(RAD.twr); L.c.setView('shot', { p: [78, 1610, 50], t: [0, 1425, 0], hfov: 54 }); },
    html: '<p>The view from outside shows the north end of runway 18. Its landing threshold is displaced: it starts 600 ft from the end of the pavement, at the white bar across the runway. White arrows are painted on the part before the bar.</p>',
    ask: 'May you use the part with the arrows for your takeoff roll?',
    choices: [['No: you must start your takeoff at the white bar', 'The bar is where landings toward the south begin. A takeoff may start before it.'], ['No: that part is only for taxiing', 'You may taxi on it, and you may also use it for takeoff.'], ['Yes: it may be used for takeoff', 'The part before a displaced threshold is available for takeoff in either direction. It gives you 600 ft more runway for the takeoff roll.'], ['Only for landing in this direction', 'Landings in this direction touch down beyond the bar. The arrowed part is for takeoffs, and for landing from the other direction.']], ans: 2,
    ev: 'The arrows and the threshold bar, labelled in the view. AIM 2-3-3: the area before a displaced threshold is available for takeoff in either direction and for landing from the opposite direction.',
    show(L, E) { E.marks([{ x: 0, y: 1341, z: 0.6, text: 'Threshold bar: landings toward the south start here' }, { x: 0, y: 1445, z: 0.6, text: 'Arrows: usable for your takeoff roll' }]); } },

  { id: 'AR-DIA-03', cat: 'DIA', title: 'HS 1 on the diagram', skill: 'chart', obj: 'PA.II.D.K6a', ap: 'KXYZ', tower: 'open',
    src: 'Pilot/Controller Glossary, HOT SPOT; Aviationary Field diagram and entry',
    where: 'Parking spot 6 on the main ramp', radio: 'Ground, 121.7', before: 'You are planning your taxi to runway 18 on Alpha.',
    set(L) { parked(L.S); L.pose(SPOT6); L.c.tab('diagram'); L.dg.zoom({ x: -180, y: 900 }, 0.62); },
    html: '<p>On the diagram (Diagram tab, below), a dashed magenta circle marked <b>HS 1</b> surrounds the place where Alpha crosses runway 9-27.</p>',
    ask: 'What does HS 1 tell you?',
    choices: [['A holding area where you may wait without a clearance', 'At an airport with an operating tower, you need a clearance to be on any taxiway. The circle marks a risk, not a waiting area.'], ['A hot spot: a place where collisions or runway incursions have happened or could happen, so take extra care', 'HS stands for hot spot. Here pilots taxiing north on Alpha have crossed runway 9-27 without a clearance.'], ['The point where Ground hands you over to Tower', 'Frequency changes are given on the radio. They are not drawn on the diagram.'], ['A place with poor radio reception', 'HS stands for hot spot: a warning about collisions and runway incursions.']], ans: 1,
    ev: 'The dashed circle on the diagram (pulsing now) and the entry line “Hot spot HS 1: Taxiway A and C at runway 9-27.” The Pilot/Controller Glossary defines a hot spot as a place with a history or potential risk of collision or runway incursion, where pilots need heightened attention.',
    show(L, E) { L.c.tab('diagram'); L.dg.highlight(-120, 1000); E.info('Hot spot HS 1', false); } },

  { id: 'AR-DIA-04', cat: 'DIA', title: 'Runway number', skill: 'chart', obj: 'PA.II.D.K3', ap: 'KXYZ', tower: null,
    src: 'AIM 2-3-3 (runway designators)', where: 'A written question', radio: '', before: '',
    set(L) { seat(L, { x: 0, y: 1505, hdg: 180 }, null); L.S.look(0, -7); },
    html: '<p>Runway numbers come from the runway’s magnetic direction. The view shows runway 18 at Aviationary Field from its north end.</p>',
    ask: 'A runway points 176° magnetic. Which number is painted at its end?',
    choices: [['17', 'The number is the direction to the nearest 10 degrees. 176° rounds up to 180°.'], ['1', 'That would be a runway pointing about 010°.'], ['36', '36 is the other end of a runway pointing 180°: it points north.'], ['18', '176° rounds to 180°. Drop the last zero: runway 18.']], ans: 3,
    ev: 'The rule in AIM 2-3-3: the runway number is the magnetic direction to the nearest 10 degrees, with the last zero left off. 176° → 180° → 18.' },

  { id: 'AR-DIA-05', cat: 'DIA', title: 'Planning the route', skill: 'chart', obj: 'PA.II.D.S2', ap: 'KXYZ', tower: 'open',
    src: 'Aviationary Field diagram; AIM 4-3-18', where: 'Parking spot 6 on the main ramp', radio: 'Ground, 121.7', before: 'You asked Ground for taxi to runway 18.',
    set(L) { parked(L.S); L.pose(SPOT6); L.radio.preset(RAD.gnd); L.c.tab('diagram'); }, hear: ['g2'],
    html: '<p>Plan the route on the diagram (Diagram tab, below) before you move.</p>', ask: 'Which runway does this route cross on the way to runway 18?',
    choices: [['Runway 18-36, at A3', 'A3 leads onto runway 18-36, but your route stays on Alpha.'], ['No runway: Alpha stays clear of the runways', 'Alpha crosses runway 9-27 halfway up. Follow it north on the diagram.'], ['Runway 9-27, on Alpha, inside hot spot HS 1', 'Alpha runs north from the ramp and crosses runway 9-27 at HS 1. That is why Ground said “hold short of runway two seven”.'], ['Runway 9-27, on Charlie', 'Charlie crosses runway 9-27 too, but your route is Alpha.']], ans: 2,
    ev: 'Your whole route to runway 18, drawn on the diagram, with the crossing of runway 9-27 pulsing. Ground’s words “taxi via Alpha, hold short of runway two seven” put your first stop just before it.', evLine: 'g2', evKeys: ['route', 'hold'],
    show(L) { L.c.tab('diagram'); L.dg.showRoute([...G_A, 'A:962-1038', 'A:1038-1180', 'A:1180-1516', 'A5'], 'hold:A:9/27:S'); L.dg.highlight(-120, 1000); } },

  { id: 'AR-DIA-06', cat: 'DIA', kind: 'locate', title: 'Where are you?', skill: 'orient', obj: 'PA.II.D.S2', ap: 'KXYZ', tower: 'open',
    src: 'AIM 2-3-9 and 2-3-10 (location and direction signs); Aviationary Field diagram', where: 'Unknown: that is the question', radio: 'Ground, 121.7', before: 'You lost track of where you are. Ground has asked you to say your position.',
    set(L) { seat(L, { x: -228, y: 640, hdg: 90 }, { x: -152, y: 655.3, z: 0.9 }, 16); L.radio.preset(RAD.gnd); }, hear: ['gSayPos2'],
    html: '<p>You are stopped at an intersection. The view is zoomed in on the signs ahead, left of your taxiway. Your heading is shown at the top of the 3D view.</p>',
    places: [{ id: 'ce', x: -228, y: 640, name: 'On Charlie, just west of Alpha' }, { id: 'as', x: -120, y: 560, name: 'On Alpha, south of Charlie' }, { id: 'an', x: -120, y: 745, name: 'On Alpha, north of Charlie' }, { id: 'cb', x: -470, y: 800, name: 'On Charlie, north of its bend' }],
    want: { id: 'ce', hdg: 90 },
    why: (pid, hdg) => (pid === 'as' || pid === 'an' ? 'The black sign with the yellow C is a location sign: you are on Charlie, not Alpha.' : pid === 'cb' ? 'The signs ahead name Alpha to the left and to the right: you are where Charlie meets Alpha, not near its bend.' : hdg !== 90 ? 'The place is right, but these signs face you only as you taxi east, toward Alpha. Your heading says the same.' : 'Look at the black sign again.'),
    right: 'The black sign with the yellow C says you are on Charlie. Alpha goes off to the left and to the right, and A3 is straight ahead, across Alpha. So you are on Charlie, just west of Alpha, facing east.',
    ev: 'The location sign C, the direction signs for Alpha (left and right) and A3 (straight ahead), and the heading 090.',
    show(L, E) { E.marks([{ ...panel(L.S, 'Sign_Array_C-east-at-A', 'C', 0.9), text: 'Location: you are on C' }]); } },

  // ======================= SGN: signs, markings, lights, visual approach aids (8) =======================
  { id: 'AR-SGN-01', cat: 'SGN', title: 'A red sign', skill: 'signs', obj: 'PA.II.D.K3', ap: 'KXYZ', tower: 'open',
    src: 'AIM 2-3-8 (runway holding position signs)', where: 'On Alpha, taxiing north, about 70 m before runway 9-27', radio: 'Ground, 121.7', before: 'Ground cleared you to taxi to runway 18 via Alpha.',
    set(L) { seat(L, { x: -120, y: 895, hdg: 0 }, { x: -124, y: 962, z: 0.9 }, 30); },
    html: '<p>The view is zoomed in on the sign ahead, left of the taxiway: white numbers on red.</p>', ask: 'What does this sign tell you?',
    choices: [['You are on runway 9-27', 'A sign that says where you are is black with yellow letters.'], ['Runway 9-27 is just ahead: you may not pass it without a clearance', 'A red sign with white numbers is a holding position sign. The runway it names begins just beyond it.'], ['Taxiway 9-27 goes off from here', 'Taxiways are named with letters (A, C, A3). A direction sign is yellow with black letters and an arrow.'], ['Runway 9-27 is closed', 'A red sign does not mean closed. It marks where you stop before entering the runway.']], ans: 1,
    ev: 'The red holding position sign, labelled in the view, beside the yellow holding position marking.',
    show(L, E) { E.marks([{ ...panel(L.S, 'Sign_Hold_A_9-27_S', '9-27', 1.3), text: 'Holding position sign: runway 9-27 ahead' }]); } },

  { id: 'AR-SGN-02', cat: 'SGN', title: 'Which sign says where you are', skill: 'signs', obj: 'PA.II.D.K3', ap: 'KXYZ', tower: 'open',
    src: 'AIM 2-3-9 (location signs) and 2-3-10 (direction signs)', where: 'On Alpha, taxiing north, coming to the intersection with Charlie', radio: 'Ground, 121.7', before: 'Ground cleared you to taxi via Alpha.',
    set(L) { seat(L, { x: -120, y: 540, hdg: 0 }, panel(L.S, 'Sign_Array_A-north-at-C', 'A', 0.3), 16); L.c.setMarks([{ ...panel(L.S, 'Sign_Array_A-north-at-C', 'C'), text: '1', cls: 'num' }, { ...panel(L.S, 'Sign_Array_A-north-at-C', 'A'), text: '2', cls: 'num' }, { ...panel(L.S, 'Sign_Array_A-north-at-C', 'A3'), text: '3', cls: 'num' }]); },
    html: '<p>The view is zoomed in on the signs ahead, left of the taxiway. Each panel has a number over it.</p>', ask: 'Which panel tells you that you are already on Alpha?',
    choices: [['Panel 1: the yellow C with an arrow', 'A yellow panel with an arrow is a direction sign. It shows where another taxiway (Charlie) goes, not where you are.'], ['Panel 2: the black A with a yellow border', 'A black panel with a yellow letter is a location sign: it names the taxiway you are on.'], ['Panel 3: the yellow A3 with an arrow', 'That is a direction sign for the connector A3, which goes off to the right.'], ['None of them: the signs show only turns', 'An array at an intersection also has a location sign for the taxiway you are on.']], ans: 1,
    ev: 'Each panel, labelled by its kind: the black location sign says where you are; the yellow direction signs say where the other taxiways go.',
    show(L, E) { const S = L.S; E.marks([{ ...panel(S, 'Sign_Array_A-north-at-C', 'C', 2.8), text: 'Direction: Charlie, to the left' }, { ...panel(S, 'Sign_Array_A-north-at-C', 'A', 2.0), text: 'Location: you are on A' }, { ...panel(S, 'Sign_Array_A-north-at-C', 'A3', 1.2), text: 'Direction: A3, to the right' }]); } },

  { id: 'AR-SGN-03', cat: 'SGN', title: 'The PAPI', skill: 'lights', obj: 'PA.III.B.S1', ap: 'KXYZ', tod: 'dusk', tower: 'open',
    src: 'FAA Order JO 6850.2C, Figure 5-2 (PAPI visual cues); AIM 2-1-2 (visual glideslope indicators)', where: 'On final for runway 18, about 1.3 km before the PAPI', radio: 'Tower, 118.3', before: 'Tower cleared you to land on runway 18.',
    set(L) { L.radio.preset(RAD.twr); seat(L, PAPI_POSE, PAPI, 34, -1); },
    html: `<p>The view is zoomed in. The PAPI is the row of four lights left of the runway: each light shows white or red.</p><details class="small"><summary>Hard to see? Show the four lights enlarged</summary><p>${papiHtml(PAPI_KEY.split(''))}</p></details>`,
    ask: 'What do the four PAPI lights tell you?',
    choices: [['You are well above the approach path', 'That would be four white lights, or three white and one red for a little high.'], ['You are on the approach path', 'That would be two white and two red.'], ['You are a little below the approach path', 'One white and three red: a little low. Descend less steeply until two lights are white.'], ['You are well below the approach path', 'That would be four red lights.']], ans: PAPI_ANS,
    ev: `What the PAPI showed: ${papiHtml(PAPI_KEY.split(''))}. FAA Order JO 6850.2C, Figure 5-2: one white and three red means slightly below the approach slope.` },

  { id: 'AR-SGN-04', cat: 'SGN', title: 'Solid or dashed', skill: 'signs', obj: 'PA.II.D.S8', ap: 'KXYZ', tower: 'open',
    src: 'AIM 2-3-5 (holding position markings)', where: 'On Alpha, taxiing north toward runway 9-27', radio: 'Ground, 121.7', before: 'Ground told you “hold short of runway two seven”, and you read it back.',
    set(L) { seat(L, { x: -120, y: 935, hdg: 0 }, { x: -120, y: 962.5, z: 0 }, 30); },
    html: '<p>The view is zoomed in on the yellow lines across the taxiway ahead: two solid lines on your side, two dashed lines beyond them.</p>', ask: 'Which lines must the whole airplane stay behind?',
    choices: [['The solid lines, on your side', 'The solid lines are always on the side where you must hold. No part of the airplane may pass them.'], ['The dashed lines, on the runway side', 'Stopping at the dashed lines puts the airplane over the solid lines.'], ['Neither: stop at the red sign beside the taxiway', 'The sign stands beside the marking, but the lines on the pavement are the exact place to stop.'], ['Either one: the marking is the same from both sides', 'It is not: solid on one side, dashed on the other. Which side you are on tells you what to do.']], ans: 0,
    ev: 'The view from outside: the airplane stopped behind the solid lines. AIM 2-3-5: the solid lines are always on the side where the aircraft must hold.',
    show(L, E) { L.pose({ x: -120, y: 960, hdg: 0 }); E.shot(HOLD_OUT); E.marks([{ x: -126, y: 962.4, z: 0.2, text: 'Solid: hold behind these' }, { x: -114, y: 963.9, z: 0.2, text: 'Dashed: the runway side' }]); } },

  { id: 'AR-SGN-05', cat: 'SGN', title: 'Dashes beside the centreline', skill: 'signs', obj: 'PA.II.D.K3', ap: 'KXYZ', tower: 'open',
    src: 'AIM 2-3-4 (enhanced taxiway centerline)', where: 'On Alpha, taxiing north', radio: 'Ground, 121.7', before: 'Ground cleared you to taxi via Alpha.',
    set(L) { seat(L, { x: -120, y: 896, hdg: 0 }, { x: -120, y: 930, z: 0 }, 32); },
    html: '<p>The view is zoomed in on the taxiway centreline ahead. Short yellow dashes now run along both sides of it.</p>', ask: 'What do these dashes warn you of?',
    choices: [['The taxiway ends ahead', 'These dashes warn of a runway holding position ahead, not of the end of the taxiway.'], ['A second taxiway runs alongside', 'They are painted right beside the centreline: a warning, not another taxiway.'], ['The edge of the ramp', 'The ramp edge is a solid and a dashed line across the pavement, at the ramp exits.'], ['A runway holding position is just ahead', 'This is an enhanced taxiway centreline. It starts up to 150 ft before a runway holding position marking.']], ans: 3,
    ev: 'The view from outside: the dashes lead up to the holding position marking. AIM 2-3-4: the enhanced taxiway centerline extends up to 150 feet before a runway holding position marking.',
    show(L, E) { E.shot({ p: [-104, 898, 14], t: [-120, 945, 0], hfov: 50 }); E.marks([{ x: -119.5, y: 935, z: 0.3, text: 'Enhanced centreline' }, { x: -120, y: 962.5, z: 0.3, text: 'Holding position marking' }]); } },

  { id: 'AR-SGN-06', cat: 'SGN', title: 'The ramp edge', skill: 'signs', obj: 'PA.II.D.K3', ap: 'KXYZ', tower: 'open',
    src: 'AIM 2-3-6 (non-movement area boundary markings); 14 CFR 91.129(i)', where: 'At the north exit of the main ramp', radio: 'Ground, 121.7', before: 'You have not called Ground yet.',
    set(L) { L.pose({ x: -160, y: 380, hdg: 90 }); L.c.setView('shot', NMAB); },
    html: '<p>The view from outside shows the edge of the main ramp: a solid yellow line on the ramp side and a dashed yellow line on the taxiway side.</p>', ask: 'Beyond which line do you need a clearance from Ground?',
    choices: [['The dashed line: past it is the movement area, where Ground controls the traffic', 'The solid line is on the non-movement side (the ramp), the dashed line on the movement area side. With the tower open, you need a clearance to taxi onto the movement area.'], ['The solid line: past it is the ramp', 'You are already on the ramp. The ramp is the non-movement area, on the solid side.'], ['Neither: the lines only show where the paint ends', 'They are the non-movement area boundary: they show where air traffic control begins.'], ['Both: you need a clearance even on the ramp', 'Taxiing on the ramp needs no clearance from Ground. Crossing onto the taxiway does.']], ans: 0,
    ev: 'The two lines, labelled. AIM 2-3-6: the solid line is on the non-movement area side, the dashed line on the movement area side.',
    show(L, E) { E.marks([{ x: -143.5, y: 381, z: 0.25, text: 'Solid: ramp side' }, { x: -136.5, y: 381, z: 0.25, text: 'Dashed: movement area' }]); } },

  { id: 'AR-SGN-07', cat: 'SGN', title: 'Blue lights', skill: 'lights', obj: 'PA.II.D.K6d', ap: 'KXYZ', tod: 'night', tower: 'open',
    src: 'AIM 2-1-10 (taxiway edge lights) and 2-1-4 (runway edge lights)', where: 'Taxiing at night at Aviationary Field', radio: 'Ground, 121.7', before: '',
    set(L) { seat(L, { x: -120, y: 690, hdg: 0 }, null); L.S.look(0, -5); },
    html: '<p>It is night. Lights line both edges of the pavement ahead of you.</p>', ask: 'The edge lights are blue. What are you on?',
    choices: [['A runway', 'Runway edge lights are white.'], ['The ramp', 'This ramp is lit by floodlights, not by edge lights.'], ['A taxiway', 'Taxiway edge lights are blue.'], ['The approach end of a runway', 'The start of a runway shows a row of green lights across it.']], ans: 2,
    ev: 'The blue taxiway edge lights, labelled. AIM 2-1-10: taxiway edge lights emit blue light.',
    show(L, E) { E.marks([{ x: -126.5, y: 737.7, z: 1.2, text: 'Blue: taxiway edge' }]); } },

  { id: 'AR-SGN-08', cat: 'SGN', title: 'Flashing yellow', skill: 'lights', obj: 'PA.II.D.K3', ap: 'KXYZ', tod: 'dusk', tower: 'open',
    src: 'AIM 2-1-10 (runway guard lights; stop bar lights)', where: 'On Alpha, taxiing north at dusk', radio: 'Ground, 121.7', before: 'Ground cleared you to taxi via Alpha.',
    set(L) { seat(L, { x: -120, y: 918, hdg: 0 }, { x: -112, y: 960.8, z: 0.8 }, 30); },
    html: '<p>The view is zoomed in. Beside the taxiway ahead, a pair of yellow lights flashes, one light and then the other.</p>', ask: 'What do these lights tell you?',
    choices: [['Stop until they go out', 'That describes a stop bar: a row of steady red lights across the taxiway. These are flashing yellow, at the side.'], ['A runway holding position is here: a runway is just ahead', 'These are runway guard lights. They stand at a runway holding position.'], ['An intersection with another taxiway', 'Intersections have signs. Flashing yellow pairs warn of a runway.'], ['The end of the taxiway lights', 'They are runway guard lights, not the end of the taxiway.']], ans: 1,
    ev: 'The runway guard lights and the holding position marking beside them, labelled.',
    show(L, E) { E.marks([{ x: -111.8, y: 960.8, z: 1.5, text: 'Runway guard lights' }, { x: -120, y: 962.5, z: 0.3, text: 'Holding position marking' }]); } },

  // ======================= RAD: radio setup, frequencies, listening, first calls (6) =======================
  { id: 'AR-RAD-01', cat: 'RAD', title: 'Silent ATIS', skill: 'radio', obj: 'PA.III.A.K6', ap: 'KXYZ', tower: 'open',
    src: 'Course radio panel (a simplified 172S audio panel, illustrative); AIM 4-1-13 (ATIS)', where: 'Parking spot 6 on the main ramp', radio: 'COM2 set to the ATIS, 125.65', before: '',
    set(L) { parked(L.S); L.pose(SPOT6); L.radio.preset(RAD.gnd); L.radio.setBroadcast(L.radio.atisLine); L.c.tab('radio'); },
    html: '<p>You want the ATIS. Look at the radio panel (Radio tab, below): COM2 has 125.65 in its ACTIVE window, but you hear nothing.</p>', ask: 'Why do you hear nothing?',
    choices: [['125.65 has to be in the STANDBY window', 'It is the other way round: a radio receives its ACTIVE frequency only.'], ['The ATIS plays only after you call it', 'The ATIS is a recording that plays all the time.'], ['MIC has to be on COM2 to hear COM2', 'MIC chooses the radio you talk on. LISTEN chooses the radios you hear.'], ['LISTEN is off for COM2 on the audio panel', 'A radio you are not listening to stays silent, even when it is tuned right. Press COM2 under LISTEN.']], ans: 3,
    ev: 'The audio panel: under LISTEN, COM2 is off (outlined now).', show(L, E) { L.c.tab('radio'); E.hi('[data-rx="com2"]'); } },

  { id: 'AR-RAD-02', cat: 'RAD', title: 'Nobody answers', skill: 'radio', obj: 'PA.III.A.S1', ap: 'KXYZ', tower: 'open',
    src: 'Course radio panel (a simplified 172S audio panel, illustrative)', where: 'Parking spot 6 on the main ramp', radio: 'COM1 121.7 (Ground), COM2 125.65 (ATIS), MIC on COM2', before: 'You called Ground and nobody answered.',
    set(L) { parked(L.S); L.pose(SPOT6); L.radio.preset({ ...RAD.gnd, mic: 'com2' }); L.c.tab('radio'); },
    html: '<p>Look at the radio panel (Radio tab, below).</p>', ask: 'Why did nobody answer?',
    choices: [['Ground is busy: call again', 'Nobody heard your call. Look at which radio your microphone uses.'], ['Your call went out on COM2, the ATIS frequency: set MIC to COM1', 'MIC is on COM2, which is tuned to the ATIS. Ground (121.7) is on COM1.'], ['121.7 has to be in the STANDBY window', 'The ACTIVE frequency is the one you talk on. 121.7 is already active on COM1.'], ['COM1’s volume is too low for Ground to hear you', 'Volume changes only what you hear, not what you send.']], ans: 1,
    ev: 'The audio panel: MIC is on COM2 (outlined), and COM2 is tuned to 125.65, the ATIS.', show(L, E) { L.c.tab('radio'); E.hi('[data-mic="com2"]'); } },

  { id: 'AR-RAD-03', cat: 'RAD', title: 'Your first call', skill: 'calls', obj: 'PA.III.A.S2', ap: 'KXYZ', tower: 'open',
    src: 'AIM 4-2-3 (contact procedures), 4-1-13 (ATIS), 4-2-4 (call signs)', where: 'Parking spot 6 on the main ramp', radio: 'Ground, 121.7', before: 'You have ATIS information Kilo. You are flying to Cedar Flats.',
    set(L) { parked(L.S); L.pose(SPOT6); L.radio.preset(RAD.gnd); },
    html: '', ask: 'Which first call to Ground is complete?',
    choices: [['“Ground, Two Alpha Victor, ready to taxi.”', 'It leaves out the airport name, your full call sign, where you are, and the ATIS code. A short call sign is used only after the controller uses it.'], ['“Aviationary Ground, Cessna One Seven Two Alpha Victor, ready to taxi, with the numbers.”', 'It does not say where you are, and “with the numbers” does not say you have the ATIS.'], ['“Aviationary Tower, Cessna One Seven Two Alpha Victor, at spot six, ready for takeoff, with information Kilo.”', 'You call Ground to taxi. Tower is for the runway, once you get there.'], ['“Aviationary Ground, Cessna One Seven Two Alpha Victor, at the main ramp, spot six, ready to taxi, with information Kilo.”', 'Who you call, who you are in full, where you are, what you want, and the ATIS code.']], ans: 3,
    ev: 'A complete call, heard again: who you call, who you are, where you are, what you want, and the ATIS code (AIM 4-2-3, 4-1-13).', evLine: 'mCallGnd', evKeys: ['to', 'cs', 'pos', 'what', 'atis'] },

  { id: 'AR-RAD-04', cat: 'RAD', title: '“With the numbers”', skill: 'calls', obj: 'PA.III.A.K2', ap: 'KXYZ', tower: null,
    src: 'Pilot/Controller Glossary, HAVE NUMBERS; AIM 4-1-13', where: 'A written question', radio: '', before: '',
    set(L) { parked(L.S); L.pose(SPOT6); },
    html: '', ask: 'On a first call, what does “with the numbers” tell the controller?',
    choices: [['That you have listened to the ATIS', '“Numbers” does not mean you have the ATIS. Say its code letter: “with information Kilo”.'], ['That you have the wind, the runway and the altimeter setting, but not that you have the ATIS', 'That is all it means. It does not show you have heard the whole ATIS.'], ['That you have the frequencies for Ground and Tower', 'It has nothing to do with frequencies.'], ['That you will read back every number', 'It has nothing to do with readbacks.']], ans: 1,
    ev: 'Pilot/Controller Glossary, HAVE NUMBERS: the pilot has received wind, runway and altimeter information only. AIM 4-1-13: it does not show that the ATIS was received.' },

  { id: 'AR-RAD-05', cat: 'RAD', title: 'Saying an altitude', skill: 'calls', obj: 'PA.III.A.K2', ap: 'KXYZ', tower: null, origin: 'FAA sample question PAR Q60 (8/10/2021), word for word',
    src: 'AIM 4-2-9 (altitudes and flight levels)', where: '', radio: '', before: '',
    set(L) { L.pose({ x: 0, y: 29000, z: 930, hdg: 180 }); },
    html: '<p class="small">An FAA sample knowledge-test question, word for word.</p>', ask: 'The correct method of stating 5,500 feet MSL to ATC is',
    choices: [['FIVE POINT FIVE.', '“Point” is used in frequencies, not altitudes.'], ['FIFTY-FIVE HUNDRED FEET MSL.', 'Below 18,000 ft you say the thousands, then the hundreds.'], ['FIVE THOUSAND FIVE HUNDRED.', 'AIM 4-2-9: up to 18,000 ft MSL, state the separate digits of the thousands plus the hundreds.']], ans: 2,
    ev: 'AIM 4-2-9: “Up to but not including 18,000 feet MSL, state the separate digits of the thousands plus the hundreds if appropriate.” Example in the AIM: 12,500 is “one two thousand five hundred”.' },

  { id: 'AR-RAD-06', cat: 'RAD', title: 'A short call sign', skill: 'calls', obj: 'PA.III.A.S2', ap: 'KXYZ', tower: 'open',
    src: 'AIM 4-2-4 (aircraft call signs)', where: 'Taxiing on Alpha', radio: 'Ground, 121.7', before: 'So far Ground has called you only by your full call sign, Cessna One Seven Two Alpha Victor.',
    set(L) { seat(L, { x: -120, y: 600, hdg: 0 }, null); L.radio.preset(RAD.gnd); },
    html: '', ask: 'When may you start calling yourself “Cessna Two Alpha Victor”?',
    choices: [['After your first call, whenever you like', 'Not on your own: the controller decides when to shorten it.'], ['Whenever the frequency is busy, to save time', 'A busy frequency is exactly when a short call sign can be confused with another.'], ['Only after Ground has used the short form with you first', 'Controllers may start using a shortened call sign; after that, you may use it too.'], ['Never: short call signs are only for airliners', 'Airline call signs are never shortened. Yours may be, once the controller starts.']], ans: 2,
    ev: 'AIM 4-2-4: controllers may initiate an abbreviated call sign, and the pilot may then use it in later contacts. Call signs should never be shortened on a first call, or when similar call signs are on the frequency.' },

  // ======================= TWT: towered taxi, crossings, hold short, incursions (9) =======================
  { id: 'AR-TWT-01', cat: 'TWT', title: 'The readback', skill: 'restrict', obj: 'PA.II.D.S1', ap: 'KXYZ', tower: 'open',
    src: 'AIM 4-3-18 (taxiing: readback of runway assignment and hold-short instructions)', where: 'Parking spot 6 on the main ramp', radio: 'Ground, 121.7', before: 'You asked Ground for taxi.',
    set(L) { parked(L.S); L.pose(SPOT6); L.radio.preset(RAD.gnd); }, hear: ['g2'],
    html: '', ask: 'Which readback is complete?',
    choices: [['“Roger, Cessna One Seven Two Alpha Victor.”', '“Roger” only says you received it. A hold-short instruction has to be read back.'], ['“Runway one eight, taxi via Alpha, hold short of runway two seven, Cessna One Seven Two Alpha Victor.”', 'It has the runway, the route, the hold-short instruction and your call sign.'], ['“Taxi via Alpha, Cessna One Seven Two Alpha Victor.”', 'It leaves out the runway and the hold-short instruction.'], ['“Runway one eight, taxi via Alpha, Cessna One Seven Two Alpha Victor.”', 'It leaves out “hold short of runway two seven”, the part that must always be read back.']], ans: 1,
    ev: 'The words that must be read back, highlighted: the runway and the hold-short instruction. AIM 4-3-18: pilots should always read back the runway assignment and any instruction to hold short of a runway.', evLine: 'g2', evKeys: ['rwy', 'hold'] },

  { id: 'AR-TWT-02', cat: 'TWT', kind: 'hold', title: 'No “hold short” given', skill: 'restrict', obj: 'PA.II.D.K6c', ap: 'KXYZ', tower: 'open',
    src: 'AIM 4-3-18 (“A clearance must be obtained prior to crossing any runway”); 14 CFR 91.129(i)', where: 'At the T-hangars, at the north end of Charlie, facing south', radio: 'Ground, 121.7', before: 'You asked Ground for taxi to runway 18.',
    set(L) { L.pose({ x: -470, y: 1200, hdg: 180 }); L.radio.preset(RAD.gnd); L.c.tab('diagram'); }, hear: ['gNoHoldC'],
    html: '<p>Ground did not say “hold short” of anything. Follow the route on the diagram (Diagram tab, below), starting at your airplane.</p>',
    want: 'hold:C:9/27:N',
    why: (id) => (id === 'hold:C:9/27:S' ? 'That bar is on the far side of runway 9-27. To reach it, you would cross the runway without a clearance.' : /^hold:A:/.test(id) ? 'Your route starts on Charlie. The first runway on it is 9-27, where Charlie crosses it, just south of the T-hangars.' : 'Before your route reaches runway 18, it crosses runway 9-27. That crossing needs its own clearance.'),
    right: 'Charlie crosses runway 9-27 just south of the T-hangars. With no clearance to cross it, you stop at the bar on Charlie north of that runway, even though Ground did not say “hold short”.',
    ev: 'Ground’s words, with no crossing clearance in them, and the bar on Charlie before runway 9-27, pulsing on the diagram.', evLine: 'gNoHoldC', evKeys: ['route'] },

  { id: 'AR-TWT-03', cat: 'TWT', title: 'At the runway', skill: 'authority', obj: 'PA.II.D.K2', ap: 'KXYZ', tower: 'open',
    src: 'AIM 4-3-18 (a clearance to taxi to the departure runway does not authorize entering it); 14 CFR 91.129(i)', where: 'At the hold line on A5, before runway 18', radio: 'Ground, 121.7', before: 'Ground: “runway one eight, taxi via Alpha”. You were cleared across runway 27 on the way, and have now taxied to the end of Alpha.',
    set(L) { seat(L, { x: -42, y: 1516, hdg: 90 }, null); L.S.look(10, -4); L.radio.preset(RAD.gnd); },
    html: '<p>Runway 18 is right in front of you. Nobody is on final.</p>', ask: 'Does Ground’s clearance let you taxi onto runway 18?',
    choices: [['Yes: the clearance named runway 18', 'Naming the runway tells you where to go, up to its hold line. It does not let you onto it.'], ['Yes, if nobody is on final', 'At an airport with an operating tower, your own look does not replace a clearance.'], ['Yes, to line up, but not to take off', 'Lining up needs its own words from Tower: “line up and wait”.'], ['No: you need a clearance from Tower to enter the runway', 'A taxi clearance to a runway takes you to its holding position, not onto it.']], ans: 3,
    ev: 'Ground’s words, with the runway named. AIM 4-3-18: a clearance to taxi to the assigned departure runway does not authorize the aircraft to enter or cross that runway.', evLine: 'gNoHold', evKeys: ['rwy'],
    show(L, E) { E.marks([{ ...panel(L.S, 'Sign_Hold_A5_18-36_W', '18', 1.2), text: 'Holding position sign: runway 18' }]); } },

  { id: 'AR-TWT-04', cat: 'TWT', title: 'Where you stopped', skill: 'restrict', obj: 'PA.II.D.S8', ap: 'KXYZ', tower: 'open',
    src: 'AIM 2-3-5 (holding position markings: no part of the aircraft beyond the marking)', where: 'On Alpha, at runway 9-27', radio: 'Ground, 121.7', before: 'Ground told you “hold short of runway two seven”. You stopped here.',
    set(L) { L.pose({ x: -120, y: 966.5, hdg: 0 }); L.c.setView('shot', HOLD_OUT); },
    html: '<p>The view from outside shows your airplane where you stopped.</p>', ask: 'Did you stop where “hold short of runway two seven” requires?',
    choices: [['Yes: the wheels are behind the dashed lines', 'The wheels do not decide it: no part of the airplane may pass the solid lines.'], ['Yes: the airplane is still on the taxiway, not the runway', 'Holding short means behind the marking, not only off the runway.'], ['No: the nose is past the solid lines', 'No part of the airplane may extend past the solid lines. Here the nose is over the marking.'], ['Yes, because the red sign is beside you', 'The sign is beside the marking. The lines on the pavement decide where you stop.']], ans: 2,
    ev: 'The solid lines and your airplane’s nose, labelled. AIM 2-3-5: stop so that no part of the aircraft extends beyond the holding position marking.',
    show(L, E) { E.marks([{ x: -127, y: 962.4, z: 0.2, text: 'Solid lines' }, { x: -120, y: 966.5, z: 1.4, text: 'Your nose: past them' }]); } },

  { id: 'AR-TWT-05', cat: 'TWT', title: 'Off the runway', skill: 'restrict', obj: 'PA.II.D.S8', ap: 'KXYZ', tower: 'open',
    src: 'AIM 4-3-21 (exiting the runway after landing) and 2-3-5', where: 'On A3, just off runway 18-36', radio: 'Tower, 118.3', before: 'You landed on runway 18, turned off onto A3 and stopped here.',
    set(L) { L.pose({ x: -42, y: 640, hdg: 270 }); L.radio.preset(RAD.twr); L.c.setView('shot', { p: [-20, 612, 13], t: [-37, 640, 0], hfov: 52 }); },
    html: '<p>The view from outside shows your airplane on A3, and the holding position marking across A3.</p>', ask: 'Is your airplane clear of runway 18-36 now?',
    choices: [['Yes: the nose is past the marking', 'The whole airplane counts, not only the nose.'], ['No: the whole airplane must be past the holding position marking', 'Your tail has not passed the marking yet. Taxi on until all of the airplane is beyond it.'], ['Yes: the airplane is off the runway pavement', 'Off the pavement is not enough. You are clear only beyond the holding position marking.'], ['Yes: Tower has not said otherwise', 'Clear of the runway is a matter of where the airplane is, not of what Tower says.']], ans: 1,
    ev: 'The marking and your tail, labelled. AIM 4-3-21 and 2-3-5: after landing you are clear of the runway when all of the aircraft is past the runway holding position marking.',
    show(L, E) { E.marks([{ x: -37.4, y: 646, z: 0.2, text: 'Holding position marking' }, { x: -34.5, y: 640, z: 2.4, text: 'Tail: not past it yet' }]); } },

  { id: 'AR-TWT-06', cat: 'TWT', title: 'A clearance on the frequency', skill: 'addressee', obj: 'PA.II.D.R2', ap: 'KXYZ', tower: 'open',
    src: 'AIM 4-2-4 (similar call signs); 14 CFR 91.123(a)', where: 'On Alpha, holding short of runway 9-27', radio: 'Ground, 121.7', before: 'You read back “hold short of runway two seven”. Cessna N127AV is holding short of the same runway, on Charlie.',
    set(L) { seat(L, { x: -120, y: 958, hdg: 0 }, null); L.S.look(-62, -2); L.S.setOther('n127', { x: -470, y: 958, hdg: 0 }); L.dg.setOther({ x: -470, y: 958, hdg: 0 }); L.radio.preset(RAD.gnd); }, hear: ['g3'],
    html: '', ask: 'What do you do?',
    choices: [['Keep holding: the clearance is for N127AV, at Charlie', 'The call sign was One Two Seven, not yours (One Seven Two), and the place was Charlie, not Alpha.'], ['Cross runway 27 at Alpha', 'The call sign was One Two Seven Alpha Victor, and it named Charlie.'], ['Read it back and cross', 'Reading back someone else’s clearance does not make it yours.'], ['Taxi to Charlie and cross there', 'The clearance is not yours, wherever you cross.']], ans: 0,
    ev: 'The call sign and the place in the clearance, highlighted, and N127AV at Charlie, labelled.', evLine: 'g3', evKeys: ['cs', 'cross'],
    show(L, E) { E.marks([{ x: -470, y: 958, z: 4, text: 'N127AV, at Charlie' }]); } },

  { id: 'AR-TWT-07', cat: 'TWT', title: 'Ground asks again', skill: 'restrict', obj: 'PA.II.D.S1', ap: 'KXYZ', tower: 'open',
    src: 'AIM 4-3-18 (controllers are required to request a readback of hold-short instructions); FAA Order JO 7110.65 3-7-2', where: 'Parking spot 6 on the main ramp', radio: 'Ground, 121.7', before: 'Ground gave you “runway one eight, taxi via Alpha, hold short of runway two seven”. You answered “Roger, Cessna One Seven Two Alpha Victor.”',
    set(L) { parked(L.S); L.pose(SPOT6); L.radio.preset(RAD.gnd); }, hear: ['gReadHold'],
    html: '', ask: 'Why did Ground say this?',
    choices: [['Ground changed your route', 'Ground did not give a new route. It asked you to repeat the hold-short instruction.'], ['A hold-short instruction must be read back, and “Roger” did not show you heard it', 'Controllers must get a readback of every hold-short instruction.'], ['Ground lost track of where you are', 'Then Ground would ask for your position.'], ['Your transmission was too quiet', 'Then Ground would ask you to say again.']], ans: 1,
    ev: 'Ground’s words, highlighted. AIM 4-3-18: controllers are required to request a readback of a runway hold-short instruction when it is not received.', evLine: 'gReadHold', evKeys: ['hold'] },

  { id: 'AR-TWT-08', cat: 'TWT', title: 'The airplane ahead', skill: 'restrict', obj: 'PA.II.D.R2', ap: 'KXYZ', tower: 'open',
    src: 'AIM 4-3-18 (follow your own clearance; ask if unsure); ACS PA.II.D.R2 (confirmation and expectation bias)', where: 'On Alpha, taxiing north, at the intersection with Charlie', radio: 'Ground, 121.7', before: 'Ground: “runway one eight, taxi via Alpha, hold short of runway two seven.” The Cessna ahead of you got its own clearance before yours.',
    set(L) { seat(L, { x: -120, y: 580, hdg: 0 }, null); L.S.look(-8, -3); L.S.setOther('ahead', { x: -152, y: 640, hdg: 270, spin: true }); L.radio.preset(RAD.gnd); },
    html: '', ask: 'The Cessna ahead turns left onto Charlie. What do you do?',
    choices: [['Follow it onto Charlie', 'Its route is not yours. Yours is Alpha.'], ['Stop on Alpha until Ground tells you to go on', 'Your clearance already covers Alpha up to runway 27. Stopping here without a reason blocks the taxiway.'], ['Continue north on Alpha, as you were cleared', 'You follow your own clearance, not the airplane ahead.'], ['Turn onto Charlie: the other pilot probably knows the way', 'Expecting what others do is how wrong turns happen. Follow your own clearance.']], ans: 2,
    ev: 'Your route, drawn on the diagram, and the words of your clearance.', evLine: 'g2', evKeys: ['route', 'hold'],
    show(L) { L.c.tab('diagram'); L.dg.showRoute(G_A, 'hold:A:9/27:S'); } },

  { id: 'AR-TWT-09', cat: 'TWT', title: 'Before you call', skill: 'authority', obj: 'PA.II.D.K2', ap: 'KXYZ', tower: 'open',
    src: '14 CFR 91.129(i); AIM 2-3-6', where: 'Parking spot 6 on the main ramp, engine running', radio: 'Ground, 121.7: busy', before: 'You have not reached Ground yet: the frequency is busy.',
    set(L) { parked(L.S); L.pose(SPOT6); L.radio.preset(RAD.gnd); },
    html: '<p>The way from the ramp to Alpha is clear.</p>', ask: 'May you taxi out onto Alpha and call Ground on the way?',
    choices: [['Yes, if you stop before every runway', 'Even the taxiways need a clearance while the tower is open.'], ['No: with the tower open, you need a clearance before you taxi onto the movement area', 'The taxiways are part of the movement area. You wait on the ramp until Ground clears you.'], ['Yes: taxiways need no clearance', 'At an airport with an operating tower, they do.'], ['Yes, if you announce it on UNICOM', 'UNICOM gives no clearances.']], ans: 1,
    ev: 'The ramp boundary, labelled. 14 CFR 91.129(i): at an airport with an operating control tower, no person may operate an aircraft on a runway or taxiway without an appropriate clearance from ATC.',
    show(L, E) { L.pose({ x: -160, y: 380, hdg: 90 }); E.shot(NMAB); E.marks([{ x: -140, y: 381, z: 0.4, text: 'Ramp boundary: clearance needed beyond it' }]); } },

  // ======================= TWD: towered departures, arrivals, sequencing (6) =======================
  { id: 'AR-TWD-01', cat: 'TWD', title: 'Line up and wait', skill: 'authority', obj: 'PA.III.A.K2', ap: 'KXYZ', tower: 'open',
    src: 'AIM 5-2-5 (line up and wait); Pilot/Controller Glossary, LINE UP AND WAIT', where: 'At the hold line on A5, before runway 18', radio: 'Tower, 118.3', before: 'You told Tower you are ready for takeoff.',
    set(L) { seat(L, { x: -42, y: 1516, hdg: 90 }, null); L.radio.preset(RAD.twr); }, hear: ['tLuaw'],
    html: '', ask: 'What do you do?',
    choices: [['Line up and take off', '“Line up and wait” is not a takeoff clearance.'], ['Stay behind the hold line until you are cleared for takeoff', 'Tower has cleared you onto the runway. Staying behind the line is not what it asked.'], ['Taxi onto runway 18, line up, and wait for a takeoff clearance', 'You may enter the runway and line up. You may not take off yet.'], ['Wait at the hold line, then line up when the runway looks clear', 'Tower already cleared you onto the runway: line up now, then wait.']], ans: 2,
    ev: 'Tower’s words, highlighted. AIM 5-2-5: LUAW is not an authorization to take off.', evLine: 'tLuaw', evKeys: ['rwy', 'what'] },

  { id: 'AR-TWD-02', cat: 'TWD', title: 'Inbound to Class D', skill: 'calls', obj: 'PA.III.B.K1', ap: 'KXYZ', tower: 'open',
    src: 'AIM 3-2-5 (Class D: when two-way communication is established); 14 CFR 91.129(c)(1)', where: '15 miles north of Aviationary Field at 4,500 ft, outside its Class D airspace', radio: 'Tower, 118.3', before: 'You called Aviationary Tower with your full call sign and your position.',
    set(L) { seat(L, { x: 0, y: 29000, z: 930, hdg: 180 }, null); L.radio.preset(RAD.twr); }, hear: ['tWho'],
    html: '', ask: 'May you enter the Class D airspace now?',
    choices: [['Yes: Tower answered you', 'Tower answered “aircraft calling”: it did not say your call sign.'], ['No: Tower did not say your call sign, so two-way communication is not established', 'Until the controller answers with your call sign, you stay outside.'], ['Yes, if you call again once you are inside', 'Communication has to be established before you enter.'], ['Yes: the tower is open, so you may enter', 'An open tower is why you need the communication first.']], ans: 1,
    ev: 'Tower’s answer, without your call sign. AIM 3-2-5: if the controller responds with your call sign, communication is established; if the response does not contain it, communication is not established and you may not enter the Class D airspace.', evLine: 'tWho', evKeys: [] },

  { id: 'AR-TWD-03', cat: 'TWD', title: 'Radio at towered airports', skill: 'calls', obj: 'PA.III.A.K2', ap: 'KXYZ', tower: null, origin: 'FAA sample question PAR Q5 (8/10/2021), word for word',
    src: '14 CFR 91.129(c) (two-way radio communications in Class D airspace)', where: '', radio: '', before: '',
    set(L) { seat(L, { x: 0, y: 1505, hdg: 180 }, null); },
    html: '<p class="small">An FAA sample knowledge-test question, word for word.</p>', ask: 'Unless otherwise authorized, two-way radio communications with Air Traffic Control are required for landings or takeoffs at all towered airports',
    choices: [['regardless of weather conditions.', '14 CFR 91.129(c): arriving or departing, you establish and keep two-way radio communication with the tower. The rule does not depend on the weather.'], ['only when weather conditions are less than VFR.', 'The rule applies in good weather too.'], ['within Class D airspace only when weather conditions are less than VFR.', 'The rule applies in good weather too.']], ans: 0,
    ev: '14 CFR 91.129(c)(1) and (2): each person must establish two-way radio communications with the ATC facility before entering, and a departing flight from an airport with an operating tower must establish and maintain them with the tower. Neither depends on the weather.' },

  { id: 'AR-TWD-04', cat: 'TWD', title: '“Contact Tower”', skill: 'authority', obj: 'PA.II.D.K2', ap: 'KXYZ', tower: 'open',
    src: 'AIM 4-3-18; 14 CFR 91.129(i)', where: 'At the hold line on A5, before runway 18', radio: 'Ground on COM1, with Tower 118.3 in the STANDBY window', before: 'You taxied via Alpha as cleared.',
    set(L) { seat(L, { x: -42, y: 1516, hdg: 90 }, null); L.radio.preset(RAD.gnd); }, hear: ['gContactTwr'],
    html: '', ask: 'What does this instruction allow you to do?',
    choices: [['Cross the hold line and call Tower from the runway', 'A frequency change is not a clearance onto the runway.'], ['Change to 118.3 and call Tower, staying behind the hold line', 'A frequency change moves your radio, not your airplane.'], ['Line up on runway 18 while you change frequency', 'Only the words “line up and wait” would allow that.'], ['Take off and call Tower once you are in the air', 'Only the words “cleared for takeoff” allow a takeoff.']], ans: 1,
    ev: 'Ground’s words, highlighted: a frequency change, with no clearance onto the runway in them. 14 CFR 91.129(i): you need an appropriate clearance to operate on the runway.', evLine: 'gContactTwr', evKeys: ['what'] },

  { id: 'AR-TWD-05', cat: 'TWD', title: 'Number two', skill: 'authority', obj: 'PA.III.B.S6', ap: 'KXYZ', tower: 'open',
    src: 'FAA Order JO 7110.65BB 3-8-1 (sequence: “NUMBER (landing sequence number), FOLLOW (traffic)”; “CLEARED TO LAND” is separate)', where: 'On the left downwind leg for runway 18 at 2,450 ft', radio: 'Tower, 118.3', before: 'You reported midfield left downwind for runway 18.',
    set(L) { L.radio.preset(RAD.twr); L.pose({ ...P18.places.downwind }); L.c.setView('seat'); L.S.look(0, -6); L.S.setOther('base', { ...P18.places.base, spin: true, light: true }); }, hear: ['tNum2'],
    html: '', ask: 'What does this instruction allow you to do?',
    choices: [['Land: Tower has given you your turn', '“Number two” is your place in line, not a landing clearance.'], ['Turn base now, ahead of the Cessna', 'The Cessna is number one. You follow it.'], ['Follow that Cessna, and land after it once Tower clears you to land', 'You are second in line. You still need “cleared to land”.'], ['Leave the pattern and call again', 'You are in the sequence. Stay in it and follow the Cessna.']], ans: 2,
    ev: 'Tower’s words, highlighted, and the Cessna on left base, labelled. In FAA Order JO 7110.65BB 3-8-1, “number (sequence), follow (traffic)” sets the order; “cleared to land” is a separate instruction.', evLine: 'tNum2', evKeys: ['what'],
    show(L, E) { L.lookAt(L.S.others.base.p); E.marks([{ x: L.S.others.base.p.x, y: L.S.others.base.p.y, z: L.S.others.base.p.z + 30, text: 'The Cessna on left base: follow it' }]); } },

  { id: 'AR-TWD-06', cat: 'TWD', title: 'After the tower closes', skill: 'calls', obj: 'PA.III.A.K1', ap: 'KXYZ', tod: 'night', tower: 'closed',
    src: 'Aviationary Field entry (tower hours, CTAF); AIM 4-1-9 (self-announce where there is no operating control tower)', where: 'Parking spot 6 on the main ramp, 10:40 PM', radio: 'Not set yet', before: '',
    set(L) { parked(L.S); L.pose(SPOT6); L.c.tab('info'); },
    html: '<p>You want to depart. The Airport tab (open below) has the Aviationary Field entry.</p>', ask: 'How do you use the radio for your departure?',
    choices: [['Call Ground on 121.7 for a taxi clearance', 'Ground is part of the tower, which closed at 10 PM. Nobody gives clearances now.'], ['Ask UNICOM on 122.95 for a takeoff clearance', 'UNICOM gives no clearances.'], ['Announce your position and intentions on 118.3, the CTAF while the tower is closed', 'With the tower closed, you self-announce on the CTAF, and the entry names 118.3 for that.'], ['Make no calls: none are needed at night', 'You announce yourself so that other pilots know where you are.']], ans: 2,
    ev: 'The entry lines “Tower 6 AM to 10 PM local” and “Tower 118.3 (CTAF when the tower is closed)”, marked in the Airport tab.',
    show(L, E) { E.info('Tower 6 AM to 10 PM', 'CTAF when the tower is closed'); } },

  // ======================= added Dec 26 2026: the wrong runway, land and hold short, wet runways (8) =======================
  { id: 'AR-DIA-07', cat: 'DIA', title: 'Before you taxi', skill: 'wrongrwy', obj: 'PA.II.D.K6a', ap: 'KXYZ', tower: 'open',
    src: 'PHAK Chapter 14 (runway incursion avoidance; checklists during taxi); Aviationary Field diagram', where: 'Parking spot 6 on the main ramp', radio: 'Ground, 121.7', before: 'Ground cleared you to runway 18 via Alpha, hold short of runway 27.',
    set(L) { parked(L.S); L.pose(SPOT6); L.c.tab('diagram'); L.dg.zoom({ x: -180, y: 900 }, 0.62); },
    html: '<p>Your route on Alpha goes through hot spot HS 1. Your before-takeoff checklist is not done yet.</p>', ask: 'What is the best plan?',
    choices: [['Do the checklist while you taxi slowly to HS 1', 'Then you look inside just before a runway.'], ['Taxi with your eyes outside, and do the checklist when you are stopped', 'Before a hot spot you need all your attention outside. A checklist can wait until the airplane stands still.'], ['Taxi fast through HS 1 so that you are not in the way', 'You must stop before runway 27. Speed takes away the time to see it.'], ['Do the checklist on runway 18, before you add power', 'You stay on a runway as short as you can.']], ans: 1,
    ev: 'The hot spot on your route, pulsing on the diagram. PHAK Chapter 14: checklists with the aircraft stopped, eyes outside while taxiing.',
    show(L, E) { L.c.tab('diagram'); L.dg.highlight(-120, 1000); } },

  { id: 'AR-SGN-09', cat: 'SGN', title: 'Two strips', skill: 'wrongrwy', obj: 'PA.IV.B.S12', ap: 'KXYZ', tower: 'open',
    src: 'PHAK Chapter 14 (runway confusion: landing on a taxiway); AIM 2-3-3, 2-3-4 (runway and taxiway markings)', where: 'On final, about a mile north of the airport', radio: 'Tower, 118.3', before: 'Tower cleared you to land on runway 18.',
    set(L) { L.radio.preset(RAD.twr); L.pose({ x: -120, y: 2650, z: 78, hdg: 180, pitch: -3 }); L.c.setView('seat'); L.S.look(0, 0); L.c.setZoom(true, 15); },
    html: '<p>The view is zoomed in. It shows what is straight ahead of you.</p>', ask: 'What are you lined up with?',
    choices: [['Runway 18: your heading is 180', 'Taxiway Alpha has the same direction. The heading does not tell them apart.'], ['Taxiway Alpha: no number and no white stripes. The runway is to the left', 'The runway has a big white 18 and white stripes at its start. You see them on the left.'], ['Runway 36', 'Runway 36 is the other end of runway 18. You are coming from the north.'], ['Runway 27', 'Runway 27 lies across your path, not along it.']], ans: 1,
    ev: 'Both strips, labeled. The runway has a number and white threshold stripes, the taxiway has a yellow line.',
    show(L, E) { E.marks([{ x: -120, y: 1500, z: 0.5, text: 'Taxiway Alpha' }, { x: 0, y: 1341, z: 0.5, text: 'Runway 18' }]); } },

  { id: 'AR-TWT-10', cat: 'TWT', title: 'Before you add power', skill: 'wrongrwy', obj: 'PA.IV.A.R7', ap: 'KXYZ', tower: 'open',
    src: 'PHAK Chapter 14 (causal factors of runway confusion: heading and runway aligned before adding power)', where: 'On runway 18-36, where taxiway A4 meets it', radio: 'Tower, 118.3', before: 'You taxied onto the runway from A4 and lined up.',
    set(L) { L.radio.preset(RAD.twr); L.pose({ x: 0, y: 1190, hdg: 0 }); L.c.setView('seat'); L.S.look(0, -8); L.c.setHud(true); }, hear: ['tToA4'],
    html: '', ask: 'What do you do?',
    choices: [['Add power: you are cleared for takeoff', 'You are cleared for runway 18. You point north, along runway 36.'], ['Stay there and tell Tower that you point the wrong way', 'Your heading is 360, and runway 18 needs 180. Something is wrong, so no power.'], ['Take off to the north and turn around in the air', 'Nobody expects you there, and airplanes may be landing toward you.'], ['Wait for Tower to notice', 'Tower may think you are rolling. Say it at once.']], ans: 1,
    ev: 'Tower’s words name runway 18. Your heading reads 360. PHAK Chapter 14: before you add power, make sure that the heading of the airplane and of the runway agree.', evLine: 'tToA4', evKeys: ['rwy'] },

  { id: 'AR-TWT-11', cat: 'TWT', title: 'Cleared to cross', skill: 'wrongrwy', obj: 'PA.II.D.R4', ap: 'KXYZ', tower: 'open',
    src: 'PHAK Chapter 14 (scan the full length of the runway and the final approaches before entering or crossing, even with a clearance)', where: 'On Alpha, at the hold line before runway 27', radio: 'Ground, 121.7', before: 'You are holding short of runway 27.',
    set(L) { L.pose({ x: -120, y: 957, hdg: 0 }); L.radio.preset(RAD.gnd); L.S.setOther('n127', { x: 760, y: 1000, z: 20, hdg: 270, pitch: -3, spin: true, light: true }); L.c.setView('seat'); L.S.look(76, 0); }, hear: ['g4'],
    html: '<p>You look to the right, along runway 27. The view shows what you see.</p>', ask: 'What do you do?',
    choices: [['Cross at once: you are cleared', 'The airplane is seconds away. A clearance does not make the runway empty.'], ['Cross behind the line of the runway lights', 'Any part of your airplane on the runway is in its way.'], ['Stay behind the hold line and tell Ground about the airplane', 'You see what the controller may have missed. You hold short, and you say so.'], ['Turn around and taxi back to the ramp', 'You only need to wait where you are, and to tell Ground.']], ans: 2,
    ev: 'The airplane on short final, labeled. Before you cross any runway you scan all of it and both final approaches, even with a clearance.',
    show(L, E) { E.marks([{ x: 760, y: 1000, z: 24, text: 'Landing on runway 27' }]); } },

  { id: 'AR-TWD-07', cat: 'TWD', title: 'A student on final', skill: 'lahso', obj: 'PA.IV.B.R3b', ap: 'KXYZ', tower: 'open',
    src: 'AIM 4-3-11 (land and hold short: student pilots should not participate; the pilot has the final authority to accept or decline)', where: 'On final for runway 36', radio: 'Tower, 118.3', before: 'You are a student pilot, alone in the airplane.',
    set(L) { L.radio.preset(RAD.twr); L.pose(FINAL36); L.c.setView('seat'); L.S.look(0, -4); L.S.setOther('lane', { x: 385, y: 1000, z: 0, hdg: 270, spin: true, light: true, tint: '#d8c23a' }); }, hear: ['tLahso'],
    html: '', ask: 'What do you answer?',
    choices: [['“Cleared to land, hold short of runway two seven”', 'That accepts it. A student pilot should not accept land and hold short.'], ['“Unable to hold short, student pilot”', 'You may always decline, and as a student pilot you should.'], ['“Roger”', 'Roger only says that you heard it. Tower needs a yes with a readback, or a clear no.'], ['Nothing. You land and use the whole runway', 'Tower would clear the Skylane across in front of you.']], ans: 1,
    ev: 'The words “hold short of runway two seven” in Tower’s call. AIM 4-3-11: student pilots should not take part, and the pilot decides.', evLine: 'tLahso', evKeys: ['hold'] },

  { id: 'AR-TWD-08', cat: 'TWD', title: 'You said yes, but', skill: 'lahso', obj: 'PA.IV.N.R9', ap: 'KXYZ', tower: 'open',
    src: 'AIM 4-3-11 (accepting a LAHSO clearance does not preclude a rejected landing)', where: 'Over runway 36, still flying', radio: 'Tower, 118.3', before: 'You accepted to land and hold short of runway 27.',
    set(L) { L.radio.preset(RAD.twr); L.pose({ x: 0, y: 560, z: 5, hdg: 0, pitch: 3 }); L.c.setView('seat'); L.S.look(0, -4); L.S.setOther('lane', { x: 200, y: 1000, z: 0, hdg: 270, spin: true, light: true, tint: '#d8c23a' }); },
    html: '<p>You came in too fast. You are still floating, and you see that you cannot stop before the lines.</p>', ask: 'What do you do?',
    choices: [['Land anyway: you accepted the clearance', 'Then you may roll in front of the other airplane.'], ['Go around, keep away from the other airplane, and tell Tower at once', 'Accepting land and hold short never takes away your right to go around.'], ['Land and call “crossing runway two seven”', 'You are not cleared to cross.'], ['Ask Tower to stop the other airplane, then land', 'There is no time. Fly first: go around, then talk.']], ans: 1,
    ev: 'The other airplane on runway 27, labeled. AIM 4-3-11: a rejected landing is always allowed. Keep safe separation and tell the controller promptly.',
    show(L, E) { E.marks([{ x: 200, y: 1000, z: 4, text: 'Uses the crossing runway' }, { x: 0, y: 962, z: 0.5, text: 'Your stop line' }]); } },

  { id: 'AR-TWD-09', cat: 'TWD', title: 'Lines across the runway', skill: 'lahso', obj: 'PA.IV.B.R3b', ap: 'KXYZ', tower: 'open',
    src: 'PHAK Chapter 14 and AIM 2-3-5 (holding position markings on runways)', where: 'Rolling out on runway 36', radio: 'Tower, 118.3', before: 'Tower said “runway three six, cleared to land”, and nothing about holding short.',
    set(L) { L.radio.preset(RAD.twr); L.pose({ x: 0, y: 925, hdg: 0 }); L.c.setView('shot', HOLD_RWY); }, html: '<p>The view from outside shows yellow lines across the runway in front of you.</p>', ask: 'Must you stop at these lines?',
    choices: [['Yes: two solid lines always mean stop', 'On a taxiway you stop. On a runway the lines count for pilots who were told to hold short, or who taxi there.'], ['No: you were cleared to land without “hold short”, so you may use the whole runway', 'With a plain landing clearance the lines are not for you.'], ['Yes, until Tower clears you to cross runway 27', 'Your landing clearance is good for the whole length of runway 36.'], ['No: yellow lines have no meaning on a runway', 'They do: for land and hold short, and when the runway is used to taxi.']], ans: 1,
    ev: 'The lines, labeled. They are for land and hold short, and for taxiing on the runway.',
    show(L, E) { E.marks([{ x: 0, y: 962, z: 0.4, text: 'Hold short of 9-27, when you are told to' }]); } },

  { id: 'AR-TWD-10', cat: 'TWD', title: 'Rain on the runway', skill: 'wet', obj: 'PA.IV.B.R2e', ap: 'KXYZ', tower: 'open',
    src: 'Airplane Flying Handbook Chapter 9 (hydroplaning)', where: 'Rolling out on runway 18, after heavy rain', radio: 'Tower, 118.3', before: 'You have landed. All three wheels are on the ground.',
    set(L) { L.radio.preset(RAD.twr); L.S.setWet(true); L.pose({ x: 0, y: 1000, hdg: 180 }); L.c.setView('seat'); L.S.look(0, -7); }, html: '<p>You brake gently, but the airplane does not slow down.</p>', ask: 'What is happening, and what do you do?',
    choices: [['The brakes are broken: switch off the engine', 'On a wet runway the tires can float. The brakes work again when the tires touch the ground.'], ['The tires float on water: brake as hard as you can', 'The tires do not touch the runway. Hard braking only locks the wheels.'], ['The tires float on water: brakes off, raise the nose, let the air slow you down, then brake again', 'This is hydroplaning. The air slows you until the tires touch again.'], ['The runway goes downhill: wait', 'The runway is flat. Waiting only uses it up.']], ans: 2,
    ev: 'The water on the runway. AFH Chapter 9: if you do not slow down and suspect hydroplaning, raise the nose and use the drag of the air until the brakes work.',
    show(L, E) { E.marks([{ x: 0, y: 960, z: 0.3, text: 'Standing water' }]); } },

  // ======================= NT: non-towered, CTAF, pattern, collision avoidance (8) =======================
  { id: 'AR-NT-01', cat: 'NT', kind: 'board', title: 'Joining the pattern', skill: 'pattern', obj: 'PA.III.B.S2', ap: 'KXYW', tower: null,
    src: 'AC 90-66C 11.3 (45-degree entry abeam the midpoint of the runway); Cedar Flats entry (RWY 33 right traffic)', where: 'East of Cedar Flats, descending to pattern altitude', radio: 'CTAF, 122.8', before: 'The AWOS gave wind 320° at 8 knots. You will land on runway 33, which has right traffic.',
    set(L) { L.radio.preset(RAD.ctaf); L.pose({ ...P33.places.entryFar }); L.bd.setYou(null); L.c.tab('diagram'); },
    html: '<p>Each circle on the map (Diagram tab, below) is a place you could join the pattern from. Put your airplane on the circle where you join the standard way.</p>',
    tokens: [{ id: 'you', label: 'N172AV (you)', cls: 'you' }],
    slots: () => { const pl = P33.places, mir = { x: 2 * P33.MID.x - pl.entry45.x, y: 2 * P33.MID.y - pl.entry45.y, hdg: (pl.entry45.hdg + 180) % 360 }, st = { x: P33.T.x - P33.U.x * 2300, y: P33.T.y - P33.U.y * 2300, hdg: P33.T.hdg };
      return [slot('str', st, 'South-east of the airport, lined up with runway 33, about 1.2 nautical miles out'), slot('e45', pl.entry45, `North-east of the airport, flying ${compass(pl.entry45.hdg)} toward the middle of the runway’s north-east side`), slot('mir', mir, `South-west of the airport, flying ${compass(mir.hdg)} toward the middle of the runway’s south-west side`), slot('dw', P33.wrong.downwind, 'South-west of the runway, alongside it')]; },
    want: { you: 'e45' },
    why: (tok, s) => (s === 'str' ? 'A long straight-in final cuts in front of airplanes already in the pattern. The standard entry is at 45 degrees to the downwind leg.' : 'That is the south-west side of the runway. With right traffic for runway 33, the downwind leg is on the north-east side.'),
    right: 'You join on a 45-degree line toward the middle of the downwind leg, at pattern altitude. With right traffic for runway 33, that leg is north-east of the runway.',
    ev: 'The pattern for runway 33, drawn on the map. AC 90-66C 11.3: enter the downwind leg at a 45-degree angle, abeam the midpoint of the runway.',
    show(L) { L.bd.setSlots([]); L.bd.setPattern(P33, { showTrack: true }); } },

  { id: 'AR-NT-02', cat: 'NT', title: 'Pattern altitude', skill: 'pattern', obj: 'PA.III.B.S2', ap: 'KXYW', tower: null,
    src: 'AC 90-66C Appendix A (pattern altitude); Cedar Flats entry', where: 'A written question', radio: '', before: '',
    set(L) { L.pose({ ...P15.places.downwind }); L.c.setView('seat'); L.S.look(-60, -12); },
    html: '<p>Cedar Flats is 1,480 ft above sea level.</p>', ask: 'If its entry gave no pattern altitude, what pattern altitude does the FAA recommend for your Cessna?',
    choices: [['1,980 ft: 500 ft above the airport', 'The FAA recommends 1,000 ft above the airport for airplanes like yours.'], ['2,480 ft: 1,000 ft above the airport', 'AC 90-66C recommends 1,000 ft above the airport surface. Cedar Flats publishes the same: 2,480 ft.'], ['2,980 ft: 1,500 ft above the airport', 'That is the recommendation for turbine-powered airplanes.'], ['1,000 ft above sea level', 'Pattern altitude is counted from the airport, not from sea level.']], ans: 1,
    ev: 'AC 90-66C Appendix A: airplanes enter the traffic pattern at 1,000 ft above the airport surface (1,500 ft for turbine-powered airplanes). The Cedar Flats entry gives 2,480 ft MSL.',
    show(L, E) { E.info('Traffic pattern altitude'); } },

  { id: 'AR-NT-03', cat: 'NT', title: 'When to start announcing', skill: 'pattern', obj: 'PA.III.B.K1', ap: 'KXYW', tower: null,
    src: 'AC 90-66C 10.4.1; AIM 4-1-9', where: 'South of Cedar Flats, inbound to land', radio: 'COM1 on 122.8, the CTAF', before: '',
    set(L) { seat(L, { x: 0, y: -18520, z: 616, hdg: 0 }, null); L.radio.preset(RAD.ctaf); },
    html: '', ask: 'When should you start announcing yourself on the Cedar Flats CTAF?',
    choices: [['About 3 miles out', 'That is late: other pilots need to know about you earlier.'], ['When you enter the downwind leg', 'You announce that too, but your first call comes much earlier.'], ['About 10 miles out', 'About 10 miles out, you listen on the CTAF and announce where you are, your altitude and what you intend.'], ['Only if you hear other traffic', 'Silence does not mean nobody is there. Announce anyway.']], ans: 2,
    ev: 'AC 90-66C 10.4.1: approximately 10 miles from the destination airport, monitor the CTAF and self-announce your position, altitude and intention. AIM 4-1-9 says the same.' },

  { id: 'AR-NT-04', cat: 'NT', title: 'Entering downwind', skill: 'pattern', obj: 'PA.III.A.S2', ap: 'KXYW', tower: null,
    src: 'AC 90-66C 9.8.1 (airport name at the start and end; the runway number, not “active runway”); Cedar Flats entry', where: 'On the 45-degree entry, about to enter the downwind leg for runway 33', radio: 'CTAF, 122.8', before: 'Runway 33 has right traffic.',
    set(L) { L.radio.preset(RAD.ctaf); L.pose({ ...P33.places.entry45 }); L.c.setView('seat'); L.S.look(30, -8); },
    html: '', ask: 'Which call do you make on 122.8?',
    choices: [['“Cedar Flats traffic, Cessna One Seven Two Alpha Victor, on the forty-five, entering left downwind runway three three, Cedar Flats.”', 'Runway 33 has right traffic here: it is the right downwind.'], ['“Cedar Flats traffic, Cessna One Seven Two Alpha Victor, entering downwind for the active, Cedar Flats.”', 'Say the runway number. “The active” tells nobody which runway you mean.'], ['“Cessna One Seven Two Alpha Victor, entering right downwind runway three three.”', 'Start and end with the airport name, so pilots at other airports on 122.8 know which one you mean.'], ['“Cedar Flats traffic, Cessna One Seven Two Alpha Victor, on the forty-five, entering right downwind runway three three, Cedar Flats.”', 'The airport name first and last, who you are, where you are, and the runway by number.']], ans: 3,
    ev: 'The right call, heard again. AC 90-66C 9.8.1: speak the airport name at the beginning and end of each self-announce call, and use the runway number, not “active runway”.', evLine: 'mDw33', evKeys: ['to', 'pos', 'name'] },

  { id: 'AR-NT-05', cat: 'NT', title: 'Asking who is around', skill: 'pattern', obj: 'PA.III.A.R4', ap: 'KXYW', tower: null,
    src: 'AC 90-66C 9.8.1 (note)', where: '10 miles south of Cedar Flats', radio: 'CTAF, 122.8', before: 'You want to know who else is in the pattern.',
    set(L) { seat(L, { x: 0, y: -18520, z: 616, hdg: 0 }, null); L.radio.preset(RAD.ctaf); },
    html: '', ask: 'Is “Cedar Flats traffic, any traffic in the area, please advise” a good way to find out?',
    choices: [['Yes: it is the standard way to ask', 'AC 90-66C says it should not be used.'], ['No: AC 90-66C says not to use it. Listen, and announce yourself instead', 'Listening tells you who is there; your own call tells them about you.'], ['Yes, but only at night', 'AC 90-66C says it should not be used under any condition.'], ['Yes, if you say your call sign too', 'AC 90-66C says it should not be used under any condition.']], ans: 1,
    ev: 'AC 90-66C 9.8.1, note: the phrase “ANY TRAFFIC IN THE AREA, PLEASE ADVISE” is not a recognized self-announce position or intention phrase and “should not be used under any condition.”' },

  { id: 'AR-NT-06', cat: 'NT', title: 'Which way the pattern turns', skill: 'pattern', obj: 'PA.III.B.K2', ap: 'KXYW', tower: null,
    src: 'AC 90-66C 8.2 and 8.2.1.1 (segmented circle, Chart Supplement); 14 CFR 91.126(b)', where: 'Above Cedar Flats, looking down at the field', radio: 'CTAF, 122.8', before: '',
    set(L) { L.radio.preset(RAD.ctaf); L.pose({ x: 600, y: -900, z: 500, hdg: 330 }); L.c.setView('shot', { p: [190, 40, 70], t: [120, 140, 0], hfov: 38 }); },
    html: '<p>The view from outside shows the segmented circle on the field, with the windsock in its middle.</p>', ask: 'Without the airport entry, what on the field shows which way the pattern turns for each runway?',
    choices: [['The windsock', 'The windsock shows the wind, which picks the runway. It does not show the pattern side.'], ['The runway numbers', 'They give the runway’s direction, not the pattern side.'], ['The traffic pattern indicators on the segmented circle', 'The L-shaped indicators at the circle show the turn to final for each runway.'], ['The AWOS broadcast', 'The AWOS gives the weather, not the pattern direction.']], ans: 2,
    ev: 'The segmented circle, labelled. AC 90-66C 8.2: the pattern turns left unless the airport’s segmented circle (or the Chart Supplement) shows a different flow. 14 CFR 91.126(b): left turns unless approved light signals or visual markings show right turns.',
    show(L, E) { E.marks([{ x: 120, y: 140, z: 6, text: 'Segmented circle with traffic pattern indicators' }]); } },

  { id: 'AR-NT-07', cat: 'NT', title: 'A quiet frequency', skill: 'traffic', obj: 'PA.III.B.R1', ap: 'KXYW', tower: null,
    src: 'AC 90-66C 9.10 and 9.12.2 (see and avoid; radios not required); AIM 4-1-9', where: 'On the 45-degree entry to the right downwind for runway 33', radio: 'CTAF, 122.8', before: 'You have listened on 122.8 for two minutes and heard no calls.',
    set(L) { const p = P33, dw = { x: p.ABEAM.x + Math.sin(p.dwHdg * Math.PI / 180) * 650, y: p.ABEAM.y + Math.cos(p.dwHdg * Math.PI / 180) * 650, z: TPA, hdg: p.dwHdg }; L.radio.preset(RAD.ctaf); L.pose(ahead(p.places.entry45, -700)); L.c.setView('seat'); L.S.look(0, -6); L.S.setOther('nordo', { ...dw, spin: true, light: true }); },
    html: '', ask: 'Nobody has called on 122.8 for two minutes. Is the pattern empty?',
    choices: [['Not necessarily: radios are not required here, so keep looking', 'At a non-towered airport, pilots do not have to have a radio. Seeing and avoiding comes first.'], ['Yes: every airplane must announce itself', 'Radio calls are recommended, not required, at a non-towered airport.'], ['Yes, if the AWOS is working', 'The AWOS reports the weather, not the traffic.'], ['Yes, in daylight', 'Daylight does not make airplanes call.']], ans: 0,
    ev: 'An airplane on the downwind leg, labelled in the view: it never called. AC 90-66C 9.12.2: these procedures generally do not require two-way radios; 9.10: the pilot’s primary responsibility is to see and avoid other aircraft.',
    show(L, E) { const o = L.S.others.nordo.p; L.lookAt(o); E.marks([{ x: o.x, y: o.y, z: o.z + 35, text: 'On the downwind leg: it never called' }]); } },

  { id: 'AR-NT-08', cat: 'NT', kind: 'board', title: 'Where is the Skyhawk?', skill: 'traffic', obj: 'PA.III.B.S4', ap: 'KXYW', tower: null,
    src: 'AC 90-66C 9.11.2 (calls on downwind, base and final); AIM 4-1-9; Cedar Flats entry (RWY 33 right traffic)', where: 'On the 45-degree entry to the right downwind for runway 33, about 1½ miles from the downwind leg', radio: 'CTAF, 122.8', before: 'Runway 33 is in use, with right traffic.',
    // further out on the 45 than its usual point, so that the Skyhawk on base is not hidden behind the windshield post
    set(L) { L.radio.preset(RAD.ctaf); L.pose(ahead(P33.places.entryFar, -1500)); L.c.tab('diagram'); }, hear: ['xSkyBase33'],
    html: '<p>Put the Skyhawk on the map (Diagram tab, below) where its call says it is.</p>',
    tokens: [{ id: 'sky', label: 'Skyhawk 486LM', cls: 't1' }],
    slots: () => { const pl = P33.places; return [slot('dw', pl.downwind, `North-east of the runway, alongside it, flying ${compass(pl.downwind.hdg)}`), slot('base', pl.base, `South-east of the runway, flying ${compass(pl.base.hdg)} across toward the runway’s line`), slot('wbase', P33.wrong.base, `South-west of the runway, flying ${compass(P33.wrong.base.hdg)} across toward the runway’s line`), slot('final', pl.final, `South-east of the field, lined up with runway 33, flying ${compass(pl.final.hdg)}`)]; },
    want: { sky: 'base' },
    why: (tok, s) => (s === 'wbase' ? 'That is a base leg on the wrong side. Right traffic for runway 33 keeps the whole pattern north-east of the runway.' : s === 'dw' ? 'That is the downwind leg. “Turning right base” means turning off the downwind, across toward the runway’s line.' : 'Not yet: base comes before final.'),
    right: 'The Skyhawk is turning onto right base for runway 33: south-east of the runway, flying across toward the runway’s line before it turns final.',
    ev: 'The Skyhawk’s words, highlighted, and the Skyhawk itself, labelled in the view from your seat (zoomed in).', evLine: 'xSkyBase33', evKeys: ['pos'],
    show(L, E) { L.S.setOther('sky', { ...P33.places.base, spin: true, light: true }); L.c.setView('seat'); L.lookAt(P33.places.base); L.c.setZoom(true, 22); E.marks([{ x: P33.places.base.x, y: P33.places.base.y, z: P33.places.base.z + 35, text: 'Skyhawk 486LM, right base' }]); } },

  // ======================= UNC: unclear instructions, comm failure, light signals (4) =======================
  { id: 'AR-UNC-01', cat: 'UNC', title: 'A clipped call', skill: 'unclear', obj: 'PA.III.A.S3', ap: 'KXYZ', tower: 'open',
    src: '14 CFR 91.123(a) (ask at once when uncertain of a clearance); AIM 4-2-4 (“verify clearance for …”)', where: 'On Alpha, holding short of runway 9-27', radio: 'Ground, 121.7', before: 'Cessna N127AV is also holding short of runway 9-27, on Charlie.',
    set(L) { seat(L, { x: -120, y: 958, hdg: 0 }, null); L.S.look(-30, -2); L.S.setOther('n127', { x: -470, y: 958, hdg: 0 }); L.dg.setOther({ x: -470, y: 958, hdg: 0 }); L.radio.preset(RAD.gnd); }, hear: ['gClip'],
    html: '<p>Static cut off the start and the end of the call.</p>', ask: 'What is the best thing to do?',
    choices: [['Cross at Alpha: the call ended with “Alpha Victor”', 'Both airplanes are “Alpha Victor”. You heard neither the full call sign nor the place.'], ['Cross, and read it back as you go', 'Moving on a call you are not sure of is how runway incursions happen.'], ['Keep holding and say nothing', 'Holding is safe, but you still do not know whether the call was yours. The rule is to ask straight away.'], ['Keep holding, and ask Ground to verify the clearance for your call sign', 'You stay put and ask at once: “Aviationary Ground, Cessna One Seven Two Alpha Victor, verify clearance for Cessna One Seven Two Alpha Victor.”']], ans: 3,
    ev: 'What you actually heard: “Alpha Victor, cross runway two seven at…”: no full call sign and no place. 14 CFR 91.123(a): a pilot who is uncertain of an ATC clearance shall immediately request clarification.', evLine: 'gClip', evKeys: ['cross'] },

  { id: 'AR-UNC-02', cat: 'UNC', title: 'A light from the tower', skill: 'signals', obj: 'PA.III.A.K3', ap: 'KXYZ', tower: 'open', origin: 'FAA sample question PAR Q3 (8/10/2021), word for word',
    src: '14 CFR 91.125 (ATC light signals)', where: 'Taxiing south on Charlie', radio: 'Your radio has failed', before: '',
    set(L) { L.c.banner('ON THE GROUND', 'gnd'); L.S.gun({ colour: 'white', flash: true }); seat(L, { x: -470, y: 1150, hdg: 180 }, TWR, 30); L.c.setMarks([{ x: TWR.x, y: TWR.y, z: 36, text: 'Tower' }]); },
    html: '<p class="small">An FAA sample knowledge-test question, word for word. The view shows the signal from your seat.</p>', ask: 'A flashing white light signal from the control tower to a taxiing aircraft is an indication to',
    choices: [['taxi at a faster speed.', 'No light signal means that.'], ['taxi only on taxiways and not cross runways.', 'No light signal means that.'], ['return to the starting point on the airport.', '14 CFR 91.125: flashing white, to an aircraft on the surface, means return to starting point on airport.']], ans: 2,
    ev: '14 CFR 91.125: a flashing white light, to an aircraft on the surface, means “return to starting point on airport”. Flashing white has no meaning for an aircraft in flight.' },

  { id: 'AR-UNC-03', cat: 'UNC', title: 'Red, in flight', skill: 'signals', obj: 'PA.III.A.K3', ap: 'KXYZ', tower: 'open',
    src: '14 CFR 91.125; AIM 4-3-13 (table of light signals)', where: 'In flight, about 2 miles north of Aviationary Field, joining the pattern', radio: 'Your radio has failed', before: '',
    set(L) { L.c.banner('IN FLIGHT', 'air'); L.S.gun({ colour: 'red', flash: false }); seat(L, { x: 0, y: 3500, z: 260, hdg: 180 }, TWR, 30, 1); L.c.setMarks([{ x: TWR.x, y: TWR.y, z: 36, text: 'Tower' }]); },
    html: '<p>The tower is aiming a light at you.</p>', ask: 'The light is steady red. What does it mean?',
    choices: [['Cleared to land', 'In flight, that is a steady green.'], ['Airport unsafe: do not land', 'That is a flashing red.'], ['Return for landing', 'In flight, that is a flashing green.'], ['Give way to other aircraft and continue circling', 'Steady red, in flight: give way and keep circling. You are not cleared to land.']], ans: 3,
    ev: '14 CFR 91.125: a steady red light, to an aircraft in flight, means “give way to other aircraft and continue circling”.' },

  { id: 'AR-UNC-04', cat: 'UNC', title: 'Receiver failure', skill: 'unclear', obj: 'PA.III.A.K5', ap: 'KXYZ', tower: 'open',
    src: 'AIM 4-2-13 (radio failure at an airport with an operating tower), 6-4-2 (transponder 7600)', where: '15 miles north of Aviationary Field, flying VFR', radio: 'You hear nothing on any frequency: your receiver has failed', before: '',
    set(L) { seat(L, { x: 0, y: 29000, z: 930, hdg: 180 }, null); },
    html: '', ask: 'What should you do?',
    choices: [['Enter the Class D at once and fly straight in to land', 'Without communication you may not just fly in. First learn the traffic flow, from outside.'], ['Squawk 7700 and land on the first runway you see', '7600 is the code for a radio failure; and you join the pattern, watching for light signals.'], ['Squawk 7600, stay outside the Class D until you know the traffic flow, then join the pattern and watch the tower for light signals', 'That is what the AIM describes for a receiver failure.'], ['Keep calling the tower until it answers, then enter', 'With the receiver out, you cannot hear any answer.']], ans: 2,
    ev: 'AIM 4-2-13: with the receiver inoperative, remain outside or above the Class D surface area until the direction and flow of traffic has been determined, then join the pattern and watch the tower for light signals. AIM 6-4-2: squawk 7600.' },

  // ======================= INT: integrated scenarios (3) =======================
  { id: 'AR-INT-01', cat: 'INT', kind: 'trace', title: 'From the T-hangars', skill: 'restrict', obj: 'PA.II.D.S2', ap: 'KXYZ', tower: 'open',
    src: 'AIM 4-3-18; FAA Order JO 7110.65 3-7-2 (a crossing clearance for each runway the route crosses)', where: 'At the T-hangars, at the north end of Charlie, facing south', radio: 'Ground, 121.7', before: 'You asked Ground for taxi to runway 18.',
    set(L) { L.pose({ x: -470, y: 1200, hdg: 180 }); L.radio.preset(RAD.gnd); L.c.tab('diagram'); }, hear: ['gInt'],
    html: '<p>Your route crosses runway 9-27 twice. Trace it on the diagram (Diagram tab, below).</p>',
    spec: { good: [['C:1038-end', 'C:962-1038', 'C:bend-962', 'C:A-bend', 'A:640-962']], stop: 'hold:A:9/27:S', starts: { 'C:1038-end': 'b' }, startWhy: 'Start at your airplane: the first piece is Charlie, leaving the T-hangars.',
      right: 'South on Charlie and across runway 27 (cleared at Charlie), round the bend and east to Alpha, then north on Alpha to the bar before runway 27 again: there you hold short.',
      why: (rt, st) => (st === 'hold:C:9/27:N' ? 'Ground cleared you to cross runway 27 at Charlie, so that bar is not your stop.' : rt.some((id) => /^A:(962|1038|1180)/.test(id)) ? 'At Alpha you must hold short of runway 27: your route ends at the bar before it.' : !rt.length ? 'Start with the piece of Charlie that leaves the T-hangars.' : rt[rt.length - 1] !== 'A:640-962' ? 'Your route does not reach the place to stop yet. Charlie south across the runway, round the bend to Alpha, then Alpha north.' : 'Your route is right, but press the bar where you must stop: before runway 27, on Alpha.') },
    ev: 'Ground’s words, with the crossing and the hold-short instruction highlighted, and your route drawn on the diagram.', evLine: 'gInt', evKeys: ['cross', 'hold'] },

  { id: 'AR-INT-02', cat: 'INT', title: 'Coming back at night', skill: 'lights', obj: 'PA.III.A.K1', ap: 'KXYZ', tod: 'night', tower: 'closed',
    src: 'Aviationary Field entry (pilot-controlled lighting, CTAF); AIM 2-1-8 (pilot control of airport lighting), 4-1-9', where: 'On the left downwind for runway 18, 11 PM', radio: 'COM1 on 118.3', before: 'The tower closed at 10 PM. The runway lights are off.',
    set(L) { L.c.lockTod(true); L.S.setLevels(0, 0); L.radio.preset(RAD.twr); L.pose({ ...P18.places.downwind }); L.c.setView('seat'); L.S.look(-70, -10); L.c.tab('info'); },
    html: '<p>The Airport tab (open below) has the Aviationary Field entry.</p>', ask: 'What do you do on the radio?',
    choices: [['Call Aviationary Tower on 118.3 for a landing clearance', 'The tower is closed. Nobody gives clearances.'], ['Ask UNICOM on 122.95 to turn on the lights', 'The lights are keyed on 118.3, by your own microphone.'], ['On 118.3: key the microphone 7 times within 5 seconds to light the runway, and announce your position and intentions', 'With the tower closed, 118.3 is the CTAF and the frequency that switches on the lights.'], ['Key the microphone 3 times on 118.3, then land without calls', 'Three clicks give the lowest brightness, and you still announce yourself.']], ans: 2,
    ev: 'The entry lines, marked in the Airport tab. AIM 2-1-8: key the mike 7 times within 5 seconds for the highest intensity; the suggested use is to always key it 7 times first.',
    show(L, E) { E.info('key 118.3', 'CTAF when the tower is closed'); } },

  { id: 'AR-INT-03', cat: 'INT', title: 'Planning the arrival', skill: 'pattern', obj: 'PA.III.B.S2', ap: 'KXYW', tower: null,
    src: 'Cedar Flats entry; AC 90-66C 10.4.1, 11.3, Appendix A', where: '10 miles east of Cedar Flats at 3,500 ft', radio: 'COM2 on the Cedar Flats AWOS, 119.025', before: 'You are flying in to land.',
    set(L) { seat(L, { x: 18520, y: 0, z: 616, hdg: 270 }, null); L.radio.preset({ ...RAD.ctaf, rx: { com1: false, com2: true } }); }, hear: ['awos15'],
    html: '<p>The Airport tab has the Cedar Flats entry.</p>', ask: 'Which plan fits this airport and this weather?',
    choices: [['Runway 33, right traffic: announce at 10 miles, then join on the 45 to the right downwind, north-east of the runway, at 2,480 ft', 'The wind is from 160°. Runway 33 would give you a tailwind.'], ['Runway 15, left traffic: announce at 10 miles, then join on the 45 to the left downwind, north-east of the runway, at 2,480 ft', 'Wind 160° picks runway 15, the entry gives left traffic for it, and the pattern is at 2,480 ft.'], ['Runway 15, right traffic: join the downwind south-west of the runway', 'The entry says “RWY 15 left traffic”, and that downwind is on the north-east side.'], ['Runway 15: fly straight in to final without calls, to keep out of the pattern', 'Nobody would know you are there, and the recommended way in is the 45-degree entry.']], ans: 1,
    ev: 'The wind in the AWOS, highlighted, and the entry line “RWY 15 left traffic; RWY 33 right traffic. Traffic pattern altitude 2,480 ft MSL.”', evLine: 'awos15', evKeys: ['wind'],
    show(L, E) { E.info('RWY 15 left traffic'); } },
];

// the checker and the browser test read these; the page reads nothing else from here
export const COUNTS = Object.fromEntries(Object.keys(CATS).map((k) => [k, BANK.filter((q) => q.cat === k).length]));
