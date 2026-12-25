// The pages after the ten steps:
//   #/cap                 the four capstones, easiest to hardest, and what each one asks
//   #/cap/2/route         a capstone: the flight packet (story, load, reports, NOTAMs, airports, chart, FAA graphs)
//                         beside its task sheets. No lessons show while it runs; hints cost points. Hand in -> results
//   #/cap/2/results       the score by task, every mistake with its cause and lesson, "Retry with new numbers"
//   #/checkride           unlocked after all four: a timed capstone 2 on new numbers with no hints, then an
//                         examiner's "why" questions about the student's own plan, each tied to an ACS element
//   #/kneeboard           the printable kneeboard card for the practice flight (or #/kneeboard/cap-2 for a capstone)
//   #/logbook             the mock logbook: one line per capstone handed in
import D from './data.js';
import * as store from './store.js';
import { esc, fmt, lessonUrl, lessonTitle, results, reduced, verifyNote, kindTag, cites } from './ui.js';
import { sheet, fmtWith } from './worksheet.js';
import { hintLadder, wireHints } from './hints.js';
import { makeCap, newSeed, logLine, rng } from './capgen.js';
import { capSpecs, gradeCap, TASKS, REACT, fixedScenario } from './capspec.js';
import { createChart } from './chartview.js';
import { createPlotter } from './plotter.js';
import * as C from './calc.js';
import { navLegs, navResult, wbResult, fuelPlan, routeGeo } from './expect.js';
import { icao, hhmm } from './flyspec.js';
import { PASS, need, sectionHref } from '../passline.js';
import { marker } from '../mistakes.js';
const mark = marker('planning', Object.keys(TASKS).map((id) => ({ id, bad: ['one line of the task'] })), ({ id, bad }) => ({ q: `${TASKS[id].name}: can you work this out for a new flight, without help?`, d: bad.join('\n'), show: `You know it when you can do every line. Work them out in step ${TASKS[id].step}, or in a capstone with new numbers, and compare.`, src: 'Capstones of Section 11', go: `planning/#/${TASKS[id].step}`, pic: false }));

export const title = (r) => ({ cap: r.sub ? `Capstone ${r.sub}` : 'Capstones', checkride: 'Checkride', kneeboard: 'Kneeboard card', logbook: 'Logbook' }[r.page] || 'Plan a complete flight');
export function leaveMode() {
  document.body.classList.remove('night', 'capmode');
  const nm = document.querySelector('#scn-name'), lg = document.querySelector('#top .scn .long');
  if (nm && D.scenario) { nm.textContent = D.scenario.title.replace(/^Practice flight:\s*/, ''); if (lg) lg.textContent = 'Practice:'; }
}
/** the header names the flight being planned */
function header(label, name) { const nm = document.querySelector('#scn-name'), lg = document.querySelector('#top .scn .long'); if (nm) nm.textContent = name; if (lg) lg.textContent = label; }

// ---------------------------------------------------------------- data: capstones.json, fetched once
let CAPS = null;
async function caps() {
  if (!CAPS) CAPS = await fetch('data/capstones.json', { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error('capstones.json ' + r.status); return r.json(); });
  return CAPS;
}
const base = () => ({ ac: D.aircraft, file: D.scenario.file, charts: CAPS.charts });
const scOf = (def, seed) => makeCap(def, seed, base());
const capRec = (id) => store.cap(id);
/** the scenario and specs of a capstone's current numbers (a first visit picks the seed) */
function current(def) {
  const rec = capRec(def.id);
  if (!rec.seed) store.setCap(def.id, { seed: newSeed(), en: {}, hints: {}, runs: (rec.runs || 0) + 1 });
  const sc = scOf(def, capRec(def.id).seed);
  return { sc, specs: capSpecs(sc, D.aircraft, D.charts, D.vfr), rec: capRec(def.id) };
}
const f0 = (x) => fmt(x, 0), f1 = (x) => fmt(x, 1);
const pct = (r, t) => (t ? Math.round((100 * r) / t) : 0);
const mmss = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
const filled = (S, en = {}) => S.fields.filter((f) => !f.given && (!S.show || S.show.includes(f.id))).filter((f) => en[f.id] != null && en[f.id] !== '').length;
const countOf = (S) => S.fields.filter((f) => !f.given && (!S.show || S.show.includes(f.id))).length;

export function render(host, ctx) {
  let api = {};
  host.innerHTML = '<div class="page"><p class="lede">Loading…</p></div>';
  const go = () => {
    const page = { cap: capPage, checkride: checkridePage, kneeboard: kneeboardPage, logbook: logbookPage }[ctx.page];
    api = page(host, ctx) || {};
  };
  caps().then(go).catch((e) => { console.error(e); host.innerHTML = `<div class="page"><h2 class="step">This page could not load</h2><p class="lede">${esc(e.message)}. Reload to try again.</p></div>`; });
  return { sub: (s, c) => (api.sub ? api.sub(s, c) : null), leave: () => api.leave?.() };
}

// ================================================================= the capstones hub
function capPage(host, ctx) {
  if (ctx.sub) { const def = CAPS.caps.find((c) => String(c.n) === ctx.sub); if (def) return runner(host, ctx, def, { mode: 'cap' }); }
  leaveMode();
  const done = CAPS.caps.filter((c) => capRec(c.id).best).length;
  host.innerHTML = `<div class="page caphub">
    <p class="kicker">After the ten steps</p><h2 class="step">Four capstones</h2>
    <p class="lede">Plan four whole flights on your own, from the easiest to the hardest. Every number is new each time you retry: the winds, temperatures, weights and the NOTAM that changes the plan. No lessons show while you work; hints are there, and each one costs a point. When you hand in the plan you get a score for every task, each mistake explained, and a link to the lesson that teaches it.</p>
    <ol class="capcards">${CAPS.caps.map((c) => {
      const r = capRec(c.id), st = r.best ? `Best: ${r.best.score} of ${r.best.total} (${pct(r.best.score, r.best.total)}%)` : r.seed ? 'In progress' : 'Not started';
      return `<li class="card capcard ${c.night ? 'nightcard' : ''}"><p class="lvl">${esc(c.level)}${c.night ? ' · <span class="moon" aria-hidden="true">☾</span> Night' : ''}</p>
        <h3>${esc(c.title.replace(/^Capstone \d: /, '').replace(/^./, (x) => x.toUpperCase()))}</h3><p class="rt">${esc(c.short)} · ${icao(c.from)} to ${icao(c.to)}</p>
        <p class="tk">${c.tasks.map((t) => esc(TASKS[t].name)).join(' · ')}</p>
        <p class="st ${r.best ? 'ok' : ''}">${st}</p>
        <a class="btn ${r.best ? 'ghost' : ''}" href="#/cap/${c.n}">${r.best ? 'Open again' : r.seed ? 'Continue' : 'Start'}<span class="sr"> capstone ${c.n}</span></a>${r.result ? ` <a class="btn ghost" href="#/cap/${c.n}/results">Results<span class="sr"> of capstone ${c.n}</span></a>` : ''}</li>`;
    }).join('')}</ol>
    <div class="card crcard ${done === 4 ? '' : 'locked'}"><h3>${done === 4 ? '' : '<span aria-hidden="true">🔒</span> '}Checkride</h3>
      <p>${done === 4 ? 'All four capstones are done. The checkride is a timed flight plan on new numbers with no hints, then an examiner’s questions about your own plan.' : `Opens after all four capstones are handed in (${done} of 4 so far).`}</p>
      ${done === 4 ? '<a class="btn" href="#/checkride">Go to the checkride</a>' : ''}</div>
    <p class="small more"><a href="#/kneeboard">Kneeboard card</a> · <a href="#/logbook">Logbook</a></p>
  </div>`;
  return {};
}

