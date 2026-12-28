// Section 5's workspace figures, as the dock shows them. Every pane is drawn from one context (ui.js ctx()): the same
// loading and conditions drive the worksheet, the CG graph, the conditions card, the handbook table, the runway and the
// climb picture, so a change anywhere shows up everywhere. Test hides what would give an answer away (x.hide).
import { AC, ST, NOTES, TABLES, fmt, explainRow, where, tableFor, climbRate, isaTemp, daExact } from './data.js';
import { roseHTML, xwHTML, powHTML } from './faapanes.js';
import { envelopeSVG, loadingGraphSVG, tableHTML, lookupSteps, runwaySVG, climbSVG, daChartSVG, climbTableHTML, tfdTableHTML, cruiseTableHTML, esc } from './charts.js';

export const PANES = {
  ws: 'Worksheet', env: 'CG envelope', lg: 'Loading graph', cond: 'Conditions', table: 'Handbook table', rwy: 'Runway',
  da: 'Density altitude', climbtab: 'Climb table', tfd: 'Time, fuel, distance', cruise: 'Cruise table', climb: 'Climb side view',
  rose: 'Runway and wind', xw: 'Crosswind chart', pow: 'Cruise power table',
};
// which pane shows a thing a worked example points at
export function paneOf(from) {
  const k = String(from || '').split(':')[0];
  return { seat: 'ws', st: 'ws', row: 'ws', lim: 'env', point: 'env', cond: 'cond', da: 'da', tab: 'table', rowp: 'table', col: 'table', cell: 'table', note: 'table', rwy: 'rwy', ctab: 'climbtab', cruise: 'cruise', xw: 'xw', pow: 'pow' }[k] || null;
}
const COLORS = { front: 'var(--front)', rear: 'var(--rear)', b1: 'var(--b1)', b2: 'var(--b2)', fuel: 'var(--fuel)', empty: '#8A949B' };
const FAILS = { weight: 'over the 2,550 lb takeoff weight', ramp: 'over the 2,558 lb ramp weight', cg: 'takeoff CG outside the envelope', bag1: 'Area 1 over 120 lb', bag2: 'Area 2 over 50 lb', bags: 'baggage over 120 lb combined', fuel: 'more fuel than the tanks hold', lw: 'over the landing weight', lcg: 'landing CG outside the envelope' };
const Q = '<span class="q" title="Hidden: work it out">?</span>';

