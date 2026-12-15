// Checks the flight planning module's data (planning/data/) without a browser:
//   every lesson and scenario points only at sources that exist; every source fact names a document that exists;
//   every lesson carries a CFI flag; every scenario's stored expected answers equal what the calculation engine works
//   out from its inputs; the sample aircraft's envelope matches the FAA's moment table; every VERIFY note is listed.
// node check-plan.mjs (from walkaround/)      --doc also writes docs/flight-planning/VERIFY.md
import fs from 'node:fs';
import path from 'node:path';
import * as C from './src/plan/calc.js';
import { expectedFor, wbResult, routeGeo, altitudeChecks, navLegs, fuelPlan } from './src/plan/expect.js';
import { solve, status, toLoad } from './src/plan/fixit.js';

const D = '../planning/data/', J = (p) => JSON.parse(fs.readFileSync(D + p, 'utf8'));
const res = [], verify = [];
const ok = (c, m, d) => res.push((c ? 'ok   ' : 'FAIL ') + m + (!c && d != null ? `  (${d})` : ''));
const SRC = J('sources.json'), LES = J('lessons.json'), TOL = J('tolerances.json'), AC = J('aircraft/akts-sample.json'), RISK = J('risk.json'), GLO = J('glossary.json'), AIRSP = J('airspace.json');
const scen = fs.readdirSync(D + 'scenarios').filter((f) => f.endsWith('.json')).map((f) => ({ f, s: J('scenarios/' + f) }));

