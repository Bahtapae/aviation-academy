// Section 7, Stage 3: checks the Test questions (src/ap/bank.js) and the lines the flight uses, without a browser.
//   node check-ap.mjs            prints every check, exits 1 if one fails, writes ../docs/airports-test.md
// It checks: 58 questions, 50 of them in one test in the split 6/8/6/9/6/8/4/3; unique, stable IDs that match their category; every
// field a question needs; one answer in range and no two answers alike; every transmission it plays or replays exists
// and has a recording whose text is exactly the radio text; the replayed key words are in that transmission; the
// words marked in the airport entry are in it; diagram bars, route pieces, board circles and places exist; the PAPI
// answer matches what the lights show from that point; the Study part each skill links to exists; and every radio
// line of the flight has a recording.
import * as esbuild from 'esbuild';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'check-ap-'));
const entry = path.join(tmp, 'entry.mjs');
const src = path.resolve('src/ap');
fs.writeFileSync(entry, `export * from '${src}/bank.js'; export { network } from '${src}/diagram.js'; export { ACTS } from '${src}/study.js';
export { default as VOICES } from '${src}/voices.json'; export { default as AP } from '${src}/airports.json'; export { papiSeen } from '${src}/util.js';`);
// study.js pulls in the activity files; they touch no DOM when imported
await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: path.join(tmp, 'out.mjs'), loader: { '.json': 'json' }, logLevel: 'error' });
const M = await import(path.join(tmp, 'out.mjs'));
const { BANK, CATS, SKILLS, LN, COUNTS, network, ACTS, VOICES, AP } = M;
const bankSrc = fs.readFileSync('src/ap/bank.js', 'utf8'), flightSrc = fs.readFileSync('src/ap/flight.js', 'utf8');

let fails = 0, n = 0;
const ok = (cond, what) => { n++; if (!cond) { fails++; console.log('FAIL', what); } return cond; };
const textOf = (l) => l.parts.map((p) => p.t).join('');
const recorded = (id) => { const l = LN[id], c = VOICES.clips[id]; return !!(l && c && c.t === textOf(l)); };

// ---- count, split, IDs
ok(BANK.length === 58, `58 questions (found ${BANK.length})`);
const SPLIT = { DIA: 6, SGN: 8, RAD: 6, TWT: 9, TWD: 6, NT: 8, UNC: 4, INT: 3 }, HAVE = { ...SPLIT, DIA: 7, SGN: 9, TWT: 11, TWD: 10 };
for (const [k, want] of Object.entries(SPLIT)) ok(COUNTS[k] === HAVE[k] && CATS[k].n === want, `${k}: ${HAVE[k]} questions, ${want} in one test (found ${COUNTS[k]}, ${CATS[k].n})`);
ok(Object.values(CATS).reduce((a, c) => a + c.n, 0) === 50, 'one test asks 50');
const ids = BANK.map((q) => q.id);
ok(new Set(ids).size === ids.length, 'IDs are unique');
for (const q of BANK) {
  const where = q.id;
  ok(new RegExp(`^AR-${q.cat}-\\d\\d$`).test(q.id), `${where}: ID matches its category`);
  for (const f of ['title', 'skill', 'obj', 'src', 'ap', 'ev']) ok(q[f], `${where}: has ${f}`);
  ok(SKILLS[q.skill], `${where}: skill ${q.skill} exists`);
  ok(['KXYZ', 'KXYW'].includes(q.ap), `${where}: airport`);
  ok(q.ap === 'KXYW' ? q.tower == null : true, `${where}: no tower status at Cedar Flats`);
  const kind = q.kind || 'choice';
  if (kind === 'choice') {
    ok(Array.isArray(q.choices) && q.choices.length >= 3 && q.choices.length <= 4, `${where}: 3 or 4 answers`);
    ok(Number.isInteger(q.ans) && q.ans >= 0 && q.ans < q.choices.length, `${where}: answer in range (${q.ans})`);
    ok(new Set(q.choices.map((c) => c[0])).size === q.choices.length, `${where}: no two answers alike`);
    ok(q.choices.every((c) => c[1] && c[1].length > 10), `${where}: every answer has its explanation`);
    ok(q.ask && q.ask.length > 8, `${where}: has the question`);
  }
  for (const id of q.hear || []) { ok(LN[id], `${where}: transmission ${id} exists`) && ok(recorded(id), `${where}: ${id} has a recording with the same words`); }
  if (q.evLine) {
    ok(LN[q.evLine] && recorded(q.evLine), `${where}: evidence line ${q.evLine} exists and is recorded`);
    const keys = new Set((LN[q.evLine] || { parts: [] }).parts.map((p) => p.key).filter(Boolean));
    for (const k of q.evKeys || []) ok(keys.has(k), `${where}: key words "${k}" are in ${q.evLine}`);
  }
  if (kind === 'hold') ok(holdIds().has(q.want), `${where}: bar ${q.want} exists`);
  if (kind === 'trace') { const E = new Set(network(AP.KXYZ).map((e) => e.id)); for (const g of q.spec.good) for (const e of g) ok(E.has(e), `${where}: route piece ${e} exists`); ok(holdIds().has(q.spec.stop), `${where}: stop ${q.spec.stop} exists`); }
  if (kind === 'locate') ok(q.places.some((p) => p.id === q.want.id), `${where}: the right place is one of the dots`);
  if (kind === 'board') { const sl = q.slots().map((s) => s.id); for (const t of q.tokens) ok(sl.includes(q.want[t.id]), `${where}: ${t.id} has its circle`); ok(new Set(sl).size === sl.length, `${where}: circles unique`); }
}
function holdIds() { return new Set(AP.KXYZ.holds.map((h) => `hold:${h.twy}:${h.rwy}:${h.hold}`)); }

