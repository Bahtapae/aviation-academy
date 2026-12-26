// The oral exam: an examiner asks (recorded voice and text), the student answers out loud, then sees which points of a good
// answer were there and which were missing, a good answer, the FAA's words, and the lesson and the video.
// Nobody judges the answer: the page looks for words when it has a text (typed, or written down by the browser's own speech
// recognition, which the student has to turn on), and the student can change every tick.
// Saved in this browser: aviation-academy-oral-v1 = { seen: { id: time }, run: the open exam, hist: the finished ones, mute, mic }
import { esc, $, $$, get, set, plural, shuffle, NOTICE, day, srcHTML, videoHref, secOf, Q, questionHTML } from './lib.js';
import { hits } from './hear.js';
import { wrong, right, load as mistakes } from './store.js';

const KEY = 'aviation-academy-oral-v1', DIR = 'assets/practice/', box = $('#oral'), save = () => set(KEY, S), S = { seen: {}, run: null, hist: [], mute: false, mic: false, ...get(KEY) };
const HELLO = 'Good morning. Please sit down. I will ask you some questions about flying. Take your time, and answer out loud, in your own words. If you do not know something, say so, and tell me where you would look it up. Let us begin.';
const MISS = 2; // this many missing points and the question goes on the list of mistakes
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
let D, byId, topicOf;
const exam = (on) => document.documentElement.classList.toggle('in-test', on), top = () => scrollTo(0, 0);

// ---------- the examiner: one voice at a time; the picture talks while the voice does ----------
const voice = new Audio(); voice.preload = 'auto';
const face = (how) => { const i = $('.or-face img', box); if (i) i.src = `${DIR}examiner/${still || how === 'notes' ? (how === 'notes' ? 'notes' : 'still') : how}.webp`; };
let after = null, speaking = '';
function hush() { after = null; speaking = ''; voice.pause(); $$('[data-hear]', box).forEach((b) => { b.textContent = b.dataset.idle || b.textContent; }); }
function say(id, { talk = true, then = null } = {}) {
  hush(); if (talk && S.mute) { face('listen'); then?.(); return; }
  speaking = id; after = () => { hush(); if (talk) face('listen'); then?.(); };
  voice.src = `${DIR}voice/${id}.mp3`; if (talk) face('talk'); const b = $(`[data-hear="${id}"]`, box); if (b) { b.dataset.idle ||= b.textContent; b.textContent = 'Stop the voice'; }
  voice.play().catch(() => { if (speaking === id) after?.(); });
}
voice.addEventListener('ended', () => after?.()); voice.addEventListener('error', () => { if (speaking) after?.(); });

// ---------- the words of the student: the browser writes them down, only when the student wants it ----------
let rec = null, wantRec = false, heard = '';
function micOff() { wantRec = false; try { rec?.stop(); } catch { /* not started */ } rec = null; micShow(); }
function micOn() {
  if (!Rec || rec) return; const r = rec = new Rec(); wantRec = true; r.lang = 'en-US'; r.continuous = true; r.interimResults = true; const area = $('#or-said', box); heard = area.value.trim();
  r.onresult = (e) => { let now = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript.trim(); if (e.results[i].isFinal) heard = `${heard} ${t}`.trim(); else now += ` ${t}`; } area.value = `${heard}${now}`.trim(); area.scrollTop = area.scrollHeight; };
  r.onerror = (e) => { if (/not-allowed|service|audio-capture|network|language/.test(e.error)) { wantRec = false; S.mic = false; save(); micShow(e.error === 'network' ? 'Your browser could not reach its speech service. Just speak, or type.' : e.error === 'audio-capture' ? 'The browser finds no microphone. Just speak, or type.' : 'The browser does not allow it here. Just speak, or type.'); } };
  r.onend = () => { rec = null; if (wantRec) { try { micOn(); } catch { micOff(); } } else micShow($('.or-micnote', box)?.dataset.msg); };
  try { r.start(); } catch { rec = null; wantRec = false; } micShow();
}
function micShow(msg = '') {
  const b = $('[data-go=mic]', box), n = $('.or-micnote', box); if (!b) return; b.setAttribute('aria-pressed', String(wantRec)); b.textContent = wantRec ? 'Stop writing' : 'Write down what I say'; b.classList.toggle('on', wantRec);
  n.dataset.msg = msg; n.innerHTML = msg ? esc(msg) : wantRec ? 'The browser is listening and writes your words below.' : S.mic ? '' : 'For this your browser turns speech into text. Some browsers, Chrome for example, send the sound to their maker to do it. This website never gets the sound, and your words stay in this browser.';
}

