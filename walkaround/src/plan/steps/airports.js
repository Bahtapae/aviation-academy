// Step 9, Airports, NOTAMs and airspace. Six parts:
//   #/9/supplement  the Chart Supplement entries for the three airports (planning/data/supplement.json), tap any
//                   item to read what it means
//   #/9/pattern     Tekamah's airport diagram at true scale inside the traffic pattern for runway 33, with the 45°
//                   entry flown by an airplane (still pictures, leg by leg, under reduced motion)
//   #/9/freqs       the frequency card, filled in by the student in the order the flight uses it; it is graded with
//                   the check and prints on the kneeboard (Stage 4)
//   #/9/notams      the NOTAMs, tap-to-decode, each on a timeline against your departure, arrival and return
//   #/9/tfr         the TFR as a shape on the route map, with its distance from the course line
//   #/9/check       graded (wxspec.js airportSpec): the frequencies, the NOTAM that changes the plan (the gotcha),
//                   the reaction, and the new runway's wind and landing distance (Figure 37, the Step 6 reader)
import { esc, fmt, lesson, fact, kindTag, tabs, reduced, cites } from '../ui.js';
import { gl } from '../glossary.js';
import { gradeChain } from '../grade.js';
import { decodeNotam } from '../wxdecode.js';
import { airportSpec } from '../wxspec.js';
import { createChart } from '../chartview.js';
import { createReader } from '../chartreader.js';
import { sheet, wireSheet, fmtWith } from '../worksheet.js';

const PARTS = ['supplement', 'pattern', 'freqs', 'notams', 'tfr', 'check'];
const NAMES = { supplement: 'Chart Supplement', pattern: 'Traffic pattern', freqs: 'Frequencies', notams: 'NOTAMs', tfr: 'TFRs', check: 'Check' };
const f0 = (x) => fmt(x, 0), f1 = (x) => fmt(x, 1);
const hdg3 = (h) => String(Math.round(((h % 360) + 360) % 360) || 360).padStart(3, '0');

