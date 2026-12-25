// The list for a flight instructor who checks the course (page for-instructors/): everything that the course says, with its source.
//   node scripts/build-instructor.mjs [tests.json]
// Written: assets/instructor/index.json (what to check first, the open points, the FAA's list) and one file for each section
// (every spoken sentence of its videos with the sources, the lessons, the questions of its test).
// tests.json: the questions of the section tests, as `FAST=1 DUMP=tests.json node tests/mistakes.cjs` writes them. Without it the
// questions that are already in assets/instructor/ stay. The list of the first sentences is content/instructor/core.json.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), at = (...p) => path.join(ROOT, ...p), json = (f) => JSON.parse(fs.readFileSync(at(f), 'utf8'));
const SECS = ['becoming', 'basics', 'flight', 'systems', 'performance', 'weather', 'airports', 'airspace', 'navigation', 'judgment', 'planning', 'maneuvers'], dir = (s) => `content/${s === 'planning' ? 'flight-planning' : s}/videos`;
const say = (t) => t.replace(/\{([^|{}]*)\|[^{}]*\}/g, '$1');

// ---------- the address of a source, from its words ----------
const HB = 'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/', CHAP = {};
for (const x of [...json('assets/practice/bank.json').q, ...json('assets/practice/words.json')]) { const m = /(Pilot’s Handbook|Airplane Flying Handbook).*chapter (\d+)/.exec(x.src[0]); if (m) CHAP[(m[1][0] === 'P' ? 'phak' : 'afh') + m[2]] = x.src[1]; }
CHAP.afh8 ||= HB + 'airplane_handbook/09_afh_ch8.pdf';
const FAA = 'https://www.faa.gov/', AC = 'https://www.faa.gov/documentLibrary/media/Advisory_Circular/', ATP = FAA + 'air_traffic/publications/atpubs/';
const RULES = [
  [/scenario|made up for training|course worksheet|the course's 50%|third-party copy/i, () => null],
  [/Pilot'?’?s Handbook of Aeronautical Knowledge|^PHAK/, (t) => CHAP['phak' + ((/ch(?:apter|\.) (\d+)/.exec(t) || /p{1,2}\. (\d+)-/.exec(t) || [])[1])] || FAA + 'regulations_policies/handbooks_manuals/aviation/phak'],
  [/Airplane Flying Handbook|^AFH/, (t) => CHAP['afh' + ((/ch(?:apter|\.) (\d+)/.exec(t) || /p{1,2}\. (\d+)-/.exec(t) || [])[1])] || FAA + 'regulations_policies/handbooks_manuals/aviation/airplane_handbook'],
  [/Instrument Flying Handbook/, () => HB + 'FAA-H-8083-15B.pdf'], [/Aviation Weather Handbook|^AWH/, () => FAA + 'sites/faa.gov/files/FAA-H-8083-28B.pdf'],
  [/Risk Management Handbook/, () => FAA + 'sites/faa.gov/files/2022-06/risk_management_handbook_2A.pdf'], [/Weight and Balance Handbook/, () => FAA + 'regulations_policies/handbooks_manuals/aviation'],
  [/Order JO 7110\.65/, () => ATP + 'atc_html/'], [/Pilot\/Controller Glossary/, () => ATP + 'pcg_html/'],
  [/61-142/, () => AC + 'AC_61-142.pdf'], [/90-66C/, () => AC + 'AC_90-66C.pdf'], [/90-92/, () => FAA + 'documentlibrary/media/advisory_circular/90-92.pdf'], [/91-92/, () => AC + 'AC_91-92.pdf'], [/91-78A/, () => AC + 'AC_91-78A.pdf'],
  [/Testing Matrix/, () => FAA + 'training_testing/testing/testing_matrix'], [/get a Medical Certificate/, () => FAA + 'pilots/medical_certification/get'], [/BasicMed \(faa/, () => FAA + 'licenses_certificates/airmen_certification/basic_med'],
  [/Airworthiness Information Bulletins/, () => FAA + 'aircraft/safety/alerts/SAIB'], [/^Chart Supplement/, () => FAA + 'air_traffic/flight_info/aeronav/digital_products/dafd/'],
  [/Aeronautical Information Manual|^AIM\b/, (t) => { const m = /\b(\d{1,2})-(\d{1,2})-\d{1,2}\b/.exec(t); return ATP + 'aim_html/' + (m ? `chap${m[1]}_section_${m[2]}.html` : ''); }],
  [/49 CFR/, (t) => { const m = /\b(830\.\d+)\b/.exec(t); return 'https://www.ecfr.gov/current/title-49/' + (m ? 'section-' + m[1] : 'part-830'); }],
  [/14 CFR|\bCFR\b/, (t) => { const m = /\b(\d{1,3}\.\d{1,4})\b/.exec(t.replace(/\(eCFR[^)]*\)/, '')), p = /[Pp]art (\d+)/.exec(t); return 'https://www.ecfr.gov/current/title-14' + (m ? '/section-' + m[1] : p ? '/part-' + p[1] : ''); }],
  [/ACS-6C|\bACS\b/, () => FAA + 'training_testing/testing/acs/private_airplane_acs_6.pdf'], [/Chart Users/, () => FAA + 'air_traffic/flight_info/aeronav/digital_products/aero_guide/'], [/8080-2H|Testing Supplement|testing supplement/, () => FAA + 'sites/faa.gov/files/training_testing/testing/supplements/sport_rec_private_akts.pdf'],
];
const urlOf = (t) => { for (const [re, f] of RULES) if (re.test(t)) return f(t); return null; };
// a source that is not an FAA text, or that was not opened again: the instructor should look twice
const weak = (t) => /VERIFY|not FAA wording|not an FAA number|rule of thumb|third-party copy|may no longer be current/i.test(t);

// ---------- the videos: every sentence that has a source ----------
const tests = process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2], 'utf8')) : null, LINE = {}, REFS = {}, out = {}, open = [];
const lessons = json('assets/practice/search.json').l;
SECS.forEach((s, n) => {
  const refs = json(`${dir(s)}/refs.json`), used = {}, videos = [];
  for (const m of json(`${dir(s)}/index.json`).modules) for (const v of m.videos) {
    if (v.status !== 'ready') continue;
    const V = json(`${dir(s)}/${v.dir}/video.json`), shots = [];
    V.shots.forEach((sh, i) => {
      const lines = (sh.lines || []).filter((l) => l.cite?.length).map((l) => {
        for (const k of l.cite) { if (!refs[k]) throw new Error(`${v.id}: no source ${k}`); used[k] = [refs[k], urlOf(refs[k])]; }
        LINE[`${v.id}#${l.id}`] = { t: say(l.text), k: l.cite.map((k) => used[k]), s: n, at: Math.floor(v.chapters[i]?.at || 0), v: v.id, title: v.title };
        return [l.id, say(l.text), l.cite];
      });
      if (lines.length) shots.push([Math.floor(v.chapters[i]?.at || 0), sh.chapter, lines]);
    });
    videos.push([v.id, v.title, `${m.n}. ${m.name}`, shots]);
    // what the makers themselves wrote down as a doubt; the two sentences that stand in every script are left out
    for (const x of V.verify || []) if (!/should check these scripts|are made up for training|are fictional|simulated for training/.test(x)) open.push([n, x, v.id, v.title]);
  }
  const old = fs.existsSync(at('assets/instructor', `${s}.json`)) ? json(`assets/instructor/${s}.json`).tests : [];
  const T = tests?.[s] ? tests[s].filter((q) => !q.error).map((q) => ({ id: q.id, q: q.q, d: q.d, c: q.c, a: q.a, show: q.show, why: q.why || (q.w && q.c ? q.w[q.a] : ''), src: [q.src[0], q.src[1] || urlOf(q.src[0])], go: q.go })) : old;
  out[s] = { refs: used, videos, tests: T, lessons: lessons.filter((l) => l[0] === n).map((l) => [l[1], l[2], l[3]]) };
});

