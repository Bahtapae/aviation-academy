// Checks the flight planning module's data (planning/data/) without a browser:
//   every lesson and scenario points only at sources that exist; every source fact names a document that exists;
//   every lesson carries a CFI flag; every scenario's stored expected answers equal what the calculation engine works
//   out from its inputs; the sample aircraft's envelope matches the FAA's moment table; every VERIFY note is listed.
// node check-plan.mjs (from walkaround/)      --doc also writes docs/flight-planning/VERIFY.md
import fs from 'node:fs';
import path from 'node:path';
import * as C from './src/plan/calc.js';
import { expectedFor, wbResult, routeGeo, altitudeChecks, navLegs, fuelPlan, VFR_DEFAULT, weatherFacts, airportFacts } from './src/plan/expect.js';
import { decodeMetar, decodeTaf, decodeFbGroup, decodePirep, decodeNotam, notamActive } from './src/plan/wxdecode.js';
import { solve, status, toLoad } from './src/plan/fixit.js';
import { makeCap, loadWorks, fixLoads } from './src/plan/capgen.js';
import { capSpecs, capAnswers, gradeCap, TASKS, REACT } from './src/plan/capspec.js';
globalThis.addEventListener ??= () => {}; globalThis.localStorage ??= { getItem: () => null, setItem: () => {} }; globalThis.document ??= { addEventListener: () => {}, querySelector: () => null };
const { default: DATA } = await import('./src/plan/data.js');
const { examQuestions } = await import('./src/plan/extra.js');

