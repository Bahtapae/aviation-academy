// Builds data/curriculum.json from the Obsidian vault in vault/Ground School.
// The vault is the source of truth. Run: node scripts/build.mjs [--check]
//   --check  validate only, write nothing, exit 1 on any problem.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import YAML from 'yaml';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VAULT = path.join(ROOT, 'vault', 'Ground School');
const OUT = path.join(ROOT, 'data', 'curriculum.json');
const CHECK_ONLY = process.argv.includes('--check');

const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);

// ---------- helpers ----------
const read = (p) => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const listMd = (dir) => fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort() : [];
const slug = (s) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function splitFrontmatter(src, where) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) { err(where, 'missing YAML frontmatter'); return { fm: {}, body: src }; }
  let fm = {};
  try { fm = YAML.parse(m[1]) || {}; } catch (e) { err(where, `bad frontmatter: ${e.message}`); }
  return { fm, body: m[2] };
}

// ---------- verified ACS elements (FAA-S-ACS-6C, checked 2026-12-01) ----------
// Element-level codes used in Phase 1 lessons must appear here.
const ACS_VERIFIED = new Set([
  'PA.I.A.K1','PA.I.A.K2','PA.I.A.K3','PA.I.A.K4','PA.I.A.K5','PA.I.A.R1','PA.I.A.R2','PA.I.A.S1',
  'PA.I.B.K1a','PA.I.B.K1b','PA.I.B.K1c','PA.I.B.K1d','PA.I.B.K1e',
  'PA.I.C.K1','PA.I.C.K2a','PA.I.C.K2b','PA.I.C.K2c','PA.I.C.K2d','PA.I.C.K2e','PA.I.C.K2f','PA.I.C.K2g',
  'PA.I.C.K3a','PA.I.C.K3b','PA.I.C.K3c','PA.I.C.K3d','PA.I.C.K3e','PA.I.C.K3f','PA.I.C.K3g','PA.I.C.K3h','PA.I.C.K3i','PA.I.C.K3j','PA.I.C.K3k','PA.I.C.K3l',
  'PA.I.E.K1',
  'PA.I.F.K1','PA.I.F.K2a','PA.I.F.K2b','PA.I.F.K2c','PA.I.F.K2d','PA.I.F.K2e','PA.I.F.K2f','PA.I.F.K3','PA.I.F.R1','PA.I.F.R2','PA.I.F.R3','PA.I.F.S1','PA.I.F.S2',
  'PA.I.G.K1a','PA.I.G.K1b','PA.I.G.K1c','PA.I.G.K1d','PA.I.G.K1e','PA.I.G.K1f','PA.I.G.K1g','PA.I.G.K1h','PA.I.G.K1i','PA.I.G.K1j','PA.I.G.K1l','PA.I.G.K2','PA.I.G.R1','PA.I.G.R2','PA.I.G.R3','PA.I.G.S1','PA.I.G.S2',
  'PA.I.H.K1a','PA.I.H.K1b','PA.I.H.K1c','PA.I.H.K1d','PA.I.H.K1e','PA.I.H.K1f','PA.I.H.K1g','PA.I.H.K1h','PA.I.H.K1i','PA.I.H.K1j','PA.I.H.K1k','PA.I.H.K1l','PA.I.H.K2','PA.I.H.K3',
  'PA.IV.A.K1','PA.IV.A.K2','PA.IV.A.K3',
  'PA.V.A.K2c','PA.V.A.K2d','PA.V.A.K2e',
  'PA.VII.B.K1','PA.VII.B.K2','PA.VII.B.K3','PA.VII.B.K4','PA.VII.B.R1','PA.VII.B.R2','PA.VII.B.R3','PA.VII.B.R4','PA.VII.B.R5','PA.VII.B.R6','PA.VII.B.R7','PA.VII.B.R8',
  'PA.VII.D.K1','PA.VII.D.K2','PA.VII.D.K3',
]);
const ACS_AREAS = {
  I: 'Preflight Preparation', II: 'Preflight Procedures', III: 'Airport and Seaplane Base Operations',
  IV: 'Takeoffs, Landings, and Go-Arounds', V: 'Performance and Ground Reference Maneuvers', VI: 'Navigation',
  VII: 'Slow Flight and Stalls', VIII: 'Basic Instrument Maneuvers', IX: 'Emergency Operations',
  X: 'Multiengine Operations', XI: 'Night Operations', XII: 'Postflight Procedures',
};