export function render(host, ctx) {
  const sc = ctx.D.scenario, ac = ctx.D.aircraft, charts = ctx.D.charts, ap = sc.airports, CS = ctx.D.supplement;
  let sub = PARTS.includes(ctx.sub) ? ctx.sub : 'supplement', chart = null, reader = null, anim = null;
  const st = () => ctx.store.step(9);
  const view = { csAp: sc.route.from, leg: 0 };
  host.innerHTML = `<div class="page apt">
    <p class="kicker">Step 9 of 10</p><h2 class="step">Airports, NOTAMs and airspace</h2>
    <p class="lede">Know the airports before you get there: what the Chart Supplement says about them, how you join the traffic pattern, which frequencies you need and in what order, and what has changed today. One NOTAM changes this plan. Find it, and re-plan.</p>
    <p class="note small">${kindTag('scenario')} The NOTAMs and the TFR in this practice flight are made up, in the FAA format. Airport data come from the FAA testing supplement (2018) and today’s Chart Supplement, as each card says; none of it is for navigation.</p>
    <div id="atabs"></div><div id="apart"></div><div id="anext"></div><p class="sr" aria-live="polite" id="alive"></p></div>`;
  const live = host.querySelector('#alive');

  function draw() {
    const s = st();
    stopAnim(); chart?.destroy?.(); chart = null; reader = null;
    host.querySelector('#atabs').innerHTML = tabs(9, PARTS.map((id) => ({ id, label: NAMES[id], done: id === 'check' ? !!s.graded : id === 'freqs' ? cardFilled() === sc.freqCard.length : !!s['seen_' + id] })), sub);
    host.querySelector('#apart').innerHTML = PANEL[sub]();
    const i = PARTS.indexOf(sub);
    host.querySelector('#anext').innerHTML = `<div class="next">${i > 0 ? `<a class="btn ghost" href="#/9/${PARTS[i - 1]}">‹ ${NAMES[PARTS[i - 1]]}</a>` : '<a class="btn ghost" href="#/8">‹ Step 8: Fuel planning</a>'}${i < PARTS.length - 1 ? `<a class="btn" href="#/9/${PARTS[i + 1]}">${NAMES[PARTS[i + 1]]} ›</a>` : '<a class="btn" href="#/10">Step 10: File and fly ›</a>'}</div>`;
    WIRE[sub]?.();
    if (sub !== 'check' && !s['seen_' + sub]) ctx.store.setStep(9, { ['seen_' + sub]: Date.now() });
  }

  // ---------------------------------------------------------------- tap-to-explain rows (Chart Supplement, NOTAMs)
  const DEC = {};
  const tapRow = (id, items, title, cls = '') => `<div class="dec ${cls}" data-dec="${id}"><p class="dec-raw" role="group" aria-label="${esc(title)}: tap an item to read it">${items.map((g, i) => `<button type="button" class="tok k-${g.k || 'x'}" data-i="${i}" aria-describedby="dx-${id}">${esc(g.t)}</button>`).join(' ')}</p>
    <div class="dec-x" id="dx-${id}" aria-live="polite"><span class="muted">Tap any item.</span></div></div>`;
  function wireDecoders() {
    host.querySelectorAll('.dec').forEach((el) => {
      const groups = DEC[el.dataset.dec]; if (!groups) return;
      const toks = [...el.querySelectorAll('.tok')], out = el.querySelector('.dec-x');
      const pick = (i) => {
        toks.forEach((t, j) => t.classList.toggle('on', j === i));
        const g = groups[i], f = g.f && ctx.D.sources.facts[g.f];
        out.innerHTML = `<b class="dx-t">${esc(g.t)}</b> ${esc(g.x)} ${f ? `<span class="cite">${kindTag(f.kind)} ${cites(f)}</span>` : ''}`;
      };
      toks.forEach((t, i) => {
        t.addEventListener('click', () => pick(i));
        t.addEventListener('keydown', (e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); const j = Math.max(0, Math.min(toks.length - 1, i + d)); toks[j].focus(); pick(j); } });
      });
    });
  }

  // ---------------------------------------------------------------- the Chart Supplement card
  function csCard(code) {
    const a = CS.airports.find((x) => x.ap === code); if (!a) return '';
    const lines = a.lines.map((line, li) => {
      const items = line.map((it) => (Array.isArray(it) ? { t: it[0], x: it[1], f: 'cs-legend', k: 'cs' } : { t: it, x: '', k: 'plain' }));
      DEC[`cs${code}${li}`] = items;
      return tapRow(`cs${code}${li}`, items, `${code} Chart Supplement line ${li + 1}`, 'csline');
    }).join('');
    return `<div class="card mini cscard"><h4>${esc(a.title)}</h4><p class="small muted">${esc(a.source)}</p><div class="csbody">${lines}</div><p class="small">${kindTag('chart')} ${esc(a.note)} <span class="cite">${cites(ctx.D.sources.facts[a.fact])}</span></p></div>`;
  }

  // ---------------------------------------------------------------- the traffic pattern at Tekamah
  // Feet along runway 33 (a, from its threshold toward the far end) and to its left (c, the pattern side) turned
  // into the diagram picture's pixels: the picture is the FAA diagram cropped at 3x (box in points).
  const PD = ap[sc.route.from].patternData, DG = ap[sc.route.from].diagram;
  const RW = DG.runways[Object.keys(DG.runways)[0]], SCALE = 3;
  const E = Object.fromEntries(Object.entries(RW.ends).map(([k, p]) => [k, [(p[0] - DG.box[0]) * SCALE, (p[1] - DG.box[1]) * SCALE]]));
  const thr = E[PD.runway], far = E[Object.keys(E).find((k) => k !== PD.runway)];
  const lenPx = Math.hypot(far[0] - thr[0], far[1] - thr[1]), s = lenPx / RW.lengthFt;
  const dv = [(far[0] - thr[0]) / lenPx, (far[1] - thr[1]) / lenPx], lv = PD.side === 'left' ? [dv[1], -dv[0]] : [-dv[1], dv[0]];
  const P = (a, c) => [thr[0] + s * (a * dv[0] + c * lv[0]), thr[1] + s * (a * dv[1] + c * lv[1])];
  const OFF = 4557, BASE = -3200, UP = RW.lengthFt + 1200, MID = RW.lengthFt / 2, ENT = 3200;   // 3/4 NM out; base about 0.5 NM past the threshold
  const BASEHDG = PD.side === 'left' ? PD.heading + 90 : PD.heading - 90;   // left traffic: downwind, then left turns onto base and final
  const LEGS = [
    { id: 'entry', name: '45° entry', hdg: PD.entryMag, from: P(MID + ENT, OFF + ENT), to: P(MID, OFF), say: `Fly about ${hdg3(PD.entryMag)}° (no wind), level at pattern altitude, ${f0(PD.tpa)} ft MSL, aiming to join the downwind abeam the middle of the runway.` },
    { id: 'down', name: 'Downwind', hdg: PD.downwindMag, from: P(MID, OFF), to: P(BASE, OFF), say: `Turn onto the downwind, ${hdg3(PD.downwindMag)}°, parallel to the runway and opposite the landing direction. Hold ${f0(PD.tpa)} ft until abeam the approach end.` },
    { id: 'base', name: 'Base', hdg: BASEHDG, from: P(BASE, OFF), to: P(BASE, 0), say: `Turn ${PD.side} onto the base leg, about ${hdg3(BASEHDG)}°, at right angles off the approach end.` },
    { id: 'final', name: 'Final', hdg: PD.heading, from: P(BASE, 0), to: P(700, 0), say: `Turn ${PD.side} onto final, ${hdg3(PD.heading)}°, lined up with runway ${PD.runway}. Finish the turn to final at least 1/4 mile from the runway.` },
  ];
  function patternSvg() {
    const pts = [P(-200, 0), P(UP, 0), P(UP, OFF), P(BASE, OFF), P(BASE, 0), P(MID + ENT, OFF + ENT), P(UP + 900, -1500), P(BASE - 900, -1500), P(UP + 900, OFF), P(BASE - 900, OFF + 600)];
    const x0 = Math.min(0, ...pts.map((p) => p[0])) - 120, x1 = Math.max(1026, ...pts.map((p) => p[0])) + 120, y0 = Math.min(0, ...pts.map((p) => p[1])) - 120, y1 = Math.max(1416, ...pts.map((p) => p[1])) + 120;
    const fs = (x1 - x0) / 46, pth = (q) => q.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
    const ring = [P(UP, 0), P(UP, OFF), P(BASE, OFF), P(BASE, 0)];
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const lbl = (p, t, cls = '') => `<text class="pt-l ${cls}" x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" font-size="${fs.toFixed(1)}" text-anchor="middle" stroke-width="${(fs / 4).toFixed(1)}">${t}</text>`;
    const arrow = (a, b) => { const m = mid(a, b), ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; return `<path class="pt-ar" transform="translate(${m[0].toFixed(1)} ${m[1].toFixed(1)}) rotate(${ang.toFixed(1)})" d="M${-fs * 0.6} ${-fs * 0.45} L${fs * 0.5} 0 L${-fs * 0.6} ${fs * 0.45} Z"/>`; };
    const out = (p, k) => [p[0] + lv[0] * k, p[1] + lv[1] * k];
    return `<svg class="patsvg" viewBox="${x0.toFixed(0)} ${y0.toFixed(0)} ${(x1 - x0).toFixed(0)} ${(y1 - y0).toFixed(0)}" role="img" aria-label="Tekamah's airport diagram at true scale inside the left-hand traffic pattern for runway ${PD.runway}, with the 45 degree entry to the downwind leg">
      <rect class="pt-bg" x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/>
      <image href="${esc(DG.image)}" x="0" y="0" width="1026" height="1416" preserveAspectRatio="none"/>
      <rect class="pt-imgedge" x="0" y="0" width="1026" height="1416"/>
      <path class="pt-ring" d="${pth(ring)}" stroke-width="${(fs / 5).toFixed(1)}" stroke-dasharray="${(fs * 0.9).toFixed(1)} ${(fs * 0.55).toFixed(1)}"/>
      <line class="pt-rwy" x1="${thr[0]}" y1="${thr[1]}" x2="${far[0]}" y2="${far[1]}" stroke-width="${(fs / 3).toFixed(1)}"/>
      <path class="pt-entry" d="${pth([LEGS[0].from, LEGS[0].to])}" stroke-width="${(fs / 4).toFixed(1)}"/>
      <path class="pt-flown" d="${pth([LEGS[1].from, LEGS[1].to, LEGS[2].to, LEGS[3].to])}" stroke-width="${(fs / 4).toFixed(1)}"/>
      ${arrow(LEGS[0].from, LEGS[0].to)}${arrow(LEGS[1].from, LEGS[1].to)}${arrow(LEGS[2].from, LEGS[2].to)}${arrow(LEGS[3].from, LEGS[3].to)}
      ${lbl(out(mid(LEGS[0].from, LEGS[0].to), 900 * s), `45° entry · ${hdg3(PD.entryMag)}°`, 'pink')}
      ${lbl(out(mid(P(MID, OFF), P(BASE, OFF)), 700 * s), `Downwind · ${hdg3(PD.downwindMag)}°`)}
      ${lbl(out(mid(LEGS[2].from, LEGS[2].to), -0 * s).map((v, i) => v + dv[i] * -650 * s), `Base · ${hdg3(BASEHDG)}°`)}
      ${lbl(P(BASE / 2 - 300, -900), `Final · ${hdg3(PD.heading)}°`)}
      ${lbl(mid(P(UP, 0), P(UP, OFF)).map((v, i) => v + dv[i] * 650 * s), 'Crosswind', 'dim')}
      ${lbl(P(UP + 200, -900), 'Upwind', 'dim')}
      ${lbl(P(RW.lengthFt / 2, -1400), `Runway ${PD.runway}`)}
      ${lbl(out(P(MID, OFF), -800 * s), `${f0(PD.tpa)} ft MSL`, 'gold')}
      <g class="pt-plane" id="ptplane"><path d="M0 ${-fs * 0.9} L${fs * 0.14} ${-fs * 0.35} L${fs * 0.95} ${fs * 0.05} L${fs * 0.95} ${fs * 0.22} L${fs * 0.14} ${fs * 0.05} L${fs * 0.1} ${fs * 0.55} L${fs * 0.38} ${fs * 0.75} L${fs * 0.38} ${fs * 0.88} L0 ${fs * 0.8} L${-fs * 0.38} ${fs * 0.88} L${-fs * 0.38} ${fs * 0.75} L${-fs * 0.1} ${fs * 0.55} L${-fs * 0.14} ${fs * 0.05} L${-fs * 0.95} ${fs * 0.22} L${-fs * 0.95} ${fs * 0.05} L${-fs * 0.14} ${-fs * 0.35} Z" stroke-width="${(fs / 14).toFixed(1)}"/></g>
    </svg>`;
  }
  // the airplane along the legs: t from 0 to 1 over the whole arrival
  const legLen = LEGS.map((l) => Math.hypot(l.to[0] - l.from[0], l.to[1] - l.from[1])), total = legLen.reduce((a, b) => a + b, 0);
  function placePlane(t) {
    let d = Math.max(0, Math.min(1, t)) * total, i = 0;
    while (i < LEGS.length - 1 && d > legLen[i]) { d -= legLen[i]; i++; }
    const l = LEGS[i], f = Math.min(1, d / legLen[i]), x = l.from[0] + (l.to[0] - l.from[0]) * f, y = l.from[1] + (l.to[1] - l.from[1]) * f;
    const ang = Math.atan2(l.to[0] - l.from[0], -(l.to[1] - l.from[1])) * 180 / Math.PI;
    host.querySelector('#ptplane')?.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)})`);
    if (view.leg !== i || !host.querySelector('#ptsay').dataset.set) setLeg(i, false);
    return i;
  }
  function setLeg(i, move = true) {
    view.leg = i;
    const say = host.querySelector('#ptsay'); if (!say) return;
    say.dataset.set = '1';
    say.innerHTML = `<b>${i + 1}. ${esc(LEGS[i].name)}.</b> ${esc(LEGS[i].say)}`;
    host.querySelectorAll('[data-leg]').forEach((b) => { b.classList.toggle('on', +b.dataset.leg === i); b.setAttribute('aria-pressed', +b.dataset.leg === i); });
    if (move) { const before = legLen.slice(0, i).reduce((a, b) => a + b, 0); placePlane((before + legLen[i] * 0.5) / total); }
  }
  function stopAnim() { if (anim) { cancelAnimationFrame(anim.raf); anim = null; const b = host.querySelector('#ptplay'); if (b) { b.textContent = 'Fly the arrival'; b.setAttribute('aria-pressed', 'false'); } } }
  function play() {
    if (anim) { stopAnim(); return; }
    if (reduced()) { setLeg((view.leg + 1) % LEGS.length); live.textContent = LEGS[view.leg].name; return; }
    const dur = 16000, t0 = performance.now() - (view.leg ? (legLen.slice(0, view.leg).reduce((a, b) => a + b, 0) / total) * dur : 0);
    anim = { raf: 0 };
    const b = host.querySelector('#ptplay'); b.textContent = 'Pause'; b.setAttribute('aria-pressed', 'true');
    const tick = (now) => { const t = (now - t0) / dur; placePlane(t); if (t >= 1) { stopAnim(); view.leg = 0; return; } anim.raf = requestAnimationFrame(tick); };
    anim.raf = requestAnimationFrame(tick);
  }

  // ---------------------------------------------------------------- the frequency card
  const CALLS = {
    'tqe-wx': 'Before you start the engine at Tekamah: the airport’s weather broadcast.',
    'tqe-ctaf': 'Taxi and takeoff at Tekamah (no tower): announce your position and intentions.',
    'sux-atis': 'Before you call Sioux Gateway: the recorded airport information.',
    'sux-app': 'Sioux City Approach, the radar facility for the area around Sioux Gateway.',
    'sux-twr': 'Sioux Gateway Tower: two-way radio contact before you enter the Class D airspace.',
    'sux-gnd': 'After landing: Ground, for the taxi to parking.',
    'lrj-ctaf': 'Only if you divert: Le Mars, the alternate (no tower).',
  };
  const cardVals = () => st().card || {};
  const cardFilled = () => sc.freqCard.filter((f) => (cardVals()['f-' + f.id] ?? '') !== '').length;
  function freqCard(g) {
    const v = cardVals();
    return `<div class="fcard paper"><div class="fc-h"><b>Frequency card</b><span>${esc(sc.airports[sc.route.from].id)} → ${esc(sc.airports[sc.route.to].id)} · alternate ${esc(sc.route.alternate)} · <span class="tonly">Training only</span></span></div>
      <table class="fct"><thead><tr><th scope="col">#</th><th scope="col" class="w">When</th><th scope="col">Who</th><th scope="col">MHz</th></tr></thead><tbody>
      ${sc.freqCard.map((f, i) => { const r = g?.results.find((x) => x.id === 'f-' + f.id), cls = r ? (r.ok ? 'ok' : 'no') : ''; return `<tr data-spot="${esc(f.ap.toLowerCase())}"><td class="n">${i + 1}</td><td class="w">${esc(CALLS[f.id] || '')}</td><th scope="row">${esc(f.ap)} ${esc(f.use)}<small class="w2">${esc(CALLS[f.id] || '')}</small></th><td class="in ${cls}"><input data-fc="${esc(f.id)}" inputmode="decimal" autocomplete="off" aria-label="${esc(`${f.ap} ${f.use} frequency`)}" value="${esc(v['f-' + f.id] ?? '')}" placeholder="___.__">${r ? `<span class="mk" aria-hidden="true">${r.ok ? '✓' : '✗'}</span>` : ''}</td></tr>`; }).join('')}
      </tbody></table></div>`;
  }

  // ---------------------------------------------------------------- NOTAM timelines
  const tmin = (s) => Date.UTC(2000 + +s.slice(0, 2), +s.slice(2, 4) - 1, +s.slice(4, 6), +s.slice(6, 8), +s.slice(8, 10)) / 60000;
  const day = sc.notams.map((n) => n.raw.match(/(\d{10})-/)[1]).map((x) => x.slice(0, 6)).sort()[0];   // not used for the window
  void day;
  const tripDay = (() => { const m = sc.notams.find((n) => n.gotcha).raw.match(/(\d{6})\d{4}-/); return m[1]; })();
  const at = (z) => tmin(tripDay + z.replace('Z', ''));
  const WIN = [at('0000Z') - 24 * 60, at('0000Z') + 48 * 60];
  function notamLine(n) {
    const m = n.raw.match(/(\d{10})-(\d{10}|PERM)/), a = tmin(m[1]), b = m[2] === 'PERM' ? Infinity : tmin(m[2]);
    const w = 600, X = (t) => 10 + ((Math.max(WIN[0], Math.min(WIN[1], t)) - WIN[0]) / (WIN[1] - WIN[0])) * (w - 20);
    const marks = [[sc.mission.departUtc, 'dep'], [sc.weather?.eta || '1451Z', 'arr'], [sc.mission.returnUtc, 'ret']].map(([z, c]) => `<line class="nt-m ${c}" x1="${X(at(z)).toFixed(1)}" y1="2" x2="${X(at(z)).toFixed(1)}" y2="26"/>`).join('');
    const days = [0, 1, 2, 3].map((k) => `<line class="nt-d" x1="${X(WIN[0] + k * 1440).toFixed(1)}" y1="0" x2="${X(WIN[0] + k * 1440).toFixed(1)}" y2="28"/>`).join('');
    return `<svg class="ntl" viewBox="0 0 ${w} 28" role="img" aria-label="In effect ${esc(n.plain)}">${days}<rect class="nt-bar" x="${X(a).toFixed(1)}" y="8" width="${Math.max(2, X(b) - X(a)).toFixed(1)}" height="12" rx="3"/>${a < WIN[0] ? '<path class="nt-more" d="M2 14 L9 9 L9 19 Z"/>' : ''}${b > WIN[1] ? `<path class="nt-more" d="M${w - 2} 14 L${w - 9} 9 L${w - 9} 19 Z"/>` : ''}${marks}</svg>`;
  }
  const ntAxis = () => { const d0 = new Date(WIN[0] * 60000); const nm = (k) => { const d = new Date((WIN[0] + k * 1440) * 60000); return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }); }; void d0; return `<div class="nt-axis"><span>${nm(0)}</span><span>${nm(1)}</span><span>${nm(2)}</span></div>`; };

  // ---------------------------------------------------------------- TFR overlay
  const A = ap[sc.route.from].chart, B = ap[sc.route.to].chart, ppn = sc.chart.scale.pxPerNM;
  function foot(p) { const dx = B.x - A.x, dy = B.y - A.y, t = Math.max(0, Math.min(1, ((p.x - A.x) * dx + (p.y - A.y) * dy) / (dx * dx + dy * dy))); return { x: A.x + t * dx, y: A.y + t * dy }; }
  function tfrOverlay() {
    const T = sc.tfrs?.[0], k = chart ? 1 / chart.k : 3; if (!T) return '';
    const r = T.radiusNM * ppn, c = T.center, f = foot(c), d = Math.hypot(c.x - f.x, c.y - f.y), u = [(f.x - c.x) / d, (f.y - c.y) / d], e = { x: c.x + u[0] * r, y: c.y + u[1] * r };
    const clear = (d - r) / ppn;
    return `<line class="hz-route" x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke-width="${(4 * k).toFixed(1)}"/>
      <circle class="ap-tfr" cx="${c.x}" cy="${c.y}" r="${r.toFixed(1)}" stroke-width="${(3 * k).toFixed(1)}"/>
      <line class="ap-tfrm" x1="${e.x.toFixed(1)}" y1="${e.y.toFixed(1)}" x2="${f.x.toFixed(1)}" y2="${f.y.toFixed(1)}" stroke-width="${(2 * k).toFixed(1)}" stroke-dasharray="${(6 * k).toFixed(1)} ${(4 * k).toFixed(1)}"/>
      <text class="ap-tfrl" x="${c.x}" y="${(c.y - r - 10 * k).toFixed(1)}" text-anchor="middle" font-size="${(14 * k).toFixed(1)}" stroke-width="${(4 * k).toFixed(1)}">TFR · SFC to ${esc(T.top)}</text>
      <text class="ap-tfrl dist" x="${((e.x + f.x) / 2).toFixed(1)}" y="${((e.y + f.y) / 2 - 8 * k).toFixed(1)}" text-anchor="middle" font-size="${(13 * k).toFixed(1)}" stroke-width="${(4 * k).toFixed(1)}">${f1(clear)} NM</text>`;
  }

  // ---------------------------------------------------------------- grading
  const spec = () => airportSpec(sc, ac, charts);
  function grade() {
    const s = st(), en = { ...cardVals(), ...(s.entries || {}) };
    return gradeChain(spec(), en, ctx.D.tolerances, { entries: en });
  }

  // ================================================================ the parts
  const PANEL = {
    supplement: () => lesson('ap-cs', `<p>${fact('cs-legend', { short: true })} <span class="cite">${cites(ctx.D.sources.facts['cs-legend'])}</span></p>
      <div class="row" role="group" aria-label="Airport">${CS.airports.map((a) => `<button type="button" class="opt ${view.csAp === a.ap ? 'on' : ''}" data-csap="${esc(a.ap)}" aria-pressed="${view.csAp === a.ap}">${esc(a.ap)}<small>${a.ap === sc.route.from ? 'departure' : a.ap === sc.route.to ? 'destination' : 'alternate'}</small></button>`).join('')}</div>
      <div id="csbox">${csCard(view.csAp)}</div>
      <p class="small" data-spot="comms">${fact('cs-comms', { short: true })}</p>
      <p class="small" data-spot="airspace">${fact('cs-airspace', { short: true })} ${esc(ap[sc.route.to].airspace || '')}</p>`, { cls: 'wide' }),
    pattern: () => lesson('ap-pattern', `<p>${fact('pattern-alt', { short: true })} <span class="cite">AIM 4-3-3</span></p>
      <div class="patgrid"><div class="patbox">${patternSvg()}<p class="cap small">${esc(DG.label)} at its true size inside the pattern. The pattern is drawn about 3/4 NM from the runway; headings are with no wind.</p></div>
        <div class="patside">
          <div class="card mini"><h4>Coming home to ${esc(ap[sc.route.from].name)}</h4>
            <p class="small">No tower, so you join the ${gl('pattern-entry', 'pattern')} yourself. ${esc(PD.note)}</p>
            <ul class="small facts"><li><b>Runway ${esc(PD.runway)}</b>, heading ${hdg3(PD.heading)}° magnetic: the end that points most nearly into this afternoon’s northwest wind.</li><li><b>${PD.side === 'left' ? 'Left' : 'Right'} traffic</b>: all turns to the left.</li><li><b>Pattern altitude</b> ${f0(PD.tpa)} ft MSL (${f0(PD.altitudeAGL)} ft above the ${f0(ap[sc.route.from].elev)} ft field).</li></ul></div>
          <div class="row" role="group" aria-label="Legs">${LEGS.map((l, i) => `<button type="button" class="opt sm ${view.leg === i ? 'on' : ''}" data-leg="${i}" aria-pressed="${view.leg === i}">${i + 1}. ${esc(l.name)}</button>`).join('')}</div>
          <button type="button" class="btn" id="ptplay" aria-pressed="false">${reduced() ? 'Next leg' : 'Fly the arrival'}</button>
          <p id="ptsay" class="ptsay" aria-live="polite"></p>
          <p class="small" data-spot="entry">${fact('pattern-45', { short: true })} <span class="cite">AIM 4-3-3</span></p>
          <p class="small" data-spot="legs">${fact('pattern-legs', { short: true })} <span class="cite">AIM 4-3-2</span></p></div></div>`, { cls: 'wide' }),
    freqs: () => {
      const g = st().graded ? grade() : null;
      return lesson('ap-freq', `<p>${fact('freq-card', { short: true })} <span class="cite">${cites(ctx.D.sources.facts['freq-card'])}</span></p>
        <p class="small">Fill in each frequency from the Chart Supplement (the COMMUNICATIONS and WEATHER DATA SOURCES lines in <a href="#/9/supplement">part 1</a>). The card is saved as you type, graded with the <a href="#/9/check">check</a>, and printed on your kneeboard.</p>
        <div class="fcwrap">${freqCard(g)}</div>
        <p class="small" data-spot="sux">${fact('class-d-radio', { short: true })} <span class="cite">${cites(ctx.D.sources.facts['class-d-radio'])}</span> ${fact('sux-classd-hours', { short: true })}</p>
        <p class="small" data-spot="tqe">${fact('wind-true-metar', { short: true })}</p>`, { cls: 'wide' });
    },
    notams: () => {
      sc.notams.forEach((n) => { DEC['nt-' + n.id] = decodeNotam(n.raw); });
      return lesson('ap-notam', `<p>${fact('notam-system', { short: true })} <span class="cite">AIM 5-1-3; 14 CFR 91.103</span></p>
        <p class="small">${fact('notam-contractions', { short: true })}</p>
        <div class="ntkey small"><span><i class="k dep"></i>depart ${esc(sc.mission.departUtc)}</span><span><i class="k arr"></i>arrive ${esc(sc.weather?.eta || '')}</span><span><i class="k ret"></i>fly home ${esc(sc.mission.returnUtc)}</span><span><i class="k bar"></i>NOTAM in effect</span></div>
        <div class="ntlist" data-spot="gotcha">${sc.notams.map((n) => `<div class="card mini ntcard"><h4>${esc(n.raw.split(' ')[0].slice(1))} <small>${esc(DEC['nt-' + n.id][2]?.t || '')}</small></h4>${tapRow('nt-' + n.id, DEC['nt-' + n.id], 'NOTAM')}${ntAxis()}${notamLine(n)}</div>`).join('')}</div>
        <p class="small">${fact('scenario-notams', { short: true })}</p>
        <p data-spot="react">Which one of these changes your plan? A NOTAM that closes what you planned to use means a new plan, worked again with the new numbers, not a hope that it will sort itself out. Decide in the <a href="#/9/check">check</a>.</p>`, { cls: 'wide' });
    },
    tfr: () => {
      const T = sc.tfrs?.[0];
      return lesson('ap-tfr', `<p>${fact('tfr-91-137', { short: true })} <span class="cite">14 CFR 91.137</span></p>
        <div class="hzgrid"><div class="hzmap" id="tfrchart"></div>
          <div class="hzside">${T ? `<div class="card mini" data-spot="tfr"><h4>TFR: firefighting</h4><p class="small">${kindTag('scenario')} ${esc(T.text)}</p>
            <ul class="small facts"><li><b>Rule</b>: ${esc(T.kind)}</li><li><b>Floor and top</b>: ${esc(T.floor)} to ${esc(T.top)}</li><li><b>When</b>: ${esc(T.times)}</li><li><b>Size</b>: ${f0(T.radiusNM)} NM radius</li></ul></div>` : ''}
            <div class="card mini"><h4>Your check</h4><p class="small">${fact('pave-tfr', { short: true })}</p><p class="small">${fact('tfr-check', { short: true })}</p>
            <p class="small">Measure it: on the map, the dashed line is the shortest distance from the TFR’s edge to your course line.</p></div></div></div>`, { cls: 'wide' });
    },
    check: () => {
      const s = st(), sp = spec(), g = s.graded ? grade() : null, G = sp.a.gotcha, land = sc.performance.landing;
      const opt = (id) => sp.fields.find((f) => f.id === id).options;
      const fc = cardFilled(), gotOk = g?.results.find((r) => r.id === 'gotcha')?.ok;
      return lesson('ap-check', `<p>Everything you need is on the earlier pages of this step and in Step 6. ${kindTag('guidance')} One of the NOTAMs closes something you planned to use. Find it, choose what to do, and work the numbers for the runway you will use instead.</p>
        <div class="card mini pcgiven"><p class="small"><b>Your frequency card</b>: ${fc} of ${sc.freqCard.length} filled in on the <a href="#/9/freqs">Frequencies</a> page. It is graded with this check.</p>
          <p class="small"><b>Arrival</b> at ${esc(ap[sc.route.to].name)} about ${esc(sc.weather?.eta || '')}: forecast wind <code>${esc(sc.weather.tafs[0].raw.split(' ').find((x) => /KT$/.test(x)))}</code> (TAF, degrees true; variation ${esc(sc.route.variation)}). Landing weight ${f0(G.weight)} lb (Step 7). ${esc(G.ap.id)} METAR ${f0(G.oat)} °C, altimeter ${G.altimeter.toFixed(2)}, field elevation ${f0(G.elev)} ft: pressure altitude about ${f0(G.pa)} ft (as in Step 6).</p>
          <p class="small" data-spot="newrwy"><b>Runway ${esc(sc.gotcha.newRunway)}</b>: heading ${hdg3(sc.gotcha.newRunwayHdg)}° magnetic, ${f0(sc.gotcha.newLengthFt)} ft long (testing supplement Figure 79). You planned runway ${esc(land.runway)} (${f0(land.lengthFt)} ft) in Step 6.</p></div>
        ${sheet(9, 'ac', sp, [
          { caption: 'NOTAMs', rows: [{ id: 'gotcha', name: 'The NOTAM that changes your plan', type: 'mc', options: opt('gotcha').map(([v, t]) => [v, `<code>${esc(t)}</code>`]) }, { id: 'react', name: 'What you do about it', type: 'mc', options: opt('react') }] },
          { caption: `Runway ${sc.gotcha.newRunway} instead`, rows: [{ id: 'nhw', name: 'Headwind component', unit: 'kt', small: 'forecast wind turned to magnetic' }, { id: 'nxw', name: 'Crosswind component', unit: 'kt' }, { id: 'ntot', name: 'Landing distance over 50 ft', unit: 'ft', small: 'Figure 37' }, { id: 'nmar', name: 'Margin', unit: 'ft', small: `runway ${sc.gotcha.newRunway} length minus the distance` }, { id: 'nok', name: `Is runway ${sc.gotcha.newRunway} long enough?`, type: 'yn' }] },
          { caption: 'TFR', rows: [{ id: 'tfr', name: 'Does the TFR touch your route?', type: 'yn' }] },
        ], s.entries || {}, g)}
        <details class="card mini r35" id="r35"><summary>Figure 37 for runway ${esc(sc.gotcha.newRunway)}: the chart reader from Step 6</summary><div id="crhost"></div></details>
        ${gotOk ? replanCard(G) : ''}`, { cls: 'wide' });
    },
  };
  // after the gotcha is caught: the closed runway crossed out on the diagram
  function replanCard(G) {
    const dg = ap[sc.route.to].diagram, rw = dg?.runways?.[Object.keys(dg.runways || {})[0]]; if (!rw) return '';
    const ends = Object.values(rw.ends).map((p) => [(p[0] - dg.box[0]) * SCALE, (p[1] - dg.box[1]) * SCALE]);
    const xs = [0.12, 0.5, 0.88].map((t) => [ends[0][0] + (ends[1][0] - ends[0][0]) * t, ends[0][1] + (ends[1][1] - ends[0][1]) * t]);
    const W2 = (dg.box[2] - dg.box[0]) * SCALE, H2 = (dg.box[3] - dg.box[1]) * SCALE, z = 34;
    return `<div class="card mini replan"><h4>Re-planned: runway ${esc(G.runway)}</h4><div class="rpgrid"><svg class="rpsvg" viewBox="0 0 ${W2} ${H2}" role="img" aria-label="Runway ${Object.keys(rw.ends).join('-')} crossed out on the airport diagram: closed during your visit">
      <image href="${esc(dg.image)}" x="0" y="0" width="${W2}" height="${H2}"/>${xs.map((p) => `<path class="rp-x" d="M${p[0] - z} ${p[1] - z} L${p[0] + z} ${p[1] + z} M${p[0] + z} ${p[1] - z} L${p[0] - z} ${p[1] + z}"/>`).join('')}</svg>
      <div><p class="small">Runway ${Object.keys(rw.ends).join('-')} is closed during your visit (the X marks). Runway ${esc(G.runway)}: headwind ${f1(G.hw)} kt, crosswind ${f1(G.xw)} kt from the ${esc(G.xFrom)}, landing distance about ${f0(G.total)} ft on ${f0(G.lengthFt)} ft.</p>
      <p class="small">${kindTag('chart')} ${esc(dg.note || '')}</p></div></div></div>`;
  }

  const WIRE = {
    supplement: () => {
      wireDecoders();
      host.querySelectorAll('[data-csap]').forEach((b) => b.addEventListener('click', () => {
        view.csAp = b.dataset.csap; host.querySelector('#csbox').innerHTML = csCard(view.csAp); wireDecoders();
        host.querySelectorAll('[data-csap]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
        live.textContent = `${view.csAp} Chart Supplement`;
      }));
    },
    pattern: () => {
      setLeg(view.leg);
      host.querySelectorAll('[data-leg]').forEach((b) => b.addEventListener('click', () => { stopAnim(); setLeg(+b.dataset.leg); }));
      host.querySelector('#ptplay').addEventListener('click', play);
    },
    freqs: () => {
      host.querySelectorAll('[data-fc]').forEach((inp) => inp.addEventListener('input', () => {
        const v = { ...cardVals() }, x = inp.value.trim();
        if (x) v['f-' + inp.dataset.fc] = x; else delete v['f-' + inp.dataset.fc];
        ctx.store.setStep(9, { card: v });
      }));
    },
    notams: () => wireDecoders(),
    tfr: () => {
      const cv = chart = createChart(host.querySelector('#tfrchart'), { sc, label: 'FAA sectional chart excerpt, Figure 78, with the route and the practice TFR' });
      cv.onview = () => { if (chart === cv) cv.over.innerHTML = tfrOverlay(); };
      const T = sc.tfrs?.[0], c = T?.center || A, r = (T?.radiusNM || 0) * ppn;
      cv.fit([Math.min(A.x, B.x, c.x - r) - 120, Math.min(B.y, c.y - r) - 160, Math.max(A.x, B.x, c.x + r) + 120, Math.max(c.y + r, (A.y + B.y) / 2) + 200]);
      cv.over.innerHTML = tfrOverlay();
    },
    check: () => {
      const sp = spec(), labels = { gotcha: Object.fromEntries(sp.fields.find((f) => f.id === 'gotcha').options), react: Object.fromEntries(sp.fields.find((f) => f.id === 'react').options), nok: { yes: 'Yes', no: 'No' }, tfr: { yes: 'Yes', no: 'No' } };
      wireSheet(host, { n: 9, prefix: 'ac', ctx, grade, fmtv: fmtWith(labels), doneText: 'Your airport plan is complete: the frequencies are on your card, the closed runway is caught and runway ' + sc.gotcha.newRunway + ' is planned. The N and R of NWKRAFT are done.', redraw: draw });
      const det = host.querySelector('#r35');
      det.addEventListener('toggle', () => {
        if (!det.open || reader) return;
        const G = sp.a.gotcha, key = 'rd_r35';
        reader = createReader(host.querySelector('#crhost'), G.m, {
          img: 'img/fig37.jpg', label: G.m.title, start: st()[key] || { T: Math.round(G.oat), PA: 0, W: G.m.maxW },
          truth: () => ({ oat: G.oat, pa: G.pa, weight: G.weight, wind: G.hw, elev: G.elev, da: G.da, windFull: G.ws }),
          names: { oat: `${G.ap.id} METAR`, weight: 'Step 7' },
          onChange: (snap) => ctx.store.setStep(9, { [key]: snap }),
        });
      });
    },
  };

  draw();
  window.__plan.airports = { spec, grade, LEGS, view, placePlane, get chart() { return chart; }, get reader() { return reader; } };
  return { sub: (s2, c) => { ctx = c; const nn = PARTS.includes(s2) ? s2 : 'supplement'; if (nn !== sub) { sub = nn; draw(); } }, leave: () => { stopAnim(); delete window.__plan.airports; } };
}
