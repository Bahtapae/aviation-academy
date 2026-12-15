// Section 11, Plan a Complete Flight: the page shell. Loads the data, draws the step rail and the NWKRAFT tracker,
// routes by hash (#/1 to #/10, sub-pages like #/7/work, and ?l=lesson to jump to and light up a lesson), and hands
// the view to the step. Step 7 brings in the 3D Cessna (lazily, see steps/wb.js).
import D, { loadData } from './data.js';
import * as store from './store.js';
import { esc, highlightLesson } from './ui.js';
import * as brief from './steps/brief.js';
import * as risk from './steps/risk.js';
import * as wb from './steps/wb.js';
import * as routeStep from './steps/route.js';
import * as navlog from './steps/navlog.js';
import * as fuel from './steps/fuel.js';
import * as perf from './steps/perf.js';
import * as weather from './steps/weather.js';
import * as airports from './steps/airports.js';
import * as later from './steps/later.js';
import './glossary.js';

export const STEPS = [
  { n: 1, id: 'brief', title: 'Mission briefing', stage: 1, mod: brief },
  { n: 2, id: 'risk', title: 'Pilot and risk check', stage: 1, mod: risk },
  { n: 3, id: 'weather', title: 'Weather', stage: 3, mod: weather },
  { n: 4, id: 'route', title: 'Route on the sectional', stage: 2, mod: routeStep },
  { n: 5, id: 'navlog', title: 'Navigation log and E6B', stage: 2, mod: navlog },
  { n: 6, id: 'performance', title: 'Performance', stage: 3, mod: perf },
  { n: 7, id: 'wb', title: 'Weight and balance', stage: 1, mod: wb },
  { n: 8, id: 'fuel', title: 'Fuel planning', stage: 2, mod: fuel },
  { n: 9, id: 'airports', title: 'Airports, NOTAMs and airspace', stage: 3, mod: airports },
  { n: 10, id: 'fly', title: 'File and fly', stage: 4 },
];
// 14 CFR 91.103's items as the NWKRAFT memory aid, and the step that ticks each one
export const NWKRAFT = [
  { L: 'N', word: 'NOTAMs', step: 9 }, { L: 'W', word: 'Weather', step: 3 }, { L: 'K', word: 'Known ATC delays', step: 10 },
  { L: 'R', word: 'Runway lengths', step: 9 }, { L: 'A', word: 'Alternatives', step: 10 }, { L: 'F', word: 'Fuel requirements', step: 8 },
  { L: 'T', word: 'Takeoff and landing distances', step: 6 },
];
const $ = (s) => document.querySelector(s);
const view = $('#view');
let cur = null;   // { n, sub, api }
const api = window.__plan = { ready: false, STEPS, NWKRAFT, store, D, get cur() { return cur; } };

function route() {
  const m = location.hash.match(/^#\/(\d+)(?:\/([\w-]+))?(?:\?l=([\w-]+)(?:&s=([\w-]+))?)?/);
  const n = m ? Math.min(10, Math.max(1, +m[1])) : 1;
  return { n, sub: m?.[2] || '', l: m?.[3] || '', s: m?.[4] || '' };
}
export const go = (n, sub = '') => { location.hash = `#/${n}${sub ? '/' + sub : ''}`; };

function drawRail(active) {
  $('#steps').innerHTML = STEPS.map((s) => {
    const done = !!store.step(s.n).done, built = !!s.mod;
    return `<li class="${done ? 'done' : ''} ${built ? '' : 'later'}"><a href="#/${s.n}" ${s.n === active ? 'aria-current="step"' : ''} aria-label="Step ${s.n}: ${esc(s.title)}${done ? ', done' : ''}${built ? '' : ', coming in build stage ' + s.stage}" title="${esc(s.title)}">
      <span class="n" aria-hidden="true">${done ? '✓' : s.n}</span><span class="t">${esc(s.title)}</span>${built ? '' : `<span class="tag">Stage ${s.stage}</span>`}</a></li>`;
  }).join('');
  const on = NWKRAFT.filter((x) => store.step(x.step).done).length;
  $('#nwk').innerHTML = `<h2 id="nwk-h">NWKRAFT <small>${on} of 7</small></h2><p>14 CFR 91.103 preflight items. Each ticks when its step is done.</p>
    <ol>${NWKRAFT.map((x) => { const done = !!store.step(x.step).done; return `<li class="${done ? 'on' : ''}" title="${esc(x.word)}: Step ${x.step}"><span class="L" aria-hidden="true">${x.L}</span><span>${esc(x.word)}</span><a href="#/${x.step}" aria-label="${esc(x.word)}: ${done ? 'done' : 'not done'}, Step ${x.step}">Step ${x.step}</a></li>`; }).join('')}</ol>
    <a class="more" href="#/1?l=brief-nwkraft">What is NWKRAFT?</a>`;
}

function show() {
  const r = route(), s = STEPS[r.n - 1];
  if (cur && (cur.n !== r.n)) { cur.api?.leave?.(); cur = null; }
  drawRail(r.n);
  document.title = `${s.n}. ${s.title} | Plan a Complete Flight | Section 11`;
  const ctx = { D, store, sub: r.sub, go, done: (patch = {}) => { store.setStep(s.n, { done: true, ...patch }); drawRail(r.n); }, redrawRail: () => drawRail(r.n), step: s, STEPS };
  if (cur && cur.n === r.n && cur.api?.sub) cur.api.sub(r.sub, ctx);
  else {
    document.body.classList.remove('s3d');
    view.scrollTop = 0;
    const mod = s.mod || later;
    cur = { n: r.n, api: mod.render(view, ctx) || {} };
  }
  if (r.l) requestAnimationFrame(() => setTimeout(() => highlightLesson(r.l, r.s), 60));
  else if (api.ready) { const h = view.querySelector('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
}

// the skip link moves focus to the step without touching the route (its #view would otherwise read as a route)
document.querySelector('.skip')?.addEventListener('click', (e) => { e.preventDefault(); const h = view.querySelector('h2'); (h || view).setAttribute('tabindex', '-1'); (h || view).focus(); });

(async () => {
  try {
    await loadData(store.all().scenario);
    $('#scn-name').textContent = D.scenario.title.replace(/^Practice flight:\s*/, '');
    addEventListener('hashchange', show);
    show();
    api.ready = true;
  } catch (e) {
    console.error(e);
    view.innerHTML = `<div class="page"><h2 class="step">This page could not load its data</h2><p class="lede">${esc(e.message)}. Reload the page to try again.</p></div>`;
  }
})();