// ---------------------------------------------------------------- the worksheet
export function worksheetHTML(x) {
  const { c, hide, W } = x, em = x.emph || '', evOn = W.evPick, prev = x.prevC;
  const prevRow = (id) => prev?.rows.find((r) => r.id === id);
  const evCls = (id) => [em === id ? 'ev' : '', W.evRight?.includes?.(id) ? 'evright' : '', W.evWrong === id ? 'evwrong' : '', W.evSel === id ? 'evsel' : ''].filter(Boolean).join(' ');
  const row = (r) => {
    const sel = W.sel === r.id || (r.id === 'front' && em === 'seat:pilot') || em === 'st:' + r.id, over = !hide.checks && r.max && r.w > r.max;
    // a worked example points at one number: the weight (seat:pilot) or the arm (st:<row>) of the row
    const emW = r.id === 'front' && em === 'seat:pilot', emA = em === 'st:' + r.id;
    const hm = hide.moments && !r.given, p = prevRow(r.id), chW = p && Math.abs(p.w - r.w) > 1e-6, chM = p && Math.abs(p.m - r.m) > 1e-6;
    const items = r.items && r.items.filter((i) => i[1] > 0).length ? `<small>${r.items.filter((i) => i[1] > 0).map(([n, w]) => `${esc(n)} ${fmt(w)}`).join(' · ')}</small>` : '';
    return `<tr class="r${sel ? ' sel' : ''}${over ? ' over' : ''} ${evCls('row:' + r.id)}" tabindex="0" data-ev="row:${r.id}" data-st="${r.id}" data-k="row:${r.id}">
      <td><span class="dot" style="background:${COLORS[r.id] || '#8A949B'}"></span>${esc(r.name)}${items}</td>
      <td class="${chW ? 'chg' : ''}${emW ? ' em' : ''}">${chW ? `<del>${fmt(p.w, 1)}</del>` : ''}${fmt(r.w, 1)}</td><td class="${emA ? 'em' : ''}">${fmt(r.arm, r.given ? 2 : 1)}</td>
      <td class="${chM && !hm ? 'chg' : ''}">${hm ? Q : fmt(r.m, 0)}</td><td class="${chM && !hm ? 'chg' : ''}">${hm ? Q : (chM ? `<del>${fmt(p.m / 1000, 2)}</del>` : '') + fmt(r.m / 1000, 2)}</td></tr>`;
  };
  const ht = hide.totals;
  const tot = (id, name, w, m, cls = 'tot', pw = null, pm = null) => {
    const chW = pw != null && Math.abs(pw - w) > 1e-6, chM = pm != null && Math.abs(pm - m) > 1e-6;
    return `<tr class="${cls} ${evCls('row:' + id)}" tabindex="0" data-ev="row:${id}" data-st="${id}" data-k="row:${id}"><td>${name}</td><td class="${chW && !ht ? 'chg' : ''}">${ht ? Q : (chW ? `<del>${fmt(pw, 1)}</del>` : '') + fmt(w, 1)}</td><td>${ht ? '' : w ? fmt(m / w, 2) : '—'}</td><td>${ht ? Q : fmt(m, 0)}</td><td class="${chM && !ht ? 'chg' : ''}">${ht ? Q : (chM ? `<del>${fmt(pm / 1000, 2)}</del>` : '') + fmt(m / 1000, 2)}</td></tr>`;
  };
  let h = '';
  // the summary line: weight, CG and the verdict (hidden in Test when they are the answer)
  const z = where(c.takeoff.cg, Math.min(c.takeoff.w, AC.maxTakeoff));
  h += `<div class="sumbar">${ht ? '<span>Takeoff weight ' + Q + '</span><span>CG ' + Q + '</span>' : `<span>Takeoff <b>${fmt(c.takeoff.w, 0)} lb</b></span><span>CG <b>${fmt(c.takeoff.cg, 2)} in</b></span>`}${hide.checks ? '' : c.ok ? `<span class="good">Every check passes</span>${z.near ? '<span class="near">CG within 0.25 in of a limit</span>' : ''}` : `<span class="bad">Fails: ${c.failed.map((f) => esc(FAILS[f.id] || f.name)).join('; ')}</span>`}</div>`;
  h += `<div class="wswrap"><table class="wst${evOn ? ' evpick' : ''}"><thead><tr><th>Item</th><th>Weight (lb)</th><th>Arm (in)</th><th>Moment (lb-in)</th><th><span class="lg">Moment </span>÷ 1,000</th></tr></thead><tbody>`;
  for (const r of c.rows) h += row(r);
  h += tot('ramp', 'Ramp weight and moment', c.ramp.w, c.ramp.m, 'tot', prev?.ramp.w, prev?.ramp.m);
  if (W.S.taxi) h += `<tr class="r ${evCls('row:taxi')}" tabindex="0" data-ev="row:taxi" data-st="taxi" data-k="row:taxi"><td>Start, taxi and runup fuel<small>handbook allowance</small></td><td>−8.0</td><td>48.0</td><td>−384</td><td>−0.38</td></tr>`;
  h += tot('takeoff', 'Takeoff weight and moment', c.takeoff.w, c.takeoff.m, 'tot', prev?.takeoff.w, prev?.takeoff.m);
  h += `<tr class="cg ${evCls('row:cg')}" tabindex="0" data-ev="row:cg" data-st="cg" data-k="row:cg"><td>Takeoff CG = moment ÷ weight</td><td colspan="4">${ht ? Q : `${fmt(c.takeoff.m, 0)} ÷ ${fmt(c.takeoff.w, 1)} = <b>${fmt(c.takeoff.cg, 2)} in</b>${prev && Math.abs(prev.takeoff.cg - c.takeoff.cg) > 0.005 ? ` <small>was ${fmt(prev.takeoff.cg, 2)} in</small>` : ''}`}</td></tr>`;
  if (W.S.burnGal > 0) {
    h += `<tr class="r ${evCls('row:burn')}" tabindex="0" data-ev="row:burn" data-st="burn" data-k="row:burn"><td>Fuel used in flight (${fmt(c.burn.gal, 1)} gal)</td><td>${fmt(c.burn.w, 1)}</td><td>48.0</td><td>${fmt(c.burn.m, 0)}</td><td>${fmt(c.burn.m / 1000, 2)}</td></tr>`;
    h += tot('landing', 'Landing weight and moment', c.landing.w, c.landing.m);
    h += `<tr class="cg ${evCls('row:lcg')}" tabindex="0" data-ev="row:lcg" data-st="lcg" data-k="row:lcg"><td>Landing CG</td><td colspan="4">${ht ? Q : `${fmt(c.landing.m, 0)} ÷ ${fmt(c.landing.w, 1)} = <b>${fmt(c.landing.cg, 2)} in</b>`}</td></tr>`;
  }
  h += '</tbody></table></div>';
  // how the selected row was worked out
  const sel = c.rows.find((r) => r.id === W.sel);
  if (sel && !(hide.moments && !sel.given)) h += `<div class="inspect"><b>${esc(sel.name)}:</b> ${explainRow(sel).lines.map(esc).join('<br>')}${ST[sel.id]?.why ? `<br><span class="pnote">${esc(ST[sel.id].why)}</span>` : ''}</div>`;
  else if (['ramp', 'takeoff'].includes(W.sel) && !ht) { const t = W.sel === 'ramp' ? c.ramp : c.takeoff; h += `<div class="inspect"><b>${W.sel === 'ramp' ? 'Ramp' : 'Takeoff'}:</b> add the weight column: ${c.rows.map((r) => fmt(r.w, 1)).join(' + ')}${W.sel === 'takeoff' ? ' − 8.0' : ''} = ${fmt(t.w, 1)} lb. Add the moment column the same way: ${fmt(t.m, 0)} lb-in.</div>`; }
  if (!hide.checks) h += `<div class="checks" aria-label="Checks">${c.checks.map((k) => `<button type="button" class="${k.ok ? 'ok' : 'no'}" data-check="${k.id}" title="${esc(k.say)}">${k.ok ? '✓' : '✗'} ${esc(k.name)}</button>`).join('')}</div>`;
  return h;
}

