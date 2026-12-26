// The lesson runner. It owns the flight clock: it advances the clock, stops it exactly at each checkpoint, shows the
// card, and starts the clock again from the same instant when the student continues. A checkpoint fires once per run.
// A checkpoint is either a question from the bank (question: id) or a card the lesson draws itself (render: fn), which
// is how a scenario asks the student to inspect documents and choose a plan. The runner knows nothing about how the
// flight is drawn. Scenario cards may move the clock (jump), drop a later checkpoint (skip) or replay from a moment (rewind).
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
import { markTerms, refreshWords } from '../judgment/terms.js';
import { Q } from '../judgment/qc.js';
export const PHASE_NAMES = { preflight: 'Preflight', taxi: 'Taxi', takeoff: 'Takeoff', enroute: 'In flight', approach: 'Approach', landing: 'Landing' };

export function createLesson({ flight, lesson, el, figures = {}, topicName = () => '', onStudy = null, onMiss = () => {}, onPause = () => {}, onResume = () => {}, onDone = () => {} }) {
  // "Words on this card": kept up to date whatever draws the card (a bank question here, or a scenario card)
  const words = () => { let box = el.querySelector(':scope > .jwords'); if (!box) { box = document.createElement('p'); box.className = 'jwords'; el.appendChild(box); } refreshWords(el, box); };
  new MutationObserver(() => { if (!el.hidden) words(); }).observe(el, { childList: true, subtree: true });
  const BY = new Map(lesson.bank.map((q) => [q.id, q]));
  const cps = lesson.checkpoints.filter((c) => lesson.phases.includes(c.phase)).map((c) => {
    const q = c.question ? BY.get(c.question) : null; if (c.question && !q) throw new Error(`checkpoint ${c.id}: question ${c.question} is not in the bank`);
    if (!q && !c.render) throw new Error(`checkpoint ${c.id}: needs a question or a render function`);
    return { ...c, q, topic: c.topic || (q && lesson.topicOf ? lesson.topicOf(q) : null), t: typeof c.at === 'string' && c.at.startsWith('preflight.') ? -1 : flight.resolve(c.at), fired: false, result: null };
  });
  const timed = cps.filter((c) => c.t >= 0).sort((a, b) => a.t - b.t);
  const captions = (lesson.captions || []).map((c) => ({ ...c, t: flight.resolve(c.at) })).sort((a, b) => a.t - b.t);
  const views = (lesson.views || []).map((v) => ({ ...v, t: flight.resolve(v.at) })).sort((a, b) => a.t - b.t);
  const st = { t: 0, running: false, paused: false, active: null, log: [] };

  // advance the flight clock by dt seconds, never past the next checkpoint that has not fired
  function advance(dt) {
    if (!st.running || st.paused) return 0;
    const next = timed.find((c) => !c.fired && c.t >= st.t - 1e-6), t1 = Math.min(st.t + dt, next ? next.t : Infinity, flight.duration), used = t1 - st.t;
    st.t = t1;
    if (next && st.t >= next.t) fire(next);
    else if (st.t >= flight.duration) { st.running = false; onDone(summary()); }
    return used;
  }
  // event checkpoints (preflight): fired by the page when the student reaches them
  const trigger = (moment) => { const c = cps.find((k) => k.t < 0 && k.at === moment && !k.fired); if (c) fire(c); return !!c; };
  const pendingEvent = (moment) => cps.some((k) => k.t < 0 && k.at === moment && !k.fired);

  function fire(c) {
    c.fired = true; st.paused = true; st.active = c; st.log.push({ id: c.id, question: c.q ? c.q.id : null, t: st.t });
    onPause(c); show(c);
  }
  // where the student is: which decision of the flight, and in which part of it
  const head = (c) => { const l = cps.filter((x) => !x.skipped), n = l.indexOf(c) + 1; return `<div class="qc-top"><p class="qc-n"><b>Decision ${n}</b> <span>of ${l.length} · ${PHASE_NAMES[c.phase]}${c.t < 0 ? '' : ', the flight is paused'}</span></p><div class="qc-bar" aria-hidden="true"><i style="width:${(100 * (n - 1)) / l.length}%"></i></div></div>`; };
  function show(c) {
    el.hidden = false; el.scrollTop = 0; el.className = el.className.replace(/\s*wide/, '') + (c.wide ? ' wide' : '');
    if (c.render) { c.render({ el, c, head: head(c), done: (result) => { c.result = result || { ok: true }; Object.assign(st.log[st.log.length - 1], c.result); resume(); }, study: (topic) => onStudy && onStudy(topic || c.topic) }); return; }
    const q = c.q, last = c.t < 0 ? 'Continue' : 'Continue flight', seen = new Set(), M = (t) => markTerms(t, seen), MC = (t) => markTerms(t, seen, { inControl: true });
    // the student looks first: the question stays hidden until they say they have seen what the cue describes
    let pick = null, looked = !c.observe; const why = (t) => markTerms(t, new Set());
    const draw = () => {
      const done = pick != null, ok = pick === q.answer, right = q.choices.find((k) => k.key === q.answer), mine = q.choices.find((k) => k.key === pick), [sit, ask] = Q.split(q.stem); seen.clear();
      el.innerHTML = `<div class="qc has-pic" ${done ? 'data-done' : ''}>${head(c)}
        ${Q.situation([M(c.cue), sit && looked && M(sit)], { html: true })}
        ${c.figure && figures[c.figure] ? `<div class="figure${looked ? ' seen' : ''}">${figures[c.figure]}</div>` : ''}${q.figure ? Q.situation(q.figure.lines, { title: q.figure.title }) : ''}
        ${looked ? '' : `<div class="observe" id="fobserve">${Q.ask('Look first', { id: 'fq' })}${Q.todo(M(c.observe), true)}</div>${Q.foot('<button type="button" class="primary" id="fseen">I have looked. Show the question</button>')}`}
        ${looked ? `<div id="fqa">${Q.ask(M(ask), { id: 'fq', html: true })}${Q.todo(Q.TODO.one)}
          ${Q.answers(q.choices.map((ch) => ({ t: MC(ch.text), html: true, k: ch.key, right: ch.key === q.answer })), { at: 'data-pick', picked: pick, done, label: 'fq' })}
          <div id="fresult">${done ? `${Q.result({ ok, mine: ok ? '' : why(q.feedback?.[pick] || mine.why), letter: q.answer, why: why(ok ? q.feedback?.[pick] || mine.why : right.why) })}
            ${onStudy && c.topic ? (ok ? '' : Q.learn([{ t: `Study card: ${topicName(c.topic)}`, at: 'id="fstudy"' }])) : ''}
            ${q.refs?.length ? Q.source(q.refs.slice(0, 2).map((r) => `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.label)}</a>`).join('; '), 'FAA source') : ''}` : ''}</div></div>
          ${done ? Q.foot(`<button type="button" class="primary" id="fgo">${last}</button>`) : ''}` : ''}</div>`;
      el.querySelector('#fseen')?.addEventListener('click', () => { looked = true; draw(); el.querySelector('#fq').focus({ preventScroll: true }); });
      el.querySelectorAll('.qc-a [data-pick]').forEach((b) => b.addEventListener('click', (e) => { if (!e.target.closest('.jterm,[data-term]')) answer(b.dataset.pick); }));
      el.querySelector('#fgo')?.addEventListener('click', resume); el.querySelector('#fstudy')?.addEventListener('click', () => onStudy(c.topic));
    };
    // one click answers
    const answer = (k) => {
      if (pick != null) return; pick = k; const ok = k === q.answer, y = el.scrollTop;
      c.result = { pick, ok }; Object.assign(st.log[st.log.length - 1], { pick, ok }); if (!ok && c.topic) onMiss(c.topic);
      draw(); el.scrollTop = y; el.querySelector('#fgo').focus({ preventScroll: true }); Q.reveal(el.querySelector('.qc'));
    };
    draw(); el.querySelector(c.observe ? '#fseen' : '#fq').focus({ preventScroll: true });
  }
  function resume() {
    if (!st.paused) return; const c = st.active;
    el.hidden = true; el.innerHTML = ''; st.paused = false; st.active = null; onResume(c);
  }
  const summary = () => cps.filter((c) => c.fired && !c.skipped).map((c) => ({ id: c.id, phase: c.phase, topic: c.topic, title: c.title || (c.q && c.q.stem) || c.id, custom: !c.q, answered: !!c.result, ok: !!c.result?.ok }));
  const caption = () => { let cur = null; for (const c of captions) { if (c.t > st.t) break; if (st.t < c.t + c.secs) cur = c; } return cur; };
  // the view the lesson suggests between two instants of the flight (the latest one that falls in that span)
  const viewBetween = (t0, t1) => { let hit = null; for (const v of views) if (v.t > t0 && v.t <= t1) hit = v; return hit; };
  // scenario controls
  const skip = (id) => { const c = cps.find((k) => k.id === id); if (c) c.fired = c.skipped = true; };
  const reshow = () => { if (st.active) show(st.active); };
  const hide = () => { el.hidden = true; };
  const jump = (t) => { st.t = Math.max(0, Math.min(flight.duration, t)); };
  const rewind = (t) => { for (const c of timed) if (c.t >= t - 1e-6) { c.fired = c.skipped = false; c.result = null; } st.log = st.log.filter((l) => l.t < t); st.t = t; st.paused = false; st.active = null; st.running = true; el.hidden = true; };
  return { st, cps, timed, viewBetween, advance, trigger, pendingEvent, resume, summary, caption, skip, jump, rewind, reshow, hide, start: () => { st.running = true; }, get t() { return st.t; }, set t(v) { st.t = v; } };
}