// ================================================================= a capstone (or the checkride's plan)
/**
 * The runner. mode 'cap': hints on, hand in -> results. mode 'ride': the checkride (no hints, a clock, hand in -> oral).
 * R: { mode, sc, specs, rec (the saved record), set(patch), base (the hash base like '#/cap/2'), onHandIn() }
 */
function runner(host, ctx, def, R) {
  const ride = R.mode === 'ride';
  let sc, specs, rec, api = {};
  if (ride) ({ sc, specs } = R);
  else ({ sc, specs } = current(def));
  const getRec = () => (ride ? store.checkride() : capRec(def.id)), setRec = (p) => (ride ? store.setCheckride(p) : store.setCap(def.id, p));
  rec = getRec();
  const baseHash = ride ? '#/checkride/plan' : `#/cap/${def.n}`;
  const tasks = def.tasks;
  let sub = ctx.sub2 || (ride ? ctx.sub2 : '') || '';
  // declared before the results early return: rebuild() (Retry with new numbers on the results page) uses them
  let chart = null, plotter = null, timer = 0, pk = rec.pk || 'flight';
  const cleanup = [];
  if (!ride && sub === 'results') { api = resultsView(); return api; }
  if (!tasks.includes(sub)) sub = tasks[0];
  document.body.classList.add('capmode'); document.body.classList.toggle('night', !!def.night);
  header(ride ? 'Checkride:' : `Capstone ${def.n}:`, def.short);
  const ac = D.aircraft, A = sc.airports[sc.route.from], B = sc.airports[sc.route.to], n = navResult(sc, ac);

  // ---- the packet
  const people = sc.mission.people.map((p) => `<li><b>${esc(p.name)}</b><span>${f0(p.weight)} lb · ${esc({ pilot: 'pilot seat', front: 'front seat', rearL: 'rear left', rearR: 'rear right' }[p.seat] || p.seat)}</span></li>`).join('');
  const bags = sc.mission.bags.map((b) => `<li><b>${esc(b.name)}</b><span>${f0(b.weight)} lb · baggage area</span></li>`).join('');
  const fuel = sc.load.fuel, wxId = sc.weather.wxFor[sc.route.to];
  const apCard = (a, role) => `<article class="capap"><p class="role">${role}</p><h4>${esc(a.name)} <span class="id">(${icao(a.id)})</span></h4><p class="city">${esc(a.city)} · elevation ${f0(a.elev)} ft</p>
    <ul>${a.runways.map((w) => `<li>Runway ${esc(w.id)}: ${f0(w.length)}${w.width ? ' × ' + f0(w.width) : ''} ft${w.surface ? ', ' + esc(w.surface) : ''}${w.lights ? ', ' + esc(w.lights) : ''}${w.note ? `. ${esc(w.note)}` : ''}</li>`).join('')}</ul>
    <p class="fq">${a.freqs.map((f) => `${esc(f.use)} <b class="mhz">${esc(f.mhz)}</b>`).join(' · ')}</p>${a.remark ? `<p class="small">${esc(a.remark)}</p>` : ''}</article>`;
  const roles = [[A, 'Departure'], [B, 'Destination'], ...(sc.route.alternate !== sc.route.from && sc.route.alternate !== sc.route.to ? [[sc.airports[sc.route.alternate], 'Alternate']] : []), ...(wxId !== sc.route.to && wxId !== sc.route.alternate ? [[sc.airports[wxId], 'Nearest weather report']] : [])];
  const fbRow = sc.weather.windsAloft;
  const PK = {
    flight: () => `<div class="pk-flight">
      <p class="story">${esc(sc.mission.purpose)}</p>
      <dl class="facts2"><dt>When</dt><dd>${esc(sc.mission.date)}, ${esc(sc.mission.departLocal)} (${esc(sc.mission.departUtc)}) · ${sc.mission.night ? '<b>Night</b>' : 'Day'}</dd>
        <dt>Route</dt><dd>${esc(A.name)} (${icao(A.id)}) direct to ${esc(B.name)} (${icao(B.id)}); alternate ${icao(sc.route.alternate)}</dd>
        <dt>Cruise</dt><dd>${f0(sc.cruise.altitude)} ft MSL. At that pressure altitude and temperature the sample airplane’s cruise table gives <b>${f0(n.tas)} kt</b> true airspeed and <b>${f1(n.gph)} gal/h</b>.</dd>
        <dt>Allowances</dt><dd>Climb ${sc.fuelPlan.climbMin} min (cruise fuel flow); taxi and run-up ${sc.fuelPlan.taxiGal} gal</dd>
        <dt>Variation</dt><dd>${esc(sc.route.variation.replace('E', '° east').replace('W', '° west'))}; compass deviation 0°</dd>
        <dt>Airplane</dt><dd>${esc(ac.name)}: maximum weight ${f0(ac.envelope.maxWeight)} lb (the FAA’s sample airplane, not a Cessna 172)</dd></dl>
      <div class="loads2"><div><h4>On board</h4><ul>${people}</ul></div><div><h4>Bags</h4><ul>${bags}</ul></div>
        <div><h4>Fuel</h4><ul><li><b>Main tanks</b><span>${fuel.mainGal} gal</span></li>${fuel.auxGal ? `<li><b>Auxiliary tanks</b><span>${fuel.auxGal} gal</span></li>` : ''}</ul></div></div></div>`,
    wx: () => `<div class="pk-wx"><h4>Reports (${esc(sc.mission.departUtc)} departure)</h4>${sc.weather.metars.map((m) => `<p class="raw">${esc(m.raw)}</p>`).join('')}
      ${wxId !== sc.route.to ? `<p class="small">${esc(B.name)} has no weather report: ${icao(wxId)} is the nearest.</p>` : ''}
      <h4>Winds and temperatures aloft</h4><pre class="raw fb">${esc(fbRow.header.join('\n'))}\n\n${esc(['FT', ...fbRow.levels.map((l) => String(l.ft))].map((s) => s.padEnd(8)).join(''))}\n${esc([fbRow.station, ...fbRow.levels.map((l) => l.raw)].map((s) => s.padEnd(8)).join(''))}</pre>
      <p class="small">${esc(fbRow.note)} All the weather here is made up for training.</p></div>`,
    notams: () => `<div class="pk-notam"><h4>NOTAMs for this flight</h4><ol class="nlist">${sc.notams.map((x) => `<li><span class="nid">${x.id}</span><span class="raw">${esc(x.raw)}</span></li>`).join('')}</ol>
      <p class="small">Made up for training, in the AIM 5-1-3 format without NOTAM numbers. Your departure is ${esc(sc.mission.departUtc)}.</p></div>`,
    ap: () => `<div class="pk-ap">${roles.map(([a, r]) => apCard(a, r)).join('')}<p class="small">From the Chart Supplement (${def.chart === 'fig80' ? 'Southwest, 2026' : 'North Central'}); the chart is the FAA testing supplement figure.</p></div>`,
    chart: () => `<div class="pk-chart"><div id="capchart" class="flychart"></div>
      <p class="chartbtns"><button type="button" class="btn sm ghost" id="cap-plot">Plotter on ${esc(A.id)}</button> <span class="small">Drag the plotter or use its keys. ${esc(sc.chart.dateLabel)}</span></p></div>`,
    figs: () => { const t = specs.perf?.which === 'landing' ? 'fig37' : 'fig40'; return `<div class="pk-figs"><figure class="paper"><a href="img/${t}.jpg" target="_blank" rel="noopener"><img src="img/${t}.jpg" alt="${esc(D.charts[t].title)} from the FAA testing supplement. Opens full size in a new tab." loading="lazy"></a><figcaption>${esc(D.charts[t].title)} (FAA testing supplement). Open it full size to read it.</figcaption></figure>
      <p class="small">Density altitude ≈ pressure altitude + 120 ft for every °C above standard (this module’s rule of thumb). Pressure altitude ≈ elevation + (29.92 − altimeter) × 1,000 ft.</p></div>`; },
  };
  const PKN = { flight: 'Flight', wx: 'Weather', notams: 'NOTAMs', ap: 'Airports', chart: 'Chart', figs: 'Graph' };

  // ---- the hint store for one capstone task: hints cost points off that task
  const hstore = { step: (k) => ({ hint: (getRec().hints || {})[String(k).replace(/^cap-/, '')] || 0 }), setStep: (k, p) => setRec({ hints: { ...(getRec().hints || {}), [String(k).replace(/^cap-/, '')]: p.hint } }) };

  function draw() {
    rec = getRec();
    const S = specs[sub], en = (rec.en || {})[sub] || {};
    const fmtv = fmtWith({});
    const left = ride ? Math.max(0, rec.endsAt - Date.now()) / 1000 : 0;
    host.innerHTML = `<div class="page cap ${def.night ? 'isnight' : ''}">
      <p class="kicker">${ride ? 'Checkride · the plan' : `Capstone ${def.n} of 4 · ${esc(def.level)}`}${def.night ? ' · <span aria-hidden="true">☾</span> Night' : ''}</p>
      <h2 class="step">${esc(ride ? 'Checkride: ' + def.short : def.title)}</h2>
      <div class="capbar">${ride ? `<span class="clock" role="timer" aria-live="off">Time left <b id="ride-clock">${mmss(left)}</b></span><span>No hints on a checkride.</span>` : `<span>Numbers set <b>#${rec.seed}</b></span><span>Hints cost 1 point each</span>`}
        ${ride ? '' : '<button type="button" class="btn sm ghost" id="cap-new">Retry with new numbers</button> <a class="small" href="#/cap">All capstones</a>'}</div>
      <p id="cap-live" class="sr" aria-live="polite"></p>
      <div class="capgrid">
        <section class="packet card" aria-label="Flight packet">
          <div class="pktabs" role="tablist" aria-label="Flight packet">${Object.keys(PK).filter((k) => k !== 'figs' || specs.perf).map((k) => `<button type="button" role="tab" id="pk-${k}" aria-selected="${k === pk}" aria-controls="pkbody" tabindex="${k === pk ? 0 : -1}" data-pk="${k}">${PKN[k]}</button>`).join('')}</div>
          <div id="pkbody" role="tabpanel" aria-labelledby="pk-${pk}">${PK[pk]()}</div>
        </section>
        <section class="tasks" aria-label="Tasks">
          <nav class="tabs" aria-label="Tasks">${tasks.map((t) => { const s = specs[t], e = (rec.en || {})[t] || {}, k = filled(s, e), m = countOf(s); return `<a href="${baseHash}/${t}" ${t === sub ? 'aria-current="page"' : ''}>${k === m ? '<span class="ck" aria-label="all answered">✓</span>' : ''}${esc(TASKS[t].name)}<span class="cnt">${k}/${m}</span></a>`; }).join('')}</nav>
          <div class="taskbody slidein in">
            <h3 id="task-h" tabindex="-1">${esc(TASKS[sub].name)}</h3>
            ${taskIntro(sub)}
            ${sheet(ride ? 'ride-' + sub : 'cap-' + sub, 'k-' + sub, { fields: S.fields }, S.sections, en, null).replace(/<div class="wsact">[\s\S]*?<\/div>/, '').replace(ride ? /<div class="hints"[^>]*><\/div>/ : /$^/, '')}
            <div class="wsact capact">${tasks.indexOf(sub) < tasks.length - 1 ? `<a class="btn ghost" href="${baseHash}/${tasks[tasks.indexOf(sub) + 1]}">Next: ${esc(TASKS[tasks[tasks.indexOf(sub) + 1]].name)} ›</a>` : ''}
              <button type="button" class="btn" id="cap-hand">Hand in the plan</button></div>
            <div id="cap-confirm" aria-live="polite"></div>
          </div>
        </section>
      </div>
    </div>`;
    wire();
  }
  function taskIntro(t) {
    const x = {
      wx: 'Read the reports and the forecast in the Weather tab. Interpolate the winds aloft for your cruise altitude.',
      route: `Measure the direct line from ${esc(A.name)} to ${esc(B.name)} in the Chart tab (the plotter is there).`,
      nav: 'One leg, airport to airport. The true course and the distance are your own from the Route task.',
      perf: `Use the reports in the Weather tab and the FAA graph in the Graph tab. Field elevation, runway and length are in the Airports tab.`,
      wb: 'Weights from the Flight tab; arms are printed beside each row. Fuel weighs 6 lb a gallon.',
      fuel: 'The fuel for the flight is your own total from the navigation log.',
      notam: 'Read the NOTAMs tab against your departure time and your arrival.',
      file: 'Fill the boxes from your own plan.',
    }[t];
    return `<p class="small intro">${x}</p>`;
  }
  function showPk(k) {
    pk = k; setRec({ pk: k });
    chart?.destroy(); plotter?.destroy(); chart = plotter = null;
    host.querySelectorAll('[data-pk]').forEach((b) => { const on = b.dataset.pk === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    const body = host.querySelector('#pkbody'); body.setAttribute('aria-labelledby', 'pk-' + k); body.innerHTML = PK[k]();
    if (k === 'chart') mountChart();
  }
  function mountChart() {
    const host2 = host.querySelector('#capchart'); if (!host2) return;
    const fig = def.chart === 'fig80' ? 'Figure 80' : 'Figure 78', pl = sc.chart.plotter;
    chart = createChart(host2, { sc, label: `FAA sectional chart excerpt, ${fig}, with ${A.name} and ${B.name} circled`, onKeyHint: 'The plotter button under the chart puts a plotter on the departure airport.' });
    plotter = createPlotter(chart, { pxPerNM: pl.pxPerNM, north: pl.north, live: host.querySelector('#cap-live') });
    const D2R = Math.PI / 180, north = { x: Math.sin(pl.north * D2R), y: -Math.cos(pl.north * D2R) };
    // meridians every 10 minutes of longitude across the two airports, parallel to the chart's own
    const lo = Math.min(A.lon, B.lon) - 0.25, hi = Math.max(A.lon, B.lon) + 0.25, latMid = (A.lat + B.lat) / 2, lons = [];
    for (let l = Math.ceil(lo * 6) / 6; l <= hi; l += 1 / 6) lons.push(l);
    chart.grid.innerHTML = lons.map((lon) => { const p = C.toChart(sc.chart.georef, latMid, lon); return `<line class="ov-mer" x1="${(p.x - north.x * 2600).toFixed(1)}" y1="${(p.y - north.y * 2600).toFixed(1)}" x2="${(p.x + north.x * 2600).toFixed(1)}" y2="${(p.y + north.y * 2600).toFixed(1)}"/>`; }).join('');
    const scene = () => {
      const s = 1 / chart.k, tfr = (sc.tfrs || [])[0];
      let h = [A, B].map((a) => `<circle class="cap-ap" cx="${a.chart.x}" cy="${a.chart.y}" r="${(22 * s).toFixed(1)}"/><text class="dv-lbl" x="${(a.chart.x + 20 * s).toFixed(1)}" y="${(a.chart.y - 14 * s).toFixed(1)}" font-size="${(14 * s).toFixed(1)}" stroke-width="${(3.5 * s).toFixed(1)}">${esc(a.id)}</text>`).join('');
      if (tfr) { const r = tfr.radiusNM * sc.chart.scale.pxPerNM; h += `<circle class="cap-tfr" cx="${tfr.center.x}" cy="${tfr.center.y}" r="${r.toFixed(1)}"/><text class="dv-lbl storm" x="${tfr.center.x}" y="${(tfr.center.y + r + 16 * s).toFixed(1)}" font-size="${(12 * s).toFixed(1)}" stroke-width="${(3 * s).toFixed(1)}" text-anchor="middle">TFR (made up)</text>`; }
      chart.over.innerHTML = h;
    };
    chart.onview = scene; scene();
    host.querySelector('#cap-plot')?.addEventListener('click', () => { plotter.show(true); plotter.place({ a: pl.north, x: A.chart.x + north.x * plotter.LEN * pl.pxPerNM / 2, y: A.chart.y + north.y * plotter.LEN * pl.pxPerNM / 2 }); plotter.el.focus(); });
  }
  function save() {
    const form = host.querySelector(`#k-${sub}form`); if (!form) return;
    const en = {};
    form.querySelectorAll('[data-f]').forEach((x) => { if (x.tagName === 'INPUT') { if (x.value.trim() !== '') en[x.dataset.f] = x.value.trim(); } else { const c = x.querySelector('input:checked'); if (c) en[x.dataset.f] = c.value; } });
    setRec({ en: { ...(getRec().en || {}), [sub]: en } });
    const a = host.querySelector('.tasks .tabs a[aria-current] .cnt'); if (a) a.textContent = `${filled(specs[sub], en)}/${countOf(specs[sub])}`;
  }
  function wire() {
    host.querySelectorAll('[data-pk]').forEach((b) => b.addEventListener('click', () => showPk(b.dataset.pk)));
    host.querySelector('.pktabs').addEventListener('keydown', (e) => {
      const ks = [...host.querySelectorAll('[data-pk]')], i = ks.findIndex((b) => b.dataset.pk === pk);
      const j = e.key === 'ArrowRight' ? (i + 1) % ks.length : e.key === 'ArrowLeft' ? (i - 1 + ks.length) % ks.length : e.key === 'Home' ? 0 : e.key === 'End' ? ks.length - 1 : -1;
      if (j < 0) return; e.preventDefault(); showPk(ks[j].dataset.pk); ks[j].focus();
    });
    if (pk === 'chart') mountChart();
    const form = host.querySelector(`#k-${sub}form`);
    form?.addEventListener('input', save); form?.addEventListener('change', save); form?.addEventListener('submit', (e) => e.preventDefault());
    if (!ride) wireHints(host, 'cap-' + sub, { store: hstore });
    host.querySelector('#cap-new')?.addEventListener('click', () => askNew());
    host.querySelector('#cap-hand').addEventListener('click', () => handIn(false));
    if (ride) {
      const tick = () => { const s = (getRec().endsAt - Date.now()) / 1000, el = host.querySelector('#ride-clock'); if (el) el.textContent = mmss(s); if (s <= 0) { clearInterval(timer); handIn(true); } };
      clearInterval(timer); timer = setInterval(tick, 500); cleanup.push(() => clearInterval(timer));
    }
  }
  function askNew() {
    const box = host.querySelector('#cap-confirm');
    box.innerHTML = `<div class="confirm card"><p>New numbers start this capstone again: your answers here are cleared${getRec().best ? ' (your best score stays)' : ''}.</p><button type="button" class="btn" id="cap-new-yes">Start with new numbers</button> <button type="button" class="btn ghost" id="cap-new-no">Keep these</button></div>`;
    box.querySelector('#cap-new-yes').addEventListener('click', () => { retry(def); location.hash = `#/cap/${def.n}/${tasks[0]}`; reload(); });
    box.querySelector('#cap-new-no').addEventListener('click', () => { box.innerHTML = ''; host.querySelector('#cap-new').focus(); });
    box.querySelector('#cap-new-yes').focus();
  }
  function reload() { ({ sc, specs } = current(def)); rebuild(); }
  function rebuild() { cleanup.forEach((f) => f()); chart?.destroy(); plotter?.destroy(); chart = plotter = null; const r = runner(host, { ...ctx, sub2: location.hash.split('/')[3] || '' }, def, R); api.sub = r.sub; api.leave = r.leave; }
  function handIn(forced) {
    save();
    const r = getRec(), blanks = tasks.reduce((s, t) => s + countOf(specs[t]) - filled(specs[t], (r.en || {})[t]), 0), box = host.querySelector('#cap-confirm');
    if (blanks && !forced && !box.querySelector('#cap-hand-yes')) {
      box.innerHTML = `<div class="confirm card"><p>${blanks} answer${blanks === 1 ? ' is' : 's are'} still empty and count as wrong. Hand in anyway?</p><button type="button" class="btn" id="cap-hand-yes">Hand in now</button> <button type="button" class="btn ghost" id="cap-hand-no">Keep working</button></div>`;
      box.querySelector('#cap-hand-yes').addEventListener('click', () => handIn(true));
      box.querySelector('#cap-hand-no').addEventListener('click', () => { box.innerHTML = ''; host.querySelector('#cap-hand').focus(); });
      box.querySelector('#cap-hand-yes').focus();
      return;
    }
    clearInterval(timer);
    if (ride) { R.onHandIn(); return; }
    const g = gradeCap(specs, r.en || {}, D.tolerances), cost = Object.values(r.hints || {}).reduce((s, x) => s + x, 0) * (D.hints?.cost ?? 1);
    const result = { right: g.right, total: g.total, cost, score: Math.max(0, g.right - cost), at: Date.now(), seed: r.seed, tasks: Object.fromEntries(Object.entries(g.tasks).map(([t, x]) => [t, { right: x.score.right, total: x.score.total, hints: (r.hints || {})[t] || 0 }])) };
    // a capstone has new numbers every time, so what goes on the course's list of mistakes is the kind of work, not the numbers
    for (const [id, x] of Object.entries(g.tasks)) { const bad = x.results.filter((y) => !y.ok); mark(!bad.length, { id, bad: bad.map((y) => y.label) }); }
    const best = !r.best || result.score / result.total > r.best.score / r.best.total ? { score: result.score, total: result.total, at: result.at } : r.best;
    store.setCap(def.id, { result, best, handedIn: result.at });
    store.addLog({ cap: def.id, n: def.n, ...logLine(sc, D.aircraft), score: result.score, total: result.total, at: result.at, seed: r.seed });
    ctx.redrawRail?.();
    location.hash = `#/cap/${def.n}/results`;
  }

  // Section 11's test is its four capstones: each one needs 70 percent
  function capPass(res) {
    const ok = res.score / res.total >= PASS, passed = CAPS.caps.filter((c) => { const b = capRec(c.id).best; return b && b.score / b.total >= PASS; }).length, all = passed === CAPS.caps.length;
    const back = `<a href="${sectionHref('planning')}">Back to Section 11</a>`;
    return `<div class="passline ${ok ? 'ok' : 'no'}"><p><b>${ok ? 'Passed' : 'Not passed yet'}: ${Math.floor((100 * res.score) / res.total)} percent.</b> ${ok ? (all ? 'All four capstones are passed. Section 11 is finished.' : `${passed} of ${CAPS.caps.length} capstones are passed. Section 11 is finished when all of them are.`) : `You need 70 percent, which is ${need(res.total)} of ${res.total}. Look at the tasks you missed, then try again with new numbers.`}</p><p class="pl-links">${all ? '<a href="../#/">Go to the front page</a> ' : ''}${back}${res.score < res.total ? ' <a href="../mistakes/">My mistakes</a>' : ''}</p></div>`;
  }
  // ---- the results page
  function resultsView() {
    document.body.classList.remove('capmode'); document.body.classList.toggle('night', !!def.night); header(`Capstone ${def.n}:`, def.short);
    rec = getRec();
    if (!rec.result || rec.result.seed !== rec.seed) { location.replace(`#/cap/${def.n}`); return { sub: () => {} }; }
    const g = gradeCap(specs, rec.en || {}, D.tolerances), res = rec.result, fmtv = fmtWith({});
    const label = (t, r) => { const f = specs[t].fields.find((x) => x.id === r.id); return f?.options ? Object.fromEntries(f.options) : null; };
    const fv = (t) => (v, r) => { const L = label(t, r); return L ? (L[v] ?? String(v)) : fmtv(v, r); };
    const next = CAPS.caps.find((c) => c.n === def.n + 1);
    host.innerHTML = `<div class="page capres">
      <p class="kicker">Capstone ${def.n} of 4 · results</p><h2 class="step">${esc(def.title)}</h2>
      <div class="card scorecard"><p class="big"><b>${res.score}</b> of ${res.total}<span>${pct(res.score, res.total)}%</span></p>
        <p>${res.right} right${res.cost ? `, minus ${res.cost} point${res.cost === 1 ? '' : 's'} for hints` : ', no hints used'}. Numbers set #${res.seed}.${rec.best ? ` Your best: ${rec.best.score} of ${rec.best.total}.` : ''}</p>
        ${capPass(res)}
        <table class="sumt"><thead><tr><th scope="col">Task</th><th scope="col">Right</th><th scope="col">Hints</th></tr></thead><tbody>${def.tasks.map((t) => `<tr><th scope="row"><a href="#res-${t}">${esc(TASKS[t].name)}</a></th><td>${res.tasks[t].right} of ${res.tasks[t].total}</td><td>${res.tasks[t].hints ? '−' + res.tasks[t].hints : '–'}</td></tr>`).join('')}</tbody></table>
        <p class="acts"><button type="button" class="btn" id="cap-retry">Retry with new numbers</button> ${next ? `<a class="btn ghost" href="#/cap/${next.n}">Next: capstone ${next.n}</a>` : CAPS.caps.every((c) => capRec(c.id).best) ? '<a class="btn ghost" href="#/checkride">Go to the checkride</a>' : ''} <a class="btn ghost" href="#/cap">All capstones</a> <a class="btn ghost" href="#/logbook">Logbook</a> <a class="btn ghost" href="#/kneeboard/${def.id}">Kneeboard card</a></p></div>
      ${def.tasks.map((t) => { const x = g.tasks[t], wrong = x.results.filter((r) => !r.ok); return `<section class="restask" id="res-${t}" tabindex="-1"><h3>${esc(TASKS[t].name)} <small>${x.score.right} of ${x.score.total}</small></h3>${wrong.length ? results({ results: wrong }, fv(t)) : '<p class="ok">Every answer right.</p>'}</section>`; }).join('')}
      <p class="small">Each link goes to the lesson in the practice flight’s steps that teaches it.</p>
    </div>`;
    host.querySelector('#cap-retry').addEventListener('click', () => { retry(def); location.hash = `#/cap/${def.n}`; });
    return { sub: (s) => { if (s !== 'results') rebuild(); } };
  }

  if (ride && !getRec().endsAt) setRec({ endsAt: Date.now() + CAPS.checkride.minutes * 60000 });
  draw();
  api = {
    sub: (s, c) => {
      if (s === 'results' && !ride) { cleanup.forEach((f) => f()); chart?.destroy(); plotter?.destroy(); const r = resultsView(); api.sub = r.sub; return; }
      const nn = tasks.includes(s) ? s : tasks[0]; if (nn !== sub) { sub = nn; save(); draw(); host.querySelector('#task-h')?.focus(); }
    },
    leave: () => { cleanup.forEach((f) => f()); chart?.destroy(); plotter?.destroy(); clearInterval(timer); leaveMode(); },
  };
  window.__plan.capstone = { def, sc, specs, get rec() { return getRec(); }, grade: () => gradeCap(specs, getRec().en || {}, D.tolerances) };
  return api;
}
/** new numbers: a new seed, empty answers and hints; the result and best stay for the logbook and the hub */
function retry(def) { const r = capRec(def.id); store.setCap(def.id, { seed: newSeed(), en: {}, hints: {}, pk: 'flight', runs: (r.runs || 0) + 1 }); }

