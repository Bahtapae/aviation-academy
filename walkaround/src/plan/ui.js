// Pieces every step uses: the lesson head (title, Pending CFI review, Sources), the sources drawer, the kind tags
// (legal, guidance, rule of thumb, scenario, chart), VERIFY notes, multiple-choice questions and graded results.
import D from './data.js';
import * as Q from '../../../assets/ready/qcard.js';
export { Q };

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fmt = (n, d = 0) => (Number.isFinite(n) ? n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) : '');
export const KIND = { legal: 'Legal', guidance: 'Guidance', 'rule-of-thumb': 'Rule of thumb', scenario: 'Scenario', chart: 'Chart' };
export const kindTag = (k) => `<span class="kind k-${esc(k)}" title="${esc(KIND_WHY[k] || '')}">${esc(KIND[k] || k)}</span>`;
const KIND_WHY = { legal: '14 CFR: you must.', guidance: 'FAA handbook, ACS or testing supplement: recommended practice and the test standard.', 'rule-of-thumb': 'A memory aid or approximation, not a requirement.', scenario: 'Made up for this training scenario.', chart: 'Read from an FAA chart or Chart Supplement.' };
/** the address of a lesson, and of one spot inside it (a data-spot element the page lights up) */
export const lessonUrl = (id, spot) => { const l = D.lessonById[id]; return l ? `#/${l.step}/${l.page || LESSON_PAGE[id] || ''}?l=${id}${spot ? '&s=' + spot : ''}`.replace('/?', '?') : '#/'; };
// which sub-page of a step holds a lesson (steps without sub-pages leave it out)
const LESSON_PAGE = { 'risk-imsafe': 'imsafe', 'risk-pave': 'pave', 'risk-minimums': 'minimums', 'risk-check': 'check', 'wb-learn-moment': 'learn', 'wb-learn-cg': 'learn', 'wb-learn-limits': 'learn', 'wb-learn-fuel': 'learn', 'wb-learn-landing': 'learn', 'wb-load': 'load', 'wb-work': 'work', 'wb-fix': 'fix' };
export const lessonTitle = (id) => D.lessonById[id]?.title || id;

/** the head of a lesson block: its title, the CFI flag from lessons.json, a Sources button */
export function lessonHead(id, { tag = 'h3', extra = '' } = {}) {
  const l = D.lessonById[id]; if (!l) throw new Error('no lesson ' + id);
  const cfi = l.cfi === 'reviewed' ? '' : '<span class="cfi" title="This lesson has not yet been checked by a certificated flight instructor.">Pending CFI review</span>';
  return `<div class="lh"><${tag} id="h-${esc(id)}">${esc(l.title)}</${tag}>${extra}${cfi}<button type="button" class="srcbtn" data-src="${esc(id)}" aria-haspopup="dialog">Sources</button></div>`;
}
/** a whole lesson block: <section class="lesson" data-lesson=id> head + body */
export const lesson = (id, body, o = {}) => `<section class="lesson ${o.cls || ''}" id="lesson-${esc(id)}" data-lesson="${esc(id)}" aria-labelledby="h-${esc(id)}">${lessonHead(id, o)}${body}</section>`;

/** a fact's text with its kind tag and a short citation */
export function fact(id, { short = false } = {}) {
  const f = D.sources.facts[id]; if (!f) throw new Error('no fact ' + id);
  return `${kindTag(f.kind)} ${esc(f.text)}${short ? '' : ' <span class="cite">' + cites(f) + '</span>'}`;
}
export const cites = (f) => (f.cite || []).map((c) => { const d = D.sources.docs[c.doc]; return `${esc(d.number)}, ${esc(c.loc)}`; }).join('; ');
export const verifyNote = (text) => `<span class="verify" role="note"><b>VERIFY:</b> ${esc(String(text).replace(/^VERIFY:\s*/, ''))}</span>`;

