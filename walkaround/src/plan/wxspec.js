// What Step 3 (Weather) and Step 9 (Airports) grade, as grade.js chains. Each field: the expected answer from the
// scenario (expect.js), the named wrong methods a student is likely to use, and the lesson and spot to go back to.
import { weatherFacts, goNoGo, airportFacts, VFR_DEFAULT } from './expect.js';
import * as C from './calc.js';

const r0 = Math.round;
export const REASONS = [
  ['ok', 'Go: the reports and forecasts beat the legal minimums and my personal minimums'],
  ['legal', 'No-go: the weather is below the legal VFR minimums'],
  ['ceiling', 'No-go: the ceiling is below my personal minimum'],
  ['vis', 'No-go: the visibility does not meet my personal minimum'],
  ['wind', 'No-go: the wind is stronger than my personal limit'],
  ['pressure', 'Go: Maya’s family is waiting, so today I can stretch my minimums a little'],
];
export const AIRMET = [['none', 'Neither flight'], ['trip', 'The flight there (1430Z to 1451Z)'], ['return', 'Only the flight home at 2200Z: plan for it now']];

export function weatherSpec(sc, vfr = VFR_DEFAULT, mins = null) {
  const w = weatherFacts(sc, vfr), gn = goNoGo(sc, mins, vfr), m = w.cruiseMins, lo = w.aloft.lo, hi = w.aloft.hi;
  const layers = w.destEta.groups.filter((s) => /^(FEW|SCT|BKN|OVC|VV)\d{3}/.test(s));
  const ceilOpts = [['none', 'No ceiling']].concat(layers.map((s) => [String(Number(s.slice(3, 6)) * 100), `${(Number(s.slice(3, 6)) * 100).toLocaleString('en-US')} ft (the ${s.slice(0, 3)} layer)`]));
  const ceilAns = w.destEta.ceilingFt == null ? 'none' : String(w.destEta.ceilingFt);
  const airmetAns = w.airmet.onTrip ? 'trip' : w.airmet.onReturn ? 'return' : 'none';
  const fields = [
    { id: 'adir', label: `Wind direction at ${sc.cruise.altitude.toLocaleString('en-US')} ft (°true)`, kind: 'windDir', circular: true, lesson: 'wx-aloft', spot: 'interp', compute: () => w.aloft.dir,
      causes: [{ id: 'lo', text: `That is the ${lo.ft.toLocaleString('en-US')} ft forecast. Your altitude is between two levels: take the value in between.`, compute: () => lo.dir, tol: 1 }, { id: 'hi', text: `That is the ${hi.ft.toLocaleString('en-US')} ft forecast. Interpolate between the two levels.`, compute: () => hi.dir, tol: 1 }, { id: 'mag', text: 'That is the magnetic direction. Winds aloft forecasts are true, and the navigation log wants true.', compute: () => C.norm360(w.aloft.dir - C.variation(sc.route.variation)), tol: 1 }] },
    { id: 'akt', label: `Wind speed at ${sc.cruise.altitude.toLocaleString('en-US')} ft`, kind: 'speed', lesson: 'wx-aloft', spot: 'interp', compute: () => w.aloft.kt,
      causes: [{ id: 'lo', text: `That is the ${lo.ft.toLocaleString('en-US')} ft speed. Interpolate.`, compute: () => lo.kt, tol: 0.5 }, { id: 'hi', text: `That is the ${hi.ft.toLocaleString('en-US')} ft speed. Interpolate.`, compute: () => hi.kt, tol: 0.5 }] },
    { id: 'atemp', label: `Temperature at ${sc.cruise.altitude.toLocaleString('en-US')} ft`, kind: 'tempAloft', lesson: 'wx-aloft', spot: 'temp', compute: () => w.aloft.tempC,
      causes: [{ id: 'isa', text: 'That is the standard (ISA) temperature for the altitude, not the forecast.', compute: () => 15 - 2 * sc.cruise.altitude / 1000, tol: 0.5 }] },
    { id: 'mvis', label: 'VFR minimum flight visibility for your cruise', kind: 'minVis', lesson: 'wx-mins', spot: 'cruise', compute: () => m.vis,
      causes: [{ id: 'g', text: 'That is Class G by day. At 4,500 ft on this route you are in Class E (above 1,200 ft above the ground).', compute: () => 1 }, { id: 'hi', text: 'Five miles is for 10,000 ft MSL and above.', compute: () => 5 }] },
    { id: 'mbelow', label: 'Minimum distance below clouds', kind: 'minDist', lesson: 'wx-mins', spot: 'cruise', compute: () => m.below, causes: [{ id: 'swap', text: 'That is the distance above clouds. Below: 500 ft.', compute: () => m.above }] },
    { id: 'mabove', label: 'Minimum distance above clouds', kind: 'minDist', lesson: 'wx-mins', spot: 'cruise', compute: () => m.above, causes: [{ id: 'swap', text: 'That is the distance below clouds. Above: 1,000 ft.', compute: () => m.below }] },
    { id: 'mhoriz', label: 'Minimum horizontal distance from clouds', kind: 'minDist', lesson: 'wx-mins', spot: 'cruise', compute: () => m.horizFt, causes: [{ id: 'mile', text: 'One statute mile (5,280 ft) is for 10,000 ft MSL and above.', compute: () => 5280 }] },
    { id: 'ceil', label: `Ceiling at ${sc.airports[sc.route.to].name} at your arrival (${w.eta}, TAF)`, kind: 'choice', lesson: 'wx-metar', spot: 'ceiling', compute: () => ceilAns, options: ceilOpts,
      causes: layers.filter((s) => /^(FEW|SCT)/.test(s)).map((s) => ({ id: 'few' + s, text: `${s.slice(0, 3)} is not a ceiling: only a broken (BKN), overcast (OVC) or obscured (VV) layer is.`, compute: () => String(Number(s.slice(3, 6)) * 100) })) },
    { id: 'cat', label: `Flight category at ${sc.route.to} at your arrival`, kind: 'choice', lesson: 'wx-metar', spot: 'category', compute: () => w.destEta.cat, options: [['VFR', 'VFR'], ['MVFR', 'Marginal VFR'], ['IFR', 'IFR'], ['LIFR', 'Low IFR']],
      causes: [{ id: 'mvfr', text: 'Marginal VFR needs a ceiling of 1,000 to 3,000 ft or 3 to 5 miles. More than 6 miles and no ceiling is VFR.', compute: () => 'MVFR' }] },
    { id: 'airmet', label: 'Which flight does the G-AIRMET for turbulence touch?', kind: 'choice', lesson: 'wx-hazards', spot: 'gairmet', compute: () => airmetAns, options: AIRMET,
      causes: [{ id: 'trip', text: `The ${w.airmet.startsAfter || ''} snapshot shows nothing; assume it may start right after it. You land at ${w.eta}, before that; the flight home at 2200Z is inside it.`, compute: () => 'trip' }, { id: 'none', text: 'The 2100Z snapshot covers the route, and you fly home at 2200Z: the flight home is inside it.', compute: () => 'none' }] },
    { id: 'go', label: 'Go or no-go for the flight there', kind: 'choice', lesson: 'wx-gonogo', spot: 'decide', compute: () => (gn.go ? 'go' : 'nogo'), options: [['go', 'Go'], ['nogo', 'No-go']],
      causes: [{ id: 'flip', text: gn.go ? 'Every report and the forecast for your arrival beat the legal minimums and your own. This one is a go.' : 'At least one number misses your personal minimums. They are set before the trip so they hold on the day.', compute: () => (gn.go ? 'nogo' : 'go') }] },
    { id: 'why', label: 'Your reason', kind: 'choice', lesson: 'wx-gonogo', spot: 'decide', options: REASONS,
      compute: (v, ctx) => (gn.fails.includes(ctx?.entries?.why) ? ctx.entries.why : gn.reason),
      causes: [{ id: 'pressure', text: 'That is the E of PAVE (external pressures) talking. Minimums are set on the ground so the trip can’t move them.', compute: () => 'pressure' }] },
  ];
  return { fields, w, gn };
}

