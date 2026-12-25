// The word list of the course: reads content/words/words.mjs, checks it, finds the video that explains each word, and writes
// assets/practice/words.json (the page words/ is made from it by build-pages.mjs, the search reads it too).
//   node scripts/build-words.mjs                    checks and writes
//   node scripts/build-words.mjs --check <folder>   also looks up every word and every number in the FAA texts of <folder>
//   ... --show                                      prints the video that was found for each word
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), SRC = process.argv.includes('--check') ? process.argv[process.argv.indexOf('--check') + 1] : null;
const { cite } = await import(pathToFileURL(path.join(ROOT, 'content/practice/sources.mjs'))), WORDS = (await import(pathToFileURL(path.join(ROOT, 'content/words/words.mjs')))).default;
const norm = (t) => String(t).toLowerCase().replace(/[‘’`´]/g, '\'').replace(/[“”]/g, '"').replace(/[–—−]/g, '-').replace(/\u00ad/g, '').replace(/-\s*\n\s*(?=[a-z])/g, '').replace(/\s+/g, ' ');
const bad = [], fail = (w, m) => bad.push(`${w}: ${m}`), texts = {}, text = (k) => (texts[k] ??= fs.existsSync(path.join(SRC, k + '.txt')) ? norm(fs.readFileSync(path.join(SRC, k + '.txt'), 'utf8')) : null);

// ---------- the videos: title, chapters and everything that is said ----------
const V = [];
for (const s of Object.keys(WORDS)) {
  const ix = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', s === 'planning' ? 'flight-planning' : s, 'videos/index.json'), 'utf8'));
  for (const m of ix.modules) for (const v of m.videos) V.push({ id: v.id, s, title: v.title, t: ` ${norm(v.title)} `, c: ` ${norm((v.chapters || []).map((c) => c.title || c[1] || '').join(' . '))} `, x: ` ${norm((v.transcript || []).map((l) => (typeof l === 'string' ? l : l.text || l[1] || l[2] || '')).join(' '))} `, go: v.try || m.try || (s === 'planning' ? `planning/#/${m.n}` : s === 'basics' ? 'basics/#study' : null) });
}
const count = (hay, w) => { let n = 0; for (let i = hay.indexOf(w); i >= 0; i = hay.indexOf(w, i + 1)) if (/[^a-z0-9]/.test(hay[i - 1]) && /[^a-z0-9]|s/.test(hay[i + w.length] || ' ')) n++; return n; };
function best(term, aka, sec) {
  const names = [term, ...aka].map(norm).filter((w) => w.length > 1), main = names[0]; let top = null, score = 0;
  for (const v of V) {
    const n = Math.min(12, count(v.x, main)) + Math.min(6, 0.5 * Math.max(0, ...names.slice(1).map((w) => count(v.x, w)))), k = (count(v.t, main) ? 12 : names.slice(1).some((w) => count(v.t, w)) ? 7 : 0) + (count(v.c, main) ? 3 : 0) + n + (n >= 2 && v.s === sec ? 4 : 0);
    if (k > score && n >= 1) { score = k; top = v; }
  }
  return score >= 5 ? top : null;
}
const out = [], seen = new Map();
for (const [sec, rows] of Object.entries(WORDS)) for (const [w, aka, def, src, e, vid] of rows) {
  const c = cite(src); if (!c) fail(w, `source ${src} has no address`); if (!w || !def) fail(w, 'empty'); if (seen.has(norm(w))) fail(w, `twice (${seen.get(norm(w))}, ${sec})`); seen.set(norm(w), sec);
  if (/[—]|[a-z]–[a-z]/.test(def)) fail(w, 'dash in the text');
  if (SRC) {
    const t = text(src); if (!t) fail(w, `no text ${src}`); else {
      if (!t.includes(norm(e))) fail(w, `not in ${src}: "${e}"`);
      const plain = t.replace(/(\d),(\d)/g, '$1$2'); for (const n of def.replace(/(\d),(\d)/g, '$1$2').match(/\d+(\.\d+)?/g) || []) if (!new RegExp(`(^|[^\\d.])${n.replace('.', '\\.')}($|[^\\d])`).test(plain)) fail(w, `the number ${n} is not in ${src}`);
    }
  }
  const names = aka ? aka.split('|') : [], v = vid === '-' ? null : vid ? V.find((x) => x.id === vid) : best(w, names, sec); if (vid && vid !== '-' && !v) fail(w, `no video ${vid}`);
  // the other names, without the ones that only repeat a part of the word itself
  const plain = (t) => ` ${t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()} `, also = names.filter((n) => !plain(w).includes(plain(n))).join(', ');
  out.push({ w, a: names, ...(also && { also }), d: def, s: sec, src: [c?.name, c?.url], ...(v ? { v: [v.id, v.s, v.title] } : {}) });
}
if (process.argv.includes('--show')) for (const o of out) console.log(`${o.s.padEnd(11)} ${o.w.padEnd(30)} ${o.v ? `${o.v[0]}  ${o.v[2]}` : '-'}`);
console.log(`${out.length} words, ${out.filter((o) => o.v).length} with a video`);
if (bad.length) { console.log(`\n${bad.length} PROBLEMS\n${bad.join('\n')}`); process.exit(1); }
const f = path.join(ROOT, 'assets/practice/words.json'); fs.writeFileSync(f, JSON.stringify(out.sort((a, b) => a.w.localeCompare(b.w, 'en', { sensitivity: 'base' })))); console.log(`wrote assets/practice/words.json, ${(fs.statSync(f).size / 1024).toFixed(0)} KB${SRC ? ', every word and number found in its FAA text' : ''}`);