// ================================================================= the checkride
function checkridePage(host, ctx) {
  const ready = CAPS.caps.every((c) => capRec(c.id).best), def = CAPS.caps.find((c) => c.id === CAPS.checkride.cap), CR = store.checkride();
  leaveMode();
  if (!ready) {
    host.innerHTML = `<div class="page"><p class="kicker">After the capstones</p><h2 class="step"><span aria-hidden="true">🔒</span> Checkride</h2>
      <p class="lede">The checkride opens when all four capstones have been handed in.</p>
      <ul class="lockl">${CAPS.caps.map((c) => `<li class="${capRec(c.id).best ? 'ok' : ''}">${capRec(c.id).best ? '✓' : '○'} <a href="#/cap/${c.n}">${esc(c.title)}</a></li>`).join('')}</ul></div>`;
    return {};
  }
  const sc = CR.seed ? scOf(def, CR.seed) : null, specs = sc ? capSpecs(sc, D.aircraft, D.charts, D.vfr) : null;
  const phase = CR.phase || 'intro';
  if (sc && phase !== 'intro') header('Checkride:', def.short);
  if (ctx.sub === 'plan' && phase === 'plan') {
    return runner(host, ctx, def, { mode: 'ride', sc, specs, onHandIn: () => { store.setCheckride({ phase: 'oral', handedIn: Date.now() }); location.hash = '#/checkride/oral'; } });
  }
  if (ctx.sub === 'oral' && phase === 'oral') return oral(host, def, sc, specs);
  if (ctx.sub === 'results' && phase === 'done') return rideResults(host, def, sc, specs);
  if (phase === 'plan') { location.replace('#/checkride/plan'); return {}; }
  if (phase === 'oral') { location.replace('#/checkride/oral'); return {}; }
  if (phase === 'done' && ctx.sub !== 'new') { location.replace('#/checkride/results'); return {}; }
  host.innerHTML = `<div class="page ride"><p class="kicker">After the capstones</p><h2 class="step">Checkride</h2>
    <p class="lede">A practice checkride, run the way this module runs it (not an FAA test): plan capstone 2’s flight on new numbers in ${CAPS.checkride.minutes} minutes with no hints, then answer the examiner’s questions about your own plan. Each question names the Private Pilot ACS element it comes from.</p>
    <div class="card"><ul><li>${CAPS.checkride.minutes} minutes for the plan. When the clock runs out, the plan is handed in as it is.</li><li>No hints and no lessons.</li><li>Then 8 examiner questions, multiple choice, about the plan you just made.</li><li>This module’s standard: 80% of the plan right and 6 of the 8 questions.</li></ul>
    <button type="button" class="btn" id="ride-go">Start the checkride</button></div></div>`;
  host.querySelector('#ride-go').addEventListener('click', () => { store.resetCheckride({ seed: newSeed(), phase: 'plan', en: {}, startedAt: Date.now(), endsAt: Date.now() + CAPS.checkride.minutes * 60000, tries: (CR.tries || 0) + 1 }); location.hash = '#/checkride/plan'; });
  return {};
}

