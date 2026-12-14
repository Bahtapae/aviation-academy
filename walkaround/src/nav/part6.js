// Section 9, Part 6: Diversions and getting found. The smoke and Section 8's wildfire TFR close Ridge Pass: decide, then
// divert to Northfork the PHAK's way (a rough course by plotter or by eye, the distance, then heading, time and fuel
// once on the way), follow the North Fork river, and call on the CTAF. Then what to do when you are not sure where you
// are: the PHAK's lost procedures, a fix from the VOR plus a landmark, and help from ATC (121.5 MHz, 7700).
// Numbers: navfly.js DIV; check-nav.mjs re-works them.
// Sources (read Dec 14 2026): PHAK 16-34 and 16-35 (Flight Diversion; Lost Procedures), 16-12 ("If confused, hold the
// heading"), AFH chapter 18 p.18-1 (a precautionary landing: "deteriorating weather, being lost, fuel shortage…"),
// 14 CFR 91.159 (cruising altitudes), Chart Users' Guide p.13 and 26 (NAVAID boxes: TACAN channel, FSS frequencies),
// FAA testing supplement Figure 26.
import { S, T, M, NM, FT } from './part1.js';
import { KT, WIND } from './part2.js';
import { MIN, GAL, GPH } from './part3.js';
import { TRIP, sdiff, rng, windTri, cruiseAt, d3 as D3 } from './navmath.js';
import { DIV, vfrAlts, LEG4, inTfr } from './navfly.js';
import { leg as mkLeg, ap, norm360, trueToMag, REGION } from './navgeo.js';
import { airspaceAt } from '../airspace/geo.js';
import { VOR, morseOf } from './vormath.js';

const AFH18 = { label: 'AFH 18-1 (precautionary landing)', url: 'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/19_afh_ch18.pdf' };
const SEC7 = { label: 'Section 7: radio calls, CTAF and squawk codes', url: '../airports/' };
const SEC8_TFR = { label: 'Section 8, Part 3: special use airspace and TFRs', url: '../airspace/#study/3' };
const SEC8_WX = { label: 'Section 8, Part 2: VFR weather minimums', url: '../airspace/#study/2' };
const CFR159 = { label: '14 CFR 91.159', url: 'https://www.ecfr.gov/current/title-14/section-91.159' };
const CUG = 'https://aeronav.faa.gov/user_guide/cug-complete_20260709.pdf';
const cug = (p) => ({ label: `Chart Users' Guide p.${p}`, url: `${CUG}#page=${p}` });
export const S6 = { ...S, afh18: () => AFH18, sec7: () => SEC7, sec8tfr: () => SEC8_TFR, sec8wx: () => SEC8_WX, cug };
const d3 = (d) => D3(d);
const f1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
const L = LEG4, VAR = 10;                                         // 10° west: add it to a true direction

// ---------------------------------------------------------------- the diversion, in the numbers a pilot would write
const NF = REGION.airports.find((a) => a.id === 'KXYN');
const WCA6 = Math.round(DIV.wca);                                 // −13: 13° left
const TC6 = Math.round(DIV.tc), NM6 = Math.round(DIV.nm);        // 017°T, 21 NM
const MH6 = norm360(TC6 + WCA6 + VAR);                            // 014°M
const MIN6 = NM6 / DIV.gs * 60, GAL6 = DIV.gph * MIN6 / 60;       // 13.3 min, 2.0 gal
export const NUM6 = { TC6, NM6, WCA6, MH6, MC6: norm360(TC6 + VAR), MIN6, GAL6, GS6: DIV.gs, ALT6: DIV.alt, HI6: DIV.hiFt, along: DIV.alongNm };
const sideOf = (wca) => (wca < 0 ? 'left' : 'right');

