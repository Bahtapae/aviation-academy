// Step 5, Navigation log and E6B. Three parts:
//   #/5/wind   a live wind triangle: drag the wind (or type it), change the true airspeed, watch the crab angle and
//              the groundspeed change on this trip's course
//   #/5/chain  the heading chain TC -> WCA -> TH -> variation -> MH -> deviation -> CH, step by step into the log's
//              columns, worked on the PHAK's own example (so the student's log stays theirs to fill)
//   #/5/log    the paper-style navigation log for this trip, leg by leg, graded cell by cell with carry-forward
//              (navspec.js navlogSpec); the optional E6B (a copy of Section 9's) opens beside it
import * as C from '../calc.js';
import { esc, fmt, lesson, fact, kindTag, verifyNote, results, tabs, lessonUrl, reduced } from '../ui.js';
import { hintLadder, wireHints, costSpan, fillCost } from '../hints.js';
import { gl } from '../glossary.js';
import { gradeChain, num } from '../grade.js';
import { navLegs } from '../expect.js';
import { navlogSpec } from '../navspec.js';
import { createE6B } from '../e6b.js';

const PARTS = ['wind', 'chain', 'log'];
const NAMES = { wind: 'Wind triangle', chain: 'Heading chain', log: 'Navigation log' };
const f0 = (x) => fmt(x, 0), f1 = (x) => fmt(x, 1);
const D2R = Math.PI / 180;

