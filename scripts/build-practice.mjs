// The practice test: reads content/practice/bank/*.mjs, checks it, and writes assets/practice/bank.json.
//   node scripts/build-practice.mjs                      checks the bank and writes the file
//   node scripts/build-practice.mjs --check <folder>     also looks up the FAA's exact words of every question in <folder>
//                                                        (one text file for each source, the names are in sources.mjs)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), DIR = path.join(ROOT, 'content/practice/bank');
const SRC = process.argv.includes('--check') ? process.argv[process.argv.indexOf('--check') + 1] : null, only = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7);
const { cite } = await import(pathToFileURL(path.join(ROOT, 'content/practice/sources.mjs')));
const files = fs.readdirSync(DIR).filter((f) => /^[a-z]-.*\.mjs$/.test(f) && (!only || only.split(',').some((o) => f.startsWith(o)))).sort();
const TOPICS = []; for (const f of files) TOPICS.push((await import(pathToFileURL(path.join(DIR, f)))).default);
const bad = []; const fail = (id, m) => bad.push(`${id}: ${m}`);

// ---------- the videos, and the lesson that belongs to each ----------
const VID = {};
for (const s of ['becoming', 'basics', 'flight', 'systems', 'performance', 'weather', 'airports', 'airspace', 'navigation', 'judgment', 'planning', 'maneuvers']) {
  const ix = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', s === 'planning' ? 'flight-planning' : s, 'videos/index.json'), 'utf8'));
  for (const m of ix.modules) for (const v of m.videos) VID[v.id] = { s, t: v.title, go: v.try || m.try || (s === 'planning' ? `planning/#/${m.n}` : s === 'basics' ? 'basics/#study' : null) };
}
const FIGS = JSON.parse(fs.existsSync(path.join(ROOT, 'content/practice/figures.json')) ? fs.readFileSync(path.join(ROOT, 'content/practice/figures.json'), 'utf8') : '{}');

