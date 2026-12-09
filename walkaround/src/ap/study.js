// Section 7, Stage 2: the Study. Ten activities; each has three parts in the same cockpit workspace: a worked
// Example, a guided attempt (Your turn) and a fresh case with no hints until it is checked (On your own).
// This file is the small engine the activities are written with (makeLesson): cards, questions, hearing and making
// radio calls, picking places on the diagram or the board, finding things from the seat, and moving the airplane.
import locate from './act-locate.js';
import windshield from './act-windshield.js';
import call from './act-call.js';
import clearance from './act-clearance.js';
import authorized from './act-authorized.js';
import traffic from './act-traffic.js';
import nontowered from './act-nontowered.js';
import night from './act-night.js';
import unclear from './act-unclear.js';
import signals from './act-signals.js';
import { compass, holdXY } from './util.js';

export const PART_NAMES = { look: 'Example', try: 'Your turn', own: 'On your own' };
export const ACTS = [locate, windshield, call, clearance, authorized, traffic, nontowered, night, unclear, signals];

const RADIO0 = {
  KXYZ: { com1: { act: 121700, sby: 118300, vol: 0.8 }, com2: { act: 125650, sby: 121500, vol: 0.8 }, rx: { com1: true, com2: false }, mic: 'com1' },
  KXYW: { com1: { act: 122800, sby: 119025, vol: 0.8 }, com2: { act: 119025, sby: 121500, vol: 0.8 }, rx: { com1: true, com2: false }, mic: 'com1' },
};
export function makeLesson(c, act, i, opt = {}) {
  const part = act.parts[i], n = ACTS.indexOf(act) + 1, { S, radio, dg, bd, esc, $, $$ } = c;
  const live = (p) => Promise.race([p, c.r.dead]);
  const tally = { n: 0, ok: 0 }; let sub = '';
  const head = opt.head || (() => `<a class="back" href="#study">‹ All activities</a><span class="an">Activity ${n} of ${ACTS.length}: ${esc(act.title)}</span><b class="pk pk-${part.k}">${PART_NAMES[part.k]}</b>${sub ? `<span class="sub">${esc(sub)}</span>` : ''}`);
  const speed = () => (window.__AP_FAST ? 40 : 1);
  // what the card is waiting for now, with its right answer: the browser test plays the page through this
  const Q = (o) => { const A = window.__ap; if (A) { o.seq = A.qn = (A.qn || 0) + 1; A.q = o; } };
  // feedback always opens with the verdict in bold; explanations written as "Right. ..." lose that word, because
  // "Right" also names a direction in these questions
  const clean = (t) => String(t || '').replace(/^\s*(Right|Correct)[.:!]\s*/, '');
  const yes = (t) => `<b class="vd">Correct.</b> ${clean(t)}`, no = (t) => `<b class="vd">Not this one.</b> ${t}`;
  // the question of a card goes in the yellow box, right above the answers: the last plain paragraph, unless one is marked
  const boxQ = (h) => { if (/class="do"/.test(h)) return h; const i = h.lastIndexOf('<p>'); return i < 0 ? h : h.slice(0, i) + '<p class="do">' + h.slice(i + 3); };
  const L = {
    c, S, radio, dg, bd, act, part, K: c.AP, tally, live, example: part.k === 'look', guided: part.k === 'try', own: part.k === 'own',
    stepHtml: head, Q,
    sub(s) { sub = s || ''; },
    tallyHtml: () => (tally.n ? `<p class="tally">Right on the first try: <b>${tally.ok} of ${tally.n}</b>.</p>` : ''),

    // the starting state of every part: the airport, daylight unless the part says otherwise, the seat, radios set
    async begin() {
      const ap = part.ap || act.ap || 'KXYZ'; await c.useAp(ap);
      c.setTod(part.tod || act.tod || 'day'); S.setLevels(1, 1); c.setZoom(false); c.setView('seat'); S.look(0, -4);
      radio.setBroadcast(null); radio.preset(RADIO0[ap]); c.setHud(true); c.banner(null); c.tab('radio');
      if (ap === 'KXYZ') { S.wind.dir = 190; S.wind.kt = 8; }
    },

    // ---- where the airplane is. p: { x, y, hdg } on the ground; add z (metres above the field), pitch, bank in the air
    pose(p) {
      const el = c.AP[c.ap].elev_ft, air = (p.z || 0) > 3;
      S.setPose({ alt: Math.round(el + (p.z || 0) / 0.3048), ias: air ? 90 : 0, rpm: air ? 2200 : 1000, ...p });
      if (c.ap === 'KXYZ') { dg.setYou(p); if (c.zoomOn()) dg.zoom(p); } else bd.setYou(p);
    },
    // move along a path (path.at(d) gives a pose) from distance `from` to `to` at v metres a second
    move(P, from, to, v = 7, each) {
      return live(new Promise((res) => {
        let x = from; const dir = Math.sign(to - from) || 1; c.ff(true); L.pose(P.at(x));
        const off = c.tick((dt) => { x += dir * v * dt * speed(); const end = (to - x) * dir <= 0; if (end) x = to; const p = P.at(x); L.pose(p); if (each) each(p, x); if (end) { off(); c.ff(false); res(); } });
      }));
    },
    // another airplane moving along a path
    moveOther(id, P, from, to, v, extra = {}) {
      return live(new Promise((res) => { let x = from; const dir = Math.sign(to - from) || 1; const off = c.tick((dt) => { x += dir * v * dt * speed(); const end = (to - x) * dir <= 0; if (end) x = to; S.setOther(id, { ...P.at(x), ...extra }); if (end) { off(); res(); } }); }));
    },
    // something started and not waited for: if the part is left while it runs, it ends quietly
    bg(p) { p.catch(() => {}); return p; },
    lookAt(p, dp = 0) { const q = S.lookTo(p.x, p.y, p.z || 0); S.look(q.yaw, q.pitch + dp); },

    // ---- cards
    say(title, html, o = {}) { Q({ kind: 'wait' }); c.show({ stepHtml: head(), title, html, ...o }); },
    async info(title, html, button = 'Continue', o = {}) { Q({ kind: 'next' }); c.show({ stepHtml: head(), title, html, buttons: [{ id: 'ok', t: button, primary: true }], ...o }); await c.wait(); },
    // a Continue button under whatever the card shows now (the answers stay visible)
    next(label = 'Continue') {
      const acts = $('#acts'); if (!acts) return Promise.resolve(); for (const b of $$('#acts button')) { b.classList.remove('primary'); if (['check', 'reset', 'help', 'sight', 'none', 'ok'].includes(b.dataset.btn)) b.style.display = 'none'; } Q({ kind: 'next' });
      const b = document.createElement('button'); b.className = 'primary'; b.textContent = label; b.dataset.btn = 'cont'; acts.appendChild(b); b.focus({ preventScroll: true });
      return live(new Promise((r) => b.addEventListener('click', () => { b.disabled = true; r(); }, { once: true })));
    },
    // a question. choices: [[answer, what to say when it is picked], ...]. Example and Your turn: a wrong answer is
    // explained and you try again. On your own: one answer, then the explanation.
    async ask(title, html, choices, correct, o = {}) {
      c.show({ stepHtml: head(), title, html: boxQ(html), choices: choices.map((x) => ({ t: x[0] })), after: o.after });
      if (!o.unscored) tally.n++; let first = true; Q({ kind: 'ask', correct, n: choices.length });
      for (;;) {
        const a = await c.wait(); if (a.choice == null) continue;
        const btns = $$('#acts .choice'), ok = a.choice === correct;
        if (ok || L.own || o.once) {
          btns.forEach((b, k) => { b.disabled = true; b.classList.toggle('right', k === correct); b.classList.toggle('wrong', k === a.choice && !ok); });
          if (ok && first && !o.unscored) tally.ok++;
          c.fb(ok ? yes(choices[correct][1]) : no(`${choices[a.choice][1]} <b>The answer is: ${esc(choices[correct][0])}.</b> ${clean(choices[correct][1])}`), ok ? 'ok' : 'no');
          if (o.then) await o.then(ok);
          await L.next(o.next); return { ok: ok && first, choice: a.choice };
        }
        first = false; btns[a.choice].disabled = true; btns[a.choice].classList.add('wrong'); c.fb(no(choices[a.choice][1] + ' Try another answer.'), 'no');
      }
    },

    // ---- radio
    // hear a transmission; if the radios are not set to hear it, the card says what to fix first
    async hear(line, gap = 450) { if (!radio.hears(line.freq)) await L.tune(line.freq, radio.stationOf(line.freq) || c.fmt(line.freq), true); Q({ kind: 'wait' }); const r = await radio.transmit(line); await c.sleep(gap); return r; },
    // wait until the student has a frequency where it can be heard (hints appear if it takes long)
    async tune(khz, label, quick) { Q({ kind: 'radio', need: { hear: khz } }); await c.untilHeard(khz, label, quick); },
    // a transmission of yours that the page makes for you (worked examples, "say again")
    async me(line, gap = 450) { Q({ kind: 'wait' }); const r = await radio.talk(line); await c.sleep(gap); return r; },
    meText(text, pieces) { return L.me(c.myLine(text, radio.micFreq(), pieces)); },
    // you build a call and transmit it. judge(ids, msg) returns nothing when the call is good, or
    // { why, reply } : why it is not, and (if a controller would answer) the line the controller says.
    async compose(title, intro, spec, judge, o = {}) {
      let note = intro, tries = 0; tally.n++;
      for (;;) {
        // after two calls that did not work (three on your own) a model call is offered
        const fill = spec.good && tries >= (L.own ? 3 : 2) ? '<button id="fillgood">Show a call that works</button>' : '';
        c.show({ stepHtml: head(), title: tries && o.title2 ? o.title2 : title, html: (o.top || '') + c.composer(spec, note, (o.extra || '') + fill), after: o.after });
        Q({ kind: 'compose', good: spec.good, freq: o.freq || null, ids: spec.pieces.map((x) => x[0]), extra: !!o.extra });
        if (o.onShow) o.onShow(tries);
        const msg = await c.bindComposer(spec, !!o.extra);
        if (msg.extra) { const r = await o.onExtra(msg.extra); if (r) note = r; continue; }
        Q({ kind: 'wait' }); const f = radio.micFreq(), r = await radio.talk(c.myLine(msg.text, f, msg.pieces)); tries++;
        if (r.blocked) { note = `<span class="bad">You transmitted while someone else was talking. Two transmissions on one frequency block each other: neither was heard.</span> Listen until the frequency is quiet, then make your call again.`; continue; }
        if (o.freq && f !== o.freq) { note = `<span class="bad">Nobody answered. Your microphone is on ${radio.R.mic.toUpperCase()}, set to ${c.fmt(f)} (${esc(radio.stationOf(f) || 'nothing on that frequency here')}).</span> ${esc(o.freqName)} is ${c.fmt(o.freq)}: put it in the ACTIVE window of the radio your MIC uses, then call again.`; continue; }
        const v = await judge(new Set(msg.ids), msg);
        if (!v) { if (tries === 1) tally.ok++; return { tries, ids: new Set(msg.ids), msg }; }
        if (v.reply) await L.hear(v.reply);
        note = `<span class="bad">${v.why}</span> ${v.again || 'Make the call again.'}`;
      }
    },
    // a transmission shown as phrases you can press: each one points at the thing it is about.
    // map: { key: { tip, go() } }. Continue appears when every phrase has been pressed.
    async phrases(title, before, line, map, after = '', o = {}) {
      const keys = line.parts.filter((p) => p.key && map[p.key]).map((p) => p.key), seen = new Set();
      const html = `${before}<p class="quote phr">${line.parts.map((p) => (p.key && map[p.key] ? `<button class="ph" data-ph="${p.key}">${esc(p.t.trim())}</button>` : esc(p.t))).join('')}</p><p class="small">Press each highlighted phrase to see what it points at${keys.length > 1 ? ` (${keys.length} phrases)` : ''}.</p>${after}`;
      c.show({ stepHtml: head(), title, html }); Q({ kind: 'phrases', keys });
      await live(new Promise((res) => {
        let done = false;
        $('.phr', c.card).addEventListener('click', (e) => {
          const b = e.target.closest('[data-ph]'); if (!b) return; const m = map[b.dataset.ph]; seen.add(b.dataset.ph); for (const x of $$('.ph', c.card)) x.classList.toggle('on', x === b); b.classList.add('seen');
          c.fb(m.tip, 'hint'); if (m.go) m.go();
          if (!done && keys.every((x) => seen.has(x))) { done = true; res(); }
        });
      }));
      await L.next(o.next);
    },

    // ---- finding something from the seat: turn your head until it is inside the ring, then say so
    async find(title, html, target, o = {}) {
      const tol = o.tol || 6, at = () => (typeof target === 'function' ? target() : target); c.setView('seat'); c.setRing(tol); tally.n++; let tries = 0, helped = false;
      c.show({ stepHtml: head(), title, html: `${html}<p class="small">Turn your head: drag the view, or use the arrow keys (Shift for bigger steps). <kbd>C</kbd> looks straight ahead.</p>`,
        buttons: [{ id: 'sight', t: o.button || 'It is in the ring', primary: true }, ...(o.none ? [{ id: 'none', t: o.none }] : []), ...(L.own ? [] : [{ id: 'help', t: 'Point me at it' }])] });
      Q({ kind: 'find', at, none: !!o.none });
      for (;;) {
        const a = await c.wait(), p = at();
        if (a.button === 'none') { c.setRing(0); return { ok: false, none: true }; }
        if (a.button === 'help') { L.lookAt(p); helped = true; c.fb('Your head is now turned toward it. Look at what is in the ring, then press the button.', 'hint'); continue; }
        if (S.offAxis(p.x, p.y, p.z || 0) <= tol) { c.setRing(0); if (!tries && !helped) tally.ok++; return { ok: !tries && !helped, tries }; }
        tries++; const q = S.lookTo(p.x, p.y, p.z || 0), dy = q.yaw - S.st.yaw, dp = q.pitch - S.st.pitch;
        const dir = [Math.abs(dy) > 3 ? (dy > 0 ? 'further right' : 'further left') : '', Math.abs(dp) > 3 ? (dp > 0 ? 'higher' : 'lower') : ''].filter(Boolean).join(' and ');
        c.fb(L.own && tries < 2 ? 'That is not it. Keep looking.' : `Not in the ring yet. Look ${dir || 'a little closer to it'}.`, 'no');
        if (L.own && tries === 3 && !$('#acts [data-btn=help]')) { const b = document.createElement('button'); b.textContent = 'Point me at it'; b.dataset.btn = 'help'; b.addEventListener('click', () => { L.lookAt(at()); helped = true; c.fb('Your head is now turned toward it.', 'hint'); }); $('#acts').appendChild(b); }
      }
    },

    // ---- the diagram: where am I, and which way do I face?
    // places: [{ id, x, y, name }], want: { id, hdg }, why(placeId, hdg) -> what was wrong
    async locate(title, html, places, want, why, o = {}) {
      c.tab('diagram'); dg.showYou(false); dg.setPlaces(places); dg.setGuess(null); if (o.zoom) dg.zoom(o.zoom, o.zoomK || 1); tally.n++;
      let pid = null, hdg = null, tries = 0;
      const dirs = [['N', 360, 'North ↑'], ['E', 90, 'East →'], ['S', 180, 'South ↓'], ['W', 270, 'West ←']];
      c.show({ stepHtml: head(), title, html: `${html}<p class="do">On the diagram, press the dot where you are. Then choose the way you are facing.</p><div class="dirrow" role="group" aria-label="The way you are facing">${dirs.map((d) => `<button data-dir="${d[1]}" aria-pressed="false">${d[2]}</button>`).join('')}</div><p class="small" id="locsel">Nothing chosen yet.</p>`, buttons: [{ id: 'check', t: 'Check', primary: true }] });
      const draw = () => { const pl = places.find((p) => p.id === pid); for (const b of $$('.dirrow button', c.card)) b.setAttribute('aria-pressed', String(+b.dataset.dir === hdg)); if (pl) dg.setGuess({ id: pid, x: pl.x, y: pl.y, hdg: hdg == null ? 0 : hdg }); const s = $('#locsel', c.card); if (s) s.textContent = `Your choice: ${pl ? pl.name : 'no place yet'}; ${hdg == null ? 'no direction yet' : 'facing ' + compass(hdg)}.`; };
      c.onPlace((id) => { pid = id; draw(); }); Q({ kind: 'locate', want, places: places.map((x) => x.id) });
      $('.dirrow', c.card).addEventListener('click', (e) => { const b = e.target.closest('[data-dir]'); if (b) { hdg = +b.dataset.dir; draw(); } });
      for (;;) {
        await c.wait();
        if (!pid || hdg == null) { c.fb(!pid ? 'Choose a place first: press one of the dots on the diagram (the Diagram tab, below).' : 'Now choose the direction you are facing.', 'no'); continue; }
        const ok = pid === want.id && hdg === want.hdg; tries++;
        if (ok || L.own) {
          const pl = places.find((p) => p.id === want.id); dg.setGuess(null); dg.setPlaces(null); dg.showYou(true); c.onPlace(null);
          if (ok && tries === 1) tally.ok++;
          c.fb(ok ? yes(o.right || '') : no(`${why(pid, hdg)} <b>You are ${esc(pl.name.replace(/^./, (ch) => ch.toLowerCase()))}, facing ${compass(want.hdg)}.</b> The magenta arrow on the diagram shows it.`), ok ? 'ok' : 'no');
          if (o.then) await o.then(ok);
          await L.next(); if (o.zoom) dg.zoom(null); return { ok: ok && tries === 1 };
        }
        c.fb(no(why(pid, hdg) + ' Change your choice and check again.'), 'no');
      }
    },
    // pick the bar (runway holding position) where you must stop. want: the hold id; why(id) explains a wrong one
    async pickHold(title, html, want, why, o = {}) {
      c.tab('diagram'); dg.mode('trace'); dg.setStop(null); tally.n++; let tries = 0;
      c.show({ stepHtml: head(), title, html: `${html}<p class="do">On the diagram, press the red bar where you must stop. Then press Check.</p>`, buttons: [{ id: 'check', t: 'Check', primary: true }, ...(o.buttons || [])] });
      c.onHold((id) => { dg.setStop(id); c.fb('', ''); }); Q({ kind: 'hold', want, buttons: (o.buttons || []).map((x) => x.id) });
      for (;;) {
        const a = await c.wait(); if (a.button !== 'check') { if (o.onButton) await o.onButton(a.button); continue; }
        const st = dg.stop(); if (!st) { c.fb('Press one of the red bars on the diagram first (the Diagram tab, below).', 'no'); continue; }
        const ok = st === want; tries++;
        if (ok || L.own) { c.onHold(null); dg.mode(''); dg.setStop(want); const h = holdXY(want); dg.highlight(h.x, h.y); if (ok && tries === 1) tally.ok++; c.fb(ok ? yes(o.right || '') : no(`${why(st)} <b>The bar that is pulsing now is the one.</b> ${clean(o.right)}`), ok ? 'ok' : 'no'); if (o.then) await o.then(ok); await L.next(); dg.highlight(null); return { ok: ok && tries === 1 }; }
        c.fb(no(why(st) + ' Pick again.'), 'no');
      }
    },
    // trace a route piece by piece and pick the stop. good: the routes that are accepted; why(route, stop) explains
    async trace(title, html, spec, o = {}) {
      c.tab('diagram'); dg.clearRoute(); dg.mode('trace'); if (spec.starts) dg.setStarts(spec.starts, spec.startWhy); tally.n++; let tries = 0;
      c.show({ stepHtml: head(), title, html: `${html}<p class="do">On the diagram, press the pieces of your route in order, starting at your airplane. Then press the red bar where you must stop.</p><p class="small">Press the last piece again to take it back.</p>`, buttons: [{ id: 'check', t: 'Check my route', primary: true }, ...(o.buttons || []), { id: 'reset', t: 'Start over' }] });
      c.onEdge((id) => { const r = dg.addEdge(id); c.fb(r.ok ? '' : r.why, r.ok ? '' : 'no'); }); c.onHold((id) => dg.setStop(id)); Q({ kind: 'trace', good: spec.good[0], stop: spec.stop, buttons: (o.buttons || []).map((x) => x.id) });
      for (;;) {
        const a = await c.wait();
        if (a.button === 'reset') { dg.clearRoute(); c.fb('', ''); continue; }
        if (a.button !== 'check') { if (o.onButton) await o.onButton(a.button); continue; }
        const rt = dg.route(), st = dg.stop(), ok = spec.good.some((g) => g.join() === rt.join()) && st === spec.stop; tries++;
        if (ok || L.own) { c.onEdge(null); c.onHold(null); dg.mode(''); dg.showRoute(spec.good[0], spec.stop); const h = holdXY(spec.stop); dg.highlight(h.x, h.y); if (ok && tries === 1) tally.ok++; c.fb(ok ? yes(spec.right) : no(`${spec.why(rt, st)} <b>The diagram now shows the route and the stop.</b> ${clean(spec.right)}`), ok ? 'ok' : 'no'); if (o.then) await o.then(ok); await L.next(); dg.highlight(null); return { ok: ok && tries === 1 }; }
        c.fb(no(spec.why(rt, st)), 'no'); if (o.onWrong) o.onWrong(rt, st);
      }
    },

    // ---- the board (Cedar Flats from above): put each airplane where its call says it is
    // tokens: [{ id, label, cls }], slots: [{ id, x, y, hdg, name }], want: { tokenId: slotId }, why(tok, slot) explains
    async board(title, html, tokens, slots, want, why, o = {}) {
      c.tab('diagram'); bd.setSlots(slots); bd.setTokens(tokens); tally.n++; const one = tokens.length === 1; let sel = one ? tokens[0].id : null, tries = 0; if (one) bd.select(sel);
      c.show({ stepHtml: head(), title, html: `${html}<p class="do">${one ? (tokens[0].id === 'you' ? 'On the map, press the circle where your airplane goes. Then press Check.' : `On the map, press the circle where ${esc(tokens[0].label)} is. Then press Check.`) : 'Press an airplane below, then press the circle on the map where it is. Do that for each airplane, then press Check.'}</p><div class="tokrow" role="group" aria-label="Airplanes to place">${tokens.map((t) => `<button data-tok="${t.id}" class="${t.cls || ''}" aria-pressed="false">${esc(t.label)}</button>`).join('')}</div><p class="small" id="toksel"></p>`, buttons: [{ id: 'check', t: 'Check', primary: true }, ...(o.buttons || [])] });
      const draw = () => { const pl = bd.placed(); for (const b of $$('.tokrow button', c.card)) { b.setAttribute('aria-pressed', String(b.dataset.tok === sel)); b.classList.toggle('placed', !!pl[b.dataset.tok]); } const s = $('#toksel', c.card); if (s) s.textContent = tokens.map((t) => `${t.label}: ${pl[t.id] ? (slots.find((x) => x.id === pl[t.id]) || {}).name : 'not placed'}`).join(' · '); };
      $('.tokrow', c.card).addEventListener('click', (e) => { const b = e.target.closest('[data-tok]'); if (b) { sel = b.dataset.tok; bd.select(sel); draw(); c.fb('', ''); } });
      c.onSlot((id) => { if (!sel) { const pl = bd.placed(), t = Object.keys(pl).find((k) => pl[k] === id); if (t) { sel = t; bd.select(t); draw(); } else c.fb('Press an airplane (the buttons above the map) first, then its place.', 'no'); return; } bd.place(sel, id); const k = tokens.findIndex((t) => t.id === sel), nx = tokens.slice(k + 1).concat(tokens).find((t) => !bd.placed()[t.id]); sel = one ? sel : nx ? nx.id : null; bd.select(sel); draw(); });
      draw(); Q({ kind: 'board', want, slots: slots.map((x) => x.id) });
      for (;;) {
        const a = await c.wait(); if (a.button !== 'check') { if (o.onButton) await o.onButton(a.button); continue; }
        const pl = bd.placed(), missing = tokens.filter((t) => !pl[t.id]);
        if (missing.length) { c.fb(`Not placed yet: ${missing.map((t) => esc(t.label)).join(', ')}.`, 'no'); continue; }
        const bad = tokens.filter((t) => pl[t.id] !== want[t.id]); tries++;
        for (const t of tokens) bd.flag(t.id, bad.includes(t) ? 'bad' : 'good');
        if (!bad.length || L.own) {
          c.onSlot(null); const msg = bad.map((t) => `<b>${esc(t.label)}:</b> ${why(t.id, pl[t.id])}`).join('<br>');
          for (const t of tokens) { bd.place(t.id, want[t.id]); } bd.select(null);
          if (!bad.length && tries === 1) tally.ok++;
          c.fb(bad.length ? no(`${msg}<br><b>The map now shows where each one is.</b> ${clean(o.right)}`) : yes(o.right || 'Every airplane is where its call puts it.'), bad.length ? 'no' : 'ok'); if (o.then) await o.then(!bad.length); await L.next(); return { ok: !bad.length && tries === 1 };
        }
        c.fb(no('<br>' + bad.map((t) => `<b>${esc(t.label)}:</b> ${why(t.id, pl[t.id])}`).join('<br>') + '<br>Move the ones marked in red and check again.'), 'no');
      }
    },
    // wait until something is true (checked four times a second), showing a hint after a while
    async until(test, hint, after = 9000, need = null) { Q({ kind: 'radio', need }); const t0 = performance.now(); let shown = false; while (!test()) { if (hint && !shown && (performance.now() - t0 > after || window.__AP_FAST)) { c.fb('💡 ' + (typeof hint === 'function' ? hint() : hint), 'hint'); shown = true; } await c.sleep(250); } c.fb('', ''); },
  };
  return L;
}