// ---------------------------------------------------------------- checking a diversion (guided and alone)
// p = { tc, nm, wca (whole degrees, + right), gs, tas, gph, toName, tolTc, tolNm }
export function divCheck(p, inp) {
  const ok = {}, notes = [], say = (kind, t) => notes.push({ kind, say: t }), near = (a, b, t) => a != null && Math.abs(a - b) <= t + 1e-9;
  // the true course: by plotter, or by eye
  const dt = inp.tc == null ? null : sdiff(inp.tc, p.tc);
  ok.tc = dt != null && Math.abs(dt) <= p.tolTc;
  if (inp.tc == null) say('blank', 'Write the true course.');
  else if (!ok.tc) {
    if (Math.abs(sdiff(inp.tc, p.tc + 180)) <= p.tolTc) say('reciprocal', `${d3(inp.tc)} is the way back. Measure from where you are toward ${p.toName}.`);
    else if (Math.abs(sdiff(inp.tc, p.tc + VAR)) <= 1.5) say('mag-as-true', 'That looks like the magnetic course. On the chart, the plotter on a meridian gives the true course; the variation comes later.');
    else say('tc', `Lay the plotter’s edge from you to ${p.toName}, the hole on a meridian, and read the row that points the way you go. By eye: ${p.eye}.`);
  }
  // the distance
  ok.nm = near(inp.nm, p.nm, p.tolNm);
  if (inp.nm == null) say('blank', 'Write the distance.');
  else if (!ok.nm) {
    if (near(inp.nm, p.nm * 1.15078, p.tolNm)) say('sm', 'That is statute miles. Use the nautical-mile scale: the speeds are in knots.');
    else say('nm', `Measure along the line with the nautical-mile scale (the plotter has one): about ${Math.round(p.nm)} NM.`);
  }
  // the magnetic heading: from the student's own course if it was close
  const tcU = ok.tc ? inp.tc : p.tc, mhX = norm360(tcU + p.wca + VAR), dm = inp.mh == null ? null : sdiff(inp.mh, mhX);
  ok.mh = dm != null && Math.abs(dm) <= 1.5;
  const W = Math.abs(p.wca), side = sideOf(p.wca), near1 = (v) => Math.abs(sdiff(inp.mh, v)) <= 1.5;
  if (inp.mh == null) say('blank', 'Write the magnetic heading.');
  else if (!ok.mh) {
    if (W && near1(tcU - p.wca + VAR)) say('wca-sign', `The wind correction goes the other way: the wind pushes you ${side === 'left' ? 'right' : 'left'}, so point the nose ${side}, ${side === 'left' ? 'minus' : 'plus'} ${W}°.`);
    else if (near1(tcU + p.wca - VAR)) say('variation', 'West variation: add it to go from true to magnetic (Part 2).');
    else if (W && near1(tcU + VAR)) say('no-wca', 'That is the magnetic course. The nose also needs the wind correction.');
    else if (near1(tcU + p.wca)) say('no-var', 'That is the true heading. Add the 10° west variation for the magnetic heading.');
    else say('mh', `MH = TC ${p.wca < 0 ? '−' : '+'} ${W}° (wind) + 10° (variation west).`);
  }
  // time and fuel, from the student's own distance and time if they were close
  const nmU = ok.nm ? inp.nm : p.nm, minX = nmU / p.gs * 60;
  ok.min = near(inp.min, minX, 1);
  if (inp.min == null) say('blank', 'Write the minutes.');
  else if (!ok.min) {
    if (near(inp.min, nmU / p.gs, 0.05)) say('hours', 'That is in hours. Times 60 for minutes.');
    else if (Math.abs(p.tas - p.gs) > 4 && near(inp.min, nmU / p.tas * 60, 0.6)) say('tas-gs', `That uses the true airspeed. Use the groundspeed, ${p.gs} kt: the wind is in it.`);
    else say('min', `Time = ${f1(nmU)} NM ÷ ${p.gs} kt × 60.`);
  }
  const minU = ok.min ? inp.min : minX, galX = p.gph * minU / 60;
  ok.gal = near(inp.gal, galX, 0.2);
  if (inp.gal == null) say('blank', 'Write the fuel.');
  else if (!ok.gal) {
    if (near(inp.gal, p.gph * minU, 3)) say('gph-min', 'That multiplies by minutes. Fuel flow is per hour: use the hours (minutes ÷ 60).');
    else say('gal', `Fuel = ${p.gph} GPH × ${f1(minU)} ÷ 60 h.`);
  }
  return { ok, notes, right: ['tc', 'nm', 'mh', 'min', 'gal'].every((k) => ok[k]) };
}
const FIELDS6 = [{ k: 'tc', label: 'True course', unit: 'T', deg: true }, { k: 'nm', label: 'Distance', unit: 'NM' }, { k: 'mh', label: 'Magnetic heading', unit: 'M', deg: true }, { k: 'min', label: 'Time', unit: 'min' }, { k: 'gal', label: 'Fuel', unit: 'gal' }];
const eyeOf = (tc) => { const n = ['north', 'north-north-east', 'north-east', 'east-north-east', 'east', 'east-south-east', 'south-east', 'south-south-east', 'south', 'south-south-west', 'south-west', 'west-south-west', 'west', 'west-north-west', 'north-west', 'north-north-west']; return `${n[Math.round(norm360(tc) / 22.5) % 16]}, about ${d3(Math.round(norm360(tc) / 5) * 5)}°T`; };

