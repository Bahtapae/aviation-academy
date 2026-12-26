// Makes every page of the course that has its own address, from index.html and the course's own data:
//   node scripts/build-pages.mjs
// index.html is the front page AND the master: edit it by hand, then run this again. Written by this script (never by hand):
//   course/<id>/index.html   one page for each section, with its own title, description and share picture
//   how-it-works/, sources/  the two text pages (their text is in this file and in assets/sections.js)
//   about/, contact/, privacy/, terms/, story/   drafts for the owner of the site: their text is in content/pages/<name>.html
//   assets/video-counts.js   how many videos each section has ready, for the progress lines, the short way, and the facts of the tests
//   404.html                 what a wrong or old address shows
//   sitemap.xml              every page, for search engines
// The share pictures (assets/share/<id>.jpg) are made by walkaround/capture-share.cjs.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { SITE, NAME, shareTags as share } from './site.mjs';
import { TESTS } from '../assets/ready/testfacts.js';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), at = (...p) => path.join(ROOT, ...p);
const read = (...p) => fs.readFileSync(at(...p), 'utf8'), json = (...p) => JSON.parse(read(...p));
const write = (rel, text) => { fs.mkdirSync(path.dirname(at(rel)), { recursive: true }); if (!fs.existsSync(at(rel)) || read(rel) !== text) { fs.writeFileSync(at(rel), text); console.log('wrote', rel); } };
const esc = (s) => String(s).replace(/&(?!\w+;|#)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------- the data ----------
// the list of sections is in assets/course.js and what each page says in assets/sections.js: both are read as they are
const list = /const SECTIONS = (\[[\s\S]*?\n  \])\.map/.exec(read('assets/course.js'))[1];
const SECTIONS = new Function(`return ${list}`)().map((s, i) => ({ ...s, n: i + 1 }));
const w = {}; new Function('window', read('assets/sections.js'))(w); const PAGES = w.AA_PAGES;
const vdir = (id) => (id === 'planning' ? 'flight-planning' : id);
const VIDEOS = Object.fromEntries(SECTIONS.map((s) => { const f = at('content', vdir(s.id), 'videos/index.json'); return [s.id, fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : { modules: [] }]; }));
const ready = (id) => VIDEOS[id].modules.flatMap((m) => m.videos.filter((v) => v.status === 'ready'));
const counts = Object.fromEntries(SECTIONS.map((s) => [s.id, ready(s.id).length])), total = Object.values(counts).reduce((a, b) => a + b, 0);
// the short way: "part-video" in the order of the list, turned into the ids of the videos that are ready
const WAY = json('content/short-way.json');
const SHORT = Object.fromEntries(SECTIONS.map((s) => {
  const want = WAY[s.id].split(' '), mods = VIDEOS[s.id].modules, later = new Set((VIDEOS[s.id].coming || []).map((m) => String(m.n)));
  const vs = want.map((w) => { const [m, v] = w.split('-').map(Number), x = mods.find((y) => y.n === m)?.videos.find((y) => y.n === v); if (!x && !later.has(String(m))) throw new Error(`content/short-way.json: ${s.id} has no video ${w}`); return x; }).filter((x) => x && x.status === 'ready');
  return [s.id, { ids: vs.map((v) => v.id), min: Math.round(vs.reduce((t, v) => t + v.length, 0) / 60) }];
}));
write('assets/video-counts.js', `// made by scripts/build-pages.mjs from content/*/videos/index.json: how many videos each section has ready\nwindow.AA_VIDEO_COUNTS = ${JSON.stringify(counts)};\n// from assets/ready/testfacts.js: questions, how many must be right, about how many minutes\nwindow.AA_TESTS = ${JSON.stringify(TESTS)};\n// from content/short-way.json: the videos a student must see, and about how many minutes they take\nwindow.AA_SHORT = ${JSON.stringify(SHORT)};\n`);

// ---------- one page from the master ----------
const MASTER = read('index.html');
const DESC = /<meta name="description" content="([^"]*)">/.exec(MASTER)[1];
const SHARE = /<!-- share -->[\s\S]*?<!-- \/share -->/;
function make(url, { title, desc, pic, alt, attrs, main, js, css, noindex }) {
  const up = '../'.repeat(url.split('/').filter(Boolean).length);
  const put = (html, what, by) => { if (!(what instanceof RegExp ? what.test(html) : html.includes(what))) throw new Error(`index.html has no ${what}`); return html.replace(what, () => by); };
  let html = MASTER.replace('<!doctype html>', `<!doctype html>\n<!-- made by scripts/build-pages.mjs from index.html: do not edit by hand -->`);
  html = put(html, '<html lang="en">', `<html lang="en" ${attrs}>`);
  // every address in the page is written from the front page; <base> makes that true here too
  html = put(html, '<meta charset="utf-8">', `<meta charset="utf-8">\n<base href="${up}">`);
  html = put(html, /<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  html = put(html, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(desc)}">`);
  html = put(html, SHARE, `<!-- share -->\n${share(url, title, desc, pic, alt)}\n<!-- /share -->`);
  html = put(html, 'class="skip" href="#main"', `class="skip" href="${url}#main"`);
  html = put(html, /<main id="main" tabindex="-1">[\s\S]*?<\/main>/, `<main id="main" tabindex="-1">${main}</main>`);
  if (noindex) html = put(html, `<base href="${up}">`, `<base href="${up}">\n<meta name="robots" content="noindex">`);
  if (css) html = put(html, '<link rel="stylesheet" href="assets/styles.css">', `<link rel="stylesheet" href="assets/styles.css">\n${[css].flat().map((c) => `<link rel="stylesheet" href="${c}">`).join('\n')}`);
  if (js) html = put(html, '<script src="assets/site.js"></script>', `<script src="assets/site.js"></script>\n<script type="module" src="${js}"></script>`);
  if (url === '404.html') {
    // GitHub Pages shows this page at the wrong address itself, however deep, so its links need the site's full path
    html = put(html, `<base href="${up}">`, `<base href="${new URL(SITE).pathname}">\n<meta name="robots" content="noindex">`);
    html = put(html, /<!-- share -->[\s\S]*?<!-- \/share -->\n?/, '');
    return write(url, html);
  }
  write(`${url}index.html`, html);
}

// ---------- the front page's own share lines ----------
const homeTitle = /<title>([^<]*)<\/title>/.exec(MASTER)[1];
write('index.html', MASTER.replace(SHARE, `<!-- share -->\n${share('', homeTitle, DESC, 'home', 'The course’s Cessna 172 flying over a small round world of farmland')}\n<!-- /share -->`));

// ---------- the section pages ----------
// what a search engine, or a browser without JavaScript, reads: the page itself is drawn by assets/course.js
for (const s of SECTIONS) {
  const c = PAGES[s.id], v = VIDEOS[s.id].modules.filter((m) => m.videos.some((x) => x.status === 'ready'));
  const desc = `Section ${s.n} of ${SECTIONS.length}: ${s.about}${counts[s.id] ? ` ${counts[s.id]} short videos, then Study and a test.` : ' Study, then a short test.'} Ground school for the FAA private pilot test.`;
  make(`course/${s.id}/`, { title: `${s.title} | ${NAME}`, desc, pic: s.id, alt: `Section ${s.n}: ${s.title}`, attrs: `data-page="section" data-section="${s.id}"`,
    main: `<p class="loading">Loading section ${s.n}…</p><noscript><h1>${esc(s.title)}</h1><p>${esc(s.about)}</p><p>${esc(c.study.text)}</p>${v.length ? `<h2>Videos</h2><ul>${v.map((m) => `<li>${esc(m.name)}: ${m.videos.filter((x) => x.status === 'ready').map((x) => esc(x.title)).join('; ')}</li>`).join('')}</ul>` : ''}<p>The lessons need JavaScript. Turn it on and reload the page.</p></noscript>` });
}

// ---------- how it works ----------
const link = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
// said as long as it is true: sections without videos, and sections where some are still planned
const noVid = SECTIONS.filter((s) => !counts[s.id]).map((s) => s.n), someVid = SECTIONS.filter((s) => counts[s.id] && VIDEOS[s.id].modules.some((m) => m.videos.some((x) => x.status !== 'ready'))).map((s) => s.n);
const secs = (a) => `Section${a.length > 1 ? 's' : ''} ${a.join(' and ')}`;
const WAITING = [noVid.length && `Those of ${secs(noVid)}`, someVid.length && `${noVid.length ? 'some' : 'Some'} of ${secs(someVid)}`].filter(Boolean).join(' and ') + (noVid.length || someVid.length ? ' are' : '');
const MATRIX = 'https://www.faa.gov/training_testing/testing/testing_matrix';
make('how-it-works/', { title: `How it works | ${NAME}`, desc: `How the course works: watch the videos, study on a 3D Cessna, then pass each section’s test with 70 percent.`, pic: 'home', alt: 'The course’s Cessna 172 flying over a small round world of farmland', attrs: 'data-page="text"',
  main: `<article class="page text-page">
<nav class="crumbs" aria-label="Where you are"><a href="#/">Course</a> <span>How it works</span></nav>
<h1>How it works</h1>
<p class="lead">You start from zero. ${SECTIONS.length} sections take you through what the FAA asks a private pilot to know. Every section has the same three steps.</p>
<ol class="how3">
  <li><b>Watch</b><p>Short videos, about two minutes each. They explain every idea before you need it. There are ${total} so far.${WAITING ? ` ${WAITING} still being made.` : ''}</p></li>
  <li><b>Study</b><p>You work on a 3D Cessna, a chart, a radio or a weather report. You try first, then you see the answer and the reason.</p></li>
  <li><b>Test</b><p>A section is finished when you pass its test with 70 percent. That is also the ${link(MATRIX, 'FAA’s pass mark')} for the private pilot knowledge test. Try as often as you like: your best score counts.</p></li>
</ol>
<h2>Ready for the real test</h2>
<p>Five pages belong to the whole course, not to one section:</p>
<ul>
  <li>The <a href="practice-test/">practice test</a> is like the FAA’s own: 60 questions, 2 hours, 70 percent. The FAA does not publish its real questions. Some of ours are its own samples, the others are written for this course.</li>
  <li>In the <a href="oral-exam/">oral exam</a>, an examiner asks and you answer out loud.</li>
  <li><a href="mistakes/">My mistakes</a> keeps every question that you had wrong. It comes back after a few days, until you know it.</li>
  <li>The <a href="words/">word list</a> explains the words, and the <a href="search/">search</a> finds the lesson or the moment in a video.</li>
</ul>
<h2>Where to start</h2>
<p>Start with <a href="course/becoming/">Section 1</a> and go in order, because each section uses the ones before it. Every section is open, so you can also go straight to the one you need.</p>
<h2>Your progress</h2>
<p>The course remembers your videos, your Study and your best scores in this browser, on this device. There is no account, and your answers are not sent to anyone. On another device you start again, and if you erase the browser’s site data, the progress is gone too.</p>
<h2>What this course cannot do</h2>
<ul>
  <li>It cannot sign you off. Before the FAA test, an authorized instructor has to confirm that you are ready (${link('https://www.ecfr.gov/current/title-14/section-61.35', '14 CFR 61.35')} and ${link('https://www.ecfr.gov/current/title-14/section-61.103', '61.103')}).</li>
  <li>It cannot replace flight training, your airplane’s own handbook or the current FAA publications.</li>
  <li>No flight instructor has checked the whole course yet. The facts come from FAA texts, listed under <a href="sources/">Sources</a>. If your instructor says something different, listen to your instructor.</li>
</ul>
<p><a class="btn go" href="#/">Go to the course</a></p>
</article>` });

// ---------- sources ----------
const F = 'https://www.faa.gov/', DOCS = [
  ['Private Pilot for Airplane Category ACS', 'FAA-S-ACS-6C', `${F}training_testing/testing/acs/private_airplane_acs_6.pdf`, 'The FAA’s list of what a private pilot has to know and do. It decides what each section covers.', 'All sections'],
  ['Pilot’s Handbook of Aeronautical Knowledge', 'FAA-H-8083-25C', `${F}regulations_policies/handbooks_manuals/aviation/phak`, 'The main textbook: the airplane, how it flies, weight and balance, navigation, the body.', 'Sections 1 to 5 and 8 to 12'],
  ['Airplane Flying Handbook', 'FAA-H-8083-3C', `${F}regulations_policies/handbooks_manuals/aviation/airplane_handbook`, 'How to fly: takeoffs, landings, stalls, night, emergencies.', 'Sections 2 to 4 and 10 to 12'],
  ['Aviation Weather Handbook', 'FAA-H-8083-28B', `${F}regulationspolicies/handbooksmanuals/aviation/faa-h-8083-28b-aviation-weather-handbook`, 'How weather works and how to read reports and forecasts.', 'Sections 6 and 8'],
  ['Risk Management Handbook', 'FAA-H-8083-2A', `${F}sites/faa.gov/files/2022-06/risk_management_handbook_2A.pdf`, 'Hazards, risk, personal minimums.', 'Section 10'],
  ['Aeronautical Information Manual', 'AIM', `${F}air_traffic/publications/atpubs/aim_html/`, 'Airports, radio, airspace, procedures.', 'Sections 3, 4 and 7 to 11'],
  ['Pilot/Controller Glossary', 'P/CG', `${F}air_traffic/publications/atpubs/pcg_html/`, 'What the words on the radio mean.', 'Sections 7 to 10, and the word list'],
  ['Air Traffic Control', 'FAA Order JO 7110.65', `${F}air_traffic/publications/atpubs/atc_html/`, 'What controllers say, and how.', 'Sections 7 and 8'],
  ['Federal Aviation Regulations', '14 CFR parts 1, 21, 39, 43, 47, 61, 67, 68, 71, 73 and 91', 'https://www.ecfr.gov/current/title-14', 'The rules for the pilot, the airplane and the airspace.', 'Sections 1, 2 and 4 to 11'],
  ['Notification and reporting of aircraft accidents', '49 CFR part 830', 'https://www.ecfr.gov/current/title-49/subtitle-B/chapter-VIII/part-830', 'When to report an accident or incident.', 'Sections 1 and 10'],
  ['Aeronautical Chart Users’ Guide', 'FAA', `${F}air_traffic/flight_info/aeronav/digital_products/aero_guide/`, 'What every symbol on a chart means.', 'Sections 7 to 9 and 11'],
  ['Airman Knowledge Testing Supplement', 'FAA-CT-8080-2H', `${F}sites/faa.gov/files/training_testing/testing/supplements/sport_rec_private_akts.pdf`, 'The figures a student gets in the real test.', 'Sections 9 and 11, and the practice test'],
  ['Sample questions, Private Pilot Airplane', 'FAA, 8/10/2021', `${F}sites/faa.gov/files/training_testing/testing/test_questions/par_questions.pdf`, 'The FAA publishes samples, without answers. It does not publish its real test questions.', 'Sections 6, 8, 9 and 10, and the practice test'],
  ['Weight and Balance Handbook', 'FAA-H-8083-1B', `${F}regulations_policies/handbooks_manuals/aviation`, 'Arms, moments and the center of gravity.', 'Section 5'],
  ['Instrument Flying Handbook', 'FAA-H-8083-15B', `${F}sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/FAA-H-8083-15B.pdf`, 'How VOR and GPS work, and how to fly by the instruments alone.', 'Sections 9 and 12'],
  ['Non-Towered Airport Flight Operations', 'AC 90-66C', `${F}documentLibrary/media/Advisory_Circular/AC_90-66C.pdf`, 'Traffic patterns and calls where there is no tower.', 'Section 7'],
  ['Pilot’s Guide to a Preflight Briefing', 'AC 91-92', `${F}documentLibrary/media/Advisory_Circular/AC_91-92.pdf`, 'How to brief yourself before a flight.', 'Section 10'],
  ['Use of Electronic Flight Bags', 'AC 91-78A', `${F}documentLibrary/media/Advisory_Circular/AC_91-78A.pdf`, 'When a tablet may take the place of paper charts.', 'Section 10'],
];
make('sources/', { title: `Sources | ${NAME}`, desc: 'The FAA documents and the airplane handbook behind every section of the course, with links.', pic: 'home', alt: 'The course’s Cessna 172 flying over a small round world of farmland', attrs: 'data-page="text"',
  main: `<article class="page text-page src-page">
<nav class="crumbs" aria-label="Where you are"><a href="#/">Course</a> <span>Sources</span></nav>
<h1>Sources</h1>
<p class="lead">The facts come from FAA texts and from the handbook of the course’s airplane. Lessons, questions and videos name the text they rest on. The regions, airports, people and radio calls in the lessons are made up for practice.</p>
<h2>The documents</h2>
<ul class="doc-list">${DOCS.map(([t, id, u, what, where]) => `<li><b>${link(u, esc(t))}</b> <span class="doc-id">${esc(id)}</span><p>${esc(what)} <span class="doc-where">${esc(where)}</span></p></li>`).join('')}
<li><b>Cessna Model 172S Information Manual</b> <span class="doc-id">revision 5, 2004</span><p>Speeds, limits, checklists and systems of the course’s airplane. It is Cessna’s own book, so we can name it but not link a copy. Your own airplane’s handbook is the one that counts. <span class="doc-where">Sections 2 to 6, 9 and 10</span></p></li></ul>
<h2>Section by section</h2>
${SECTIONS.map((s) => `<details class="src-sec"><summary><span class="wp">${s.n}</span>${esc(s.title)}</summary><ul>${PAGES[s.id].sources.map((x) => `<li>${x}</li>`).join('')}</ul><p><a href="course/${s.id}/">Open Section ${s.n}</a></p></details>`).join('\n')}
<p class="src-note">The FAA changes its publications and rules. Before a real flight, use the current ones.</p>
</article>` });

// ---------- drafts: about, contact, privacy, terms, my story ----------
// the text is in content/pages/<name>.html. {{TODO:...}} is an empty place that only the owner can fill in. A draft has its own
// address, but no link in the footer, search engines are asked not to list it, and it is not in the site map.
// When a text is ready: take its name out of DRAFTS (and put its link into the footer of index.html).
const DRAFTS = ['about', 'contact', 'privacy', 'terms', 'story'];
const TEXTS = [['about/', 'About', 'What this ground school is, who it is for, how it is made and what it cannot do.'], ['contact/', 'Contact', 'How to report a mistake or ask a question about the course.'], ['privacy/', 'Privacy', 'What the course saves, where it saves it, and which companies send you the pages and the videos.'],
  ['terms/', 'Terms', 'The rules for using the course, in plain words.'], ['story/', 'My story', 'Why a student pilot makes a ground school.']];
for (const [url, name, desc] of TEXTS) {
  const id = url.slice(0, -1), draft = DRAFTS.includes(id);
  const text = read('content/pages', `${id}.html`).replace(/\{\{NAME\}\}/g, NAME).replace(/\{\{SECTIONS\}\}/g, ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'][SECTIONS.length] || SECTIONS.length).replace(/\{\{VIDEOS\}\}/g, total).replace(/\{\{TODO:([^}]*)\}\}/g, (_, t) => `<div class="todo"><b>Empty place</b><p>${t}</p></div>`);
  if (!draft && /class="todo"/.test(text)) throw new Error(`content/pages/${id}.html still has an empty place`);
  make(url, { title: `${name} | ${NAME}`, desc, pic: 'home', alt: 'The course’s Cessna 172 flying over a small round world of farmland', attrs: 'data-page="text"', noindex: draft,
    main: `<article class="page text-page">
<nav class="crumbs" aria-label="Where you are"><a href="#/">Course</a> <span>${name}</span></nav>
${draft ? `<p class="draft-note"><b>Draft.</b> This page is not finished. ${id === 'privacy' || id === 'terms' ? 'No lawyer has read it. ' : ''}<span>All drafts: ${TEXTS.map(([u, n]) => (u === url ? n : `<a href="${u}">${n}</a>`)).join(', ')}</span></p>\n` : ''}<h1>${name}</h1>
${text}</article>` });
}

// ---------- ready for the real test: practice test, mistakes, oral exam, word list, search ----------
// the pages themselves are drawn by the modules in assets/ready/; the bank is made by scripts/build-practice.mjs
const READY = [
  ['practice-test/', 'Practice test', 'practice', 'test.js', '60 questions from all sections in 2 hours, like the FAA’s private pilot test. At the end you see your score by topic, and the lesson and the video for every mistake.'],
  ['oral-exam/', 'Oral exam', 'oral', 'oral.js', 'An examiner asks. You answer out loud, in your own words. Then you see a good answer, and what was missing in yours.'],
  ['mistakes/', 'My mistakes', 'mistakes', 'mistakes.js', 'Every question that you had wrong, from all sections, on one list. They come back after a few days until you know them.'],
  ['words/', 'Word list', 'words', 'words.js', 'The words of flying, from all twelve sections, in plain English. Each one has a link to the FAA text, and most have the video that explains it.', wordList],
  ['search/', 'Search', 'search', 'search.js', 'Find a word, a lesson, or the moment in a video where something is explained.'],
];
// the word list stands in the page itself, so it can be read, printed and found without JavaScript
function wordList() {
  const W = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/practice/words.json'), 'utf8')), by = new Map(); for (const w of W) { const l = /[a-z]/i.test(w.w[0]) ? w.w[0].toUpperCase() : '0-9'; if (!by.has(l)) by.set(l, []); by.get(l).push(w); }
  const slug = (w) => w.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), L = [...by].sort(([a], [b]) => (a === '0-9' ? 1 : b === '0-9' ? -1 : a < b ? -1 : 1));
  return `<form class="wl-form" role="search"><label for="wl-q">Find a word</label><input id="wl-q" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="for example METAR"><label for="wl-s">Section</label><select id="wl-s"><option value="">All sections</option>${SECTIONS.map((s) => `<option value="${s.id}">${s.n}. ${esc(s.title)}</option>`).join('')}</select><span class="wl-n" role="status">${W.length} words</span></form>
<nav class="wl-abc" aria-label="Letters">${L.map(([l]) => `<a href="words/#letter-${l}">${l}</a>`).join('')}</nav>
${L.map(([l, ws]) => `<section class="wl-g" id="letter-${l}"><h2>${l}</h2><dl class="wl-list">${ws.map((w) => `<div id="w-${slug(w.w)}" data-s="${w.s}"${w.a.length ? ` data-a="${esc(w.a.join(' '))}"` : ''}><dt>${esc(w.w)}${w.also ? ` <span>${esc(w.also)}</span>` : ''}</dt><dd>${esc(w.d)}<p class="se-from">${w.v ? `<a href="course/${w.v[1]}/#video-${w.v[0]}">Video: ${esc(w.v[2])}</a>` : ''}<a href="${esc(w.src[1])}">${esc(w.src[0])}</a></p></dd></div>`).join('')}</dl></section>`).join('\n')}
<p class="wl-none notice" hidden>No word like that. Try the <a href="search/">search over the whole course</a>.</p>`;
}
for (const [url, name, id, js, lead, main] of READY) make(url, { title: `${name} | ${NAME}`, desc: lead, pic: 'home', alt: 'The course’s Cessna 172 flying over a small round world of farmland', attrs: 'data-page="text" data-ready', js: `assets/ready/${js}`, css: ['assets/question.css', 'assets/ready/ready.css'],
  main: `<div class="rd-page">
<nav class="crumbs" aria-label="Where you are"><a href="#/">Course</a> <span>${name}</span></nav>
<h1>${name}</h1>
<p class="lead">${lead}</p>
<nav class="rd-tabs" aria-label="Ready for the real test">${READY.map(([u, n]) => `<a href="${u}"${u === url ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>
<div id="${id}">${main ? main() : '<p class="loading">Loading…</p><noscript><p>This page needs JavaScript. Turn it on and reload the page.</p></noscript>'}</div>
</div>` });

// ---------- the page for a flight instructor who checks the course ----------
// Nothing links to it and search engines are asked not to list it: the owner sends the address. The lists: scripts/build-instructor.mjs
make('for-instructors/', { title: `For the flight instructor | ${NAME}`, desc: 'Everything that the course says, with its sources, for a flight instructor to check.', pic: 'home', alt: 'The course’s Cessna 172 flying over a small round world of farmland', attrs: 'data-page="text" data-ready', noindex: true, js: 'assets/ready/review.js', css: 'assets/ready/review.css',
  main: `<div class="rd-page">
<nav class="crumbs" aria-label="Where you are"><a href="#/">Course</a> <span>For the flight instructor</span></nav>
<h1>For the flight instructor</h1>
${read('content/instructor', 'page.html')}
<div id="review"><p class="loading">Loading…</p><noscript><p>The list needs JavaScript. Turn it on and reload the page.</p></noscript></div>
</div>` });

// ---------- a wrong address ----------
make('404.html', { title: `Page not found | ${NAME}`, desc: DESC, pic: 'home', alt: '', attrs: 'data-page="text"',
  main: `<article class="page text-page">
<h1>This page does not exist</h1>
<p class="lead">The address is wrong, or the page has moved. Your progress is safe: it is saved in this browser.</p>
<p><a class="btn go" href="./">Go to the course</a></p>
<h2>The twelve sections</h2>
<ol>${SECTIONS.map((s) => `<li><a href="course/${s.id}/">${esc(s.title)}</a></li>`).join('')}</ol>
</article>` });

// ---------- site map ----------
const APPS = ['walkaround/', 'test-yourself/', 'becoming/', 'basics/', 'aero/', 'systems/', 'performance/', 'weather/', 'airports/', 'airspace/', 'navigation/', 'flight/', 'emergencies/', 'cockpit/', 'planning/', 'maneuvers/'];
const urls = ['', ...SECTIONS.map((s) => `course/${s.id}/`), ...READY.map((r) => r[0]), 'how-it-works/', 'sources/', ...TEXTS.map((t) => t[0]).filter((u) => !DRAFTS.includes(u.slice(0, -1))), ...APPS];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`${SECTIONS.length} sections, ${total} videos`);
