// Study for This Flight: the briefing for the guided flight, shown as a panel over the page. Cards follow the flight
// in order; each says where in the flight it is used, groups its words around one picture, lets the student try the
// idea on an example that is not the flight's own question, and ends with what to remember and the FAA source.
// The wider topic lessons (content.js) stay one click deeper, from a card's "More from the FAA".
// The flight opens a card with openCard(id, { label }) after a missed decision, and closing returns to the same moment.
import { CARDS, PHASES, cardById } from './cards.js';
import { CARD_VISUALS, shot, papiLights } from './cardvisuals.js';
import { GLOSSARY, markTerms } from './terms.js';
import { LESSONS, GLOSSARY as OLD_GLOSSARY } from './content.js';
import { VISUALS } from './visuals.js';

const KEY = 'aviation-academy-pjr-v3';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const blank = () => ({ cards: {}, last: null, lessons: {} });
export const loadProgress = () => { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { return blank(); } };
export const saveProgress = (p) => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private window: progress simply is not kept */ } };
// the flight marks a card for review after a missed decision; finishing the card's practice again clears it
export function markReview(id, on = true) { const P = loadProgress(); const s = P.cards[id] || (P.cards[id] = {}); s.review = on; saveProgress(P); }
// the questions the guided flight asks are kept for the flight: the deeper lessons never show them
export const FLIGHT_QUESTIONS = new Set(['PJR-ACFT-09', 'PJR-WORK-02', 'PJR-WORK-03', 'PJR-EMER-06', 'PJR-FIT-18', 'FAA-SPA-32']);
const PHASE_NAME = Object.fromEntries(PHASES);

// the old lessons' [[term]] markup: words from the flight glossary open the same definitions, the rest their own
const rich = (s, seen) => esc(s).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (m, shown, term) => {
  const k = term || shown, hit = Object.keys(GLOSSARY).find((g) => GLOSSARY[g].label.toLowerCase() === k.toLowerCase());
  if (hit) { seen.add(hit); return `<button type="button" class="jterm" data-term="${hit}" aria-expanded="false">${shown}</button>`; }
  const old = OLD_GLOSSARY[k] ? k : Object.keys(OLD_GLOSSARY).find((g) => g.toLowerCase() === k.toLowerCase());
  return old ? `<button type="button" class="jterm" data-old="${esc(old)}" aria-expanded="false">${shown}</button>` : shown;
});

