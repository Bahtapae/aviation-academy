// The performance chart reader (Step 6): the FAA graph itself (Figure 40 or 37, turned the right way up) with a
// marker the student moves the way a pencil moves on the paper chart, one section at a time:
//   1 temperature (along the bottom scale)   2 pressure altitude (up the temperature line, between the curves)
//   3 weight (along the guide lines)          4 wind (headwind or tailwind lines)   5 obstacle (to 50 ft)
// Drag, tap, or use the arrow keys; Enter goes on to the next section, Backspace back. "Check my path" draws the
// correct reading beside the student's and marks the first wrong turn with the reason. Everything is drawn in the
// picture's own points (perfcharts.js toPic), so the lines sit exactly on the FAA's.
import { esc, fmt, reduced } from './ui.js';
import { paSection, paAt, follow, readChart, toPic, fromPic, chartPath } from './perfcharts.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const STAGES = [
  { id: 'T', name: 'Temperature', hint: 'Slide along the °C scale to the outside air temperature.' },
  { id: 'PA', name: 'Pressure altitude', hint: 'Move up the temperature line to your pressure altitude, between the printed curves.' },
  { id: 'W', name: 'Weight', hint: 'Across to the reference line, then along the guide lines to the airplane\'s weight.' },
  { id: 'K', name: 'Wind', hint: 'Across to the next reference line, then along the headwind (or tailwind) lines to the wind component.' },
  { id: 'O', name: 'Obstacle', hint: 'Across to the last reference line (the ground roll), then along the guide lines to 50 ft (the total).' },
];
const BOX = [84, 124, 634, 379];   // the picture's crop on the turned page, in points (see the image notes in perf-akts.json)

/**
 * host: an element. m: the chart model. o: { img, label, truth: { oat, pa, weight, wind }, start (saved state),
 * onChange(state), names: { pa: 'from part 1' ... } }
 */
