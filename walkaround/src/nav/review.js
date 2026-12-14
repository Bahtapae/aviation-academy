// Section 9, Charts and navigation: the Review. What you missed comes back later, until you get it right twice on two
// different visits. Three sources feed it:
//   the Test: every question you missed comes back as itself;
//   Study's short questions (the "quiz" on a look): a miss brings that question back;
//   Study's named mistakes (the checker of a "Try it" names them: variation the wrong way, minutes from hours, using
//   the true airspeed for time…): each brings back the Test question on the same idea (IDEAS below), so you meet the
//   idea in a fresh question. Mistakes with no question (a "Where am I?" guess far off) are listed with practice links.
// A simple two-box schedule: right moves an item up a box and to the next visit; wrong puts it back in the first box
// for the next visit; right in the top box clears it. A visit is one sitting: it starts when the page is opened in a new
// browser session (sessionStorage), so "the next visit" is really later, not the same list again a minute on.
// Store: store.data.practice.review = { s: visit number, items: { key: { box, due, m } }, cleared, done: { key: true } }
//   keys 'q:NV-08' (a Test question), 'quiz:2:fb' (a Study question, part 2, id fb).
import { esc, factsHtml, choicesHtml, shuffle, reveal, focusQuiet } from '../airspace/ui-common.js';

