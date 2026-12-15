// Section 11, Step 3 and Step 9: the report decoders. Pure functions, no page code. Each takes the raw text of a
// report and returns its groups in order, every group with a plain-English explanation built from its own numbers and
// the source fact that backs it:  [{ t: 'raw group', x: 'what it means', f: 'fact id', k: 'kind of group' }]
// METAR and TAF follow AIM 7-1-28 (the key to METAR and TAF); winds aloft PHAK 13-12 and testing supplement Figure 17;
// PIREP AIM 7-1-18 (TBL 7-1-18); NOTAMs AIM 5-1-3 and its contractions table. A group the decoder doesn't know is
// returned with k: 'unknown' and says so, so a scenario with a new group shows it rather than hiding it.

const SKY = { FEW: 'few clouds (more than 0/8 to 2/8 of the sky)', SCT: 'scattered clouds (3/8 to 4/8)', BKN: 'broken clouds (5/8 to 7/8)', OVC: 'overcast (8/8)' };
const WX = { HZ: 'haze', BR: 'mist', FG: 'fog', FU: 'smoke', RA: 'rain', SN: 'snow', DZ: 'drizzle', TS: 'thunderstorm', SH: 'showers', VC: 'in the vicinity' };
const n = (s) => Number(s);
const fmt = (x) => x.toLocaleString('en-US');
const sm = (s) => {   // a visibility group: "10SM", "P6SM", "1/2SM", "1 1/2SM"
  const m = s.match(/^(P|M)?(\d+)?(?:\s?(\d)\/(\d))?SM$/); if (!m) return null;
  const v = (m[2] ? n(m[2]) : 0) + (m[3] ? n(m[3]) / n(m[4]) : 0);
  return { v, plus: m[1] === 'P', minus: m[1] === 'M' };
};
/** a wind group: 30008KT, 31012G18KT, VRB03KT, 00000KT */
export function windGroup(s) {
  const m = s.match(/^(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?KT$/); if (!m) return null;
  return { dir: m[1] === 'VRB' ? null : n(m[1]), kt: n(m[2]), gust: m[3] ? n(m[3]) : null, vrb: m[1] === 'VRB', calm: m[1] === '000' && n(m[2]) === 0 };
}
const windText = (w, ref) => w.calm ? 'Wind calm.' : `Wind ${w.vrb ? 'variable' : `from ${String(w.dir).padStart(3, '0')}° ${ref}`} at ${w.kt} knots${w.gust ? `, gusting to ${w.gust}` : ''}.`;
/** a sky group: FEW050 -> { cover: 'FEW', ft: 5000, ceiling: false } */
export function skyGroup(s) {
  const m = s.match(/^(FEW|SCT|BKN|OVC|VV)(\d{3})(CB|TCU)?$/); if (m) return { cover: m[1], ft: n(m[2]) * 100, ceiling: m[1] === 'BKN' || m[1] === 'OVC' || m[1] === 'VV', type: m[3] || '' };
  if (s === 'CLR' || s === 'SKC') return { cover: s, ft: null, ceiling: false };
  return null;
}
/** a weather group (-RA, +TSRA, HZ, VCSH...) or null */
function wxGroup(s) {
  const m = s.match(/^([-+]|VC)?((?:MI|BC|PR|DR|BL|SH|TS|FZ)?)((?:DZ|RA|SN|SG|IC|PL|GR|GS|UP|BR|FG|FU|VA|DU|SA|HZ|PY|PO|SQ|FC|SS|DS)+)$/);
  if (!m) return null;
  const parts = (m[3].match(/../g) || []).map((p) => WX[p] || p);
  const inten = m[1] === '-' ? 'light ' : m[1] === '+' ? 'heavy ' : m[1] === 'VC' ? '' : '';
  return `${m[1] === 'VC' ? 'In the vicinity (5 to 10 SM away): ' : ''}${inten}${m[2] ? (WX[m[2]] || m[2]) + ' of ' : ''}${parts.join(' and ')}.`;
}
const T = (t, x, f, k) => ({ t, x, f, k });

/** METAR (AIM 7-1-28). opts.elev (ft) turns sky heights into MSL in the explanation */
export function decodeMetar(raw, { elev } = {}) {
  const g = raw.trim().split(/\s+/), out = []; let i = 0, rmk = false;
  for (; i < g.length; i++) {
    const s = g[i];
    if (rmk) { out.push(s === 'AO2' ? T(s, 'An automated station with a precipitation discriminator (it can tell rain from snow).', 'metar-ao2', 'rmk') : s === 'AO1' ? T(s, 'An automated station without a precipitation discriminator.', 'metar-ao2', 'rmk') : T(s, 'A remark.', 'metar-key', 'rmk')); continue; }
    if (i === 0 && (s === 'METAR' || s === 'SPECI')) { out.push(T(s, s === 'METAR' ? 'Report type: METAR, the routine hourly observation.' : 'Report type: SPECI, a special observation made because the weather changed.', 'metar-key', 'type')); continue; }
    if (/^K[A-Z0-9]{3}$/.test(s) && out.length <= 1) { out.push(T(s, `Station: ${s} (the ICAO identifier; ${s.slice(1)} in the U.S. form).`, 'metar-key', 'station')); continue; }
    let m;
    if ((m = s.match(/^(\d{2})(\d{2})(\d{2})Z$/))) { out.push(T(s, `Observed on day ${n(m[1])} of the month at ${m[2]}${m[3]}Z (UTC).`, 'metar-key', 'time')); continue; }
    if (s === 'AUTO') { out.push(T(s, 'Automated report: no human observer added to it.', 'metar-key', 'auto')); continue; }
    if (s === 'COR') { out.push(T(s, 'A corrected report.', 'metar-key', 'auto')); continue; }
    const w = windGroup(s); if (w) { out.push(T(s, windText(w, 'true') + ' METAR winds are from TRUE north; the tower and ATIS give them magnetic.', 'wind-true-metar', 'wind')); continue; }
    if (/^\d{3}V\d{3}$/.test(s)) { out.push(T(s, `The wind direction varies between ${s.slice(0, 3)}° and ${s.slice(4)}°.`, 'metar-key', 'wind')); continue; }
    if (/SM$/.test(s)) { const v = sm(s); if (v) { out.push(T(s, `Prevailing visibility ${v.plus ? 'more than ' : v.minus ? 'less than ' : ''}${v.v} statute mile${v.v === 1 ? '' : 's'}.`, 'vis-prevailing', 'vis')); continue; } }
    if (/^\d$/.test(s) && /^\d\/\dSM$/.test(g[i + 1] || '')) { const v = sm(s + ' ' + g[i + 1]); out.push(T(s + ' ' + g[i + 1], `Prevailing visibility ${v.v} statute miles.`, 'vis-prevailing', 'vis')); i++; continue; }
    const k = skyGroup(s);
    if (k) {
      if (k.cover === 'CLR') out.push(T(s, 'Clear: the automated sensor sees no clouds below 12,000 ft. No ceiling.', 'metar-key', 'sky'));
      else if (k.cover === 'SKC') out.push(T(s, 'Sky clear. No ceiling.', 'metar-key', 'sky'));
      else out.push(T(s, `${SKY[k.cover] ? SKY[k.cover][0].toUpperCase() + SKY[k.cover].slice(1) : 'Vertical visibility'} at ${fmt(k.ft)} ft above the ground${elev != null ? ` (about ${fmt(k.ft + elev)} ft MSL)` : ''}. ${k.ceiling ? 'This layer is a CEILING.' : 'Not a ceiling: only BKN, OVC or VV is.'}`, k.ceiling ? 'ceiling-def' : 'metar-key', 'sky'));
      continue;
    }
    if ((m = s.match(/^(M?\d{2})\/(M?\d{2})$/))) { const c = (x) => (x[0] === 'M' ? -n(x.slice(1)) : n(x)); out.push(T(s, `Temperature ${c(m[1])} °C, dew point ${c(m[2])} °C (a spread of ${c(m[1]) - c(m[2])} °C).`, 'metar-key', 'temp')); continue; }
    if ((m = s.match(/^A(\d{2})(\d{2})$/))) { out.push(T(s, `Altimeter setting ${m[1]}.${m[2]} inches of mercury.`, 'metar-key', 'alt')); continue; }
    if (s === 'RMK') { out.push(T(s, 'Remarks follow.', 'metar-key', 'rmk')); rmk = true; continue; }
    const x = wxGroup(s); if (x) { out.push(T(s, x[0].toUpperCase() + x.slice(1), 'metar-key', 'wx')); continue; }
    out.push(T(s, 'A group this decoder does not explain. Look it up in AIM 7-1-28.', 'metar-key', 'unknown'));
  }
  return out;
}

/** the numbers a METAR gives: wind, visibility (SM), ceiling (ft AGL or null) and the lowest cloud */
export function metarValues(raw) {
  const d = decodeMetar(raw), v = { wind: null, visSM: null, visPlus: false, ceilingFt: null, lowest: null, cover: [] };
  for (const g of d) {
    if (g.k === 'wind' && !v.wind) v.wind = windGroup(g.t);
    if (g.k === 'vis') { const s = sm(g.t.replace(' ', ' ')); if (s) { v.visSM = s.v; v.visPlus = s.plus; } }
    if (g.k === 'sky') { const k = skyGroup(g.t); if (k) { v.cover.push(k); if (k.ft != null && v.lowest == null) v.lowest = k; if (k.ceiling && v.ceilingFt == null) v.ceilingFt = k.ft; } }
  }
  return v;
}
/** AIM 7-1-7 flight category from a ceiling (ft or null) and a visibility (SM) */
export function category(ceilingFt, visSM) {
  const c = ceilingFt == null ? Infinity : ceilingFt, vv = visSM == null ? Infinity : visSM;
  if (c < 500 || vv < 1) return 'LIFR';
  if (c < 1000 || vv < 3) return 'IFR';
  if (c <= 3000 || vv <= 5) return 'MVFR';
  return 'VFR';
}

/** TAF (AIM 7-1-28): the groups, and the forecast periods [{ from: 'ddhhmm', to, groups }] */
export function decodeTaf(raw, { elev } = {}) {
  const g = raw.trim().split(/\s+/), out = []; let i = 0;
  for (; i < g.length; i++) {
    const s = g[i]; let m;
    if (i === 0 && s === 'TAF') { out.push(T(s, 'Report type: TAF, a terminal aerodrome forecast for about 5 statute miles around the airport.', 'taf-key', 'type')); continue; }
    if (/^K[A-Z0-9]{3}$/.test(s) && out.length <= 1) { out.push(T(s, `Station ${s}.`, 'taf-key', 'station')); continue; }
    if ((m = s.match(/^(\d{2})(\d{2})(\d{2})Z$/))) { out.push(T(s, `Issued on day ${n(m[1])} at ${m[2]}${m[3]}Z.`, 'taf-key', 'time')); continue; }
    if ((m = s.match(/^(\d{2})(\d{2})\/(\d{2})(\d{2})$/))) { out.push(T(s, `Valid from day ${n(m[1])} at ${m[2]}00Z to day ${n(m[3])} at ${m[4]}00Z.`, 'taf-key', 'valid')); continue; }
    if ((m = s.match(/^FM(\d{2})(\d{2})(\d{2})$/))) { out.push(T(s, `FroM day ${n(m[1])} at ${m[2]}${m[3]}Z: a new forecast starts here and replaces the one before.`, 'taf-key', 'fm')); continue; }
    const w = windGroup(s); if (w) { out.push(T(s, windText(w, 'true') + ' Forecast winds are true, like METAR winds.', 'wind-true-metar', 'wind')); continue; }
    if (/SM$/.test(s)) { const v = sm(s); if (v) { out.push(T(s, v.plus ? `Visibility more than ${v.v} statute miles (P6SM is the TAF's top value).` : `Visibility ${v.v} statute miles.`, 'taf-key', 'vis')); continue; } }
    const k = skyGroup(s);
    if (k) { out.push(T(s, k.ft == null ? 'Sky clear. No ceiling.' : `${SKY[k.cover][0].toUpperCase() + SKY[k.cover].slice(1)} at ${fmt(k.ft)} ft above the ground${elev != null ? ` (about ${fmt(k.ft + elev)} ft MSL)` : ''}. ${k.ceiling ? 'A CEILING.' : 'Not a ceiling.'}`, k.ceiling ? 'ceiling-def' : 'taf-key', 'sky')); continue; }
    const x = wxGroup(s); if (x) { out.push(T(s, x[0].toUpperCase() + x.slice(1), 'taf-key', 'wx')); continue; }
    out.push(T(s, 'A group this decoder does not explain. Look it up in AIM 7-1-28.', 'taf-key', 'unknown'));
  }
  return out;
}
/** the TAF's periods: [{ fromZ: minutes since day start of the TAF's first day, raw groups, wind, visSM, ceilingFt, sky }] */
export function tafPeriods(raw) {
  const g = raw.trim().split(/\s+/), vi = g.findIndex((s) => /^\d{4}\/\d{4}$/.test(s));
  const day0 = n(g[vi].slice(0, 2)), mins = (dd, hh, mm = 0) => (n(dd) - day0) * 1440 + n(hh) * 60 + n(mm);
  const end = mins(g[vi].slice(5, 7), g[vi].slice(7, 9));
  const P = []; let cur = { from: mins(g[vi].slice(0, 2), g[vi].slice(2, 4)), groups: [] };
  for (const s of g.slice(vi + 1)) {
    const m = s.match(/^FM(\d{2})(\d{2})(\d{2})$/);
    if (m) { P.push(cur); cur = { from: mins(m[1], m[2], m[3]), groups: [s] }; } else cur.groups.push(s);
  }
  P.push(cur);
  P.forEach((p, i) => {
    p.to = i < P.length - 1 ? P[i + 1].from : end; p.wind = null; p.visSM = null; p.visPlus = false; p.ceilingFt = null; p.sky = [];
    for (const s of p.groups) { const w = windGroup(s); if (w && !p.wind) p.wind = w; const v = /SM$/.test(s) && sm(s); if (v) { p.visSM = v.v; p.visPlus = v.plus; } const k = skyGroup(s); if (k) { p.sky.push(k); if (k.ceiling && p.ceilingFt == null) p.ceilingFt = k.ft; } }
  });
  return { day0, start: P[0].from, end, periods: P };
}
/** the TAF period in force at a time given as 'ddhhmmZ' or 'hhmmZ' (same day as the TAF's start) */
export function tafAt(raw, time) {
  const t = tafPeriods(raw), m = String(time).match(/^(?:(\d{2}))?(\d{2})(\d{2})Z?$/);
  const at = ((m[1] ? n(m[1]) : t.day0) - t.day0) * 1440 + n(m[2]) * 60 + n(m[3]);
  return t.periods.find((p) => at >= p.from && at < p.to) || null;
}

/** one FB group: '3010' -> { dir: 300, kt: 10, tempC: null }, '3116+12' -> 310/16, +12; 9900 light and variable */
export function fbGroup(s, ft = 0) {
  const m = String(s).match(/^(\d{2})(\d{2})([+-]\d{2}|\d{2})?$/); if (!m) return null;
  let dd = n(m[1]), kt = n(m[2]);
  // above 24,000 ft the forecast says TEMPS NEG ABV 24000 and leaves the minus sign out
  const tempC = m[3] == null ? null : /^[+-]/.test(m[3]) ? n(m[3]) : ft > 24000 ? -n(m[3]) : n(m[3]);
  if (dd === 99 && kt === 0) return { dir: null, kt: 0, lv: true, tempC };
  if (dd > 36) { dd -= 50; kt += 100; }   // over 99 knots: 50 added to the direction (PHAK 13-12)
  return { dir: dd * 10, kt, lv: false, tempC };
}
export function decodeFbGroup(s, ft) {
  const v = fbGroup(s, ft); if (!v) return T(String(s), 'Not a winds aloft group.', 'fb-key', 'unknown');
  if (v.lv) return T(s, `At ${fmt(ft)} ft: light and variable (less than 5 knots).`, 'fb-key', 'fb');
  return T(s, `At ${fmt(ft)} ft: wind from ${String(v.dir).padStart(3, '0')}° TRUE at ${v.kt} knots${v.tempC != null ? `, temperature ${v.tempC > 0 ? '+' : ''}${v.tempC} °C` : '. No temperature: none is forecast within 2,500 ft of the station elevation'}.`, 'fb-key', 'fb');
}
/**
 * Interpolate the forecast for an altitude between two levels: direction (the short way round), speed and temperature.
 * A level without a temperature borrows the nearest level's, corrected by the standard lapse rate of 2 °C per 1,000 ft.
 */
export function interpolateAloft(levels, ft) {
  const L = levels.map((l) => ({ ft: l.ft, ...fbGroup(l.raw, l.ft) })).sort((a, b) => a.ft - b.ft);
  let lo = L[0], hi = L[L.length - 1];
  for (let i = 0; i < L.length - 1; i++) if (ft >= L[i].ft && ft <= L[i + 1].ft) { lo = L[i]; hi = L[i + 1]; break; }
  const f = hi.ft === lo.ft ? 0 : (ft - lo.ft) / (hi.ft - lo.ft);
  const d = ((hi.dir - lo.dir + 540) % 360) - 180, dir = (lo.dir + d * f + 360) % 360, kt = lo.kt + (hi.kt - lo.kt) * f;
  const tOf = (lv) => (lv.tempC != null ? lv.tempC : null);
  let tempC, tempHow;
  if (tOf(lo) != null && tOf(hi) != null) { tempC = lo.tempC + (hi.tempC - lo.tempC) * f; tempHow = 'interpolated'; }
  else {
    const src = tOf(hi) != null ? hi : lo, from = L.filter((x) => x.tempC != null).sort((a, b) => Math.abs(a.ft - ft) - Math.abs(b.ft - ft))[0] || src;
    tempC = from.tempC + ((from.ft - ft) / 1000) * 2; tempHow = `from the ${fmt(from.ft)} ft forecast with the standard lapse rate`;
  }
  return { dir, kt, tempC, f, lo, hi, tempHow };
}

/** PIREP (AIM 7-1-18) */
export function decodePirep(raw) {
  const parts = raw.trim().split('/'), out = [];
  const head = parts[0].trim().split(/\s+/);
  for (const s of head) {
    if (s === 'UA' || s === 'UUA') out.push(T(s, s === 'UA' ? 'A routine pilot report.' : 'An URGENT pilot report (hazardous weather).', 'pirep-key', 'type'));
    else out.push(T(s, `Station ${s}: the nearest weather reporting location.`, 'pirep-key', 'station'));
  }
  for (const p of parts.slice(1)) {
    const code = p.slice(0, 2), v = p.slice(2).trim(); let x;
    switch (code) {
      case 'OV': { const m = v.match(/^([A-Z]{3})\s?(\d{3})(\d{3})$/); x = m ? `Location: ${n(m[3])} NM from the ${m[1]} VOR on its ${m[2]}° radial.` : `Location: ${v}.`; break; }
      case 'TM': x = `Time: ${v}Z.`; break;
      case 'FL': x = `Altitude: ${fmt(n(v) * 100)} ft MSL.`; break;
      case 'TP': x = `Aircraft type: ${v}${v === 'BE36' ? ' (a Beechcraft Bonanza, a light single)' : ''}.`; break;
      case 'SK': { const k = skyGroup(v); x = k && k.ft != null ? `Sky: ${SKY[k.cover] || k.cover} with bases at ${fmt(k.ft)} ft MSL. A PIREP gives heights above sea level (what the altimeter shows), not above the ground.` : `Sky: ${v}.`; break; }
      case 'TA': x = `Outside air temperature ${v.replace('M', '−')} °C.`; break;
      case 'WV': { const m = v.match(/^(\d{3})(\d{3})/); x = m ? `Wind from ${m[1]}° MAGNETIC at ${n(m[2])} knots. PIREP winds are magnetic; forecasts and METARs are true.` : `Wind ${v}.`; break; }
      case 'TB': x = v === 'LGT' ? 'Turbulence: light (slight, erratic changes in altitude or attitude).' : `Turbulence: ${v}.`; break;
      case 'IC': x = `Icing: ${v}.`; break;
      case 'WX': x = `Weather: ${v}.`; break;
      case 'RM': x = `Remarks: ${v}.`; break;
      default: x = 'A PIREP element this decoder does not explain.';
    }
    out.push(T('/' + p, x, code === 'TB' ? 'turb-light' : 'pirep-key', code.toLowerCase()));
  }
  return out;
}

// ---------------------------------------------------------------- NOTAMs (AIM 5-1-3)
const KEYWORD = { RWY: 'Runway', TWY: 'Taxiway', APRON: 'Apron (ramp)', AD: 'Aerodrome', OBST: 'Obstruction', NAV: 'Navigation aid', COM: 'Communications', SVC: 'Services', AIRSPACE: 'Airspace' };
const CONTR = { RWY: 'runway', CLSD: 'closed', 'U/S': 'unserviceable (out of service)', AP: 'airport', ABN: 'aerodrome beacon', AGL: 'above ground level', SFC: 'surface', ILS: 'instrument landing system', LGT: 'light or lighting', PAPI: 'precision approach path indicator (approach slope lights)', TWR: 'aerodrome control tower', TWY: 'taxiway', OBST: 'obstacle', OBSC: 'obscured', LDG: 'landing', CRANE: 'crane', S: 'south', N: 'north', E: 'east', W: 'west' };
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const when = (s) => `${n(s.slice(4, 6))} ${MON[n(s.slice(2, 4)) - 1]} 20${s.slice(0, 2)} at ${s.slice(6, 10)}Z`;
export function decodeNotam(raw) {
  const g = raw.trim().split(/\s+/), out = [];
  let i = 0;
  if (g[0].startsWith('!')) { out.push(T(g[0], `! starts a domestic NOTAM (NOTAM D). ${g[0].slice(1)} is the NOTAM file it is kept under.`, 'notam-system', 'file')); i = 1; }
  if (g[i] && /^[A-Z0-9]{3,4}$/.test(g[i]) && !KEYWORD[g[i]]) { out.push(T(g[i], `${g[i]}: the airport or facility it is about.`, 'notam-system', 'loc')); i++; }
  if (g[i] && KEYWORD[g[i]]) { out.push(T(g[i], `Keyword ${g[i]}: ${KEYWORD[g[i]]}. Every NOTAM D has one; it says what kind of thing changed.`, 'notam-system', 'kw')); i++; }
  for (; i < g.length; i++) {
    const s = g[i]; let m;
    if ((m = s.match(/^(\d{10})-(\d{10}|PERM)$/))) { out.push(T(s, `In effect from ${when(m[1])} until ${m[2] === 'PERM' ? 'further notice (permanent)' : when(m[2])} (YYMMDDHHMM, UTC).`, 'notam-system', 'time')); continue; }
    if (/^\d{2}\/\d{2}$/.test(s)) { out.push(T(s, `Runway ${s.replace('/', '-')} (both ends, ${s.split('/')[0]} and ${s.split('/')[1]}).`, 'notam-contractions', 'what')); continue; }
    if ((m = s.match(/^(\d{3,5})FT$/))) { out.push(T(s, `${fmt(n(m[1]))} ft (MSL).`, 'notam-contractions', 'what')); continue; }
    if ((m = s.match(/^\((\d+)FT$/)) && g[i + 1] === 'AGL)') { out.push(T(s + ' AGL)', `${fmt(n(m[1]))} ft above the ground.`, 'notam-contractions', 'what')); i++; continue; }
    if ((m = s.match(/^(\d+(?:\.\d+)?)NM$/))) { out.push(T(s, `${m[1]} nautical miles.`, 'notam-contractions', 'what')); continue; }
    if (/^\d{2}[LCR]?$/.test(s) && g[i - 1] === 'RWY') { out.push(T(s, `Runway ${s}.`, 'notam-contractions', 'what')); continue; }
    if (CONTR[s]) { out.push(T(s, `${s}: ${CONTR[s]}.`, 'notam-contractions', 'what')); continue; }
    out.push(T(s, `${s}: part of the description${/^[A-Z]$/.test(s) ? ' (a taxiway name)' : ''}.`, 'notam-contractions', 'what'));
  }
  return out;
}
/** a NOTAM's start and end as minutes from day 0 (00:00Z on the NOTAM's start day) is not needed; this checks a time */
export function notamActive(raw, ymdhm) {
  const m = raw.match(/(\d{10})-(\d{10}|PERM)/); if (!m) return null;
  return ymdhm >= m[1] && (m[2] === 'PERM' || ymdhm <= m[2]);
}
