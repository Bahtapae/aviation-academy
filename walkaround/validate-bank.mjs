// Checks the Pilot Judgment and Risk question bank and writes a coverage report.
//   node validate-bank.mjs            → prints the summary, exits 1 on any error
//   node validate-bank.mjs --report   → also writes ../docs/pilot-judgment-bank.md
// What it checks: the shape of every question, unique IDs, near-duplicate questions, every ACS code used is a real
// in-scope objective, every objective is covered, every citation resolves to a document/paragraph/section on our
// verified lists, official questions carry their source, page, printed code and how the answer was settled, the
// storm rules (storm only when tagged, only in flight, a reason given, one weather per scenario, scenarios kept
// together), and that nothing claims a question appeared on an actual exam.
import fs from 'node:fs';
import { QUESTIONS, OBJECTIVES, OUT_OF_SCOPE, SUBTOPICS, PHASES, SOURCE_LABELS, BOOKS, PUBLISHED_COUNT, LESSONS, GUIDED, LINKS } from './src/cockpit/bank/index.js';
import { DOCS, AIM_PARAS, CFR_SECTIONS, PHAK_CH, RMH_CH, AFH_CH, GFH_CH, SECTIONS } from './src/cockpit/bank/sources.js';

const errors = [], warnings = [], E = (m) => errors.push(m), W = (m) => warnings.push(m);
const objCodes = new Set(OBJECTIVES.map((o) => o.code)), subIds = new Set(SUBTOPICS.map((s) => s.id));
const CHS = { PHAK: PHAK_CH, RMH: RMH_CH, AFH: AFH_CH, GFH: GFH_CH };

// ---- shape, IDs, codes, citations ----
const ids = new Set();
for (const q of QUESTIONS) {
  const at = q.id || '(no id)';
  if (!q.id || ids.has(q.id)) E(`${at}: missing or duplicate id`); ids.add(q.id);
  if (!SOURCE_LABELS[q.source]) E(`${at}: bad source ${q.source}`);
  if (!subIds.has(q.sub)) E(`${at}: unknown subtopic ${q.sub}`);
  if (!PHASES[q.phase]) E(`${at}: bad phase ${q.phase}`);
  if (!['clear', 'storm'].includes(q.env)) E(`${at}: env must be clear or storm, not ${q.env}`);
  if (!q.stem || q.stem.length < 12) E(`${at}: stem missing`);
  if (q.choices.length !== 3) E(`${at}: needs exactly 3 choices`);
  for (const c of q.choices) { if (!c.text) E(`${at}: empty choice ${c.key}`); if (!c.why || c.why.length < 8) E(`${at}: choice ${c.key} has no explanation`); }
  if (new Set(q.choices.map((c) => c.text.toLowerCase())).size !== 3) E(`${at}: repeated choice text`);
  if (!['A', 'B', 'C'].includes(q.answer)) E(`${at}: bad answer ${q.answer}`);
  if (!objCodes.has(q.obj)) E(`${at}: objective ${q.obj} is not an in-scope ACS objective`);
  for (const c of q.also) if (!objCodes.has(c)) E(`${at}: also-code ${c} is not an in-scope ACS objective`);
  if (!q.raw.length) E(`${at}: no supporting reference`);
  for (const r of q.raw) {
    const [doc, where, section] = r;
    if (doc === 'AIM') { if (!AIM_PARAS[where]) E(`${at}: AIM ${where} is not on the verified paragraph list`); }
    else if (doc === 'CFR') { const s = String(where).replace(/\(.*$/, ''); if (!CFR_SECTIONS[s]) E(`${at}: CFR ${s} is not on the verified section list`); }
    else if (CHS[doc]) {
      if (!CHS[doc][where]) E(`${at}: ${doc} chapter ${where} is not on the verified chapter list`);
      if (section && !(SECTIONS[doc]?.[where] || []).includes(section)) E(`${at}: ${doc} Ch. ${where} section "${section}" is not on the verified heading list`);
    } else if (doc === 'ACS') { if (!objCodes.has(where) && !OUT_OF_SCOPE.some((o) => o.code === where)) E(`${at}: ACS reference ${where} is not a known element`); }
    else if (!DOCS[doc]) E(`${at}: unknown document ${doc}`);
  }
  if (q.source === 'official') {
    const o = q.origin;
    if (!o || !['PAR', 'SPA', 'CAX', 'IRA'].includes(o.doc) || !o.q || !o.page || !o.code || !o.key) E(`${at}: official question missing source, number, page, printed code or answer basis`);
    else if (q.id !== `FAA-${o.doc}-${String(o.q).padStart(2, '0')}`) E(`${at}: id doesn’t match ${o.doc} Q${o.q}`);
  }
  if (q.source === 'original' && !q.id.startsWith('PJR-')) E(`${at}: original IDs start with PJR-`);
  // honesty: nothing may claim a question was on a real exam
  const text = [q.stem, ...q.choices.flatMap((c) => [c.text, c.why]), q.origin?.key || ''].join(' ');
  if (/appeared on|actual (knowledge )?test|real exam|on the (FAA )?exam/i.test(text)) E(`${at}: wording suggests the question appeared on an actual exam`);
}
if (PUBLISHED_COUNT !== 0) E('published study-book questions present, but no licence is recorded');

// ---- guided start: lessons, study notes, feedback ----
const linkUrls = new Set(Object.values(LINKS).map((l) => l.url));
for (const id of GUIDED.ids) {
  const q = QUESTIONS.find((x) => x.id === id);
  if (!q) { E(`guided: ${id} is not in the bank`); continue; }
  const n = q.note;
  if (!n || !n.rule || !n.here || !n.remember || !n.sources?.length) E(`${id}: study note needs a rule, why it applies here, something to remember and a source`);
  else {
    for (const r of n.sources) if (!linkUrls.has(r.url)) E(`${id}: study-note link is not on the checked link list`);
    const words = [n.rule, n.here, n.remember].join(' ').split(/\s+/).length;
    if (words > 95) E(`${id}: study note is ${words} words; keep it to about 15 seconds of reading`);
  }
  if (!q.feedback || ['A', 'B', 'C'].some((k) => !q.feedback[k])) E(`${id}: needs feedback for each choice`);
  if (!q.lesson) E(`${id}: no lesson teaches its concept`);
}
GUIDED.ids.forEach((id, i) => {
  const l = LESSONS.find((x) => x.practice.includes(id)); if (!l) return;
  const first = GUIDED.ids.indexOf(l.before);
  if (first < 0 || first > i) E(`${id}: its lesson "${l.title}" comes after it`);
});
for (const l of LESSONS) {
  if (!l.example?.q || !l.example?.steps?.length || !l.example?.a) E(`lesson ${l.id}: needs one worked example`);
  if (!l.sources?.length || l.sources.some((r) => !linkUrls.has(r.url))) E(`lesson ${l.id}: needs a checked source link`);
  if (LESSONS.filter((x) => x.practice.some((p) => l.practice.includes(p))).length > 1) E(`lesson ${l.id}: a question is taught by two lessons`);
}

// ---- duplicates: same stem words, or same question with the same best answer ----
const words = (s) => new Set(s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 3));
const jac = (a, b) => { let i = 0; for (const w of a) if (b.has(w)) i++; return i / (a.size + b.size - i || 1); };
const W_ = QUESTIONS.map((q) => ({ q, s: words(q.stem), a: words(q.choices.find((c) => c.key === q.answer).text) }));
const dupes = [];
for (let i = 0; i < W_.length; i++) for (let j = i + 1; j < W_.length; j++) {
  const s = jac(W_[i].s, W_[j].s), a = jac(W_[i].a, W_[j].a);
  if (s > 0.7 || (s > 0.45 && a > 0.6)) dupes.push([W_[i].q.id, W_[j].q.id, s.toFixed(2), a.toFixed(2)]);
}
for (const d of dupes) E(`possible duplicate: ${d[0]} / ${d[1]} (stem ${d[2]}, answer ${d[3]})`);