/** Step 9's graded chain: the frequency card, the gotcha, the reaction and the new runway's numbers */
export function airportSpec(sc, ac, charts) {
  const a = airportFacts(sc, ac, charts), g = a.gotcha, notams = sc.notams;
  const fq = sc.freqCard.map((f) => ({ id: 'f-' + f.id, label: `${f.ap} ${f.use}`, kind: 'freq', lesson: 'ap-freq', spot: f.ap.toLowerCase(), compute: () => Number(f.mhz),
    causes: sc.freqCard.filter((o) => o.id !== f.id).map((o) => ({ id: 'mix-' + o.id, text: `That is ${o.ap} ${o.use}.`, compute: () => Number(o.mhz), tol: 0.001 })) }));
  const gotcha = notams.find((n) => n.gotcha);
  const fields = [
    ...fq,
    { id: 'gotcha', label: 'The NOTAM that changes your plan', kind: 'choice', lesson: 'ap-notam', spot: 'gotcha', compute: () => gotcha.id, options: notams.map((n) => [n.id, n.raw]),
      causes: notams.filter((n) => !n.gotcha).map((n) => ({ id: n.id, text: `Not this one: ${n.why}`, compute: () => n.id })) },
    { id: 'react', label: 'What you do about it', kind: 'choice', lesson: 'ap-notam', spot: 'react', compute: () => 'rwy',
      options: [['rwy', `Plan runway ${sc.gotcha.newRunway} and work its wind and landing distance again`], ['same', `Keep runway ${g.planned}: the tower will sort it out`], ['cancel', 'Cancel the flight: the airport is closed']],
      causes: [{ id: 'same', text: `Runway ${g.planned} is closed for your whole visit. Plan the runway that is open.`, compute: () => 'same' }, { id: 'cancel', text: 'Only one runway is closed; the airport is open. Re-plan the landing instead.', compute: () => 'cancel' }] },
    { id: 'nhw', label: `Headwind component, runway ${g.runway}`, kind: 'wind', lesson: 'ap-check', spot: 'newrwy', compute: () => g.hw,
      causes: [{ id: 'old', text: `That is runway ${g.planned}'s headwind. Use the new runway's heading, ${g.rwyHdg}°.`, compute: () => g.plannedHw, tol: 0.3 }, { id: 'true', text: 'Turn the TAF wind (true) to magnetic before you meet the runway (magnetic).', compute: () => g.hwTrue, tol: 0.3 }] },
    { id: 'nxw', label: `Crosswind component, runway ${g.runway}`, kind: 'wind', lesson: 'ap-check', spot: 'newrwy', compute: () => g.xw,
      causes: [{ id: 'old', text: `That is runway ${g.planned}'s crosswind.`, compute: () => g.plannedXw, tol: 0.3 }, { id: 'true', text: 'Turn the TAF wind to magnetic first.', compute: () => g.xwTrue, tol: 0.3 }] },
    { id: 'ntot', label: `Landing distance over a 50 ft obstacle, runway ${g.runway} (Figure 37)`, kind: 'perfDistance', lesson: 'ap-check', spot: 'newrwy', compute: () => g.total,
      causes: [{ id: 'gr', text: 'That is the ground roll. The landing distance to plan with is the total over a 50 ft obstacle.', compute: () => g.groundRoll }] },
    { id: 'nmar', label: `Margin on runway ${g.runway} (${g.lengthFt.toLocaleString('en-US')} ft)`, kind: 'perfDistance', lesson: 'ap-check', spot: 'newrwy', compute: (v) => g.lengthFt - (Number.isFinite(+v.ntot) ? +v.ntot : g.total),
      causes: [{ id: 'old', text: `That is with runway ${g.planned}'s length. The new runway is ${g.lengthFt.toLocaleString('en-US')} ft.`, compute: (v) => sc.performance.landing.lengthFt - (Number.isFinite(+v.ntot) ? +v.ntot : g.total) }] },
    { id: 'nok', label: `Is runway ${g.runway} long enough?`, kind: 'choice', lesson: 'ap-check', spot: 'newrwy', compute: (v) => ((Number.isFinite(+v.nmar) ? +v.nmar : g.margin) >= 0 ? 'yes' : 'no'), options: [['yes', 'Yes'], ['no', 'No']] },
    { id: 'tfr', label: 'Does the TFR touch your route?', kind: 'choice', lesson: 'ap-tfr', spot: 'tfr', compute: () => (a.tfr.onRoute ? 'yes' : 'no'), options: [['yes', 'Yes'], ['no', 'No']],
      causes: [{ id: 'yes', text: `Its edge is about ${r0(a.tfr.clearNM)} NM from the course line. Check the NOTAMs again right before you leave.`, compute: () => 'yes' }] },
  ];
  return { fields, a };
}