// a named mistake -> the idea, the Study step that teaches it, and a Test question on it (or practice, with no question)
const IDEA = {
  'var-way': ['Variation: west is best, add; east is least, subtract', 2, 'Variation', 'NV-08'], 'var-none': ['Variation is never skipped', 2, 'Variation', 'NV-08'],
  variation: ['Variation: west is best, add', 2, 'Variation', 'NV-08'], 'no-var': ['Variation is never skipped', 2, 'Variation', 'NV-08'], magnetic: ['The plotter measures from true north', 1, 'Worked example', 'NV-04'],
  'mag-as-true': ['True and magnetic are different norths', 2, 'Variation', 'NV-08'],
  'wca-side': ['Point the nose into the wind', 2, 'Wind triangle', 'NV-09'], 'wca-way': ['Point the nose into the wind', 2, 'Wind triangle', 'NV-09'], 'wca-sign': ['A correction to the left is subtracted', 2, 'Wind triangle', 'NV-09'],
  'wca-none': ['The wind correction angle goes on the true course', 2, 'Wind triangle', 'NV-09'], 'no-wca': ['The wind correction angle goes on the true course', 2, 'Wind triangle', 'NV-09'], 'wca-size': ['The size of the wind correction', 2, 'Wind triangle', 'NV-09'],
  'wind-mag': ['Forecast winds aloft are true', 2, 'Which north', 'NV-10'], 'wind-way': ['Wind is named for where it comes from', 2, 'Which north', 'NV-10'],
  'dev-way': ['Steer what the deviation card says', 2, 'Deviation', 'NV-11'], 'dev-none': ['The compass needs its deviation card', 2, 'Deviation', 'NV-11'],
  th: ['The heading ladder, in order', 2, 'Worked example', 'NV-11'], mh: ['The heading ladder, in order', 2, 'Worked example', 'NV-11'], ch: ['The heading ladder, in order', 2, 'Worked example', 'NV-11'], mc: ['The magnetic course', 2, 'Variation', 'NV-08'],
  reciprocal: ['Read the plotter’s scale for the way you fly', 1, 'Worked example', 'NV-04'], direction: ['Read the plotter’s scale for the way you fly', 1, 'Worked example', 'NV-04'], meridian: ['Measure at a meridian near the middle', 1, 'Worked example', 'NV-04'],
  parallel: ['Measure at a meridian near the middle', 1, 'Worked example', 'NV-04'], half: ['Measure the whole line', 1, 'Worked example', 'NV-04'], edge: ['The plotter’s edge on the course line', 1, 'Worked example', 'NV-04'], far: ['Measure at a meridian near the middle', 1, 'Worked example', 'NV-04'],
  sm: ['Nautical miles, not statute miles', 1, 'Scale', 'NV-04'], km: ['Nautical miles, not kilometres', 1, 'Scale', 'NV-04'],
  'tas-gs': ['Time comes from the groundspeed', 3, 'Time en route', 'NV-17'], hours: ['Hours to minutes: times 60', 3, 'Time en route', 'NV-22'], decimal: ['Hours to minutes: times 60', 3, 'Time en route', 'NV-22'],
  min: ['Hours to minutes: times 60', 3, 'Time en route', 'NV-22'], 'sec-decimal': ['Minutes and seconds are not decimals', 4, 'Worked example', 'NV-28'],
  gal: ['Fuel = fuel flow × hours', 3, 'Fuel', 'NV-18'], 'fuel-min': ['Fuel = fuel flow × hours, not minutes', 3, 'Fuel', 'NV-18'], 'gph-min': ['Fuel = fuel flow × hours, not minutes', 3, 'Fuel', 'NV-18'],
  cgal: ['Fuel = fuel flow × hours', 3, 'Fuel', 'NV-18'], tgal: ['Add up the fuel: taxi, climb, cruise', 3, 'Fuel', 'NV-18'], taxi: ['Fuel for start, taxi and runup', 3, 'Fuel', 'NV-18'],
  'climb-none': ['The climb uses more fuel', 3, 'Fuel', 'NV-18'], 'climb-twice': ['Count the climb once', 3, 'Fuel', 'NV-18'], cmin: ['Time = distance ÷ groundspeed', 3, 'Time en route', 'NV-17'], tmin: ['Add up the time: climb and cruise', 3, 'Time en route', 'NV-17'],
  'nm-deg': ['Miles off are not degrees off: the 1-in-60 idea', 4, 'Worked example', 'NV-26'], 'one-in-60': ['The 1-in-60 idea', 4, 'Worked example', 'NV-26'], 'whole-leg': ['Use the miles flown so far', 4, 'Worked example', 'NV-26'],
  'old-heading': ['Back on the line, keep a correction', 4, 'Worked example', 'NV-27'], 'keep-intercept': ['Back on the line, stop the intercept', 4, 'Worked example', 'NV-27'], hold: ['Back on the line, keep a correction', 4, 'Worked example', 'NV-27'],
  shallow: ['Intercept by more than the angle off', 4, 'Worked example', 'NV-27'], 'too-steep': ['Intercept by less than 90°', 4, 'Worked example', 'NV-27'], 'wrong-way': ['Turn toward the course', 4, 'Worked example', 'NV-27'],
  planned: ['The clock gives the real groundspeed', 4, 'Worked example', 'NV-28'], ate: ['The clock gives the real groundspeed', 4, 'Worked example', 'NV-28'], eta: ['A new groundspeed, a new ETA', 4, 'Worked example', 'NV-28'],
  'from-takeoff': ['Groundspeed between two checkpoints', 4, 'Worked example', 'NV-28'], 'wrong-dist': ['Groundspeed between two checkpoints', 4, 'Worked example', 'NV-28'], 'flight-missed-call': ['Note the time at each checkpoint', 4, 'Fly the leg', 'NV-28'],
  'vor-ident': ['Identify the VOR by its Morse code', 5, 'Identify it', 'NV-31'], 'vor-flag': ['TO and FROM', 5, 'The instrument', 'NV-32'], 'vor-needle': ['The needle shows where the course line is', 5, 'The instrument', 'NV-35'],
  'vor-heading': ['The VOR does not know your heading', 5, 'The instrument', 'NV-35'], 'vor-to-from': ['Center the needle with FROM for your radial', 6, 'VOR fix', 'NV-32'], 'vor-center': ['Center the needle before you read the radial', 6, 'VOR fix', 'NV-35'],
  'vor-wrong-way': ['Fly toward the needle', 5, 'Intercept and track', 'NV-33'], 'vor-intercept': ['Intercept, then track', 5, 'Intercept and track', 'NV-33'], 'vor-track': ['Correct for the wind on a radial', 5, 'Intercept and track', 'NV-33'], 'vor-no-wca': ['Correct for the wind on a radial', 5, 'Intercept and track', 'NV-33'],
  'gps-only': ['Keep the chart open beside the GPS', 5, 'GPS', 'NV-34'],
  where: ['Match the shapes you see to the chart', 4, 'Where am I?', null], 'where-haze': ['In haze, use the big checkpoints', 4, 'Haze day', null], 'where-vor': ['A radial and a landmark make a fix', 6, 'VOR fix', null],
};
// Part 6's checkers reuse short names for the diversion's own numbers
const IDEA6 = { tc: ['A quick course for a diversion', 6, 'Worked example', 'NV-37'], nm: ['The distance to the diversion', 6, 'Worked example', 'NV-38'], mh: ['The heading to the diversion', 6, 'Worked example', 'NV-37'],
  hours: ['Time and fuel to the diversion', 6, 'Try it, with clues', 'NV-38'], min: ['Time and fuel to the diversion', 6, 'Try it, with clues', 'NV-38'], gal: ['Time and fuel to the diversion', 6, 'Try it, with clues', 'NV-38'], 'tas-gs': ['Time and fuel to the diversion', 6, 'Try it, with clues', 'NV-38'] };