// the guided one: Northfork, from over Highway 26
const DIV_SCENE = (from, to, id, view) => ({ chart: { view, route: [L.a, from, to], mark: [{ x: from[0], y: from[1], text: 'You', tone: 'warn' }], feature: 'apt:' + id, tfr: true }, world: { pose: { target: [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, 3000], az: 200, el: 55, dist: 40 }, smoke: id === 'KXYN' } });
const VIEW6 = [-16, -3, 4, 24];
export const DIV_PROBLEM = {
  seed: 0, kind: 'divert', leg: mkLeg(DIV.from, DIV.to),
  facts: [['You', `Over Highway 26, ${NM(DIV.alongNm, 1)} out on the practice leg (the mark on the chart)`], ['Divert to', `Northfork Muni (KXYN), CTAF ${NF.ctaf}`],
    ['Wind', `E6B with the forecast wind: ${Math.abs(WCA6)}° ${sideOf(WCA6)}, ${KT(DIV.gs, 'GS')} at ${FT(DIV.alt)}`], ['Fuel flow', `${GPH(DIV.gph)} (2,500 RPM)`], ['Variation', '10° West']],
  fields: FIELDS6,
  answer: { tc: TC6, nm: NM6, mh: MH6, min: Math.round(MIN6 * 10) / 10, gal: Math.round(GAL6 * 10) / 10 },
  check: (inp) => divCheck({ tc: DIV.tc, nm: DIV.nm, wca: WCA6, gs: DIV.gs, tas: DIV.tas, gph: DIV.gph, toName: 'Northfork', tolTc: 3, tolNm: 1, eye: eyeOf(DIV.tc) }, inp),
  explain: `Course ${T(TC6)} (a little right of north), ${NM(NM6)}. Heading: ${TC6} − ${Math.abs(WCA6)} (wind from the left) + 10 (west variation) = ${M(MH6)}. Time ${NM6} ÷ ${DIV.gs} × 60 ≈ ${MIN(MIN6, 1)}; fuel ${DIV.gph} × ${f1(MIN6)} ÷ 60 ≈ ${GAL(GAL6)}.`,
  trap: '<b>The traps:</b> measuring the way back (the reciprocal), reading statute miles, and the wind correction or the variation the wrong way.',
  scene: DIV_SCENE(DIV.from, DIV.to, 'KXYN', VIEW6),
};

