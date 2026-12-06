// Section 5 Test: 50 original questions, IDs WB1-01 to WB8-04, in the groups approved in Stage 2 (6, 9, 6, 7, 8, 5, 5, 4).
// Each has one objective, its assumptions, the answer with its unit, rounding and tolerance, a worked solution, the
// source, a link to the matching Study step, and whether it rests on verified or transcribed data (data.js SRC).
//
// Answer kinds:
//   num     { v, tol, unit, dp }: typed number; traps [{ v, tol, fb, cell }] are known wrong answers with their own feedback
//   choice  choices [{ t, ok, fb }]
//   env     { cg, w, tolCG, tolW }: click the point on the CG graph
//   pick    options [{ id, label, fb }] + right (an id, or several for "all of"): a hotspot on the airplane, a row of the
//           worksheet, a mark on a figure, or a value on the conditions card
//   cell    { tab, i, j, c }: choose the cell in a handbook table
// Every number below is recomputed independently by check-wb.mjs (it does not use data.js arithmetic).
import { scenario } from './data.js';

const S = scenario;
const core = () => S({ seats: { pilot: 160, rearL: 190, rearR: 180 }, bags: [{ id: 'duffel', lb: 50, at: 'b2' }, { id: 'backpack', lb: 30, at: 'b1' }], fuelGal: 24 });
const fixed = () => S({ seats: { pilot: 160, rearL: 190, rearR: 180 }, bags: [{ id: 'duffel', lb: 50, at: 'b1' }, { id: 'backpack', lb: 30, at: 'b1' }], fuelGal: 24 });
const s2 = () => S({ seats: { pilot: 180, front: 140, rearL: 150 }, bags: [{ id: 'backpack', lb: 40, at: 'b1' }], fuelGal: 40 });
const WB = ['ws', 'env'];
const HIDE = { moments: true, totals: true, point: true, checks: true };
export const BANK = [];
const q = (o) => (BANK.push(o), o);
// hotspots on the airplane, in the model's frame (x toward the pilot's left, y up, z forward; station s at z = -(1.552 + 0.0254 s))
const z = (st) => -(1.552 + st * 0.0254);
const DATUM_SPOTS = [
  { id: 'spinner', label: 'A', at: [0.0, 1.2, -0.06], fb: 'The tip of the spinner is about 61 in ahead of the datum. Many airplanes measure from the nose; the 172S does not.' },
  { id: 'firewall', label: 'B', at: [0.5, 0.92, z(0)], fb: '' },
  { id: 'wing', label: 'C', at: [0.55, 1.95, z(27)], fb: 'The wing’s leading edge is near the front of the CG range, not the datum.' },
  { id: 'seat', label: 'D', at: [0.55, 1.15, z(40)], fb: 'The front seats are at station 34 to 46: 34 to 46 in aft of the datum.' },
  { id: 'wheels', label: 'E', at: [0.62, 0.35, z(58)], fb: 'The main wheels carry most of the weight, but arms are not measured from them.' },
];
const AREA_SPOTS = [{ id: 'b1', label: 'Area 1', at: [0.45, 1.05, z(95)] }, { id: 'b2', label: 'Area 2', at: [0.45, 1.1, z(123)] }];

// ============================================================ WB1: datum, arm, moment, index (6)
q({ id: 'WB1-01', g: 'WB1', type: 'visual', obj: 'Locate the 172S datum on the airplane.', assume: 'Cessna 172S, as in its type certificate data sheet.',
  setup: { S: core, view: 'profile', panes: WB, hide: HIDE, ruler: false }, q: 'Click the datum (station 0) of the Cessna 172S.',
  a: { kind: 'pick', on: 'hot', options: DATUM_SPOTS, right: 'firewall' },
  sol: ['Datum: the lower portion of the front face of the firewall (TCDS 3A12).', 'Every arm in the 172S is measured aft of it; the engine oil, forward of it, has a negative arm (−13.1 in).'],
  src: ['tcds', 'phak10'], study: 'arm/0', data: 'verified' });
q({ id: 'WB1-02', g: 'WB1', type: 'written', obj: 'Explain a negative moment.', assume: 'Oil at station −13.1 (TCDS 3A12).',
  q: 'The 172S’s engine oil sits at station −13.1. Why is its moment negative?',
  a: { kind: 'choice', choices: [{ t: 'Its arm is negative: the oil is forward of the datum.', ok: true }, { t: 'Oil is burned in flight, so it is subtracted.', fb: 'Burning would subtract weight; the sign of a moment comes from the sign of the arm.' },
    { t: 'Oil weight is entered as negative.', fb: 'Weights are always positive.' }, { t: 'The moment index divides by 1,000.', fb: 'Dividing by 1,000 changes the size of the number, not its sign.' }] },
  sol: ['Moment = weight × arm. Weight is positive; forward of the datum the arm is negative; so the moment is negative.'], src: ['tcds', 'phak10'], study: 'arm/4', data: 'verified' });
q({ id: 'WB1-03', g: 'WB1', type: 'numeric', obj: 'Compute a moment from weight and arm.', assume: 'Rear seat arm 73.0 in (TCDS 3A12). Answer in lb-in, exact.',
  setup: { S: () => S({ seats: { pilot: 170, rearL: 170 }, fuelGal: 30 }), view: 'side', panes: WB, hide: HIDE, sel: 'rear' },
  q: 'A 170 lb passenger sits in a rear seat (arm 73.0 in). What is the passenger’s moment, in lb-in?',
  a: { kind: 'num', v: 12410, tol: 1, unit: 'lb-in', dp: 0, traps: [{ v: 12.41, tol: 0.01, fb: '12.41 is the moment index (lb-in ÷ 1,000). The question asks for lb-in.' }, { v: 6290, tol: 1, fb: '6,290 uses the front seat arm (37). The rear seats are at 73.' }] },
  sol: ['170 × 73.0 = 12,410 lb-in'], src: ['tcds', 'phak10'], study: 'arm/2', data: 'verified' });
q({ id: 'WB1-04', g: 'WB1', type: 'numeric', obj: 'Convert a moment to the handbook’s moment index.', assume: 'Fuel 6 lb/gal, arm 48.0 in. Answer to two decimals (the handbook rounds to one: 8.6 is accepted).',
  q: '30 gallons of fuel at 6 lb per gallon, arm 48.0 in. What is the moment index (lb-in ÷ 1,000)?',
  a: { kind: 'num', v: 8.64, tol: 0.05, unit: 'lb-in ÷ 1,000', dp: 2, traps: [{ v: 8640, tol: 1, fb: '8,640 is the moment in lb-in. Divide by 1,000 for the index: 8.64.' }, { v: 0.00864, tol: 0.0001, fb: 'You divided by 1,000 twice: 8,640 lb-in is already 8.64 as an index.' }, { v: 1.44, tol: 0.01, fb: '1.44 uses gallons (30 × 48) instead of pounds.' }] },
  sol: ['30 gal × 6 = 180 lb', '180 × 48.0 = 8,640 lb-in', '÷ 1,000 = 8.64 (the handbook’s sample prints 8.6)'], src: ['s6', 'phak10'], study: 'arm/1', data: 'verified' });
