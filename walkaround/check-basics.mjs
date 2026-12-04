// Checks Section 3's part list (src/basics/parts.js) without a browser, and with --doc writes docs/airplane-basics.md.
//   - ids are unique, every part has a category, a view, Study text, sources and an ACS element
//   - every Test question has four different choices, and neither the question nor its choices name the part
//   - every Blender name the cards use exists in the model (read from the GLB's node list)
// node check-basics.mjs [--doc]
import fs from 'node:fs';
import { PARTS, CATEGORIES, SRC } from './src/basics/parts.js';

const bad = [], say = (m) => bad.push(m);
const glb = fs.readFileSync(new URL('./models/c172s.glb', import.meta.url)), len = glb.readUInt32LE(12);
const NODES = new Set(JSON.parse(glb.subarray(20, 20 + len).toString()).nodes.map((n) => n.name));
const ids = new Set();
for (const p of PARTS) {
  if (ids.has(p.id)) say(`${p.id}: duplicate id`); ids.add(p.id);
  if (!CATEGORIES[p.cat]) say(`${p.id}: unknown category ${p.cat}`);
  for (const k of ['name', 'recognize', 'does', 'know', 'acs']) if (!p[k] || String(p[k]).length < 3) say(`${p.id}: missing ${k}`);
  if (!p.view || !['out', 'seat'].includes(p.view.kind) || p.view.at?.length !== 3) say(`${p.id}: bad view`);
  if (!p.src?.length || p.src.some((s) => !SRC[s.key])) say(`${p.id}: missing or unknown source`);
  if (p.rule && !SRC[p.rule.key]) say(`${p.id}: unknown rule source`);
  for (const n of [...p.nodes, ...(p.alias || []), ...(p.hideNodes || []), ...(p.hideTest || [])]) if (!NODES.has(n)) say(`${p.id}: no part called ${n} in the model`);
  const q = p.q;
  if (!q || q.choices?.length !== 4 || new Set(q.choices).size !== 4 || !(q.answer >= 0 && q.answer < 4) || !q.why) say(`${p.id}: the Test question needs four different choices, an answer and an explanation`);
  else if ((q.text + ' ' + q.choices.join(' ')).toLowerCase().includes(p.name.toLowerCase())) say(`${p.id}: the Test question gives the part's name away`);
}
const byCat = Object.keys(CATEGORIES).map((c) => [c, PARTS.filter((p) => p.cat === c).length]);
console.log(`${PARTS.length} parts: ${byCat.map(([c, n]) => `${CATEGORIES[c]} ${n}`).join(', ')}.`);
if (process.argv.includes('--doc')) {
  const L = ['# Airplane Basics (Section 3): parts, questions and sources', '',
    'Airplane Basics (`basics/`) teaches and tests the parts of the Cessna 172S on the 3D model. This file is generated from `walkaround/src/basics/parts.js` by `node walkaround/check-basics.mjs --doc`; edit the parts file, not this one.', '',
    '**Scope** follows the Private Pilot Airplane ACS (FAA-S-ACS-6C): PA.I.B.K3 (VFR equipment requirements), PA.I.G.K1 (airplane systems) and K2 (abnormal indications), and PA.II.A.K3 (preflight inspection). **Explanations** come from the FAA Pilot\'s Handbook of Aeronautical Knowledge (FAA-H-8083-25C) chapters 3, 6, 7 and 8, and the Airplane Flying Handbook (FAA-H-8083-3C) chapter 2. **Aircraft figures** come from the Cessna Model 172S Information Manual (Pilot\'s Operating Handbook), revision 5, 19 July 2004, which covers the round-gauge 172S the model shows. **Rules** quoted: 14 CFR 91.205 and 91.209. Checked December 4, 2026.', '',
    'Known limits: the POH is cited by page but not linked, because the copies online are third-party uploads, not Cessna\'s. The model\'s fuel selector can also be turned to OFF; the POH describes a three-position selector (LEFT, RIGHT, BOTH) plus a separate fuel shutoff knob, and the lesson follows the POH. Four views hide a cover so the part can be seen, and their panels say so: the wheel fairing for the brake, and the lower cowling for the exhaust, the fuel strainer and the alternator. The model sets the position light inside the front of the wingtip, so its outline is drawn through the tip and the lights are switched on while it is shown.', '',
    '| # | Part | Category | Test question (answer) | Sources | ACS |', '|---|---|---|---|---|---|'];
  PARTS.forEach((p, i) => L.push(`| ${i + 1} | ${p.name} | ${CATEGORIES[p.cat]} | ${p.q.text.replace(/\|/g, '/')} (${p.q.choices[p.q.answer]}) | ${p.src.map((s) => `${SRC[s.key][0]} ${s.where}`).join('; ')}${p.rule ? `; ${SRC[p.rule.key][0].split(',')[0]}${p.rule.where}` : ''} | ${p.acs} |`));
  fs.writeFileSync(new URL('../docs/airplane-basics.md', import.meta.url), L.join('\n') + '\n'); console.log('wrote docs/airplane-basics.md');
}
if (bad.length) { console.log('\nProblems:\n' + bad.map((b) => '  - ' + b).join('\n')); process.exit(1); }
console.log('Every part has its view, Study text, sources and a Test question that does not give its name away.');
