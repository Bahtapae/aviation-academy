// Section 5's handbook drawer: the same drawer as Section 4 (contents by the nine POH sections, search, passages tied
// to a document, version and page), now with Sections 2, 5 and 6 open. Nothing here is invented. A page number is given
// only where Claude read it; "transcribed" marks a third party's copy of a Cessna table that Claude could not check
// against the Cessna page (see data.js SRC). Tables are drawn from data.js, so the drawer and the workspace agree.
import { TABLES, NOTES, SAMPLE, AC, STATIONS, fmt } from './data.js';

export const DOCS = {
  im: { name: 'Cessna Model 172S Information Manual', ver: 'Revision 5, 19 July 2004', applies: 'Cessna Model 172S. An information manual is for study; in a real airplane use that airplane’s own POH/AFM and its current weight and balance record.' },
  s6: { name: 'Cessna Model 172S, Section 6: Weight and Balance', ver: 'round-gauge pages dated 8 July 1998 and 30 May 2000 (from an NTSB public docket)', link: 'https://data.ntsb.gov/Docket/Document/docBLOB?FileExtension=.PDF&FileName=Weight+and+Balance+Information-Master.PDF&ID=40473463', applies: 'Cessna Model 172S.' },
  tcds: { name: 'FAA Type Certificate Data Sheet 3A12', ver: 'Revision 80, 26 May 2010 (Model 172S)', applies: 'Every Cessna 172S: the limits the type was certificated to.' },
  perf: { name: 'Cessna Model 172S, Section 5: Performance (third-party transcription)', ver: 'transcribed tables, not checked against a Cessna page', link: 'https://github.com/houstonclark06/Plansuite/tree/main/src/main/resources/pohperformancedata/cessna172s', applies: 'Cessna Model 172S. Cross-checked: at sea level and 15 °C the 2,550 lb tables give the Information Manual’s summary figures (960 and 1,630 ft takeoff; 575 and 1,335 ft landing). Check your own airplane’s POH before you fly.' },
  phak: { name: 'Pilot’s Handbook of Aeronautical Knowledge', ver: 'FAA-H-8083-25C', applies: 'FAA guidance for all airplanes, not specific to the 172S.' },
  cfr: { name: 'Title 14 of the Code of Federal Regulations, Part 91', ver: 'eCFR, current', applies: 'The rules every pilot flying under Part 91 follows.' },
};
export const LINKS = {
  phak10: 'https://www.faa.gov/sites/faa.gov/files/12_phak_ch10.pdf', phak11: 'https://www.faa.gov/sites/faa.gov/files/13_phak_ch11.pdf',
  cfr103: 'https://www.ecfr.gov/current/title-14/section-91.103', cfr151: 'https://www.ecfr.gov/current/title-14/section-91.151',
};
export const SECTIONS = [
  { n: 1, name: 'General', sub: 'Fuel and oil quantities' },
  { n: 2, name: 'Limitations', sub: 'Weight limits, center of gravity limits' },
  { n: 3, name: 'Emergency Procedures', sub: 'Taught in Section 4 of this course', off: true },
  { n: 4, name: 'Normal Procedures', sub: 'Taught in Section 4 of this course', off: true },
  { n: 5, name: 'Performance', sub: 'Takeoff, landing, climb and cruise tables' },
  { n: 6, name: 'Weight and Balance / Equipment List', sub: 'Loading stations, sample problem, envelope' },
  { n: 7, name: 'Airplane and Systems Descriptions', sub: 'Taught in Section 4 of this course', off: true },
  { n: 8, name: 'Handling, Service and Maintenance', sub: 'Not included here', off: true },
  { n: 9, name: 'Supplements', sub: 'Not included here', off: true },
  { n: 'F', name: 'FAA references', sub: 'PHAK chapters 10 and 11, 14 CFR 91.103 and 91.151' },
];
const P = []; const add = (o) => (P.push(o), o);
const ST = Object.fromEntries(STATIONS.map((s) => [s.id, s]));

// ---------------- Section 1 and 2
add({ id: 'fuel', sec: 1, doc: 'im', page: 'Section 1, General', title: 'Fuel quantity', kind: 'summary', keys: 'fuel capacity usable unusable gallons tank tanks 56 53 weight 6 lb',
  lines: [['total', 'Total capacity 56 U.S. gallons; total usable 53 U.S. gallons. Each tank: 28 gallons total, 26.5 gallons usable.'],
    ['lb', 'Fuel is figured at 6 pounds per gallon in the handbook’s sample loading problem (Section 6, Figure 6-5).']] });