const IGNORE = new Set(['blank', 'follows', 'format', 'alt', 'gs', 'nm', 'tc']);
export const ideaOf = (part, kind) => { const i = (String(part) === '6' && IDEA6[kind]) || IDEA[kind]; return i ? { say: i[0], part: i[1], step: i[2], q: i[3] } : null; };
export const IDEA_KINDS = Object.keys(IDEA);

export function createReview(ctx) {
  const { body, live, store, BANK, PARTS } = ctx;
  const byId = new Map(BANK.map((q) => [q.id, q]));
  const R = () => { const p = (store.data.practice ||= {}); return (p.review ||= { s: 1, items: {}, cleared: 0 }); };
  // the Study questions, by part and id
  const QUIZ = new Map(); for (const P of PARTS) for (const s of P.steps) for (const q of s.quiz || []) QUIZ.set(`${P.id}:${q.id}`, { ...q, part: P.id, step: s.name });
  const strip = (h) => String(h).replace(/<[^>]+>/g, '').replace(/\[\[[a-z]+\|([^\]]+)\]\]/g, '$1').replace(/\[\[([a-z]+)\]\]/g, '$1');
  let cur = null;                                                  // { key, order, pick, checked }
  // a new sitting: what was put off "to the next visit" is due now
  try { if (!sessionStorage.getItem('aa-nav-visit')) { sessionStorage.setItem('aa-nav-visit', String(Date.now())); const r = R(); if (Object.keys(r.items).length) { r.s++; store.save(); } } } catch { /* no sessionStorage: one long visit */ }

  // ---------------------------------------------------------------- what feeds it
  function add(key, m) { const r = R(), it = r.items[key]; if (!it || (m != null && m > (it.m || 0))) { r.items[key] = { box: 0, due: r.s, m: m ?? ((it?.m || 0) + 1) }; return true; } return false; }
  function addTest(ids) { for (const id of ids) { const it = R().items['q:' + id]; add('q:' + id, (it?.m || 0) + 1); } }
  // Study's misses, read afresh each time (store.data.study[part].missed = { kind: count, 'quiz:id': count })
  function sync() {
    const extra = [];
    for (const P of PARTS) {
      const m = store.data.study?.[P.id]?.missed || {};
      for (const [k, n] of Object.entries(m)) {
        if (k.startsWith('quiz:')) { const key = `quiz:${P.id}:${k.slice(5)}`; if (QUIZ.has(`${P.id}:${k.slice(5)}`)) add(key, n); continue; }
        if (IGNORE.has(k) && !(String(P.id) === '6' && IDEA6[k])) continue;
        const i = ideaOf(P.id, k); if (!i) continue;
        if (i.q && byId.has(i.q)) add('q:' + i.q, n); else extra.push({ ...i, kind: k, n });
      }
    }
    return extra;
  }
  const dueKeys = () => { const r = R(); return Object.entries(r.items).filter(([k, it]) => it.due <= r.s && (k.startsWith('q:') ? byId.has(k.slice(2)) : QUIZ.has(k.slice(5)))).sort((a, b) => a[1].box - b[1].box || a[0].localeCompare(b[0])).map(([k]) => k); };
  const counts = () => { const r = R(), all = Object.keys(r.items).length; return { due: dueKeys().length, all, cleared: r.cleared || 0 }; };

  // ---------------------------------------------------------------- the screens
  function show() {
    const extra = sync(); store.save();
    const due = dueKeys(), r = R();
    if (cur && !R().items[cur.key] && !cur.checked) cur = null;
    if (cur && (cur.checked || due.includes(cur.key))) return card();
    if (!due.length) return home(extra);
    cur = { key: due[0], order: null, pick: null, checked: false }; card();
    void r;
  }
  function home(extra = sync()) {
    const c = counts();
    ctx.scene({ chart: { view: 'all' }, world: { pose: 'overview' }, plotter: null });
    body.innerHTML = `<div class="phead"><span class="chip">Review</span><span class="count">${c.cleared} cleared</span></div>
      <h2 tabindex="-1">${c.all ? 'Done for this visit' : 'Nothing to review yet'}</h2>
      <p class="lede">${c.all ? `${c.all} idea${c.all > 1 ? 's' : ''} you missed ${c.all > 1 ? 'are' : 'is'} waiting for your next visit (the next time you open this page in a new browser session). Each one comes back until you get it right twice, on two different visits.` : 'When you miss a question in the Test, or make a mistake in a Study “Try it”, the idea comes back here, in a fresh question, on a later visit.'}</p>
      ${extra.length ? `<h3>Also worth practising</h3><ul class="missed">${extra.map((i) => `<li><div><b>${esc(i.say)}</b></div><a class="study-link" href="${esc(ctx.stepHref(i.part, i.step))}">Part ${i.part}, ${esc(i.step)}</a>${/where|haze/.test(i.kind) ? ' <a class="study-link" href="#explore/where">Practise in Explore</a>' : ''}</li>`).join('')}</ul>` : ''}
      <div class="pfoot"><a class="btn" href="#study">Study</a><a class="btn primary" href="#test" data-primary>The Test</a></div>`;
    ctx.sheetTitle?.('Review', c.all ? `${c.all} waiting` : 'Nothing yet');
    focusQuiet(body.querySelector('h2')); ctx.top();
  }
  function itemOf(key) {
    if (key.startsWith('q:')) { const q = byId.get(key.slice(2)); return { q, choices: q.choices, answer: q.answer, ask: esc(q.ask), facts: q.facts, fig: q.fig, scene: q.scene, ev: q.ev, part: q.part, step: q.step, topic: q.topic, html: false }; }
    const z = QUIZ.get(key.slice(5)); return { choices: z.choices, answer: z.answer, ask: z.q, part: z.part, step: z.step, topic: 'From Study', html: true };
  }
  function card() {
    const it = itemOf(cur.key), r = R(), n = dueKeys().length + (cur.checked ? 1 : 0), box = r.items[cur.key]?.box ?? 0;
    if (!cur.order) { cur.order = shuffle(it.choices.length); if (it.scene) ctx.scene({ ...it.scene, chart: { ...(it.scene.chart || {}), feature: null }, plotter: null }); else ctx.scene({ chart: { view: 'all' }, world: { pose: 'overview' }, plotter: null }); }
    const right = cur.pick === it.answer, txt = (i) => (it.html ? it.choices[i][0] : esc(it.choices[i][0])), why = (i) => (it.html ? it.choices[i][1] : esc(it.choices[i][1]));
    const ch = it.html
      ? `<div class="choices-q" role="group" aria-label="Your answer">${cur.order.map((i, k) => { const cls = !cur.checked ? '' : i === it.answer ? 'right' : i === cur.pick ? 'wrong' : 'dim'; return `<button type="button" data-choice="${i}" data-k="${k}" class="${cls}" aria-pressed="${cur.pick === i}" ${cur.checked ? 'disabled' : ''}><b>${'ABCD'[k]}</b><span>${txt(i)}</span>${cur.checked && i === it.answer ? '<em>Right answer</em>' : cur.checked && i === cur.pick ? '<em>Your answer</em>' : ''}</button>`; }).join('')}</div>`
      : choicesHtml(it.q, cur.order, cur.pick, cur.checked);
    body.innerHTML = `<div class="phead"><span class="chip">Review</span><span class="count">${n} due · ${box ? 'second time' : 'first time'}</span></div>
      <div class="pmain"><span class="chip">${esc(it.topic)}</span>
      ${it.fig ? `<div class="figure"><b>${esc(it.fig.title)}</b><br><a href="${esc(it.fig.url)}" target="_blank" rel="noopener">Open the FAA figure</a> <span class="muted">About 170 MB; it opens at the page.</span></div>` : ''}${factsHtml(it.facts)}
      <h2 tabindex="-1" class="ask">${it.ask}</h2>${ch}
      ${cur.checked ? `<div class="qresult ${right ? 'is-right' : 'is-wrong'}" tabindex="-1"><p class="verdict ${right ? 'ok' : 'no'}">${right ? 'Right.' : 'Not quite.'}</p><p>${String(why(cur.pick)).replace(/^Right[.!,:]\s*/, '')}</p>
        ${right ? '' : `<p class="theanswer"><b>The right answer:</b> ${txt(it.answer)}</p>`}${it.ev?.text ? `<div class="ev"><span class="evtag">The idea</span><p>${esc(it.ev.text)}</p></div>` : ''}
        <p class="say">${right ? (box >= 1 ? 'Cleared: right on two visits.' : 'It comes back once more on your next visit.') : 'It comes back on your next visit.'}</p>
        <a class="study-link" href="${esc(ctx.stepHref(it.part, it.step))}">Review this step: Part ${esc(it.part)}, ${esc(it.step)}</a></div>` : ''}</div>
      <div class="pfoot">${cur.checked ? `<button type="button" class="primary" data-act="rnext" data-primary>${dueKeys().length ? 'Next' : 'Finish this visit'}</button>` : `<button type="button" class="primary" data-act="rcheck" data-primary ${cur.pick == null ? 'disabled' : ''}>Check</button>`}</div>`;
    ctx.sheetTitle?.('Review', `${n} due`);
  }
  function pick(i) { if (!cur || cur.checked) return; cur.pick = i; card(); focusQuiet(body.querySelector(`[data-choice="${i}"]`)); }
  function check() {
    if (!cur || cur.checked || cur.pick == null) return;
    const it = itemOf(cur.key), r = R(), x = r.items[cur.key]; cur.checked = true;
    if (x) { if (cur.pick === it.answer) { if (x.box >= 1) { delete r.items[cur.key]; r.cleared = (r.cleared || 0) + 1; } else { x.box = 1; x.due = r.s + 1; } } else { x.box = 0; x.due = r.s + 1; } }
    store.save();
    if (it.scene && it.ev) ctx.scene({ ...it.scene, chart: { ...(it.scene.chart || {}), feature: it.ev.feature ?? null, mark: it.ev.mark ?? it.scene.chart?.mark ?? null }, plotter: null });
    live.textContent = cur.pick === it.answer ? 'Right.' : 'Not quite.';
    card(); focusQuiet(body.querySelector('[data-primary]')); reveal(body.querySelector('.qresult'));
  }
  function nextCard() {
    const due = dueKeys(); cur = null;
    if (!due.length) { store.save(); home(); live.textContent = 'Done for this visit.'; return; }
    cur = { key: due[0], order: null, pick: null, checked: false }; card(); focusQuiet(body.querySelector('h2'));
  }
  body.addEventListener('click', (e) => {
    if (ctx.mode() !== 'review') return;
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.choice != null) return pick(+b.dataset.choice);
    if (b.dataset.act === 'rcheck') check(); else if (b.dataset.act === 'rnext') nextCard();
  });
  function key(e) {
    if (!cur) return false;
    const k = e.key.toLowerCase(), pos = ['1', '2', '3'].indexOf(k) >= 0 ? +k - 1 : ['a', 'b', 'c'].indexOf(k);
    if (pos >= 0 && !cur.checked) { const b = body.querySelector(`.choices-q button[data-k="${pos}"]`); if (b) { pick(+b.dataset.choice); return true; } }
    if (e.key === 'Enter') { const b = body.querySelector('[data-primary]'); if (b && !b.disabled) { b.click(); return true; } }
    return false;
  }
  const state = () => { const r = R(); return { s: r.s, items: JSON.parse(JSON.stringify(r.items)), cleared: r.cleared || 0, due: dueKeys(), cur: cur ? { ...cur, answer: itemOf(cur.key).answer } : null }; };
  return { show, addTest, sync, counts, key, state, answer: (i) => { pick(i); check(); }, next: nextCard, strip };
}
