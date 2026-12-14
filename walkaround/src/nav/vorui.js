// Section 9, Part 5: the VOR activities. The instrument is cdi.js; the logic (radials, needle, flag) is vormath.js.
//   createSpinAct    Predict first: turn the airplane in place over one spot. Does the needle move? (No: PHAK 16-24.)
//   createNeedleAct  Fly the Needle: drag the airplane round the XYZ VOR, turn the OBS knob, watch the needle and flag.
//   createWhichAct   "Which airplane is where": the picture question (guided with clues, or on your own).
//   createTrackAct   Intercept the 287 radial and track it to Cedar Flats in the real wind (PHAK 16-25 to 16-27).
//   createMorseAct   Identify the station by its Morse code (AIM 1-1-3: only the coded or voice identifier counts).
import * as THREE from 'three';
import { lineMat, makeLine, setLinePoints } from '../airspace/scene3d-mat.js';
import { ftToUnits } from '../airspace/geo.js';
import { VOR, VXY, cdi, radialAt, onRadial, gridOfMag, morseOf, morseTones, TONE_HZ, whichProblem, whichWhy, FULL, needleWords } from './vormath.js';
import { meridianLean, norm360, D2R, magToTrue, trueToMag, distNm } from './navgeo.js';
import { drift, sdiff, newSeed, windTri } from './navmath.js';
import { REAL_WIND } from './navfly.js';
import { createCDI } from './cdi.js';
import { Sounds } from '../audio.js';
import { RM, phone } from '../airspace/ui-common.js';

const U = (ft) => ftToUnits(ft);
const d3 = (d) => String(Math.round(((d % 360) + 360) % 360) || 360).padStart(3, '0');
const NSV = 'http://www.w3.org/2000/svg';
const sv = (tag, a = {}, p = null) => { const e = document.createElementNS(NSV, tag); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
const BLUE = '#1E5AA8';
let SND = null;
const snd = () => (SND ||= new Sounds());

// ---------------------------------------------------------------- shared: the course line, the 3D overlay, the airplane
// the selected course through the station on the chart: the radial (solid, FROM side) and its reciprocal (dashed)
function courseLines(LX, chart) {
  const a = sv('path', { class: 'vor-crs nss', d: 'M0,0' }, LX), b = sv('path', { class: 'vor-crs rec nss', d: 'M0,0' }, LX);
  const lab = sv('text', { class: 'vor-crs-t', 'font-size': 1, x: 0, y: 0 }, LX);
  // the layer is in NM: keep the label 12 px on screen whatever the zoom
  const size = () => { const k = 1 / (chart?.ppn || 30); lab.setAttribute('font-size', (12 * k).toFixed(4)); lab.style.strokeWidth = (3 * k).toFixed(4); };
  const off = chart?.on?.('frame', size); size();
  return {
    set(obs, len = 34) { const p = onRadial(obs, len), q = onRadial(obs + 180, len), m = onRadial(obs, Math.min(len, 9));
      a.setAttribute('d', `M${VOR.x},${-VOR.y}L${p[0].toFixed(3)},${(-p[1]).toFixed(3)}`); b.setAttribute('d', `M${VOR.x},${-VOR.y}L${q[0].toFixed(3)},${(-q[1]).toFixed(3)}`);
      lab.textContent = `${d3(obs)} radial`; lab.setAttribute('x', m[0].toFixed(2)); lab.setAttribute('y', (-m[1]).toFixed(2)); a.style.display = b.style.display = lab.style.display = ''; },
    hide() { a.style.display = b.style.display = lab.style.display = 'none'; },
    remove() { off?.(); a.remove(); b.remove(); lab.remove(); },
  };
}
// the same in 3D, draped on the land
function course3d(S) {
  if (!S) return { set() {}, hide() {}, remove() {} };
  const T = S.terrain, g = new THREE.Group(); g.name = 'nav-vor'; S.scene.add(g);
  const solid = makeLine([[0, 0, 0], [0, 0.01, 0]], lineMat({ color: '#5BA8FF', width: 3, opacity: 0.95 })), dash = makeLine([[0, 0, 0], [0, 0.01, 0]], lineMat({ color: '#5BA8FF', width: 2.2, opacity: 0.8, dashed: true, dash: 0.5, gap: 0.35 }));
  solid.renderOrder = dash.renderOrder = 8; g.add(solid, dash);
  const drape = (a, b) => { const n = 80, o = []; for (let i = 0; i <= n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; o.push([x, U(T.ft(x, y)) + 0.07, -y]); } return o; };
  return {
    set(obs, len = 34) { setLinePoints(solid, drape(VXY, onRadial(obs, len))); setLinePoints(dash, drape(VXY, onRadial(obs + 180, len))); g.visible = true; S.kick?.(); },
    hide() { g.visible = false; S.kick?.(); },
    remove() { S.scene.remove(g); g.traverse((o) => o.geometry?.dispose()); S.kick?.(); },
  };
}
// a small VOR instrument over the 3D view, with a line of words under it
function overlay(ctx, { obs = 360, label = '' } = {}) {
  const host = document.createElement('div'); host.className = 'inst3d'; (ctx.stage || ctx.world).appendChild(host);
  const c = createCDI(host, { obs, knob: false, size: phone() ? 118 : 150, label: 'VOR instrument in the airplane' });
  const cap = document.createElement('p'); cap.className = 'inst3d-cap'; cap.textContent = label; host.appendChild(cap);
  return { cdi: c, caption: (t) => { cap.textContent = t; }, remove() { c.dispose(); host.remove(); } };
}
// an airplane icon on the chart, kept the same size on screen, that can be dragged (and moved by keys)
function chartPlane(ctx, { onMove, onTurn, draggable = true, label = 'The airplane' }) {
  const LX = ctx.chart.layer(), g = sv('g', { class: 'np-plane', tabindex: draggable ? 0 : -1, role: draggable ? 'application' : 'img', 'aria-label': label }, LX);
  g.style.touchAction = 'none';
  sv('circle', { r: 16, fill: '#fff', 'fill-opacity': 0.55, stroke: '#13212e', 'stroke-opacity': 0.6, 'stroke-width': 1.2 }, g);
  sv('path', { d: 'M0,-11 C1.5,-11 1.8,-8 1.8,-5 L1.8,-2 L11,1.5 L11,4 L1.8,2.6 L1.4,7.5 L4.6,9.6 L4.6,11.4 L0,10.3 L-4.6,11.4 L-4.6,9.6 L-1.4,7.5 L-1.8,2.6 L-11,4 L-11,1.5 L-1.8,-2 L-1.8,-5 C-1.8,-8 -1.5,-11 0,-11Z', fill: '#B3261E', stroke: '#fff', 'stroke-width': 1.4, 'paint-order': 'stroke' }, g);
  const st = { x: 0, y: 0, rot: 0 };
  const place = () => { const k = 1 / (ctx.chart.ppn || 10); g.setAttribute('transform', `translate(${st.x.toFixed(3)},${(-st.y).toFixed(3)}) rotate(${st.rot.toFixed(1)}) scale(${k.toFixed(4)})`); };
  const off = ctx.chart.on('frame', place);
  let drag = null;
  if (draggable) {
    g.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); drag = { id: e.pointerId }; try { g.setPointerCapture(e.pointerId); } catch { /* gone */ } g.classList.add('drag'); });
    g.addEventListener('pointermove', (e) => { if (!drag || e.pointerId !== drag.id) return; const [x, y] = ctx.chart.toNm(e.clientX, e.clientY); st.x = x; st.y = y; place(); onMove?.([x, y], false); });
    const end = (e) => { if (!drag || e.pointerId !== drag.id) return; drag = null; g.classList.remove('drag'); onMove?.([st.x, st.y], true); };
    g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
    g.addEventListener('click', (e) => e.stopPropagation());
    g.addEventListener('keydown', (e) => {
      const k = e.key, s = e.shiftKey ? 2 : 0.5, mv = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] }[k];
      if (mv) { e.preventDefault(); e.stopPropagation(); st.x += mv[0]; st.y += mv[1]; place(); onMove?.([st.x, st.y], true); }
      else if (k === '[' || k === 'q' || k === 'Q') { e.preventDefault(); onTurn?.(-30); } else if (k === ']' || k === 'e' || k === 'E') { e.preventDefault(); onTurn?.(30); }
    });
  }
  return { set(x, y, rot) { st.x = x; st.y = y; if (rot != null) st.rot = rot; place(); }, el: g, remove() { off(); g.remove(); } };
}
const camOn = (S, pts, { az = 200, el = 52 } = {}) => {
  if (!S) return; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  // a tall 3D pane (the desktop's three columns) sees less from side to side: stand back more
  const cv = document.querySelector('#c'), asp = cv && cv.clientHeight ? cv.clientWidth / cv.clientHeight : 1, k = asp < 1 ? 1 / asp : 1;
  const span = Math.max(x1 - x0, y1 - y0); S.setView({ target: [(x0 + x1) / 2, (y0 + y1) / 2, 5000], az, el, dist: Math.max(18, span * 2.2 * k + 14) }, { animate: !RM() });
};
const viewAround = (pts, m = 4) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return [x0 - m, y0 - m, x1 + m, y1 + m]; };
const gridHdgM = (hdgM, p) => norm360(magToTrue(hdgM) + meridianLean(p[0], p[1]));
const say = (c) => (c.flag === 'OFF' ? 'flag OFF' : `${c.flag}, needle ${needleWords(c.dev)}`);

