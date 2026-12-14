// Section 9, Part 5: the XYZ VOR. Radials, the course deviation indicator (needle, TO/FROM flag), the Morse identifier
// and the "which airplane is where" picture problems. No DOM here, so the page and check-nav.mjs read the same logic.
// Sources (read Dec 14 2026):
//   PHAK 16-22 to 16-26: a VOR gives magnetic bearings to and from the station; centering the needle with the course
//     selector shows the radial (FROM) or its reciprocal (TO); the needle shows where the selected course is, whatever
//     the heading; flying toward the station with FROM (or away with TO) reverses the needle; at the station the needle
//     swings and TO changes to FROM. Each dot is about 2° (Figure 16-29). Identify by Morse code (or voice "VOR").
//   IFH (FAA-H-8083-15B) 9-11: full deflection is 12° or more; the edge of the center circle is 2°, each dot 2° more.
//   AIM 1-1-3: identify only by the Morse code or the recorded voice; during maintenance the ident is removed or is
//     T-E-S-T. AIM 1-1-7: the VOR's coded tone is 1020 Hz.
import { REGION, meridianLean, norm360, D2R, trueToMag, magToTrue, gridBearing, distNm } from './navgeo.js';
import { sdiff, rng } from './navmath.js';

export const VOR = REGION.navaids[0];                                 // { id: 'XYZ', name, freq, x, y, elev }
export const VXY = [VOR.x, VOR.y];
const LEAN = meridianLean(VOR.x, VOR.y);

// ---------------------------------------------------------------- radials: magnetic bearings FROM the station
// measured against true north at the station, then the region's 10°W added (the rose is drawn to magnetic north)
export const radialAt = (x, y) => (distNm(VXY, [x, y]) < 1e-6 ? null : trueToMag(gridBearing(VXY, [x, y]) - LEAN));
// a point on a radial at a distance (NM)
export const onRadial = (radial, nm) => { const g = (magToTrue(radial) + LEAN) * D2R; return [VOR.x + Math.sin(g) * nm, VOR.y + Math.cos(g) * nm]; };
// the grid angle (degrees clockwise from the chart's up) of a magnetic direction at the station, for drawing
export const gridOfMag = (m) => norm360(magToTrue(m) + LEAN);

// ---------------------------------------------------------------- the course deviation indicator
// obs: the course set on the course selector (°M). Returns the flag ('TO' | 'FROM' | 'OFF'), the needle's deflection in
// degrees (+ right: the course is to the right of you when you fly the selected course), dots (the deflection in 2°
// steps: the center circle's edge is 2°, each dot 2° more, full deflection at 12°: IFH 9-11), and the radial.
export const FULL = 12, AMBIG = 3, CONE = 0.35;
export function cdi(obs, x, y) {
  const dist = distNm(VXY, [x, y]), r = radialAt(x, y);
  if (r == null || dist < CONE) return { flag: 'OFF', dev: 0, dots: 0, radial: r, dist, why: 'station' };
  const d = sdiff(r, obs);
  if (Math.abs(Math.abs(d) - 90) < AMBIG) return { flag: 'OFF', dev: 0, dots: 0, radial: r, dist, why: 'abeam' };
  const dev = Math.abs(d) < 90 ? -d : sdiff(r, obs + 180), flag = Math.abs(d) < 90 ? 'FROM' : 'TO';
  const c = Math.max(-FULL, Math.min(FULL, dev));
  return { flag, dev, dots: c / 2, full: Math.abs(dev) >= FULL, radial: r, dist };
}
// the needle in words, counted the IFH's way (9-11): the center circle's edge is 2°, the first dot past it 4°, each
// further dot 2° more; at the stop, 12° or more
export function needleWords(dev) {
  const a = Math.abs(dev), side = dev > 0 ? 'right' : 'left';
  if (a < 1) return 'centered';
  if (a >= FULL - 0.5) return `full scale ${side}`;
  if (a < 3) return `at the center circle, ${side}`;
  const n = Math.round((a - 2) / 2 * 2) / 2;
  return `${n % 1 ? n.toFixed(1) : n} dot${n === 1 ? '' : 's'} ${side}`;
}
// what the needle tells a pilot flying the selected course: 'center' | 'left' | 'right' (which way the course is)
export const needleSide = (c, tol = 1) => (c.flag === 'OFF' ? 'off' : Math.abs(c.dev) <= tol ? 'center' : c.dev > 0 ? 'right' : 'left');
// to fly TO the station from where you are: the course to set (the reciprocal of your radial)
export const toCourse = (x, y) => norm360(radialAt(x, y) + 180) || 360;

