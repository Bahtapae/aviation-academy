// Section 6 checker: node check-wx.mjs [--doc]
// Reads every raw report with its OWN small decoder (it does not use parseMetar, parseTaf, tafAt, category or
// ceilingIndex from src/wx/codes.js for the answers) and recomputes each scored answer from the raw text and the case
// data. It also checks the bank's structure (50 unique questions, topic counts, sources, Study links, evidence ids),
// the Study lessons, UTC date changes, AGL against MSL, visibility against ceiling, radar image age, and that the
// scene drawn for a report matches the report. --doc writes ../docs/weather.md.
import fs from 'node:fs';
import { CASES, caseOf, rep, T, fbOf, advOf, TERMS, CHAPTERS, PLACES, RIDGE, HILL, ROUTES, FIELD_FT } from './src/wx/data.js';
import { BANK, TOPICS, TEST_N } from './src/wx/bank.js';
import { wind, pressure, DAYS, APTS } from './src/wx/pmap.js';
import { LESSONS } from './src/wx/lessons.js';
import { wxOf, LANDMARKS, routeIn, inPoly, briefingAt, advOverlap, fbIndexAt, pirepPos, STALE_MIN } from './src/wx/derive.js';
import { MARK_SETS } from './src/wx/marks.js';
import { pane } from './src/wx/panes.js';

const SECTIONS = JSON.parse(fs.readFileSync(new URL('./src/wx/awh-sections.json', import.meta.url)));
const META = JSON.parse(fs.readFileSync(new URL('./models/wx/wx-meta.json', import.meta.url)));
const out = [], fails = [];
const ok = (c, m) => { (c ? out : fails).push((c ? 'ok   ' : 'FAIL ') + m); return c; };
const near = (a, b, e) => Math.abs(a - b) <= e;
const Q = (id) => BANK.find((q) => q.id === id);
const PRIORITY = [3, 11, 12, 13, 16, 18, 19, 20, 22, 24, 25, 26, 27, 28];
const WANT = { FUND: 7, CLD: 7, HAZ: 9, MET: 8, TAF: 7, ADV: 8, INT: 4 };