// ================================================================ Predict: turn in place
export function createSpinAct(api) {
  const { ctx } = api, saved = (api.pr.acts ||= {}).spin ||= {};
  const OBS = 287, P = onRadial(280, 10), C = cdi(OBS, ...P);
  let ov = null, raf = 0, hdg = 287, cl = null, c3 = null;
  function show(spin) {
    const S = ctx.S; cl ||= courseLines(ctx.chart.layer(), ctx.chart); cl.set(OBS); c3 ||= course3d(S); c3.set(OBS);
    ov ||= overlay(ctx, { obs: OBS }); ov.cdi.setObs(OBS); ov.cdi.set(C);
    const put = () => { S?.setPlane({ x: P[0], y: P[1], alt: 6500, hdg: gridHdgM(hdg, P) }, { animate: false }); ctx.chart.setPlane({ x: P[0], y: P[1], hdg: gridHdgM(hdg, P), alt: 6500 }); ov.caption(`Heading ${d3(hdg)}°M · course set ${d3(OBS)} · ${say(C)}`); };
    put(); camOn(S, [VXY, P], { az: 170, el: 42 });
    cancelAnimationFrame(raf);
    if (spin && !RM()) { const t0 = performance.now(); const step = (t) => { const f = Math.min(1, (t - t0) / 7000); hdg = norm360(287 + 360 * f); put(); if (f < 1) raf = requestAnimationFrame(step); else { hdg = 287; put(); } }; raf = requestAnimationFrame(step); }
    else if (spin) { let k = 0; const hs = [17, 107, 197, 287]; const step = () => { hdg = hs[k++]; put(); if (k < hs.length) raf = setTimeout(step, 900); }; step(); }
  }
  const OPTS = [{ id: 'moves', label: 'The needle swings as the nose turns.', why: 'It does not. The needle shows where the selected course line is from where the airplane is, not where the nose points (PHAK 16-24).' },
    { id: 'stays', label: 'The needle stays where it is.', why: 'Yes. Only moving to another place (another radial) moves the needle. The heading does not.' }];
  return {
    enter() { ctx.chart.setView(viewAround([VXY, P], 5), { animate: false }); show(false); },
    html() {
      const shown = !!saved.done, pick = saved.pick ?? api.pr._spinPick;
      return `<p class="say">The VOR is tuned and identified, the course selector set to ${d3(OBS)}. The airplane is 10 NM west of the station. Now it turns a full circle in place, over the same spot. <b>What does the needle do?</b></p>
        <div class="pick1" role="radiogroup" aria-label="Your guess">${OPTS.map((o) => { const on = pick === o.id, cls = !shown ? '' : o.id === 'stays' ? 'ok' : on ? 'no' : '';
          return `<label class="${cls} ${on ? 'on' : ''}"><input type="radio" name="spin" data-spin="${o.id}" ${on ? 'checked' : ''} ${shown ? 'disabled' : ''}><span>${o.label}${shown && (on || o.id === 'stays') ? `<span class="why"><b>${o.id === 'stays' ? 'Yes.' : 'Not this.'}</b> ${o.why}</span>` : ''}</span></label>`; }).join('')}</div>
        ${shown ? '<p class="say">Watch the instrument over the 3D view: the airplane turns all the way round and the needle never moves. The VOR tells you which radial you are on, not which way you are pointing. That is why the needle can “point the wrong way” when you fly away from the selected course: reverse sensing (PHAK 16-26).</p>' : ''}`;
    },
    foot() { return saved.done ? '<button type="button" data-a="again">Turn it again</button>' : `<button type="button" class="primary" data-a="lock" data-primary ${api.pr._spinPick ? '' : 'disabled'}>Lock it in and see</button>`; },
    mount(body) { for (const r of body.querySelectorAll('[data-spin]')) r.addEventListener('change', () => { api.pr._spinPick = r.dataset.spin; const b = body.querySelector('[data-a="lock"]'); if (b) b.disabled = false; body.querySelectorAll('.pick1 label').forEach((l) => l.classList.toggle('on', l.contains(r))); }); },
    click(b) {
      if (b.dataset.a === 'lock' && api.pr._spinPick) { saved.pick = api.pr._spinPick; saved.done = true; delete api.pr._spinPick; if (saved.pick !== 'stays') api.miss('vor-heading'); api.save(); ctx.showWorld?.(); show(true); api.live(saved.pick === 'stays' ? 'Yes. The needle stays put while the airplane turns.' : 'Not this. Watch: the needle does not move while the airplane turns.'); api.redraw(); }
      if (b.dataset.a === 'again') { ctx.showWorld?.(); show(true); }
    },
    done: () => !!saved.done,
    state: () => ({ done: !!saved.done, pick: saved.pick || null, cdi: C, hdg, overlay: !!ov }),
    stop() { cancelAnimationFrame(raf); clearTimeout(raf); ov?.remove(); cl?.remove(); c3?.remove(); ctx.chart.setPlane(null); ctx.S?.setPlane(null, { animate: false }); },
  };
}

