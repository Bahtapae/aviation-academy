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
tpl = swap(tpl, '</style>', fs.readFileSync('flight.css', 'utf8') + '</style>');
tpl = swap(tpl, '<div id="title" class="placard"><h1>Cessna 172S</h1><p>Walk up, open the door, climb in.</p></div>',
  `<div id="title" class="placard"><h1>Guided flight</h1><p>Pilot judgment and risk · <a href="../#/course/2">Back to the course</a></p>
<ol id="fsteps" aria-label="Phases of the flight"><li data-phase="preflight">Preflight</li><li data-phase="taxi">Taxi</li><li data-phase="takeoff">Takeoff</li><li data-phase="enroute">In flight</li><li data-phase="approach">Approach</li><li data-phase="landing">Landing</li></ol></div>`);
tpl = swap(tpl, '<div id="fade"></div>', `<div id="fbrief" class="placard" role="status"><b id="fphase"></b><span id="fcaption"></span></div>
<div id="flook" role="group" aria-label="Look" hidden><button data-look="-64,-10">Look left</button><button data-look="0,-5">Ahead</button><button data-look="62,-8">Look right</button><button data-look="-2.6,-27,26">Instruments</button></div>
<button id="fsample" hidden>Sample the fuel</button>
<aside id="fcard" class="placard" aria-label="Checkpoint question" hidden></aside>
<aside id="fend" class="placard" aria-label="Flight summary" hidden></aside>
<div id="fade"></div>`);
tpl = swap(tpl, 'Rolling the airplane out of the hangar…', 'Getting the airplane ready…');
tpl = swap(tpl, '/*BUNDLE*/', js);
const cut = tpl.indexOf('</style>') + '</style>'.length, head = tpl.slice(0, cut), body = tpl.slice(cut);
const page = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="description" content="A guided flight in a Cessna 172, from the walkaround to the landing, with a decision to make in each phase.">\n${head}\n</head>\n<body class="need-preflight">\n${body}\n</body>\n</html>\n`;
const out = (process.argv[2] || '..') + '/flight';
fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(out + '/index.html', page);
console.log('built', out + '/index.html', (page.length / 1024).toFixed(0) + ' KB');
