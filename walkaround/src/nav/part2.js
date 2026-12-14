// Section 9, Part 2: From course to compass. The true course from Part 1 becomes the heading the pilot steers:
// wind correction (the wind triangle), variation (the isogonic line, east is least, west is best), deviation (N172AV's
// card, FICTIONAL), and what the compass does wrong in turns and speed changes. Every number is computed by navmath.js;
// every fact links the FAA page it was read on (Dec 14 2026). check-nav.mjs re-checks both.
import { LEGS, meridianLean, feature, D2R } from './navgeo.js';
import { TRIP, GUIDED2, headingProblem, ladder, windTri, drift, devAt, varAdd, varText, sdiff, norm360, d3, DEVCARD } from './navmath.js';
import { S, T, M, NM, POSE, ROUTE, ROUTE_VIEW, PART1 } from './part1.js';

// ---------------------------------------------------------------- sources
const PHAK8 = 'https://www.faa.gov/sites/faa.gov/files/10_phak_ch8.pdf';
const AIM = (ch, sec, para) => ({ label: `AIM ${para}`, url: `https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap${ch}_section_${sec}.html` });
export const S2 = {
  ...S,
  phak8: (p) => ({ label: `PHAK 8-${p}`, url: `${PHAK8}#page=${p}` }),
  aim715: () => AIM(7, 1, '7-1-5'), aim7110: () => AIM(7, 1, '7-1-10'), aim436: () => AIM(4, 3, '4-3-6'),
  akts: S.akts,
};

// ---------------------------------------------------------------- unit chips for this part
export const C = (d) => `${d3(d)}°<span class="unit u-c" title="compass">C</span>`;
export const KT = (v, k = 'KTAS') => `${Math.round(v)}<span class="unit u-kt" title="${({ KTAS: 'knots true airspeed', KIAS: 'knots indicated airspeed', KCAS: 'knots calibrated airspeed', GS: 'knots groundspeed' })[k] || 'knots'}">${k === 'GS' ? 'kt GS' : k}</span>`;
export const WIND = (w, ref = 'T') => `${d3(w.dir)}°<span class="unit u-${ref.toLowerCase()}">${ref}</span> at ${w.spd} kt`;
const side = (v) => (v > 0 ? 'R' : v < 0 ? 'L' : '');
const wcaTxt = (v) => (Math.round(v) ? `${Math.abs(Math.round(v))}° ${v > 0 ? 'right' : 'left'}` : 'none');

// ---------------------------------------------------------------- the trip's numbers
const L = TRIP.L, LAD = TRIP.lad, W = TRIP.wind;
const ND = drift(L.tc, TRIP.tas, W);                    // nose on the course, no correction
const PASS = feature('pass');
const passT = ((PASS.x - L.a[0]) * (L.b[0] - L.a[0]) + (PASS.y - L.a[1]) * (L.b[1] - L.a[1])) / (L.nm * L.nm), passNm = passT * L.nm;
const driftLen = passNm + 0.6;
const gridOf = (deg, at) => norm360(deg + meridianLean(at[0], at[1]));
const endAt = (() => { const a = gridOf(ND.track, L.a) * D2R; return [L.a[0] + Math.sin(a) * driftLen, L.a[1] + Math.cos(a) * driftLen]; })();
const southOfPass = Math.hypot(endAt[0] - PASS.x, endAt[1] - PASS.y);
const flyBase = { start: L.a, tc: L.tc, tas: TRIP.tas, wind: W, alt: TRIP.alt };
export const NUM2 = { ND, passNm, endAt, southOfPass, driftLen };

// 3D poses for this part (target [x NM, y NM, ft], az, el, dist)
const POSE2 = {
  drift: { target: [-7.5, -1.2, 5200], az: 180, el: 60, dist: 52 },
  crab: { target: [-11.5, 1.4, 6300], az: 205, el: 42, dist: 14 },
  whole: { target: [-13.5, 0.4, 5200], az: 180, el: 58, dist: 54 },
};
// the camera on the airplane, from above and behind, a little to one side, so the crab shows
const CHASE = { el: 58, dist: 9, off: 32, ahead: 1.2 };
const ROUTE_SCENE = { chart: { view: ROUTE_VIEW, route: ROUTE }, world: { pose: POSE2.whole } };
const ISO_SCENE = PART1.steps.find((s) => s.name === 'Isogonic line').scene;

