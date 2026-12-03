// The lesson runner. It owns the flight clock: it advances the clock, stops it exactly at each checkpoint, shows the
// question card, and starts the clock again from the same instant when the student presses Continue. A checkpoint
// fires once per run. It knows nothing about how the flight is drawn.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const PHASE_NAMES = { preflight: 'Preflight', taxi: 'Taxi', takeoff: 'Takeoff', enroute: 'In flight', approach: 'Approach', landing: 'Landing' };

export function createLesson({ flight, lesson, el, figures = {}, onPause = () => {}, onResume = () => {}, onDone = () => {} }) {
  const BY = new Map(lesson.bank.map((q) => [q.id, q]));
  const cps = lesson.checkpoints.filter((c) => lesson.phases.includes(c.phase)).map((c) => {
    const q = BY.get(c.question); if (!q) throw new Error(`checkpoint ${c.id}: question ${c.question} is not in the bank`);
    return { ...c, q, t: c.phase === 'preflight' ? -1 : flight.resolve(c.at), fired: false, result: null };
  });
  const timed = cps.filter((c) => c.t >= 0).sort((a, b) => a.t - b.t);
  const captions = (lesson.captions || []).map((c) => ({ ...c, t: flight.resolve(c.at) })).sort((a, b) => a.t - b.t);
  const views = (lesson.views || []).map((v) => ({ ...v, t: flight.resolve(v.at) })).sort((a, b) => a.t - b.t);
  const st = { t: 0, running: false, paused: false, active: null, log: [] };

  // advance the flight clock by dt seconds, never past the next checkpoint that has not fired
  function advance(dt) {
    if (!st.running || st.paused) return 0;
    const next = timed.find((c) => !c.fired), t1 = Math.min(st.t + dt, next ? next.t : Infinity, flight.duration), used = t1 - st.t;
    st.t = t1;
    if (next && st.t >= next.t) fire(next);
    else if (st.t >= flight.duration) { st.running = false; onDone(summary()); }
    return used;
  }
  // event checkpoints (preflight): fired by the page when the student reaches them
  const trigger = (moment) => { const c = cps.find((k) => k.t < 0 && k.at === moment && !k.fired); if (c) fire(c); return !!c; };
  const pendingEvent = (moment) => cps.some((k) => k.t < 0 && k.at === moment && !k.fired);

  function fire(c) {
    c.fired = true; st.paused = true; st.active = c; st.log.push({ id: c.id, question: c.q.id, t: st.t });
    onPause(c); show(c);
  }
  function show(c) {
    const q = c.q, last = c.t < 0 ? 'Continue' : 'Continue flight';
    el.innerHTML = `
      <p class="eyebrow">${PHASE_NAMES[c.phase]} checkpoint<span>The flight is paused</span></p>
      <p class="cue">${esc(c.cue)}</p>${c.figure && figures[c.figure] ? `<div class="figure">${figures[c.figure]}</div>` : ''}${q.figure ? `<div class="report"><b>${esc(q.figure.title)}</b><pre>${q.figure.lines.map(esc).join('\n')}</pre>${q.figure.note ? `<small>${esc(q.figure.note)}</small>` : ''}</div>` : ''}
      <h2 tabindex="-1" id="fq">${esc(q.stem)}</h2>
      <div class="choices" role="radiogroup" aria-labelledby="fq">${q.choices.map((ch) => `<label class="choice"><input type="radio" name="fpick" value="${ch.key}"><b>${ch.key}</b><span>${esc(ch.text)}</span></label>`).join('')}</div>
      <div class="result" id="fresult" role="status" hidden></div>
      <div class="actions"><button type="button" class="primary" id="fcheck" disabled>Check answer</button></div>
      <p class="src">${esc(q.source === 'official' ? 'Official FAA sample question' : 'Original practice question')} · ${esc(q.id)}</p>`;
    el.hidden = false; el.scrollTop = 0;
    const check = el.querySelector('#fcheck'); let pick = null;
    el.querySelectorAll('input[name=fpick]').forEach((r) => r.addEventListener('change', () => { pick = r.value; check.disabled = false; }));
    check.addEventListener('click', () => {
      if (!pick) return; const ok = pick === q.answer, right = q.choices.find((k) => k.key === q.answer), mine = q.choices.find((k) => k.key === pick);
      c.result = { pick, ok }; st.log[st.log.length - 1].pick = pick; st.log[st.log.length - 1].ok = ok;
      el.querySelectorAll('.choice').forEach((lab) => { const v = lab.querySelector('input').value; lab.classList.toggle('right', v === q.answer); lab.classList.toggle('wrong', v === pick && !ok); lab.querySelector('input').disabled = true; });
      const fb = q.feedback?.[pick] || mine.why, res = el.querySelector('#fresult');
      res.innerHTML = `<p class="verdict ${ok ? 'ok' : 'no'}">${ok ? 'Correct.' : `Not this time. The best answer is ${q.answer}.`}</p><p>${esc(fb)}</p>${ok ? '' : `<p><b>${q.answer}:</b> ${esc(right.why)}</p>`}
        ${q.refs?.length ? `<p class="refs">Check it: ${q.refs.slice(0, 2).map((r) => `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.label)}</a>`).join('; ')}</p>` : ''}`;
      res.hidden = false;
      el.querySelector('.actions').innerHTML = `<button type="button" class="primary" id="fgo">${last}</button>`;
      const go = el.querySelector('#fgo'); go.addEventListener('click', resume); go.focus({ preventScroll: true }); res.scrollIntoView({ block: 'nearest' });
    });
    el.querySelector('h2').focus({ preventScroll: true });
  }
  function resume() {
    if (!st.paused) return; const c = st.active;
    el.hidden = true; el.innerHTML = ''; st.paused = false; st.active = null; onResume(c);
  }
  const summary = () => cps.map((c) => ({ id: c.id, phase: c.phase, question: c.q.id, stem: c.q.stem, answered: !!c.result, ok: !!c.result?.ok }));
  const caption = () => { let cur = null; for (const c of captions) { if (c.t > st.t) break; if (st.t < c.t + c.secs) cur = c; } return cur; };
  // the view the lesson suggests between two instants of the flight (the latest one that falls in that span)
  const viewBetween = (t0, t1) => { let hit = null; for (const v of views) if (v.t > t0 && v.t <= t1) hit = v; return hit; };
  return { st, cps, timed, viewBetween, advance, trigger, pendingEvent, resume, summary, caption, start: () => { st.running = true; }, get t() { return st.t; }, set t(v) { st.t = v; } };
}