export function createReader(host, m, o) {
  const st = Object.assign({ stage: 0, T: 15, PA: 0, W: m.maxW, K: 0, tail: false, O: 0, checked: false }, o.start || {});
  const id = 'cr-' + Math.random().toString(36).slice(2, 7);
  host.classList.add('creader');
  host.innerHTML = `<ol class="cr-stages" aria-label="Sections of the graph">${STAGES.map((s, i) => `<li data-i="${i}"><button type="button" data-go="${i}"><span class="n">${i + 1}</span><span class="t">${s.name}</span><span class="v" data-v="${s.id}"></span></button></li>`).join('')}</ol>
    <div class="cr-scroll"><div class="cr-box" tabindex="0" role="group" aria-roledescription="performance chart reader" aria-label="${esc(o.label)}. Use the arrow keys to move the marker, Enter for the next section, Backspace to go back." aria-describedby="${id}-say">
      <svg class="cr-svg" viewBox="${BOX.join(' ')}" xmlns="http://www.w3.org/2000/svg">
        <image href="${esc(o.img)}" x="${BOX[0]}" y="${BOX[1]}" width="${BOX[2]}" height="${BOX[3]}" preserveAspectRatio="none"/>
        <g class="cr-glow"></g><path class="cr-right" d=""/><path class="cr-path" d=""/><g class="cr-wrong"></g>
        <g class="cr-mark"><circle class="cr-hit" r="14"/><circle class="cr-ring" r="6.5"/><circle class="cr-dot" r="2.6"/></g>
        <g class="cr-tag"><rect rx="3"/><text></text></g>
      </svg></div></div>
    <div class="cr-ctl">
      <p class="cr-hint" id="${id}-hint"></p>
      <div class="cr-wind" hidden><span>Which lines?</span><button type="button" data-fam="head" aria-pressed="true">Headwind</button><button type="button" data-fam="tail" aria-pressed="false">Tailwind</button></div>
      <div class="cr-step"><button type="button" class="btn sm ghost" data-nudge="-1" aria-label="Less">−</button><output class="cr-val" id="${id}-val" aria-live="off"></output><button type="button" class="btn sm ghost" data-nudge="1" aria-label="More">+</button></div>
      <div class="cr-nav"><button type="button" class="btn sm ghost" data-act="back">‹ Back</button><button type="button" class="btn sm" data-act="next">Next section ›</button></div>
    </div>
    <p class="sr" id="${id}-say" aria-live="polite"></p>
    <div class="cr-out" aria-live="polite"></div>`;
  const svg = host.querySelector('svg'), box = host.querySelector('.cr-box'), mark = host.querySelector('.cr-mark');
  const pathEl = host.querySelector('.cr-path'), rightEl = host.querySelector('.cr-right'), wrongG = host.querySelector('.cr-wrong'), glow = host.querySelector('.cr-glow');
  const tag = host.querySelector('.cr-tag'), say = host.querySelector(`#${id}-say`), out = host.querySelector('.cr-out');
  const P = (sec, val, d) => toPic(m, sec, val, d);
  const dBottom = m.cal.d0;

  // ------------------------------------------------------------- the reading so far
  const wind = () => (st.tail ? -st.K : st.K);
  const d1 = () => paSection(m, st.T, st.PA).d;
  const d2 = () => (st.W >= m.maxW ? d1() : follow(m.weight, m.maxW, st.W, d1()).d);
  const d3 = () => (st.K === 0 ? d2() : follow(st.tail ? m.tail : m.head, 0, st.K, d2()).d);
  const d4 = (h = st.O) => (h === 0 ? d3() : follow(m.obst, 0, h, d3()).d);
  function pts(upTo) {
    const out = [['T', st.T, dBottom]];
    if (upTo >= 1) out.push(['T', st.T, d1()]);
    if (upTo >= 2) { out.push(['W', m.maxW, d1()]); for (let i = 1; i <= 12; i++) { const w = m.maxW + ((st.W - m.maxW) * i) / 12; out.push(['W', w, follow(m.weight, m.maxW, w, d1()).d]); } }
    if (upTo >= 3) { out.push(['K', 0, d2()]); if (st.K > 0) out.push(['K', st.K, d3()]); }
    if (upTo >= 4) { out.push(['O', 0, d3()]); if (st.O > 0) out.push(['O', st.O, d4()]); }
    return out.filter((p) => Number.isFinite(p[2]));
  }
  const dstr = (list) => list.map((p, i) => { const q = P(...p); return `${i ? 'L' : 'M'}${q.u.toFixed(1)} ${q.v.toFixed(1)}`; }).join('');
  function markerAt() {
    const s = STAGES[st.stage].id;
    if (s === 'T') return P('T', st.T, dBottom);
    if (s === 'PA') return P('T', st.T, d1());
    if (s === 'W') return P('W', st.W, d2());
    if (s === 'K') return P('K', st.K, d3());
    return P('O', st.O, d4());
  }
  const valText = (s) => ({
    T: `${fmt(st.T, Number.isInteger(st.T) ? 0 : 1)} °C`, PA: `${fmt(st.PA, 0)} ft`, W: `${fmt(st.W, 0)} lb`,
    K: st.K === 0 ? 'calm' : `${fmt(st.K, st.K % 1 ? 1 : 0)} kt ${st.tail ? 'tail' : 'head'}`,
    O: st.O === 0 ? `ground roll ${fmt(Math.round(d3() / 5) * 5, 0)} ft` : `${fmt(st.O, 0)} ft: ${fmt(Math.round(d4() / 5) * 5, 0)} ft`,
  })[s];

  // the guide lines of the section being read glow, so the student sees which lines to follow
  function glowLines() {
    const s = STAGES[st.stage].id, fam = s === 'PA' ? m.pa.map((p) => ['T', p.c]) : s === 'W' ? m.weight.map((c) => ['W', c]) : s === 'K' ? (st.tail ? m.tail : m.head).map((c) => ['K', c]) : s === 'O' ? m.obst.map((c) => ['O', c]) : [];
    glow.innerHTML = fam.map(([sec, c]) => { const n = c.length === 2 ? 1 : 16; const pp = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; const x = c.length === 2 ? c[0][0] + (c[1][0] - c[0][0]) * t : u * u * u * c[0][0] + 3 * u * u * t * c[1][0] + 3 * u * t * t * c[2][0] + t * t * t * c[3][0]; const y = c.length === 2 ? c[0][1] + (c[1][1] - c[0][1]) * t : u * u * u * c[0][1] + 3 * u * u * t * c[1][1] + 3 * u * t * t * c[2][1] + t * t * t * c[3][1]; pp.push([sec, x, y]); } return `<path d="${dstr(pp)}"/>`; }).join('');
  }

  function draw(announce) {
    const s = STAGES[st.stage];
    pathEl.setAttribute('d', dstr(pts(st.stage)));
    const q = markerAt();
    if (Number.isFinite(q.u) && Number.isFinite(q.v)) { mark.setAttribute('transform', `translate(${q.u.toFixed(1)} ${q.v.toFixed(1)})`); mark.style.display = ''; } else mark.style.display = 'none';
    // the value next to the marker
    const tx = valText(s.id), t = tag.querySelector('text'), r = tag.querySelector('rect');
    t.textContent = tx; const w = tx.length * 5.6 + 10, flip = q.u > BOX[0] + BOX[2] - w - 20;
    const tu = flip ? q.u - w - 12 : q.u + 12, tv = Math.max(BOX[1] + 4, q.v - 22);
    r.setAttribute('x', tu); r.setAttribute('y', tv); r.setAttribute('width', w); r.setAttribute('height', 15);
    t.setAttribute('x', tu + 5); t.setAttribute('y', tv + 11);
    host.querySelectorAll('.cr-stages li').forEach((li, i) => { li.classList.toggle('on', i === st.stage); li.classList.toggle('done', i < st.stage); li.querySelector('.v').textContent = i <= st.stage ? valText(STAGES[i].id) : ''; li.querySelector('button').toggleAttribute('aria-current', i === st.stage); });
    host.querySelector(`#${id}-hint`).innerHTML = `<b>${st.stage + 1}. ${s.name}.</b> ${esc(s.hint)}`;
    host.querySelector(`#${id}-val`).textContent = tx;
    host.querySelector('.cr-wind').hidden = s.id !== 'K';
    host.querySelectorAll('[data-fam]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.fam === 'tail') === st.tail)));
    host.querySelector('[data-act="back"]').disabled = st.stage === 0;
    const nx = host.querySelector('[data-act="next"]'); nx.textContent = st.stage === 4 ? 'Check my path' : 'Next section ›';
    glowLines();
    if (announce) say.textContent = `${s.name}: ${tx}`;
    o.onChange?.(snapshot());
  }
  const snapshot = () => ({ stage: st.stage, T: st.T, PA: st.PA, W: st.W, K: st.K, tail: st.tail, O: st.O, checked: st.checked, groundRoll: st.stage >= 4 ? d3() : null, total: st.stage >= 4 && st.O >= m.obstacle ? d4() : null });

  // ------------------------------------------------------------- moving the marker
  const STEP = { T: 1, PA: 50, W: 10, K: 0.5, O: 5 };
  function setFromPoint(u, v) {
    const s = STAGES[st.stage].id;
    if (s === 'T') st.T = Math.round(clamp(fromPic(m, 'T', u, v).val, -40, 50));
    else if (s === 'PA') { const d = fromPic(m, 'T', u, v).d; const pa = paAt(m, st.T, d); if (Number.isFinite(pa)) st.PA = clamp(Math.round(pa / 50) * 50, 0, 10000); }
    else if (s === 'W') st.W = clamp(Math.round(fromPic(m, 'W', u, v).val / 10) * 10, m.minW, m.maxW);
    else if (s === 'K') st.K = clamp(Math.round(fromPic(m, 'K', u, v).val * 2) / 2, 0, st.tail ? m.maxTail : m.maxHead);
    else st.O = clamp(Math.round(fromPic(m, 'O', u, v).val / 5) * 5, 0, m.obstacle);
    if (st.checked) { st.checked = false; clearCheck(); }
    draw(false);
  }
  function nudge(dir) {
    const s = STAGES[st.stage].id, k = STEP[s] * dir;
    if (s === 'T') st.T = clamp(st.T + k, -40, 50); else if (s === 'PA') st.PA = clamp(st.PA + k, 0, 10000);
    else if (s === 'W') st.W = clamp(st.W + k, m.minW, m.maxW); else if (s === 'K') st.K = clamp(st.K + k, 0, st.tail ? m.maxTail : m.maxHead);
    else st.O = clamp(st.O + k, 0, m.obstacle);
    if (st.checked) { st.checked = false; clearCheck(); }
    draw(true);
  }
  function toSvg(e) { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const r = pt.matrixTransform(svg.getScreenCTM().inverse()); return { u: r.x, v: r.y }; }
  let drag = false;
  svg.addEventListener('pointerdown', (e) => { if (e.button > 0) return; drag = true; svg.setPointerCapture(e.pointerId); const p = toSvg(e); setFromPoint(p.u, p.v); e.preventDefault(); });
  svg.addEventListener('pointermove', (e) => { if (!drag) return; const p = toSvg(e); setFromPoint(p.u, p.v); });
  const up = () => { if (drag) { drag = false; say.textContent = `${STAGES[st.stage].name}: ${valText(STAGES[st.stage].id)}`; } };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  box.addEventListener('keydown', (e) => {
    const k = e.key;
    if (k === 'ArrowRight' || k === 'ArrowUp') { nudge(STAGES[st.stage].id === 'W' ? -1 : 1); e.preventDefault(); }
    else if (k === 'ArrowLeft' || k === 'ArrowDown') { nudge(STAGES[st.stage].id === 'W' ? 1 : -1); e.preventDefault(); }
    else if (k === 'PageUp' || k === 'PageDown') { for (let i = 0; i < 10; i++) nudge(k === 'PageUp' ? 1 : -1); e.preventDefault(); }
    else if (k === 'Enter') { next(); e.preventDefault(); }
    else if (k === 'Backspace') { back(); e.preventDefault(); }
    else if (STAGES[st.stage].id === 'K' && (k === 't' || k === 'h')) { st.tail = k === 't'; st.K = Math.min(st.K, st.tail ? m.maxTail : m.maxHead); draw(true); }
  });
  host.querySelectorAll('[data-nudge]').forEach((b) => b.addEventListener('click', () => nudge(+b.dataset.nudge * (STAGES[st.stage].id === 'W' ? -1 : 1))));
  host.querySelectorAll('[data-fam]').forEach((b) => b.addEventListener('click', () => { st.tail = b.dataset.fam === 'tail'; st.K = Math.min(st.K, st.tail ? m.maxTail : m.maxHead); if (st.checked) { st.checked = false; clearCheck(); } draw(true); }));
  host.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => { const i = +b.dataset.go; if (i <= st.stage) { st.stage = i; if (st.checked) { st.checked = false; clearCheck(); } draw(true); } }));
  function next() {
    if (st.stage < 4) {
      const s = STAGES[st.stage].id;
      if (s === 'PA' && !Number.isFinite(d1())) { say.textContent = 'That temperature and pressure altitude are off this chart.'; return; }
      st.stage++;
      if (STAGES[st.stage].id === 'W' && st.W > m.maxW) st.W = m.maxW;
      draw(true); return;
    }
    check();
  }
  function back() { if (st.stage > 0) { st.stage--; if (st.checked) { st.checked = false; clearCheck(); } draw(true); } }
  host.querySelector('[data-act="next"]').addEventListener('click', next);
  host.querySelector('[data-act="back"]').addEventListener('click', back);

  // ------------------------------------------------------------- checking the path against the right reading
  function clearCheck() { rightEl.setAttribute('d', ''); wrongG.innerHTML = ''; out.innerHTML = ''; host.classList.remove('checked'); }
  /** the first wrong turn: which section, and why (the usual mistakes by name) */
  function wrongTurns(t) {
    const W = [], n = o.names || {};
    if (Math.abs(st.T - t.oat) > 1) W.push({ s: 0, why: Math.abs(st.T - (t.oat * 9) / 5 - 32) <= 2 ? `You went up from ${st.T}: that is the temperature in °F. Read the °C scale: ${t.oat} °C.` : `The temperature is ${t.oat} °C (${esc(n.oat || 'from the METAR')}).` });
    if (Math.abs(st.PA - t.pa) > 60) W.push({ s: 1, why: Math.abs(st.PA - (t.elev ?? NaN)) <= 60 ? `You used the field elevation (${fmt(t.elev)} ft). The chart wants pressure altitude: ${fmt(t.pa)} ft.` : Math.abs(st.PA - (t.da ?? NaN)) <= 150 ? `You used the density altitude. The temperature section already corrects for temperature: enter pressure altitude, ${fmt(t.pa)} ft.` : `The pressure altitude is ${fmt(t.pa)} ft.` });
    if (Math.abs(st.W - t.weight) > 15) W.push({ s: 2, why: st.W >= m.maxW - 1 ? `You went straight across the weight section. Follow the guide lines to ${fmt(t.weight)} lb.` : `The weight is ${fmt(t.weight)} lb (${esc(n.weight || 'Step 7')}).` });
    const tw = t.wind < 0;
    if (st.tail !== tw && st.K > 0) W.push({ s: 3, why: tw ? 'This wind is a tailwind: use the dashed tailwind lines.' : `You followed the tailwind lines. This wind is a headwind on the runway: follow the headwind lines to ${fmt(Math.abs(t.wind), 1)} kt.` });
    else if (Math.abs(st.K - Math.abs(t.wind)) > 1) W.push({ s: 3, why: Math.abs(st.K - (t.windFull ?? NaN)) <= 0.6 ? `You used the whole wind speed (${t.windFull} kt). Only the headwind component, ${fmt(Math.abs(t.wind), 1)} kt, goes on this chart.` : `The ${tw ? 'tailwind' : 'headwind'} component is ${fmt(Math.abs(t.wind), 1)} kt.` });
    if (st.O < m.obstacle) W.push({ s: 4, why: 'You stopped at the reference line: that is the ground roll. The runway check needs the total over a 50 ft obstacle: follow the guide lines to 50 ft.' });
    return W;
  }
  function check() {
    const t = o.truth(), rp = chartPath(m, { oat: t.oat, pa: t.pa, weight: t.weight, wind: t.wind });
    rightEl.setAttribute('d', dstr(rp.P.filter((p) => Number.isFinite(p[2]))));
    const W = wrongTurns(t);
    st.checked = true; host.classList.add('checked');
    const sp = pts(4);
    // a red ring on the chart where the first wrong turn starts
    if (W.length) { const i = W[0].s, at = i === 0 ? P('T', st.T, dBottom) : i === 1 ? P('T', st.T, d1()) : i === 2 ? P('W', st.W, d2()) : i === 3 ? P('K', st.K, d3()) : P('O', st.O, d4()); wrongG.innerHTML = `<circle cx="${at.u.toFixed(1)}" cy="${at.v.toFixed(1)}" r="11"/>`; }
    void sp;
    const r = rp.r, mine = { gr: d3(), tot: st.O >= m.obstacle ? d4() : null };
    out.innerHTML = `<div class="fb ${W.length ? 'no' : 'ok'}"><b>${W.length ? 'A wrong turn.' : 'That is the reading.'}</b> ${W.length ? `<span>${W[0].why}</span>${W.length > 1 ? `<ul>${W.slice(1).map((x) => `<li>${x.why}</li>`).join('')}</ul>` : ''}` : 'Every section matches.'}
      <p class="cr-nums"><span class="mine">Your path: ground roll <b>${fmt(Math.round(mine.gr / 5) * 5)} ft</b>${mine.tot ? `, total <b>${fmt(Math.round(mine.tot / 5) * 5)} ft</b>` : ''}</span><span class="right">The reading: ground roll <b>${fmt(Math.round(r.groundRoll / 5) * 5)} ft</b>, total over 50 ft <b>${fmt(Math.round(r.total / 5) * 5)} ft</b></span></p>
      <p class="small">On the chart: <span class="key mine"></span> your path · <span class="key right"></span> the correct reading.</p></div>`;
    say.textContent = W.length ? 'A wrong turn: ' + W[0].why.replace(/<[^>]+>/g, '') : 'Your path matches the correct reading.';
    o.onCheck?.({ ok: !W.length, wrong: W, mine, right: r });
    o.onChange?.(snapshot());
  }

  /** play the right reading (for "Show me"): sets the marker to each section in turn */
  function showMe() {
    const t = o.truth(); Object.assign(st, { T: t.oat, PA: Math.round(t.pa / 50) * 50, W: Math.round(t.weight / 10) * 10, K: Math.round(Math.abs(t.wind) * 2) / 2, tail: t.wind < 0, O: m.obstacle, checked: false });
    clearCheck();
    if (reduced()) { st.stage = 4; draw(true); check(); return; }
    st.stage = 0; draw(true); let i = 0;
    const tick = () => { if (i < 4) { i++; st.stage = i; draw(true); setTimeout(tick, 650); } else check(); };
    setTimeout(tick, 650);
  }
  draw(false);
  if (st.checked) check();
  return { state: () => snapshot(), check, showMe, set: (p) => { Object.assign(st, p); draw(false); }, el: host };
}
