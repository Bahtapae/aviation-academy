// Step 6, Performance. Five parts:
//   #/6/density  pressure altitude and density altitude: the FAA's Figure 8 (chart and altimeter table) with a live
//                reading on it, the PHAK's own worked example, and the same airplane on a cool sea-level day beside a
//                hot day at a 5,000 ft airport (takeoff roll and the climb to 50 ft from Figure 40, to scale)
//   #/6/wind     the wind on the runway: the crosswind graph (after the FAA's Figure 36), METAR wind true -> magnetic,
//                headwind and crosswind for Tekamah 33 and Sioux Gateway 31, and the crosswind against your limit
//   #/6/takeoff  the chart reader on Figure 40 (chartreader.js), then the takeoff drawn on the FAA airport diagram of
//                Tekamah with the climb past a 50 ft obstacle
//   #/6/landing  the same on Figure 37 for the landing at Sioux Gateway runway 31
//   #/6/check    the graded check (perfspec.js): pressure, standard and density altitude, wind components, ground
//                roll and total for both runways, the margin and "is it long enough?"
import * as C from '../calc.js';
import { esc, fmt, lesson, fact, verifyNote, results, tabs, reduced } from '../ui.js';
import { hintLadder, wireHints, costSpan, fillCost } from '../hints.js';
import { gl } from '../glossary.js';
import { gradeChain, num } from '../grade.js';
import { perfCase, perfDays, paFactor, daChart } from '../expect.js';
import { perfSpec } from '../perfspec.js';
import { createReader } from '../chartreader.js';

const PARTS = ['density', 'wind', 'takeoff', 'landing', 'check'];
const NAMES = { density: 'Density altitude', wind: 'Wind on the runway', takeoff: 'Takeoff chart', landing: 'Landing chart', check: 'Check your numbers' };
const f0 = (x) => fmt(x, 0), f1 = (x) => fmt(x, 1);
const r5 = (x) => Math.round(x / 5) * 5;
const D2R = Math.PI / 180;