// "Another one": a diversion from somewhere on the practice leg, to an airport that the line can reach without
// crossing the TFR, the prohibited or restricted areas; a fresh forecast wind each time
const DESTS = ['KXYN', 'KXYH', 'KXYZ', 'KXYP', 'KXYO'];
const blocked = (a, b) => { for (let t = 0; t <= 1.0001; t += 0.02) { const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; if (inTfr(x, y)) return true; if (airspaceAt(x, y, 5500).some((e) => e.kind === 'P' || e.kind === 'R' || e.kind === 'MOA')) return true; } return false; };
export function divProblem(seed) {
  const r = rng(seed);
  for (let k = 0; k < 200; k++) {
    const along = 3 + Math.floor(r() * 9), t = along / L.nm, from = [L.a[0] + (L.b[0] - L.a[0]) * t, L.a[1] + (L.b[1] - L.a[1]) * t];
    const id = DESTS[Math.floor(r() * DESTS.length)], to = ap(id), g = mkLeg(from, to);
    const wind = { dir: 270 + 10 * Math.floor(r() * 10), spd: 15 + 5 * Math.floor(r() * 5) };
    if (g.nm < 8 || g.nm > 32 || blocked(from, to)) continue;
    const mc = trueToMag(g.tc), alt = vfrAlts(mc, 3500, 7500).find((a) => a - g.hiFt >= 2000); if (!alt) continue;   // the cruise table (2,500 RPM) goes to 8,000 ft
    const cr = cruiseAt(alt, 2500); if (!cr) continue;
    const tas = Math.round(cr.ktas), gph = Math.round(cr.gph * 10) / 10, w = windTri(g.tc, tas, wind); if (!w) continue;
    const wca = Math.round(w.wca), gs = Math.round(w.gs), a = REGION.airports.find((q) => q.id === id), min = g.nm / gs * 60;
    return { seed, along, from, to, id, name: a.name, g, wind, alt, tas, gph, wca, gs, tc: g.tc, nm: g.nm, mh: norm360(Math.round(g.tc) + wca + VAR), min, gal: gph * min / 60, ctaf: a.ctaf || null };
  }
  return null;
}
export function genDiv(seed) {
  const p = divProblem(seed) || divProblem(seed + 1), pad = 3;
  const v = [Math.min(p.from[0], p.to[0]) - pad, Math.min(p.from[1], p.to[1]) - pad, Math.max(p.from[0], p.to[0]) + pad, Math.max(p.from[1], p.to[1]) + pad];
  return {
    seed, kind: 'divert', leg: p.g,
    facts: [['You', `${NM(p.along)} out on the practice leg (the mark on the chart)`], ['Divert to', `${p.name} (${p.id})${p.ctaf ? `, CTAF ${p.ctaf}` : ''}`],
      ['Wind', `E6B with the forecast wind: ${p.wca ? `${Math.abs(p.wca)}° ${sideOf(p.wca)}` : 'no correction'}, ${KT(p.gs, 'GS')} at ${FT(p.alt)} (${KT(p.tas)})`], ['Fuel flow', `${GPH(p.gph)}`], ['Variation', '10° West']],
    note: `The wind for this one: ${d3(p.wind.dir)}°T at ${p.wind.spd} kt.`,
    fields: FIELDS6,
    answer: { tc: Math.round(p.tc), nm: Math.round(p.nm * 10) / 10, mh: p.mh, min: Math.round(p.min * 10) / 10, gal: Math.round(p.gal * 10) / 10 },
    check: (inp) => divCheck({ tc: p.tc, nm: p.nm, wca: p.wca, gs: p.gs, tas: p.tas, gph: p.gph, toName: p.name, tolTc: 4, tolNm: 1.5, eye: eyeOf(p.tc) }, inp),
    explain: `Course ${T(p.tc)}, ${NM(p.nm, 1)}. Heading: ${d3(p.tc)} ${p.wca < 0 ? '−' : '+'} ${Math.abs(p.wca)} + 10 = ${M(p.mh)}. Time ${f1(p.nm)} ÷ ${p.gs} × 60 ≈ ${MIN(p.min, 1)}; fuel ${p.gph} × ${f1(p.min)} ÷ 60 ≈ ${GAL(p.gal)}.`,
    trap: '<b>The traps:</b> the reciprocal, statute miles, the wind correction or variation the wrong way, minutes for hours.',
    scene: DIV_SCENE(p.from, p.to, p.id, v), p,
  };
}

