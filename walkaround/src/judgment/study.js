// Study: short lessons for Pilot Judgment and Risk, shown as a panel over the page. Each lesson is one idea, one
// picture, one thing to decide, a takeaway, the FAA source, and a question from the bank. Progress is kept in the
// browser. The guided flight opens a single lesson from a debrief with openLesson(), and closing returns to the flight.
import { LESSONS, GLOSSARY, TOPICS } from './content.js';
import { VISUALS } from './visuals.js';

const KEY = 'aviation-academy-pjr-v2';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const loadProgress = () => { try { return Object.assign({ lessons: {}, last: null, flights: 0 }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { return { lessons: {}, last: null, flights: 0 }; } };
export const saveProgress = (p) => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private window: progress simply is not kept */ } };
export const topicName = (id) => (TOPICS.find((t) => t.id === id) || {}).name || '';
// [[term]] and [[shown|term]] become buttons that open the definition in place
const rich = (s) => esc(s).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (m, shown, term) => { const k = term || shown; const key = GLOSSARY[k] ? k : Object.keys(GLOSSARY).find((g) => g.toLowerCase() === k.toLowerCase()); return key ? `<button type="button" class="jterm" data-term="${esc(key)}" aria-expanded="false">${shown}</button>` : shown; });

export function createStudy({ root, bank, objectives, onClose = () => {} }) {
  const BY = new Map(bank.map((q) => [q.id, q])), OBJ = new Map(objectives.map((o) => [o.code, o.text]));
  let P = loadProgress(), ret = null, cur = null, lastFocus = null;
  const stat = (id) => P.lessons[id] || (P.lessons[id] = { done: false, review: false, asked: 0, task: false });
  const open = () => { lastFocus = document.activeElement; root.hidden = false; document.body.classList.add('studying'); };
  function close() { closeDef(); root.hidden = true; root.innerHTML = ''; document.body.classList.remove('studying'); cur = null; const r = ret; ret = null; onClose(r); if (lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true }); }
  const frame = (inner, back) => { root.innerHTML = `<div class="jwrap"><header class="jbar"><button type="button" class="jbtn ghost" id="jback">${esc(back)}</button><span>Pilot judgment and risk · Study</span></header>${inner}</div>`; root.scrollTop = 0; root.querySelector('#jback').addEventListener('click', () => (cur && !ret ? home() : close())); };

  function home() {
    cur = null; P = loadProgress(); const done = LESSONS.filter((l) => stat(l.id).done).length, next = LESSONS.find((l) => !stat(l.id).done) || LESSONS[0], rev = LESSONS.filter((l) => stat(l.id).review);
    open();
    frame(`<main class="jhome"><h1 tabindex="-1">Study</h1>
      <p class="jlede">Nine short lessons, in order. Each has one idea, one picture and one decision, then a practice question. ${done ? `You have finished <b>${done} of ${LESSONS.length}</b>.` : 'Start with the first; it takes about four minutes.'}</p>
      <p class="jnext"><button type="button" class="jbtn primary" data-go="${next.id}">${done ? (done === LESSONS.length ? 'Review from the start' : 'Continue: ' + esc(next.title)) : 'Start lesson 1'}</button>${rev.length ? `<span>${rev.length} to review</span>` : ''}</p>
      <ol class="jlist">${LESSONS.map((l, i) => { const s = stat(l.id); return `<li><button type="button" data-go="${l.id}" class="${s.done ? 'done' : ''} ${s.review ? 'review' : ''}"><i>${i + 1}</i><span><b>${esc(l.title)}</b><small>${esc(l.idea)}</small></span><em>${s.review ? 'Review' : s.done ? 'Done' : l.minutes + ' min'}</em></button></li>`; }).join('')}</ol>
      <p class="jfoot">This is FAA-aligned practice, written for this site from the FAA’s handbooks and regulations. The FAA does not publish its live test questions. <a href="../cockpit/">Practice the full bank of ${bank.length} questions</a> · <a href="https://github.com/Bahtapae/aviation-academy/blob/main/docs/pilot-judgment-bank.md" target="_blank" rel="noopener">See what the bank covers</a></p></main>`, 'Close');
    root.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => lesson(b.dataset.go)));
    root.querySelector('h1').focus({ preventScroll: true });
  }

  function lesson(id) {
    const l = LESSONS.find((x) => x.id === id), i = LESSONS.indexOf(l), s = stat(id), nextL = LESSONS[i + 1];
    cur = l; P.last = id; saveProgress(P); open();
    const v = l.visual, fig = VISUALS[v.type](v, l.task);
    frame(`<main class="jlesson" data-lesson="${id}"><p class="jeye">Lesson ${i + 1} of ${LESSONS.length}</p><h1 tabindex="-1">${esc(l.title)}</h1><p class="jidea">${esc(l.idea)}</p>
      ${l.body.slice(0, 2).map((p) => `<p>${rich(p)}</p>`).join('')}
      <figure class="jfig">${fig}<figcaption>${esc(v.caption)}</figcaption></figure>
      ${l.body.slice(2).map((p) => `<p>${rich(p)}</p>`).join('')}
      <section class="jtask" aria-labelledby="jt"><h2 id="jt">Your decision</h2><p class="jprompt">${esc(l.task.prompt)}</p><div id="jtask"></div><div class="jfb" id="jfb" role="status" hidden></div></section>
      <section class="jrem"><h2>What to remember</h2><ul>${l.remember.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></section>
      <p class="jsrc"><a href="${esc(l.source.url)}" target="_blank" rel="noopener">Read the FAA source</a><span>${esc(l.source.label)}</span>${(l.source.also || []).map((a) => `<a class="also" href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.label)}</a>`).join('')}</p>
      <details class="jdeep"><summary>Going deeper</summary>${l.deeper.map((p) => `<p>${rich(p)}</p>`).join('')}</details>
      <section class="jq" id="jq"></section>
      <nav class="jnav">${ret ? `<button type="button" class="jbtn primary" id="jret">${esc(ret.label)}</button>` : nextL ? `<button type="button" class="jbtn primary" id="jnextl">Next: ${esc(nextL.title)}</button>` : `<button type="button" class="jbtn primary" id="jfly">Start the guided flight</button>`}<button type="button" class="jbtn" id="jall">All lessons</button></nav></main>`, ret ? ret.label : 'All lessons');
    wireTask(l); question(l, s);
    root.querySelectorAll('.jterm').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); toggleDef(b); }));
    root.querySelector('#jall').addEventListener('click', () => { ret = null; home(); });
    root.querySelector('#jnextl')?.addEventListener('click', () => lesson(nextL.id));
    root.querySelector('#jret')?.addEventListener('click', close);
    root.querySelector('#jfly')?.addEventListener('click', () => { ret = { fly: true }; close(); });
    root.querySelector('h1').focus({ preventScroll: true });
  }

  // ---- definitions: open in place, close with Escape or a click elsewhere, focus returns to the word ----
  let def = null;
  function closeDef(refocus) { if (!def) return; const b = def.btn; def.el.remove(); b.setAttribute('aria-expanded', 'false'); b.removeAttribute('aria-describedby'); b.parentElement.classList.remove('jhasdef'); def = null; if (refocus) b.focus({ preventScroll: true }); }
  function toggleDef(b) {
    if (def && def.btn === b) return closeDef(true);
    closeDef();
    const el = document.createElement('span'); el.className = 'jdef'; el.setAttribute('role', 'note'); el.id = 'jdef';
    el.innerHTML = `<b>${esc(b.dataset.term)}</b> ${esc(GLOSSARY[b.dataset.term])} <button type="button" class="jx" aria-label="Close definition">Close</button>`;
    // the note opens just under the word and floats over the lines below, so nothing the student is reading moves
    const host = b.parentElement; host.classList.add('jhasdef'); b.after(el); b.setAttribute('aria-expanded', 'true'); b.setAttribute('aria-describedby', 'jdef'); def = { btn: b, el };
    const w = Math.min(380, host.clientWidth), left = Math.max(0, Math.min(b.offsetLeft - 14, host.clientWidth - w));
    Object.assign(el.style, { width: w + 'px', left: left + 'px', top: b.offsetTop + b.offsetHeight + 9 + 'px' }); el.style.setProperty('--tip', Math.max(12, b.offsetLeft - left + Math.min(b.offsetWidth, 60) / 2 - 5) + 'px');
    el.scrollIntoView({ block: 'nearest', behavior: 'auto' });
    el.querySelector('.jx').addEventListener('click', (e) => { e.stopPropagation(); closeDef(true); });
  }
  root.addEventListener('click', (e) => { if (def && !e.target.closest('.jdef')) closeDef(); });
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (def) { closeDef(true); e.stopPropagation(); } else if (!root.hidden) (cur && !ret ? home() : close()); } });

  // ---- the lesson's decision ----
  function wireTask(l) {
    const t = l.task, box = root.querySelector('#jtask'), fb = root.querySelector('#jfb'), fig = root.querySelector('.jfig');
    const say = (ok, text) => { fb.hidden = false; fb.className = 'jfb ' + (ok ? 'ok' : 'no'); fb.innerHTML = `<b>${ok ? 'Yes.' : 'Not this one.'}</b> ${esc(text)}`; if (ok) { stat(l.id).task = true; saveProgress(P); } };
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

  // ---- the application question: from the bank, a different one each time the lesson is revisited ----
  function question(l, s) {
    const q = BY.get(l.questions[s.asked % l.questions.length]), box = root.querySelector('#jq'); if (!q) return;
    box.innerHTML = `<h2 id="jqh">Apply it</h2><p class="jstem">${esc(q.stem)}</p>${q.figure ? `<div class="jreport"><b>${esc(q.figure.title)}</b><pre>${q.figure.lines.map(esc).join('\n')}</pre></div>` : ''}
      <div class="jopts" role="radiogroup" aria-labelledby="jqh">${q.choices.map((c) => `<button type="button" class="jopt" role="radio" aria-checked="false" data-k="${c.key}"><b>${c.key}</b> ${esc(c.text)}</button>`).join('')}</div><div class="jfb" id="jqfb" role="status" hidden></div>`;
    box.querySelectorAll('.jopt').forEach((b) => b.addEventListener('click', () => {
      if (box.dataset.answered) return; box.dataset.answered = '1';
      const pick = b.dataset.k, ok = pick === q.answer, right = q.choices.find((c) => c.key === q.answer), mine = q.choices.find((c) => c.key === pick);
      box.querySelectorAll('.jopt').forEach((o) => { o.disabled = true; o.setAttribute('aria-checked', String(o === b)); if (o.dataset.k === q.answer) o.classList.add('right'); else if (o === b) o.classList.add('wrong'); });
      s.done = true; s.review = !ok; s.asked += 1; saveProgress(P);
      const fb = box.querySelector('#jqfb'); fb.hidden = false; fb.className = 'jfb ' + (ok ? 'ok' : 'no');
      fb.innerHTML = `<b>${ok ? 'Correct.' : `Not this time. The best answer is ${q.answer}.`}</b> ${esc(mine.why)}${ok ? '' : ` <b>${q.answer}:</b> ${esc(right.why)}`}
        <span class="jcite"><b>Objective</b> ${esc(q.obj)}: ${esc(OBJ.get(q.obj) || '')} (Private Pilot Airplane ACS, FAA-S-ACS-6C)<br><b>Source</b> ${q.refs.map((r) => `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.label)}</a>`).join('; ')}<br>${esc(q.source === 'official' ? 'FAA sample question; the FAA publishes these without an answer key, so the answer is ours' : 'Original practice question written for this site')} · ${esc(q.id)}</span>
        ${ok ? '' : `<span class="jagain">This lesson is marked for review. <button type="button" class="jbtn" id="jtry">Try a different question</button></span>`}`;
      fb.querySelector('#jtry')?.addEventListener('click', () => { delete box.dataset.answered; question(l, s); box.querySelector('.jopt').focus(); });
    }));
  }

  return { home, lesson, close, openLesson(id, r) { ret = r || null; lesson(id); }, get isOpen() { return !root.hidden; }, progress: () => (P = loadProgress()) };
}
