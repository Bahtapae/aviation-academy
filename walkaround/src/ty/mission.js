// Test Yourself, Stage 3: the flights. A mission is one day at Aviationary Field: where the airplane is parked, the wind,
// the traffic in the pattern and at most one surprise. The dispatch sheet, the ATIS, the controllers and the airport all
// read the same values, so what the student is told before the flight always matches what happens in it.
import AIRPORTS from '../ap/airports.json';
const AP = AIRPORTS.KXYZ;

export const WINDS = {
  calm: { dir: 0, kt: 0, label: 'Calm', metar: '00000KT' },
  n5: { dir: 360, kt: 5, label: '360° at 5 kt (straight down runway 36)', metar: '36005KT' },
  x10: { dir: 310, kt: 10, label: '310° at 10 kt (a crosswind from the left on runway 36)', metar: '31010KT' },
};
// where the airplane is parked: main ramp tie-down spots 1 to 8 (the diagram's numbers), or the T-hangars
export function spotPose(m) {
  if (m.ramp === 'th') return { x: -520, y: 1228, hdg: 90, name: 'the T-hangars (your hangar row, nose out)' };
  const n = Math.min(8, Math.max(1, m.spot || 5)), S = AP.spots;
  return { x: S.x - 5, y: S.y0 + (n - 1) * S.dy, hdg: S.hdg, spot: n, name: `main ramp, spot ${n}` };
}
export const MISSIONS = {
  main: { id: 'main', label: "Today's flight", desc: 'Main ramp, spot 5. Wind straight down runway 36, a Skylane in the pattern.', ramp: 'main', spot: 5, wind: 'n5', trf: 'ke', occupied: false, surprise: null },
  th: { id: 'th', label: 'Another day: the T-hangars', desc: 'Calm wind. Your route out and back crosses runway 27 at Charlie. A Skyhawk ahead of you on final.', ramp: 'th', spot: 0, wind: 'calm', trf: 'sk', occupied: false, surprise: null },
  busy: { id: 'busy', label: 'Busy afternoon', desc: 'Spot 2, a crosswind from the left, and the Skyhawk ahead of you does not leave the runway.', ramp: 'main', spot: 2, wind: 'x10', trf: 'sk', occupied: true, surprise: null },
  fresh: { id: 'fresh', label: 'A fresh flight', desc: 'A new day each time: the parking place, the wind and the traffic change, and one thing will surprise you.' },
};
// a new day: ramp, spot, wind and traffic drawn at random, and exactly one surprise
export function freshMission(seed) {
  let a = seed >>> 0; const rnd = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = (l) => l[Math.floor(rnd() * l.length)];
  const ramp = rnd() < 0.35 ? 'th' : 'main';
  const surprise = pick(ramp === 'main' ? ['reroute', 'wind', 'occupied'] : ['wind', 'occupied']);
  const m = { id: 'fresh', seed, ramp, spot: ramp === 'main' ? 1 + Math.floor(rnd() * 8) : 0, wind: pick(['n5', 'calm', 'x10']), trf: surprise === 'occupied' ? 'sk' : pick(['ke', 'sk']), occupied: surprise === 'occupied', surprise: surprise === 'occupied' ? null : surprise };
  return m;
}
export function missionOf(id, seed) { return id === 'fresh' ? freshMission(seed) : { ...MISSIONS[id] }; }

// the parts of the flight a student can practise on their own (and where a crash sends them back to)
export const PARTS = [
  { id: 'taxi', label: 'Taxi out', desc: 'Engine running at your parking place: the ATIS, Ground, the taxi to runway 36 and the run-up.' },
  { id: 'depart', label: 'Departure', desc: 'At the hold line on Alpha One, run-up done: Tower, waiting, lining up, taking off.' },
  { id: 'pattern', label: 'Pattern', desc: 'On the downwind at 2,450 ft: the traffic call, the landing clearance, the approach.' },
  { id: 'land', label: 'Approach and landing', desc: 'On final, 1.3 miles out, cleared to land: continue, or go around.' },
  { id: 'in', label: 'Taxi in and park', desc: 'Rolling out after the landing: off the runway, Ground, the taxi back, parking and shutdown.' },
];

export function metar(m) { return `KXYZ 101652Z ${WINDS[m.wind].metar} 10SM FEW045 18/06 A3002`; }
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// the dispatch sheet: everything a pilot has before walking out to the airplane
export function dispatchHTML(m, mode, part) {
  const sp = spotPose(m), w = WINDS[m.wind], back = m.ramp === 'th' ? 'the T-hangars' : `spot ${sp.spot} on the main ramp`;
  const route = m.ramp === 'th' ? 'From the T-hangars your taxi route crosses runway 27 on Charlie (hot spot HS 1): expect to hold short of it.' : 'From the main ramp, Taxiway Alpha runs south to runway 36 at Alpha One.';
  const rows = [
    ['Call sign', 'Cessna One Seven Two Alpha Victor (N172AV), a Cessna 172S. Say all of it on first contact.'],
    ['Airport', `Aviationary Field (KXYZ), made up for this course. Class D: a control tower, open 6 AM to 10 PM. Field elevation ${AP.elev_ft.toLocaleString('en-US')} ft. Runway 18/36 is 5,000 × 100 ft; runway 9/27 crosses it.`],
    ['Parked at', sp.name.charAt(0).toUpperCase() + sp.name.slice(1) + '.'],
    ['The flight', `One trip around the traffic pattern from runway 36: left closed traffic at 2,450 ft (1,000 ft above the field), a full-stop landing, then taxi back to ${back} and shut down.`],
    ['Weather', `<span class="mono">${esc(metar(m))}</span><br>Wind ${esc(w.label)}, visibility 10 miles, a few clouds at 4,500 ft, 18 °C, dew point 6 °C, altimeter 30.02. The ATIS has the current information.`],
    ['Frequencies', 'ATIS <b>125.65</b> · Ground <b>121.70</b> · Tower <b>118.30</b>'],
    ['Notes', `${route} Hot spot HS 1: Taxiways Alpha and Charlie cross runway 27; read back all hold short instructions. Runway 18 has a displaced threshold.`],
  ];
  const modeTxt = mode === 'checkride' ? '<b>Checkride (simulated assessment).</b> No hints, no step guide and no right or wrong on the radio while you fly: the airport diagram and the checklists stay available. Everything is recorded for the debrief.' : '<b>Practice.</b> The guide shows each step, the diagram shows your route, and the radio tells you right away what was right or wrong.';
  const partTxt = part ? `<p class="note">Practising one part: <b>${esc(PARTS.find((p) => p.id === part)?.label || part)}</b>. The flight goes on from there to the shutdown.</p>` : '';
  return `<table class="disp">${rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('')}</table><p class="note">${modeTxt}</p>${partTxt}`;
}
