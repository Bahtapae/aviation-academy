// The page for a flight instructor who checks the course (for-instructors/). The lists are made by scripts/build-instructor.mjs.
// The marks stay in this browser; they can be saved as a file, and opened again on another computer.
import { $, $$, esc, get, set, plural, SECTIONS, storageOk, figHTML, bindFigs, LETTER, bank } from './lib.js';
const KEY = 'aviation-academy-review-v1', box = $('#review'), load = (f) => fetch(`assets/instructor/${f}.json`).then((r) => { if (!r.ok) throw new Error(f); return r.json(); });
const saved = get(KEY, {}), marks = saved.marks || {}; let who = saved.who || '', more = saved.more || '';
const save = () => set(KEY, { marks, who, more });
const files = {}, sec = async (id) => (files[id] ||= await load(id));
const NAME = { ok: 'Right', no: 'Wrong', again: 'Look again' }, clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const srcs = (k) => (k || []).filter(Boolean).map(([t, u]) => (u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>` : `<span>${esc(t)}</span>`)).join('');
const lines = new Map();   // id -> what the notes need: the words, the sources, the place

// one line of the list: the words, the sources, where it is taught, three marks and a note
function row(id, html, plain, k, go, from) {
  lines.set(id, { t: plain, k: (k || []).filter(Boolean), g: go, f: from }); const m = marks[id];
  return `<li class="rv-i${m ? ` is-${m.s}` : ''}" data-id="${esc(id)}"><div class="rv-t">${html}<p class="rv-s">${srcs(k)}${go ? `<a class="rv-go" href="${esc(go)}" target="_blank">${esc(from)}</a>` : ''}</p></div>
<div class="rv-m" role="group" aria-label="Your mark">${Object.entries(NAME).map(([s, n]) => `<button type="button" data-mark="${s}" aria-pressed="${m?.s === s}">${n}</button>`).join('')}</div>${m && (m.s !== 'ok' || m.n) ? note(m) : ''}</li>`;
}
const note = (m) => `<label class="rv-n">What is wrong, or what should it say?<textarea rows="2">${esc(m.n || '')}</textarea></label>`;
const list = (rows) => `<ul class="rv-l">${rows.join('')}</ul>`;
const done = (ids) => ids.filter((i) => marks[i]).length, state = (ids) => { const n = done(ids); return n === ids.length ? 'all marked' : n ? `${n} of ${ids.length} marked` : `${ids.length}`; };
function setMark(li, s) {
  const id = li.dataset.id, l = lines.get(id), m = marks[id];
  if (m?.s === s) { if (m.n && s !== 'ok' && !confirm('Take the mark and the note away?')) return; delete marks[id]; } else marks[id] = { s, n: m?.n || '', d: new Date().toISOString().slice(0, 10), t: l.t, k: l.k.map((x) => x.join(' ')).join('; '), g: l.g || '' };
  save(); const now = marks[id]; li.className = `rv-i${now ? ` is-${now.s}` : ''}`; $$('[data-mark]', li).forEach((b) => b.setAttribute('aria-pressed', String(now?.s === b.dataset.mark)));
  $('.rv-n', li)?.remove(); if (now && now.s !== 'ok') { li.insertAdjacentHTML('beforeend', note(now)); $('textarea', li).focus({ preventScroll: true }); }
  count();
}
box.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.mark) return setMark(b.closest('.rv-i'), b.dataset.mark);
  if (b.dataset.all) { for (const li of $$('.rv-i', b.closest('details, section'))) if (!marks[li.dataset.id]) setMark(li, 'ok'); }
});
box.addEventListener('input', (e) => {
  if (e.target.matches('.rv-n textarea')) { const m = marks[e.target.closest('.rv-i').dataset.id]; m.n = e.target.value; save(); }
  if (e.target.id === 'rv-who') { who = e.target.value; save(); } if (e.target.id === 'rv-more') { more = e.target.value; save(); }
});

// ---------- the parts of the list ----------
let I = null; const TABS = [['first', 'First'], ['questions', 'Questions'], ['sections', 'All sections'], ['unsure', 'Not sure'], ['faa', 'The FAA’s list'], ['notes', 'Your notes']];
const qid = (s, q) => `t:${s}:${q.id}`;
const quest = (id, q, B) => row(id, `<b>${esc(q.q)}</b>${q.d ? `<p class="rv-d">${esc(q.d)}</p>` : ''}${q.f?.length && B ? figHTML(B, q.f, { small: true }) : ''}${q.c ? `<ol class="rv-c">${q.c.map((c, i) => `<li${i === q.a ? ' class="yes"' : ''}><b>${LETTER[i]}</b> <span>${esc(c)}${q.w?.[i] ? ` <small>${esc(q.w[i])}</small>` : ''}</span></li>`).join('')}</ol>` : q.show ? `<p class="rv-a">Answer: ${esc(q.show)}</p>` : ''}${q.why ? `<p class="rv-y">${esc(q.why)}</p>` : ''}${q.e ? `<p class="rv-e">The FAA’s words: “${esc(q.e)}”</p>` : ''}`,
  `${q.q} — ${q.c ? q.c[q.a] : q.show || ''}`, [q.src, ...(q.also || [])], q.go, q.go ? (id[0] === 'b' ? 'Open the video' : 'Open the lesson') : '');
const fold = (title, ids, body, open) => `<details class="rv-g"${open ? ' open' : ''}><summary><b>${title}</b><span data-ids="${esc(JSON.stringify(ids))}">${state(ids)}</span></summary>${body}</details>`;
function count() { $$('[data-ids]', box).forEach((s) => { s.textContent = state(JSON.parse(s.dataset.ids)); }); const n = Object.keys(marks).length, w = Object.values(marks).filter((m) => m.s !== 'ok').length; $('#rv-n').textContent = n ? `${plural(n, 'line')} marked, ${w} wrong or to look at again` : 'Nothing marked yet'; }
const all = '<p class="rv-all"><button type="button" class="link-btn" data-all="1">I read all of these. The ones without a mark are right</button></p>';
const PAGE = {
  first: () => `<p class="rv-p">If you have time for only one thing, read these ${I.core.reduce((a, g) => a + g.items.length, 0)} sentences. They are what students hear in the videos, word for word, and a mistake in one of them could hurt somebody.</p>${I.core.map((g, i) => fold(esc(g.title), g.items.map((x) => `v:${x.id}`), list(g.items.map((x) => row(`v:${x.id}`, `<p>${esc(x.t)}</p>`, x.t, x.k, x.go, `Video: ${x.v}`))) + all, !i)).join('')}`,
  async questions() {
    const B = await bank(), [oral, words] = await Promise.all(['oral', 'words'].map((f) => fetch(`assets/practice/${f}.json`).then((r) => r.json())));
    const part = (lazy, name, ids) => `<details class="rv-g" data-lazy="${lazy}"><summary><b>${esc(name)}</b><span data-ids="${esc(JSON.stringify(ids))}">${state(ids)}</span></summary></details>`;
    return `<p class="rv-p">The practice test takes its questions from these ${B.q.length}. ${B.q.filter((q) => q.faa).length} of them are the FAA’s own sample questions; the FAA gives no answers for them, so the answers are ours. The green answer counts as right.</p>
${B.topics.map((k) => part(`bank:${k.id}`, k.name, B.q.filter((q) => topic(B, q) === k.id).map((q) => `b:${q.id}`))).join('')}
${part('oral', 'The oral exam', oral.q.map((q) => `o:${q.id}`))}${part('words', 'The word list', words.map((w) => `w:${w.w}`))}
<p class="rv-p">The questions at the end of each section stand under <a href="for-instructors/#sections">All sections</a>.</p>`;
  },
  sections: async (id) => {
    if (!id) return `<p class="rv-p">Everything that the course says, section by section: every sentence of the videos that states a fact, the lessons, and the questions of the test.</p><ol class="rv-sec">${SECTIONS.map((s, i) => `<li><a href="for-instructors/#sections/${s.id}"><b>${s.n}. ${esc(s.title)}</b><span>${[I.count.lines[i] && `${plural(I.count.lines[i], 'sentence')} in ${plural(I.count.videos[i], 'video')}`, I.count.lessons[i] && plural(I.count.lessons[i], 'lesson'), I.count.tests[i] && plural(I.count.tests[i], 'test question')].filter(Boolean).join(', ')}</span></a></li>`).join('')}</ol>`;
    const s = SECTIONS.find((x) => x.id === id), D = await sec(id); if (!s) return '';
    return `<p class="rv-back"><a href="for-instructors/#sections">All sections</a></p><h2>${s.n}. ${esc(s.title)}</h2>
${D.videos.length ? `<h3>The videos</h3>${D.videos.map((v, i) => { const ids = v[3].flatMap((x) => x[2].map((l) => `v:${v[0]}#${l[0]}`)); return `<details class="rv-g" data-lazy="video:${id}:${i}"><summary><b>${esc(v[1])}</b><span data-ids="${esc(JSON.stringify(ids))}">${state(ids)}</span></summary></details>`; }).join('')}` : ''}
${D.tests.length ? `<h3>The test</h3><details class="rv-g" data-lazy="tests:${id}"><summary><b>${plural(D.tests.length, 'question')}</b><span data-ids="${esc(JSON.stringify(D.tests.map((q) => qid(id, q))))}">${state(D.tests.map((q) => qid(id, q)))}</span></summary></details>` : ''}
<h3>The lessons</h3><p class="rv-p">A lesson opens in a new window. Answer once right and once wrong: the explanation of the wrong answer is worth reading, too.</p>${list(D.lessons.map(([t, href, part]) => row(`l:${href}`, `<p><a href="${esc(href)}" target="_blank">${esc(t)}</a> <small>${esc(part || '')}</small></p>`, `Lesson: ${t}`, [], href, 'Open the lesson')))}`;
  },
  unsure: () => `<p class="rv-p">Here we need you most. The first list has sources that are not an FAA text, or that nobody could open again. The second list has the doubts that we wrote down when a video was made.</p>
<h3>Weak sources</h3>${list(I.weak.map(([n, k, t, c]) => row(`k:${SECTIONS[n].id}:${k}`, `<p>${esc(t)}</p><p class="rv-y">Section ${n + 1}, ${plural(c, 'sentence')} in the videos</p>`, t, [], '', '')))}
<h3>Doubts</h3>${list(I.points.map((p) => row(`p:${p.v[0][0]}:${p.t.slice(0, 40)}`, `<p>${esc(p.t)}</p>`, p.t, [], `course/${SECTIONS[p.s].id}/#video-${p.v[0][0]}`, `Video: ${p.v[0][1]}`)))}`,
  faa: () => { const n = I.acs.reduce((a, t) => a + t[3].length, 0), thin = I.acs.flatMap((t) => t[3].filter((e) => e[2] !== 'TAUGHT')); return `<p class="rv-p">The FAA’s test standards for the private pilot (<a href="https://www.faa.gov/training_testing/testing/acs/private_airplane_acs_6.pdf">FAA-S-ACS-6C</a>) name ${n} things that a student must know or judge. We searched the course for each of them, with a text search and not with a teacher’s eye. ${n - thin.length} are taught, and ${thin.length} only in a few words. The skills are missing here, because a student learns them in the airplane, with you.</p>
${thin.length ? `<h3>Only in a few words</h3>${list(thin.map((e) => row(`a:${e[0]}`, `<p><b>PA.${e[0]}</b> ${esc(e[1])}</p><p class="rv-y">${esc(e[3])}</p>`, `PA.${e[0]} ${e[1]}`, [], '', '')))}` : ''}
${I.acs.map((t) => fold(`${esc(t[0])} ${esc(t[1])} <small>Section ${esc(t[2])}</small>`, t[3].map((e) => `a:${e[0]}`), `<p class="rv-p">Mark a line “Wrong” if the course does not teach it well enough.</p>${list(t[3].map((e) => row(`a:${e[0]}`, `<p><b>PA.${e[0]}</b> ${esc(e[1])}</p>`, `PA.${e[0]} ${e[1]}`, [], '', '')))}`)).join('')}`; },
  notes: () => {
    const bad = Object.entries(marks).filter(([, m]) => m.s !== 'ok'), good = Object.keys(marks).length - bad.length;
    return `${storageOk ? '' : '<p class="notice">This browser does not save anything. Save the file before you close the page.</p>'}<p class="rv-p">Your marks and notes are saved only in this browser. Nobody sees them until you send the file.</p>
<label class="rv-f">Your name <input id="rv-who" type="text" autocomplete="name" value="${esc(who)}"></label>
<label class="rv-f">What is missing in the course? What would you change first?<textarea id="rv-more" rows="5">${esc(more)}</textarea></label>
<p class="rv-b"><button type="button" class="btn go" data-do="report">Save the report (.txt)</button><button type="button" class="btn" data-do="file">Save to go on later (.json)</button><button type="button" class="btn" data-do="open">Open a saved file</button><button type="button" class="btn" data-do="csv">The whole list as a table (.csv)</button><button type="button" class="btn" data-do="print">Print</button></p><input id="rv-file" type="file" accept=".json,application/json" hidden><p id="rv-say" role="status"></p>
<h3>${bad.length ? `${plural(bad.length, 'line')} wrong or to look at again` : 'Nothing is wrong so far'}</h3>${good ? `<p>${plural(good, 'line')} ${good === 1 ? 'is' : 'are'} marked right.</p>` : ''}
${bad.length ? `<ul class="rv-l">${bad.map(([id, m]) => { lines.set(id, { t: m.t, k: m.k ? [[m.k, '']] : [], g: m.g }); return `<li class="rv-i is-${m.s}" data-id="${esc(id)}"><div class="rv-t"><p>${esc(m.t)}</p><p class="rv-s">${esc(m.k)}${m.g ? ` <a class="rv-go" href="${esc(m.g)}" target="_blank">Open the place</a>` : ''}</p></div><div class="rv-m" role="group" aria-label="Your mark">${Object.entries(NAME).map(([s, n]) => `<button type="button" data-mark="${s}" aria-pressed="${m.s === s}">${n}</button>`).join('')}</div>${note(m)}</li>`; }).join('')}</ul>` : ''}`;
  },
};
const topic = (B, q) => B.slotOf[q.s].t;

// a closed part is written when somebody opens it: the whole list has thousands of lines
box.addEventListener('toggle', async (e) => {
  const d = e.target; if (!d.open || !d.dataset.lazy) return; const [kind, a, b] = d.dataset.lazy.split(':'); delete d.dataset.lazy; let html = '';
  if (kind === 'bank') { const B = await bank(); html = list(B.q.filter((q) => topic(B, q) === a).map((q) => quest(`b:${q.id}`, { ...q, f: q.fig && [].concat(q.fig), go: B.v[q.v] ? `course/${B.v[q.v].s}/#video-${q.v}` : '' }, B))); }
  if (kind === 'oral') { const o = await fetch('assets/practice/oral.json').then((r) => r.json()); html = list(o.q.map((q) => row(`o:${q.id}`, `<b>${esc(q.q)}</b><p>${esc(q.g)}</p><ul class="rv-pt">${q.p.map((p) => `<li>${esc(p.t)}</li>`).join('')}</ul>${q.e ? `<p class="rv-e">The FAA’s words: “${esc(q.e)}”</p>` : ''}`, `${q.q} — ${q.g}`, [q.src, ...(q.also || [])], o.v?.[q.v] ? `course/${o.v[q.v].s}/#video-${q.v}` : '', 'Open the video'))); }
  if (kind === 'words') { const w = await fetch('assets/practice/words.json').then((r) => r.json()); html = list(w.map((x) => row(`w:${x.w}`, `<p><b>${esc(x.w)}</b>${x.also ? ` (${esc(x.also)})` : ''}: ${esc(x.d)}</p>`, `${x.w}: ${x.d}`, [x.src], x.v ? `course/${x.v[1]}/#video-${x.v[0]}` : '', x.v ? `Video: ${x.v[2]}` : ''))); }
  if (kind === 'video') { const D = await sec(a), v = D.videos[+b]; html = v[3].map(([at, ch, ls]) => `<h4><a href="course/${a}/#video-${v[0]}@${at}" target="_blank">${clock(at)}</a> ${esc(ch)}</h4>${list(ls.map(([id, t, k]) => row(`v:${v[0]}#${id}`, `<p>${esc(t)}</p>`, t, k.map((x) => D.refs[x]), `course/${a}/#video-${v[0]}@${at}`, 'Watch it')))}`).join('') + all; }
  if (kind === 'tests') { const D = await sec(a); html = list(D.tests.map((q) => quest(qid(a, q), q))) + all; }
  d.insertAdjacentHTML('beforeend', html);
}, true);

// ---------- files ----------
const give = (name, text, type) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
const say = (t) => { $('#rv-say').textContent = t; };
box.addEventListener('click', async (e) => {
  const what = e.target.closest('[data-do]')?.dataset.do; if (!what) return;
  if (what === 'print') return print();
  if (what === 'open') return $('#rv-file').click();
  if (what === 'file') { give('course-review.json', JSON.stringify({ kind: KEY, who, more, marks }, null, 1), 'application/json'); return say('Saved. You can open this file here on another computer.'); }
  if (what === 'report') {
    const L = Object.entries(marks), out = [`Review of the ground school`, `By: ${who || '(no name)'}`, `${L.length} lines marked, ${L.filter(([, m]) => m.s === 'ok').length} right`, '', 'WHAT IS MISSING, WHAT TO CHANGE FIRST', more || '(nothing written)', ''];
    for (const s of ['no', 'again']) { const X = L.filter(([, m]) => m.s === s); out.push(`${NAME[s].toUpperCase()} (${X.length})`, ...X.flatMap(([id, m]) => [`- ${m.t}`, `  Note: ${m.n || '(none)'}`, `  Source: ${m.k || '-'}`, `  Place: ${m.g ? new URL(m.g, document.baseURI).href : id}`, '']), ''); }
    give('course-review.txt', out.join('\r\n'), 'text/plain'); return say('Saved as course-review.txt. Send this file to the person who asked you.');
  }
  if (what === 'csv') {
    say('Collecting all sections…'); const q = (s) => `"${String(s ?? '').replace(/"/g, '""')}"`, abs = (u) => (u ? new URL(u, document.baseURI).href : ''), R = [['Section', 'Kind', 'Where', 'What the course says', 'Source', 'Source address', 'Place in the course', 'Mark', 'Note']];
    const add = (a, id) => R.push([...a, NAME[marks[id]?.s] || '', marks[id]?.n || '']);
    for (const s of SECTIONS) { const D = await sec(s.id), n = `${s.n}. ${s.title}`; for (const v of D.videos) for (const [at, , ls] of v[3]) for (const [id, t, k] of ls) add([n, 'Video', `${v[1]}, ${clock(at)}`, t, k.map((x) => D.refs[x][0]).join('; '), k.map((x) => D.refs[x][1]).filter(Boolean).join(' '), abs(`course/${s.id}/#video-${v[0]}@${at}`)], `v:${v[0]}#${id}`); for (const t of D.tests) add([n, 'Test', t.id, `${t.q} Answer: ${t.c ? t.c[t.a] : t.show}`, t.src[0], t.src[1], abs(t.go)], qid(s.id, t)); }
    const B = await bank(); for (const t of B.q) add(['Practice test', 'Question', t.id, `${t.q} Answer: ${t.c[t.a]}`, t.src[0], t.src[1], abs(B.v[t.v] ? `course/${B.v[t.v].s}/#video-${t.v}` : '')], `b:${t.id}`);
    for (const w of await fetch('assets/practice/words.json').then((r) => r.json())) add(['Word list', 'Word', w.w, w.d, w.src[0], w.src[1], ''], `w:${w.w}`);
    give('course-review.csv', '\ufeff' + R.map((r) => r.map(q).join(',')).join('\r\n'), 'text/csv'); return say(`Saved: ${(R.length - 1).toLocaleString('en-US')} lines. It opens in Excel, Numbers or Google Sheets.`);
  }
});
box.addEventListener('change', async (e) => {
  if (e.target.id !== 'rv-file' || !e.target.files[0]) return;
  try { const f = JSON.parse(await e.target.files[0].text()); if (f.kind !== KEY || typeof f.marks !== 'object') throw 0; for (const [id, m] of Object.entries(f.marks)) if (NAME[m?.s]) marks[id] = { s: m.s, n: String(m.n || ''), d: String(m.d || ''), t: String(m.t || ''), k: String(m.k || ''), g: /^[a-z][\w/-]*\/[#\w@.:/-]*$/i.test(m.g || '') ? m.g : '' }; who ||= String(f.who || ''); more ||= String(f.more || ''); save(); await show(); say('Opened. The marks of the file are added to yours.'); } catch { say('This is not a file from this page.'); }
});

// ---------- which part is shown ----------
async function show() {
  const [t, sub] = location.hash.slice(1).split('/'), tab = PAGE[t] ? t : 'first'; I ||= await load('index');
  const body = await PAGE[tab](sub); box.innerHTML = `<div class="rv-top"><nav class="rd-tabs" aria-label="Parts of the list">${TABS.map(([k, n]) => `<a href="for-instructors/#${k}"${k === tab ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav><p id="rv-n" role="status"></p></div>${body}`; count();
}
addEventListener('hashchange', async () => { await show(); box.scrollIntoView({ block: 'start' }); });
bank().then((B) => bindFigs(box, B)).catch(() => {});
show().catch(() => { box.innerHTML = '<p class="notice">The list did not load. Check your connection and reload the page.</p>'; });
