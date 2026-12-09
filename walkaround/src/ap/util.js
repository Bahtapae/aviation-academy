// Section 7: small helpers shared by the Study engine and the activity files.
import AP from './airports.json';
import { roundPath } from './path.js';
export { AP, roundPath };
export const K = AP.KXYZ, W = AP.KXYW;
const COMPASS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
export const compass = (deg) => COMPASS[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// a runway holding position by its id on the diagram ('hold:A:9/27:S')
export function holdXY(id) { const [, twy, rwy, side] = id.split(':'); return K.holds.find((x) => x.twy === twy && x.rwy === rwy && x.hold === side) || { x: 0, y: 0 }; }
// a two-column table: [[row heading, text], ...]
export const tbl = (rows, head) => `<table class="kv">${head ? `<tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>` : ''}${rows.map((r) => `<tr>${r.map((x, k) => (k ? `<td>${x}</td>` : `<th scope="row">${x}</th>`)).join('')}</tr>`).join('')}</table>`;
// a transmission as a quotation
export const q = (line) => `<p class="quote">“${esc(line.parts.map((p) => p.t).join(''))}”</p>`;
export const say = (line) => line.parts.map((p) => p.t).join('');
// parked airplanes on the main ramp (spots 2, 3, 5 and 8), nose east like yours
export function parked(S) { for (const n of [2, 3, 5, 8]) S.setOther('k' + n, { x: -195, y: K.spots.y0 + (n - 1) * K.spots.dy, hdg: 90 }); }
// where a sign panel is (from the airport build), for labels in the 3D view
export function panel(S, signName, text, dz = 0.9) { const s = S.signs.find((x) => x.name === signName); const p = s && s.panels.find((x) => x.text === text); return p ? { x: p.c[0], y: p.c[1], z: p.c[2] + dz } : { x: 0, y: 0, z: 0 }; }
export const D2R = Math.PI / 180;
// the lights a PAPI shows from a point in the air, nearest the runway last (as seen landing on runway 18, the units
// are left of the runway, so this is left to right): 'W' white, 'R' red. Same rule as the 3D lights.
export function papiSeen(eye) { const P = K.papi; return P.angles.map((a, i) => { const x = P.x0 + i * 9, d = Math.hypot(eye.x - x, eye.y - P.y); return Math.atan2(eye.z - 0.55, d) / D2R > a ? 'W' : 'R'; }).reverse(); }
export const papiHtml = (seen) => `<span class="papi" role="img" aria-label="${seen.map((x) => (x === 'W' ? 'white' : 'red')).join(', ')}">${seen.map((x) => `<i class="${x}"></i>`).join('')}</span>`;