// ---------- load raw notes ----------
const lessonFiles = listMd(path.join(VAULT, 'Lessons'));
const conceptFiles = listMd(path.join(VAULT, 'Concepts'));
const diagramDir = path.join(VAULT, 'Diagrams');
const diagrams = {};
if (fs.existsSync(diagramDir)) for (const f of fs.readdirSync(diagramDir).filter(f => f.endsWith('.svg'))) {
  diagrams[f] = read(path.join(diagramDir, f)).replace(/<\?xml[^>]*>\s*/, '');
}

// Link targets: note name (file name without .md) -> route
const linkMap = new Map();
const lessonsRaw = lessonFiles.map(f => {
  const name = f.replace(/\.md$/, '');
  const { fm, body } = splitFrontmatter(read(path.join(VAULT, 'Lessons', f)), `Lessons/${f}`);
  if (!fm.id) err(`Lessons/${f}`, 'frontmatter id missing');
  if (fm.id && !name.startsWith(fm.id + ' ')) err(`Lessons/${f}`, `file name must start with its id "${fm.id}"`);
  linkMap.set(name, { kind: 'lesson', id: fm.id });
  return { file: f, name, fm, body };
});
const conceptsRaw = conceptFiles.map(f => {
  const name = f.replace(/\.md$/, '');
  const { fm, body } = splitFrontmatter(read(path.join(VAULT, 'Concepts', f)), `Concepts/${f}`);
  if (!fm.id) err(`Concepts/${f}`, 'frontmatter id missing');
  linkMap.set(name, { kind: 'concept', id: fm.id });
  return { file: f, name, fm, body };
});
const PAGES = {
  '00 Curriculum Map': 'map', '01 Milestones': 'milestones', '02 Source Index': 'sources', '03 Learning Design': 'method',
};
for (const [n, r] of Object.entries(PAGES)) linkMap.set(n, { kind: 'page', id: r });
linkMap.set('04 How to use this vault', { kind: 'vault-only' });
// Research and reference notes live only in Obsidian; links to them render as plain text on the site.
for (const sub of ['Research', 'Reference']) {
  const walk = (dir) => { if (!fs.existsSync(dir)) return; for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    if (f.isDirectory()) walk(path.join(dir, f.name)); else if (f.name.endsWith('.md')) linkMap.set(f.name.replace(/\.md$/, ''), { kind: 'vault-only' });
  } };
  walk(path.join(VAULT, sub));
}

// ---------- sources ----------
const sources = {};
{
  const src = read(path.join(VAULT, '02 Source Index.md'));
  const parts = src.split(/\n### /).slice(1);
  for (const p of parts) {
    const [idLine, ...rest] = p.split('\n');
    const id = idLine.trim();
    const rec = { id };
    for (const line of rest) {
      const m = line.match(/^- \*\*(.+?):\*\*\s*(.*)$/);
      if (m) rec[m[1].toLowerCase().replace(/[^a-z]+/g, '')] = m[2].trim();
      if (line.startsWith('## ')) break;
    }
    if (!rec.title || !rec.checked) err(`Source ${id}`, 'needs Title and Checked');
    if (!rec.url && id !== 'PHAK-FULL') warn(`Source ${id}`, 'no URL');
    sources[id] = rec;
  }
}

// ---------- curriculum table ----------
const curriculum = [];
{
  const src = read(path.join(VAULT, '00 Curriculum Map.md'));
  const table = src.split('## All lessons')[1]?.split('\n## ')[0] || '';
  for (const line of table.split('\n')) {
    if (!line.startsWith('| ') || line.startsWith('| ID') || line.startsWith('|---')) continue;
    const cells = line.slice(1, -1).split(/(?<!\\)\|/).map(c => c.trim());
    if (cells.length < 5) continue;
    const [id, titleCell, phase, prereq, acs] = cells;
    const built = titleCell.includes('✅');
    const title = titleCell.replace('✅', '').replace(/\[\[[^\]|]*\\?\|([^\]]+)\]\]/, '$1').replace(/\[\[([^\]]+)\]\]/, '$1').trim();
    curriculum.push({ id, title, phase: Number(phase), prereq: prereq === '—' ? [] : prereq.split(',').map(s => s.trim()), acs, built });
  }
  if (curriculum.length !== 40) err('00 Curriculum Map', `expected 40 lessons in table, found ${curriculum.length}`);
}
const curriculumIds = new Set(curriculum.map(c => c.id));