/** the examiner's questions, built from the student's own plan (their numbers where they gave them) */
export function examQuestions(sc, specs, en, seed = 1) {
  const qs = rawQuestions(sc, specs, en), R = rng(seed);
  // the choices in a seeded order, so the right one is not always first (and stays put on reload)
  return qs.map((q) => { const c = [...q.choices]; for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return { ...q, choices: c }; });
}
function rawQuestions(sc, specs, en) {
  // own(): the student's own number from the plan, rounded the way a pilot would say it (or the engine's when blank)
  const ac = D.aircraft, n = navResult(sc, ac), own = (t, k, d, dig = 0) => { const v = en?.[t]?.[k]; return v == null || v === '' ? d : Number.isFinite(+v) ? fmt(+v, dig) : String(v); };
  const side = C.angDiff(sc.cruise.wind.dir, n.tc) < 0 ? 'left' : 'right';
  const wca = own('nav', 'wca', fmt(n.wca, 0)), mc = own('route', 'mc', fmt(C.norm360(n.mc), 0));
  const night = sc.mission.night, resMin = night ? 45 : 30, resGal = own('fuel', 'reserve', f1((n.gph * resMin) / 60), 1);
  const da = own('perf', 'da', '—'), cg = own('wb', 'cg', '—', 2), wt = own('wb', 'w_total', '—');
  const eet = ((e) => (/^\d{4}$/.test(e) ? `${e} (${+e.slice(0, 2) ? +e.slice(0, 2) + ' h ' : ''}${+e.slice(2)} min)` : e))(String(en?.file?.eet || hhmm(navLegs(sc, ac).totalMin)).trim()), odd = C.norm360(n.mc) < 180;
  const g = sc.notams.find((x) => x.gotcha);
  return [
    { id: 'x-wca', acs: 'PA.I.D.K3a', lesson: 'nav-wind', q: `Your navigation log has a wind correction angle of ${wca}°. Why does the nose turn that way?`, answer: 'a', src: 'PHAK 16-16',
      choices: [{ id: 'a', text: `The wind comes from the ${side} of the course: the nose turns into it so the track stays on the line`, why: 'Turn into the wind: a wind from the right adds the WCA, from the left subtracts it.' }, { id: 'b', text: 'Because the variation here is east', why: 'Variation turns true into magnetic after the wind; it does not set the wind correction.' }, { id: 'c', text: 'Because the compass deviation card says so', why: 'Deviation is the last correction, MH to CH, and it is 0° here.' }, { id: 'd', text: 'To arrive a little upwind of the airport on purpose', why: 'The WCA holds the course line; it does not aim off.' }] },
    { id: 'x-alt', acs: 'PA.I.D.K2', lesson: 'route-altitude', q: `You cruise at ${f0(sc.cruise.altitude)} ft on a magnetic course of ${mc}°. What sets the thousands?`, answer: 'a', src: '14 CFR 91.159(a)',
      choices: [{ id: 'a', text: `14 CFR 91.159: on a magnetic course of ${odd ? '0° to 179°, odd' : '180° to 359°, even'} thousands plus 500 ft, when more than 3,000 ft above the surface`, why: 'The VFR cruising altitude rule goes by magnetic course.' }, { id: 'b', text: 'Nothing: VFR flights below 18,000 ft may cruise at any altitude', why: 'Above 3,000 ft over the surface, 91.159 sets the thousands by magnetic course.' }, { id: 'c', text: 'The true course decides it', why: 'The rule says magnetic course.' }, { id: 'd', text: 'Air traffic control assigns VFR cruising altitudes', why: 'A VFR pilot picks the altitude; ATC assigns altitudes under IFR.' }] },
    { id: 'x-res', acs: 'PA.I.D.K3c', lesson: 'fuel-reserve', q: `Your fuel plan carries ${resGal} gal in reserve. Where does the reserve come from?`, answer: 'a', src: '14 CFR 91.151(a)',
      choices: [{ id: 'a', text: `14 CFR 91.151: enough to fly ${resMin} more minutes at normal cruise ${night ? 'at night' : 'by day'}`, why: 'VFR in an airplane: 30 minutes by day, 45 at night, after reaching the first point of intended landing.' }, { id: 'b', text: `${night ? 30 : 45} minutes at normal cruise`, why: night ? 'Thirty minutes is the day reserve; this flight is at night.' : 'Forty-five minutes is the night reserve; this flight is by day.' }, { id: 'c', text: 'One hour of fuel, always', why: 'Many pilots carry more by choice, but the rule is 30 minutes by day, 45 at night.' }, { id: 'd', text: '10% of the trip fuel', why: 'That is not the Part 91 VFR rule.' }] },
    { id: 'x-da', acs: 'PA.I.F.K2a', lesson: 'perf-da', q: `You worked a density altitude of ${da} ft at ${shortAp(sc.airports[sc.route.from])}. What does a higher density altitude do to the takeoff?`, answer: 'a', src: 'PHAK 11-3 to 11-4',
      choices: [{ id: 'a', text: 'The airplane performs as if it were that high: a longer takeoff roll and a slower climb', why: 'Whatever the altimeter shows, the airplane performs as though it were at the density altitude.' }, { id: 'b', text: 'Shorter takeoff: thinner air has less drag', why: 'Thinner air also gives the engine and the wing less to work with: takeoffs get longer.' }, { id: 'c', text: 'Nothing: only the pressure altitude matters', why: 'Temperature matters too; that is what density altitude adds.' }, { id: 'd', text: 'It only changes the landing', why: 'It changes takeoff, climb and landing.' }] },
    { id: 'x-cg', acs: 'PA.I.F.K2e', lesson: 'wb-learn-limits', q: `Your plan has a CG of ${cg} in at ${wt} lb. What if a loading put the CG behind the aft limit?`, answer: 'a', src: 'PHAK 10-3',
      choices: [{ id: 'a', text: 'Less stability, harder stall and spin recovery, and very light control forces that make overstressing easy', why: 'That is the PHAK’s list for a tail-heavy loading.' }, { id: 'b', text: 'More stability and easier landings', why: 'A CG behind the limit makes the airplane less stable, not more.' }, { id: 'c', text: 'Nothing, as long as the weight is under the maximum', why: 'Weight and CG are separate limits; both must be met.' }, { id: 'd', text: 'Only a longer takeoff run', why: 'An aft CG mainly hurts stability and stall and spin recovery.' }] },
    { id: 'x-notam', acs: 'PA.I.D.R3', lesson: 'ap-notam', q: `One NOTAM changed this flight (“${g.raw.slice(0, 70)}${g.raw.length > 70 ? '…' : ''}”). Why must you look for it before you go?`, answer: 'a', src: '14 CFR 91.103',
      choices: [{ id: 'a', text: '14 CFR 91.103: before a flight the pilot in command must become familiar with all available information about it, NOTAMs included', why: 'NOTAMs carry the time-critical changes: closed runways, lights, TFRs.' }, { id: 'b', text: 'Only for flights under IFR', why: '91.103 applies to every flight.' }, { id: 'c', text: 'Flight Service tells you about every NOTAM during the flight', why: 'Checking them is the pilot’s job before the flight.' }, { id: 'd', text: 'NOTAMs are advice only; they never change a plan', why: 'A closed runway or a TFR changes the plan.' }] },
    { id: 'x-fp', acs: 'PA.I.D.K5', lesson: 'fly-open', q: `Your flight plan files ${eet} of en route time. You land and forget to close it. What happens?`, answer: 'a', src: 'AIM 5-1-14',
      choices: [{ id: 'a', text: 'Half an hour after your ETA, search and rescue procedures start', why: 'If a VFR flight plan is not closed within 1/2 hour after the ETA, the search begins.' }, { id: 'b', text: 'The control tower closes it for you', why: 'Towers do not close VFR flight plans; you close it with Flight Service.' }, { id: 'c', text: 'Nothing: it closes itself at the ETA', why: 'It stays open until you close it.' }, { id: 'd', text: 'A search starts at once, at the ETA', why: 'The AIM gives half an hour after the ETA.' }] },
    { id: 'x-div', acs: 'PA.VI.C.K1', lesson: 'fly-divert', q: `Halfway to ${shortAp(sc.airports[sc.route.to])}, the weather ahead drops below your minimums. What first?`, answer: 'a', src: 'PHAK 16-34',
      choices: [{ id: 'a', text: `Turn promptly toward a suitable airport (your alternate ${icao(sc.route.alternate)} or a closer one), then estimate heading, distance, time and fuel`, why: 'Turn first, over a landmark if you can, then work the numbers with rules of thumb.' }, { id: 'b', text: 'Press on at a lower altitude to stay under the clouds', why: 'Scud running toward worsening weather is how VFR pilots end up in cloud.' }, { id: 'c', text: 'Work the full navigation log for the new airport before turning', why: 'Turn first; estimate in the air.' }, { id: 'd', text: 'Climb above the clouds and wait for it to clear', why: 'VFR on top with no way down is a trap.' }] },
  ];
}
const shortAp = (a) => String(a.name).replace(/\/.*$/, '').replace(/\s+(Muni|Rgnl|Fld|Field)\b.*$/i, '');