// sources
const docs = SRC.docs, facts = SRC.facts;
for (const [id, d] of Object.entries(docs)) ok(d.title && d.number && d.edition && /^https:\/\//.test(d.url), `document ${id}: title, number, edition and link`);
for (const [id, f] of Object.entries(facts)) {
  ok(['legal', 'guidance', 'rule-of-thumb', 'scenario', 'chart'].includes(f.kind) && f.text, `fact ${id}: kind and text`);
  if (f.kind !== 'scenario' || f.cite) ok(Array.isArray(f.cite) && f.cite.length && f.cite.every((c) => docs[c.doc] && c.loc), `fact ${id}: cites a document and a page`, JSON.stringify(f.cite));
  if (f.verify) verify.push({ where: `planning/data/sources.json fact "${id}"`, text: f.verify });
}
// lessons
const ids = new Set();
for (const l of LES.lessons) {
  ok(!ids.has(l.id), `lesson ${l.id}: unique id`); ids.add(l.id);
  ok(l.cfi === 'pending' || (l.cfi === 'reviewed' && l.cfiBy && l.cfiDate), `lesson ${l.id}: CFI flag (${l.cfi})`);
  ok(l.sources.length > 0 && l.sources.every((s) => facts[s]), `lesson ${l.id}: every source exists`, l.sources.filter((s) => !facts[s]).join(', '));
  ok(l.step >= 1 && l.step <= 10 && l.title, `lesson ${l.id}: step and title`);
}
// tolerances
for (const k of ['heading', 'distance', 'time', 'fuel', 'weight', 'cg']) ok(TOL[k] && TOL[k].tol > 0, `tolerance ${k}: ${TOL[k]?.tol} ${TOL[k]?.unit}`);
// aircraft
ok(AC.facts.every((f) => facts[f]), 'aircraft: its facts exist');
let worst = 0; for (const [w, lo, hi] of AC.tables.momentLimits) { const L = C.cgLimits(AC.envelope, w); worst = Math.max(worst, Math.abs((L.fwd * w) / 100 - lo), Math.abs((L.aft * w) / 100 - hi)); }
ok(worst <= 0.5 + 1e-6, `aircraft: envelope vs Figure 33, ${AC.tables.momentLimits.length} rows, worst ${worst.toFixed(2)} (moment/100)`);
if (AC.cruise.verify) verify.push({ where: 'planning/data/aircraft/akts-sample.json cruise', text: AC.cruise.verify });
// scenarios
const walk = (o, p, out) => { if (o && typeof o === 'object') { for (const [k, v] of Object.entries(o)) { if (/verify$/i.test(k) && typeof v === 'string') out.push({ where: p, text: v }); else walk(v, p + '.' + k, out); } } };
for (const { f, s } of scen) {
  ok(s.trainingOnly === 'Training only. Not for actual flight planning or navigation.', `${f}: training-only notice`);
  ok(s.facts.every((x) => facts[x]), `${f}: its facts exist`, s.facts.filter((x) => !facts[x]).join(', '));
  for (const a of Object.values(s.airports)) ok(a.facts.every((x) => facts[x]) && Number.isFinite(a.elev) && a.runways.length && a.freqs.length && a.pattern, `${f}: airport ${a.id} has elevation, runways, frequencies, pattern and sources`);
  ok(s.route.checkpoints.length >= 2 && s.route.checkpoints.every((c) => Number.isFinite(c.lat) && Number.isFinite(c.lon) && c.desc), `${f}: route checkpoints with coordinates and descriptions`);
  ok(s.weather && s.weather.fictional && s.weather.metars.length && s.weather.tafs.length && s.weather.windsAloft, `${f}: frozen weather package, labeled fictional`);
  ok(s.notams.some((n) => n.gotcha), `${f}: at least one gotcha NOTAM`);
  ok(/not current/i.test(s.chart.dateLabel), `${f}: chart labeled "not current"`);
  ok(s.difficulty && s.acs.length, `${f}: difficulty and ACS items`);
  const ex = expectedFor(s, AC), st = { ...s.expected }; delete st.note;
  const a = JSON.stringify(ex), b = JSON.stringify(st);
  ok(a === b, `${f}: stored expected answers = the engine's`, a === b ? '' : `engine ${a.slice(0, 200)} vs file ${b.slice(0, 200)}`);
  walk(s, `planning/data/scenarios/${f}`, verify);
}
// Step 2: the IMSAFE and PAVE cards, the sorting game, the minimums builder
const lessonIds = new Set(LES.lessons.map((l) => l.id));
ok(RISK.imsafe.map((c) => c.L).join('') === 'IMSAFE' && RISK.imsafe.every((c) => c.q && c.example && c.take && c.facts.every((x) => facts[x])), 'risk: six IMSAFE cards in order, each with the PHAK question, an example and sources');
ok(RISK.pave.map((c) => c.L).join('') === 'PAVE' && RISK.pave.every((c) => c.q && c.here && c.facts.every((x) => facts[x])), 'risk: four PAVE cards in order, each with sources');
ok(RISK.sort.items.length >= 8 && RISK.sort.items.every((it) => 'PAVE'.includes(it.answer) && it.why && it.facts.every((x) => facts[x])), 'risk: sorting items answer P, A, V or E with a reason and sources');
ok(['P', 'A', 'V', 'E'].every((L) => RISK.sort.items.some((it) => it.answer === L)), 'risk: the sorting game uses all four letters');
ok(RISK.minimums.fields.every((m) => m.fact && facts[m.fact] && m.min < m.max && (m.legal == null || (m.legal >= m.min && m.legal <= m.max))), 'risk: minimums fields have sources and sane ranges');
ok(RISK.minimums.fields.find((m) => m.id === 'ceilingFt').legal === 1000 && RISK.minimums.fields.find((m) => m.id === 'visSM').legal === 3, 'risk: legal floors 1,000 ft and 3 SM (14 CFR 91.155(c), (d))');
walk(RISK, 'planning/data/risk.json', verify);
for (const { f, s } of scen) {
  const qs = s.risk?.questions || [];
  ok(qs.length >= 6, `${f}: at least six risk questions (${qs.length})`);
  for (const q of qs) ok(q.choices.some((c) => c.id === q.answer) && q.choices.every((c) => c.text && c.why) && lessonIds.has(q.lesson) && (q.facts || []).every((x) => facts[x]), `${f}: question ${q.id} has its answer among the choices, a reason for every choice, a lesson and sources`);
  // Fix it: each challenge starts out of limits, and the solver's fewest changes equal the stated par
  const fx = s.fixIt;
  ok(fx && Math.abs(fx.minMainGal - s.expected.fuel.requiredGal) < 1e-9 && Math.abs(fx.burnGal - s.expected.fuel.flightGal) < 1e-9, `${f}: Fix it uses this trip's fuel required and fuel burned`);
  for (const c of fx?.challenges || []) {
    const def = { ...c, burnGal: fx.burnGal, minMainGal: c.minMainGal === undefined ? fx.minMainGal : c.minMainGal };
    const st0 = status(AC, def, c.start), sol = solve(AC, def, c.start);
    ok(!st0.inLimits && st0.broken.length === 0, `${f}: ${c.id} starts out of limits (${st0.takeoff.reasons.join(', ') || 'landing'}) with no broken rule`);
    ok(sol.par === c.par, `${f}: ${c.id} par ${c.par} = the solver's fewest changes (${sol.par}; ${sol.ways.map((w) => w.text).join(' | ')})`);
    ok(lessonIds.has(c.lesson) && c.facts.every((x) => facts[x]) && c.hint, `${f}: ${c.id} has a lesson, sources and a hint`);
    if (c.question) {
      const q = c.question, drain = (g) => wbResult(AC, toLoad(def, { ...c.start, fuel: { ...c.start.fuel, mainGal: c.start.fuel.mainGal - g } }), 0).takeoff;
      const a12 = drain(12), a9 = drain(9), tr = wbResult(AC, toLoad(def, { ...c.start, fuel: { mainGal: c.start.fuel.mainGal - 12, auxGal: 12 } }), 0).takeoff;
      ok(q.answer === 'b' && a9.weight === AC.envelope.maxWeight && a9.ok && a12.ok && a12.weight < AC.envelope.maxWeight && !tr.ok, `${f}: ${c.id} FAA question: drain 9 gal gives ${a9.weight} lb at CG ${a9.cg.toFixed(2)} (max gross, in limits); drain 12 gives ${a12.weight} lb; transfer stays ${tr.weight} lb`);
    }
  }
}
// Stage 2: glossary, airspace classes, the route on the chart, the navigation log and the fuel plan
for (const [id, t] of Object.entries(GLO.terms)) ok(t.term && t.def && t.def.length <= 220 && lessonIds.has(t.lesson) && t.cite.length && t.cite.every((c) => docs[c.doc] && c.loc), `glossary ${id}: term, a one-line definition, a lesson and an FAA source`, t.def?.length);
for (const [k, c] of Object.entries(AIRSP.classes)) ok(['radio', 'clearance', 'transponder', 'adsb'].every((x) => typeof c[x] === 'boolean') && c.facts.every((x) => facts[x]), `airspace class ${k}: four requirements and sources`);
ok(AIRSP.classes.B.clearance && !AIRSP.classes.C.clearance && AIRSP.classes.C.transponder && AIRSP.classes.D.radio && !AIRSP.classes.D.transponder && !AIRSP.classes.E.radio && !AIRSP.classes.G.radio, 'airspace: B needs a clearance, C a transponder, D radio contact; E and G nothing for VFR (91.129, 91.130, 91.131, 91.215, AIM 3-2-6)');
for (const l of LES.lessons.filter((x) => [4, 5, 8].includes(x.step))) ok(l.page, `lesson ${l.id}: names its page`);
for (const { f, s } of scen) {
  if (!s.route.terrain) continue;
  const r = routeGeo(s), cpIds = s.route.checkpoints.map((c) => c.id);
  ok(r.checkpoints.every((c) => c.along > 0 && c.along < r.distNM && Math.abs(c.cross) < 3), `${f}: checkpoints lie along the course (${r.checkpoints.map((c) => `${c.id} ${c.along.toFixed(1)} NM, ${c.cross.toFixed(1)} to the side`).join('; ')})`);
  ok(r.legs.every((l, i) => i === 0 || l.cumNM > r.legs[i - 1].cumNM) && Math.abs(r.legs.reduce((a, l) => a + l.distNM, 0) - r.distNM) < 1e-6, `${f}: legs run in order and add up to the course (${r.distNM.toFixed(2)} NM)`);
  // a checkpoint's description and its candidate's reason match where it is
  const side = (t) => { const m = t.match(/(more than |about )?(\d+(?:\.\d)?) NM (left|right)/); return m ? { more: m[1] === 'more than ', nm: +m[2], dir: m[3] } : null; };
  for (const c of r.candidates) {
    ok(c.why && c.facts.every((x) => facts[x]) && (!c.checkpoint || cpIds.includes(c.checkpoint)) && (!!c.checkpoint === !!c.good), `${f}: checkpoint choice ${c.id} has a reason and sources; good ones are the plan's checkpoints`);
    const sd = side(c.why);
    if (sd) ok((sd.dir === 'right') === (c.cross > 0) && (sd.more ? Math.abs(c.cross) > sd.nm : Math.abs(Math.abs(c.cross) - sd.nm) <= 0.6), `${f}: ${c.id} "${sd.more ? 'more than ' : 'about '}${sd.nm} NM ${sd.dir}" matches the chart (${c.cross.toFixed(2)} NM)`);
    if (/on the course line/.test(c.why)) ok(Math.abs(c.cross) < 0.5, `${f}: ${c.id} "on the course line" matches the chart (${c.cross.toFixed(2)} NM)`);
  }
  const lk = s.route.checkpoints.find((c) => c.id === 'lakeport'); if (lk) { const sd = side(lk.desc); ok(sd && Math.abs(Math.abs(r.checkpoints.find((c) => c.id === 'lakeport').cross) - sd.nm) <= 0.6, `${f}: Lakeport's description "${sd?.nm} NM ${sd?.dir}" matches the chart`); }
  ok(r.candidates.filter((c) => c.good).length >= 3 && r.candidates.some((c) => !c.good), `${f}: at least three good checkpoint choices and some poor ones`);
  ok(r.airspace.length && r.airspace.every((a, i) => AIRSP.classes[a.cls] && a.facts.every((x) => facts[x]) && a.toNM > a.fromNM && (i === 0 || Math.abs(a.fromNM - r.airspace[i - 1].toNM) < 1e-9)), `${f}: airspace segments cover the course in order (${r.airspace.map((a) => `${a.id} to ${a.toNM.toFixed(1)}`).join(', ')})`);
  ok(Math.abs(r.airspace.at(-1).toNM - r.distNM) < 1e-9 && r.airspace.at(-1).cls === 'D' && r.airspace.at(-1).ceilingMSL === 3600, `${f}: the last segment is Sioux Gateway's Class D to 3,600 ft`);
  ok(r.obstacles.every((o) => Math.abs(o.cross) <= 2 && o.along > 0 && o.along < r.distNM) && facts['fig78-obstacles'].text.includes('within 2 NM'), `${f}: every listed obstacle is within 2 NM of the course, as the fact says`);
  ok(r.obstacles.every((o) => facts['fig78-obstacles'].text.includes(o.msl.toLocaleString('en-US'))) && r.mefs.every((m) => facts['fig78-mefs'].text.includes(m.ft.toLocaleString('en-US'))), `${f}: the obstacle and MEF facts name every number the side view draws`);
  ok(r.mefs.length && r.mefs.at(-1).toNM === r.distNM && r.mefs.every((m) => m.toNM > m.fromNM), `${f}: MEF quadrangles cover the course (${r.mefs.map((m) => `${m.ft} to ${m.toNM.toFixed(1)} NM`).join(', ')})`);
  const alts = altitudeChecks(s);
  ok(s.cruise.options.every((a) => (a - 500) % 1000 === 0) && alts.find((a) => a.alt === s.cruise.altitude)?.ok, `${f}: altitude choices are thousands plus 500, and the plan's ${s.cruise.altitude} ft passes every check`);
  ok(alts.filter((a) => !a.ok).every((a) => !a.rule.ok), `${f}: the altitudes marked wrong break 14 CFR 91.159 (${alts.filter((a) => !a.ok).map((a) => a.alt).join(', ')})`);
  ok(alts.every((a) => a.rule.applies === (a.aglMax > 3000)) && alts.every((a) => a.aglMin > 3000 || a.aglMax <= 3000), `${f}: at every offered altitude 91.159 applies over the whole route or nowhere (no altitude depends on unknown ground)`);
  const pl = s.route.plotter, a = s.airports[s.route.from], b = s.airports[s.route.to], pxNM = Math.hypot(a.chart.x - b.chart.x, a.chart.y - b.chart.y) / r.distNM;
  ok(pl && Math.abs(pxNM / pl.pxPerNM - 1) < 0.015, `${f}: plotter scale ${pl?.pxPerNM} px/NM vs the airports' spacing ${pxNM.toFixed(2)} px/NM (within 1.5%)`);
  const ang = C.screenAngle(a.chart, b.chart) - pl.north;
  ok(Math.abs(C.angDiff(ang, r.tc)) <= 1, `${f}: a plotter on the picture reads ${ang.toFixed(1)}° against the engine's ${r.tc.toFixed(1)}° (within 1°)`);
  const L = navLegs(s, AC), F0 = fuelPlan(s, AC);
  ok(Math.abs(L.flightGal - s.expected.fuel.flightGal) < 0.05 && Math.abs(F0.requiredGal - s.expected.fuel.requiredGal) < 0.05, `${f}: the navigation log's legs add up to Stage 1's fuel (${L.flightGal.toFixed(2)} gal flight, ${F0.requiredGal.toFixed(2)} required)`);
  const F1 = fuelPlan(s, AC, { onboardGal: s.expected.fuelPlan.requiredGal, extraHeadwind: 10 });
  ok(F0.legal && !F0.stop && !F1.legal, `${f}: fuel what-if: full tanks are legal; with only the required fuel, 10 knots more headwind eats into the reserve (${F1.leftMin.toFixed(1)} min left)`);
}
// code VERIFY notes
const srcDir = 'src/plan';
const walkDir = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walkDir(path.join(d, e.name)) : [path.join(d, e.name)]));
for (const file of walkDir(srcDir)) { const t = fs.readFileSync(file, 'utf8').split('\n'); t.forEach((line, i) => { const m = line.match(/VERIFY:\s*([^'"`<]{8,})/); if (m && !/m = line\.match/.test(line)) verify.push({ where: `walkaround/${file}:${i + 1}`, text: 'VERIFY: ' + m[1].trim() }); }); }
const pending = LES.lessons.filter((l) => l.cfi === 'pending');
const fail = res.filter((r) => r.startsWith('FAIL')).length;
console.log(res.join('\n'));
console.log(`\nVERIFY notes: ${verify.length}`); for (const v of verify) console.log(' - ' + v.where + ': ' + v.text);
console.log(`Lessons pending CFI review: ${pending.length} of ${LES.lessons.length}`);
console.log(`\n${res.length - fail} passed, ${fail} failed`);
if (process.argv.includes('--doc')) {
  const md = ['# Flight planning: VERIFY notes and CFI review', '', 'Written by `walkaround/check-plan.mjs --doc`. Every `VERIFY:` note in the data and the code, and every lesson still waiting for a CFI.', '',
    `## VERIFY notes (${verify.length})`, '', ...verify.map((v) => `- **${v.where}**: ${v.text.replace(/^VERIFY:\s*/, '')}`), '',
    `## Lessons pending CFI review (${pending.length} of ${LES.lessons.length})`, '', ...pending.map((l) => `- Step ${l.step}, \`${l.id}\`: ${l.title}`), ''];
  fs.mkdirSync('../docs/flight-planning', { recursive: true }); fs.writeFileSync('../docs/flight-planning/VERIFY.md', md.join('\n')); console.log('wrote docs/flight-planning/VERIFY.md');
}
process.exit(fail ? 1 : 0);