q({ id: 'WB1-05', g: 'WB1', type: 'visual', obj: 'Compare the moment of one load at two stations.', assume: 'Area 1 arm 95, Area 2 arm 123 (worksheet arms).',
  setup: { S: () => S({ seats: { pilot: 170 }, fuelGal: 30 }), view: 'side', panes: WB, hide: HIDE },
  q: 'The same 40 lb bag can go in either baggage area. Click the place where it makes the larger moment.',
  a: { kind: 'pick', on: 'hot', options: AREA_SPOTS.map((s) => ({ ...s, fb: s.id === 'b1' ? 'Area 1’s arm is 95 in: 40 × 95 = 3,800 lb-in, less than in Area 2.' : '' })), right: 'b2' },
  sol: ['Area 1: 40 × 95 = 3,800 lb-in', 'Area 2: 40 × 123 = 4,920 lb-in', 'Same weight; the longer arm makes the larger moment.'], src: ['ws', 'tcds'], study: 'shift/0', data: 'transcribed' });
q({ id: 'WB1-06', g: 'WB1', type: 'visual', obj: 'Place a station in the right baggage area.', assume: 'Area 1 station 82 to 108, Area 2 station 108 to 142 (TCDS 3A12).',
  setup: { S: () => S({ seats: { pilot: 170 }, fuelGal: 30 }), view: 'side', panes: WB, hide: HIDE, ruler: true },
  q: 'A bag’s center is at station 115. Click the baggage area it is in.',
  a: { kind: 'pick', on: 'hot', options: AREA_SPOTS.map((s) => ({ ...s, fb: s.id === 'b1' ? 'Area 1 ends at station 108. 115 is past it.' : '' })), right: 'b2' },
  sol: ['Area 1: station 82 to 108. Area 2: station 108 to 142.', '115 lies between 108 and 142: Area 2, with its 50 lb limit.'], src: ['tcds'], study: 'arm/0', data: 'verified' });

// ============================================================ WB2: worksheet, envelope, limits (9)
const S2NOTE = 'Course airplane record 1,705.0 lb at 40.00 in (moment 68.2). Front seats 37.0, rear 73.0, Area 1 95.0, fuel 48.0 in. Taxi allowance −8 lb at 48.0 in.';
q({ id: 'WB2-01', g: 'WB2', type: 'numeric', obj: 'Total the weight column.', assume: S2NOTE + ' Exact, in lb.',
  setup: { S: s2, view: 'side', panes: WB, hide: HIDE }, q: 'What is the ramp weight of this loading (before the taxi allowance)?',
  a: { kind: 'num', v: 2455, tol: 0.5, unit: 'lb', dp: 0, traps: [{ v: 2447, tol: 0.5, fb: '2,447 lb is the takeoff weight, after the 8 lb taxi allowance. The ramp weight comes before it.' }] },
  sol: ['1,705 + 180 + 140 + 150 + 40 + 240 = 2,455 lb'], src: ['s6', 'course'], study: 'sheet/1', data: 'verified' });
q({ id: 'WB2-02', g: 'WB2', type: 'numeric', obj: 'Total the moment column.', assume: S2NOTE + ' Moment index (lb-in ÷ 1,000), ±0.05.',
  setup: { S: s2, view: 'side', panes: WB, hide: HIDE }, q: 'What is the ramp moment of this loading, as a moment index?',
  a: { kind: 'num', v: 106.31, tol: 0.05, unit: 'lb-in ÷ 1,000', dp: 2, traps: [{ v: 106310, tol: 5, fb: '106,310 is in lb-in. As an index: 106.31.' }, { v: 105.93, tol: 0.05, fb: '105.93 is after the taxi allowance: the takeoff moment.' }] },
  sol: ['68.20 + 11.84 (front) + 10.95 (rear) + 3.80 (Area 1) + 11.52 (fuel) = 106.31'], src: ['s6', 'course', 'ws'], study: 'sheet/1', data: 'transcribed' });
q({ id: 'WB2-03', g: 'WB2', type: 'numeric', obj: 'Compute the takeoff CG.', assume: S2NOTE + ' Inches, ±0.1.',
  setup: { S: s2, view: 'side', panes: WB, hide: HIDE }, q: 'What is the takeoff CG of this loading, in inches aft of the datum?',
  a: { kind: 'num', v: 105926 / 2447, tol: 0.1, unit: 'in', dp: 1, traps: [{ v: 2447 / 105.926, tol: 0.5, fb: 'You divided weight by moment. CG = moment ÷ weight.' }] },
  sol: ['Takeoff: 2,455 − 8 = 2,447 lb; 106,310 − 384 = 105,926 lb-in', 'CG = 105,926 ÷ 2,447 = 43.29 in'], src: ['s6', 'phak10'], study: 'sheet/3', data: 'transcribed' });
q({ id: 'WB2-04', g: 'WB2', type: 'envelope', obj: 'Plot a loading on the CG graph.', assume: 'Takeoff weight 2,447 lb, CG 43.29 in. Tolerance ±0.3 in, ±30 lb.',
  setup: { S: s2, view: 'side', panes: WB, hide: HIDE }, q: 'Plot this takeoff point on the CG graph: 2,447 lb at 43.3 in.',
  a: { kind: 'env', cg: 105926 / 2447, w: 2447, tolCG: 0.3, tolW: 30 },
  sol: ['Across to 43.3 in, up to 2,447 lb.', 'Inside: at 2,447 lb the limits are 40.0 in (forward) and 47.3 in (aft).'], src: ['tcds'], study: 'sheet/1', data: 'verified' });
q({ id: 'WB2-05', g: 'WB2', type: 'envelope', obj: 'Read the forward CG limit at a given weight.', assume: 'Normal category (TCDS 3A12). Tolerance ±0.3 in, ±40 lb.',
  setup: { S: s2, view: 'side', panes: WB, hide: HIDE }, q: 'Click the forward CG limit at 2,400 lb.',
  a: { kind: 'env', cg: 39.5, w: 2400, tolCG: 0.3, tolW: 40, traps: [{ cg: 35, fb: '35.0 in is the forward limit only at 1,950 lb and below.' }, { cg: 41, fb: '41.0 in is the forward limit at 2,550 lb.' }, { cg: 47.3, fb: 'That is the aft limit.' }] },
  sol: ['The forward limit runs straight from 35.0 in at 1,950 lb to 41.0 in at 2,550 lb.', '35.0 + (2,400 − 1,950) × 6.0 ÷ 600 = 39.5 in'], src: ['tcds'], study: 'sheet/1', data: 'verified' });
