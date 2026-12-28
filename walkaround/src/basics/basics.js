// Section 2, Airplane Basics: Study and Test on the Cessna itself. Both use the same parts (./parts.js). Each time a
// student starts either mode, the parts are shuffled into a new order, and every part comes up once before any repeats.
// For each part the camera moves to a clear view of it and outlines only its shape; the panel sits beside it.
//   Study: what it is, how to recognize it, what it does, what a pilot needs to know, with a demonstration where
//          movement explains it (a small outside view shows what moves while you work a control inside).
//   Test:  one question per part. Every printed label on the airplane is hidden and the part is not named until the
//          student answers; then the answer, a short explanation and the part's name appear, with one Next button.
// Both pick up where the student left off: Study continues with the parts not studied yet (the ones already studied
// sit behind it, so Previous reaches them), and a Test left part-way is kept, in the same order, until it is finished
// or the student starts a new one.
// After a test, "Study the N you missed" goes over just those parts, then offers a short test on them (which never
// changes the best score). The start remembers the parts the last test missed.
import { PARTS, CATEGORIES, SRC } from './parts.js';
import { passLine } from '../passline.js';
import * as Q from '../../../assets/ready/qcard.js';
import * as TF from '../../../assets/ready/testfacts.js';
import { marker } from '../mistakes.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const KEY = 'aviation-academy-basics-v1';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const save = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };

const mark = marker('basics', PARTS, (p) => ({ q: `${p.q.text} (Highlighted: ${p.name}.)`, c: p.q.choices, a: p.q.answer, why: p.q.why, src: sourcesHTML(p), go: `basics/#part-${p.id}`, pic: true }));
export function sourcesHTML(card) {
  const parts = card.src.map(({ key, where }) => { const [label, url] = SRC[key]; return url ? `<a href="${url}" target="_blank" rel="noopener">${esc(label)}</a>, ${esc(where)}` : `${esc(label)}, ${esc(where)}`; });
  return `<p class="src">Sources: ${parts.join('; ')}. ACS ${esc(card.acs)}.</p>`;
}
export function studyHTML(card) {
  const rule = card.rule ? `<div class="rule"><h3>The rule</h3><p>${esc(card.rule.text)} <a href="${SRC[card.rule.key][1]}" target="_blank" rel="noopener">${esc(SRC[card.rule.key][0].split(',')[0])}${esc(card.rule.where)}</a></p></div>` : '';
  return `<h3>How to recognize it</h3><p>${esc(card.recognize)}</p><h3>What it does</h3><p>${esc(card.does)}</p>
    <div class="know"><h3>What a pilot needs to know</h3><p>${esc(card.know)}</p></div>${rule}${sourcesHTML(card)}`;
}
// a new random order; with `notFirst`, that part is kept off the front so a new round never repeats the last part
export function shuffled(list, notFirst = null) {
  const a = list.slice();
  for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; }
  if (notFirst && a.length > 1 && a[0] === notFirst) { const j = 1 + Math.floor(Math.random() * (a.length - 1)); [a[0], a[j]] = [a[j], a[0]]; }
  return a;
}

