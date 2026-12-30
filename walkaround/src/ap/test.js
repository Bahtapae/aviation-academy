// Section 7, Stage 3: the Test. 50 of the 58 questions of bank.js, in a new random order for each new test (the
// answers of each question are shuffled too, except in the FAA sample questions, which keep their order). Progress is
// saved after every answer, so a test can be left and resumed. Each question sets up its own scene, states its
// context (airport, tower, call sign, where you are, the radio, what was said before), takes one answer, then shows
// the deciding evidence: the exact words replayed with the key words marked, the marking or light labelled in the
// 3D view, the place pulsing on the diagram, or the line marked in the airport entry. The result gives a score for
// each category and, for each skill, a link to the Study part that practises it.
import * as TF from '../../../assets/ready/testfacts.js';
import * as Q from '../../../assets/ready/qcard.js';
import { BANK, CATS, SKILLS, LN } from './bank.js';
import { makeLesson } from './study.js';
import { passLine } from '../passline.js';
import { marker } from '../mistakes.js';

export const BY = Object.fromEntries(BANK.map((q) => [q.id, q]));
const AP_NAME = { KXYZ: 'Aviationary Field (KXYZ, fictional)', KXYW: 'Cedar Flats (KXYW, fictional)' };
const TOWER = {
  open: 'the tower is open (6 AM to 10 PM): Class D airspace, clearances from Ground and Tower',
  closed: 'the tower is closed: 118.3 is the CTAF, and nobody gives clearances',
  none: 'no tower: pilots announce themselves on the CTAF, 122.8',
};
const CS = 'Cessna N172AV, “Cessna One Seven Two Alpha Victor”';