q({ id: 'WB2-06', g: 'WB2', type: 'numeric', obj: 'Apply the start, taxi and runup allowance.', assume: 'Allowance −8 lb (172S Section 6 sample). Maximum ramp 2,558 lb, takeoff 2,550 lb.',
  q: 'Ramp weight is 2,556 lb. What is the takeoff weight after the start, taxi and runup allowance?',
  a: { kind: 'num', v: 2548, tol: 0.5, unit: 'lb', dp: 0, traps: [{ v: 2564, tol: 0.5, fb: 'The allowance is fuel burned before takeoff: subtract it.' }] },
  sol: ['2,556 − 8 = 2,548 lb', 'Ramp 2,556 is within the 2,558 lb ramp limit, and 2,548 is within the 2,550 lb takeoff limit.'], src: ['s6', 'tcds'], study: 'sheet/1', data: 'verified' });
q({ id: 'WB2-07', g: 'WB2', type: 'visual', obj: 'Find the failed limit when the point is inside.', assume: 'Area 2 limit 50 lb, areas together 120 lb.',
  setup: { S: () => S({ seats: { pilot: 170, front: 150 }, bags: [{ id: 'backpack', lb: 20, at: 'b1' }, { id: 'duffel', lb: 60, at: 'b2' }], fuelGal: 40 }), view: 'side', panes: WB, hide: { checks: true } },
  q: 'Weight and CG are inside the envelope, yet this loading is not allowed. Click the evidence in the worksheet.',
  a: { kind: 'pick', on: 'ev', right: 'row:b2', fb: { 'point:takeoff': 'The point is inside: 43.0 in at 2,337 lb.', 'row:takeoff': '2,337 lb is under 2,550.' } },
  sol: ['Baggage Area 2 holds 60 lb; its limit is 50 lb.', 'The CG (43.0 in) and the weight (2,337 lb) both pass, but every limit must pass.'], src: ['tcds', 's6'], study: 'sheet/7', data: 'verified' });
q({ id: 'WB2-08', g: 'WB2', type: 'written', obj: 'Recognize an overweight loading with a CG inside the range.', assume: 'Normal category, 2,550 lb maximum takeoff weight.',
  q: 'A loading’s takeoff weight is 2,571 lb and its CG is 45.0 in. What is true?',
  a: { kind: 'choice', choices: [{ t: 'It is 21 lb over the maximum takeoff weight: not allowed, even though 45.0 in is within the CG range.', ok: true },
    { t: 'It is allowed: 45.0 in is between the limits.', fb: 'The CG range does not cover weight. Above 2,550 lb the point is above the envelope.' }, { t: 'It is allowed because the ramp limit is 2,558 lb.', fb: '2,571 is over the ramp limit too, and the takeoff limit is 2,550.' },
    { t: 'It is allowed if the extra weight is fuel.', fb: 'The limit is the same whatever the weight is made of.' }] },
  sol: ['2,571 − 2,550 = 21 lb over.', 'Remove 21 lb (and check the CG again), or do not go.'], src: ['tcds'], study: 'sheet/5', data: 'verified' });
q({ id: 'WB2-09', g: 'WB2', type: 'chart', obj: 'Read a moment from the loading graph.', assume: 'Course loading graph drawn from the arms (rear seats 73.0 in). ±0.2.',
  setup: { panes: ['ws', 'lg'], view: 'side', S: s2, hide: HIDE, lg: { st: 'rear', w: 120 } }, q: 'Use the loading graph: what is the moment index of 120 lb in the rear seats?',
  a: { kind: 'num', v: 8.76, tol: 0.2, unit: 'lb-in ÷ 1,000', dp: 2, traps: [{ v: 4.44, tol: 0.2, fb: '4.4 is on the front seats line. Use the rear passengers line.' }] },
  sol: ['From 120 lb on the weight scale, across to the rear passengers line, then down: about 8.8.', 'Check: 120 × 73 = 8,760 lb-in = 8.76.'], src: ['s6', 'tcds'], study: 'arm/1', data: 'verified' });

// ============================================================ WB3: shifting weight, fuel burn, handling (6)
q({ id: 'WB3-01', g: 'WB3', type: 'visual', obj: 'Predict how a weight shift moves the point.', assume: 'Core loading: 2,451 lb at 47.6 in.',
  setup: { S: core, view: 'side', panes: WB, hide: { checks: true }, arrows: true }, q: 'The 50 lb duffel moves from Area 2 to Area 1. Click the arrow that shows where the point goes.',
  a: { kind: 'pick', on: 'ev', right: 'arrow:left', options: [{ id: 'arrow:left', label: 'A' }, { id: 'arrow:right', label: 'B' }, { id: 'arrow:down', label: 'C' }, { id: 'arrow:downleft', label: 'D' }],
    fb: { 'arrow:right': 'Area 1 is forward of Area 2: the CG moves forward (left), not aft.', 'arrow:down': 'The bag stays aboard: the weight does not change, so the point does not move down.', 'arrow:downleft': 'Forward is right, but the weight stays the same: straight left, not down.' } },
  sol: ['Same weight: the point stays at 2,451 lb.', 'Moment drops 50 × 28 = 1,400 lb-in: the CG moves 0.57 in forward, to 47.0 in (inside).'], src: ['phak10'], study: 'shift/0', data: 'transcribed' });
q({ id: 'WB3-02', g: 'WB3', type: 'numeric', obj: 'Use the weight-shift formula.', assume: 'Total weight 2,451 lb. Inches, two decimals, ±0.02.',
  q: 'Total weight 2,451 lb. A 50 lb bag moves 28 in forward. How far does the CG move, in inches?',
  a: { kind: 'num', v: (50 * 28) / 2451, tol: 0.02, unit: 'in', dp: 2, traps: [{ v: (2451 * 28) / 50, tol: 5, fb: 'Upside down: CG change = weight moved × distance ÷ total weight.' }, { v: 28, tol: 0.5, fb: '28 in is how far the bag moves; the CG moves much less.' }] },
  sol: ['ΔCG = 50 × 28 ÷ 2,451 = 0.57 in (forward)'], src: ['phak10'], study: 'shift/1', data: 'verified' });