function oral(host, def, sc, specs) {
  const CR = store.checkride(), qs = examQuestions(sc, specs, CR.en || {}, CR.seed), picks = CR.oral || {};
  host.innerHTML = `<div class="page ride"><p class="kicker">Checkride · the examiner’s questions</p><h2 class="step">Tell me why</h2>
    <p class="lede">The plan is handed in. Now the examiner asks about it. Pick one answer for each question; the answers are shown at the end.</p>
    <form id="oralform" class="stack">${qs.map((q, i) => `<fieldset class="q"><legend class="qt"><span class="qn">Question ${i + 1} · ACS <span class="acs">${esc(q.acs)}</span></span><br>${esc(q.q)}</legend><div class="choices">${q.choices.map((c) => `<label><input type="radio" name="o-${q.id}" value="${c.id}" ${picks[q.id] === c.id ? 'checked' : ''}><span>${esc(c.text)}</span></label>`).join('')}</div></fieldset>`).join('')}</form>
    <div class="wsact"><button type="button" class="btn" id="oral-done">Finish the checkride</button></div><p id="oral-msg" aria-live="polite" class="small"></p></div>`;
  const form = host.querySelector('#oralform');
  form.addEventListener('change', (e) => { const t = e.target; if (t.name?.startsWith('o-')) store.setCheckride({ oral: { ...(store.checkride().oral || {}), [t.name.slice(2)]: t.value } }); });
  host.querySelector('#oral-done').addEventListener('click', () => {
    const o = store.checkride().oral || {}, missing = qs.filter((q) => !o[q.id]);
    if (missing.length) { host.querySelector('#oral-msg').textContent = `${missing.length} question${missing.length === 1 ? '' : 's'} still unanswered.`; host.querySelector(`input[name=o-${missing[0].id}]`).focus(); return; }
    const g = gradeCap(specs, store.checkride().en || {}, D.tolerances), oralRight = qs.filter((q) => o[q.id] === q.answer).length;
    const pass = g.right / g.total >= 0.8 && oralRight >= 6;
    store.setCheckride({ phase: 'done', result: { right: g.right, total: g.total, oralRight, oralTotal: qs.length, pass, at: Date.now() } });
    store.addLog({ cap: 'checkride', n: 0, ...logLine(sc, D.aircraft), score: g.right + oralRight, total: g.total + qs.length, at: Date.now(), seed: store.checkride().seed, checkride: true, pass });
    location.hash = '#/checkride/results';
  });
  return {};
}

