// Section 9, Part 1: Read the chart like a picture of the ground. Every number here is computed from the region
// (navgeo.js), never typed in; every fact about real charts links to the FAA page it was read on (Dec 14 2026; texts in
// project files section9/sources, table in section9/facts/stage1-facts.md). check-nav.mjs re-checks both.
// Step kinds: predict, look, worked, measure (guided / own), rank, real, checkride, end. See study.js.
import { LEGS, feature, mefs, mefText, checkpointCandidates, fmtLat, fmtLon, toLatLon, GEO, nmToSm, ap, deg3, D2R } from './navgeo.js';

// ---------------------------------------------------------------- sources
const PHAK = 'https://www.faa.gov/sites/faa.gov/files/18_phak_ch16.pdf';
const GLOSS = 'https://www.faa.gov/sites/faa.gov/files/21_phak_glossary.pdf';
const CUG = 'https://aeronav.faa.gov/user_guide/cug-complete_20260709.pdf';
const ACS = 'https://www.faa.gov/training_testing/testing/acs/private_airplane_acs_6.pdf';
const AKTS = 'https://www.faa.gov/sites/faa.gov/files/training_testing/testing/supplements/sport_rec_private_akts.pdf';
const AC9092 = 'https://www.faa.gov/documentlibrary/media/advisory_circular/90-92.pdf';
export const S = {
  phak: (p) => ({ label: `PHAK 16-${p}`, url: `${PHAK}#page=${p}` }),
  gloss: (term) => ({ label: `PHAK glossary: ${term}`, url: GLOSS }),
  cug: (p) => ({ label: `Chart Users' Guide p.${p}`, url: `${CUG}#page=${p}` }),
  acs: (code) => ({ label: `ACS ${code}`, url: ACS }),
  akts: (fig, p) => ({ label: `Testing supplement, Figure ${fig}`, url: `${AKTS}#page=${p}` }),
  ac9092: () => ({ label: 'AC 90-92 (definition of a nautical mile)', url: AC9092 }),
};

// ---------------------------------------------------------------- unit chips: no bare numbers
export const T = (d) => `${deg3(d)}°<span class="unit u-t" title="true">T</span>`;
export const M = (d) => `${deg3(d)}°<span class="unit u-m" title="magnetic">M</span>`;
export const NM = (v, dp = 0) => `${(+v).toFixed(dp)}<span class="unit u-nm" title="nautical miles">NM</span>`;
export const SM = (v, dp = 0) => `${(+v).toFixed(dp)}<span class="unit u-sm" title="statute miles">SM</span>`;
export const FT = (v, ref = 'MSL') => `${Math.round(v).toLocaleString('en-US')}<span class="unit u-ft">ft ${ref}</span>`;

// ---------------------------------------------------------------- the numbers this part uses
const P = LEGS.practice, W = LEGS.worked;
const peak = feature('peak'), tower = feature('obst:twr-ridge'), pass = feature('pass');
const peakOff = Math.abs(((peak.x - P.a[0]) * (P.b[1] - P.a[1]) - (peak.y - P.a[1]) * (P.b[0] - P.a[0])) / P.nm);
const crossP = P.cross.find((c) => c.t > 0 && c.t < 1), crossW = W.cross.find((c) => c.t > 0.2 && c.t < 0.8);
const mefList = mefs();
const mefAt = (x, y) => { const [la, lo] = toLatLon(x, y); return mefList.find((m) => la >= m.lat0 && la < m.lat1 && lo >= m.lon0 && lo < m.lon1) || null; };
const mefW = mefAt(-20, 2.1), mefE = mefAt(-6, 0.7), mefPeak = mefAt(peak.x, peak.y);
const minLonNm = Math.cos((GEO.lat) * D2R);
const [zl, zo] = toLatLon(0, 0);
const CP = checkpointCandidates();
const cp = (id) => CP.find((c) => c.id === id);
export const NUM = { P, W, peak, tower, pass, peakOff, crossP, crossW, mefW, mefE, mefPeak, minLonNm, CP };