// the ladder of the trip as it fills in: known rungs, the one being learned
const TRIP_V = { tc: LAD.tc, wca: LAD.wca, th: LAD.th, var: LAD.var, mh: LAD.mh, dev: LAD.dev, ch: LAD.ch };
const lad = (known, focus) => ({ title: 'Practice leg, KXYZ to KXYW', v: TRIP_V, known, focus, varText: '10°W' });
const UP = { tc: ['tc'], wca: ['tc', 'wca'], th: ['tc', 'wca', 'th'], var: ['tc', 'wca', 'th', 'var'], mh: ['tc', 'wca', 'th', 'var', 'mh'], dev: ['tc', 'wca', 'th', 'var', 'mh', 'dev'], all: ['tc', 'wca', 'th', 'var', 'mh', 'dev', 'ch'] };

// ---------------------------------------------------------------- checking a heading ladder answer, naming the mistake
// inp: { wca (signed, + right), th, mh, ch } (null = blank). Each rung is judged against the right answer, and when it
// is wrong, against the student's own rung above it, so the note names the first real slip ("follows from your …").
export function ladderCheck(p, inp) {
  const R = p.lad, va = varAdd(p.variation), near = (a, b, t = 1) => a != null && Math.abs(sdiff(a, b)) <= t + 1e-9;
  const ok = {}, notes = [], say = (kind, text, field) => notes.push({ kind, say: text, field });
  // the wind correction angle
  ok.wca = inp.wca != null && Math.abs(inp.wca - R.wca) <= 1;
  if (inp.wca == null) say('blank', 'Write the wind correction angle and pick its side, L or R.', 'wca');
  else if (!ok.wca) {
    const wm = windTri(p.tc, p.tas, { dir: p.wind.dir + va, spd: p.wind.spd });
    if (Math.abs(inp.wca + R.wca) <= 1 && Math.abs(R.wca) >= 2) say('wca-side', `Right size, wrong side. The wind is from ${d3(p.wind.dir)}°T, ${R.wca > 0 ? 'right' : 'left'} of the ${d3(p.tc)}°T course, so the nose turns ${R.wca > 0 ? 'right: add the angle' : 'left: subtract the angle'}.`, 'wca');
    else if (Math.abs(inp.wca) < 0.5) say('wca-none', 'You left out the wind correction. Unless the wind blows straight along the course, the nose has to point into it.', 'wca');
    else if (wm && Math.abs(inp.wca - Math.round(wm.wca)) <= 0.5 && Math.abs(Math.round(wm.wca) - R.wca) >= 1) say('wind-mag', 'It looks like you changed the wind to magnetic first. A forecast wind aloft is already true, like the course: use it as it is.', 'wca');
    else say('wca-size', `The size is off. The crosswind is ${p.wind.spd} × sin ${Math.round(Math.abs(sdiff(p.wind.dir, p.tc)))}° ≈ ${Math.abs(R.paper.cross).toFixed(0)} kt, and WCA = arcsin(crosswind ÷ ${p.tas}).`, 'wca');
  }
  const wcaS = inp.wca ?? R.wca;
  // true heading
  ok.th = near(inp.th, R.th);
  if (inp.th == null) say('blank', 'Write the true heading.', 'th');
  else if (!ok.th) {
    const exp = norm360(p.tc + wcaS);
    if (near(inp.th, norm360(R.th + 180), 2)) say('reciprocal', `That is the reciprocal: ${d3(inp.th)}°T instead of about ${d3(R.th)}°T, the other way along the line.`, 'th');
    else if (!ok.wca && near(inp.th, exp)) say('follows', 'Your true heading follows from your wind correction: fix that and it comes right.', 'th');
    else if (Math.abs(wcaS) >= 1 && near(inp.th, norm360(p.tc - wcaS), 0.5)) say('wca-way', `You applied the wind correction the wrong way. ${d3(p.tc)} ${wcaS > 0 ? '+' : '−'} ${Math.abs(wcaS)} = ${d3(exp)}.`, 'th');
    else if (near(inp.th, p.tc, 0.5)) say('wca-none', 'That is the true course. The true heading is the course with the wind correction added or taken away.', 'th');
    else say('th', `True heading = true course ± wind correction: ${d3(p.tc)} ${R.wca >= 0 ? '+' : '−'} ${Math.abs(R.wca)}.`, 'th');
  }
  const thS = inp.th ?? R.th;
  // magnetic heading
  ok.mh = near(inp.mh, R.mh);
  if (inp.mh == null) say('blank', 'Write the magnetic heading.', 'mh');
  else if (!ok.mh) {
    const exp = norm360(thS + va);
    if (near(inp.mh, norm360(R.mh + 180), 2)) say('reciprocal', `That is the reciprocal: ${d3(inp.mh)}°M instead of about ${d3(R.mh)}°M.`, 'mh');
    else if (!ok.th && near(inp.mh, exp)) say('follows', 'Your magnetic heading follows from your true heading: fix that and it comes right.', 'mh');
    else if (near(inp.mh, norm360(thS - va), 0.5)) say('var-way', `You applied the variation the wrong way. ${varText(p.variation)} is ${p.variation.dir === 'W' ? 'west: west is best, add it' : 'east: east is least, subtract it'}.`, 'mh');
    else if (near(inp.mh, thS, 0.5)) say('var-none', `You left out the variation, ${varText(p.variation)}. The compass points to magnetic north, so every true direction changes by it.`, 'mh');
    else if (near(inp.mh, norm360(p.tc + va), 0.5)) say('mc', 'That is the magnetic course: the variation applied to the course, not to the heading. Start from the true heading.', 'mh');
    else say('mh', `Magnetic heading = true heading ${va > 0 ? '+' : '−'} ${Math.abs(va)} (${varText(p.variation)}).`, 'mh');
  }
  const mhS = inp.mh ?? R.mh, dv = Math.round(devAt(mhS));
  // compass heading
  ok.ch = near(inp.ch, R.ch);
  if (inp.ch == null) say('blank', 'Write the compass heading, from the deviation card.', 'ch');
  else if (!ok.ch) {
    const exp = norm360(mhS + dv);
    if (!ok.mh && near(inp.ch, exp)) say('follows', 'Your compass heading follows from your magnetic heading: fix that and it comes right.', 'ch');
    else if (Math.abs(dv) >= 1 && near(inp.ch, norm360(mhS - dv), 0.5)) say('dev-way', `You applied the deviation the wrong way. The card says steer ${d3(exp)} for ${d3(mhS)}°M: ${dv > 0 ? 'add' : 'subtract'} ${Math.abs(dv)}.`, 'ch');
    else if (Math.abs(dv) >= 1 && near(inp.ch, mhS, 0.5)) say('dev-none', 'You left out the deviation. Read the card: for a magnetic heading, it gives the compass heading to steer.', 'ch');
    else say('ch', `Compass heading = magnetic heading ± deviation from the card (${dv >= 0 ? '+' : '−'}${Math.abs(dv)} near ${d3(mhS)}°M).`, 'ch');
  }
  return { ok, notes, right: ok.wca && ok.th && ok.mh && ok.ch };
}

