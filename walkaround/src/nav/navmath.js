// Section 9, Parts 2 and 3: the arithmetic of a leg. The wind triangle, the heading ladder (true course to compass
// heading), the deviation card, time, distance, groundspeed, fuel and true airspeed. No DOM and no three.js here, so
// the page, the lessons, the E6B and check-nav.mjs read the same figures (check-nav re-does every one its own way).
// Directions in degrees: T from true north, M from magnetic north, C from the compass. Speeds in knots, distances NM.
// Sources (read Dec 14 2026): PHAK 16-7 to 16-15 (variation, deviation, wind triangle, time-speed-distance, fuel),
// PHAK 8-9 (true airspeed and its 2% rule of thumb), PHAK 8-24 to 8-27 (the magnetic compass and its errors).
import { norm360, VARIATION, VAR_W, LEGS, D2R } from './navgeo.js';
import { CRUISE, TFD, AC } from '../wb/data.js';

export { norm360, VARIATION, VAR_W };
export const sdiff = (a, b) => ((((a - b) % 360) + 540) % 360) - 180;   // a minus b, from -180 to 180
export const r1 = (v) => Math.round(v * 10) / 10;
export const d3 = (d) => String(Math.round(norm360(d)) || 360).padStart(3, '0');

// ---------------------------------------------------------------- the wind triangle (PHAK 16-13 to 16-15)
// tc in °T, tas in knots, wind { dir: where it blows FROM in °T, spd: knots }. WCA is + to the right (wind from the
// right: head right, add it to the course; from the left: subtract). Null when the crosswind is more than the TAS.
export function windTri(tc, tas, w) {
  const b = (w.dir - tc) * D2R, cross = w.spd * Math.sin(b), head = w.spd * Math.cos(b);
  if (Math.abs(cross) >= tas) return null;
  const wca = Math.asin(cross / tas) / D2R, gs = tas * Math.cos(wca * D2R) - head;
  return { wca, th: norm360(tc + wca), gs, cross, head };
}
// flying a heading with no correction: where the airplane goes over the ground (track) and how fast
export function drift(hdg, tas, w) {
  const h = hdg * D2R, wt = (w.dir + 180) * D2R;
  const gx = tas * Math.sin(h) + w.spd * Math.sin(wt), gy = tas * Math.cos(h) + w.spd * Math.cos(wt);
  const track = norm360(Math.atan2(gx, gy) / D2R);
  return { track, gs: Math.hypot(gx, gy), drift: sdiff(track, hdg) };
}

// ---------------------------------------------------------------- variation (PHAK 16-7, 16-8): west is best (add), east is least (subtract)
export const varAdd = (v) => (v.dir === 'W' ? v.deg : -v.deg);               // degrees to add to a true direction
export const varText = (v) => `${v.deg}°${v.dir}`;

// ---------------------------------------------------------------- the deviation card of N172AV. FICTIONAL values, made for this course
// Like PHAK Figure 16-12: "For" a magnetic heading, "Steer" a compass heading, every 30°. Between two entries the
// correction is worked out in proportion (PHAK 16-8: "interpolate mentally").
export const DEVCARD = { reg: 'N172AV', fictional: true,
  for: [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330],
  steer: [359, 29, 61, 91, 119, 151, 182, 213, 243, 272, 302, 331] };   // N to 120 as printed on the 3D model's placard (c172s.glb, lbl_deviation)
export const cardDev = (card = DEVCARD) => card.for.map((f, i) => sdiff(card.steer[i], f));
export function devAt(mh, card = DEVCARD) {
  const dv = cardDev(card), m = norm360(mh), i = Math.floor(m / 30) % 12, j = (i + 1) % 12, f = (m - i * 30) / 30;
  return dv[i] + (dv[j] - dv[i]) * f;
}

