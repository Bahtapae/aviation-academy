// Section 6, Weather: reading the coded products. Everything the page shows about a report (its plain-language
// decode, the ceiling, the flight category, the forecast group that applies at a time) is computed here from the raw
// text, so a report and its picture cannot disagree. Formats follow the Aviation Weather Handbook, FAA-H-8083-28B:
// METAR/SPECI chapter 24 (24.4), PIREP 24.5, TAF 27.4, winds and temperatures aloft (FB) 27.2.
export const SM = 1609.344, FT = 0.3048, NM = 1852;
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const p2 = (n) => String(n).padStart(2, '0');
export const fmtInt = (n) => Math.round(n).toLocaleString('en-US');

// ---------------------------------------------------------------- time (always kept as UTC milliseconds)
export const utc = (y, m, d, hh = 0, mm = 0) => Date.UTC(y, m - 1, d, hh, mm);
// day-of-month + time from a report, placed in the month of the case (ref = {y, m}); a day smaller than the case's
// first day belongs to the next month
export function stamp(ref, d, hh, mm = 0) { let y = ref.y, m = ref.m; if (ref.d0 && d < ref.d0 - 3) { m += 1; if (m > 12) { m = 1; y += 1; } } return utc(y, m, d, hh, mm); }
export const zHM = (t) => { const d = new Date(t); return p2(d.getUTCHours()) + p2(d.getUTCMinutes()) + 'Z'; };
export const zDay = (t) => new Date(t).getUTCDate();
export const zFull = (t) => { const d = new Date(t); return `${zHM(t)} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`; };
export const zCode = (t) => p2(zDay(t)) + zHM(t);                      // 131153Z
export function local(t, tz) { // tz = { name: 'MDT', off: -6 }
  const d = new Date(t + tz.off * 3600000); let h = d.getUTCHours(); const mi = d.getUTCMinutes(), ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12;
  return { text: `${h}:${p2(mi)} ${ap} ${tz.name}`, day: `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`, hour: d.getUTCHours() + mi / 60, dom: d.getUTCDate(), doy: Math.floor((Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 0)) / 86400000) };
}
export const ageMin = (tObs, tNow) => Math.round((tNow - tObs) / 60000);
export const durText = (min) => { const a = Math.abs(Math.round(min)); return a < 60 ? `${a} min` : `${Math.floor(a / 60)} h ${p2(a % 60)} min`; };
// sun elevation in degrees for the fictional field (about 40 N, 105 W), good to a few degrees: enough for day, dusk, night
export function sunElev(t) {
  const d = new Date(t), doy = Math.floor((t - Date.UTC(d.getUTCFullYear(), 0, 0)) / 86400000), solar = (d.getUTCHours() + d.getUTCMinutes() / 60 - 7 + 24) % 24;
  const dec = 23.44 * Math.sin((2 * Math.PI * (284 + doy)) / 365) * Math.PI / 180, lat = 40 * Math.PI / 180, H = (solar - 12) * 15 * Math.PI / 180;
  return Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H)) * 180 / Math.PI;
}

// ---------------------------------------------------------------- the pieces of a report
const COVER = { FEW: 'Few', SCT: 'Scattered', BKN: 'Broken', OVC: 'Overcast' };
const OKTA = { FEW: '1 to 2 eighths of the sky', SCT: '3 to 4 eighths', BKN: '5 to 7 eighths', OVC: 'the whole sky' };
const WXI = { '-': 'light', '+': 'heavy' };
const WXD = { MI: 'shallow', BC: 'patches of', PR: 'partial', DR: 'low drifting', BL: 'blowing', SH: 'showers of', TS: 'thunderstorm', FZ: 'freezing' };
const WXP = { DZ: 'drizzle', RA: 'rain', SN: 'snow', SG: 'snow grains', IC: 'ice crystals', PL: 'ice pellets', GR: 'hail', GS: 'small hail', UP: 'unknown precipitation',
  BR: 'mist', FG: 'fog', FU: 'smoke', VA: 'volcanic ash', DU: 'dust', SA: 'sand', HZ: 'haze', PY: 'spray', PO: 'dust whirls', SQ: 'squalls', FC: 'funnel cloud', SS: 'sandstorm', DS: 'dust storm' };