// ================================================================ Fly the Needle: the playground
export function createNeedleAct(api) {
  const { ctx } = api, saved = (api.pr.acts ||= {}).needle ||= { tasks: {} };
  const st = { p: saved.p || onRadial(250, 8), hdg: saved.hdg || 70, obs: saved.obs || 360, cdi: null, turnFrom: null, sumTurn: 0 };
  let plane = null, cl = null, c3 = null;
  const TASKS = [
    { id: 'from', say: 'Set the course to 287 and drag the airplane until the needle centers with FROM: you are on the 287 radial (it runs out to Cedar Flats).', test: (c) => st.obs === 287 && c.flag === 'FROM' && Math.abs(c.dev) <= 2 },
    { id: 'to', say: 'Keep 287 set. Find a place where the needle centers with TO. Where is it?', test: (c) => st.obs === 287 && c.flag === 'TO' && Math.abs(c.dev) <= 2 },
    { id: 'turn', say: 'Turn the airplane (the buttons, or Q and E on the chart’s airplane) at least halfway round. Did the needle move?', test: () => st.sumTurn >= 180 },
  ];
  function update(final = true) {
    const c = cdi(st.obs, st.p[0], st.p[1]);
    st.cdi?.set(c);
    const g = gridHdgM(st.hdg, st.p);
    plane?.set(st.p[0], st.p[1], g);
    cl?.set(st.obs); c3?.set(st.obs);
    ctx.S?.setPlane({ x: st.p[0], y: st.p[1], alt: 6500, hdg: g }, { animate: false });
    let got = null; for (const t of TASKS) if (!saved.tasks[t.id] && t.test(c)) { saved.tasks[t.id] = true; got = t; }
    if (TASKS.every((t) => saved.tasks[t.id])) saved.done = true;
    saved.p = st.p.slice(); saved.hdg = st.hdg; saved.obs = st.obs;
    if (got || final) api.save();
    const r = radialAt(st.p[0], st.p[1]);
    const live = api.body.querySelector('[data-np="read"]');
    if (live) live.textContent = `Course ${d3(st.obs)} · ${say(c)} · heading ${d3(st.hdg)}°M · ${distNm(VXY, st.p).toFixed(1)} NM from the station`;
    if (got) { api.live(`Done: ${got.id === 'from' ? 'on the 287 radial, FROM, needle centered.' : got.id === 'to' ? 'TO with 287 set: you are on the other side of the station, on the 107 radial, and 287 would take you to the station.' : 'you turned the airplane round and the needle did not move.'}`); api.redraw(); }
    if (final) camOn(ctx.S, [VXY, st.p], { az: 190, el: 50 });
    void r;
  }
  return {
    enter() {
      ctx.chart.setView(viewAround([VXY, onRadial(287, 14), onRadial(107, 10)], 3), { animate: false });
      plane = chartPlane(ctx, { onMove: (p, fin) => { st.p = p; update(fin); }, onTurn: (d) => turn(d), label: 'The airplane: drag it, or arrow keys to move it, Q and E to turn it' });
      cl = courseLines(ctx.chart.layer(), ctx.chart); c3 = course3d(ctx.S); update(true);
    },
    html() {
      return `<p class="say">Drag the red airplane on the chart (or focus it and use the arrow keys). Turn the course selector (OBS) on the instrument. The needle and the flag answer at once, in the 3D view too.</p>
        <div class="np"><div class="np-cdi"></div><div class="np-side"><p class="np-read" data-np="read" aria-live="polite"></p>
          <p class="toolrow"><button type="button" data-a="tl">Turn left 30°</button><button type="button" data-a="tr">Turn right 30°</button></p></div></div>
        <ol class="tasks">${TASKS.map((t) => `<li class="${saved.tasks[t.id] ? 'done' : ''}"><i aria-hidden="true">${saved.tasks[t.id] ? '✓' : ''}</i>${t.say}<span class="sr">${saved.tasks[t.id] ? ', done' : ', not yet'}</span>${saved.tasks[t.id] ? `<span class="why">${t.id === 'from' ? 'FROM: the course you set, flown, takes you away from the station. Centered: you are on it.' : t.id === 'to' ? 'TO with 287 set: you are on the other side, on the 107 radial; flying 287 would take you TO the station. The radial is always FROM the station.' : 'The needle stayed put: it shows where the course line is, never where the nose points.'}</span>` : ''}</li>`).join('')}</ol>
        ${saved.done ? '<p class="say">The needle answers to where you are; the flag answers to which side of the station you are on, for the course you set. Your heading changes neither.</p>' : ''}`;
    },
    mount(body) { const h = body.querySelector('.np-cdi'); st.cdi?.dispose(); st.cdi = createCDI(h, { obs: st.obs, size: phone() ? 180 : 200, onObs: (o) => { st.obs = o; update(false); } }); update(false); },
    click(b) { if (b.dataset.a === 'tl') turn(-30); if (b.dataset.a === 'tr') turn(30); },
    done: () => !!saved.done,
    state: () => ({ p: st.p.slice(), hdg: st.hdg, obs: st.obs, cdi: cdi(st.obs, st.p[0], st.p[1]), tasks: { ...saved.tasks }, done: !!saved.done, radial: radialAt(st.p[0], st.p[1]) }),
    // for tests and keyboard users: put the airplane on a radial at a distance
    put(radial, nm) { st.p = onRadial(radial, nm); update(true); }, setObs(o) { st.obs = o; st.cdi?.setObs(o); update(true); }, turn: (d) => turn(d),
    stop() { plane?.remove(); cl?.remove(); c3?.remove(); st.cdi?.dispose(); ctx.S?.setPlane(null, { animate: false }); },
  };
  function turn(d) { st.hdg = norm360(st.hdg + d) || 360; st.sumTurn += Math.abs(d); update(true); api.live(`Heading ${d3(st.hdg)}. ${say(cdi(st.obs, ...st.p))}: the needle did not move.`); }
}