// ---------- the start page ----------
const picture = (how, cap = '') => `<figure class="or-face"><img src="${DIR}examiner/${how === 'notes' ? 'notes' : 'still'}.webp" width="1000" height="635" alt="The examiner, a friendly person in a brown leather jacket, sits at a desk in front of a window"><figcaption>${cap}</figcaption></figure>`;
const oldest = (list) => { const fresh = list.filter((q) => !S.seen[q.id]); return [...shuffle(fresh), ...list.filter((q) => S.seen[q.id]).sort((a, b) => S.seen[a.id] - S.seen[b.id])]; };
function choose(kind) {
  if (topicOf[kind]) return oldest(D.q.filter((q) => q.t === kind));
  return D.topics.flatMap((t) => oldest(D.q.filter((q) => q.t === t.id)).slice(0, kind === 'long' ? 2 : 1));
}
function start() {
  hush(); micOff(); exam(false); const r = S.run;
  box.innerHTML = `${NOTICE}<div class="or-start"><div>
    ${r ? `<div class="pt-resume"><div><b>You have an open exam</b><p>${Object.keys(r.res).length} of ${r.ids.length} questions answered.</p></div><button class="btn go" type="button" data-go="resume">Go on</button></div>` : ''}
    <p>On the day of the real flight test the examiner first talks with you, on the ground. The examiner asks, you explain in your own words. There are no answers to pick from.</p>
    <p>Practice exactly that here. <b>Say every answer out loud</b>, as if the examiner sat in front of you. Then you see what a good answer has in it, and what you left out.</p>
    <div class="or-kinds"><button class="btn go big" type="button" data-kind="short">Short exam<small>${D.topics.length} questions, one from each subject</small></button><button class="btn big" type="button" data-kind="long">Long exam<small>${D.topics.length * 2} questions, two from each subject</small></button></div>
    <h2>Or only one subject</h2><ul class="or-topics">${D.topics.map((t) => { const q = D.q.filter((x) => x.t === t.id), n = q.filter((x) => S.seen[x.id]).length; return `<li><button type="button" class="btn ghost small" data-kind="${t.id}">${esc(t.name)}</button><span>${n ? `${n} of ${q.length} answered` : plural(q.length, 'question')}</span></li>`; }).join('')}</ul></div>
    ${picture('listen', 'The examiner is a made-up person, and a computer made the voices.')}</div>
    ${S.hist.length ? `<h2>Your exams</h2><table class="pt-hist or-hist"><thead><tr><th scope="col">Day</th><th scope="col">Exam</th><th scope="col">Points said</th></tr></thead><tbody>${[...S.hist].reverse().slice(0, 12).map((h) => `<tr><td>${day(h.t)}</td><td>${esc(kindName(h.kind))}</td><td>${h.got} of ${h.of} (${pc(h.got, h.of)}%)</td></tr>`).join('')}</tbody></table>` : ''}
    <h2>What you should know about it</h2>
    <p>The FAA does not publish the examiner’s questions. It publishes the list of everything that you can be asked: the <a href="${esc(D.acs[1])}" target="_blank" rel="noopener">${esc(D.acs[0])}</a>. The ${D.q.length} questions here follow that list, and every good answer rests on an FAA text that you can open. No flight instructor has checked them yet.</p>
    <p>This page cannot tell you that you would pass. It counts points. A real examiner also hears whether you understand what you say. So practice with your instructor too, before the test.</p>`;
}
const kindName = (k) => (k === 'short' ? 'Short exam' : k === 'long' ? 'Long exam' : topicOf[k]?.name || 'Exam'), pc = (a, b) => (b ? Math.round((100 * a) / b) : 0);