add({ id: 'weights', sec: 2, doc: 'tcds', page: 'Model 172S entry', title: 'Maximum weights', kind: 'summary', keys: 'maximum weight takeoff landing ramp 2550 2558 normal utility overweight gross',
  lines: [['to', `Normal category: ${fmt(AC.maxTakeoff)} lb maximum takeoff and landing weight (utility category: 2,200 lb).`],
    ['ramp', `Maximum ramp weight ${fmt(AC.maxRamp)} lb: the extra ${AC.maxRamp - AC.maxTakeoff} lb is the fuel burned for engine start, taxi and runup (Section 6 sample problem).`]] });
add({ id: 'cglim', sec: 2, doc: 'tcds', page: 'Model 172S entry', title: 'Center of gravity limits', kind: 'summary', keys: 'cg center of gravity range limits forward aft 35 41 47.3 1950 2550 straight line envelope normal category',
  lines: [['fwd', `Normal category: forward limit ${AC.fwdLow.toFixed(1)} in aft of datum at ${fmt(AC.fwdLowW)} lb or less, then a straight line to ${AC.fwdHigh.toFixed(1)} in at ${fmt(AC.maxTakeoff)} lb.`],
    ['aft', `Aft limit ${AC.aft} in at all weights.`],
    ['ut', 'Utility category (not used in this course): 35.0 to 37.5 in forward, 40.5 in aft, 2,200 lb maximum.'],
    ['datum', 'Datum: the lower portion of the front face of the firewall.']] });
add({ id: 'baglim', sec: 2, doc: 'tcds', page: 'Model 172S entry', title: 'Seats and baggage limits', kind: 'summary', keys: 'baggage area 1 2 120 50 combined seats station 34 46 73 82 108 142 limit',
  lines: [['seats', 'Two front seats at station 34.0 to 46.0 (they slide); two rear seats at station 73.0.'],
    ['b1', `Baggage Area 1: ${AC.bag1Max} lb at station 82 to 108.`], ['b2', `Baggage Area 2: ${AC.bag2Max} lb at station 108 to 142.`],
    ['both', `Areas 1 and 2 together: ${AC.bagMax} lb maximum (Section 6 sample problem note).`]] });

// ---------------- Section 5
const noteLines = (kind) => NOTES[kind].map((t, i) => ['n' + i, t]);
for (const id of ['to2550', 'to2400', 'to2200']) {
  const t = TABLES[id];
  add({ id: 'tab-' + id, sec: 5, doc: 'perf', page: 'Short field takeoff distance', title: t.name, kind: 'transcribed', table: id, keys: `takeoff distance ground roll 50 ft obstacle short field ${t.w} table chart pressure altitude temperature`,
    lines: [['cond', 'Conditions: ' + t.cond], ...noteLines('takeoff').map(([k, v]) => [k, 'Note: ' + v])] });
}
add({ id: 'tab-ld2550', sec: 5, doc: 'perf', page: 'Short field landing distance', title: TABLES.ld2550.name, kind: 'transcribed', table: 'ld2550', keys: 'landing distance ground roll 50 ft obstacle short field 2550 table chart',
  lines: [['cond', 'Conditions: ' + TABLES.ld2550.cond], ...noteLines('landing').map(([k, v]) => [k, 'Note: ' + v])] });
add({ id: 'tab-climb', sec: 5, doc: 'perf', page: 'Maximum rate of climb', title: 'Maximum rate of climb at 2,550 lb', kind: 'transcribed', fig: 'climbtab', keys: 'rate of climb fpm maximum vy climb speed',
  lines: [['use', 'Enter with pressure altitude and outside air temperature; the result is feet per minute at the climb speed shown (about 72 to 74 KIAS).']] });
add({ id: 'tab-tfd', sec: 5, doc: 'perf', page: 'Time, fuel and distance to climb', title: 'Time, fuel and distance to climb', kind: 'transcribed', fig: 'tfd', keys: 'time fuel distance to climb subtraction from sea level',
  lines: [['use', 'Every row is counted from sea level. For a climb from one altitude to another, subtract the lower row from the higher one.']] });
add({ id: 'tab-cruise', sec: 5, doc: 'perf', page: 'Cruise performance', title: 'Cruise performance (standard temperature rows)', kind: 'transcribed', fig: 'cruise', keys: 'cruise true airspeed fuel flow gph rpm bhp',
  lines: [['use', 'True airspeed and fuel flow for a pressure altitude and RPM. Groundspeed is true airspeed corrected for the wind; fuel for a leg is fuel flow × time.']] });

