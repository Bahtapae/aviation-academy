// Section 9, Part 4: Fly the leg. Pilotage and dead reckoning on the practice leg: the cruising altitude (by magnetic
// course, not heading), the flight in 3D with the checkpoint calls (legfly.js), the drift found at Ridge Pass and
// corrected the PHAK's way, the groundspeed and a new ETA from two checkpoints, then "Where am I?" (whereami.js), clear
// and on a haze day. Numbers: navfly.js; check-nav.mjs re-works them.
// Sources (read Dec 14 2026): PHAK 16-12 (pilotage, checkpoints, brackets, "If confused, hold the heading"), 16-13 (dead
// reckoning), 16-25 to 16-27 (re-intercept, then a correction; "each degree … is 1 NM wide at 60 NM"; the intercept
// angle), 14 CFR 91.159 (cruising altitudes), ACS PA.VI.A (pilotage and dead reckoning), FAA testing supplement Fig 26.
import { S, T, M, NM, FT, ROUTE, ROUTE_VIEW } from './part1.js';
import { KT, WIND } from './part2.js';
import { MIN } from './part3.js';
import { TRIP, sdiff, rng } from './navmath.js';
import { REAL_WIND, PASS_FT, vfrAlts, vfrAltOk, angleOff, checkProblem, CP4, LEG4 } from './navfly.js';
import { ROWS4, BETWEEN, TO_GO } from './legfly.js';
import { norm360, trueToMag } from './navgeo.js';

const L = TRIP.L, LAD = TRIP.lad;
const MC = Math.round(trueToMag(L.tc));                              // 286°M: the magnetic course
const CFR159 = { label: '14 CFR 91.159', url: 'https://www.ecfr.gov/current/title-14/section-91.159' };
const SEC8_ALT = { label: 'Section 8, Part 4: cruising altitudes', url: '../airspace/#study/4' };
export const S4 = { ...S, cfr159: () => CFR159, sec8alt: () => SEC8_ALT };
const d3 = (d) => String(Math.round(((d % 360) + 360) % 360) || 360).padStart(3, '0');
const f1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
const ALTS = vfrAlts(MC, 3500, 9500);                                // 4,500 6,500 8,500 for a westbound course
export const NUM4 = { MC, ALTS, PASS_FT, clear45: 4500 - PASS_FT, clear65: 6500 - PASS_FT, BETWEEN, TO_GO, ROWS4 };