// ---------------------------------------------------------------- a heading problem as the card shows it
const FIELDS2 = [
  { k: 'wca', label: 'Wind correction', unit: '°', side: true },
  { k: 'th', label: 'True heading', unit: 'T', deg: true },
  { k: 'mh', label: 'Magnetic heading', unit: 'M', deg: true },
  { k: 'ch', label: 'Compass heading', unit: 'C', deg: true },
];
function asProblem(p, { practice }) {
  const R = p.lad;
  return {
    seed: p.seed, kind: 'ladder',
    facts: [['True course', T(p.tc)], ['True airspeed', KT(p.tas)], ['Wind aloft (forecast)', WIND(p.wind)], ['Variation', `${p.variation.deg}° ${p.variation.dir === 'W' ? 'West' : 'East'}`], ['Deviation', 'N172AV’s card (the “Deviation card” button)']],
    note: practice ? 'A course on another chart: its variation is not this region’s 10°W.' : '',
    fields: FIELDS2, answer: { wca: R.wca, th: R.th, mh: R.mh, ch: R.ch },
    check: (inp) => ladderCheck(p, inp),
    explain: `Wind from ${d3(p.wind.dir)}°T: ${Math.abs(Math.round(sdiff(p.wind.dir, p.tc)))}° ${R.wca >= 0 ? 'right' : 'left'} of the course. Crosswind ≈ ${Math.abs(R.paper.cross).toFixed(0)} kt; WCA = arcsin(${Math.abs(R.paper.cross).toFixed(1)} ÷ ${p.tas}) ≈ ${wcaTxt(R.wca)}.
      True heading ${d3(p.tc)} ${R.wca >= 0 ? '+' : '−'} ${Math.abs(R.wca)} = ${T(R.th)}. ${varText(p.variation)}: ${p.variation.dir === 'W' ? 'add' : 'subtract'} ${p.variation.deg}: ${M(R.mh)}. Card near ${d3(R.mh)}°M: ${R.dev >= 0 ? '+' : '−'}${Math.abs(R.dev)}: steer ${C(R.ch)}.`,
    ladder: (right, inp) => ({ title: practice ? 'This problem' : 'Your try', v: { tc: p.tc, wca: R.wca, th: R.th, var: varAdd(p.variation), mh: R.mh, dev: R.dev, ch: R.ch }, known: right ? UP.all : ['tc', 'var'], plainVar: !right, focus: right ? null : 'wca', varText: varText(p.variation) }),
    // the 3D: the airplane over the region with this wind. Before the answer the nose points along the course and the
    // airplane drifts; once it is right, it crabs and holds the course. Not drawn on the chart: another chart's course.
    wind: (right) => ({ see: true, hold: { start: [-8, -1], tc: p.tc, hdg: right ? R.exact.th : p.tc, hdgShown: right ? R.th : p.tc, tas: p.tas, wind: p.wind, alt: 6500, len: 10, at: 0.45, corrected: right, showCourse: true, quiet: !right, frame: CHASE } }),     // quiet: no numbers on the drift before the answer
  };
}
export const genHeading = (seed) => asProblem(headingProblem(seed), { practice: true });