q({ id: 'WB3-03', g: 'WB3', type: 'written', obj: 'Choose a correction for an aft CG.', assume: 'Core loading: 2,451 lb, CG 47.6 in, aft limit 47.3. All three people fly.',
  setup: { S: core, view: 'side', panes: WB, hide: { checks: true } }, q: 'The CG is 0.3 in aft of the limit and all three people must fly. Which change fixes it?',
  a: { kind: 'choice', choices: [{ t: 'Move the 50 lb duffel from Area 2 to Area 1.', ok: true }, { t: 'Move the 30 lb backpack from Area 1 to Area 2.', fb: 'That moves the CG further aft, and Area 2 would hold 80 lb (limit 50).' },
    { t: 'Add 10 gallons of fuel.', fb: 'Fuel’s arm (48.0) is aft of 47.6: adding it moves the CG slightly aft.' }, { t: 'Put 20 lb of tools in Area 2.', fb: 'Weight in Area 2 moves the CG aft.' }] },
  sol: ['Duffel to Area 1: −1,400 lb-in, CG 47.0 in, weight unchanged: every check passes.'], src: ['phak10', 'ws'], study: 'shift/0', data: 'transcribed' });
q({ id: 'WB3-04', g: 'WB3', type: 'envelope', obj: 'Plot the landing point after fuel burn.', assume: 'Takeoff 2,387 lb at 41.70 in; 25.5 gal used (153 lb at 48.0 in). ±0.3 in, ±30 lb.',
  setup: { S: () => S({ seats: { pilot: 170, front: 170 }, bags: [{ id: 'carryon', lb: 50, at: 'b1' }], fuelGal: 50 }), view: 'side', panes: WB, hide: { totals: true, checks: true } },
  q: 'After 3 hours at 8.5 gal per hour, where is the landing point? The takeoff point is shown. Click it on the graph.',
  a: { kind: 'env', cg: 92202 / 2234, w: 2234, tolCG: 0.3, tolW: 30, traps: [{ cg: 99546 / 2387, w: 2387, fb: 'That is the takeoff point. 153 lb of fuel is gone by landing.' }] },
  sol: ['Fuel used: 3 × 8.5 = 25.5 gal × 6 = 153 lb, moment 153 × 48 = 7,344 lb-in.', 'Landing: 2,387 − 153 = 2,234 lb; 99,546 − 7,344 = 92,202 lb-in; CG = 41.27 in.', 'Lower and a little forward: still inside.'], src: ['tcds', 's6'], study: 'shift/4', data: 'transcribed' });
q({ id: 'WB3-05', g: 'WB3', type: 'numeric', obj: 'Recompute the CG after removing weight.', assume: 'Area 1 arm 95.0. Inches, ±0.05.',
  q: 'A loading is 2,580 lb with its CG at 44.0 in. You take 30 lb out of Baggage Area 1 (arm 95). What is the new CG?',
  a: { kind: 'num', v: (2580 * 44 - 30 * 95) / 2550, tol: 0.05, unit: 'in', dp: 2, traps: [{ v: (2580 * 44 - 30 * 95) / 2580, tol: 0.02, fb: 'Divide by the new weight, 2,550 lb, not the old one.' }, { v: 44, tol: 0.01, fb: 'Removing a load aft of the CG moves the CG forward.' }] },
  sol: ['Old moment: 2,580 × 44.0 = 113,520 lb-in', 'Removed: 30 × 95 = 2,850 lb-in', 'New: 110,670 ÷ 2,550 = 43.40 in'], src: ['phak10', 'ws'], study: 'shift/3', data: 'transcribed' });
q({ id: 'WB3-06', g: 'WB3', type: 'written', obj: 'Name the handling effects of an aft CG.', assume: 'PHAK chapter 10.',
  q: 'What happens to handling as the CG moves aft?',
  a: { kind: 'choice', choices: [{ t: 'Pitch stability and stall/spin recovery get worse, and elevator forces get lighter.', ok: true }, { t: 'The nose gets heavy and the flare gets harder.', fb: 'That is a forward CG.' },
    { t: 'The stall speed rises.', fb: 'A forward CG raises the stall speed.' }, { t: 'Nothing changes as long as the weight is legal.', fb: 'Handling changes across the envelope and beyond it.' }] },
  sol: ['PHAK p. 10-3: an aft CG has "a serious effect upon longitudinal stability", reduces the "capability to recover from stalls and spins", and gives "very light control forces".'], src: ['phak10'], study: 'shift/5', data: 'verified' });

// ============================================================ WB4: pressure and density altitude (7)
q({ id: 'WB4-01', g: 'WB4', type: 'written', obj: 'Define pressure and density altitude.', assume: 'PHAK chapter 11.',
  q: 'Which pair of definitions is right?',
  a: { kind: 'choice', choices: [{ t: 'Pressure altitude: height above the standard datum plane (29.92 inHg). Density altitude: pressure altitude corrected for nonstandard temperature.', ok: true },
    { t: 'Pressure altitude: field elevation. Density altitude: pressure altitude corrected for humidity.', fb: 'Field elevation ignores the day’s pressure; density altitude corrects for temperature.' },
    { t: 'Pressure altitude: altitude above the ground. Density altitude: altitude above sea level.', fb: 'Those are height above ground and true altitude.' },
    { t: 'They are the same on a standard day, so either can enter a chart.', fb: 'Equal on a standard day, but a chart says which one it wants.' }] },
  sol: ['PHAK p. 11-3: "Pressure altitude is the height above the standard datum plane (SDP)." "Density altitude is pressure altitude corrected for nonstandard temperature."'], src: ['phak11'], study: 'air/0', data: 'verified' });
q({ id: 'WB4-02', g: 'WB4', type: 'numeric', obj: 'Compute pressure altitude from elevation and altimeter setting.', assume: '1 inHg ≈ 1,000 ft. Feet, ±10.',
  setup: { P: { elev: 5000, altim: 30.12, oat: 30 }, panes: ['cond', 'da'], view: 'exterior', hide: { readouts: true } }, q: 'Field elevation 5,000 ft, altimeter setting 30.12. What is the pressure altitude?',
  a: { kind: 'num', v: 4800, tol: 10, unit: 'ft', dp: 0, traps: [{ v: 5200, tol: 10, fb: 'Sign: a setting above 29.92 means higher pressure, so the pressure altitude is lower than the elevation.' }] },
  sol: ['5,000 + (29.92 − 30.12) × 1,000 = 5,000 − 200 = 4,800 ft'], src: ['phak11', 'isa'], study: 'air/2', data: 'verified' });