// ---------------- Section 6
add({ id: 'arr', sec: 6, doc: 's6', page: 'Loading arrangements (arms from school worksheets)', title: 'Loading stations and arms', kind: 'summary', keys: 'loading arrangements arm station front seats rear seats baggage area 1 2 fuel 37 73 95 123 48 datum',
  lines: STATIONS.map((s) => [s.id, `${s.name}: arm ${s.arm.toFixed(1)} in${s.range[0] !== s.range[1] ? ` (station ${s.range[0]} to ${s.range[1]})` : ''}.${s.src === 'ws' ? ' [arm from school worksheets; not read on the Cessna page]' : ''}`])
    .concat([['note', 'Arms of the baggage areas are measured to the center of each area. Pilot and passenger CG on the adjustable seats is for an average occupant.']]) });
add({ id: 'sample', sec: 6, doc: 's6', page: 'Figure 6-5', title: 'Sample loading problem', kind: 'quote', sample: true, keys: 'sample loading problem figure 6-5 basic empty weight 1642 62.6 ramp 2558 taxi takeoff 2550 112.8',
  lines: [['use', 'Step 10 of the handbook’s instructions: "Locate this point (2550 at 112.8) on the Center of Gravity Moment Envelope".'],
    ['bew', 'Basic empty weight "Includes unusable fuel and full oil".'],
    ['bag', 'Note: "The maximum allowable combined weight capacity for baggage areas 1 and 2 is 120 pounds."']] });
add({ id: 'env', sec: 6, doc: 'tcds', page: 'redrawn from the C.G. range', title: 'Center of gravity limits (envelope)', kind: 'figure', fig: 'env', keys: 'envelope cg limits moment graph plot point inside outside',
  lines: [['use', 'Find the point at the loaded weight and the CG (or the moment). Inside the shaded area: the CG is within limits. Outside: it is not, whatever the weight.']] });
add({ id: 'lg', sec: 6, doc: 's6', page: 'Loading graph (redrawn from the arms)', title: 'Loading graph', kind: 'figure', fig: 'lg', keys: 'loading graph load moment weight lines station read',
  lines: [['use', 'Find the load’s weight on the left, go across to its station’s line, then down to read the moment ÷ 1,000.'],
    ['why', 'Each line is weight × arm; reading the graph is the same multiplication, done by eye.']] });

// ---------------- FAA references
add({ id: 'phak-terms', sec: 'F', doc: 'phak', page: '10-4 to 10-5', link: 'phak10', title: 'Datum, arm, moment, moment index, CG', kind: 'quote', keys: 'datum arm moment index center of gravity definition',
  lines: [['arm', 'Arm: "the horizontal distance in inches from the reference datum line to the CG of an item" (p. 10-4).'],
    ['cg', 'Center of gravity: "the point about which an aircraft would balance if it were possible to suspend it at that point" (p. 10-4).'],
    ['datum', 'Datum: "an imaginary vertical plane or line from which all measurements of arm are taken" (p. 10-5).'],
    ['moment', 'Moment: "the product of the weight of an item multiplied by its arm" (p. 10-5).'],
    ['index', 'Moment index: "a moment divided by a constant such as 100, 1,000, or 10,000" (p. 10-5).']] });
add({ id: 'phak-effects', sec: 'F', doc: 'phak', page: '10-3', link: 'phak10', title: 'Forward and aft CG effects', kind: 'quote', keys: 'forward aft cg effects stability stall spin control forces flare nose heavy tail heavy',
  lines: [['fwd', 'Forward of the limit: "excessive loads on the nosewheel", "higher stalling speeds, and higher control forces"; in extreme cases nose heaviness can make it "difficult or impossible to flare for landing."'],
    ['aft', 'Aft of the limit: a "serious effect upon longitudinal stability", less "capability to recover from stalls and spins", and "very light control forces which make it easy to overstress an aircraft inadvertently."']] });
add({ id: 'phak-shift', sec: 'F', doc: 'phak', page: '10-10 to 10-11', link: 'phak10', title: 'Shifting weight', kind: 'summary', keys: 'weight shift formula moved distance total weight change cg',
  lines: [['aft', '"When weight is moved aft, total moments increase" (p. 10-10); the total weight does not change.'],
    ['f', 'Weight shifted ÷ total weight = change of CG ÷ distance the weight is shifted (p. 10-11).'],
    ['ex', 'The handbook’s example: 100 lb moved 120 in, in an 8,000 lb airplane, moves the CG 1.5 in (p. 10-11).']] });
add({ id: 'phak-da', sec: 'F', doc: 'phak', page: '11-3 to 11-5', link: 'phak11', title: 'Pressure and density altitude', kind: 'quote', keys: 'pressure altitude density altitude temperature humidity standard datum',
  lines: [['pa', '"Pressure altitude is the height above the standard datum plane (SDP)." (p. 11-3)'],
    ['da', '"Density altitude is pressure altitude corrected for nonstandard temperature." (p. 11-3)'],
    ['t', '"Increasing the temperature of a substance decreases its density." (p. 11-5)'],
    ['h', 'Humidity: as the water content of the air rises, "the air becomes less dense, increasing density altitude and decreasing performance." (p. 11-5)']] });
