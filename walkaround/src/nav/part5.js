// Section 9, Part 5: VOR, GPS and getting help. The XYZ VOR on the Aviationary field (fictional, 112.7): the chart
// symbol, the identifier, the instrument (needle, dots, TO/FROM), radial against heading, reverse sensing, "which
// airplane is where", intercepting and tracking a radial; then what GPS gives and what can make it wrong, and flight
// following. The activities are vorui.js and gpsmap.js; the numbers vormath.js. check-nav.mjs re-works them.
// Sources (read Dec 14 2026): PHAK 16-22 to 16-27 (VOR, identification, the instrument, tracking, tips, intercept),
// 16-32 and 16-33 (GPS for VFR), IFH FAA-H-8083-15B 9-11 (2° a dot, 12° full scale), AIM 1-1-3 and 1-1-7 (identifier,
// 1020 Hz), AIM 1-1-17 (VFR GPS), AIM 4-1-15 (radar traffic information), Chart Users' Guide p.25 and 26 (the VOR and
// its box), FAA testing supplement Figure 28.
import { S, T, M, NM, FT } from './part1.js';
import { VOR, onRadial, radialAt, cdi, morseOf, TONE_HZ } from './vormath.js';
import { TRACK } from './vorui.js';
import { REGION } from '../airspace/geo.js';
import { distNm } from './navgeo.js';

const AIM = (ch, sec, para) => ({ label: `AIM ${para}`, url: `https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap${ch}_section_${sec}.html` });
const IFH = { label: 'IFH (FAA-H-8083-15B) 9-11', url: 'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/FAA-H-8083-15B.pdf#page=254' };
const SEC7 = { label: 'Section 7: radio calls and squawk codes', url: '../airports/' };
export const S5 = { ...S, aim113: () => AIM(1, 1, '1-1-3'), aim117: () => AIM(1, 1, '1-1-7'), aim1117: () => AIM(1, 1, '1-1-17'), aim4115: () => AIM(4, 1, '4-1-15'), ifh: () => IFH, sec7: () => SEC7 };
const d3 = (d) => String(Math.round(((d % 360) + 360) % 360) || 360).padStart(3, '0');
const KXYW = REGION.airports.find((a) => a.id === 'KXYW');
export const NUM5 = { r287: radialAt(KXYW.x, KXYW.y), toKXYW: distNm([VOR.x, VOR.y], [KXYW.x, KXYW.y]), tower: (() => { const o = REGION.land.obstacles.find((q) => q.id === 'twr-ridge'); return { r: radialAt(o.x, o.y), nm: distNm([VOR.x, VOR.y], [o.x, o.y]) }; })() };
const VORV = [VOR.x - 9, VOR.y - 9, VOR.x + 9, VOR.y + 9];
const POSE5 = { vor: { target: [VOR.x, VOR.y, 1500], az: 200, el: 34, dist: 7 }, wide: { target: [-12, 1, 2500], az: 175, el: 52, dist: 50 } };
const MO = morseOf('XYZ').replace(/-/g, '−').replace(/\./g, '·');