export function render(host, ctx) {
  const sc = ctx.D.scenario, ac = ctx.D.aircraft, L = navLegs(sc, ac), n = L.n, cr = sc.cruise;
  let sub = PARTS.includes(ctx.sub) ? ctx.sub : 'wind', e6 = null;
  const st = () => ctx.store.step(5);
  const tri = { tc: Math.round(n.tc), tas: Math.round(n.tas), wd: cr.wind.dir, ws: cr.wind.kt };
  host.innerHTML = `<div class="page navlog">
    <p class="kicker">Step 5 of 10</p><h2 class="step">Navigation log and E6B</h2>
    <p class="lede">The course on the chart is where you want to go over the ground. The wind decides which way to point the nose and how fast you cover the ground; the compass decides what number you fly. Then distance, time and fuel, leg by leg, on the same log a pilot fills in on paper.</p>
    <div id="ntabs"></div><div id="npart"></div><div id="nnext"></div><p class="sr" aria-live="polite" id="nlive"></p></div>`;
  const live = host.querySelector('#nlive');
  let slid = false;
  function draw() {
    const s = st();
    host.querySelector('#ntabs').innerHTML = tabs(5, PARTS.map((id) => ({ id, label: NAMES[id], done: id === 'wind' ? !!s.windSeen : id === 'chain' ? !!s.chainSeen : !!s.graded })), sub);
    host.querySelector('#npart').innerHTML = PANEL[sub]();
    const i = PARTS.indexOf(sub);
    host.querySelector('#nnext').innerHTML = `<div class="next">${i > 0 ? `<a class="btn ghost" href="#/5/${PARTS[i - 1]}">‹ ${NAMES[PARTS[i - 1]]}</a>` : '<a class="btn ghost" href="#/4">‹ Step 4</a>'}${i < 2 ? `<a class="btn" href="#/5/${PARTS[i + 1]}">${NAMES[PARTS[i + 1]]} ›</a>` : '<a class="btn" href="#/6">Step 6: Performance ›</a>'}</div>`;
    WIRE[sub]?.();
    // the log slides in, row by row, the first time it opens on this visit (no motion under reduced motion: CSS)
    if (sub === 'log' && !slid) { host.querySelector('.nlwrap')?.classList.add('nlin'); slid = true; }
    if (sub === 'wind' && !s.windSeen) ctx.store.setStep(5, { windSeen: Date.now() });
    if (sub === 'chain' && !s.chainSeen) ctx.store.setStep(5, { chainSeen: Date.now() });
  }

  // ---------------------------------------------------------------- the wind triangle
  // the wind triangle to scale (north up), a close-up of its tip where the wind vector is big enough to see, and the
  // wind dial (drag the dot: its angle is where the wind blows FROM, its distance from the centre the speed)
  // two layouts: side by side, or (narrow, a phone) the dial under the triangle so the words stay readable
  const LAY = { wide: { O: { x: 190, y: 330 }, IN: { x: 292, y: 8, w: 176, h: 162 }, D: { x: 520, y: 262 }, vb: [610, 382] },
    narrow: { O: { x: 135, y: 330 }, IN: { x: 178, y: 8, w: 156, h: 150 }, D: { x: 170, y: 466 }, vb: [340, 586] } };
  const DIAL = { x: 520, y: 262, k: 1.9 };
  function triSvg() {
    const r = C.windTriangle({ tc: tri.tc, tas: tri.tas, wd: tri.wd, ws: tri.ws });
    const lay = (host.querySelector('#wt')?.clientWidth || 600) < 520 ? LAY.narrow : LAY.wide; Object.assign(DIAL, lay.D);
    const O = lay.O, k = 1.6, M = 6, IN = lay.IN;   // k: px per knot; M: close-up power
    const v = (deg, len) => ({ x: Math.sin(deg * D2R) * len * k, y: -Math.cos(deg * D2R) * len * k });
    const P = (p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`, ln = (a, b, cls, m = '') => `<line class="${cls}" x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" ${m ? `marker-end="url(#ah-${m})"` : ''}/>`;
    const cl = v(tri.tc, 195), CE = { x: O.x + cl.x, y: O.y + cl.y };
    let h = ln({ x: O.x - cl.x * 0.06, y: O.y - cl.y * 0.06 }, CE, 'wt-course') + `<text class="wt-l c" x="${(CE.x - 6).toFixed(1)}" y="${(CE.y - 6).toFixed(1)}" text-anchor="middle">course ${C.hdg3(tri.tc)}°</text>`;
    h += `<circle class="wt-o" cx="${O.x}" cy="${O.y}" r="3.5"/>`;
    if (r) {
      const hv = v(r.th, tri.tas), H = { x: O.x + hv.x, y: O.y + hv.y }, wv = v(tri.wd + 180, tri.ws), G = { x: H.x + wv.x, y: H.y + wv.y };
      h += ln(O, H, 'wt-h', 'h') + ln(H, G, 'wt-w', 'w') + ln(O, G, 'wt-g', 'g');
      const mh = { x: (O.x + H.x) / 2, y: (O.y + H.y) / 2 }, mg = { x: (O.x + G.x) / 2, y: (O.y + G.y) / 2 };
      h += `<text class="wt-l h" text-anchor="end"><tspan x="${(Math.min(mh.x, mg.x) - 10).toFixed(1)}" y="${(mh.y - 8).toFixed(1)}">heading ${C.hdg3(r.th)}°</tspan><tspan x="${(Math.min(mh.x, mg.x) - 10).toFixed(1)}" dy="15">TAS ${f0(tri.tas)} kt</tspan></text>`;
      h += `<text class="wt-l g"><tspan x="${(Math.max(mh.x, mg.x) + 10).toFixed(1)}" y="${(mg.y + 26).toFixed(1)}">track ${C.hdg3(tri.tc)}°</tspan><tspan x="${(Math.max(mh.x, mg.x) + 10).toFixed(1)}" dy="15">GS ${f0(r.gs)} kt</tspan></text>`;
      // the close-up: the box it shows in the drawing, the callout lines, then the tip at M times the size
      const mid = { x: (H.x + G.x) / 2, y: (H.y + G.y) / 2 }, half = { x: IN.w / M / 2, y: IN.h / M / 2 }, c = { x: IN.x + IN.w / 2, y: IN.y + IN.h / 2 };
      const Z = (p) => ({ x: c.x + (p.x - mid.x) * M, y: c.y + (p.y - mid.y) * M });
      h += `<rect class="wt-zsrc" x="${(mid.x - half.x).toFixed(1)}" y="${(mid.y - half.y).toFixed(1)}" width="${(half.x * 2).toFixed(1)}" height="${(half.y * 2).toFixed(1)}"/>`;
      h += ln({ x: mid.x + half.x, y: mid.y - half.y }, { x: IN.x, y: IN.y }, 'wt-zl') + ln({ x: mid.x + half.x, y: mid.y + half.y }, { x: IN.x, y: IN.y + IN.h }, 'wt-zl');
      const zO = Z(O), zH = Z(H), zG = Z(G), zC = Z(CE);
      h += `<g class="wt-in"><rect class="wt-inbg" x="${IN.x}" y="${IN.y}" width="${IN.w}" height="${IN.h}" rx="8"/><g clip-path="url(#wtclip)">${ln(zO, zC, 'wt-course')}${ln(zO, zH, 'wt-h', 'h')}${ln(zH, zG, 'wt-w', 'w')}${ln(zO, zG, 'wt-g', 'g')}
        <text class="wt-l w" x="${((zH.x + zG.x) / 2 + (zG.y > zH.y ? 8 : -8)).toFixed(1)}" y="${((zH.y + zG.y) / 2 - 6).toFixed(1)}" text-anchor="${zG.x >= zH.x ? 'start' : 'end'}">wind ${f0(tri.ws)} kt</text></g>
        <text class="wt-l z" x="${IN.x + 8}" y="${IN.y + IN.h - 8}">close-up ×${M}</text></g>`;
      h += `<defs><clipPath id="wtclip"><rect x="${IN.x}" y="${IN.y}" width="${IN.w}" height="${IN.h}" rx="8"/></clipPath></defs>`;
    }
    const D = DIAL, dk = D.k, wp = { x: D.x + Math.sin(tri.wd * D2R) * tri.ws * dk, y: D.y - Math.cos(tri.wd * D2R) * tri.ws * dk };
    h += `<g class="wt-dial"><circle class="wt-dr" cx="${D.x}" cy="${D.y}" r="${40 * dk}"/>${[10, 20, 30].map((s) => `<circle class="wt-dr2" cx="${D.x}" cy="${D.y}" r="${s * dk}"/>`).join('')}${['N', 'E', 'S', 'W'].map((c, i) => `<text class="wt-l d" x="${(D.x + Math.sin(i * 90 * D2R) * (40 * dk + 10)).toFixed(1)}" y="${(D.y - Math.cos(i * 90 * D2R) * (40 * dk + 10) + 4).toFixed(1)}" text-anchor="middle">${c}</text>`).join('')}
      <line class="wt-wd" x1="${wp.x.toFixed(1)}" y1="${wp.y.toFixed(1)}" x2="${D.x}" y2="${D.y}" marker-end="url(#ah-w)"/><circle class="wt-knob" cx="${wp.x.toFixed(1)}" cy="${wp.y.toFixed(1)}" r="11" data-knob tabindex="0" role="slider" aria-label="Wind: drag, or arrow keys (left and right turn it, up and down change its speed)" aria-valuetext="from ${C.hdg3(tri.wd)} degrees at ${tri.ws} knots"/>
      <text class="wt-l d" x="${D.x}" y="${D.y + 40 * dk + 32}" text-anchor="middle">wind from ${C.hdg3(tri.wd)}° at ${tri.ws} kt</text></g>`;
    return `<svg viewBox="0 0 ${lay.vb[0]} ${lay.vb[1]}" class="wtri" role="img" aria-label="Wind triangle, north up: course ${C.hdg3(tri.tc)}, true airspeed ${tri.tas}, wind from ${C.hdg3(tri.wd)} at ${tri.ws}${r ? `: heading ${C.hdg3(r.th)}, groundspeed ${f0(r.gs)}` : ': the wind is stronger than the airspeed'}">
      <defs>${['h', 'w', 'g'].map((x) => `<marker id="ah-${x}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ah-${x}"/></marker>`).join('')}</defs>${h}</svg>`;
  }
  function triRead() {
    const r = C.windTriangle({ tc: tri.tc, tas: tri.tas, wd: tri.wd, ws: tri.ws }), comp = C.windComponents({ rwyHdg: tri.tc, wd: tri.wd, ws: tri.ws });
    if (!r) return '<p class="no">The crosswind is stronger than the airspeed: no heading holds this course.</p>';
    return `<dl class="wtread"><div><dt>${gl('wca', 'Wind correction')}</dt><dd>${r.wca < 0 ? '−' : '+'}${f1(Math.abs(r.wca))}° <small>${Math.abs(r.wca) < 0.05 ? 'none' : r.wca < 0 ? 'left' : 'right'}</small></dd></div><div><dt>${gl('th', 'True heading')}</dt><dd>${C.hdg3(r.th)}°</dd></div><div><dt>${gl('gs', 'Groundspeed')}</dt><dd>${f0(r.gs)} kt</dd></div><div><dt>Headwind part</dt><dd>${f0(comp.headwind)} kt</dd></div><div><dt>Crosswind part</dt><dd>${f0(comp.crossAbs)} kt <small>from the ${comp.from}</small></dd></div></dl>`;
  }

  // ---------------------------------------------------------------- the heading chain (PHAK 16-20's worked example)
  const EX = [
    { k: 'TC', v: '031°', why: 'True course, measured on the chart against a meridian.' },
    { k: 'WCA', v: '−3°', why: 'Wind 360° at 10 knots, from the left of the course: turn 3° left into it.' },
    { k: 'TH', v: '028°', why: 'True heading = TC + WCA = 031 − 3.' },
    { k: 'Var', v: '7°E', why: 'From the isogonic line. East is least: subtract it.' },
    { k: 'MH', v: '021°', why: 'Magnetic heading = TH − east variation = 028 − 7.' },
    { k: 'Dev', v: '+2°', why: 'The deviation card for this heading says add 2.' },
    { k: 'CH', v: '023°', why: 'Compass heading = MH + deviation = 021 + 2. This is the number you fly.' },
  ];

  // ---------------------------------------------------------------- the paper log
  const legs = L.rows, ent = () => st().entries || {};
  function cell(id, g, extra = '') {
    const r = g?.results.find((x) => x.id === id), v = ent()[id] ?? '', cls = r ? (r.ok ? (r.carried ? 'ok carried' : 'ok') : 'no') : '';
    const title = r ? (r.ok ? (r.carried ? 'Right from your own earlier numbers' : 'Right') : `Expected ${fmtExp(r)}`) : '';
    return `<td class="in ${cls}"><input name="${id}" value="${esc(v)}" inputmode="decimal" autocomplete="off" aria-label="${esc(labelOf(id))}" ${title ? `title="${esc(title)}"` : ''} ${extra}>${r ? `<span class="mk" aria-hidden="true">${r.ok ? '✓' : '✗'}</span>` : ''}</td>`;
  }
  const spec = navlogSpec(sc, ac), labelOf = (id) => spec.fields.find((x) => x.id === id)?.label || id;
  const fmtExp = (r) => (Number.isFinite(r.expected) ? (Math.abs(r.expected) < 100 ? f1(r.expected) : f0(r.expected)) : String(r.expected));
  // the wind column: the forecast wind at the cruise altitude, which the student works out in Step 3
  function windCell() {
    const a = ctx.store.step(3).aloft, w = `${C.hdg3(cr.wind.dir)}/${cr.wind.kt}`;
    return a ? `${w} <small class="from3" title="Your Step 3 answer was ${C.hdg3(a.dir)}° at ${a.kt} kt, within the tolerance of this wind">✓ Step 3</small>` : `${w} <small><a href="#/3/aloft">from Step 3</a></small>`;
  }
  function logTable(g) {
    const giv = (t, cls = '') => `<td class="giv ${cls}">${t}</td>`, ditto = '<td class="dit" aria-label="same as above">〃</td>';
    const head = `<thead><tr><th scope="col" class="cp">Check point</th><th scope="col" data-spot="col-tc">Course<br><small>TC</small></th><th scope="col">Alt</th><th scope="col">Wind<br><small>dir/kt</small></th><th scope="col">TAS</th><th scope="col">WCA<br><small>±</small></th><th scope="col">TH</th><th scope="col">Var<br><small>±</small></th><th scope="col">MH</th><th scope="col">Dev<br><small>±</small></th><th scope="col">CH</th><th scope="col" data-spot="leg-dist">Dist<br><small>NM</small></th><th scope="col">GS<br><small>kt</small></th><th scope="col" data-spot="leg-time">Time<br><small>min</small></th><th scope="col" data-spot="leg-fuel">Fuel<br><small>gal</small></th></tr></thead>`;
    let rows = `<tr class="dep"><th scope="row" class="cp">${esc(sc.airports[sc.route.from].name)} <small>departure</small></th>${'<td></td>'.repeat(14)}</tr>`;
    rows += `<tr class="climb" data-spot="climb"><th scope="row" class="cp">Climb allowance <small>scenario: 5 min</small></th>${'<td></td>'.repeat(11)}<td></td>${giv(L.climbMin)}${cell('cf', g)}</tr>`;
    legs.forEach((l, i) => {
      rows += `<tr><th scope="row" class="cp">${esc(l.toName)}${Math.abs(l.cross) > 0.5 ? ' <small>abeam</small>' : ''}</th>${i === 0 ? cell('tc', g) + giv(f0(cr.altitude)) + giv(windCell()) + giv(f0(n.tas)) + cell('wca', g) + cell('th', g) + giv('−3 <small>(3°E)</small>') + cell('mh', g) + giv('0') + cell('ch', g) : ditto.repeat(10)}${cell('d_' + l.to, g)}${i === 0 ? cell('gs', g) : ditto}${cell('t_' + l.to, g)}${cell('f_' + l.to, g)}</tr>`;
    });
    rows += `<tr class="tot" data-spot="totals"><th scope="row" class="cp">Totals</th>${'<td></td>'.repeat(10)}${cell('totNM', g)}<td></td>${cell('totMin', g)}${cell('totGal', g)}</tr>`;
    return `<div class="nlwrap" tabindex="0" role="region" aria-label="Navigation log, scrolls sideways"><table class="nl"><caption>VFR navigation log · ${esc(sc.airports[sc.route.from].id)} to ${esc(sc.airports[sc.route.to].id)} · ${esc(sc.mission.date)} · <span class="tonly">Training only</span></caption>${head}<tbody>${rows}</tbody></table></div>`;
  }

  const PANEL = {
    wind: () => lesson('nav-wind', `<p>${fact('wind-triangle', { short: true })} <span class="cite">PHAK 16-13 to 16-15</span></p>
      <div class="wtgrid"><div class="paper wtpaper" id="wt">${triSvg()}</div>
        <div class="wtside"><div id="wtread" aria-live="polite">${triRead()}</div>
          <label class="sl">${gl('tas', 'True airspeed')} <b id="tasv">${tri.tas} kt</b><input type="range" min="80" max="180" step="1" value="${tri.tas}" id="tas"></label>
          <div class="row wtin"><label>Wind from <input id="wd" inputmode="numeric" value="${C.hdg3(tri.wd)}" size="3">°</label><label>at <input id="ws" inputmode="numeric" value="${tri.ws}" size="2"> kt</label></div>
          <button type="button" class="linkish" data-act="plan">Back to this trip: ${C.hdg3(cr.wind.dir)}° at ${cr.wind.kt} kt, TAS ${f0(n.tas)}</button>
          <p class="small">${fact('scenario-winds', { short: true })}</p></div></div>
      <p data-spot="wca-sign">${fact('wca-def', { short: true })} <span class="cite">PHAK Glossary, 16-16</span></p>
      <p data-spot="gs-head" class="small">${kindTag('guidance')} The wind’s part along the course changes the ${gl('gs', 'groundspeed')}: from ahead it slows you over the ground, from behind it speeds you up. Its part across the course is what the ${gl('wca', 'crab angle')} cancels. <span class="cite">PHAK 16-13 to 16-15</span></p>`),
    chain: () => {
      const s = st();
      return lesson('nav-chain', `<p>${fact('heading-formula', { short: true })} <span class="cite">PHAK 16-20</span></p>
        <p class="small" data-spot="chain-order">${kindTag('guidance')} The order matters: the wind first (true course to ${gl('th', 'true heading')}), then the earth’s magnetism (${gl('variation')}), then the airplane’s own (${gl('deviation')}).</p>
        <div class="chain" id="chain" data-n="${reduced() ? EX.length : 0}">
          <p class="chain-h">The PHAK’s worked example, step by step into the log’s columns <span class="cite">PHAK 16-20</span></p>
          <table class="nl mini"><thead><tr>${EX.map((x) => `<th scope="col">${x.k}</th>`).join('')}</tr></thead><tbody><tr>${EX.map((x, i) => `<td data-i="${i}"><span class="v">${x.v}</span></td>`).join('')}</tr></tbody></table>
          <p class="chain-why" id="chainwhy" aria-live="polite"></p>
          <div class="row"><button type="button" class="btn sm" data-act="step">Next step</button><button type="button" class="btn ghost sm" data-act="play">Play it all</button><button type="button" class="linkish" data-act="reset">Start over</button></div>
          ${verifyNote(ctx.D.sources.facts['phak-chain-example'].verify)}
        </div>
        <p class="small" data-spot="chain-th">${kindTag('guidance')} TH = TC + WCA, with the WCA’s sign: wind from the right, a plus WCA (turn right); from the left, a minus (turn left).</p>`)
        + lesson('nav-variation', `<p>${fact('variation-def', { short: true })} <span class="cite">PHAK 16-6</span></p>
        <div class="eastleast" data-spot="east-least"><p class="big">East is least, west is best</p><p>${fact('east-least', { short: true })} <span class="cite">PHAK 16-8</span></p>
          <p class="small">On this trip the ${gl('isogonic', 'isogonic line')} reads 3°E: ${gl('mh', 'magnetic heading')} = true heading − 3.</p></div>`)
        + lesson('nav-deviation', `<p>${fact('deviation-def', { short: true })} <span class="cite">PHAK 16-8</span></p>
        <p class="small" data-spot="dev-card">${fact('scenario-deviation', { short: true })} So on this trip the ${gl('ch', 'compass heading')} equals the magnetic heading.</p>`);
    },
    log: () => {
      const s = st(), g = s.graded ? grade() : null;
      return lesson('nav-time', `<p>${fact('time-speed-distance', { short: true })} <span class="cite">PHAK 16-12</span></p>
        <ul class="small fl"><li data-spot="leg-dist"><b>Distance</b> on each row is from the checkpoint before it, not from Tekamah (Step 4 measured those).</li><li data-spot="leg-time"><b>Time</b> = distance ÷ groundspeed × 60, in minutes.</li><li data-spot="leg-fuel"><b>Fuel</b> = time ÷ 60 × ${f1(n.gph)} gallons per hour.</li><li data-spot="climb"><b>Climb.</b> ${fact('scenario-taxi-climb', { short: true })} <span class="cite">PHAK 16-21</span></li></ul>
        <p class="small">Cruise numbers: ${f0(cr.altitude)} ft, wind ${C.hdg3(cr.wind.dir)}° at ${cr.wind.kt} kt, true airspeed ${f0(n.tas)} kt and ${f1(n.gph)} gallons per hour from the sample aircraft’s cruise table. ${verifyNote(ctx.D.sources.facts['akts-cruise'].verify)}</p>`)
        + lesson('nav-log', `<p>${fact('navlog-form', { short: true })} <span class="cite">PHAK 16-20, 16-21</span></p>
        <p class="small">Fill the white boxes. Grey boxes are given. On a straight course the course and headings stay the same from row to row, so a paper log carries them down with ditto marks (〃). Round the way you would on paper; the tolerances are ±2° for headings, ±1 NM, ±1 minute, ±0.5 gallon and ±2 knots.</p>
        <form id="nlform" novalidate>${logTable(g)}
          <div class="row"><button type="submit" class="btn">Check my log</button><button type="button" class="btn ghost" data-act="e6b" aria-pressed="${!!e6?.isOpen}">E6B</button><button type="button" class="linkish" data-act="clear">Clear my log</button></div></form>
        <div class="e6host" id="e6host"></div>
        ${hintLadder(5)}
        <div id="nlres" aria-live="polite">${g ? resHtml(g) : ''}</div>`)
        + lesson('nav-e6b', `<p>${fact('flight-computer', { short: true })} <span class="cite">PHAK 16-11, 16-12</span> ${gl('e6b', 'The E6B')} button above opens one with both sides: the wind side and the calculator side. It is optional: many flight schools teach it, others use an electronic computer or the formulas.</p>
        <p class="small">${fact('tas-rule', { short: true })} <span class="cite">PHAK 8-9</span></p>`, { cls: 'e6lesson' });
    },
  };
  function grade() { return gradeChain(spec, ent(), ctx.D.tolerances, {}); }
  function resHtml(g) {
    const unit = (r) => ({ course: '°', heading: '°', distance: ' NM', time: ' min', fuel: ' gal', speed: ' kt' }[spec.fields.find((x) => x.id === r.id)?.kind] || '');
    const fv = (v, r) => (v === '' || v == null ? '' : Number.isFinite(+v) ? (Math.abs(+v) < 100 ? f1(+v) : f0(+v)) + unit(r) : String(v));
    const wrong = { results: g.results.filter((r) => !r.ok) };
    return `<p class="score">${g.score.right} of ${g.score.total} cells right${g.results.some((r) => r.carried) ? ` (${g.results.filter((r) => r.carried).length} right from your own earlier numbers)` : ''}${costSpan(5, g.score.right, g.score.total)}</p>${wrong.results.length ? results(wrong, fv) : '<p class="ok">Every cell checks out.</p>'}`;
  }

  // ---------------------------------------------------------------- wiring
  const WIRE = {
    wind: () => {
      const wt = host.querySelector('#wt'), upd = () => { wt.innerHTML = triSvg(); host.querySelector('#wtread').innerHTML = triRead(); bindKnob(); };
      const tas = host.querySelector('#tas'), wd = host.querySelector('#wd'), ws = host.querySelector('#ws');
      tas.addEventListener('input', () => { tri.tas = +tas.value; host.querySelector('#tasv').textContent = tri.tas + ' kt'; upd(); });
      wd.addEventListener('change', () => { const v = num(wd.value); if (Number.isFinite(v)) { tri.wd = C.norm360(v); upd(); } });
      ws.addEventListener('change', () => { const v = num(ws.value); if (Number.isFinite(v) && v >= 0 && v <= 40) { tri.ws = v; upd(); } });
      host.querySelector('[data-act="plan"]').addEventListener('click', () => { Object.assign(tri, { tas: Math.round(n.tas), wd: cr.wind.dir, ws: cr.wind.kt }); tas.value = tri.tas; host.querySelector('#tasv').textContent = tri.tas + ' kt'; wd.value = C.hdg3(tri.wd); ws.value = tri.ws; upd(); });
      function bindKnob() {
        const knob = wt.querySelector('[data-knob]'); if (!knob) return;
        // the drawing is redrawn on every move: always measure against the one on the page now
        const set = (ev) => { const svg = wt.querySelector('svg'), pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse()), dx = p.x - DIAL.x, dy = p.y - DIAL.y; tri.wd = Math.round(C.norm360(Math.atan2(dx, -dy) / D2R)); tri.ws = Math.round(Math.min(40, Math.hypot(dx, dy) / DIAL.k)); wd.value = C.hdg3(tri.wd); ws.value = tri.ws; upd(); wt.querySelector('[data-knob]').focus({ preventScroll: true }); };
        knob.addEventListener('pointerdown', (ev) => { ev.preventDefault(); const mv = (e2) => set(e2), up2 = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up2); }; addEventListener('pointermove', mv); addEventListener('pointerup', up2); });
        knob.addEventListener('keydown', (ev) => { const d = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[ev.key]; if (!d) return; ev.preventDefault(); tri.wd = C.norm360(tri.wd + d[0]); tri.ws = Math.max(0, Math.min(40, tri.ws + d[1])); wd.value = C.hdg3(tri.wd); ws.value = tri.ws; upd(); wt.querySelector('[data-knob]').focus({ preventScroll: true }); live.textContent = `Wind from ${C.hdg3(tri.wd)} at ${tri.ws} knots.`; });
      }
      upd();   // the first drawing could not know the box's width: draw it again for the right layout
    },
    chain: () => {
      const box = host.querySelector('#chain'), why = host.querySelector('#chainwhy');
      let i = +box.dataset.n, timer = 0;
      const show = () => { box.querySelectorAll('td[data-i]').forEach((td) => td.classList.toggle('in', +td.dataset.i < i)); why.textContent = i ? `${EX[i - 1].k} ${EX[i - 1].v}: ${EX[i - 1].why}` : 'Press Next step to fill the first column.'; };
      host.querySelector('[data-act="step"]').addEventListener('click', () => { i = Math.min(EX.length, i + 1); show(); });
      host.querySelector('[data-act="play"]').addEventListener('click', () => { clearInterval(timer); if (reduced()) { i = EX.length; show(); return; } i = 0; show(); timer = setInterval(() => { i++; show(); if (i >= EX.length) clearInterval(timer); }, 1100); });
      host.querySelector('[data-act="reset"]').addEventListener('click', () => { clearInterval(timer); i = 0; show(); });
      show();
    },
    log: () => {
      const form = host.querySelector('#nlform');
      wireHints(host, 5, ctx);
      form.addEventListener('input', (e) => { if (e.target.name) { const en = { ...ent(), [e.target.name]: e.target.value.trim() }; ctx.store.setStep(5, { entries: en }); } });
      form.addEventListener('submit', (e) => {
        e.preventDefault(); const g = grade(); ctx.store.setStep(5, { graded: Date.now(), score: g.score });
        if (!st().done) ctx.done({ doneAt: Date.now() });
        const keep = e6?.isOpen; draw(); if (keep) openE6();
        const sc2 = host.querySelector('#nlres .score'); if (sc2) { sc2.tabIndex = -1; sc2.focus(); }
      });
      host.querySelector('[data-act="clear"]').addEventListener('click', () => { ctx.store.setStep(5, { entries: {}, graded: false }); draw(); });
      host.querySelector('[data-act="e6b"]').addEventListener('click', () => { if (e6?.isOpen) { e6.close(); host.querySelector('[data-act="e6b"]').setAttribute('aria-pressed', 'false'); } else openE6(); });
    },
  };
  function openE6() {
    const h = host.querySelector('#e6host'); if (!h) return;
    e6 = createE6B(h, { live, onChange: (s) => { if (!s.open) host.querySelector('[data-act="e6b"]')?.setAttribute('aria-pressed', 'false'); } });
    e6.open({ face: 'wind' }); host.querySelector('[data-act="e6b"]').setAttribute('aria-pressed', 'true');
  }
  draw();
  window.__plan.navlog = { spec, grade, tri, openE6, get e6() { return e6; } };
  return { sub: (s, c) => { ctx = c; const nn = PARTS.includes(s) ? s : 'wind'; if (nn !== sub) { sub = nn; draw(); } }, leave: () => { delete window.__plan.navlog; } };
}