// ---------------------------------------------------------------- the part
export const PART2 = {
  id: '2', title: 'From course to compass', minutes: 30, ladder: true,
  goal: 'Turn the true course from Part 1 into the compass heading you steer: correct for the wind, the variation and the deviation, and know what the compass does wrong in turns and speed changes.',
  skills: ['The wind triangle', 'True or magnetic wind', 'Variation: east is least, west is best', 'The agonic line', 'Deviation card', 'Compass turning and acceleration errors', 'The heading ladder'],
  acs: ['PA.VI.A.K2', 'PA.VI.A.K5a', 'PA.VI.A.K5b', 'PA.I.D.K3a', 'PA.VI.A.S4'],
  endSay: 'You can turn a true course into a compass heading: the wind correction from the wind triangle, the variation from the isogonic line, the deviation from the card. And you know which way the compass misleads you in turns and speed changes.',
  steps: [
    // ---- predict
    { kind: 'predict', name: 'Predict first', choose: true,
      ask: `You leave Aviationary Field at 6,500 ft with the nose pointed straight at Ridge Pass: heading ${T(Math.round(L.tc))}, exactly the course. The wind blows from the northwest at ${W.spd} kt. Where are you when you reach the ridge?`,
      hint: 'Pick one. Then the airplane flies it in 3D, with the wind drawn.',
      options: [
        { id: 'on', label: 'Right over the pass: the nose points at it.', right: false, why: 'The nose points at the pass, but the air you fly in is moving, and it carries the whole airplane with it.' },
        { id: 'north', label: 'North of the pass.', right: false, why: 'The wind blows from the northwest, so it pushes the airplane toward the southeast: south of the course.' },
        { id: 'south', label: 'South of the pass.', right: true, why: `The air moves toward the southeast and takes the airplane with it. Over the ground it goes about ${T(ND.track)}, ${Math.round(Math.abs(ND.drift))}° left of where the nose points.` },
      ],
      after: `The nose pointed at Ridge Pass all the way, but the airplane went over the ground about ${Math.round(Math.abs(ND.drift))}° to the left and reached the ridge about ${NM(southOfPass, 1)} south of the pass. Where the nose points is the [[heading]]. Where the airplane goes is the [[track]]. The line on the chart is the [[course]]. The wind is what makes them different. This part is how you fix it.`,
      src: [S.phak(9), S.phak(10)],
      tool: { ladder: lad(UP.tc, 'wca'), wind: { see: true, hold: { ...flyBase, hdg: L.tc, len: driftLen, at: 0.03, corrected: false, showCourse: true, hideTrack: true } } },
      scene: { chart: { view: ROUTE_VIEW, route: ROUTE, feature: 'pass' }, world: { pose: POSE2.drift } },
      reveal: { chart: { view: ROUTE_VIEW, route: ROUTE, mark: [{ x: endAt[0], y: endAt[1], text: `You: ${southOfPass.toFixed(1)} NM south of the pass` }] }, world: { pose: POSE2.drift } },
      revealTool: { ladder: lad(UP.tc, 'wca'), wind: { see: true, fly: { ...flyBase, hdg: L.tc, len: driftLen, corrected: false, showCourse: true } } } },

    // ---- looks
    { kind: 'look', name: 'Wind triangle', title: 'The wind triangle',
      say: 'Two motions add up to one. The airplane moves through the air: its [[heading]] at its [[tas|true airspeed]]. The air moves over the ground: the wind. Together they give the [[track]] and the [[groundspeed]] (PHAK 16-13). To keep the track on the [[course]], point the nose into the wind by the [[wca|wind correction angle]].',
      more: 'Drag the wind’s dot, or use the sliders. The 3D Cessna crabs to match. Wind from the right of the course: head right and add the angle. From the left: head left and subtract it (PHAK 16-15).',
      widget: 'triangle',
      src: [S.phak(13), S.phak(14), S.phak(15)],
      tool: { ladder: lad(UP.tc, 'wca'), wind: { see: true, hold: { ...flyBase, hdg: LAD.exact.th, hdgShown: LAD.th, len: L.nm, at: 0.42, corrected: true, showCourse: true, frame: CHASE } } },
      scene: { chart: { view: ROUTE_VIEW, route: ROUTE }, world: { pose: POSE2.crab } } },

    { kind: 'look', name: 'Which north', title: 'Which north is the wind from?',
      say: 'Wind comes in two kinds of degrees, and mixing them up is a classic test trap. A forecast of the winds aloft is given from <b>true</b> north (AIM 7-1-5). Wind read out on the ATIS, or on ASOS and AWOS voice broadcasts, is <b>magnetic</b> (AIM 7-1-10), and so is wind from the tower (AIM 4-3-6). The wind triangle works in true, like the chart.',
      quiz: [
        { id: 'fb', q: `The winds aloft forecast for 6,000 ft says ${d3(W.dir)}° at ${W.spd} knots. From which north?`, choices: [['True north', 'Right. Forecast winds aloft are referenced to true north: use them with the true course.'], ['Magnetic north', 'Not this one: a written winds aloft forecast is from true north. Spoken winds (ATIS, tower) are the magnetic ones.']], answer: 0 },
        { id: 'atis', q: `Before takeoff the ATIS says: “wind ${d3(TRIP.atis.dir)} at ${TRIP.atis.spd}.” From which north?`, choices: [['True north', 'That is the trap. Wind on the ATIS (and on ASOS and AWOS voice broadcasts) is magnetic.'], ['Magnetic north', 'Right. Spoken winds are magnetic, like the runway numbers.']], answer: 1 },
        { id: 'use', q: 'For the wind triangle at 6,500 ft, which wind do you use?', choices: [[`The forecast for altitude: ${WIND(W)}`, 'Right: it is the wind where you will fly, and it is true, like the course you measured.'], [`The ATIS: ${WIND(TRIP.atis, 'M')}`, 'That is the wind on the ground at one airport, and it is magnetic. At cruise you need the forecast wind for your altitude, in true.']], answer: 0 },
      ],
      src: [S2.aim715(), S2.aim7110(), S2.aim436()],
      tool: { ladder: lad(UP.tc, 'wca'), wind: { see: true, hold: { ...flyBase, hdg: LAD.exact.th, hdgShown: LAD.th, len: L.nm, at: 0.42, corrected: true, showCourse: true, frame: CHASE } } },
      scene: { chart: { view: ROUTE_VIEW, route: ROUTE }, world: { pose: POSE2.crab } } },

    { kind: 'look', name: 'Variation', title: 'Variation: true north and magnetic north',
      say: 'The compass points to magnetic north, not true north. The angle between them where you fly is the [[variation]]. On the chart, a dashed magenta [[isogonic|isogonic line]] gives it: 10°W in this region (PHAK 16-7).',
      widget: 'north',
      more: 'The PHAK’s memory aid: “east is least (subtract) and west is best (add)” (PHAK 16-8). Here, add 10 to any true direction to get magnetic.',
      quiz: [
        { id: 'e9', q: `Variation 9°E. True heading ${T(60)}. Magnetic heading?`, choices: [[`${M(51)}`, 'Right: east is least, subtract. It is the PHAK’s own example (16-7).'], [`${M(69)}`, 'That adds an east variation. East is least: subtract it.'], [`${M(60)}`, 'Variation changes every direction: you cannot skip it.']], answer: 0 },
        { id: 'w10', q: `This region, 10°W. True heading ${T(LAD.th)}. Magnetic heading?`, choices: [[`${M(LAD.th + 10)}`, 'Right: west is best, add.'], [`${M(LAD.th - 10)}`, 'That subtracts a west variation. West is best: add it.']], answer: 0 },
      ],
      src: [S.phak(7), S.phak(8), S.gloss('Isogonic lines')],
      tool: { ladder: lad(UP.th, 'var') },
      scene: ISO_SCENE },

    { kind: 'look', name: 'Agonic line', title: 'Where the variation is zero',
      say: 'Where the variation is zero, true north and magnetic north line up: the [[agonic|agonic line]]. In the US it runs roughly west of the Great Lakes, south through Wisconsin, Illinois, western Tennessee and along the border of Mississippi and Alabama (PHAK 16-7). On the west coast the compass needle points east of true north; on the east coast, west of it.',
      widget: 'usa',
      quiz: [
        { id: 'zero', q: `You fly right along the agonic line. True course ${T(180)}. Magnetic course?`, choices: [[`${M(180)}`, 'Right: zero variation, nothing to add or subtract.'], [`${M(190)}`, 'That adds this region’s 10°W. On the agonic line there is no variation.'], [`${M(170)}`, 'Nothing to subtract: on the agonic line true and magnetic are the same.']], answer: 0 },
        { id: 'west', q: 'You fly in California, west of the agonic line, where the compass points east of true north. To get magnetic from true, you…', choices: [['Subtract the variation', 'Right: the variation there is east, and east is least.'], ['Add the variation', 'Add is for a west variation, east of the agonic line. California is west of it: the variation is east, so subtract.']], answer: 0 },
      ],
      src: [S.phak(7)],
      tool: { ladder: lad(UP.th, 'var') },
      scene: ISO_SCENE },

    { kind: 'look', name: 'Deviation', title: 'Deviation: the airplane’s own magnetism',
      say: 'The airplane has magnetism of its own: the engine, the radios, the wiring. So the compass is a little off, by a different amount on each heading. That error is [[deviation]]. A mechanic measures it by “swinging the compass” and writes the result on a card next to the compass: for each magnetic heading, the compass heading to steer (PHAK 8-24, 16-8).',
      more: 'This card is made up for N172AV, this course’s fictional airplane. Between two entries, work it out in proportion (PHAK 16-8). The 172S handbook also warns that with the alternator side of the master switch off, the compass can be off by as much as 25°: see <a href="../systems/">Section 4, Aircraft systems</a> (handbook page 3-11).',
      quiz: [
        { id: 'd297', q: `Using N172AV’s card, you want ${M(LAD.mh)}. Which compass heading do you steer?`, choices: [[`${C(LAD.ch)}`, `Right: between 270 and 300 the card adds ${LAD.dev}.`], [`${C(LAD.mh - LAD.dev)}`, 'That is the deviation the wrong way. The card says steer 302 for 300: add.'], [`${C(LAD.mh)}`, 'That skips the card: the compass would be off by the deviation.']], answer: 0 },
        { id: 'd225', q: `And for ${M(225)}?`, choices: [[`${C(228)}`, 'Right: 210 → 213 and 240 → 243, both +3, so +3.'], [`${C(222)}`, 'The deviation the wrong way: the card adds 3 here.'], [`${C(225)}`, 'That skips the card.']], answer: 0 },
      ],
      src: [S2.phak8(24), S.phak(8)],
      tool: { ladder: lad(UP.mh, 'dev'), compass: true },
      scene: ROUTE_SCENE },

    { kind: 'look', name: 'Compass errors', title: 'What the compass does wrong',
      say: 'The compass card hangs on a pivot. When it tilts, in a bank or when the airspeed changes, the downward pull of the earth’s field (the dip) swings it the wrong way (PHAK 8-25, 8-26). In the northern hemisphere:',
      more: `<ul><li><b>Turning to a northerly heading:</b> stop the turn before the compass gets there, by about 15° plus half your latitude.</li>
        <li><b>Turning to a southerly heading:</b> let the compass pass the heading by the same amount before you stop.</li>
        <li><b>Speeding up or slowing down on an east or west heading:</b> “ANDS”: Accelerate, it shows a turn to the North; Decelerate, a turn to the South.</li></ul>
        In the cockpit, start on North and turn right; start on East and speed up. The heading indicator (a gyro) next to it shows the real heading. The card floats in fluid that damps its swings (PHAK 8-23), but it still swings as it settles.`,
      quiz: [
        { id: 'nturn', q: 'You are near 40°N, turning to a heading of north. When do you stop the turn?', choices: [['When the compass shows about 35° before north', 'Right: 15° plus half of 40°, about 35° early (PHAK 8-26).'], ['When the compass shows north', 'Turning to north, you would go past it. Stop early.'], ['After the compass passes north by about 35°', 'That is the rule for turning to the south.']], answer: 0 },
        { id: 'ands', q: 'Heading west, you speed up. What does the compass show?', choices: [['A turn toward north', 'Right: ANDS, Accelerate North.'], ['A turn toward south', 'That is slowing down: Decelerate South.'], ['Nothing: only turns cause errors', 'Speed changes on east and west headings cause the acceleration error.']], answer: 0 },
      ],
      acs: 'PA.VI.A.K2',
      src: [S2.phak8(23), S2.phak8(25), S2.phak8(26)],
      tool: { ladder: lad(UP.mh, 'dev'), compass: true },
      scene: ROUTE_SCENE },

    // ---- worked example: the trip
    { kind: 'worked', name: 'Worked example', ask: 'The heading ladder for the practice leg',
      facts: [['True course', `${T(LAD.tc)} (Part 1)`], ['Wind at 6,500 ft', `${WIND(W)} (forecast)`], ['True airspeed', `${KT(TRIP.tas)} (cruise table, 2,500 RPM)`], ['Variation', '10° West'], ['Deviation', 'N172AV’s card']],
      steps: [
        { say: `Start with the true course from Part 1: ${T(LAD.tc)}. The nose pointed along it drifts south, as you saw.`,
          act: { tool: { ladder: lad(UP.tc, 'wca'), wind: { see: true, hold: { ...flyBase, hdg: L.tc, len: driftLen, at: 0.5, corrected: false, showCourse: true } } } } },
        { say: `Wind correction. The wind is from ${d3(W.dir)}°T, ${Math.round(sdiff(W.dir, LAD.tc))}° right of the course. Its crosswind part is ${W.spd} × sin ${Math.round(sdiff(W.dir, LAD.tc))}° ≈ ${LAD.paper.cross.toFixed(0)} kt. [[wca|WCA]] = arcsin(${LAD.paper.cross.toFixed(0)} ÷ ${TRIP.tas}) ≈ ${LAD.wca}°, to the right: add it.`,
          act: { tool: { ladder: lad(UP.wca, 'th'), e6b: { face: 'wind', mode: 'steps', inp: { tc: LAD.tc, tas: TRIP.tas, wd: W.dir, ws: W.spd } } } } },
        { say: `True heading = ${d3(LAD.tc)} + ${LAD.wca} = ${T(LAD.th)}. The nose points ${LAD.wca}° right of the course, and the track stays on it.`,
          act: { tool: { ladder: lad(UP.th, 'var'), e6b: false, wind: { see: true, fly: { ...flyBase, hdg: LAD.exact.th, hdgShown: LAD.th, len: L.nm, corrected: true, showCourse: true } } } } },
        { say: `Variation 10°W: west is best, add. Magnetic heading = ${d3(LAD.th)} + 10 = ${M(LAD.mh)}.`,
          act: { tool: { ladder: lad(UP.mh, 'dev') } } },
        { say: `Deviation: N172AV’s card adds ${LAD.dev} between 270 and 300. Compass heading = ${d3(LAD.mh)} + ${LAD.dev} = ${C(LAD.ch)}.`,
          act: { tool: { ladder: lad(UP.all, null) } } },
      ],
      answer: `Steer ${C(LAD.ch)} on the compass. The nose points ${T(LAD.th)}, which is ${M(LAD.mh)}; over the ground you fly the ${T(LAD.tc)} course. The PHAK writes the whole ladder as TC ± WCA = TH ± V = MH ± D = CH (16-20). The wind also costs speed: about ${KT(LAD.gs, 'GS')} over the ground instead of ${KT(TRIP.tas)}. Part 3 uses it.`,
      done: { navlog: 'p2' },
      src: [S.phak(15), S.phak(20), S.phak(8)],
      tool: { ladder: lad(UP.tc, 'wca'), wind: { see: true, hold: { ...flyBase, hdg: L.tc, len: driftLen, at: 0.03, corrected: false, showCourse: true } } },
      scene: { chart: { view: ROUTE_VIEW, route: ROUTE }, world: { pose: POSE2.whole } } },

    // ---- tries
    { kind: 'calc', mode: 'guided', name: 'Try it, with clues', ask: 'Work the heading ladder for this course',
      gen: () => asProblem(GUIDED2, { practice: false }),
      clues: [
        `Which side? The wind is from ${d3(GUIDED2.wind.dir)}°T, ${Math.abs(Math.round(sdiff(GUIDED2.wind.dir, GUIDED2.tc)))}° to the left of the ${d3(GUIDED2.tc)}°T course: head left and subtract. Size: WCA = arcsin(crosswind ÷ TAS), with the crosswind = ${GUIDED2.wind.spd} × sin ${Math.abs(Math.round(sdiff(GUIDED2.wind.dir, GUIDED2.tc)))}°.`,
        '10°E is east: east is least, subtract it from the true heading. Then the card: between 210°M and 240°M both entries add 3.',
      ],
      src: [S.phak(15), S.phak(8)],
      tool: { compassBtn: true },
      scene: { chart: { view: ROUTE_VIEW, route: null }, world: { pose: { target: [-3, -2, 6300], az: 165, el: 30, dist: 20 } } } },
    { kind: 'calc', mode: 'own', name: 'On your own', ask: 'Work the heading ladder', need: 2,
      gen: genHeading,
      src: [S.phak(15), S.phak(8)],
      tool: { compassBtn: true },
      scene: { chart: { view: ROUTE_VIEW, route: null }, world: { pose: { target: [-3, -2, 6300], az: 165, el: 30, dist: 20 } } } },

    // ---- real chart (FAA testing supplement, Figure 58: a compass card)
    { kind: 'real', name: 'Real chart',
      ask: `Open Figure 58 of the FAA testing supplement: a compass card. The true course is ${T(330)}, the wind correction is 14° left, and the variation is 16°E. What compass heading do you steer?`,
      figure: { label: 'FAA-CT-8080-2H, Figure 58, Compass Card (page 2-55)', note: 'The FAA’s file is large (about 170 MB). It opens at the page.', ...S.akts(58, 89) },
      choices: [
        [`${C(303)}`, 'Right. True heading 330 − 14 = 316. East is least: 316 − 16 = 300°M. The card says steer 303 for 300.'],
        [`${C(297)}`, 'You applied the deviation the wrong way: the card says steer 303 for 300, so add 3.'],
        [`${C(334)}`, 'You added the east variation: 316 + 16 = 332°M, and the card adds 2 near 330: 334. East is least: subtract it, 300°M.'],
        [`${C(330)}`, 'You added the left wind correction: 330 + 14 = 344, then 344 − 16 = 328°M, and the card adds 2: 330. A correction to the left is subtracted: 316°T.'],
      ],
      answer: 0, acs: 'PA.VI.A.K5a',
      evidence: { tag: 'The same on this leg', html: `On the practice leg the ladder is the same: ${T(LAD.tc)} + ${LAD.wca} = ${T(LAD.th)}, + 10 = ${M(LAD.mh)}, + ${LAD.dev} = ${C(LAD.ch)}. Only the signs differ: wind from the right, west variation.` },
      src: [S.akts(58, 89), S.phak(8)],
      tool: { ladder: lad(UP.all, null) },
      scene: ROUTE_SCENE },

    // ---- checkride corner
    { kind: 'checkride', name: 'Checkride corner',
      ask: 'The examiner: “Walk me through how you got from the true course to the compass heading on your nav log.”',
      model: [
        `I measured the true course on the chart: ${T(LAD.tc)}.`,
        `I used the winds aloft forecast for my altitude, ${WIND(W)}, which is from true north, and worked the wind triangle: about ${LAD.wca}° of correction to the right, so the true heading is ${T(LAD.th)}.`,
        `The isogonic line says 10°W. West is best, so I added: ${M(LAD.mh)}.`,
        `From the deviation card by the compass I added ${LAD.dev}: ${C(LAD.ch)} on the compass.`,
        'In flight I set the heading indicator to the compass when I am straight and level at a constant speed, and check it about every 15 minutes, because the compass leads, lags and swings in turns and speed changes (PHAK 8-22, 8-26).',
      ],
      acs: 'PA.VI.A.K5a Determining heading, speed, and course; PA.VI.A.K5b Wind correction angle; PA.VI.A.K2 Magnetic compass errors',
      src: [S.phak(20), S2.phak8(22), S2.phak8(26), S.acs('PA.VI.A.K5')],
      tool: { ladder: lad(UP.all, null) },
      scene: ROUTE_SCENE },
    { kind: 'end', name: 'Done', tool: { ladder: lad(UP.all, null) } },
  ],
};
export { lad as ladderOf, UP, TRIP_V, DEVCARD, ladder };