// ---------------------------------------------------------------- scenes
const POSE6 = { smoke: { target: [-12.2, 0.5, 6000], az: 118, el: 21, dist: 19 }, div: { target: [-6.4, 10, 3000], az: 200, el: 55, dist: 47 }, lost: { target: [-6, 4, 3000], az: 190, el: 50, dist: 46 } };
const LEG_VIEW = [-30, -9, 3, 12];
const SMOKE = { chart: { view: LEG_VIEW, route: [L.a, L.b], tfr: true, mark: [{ x: DIV.from[0], y: DIV.from[1], text: 'You', tone: 'warn' }] }, world: { pose: POSE6.smoke, smoke: true, plane: { x: DIV.from[0], y: DIV.from[1], alt: TRIP.alt, hdg: 276 } } };
const DIVSC = { chart: { view: VIEW6, route: [L.a, DIV.from, DIV.to], tfr: true, mark: [{ x: DIV.from[0], y: DIV.from[1], text: 'You', tone: 'warn' }], feature: 'apt:KXYN' }, world: { pose: POSE6.div, smoke: true, plane: { x: DIV.from[0], y: DIV.from[1], alt: DIV.alt, hdg: 17 } } };
const LOST = { chart: { view: [-22, -14, 10, 16], route: [L.a, L.b] }, world: { pose: POSE6.lost } };
const MO = (id) => morseOf(id).replace(/-/g, '−').replace(/\./g, '·');

