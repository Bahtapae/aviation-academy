// Step 3, Weather. Six parts:
//   #/3/reports   METARs and the TAF, tap any group to light it and read what it says; the TAF's periods on a
//                 timeline with your departure, arrival and return marked
//   #/3/cockpit   the signature picture: the reported ceiling and visibility from the pilot's seat (cockpit.js),
//                 with a side view of the cloud base, your height and the 91.155 clearance
//   #/3/minimums  the 14 CFR 91.155 cloud-clearance box drawn around the airplane for each class and altitude
//                 (planning/data/vfrmins.json)
//   #/3/aloft     the winds and temperatures aloft forecast, decoded and interpolated for the cruise altitude; the
//                 result goes into the navigation log (Step 5)
//   #/3/hazards   the G-AIRMET as areas on the route map at each valid time, the PIREP as a pin, SIGMETs
//   #/3/check     graded: the wind aloft, the cruise minimums, the destination at arrival, the AIRMET, go/no-go
import * as C from '../calc.js';
import { esc, fmt, lesson, fact, kindTag, verifyNote, tabs, reduced, cites } from '../ui.js';
import { gl } from '../glossary.js';
import { gradeChain } from '../grade.js';
import { decodeMetar, decodeTaf, tafPeriods, metarValues, category, decodeFbGroup, interpolateAloft, decodePirep } from '../wxdecode.js';
import { weatherFacts } from '../expect.js';
import { weatherSpec, REASONS, AIRMET } from '../wxspec.js';
import { drawCockpit, MARKS, EXAGGERATE } from '../cockpit.js';
import { createChart } from '../chartview.js';
import { sheet, wireSheet, fmtWith } from '../worksheet.js';

const PARTS = ['reports', 'cockpit', 'minimums', 'aloft', 'hazards', 'check'];
const NAMES = { reports: 'METAR and TAF', cockpit: 'From the seat', minimums: 'VFR minimums', aloft: 'Winds aloft', hazards: 'Hazards on the route', check: 'Go or no-go' };
const f0 = (x) => fmt(x, 0);
const CATC = { VFR: 'vfr', MVFR: 'mvfr', IFR: 'ifr', LIFR: 'lifr' };
const zMin = (z) => Number(z.slice(0, 2)) * 60 + Number(z.slice(2, 4));