// ================================================================ Which airplane is where
export function createWhichAct(api, { mode = 'guided', need = 3 } = {}) {
  const { ctx, s } = api, pr = api.pr;
  const seedOf = () => (mode === 'guided' ? 41 : (pr.ownSeed ||= newSeed()));
  let p = whichProblem(seedOf()), pick = null, clues = 0, ov = null, cl = null, marks3 = [];
  const right = () => (mode === 'guided' ? !!pr.guided?.right : pr.own?.seed === p.seed && pr.own?.right);
  const ownN = () => pr.own?.n || 0;
  function scene() {
    cl ||= courseLines(ctx.chart.layer(), ctx.chart); cl.set(p.obs, p.dist + 3);
    ctx.chart.setMark(p.pts.map((q) => ({ x: q.x, y: q.y, text: q.letter, tone: right() && q === p.pts[p.answer] ? 'good' : pick != null && q === p.pts[pick] && pick !== p.answer ? 'warn' : 'ink' })));
    ctx.chart.setView(viewAround([VXY, ...p.pts.map((q) => [q.x, q.y])], 3), { animate: !RM() });
    const S = ctx.S; if (!S) return;
    for (const t of marks3) S.removeTag(t); marks3 = p.pts.map((q) => S.addTag({ text: `Airplane ${q.letter}`, kind: 'alt', color: '#FFE08A', at: [q.x, q.y, 6500], prio: 14, align: 'above' }));
    camOn(S, [VXY, ...p.pts.map((q) => [q.x, q.y])], { az: 180, el: 60 });
  }
  const CLUES = ['TO or FROM first: FROM means you are on the side of the station the selected course points to (the course would take you away from it); TO, the other side.',
    'Then the needle: it points to the course line as if you were flying the selected course, whatever your heading. Needle right: the line is to your right when you face the selected course.'];
  return {
    enter() { scene(); },
    html() {
      const r = right(), A = p.pts[p.answer], why = pick != null && pick !== p.answer ? whichWhy(p, pick) : null;
      return `${mode === 'own' && need > 1 ? `<p class="muted">${Math.min(need, ownN())} of ${need} done${ownN() > need ? ` (${ownN()} in all)` : ''}. Each one is new.</p>` : ''}
        <p class="say">The instrument shows course <b>${d3(p.obs)}</b>, the flag <b>${p.shown.flag}</b>, the needle <b>${needleWords(p.shown.dev)}</b>. Four airplanes are round the XYZ VOR. <b>Which one has this reading?</b></p>
        <div class="np"><div class="np-cdi"></div><div class="np-side"><div class="which" role="group" aria-label="Airplanes">${p.pts.map((q, i) => `<button type="button" data-a="pick" data-k="${i}" class="${r && i === p.answer ? 'ok' : pick === i && i !== p.answer ? 'no' : ''}" aria-pressed="${pick === i}" ${r ? 'disabled' : ''}>${q.letter}</button>`).join('')}</div></div></div>
        ${r ? `<div class="qresult is-right" tabindex="-1"><p class="verdict ok">Right: airplane ${A.letter}.</p><p>It is on the ${d3(A.r)} radial. ${A.c.flag === 'FROM' ? `FROM: it is on the ${d3(p.obs)} side of the station.` : `TO: it is on the other side from ${d3(p.obs)}, where flying ${d3(p.obs)} takes you to the station.`} The selected course line is ${Math.abs(A.c.dev) < 1 ? 'right under it' : `to its ${A.c.dev > 0 ? 'right' : 'left'} as it faces ${d3(p.obs)}`}. The airplanes’ headings do not matter.</p></div>`
          : why ? `<div class="qresult is-wrong" tabindex="-1"><p class="verdict no">Not airplane ${p.pts[pick].letter}.</p><ul class="notes"><li data-kind="${why.kind}">${api.esc(why.say)}</li></ul></div>` : ''}
        ${mode === 'guided' && !r ? `<div class="clues">${CLUES.slice(0, clues).map((c, i) => `<p class="clue"><b>Clue ${i + 1}</b> ${c}</p>`).join('')}${clues < 2 ? `<button type="button" class="ghost" data-a="clue">Show a clue <span class="muted">(${clues + 1} of 2)</span></button>` : ''}</div>` : ''}`;
    },
    foot() { return mode === 'own' ? `<button type="button" ${right() && ownN() < need ? 'class="primary" data-primary' : ''} data-a="another">Another one</button>` : ''; },
    mount(body) { ov?.remove(); const h = body.querySelector('.np-cdi'); ov = { c: createCDI(h, { obs: p.obs, knob: false, size: phone() ? 170 : 190, label: 'The instrument in the question' }), remove() { this.c.dispose(); } }; ov.c.set({ flag: p.shown.flag, dev: p.shown.dev }); },
    click(b) {
      const a = b.dataset.a;
      if (a === 'clue') { clues++; api.redraw(); api.focus('.clue:last-of-type'); return; }
      if (a === 'pick') {
        pick = +b.dataset.k; const ok = pick === p.answer;
        if (mode === 'guided') { const g = pr.guided || { tries: 0 }; pr.guided = { right: ok || !!g.right, tries: (g.tries || 0) + 1 }; }
        else { const o = pr.own || {}; if (ok) pr.own = { right: true, seed: p.seed, n: (o.seed === p.seed && o.right ? o.n || 1 : (o.n || 0) + 1) }; else pr.own = { ...o, seed: p.seed, right: false }; }
        if (!ok) api.miss(whichWhy(p, pick).kind);
        api.save(); scene(); api.live(ok ? `Right: airplane ${p.pts[p.answer].letter}.` : `Not airplane ${p.pts[pick].letter}. ${whichWhy(p, pick).say}`); api.redraw(); api.focus('.qresult'); return;
      }
      if (a === 'another') { pr.ownSeed = newSeed(); api.save(); p = whichProblem(pr.ownSeed); pick = null; scene(); api.redraw(); api.focus('h2'); api.live('A new picture.'); }
    },
    done: () => (mode === 'guided' ? !!pr.guided?.right : ownN() >= need),
    state: () => ({ seed: p.seed, obs: p.obs, answer: p.answer, pick, shown: p.shown, letters: p.pts.map((q) => ({ letter: q.letter, r: q.r, flag: q.c.flag, dev: q.c.dev })), right: right(), n: ownN() }),
    stop() { ov?.remove(); cl?.remove(); ctx.chart.setMark(null); for (const t of marks3) ctx.S?.removeTag(t); marks3 = []; },
  };
}

