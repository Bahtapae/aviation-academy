// Section 9, Charts and navigation: Explore's three tools (the fourth tab, "The region", is main.js's card per symbol).
//   #explore/route   Plan a route: tap the chart to add points (they snap to airports, towns and landmarks), set the
//                    wind, the true airspeed, the fuel flow and the altitude; every leg gets its true and magnetic course,
//                    wind correction, true and magnetic heading, groundspeed, distance, time and fuel, worked out with
//                    the same wind triangle as Part 2. "Fly it" flies the 3D Cessna along the legs with See the wind on,
//                    heading corrected so the track stays on each course line. Cruise numbers only: no climb or taxi.
//   #explore/where   "Where am I?" with no end: Part 4's game (whereami.js), on a clear day, in haze or with the VOR.
//   #explore/vor     The VOR playground: put the airplane anywhere, turn the course knob and the heading, read the
//                    needle and the flag; the radial you are on is drawn from the station.
// Saved in store.data.practice: { route: { pts, wind, tas, gph, alt }, acts: { xwhere, xhaze, xfix }, vor: { x, y, hdg, obs } }
import { esc, focusQuiet, RM, phone } from '../airspace/ui-common.js';
import { leg, features, toLatLon, fmtLat, fmtLon, norm360, BOUNDS } from './navgeo.js';
import { ladder, d3, VARIATION, varAdd } from './navmath.js';
import { vfrAltOk } from './navfly.js';
import { createWhereAct } from './whereami.js';
import { createCDI } from './cdi.js';
import { cdi as cdiRead, radialAt, toCourse, needleWords, VOR, VXY, onRadial } from './vormath.js';
import { distNm } from '../airspace/geo.js';

const VAR = varAdd(VARIATION);                                       // 10° West: add 10 to a true direction
const SNAP = 1.3;                                                    // NM: a tap this close to a named place snaps to it
const SNAPS = features().filter((f) => /^(apt|town|lm|nav):|^(pass|peak|lake)$/.test(f.id) && f.id !== 'lm:farm' && f.id !== 'lm:jct');
const PRESETS = [
  { id: 'practice', name: 'The practice leg', pts: ['apt:KXYZ', 'apt:KXYW'] },
  { id: 'back', name: 'There and back', pts: ['apt:KXYZ', 'apt:KXYW', 'apt:KXYZ'] },
  { id: 'three', name: 'Three airports', pts: ['apt:KXYZ', 'apt:KXYN', 'apt:KXYW', 'apt:KXYZ'] },
];
const short = (n) => String(n).replace(/ \((K\w+)\)$/, ' ($1)');
const f0 = (v) => Math.round(v).toLocaleString('en-US');
const f1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
const NSV = 'http://www.w3.org/2000/svg';

// the legs of a route, with the wind: the numbers a nav log needs (cruise only). The table uses the paper ladder of
// Part 2 (ladder() in navmath.js): the course is rounded to a whole degree first, then TC + WCA = TH and TH + 10 = MH
// add up on the page as they do on a student's log; the 3D flight flies the exact line (exact.tc, exact.th).
export function routeLegs(pts, { wind, tas, gph, alt }) {
  const out = [];
  for (let i = 1; i < pts.length; i++) {
    const A = pts[i - 1], B = pts[i], g = leg([A.x, A.y], [B.x, B.y]);
    if (g.nm < 0.05) continue;
    const Ld = ladder({ tc: g.tc, tas, wind: wind && wind.spd > 0 ? wind : null });
    const r = { from: A.name, to: B.name, a: [A.x, A.y], b: [B.x, B.y], tc: Math.round(norm360(g.tc)) || 360, mc: norm360((Math.round(norm360(g.tc)) || 360) + VAR) || 360, nm: g.nm, hiFt: g.hiFt, ok: !!Ld };
    if (Ld) { r.wca = Ld.wca; r.th = Ld.th; r.mh = Ld.mh; r.gs = Ld.gs; r.min = g.nm / Ld.gs * 60; r.gal = gph * r.min / 60; r.exact = { tc: g.tc, th: Ld.exact.th, gs: Ld.exact.gs }; }
    r.altOk = vfrAltOk(r.mc, alt); r.clear = alt - g.hiFt;
    out.push(r);
  }
  return out;
}

