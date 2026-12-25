// Section 6, Weather and Weather Reports (weather/), checked in the real pages with software WebGL.
// Run: node tests/wx.cjs   (CHROME=/path/to/chrome if Playwright's own browser is not installed).
//   QUICK=1 skips the second shuffled Test run; ONLY=course,study,test,keys,phone picks parts; LESSONS=metar,taf
//   limits the Study walk; SHOTS=1 saves a picture of every step and question to test-output/wx-*.png.
// Parts: 1 the course page leads to Section 6; 2 Study, every step of the 12 lessons as a student does it (groups
// selected on the desk, guided and fresh questions answered, controls moved); 3 the Test, all 50 questions through the
// page (five answered wrong on purpose), with a reload in the middle, then a second, reshuffled run; 4 keyboard;
// 5 a phone.
const { open, report, OUT } = require('./guided-lib.cjs');
const path = require('path');
const res = [], errsAll = [];
const ok = (c, m) => { res.push((c ? 'ok   ' : 'FAIL ') + m); if (!c) console.log('FAIL ' + m); };
const QUICK = !!process.env.QUICK, SHOTS = !!process.env.SHOTS;
const ONLY = (process.env.ONLY || 'course,study,test,keys,phone').split(',');
const PICK = (process.env.LESSONS || '').split(',').filter(Boolean);
const KEY = 'aviation-academy-weather-v1';
const shot = (p, name) => p.screenshot({ path: path.join(OUT, `wx-${name}.png`) });
const TOPIC_N = { FUND: 7, CLD: 7, HAZ: 9, MET: 8, TAF: 7, ADV: 8, INT: 4 };

