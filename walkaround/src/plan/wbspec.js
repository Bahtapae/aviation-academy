// The weight and balance worksheet as a chain of graded fields (see grade.js). Used by Step 7 and by the tests.
// Each field computes its expected value from the fields before it, so a student's own earlier numbers carry forward.
import { checkEnvelope } from './calc.js';
import { wbRows } from './expect.js';

const L = { moment: 'wb-learn-moment', cg: 'wb-learn-cg', limits: 'wb-learn-limits', fuel: 'wb-learn-fuel', landing: 'wb-learn-landing' };
export const WB_LESSONS = L;

/** fields for one loading. ctx: { ac, load, burnGal } */
export function wbSpec(ac, load) {
  const rows = wbRows(ac, load), fields = [], lbg = ac.lbPerGal, mainArm = ac.stations.fuelMain.arm;
  for (const r of rows) {
    const w = 'w_' + r.id, m = 'm_' + r.id;
    if (r.id === 'empty') {
      fields.push({ id: w, label: 'Empty weight', given: true, kind: 'weight', compute: () => r.weight });
      fields.push({ id: m, label: 'Empty moment', given: true, kind: 'momentTotal', compute: () => r.moment });
      continue;
    }
    if (r.fuel) fields.push({ id: w, label: `${r.name}: weight of ${r.gal} gal`, kind: 'weight', lesson: L.fuel, compute: () => r.gal * lbg,
      causes: [{ id: 'gal-as-lb', text: 'That is the number of gallons. Fuel goes in the table as pounds: gallons × 6 lb.', compute: () => r.gal },
               { id: 'wrong-lb-per-gal', text: `Avgas weighs ${lbg} lb per gallon (the standard weight the PHAK gives).`, compute: () => r.gal * 7, tol: 0.5 }] });
    else fields.push({ id: w, label: `${r.name}: weight`, given: true, kind: 'weight', compute: () => r.weight });
    fields.push({ id: m, label: `${r.name}: moment`, kind: 'moment', lesson: L.moment, compute: (v) => v[w] * r.arm,
      causes: [
        { id: 'index', text: 'You wrote the moment divided by 100 (the FAA tables print moment/100). This worksheet uses full pound-inches: multiply by 100.', compute: (v) => (v[w] * r.arm) / 100, tol: 1 },
        { id: 'arm-as-moment', text: 'That is the arm. The moment is weight × arm.', compute: () => r.arm, tol: 0.5 },
        { id: 'divided', text: 'You divided. The moment is weight × arm, not weight ÷ arm.', compute: (v) => v[w] / r.arm, tol: 0.5 },
        ...Object.entries(ac.stations).filter(([, s]) => s.arm !== r.arm).map(([k, s]) => ({ id: 'arm-' + k, text: `That used the arm of the ${s.name.toLowerCase()} (${s.arm} in). This row’s arm is ${r.arm} in.`, compute: (v) => v[w] * s.arm })),
      ] });
  }
  const ws = rows.map((r) => 'w_' + r.id), ms = rows.map((r) => 'm_' + r.id), sum = (v, ks) => ks.reduce((s, k) => s + v[k], 0);
  const leftOut = (ks, what) => rows.map((r, i) => ({ id: 'left-out-' + r.id, text: `The total leaves out the ${r.name.toLowerCase()} ${what}. Add every row.`, compute: (v) => sum(v, ks) - v[ks[i]] }));
  fields.push({ id: 'w_total', label: 'Total weight at takeoff', kind: 'weight', lesson: L.cg, compute: (v) => sum(v, ws), causes: leftOut(ws, 'weight') });
  fields.push({ id: 'm_total', label: 'Total moment at takeoff', kind: 'momentTotal', lesson: L.cg, compute: (v) => sum(v, ms), causes: [{ id: 'index', text: 'That is the total divided by 100. Keep full pound-inches.', compute: (v) => sum(v, ms) / 100, tol: 5 }, ...leftOut(ms, 'moment')] });
  fields.push({ id: 'cg', label: 'CG at takeoff', kind: 'cg', lesson: L.cg, compute: (v) => v.m_total / v.w_total,
    causes: [{ id: 'index', text: 'That is the CG divided by 100 (a moment index was divided by the full weight). Use the full moment.', compute: (v) => v.m_total / 100 / v.w_total, tol: 0.01 },
             { id: 'upside-down', text: 'That is weight ÷ moment. The CG is total moment ÷ total weight.', compute: (v) => v.w_total / v.m_total, tol: 0.01 },
             { id: 'average-arm', text: 'That is the average of the arms. Each arm has to count by its weight: total moment ÷ total weight.', compute: () => rows.reduce((s, r) => s + r.arm, 0) / rows.length, tol: 0.2 }] });
  const inLimits = (wt, cg) => (checkEnvelope(ac.envelope, wt, cg).ok ? 'yes' : 'no');
  fields.push({ id: 'ok_takeoff', label: 'Within limits at takeoff?', kind: 'choice', lesson: L.limits, compute: (v) => inLimits(v.w_total, v.cg),
    causes: [{ id: 'weight-only', text: 'Checking the maximum weight is half of it: the CG has to be inside the forward and aft limits at this weight too.', compute: (v) => (v.w_total <= ac.envelope.maxWeight ? 'yes' : 'no') }],
    otherText: 'Find the limits at this weight on the envelope (or the FAA’s moment table), then compare the weight and the CG.' });
  fields.push({ id: 'burn_gal', label: 'Fuel burned in flight (gal)', given: true, kind: 'fuel', compute: () => load.burnGal });
  fields.push({ id: 'burn_lb', label: 'Fuel burned: weight', kind: 'weight', lesson: L.landing, compute: (v) => v.burn_gal * lbg, causes: [{ id: 'gal-as-lb', text: 'That is gallons. Burned fuel comes off as pounds: gallons × 6.', compute: (v) => v.burn_gal }] });
  fields.push({ id: 'w_land', label: 'Weight at landing', kind: 'weight', lesson: L.landing, compute: (v) => v.w_total - v.burn_lb,
    causes: [{ id: 'added', text: 'You added the burned fuel. The airplane lands lighter: subtract it.', compute: (v) => v.w_total + v.burn_lb }, { id: 'gal-as-lb', text: 'You took off gallons, not pounds.', compute: (v) => v.w_total - v.burn_gal }] });
  fields.push({ id: 'm_land', label: 'Moment at landing', kind: 'momentTotal', lesson: L.landing, compute: (v) => v.m_total - v.burn_lb * mainArm,
    causes: [{ id: 'same-moment', text: 'The moment changes too: the burned fuel takes its moment (pounds × the tank’s arm) with it.', compute: (v) => v.m_total },
             { id: 'added', text: 'You added the burned fuel’s moment. Subtract it.', compute: (v) => v.m_total + v.burn_lb * mainArm },
             { id: 'aux-arm', text: `The fuel burns from the main tanks (arm ${mainArm} in) in this plan.`, compute: (v) => v.m_total - v.burn_lb * ac.stations.fuelAux.arm }] });
  fields.push({ id: 'cg_land', label: 'CG at landing', kind: 'cg', lesson: L.landing, compute: (v) => v.m_land / v.w_land,
    causes: [{ id: 'takeoff-moment', text: 'That divides the takeoff moment by the landing weight. Use the landing moment.', compute: (v) => v.m_total / v.w_land, tol: 0.05 }, { id: 'takeoff-cg', text: 'That is the takeoff CG. Burning fuel moves the CG: work it out again with the landing numbers.', compute: (v) => v.cg, tol: 0.001 }] });
  fields.push({ id: 'ok_landing', label: 'Within limits at landing?', kind: 'choice', lesson: L.limits, compute: (v) => inLimits(v.w_land, v.cg_land), causes: [], otherText: 'Compare the landing weight and CG with the limits at the landing weight.' });
  return { fields, rows };
}