q({ id: 'WB4-03', g: 'WB4', type: 'numeric', obj: 'Find the standard temperature at a pressure altitude.', assume: '15 °C at sea level, 2 °C per 1,000 ft. °C, ±0.5.',
  q: 'What is the standard temperature at a pressure altitude of 4,800 ft?',
  a: { kind: 'num', v: 5.4, tol: 0.5, unit: '°C', dp: 1, traps: [{ v: 24.6, tol: 0.5, fb: '24.6 is how far 30 °C is above standard; the question asks for standard itself.' }] },
  sol: ['15 − 2 × 4.8 = 5.4 °C'], src: ['isa'], study: 'air/1', data: 'verified' });
q({ id: 'WB4-04', g: 'WB4', type: 'chart', obj: 'Read density altitude from a chart.', assume: 'Course density altitude chart (computed from the standard atmosphere). Feet, ±200.',
  setup: { P: { elev: 4800, altim: 29.92, oat: 30 }, panes: ['cond', 'da'], view: 'exterior', hide: { readouts: true, trace: true } }, q: 'Pressure altitude 4,800 ft, 30 °C. Using the chart, what is the density altitude?',
  a: { kind: 'num', v: 7560, tol: 200, unit: 'ft', dp: 0, traps: [{ v: 4800, tol: 50, fb: '4,800 ft is the pressure altitude; 30 °C is far above standard, so density altitude is higher.' }] },
  sol: ['Up from 30 °C to the 4,800 ft line (just under the 5,000 ft line), then across: about 7,560 ft.', 'The rule of thumb (120 ft per °C above standard) gives 4,800 + 120 × 24.6 = 7,750 ft, also within tolerance.'], src: ['isa', 'phak11'], study: 'air/1', data: 'verified' });
q({ id: 'WB4-05', g: 'WB4', type: 'visual', obj: 'Name the inputs of the 172S takeoff table.', assume: 'Select both.',
  setup: { P: { elev: 5000, altim: 30.12, oat: 30 }, panes: ['cond', 'rwy'], view: 'exterior', hide: { readouts: false, markers: true } }, q: 'On the conditions card, click the two values you enter the 172S takeoff table with.',
  a: { kind: 'pick', on: 'cond', multi: true, right: ['cond:pa', 'cond:oat'], options: [{ id: 'cond:elev' }, { id: 'cond:altim' }, { id: 'cond:pa' }, { id: 'cond:oat' }, { id: 'cond:isa' }, { id: 'cond:da' }],
    fb: { 'cond:da': 'The table has no density altitude axis: entering with it counts the temperature twice.', 'cond:elev': 'Use pressure altitude, not the elevation.', 'cond:altim': 'The setting is used to find pressure altitude; it is not a table axis.', 'cond:isa': 'Standard temperature is for density altitude; the table uses the real temperature.' } },
  sol: ['Rows: pressure altitude. Columns: outside air temperature (°C).'], src: ['perf'], study: 'air/4', data: 'transcribed' });
q({ id: 'WB4-06', g: 'WB4', type: 'chart', obj: 'Read the effect of temperature from the table.', assume: '2,550 lb table. Feet, exact.',
  setup: { P: { elev: 2000, altim: 29.92, oat: 10, kind: 'takeoff' }, panes: ['table', 'rwy'], view: 'exterior', hide: { trace: true, markers: true } }, q: 'At 2,000 ft pressure altitude, how much longer is the total distance to clear 50 ft at 30 °C than at 10 °C?',
  a: { kind: 'num', v: 300, tol: 0.5, unit: 'ft', dp: 0, traps: [{ v: 175, tol: 0.5, fb: '175 ft is the ground roll difference (1,285 − 1,110). The question asks for the total to clear 50 ft.', cells: [[2, 1, 0], [2, 3, 0]] }], tab: 'to2550', cells: [[2, 1, 1], [2, 3, 1]] },
  sol: ['2,000 ft row: 1,890 ft at 10 °C, 2,190 ft at 30 °C.', '2,190 − 1,890 = 300 ft'], src: ['perf'], study: 'takeoff/7', data: 'transcribed' });
q({ id: 'WB4-07', g: 'WB4', type: 'written', obj: 'Combine the factors that raise density altitude.', assume: 'PHAK chapter 11.',
  q: 'Which combination gives the highest density altitude?',
  a: { kind: 'choice', choices: [{ t: 'High elevation, high temperature, high humidity.', ok: true }, { t: 'High elevation, low temperature, low humidity.', fb: 'Cold, dry air is dense.' },
    { t: 'Low elevation, high temperature, low humidity.', fb: 'Hot helps, but elevation counts most and humid air is less dense than dry.' }, { t: 'High elevation, high temperature, low humidity.', fb: 'Close: humid air is less dense still (PHAK p. 11-5).' }] },
  sol: ['PHAK p. 11-5: density falls with altitude and with temperature, and moist air is lighter than dry air.'], src: ['phak11'], study: 'air/5', data: 'verified' });

// ============================================================ WB5: takeoff (8)
const TO = { P: { elev: 3000, altim: 29.92, oat: 20, kind: 'takeoff', rwy: 3200 }, panes: ['table', 'rwy'], view: 'exterior', hide: { trace: true, markers: true } };
q({ id: 'WB5-01', g: 'WB5', type: 'written', obj: 'Choose the takeoff table for a weight.', assume: 'Tables at 2,550, 2,400 and 2,200 lb.',
  q: 'Takeoff weight is 2,451 lb. Which table do you use?',
  a: { kind: 'choice', choices: [{ t: 'The 2,550 lb table: the one at or above the weight.', ok: true }, { t: 'The 2,400 lb table: it is the closest.', fb: 'The closest lighter table gives distances that are too short for 2,451 lb.' },
    { t: 'The 2,200 lb table, then add 10%.', fb: 'There is no such rule; use the table at or above your weight.' }, { t: 'Any of them: weight does not change the distance much.', fb: 'PHAK p. 11-15: 10% more weight gives at least 21% more takeoff distance.' }] },
  sol: ['2,451 lb is between 2,400 and 2,550: use 2,550, never a lighter table.'], src: ['perf', 'phak11'], study: 'takeoff/0', data: 'transcribed' });
q({ id: 'WB5-02', g: 'WB5', type: 'chart', obj: 'Read the takeoff ground roll.', assume: '2,550 lb table.',
  setup: TO, q: '2,550 lb, pressure altitude 3,000 ft, 20 °C. Click the ground roll in the table.',
  a: { kind: 'cell', tab: 'to2550', i: 3, j: 2, c: 0, fb: { tot: 'That is the total to clear 50 ft; the ground roll is the left number of the pair.', row: 'Wrong row: find 3,000 ft.', col: 'Wrong column: find 20 °C.' } },
  sol: ['Row 3,000 ft, column 20 °C, ground roll: 1,310 ft.'], src: ['perf'], study: 'takeoff/1', data: 'transcribed' });
