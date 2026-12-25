// Section 1, Study: the six parts, and one exercise at a time.
import { esc, h, focus, pop, RM, phone } from './ui.js';
import { PARTS } from './lessons.js';
import { cite } from './sources.js';
import { paper, calendar, SCENES } from './pictures.js';
import { KINDS } from './steps.js';
const PIC = { pilot: () => paper('pilot'), medical: () => paper('medical', { put: [['limits', 'None'], ['date', 'May 3, 2026']] }), months: () => calendar(), airw: () => paper('airw'), logbook: () => paper('logbook', { q: { title: 'AIRFRAME|LOGBOOK' } }), phone: () => SCENES.ntsb() };
export function createStudy({ body, live, store, go }) {
  let cur = null, X = null;
  const isDone = (id) => !!store.data.study[id], count = (P) => P.steps.filter((s) => isDone(s.id)).length;
  const all = PARTS.reduce((n, P) => n + P.steps.length, 0), nDone = () => PARTS.reduce((n, P) => n + count(P), 0);
  function home() {
    cur = X = null; const nextP = PARTS.find((P) => count(P) < P.steps.length);
    body.innerHTML = `<section class="hm"><h1 tabindex="-1">Study</h1><p class="lede">Six parts, in order. In each exercise you do something: sort the papers, count the months, read the logbook, make the call. Watch the videos of a part first, then this is easy.</p>
      <div class="mt" role="progressbar" aria-label="Exercises done" aria-valuemin="0" aria-valuemax="${all}" aria-valuenow="${nDone()}"><i style="width:${nDone() / all * 100}%"></i></div><p class="small">${nDone()} of ${all} exercises done</p>
      <ol class="parts">${PARTS.map((P) => { const n = count(P), ok = n === P.steps.length; return `<li><a href="#study/${P.id}" class="pc ${ok ? 'done' : ''} ${P === nextP ? 'next' : ''}"><span class="pp">${PIC[P.pic]()}</span><span class="pt"><b>Part ${P.id}</b><strong>${esc(P.title)}</strong><span>${esc(P.goal)}</span><em>${ok ? 'Finished' : n ? `${n} of ${P.steps.length} done` : `${P.steps.length} exercises`}</em></span></a></li>`; }).join('')}</ol>
      ${nDone() === all ? '<p class="fin"><b>You have done all six parts.</b> <a class="btn primary" href="#test">Go to the test</a></p>' : ''}</section>`;
    focus(body.querySelector('h1'));
  }
  // #study/2 opens the part where you were; #study/2/months a certain exercise
  function open(n, id) {
    const P = PARTS.find((p) => String(p.id) === String(n)); if (!P) return home();
    let i = P.steps.findIndex((s) => s.id === id); if (i < 0) { i = P.steps.findIndex((s) => !isDone(s.id)); if (i < 0) i = 0; }
    step(P, i);
  }
  function step(P, i) {
    const s = P.steps[i]; cur = { P, i, s }; store.data.last[P.id] = s.id; store.save();
    body.innerHTML = `<section class="st" data-step="${s.id}"><div class="top"><a class="crumb" href="#study">All parts</a><span class="small">Part ${P.id}: ${esc(P.short)}</span></div>
      <ol class="dots" aria-label="Exercises of this part">${P.steps.map((q, k) => `<li><a href="#study/${P.id}/${q.id}" class="${isDone(q.id) ? 'done' : ''}" ${k === i ? 'aria-current="step"' : ''} aria-label="Exercise ${k + 1}: ${esc(q.title)}${isDone(q.id) ? ', done' : ''}">${isDone(q.id) && k !== i ? '✓' : k + 1}</a></li>`).join('')}</ol>
      <div class="grid"><header class="hd"><h1 tabindex="-1">${esc(s.title)}</h1><p class="idea">${esc(s.idea)}</p></header><div class="scene"></div><div class="side"><div class="fb"></div><div class="nx" hidden></div></div></div>
      <footer class="ft"><p class="src">Rules: ${cite(s.src)}</p>${s.v ? `<p class="src"><a href="../course/becoming/#video-bc-${s.v[0]}-v${s.v[1]}">Watch the video about this</a></p>` : ''}</footer></section>`;
    const $ = (q) => body.querySelector(q); X = KINDS[s.kind]({ s, store, scene: $('.scene'), fb: $('.fb'), live: (t) => { live.textContent = t; }, done: (r, of, o) => finish(r, of, o) });
    focus($('h1')); if (phone()) scrollTo(0, 0); else scrollTo({ top: 0, behavior: 'auto' });
  }
  function finish(right, of, { quiet = false } = {}) {
    const { P, i, s } = cur, was = store.data.study[s.id]; store.data.study[s.id] = { ok: Math.max(right, was?.ok || 0), of }; store.save();
    const next = P.steps[i + 1], partDone = count(P) === P.steps.length, e = body.querySelector('.nx'); e.hidden = false;
    e.innerHTML = `<div class="go">${next ? `<a class="btn primary" data-primary href="#study/${P.id}/${next.id}">Next exercise</a>` : partDone ? (P.id < PARTS.length ? `<a class="btn primary" data-primary href="#study/${P.id + 1}">Go to part ${P.id + 1}</a>` : '<a class="btn primary" data-primary href="#test">Go to the test</a>') : `<a class="btn primary" data-primary href="#study/${P.id}">Do the exercises that are left</a>`}${of > 1 || right < of ? '<button type="button" data-again>Do it again</button>' : ''}</div>${!next && partDone ? `<p class="partdone"><b>Part ${P.id} is finished.</b></p>` : ''}`;
    e.querySelector('[data-again]')?.addEventListener('click', () => step(P, i)); body.querySelector(`.dots li:nth-child(${i + 1}) a`).classList.add('done'); pop(e);
    if (!quiet && !phone()) focus(e.querySelector('[data-primary]'));
    if (!quiet && phone()) { const r = e.getBoundingClientRect(); if (r.bottom > innerHeight) scrollBy({ top: Math.min(r.bottom - innerHeight + 12, (body.querySelector('.fb .verdict') || e).getBoundingClientRect().top - 80), behavior: RM() ? 'auto' : 'smooth' }); }
  }
  function key(e) { if (!X) return false; if (X.key?.(e)) return true; if (e.key === 'Enter') { const b = body.querySelector('.fb [data-primary]:not(:disabled), .fb [data-check]:not(:disabled), .nx:not([hidden]) [data-primary]'); if (b) { b.click(); return true; } } return false; }
  void h; void go;
  return { home, open, key, state: () => (cur ? { part: cur.P.id, step: cur.s.id, kind: cur.s.kind, done: isDone(cur.s.id), x: X.state() } : { home: true, done: nDone(), all }), solve: (w) => X.solve(w) };
}