// ---------------------------------------------------------------- the heading ladder
// True course -> wind correction -> true heading -> variation -> magnetic heading -> deviation -> compass heading.
// The way a nav log does it: each rung in whole degrees, worked from the rounded rung above it, so the numbers add up
// on paper. exact: the same without rounding (for checks).
export const RUNGS = [
  { k: 'tc', name: 'True course', unit: 'T' }, { k: 'wca', name: 'Wind correction', unit: '' }, { k: 'th', name: 'True heading', unit: 'T' },
  { k: 'var', name: 'Variation', unit: '' }, { k: 'mh', name: 'Magnetic heading', unit: 'M' }, { k: 'dev', name: 'Deviation', unit: '' }, { k: 'ch', name: 'Compass heading', unit: 'C' }];
// The paper numbers (wca, gs) come from the course rounded to a whole degree, as the student measured it and as the E6B
// is set; exact (for the 3D flight along the drawn line) from the course as drawn.
export function ladder({ tc, tas, wind, variation = VARIATION, card = DEVCARD }) {
  const tcR = Math.round(norm360(tc)) || 360;
  const W = wind ? windTri(tc, tas, wind) : { wca: 0, th: tc, gs: tas }, P = wind ? windTri(tcR, tas, wind) : { wca: 0, th: tcR, gs: tas };
  if (!W || !P) return null;
  const wcaR = Math.round(P.wca), thR = norm360(tcR + wcaR) || 360, va = varAdd(variation);
  const mhR = norm360(thR + va) || 360, devR = Math.round(devAt(mhR, card)), chR = norm360(mhR + devR) || 360;
  const mhX = norm360(W.th + va);
  return { tc: tcR, wca: wcaR, th: thR, var: va, mh: mhR, dev: devR, ch: chR, gs: P.gs, gsR: Math.round(P.gs), paper: { wca: P.wca, gs: P.gs, cross: P.cross, head: P.head },
    exact: { tc, wca: W.wca, th: W.th, mh: mhX, dev: devAt(mhX, card), ch: norm360(mhX + devAt(mhX, card)), gs: W.gs, cross: W.cross, head: W.head } };
}
export const sideWord = (wca) => (Math.abs(wca) < 0.5 ? 'none' : wca > 0 ? 'right' : 'left');

// ---------------------------------------------------------------- time, speed, distance and fuel (PHAK 16-11, 16-12)
export const hours = (nm, gs) => nm / gs;                       // T = D / GS
export const minutes = (nm, gs) => (nm / gs) * 60;
export const fuelGal = (gph, h) => gph * h;
export const nmPerMin = (gs) => gs / 60;                         // the shortcut: groundspeed / 60
// true airspeed: the PHAK 8-9 rule of thumb (add 2% to the CAS for each 1,000 ft of altitude), and the flight
// computer's way (CAS corrected for pressure and temperature; standard atmosphere, compressibility left out)
export const tasRule = (cas, altFt) => cas * (1 + 0.02 * altFt / 1000);
export const pressRatio = (paFt) => Math.pow(1 - 6.8756e-6 * paFt, 5.2559);   // P / P0, standard atmosphere
export const isaC = (paFt) => 15 - 1.98 * paFt / 1000;
export const tasExact = (cas, paFt, oatC) => cas * Math.sqrt((1 / pressRatio(paFt)) * ((oatC + 273.15) / 288.15));

// ---------------------------------------------------------------- the 172S cruise and climb tables (Section 5's transcription)
// Section 5 shows these as a third-party transcription of the 172S handbook, not checked against a handbook page, and so
// does this section. Interpolated in a straight line between two rows of the same RPM, as a pilot does.
export function cruiseAt(paFt, rpm = 2500) {
  const rows = CRUISE.rows.filter((r) => r[1] === rpm).sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < rows.length - 1; i++) {
    const [p0, , b0, k0, g0] = rows[i], [p1, , b1, k1, g1] = rows[i + 1];
    if (paFt >= p0 && paFt <= p1) { const f = (paFt - p0) / (p1 - p0); return { pa: paFt, rpm, bhp: b0 + (b1 - b0) * f, ktas: k0 + (k1 - k0) * f, gph: g0 + (g1 - g0) * f, rows: [rows[i], rows[i + 1]], f }; }
  }
  return null;
}
export function climbFrom(fieldFt, toFt) {
  const at = (ft, col) => { const R = TFD.rows; for (let i = 0; i < R.length - 1; i++) if (ft >= R[i][0] && ft <= R[i + 1][0]) { const f = (ft - R[i][0]) / (R[i + 1][0] - R[i][0]); return R[i][col] + (R[i + 1][col] - R[i][col]) * f; } return null; };
  return { min: at(toFt, 3) - at(fieldFt, 3), gal: at(toFt, 4) - at(fieldFt, 4), nm: at(toFt, 5) - at(fieldFt, 5), from: fieldFt, to: toFt };
}
export const TAXI_GAL = AC.taxiLb / AC.fuelLbPerGal;              // 8 lb for engine start, taxi and runup (172S Section 6 sample)

