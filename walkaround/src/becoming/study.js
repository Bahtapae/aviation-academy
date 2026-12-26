// Section 1, Study: the six parts, and one exercise at a time.
import { esc, focus, pop, phone } from './ui.js';
import { Q } from './card.js';
import { PARTS, META } from './lessons.js';
import { cite } from './sources.js';
import { PIC } from './pictures.js';
import { KINDS } from './steps.js';
export function createStudy({ body, live, store, go }) {
  let cur = null, X = null;
  const no = (P) => PARTS.indexOf(P) + 1, isDone = (id) => !!store.data.study[id], count = (P) => P.steps.filter((s) => isDone(s.id)).length;
  const all = PARTS.reduce((n, P) => n + P.steps.length, 0), nDone = () => PARTS.reduce((n, P) => n + count(P), 0);
  function home() {
    X?.leave?.(); cur = X = null; const nextP = PARTS.find((P) => count(P) < P.steps.length);
    body.innerHTML = `<section class="hm"><h1 tabindex="-1">Study</h1><p class="lede">${META.list}</p>
      <div class="mt" role="progressbar" aria-label="Exercises done" aria-valuemin="0" aria-valuemax="${all}" aria-valuenow="${nDone()}"><i style="width:${nDone() / all * 100}%"></i></div><p class="small">${nDone()} of ${all} exercises done</p>${nextP ? `<p class="go"><a class="btn primary big" href="#study/${nextP.id}">${nDone() ? 'Continue with' : 'Start'} part ${no(nextP)}</a></p>` : ''}
      <ol class="parts">${PARTS.map((P) => { const n = count(P), ok = n === P.steps.length; return `<li><a href="#study/${P.id}" class="pc ${ok ? 'done' : ''} ${P === nextP ? 'next' : ''}"><span class="pp">${PIC[P.pic]()}</span><span class="pt"><b>Part ${no(P)}</b><strong>${esc(P.title)}</strong><span>${esc(P.goal)}</span><em>${ok ? 'Finished' : n ? `${n} of ${P.steps.length} done` : `${P.steps.length} exercises`}</em></span></a></li>`; }).join('')}</ol>
      ${nDone() === all ? `<p class="fin">${META.end}</p>` : ''}</section>`;
    focus(body.querySelector('h1'));
  }
  // (P.id stands in the links and in the saved progress; the number that the student reads is the place in the list)
  // #study/2 opens the part where you were; #study/2/months a certain exercise
  function open(n, id) {
    const P = PARTS.find((p) => String(p.id) === String(n)); if (!P) return home();
    let i = P.steps.findIndex((s) => s.id === id); if (i < 0) { i = P.steps.findIndex((s) => !isDone(s.id)); if (i < 0) i = 0; }
    step(P, i);
  }
  function step(P, i) {
    X?.leave?.(); const s = P.steps[i]; cur = { P, i, s }; store.data.last[P.id] = s.id; store.save();
    body.innerHTML = `<section class="st" data-step="${s.id}"><div class="top"><a class="crumb" href="#study">‹ All parts</a><span class="small">Part ${no(P)}: ${esc(P.short)}</span></div>
      <ol class="dots" aria-label="Exercises of this part">${P.steps.map((q, k) => `<li><a href="#study/${P.id}/${q.id}" class="${isDone(q.id) ? 'done' : ''}" ${k === i ? 'aria-current="step"' : ''} aria-label="Exercise ${k + 1}: ${esc(q.title)}${isDone(q.id) ? ', done' : ''}">${isDone(q.id) && k !== i ? '✓' : k + 1}</a></li>`).join('')}</ol>
      <div class="grid"><header class="hd"><h1 tabindex="-1">${esc(s.title)}</h1><p class="idea">${esc(s.idea)}</p></header><div class="scene"></div><div class="side qc"><div class="ctop"></div><div class="fb"></div><div class="nx qc-foot" hidden></div></div></div>
      <footer class="ft"><p class="src">Rules: ${cite(s.src)}</p>${s.v && (!META.have || META.have.includes(s.v.join('-v'))) ? `<p class="src"><a href="${META.video}${s.v[0]}-v${s.v[1]}">Watch the video about this</a></p>` : ''}</footer></section>`;
    const $ = (q) => body.querySelector(q), side = $('.side'), count = (n, of, what = 'Question') => { $('.ctop').innerHTML = Q.top({ n, of, what }); }; count(i + 1, P.steps.length, 'Exercise');
    const say = (t) => { live.textContent = t; }, see = (el) => Q.reveal(side, el || side.querySelector('.qc-res') || undefined);
    X = KINDS[s.kind]({ s, store, scene: $('.scene'), fb: $('.fb'), live: say, count, see, one: () => $('.grid').classList.add('one'), card: (on) => side.toggleAttribute('data-done', on),
      told: () => { const e = side.querySelector('.qc-res'); if (e) { pop(e); say(e.textContent.replace(/\s+/g, ' ')); } }, top: () => see(side.querySelector('.qc-top')), done: (r, of, o) => finish(r, of, o) });
    focus($('h1')); if (phone()) scrollTo(0, 0); else scrollTo({ top: 0, behavior: 'auto' });
  }
  function finish(right, of, { quiet = false } = {}) {
    const { P, i, s } = cur, was = store.data.study[s.id]; store.data.study[s.id] = { ok: Math.max(right, was?.ok || 0), of }; store.save();
    const next = P.steps[i + 1], partDone = count(P) === P.steps.length, e = body.querySelector('.nx'); e.hidden = false;
    const to = next ? [`#study/${P.id}/${next.id}`, 'Next exercise'] : !partDone ? [`#study/${P.id}`, 'Do the exercises that are left'] : PARTS[no(P)] ? [`#study/${PARTS[no(P)].id}`, `Go to part ${no(P) + 1}`] : META.next;
    e.innerHTML = `${!next && partDone ? `<p class="partdone"><b>Part ${no(P)} is finished.</b></p>` : ''}${!quiet && (of > 1 || right < of) ? '<button type="button" data-again>Do it again</button>' : ''}<a class="btn primary" data-primary href="${to[0]}">${to[1]}</a>`;
    e.querySelector('[data-again]')?.addEventListener('click', () => step(P, i)); body.querySelector(`.dots li:nth-child(${i + 1}) a`).classList.add('done');
    if (!quiet && !phone()) focus(e.querySelector('[data-primary]'));
  }
  function key(e) {
    if (!X) return false; if (X.key?.(e)) return true;
    if (e.key === 'Enter') { const b = body.querySelector('.fb [data-primary]:not(:disabled), .fb [data-check]:not(:disabled), .nx:not([hidden]) [data-primary]'); if (b) b.click(); return !!b; }
    if (!/^[a-h1-9]$/i.test(e.key) || body.querySelector('.side[data-done]')) return false;
    const l = [...body.querySelectorAll('.fb .qc-a button')], b = l.find((x) => !x.disabled && x.querySelector('b')?.textContent === e.key.toUpperCase()) || l[+e.key - 1]; if (b && !b.disabled) b.click(); return !!b;
  }
  void go;
  return { home, open, key, leave() { X?.leave?.(); cur = X = null; }, state: () => (cur ? { part: cur.P.id, step: cur.s.id, kind: cur.s.kind, done: isDone(cur.s.id), x: X.state() } : { home: true, done: nDone(), all }), get x() { return X; }, solve: (w) => X.solve(w) };
}