// ---------------------------------------------------------------- the Morse identifier (International Morse Code)
export const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--',
  N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..' };
export const morseOf = (id) => String(id).toUpperCase().split('').map((c) => MORSE[c] || '').join(' ');
// the tones of an identifier: [{ t, dur }] in units (dot 1, dash 3, gap in a letter 1, between letters 3)
export function morseTones(id) {
  const out = []; let t = 0;
  String(id).toUpperCase().split('').forEach((ch, i) => { if (i) t += 2; for (const s of MORSE[ch] || '') { const d = s === '-' ? 3 : 1; out.push({ t, dur: d, ch }); t += d + 1; } });
  return { tones: out, len: t };
}
export const TONE_HZ = 1020;                                          // AIM 1-1-7: the VOR's coded tone

// ---------------------------------------------------------------- "Which airplane is where": the picture problem
// Four airplanes round the station, each where the instrument would read differently; one matches the instrument.
// The classic: the course selector set, a TO or FROM flag, the needle left or right or centred. Seeded.
export function whichProblem(seed) {
  const R = rng(seed);
  const obs = (1 + Math.floor(R() * 36)) * 10, off = [6, 8, 10, 14, 20][Math.floor(R() * 5)], dist = 7 + Math.floor(R() * 4);
  // the four: FROM side right and left of the course line, TO side right and left (radials obs ± off, obs + 180 ± off)
  const spots = [
    { r: norm360(obs + off) || 360, k: 'from-cw' }, { r: norm360(obs - off) || 360, k: 'from-ccw' },
    { r: norm360(obs + 180 + off) || 360, k: 'to-cw' }, { r: norm360(obs + 180 - off) || 360, k: 'to-ccw' },
  ];
  const pts = spots.map((s, i) => { const [x, y] = onRadial(s.r, dist + (i % 2) * 0.6); return { ...s, x, y, hdg: Math.floor(R() * 36) * 10, c: cdi(obs, x, y) }; });
  const ans = Math.floor(R() * 4), shown = pts[ans].c;
  const letters = ['A', 'B', 'C', 'D'];
  return { seed, obs, off, dist, pts: pts.map((p, i) => ({ ...p, letter: letters[i] })), answer: ans, shown: { flag: shown.flag, dev: shown.dev, dots: shown.dots } };
}
// naming the mistake when the wrong airplane is picked
export function whichWhy(p, pick) {
  const a = p.pts[p.answer], b = p.pts[pick]; if (pick === p.answer) return null;
  if (a.c.flag !== b.c.flag && Math.sign(a.c.dev) !== Math.sign(b.c.dev)) return { kind: 'vor-flag', say: `Airplane ${b.letter} would show ${b.c.flag}, not ${a.c.flag}. FROM means you are on the side of the station the course points to (the radial ${String(p.obs).padStart(3, '0')}° side); TO means the other side.` };
  if (a.c.flag !== b.c.flag) return { kind: 'vor-flag', say: `Airplane ${b.letter} is on the other side of the station: it would show ${b.c.flag}. With ${a.c.flag}, look on the ${a.c.flag === 'FROM' ? 'side the selected course points to' : 'side the selected course comes from'}.` };
  return { kind: 'vor-needle', say: `Airplane ${b.letter} is on the right side of the station, but the needle would point the other way. The needle points toward the course line as if you flew the selected course: needle ${a.c.dev > 0 ? 'right' : 'left'}, the line is to your ${a.c.dev > 0 ? 'right' : 'left'}.` };
}