// ---------------------------------------------------------------- the trip: one leg, the same numbers in Parts 2, 3 and the nav log
// The forecast wind and the day are fictional (a standard day). The cruise and climb numbers come from the tables above.
// The leg starts with a climb: the climb table gives its time, fuel and (still-air) distance from the field to 6,500 ft;
// the rest of the leg is flown at the cruise groundspeed (PHAK 16-12: plan start-up and taxi, the higher burn of the
// climb, and the cruise).
export const TRIP = (() => {
  const L = LEGS.practice, alt = 6500, cr = cruiseAt(alt, 2500), tas = Math.round(cr.ktas), gph = Math.round(cr.gph * 10) / 10;
  const wind = { dir: 320, spd: 30 };                            // forecast wind at 6,500 ft, from 320° TRUE (winds aloft are true)
  const atis = { dir: 340, spd: 12 };                            // what the ATIS says on the ground: MAGNETIC (fictional)
  const lad = ladder({ tc: L.tc, tas, wind });
  const nm = Math.round(L.nm * 10) / 10, gs = lad.gsR, ete = minutes(nm, gs);   // ete: the whole leg as if at cruise
  const climb = climbFrom(1450, alt);
  const climbR = { min: Math.round(climb.min * 10) / 10, gal: Math.round(climb.gal * 10) / 10, nm: Math.round(climb.nm * 10) / 10 };
  const cruiseNm = Math.round((nm - climbR.nm) * 10) / 10, cruiseMin = minutes(cruiseNm, gs), cruiseGal = fuelGal(gph, hours(cruiseNm, gs));
  const taxi = Math.round(TAXI_GAL * 10) / 10;
  return { L, nm, alt, rpm: 2500, cruise: cr, tas, gph, wind, atis, lad, gs, ete, eteR: Math.round(ete), climb, climbR, taxi, cruiseNm, cruiseMin, cruiseGal,
    total: { min: climbR.min + cruiseMin, gal: taxi + climbR.gal + cruiseGal } };
})();

// ---------------------------------------------------------------- the nav log rows of the leg (in order from KXYZ)
// cps: [{ id, name, nm (along the leg) }]. The top of climb (TOC) is a row: up to it, time and fuel come from the climb
// table (still air); after it, from the cruise groundspeed and fuel flow.
export function navlogRows(cps, { gs = TRIP.gs, gph = TRIP.gph } = {}) {
  const C = TRIP.climbR, list = [...cps.map((c) => ({ id: c.id, name: c.name, at: c.nm })), { id: 'toc', name: 'Top of climb, 6,500 ft', at: C.nm, toc: true }]
    .filter((c) => c.at > 0 && c.at < TRIP.nm).sort((a, b) => a.at - b.at);
  list.push({ id: 'apt:KXYW', name: 'Cedar Flats (KXYW)', at: TRIP.nm });
  const rows = []; let last = 0, t = 0, f = 0;
  for (const c of list) {
    const leg = c.at - last;
    // before the TOC, time and fuel are the climb's, in proportion to distance; after it, cruise
    let min, gal;
    if (c.at <= C.nm + 1e-9) { min = C.min * leg / C.nm; gal = C.gal * leg / C.nm; }
    else if (last < C.nm - 1e-9) { const a = C.nm - last, b = c.at - C.nm; min = C.min * a / C.nm + minutes(b, gs); gal = C.gal * a / C.nm + gph * hours(b, gs); }
    else { min = minutes(leg, gs); gal = gph * hours(leg, gs); }
    t += min; f += gal;
    rows.push({ id: c.id, name: c.name, toc: !!c.toc, at: c.at, leg, rem: TRIP.nm - c.at, climb: c.at <= C.nm + 1e-9, ete: min, cum: t, gal, fuelCum: f });
    last = c.at;
  }
  return rows;
}