const D = '../planning/data/', J = (p) => JSON.parse(fs.readFileSync(D + p, 'utf8'));
const res = [], verify = [];
const ok = (c, m, d) => res.push((c ? 'ok   ' : 'FAIL ') + m + (!c && d != null ? `  (${d})` : ''));
const SRC = J('sources.json'), LES = J('lessons.json'), TOL = J('tolerances.json'), AC = J('aircraft/akts-sample.json'), RISK = J('risk.json'), GLO = J('glossary.json'), AIRSP = J('airspace.json');
const VFR = J('vfrmins.json'), CS = J('supplement.json'), HINTS = J('hints.json');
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
  const CH = J(s.performance?.charts || 'charts/perf-akts.json');
  const ex = expectedFor(s, AC, CH), st = { ...s.expected }; delete st.note;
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
// ---------------------------------------------------------------- Stage 3: weather, performance, airports, hints
// the 91.155 table in vfrmins.json agrees with the engine's built-in fallback
for (const r of VFR_DEFAULT.rows) { const row = VFR.rows.find((x) => x.id === r.id); ok(row && row.vis === r.vis && row.below === r.below && row.above === r.above && (r.horizFt == null || row.horizFt === r.horizFt), `vfrmins: row ${r.id} matches the engine (${r.vis} SM, ${r.below}/${r.above}${r.horizFt ? '/' + r.horizFt : ''})`); }
ok(VFR.surface.ceilingFt === 1000 && VFR.surface.visSM === 3, 'vfrmins: surface area 1,000 ft ceiling and 3 SM (91.155(c), (d))');
ok(VFR.rows.every((r) => r.facts?.every((x) => facts[x]) ?? true), 'vfrmins: every row\'s sources exist');
// the Chart Supplement decoder data
for (const a of CS.airports) {
  ok(facts[a.fact] && a.lines.length >= 5 && a.lines.every((l) => l.every((t) => typeof t === 'string' || (t.length === 2 && t[0] && t[1]))), `supplement: ${a.ap} has its source, ${a.lines.length} lines, every item explained`);
}
ok(CS.facts.every((x) => facts[x]), 'supplement: its facts exist');
// the hint ladder: three levels for every graded step, with sources
for (const n of [2, 3, 4, 5, 6, 7, 8, 9, 10]) { const h = HINTS.steps[String(n)]; ok(h && h.levels.length === 3 && h.levels.every((t) => t.length > 20) && h.facts.every((x) => facts[x]), `hints: Step ${n} has a nudge, the idea and a worked example, with sources`); }
ok(HINTS.cost > 0, `hints: each level costs ${HINTS.cost} point`);
for (const { f, s } of scen) {
  const CH = J(s.performance?.charts || 'charts/perf-akts.json'), W = s.weather;
  // every report decodes, group by group, with nothing left unexplained
  for (const m of W.metars) { const d = decodeMetar(m.raw, { elev: s.airports[m.station.slice(1)]?.elev }); ok(d.length > 5 && d.every((g) => g.x && !/not decoded|unknown/i.test(g.x)), `${f}: METAR ${m.station} decodes every group`); }
  for (const t of W.tafs) { const d = decodeTaf(t.raw, {}); ok(d.length > 8 && d.every((g) => g.x && !/not decoded|unknown/i.test(g.x)), `${f}: TAF ${t.station || ''} decodes every group`); }
  ok(W.windsAloft.levels.every((l) => decodeFbGroup(l.raw, l.ft)?.x), `${f}: winds aloft groups decode`);
  ok((W.pireps || []).every((p) => decodePirep(p.raw).every((g) => g.x)), `${f}: PIREPs decode`);
  ok(W.gairmets.every((g) => g.snaps.length >= 2 && g.fact && facts[g.fact]), `${f}: G-AIRMET snapshots with a source`);
  // NOTAMs: AIM 5-1-3 shape, exactly one gotcha, in effect when you arrive, closing the runway Step 6 planned
  const NOTAM = /^![A-Z0-9]{3,4} [A-Z0-9]{3,4} (RWY|TWY|APRON|AD|OBST|NAV|COM|SVC|AIRSPACE) .+ \d{10}-(\d{10}|PERM)$/;
  for (const n of s.notams) ok(NOTAM.test(n.raw) && n.plain && n.why && decodeNotam(n.raw).every((g) => g.x), `${f}: NOTAM ${n.id} in the AIM 5-1-3 shape, decoded, with plain words and why`);
  const gs = s.notams.filter((n) => n.gotcha), g = gs[0], day = g?.raw.match(/(\d{6})\d{4}-/)?.[1];
  ok(gs.length === 1, `${f}: exactly one gotcha NOTAM`);
  ok(g && notamActive(g.raw, day + W.eta.replace('Z', '')) && g.raw.includes(s.performance.landing.runway), `${f}: the gotcha (${g?.id}) is in effect at ${W.eta} and closes runway ${s.performance.landing.runway}, the one Step 6 plans`);
  const to = s.airports[s.route.to], nr = to.runways.find((r) => r.id.split('-').includes(s.gotcha.newRunway));
  ok(nr && nr.length === s.gotcha.newLengthFt && Math.abs(s.gotcha.newRunwayHdg - (+s.gotcha.newRunway) * 10) <= 10, `${f}: the re-plan runway ${s.gotcha.newRunway} exists (${nr?.length} ft) and its heading ${s.gotcha.newRunwayHdg}° fits its number`);
  const A2 = airportFacts(s, AC, CH);
  ok(A2.gotcha.enough && A2.gotcha.margin > 0 && A2.gotcha.total > s.expected.performance.landing.total, `${f}: runway ${s.gotcha.newRunway} works (${Math.round(A2.gotcha.total)} ft needed of ${s.gotcha.newLengthFt}), with a longer landing distance than the planned runway (less headwind)`);
  // the TFR: off the route, made up, and its distance matches the stored answer
  for (const t of s.tfrs || []) ok(t.fictional && /made up/i.test(t.text) && t.center.x > 0 && t.center.x < s.chart.w && t.center.y > 0 && t.center.y < s.chart.h, `${f}: TFR ${t.id} is labeled made up and sits on the chart`);
  ok(!A2.tfr.onRoute && A2.tfr.clearNM > 3, `${f}: the TFR stays clear of the route (${A2.tfr.clearNM.toFixed(1)} NM)`);
  // the frequency card: every frequency is printed in that airport's Chart Supplement entry
  for (const c of s.freqCard) { const a = CS.airports.find((x) => x.ap === c.ap), txt = JSON.stringify(a?.lines || ''); ok(a && txt.includes(c.mhz), `${f}: frequency card ${c.id} ${c.mhz} is in the ${c.ap} Chart Supplement entry`); }
  // the pattern: left traffic unless the Chart Supplement says Rgt tfc; altitude 1,000 ft above the field
  const PD = s.airports[s.route.from].patternData, csFrom = JSON.stringify(CS.airports.find((x) => x.ap === s.route.from)?.lines || '');
  ok(PD && PD.side === (new RegExp(`Rgt tfc[^"]*${PD.runway}|${PD.runway}[^"]*Rgt tfc`, 'i').test(csFrom) ? 'right' : 'left'), `${f}: ${s.route.from} runway ${PD?.runway} is ${PD?.side} traffic, as its Chart Supplement entry says`);
  ok(PD.tpa === s.airports[s.route.from].elev + PD.altitudeAGL && PD.downwindMag === (PD.heading + 180) % 360 && PD.entryMag === (PD.side === 'left' ? PD.downwindMag - 45 : PD.downwindMag + 45), `${f}: pattern numbers: ${PD.tpa} ft MSL, downwind ${PD.downwindMag}°, 45° entry ${PD.entryMag}°`);
  // the go/no-go: the reports beat the legal minimums
  const WF = weatherFacts(s, VFR);
  ok(WF.legalOk && WF.aloft.dir === s.cruise.wind.dir && WF.aloft.kt === s.cruise.wind.kt, `${f}: the weather is legal VFR and the interpolated wind aloft (${WF.aloft.dir}°/${WF.aloft.kt} kt) is the wind the navigation log uses`);
}
// every multiple-choice set: the right answer is not always in the same place
for (const { f, s } of scen) { const qs = []; const walk = (o) => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') { if (o.choices && o.answer) qs.push(o.choices.findIndex((c) => c.id === o.answer)); Object.values(o).forEach(walk); } }; walk(s); ok(qs.length < 3 || new Set(qs).size > 1, `${f}: the right answers sit in different places (${qs.join('')})`); }
// ---------------------------------------------------------------- Stage 4: the capstones, the checkride
{
  const CAPS = J('capstones.json'), CHP = J('charts/perf-akts.json'), prac = scen.find((x) => x.s.id === 'practice-tqe-sux' || x.f.startsWith('practice'))?.s;
  const lesson = new Set(LES.lessons.map((l) => l.id)), base = { ac: AC, file: prac.file, charts: CAPS.charts };
  ok(facts[CAPS.fact] && Object.values(CAPS.charts).every((c) => facts[c.fact] && fs.existsSync('../planning/' + c.image) && fs.existsSync('../planning/' + c.full)), 'capstones: the scenario note and both charts have sources and pictures');
  for (const c of Object.values(CAPS.charts)) if (c.plotter?.verify) verify.push({ where: `planning/data/capstones.json chart ${c.fact}`, text: c.plotter.verify });
  ok(CAPS.caps.map((c) => c.n).join() === '1,2,3,4' && CAPS.caps.filter((c) => c.night).length === 1, 'capstones: four, in order, one of them at night');
  Object.assign(DATA, { aircraft: AC });
  for (const def of CAPS.caps) {
    const tag = `capstone ${def.n}`;
    ok(def.tasks.every((t) => TASKS[t]) && def.tasks.every((t) => HINTS.tasks?.[t]?.nudge?.length > 20), `${tag}: every task (${def.tasks.join(', ')}) exists and has a hint nudge`);
    for (const [id, a] of Object.entries(def.airports)) {
      const fx = facts[a.fact], txt = fx ? fx.text : '';
      ok(fx && a.freqs.every((f) => txt.includes(f.mhz)) && txt.replace(/,/g, '').includes(String(a.elev)), `${tag}: ${id}'s elevation and frequencies (${a.freqs.map((f) => f.mhz).join(', ')}) are in its source (${a.fact})`);
    }
    let shape = 0, decoded = 0, one = 0, made = 0, wx = 0, les = 0, fb = 0, react = 0, N = 20;
    for (let i = 0; i < N; i++) {
      const sc = makeCap(def, 7 + i * 15485863, base), sp = capSpecs(sc, AC, CHP, VFR);
      const NOTAM = /^![A-Z0-9]{3,4} [A-Z0-9]{3,4} (RWY|TWY|APRON|AD|OBST|NAV|COM|SVC|AIRSPACE) .+ \d{10}-(\d{10}|PERM)$/;
      const real = sc.notams.filter((n) => !n.tfr);
      if (real.every((n) => NOTAM.test(n.raw))) shape++;
      if (real.every((n) => decodeNotam(n.raw).every((g) => g.x))) decoded++;
      if (sc.notams.filter((n) => n.gotcha).length === 1 && sc.notams.every((n) => n.plain && n.why && REACT.some(([k]) => k === n.react))) one++;
      if (sc.notams.filter((n) => n.tfr).every((n) => /made up/i.test(n.raw) && n.tfr.fictional)) made++;
      if (sc.weather.metars.every((m) => decodeMetar(m.raw, { elev: sc.airports[m.station.slice(1)]?.elev }).every((g) => g.x && !/not decoded|unknown/i.test(g.x)))) wx++;
      if (sc.weather.windsAloft.levels.filter((l) => l.raw).every((l) => decodeFbGroup(l.raw, l.ft)?.x)) fb++;
      if (Object.values(sp).every((S) => S.fields.every((f) => !f.lesson || lesson.has(f.lesson)))) les++;
      if (sc.notams.some((n) => n.gotcha && n.react !== 'go') && sc.notams.filter((n) => !n.gotcha).every((n) => n.react === 'go')) react++;
    }
    ok(shape === N && decoded === N, `${tag}: on ${N} sets of numbers every NOTAM has the AIM 5-1-3 shape and decodes`, `${shape}, ${decoded}`);
    ok(one === N && react === N, `${tag}: one NOTAM changes the plan, the others don't, each with plain words and a reason`, `${one}, ${react}`);
    ok(made === N, `${tag}: any TFR is labeled made up`);
    ok(wx === N && fb === N, `${tag}: every METAR and winds-aloft group decodes`, `${wx}, ${fb}`);
    ok(les === N, `${tag}: every graded answer points at a lesson that exists`);
  }
  const def2 = CAPS.caps.find((c) => c.id === CAPS.checkride.cap), sc2 = makeCap(def2, 99, base), qs = examQuestions(sc2, capSpecs(sc2, AC, CHP, VFR), {}, 5);
  ok(CAPS.checkride.minutes >= 15 && qs.length === 8 && qs.every((q) => lesson.has(q.lesson) && q.src && /^PA\./.test(q.acs)), `checkride: ${CAPS.checkride.minutes} minutes, 8 examiner questions, each with an ACS code, a source and a lesson that exists`);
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