// ---------- first of all, the open points, the FAA's list ----------
const core = json('content/instructor/core.json').groups.map((g) => ({ title: g.title, items: g.lines.map((id) => { const l = LINE[id]; if (!l) { if (/^mn-/.test(id)) return null; throw new Error(`core.json: no line ${id}`); } return { id, t: l.t, k: l.k, go: `course/${SECS[l.s]}/#video-${l.v}@${l.at}`, v: l.title }; }).filter(Boolean) }));
const points = new Map(); for (const [n, x, id, title] of open) { const k = n + x; if (!points.has(k)) points.set(k, { s: n, t: x, v: [] }); points.get(k).v.push([id, title]); }
const weakRefs = []; SECS.forEach((s, n) => { for (const [k, [t]] of Object.entries(out[s].refs)) if (weak(t)) weakRefs.push([n, k, t, Object.entries(LINE).filter(([, l]) => l.s === n && l.k.some((x) => x[0] === t)).length]); });
const acs = JSON.parse(execFileSync('python3', [at('content/acs/build.py'), '--json'], { encoding: 'utf8' }));
const count = { videos: SECS.map((s) => out[s].videos.length), lines: SECS.map((s) => out[s].videos.reduce((a, v) => a + v[3].reduce((b, x) => b + x[2].length, 0), 0)), tests: SECS.map((s) => out[s].tests.length), lessons: SECS.map((s) => out[s].lessons.length), bank: json('assets/practice/bank.json').q.length, oral: json('assets/practice/oral.json').q.length, words: json('assets/practice/words.json').length };
fs.mkdirSync(at('assets/instructor'), { recursive: true });
for (const s of SECS) fs.writeFileSync(at('assets/instructor', `${s}.json`), JSON.stringify(out[s]));
fs.writeFileSync(at('assets/instructor/index.json'), JSON.stringify({ core, points: [...points.values()], weak: weakRefs, acs, count }));
const none = new Set(); for (const s of SECS) for (const [t, u] of Object.values(out[s].refs)) if (!u) none.add(t); 
console.log(JSON.stringify(count)); console.log(`first: ${core.reduce((a, g) => a + g.items.length, 0)}; open points: ${points.size}; weak sources: ${weakRefs.length}; sources without an address: ${none.size}`); if (process.env.SHOW) console.log([...none].join('\n'));