// ---------------------------------------------------------------- problems for "Another one" (seeded, so a saved problem comes back the same)
export function rng(seed) {
  let s = ((Math.imul(seed >>> 0, 2654435761) ^ 0x9E3779B9) >>> 0) || 1;
  const next = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  for (let i = 0; i < 6; i++) next();                              // stir, so seeds 1, 2, 3 do not start alike
  return next;
}
export const newSeed = () => 1 + Math.floor(Math.random() * 2147483646);
// Part 2: a course on another chart (not this region's: its variation is fixed at 10°W), a winds-aloft forecast in °T,
// a variation east or west so both directions get practice, and N172AV's deviation card. Kept away from x.5 roundings.
const frac5 = (v) => Math.abs((((v % 1) + 1) % 1) - 0.5);
export function headingProblem(seed) {
  const R = rng(seed);
  for (let k = 0; k < 200; k++) {
    const tc = 1 + Math.floor(R() * 360), tas = [100, 105, 110, 115, 120][Math.floor(R() * 5)];
    const wind = { dir: (1 + Math.floor(R() * 36)) * 10, spd: 10 + Math.floor(R() * 6) * 5 };
    const variation = { deg: 3 + Math.floor(R() * 14), dir: R() < 0.5 ? 'E' : 'W' };
    const lad = ladder({ tc, tas, wind, variation });
    if (!lad || Math.abs(lad.wca) < 3 || Math.abs(lad.wca) > 15 || frac5(lad.exact.wca) < 0.15 || frac5(devAt(lad.mh)) < 0.15) continue;
    return { seed, tc, tas, wind, variation, lad };
  }
  return null;
}
// the guided problem of Part 2 (fixed): wind from the left and an EAST variation, the opposite of the trip
export const GUIDED2 = (() => { const p = { tc: 239, tas: 115, wind: { dir: 160, spd: 20 }, variation: { deg: 10, dir: 'E' } }; return { ...p, seed: 0, lad: ladder(p) }; })();
// Part 3: a distance, a groundspeed made from a table row and a wind component, a fuel flow, and one piece of extra
// information that the question does not need (the test trap, RS-10)
const EXTRA = [
  (R) => ({ say: `Climb rate on departure: ${[600, 650, 700][Math.floor(R() * 3)]} ft per minute.`, kind: 'climb' }),
  (R) => ({ say: `Field elevation: ${(1200 + Math.floor(R() * 8) * 100).toLocaleString('en-US')} ft MSL.`, kind: 'elev' }),
  (R) => ({ say: `Indicated airspeed in cruise: ${95 + Math.floor(R() * 8)} KIAS.`, kind: 'ias' }),
  (R) => ({ say: `Departure time: ${10 + Math.floor(R() * 5)}:${['05', '20', '35', '50'][Math.floor(R() * 4)]} local.`, kind: 'clock' }),
];
export function tsdProblem(seed) {
  const R = rng(seed), rows = CRUISE.rows.filter((r) => r[1] <= 2600);
  const row = rows[Math.floor(R() * rows.length)], tas = row[3], gph = row[4];
  const comp = (5 + Math.floor(R() * 6) * 3) * (R() < 0.65 ? 1 : -1);      // + headwind, - tailwind
  const gs = tas - comp, nm = 15 + Math.floor(R() * 46);
  const extra = EXTRA[Math.floor(R() * EXTRA.length)](R);
  const h = hours(nm, gs);
  return { seed, pa: row[0], rpm: row[1], tas, gph, comp, gs, nm, extra, min: h * 60, gal: fuelGal(gph, h) };
}