// ---------------------------------------------------------------- the sources drawer
export function openSources(lessonId, opener) {
  const dlg = document.getElementById('src'), l = D.lessonById[lessonId]; if (!l) return;
  const items = l.sources.map((fid) => {
    const f = D.sources.facts[fid];
    const docs = (f.cite || []).map((c) => { const d = D.sources.docs[c.doc]; return `<a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.title)}</a> (${esc(d.number)}, ${esc(d.edition)}), ${esc(c.loc)}`; }).join('<br>');
    return `<li><p>${kindTag(f.kind)} ${esc(f.text)}</p>${docs ? `<p class="cite">${docs}</p>` : '<p class="cite">Made up for this training scenario.</p>'}${f.verify ? `<p class="vf"><b>VERIFY:</b> ${esc(f.verify.replace(/^VERIFY:\s*/, ''))}</p>` : ''}</li>`;
  }).join('');
  const acs = l.acs?.length ? `<p class="acs" style="padding:0 16px">ACS: ${l.acs.map(esc).join(', ')} (${esc(D.sources.docs.acs.number)})</p>` : '';
  dlg.innerHTML = `<div class="sh"><h2 id="src-h">Sources: ${esc(l.title)}</h2><button type="button" data-close>Close</button></div>${acs}<ol>${items}</ol>
    <p class="acs" style="padding:0 16px 16px">${l.cfi === 'reviewed' ? `Checked by a CFI (${esc(l.cfiBy)}, ${esc(l.cfiDate)}).` : 'Pending CFI review: no certificated flight instructor has checked this lesson yet.'}</p>`;
  dlg.querySelector('[data-close]').onclick = () => dlg.close();
  dlg.onclose = () => opener?.focus?.();
  dlg.showModal();
}
document.addEventListener('click', (e) => { const b = e.target.closest?.('[data-src]'); if (b) openSources(b.dataset.src, b); });
document.addEventListener('click', (e) => { const d = document.getElementById('src'); if (e.target === d) d.close(); });

// ---------------------------------------------------------------- multiple-choice questions, on the card of the whole course
/** q: { id, q, choices: [{ id, text, why }], answer, lesson, src }. picked: the saved id or null. open: it can still be changed, nothing is told */
export function qcard(q, picked, { top = '', foot = '', open = false, after = '' } = {}) {
  const done = picked != null && !open, [sit, ask] = Q.split(esc(q.q)), i = q.choices.findIndex((c) => c.id === q.answer), ok = picked === q.answer, label = `qt-${esc(q.id)}`;
  return `<div class="qz qc" data-q="${esc(q.id)}" ${done ? 'data-done' : ''}>${top}${Q.situation([sit], { html: true })}${Q.ask(ask, { html: true, id: label, tag: 'h4' })}${Q.todo(Q.TODO.one)}
    ${Q.answers(q.choices.map((c) => ({ t: c.text, k: c.id, right: c.id === q.answer })), { at: 'data-a', picked, done, label })}
    ${done ? `${Q.result({ ok, mine: esc(q.choices.find((c) => c.id === picked)?.why), letter: Q.LETTERS[i], why: esc(q.choices[i].why) })}${ok ? '' : Q.learn([{ t: `Lesson: ${lessonTitle(q.lesson)}`, href: lessonUrl(q.lesson) }])}${after}${Q.source(esc(q.src))}` : ''}${Q.foot(foot)}</div>`;
}
/** questions one after another in `box`, from the first one without an answer. get() -> { [question]: picked }; set(id, v) saves the first answer */
export function quiz(box, qs, { get, set, open = false, last = '', after }) {
  let at = Math.max(0, qs.findIndex((q) => get()[q.id] == null));
  const draw = () => {
    const a = get(), q = qs[at], got = a[q.id] ?? null, more = at < qs.length - 1;
    box.innerHTML = qcard(q, got, { open, top: Q.top({ n: at + 1, of: qs.length, done: qs.filter((x) => a[x.id] != null).length }),
      foot: (at ? Q.button('Back', 'data-go="-1"', { main: false }) : '') + (more ? (got != null || open ? Q.button(Q.WORDS.next, 'data-go="1"', { off: got == null }) : '') : last && Q.button(last, 'data-last', { off: got == null })) });
  };
  box.onclick = (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const q = qs[at];
    if (b.dataset.a != null) { if (!open && get()[q.id] != null) return; set(q.id, b.dataset.a); draw(); Q.reveal(box.firstElementChild); box.querySelector(open ? `[data-a="${CSS.escape(b.dataset.a)}"]` : '.primary')?.focus({ preventScroll: true }); } else if (b.dataset.go) { at += +b.dataset.go; draw(); Q.reveal(box.firstElementChild, box.querySelector('.qc-top')); box.querySelector('.qc-q').focus({ preventScroll: true }); } else if (b.dataset.last != null) after();
  };
  draw();
}

