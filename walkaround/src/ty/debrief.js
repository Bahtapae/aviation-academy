// Test Yourself, Stage 4: the debrief. Six separate results, the two things to practise next, and a compact timeline of the
// flight: each key moment shows where the airplane was, what was said on the radio, the instruction that mattered, and what
// the student did. A taxi moment draws the track over the route Ground gave; a landing is drawn from the side (against a 3°
// path) and from above; a radio moment plays the decisive words and sets your answer beside the one that was wanted.
// Every moment has one "Practice this moment" button: that part of the flight again, in Practice.
import { CATS, VAL, fmtT, whereTxt, TIPS } from './score.js';
import { PARTS } from './mission.js';

const NS = 'http://www.w3.org/2000/svg', D2R = Math.PI / 180, M2FT = 3.2808;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const RES = { ok: ['✓', 'Right', 'good'], note: ['~', 'Noted', 'mid'], rec: ['↺', 'Recovered', 'rec'], wrong: ['✗', 'Wrong', 'bad'], info: ['·', 'Note', 'info'] };
const WHO = { gnd: 'Ground', twr: 'Tower', me: 'You', ak: 'Cessna 127AV', tg: 'Cessna 55TG', ke: 'Skylane 93KE', sk: 'Skyhawk 612R', atis: 'ATIS' };
const SECC = { walk: '#6b7f8f', taxi: '#4f7fb0', depart: '#8a6fc0', pattern: '#3f9a8a', land: '#c08a3e', in: '#5b8a5b' };
const SECN = { walk: 'Walkaround', taxi: 'Taxi out', depart: 'Departure', pattern: 'Pattern', land: 'Landing', in: 'Taxi in' };
const partLabel = (p) => (p ? (PARTS.find((x) => x.id === p) || {}).label || p : 'The whole flight');
const tileCls = (p) => (p == null ? 'nf' : p >= 90 ? 'good' : p >= 75 ? 'ok' : p >= 60 ? 'mid' : 'bad');

