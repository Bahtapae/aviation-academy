/* Aviation Academy — static learning app. Content comes from data/curriculum.json,
   which is built from the Obsidian vault. Progress lives in this browser only. */
(() => {
  'use strict';
  const DAY = 864e5;
  const INTERVALS = [0, 1, 3, 7, 16, 35];   // days; step index -> next gap
  const DELAY_MIN = 20 * 3600e3;            // a retrieval counts as "delayed" after ~a day
  const KEY = 'aviation-academy-progress-v1';
  const $main = document.getElementById('main');
  let D = null;                              // curriculum data
  let storageOk = true;

  // ---------- progress store ----------
  const blank = () => ({ v: 1, lessons: {}, concepts: {}, answers: {}, last: null });
  let S = blank();
  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(blank(), JSON.parse(raw)); }
    catch (e) { storageOk = false; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); storageOk = true; } catch (e) { storageOk = false; }
    updateBadge();
  }
  const now = () => (window.__AA_NOW__ ? window.__AA_NOW__() : Date.now());   // test hook for time travel

  // ---------- helpers ----------
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const lessonState = (id) => (S.lessons[id] ||= { reveal: 0, done: false, started: now(), missed: [] });
  const isDemonstrated = (cid) => (S.concepts[cid]?.step || 0) >= 2;
  const isStudied = (lid) => !!S.lessons[lid]?.done;
  const fmtDays = (t) => {
    const d = Math.round((t - now()) / DAY);
    if (t <= now()) return 'now';
    if (d <= 0) return 'later today';
    if (d === 1) return 'tomorrow';
    return `in ${d} days`;
  };
  function dueConcepts() {
    const t = now();
    return Object.entries(S.concepts).filter(([, c]) => c.due != null && c.due <= t).map(([id]) => id);
  }
  function updateBadge() {
    const b = document.getElementById('due-badge');
    if (!b || !D) return;
    const n = dueConcepts().length;
    b.hidden = n === 0; b.textContent = n;
  }

  // ---------- scheduling ----------
  // Returns the outcome so the UI can explain what happens next.
  function record(qid, choice, sure, ctx) {
    const q = D.quizzes[qid], t = now();
    const ok = choice === q.answer;
    S.answers[qid] = { choice, ok, sure, t, ctx };
    if (q.kind === 'predict') { save(); return { ok, predict: true }; }
    const c = (S.concepts[q.concept] ||= { step: 0, due: null, studied: t, anchor: t, lapses: 0, hist: [] });
    c.hist.push({ q: qid, ok, sure, t, ctx });
    if (c.hist.length > 40) c.hist.shift();
    let outcome;
    if (ok && sure) {
      if (c.step >= 1 && t - c.anchor >= DELAY_MIN) {
        c.step = Math.min(c.step + 1, INTERVALS.length - 1);
        c.anchor = t; c.due = t + INTERVALS[c.step] * DAY; outcome = 'promoted';
      } else {
        if (c.step === 0) c.step = 1;
        if (c.due == null || c.due <= t) c.due = t + DAY;
        outcome = 'same-day';
      }
    } else if (ok) {
      c.step = Math.min(c.step, 1) || 1; c.due = t + DAY; outcome = 'unsure';
    } else {
      c.lapses++; c.step = 1; c.anchor = t; c.due = t; outcome = 'missed';
    }
    if ((ctx === 'lesson') && (!ok || !sure) && q.lesson) {
      const ls = lessonState(q.lesson);
      if (!ls.missed.includes(q.concept)) ls.missed.push(q.concept);
    }
    save();
    return { ok, sure, outcome, concept: q.concept, step: c.step, due: c.due };
  }
  function pickQuestion(cid, exclude = []) {
    const pool = D.concepts[cid].pool.slice();
    const seenAt = (id) => S.answers[id]?.t || 0;
    pool.sort((a, b) => seenAt(a) - seenAt(b));
    const fresh = pool.find(id => !exclude.includes(id));
    if (fresh) return fresh;
    // everything was used: avoid re-asking the question most recently missed
    const lastMiss = (S.concepts[cid]?.hist || []).filter(x => !x.ok).map(x => x.q).pop();
    return pool.find(id => id !== lastMiss) || pool[0];
  }

  // ---------- question component ----------
  // opts: {ctx, onAnswered, fromLesson, fromSection, allowRetry, fresh}
  function renderQuiz(qid, opts = {}) {
    const q = D.quizzes[qid];
    const concept = D.concepts[q.concept];
    const prior = opts.fresh ? null : S.answers[qid];
    const letters = Object.keys(q.choicesHtml);
    const kindLabel = { predict: 'Predict: commit to a guess, it isn\'t scored', check: 'Check your understanding', practice: 'Your turn', scenario: 'Scenario', review: 'Review' }[q.kind];
    const name = `q-${qid}-${Math.random().toString(36).slice(2, 7)}`;
    const el = h(`<div class="quiz" data-qid="${esc(qid)}">
      <fieldset>
        <legend><div class="kind"><b>${esc(kindLabel)}</b>${q.kind !== 'predict' ? ` · ${esc(concept.title)}` : ''}</div><div class="prompt">${q.promptHtml}</div></legend>
        <div class="opts">${letters.map((L, i) => `<label class="opt" data-c="${L}"><input type="radio" name="${name}" value="${L}"><span class="letter">${'ABC'[i]}</span><span class="otext">${q.choicesHtml[L]}</span></label>`).join('')}</div>
      </fieldset>
      <div class="quiz-actions">
        <button class="btn small" type="button" data-act="check" disabled>Check answer</button>
        ${q.kind !== 'predict' ? '<label class="sure"><input type="checkbox" data-act="unsure"> I\'m not sure</label>' : ''}
      </div>
      <div class="fb-slot" aria-live="polite"></div>
    </div>`);
    const checkBtn = el.querySelector('[data-act="check"]');
    el.addEventListener('change', (e) => { if (e.target.type === 'radio') checkBtn.disabled = false; });
    checkBtn.addEventListener('click', () => {
      const sel = el.querySelector('input[type=radio]:checked');
      if (!sel) return;
      const unsure = !!el.querySelector('[data-act="unsure"]')?.checked;
      const res = record(qid, sel.value, !unsure, opts.ctx || q.kind);
      showResult(el, q, sel.value, res, opts);
      opts.onAnswered && opts.onAnswered(res);
    });
    if (prior) showResult(el, q, prior.choice, { ok: prior.ok, sure: prior.sure, predict: q.kind === 'predict', restored: true }, opts);
    return el;
  }

  function showResult(el, q, choice, res, opts) {
    el.classList.add('answered');
    el.querySelectorAll('input').forEach(i => { i.disabled = true; if (i.value === choice) i.checked = true; });
    el.querySelector('.quiz-actions').hidden = true;
    el.querySelectorAll('.opt').forEach(o => {
      const c = o.dataset.c;
      if (c === q.answer) { o.classList.add('is-answer'); o.querySelector('.otext').insertAdjacentHTML('beforeend', '<span class="tag ok">Correct answer</span>'); }
      else if (c === choice) { o.classList.add('is-wrong'); o.querySelector('.otext').insertAdjacentHTML('beforeend', '<span class="tag no">Your answer</span>'); }
    });
    const concept = D.concepts[q.concept];
    let cls, verdict;
    if (res.predict) { cls = 'predict'; verdict = res.ok ? 'Good instinct.' : 'Not quite, and that\'s the point of predicting.'; }
    else if (res.ok && res.sure) { cls = 'ok'; verdict = 'Correct.'; }
    else if (res.ok) { cls = 'shaky'; verdict = 'Correct, but you weren\'t sure. This concept will come back tomorrow.'; }
    else { cls = 'no'; verdict = res.sure ? 'Not quite. You were confident, so this one is worth fixing now.' : 'Not quite.'; }
    const others = Object.keys(q.whyHtml).filter(c => c !== q.answer && c !== choice);
    const letter = (c) => 'ABC'[Object.keys(q.whyHtml).indexOf(c)];
    let body = `<p class="verdict">${verdict}</p>`;
    if (choice !== q.answer) body += `<p><strong>Why ${letter(choice)} is tempting but wrong:</strong> ${q.whyHtml[choice]}</p>`;
    body += `<p><strong>${choice === q.answer ? 'Why' : `Why ${letter(q.answer)} is right`}:</strong> ${q.whyHtml[q.answer].replace(/^Correct\.\s*/, '')}</p>`;
    if (q.explainHtml) body += q.explainHtml;
    if (others.length) body += `<details><summary>Why the other option${others.length > 1 ? 's are' : ' is'} wrong</summary><ul class="others">${others.map(c => `<li><strong>${letter(c)}.</strong> ${q.whyHtml[c]}</li>`).join('')}</ul></details>`;
    const missed = !res.predict && (!res.ok || !res.sure);
    const from = opts.fromLesson ? `?from=${encodeURIComponent(opts.fromLesson)}.${opts.fromSection}` : '';
    if (!res.predict) {
      body += `<div class="next-steps">`;
      if (missed) body += `<a class="btn small" href="#/concept/${esc(q.concept)}${from}">Review the concept: ${esc(concept.title)}</a>`;
      if (missed && opts.allowRetry !== false) body += `<button class="btn small ghost" type="button" data-act="retry">Try a different question on this</button>`;
      if (!missed) body += `<a class="link-btn" href="#/concept/${esc(q.concept)}${from}">Concept note: ${esc(concept.title)}</a>`;
      body += `</div>`;
    }
    const fb = h(`<div class="feedback ${cls}">${body}</div>`);
    const slot = el.querySelector('.fb-slot');
    slot.innerHTML = ''; slot.appendChild(fb);
    const retry = fb.querySelector('[data-act="retry"]');
    if (retry) retry.addEventListener('click', () => {
      retry.disabled = true;
      const used = [q.id, ...Array.from(document.querySelectorAll('.quiz[data-qid]')).map(n => n.dataset.qid)];
      const alt = pickQuestion(q.concept, used);
      const wrap = h(`<div class="retry-wrap"><p class="retry-label">Another question on ${esc(concept.title)}</p></div>`);
      wrap.appendChild(renderQuiz(alt, { ...opts, ctx: 'retry', fresh: true }));
      el.after(wrap);
      wrap.querySelector('input')?.focus();
    });
  }

  // ---------- views ----------
  function setNav(name) {
    document.querySelectorAll('[data-nav]').forEach(a => {
      if (a.dataset.nav === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  function storageNotice() {
    return storageOk ? '' : '<p class="notice">This browser isn\'t saving progress (private mode or blocked storage). You can still study, but your progress will reset when you close the tab.</p>';
  }

  function routeList(ids, { showMeta = true } = {}) {
    const order = D.lessonOrder;
    const nextId = order.find(id => !isStudied(id));
    return `<ol class="route">${ids.map(id => {
      const L = D.lessons[id];
      const cur = D.curriculum.find(c => c.id === id);
      if (!L) return `<li class="locked"><span class="pt"></span><span class="future"><span class="id">${esc(id)}</span><span class="t">${esc(cur.title)}</span>${showMeta ? `<span class="meta">Phase ${cur.phase}</span>` : ''}</span></li>`;
      const studied = isStudied(id);
      const demo = studied && L.concepts.every(isDemonstrated);
      const ls = S.lessons[id];
      const status = demo ? 'Demonstrated' : studied ? 'Studied' : id === nextId ? (ls ? 'Continue' : 'Up next') : ls ? 'In progress' : `${L.minutes} min`;
      const cls = demo ? 'studied demonstrated' : studied ? 'studied' : id === nextId ? 'next' : '';
      return `<li class="${cls}"><span class="pt"></span><a href="#/lesson/${id}"><span class="id">${id}</span><span class="t">${esc(L.title)}</span>${showMeta ? `<span class="meta">${status}</span>` : ''}</a></li>`;
    }).join('')}</ol>`;
  }

  function viewHome() {
    setNav('home');
    window.AACourse.renderHome($main, storageNotice());
    window.scrollTo(0, 0);
  }

  // The earlier lesson drafts (built from the vault) keep working, with their resume button and progress.
  function draftsIntro() {
    const order = D.lessonOrder;
    const studied = order.filter(isStudied).length;
    const allConcepts = Object.keys(D.concepts);
    const demo = allConcepts.filter(isDemonstrated).length;
    const due = dueConcepts().length;
    const last = S.last && D.lessons[S.last.lesson] && !isStudied(S.last.lesson) ? S.last : null;
    const nextId = order.find(id => !isStudied(id));
    let primary = '';
    if (last) primary = `<a class="btn" href="#/lesson/${last.lesson}">Resume ${esc(last.lesson)}: ${esc(D.lessons[last.lesson].title)}</a>`;
    else if (nextId) primary = `<a class="btn ghost" href="#/lesson/${nextId}">Open ${nextId}: ${esc(D.lessons[nextId].title)}</a>`;
    const reviewBtn = due ? `<a class="btn ghost" href="#/review">Review ${due} concept${due > 1 ? 's' : ''} due now</a>` : '';
    return `<div class="drafts-intro">
      <p class="notice drafts">These are the site’s first lessons, written before the new course layout. They’ll be reworked into the new sections (mostly <b>How airplanes fly</b> and <b>Weight, balance, and performance</b>). They still work, and your progress in them is kept. <a href="#/">Go to the new course</a></p>
      <div class="btn-row">${primary}${reviewBtn}</div>
      <div class="stats">
        <div class="stat"><b>${studied} of ${order.length}</b><span>lessons studied</span></div>
        <div class="stat"><b>${demo} of ${allConcepts.length}</b><span>concepts demonstrated</span></div>
        <div class="stat"><b>${due}</b><span>due for review</span></div>
      </div></div>`;
  }

  function viewLesson(id, targetSlug) {
    const L = D.lessons[id];
    if (!L) return viewMissing(`There's no lesson called ${id}.`);
    setNav('map');
    const ls = lessonState(id);
    S.last = { lesson: id };
    if (targetSlug) {
      const ti = L.sections.findIndex(s => s.slug === targetSlug);
      if (ti > ls.reveal) ls.reveal = ti;
    }
    save();
    const scenarioIdx = L.sections.findIndex(s => s.kind === 'scenario');
    const curEntry = D.curriculum.find(c => c.id === id);
    const prereqs = L.prerequisites.filter(p => D.lessons[p]);
    const unmet = prereqs.filter(p => !isStudied(p));
    const idx = D.lessonOrder.indexOf(id);
    const next = D.lessonOrder[idx + 1];
    $main.innerHTML = `${storageNotice()}<div class="lesson">
      <nav class="rail" aria-label="Lesson sections"><ol id="rail"></ol></nav>
      <article>
        <div class="progress-strip" id="strip"></div>
        <header class="lesson-head">
          <div class="crumbs"><a href="#/map">Lessons</a> / ${esc(L.module)} / ${esc(id)}</div>
          <h1>${esc(L.title)}</h1>
          <ul class="chips"><li class="strong">${L.minutes} min</li>${L.acs.map(a => `<li title="ACS element">${esc(a)}</li>`).join('')}</ul>
          ${unmet.length ? `<p class="prereq">Builds on ${unmet.map(p => `<a href="#/lesson/${p}">${p} ${esc(D.lessons[p].title)}</a>`).join(', ')}. Start there if this is new to you.</p>` : ''}
        </header>
        <div id="secs"></div>
        <div id="lesson-end"></div>
      </article>
    </div>`;
    const secs = document.getElementById('secs');
    const fromAnchor = targetSlug;

    function sectionEl(i) {
      const s = L.sections[i];
      const segNum = s.kind === 'segment' ? L.sections.slice(0, i + 1).filter(x => x.kind === 'segment').length : 0;
      const el = h(`<section class="sec" id="s-${s.slug}" data-i="${i}" data-kind="${s.kind}"><h2>${segNum ? `<span class="num">${segNum}</span>` : ''}${esc(s.title)}</h2><div class="prose"></div></section>`);
      const prose = el.querySelector('.prose');
      prose.innerHTML = s.html;
      prose.querySelectorAll('[data-quiz]').forEach(ph => {
        const qid = ph.dataset.quiz;
        ph.replaceWith(renderQuiz(qid, { ctx: 'lesson', fromLesson: id, fromSection: i, onAnswered: () => refreshContinue() }));
      });
      if (s.kind === 'goals' && scenarioIdx > i && ls.reveal < scenarioIdx) {
        const sk = h(`<p class="skipper">Already know this material? <button class="link-btn" type="button">Skip to the scenario</button> and test yourself.</p>`);
        sk.querySelector('button').addEventListener('click', () => { ls.reveal = scenarioIdx; save(); renderUpTo(); document.getElementById(`s-${L.sections[scenarioIdx].slug}`).scrollIntoView({ behavior: 'smooth' }); });
        el.appendChild(sk);
      }
      if (s.kind === 'summary') el.appendChild(recheckBlock());
      return el;
    }

    function recheckBlock() {
      const missed = (ls.missed || []).filter(cid => D.concepts[cid]);
      const box = h(`<div class="recheck"></div>`);
      if (!missed.length) return box;
      box.appendChild(h(`<h3>Before you go: one more try at what you missed</h3>`));
      box.appendChild(h(`<p>You missed or weren't sure about ${missed.length === 1 ? 'one concept' : `${missed.length} concepts`} in this lesson. Here's a different question on each. ${missed.length === 1 ? 'It' : 'They'}'ll also come back in your review queue tomorrow.</p>`));
      const used = Array.from(secs.querySelectorAll('.quiz[data-qid]')).map(n => n.dataset.qid);
      ls.recheck ||= {};
      for (const cid of missed) {
        const qid = ls.recheck[cid] || (ls.recheck[cid] = pickQuestion(cid, used));
        box.appendChild(renderQuiz(qid, { ctx: 'recheck', fromLesson: id, fromSection: L.sections.findIndex(s => s.kind === 'summary') }));
      }
      save();
      return box;
    }

    function sectionAnswered(i) {
      const el = secs.querySelector(`.sec[data-i="${i}"]`);
      if (!el) return false;
      return Array.from(el.querySelectorAll('.prose > .quiz, .prose .quiz')).filter(q => !q.closest('.retry-wrap')).every(q => q.classList.contains('answered'));
    }

    function refreshContinue() {
      const old = document.getElementById('continue'); if (old) old.remove();
      const i = ls.reveal;
      const last = i >= L.sections.length - 1;
      const end = document.getElementById('lesson-end');
      end.innerHTML = '';
      if (last) {
        if (!ls.done) { ls.done = true; ls.finished = now(); save(); }
        end.appendChild(h(`<div class="done-panel"><h2>Lesson complete</h2>
          <p>You've studied ${esc(id)}. That counts as <strong>Studied</strong>. To count as <strong>Demonstrated</strong>, answer these concepts correctly on a review tomorrow or later.</p>
          <div class="btn-row">${next && D.lessons[next] ? `<a class="btn" href="#/lesson/${next}">Next lesson: ${next} ${esc(D.lessons[next].title)}</a>` : `<a class="btn" href="#/map">See what's coming next</a>`}<a class="btn ghost" href="#/review">Go to review</a></div></div>`));
        return;
      }
      const ready = sectionAnswered(i);
      const c = h(`<div class="continue" id="continue"><button class="btn" type="button" ${ready ? '' : 'disabled'}>Continue</button>${ready ? '' : '<span class="hint">Answer the question above to continue.</span>'}</div>`);
      c.querySelector('button').addEventListener('click', () => {
        ls.reveal = Math.min(i + 1, L.sections.length - 1); save(); renderUpTo();
        const el = secs.querySelector(`.sec[data-i="${ls.reveal}"]`);
        el && el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        el && el.querySelector('h2')?.setAttribute('tabindex', '-1');
        el && el.querySelector('h2')?.focus({ preventScroll: true });
      });
      secs.querySelector(`.sec[data-i="${i}"]`).appendChild(c);
    }

    function renderRail() {
      const rail = document.getElementById('rail');
      rail.innerHTML = L.sections.map((s, i) => {
        const seen = i <= ls.reveal;
        return `<li class="${seen ? 'seen' : ''} ${i === ls.reveal ? 'current' : ''}">${seen ? `<a href="#s-${s.slug}" data-jump="${s.slug}">${esc(s.title)}</a>` : esc(s.title)}</li>`;
      }).join('');
      rail.querySelectorAll('[data-jump]').forEach(a => a.addEventListener('click', (e) => { e.preventDefault(); document.getElementById(`s-${a.dataset.jump}`).scrollIntoView({ behavior: 'smooth' }); }));
      const strip = document.getElementById('strip');
      const pct = Math.round(((ls.reveal + 1) / L.sections.length) * 100);
      strip.innerHTML = `Section ${ls.reveal + 1} of ${L.sections.length}: ${esc(L.sections[ls.reveal].title)}<div class="bar"><i style="width:${pct}%"></i></div>`;
    }

    function renderUpTo() {
      const have = secs.querySelectorAll('.sec').length;
      for (let i = have; i <= ls.reveal; i++) secs.appendChild(sectionEl(i));
      renderRail(); refreshContinue();
    }
    renderUpTo();
    const target = fromAnchor && document.getElementById(`s-${fromAnchor}`);
    if (target) target.scrollIntoView({ block: 'start' });
    else if (ls.reveal > 0) secs.querySelector(`.sec[data-i="${ls.reveal}"]`)?.scrollIntoView({ block: 'start' });
    else window.scrollTo(0, 0);
  }

  function viewConcept(cid, query) {
    const C = D.concepts[cid];
    if (!C) return viewMissing(`There's no concept called ${cid}.`);
    setNav('map');
    let back = '';
    const from = new URLSearchParams(query || '').get('from');
    if (from) {
      const [lid, si] = from.split('.');
      const L = D.lessons[lid];
      if (L) {
        const s = L.sections[Number(si)] || L.sections[0];
        back = `<div class="back-bar">You came here from a question in ${esc(lid)}. <a class="btn small" href="#/lesson/${lid}/${s.slug}">Back to the question</a></div>`;
      }
    }
    const c = S.concepts[cid];
    const status = !c ? 'Not studied yet.' : isDemonstrated(cid) ? `Demonstrated. Next review ${fmtDays(c.due)}.` : c.due <= now() ? 'Due for review now.' : `Studied. Next review ${fmtDays(c.due)}.`;
    $main.innerHTML = `${storageNotice()}<article class="concept">${back}
      <div class="crumbs" style="font-size:.88rem;color:var(--muted)">Concept taught in ${C.lessons.map(l => `<a href="#/lesson/${l}">${l} ${esc(D.lessons[l]?.title || '')}</a>`).join(' and ')}</div>
      <h1>${esc(C.title)}</h1>
      <p class="lead">${esc(C.summary)}</p>
      <p class="concept-status">${esc(status)}</p>
      <div class="prose" id="cbody">${C.html}</div></article>`;
    document.querySelectorAll('#cbody [data-quiz]').forEach(ph => ph.replaceWith(renderQuiz(ph.dataset.quiz, { ctx: 'concept', fresh: false })));
    window.scrollTo(0, 0);
  }

  // review session state lives only for the visit
  let session = null;
  function viewReview() {
    setNav('review');
    const t = now();
    const due = dueConcepts();
    const studiedCount = Object.keys(S.concepts).length;
    const upcoming = Object.entries(S.concepts).filter(([, c]) => c.due > t).sort((a, b) => a[1].due - b[1].due).slice(0, 8);
    if (session && session.active) return renderSession();
    $main.innerHTML = `${storageNotice()}<section class="review"><h1>Review</h1>
      <p class="prose">Concepts come back on a schedule: right away if you missed them, then after 1, 3, 7, 16, and 35 days. A concept counts as <strong>Demonstrated</strong> once you answer it correctly and confidently at least a day after you last studied it. Questions are mixed across lessons on purpose.</p>
      <div class="review-summary">
        <div><b>${due.length}</b><span>due now</span></div>
        <div><b>${studiedCount}</b><span>concepts in your queue</span></div>
        <div><b>${Object.keys(D.concepts).filter(isDemonstrated).length}</b><span>demonstrated</span></div>
      </div>
      ${due.length ? `<button class="btn" type="button" id="start-review">Start review: ${due.length} concept${due.length > 1 ? 's' : ''}</button>` :
        `<p class="empty">${studiedCount ? 'Nothing is due right now. Come back when the next review is due, or start the next lesson.' : 'Nothing to review yet. Concepts join this queue as you answer questions in lessons.'}</p>`}
      ${upcoming.length ? `<h2>Coming up</h2><ul class="due-list">${upcoming.map(([id, c]) => `<li><a href="#/concept/${id}">${esc(D.concepts[id].title)}</a><span class="when">${fmtDays(c.due)}</span></li>`).join('')}</ul>` : ''}
    </section>`;
    const btn = document.getElementById('start-review');
    if (btn) btn.addEventListener('click', () => {
      // interleave: round-robin across lessons so similar items aren't blocked together
      const byLesson = {};
      for (const cid of due) { const l = D.concepts[cid].lessons[0]; (byLesson[l] ||= []).push(cid); }
      const queue = []; const lists = Object.values(byLesson);
      while (lists.some(l => l.length)) for (const l of lists) if (l.length) queue.push(l.shift());
      session = { active: true, queue: queue.map(cid => ({ cid, qid: pickQuestion(cid, []) })), pos: 0, total: queue.length, firstTry: 0, relearned: new Set(), answered: false };
      renderSession();
    });
  }
  function renderSession() {
    const sx = session;
    if (sx.pos >= sx.queue.length) {
      sx.active = false;
      $main.innerHTML = `<section class="review"><h1>Review done</h1>
        <p class="prose">You reviewed ${sx.total} concept${sx.total > 1 ? 's' : ''}. ${sx.firstTry} right on the first try${sx.relearned.size ? `, and ${sx.relearned.size} relearned until you got ${sx.relearned.size > 1 ? 'them' : 'it'} right` : ''}. Each one is now scheduled for its next review.</p>
        <div class="btn-row"><a class="btn" href="#/">Back to home</a><a class="btn ghost" href="#/review">See the schedule</a></div></section>`;
      session = null; updateBadge(); return;
    }
    const item = sx.queue[sx.pos];
    const C = D.concepts[item.cid];
    const remaining = sx.queue.length - sx.pos;
    $main.innerHTML = `<section class="review">
      <div class="session-top"><span>Review</span><span>${remaining} left</span></div>
      <div class="session-bar"><i style="width:${Math.round(sx.pos / sx.queue.length * 100)}%"></i></div>
      <p class="from">From ${C.lessons.map(l => esc(l)).join(', ')}</p>
      <div id="qslot"></div><div class="continue" id="next-wrap" hidden><button class="btn" type="button" id="next">Next</button></div></section>`;
    const slot = document.getElementById('qslot');
    slot.appendChild(renderQuiz(item.qid, { ctx: 'review', fresh: true, allowRetry: false, onAnswered: (res) => {
      if (!item.retry && res.ok && res.sure) sx.firstTry++;
      if (!res.ok) {
        // successive relearning: bring it back after a couple of items, with a different question
        const alt = pickQuestion(item.cid, [item.qid]);
        sx.queue.splice(Math.min(sx.pos + 3, sx.queue.length), 0, { cid: item.cid, qid: alt, retry: true });
      } else if (item.retry) sx.relearned.add(item.cid);
      document.getElementById('next-wrap').hidden = false;
      document.getElementById('next').focus();
    } }));
    document.getElementById('next').addEventListener('click', () => { sx.pos++; renderSession(); window.scrollTo(0, 0); });
    window.scrollTo(0, 0);
  }

  function viewMap() {
    setNav('map');
    const phases = [1, 2, 3, 4].map(p => ({ p, ids: D.curriculum.filter(c => c.phase === p).map(c => c.id) }));
    const names = { 1: 'Physics and performance', 2: 'The airplane and the rules', 3: 'Airspace, airports, weather', 4: 'Navigation and the checkride' };
    $main.innerHTML = `${storageNotice()}<section><h1>Earlier lesson drafts</h1>${draftsIntro()}
      <div class="reset"><button class="link-btn" type="button" id="reset">Erase my progress in this browser</button></div>
      <h2>The original 40-lesson plan</h2>
      <div class="phases">${phases.map(({ p, ids }) => `<div class="phase ${p > 1 ? 'later' : ''}"><h2>Phase ${p}: ${names[p]}</h2><p>${p === 1 ? 'Open now' : 'Planned'} · lessons ${(p - 1) * 10 + 1}–${p * 10}</p>${routeList(ids, { showMeta: false })}</div>`).join('')}</div>
      <details class="page"><summary><strong>Full table: prerequisites and ACS codes</strong></summary><div class="prose">${D.pages.map}</div></details>
    </section>`;
    const r = document.getElementById('reset');
    r.addEventListener('click', () => {
      if (r.dataset.armed) { S = blank(); save(); window.AACourse.reset(); render(); return; }
      r.dataset.armed = '1'; r.textContent = 'Click again to erase everything, including the new course. This can\'t be undone.';
    });
    window.scrollTo(0, 0);
  }

  function viewPage(name, title) {
    setNav(name === 'method' ? 'method' : '');
    $main.innerHTML = `<article class="page"><h1>${esc(title)}</h1><div class="prose">${D.pages[name]}</div></article>`;
    window.scrollTo(0, 0);
  }

  function viewSources(hit) {
    setNav('');
    const groups = {};
    for (const s of Object.values(D.sources)) (groups[s.type || 'Other'] ||= []).push(s);
    $main.innerHTML = `<article class="page"><h1>Sources</h1>
      <p class="prose">Every technical or regulatory claim on this site points to one of these. Each entry shows when it was last checked against the original.</p>
      ${Object.entries(groups).map(([g, list]) => `<h2>${esc(g)}</h2>${list.map(s => `<div class="source ${s.id === hit ? 'hit' : ''}" id="src-${esc(s.id)}">
        <h3>${s.url ? `<a href="${esc(s.url)}" rel="noopener">${esc(s.title)}</a>` : esc(s.title)}</h3>
        <div class="sid">${esc(s.id)}${s.edition ? `. ${esc(s.edition)}` : ''}. Checked ${esc(s.checked)}.</div>
        ${s.usedfor ? `<p>${esc(s.usedfor)}</p>` : ''}</div>`).join('')}`).join('')}
    </article>`;
    const el = hit && document.getElementById(`src-${hit}`);
    if (el) el.scrollIntoView({ block: 'center' }); else window.scrollTo(0, 0);
  }

  function viewMissing(msg) {
    $main.innerHTML = `<section class="page"><h1>Page not found</h1><p>${esc(msg)}</p><p><a class="btn" href="#/">Go to the home page</a></p></section>`;
  }

  // ---------- router ----------
  function render() {
    if (!D) return;
    const raw = location.hash.replace(/^#\/?/, '');
    const [path, query] = raw.split('?');
    const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
    if (session && parts[0] !== 'review') session = null;
    if (parts[0]) document.documentElement.classList.remove('is-home');
    updateBadge();
    switch (parts[0]) {
      case undefined: case '': return viewHome();
      case 'course': setNav('home'); closeOutline(); return window.AACourse.renderSection($main, parts[1] || 1, parts[2] != null ? Number(parts[2]) : null);
      case 'lesson': return viewLesson(parts[1], parts[2]);
      case 'concept': return viewConcept(parts[1], query);
      case 'review': return viewReview();
      case 'map': case 'drafts': return viewMap();
      case 'method': return viewPage('method', 'How it works');
      case 'milestones': return viewPage('milestones', 'Milestones');
      case 'sources': return viewSources(parts[1]);
      default:
        if (raw.startsWith('s-')) return; // in-page section anchor
        return viewMissing('That page doesn\'t exist.');
    }
  }

  // ---------- course outline drawer ----------
  const dlg = document.getElementById('outline-dlg');
  function openOutline() {
    document.getElementById('outline-body').innerHTML = window.AACourse.outlineHTML();
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    dlg.querySelector('.outline a, .dlg-close')?.focus();
  }
  function closeOutline() { if (dlg.open) dlg.close ? dlg.close() : dlg.removeAttribute('open'); }
  document.getElementById('outline-btn').addEventListener('click', openOutline);
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('.dlg-close') || e.target.closest('a')) closeOutline(); });

  // ---------- settings: developer mode ----------
  // A convenience lock, not security: the site is static, so anyone reading its code can find the password.
  const sdlg = document.getElementById('settings-dlg');
  function paintDev() {
    const on = window.AACourse.isDev();
    document.getElementById('dev-form').hidden = on; document.getElementById('dev-on').hidden = !on;
    document.getElementById('dev-state').textContent = on ? 'Developer mode is on: every section is open.' : 'Opens every section without finishing the ones before it.';
    document.documentElement.classList.toggle('dev-mode', on);
  }
  function setDev(on) { try { on ? localStorage.setItem('aa-dev', '1') : localStorage.removeItem('aa-dev'); } catch (e) {} paintDev(); if (/^#\/course|^#?\/?$/.test(location.hash)) render(); }
  document.getElementById('settings-btn').addEventListener('click', () => {
    paintDev(); document.getElementById('dev-msg').textContent = ''; document.getElementById('dev-pass').value = '';
    if (sdlg.showModal) sdlg.showModal(); else sdlg.setAttribute('open', '');
    (window.AACourse.isDev() ? document.getElementById('dev-off') : document.getElementById('dev-pass')).focus();
  });
  sdlg.addEventListener('click', (e) => { if (e.target === sdlg || e.target.closest('.dlg-close')) sdlg.close ? sdlg.close() : sdlg.removeAttribute('open'); });
  document.getElementById('dev-form').addEventListener('submit', (e) => {
    e.preventDefault(); const f = document.getElementById('dev-pass');
    if (f.value === '111') { setDev(true); document.getElementById('dev-off').focus(); }
    else { document.getElementById('dev-msg').textContent = 'That password is not right.'; f.select(); }
  });
  document.getElementById('dev-off').addEventListener('click', () => { setDev(false); document.getElementById('dev-pass').focus(); });
  paintDev();

  // ---------- theme ----------
  function initTheme() {
    const btn = document.getElementById('theme-toggle');
    let pref = null;
    try { pref = localStorage.getItem('aa-theme'); } catch (e) {}
    const apply = (t) => {
      if (t) document.documentElement.setAttribute('data-theme', t); else document.documentElement.removeAttribute('data-theme');
      const dark = t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
      btn.textContent = dark ? 'Light' : 'Dark';
      btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    };
    apply(pref);
    btn.addEventListener('click', () => {
      const dark = document.documentElement.getAttribute('data-theme') ? document.documentElement.getAttribute('data-theme') === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
      pref = dark ? 'light' : 'dark';
      try { localStorage.setItem('aa-theme', pref); } catch (e) {}
      apply(pref);
    });
  }

  // ---------- boot ----------
  load(); initTheme();
  // The course doesn't need the lesson data, so it renders right away (and still works if that data fails to load).
  let early = null;
  if (!location.hash.replace(/^#\/?/, '') || /^#\/course/.test(location.hash)) {
    early = location.hash; const p = location.hash.split('/');
    if (p[1] === 'course') window.AACourse.renderSection($main, p[2] || 1, p[3] != null ? Number(p[3]) : null); else window.AACourse.renderHome($main);
  }
  fetch('data/curriculum.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(data => { D = data; window.__AA__ = { D, get S() { return S; } }; if (early !== null && /^#\/course|^#?\/?$/.test(location.hash) && (location.hash === early || /^#\/course/.test(location.hash))) updateBadge(); else render(); })
    .catch(() => { if (early !== null) return; $main.innerHTML = '<section class="page"><h1>The lessons didn\'t load</h1><p>Check your connection and reload the page.</p></section>'; });
  window.addEventListener('hashchange', () => { render(); });
  // coming back with the browser's Back button from the cockpit: drop the fade left over from leaving
  window.addEventListener('pageshow', () => document.querySelectorAll('.page-fade').forEach(n => n.remove()));
})();