add({ id: 'phak-perf', sec: 'F', doc: 'phak', page: '11-12 to 11-20', link: 'phak11', title: 'Using performance charts', kind: 'quote', keys: 'chart conditions new aircraft interpolation conservative wind weight headwind takeoff landing',
  lines: [['cond', '"Typically, performance chart information assumes paved, level, smooth, and dry runway surfaces." (p. 11-12)'],
    ['w', 'Weight: a 10 percent increase in takeoff weight gives "at least a 21 percent increase in takeoff distance." (p. 11-15)'],
    ['wind', '"A headwind that is 10 percent of the takeoff airspeed reduces the takeoff distance approximately 19 percent." (p. 11-15)'],
    ['new', 'Chart data "has been gathered from test flights conducted in a new aircraft"; compensate if the airplane or the piloting is not as good (p. 11-19).'],
    ['int', '"Some charts require interpolation to find the information for specific flight conditions." Pilots "sometimes round off values from charts to a more conservative figure." (p. 11-20)']] });
add({ id: 'phak-xw', sec: 'F', doc: 'phak', page: '11-24 to 11-26', link: 'phak11', title: 'The crosswind chart and the cruise power table', kind: 'quote', keys: 'crosswind headwind component chart maximum demonstrated crosswind cruise power setting manifold pressure fuel flow',
  lines: [['xw', 'The crosswind and headwind component chart "allows for figuring the headwind and crosswind component for any given wind direction and velocity." (p. 11-25)'],
    ['max', '"The maximum demonstrated crosswind component is published in the AFM/POH." (p. 11-25)'],
    ['ex', 'The handbook’s example: runway 17, wind from 140 at 25 knots. Headwind 22 knots, crosswind 13 knots (pp. 11-25 to 11-26).'],
    ['cr', 'Cruise power setting tables give "the correct cruise power settings, as well as the fuel flow and airspeed performance numbers" for an altitude (p. 11-24).']] });
add({ id: 'phak-climb', sec: 'F', doc: 'phak', page: '11-7 to 11-9', link: 'phak11', title: 'Climb, range and endurance', kind: 'quote', keys: 'rate of climb angle of climb vx vy range endurance',
  lines: [['aoc', '"AOC is a comparison of altitude gained relative to distance traveled." (p. 11-7)'],
    ['roc', '"ROC is a comparison of altitude gained relative to the time needed to reach that altitude." (p. 11-7)'],
    ['re', '"Range involves consideration of flying distance, while endurance involves consideration of flying time." (p. 11-9)']] });
add({ id: 'cfr103', sec: 'F', doc: 'cfr', page: '91.103', link: 'cfr103', title: '14 CFR 91.103, Preflight action', kind: 'summary', keys: 'preflight action runway lengths takeoff landing distance data flight manual regulation',
  lines: [['a', 'Before a flight, the pilot in command must become familiar with all available information concerning that flight.'],
    ['b', 'That includes the runway lengths at the airports of intended use and, where the airplane has an approved flight manual with takeoff and landing distance data, that data (91.103(b)).']] });
add({ id: 'cfr151', sec: 'F', doc: 'cfr', page: '91.151', link: 'cfr151', title: '14 CFR 91.151, Fuel for VFR flight', kind: 'summary', keys: 'fuel reserve 30 minutes 45 day night vfr first point of intended landing',
  lines: [['day', 'Airplane, day VFR: enough fuel to fly to the first point of intended landing and, at normal cruising speed, for at least 30 minutes more.'],
    ['night', 'At night: at least 45 minutes more.']] });

export const PASSAGES = P;
export const passage = (id) => P.find((p) => p.id === id);
export function cite(id) { const p = passage(id); if (!p) return id; const d = DOCS[p.doc]; return `${d.name}${d.ver ? ` (${d.ver})` : ''}, ${/^\d|^91/.test(p.page) ? 'p. ' : ''}${p.page}`; }
export function search(text) {
  const words = String(text || '').toLowerCase().split(/[^a-z0-9.°%-]+/).filter((w) => w.length > 1); if (!words.length) return [];
  const score = (p) => { const hay = (p.title + ' ' + p.keys + ' ' + (p.lines || []).map((l) => l[1]).join(' ')).toLowerCase(); let s = 0; for (const w of words) { if (hay.includes(w)) s += p.title.toLowerCase().includes(w) ? 3 : 1; else return 0; } return s; };
  return P.map((p) => [p, score(p)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
}
export { SAMPLE };