// ---- storm rules ----
const storm = QUESTIONS.filter((q) => q.env === 'storm');
for (const q of storm) {
  if (!['enroute', 'arrival'].includes(q.phase)) E(`${q.id}: storm view only for questions in flight (en route or arrival)`);
  if (!q.envWhy) E(`${q.id}: storm-tagged question must say why (envWhy)`);
  if (!q.scenario) E(`${q.id}: storm-tagged question must belong to a scenario`);
}
const byScenario = {};
QUESTIONS.forEach((q, i) => { if (q.scenario) (byScenario[q.scenario] ||= []).push([q, i]); });
for (const [name, list] of Object.entries(byScenario)) {
  if (new Set(list.map(([q]) => q.env)).size > 1) E(`scenario ${name}: questions disagree about the weather`);
  if (list.some(([, i], k) => k && i !== list[k - 1][1] + 1)) E(`scenario ${name}: questions are not consecutive in the bank`);
}
const mentionsStorm = QUESTIONS.filter((q) => q.env === 'clear' && /thunderstorm|storm|anvil|convective|microburst|TSRA|CB\b/i.test(q.stem + ' ' + (q.figure?.lines || []).join(' ')));

// ---- coverage ----
const cover = Object.fromEntries(OBJECTIVES.map((o) => [o.code, { primary: [], also: [] }]));
for (const q of QUESTIONS) { cover[q.obj].primary.push(q.id); for (const c of q.also) if (c !== q.obj) cover[c].also.push(q.id); }
const uncovered = OBJECTIVES.filter((o) => !cover[o.code].primary.length && !cover[o.code].also.length);
for (const o of uncovered) E(`objective ${o.code} has no question`);
const thin = OBJECTIVES.filter((o) => cover[o.code].primary.length + cover[o.code].also.length === 1);
for (const o of thin) W(`objective ${o.code} has only one question`);