function helpers(p) {
  const ready = async () => { await p.waitForFunction(() => window.__wx, null, { timeout: 300000 }); await p.evaluate(() => __wx.ready); };
  // the picture is still when no tween runs and two looks 250 ms apart show the same marks
  const settle = async (extra = 350) => { await p.waitForFunction(() => { const s = window.__wx && __wx.S; return s && s.st.place; }, null, { timeout: 120000, polling: 100 }).catch(() => {}); await p.waitForTimeout(extra); };
  const st = () => p.evaluate(() => { const s = __wx.state(); return { mode: s.mode, li: s.li, si: s.si, stepOk: s.stepOk, hash: location.hash, locked: __wx.V.locked, sel: __wx.V.sel }; });
  // press something on the report desk the way a student does: find it (in whichever tab holds it), scroll to it, click
  const press = async (id) => {
    const find = () => p.evaluate((id) => { const el = [...document.querySelectorAll('#dock [data-opt], #panel [data-opt]')].find((e) => e.getAttribute('data-opt') === id); if (!el) return null; el.scrollIntoView({ block: 'center', inline: 'nearest' }); const r = el.getBoundingClientRect(), svg = el instanceof SVGElement, line = /#g\d+$/.test(id), btn = el.tagName === 'BUTTON' && !!el.closest('.choices');
      // a point where a press lands on this thing and on nothing inside it that is a choice of its own
      const good = (x, y) => { const at = document.elementFromPoint(x, y); return !!at && el.contains(at) && (at === el || !at.closest('[data-opt]') || at.closest('[data-opt]') === el); };
      let pt = null; const tries = [[0.5, 0.5]]; for (let j = 1; j < 10; j++) for (let i = 1; i < 14; i++) tries.push([i / 14, j / 10]); if (line) tries.unshift([0.995, 0.5], [0.99, 0.2], [0.99, 0.8]); if (btn) tries.unshift([0.985, 0.88], [0.985, 0.5], [0.04, 0.5]);   // a choice holds words that open definitions: press its padding
      for (const [fx, fy] of tries) { const x = r.x + r.width * fx, y = r.y + r.height * fy; if (good(x, y)) { pt = [x, y]; break; } }
      return { pt, w: r.width, h: r.height, svg, btn, x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, id);
    let at = await find();
    if (!at) { const tabs = await p.locator('#dock .tabs button').count(); for (let i = 0; i < tabs && !at; i++) { await p.locator('#dock .tabs button').nth(i).click(); await p.waitForTimeout(80); at = await find(); } }
    if (!at) return false;
    if (at.pt) await p.mouse.click(at.pt[0], at.pt[1]); else return false;
    return true;
  };
  const setRange = (id, v) => p.$eval(`#ctl-${id}`, (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, v);
  // what the page looks like: things that must stay inside the window and clear of each other
  const layout = () => p.evaluate(() => {
    const out = [], R = (e) => e.getBoundingClientRect(), vis = (e) => e && !e.hidden && R(e).width > 0;
    const W = innerWidth, H = innerHeight, panel = document.querySelector('#panel'), dock = document.querySelector('#dock'), stage = document.querySelector('#stage');
    const phone = matchMedia('(max-width:760px)').matches;
    if (document.documentElement.scrollWidth > W + 1) out.push('page scrolls sideways');
    if (vis(panel)) { const r = R(panel); if (r.right > W + 1 || r.left < -1) out.push('panel off screen'); if (panel.scrollWidth > panel.clientWidth + 2) out.push('panel content wider than the panel'); }
    // a Test question with no picture is read like a page: the question in a centred column, the reports under it, no view
    const reading = document.body.classList.contains('reading') && document.body.dataset.mode === 'test' && !phone;
    if (vis(dock) && !phone) { const r = R(dock), s = R(stage), pr = R(panel); if (r.bottom > H + 1) out.push('desk below the window');
      if (reading) { if (r.top < pr.bottom - 1) out.push('desk under the panel'); if (Math.abs((r.left + r.right) / 2 - W / 2) > 2 || Math.abs((pr.left + pr.right) / 2 - W / 2) > 2) out.push('reading column not centred'); }
      else { if (r.top < s.bottom - 2) out.push('desk covers the view'); if (r.right > pr.left + 1) out.push('desk under the panel'); } }
    if (vis(stage) && vis(panel) && !phone && !reading) { if (R(stage).right > R(panel).left + 1) out.push('view under the panel'); }
    if (reading) { const v = document.querySelector('#veil'); if (!vis(v) || R(v).width < W - 2 || R(v).height < H - 2) out.push('the view shows behind a reading question'); }
    for (const s of document.querySelectorAll('#vlabs span')) { const r = R(s), g = R(stage); if (r.left < g.left - 1 || r.right > g.right + 1 || r.top < g.top - 1 || r.bottom > g.bottom + 1) out.push('view label outside the view: ' + s.textContent); }
    if (vis(dock)) { for (const e of document.querySelectorAll('#dock .raw')) if (e.scrollWidth > e.clientWidth + 2) out.push('a report runs off its box');
      if (__wx.V.panes.length && !((document.querySelector('#dock #pane') || {}).innerHTML || '').length) out.push('the figure is missing from the desk');
      if (__wx.V.reports.length !== document.querySelectorAll('#dock .rep').length) out.push('a report is missing from the desk');
      for (const e of document.querySelectorAll('#dock svg.fig')) { const r = R(e); if (r.width < 200 || r.height < 80) out.push('a figure is too small: ' + Math.round(r.width) + 'x' + Math.round(r.height)); if (r.width > 620) out.push('a figure is stretched across the desk: ' + Math.round(r.width) + ' px wide'); } }
    const nx = document.querySelector('#panel #next'); if (nx && vis(panel)) { const r = R(nx), pr = R(panel); if (!phone && (r.bottom > pr.bottom + 1 || r.top < pr.top)) out.push('the Next button is out of sight'); }
    // smallest text drawn in a figure, in screen pixels
    let small = 99; for (const t of vis(dock) ? document.querySelectorAll('#dock svg.fig text') : []) { if (!t.textContent.trim()) continue; const fs = parseFloat(getComputedStyle(t).fontSize), svg = t.ownerSVGElement, vb = svg.viewBox.baseVal, k = vb && vb.width ? R(svg).width / vb.width : 1; small = Math.min(small, fs * k); }
    return { out, small: small === 99 ? null : +small.toFixed(1) };
  });
  return { ready, settle, st, press, setRange, layout };
}

// do one Study step as a student does; returns notes about anything that did not work
async function doStep(p, h, L, si, name, wrongFirst) {
  const notes = [];
  const info = await p.evaluate(([li, si]) => { const l = __wx.LESSONS[li], s = l.steps[si], d = s.do || {}; return { k: s.k, kind: d.tap ? 'tap' : d.ask ? 'ask' : d.ctl ? 'ctl' : 'read', taps: d.tap ? d.tap.map((x) => x[0]) : null,
    ask: d.ask ? { type: d.ask.type, ok: [].concat(d.ask.type === 'choice' ? 'c' + d.ask.ok : d.ask.ok), opts: __wx.optsOf(d.ask) } : null, ctl: d.ctl ? d.ctl.map((c) => ({ id: c.id, type: c.type, min: c.min, max: c.max, step: c.step || 1, opts: c.opts ? c.opts.map((o) => o[0]) : null })) : null, hasScene: !!(s.sc || l.sc) }; }, [L, si]);
  if (info.kind === 'tap') {
    for (const [k, id] of info.taps.entries()) { const on = await h.press(id); if (!on) { notes.push(`"${id}" is not on the desk; used the list`); await p.locator(`[data-tapk="${k}"]`).click(); } await p.waitForTimeout(120); }
  } else if (info.kind === 'ask') {
    if (wrongFirst) { const wrong = info.ask.opts.find((o) => !info.ask.ok.includes(o)); if (wrong && await h.press(wrong)) { await p.click('#panel #next'); await p.waitForTimeout(100); const said = await p.evaluate(() => { const f = document.querySelector('#fb'); return f ? f.textContent : ''; }); if (!/Not this one/.test(said) || said.length < 40) notes.push('a wrong pick did not get its own explanation'); } }
    const on = await h.press(info.ask.ok[0]); if (!on) notes.push(`the answer "${info.ask.ok[0]}" cannot be pressed`);
    const dis = await p.locator('#panel #next').isDisabled(); if (dis) notes.push('Check answer stayed disabled'); else await p.click('#panel #next');
    await p.waitForTimeout(150);
    const fb = await p.evaluate(() => (document.querySelector('#verdict') || {}).textContent || ''); if (!/Correct/.test(fb)) notes.push('no "Correct" after the right answer');
  } else if (info.kind === 'ctl') {
    for (const c of info.ctl) {
      if (c.type === 'range') { const n = Math.round((c.max - c.min) / c.step), jump = Math.max(1, Math.ceil(n / 14)); for (let i = 0; i <= n; i += jump) { await h.setRange(c.id, c.min + i * c.step); await p.waitForTimeout(40); } await h.setRange(c.id, c.max); }
      else if (c.type === 'seg') { for (const v of c.opts) { await p.locator(`#panel [data-ctl="${c.id}"][data-v="${v}"]`).click(); await p.waitForTimeout(120); } }
      else { await p.locator(`#panel [data-ctl="${c.id}"]`).click(); await p.waitForTimeout(200); }
    }
    // a goal that needs a combination: try each choice with each end of the sliders
    if (!(await h.st()).stepOk) { const segs = info.ctl.filter((c) => c.type === 'seg'), rngs = info.ctl.filter((c) => c.type === 'range');
      outer: for (const s of segs.length ? segs : [null]) for (const v of s ? s.opts : [null]) { if (s) await p.locator(`#panel [data-ctl="${s.id}"][data-v="${v}"]`).click();
        for (const r of rngs) { const n = Math.round((r.max - r.min) / r.step); for (let i = 0; i <= n; i++) { await h.setRange(r.id, r.min + i * r.step); if ((await h.st()).stepOk) break outer; } } } }
  }
  await p.waitForTimeout(info.kind === 'ctl' ? 900 : 250);
  const s = await h.st(); if (!s.stepOk) notes.push('the step did not finish');
  return { notes, info };
}

(async () => {
  // ================================================================ 1. the course page leads to Section 6
  if (ONLY.includes('course')) {
    const keep = { cookies: [], origins: [{ origin: 'http://site.test', localStorage: [{ name: KEY, value: JSON.stringify({ lessons: { metar: { done: [0, 1, 2], at: 3 } } }) }] }] };
    const { b, p, errs } = await open({ url: 'index.html#/', keep });
    await p.waitForSelector('.outline li', { timeout: 60000 });
    const row = await p.evaluate(() => { const li = [...document.querySelectorAll('.outline li')].find((l) => /Weather/.test(l.textContent)); return li ? { text: li.textContent.replace(/\s+/g, ' ').trim(), href: (li.querySelector('a') || {}).href || '' } : null; });
    ok(row && /Weather and Weather Reports/i.test(row.text), 'course page: Section 6 is listed (' + (row ? row.text.slice(0, 90) : 'missing') + ')');
    ok(row && /3 of \d+|In progress|started/i.test(row.text), 'course page: saved Study progress shows on the Section 6 row');
    await p.evaluate(() => { location.hash = '#/course/6'; }); await p.waitForSelector('.sec-top h1');
    const sec = await p.evaluate(() => ({ h: (document.querySelector('main h1, main h2') || {}).textContent || '', links: [...document.querySelectorAll('main a')].map((a) => a.getAttribute('href')).filter((x) => /weather\//.test(x || '')), text: document.querySelector('main').textContent.replace(/\s+/g, ' ') }));
    ok(/Weather/.test(sec.h), 'Section 6 page opens: ' + sec.h.trim());
    ok(sec.links.some((l) => /weather\/(#study)?$/.test(l) || /weather\/$/.test(l)) && sec.links.some((l) => /#test/.test(l)), 'Section 6 page links to Study and to the Test (' + sec.links.join(', ') + ')');
    ok(/FAA-H-8083-28B/.test(sec.text) && /50/.test(sec.text), 'Section 6 page names the handbook and the 50 questions');
    await shot(p, 'course');
    const link = p.locator('main a[href*="weather/"]').first(); await link.click(); const h = helpers(p); await h.ready();
    ok(/\/weather\//.test(p.url()), 'the Study link opens the weather page: ' + p.url().replace('http://site.test', ''));
    errsAll.push(...errs); await b.close();
  }

  // ================================================================ 2. Study: every step, as a student does it
  if (ONLY.includes('study')) {
    const { b, p, errs } = await open({ url: 'weather/' }); const h = helpers(p); await h.ready();
    ok(await p.locator('#start #gostudy').isVisible(), 'the start page offers Study and Test');
    await p.click('#gostudy'); await p.waitForSelector('.lessons li');
    const meta = await p.evaluate(() => ({ n: __wx.LESSONS.length, steps: __wx.stepsTotal, list: __wx.LESSONS.map((l) => ({ id: l.id, title: l.title, ch: l.ch, n: l.steps.length, kinds: l.steps.map((s) => s.k) })) }));
    ok(meta.n === 12 && await p.locator('.lessons li').count() === 12, `Study lists 12 lessons (${meta.steps} steps)`);
    const chapters = new Set(meta.list.flatMap((l) => l.ch)); ok([3, 11, 12, 13, 16, 18, 19, 20, 22, 24, 25, 26, 27, 28].every((c) => chapters.has(c)), 'every priority chapter has a lesson: ' + [...chapters].sort((a, b) => a - b).join(', '));
    ok(meta.list.every((l) => (l.id === 'flight' ? ['worked', 'guided', 'try'] : ['worked', 'guided', 'fresh']).every((k) => l.kinds.includes(k))), 'every lesson has a worked example, a guided attempt and a fresh case (the closing flight briefing is itself the fresh case: worked, guided, then a new departure time)');
    let walked = 0, smallest = 99, smallestAt = '';
    for (const [li, l] of meta.list.entries()) {
      if (PICK.length && !PICK.includes(l.id)) continue;
      await p.evaluate(() => __wx.drawList()); await p.locator(`.lessons [data-lesson="${li}"]`).click(); await p.waitForFunction((li) => __wx.state().li === li && __wx.state().mode === 'study', li); const bad = [];
      for (let si = 0; si < l.n; si++) {
        await p.waitForFunction(([li, si]) => { const s = __wx.state(); return s.li === li && s.si === si; }, [li, si], { timeout: 60000 }); await h.settle(500);
        const e0 = errs.length, name = `${l.id}/${si}`;
        const lay0 = await h.layout(); for (const o of lay0.out) bad.push(`${name}: ${o}`);
        if (SHOTS) await shot(p, `s-${l.id}-${si}a`);
        const { notes, info } = await doStep(p, h, li, si, name, si % 2 === 1);
        for (const n of notes) bad.push(`${name}: ${n}`);
        await h.settle(info.kind === 'ctl' ? 900 : 400);
        const lay = await h.layout(); for (const o of lay.out) bad.push(`${name} (after): ${o}`); if (lay.small != null && lay.small < smallest) { smallest = lay.small; smallestAt = name; }
        if (info.hasScene) { const veiled = await p.evaluate(() => !document.querySelector('#veil').hidden); if (veiled && info.kind !== 'ask') bad.push(`${name}: the view is hidden although the step has a scene`); }
        if (errs.length > e0) bad.push(`${name}: page error ${errs[errs.length - 1].slice(0, 120)}`);
        if (SHOTS) await shot(p, `s-${l.id}-${si}b`);
        walked++;
        const nx = p.locator('#panel #next'); if (await nx.isDisabled()) { bad.push(`${name}: Next stayed disabled`); await p.evaluate(([li, si, n]) => (si + 1 < n ? __wx.goStudy(li, si + 1) : __wx.drawList()), [li, si, l.n]); } else if (si + 1 < l.n) await nx.click();
      }
      const done = await p.evaluate((id) => ((__wx.state().save.lessons[id] || {}).done || []).length, l.id);
      ok(!bad.length && done === l.n, `Study ${li + 1} ${l.title}: ${l.n} steps done as a student does them${bad.length ? ' BUT ' + bad.join(' | ') : ''}`);
    }
    if (!PICK.length) {
      ok(walked === meta.steps, `walked all ${meta.steps} Study steps (${walked})`);
      ok(smallest >= 9, `smallest text in any Study figure on a desktop: ${smallest} px (${smallestAt})`);
      // progress survives a reload, and the list shows it
      await p.reload(); await h.ready(); const saved = await p.evaluate(() => Object.values(__wx.state().save.lessons).reduce((n, e) => n + e.done.length, 0));
      ok(saved === meta.steps, `after a reload all ${meta.steps} steps are still marked done (${saved})`);
      await p.evaluate(() => __wx.drawList()); ok(await p.locator('.lessons li.done').count() === 12, 'the lesson list shows all 12 lessons complete');
      // a term opens in place
      await p.evaluate(() => __wx.goStudy('ceiling', 1)); await h.settle(); const term = p.locator('#panel .term').first();
      if (await term.count()) { await term.click(); ok(await p.locator('#panel .def').count() === 1 && (await p.locator('#panel .def').textContent()).length > 30, 'an unfamiliar term opens its definition in place: ' + (await p.locator('#panel .def').textContent()).slice(0, 60)); await term.click(); ok(await p.locator('#panel .def').count() === 0, 'and closes again'); }
    }
    errsAll.push(...errs); await b.close();
  }

  // ================================================================ 3. the Test: all 50 questions through the page
  if (ONLY.includes('test')) {
    let t = await open({ url: 'weather/' }); let { p, errs } = t; let h = helpers(p); await h.ready();
    await p.click('#gotest'); await p.waitForFunction(() => __wx.state().mode === 'test');
    const order1 = await p.evaluate(() => __wx.state().run.order.slice()), perm1 = await p.evaluate(() => JSON.parse(JSON.stringify(__wx.state().run.perm)));
    ok(order1.length === 50 && new Set(order1).size === 50, 'the Test has 50 different questions');
    const bank = await p.evaluate(() => __wx.BANK.map((q) => ({ id: q.id, topic: q.topic, kind: q.kind, type: q.type, ok: [].concat(q.type === 'choice' ? 'c' + q.ok : q.ok), opts: __wx.optsOf(q), ev: ((q.rv || {}).ev || []), rvsc: !!(q.rv || {}).sc, sc: !!q.sc, study: q.study, fixed: !!q.fixed, ch: q.ch, stem: q.stem })));
    const byT = {}; for (const q of bank) byT[q.topic] = (byT[q.topic] || 0) + 1;
    ok(Object.keys(TOPIC_N).every((k) => byT[k] === TOPIC_N[k]), 'topic counts are 7, 7, 9, 8, 7, 8, 4: ' + JSON.stringify(byT));
    ok(new Set(bank.map((q) => q.stem)).size === 50, 'no two questions share a stem');
    const WRONG = new Set([order1[3], order1[11], order1[19], order1[27], order1[41]]); let right = 0, smallest = 99, smallestAt = ''; const bad = [], seenTypes = new Set();
    for (let i = 0; i < 50; i++) {
      const id = order1[i], q = bank.find((x) => x.id === id), e0 = errs.length; seenTypes.add(q.type);
      await p.waitForFunction((i) => __wx.state().run && __wx.state().run.i === i && __wx.V.q, i, { timeout: 60000 }); await h.settle(450);
      const shown = await p.evaluate(() => ({ stem: document.querySelector('.qtext').textContent, n: document.querySelector('.qhead .eyebrow').textContent, marks: document.querySelectorAll('#dock .ev, #dock .right, #dock .wrong, #dock .on').length, say: document.querySelectorAll('#dock .tk.say').length, veil: !document.querySelector('#veil').hidden, decode: (document.querySelector('#decode') || {}).textContent || '', next: document.querySelector('#next').disabled }));
      if (shown.stem !== q.stem) bad.push(`${id}: wrong stem on the page`);
      if (shown.marks || shown.decode) bad.push(`${id}: teaching highlights are showing before the answer`);
      if (!shown.next) bad.push(`${id}: Submit is enabled before anything is selected`);
      if (q.sc && shown.veil) bad.push(`${id}: its view is hidden`);
      const lay0 = await h.layout(); for (const o of lay0.out) bad.push(`${id}: ${o}`);
      // a group pressed before the answer must not decode itself
      if (q.type !== 'choice') { const tk = p.locator('#dock .tk').first(); if (await tk.count()) { await tk.click(); const dec = await p.evaluate(() => (document.querySelector('#decode') || {}).textContent || ''); if (dec) bad.push(`${id}: a group decodes itself before the answer`); } }
      if (SHOTS || i === 0) await shot(p, `q-${id}a`);
      const wrong = WRONG.has(id), pick = wrong ? q.opts.find((o) => !q.ok.includes(o)) : q.ok[0];
      if (!(await h.press(pick))) { bad.push(`${id}: cannot press ${pick}`); await p.evaluate((x) => __wx.pick(x), pick); }
      await p.click('#panel #next'); await p.waitForTimeout(200); await h.settle(450);
      const after = await p.evaluate(() => ({ verdict: (document.querySelector('#verdict') || {}).textContent || '', ev: [...document.querySelectorAll('#dock .ev')].map((e) => e.getAttribute('data-id')), right: [...document.querySelectorAll('#dock .right, #panel .choices .right')].length, wrongN: [...document.querySelectorAll('#dock .wrong, #panel .choices .wrong')].length, why: [...document.querySelectorAll('#fb .why')].map((e) => e.textContent.length), study: (document.querySelector('#fb [data-study]') || {}).dataset?.study || '', src: [...document.querySelectorAll('#fb .src')].map((e) => e.textContent).join(' '), veil: !document.querySelector('#veil').hidden }));
      if (wrong ? !/Not this time/.test(after.verdict) : !/Correct/.test(after.verdict)) bad.push(`${id}: verdict "${after.verdict}" for a ${wrong ? 'wrong' : 'right'} answer`);
      if (!wrong) right++;
      const needEv = q.ev.filter((e) => e !== pick && !q.ok.includes(e)); let missing = needEv.filter((e) => !after.ev.includes(e));
      if (missing.length) { const tabs = p.locator('#dock .tabs button'), n = await tabs.count(), at0 = await p.evaluate(() => __wx.V.tab); let dots = 0;
        for (let k = 0; k < n && missing.length; k++) { if (k === at0) continue; const dot = await tabs.nth(k).evaluate((b) => b.classList.contains('has-ev')); if (!dot) continue; dots++; await tabs.nth(k).click(); await p.waitForTimeout(80); const here = await p.evaluate(() => [...document.querySelectorAll('#dock .ev')].map((e) => e.getAttribute('data-id'))); missing = missing.filter((e) => !here.includes(e)); }
        if (n) { await tabs.nth(at0).click(); await p.waitForTimeout(80); } if (missing.length) bad.push(`${id}: evidence not marked: ${missing.join(', ')}`); else if (!dots) bad.push(`${id}: evidence on another figure has no dot on its tab`); }
      if (after.right < 1) bad.push(`${id}: the right answer is not marked`);
      if (wrong && (after.wrongN < 1 || after.why.length < 3 || after.why[0] < 40)) bad.push(`${id}: a wrong answer is not explained`);
      if (after.study !== q.study) bad.push(`${id}: Study link ${after.study} instead of ${q.study}`);
      if (!/FAA-H-8083-28B|FAA sample question/.test(after.src)) bad.push(`${id}: no source line`);
      if (q.rvsc && after.veil) bad.push(`${id}: the reveal view did not appear`);
      const lay = await h.layout(); for (const o of lay.out) bad.push(`${id} (after): ${o}`); if (lay.small != null && lay.small < smallest) { smallest = lay.small; smallestAt = id; }
      if (errs.length > e0) bad.push(`${id}: page error ${errs[errs.length - 1].slice(0, 120)}`);
      if (SHOTS || i === 0) await shot(p, `q-${id}b`);
      // a reload in the middle keeps the place, the answers and the order of the choices
      if (i === 24) { const keep = await p.evaluate((K) => localStorage.getItem(K), KEY); await p.reload(); h = helpers(p); await h.ready(); await p.waitForFunction(() => __wx.state().mode === 'test' && __wx.V.q && __wx.V.locked, null, { timeout: 60000 });
        const r2 = await p.evaluate(() => ({ i: __wx.state().run.i, order: __wx.state().run.order, perm: __wx.state().run.perm, n: Object.keys(__wx.state().run.ans).length, locked: __wx.V.locked, verdict: (document.querySelector('#verdict') || {}).textContent || '' }));
        ok(r2.i === 24 && r2.n === 25 && JSON.stringify(r2.order) === JSON.stringify(order1) && JSON.stringify(r2.perm) === JSON.stringify(perm1) && r2.locked && !!r2.verdict && !!keep, 'a reload in the middle comes back to question 25 with its answer shown, 25 answers kept, and the same order of questions and choices');
        // Stop keeps the place, and the start page offers to go on
        await p.click('#stoptest'); await p.waitForFunction(() => __wx.state().mode === 'start'); const sm = await p.evaluate(() => (document.querySelector('#gotest') || {}).textContent || ''); ok(/Resume the test/.test(sm) && /Question 25 of 50/.test(sm), 'Stop keeps the place: the start page offers "' + sm.replace(/\s+/g, ' ').trim() + '"');
        await p.click('#gotest'); await p.waitForFunction(() => __wx.state().mode === 'test' && __wx.V.q && __wx.V.locked && __wx.state().run.i === 24, null, { timeout: 60000 }); await h.settle(300); }
      await p.click('#panel #next');
    }
    ok(!bad.length, `all 50 questions answered through the page; raw text only before the answer, evidence marked after${bad.length ? ' BUT ' + bad.join(' | ') : ''}`);
    ok(['choice', 'token', 'group', 'cell', 'pick'].every((k) => seenTypes.has(k)), 'the Test mixes written questions with visual tasks: ' + [...seenTypes].join(', '));
    ok(smallest >= 9, `smallest text in any Test figure on a desktop: ${smallest} px (${smallestAt})`);
    await p.waitForFunction(() => __wx.state().mode === 'result'); const r = await p.evaluate(() => ({ h: document.querySelector('#panel h2').textContent, missed: [...document.querySelectorAll('.result-list [data-study]')].map((e) => e.dataset.study), bars: document.querySelectorAll('.bars > div').length, best: __wx.state().save.best, last: __wx.state().save.lastResult, run: __wx.state().save.run }));
    ok(/45 of 50/.test(r.h) && right === 45, 'result: ' + r.h); ok(r.missed.length === 5 && [...WRONG].every((id) => r.missed.includes(bank.find((q) => q.id === id).study)), 'the five missed questions each link to their Study step: ' + r.missed.join(', '));
    ok(r.bars === 7 && Math.abs(r.best - 0.9) < 1e-9 && r.run === null && r.last.score === 45, 'the result shows 7 topics and saves the best score (90%)'); await shot(p, 'result');
    { const l = await p.evaluate(() => { const e = document.querySelector('.passline'); return e ? [e.dataset.pass, e.textContent.replace(/\s+/g, ' ').trim(), e.querySelector('a[href^="../course/"]')?.getAttribute('href')] : null; }); ok(l && l[0] === '1' && /Section 6 is finished/.test(l[1]), `45 of 50 finishes Section 6 (${l})`); }
    // a missed question's link opens the exact Study step, and the way back to the result is there
    const first = r.missed[0]; await p.locator('.result-list [data-study]').first().click(); await p.waitForFunction(() => __wx.state().mode === 'study'); const s1 = await h.st(); const [lid, lsi] = first.split('/'); const at = await p.evaluate(() => __wx.LESSONS[__wx.state().li].id);
    ok(at === lid && s1.si === +lsi, `a missed question opens its Study step (${first})`);
    await p.goto('http://site.test/weather/'); h = helpers(p); await h.ready(); ok(await p.evaluate(() => /best 90%/.test(document.querySelector('#gotest').textContent)), 'opened again, the start page shows the best score');
    if (!QUICK) {
      await p.click('#gotest'); await p.waitForFunction(() => __wx.state().mode === 'test' && __wx.V.q); const order2 = await p.evaluate(() => __wx.state().run.order.slice()), perm2 = await p.evaluate(() => __wx.state().run.perm);
      ok(JSON.stringify(order2) !== JSON.stringify(order1) && new Set(order2).size === 50, 'a new Test run is reshuffled: first five now ' + order2.slice(0, 5).join(', '));
      const moved = bank.filter((q) => q.type === 'choice' && !q.fixed && JSON.stringify(perm1[q.id]) !== JSON.stringify(perm2[q.id])).length, fixedSame = bank.filter((q) => q.fixed).every((q) => JSON.stringify(perm2[q.id]) === JSON.stringify(q.opts.map((_, i) => i)));
      ok(moved >= 8 && fixedSame, `choices are reshuffled too (${moved} questions changed order); FAA sample questions keep the FAA order A, B, C`);
      // answer all 50 correctly through the page API of a student: press and submit
      let allRight = 0; for (let i = 0; i < 50; i++) { await p.waitForFunction((i) => __wx.state().run && __wx.state().run.i === i && __wx.V.q && !__wx.V.locked, i, { timeout: 60000 }); const q = bank.find((x) => x.id === order2[i]); if (!(await h.press(q.ok[0]))) await p.evaluate((x) => __wx.pick(x), q.ok[0]); await p.click('#panel #next'); await p.waitForTimeout(120); if (/Correct/.test(await p.evaluate(() => (document.querySelector('#verdict') || {}).textContent || ''))) allRight++; await p.click('#panel #next'); }
      await p.waitForFunction(() => __wx.state().mode === 'result'); ok(allRight === 50 && /50 of 50/.test(await p.locator('#panel h2').textContent()), 'second run: every answer key accepted through the page, 50 of 50'); ok(await p.evaluate(() => __wx.state().save.best === 1), 'best score is now 100%');
    }
    errsAll.push(...errs); await t.b.close();
  }

  // ================================================================ 4. keyboard
  if (ONLY.includes('keys')) {
    const { b, p, errs } = await open({ url: 'weather/' }); const h = helpers(p); await h.ready();
    await p.evaluate(() => __wx.startTest({ ids: ['WX-MET-01', 'WX-CLD-01', 'WX-FUND-01', 'WX-TAF-02'] })); await p.waitForFunction(() => __wx.V.q); await h.settle();
    const okIdx = await p.evaluate(() => __wx.state().run.perm['WX-MET-01'].indexOf(0)); await p.keyboard.press(String(okIdx + 1)); ok((await h.st()).sel === 'c0', 'keyboard: a number key selects that answer'); await p.keyboard.press('Enter'); await p.waitForTimeout(150);
    ok(/Correct/.test(await p.evaluate(() => (document.querySelector('#verdict') || {}).textContent || '')), 'keyboard: Enter submits'); await p.keyboard.press('Enter'); await p.waitForFunction(() => __wx.state().run.i === 1 && __wx.V.q && !__wx.V.locked); await h.settle();
    // report groups can be reached with Tab and chosen with Enter
    await p.locator('#dock .tk[data-opt]').first().focus(); let found = false; for (let i = 0; i < 16 && !found; i++) { found = await p.evaluate(() => document.activeElement && document.activeElement.getAttribute('data-opt') === 'B.m1753#sky1'); if (!found) await p.keyboard.press('Tab'); }
    ok(found, 'keyboard: Tab moves through the groups of a report'); await p.keyboard.press('Enter'); ok((await h.st()).sel === 'B.m1753#sky1', 'keyboard: Enter selects the focused group'); const ring = await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle); ok(ring !== 'none', 'keyboard: the focused group shows a focus ring');
    await p.locator('#panel #next').focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(150); ok(/Correct/.test(await p.evaluate(() => (document.querySelector('#verdict') || {}).textContent || '')), 'keyboard: the group answer is accepted'); await p.keyboard.press('Enter'); await p.waitForFunction(() => __wx.state().run.i === 2 && __wx.V.q && !__wx.V.locked);
    await p.keyboard.press('b'); ok((await h.st()).sel === 'c1', 'keyboard: letters A, B, C select on an FAA sample question'); await p.evaluate(() => document.activeElement && document.activeElement.blur()); await p.keyboard.press('Enter'); await p.waitForTimeout(120); await p.keyboard.press('Enter'); await p.waitForFunction(() => __wx.state().run.i === 3 && __wx.V.q && !__wx.V.locked); await h.settle();
    // a forecast line (SVG-free, a span) can be focused and chosen
    const g = p.locator('#dock .ln[data-opt="G.taf#g3"]'); await g.focus(); await p.keyboard.press(' '); ok((await h.st()).sel === 'G.taf#g3', 'keyboard: a forecast group can be focused and chosen with Space');
    await p.evaluate(() => __wx.drawStart()); errsAll.push(...errs); await b.close();
  }

  // ================================================================ 5. a phone
  if (ONLY.includes('phone')) {
    const { b, p, errs } = await open({ url: 'weather/', w: 390, h: 844, touch: true }); const h = helpers(p); await h.ready(); await shot(p, 'phone-start');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'phone: the start page fits the screen');
    const bad = []; let small = 99, smallAt = '';
    const look = async (name) => { const lay = await h.layout(); for (const o of lay.out) bad.push(`${name}: ${o}`); if (lay.small != null && lay.small < small) { small = lay.small; smallAt = name; }
      const g = await p.evaluate(() => { const R = (e) => e.getBoundingClientRect(), st = R(document.querySelector('#stage')), pn = R(document.querySelector('#panel')), dock = document.querySelector('#dock'); return { stageH: st.height, stageBottom: st.bottom, panelTop: pn.top, veiled: !document.querySelector('#veil').hidden, dockInPanel: !!dock.closest('#panel') || dock.hidden, taps: [...document.querySelectorAll('#dock .tk[data-opt], #dock .cell[data-opt], #panel .choices button')].map((e) => R(e).height) }; });
      if (!g.veiled && g.stageH < 180) bad.push(`${name}: the view is only ${Math.round(g.stageH)} px tall`); if (g.panelTop < g.stageBottom - 2) bad.push(`${name}: the sheet covers the view`); if (!g.dockInPanel) bad.push(`${name}: the report desk is not in the sheet`); if (g.taps.some((x) => x < 30)) bad.push(`${name}: a tap target is only ${Math.round(Math.min(...g.taps))} px tall`); };
    for (const [lid, si] of [['metar', 1], ['ceiling', 1], ['fronts', 4], ['mountain', 1], ['taf', 2], ['advisories', 1], ['charts', 1], ['flight', 6]]) { await p.evaluate(([l, s]) => __wx.goStudy(l, s), [lid, si]); await h.settle(700); await look(`${lid}/${si}`); if (SHOTS || lid === 'ceiling' || lid === 'flight') await shot(p, `phone-s-${lid}-${si}`); }
    // one guided step done with taps
    await p.evaluate(() => __wx.goStudy('ceiling', 1)); await h.settle(600); const info = await p.evaluate(() => { const d = __wx.LESSONS[__wx.state().li].steps[__wx.state().si].do; return d && d.ask ? [].concat(d.ask.ok)[0] : null; });
    if (info) { const el = p.locator(`#panel [data-opt="${info}"], #dock [data-opt="${info}"]`).first(); await el.scrollIntoViewIfNeeded(); await el.tap(); await p.locator('#panel #next').scrollIntoViewIfNeeded(); await p.locator('#panel #next').tap(); await p.waitForTimeout(200); ok(/Correct/.test(await p.evaluate(() => (document.querySelector('#verdict') || {}).textContent || '')), 'phone: a guided attempt is answered with taps on the report'); await shot(p, 'phone-guided'); }
    // Test questions of each kind
    const ids = ['WX-CLD-01', 'WX-TAF-02', 'WX-HAZ-08', 'WX-ADV-02', 'WX-INT-04', 'WX-ADV-05', 'WX-HAZ-07']; await p.evaluate((ids) => __wx.startTest({ ids }), ids);
    for (const [i, id] of ids.entries()) { await p.waitForFunction((i) => __wx.state().run && __wx.state().run.i === i && __wx.V.q && !__wx.V.locked, i); await h.settle(700); await look(id); if (SHOTS || i < 2) await shot(p, `phone-q-${id}a`);
      const okId = await p.evaluate(() => { const q = __wx.V.q; return [].concat(q.type === 'choice' ? 'c' + q.ok : q.ok)[0]; }); if (!(await h.press(okId))) { bad.push(`${id}: cannot press ${okId}`); await p.evaluate((x) => __wx.pick(x), okId); }
      await p.locator('#panel #next').scrollIntoViewIfNeeded(); await p.locator('#panel #next').tap(); await p.waitForTimeout(200); await h.settle(500); if (!/Correct/.test(await p.evaluate(() => (document.querySelector('#verdict') || {}).textContent || ''))) bad.push(`${id}: not accepted on the phone`); await look(id + ' after'); if (SHOTS || i < 2) await shot(p, `phone-q-${id}b`); await p.locator('#panel #next').scrollIntoViewIfNeeded(); await p.locator('#panel #next').tap(); }
    ok(!bad.length, `phone (390 x 844): 8 Study steps and 7 Test questions fit, with the report desk in the sheet${bad.length ? ' BUT ' + bad.join(' | ') : ''}`);
    ok(small >= 9, `phone: smallest text in any figure ${small} px (${smallAt})`);
    errsAll.push(...errs); await b.close();
  }

  const fail = report(res, [...new Set(errsAll)]); process.exit(fail || errsAll.length ? 1 : 0);
})().catch((e) => { console.log(res.join('\n')); console.error('TEST CRASHED', e); process.exit(2); });