q({ id: 'WB5-03', g: 'WB5', type: 'chart', obj: 'Read the total distance to clear 50 ft.', assume: '2,550 lb table.',
  setup: TO, q: 'Same conditions (3,000 ft, 20 °C). Click the total distance to clear a 50 ft obstacle.',
  a: { kind: 'cell', tab: 'to2550', i: 3, j: 2, c: 1, fb: { gr: 'That is the ground roll: it ends at lift-off, not at 50 ft.', row: 'Wrong row: find 3,000 ft.', col: 'Wrong column: find 20 °C.' } },
  sol: ['Row 3,000 ft, column 20 °C, 50 ft: 2,240 ft.'], src: ['perf'], study: 'takeoff/1', data: 'transcribed' });
q({ id: 'WB5-04', g: 'WB5', type: 'numeric', obj: 'Interpolate in two directions.', assume: '2,550 lb table, straight-line interpolation. Feet, ±15.',
  setup: { ...TO, P: { elev: 2500, altim: 29.92, oat: 25, kind: 'takeoff', rwy: 3200 } }, q: 'Pressure altitude 2,500 ft, 25 °C. What is the total distance to clear 50 ft?',
  a: { kind: 'num', v: 2221.25, tol: 15, unit: 'ft', dp: 0, tab: 'to2550', traps: [{ v: 1300, tol: 15, fb: '1,300 ft is the interpolated ground roll. The question asks for the total to clear 50 ft: the right-hand number of each pair.', cells: [[2, 2, 0], [2, 3, 0], [3, 2, 0], [3, 3, 0]] }, { v: 2330, tol: 1, fb: '2,330 is the 3,000 ft row only; 2,500 ft is halfway between the rows.', cells: [[3, 2, 1], [3, 3, 1]] }, { v: 2112.5, tol: 1, fb: '2,112.5 is the 2,000 ft row only; interpolate between the rows too.', cells: [[2, 2, 1], [2, 3, 1]] }], cells: [[2, 2, 1], [2, 3, 1], [3, 2, 1], [3, 3, 1]] },
  sol: ['2,000 ft: halfway from 2,035 to 2,190 = 2,112.5', '3,000 ft: halfway from 2,240 to 2,420 = 2,330', '2,500 ft: halfway = 2,221 ft'], src: ['perf'], study: 'takeoff/2', data: 'transcribed' });
q({ id: 'WB5-05', g: 'WB5', type: 'numeric', obj: 'Apply the headwind correction.', assume: 'Table note: −10% for each 9 kt of headwind. Feet, ±10.',
  q: 'The table gives 2,240 ft to clear 50 ft. The headwind is 9 kt. What is the corrected distance?',
  a: { kind: 'num', v: 2016, tol: 10, unit: 'ft', dp: 0, traps: [{ v: 2464, tol: 10, fb: 'Headwind shortens the distance: subtract 10%.' }] },
  sol: ['9 kt is one step of 10%: 2,240 × 0.90 = 2,016 ft'], src: ['notes'], study: 'takeoff/5', data: 'transcribed' });
q({ id: 'WB5-06', g: 'WB5', type: 'numeric', obj: 'Apply the tailwind correction.', assume: 'Table note: +10% for each 2 kt of tailwind (up to 10 kt). Feet, ±10.',
  q: 'The table gives 1,890 ft to clear 50 ft. The tailwind is 4 kt. What is the corrected distance?',
  a: { kind: 'num', v: 2268, tol: 10, unit: 'ft', dp: 0, traps: [{ v: 2079, tol: 10, fb: 'That is +10% for 4 kt; the note is 10% for each 2 kt: +20%.' }, { v: 1701, tol: 10, fb: 'A tailwind lengthens the takeoff.' }] },
  sol: ['4 kt = two steps of 2 kt = +20%', '1,890 × 1.20 = 2,268 ft'], src: ['notes'], study: 'takeoff/5', data: 'transcribed' });
q({ id: 'WB5-07', g: 'WB5', type: 'numeric', obj: 'Apply the grass runway correction.', assume: 'Table note: add 15% of the ground roll. No wind. Feet, ±10.',
  q: 'The table gives a ground roll of 1,110 ft and 1,890 ft to clear 50 ft. The runway is dry grass. What is the total to clear 50 ft?',
  a: { kind: 'num', v: 2056.5, tol: 10, unit: 'ft', dp: 0, traps: [{ v: 2173.5, tol: 10, fb: 'You added 15% of the total; the note says 15% of the ground roll.' }, { v: 1276.5, tol: 10, fb: 'That is the corrected ground roll; the question asks for the total to clear 50 ft.' }] },
  sol: ['15% of 1,110 = 166.5 ft', '1,890 + 166.5 = 2,057 ft'], src: ['notes'], study: 'takeoff/5', data: 'transcribed' });
q({ id: 'WB5-08', g: 'WB5', type: 'visual', obj: 'Decide go or no-go with a planning margin.', assume: 'Runway 2,800 ft, 50 ft trees at the end, corrected total 2,057 ft, personal margin 50%.',
  setup: { P: { elev: 2000, altim: 29.92, oat: 10, kind: 'takeoff', rwy: 2800, grass: true, margin: 0.5 }, panes: ['table', 'rwy'], view: 'exterior', hide: { markers: true }, rwyMarks: true },
  q: 'The runway picture shows four marks. Click the one that decides whether this takeoff is a go.',
  a: { kind: 'pick', on: 'ev', right: 'mark:C', options: [{ id: 'mark:A', label: 'A' }, { id: 'mark:B', label: 'B' }, { id: 'mark:C', label: 'C' }, { id: 'mark:D', label: 'D' }],
    fb: { 'mark:A': 'A is the ground roll: the trees make the 50 ft distance count.', 'mark:B': 'B is the total to clear 50 ft, from the chart: it fits, but leaves no margin.', 'mark:D': 'D is the runway’s end: it is what you compare against.' } },
  sol: ['A: ground roll 1,277 ft. B: total to clear 50 ft, 2,057 ft. C: with the 50% margin, 3,085 ft. D: end of the runway, 2,800 ft.', 'C is past D: no-go by your own minimum.'], src: ['notes', 'phak11', 'course'], study: 'takeoff/6', data: 'transcribed' });

// ============================================================ WB6: landing (5)
const LD = { P: { elev: 4000, altim: 29.92, oat: 20, kind: 'landing', rwy: 2600 }, panes: ['table', 'rwy'], view: 'exterior', hide: { trace: true, markers: true } };
q({ id: 'WB6-01', g: 'WB6', type: 'chart', obj: 'Read the landing ground roll.', assume: '2,550 lb landing table.',
  setup: LD, q: 'Landing: pressure altitude 4,000 ft, 20 °C. Click the ground roll.',
  a: { kind: 'cell', tab: 'ld2550', i: 4, j: 2, c: 0, fb: { tot: 'That is the total from 50 ft; the ground roll is the left number.', row: 'Wrong row: find 4,000 ft.', col: 'Wrong column: find 20 °C.' } },
  sol: ['Row 4,000 ft, column 20 °C, ground roll: 675 ft.'], src: ['perf'], study: 'landing/0', data: 'transcribed' });