// ---------- the FAA's words ----------
const texts = {}; const norm = (t) => t.replace(/[‘’`´]/g, '\'').replace(/[“”]/g, '"').replace(/[–—−]/g, '-').replace(/\u00ad/g, '').replace(/-\s*\n\s*(?=[a-z])/g, '').replace(/\s+/g, ' ').toLowerCase();
const text = (k) => (texts[k] ??= fs.existsSync(path.join(SRC, k + '.txt')) ? norm(fs.readFileSync(path.join(SRC, k + '.txt'), 'utf8')) : null);
function near(t, e) { let lo = 0, hi = e.length; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (t.includes(e.slice(0, m))) lo = m; else hi = m - 1; } const i = t.indexOf(e.slice(0, lo)); return lo > 12 ? `the text goes on: "${t.slice(i + Math.max(0, lo - 25), i + lo + 90)}"` : 'nothing like it'; }

let n = 0, faa = 0, figs = 0; const OUT = { topics: [], slots: [], q: [] }, seen = new Map(), ids = new Set();
for (const T of TOPICS) {
  OUT.topics.push({ id: T.id, name: T.name });
  for (const S of T.slots) {
    if (ids.has(S.id)) fail(S.id, 'slot twice'); ids.add(S.id); if (S.q.length < 5) fail(S.id, `only ${S.q.length} questions`);
    OUT.slots.push({ id: S.id, t: T.id, name: S.name });
    S.q.forEach((q, i) => {
      const id = `${S.id}-${i + 1}`, v = q.v || S.v, a = q.a ?? 0, acs = 'PA.' + (q.acs || S.acs); n++;
      if (q.c?.length !== 3 || q.w?.length !== 3) fail(id, 'needs three answers and three reasons'); if (new Set(q.c).size !== 3) fail(id, 'two answers are the same');
      if (!VID[v]) fail(id, `no video ${v}`); if (!q.q || !q.s || !q.e) fail(id, 'question, source or words missing');
      const key = norm(q.q + (q.d || '') + (q.fig || '') + q.c.join()); if (seen.has(key)) fail(id, `same as ${seen.get(key)}`); seen.set(key, id);
      const c = cite(q.s); if (!c) fail(id, `source ${q.s} has no address`);
      for (const f of q.fig || []) if (!FIGS[f]) fail(id, `no figure ${f}`);
      if ([].concat(q.e).some((x) => x.length < 5 || /^[A-Z0-9]+$/.test(x))) fail(id, `no real FAA words: ${q.e}`);
      if (SRC) for (const [k, e] of [[q.s, q.e], ...(q.also || [])]) { const t = text(k); if (!t) fail(id, `no text ${k}`); else for (const part of [].concat(e)) if (!t.includes(norm(part))) fail(id, `words not in ${k}: "${part}" (${near(t, norm(part))})`); }
      if (q.faa) faa++; if (q.fig) figs++;
      OUT.q.push({ id, s: S.id, q: q.q, ...(q.d ? { d: q.d } : {}), ...(q.fig ? { fig: q.fig.map(String) } : {}), c: q.c, a, w: q.w, src: c ? [c.name, c.url] : [], e: [].concat(q.e).join(' … '), v, acs, ...(q.faa ? { faa: q.faa } : {}) });
    });
  }
}
const used = new Set(OUT.q.map((q) => q.v)); OUT.v = Object.fromEntries([...used].filter((v) => VID[v]).map((v) => [v, VID[v]]));
// titles of the videos of Section 1, which its own test names (the list of mistakes shows them)
OUT.vt = Object.fromEntries(Object.entries(VID).filter(([v]) => v.startsWith('bc-')).map(([v, x]) => [v, x.t]));
OUT.f = Object.fromEntries([...new Set(OUT.q.flatMap((q) => q.fig || [])), 'L1'].map((f) => [f, FIGS[f]]));
// ---------- the oral exam: content/practice/oral/*.mjs -> assets/practice/oral.json ----------
const { hits } = await import(pathToFileURL(path.join(ROOT, 'assets/ready/hear.js'))); const ORAL = { topics: TOPICS.map((t) => ({ id: t.id, name: t.name })), acs: ['Airman Certification Standards for the private pilot, FAA-S-ACS-6C', 'https://www.faa.gov/training_testing/testing/acs/private_airplane_acs_6.pdf'], q: [], v: {} }, ODIR = path.join(ROOT, 'content/practice/oral');
for (const f of fs.readdirSync(ODIR).filter((x) => /^[a-z]-.*\.mjs$/.test(x)).sort()) {
  const T = (await import(pathToFileURL(path.join(ODIR, f)))).default; if (!TOPICS.some((x) => x.id === T.id)) fail(f, `no topic ${T.id}`);
  T.q.forEach((q, i) => {
    const id = `o${f[0]}${i + 1}`, c = cite(q.s); if (!c) fail(id, `source ${q.s} has no address`); if (!VID[q.v]) fail(id, `no video ${q.v}`); if (!q.p?.length || q.p.length < 3) fail(id, 'needs at least three points');
    // the good answer must have every point, and nothing but the question must not have them all
    hits(q.g, q.p).forEach((ok, k) => { if (!ok) fail(id, `the good answer misses: ${q.p[k][0]}`); }); if (hits(q.q, q.p).every(Boolean)) fail(id, 'the question alone has every point');
    if (SRC) for (const [k, e] of [[q.s, q.e], ...(q.also || [])]) { const t = text(k); if (!t) fail(id, `no text ${k}`); else for (const part of [].concat(e)) if (!t.includes(norm(part))) fail(id, `words not in ${k}: "${part}" (${near(t, norm(part))})`); }
    ORAL.v[q.v] = VID[q.v]; const more = [...new Set((q.also || []).map(([k]) => k))].filter((k) => k !== q.s).map(cite);
    ORAL.q.push({ id, t: T.id, q: q.q, ...(q.d ? { d: q.d } : {}), p: q.p.map(([t, k]) => ({ t, k })), g: q.g, src: [c?.name, c?.url], e: [].concat(q.e).join(' … '), ...(more.length ? { also: more.map((m) => [m.name, m.url]) } : {}), v: q.v, acs: 'PA.' + q.acs });
  });
}
console.log(`oral exam: ${ORAL.q.length} questions, ${ORAL.q.reduce((s, q) => s + q.p.length, 0)} points`);
console.log(`${TOPICS.length} topics, ${OUT.slots.length} slots, ${n} questions (${faa} of the FAA's own, ${figs} with a figure)`);
for (const T of TOPICS) console.log(`  ${T.name}: ${T.slots.length} slots, ${T.slots.reduce((s, x) => s + x.q.length, 0)} questions`);
if (bad.length) { console.log(`\n${bad.length} PROBLEMS\n` + bad.join('\n')); process.exit(1); }
if (!only) { const out = path.join(ROOT, 'assets/practice/bank.json'); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, JSON.stringify(OUT)); fs.writeFileSync(path.join(ROOT, 'assets/practice/oral.json'), JSON.stringify(ORAL)); console.log(`wrote assets/practice/bank.json, ${(fs.statSync(out).size / 1024).toFixed(0)} KB${SRC ? ', every FAA quotation found' : ''}`); }