export function createExplore(ctx) {
  const { body, live, store } = ctx;
  const P = () => (store.data.practice ||= {});
  const R = () => (P().route ||= { pts: [], wind: { dir: 320, spd: 30 }, tas: 114, gph: 8.9, alt: 6500 });
  let tab = null, act = null, fly = null, vorUI = null;
  const svg = ctx.chart.el, LX = ctx.chart.layer();
  const rLine = document.createElementNS(NSV, 'path'); rLine.setAttribute('class', 'wa-radial nss'); rLine.setAttribute('d', 'M0,0'); rLine.style.display = 'none'; LX.appendChild(rLine);

  // ---------------------------------------------------------------- taps on the chart (a tap, not a drag)
  let down = null;
  const onDown = (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; };
  const onClick = (e) => {
    if (tab !== 'route' && tab !== 'vor') return; const d = down; down = null;
    if (d && (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6 || performance.now() - d.t > 900)) return;
    if (e.target.closest?.('.as-chart-over, button')) return;
    const p = ctx.chart.toNm(e.clientX, e.clientY); if (!p) return;
    e.stopPropagation(); e.preventDefault();
    if (tab === 'route') addPoint(p); else placeVor(p);
  };
  svg.addEventListener('pointerdown', onDown, true); svg.addEventListener('click', onClick, true);

  const tabs = () => `<nav class="xtabs" aria-label="Explore tools">${[['', 'The region'], ['route', 'Plan a route'], ['where', 'Where am I?'], ['vor', 'VOR playground']].map(([k, t]) => `<a href="#explore${k ? '/' + k : ''}" aria-current="${(tab || '') === k ? 'page' : 'false'}">${t}</a>`).join('')}</nav>`;

  // ================================================================ Plan a route
  function snap(p) {
    let best = null, bd = SNAP;
    for (const f of SNAPS) { const d = Math.hypot(f.x - p[0], f.y - p[1]); if (d < bd) { bd = d; best = f; } }
    if (best) return { x: best.x, y: best.y, name: short(best.name), id: best.id };
    const [la, lo] = toLatLon(p[0], p[1]); return { x: Math.round(p[0] * 100) / 100, y: Math.round(p[1] * 100) / 100, name: `${fmtLat(la)} ${fmtLon(lo)}` };
  }
  function addPoint(p) {
    const [x0, y0, x1, y1] = BOUNDS; if (p[0] < x0 || p[0] > x1 || p[1] < y0 || p[1] > y1) return;
    const r = R(), q = snap(p), last = r.pts.at(-1);
    if (last && Math.hypot(last.x - q.x, last.y - q.y) < 0.3) return;
    if (r.pts.length >= 9) { live.textContent = 'Nine points is the most for one route.'; return; }
    stopFly(); r.pts.push(q); store.save(); drawRoute(); renderRoute();
    live.textContent = `Point ${r.pts.length}: ${q.name}.`;
  }
  function drawRoute() { const pts = R().pts.map((q) => [q.x, q.y]); ctx.chart.setRoute(pts.length > 1 ? pts : null, { label: pts.length > 1 ? true : null }); ctx.S?.setRoute?.(pts.length > 1 ? pts : null); ctx.chart.setMark(R().pts.length === 1 ? [{ x: R().pts[0].x, y: R().pts[0].y, text: 'Start' }] : null); }
  function preset(id) {
    const p = PRESETS.find((q) => q.id === id); if (!p) return; stopFly();
    R().pts = p.pts.map((fid) => { const f = features().find((q) => q.id === fid); return { x: f.x, y: f.y, name: short(f.name), id: f.id }; });
    store.save(); fit(); drawRoute(); renderRoute();
  }
  function fit() { const pts = R().pts; if (!pts.length) { ctx.chart.setView(BOUNDS, { animate: !RM() }); return; } let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of pts) { x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); } ctx.chart.setView([x0 - 5, y0 - 5, x1 + 5, y1 + 5], { animate: !RM() }); }
  const inp = (id, label, v, unit, min, max, step = 1) => `<label class="cin"><span>${label}</span><input id="${id}" type="number" inputmode="decimal" min="${min}" max="${max}" step="${step}" value="${esc(v)}"><span class="unit">${unit}</span></label>`;
  function legsNow() { const r = R(); return routeLegs(r.pts, r); }
  function renderRoute() {
    const r = R(), L = legsNow(), tot = L.reduce((a, l) => ({ nm: a.nm + l.nm, min: a.min + (l.min || 0), gal: a.gal + (l.gal || 0) }), { nm: 0, min: 0, gal: 0 });
    const bad = L.filter((l) => !l.ok);
    const warn = [];
    for (const [i, l] of L.entries()) {
      if (!l.altOk) warn.push(`Leg ${i + 1}: ${f0(r.alt)} ft does not fit the cruising altitude rule for ${d3(l.mc)}°M (${l.mc < 180 ? 'odd' : 'even'} thousands plus 500, when more than 3,000 ft above the ground).`);
      if (l.clear < 1000) warn.push(`Leg ${i + 1}: the highest ground under the line is about ${f0(l.hiFt)} ft, only ${f0(Math.max(0, l.clear))} ft below you.`);
    }
    body.innerHTML = `<div class="phead"><span class="chip">Explore</span><span class="count fict">Fictional · not for navigation</span></div>${tabs()}
      <h2 tabindex="-1">Plan a route</h2>
      <p class="say">${r.pts.length ? 'Tap the chart to add the next point; near an airport, a town or a landmark it snaps to it.' : '<b>Tap the chart</b> where the route starts, then at each turn. Points near an airport, a town or a landmark snap to it. Or start from one of these:'}</p>
      <div class="found">${PRESETS.map((p) => `<button type="button" class="small" data-preset="${p.id}">${esc(p.name)}</button>`).join('')}</div>
      <div class="calcf xin">${inp('x-wdir', 'Wind from', r.wind.dir, '°T', 0, 360)}${inp('x-wspd', 'Wind speed', r.wind.spd, 'kt', 0, 80)}${inp('x-tas', 'True airspeed', r.tas, 'kt', 60, 200)}${inp('x-gph', 'Fuel flow', r.gph, 'GPH', 3, 20, 0.1)}${inp('x-alt', 'Altitude', r.alt, 'ft MSL', 1500, 12500, 500)}</div>
      ${L.length ? `<div class="tscroll"><table class="mini xlegs"><caption class="sr">Each leg of the route</caption><thead><tr><th scope="col" abbr="True course">TC</th><th scope="col" abbr="Magnetic course">MC</th><th scope="col" abbr="Wind correction angle">WCA</th><th scope="col" abbr="True heading">TH</th><th scope="col" abbr="Magnetic heading">MH</th><th scope="col" abbr="Groundspeed">GS</th><th scope="col" abbr="Distance">NM</th><th scope="col" abbr="Time, minutes">Min</th><th scope="col" abbr="Fuel, gallons">Gal</th></tr></thead>
        ${L.map((l, i) => `<tbody><tr class="lname"><th colspan="9" scope="colgroup">${i + 1}. ${esc(l.from.replace(/ \(K\w+\)$/, ''))} → ${esc(l.to.replace(/ \(K\w+\)$/, ''))}</th></tr><tr><td>${d3(l.tc)}</td><td>${d3(l.mc)}</td>${l.ok ? `<td>${l.wca > 0 ? l.wca + 'R' : l.wca < 0 ? -l.wca + 'L' : '0'}</td><td>${d3(l.th)}</td><td>${d3(l.mh)}</td><td>${Math.round(l.gs)}</td>` : '<td colspan="4">wind too strong</td>'}<td>${f1(l.nm)}</td><td>${l.ok ? f1(l.min) : '–'}</td><td>${l.ok ? f1(l.gal) : '–'}</td></tr></tbody>`).join('')}
        <tfoot><tr><th colspan="6" scope="row">Total</th><td>${f1(tot.nm)}</td><td>${bad.length ? '–' : f1(tot.min)}</td><td>${bad.length ? '–' : f1(tot.gal)}</td></tr></tfoot></table></div>
        <p class="muted">Directions in degrees. TC and MC: true and magnetic course (10°W: add 10). WCA: wind correction angle, R right, L left. TH, MH: true and magnetic heading. GS: groundspeed, kt. Min: minutes, to a tenth, as on the nav log. Gal: gallons. Worked as on paper: the course to a whole degree first. Cruise only: add the climb and the taxi as in Part 3, and a reserve.</p>
        ${warn.length ? `<ul class="trap xwarn">${warn.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>` : ''}`
      : '<p class="muted">The table of legs shows up once the route has two points.</p>'}
      ${fly ? `<p class="say" aria-live="polite">${esc(fly.say || '')}</p>` : ''}
      <div class="pfoot">${r.pts.length ? '<button type="button" data-x="undo">Undo the last point</button><button type="button" data-x="clear">Clear</button>' : ''}${L.length ? (fly && fly.on ? '<button type="button" class="primary" data-x="stop" data-primary>Stop</button>' : `<button type="button" class="primary" data-x="fly" data-primary ${ctx.S && !bad.length ? '' : 'disabled'}>Fly it in 3D</button>`) : ''}</div>`;
    ctx.sheetTitle?.('Plan a route', L.length ? `${L.length} leg${L.length > 1 ? 's' : ''} · ${f1(tot.nm)} NM` : 'Tap the chart');
  }
  function readInputs() {
    const r = R(), v = (id, lo, hi, dflt) => { const x = parseFloat(body.querySelector('#' + id)?.value); return Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : dflt; };
    r.wind = { dir: norm360(v('x-wdir', 0, 360, r.wind.dir)) || 360, spd: v('x-wspd', 0, 80, r.wind.spd) }; r.tas = v('x-tas', 60, 200, r.tas); r.gph = v('x-gph', 3, 20, r.gph); r.alt = v('x-alt', 1500, 12500, r.alt);
    store.save();
  }
  // fly the legs one after another, heading corrected for the wind so the track stays on each course line
  function flyRoute() {
    const V = ctx.V, L = legsNow(), r = R(); if (!V || !L.length || L.some((l) => !l.ok)) return;
    stopFly(); fly = { on: true, i: 0, say: '' };
    ctx.showWorld?.(); V.setWind(r.wind); V.see(true); ctx.syncWind?.();
    const go = (i) => {
      if (!fly || !fly.on) return;
      if (i >= L.length) { fly.on = false; fly.say = `Done: ${L.length} leg${L.length > 1 ? 's' : ''}, ${f1(L.reduce((a, l) => a + l.nm, 0))} NM.`; renderRoute(); live.textContent = fly.say; return; }
      const l = L[i]; fly.i = i; fly.say = `Leg ${i + 1}: ${l.from} to ${l.to}. Heading ${d3(l.mh)}°M (${d3(l.th)}°T) for a course of ${d3(l.tc)}°T, groundspeed ${Math.round(l.gs)} kt. One second is one minute.`;
      live.textContent = fly.say; renderRoute();
      V.fly({ start: l.a, tc: l.exact.tc, hdg: l.exact.th, tas: r.tas, wind: r.wind, alt: r.alt, len: l.nm, corrected: true, showCourse: true, clock: true, frame: { el: 50, dist: 14, off: 28, ahead: 1.5 }, animate: !RM(), onEnd: () => setTimeout(() => go(i + 1), RM() ? 0 : 600) });
    };
    go(0);
  }
  function stopFly() { if (fly) { fly.on = false; fly = null; ctx.V?.stop(); } }

  // ================================================================ Where am I?, endless
  const WHERE = { clear: { tick: 'xwhere', name: 'A clear day' }, haze: { tick: 'xhaze', name: 'Haze', haze: 4 }, vor: { tick: 'xfix', name: 'With the VOR', vor: true } };
  function whereApi() {
    return { s: {}, ctx, store, body, P: { id: 'explore' }, get pr() { return P(); }, save: () => store.save(), redraw: () => { if (tab === 'where') renderWhere(); }, live: (t) => { live.textContent = t; },
      strip: (h) => String(h).replace(/<[^>]+>/g, ''), reveal: () => {}, esc, focus: (sel) => focusQuiet(typeof sel === 'string' ? body.querySelector(sel) : sel), miss: () => {}, navlog: () => {}, isCurrent: () => tab === 'where' };
  }
  function startWhere() {
    act?.stop?.(); const v = P().whereKind || 'clear', o = WHERE[v] || WHERE.clear;
    act = createWhereAct(whereApi(), { tick: o.tick, drops: Infinity, haze: o.haze || null, vor: !!o.vor });
    act.enter(); renderWhere();
  }
  function renderWhere() {
    if (!act) return; const v = P().whereKind || 'clear';
    body.innerHTML = `<div class="qc"><div class="phead"><span class="chip">Explore</span><span class="count fict">Fictional · not for navigation</span></div>${tabs()}
      <h2 tabindex="-1">Where am I?</h2>
      <div class="found" role="group" aria-label="Kind of day">${Object.entries(WHERE).map(([k, o]) => `<button type="button" class="small" data-wk="${k}" aria-pressed="${k === v}">${o.name}</button>`).join('')}</div>
      ${act.html()}${act.foot && act.foot() ? `<div class="qc-foot">${act.foot()}</div>` : ''}</div>`;
    act.mount?.(body);
    ctx.sheetTitle?.('Where am I?', WHERE[v].name);
  }

  // ================================================================ the VOR playground
  const VS = () => (P().vor ||= { x: -18, y: 8, hdg: 300, obs: 300 });
  function placeVor(p) { const v = VS(); v.x = Math.round(p[0] * 100) / 100; v.y = Math.round(p[1] * 100) / 100; store.save(); drawVor(); renderVor(); }
  function vorRead() { const v = VS(); return { ...cdiRead(v.obs, v.x, v.y), radial: radialAt(v.x, v.y), nm: distNm(VXY, [v.x, v.y]) }; }
  function drawVor() {
    const v = VS(), c = vorRead(), far = onRadial(Math.round(c.radial), Math.max(42, c.nm + 6)), animate = false;
    rLine.setAttribute('d', `M${VOR.x.toFixed(3)},${(-VOR.y).toFixed(3)}L${far[0].toFixed(3)},${(-far[1]).toFixed(3)}`); rLine.style.display = '';
    const hdgT = norm360(v.hdg - VAR);
    ctx.chart.setPlane({ x: v.x, y: v.y, hdg: hdgT, alt: 4500 });
    if (ctx.S) { ctx.S.setPlane({ x: v.x, y: v.y, alt: 4500, hdg: hdgT }, { animate }); ctx.S.setView({ target: [v.x, v.y, 4200], az: norm360(hdgT + 180 + 25), el: 40, dist: 12 }, { animate: !RM() }); }
    vorUI?.cdi.set(cdiRead(v.obs, v.x, v.y));
  }
  function senseOf(c, v) {
    if (c.flag === 'OFF') return 'The flag says OFF: no usable signal here (too close over the station, or right abeam it).';
    const along = Math.abs(((v.hdg - v.obs + 540) % 360) - 180) < 90;          // flying roughly the course set
    const toFrom = c.flag === 'TO' ? 'TO: flying the course set takes you to the station' : 'FROM: flying the course set takes you away from the station';
    return `${toFrom}. ${along ? 'Your heading is roughly the course set, so the needle works the normal way: fly toward it.' : 'Your heading is roughly opposite the course set, so the needle works backwards (reverse sensing): turn the knob to the course you are flying.'}`;
  }
  function renderVor() {
    const v = VS(), c = vorRead(), r = Math.round(c.radial) % 360 || 360;
    body.innerHTML = `<div class="phead"><span class="chip">Explore</span><span class="count fict">Fictional · not for navigation</span></div>${tabs()}
      <h2 tabindex="-1">VOR playground</h2>
      <p class="say"><b>Tap the chart</b> to put the airplane anywhere. Turn the course knob (OBS) and the heading, and watch the needle and the flag. The VOR is XYZ, 112.7, on Aviationary Field.</p>
      <div class="xvor"><div class="wa-cdi"></div>
        <div><dl class="facts"><dt>Where</dt><dd>On the ${d3(r)} radial, ${f1(c.nm)} NM from XYZ</dd><dt>Course set</dt><dd>${d3(v.obs)}</dd><dt>Flag</dt><dd>${c.flag}</dd><dt>Needle</dt><dd>${c.flag === 'OFF' ? '–' : needleWords(c.dev)}</dd></dl>
        <div class="xhdg"><span>Heading ${d3(v.hdg)}°M</span><button type="button" class="small" data-h="-30" aria-label="Heading 30 degrees left">−30</button><button type="button" class="small" data-h="-5" aria-label="Heading 5 degrees left">−5</button><button type="button" class="small" data-h="5" aria-label="Heading 5 degrees right">+5</button><button type="button" class="small" data-h="30" aria-label="Heading 30 degrees right">+30</button></div></div></div>
      <p class="say">${esc(senseOf(c, v))}</p>
      <p class="muted">The needle does not care which way the nose points: turn the heading and nothing on the instrument moves. Only where you are, and the course you set, move it (PHAK 16-24).</p>
      <div class="pfoot"><button type="button" data-x="from">Center it with FROM</button><button type="button" data-x="to">Center it with TO</button></div>`;
    const h = body.querySelector('.wa-cdi'); vorUI?.cdi.dispose?.();
    vorUI = { cdi: createCDI(h, { obs: v.obs, size: phone() ? 170 : 190, onObs: (o) => { VS().obs = o; store.save(); syncVorText(); } }) };
    vorUI.cdi.set(cdiRead(v.obs, v.x, v.y));
    ctx.sheetTitle?.('VOR playground', `${d3(r)} radial, ${f1(c.nm)} NM`);
  }
  // the knob turns often: update the words without rebuilding the instrument
  function syncVorText() {
    const v = VS(), c = vorRead(); vorUI?.cdi.set(cdiRead(v.obs, v.x, v.y));
    const dd = body.querySelectorAll('.xvor dd'); if (dd.length >= 4) { dd[1].textContent = d3(v.obs); dd[2].textContent = c.flag; dd[3].textContent = c.flag === 'OFF' ? '–' : needleWords(c.dev); }
    const p = body.querySelector('.xvor + .say'); if (p) p.textContent = senseOf(c, v);
  }

  // ================================================================ tabs, clicks, keys
  function open(t) {
    if (t === tab) { if (t === 'route') renderRoute(); else if (t === 'where') renderWhere(); else if (t === 'vor') renderVor(); return; }
    leave(); tab = t;
    if (t === 'route') { ctx.lockPick(true); ctx.tools?.step(null, null, {}); drawRoute(); fit(); renderRoute(); }
    else if (t === 'where') { startWhere(); }
    else if (t === 'vor') { ctx.lockPick(true); ctx.chart.setRoute(null); ctx.S?.setRoute?.(null); ctx.chart.setView([-34, -14, 22, 18], { animate: !RM() }); renderVor(); drawVor(); }
    focusQuiet(body.querySelector('h2'));
  }
  function leave() {
    stopFly(); act?.stop?.(); act = null; vorUI?.cdi.dispose?.(); vorUI = null; rLine.style.display = 'none';
    if (tab) { ctx.lockPick(false); ctx.chart.setMark(null); ctx.chart.setPlane(null); ctx.S?.setPlane?.(null, { animate: false }); }
    tab = null;
  }
  body.addEventListener('click', (e) => {
    if (ctx.mode() !== 'explore' || !tab) return;
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.preset) return preset(b.dataset.preset);
    if (b.dataset.wk) { P().whereKind = b.dataset.wk; store.save(); startWhere(); focusQuiet(body.querySelector(`[data-wk="${b.dataset.wk}"]`)); return; }
    if (b.dataset.h) { const v = VS(); v.hdg = norm360(v.hdg + +b.dataset.h) || 360; store.save(); drawVor(); syncVorText(); body.querySelector('.xhdg span').textContent = `Heading ${d3(v.hdg)}°M`; return; }
    const x = b.dataset.x;
    if (tab === 'where' && b.dataset.a) { act?.click?.(b, e); return; }
    if (x === 'undo') { stopFly(); R().pts.pop(); store.save(); drawRoute(); renderRoute(); focusQuiet(body.querySelector('[data-x="undo"]') || body.querySelector('h2')); }
    else if (x === 'clear') { stopFly(); R().pts = []; store.save(); drawRoute(); renderRoute(); focusQuiet(body.querySelector('h2')); }
    else if (x === 'fly') flyRoute();
    else if (x === 'stop') { stopFly(); renderRoute(); }
    else if (x === 'from' || x === 'to') { const v = VS(), c = vorRead(); v.obs = Math.round(x === 'from' ? c.radial : toCourse(v.x, v.y)) % 360 || 360; store.save(); renderVor(); drawVor(); }
  });
  body.addEventListener('change', (e) => { if (ctx.mode() === 'explore' && tab === 'route' && e.target.closest?.('.xin')) { readInputs(); stopFly(); const id = e.target.id; renderRoute(); focusQuiet(body.querySelector('#' + id)); } });
  return {
    open, leave, get tab() { return tab; }, tabsHtml: () => tabs(),
    // a tool opened before the 3D view was ready: draw its part of the 3D view now (the route, the drop, the airplane)
    on3d() { if (tab === 'route') drawRoute(); else if (tab === 'where') act?.on3d?.(); else if (tab === 'vor') drawVor(); },
    state: () => ({ tab, route: JSON.parse(JSON.stringify(R())), legs: legsNow(), flying: !!(fly && fly.on), flyLeg: fly ? fly.i : null, where: act ? act.state() : null, vor: tab === 'vor' ? { ...VS(), ...vorRead() } : null }),
    addPoint, preset, placeVor, setObs: (o) => { VS().obs = o; store.save(); if (tab === 'vor') { renderVor(); drawVor(); } }, setHdg: (h) => { VS().hdg = h; store.save(); if (tab === 'vor') { renderVor(); drawVor(); } },
    setRoute: (o) => { Object.assign(R(), o); store.save(); if (tab === 'route') { drawRoute(); renderRoute(); } }, fly: flyRoute, whereAct: () => act,
  };
}
