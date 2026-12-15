// What Step 6 grades, as a field list for grade.js (gradeChain): pressure altitude, standard temperature and density
// altitude at Tekamah, the wind on runway 33, the takeoff distances off Figure 40 and the runway margin; then the
// same for the landing at Sioux Gateway runway 31 off Figure 37. Each chart reading is computed from the student's
// own pressure altitude and headwind (carry-forward), and each names the usual wrong methods with the lesson spot.
import * as C from './calc.js';
import { readChart } from './perfcharts.js';
import { perfCase } from './expect.js';

const nm = (x) => (Number.isFinite(x) ? x : NaN);

export function perfSpec(sc, ac, charts) {
  const T = perfCase(sc, ac, charts, 'takeoff'), L = perfCase(sc, ac, charts, 'landing');
  const read = (c, pa, hw) => readChart(c.m, { oat: c.oat, pa: nm(pa), weight: c.weight, wind: nm(hw) });
  const fields = [];
  for (const [k, c, ab] of [['t', T, `${T.ap.id} runway ${T.runway}`], ['l', L, `${L.ap.id} runway ${L.runway}`]]) {
    const wsFull = c.ws, angle = Math.abs(C.angDiff(c.wdM, c.rwyHdg));
    if (k === 't') fields.push(
      { id: 'pa', label: `Pressure altitude at ${c.ap.name} (ft)`, kind: 'altitudePressure', lesson: 'perf-pa', spot: 'pa-work', compute: () => c.pa,
        causes: [
          { id: 'elev', text: `That is the field elevation. Pressure altitude corrects it for the altimeter setting: (29.92 − ${c.altimeter.toFixed(2)}) × 1,000 = ${Math.round((29.92 - c.altimeter) * 1000) >= 0 ? '+' : '−'}${Math.abs(Math.round((29.92 - c.altimeter) * 1000))} ft.`, compute: () => c.elev, tol: 10, spot: 'pa-work' },
          { id: 'sign', text: c.altimeter >= 29.92 ? 'The correction went the wrong way. A setting above 29.92 means pressure altitude is LOWER than the field elevation.' : 'The correction went the wrong way. A setting below 29.92 means pressure altitude is HIGHER than the field elevation.', compute: () => 2 * c.elev - c.pa, tol: 15, spot: 'pa-sign' }] },
      { id: 'isa', label: 'Standard (ISA) temperature at that pressure altitude (°C)', kind: 'temperature', lesson: 'perf-pa', spot: 'isa', compute: (v) => C.isaTempC(nm(v.pa)),
        causes: [{ id: 'sl', text: '15 °C is standard at sea level. Take off 2 °C for every 1,000 ft of pressure altitude.', compute: () => 15, tol: 0.4, spot: 'isa' }] },
      { id: 'da', label: `Density altitude at ${c.ap.name} (ft)`, kind: 'altitudeDensity', lesson: 'perf-da', spot: 'da-work', compute: (v) => nm(v.pa) + 120 * (c.oat - nm(v.isa)),
        causes: [{ id: 'pa', text: c.oat >= c.isa ? 'That is the pressure altitude. Density altitude adds the effect of the temperature: today is warmer than standard, so it is higher.' : 'That is the pressure altitude. Density altitude adds the effect of the temperature: today is colder than standard, so it is lower.', compute: (v) => nm(v.pa), tol: 100, spot: 'da-work' },
          { id: 'f', text: 'That uses the temperature in °F. The rule and the chart use °C.', compute: (v) => nm(v.pa) + 120 * (C.cToF(c.oat) - nm(v.isa)), tol: 150, spot: 'da-work' }] },
    );
    fields.push(
      { id: k + 'hw', label: `Headwind component, ${ab} (kt)`, kind: 'wind', lesson: 'perf-wind', spot: 'components', compute: () => c.hw,
        causes: [{ id: 'full', text: `That is the whole wind speed. Only part of it blows down the runway: ${wsFull} × cos ${Math.round(angle)}°.`, compute: () => wsFull, tol: 0.3, spot: 'components' },
          { id: 'swap', text: 'That is the crosswind component: the headwind uses the cosine of the angle, the crosswind the sine.', compute: () => c.xw, tol: 0.3, spot: 'components' },
          { id: 'tail', text: 'The sign is backward: with the wind within 90° of the runway heading it is a headwind, not a tailwind.', compute: () => -c.hw, tol: 0.5, spot: 'components' }] },
      { id: k + 'xw', label: `Crosswind component, ${ab} (kt)`, kind: 'wind', lesson: 'perf-wind', spot: 'components', compute: () => c.xw,
        causes: [{ id: 'swap', text: 'That is the headwind component: the crosswind uses the sine of the angle.', compute: () => c.hw, tol: 0.3, spot: 'components' },
          { id: 'full', text: 'That is the whole wind speed: only a 90° wind is all crosswind.', compute: () => wsFull, tol: 0.3, spot: 'components' }] },
      { id: k + 'gr', label: `Ground roll, ${ab} (ft)`, kind: 'perfDistance', lesson: k === 't' ? 'perf-takeoff' : 'perf-landing', spot: 'reading', compute: (v) => read(c, k === 't' ? v.pa : c.pa, v[k + 'hw']).groundRoll,
        causes: [
          { id: 'total', text: 'That is the total distance over a 50 ft obstacle. The ground roll is read at the last reference line, before the obstacle section.', compute: (v) => read(c, k === 't' ? v.pa : c.pa, v[k + 'hw']).total, spot: 'reading' },
          { id: 'elev', text: 'That reading starts from the field elevation. Performance charts start from pressure altitude.', compute: (v) => read(c, c.elev, v[k + 'hw']).groundRoll, tol: 15, lesson: 'perf-read', spot: 'pa-not-elev' },
          { id: 'da', text: 'That reading starts from the density altitude. The chart\'s temperature section corrects for temperature already: enter pressure altitude.', compute: () => read(c, c.da, c.hw).groundRoll, tol: 30, lesson: 'perf-read', spot: 'pa-not-da' },
          { id: 'tail', text: 'That reading went up the tailwind lines. This wind is a headwind on the runway.', compute: (v) => read(c, k === 't' ? v.pa : c.pa, -Math.abs(nm(v[k + 'hw']))).groundRoll, tol: 40, lesson: 'perf-read', spot: 'wind-lines' },
          { id: 'nowt', text: 'That reading went straight across the weight section. Follow the guide lines down to the airplane\'s weight.', compute: (v) => { const r0 = readChart(c.m, { oat: c.oat, pa: c.pa, weight: c.m.maxW, wind: c.hw }); return r0.groundRoll; }, tol: 15, lesson: 'perf-read', spot: 'guides' }] },
      { id: k + 'tot', label: `Total distance over a 50 ft obstacle, ${ab} (ft)`, kind: 'perfDistance', lesson: k === 't' ? 'perf-takeoff' : 'perf-landing', spot: 'reading', compute: (v) => read(c, k === 't' ? v.pa : c.pa, v[k + 'hw']).total,
        causes: [{ id: 'gr', text: 'That is the ground roll. Over a 50 ft obstacle, keep following the guide lines across the last section to 50 ft.', compute: (v) => read(c, k === 't' ? v.pa : c.pa, v[k + 'hw']).groundRoll, spot: 'reading' },
          { id: 'tail', text: 'That reading went up the tailwind lines. This wind is a headwind on the runway.', compute: (v) => read(c, k === 't' ? v.pa : c.pa, -Math.abs(nm(v[k + 'hw']))).total, tol: 50, lesson: 'perf-read', spot: 'wind-lines' }] },
      { id: k + 'mar', label: `Runway ${c.runway} (${c.lengthFt.toLocaleString('en-US')} ft): margin left after the total distance (ft)`, kind: 'perfDistance', lesson: 'perf-check', spot: 'margin', compute: (v) => c.lengthFt - nm(v[k + 'tot']),
        causes: [{ id: 'gr', text: 'That margin is measured from the ground roll. Use the total distance over a 50 ft obstacle: that is the distance the runway has to hold.', compute: (v) => c.lengthFt - nm(v[k + 'gr']), tol: 40, spot: 'margin' }] },
      { id: k + 'ok', label: `Is runway ${c.runway} long enough?`, kind: 'choice', lesson: 'perf-check', spot: 'margin', compute: (v) => (nm(v[k + 'mar']) >= 0 ? 'yes' : 'no'),
        causes: [{ id: 'flip', text: 'Long enough means the total distance fits in the runway: a margin of zero or more.', compute: (v) => (nm(v[k + 'mar']) >= 0 ? 'no' : 'yes') }] },
    );
  }
  return { fields, T, L };
}