// ---------- the exam ----------
const head = (r) => Q.top({ n: r.at + 1, of: r.ids.length, done: Object.keys(r.res).length, extra: `<span class="qc-from">${esc(topicOf[byId[r.ids[r.at]].t].name)}</span><button type="button" data-go="mute" aria-pressed="${S.mute}">${S.mute ? 'Voice is off' : 'Voice is on'}</button>`, stop: 'data-go="pause"' });
const learn = (q) => { const v = D.v[q.v]; return Q.learn([v.go && { t: `Section ${secOf(v.s).n}, ${secOf(v.s).title}`, href: v.go }, { t: `Video: ${v.t}`, href: videoHref(D, q.v) }]); };
const sources = (q) => `${srcHTML(q.src, q.e)}${q.also ? `<p class="qc-src">Also: ${q.also.map((s) => `<a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a>`).join(', ')}</p>` : ''}`;
function hello() {
  exam(true); box.innerHTML = `<div class="or-room">${picture('listen')}<section class="qc rd-card or-side"><h2 class="qc-q" tabindex="-1">${HELLO.split('. ').slice(0, 2).join('. ')}.</h2><p class="pt-say">${HELLO.split('. ').slice(2).join('. ')}</p>${Q.foot(Q.button('I am ready', 'data-go="ask"'))}</section></div>`;
  $('.qc-q', box).focus({ preventScroll: true }); top(); say('hello');
}
function ask() {
  const r = S.run, q = byId[r.ids[r.at]]; exam(true); if (r.res[q.id]) return look(false);
  box.innerHTML = `<div class="or-room">${picture('listen')}<section class="qc rd-card or-side" aria-labelledby="qtext">${head(r)}${questionHTML(q)}
    ${Q.todo('Say your answer out loud. Say everything that you know about it.')}<p class="or-hear"><button class="qc-link" type="button" data-hear="${q.id}q">Hear the question again</button></p>
    <div class="or-write"><label for="or-said">${Rec ? 'You can also type your answer, or let the browser write it down.' : 'You can also type your answer.'} Then the page looks for the points by itself.</label><textarea id="or-said" rows="3" spellcheck="false">${esc(r.draft || '')}</textarea>${Rec ? '<p><button class="or-mic" type="button" data-go="mic" aria-pressed="false">Write down what I say</button></p><p class="or-micnote" role="status"></p>' : ''}</div>
    ${Q.foot(`${Q.button('I do not know it', 'data-go="dunno"', { main: false })}${Q.button('I have answered', 'data-go="look"')}`)}</section></div>`;
  micShow(); $('#or-said', box).addEventListener('input', (e) => { heard = e.target.value; }); $('.qc-q', box).focus({ preventScroll: true }); top();
  say(`${q.id}q`, { then: () => { if (S.mic && Rec) micOn(); } }); new Image().src = `${DIR}examiner/notes.webp`;
}
function answered(dunno) {
  const r = S.run, q = byId[r.ids[r.at]], said = dunno ? '' : $('#or-said', box).value.trim(); micOff(); hush();
  r.res[q.id] = { said, got: said ? hits(said, q.p) : q.p.map(() => false), by: said ? 'words' : dunno ? 'none' : 'you' }; r.draft = ''; S.seen[q.id] = Date.now(); save(); look(true);
}
function look(first) {
  const r = S.run, q = byId[r.ids[r.at]], a = r.res[q.id]; hush();
  box.innerHTML = `<div class="or-room done">${picture('notes')}<section class="qc rd-card or-side" aria-labelledby="qtext">${head(r)}${questionHTML(q)}
    <h3 class="or-h">What a good answer has in it</h3><p class="or-how">${a.by === 'words' ? 'The page looked for these points in your words. It can be wrong. Change a tick where it is.' : a.by === 'none' ? 'Read the points. Next time you know them.' : 'Tick every point that you said. Be strict with yourself.'}</p>
    <ul class="or-points">${q.p.map((p, i) => `<li><label><input type="checkbox" data-p="${i}" ${a.got[i] ? 'checked' : ''}><span>${esc(p.t)}</span></label></li>`).join('')}</ul>
    <p class="or-count" role="status"></p>
    ${a.said ? `<h3 class="or-h">What you said</h3><blockquote class="or-said">${esc(a.said)}</blockquote>` : ''}
    <section class="qc-model"><h3>A good answer</h3><p>${esc(q.g)}</p><p class="or-hear"><button class="qc-link" type="button" data-hear="${q.id}a">Hear the good answer</button></p></section>
    ${learn(q)}${sources(q)}${Q.foot(Q.button(r.at + 1 < r.ids.length ? Q.WORDS.next : Q.WORDS.last, 'data-go="next"'))}</section></div>`;
  count(); if (first) { $('.qc-q', box).focus({ preventScroll: true }); top(); }
}
function count() {
  const a = S.run.res[S.run.ids[S.run.at]], miss = a.got.filter((g) => !g).length;
  $$('.or-points li', box).forEach((li, i) => li.classList.toggle('ok', a.got[i])); $('.or-count', box).innerHTML = `<b>${a.got.length - miss} of ${a.got.length} points.</b> ${miss === 0 ? 'Nothing was missing.' : miss < MISS ? 'One was missing. Say it out loud once.' : 'The question goes on your list of mistakes and comes back in 2 days.'}`;
}
const itemOf = (q, a) => { const v = D.v[q.v], miss = q.p.filter((_, i) => !a.got[i]).map((p) => p.t); return { sec: 'oral', id: q.id, q: q.q, ...(q.d ? { d: q.d } : {}), show: q.g, why: `You left out: ${miss.join('; ')}.`, src: q.src, e: q.e, v: { id: q.v, s: v.s, t: v.t }, go: v.go, home: v.s }; };
function next() {
  const r = S.run, q = byId[r.ids[r.at]], a = r.res[q.id], miss = a.got.filter((g) => !g).length; hush();
  // the list of mistakes hears about a question once, when the student goes on
  if (!a.told) { a.told = 1; if (miss >= MISS) wrong(itemOf(q, a)); else if (mistakes().items[`oral:${q.id}`]) right('oral', q.id); }
  r.at++; save(); if (r.at < r.ids.length) ask(); else finish();
}