export function render(host, ctx) {
  const sc = ctx.D.scenario, ac = ctx.D.aircraft, CH = ctx.D.charts;
  const T = perfCase(sc, ac, CH, 'takeoff'), L = perfCase(sc, ac, CH, 'landing'), DAYS = perfDays(sc, ac, CH);
  let sub = PARTS.includes(ctx.sub) ? ctx.sub : 'density', reader = null, raf = 0;
  const st = () => ctx.store.step(6);
  const mins = () => ctx.store.minimums();
  host.innerHTML = `<div class="page perf">
    <p class="kicker">Step 6 of 10</p><h2 class="step">Performance</h2>
    <p class="lede">Will the airplane get off Tekamah’s 4,000 ft runway and over the trees today, and stop on the runway at Sioux Gateway? The answer comes from the air (how thin it is: density altitude), the wind on the runway, the weight, and the FAA’s sample performance graphs, read the way you read them on paper.</p>
    <div id="ptabs"></div><div id="ppart"></div><div id="pnext"></div><p class="sr" aria-live="polite" id="plive"></p></div>`;
  const live = host.querySelector('#plive');

  function draw() {
    const s = st();
    cancelAnimationFrame(raf);
    host.querySelector('#ptabs').innerHTML = tabs(6, PARTS.map((id) => ({ id, label: NAMES[id], done: id === 'check' ? !!s.graded : !!s['seen_' + id] })), sub);
    host.querySelector('#ppart').innerHTML = PANEL[sub]();
    const i = PARTS.indexOf(sub);
    host.querySelector('#pnext').innerHTML = `<div class="next">${i > 0 ? `<a class="btn ghost" href="#/6/${PARTS[i - 1]}">‹ ${NAMES[PARTS[i - 1]]}</a>` : '<a class="btn ghost" href="#/5">‹ Step 5: Navigation log</a>'}${i < PARTS.length - 1 ? `<a class="btn" href="#/6/${PARTS[i + 1]}">${NAMES[PARTS[i + 1]]} ›</a>` : '<a class="btn" href="#/7">Step 7: Weight and balance ›</a>'}</div>`;
    WIRE[sub]?.();
    if (sub !== 'check' && !s['seen_' + sub]) ctx.store.setStep(6, { ['seen_' + sub]: Date.now() });
  }

  // ================================================================ density altitude
  // Figure 8 turned into numbers (planning/data/charts/perf-akts.json fig8): °F along the bottom, density altitude up
  const F8 = CH.fig8, f8c = F8.cal;
  const f8x = (c) => f8c.x0 + ((c * 9) / 5 + 32 - f8c.f0) * ((f8c.x1 - f8c.x0) / (f8c.f1 - f8c.f0));
  const f8y = (da) => f8c.y0 - (da - f8c.da0) * ((f8c.y0 - f8c.y1) / (f8c.da1 - f8c.da0));
  const F8BOX = [44, 52, 508, 480];
  const daPick = { oat: 21, pa: 5720, name: 'PHAK example (70 °F, 5,718 ft)' };   // the student reads Tekamah's own with the sliders
  function fig8Svg() {
    const da = daChart(F8, daPick.oat, daPick.pa), x = f8x(daPick.oat), yb = f8y(0) + 4, y = f8y(da);
    const ok = da > -2500 && da < 15500 && daPick.oat >= -18 && daPick.oat <= 43.4;
    const lab = `${f0(Math.round(da / 10) * 10)} ft`;
    return `<svg class="f8svg" viewBox="${F8BOX.join(' ')}" role="img" aria-label="FAA Figure 8, density altitude chart, with a reading: ${daPick.oat} °C and pressure altitude ${f0(daPick.pa)} ft give about ${lab} density altitude.">
      <image href="img/fig8.jpg" x="${F8BOX[0]}" y="${F8BOX[1]}" width="${F8BOX[2]}" height="${F8BOX[3]}" preserveAspectRatio="none"/>
      ${ok ? `<path class="f8-path" d="M${x.toFixed(1)} ${yb.toFixed(1)}V${y.toFixed(1)}H${(f8c.x0 + 1).toFixed(1)}"/><circle class="f8-dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4"/>
      <g class="f8-tag"><rect x="${(f8c.x0 + 6).toFixed(1)}" y="${(y - 19).toFixed(1)}" width="${lab.length * 6.4 + 12}" height="16" rx="3"/><text x="${(f8c.x0 + 12).toFixed(1)}" y="${(y - 7).toFixed(1)}">${lab}</text></g>` : ''}
    </svg>`;
  }
  // the same airplane on two days, side by side, to scale: roll to lift-off, then the climb to 50 ft
  function daysSvg(t = 1) {
    const W = 640, H = 270, pad = 16, colW = (W - pad * 3) / 2, maxD = 2700, k = (colW - 20) / maxD;
    const tall = matchMedia('(max-width:560px)').matches;   // a phone: the two days one under the other
    const one = (d, x0, hot) => {
      const g = d.read, gr = g.groundRoll, tot = g.total, run = Math.min(t, 1) * tot, y0 = 205;
      const p = run <= gr ? { x: run, h: 0 } : { x: run, h: (50 * (run - gr)) / (tot - gr) };
      const ax = x0 + 10 + p.x * k, ay = y0 - p.h * 1.5;
      let s = `<g class="dv ${hot ? 'hot' : 'cool'}"><rect class="dv-sky" x="${x0}" y="18" width="${colW}" height="${y0 - 18}" rx="12"/>`;
      // air: fewer dots in thinner air (density ratio from the density altitude, about 3% less per 1,000 ft)
      const dens = Math.max(0.3, 1 - Math.max(0, d.da) / 1000 * 0.03), n = Math.round(70 * dens);
      let seed = hot ? 7 : 3; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
      for (let i = 0; i < n; i++) s += `<circle class="dv-air" cx="${(x0 + 8 + rnd() * (colW - 16)).toFixed(1)}" cy="${(28 + rnd() * (y0 - 60)).toFixed(1)}" r="1.6"/>`;
      s += `<text class="dv-h" x="${x0 + 12}" y="40">${esc(d.name)}</text><text class="dv-s" x="${x0 + 12}" y="58">${d.oat} °C · pressure altitude ${f0(d.pa)} ft · density altitude ≈ ${f0(Math.round(d.da / 100) * 100)} ft</text>`;
      s += `<rect class="dv-rwy" x="${x0 + 10}" y="${y0}" width="${colW - 20}" height="9" rx="2"/>`;
      // ticks every 500 ft
      for (let f = 0; f <= maxD; f += 500) s += `<line class="dv-tk" x1="${x0 + 10 + f * k}" x2="${x0 + 10 + f * k}" y1="${y0 + 11}" y2="${y0 + 16}"/>${f % 1000 === 0 ? `<text class="dv-ax" x="${x0 + 10 + f * k}" y="${y0 + 28}" text-anchor="middle">${f0(f)}</text>` : ''}`;
      s += `<path class="dv-roll" d="M${x0 + 10} ${y0 - 3}H${(x0 + 10 + Math.min(run, gr) * k).toFixed(1)}"/>`;
      if (run > gr) s += `<path class="dv-climb" d="M${(x0 + 10 + gr * k).toFixed(1)} ${y0 - 3}L${ax.toFixed(1)} ${(ay - 3).toFixed(1)}"/>`;
      // the 50 ft obstacle where the total distance ends
      s += `<line class="dv-obs" x1="${(x0 + 10 + tot * k).toFixed(1)}" x2="${(x0 + 10 + tot * k).toFixed(1)}" y1="${y0}" y2="${y0 - 75}"/><text class="dv-ol" x="${(x0 + 10 + tot * k).toFixed(1)}" y="${y0 - 80}" text-anchor="middle">50 ft</text>`;
      s += `<g transform="translate(${ax.toFixed(1)} ${(ay - 9).toFixed(1)}) rotate(${p.h > 0 ? -8 : 0})"><path class="dv-plane" d="M-14 2 L10 2 L15 -1 L10 -3 L2 -3 L-4 -11 L-8 -11 L-6 -3 L-12 -3 L-15 -9 L-17 -9 L-16 2Z"/></g>`;
      if (t >= 1) s += `<text class="dv-n" x="${x0 + 12}" y="${y0 + 48}">Ground roll <tspan>${f0(r5(gr))} ft</tspan> · over 50 ft <tspan>${f0(r5(tot))} ft</tspan></text>`;
      return s + '</g>';
    };
    const c = DAYS.cool, h = DAYS.hot;
    return `<svg class="daysvg" viewBox="0 0 ${tall ? colW + pad * 2 : W} ${tall ? H * 2 : H + 8}" role="img" aria-label="The same airplane at ${f0(c.weight)} lb, no wind. ${esc(c.name)}: ground roll ${f0(r5(c.read.groundRoll))} ft, ${f0(r5(c.read.total))} ft over a 50 ft obstacle. ${esc(h.name)}: ground roll ${f0(r5(h.read.groundRoll))} ft, ${f0(r5(h.read.total))} ft.">${one(c, pad, false)}${tall ? `<g transform="translate(0 ${H})">${one(h, pad, true)}</g>` : one(h, pad * 2 + colW, true)}</svg>`;
  }
  function playDays() {
    const el = host.querySelector('#dvbox'); if (!el) return;
    if (reduced()) { el.innerHTML = daysSvg(1); return; }
    const t0 = performance.now(), dur = 3600;
    const step = (now) => { const t = Math.min(1, (now - t0) / dur); el.innerHTML = daysSvg(t); if (t < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  }

  // ================================================================ wind on the runway
  const windCase = { k: 't' };
  function xwSvg(c) {
    // the FAA crosswind graph's geometry: quarter circles of wind speed, rays of the angle off the runway
    const S = 300, O = { x: 46, y: S - 34 }, k = (S - 80) / 30, maxK = 30;
    let s = '';
    for (let v = 5; v <= maxK; v += 5) s += `<path class="xw-arc${v % 10 ? '' : ' big'}" d="M${O.x} ${O.y - v * k} A${v * k} ${v * k} 0 0 1 ${O.x + v * k} ${O.y}"/>`;
    for (let a = 0; a <= 90; a += 10) { const e = { x: O.x + Math.sin(a * D2R) * maxK * k, y: O.y - Math.cos(a * D2R) * maxK * k }; s += `<line class="xw-ray" x1="${O.x}" y1="${O.y}" x2="${e.x.toFixed(1)}" y2="${e.y.toFixed(1)}"/><text class="xw-al" x="${(O.x + Math.sin(a * D2R) * (maxK * k + 12)).toFixed(1)}" y="${(O.y - Math.cos(a * D2R) * (maxK * k + 12) + 4).toFixed(1)}" text-anchor="middle">${a}°</text>`; }
    for (let v = 0; v <= maxK; v += 10) s += `<text class="xw-ax" x="${O.x + v * k}" y="${O.y + 16}" text-anchor="middle">${v}</text><text class="xw-ax" x="${O.x - 8}" y="${O.y - v * k + 4}" text-anchor="end">${v}</text>`;
    s += `<text class="xw-t" x="${O.x + 15 * k}" y="${O.y + 30}" text-anchor="middle">Crosswind component (kt)</text><text class="xw-t" transform="translate(${O.x - 30} ${O.y - 15 * k}) rotate(-90)" text-anchor="middle">Headwind component (kt)</text>`;
    const ang = Math.abs(C.angDiff(c.wdM, c.rwyHdg)), P = { x: O.x + Math.sin(ang * D2R) * c.ws * k, y: O.y - Math.cos(ang * D2R) * c.ws * k };
    s += `<line class="xw-w" x1="${O.x}" y1="${O.y}" x2="${P.x.toFixed(1)}" y2="${P.y.toFixed(1)}"/><path class="xw-c" d="M${O.x} ${P.y.toFixed(1)}H${P.x.toFixed(1)}V${O.y}"/><circle class="xw-dot" cx="${P.x.toFixed(1)}" cy="${P.y.toFixed(1)}" r="4.5"/>
      <text class="xw-v" x="${(P.x + 8).toFixed(1)}" y="${(P.y - 6).toFixed(1)}">${c.ws} kt at ${f0(ang)}°</text>`;
    return `<svg class="xwsvg" viewBox="0 0 ${S + 20} ${S + 6}" role="img" aria-label="Crosswind graph: wind ${c.ws} knots at ${f0(ang)} degrees to runway ${c.runway} gives about ${f1(c.hw)} knots headwind and ${f1(c.xw)} knots crosswind.">${s}</svg>`;
  }
  function rwySvg(c) {
    // the runway as you see it on the approach, with the wind arrow (magnetic) and the two components
    const S = 220, O = { x: S / 2, y: S / 2 }, rot = (deg) => deg - c.rwyHdg;   // runway pointing up the page
    const wa = rot(c.wdM) * D2R, wv = { x: Math.sin(wa), y: -Math.cos(wa) }, L = 78;
    return `<svg class="rwsvg" viewBox="0 0 ${S} ${S}" role="img" aria-label="Runway ${c.runway} pointing up; the wind from ${f0(c.wdM)}° magnetic, from the ${c.xFrom}.">
      <rect class="rw-r" x="${O.x - 13}" y="22" width="26" height="${S - 44}" rx="2"/><text class="rw-n" x="${O.x}" y="${S - 30}" text-anchor="middle">${esc(c.runway)}</text><line class="rw-cl" x1="${O.x}" x2="${O.x}" y1="34" y2="${S - 52}"/>
      <line class="rw-w" x1="${(O.x + wv.x * L).toFixed(1)}" y1="${(O.y + wv.y * L).toFixed(1)}" x2="${(O.x + wv.x * 18).toFixed(1)}" y2="${(O.y + wv.y * 18).toFixed(1)}" marker-end="url(#rw-ah)"/>
      <defs><marker id="rw-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#7A5600"/></marker></defs>
      <text class="rw-wl" x="${(O.x + wv.x * (L + 14)).toFixed(1)}" y="${(O.y + wv.y * (L + 14) + 4).toFixed(1)}" text-anchor="middle">${C.hdg3(c.wdM)}°M</text></svg>`;
  }

  // ================================================================ the runway on the FAA airport diagram
  function diagramSvg(c, rd) {
    const dg = c.ap.diagram, b = dg.box, rw = Object.values(dg.runways)[0], thr = rw.ends[c.runway], far = Object.entries(rw.ends).find(([k]) => k !== c.runway)[1];
    const len = Math.hypot(far[0] - thr[0], far[1] - thr[1]), u = [(far[0] - thr[0]) / len, (far[1] - thr[1]) / len], ftPt = rw.lengthFt / len;
    const at = (ft) => [thr[0] + (u[0] * ft) / ftPt, thr[1] + (u[1] * ft) / ftPt];
    const nrm = [-u[1], u[0]], off = (p, d) => [p[0] + nrm[0] * d, p[1] + nrm[1] * d];
    const gr = rd.groundRoll, tot = rd.total, over = tot > rw.lengthFt;
    const seg = (a, z, cls, o = 0) => { const A = off(at(a), o), Z = off(at(Math.min(z, rw.lengthFt * 1.15)), o); return `<line class="${cls}" x1="${A[0].toFixed(1)}" y1="${A[1].toFixed(1)}" x2="${Z[0].toFixed(1)}" y2="${Z[1].toFixed(1)}"/>`; };
    const land = c.which === 'landing';
    // takeoff: roll from the threshold, then the climb to 50 ft; landing: over 50 ft at the threshold, the air part, then the roll
    const air0 = land ? 0 : gr, air1 = land ? tot - gr : tot, roll0 = land ? tot - gr : 0, roll1 = land ? tot : gr;
    const lab = (ft, text, o, cls = '') => { const p = off(at(ft), o); return `<text class="ad-l ${cls}" x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}">${text}</text>`; };
    let s = `<image href="${esc(dg.image)}" x="${b[0]}" y="${b[1]}" width="${b[2] - b[0]}" height="${b[3] - b[1]}" preserveAspectRatio="none"/>`;
    s += seg(Math.min(tot, rw.lengthFt), rw.lengthFt, 'ad-left', 0);
    s += seg(roll0, roll1, 'ad-roll', 0) + seg(air0, air1, 'ad-air', 0);
    const m1 = off(at(0), -9), m2 = off(at(Math.min(tot, rw.lengthFt * 1.15)), -9);
    s += `<circle class="ad-pt" cx="${at(land ? roll0 : gr)[0].toFixed(1)}" cy="${at(land ? roll0 : gr)[1].toFixed(1)}" r="3"/>`;
    s += `<line class="ad-obs" x1="${off(at(land ? 0 : tot), -7)[0].toFixed(1)}" y1="${off(at(land ? 0 : tot), -7)[1].toFixed(1)}" x2="${off(at(land ? 0 : tot), 7)[0].toFixed(1)}" y2="${off(at(land ? 0 : tot), 7)[1].toFixed(1)}"/>`;
    void m1; void m2;
    const side = c.ap.id === 'TQE' ? 16 : -16, mid = (a, z) => (a + z) / 2;
    s += lab(mid(roll0, roll1), `roll ${f0(r5(gr))} ft`, side, 'roll') + lab(mid(air0, air1), land ? 'over 50 ft → touchdown' : `50 ft at ${f0(r5(tot))} ft`, -side * 1.2, 'air');
    s += lab(Math.min(rw.lengthFt - 250, Math.max(tot + 500, (tot + rw.lengthFt) / 2)), `${over ? 'SHORT by' : 'margin'} ${f0(Math.abs(r5(rw.lengthFt - tot)))} ft`, side, over ? 'bad' : 'left');
    return `<svg class="adsvg" viewBox="${b[0]} ${b[1]} ${b[2] - b[0]} ${b[3] - b[1]}" role="img" aria-label="${esc(dg.label)}. Runway ${c.runway}, ${f0(rw.lengthFt)} ft: ${land ? 'over 50 ft at the threshold, ' : ''}ground roll ${f0(r5(gr))} ft, total ${f0(r5(tot))} ft, ${over ? 'longer than the runway' : 'margin ' + f0(r5(rw.lengthFt - tot)) + ' ft'}.">${s}</svg>`;
  }
  function sideSvg(c, rd) {
    // the side view: the runway, the roll, the climb (or descent) through 50 ft, and a 50 ft obstacle at the end
    const W = 600, H = 120, len = c.lengthFt, span = Math.max(len, rd.total) * 1.06, k = (W - 30) / span, y0 = 92, hk = 1.0;
    const land = c.which === 'landing', gr = rd.groundRoll, tot = rd.total, x = (ft) => 15 + ft * k;
    let s = `<rect class="sv-rwy" x="${x(0)}" y="${y0}" width="${(len * k).toFixed(1)}" height="6"/>`;
    if (land) s += `<path class="sv-air" d="M${x(0)} ${y0 - 50 * hk}L${x(tot - gr).toFixed(1)} ${y0}"/><path class="sv-roll" d="M${x(tot - gr).toFixed(1)} ${y0 - 2}H${x(tot).toFixed(1)}"/>`;
    else s += `<path class="sv-roll" d="M${x(0)} ${y0 - 2}H${x(gr).toFixed(1)}"/><path class="sv-air" d="M${x(gr).toFixed(1)} ${y0}L${x(tot).toFixed(1)} ${y0 - 50 * hk}L${x(tot + (tot - gr) * 0.6).toFixed(1)} ${y0 - 80 * hk}"/>`;
    const ob = land ? 0 : len;
    s += `<rect class="sv-obs" x="${(x(ob) - (land ? 10 : 0)).toFixed(1)}" y="${y0 - 50 * hk}" width="10" height="${50 * hk}"/><text class="sv-l" x="${x(ob).toFixed(1)}" y="${y0 - 56}" text-anchor="middle">50 ft</text>`;
    s += `<text class="sv-l" x="${x(len).toFixed(1)}" y="${y0 + 20}" text-anchor="end">runway end · ${f0(len)} ft</text><text class="sv-l" x="${x(0)}" y="${y0 + 20}">${land ? 'threshold' : 'start of the roll'}</text>`;
    const clears = land ? true : tot <= len;
    return `<svg class="svsvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Side view: ${land ? 'over a 50 ft obstacle at the threshold, then the landing' : 'the takeoff roll and the climb'}; ${clears ? 'the airplane is at 50 ft before the runway end' : 'the airplane is not at 50 ft by the runway end'}.">${s}</svg>`;
  }

  // ================================================================ the parts
  const ex = CH.fig40.example;
  const PANEL = {
    density: () => {
      const c = T, sp = { elev: 5883, alt: 30.10, oatF: 70 }, spPA = sp.elev + paFactor(F8.table, sp.alt);
      return `${lesson('perf-pa', `<p>${fact('isa-standard', { short: true })} <span class="cite">PHAK 11-2</span></p>
        <p data-spot="pa-def">${fact('pa-def', { short: true })} <span class="cite">PHAK 11-3</span></p>
        <div class="grid2"><div class="card mini" data-spot="pa-work"><h4>Two ways to the same number</h4>
          <p class="small"><b>The FAA table</b> (Figure 8, right side): find the altimeter setting, read the conversion factor, add it to the field elevation.</p>
          <p class="small"><b>The rule of thumb</b>: ${fact('pa-formula', { short: true })}</p>
          <p class="small" data-spot="pa-sign"><b>The sign.</b> A setting <i>above</i> 29.92 means the pressure is higher than standard, so the pressure altitude is <i>below</i> the field elevation; below 29.92, above it.</p></div>
        <div class="card mini worked"><h4>Worked example (PHAK Sample Problem 1)</h4>
          <p class="small">Airport elevation ${f0(sp.elev)} ft, altimeter ${sp.alt.toFixed(2)} "Hg, OAT ${sp.oatF} °F.</p>
          <ol class="small"><li>Table: 30.10 → <b>${f0(paFactor(F8.table, sp.alt))} ft</b>. Pressure altitude = ${f0(sp.elev)} − 165 = <b>${f0(spPA)} ft</b>.</li>
          <li>Rule of thumb: ${f0(sp.elev)} + (29.92 − 30.10) × 1,000 = ${f0(C.pressureAltitude(sp.elev, sp.alt))} ft. Within 15 ft.</li>
          <li data-spot="isa">Standard temperature there: 15 − 2 × ${f1(spPA / 1000)} = <b>${f1(C.isaTempC(spPA))} °C</b>.</li></ol>
          <p class="cite">PHAK (FAA-H-8083-25C) 11-20 to 11-21</p></div></div>`)}
      ${lesson('perf-da', `<p data-spot="da-def">${fact('da-def', { short: true })} <span class="cite">PHAK 11-3 to 11-4</span></p>
        <p class="small">${fact('da-example', { short: true })} <span class="cite">PHAK 11-4</span></p>
        <div class="f8grid">
          <figure class="f8fig"><div class="f8box" id="f8box">${fig8Svg()}</div><figcaption class="figcap">FAA-CT-8080-2H Figure 8. Up from the temperature to the pressure altitude line, then across to the density altitude.</figcaption></figure>
          <div class="f8side">
            <fieldset class="whatif"><legend>Read the chart</legend>
              <label class="sl">Outside air temperature <b id="f8t">${daPick.oat} °C</b><input type="range" id="f8oat" min="-18" max="43" step="1" value="${daPick.oat}"></label>
              <label class="sl">Pressure altitude <b id="f8p">${f0(daPick.pa)} ft</b><input type="range" id="f8pa" min="-1000" max="12000" step="10" value="${daPick.pa}"></label>
              <div class="row"><button type="button" class="btn sm ghost" data-f8="ex">PHAK example</button><button type="button" class="btn sm ghost" data-f8="cool">Cool, sea level</button><button type="button" class="btn sm ghost" data-f8="hot">Hot, 5,000 ft</button></div>
              <p class="f8out" id="f8out" aria-live="polite"></p></fieldset>
            <div class="card mini" data-spot="da-work"><h4>The cross-check</h4><p class="small">${fact('da-rule', { short: true })}</p>
              <p class="small">PHAK example: ${f0(spPA)} + 120 × (21 − ${f1(C.isaTempC(spPA))}) = ${f0(C.densityAltitude(spPA, C.fToC(70)))} ft; the PHAK reads the chart as <b>7,700 ft</b>.</p>${verifyNote(ctx.D.sources.facts['da-rule'].verify)}</div>
          </div></div>
        <p class="small">Your turn is in <a href="#/6/check">Check your numbers</a>: Tekamah, field elevation ${f0(c.elev)} ft, from its METAR: <code>${esc(c.met && sc.weather.metars.find((x) => x.station === c.P.metar).raw)}</code>.</p>`, { cls: 'wide' })}
      ${lesson('perf-daviz', `<p>The same airplane at ${f0(DAYS.cool.weight)} lb with no wind, on Figure 40. Thinner air means a longer roll before the wing makes enough lift, and a flatter climb.</p>
        <div class="dvbox" id="dvbox">${daysSvg(1)}</div>
        <div class="row"><button type="button" class="btn sm" id="dvplay">${reduced() ? 'Show both takeoffs' : 'Run both takeoffs'}</button></div>
        <p class="small">On the hot day the ground roll is ${f1(DAYS.hot.read.groundRoll / DAYS.cool.read.groundRoll)} times as long, and the airplane needs ${f0(r5(DAYS.hot.read.total - DAYS.hot.read.groundRoll))} ft instead of ${f0(r5(DAYS.cool.read.total - DAYS.cool.read.groundRoll))} ft of air to climb the first 50 ft. The graph gives no climb rate for this airplane: the climb shown is only to 50 ft.</p>`, { cls: 'wide' })}`;
    },
    wind: () => {
      const c = windCase.k === 't' ? T : L, m = mins();
      const limit = m && Number.isFinite(m.xwindKt) ? m.xwindKt : null;
      const rawT = sc.weather.metars.find((x) => x.station === T.P.metar).raw, rawL = sc.weather.tafs.find((x) => x.station === L.P.taf).raw;
      return `${lesson('perf-wind', `<p data-spot="true-mag">${fact('wind-true-metar', { short: true })} <span class="cite">AIM 7-1-29, 7-1-10</span> ${fact('runway-number', { short: true })} <span class="cite">PHAK 14-8</span></p>
        <p class="small">So turn a METAR wind into magnetic before you set it against a runway: here the variation is ${esc(sc.route.variation.replace('E', '°E'))}, and east is least: ${T.wdT}° true = ${T.wdM}° magnetic. (Three degrees changes the components by a few tenths of a knot; the habit matters more.)</p>
        <div class="xwgrid">
          <div class="card mini"><div class="seg2" role="group" aria-label="Which runway"><button type="button" data-wc="t" aria-pressed="${windCase.k === 't'}">Tekamah 33</button><button type="button" data-wc="l" aria-pressed="${windCase.k === 'l'}">Sioux Gateway 31</button></div>
            <p class="small">${windCase.k === 't' ? `Tekamah METAR: <code>${esc(rawT)}</code>` : `Sioux Gateway TAF for your arrival (about 1450Z): <code>${esc(rawL.split(' FM')[0])}</code>`}</p>
            <div class="xwrow">${rwySvg(c)}<dl class="xwnums"><dt>Wind</dt><dd>${C.hdg3(c.wdT)}° true, ${c.ws} kt = <b>${C.hdg3(c.wdM)}° magnetic</b></dd><dt>Runway ${esc(c.runway)}</dt><dd>${c.rwyHdg}° magnetic</dd><dt>Angle</dt><dd>${f0(Math.abs(C.angDiff(c.wdM, c.rwyHdg)))}°, from the ${c.xFrom}</dd></dl></div>
            <p class="small" data-spot="components"><b>The components.</b> ${fact('xwind-components', { short: true })}</p></div>
          <figure class="card mini xwfig">${xwSvg(c)}<figcaption class="figcap">Drawn after FAA-CT-8080-2H Figure 36 (the crosswind component graph). Its own example: 40 kt at 30° gives 35 kt headwind and 20 kt crosswind.</figcaption></figure>
        </div>
        <p class="small">${fact('perf-wind-effect', { short: true })} <span class="cite">PHAK 11-15</span></p>`, { cls: 'wide' })}
      ${lesson('perf-xwind', `<p>${fact('xwind-cert', { short: true })} <span class="cite">PHAK 11-25</span></p>
        <p data-spot="sample-none">${fact('xwind-sample-none', { short: true })}</p>${verifyNote(ctx.D.sources.facts['xwind-sample-none'].verify)}
        <p class="xwlimit">${limit == null ? `You have not set a crosswind limit yet. <a href="#/2/minimums">Set your personal minimums in Step 2</a> and it shows here.` : `Your limit from Step 2: <b>${limit} kt</b>. Tekamah 33: about ${f1(T.xw)} kt <span class="fchip ${T.xw <= limit ? 'ok' : 'no'}">${T.xw <= limit ? 'within your limit' : 'over your limit'}</span> · Sioux Gateway 31: about ${f1(L.xw)} kt <span class="fchip ${L.xw <= limit ? 'ok' : 'no'}">${L.xw <= limit ? 'within your limit' : 'over your limit'}</span>`}</p>`)}`;
    },
    takeoff: () => readerPanel('takeoff'),
    landing: () => readerPanel('landing'),
    check: () => {
      const s = st(), g = s.graded ? grade() : null, F = Object.fromEntries(spec.fields.map((f) => [f.id, f])), en = s.entries || {};
      const mark = (id) => { const r = g?.results.find((x) => x.id === id); return r ? (r.ok ? 'ok' : 'no') : ''; };
      const cell = (id, unit) => `<td class="in ${mark(id)}"><input id="pc-${id}" data-f="${id}" inputmode="decimal" autocomplete="off" aria-label="${esc(F[id].label)}" value="${esc(en[id] ?? '')}"><span class="u">${unit}</span><span class="mk" aria-hidden="true">${mark(id) === 'ok' ? '✓' : mark(id) === 'no' ? '✗' : ''}</span></td>`;
      const yn = (id) => `<fieldset class="yn ${mark(id)}" data-f="${id}"><legend>${esc(F[id].label)}</legend>${['yes', 'no'].map((v) => `<label><input type="radio" name="pc-${id}" value="${v}" ${en[id] === v ? 'checked' : ''}><span>${v === 'yes' ? 'Yes' : 'No'}</span></label>`).join('')}<span class="mk" aria-hidden="true">${mark(id) === 'ok' ? '✓' : mark(id) === 'no' ? '✗' : ''}</span></fieldset>`;
      const row = (id, name, unit, small = '') => `<tr><th scope="row">${name}${small ? `<small>${small}</small>` : ''}</th>${cell(id, unit)}</tr>`;
      const mt = sc.weather.metars.find((x) => x.station === T.P.metar).raw, ms = sc.weather.metars.find((x) => x.station === L.P.metar).raw, tf = sc.weather.tafs.find((x) => x.station === L.P.taf).raw.split(' FM')[0];
      return lesson('perf-check', `<p>Work these from the reports and your own readings. A chart reading that is right from your own pressure altitude and headwind counts as right, and the first mistake keeps its own mark.</p>
        <div class="pcgiven card mini"><p class="small"><b>Tekamah</b>, elevation ${f0(T.elev)} ft, runway ${T.runway} (${f0(T.lengthFt)} ft): <code>${esc(mt)}</code></p>
          <p class="small"><b>Sioux Gateway</b>, elevation ${f0(L.elev)} ft, runway ${L.runway} (${f0(L.lengthFt)} ft): <code>${esc(ms)}</code> · forecast for your arrival: <code>${esc(tf)}</code></p>
          <p class="small">Variation ${esc(sc.route.variation.replace('E', '°E'))}. Takeoff weight ${f0(T.weight)} lb, landing weight ${f0(L.weight)} lb (Step 7).</p></div>
        <p class="small" data-spot="margin">${fact('runway-enough', { short: true })}</p>
        <form class="ws paper" id="pcform" novalidate>
          <table class="wst"><caption>Takeoff: Tekamah runway ${esc(T.runway)}</caption><tbody>
            ${row('pa', 'Pressure altitude', 'ft')}${row('isa', 'Standard temperature there', '°C')}${row('da', 'Density altitude', 'ft')}
            ${row('thw', 'Headwind component', 'kt')}${row('txw', 'Crosswind component', 'kt')}
            ${row('tgr', 'Ground roll', 'ft', 'Figure 40')}${row('ttot', 'Total over a 50 ft obstacle', 'ft', 'Figure 40')}${row('tmar', 'Margin: runway − total', 'ft')}</tbody></table>
          ${yn('tok')}
          <table class="wst"><caption>Landing: Sioux Gateway runway ${esc(L.runway)}</caption><tbody>
            ${row('lhw', 'Headwind component', 'kt', 'TAF wind')}${row('lxw', 'Crosswind component', 'kt')}
            ${row('lgr', 'Ground roll', 'ft', 'Figure 37')}${row('ltot', 'Total over a 50 ft obstacle', 'ft', 'Figure 37')}${row('lmar', 'Margin: runway − total', 'ft')}</tbody></table>
          ${yn('lok')}
        </form>
        <div class="wsact"><button type="button" class="btn" id="pc-check">Check my numbers</button><button type="button" class="btn ghost" id="pc-clear">Clear</button></div>
        ${hintLadder(6)}
        <div id="pc-res" aria-live="polite">${g ? resHtml(g) : ''}</div>`);
    },
  };

  function readerPanel(which) {
    const c = which === 'takeoff' ? T : L, s = st(), m = c.m, saved = s['rd_' + which];
    const own = ownInputs(which);
    return `${which === 'takeoff' ? lesson('perf-read', `<p>${fact('akts-perf-graphs', { short: true })}</p>
        <ul class="small"><li data-spot="pa-not-elev"><b>Start from pressure altitude</b>, not the field elevation.</li><li data-spot="pa-not-da"><b>Not density altitude either:</b> the temperature section turns pressure altitude and temperature into density for you.</li><li data-spot="guides"><b>Along the guide lines</b>, never straight across a section (unless your number sits on the reference line).</li><li data-spot="wind-lines"><b>Headwind lines</b> slope down: a headwind shortens the run. The dashed <b>tailwind lines</b> climb.</li></ul>
        <p class="small">${fact('perf-adverse', { short: true })} <span class="cite">PHAK 11-20</span></p>
        <p class="small">${fact('akts-fig40-example', { short: true })} <button type="button" class="linkish" data-show="ex">Show me the FAA example on the chart</button></p>`, { cls: 'wide' }) : ''}
      ${lesson(which === 'takeoff' ? 'perf-takeoff' : 'perf-landing', `<div class="crgiven card mini"><p class="small"><b>Your numbers for this reading</b> (${which === 'takeoff' ? `takeoff, ${c.ap.name} runway ${c.runway}` : `landing, ${c.ap.name} runway ${c.runway}`}):</p>
          <ul class="small"><li>Outside air temperature: <b>${c.oat} °C</b> (${c.ap.id} METAR)</li><li>Pressure altitude: ${own.pa != null ? `<b>${f0(own.pa)} ft</b> (your answer in Check your numbers)` : which === 'takeoff' ? 'work it out from the METAR first (<a href="#/6/density">Density altitude</a>); the check part grades it' : `elevation ${f0(c.elev)} ft, altimeter ${c.altimeter.toFixed(2)}: work it out the same way`}</li>
          <li>Weight: <b>${f0(c.weight)} lb</b> (${which === 'takeoff' ? 'takeoff' : 'landing'} weight, Step 7)</li><li>Wind component: ${own.hw != null ? `<b>${f1(own.hw)} kt</b> (your answer)` : `from <a href="#/6/wind">Wind on the runway</a>`}</li></ul>
          ${which === 'landing' ? `<p class="small">${fact('akts-fig37-example', { short: true })}</p>${verifyNote(ctx.D.sources.facts['akts-fig37-example'].verify)}` : ''}</div>
        <div id="crhost" data-spot="reading"></div>
        <div class="crbtns"><button type="button" class="btn sm ghost" data-show="right">Show me the correct reading</button><button type="button" class="btn sm ghost" data-show="reset">Start again</button></div>
        <h4 class="adh">On the ${esc(c.ap.name)} airport diagram</h4>
        <div class="adgrid"><div class="adbox" id="adbox">${diagramSvg(c, readFor(which, saved))}</div>
          <div><div class="svbox" id="svbox">${sideSvg(c, readFor(which, saved))}</div>
          <p class="small" id="adwhat">${adWhat(c, saved)}</p>
          <p class="cite">${esc(c.ap.diagram.label)}. Not current for navigation; training only.</p>${c.ap.diagram.note ? `<p class="small note">${esc(c.ap.diagram.note)}</p>` : ''}</div></div>`, { cls: 'wide' })}`;
  }
  /** the reading drawn on the diagram: the student's own finished path, else the chart's correct reading */
  function readFor(which, saved) {
    const c = which === 'takeoff' ? T : L;
    if (saved && saved.stage >= 4 && saved.total != null) return { groundRoll: saved.groundRoll, total: saved.total, mine: true };
    return { groundRoll: c.groundRoll, total: c.total, mine: false };
  }
  function adWhat(c, saved) {
    const rd = readFor(c.which, saved), mar = c.lengthFt - rd.total;
    return `${rd.mine ? 'Your reading' : 'The chart’s reading (finish the chart above to draw yours)'}: ground roll ${f0(r5(rd.groundRoll))} ft, ${f0(r5(rd.total))} ft over a 50 ft obstacle. Runway ${esc(c.runway)} is ${f0(c.lengthFt)} ft: ${mar >= 0 ? `<b>long enough</b>, with ${f0(r5(mar))} ft to spare.` : `<b>not long enough</b>: ${f0(r5(-mar))} ft short.`}`;
  }
  function ownInputs(which) {
    const en = st().entries || {}, k = which === 'takeoff' ? 't' : 'l';
    const pa = which === 'takeoff' ? num(en.pa) : null, hw = num(en[k + 'hw']);
    return { pa: Number.isFinite(pa) ? pa : null, hw: Number.isFinite(hw) ? hw : null };
  }

  // ================================================================ grading
  const spec = perfSpec(sc, ac, CH);
  function grade() { return gradeChain(spec, st().entries || {}, ctx.D.tolerances); }
  function resHtml(g) {
    const fv = (v, r) => (v === '' || v == null ? '' : r.id.endsWith('ok') ? (v === 'yes' ? 'Yes' : 'No') : Number.isFinite(+String(v).replace(/,/g, '')) ? fmt(+String(v).replace(/,/g, ''), Math.abs(+String(v).replace(/,/g, '')) < 100 ? 1 : 0) + ' ' + (r.unit || '') : String(v));
    const wrong = g.results.filter((r) => !r.ok);
    return `<p class="score" tabindex="-1">${g.score.right} of ${g.score.total} right${g.results.some((r) => r.carried) ? ` (${g.results.filter((r) => r.carried).length} right from your own earlier numbers)` : ''}${costSpan(6, g.score.right, g.score.total)}</p>${wrong.length ? results({ results: wrong }, fv) : '<p class="ok">Your performance numbers check out. Takeoff and landing distances, the T of NWKRAFT, is done.</p>'}`;
  }

  // ================================================================ wiring
  const WIRE = {
    density: () => {
      const oat = host.querySelector('#f8oat'), pa = host.querySelector('#f8pa'), out = host.querySelector('#f8out');
      const upd = () => {
        host.querySelector('#f8box').innerHTML = fig8Svg();
        host.querySelector('#f8t').textContent = `${daPick.oat} °C`; host.querySelector('#f8p').textContent = `${f0(daPick.pa)} ft`;
        oat.value = daPick.oat; pa.value = daPick.pa;
        const ch = daChart(F8, daPick.oat, daPick.pa), fm = C.densityAltitude(daPick.pa, daPick.oat);
        out.innerHTML = `${esc(daPick.name)}: the chart reads about <b>${f0(Math.round(ch / 50) * 50)} ft</b>; the rule of thumb gives ${f0(Math.round(fm / 10) * 10)} ft.`;
      };
      oat.addEventListener('input', () => { daPick.oat = +oat.value; daPick.name = 'Your pick'; upd(); });
      pa.addEventListener('input', () => { daPick.pa = +pa.value; daPick.name = 'Your pick'; upd(); });
      host.querySelectorAll('[data-f8]').forEach((b) => b.addEventListener('click', () => {
        const k = b.dataset.f8;
        if (k === 'ex') Object.assign(daPick, { oat: Math.round(C.fToC(70)), pa: 5720, name: 'PHAK example (70 °F, 5,718 ft)' });
        else Object.assign(daPick, { oat: DAYS[k].oat, pa: DAYS[k].pa, name: DAYS[k].name });
        upd();
      }));
      upd();
      host.querySelector('#dvplay').addEventListener('click', playDays);
    },
    wind: () => { host.querySelectorAll('[data-wc]').forEach((b) => b.addEventListener('click', () => { windCase.k = b.dataset.wc; draw(); host.querySelector(`[data-wc="${windCase.k}"]`)?.focus(); })); },
    takeoff: () => wireReader('takeoff'),
    landing: () => wireReader('landing'),
    check: () => {
      const form = host.querySelector('#pcform');
      wireHints(host, 6, ctx);
      const save = () => { const en = {}; form.querySelectorAll('[data-f]').forEach((x) => { if (x.tagName === 'INPUT') { if (x.value.trim() !== '') en[x.dataset.f] = x.value.trim(); } else { const c = x.querySelector('input:checked'); if (c) en[x.dataset.f] = c.value; } }); ctx.store.setStep(6, { entries: en }); };
      form.addEventListener('input', save); form.addEventListener('change', save);
      form.addEventListener('submit', (e) => e.preventDefault());
      host.querySelector('#pc-check').addEventListener('click', () => {
        save(); const g = grade(); ctx.store.setStep(6, { graded: Date.now(), score: g.score });
        if (!st().done) ctx.done({ doneAt: Date.now() });
        draw(); host.querySelector('#pc-res .score')?.focus();
      });
      host.querySelector('#pc-clear').addEventListener('click', () => { ctx.store.setStep(6, { entries: {}, graded: false }); draw(); });
    },
  };
  function wireReader(which) {
    const c = which === 'takeoff' ? T : L, key = 'rd_' + which, own = ownInputs(which);
    const truth = () => ({ oat: c.oat, pa: c.pa, weight: c.weight, wind: c.hw, elev: c.elev, da: c.da, windFull: c.ws });
    const exTruth = () => ({ oat: ex.oat, pa: ex.pa, weight: ex.weight, wind: ex.wind, elev: null, da: null, windFull: null });
    let useEx = false;
    const start = st()[key] || { T: Math.round(c.oat), PA: own.pa != null ? Math.round(own.pa / 50) * 50 : 0, W: c.m.maxW };
    reader = createReader(host.querySelector('#crhost'), c.m, {
      img: which === 'takeoff' ? 'img/fig40.jpg' : 'img/fig37.jpg', label: c.m.title, start,
      truth: () => (useEx ? exTruth() : truth()), names: { oat: `${c.ap.id} METAR`, weight: 'Step 7' },
      onChange: (snap) => {
        if (useEx) return;
        ctx.store.setStep(6, { [key]: snap });
        const rd = readFor(which, snap);
        host.querySelector('#adbox').innerHTML = diagramSvg(c, rd); host.querySelector('#svbox').innerHTML = sideSvg(c, rd);
        host.querySelector('#adwhat').innerHTML = adWhat(c, snap);
      },
    });
    host.querySelectorAll('[data-show]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.show;
      if (k === 'ex') { useEx = true; reader.showMe(); host.querySelector('#crhost').scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' }); live.textContent = 'Showing the FAA example from Figure 40 on the chart.'; return; }
      useEx = false;
      if (k === 'right') reader.showMe();
      else { reader.set({ stage: 0, T: Math.round(c.oat), PA: 0, W: c.m.maxW, K: 0, tail: false, O: 0, checked: false }); host.querySelector('.cr-out').innerHTML = ''; host.querySelector('.cr-right')?.setAttribute('d', ''); host.querySelector('.cr-wrong').innerHTML = ''; host.querySelector('.creader').classList.remove('checked'); }
    }));
  }

  draw();
  window.__plan.perf = { T, L, DAYS, spec, grade, get reader() { return reader; } };
  return { sub: (s, c) => { ctx = c; const nn = PARTS.includes(s) ? s : 'density'; if (nn !== sub) { sub = nn; draw(); } }, leave: () => { cancelAnimationFrame(raf); delete window.__plan.perf; } };
}