// ---------- markdown rendering ----------
const quizzes = {}; // id -> quiz
const usedSources = new Set();

function resolveLink(target, where) {
  const [noteRaw, anchor] = target.split('#');
  const note = noteRaw.trim();
  const hit = linkMap.get(note);
  if (!hit) { err(where, `unresolved link [[${target}]]`); return null; }
  if (hit.kind === 'vault-only') return null;
  if (hit.kind === 'lesson') return anchor ? `#/lesson/${hit.id}/${slug(anchor.replace(/^\d+\.\s*/, ''))}` : `#/lesson/${hit.id}`;
  if (hit.kind === 'concept') return `#/concept/${hit.id}`;
  if (hit.kind === 'page') {
    if (hit.id === 'sources' && anchor) {
      if (!sources[anchor]) err(where, `unknown source anchor #${anchor}`);
      usedSources.add(anchor);
      return `#/sources/${anchor}`;
    }
    return `#/${hit.id}`;
  }
  return null;
}

function preprocess(md, where) {
  // embeds: ![[file.svg]]
  md = md.replace(/!\[\[([^\]]+)\]\]/g, (_, f) => {
    const file = f.split('|')[0].trim();
    if (!diagrams[file]) { err(where, `missing diagram ${file}`); return ''; }
    return `\n<figure class="diagram">${diagrams[file]}</figure>\n`;
  });
  // wikilinks: [[target|alias]]  (alias may be escaped \| inside tables)
  md = md.replace(/\[\[([^\]]+?)\]\]/g, (_, inner) => {
    const [target, alias] = inner.split(/\\?\|/);
    const href = resolveLink(target, where);
    const text = alias || target.split('#').pop();
    return href ? `<a href="${href}">${esc(text)}</a>` : esc(text);
  });
  return md;
}

const CALLOUT_LABEL = {
  decision: 'The decision', legal: 'Legal requirement', guidance: 'FAA guidance', thumb: 'Rule of thumb',
  cfi: 'Practice this with your instructor', example: 'Worked example', trap: 'Common trap', note: 'Note',
  tip: 'Tip', summary: 'Summary', warning: 'Safety',
};

function renderMd(md, where) {
  md = preprocess(md, where);
  // Obsidian callouts -> aside
  const lines = md.split('\n');
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^> \[!(\w+)\][-+]?\s*(.*)$/);
    if (!m) { out.push(lines[i]); continue; }
    const type = m[1].toLowerCase();
    const title = m[2] || CALLOUT_LABEL[type] || type;
    const inner = [];
    while (i + 1 < lines.length && lines[i + 1].startsWith('>')) { i++; inner.push(lines[i].replace(/^> ?/, '')); }
    if (!CALLOUT_LABEL[type]) warn(where, `unknown callout type ${type}`);
    out.push(`<aside class="callout callout-${type}"><p class="callout-title">${marked.parseInline(title)}</p>${marked.parse(inner.join('\n'))}</aside>`, '');
  }
  return marked.parse(out.join('\n'));
}

function extractQuizzes(md, where, defaults) {
  const found = [];
  const rest = md.replace(/```quiz\n([\s\S]*?)```/g, (_, y) => {
    let q;
    try { q = YAML.parse(y); } catch (e) { err(where, `bad quiz YAML: ${e.message}`); return ''; }
    q = { ...defaults, ...q };
    validateQuiz(q, where);
    if (q.id) {
      if (quizzes[q.id]) err(where, `duplicate question id ${q.id}`);
      quizzes[q.id] = q;
      found.push(q.id);
    }
    return `\n<div data-quiz="${esc(q.id)}"></div>\n`;
  });
  return { rest, found };
}