// a small seeded random generator, so a saved test shows the same answer order when it is resumed
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const hash = (t) => { let h = 2166136261; for (const ch of t) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
function shuffle(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// one test: as many questions of each topic as CATS says, in a new order (all of them for the browser test)
export const TEST_N = Object.values(CATS).reduce((a, c) => a + c.n, 0);
const draw = (rnd) => shuffle(Object.keys(CATS).flatMap((k) => { const l = BANK.filter((q) => q.cat === k).map((q) => q.id); return window.__AP_ALL ? l : shuffle(l, rnd).slice(0, CATS[k].n); }), rnd);
// the order the answers of question q are shown in during the test with this seed (positions in q.choices)
export function permOf(q, seed) { const p = q.choices ? q.choices.map((_, k) => k) : []; return q.origin ? p : shuffle(p, rng(seed ^ hash(q.id))); }
export const written = (q) => !q.where || /written question/i.test(q.where);

export function createTest(env) {
  const { store, save, $, esc } = env;
  let C = null;   // the context of the question running now (replay buttons use it)

  // ---------------- saved state ----------------
  const T = () => store.test;
  function fresh() {
    const seed = (Math.random() * 2 ** 32) >>> 0;
    store.test = { seed, order: draw(rng(seed)), res: {}, t0: Date.now() };
    save(); return store.test;
  }
  const answered = () => (T() ? Object.keys(T().res).length : 0);
  const nextId = () => T() && T().order.find((id) => !(id in T().res) && BY[id]);
  function finish() {
    const t = T(), ok = t.order.filter((id) => t.res[id] && t.res[id].ok).length;
    (store.testHist ||= []).push({ t: Date.now(), ok, n: t.order.length });
    store.testBest = Math.max(store.testBest || 0, ok); t.done = Date.now(); save();
  }

  // ---------------- replay buttons in the card (one listener for every question) ----------------
  env.card.addEventListener('click', (e) => {
    const b = e.target.closest('[data-play]'); if (!b || !C || !C.r.alive) return;
    const keys = b.dataset.keys ? b.dataset.keys.split(',') : null;
    try { C.radio.unlock(); C.replay(LN[b.dataset.play], keys).catch(() => {}); } catch { /* the question has ended */ }
  });

  // ---------------- the context of a question ----------------
  function factsHtml(q) {
    if (written(q)) return q.origin ? `<p class="facts1">${esc(q.origin)}.</p>` : '';
    const rows = [['Where', q.where]]; if (q.before) rows.push(['So far', q.before]);
    return `<dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
  }
  // what is true for many questions: small, at the end of the grey box
  function setHtml(q) {
    if (written(q)) return ''; const l = [`${AP_NAME[q.ap]}: ${q.ap === 'KXYW' ? TOWER.none : TOWER[q.tower] || 'see the airport entry'}.`, `You: ${CS}.`]; if (q.radio) l.push(`Radio: ${q.radio}.`);
    return `<p class="set">${l.map(esc).join(' ')}</p>`;
  }
  const quoteHtml = (id, c, keys) => `<p class="quote tq" data-line="${id}"><span class="who">${esc(LN[id].name || { gnd: 'Ground', twr: 'Tower', atis: 'ATIS', awos: 'AWOS', other: 'Cessna N127AV', me: 'You' }[LN[id].who] || 'Another pilot')} · ${c.fmt(LN[id].freq)}</span><span class="qt">“${c.spans(LN[id], keys)}”</span> <button class="link" data-play="${id}"${keys ? ` data-keys="${keys.join(',')}"` : ''}>▶ Replay</button></p>`;

  // the question for the course's list of mistakes: where you are, what the radio said, and the answer in words
  function mistake(q) {
    const said = (q.hear || []).map((id) => `${{ gnd: 'Ground', twr: 'Tower', atis: 'ATIS', awos: 'AWOS', me: 'You' }[LN[id].who] || 'Another pilot'}: “${LN[id].parts.map((p) => p.w).join('')}”`), s = SKILLS[q.skill], one = !q.kind || q.kind === 'choice', text = (q.html || '').replace(/ \((Diagram tab, below|Radio tab, below|open below)\)/g, '');
    return { q: one ? q.ask : text, d: [AP_NAME[q.ap], q.where, q.radio && `Radio: ${q.radio}`, q.before, ...said, one && text].filter(Boolean).join('\n'), ...(one ? { c: q.choices.map((c) => c[0]), a: q.ans, w: q.choices.map((c) => c[1]) } : { show: q.right || q.spec?.right }), why: q.ev, src: q.src, go: `airports/#study/${s.act}/${s.part}`, pic: true };
  }

  const mark = marker('airports', BANK, mistake);

  // ---------------- one question ----------------
  // mode: 'test' (scored: the answer is saved) or 'review' (practice from the result page: nothing is saved)
  async function runQ(q, mode) {
    const r = env.newRun(), c = env.ctxFor(r); C = c;
    const t = T(), n = mode === 'test' ? t.order.indexOf(q.id) + 1 : 0;
    const head = () => mode === 'test'
      ? Q.top({ n, of: t.order.length, done: answered(), stop: 'data-goto="#test"' })
      : `<div class="qc-top"><p class="qc-n"><b>Looking again</b> <span>(not scored)</span></p><button type="button" class="qc-stop" data-goto="#test/result">Back to your result</button></div>`;
    const act = { id: 'test', title: 'Test', ap: q.ap, parts: [{ k: 'own', ap: q.ap, tod: q.tod || 'day' }] };
    const L = makeLesson(c, act, 0, { head });
    env.clearLog(); env.setHud(true); c.setShots({});
    history.replaceState(null, '', mode === 'test' ? '#test/run' : `#test/review/${q.id}`);
    await L.begin();
    if (q.tower === 'closed' || q.tod === 'night') c.lockTod(true);
    if (q.set) q.set(L);
    const facts = factsHtml(q);
    // the transmissions of the question play first; the card says so while they play
    if (q.hear && q.hear.length) {
      L.say(q.title, `${facts}${q.html || ''}<p><b>Listen: the radio is about to speak.</b></p>${setHtml(q)}`, { sit: true });
      await c.sleep(600);
      for (const id of q.hear) await L.hear(LN[id]);
    }
    const quotes = (q.hear || []).map((id) => quoteHtml(id, c)).join('');
    const top = `${facts}${q.html || ''}${quotes}${setHtml(q)}`;
    window.__ap.tq = { id: q.id, kind: q.kind || 'choice', mode };

    // what was answered, and the evidence: shown under the verdict as soon as the answer is checked
    const then = async (ok, pick) => {
      const ch = pick == null ? null : perm[pick];
      if (mode === 'test') { t.res[q.id] = { ok: !!ok, ch, at: Date.now() }; save(); mark(!!ok, q); }
      const keys = q.evKeys || null;
      const ev = document.createElement('div'); ev.className = 'evd';
      const sk = SKILLS[q.skill];
      ev.innerHTML = `<h3>What decides it</h3><p>${q.ev}</p>${q.evLine ? quoteHtml(q.evLine, c, keys) : ''}${ok || !sk ? '' : Q.learn([{ t: sk.name, href: `#study/${sk.act}/${sk.part}` }])}${Q.source(`${esc(q.src)}${q.obj ? ` · ACS ${esc(q.obj)}` : ''}`)}`;
      const fbx = c.$('#fb'); if (fbx) fbx.appendChild(ev);
      // the words that decide it, marked in the transmission quoted above the question too
      if (keys) for (const s of c.$$('.tq .qt span', c.card)) if (keys.some((k) => s.classList.contains('k-' + k))) s.classList.add('hi');
      const E = {
        info: (...a) => { c.infoMark(a.filter((x) => typeof x === 'string')); if (!a.includes(false)) c.tab('info'); },
        marks: (list) => c.setMarks(list.map((m) => ({ ...m, cls: ((m.cls || '') + ' ev').trim() }))),
        shot: (s) => c.setView('shot', s),
        hi: (sel) => c.evHi(sel),
      };
      if (q.show) q.show(L, E);
      if (q.evLine) L.bg(c.replay(LN[q.evLine], keys));
    };

    let perm = [], correct = -1;
    const kind = q.kind || 'choice', last = mode === 'test' && answered() >= t.order.length - 1;
    const nextLabel = mode === 'review' ? 'Back to your result' : last ? Q.WORDS.last : Q.WORDS.next;
    if (kind === 'choice') {
      perm = permOf(q, mode === 'test' ? t.seed : Date.now());
      correct = perm.indexOf(q.ans);
      await L.ask(q.title, `${top}<p class="do">${esc(Q.stem(q.ask))}</p>`, perm.map((k) => q.choices[k]), correct, { then, next: nextLabel });
    } else if (kind === 'locate') {
      await L.locate(q.title, top, q.places, q.want, q.why, { right: q.right, then });
    } else if (kind === 'hold') {
      await L.pickHold(q.title, top, q.want, q.why, { right: q.right, then });
    } else if (kind === 'trace') {
      await L.trace(q.title, top, q.spec, { then });
    } else if (kind === 'board') {
      await L.board(q.title, top, q.tokens, q.slots(), q.want, q.why, { right: q.right, then });
    }
    return true;
  }

  // ---------------- pages: the start of the test and the result ----------------
  function page(html) { env.showPage(html); }
  function intro() {
    env.kill(); const t = T(), a = answered(), left = t && !t.done && a < t.order.length;
    const cats = Object.values(CATS).map((k) => `<li><b>${k.n}</b> ${esc(k.name)}</li>`).join('');
    page(`<p class="crumb"><a href="#study">‹ Section 7 activities</a></p>
      <h1>Section 7 Test · Airports and Radio</h1>
      <p class="lead">50 questions, in a new order each time you start a new test. Each one puts you in a real situation from the seat of Cessna N172AV, at one of the two fictional airports, and tells you what you need: the airport, whether the tower is open, where you are, what the radio is set to and what was said before.</p>
      ${TF.html('airports')}
      <div class="tbtns">${left ? `<a class="btn primary" href="#test/run" data-go="resume">Resume: question ${a + 1} of ${t.order.length}</a><a class="btn" href="#test/new" data-go="new">Start a new test</a>` : `<a class="btn primary" href="#test/new" data-go="new">Start the test</a>`}${t && t.done ? '<a class="btn" href="#test/result">Your last result</a>' : ''}</div>
      <ul class="tinfo"><li><b>One answer per question.</b> It is checked at once. Then the page shows the evidence that decides it: the words played again with the key words marked, the sign or marking labeled, or the place on the diagram.</li><li><b>Your answers are saved</b> as you go. You can leave and come back to the same question.</li><li><b>Sound on</b> helps (radio calls play aloud), but every word is also written out.</li><li>At the end you get a score for each topic, and a link to the Study part for each skill you missed.</li></ul>
      <h3 aria-level="2">The 50 questions</h3><ol class="tcats">${cats}</ol>
      ${store.testBest != null ? `<p class="small">Your best score so far: ${store.testBest} of 50.</p>` : ''}
      <p class="fict">Both airports are fictional and made for this course. Three questions are FAA sample knowledge-test questions, used word for word and marked as such; the others were written for this course from the FAA sources named under each answer.</p>`);
  }
  function result() {
    env.kill(); const t = T();
    if (!t || answered() < t.order.length) { location.hash = '#test'; return; }
    const qs = t.order.map((id) => BY[id]).filter(Boolean), ok = qs.filter((q) => t.res[q.id].ok).length;
    const byCat = Object.keys(CATS).map((k) => { const l = qs.filter((q) => q.cat === k); return { k, name: CATS[k].name, n: l.length, ok: l.filter((q) => t.res[q.id].ok).length }; });
    const bySkill = Object.keys(SKILLS).map((k) => { const l = qs.filter((q) => q.skill === k); return { k, ...SKILLS[k], n: l.length, ok: l.filter((q) => t.res[q.id].ok).length, miss: l.filter((q) => !t.res[q.id].ok) }; }).filter((s) => s.n);
    bySkill.sort((a, b) => (a.ok / a.n) - (b.ok / b.n) || b.n - a.n);
    const pct = Math.round(100 * ok / qs.length);
    const missed = qs.filter((q) => !t.res[q.id].ok);
    const yours = (q) => { const r = t.res[q.id]; return q.choices && r.ch != null ? `You chose: “${esc(q.choices[r.ch][0])}”` : 'Your answer was not the right one.'; };
    const rightOf = (q) => (q.choices ? `The answer: “${esc(q.choices[q.ans][0])}”. ${esc(q.choices[q.ans][1])}` : esc(q.right || (q.spec && q.spec.right) || ''));
    const hist = (store.testHist || []).slice(-5).map((h) => `${h.ok}/${h.n}`).join(', ');
    page(`<p class="crumb"><a href="#study">‹ Section 7 activities</a></p>
      <h1>Your result: ${ok} of ${qs.length} (${pct}%)</h1>
      ${passLine('airports', ok, qs.length)}
      <div class="tgrid"><section><h2>By topic</h2><table class="kv tcat"><tr><th>Topic</th><th>Right</th></tr>${byCat.map((b) => `<tr class="${b.ok === b.n ? 'ok' : b.ok / b.n < 0.7 ? 'no' : ''}"><td>${esc(b.name)}</td><td>${b.ok} of ${b.n}</td></tr>`).join('')}</table></section>
      <section><h2>Your skills</h2><ul class="tskills">${bySkill.map((s) => `<li class="${s.ok === s.n ? 'ok' : 'no'}"><b>${esc(s.name)}</b> <span>${s.ok} of ${s.n}</span><br>${s.ok === s.n ? esc(s.good) : `${esc(s.work)} <a href="#study/${s.act}/${s.part}">Practice it in the Study ›</a>`}</li>`).join('')}</ul></section></div>
      <h2>${missed.length ? `The ${missed.length} you missed` : 'You missed none'}</h2>
      ${missed.length ? `<ol class="tmiss">${missed.map((q) => `<li><b>${esc(q.title)}</b><span class="small"> · ${esc(CATS[q.cat].name)}</span><p>${esc(q.ask || '')}</p><p class="no">${yours(q)}</p><p class="okp">${rightOf(q)}</p><p><a href="#test/review/${q.id}">Look at it again, with the evidence ›</a> · <a href="#study/${SKILLS[q.skill].act}/${SKILLS[q.skill].part}">Study: ${esc(SKILLS[q.skill].name)} ›</a></p></li>`).join('')}</ol>` : ''}
      <div class="tbtns"><a class="btn primary" href="#test/new" data-go="new">Take a new test (new order)</a><a class="btn" href="#study">All activities</a></div>
      ${hist ? `<p class="small">Your last scores: ${hist}. Best: ${store.testBest} of 50.</p>` : ''}`);
    window.__ap.result = { ok, n: qs.length, byCat, skills: bySkill.map((s) => ({ k: s.k, ok: s.ok, n: s.n, link: `#study/${s.act}/${s.part}` })), missed: missed.map((q) => q.id) };
  }

  // ---------------- running the test ----------------
  async function run() {
    if (!T() || T().done) fresh();
    for (;;) {
      const id = nextId(); if (!id) { finish(); location.hash = '#test/result'; return; }
      let ok;
      try { ok = await runQ(BY[id], 'test'); } catch (e) { if (e && e.abort) return; throw e; }
      if (!ok) return;
    }
  }
  async function review(id) {
    const q = BY[id]; if (!q) { location.hash = '#test/result'; return; }
    try { await runQ(q, 'review'); } catch (e) { if (e && e.abort) return; throw e; }
    location.hash = '#test/result';
  }
  // routes: #test (start or resume), #test/new, #test/run, #test/result, #test/review/<ID>
  function route(h) {
    if (h === 'test') return intro();
    if (h === 'test/new') { fresh(); history.replaceState(null, '', '#test/run'); env.hidePage(); return run(); }
    if (h === 'test/run') { env.hidePage(); return run(); }
    if (h === 'test/result') return result();
    const m = /^test\/review\/(AR-[A-Z]+-\d\d)$/.exec(h); if (m) { env.hidePage(); return review(m[1]); }
    return intro();
  }
  return { route, status: () => ({ answered: answered(), n: BANK.length, done: !!(T() && T().done), best: store.testBest }) };
}