export function createDebrief({ root, voice, AP, createDiagram, onPractice, buttons }) {
  let R = null, S = null, sel = null, rows = null, cols = null, filt = null;
  const $ = (q) => root.querySelector(q);
  root.innerHTML = `<div class="card panel dcard" role="dialog" aria-labelledby="db-h" tabindex="-1">
    <div class="dhead"><div><h1 id="db-h">Debrief</h1><p class="sub" id="db-sub"></p></div><div id="db-verdict"></div><button id="db-x" class="dx" aria-label="Close the debrief">✕</button></div>
    <div class="tiles" id="db-tiles"></div>
    <div class="prac" id="db-prac"></div>
    <div class="tlh"><h2>Timeline</h2><span class="sub" id="db-tlnote"></span></div>
    <div id="db-tl"></div>
    <div class="chips" id="db-chips" role="list"></div>
    <div class="mom" id="db-mom" aria-live="polite"></div>
    <details id="db-all"><summary>Every scored item</summary><div id="db-items"></div></details>
    <div class="btns" id="db-btns"></div>
  </div>`;
  $('#db-x').onclick = () => close();
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } e.stopPropagation(); });
  root.addEventListener('keyup', (e) => e.stopPropagation());
  function close() { root.hidden = true; voice.stopClip && voice.stopClip(); buttons && buttons.onClose && buttons.onClose(); }

  // ---- the track, as objects
  function rowsOf() { cols = R.cols || []; rows = (R.trace || []).map((r) => { const o = {}; cols.forEach((c, i) => { o[c] = r[i]; }); return o; }); }
  const range = (t0, t1) => rows.filter((r) => r.t >= t0 && r.t <= t1);
  const at = (t) => { let best = rows[0]; for (const r of rows) { if (Math.abs(r.t - t) < Math.abs(best.t - t)) best = r; if (r.t > t + 2) break; } return best; };

  function show(rec, sc, opts = {}) {
    R = rec; S = sc; rowsOf(); filt = null;
    const m = R.mission || {}, when = new Date(R.when || Date.now());
    $('#db-h').textContent = R.mode === 'checkride' ? 'Debrief: simulated assessment' : 'Debrief';
    $('#db-sub').textContent = `${m.id === 'fresh' ? 'A fresh flight' : m.label || "Today's flight"} · ${R.mode === 'checkride' ? 'Checkride' : 'Practice'} · ${partLabel(R.part)} · ${fmtT(S.end)} flown · ${when.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}${R.ended === 'crash' ? ' · ended early' : R.ended === 'parked' ? '' : ' · not finished'}`;
    // checkride verdict
    const v = S.verdict;
    $('#db-verdict').innerHTML = v ? `<div class="verdict ${v.pass ? 'good' : 'bad'}"><b>${v.pass ? 'Satisfactory' : 'Unsatisfactory'}</b><span>simulated assessment, not an FAA checkride</span>${v.pass ? '' : `<ul>${[...v.crit, ...v.low.map((x) => `Below 60%: ${x}`), ...(v.complete ? [] : ['The flight did not reach the shutdown.'])].slice(0, 4).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`}</div>` : '';
    // the six results
    $('#db-tiles').innerHTML = S.cats.map((c) => `<button class="tile ${tileCls(c.pct)}" data-cat="${c.id}" aria-pressed="false"><span class="tn">${esc(c.name)}</span><b>${c.pct == null ? '—' : c.pct + '%'}</b><i>${esc(c.word)}</i><em style="--p:${c.pct || 0}%"></em><small>${esc(c.what)}</small></button>`).join('');
    root.querySelectorAll('.tile').forEach((b) => (b.onclick = () => { filt = filt === b.dataset.cat ? null : b.dataset.cat; root.querySelectorAll('.tile').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.cat === filt))); drawTimeline(); drawItems(); const first = S.moments.find((mm) => inFilt(mm) && mm.res !== 'ok') || S.moments.find(inFilt); if (first) pick(first.id); }));
    // what to practise next
    $('#db-prac').innerHTML = S.practise.length ? `<h2>Practice next</h2><div class="pcards">${S.practise.map((p, i) => `<div class="pcard"><span class="pk">${i + 1} · ${esc(p.catName)}</span><b>${esc(p.title)}</b><p>${esc(p.why)}</p>${p.tip ? `<p class="tip">${esc(p.tip)}</p>` : ''}<div class="btns"><button class="primary" data-prac="${esc(p.part)}">Practice: ${esc(partLabel(p.part))}</button>${p.mom ? `<button data-mom="${p.mom}">See the moment</button>` : ''}</div></div>`).join('')}</div>`
      : `<h2>Practice next</h2><p class="sub">Nothing stood out. Fly it again as a Checkride, or try a fresh flight: a new day with one surprise.</p>`;
    root.querySelectorAll('[data-prac]').forEach((b) => (b.onclick = () => onPractice(b.dataset.prac || null)));
    root.querySelectorAll('#db-prac [data-mom]').forEach((b) => (b.onclick = () => { pick(b.dataset.mom); $('#db-mom').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }));
    drawTimeline(); drawItems();
    $('#db-btns').innerHTML = (buttons ? buttons.list : []).map((b, i) => `<button ${i === 0 ? 'class="primary"' : ''} data-b="${i}">${esc(b[0])}</button>`).join('');
    root.querySelectorAll('[data-b]').forEach((b) => (b.onclick = () => buttons.list[+b.dataset.b][1]()));
    const first = opts.moment ? S.moments.find((x) => x.id === opts.moment) : S.moments.find((x) => x.res === 'wrong') || S.moments.find((x) => x.res === 'rec' || x.res === 'note') || S.moments[0];
    root.hidden = false;
    if (first) pick(first.id); else $('#db-mom').innerHTML = '<p class="sub">Nothing was recorded in this flight.</p>';
    $('.dcard').scrollTop = 0; $('.dcard').focus();
  }
  const inFilt = (m) => !filt || m.items.some((id) => (S.items.find((i) => i.id === id) || {}).cat === filt);

  // ---- the timeline: the parts of the flight as bands, each moment a mark; the same moments as a row of buttons
  function drawTimeline() {
    const W = 1000, H = 64, end = Math.max(1, S.end), X = (t) => 8 + (t / end) * (W - 16);
    const parts = R.parts && R.parts.length ? R.parts : [{ t: 0, sec: 'walk' }];
    let s = `<svg viewBox="0 0 ${W} ${H}" class="tl" role="img" aria-label="Timeline of the flight, ${fmtT(end)} long">`;
    parts.forEach((p, i) => { const t1 = i + 1 < parts.length ? parts[i + 1].t : end; s += `<rect x="${X(p.t)}" y="20" width="${Math.max(1, X(t1) - X(p.t))}" height="14" fill="${SECC[p.sec] || '#567'}" opacity=".75"><title>${SECN[p.sec] || p.sec}</title></rect>`; if (X(t1) - X(p.t) > 60) s += `<text x="${X(p.t) + 4}" y="15" class="tlp">${SECN[p.sec] || p.sec}</text>`; if (p.resumed) s += `<line x1="${X(p.t)}" x2="${X(p.t)}" y1="16" y2="38" stroke="#fff" stroke-dasharray="2 2"/><text x="${X(p.t) + 3}" y="47" class="tlp">resumed</text>`; });
    for (let t = 0, st = end > 900 ? 300 : end > 300 ? 120 : end > 120 ? 60 : end > 40 ? 15 : 5; t <= end; t += st) s += `<text x="${X(t)}" y="60" class="tlt" text-anchor="${t === 0 ? 'start' : X(t) > W - 30 ? 'end' : 'middle'}">${fmtT(t)}</text>`;
    for (const m of S.moments) { if (!inFilt(m)) continue; s += `<g class="tm r-${m.res}${m.id === sel ? ' sel' : ''}" data-m="${m.id}" transform="translate(${X(m.t)},27)"><circle r="${m.id === sel ? 9 : 6.5}"/><title>${fmtT(m.t)} ${esc(m.title)}</title></g>`; }
    s += '</svg>';
    $('#db-tl').innerHTML = s;
    $('#db-tl').querySelectorAll('.tm').forEach((g) => g.addEventListener('click', () => pick(g.dataset.m)));
    $('#db-chips').innerHTML = S.moments.filter(inFilt).map((m) => `<button role="listitem" class="chip r-${m.res}" data-m="${m.id}" aria-pressed="${m.id === sel}"><i>${RES[m.res][0]}</i><span>${fmtT(m.t)}</span>${esc(m.title)}</button>`).join('');
    $('#db-chips').querySelectorAll('.chip').forEach((b) => (b.onclick = () => pick(b.dataset.m)));
    $('#db-tlnote').textContent = filt ? `Showing ${CATS.find((c) => c.id === filt).name} only (select the result again for all).` : `${S.moments.length} key moments. Select one.`;
  }
  function drawItems() {
    $('#db-items').innerHTML = CATS.map((c) => {
      const its = S.items.filter((i) => i.cat === c.id); if (!its.length || (filt && filt !== c.id)) return '';
      return `<h3>${esc(c.name)} <span class="sub">${(S.cats.find((x) => x.id === c.id) || {}).pct ?? '—'}%</span></h3><ul class="its">${its.map((i) => `<li class="r-${i.res}"><i title="${RES[i.res][1]}">${RES[i.res][0]}</i><span>${i.t != null ? `<button class="lnk" data-m="${i.moment || ''}">${fmtT(i.t)}</button> ` : ''}<b>${esc(i.title)}</b>${i.res !== 'info' ? ` <small>(${RES[i.res][1].toLowerCase()}, weight ${i.w})</small>` : ''}<br>${esc(i.note)}</span></li>`).join('')}</ul>`;
    }).join('') + `<p class="note">How the results are worked out: each item counts its weight times 1 (right), 0.75 (noted), 0.6 (recovered: wrong first, corrected with nothing crossed in between) or 0 (wrong). A mistake is charged once while it stays unresolved. The tolerances are this course's, for flying with a keyboard or a touch screen: wider than a real checkride.</p>`;
    $('#db-items').querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => { if (b.dataset.m) { pick(b.dataset.m); $('#db-mom').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }));
  }

  // ---- one moment
  function pick(id) {
    const m = S.moments.find((x) => x.id === id); if (!m) return;
    sel = id; drawTimeline();
    voice.stopClip && voice.stopClip();
    const its = m.items.map((x) => S.items.find((i) => i.id === x)).filter(Boolean);
    const P = m.part;
    let h = `<div class="mh"><span class="badge r-${m.res}">${RES[m.res][0]} ${RES[m.res][1]}</span><h3>${fmtT(m.t)} · ${esc(m.title)}</h3></div>`;
    h += `<div class="mgrid"><div class="mvis" id="db-vis"></div><div class="mtxt">`;
    if (m.text) h += `<p class="what">${esc(m.text)}</p>`;
    if (m.pos) h += `<p class="where"><b>Where:</b> ${esc(whereTxt(m.pos))}</p>`;
    // the radio: the instruction with its decisive words, your answer, the answer that was wanted
    if (m.instr || m.said) {
      h += '<div class="radio">';
      if (m.instr) {
        const spans = (m.dz && m.dz.spans) || [];
        h += `<div class="rl"><span class="who">${esc(WHO[m.instr.who] || 'Controller')} said${m.instr.cut ? ' (you did not hear all of it)' : ''}</span><p>${marked(m.instr.text, spans)}</p><div class="pb">${spans.length ? `<button data-play="instr" data-a="${spans[0][0]}" data-b="${spans[spans.length - 1][1]}">▶ The decisive words</button>` : ''}<button data-play="instr">▶ The whole call</button></div></div>`;
      }
      if (m.said) h += `<div class="rl you"><span class="who">You said</span><p>${m.dz && m.dz.wrongAt ? marked(m.said.text, m.dz.wrongAt, 'bad') : markWords(m.said.text, m.dz ? m.dz.wrong : [], 'bad')}</p><div class="pb"><button data-play="said">▶ Hear it</button></div></div>`;
      if (m.want && m.said && m.want.k !== m.said.k) h += `<div class="rl want"><span class="who">The right answer</span><p>${m.dz && m.dz.missAt ? marked(m.want.text, m.dz.missAt, 'good') : markWords(m.want.text, m.dz ? m.dz.missing : [], 'good')}</p><div class="pb"><button data-play="want">▶ Hear it</button></div></div>`;
      if (m.tries && m.tries.length > 1) h += `<p class="tries">${m.tries.map((x, i) => `${i ? 'then' : 'First'} ${fmtT(x.t)} ${RES[x.res] ? RES[x.res][1].toLowerCase() : x.res}`).join(', ')}.</p>`;
      h += '</div>';
    }
    if (its.length) h += `<ul class="its small">${its.map((i) => `<li class="r-${i.res}"><i>${RES[i.res][0]}</i><span><b>${esc(i.title)}</b> ${esc(i.note)}${i.tip && i.res !== 'ok' && TIPS[i.tip] ? `<em class="tip">${esc(TIPS[i.tip])}</em>` : ''}</span></li>`).join('')}</ul>`;
    h += `<div class="btns"><button class="primary" data-prac="${esc(P)}">Practice this moment: ${esc(partLabel(P))}</button></div>`;
    h += '</div></div>';
    $('#db-mom').innerHTML = h;
    $('#db-mom').querySelectorAll('[data-prac]').forEach((b) => (b.onclick = () => onPractice(b.dataset.prac || null)));
    $('#db-mom').querySelectorAll('[data-play]').forEach((b) => (b.onclick = () => {
      const k = b.dataset.play, id = k === 'instr' ? m.instr.id : k === 'said' ? m.said.k : m.want.k;
      const a = b.dataset.a != null ? +b.dataset.a : null, z = b.dataset.b != null ? +b.dataset.b : null;
      $('#db-mom').querySelectorAll('[data-play]').forEach((x) => x.classList.remove('on')); b.classList.add('on');
      Promise.resolve(voice.playClip(id, a, z)).then((ok) => { if (!ok) { b.classList.remove('on'); b.title = 'The recording could not be played here.'; } else setTimeout(() => b.classList.remove('on'), (ok.dur || 2) * 1000 + 200); });
    }));
    drawVisual(m);
  }
  const marked = (text, spans, cls) => { if (!spans.length) return esc(text); let out = '', i = 0; for (const [a, b] of spans) { out += esc(text.slice(i, a)) + `<mark${cls ? ` class="${cls}"` : ''}>${esc(text.slice(a, b))}</mark>`; i = b; } return out + esc(text.slice(i)); };
  const markWords = (text, words, cls) => { if (!words || !words.length) return esc(text); const bag = new Map(); for (const w of words) { const k = w.toLowerCase(); bag.set(k, (bag.get(k) || 0) + 1); } return text.split(/(\s+)/).map((w) => { const k = w.toLowerCase().replace(/[^a-z0-9'-]+/g, ''); const n = bag.get(k) || 0; if (k && n) { bag.set(k, n - 1); return `<mark class="${cls}">${esc(w)}</mark>`; } return esc(w); }).join(''); };

  // ---- the pictures
  function drawVisual(m) {
    const box = $('#db-vis'); box.innerHTML = '';
    if (!rows.length && m.kind !== 'pre') { box.innerHTML = '<p class="sub">No track was recorded for this moment.</p>'; return; }
    if (m.kind === 'pre') { box.innerHTML = preTable(m); return; }
    const win = m.win || [m.t - 40, m.t + 30], seg = range(win[0], win[1]);
    const onGround = m.pos ? !!m.pos.gnd : seg.length ? !!seg[Math.floor(seg.length / 2)].gnd : true;
    if (m.kind === 'landing') { box.appendChild(sideView(m, seg)); if (m.td || m.gate) box.appendChild(topView(m, seg)); return; }   // an early go-around: never lined up on final, so no view from above
    if (m.kind === 'takeoff') { box.appendChild(topView(m, seg, true)); box.appendChild(sideView(m, seg, true)); return; }
    if (onGround) taxiView(box, m, seg); else patternView(box, m, seg);
  }
  function preTable(m) {
    const its = m.items.map((x) => S.items.find((i) => i.id === x)).filter(Boolean);
    return `<div class="pre"><p class="sub">The walkaround (POH Section 4 checks) and the engine start.</p><ul class="its small">${its.map((i) => `<li class="r-${i.res}"><i>${RES[i.res][0]}</i><span><b>${esc(i.title.replace(/^Walkaround: /, ''))}</b> ${esc(i.note)}</span></li>`).join('')}</ul></div>`;
  }
  // a scrubber under a picture: move the marker along the recorded track
  function scrubber(box, seg, place, t0) {
    if (seg.length < 2) return;
    const w = document.createElement('div'); w.className = 'scrub';
    const k = Math.max(0, seg.findIndex((r) => r.t >= t0));
    w.innerHTML = `<input type="range" min="0" max="${seg.length - 1}" value="${k}" aria-label="Move along the recorded track"><span></span>`;
    const inp = w.querySelector('input'), lab = w.querySelector('span');
    const go = () => { const r = seg[+inp.value]; place(r); lab.textContent = `${fmtT(r.t)} · ${whereTxt(r)}`; };
    inp.addEventListener('input', go); box.appendChild(w); go();
  }
  function taxiView(box, m, seg) {
    const dg = createDiagram(AP); dg.svg.classList.add('ddg');
    if (m.route && m.route.ids && m.route.ids.length) dg.showRoute(m.route.ids, m.route.stop); else dg.clearRoute();
    // taxiway names above the route line, the track and the airplane above them
    const you = dg.svg.querySelector('.ac.you'), g = document.createElementNS(NS, 'g');
    dg.svg.querySelectorAll('.twl').forEach((n) => dg.svg.insertBefore(n, you)); dg.svg.insertBefore(g, you);
    // taxiing only: the takeoff roll and the landing rollout (on the runway above 20 kt) are the flying views' job
    const pts = seg.filter((r) => r.gnd && !(r.wh && r.wh[0] === 'R' && r.gs > 20));
    if (pts.length > 1) { const pl = document.createElementNS(NS, 'polyline'); pl.setAttribute('points', pts.map((r) => `${r.x.toFixed(1)},${(-r.y).toFixed(1)}`).join(' ')); pl.setAttribute('class', 'trk'); g.appendChild(pl); }
    // the place of each mistake in this moment
    for (const id of m.items) { const it = S.items.find((i) => i.id === id); if (!it || it.res === 'ok') continue; const r = at(it.t); if (!r) continue; const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', r.x); c.setAttribute('cy', -r.y); c.setAttribute('r', 14); c.setAttribute('class', 'bad'); g.appendChild(c); }
    const hold = (m.items.map((x) => S.items.find((i) => i.id === x)).find((i) => i && i.hold) || {}).hold;
    if (hold) dg.highlight(hold.x, hold.y); else dg.highlight(null);
    // zoom to the track and the route's end
    const xs = pts.map((r) => r.x), ys = pts.map((r) => r.y); if (m.pos) { xs.push(m.pos.x); ys.push(m.pos.y); }
    if (xs.length) { const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); const k = Math.min(2, Math.max(0.5, Math.max((x1 - x0 + 120) / 560, (y1 - y0 + 160) / 860))); dg.zoom({ x: (x0 + x1) / 2, y: (y0 + y1) / 2 }, k); }
    const wrap = document.createElement('div'); wrap.className = 'dgw'; wrap.appendChild(dg.svg); box.appendChild(wrap);
    const lg = document.createElement('p'); lg.className = 'legend'; lg.innerHTML = `${m.route && m.route.ids && m.route.ids.length ? '<span class="k route"></span>the route you were given ' : ''}<span class="k trk"></span>where the airplane went <span class="k you"></span>the airplane${hold ? ' <span class="k hold"></span>the hold line' : ''}`;
    box.appendChild(lg);
    scrubber(box, pts.length > 1 ? pts : seg, (r) => dg.setYou({ x: r.x, y: r.y, hdg: r.hdg, s: 1.6 }), m.t);
  }
  // the pattern from above: the runway, the track, you and the other airplanes
  function patternView(box, m, seg) {
    const X0 = -1700, X1 = 700, Y0 = -2800, Y1 = 2300, W = 360, H = W * (Y1 - Y0) / (X1 - X0);
    const sx = (x) => ((x - X0) / (X1 - X0)) * W, sy = (y) => H - ((y - Y0) / (Y1 - Y0)) * H;
    const all = range((R.parts[0] || { t: 0 }).t, S.end).filter((r) => !r.gnd);
    let s = `<svg viewBox="0 0 ${W} ${H.toFixed(0)}" class="pmap" role="img" aria-label="The traffic pattern from above"><rect width="${W}" height="${H}" fill="#2f4a2a"/>`;
    s += `<line x1="${sx(-1150)}" y1="${sy(-3300)}" x2="${sx(-1150)}" y2="${sy(3700)}" stroke="#6e6a62" stroke-width="3"/><circle cx="${sx(-1200)}" cy="${sy(-1150)}" r="4" fill="#d9d2c3"/>`;
    s += `<line x1="${sx(0)}" y1="${sy(0)}" x2="${sx(0)}" y2="${sy(1524)}" stroke="#3d3f42" stroke-width="6"/><line x1="${sx(-560)}" y1="${sy(1000)}" x2="${sx(400)}" y2="${sy(1000)}" stroke="#3d3f42" stroke-width="4"/>`;
    s += `<text x="${sx(14)}" y="${sy(-60)}" class="pl">36</text>`;
    if (all.length > 1) s += `<polyline points="${all.map((r) => `${sx(r.x).toFixed(1)},${sy(r.y).toFixed(1)}`).join(' ')}" class="trk dim"/>`;
    if (seg.length > 1) s += `<polyline points="${seg.filter((r) => !r.gnd).map((r) => `${sx(r.x).toFixed(1)},${sy(r.y).toFixed(1)}`).join(' ')}" class="trk"/>`;
    s += `<g id="db-oth"></g><g id="db-you" class="acm"><path d="M0,-9 L6,7 L0,3 L-6,7 Z"/></g></svg>`;
    box.innerHTML = s;
    const you = box.querySelector('#db-you'), oth = box.querySelector('#db-oth');
    const place = (r) => {
      you.setAttribute('transform', `translate(${sx(r.x).toFixed(1)},${sy(r.y).toFixed(1)}) rotate(${r.hdg})`);
      const near = (R.oth || []).filter((q) => Math.abs(q[0] - r.t) <= 0.6);
      oth.innerHTML = near.map((q) => `<g transform="translate(${sx(q[2]).toFixed(1)},${sy(q[3]).toFixed(1)}) rotate(${q[5]})" class="acm oth"><path d="M0,-8 L5,6 L0,3 L-5,6 Z"/><text x="8" y="4" transform="rotate(${-q[5]})">${esc(WHO[q[1]] || q[1])}${q[4] > 1 ? ` ${Math.round((q[4]) * M2FT / 100) * 100} ft` : ''}</text></g>`).join('');
    };
    const lg = document.createElement('p'); lg.className = 'legend'; lg.innerHTML = '<span class="k trk"></span>your track around this moment <span class="k you"></span>you <span class="k oth"></span>other airplanes (where the radio placed them)'; box.appendChild(lg);
    scrubber(box, seg.filter((r) => !r.gnd).length > 1 ? seg.filter((r) => !r.gnd) : seg, place, m.t);
  }
  // the approach from the side: height above the field against distance from the threshold, with a 3° path to the aim point
  function sideView(m, seg, climb) {
    // an approach: only the final leg and what follows it straight ahead (heading within 70° of north, near the centreline),
    // so the base turn and a go-around's circuit do not fold back over the profile
    const hd = (r) => Math.abs((((r.hdg % 360) + 540) % 360) - 180);
    const pts = seg.filter((r) => (climb ? Math.abs(r.x) < 900 : Math.abs(r.x) < 300 && hd(r) < 70));
    const yMin = climb ? -100 : Math.max(-3200, Math.min(-600, ...pts.map((r) => r.y))), yMax = climb ? Math.max(1800, ...pts.map((r) => r.y)) : Math.max(900, ...pts.filter((r) => r.gnd).map((r) => r.y + 150));
    const hMax = Math.max(400, ...pts.map((r) => r.agl * M2FT)) * 1.1, W = 560, H = 210, L = 46, B = 26;
    const sx = (y) => L + ((y - yMin) / (yMax - yMin)) * (W - L - 8), sy = (h) => H - B - (h / hMax) * (H - B - 10);
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'side'); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', climb ? 'The takeoff and climb seen from the side' : 'The approach seen from the side, with a 3 degree path');
    let s = `<rect x="${L}" y="0" width="${W - L}" height="${H - B}" fill="#1d2a35"/>`;
    for (let h = 0; h <= hMax; h += hMax > 900 ? 500 : 200) s += `<line x1="${L}" x2="${W}" y1="${sy(h)}" y2="${sy(h)}" class="grid"/><text x="${L - 4}" y="${sy(h) + 4}" class="ax" text-anchor="end">${h}</text>`;
    s += `<text x="4" y="12" class="ax">ft</text>`;
    s += `<rect x="${sx(0)}" y="${H - B}" width="${sx(Math.min(1524, yMax)) - sx(0)}" height="6" fill="#9aa2a9"/><text x="${sx(0)}" y="${H - 6}" class="ax">threshold</text>`;
    if (!climb) {
      const aim = 150, y3 = Math.max(yMin, aim - (hMax / M2FT) / Math.tan(3 * D2R));
      s += `<line x1="${sx(y3)}" y1="${sy((aim - y3) * Math.tan(3 * D2R) * M2FT)}" x2="${sx(aim)}" y2="${sy(0)}" class="gp"/>`;
      s += `<line x1="${L}" x2="${W}" y1="${sy(300)}" y2="${sy(300)}" class="gate"/><text x="${L + 4}" y="${sy(300) - 4}" class="ax">300 ft: stable?</text>`;
    }
    const tr = pts.filter((r) => r.y >= yMin && r.y <= yMax);
    if (tr.length > 1) s += `<polyline points="${tr.map((r) => `${sx(r.y).toFixed(1)},${sy(r.agl * M2FT).toFixed(1)}`).join(' ')}" class="trk"/>`;
    const td = m.td;
    if (td) {
      // a short word beside the dot, above the runway, where the approach line never goes; the numbers are in the caption
      const tx = sx(td.y), right = W - tx > 76;
      s += `<circle cx="${tx}" cy="${sy(0)}" r="6" class="${td.kind === 'hard' || td.noseFirst ? 'bad' : 'tdm'}"/><text x="${right ? tx + 9 : tx - 9}" y="${sy(0) - (right ? 9 : 22)}" class="lbl" text-anchor="${right ? 'start' : 'end'}">touchdown</text>`;
    }
    if (m.ga) { const g = at(m.ga.t); if (g) s += `<circle cx="${sx(g.y)}" cy="${sy(g.agl * M2FT)}" r="6" class="gam"/><text x="${sx(g.y) + 8}" y="${sy(g.agl * M2FT) - 8}" class="lbl">go-around</text>`; }
    if (m.gate && !climb) { const g = at(m.gate.t); if (g) s += `<circle cx="${sx(g.y)}" cy="${sy(g.agl * M2FT)}" r="5" class="${m.gate.fails.length ? 'bad' : 'okm'}"/>`; }
    s += `<g class="acm" id="sv-you"><circle r="5"/></g>`;
    svg.innerHTML = s;
    const wrap = document.createElement('div'); wrap.className = 'pv'; wrap.innerHTML = `<p class="cap">${climb ? 'From the side: the takeoff and the climb' : 'From the side: your height against a 3° path to a point 500 ft past the threshold'}${td ? `. Touchdown ${Math.round(td.y * M2FT).toLocaleString('en-US')} ft past the threshold, ${Math.round(td.fpm)} ft/min down.` : ''}</p>`; wrap.appendChild(svg);
    const you = svg.querySelector('#sv-you');
    if (tr.length > 1) scrubber(wrap, tr, (r) => you.setAttribute('transform', `translate(${sx(r.y).toFixed(1)},${sy(r.agl * M2FT).toFixed(1)})`), m.td ? m.td.t : m.t);
    return wrap;
  }
  // the runway from above, sideways distances stretched so a few feet show
  function topView(m, seg, roll) {
    const pts = seg.filter((r) => Math.abs(r.x) < 120 && r.y > -3200 && r.y < 1700);
    const yMin = roll ? -60 : Math.max(-3200, Math.min(-400, ...pts.map((r) => r.y))), yMax = roll ? 1600 : Math.max(900, ...pts.filter((r) => r.gnd).map((r) => r.y + 150));
    const W = 560, H = 120, L = 46, xr = 45;
    const sx = (y) => L + ((y - yMin) / (yMax - yMin)) * (W - L - 8), sy = (x) => H / 2 + (x / xr) * (H / 2 - 8);
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'side'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'The runway from above, sideways distances stretched');
    let s = `<rect x="${L}" y="0" width="${W - L}" height="${H}" fill="#2f4a2a"/><rect x="${sx(0)}" y="${sy(-15.24)}" width="${sx(Math.min(1524, yMax)) - sx(0)}" height="${sy(15.24) - sy(-15.24)}" fill="#3d3f42"/>`;
    s += `<line x1="${sx(0)}" x2="${sx(Math.min(1524, yMax))}" y1="${sy(0)}" y2="${sy(0)}" stroke="#eee" stroke-dasharray="8 8"/><text x="4" y="${sy(-15.24) + 4}" class="ax">left</text><text x="4" y="${sy(15.24) + 4}" class="ax">right</text>`;
    const tr = pts.filter((r) => r.y >= yMin && r.y <= yMax && (!roll || r.gnd || r.agl < 60));
    if (tr.length > 1) s += `<polyline points="${tr.map((r) => `${sx(r.y).toFixed(1)},${sy(Math.max(-xr, Math.min(xr, r.x))).toFixed(1)}`).join(' ')}" class="trk"/>`;
    if (m.td) s += `<circle cx="${sx(m.td.y)}" cy="${sy(m.td.x)}" r="5" class="tdm"/>`;
    s += `<g class="acm" id="tv-you"><circle r="4.5"/></g>`;
    svg.innerHTML = s;
    const wrap = document.createElement('div'); wrap.className = 'pv'; const k = Math.round(((H / 2 - 8) / xr) / ((W - L - 8) / (yMax - yMin))); wrap.innerHTML = `<p class="cap">From above: the runway (100 ft wide) and your track, sideways distances stretched ${k} times</p>`; wrap.appendChild(svg);
    const you = svg.querySelector('#tv-you');
    if (tr.length > 1) scrubber(wrap, tr, (r) => you.setAttribute('transform', `translate(${sx(r.y).toFixed(1)},${sy(Math.max(-xr, Math.min(xr, r.x))).toFixed(1)})`), m.td ? m.td.t : m.t);
    return wrap;
  }
  return { show, close, pick, get sel() { return sel; }, get S() { return S; }, get R() { return R; } };
}
void VAL;
