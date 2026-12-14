// Section 9, Charts and navigation: the Test bank. Exactly 40 questions, three choices each, in Section 8's bank shape
// (../airspace/BANK-FORMAT.md) plus: `step` (the Study step that teaches it, by its name: the results link straight to it),
// `fig` (a figure of the FAA testing supplement, linked and not copied: no FAA statement on reusing its figures was found),
// `src` as { label, url } pairs, and `nums` (the numbers check-nav.mjs recomputes on its own).
// 30 questions are on the fictional Aviationary chart and 10 on figures of FAA-CT-8080-2H, the current edition of the
// Airman Knowledge Testing Supplement (FAA supplements page, read Dec 14 2026). Every number on the region is computed
// here from the region and the lessons' own math, never typed in. Each wrong choice says which mistake leads to it.
// The spread, after reading the FAA's PAR sample questions (2021: three of them on VOR and GPS, none on time and fuel
// arithmetic): Part 1 7, Part 2 9, Part 3 8, Part 4 6, Part 5 6, Part 6 4.
// No question claims to come from a real exam: the FAA does not publish its test questions.
import { S, NUM, POSE } from './part1.js';
import { S2 } from './part2.js';
import { S3, HOME } from './part3.js';
import { S4, NUM4 } from './part4.js';
import { S5, NUM5 } from './part5.js';
import { S6, NUM6 } from './part6.js';
import { TRIP, DEVCARD, windTri, d3, norm360, minutes, tasRule } from './navmath.js';
import { DIV, DEP0, CP4, legFlight, angleOff, toMin, clockOf } from './navfly.js';
import { feature, LEGS, toLatLon, fmtLat, leg } from './navgeo.js';
import { VOR, morseOf } from './vormath.js';