function rideResults(host, def, sc, specs) {
  const CR = store.checkride(), res = CR.result, qs = examQuestions(sc, specs, CR.en || {}, CR.seed), g = gradeCap(specs, CR.en || {}, D.tolerances), fmtv = fmtWith({});
  const fv = (t) => (v, r) => { const f = specs[t].fields.find((x) => x.id === r.id); const L = f?.options ? Object.fromEntries(f.options) : null; return L ? (L[v] ?? String(v)) : fmtv(v, r); };
  host.innerHTML = `<div class="page ride capres"><p class="kicker">Checkride · results</p><h2 class="step">${res.pass ? 'Satisfactory' : 'Not yet satisfactory'}</h2>
    <div class="card scorecard ${res.pass ? 'pass' : 'fail'}"><p class="big"><b>${res.right}</b> of ${res.total} <span>${pct(res.right, res.total)}% of the plan</span></p><p class="big"><b>${res.oralRight}</b> of ${res.oralTotal} <span>examiner questions</span></p>
      <p>This module’s standard is 80% of the plan and 6 of the 8 questions. It is practice, not an FAA checkride.</p>
      <p class="acts"><a class="btn" href="#/checkride/new">Take it again (new numbers)</a> <a class="btn ghost" href="#/logbook">Logbook</a> <a class="btn ghost" href="#/cap">Capstones</a></p></div>
    <section class="restask"><h3>The examiner’s questions</h3>${qs.map((q, i) => { const p = (CR.oral || {})[q.id], ok = p === q.answer, c = q.choices.find((x) => x.id === p), right = q.choices.find((x) => x.id === q.answer);
      return `<div class="q"><p class="qn">Question ${i + 1} · ACS <span class="acs">${esc(q.acs)}</span></p><p class="qt">${esc(q.q)}</p><div class="fb ${ok ? 'ok' : 'no'}"><b>${ok ? 'Right.' : 'Not quite.'}</b> ${ok ? esc(right.why) : `You said: ${esc(c?.text || '')}. ${esc(c?.why || '')}<br><b>Answer:</b> ${esc(right.text)}. ${esc(right.why)}`}<br><a class="go" href="${lessonUrl(q.lesson)}">Go to the lesson: ${esc(lessonTitle(q.lesson))}</a> · <span class="cite">${esc(q.src)}</span></div></div>`; }).join('')}</section>
    ${def.tasks.map((t) => { const x = g.tasks[t], wrong = x.results.filter((r) => !r.ok); return `<section class="restask"><h3>${esc(TASKS[t].name)} <small>${x.score.right} of ${x.score.total}</small></h3>${wrong.length ? results({ results: wrong }, fv(t)) : '<p class="ok">Every answer right.</p>'}</section>`; }).join('')}
  </div>`;
  return {};
}