export const PART5 = {
  id: '5', title: 'VOR, GPS and getting help', minutes: 35,
  goal: 'Tune and identify the VOR, read the needle and the TO/FROM flag, tell a radial from a heading, intercept and track a radial in the wind; know what GPS gives you and what can make it wrong, and how ATC can help.',
  skills: ['Identify a VOR by its Morse code', 'Needle, dots and TO/FROM', 'Radial, not heading', 'Reverse sensing', 'Which airplane is where', 'Intercept and track', 'GPS limits: RAIM and the database', 'Flight following'],
  acs: ['PA.VI.B.K1', 'PA.VI.B.K2', 'PA.VI.B.K3', 'PA.VI.B.S1', 'PA.VI.B.S3', 'PA.VI.B.S4', 'PA.VI.B.R1'],
  endSay: 'You can identify a VOR by its code, read where you are from the needle and the flag (whatever your heading), intercept and track a radial in the wind, and you know when not to trust a GPS and how to get help from ATC.',
  steps: [
    { kind: 'act', act: 'spin', tick: 'spin', name: 'Predict first', chip: 'Predict first', ask: 'Turn the airplane in place: does the needle move?',
      src: [S.phak(24), S.phak(26)],
      scene: { chart: { view: VORV }, world: { pose: POSE5.vor } } },

    { kind: 'look', name: 'The VOR', title: 'A radio station that gives you a line',
      say: `A [[vor|VOR]] sends out a signal that tells your receiver the magnetic bearing from the station: the radial you are on (PHAK 16-22). It works by line of sight: too far or too low, and you lose it. On the chart it is the blue compass rose, oriented to magnetic north, with an open circle when it sits on an airport, and a box with its name, frequency, identifier and Morse code (Chart Users’ Guide p.25). Here: <b>VOR AVIATIONARY 112.7 XYZ</b>, ${MO}, on the Aviationary field.`,
      more: `VOR frequencies are 108.0 to 117.95 MHz (AIM 1-1-3). The radials are good to about ±1° (PHAK 16-23). The 287 radial runs over Cedar Flats, ${NM(NUM5.toKXYW, 1)} out: a second way to follow the practice leg.`,
      quiz: [
        { id: 'v1', q: 'A radial is…', choices: [['A magnetic bearing FROM the station', 'Right: radial 287 is the line going out from the station on 287°M.'], ['The direction to fly TO the station', 'To fly to the station you fly the reciprocal of your radial.'], ['A true bearing', 'VOR radials are magnetic: the rose on the chart is drawn to magnetic north.']], answer: 0 },
        { id: 'v2', q: 'The frequency in the box is underlined. That means…', choices: [['No voice on this frequency', 'Right (Chart Users’ Guide p.25): you can’t talk to anyone on it.'], ['The station is out of service', 'An underline is about voice, not service. Service is in the NOTAMs.']], answer: 0 },
      ],
      src: [S.phak(22), S.phak(23), S.cug(25), S5.aim113()],
      scene: { chart: { view: VORV, feature: 'nav:XYZ' }, world: { pose: POSE5.vor, feature: 'nav:XYZ', fly: false } } },

    { kind: 'act', act: 'morse', tick: 'morse', name: 'Identify it', chip: 'Listen', ask: 'Identify the station by its Morse code',
      src: [S5.aim113(), S5.aim117(), S.phak(23), S.cug(25)], acs: 'PA.VI.B.S1',
      scene: { chart: { view: VORV }, world: { pose: POSE5.vor } } },

    { kind: 'look', name: 'The instrument', title: 'Needle, dots and the TO/FROM flag',
      say: 'Turn the course selector (the OBS knob) to a course. The <b>needle</b> shows where that course line is, as if you were flying it: needle right, the line is to your right. The center circle’s edge is 2° off course, each dot 2° more, and the needle at its stop is 12° or more (IFH 9-11). The <b>flag</b> says whether that course, flown, takes you TO the station or FROM it; OFF means no usable signal (PHAK 16-23, 16-24).',
      more: 'The instrument does not know your heading. Center the needle with FROM and the course on the knob is your radial; with TO, it is the reciprocal of your radial (PHAK 16-24). And fly the course you set: fly toward the station with FROM showing, or away with TO, and the needle works backwards. That is <b>reverse sensing</b> (PHAK 16-26).',
      quiz: [
        { id: 'i1', q: 'Course 090 set, FROM, needle centered. Where are you?', choices: [['On the 090 radial: east of the station', 'Right: FROM and centered, the course set is your radial.'], ['On the 270 radial: west of the station', 'That would be TO with 090 set. FROM: you are on the 090 radial.'], ['It depends on the heading', 'The instrument does not know the heading.']], answer: 0 },
        { id: 'i2', q: 'The needle is on the second dot past the center circle, to the left. About how far off the course are you, as an angle?', choices: [['About 6°', 'Right: the circle’s edge is 2°, the first dot 4°, the second 6° (IFH 9-11).'], ['About 4°', 'That is the first dot. The circle’s edge is 2°, each dot 2° more: the second dot is 6°.'], ['About 12°', 'That is full scale, the needle at its stop.']], answer: 0 },
      ],
      src: [S.phak(23), S.phak(24), S.phak(26), S5.ifh()],
      scene: { chart: { view: VORV }, world: { pose: POSE5.vor } } },

    { kind: 'act', act: 'needle', tick: 'needle', name: 'Fly the Needle', chip: 'Try it', ask: 'Fly the Needle: drag the airplane, turn the knob',
      src: [S.phak(24), S.phak(26), S5.ifh()], acs: 'PA.VI.B.S2',
      scene: { chart: { view: VORV }, world: { pose: POSE5.wide } } },

    { kind: 'worked', name: 'Worked example', ask: 'Which radial am I on, and how do I get onto another?',
      facts: [['Where', `Over the radio tower, ${NM(NUM5.tower.nm, 1)} from the station`], ['Want', 'To fly out the 287 radial to Cedar Flats']],
      steps: [
        { say: `Turn the knob until the needle centers. If the flag says FROM, the course on the knob is your radial. Here it centers with FROM at ${d3(Math.round(NUM5.tower.r))}: you are on the ${d3(Math.round(NUM5.tower.r))} radial.`, act: { mark: { x: REGION.land.obstacles.find((q) => q.id === 'twr-ridge').x, y: REGION.land.obstacles.find((q) => q.id === 'twr-ridge').y, text: `On the ${d3(Math.round(NUM5.tower.r))} radial (FROM)`, tone: 'good' } } },
        { say: `If it centers with TO instead, the course on the knob takes you to the station: your radial is its reciprocal. With ${d3(Math.round(NUM5.tower.r) + 180)} set and TO, you are still on the ${d3(Math.round(NUM5.tower.r))} radial.` },
        { say: `Now set 287. FROM, the needle swings ${Math.abs(cdi(287, ...onRadial(Math.round(NUM5.tower.r), NUM5.tower.nm)).dev) >= 12 ? 'full' : 'well'} right: the 287 radial is to your right (north). Turn toward it by more than the angle you are off, never more than 90° (PHAK 16-27). A 30° intercept: fly 317.` },
        { say: 'As the needle starts to move to the center, turn onto 287, then add a wind correction: the wind is from the right, so steer a little right of 287. If the needle drifts off, turn toward it, then hold a bigger correction (PHAK 16-26: “Just turning toward the needle will cause overshooting”).' },
      ],
      answer: 'Center the needle with FROM to read your radial. To join another: set it, turn toward the needle by more than the degrees off (up to 90°), then turn on with a wind correction. Your turn: four airplanes and one instrument.',
      src: [S.phak(24), S.phak(26), S.phak(27)],
      scene: { chart: { view: [VOR.x - 12, VOR.y - 8, VOR.x + 4, VOR.y + 8] }, world: { pose: POSE5.wide } } },

    { kind: 'act', act: 'which', mode: 'guided', name: 'Which airplane? (with clues)', chip: 'Try it, with clues', ask: 'Which airplane is where?',
      src: [S.phak(24), S.akts(28, 61)], acs: 'PA.VI.B.S2',
      scene: { chart: { view: VORV }, world: { pose: POSE5.wide } } },

    { kind: 'act', act: 'which', mode: 'own', need: 3, name: 'On your own', chip: 'On your own', ask: 'Which airplane is where?',
      src: [S.phak(24)], acs: 'PA.VI.B.S2',
      scene: { chart: { view: VORV }, world: { pose: POSE5.wide } } },

    { kind: 'act', act: 'track', tick: 'track', name: 'Intercept and track', chip: 'Fly it', ask: 'Intercept the 287 radial and track it in the wind',
      src: [S.phak(25), S.phak(26), S.phak(27)], acs: 'PA.VI.B.S3',
      scene: { chart: { view: [TRACK.start[0] - 22, TRACK.start[1] - 8, VOR.x + 3, TRACK.start[1] + 10] }, world: { pose: POSE5.wide } } },

    { kind: 'act', act: 'gps', tick: 'gps', name: 'GPS', chip: 'Look', ask: 'GPS: what it gives you, and what can make it wrong',
      src: [S.phak(32), S.phak(33), S5.aim1117()], acs: 'PA.VI.B.K2',
      scene: { chart: { view: [-31, -9, 3, 9] }, world: { pose: POSE5.wide } } },

    { kind: 'look', name: 'Radar services', title: 'Flight following: a second pair of eyes',
      say: 'On a VFR cross-country you can ask the radar controller for traffic advisories, often called flight following. You get told about radar targets near your route; it “is not intended to relieve the pilot of the responsibility for continual vigilance to see and avoid other aircraft” (AIM 4-1-15). Monitor the frequency the whole time; when you no longer want it, tell the controller before you change frequencies, then squawk 1200.',
      more: 'If you get lost, the same controllers can find you on radar and give you vectors (Part 6). The radio calls and squawk codes are in Section 7.',
      quiz: [
        { id: 'r1', q: 'With flight following, who has to see and avoid other traffic?', choices: [['You, still', 'Right: the service helps you look; it does not do it for you (AIM 4-1-15).'], ['The controller', 'The AIM is plain: it does not relieve you of see and avoid.']], answer: 0 },
        { id: 'r2', q: 'You want to leave the frequency to call the CTAF at Cedar Flats. What first?', choices: [['Tell the controller, then squawk 1200 when told to go', 'Right: advise the controller before changing frequencies (AIM 4-1-15).'], ['Just change: they will see you go', 'They will think you lost your radio. Tell them first.']], answer: 0 },
      ],
      src: [S5.aim4115(), S5.sec7(), S.acs('PA.VI.B.K3')],
      scene: { chart: { view: [-31, -9, 3, 9] }, world: { pose: POSE5.wide } } },

    { kind: 'real', name: 'Real chart',
      ask: 'Open Figure 28 of the FAA testing supplement and look at instrument 5: the course set is 210, the flag says TO and the needle is centered. Which radial is the airplane on?',
      figure: { label: 'FAA-CT-8080-2H, Figure 28, VOR (page 2-27)', note: 'The FAA’s file is large (about 170 MB). It opens at the page.', ...S.akts(28, 61) },
      choices: [
        ['The 030 radial', 'Right. TO with 210 set means 210 would take you to the station: you are on the other side, on the 030 radial.'],
        ['The 210 radial', 'That would be FROM with 210 set. With TO, your radial is the reciprocal: 030.'],
        ['You can’t tell without the heading', 'The VOR does not need the heading: position only.'],
      ],
      answer: 0, acs: 'PA.VI.B.S2',
      evidence: { tag: 'The same here', html: 'Over Cedar Flats, the 287 radial: with 287 set the flag says FROM; with 107 set it says TO, needle centered either way.' },
      src: [S.akts(28, 61), S.phak(24)],
      scene: { chart: { view: VORV }, world: { pose: POSE5.vor } } },

    { kind: 'checkride', name: 'Checkride corner',
      ask: 'The examiner: “Show me which radial we’re on. How do you know you can trust it?”',
      model: [
        `I tune 112.7 and listen: ${MO}, XYZ, matching the chart. No identifier, or T-E-S-T, and I don’t use it (AIM 1-1-3).`,
        'I check there’s no OFF flag.',
        'I turn the course selector until the needle centers with FROM: that course is our radial. The heading doesn’t matter.',
        'I cross-check it with the chart and what I see outside, and with the GPS if we have one, knowing the GPS may have no integrity alarm and an old database.',
        'To fly a radial I set it and fly that course with FROM, so the needle doesn’t reverse.',
      ],
      acs: 'PA.VI.B.S1 Use an airborne electronic navigation system; PA.VI.B.S2 Determine the aircraft’s position',
      src: [S.phak(23), S.phak(24), S5.aim113(), S.acs('PA.VI.B')],
      scene: { chart: { view: VORV }, world: { pose: POSE5.vor } } },
    { kind: 'end', name: 'Done' },
  ],
};
export { FT, T, M, TONE_HZ };
