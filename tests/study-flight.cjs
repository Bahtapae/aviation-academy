// Study for This Flight, then the flight it prepares, the way a student would do it in one sitting.
// 1. Study: the list is in flight order and ends with Start Guided Flight; every card says where it is used, teaches
//    its words with a source, has a picture and a practice task that works; definitions open beside the word.
// 2. Start Guided Flight from the last card, and fly that flight. At every card and caption, every underlined word is
//    recorded and traced back: the card that teaches it must come no later in Study than the card that prepares that
//    moment of the flight. Words are opened mid-decision (the choice already made survives, and the clock holds),
//    a definition's "Study card" goes to Study and back without losing the place, and missed decisions offer
//    "Review this concept", which opens the exact card that prepared them and marks it for review.
// Run: node tests/study-flight.cjs   (software WebGL: allow about 30 minutes)
const { open } = require('./guided-lib.cjs');
const path = require('path');
(async () => {
  const W = path.join(__dirname, '../walkaround/src/judgment/');
  const { CARDS } = await import(W + 'cards.js'), { GLOSSARY } = await import(W + 'terms.js');
  const IDX = new Map(CARDS.map((c, i) => [c.id, i])), TITLE = new Map(CARDS.map((c) => [c.id, c.title]));
  const fonts = process.env.PJR_FONTS ? require(process.env.PJR_FONTS) : null;
  const { b, p, errs, shot, ready, pick, readTabs, answer, fly, board, state } = await open({ fonts });
  const res = [], ok = (c, m) => { res.push((c ? 'PASS ' : 'FAIL ') + m); console.log((c ? 'PASS ' : 'FAIL ') + m); };
  const txt = (sel) => p.locator(sel).first().textContent();

  // ================= 1. Study for This Flight =================
  await p.waitForSelector('#jgo-study');
  const start = await p.evaluate(() => { const a = document.querySelector('#jgo-study'), f = document.querySelector('#jgo-fly'), ra = a.getBoundingClientRect(), rf = f.getBoundingClientRect(); return { a: a.textContent, f: f.textContent, row: Math.abs(ra.top - rf.top) < 4 && ra.left < rf.left }; });
  ok(start.a === 'Study for This Flight' && start.f === 'Start Guided Flight' && start.row, 'the start screen offers “Study for This Flight” directly beside “Start Guided Flight”');
  await p.click('#jgo-study'); await p.waitForSelector('#jstudy .jhome');
  const home = await p.evaluate(() => ({ h1: document.querySelector('#jstudy h1').textContent, titles: [...document.querySelectorAll('#jstudy .jtimeline button b')].map((e) => e.textContent), phases: [...document.querySelectorAll('#jstudy .jph h2')].map((e) => e.textContent), last: document.querySelector('#jstudy .jend #jfly')?.textContent, foot: document.querySelector('#jstudy .jfoot').textContent }));
  ok(home.h1 === 'Study for This Flight', 'the page is labelled “Study for This Flight”');
  ok(JSON.stringify(home.titles) === JSON.stringify(CARDS.map((c) => c.title)) && home.phases.join(',') === 'Preflight,Taxi,Takeoff,In flight,Approach,Landing', `the ${CARDS.length} topics are listed in flight order, grouped by the same phases the flight shows`);
  ok(home.last === 'Start Guided Flight', 'the list ends with Start Guided Flight');
  ok(/same each time/.test(home.foot), 'it says the flight is the same each time, so the briefing matches it');
  await shot('sf-01-study-list');

  await p.click('#jstudy .jnext .jbtn');
  for (const [i, c] of CARDS.entries()) {
    await p.waitForSelector(`#jstudy .jcard[data-card=${c.id}]`);
    const info = await p.evaluate(() => { const r = document.querySelector('#jstudy'); return {
      h1: r.querySelector('h1').textContent, where: r.querySelector('.jwhere').textContent, fig: [...r.querySelector('.jfig').children].some((e) => e.tagName !== 'FIGCAPTION' && e.getBoundingClientRect().height > 60),
      terms: [...r.querySelectorAll('dl.jterms > div')].map((d) => ({ id: d.id.replace('term-', ''), def: d.querySelector('dd p').textContent, ex: d.querySelector('.ex').textContent, src: d.querySelector('.src a')?.href || d.querySelector('.src').textContent })),
      src: r.querySelector('.jsrc a')?.textContent, srcHref: r.querySelector('.jsrc a')?.href, deep: r.querySelectorAll('details.jdeep a').length, rem: r.querySelectorAll('.jrem li').length, strip: r.querySelector('.jstrip li.now')?.textContent }; });
    const termsOk = info.terms.length === c.terms.length && info.terms.every((t) => t.def.length > 20 && /^In this flight:/.test(t.ex) && (/faa\.gov|ecfr\.gov|faasafety\.gov/.test(t.src) || t.src === 'Plain-language definition'));
    const parts = { title: info.h1 === c.title, where: /^Where you will use this:/.test(info.where), picture: info.fig, words: termsOk, source: info.src === 'Read the source' && /faa\.gov|ecfr\.gov/.test(info.srcHref), deeper: info.deep >= 1, remember: info.rem === 3 };
    if (!Object.values(parts).every(Boolean)) console.log('   missing:', Object.keys(parts).filter((k) => !parts[k]).join(', '), info.srcHref || '');
    ok(Object.values(parts).every(Boolean),
      `card ${i + 1} “${c.title}”: where it is used, ${info.terms.length} words each with an example from the flight and a source, a picture, what to remember, Read the source, and more from the FAA one click deeper`);
    // the practice: a wrong choice first where there is one, then the right one
    const t = c.task; let fb = '';
    if (t.type === 'find') {
      const miss = await p.evaluate(() => { const sh = document.querySelector('#jstudy .jshot.findable'), r = sh.getBoundingClientRect(); sh.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + 4, clientY: r.top + 4 })); return document.querySelector('#jfb').textContent; });
      fb = await p.evaluate((n) => { const sh = document.querySelector('#jstudy .jshot.findable'), q = sh.querySelector(`.jcue[data-cue="${n}"]`).getBoundingClientRect(); sh.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: q.left + q.width / 2, clientY: q.top + q.height / 2 })); return { fb: document.querySelector('#jfb').textContent, found: sh.querySelector(`.jcue[data-cue="${n}"]`).classList.contains('found') }; }, t.target);
      ok(/^Not this one/.test(miss) && /^Yes\./.test(fb.fb) && fb.found, `  its photo task: a tap in the wrong place is answered, the right place is found and outlined`);
    } else if (t.type === 'multi') {
      const okIdx = t.options.map((o, n) => (o.ok ? n : -1)).filter((n) => n >= 0);
      for (const n of okIdx) await pick(`#jstudy [data-m="${n}"]`);
      await p.click('#jmcheck'); fb = await txt('#jfb'); ok(/^Yes\./.test(fb), `  its practice: choosing the ${okIdx.length} right parts is confirmed`);
    } else {
      const right = t.options.findIndex((o) => o.ok), wrong = t.options.findIndex((o) => !o.ok);
      const sel = (n) => (t.type === 'zone' ? `#jstudy .jfig [data-pick="${n}"], #jstudy #jtask [data-k="${n}"]` : `#jstudy #jtask [data-k="${n}"]`);
      await pick(p.locator(sel(wrong)).first()); const no = await txt('#jfb');
      await pick(p.locator(sel(right)).first()); fb = await txt('#jfb');
      if (!(/^Not this one/.test(no) && /^Yes\./.test(fb))) console.log('   feedback:', JSON.stringify([no, fb]).slice(0, 300));
      ok(/^Not this one/.test(no) && /^Yes\./.test(fb), `  ${c.title}, practice: a wrong choice is explained, the right one confirmed`);
    }
    if (c.id === 'briefing') {
      // a definition in Study: beside the word, the same short definition as the word list, no "Study card" inside Study
      const term = p.locator('#jstudy .jidea .jterm[data-term=briefing]'); await term.click();
      const d = await p.evaluate(() => { const e = document.querySelector('#jstudy .jdef'), t = document.querySelector('#jstudy .jterm[aria-expanded=true]'), r = e.getBoundingClientRect(), tr = t.getBoundingClientRect(); return { def: e.querySelector('.jdd').textContent, gap: r.top - tr.bottom, study: !!e.querySelector('.jdstudy'), list: document.querySelector('#term-briefing dd p').textContent }; });
      ok(d.def === d.list && d.gap >= 0 && d.gap < 30 && !d.study, '  a tapped word opens its definition right under it, the same text as the word list');
      await shot('sf-02-study-definition'); await p.keyboard.press('Escape'); ok(await p.locator('#jstudy .jdef').count() === 0, '  Escape closes it');
    }
    if (c.id === 'storms') { await p.click('#jstudy [data-reveal="1"]'); ok(await p.evaluate(() => document.querySelector('#jstudy .jshot').classList.contains('revealed')), '  the cockpit photo’s labels can be revealed'); await shot('sf-03-study-cockpit-cue'); }
    if (i < CARDS.length - 1) { ok((await txt('#jnextc')) === 'Next: ' + CARDS[i + 1].title, `  the card ends with the next card in the flight: ${CARDS[i + 1].title}`); await p.click('#jnextc'); }
  }
  ok((await txt('#jstudy .jnav .primary')) === 'Start Guided Flight', 'the last card ends with Start Guided Flight');
  const prog = await p.evaluate(() => JSON.parse(localStorage.getItem('aviation-academy-pjr-v3')));
  ok(CARDS.every((c) => prog.cards[c.id]?.done), 'every card is marked done after its practice');

  if (process.env.STUDY_ONLY) { const f = res.filter((r) => r.startsWith('FAIL')).length; console.log(`\n${res.length - f} passed, ${f} failed`, errs); await b.close(); process.exit(f ? 1 : 0); }
  // ================= 2. the flight Study prepared =================
  await ready();
  // record every underlined word that appears in the flight card and the caption bar, with where the flight is
  await p.evaluate(() => {
    window.__seen = []; const rec = (where) => { const r = __flight.runner, a = r.st.active; const el = where === 'card' ? document.querySelector('#fcard') : document.querySelector('#fbrief');
      for (const t of el.querySelectorAll('.jterm[data-term]')) __seen.push({ where, k: t.dataset.term, cp: a ? a.id : null, t: r.t, done: document.body.classList.contains('done') }); };
    new MutationObserver(() => rec('card')).observe(document.querySelector('#fcard'), { childList: true, subtree: true });
    new MutationObserver(() => rec('caption')).observe(document.querySelector('#fbrief'), { childList: true, subtree: true, characterData: true });
    new MutationObserver(() => { for (const t of document.querySelectorAll('#fend .jterm[data-term]')) __seen.push({ where: 'debrief', k: t.dataset.term, cp: 'debrief' }); }).observe(document.querySelector('#fend'), { childList: true, subtree: true });
  });
  await p.click('#jstudy .jnav .primary'); await p.waitForSelector('#fcard:not([hidden]) [role=tab]');
  ok(!(await p.locator('#jstudy').isVisible()) && /The lunch flight/.test(await txt('#fcard h2')), 'Start Guided Flight launches the flight Study described: Maya’s lunch flight');
  const CP = await p.evaluate(() => __flight.lesson.checkpoints.map((c) => ({ id: c.id, topic: c.topic, at: typeof c.at === 'string' && c.at.startsWith('preflight.') ? null : __flight.flight.resolve(c.at) })));
  const held = async (what) => { const a = await state(); await p.waitForTimeout(1500); const z = await state(); ok(a.paused && z.t === a.t, `${what}: the clock holds`); };

  // ---------- before departure: a word mid-decision, a missed line, Review this concept ----------
  for (const t of await p.locator('#fcard [role=tab]').all()) await t.click();
  await p.locator('#fcard [role=tab]').first().click();
  const t0 = (await state()).t; await p.locator('#sp-wx .jterm[data-term=ceiling]').first().click();
  let d = await p.evaluate(() => { const e = document.querySelector('#fcard .jdef'), t = document.querySelector('#fcard .jterm[aria-expanded=true]'); if (!e) return null; const r = e.getBoundingClientRect(), tr = t.getBoundingClientRect(), c = document.querySelector('#fcard').getBoundingClientRect(); return { def: e.querySelector('.jdd').textContent, gap: r.top - tr.bottom, inside: r.left >= c.left - 1 && r.right <= c.right + 1, study: e.querySelector('.jdstudy')?.textContent, tab: document.querySelector('#fcard [role=tab][aria-selected=true]').textContent }; });
  ok(d && d.def === GLOSSARY.ceiling.def && d.gap >= 0 && d.gap < 30 && d.inside, 'in the flight, a word in the weather briefing opens the same definition right beside it');
  ok(d && d.study === 'Study card: ' + TITLE.get('briefing') && d.tab === 'Weather briefing', 'the definition names its study card, and the briefing stays on the same tab');
  await shot('sf-04-flight-definition');
  await p.keyboard.press('Escape'); ok(await p.evaluate(() => !document.querySelector('#fcard .jdef') && document.activeElement.dataset.term === 'ceiling') && (await state()).t === t0, 'Escape returns to the word; the clock did not move');
  await p.click('#fcard #snext');
  await pick(p.locator('#sp-wx .jhot').nth(0)); ok(/Review this concept: Personal minimums/.test(await txt('#fcard .sreview')), 'a missed briefing line offers “Review this concept: Personal minimums”');
  await p.click('#fcard .sreview'); await p.waitForSelector('#jstudy .jcard[data-card=minimums]');
  ok((await txt('#jstudy h1')) === TITLE.get('minimums') && (await txt('#jret')) === 'Back to the flight', 'it opens that exact card, with Back to the flight'); await shot('sf-05-review-from-flight');
  await p.click('#jret'); ok(await p.locator('#sp-wx .jhot').nth(2).isEnabled() && /Review this concept/.test(await txt('#fcard .sreview')), 'back in the cockpit, the same step is waiting');
  await pick(p.locator('#sp-wx .jhot').nth(2)); await p.click('#snext'); await pick(p.locator('#sp-msg .jhot').nth(1)); await p.click('#snext');
  await pick('[data-plan=revised]'); await p.click('#sgo');
  await p.click('#fsample', { timeout: 120000 }); await p.waitForFunction(() => { const c = __c172; if (c.move) c.setT(1); return __flight.runner.st.paused; }, null, { timeout: 240000, polling: 200 });
  ok((await state()).active === 'fuel-sample', 'the fuel sample card');
  await answer(true); ok((await txt('#fstudy')) === 'Review this concept: ' + TITLE.get('fuel') && await p.locator('#fstudy.review').count() === 1, 'a missed question offers “Review this concept: The fuel sample”');
  await p.click('#fstudy'); await p.waitForSelector('#jstudy .jcard[data-card=fuel]'); ok((await txt('#jstudy h1')) === TITLE.get('fuel'), 'which opens the fuel card'); await p.click('#jret');
  ok(await p.locator('#fcard #fgo').isVisible(), 'and returns to the same explanation'); await p.click('#fcard #fgo');
  await board();

  // ---------- taxi: a word in the caption bar while the airplane moves ----------
  ok((await fly()) === 'passenger-brief', 'engine start: the passenger briefing'); await answer(); ok((await txt('#fstudy')) === 'Study card: ' + TITLE.get('passenger'), 'a right answer offers its study card by name'); await p.click('#fcard #fgo');
  await p.evaluate(() => { __flight.F.rate = 3; }); await p.waitForSelector('#fbrief .jterm', { timeout: 600000 }); await p.evaluate(() => { __flight.F.rate = 1; });
  const ct = p.locator('#fbrief .jterm').first(), ck = await ct.getAttribute('data-term'); await ct.click();
  d = await p.evaluate(() => { const e = document.querySelector('#fbrief .jdef'), t = document.querySelector('#fbrief .jterm[aria-expanded=true]'); if (!e) return null; const r = e.getBoundingClientRect(), tr = t.getBoundingClientRect(); return { above: r.bottom <= tr.top + 1, inView: r.top >= 0 && r.left >= 0 && r.right <= innerWidth }; });
  const c1 = (await state()).t; await p.waitForTimeout(2000); const c2 = (await state()).t;
  ok(d && d.above && d.inView && c1 === c2, `a word in a taxi caption (${GLOSSARY[ck].label}) opens above the caption bar, and the airplane waits while it is open`);
  await shot('sf-06-caption-definition'); await p.keyboard.press('Escape'); await p.waitForTimeout(1500); ok((await state()).t > c2, 'closing it lets the flight go on');

  // ---------- hold short: a choice made, then a word checked, then back to the decision ----------
  ok((await fly()) === 'hold-short', 'hold short of the runway'); await held('hold short');
  await p.click('#fcard #fseen'); const right = await p.evaluate(() => __flight.runner.st.active.q.answer), other = ['A', 'B', 'C'].find((k) => k !== right);
  await p.click(`#fcard input[value=${other}]`, { force: true });
  await p.locator('#fcard .choices .jterm[data-term=bias]').first().click();
  d = await p.evaluate((o) => ({ open: !!document.querySelector('#fcard .jdef'), def: document.querySelector('#fcard .jdef .jdd')?.textContent, checked: document.querySelector('#fcard input:checked')?.value }), other);
  ok(d.open && d.def === GLOSSARY.bias.def && d.checked === other, 'tapping a word inside an answer choice opens its definition without changing the choice already made');
  await shot('sf-07-word-in-choice');
  await p.click('#fcard .jdef .jdstudy'); await p.waitForSelector('#jstudy .jcard[data-card=radio]');
  ok((await txt('#jstudy h1')) === TITLE.get('radio') && (await txt('#jret')) === 'Back to the flight', 'the definition’s Study card opens “Listening to the tower”, with Back to the flight');
  await p.click('#jret'); d = await p.evaluate(() => ({ checked: document.querySelector('#fcard input:checked')?.value, active: __flight.runner.st.active.id, paused: __flight.runner.st.paused }));
  ok(d.checked === other && d.active === 'hold-short' && d.paused, 'back in the cockpit: the same question, the same choice still selected, the clock still held');
  await p.click(`#fcard input[value=${right}]`, { force: true }); await p.click('#fcheck'); ok(/Correct/.test(await txt('#fresult .verdict')), 'the decision is then made and checked'); await p.click('#fcard #fgo');
  ok((await fly()) === 'climb-300', '300 feet after takeoff'); await answer(); await p.click('#fcard #fgo');

  // ---------- en route ----------
  ok((await fly()) === 'storm-update', 'en route: the update'); await held('decision point');
  await readTabs(); await pick(p.locator('#sp-upd .jhot').nth(3)); ok(/Review this concept: Reassessing in flight/.test(await txt('#fcard .sreview')), 'a missed update line offers “Review this concept: Reassessing in flight”');
  await p.click('#fcard .sreview'); await p.waitForSelector('#jstudy .jcard[data-card=reassess]'); ok((await txt('#jstudy h1')) === TITLE.get('reassess'), 'which opens that card'); await p.click('#jret');
  await pick(p.locator('#sp-upd .jhot').nth(0)); await p.click('#snext'); await pick('[data-go=divert]'); await p.click('#sgo');
  ok((await fly()) === 'arrival-check', 'after the turn: the arrival check'); for (const i of [0, 1, 2]) await pick(p.locator('.schecks .jopt').nth(i)); await p.click('#scheck'); await p.click('#sgo');

  // ---------- arrival ----------
  ok((await fly()) === 'narrow-runway', 'final: the narrow runway'); await answer(true);
  ok((await txt('#fstudy')) === 'Review this concept: ' + TITLE.get('final'), 'the missed illusion question offers “Review this concept: The picture on final”'); await shot('sf-08-review-this-concept', 1500);
  await p.click('#fstudy'); await p.waitForSelector('#jstudy .jcard[data-card=final]'); ok((await txt('#jstudy h1')) === TITLE.get('final'), 'which opens that card'); await p.click('#jret'); await p.click('#fcard #fgo');
  ok((await fly()) === 'short-final', 'short final'); await answer(); await p.click('#fcard #fgo');
  ok((await fly()) === null, 'the flight runs to the end'); await p.waitForSelector('#fend:not([hidden])');
  const rows = await p.evaluate(() => [...document.querySelectorAll('#fend .fsum li')].map((li) => ({ ok: li.classList.contains('ok'), btn: li.querySelector('button')?.textContent, card: li.querySelector('button')?.dataset.study })));
  ok(rows.length >= 9 && rows.every((r) => r.card && (r.ok ? /^Study card: /.test(r.btn) : /^Review this concept: /.test(r.btn))), 'every debrief row opens its study card; the missed ones say “Review this concept”');
  const fr = rows.find((r) => r.card === 'final'); await p.click('#fend .fsum button[data-study=final]'); await p.waitForSelector('#jstudy .jcard[data-card=final]');
  ok(fr && !fr.ok && (await txt('#jret')) === 'Back to the debrief', 'from the debrief, Review this concept opens the same card, with Back to the debrief'); await p.click('#jret');
  await shot('sf-09-debrief');

  // ---------- progress remembers what to review ----------
  const P = await p.evaluate(() => JSON.parse(localStorage.getItem('aviation-academy-pjr-v3')));
  const marked = CARDS.filter((c) => P.cards[c.id]?.review).map((c) => c.id);
  ok(['minimums', 'fuel', 'reassess', 'final'].every((k) => marked.includes(k)), `the cards behind the missed decisions are marked for review (${marked.join(', ')})`);
  await p.click('#fhome'); ok(/marked to review/.test(await txt('#jstudy-note')), 'the start screen says how many cards to review');
  await p.click('#jgo-study'); await p.waitForSelector('#jstudy .jhome');
  ok(await p.evaluate((m) => m.every((k) => document.querySelector(`#jstudy .jtimeline [data-go=${k}]`).classList.contains('review')), marked), 'and the Study list marks them');

  // ================= the trace =================
  const seen = await p.evaluate(() => __seen);
  const cpOf = (s) => { if (s.where === 'debrief' || s.done) return 'debrief'; if (s.where === 'card') return s.cp; const next = CP.filter((c) => c.at !== null && c.at >= s.t - 1e-6).sort((a, b) => a.at - b.at)[0]; return s.cp || (next ? next.id : 'debrief'); };
  const late = [], words = new Set(), at = new Map();
  for (const s of seen) { const cp = cpOf(s); if (!cp) continue; words.add(s.k); const g = GLOSSARY[s.k]; if (cp === 'debrief') continue; const topic = CP.find((c) => c.id === cp)?.topic; if (!at.has(s.k)) at.set(s.k, cp);
    if (!g || IDX.get(g.card) > IDX.get(topic)) late.push(`${s.k} at ${cp} (${s.where}): taught on “${g ? TITLE.get(g.card) : '?'}”, after “${TITLE.get(topic)}”`); }
  ok(words.size > 50, `${words.size} different underlined words appeared during the flight and debrief`);
  ok(late.length === 0, 'every one of them is taught on a study card that comes no later than the moment it is used' + (late.length ? ':\n    ' + [...new Set(late)].join('\n    ') : ''));
  ok(errs.length === 0, 'no page errors');
  const fail = res.filter((r) => r.startsWith('FAIL')).length; if (errs.length) console.log('page errors:\n' + errs.slice(0, 8).join('\n')); console.log(`\n${res.length - fail} passed, ${fail} failed`); await b.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