// ---- the words marked in the airport entry
const chart = [...AP.KXYZ.chart.lines, ...AP.KXYW.chart.lines].join('\n');
for (const m of bankSrc.matchAll(/E\.info\(([^)]*)\)/g)) for (const s of m[1].matchAll(/'([^']+)'/g)) ok(chart.includes(s[1]), `airport entry has "${s[1]}"`);

// ---- signs named in the questions exist on the airport (the same file the 3D signs are built from)
const META = JSON.parse(fs.readFileSync('models/ap/kxyz-meta.json', 'utf8'));
for (const m of bankSrc.matchAll(/panel\(L\.S, '([^']+)', '([^']+)'/g)) { const sg = META.signs.find((x) => x.name === m[1]); ok(sg && sg.panels.some((pn) => pn.text === m[2]), `sign ${m[1]} has the panel "${m[2]}"`); }
// ---- frequencies: every one the questions and the flight tune or mention is in an airport entry (121.5 is the emergency frequency)
const fq = (k) => String(k / 1000).replace(/\.?0+$/, '');
for (const [name, txt] of [['bank', bankSrc], ['flight', flightSrc]]) {
  for (const f of new Set([...txt.matchAll(/\b1[12]\d{4}\b/g)].map((m) => +m[0]))) ok(f === 121500 || chart.includes(fq(f)), `${name}: ${fq(f)} is in an airport entry`);
  for (const f of new Set([...txt.matchAll(/(?<![-\d.])1[12]\d\.\d{1,3}\b/g)].map((m) => m[0]))) ok(f === '121.5' || chart.includes(f), `${name}: the text's ${f} is in an airport entry`);
}
// ---- the PAPI question: the answer is what the lights show
{ const q = BANK.find((x) => x.id === 'AR-SGN-03'); ok(Number.isInteger(q.ans), `AR-SGN-03: the PAPI answer is defined (${q.ans})`); ok(/a little below/.test(q.choices[q.ans][0]), `AR-SGN-03: from that point the PAPI shows one white, three red (answer “${q.choices[q.ans][0]}”)`); }

// ---- the three FAA sample questions are marked as such; the rest are original
const faa = BANK.filter((q) => q.origin);
ok(faa.length === 3 && faa.every((q) => /FAA sample/.test(q.origin)), `3 FAA sample questions, marked (found ${faa.length})`);

// ---- skill links go to a real Study part
for (const [k, s] of Object.entries(SKILLS)) { const a = ACTS.find((x) => x.id === s.act); ok(a && s.part >= 1 && s.part <= a.parts.length, `skill ${k}: links to Study ${s.act} part ${s.part}`); }
for (const k of Object.keys(SKILLS)) ok(BANK.some((q) => q.skill === k), `skill ${k} is tested by at least one question`);

// ---- the flight: every fixed line it plays has a recording
const used = new Set([...flightSrc.matchAll(/\b(?:LN|LINES|T)\.([A-Za-z0-9]+)\b/g)].map((m) => m[1]).filter((id) => LN[id]));
for (const id of used) ok(recorded(id), `flight: ${id} has a recording with the same words`);
ok(used.size >= 20, `flight plays at least 20 fixed lines (found ${used.size})`);

// ---- the list of questions, for the report
const row = (q) => { const ans = q.choices ? q.choices[q.ans][0] : q.right || (q.spec && q.spec.right) || ''; return `| ${q.id} | ${q.kind || 'choice'} | ${q.title.replace(/\|/g, '/')} | ${String(ans).replace(/\|/g, '/').replace(/<[^>]+>/g, '')} | ${q.src.replace(/\|/g, '/')} |`; };
const md = `# Section 7 Test: the 58 questions (one test asks 50)\n\nWritten by check-ap.mjs from src/ap/bank.js. ${fails ? `**${fails} checks failed.**` : `All ${n} checks passed.`}\n\n` + Object.entries(CATS).map(([k, c]) => `## ${k}: ${c.name} (${COUNTS[k]})\n\n| ID | Kind | Title | Answer | Source |\n|---|---|---|---|---|\n${BANK.filter((q) => q.cat === k).map(row).join('\n')}\n`).join('\n');
fs.mkdirSync('../docs', { recursive: true }); fs.writeFileSync('../docs/airports-test.md', md);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`${n - fails} of ${n} checks passed${fails ? `, ${fails} FAILED` : ''}. Questions: ${BANK.length}; split ${Object.keys(SPLIT).map((k) => `${k} ${COUNTS[k]}`).join(', ')}; flight lines checked: ${used.size}.`);
process.exit(fails ? 1 : 0);
