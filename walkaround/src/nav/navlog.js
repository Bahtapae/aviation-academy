// Section 9: the nav log of the practice leg (KXYZ to KXYW). It fills itself in from the student's own work:
//   Part 1   the true course and distance they measured with the plotter, and the checkpoints they ranked first
//   Part 2   the heading ladder (wind correction, true, magnetic and compass heading) and the groundspeed
//   Part 3   the times and the fuel they worked out (the blanks step)
//   Part 4   the actual times (ATE, ATA) and the groundspeed they worked out, from the leg they flew in 3D
// It is printable, and it is saved in localStorage 'aviation-academy-navigation-v1' under navlog, where Section 11
// will read it. The shape is written out in docs/charts-and-navigation.md ("The saved nav log").
import { esc } from '../airspace/ui-common.js';
import { TRIP, navlogRows, d3 } from './navmath.js';
import { checkpointCandidates } from './navgeo.js';

const CPS = checkpointCandidates();
const r1 = (v) => (v == null ? null : Math.round(v * 10) / 10);

// the saved nav log, worked out from the study progress (never typed twice)
export function buildNavlog(study = {}, prev = {}) {
  const p1 = study['1'] || {}, p2 = study['2'] || {}, p3 = study['3'] || {}, fl = study['4']?.acts?.flight || {};
  const f1 = !!p1.guided?.right, f2 = !!p2.worked, f3 = !!p3.guided?.right, f4 = !!(fl.done && fl.calls?.[0] && fl.calls?.[1]);
  // checkpoints: the two the student ranked first (if they checked an order), else the two best; once the leg is
  // flown, the two the flight used (Ridge Pass and the grain elevator)
  const order = f4 ? ['pass', 'elevator'] : p1.rank?.checked && p1.rank.order ? p1.rank.order : ['pass', 'elevator'];
  const cps = order.slice(0, 2).map((id) => CPS.find((c) => c.id === id)).filter(Boolean).map((c) => ({ id: c.id, name: c.name, nm: c.nm, onChart: c.tier < 3 }));
  const rows = navlogRows(cps);
  const dep = prev.dep || (f4 && /^\d\d:\d\d$/.test(fl.dep || '') ? fl.dep : null), depMin = dep && /^\d\d:\d\d$/.test(dep) ? +dep.slice(0, 2) * 60 + +dep.slice(3) : null;
  const clock = (m) => { const t = ((Math.round(m) % 1440) + 1440) % 1440; return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
  const L = TRIP.lad, in3 = p3.guided?.inp || {};
  // the actuals of the flight (minutes after takeoff): top of climb, the two abeam calls, over Cedar Flats
  const actM = f4 ? { toc: fl.toc ?? null, pass: fl.calls[0].m, elevator: fl.calls[1].m, 'apt:KXYW': fl.end } : {};
  const prevOf = { toc: 0, pass: 'toc', elevator: 'pass', 'apt:KXYW': 'elevator' };
  const ateOf = (id) => { const m = actM[id], p = prevOf[id], pm = p === 0 ? 0 : actM[p]; return m == null || pm == null ? null : r1(m - pm); };
  const num = (v) => { const x = Number(String(v ?? '').replace(',', '.')); return Number.isFinite(x) && String(v ?? '').trim() !== '' ? x : null; };
  return {
    v: 1, updated: new Date().toISOString(),
    leg: { from: 'KXYZ', to: 'KXYW', via: 'Ridge Pass', fictional: true },
    filled: { p1: f1, p2: f2, p3: f3, p4: f4 },
    plan: { aircraft: 'N172AV (fictional)', alt: TRIP.alt, rpm: TRIP.rpm, tas: TRIP.tas, gph: TRIP.gph, wind: { dir: TRIP.wind.dir, spd: TRIP.wind.spd, ref: 'T' }, variation: '10W', deviationCard: 'N172AV' },
    tc: f1 ? p1.guided.tc : null, nm: f1 ? p1.guided.nm : null,
    wca: f2 ? L.wca : null, th: f2 ? L.th : null, mh: f2 ? L.mh : null, ch: f2 ? L.ch : null, gs: f2 ? TRIP.gs : null,
    dep,
    rows: rows.map((r) => ({ id: r.id, name: r.name, toc: r.toc, onChart: r.toc || r.id === 'apt:KXYW' || (cps.find((c) => c.id === r.id)?.onChart ?? true),
      legNm: f1 ? r1(r.leg) : null, remNm: f1 ? r1(r.rem) : null,
      ete: f3 ? r1(r.ete) : null, cum: f3 ? r1(r.cum) : null, eta: f3 && depMin != null ? clock(depMin + r.cum) : null, gal: f3 ? Math.round(r.gal * 100) / 100 : null,
      ate: f4 ? ateOf(r.id) : null, ata: f4 && depMin != null && actM[r.id] != null ? clock(depMin + actM[r.id]) : null,
      gsAct: f4 && r.id === 'elevator' && fl.q2?.gs != null ? r1(fl.q2.gs) : null })),
    actual: f4 ? { ete: r1(fl.end), gs: fl.q2?.gs != null ? r1(fl.q2.gs) : null, offAtPass: r1(fl.calls[0].off), ih: fl.ih ?? null, nh: fl.nh ?? null } : null,
    totals: f3 ? { ete: num(in3.tmin), gal: num(in3.tgal), cruiseMin: num(in3.cmin), cruiseGal: num(in3.cgal), taxi: TRIP.taxi, climb: { ...TRIP.climbR } } : null,
  };
}

export function createNavlog(host, { store, live } = {}) {
  let open = false;
  host.classList.add('navlog'); host.hidden = true; host.setAttribute('role', 'dialog'); host.setAttribute('aria-modal', 'true'); host.setAttribute('aria-labelledby', 'nl-t');
  const sync = () => { const n = buildNavlog(store.data.study, store.data.navlog || {}); store.data.navlog = n; return n; };
  const dash = '<span class="nl-blank" aria-label="not yet">·</span>';
  const v = (x, f = (y) => y) => (x == null ? dash : f(x));
  function render() {
    if (!open) { host.hidden = true; return; }
    host.hidden = false;
    const n = sync(), F = n.filled;
    const hd = (k) => (n[k] == null ? dash : `${d3(n[k])}`);
    const row = (r) => `<tr class="${r.toc ? 'toc' : ''}"><th scope="row">${esc(r.name)}${r.onChart ? '' : ' <em>(not on the chart)</em>'}</th>
      <td>${n.tc == null ? dash : d3(n.tc)}</td><td>${n.wca == null ? dash : `${Math.abs(n.wca)}${n.wca > 0 ? 'R' : n.wca < 0 ? 'L' : ''}`}</td><td>${hd('th')}</td><td>${hd('mh')}</td><td class="nl-ch">${hd('ch')}</td>
      <td>${v(r.legNm, (x) => x.toFixed(1))}</td><td>${v(r.remNm, (x) => x.toFixed(1))}</td>
      <td>${r.toc ? '<span class="muted">climb</span>' : v(n.gs)}</td><td class="nl-act">${v(r.gsAct, (x) => Math.round(x))}</td>
      <td>${v(r.ete, (x) => x.toFixed(1))}</td><td>${v(r.eta)}</td><td class="nl-act">${v(r.ate, (x) => x.toFixed(1))}</td><td class="nl-act">${v(r.ata)}</td><td>${v(r.gal, (x) => x.toFixed(1))}</td></tr>`;
    host.innerHTML = `<div class="nl-card">
      <div class="nl-head"><div><span class="chip">Nav log</span><h2 id="nl-t">Practice leg: Aviationary Field to Cedar Flats</h2><p class="nl-fict">FICTIONAL · NOT FOR NAVIGATION</p></div>
        <div class="nl-acts"><button type="button" data-nl="print">Print</button><button type="button" class="ghost" data-nl="close" aria-label="Close the nav log">×</button></div></div>
      <dl class="nl-plan"><div><dt>Airplane</dt><dd>N172AV (fictional)</dd></div><div><dt>Cruise</dt><dd>6,500 ft, 2,500 RPM</dd></div><div><dt>TAS</dt><dd>${TRIP.tas} KTAS</dd></div><div><dt>Fuel flow</dt><dd>${TRIP.gph} GPH</dd></div><div><dt>Wind</dt><dd>${d3(TRIP.wind.dir)}°T at ${TRIP.wind.spd} kt</dd></div><div><dt>Variation</dt><dd>10°W</dd></div>
        <div><dt>Departure</dt><dd><label class="sr" for="nl-dep">Departure time</label><input id="nl-dep" type="time" value="${esc(n.dep || '')}" data-nl-dep></dd></div></dl>
      <div class="nl-wrap" tabindex="0" role="region" aria-label="Nav log table, scrolls sideways"><table class="nl">
        <thead><tr><th rowspan="2" scope="col">Checkpoint</th><th scope="col">Course</th><th scope="col">WCA</th><th colspan="3" scope="colgroup">Heading</th><th colspan="2" scope="colgroup">Distance NM</th><th colspan="2" scope="colgroup">GS kt</th><th colspan="4" scope="colgroup">Time</th><th scope="col">Fuel</th></tr>
          <tr><th scope="col">°T</th><th scope="col">°</th><th scope="col">°T</th><th scope="col">°M</th><th scope="col">°C</th><th scope="col">Leg</th><th scope="col">Rem</th><th scope="col">Est</th><th scope="col">Act</th><th scope="col">ETE min</th><th scope="col">ETA</th><th scope="col">ATE</th><th scope="col">ATA</th><th scope="col">gal</th></tr></thead>
        <tbody><tr class="dep"><th scope="row">Aviationary Field (KXYZ), 1,450 ft</th><td colspan="10"></td><td>${n.dep ? esc(n.dep) : dash}</td><td></td><td></td><td>${F.p3 ? TRIP.taxi.toFixed(1) + ' <span class="muted">taxi</span>' : dash}</td></tr>
          ${n.rows.map(row).join('')}</tbody>
        <tfoot><tr><th scope="row">Total</th><td colspan="5"></td><td>${n.nm == null ? dash : (+n.nm).toFixed(1)}</td><td></td><td></td><td></td><td>${n.totals?.ete == null ? dash : n.totals.ete.toFixed(1)}</td><td></td><td class="nl-act">${n.actual ? n.actual.ete.toFixed(1) : dash}</td><td></td><td>${n.totals?.gal == null ? dash : n.totals.gal.toFixed(1)}</td></tr></tfoot>
      </table></div>
      <ul class="nl-from">
        <li class="${F.p1 ? 'done' : ''}">${F.p1 ? '✓' : '○'} Course and distance: your plotter answers in Part 1. Checkpoints: the two you ranked first.</li>
        <li class="${F.p2 ? 'done' : ''}">${F.p2 ? '✓' : '○'} Wind correction, headings and groundspeed: the heading ladder in Part 2.</li>
        <li class="${F.p3 ? 'done' : ''}">${F.p3 ? '✓' : '○'} Times and fuel: your answers in Part 3. Each row’s time and fuel are worked from them; up to the top of climb they come from the climb table.</li>
        <li class="${F.p4 ? 'done' : ''}">${F.p4 ? '✓' : '○'} Actual groundspeed, ATE and ATA: from the leg you fly in Part 4.${F.p4 ? ` The groundspeed you worked out between the two checkpoints, ${Math.round(n.actual.gs)} kt, against ${TRIP.gs} kt planned: the real wind was stronger.` : ''}</li>
      </ul>
      <p class="muted nl-foot">Saved on this device. Section 11, Planning a complete flight, picks it up for the whole trip, with the reserve, the flight plan and Zulu time.</p>
    </div>`;
  }
  host.addEventListener('click', (e) => {
    if (e.target === host) { close(); return; }
    const b = e.target.closest('[data-nl]'); if (!b) return;
    if (b.dataset.nl === 'close') close();
    if (b.dataset.nl === 'print') { sync(); store.save(); window.print(); }
  });
  host.addEventListener('change', (e) => { if (e.target.dataset.nlDep != null) { (store.data.navlog ||= {}).dep = e.target.value || null; sync(); store.save(); render(); host.querySelector('#nl-dep')?.focus(); if (live) live.textContent = `Departure ${e.target.value || 'cleared'}: the ETAs are filled in.`; } });
  host.addEventListener('keydown', (e) => { if (e.key === 'Escape') { close(); e.stopPropagation(); } });
  let back = null;
  function show() { back = document.activeElement; open = true; render(); host.querySelector('[data-nl="close"]')?.focus(); }
  function close() { open = false; render(); back?.focus?.(); }
  return { open: show, close, render: () => open && render(), sync, get isOpen() { return open; }, state: () => ({ open, data: sync() }) };
}
