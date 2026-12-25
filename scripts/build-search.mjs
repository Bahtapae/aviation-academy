// The search of the whole course: collects every video (title, chapters, every spoken word with its time) and every lesson
// and exercise of the lesson apps, and writes assets/practice/search.json for the page search/.
//   node scripts/build-search.mjs     (after new videos or changed lessons; it needs walkaround/node_modules for esbuild)
// The words come from assets/practice/words.json (scripts/build-words.mjs), the pages are listed in PAGES below.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), SRC = path.join(ROOT, 'walkaround/src'), esbuild = createRequire(path.join(ROOT, 'walkaround/package.json'))('esbuild');
const SECS = ['becoming', 'basics', 'flight', 'systems', 'performance', 'weather', 'airports', 'airspace', 'navigation', 'judgment', 'planning', 'maneuvers'], read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const clean = (t) => String(t).replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2').replace(/\[\[([^\]]+)\]\]/g, '$1').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&[a-z]+;/g, ' ').replace(/~(?=\d)/g, '').replace(/\{(\w+)\}/g, '$1').replace(/\s+/g, ' ').trim();

// ---------- videos ----------
const videos = [];
SECS.forEach((s, si) => { for (const m of read(`content/${s === 'planning' ? 'flight-planning' : s}/videos/index.json`).modules) for (const v of m.videos) if (v.chapters.length) videos.push([v.id, si, clean(v.title), v.chapters.map((c, i) => [Math.floor(c.at), clean(c.title), clean(v.transcript[i] || '')])]); });