q({ id: 'WB6-02', g: 'WB6', type: 'chart', obj: 'Read the landing distance from 50 ft.', assume: '2,550 lb landing table.',
  setup: LD, q: 'Same conditions. Click the total distance from 50 ft.',
  a: { kind: 'cell', tab: 'ld2550', i: 4, j: 2, c: 1, fb: { gr: 'That is the ground roll, from touchdown only.', row: 'Wrong row: find 4,000 ft.', col: 'Wrong column: find 20 °C.' } },
  sol: ['Row 4,000 ft, column 20 °C, total: 1,495 ft.'], src: ['perf'], study: 'landing/0', data: 'transcribed' });
q({ id: 'WB6-03', g: 'WB6', type: 'numeric', obj: 'Apply a headwind correction to a landing.', assume: 'Table note: −10% for each 9 kt. Feet, ±10.',
  q: 'The landing table gives 1,495 ft from 50 ft. The headwind is 18 kt. What is the corrected distance?',
  a: { kind: 'num', v: 1196, tol: 10, unit: 'ft', dp: 0, traps: [{ v: 1345.5, tol: 10, fb: 'That is 10%; 18 kt is two steps of 9 kt: 20%.' }] },
  sol: ['18 ÷ 9 = 2 steps: −20%', '1,495 × 0.80 = 1,196 ft'], src: ['notes'], study: 'landing/1', data: 'transcribed' });
q({ id: 'WB6-04', g: 'WB6', type: 'numeric', obj: 'Apply the grass correction to a landing.', assume: 'Table note: add 45% of the ground roll. Feet, ±10.',
  q: 'Landing table: ground roll 675 ft, 1,495 ft from 50 ft. Dry grass runway, no wind. Corrected total from 50 ft?',
  a: { kind: 'num', v: 1798.75, tol: 10, unit: 'ft', dp: 0, traps: [{ v: 2167.75, tol: 10, fb: 'You took 45% of the total; the note says 45% of the ground roll.' }, { v: 1596.25, tol: 10, fb: 'That is the takeoff note (15%); for landing it is 45%.' }] },
  sol: ['0.45 × 675 = 303.75 ft', '1,495 + 304 = 1,799 ft'], src: ['notes'], study: 'landing/0', data: 'transcribed' });
q({ id: 'WB6-05', g: 'WB6', type: 'written', obj: 'Say what a published landing distance includes.', assume: '172S landing table conditions.',
  q: 'What does the landing table’s total distance represent?',
  a: { kind: 'choice', choices: [{ t: 'From 50 ft over the threshold to a stop, with the handbook’s technique and conditions, and no margin.', ok: true },
    { t: 'From the threshold to a stop, with a safety margin included.', fb: 'It starts 50 ft up and has no margin.' }, { t: 'The ground roll plus 50 ft.', fb: 'The air distance is hundreds of feet.' },
    { t: 'The shortest runway the FAA allows for this airplane.', fb: 'The FAA sets no runway length for a private 172S flight; the pilot must know the data (14 CFR 91.103).' }] },
  sol: ['Conditions: flaps 30°, power off, maximum braking, paved, level, dry runway, zero wind, 61 KIAS at 50 ft.', 'Chart data come from a new airplane (PHAK p. 11-19); any margin is yours.'], src: ['perf', 'phak11', 'cfr103'], study: 'landing/3', data: 'transcribed' });

// ============================================================ WB7: climb and cruise (5)
q({ id: 'WB7-01', g: 'WB7', type: 'chart', obj: 'Read the maximum rate of climb.', assume: '2,550 lb climb table. fpm, exact.',
  setup: { panes: ['climbtab', 'climb'], view: 'exterior', climb: [], hide: { readouts: true } }, q: 'From the climb table: 4,000 ft pressure altitude, 20 °C. What is the maximum rate of climb, in fpm?',
  a: { kind: 'num', v: 555, tol: 0.5, unit: 'fpm', dp: 0, traps: [{ v: 620, tol: 0.5, fb: '620 fpm is the 0 °C column.' }, { v: 625, tol: 0.5, fb: '625 fpm is the 2,000 ft row.' }] },
  sol: ['Row 4,000 ft, column 20 °C: 555 fpm at 73 KIAS.'], src: ['perf'], study: 'climb/1', data: 'transcribed' });
q({ id: 'WB7-02', g: 'WB7', type: 'numeric', obj: 'Convert a rate of climb to a gradient.', assume: 'Gradient = fpm × 60 ÷ groundspeed. ft/NM, ±5.',
  setup: { panes: ['climbtab', 'climb'], view: 'exterior', climb: [{ fpm: 555, gs: 63, name: 'Climb', cls: '' }], hide: { readouts: true } }, q: '555 fpm at a groundspeed of 63 kt. What is the climb gradient, in feet per nautical mile?',
  a: { kind: 'num', v: (555 * 60) / 63, tol: 5, unit: 'ft/NM', dp: 0, traps: [{ v: 555 / 63, tol: 0.5, fb: 'That is feet per minute ÷ knots: multiply by 60 to make the minutes and hours match.' }] },
  sol: ['555 × 60 = 33,300 ft per hour', '÷ 63 NM per hour = 529 ft per NM'], src: ['phak11'], study: 'climb/0', data: 'verified' });
q({ id: 'WB7-03', g: 'WB7', type: 'chart', obj: 'Find climb distance by subtraction.', assume: 'Time, fuel and distance to climb (from sea level), standard temperature, no wind. NM, exact.',
  setup: { panes: ['tfd', 'climb'], view: 'exterior', climb: [] }, q: 'Climbing from 2,000 ft to 6,000 ft, how many nautical miles does the climb cover?',
  a: { kind: 'num', v: 9, tol: 0.5, unit: 'NM', dp: 0, traps: [{ v: 13, tol: 0.5, fb: '13 NM is from sea level. Subtract the 2,000 ft row.' }] },
  sol: ['6,000 ft: 13 NM. 2,000 ft: 4 NM.', '13 − 4 = 9 NM'], src: ['perf'], study: 'climb/2', data: 'transcribed' });
