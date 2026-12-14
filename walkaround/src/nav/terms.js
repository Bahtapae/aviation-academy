// Section 9: the words of navigation, defined once and opened from anywhere. In lesson text, [[key]] or [[key|shown
// words]] becomes an underlined word; tapping it opens a short definition card under its line, with the FAA page the
// definition was checked against (December 14 2026). Tapping again, the card's ×, or Escape closes it.
// Definitions say what a word means, in plain words; the lessons say what to do with it.
import { esc } from '../airspace/ui-common.js';

const PHAK16 = 'https://www.faa.gov/sites/faa.gov/files/18_phak_ch16.pdf';
const PHAK8 = 'https://www.faa.gov/sites/faa.gov/files/10_phak_ch8.pdf';
const GLOSS = 'https://www.faa.gov/sites/faa.gov/files/21_phak_glossary.pdf';
const PCG_B = 'https://www.faa.gov/air_traffic/publications/atpubs/pcg_html/glossary-b.html';
const p16 = (p) => ({ label: `PHAK 16-${p}`, url: `${PHAK16}#page=${p}` });
const g = (w) => ({ label: `PHAK glossary: ${w}`, url: GLOSS });

export const TERMS = {
  course: { label: 'Course', def: 'The intended direction of flight, measured in degrees clockwise from north. On the chart it is the line you draw from one airport to the next.', src: [g('Course'), p16(10)] },
  heading: { label: 'Heading', def: 'The direction the nose of the airplane points.', src: [g('Heading'), p16(9)] },
  track: { label: 'Track', def: 'The path the airplane actually makes over the ground. With the right wind correction, track and course are the same.', src: [g('Track'), p16(10)] },
  groundspeed: { label: 'Groundspeed (GS)', def: 'Your speed over the ground: the true airspeed with the wind added or taken away. It sets how long a leg takes.', src: [{ label: 'PHAK 8-9', url: `${PHAK8}#page=9` }, p16(12)] },
  tas: { label: 'True airspeed (TAS)', def: 'Your real speed through the air: calibrated airspeed corrected for altitude and temperature. It is higher than the airspeed indicator shows when you are high up.', src: [{ label: 'PHAK 8-9', url: `${PHAK8}#page=9` }, g('True airspeed')] },
  wca: { label: 'Wind correction angle (WCA)', def: 'How many degrees you point the nose into the wind, left or right of the course, so the track stays on the course.', src: [p16(9), p16(10)] },
  drift: { label: 'Drift angle', def: 'The angle between where the nose points (heading) and where the airplane goes (track).', src: [g('Drift angle'), p16(9)] },
  variation: { label: 'Variation', def: 'The angle between true north and magnetic north where you are. It is there because the magnetic north pole is not at the true north pole.', src: [g('Variation'), p16(6)] },
  deviation: { label: 'Deviation', def: 'A compass error caused by magnetism inside the airplane: the engine, radios, wiring. It is different on each heading, so you read it from the deviation card next to the compass.', src: [g('Deviation'), p16(8)] },
  isogonic: { label: 'Isogonic line', def: 'A line on the chart joining places that have the same variation. On a sectional it is a dashed magenta line with its value, like 10°W.', src: [g('Isogonic lines'), p16(6)] },
  agonic: { label: 'Agonic line', def: 'The line where the variation is zero: true north and magnetic north are in the same direction there.', src: [g('Agonic line'), p16(7)] },
  radial: { label: 'Radial', def: 'A line of magnetic bearing going outward from a VOR station. The 090 radial runs east from the station.', src: [{ label: 'PHAK 16-22', url: `${PHAK16}#page=22` }] },
  vor: { label: 'VOR (VHF omnidirectional range)', def: 'A radio station on the ground. The VOR receiver in the airplane uses its signal to show the radial you are on: the line from the station, measured in degrees clockwise from magnetic north.', src: [g('Very-high frequency omnidirectional range (VOR)'), p16(22)] },
  cdi: { label: 'CDI (course deviation indicator)', def: 'The needle on the VOR instrument. It shows whether the course set on the OBS is to your left or right, and by how much, whatever way the nose points.', src: [g('CDI'), p16(24)] },
  bearing: { label: 'Bearing', def: 'The direction to or from a point, measured clockwise in degrees from true north, magnetic north or another reference.', src: [{ label: 'Pilot/Controller Glossary: Bearing', url: PCG_B }] },
  checkpoint: { label: 'Checkpoint', def: 'A landmark you pick on the chart to check where you are as you fly: big, one of a kind, easy to see from your altitude.', src: [p16(12)] },
  pilotage: { label: 'Pilotage', def: 'Navigating by looking out at landmarks and matching them to the chart.', src: [g('Pilotage'), p16(12)] },
  dr: { label: 'Dead reckoning', def: 'Navigating by working it out: from airspeed, course, heading, wind, groundspeed and time.', src: [g('Dead reckoning'), p16(13)] },
};
// words in the text that open a term without [[ ]] markup (in the step's own sentences only where the author marked them)
const RX = /\[\[([a-z]+)(?:\|([^\]]+))?\]\]/g;
export function terms(html) {
  return String(html).replace(RX, (_, k, shown) => {
    const t = TERMS[k]; if (!t) return shown || k;
    return `<button type="button" class="term" data-term="${k}" aria-expanded="false">${shown || t.label.replace(/ \(.*\)$/, '').toLowerCase()}</button>`;
  });
}
export const stripTerms = (html) => String(html).replace(RX, (_, k, shown) => shown || (TERMS[k] ? TERMS[k].label.replace(/ \(.*\)$/, '').toLowerCase() : k));

// one listener for a container: open / close the definition card under the word's block
export function wireTerms(root, { live } = {}) {
  const close = () => { root.querySelectorAll('.tdef').forEach((n) => n.remove()); root.querySelectorAll('.term[aria-expanded="true"]').forEach((b) => b.setAttribute('aria-expanded', 'false')); };
  root.addEventListener('click', (e) => {
    const x = e.target.closest('.tdef .tx'); if (x) { const b = root.querySelector('.term[aria-expanded="true"]'); close(); b?.focus(); return; }
    const b = e.target.closest('.term'); if (!b || !root.contains(b)) return;
    const open = b.getAttribute('aria-expanded') === 'true'; close(); if (open) return;
    const t = TERMS[b.dataset.term]; if (!t) return;
    const card = document.createElement('div'); card.className = 'tdef'; card.setAttribute('role', 'note'); card.id = 'tdef-' + b.dataset.term;
    card.innerHTML = `<button type="button" class="tx" aria-label="Close the definition">×</button><b>${esc(t.label)}</b><p>${esc(t.def)}</p><p class="src">Source: ${t.src.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join(' · ')}</p>`;
    const host = b.closest('p,li,dd,.say,.wsteps li,.clue,h2,h3') || b.parentElement; host.after(card);
    b.setAttribute('aria-expanded', 'true'); b.setAttribute('aria-controls', card.id);
    if (live) live.textContent = `${t.label}: ${t.def}`;
  });
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.querySelector('.tdef')) { const b = root.querySelector('.term[aria-expanded="true"]'); close(); b?.focus(); e.stopPropagation(); } });
  return { close };
}
// the whole list (Study home: "Words")
export const glossaryHtml = () => `<dl class="gloss">${Object.entries(TERMS).map(([k, t]) => `<div id="g-${k}"><dt>${esc(t.label)}</dt><dd>${esc(t.def)} <span class="src">${t.src.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join(' · ')}</span></dd></div>`).join('')}</dl>`;