const reWx = /^(-|\+|VC)?(MI|BC|PR|DR|BL|SH|TS|FZ)?((?:DZ|RA|SN|SG|IC|PL|GR|GS|UP|BR|FG|FU|VA|DU|SA|HZ|PY|PO|SQ|FC|SS|DS)*)$/;
const reSky = /^(FEW|SCT|BKN|OVC)(\d{3})(CB|TCU)?$/, reWind = /^(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?KT$/, reVis = /^(P|M)?(\d+)?(?:(\d)\/(\d))?SM$/;

export function sayWx(code) {
  const m = reWx.exec(code); if (!m || (!m[2] && !m[3])) return null;
  const [, i, d, rest] = m, ps = (rest.match(/../g) || []).map((c) => WXP[c]);
  let s;
  if (d === 'TS') { s = 'thunderstorm' + (ps.length ? ` with ${i === '+' ? 'heavy ' : i === '-' ? 'light ' : i === 'VC' ? '' : 'moderate '}${ps.join(' and ')}` : ''); if (i !== 'VC') return s.charAt(0).toUpperCase() + s.slice(1); }
  else if (d === 'SH') s = (ps.join(' and ') || 'precipitation') + ' showers';
  else if (d) s = WXD[d] + ' ' + ps.join(' and ');
  else s = ps.join(' and ');
  if (i === 'VC') return `${s} in the vicinity: between 5 and 10 statute miles from the airport, not at it`;
  if (i) s = WXI[i] + ' ' + s; else if (/(DZ|RA|SN|SG|PL|GR|GS)/.test(rest)) s = 'moderate ' + s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function visOf(parts) { // ['2', '1/2SM'] or ['10SM'] or ['P6SM']
  const m = reVis.exec(parts[parts.length - 1]); if (!m) return null;
  let v = (m[2] ? +m[2] : 0) + (m[3] ? +m[3] / +m[4] : 0); if (parts.length === 2) v += +parts[0];
  return { sm: v, more: m[1] === 'P', less: m[1] === 'M' };
}
const visText = (v) => { const w = Math.floor(v.sm), f = v.sm - w, fr = f ? ({ 0.25: '1/4', 0.5: '1/2', 0.75: '3/4' }[f] || f.toFixed(2)) : ''; const n = [w || '', fr].filter(Boolean).join(' ') || '0'; return `${v.more ? 'more than ' : v.less ? 'less than ' : ''}${n} statute mile${v.sm > 1 || v.more ? 's' : ''}`; };
const skyText = (s) => s.clr ? (s.clr === 'CLR' ? 'No clouds detected at or below 12,000 ft (an automated sky report)' : 'Sky clear (reported by a human observer, or forecast)')
  : s.vv != null ? `Sky hidden by a surface-based layer such as fog; you can see ${fmtInt(s.vv)} ft up into it (vertical visibility). This counts as the ceiling.`
  : `${COVER[s.cover]} clouds (${OKTA[s.cover]}) with bases ${fmtInt(s.base)} ft above the airport${s.type === 'CB' ? ', cumulonimbus (thunderstorm cloud)' : s.type === 'TCU' ? ', towering cumulus' : ''}`;
function sky(tok) { let m; if (tok === 'CLR' || tok === 'SKC') return { clr: tok }; if ((m = /^VV(\d{3})$/.exec(tok))) return { vv: +m[1] * 100 }; if ((m = reSky.exec(tok))) return { cover: m[1], base: +m[2] * 100, type: m[3] || null }; return null; }
function wind(tok) { const m = reWind.exec(tok); if (!m) return null; const kt = +m[2]; return { dir: m[1] === 'VRB' ? null : +m[1], vrb: m[1] === 'VRB', kt, gust: m[3] ? +m[3] : null, calm: m[1] === '000' && kt === 0 }; }
const windText = (w, tru = true) => w.calm ? 'Calm' : `Wind ${w.vrb ? 'variable in direction' : `from ${p2(w.dir).padStart(3, '0')}°${tru ? ' true' : ''}`} at ${w.kt} knots${w.gust ? `, gusting to ${w.gust} knots` : ''}`;
// the ceiling: the lowest broken or overcast layer, or the vertical visibility (AWH 24.4.3.9). Feet above the airport.
export function ceilingOf(skyList) { let c = null; for (const s of skyList || []) { const h = s.vv != null ? s.vv : (s.cover === 'BKN' || s.cover === 'OVC') ? s.base : null; if (h != null && (c == null || h < c)) c = h; } return c; }
export const ceilingIndex = (skyList) => { const c = ceilingOf(skyList); return c == null ? -1 : skyList.findIndex((s) => (s.vv != null ? s.vv : (s.cover === 'BKN' || s.cover === 'OVC') ? s.base : null) === c); };
// flight category from the ceiling and the visibility, whichever is worse (AWC definitions; AWH table 28-1)
export function category(ceil, visSm) {
  const c = ceil == null ? 99999 : ceil, v = visSm == null ? 99 : visSm;
  const byC = c < 500 ? 3 : c < 1000 ? 2 : c <= 3000 ? 1 : 0, byV = v < 1 ? 3 : v < 3 ? 2 : v <= 5 ? 1 : 0, k = Math.max(byC, byV);
  return { cat: ['VFR', 'MVFR', 'IFR', 'LIFR'][k], byC: ['VFR', 'MVFR', 'IFR', 'LIFR'][byC], byV: ['VFR', 'MVFR', 'IFR', 'LIFR'][byV], limit: byC > byV ? 'ceiling' : byV > byC ? 'visibility' : k ? 'both' : 'none' };
}

// ---------------------------------------------------------------- METAR and SPECI
// Returns { type, station, time, auto, wind, wvar, vis, wx[], sky[], temp, dew, alt, ceiling, cat, tokens[] }.
// Each token: { i, raw, kind, say (plain language), name (what the group is), ...decoded fields }.
export function parseMetar(raw, ref) {
  const parts = raw.trim().split(/\s+/), out = { raw, kind: 'metar', wx: [], sky: [], tokens: [] }; let i = 0;
  const push = (rawTok, kind, name, say, extra = {}) => { const t = { i: out.tokens.length, raw: rawTok, kind, name, say, ...extra }; out.tokens.push(t); return t; };
  if (parts[i] === 'METAR' || parts[i] === 'SPECI') { out.type = parts[i]; push(parts[i], 'type', 'Type of report', parts[i] === 'SPECI' ? 'A special report, made between the hourly reports because something changed enough to matter: for example the ceiling or the visibility crossed a set value, the wind shifted, or a thunderstorm began or ended.' : 'A routine report, made every hour (most are timed a few minutes before the hour).'); i++; }
  out.station = parts[i]; push(parts[i], 'station', 'Station', `The airport that made the observation: ${parts[i]}.`); i++;
  let m = /^(\d{2})(\d{2})(\d{2})Z$/.exec(parts[i]);
  if (m) { out.time = stamp(ref, +m[1], +m[2], +m[3]); push(parts[i], 'time', 'Date and time', `Observed on day ${+m[1]} of the month at ${m[2]}${m[3]} UTC (Zulu time). A report is a look at the past: check how old it is.`, { t: out.time }); i++; }
  if (parts[i] === 'AUTO') { out.auto = true; push('AUTO', 'auto', 'Automated', 'Made by the automated station with no person checking it. Sensors look straight up and close by: they can miss weather a little way off.'); i++; }
  if (parts[i] === 'COR') { push('COR', 'cor', 'Correction', 'A corrected report.'); i++; }
  const w = wind(parts[i] || ''); if (w) { out.wind = w; push(parts[i], 'wind', 'Wind', windText(w) + (w.calm ? '.' : '. Direction is where the wind comes from, measured from true north. (On the radio broadcast it is given from magnetic north.)') + (w.gust ? ' A gust is reported when the wind varies by 10 knots or more between peaks and lulls.' : ''), w); i++; }
  if ((m = /^(\d{3})V(\d{3})$/.exec(parts[i] || ''))) { out.wvar = { from: +m[1], to: +m[2] }; push(parts[i], 'wvar', 'Variable wind direction', `The wind direction is swinging between ${m[1]}° and ${m[2]}°.`, out.wvar); i++; }
  let vp = null;
  if (/^\d+$/.test(parts[i] || '') && /^\d\/\dSM$/.test(parts[i + 1] || '')) { vp = [parts[i], parts[i + 1]]; i += 2; } else if (reVis.test(parts[i] || '')) { vp = [parts[i]]; i++; }
  if (vp) { out.vis = visOf(vp); push(vp.join(' '), 'vis', 'Visibility', `Visibility ${visText(out.vis)}: how far you can see along the ground, over at least half of the horizon.${out.vis.sm >= 10 ? ' 10SM is the most an automated station reports, so it means 10 or more.' : ''}`, { vis: out.vis }); }
  while (i < parts.length && /^R\d{2}[LRC]?\//.test(parts[i])) { push(parts[i], 'rvr', 'Runway visual range', 'How far a pilot can see down that runway, in feet.'); i++; }
  while (i < parts.length) { const s = sayWx(parts[i]); if (!s || sky(parts[i]) || /^(M?\d{2})\/(M?\d{2})?$/.test(parts[i])) break; out.wx.push(parts[i]); push(parts[i], 'wx', 'Weather', s + '.', { code: parts[i] }); i++; }
  while (i < parts.length) { const s = sky(parts[i]); if (!s) break; out.sky.push(s); push(parts[i], 'sky', s.vv != null ? 'Vertical visibility' : 'Sky condition', skyText(s) + '.', { sky: s, si: out.sky.length - 1 }); i++; }
  if ((m = /^(M?\d{2})\/(M?\d{2})?$/.exec(parts[i] || ''))) { const n = (x) => x == null ? null : (x[0] === 'M' ? -1 : 1) * +x.replace('M', ''); out.temp = n(m[1]); out.dew = n(m[2]); push(parts[i], 'td', 'Temperature and dewpoint', `Temperature ${out.temp} °C, dewpoint ${out.dew} °C (M means minus). They are ${out.temp - out.dew} °C apart: the smaller the gap, the closer the air is to forming cloud or fog.`, { temp: out.temp, dew: out.dew }); i++; }
  if ((m = /^A(\d{4})$/.exec(parts[i] || ''))) { out.alt = +m[1] / 100; push(parts[i], 'alt', 'Altimeter', `Altimeter setting ${out.alt.toFixed(2)} inches of mercury.`, { alt: out.alt }); i++; }
  if (parts[i] === 'RMK') { const rest = parts.slice(i).join(' '); out.rmk = rest; const bits = [];
    if (/\bAO2\b/.test(rest)) bits.push('AO2: an automated station that can tell rain from snow.'); if (/\bAO1\b/.test(rest)) bits.push('AO1: an automated station without a precipitation sensor.');
    if (/PRESRR/.test(rest)) bits.push('PRESRR: pressure rising rapidly.'); { const DIRS = { N: 'north', NE: 'north-east', E: 'east', SE: 'south-east', S: 'south', SW: 'south-west', W: 'west', NW: 'north-west' }; let q;
      if ((q = /\bLTG DSNT (N|NE|E|SE|S|SW|W|NW)\b/.exec(rest))) bits.push(`LTG DSNT ${q[1]}: lightning seen in the distance (beyond 10 miles) to the ${DIRS[q[1]]}.`);
      if ((q = /\bTCU (N|NE|E|SE|S|SW|W|NW)\b/.exec(rest))) bits.push(`TCU ${q[1]}: towering cumulus to the ${DIRS[q[1]]}.`);
      if ((q = /\bCB (N|NE|E|SE|S|SW|W|NW)(?: MOV (N|NE|E|SE|S|SW|W|NW))?\b/.exec(rest))) bits.push(`CB ${q[1]}${q[2] ? ' MOV ' + q[2] : ''}: a cumulonimbus (thunderstorm cloud) to the ${DIRS[q[1]]}${q[2] ? ', moving ' + DIRS[q[2]] : ''}.`); } if (/PRESFR/.test(rest)) bits.push('PRESFR: pressure falling rapidly.');
    push(rest, 'rmk', 'Remarks', 'Remarks. ' + bits.join(' ')); i = parts.length; }
  out.ceiling = ceilingOf(out.sky); out.cat = category(out.ceiling, out.vis ? out.vis.sm : null);
  return out;
}

// ---------------------------------------------------------------- TAF
// Returns { station, issued, from, to, groups[], tokens[] }. A group: { gi, type: 'BASE'|'FM'|'TEMPO'|'PROB', from, to,
// prob, wind, vis, wx[], sky[], ws, ceiling, raw, line }. Tokens carry gi so a whole group can be marked.
export function parseTaf(raw, ref) {
  const lines = raw.trim().split(/\n/).map((s) => s.trim()), out = { raw, kind: 'taf', groups: [], tokens: [], lines: [] };
  let g = null, vHold = null;
  const push = (rawTok, kind, name, say, extra = {}) => { const t = { i: out.tokens.length, raw: rawTok, kind, name, say, gi: g ? g.gi : -1, line: out.lines.length - 1, ...extra }; out.tokens.push(t); return t; };
  const period = (d1, h1, d2, h2) => [stamp(ref, d1, h1), stamp(ref, d2, h2)];
  const open = (type, from, to, extra = {}) => { g = { gi: out.groups.length, type, from, to, wx: [], sky: [], raws: [], ...extra }; out.groups.push(g); return g; };
  lines.forEach((ln) => {
    out.lines.push(ln); const parts = ln.split(/\s+/); let i = 0;
    for (; i < parts.length; i++) {
      const p = parts[i]; let m;
      if (p === 'TAF' || p === 'AMD' || p === 'COR') { g = null; push(p, 'type', 'Type', p === 'TAF' ? 'Terminal aerodrome forecast: what is expected within 5 statute miles of the centre of the airport’s runways.' : p === 'AMD' ? 'An amended forecast. It replaces the earlier one at once.' : 'A corrected forecast.'); continue; }
      if (!out.station && /^[A-Z][A-Z0-9]{3}$/.test(p)) { out.station = p; push(p, 'station', 'Station', `The airport the forecast is for: ${p}.`); continue; }
      if (!out.issued && (m = /^(\d{2})(\d{2})(\d{2})Z$/.exec(p))) { out.issued = stamp(ref, +m[1], +m[2], +m[3]); push(p, 'issued', 'Issue time', `Written on day ${+m[1]} at ${m[2]}${m[3]} UTC. The forecast is older than its valid period.`, { t: out.issued }); continue; }
      if (out.from == null && (m = /^(\d{2})(\d{2})\/(\d{2})(\d{2})$/.exec(p))) { [out.from, out.to] = period(+m[1], +m[2], +m[3], +m[4]); open('BASE', out.from, out.to); push(p, 'valid', 'Valid period', `Valid from ${m[2]}00 UTC on day ${+m[1]} to ${m[4]}00 UTC on day ${+m[3]}.`, { from: out.from, to: out.to }); continue; }
      if ((m = /^FM(\d{2})(\d{2})(\d{2})$/.exec(p))) { const t = stamp(ref, +m[1], +m[2], +m[3]); open('FM', t, out.to); push(p, 'fm', 'From', `From ${m[2]}${m[3]} UTC on day ${+m[1]}: a lasting change that takes less than an hour. Everything after FM replaces what came before, until the next FM.`, { from: t }); g.raws.push(p); continue; }
      if (p === 'TEMPO' && (m = /^(\d{2})(\d{2})\/(\d{2})(\d{2})$/.exec(parts[i + 1] || ''))) { const [a, b] = period(+m[1], +m[2], +m[3], +m[4]); const base = prevailing(out, a); open('TEMPO', a, b, { over: base ? base.gi : 0 }); push(p + ' ' + parts[i + 1], 'tempo', 'Temporary', `At times between ${m[2]}00 and ${m[4]}00 UTC: conditions expected to last an hour or less each time and, in total, less than half of the period. Only what changes is listed.`, { from: a, to: b }); g.raws.push(p, parts[i + 1]); i++; continue; }
      if ((m = /^PROB(\d{2})$/.exec(p)) && /^(\d{2})(\d{2})\/(\d{2})(\d{2})$/.test(parts[i + 1] || '')) { const q = /^(\d{2})(\d{2})\/(\d{2})(\d{2})$/.exec(parts[i + 1]); const [a, b] = period(+q[1], +q[2], +q[3], +q[4]); const base = prevailing(out, a); open('PROB', a, b, { prob: +m[1], over: base ? base.gi : 0 }); push(p + ' ' + parts[i + 1], 'prob', 'Probability', `A ${m[1]} percent chance, between ${q[2]}00 and ${q[4]}00 UTC, of the conditions that follow.`, { from: a, to: b, prob: +m[1] }); g.raws.push(p, parts[i + 1]); i++; continue; }
      if (!g) continue;
      g.raws.push(p);
      const w = wind(p); if (w) { g.wind = w; push(p, 'wind', 'Wind', windText(w) + '.', w); continue; }
      if (/^\d+$/.test(p) && /^\d\/\dSM$/.test(parts[i + 1] || '')) { g.vis = visOf([p, parts[i + 1]]); g.raws.push(parts[i + 1]); push(p + ' ' + parts[i + 1], 'vis', 'Visibility', `Visibility ${visText(g.vis)}.`, { vis: g.vis }); i++; continue; }
      if (reVis.test(p)) { g.vis = visOf([p]); push(p, 'vis', 'Visibility', `Visibility ${visText(g.vis)}${g.vis.more ? ' (P6SM is the most a TAF says)' : ''}.`, { vis: g.vis }); continue; }
      if ((m = /^WS(\d{3})\/(\d{3})(\d{2,3})KT$/.exec(p))) { g.ws = { top: +m[1] * 100, dir: +m[2], kt: +m[3] }; push(p, 'ws', 'Low-level wind shear', `Wind shear, not caused by thunderstorms, between the surface and ${fmtInt(g.ws.top)} ft above the airport. The wind at that height is from ${m[2]}° at ${+m[3]} knots. The number is the wind at the top of the layer, not the amount of shear.`, { ws: g.ws }); continue; }
      const s = sky(p); if (s) { g.sky.push(s); push(p, 'sky', s.vv != null ? 'Vertical visibility' : 'Sky condition', skyText(s) + '.', { sky: s, si: g.sky.length - 1 }); continue; }
      const sw = sayWx(p); if (sw) { g.wx.push(p); push(p, 'wx', 'Weather', sw + '.', { code: p }); continue; }
      push(p, 'other', 'Other', '');
    }
  });
  // TEMPO and PROB groups list only what changes: fill the rest from the prevailing group for display and decisions
  for (const x of out.groups) { x.raw = x.raws.join(' '); x.ceilingOwn = ceilingOf(x.sky);
    if (x.type === 'TEMPO' || x.type === 'PROB') { const b = out.groups[x.over]; x.eff = { wind: x.wind || b.wind, vis: x.vis || b.vis, wx: x.wx.length ? x.wx : b.wx, sky: x.sky.length ? x.sky : b.sky }; } else x.eff = { wind: x.wind, vis: x.vis, wx: x.wx, sky: x.sky };
    x.ceiling = ceilingOf(x.eff.sky); x.cat = category(x.ceiling, x.eff.vis ? x.eff.vis.sm : null); }
  // a prevailing group ends where the next FM begins
  const prev = out.groups.filter((x) => x.type === 'BASE' || x.type === 'FM'); prev.forEach((x, k) => { x.to = k + 1 < prev.length ? prev[k + 1].from : out.to; });
  return out;
}
function prevailing(taf, t) { let r = null; for (const x of taf.groups) if ((x.type === 'BASE' || x.type === 'FM') && x.from <= t) r = x; return r; }
// what a TAF says for a time: the prevailing group, and any TEMPO or PROB group that covers it
export function tafAt(taf, t) {
  if (t < taf.from || t >= taf.to) return { outside: true, prevailing: null, extra: [] };
  return { outside: false, prevailing: prevailing(taf, t), extra: taf.groups.filter((x) => (x.type === 'TEMPO' || x.type === 'PROB') && x.from <= t && t < x.to) };
}
export function sayGroup(x) { const e = x.eff, bits = []; if (e.wind) bits.push(windText(e.wind, false)); if (e.vis) bits.push('visibility ' + visText(e.vis)); if (e.wx && e.wx.length) bits.push(e.wx.map((c) => sayWx(c).toLowerCase()).join(', ')); if (e.sky && e.sky.length) bits.push(e.sky.map((s) => s.clr ? 'sky clear' : s.vv != null ? `vertical visibility ${fmtInt(s.vv)} ft` : `${COVER[s.cover].toLowerCase()} at ${fmtInt(s.base)} ft`).join(', ')); return bits.join('; '); }

// ---------------------------------------------------------------- pilot report (PIREP)
const TBI = { LGT: 'light', MOD: 'moderate', SEV: 'severe', EXTRM: 'extreme', NEG: 'none' };
export function parsePirep(raw, ref, day) {
  const out = { raw, kind: 'pirep', tokens: [] }; const segs = raw.trim().split(/\s*\/(?=(?:OV|TM|FL|TP|SK|WX|TA|WV|TB|IC|RM)[ \dU])/); const head = segs.shift().trim();
  const push = (rawTok, kind, name, say, extra = {}) => { out.tokens.push({ i: out.tokens.length, raw: rawTok, kind, name, say, ...extra }); };
  out.urgent = head === 'UUA'; push(head, 'type', 'Type', out.urgent ? 'UUA: an urgent pilot report (for example severe turbulence, severe icing, hail, low-level wind shear or a tornado).' : 'UA: a routine pilot report.');
  for (const sg of segs) {
    const k = sg.slice(0, 2), v = sg.slice(2).trim(), rawTok = '/' + sg; let m;
    if (k === 'OV') { if ((m = /^([A-Z0-9]{3,4})(\d{3})(\d{3})$/.exec(v))) { out.fix = m[1]; out.radial = +m[2]; out.dist = +m[3]; push(rawTok, 'ov', 'Location', `Where the weather was met: ${+m[3]} nautical miles from ${m[1]} on the ${m[2]}° bearing. It is the place of the weather, not where the pilot was when reporting.`, { fix: m[1], radial: +m[2], dist: +m[3] }); } else { out.fix = v; out.radial = 0; out.dist = 0; push(rawTok, 'ov', 'Location', `Where the weather was met: ${v}.`); } }
    else if (k === 'TM') { m = /^(\d{2})(\d{2})$/.exec(v); out.time = stamp(ref, day, +m[1], +m[2]); push(rawTok, 'tm', 'Time', `Time of the weather: ${v} UTC. Pilot reports age quickly.`, { t: out.time }); }
    else if (k === 'FL') { out.alt = /^\d{3}$/.test(v) ? +v * 100 : null; push(rawTok, 'fl', 'Altitude', out.alt != null ? `Altitude ${fmtInt(out.alt)} ft above mean sea level (MSL), in hundreds of feet. Pilot reports use MSL, not height above the ground.` : 'Altitude not known.', { alt: out.alt }); }
    else if (k === 'TP') { out.type = v; push(rawTok, 'tp', 'Aircraft type', `Aircraft type ${v}. It matters: turbulence or ice that is light for an airliner is worse for a small airplane.`); }
    else if (k === 'SK') { out.sk = v; m = /^(FEW|SCT|BKN|OVC)(\d{3})(?:-TOP(\d{3}))?$/.exec(v); if (m) { out.skBase = +m[2] * 100; out.skTop = m[3] ? +m[3] * 100 : null; out.skCover = m[1]; } push(rawTok, 'sk', 'Sky', m ? `${COVER[m[1]]} clouds, bases ${fmtInt(+m[2] * 100)} ft MSL${m[3] ? `, tops ${fmtInt(+m[3] * 100)} ft MSL` : ''}. Heights in a pilot report are above sea level.` : `Sky: ${v}.`); }
    else if (k === 'WX') { push(rawTok, 'wxp', 'Flight visibility and weather', `Flight visibility and weather: ${v}.`); }
    else if (k === 'TA') { out.ta = (v[0] === 'M' ? -1 : 1) * +v.replace('M', ''); push(rawTok, 'ta', 'Air temperature', `Outside air temperature ${out.ta} °C.`, { ta: out.ta }); }
    else if (k === 'WV') { push(rawTok, 'wv', 'Wind', `Wind at that altitude: ${v} (direction from magnetic north).`); }
    else if (k === 'TB') { out.tb = v; const key = (v.match(/LGT-MOD|MOD-SEV|LGT|MOD|SEV|EXTRM|NEG/) || [''])[0]; push(rawTok, 'tb', 'Turbulence', `Turbulence: ${key.split('-').map((x) => TBI[x]).join(' to ') || v}${/CHOP/.test(v) ? ' chop' : ''}.`, { tb: key }); }
    else if (k === 'IC') { out.ic = v; const key = (v.match(/TRACE|LGT|MOD|SEV|NEG/) || [''])[0], ty = /RIME/.test(v) ? 'rime' : /CLR/.test(v) ? 'clear' : /MX/.test(v) ? 'mixed' : ''; push(rawTok, 'ic', 'Icing', key === 'NEG' ? 'No icing found.' : `Icing: ${{ TRACE: 'trace', LGT: 'light', MOD: 'moderate', SEV: 'severe' }[key] || v}${ty ? ' ' + ty + ' ice' : ''}.`, { ic: key }); }
    else if (k === 'RM') { out.rm = v; push(rawTok, 'rm', 'Remarks', `Remarks in plain words: ${v}.`); }
    else push(rawTok, 'other', 'Other', '');
  }
  return out;
}

// ---------------------------------------------------------------- winds and temperatures aloft (FB)
// code 'DDff' or 'DDff+TT' (below 24,000 ft) or 'DDffTT' (above, always minus); 9900 light and variable;
// a direction of 51 to 86 means add 100 knots: subtract 50 from the direction (AWH 27.2.1)
export function decodeFB(code, altFt) {
  if (!code || !/^\d{4}/.test(code)) return null;
  let dd = +code.slice(0, 2), ff = +code.slice(2, 4), temp = null; const rest = code.slice(4);
  if (rest) temp = /^[+-]/.test(rest) ? +rest : -Math.abs(+rest);
  if (dd === 99 && ff === 0) return { lv: true, dir: null, kt: 0, temp, say: `Light and variable (less than 5 knots)${temp != null ? `, temperature ${temp} °C` : ''}` };
  if (dd > 50) { dd -= 50; ff += 100; }
  return { lv: false, dir: dd * 10, kt: ff, temp, say: `Wind from ${String(dd * 10).padStart(3, '0')}° true at ${ff} knots${temp != null ? `, temperature ${temp} °C` : altFt === 3000 ? ' (no temperature is given for 3,000 ft)' : ''}` };
}
// fb = { based, valid, use: [t0, t1], alts: [3000, ...], rows: [{ id, codes: [...] }] }
export function fbText(fb) {
  const h = `FB  DATA BASED ON ${zCode(fb.based)}  VALID ${zCode(fb.valid)}  FOR USE ${zHM(fb.use[0]).slice(0, 4)}-${zHM(fb.use[1])}`;
  const w = 8, head = 'FT  ' + fb.alts.map((a) => String(a).padEnd(w)).join(''), rows = fb.rows.map((r) => r.id.padEnd(4) + r.codes.map((c) => (c || '').padEnd(w)).join(''));
  return [h, head, ...rows].join('\n');
}

// ---------------------------------------------------------------- small helpers the page and the checks share
// cloud base from the temperature and dewpoint at the surface: the gap closes about 2.5 C per 1,000 ft (AWH 12.2)
export const cloudBaseFt = (temp, dew) => Math.round(((temp - dew) / 2.5) * 1000);
// headwind (+) and crosswind (from the right +) on a runway heading, wind given as direction from and speed
export function windOnRunway(dirFrom, kt, rwyHdg) { const a = (dirFrom - rwyHdg) * Math.PI / 180; return { head: kt * Math.cos(a), cross: kt * Math.sin(a) }; }
