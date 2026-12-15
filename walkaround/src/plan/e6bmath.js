// The arithmetic the E6B copy (e6b.js) needs, with the same names Section 9's navmath.js uses, built on this module's
// own calc.js so no Section 9 or 172 POH data comes along. Sources: PHAK 16-13 to 16-15 (the wind triangle),
// PHAK 8-9 (true airspeed: the flight computer, or about 2% per 1,000 ft as a rule of thumb).
import { norm360, windTriangle } from './calc.js';
export { norm360 };
export const sdiff = (a, b) => ((((a - b) % 360) + 540) % 360) - 180;
export const d3 = (d) => String(Math.round(norm360(d)) || 360).padStart(3, '0');
/** Section 9's call shape: windTri(tc, tas, { dir, spd }) -> { wca, th, gs, cross, head } or null */
export function windTri(tc, tas, w) {
  const r = windTriangle({ tc, tas, wd: w.dir, ws: w.spd }); if (!r) return null;
  const b = ((w.dir - tc) * Math.PI) / 180;
  return { ...r, cross: w.spd * Math.sin(b), head: w.spd * Math.cos(b) };
}
export const tasRule = (cas, altFt) => cas * (1 + (0.02 * altFt) / 1000);
export const pressRatio = (paFt) => Math.pow(1 - 6.8756e-6 * paFt, 5.2559);
export const isaC = (paFt) => 15 - (1.98 * paFt) / 1000;
export const tasExact = (cas, paFt, oatC) => cas * Math.sqrt((1 / pressRatio(paFt)) * ((oatC + 273.15) / 288.15));