const AKTS = (fig, page, title, printed) => ({ ...S.akts(fig, page), title: `FAA-CT-8080-2H, Figure ${fig}, ${title} (page ${printed})`, fig, page, printed });
const SAMPLE = { label: 'FAA sample questions, Private Pilot Airplane (2021)', url: 'https://www.faa.gov/sites/faa.gov/files/training_testing/testing/test_questions/par_questions.pdf' };
const CUG14 = S.cug(14), CUG12 = S.cug(12), CUG25 = S.cug(25);
const MO = (id) => morseOf(id).replace(/-/g, '−').replace(/\./g, '·');
const PHAK11 = (p) => ({ label: `PHAK 11-${p}`, url: `https://www.faa.gov/sites/faa.gov/files/13_phak_ch11.pdf#page=${p}` });   // performance charts: 11-20 interpolation, 11-24 cruise power setting tables
const AIM1111 = { label: 'AIM 1-1-11', url: 'https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap1_section_1.html' };
const f0 = (v) => Math.round(v).toLocaleString('en-US');
const f1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
const mmss = (min) => { const s = Math.round(min * 60); return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`; };

// ---------------------------------------------------------------- the region's numbers
const L = TRIP.L, LAD = TRIP.lad, P = LEGS.practice;
const ROUTE = [P.a, P.b];
const ROUTE_VIEW = [-31, -6, 4, 7];
const tower = NUM.tower, peak = NUM.peak, mefPeak = NUM.mefPeak;
const KXYN = feature('apt:KXYN'), KXYZ = feature('apt:KXYZ');
const latMin = (y) => { const [la] = toLatLon(0, y); return la; };
const dLatNm = Math.round((latMin(KXYN.y) - latMin(KXYZ.y)) * 60);          // minutes of latitude = NM
const FLT = legFlight();                                                    // the leg as Part 4 flies it, real wind 330/40
const PASS_NM = Math.round(CP4[0].nm * 10) / 10, OFF = Math.round(FLT.pass.off * 10) / 10;
const ANG = Math.round(angleOff(OFF, PASS_NM)), MH0 = LAD.mh;
const CP_NM = Math.round((CP4[1].nm - CP4[0].nm) * 10) / 10;
const T_PASS = clockOf(toMin(DEP0) + FLT.pass.m), T_ELEV = clockOf(toMin(DEP0) + FLT.elev.m);
const GS_SEEN = CP_NM / ((toMin(T_ELEV) - toMin(T_PASS)) / 60);
const HOME_MC = norm360(HOME.tc + 10);
const CRUISE_NM = Math.round((TRIP.nm - TRIP.climbR.nm) * 10) / 10, CRUISE_MIN = minutes(CRUISE_NM, TRIP.gs);
const CRUISE_GAL = Math.round(TRIP.gph * CRUISE_MIN / 60 * 10) / 10;
const TOTAL_GAL = Math.round((TRIP.taxi + TRIP.climbR.gal + CRUISE_GAL) * 10) / 10;
const TAS100 = tasRule(100, TRIP.alt);
const DIV_TH = norm360(NUM6.TC6 + NUM6.WCA6), DIV_MH = NUM6.MH6;
const OWN3 = { nm: 42, gs: 105, gph: 8.6 }, OWN3_MIN = minutes(OWN3.nm, OWN3.gs), OWN3_GAL = OWN3.gph * OWN3_MIN / 60;
const WIND_W = windTri(LAD.tc, TRIP.tas, TRIP.wind);
const PH = leg('KXYZ', 'KXYP');                                        // the course the Test measures

// the camera: [x, y, ft] looked at from az (bearing from the target to the camera), el, dist
const pose = (x, y, ft, az, el, dist) => ({ target: [x, y, ft], az, el, dist });
const plane = (x, y, alt, hdg) => ({ x, y, alt, hdg });
const ROUTE_SCENE = { chart: { view: ROUTE_VIEW, route: ROUTE }, world: { pose: POSE.route } };
const AT_PASS = plane(-13.14, 1.4, TRIP.alt, LAD.th);
const REGION_SCENE = { chart: { view: 'all', route: ROUTE }, world: { pose: POSE.overview } };
const VORV = [-30, -9, 4, 8];

// ---------------------------------------------------------------- the 40
export const BANK = [
  // ======================================================== Part 1: read the chart (5 region + 2 FAA figures)
  { id: 'NV-01', part: 1, step: 'Obstacles', skill: 'Obstacles and clearance', topic: 'Obstacle heights',
    acs: 'PA.I.D.K2', src: [S.cug(11), S.phak(12)],
    why: 'ACS PA.I.D.K2: altitude selection accounting for terrain and obstacles. Reading the two numbers of an obstacle is basic chart work.',
    scene: { chart: { view: [-12, -7, -3, 1], route: ROUTE, plane: plane(tower.x + 0.3, tower.y, 2500, 276) }, world: { pose: pose(tower.x, tower.y, 1900, 150, 24, 9), plane: plane(tower.x + 0.3, tower.y, 2500, 276) } },
    facts: [['Altitude', '2,500 ft MSL'], ['On the chart', `${tower.msl} over (${tower.agl}), south of the course`]],
    ask: 'You fly right over the radio tower at 2,500 ft MSL. How far above its top are you?',
    choices: [
      [`About ${f0(2500 - tower.msl)} ft`, `Right. The top number is the top of the tower in feet MSL: 2,500 − ${f0(tower.msl)} = ${f0(2500 - tower.msl)} ft.`],
      [`About ${f0(2500 - tower.agl)} ft`, `${tower.agl} in parentheses is how tall the tower stands above the ground, not where its top is. Its top is ${f0(tower.msl)} ft MSL.`],
      [`About ${f0(2500 - KXYZ.elev)} ft`, `That is your height above Aviationary Field (${f0(KXYZ.elev)} ft). The tower’s top is higher: ${f0(tower.msl)} ft MSL.`],
    ], answer: 0, nums: { msl: tower.msl, agl: tower.agl, alt: 2500, gap: 2500 - tower.msl },
    ev: { text: `The tower is printed ${tower.msl} over (${tower.agl}): top ${f0(tower.msl)} ft MSL, ${tower.agl} ft above the ground. At 2,500 ft MSL you pass ${f0(2500 - tower.msl)} ft over it. The PHAK’s advice: never approach an area of antennas less than 500 ft above the tallest one.`, feature: 'obst:twr-ridge' } },

  { id: 'NV-02', part: 1, step: 'Highest figure', skill: 'Terrain and the maximum elevation figure', topic: 'Maximum elevation figure',
    acs: 'PA.I.D.K2', src: [CUG12],
    why: 'ACS PA.I.D.K2 (terrain and obstacles); the Chart Users’ Guide defines the figure exactly.',
    scene: { chart: { view: [-33, -4, 1, 17], route: ROUTE }, world: { pose: POSE.ridge } },
    facts: [['On the chart', `A big blue ${Math.floor(mefPeak.ft / 1000)}${Math.round(mefPeak.ft % 1000 / 100)} in the quadrant west of 103°00′W, north of your course`]],
    ask: `What does the big blue ${Math.floor(mefPeak.ft / 1000)}${Math.round(mefPeak.ft % 1000 / 100)} tell you?`,
    choices: [
      [`The highest thing in that quadrant, terrain or obstacle, rounded up with margins: ${f0(mefPeak.ft)} ft MSL`, `Right. It is the maximum elevation figure (MEF). The Ridge’s top, ${f0(peak.elev)} ft, plus the FAA’s margins makes ${f0(mefPeak.ft)}; the last two digits are left off.`],
      [`${f0(mefPeak.ft)} ft above the ground is the lowest safe altitude there`, 'It is an elevation above sea level (MSL), not a height above the ground, and it is the top of the highest thing plus margins, not an altitude rule.'],
      [`The highest point in that quadrant is exactly ${f0(mefPeak.ft)} ft`, `The figure is rounded up and has margins added. The highest point there is ${f0(peak.elev)} ft, the spot elevation on The Ridge.`],
    ], answer: 0, nums: { mef: mefPeak.ft, peak: peak.elev },
    ev: { text: `The Chart Users’ Guide: the MEF is the highest elevation in the quadrant, including terrain and obstacles, rounded up to the next 100 ft, with the last two digits not shown. For terrain the FAA adds 100 ft for possible error and 200 ft for obstacles too small to chart: ${f0(peak.elev)} ft becomes ${f0(mefPeak.ft)}.`, feature: 'peak', mark: [{ x: mefPeak.at[0], y: mefPeak.at[1] - 2.8, text: `MEF ${f0(mefPeak.ft)} ft` }] } },

  { id: 'NV-03', part: 1, step: 'Latitude and longitude', skill: 'Latitude and longitude', topic: 'Minutes of latitude',
    acs: 'PA.I.D.K3a', src: [S.phak(5), CUG12, S.ac9092()],
    why: 'ACS PA.I.D.K3a: calculating course and distance. One minute of latitude is one nautical mile.',
    scene: { chart: { view: [-14, -5, 10, 25] }, world: { pose: pose(-1.5, 10, 1600, 100, 40, 40) } },
    facts: [['Aviationary Field', `${fmtLat(latMin(KXYZ.y))} (fictional)`], ['Northfork Municipal', `${fmtLat(latMin(KXYN.y))}, almost due north`]],
    ask: 'About how many nautical miles north of Aviationary Field is Northfork Municipal?',
    choices: [
      [`${dLatNm} NM`, `Right. 45°02.0′ − 44°41.0′ = 21 minutes of latitude, and one minute of latitude is one nautical mile.`],
      ['61 NM', 'That subtracts them like decimals (45.02 − 44.41). A degree has 60 minutes: from 44°41′ to 45°02′ is 21 minutes.'],
      [`${Math.round(dLatNm * 1.1508)} NM`, `${dLatNm} NM is about ${Math.round(dLatNm * 1.1508)} statute miles. Minutes of latitude are nautical miles already.`],
    ], answer: 0, nums: { lat0: latMin(KXYZ.y), lat1: latMin(KXYN.y), nm: dLatNm },
    ev: { text: `Up a meridian, each tick is one minute of latitude, one nautical mile. Northfork is ${dLatNm} minutes, ${dLatNm} NM, north (and about 3 NM west).`, feature: 'apt:KXYN', mark: [{ x: 0, y: 10.5, text: `${dLatNm}′ of latitude = ${dLatNm} NM` }] } },

  { id: 'NV-04', part: 1, step: 'Worked example', skill: 'Measuring a course', topic: 'True course and distance',
    acs: 'PA.VI.A.K5', src: [S.phak(5), S.phak(13), S.phak(11)],
    why: 'ACS PA.VI.A.K5 (plotting a course) and PA.I.D.K3a. Measuring a true course and a distance with the plotter, as on the real test.',
    scene: { chart: { view: [-26, -14, 5, 4] }, world: { pose: pose(-10.5, -5, 2200, 150, 38, 34) }, plotter: { hole: [-10.5, -5], brg: 90 } },
    facts: [['From', 'Aviationary Field (KXYZ)'], ['To', 'Pine Hollow (KXYP), south-west'], ['Tools', 'The plotter (on the chart’s bar)']],
    ask: 'Measure it with the plotter: true course and distance from Aviationary Field to Pine Hollow?',
    choices: [
      [`About ${d3(PH.tc)}°T, ${Math.round(PH.nm)} NM`, `Right. Course line from the center of one airport to the other; the plotter’s hole on a meridian near the middle, read the scale for south-west: ${d3(PH.tc)}°; ${f1(PH.nm)} NM on the nautical-mile scale.`],
      [`About ${d3(PH.recip)}°T, ${Math.round(PH.nm)} NM`, `That is the reciprocal, the other number on the plotter’s scale. Flying south-west, the course is ${d3(PH.tc)}°: between 180 and 270.`],
      [`About ${d3(PH.tc)}°T, ${Math.round(PH.sm)} NM`, `${Math.round(PH.sm)} is the distance in statute miles. Read the nautical-mile scale: ${Math.round(PH.nm)} NM.`],
    ], answer: 0, nums: { a: 'KXYZ', b: 'KXYP', tc: PH.tc, nm: PH.nm, sm: PH.sm },
    ev: { text: `Aviationary Field to Pine Hollow: ${d3(PH.tc)}°T (${d3(PH.tc + 10)}°M with 10°W), ${f1(PH.nm)} NM, ${f1(PH.sm)} SM. The plotter measures from true north, at a meridian near the middle of the line.`, feature: 'apt:KXYP', route: [[0, 0], [PH.b[0], PH.b[1]]] } },

  { id: 'NV-05', part: 1, step: 'Checkpoints', skill: 'Choosing checkpoints', topic: 'The last checkpoint',
    acs: 'PA.VI.A.K4c', src: [S.phak(12), S.phak(18)],
    why: 'ACS PA.VI.A.K4c: selection of checkpoints.',
    scene: { chart: { view: [-32, -3, -16, 8], route: ROUTE }, world: { pose: pose(-23, 2.6, 2500, 110, 26, 16) } },
    facts: [['Leg', `Aviationary Field to Cedar Flats, ${f1(L.nm)} NM`]],
    ask: 'Which is the best checkpoint just before Cedar Flats?',
    choices: [
      [`The grain elevator, ${f1(L.nm - CP4[1].nm)} NM before the field`, 'Right. It is tall, one of a kind, on the chart and just before the destination: when you see it, Cedar Flats is next.'],
      ['The farm with the red barn and the silo', 'It is not on the chart, so you cannot match it to anything, and a red barn looks like many others.'],
      ['Ridge Pass', 'A good checkpoint, but halfway along the leg, 14 NM before Cedar Flats. The last one should be just before the field.'],
    ], answer: 0, nums: { toGo: L.nm - CP4[1].nm },
    ev: { text: 'Good checkpoints are big, one of a kind, tall or water, and on the chart. The grain elevator (131 ft) stands 2.4 NM before Cedar Flats: once it is abeam, look for the runway.', feature: 'lm:elevator' } },

  { id: 'NV-06', part: 1, step: 'Latitude and longitude', skill: 'Latitude and longitude', topic: 'Real chart: latitude and longitude',
    acs: 'PA.VI.A.K5', src: [S.phak(5), CUG12],
    fig: AKTS(26, 59, 'Sectional Chart Excerpt', '2-25'),
    why: 'ACS PA.VI.A.K5: plotting a course starts from positions, found by latitude and longitude on a sectional excerpt.',
    scene: REGION_SCENE,
    facts: [['Figure 26', 'Jamestown Regional (JMS), area 4, is just south of the parallel marked 47° and east of the meridian marked 99°']],
    ask: 'Open Figure 26. Counting the ticks, about where is Jamestown Regional (area 4)?',
    choices: [
      ['46°56′N, 98°41′W', 'Right. The airport is about 4 ticks (4′) south of 47°00′N and about 19 ticks east of 99°00′W: 98°41′W.'],
      ['47°04′N, 98°41′W', 'The airport is south of the 47° line, so count down from 47°00′: 46°56′.'],
      ['46°56′N, 99°19′W', 'West longitude grows toward the west. East of the 99° meridian it is less than 99°: 99°00′ − 19′ = 98°41′.'],
    ], answer: 0, nums: { lat: 46 + 56 / 60, lon: 98 + 41 / 60 },
    ev: { text: 'On a sectional, the parallels and meridians are ticked every minute. Jamestown Regional sits about 4′ below the 47° parallel and about 19′ of longitude east of the 99° meridian: about 46°56′N, 98°41′W.' } },

  { id: 'NV-07', part: 1, step: 'Isogonic line', skill: 'Variation', topic: 'Real chart: the dashed magenta line',
    acs: 'PA.VI.A.K5a', src: [S.phak(6), S.phak(7), S.gloss('Isogonic lines')],
    fig: AKTS(26, 59, 'Sectional Chart Excerpt', '2-25'),
    why: 'ACS PA.VI.A.K5a (heading and course). The isogonic line gives the variation to apply.',
    scene: { chart: { view: [-40, -10, -18, 14], route: ROUTE }, world: { pose: POSE.iso } },
    facts: [['Figure 26', 'A dashed magenta line runs north and south at the left edge, marked 5°E']],
    ask: 'Open Figure 26. What is the dashed magenta line marked 5°E, and what does it mean for a true course of 090° there?',
    choices: [
      ['An isogonic line: variation 5° east, so 085° magnetic', 'Right. East is least: subtract it. 090 − 5 = 085°M.'],
      ['An isogonic line: variation 5° east, so 095° magnetic', 'That adds an east variation. East is least, west is best: 090 − 5 = 085°M.'],
      ['The 5° East meridian of longitude: no change to the course', 'Meridians are the thin ticked lines marked like 99°. A dashed magenta line with a variation on it is an isogonic line.'],
    ], answer: 0, nums: { tc: 90, var: -5, mc: 85 },
    ev: { text: 'An isogonic line joins points with the same variation. With 5°E, subtract 5 from a true direction to get magnetic: 090°T is 085°M. In this course’s region the line says 10°W: add 10.' } },

  // ======================================================== Part 2: from course to compass (7 region + 2 FAA figures)
  { id: 'NV-08', part: 2, step: 'Variation', skill: 'Variation', topic: 'True to magnetic',
    acs: 'PA.VI.A.K5a', src: [S.phak(7), S.phak(8)],
    why: 'ACS PA.VI.A.K5a. Applying variation the wrong way is one of the most common navigation errors.',
    scene: ROUTE_SCENE,
    facts: [['The plotter', `${d3(LAD.tc)}°T`], ['The isogonic line', '10°W']],
    ask: 'Which magnetic course goes in the nav log?',
    choices: [
      [`${d3(LAD.tc + 10)}°M`, `Right. West is best: add. ${d3(LAD.tc)} + 10 = ${d3(LAD.tc + 10)}°M.`],
      [`${d3(LAD.tc - 10)}°M`, 'That subtracts a west variation. East is least, west is best: add 10.'],
      [`${d3(LAD.tc)}°M`, 'The plotter measures from true north. The compass and the magnetic course need the variation.'],
    ], answer: 0, nums: { tc: LAD.tc, mc: LAD.tc + 10 },
    ev: { text: `With 10° West variation, every true direction becomes magnetic by adding 10: ${d3(LAD.tc)}°T is ${d3(LAD.tc + 10)}°M. “East is least, west is best” (PHAK 16-8).` } },

  { id: 'NV-09', part: 2, step: 'Wind triangle', skill: 'Wind correction', topic: 'Which way to correct',
    acs: 'PA.VI.A.K5b', src: [S.phak(13), S.phak(14), S.phak(15)],
    why: 'ACS PA.VI.A.K5b: wind correction angle.',
    scene: ROUTE_SCENE,
    facts: [['True course', `${d3(LAD.tc)}°T`], ['True airspeed', `${TRIP.tas} kt`], ['Wind at 6,500 ft', `${d3(TRIP.wind.dir)}°T at ${TRIP.wind.spd} kt`], ['Tools', 'Plotter and E6B allowed']],
    ask: 'Which way do you correct for the wind, and by about how much?',
    choices: [
      [`About ${LAD.wca}° right`, `Right. The wind comes from your right, so point the nose right, into it: about ${LAD.wca}° (the E6B gives ${f1(WIND_W.wca)}°).`],
      [`About ${LAD.wca}° left`, 'That turns away from the wind and doubles the drift. Point the nose into the wind: it comes from the right.'],
      [`About ${TRIP.wind.spd}° right`, `The wind’s speed is not the angle. On the E6B, ${TRIP.wind.spd} kt across ${TRIP.tas} kt gives about ${LAD.wca}°.`],
    ], answer: 0, nums: { tc: LAD.tc, tas: TRIP.tas, wind: TRIP.wind, wca: WIND_W.wca },
    ev: { text: `From ${d3(TRIP.wind.dir)}° the wind blows from your right on a course of ${d3(LAD.tc)}°. Head into it: true heading ${d3(LAD.th)}°, ${LAD.wca}° right of the course.` } },

  { id: 'NV-10', part: 2, step: 'Which north', skill: 'Which north', topic: 'True or magnetic wind',
    acs: 'PA.I.C.K2e', src: [S2.aim715(), S2.aim7110(), S2.aim436()],
    why: 'ACS PA.I.C.K2e (winds aloft forecast). The FAA’s own sample questions ask which north a forecast wind is from.',
    scene: { chart: { view: [-6, -4, 4, 4] }, world: { pose: pose(0, 0, 1500, 200, 30, 8) } },
    facts: [['Winds aloft forecast, 6,000 ft', `${d3(TRIP.wind.dir)}° at ${TRIP.wind.spd} kt`], ['Aviationary ATIS', `wind ${d3(TRIP.atis.dir)} at ${TRIP.atis.spd}`]],
    ask: 'From which north is each wind?',
    choices: [
      ['The forecast from true north; the ATIS from magnetic north', 'Right. Written forecasts of the winds aloft are true (AIM 7-1-5); winds on the ATIS, ASOS and AWOS voice and from the tower are magnetic.'],
      ['Both from magnetic north', 'The winds aloft forecast is true. Use it as it is with the true course.'],
      ['The forecast from magnetic north; the ATIS from true north', 'The other way round: the forecast is true, and the wind you hear on the radio is magnetic, like the runway numbers.'],
    ], answer: 0, nums: {},
    ev: { text: 'The wind triangle works in true, like the chart, so the winds aloft forecast goes straight in. The ATIS wind is magnetic: it matches the runway numbers for takeoff and landing.' } },

  { id: 'NV-11', part: 2, step: 'Worked example', skill: 'The heading ladder', topic: 'Course to compass heading',
    acs: 'PA.VI.A.K5a', src: [S.phak(8), S2.phak8(24)],
    why: 'ACS PA.VI.A.K5a. True course, wind correction, variation and deviation in the right order.',
    scene: ROUTE_SCENE,
    facts: [['True course', `${d3(LAD.tc)}°T`], ['Wind correction', `${LAD.wca}° right`], ['Variation', '10°W'], ['Deviation card', `For 270 steer ${DEVCARD.steer[9]}; for 300 steer ${DEVCARD.steer[10]}`]],
    ask: 'What compass heading do you steer?',
    choices: [
      [`${d3(LAD.ch)}°`, `Right. ${d3(LAD.tc)} + ${LAD.wca} = ${d3(LAD.th)}°T; + 10 west = ${d3(LAD.mh)}°M; the card adds ${LAD.dev} here: ${d3(LAD.ch)}° by the compass.`],
      [`${d3(LAD.th - 10 + LAD.dev)}°`, `That subtracts the west variation. West is best: ${d3(LAD.th)} + 10 = ${d3(LAD.mh)}°M.`],
      [`${d3(LAD.mh)}°`, `That is the magnetic heading. The card says the compass needs ${LAD.dev}° more here.`],
    ], answer: 0, nums: { tc: LAD.tc, wca: LAD.wca, th: LAD.th, mh: LAD.mh, dev: LAD.dev, ch: LAD.ch },
    ev: { text: `The ladder: TC ${d3(LAD.tc)} → TH ${d3(LAD.th)} (wind) → MH ${d3(LAD.mh)} (variation) → CH ${d3(LAD.ch)} (deviation).` } },

  { id: 'NV-12', part: 2, step: 'Wind triangle', skill: 'Wind correction', topic: 'Groundspeed',
    acs: 'PA.VI.A.K5a', src: [S.phak(13), S.phak(15)],
    why: 'ACS PA.VI.A.K5a: determining heading, speed and course.',
    scene: ROUTE_SCENE,
    facts: [['True course', `${d3(LAD.tc)}°T`], ['True airspeed', `${TRIP.tas} kt`], ['Wind', `${d3(TRIP.wind.dir)}°T at ${TRIP.wind.spd} kt`], ['Tools', 'E6B allowed']],
    ask: 'What groundspeed do you plan?',
    choices: [
      [`About ${LAD.gsR} kt`, `Right. The wind is mostly ahead and partly across: the E6B gives about ${LAD.gsR} kt.`],
      [`About ${TRIP.tas + TRIP.wind.spd} kt`, `That adds the wind. From ${d3(TRIP.wind.dir)}° on a course of ${d3(LAD.tc)}°, it is mostly a headwind: it takes speed away.`],
      [`About ${TRIP.tas - TRIP.wind.spd} kt`, 'That takes all 30 kt away. Part of the wind blows across the course, so less than 30 kt is lost.'],
    ], answer: 0, nums: { gs: WIND_W.gs },
    ev: { text: `Headwind part about ${Math.round(TRIP.wind.spd * Math.cos((TRIP.wind.dir - LAD.tc) * Math.PI / 180))} kt, plus the crab: groundspeed about ${LAD.gsR} kt.` } },

  { id: 'NV-13', part: 2, step: 'Deviation', skill: 'The compass', topic: 'What deviation is',
    acs: 'PA.VI.A.K2', src: [S2.phak8(24), S.phak(8), SAMPLE],
    why: 'ACS PA.VI.A.K2: magnetic compass errors. The FAA’s sample questions include one on what causes deviation.',
    scene: ROUTE_SCENE,
    facts: [['N172AV’s card', `For 300 steer ${DEVCARD.steer[10]}`]],
    ask: `What makes the ${DEVCARD.steer[10] - 300}° between 300 and ${DEVCARD.steer[10]}?`,
    choices: [
      ['The airplane’s own magnetism: engine, radios and wiring', 'Right. That is deviation. It is different on each heading, so it is measured and written on the card.'],
      ['The angle between true north and magnetic north', 'That is variation. It is the same for every airplane in a place, and it comes from the chart, not the card.'],
      ['The compass card tilting in turns', 'That is a turning error. The card is for straight and level flight.'],
    ], answer: 0, nums: {},
    ev: { text: 'Deviation comes from the airplane’s own magnetic fields. A mechanic “swings the compass” and writes the card; between two entries, work it out in proportion.' } },

  { id: 'NV-14', part: 2, step: 'Predict first', skill: 'Wind correction', topic: 'Drift',
    acs: 'PA.VI.A.K5b', src: [S.phak(13)],
    why: 'ACS PA.VI.A.K5b. The idea behind every wind correction.',
    scene: { chart: { view: ROUTE_VIEW, route: ROUTE }, world: { pose: { target: [-7.5, -1.2, 5200], az: 180, el: 60, dist: 52 } } },
    facts: [['Wind', 'From the north'], ['Heading', 'Pointed straight at Ridge Pass, no correction']],
    ask: 'Flying west, nose pointed straight at Ridge Pass, in a north wind. Where do you end up?',
    choices: [
      ['South of the pass', 'Right. The air moves south and takes you with it: the nose points at the pass, the track goes left of it.'],
      ['North of the pass', 'The wind pushes you away from where it comes from: a north wind moves you south.'],
      ['Over the pass, only later', 'A wind across your course moves you sideways, not only slower.'],
    ], answer: 0, nums: {},
    ev: { text: 'Heading is where the nose points; track is where you go over the ground. With a wind across the course they differ, so you head into the wind to keep the track on the course.' } },

  { id: 'NV-15', part: 2, step: 'Which north', skill: 'Which north', topic: 'Real chart: winds aloft',
    acs: 'PA.I.C.K2e', src: [S2.aim715(), SAMPLE],
    fig: AKTS(17, 50, 'Winds and Temperatures Aloft Forecast', '2-16'),
    why: 'ACS PA.I.C.K2e. The FAA’s sample questions read this figure for a wind and its north.',
    scene: REGION_SCENE,
    facts: [['Figure 17', 'DEN at 9,000 ft: 2321-04']],
    ask: 'Open Figure 17. DEN at 9,000 ft reads 2321-04. What is the wind, and how do you use it in the wind triangle?',
    choices: [
      ['230° true at 21 kt: use it as it is with the true course', 'Right. The first two digits are the direction in tens of degrees, the next two the speed, then the temperature (−4°C). Forecast winds aloft are true.'],
      ['230° magnetic at 21 kt: apply the variation first', 'Forecast winds aloft are from true north, like the chart. No variation before the wind triangle.'],
      ['210° true at 23 kt', 'The digits go direction first: 23 is 230°, then 21 kt.'],
    ], answer: 0, nums: {},
    ev: { text: 'An FB line reads DDss±TT: 2321-04 is 230° true at 21 kt, −4°C. The wind triangle is worked in true, so it goes straight in.' } },

  { id: 'NV-16', part: 2, step: 'Deviation', skill: 'The compass', topic: 'Real chart: the compass card',
    acs: 'PA.VI.A.K2', src: [S.phak(7), S.phak(8)],
    fig: AKTS(58, 89, 'Compass Card', '2-55'),
    why: 'ACS PA.VI.A.K2 and K5a. A deviation card in the FAA’s own figure.',
    scene: REGION_SCENE,
    facts: [['True course', '140°'], ['Wind correction', '10° left'], ['Variation', '10°E']],
    ask: 'Open Figure 58. What compass heading do you steer?',
    choices: [
      ['116°', 'Right. 140 − 10 = 130°T; east is least: 130 − 10 = 120°M; the card says for 120 steer 116.'],
      ['124°', 'That applies the deviation the wrong way. The card says steer 116 for 120.'],
      ['120°', 'That is the magnetic heading. The compass needs the card: for 120, steer 116.'],
    ], answer: 0, nums: { tc: 140, wca: -10, var: -10, mh: 120, ch: 116 },
    ev: { text: 'True course 140, 10° left for the wind: 130°T. Variation 10°E, subtract: 120°M. Figure 58: For 120, Steer 116.' } },

  // ======================================================== Part 3: time, speed and fuel (6 region + 2 FAA figures)
  { id: 'NV-17', part: 3, step: 'Time en route', skill: 'Time', topic: 'Time from groundspeed',
    acs: 'PA.VI.A.K5c', src: [S.phak(11)],
    why: 'ACS PA.VI.A.K5c: estimating time, speed and distance.',
    scene: ROUTE_SCENE,
    facts: [['Cruise distance', `${f1(CRUISE_NM)} NM, top of climb to Cedar Flats`], ['Groundspeed', `${TRIP.gs} kt`], ['True airspeed', `${TRIP.tas} kt`]],
    ask: 'How long does the cruise part take?',
    choices: [
      [`About ${Math.round(CRUISE_MIN)} min`, `Right. ${f1(CRUISE_NM)} ÷ ${TRIP.gs} = ${(CRUISE_NM / TRIP.gs).toFixed(3)} h × 60 ≈ ${f1(CRUISE_MIN)} min.`],
      [`About ${Math.round(CRUISE_NM / TRIP.gs * 100)} min`, `${(CRUISE_NM / TRIP.gs).toFixed(2)} hours is not ${Math.round(CRUISE_NM / TRIP.gs * 100)} minutes: times 60.`],
      [`About ${Math.round(minutes(CRUISE_NM, TRIP.tas))} min`, 'That uses the true airspeed. Time over the ground comes from the groundspeed.'],
    ], answer: 0, nums: { nm: CRUISE_NM, gs: TRIP.gs, min: CRUISE_MIN },
    ev: { text: `Time = distance ÷ groundspeed: ${f1(CRUISE_NM)} NM ÷ ${TRIP.gs} kt ≈ ${f1(CRUISE_MIN)} min (PHAK 16-11).` } },

  { id: 'NV-18', part: 3, step: 'Fuel', skill: 'Fuel', topic: 'Fuel for the trip',
    acs: 'PA.I.D.K3c', src: [S.phak(12), S3.sec5(), S3.sec6()],
    why: 'ACS PA.I.D.K3c: fuel requirements.',
    scene: ROUTE_SCENE,
    facts: [['Start, taxi and runup', `${TRIP.taxi} gal`], ['Climb (climb table)', `${TRIP.climbR.gal} gal`], ['Cruise', `${f1(CRUISE_MIN)} min at ${TRIP.gph} GPH`]],
    ask: 'How much fuel do you plan for the leg, before any reserve?',
    choices: [
      [`About ${f1(TOTAL_GAL)} gal`, `Right. Cruise ${TRIP.gph} × ${f1(CRUISE_MIN)} ÷ 60 ≈ ${f1(CRUISE_GAL)} gal; ${TRIP.taxi} + ${TRIP.climbR.gal} + ${f1(CRUISE_GAL)} = ${f1(TOTAL_GAL)} gal.`],
      [`About ${f1(TRIP.climbR.gal + CRUISE_GAL)} gal`, `That leaves out the ${TRIP.taxi} gal for start, taxi and runup.`],
      [`About ${f1(CRUISE_GAL)} gal`, 'That is the cruise only. The climb burns more, and the engine runs before takeoff.'],
    ], answer: 0, nums: { taxi: TRIP.taxi, climb: TRIP.climbR.gal, cruise: CRUISE_GAL, total: TOTAL_GAL },
    ev: { text: `Fuel = fuel flow × time. Taxi ${TRIP.taxi} + climb ${TRIP.climbR.gal} + cruise ${f1(CRUISE_GAL)} = ${f1(TOTAL_GAL)} gal.` } },

  { id: 'NV-19', part: 3, step: 'True airspeed', skill: 'True airspeed', topic: 'True airspeed up high',
    acs: 'PA.VI.A.K5d', src: [S2.phak8(9)],
    why: 'ACS PA.VI.A.K5d: true airspeed and density altitude.',
    scene: ROUTE_SCENE,
    facts: [['Calibrated airspeed', '100 kt'], ['Altitude', `${f0(TRIP.alt)} ft`]],
    ask: 'By the rule of thumb (2% for each 1,000 ft), about what is your true airspeed?',
    choices: [
      [`About ${Math.round(TAS100)} kt`, `Right. 6.5 × 2% = 13%: 100 × 1.13 ≈ ${Math.round(TAS100)} kt.`],
      ['100 kt', 'Up high the air is thinner, so the airspeed indicator reads low. True airspeed is higher.'],
      [`About ${Math.round(100 * (1 - 0.13))} kt`, 'That takes the 13% away. True airspeed is higher than calibrated up high: add.'],
    ], answer: 0, nums: { cas: 100, alt: TRIP.alt, tas: TAS100 },
    ev: { text: 'Calibrated airspeed plus 2% per 1,000 ft is a quick estimate of true airspeed; the E6B, or the POH cruise table, does it properly.' } },

  { id: 'NV-20', part: 3, step: 'Fuel', skill: 'Fuel', topic: 'Headwind and fuel',
    acs: 'PA.I.D.K3c', src: [S.phak(12)],
    why: 'ACS PA.I.D.K3c and PA.VI.A.R3 (unplanned fuel consumption).',
    scene: ROUTE_SCENE,
    facts: [['Power', 'The same power, the same fuel flow per hour'], ['Wind', 'A 30 kt headwind instead of calm air']],
    ask: 'Compared with calm air, how much fuel does the leg take?',
    choices: [
      ['More', 'Right. The groundspeed is lower, so the leg takes longer, and every minute burns the same.'],
      ['The same: the fuel flow per hour does not change', 'Per hour it is the same, but you fly more hours. Fuel comes from the time, and the time from the groundspeed.'],
      ['Less: the engine works less into a headwind', 'The engine makes the same power through the air; the wind only changes how fast the ground goes by.'],
    ], answer: 0, nums: {},
    ev: { text: 'Use the time from the groundspeed, not the airspeed: with a headwind you burn more (PHAK 16-12).' } },

  { id: 'NV-21', part: 3, step: 'True airspeed', skill: 'True airspeed', topic: 'Reading the cruise table',
    acs: 'PA.VI.A.K6', src: [PHAK11(24), PHAK11(20), S3.sec5()],
    why: 'ACS PA.VI.A.K6: power setting selection, from the handbook’s table.',
    scene: ROUTE_SCENE,
    facts: [['Cruise table, 2,500 RPM', `6,000 ft: ${TRIP.cruise.rows[0][3]} KTAS, ${TRIP.cruise.rows[0][4].toFixed(1)} GPH · 8,000 ft: ${TRIP.cruise.rows[1][3]} KTAS, ${TRIP.cruise.rows[1][4]} GPH`], ['You cruise at', `${f0(TRIP.alt)} ft`]],
    ask: `What fuel flow do you plan at ${f0(TRIP.alt)} ft?`,
    choices: [
      [`About ${TRIP.gph} GPH`, `Right. ${f0(TRIP.alt)} ft is a quarter of the way from 6,000 to 8,000: ${TRIP.cruise.rows[0][4].toFixed(1)} − ¼ × ${(TRIP.cruise.rows[0][4] - TRIP.cruise.rows[1][4]).toFixed(1)} ≈ ${TRIP.gph}.`],
      [`${TRIP.cruise.rows[1][4]} GPH`, 'That is the 8,000 ft row. 6,500 ft is much nearer 6,000: a quarter of the way up.'],
      [`${TRIP.cruise.rows[0][4].toFixed(1)} GPH`, 'That is the 6,000 ft row. Between two rows, take the part in between: a quarter of the way to the 8,000 ft row.'],
    ], answer: 0, nums: { lo: TRIP.cruise.rows[0][4], hi: TRIP.cruise.rows[1][4], f: TRIP.cruise.f, gph: TRIP.gph },
    ev: { text: `Between the table’s rows, work it out in proportion: at ${f0(TRIP.alt)} ft, about ${TRIP.cruise.ktas.toFixed(1)} KTAS and ${TRIP.gph} GPH.` } },

  { id: 'NV-22', part: 3, step: 'On your own', skill: 'Time', topic: 'Time and fuel',
    acs: 'PA.I.D.K3a', src: [S.phak(11), S.phak(12)],
    why: 'ACS PA.I.D.K3a and K3c: time and fuel from distance and groundspeed.',
    scene: REGION_SCENE,
    facts: [['Leg', `${OWN3.nm} NM`], ['Groundspeed', `${OWN3.gs} kt`], ['True airspeed', `${TRIP.tas} kt`], ['Fuel flow', `${OWN3.gph} GPH`]],
    ask: 'Time and fuel for the leg?',
    choices: [
      [`${Math.round(OWN3_MIN)} min, ${f1(OWN3_GAL)} gal`, `Right. ${OWN3.nm} ÷ ${OWN3.gs} = ${(OWN3.nm / OWN3.gs).toFixed(1)} h = ${Math.round(OWN3_MIN)} min; ${OWN3.gph} × ${(OWN3.nm / OWN3.gs).toFixed(1)} = ${f1(OWN3_GAL)} gal.`],
      [`${Math.round(OWN3.nm / OWN3.gs * 100)} min, ${f1(OWN3.gph * OWN3.nm / OWN3.gs * 100 / 60)} gal`, `${(OWN3.nm / OWN3.gs).toFixed(1)} hours is ${Math.round(OWN3_MIN)} minutes, not ${Math.round(OWN3.nm / OWN3.gs * 100)}.`],
      [`${Math.round(minutes(OWN3.nm, TRIP.tas))} min, ${f1(OWN3.gph * OWN3.nm / TRIP.tas)} gal`, 'That uses the true airspeed. Time over the ground, and so the fuel, come from the groundspeed.'],
    ], answer: 0, nums: { ...OWN3, min: OWN3_MIN, gal: OWN3_GAL },
    ev: { text: `T = D ÷ GS: ${OWN3.nm} ÷ ${OWN3.gs} × 60 = ${Math.round(OWN3_MIN)} min. Fuel = GPH × hours: ${OWN3.gph} × ${(OWN3.nm / OWN3.gs).toFixed(1)} ≈ ${f1(OWN3_GAL)} gal.` } },

  { id: 'NV-23', part: 3, step: 'Time en route', skill: 'Time', topic: 'Real chart: the power table',
    acs: 'PA.VI.A.K6', src: [S.phak(11)],
    fig: AKTS(35, 66, 'Airplane Power Setting Table', '2-32'),
    why: 'ACS PA.VI.A.K6 and K5c. Reading a performance table on the FAA’s own figure.',
    scene: REGION_SCENE,
    facts: [['Pressure altitude', '8,000 ft'], ['Temperature', '20°C warmer than standard (ISA +20)'], ['Wind', 'Calm'], ['Leg', '246 NM']],
    ask: 'Open Figure 35. About how long does the leg take?',
    choices: [
      ['1 h 30 min', 'Right. ISA +20 at 8,000 ft: 164 KTAS. 246 ÷ 164 = 1.5 h.'],
      ['1 h 18 min', 'That uses 189, the speed in miles per hour. The leg is in nautical miles: use knots.'],
      ['1 h 34 min', 'That reads the ISA −20 column (157 kt). The warm day is the right-hand block, ISA +20.'],
    ], answer: 0, nums: { tas: 164, nm: 246, min: 90 },
    ev: { text: 'Figure 35, ISA +20 block, 8,000 ft row: 2,450 RPM, 11.5 GPH per engine, 164 KTAS (189 MPH). 246 NM ÷ 164 kt = 1.5 h.' } },

  { id: 'NV-24', part: 3, step: 'Fuel', skill: 'Fuel', topic: 'Real chart: fuel with a headwind',
    acs: 'PA.I.D.K3c', src: [S.phak(12)],
    fig: AKTS(35, 66, 'Airplane Power Setting Table', '2-32'),
    why: 'ACS PA.I.D.K3c. Fuel from the table’s flow and the time from the groundspeed.',
    scene: REGION_SCENE,
    facts: [['Pressure altitude', '12,000 ft, standard day'], ['Leg', '200 NM'], ['Wind', '20 kt headwind']],
    ask: 'Open Figure 35. About how much fuel does each engine burn on the leg?',
    choices: [
      ['15.2 gal', 'Right. Standard day, 12,000 ft: 163 KTAS, 10.9 GPH. Groundspeed 143 kt: 200 ÷ 143 = 1.40 h × 10.9 = 15.2 gal.'],
      ['13.4 gal', 'That uses the true airspeed, 163 kt. The headwind makes the trip longer: use the groundspeed, 143 kt.'],
      ['16.1 gal', 'That uses 11.5 GPH, the flow lower down. At 12,000 ft, standard day (full throttle), the table gives 10.9 GPH.'],
    ], answer: 0, nums: { tas: 163, gph: 10.9, nm: 200, head: 20 },
    ev: { text: 'Figure 35, standard day block, 12,000 ft (shaded, full throttle): 163 KTAS, 10.9 GPH per engine. 200 NM at 143 kt is 1.40 h: about 15.2 gal per engine.' } },

  // ======================================================== Part 4: fly the leg (5 region + 1 FAA figure)
  { id: 'NV-25', part: 4, step: 'Cruising altitude', skill: 'Cruising altitude', topic: 'The altitude for the way home',
    acs: 'PA.VI.A.K4b', src: [S4.cfr159(), S4.sec8alt()],
    why: 'ACS PA.VI.A.K4b, 14 CFR 91.159. Choosing by the magnetic course, and clearing the terrain.',
    scene: { chart: { view: ROUTE_VIEW, route: ROUTE }, world: { pose: { target: [-13.2, 1.2, 4800], az: 150, el: 34, dist: 24 }, feature: 'pass', fly: false } },
    facts: [['Course home', `${d3(HOME.tc)}°T, ${d3(HOME_MC)}°M`], ['Highest ground on the line', `About ${f0(NUM4.PASS_FT)} ft, at Ridge Pass`], ['Height', 'More than 3,000 ft above the ground']],
    ask: 'Flying home, Cedar Flats to Aviationary Field: which altitude fits the rule and clears the pass well?',
    choices: [
      [`${f0(HOME.alt)} ft`, `Right. ${d3(HOME_MC)}°M is between 0 and 179: odd thousands plus 500. ${f0(HOME.alt)} ft clears the pass by about ${f0(Math.round((HOME.alt - NUM4.PASS_FT) / 10) * 10)} ft.`],
      ['6,500 ft', `That is the westbound altitude, for the way out. Home, the course is ${d3(HOME_MC)}°M: odd thousands plus 500.`],
      ['4,500 ft', `That is a westbound altitude, and it clears the pass by only about ${f0(Math.round((4500 - NUM4.PASS_FT) / 10) * 10)} ft.`],
    ], answer: 0, nums: { mc: HOME_MC, alt: HOME.alt, pass: NUM4.PASS_FT },
    ev: { text: `14 CFR 91.159: more than 3,000 ft above the surface, magnetic course 0 to 179: odd thousands plus 500; 180 to 359: even thousands plus 500. Home is ${d3(HOME_MC)}°M: ${f0(HOME.alt)} or 7,500 ft.`, feature: 'pass' } },

  { id: 'NV-26', part: 4, step: 'Worked example', skill: 'Off course', topic: 'How far off: the angle',
    acs: 'PA.VI.A.K7', src: [S.phak(27), S.phak(26)],
    why: 'ACS PA.VI.A.K7: planned calculations against actual results, and the corrections.',
    scene: { chart: { view: [-20, -6, 2, 6], route: ROUTE, plane: plane(FLT.pass.x, FLT.pass.y, TRIP.alt, LAD.th) }, world: { pose: { target: [-12, -0.5, 5000], az: 150, el: 40, dist: 22 }, plane: plane(FLT.pass.x, FLT.pass.y, TRIP.alt, LAD.th) } },
    facts: [['Flown', `${PASS_NM} NM from Aviationary`], ['Ridge Pass abeam', `You are ${f1(OFF)} NM left (south) of the course`]],
    ask: 'About how many degrees off the course has the wind pushed you?',
    choices: [
      [`About ${ANG}°`, `Right. The 1-in-60 idea: 60 × ${f1(OFF)} ÷ ${PASS_NM} ≈ ${f1(angleOff(OFF, PASS_NM))}°.`],
      [`About ${Math.round(OFF)}°`, 'Nautical miles off are not degrees. A degree is 1 NM wide only 60 NM out: here, much closer, it is narrower.'],
      [`About ${Math.round(angleOff(OFF, TRIP.nm))}°`, `That uses the whole leg, ${f1(TRIP.nm)} NM. Use the miles flown so far: ${PASS_NM}.`],
    ], answer: 0, nums: { off: OFF, flown: PASS_NM, ang: angleOff(OFF, PASS_NM) },
    ev: { text: `The PHAK: each degree is 1 NM wide at 60 NM, and the width grows in proportion. ${f1(OFF)} NM off after ${PASS_NM} NM is about ${ANG}°.`, feature: 'pass' } },

  { id: 'NV-27', part: 4, step: 'Worked example', skill: 'Off course', topic: 'Back to the course',
    acs: 'PA.VI.A.K7', src: [S.phak(26), S.phak(27)],
    why: 'ACS PA.VI.A.K7 and S5 (stay within 3 NM of the planned route).',
    scene: { chart: { view: [-20, -6, 2, 6], route: ROUTE, plane: plane(FLT.pass.x, FLT.pass.y, TRIP.alt, LAD.th) }, world: { pose: { target: [-12, -0.5, 5000], az: 150, el: 40, dist: 22 }, plane: plane(FLT.pass.x, FLT.pass.y, TRIP.alt, LAD.th) } },
    facts: [['Heading', `${d3(MH0)}°M`], ['Off', `About ${ANG}° left of the course`]],
    ask: 'Which headings get you back to the course line, then keep you on it?',
    choices: [
      [`${d3(MH0 + 2 * ANG)}°M back to the line, then ${d3(MH0 + ANG)}°M`, `Right. Turn toward the course by twice the angle, ${d3(MH0)} + ${2 * ANG}; on the line, keep half of it as the new correction, ${d3(MH0)} + ${ANG}.`],
      [`${d3(MH0 + ANG)}°M back to the line, then ${d3(MH0)}°M`, `${d3(MH0 + ANG)} only stops the drift: you would stay ${f1(OFF)} NM left. And ${d3(MH0)} is the heading that let you drift.`],
      [`${d3(MH0 - 2 * ANG)}°M back to the line, then ${d3(MH0 - ANG)}°M`, 'That turns left, away from the course. You are south of it: turn right.'],
    ], answer: 0, nums: { mh: MH0, ang: ANG, ih: MH0 + 2 * ANG, nh: MH0 + ANG },
    ev: { text: `The intercept angle must be more than the degrees off and less than 90 (PHAK 16-26): twice is a good choice. Back on the line, the old heading plus the angle off holds the course in this wind.` } },

  { id: 'NV-28', part: 4, step: 'Worked example', skill: 'Checkpoints in flight', topic: 'The real groundspeed',
    acs: 'PA.VI.A.K7', src: [S.phak(13), S.phak(27)],
    why: 'ACS PA.VI.A.K7 and S6: checkpoint times against the plan.',
    scene: { chart: { view: [-28, -3, -10, 7], route: ROUTE }, world: { pose: { target: [-19, 2, 5200], az: 180, el: 52, dist: 26 } } },
    facts: [['Ridge Pass abeam', T_PASS], ['Grain elevator abeam', T_ELEV], ['Between them', `${f1(CP_NM)} NM along the course`], ['Planned groundspeed', `${TRIP.gs} kt`]],
    ask: 'What groundspeed are you really making?',
    choices: [
      [`About ${Math.round(GS_SEEN)} kt`, `Right. ${mmss(toMin(T_ELEV) - toMin(T_PASS))} between them: ${f1(CP_NM)} ÷ ${f1(toMin(T_ELEV) - toMin(T_PASS))} × 60 ≈ ${Math.round(GS_SEEN)} kt.`],
      [`About ${f1(CP_NM / (toMin(T_ELEV) - toMin(T_PASS)))} kt`, 'That is nautical miles per minute. Times 60 for knots.'],
      [`${TRIP.gs} kt`, 'That is the plan. The clock between two checkpoints tells you what the wind is really doing.'],
    ], answer: 0, nums: { nm: CP_NM, t0: T_PASS, t1: T_ELEV, gs: GS_SEEN },
    ev: { text: `Slower than the ${TRIP.gs} kt planned: the real wind is stronger. Use the new groundspeed for the rest of the leg and update the ETA.`, feature: 'lm:elevator' } },

  { id: 'NV-29', part: 4, step: 'Pilotage and dead reckoning', skill: 'Pilotage and dead reckoning', topic: 'Two ways to navigate',
    acs: 'PA.VI.A.K1', src: [S.phak(12), S.phak(13)],
    why: 'ACS PA.VI.A.K1: pilotage and dead reckoning.',
    scene: ROUTE_SCENE,
    facts: [['What you do', 'Fly the heading and groundspeed you worked out, and check them at each landmark on the chart']],
    ask: 'What is that called?',
    choices: [
      ['Dead reckoning, checked by pilotage', 'Right. Dead reckoning is navigation by computed heading, time, airspeed and distance; pilotage checks it against landmarks.'],
      ['Pilotage only', 'Pilotage is flying by reference to landmarks alone. The worked-out heading and times are dead reckoning.'],
      ['Radio navigation', 'No radio in this: a heading, a clock and landmarks.'],
    ], answer: 0, nums: {},
    ev: { text: 'The PHAK: dead reckoning is “navigation solely by means of computations based on time, airspeed, distance, and direction”, “constantly monitored and corrected by pilotage as observed from checkpoints”.' } },

  { id: 'NV-30', part: 4, step: 'Cruising altitude', skill: 'Cruising altitude', topic: 'Real chart: cruising altitude',
    acs: 'PA.VI.A.K4b', src: [S4.cfr159()],
    fig: AKTS(26, 59, 'Sectional Chart Excerpt', '2-25'),
    why: 'ACS PA.VI.A.K4b. The cruising altitude rule on the FAA’s own chart, the other way round from Study.',
    scene: REGION_SCENE,
    facts: [['Figure 26', 'From Cooperstown (area 2) to Jamestown Regional (area 4): southwest'], ['Variation there', '5°E'], ['Height', 'More than 3,000 ft above the ground']],
    ask: 'Open Figure 26. Which cruising altitude fits the rule from Cooperstown to Jamestown?',
    choices: [
      ['4,500 ft', 'Right. Southwest is about 215°T, about 210°M: 180 to 359, so even thousands plus 500.'],
      ['5,500 ft', 'That is for magnetic courses 0 to 179, the way up from Jamestown. Southwest is even thousands plus 500.'],
      ['4,000 ft', 'VFR cruising altitudes end in 500.'],
    ], answer: 0, nums: {},
    ev: { text: 'The course from Cooperstown to Jamestown is about 215°T, 210°M with the 5°E variation: westbound, so 4,500, 6,500… (14 CFR 91.159).' } },

  // ======================================================== Part 5: VOR and GPS (4 region + 2 FAA figures)
  { id: 'NV-31', part: 5, step: 'Identify it', skill: 'Using the VOR', topic: 'Identify the station',
    acs: 'PA.VI.B.K1', src: [S5.aim113(), AIM1111, S.cug(25)],
    why: 'ACS PA.VI.B.K1: identification of ground-based navigation. The FAA’s sample questions include VOR checks.',
    scene: { chart: { view: [-6, -5, 6, 4], feature: null }, world: { pose: { target: [VOR.x, VOR.y, 1500], az: 200, el: 34, dist: 7 } } },
    facts: [['Tuned', `${VOR.freq}, the Aviationary VOR (XYZ)`], ['You hear', `${MO('TEST')}, then again (T E S T)`]],
    ask: 'What do you do?',
    choices: [
      ['Don’t use it: the station is being worked on', 'Right. T-E-S-T means maintenance: the AIM warns the signal may be unreliable even though you receive it, and the needle may look right.'],
      ['Use it: any Morse code means the station is on the air', `Only its own identifier, ${'XYZ'}, says it is the right station and in service.`],
      ['Use it if the flag shows TO or FROM', 'A flag only shows there is a signal. During maintenance the signal can be there and be wrong.'],
    ], answer: 0, nums: {},
    ev: { text: `The only positive way to identify a VOR is its Morse code (or its recorded voice): XYZ is ${MO('XYZ')}, as in the chart’s box. During maintenance it may send T-E-S-T, or no identifier at all, and may be unreliable even though a signal is received (AIM 1-1-3, 1-1-11).`, feature: 'nav:XYZ' } },

  { id: 'NV-32', part: 5, step: 'The instrument', skill: 'Using the VOR', topic: 'The TO/FROM flag',
    acs: 'PA.VI.B.S2', src: [S.phak(23), S.phak(24)],
    why: 'ACS PA.VI.B.S2: determine the airplane’s position with the navigation system.',
    scene: { chart: { view: VORV, route: [[VOR.x, VOR.y], [feature('apt:KXYW').x, feature('apt:KXYW').y]] }, world: { pose: POSE.route } },
    facts: [['Where', 'Over Cedar Flats'], ['Course set', '287']],
    ask: 'Over Cedar Flats, with 287 set and the needle centered, which flag shows?',
    choices: [
      ['FROM', `Right. Cedar Flats is on the ${Math.round(NUM5.r287)} radial, a line going out from the station: with its own radial set, the flag says FROM.`],
      ['TO', 'TO with 287 set means flying 287 takes you to the station: you would be east of it, on the 107 radial.'],
      ['OFF', 'OFF means no usable signal. Over Cedar Flats, 28 NM out, the signal is good.'],
    ], answer: 0, nums: { r: NUM5.r287, nm: NUM5.toKXYW },
    ev: { text: `Cedar Flats is on the ${Math.round(NUM5.r287)} radial, ${f1(NUM5.toKXYW)} NM from the VOR. Centered with FROM, the course set is your radial (PHAK 16-24).`, feature: 'apt:KXYW' } },

  { id: 'NV-33', part: 5, step: 'Intercept and track', skill: 'Using the VOR', topic: 'Which way to the radial',
    acs: 'PA.VI.B.S3', src: [S.phak(25), S.phak(26)],
    why: 'ACS PA.VI.B.S3: intercept and track a radial.',
    scene: { chart: { view: VORV }, world: { pose: { target: [-12, 1, 2500], az: 175, el: 52, dist: 50 } } },
    facts: [['Course set', '287, FROM'], ['Heading', 'About 287°M, going away from the station'], ['The needle', 'Two dots right']],
    ask: 'Which way do you turn to get back onto the radial?',
    choices: [
      ['Right, toward the needle', 'Right. Flying the course you set, the needle shows where the line is: right of you.'],
      ['Left, away from the needle', 'That takes you further from the radial. With the course set and FROM showing outbound, fly toward the needle.'],
      ['No turn: the needle will come back by itself', 'It won’t: the wind keeps moving you. Turn toward it, then correct for the wind.'],
    ], answer: 0, nums: {},
    ev: { text: 'With the course you are flying set in the OBS (here 287 FROM, outbound), the needle points to the course line: “fly toward the needle”. Two dots is about 6° off (IFH 9-11).' } },

  { id: 'NV-34', part: 5, step: 'GPS', skill: 'GPS', topic: 'The magenta line',
    acs: 'PA.VI.B.R3', src: [S.phak(32), S.phak(33)],
    why: 'ACS PA.VI.B.R3: limitations of the navigation system in use. The FAA’s sample questions include GPS limits.',
    scene: { chart: { view: [-31, -9, 3, 9], route: ROUTE, tfr: true }, world: { pose: { target: [-12, 1, 2500], az: 175, el: 52, dist: 50 }, tfr: true } },
    facts: [['GPS', 'Direct to Cedar Flats: the magenta line on the screen'], ['NOTAM', 'A wildfire TFR on The Ridge today']],
    ask: 'The GPS line runs through the TFR. What do you do?',
    choices: [
      ['Check the line against the chart and the NOTAMs, and plan around the TFR', 'Right. The magenta line is only a straight line: it does not know about airspace, TFRs or terrain unless you check.'],
      ['Follow the line: the GPS keeps you out of restricted airspace', 'A GPS direct line goes straight through anything. Avoiding airspace is your job, with the chart and NOTAMs.'],
      ['Turn the GPS off and fly by the compass only', 'The GPS is still a good tool: keep it, and keep the chart open beside it.'],
    ], answer: 0, nums: {},
    ev: { text: 'A magenta line can lead straight into airspace. Keep the chart open: GPS makes students fall behind the airplane. The TFR comes from a NOTAM, not the chart.' } },

  { id: 'NV-35', part: 5, step: 'The instrument', skill: 'Using the VOR', topic: 'Real chart: which radial',
    acs: 'PA.VI.B.S2', src: [S.phak(24)],
    fig: AKTS(28, 61, 'VOR', '2-27'),
    why: 'ACS PA.VI.B.S2. Reading the course, the flag and the needle together.',
    scene: REGION_SCENE,
    facts: [['Figure 28', 'Nine VOR instruments: 1 to 6 have 210 set, 7 to 9 have 030 set']],
    ask: 'Open Figure 28. Which two instruments both put the airplane on the 210 radial?',
    choices: [
      ['2 and 8', 'Right. 2: 210 set, FROM, centered: the 210 radial. 8: 030 set, TO, centered: flying 030 goes to the station, so you are on the 210 radial.'],
      ['5 and 9', 'Those put you on the 030 radial: 5 is 210 with TO (the reciprocal), 9 is 030 with FROM.'],
      ['2 and 5', 'Both have 210 set, but only FROM puts you on the 210 radial. 5 shows TO: the 030 radial.'],
    ], answer: 0, nums: {},
    ev: { text: 'Needle centered: with FROM the course set is your radial; with TO it is the reciprocal of your radial (PHAK 16-24).' } },

  { id: 'NV-36', part: 5, step: 'Intercept and track', skill: 'Using the VOR', topic: 'Real chart: outbound on an airway',
    acs: 'PA.VI.B.S3', src: [S.phak(24), S.phak(26), CUG25],
    fig: AKTS(26, 59, 'Sectional Chart Excerpt', '2-25'),
    why: 'ACS PA.VI.B.S3. Setting up to track a radial printed on the chart.',
    scene: REGION_SCENE,
    facts: [['Figure 26', 'The airway leaving Jamestown eastbound, toward area 5, is marked 087°'], ['Tuned', 'Jamestown VOR, 114.5, identified']],
    ask: 'Open Figure 26. Eastbound on that airway, the needle centered, what is set and which flag shows?',
    choices: [
      ['087 set, FROM', 'Right. Airway courses are radials: you are on the 087 radial going away from the station, so 087 with FROM.'],
      ['087 set, TO', 'TO with 087 set means flying 087 takes you to the station: you would be west of it.'],
      ['267 set, FROM', 'With 267 set east of the station the flag says TO, and flying 087 the needle works backwards (reverse sensing).'],
    ], answer: 0, nums: {},
    ev: { text: 'The number on the airway, 087°, is the magnetic radial. Set it, see FROM, and the needle works the normal way as you fly away from the station.' } },

  // ======================================================== Part 6: divert and lost (3 region + 1 FAA figure)
  { id: 'NV-37', part: 6, step: 'Worked example', skill: 'Diversion', topic: 'The heading to Northfork',
    acs: 'PA.VI.C.S2', src: [S.phak(34), S.phak(35)],
    why: 'ACS PA.VI.C.S2: a reasonable estimate of heading, groundspeed, arrival time and fuel to the alternate.',
    scene: { chart: { view: [-14, -3, 3, 23], route: [DIV.from, DIV.to], tfr: true }, world: { pose: { target: [-6.4, 10, 3000], az: 200, el: 55, dist: 47 }, smoke: true, tfr: true } },
    facts: [['To Northfork', `${d3(NUM6.TC6)}°T, ${NUM6.NM6} NM`], ['Wind correction (E6B)', `${Math.abs(NUM6.WCA6)}° left`], ['Variation', '10°W']],
    ask: 'Which magnetic heading do you fly to Northfork?',
    choices: [
      [`${d3(DIV_MH)}°M`, `Right. ${d3(NUM6.TC6)} − ${Math.abs(NUM6.WCA6)} = ${d3(DIV_TH)}°T; + 10 west = ${d3(DIV_MH)}°M.`],
      [`${d3(NUM6.TC6 + Math.abs(NUM6.WCA6) + 10)}°M`, 'That adds a left correction. Left is subtracted: the nose turns left, into the wind.'],
      [`${d3(DIV_TH - 10)}°M`, 'That subtracts the west variation. West is best: add 10.'],
    ], answer: 0, nums: { tc: NUM6.TC6, wca: NUM6.WCA6, mh: DIV_MH },
    ev: { text: `The diversion: ${d3(NUM6.TC6)}°T, ${NUM6.NM6} NM; wind correction ${Math.abs(NUM6.WCA6)}° left: ${d3(DIV_TH)}°T; variation: ${d3(DIV_MH)}°M.`, feature: 'apt:KXYN' } },

  { id: 'NV-38', part: 6, step: 'Try it, with clues', skill: 'Diversion', topic: 'Time and fuel to Northfork',
    acs: 'PA.VI.C.S2', src: [S.phak(34), S.phak(35)],
    why: 'ACS PA.VI.C.S2.',
    scene: { chart: { view: [-14, -3, 3, 23], route: [DIV.from, DIV.to], tfr: true }, world: { pose: { target: [-6.4, 10, 3000], az: 200, el: 55, dist: 47 } } },
    facts: [['Distance', `${NUM6.NM6} NM`], ['Groundspeed', `${DIV.gs} kt`], ['True airspeed', `${DIV.tas} kt`], ['Fuel flow', `${DIV.gph} GPH`]],
    ask: 'Time and fuel to Northfork?',
    choices: [
      [`About ${Math.round(NUM6.MIN6)} min, ${f1(NUM6.GAL6)} gal`, `Right. ${NUM6.NM6} ÷ ${DIV.gs} × 60 ≈ ${f1(NUM6.MIN6)} min; ${DIV.gph} × ${f1(NUM6.MIN6)} ÷ 60 ≈ ${f1(NUM6.GAL6)} gal.`],
      [`About ${Math.round(NUM6.NM6 / DIV.gs * 100)} min, ${f1(DIV.gph * NUM6.NM6 / DIV.gs * 100 / 60)} gal`, `${(NUM6.NM6 / DIV.gs).toFixed(2)} hours is ${f1(NUM6.MIN6)} minutes, not ${Math.round(NUM6.NM6 / DIV.gs * 100)}.`],
      [`About ${Math.round(minutes(NUM6.NM6, DIV.tas))} min, ${f1(DIV.gph * NUM6.NM6 / DIV.tas)} gal`, 'That uses the true airspeed. Time over the ground comes from the groundspeed.'],
    ], answer: 0, nums: { nm: NUM6.NM6, gs: DIV.gs, gph: DIV.gph, min: NUM6.MIN6, gal: NUM6.GAL6 },
    ev: { text: `Time = ${NUM6.NM6} ÷ ${DIV.gs} × 60 ≈ ${f1(NUM6.MIN6)} min. Fuel = ${DIV.gph} × ${f1(NUM6.MIN6)} ÷ 60 ≈ ${f1(NUM6.GAL6)} gal. Write the new ETA in the nav log.`, feature: 'apt:KXYN' } },

  { id: 'NV-39', part: 6, step: 'Lost procedures', skill: 'Lost', topic: 'Unsure of your position',
    acs: 'PA.VI.D.S2', src: [S.phak(12), S.phak(34)],
    why: 'ACS PA.VI.D.S2: maintain an appropriate heading and climb as necessary.',
    scene: { chart: { view: [-31, -9, 3, 9] }, world: { pose: { target: [-6, 4, 3000], az: 190, el: 50, dist: 46 } } },
    facts: [['Visibility', 'Hazy'], ['So far', 'You held the heading and checked the time since the last checkpoint. No town in sight; nothing matches.'], ['Weather above', 'Clear, no traffic nearby']],
    ask: 'What helps most next?',
    choices: [
      ['Climb, then use the VOR or call for help', 'Right. The PHAK: if no town is in sight, climb, mindful of traffic and weather. Higher, you see further and the radios and radar reach you.'],
      ['Descend low to read the road signs', 'Lower means less radio and radar range, and closer to the ground and towers.'],
      ['Circle here until something looks familiar', 'Circling burns fuel and time and makes the area you could be in no smaller. Keep a heading, climb, and use the radios.'],
    ], answer: 0, nums: {},
    ev: { text: 'The PHAK’s order: hold the heading, check the clock, climb if you can, use the VOR or the GPS, then communicate: a controller can find you on radar. If it becomes threatening: 121.5 MHz and 7700 (PHAK 16-34).' } },

  { id: 'NV-40', part: 6, step: 'Worked example', skill: 'Diversion', topic: 'Real chart: diverting to Barnes County',
    acs: 'PA.VI.C.S1', src: [CUG14],
    fig: AKTS(26, 59, 'Sectional Chart Excerpt', '2-25'),
    why: 'ACS PA.VI.C.S1: select a suitable airport for diversion, and read what you need off the chart.',
    scene: REGION_SCENE,
    facts: [['Figure 26', 'Barnes County (BAC), east of area 5: AWOS-3 118.725, 1402 *L 42 122.8 with a C in a circle']],
    ask: 'Open Figure 26. You divert to Barnes County. Which frequency do you announce on, and how high is the field?',
    choices: [
      ['122.8, field elevation 1,402 ft', 'Right. The circled C marks 122.8 as the CTAF; 1402 is the field elevation in feet MSL.'],
      ['118.725, field elevation 1,402 ft', '118.725 is the AWOS-3: the automated weather to listen to, not a frequency to talk on.'],
      ['122.8, field elevation 4,200 ft', '42 is the longest runway in hundreds of feet: 4,200 ft long. The elevation is 1,402 ft.'],
    ], answer: 0, nums: {},
    ev: { text: 'An airport’s label: name, weather broadcast, then elevation, lighting (*L: limits, see the Chart Supplement), the longest runway in hundreds of feet, and the CTAF with its circled C (Chart Users’ Guide p.14).' } },
];

// the parts' titles for the results, and the numbers of the spread
export const SPREAD = { 1: 7, 2: 9, 3: 8, 4: 6, 5: 6, 6: 4 };
export const FIGS = BANK.filter((q) => q.fig).length;