/** graded results from grade.js, one line each: expected, entered, likely cause, carried, lesson link */
export function results(g, fmtv = (v) => String(v)) {
  return `<ul class="res">${g.results.map((r) => {
    if (r.ok) return `<li class="ok"><span class="ic" aria-label="right">✓</span><span><b>${esc(r.label)}</b>: ${esc(fmtv(r.entered, r))}${r.carried ? `<br><span class="carried">Right from your own earlier numbers. The correct value from the correct numbers is ${esc(fmtv(r.expected, r))}.</span>` : ''}</span></li>`;
    return `<li class="no"><span class="ic" aria-label="wrong">✗</span><span class="why"><b>${esc(r.label)}</b>: you entered ${r.blank ? 'nothing' : esc(fmtv(r.entered, r))}; expected ${esc(fmtv(r.expected, r))}${r.carried === false && r.expectedOwn !== r.expected && Number.isFinite(r.expectedOwn) && Math.abs(r.expectedOwn - r.expected) > 1e-6 ? ` (${esc(fmtv(r.expectedOwn, r))} from your own numbers)` : ''}${r.tol >= 0.01 ? ` ±${r.tol}${r.unit === '°' ? '' : ' '}${esc(r.unit)}` : ''}.<br>${esc(r.cause?.text || '')} <a class="go" href="${lessonUrl(r.cause?.lesson || r.lesson, r.cause?.spot || r.spot)}">Lesson: ${esc(lessonTitle(r.cause?.lesson || r.lesson))}</a></span></li>`;
  }).join('')}</ul>`;
}

/** after a route change: scroll a lesson into view and light it for a moment */
export function highlightLesson(id, spot) {
  const el = document.getElementById('lesson-' + id); if (!el) return false;
  // the exact spot a mistake points at (a data-spot element inside the lesson), else the whole lesson
  const sp = spot ? el.querySelector(`[data-spot="${CSS.escape(spot)}"]`) : null, tgt = sp || el;
  if (sp) { const d = sp.closest('details'); if (d) d.open = true; }
  tgt.scrollIntoView({ block: sp ? 'center' : 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  tgt.classList.add('hl'); setTimeout(() => tgt.classList.remove('hl'), 3200);
  const h = sp || el.querySelector('h2,h3'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  return true;
}

/** the sub-page tabs of a step: items [{ id, label, done }] */
export const tabs = (n, items, cur, label = 'Parts of this step') => `<nav class="tabs" aria-label="${esc(label)}">${items.map((t) => `<a href="#/${n}/${t.id}" ${t.id === cur ? 'aria-current="page"' : ''}>${t.done ? '<span class="ck" aria-label="done">✓</span>' : ''}${esc(t.label)}</a>`).join('')}</nav>`;
/** a short citation line for a list of fact ids */
export const factCites = (ids) => `<span class="cite">${ids.map((id) => cites(D.sources.facts[id])).filter(Boolean).join('; ')}</span>`;
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