// ---------------------------------------------------------------- the CG envelope
export function envHTML(x) {
  const { c, hide, W } = x, em = x.emph || '', pts = [];
  if (!hide.point) {
    pts.push({ id: 'takeoff', cg: c.takeoff.cg, w: c.takeoff.w, kind: 'takeoff', label: 'Takeoff', active: em === 'point:takeoff' || W.evRight?.includes?.('point:takeoff') });
    if (W.S.burnGal > 0) pts.push({ id: 'landing', cg: c.landing.cg, w: c.landing.w, kind: 'landing', label: 'Landing', active: em === 'point:landing' });
    if (x.prevC && (Math.abs(x.prevC.takeoff.cg - c.takeoff.cg) > 0.005 || Math.abs(x.prevC.takeoff.w - c.takeoff.w) > 0.5)) pts.unshift({ id: 'prev', cg: x.prevC.takeoff.cg, w: x.prevC.takeoff.w, kind: 'prev', label: `Before: ${fmt(x.prevC.takeoff.cg, 1)} in` });
  } else if (W.showTakeoff) pts.push({ id: 'takeoff', cg: c.takeoff.cg, w: c.takeoff.w, kind: 'takeoff', label: 'Takeoff' });
  if (W.answerPt) pts.push({ id: 'answer', cg: W.answerPt.cg, w: W.answerPt.w, kind: 'answer', label: W.answerPt.label || 'Answer' });
  if (W.guess) pts.push({ kind: 'guess', cg: W.guess.cg, w: W.guess.w, label: 'Your point' }); // its numbers are in the panel
  const lim = em.startsWith('lim:') ? em.slice(4) : null;
  const path = !hide.point && W.S.burnGal > 0 ? [{ cg: c.takeoff.cg, w: c.takeoff.w }, { cg: c.landing.cg, w: c.landing.w }] : null;
  const arrows = W.setup?.arrows ? { cg: c.takeoff.cg, w: c.takeoff.w, right: W.arrowRight, wrong: W.arrowWrong, sel: W.evSel?.startsWith('arrow:') ? W.evSel.slice(6) : null } : null;
  const prevPt = pts.find((q) => q.kind === 'prev'), move = prevPt && !W.S.burnGal ? { from: { cg: prevPt.cg, w: prevPt.w }, to: { cg: c.takeoff.cg, w: c.takeoff.w } } : null;
  let svg = envelopeSVG({ mode: W.envMode, points: pts, cursor: W.plotting && W.cursor ? W.cursor : null, path, emph: lim || (em === 'env' ? 'env' : null), arrows, move });
  if (W.evPick) svg = svg.replace(/ data-ev="/g, ' tabindex="0" role="button" data-ev="');
  const cls = W.plotting ? ' plotting' : '', evc = W.evPick ? ' evpick' : '';
  return `<div class="envwrap" ${W.plotting ? 'tabindex="0" role="application" aria-label="CG graph: click to place your point, or use the arrow keys and Enter"' : ''} data-k="envplot">${svg.replace('class="fig envsvg"', `class="fig envsvg${cls}${evc}"`)}</div>
    <p class="pnote">${W.envMode === 'moment' ? 'Moment envelope: the same limits drawn against moment ÷ 1,000. ' : ''}Filled circle with a tick: inside. Red diamond with a cross: outside, with a dashed line to the limit it breaks. Amber ring: inside but within 0.25 in of a limit.${prevPt ? ' Hollow circle: before your last change.' : ''} Limits: TCDS 3A12, normal category.</p>`;
}

// ---------------------------------------------------------------- the conditions card
export function condHTML(x) {
  const { P, p, hide, W } = x, em = x.emph || '', pp = x.prevP, known = P.known || {};
  const ro = hide.readouts;
  const items = [
    ['elev', 'Field elevation', `${fmt(P.elev)} ft`, pp && pp.P.elev !== P.elev ? `${fmt(pp.P.elev)} ft` : null],
    ['altim', 'Altimeter setting', known.altim === false ? 'not reported' : `${P.altim.toFixed(2)} inHg`, pp && pp.P.altim !== P.altim ? pp.P.altim.toFixed(2) : null],
    ['pa', 'Pressure altitude', ro ? null : known.altim === false ? 'unknown' : `${fmt(p.pa)} ft`, pp && Math.abs(pp.pa - p.pa) > 0.5 && !ro ? `${fmt(pp.pa)} ft` : null, true],
    ['oat', 'Outside air temperature', known.oat === false ? 'not reported' : `${fmt(P.oat)} °C`, pp && pp.P.oat !== P.oat ? `${fmt(pp.P.oat)} °C` : null],
    ['isa', 'Standard temperature there', ro ? null : `${fmt(p.isa, 1)} °C`, null, true],
    ['da', 'Density altitude', ro ? null : known.oat === false || known.altim === false ? 'unknown' : `${fmt(p.da, 0)} ft`, pp && Math.abs(pp.da - p.da) > 1 && !ro ? `${fmt(pp.da, 0)} ft` : null, true],
    ['wind', 'Wind along the runway', known.wind === false ? 'not reported' : P.wind > 0 ? `${fmt(P.wind)} kt headwind` : P.wind < 0 ? `${fmt(-P.wind)} kt tailwind` : 'calm', pp && pp.P.wind !== P.wind ? (pp.P.wind > 0 ? `${pp.P.wind} kt head` : pp.P.wind < 0 ? `${-pp.P.wind} kt tail` : 'calm') : null],
    ['surf', 'Runway surface', P.grass ? 'dry grass' : 'paved, dry', pp && pp.P.grass !== P.grass ? (pp.P.grass ? 'grass' : 'paved') : null],
    ['rwy', 'Runway available', `${fmt(P.rwy)} ft`, pp && pp.P.rwy !== P.rwy ? `${fmt(pp.P.rwy)} ft` : null],
    ['obst', P.kind === 'landing' ? 'Obstacle before the threshold' : 'Obstacle at the end', P.obstacle ? '50 ft trees' : 'none', null],
    ['margin', 'Your planning margin', `${fmt(P.margin * 100)}%`, pp && pp.P.margin !== P.margin ? `${fmt(pp.P.margin * 100)}%` : null],
    ['w', P.kind === 'landing' ? 'Landing weight (from the loading)' : 'Takeoff weight (from the loading)', `${fmt(x.weight, 0)} lb`, null],
  ];
  const evc = (id) => [em === 'cond:' + id ? 'em' : '', W.condSel?.includes?.('cond:' + id) ? 'on' : '', W.condRight?.includes?.('cond:' + id) ? 'right' : '', W.condWrong?.includes?.('cond:' + id) ? 'wrong' : ''].filter(Boolean).join(' ');
  let h = `<p class="ctitle">${P.kind === 'landing' ? 'Landing' : 'Takeoff'} conditions${hide.readouts ? ' <small>(computed values hidden)</small>' : ''}</p><div class="cgrid">`;
  for (const [id, name, val, was, computed] of items) {
    h += `<button type="button" class="ci ${computed ? 'comp' : ''} ${was ? 'chg' : ''} ${evc(id)}" data-ev="cond:${id}" data-k="cond:${id}"><span>${esc(name)}</span><b>${val == null ? Q : esc(val)}</b>${was ? `<small>was ${esc(was)}</small>` : ''}</button>`;
  }
  h += '</div>';
  if (!p.ok && p.msg && !hide.markers) h += `<p class="warnline">${esc(p.msg)}</p>`;
  else if (p.tab && !hide.trace) h += `<p class="pnote">Table: ${esc(p.tab.name)} (the one at or above ${fmt(x.weight, 0)} lb). Enter it with the pressure altitude and the temperature, not the density altitude.</p>`;
  return h;
}

// ---------------------------------------------------------------- the handbook table, traced
export function tablePaneHTML(x) {
  const { P, p, hide, W } = x, em = x.emph || '';
  let tab = W.tableId ? TABLES[W.tableId] : p.tab || tableFor(P.kind, x.weight) || TABLES.to2550;
  const parts = em.split(':');
  if (parts[0] === 'tab' || parts[0] === 'rowp' || parts[0] === 'col' || parts[0] === 'cell') tab = TABLES[parts[1]] || tab;
  const col = P.obstacle ? 1 : 0;
  const lk = !hide.trace && p.chart && p.tab === tab ? (col ? p.chart.lookT : p.chart.look) : null;
  const o = { look: lk, col, pick: !!W.cellPick && !W.cellDone, sel: W.cellSel, wrong: W.cellWrong, right: W.cellRight, cells: W.cells || null, wrongs: W.cellsWrong || null, capEm: parts[0] === 'tab' };
  // the emphasis: one line of a worked example, or (a chart traced step by step) every line so far
  for (const e of W.emphList || [em]) {
    const q = e.split(':');
    if (q[0] === 'tab') o.capEm = true;
    if (q[0] === 'rowp') o.rowEm = +q[2];
    if (q[0] === 'col') o.colEm = +q[2];
    if (q[0] === 'cell') { const [i, j, c] = q[2].split(',').map(Number); if (W.emphList) o.cells = [...(o.cells || []), [i, j, c]]; else o.right = [i, j, c]; }
  }
  let h = tableHTML(tab, o);
  const notes = NOTES[tab.kind] || [];
  h += `<ul class="tnotes${em === 'note:' + tab.kind ? ' em' : ''}">${notes.map((n) => `<li>Note: ${esc(n)}</li>`).join('')}</ul>`;
  if (lk && lk.ok && !hide.trace) h += `<p class="pnote"><b>How it was read</b> (${col ? 'total to clear 50 ft' : 'ground roll'}, ${fmt(p.paUsed)} ft, ${fmt(P.oat)} °C):</p><ol class="steps-list">${lookupSteps(tab, lk, p.paUsed, P.oat, col).map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`;
  h += `<p class="flagline">Transcribed table: a third party’s copy of the 172S Section 5 table, cross-checked against the Information Manual’s summary figures. Use your own airplane’s POH.</p>`;
  return h;
}

// ---------------------------------------------------------------- the runway, to scale
export function rwyHTML(x) {
  const { p, P, hide, W } = x, em = x.emph || '';
  const marks = W.setup?.rwyMarks ? { right: W.markRight, wrong: W.markWrong, sel: W.evSel?.startsWith('mark:') ? W.evSel.slice(5) : null } : null;
  let svg = runwaySVG(p, { hide: hide.markers, compare: x.prevP && x.prevP.ok ? x.prevP : null, emph: em === 'rwy:total' ? 'total' : em === 'rwy:gr' ? 'gr' : null, marks });
  if (W.evPick) svg = svg.replace(/ data-ev="/g, ' tabindex="0" role="button" data-ev="');
  let h = `<div class="${W.evPick ? 'evpick' : ''}">${svg.replace('class="fig rwysvg"', `class="fig rwysvg${W.evPick ? ' evpick' : ''}"`)}</div>`;
  if (!hide.markers && p.ok) {
    h += `<p class="pnote"><b>The distance that answers it:</b> ${P.obstacle ? (P.kind === 'landing' ? 'the total from 50 ft (trees before the threshold)' : 'the total to clear 50 ft (trees at the end)') : 'the ground roll (nothing to clear)'}: ${fmt(p.need, 0)} ft. With your ${fmt(P.margin * 100)}% margin: ${fmt(p.withMargin, 0)} ft against ${fmt(P.rwy)} ft available.
      <b class="${p.fits ? 'okc' : 'noc'}">${p.fits ? 'Fits with the margin.' : p.fitsChart ? 'Fits only without the margin.' : 'Does not fit even by the chart.'}</b></p>`;
    if (p.cor.steps.length) h += `<ul class="steps-list">${p.cor.steps.map((s) => `<li>${esc(s.say)}</li>`).join('')}</ul>`;
    if (x.prevP && x.prevP.ok && Math.abs(x.prevP.need - p.need) > 0.5) h += `<p class="pnote">Faint markers: before (${fmt(x.prevP.need, 0)} ft). Now: ${fmt(p.need, 0)} ft, ${p.need > x.prevP.need ? '+' : '−'}${fmt(Math.abs(p.need - x.prevP.need), 0)} ft.</p>`;
  } else if (!p.ok && !hide.markers) h += `<p class="warnline">${esc(p.msg || 'No distance.')}</p>`;
  h += '<p class="pnote">Drawn to scale along the runway. The side view under it is not to scale in height. The margin is a personal minimum (this course uses 50%); the FAA sets none for private flights.</p>';
  return h;
}

// ---------------------------------------------------------------- climb, cruise, loading graph, density altitude
export function climbPlanes(x) {
  if (x.W.setup?.climb) return x.W.setup.climb;
  const r = climbRate(Math.max(0, x.p.pa), x.P.oat); if (r == null) return [];
  const gs = Math.max(30, 73 - x.P.wind), out = [{ fpm: Math.round(r), gs, name: x.P.wind ? `Today (${x.P.wind > 0 ? x.P.wind + ' kt headwind' : -x.P.wind + ' kt tailwind'})` : 'Today, no wind', cls: '' }];
  if (x.P.wind) out.push({ fpm: Math.round(r), gs: 73, name: 'No wind', cls: 'b' });
  return out;
}
export function climbHTML(x) {
  const planes = climbPlanes(x), ridge = x.W.setup?.ridge || null;
  const maxNm = Math.max(4, Math.min(10, ...planes.map((p) => 3000 / ((p.fpm * 60) / p.gs) + 0.5)));
  return climbSVG({ planes, ridge, nmMax: Math.ceil(ridge ? Math.max(5, maxNm) : maxNm), hide: x.hide.readouts }) + '<p class="pnote">Rate of climb is per minute (the dots are one minute apart); the gradient is per mile over the ground. The same rate into a headwind makes a steeper path. Course simplification: groundspeed = 73 KIAS climb speed ± the wind.</p>';
}
export function climbTabHTML(x) {
  const em = x.emph || ''; const hit = em.startsWith('ctab:') ? em.slice(5).split(',').map(Number) : null;
  return climbTableHTML({ hit }) + '<p class="flagline">Transcribed table (third-party copy of the 172S Section 5 table).</p>';
}
export function tfdHTML(x) { return tfdTableHTML({ hit: x.W.setup?.tfdHit || [] }) + '<p class="flagline">Transcribed table (third-party copy of the 172S Section 5 table).</p>'; }
export function cruiseHTML(x) { const em = x.emph || ''; return cruiseTableHTML({ hit: em.startsWith('cruise:') ? +em.slice(7) : null }) + '<p class="flagline">Transcribed table (third-party copy of the 172S Section 5 table). Rows shown: standard temperature only.</p>'; }
export function lgHTML(x) {
  const tr = x.W.setup?.lg || (x.W.sel && ST[x.W.sel] && x.c.rows.find((r) => r.id === x.W.sel)?.w > 0 ? { st: x.W.sel, w: x.c.rows.find((r) => r.id === x.W.sel).w } : null);
  return loadingGraphSVG({ trace: tr, hideRead: x.hide.readouts, emph: tr?.st }) + '<p class="pnote">Redrawn from the arms: each line is weight × arm. Find the weight, go across to the station’s line, then down to read moment ÷ 1,000.</p>';
}
export function daHTML(x) {
  const { p, P, hide } = x, show = !hide.trace || x.emph === 'da:trace';
  return daChartSVG({ trace: show ? { pa: p.pa, oat: P.oat } : null, hideRead: hide.readouts }) + `<p class="pnote">Computed from the standard atmosphere (a course chart, not a Cessna page). The green dashed line is a standard day: on it, density altitude equals pressure altitude. ${show && !hide.readouts ? `Here: ${fmt(p.pa)} ft and ${fmt(P.oat)} °C give ${fmt(p.da, 0)} ft (rule of thumb: ${fmt(p.pa + 120 * (P.oat - isaTemp(p.pa)), 0)} ft).` : ''}</p>`;
}

export function renderPane(id, x) {
  try {
    switch (id) {
      case 'ws': return worksheetHTML(x); case 'env': return envHTML(x); case 'cond': return condHTML(x); case 'table': return tablePaneHTML(x);
      case 'rwy': return rwyHTML(x); case 'da': return daHTML(x); case 'climb': return climbHTML(x); case 'climbtab': return climbTabHTML(x);
      case 'tfd': return tfdHTML(x); case 'cruise': return cruiseHTML(x); case 'lg': return lgHTML(x);
      case 'rose': return roseHTML(x); case 'xw': return xwHTML(x); case 'pow': return powHTML(x);
      default: return '';
    }
  } catch (e) { console.error(e); return `<p class="warnline">This figure could not be drawn (${esc(e.message)}).</p>`; }
}
export { daExact };