// ---------- the result ----------
function finish() {
  const r = S.run, by = {}; let got = 0, of = 0;
  for (const id of r.ids) { const q = byId[id], a = r.res[id], n = a.got.filter(Boolean).length, t = (by[q.t] ||= [0, 0]); t[0] += n; t[1] += q.p.length; got += n; of += q.p.length; }
  S.hist.push({ t: Date.now(), kind: r.kind, got, of, by }); S.hist = S.hist.slice(-40); const done = r; S.run = null; save(); exam(false);
  const weak = Object.entries(by).filter(([, [g, n]]) => g / n < .6).map(([t]) => topicOf[t].name), bad = done.ids.filter((id) => done.res[id].got.filter((g) => !g).length >= MISS);
  box.innerHTML = `<div class="pt-score or-score"><div><h2 tabindex="-1">You said</h2><p class="pt-big">${got} of ${of}</p><p>points of a good answer, in ${plural(done.ids.length, 'question')}. That is ${pc(got, of)} percent.</p></div>${picture('listen')}</div>
    <p class="pt-next">${weak.length ? `Work on ${weak.length > 1 ? 'these subjects' : 'this subject'} next: <b>${esc(weak.join(', '))}</b>.` : got === of ? 'Nothing was missing. Try the subjects that did not come today.' : 'No subject was weak. Look at the points below that were missing.'} ${bad.length ? `${plural(bad.length, 'question')} with two or more missing points ${bad.length === 1 ? 'is' : 'are'} on <a href="mistakes/">your list of mistakes</a>.` : ''}</p>
    <h2>By subject</h2><ul class="pt-topics or-bars">${D.topics.filter((t) => by[t.id]).map((t) => { const [g, n] = by[t.id]; return `<li class="${g / n < .6 ? 'weak' : ''}"><span>${esc(t.name)}</span><span class="b"><i style="width:${pc(g, n)}%"></i></span><span class="r">${g} of ${n}</span></li>`; }).join('')}</ul>
    <h2>Question by question</h2><ul class="ms-list">${done.ids.map((id) => { const q = byId[id], a = done.res[id], miss = q.p.filter((_, i) => !a.got[i]); return `<li><details><summary><span class="q">${esc(q.q)}</span><span class="w">${q.p.length - miss.length} of ${q.p.length}</span></summary><div class="ms-more">${miss.length ? `<p><b>You left out:</b></p><ul class="or-miss">${miss.map((p) => `<li>${esc(p.t)}</li>`).join('')}</ul>` : '<p>Nothing was missing.</p>'}<div class="qc" data-done><section class="qc-model"><h3>A good answer</h3><p>${esc(q.g)}</p></section>${learn(q)}${sources(q)}</div></div></details></li>`; }).join('')}</ul>
    <p class="btn-row"><button class="btn go" type="button" data-kind="${done.kind}">${topicOf[done.kind] ? 'The same subject again' : 'Next exam, other questions'}</button><button class="btn ghost" type="button" data-go="home">Back to the start</button></p>`;
  $('h2', box).focus({ preventScroll: true }); top(); say('bye');
}

