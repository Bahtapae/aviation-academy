// Step 4, Route on the sectional. The FAA's Figure 78 as a pan-and-zoom chart beside four parts:
//   #/4/draw         draw the course line, then measure true course and distance with the plotter (graded)
//   #/4/checkpoints  pick checkpoints from what the chart shows, with the PHAK's guidance (graded)
//   #/4/airspace     the airspace along the line lights up with what each part asks of you
//   #/4/altitude     the side view (ground, obstacles, MEFs, Class D) and the cruising altitude picker (graded)
// The chart and the plotter stay put while the parts change. Every number comes from the scenario file and the
// engine (expect.js routeGeo / altitudeChecks); the answers are graded by navspec.js routeSpec.
import * as C from '../calc.js';
import { esc, fmt, lesson, fact, kindTag, factCites, verifyNote, results, tabs, lessonUrl, lessonTitle, reduced } from '../ui.js';
import { hintLadder, wireHints, costSpan, fillCost } from '../hints.js';
import { gl } from '../glossary.js';
import { gradeChain } from '../grade.js';
import { routeGeo, altitudeChecks } from '../expect.js';
import { routeSpec } from '../navspec.js';
import { createChart } from '../chartview.js';
import { createPlotter } from '../plotter.js';

const PARTS = ['draw', 'checkpoints', 'airspace', 'altitude'];
const NAMES = { draw: 'Draw and measure', checkpoints: 'Checkpoints', airspace: 'Airspace', altitude: 'Side view and altitude' };
const f0 = (x) => fmt(x, 0), f1 = (x) => fmt(x, 1);