// ================================================================ Intercept and track the 287 radial
export const TRACK = (() => {
  const obs = 287, start = onRadial(270, 10), tc = magToTrue(obs), W = windTri(tc, 114, REAL_WIND);
  return { obs, start, hdg0: 287, wind: REAL_WIND, tas: 114, wca: W.wca, th: W.th, mh: trueToMag(W.th), gs: W.gs,
    ints: [287, 317, 347, 17, 257], tracks: [287, 297, 303, 317], hold: 3, off: 17 };   // degrees from course at the start: 287 - 270
})();
export function createTrackAct(api) {
  const { ctx } = api, saved = (api.pr.acts ||= {}).track ||= {};
  const st = { p: TRACK.start.slice(), hdg: TRACK.hdg0, m: 0, phase: saved.done ? 'done' : 'pick', raf: 0, last: 0, held: 0, msg: '', trail: [TRACK.start.slice()], int: null };
  let ov = null, cl = null, c3 = null, line = null;
  const LX = ctx.chart.layer(), trail = sv('path', { class: 'fl-trail nss', d: 'M0,0' }, LX);
  function put() {
    const c = cdi(TRACK.obs, st.p[0], st.p[1]), g = gridHdgM(st.hdg, st.p);
    ov?.cdi.set(c); ov?.caption(`Heading ${d3(st.hdg)}°M · ${say(c)}${st.phase === 'track' ? ` · centered ${Math.min(TRACK.hold, st.held).toFixed(1)} of ${TRACK.hold} min` : ''}`);
    ctx.S?.setPlane({ x: st.p[0], y: st.p[1], alt: 6500, hdg: g }, { animate: false });
    ctx.chart.setPlane({ x: st.p[0], y: st.p[1], hdg: g, alt: 6500 });
    trail.setAttribute('d', 'M' + st.trail.map(([x, y]) => `${x.toFixed(3)},${(-y).toFixed(3)}`).join('L'));
    if (line && ctx.S) { setLinePoints(line, st.trail.map(([x, y]) => [x, U(6500), -y]).concat([[st.p[0], U(6500), -st.p[1] + 0.0001]])); }
    if (ctx.S && st.phase !== 'pick') { const tg = gridHdgM(st.hdg, st.p); ctx.S.setView({ target: [st.p[0], st.p[1], 6500], az: norm360(tg + 180 + 25), el: 34, dist: 16 }, { animate: false }); }
    ctx.S?.kick?.();
    return c;
  }
  // one step of flight: heading (°M) through the real wind, dt minutes
  function stepFly(dt) {
    const d = drift(magToTrue(st.hdg), TRACK.tas, TRACK.wind), g = (d.track + meridianLean(st.p[0], st.p[1])) * D2R, nm = d.gs * dt / 60;
    st.p = [st.p[0] + Math.sin(g) * nm, st.p[1] + Math.cos(g) * nm]; st.m += dt;
    if (!st.trail.length || Math.hypot(st.p[0] - st.trail.at(-1)[0], st.p[1] - st.trail.at(-1)[1]) > 0.15) st.trail.push(st.p.slice());
  }
  function tick(dtMin) {
    const n = Math.max(1, Math.ceil(dtMin / 0.02)); let c = null;
    for (let i = 0; i < n; i++) {
      stepFly(dtMin / n); c = cdi(TRACK.obs, st.p[0], st.p[1]);
      if (st.phase === 'intercept' && c.flag === 'FROM' && c.dev <= 1) { st.phase = 'turn'; st.msg = 'The needle is centering: time to turn onto the radial.'; stop_(); put(); api.live(st.msg + ' Pick a heading to track it.'); api.redraw(); return; }
      if (st.phase === 'intercept' && (distNm(VXY, st.p) > 30 || c.flag === 'TO' || st.m > 25)) { st.phase = 'pick'; st.msg = st.int === 287 ? 'Parallel to the radial: the needle never centers. The intercept angle must be more than the degrees off course (PHAK 16-27).' : 'That heading never got you to the radial.'; api.miss('vor-intercept'); reset(false); api.redraw(); return; }
      if (st.phase === 'track') {
        if (Math.abs(c.dev) <= 2) st.held += dtMin / n; else st.held = 0;
        if (st.held >= TRACK.hold) { st.phase = 'done'; saved.done = true; saved.hdg = st.hdg; saved.int = st.int; api.save(); stop_(); put(); st.msg = `Tracking the ${TRACK.obs} radial with MH ${d3(st.hdg)}°M: the needle stays centered.`; api.live(st.msg); api.redraw(); return; }
        if (distNm(VXY, st.p) > 29) { st.msg = 'Over Cedar Flats before the needle settled. Try again with a different correction.'; api.miss('vor-track'); reset(true); api.redraw(); return; }
      }
    }
    put();
    const side = c && Math.abs(c.dev) > 2 ? (c.dev > 0 ? 'right' : 'left') : null;
    if (st.phase === 'track' && side) st.msg = `Needle ${side}: the radial is to your ${side}. Turn ${side} toward it, then hold a bigger correction (PHAK 16-26).`;
    else if (st.phase === 'track') st.msg = 'Needle in the center circle. Hold it there.';
    const m = api.body.querySelector('[data-tk="msg"]'); if (m && api.isCurrent()) m.textContent = st.msg;
  }
  function loop(now) { st.raf = 0; const dt = st.last ? Math.min(0.1, (now - st.last) / 1000) : 0; st.last = now; tick(dt * 0.55); if (st.phase === 'intercept' || st.phase === 'track') st.raf = requestAnimationFrame(loop); }
  const run = () => { st.last = 0; if (RM()) { // jump: fly the rest at once, in steps
    for (let k = 0; k < 4000 && (st.phase === 'intercept' || st.phase === 'track'); k++) tick(0.02); put(); return; }
    if (!st.raf) st.raf = requestAnimationFrame(loop); };
  const stop_ = () => { cancelAnimationFrame(st.raf); st.raf = 0; };
  function reset(keepInt) { stop_(); st.p = TRACK.start.slice(); st.hdg = TRACK.hdg0; st.m = 0; st.held = 0; st.trail = [TRACK.start.slice()]; if (!keepInt) st.int = null; st.phase = keepInt && st.int ? 'pick' : 'pick'; put(); }
  return {
    enter() {
      ctx.chart.setView(viewAround([VXY, TRACK.start, onRadial(287, 29)], 3), { animate: false });
      cl = courseLines(LX, ctx.chart); cl.set(TRACK.obs, 30); c3 = course3d(ctx.S); c3.set(TRACK.obs, 30);
      ov = overlay(ctx, { obs: TRACK.obs }); ov.cdi.setObs(TRACK.obs);
      if (ctx.S) { line = makeLine([[0, 0, 0], [0, 0.01, 0]], lineMat({ color: '#66D69B', width: 3, opacity: 0.95 })); line.renderOrder = 7; ctx.S.scene.add(line); }
      put(); camOn(ctx.S, [VXY, TRACK.start, onRadial(287, 16)], { az: 175, el: 45 });
    },
    html() {
      const P = st.phase;
      const intro = `<dl class="facts"><dt>Where</dt><dd>10 NM west of the XYZ VOR, on the 270 radial, 6,500 ft, heading ${d3(TRACK.hdg0)}°M</dd><dt>Course set</dt><dd>${d3(TRACK.obs)}: the radial that runs over Cedar Flats</dd><dt>Wind</dt><dd>330°T at 40 kt (the real one, not the forecast)</dd></dl>`;
      if (P === 'pick') return `${intro}<p class="say">FROM, needle full right: the 287 radial is to your right, ${TRACK.off}° of radial away. <b>Pick an intercept heading.</b></p>
        <div class="which wide" role="group" aria-label="Intercept heading">${TRACK.ints.map((h) => `<button type="button" data-a="int" data-h="${h}">${d3(h)}°M</button>`).join('')}</div>${st.msg ? `<p class="trap">${st.msg}</p>` : ''}`;
      if (P === 'intercept') return `${intro}<p class="say">Heading ${d3(st.hdg)}°M toward the radial. Watch the needle come in from the right.</p><p class="muted" data-tk="msg" aria-live="polite">${st.msg}</p>`;
      if (P === 'turn') return `${intro}<p class="say">${st.msg} The course is ${d3(TRACK.obs)}°, and the wind is from the right. <b>Which heading tracks it?</b></p>
        <div class="which wide" role="group" aria-label="Tracking heading">${TRACK.tracks.map((h) => `<button type="button" data-a="trk" data-h="${h}">${d3(h)}°M</button>`).join('')}</div>`;
      if (P === 'track') return `${intro}<p class="say">Tracking: keep the needle in the center circle for ${TRACK.hold} minutes. Adjust if it drifts.</p>
        <p class="toolrow"><button type="button" data-a="adj" data-d="-5">Left 5°</button><button type="button" data-a="adj" data-d="5">Right 5°</button> <span class="muted">Heading ${d3(st.hdg)}°M</span></p><p class="muted" data-tk="msg" aria-live="polite">${st.msg}</p>`;
      return `${intro}<div class="qresult is-right" tabindex="-1"><p class="verdict ok">Tracking.</p><p>You intercepted at ${d3(saved.int)}°M and track with ${d3(saved.hdg)}°M: about ${Math.round(sdiff(saved.hdg, TRACK.obs))}° into the wind. The wind triangle gives ${Math.round(TRACK.wca)}° (heading ${d3(TRACK.mh)}°M): the same answer the needle gave you. That is the PHAK’s method: fly a heading to get back to the course, then a heading with a wind correction (16-26).</p></div>`;
    },
    foot() { return st.phase === 'done' ? '<button type="button" data-a="again">Fly it again</button>' : st.phase !== 'pick' ? '<button type="button" data-a="restart">Start over</button>' : ''; },
    click(b) {
      const a = b.dataset.a, h = +b.dataset.h;
      if (a === 'int') {
        st.int = h; st.msg = '';
        const di = sdiff(h, TRACK.obs);
        if (di < 0) { st.msg = 'That turns away from the radial: it is to your right.'; api.miss('vor-wrong-way'); api.redraw(); return; }
        if (di > 90) { st.msg = 'More than 90° to the course: the PHAK’s limit.'; api.redraw(); return; }
        st.hdg = h; st.phase = 'intercept'; ctx.showWorld?.(); api.redraw(); run(); return;
      }
      if (a === 'trk') { st.hdg = h; st.phase = 'track'; st.held = 0; if (h === TRACK.tracks[0]) api.miss('vor-no-wca'); ctx.showWorld?.(); api.redraw(); run(); return; }
      if (a === 'adj') { st.hdg = norm360(st.hdg + +b.dataset.d) || 360; st.held = 0; api.live(`Heading ${d3(st.hdg)}.`); const m = api.body.querySelector('.toolrow .muted'); if (m) m.textContent = `Heading ${d3(st.hdg)}°M`; if (RM()) run(); return; }
      if (a === 'restart' || a === 'again') { st.msg = ''; reset(false); st.phase = 'pick'; api.redraw(); }
    },
    busy: () => !!st.raf,
    done: () => !!saved.done,
    state: () => ({ phase: st.phase, hdg: st.hdg, p: st.p.slice(), m: st.m, held: st.held, cdi: cdi(TRACK.obs, st.p[0], st.p[1]), done: !!saved.done, msg: st.msg, int: st.int }),
    fast(min) { tick(min); },
    stop() { stop_(); ov?.remove(); cl?.remove(); c3?.remove(); trail.remove(); if (line) { ctx.S?.scene.remove(line); line.geometry.dispose(); } ctx.chart.setPlane(null); ctx.S?.setPlane(null, { animate: false }); },
  };
}