const KINDS = new Set(['predict', 'check', 'practice', 'scenario', 'review']);
function validateQuiz(q, where) {
  const w = `${where} ${q.id || '(no id)'}`;
  if (!q.id) err(w, 'question id missing');
  if (!KINDS.has(q.kind)) err(w, `kind must be one of ${[...KINDS].join(', ')}`);
  if (!q.prompt) err(w, 'prompt missing');
  if (!q.concept) err(w, 'concept missing');
  const ids = Object.keys(q.choices || {});
  if (ids.length !== 3) err(w, `needs exactly 3 choices (FAA format), has ${ids.length}`);
  if (!ids.includes(String(q.answer))) err(w, `answer "${q.answer}" is not a choice`);
  for (const c of ids) if (!q.why || !q.why[c] || String(q.why[c]).length < 25) err(w, `choice ${c} needs a "why" explanation (25+ chars)`);
  // render text fields
  q.promptHtml = renderMd(preprocess(String(q.prompt), w), w);
  q.choicesHtml = Object.fromEntries(ids.map(c => [c, marked.parseInline(preprocess(String(q.choices[c]), w))]));
  q.whyHtml = Object.fromEntries(ids.map(c => [c, marked.parseInline(preprocess(String(q.why?.[c] || ''), w))]));
  if (q.explain) q.explainHtml = renderMd(String(q.explain), w);
  delete q.choices; delete q.why; delete q.prompt; delete q.explain;
}