// ---------------------------------------------------------------- 3D camera poses (target [x NM, y NM, ft], az, el, dist)
const POSE = {
  overview: { target: [-11, 1.2, 2600], az: 168, el: 34, dist: 62 },
  route: { target: [-13.5, 1.2, 3600], az: 162, el: 27, dist: 36 },
  ridge: { target: [-13.8, 4, 3800], az: 165, el: 30, dist: 30 },
  iso: { target: [-29, 2, 2000], az: 170, el: 40, dist: 44 },
};
const ROUTE = [P.a, P.b];
const viewOf = (pts, m = 3) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return [x0 - m, y0 - m, x1 + m, y1 + m]; };
const ROUTE_VIEW = viewOf(ROUTE, 4);

// ---------------------------------------------------------------- the part
export const PART1 = {
  id: '1', title: 'Read the chart like a picture of the ground', minutes: 25,
  goal: 'Read a sectional as a picture of the ground: scale, latitude and longitude, terrain, obstacles and landmarks. Then measure a true course and a distance with a plotter, and choose good checkpoints.',
  skills: ['Chart scale, NM and SM', 'Latitude and longitude', 'Terrain, MEF and obstacles', 'Plotter: true course and distance', 'Choosing checkpoints'],
  acs: ['PA.I.D.K1', 'PA.I.D.K3a', 'PA.VI.A.K3', 'PA.VI.A.K4c', 'PA.VI.A.K5'],
  endSay: 'You can read the chart as a picture of the ground, measure a true course and a distance with a plotter, and choose checkpoints.',
  steps: [
    // ---- predict first
    { kind: 'predict', name: 'Predict first',
      ask: 'You are at 6,500 ft over Aviationary Field on a clear day. Which of these could you still pick out when you are about 20 NM away from them?',
      items: [
        { id: 'lake', label: 'Mirror Lake', see: true, feat: 'lake', why: 'Water stands out. The PHAK lists large lakes and rivers among the easy-to-locate checkpoints (16-18).' },
        { id: 'hwy', label: 'Highway 26', see: true, feat: 'road:26', why: 'Roads on the chart are mainly the well-travelled ones, those most apparent from the air (PHAK 16-12).' },
        { id: 'tower', label: 'The 305 ft radio tower', see: false, feat: 'obst:twr-ridge', why: 'A mast is thin. The PHAK warns that some structures, such as antennas, may be difficult to see (16-12). In 3D it is drawn wider than true, and still it is hard to find.' },
        { id: 'farmroad', label: 'A farm road', see: false, feat: null, why: 'Small roads are not on the chart: it shows mainly the well-travelled roads (PHAK 16-12). Even if you saw one, you could not match it to the chart.' },
      ],
      hint: 'Tick each one you think you could see. Then the 3D view flies 20 NM out to check.',
      after: 'From 20 NM at 6,500 ft, the lake and the highway stand out. The tower is a thin line, even drawn wider than true.',
      src: [S.phak(12), S.phak(18)],
      scene: { chart: { view: [-14, -8, 12, 6], route: null }, world: { pose: { target: [-1, 0, 2200], az: 160, el: 33, dist: 24 } } },
      reveal: { world: { lookFrom: [[13.5, -14.5], 6500, [-1.5, -1.2]] }, chart: { view: [-14, -18, 18, 6], mark: [{ x: 13.5, y: -14.5, text: 'You: 6,500 ft, 20 NM out' }] } } },

    // ---- looks: one idea each
    { kind: 'look', name: 'Scale', title: 'The scale: miles on paper',
      say: `A sectional chart is drawn at 1:500,000: one inch on the chart is 6.86 nautical miles on the ground, about 8 statute miles. Pilots navigate in <b>nautical miles</b> (NM): 1 NM is 6,076.1 ft, and a <b>statute mile</b> (SM), the everyday mile, is 5,280 ft.`,
      more: 'This chart is fictional and shrinks to fit your screen, so measure with its scale bar (bottom left) or with the plotter, never with a ruler held to the screen.',
      src: [S.phak(2), S.phak(11)],
      scene: { chart: { view: 'all', route: ROUTE }, world: { pose: POSE.overview } } },
    { kind: 'look', name: 'Latitude and longitude', title: 'Latitude and longitude',
      say: `Lines of <b>latitude</b>, called parallels, run east and west. Lines of <b>longitude</b>, called meridians, run north and south from pole to pole. On this chart they are drawn every 30 minutes and ticked every minute. One minute of latitude is one nautical mile, so the ticks up a meridian are 1 NM apart. Meridians come together toward the pole, so a minute of longitude is shorter: here about ${minLonNm.toFixed(2)} NM.`,
      more: `Aviationary Field sits at ${fmtLat(zl)}, ${fmtLon(zo)} (fictional). The meridian 103°00′W crosses your course near its middle: you will measure there.`,
      src: [S.gloss('Latitude, Longitude, Meridians, Parallels'), S.phak(5), S.cug(12), S.ac9092()],
      scene: { chart: { view: [-22, -4, -5, 8], route: ROUTE, mark: [{ x: crossP.at[0], y: crossP.at[1], text: '103°00′W meets\nyour course' }] }, world: { pose: POSE.route, drape: true } } },
    { kind: 'look', name: 'Terrain', title: 'Terrain: colours, contours and spot heights',
      say: `Contour lines join points of equal elevation, every 500 ft on a sectional. The colours run from light green for low ground to dark brown for high ground, shaded as if the light came from the north-west. A black dot with a number is a spot elevation in feet MSL: The Ridge's highest point, ${FT(peak.elev)}, is about ${NM(peakOff, 1)} north of your course.`,
      src: [S.cug(10), S.cug(11)],
      scene: { chart: { view: [-21, -5, -6, 10], route: ROUTE, feature: 'peak' }, world: { pose: POSE.ridge, feature: 'peak', fly: false } } },
    { kind: 'look', name: 'Highest figure', title: 'The big blue number in each square',
      say: `The big blue figure in each quadrant, the area between the ticked lines 30 minutes apart, is the <b>maximum elevation figure</b> (MEF): the highest elevation in that quadrant, terrain or obstacle, rounded up to the next 100 ft, with the last two digits left off. For terrain the FAA adds 100 ft for possible error and 200 ft for obstacles too small to chart. The Ridge's ${FT(peak.elev)} becomes ${FT(mefPeak.ft)}, printed <b>${mefText(mefPeak.ft).th}${mefText(mefPeak.ft).hu}</b>.`,
      more: `Your course crosses two quadrants: ${mefText(mefW.ft).th}${mefText(mefW.ft).hu} west of 103°00′W and ${mefText(mefE.ft).th}${mefText(mefE.ft).hu} east of it.`,
      src: [S.cug(12)],
      scene: { chart: { view: [-33, -4, 1, 17], route: ROUTE, mark: [{ x: mefPeak.at[0], y: mefPeak.at[1] - 2.8, text: `MEF ${mefText(mefPeak.ft).th}${mefText(mefPeak.ft).hu}: ${mefPeak.ft.toLocaleString('en-US')} ft` }] }, world: { pose: POSE.ridge } } },
    { kind: 'look', name: 'Obstacles', title: 'Obstacles: two heights',
      say: `The tower south of your course is printed <b>${tower.msl}</b> over <b>(${tower.agl})</b>: its top is ${FT(tower.msl)}, and it stands ${FT(tower.agl, 'AGL')} above the ground. Sectionals typically show man-made obstacles more than 200 ft above the ground.`,
      more: 'The PHAK’s advice: never approach an area of antennas less than 500 ft above the tallest one, and remember that guy wires are almost invisible.',
      src: [S.cug(11), S.phak(12)],
      scene: { chart: { view: [-12, -7, -3, 1], route: ROUTE, feature: 'obst:twr-ridge' }, world: { feature: 'obst:twr-ridge', fly: true } } },
    { kind: 'look', name: 'Symbols', title: 'Every symbol is a real thing', task: { need: 3 },
      say: 'Yellow shapes are towns, black lines are roads, blue lines are rivers and blue patches are lakes. A small black square with a name is a landmark easy to see from the air; a small black circle is a tank. <b>Pick three symbols along your course</b>, on the chart or in 3D: the other view finds the same thing.',
      more: 'For checkpoints the PHAK says to choose towns shown as splashes of yellow, not small circles: a small circle may be only a few houses.',
      src: [S.cug(10), S.phak(18)],
      scene: { chart: { view: ROUTE_VIEW, route: ROUTE }, world: { pose: POSE.route, tags: true } } },
    { kind: 'look', name: 'Isogonic line', title: 'The dashed magenta line',
      say: 'The dashed magenta line marked 10°W is an <b>isogonic line</b>: every point on it has the same magnetic variation, the angle between true north and magnetic north. In this region it is 10° West everywhere. Part 2 shows what to do with it. For now: a plotter measures from true north.',
      src: [S.phak(6), S.gloss('Isogonic lines')],
      scene: { chart: { view: [-40, -10, -18, 14], route: ROUTE, mark: [{ x: -31.6, y: -6, text: 'Isogonic line: 10°W' }] }, world: { pose: POSE.iso, drape: true } } },
    { kind: 'look', name: 'Current chart', title: 'Fly with a current chart',
      say: 'Airports, airspace and obstacles change, so charts change. The FAA’s Chart Users’ Guide says sectional charts are updated every 56 days. Check the date on yours before every flight.',
      more: 'This fictional chart is never current: it is for training only.',
      src: [S.cug(43)],
      scene: { chart: { view: 'all', route: ROUTE }, world: { pose: POSE.overview } } },

    // ---- worked example: the plotter
    { kind: 'worked', name: 'Worked example',
      ask: 'Measure the true course and the distance from Cedar Flats (KXYW) to Northfork (KXYN).',
      facts: [['From', 'Cedar Flats (KXYW)'], ['To', 'Northfork (KXYN)'], ['Tool', 'Plotter, this chart’s scale']],
      steps: [
        { say: 'Draw the course line from the center of Cedar Flats to the center of Northfork.', act: { route: [W.a, W.b] } },
        { say: `Find a meridian near the middle of the line. 103°00′W crosses it ${Math.round(crossW.t * 100)}% of the way along.`, act: { mark: { x: crossW.at[0], y: crossW.at[1], text: '103°00′W' } } },
        { say: 'Put the plotter’s center hole on that crossing, and lay its edge along the course line.', act: { plotter: { at: 'cross', leg: 'worked' } } },
        { say: `Follow the meridian north from the hole to the curved scale. Two numbers sit there: ${deg3(W.tc)} on the outer row and ${deg3(W.tc + 180)} on the inner row.`, act: { reading: true } },
        { say: `You fly north-east. The outer row’s arrow points north-east, so the true course is ${T(W.tc)}.` },
        { say: `For distance, slide the plotter along the line until 0 on the NAUTICAL MILES edge sits on the center of Cedar Flats. Read at Northfork: ${NM(W.nm)}. The other edge says ${SM(W.sm)}: the same line in statute miles.`, act: { plotter: { at: 'zero', leg: 'worked' } } },
      ],
      answer: `${T(W.tc)}, ${NM(W.nm)}.`,
      src: [S.phak(18), S.phak(5), S.phak(13), S.phak(12)],
      scene: { chart: { view: viewOf([W.a, W.b], 5), route: null }, world: { pose: { target: [-17, 10, 2600], az: 205, el: 34, dist: 46 } } } },

    // ---- your turn: the practice leg, with two clues
    { kind: 'measure', mode: 'guided', name: 'Try it, with clues', leg: 'practice',
      ask: 'Your turn: measure the practice leg, Aviationary Field (KXYZ) to Cedar Flats (KXYW). Open the plotter, then write the true course and the distance.',
      clues: [
        'The only meridian between the two airports is 103°00′W, near the middle of the line. Put the hole where the line crosses it and lay the edge along the line. If the meridian north of the hole runs into the ruler instead of the curved scale, turn the plotter round.',
        'You fly west, so the true course is between 180° and 360°: read the row whose arrow points west. For the distance, put 0 on the NAUTICAL MILES edge on the center of one airport and read at the center of the other.',
      ],
      src: [S.phak(5), S.phak(13), S.phak(12)],
      scene: { chart: { view: ROUTE_VIEW, route: ROUTE }, world: { pose: POSE.route }, plotter: { hole: [-8, -5.5], brg: 62 } } },
    // ---- on your own: a fresh leg every time
    { kind: 'measure', mode: 'own', name: 'On your own', leg: 'gen',
      ask: 'On your own: measure the leg drawn on the chart. Write the true course and the distance.',
      src: [S.phak(5), S.phak(13)],
      scene: { chart: { route: null }, world: { pose: POSE.overview } } },

    // ---- choosing checkpoints
    { kind: 'rank', name: 'Checkpoints',
      ask: 'Which checkpoints would you choose for the practice leg? Put these four in order, best first.',
      items: [
        { id: 'pass', label: cp('pass').name, tier: 1, feat: 'pass', why: `Big and one of a kind: a highway running through a gap in a long ridge, ${NM(cp('pass').nm, 1)} out, about halfway. The road and the pass confirm each other. (The pass symbol marks the gap; it is not a recommended route.)` },
        { id: 'elevator', label: cp('elevator').name, tier: 1, feat: 'lm:elevator', why: `Tall, one of a kind and on the chart as a landmark, ${NM(cp('elevator').nm, 1)} out: when you see it, Cedar Flats is next. The PHAK names towns with an airport and highways as good checkpoints.` },
        { id: 'tower', label: cp('tower').name, tier: 2, feat: 'obst:twr-ridge', why: `On the chart, but a mast is thin and may be hard to see (PHAK 16-12), and it is ${NM(Math.abs(cp('tower').off), 1)} off your course. Useful only with something bigger near it.` },
        { id: 'farm', label: cp('farm').name, tier: 3, feat: 'lm:farm', why: 'It is not on the chart, so you cannot match it to anything, and a red barn looks like many others.' },
      ],
      after: 'The PHAK’s advice: choose prominent checkpoints that other features confirm (roads, rivers, lakes), and choose ample checkpoints along the whole leg. Never rely on just one: if you miss one, hold your heading and look for the next. A good habit, not an FAA rule: one you cannot miss just before the airport, here the grain elevator.',
      src: [S.phak(12), S.phak(18), S.cug(13)],
      scene: { chart: { view: ROUTE_VIEW, route: ROUTE }, world: { pose: POSE.route, tags: true } } },

    // ---- a real chart
    { kind: 'real', name: 'Real chart',
      ask: 'On a real chart: open Figure 22 of the FAA testing supplement and find area 3. Just east of it, an obstacle is printed 4251 over (247). What do the two numbers mean?',
      figure: { label: 'FAA-CT-8080-2H, Figure 22, Sectional Chart Excerpt (page 2-21)', note: 'The FAA’s file is large (about 170 MB). It opens at the page.', ...S.akts(22, 55) },
      choices: [
        ['Its top is 4,251 ft MSL, and it stands 247 ft above the ground.', 'Right. The top number is the top of the obstacle in feet MSL; the one in parentheses is its height above the ground (AGL).'],
        ['It stands 4,251 ft above the ground, and its base is 247 ft MSL.', 'That is upside down. The top number is MSL; the number in parentheses is the height above the ground.'],
        ['4,251 ft is the highest elevation in the quadrant, and 247 is its frequency.', 'The quadrant’s maximum elevation figure is the big blue 66 (6,600 ft MSL). Obstacle numbers are heights, not frequencies.'],
      ],
      answer: 0, acs: 'PA.I.D.K2',
      evidence: { tag: 'The same on this chart', html: 'The tower south of your course is printed the same way: top in feet MSL, height above the ground in parentheses. It is lit up on the chart and in 3D.' },
      src: [S.cug(11), S.akts(22, 55)],
      scene: { chart: { view: [-12, -7, -3, 1], route: ROUTE, feature: 'obst:twr-ridge' }, world: { feature: 'obst:twr-ridge', fly: false } } },

    // ---- the checkride corner
    { kind: 'checkride', name: 'Checkride corner',
      ask: 'The examiner points at your practice leg: “How did you get the true course, and why did you measure where you did?”',
      model: [
        'I drew the course line from the center of Aviationary Field to the center of Cedar Flats.',
        `I put the plotter’s hole where the line crosses a meridian near the middle, 103°00′W, with the edge along the line.`,
        `I read the scale for the way I am flying, west: ${T(P.tc)}. The other number there, ${deg3(P.recip)}, is the reciprocal.`,
        'I measured near the middle because meridians converge toward the pole, so the angle between the line and the meridians changes along the line.',
        `That is a true course. To fly it I still apply the variation, 10° West here, for a magnetic course of ${M(P.mc)}.`,
      ],
      acs: 'PA.VI.A.K5 Plotting a course; PA.I.D.K3a Calculating course and distance',
      src: [S.phak(5), S.phak(13), S.phak(7), S.acs('PA.VI.A.K5')],
      scene: { chart: { view: ROUTE_VIEW, route: ROUTE }, world: { pose: POSE.route } } },
    { kind: 'end', name: 'Done' },
  ],
};
export { POSE, ROUTE, ROUTE_VIEW, viewOf, ap, nmToSm };