// ---------- lessons: the data of every lesson app, read the way the app reads it ----------
// a page that does nothing, for modules that touch it while they load
const nothing = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? function* () {} : nothing()), apply: nothing, construct: nothing, set: () => true });
Object.assign(globalThis, { document: nothing(), window: globalThis, location: { hash: '', search: '', pathname: '/', href: 'http://localhost/' }, matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: () => null, setItem() {} }, addEventListener() {}, innerWidth: 1200 });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aa-search-'));
async function data(file, name) {
  const r = await esbuild.build({ entryPoints: [path.join(SRC, file)], bundle: true, write: false, format: 'esm', platform: 'neutral', mainFields: ['module', 'main'], logLevel: 'silent', loader: { '.json': 'json', '.css': 'empty' } }), f = path.join(tmp, file.replace(/\W/g, '-') + '.mjs');
  fs.writeFileSync(f, r.outputFiles[0].text); return (await import(pathToFileURL(f)))[name];
}
// every sentence inside a lesson, without the keys that are not for reading
const SKIP = new Set(['id', 'kind', 'k', 'src', 'srcs', 'pic', 'pics', 'scene', 'view', 'pose', 'hi', 'cam', 'nodes', 'acs', 'skills', 'setup', 'gauges', 'cond', 'rp', 'sc', 'fmt', 'unit', 'icon', 'color', 'tone', 'b', 'a', 'y0', 'start', 'end', 'v', 'uses', 'phase', 'diagram', 'control', 'focus', 'show', 'cat', 'short', 'title', 'terms', 'draw', 'fig', 'link', 'url', 'plane', 'steps', 'book']);
function words(x, out = []) {
  if (typeof x === 'string') { if (/[a-z]{3}.* /i.test(x) && !/^https?:|^#|^[\w-]+\/[\w-]+$/.test(x)) out.push(clean(x)); } else if (Array.isArray(x)) x.forEach((y) => words(y, out)); else if (x && typeof x === 'object') for (const [k, y] of Object.entries(x)) if (!SKIP.has(k)) words(y, out);
  return out;
}
const textOf = (x) => { const seen = new Set(); return words(x).filter((t) => !seen.has(t) && seen.add(t)).join(' ').slice(0, 1800); };
const lessons = [], add = (s, title, href, x, sub = '') => { const t = clean(title || ''); if (!t) throw new Error(`no title: ${href}`); lessons.push([SECS.indexOf(s), t, href, clean(sub), textOf(x)]); };
for (const p of await data('becoming/lessons.js', 'PARTS')) for (const x of p.steps) add('becoming', x.title, `becoming/#study/${p.id}/${x.id}`, x, p.title);
for (const x of await data('basics/parts.js', 'PARTS')) add('basics', x.name, `basics/#part-${x.id}`, x, 'Part of the airplane');
for (const l of await data('aero/lessons.js', 'LESSONS')) for (const x of l.steps) add('flight', x.title, `aero/#study/${x.id}`, x, l.title);
for (const l of await data('systems/lessons.js', 'LESSONS')) add('systems', l.title, `systems/#study/${l.id}/0`, l, 'Lesson');
for (const l of await data('wb/lessons.js', 'LESSONS')) l.steps.forEach((x, i) => add('performance', x.title || l.title, `performance/#study/${l.id}/${i}`, x, x.title ? l.title : 'Lesson'));
for (const l of await data('wx/lessons.js', 'LESSONS')) l.steps.forEach((x, i) => add('weather', x.h || l.title, `weather/#study/${l.id}/${i}`, x, l.title));
for (const l of await data('ap/study.js', 'ACTS')) add('airports', l.title, `airports/#study/${l.id}/1`, l, 'Activity');
for (const l of await data('airspace/lessons.js', 'PARTS')) add('airspace', l.title, `airspace/#study/${l.id}`, l, `Part ${l.id}`);
for (const l of await data('nav/study.js', 'PARTS')) add('navigation', l.title, `navigation/#study/${l.id}`, { l, s: l.steps.map((x) => [x.name, x.ask, x.after]) }, `Part ${l.id}`);
for (const c of await data('judgment/cards.js', 'CARDS')) add('judgment', c.title, 'flight/?start=study', { ...c, t: c.terms }, 'Study card of the guided flight');
for (const p of await data('emergency/lessons.js', 'PARTS')) for (const x of p.steps) add('judgment', x.title, `emergencies/#study/${p.id}/${x.id}`, x, `When something goes wrong: ${p.title}`);
for (const p of await data('maneuvers/lessons.js', 'PARTS')) for (const x of p.steps) add('maneuvers', x.title, `maneuvers/#study/${p.id}/${x.id}`, x, p.title);
const STEP = [...fs.readFileSync(path.join(SRC, 'plan/main.js'), 'utf8').matchAll(/\{ n: (\d+), id: '\w+', title: '([^']+)'/g)].reduce((o, [, n, t]) => ({ ...o, [n]: t }), {});
for (const l of read('planning/data/lessons.json').lessons) add('planning', l.title, `planning/#/${l.step}?l=${l.id}`, l, `Step ${l.step}, ${STEP[l.step]}`);

// ---------- pages ----------
const PAGES = [
  ['Practice test', 'practice-test/', '60 questions from all sections in 2 hours, like the FAA’s private pilot test. FAA knowledge test, written test, exam, score, 70 percent.'],
  ['Oral exam', 'oral-exam/', 'An examiner asks and you answer out loud. Practical test, checkride, oral, DPE, examiner.'],
  ['My mistakes', 'mistakes/', 'Every question that you had wrong, on one list. Review, repeat, wrong answers.'],
  ['Word list', 'words/', 'All words of the course in plain English, with the FAA source. Glossary, dictionary, abbreviations, definitions.'],
  ['Explore the Cessna', 'walkaround/', 'Walk around the 3D Cessna 172, open the doors, sit down in the cockpit, touch every part. 3D model, walkaround, panel.'],
  ['Test Yourself: fly the Cessna', 'test-yourself/', 'A whole flight that you fly yourself, from the preflight to the parking place. Flight simulator, checkride, taxi, takeoff, landing, radio.'],
  ['The guided flight', 'flight/?start=fly', 'Fly with Maya and Sam and make every decision. Pilot judgment.'],
  ['When something goes wrong', 'emergencies/', 'Exercises for emergencies: engine failure, fire, forced landing, lost radio.'],
  ['How the course works', 'how-it-works/', 'Watch, study, test. How to learn with this website, progress, saving.'],
  ['Sources', 'sources/', 'The FAA books and rules behind the course: handbooks, AIM, 14 CFR, ACS.'],
];
SECS.forEach((s) => PAGES.push([`Section ${SECS.indexOf(s) + 1}`, `course/${s}/`, 'section']));
fs.rmSync(tmp, { recursive: true, force: true });
const f = path.join(ROOT, 'assets/practice/search.json'); fs.writeFileSync(f, JSON.stringify({ s: SECS, v: videos, l: lessons, p: PAGES }));
console.log(`${videos.length} videos, ${lessons.length} lessons and exercises, ${PAGES.length} pages, ${(fs.statSync(f).size / 1024).toFixed(0)} KB (${(await import('node:zlib')).gzipSync(fs.readFileSync(f)).length >> 10} KB on the way)`);
const by = {}; for (const l of lessons) by[SECS[l[0]]] = (by[SECS[l[0]]] || 0) + 1; console.log(by); if (process.argv.includes('--show')) for (const l of lessons) console.log(SECS[l[0]], '|', l[1], '|', l[2], '|', l[3], '|', l[4].slice(0, 120));