// ---------- concepts ----------
const concepts = {};
for (const c of conceptsRaw) {
  const where = `Concepts/${c.file}`;
  const { fm } = c;
  for (const k of ['id', 'title', 'summary', 'lessons']) if (!fm[k]) err(where, `frontmatter ${k} missing`);
  const { rest, found } = extractQuizzes(c.body, where, { concept: fm.id, kind: 'review', home: { type: 'concept', id: fm.id } });
  for (const qid of found) if (quizzes[qid].concept !== fm.id) err(where, `${qid} sits in ${fm.id} but is tagged ${quizzes[qid].concept}`);
  concepts[fm.id] = {
    id: fm.id, title: fm.title, summary: fm.summary, lessons: fm.lessons || [], acs: fm.acs || [],
    html: renderMd(rest.replace(/^\s*# .*\n/, ''), where), questions: [],
  };
}

// ---------- lessons ----------
const SECTION_KIND = [
  [/^the decision/i, 'decision'], [/^what you'll be able to do/i, 'goals'], [/^predict/i, 'predict'],
  [/^worked example/i, 'example'], [/^your turn/i, 'practice'], [/^scenario/i, 'scenario'],
  [/^legal, guidance/i, 'authority'], [/^instructor/i, 'cfi'], [/^before you go/i, 'summary'], [/^sources/i, 'sources'],
  [/^\d+\./, 'segment'],
];
const lessons = {};
for (const l of lessonsRaw) {
  const where = `Lessons/${l.file}`;
  const { fm } = l;
  for (const k of ['id', 'title', 'module', 'phase', 'order', 'minutes', 'concepts', 'acs', 'checked']) if (fm[k] === undefined) err(where, `frontmatter ${k} missing`);
  if (!curriculumIds.has(fm.id)) err(where, `${fm.id} is not in the curriculum table`);
  for (const p of fm.prerequisites || []) if (!curriculumIds.has(p)) err(where, `unknown prerequisite ${p}`);
  for (const a of fm.acs || []) {
    if (!/^PA\.[IVX]+\.[A-N]\.[KRS]\d+[a-l]?$/.test(a)) err(where, `ACS code ${a} is not element-level`);
    else if (!ACS_VERIFIED.has(a)) err(where, `ACS code ${a} not in verified list`);
  }
  const body = l.body.replace(/^\s*# .*\n/, '');
  const chunks = body.split(/\n(?=## )/).filter(s => s.trim());
  const sections = [];
  for (const chunk of chunks) {
    const m = chunk.match(/^## (.+)\n([\s\S]*)$/);
    if (!m) { if (chunk.trim()) warn(where, 'text before first section ignored'); continue; }
    const title = m[1].trim();
    const kind = (SECTION_KIND.find(([re]) => re.test(title)) || [null, 'other'])[1];
    if (kind === 'other') warn(where, `section "${title}" has no recognized kind`);
    const { rest, found } = extractQuizzes(m[2], `${where} §${title}`, { lesson: fm.id, home: { type: 'lesson', id: fm.id } });
    for (const qid of found) {
      if (kind === 'predict' && quizzes[qid].kind !== 'predict') err(where, `${qid} in Predict must be kind predict`);
      if (kind !== 'predict' && quizzes[qid].kind === 'predict') err(where, `${qid} kind predict outside Predict section`);
    }
    sections.push({ title: title.replace(/^\d+\.\s*/, ''), slug: slug(title.replace(/^\d+\.\s*/, '')), kind, html: renderMd(rest, `${where} §${title}`), quizzes: found });
  }
  const kinds = sections.map(s => s.kind);
  for (const need of ['decision', 'goals', 'predict', 'segment', 'scenario', 'authority', 'summary', 'sources']) {
    if (!kinds.includes(need)) err(where, `missing required section: ${need}`);
  }
  for (const s of sections) if (s.kind === 'segment' && s.quizzes.length === 0) err(where, `segment "${s.title}" must end in a question`);
  if (!/\[\[02 Source Index#/.test(l.body)) err(where, 'cites no sources from the Source Index');
  lessons[fm.id] = {
    id: fm.id, title: fm.title, module: fm.module, phase: fm.phase, order: fm.order, minutes: fm.minutes,
    prerequisites: fm.prerequisites || [], concepts: fm.concepts || [], acs: fm.acs || [], checked: String(fm.checked),
    decision: fm.decision || '', sections,
  };
}

// ---------- cross-checks ----------
for (const q of Object.values(quizzes)) {
  if (!concepts[q.concept]) { err(`Question ${q.id}`, `unknown concept ${q.concept}`); continue; }
  concepts[q.concept].questions.push(q.id);
}
for (const c of Object.values(concepts)) {
  // Review and retry only use self-contained questions (check + review kinds).
  c.pool = c.questions.filter(id => ['check', 'review'].includes(quizzes[id].kind));
  if (c.pool.length < 3) err(`Concept ${c.id}`, `needs at least 3 self-contained (check/review) questions so retry and recheck can both be fresh, has ${c.pool.length}`);
  for (const lid of c.lessons) if (!lessons[lid]) err(`Concept ${c.id}`, `lists lesson ${lid} which does not exist`);
}
for (const l of Object.values(lessons)) {
  for (const cid of l.concepts) {
    if (!concepts[cid]) err(`Lesson ${l.id}`, `unknown concept ${cid}`);
    else if (!concepts[cid].lessons.includes(l.id)) err(`Concept ${cid}`, `must list lesson ${l.id}`);
  }
  const taught = new Set(l.sections.flatMap(s => s.quizzes).map(id => quizzes[id].concept));
  for (const cid of l.concepts) if (!taught.has(cid)) err(`Lesson ${l.id}`, `concept ${cid} has no question in the lesson`);
}
const builtInTable = curriculum.filter(c => c.built).map(c => c.id).sort();
const builtActual = Object.keys(lessons).sort();
if (JSON.stringify(builtInTable) !== JSON.stringify(builtActual)) err('00 Curriculum Map', `✅ marks (${builtInTable}) don't match lesson files (${builtActual})`);

// pages rendered from vault notes
const pages = {};
for (const [name, route] of Object.entries(PAGES)) {
  if (route === 'sources') continue;
  const { body } = splitFrontmatter(read(path.join(VAULT, name + '.md')), name);
  let b = body.replace(/^\s*# .*\n/, '');
  if (route === 'map') b = b.replace(/```mermaid[\s\S]*?```\n?/, '').replace(/## Dependency overview\n/, '');
  pages[route] = renderMd(b.replace(/^Back to \[\[00 Curriculum Map\]\]\.?\s*$/m, ''), name); // that link is for reading in Obsidian
}

// ---------- output ----------
const lessonOrder = Object.values(lessons).sort((a, b) => a.order - b.order).map(l => l.id);
const data = {
  builtAt: new Date().toISOString().slice(0, 10),
  acsAreas: ACS_AREAS, curriculum, lessonOrder, lessons, concepts, quizzes, sources, pages,
};

for (const w of warnings) console.warn('warn ', w);
if (errors.length) {
  for (const e of errors) console.error('ERROR', e);
  console.error(`\n${errors.length} error(s). Nothing written.`);
  process.exit(1);
}
const stats = `${Object.keys(lessons).length} lessons, ${Object.keys(concepts).length} concepts, ${Object.keys(quizzes).length} questions, ${Object.keys(sources).length} sources, ${Object.keys(diagrams).length} diagrams`;
if (CHECK_ONLY) { console.log(`OK — ${stats}`); process.exit(0); }
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(data));
console.log(`Built data/curriculum.json — ${stats}`);