export function render(host, ctx) {
  const sc = ctx.D.scenario, VFR = ctx.D.vfr, Wx = sc.weather, ap = sc.airports;
  const W = weatherFacts(sc, VFR);
  let sub = PARTS.includes(ctx.sub) ? ctx.sub : 'reports', chart = null, ro = null;
  const st = () => ctx.store.step(3);
  const view = { preset: 'now', eye: 1000, cover: 'FEW', base: 5000, vis: 10, haze: 'HZ', snap: 1, mins: { cls: 'E', band: 'lo', night: false }, alt: sc.cruise.altitude };
  host.innerHTML = `<div class="page wx">
    <p class="kicker">Step 3 of 10</p><h2 class="step">Weather</h2>
    <p class="lede">Is today good enough to go, for the law and for you? Read the reports and the forecast, see what they look like from the seat, know the cloud clearances for every altitude you’ll fly, take the wind at your cruise altitude for the navigation log, and check the route for hazards. Then decide, with a reason.</p>
    <p class="note small">${kindTag('scenario')} The weather in this practice flight is made up, written in the FAA formats. Nothing here is real or current.</p>
    <div id="wtabs"></div><div id="wpart"></div><div id="wnext"></div><p class="sr" aria-live="polite" id="wlive"></p></div>`;
  const live = host.querySelector('#wlive');

  function draw() {
    const s = st();
    chart?.destroy?.(); chart = null; ro?.disconnect(); ro = null;
    host.querySelector('#wtabs').innerHTML = tabs(3, PARTS.map((id) => ({ id, label: NAMES[id], done: id === 'check' ? !!s.graded : !!s['seen_' + id] })), sub);
    host.querySelector('#wpart').innerHTML = PANEL[sub]();
    const i = PARTS.indexOf(sub);
    host.querySelector('#wnext').innerHTML = `<div class="next">${i > 0 ? `<a class="btn ghost" href="#/3/${PARTS[i - 1]}">‹ ${NAMES[PARTS[i - 1]]}</a>` : '<a class="btn ghost" href="#/2">‹ Step 2: Pilot and risk check</a>'}${i < PARTS.length - 1 ? `<a class="btn" href="#/3/${PARTS[i + 1]}">${NAMES[PARTS[i + 1]]} ›</a>` : '<a class="btn" href="#/4">Step 4: Route on the sectional ›</a>'}</div>`;
    WIRE[sub]?.();
    if (sub !== 'check' && !s['seen_' + sub]) ctx.store.setStep(3, { ['seen_' + sub]: Date.now() });
  }

  // ---------------------------------------------------------------- tap-to-explain reports
  const tokenRow = (id, groups, title) => `<div class="dec" data-dec="${id}"><p class="dec-raw" role="group" aria-label="${esc(title)}: tap a group to read it">${groups.map((g, i) => `<button type="button" class="tok k-${g.k}" data-i="${i}" aria-describedby="dx-${id}">${esc(g.t)}</button>`).join(' ')}</p>
    <div class="dec-x" id="dx-${id}" aria-live="polite"><span class="muted">Tap any group.</span></div></div>`;
  const DEC = {};
  function wireDecoders() {
    host.querySelectorAll('.dec').forEach((el) => {
      const groups = DEC[el.dataset.dec], out = el.querySelector('.dec-x'), toks = [...el.querySelectorAll('.tok')];
      const pick = (i) => {
        toks.forEach((t, j) => t.classList.toggle('on', j === i));
        const g = groups[i], f = ctx.D.sources.facts[g.f];
        out.innerHTML = `<b class="dx-t">${esc(g.t)}</b> ${esc(g.x)} ${f ? `<span class="cite">${kindTag(f.kind)} ${cites(f)}</span>` : ''}`;
      };
      toks.forEach((t, i) => {
        t.addEventListener('click', () => pick(i));
        t.addEventListener('keydown', (e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); const j = Math.max(0, Math.min(toks.length - 1, i + d)); toks[j].focus(); pick(j); } });
      });
    });
  }
  const catBadge = (cat) => `<span class="catb ${CATC[cat]}" title="AIM 7-1-7 flight category">${cat}</span>`;

  function tafTimeline() {
    const raw = Wx.tafs[0].raw, T = tafPeriods(raw), w = 640, h = 92, x0 = 20, x1 = w - 20;
    const X = (m) => x0 + ((m - T.start) / (T.end - T.start)) * (x1 - x0);
    const per = T.periods.map((p) => { const cat = category(p.ceilingFt, p.visSM + (p.visPlus ? 0.01 : 0)); return `<g><rect class="tt-p ${CATC[cat]}" x="${X(p.from).toFixed(1)}" y="30" width="${(X(p.to) - X(p.from)).toFixed(1)}" height="22" rx="4"/><text class="tt-l" x="${(X(p.from) + 6).toFixed(1)}" y="45">${esc(p.groups.filter((g) => !/^FM/.test(g)).join(' '))}</text></g>`; }).join('');
    const mark = (z, label, cls) => { const m = zMin(z); if (m < T.start || m > T.end) return ''; const x = X(m); return `<g class="tt-m ${cls}"><line x1="${x}" y1="22" x2="${x}" y2="31"/><line x1="${x}" y1="51" x2="${x}" y2="62"/><text x="${x}" y="${cls === 'ret' ? 74 : cls === 'arr' ? 86 : 74}" text-anchor="middle">${label}</text></g>`; };
    const ticks = []; for (let m = Math.ceil(T.start / 180) * 180; m <= T.end; m += 180) ticks.push(`<text class="tt-ax" x="${X(m).toFixed(1)}" y="16" text-anchor="middle">${String((m / 60) % 24).padStart(2, '0')}Z</text>`);
    return `<svg class="ttl" viewBox="0 0 ${w} ${h + 4}" role="img" aria-label="The TAF's forecast periods on a timeline from ${T.periods[0].from / 60}Z, with your departure at ${sc.mission.departUtc}, arrival at ${W.eta} and return at ${sc.mission.returnUtc}">${ticks.join('')}${per}${mark(sc.mission.departUtc, 'depart ' + sc.mission.departUtc, 'dep')}${mark(W.eta, 'arrive ' + W.eta, 'arr')}${mark(sc.mission.returnUtc, 'fly home ' + sc.mission.returnUtc, 'ret')}</svg>`;
  }

  // ---------------------------------------------------------------- the side view beside the cockpit picture
  function sideSvg() {
    const w = 300, h = 250, top = 6500, Y = (ft) => h - 26 - (ft / top) * (h - 44), cover = view.cover;
    const base = view.base, eye = view.eye, gap = base - eye;
    const deck = cover === 'CLR' ? '' : `<g class="sv-deck ${cover.toLowerCase()}">${Array.from({ length: 9 }, (_, i) => `<ellipse cx="${18 + i * 34}" cy="${Y(base) - 9}" rx="${cover === 'FEW' ? (i % 3 ? 0 : 20) : cover === 'SCT' ? (i % 2 ? 0 : 22) : 22}" ry="11"/>`).join('')}<rect x="6" y="${Y(base) - 9}" width="${cover === 'OVC' ? 288 : 0}" height="12"/></g><text class="sv-l" x="${w - 8}" y="${Y(base) - 16}" text-anchor="end">cloud base ${f0(base)} ft AGL (${cover})</text>`;
    const need = 500, ok = cover === 'CLR' || cover === 'FEW' || cover === 'SCT' || gap >= need;
    return `<svg class="wxside" viewBox="0 0 ${w} ${h}" role="img" aria-label="Side view: you at ${f0(eye)} ft above the ground; cloud base ${cover === 'CLR' ? 'none' : f0(base) + ' ft'}">
      <rect class="sv-sky" x="0" y="0" width="${w}" height="${h - 26}"/><rect class="sv-gnd" x="0" y="${h - 26}" width="${w}" height="26"/>
      ${deck}
      ${cover !== 'CLR' && eye < base ? `<line class="sv-need ${ok ? 'ok' : 'no'}" x1="70" y1="${Y(eye)}" x2="70" y2="${Y(Math.min(base, eye + need))}"/><text class="sv-l ${ok ? 'ok' : 'no'}" x="78" y="${((Y(eye) + Y(Math.min(base, eye + need))) / 2 + 4).toFixed(1)}">${ok ? `${f0(gap)} ft below the base` : `only ${f0(Math.max(0, gap))} ft: 500 needed`}</text>` : ''}
      <path class="sv-plane" transform="translate(56 ${Y(eye)})" d="M-14 0 L10 -2 L14 0 L10 2 Z M-2 -1 L2 -9 L5 -9 L3 -1 Z M-12 -1 L-14 -6 L-11 -6 L-9 -1 Z"/>
      <text class="sv-l" x="8" y="${h - 9}">ground · you at ${f0(eye)} ft AGL</text>
      ${[1000, 3000, 5000].map((ft) => `<text class="sv-ax" x="5" y="${Y(ft) + 3}">${f0(ft)}</text><line class="sv-tk" x1="0" y1="${Y(ft)}" x2="4" y2="${Y(ft)}"/>`).join('')}
    </svg>`;
  }
  const PRESETS = {
    now: { label: `${sc.route.to} now (METAR)`, eye: 1000, cover: 'FEW', base: 5000, vis: 10, haze: 'HZ', raw: Wx.metars.find((m) => m.station === 'K' + sc.route.to).raw },
    mvfr: { label: 'Marginal VFR example', eye: 1000, cover: 'BKN', base: 2500, vis: 4, haze: 'HZ', raw: 'BKN025 4SM HZ' },
    floor: { label: 'Right at the surface-area floor', eye: 500, cover: 'OVC', base: 1000, vis: 3, haze: 'BR', raw: 'OVC010 3SM BR' },
    ifr: { label: 'IFR example', eye: 0, cover: 'OVC', base: 600, vis: 1.5, haze: 'BR', raw: 'OVC006 1 1/2SM BR' },
  };
  function seatWords(r) {
    const cat = category(view.cover === 'BKN' || view.cover === 'OVC' ? view.base : null, view.vis);
    if (r.inCloud) return `<p class="no"><b>You are in the cloud.</b> At ${f0(view.eye)} ft above the ground with ${view.cover === 'OVC' ? 'an overcast' : 'a broken'} base at ${f0(view.base)} ft there is nothing to see: VFR flight into cloud is not allowed (14 CFR 91.155 requires clearance from clouds), and it is how VFR pilots lose control.</p>`;
    const name = (m) => 'the ' + m.label.split(',')[0].toLowerCase();
    const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
    const seen = r.marks.filter((m) => m.visible).map((m) => name(m) + (m.faint ? ' (only just)' : '')), lost = r.marks.filter((m) => !m.visible).map(name);
    const ceil = view.cover === 'BKN' || view.cover === 'OVC', room = Math.max(0, view.base - 500);
    return `<p>${catBadge(cat)} Visibility ${view.vis} SM, ${view.cover === 'CLR' ? 'no clouds' : `${view.cover} at ${f0(view.base)} ft above the ground${ceil ? ' (a ceiling)' : ' (not a ceiling)'}`}. From ${f0(view.eye)} ft you can pick out ${seen.length ? list(seen) : 'none of the landmarks'}${lost.length ? `; ${list(lost)} ${lost.length === 1 ? 'is' : 'are'} lost in the haze` : ''}.</p>
      ${ceil && view.eye < view.base && view.base - view.eye < 500 ? `<p class="no small">At this height you are closer than 500 ft below the cloud base: below the 91.155 minimum for Class C, D and E airspace. A ${f0(view.base)} ft ceiling leaves room to fly no higher than ${f0(room)} ft above the ground.</p>`
        : ceil && view.eye < view.base && room < 1000 ? `<p class="small">Staying 500 ft below a ${f0(view.base)} ft ceiling (91.155, Class C, D and E) means flying no higher than ${f0(room)} ft above the ground, so a normal 1,000 ft traffic pattern does not fit under it.</p>` : ''}`;
  }

  // ---------------------------------------------------------------- the 91.155 box
  function minsRow() {
    const m = view.mins, cls = m.cls;
    if (cls === 'E') return VFR.rows.find((r) => r.id === (m.band === 'hi' ? 'E-hi' : 'E-lo'));
    if (cls === 'G') return VFR.rows.find((r) => r.id === (m.band === 'hi' ? 'G-hi' : `G-${m.band === 'low' ? 'lo' : 'mid'}-${m.night ? 'night' : 'day'}`));
    return VFR.rows.find((r) => r.id === cls);
  }
  function boxSvg(r) {
    const phone = matchMedia('(max-width:560px)').matches;
    const w = 560, h = 300, cx = 250, cy = 160, sc2 = 0.07;   // px per ft (vertical); horizontal compressed
    const below = r.below || 0, above = r.above || 0, hz = r.horizSM ? r.horizSM * 5280 : (r.horizFt || 0);
    const vy = (ft) => Math.min(120, ft * sc2), hx = (ft) => Math.min(190, ft * 0.06);
    const cloud = (x, y, s = 1) => `<g class="mb-cloud" transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="46" ry="20"/><ellipse cx="-30" cy="6" rx="30" ry="15"/><ellipse cx="32" cy="7" rx="32" ry="14"/><ellipse cx="8" cy="-12" rx="28" ry="16"/></g>`;
    let body;
    if (r.clear) body = `${cloud(cx + 70, cy - 10)}<text class="mb-big" x="${cx}" y="${cy + 70}" text-anchor="middle">Clear of clouds</text>`;
    else {
      const by = cy - vy(above), bb = cy + vy(below), bx = cx + hx(hz), bl = cx - hx(hz);
      body = `<rect class="mb-box" x="${bl}" y="${by}" width="${bx - bl}" height="${bb - by}" rx="8"/>
        ${cloud(cx, by - 22, 0.9)}${cloud(cx, bb + 22, 0.9)}${cloud(Math.min(w - 50, bx + 52), cy, 0.85)}
        <g class="mb-dim"><line x1="${cx}" y1="${cy - 10}" x2="${cx}" y2="${by + 2}"/><text x="${cx + 8}" y="${(cy + by) / 2}">${f0(above)} ft above</text>
        <line x1="${cx}" y1="${cy + 10}" x2="${cx}" y2="${bb - 2}"/><text x="${cx + 8}" y="${(cy + bb) / 2 + 8}">${f0(below)} ft below</text>
        <line x1="${cx + 22}" y1="${cy}" x2="${bx - 2}" y2="${cy}"/><text x="${(cx + bx) / 2 + (phone ? 14 : 0)}" y="${cy - 8}" text-anchor="middle">${r.horizSM ? `${r.horizSM} SM` : `${f0(r.horizFt)} ft`}${phone ? '' : ' horizontal'}</text></g>`;
    }
    return `<svg class="minbox" viewBox="${phone ? `80 10 400 ${h - 10}` : `0 0 ${w} ${h}`}" role="img" aria-label="${esc(`Class ${r.cls}, ${r.band}${r.time ? ', ' + r.time : ''}: ${r.vis} statute miles visibility, ${r.clear ? 'clear of clouds' : `${r.below} ft below, ${r.above} ft above, ${r.horizSM ? r.horizSM + ' statute mile' : r.horizFt + ' ft'} horizontal`}`)}">
      <defs><linearGradient id="mbsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9D0EC"/><stop offset="1" stop-color="#DCEDF8"/></linearGradient></defs>
      <rect x="0" y="0" width="${w}" height="${h}" fill="url(#mbsky)" rx="12"/>
      ${body}
      <path class="mb-plane" transform="translate(${cx} ${cy})" d="M-24 0 L18 -3 L24 0 L18 3 Z M-4 -2 L4 -16 L9 -16 L5 -2 Z M-4 2 L4 16 L9 16 L5 2 Z M-21 -1 L-24 -9 L-19 -9 L-16 -1 Z"/>
      <g class="mb-vis"><text x="${phone ? 96 : 16}" y="${h - 16}">Flight visibility: ${r.vis} SM</text></g>
    </svg>`;
  }

  // ---------------------------------------------------------------- the winds aloft picture
  function aloftSvg() {
    const L = Wx.windsAloft.levels, w = 520, h = 300, Y = (ft) => h - 28 - (ft / 10000) * (h - 50), cx = 150;
    const arrow = (y, dir, kt, cls) => { const len = 6 + kt * 4, a = ((dir + 180) * Math.PI) / 180, dx = Math.sin(a) * len, dy = -Math.cos(a) * len; return `<g class="al-ar ${cls}"><line x1="${cx - dx / 2}" y1="${y - dy / 2}" x2="${cx + dx / 2}" y2="${y + dy / 2}" marker-end="url(#alh${cls === 'you' ? '-you' : ''})"/></g>`; };
    const i = interpolateAloft(L, view.alt);
    return `<svg class="aloft" viewBox="0 0 ${w} ${h}" role="img" aria-label="Wind at each forecast level, and interpolated at ${f0(view.alt)} ft: ${Math.round(i.dir)}° at ${Math.round(i.kt)} knots, ${Math.round(i.tempC)} °C">
      <defs><marker id="alh" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#1565A8"/></marker><marker id="alh-you" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#A8236E"/></marker></defs>
      <line class="al-ax" x1="60" y1="${Y(0)}" x2="60" y2="${Y(10000)}"/>
      ${[0, 3000, 6000, 9000].map((ft) => `<text class="al-t" x="52" y="${Y(ft) + 4}" text-anchor="end">${f0(ft)}</text><line class="al-g" x1="60" y1="${Y(ft)}" x2="${w - 10}" y2="${Y(ft)}"/>`).join('')}
      ${L.map((l) => { const g = decodeFbGroup(l.raw, l.ft), v = interpolateAloft(L, l.ft); return `${arrow(Y(l.ft), v.dir, v.kt, 'lv')}<text class="al-v" x="${cx + 60}" y="${Y(l.ft) + 4}"><tspan class="raw">${esc(l.raw)}</tspan>  ${String(Math.round(v.dir)).padStart(3, '0')}° ${Math.round(v.kt)} kt${/[+-]\d\d$/.test(l.raw) ? `, ${l.raw.slice(-3).replace('+', '+')} °C` : ', no temp.'}</text>`; }).join('')}
      <g class="al-you"><line x1="60" y1="${Y(view.alt)}" x2="${w - 10}" y2="${Y(view.alt)}"/>${arrow(Y(view.alt), i.dir, i.kt, 'you')}<text x="${cx + 60}" y="${Y(view.alt) - 8}">${f0(view.alt)} ft: ${String(Math.round(i.dir)).padStart(3, '0')}° ${Math.round(i.kt)} kt, ${Math.round(i.tempC) > 0 ? '+' : ''}${Math.round(i.tempC)} °C</text></g>
      <text class="al-t" x="60" y="${h - 6}" text-anchor="middle">ft MSL</text>
    </svg>`;
  }

  // ---------------------------------------------------------------- the hazards map
  // the lowest point of a polygon's outline straight below x (chart pixels)
  function edgeY(pts, x) {
    let y = -Infinity;
    pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) y = Math.max(y, a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1])); });
    return Number.isFinite(y) ? y : Math.max(...pts.map((q) => q[1]));
  }
  function hazOverlay() {
    const g = Wx.gairmets?.[0], s = g?.snaps[view.snap], A = ap[sc.route.from].chart, B = ap[sc.route.to].chart, k = chart ? 1 / chart.k : 3;
    const p = Wx.pireps?.[0];
    let h = '';
    if (s?.area) {
      // the label sits inside the visible part of the chart, just above the area's lower edge
      let vx = 0, vy = 0, vh = 2600;
      if (chart) { const r = chart.box.getBoundingClientRect(), v = chart.v; vx = v.cx - r.width / 2 / v.k; vy = v.cy - r.height / 2 / v.k; vh = r.height / v.k; }
      const lx = Math.max(0, vx) + 14 * k, edge = edgeY(s.area, lx + 120 * k);
      const ly = Math.max(vy + 52 * k, Math.min(edge - 12 * k, vy + vh - 20 * k));
      h += `<defs><pattern id="hzhatch" width="${(14 * k).toFixed(1)}" height="${(14 * k).toFixed(1)}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="${(14 * k).toFixed(1)}" height="${(14 * k).toFixed(1)}" fill="rgba(242,182,90,.18)"/><line x1="0" y1="0" x2="0" y2="${(14 * k).toFixed(1)}" stroke="rgba(214,128,20,.55)" stroke-width="${(3 * k).toFixed(1)}"/></pattern></defs>`;
      h += `<polygon class="hz-airmet" points="${s.area.map((q) => q.join(',')).join(' ')}" fill="url(#hzhatch)" stroke-width="${(3 * k).toFixed(1)}" stroke-dasharray="${(12 * k).toFixed(1)} ${(7 * k).toFixed(1)}"/>`;
      h += `<text class="hz-al" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" font-size="${(14 * k).toFixed(1)}" stroke-width="${(4 * k).toFixed(1)}">${esc(g.name)}, valid ${esc(s.valid)}</text>`;
    }
    h += `<line class="hz-route" x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke-width="${(4 * k).toFixed(1)}"/>`;
    if (p) h += `<g class="hz-pirep" transform="translate(${p.chart.x} ${p.chart.y}) scale(${k.toFixed(3)})"><path d="M0 0 C-9 -14 -12 -20 -12 -26 A12 12 0 1 1 12 -26 C12 -20 9 -14 0 0 Z"/><text x="0" y="-22" text-anchor="middle">P</text></g>`;
    return h;
  }

  // ================================================================ the parts
  const PANEL = {
    reports: () => {
      const mets = Wx.metars.map((m) => { const st0 = m.station.slice(1), a = ap[st0], d = decodeMetar(m.raw, { elev: a?.elev }), v = metarValues(m.raw); DEC['m' + st0] = d; return `<div class="card mini wxrep"><h4>${esc(a ? a.name : m.station)} ${catBadge(category(v.ceilingFt, v.visSM))}<small>${st0 === sc.route.from ? 'departure' : st0 === sc.route.to ? 'destination' : st0 === sc.route.alternate ? 'alternate' : ''}</small></h4>${tokenRow('m' + st0, d, `${m.station} METAR`)}</div>`; }).join('');
      const t = Wx.tafs[0], dT = decodeTaf(t.raw, { elev: ap[sc.route.to].elev }); DEC.taf = dT;
      return lesson('wx-metar', `<p>${fact('metar-key', { short: true })} <span class="cite">AIM 7-1-28</span></p>
        <p class="small" data-spot="ceiling">${fact('ceiling-def', { short: true })} <span class="cite">AIM 7-1-14</span></p>
        <p class="small" data-spot="category">${fact('flight-categories', { short: true })} <span class="cite">AIM 7-1-7</span></p>
        <div class="wxreps">${mets}</div>
        <div class="card mini wxrep"><h4>${esc(ap[sc.route.to].name)} forecast (TAF)</h4>${tokenRow('taf', dT, 'TAF')}
          <p class="small">${fact('taf-key', { short: true })}</p>
          <div class="ttlbox">${tafTimeline()}</div>
          <p class="small">At your arrival (${esc(W.eta)}) the forecast in force is the first one. The flight home at ${esc(sc.mission.returnUtc)} falls in the FM161800 period: gusts to 18 knots.</p></div>`, { cls: 'wide' });
    },
    cockpit: () => lesson('wx-cockpit', `<p>What do “3 miles” and “a 1,000 ft ceiling” actually look like? Pick a report and a height. The picture is drawn in true perspective from the left seat, with the haze fading things the way the air does.</p>
        <div class="seatbar row" role="group" aria-label="Reports">${Object.entries(PRESETS).map(([k, p]) => `<button type="button" class="opt ${view.preset === k ? 'on' : ''}" data-pre="${k}" aria-pressed="${view.preset === k}">${esc(p.label)}<small>${esc(p.raw.replace(/^METAR \w+ \d+Z (AUTO )?/, '').replace(/ A\d{4}.*$/, '').replace(/ \d+\/\d+$/, ''))}</small></button>`).join('')}</div>
        <div class="seatgrid"><div class="seatcv"><canvas id="seat" role="img" aria-label="The view from the pilot's seat"></canvas><span class="seatlbl">From the left seat, wings level · landmarks drawn ${EXAGGERATE}× their size</span></div>
          <div class="seatside"><div id="svside">${sideSvg()}</div></div></div>
        <div class="seatctl">
          <label class="sl">Your height above the ground <b id="sv-eye">${f0(view.eye)} ft</b><input type="range" id="s-eye" min="0" max="4000" step="100" value="${view.eye}"></label>
          <div class="row">${[[0, 'On the runway'], [1000, 'Pattern altitude (1,000 ft)'], [sc.cruise.altitude - ap[sc.route.to].elev, `Cruise (${f0(sc.cruise.altitude)} ft MSL)`]].map(([v, l]) => `<button type="button" class="opt" data-eye="${Math.round(v / 100) * 100}">${esc(l)}</button>`).join('')}</div>
          <label class="sl">Cloud base (above the ground) <b id="sv-base">${f0(view.base)} ft</b><input type="range" id="s-base" min="300" max="6000" step="100" value="${view.base}"></label>
          <div class="row" role="group" aria-label="Sky cover">${['CLR', 'FEW', 'SCT', 'BKN', 'OVC'].map((c) => `<button type="button" class="opt sm ${view.cover === c ? 'on' : ''}" data-cov="${c}" aria-pressed="${view.cover === c}">${c}</button>`).join('')}</div>
          <label class="sl">Visibility <b id="sv-vis">${view.vis} SM</b><input type="range" id="s-vis" min="0.5" max="10" step="0.5" value="${view.vis}"></label>
        </div>
        <div id="seatsay" aria-live="polite"></div>
        <p class="small muted">The fading follows the usual meteorological definition of visibility: things lose about 98 percent of their contrast at the visibility distance (Koschmieder’s relation, physics rather than an FAA rule). Prevailing visibility is what you can see across at least half the horizon (AIM 7-1-15). The cockpit frame is a drawing, not the 3D model.</p>`, { cls: 'wide' }),
    minimums: () => {
      const r = minsRow(), m = view.mins, cm = W.cruiseMins;
      return lesson('wx-mins', `<p>${fact('vfr-91-155', { short: true })} <span class="cite">14 CFR 91.155(a)</span></p>
        <div class="row" role="group" aria-label="Airspace class">${['B', 'C', 'D', 'E', 'G'].map((c) => `<button type="button" class="opt ${m.cls === c ? 'on' : ''}" data-mcls="${c}" aria-pressed="${m.cls === c}">Class ${c}</button>`).join('')}</div>
        ${m.cls === 'E' ? `<div class="row" role="group" aria-label="Altitude">${[['lo', 'Below 10,000 ft MSL'], ['hi', 'At or above 10,000 ft MSL']].map(([k, l]) => `<button type="button" class="opt sm ${m.band === k ? 'on' : ''}" data-mband="${k}" aria-pressed="${m.band === k}">${l}</button>`).join('')}</div>` : ''}
        ${m.cls === 'G' ? `<div class="row" role="group" aria-label="Altitude">${[['low', '1,200 ft or less above the surface'], ['lo', 'Higher, below 10,000 ft MSL'], ['hi', 'Higher, at or above 10,000 ft MSL']].map(([k, l]) => `<button type="button" class="opt sm ${m.band === k ? 'on' : ''}" data-mband="${k}" aria-pressed="${m.band === k}">${l}</button>`).join('')}</div>${m.band !== 'hi' ? `<div class="row" role="group" aria-label="Day or night">${[[false, 'Day'], [true, 'Night']].map(([k, l]) => `<button type="button" class="opt sm ${m.night === k ? 'on' : ''}" data-mnight="${k}" aria-pressed="${m.night === k}">${l}</button>`).join('')}</div>` : ''}` : ''}
        <div class="minwrap">${boxSvg(r)}</div>
        <p class="small"><b>Class ${r.cls}, ${esc(r.band)}${r.time ? `, ${r.time}` : ''}:</b> ${r.vis} SM; ${r.clear ? 'clear of clouds' : `${f0(r.below)} ft below, ${f0(r.above)} ft above, ${r.horizSM ? r.horizSM + ' SM' : f0(r.horizFt) + ' ft'} horizontal`}.${r.note ? ` ${esc(r.note)}` : ''}</p>
        ${m.cls === 'G' && m.band === 'low' && m.night ? `<p class="small">${fact('vfr-g-night-pattern', { short: true })}</p>` : ''}
        <div class="card mini" data-spot="cruise"><h4>Your flight</h4><ul class="small">
          <li><b>Cruise at ${f0(sc.cruise.altitude)} ft MSL</b>: more than 1,200 ft above the ground, so Class E on this route (Step 4), below 10,000 ft: <b>${cm.vis} SM, ${f0(cm.below)} below, ${f0(cm.above)} above, ${f0(cm.horizFt)} horizontal</b>.</li>
          <li><b>Leaving Tekamah</b>: Class G up to 700 ft above the ground, by day 1 SM and clear of clouds; Class E above it.</li>
          <li><b>Arriving at ${esc(ap[sc.route.to].name)}</b>: Class D while the tower is open. Besides 3 SM and 500/1,000/2,000, the surface area needs a 1,000 ft ceiling and 3 SM ground visibility (91.155(c) and (d)).</li></ul></div>
        <details class="small"><summary>The whole 91.155(a) table for airplanes</summary><table class="mtab"><thead><tr><th>Class</th><th>Altitude</th><th>Visibility</th><th>Clouds</th></tr></thead><tbody>${VFR.rows.map((x) => `<tr class="${x.id === r.id ? 'on' : ''}"><td>${x.cls}</td><td>${esc(x.band)}${x.time ? ` (${x.time})` : ''}</td><td>${x.vis} SM</td><td>${x.clear ? 'Clear of clouds' : `${f0(x.below)} below, ${f0(x.above)} above, ${x.horizSM ? x.horizSM + ' SM' : f0(x.horizFt) + ' ft'} horizontal`}</td></tr>`).join('')}</tbody></table></details>`, { cls: 'wide' });
    },
    aloft: () => {
      const A = Wx.windsAloft, L = A.levels, cols = L.map((l) => l.ft);
      DEC.fb = L.map((l) => decodeFbGroup(l.raw, l.ft));
      return lesson('wx-aloft', `<p>${fact('fb-key', { short: true })} <span class="cite">PHAK 13-12; AKTS Figure 17</span></p>
        <div class="card mini fb"><pre class="fbtext">${esc(A.header.join('\n'))}\n\nFT  ${cols.map((c) => String(c).padStart(9)).join('')}\n${esc(A.station)} ${L.map((l) => String(l.raw).padStart(9)).join('')}</pre>
          ${tokenRow('fb', DEC.fb, 'Winds aloft groups')}<p class="small">${kindTag('scenario')} ${esc(ctx.D.sources.facts['scenario-gairmet'].text)}</p></div>
        <div class="alwrap"><div class="albox">${aloftSvg()}</div>
          <div><label class="sl">Altitude <b id="al-v">${f0(view.alt)} ft</b><input type="range" id="al-alt" min="3000" max="9000" step="500" value="${view.alt}"></label>
          <div class="card mini worked" data-spot="interp"><h4>Interpolate</h4><p class="small">${fact('fb-interpolate', { short: true })}</p>
            <p class="small" data-spot="temp">The ${f0(L[0].ft)} ft column has no temperature (none is forecast within 2,500 ft of the station). Take the nearest forecast one and the standard lapse rate, 2 °C per 1,000 ft.</p></div>
          ${verifyNote(ctx.D.sources.facts['fb-interpolate'].verify)}
          <p class="small">Your result for ${f0(sc.cruise.altitude)} ft goes into the navigation log’s wind column in <a href="#/5/log">Step 5</a> once you check it.</p></div></div>`, { cls: 'wide' });
    },
    hazards: () => {
      const g = Wx.gairmets?.[0], p = Wx.pireps?.[0];
      if (p) DEC.pirep = decodePirep(p.raw);
      return lesson('wx-hazards', `<p>${fact('airmet', { short: true })} <span class="cite">AIM 7-1-6</span></p>
        <div class="hzgrid"><div class="hzmap" id="hzchart"></div>
        <div class="hzside">
          ${g ? `<div class="card mini" data-spot="gairmet"><h4>${esc(g.name)}, issued ${esc(g.issued)}</h4><p class="small">${esc(g.hazard)}. Valid at:</p>
            <div class="row" role="group" aria-label="Valid time">${g.snaps.map((s, i) => `<button type="button" class="opt sm ${view.snap === i ? 'on' : ''}" data-snap="${i}" aria-pressed="${view.snap === i}">${esc(s.valid)}${s.area ? '' : ' (none)'}</button>`).join('')}</div>
            <p class="small" id="hzsay">${hzSay()}</p></div>` : ''}
          <div class="card mini"><h4>SIGMETs</h4><p class="small">${esc(Wx.sigmetNote || 'None.')} ${fact('sigmet', { short: true })}</p></div>
          ${p ? `<div class="card mini"><h4>PIREP (the pin)</h4>${tokenRow('pirep', DEC.pirep, 'PIREP')}<p class="small">${fact('pirep-key', { short: true })}</p></div>` : ''}
        </div></div>`, { cls: 'wide' });
    },
    check: () => {
      const s = st(), mins = ctx.store.minimums(), spec = weatherSpec(sc, VFR, mins), g = s.graded ? grade() : null;
      const dm = Wx.metars.find((m) => m.station === 'K' + sc.route.from).raw, am = Wx.metars.find((m) => m.station === 'K' + sc.route.to).raw;
      return lesson('wx-gonogo', `<p>${fact('gonogo', { short: true })} <span class="cite">PHAK 2-8, 2-17; 14 CFR 91.155</span></p>
        <div class="card mini pcgiven"><p class="small"><b>Departure</b> ${esc(sc.mission.departUtc)}: <code>${esc(dm)}</code></p><p class="small"><b>Destination</b> now: <code>${esc(am)}</code></p><p class="small"><b>Forecast</b>: <code>${esc(Wx.tafs[0].raw)}</code> · you arrive at ${esc(W.eta)} and fly home at ${esc(sc.mission.returnUtc)}.</p>
          <p class="small"><b>Winds aloft</b>: ${Wx.windsAloft.levels.map((l) => `${f0(l.ft)} ft <code>${esc(l.raw)}</code>`).join(' · ')}. Cruise ${f0(sc.cruise.altitude)} ft.</p>
          <p class="small" data-spot="decide"><b>Your personal minimums</b> (Step 2): ${mins ? `ceiling ${f0(mins.ceilingFt)} ft, visibility ${mins.visSM} SM, wind ${mins.windKt} knots${mins.xwindKt != null ? `, crosswind ${mins.xwindKt} knots (Step 6 checks that one)` : ''}` : '<b>not set yet.</b> <a href="#/2/minimums">Set them in Step 2</a>; until then only the legal minimums count'}. Legal floor at the destination’s surface area: ceiling 1,000 ft, 3 SM.</p></div>
        ${sheet(3, 'wc', spec, [
          { caption: `Winds aloft at ${f0(sc.cruise.altitude)} ft`, rows: [{ id: 'adir', name: 'Wind direction', unit: '°T' }, { id: 'akt', name: 'Wind speed', unit: 'kt' }, { id: 'atemp', name: 'Temperature', unit: '°C' }] },
          { caption: `VFR minimums for your cruise (${f0(sc.cruise.altitude)} ft MSL, day)`, rows: [{ id: 'mvis', name: 'Flight visibility', unit: 'SM' }, { id: 'mbelow', name: 'Below clouds', unit: 'ft' }, { id: 'mabove', name: 'Above clouds', unit: 'ft' }, { id: 'mhoriz', name: 'Horizontal from clouds', unit: 'ft' }] },
          { caption: `${ap[sc.route.to].name} at ${W.eta}`, rows: [{ id: 'ceil', name: 'Ceiling (from the TAF)', type: 'mc', options: spec.fields.find((f) => f.id === 'ceil').options }, { id: 'cat', name: 'Flight category', type: 'mc', options: spec.fields.find((f) => f.id === 'cat').options }] },
          { caption: 'Hazards', rows: [{ id: 'airmet', name: 'The G-AIRMET for turbulence touches', type: 'mc', options: AIRMET }] },
          { caption: 'Decision', rows: [{ id: 'go', name: 'Go or no-go for the flight there', type: 'mc', options: [['go', 'Go'], ['nogo', 'No-go']] }, { id: 'why', name: 'Because', type: 'mc', options: REASONS }] },
        ], s.entries || {}, g)}`, { cls: 'wide' });
    },
  };
  // the go/no-go grading: the spec is built with the student's own minimums, and the reason sees the entries
  function grade() {
    const s = st(), spec = weatherSpec(sc, VFR, ctx.store.minimums());
    return gradeChain(spec, s.entries || {}, ctx.D.tolerances, { entries: s.entries || {} });
  }
  function hzSay() {
    const g = Wx.gairmets?.[0], s = g?.snaps[view.snap]; if (!s) return '';
    return s.area ? `At ${s.valid} the area covers ${view.snap === g.snaps.length - 1 ? 'the whole route' : 'the north end of the route, Sioux Gateway included'}.` : `At ${s.valid} nothing is forecast here. Your arrival at ${W.eta} is before that. Per AIM 7-1-6, assume the turbulence may begin right after ${s.valid}: the flight home at ${sc.mission.returnUtc} is inside it.`;
  }

  // ================================================================ wiring
  const WIRE = {
    reports: () => wireDecoders(),
    cockpit: () => {
      const cv = host.querySelector('#seat'), say = host.querySelector('#seatsay');
      let raf = 0;
      const paint = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const r = drawCockpit(cv, { eyeFt: view.eye, cover: view.cover, baseFt: view.base, visSM: view.vis, haze: view.haze }); say.innerHTML = seatWords(r); host.querySelector('#svside').innerHTML = sideSvg(); }); };
      const sync = () => { host.querySelector('#sv-eye').textContent = `${f0(view.eye)} ft`; host.querySelector('#sv-base').textContent = `${f0(view.base)} ft`; host.querySelector('#sv-vis').textContent = `${view.vis} SM`; host.querySelector('#s-eye').value = view.eye; host.querySelector('#s-base').value = view.base; host.querySelector('#s-vis').value = view.vis; host.querySelectorAll('[data-cov]').forEach((b) => { b.classList.toggle('on', b.dataset.cov === view.cover); b.setAttribute('aria-pressed', b.dataset.cov === view.cover); }); host.querySelectorAll('[data-pre]').forEach((b) => { b.classList.toggle('on', b.dataset.pre === view.preset); b.setAttribute('aria-pressed', b.dataset.pre === view.preset); }); paint(); };
      host.querySelector('#s-eye').addEventListener('input', (e) => { view.eye = +e.target.value; sync(); });
      host.querySelector('#s-base').addEventListener('input', (e) => { view.base = +e.target.value; view.preset = ''; sync(); });
      host.querySelector('#s-vis').addEventListener('input', (e) => { view.vis = +e.target.value; view.preset = ''; sync(); });
      host.querySelectorAll('[data-cov]').forEach((b) => b.addEventListener('click', () => { view.cover = b.dataset.cov; view.preset = ''; sync(); }));
      host.querySelectorAll('[data-eye]').forEach((b) => b.addEventListener('click', () => { view.eye = +b.dataset.eye; sync(); }));
      host.querySelectorAll('[data-pre]').forEach((b) => b.addEventListener('click', () => { const p = PRESETS[b.dataset.pre]; Object.assign(view, { preset: b.dataset.pre, eye: p.eye, cover: p.cover, base: p.base, vis: p.vis, haze: p.haze }); sync(); live.textContent = `${p.label}: ${p.raw}`; }));
      ro = new ResizeObserver(paint); ro.observe(cv);
      sync();
    },
    minimums: () => {
      host.querySelectorAll('[data-mcls]').forEach((b) => b.addEventListener('click', () => { view.mins.cls = b.dataset.mcls; view.mins.band = view.mins.cls === 'G' ? 'low' : 'lo'; draw(); host.querySelector(`[data-mcls="${view.mins.cls}"]`)?.focus(); }));
      host.querySelectorAll('[data-mband]').forEach((b) => b.addEventListener('click', () => { view.mins.band = b.dataset.mband; draw(); host.querySelector(`[data-mband="${view.mins.band}"]`)?.focus(); }));
      host.querySelectorAll('[data-mnight]').forEach((b) => b.addEventListener('click', () => { view.mins.night = b.dataset.mnight === 'true'; draw(); host.querySelector(`[data-mnight="${view.mins.night}"]`)?.focus(); }));
    },
    aloft: () => {
      wireDecoders();
      const r = host.querySelector('#al-alt');
      r.addEventListener('input', () => { view.alt = +r.value; host.querySelector('#al-v').textContent = `${f0(view.alt)} ft`; host.querySelector('.albox').innerHTML = aloftSvg(); });
    },
    hazards: () => {
      wireDecoders();
      const cv = chart = createChart(host.querySelector('#hzchart'), { sc, label: 'FAA sectional chart excerpt, Figure 78, with the route, the G-AIRMET and the PIREP' });
      cv.onview = () => { if (chart === cv) cv.over.innerHTML = hazOverlay(); };
      const A = ap[sc.route.from].chart, B = ap[sc.route.to].chart;
      chart.fit([Math.min(A.x, B.x) - 300, 0, Math.max(A.x, B.x) + 300, A.y + 80]);
      chart.over.innerHTML = hazOverlay();
      host.querySelectorAll('[data-snap]').forEach((b) => b.addEventListener('click', () => {
        view.snap = +b.dataset.snap; chart.over.innerHTML = hazOverlay(); host.querySelector('#hzsay').textContent = hzSay();
        host.querySelectorAll('[data-snap]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      }));
    },
    check: () => {
      const spec = weatherSpec(sc, VFR, ctx.store.minimums());
      const labels = { ceil: Object.fromEntries(spec.fields.find((f) => f.id === 'ceil').options), cat: Object.fromEntries(spec.fields.find((f) => f.id === 'cat').options), airmet: Object.fromEntries(AIRMET), go: { go: 'Go', nogo: 'No-go' }, why: Object.fromEntries(REASONS) };
      wireSheet(host, { n: 3, prefix: 'wc', ctx, grade: () => { const g = grade(); keepAloft(g); return g; }, fmtv: fmtWith(labels), doneText: 'Your weather check is complete. The W of NWKRAFT is done, and the navigation log in Step 5 marks the wind column with your Step 3 answer.', redraw: draw });
    },
  };
  // the interpolated wind flows into the navigation log once it grades right
  function keepAloft(g) {
    const ok = (id) => g.results.find((r) => r.id === id)?.ok, en = st().entries || {};
    if (ok('adir') && ok('akt')) ctx.store.setStep(3, { aloft: { dir: +en.adir, kt: +en.akt, tempC: en.atemp != null && ok('atemp') ? +en.atemp : null } });
  }

  draw();
  window.__plan.weather = { W, view, spec: () => weatherSpec(sc, VFR, ctx.store.minimums()), grade, get chart() { return chart; } };
  return { sub: (s, c) => { ctx = c; const nn = PARTS.includes(s) ? s : 'reports'; if (nn !== sub) { sub = nn; draw(); } }, leave: () => { ro?.disconnect(); delete window.__plan.weather; } };
}
