import * as esbuild from 'esbuild';
import fs from 'node:fs';
// Builds the guided flight into one self-contained page at <site>/flight/index.html.
// The page is the walkaround's own page (template.html: same scene, door, Get in and climb aboard) with the flight
// strip, question card and styles added, and src/flight/main.js as its script. The walkaround page is not touched.
const r = await esbuild.build({ entryPoints: ['src/flight/main.js'], bundle: true, format: 'iife', minify: !process.env.DEBUG, target: 'es2020', write: false, legalComments: 'none' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('template changed: ' + a.slice(0, 40)); return s.replace(a, () => b); };
let tpl = fs.readFileSync('template.html', 'utf8');
tpl = swap(tpl, '<title>Cessna 172S Walkaround</title>', '<title>Guided flight: Pilot judgment and risk</title>');
tpl = swap(tpl, '</style>', fs.readFileSync('flight.css', 'utf8') + fs.readFileSync('judgment.css', 'utf8') + '</style>');
tpl = swap(tpl, 'family=B612:wght@400;700&display=swap', 'family=B612:wght@400;700&family=Literata:opsz,wght@7..72,400;7..72,600&display=swap');
tpl = swap(tpl, '<div id="title" class="placard"><h1>Cessna 172S</h1><p>Walk up, open the door, climb in.</p></div>',
  `<div id="title" class="placard"><h1>Guided flight</h1><p>Pilot judgment and risk · <a href="../#/course/10">Back to the course</a></p>
<ol id="fsteps" aria-label="Phases of the flight"><li data-phase="preflight">Preflight</li><li data-phase="taxi">Taxi</li><li data-phase="takeoff">Takeoff</li><li data-phase="enroute">In flight</li><li data-phase="approach">Approach</li><li data-phase="landing">Landing</li></ol>
<button type="button" id="fmenu">Study or restart</button></div>`);
tpl = swap(tpl, '<div id="fade"></div>', `<div id="fbrief" class="placard" role="status"><b id="fphase"></b><span id="fcaption"></span></div>
<div id="flook" role="group" aria-label="Look" hidden><button data-look="-64,-10">Look left</button><button data-look="0,-5">Ahead</button><button data-look="62,-8">Look right</button><button data-look="-2.6,-27,26">Instruments</button></div>
<button id="fsample" hidden>Sample the fuel</button>
<aside id="fcard" class="placard" aria-label="Checkpoint question" hidden></aside>
<aside id="fend" class="placard" aria-label="Flight summary" hidden></aside>
<div id="fade"></div>`);

// the two ways in. Both pictures are drawn here so the screen is complete before the 3D scene has loaded.
const ART_STUDY = `<svg viewBox="0 0 480 240" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A lesson page: a pilot’s written limits beside a weather briefing, with one line of the briefing marked, and a dotted-underlined word with its definition open."><rect width="480" height="240" fill="#DCEBF7"/>
<g font-family="B612,sans-serif"><rect x="34" y="30" width="186" height="180" rx="12" fill="#fff"/><text x="50" y="58" font-size="13" font-weight="700" fill="#1D5FA8">My minimums</text>
<g fill="#EEF2F0"><rect x="50" y="70" width="154" height="24" rx="6"/><rect x="50" y="100" width="154" height="24" rx="6"/><rect x="50" y="160" width="154" height="24" rx="6"/></g><rect x="50" y="130" width="154" height="24" rx="6" fill="#FFF4D9" stroke="#B98200" stroke-width="1.5"/>
<g font-size="11" fill="#18232B"><text x="58" y="86">Ceiling</text><text x="196" y="86" text-anchor="end" font-weight="700">3,000 ft</text><text x="58" y="116">Visibility</text><text x="196" y="116" text-anchor="end" font-weight="700">5 miles</text><text x="58" y="146">Storms</text><text x="196" y="146" text-anchor="end" font-weight="700">none near</text><text x="58" y="176">Crosswind</text><text x="196" y="176" text-anchor="end" font-weight="700">8 knots</text></g>
<rect x="246" y="30" width="200" height="118" rx="12" fill="#fff"/><text x="262" y="58" font-size="13" font-weight="700" fill="#1D5FA8">Briefing</text>
<g fill="#EEF2F0"><rect x="262" y="70" width="168" height="24" rx="6"/></g><rect x="262" y="100" width="168" height="34" rx="6" fill="#FFF4D9" stroke="#B98200" stroke-width="1.5"/>
<g font-size="11" fill="#18232B"><text x="270" y="86">Ceiling 3,500, visibility 6</text><text x="270" y="115">Thunderstorms on the</text><text x="270" y="128">route after 11:00</text></g>
<path d="M204 142 C 226 142, 232 117, 262 117" fill="none" stroke="#B98200" stroke-width="2" stroke-dasharray="4 4"/>
<text x="250" y="178" font-size="13" fill="#18232B">an <tspan font-weight="700">external pressure</tspan></text><path d="M269 183 H386" stroke="#1D5FA8" stroke-width="2" stroke-dasharray="1.5 4" stroke-linecap="round"/>
<rect x="250" y="192" width="196" height="30" rx="8" fill="#fff" stroke="#1D5FA8" stroke-opacity=".4"/><text x="260" y="211" font-size="10.5" fill="#4A5761">An outside influence on a decision</text></g></svg>`;
const ART_FLY = `<svg viewBox="0 0 480 240" preserveAspectRatio="xMidYMid slice" role="img" aria-label="The view from the left seat of a Cessna 172 on a clear morning: fields, a runway ahead, and a line of cloud building on the far horizon."><defs><linearGradient id="jsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3F86D6"/><stop offset=".62" stop-color="#A9D0F2"/><stop offset="1" stop-color="#EAF4FB"/></linearGradient><linearGradient id="jgnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9CC9A"/><stop offset="1" stop-color="#6E9448"/></linearGradient></defs>
<rect width="480" height="240" fill="url(#jsky)"/><circle cx="96" cy="46" r="15" fill="#FFF6DA"/><circle cx="96" cy="46" r="30" fill="#FFF6DA" opacity=".28"/>
<g fill="#fff"><ellipse cx="150" cy="92" rx="34" ry="9" opacity=".9"/><ellipse cx="136" cy="86" rx="18" ry="9"/><ellipse cx="238" cy="104" rx="20" ry="5" opacity=".85"/></g>
<g fill="#7F8FA3"><ellipse cx="392" cy="112" rx="56" ry="14" opacity=".85"/><ellipse cx="372" cy="98" rx="28" ry="18"/><ellipse cx="408" cy="92" rx="24" ry="22"/><ellipse cx="434" cy="104" rx="26" ry="14" opacity=".9"/></g>
<path d="M0 122 H480 V240 H0Z" fill="url(#jgnd)"/><g stroke="#93A77A" stroke-width="1" opacity=".75" fill="none"><path d="M-30 240 L190 122 M120 240 L226 122 M360 240 L262 122 M520 240 L300 122 M0 150 H480 M0 184 H480"/></g>
<path d="M226 174 L236 132 L246 132 L258 174Z" fill="#59636B"/><path d="M241 170 V136" stroke="#fff" stroke-width="1.4" stroke-dasharray="5 5"/>
<path d="M0 0 H480 V34 C 390 22, 90 22, 0 34Z" fill="#E9E6DD"/><path d="M0 0 L42 0 L92 170 L72 186Z M480 0 L438 0 L388 170 L408 186Z" fill="#DAD6CC"/>
<path d="M40 184 C 150 158, 330 158, 440 184 L480 194 V240 H0 V194Z" fill="#1E2328"/><g fill="#0E1114" stroke="#5C656E" stroke-width="2"><circle cx="150" cy="216" r="17"/><circle cx="192" cy="216" r="17"/><circle cx="234" cy="216" r="17"/></g>
<path d="M176 212 h32 v4 h-32z" fill="#5A9BD6"/><path d="M176 216 h32 v5 h-32z" fill="#8A5B34"/></svg>`;
const START = `<div id="jstart" role="dialog" aria-modal="true" aria-labelledby="jstart-h"><div class="jstart-in">
<p class="jkick">Private pilot ground school, Section 10</p>
<h1 id="jstart-h" tabindex="-1">Pilot judgment and risk</h1>
<div class="jways">
<section class="jway" aria-labelledby="jw-study">${ART_STUDY}<h2 id="jw-study">Study for This Flight</h2><p>A briefing built from the flight: every word and idea you will meet, in the order you will meet them.</p>
<div class="jacts"><button type="button" class="jbtn primary" id="jgo-study">Study for This Flight</button><button type="button" class="jbtn" id="jresume" hidden></button><small id="jstudy-note" hidden></small></div></section>
<section class="jway" aria-labelledby="jw-fly">${ART_FLY}<h2 id="jw-fly">Guided flight</h2><p>One flight in the Cessna 172. The airplane flies itself; you read the briefing and make the pilot’s decisions.</p>
<div class="jacts"><button type="button" class="jbtn primary" id="jgo-fly">Start Guided Flight</button><button type="button" class="jbtn" id="jrestart" hidden>Restart the flight</button><small id="jfly-note" hidden></small></div></section>
</div>
<p class="jfoot">Underlined words in the flight open the same definitions as in Study, and a missed decision links back to the card that prepared it. <a href="../cockpit/">Practice the full question bank</a> · <a href="../#/course/10">Back to the course</a></p>
</div></div>
<div id="jstudy" hidden></div>`;
tpl = swap(tpl, '<div id="loading">', START + '\n<div id="loading">');
tpl = swap(tpl, 'Rolling the airplane out of the hangar…', 'Getting the airplane ready…');
tpl = swap(tpl, '/*BUNDLE*/', js);
const cut = tpl.indexOf('</style>') + '</style>'.length, head = tpl.slice(0, cut), body = tpl.slice(cut);
const page = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="description" content="A guided flight in a Cessna 172, from the walkaround to the landing, with a decision to make in each phase.">\n${head}\n</head>\n<body class="need-preflight menu">\n${body}\n</body>\n</html>\n`;
const out = (process.argv[2] || '..') + '/flight';
fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(out + '/index.html', page);
console.log('built', out + '/index.html', (page.length / 1024).toFixed(0) + ' KB');