// ---------------------------------------------------------------- the worked example: off course at a checkpoint
export const WORK4 = (() => {
  const flown = 30, off = 3, mh = 95, ang = angleOff(off, flown), a = Math.round(ang);
  const between = 16, ateS = 11, gs = between / ateS * 60, toGo = 24, min = toGo / gs * 60;
  return { flown, off, mh, ang, a, ih: mh - 2 * a, nh: mh - a, between, ate: ateS, gs, toGo, min, at2: '10:47', eta: 10 * 60 + 47 + min };
})();
const clock = (m) => { const s = Math.round(m * 60), h = Math.floor(s / 3600) % 24, mm = Math.floor(s % 3600 / 60), ss = s % 60; return `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}${ss ? ':' + String(ss).padStart(2, '0') : ''}`; };
const mmss = (min) => { const s = Math.round(min * 60); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// ---------------------------------------------------------------- "Another one": a checkpoint check, alone
export function checkCheck(p, inp) {
  const ok = {}, notes = [], say = (kind, t) => notes.push({ kind, say: t }), near = (a, b, t) => a != null && Math.abs(a - b) <= t + 1e-9;
  const angX = p.ang;
  ok.ang = near(inp.ang, angX, 1);
  if (inp.ang == null) say('blank', 'Write the angle off course.');
  else if (!ok.ang) {
    if (near(inp.ang, angleOff(p.off, p.toGo), 0.8)) say('wrong-dist', `That divides by the miles still to go. The angle comes from the miles flown so far: ${p.flown} NM.`);
    else if (near(inp.ang, angleOff(p.off, p.flown + p.toGo), 0.8)) say('whole-leg', `That divides by the whole leg. Use the miles flown so far: ${p.flown} NM.`);
    else if (near(inp.ang, p.off, 0.2)) say('nm-deg', 'That is the miles off, not the angle. Angle ≈ 60 × NM off ÷ NM flown.');
    else say('one-in-60', `Angle ≈ 60 × ${p.off} ÷ ${p.flown}.`);
  }
  const a = Math.round(ok.ang ? inp.ang : angX), want = norm360(p.mh + (p.side === 'left' ? a : -a)) || 360, dm = inp.mh == null ? null : sdiff(inp.mh, want);
  ok.mh = dm != null && Math.abs(dm) <= 1.5;
  if (inp.mh == null) say('blank', 'Write the heading to hold once back on the course.');
  else if (!ok.mh) {
    if (Math.abs(sdiff(inp.mh, p.mh)) < 1) say('old-heading', `${d3(p.mh)}° is the heading that drifted you off. Add the correction for the wind you found.`);
    else if (Math.abs(sdiff(inp.mh, norm360(p.mh + (p.side === 'left' ? -a : a)))) < 1.5) say('wrong-way', `You are ${p.side} of the course, so the wind pushes you ${p.side}: correct to the ${p.side === 'left' ? 'right (add)' : 'left (subtract)'}.`);
    else if (Math.abs(sdiff(inp.mh, norm360(p.mh + (p.side === 'left' ? 2 * a : -2 * a)))) < 1.5) say('keep-intercept', 'That is the heading to get back (twice the angle). Once on the course, hold the old heading plus or minus the angle off.');
    else say('hold', `On the course: the old heading ${p.side === 'left' ? 'plus' : 'minus'} the angle off: ${d3(p.mh)} ${p.side === 'left' ? '+' : '−'} ${a}.`);
  }
  const gsX = p.gs;
  ok.gs = near(inp.gs, gsX, 2);
  if (inp.gs == null) say('blank', 'Write the groundspeed.');
  else if (!ok.gs) {
    if (near(inp.gs, p.between / p.ate, 0.3)) say('hours', 'That is NM per minute. Times 60 for knots.');
    else if (near(inp.gs, p.between / (Math.floor(p.ate) + Math.round((p.ate % 1) * 60) / 100) * 60, 1) && Math.round((p.ate % 1) * 60) > 5) say('sec-decimal', `${mmss(p.ate)} is ${p.ate.toFixed(2)} min: the seconds ÷ 60, not ÷ 100.`);
    else say('gs', `Groundspeed = ${p.between} NM ÷ ${p.ate.toFixed(2)} min × 60.`);
  }
  const gsU = ok.gs ? inp.gs : gsX, minX = p.toGo / gsU * 60;
  ok.min = near(inp.min, minX, 1);
  if (inp.min == null) say('blank', 'Write the minutes still to go.');
  else if (!ok.min) {
    if (near(inp.min, p.toGo / gsU, 0.05)) say('hours', 'That is in hours. Times 60 for minutes.');
    else say('min', `Time = ${p.toGo} NM ÷ ${Math.round(gsU)} kt × 60.`);
  }
  return { ok, notes, right: Object.values(ok).every(Boolean) && Object.keys(ok).length === 4 };
}
export function genCheck(seed) {
  const p = checkProblem(seed);
  return {
    seed, kind: 'check4',
    facts: [['Heading flown', `MH ${d3(p.mh)}°M`], ['Flown so far', NM(p.flown)], ['Where you are', `${p.off} NM ${p.side} of the course line (the checkpoint is off your ${p.side === 'left' ? 'right' : 'left'} wing)`],
      ['The last two checkpoints', `${NM(p.between)} apart, flown in ${mmss(p.ate)} (min:s)`], ['Still to go', NM(p.toGo)]],
    fields: [{ k: 'ang', label: 'Angle off course', unit: '°' }, { k: 'mh', label: 'Heading to hold once back on the course', unit: 'M', deg: true }, { k: 'gs', label: 'Groundspeed', unit: 'kt' }, { k: 'min', label: 'Minutes to go', unit: 'min' }],
    answer: { ang: Math.round(p.ang * 10) / 10, mh: p.mhNew, gs: Math.round(p.gs * 10) / 10, min: Math.round(p.min * 10) / 10 },
    check: (inp) => checkCheck(p, inp),
    explain: `Angle ≈ 60 × ${p.off} ÷ ${p.flown} ≈ ${Math.round(p.ang)}°. Turn ${p.side === 'left' ? 'right' : 'left'} to get back (about twice that), then hold ${M(p.mhNew)}. Groundspeed ${p.between} ÷ ${p.ate.toFixed(2)} × 60 ≈ ${KT(p.gs, 'GS')}; ${p.toGo} NM to go ≈ ${MIN(p.min, 1)}.`,
    trap: '<b>The traps:</b> the angle uses the miles flown, not the miles to go; seconds are sixtieths of a minute; and the first turn (to get back) is not the heading you hold.',
  };
}

// ---------------------------------------------------------------- scenes
const POSE4 = { leg: { target: [-13.5, 0.4, 5200], az: 180, el: 58, dist: 54 }, chase: { target: [-3, -0.2, 6300], az: 120, el: 40, dist: 14 }, pass: { target: [-13.2, 1.2, 4800], az: 150, el: 34, dist: 24 } };
const ROUTE_SCENE = { chart: { view: ROUTE_VIEW, route: ROUTE }, world: { pose: POSE4.leg } };
const driftFly = { see: true, fly: { start: L.a, tc: L.tc, hdg: LAD.exact.th, hdgShown: LAD.th, tas: TRIP.tas, wind: REAL_WIND, alt: TRIP.alt, len: CP4[0].nm, corrected: false, showCourse: true, quiet: true, frame: { az: 205, el: 50, dist: 30, ahead: 0 } } };
const ROW = (id) => ROWS4.find((r) => r.id === id);

export const PART4 = {
  id: '4', title: 'Fly the leg', minutes: 35,
  goal: 'Fly the practice leg by pilotage and dead reckoning: pick the altitude, call each checkpoint against its ETA, find the drift and correct it, work out the real groundspeed and a new ETA. Then find yourself on the chart from the windshield.',
  skills: ['Cruising altitude by magnetic course', 'Checkpoint calls: ETA and ATA', 'The 1-in-60 idea', 'Correcting back to the course', 'Groundspeed from two checkpoints', 'Pilotage: “Where am I?”'],
  acs: ['PA.VI.A.K1', 'PA.VI.A.K4b', 'PA.VI.A.K7', 'PA.VI.A.S1', 'PA.VI.A.S5', 'PA.VI.A.S6'],
  endSay: 'You flew the leg: altitude by magnetic course, each checkpoint called against its ETA, the drift found and corrected, the real groundspeed and a new ETA worked out, and your position found from what you could see.',
  steps: [
    { kind: 'predict', name: 'Predict first', choose: true,
      ask: `You take off on the heading you planned, ${M(LAD.mh)} (${T(LAD.th)}), made for the forecast wind, ${WIND(TRIP.wind)}. The real wind is ${WIND(REAL_WIND)}: stronger, and more from the right. By the time Ridge Pass is abeam, where are you?`,
      hint: 'Pick one. Then the 3D view flies it.',
      options: [
        { id: 'on', label: 'On the course line: the heading has a wind correction in it.', right: false, why: 'It has a correction for the forecast wind. The real wind is stronger and from further right, so the correction is too small.' },
        { id: 'left', label: 'Left of the line (south of it).', right: true, why: 'A wind from the right pushes you left; this one pushes more than you corrected for.' },
        { id: 'right', label: 'Right of the line (north of it).', right: false, why: 'The wind comes from the right, so it pushes you left, not right.' },
      ],
      after: 'The green track bends away to the left of the white course line: you drift south. Nothing in the cockpit tells you. The checkpoints will: that is why you plan them, and you will find how far off you are when you fly the leg.',
      src: [S.phak(12), S.phak(13)],
      scene: ROUTE_SCENE, tool: { wind: { see: true, hold: { ...driftFly.fly, at: 0.02, frame: { az: 205, el: 50, dist: 30 } } } },
      reveal: ROUTE_SCENE, revealTool: { wind: driftFly } },

    { kind: 'look', name: 'Cruising altitude', title: 'Pick the altitude by magnetic course, not heading',
      say: `More than 3,000 ft above the ground, VFR cruising altitudes go by the <b>magnetic course</b>: 0 to 179°M, odd thousands plus 500 ft; 180 to 359°M, even thousands plus 500 ft (14 CFR 91.159; Section 8, Part 4). The course here is ${M(MC)} (${T(L.tc)} + 10° west variation), so ${ALTS.map((a) => FT(a)).join(', ')}. The heading, ${M(LAD.mh)}, has the wind correction in it: it does not change the rule.`,
      more: `Then the terrain. The highest ground under the course line is about ${FT(PASS_FT)}, at Ridge Pass. ${FT(4500)} would clear it by only about ${Math.round((4500 - PASS_FT) / 10) * 10} ft; ${FT(6500)} by about ${Math.round((6500 - PASS_FT) / 10) * 10} ft, and above the tower and the Ridge’s shoulders on each side. You plan ${FT(6500)}.`,
      quiz: [
        { id: 'a1', q: `Course ${M(175)}. With the wind correction, the heading is ${M(185)}. Which altitude fits the rule?`, choices: [[FT(5500), 'Right: the course, 175°M, is under 180: odd thousands plus 500.'], [FT(6500), 'That goes by the heading, 185°M. The rule goes by the magnetic course: 175°M, odd plus 500.'], [FT(6000), 'Cruising altitudes end in 500.']], answer: 0 },
        { id: 'a2', q: `On this leg (course ${M(MC)}), why not ${FT(4500)}?`, choices: [[`It clears Ridge Pass by only about ${Math.round((4500 - PASS_FT) / 10) * 10} ft`, 'Right: the rule allows it, the terrain does not make it wise.'], ['It is an eastbound altitude', `It is westbound: 4,500 is even thousands plus 500, right for ${MC}°M.`]], answer: 0 },
      ],
      src: [S4.cfr159(), S4.sec8alt(), S.acs('PA.VI.A.K4b')],
      scene: { chart: { view: ROUTE_VIEW, route: ROUTE }, world: { pose: POSE4.pass, feature: 'pass' } } },

    { kind: 'look', name: 'Pilotage and dead reckoning', title: 'Two ways that work together',
      say: '[[pilotage|Pilotage]] is “navigation by reference to landmarks or checkpoints” (PHAK 16-12). [[dr|Dead reckoning]] is “navigation solely by means of computations based on time, airspeed, distance, and direction”: the heading and groundspeed you worked out, “constantly monitored and corrected by pilotage as observed from checkpoints” (PHAK 16-13).',
      more: `So you fly the heading from the nav log, and at each checkpoint you check two things: <b>where</b> it is (under you, or off to one side?) and <b>when</b> (the actual time of arrival, ATA, against the ETA). Off to one side: you are drifting. Late: the groundspeed is lower than planned. The PHAK: “Never place complete reliance on any single checkpoint. Choose ample checkpoints. If one is missed, look for the next one while maintaining the heading,” and “If confused, hold the heading.” The checkride asks you to stay within 3 NM of the course and arrive within 5 minutes of the ETA (ACS PA.VI.A.S5, S6).`,
      quiz: [
        { id: 'p1', q: 'The pass is 2 minutes later than its ETA, right under you. What does that tell you?', choices: [['The groundspeed is lower than planned', 'Right: more headwind than forecast. The next ETAs will be late too: work out the real groundspeed.'], ['You are off course', 'Under you means on course. Late means slow.'], ['Nothing: ETAs are rough', 'Two minutes after ten is a real difference: it shows up again, bigger, at the destination.']], answer: 0 },
      ],
      src: [S.phak(12), S.phak(13), S.acs('PA.VI.A.S5')],
      scene: ROUTE_SCENE },

    { kind: 'worked', name: 'Worked example', ask: 'Off course at a checkpoint: find it and fix it',
      facts: [['Heading', `MH ${d3(WORK4.mh)}°M`], ['Flown', NM(WORK4.flown)], ['The checkpoint', `${WORK4.off} NM off your left wing: you are ${WORK4.off} NM right of the course`], ['Two checkpoints', `${NM(WORK4.between)} apart, ${WORK4.ate} min`], ['To go', NM(WORK4.toGo)]],
      steps: [
        { say: `How far off, as an angle: the 1-in-60 idea. The PHAK: “Each degree … is 1 NM wide at a distance of 60 NM”, and the width grows in proportion (16-27). So the angle ≈ 60 × NM off ÷ NM flown = 60 × ${WORK4.off} ÷ ${WORK4.flown} = ${WORK4.a}°.` },
        { say: `Get back to the course: turn toward it by more than the ${WORK4.a}° you are off (the PHAK: the intercept angle “must be greater than the degrees from course, but should not exceed 90°”). Twice the angle is a good choice: ${WORK4.mh} − ${2 * WORK4.a} = MH ${d3(WORK4.ih)}°M.` },
        { say: `Back on the course, don’t go back to ${d3(WORK4.mh)}: that is the heading that let you drift. Hold the old heading with the angle as a correction: ${WORK4.mh} − ${WORK4.a} = MH ${d3(WORK4.nh)}°M. Watch the next checkpoint and adjust (PHAK 16-26).` },
        { say: `The real groundspeed, from the two checkpoints: ${WORK4.between} NM in ${WORK4.ate} min = ${WORK4.between} ÷ ${WORK4.ate} × 60 ≈ ${KT(WORK4.gs, 'GS')}.` },
        { say: `The new ETA: ${WORK4.toGo} NM ÷ ${f1(WORK4.gs)} × 60 ≈ ${MIN(WORK4.min, 1)}. Over the second checkpoint at ${WORK4.at2}, so about ${clock(WORK4.eta)}.` },
      ],
      answer: `Turn to MH ${d3(WORK4.ih)}°M until back on the course, then hold ${d3(WORK4.nh)}°M. Groundspeed about ${Math.round(WORK4.gs)} kt; the new ETA about ${clock(WORK4.eta).slice(0, 5)}. Your turn: the practice leg, flown in 3D.`,
      src: [S.phak(26), S.phak(27), S.phak(13)],
      scene: ROUTE_SCENE },

    { kind: 'act', act: 'flight', tick: 'flight', name: 'Fly the leg', chip: 'Fly it, with clues', ask: 'Fly the practice leg: call the checkpoints, correct the drift',
      intro: `Your nav log: Ridge Pass ${f1(ROW('pass').cum)} min after takeoff, the grain elevator ${f1(ROW('elevator').cum)}, Cedar Flats ${f1(ROW('apt:KXYW').cum)}. The chart moves in step with the 3D view.`,
      src: [S.phak(12), S.phak(13), S.phak(26), S.phak(27)], acs: 'PA.VI.A.S1, S5, S6; PA.VI.A.K7',
      scene: { chart: { view: ROUTE_VIEW, route: ROUTE }, world: { pose: POSE4.chase } } },

    { kind: 'calc', mode: 'own', name: 'On your own', ask: 'A checkpoint check on another leg', need: 2,
      gen: genCheck,
      src: [S.phak(27), S.phak(13)],
      scene: ROUTE_SCENE },

    { kind: 'act', act: 'where', tick: 'where', name: 'Where am I?', chip: 'Pilotage game', ask: 'Where am I? Find yourself on the chart',
      src: [S.phak(12)], acs: 'PA.VI.A.S3',
      scene: { chart: { view: ROUTE_VIEW, route: ROUTE }, world: { pose: POSE4.leg } } },

    { kind: 'act', act: 'haze', tick: 'haze', name: 'Haze day', chip: 'Pilotage game', ask: 'Haze day: where am I now?',
      intro: 'Same game, but the haze hides everything a few miles away. Big things still show: the lake, the river, the highways, the Ridge.',
      src: [S.phak(12)], acs: 'PA.VI.A.K4c',
      scene: { chart: { view: ROUTE_VIEW, route: ROUTE }, world: { pose: POSE4.leg } } },

    { kind: 'real', name: 'Real chart',
      ask: 'Open Figure 26 of the FAA testing supplement. You will fly from Jamestown Regional (area 4) to Cooperstown (area 2), more than 3,000 ft above the ground. Which cruising altitude fits the rule?',
      figure: { label: 'FAA-CT-8080-2H, Figure 26, Sectional Chart Excerpt (page 2-25)', note: 'The FAA’s file is large (about 170 MB). It opens at the page.', ...S.akts(26, 59) },
      choices: [
        [FT(5500), 'Right. Cooperstown is north-east of Jamestown: a magnetic course between 0 and 179°M, so odd thousands plus 500 ft. 5,500 ft is about 4,000 ft above the ground there.'],
        [FT(6500), 'Even thousands plus 500 is for magnetic courses from 180 to 359°M. This course is north-east: odd plus 500.'],
        [FT(5000), 'VFR cruising altitudes end in 500 above 3,000 ft above the ground: 5,500, not 5,000.'],
      ],
      answer: 0, acs: 'PA.VI.A.K4b',
      evidence: { tag: 'The same on this leg', html: `The practice leg is westbound, ${M(MC)}: even plus 500. ${FT(6500)} also clears Ridge Pass by about ${Math.round((6500 - PASS_FT) / 10) * 10} ft.` },
      src: [S.akts(26, 59), S4.cfr159()],
      scene: ROUTE_SCENE },

    { kind: 'checkride', name: 'Checkride corner',
      ask: 'The examiner: “Your checkpoint doesn’t show up when you expected it. What do you do?”',
      model: [
        'I keep flying the heading. I don’t start turning to look for it: the PHAK says if one is missed, look for the next one while maintaining the heading, and “if confused, hold the heading”.',
        'I check the clock against the ETA. If the groundspeed is lower than planned, the checkpoint is simply late.',
        'I look for bigger features on each side, the brackets I planned, to see which side of the course I am on.',
        'I cross-check with what else I have: a VOR radial or the GPS, and the next checkpoint.',
        'If I still can’t tell where I am, I use the lost procedures (Part 6): climb if it is safe, communicate, and ask ATC for help.',
      ],
      acs: 'PA.VI.A.K4c Checkpoints; PA.VI.A.R1 Collision hazards; PA.VI.D (lost procedures)',
      src: [S.phak(12), S.phak(34), S.acs('PA.VI.A')],
      scene: ROUTE_SCENE },
    { kind: 'end', name: 'Done' },
  ],
};
export { vfrAltOk, rng, LEG4 };