export function render(host, ctx) {
  const sc = ctx.D.scenario, G = routeGeo(sc), A = sc.airports[sc.route.from], B = sc.airports[sc.route.to], pl = sc.route.plotter;
  let sub = PARTS.includes(ctx.sub) ? ctx.sub : 'draw';
  const st = () => ctx.store.step(4);
  // the chart takes the whole height on the left; the title, the parts and the lessons scroll on the right
  // (on a phone: title, tabs, then the chart, then the part)
  host.innerHTML = `<div class="page route wide">
    <div class="rgrid"><div class="rchart" id="rchart"></div>
      <div class="rside"><p class="kicker">Step 4 of 10</p><h2 class="step">Route on the sectional</h2>
        <p class="lede">Draw the line from ${esc(A.name)} to ${esc(B.name)} on the FAA’s chart, measure it the way you would on paper, choose what you will look for out the window, see what airspace the line crosses, and pick an altitude that keeps you legal and clear of everything below.</p>
        <div id="rtabs"></div><div class="rpanel" id="rpanel"></div><div id="rnext"></div></div></div>
    <p class="sr" aria-live="polite" id="rlive"></p>
  </div>`;
  const live = host.querySelector('#rlive');
  const cv = createChart(host.querySelector('#rchart'), { sc, label: 'FAA sectional chart excerpt, Figure 78, with your route', onKeyHint: 'The parts beside the chart have buttons for everything you can do on it.' });
  const plotter = createPlotter(cv, { pxPerNM: pl.pxPerNM, north: pl.north, live });
  const ui = { mode: null, hover: null, start: null };   // mode 'draw': picking the course line's two ends

  // ---------------------------------------------------------------- the chart's overlays
  const north = { x: Math.sin(pl.north * Math.PI / 180), y: -Math.cos(pl.north * Math.PI / 180) };
  function meridians() {
    if (!st().noHelp) {
      let h = '';
      const ymid = A.chart.y + (B.chart.y - A.chart.y) * 0.62;   // labels beside the course, a little north of its middle
      const roomy = 141 * cv.k > 70;   // the helpers are about 141 chart px apart: label each only when there is room
      for (let m = 5; m <= 30; m += 5) {
        const lon = -(96 + m / 60), p = C.toChart(sc.chart.georef, 42.1, lon), x1 = p.x - north.x * 1500, y1 = p.y - north.y * 1500, x2 = p.x + north.x * 1500, y2 = p.y + north.y * 1500;
        h += `<line class="ov-mer" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/><text class="ov-merl" x="${(p.x + north.x * ((p.y - ymid) / -north.y) + 5 * S()).toFixed(1)}" y="${ymid.toFixed(1)}" font-size="${(11.5 * S()).toFixed(1)}" stroke-width="${(3 * S()).toFixed(1)}">${roomy || m === 15 ? `96°${String(m).padStart(2, '0')}′W` : ''}</text>`;
      }
      cv.grid.innerHTML = h;
    } else cv.grid.innerHTML = '';
  }
  // markers keep the same size on screen at any zoom: S() is chart pixels per screen pixel
  const S = () => 1 / cv.k;
  const line = (a, b, cls, extra = '') => `<line class="${cls}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" ${extra}/>`;
  const at = (nmAlong, cross = 0) => { const t = nmAlong / G.distNM, x = A.chart.x + (B.chart.x - A.chart.x) * t, y = A.chart.y + (B.chart.y - A.chart.y) * t, len = Math.hypot(B.chart.x - A.chart.x, B.chart.y - A.chart.y), nx = -(B.chart.y - A.chart.y) / len, ny = (B.chart.x - A.chart.x) / len; return { x: x - nx * cross * pl.pxPerNM, y: y - ny * cross * pl.pxPerNM }; };
  function overlays() {
    const s = st(), drawn = !!s.drawn;
    let h = '';
    // the airports: big round targets for drawing the line
    for (const a of [A, B, sc.airports[sc.route.alternate]]) h += `<circle class="ov-apt${ui.mode === 'draw' ? ' pick' : ''}${ui.start === a.id ? ' on' : ''}" cx="${a.chart.x}" cy="${a.chart.y}" r="${Math.max(44, 18 * S()).toFixed(1)}" data-apt="${a.id}"/>`;
    if (ui.mode === 'draw' && ui.start && ui.hover) h += line(sc.airports[ui.start].chart, ui.hover, 'ov-rubber');
    if (drawn) {
      if (sub === 'airspace') {
        for (const seg of G.airspace) { const p = at(seg.fromNM), q = at(seg.toNM); h += line(p, q, `ov-seg c-${seg.cls}${seg.floorAGL === 700 ? ' v700' : ''}${ui.seg === seg.id ? ' hot' : ''}`, `data-seg="${seg.id}"`); }
        for (const seg of G.airspace.slice(0, -1)) { const q = at(seg.toNM); h += `<circle class="ov-bnd" cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${(6 * S()).toFixed(1)}"/>`; }
      } else h += line(A.chart, B.chart, 'ov-course');
      const mid = at(G.distNM * 0.47), ang = C.screenAngle(A.chart, B.chart);
      h += `<path class="ov-arrow" d="M0 -10 L7 5 L0 1.5 L-7 5 Z" transform="translate(${mid.x.toFixed(1)} ${mid.y.toFixed(1)}) rotate(${ang.toFixed(2)}) scale(${S().toFixed(3)})"/>`;
      if (sub === 'draw' || sub === 'altitude') for (let n = 10; n < G.distNM; n += 10) { const w = (7 * S()) / pl.pxPerNM; h += line(at(n, w), at(n, -w), 'ov-tick'); }
    }
    if (sub === 'checkpoints') {
      const pick = new Set(s.cps || []);
      G.candidates.forEach((c, i) => { h += `<g class="ov-cand${pick.has(c.id) ? ' on' : ''}${s.cpGraded ? (c.good ? ' good' : ' bad') : ''}" data-cand="${c.id}" transform="translate(${c.chart.x} ${c.chart.y}) scale(${S().toFixed(3)})"><circle r="12"/><text y="4.5">${i + 1}</text></g>`; });
    }
    if (sub === 'altitude') {
      for (const o of G.obstacles) h += `<g class="ov-obs" transform="translate(${o.chart.x} ${o.chart.y}) scale(${S().toFixed(3)})"><circle r="11"/><text y="-15">${f0(o.msl)}</text></g>`;
      for (const m of G.mefs) h += `<rect class="ov-mef" x="${m.chart.x - 46}" y="${m.chart.y - 64}" width="92" height="96" rx="12"/>`;
    }
    cv.over.innerHTML = h;
  }
  meridians(); overlays();

  // ---------------------------------------------------------------- drawing the course line on the chart
  const nearApt = (p) => [A, B, sc.airports[sc.route.alternate]].find((a) => Math.hypot(a.chart.x - p.x, a.chart.y - p.y) < Math.max(70, 24 * S()));
  cv.onclick = (e, p) => {
    if (ui.mode === 'draw') { const a = nearApt(p); if (a) pickEnd(a.id); return; }
    if (sub === 'checkpoints') { const c = G.candidates.find((x) => Math.hypot(x.chart.x - p.x, x.chart.y - p.y) < Math.max(48, 20 * S())); if (c) toggleCp(c.id); }
  };
  // the plotter set its own move handler first (dragging it): keep it, and add the rubber band while drawing
  const plotterMove = cv.onpointermove;
  cv.onpointermove = (e, p) => { if (ui.mode === 'draw' && ui.start) { ui.hover = p; overlays(); return; } plotterMove?.(e, p); };
  function pickEnd(id) {
    const msg = panel.querySelector('#drawmsg');
    if (!ui.start) { if (id !== A.id) { if (msg) msg.textContent = id === B.id ? 'Start at the departure airport, Tekamah, then go to Sioux Gateway.' : `${sc.airports[id].name} is the alternate. Start at Tekamah.`; return; } ui.start = id; if (msg) msg.textContent = 'Now press Sioux Gateway, the destination.'; overlays(); return; }
    if (id !== B.id) { if (msg) msg.textContent = id === A.id ? 'That is where the line starts. End it at Sioux Gateway.' : `${sc.airports[id].name} is the alternate, not the destination. End the line at Sioux Gateway.`; return; }
    ui.mode = null; ui.start = null; ui.hover = null; ctx.store.setStep(4, { drawn: true }); overlays(); drawPanel();
    live.textContent = 'Course line drawn from Tekamah to Sioux Gateway.';
  }

  // ---------------------------------------------------------------- the parts
  const panel = host.querySelector('#rpanel');
  function drawTabs() {
    const s = st(), d = { draw: !!s.measured, checkpoints: !!s.cpGraded, airspace: !!s.airSeen, altitude: !!s.altGraded };
    host.querySelector('#rtabs').innerHTML = tabs(4, PARTS.map((id) => ({ id, label: NAMES[id], done: d[id] })), sub);
    const i = PARTS.indexOf(sub);
    host.querySelector('#rnext').innerHTML = `<div class="next">${i > 0 ? `<a class="btn ghost" href="#/4/${PARTS[i - 1]}">‹ ${NAMES[PARTS[i - 1]]}</a>` : '<a class="btn ghost" href="#/3">‹ Step 3</a>'}${i < 3 ? `<a class="btn" href="#/4/${PARTS[i + 1]}">${NAMES[PARTS[i + 1]]} ›</a>` : '<a class="btn" href="#/5">Step 5: Navigation log ›</a>'}</div>`;
  }
  function drawPanel() {
    panel.innerHTML = PANEL[sub]();
    WIRE[sub]?.();
    drawTabs();
    plotter.show(sub === 'draw' && !!st().plotterOn);
    overlays();
    if (sub === 'airspace' && !st().airSeen) ctx.store.setStep(4, { airSeen: Date.now() });
    checkDone();
  }
  function checkDone() { const s = st(); if (s.measured && s.cpGraded && s.altGraded && !s.done) ctx.done({ doneAt: Date.now() }); }
  const fitFor = () => {
    if (sub === 'checkpoints') cv.fit([640, 900, 1420, 2440]);
    else cv.fitRoute();
  };

  const PANEL = {
    // ---------------------------------------------------------------- 1. draw and measure
    draw: () => {
      const s = st(), e = s.entries || {};
      return lesson('route-draw', `<p>${fact('course-line', { short: true })} <span class="cite">PHAK 16-5</span></p>
        <p class="small" data-spot="reciprocal">${kindTag('guidance')} The way back along the same line is the ${gl('reciprocal')}: the course plus or minus 180°. Point the plotter from Tekamah toward Sioux Gateway, or you will read the way home.</p>
        <div class="drawbox">${s.drawn ? `<p class="ok">✓ Course line drawn: ${esc(A.id)} to ${esc(B.id)}. <button type="button" class="linkish" data-act="redraw">Draw it again</button></p>`
          : ui.mode === 'draw' ? `<p id="drawmsg" role="status">${ui.start ? 'Now press Sioux Gateway, the destination.' : 'Press Tekamah on the chart (bottom), then Sioux Gateway (top). Or use the buttons.'}</p><div class="row"><button type="button" class="btn ghost sm" data-end="${A.id}">Start at ${esc(A.id)}</button><button type="button" class="btn ghost sm" data-end="${B.id}">End at ${esc(B.id)}</button><button type="button" class="linkish" data-act="cancel">Cancel</button></div>`
          : `<button type="button" class="btn" data-act="draw">Draw the course line</button>`}</div>`)
        + lesson('route-plotter', `<p>${fact('plotter', { short: true })} <span class="cite">PHAK 16-12, 16-20</span></p>
        <div class="pltctl"><button type="button" class="btn ${s.plotterOn ? '' : 'ghost'} sm" data-act="plotter" aria-pressed="${!!s.plotterOn}">${s.plotterOn ? 'Hide the plotter' : 'Show the plotter'}</button>
          <label class="chk"><input type="checkbox" data-act="helpers" ${s.noHelp ? '' : 'checked'}> Helper ${gl('meridian', 'meridians')}</label></div>
        <ol class="how">
          <li data-spot="read-course"><b>True course.</b> Lay the ${gl('plotter')} ruler’s left edge on the course line, pointing toward Sioux Gateway. Slide it along the line until the centre hole sits on a meridian. Read the protractor where the meridian’s <b>north</b> end crosses it. ${kindTag('guidance')} <span class="cite">PHAK 16-5: measure at a meridian near the middle of the course.</span></li>
          <li data-spot="read-distance"><b>Distance.</b> Slide the ruler back so its 0 mark sits on Tekamah, edge on the line, and read the <span data-spot="nm-scale">nautical-mile</span> scale at each checkpoint and at Sioux Gateway. A checkpoint off to the side (Lakeport): read where it is abeam, square across from the line.</li>
        </ol>
        <p class="small">Drag the ruler to slide it and the round knob to turn it. With the keyboard: Tab to the plotter, arrows slide it (Shift for small steps), [ and ] turn it one degree (Shift: a tenth).</p>
        <details class="small"><summary>Why helper meridians?</summary><p>${fact('fig78-graticule', { short: true })}</p>${verifyNote(sc.route.plotter.verify)}<p>The plotter’s protractor here is a full circle numbered so the north end of a meridian reads the course straight off. Real plotters use a half circle with two rows of numbers; ${fact('plotter', { short: true }).match(/If you use[^.]*\./)?.[0] || ''}</p></details>
        <div class="row showme"><span class="small">Stuck?</span><button type="button" class="linkish" data-act="show-course">Show me: course</button><button type="button" class="linkish" data-act="show-dist">Show me: distance</button><label class="chk small"><input type="checkbox" data-act="aid" ${ui.aid ? 'checked' : ''}> Reading aid</label></div>
        <p class="aid" id="aid" role="status" aria-live="polite" ${ui.aid ? '' : 'hidden'}></p>
        <form class="meas" id="meas" novalidate>
          <h4>Your measurements</h4>
          <label data-spot="true-course"><span>${gl('tc', 'True course')}</span><input name="tc" inputmode="decimal" value="${esc(e.tc ?? '')}" autocomplete="off"><i>°</i></label>
          ${G.legs.map((l) => `<label><span>${esc(A.id)} to ${esc(l.toName)}${Math.abs(l.cross) > 0.5 ? ' (abeam)' : ''}</span><input name="d_${esc(l.to)}" inputmode="decimal" value="${esc(e['d_' + l.to] ?? '')}" autocomplete="off"><i>NM</i></label>`).join('')}
          <button type="submit" class="btn">Check my measurements</button>
        </form>
        ${hintLadder(4)}
        <div id="measres" aria-live="polite">${s.measured ? resultHtml() : ''}</div>`);
    },
    // ---------------------------------------------------------------- 2. checkpoints
    checkpoints: () => {
      const s = st(), pick = new Set(s.cps || []);
      return lesson('route-checkpoints', `<p>${gl('pilotage', 'Pilotage')} means finding your way by landmarks. ${fact('checkpoints-prominent', { short: true })} <span class="cite">PHAK 16-12</span></p>
        <p data-spot="yellow">${fact('checkpoints-towns', { short: true })} <span class="cite">PHAK 16-18</span></p>
        <p class="small" data-spot="combos">${fact('checkpoints-example', { short: true })} <span class="cite">PHAK 16-18, 16-20</span></p>
        <p class="task"><b>Pick your checkpoints.</b> Seven places are numbered on the chart. Choose the ones you would plan to look for. Zoom in to see how each is drawn.</p>
        <ol class="cands">${G.candidates.map((c, i) => { const g = s.cpGraded ? (pick.has(c.id) ? (c.good ? 'right' : 'wrong') : c.good ? 'missed' : 'skip') : ''; return `<li class="${g}"><button type="button" class="cand" data-cand="${c.id}" aria-pressed="${pick.has(c.id)}"><span class="num">${i + 1}</span><span class="nm">${esc(c.name)}</span><span class="pos">${f1(c.along)} NM from ${esc(A.id)}${Math.abs(c.cross) >= 0.5 ? `, ${f1(Math.abs(c.cross))} NM ${c.cross > 0 ? 'right' : 'left'}` : ', on the line'}</span></button>${s.cpGraded && g !== 'skip' ? `<p class="why"><b>${g === 'right' ? '✓ Good pick.' : g === 'wrong' ? '✗ Not a good checkpoint.' : '○ You left out a good one.'}</b> ${esc(c.why)} <a class="go" href="${lessonUrl('route-checkpoints', c.good ? 'combos' : 'yellow')}">Lesson</a></p>` : ''}</li>`; }).join('')}</ol>
        ${spacing(s.cps || [])}
        <div class="row"><button type="button" class="btn" data-act="cpcheck">Check my checkpoints</button>${s.cpGraded ? `<span class="score">${cpScore()}</span>` : ''}</div>
        ${s.cpGraded ? `<p class="small">The navigation log in Step 5 uses the plan’s three checkpoints: Decatur, Lakeport and Sergeant Bluff.</p>` : ''}
        ${verifyNote(sc.route.candidatesVerify)}`);
    },
    // ---------------------------------------------------------------- 3. airspace
    airspace: () => {
      const AS = ctx.D.airspace.classes, R = (b) => (b ? '<span class="need">Needed</span>' : '<span class="noneed">Not needed</span>');
      return lesson('route-airspace', `<p>${fact('airspace-check', { short: true })} <span class="cite">PHAK 16-18</span></p>
        <div class="astrip" role="img" aria-label="The route from 0 to ${f1(G.distNM)} NM, coloured by airspace">${G.airspace.map((a) => `<span class="c-${a.cls}${a.floorAGL === 700 ? ' v700' : ''}" style="flex:${(a.toNM - a.fromNM).toFixed(2)}" data-seg="${a.id}"></span>`).join('')}</div>
        <div class="astrip-l"><span>${esc(A.id)} 0</span><span>${f1(G.distNM)} NM ${esc(B.id)}</span></div>
        <ol class="segs">${G.airspace.map((a) => { const c = AS[a.cls]; return `<li class="seg" tabindex="0" data-seg="${a.id}"><p class="sh"><span class="cls c-${a.cls}${a.floorAGL === 700 ? ' v700' : ''}">${esc(c.name)}</span> <b>${f1(a.fromNM)} to ${f1(a.toNM)} NM</b></p><p>${esc(a.text)}</p>
          <dl class="req"><div><dt>Radio contact</dt><dd>${R(c.radio)}</dd></div><div><dt>Clearance</dt><dd>${R(c.clearance)}</dd></div><div><dt>${gl('transponder', 'Transponder')}</dt><dd>${R(c.transponder)}</dd></div><div><dt>ADS-B Out</dt><dd>${R(c.adsb)}</dd></div></dl>
          ${a.cls === 'D' ? `<p class="small law" data-spot="class-d">${fact('class-d-radio')}</p><p class="small">${fact('sux-classd-hours', { short: true })}</p>` : a.floorAGL ? `<p class="small">At 4,500 ft you are well above the ${f0(a.floorAGL)} ft floor, in ${gl('class-e', 'Class E')}: ${fact('class-e-vfr', { short: true }).replace(/^<span[^>]*>[^<]*<\/span>\s*/, '')}</p>` : `<p class="small">${fact('class-e-vfr', { short: true })}</p>`}
        </li>`; }).join('')}</ol>
        <details class="small"><summary>All the classes side by side</summary><table class="atab"><thead><tr><th>Class</th><th>Radio</th><th>Clearance</th><th>Transponder</th><th>ADS-B Out</th></tr></thead><tbody>${['B', 'C', 'D', 'E', 'G'].map((k) => `<tr><th>${esc(AS[k].name)}</th>${['radio', 'clearance', 'transponder', 'adsb'].map((x) => `<td>${AS[k][x] ? 'Yes' : 'No'}</td>`).join('')}</tr>`).join('')}</tbody></table>
          <p>${fact('class-b-clearance')}</p><p>${fact('class-c-radio')}</p><p>${fact('transponder-where')}</p><p>${fact('adsb-where')}</p><p>${fact('airspace-symbols')}</p></details>
        ${verifyNote(sc.route.airspaceVerify)}`);
    },
    // ---------------------------------------------------------------- 4. side view and the cruising altitude
    altitude: () => {
      const s = st(), mc = ownMc(), alts = altitudeChecks(sc, mc), cur = alts.find((a) => a.alt === (s.alt ?? null));
      return lesson('route-terrain', `<p>${fact('mef-def', { short: true })} <span class="cite">Chart Users’ Guide p. 12</span></p>
        <figure class="prof">${profile(s.alt ?? sc.cruise.altitude)}<figcaption class="figcap">Side view along the course, ${esc(A.id)} to ${esc(B.id)}. Not to scale across: the course is ${f1(G.distNM)} NM, the heights are in feet. ${esc(sc.route.terrain.note)}</figcaption></figure>
        <p class="small">${fact('fig78-mefs', { short: true })}</p><p class="small">${fact('obstacle-symbols', { short: true })} <span class="cite">Chart Users’ Guide pp. 11-12</span></p>
        <details class="small"><summary>The legal minimum heights</summary><p>${fact('min-safe-alt')}</p><p>${fact('mef-use')}</p></details>`)
        + lesson('route-altitude', `<p data-spot="rule">${fact('vfr-cruise-rule')}</p>
        <p class="small">${fact('altitude-example')}</p>
        <p class="mcline" data-spot="mc">Your ${gl('mc', 'magnetic course')}: ${mcNote(mc)}</p>
        <fieldset class="altpick"><legend>Cruising altitude</legend>${sc.cruise.options.map((a) => `<label class="${s.altGraded ? (a === s.alt ? (cur?.ok ? 'ok' : 'no') : '') : ''}"><input type="radio" name="alt" value="${a}" ${s.alt === a ? 'checked' : ''}><span>${f0(a)} ft</span></label>`).join('')}</fieldset>
        <div id="altchk" aria-live="polite">${cur ? altChecks(cur, mc) : '<p class="small">Pick an altitude to see the checks.</p>'}</div>
        <fieldset class="reasons"><legend>Why that altitude?</legend>${reasons(mc).map((r) => `<label><input type="radio" name="why" value="${r.id}" ${s.reason === r.id ? 'checked' : ''}><span>${esc(r.text)}</span></label>`).join('')}</fieldset>
        <div class="row"><button type="button" class="btn" data-act="altcheck">Check my altitude</button></div>
        <div id="altres" aria-live="polite">${s.altGraded ? altResult() : ''}</div>`);
    },
  };

  // ---------------------------------------------------------------- helpers for the parts
  function resultHtml() {
    const g = gradeChain(routeSpec(sc), st().entries || {}, ctx.D.tolerances, {});
    const fmtv = (v, r) => (r.id === 'tc' ? (Number.isFinite(+v) && v !== '' ? `${f1(+v)}°` : String(v)) : Number.isFinite(+v) && v !== '' ? `${f1(+v)} NM` : String(v));
    return `<p class="score">${g.score.right} of ${g.score.total} right${costSpan(4, g.score.right, g.score.total)}</p>${results(g, (v, r) => fmtv(v, r)).replace(/ ±(\d+(?:\.\d+)?) ?(°|NM)\./g, (m, n, u) => ` (±${n}${u === '°' ? '' : ' '}${u}).`)}`;
  }
  function ownMc() {
    const e = st().entries || {}, tc = Number(String(e.tc ?? '').replace(',', '.'));
    return Number.isFinite(tc) && String(e.tc ?? '').trim() !== '' && st().measured ? C.toMagnetic(tc, sc.route.variation) : C.toMagnetic(G.tc, sc.route.variation);
  }
  function mcNote(mc) {
    const e = st().entries || {}, own = st().measured && String(e.tc ?? '').trim() !== '';
    return `<b>${C.hdg3(mc)}°</b> ${own ? `(your true course ${esc(e.tc)}° minus 3° east variation)` : `(the plan’s true course ${C.hdg3(G.tc)}° minus 3° east variation; measure it on the first tab to use your own)`}. <span class="small">${fact('fig78-iso', { short: true })}</span>`;
  }
  function reasons(mc) {
    const m = C.hdg3(mc), tc = C.hdg3(C.norm360(mc + C.variation(sc.route.variation)));
    return [
      { id: 'east', text: `Magnetic course ${m}° is between 0° and 179°, and I am more than 3,000 ft above the ground: odd thousands plus 500.` },
      { id: 'west', text: `Magnetic course ${m}° is between 180° and 359°, and I am more than 3,000 ft above the ground: even thousands plus 500.` },
      { id: 'true', text: `True course ${tc}° decides it: true courses of 180° to 359° fly even thousands plus 500.` },
      { id: 'low', text: 'I am not more than 3,000 ft above the ground anywhere on the route, so 91.159 does not set my altitude; it still clears the MEFs.' },
    ];
  }
  const rightReason = (c, mc) => (!c.rule.applies ? 'low' : C.norm360(mc) < 180 ? 'east' : 'west');
  function altChecks(c, mc) {
    const d = G.airspace.find((a) => a.cls === 'D');
    return `<ul class="achk">
      <li class="${c.rule.ok ? 'ok' : 'no'}"><b>14 CFR 91.159:</b> ${c.rule.applies ? `${f0(c.aglMin)} to ${f0(c.aglMax)} ft above the marked ground, so the rule applies. Magnetic course ${C.hdg3(mc)}° wants ${c.rule.want} thousands plus 500: ${c.rule.ok ? 'this is one.' : 'this is not.'}` : `only ${f0(c.aglMin)} to ${f0(c.aglMax)} ft above the marked ground: at or below 3,000 ft the rule does not apply.`}</li>
      <li class="${c.aboveMef > 0 ? 'ok' : 'no'}"><b>Terrain:</b> ${f0(c.aboveMef)} ft above the highest ${gl('mef', 'MEF')} on the route (2,400), ${f0(c.aboveObs)} ft above the tallest obstacle near it (1,548).</li>
      <li class="${c.inClassD ? 'warn' : 'ok'}"><b>Airspace:</b> ${c.inClassD ? `below the Class D ceiling (${f0(d.ceilingMSL)} ft): you reach Sioux Gateway’s Class D at this altitude ${f1(G.distNM - d.fromNM)} NM out, so the tower call must come before that.` : `above Sioux Gateway’s Class D (${f0(d.ceilingMSL)} ft) until you descend; Class E the rest of the way.`}</li></ul>`;
  }
  function altResult() {
    const s = st(), mc = ownMc(), c = altitudeChecks(sc, mc).find((a) => a.alt === s.alt), want = rightReason(c, mc), okA = c.ok, okR = s.reason === want;
    const carried = st().measured && Math.abs(C.angDiff(mc, C.toMagnetic(G.tc, sc.route.variation))) > 2;
    const why = !okA ? `${f0(s.alt)} ft breaks the cruising altitude rule: magnetic course ${C.hdg3(mc)}° needs ${c.rule.want} thousands plus 500.` : '';
    const rs = reasons(mc).find((r) => r.id === want);
    return `<ul class="res"><li class="${okA ? 'ok' : 'no'}"><span class="ic">${okA ? '✓' : '✗'}</span><span class="why"><b>Altitude ${f0(s.alt)} ft</b>: ${okA ? `legal and clear of the terrain.${s.alt === sc.cruise.altitude ? ' It is also the plan’s altitude.' : ` The practice plan flies ${f0(sc.cruise.altitude)} ft, and the navigation log uses that.`}${carried ? ' (Right from your own measured course.)' : ''}` : `${esc(why)} <a class="go" href="${lessonUrl('route-altitude', 'rule')}">Lesson: ${esc(lessonTitle('route-altitude'))}</a>`}</span></li>
      <li class="${okR ? 'ok' : 'no'}"><span class="ic">${okR ? '✓' : '✗'}</span><span class="why"><b>Reason</b>: ${okR ? 'right.' : `for ${f0(s.alt)} ft the reason is: “${esc(rs.text)}” ${s.reason === 'true' ? 'The rule uses the magnetic course, not the true course.' : ''} <a class="go" href="${lessonUrl('route-altitude', s.reason === 'true' ? 'mc' : 'rule')}">Lesson: ${esc(lessonTitle('route-altitude'))}</a>`}</span></li></ul>`;
  }
  function cpScore() { const s = st(), pick = new Set(s.cps || []); const right = G.candidates.filter((c) => pick.has(c.id) === !!c.good).length; return `${right} of ${G.candidates.length} choices right`; }
  function spacing(ids) {
    const pts = G.candidates.filter((c) => ids.includes(c.id)).map((c) => c.along).sort((a, b) => a - b), all = [0, ...pts, G.distNM];
    const gaps = all.slice(1).map((x, i) => x - all[i]), worst = Math.max(...gaps);
    return `<div class="spc" aria-label="Spacing along the route"><div class="spc-bar">${all.map((x) => `<i style="left:${((x / G.distNM) * 100).toFixed(1)}%"></i>`).join('')}${gaps.map((g, i) => `<span style="left:${((all[i] / G.distNM) * 100).toFixed(1)}%;width:${((g / G.distNM) * 100).toFixed(1)}%">${f0(g)}</span>`).join('')}</div>
      <p class="small">${ids.length ? `Gaps in NM. The longest is ${f1(worst)} NM, about ${f0((worst / ctx.D.scenario.expected.navlog.gs) * 60)} minutes at ${ctx.D.scenario.expected.navlog.gs} knots.` : 'Your checkpoints and the gaps between them show here.'} The PHAK’s sample trip spaces them 10 to 13 NM apart.</p></div>`;
  }
  function toggleCp(id) { const s = st(), set = new Set(s.cps || []); set.has(id) ? set.delete(id) : set.add(id); ctx.store.setStep(4, { cps: [...set], cpGraded: false }); drawPanel(); panel.querySelector(`.cand[data-cand="${id}"]`)?.focus({ preventScroll: true }); }

  // the side view: ground points (joined, dashed), obstacles, MEF steps, the Class D box, the 3,000 ft AGL line, the cruise line
  function profile(alt) {
    // a phone gets a narrower drawing so its 12 px labels stay about 11 px on screen (560 wide would shrink them to 7)
    const narrow = (panel?.clientWidth || innerWidth) < 520;
    const Wd = narrow ? 380 : 560, Hd = narrow ? 290 : 300, m = { l: 44, r: 10, t: 16, b: 36 }, top = Math.max(alt + 1000, 5000);
    const X = (nmv) => m.l + (nmv / G.distNM) * (Wd - m.l - m.r), Y = (ft) => Hd - m.b - (ft / top) * (Hd - m.t - m.b);
    let h = '';
    for (let f = 0; f <= top; f += 1000) h += `<line class="pg" x1="${m.l}" x2="${Wd - m.r}" y1="${Y(f)}" y2="${Y(f)}"/><text class="pax" x="${m.l - 6}" y="${Y(f) + 4}" text-anchor="end">${f0(f)}</text>`;
    for (let n = 0; n <= G.distNM; n += 10) h += `<text class="pax" x="${X(n)}" y="${Hd - m.b + 16}" text-anchor="middle">${n}</text>`;
    h += `<text class="pax" x="${Wd - m.r}" y="${Hd - 4}" text-anchor="end">NM from ${esc(A.id)}</text>`;
    const d = G.airspace.find((a) => a.cls === 'D');
    h += `<rect class="pclsd" x="${X(d.fromNM)}" y="${Y(d.ceilingMSL)}" width="${X(G.distNM) - X(d.fromNM)}" height="${Y(0) - Y(d.ceilingMSL)}"/><text class="plab d" x="${X(d.fromNM) - 5}" y="${Y(d.ceilingMSL) + 15}" text-anchor="end">Class D to ${f0(d.ceilingMSL)}</text>`;
    for (const mf of G.mefs) h += `<line class="pmef" x1="${X(mf.fromNM)}" x2="${X(mf.toNM)}" y1="${Y(mf.ft)}" y2="${Y(mf.ft)}"/><text class="plab mef" x="${X(mf.fromNM) + 4}" y="${Y(mf.ft) - 5}">MEF ${f0(mf.ft)}</text>`;
    const gp = G.ground.map((g) => `${X(g.along).toFixed(1)},${Y(g.ft).toFixed(1)}`).join(' ');
    h += `<polyline class="pground" points="${gp}"/>` + G.ground.map((g) => `<circle class="pgp" cx="${X(g.along)}" cy="${Y(g.ft)}" r="3.5"><title>${esc(g.what)}: ${f0(g.ft)} ft</title></circle>`).join('');
    h += `<polyline class="p3k" points="${G.ground.map((g) => `${X(g.along).toFixed(1)},${Y(g.ft + 3000).toFixed(1)}`).join(' ')}"/><text class="plab k3" x="${X(0) + 4}" y="${Y(G.ground[0].ft + 3000) - 5}">3,000 ft above the marked ground</text>`;
    const placed = []; // obstacle labels close together stack upward instead of printing over each other
    for (const o of [...G.obstacles].sort((a, b) => a.msl - b.msl)) { // lowest first, so a taller obstacle never gets the lower label
      const x = X(o.along); let y = Y(o.msl) - 6;
      while (placed.some((q) => Math.abs(q.x - x) < 34 && Math.abs(q.y - y) < 13)) y -= 13;
      placed.push({ x, y });
      h += `<line class="pobs${o.base == null ? ' nobase' : ''}" x1="${x}" x2="${x}" y1="${Y(o.base ?? o.msl - 150)}" y2="${Y(o.msl)}"/><path class="pobsT" d="M${x - 4} ${Y(o.msl) + 7}L${x} ${Y(o.msl)}L${x + 4} ${Y(o.msl) + 7}"/>${y < Y(o.msl) - 7 ? `<line class="plead" x1="${x}" x2="${x}" y1="${y + 2}" y2="${Y(o.msl) - 1}"/>` : ''}<text class="plab obs" x="${x}" y="${y}" text-anchor="middle">${f0(o.msl)}</text>`;
    }
    const climb = 2.2, desc = 3;
    h += `<path class="pcruise" d="M${X(0)} ${Y(A.elev)} L${X(climb)} ${Y(alt)} L${X(G.distNM - desc)} ${Y(alt)} L${X(G.distNM)} ${Y(B.elev)}"/><text class="plab cr" x="${X(G.distNM / 2)}" y="${Y(alt) - 7}" text-anchor="middle">${f0(alt)} ft</text>`;
    return `<svg viewBox="0 0 ${Wd} ${Hd}" class="profile" role="img" aria-label="Side view: cruise at ${f0(alt)} ft over ground of ${f0(Math.min(...G.ground.map((g) => g.ft)))} to ${f0(Math.max(...G.ground.map((g) => g.ft)))} ft, MEFs 1,900 and 2,400, obstacles up to 1,548 ft, Sioux Gateway's Class D up to 3,600 ft for the last ${f1(G.distNM - d.fromNM)} NM.">${h}</svg>
      <p class="legend small"><span><span class="lg ground"></span>Ground: known points only, joined by straight dashed lines</span><span><span class="lg mef"></span>MEF</span><span><span class="lg obs"></span>Obstacle (dotted: height above ground not printed)</span><span><span class="lg k3"></span>3,000 ft above the ground</span><span><span class="lg cr"></span>Your altitude (climb and descent sketched)</span></p>`;
  }

  // ---------------------------------------------------------------- wiring
  const WIRE = {
    draw: () => {
      panel.querySelector('[data-act="draw"]')?.addEventListener('click', () => { ui.mode = 'draw'; ui.start = null; drawPanel(); panel.querySelector('[data-end]')?.focus(); });
      panel.querySelector('[data-act="redraw"]')?.addEventListener('click', () => { ctx.store.setStep(4, { drawn: false }); ui.mode = 'draw'; ui.start = null; drawPanel(); panel.querySelector('[data-end]')?.focus(); });
      panel.querySelector('[data-act="cancel"]')?.addEventListener('click', () => { ui.mode = null; ui.start = null; drawPanel(); });
      panel.querySelectorAll('[data-end]').forEach((b) => b.addEventListener('click', () => { pickEnd(b.dataset.end); if (ui.mode === 'draw') panel.querySelector(`[data-end="${B.id}"]`)?.focus(); else panel.querySelector('[data-act="plotter"]')?.focus(); }));
      panel.querySelector('[data-act="plotter"]').addEventListener('click', () => {
        const on = !st().plotterOn; ctx.store.setStep(4, { plotterOn: on });
        if (on && !ui.placed) { ui.placed = true; plotter.place({ x: (A.chart.x + B.chart.x) / 2 + 320, y: (A.chart.y + B.chart.y) / 2, a: 20 }); }
        drawPanel(); panel.querySelector('[data-act="plotter"]').focus();
        if (on) live.textContent = 'Plotter on the chart. Tab to it to move it with the keyboard.';
      });
      panel.querySelector('[data-act="helpers"]').addEventListener('change', (e) => { ctx.store.setStep(4, { noHelp: !e.target.checked }); meridians(); });
      panel.querySelector('[data-act="aid"]').addEventListener('change', (e) => { ui.aid = e.target.checked; const a = panel.querySelector('#aid'); a.hidden = !ui.aid; aid(); });
      panel.querySelector('[data-act="show-course"]').addEventListener('click', () => {
        if (!st().drawn) ctx.store.setStep(4, { drawn: true });
        ctx.store.setStep(4, { plotterOn: true }); ui.placed = true; plotter.show(true); plotter.zeroOn(A.chart, B.chart);
        const m = C.toChart(sc.chart.georef, 42.1, -(96 + 15 / 60)); plotter.holeOnMeridian(m);
        const s = plotter.state(); cv.fit([s.x - 420, s.y - 420, s.x + 420, s.y + 420], 0.02); drawPanel();
        live.textContent = 'Plotter edge on the course line, centre hole on the 96 degrees 15 minutes helper meridian. Read where the meridian’s north end crosses the protractor.';
      });
      panel.querySelector('[data-act="show-dist"]').addEventListener('click', () => {
        if (!st().drawn) ctx.store.setStep(4, { drawn: true });
        ctx.store.setStep(4, { plotterOn: true }); ui.placed = true; plotter.show(true); plotter.zeroOn(A.chart, B.chart); cv.fitRoute(); drawPanel();
        live.textContent = 'Plotter zero mark on Tekamah, edge along the course line. Read the nautical-mile scale at each checkpoint.';
      });
      const form = panel.querySelector('#meas');
      // typed-but-unchecked measurements survive a redraw of the panel (Show me, plotter, redraw)
      for (const [k, v] of Object.entries(ui.draft || {})) if (form.elements[k]) form.elements[k].value = v;
      form.addEventListener('input', (e) => { if (e.target.name) (ui.draft ||= {})[e.target.name] = e.target.value; });
      wireHints(panel, 4, ctx);
      form.addEventListener('submit', (e) => {
        e.preventDefault(); ui.draft = null; const fd = new FormData(form), entries = {}; for (const [k, v] of fd) entries[k] = String(v).trim();
        ctx.store.setStep(4, { entries, measured: Date.now() }); panel.querySelector('#measres').innerHTML = resultHtml(); fillCost(panel, 4, ctx.store); drawTabs(); checkDone();
        panel.querySelector('#measres .score')?.setAttribute('tabindex', '-1'); panel.querySelector('#measres .score')?.focus();
      });
      aid();
    },
    checkpoints: () => {
      panel.querySelectorAll('.cand').forEach((b) => b.addEventListener('click', () => toggleCp(b.dataset.cand)));
      panel.querySelector('[data-act="cpcheck"]').addEventListener('click', () => { ctx.store.setStep(4, { cpGraded: Date.now() }); drawPanel(); panel.querySelector('.score')?.setAttribute('tabindex', '-1'); panel.querySelector('.score')?.focus(); });
    },
    airspace: () => {
      const hot = (id) => { ui.seg = id; overlays(); panel.querySelectorAll('[data-seg]').forEach((x) => x.classList.toggle('hot', x.dataset.seg === id)); };
      panel.querySelectorAll('.seg').forEach((li) => { li.addEventListener('pointerenter', () => hot(li.dataset.seg)); li.addEventListener('focus', () => hot(li.dataset.seg)); li.addEventListener('pointerleave', () => hot(null)); });
    },
    altitude: () => {
      panel.querySelectorAll('input[name="alt"]').forEach((r) => r.addEventListener('change', () => {
        ctx.store.setStep(4, { alt: +r.value, altGraded: false });
        const mc = ownMc(), c = altitudeChecks(sc, mc).find((a) => a.alt === +r.value);
        panel.querySelector('#altchk').innerHTML = altChecks(c, mc);
        panel.querySelector('.prof svg').outerHTML = profile(+r.value).match(/<svg[\s\S]*<\/svg>/)[0];
        panel.querySelectorAll('.altpick label').forEach((l) => l.classList.remove('ok', 'no'));
        panel.querySelector('#altres').innerHTML = ''; drawTabs();
      }));
      panel.querySelectorAll('input[name="why"]').forEach((r) => r.addEventListener('change', () => ctx.store.setStep(4, { reason: r.value, altGraded: false })));
      panel.querySelector('[data-act="altcheck"]').addEventListener('click', () => {
        const s = st(), out = panel.querySelector('#altres');
        if (s.alt == null || !s.reason) { out.innerHTML = '<p class="note">Pick an altitude and a reason first.</p>'; return; }
        ctx.store.setStep(4, { altGraded: Date.now() }); out.innerHTML = altResult();
        const c = altitudeChecks(sc, ownMc()).find((a) => a.alt === s.alt);
        panel.querySelectorAll('.altpick label').forEach((l) => { const v = +l.querySelector('input').value; l.classList.toggle('ok', v === s.alt && c.ok); l.classList.toggle('no', v === s.alt && !c.ok); });
        drawTabs(); checkDone();
      });
    },
  };
  function aid() {
    const a = panel.querySelector('#aid'); if (!a || !ui.aid) return;
    if (!plotter.on) { a.textContent = 'Show the plotter to use the reading aid.'; return; }
    const s = plotter.state(), d = plotter.scaleAt(B.chart), t = plotter.scaleAt(A.chart);
    a.textContent = `Protractor at the north end of a meridian: ${s.course.toFixed(1)}°. Tekamah sits at ${t.nm.toFixed(1)} on the scale (${Math.abs(t.off).toFixed(1)} NM off the edge); Sioux Gateway at ${d.nm.toFixed(1)} (${Math.abs(d.off).toFixed(1)} NM off the edge).`;
  }
  plotter.el.addEventListener('pointerup', aid); plotter.el.addEventListener('keyup', aid);
  // redraw the markers when the zoom changes enough to show
  let lastK = cv.k;
  cv.onview = (v) => { if (Math.abs(v.k - lastK) / lastK > 0.04) { lastK = v.k; meridians(); overlays(); } };

  drawPanel(); requestAnimationFrame(fitFor);
  window.__plan.route = { cv, plotter, G, ui, overlays, panel: () => panel, spec: routeSpec(sc) };
  return {
    sub: (s, c) => { ctx = c; const n = PARTS.includes(s) ? s : 'draw'; if (n !== sub) { sub = n; ui.mode = null; drawPanel(); fitFor(); } },
    leave: () => { plotter.destroy(); cv.destroy(); delete window.__plan.route; },
  };
}
