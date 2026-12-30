// Section 8, Airspace: what the page says about each piece of airspace when it is picked (on the chart or in 3D).
// Every rule here comes from the fact sheet checked against the FAA sources (project files section8/stage1/
// facts-airspace.md): the AIM, Chapter 3, and 14 CFR Parts 71, 73 and 91. The numbers of the region are fictional.
import { REGION, AIRSPACE, byId, airport, sayLimit, STYLE } from './geo.js';

const AIM = (s) => `https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap3_section_${s}.html`;
const CFR = (s) => `https://www.ecfr.gov/current/title-14/section-${s}`;
const P71 = 'https://www.ecfr.gov/current/title-14/chapter-I/subchapter-E/part-71';
const P73 = 'https://www.ecfr.gov/current/title-14/chapter-I/subchapter-E/part-73';
const src = (label, url) => ({ label, url });

// by kind: a one-line idea, what a VFR pilot needs, how the chart shows it, and the sources
export const KIND = {
  B: { idea: 'The airspace around the busiest airports, shaped like an upside-down wedding cake: a surface area and shelves whose floors step up away from the airport. Generally up to 10,000 ft MSL.',
    need: ['A clearance from ATC before you enter ("cleared into the Class B"). Radio contact alone is not enough.', 'A two-way radio, a transponder with altitude reporting, and ADS-B Out.', 'At least a private pilot certificate, or a student pilot with the training and endorsement the rules ask for.'],
    chart: 'Solid blue lines. Each layer has its ceiling over its floor in hundreds of feet MSL: 100 over 30 means 3,000 to 10,000 ft MSL.',
    srcs: [src('AIM 3-2-3', AIM(2)), src('14 CFR 91.131', CFR('91.131'))] },
  C: { idea: 'The airspace around a busy airport with a tower and radar approach control: usually a 5 NM core from the surface and a 10 NM shelf, both up to about 4,000 ft above the airport.',
    need: ['Two-way radio contact with ATC before you enter. It counts once the controller answers with your call sign, even if only "standby".', 'A transponder with altitude reporting and ADS-B Out, also above the Class C up to 10,000 ft MSL.'],
    chart: 'Solid magenta lines, ceiling over floor in hundreds of feet MSL: 52 over 24 means 2,400 to 5,200 ft MSL.',
    srcs: [src('AIM 3-2-4', AIM(2)), src('14 CFR 91.130', CFR('91.130')), src('14 CFR 91.215', CFR('91.215')), src('14 CFR 91.225', CFR('91.225'))] },
  D: { idea: 'The airspace around an airport with a working control tower: generally from the surface to about 2,500 ft above the airport.',
    need: ['Two-way radio contact with the tower before you enter, kept while you are inside. It counts once the tower answers with your call sign.', 'No transponder rule of its own (other rules can still apply).'],
    chart: 'A dashed blue line, with the ceiling in hundreds of feet MSL in a dashed box: 40 means up to 4,000 ft MSL.',
    srcs: [src('AIM 3-2-5', AIM(2)), src('14 CFR 91.129', CFR('91.129'))] },
  ESFC: { idea: 'Controlled airspace from the ground up, around an airport that has weather reports and radio coverage down to the runway but no working tower.',
    need: ['No clearance and no radio contact needed for VFR.', 'Weather rule: no VFR under a ceiling lower than 1,000 ft, and 3 statute miles of visibility to take off, land or enter the pattern (or a special VFR clearance).'],
    chart: 'A dashed magenta line.',
    srcs: [src('AIM 3-2-6', AIM(2)), src('14 CFR 91.155', 'https://www.ecfr.gov/current/title-14/chapter-I/subchapter-F/part-91/subpart-B')] },
  E700: { idea: 'Controlled airspace that starts 700 ft above the ground around an airport with an instrument approach, so airplanes flying the approach stay in controlled airspace.',
    need: ['No clearance and no radio contact needed for VFR.', 'Below its floor is Class G.'],
    chart: 'A magenta shaded band (a vignette) along its edge.',
    srcs: [src('14 CFR 71.71', P71), src('AIM 3-2-6', AIM(2))] },
  E1200: { idea: 'Everywhere else in this region, controlled airspace starts 1,200 ft above the ground and goes up to, but not including, 18,000 ft MSL.',
    need: ['No clearance and no radio contact needed for VFR.', 'Where a chart shows no lower floor, Class E starts at 14,500 ft MSL.'],
    chart: 'No line of its own here. Where 1,200 ft Class E meets Class G that goes higher, charts use a blue shaded band.',
    srcs: [src('14 CFR 71.71', P71), src('AIM 3-2-6', AIM(2))] },
  G: { idea: 'Uncontrolled airspace: from the ground up to the floor of the Class E above it (700 or 1,200 ft above the ground here).',
    need: ['No clearance and no radio contact needed.', 'At an airport with a working tower you still talk to the tower.'],
    chart: 'No line of its own. You find it by finding the Class E floor above you.',
    srcs: [src('AIM 3-3', AIM(3)), src('14 CFR 91.127', 'https://www.ecfr.gov/current/title-14/chapter-I/subchapter-F/part-91/subpart-B')] },
  A: { idea: 'From 18,000 ft MSL up to and including FL600, over the whole country.',
    need: ['IFR only: a VFR flight may not enter.', 'An ATC clearance before you enter, a transponder and ADS-B Out.'],
    chart: 'Not shown on a sectional chart.',
    srcs: [src('AIM 3-2-2', AIM(2)), src('14 CFR 91.135', CFR('91.135')), src('14 CFR 71.33', P71)] },
  VEIL: { idea: 'Not a class of airspace but an equipment rule: within 30 NM of the Class B airport, from the surface to 10,000 ft MSL.',
    need: ['A transponder with altitude reporting and ADS-B Out (aircraft built without an engine-driven electrical system are exempt).', 'No clearance and no radio contact needed.'],
    chart: 'A thin magenta circle labeled MODE C & ADS-B OUT.',
    srcs: [src('14 CFR 91.215(b)(2)', CFR('91.215')), src('14 CFR 91.225(d)(2)', CFR('91.225'))] },
  R: { idea: 'An area of unusual, often invisible, hazards to aircraft.',
    need: ['While it is active: permission from the using or controlling agency. Without it, stay out.', 'Check its hours and NOTAMs for when it is active.'],
    chart: 'A blue hatched border, labeled with an R and a number.',
    srcs: [src('AIM 3-4-3', AIM(4)), src('14 CFR 91.133', CFR('91.133')), src('14 CFR Part 73', P73)] },
  P: { idea: 'Flight is not allowed here, for security or national welfare.',
    need: ['Stay out: no flight without authorization from the using agency.'],
    chart: 'A blue hatched border, labeled with a P and a number.',
    srcs: [src('AIM 3-4-2', AIM(4)), src('14 CFR 91.133', CFR('91.133')), src('14 CFR 73.83', P73)] },
  MOA: { idea: 'A military operations area: it keeps military training apart from IFR traffic.',
    need: ['VFR may fly through without a clearance, but use extreme caution while it is active.', 'Ask a flight service station within 100 miles whether it is active.'],
    chart: 'A magenta hatched border with its name. Its altitudes and times are in a table printed on the chart.',
    srcs: [src('AIM 3-4-5', AIM(4))] },
  ALERT: { idea: 'An area with a lot of pilot training or unusual flying.',
    need: ['No permission needed. Everyone in it shares the job of seeing and avoiding traffic.'],
    chart: 'A magenta hatched border, labeled with an A and a number.',
    srcs: [src('AIM 3-4-6', AIM(4))] },
  TFR: { idea: 'A temporary flight restriction. This one protects the aircraft fighting a wildfire (14 CFR 91.137(a)(2)).',
    need: ['Stay out unless you are one of the few the rule lets in (relief aircraft, for example).', 'You learn of a TFR from NOTAMs when you plan the flight. It is not printed on the chart.'],
    chart: 'Not on the paper chart. Drawn here in red, the way a flight-planning app shows a NOTAM.',
    srcs: [src('14 CFR 91.137', CFR('91.137')), src('AIM 3-5-3', AIM(5))] },
};