export function createStudy({ root, bank, objectives, defs, onClose = () => {} }) {
  const BY = new Map(bank.map((q) => [q.id, q])), OBJ = new Map(objectives.map((o) => [o.code, o.text]));
  let P = loadProgress(), ret = null, view = null, lastFocus = null;
  const stat = (id) => P.cards[id] || (P.cards[id] = {});
  root.dataset.nostudy = '1';
  const open = () => { if (root.hidden) lastFocus = document.activeElement; root.hidden = false; document.body.classList.add('studying'); };
  function close() { defs?.close(); root.hidden = true; root.innerHTML = ''; document.body.classList.remove('studying'); view = null; const r = ret; ret = null; onClose(r); if (lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true }); }
  const frame = (inner, back, crumb) => {
    defs?.close();
    root.innerHTML = `<div class="jwrap" data-defhost><header class="jbar"><button type="button" class="jbtn ghost" id="jback">${esc(back)}</button><span>${esc(crumb)}</span></header>${inner}</div>`;
    root.scrollTop = 0; root.querySelector('#jback').addEventListener('click', goBack);
  };
  // Back: from a card or lesson to the list, unless the student came from the flight; from the list, close
  function goBack() { if (ret) return close(); if (view?.lesson) return card(view.from || CARDS[0].id); if (view?.card) return home(); close(); }

  // ---------- the list: the flight's moments in order ----------
  function home() {
    view = { home: true }; P = loadProgress(); open();
    const done = CARDS.filter((c) => stat(c.id).done).length, next = CARDS.find((c) => !stat(c.id).done) || CARDS[0], rev = CARDS.filter((c) => stat(c.id).review);
    const mins = CARDS.reduce((a, c) => a + c.minutes, 0);
    frame(`<main class="jhome"><p class="jeye">Pilot judgment and risk</p><h1 tabindex="-1">Study for This Flight</h1>
      <p class="jlede">A briefing for the guided flight you are about to take: Maya’s lunch flight in our Cessna 172S. Each card prepares one moment of the flight, in the order you will reach it: the words you will see, what they mean, and the kind of decision you will make. About ${mins} minutes. The flight’s own questions are saved for the cockpit.</p>
      <p class="jnext"><button type="button" class="jbtn primary" data-go="${next.id}">${done ? (done === CARDS.length ? 'Go through it again' : `Continue: ${esc(next.title)}`) : 'Start the briefing'}</button>${rev.length ? `<span>${rev.length} to review after your last flight</span>` : ''}</p>
      <ol class="jtimeline">${PHASES.map(([ph, name]) => { const cs = CARDS.filter((c) => c.phase === ph); return cs.length ? `<li class="jph"><h2>${esc(name)}</h2><ol>${cs.map((c) => { const s = stat(c.id), n = CARDS.indexOf(c) + 1; return `<li><button type="button" data-go="${c.id}" class="${s.done ? 'done' : ''} ${s.review ? 'review' : ''}"><i>${n}</i><span><b>${esc(c.title)}</b><small>${esc(c.where)}</small></span><em>${s.review ? 'Review' : s.done ? 'Done' : c.minutes + ' min'}</em></button></li>`; }).join('')}</ol></li>` : ''; }).join('')}</ol>
      <div class="jend"><button type="button" class="jbtn primary" id="jfly">Start Guided Flight</button><p>You can come back to any card during the flight: tap an underlined word, or choose <b>Review this concept</b> after a decision.</p></div>
      <p class="jfoot">The flight is the same each time, so this briefing always matches it. FAA-aligned practice, written for this site from the FAA’s handbooks and regulations; the FAA does not publish its live test questions. <a href="../cockpit/">Practice the full bank of ${bank.length} questions</a> · <a href="https://github.com/Bahtapae/aviation-academy/blob/main/docs/pilot-judgment-bank.md" target="_blank" rel="noopener">See what the bank covers</a> · <a href="../#/course/10">Back to the course</a></p></main>`, 'Close', 'Study for This Flight');
    root.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => card(b.dataset.go)));
    root.querySelector('#jfly').addEventListener('click', () => { ret = { fly: true }; close(); });
    root.querySelector('h1').focus({ preventScroll: true });
  }

  // ---------- one card ----------
  function card(id) {
    const c = cardById(id); if (!c) return home();
    P = loadProgress(); // the flight marks cards for review in storage while Study is closed: never save over that
    const i = CARDS.indexOf(c), nextC = CARDS[i + 1], prevC = CARDS[i - 1], s = stat(id), seen = new Set();
    view = { card: id }; s.seen = true; P.last = id; saveProgress(P); open();
    const v = c.visual, fig = CARD_VISUALS[v.type](v, c.task, seen) + (v.photo2 ? shot(v.photo2, 2) : '');
    const strip = `<ol class="jstrip" aria-label="Where this card is in the flight">${PHASES.map(([ph, name]) => `<li class="${ph === c.phase ? 'now' : ''}"${ph === c.phase ? ' aria-current="step"' : ''}>${esc(name)}</li>`).join('')}</ol>`;
    const intro = markTerms(c.intro, seen);
    frame(`<main class="jcard" data-card="${id}">${strip}<p class="jeye">Card ${i + 1} of ${CARDS.length} · ${esc(PHASE_NAME[c.phase])}</p><h1 tabindex="-1">${esc(c.title)}</h1>
      <p class="jwhere"><b>Where you will use this:</b> ${markTerms(c.where, seen)}</p>
      <p class="jidea">${intro}</p>
      <figure class="jfig">${fig}<figcaption>${markTerms(v.caption, seen)}</figcaption></figure>
      <section class="jtask" aria-labelledby="jt"><h2 id="jt">Try it</h2><p class="jprompt">${markTerms(c.task.prompt, seen)}</p><div id="jtask"></div><div class="jfb" id="jfb" role="status" hidden></div></section>
      <section class="jwordsec" aria-labelledby="jw"><h2 id="jw">Words for this moment</h2><dl class="jterms">${c.terms.map((k) => { const g = GLOSSARY[k]; return `<div id="term-${k}"><dt><b>${esc(g.label)}</b>${g.full ? ` <span>${esc(g.full)}</span>` : ''}</dt><dd><p>${esc(g.def)}</p><p class="ex"><b>In this flight:</b> ${esc(g.ex)}</p><p class="src">${g.src ? `<a href="${esc(g.src[1])}" target="_blank" rel="noopener">${esc(g.src[0])}</a>` : 'Plain-language definition'}</p></dd></div>`; }).join('')}</dl></section>
      <section class="jrem"><h2>What to remember</h2><ul>${c.remember.map((r) => `<li>${markTerms(r)}</li>`).join('')}</ul></section>
      <p class="jsrc"><a href="${esc(c.source.url)}" target="_blank" rel="noopener">Read the source</a><span>${esc(c.source.label)}</span></p>
      <details class="jdeep"><summary>More from the FAA</summary>${c.deeper.paras.map((p) => `<p>${esc(p)}</p>`).join('')}<ul class="jlinks">${c.deeper.links.map((l) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a></li>`).join('')}</ul>${c.deeper.lesson ? `<p><button type="button" class="jbtn" id="jlib">Read the full lesson: ${esc(LESSONS.find((l) => l.id === c.deeper.lesson).title)}</button></p>` : ''}</details>
      <nav class="jnav">${ret?.label ? `<button type="button" class="jbtn primary" id="jret">${esc(ret.label)}</button>` : nextC ? `<button type="button" class="jbtn primary" id="jnextc">Next: ${esc(nextC.title)}</button>` : '<button type="button" class="jbtn primary" id="jfly">Start Guided Flight</button>'}${prevC && !ret ? `<button type="button" class="jbtn" id="jprev">Previous</button>` : ''}<button type="button" class="jbtn" id="jall">All cards</button></nav></main>`,
      ret?.label || 'All cards', `Study for This Flight · ${i + 1} of ${CARDS.length}`);
    wireTask(c); wireShots();
    root.querySelector('#jall').addEventListener('click', () => { ret = null; home(); });
    root.querySelector('#jnextc')?.addEventListener('click', () => card(nextC.id));
    root.querySelector('#jprev')?.addEventListener('click', () => card(prevC.id));
    root.querySelector('#jret')?.addEventListener('click', close);
    root.querySelector('#jfly')?.addEventListener('click', () => { ret = { fly: true }; close(); });
    root.querySelector('#jlib')?.addEventListener('click', () => lesson(c.deeper.lesson, id));
    root.querySelector('h1').focus({ preventScroll: true });
  }

  // reveal buttons and "find it" taps on the photos
  function wireShots() {
    root.querySelectorAll('[data-reveal]').forEach((b) => b.addEventListener('click', () => {
      const sh = root.querySelector(`.jshot[data-shot="${b.dataset.reveal}"]`), on = !sh.classList.contains('revealed');
      sh.classList.toggle('revealed', on); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Hide the labels' : b.dataset.label || b.textContent;
    }));
    root.querySelectorAll('[data-reveal]').forEach((b) => (b.dataset.label = b.textContent));
  }

  // ---------- the card's practice ----------
  function wireTask(c) {
    const CTL = { inControl: true };
    const t = c.task, box = root.querySelector('#jtask'), fb = root.querySelector('#jfb'), fig = root.querySelector('.jfig');
    const finish = (ok, text) => {
      fb.hidden = false; fb.className = 'jfb ' + (ok ? 'ok' : 'no'); fb.innerHTML = `<b>${ok ? 'Yes.' : 'Not this one.'}</b> ${markTerms(text.replace(/^Yes\.\s*/, '').replace(/^Not (this one|there)\.\s*/, ''))}`;
      if (ok) { P = loadProgress(); const s = stat(c.id); s.done = true; s.review = false; saveProgress(P); }
    };
    const mark = (el, ok) => { el.classList.remove('right', 'wrong'); el.classList.add(ok ? 'right' : 'wrong'); el.setAttribute('aria-pressed', 'true'); };
    const choose = (n, el) => { const o = t.options[n]; if (!o) return; fig.querySelectorAll(`[data-pick="${n}"]`).forEach((z) => mark(z, !!o.ok)); box.querySelectorAll(`[data-k="${n}"]`).forEach((z) => mark(z, !!o.ok)); if (el) mark(el, !!o.ok);
      if (o.ok && c.visual.type === 'compare') { const row = c.visual.right.rows.find((r) => r[2] === n); fig.querySelectorAll('[data-row]').forEach((r) => r.classList.toggle('hit', +r.dataset.row === n)); fig.querySelector(`[data-pick="${row[2]}"]`)?.closest('li')?.classList.add('hit'); }
      finish(!!o.ok, o.why); };
    if (t.type === 'zone') {
      // a drawn place is tappable across its whole area, not only where its lines and letters are painted
      fig.querySelectorAll('svg g[data-pick]').forEach((g) => { try { const bb = g.getBBox(), r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        Object.entries({ x: bb.x, y: bb.y, width: bb.width, height: bb.height, fill: 'transparent', stroke: 'none', class: 'jhit' }).forEach(([k, v]) => r.setAttribute(k, v)); g.appendChild(r); } catch { /* not rendered */ } });
      box.innerHTML = `<p class="jhint">${esc(t.hint || 'Tap the picture above.')}</p>${t.options.some((o) => o.label) || c.visual.type === 'workload' ? `<div class="jopts row">${t.options.map((o, n) => `<button type="button" class="jopt" data-k="${n}">${markTerms(o.label || c.visual.phases?.[n]?.[0] || '', new Set(), CTL)}</button>`).join('')}</div>` : ''}`;
      fig.querySelectorAll('[data-pick]').forEach((z) => { z.addEventListener('click', () => choose(+z.dataset.pick)); z.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && z.tagName !== 'BUTTON') { e.preventDefault(); choose(+z.dataset.pick); } }); });
      box.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => choose(+b.dataset.k)));
    } else if (t.type === 'pick' || t.type === 'papi') {
      box.innerHTML = `<div class="jopts${t.type === 'papi' ? ' row papis' : ''}">${t.options.map((o, n) => `<button type="button" class="jopt" data-k="${n}">${t.type === 'papi' ? `${papiLights(o.lights)}<span class="vh">${o.lights.split('').map((x) => (x === 'W' ? 'white' : 'red')).join(', ')}</span>` : markTerms(o.label, new Set(), CTL)}</button>`).join('')}</div>`;
      box.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => choose(+b.dataset.k)));
    } else if (t.type === 'multi') {
      box.innerHTML = `<div class="jopts">${t.options.map((o, n) => `<button type="button" class="jopt" aria-pressed="false" data-m="${n}">${markTerms(o.label, new Set(), CTL)}</button>`).join('')}</div><div class="jnav tight"><button type="button" class="jbtn primary" id="jmcheck" disabled>Choose ${t.need}</button></div>`;
      const btns = [...box.querySelectorAll('[data-m]')], go = box.querySelector('#jmcheck'), picked = () => btns.filter((b) => b.getAttribute('aria-pressed') === 'true');
      btns.forEach((b) => b.addEventListener('click', () => { if (box.dataset.done) return; const on = b.getAttribute('aria-pressed') !== 'true'; if (on && picked().length >= t.need) return; b.setAttribute('aria-pressed', String(on)); const n = picked().length; go.disabled = n !== t.need; go.textContent = n === t.need ? 'Check my choices' : `Choose ${t.need - n} more`; }));
      go.addEventListener('click', () => {
        const mine = picked().map((b) => +b.dataset.m), ok = mine.every((n) => t.options[n].ok);
        btns.forEach((b, n) => { b.classList.add(t.options[n].ok ? 'right' : mine.includes(n) ? 'wrong' : 'dim'); b.insertAdjacentHTML('beforeend', `<small>${markTerms(t.options[n].why, new Set(), CTL)}</small>`); });
        if (ok) { box.dataset.done = '1'; go.remove(); finish(true, 'Those three together give you somewhere to go, a moment to decide, and a passenger ready for it.'); }
        else { finish(false, 'Compare your picks with the three marked. '); go.textContent = 'Try again'; go.onclick = () => { btns.forEach((b) => { b.classList.remove('right', 'wrong', 'dim'); b.setAttribute('aria-pressed', 'false'); b.querySelector('small')?.remove(); }); go.disabled = true; go.textContent = `Choose ${t.need}`; go.onclick = null; fb.hidden = true; }; }
      });
    } else if (t.type === 'find') {
      const sh = fig.querySelector('.jshot[data-shot="1"]'), cue = c.visual.cues[t.target];
      box.innerHTML = '<p class="jhint">Tap the photo. If you cannot find it, reveal the labels.</p>';
      sh.classList.add('findable');
      sh.addEventListener('click', (e) => {
        if (e.target.closest('.jterm')) return; const r = sh.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, pad = 0.02;
        const ok = x >= cue.x - pad && x <= cue.x + cue.w + pad && y >= cue.y - pad && y <= cue.y + cue.h + pad;
        sh.querySelector('.jtap')?.remove(); sh.insertAdjacentHTML('beforeend', `<span class="jtap ${ok ? 'ok' : 'no'}" style="left:${x * 100}%;top:${y * 100}%"></span>`);
        if (ok) { sh.querySelector(`[data-cue="${t.target}"]`).classList.add('found'); }
        finish(ok, ok ? t.right : t.wrong);
      });
    }
  }

  // ---------- one click deeper: the full topic lesson ----------
  function lesson(id, from) {
    const l = LESSONS.find((x) => x.id === id); view = { lesson: id, from }; P = loadProgress(); open();
    const seen = new Set(), v = l.visual, fig = VISUALS[v.type](v, l.task), back = cardById(from);
    frame(`<main class="jlesson" data-lesson="${id}"><p class="jeye">Deeper reading</p><h1 tabindex="-1">${esc(l.title)}</h1><p class="jidea">${esc(l.idea)}</p>
      ${l.body.map((p) => `<p>${rich(p, seen)}</p>`).join('')}
      <figure class="jfig">${fig}<figcaption>${esc(v.caption)}</figcaption></figure>
      ${l.task ? `<section class="jtask" aria-labelledby="jt"><h2 id="jt">Your decision</h2><p class="jprompt">${esc(l.task.prompt)}</p><div id="jtask"></div><div class="jfb" id="jfb" role="status" hidden></div></section>` : ''}
      <section class="jrem"><h2>What to remember</h2><ul>${l.remember.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></section>
      <p class="jsrc"><a href="${esc(l.source.url)}" target="_blank" rel="noopener">Read the source</a><span>${esc(l.source.label)}</span>${(l.source.also || []).map((a) => `<a class="also" href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.label)}</a>`).join('')}</p>
      <details class="jdeep"><summary>More from the FAA</summary>${l.deeper.map((p) => `<p>${rich(p, seen)}</p>`).join('')}</details>
      <section class="jq" id="jq"></section>
      <nav class="jnav"><button type="button" class="jbtn primary" id="jbackc">Back to the card${back ? ': ' + esc(back.title) : ''}</button></nav></main>`, 'Back to the card', 'Study for This Flight · Deeper reading');
    root.querySelector('#jbackc').addEventListener('click', () => card(from));
    wireOldTask(l); question(l);
    root.querySelector('h1').focus({ preventScroll: true });
  }
  // the old lessons' own decision (one click deeper)
  function wireOldTask(l) {
    const t = l.task, box = root.querySelector('#jtask'), fb = root.querySelector('#jfb'), fig = root.querySelector('.jfig');
    if (!t || !box) return;
    const say = (ok, text) => { fb.hidden = false; fb.className = 'jfb ' + (ok ? 'ok' : 'no'); fb.innerHTML = `<b>${ok ? 'Yes.' : 'Not this one.'}</b> ${esc(text)}`; };
    const mark = (el, ok) => { el.classList.add(ok ? 'right' : 'wrong'); el.setAttribute('aria-pressed', 'true'); };
    if (t.type === 'pick') {
      box.innerHTML = `<div class="jopts">${t.options.map((o, i) => `<button type="button" class="jopt" data-i="${i}">${esc(o.text)}</button>`).join('')}</div>`;
      box.querySelectorAll('.jopt').forEach((b) => b.addEventListener('click', () => { const o = t.options[+b.dataset.i]; mark(b, !!o.ok); say(!!o.ok, o.why); }));
    } else if (t.type === 'spot') {
      box.innerHTML = `<ul class="jnotes">${t.lines.map((n, i) => `<li><button type="button" class="jhot" data-i="${i}">${esc(n.text)}</button></li>`).join('')}</ul>`;
      box.querySelectorAll('.jhot').forEach((b) => b.addEventListener('click', () => { const ok = !!t.lines[+b.dataset.i].ok; mark(b, ok); say(ok, ok ? t.right : t.wrong); }));
    } else if (t.type === 'compare') {
      box.innerHTML = '<p class="jhint">Use the two lists in the picture above.</p>';
      fig.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => { const i = +b.dataset.pick, ok = !!t.brief[i][2]; mark(b, ok); fig.querySelectorAll('[data-row]').forEach((r) => r.classList.toggle('hit', ok && +r.dataset.row === i)); say(ok, ok ? t.right : t.wrong); }));
    } else if (t.type === 'phrase') {
      box.innerHTML = '<p class="jhint">Click a sentence in the message above.</p>';
      fig.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => { const p = t.parts[+b.dataset.pick]; mark(b, !!p.ok); say(!!p.ok, p.ok ? t.right : p.why || t.wrong); }));
    } else if (t.type === 'phase' || t.type === 'route') {
      box.innerHTML = `<p class="jhint">Click the ${t.type === 'phase' ? 'graph' : 'map'} above, or use these buttons.</p><div class="jopts row">${(t.type === 'phase' ? t.phases.map((p, i) => [i, p]) : [['dest', 'Continue to the destination'], ['alt', 'Divert to the alternate'], ['home', 'Turn back']]).map(([k, n]) => `<button type="button" class="jopt" data-k="${k}">${esc(n)}</button>`).join('')}</div>`;
      const choose = (k) => { const ok = t.type === 'phase' ? +k === t.ok : k === 'alt'; fig.querySelectorAll('.jzone').forEach((z) => z.classList.toggle('sel', z.dataset.pick === String(k))); box.querySelectorAll('.jopt').forEach((b) => { if (b.dataset.k === String(k)) mark(b, ok); }); say(ok, ok ? t.right : (typeof t.wrong === 'string' ? t.wrong : t.wrong[k])); };
      fig.querySelectorAll('.jzone').forEach((z) => { z.addEventListener('click', () => choose(z.dataset.pick)); z.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(z.dataset.pick); } }); });
      box.querySelectorAll('.jopt').forEach((b) => b.addEventListener('click', () => choose(b.dataset.k)));
    }
  }
  // a practice question from the bank, never one the guided flight asks
  function question(l) {
    const st = P.lessons[l.id] || (P.lessons[l.id] = { asked: 0 }), ids = l.questions.filter((q) => !FLIGHT_QUESTIONS.has(q) && BY.has(q)); if (!ids.length) return;
    const q = BY.get(ids[st.asked % ids.length]), box = root.querySelector('#jq');
    box.innerHTML = `<h2 id="jqh">Practice question</h2><p class="jstem">${esc(q.stem)}</p>${q.figure ? `<div class="jreport"><b>${esc(q.figure.title)}</b><pre>${q.figure.lines.map(esc).join('\n')}</pre></div>` : ''}
      <div class="jopts" role="radiogroup" aria-labelledby="jqh">${q.choices.map((ch) => `<button type="button" class="jopt" role="radio" aria-checked="false" data-q="${ch.key}"><b>${ch.key}</b> ${esc(ch.text)}</button>`).join('')}</div><div class="jfb" id="jqfb" role="status" hidden></div>`;
    box.querySelectorAll('[data-q]').forEach((b) => b.addEventListener('click', () => {
      if (box.dataset.answered) return; box.dataset.answered = '1';
      const pick = b.dataset.q, ok = pick === q.answer, right = q.choices.find((ch) => ch.key === q.answer), mine = q.choices.find((ch) => ch.key === pick);
      box.querySelectorAll('[data-q]').forEach((o) => { o.disabled = true; o.setAttribute('aria-checked', String(o === b)); if (o.dataset.q === q.answer) o.classList.add('right'); else if (o === b) o.classList.add('wrong'); });
      st.asked += 1; saveProgress(P);
      const fb = box.querySelector('#jqfb'); fb.hidden = false; fb.className = 'jfb ' + (ok ? 'ok' : 'no');
      fb.innerHTML = `<b>${ok ? 'Correct.' : `Not this time. The best answer is ${q.answer}.`}</b> ${esc(mine.why)}${ok ? '' : ` <b>${q.answer}:</b> ${esc(right.why)}`}
        <span class="jcite"><b>Objective</b> ${esc(q.obj)}: ${esc(OBJ.get(q.obj) || '')} (Private Pilot Airplane ACS, FAA-S-ACS-6C)<br><b>Source</b> ${q.refs.map((r) => `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.label)}</a>`).join('; ')}<br>${esc(q.source === 'official' ? 'FAA sample question; the FAA publishes these without an answer key, so the answer is ours' : 'Original practice question written for this site')} · ${esc(q.id)}</span>
        <span class="jagain"><button type="button" class="jbtn" id="jtry">Another question</button></span>`;
      fb.querySelector('#jtry').addEventListener('click', () => { delete box.dataset.answered; question(l); box.querySelector('.jopt').focus(); });
    }));
  }
  // an old lesson's own words (not in the flight glossary) open a short note in place
  root.addEventListener('click', (e) => {
    const b = e.target.closest('.jterm[data-old]'); root.querySelectorAll('.jdef.old').forEach((n) => n.remove()); if (!b) return;
    const el = document.createElement('span'); el.className = 'jdef old inline'; el.setAttribute('role', 'note'); el.innerHTML = `<b>${esc(b.dataset.old)}</b> ${esc(OLD_GLOSSARY[b.dataset.old])}`; b.after(el);
  });
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !root.hidden && !defs?.isOpen) { e.preventDefault(); goBack(); } });

  return { home, card, lesson, close, openCard(id, r) { ret = r || null; card(id); }, get isOpen() { return !root.hidden; }, get view() { return view; }, progress: () => (P = loadProgress()) };
}