// ================================================================ Identify the station by its Morse code
// four things you could hear on 112.7: the right identifier; T-E-S-T (maintenance); nothing; another identifier
export const CLIPS = [
  { id: 'c1', code: 'XYZ', use: true, why: '−··− −·−− −−·· is X Y Z, the same as the chart’s box: the right station, working. Use it.' },
  { id: 'c2', code: 'TEST', use: false, why: 'T-E-S-T: the station is being worked on. The AIM says not to use it, even if the needle looks right (AIM 1-1-3).' },
  { id: 'c3', code: '', use: false, why: 'No identifier at all, even with a needle moving: during maintenance the identifier is removed. Do not use it (AIM 1-1-3, PHAK 16-23).' },
  { id: 'c4', code: 'XZY', use: false, why: '−··− −−·· −·−− is X Z Y: not the chart’s XYZ. You may have the wrong frequency or the wrong station.' },
];
export function createMorseAct(api) {
  const { ctx } = api, saved = (api.pr.acts ||= {}).morse ||= { picks: {} };
  const st = { playing: null, timer: [], shown: {} };
  const UNIT = 0.1;                                                  // seconds per Morse unit (a slow, clear ident)
  function play(id) {
    stopPlay(); const c = CLIPS.find((q) => q.id === id); if (!c) return; st.playing = id;
    const bar = api.body.querySelector(`[data-mo="${id}"]`);
    if (!c.code) { if (bar) bar.classList.add('playing'); st.timer.push(setTimeout(() => { bar?.classList.remove('playing'); st.playing = null; }, 2500)); api.live('Silence: no identifier.'); return; }
    const { tones, len } = morseTones(c.code), s = snd();
    for (const t of tones) s.beep({ t: t.t * UNIT, dur: t.dur * UNIT, freq: TONE_HZ, gain: 0.12 });
    const els = bar ? [...bar.querySelectorAll('i')] : [];
    tones.forEach((t, i) => { st.timer.push(setTimeout(() => els[i]?.classList.add('on'), t.t * UNIT * 1000)); st.timer.push(setTimeout(() => els[i]?.classList.remove('on'), (t.t + t.dur) * UNIT * 1000)); });
    st.timer.push(setTimeout(() => { st.playing = null; }, len * UNIT * 1000 + 100));
  }
  function stopPlay() { for (const t of st.timer) clearTimeout(t); st.timer = []; st.playing = null; }
  // the dits and dahs, with a wider space between letters (the letter spaces are <b>, so the lit ones stay i[0..n])
  const marks = (code) => (code ? morseTones(code).tones.map((t, i, a) => `${i && a[i - 1].ch !== t.ch ? '<b class="gap"></b>' : ''}<i class="${t.dur === 3 ? 'dah' : 'dit'}"></i>`).join('') : '<span class="muted">(silence)</span>');
  return {
    enter() { ctx.chart.setView(viewAround([VXY], 6), { animate: false }); ctx.chart.highlightFeature('nav:XYZ'); },
    html() {
      const all = CLIPS.every((c) => saved.picks[c.id] != null);
      return `<p class="say">On the chart, the box says <b>VOR AVIATIONARY 112.7 XYZ</b> with the code <span class="mo-chart" aria-label="dash dot dot dash, dash dot dash dash, dash dash dot dot">${morseOf('XYZ').replace(/-/g, '−').replace(/\./g, '·')}</span>. You tune 112.7 on four different days. <b>Listen to each and decide: use it or not?</b></p>
        <p class="muted">Each plays at ${TONE_HZ} Hz, the VOR’s tone (AIM 1-1-7). No sound? “Show the code” writes it out.</p>
        <ol class="clips">${CLIPS.map((c, i) => { const p = saved.picks[c.id], ok = p != null && p === c.use;
          return `<li><div class="clip-h"><b>Day ${i + 1}</b><button type="button" data-a="play" data-id="${c.id}">▶ Play</button><button type="button" class="ghost small" data-a="show" data-id="${c.id}">Show the code</button></div>
            <div class="mo" data-mo="${c.id}" aria-hidden="true">${marks(c.code)}</div>${st.shown[c.id] ? `<p class="mo-text">${c.code ? `${morseOf(c.code).replace(/-/g, '−').replace(/\./g, '·')} (${c.code.split('').join(' ')})` : 'Nothing: silence.'}</p>` : ''}
            <div class="which" role="group" aria-label="Day ${i + 1}: use it?"><button type="button" data-a="use" data-id="${c.id}" data-v="1" aria-pressed="${p === true}" class="${p == null ? '' : c.use ? (p ? 'ok' : '') : p ? 'no' : ''}">Use it</button><button type="button" data-a="use" data-id="${c.id}" data-v="0" aria-pressed="${p === false}" class="${p == null ? '' : !c.use ? (!p ? 'ok' : '') : !p ? 'no' : ''}">Don’t use it</button></div>
            ${p != null ? `<p class="mq-why ${ok ? 'ok' : 'no'}"><b>${ok ? 'Yes.' : 'Not quite.'}</b> ${c.why}</p>` : ''}</li>`; }).join('')}</ol>
        ${all ? '<p class="say">Only the coded identifier (or the recorded voice saying the name and “VOR”) tells you the station is the right one and working. A needle that moves proves nothing (PHAK 16-23, AIM 1-1-3).</p>' : ''}`;
    },
    click(b) {
      const a = b.dataset.a, id = b.dataset.id;
      if (a === 'play') return play(id);
      if (a === 'show') { st.shown[id] = true; api.redraw(); return; }
      if (a === 'use') { const v = b.dataset.v === '1', c = CLIPS.find((q) => q.id === id); saved.picks[id] = v; if (v !== c.use) api.miss('vor-ident'); if (CLIPS.every((q) => saved.picks[q.id] === q.use)) saved.done = true; api.save(); api.live(`${v === c.use ? 'Yes.' : 'Not quite.'} ${c.why}`); api.redraw(); api.focus(`[data-a="use"][data-id="${id}"][data-v="${b.dataset.v}"]`); }
    },
    done: () => !!saved.done,
    state: () => ({ picks: { ...saved.picks }, done: !!saved.done, playing: st.playing }),
    stop() { stopPlay(); ctx.chart.highlightFeature(null); },
  };
}
export { FULL, gridOfMag };