// ---- answer balance ----
const dist = { A: 0, B: 0, C: 0 }; QUESTIONS.forEach((q) => dist[q.answer]++);
const orig = QUESTIONS.filter((q) => q.source === 'original'), odist = { A: 0, B: 0, C: 0 }; orig.forEach((q) => odist[q.answer]++);

// ---- summary ----
const n = (s) => QUESTIONS.filter((q) => q.source === s).length;
console.log(`questions: ${QUESTIONS.length} (official ${n('official')}, published ${n('published')}, original ${n('original')})`);
console.log(`storm-tagged: ${storm.length} in ${new Set(storm.map((q) => q.scenario)).size} scenarios; clear questions that mention storms: ${mentionsStorm.length}`);
console.log(`objectives in scope: ${OBJECTIVES.length}; covered: ${OBJECTIVES.length - uncovered.length}; with one question only: ${thin.length}; out of scope: ${OUT_OF_SCOPE.length}`);
console.log(`answer keys, all: A ${dist.A} / B ${dist.B} / C ${dist.C}; originals: A ${odist.A} / B ${odist.B} / C ${odist.C}`);
console.log(`phases: ${Object.keys(PHASES).map((p) => `${p} ${QUESTIONS.filter((q) => q.phase === p).length}`).join(', ')}`);
console.log(`subtopics: ${SUBTOPICS.map((s) => `${s.id} ${QUESTIONS.filter((q) => q.sub === s.id).length}`).join(', ')}`);
for (const w of warnings) console.log('warning: ' + w);
for (const e of errors) console.log('ERROR: ' + e);
console.log(`guided start: ${GUIDED.ids.length} questions, ${LESSONS.length} lessons, ${QUESTIONS.filter((q) => q.note).length} study notes, ${Object.keys(LINKS).length} checked links`);
console.log(errors.length ? `${errors.length} error(s)` : 'bank OK');

// ---- report ----
if (process.argv.includes('--report')) {
  const L = [];
  L.push('# Pilot Judgment and Risk: question bank coverage', '', `Generated by \`walkaround/validate-bank.mjs --report\`. Do not edit by hand.`, '');
  L.push(`- **${QUESTIONS.length} unique, playable questions**: ${n('official')} official FAA samples, ${n('published')} published study-book questions, ${n('original')} original FAA-aligned practice questions.`);
  L.push(`- **${storm.length} questions switch the view to the storm** (scenarios: ${Object.keys(byScenario).filter((s) => byScenario[s][0][0].env === 'storm').join(', ')}). ${mentionsStorm.length} other questions mention storms and stay in clear weather.`);
  L.push(`- **${OBJECTIVES.length} ACS objectives in scope** (FAA-S-ACS-6C), all covered. None has a verified published study-book question, because no study-book questions are licensed for this site.`, '');
  L.push('## Study books', '', 'No published study-book questions are included. Reproducing them needs written permission:', '');
  for (const b of BOOKS) L.push(`- **${b.title}**, ${b.edition}. ${b.permission}`);
  L.push('', '## Objectives and the questions that cover them', '', '| ACS code | Element | Primary questions | Also touched by |', '|---|---|---|---|');
  for (const o of OBJECTIVES) L.push(`| ${o.code} | ${o.text.replace(/\|/g, '/')} | ${cover[o.code].primary.join(', ') || '—'} | ${cover[o.code].also.join(', ') || '—'} |`);
  L.push('', '## Left out on purpose', '');
  for (const o of OUT_OF_SCOPE) L.push(`- **${o.code}** ${o.text} ${o.reason}`);
  L.push('', '## Official FAA samples used', '', '| ID | Source | Printed code | How the answer was settled |', '|---|---|---|---|');
  for (const q of QUESTIONS.filter((x) => x.source === 'official')) L.push(`| ${q.id} | ${q.origin.title}, Q${q.origin.q}, p. ${q.origin.page} | ${q.origin.code} | ${q.origin.key.replace(/\|/g, '/')} |`);
  L.push('', 'The FAA publishes these samples without answer keys and does not say whether any appeared on an actual test.', '');
  L.push('## Storm-tagged questions', '', '| ID | Scenario | Phase | Why the storm shows |', '|---|---|---|---|');
  for (const q of storm) L.push(`| ${q.id} | ${q.scenario} | ${PHASES[q.phase]} | ${q.envWhy} |`);
  L.push('', '## Clear-weather questions that mention storms', '', mentionsStorm.map((q) => q.id).join(', '), '');
  fs.mkdirSync('../docs', { recursive: true });
  fs.writeFileSync('../docs/pilot-judgment-bank.md', L.join('\n'));
  console.log('wrote ../docs/pilot-judgment-bank.md');
}
process.exit(errors.length ? 1 : 0);