export function createBasics(ctx) {
  const { np, goView, highlight, setLabels, showPanel, closePanel, setPip, home, locate } = ctx;
  const N = PARTS.length;
  let mode = null, deck = [], i = 0, round = 0, wrapped = false, score = { right: 0, asked: 0, missed: [] }, answer = null, order = [], seq = 0, arrivedAt = -1;
  let only = null;   // a review: just these part ids (the ones a test missed)
  const touched = new Map(), hidden = [];
  const store = load(); store.studied ||= [];
  const byId = new Map(PARTS.map((p) => [p.id, p]));
  const studiedSet = () => new Set(store.studied.filter((id) => byId.has(id)));
  // a test left part-way: its order, how many questions were answered, and the score so far. Only kept while it still
  // matches today's parts exactly.
  const paused = () => { const r = store.run; return r && Array.isArray(r.ids) && r.ids.length === N && new Set(r.ids).size === N && r.ids.every((id) => byId.has(id)) && r.done > 0 && r.score ? r : null; };
  const keepRun = () => { store.run = { ids: deck.map((d) => d.id), done: score.asked, score: { right: score.right, asked: score.asked, missed: [...score.missed] } }; save(store); };
  const dropRun = () => { if (store.run) { delete store.run; save(store); } };

  // ---- the two choices, beside the airplane ----
  const startEl = document.createElement('section');
  startEl.id = 'bstart'; startEl.className = 'placard'; startEl.setAttribute('aria-labelledby', 'bs-h');
  startEl.innerHTML = `<figure class="app-cover" style="--sky:#8CCBF2;--sky-d:#1F4E70"><img src="../assets/home/sec-basics-s.webp" srcset="../assets/home/sec-basics-s.webp 560w, ../assets/home/sec-basics.webp 1120w" sizes="430px" width="560" height="350" alt=""></figure>
    <span class="app-kick">Section 2</span><h2 id="bs-h">Airplane Basics</h2>
    <p>The ${N} parts of the Cessna 172S a private pilot needs to know: the airframe and flight controls, landing gear and brakes, engine and propeller, fuel and electrical systems, the instruments and the cockpit controls. Each one shown on the airplane itself, in a new order every time.</p>
    <div class="choices"><button type="button" class="primary" data-mode="study">Study<small>Learn each part</small></button><button type="button" data-mode="test">Test<small>${TF.line('basics')}</small></button></div>
    <p class="where" hidden></p>
    <p class="best" hidden></p>`;
  document.body.appendChild(startEl); Q.keys();
  startEl.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => start(b.dataset.mode)));
  startEl.addEventListener('click', (e) => { if (e.target.closest('[data-newtest]')) start('test', true); else if (e.target.closest('[data-review]')) start('study', false, missedIds()); });
  const missedIds = () => (Array.isArray(store.missed) ? store.missed.filter((id) => byId.has(id)) : []);
  // what the two choices do for this student: continue Study, resume a paused test, the best score so far
  function placard() {
    const k = studiedSet().size, r = paused();
    startEl.querySelector('[data-mode=study] small').textContent = k > 0 && k < N ? `Continue: ${N - k} parts to go` : k >= N ? 'Go round again' : 'Learn each part';
    startEl.querySelector('[data-mode=test] small').textContent = r ? (r.done >= N ? 'See your result' : `Resume at question ${r.done + 1}`) : TF.line('basics');
    const lines = [];
    if (k) lines.push(k < N ? `You have studied ${k} of ${N} parts. Study continues with the ones you have not seen yet.` : `You have studied all ${N} parts. Study goes round again, in a new order.`);
    if (r) lines.push(`Your test is paused after ${r.done} of ${N} questions (${r.score.right} right so far). <button type="button" class="link" data-newtest>Start a new test instead</button>`);
    const miss = missedIds();
    if (!r && miss.length) lines.push(`Your last test missed ${miss.length} part${miss.length === 1 ? '' : 's'}. <button type="button" class="link" data-review>Study just ${miss.length === 1 ? 'that one' : 'those'}</button>`);
    const w = startEl.querySelector('.where'); w.hidden = !lines.length; w.innerHTML = lines.join(' ');
    const b = startEl.querySelector('.best'); b.hidden = !store.best; b.textContent = store.best ? `Best test so far: ${store.best.right} of ${store.best.of}` : '';
  }
  placard();
  // links from the course: basics/#study and basics/#test open that right away (a paused test goes on)
  const want = { '#study': 'study', '#test': 'test' }[location.hash]; if (want) setTimeout(() => start(want));
  { const one = location.hash.match(/^#part-(.+)$/)?.[1]; if (byId.has(one)) setTimeout(() => start('study', false, [one])); }   // one part, from the list of mistakes

  // model state a card changes (a demonstration, an open door, the cowling off) is put back when the card is left
  function touch(props) { for (const k of Object.keys(props)) if (!touched.has(k)) touched.set(k, np.T[k]); for (const [k, v] of Object.entries(props)) np.set(k, v); }
  function restore() { for (const [k, v] of touched) np.set(k, v); touched.clear(); for (const n of hidden) n.visible = true; hidden.length = 0; setPip(null); }

  function start(m, fresh = false, sub = null) {
    restore(); mode = m; round = 0; wrapped = false; score = { right: 0, asked: 0, missed: [] }; deck = shuffled(PARTS); i = 0;
    only = sub ? [...new Set(sub)].filter((id) => byId.has(id)) : null; if (only && !only.length) only = null;
    const r = m === 'test' && !fresh && !only ? paused() : null;
    if (only) deck = shuffled(only.map((id) => byId.get(id)));   // a review leaves the saved test and Study's place alone
    else if (r) { deck = r.ids.map((id) => byId.get(id)); score = { right: r.score.right, asked: r.done, missed: [...(r.score.missed || [])] }; i = Math.min(r.done, N - 1); }
    else if (m === 'test') dropRun();
    else {
      // Study: the parts already studied first (shuffled), then the rest (shuffled); start at the first one not studied
      const seen = studiedSet();
      if (seen.size > 0 && seen.size < N) { deck = [...shuffled(PARTS.filter((p) => seen.has(p.id))), ...shuffled(PARTS.filter((p) => !seen.has(p.id)))]; i = seen.size; }
    }
    startEl.hidden = true;
    if (r && r.done >= N) { results(); return; }   // every question answered, but the student left before the result
    show();
  }
  function show() {
    restore();
    const card = deck[i]; answer = null; arrivedAt = -1;
    if (card.setup) touch(card.setup);
    for (const name of [...(card.hideNodes || []), ...(mode === 'test' ? card.hideTest || [] : [])]) { const o = np.byName(name); if (o) { o.visible = false; hidden.push(o); } }
    setLabels(mode !== 'test');
    highlight(card.nodes, !!card.xray);
    const my = ++seq;
    goView({ ...card.view, shutDoor: true }, () => { if (my !== seq) return; arrivedAt = i; if (mode === 'study' && card.pip) setPip(card.pip); });
    if (mode === 'test') order = shuffled([0, 1, 2, 3]);
    if (mode === 'study' && !store.studied.includes(card.id)) { store.studied.push(card.id); save(store); }
    render(true);
  }
  function head(card) {
    const other = mode === 'study' ? 'test' : 'study', L = deck.length, what = only ? (mode === 'study' ? 'Review' : 'Review test') : mode === 'study' ? 'Study' : 'Test';
    return `<div class="bhead"><span class="bprog">${what} · ${i + 1} of ${L}${mode === 'test' ? ` · ${score.right} right` : ''}</span><span class="bbtns"><button type="button" data-sw="${other}">Switch to ${other === 'test' ? 'Test' : 'Study'}</button><button type="button" data-exit>${mode === 'test' ? 'Pause' : 'Exit'}</button></span></div>
      <div class="meter" aria-hidden="true"><i style="width:${((i + 1) / L) * 100}%"></i></div>
      ${wrapped && i === 0 ? `<p class="wrap-note">You have been through all ${N} parts. Here they are again, in a new order.</p>` : ''}`;
  }
  function render(focus) {
    const card = deck[i];
    let html = mode === 'study' ? head(card) : '';
    if (mode === 'study') {
      const demo = card.demo ? `<div class="demo"><p>${card.pip ? 'Try it. The small window shows what moves outside.' : 'Try it on the airplane:'}</p>${card.demo.map(([label], k) => `<button type="button" data-demo="${k}">${esc(label)}</button>`).join('')}</div>` : '';
      // where it is on the airplane, seen from above, with where you stand (drawn by the scene: locate())
      const where = locate ? `<figure class="locmap"><canvas role="img" aria-label="The airplane seen from above, nose up: ${esc(card.name.toLowerCase())} marked in orange, where you are looking from in blue"></canvas><figcaption><b>Seen from above</b><span><i class="lk p"></i>this part</span><span><i class="lk y"></i>you</span></figcaption></figure>` : '';
      html += `<header class="phead"><div><p class="eyebrow">${esc(CATEGORIES[card.cat])}</p><h2 id="ptitle" tabindex="-1">${esc(card.name)}</h2></div></header>${where}${studyHTML(card)}${demo}
        <div class="bnext"><button type="button" data-prev ${i === 0 ? 'disabled' : ''}>Previous</button><button type="button" class="primary" data-next>Next part</button></div>`;
    } else {
      const q = card.q, done = answer !== null, ok = answer === q.answer;
      html = `<div class="qc" ${done ? 'data-done' : ''}>${Q.top({ n: i + 1, of: deck.length, done: score.asked, facts: TF.first('basics', deck.length), stop: 'data-exit', extra: '<button type="button" data-sw="study">Study</button>' })}
        ${wrapped && i === 0 ? `<p class="wrap-note">You have been through all ${N} parts. Here they are again, in a new order.</p>` : ''}
        ${Q.ask(q.text, { id: 'ptitle' })}${Q.todo('Look at the part that is lit up. Then pick one answer.')}
        ${Q.answers(order.map((c) => ({ t: q.choices[c], k: c, right: c === q.answer })), { at: 'data-c', picked: answer, done, label: 'ptitle' })}
        <div id="bres" aria-live="polite">${done ? Q.result({ ok, letter: Q.LETTERS[order.indexOf(q.answer)], why: esc(q.why), more: `<p class="qc-part">The part: <b>${esc(card.name)}</b> (${esc(CATEGORIES[card.cat].toLowerCase())})</p>` }) + sourcesHTML(card) : ''}</div>
        ${Q.foot(done ? Q.button(i + 1 === deck.length ? Q.WORDS.last : Q.WORDS.next, 'data-next') : '')}</div>`;
    }
    const p = showPanel(html, 'basics'); p.classList.toggle('qc-panel', mode === 'test');
    locate?.(mode === 'study' ? p.querySelector('.locmap canvas') : null, card.nodes, card.mapAt);
    p.querySelectorAll('[data-demo]').forEach((b) => b.addEventListener('click', () => { touch(card.demo[+b.dataset.demo][1]); ctx.sounds.detent(); }));
    p.querySelector('[data-next]')?.addEventListener('click', next);
    p.querySelector('[data-prev]')?.addEventListener('click', prev);
    p.querySelector('[data-exit]').addEventListener('click', exit);
    p.querySelector('[data-sw]').addEventListener('click', (e) => start(e.currentTarget.dataset.sw, false, only));
    p.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => choose(+b.dataset.c)));
    if (focus === true) p.querySelector('#ptitle')?.focus({ preventScroll: true });
    if (focus === 'next') { p.querySelector('[data-next]')?.focus({ preventScroll: true }); Q.reveal(p); }
  }
  function choose(c) {
    if (mode !== 'test' || answer !== null) return;
    const card = deck[i]; answer = c; score.asked++;
    mark(c === card.q.answer, card);
    if (c === card.q.answer) score.right++; else score.missed.push(card.id);
    if (!only) keepRun();
    for (const o of hidden) if ((card.hideTest || []).includes(o.name)) o.visible = true;
    setLabels(true);
    render('next');
  }
  function next() {
    if (mode === 'test' && i + 1 === deck.length && !wrapped) return results();
    if (only && i + 1 >= deck.length) return reviewDone();
    if (i + 1 >= N) { const last = deck[N - 1]; deck = shuffled(PARTS, last); i = 0; round++; wrapped = true; if (mode === 'test') score = { right: 0, asked: 0, missed: [] }; }
    else i++;
    show();
  }
  function prev() { if (mode === 'study' && i > 0) { i--; show(); } }
  const plain = (html, k) => { const p = showPanel(html, k); p.classList.remove('qc-panel'); return p; };
  function results() {
    restore(); highlight(null); setLabels(true); seq++;
    const L = deck.length, full = !only, ids = [...score.missed];
    if (full) { store.best = store.best && store.best.right >= score.right ? store.best : { right: score.right, of: N }; delete store.run; }
    store.missed = ids; save(store);   // the start offers these for review until the next test
    const missed = ids.map((id) => byId.get(id)), n = missed.length;
    const p = plain(`<div class="bhead"><span class="bprog">${full ? 'Test complete' : 'Review test complete'}</span><span class="bbtns"><button type="button" data-exit>Exit</button></span></div>
      <h2 id="ptitle" tabindex="-1">${score.right} of ${L} right</h2>
      <p class="lede">${!n ? (full ? 'Every part, right first time.' : `All ${L} right this time.`) : `Parts to go over again: ${missed.map((m) => esc(m.name)).join(', ')}.`}</p>
      ${full ? passLine('basics', score.right, L) : '<p class="src">A review test does not change your best score.</p>'}
      <div class="bnext">${n ? `<button type="button" class="primary" data-review>Study the ${n === 1 ? 'one' : n} you missed</button><button type="button" data-sw="test">${full ? 'Test again, new order' : 'Take the full test'}</button>` : `<button type="button" data-sw="study">Study</button><button type="button" class="primary" data-sw="test">${full ? 'Test again, new order' : 'Take the full test'}</button>`}</div>`, 'basics');
    p.querySelector('[data-exit]').addEventListener('click', exit);
    p.querySelector('[data-review]')?.addEventListener('click', () => start('study', false, ids));
    p.querySelectorAll('[data-sw]').forEach((b) => b.addEventListener('click', () => start(b.dataset.sw)));
    p.querySelector('#ptitle').focus({ preventScroll: true });
    wrapped = true;
  }
  // the end of a review: offer a short test on the same parts
  function reviewDone() {
    restore(); highlight(null); setLabels(true); seq++;
    const ids = deck.map((d) => d.id), n = ids.length;
    const p = plain(`<div class="bhead"><span class="bprog">Review done</span><span class="bbtns"><button type="button" data-exit>Exit</button></span></div>
      <h2 id="ptitle" tabindex="-1">You have gone over ${n === 1 ? 'the part' : `all ${n} parts`} you missed</h2>
      <p class="lede">Now test yourself on ${n === 1 ? 'it' : `just these ${n}, in a new order`}. A review test does not change your best score.</p>
      <div class="bnext"><button type="button" data-sw="study">Study all parts</button><button type="button" class="primary" data-retest>Test ${n === 1 ? 'it' : `these ${n}`}</button></div>`, 'basics');
    p.querySelector('[data-exit]').addEventListener('click', exit);
    p.querySelector('[data-sw]').addEventListener('click', () => start('study'));
    p.querySelector('[data-retest]').addEventListener('click', () => start('test', true, ids));
    p.querySelector('#ptitle').focus({ preventScroll: true });
  }
  function exit() {
    restore(); seq++; mode = null; setLabels(true); highlight(null); closePanel(); startEl.hidden = false; home();
    placard();
    startEl.querySelector('[data-mode=study]').focus({ preventScroll: true });
  }

  return {
    locked: () => true,          // the airplane is not clickable here: the panel leads
    hideNames: () => true,       // and nothing names a part under the pointer
    active: () => mode !== null,
    step() {},
    // for the automated checks
    get state() { const card = deck[i]; return { mode, i, round, ids: deck.map((d) => d.id), card: card?.id, answer, score: { ...score }, arrived: arrivedAt === i, settled: !card || [...touched.keys()].every((k) => Math.abs(np.P[k] - np.T[k]) < 0.02) }; },
    start, next, prev, choose, exit,
  };
}