export const PART6 = {
  id: '6', title: 'Diversions and getting found', minutes: 30,
  goal: 'Decide early when the plan stops working, divert to another airport with a quick course, distance, heading, time and fuel, and know what to do, in order, when you are not sure where you are.',
  skills: ['Deciding to divert', 'A quick course: plotter or eye', 'Heading, time and fuel on the way', 'The lost procedures', 'A fix from a VOR radial and a landmark', 'Help from ATC: 121.5 and 7700'],
  acs: ['PA.VI.C.K1', 'PA.VI.C.S1', 'PA.VI.C.S2', 'PA.VI.C.S3', 'PA.VI.C.S4', 'PA.VI.D.K1', 'PA.VI.D.S1', 'PA.VI.D.S2', 'PA.VI.D.R1'],
  endSay: 'You decided to divert before it was too late, worked out a diversion the quick way and checked it on the way, and you can walk an examiner through the lost procedures, from holding the heading to calling for help.',
  steps: [
    { kind: 'predict', name: 'Predict first', choose: true,
      ask: `About ${NM(DIV.alongNm, 1)} out, over Highway 26, you see smoke ahead. A NOTAM you checked before takeoff now matters: a wildfire TFR from the surface to ${FT(DIV.tfr.ceil.ft)} sits over Ridge Pass, and the smoke drifts along the Ridge north and south of it. Flight Service says the visibility in the smoke is about 2 statute miles. Northfork, ${NM(NM6)} to the north, is clear. What do you do?`,
      hint: 'Pick one. Then the chart shows the TFR and the way out.',
      options: [
        { id: 'on', label: `Press on through Ridge Pass at ${FT(TRIP.alt)}: the fire is just a small area.`, right: false, why: `The TFR covers the pass from the surface to ${FT(DIV.tfr.ceil.ft)}: you may not fly into it (Section 8, Part 3). And the smoke is there too.` },
        { id: 'around', label: 'Go around the Ridge, north or south of the fire, and carry on to Cedar Flats.', right: false, why: 'Around means flying in the smoke, over the highest ground in the region, with about 2 SM of visibility: less than the 3 SM VFR minimum in the Class E airspace here (Section 8, Part 2). Pressing on to the planned airport is the trap.' },
        { id: 'divert', label: `Divert to Northfork now, while it is easy: clear weather, ${NM(NM6)}, plenty of fuel.`, right: true, why: 'Right: decide early, over a good landmark, with fuel and choices left. The PHAK: if time permits, start the diversion over a prominent ground feature; in an emergency, divert promptly.' },
      ],
      after: `The orange circle on the chart is the TFR: it covers Ridge Pass. The new line runs ${T(TC6)} to Northfork, away from the smoke and over lower ground. Next: how to work it out in the airplane.`,
      src: [S.phak(34), S.phak(35), S6.sec8tfr(), S6.sec8wx()],
      scene: SMOKE, reveal: DIVSC },

    { kind: 'look', name: 'Diverting', title: 'The PHAK’s way: quick, then refine',
      say: 'In the airplane you are flying, watching for traffic and working numbers at once, so the PHAK says “take advantage of all possible shortcuts and rule-of-thumb computations”: it is “rarely practical to actually plot a course”. The course can be measured with a plotter, or with “reasonable accuracy” with a straightedge and the compass rose around a VOR (16-34). Before the flight, “check the charts for airports or suitable landing areas along or near the route”, and for navigation aids to use in a diversion (16-34).',
      more: `The order: pick the airport. If time permits, start over a prominent ground feature; in an emergency, divert promptly (16-34, 16-35). Turn to the rough heading. “Once established on course, note the time”, then use the winds aloft nearest you for a heading and groundspeed, and work out a new arrival time and fuel (16-35). “Give priority to flying the aircraft.” The altitude: “consider cloud heights, winds, terrain, and radio reception”, and the cruising altitude rule for the new magnetic course (14 CFR 91.159; Part 4). Northfork is ${M(NUM6.MC6)}: odd thousands plus 500 ft.`,
      quiz: [
        { id: 'd1', q: 'You decide to divert. What comes first?', choices: [['Turn toward the new airport, roughly, and fly the airplane', 'Right. Work the exact heading, time and fuel once you are on the way (PHAK 16-35).'], ['Plot the new course carefully with the plotter, then turn', 'The PHAK: plotting in flight is rarely practical; in an emergency, finishing every computation first “may only aggravate” it.'], ['Call ATC and wait for a heading', 'Talking to ATC can help, but you fly the airplane and turn toward a safe place yourself.']], answer: 0 },
        { id: 'd2', q: 'You divert to an airport with a VOR on the field. With a straightedge on its compass rose, you are on the 197 radial. The magnetic course to the station is…', choices: [['017, the reciprocal', 'Right: a radial is outbound from the station. To the station, use the reciprocal (PHAK 16-34).'], ['197', 'That is the radial: outbound, away from the station. Going to it, use the reciprocal.']], answer: 0 },
        { id: 'd3', q: `Your new magnetic course is ${M(NUM6.MC6)}. More than 3,000 ft above the ground, which altitude?`, choices: [[FT(5500), `Right: 0 to 179°M, odd thousands plus 500. You are at ${FT(TRIP.alt)}: descend.`], [FT(6500), 'That is for 180 to 359°M. Stay legal on the new course too.']], answer: 0 },
      ],
      src: [S.phak(34), S.phak(35), CFR159],
      scene: DIVSC },

    { kind: 'worked', name: 'Worked example', ask: 'Divert to Northfork',
      facts: DIV_PROBLEM.facts,
      steps: [
        { say: `Over Highway 26, a road you can't miss, you turn north and note the time. The rough course by eye: Northfork is a little right of straight north. The plotter says ${T(TC6)}.` },
        { say: `The distance: ${NM(NM6)} on the nautical-mile scale. A check by eye: a bit shorter than the practice leg, ${NM(L.nm, 1)}.` },
        { say: `The wind from the forecast nearest you, ${WIND(TRIP.wind)}, comes from your left: the E6B gives ${Math.abs(WCA6)}° left and ${KT(DIV.gs, 'GS')}. Heading: ${TC6} − ${Math.abs(WCA6)} = ${T(norm360(TC6 + WCA6))}, plus 10° west variation = ${M(MH6)}.` },
        { say: `The magnetic course is ${M(NUM6.MC6)}: ${FT(DIV.alt)}. The highest ground on the way is about ${FT(DIV.hiFt)}, where you turn: ${FT(DIV.alt)} clears it by about ${Math.round((DIV.alt - DIV.hiFt) / 100) * 100} ft.` },
        { say: `Time: ${NM6} ÷ ${DIV.gs} × 60 ≈ ${MIN(MIN6, 1)}. Fuel: ${DIV.gph} GPH × ${f1(MIN6)} ÷ 60 ≈ ${GAL(GAL6)}. Write the new ETA in the nav log.` },
        { say: `Pilotage: the line crosses the North Fork river about halfway; from there the river stays off your left, about 2 NM away, up to Northfork. Before you get there, call on Northfork’s CTAF, ${NF.ctaf}, the way Section 7 shows.` },
      ],
      answer: `${T(TC6)}, ${NM(NM6)}, ${M(MH6)}, ${MIN(MIN6, 1)}, ${GAL(GAL6)}, at ${FT(DIV.alt)}. Your turn next: the same diversion, on your own numbers.`,
      src: [S.phak(34), S.phak(35), S6.sec7()],
      scene: DIVSC },

    { kind: 'calc', mode: 'guided', name: 'Try it, with clues', ask: 'Divert to Northfork: course, distance, heading, time and fuel',
      gen: () => DIV_PROBLEM,
      clues: [
        `Open the plotter (or use your eye): from the mark to Northfork is a little right of north. Distance on the NM scale. Then the heading: true course, minus ${Math.abs(WCA6)}° for the wind from the left, plus 10° for the west variation.`,
        `Time = distance ÷ ${DIV.gs} kt × 60. Fuel = ${DIV.gph} GPH × the time in hours (minutes ÷ 60).`,
      ],
      src: [S.phak(34), S.phak(35)],
      tool: { e6bBtn: true },
      scene: DIVSC },

    { kind: 'calc', mode: 'own', name: 'On your own', ask: 'Another diversion', need: 2,
      gen: genDiv,
      src: [S.phak(34), S.phak(35)],
      tool: { e6bBtn: true },
      scene: DIVSC },

    { kind: 'look', name: 'Lost procedures', title: 'Not sure where you are? In this order',
      say: 'First: fly the airplane, and “If confused, hold the heading” (PHAK 16-12): turning around and searching only makes the circle of where you could be bigger. Check the clock against your last checkpoint: you can only be so far from it.',
      more: `Then the PHAK’s list (16-34). If no town is in sight, “climb, being mindful of traffic and weather conditions”: higher, the radios, navigation and radar reach further. Near a town, you may “read the name of the town on a water tower”. With a VOR, find your position “by plotting an azimuth from two or more navigational facilities”; with one, a radial and a landmark you are sure of (next step). A GPS can give the position and the nearest airport. “Communicate with any available facility using frequencies shown on the sectional chart”: a controller may offer radar vectors. And “if the situation becomes threatening, transmit the situation on the emergency frequency 121.5 MHz and set the transponder to 7700.” If you stay lost with fuel or daylight running out, a precautionary landing while you still have choices: the AFH lists “being lost” and “fuel shortage” among the reasons for one (AFH 18-1).`,
      quiz: [
        { id: 'l1', q: 'You can’t match the ground to the chart. What do you do first?', choices: [['Hold the heading and fly the airplane', 'Right: “If confused, hold the heading.” Then check the time from the last checkpoint.'], ['Turn back toward where you last knew your position', 'Maybe later, but turning blindly makes the area you could be in bigger. Hold the heading first.'], ['Descend to read the road signs', 'Lower means less radio and radar range, and closer to the ground and towers. The PHAK says climb, if traffic and weather allow.']], answer: 0 },
        { id: 'l2', q: 'The situation becomes threatening. Which frequency and squawk?', choices: [['121.5 MHz and 7700', 'Right (PHAK 16-34).'], ['122.2 MHz and 1200', '122.2 is a Flight Service frequency; 1200 is the normal VFR code. In an emergency: 121.5 and 7700.'], ['The CTAF and 7600', '7600 is for a radio failure. In an emergency: 121.5 and 7700.']], answer: 0 },
      ],
      src: [S.phak(12), S.phak(34), S6.afh18(), S6.sec7()],
      scene: LOST },

    { kind: 'act', act: 'fix', tick: 'fix', name: 'VOR fix', chip: 'Pilotage + VOR', ask: 'Where am I? Use what you see and the VOR',
      intro: `You are not sure where you are. Look out, then center the needle on the XYZ VOR (${VOR.freq || '112.7'}, ${MO('XYZ')}) with a FROM flag: you are somewhere on that radial. A landmark you can see tells you where on it.`,
      src: [S.phak(34), S.phak(26)], acs: 'PA.VI.D.S1, PA.VI.B.S3',
      scene: { chart: { view: LEG_VIEW, route: [L.a, L.b] }, world: { pose: POSE6.lost } } },

    { kind: 'real', name: 'Real chart',
      ask: 'Open Figure 26 of the FAA testing supplement. Near Jamestown and unsure of your position, you want a radial from the Jamestown VOR and help from Flight Service. In the JAMESTOWN box, which number is which?',
      figure: { label: 'FAA-CT-8080-2H, Figure 26, Sectional Chart Excerpt (page 2-25)', note: 'The FAA’s file is large (about 170 MB). It opens at the page.', ...S.akts(26, 59) },
      choices: [
        ['114.5 on the VOR radio (check the Morse code for JMS); 122.2 to talk to Flight Service', `Right. 114.5 is the VOR; identify it by its code, ${MO('JMS')}. The frequencies above the box, 122.2 and 123.6, reach the Flight Service station named under it, Grand Forks, through a radio at the VOR (Chart Users' Guide p.26).`],
        ['122.2 on the VOR radio; 114.5 to talk', 'The other way round: 114.5 MHz is the VOR. 122.2 above the box is a Flight Service frequency.'],
        ['Ch 92 on the VOR radio', 'Ch 92 is the TACAN channel number (Chart Users’ Guide p.13). On the VOR radio you set the frequency, 114.5.'],
      ],
      answer: 0, acs: 'PA.VI.D.S2 (use all available means)',
      evidence: { tag: 'The same here', html: `The XYZ box says VOR AVIATIONARY 112.7 XYZ with its code, ${MO('XYZ')}. It is fictional, like the whole region: no Flight Service frequency is printed on it.` },
      src: [S.akts(26, 59), S6.cug(26), S6.cug(13)],
      scene: { chart: { view: [VOR.x - 9, VOR.y - 9, VOR.x + 9, VOR.y + 9] }, world: { pose: POSE6.lost } } },

    { kind: 'checkride', name: 'Checkride corner',
      ask: 'The examiner: “You’re unsure of your position. Walk me through what you do.”',
      model: [
        'Fly the airplane first, and hold the heading: “If confused, hold the heading” (PHAK 16-12).',
        'Check the clock since my last sure checkpoint: how far could I have gone, and in which direction?',
        'Look for something big and one of a kind: a town (its name on the water tower), a highway, a river, a lake. Match it to the chart.',
        'If no town is in sight, climb if traffic and weather allow: better radio, navigation and radar range (PHAK 16-34).',
        'Tune and identify a VOR, center the needle with FROM, and use the radial with a second VOR or a landmark for a fix. Use the GPS if I have one.',
        'Talk to someone: any facility on the chart’s frequencies; ATC may give radar vectors. If it becomes threatening: 121.5 MHz and squawk 7700.',
        'If I stay lost and fuel or daylight run low: a precautionary landing at an airport while I still have choices (AFH 18-1).',
      ],
      acs: 'PA.VI.D.K1, S1, S2, S3',
      src: [S.phak(12), S.phak(34), S6.afh18()],
      scene: LOST },
    { kind: 'end', name: 'Done' },
  ],
};
