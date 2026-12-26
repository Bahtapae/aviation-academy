// Checks Section 4 (Aircraft Systems and Manuals) without a browser: every lesson has its six moments, every task and
// Test question is well formed, every handbook lookup names a passage and line that exist, every model part named in
// the content exists in the Cessna model (or is one of the three knobs the page adds), every view exists, and every
// concept a test can miss has a teaching moment and at least two questions. With --doc it also writes
// docs/aircraft-systems.md.
import fs from 'node:fs';
import { LESSONS, CHALLENGE, CONCEPTS, MOMENT_NAMES } from './src/systems/lessons.js';
import { BANK } from './src/systems/bank.js';
import { DOCS, PASSAGES, SECTIONS, LINKS, passage, cite } from './src/systems/handbook.js';
import { DIAGRAMS } from './src/systems/diagrams.js';

const errs = [], warn = [];
const ALL = [...LESSONS, CHALLENGE];

// ---- the model's part names (from the GLB's JSON chunk; the geometry itself is Draco-compressed and not read) ----
const glb = fs.readFileSync('models/c172s.glb'), jlen = glb.readUInt32LE(12), gltf = JSON.parse(glb.slice(20, 20 + jlen).toString());
const PARTS = new Set(gltf.nodes.map((n) => n.name));
const mainSrc = fs.readFileSync('src/systems/main.js', 'utf8');
for (const m of mainSrc.matchAll(/\['(Added_[A-Za-z_]+)'/g)) PARTS.add(m[1]);
// ---- the view names (from main.js's VIEWS table, read as text: main.js needs a browser) ----
const vs = mainSrc.slice(mainSrc.indexOf('const VIEWS = {'), mainSrc.indexOf('\n};', mainSrc.indexOf('const VIEWS = {')));
const VIEWS = new Set([...vs.matchAll(/^\s+([A-Za-z0-9]+): \{/gm)].map((m) => m[1]));
// every quoted Name_Like_This in the content must be a model part; every view named must exist
for (const f of ['lessons.js', 'bank.js', 'handbook.js', 'diagrams.js', 'sys.js']) {
  const src = fs.readFileSync('src/systems/' + f, 'utf8');
  for (const m of src.matchAll(/'([A-Z][A-Za-z0-9]*(?:_[A-Za-z0-9]+)+)'/g)) if (!PARTS.has(m[1])) errs.push(`${f}: part ${m[1]} is not in the model`);
  for (const m of src.matchAll(/(?:A\.view\(|view: )'([A-Za-z0-9]+)'/g)) if (!VIEWS.has(m[1])) errs.push(`${f}: view ${m[1]} does not exist`);
}

// ---- handbook ----
const pids = new Set();
for (const p of PASSAGES) {
  if (pids.has(p.id)) errs.push(`passage ${p.id}: duplicate`); pids.add(p.id);
  if (!DOCS[p.doc]) errs.push(`passage ${p.id}: unknown document ${p.doc}`);
  if (!SECTIONS.some((s) => s.n === p.sec)) errs.push(`passage ${p.id}: unknown section ${p.sec}`);
  if (SECTIONS.find((s) => s.n === p.sec)?.off) errs.push(`passage ${p.id}: in a section marked as not included`);
  for (const k of ['title', 'page', 'kind', 'keys']) if (!p[k]) errs.push(`passage ${p.id}: no ${k}`);
  if (!['quote', 'summary', 'figure'].includes(p.kind)) errs.push(`passage ${p.id}: kind ${p.kind}`);
  if (p.link && !LINKS[p.link]) errs.push(`passage ${p.id}: unknown link ${p.link}`);
  if (p.doc === 'phak' || p.doc === 'aim') { if (!p.link) errs.push(`passage ${p.id}: FAA passage without a link`); }
  const lids = new Set();
  for (const l of [...(p.lines || []), ...(p.table?.rows || [])]) { if (lids.has(l[0])) errs.push(`passage ${p.id}: duplicate line ${l[0]}`); lids.add(l[0]); }
  if (p.kind === 'quote' && !(p.lines || []).some((l) => l[2] === 'cl' || /"/.test(l[1]))) warn.push(`passage ${p.id}: marked quote but has no checklist step or quotation`);
}
const lineOk = (ref) => { const [pid, lid] = ref.split(':'); const p = passage(pid); if (!p) return false; if (!lid) return true; return [...(p.lines || []), ...(p.table?.rows || [])].some((l) => l[0] === lid) || (lid === 'title' && false); };
const hasNode = (did, n) => { const d = DIAGRAMS[did]; if (!d) return false; return d.custom ? d.svg().includes(`data-id="${n}"`) : d.nodes.some((x) => x.id === n); };
const figNums = new Set((passage('s-panel')?.fig || []).map((f) => String(f[0])));
const guideOk = (t) => t === 'applies' || /^toc:(\d|F)$/.test(t) || (t.startsWith('psg:') && pids.has(t.slice(4))) || (t.startsWith('line:') && lineOk(t.slice(5))) || (t.startsWith('fig:') && figNums.has(t.slice(4)));

// ---- lessons ----
const ORDER = Object.keys(MOMENT_NAMES);
const TASKS = ['predict', 'do', 'choice', 'pick', 'trace', 'book', 'terms', 'match', 'explore'];
let nTasks = 0;
for (const L of ALL) {
  for (const k of ['id', 'title', 'short', 'q', 'acs', 'remember', 'src', 'moments']) if (!L[k]) errs.push(`lesson ${L.id}: no ${k}`);
  if (L.diagram && !DIAGRAMS[L.diagram]) errs.push(`lesson ${L.id}: diagram ${L.diagram} missing`);
  if (L.book && !pids.has(L.book)) errs.push(`lesson ${L.id}: book passage ${L.book} missing`);
  for (const s of L.src || []) if (!pids.has(s)) errs.push(`lesson ${L.id}: source ${s} missing`);
  if (L !== CHALLENGE) { const ks = L.moments.map((m) => m.k).join(','); if (ks !== ORDER.join(',')) errs.push(`lesson ${L.id}: moments ${ks}`); }
  if (!L.moments.some((m) => (m.tasks || []).some((t) => t.t === 'book'))) errs.push(`lesson ${L.id}: no handbook lookup`);
  for (const [mi, m] of L.moments.entries()) {
    const at = `${L.id}/${mi} (${m.k})`;
    if (!MOMENT_NAMES[m.k]) errs.push(`${at}: unknown moment`);
    for (const k of ['title', 'enter', 'sum']) if (!m[k]) errs.push(`${at}: no ${k}`);
    if (!m.tasks?.length) errs.push(`${at}: no task`);
    if (m.terms) for (const [k, v] of Object.entries(m.terms)) { if (!m.body?.includes(`[[${k}|`)) errs.push(`${at}: term ${k} not in the text`); if (v.book) { if (v.book !== 'toc' && !lineOk(v.book)) errs.push(`${at}: term ${k} book ${v.book} not found`); } else if (!v.parts?.length && !DIAGRAMS[m.diagram ?? L.diagram]?.big) errs.push(`${at}: term ${k} has no parts`); for (const n of [].concat(v.node || [])) if (!hasNode(m.diagram || L.diagram, n)) errs.push(`${at}: term ${k} node ${n} not on ${m.diagram || L.diagram}`); }
    for (const t of m.tasks || []) {
      nTasks++;
      if (!TASKS.includes(t.t)) errs.push(`${at}: task kind ${t.t}`);
      if (t.t === 'predict' || t.t === 'choice') {
        if (!t.q || !t.choices?.length) errs.push(`${at}: ${t.t} without a question or choices`);
        if (t.choices?.length !== t.why?.length) errs.push(`${at}: ${t.t} choices/why mismatch`);
        for (const a of [].concat(t.answer)) if (!(a >= 0 && a < t.choices.length)) errs.push(`${at}: ${t.t} answer ${a}`);
      }
      if (t.t === 'terms' && !m.terms) errs.push(`${at}: terms task without terms`);
      if (t.t === 'do' && !(t.ask && (t.until || (t.steps?.length && t.steps.every((x) => x.ask && x.until))))) errs.push(`${at}: do task needs ask and until (or steps that have them)`);
      if (t.t === 'pick') { if (!t.cands) errs.push(`${at}: pick without candidates`); for (const a of [].concat(t.answer)) if (!t.cands?.[a]) errs.push(`${at}: pick answer ${a} not a candidate`); for (const [k, c] of Object.entries(t.cands || {})) if (!c.parts?.length && !DIAGRAMS[m.diagram ?? L.diagram]?.big) errs.push(`${at}: candidate ${k} has no parts`); }
      if (t.t === 'trace') { const d = DIAGRAMS[t.diagram || m.diagram || L.diagram]; for (const n of t.order) { if (!d.nodes.some((x) => x.id === n)) errs.push(`${at}: trace node ${n} not on ${d.title}`); if (!t.names?.[n]) errs.push(`${at}: trace node ${n} has no name`); } }
      if (t.t === 'book') {
        for (const r of t.target || []) if (r !== 'applies' && !lineOk(r)) errs.push(`${at}: book target ${r} not found`);
        for (const g of t.guided || []) if (!guideOk(g.target)) errs.push(`${at}: guided step target ${g.target} not found`);
        if (!t.found) errs.push(`${at}: book task without a found note`);
      }
    }
  }
}
for (const [c, v] of Object.entries(CONCEPTS)) {
  const L = ALL.find((l) => l.id === v.at[0]); if (!L || !L.moments[v.at[1]]) errs.push(`concept ${c}: teaching moment ${v.at.join('/')} not found`);
  const n = BANK.filter((q) => q.concept === c).length; if (n < 2) errs.push(`concept ${c}: only ${n} question(s); a miss needs another on the same idea`);
}

// ---- Test questions ----
const KINDS = ['choice', 'multi', 'pick', 'trace', 'book', 'oral'];
const qids = new Set();
for (const q of BANK) {
  const at = `question ${q.id}`;
  if (qids.has(q.id)) errs.push(`${at}: duplicate`); qids.add(q.id);
  if (!CONCEPTS[q.concept]) errs.push(`${at}: unknown concept ${q.concept}`);
  if (!KINDS.includes(q.kind)) errs.push(`${at}: kind ${q.kind}`);
  for (const k of ['measure', 'info', 'evidence', 'q']) if (!q[k]) errs.push(`${at}: no ${k}`);
  if (!q.src?.length) errs.push(`${at}: no source`); for (const s of q.src || []) if (!pids.has(s)) errs.push(`${at}: source ${s} missing`);
  if (q.choices) {
    if (q.choices.length !== q.why?.length) errs.push(`${at}: choices/why mismatch`);
    for (const a of [].concat(q.answer)) if (!(a >= 0 && a < q.choices.length)) errs.push(`${at}: answer ${a}`);
    if (q.kind === 'multi' && !Array.isArray(q.answer)) errs.push(`${at}: multi needs a list answer`);
    if (new Set(q.choices).size !== q.choices.length) errs.push(`${at}: repeated choice`);
  }
  if (['choice', 'multi'].includes(q.kind) && !q.choices) errs.push(`${at}: no choices`);
  if (q.kind === 'pick') { if (!q.cands?.length) errs.push(`${at}: pick without candidates`); for (const c of q.cands || []) if (!c.parts?.length || !c.name) errs.push(`${at}: candidate without parts or name`); if (!(q.answer >= 0 && q.answer < (q.cands || []).length)) errs.push(`${at}: pick answer`); if (q.cands && q.why && q.why.length !== q.cands.length) errs.push(`${at}: pick why/cands mismatch`); }
  if (q.kind === 'trace') { const d = DIAGRAMS[q.diagram]; if (!d) errs.push(`${at}: trace diagram ${q.diagram} missing`); else for (const n of new Set([...q.order, ...(q.pool || [])])) { if (!d.nodes.some((x) => x.id === n)) errs.push(`${at}: node ${n} not on ${q.diagram}`); if (!q.names?.[n]) errs.push(`${at}: node ${n} has no name`); } for (const n of q.order) if (q.pool && !q.pool.includes(n)) errs.push(`${at}: pool lacks ${n}`); }
  if (q.kind === 'book') { for (const r of q.target || []) if (!lineOk(r)) errs.push(`${at}: book target ${r} not found`); if (!q.target?.length && !q.choices) errs.push(`${at}: book question with neither a target line nor choices`); }
  if (q.kind === 'oral' && !q.model) errs.push(`${at}: oral without a model answer`);
  for (const k of ['diagram', 'revealDiagram']) if (q[k] && !DIAGRAMS[q[k]]) errs.push(`${at}: ${k} ${q[k]} missing`);
  if (q.kind !== 'oral' && !q.written && !q.setup && q.kind !== 'book') warn.push(`${at}: no setup (shown on whatever the airplane is doing)`);
  // the stem and the deciding conditions beside the picture must not name the answer outright
  if (q.choices && q.kind === 'choice' && q.given) { const ans = q.choices[q.answer].toLowerCase(); if (q.given.some((g) => g.toLowerCase() === ans)) errs.push(`${at}: a condition repeats the answer`); }
  if (/\bnot\b[^.?]*\bnot\b/i.test(q.q)) warn.push(`${at}: stem may hold a double negative`);
}
for (const b of ['pitot-bench', 'diag-bench']) if (!BANK.some((q) => q.bench === b)) errs.push(`no ${b} question`);
const diagBench = BANK.filter((q) => q.bench === 'diag-bench'), pitotBench = BANK.filter((q) => q.bench === 'pitot-bench');
for (const q of pitotBench) if (!q.given?.some((g) => /drain/i.test(g)) || !q.given?.some((g) => /(inlet|opening|tube)/i.test(g))) errs.push(`question ${q.id}: pitot benchmark must state the blocked opening and the drain state`);

const kinds = BANK.reduce((o, q) => ((o[q.kind + (q.written ? ' (written)' : '')] = (o[q.kind + (q.written ? ' (written)' : '')] || 0) + 1), o), {});
const kindLine = Object.entries(kinds).map(([k, n]) => `${n} ${k}`).join(', ');
console.log(`${LESSONS.length} lessons + the final challenge, ${ALL.reduce((n, l) => n + l.moments.length, 0)} moments, ${nTasks} tasks (${ALL.flatMap((l) => l.moments.flatMap((m) => m.tasks || [])).filter((t) => t.t === 'book').length} handbook lookups)`);
console.log(`${BANK.length} Test questions in ${Object.keys(CONCEPTS).length} concepts: ${kindLine}; ${pitotBench.length} pitot benchmarks, ${diagBench.length} diagnostic benchmarks`);
console.log(`${PASSAGES.length} handbook passages from ${Object.keys(DOCS).length} documents; ${PARTS.size} model parts known; ${VIEWS.size} views`);
if (warn.length) console.log('Notes:\n  ' + warn.join('\n  '));
if (errs.length) { console.log('PROBLEMS:\n  ' + errs.join('\n  ')); process.exitCode = 1; } else console.log('No problems found.');

if (process.argv.includes('--doc')) {
  const strip = (h) => String(h ?? '').replace(/<[^>]+>/g, '').replace(/\[\[[^|\]]+\|([^\]]+)\]\]/g, '$1').replace(/\s+/g, ' ').replace(/\|/g, '/').trim();
  const firstQ = (m) => { if (m.terms && (m.tasks || [])[0]?.t === 'terms') return 'Opens each term in the text on the airplane and the card: ' + Object.values(m.terms).map((x) => strip(x.label)).join(', '); const t = (m.tasks || []).find((x) => x.q || x.ask); return t ? strip(t.q || t.ask) : ''; };
  let md = `# Section 4, Aircraft Systems and Manuals: content and sources\n\nGenerated by \`node walkaround/check-systems.mjs --doc\` from \`walkaround/src/systems/\`. Page: \`systems/\` (built by \`walkaround/build-systems.mjs\`).\n\n`;
  md += `${LESSONS.length} lessons and a final challenge (${ALL.reduce((n, l) => n + l.moments.length, 0)} moments), ${BANK.length} original Test questions (${kindLine}), ${PASSAGES.length} handbook passages.\n\n`;
  md += `## The airplane\n\nCessna 172S with the round-gauge panel: Lycoming IO-360-L2A, 180 BHP at 2,700 RPM, fuel injected; McCauley fixed-pitch propeller, 76 in. Fuel 100LL or 100, 56 gal total, 53 usable (26.5 per tank). Oil 8 qt in the sump, 9 total, minimum 5 qt. Two engine-driven vacuum pumps. Facts from the Cessna 172S Information Manual, Revision 5 (19 July 2004), Sections 1 to 4, and the round-gauge Section 7 pages filed in an NTSB docket (linked below).\n\n`;
  md += `## Honest limits\n\n`;
  md += [
    'The 3D model\'s fuel selector has an OFF position; the 172S selector has only BOTH, LEFT and RIGHT, with a separate shutoff valve. The lessons follow the handbook and say so on screen.',
    'The model has one vacuum pump; the 172S has two. The vacuum lesson shows both on the diagram and labels the model.',
    'The cabin heat, cabin air and alternate static knobs are not in the model. The page adds them at positions taken from the handbook\'s Figure 7-2, labelled "added knob"; their exact place on the real panel is approximate.',
    'The fuel reservoir tank, the auxiliary fuel pump and the shutoff valve body are not modelled. They are on the fuel diagram only.',
    'Fuel system, engine controls, oil, ignition and cabin heat descriptions come from the G1000 (NAV III) 172S Section 7 where the round-gauge Section 7 could not be read; the mechanical systems are the same, and nothing about the instrument panel is taken from it. Each such passage says which document it is.',
    'The electrical diagram is a simplified teaching schematic (one bus, a few loads); the 172S has more buses and circuit breakers. The page says so on the diagram.',
    'Which annunciators are lit with the engine stopped is inferred from what each one senses (no oil pressure, no suction, no charge); the exact thresholds of VOLTS, LOW FUEL and OIL PRESS were not verified for this panel.',
    'The turn coordinator is treated as electric from its "D.C. ELEC." face marking in the model and PHAK p. 8-15; the round-gauge handbook page for it was not read.',
    'The Cessna Information Manual is cited by page and not linked, as in the earlier sections.',
    'Gauge movements and timings (how fast oil temperature rises, how fast the airspeed falls after a blockage) show the direction and order of changes, not measured rates.',
  ].map((s) => `- ${s}`).join('\n') + '\n\n';
  for (const [i, L] of ALL.entries()) {
    md += `## ${L === CHALLENGE ? 'Final challenge' : `${i + 1}.`} ${L.title}\n\nPractical question: ${strip(L.q)}\n\nACS: ${L.acs}\n\n| Moment | Title | What the student does | Takeaway |\n|---|---|---|---|\n`;
    for (const m of L.moments) md += `| ${MOMENT_NAMES[m.k]} | ${strip(m.title)} | ${firstQ(m)} | ${strip(m.sum)} |\n`;
    md += `\nRemember: ${strip(L.remember)}\n\nSources: ${L.src.map((s) => cite(s)).join('; ')}\n\n`;
  }
  md += `## Test questions\n\nEvery question records what it measures, the information it gives, and the evidence that decides it. One pitot benchmark and one diagnostic benchmark are in every test.\n\n| Id | Concept | Kind | Measures | Evidence | Source |\n|---|---|---|---|---|---|\n`;
  for (const q of BANK) md += `| ${q.id}${q.bench ? ` (${q.bench})` : ''} | ${CONCEPTS[q.concept].title} | ${q.kind}${q.written ? ', written' : ''} | ${strip(q.measure)} | ${strip(q.evidence)} | ${q.src.map((s) => `${passage(s).doc} p. ${passage(s).page}`).join('; ')} |\n`;
  md += `\n## Handbook passages\n\n| Id | Section | Title | Kind | Cited as |\n|---|---|---|---|---|\n`;
  for (const p of PASSAGES) md += `| ${p.id} | ${p.sec} | ${strip(p.title)} | ${p.kind} | ${cite(p.id)} |\n`;
  md += `\n## Documents\n\n${Object.entries(DOCS).map(([k, d]) => `- ${k}: ${d.name}${d.ver ? `, ${d.ver}` : ''}${d.link ? ` (${d.link})` : ''}. Applies to: ${d.applies}`).join('\n')}\n`;
  md += `\nFAA links: ${Object.entries(LINKS).filter(([k]) => k !== 's7').map(([k, u]) => `${k} ${u}`).join('; ')}\n`;
  fs.writeFileSync('../docs/aircraft-systems.md', md);
  console.log('wrote docs/aircraft-systems.md');
}
