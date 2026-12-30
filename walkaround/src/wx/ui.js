// Section 6, Weather and Weather Reports: the page. One engine runs Study steps and Test questions: both show a 3D
// scene (or hide it), raw reports whose groups can be selected, and figures; both mark the evidence after an answer.
import * as TF from '../../../assets/ready/testfacts.js';
import { createScene } from './scene.js';
import { rep, caseOf, T, TERMS, CHAPTERS, fbOf } from './data.js';
import { zHM, local, fmtInt } from './codes.js';
import { wxOf, wxOfGroup } from './derive.js';
import { marksFor } from './marks.js';
import { pane, TABS, badge, sayCell } from './panes.js';
import { LESSONS } from './lessons.js';
import { BANK, TOPICS, TEST_N } from './bank.js';
import { initFallback, threeReady, fail as fail3d, isFallback } from '../fallback3d.js';
import FBP from './fb-pics.json';
import { passLine } from '../passline.js';
import { marker } from '../mistakes.js';
import * as Q from '../../../assets/ready/qcard.js';

const KEY = 'aviation-academy-weather-v1';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tx = (s) => String(s).replace(/\[\[(\w+)(?:\|([^\]]+))?\]\]/g, (m, k, t) => { if (!TERMS[k]) throw new Error('no term ' + k); return `<button class="term" data-term="${k}" aria-expanded="false">${t || TERMS[k][0].toLowerCase()}</button>`; });
const paras = (t, f = tx) => [].concat(t || []).map((x) => `<p>${f(x)}</p>`).join('');
const KIND = { see: 'Look', worked: 'Example', guided: 'Your turn', fresh: 'On your own', try: 'Experiment' };
const STEPS_TOTAL = LESSONS.reduce((n, l) => n + l.steps.length, 0);

export function tokKey(t, all) { if (t.kind === 'sky' || t.kind === 'wx' || t.kind === 'rvr' || t.kind === 'other') return t.kind + all.filter((x) => x.kind === t.kind && x.i < t.i && x.gi === t.gi).length; return t.kind; }
// every selectable thing in a report: id -> { raw, name, say }
export function tokensOf(id) {
  const r = rep(id), out = [];
  if (r.kind === 'taf') { for (const t of r.tokens) { const hdr = t.gi < 0 || t.kind === 'valid'; out.push({ id: hdr ? `${id}#${t.kind}` : `${id}#g${t.gi}.${tokKey(t, r.tokens)}`, t, gi: hdr ? -1 : t.gi, line: t.line }); } }
  else for (const t of r.tokens) out.push({ id: `${id}#${tokKey(t, r.tokens)}`, t });
  return out;
}
const repName = (r) => (r.kind === 'metar' ? `${r.station} ${r.type === 'SPECI' ? 'special report (SPECI)' : 'report (METAR)'}` : r.kind === 'taf' ? `${r.station} forecast (TAF)` : 'Pilot report (PIREP)');
// what a question lets you select
export function optsOf(q) {
  if (q.type === 'choice') return q.c.map((_, i) => 'c' + i);
  if (q.type === 'token') return [].concat(q.in || q.rp).flatMap((id) => tokensOf(id).map((x) => x.id));
  if (q.type === 'group') return [].concat(q.in).flatMap((id) => rep(id).groups.map((g) => `${id}#g${g.gi}`));
  if (q.type === 'cell') { const [cid, ks] = q.fb; return ks.flatMap((k) => { const f = fbOf(cid, k); return f.rows.flatMap((r) => f.alts.map((a) => `${cid}.fb${k}#${r.id}@${a}`)); }); }
  return q.opts.map((o) => o[0]);
}
export function labelOf(q, id) {
  if (q.type === 'choice') return q.c[+id.slice(1)].t;
  if (q.type === 'pick') { const o = q.opts.find((x) => x[0] === id); return o ? o[1] : id; }
  if (q.type === 'cell') return sayCell(id).split(':')[0] + ' (' + id.split('#')[1].replace('@', ' at ') + ' ft)';
  const [rid, key] = id.split('#'), r = rep(rid);
  if (q.type === 'group') { const g = r.groups[+key.slice(1)]; return (g.type === 'BASE' ? '' : '') + g.raws.join(' '); }
  const x = tokensOf(rid).find((k) => k.id === id); return x ? x.t.raw : id;
}
export function whyOf(q, id) {
  if (q.type === 'choice') return q.c[+id.slice(1)].w || '';
  if (q.type === 'pick') { const o = q.opts.find((x) => x[0] === id); return (o && o[2]) || ''; }
  const key = id.split('#')[1], w = q.why || {}; if (w[id]) return w[id]; if (w[key]) return w[key];
  if (q.type === 'cell') return `${sayCell(id)} ${w._ || ''}`;
  if (q.type === 'group') { const g = rep(id.split('#')[0]).groups[+key.slice(1)]; return `That group covers ${zHM(g.from)} on day ${new Date(g.from).getUTCDate()} to ${zHM(g.to)} on day ${new Date(g.to).getUTCDate()}${g.type === 'TEMPO' ? ', and only at times' : g.type === 'PROB' ? `, with a ${g.prob} percent chance` : ''}. ${w._ || ''}`; }
  const x = tokensOf(id.split('#')[0]).find((k) => k.id === id); return x ? `${x.t.raw} is the ${x.t.name.toLowerCase()} group. ${w._ || ''}` : w._ || '';
}
// the question for the course's list of mistakes; its reports go with it, its pictures do not
function mistake(q) {
  const raw = (q.rp || []).map((r) => { try { return rep(r).raw || ''; } catch { return ''; } }).filter(Boolean).join('\n'), one = q.type === 'choice';
  return { q: q.stem, d: raw, ...(one ? { c: q.c.map((c) => c.t), a: q.ok, w: q.c.map((c) => c.w) } : { show: labelOf(q, [].concat(q.ok)[0]) }), why: q.ex, src: q.ref, go: `weather/#study/${q.study}`, pic: !!(q.sc || q.pn) };
}
const mark = marker('weather', BANK, mistake);
export const isOk = (q, id) => [].concat(q.type === 'choice' ? 'c' + q.ok : q.ok).includes(id);