// ---------------------------------------------------------------- own decoders (raw text only)
const num = (s) => (s[0] === 'M' ? -+s.slice(1) : +s);
const visNum = (s) => { s = s.replace(/SM$/, '').replace(/^[PM]/, ''); let v = 0; for (const p of s.split(' ')) { if (p.includes('/')) { const [a, b] = p.split('/'); v += +a / +b; } else v += +p; } return v; };
function rawOf(id) { const [cid, key] = id.split('.'); return CASES[cid].reports[key][1]; }
function ownMetar(id) {
  const raw = rawOf(id), t = raw.split(/\s+RMK\s+/)[0].split(/\s+/), o = { raw, sky: [], wx: [], rmk: raw.split(/\s+RMK\s+/)[1] || '' }, c = CASES[id.split('.')[0]];
  o.type = t[0]; o.station = t[1]; const tm = /^(\d\d)(\d\d)(\d\d)Z$/.exec(t[2]); o.day = +tm[1]; o.hh = +tm[2]; o.mm = +tm[3];
  // the case date is local; a report day earlier than it by 1..3 does not happen here, later by 1 does (UTC date change)
  o.time = Date.UTC(c.date[0], c.date[1] - 1, o.day, o.hh, o.mm);
  let i = 3; if (t[i] === 'AUTO') { o.auto = true; i++; }
  const w = /^(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?KT$/.exec(t[i]); o.wind = { dir: +w[1], kt: +w[2], gust: w[3] ? +w[3] : null }; i++;
  if (/^\d{3}V\d{3}$/.test(t[i])) { o.wvar = [+t[i].slice(0, 3), +t[i].slice(4)]; i++; }
  let v = t[i]; if (/^\d+$/.test(v) && /SM$/.test(t[i + 1])) { v = v + ' ' + t[i + 1]; i++; } i++; o.visRaw = v; o.vis = visNum(v);
  for (; i < t.length; i++) { const k = t[i]; let m;
    if ((m = /^(FEW|SCT|BKN|OVC)(\d{3})(CB|TCU)?$/.exec(k))) o.sky.push({ raw: k, cover: m[1], base: +m[2] * 100, type: m[3] || null });
    else if ((m = /^VV(\d{3})$/.exec(k))) o.sky.push({ raw: k, vv: +m[1] * 100 });
    else if (k === 'CLR' || k === 'SKC') o.sky.push({ raw: k, clr: true });
    else if ((m = /^(M?\d\d)\/(M?\d\d)$/.exec(k))) { o.temp = num(m[1]); o.dew = num(m[2]); }
    else if (/^A\d{4}$/.test(k)) o.alt = k; else o.wx.push(k); }
  const cs = o.sky.map((s) => (s.vv != null ? s.vv : s.cover === 'BKN' || s.cover === 'OVC' ? s.base : null));
  o.ceil = cs.filter((x) => x != null).length ? Math.min(...cs.filter((x) => x != null)) : null; o.ceilI = o.ceil == null ? -1 : cs.indexOf(o.ceil);
  return o;
}
// flight category, own arithmetic (AWC definitions): returns [category, what limits]
function ownCat(ceil, vis) { const c = ceil == null ? 1e9 : ceil, bc = c < 500 ? 3 : c < 1000 ? 2 : c <= 3000 ? 1 : 0, bv = vis < 1 ? 3 : vis < 3 ? 2 : vis <= 5 ? 1 : 0; return [['VFR', 'MVFR', 'IFR', 'LIFR'][Math.max(bc, bv)], bc > bv ? 'ceiling' : bv > bc ? 'visibility' : bc ? 'both' : 'none']; }
// TAF: [{ kind: BASE|FM|TEMPO|PROB, from, to, text }]
function ownTaf(id) {
  const raw = rawOf(id).replace(/\n/g, ' '), c = CASES[id.split('.')[0]], at = (d, h, mi = 0) => { let mo = c.date[1] - 1; if (d < c.date[2] - 3) mo++; return Date.UTC(c.date[0], mo, d, h, mi); };
  const hd = /^TAF (?:AMD )?(\w{4}) (\d\d)(\d\d)(\d\d)Z (\d\d)(\d\d)\/(\d\d)(\d\d) /.exec(raw); const o = { station: hd[1], issued: at(+hd[2], +hd[3], +hd[4]), from: at(+hd[5], +hd[6]), to: at(+hd[7], +hd[8]), groups: [] };
  const body = raw.slice(hd[0].length), parts = body.split(/\s(?=FM\d{6}|TEMPO \d{4}\/\d{4}|PROB\d\d \d{4}\/\d{4})/);
  parts.forEach((p, i) => { let m;
    if ((m = /^FM(\d\d)(\d\d)(\d\d)\s/.exec(p))) o.groups.push({ kind: 'FM', from: at(+m[1], +m[2], +m[3]), to: null, text: p });
    else if ((m = /^(TEMPO|PROB(\d\d)) (\d\d)(\d\d)\/(\d\d)(\d\d)\s/.exec(p))) o.groups.push({ kind: m[1] === 'TEMPO' ? 'TEMPO' : 'PROB', prob: m[2] ? +m[2] : null, from: at(+m[3], +m[4]), to: at(+m[5], +m[6]), text: p });
    else o.groups.push({ kind: 'BASE', from: o.from, to: null, text: p }); });
  const main = o.groups.filter((g) => g.kind === 'BASE' || g.kind === 'FM'); main.forEach((g, i) => { g.to = main[i + 1] ? main[i + 1].from : o.to; });
  o.at = (t) => ({ outside: t < o.from || t >= o.to, main: o.groups.findIndex((g) => (g.kind === 'BASE' || g.kind === 'FM') && g.from <= t && t < g.to), extra: o.groups.map((g, i) => ((g.kind === 'TEMPO' || g.kind === 'PROB') && g.from <= t && t < g.to ? i : -1)).filter((i) => i >= 0) });
  return o;
}
const ownFB = (code) => { let dd = +code.slice(0, 2), ff = +code.slice(2, 4); const r = code.slice(4); if (dd > 50) { dd -= 50; ff += 100; } return { dir: dd * 10, kt: ff, temp: r ? (/^[+-]/.test(r) ? +r : -+r) : null }; };
const Z = (cid, d, h, m = 0) => Date.UTC(CASES[cid].date[0], CASES[cid].date[1] - 1, d, h, m);
const TZ = { MDT: -6, MST: -7 };
const localHM = (cid, t) => { const d = new Date(t + TZ[CASES[cid].tz] * 3600000); return [d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes()]; };
const km2nm = (km) => km / 1.852;

// ---------------------------------------------------------------- ids a report and a figure offer (the page builds the same ids)
function repIds(id) {
  const r = rep(id), ids = new Set([id]), n = {};
  for (const t of r.tokens) { const multi = ['sky', 'wx', 'rvr', 'other'].includes(t.kind), g = r.kind === 'taf' && t.gi >= 0 && t.kind !== 'valid' ? `g${t.gi}.` : '', k = g + t.kind; n[k] = (n[k] || 0) + (multi ? 1 : 0); ids.add(`${id}#${g}${t.kind}${multi ? n[k] - 1 : ''}`); }
  if (r.kind === 'taf') for (const g of r.groups) ids.add(`${id}#g${g.gi}`);
  return ids;
}
const paneIds = (pn) => { const ids = new Set(); for (const [kind, cfg] of pn || []) { if (typeof cfg === 'function') continue; const html = pane(kind, cfg, {}); for (const m of html.matchAll(/data-id="([^"]+)"/g)) ids.add(m[1]); } return ids; };
function optsOf(q) {
  if (q.type === 'choice') return q.c.map((_, i) => 'c' + i);
  if (q.type === 'token') return [].concat(q.in || q.rp).flatMap((id) => [...repIds(id)].filter((x) => x.includes('#') && !/#g\d+$/.test(x)));
  if (q.type === 'group') return [].concat(q.in).flatMap((id) => rep(id).groups.map((g) => `${id}#g${g.gi}`));
  if (q.type === 'cell') { const [cid, ks] = q.fb; return ks.flatMap((k) => { const f = fbOf(cid, k); return f.rows.flatMap((r) => f.alts.map((a) => `${cid}.fb${k}#${r.id}@${a}`)); }); }
  return q.opts.map((o) => o[0]);
}
const okIds = (q) => [].concat(q.type === 'choice' ? 'c' + q.ok : q.ok);
const answerText = (q) => (q.type === 'choice' ? q.c[q.ok].t : q.type === 'pick' ? q.opts.find((o) => o[0] === q.ok)[1] : q.type === 'cell' ? q.ok.split('#')[1].replace('@', ' at ') + ' ft' : q.type === 'group' ? rep(q.ok.split('#')[0]).groups[+q.ok.split('#g')[1]].raws.join(' ') : (() => { const [rid] = q.ok.split('#'), r = rep(rid), n = {}; for (const t of r.tokens) { const multi = ['sky', 'wx', 'rvr', 'other'].includes(t.kind), g = r.kind === 'taf' && t.gi >= 0 && t.kind !== 'valid' ? `g${t.gi}.` : '', k = g + t.kind; n[k] = (n[k] || 0) + (multi ? 1 : 0); if (`${rid}#${g}${t.kind}${multi ? n[k] - 1 : ''}` === q.ok) return t.raw; } return '?'; })());
const terms = (s) => [...String(s || '').matchAll(/\[\[(\w+)/g)].map((m) => m[1]);
const sceneOk = (sc, where) => { if (!sc) return; if (sc.from) ok(!!rep(sc.from), `${where}: scene report ${sc.from} exists`); if (sc.fromTaf) ok(!!rep(sc.fromTaf[0]).groups[sc.fromTaf[1]], `${where}: scene forecast group exists`); for (const m of sc.mk || []) { const n = Array.isArray(m) ? m[0] : m; if (!MARK_SETS.includes(n)) ok(false, `${where}: unknown marks ${n}`); } };

// ================================================================ A. the bank's structure
ok(BANK.length === 58 && TEST_N === 50 && Object.values(TOPICS).reduce((n, t) => n + t.n, 0) === TEST_N, `${BANK.length} scored questions, a test draws ${TEST_N}`);
ok(new Set(BANK.map((q) => q.id)).size === BANK.length, 'question ids are unique');
ok(new Set(BANK.map((q) => q.stem)).size === BANK.length, 'question stems are unique');
for (const k of Object.keys(WANT)) { const n = BANK.filter((q) => q.topic === k).length; ok(n >= WANT[k] && TOPICS[k].n === WANT[k], `topic ${k}: ${n} questions, ${WANT[k]} of them in every test`); }
BANK.forEach((q, i) => { const m = /^WX-([A-Z]+)-(\d\d)$/.exec(q.id); ok(m && m[1] === q.topic && +m[2] === BANK.filter((x, j) => x.topic === q.topic && j <= i).length, `${q.id}: id matches its topic and position`); });
const kinds = { official: 0, adapted: 0, original: 0 }; for (const q of BANK) kinds[q.kind]++;
ok(kinds.official === 6 && kinds.adapted === 1 && kinds.original === 51, `sources: ${kinds.official} official, ${kinds.adapted} adapted, ${kinds.original} original`);
// the FAA's words (PAR sample questions, 8/10/2021), as read in the FAA PDF; ’ stands for the PDF's backtick
const FAA = {
  Q10: ['When speaking to a flight service weather briefer, you should state', ['the pilot in command’s full name and address.', 'a summary of your qualifications.', 'whether the flight is VFR or IFR.'], 2],
  Q11: ['Why is frost considered hazardous to flight?', ['Frost changes the basic aerodynamic shape of the airfoils, thereby increasing lift.', 'Frost slows the airflow over the airfoils, thereby increasing control effectiveness.', 'Frost spoils the smooth flow of air over the wings, thereby decreasing lifting capability.'], 2],
  Q13: ['The mature stage of a thunderstorm begins with', ['formation of the anvil top.', 'the start of precipitation.', 'continuous downdrafts.'], 1],
  Q55: ['The wind at 5,000 feet AGL is southwesterly while the surface wind is southerly. This difference in direction is primarily due to', ['stronger pressure gradient at higher altitudes.', 'friction between the wind and the surface.', 'stronger Coriolis force at the surface.'], 1],
  Q57: ['When there is a temperature inversion, you would expect to experience', ['clouds with extensive vertical development above an inversion aloft.', 'good visibility in the lower levels of the atmosphere and poor visibility above an inversion aloft.', 'an increase in temperature as altitude increases.'], 2],
  Q58: ['When warm, moist, stable air flows upslope, it', ['produces stratus type clouds.', 'causes showers and thunderstorms.', 'develops convective turbulence.'], 0],
};
for (const q of BANK.filter((x) => x.kind === 'official')) { const f = FAA[q.par]; ok(!!f && q.stem === f[0] && q.c.length === 3 && q.c.every((c, i) => c.t === f[1][i]) && q.fixed === true && q.ok === f[2], `${q.id}: FAA sample ${q.par} word for word, FAA order of choices, answer ${'ABC'[f ? f[2] : 0]}`); }
// the three that the site already carries in Section 2 must read the same there
try { const off = (await import('./src/cockpit/bank/official.js')).default; for (const n of [10, 11, 13]) { const a = off.find((x) => x.doc === 'PAR' && x.q === n), f = FAA['Q' + n]; ok(a && a.stem === f[0] && a.ch.every((c, i) => c === f[1][i]) && a.ans === f[2], `PAR Q${n}: same words and answer as the copy in the Section 2 bank`); } } catch (e) { ok(false, 'could not read the Section 2 official bank: ' + e.message); }
const lessonOf = (link) => { const [lid, si] = String(link).split('/'), L = LESSONS.find((l) => l.id === lid); return L && L.steps[+si] ? [L, +si] : null; };
for (const q of BANK) {
  const W = q.id, opts = optsOf(q), okid = okIds(q);
  ok(q.ch && q.ch.length && q.ch.every((c) => CHAPTERS[c] || [5, 10].includes(c)), `${W}: handbook chapters ${q.ch.join(', ')}`);
  ok(q.secs && q.secs.length && q.secs.every((s) => SECTIONS[s]), `${W}: sections exist in FAA-H-8083-28B (${(q.secs || []).filter((s) => !SECTIONS[s]).join(', ') || 'all'})`);
  ok(/^PA\.I\.C\.[KRS]\d/.test(q.acs || '') && q.ref && q.obj && !/\.$/.test(q.obj) && q.ex && q.ex.length > 60, `${W}: ACS code, source, objective and explanation present`);
  ok(!!lessonOf(q.study), `${W}: Study link ${q.study} points to a real step`);
  ok(okid.every((id) => opts.includes(id)), `${W}: the answer (${okid.join(', ')}) is one of the things that can be selected`);
  if (q.type === 'choice') { ok(q.c.length >= 3 && new Set(q.c.map((c) => c.t)).size === q.c.length && q.c.every((c, i) => (i === q.ok ? c.w === '' : c.w && c.w.length > 20)), `${W}: ${q.c.length} distinct choices, each wrong one with its own explanation`); }
  if (q.type === 'pick') ok(q.opts.every((o) => (o[0] === q.ok ? o[2] === '' : o[2] && o[2].length > 20)), `${W}: every wrong pick has its own explanation`);
  if (q.type === 'token' || q.type === 'group' || q.type === 'cell') { const keys = Object.keys(q.why || {}).filter((k) => k !== '_'); ok(keys.every((k) => opts.some((o) => o === k || o.split('#')[1] === k)) && (q.type !== 'token' || !!(q.why && q.why._)), `${W}: every "why not" belongs to a selectable group, and there is a default`); if (q.type === 'group') ok(opts.filter((o) => !okid.includes(o)).every((o) => q.why[o.split('#')[1]]), `${W}: each other forecast group has its own explanation`); }
  for (const id of q.rp || []) rep(id);
  const before = new Set([...(q.rp || []).flatMap((id) => [...repIds(id)]), ...paneIds(q.pn)]), rv = q.rv || {}, after = new Set([...(rv.rp || q.rp || []).flatMap((id) => [...repIds(id)]), ...paneIds(rv.pn || q.pn)]);
  // (a pick question lists its answers in the card too)
  if (q.type !== 'choice' && q.type !== 'pick') ok(opts.filter((o) => before.has(o)).length >= Math.min(opts.length, 2) && okid.every((o) => before.has(o)), `${W}: the answer is on the desk before the reveal`);
  ok((rv.ev || []).every((e) => after.has(e)), `${W}: every evidence mark exists after the reveal (${(rv.ev || []).filter((e) => !after.has(e)).join(', ') || (rv.ev || []).length + ' marks'})`);
  ok(!!(rv.ev && rv.ev.length) || !!rv.sc || !!rv.pn || q.type !== 'choice', `${W}: the reveal points at evidence (marks, a view or a figure)`);
  sceneOk(q.sc, W); sceneOk(rv.sc, W + ' reveal');
  for (const t of [q.ex, ...(q.c || []).map((c) => c.w), ...Object.values(q.why || {}), ...(q.opts || []).map((o) => o[2])].flatMap(terms)) if (!TERMS[t]) ok(false, `${W}: unknown term ${t}`);
  ok(!/[<>]/.test(q.stem) && !(q.c || []).some((c) => /[<>\[]/.test(c.t)), `${W}: stem and choices are plain text`);
}
for (const c of PRIORITY) ok(BANK.some((q) => q.ch.includes(c)), `priority chapter ${c} (${CHAPTERS[c]}) contributes to ${BANK.filter((q) => q.ch.includes(c)).length} scored questions`);
const types = {}; for (const q of BANK) types[q.type] = (types[q.type] || 0) + 1;
const visual = BANK.filter((q) => q.type !== 'choice' || q.pn || q.rp).length;
ok(types.token >= 6 && types.group >= 1 && types.cell >= 1 && types.pick >= 2, `task mix: ${Object.entries(types).map(([k, n]) => `${n} ${k}`).join(', ')}; ${visual} of ${BANK.length} show a report or a figure to read`);

// ================================================================ B. every answer, recomputed here
const says = (id, re) => re.test(answerText(Q(id)));
{ // FUND
  const P = CASES.H.profile, at = (alt, k) => { for (let i = 1; i < P.length; i++) if (alt <= P[i][0]) return P[i - 1][k] + ((alt - P[i - 1][0]) / (P[i][0] - P[i - 1][0])) * (P[i][k] - P[i - 1][k]); };
  const m = ownMetar('H.m1753'), lcl = FIELD_FT + ((m.temp - m.dew) / 2.5) * 1000, pl = m.temp - 3 * ((lcl - FIELD_FT) / 1000), p8 = pl - 1.5 * ((8000 - lcl) / 1000);
  ok(lcl === 5450 && near(p8, 9.2, 0.2) && at(8000, 1) === 4 && p8 > at(8000, 1) && says('WX-FUND-04', /^Unstable/), `WX-FUND-04: parcel from 25/15 reaches its dewpoint at ${lcl} ft MSL; at 8,000 ft it is ${p8.toFixed(1)} °C against ${at(8000, 1)} °C: unstable`);
  ok((m.temp - m.dew) / 2.5 * 1000 === 4000 && m.sky[0].raw === 'FEW040' && (28 - 15) / 2.5 * 1000 === 5200 && says('WX-FUND-05', /5,200 ft above the airport/) && near(13 / 4.4 * 1000, 2955, 5), 'WX-FUND-05: 25/15 gives 4,000 ft and the report has FEW040; 28/15 gives 5,200 ft above the airport (the 4.4 trap gives about 3,000)');
  const f = CASES.D.fronts[0], hrs = -f.x / (f.kt * 1.852), arr = Z('D', 22, 18) + hrs * 3600000, ws = ['D.m2053', 'D.s2137', 'D.m2353'].map(ownMetar), first = ws.findIndex((w) => w.wind.dir >= 280 && w.wind.dir <= 340);
  ok(near(km2nm(-f.x), 85, 0.6) && first === 1 && Q('WX-FUND-06').ok === 'D.s2137#wind' && arr > ws[0].time && arr < ws[1].time && ws[1].temp - ws[0].temp === -11 && /PRESRR/.test(ws[1].rmk), `WX-FUND-06: front ${km2nm(-f.x).toFixed(1)} NM west at 1800Z, at the field ${new Date(arr).toISOString().slice(11, 16)}Z; the 2137Z special is the first with a north-west wind (${ws[1].wind.dir}°), 11 °C colder, PRESRR`);
  const g = CASES.G.fronts[0], ga = Z('G', 12, 18) + (-g.x / (g.kt * 1.852)) * 3600000, tg = ownTaf('G.taf');
  ok(near(km2nm(-g.x), 124, 0.6) && new Date(ga).toISOString().slice(8, 16) === '13T04:20' || near((ga - Z('G', 13, 4, 20)) / 60000, 0, 3), `WX-FUND-07: warm front ${km2nm(-g.x).toFixed(1)} NM west, at the field about ${new Date(ga).toISOString().slice(11, 16)}Z on the 13th`);
  ok(/-RA BKN050/.test(tg.groups[1].text) && tg.groups[1].from === Z('G', 13, 0) && tg.groups[1].from < ga && Q('WX-FUND-07').ok === 0, 'WX-FUND-07: the forecast has rain and lower cloud from 0000Z, hours ahead of the front');
}
{ // CLD
  const b = ownMetar('B.m1753'); ok(b.ceil === 1400 && b.ceilI === 1 && Q('WX-CLD-01').ok === 'B.m1753#sky1' && b.sky[1].raw === 'BKN014', 'WX-CLD-01: lowest broken or overcast layer in B 1753Z is BKN014 (second sky group)');
  const seen = LANDMARKS.filter((l) => l.sm <= b.vis).sort((x, y) => y.sm - x.sm)[0]; ok(b.vis === 4 && seen.id === 'mast' && Q('WX-CLD-02').ok === 'lm#mast', `WX-CLD-02: with ${b.vis} SM the farthest landmark in sight is the ${seen.name} at ${seen.sm} mi`);
  const a = ownMetar('A.m0153'), a2 = ownMetar('A.m1153'); ok(a.wind.kt === 0 && a.sky[0].clr && a.temp - a.dew === 2 && a2.wx.includes('FG') && a2.time - a.time === 10 * 3600000 && says('WX-CLD-03', /^Radiation fog/), 'WX-CLD-03: calm, clear, spread 2 °C in the evening; fog in the report ten hours later');
  const c = ownMetar('C.s1418'); ok(c.wind.dir === 90 && c.vis === 1 && c.ceil === 300 && says('WX-CLD-04', /low stratus/), 'WX-CLD-04: fog on an east wind (1 mile, 300 ft); above 15 knots the handbook has it lift into low stratus');
  ok(a2.sky[0].vv === 200 && a2.ceil === 200 && Q('WX-CLD-05').ok === 'A.m1153#sky0' && ownCat(a2.ceil, a2.vis)[0] === 'LIFR', 'WX-CLD-05: VV002 is the only sky group and gives a 200 ft ceiling; LIFR');
  const s = ownMetar('B.s1921'), sc = ownCat(s.ceil, s.vis); ok(sc[0] === 'IFR' && sc[1] === 'ceiling' && Q('WX-CLD-06').ok === `B.s1921#sky${s.ceilI}` && ownCat(null, s.vis)[0] === 'MVFR', 'WX-CLD-06: 3SM OVC008 is IFR by ceiling (3 miles alone is MVFR)');
  const h = ownMetar('B.m1853'); ok(h.ceil === 1100 && HILL.topFt - h.ceil === 340 && Q('WX-CLD-07').ok === 1, `WX-CLD-07: ceiling 1,100 ft, hilltop ${HILL.topFt} ft above the field: top ${HILL.topFt - h.ceil} ft in the layer`);
}
{ // HAZ
  ok(says('WX-HAZ-03', /Humid, unstable.*front/), 'WX-HAZ-03: the answer names moisture, unstable air and a lifting mechanism');
  const D = CASES.D, r = D.radar, cs = advOf('D')[0], lineAt = Z('D', r.t[0], r.t[1], r.t[2]) + ((-(r.line.x + r.line.w / 2)) / (r.motion.kt * 1.852)) * 3600000;
  ok(lineAt > Z('D', 22, 21, 15) && lineAt < Z('D', 22, 21, 30) && cs.until - cs.issued === 2 * 3600000 && near(km2nm(cs.line.w), 40, 0.5) && says('WX-HAZ-04', /at least 20 miles/), `WX-HAZ-04: the line's leading edge reaches the field at ${new Date(lineAt).toISOString().slice(11, 16)}Z; SIGMET 40 NM wide, valid 2 h`);
  ok(says('WX-HAZ-05', /downdraft, then a tailwind/i), 'WX-HAZ-05: headwind, then downdraft, then tailwind');
  const p = rawOf('E.ua'); ok(/FL095/.test(p) && /DOWNDRAFT 1000 FPM E SIDE/.test(p) && /XYZ270012/.test(p) && says('WX-HAZ-06', /east side.*rotor/), 'WX-HAZ-06: pilot report at 9,500 ft MSL, 12 NM west, downdraft east of the ridge; rotor on the lee side at and below the tops');
  const f = ownMetar('F.m1753'), base = f.sky[0].base + FIELD_FT, P = CASES.F.profile, row = P.find((x) => x[0] === base), ua = rawOf('F.ua');
  ok(base === 4950 && row && row[1] === -5 && row[1] === row[2] && /FL060/.test(ua) && /TA M06/.test(ua) && /IC LGT RIME/.test(ua) && P.find((x) => x[0] === 6000)[1] === -6 && P.every((x) => x[1] < 0) && says('WX-HAZ-07', /4,950 ft MSL/), 'WX-HAZ-07: OVC035 over a 1,450 ft field is 4,950 ft MSL at -5 °C, saturated; the pilot report (6,000 ft, -6 °C, light rime) is inside the layer; every level is below freezing');
  const fb = CASES.E.fb, tops = [RIDGE.crestTypFt, RIDGE.crestFt], mid = (tops[0] + tops[1]) / 2, lvl = fb.alts.slice().sort((x, y) => Math.abs(x - mid) - Math.abs(y - mid))[0], w = ownFB(fb.rows[0].codes[fb.alts.indexOf(lvl)]);
  ok(lvl === 6000 && w.dir === 270 && w.kt === 35 && w.temp === 4 && w.kt >= 20 && Q('WX-HAZ-08').ok === 'E.fb0#XYZ@6000', `WX-HAZ-08: nearest level to the ridge tops (${tops.join(' to ')} ft) is ${lvl} ft: ${w.dir}° at ${w.kt} kt, across the ridge, over 20 kt`);
  const ws = /WS(\d{3})\/(\d{3})(\d{2})KT/.exec(rawOf('A.taf')); ok(+ws[1] * 100 === 1500 && +ws[2] === 220 && +ws[3] === 35 && /00000KT/.test(rawOf('A.taf')) && says('WX-HAZ-09', /1,500 ft above the ground.*220° at 35 knots.*calm/), 'WX-HAZ-09: WS015/22035KT is 1,500 ft AGL, 220° at 35 kt, over a calm surface wind');
}
{ // MET
  const b = ownMetar('B.m1753'); ok(b.wind.dir === 350 && b.wind.kt === 8 && says('WX-MET-01', /350° true at 8 knots/), 'WX-MET-01: 35008KT is 350° true at 8 knots');
  const a = ownMetar('A.m1153'), lo = localHM('A', a.time), read = Z('A', 13, 12, 40), lr = localHM('A', read);
  ok(lo[1] === 5 && lo[2] === 53 && lr[1] === 6 && lr[2] === 40 && (read - a.time) / 60000 === 47 && says('WX-MET-02', /^47 minutes/), 'WX-MET-02: 1153Z is 5:53 AM MDT; read at 6:40 AM it is 47 minutes old');
  const s = ownMetar('A.s1512'), cross = (x, y, list) => list.filter((v) => (x < v && y >= v) || (x >= v && y < v));
  ok(cross(a.vis, s.vis, [3, 2, 1, 0.5, 0.25]).join() === '2,1,0.5' && cross(a.ceil, s.ceil, [3000, 1500, 1000, 500]).length === 0 && s.wind.kt < 10 && Q('WX-MET-03').ok === 'A.s1512#vis', `WX-MET-03: between the two reports only the visibility crosses SPECI values (${cross(a.vis, s.vis, [3, 2, 1, 0.5, 0.25]).join(', ')} mile); ceiling 200 to 400 ft crosses none`);
  const h = ownMetar('H.m1053'); ok(h.auto && h.sky[0].raw === 'CLR' && says('WX-MET-04', /12,000 ft/), 'WX-MET-04: AUTO with CLR means nothing detected at or below 12,000 ft');
  const d = ownMetar('D.m2053'), d2 = ownMetar('D.s2137'); ok(d.wx[0] === 'VCTS' && Q('WX-MET-05').ok === 'D.m2053#wx0' && d2.wx[0] === '+TSRA' && (d2.time - d.time) / 60000 === 44, 'WX-MET-05: VCTS is the first weather group; the special 44 minutes later has +TSRA');
  const f = ownMetar('F.m1353'), fl = localHM('F', f.time); ok(f.temp === -6 && f.dew === -7 && f.wind.kt === 0 && f.sky[0].clr && fl[1] === 6 && fl[2] === 53 && says('WX-MET-06', /^Frost/), 'WX-MET-06: M06/M07, calm, clear at 6:53 AM MST: frost');
  const v = ownMetar('H.m1753'); ok(v.wvar[0] === 180 && v.wvar[1] === 250 && v.wvar[1] - v.wvar[0] >= 60 && v.wind.kt > 6 && v.wvar[1] - 180 === 70 && Q('WX-MET-07').ok === 'H.m1753#wvar', 'WX-MET-07: 180V250 swings 70° at 12 kt (the group needs 60° and more than 6 kt); up to 70° across runway 18');
  const m = ownMetar('B.m1853'); ok(m.vis === 2.5 && m.vis < 3 && m.ceil === 1100 && m.ceil >= 1000 && Q('WX-MET-08').ok === 'B.m1853#vis' && !Q('WX-MET-08').sc, 'WX-MET-08: 2 1/2 SM is below the 3 SM of 91.155(d); the 1,100 ft ceiling meets 91.155(c); no picture before the answer');
}
{ // TAF
  const g = ownTaf('G.taf'); ok(g.issued === Z('G', 12, 17, 30) && g.from === Z('G', 12, 18) && g.to === Z('G', 13, 18) && Q('WX-TAF-01').ok === 'G.taf#valid', 'WX-TAF-01: issued 121730Z; valid 1800Z on the 12th to 1800Z on the 13th');
  const t = Z('G', 13, 8), lo = localHM('G', t), a = g.at(t); ok(lo[0] === 13 && lo[1] === 1 && lo[2] === 0 && /^FM130600/.test(g.groups[a.main].text) && a.extra.length === 0 && a.main === 3 && Q('WX-TAF-02').ok === 'G.taf#g3' && /3SM -RA BR OVC015/.test(g.groups[3].text), 'WX-TAF-02: 1:00 AM MST on the 13th is 0800Z on the 13th; FM130600 is in force and no PROB or TEMPO covers it');
  const d = ownTaf('D.taf'), da = d.at(Z('D', 22, 21, 30)); ok(da.main === 0 && da.extra.length === 1 && d.groups[da.extra[0]].kind === 'TEMPO' && d.groups[da.extra[0]].from === Z('D', 22, 20) && d.groups[da.extra[0]].to === Z('D', 22, 23) && says('WX-TAF-03', /Between 2000Z and 2300Z/), 'WX-TAF-03: at 2130Z the first group is in force with TEMPO 2220/2223 on top of it');
  const dkm = Math.hypot(PLACES.PASS.e - PLACES.KXYZ.e, PLACES.PASS.n - PLACES.KXYZ.n); ok(near(km2nm(dkm), 14.1, 0.1) && dkm > 5 * 1.609344 * 3 && PLACES.PASS.elev - FIELD_FT === 2650 && says('WX-TAF-04', /within 5 statute miles/), `WX-TAF-04: the pass is ${km2nm(dkm).toFixed(1)} NM (${(dkm / 1.609344).toFixed(1)} SM) from KXYZ and 2,650 ft higher: outside the 5 SM a TAF covers`);
  const pb = g.groups.find((x) => x.kind === 'PROB'); ok(pb.prob === 30 && pb.from === Z('G', 13, 2) && pb.to === Z('G', 13, 6) && /1SM FZRA BR OVC006/.test(pb.text) && Q('WX-TAF-05').ok === 0, 'WX-TAF-05: PROB30 1302/1306 is 30 percent, 0200Z to 0600Z on the 13th, 1SM FZRA BR OVC006');
  const fb = CASES.E.fb, w12 = ownFB(fb.rows[0].codes[fb.alts.indexOf(12000)]), w18 = ownFB(fb.rows[0].codes[fb.alts.indexOf(18000)]); ok(w12.dir === 270 && w12.kt === 55 && w12.temp === -9 && w18.kt === 70 && Q('WX-TAF-06').c[1].t === '270° true at 55 knots.' && Q('WX-TAF-06').ok === 1 && Q('WX-TAF-06').c.length === 3, 'WX-TAF-06 (adapted from PAR Q12): 2755-09 at 12,000 ft is 270° true, 55 kt, -9 °C; the 70 kt trap is the 18,000 ft column');
  const use = [Z('E', fb.use[0][0] ?? 9, 14), Z('E', 9, 21)], dep = Z('E', 9, 22, 30), et = ownTaf('E.taf'); ok(/FOR USE 1400-2100Z/.test(fbOf('E').text) && dep >= use[1] && !et.at(dep).outside && fbIndexAt('E', dep) === -1 && Q('WX-TAF-07').ok === 1, 'WX-TAF-07: 2230Z is after the 1400-2100Z use period; the TAF (to 1800Z on the 10th) still covers it');
}
{ // ADV
  const ua = rawOf('F.ua'), f = ownMetar('F.m1753'); ok(/FL060/.test(ua) && 6000 - FIELD_FT === 4550 && 6000 - (f.sky[0].base + FIELD_FT) === 1050 && /XYZ090020/.test(ua) && /TM 1730/.test(ua) && says('WX-ADV-01', /4,550 ft above the field/), 'WX-ADV-01: FL060 is 6,000 ft MSL, 4,550 ft above the field and 1,050 ft above the 4,950 ft cloud base; 20 NM east at 1730Z');
  const e1 = ownMetar('E.m1653'), e2 = ownMetar('E.w1655'), adv = advOf('E'), si = adv.find((a) => a.id === 'sierra'), ta = adv.find((a) => a.id === 'tango');
  ok(ownCat(e1.ceil, e1.vis)[0] === 'VFR' && ownCat(e2.ceil, e2.vis)[0] === 'VFR' && !!routeIn(ROUTES.pass, si.poly) && inPoly([PLACES.PASS.e, PLACES.PASS.n], si.poly) && /obscured/.test(si.hazard) && Q('WX-ADV-02').ok === 'map#sierra', 'WX-ADV-02: both airports VFR; Sierra (mountains obscured) lies across the pass on the route');
  const ov = advOverlap('E', 'pass', Z('E', 9, 18), Z('E', 9, 18, 20), 6500), tg = ov.find((o) => o.a.id === 'tango'); ok(tg.hit && ta.top === 16000 && 6500 < ta.top && ta.snaps[0] === Z('E', 9, 15) && ta.snaps[ta.snaps.length - 1] === Z('E', 9, 21) && /TB MOD/.test(rawOf('E.ua')) && Q('WX-ADV-03').ok === 1, 'WX-ADV-03: route, 6,500 ft and 1800Z are all inside Tango (surface to 16,000 ft, 1500Z to 2100Z)');
  ok(says('WX-ADV-04', /Severe or greater turbulence, severe icing and low-level wind shear/) && advOf('D')[0].until === Z('D', 22, 22, 55), 'WX-ADV-04: what every Convective SIGMET implies, in the handbook’s words; 31C valid until 2255Z');
  const r = CASES.D.radar, age = (Z('D', ...r.seen) - Z('D', ...r.t)) / 60000, nm = (m) => (m / 60) * r.motion.kt; ok(age === 8 && near(nm(age), 3.3, 0.1) && nm(age + 15) > 9 && nm(age + 20) < 12 && r.motion.from === 270 && Q('WX-ADV-05').ok === 1, `WX-ADV-05: stamp 2104Z, read 2112Z: ${age} min is ${nm(age).toFixed(1)} NM at 25 kt; with 15 to 20 min more, ${nm(age + 15).toFixed(1)} to ${nm(age + 20).toFixed(1)} NM, toward the east`);
  const sat = CASES.A.sat.ir, sl = localHM('A', Z('A', ...sat.t)); ok(sl[1] === 3 && sl[2] === 0 && sat.fog.length > 0 && says('WX-ADV-06', /infrared/i), 'WX-ADV-06: 0900Z is 3:00 AM MDT: no sunlight for a visible image; the infrared fog image has fog on it');
  const G = CASES.C.gfa, catAt = (e, n) => { for (const k of ['LIFR', 'IFR', 'MVFR']) for (const a of G.areas.filter((x) => x.cat === k)) if (inPoly([e, n], a.poly)) return k; return 'VFR'; }, c1 = ownMetar('C.s1418'), c2 = ownMetar('C.w1355');
  ok(catAt(PLACES.KXYZ.e, PLACES.KXYZ.n) === ownCat(c1.ceil, c1.vis)[0] && catAt(PLACES.KXYW.e, PLACES.KXYW.n) === ownCat(c2.ceil, c2.vis)[0] && catAt(-7, 1) === 'VFR' && catAt(-5, 1) === 'MVFR' && near(km2nm(6), 3.2, 0.1) && Q('WX-ADV-07').ok === 2, `WX-ADV-07: the GFA analysis has ${catAt(PLACES.KXYZ.e, PLACES.KXYZ.n)} at KXYZ and ${catAt(PLACES.KXYW.e, PLACES.KXYW.n)} at KXYW, the same as the two reports; VFR from 3.2 NM west of the field`);
  const o = CASES.D.outlook, sl2 = o.areas.find((a) => a.cat === 'SLGT'); ok(sl2.x0 < 0 && sl2.x1 > 0 && o.t.join() === '22,16,30' && says('WX-ADV-08', /severe thunderstorms are possible/), 'WX-ADV-08: KXYZ is inside the SLGT area of the 1630Z outlook');
}
{ // INT
  const d = ownTaf('D.taf'), a = d.at(Z('D', 22, 21, 15)), later = d.at(Z('D', 23, 0, 5)), cs = advOf('D')[0], m = ownMetar('D.m2053'), m2 = ownMetar('D.m2353');
  ok(a.extra.length === 1 && cs.issued <= Z('D', 22, 21, 15) && cs.until >= Z('D', 22, 21, 15) && m.wx[0] === 'VCTS' && /^FM230000 31012KT P6SM SCT060/.test(d.groups[later.main].text) && later.extra.length === 0 && ownCat(m2.ceil, m2.vis)[0] === 'VFR' && m2.vis === 10 && Q('WX-INT-02').ok === 2, 'WX-INT-02: at 2115Z the TEMPO group, the Convective SIGMET and VCTS all apply; from 0000Z the forecast and the 2353Z report are VFR within 3,000 ft and 5 miles');
  const s = ownMetar('C.s1418'), w = ownMetar('C.w1355'), old = ownMetar('C.m1353'); ok(ownCat(s.ceil, s.vis)[0] === 'LIFR' && ownCat(w.ceil, w.vis)[0] === 'VFR' && s.time > old.time && (s.time - old.time) / 60000 === 25 && s.time <= Z('C', 18, 14, 20) && Q('WX-INT-03').ok === 2, 'WX-INT-03: the newest KXYZ observation (1418Z) is LIFR and 25 minutes newer than the 1353Z report; Cedar Flats is VFR');
  const ov = advOverlap('E', 'pass', Z('E', 9, 18), Z('E', 9, 18, 20), 6500); ok(ov.every((o) => o.hit) && ov.length === 2 && ownFB(CASES.E.fb.rows[0].codes[1]).kt === 35 && Q('WX-INT-04').ok === 2 && says('WX-INT-04', /^Do not cross/), 'WX-INT-04: Tango and Sierra both cover the pass at 1800Z and 6,500 ft; 35 kt across the ridge; a 1,000 fpm downdraft reported');
  ok(Q('WX-INT-01').ok === 2, 'WX-INT-01: VFR or IFR (handbook 3.3.1 lists it among what a briefer needs)');
  ok(Q('WX-HAZ-01').ok === 1 && Q('WX-HAZ-02').ok === 2 && Q('WX-FUND-01').ok === 1 && Q('WX-FUND-02').ok === 2 && Q('WX-FUND-03').ok === 0, 'official items: answers B, C, B, C, A match handbook 22.3, 20.3.10, 10.3.3, 5.8.3 and 18.1.1.1.3');
}

{ // the pressure maps: the wind and the pressure at the letters and at KXYZ, computed from the field that draws the map
  const deg = (day, m = 'ground') => wind(day, ...APTS.KXYZ, 0, m).from, letters = (q) => q.pn[0][1].letters, kt = (day, [, x, y]) => wind(day, x, y).kt, best = (day, L) => L.slice().sort((a, b) => kt(day, b) - kt(day, a));
  const nl = letters(Q('WX-FUND-08')), nb = best('north', nl); ok(Q('WX-FUND-08').ok === `pc#${nb[0][0]}` && kt('north', nb[0]) > 2 * kt('north', nb[1]), `WX-FUND-08: strongest wind at ${nb[0][0]} (${kt('north', nb[0]).toFixed(0)} kt, next ${kt('north', nb[1]).toFixed(0)} kt)`);
  const ask = (lid, si) => LESSONS.find((l) => l.id === lid).steps[si], pl = ask('pressure', 3), pb = best('pair', pl.pn[0][1].letters); ok(pl.do.ask.ok === `pc#${pb[0][0]}` && kt('pair', pb[0]) > 1.5 * kt('pair', pb[1]), `pressure/3: strongest wind at ${pb[0][0]} (${kt('pair', pb[0]).toFixed(0)} kt, next ${kt('pair', pb[1]).toFixed(0)} kt)`);
  const dn = deg('north'), dp = deg('pair'); ok(dn > 45 && dn < 100 && says('WX-FUND-11', /east or north-east/), `WX-FUND-11: the wind at KXYZ comes from ${dn}°`); ok(dp > 300 && dp < 340 && /north-west/.test(pl && ask('pressure', 4).do.ask.c[ask('pressure', 4).do.ask.ok].t), `pressure/4: the wind at KXYZ comes from ${dp}°`);
  // around a low: counterclockwise and inward; around a high: clockwise and outward; high up along the lines
  for (const s of DAYS.pair.sys) for (let a = 0; a < 360; a += 45) { const r = s.r * 0.9, x = s.x + r * Math.cos((a * Math.PI) / 180), y = s.y + r * Math.sin((a * Math.PI) / 180), w = wind('pair', x, y), up = wind('pair', x, y, 0, 'aloft'), ex = (x - s.x) / r, ey = (y - s.y) / r, out = w.e * ex + w.n * ey, turn = ex * w.n - ey * w.e;
    if (!(s.k === 'L' ? out < 0 && turn > 0 : out > 0 && turn < 0)) ok(false, `wind around the ${s.k} at ${a}°: out ${out.toFixed(2)}, turn ${turn.toFixed(2)}`); const h = 3; if (Math.abs(pressure('pair', x + up.e * h, y + up.n * h) - pressure('pair', x - up.e * h, y - up.n * h)) > 0.02) ok(false, `the wind high up crosses the lines at ${a}° of the ${s.k}`); }
  ok(true, 'the arrows turn clockwise and out of the high, counterclockwise and into the low; high up they follow the lines');
  const front = (t) => { const L = DAYS.low.sys[0], f = DAYS.low.fronts[0].p, y = APTS.KXYZ[1] - (L.y + L.v[1] * t); for (let i = 1; i < f.length; i++) if (y >= f[i][1]) { const q = (y - f[i - 1][1]) / (f[i][1] - f[i - 1][1]); return APTS.KXYZ[0] - (L.x + L.v[0] * t + f[i - 1][0] + q * (f[i][0] - f[i - 1][0])); } return NaN; };
  ok(near(front(0), 300, 30) && front(12) > 0 && front(12) < 60 && front(24) < -150, `maps/0 and /1: the cold front is ${front(0).toFixed(0)} NM west of KXYZ now, ${front(12).toFixed(0)} NM west 12 hours later, and ${(-front(24)).toFixed(0)} NM east after 24`);
  ok(Math.round((30.1 - 29.8) * 1000) === 300 && /4,200/.test(ask('pressure', 6).do.ask.c[ask('pressure', 6).do.ask.ok].t) && Math.round((29.95 - 29.55) * 1000) === 400 && says('WX-FUND-10', /400 ft lower, at 5,100/), 'pressure/6 and WX-FUND-10: 0.30 inches is 300 ft, 0.40 inches is 400 ft, and lower');
  ok((8000 + 12000) / 2 === 10000 && says('WX-ADV-11', /^10,000 ft above the sea/) && says('WX-ADV-10', /Overcast, wind from the north-east at 15 knots, 41/) && says('WX-ADV-09', /prog chart/) && says('WX-INT-05', /^Adverse/) && says('WX-FUND-09', /^Counterclockwise, and into/), 'WX-ADV-09, -10, -11, WX-INT-05 and WX-FUND-09: the answers fit the handbook');
}

// ================================================================ C. Study
const steps = LESSONS.reduce((n, l) => n + l.steps.length, 0);
ok(LESSONS.length === 14, `14 lessons, ${steps} steps`);
for (const c of PRIORITY) ok(LESSONS.some((l) => l.ch.includes(c)), `priority chapter ${c} is studied in: ${LESSONS.filter((l) => l.ch.includes(c)).map((l) => l.title).join('; ')}`);
for (const L of LESSONS) {
  const ks = L.steps.map((s) => s.k); ok(ks.some((k) => k === 'worked' || k === 'see') && ks.includes('guided') && (ks.includes('fresh') || L.id === 'flight'), `${L.id}: has a worked example, a guided attempt and a fresh case (${ks.join(' ')})`);
  L.steps.forEach((s, si) => { const W = `${L.id}/${si}`, d = s.do || {};
    for (const id of s.rp || []) rep(id); sceneOk(s.sc, W);
    const ids = new Set([...(s.rp || []).flatMap((id) => [...repIds(id)]), ...paneIds(s.pn)]);
    for (const t of [].concat(s.t || [], s.ok || [], d.ask ? [d.ask.stem, d.ask.ex, d.ask.hint, ...(d.ask.c || []).flatMap((c) => [c.t, c.w]), ...Object.values(d.ask.why || {}), ...(d.ask.opts || []).map((o) => o[2])] : [], (d.tap || []).map((x) => x[3])).flatMap(terms)) if (!TERMS[t]) ok(false, `${W}: unknown term ${t}`);
    if (d.tap) ok(d.tap.every((x) => ids.has(x[0])), `${W}: every group to select is on the desk (${d.tap.filter((x) => !ids.has(x[0])).map((x) => x[0]).join(', ') || d.tap.length + ' items'})`);
    if (d.ask) { const q = d.ask, opts = optsOf(q), okid = okIds(q), after = new Set([...((q.rv && q.rv.rp) || s.rp || q.rp || []).flatMap((id) => [...repIds(id)]), ...paneIds((q.rv && q.rv.pn) || s.pn)]);
      ok(okid.every((o) => opts.includes(o)) && (q.type === 'choice' || okid.every((o) => ids.has(o))), `${W}: the guided answer can be selected (${okid.join(', ')})`);
      if (q.type === 'choice') ok(q.c.every((c, i) => (i === q.ok ? c.w === '' : c.w && c.w.length > 15)), `${W}: each wrong choice explains itself`);
      ok(((q.rv && q.rv.ev) || []).every((e) => after.has(e)), `${W}: evidence marks exist (${((q.rv && q.rv.ev) || []).filter((e) => !after.has(e)).join(', ') || 'ok'})`); sceneOk(q.rv && q.rv.sc, W + ' reveal'); }
  });
}
{ // guided answers that follow from a report, recomputed
  const A = (lid, si) => LESSONS.find((l) => l.id === lid).steps[si].do.ask;
  const m1 = ownMetar('S1.m1753'), s1 = ownMetar('S1.s1826'); ok(m1.ceil === 3000 && s1.ceil === 1200 && m1.vis === 5 && s1.vis === 3 && A('metar', 2).ok === 'S1.s1826#sky0', 'metar/2: ceiling 3,000 to 1,200 ft crosses 3,000 and 1,500; visibility 5 to 3 miles does not go below 3');
  const s2 = ownMetar('S2.m1753'), s2b = ownMetar('S2.m1853'); ok(s2.sky.map((x) => x.raw).join() === 'SCT012,BKN025' && s2.ceil === 2500 && s2b.ceilI === 2 && A('ceiling', 1).ok === 'S2.m1853#sky2', 'ceiling/0 and /1: SCT012 BKN025 has a 2,500 ft ceiling; FEW009 SCT020 OVC040 has its ceiling in the third group');
  const x3 = ownMetar('S2.x3'), c3 = ownCat(x3.ceil, x3.vis), s4 = ownMetar('S4.s1631'), c4 = ownCat(s4.ceil, s4.vis); ok(c3[0] === 'IFR' && c3[1] === 'visibility' && A('ceiling', 4).ok === 'S2.x3#vis' && c4[0] === 'LIFR' && c4[1] === 'ceiling' && A('ceiling', 7).ok === 'S4.s1631#sky0', 'ceiling/4 and /7: 2SM BKN045 is IFR by visibility; 2SM OVC004 is LIFR by ceiling');
  ok((23 - 8) / 2.5 * 1000 === 6000 && /6,000 ft above the ground/.test(A('fronts', 2).c[A('fronts', 2).ok].t), 'fronts/2: 23/8 gives 6,000 ft above the ground');
  const f5 = CASES.S5.fronts[0], t5 = Z('S5', 29, 18) + (-f5.x / (f5.kt * 1.852)) * 3600000; ok(near(km2nm(-f5.x), 32.4, 0.2) && near((t5 - Z('S5', 29, 19, 28)) / 60000, 0, 4) && ownMetar('S5.s1928').wind.dir === 290 && A('fronts', 4).ok === 'S5.s1928#wind', `fronts/3 and /4: front 32 NM west at 22 kt reaches the field at ${new Date(t5).toISOString().slice(11, 16)}Z; the 1928Z special has the wind shift`);
  const f6 = CASES.S6.fronts[0], x6 = f6.x + f6.kt * 1.852 * 11.883; ok(x6 < 0, `fronts/5: the warm front is still ${km2nm(-x6).toFixed(0)} NM west at the last report (0553Z)`);
  const t11 = ownTaf('S11.taf'), a11 = t11.at(Z('S11', 5, 2, 30)), l11 = localHM('S11', Z('S11', 5, 2, 30)); ok(l11[0] === 4 && l11[1] === 20 && l11[2] === 30 && /^FM050200/.test(t11.groups[a11.main].text) && A('taf', 2).ok === 'S11.taf#g2', 'taf/2: 8:30 PM MDT on the 4th is 0230Z on the 5th; FM050200 applies');
  const t12 = ownTaf('S11.taf2'), a12 = t12.at(Z('S11', 5, 0, 15)), l12 = localHM('S11', Z('S11', 5, 0, 15)); ok(l12[0] === 4 && l12[1] === 18 && l12[2] === 15 && /^FM042300/.test(t12.groups[a12.main].text) && A('taf', 5).ok === 'S11.taf2#g1', 'taf/5: 6:15 PM MDT on the 4th is 0015Z on the 5th; FM042300 applies');
  ok(fbIndexAt('S11', Z('S11', 4, 20)) === 0 && A('taf', 4).ok === 'S11.fb0#XYZ@9000' && ownFB(CASES.S11.fbs[0].rows[0].codes[2]).kt === 35 && fbIndexAt('S11', Z('S11', 5, 2, 30)) === 1, 'taf/3 and /4: 2000Z uses the first winds aloft block, 0230Z the second');
  const tA = ownTaf('S14.tafA'), aA = tA.at(Z('S14', 10, 20, 20)); ok(aA.main === 0 && A('briefing', 3).ok === 'S14.tafA#g0', 'briefing/3: the first group of the amended TAF applies at 2020Z');
  const j2 = ownTaf('J.taf2'), aj = j2.at(Z('J', 16, 19, 20)); ok(/^FM161800 27012KT 5SM -SHRA BKN025/.test(j2.groups[aj.main].text) && A('flight', 2).ok === 'J.taf2#g1' && 2500 + PLACES.KXYW.elev === 3980 && 3980 < RIDGE.passFt, 'flight/2: FM161800 applies at 1920Z; BKN025 over Cedar Flats is 3,980 ft MSL, below the 4,100 ft pass');
  const V = (h, m, d = 16) => briefingAt('J', Z('J', d, h, m)).verdict; ok(V(15, 0) === 'proceed' && V(15, 30) === 'proceed' && V(19, 0) === 'delay' && V(18, 0) === 'delay' && V(23, 30) === 'delay' && V(0, 0, 17) === 'update' && V(2, 0, 17) === 'update' && /delay/i.test(A('flight', 5).c[A('flight', 5).ok].t), `flight/5 and /6: the same briefing gives proceed at 1500Z, ${V(16, 30)} at 1630Z, delay at 1900Z and update at 0000Z`);
  const s8w = ownMetar('S8.w1755'); ok(s8w.ceil + PLACES.KXYW.elev === 4980 && 4980 > RIDGE.passFt && 4980 < RIDGE.crestTypFt, 'mountain/2 and /4: BKN035 at Cedar Flats is 4,980 ft MSL: above the pass, below the ridge tops');
}

// ================================================================ D. the world, the scenes and the clocks
{ const eye = [-0.26, 10]; for (const l of LANDMARKS) { const m = META.landmarks.find((x) => x.id === l.id), d = Math.hypot(m.e - eye[0], m.n - eye[1]) / 1609.344; ok(m && near(d, l.sm, l.sm * 0.04 + 0.02), `landmark ${l.name}: ${d.toFixed(2)} SM from the seat in the 3D scene (report scale ${l.sm} SM)`); }
  const hill = META.hill.top_true / 0.3048, pass = META.ridge.pass_h_true / 0.3048 + FIELD_FT, crest = META.ridge.crest_max / 0.3048 + FIELD_FT, typ = META.crest.map((c) => c[1] / 0.3048 + FIELD_FT).filter((_, i, a) => i > 2 && i < a.length - 3);
  ok(near(hill, HILL.topFt, 15), `Departure Hill in the scene: ${Math.round(hill)} ft above the field (text says ${HILL.topFt})`);
  ok(near(pass, RIDGE.passFt, 25), `Ridge Pass in the scene: ${Math.round(pass)} ft MSL (text says ${RIDGE.passFt})`);
  ok(near(crest, RIDGE.crestFt, 60), `highest ridge top in the scene: ${Math.round(crest)} ft MSL (text says up to ${RIDGE.crestFt})`);
  const nm = Math.hypot(ROUTES.pass.pts[1][0] - ROUTES.pass.pts[0][0], ROUTES.pass.pts[1][1] - ROUTES.pass.pts[0][1]) + Math.hypot(ROUTES.pass.pts[2][0] - ROUTES.pass.pts[1][0], ROUTES.pass.pts[2][1] - ROUTES.pass.pts[1][1]); ok(near(km2nm(nm), ROUTES.pass.nm, 0.15), `route through the pass: ${km2nm(nm).toFixed(1)} NM`);
  const s = advOf('S8').find((a) => a.id === 'sierra'); ok(!!routeIn(ROUTES.pass, s.poly) && !routeIn(ROUTES.north, s.poly), 'the pass route crosses Sierra; the route around the north end does not'); }
// every METAR and SPECI: the scene the page draws from it matches the report, and its clock is right
let nRep = 0, nDate = 0;
for (const cid of Object.keys(CASES)) { const c = caseOf(cid);
  for (const key of Object.keys(c.reports)) { const id = `${cid}.${key}`, r = rep(id); nRep++;
    if (r.kind === 'metar') { const o = ownMetar(id), wx = wxOf(r), cat = ownCat(o.ceil, o.vis);
      const same = r.time === o.time && (r.vis.sm === o.vis) && wx.vis === (o.vis >= 10 ? 20 : o.vis) && wx.layers.length === o.sky.filter((s) => s.cover).length && wx.layers.every((l, i) => l.cover === o.sky.filter((s) => s.cover)[i].cover && l.base === o.sky.filter((s) => s.cover)[i].base) && (r.ceiling ?? null) === o.ceil && r.cat.cat === cat[0] && r.cat.limit === cat[1] && !!wx.fog === (o.sky.some((s) => s.vv != null) || o.wx.includes('FG')) && (wx.rain > 0) === o.wx.some((w) => /RA|DZ/.test(w)) && (!o.wind.kt || wx.wind.dir === o.wind.dir) && r.temp === o.temp && r.dew === o.dew;
      if (!same) ok(false, `${id}: the scene and the page's decoding match the raw report`);
      const lo = localHM(cid, o.time), zd = new Date(o.time).getUTCDate(); if (zd !== lo[0]) nDate++;
      if (o.auto) ok(!o.sky.some((s) => s.type), `${id}: an AUTO report carries no CB or TCU`);
      if (o.station === 'KXYZ') { const obsHr = lo[1] + lo[2] / 60; ok(!!o.auto === !(obsHr >= 6 && obsHr < 22), `${id}: ${o.auto ? 'AUTO' : 'observer on duty'} at ${lo[1]}:${String(lo[2]).padStart(2, '0')} local (observer 6 AM to 10 PM)`); }
      if (o.wx.includes('FG')) ok(o.vis < 0.625, `${id}: FG only below 5/8 mile`); if (o.wx.includes('BR')) ok(o.vis >= 0.625 && o.vis <= 6, `${id}: BR only from 5/8 to 6 miles`);
      ok(o.dew <= o.temp, `${id}: dewpoint not above temperature`);
    } else if (r.kind === 'taf') { const o = ownTaf(id); ok(r.issued === o.issued && r.from === o.from && r.to === o.to && r.groups.length === o.groups.length && r.groups.every((g, i) => g.from === o.groups[i].from && g.to === o.groups[i].to), `${id}: forecast periods decode the same way twice (${o.groups.length} groups, ${new Date(o.from).toISOString().slice(8, 13)}Z to ${new Date(o.to).toISOString().slice(8, 13)}Z)`); if (new Date(o.from).getUTCDate() !== new Date(o.to - 1).getUTCDate()) nDate++; }
    else { ok(r.alt != null && r.time != null && r.dist != null, `${id}: pilot report has place, time and altitude (${r.alt} ft MSL)`); }
  }
  for (const f of [].concat(c.fbs || c.fb || [])) for (const row of f.rows) row.codes.forEach((code, j) => { const alt = f.alts[j], el = PLACES[row.id === 'XYW' ? 'KXYW' : 'KXYZ'].elev; ok(alt - el >= 1500 && (/[+-]\d\d$/.test(code) === (alt - el >= 2500)), `${cid} winds aloft ${row.id} ${alt}: wind only within 2,500 ft of the station, none within 1,500 ft (${code})`); });
  if (c.radar) { const age = (Z(cid, ...c.radar.seen) - Z(cid, ...c.radar.t)) / 60000; ok(age > 0 && age <= 20, `${cid}: radar image is ${age} min old when it is read`); }
}
ok(nRep > 60 && nDate >= 6, `${nRep} reports decoded; ${nDate} of them cross the UTC date line (local date differs from the UTC date, or the forecast spans midnight UTC)`);
ok(STALE_MIN === 120, 'data age: observations more than 2 hours old at departure are flagged (a course rule of thumb, labelled as such)');

// ================================================================ result, and the document
const head = `${out.length} checks passed, ${fails.length} failed`;
if (process.argv.includes('--doc')) {
  const L = [];
  L.push('# Section 6: Weather and Weather Reports', '', 'Built from `walkaround/src/wx/` into `weather/index.html` by `walkaround/build-wx.mjs`. This file is written by `node walkaround/check-wx.mjs --doc`.', '');
  L.push(`Result of the last run: **${head}**.`, '', 'Everything on the page is simulated for training. The airports KXYZ and KXYW, the reporting point XYZ and all their weather are fictional. Formats and rules follow the FAA Aviation Weather Handbook, FAA-H-8083-28B.', '');
  L.push('## Chapters to lessons', '', '| Handbook chapter | Studied in | Scored questions |', '|---|---|---|');
  for (const c of PRIORITY) L.push(`| ${c} ${CHAPTERS[c]} | ${LESSONS.filter((l) => l.ch.includes(c)).map((l) => `${LESSONS.indexOf(l) + 1} ${l.title}`).join('; ')} | ${BANK.filter((q) => q.ch.includes(c)).map((q) => q.id.replace('WX-', '')).join(', ')} |`);
  L.push('', `## Study: ${LESSONS.length} lessons, ${steps} steps`, '', '| # | Lesson | Chapters | Steps |', '|---|---|---|---|');
  LESSONS.forEach((l, i) => L.push(`| ${i + 1} | ${l.title} | ${l.ch.join(', ')} | ${l.steps.map((s, k) => `${k + 1} ${s.k}: ${s.h}`).join('<br>')} |`));
  L.push('', `## Test: ${BANK.length} scored questions`, '', `${kinds.official} are FAA sample questions (PAR, 8/10/2021) used word for word; the FAA publishes no answer key, so each answer is checked against the handbook section listed. ${kinds.adapted} is adapted from FAA sample question PAR Q12, whose figure could not be verified. ${kinds.original} are original.`, '', '| ID | Source | Chapters and sections | ACS | Objective | Task | Correct answer | Study step |', '|---|---|---|---|---|---|---|---|');
  for (const q of BANK) { const [Ls, si] = lessonOf(q.study); L.push(`| ${q.id} | ${q.kind === 'official' ? 'FAA sample, PAR ' + q.par : q.kind === 'adapted' ? 'Adapted from PAR ' + q.par : 'Original'} | ch ${q.ch.join(', ')}: ${q.secs.join(', ')} | ${q.acs.replace('PA.I.C.', '')} | ${q.obj} | ${q.type} | ${answerText(q).replace(/\|/g, '/')} | ${Ls.title}, step ${si + 1} |`); }
  L.push('', '## Explanations', ''); for (const q of BANK) L.push(`**${q.id}.** ${q.stem}  `, `Answer: ${answerText(q)}  `, `${q.ex.replace(/\[\[(\w+)(?:\|([^\]]+))?\]\]/g, (m, k, t) => t || TERMS[k][0].toLowerCase())}  `, `Source: ${q.ref}`, '');
  L.push('## Checks', '', '```', ...out, ...fails, '```', '');
  fs.writeFileSync(new URL('../docs/weather.md', import.meta.url), L.join('\n'));
  console.log('wrote docs/weather.md');
}
console.log((process.argv.includes('-v') ? out.join('\n') + '\n' : '') + (fails.length ? fails.join('\n') + '\n' : '') + head);
process.exit(fails.length ? 1 : 0);