// the elements of a group, for the group summaries
const GROUP_NAME = { b: 'Riverbend Class B', c: 'Harlow Class C', d: 'Aviationary Class D', esfc: 'Class E to the surface', e700: 'Class E from 700 ft above the ground', e: 'Class E', g: 'Class G', a: 'Class A', veil: 'Mode C veil', sua: 'Special use airspace', tfr: 'Temporary flight restriction' };
const KIND_OF_GROUP = { b: 'B', c: 'C', d: 'D', esfc: 'ESFC', e700: 'E700', e: 'E1200', g: 'G', a: 'A', veil: 'VEIL', tfr: 'TFR' };
const fmt = (ft) => ft.toLocaleString('en-US');

// floor and ceiling in words, for one element
export function limits(a, towerOpen = true) {
  if (a.kind === 'G') return 'From the ground up to the Class E floor above it.';
  if (a.kind === 'E700') return 'From 700 ft above the ground up to, but not including, 18,000 ft MSL.';
  if (a.kind === 'E1200') return 'From 1,200 ft above the ground up to, but not including, 18,000 ft MSL.';
  if (a.kind === 'A') return 'From 18,000 ft MSL up to and including FL600.';
  if (a.partTime && !towerOpen) return 'From the surface up to the Class E above it, which goes up to, but not including, 18,000 ft MSL.';
  const lo = a.floor.ref === 'SFC' ? 'From the surface' : `From ${fmt(a.floor.ft)} ft MSL`;
  const hi = a.ceil.ft === 17999 ? 'up to, but not including, 18,000 ft MSL' : `up to ${fmt(a.ceil.ft)} ft MSL`;
  return `${lo} ${hi}.`;
}