export function createUI() {
  const $stage = $('#stage'), $over = $('#over'), $veil = $('#veil'), $views = $('#views'), $start = $('#start'), $panel = $('#panel'), $dock = $('#dock'), $toast = $('#toast'), $illus = $('#illus'), $vlabs = $('#vlabs');
  let S = null, mode = 'start', cur = { li: 0, si: 0 }, run = null;
  const V = { reports: [], panes: [], tab: 0, opts: null, sel: null, locked: false, say: true, cls: new Map(), decode: '', q: null, sc: null, viewSet: [], tap: null, newReps: new Set(), card: [] };
  let save = { lessons: {}, run: null, best: null, lastResult: null, lastStudy: null };
  try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY)) || {}); } catch { /* first visit */ }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private mode */ } };
  const toast = (t) => { $toast.textContent = t; $toast.hidden = false; clearTimeout(toast.k); toast.k = setTimeout(() => { $toast.hidden = true; }, 2600); };
  const phone = () => matchMedia('(max-width:760px)').matches;

  // ---------------------------------------------------------------- highlight classes on anything with data-id
  const setCls = (k, ids) => { for (const s of V.cls.values()) s.delete(k); for (const id of ids || []) { if (!V.cls.has(id)) V.cls.set(id, new Set()); V.cls.get(id).add(k); } paint(); };
  const addCls = (k, id) => { if (!V.cls.has(id)) V.cls.set(id, new Set()); V.cls.get(id).add(k); paint(); };
  function paint() {
    for (const el of $$('#dock [data-id], .inrep [data-id]')) { const id = el.getAttribute('data-id'); if (!id) continue; const isOpt = !!(V.opts && !V.locked && V.opts.has(id)), btn = el.tagName === 'BUTTON';
      if (isOpt) { el.setAttribute('data-opt', id); if (!btn) { el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button'); } } else { el.removeAttribute('data-opt'); if (!btn) { el.removeAttribute('tabindex'); el.removeAttribute('role'); } }
      const set = V.cls.get(id); for (const k of ['sel', 'ev', 'right', 'wrong', 'on', 'chg', 'done']) el.classList.toggle(k, !!(set && set.has(k)));
      if (el.classList.contains('tk')) el.classList.toggle('say', V.say && !isOpt); }
  }

  // ---------------------------------------------------------------- the report desk
  function repHTML(id) {
    const r = rep(id), toks = tokensOf(id), c = caseOf(r.caseId), when = r.kind === 'taf' ? `issued ${zHM(r.issued)}, day ${new Date(r.issued).getUTCDate()}` : `${zHM(r.time)} · ${local(r.time, c.tzo).text}`;
    let body = '';
    if (r.kind === 'taf') { r.lines.forEach((ln, li) => { const here = toks.filter((x) => x.line === li); let row = '', gi = null, open = false; for (const x of here) { if (x.gi !== gi) { if (open) row += '</span>'; open = false; gi = x.gi; if (gi >= 0) { row += `<span class="ln" data-id="${id}#g${gi}">`; open = true; } } row += `<button class="tk" data-id="${x.id}">${esc(x.t.raw)}</button>`; } if (open) row += '</span>'; body += `<div class="ln0" style="display:flex;flex-wrap:wrap;gap:1px 5px;width:100%;${li ? 'padding-left:14px' : ''}">${row}</div>`; }); }
    else body = toks.map((x) => `<button class="tk" data-id="${x.id}">${esc(x.t.raw)}</button>`).join('');
    return `<div class="rep ${V.newReps.has(id) ? 'new' : ''}" data-id="${id}"><div class="rlab">${badge(r.kind === 'taf' ? 'fcst' : 'obs')}<b class="nm">${repName(r)}</b><span>${when}</span>${V.newReps.has(id) ? '<b style="color:var(--mag)">new</b>' : ''}</div><div class="raw">${body}</div></div>`;
  }
  // A question whose only paper is its reports has them in the card: what it is about stands above it, what is clicked right
  // under it. Figures (a map, a timeline, a winds table) stay on the desk, and so do the reports that go with them.
  const inCard = () => { const el = $('.inrep', $panel); if (el) { el.innerHTML = V.card.map(repHTML).join(''); paint(); } };
  const DECODE0 = '<i>Tip: click any part of a report to see what it means.</i>';
  const env = () => ({ hgrid: S && S.hgrid });
  function drawPane() { const el = $('#pane', $dock); if (!el) return; const p = V.panes[V.tab]; el.innerHTML = p ? pane(p[0], p[1], env()) : ''; for (const b of $$('.tabs button', $dock)) b.setAttribute('aria-selected', String(+b.dataset.tab === V.tab)); paint(); tabEv(); sizeDock(true); }
  function tabEv() { const ev = [...V.cls.entries()].filter(([, s]) => s.has('ev')).map(([id]) => id); for (const b of $$('.tabs button', $dock)) { const p = V.panes[+b.dataset.tab]; let has = false; if (p && ev.length) { const html = pane(p[0], p[1], env()); has = ev.some((id) => html.includes(`data-id="${id}"`)); } b.classList.toggle('has-ev', has); if (has) b.title = 'Evidence is marked on this figure'; else b.removeAttribute('title'); } }
  // the desk is only as tall as what is on it (never taller than 42% of the window); within one step it only grows
  let dockH = 0;
  function sizeDock(growOnly) {
    const st = document.body.style; if (phone() || mode === 'start' || $dock.parentNode !== document.body) { st.setProperty('--dh', phone() || mode === 'start' ? '' : '-26px'); dockH = 0; return; }
    if ($dock.hidden) { st.setProperty('--dh', '-26px'); dockH = 0; return; }
    const max = Math.max(250, Math.min(430, innerHeight * 0.52)); let need = 0; for (const c of $$('.col', $dock)) { let h = 0; for (const k of c.children) { const cs = getComputedStyle(k); h += k.getBoundingClientRect().height + (parseFloat(cs.marginTop) || 0) + (parseFloat(cs.marginBottom) || 0); } need = Math.max(need, h); }
    let h = Math.round(Math.max(118, Math.min(max, need + 22))); if (growOnly && h < dockH) h = dockH; dockH = h; st.setProperty('--dh', h + 'px');
  }
  function drawDock() {
    const R = V.reports.filter((r) => !V.card.includes(r)), P = V.panes; if (!R.length && !P.length) { $dock.hidden = true; $dock.innerHTML = ''; sizeDock(); return; } $dock.hidden = false; $dock.classList.toggle('one', !R.length || !P.length);
    let h = ''; if (R.length) h += `<div class="col"><p class="dh"><span>Reports</span><span>simulated for training</span></p><div class="decode" id="decode" aria-live="polite">${V.decode || (V.say ? DECODE0 : '')}</div>${R.map(repHTML).join('')}</div>`;
    if (P.length) h += `<div class="col">${P.length > 1 ? `<div class="tabs" role="tablist">${P.map((p, i) => `<button role="tab" data-tab="${i}">${p[1].tab || TABS[p[0]]}</button>`).join('')}</div>` : ''}<div id="pane"></div></div>`;
    $dock.innerHTML = h; dockH = 0; placeDock(); drawPane(); sizeDock();
  }
  function placeDock() { const slot = $(V.locked && V.card.length || document.body.classList.contains('reading') ? '#dockslot2' : '#dockslot') || $('#dockslot'); if ((phone() || document.body.classList.contains('reading')) && slot) { if ($dock.parentNode !== slot) slot.appendChild($dock); } else if ($dock.parentNode !== document.body) document.body.insertBefore($dock, $toast); }
  function decode(id) { const [rid] = id.split('#'); let x = null; try { x = tokensOf(rid).find((k) => k.id === id); } catch { /* not a report */ } V.decode = x ? `<b>${esc(x.t.raw)}</b> ${esc(x.t.name)}. ${esc(x.t.say)}` : /@/.test(id) ? esc(sayCell(id)) : V.decode; const el = $('#decode'); if (el) { el.innerHTML = V.decode || (V.say ? DECODE0 : ''); sizeDock(true); } }

  // ---------------------------------------------------------------- the 3D stage
  const ILL = { front: 'Sketch, not to scale: heights stretched', cloud: 'Illustration: simplified cloud shapes', storm: 'Illustration: one storm cell, simplified', mtn: 'Illustration of the ridge on this day', ice: 'Illustration: ice build-up shown faster than life', airport: 'Simulated view, drawn from the report' };
  function veil(on, msg) { document.body.classList.toggle('veiled', !!on); if (on) document.body.classList.remove('views2'); $veil.hidden = !on; $over.style.visibility = on ? 'hidden' : ''; $views.hidden = on; if (msg) $veil.firstElementChild.innerHTML = msg; }
  function drawViews() { document.body.classList.toggle('views2', !!(S && S.st.views && S.st.views.length > 1)); $views.innerHTML = V.viewSet.length > 1 ? V.viewSet.map((v, i) => `<button data-view="${i}" aria-pressed="${JSON.stringify(v.ids) === JSON.stringify(S.st.views)}">${v.label}</button>`).join('') : ''; drawVlabs(); }
  function drawVlabs() { if (!S || !S.st.views || !S.st.place || !S.VIEWS[S.st.place]) return; $vlabs.innerHTML = S.st.views.length > 1 ? S.st.views.map((id, i) => { const r = S.rectOf(i); return r ? `<span style="left:${r.x + r.w}px;top:${r.y + r.h - 30}px">${S.viewName(id)}</span>` : ''; }).join('') : ''; const ex = S.exag(0); $illus.textContent = (V.sc && V.sc.illus) || ILL[S.st.place] || ''; if (ex > 1.08 && S.st.place !== 'front' && (S.VIEWS[S.st.place][S.st.views[S.st.views.length - 1]] || {}).ortho) $illus.textContent += ` · side view heights ×${ex.toFixed(1)}`; $illus.hidden = !$illus.textContent; const r0 = S.rectOf(0); $illus.style.bottom = r0 && S.st.views.length > 1 ? `${$over.clientHeight - (r0.y + r0.h) + 8}px` : ''; }
  async function showScene(sc, msg) {
    V.sc = sc; if (!sc) { veil(true, msg || '<b>No picture yet</b>Work from the report, as you would on the day. The view appears with the answer.'); return; } veil(false);
    const wx = sc.from ? wxOf(rep(sc.from)) : sc.fromTaf ? wxOfGroup(rep(sc.fromTaf[0]).groups[sc.fromTaf[1]], rep(sc.fromTaf[0]).groups[sc.fromTaf[1]].from) : {}; Object.assign(wx, sc.wx || {});
    const all = sc.all || sc.views || ['seat']; V.viewSet = all.map((id) => ({ ids: [id] })); if ((sc.views || []).length === 2 || sc.both) V.viewSet.push({ ids: sc.both || sc.views, label: 'Both' });
    // a place whose models didn't download: the question goes on, with the picture of that view in place of the 3D
    try { await S.show({ place: sc.place || 'airport', views: sc.views || ['seat'], wx, p: { ...(sc.p || {}) }, marks: marksFor(sc.mk) }); } catch (e) { console.warn(e); fail3d('model'); }
    if (V.sc !== sc) return;
    for (const v of V.viewSet) v.label = v.label || S.viewName(v.ids[0]); drawViews();
  }
  // change part of the scene in place (a tapped group, a slider)
  function fx(part) { if (!part || !S) return; if (part.sc) { showScene(part.sc); return; } if (part.views) { S.setViews(part.views); drawViews(); } if (part.mk) { S.st.marksFn = marksFor(part.mk); } if (part.wx) S.setWx(part.wx); if (part.p) S.setP(part.p); if (part.mk) S.refreshMarks(); if (part.tab != null) { V.tab = part.tab; drawPane(); } if (part.on) setCls('on', part.on); }

  // ---------------------------------------------------------------- questions (Study tasks and Test items share this)
  const HOW = { token: 'Click the part of the report that shows it.', group: 'Click the line of the forecast that shows it.', cell: 'Click the entry in the winds aloft table.', pick: 'Click it in the picture or in the reports, or pick it here.' };
  const howOf = (q) => (q.type === 'choice' ? Q.one(q.stem) : q.type !== 'pick' ? HOW[q.type] : !V.panes.length ? Q.TODO.one : V.reports.length ? HOW.pick : 'Click it in the picture, or pick it here.');
  const okOf = (q) => [].concat(q.type === 'choice' ? 'c' + q.ok : q.ok)[0];
  // the answers of a question that has some to read: the four of a choice, or the names of what can be clicked in the picture
  function answersHTML() {
    const q = V.q, o = V.qo, list = q.type === 'choice' ? (o.order || q.c.map((_, i) => i)).map((ci) => ({ t: o.study ? tx(q.c[ci].t) : esc(q.c[ci].t), k: 'c' + ci })) : q.type === 'pick' ? q.opts.map((x) => ({ t: esc(x[1].charAt(0).toUpperCase() + x[1].slice(1)), k: x[0] })) : null;
    if (!list) return ''; const wrong = o.wrong || new Set();
    return Q.answers(list.map((x) => ({ ...x, html: true, right: x.k === okOf(q), ...(!V.locked && wrong.has(x.k) ? { st: 'wrong', off: true } : {}) })), { at: 'data-opt', picked: V.sel, done: V.locked, label: '' });
  }
  const letterOf = (id) => { const i = $$('.qc-a button', $panel).findIndex((b) => b.dataset.opt === id); return i < 0 ? '' : Q.LETTERS[i]; };
  function mountQ(q, o) {
    V.q = q; V.qo = o; V.opts = new Set(optsOf(q)); V.sel = null; V.locked = false; V.say = !!o.study; for (const k of ['sel', 'right', 'wrong', 'ev']) setCls(k, []);
    $('#act').innerHTML = `<div id="ans">${answersHTML()}</div>${o.study && q.hint ? `<div class="qc-more" id="hint"><button type="button" id="clue">Give me a clue</button><p class="qc-clue" hidden><b>Clue:</b> ${tx(q.hint)}</p></div>` : ''}<div id="fb"></div>`; paint(); foot(); sizeDock(true);
  }
  // one click answers: an answer in the card, or a part of the report or of the figure
  function pick(id) {
    if (V.tap) return tapped(id); if (!V.q || V.locked || !V.opts.has(id) || V.qo.wrong?.has(id)) return;
    V.sel = id; submit();
  }
  function submit() {
    const q = V.q, o = V.qo, id = V.sel; if (!q || !id || V.locked) return; const ok = isOk(q, id), okId = okOf(q), card = $('.qc', $panel);
    const mine = () => `${letterOf(id) ? '' : `You clicked <b>${esc(labelOf(q, id))}</b>. `}${tx(whyOf(q, id))}`;
    // Study: a wrong answer says why, and another one can be picked
    if (o.study && !ok) { o.tries = (o.tries || 0) + 1; (o.wrong ||= new Set()).add(id); addCls('wrong', id); V.sel = null; $('#ans').innerHTML = answersHTML(); $('#fb').innerHTML = Q.result({ ok: false, mine: mine(), more: `<p>Try again${o.tries > 1 ? ', or <button type="button" class="qc-link" id="showme">show me the answer</button>' : ''}.</p>` }); foot(); Q.reveal(card); return; }
    V.locked = true; V.say = true; addCls(ok ? 'right' : 'wrong', id); if (!ok) addCls('right', okId);
    const rv = q.rv || {}; if (rv.rp) { V.reports = rv.rp; } if (rv.pn) { V.panes = rv.pn; V.tab = 0; } if (rv.rp || rv.pn) drawDock(); if (rv.tab != null) { V.tab = rv.tab; drawPane(); }
    setCls('ev', (rv.ev || []).filter((e) => e !== id && e !== okId)); tabEv(); if (rv.sc) showScene(rv.sc); else if (!o.study && !q.sc) veil(true, '<b>Answer from the text</b>Everything you need is in the question and its reports.');
    let more = '';
    if (!o.study) { const [lid, si] = (q.study || '').split('/'), L = LESSONS.find((l) => l.id === lid);
      more = `${L && !ok ? Q.learn([{ t: `${L.title}, step ${+si + 1}`, at: `data-study="${q.study}"` }]) : ''}${Q.source(q.kind === 'official' ? `FAA sample question, PAR ${q.par}. The FAA publishes no answer key: this answer is checked against ${esc(q.ref)}.` : q.kind === 'adapted' ? `${esc(q.ref)}. The same task as FAA sample question PAR ${q.par}, with this course’s own forecast.` : `${esc(q.ref)}.`)}`; }
    $('#ans').innerHTML = answersHTML(); const letter = letterOf(okId);
    $('#fb').innerHTML = `<div id="verdict">${Q.result({ ok, mine: mine(), letter, truth: letter ? '' : esc(labelOf(q, okId)), why: tx(q.ex) })}</div>${more}`;
    card?.setAttribute('data-done', ''); $('#hint')?.remove(); paint(); o.done(ok, id); foot(); const de = $('#decode'); if (de && !de.innerHTML) { de.innerHTML = DECODE0; sizeDock(true); }
    if (V.sel) Q.reveal(card);
  }

  // ---------------------------------------------------------------- Study
  const lessonDone = (l) => ((save.lessons[l.id] || {}).done || []).length;
  const stepDone = (l, si) => ((save.lessons[l.id] || {}).done || []).includes(si);
  function markDone(l, si) { const e = (save.lessons[l.id] ||= { done: [] }); if (!e.done.includes(si)) e.done.push(si); e.at = Date.now(); store(); }
  let stepOk = false, ctlState = null, ctlSeen = null;
  const ctx = { get S() { return S; }, T, rep, fx, scene: showScene, wx: (p) => S.setWx(p), p: (p) => S.setP(p), tween: (...a) => S.tween(...a), mark: (ids, k = 'on') => setCls(k, ids),
    reports: (list, o = {}) => { V.newReps = new Set(o.fresh || []); V.reports = list; drawDock(); if (o.chg) setCls('chg', o.chg); },
    pane: (i, kind, cfg) => { V.panes[i] = [kind, cfg]; if (V.tab === i) drawPane(); }, tab: (i) => { V.tab = i; drawPane(); }, note: (h) => { const n = $('#note') || $('#tapsay'); if (n) { n.innerHTML = h; n.hidden = !h; } },
    anim: (secs, f, done) => { const tok = (animTok = {}), t0 = performance.now(); const tick = () => { if (tok !== animTok) return; const k = Math.min(1, (performance.now() - t0) / (secs * 1000)); f(k * k * (3 - 2 * k)); if (k < 1) requestAnimationFrame(tick); else if (done) done(); }; tick(); } };
  let animTok = null;
  function finishStep() { const l = LESSONS[cur.li], s = l.steps[cur.si]; stepOk = true; markDone(l, cur.si); const el = $('#after'); if (el && s.ok) el.innerHTML = `<div class="why good"><b class="lab">What to take away</b>${tx(s.ok)}</div>`; for (const d of $$('.steps i', $panel)) if (+d.dataset.i === cur.si) d.classList.add('done'); foot(); }
  function tapped(id) { const t = V.tap; decode(id); const k = t.list.findIndex((x) => x[0] === id); if (k < 0) return; t.done.add(k); addCls('done', id); setCls('on', [id]); const item = t.list[k]; if (item[2]) fx(typeof item[2] === 'function' ? item[2](ctx) : item[2]);
    for (const b of $$('#act [data-tapk]')) b.classList.toggle('done', t.done.has(+b.dataset.tapk)); const tn = $('#tapn'); if (tn) tn.textContent = `${t.done.size} of ${t.list.length} done`; const say = $('#tapsay'); if (say && item[3] !== undefined) { say.innerHTML = item[3] ? tx(item[3]) : ''; say.hidden = !item[3]; } if (t.done.size === t.list.length && !stepOk) finishStep(); }
  function drawCtl(d) { const box = $('#act'); ctlState = {}; ctlSeen = {}; box.innerHTML = d.ctl.map((c) => { ctlState[c.id] = c.val; ctlSeen[c.id] = new Set([c.val]);
      if (c.type === 'range') return `<div class="ctl"><label for="ctl-${c.id}"><span>${c.label}</span><output id="out-${c.id}">${c.fmt ? c.fmt(c.val) : c.val}</output></label><input type="range" id="ctl-${c.id}" data-ctl="${c.id}" min="${c.min}" max="${c.max}" step="${c.step || 1}" value="${c.val}"></div>`;
      if (c.type === 'seg') return `<div class="ctl"><label><span>${c.label}</span></label><div class="seg" role="group" aria-label="${esc(c.label)}">${c.opts.map((o) => `<button data-ctl="${c.id}" data-v="${o[0]}" aria-pressed="${o[0] === c.val}">${o[1]}</button>`).join('')}</div></div>`;
      return `<div class="ctl"><button class="primary" data-ctl="${c.id}" data-v="1">${c.label}</button></div>`; }).join('') + `<div class="note" id="note" hidden></div>`;
    d.run(ctlState, ctx, null); }
  function ctlInput(el) { const l = LESSONS[cur.li], s = l.steps[cur.si], d = s.do, id = el.dataset.ctl, c = d.ctl.find((x) => x.id === id); if (!c) return; let v = c.type === 'range' ? +el.value : c.type === 'seg' ? (isNaN(+el.dataset.v) || el.dataset.v === '' ? el.dataset.v : +el.dataset.v) : (ctlState[id] || 0) + 1;
    ctlState[id] = v; ctlSeen[id].add(v); if (c.type === 'range') $('#out-' + id).textContent = c.fmt ? c.fmt(v) : v; if (c.type === 'seg') for (const b of $$(`[data-ctl="${id}"]`, $panel)) b.setAttribute('aria-pressed', String(b === el));
    d.run(ctlState, ctx, id); if (!stepOk && (!d.goal || d.goal(ctlState, ctlSeen))) finishStep(); }
  function taskBox(d) {
    const c = d.ctl?.[0], q = d.ask; let h = '';
    if (q) h = `${V.card.length && q.type === 'choice' ? '<div class="inrep"></div>' : ''}${Q.ask(tx(Q.stem(q.stem)), { id: '', html: true, tag: 'h3' })}${Q.todo(howOf(q))}${V.card.length && q.type !== 'choice' ? '<div class="inrep"></div>' : ''}`;
    else if (d.tap) h = `${Q.ask(`Click each of these ${d.tap.length} parts, one at a time.`, { id: '', tag: 'h3' })}${Q.todo(`${V.panes.length && !V.reports.length ? 'Click them in the figure' : 'Click them in the report'}, or here. <span id="tapn">0 of ${d.tap.length} done</span>`, true)}`;
    else if (c) h = Q.ask(d.goalText || (c.type === 'btn' || !c.type ? `Press \u201c${c.label}\u201d and watch what happens.` : `Use the ${c.label} control and watch what changes.`), { id: '', html: true, tag: 'h3' });
    return `<div class="${h ? 'qc' : ''}">${h}<div id="dockslot"></div><div id="act"></div><div id="dockslot2"></div></div>`;
  }
  async function drawStep() {
    const l = LESSONS[cur.li], s = l.steps[cur.si], d = s.do || {}; mode = 'study'; document.body.dataset.mode = 'study'; save.lastStudy = { id: l.id, si: cur.si }; store();
    animTok = null; V.q = null; V.tap = null; V.opts = null; V.sel = null; V.locked = false; V.say = true; V.cls = new Map(); V.decode = ''; V.newReps = new Set(); stepOk = stepDone(l, cur.si) && !d.ask && !d.tap && !d.ctl; ctlState = null;
    V.reports = s.rp || []; V.panes = (s.pn || []).map((p) => [p[0], typeof p[1] === 'function' ? p[1](ctx) : p[1]]); V.tab = 0; V.card = d.ask && !V.panes.length ? V.reports : [];
    $start.hidden = true; $panel.hidden = false; $panel.classList.remove('qc-panel', 'qc-mid');
    $panel.innerHTML = `<div class="phead"><p class="eyebrow">Lesson ${cur.li + 1} of ${LESSONS.length} · Handbook chapter${l.ch.length > 1 ? 's' : ''} ${l.ch.join(', ')}</p><div class="pbtns">${save.run ? '<button id="backtest">Back to the test</button>' : ''}<button id="tolist">All lessons</button></div></div>
      <h2>${esc(l.title)}</h2><div class="steps" aria-label="Step ${cur.si + 1} of ${l.steps.length}">${l.steps.map((_, i) => `<i data-i="${i}" class="${stepDone(l, i) ? 'done' : ''} ${i === cur.si ? 'cur' : ''}"></i>`).join('')}</div>
      <span class="tag-k ${s.k}">${KIND[s.k]}</span><h3 style="margin-top:2px;color:var(--ink);font-size:15px">${esc(s.h)}</h3>${paras(s.t)}${taskBox(d)}
      <div id="after"></div><details class="srcd"><summary>Source</summary>${esc(s.src || l.src)}</details><div class="foot"><button id="prev">${cur.si ? 'Back' : 'Lessons'}</button><span class="lock" id="lock"></span><button class="primary" id="next"></button></div>`;
    document.body.classList.toggle('sfig', !!s.fig);
    $panel.scrollTop = 0; inCard(); drawDock(); await showScene(s.fig ? null : s.sc || l.sc, d.ask && d.ask.rv && d.ask.rv.sc ? undefined : '<b>Work from the reports</b>Everything you need is in the reports and figures below.');
    if (d.tap) { V.tap = { list: d.tap, done: new Set() }; V.opts = new Set(d.tap.map((x) => x[0])); $('#act').innerHTML = `<div class="qc-chips">${d.tap.map((x, k) => `<button type="button" data-tapk="${k}">${x[1]}</button>`).join('')}</div><p class="note" id="tapsay" hidden></p>`; paint(); }
    else if (d.ask) mountQ(d.ask, { study: true, done: () => finishStep() });
    else if (d.ctl) drawCtl(d);
    else { stepOk = true; markDone(l, cur.si); }
    if (stepOk && s.ok && !d.ask) $('#after').innerHTML = `<div class="why good"><b class="lab">What to take away</b>${tx(s.ok)}</div>`;
    foot();
  }
  function foot() {
    const nx = $('#next', $panel); if (!nx) return;
    if (mode === 'study') { const l = LESSONS[cur.li], asking = V.q && !V.locked; nx.textContent = cur.si + 1 < l.steps.length ? 'Next' : cur.li + 1 < LESSONS.length ? 'Next lesson' : 'Finish Study'; nx.disabled = asking || !stepOk; const lk = $('#lock', $panel); if (lk) lk.textContent = !nx.disabled ? '' : asking ? 'Answer first' : 'Do the task first'; }
    else if (mode === 'test') { nx.textContent = run.i + 1 < run.order.length ? Q.WORDS.next : Q.WORDS.last; nx.closest('.qc-foot').hidden = !V.locked; if (V.locked) nx.focus({ preventScroll: true }); }
  }
  function goStudy(lid, si = 0) { const li = typeof lid === 'number' ? lid : LESSONS.findIndex((l) => l.id === lid); cur = { li: Math.max(0, li), si: Math.max(0, Math.min(si, LESSONS[Math.max(0, li)].steps.length - 1)) }; history.replaceState(null, '', `#study/${LESSONS[cur.li].id}/${cur.si}`); return drawStep(); }
  function drawList() {
    mode = 'list'; document.body.dataset.mode = 'study'; $start.hidden = true; $panel.hidden = false; $panel.classList.remove('qc-panel', 'qc-mid'); document.body.classList.remove('sfig'); V.reports = []; V.panes = []; V.card = []; V.q = null; V.tap = null; drawDock(); history.replaceState(null, '', '#study');
    const done = LESSONS.reduce((n, l) => n + lessonDone(l), 0), nx = LESSONS.findIndex((l) => lessonDone(l) < l.steps.length);
    $panel.innerHTML = `<div class="phead"><p class="eyebrow">Study · ${done} of ${STEPS_TOTAL} steps done</p><div class="pbtns"><button id="tostart">Start page</button></div></div><h2>Fourteen lessons, one airport</h2>
      <p>Each lesson shows you an example first, then gives you one to try with a clue available, then one on your own. The blue line always tells you what to do.</p>
      <ul class="lessons">${LESSONS.map((l, i) => `<li class="${lessonDone(l) >= l.steps.length ? 'done' : ''}"><button data-lesson="${i}"><span class="n">${i + 1}</span><span><b>${esc(l.title)}</b><small>Handbook ch. ${l.ch.join(', ')} · ${esc(l.about)}</small></span><span class="pr">${lessonDone(l)}/${l.steps.length}</span></button></li>`).join('')}</ul>
      <div class="foot"><span class="grow"></span><button${nx < 0 ? ' class="primary"' : ''} id="gotest">Take the test</button>${nx >= 0 ? `<button class="primary" data-lesson="${nx}">${done ? 'Go on with' : 'Start'} lesson ${nx + 1}</button>` : ''}</div>`;
    showScene({ place: 'airport', views: ['seat'], wx: { vis: 20, layers: [{ cover: 'FEW', base: 6000 }], wind: { dir: 240, kt: 6 }, sunEl: 40 }, illus: 'Aviationary Field (KXYZ), a fictional airport' });
  }

  // ---------------------------------------------------------------- Test
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function startTest(o = {}) { const ids = o.ids || shuffle(Object.keys(TOPICS).flatMap((k) => shuffle(BANK.filter((q) => q.topic === k).map((q) => q.id)).slice(0, TOPICS[k].n)));   // as many from each topic as its share of the test
     run = { order: ids, i: 0, ans: {}, perm: {}, at: Date.now() }; for (const id of ids) { const q = BANK.find((x) => x.id === id); if (q.type === 'choice') run.perm[id] = q.fixed ? q.c.map((_, i) => i) : shuffle(q.c.map((_, i) => i)); } save.run = run; store(); return drawQ(); }
  async function drawQ() {
    mode = 'test'; document.body.dataset.mode = 'test'; history.replaceState(null, '', '#test'); const q = BANK.find((x) => x.id === run.order[run.i]), prev = run.ans[q.id];
    V.q = null; V.tap = null; V.cls = new Map(); V.decode = ''; V.say = false; V.locked = false; V.newReps = new Set(); V.reports = q.rp || []; V.panes = q.pn || []; V.tab = 0; $start.hidden = true; $panel.hidden = false;
    // no picture and no figure, before or after the answer: the card stands large in the middle. Figures but no picture: they
    // get the room of the picture (body.figs). A figure that comes with the answer stands below the reason.
    const pic = q.sc || q.rv?.sc, figs = V.panes.length; V.card = figs ? [] : V.reports; const about = V.card.length && q.type === 'choice', slot = '<div id="dockslot"></div>';
    document.body.classList.toggle('reading', !pic && !figs); document.body.classList.toggle('figs', !pic && !!figs); document.body.classList.toggle('later', !q.sc && !!pic && !figs);
    $panel.innerHTML = `<div class="qc">${Q.top({ n: run.i + 1, of: run.order.length, done: Object.keys(run.ans).length, facts: TF.first('weather', run.order.length), stop: 'id="stoptest"' })}${about ? '<div class="inrep"></div>' : ''}${Q.ask(Q.stem(q.stem))}${Q.todo(howOf(q))}${V.card.length && !about ? '<div class="inrep"></div>' : ''}${slot}<div id="act"></div><div id="dockslot2"></div>${Q.foot(Q.button(Q.WORDS.next, 'id="next"'))}</div>`;
    $panel.classList.add('qc-panel'); $panel.classList.toggle('qc-mid', !pic && !figs);
    $panel.scrollTop = 0; inCard(); drawDock(); await showScene(q.sc || null, pic ? '<b>The picture comes after your answer</b>Answer from the question and its reports.' : '');
    mountQ(q, { order: run.perm[q.id], done: (ok, id) => { if (!run.ans[q.id]) mark(ok, q); run.ans[q.id] = { ok, pick: id }; save.run = run; store(); } });
    if (prev) { V.sel = prev.pick; submit(); }
  }
  function drawResult() {
    mode = 'result'; document.body.dataset.mode = 'study'; history.replaceState(null, '', '#result'); const r = save.lastResult; $start.hidden = true; $panel.hidden = false; $panel.classList.remove('qc-panel', 'qc-mid'); V.reports = []; V.panes = []; V.card = []; drawDock(); if (!r) return drawList();
    const pct = Math.round((r.score / r.n) * 100);
    $panel.innerHTML = `<div class="phead"><p class="eyebrow">Test result</p><div class="pbtns"><button id="tostart">Start page</button></div></div><h2>${r.score} of ${r.n} right</h2>${r.n === TEST_N ? passLine('weather', r.score, r.n) : ''}${save.best != null ? `<p>Best so far: ${Math.round(save.best * 100)}%.</p>` : ''}
      <div class="bars">${Object.keys(TOPICS).map((k) => { const t = r.byTopic[k] || [0, 0]; return `<div><div>${esc(TOPICS[k].name)}<span><i style="width:${t[1] ? (t[0] / t[1]) * 100 : 0}%"></i></span></div><div>${t[0]} of ${t[1]}</div></div>`; }).join('')}</div>
      ${r.missed.length ? `<h3>Missed, with the Study step for each</h3><ul class="result-list">${r.missed.map((id) => { const q = BANK.find((x) => x.id === id); if (!q) return ''; const [lid, si] = (q.study || '').split('/'), L = LESSONS.find((l) => l.id === lid); return `<li><b>${esc(q.stem.length > 110 ? q.stem.slice(0, 108) + '…' : q.stem)}</b>${esc(q.obj)}. ${L ? `<button class="link" data-study="${q.study}">${esc(L.title)}, step ${+si + 1}</button>` : ''}</li>`; }).join('')}</ul>` : '<p>Nothing missed.</p>'}
      <div class="foot"><button id="tolist">Study</button><span class="grow"></span><button class="primary" id="gotest">New test, reshuffled</button></div>`;
    showScene({ place: 'airport', views: ['seat'], wx: { vis: 20, layers: [{ cover: 'SCT', base: 5000 }], wind: { dir: 200, kt: 5 }, sunEl: 25 }, illus: 'Aviationary Field (KXYZ), a fictional airport' });
  }
  function finishTest() { const byTopic = {}, missed = []; let score = 0; for (const id of run.order) { const q = BANK.find((x) => x.id === id), a = run.ans[id]; const t = (byTopic[q.topic] ||= [0, 0]); t[1]++; if (a && a.ok) { t[0]++; score++; } else missed.push(id); }
    save.lastResult = { score, n: run.order.length, byTopic, missed, at: Date.now() }; if (run.order.length === TEST_N) save.best = Math.max(save.best || 0, score / run.order.length); save.run = null; run = null; store(); drawResult(); }

  // ---------------------------------------------------------------- start page
  function drawStart() {
    mode = 'start'; document.body.dataset.mode = 'start'; $panel.hidden = true; V.reports = []; V.panes = []; V.card = []; document.body.classList.remove('reading'); drawDock(); $start.hidden = false; history.replaceState(null, '', location.pathname + location.search);
    const done = LESSONS.reduce((n, l) => n + lessonDone(l), 0), ls = save.lastStudy, L = ls && LESSONS.find((l) => l.id === ls.id);
    $start.innerHTML = `<figure class="app-cover" style="--sky:#204E87;--sky-d:#204E87"><img src="../assets/home/sec-weather-s.webp" srcset="../assets/home/sec-weather-s.webp 560w, ../assets/home/sec-weather.webp 1120w" sizes="440px" width="560" height="350" alt=""></figure><span class="app-kick">Section 6</span><h2 id="start-h">Weather and Weather Reports</h2><p>See the weather through the windshield, watch what the atmosphere is doing, read the report or chart for the same moment, and use that evidence to make the decision.</p>
      <div class="go"><button class="primary" id="gostudy">Study<small>${done ? `${done} of ${STEPS_TOTAL} steps done${L ? ' · continue with ' + esc(L.title) : ''}` : '14 lessons, each with a worked example, a guided attempt and a fresh case'}</small></button><button id="gotest">${save.run ? 'Resume the test' : 'Test'}<small>${save.run ? `Question ${save.run.i + 1} of ${save.run.order.length}` : `${TF.line('weather')}${save.best != null ? ' · best ' + Math.round(save.best * 100) + '%' : ''}`}</small></button></div>
      ${done ? '<p><button class="link" id="tolist">All lessons</button></p>' : ''}<p class="sim">Everything here is simulated for training. Aviationary Field (KXYZ), Cedar Flats (KXYW) and their weather are fictional; the formats and rules follow the FAA Aviation Weather Handbook (FAA-H-8083-28B). Never use this page to plan a real flight.</p>`;
    if (S) showScene({ place: 'airport', views: ['seat'], wx: { vis: 20, layers: [{ cover: 'SCT', base: 4500 }], wind: { dir: 250, kt: 8 }, sunEl: 35 }, illus: 'Aviationary Field (KXYZ), a fictional airport' });
  }

  // ---------------------------------------------------------------- events
  document.addEventListener('click', (ev) => {
    const t = ev.target; let el;
    if ((el = t.closest('.term'))) { const k = el.dataset.term, open = el.getAttribute('aria-expanded') === 'true', host = el.closest('p,div.why,li') || el.parentNode; for (const d of $$(`.def[data-for="${k}"]`, host.parentNode)) d.remove(); el.setAttribute('aria-expanded', String(!open)); if (!open) { const d = document.createElement('span'); d.className = 'def'; d.dataset.for = k; d.innerHTML = `<b>${esc(TERMS[k][0])}.</b> ${esc(TERMS[k][1])}`; host.after(d); } return; }
    if ((el = t.closest('[data-tapk]'))) return tapped(V.tap.list[+el.dataset.tapk][0]);
    if ((el = t.closest('[data-opt]'))) return pick(el.getAttribute('data-opt'));
    if ((el = t.closest('.tk')) && V.say) { decode(el.getAttribute('data-id')); setCls('on', [el.getAttribute('data-id')]); return; }
    if ((el = t.closest('.cell')) && V.say) { decode(el.getAttribute('data-id')); return; }
    if ((el = t.closest('[data-tab]'))) { V.tab = +el.dataset.tab; drawPane(); return; }
    if ((el = t.closest('[data-view]'))) { S.setViews(V.viewSet[+el.dataset.view].ids); drawViews(); return; }
    if ((el = t.closest('[data-ctl]')) && el.tagName === 'BUTTON') return ctlInput(el);
    if ((el = t.closest('[data-lesson]'))) return goStudy(+el.dataset.lesson, 0);
    if ((el = t.closest('[data-study]'))) { const [lid, si] = el.dataset.study.split('/'); return goStudy(lid, +si); }
    if (t.closest('#clue')) { const b = $('#clue'); b.nextElementSibling.hidden = false; b.remove(); return; }
    if (t.closest('#showme')) { V.sel = [].concat(V.q.type === 'choice' ? 'c' + V.q.ok : V.q.ok)[0]; return submit(); }
    if (t.closest('#gostudy')) { const ls = save.lastStudy; return ls && LESSONS.some((l) => l.id === ls.id) ? goStudy(ls.id, ls.si) : drawList(); }
    if (t.closest('#gotest')) { if (save.run && mode !== 'result') { run = save.run; return drawQ(); } return startTest(); }
    if (t.closest('#backtest')) { run = save.run; return drawQ(); }
    if (t.closest('#tolist')) return drawList();
    if (t.closest('#tostart') || t.closest('#stoptest')) { if (t.closest('#stoptest')) toast('Your place in the test is saved.'); return drawStart(); }
    if (t.closest('#prev')) return cur.si ? goStudy(cur.li, cur.si - 1) : drawList();
    if ((el = t.closest('#next'))) { if (mode === 'test') { if (run.i + 1 < run.order.length) { run.i++; save.run = run; store(); return drawQ(); } return finishTest(); }
      const l = LESSONS[cur.li]; if (cur.si + 1 < l.steps.length) return goStudy(cur.li, cur.si + 1); if (cur.li + 1 < LESSONS.length) return goStudy(cur.li + 1, 0); toast('Study finished. The test is next.'); return drawList(); }
  });
  document.addEventListener('input', (ev) => { if (ev.target.dataset && ev.target.dataset.ctl) ctlInput(ev.target); });
  document.addEventListener('keydown', (ev) => {
    if (ev.target.closest && ev.target.closest('[data-opt]:not(button)') && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); return pick(ev.target.closest('[data-opt]').getAttribute('data-opt')); }
    if (ev.target.tagName === 'INPUT' || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    if (ev.key === 'Enter' && mode === 'study' && ev.target.tagName !== 'BUTTON') { const nx = $('#next', $panel); if (nx && !nx.disabled) { ev.preventDefault(); nx.click(); } }
  });
  Q.keys();
  new ResizeObserver(() => { setTimeout(() => { if (S && S.st.place) drawVlabs(); }, 40); }).observe($stage);
  let wasPhone = phone(); addEventListener('resize', () => { if (phone() !== wasPhone) { wasPhone = phone(); placeDock(); } sizeDock(); setTimeout(drawVlabs, 60); });

  // ---------------------------------------------------------------- boot
  const ready = (async () => {
    S = await createScene({ stage: $stage, over: $over });
    const h = location.hash; if (/^#study\/(\w+)\/(\d+)/.test(h)) { const m = /^#study\/(\w+)\/(\d+)/.exec(h); await goStudy(m[1], +m[2]); } else if (h === '#study') drawList(); else if (h === '#test') { if (save.run) { run = save.run; await drawQ(); } else await startTest(); } else if (h === '#result' && save.lastResult) drawResult(); else drawStart();
    $('#loading').classList.add('gone'); requestAnimationFrame(() => requestAnimationFrame(threeReady)); fbTick();
  })().catch((e) => { $('#loading').firstElementChild.textContent = 'This page could not load its 3D scenes. ' + e.message; fbDead = true; fail3d('model'); fbTick(); throw e; });

  // ---------------------------------------------------------------- without 3D
  // The reports, the figures (timeline, map, terrain, winds) and every question keep working; the 3D area shows a picture
  // of the same view (models/fb/wx, capture-wx-fb.cjs): each Study step as it opens, and a Test question's scene as it is
  // asked and with its answer. A question that shows no picture until it is answered keeps its "No picture yet" cover.
  const FBH = new Set(FBP.have || []), FBM = (window.__AA_MODELS || '../walkaround/models/') + 'fb/wx/';
  let fbKey = null, fbT = 0, fbDead = false;
  function fbPicKey() {
    if (fbDead) return 'dead';
    if (!S) return 'wait';
    if (mode === 'study') return `s-${cur.li}-${cur.si}`;
    if (mode === 'test' && V.q) return `q-${V.q.id}-${V.locked ? 'b' : 'a'}`;
    return mode;
  }
  function fbTick() {
    if (!isFallback()) return; clearTimeout(fbT); fbT = setTimeout(fbTick, 300);
    const k = fbPicKey(); if (k === fbKey) return; fbKey = k;
    const box = document.querySelector('#fb3d .fb3d-alt'); if (box) fbDraw(box, k);
  }
  function fbDraw(box, k) {
    if (FBH.has(k)) box.innerHTML = `<figure class="fbpic"><img src="${FBM}${k}.webp" alt="${k.startsWith('q-') ? (k.endsWith('-b') ? 'The weather in this question, shown with the answer' : 'The weather in this question') : 'The weather in this step, as the 3D view shows it'}"><figcaption>${k.startsWith('q-') ? (k.endsWith('-b') ? 'The scene that goes with the answer.' : 'The scene in the question.') : 'The step as it opens. The reports and figures below and beside it are live: select in them as usual.'}</figcaption></figure>`;
    else if (k === 'wait') box.innerHTML = '<div class="fb-card"><p>Getting the reports and lessons ready…</p></div>';
    else if (k === 'dead') box.innerHTML = '<div class="fb-card fb-need"><h3>The weather data didn’t download</h3><p>The lessons and the Test are built on this page’s weather scenes and their data, so they can’t start without them. Check the connection and press Retry 3D, or <a href="../course/weather/">go back to the course</a>.</p></div>';
    else if (k.startsWith('s-')) box.innerHTML = '<div class="fb-card"><h3>Work from the reports</h3><p>This step’s picture isn’t available without 3D. Its reports and figures are live: select in them as usual.</p></div>';
    else if (k.startsWith('q-')) box.innerHTML = '<div class="fb-card"><h3>Answer from the question and the report</h3><p>Everything you need is in the question and the report below.</p></div>';
    else box.innerHTML = '<div class="fb-card"><h3>Lessons and the Test still work</h3><p>The reports, the timeline, the map, the terrain and winds figures and every question work as usual. Where the 3D view would show the weather from the seat or from the side, a picture of that view is shown.</p></div>';
  }
  initFallback({ page: 'weather', stage: $stage, loading: $('#loading'), host: document.body, cls: 'wx-fb', what: 'the reports and charts, with a picture of each view', alt: (b) => { fbKey = fbPicKey(); fbDraw(b, fbKey); fbTick(); }, onShow: () => { document.body.classList.add('no3d'); fbTick(); } });
  return { ready, get S() { return S; }, rec: { showScene, fx, ctx, drawDock, drawViews, decode }, V, LESSONS, BANK, TOPICS, goStudy, drawList, drawStart, startTest, submit, pick, optsOf, labelOf, isOk, tokensOf, state: () => ({ mode, li: cur.li, si: cur.si, stepOk, run, save, ctl: ctlState }), stepsTotal: STEPS_TOTAL };
}
