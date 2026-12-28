import * as esbuild from 'esbuild';
import fs from 'node:fs';
import { withShare } from '../scripts/site.mjs';
// Builds the guided flight into one self-contained page at <site>/flight/index.html.
// The page is the walkaround's own page (template.html: same scene, door, Get in and climb aboard) with the flight
// strip, question card and styles added, and src/flight/main.js as its script. The walkaround page is not touched.
const r = await esbuild.build({ entryPoints: ['src/flight/main.js'], bundle: true, format: 'iife', minify: !process.env.DEBUG, target: 'es2020', write: false, legalComments: 'none' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('template changed: ' + a.slice(0, 40)); return s.replace(a, () => b); };
let tpl = fs.readFileSync('template.html', 'utf8');
tpl = swap(tpl, '<title>Cessna 172S Walkaround</title>', '<title>Guided flight: Pilot judgment and risk</title>');
tpl = swap(tpl, '<style>', '<link rel="stylesheet" href="../assets/question.css">\n<style>');
tpl = swap(tpl, '</style>', fs.readFileSync('flight.css', 'utf8') + fs.readFileSync('judgment.css', 'utf8') + fs.readFileSync('flight-studio.css', 'utf8') + '</style>');
tpl = swap(tpl, '<div id="title" class="placard"><h1>Cessna 172S</h1><p>Walk up, open the door, climb in.</p></div>',
  `<div id="title" class="placard"><a class="crs" href="../course/judgment/" aria-label="Back to the course">Course</a><h1>Guided flight</h1><p>Pilot judgment and risk · <a href="../course/judgment/">Back to the course</a></p>
<ol id="fsteps" aria-label="Phases of the flight"><li data-phase="preflight">Preflight</li><li data-phase="taxi">Taxi</li><li data-phase="takeoff">Takeoff</li><li data-phase="enroute">In flight</li><li data-phase="approach">Approach</li><li data-phase="landing">Landing</li></ol>
<button type="button" id="fmenu">Study or restart</button></div>`);
tpl = swap(tpl, '<div id="fade"></div>', `<div id="fbrief" class="placard" role="status"><b id="fphase"></b><span id="fcaption"></span></div>
<div id="flook" role="group" aria-label="Look" hidden><button data-look="-64,-10">Look left</button><button data-look="0,-5">Ahead</button><button data-look="62,-8">Look right</button><button data-look="-2.6,-27,26">Instruments</button></div>
<button id="fsample" hidden>Sample the fuel</button>
<aside id="fcard" class="placard" aria-label="Checkpoint question" hidden></aside>
<aside id="fend" class="placard" aria-label="Flight summary" hidden></aside>
<div id="fade"></div>`);

// the two ways in, under the section's cover (the same picture as on the course page; rendered from the site's own model).
const COVER = `<figure class="jcover"><img src="../assets/home/sec-judgment.webp" srcset="../assets/home/sec-judgment-s.webp 560w, ../assets/home/sec-judgment.webp 1120w, ../assets/home/sec-judgment-l.webp 1600w" sizes="(max-width: 960px) 100vw, 920px" width="1120" height="700" alt="The Cessna on the ramp facing a building thunderstorm" fetchpriority="high"></figure>`;
const START = `<div id="jstart" role="dialog" aria-modal="true" aria-labelledby="jstart-h"><button class="theme-btn alone" type="button" aria-label="Dark mode" title="Dark mode"></button><div class="jstart-in">
${COVER}
<p class="jback"><a class="site-back" href="../course/judgment/">Course</a></p>
<p class="jkick">Private pilot ground school, Section 10</p>
<h1 id="jstart-h" tabindex="-1">Pilot judgment and risk</h1>
<div class="jways">
<section class="jway" aria-labelledby="jw-study"><h2 id="jw-study">Study for This Flight</h2><p>A briefing built from the flight: every word and idea you will meet, in the order you will meet them.</p>
<div class="jacts"><button type="button" class="jbtn primary" id="jgo-study">Study for This Flight</button><button type="button" class="jbtn" id="jresume" hidden></button><small id="jstudy-note" hidden></small></div></section>
<section class="jway" aria-labelledby="jw-fly"><h2 id="jw-fly">Guided flight</h2><p>One flight in the Cessna 172. The airplane flies itself; you read the briefing and make the pilot’s decisions.</p>
<div class="jacts"><button type="button" class="jbtn primary" id="jgo-fly">Start Guided Flight</button><button type="button" class="jbtn" id="jrestart" hidden>Restart the flight</button><small id="jfly-note" hidden></small></div></section>
</div>
<p class="jfoot">Underlined words in the flight open the same definitions as in Study, and a missed decision links back to the card that prepared it. <a href="../cockpit/">Practice the full question bank</a> · <a href="../course/judgment/">Back to the course</a></p>
</div></div>
<div id="jstudy" hidden></div>`;
tpl = swap(tpl, '<div id="loading">', START + '\n<div id="loading">');
tpl = swap(tpl, 'Rolling the airplane out of the hangar…', 'Getting the airplane ready…');
tpl = swap(tpl, '/*BUNDLE*/', js);
const cut = tpl.indexOf('</style>') + '</style>'.length, head = tpl.slice(0, cut), body = tpl.slice(cut);
const page = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="description" content="A guided flight in a Cessna 172, from the walkaround to the landing, with a decision to make in each phase.">\n${head}\n</head>\n<body class="need-preflight menu">\n${body}\n</body>\n</html>\n`;
const out = (process.argv[2] || '..') + '/flight';
fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(out + '/index.html', withShare(page, 'flight', 'judgment'));
console.log('built', out + '/index.html', (page.length / 1024).toFixed(0) + ' KB');