// Everything the info card shows for an id (an element or a group). towerOpen: the hour on the page.
export function infoFor(id, { towerOpen = true } = {}) {
  if (!id) return null;
  const a = byId(id);
  if (a) {
    const closed = a.partTime && !towerOpen, kind = closed ? a.partTime.closedKind : a.kind, K = KIND[kind];
    const name = closed ? a.partTime.closedName : a.name;
    const rows = [['Where', limits(a, towerOpen)]];
    if (a.partTime) rows.push(['Hours', a.partTime.note]);
    if (a.times) rows.push(['Active', a.times + (a.agency ? `. Controlling agency: ${a.agency}.` : '.')]);
    if (a.activity) rows.push(['What goes on', a.activity + '.']);
    if (a.kind === 'TFR') rows.push(['Size', `${a.shape.r} NM around the fire, up to ${fmt(a.ceil.ft)} ft MSL (about 2,000 ft above the highest ground in it). Wildfire TFRs are normally within 3 NM and 2,000 ft above the surface.`]);
    return { id, kind, color: STYLE[kind].glow, said: STYLE[kind].said, name, idea: K.idea, rows, need: K.need, chart: K.chart, srcs: K.srcs };
  }
  if (id === 'sua') {
    const list = AIRSPACE.filter((x) => x.group === 'sua');
    return { id, kind: 'R', color: '#c7a6ff', said: 'Special use airspace', name: 'Special use airspace',
      idea: 'Areas where some flying is limited or hazardous. Pick one to see its rule.',
      rows: list.map((x) => [STYLE[x.kind].said, `${x.label}: ${limits(x)} ${KIND[x.kind].need[0]}`]), need: [], chart: 'Blue hatched borders where you need permission or must stay out (restricted, prohibited); magenta hatched borders where you may fly with care (MOA, alert area).', srcs: [src('AIM 3-4', AIM(4)), src('14 CFR 91.133', CFR('91.133'))] };
  }
  const kind = KIND_OF_GROUP[id]; if (!kind) return null;
  const K = KIND[kind], parts = AIRSPACE.filter((x) => x.group === id);
  const rows = parts.length > 1 ? parts.map((x) => [x.name.replace(/^.*?, /, ''), limits(x)]) : parts.length ? [['Where', limits(parts[0], towerOpen)]] : [];
  return { id, kind, color: STYLE[kind].glow, said: STYLE[kind].said, name: GROUP_NAME[id], idea: K.idea, rows, need: K.need, chart: K.chart, srcs: K.srcs };
}
export { REGION, airport, sayLimit };