q({ id: 'WB7-04', g: 'WB7', type: 'numeric', obj: 'Fuel for a cruise leg with wind.', assume: 'Cruise table: 6,000 ft, 2,500 RPM, standard temperature: 114 KTAS, 9.0 gph. Gallons, ±0.2.',
  setup: { panes: ['cruise', 'climb'], view: 'exterior', climb: [] }, q: 'A 120 NM leg at 6,000 ft, 2,500 RPM (114 KTAS, 9.0 gph), with a 14 kt headwind. How much fuel does the leg take?',
  a: { kind: 'num', v: 10.8, tol: 0.2, unit: 'gal', dp: 1, traps: [{ v: (120 / 114) * 9, tol: 0.1, fb: 'That ignores the headwind: groundspeed is 100 kt, not 114.' }, { v: (120 / 128) * 9, tol: 0.1, fb: 'A headwind slows you down: 114 − 14 = 100 kt.' }] },
  sol: ['Groundspeed 114 − 14 = 100 kt', 'Time 120 ÷ 100 = 1.2 h', 'Fuel 1.2 × 9.0 = 10.8 gal'], src: ['perf'], study: 'climb/4', data: 'transcribed' });
q({ id: 'WB7-05', g: 'WB7', type: 'written', obj: 'Tell range from endurance.', assume: 'PHAK chapter 11.',
  q: 'A strong headwind for the whole flight. Which is true?',
  a: { kind: 'choice', choices: [{ t: 'Range drops; endurance stays the same.', ok: true }, { t: 'Endurance drops; range stays the same.', fb: 'Endurance is time aloft: the same fuel flow gives the same hours.' },
    { t: 'Both drop by the same share.', fb: 'Only the distance over the ground changes.' }, { t: 'Neither changes: wind does not affect fuel flow.', fb: 'Fuel flow is the same, but the miles you cover in each hour are fewer.' }] },
  sol: ['PHAK p. 11-9: "Range involves consideration of flying distance, while endurance involves consideration of flying time."'], src: ['phak11'], study: 'climb/5', data: 'verified' });

// ============================================================ WB8: the decision (4)
q({ id: 'WB8-01', g: 'WB8', type: 'written', obj: 'Find the limiting factor of a departure.', assume: 'Core loading; the runway is long enough.',
  setup: { S: core, view: 'side', panes: WB, hide: { checks: true } }, q: 'Takeoff weight 2,451 lb, CG 47.6 in, and the runway is long. What limits this departure?',
  a: { kind: 'choice', choices: [{ t: 'The CG: it is aft of the 47.3 in limit.', ok: true }, { t: 'The weight.', fb: '2,451 lb is under 2,550.' }, { t: 'The runway.', fb: 'The runway is long enough here.' }, { t: 'Baggage Area 2.', fb: 'Area 2 holds 50 lb: exactly its limit, which is allowed.' }] },
  sol: ['47.6 − 47.3 = 0.3 in aft of the limit. Fix: move the duffel to Area 1 (47.0 in).'], src: ['tcds', 'ws'], study: 'decide/0', data: 'transcribed' });
q({ id: 'WB8-02', g: 'WB8', type: 'envelope', obj: 'Verify a fix by plotting it.', assume: 'Duffel (50 lb) moved from Area 2 to Area 1: 2,451 lb, 115,258 lb-in. ±0.3 in, ±30 lb.',
  setup: { S: fixed, view: 'side', panes: WB, hide: { point: true, totals: true, checks: true } }, q: 'The duffel is now in Area 1. Plot the new takeoff point.',
  a: { kind: 'env', cg: 115258 / 2451, w: 2451, tolCG: 0.3, tolW: 30, traps: [{ cg: 116658 / 2451, w: 2451, fb: 'That is the old point (47.6 in). The moment dropped by 1,400 lb-in.' }] },
  sol: ['Moment: 116,658 − 1,400 = 115,258 lb-in', 'CG: 115,258 ÷ 2,451 = 47.02 in, at the same 2,451 lb: inside.'], src: ['tcds', 'ws'], study: 'decide/2', data: 'transcribed' });
q({ id: 'WB8-03', g: 'WB8', type: 'written', obj: 'Weigh fuel removal against the fuel rule.', assume: 'Day VFR, 14 CFR 91.151.',
  q: 'You are 40 lb over the maximum weight and plan to leave 7 gallons of fuel behind. What else must you check?',
  a: { kind: 'choice', choices: [{ t: 'That the fuel left still reaches the first point of intended landing plus 30 minutes at normal cruise, and the CG with less fuel.', ok: true },
    { t: 'Nothing: removing fuel only helps.', fb: 'It changes the fuel you have and the CG.' }, { t: 'That you keep at least 45 minutes of reserve.', fb: '45 minutes is the night rule; day VFR is 30.' }, { t: 'That the tanks stay at least half full.', fb: 'There is no such rule; the requirement is the trip plus the reserve.' }] },
  sol: ['14 CFR 91.151(a)(1): day VFR needs enough fuel to the first point of intended landing and at normal cruising speed for at least 30 minutes more.', 'Then recompute the CG: fuel at 48.0 in moves it.'], src: ['cfr151'], study: 'decide/1', data: 'verified' });
q({ id: 'WB8-04', g: 'WB8', type: 'written', obj: 'Recognize when the chart cannot answer.', assume: '2,550 lb takeoff table: 0 to 8,000 ft, 0 to 40 °C.',
  setup: { P: { elev: 4500, altim: 29.82, oat: 45, kind: 'takeoff', rwy: 3800 }, panes: ['table', 'rwy'], view: 'exterior', hide: { trace: true, markers: true } },
  q: 'It is 45 °C at the field. What does the 172S takeoff table tell you?',
  a: { kind: 'choice', choices: [{ t: 'Nothing: 45 °C is beyond the table. Do not extrapolate; without data, do not plan the takeoff.', ok: true }, { t: 'Use the 40 °C column: it is close enough.', fb: 'That underestimates the distance.' },
    { t: 'Add the same step as from 30 to 40 °C.', fb: 'That is extrapolation: a guess at performance nobody measured.' }, { t: 'Use density altitude instead of temperature.', fb: 'The table has no density altitude axis.' }] },
  sol: ['The table stops at 40 °C. Past its edge there is no data: wait for cooler air or find data that covers the day.'], src: ['perf', 'phak11'], study: 'decide/7', data: 'transcribed' });

export const GROUPS = { WB1: 'Datum, arm and moment', WB2: 'Worksheet and envelope', WB3: 'Shifting weight', WB4: 'Pressure and density altitude', WB5: 'Takeoff distance', WB6: 'Landing distance', WB7: 'Climb and cruise', WB8: 'The departure decision' };
export const COUNTS = { WB1: 6, WB2: 9, WB3: 6, WB4: 7, WB5: 8, WB6: 5, WB7: 5, WB8: 4 };
export const question = (id) => BANK.find((x) => x.id === id);