// ================================================================= the kneeboard card
function kneeboardPage(host, ctx) {
  leaveMode();
  const ac = D.aircraft, capDef = CAPS.caps.find((c) => c.id === ctx.sub);
  const sc = capDef ? scOf(capDef, capRec(capDef.id).seed || 1) : D.scenario;
  const own = capDef ? (capRec(capDef.id).en || {}) : null;
  const n = navResult(sc, ac), L = navLegs(sc, ac), sF = capDef ? fixedScenario(sc) : sc, fp = fuelPlan(sF, ac), burn = Math.round(n.flightGal * 10) / 10, w = wbResult(ac, sF.load, burn);
  const A = sc.airports[sc.route.from], B = sc.airports[sc.route.to];
  const card = !capDef ? (store.step(9).card || {}) : {};
  const freqs = capDef ? [A, B, ...(sc.route.alternate !== sc.route.from && sc.route.alternate !== sc.route.to ? [sc.airports[sc.route.alternate]] : [])].flatMap((a) => a.freqs.map((f) => ({ ap: a.id, use: f.use, mhz: f.mhz })))
    : sc.freqCard.map((f) => ({ ap: f.ap, use: f.use, mhz: card['f-' + f.id] || f.mhz, mine: !!card['f-' + f.id] }));
  const rows = L.rows.map((r) => `<tr><td>${esc(r.toName)}</td><td>${f1(r.distNM)}</td><td>${f1(r.cumNM)}</td><td>${C.hdg3(n.mh)}</td><td>${f0(r.gs)}</td><td>${f1(r.timeMin)}</td><td>${f1(r.fuelGal)}</td><td class="blank"></td><td class="blank"></td></tr>`).join('');
  const wx = sc.weather.metars.map((m) => `<p class="raw">${esc(m.raw)}</p>`).join('') + (sc.weather.tafs || []).map((t) => `<p class="raw">${esc(t.raw)}</p>`).join('');
  const notams = (sc.notams || []).map((x) => `<li>${esc(x.raw)}</li>`).join('');
  const pick = CAPS.caps.map((c) => `<a href="#/kneeboard/${c.id}" ${capDef?.id === c.id ? 'aria-current="page"' : ''}>Capstone ${c.n}</a>`).join('');
  host.innerHTML = `<div class="page kneepage">
    <div class="noprint"><p class="kicker">After the plan</p><h2 class="step">Kneeboard card</h2>
      <p class="lede">The plan on one card to clip to your knee: the navigation log, frequencies, weight and balance, the weather and the fuel. Print it or save it as a PDF.</p>
      <nav class="tabs" aria-label="Which flight"><a href="#/kneeboard" ${capDef ? '' : 'aria-current="page"'}>Practice flight</a>${pick}</nav>
      <p class="wsact"><button type="button" class="btn" id="kb-print">Print or save as PDF</button></p></div>
    <article class="kb paper" aria-label="Kneeboard card">
      <header class="kbh"><b>${esc(icao(A.id))} → ${esc(icao(B.id))}</b><span>${esc(sc.mission.date)} · ${esc(sc.mission.departUtc)} · ${sc.mission.night ? 'Night' : 'Day'} · alternate ${esc(icao(sc.route.alternate))}</span>
        <p class="kbwarn">Training only. Not for actual flight planning or navigation.</p></header>
      <section><h3>Navigation log</h3><table class="kbt"><thead><tr><th>To</th><th>Leg NM</th><th>Total NM</th><th>MH</th><th>GS</th><th>ETE min</th><th>Fuel gal</th><th>ETA</th><th>ATA</th></tr></thead><tbody>${rows}</tbody></table>
        <p class="kbs">TC ${C.hdg3(n.tc)} · WCA ${n.wca >= 0 ? '+' : '−'}${f1(Math.abs(n.wca))}° · TH ${C.hdg3(n.th)} · var ${esc(sc.route.variation)} · MH ${C.hdg3(n.mh)} · TAS ${f0(n.tas)} kt · ${f0(sc.cruise.altitude)} ft · wind ${C.hdg3(sc.cruise.wind.dir)}/${sc.cruise.wind.kt} · climb ${L.climbMin} min · total ${f1(L.totalMin)} min</p></section>
      <section class="kbcols"><div><h3>Frequencies</h3><ul class="kbf">${freqs.map((f) => `<li><span>${esc(f.ap)} ${esc(f.use)}</span><b>${esc(f.mhz)}</b>${f.mine ? '<i title="from your Step 9 card">•</i>' : ''}</li>`).join('')}</ul></div>
        <div><h3>Fuel</h3><ul class="kbf"><li><span>On board (usable)</span><b>${f1(fp.onboard)} gal</b></li><li><span>Taxi</span><b>${f1(fp.taxi)} gal</b></li><li><span>Flight, climb included</span><b>${f1(fp.L.flightGal)} gal</b></li><li><span>Reserve, ${fp.reserveMin} min</span><b>${f1(fp.reserveGal)} gal</b></li><li><span>Required</span><b>${f1(fp.requiredGal)} gal</b></li><li><span>Left at landing</span><b>${f1(fp.leftGal)} gal (${f0(fp.leftMin)} min)</b></li></ul></div>
        <div><h3>Weight and balance</h3><ul class="kbf"><li><span>Takeoff</span><b>${f0(w.takeoff.weight)} lb · CG ${fmt(w.takeoff.cg, 2)} in</b></li><li><span>Landing</span><b>${f0(w.landing.weight)} lb · CG ${fmt(w.landing.cg, 2)} in</b></li><li><span>Limits</span><b>${w.takeoff.ok && w.landing.ok ? 'inside' : 'OUTSIDE'} (max ${f0(ac.envelope.maxWeight)} lb)</b></li></ul></div></section>
      <section><h3>Weather</h3>${wx}${notams ? `<h3>NOTAMs</h3><ul class="kbn">${notams}</ul>` : ''}</section>
      <footer class="kbfoot">${capDef ? `Capstone ${capDef.n}, numbers set #${capRec(capDef.id).seed || 1}${own && Object.keys(own).length ? '' : ''}. ` : ''}Numbers worked from the scenario by this module’s calculation engine${capDef ? capDef.wbFix ? ', after the fix (auxiliary tanks drained)' : '' : ''}. ${!capDef ? 'Frequencies marked • are from your own Step 9 card. ' : ''}ETA and ATA are left for you to fill in.</footer>
    </article></div>`;
  host.querySelector('#kb-print').addEventListener('click', () => window.print());
  return { sub: () => kneeboardPage(host, ctx) };
}

// ================================================================= the logbook
function logbookPage(host) {
  leaveMode();
  const L = store.logbook(), tot = L.reduce((s, x) => s + (x.distNM || 0), 0);
  host.innerHTML = `<div class="page logpage"><p class="kicker">After the plan</p><h2 class="step">Logbook</h2>
    <p class="lede">A mock logbook: one line for every capstone or checkride you hand in. These are training records only, not flight time.</p>
    ${L.length ? `<div class="card logwrap"><table class="logt"><caption class="sr">Your planned flights</caption><thead><tr><th scope="col">Date</th><th scope="col">Route</th><th scope="col">Distance</th><th scope="col">Conditions</th><th scope="col">Score</th></tr></thead>
      <tbody>${[...L].reverse().map((x) => `<tr><td>${esc(x.date)}<small>handed in ${esc(new Date(x.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }))}</small></td><td><b>${esc(x.route)}</b><small>${x.checkride ? `Checkride${x.pass ? ', satisfactory' : ''}` : `Capstone ${x.n}`}</small></td><td>${f1(x.distNM)} NM</td><td>${esc(x.conditions)}</td><td>${x.score} of ${x.total}<small>${pct(x.score, x.total)}%</small></td></tr>`).join('')}</tbody>
      <tfoot><tr><th scope="row" colspan="2">${L.length} flight${L.length === 1 ? '' : 's'} planned</th><td>${f1(tot)} NM</td><td colspan="2"></td></tr></tfoot></table></div>`
    : '<div class="card"><p>No flights yet. Hand in a capstone and it appears here.</p><a class="btn" href="#/cap">Go to the capstones</a></div>'}
  </div>`;
  return {};
}