box.addEventListener('click', (e) => {
  const el = e.target.closest('button'); if (!el) return; const { go, kind, hear } = el.dataset;
  if (kind) { S.run = { kind, ids: choose(kind).map((q) => q.id), at: 0, res: {}, draft: '' }; save(); return S.hist.length ? ask() : hello(); }
  if (hear) { if (speaking === hear) { const q = /q$/.test(hear); hush(); if (q) face('listen'); } else { if (wantRec) micOff(); if (/q$/.test(hear)) { const m = S.mute; S.mute = false; say(hear); S.mute = m; } else say(hear, { talk: false }); } return; }
  if (go === 'resume' || go === 'ask') { S.run.at < S.run.ids.length ? ask() : finish(); }
  if (go === 'home') { start(); top(); } if (go === 'look') answered(false); if (go === 'dunno') answered(true); if (go === 'next') next();
  if (go === 'pause') { const t = $('#or-said', box); if (t) S.run.draft = t.value; save(); start(); top(); }
  if (go === 'mute') { S.mute = !S.mute; save(); if (S.mute && speaking && !/a$/.test(speaking)) { hush(); face('listen'); } el.textContent = S.mute ? 'Voice is off' : 'Voice is on'; el.setAttribute('aria-pressed', String(S.mute)); }
  if (go === 'mic') { if (wantRec) micOff(); else { if (speaking) { hush(); face('listen'); } S.mic = true; save(); micOn(); } }
});
box.addEventListener('change', (e) => { const p = e.target.dataset?.p; if (p == null) return; S.run.res[S.run.ids[S.run.at]].got[+p] = e.target.checked; save(); count(); });
Q.keys();
addEventListener('pagehide', () => { const t = $('#or-said', box); if (t && S.run) { S.run.draft = t.value; save(); } });
window.AAOral = { state: S, get data() { return D; } };

fetch(`${DIR}oral.json`).then((r) => { if (!r.ok) throw new Error('oral ' + r.status); return r.json(); }).then((d) => {
  D = d; byId = Object.fromEntries(D.q.map((q) => [q.id, q])); topicOf = Object.fromEntries(D.topics.map((t) => [t.id, t]));
  if (S.run && !S.run.ids.every((id) => byId[id])) S.run = null; start();
}).catch(() => { box.innerHTML = '<p class="notice">The oral exam could not load. Check your connection and reload the page.</p>'; });
