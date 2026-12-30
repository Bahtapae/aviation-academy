// Section 7, Airports and Radio: the page. One 3D stage (the two FICTIONAL airports and the Cessna 172S), the radios,
// the airport diagram, the transcript and the airport entries, shared by everything on the page: the Study
// activities (study.js and the lessons), and the taxi-and-radio warm-up from Stage 1 (preview.js).
// Whatever is running (an activity part or the warm-up) is a "run". Leaving it kills the run: its sound stops, its
// timers and waits end, and nothing it started can speak or move after the next one begins.
import * as Q from '../../../assets/ready/qcard.js';
import AP from './airports.json';
import { createScene } from './scene.js';
import { createRadio, fmt, parseFreq } from './radio.js';
import { createDiagram } from './diagram.js';
import { createBoard } from './pattern.js';
import { LINES, PIECES, writtenOf, piecesInText } from './script.js';
import { preview } from './preview.js';
import { ACTS, PART_NAMES, makeLesson } from './study.js';
import { makeRenderer, trackLoads, initFallback, threeReady, fail as fail3d, isFallback } from '../fallback3d.js';
import FBP from './fb-pics.json';
import { createTest } from './test.js';
import { flight } from './flight.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rawSleep = (ms) => new Promise((r) => setTimeout(r, window.__AP_FAST ? Math.min(ms, 30) : ms));
export const ABORT = { abort: true };
const KEY = 'aviation-academy-airports-v1';
const STN = {
  KXYZ: { 125650: 'Aviationary ATIS', 121700: 'Aviationary Ground', 118300: 'Aviationary Tower', 122950: 'Aviationary UNICOM', 122800: 'Cedar Flats CTAF (too far away to hear)', 119025: 'Cedar Flats AWOS (too far away to hear)', 121500: 'Emergency (guard)' },
  KXYW: { 122800: 'Cedar Flats CTAF', 119025: 'Cedar Flats AWOS', 125650: 'Aviationary ATIS (too far away to hear)', 121700: 'Aviationary Ground (too far away to hear)', 118300: 'Aviationary Tower (too far away to hear)', 122950: 'Aviationary UNICOM (too far away to hear)', 121500: 'Emergency (guard)' },
};

// ---------------- saved progress ----------------
const store = (() => { let d; try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { d = {}; } d.lessons ||= {}; return d; })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* private mode */ } };
const doneParts = (id) => ((store.lessons[id] || {}).done || []);
function markDone(id, pi) { const l = (store.lessons[id] ||= { done: [] }); if (!l.done.includes(pi)) l.done.push(pi); l.at = Date.now(); store.last = id; save(); }

// ---------------- without 3D ----------------
// The panel keeps working: the airport diagram, the radio and its Transcript tab, the airport information, every card
// and question. The 3D area shows a picture of the same view (models/fb/ap, capture-ap-fb.cjs): each Test question's
// scene as it is asked and each Study part as it opens. The flight needs the windshield, so it says so and offers the
// rest. On the home and result pages only the message and Retry 3D show, above the page.
function apFallback() {
  const FBH = new Set(FBP.have || []), FBM = (window.__AA_MODELS || '../walkaround/models/') + 'fb/ap/';
  let key = null, timer = 0;
  const keyNow = () => {
    if (document.body.dataset.fbdead) return 'dead';
    const h = location.hash, A = window.__ap, full = !$('#home').hidden || !$('#page').hidden;
    if (full) return 'page';
    let m = /^#study\/(\w+)\/(\d+)/.exec(h); if (m) return `s-${m[1]}-${m[2]}`;
    if (/^#test\/(run|review)/.test(h)) return A && A.tq ? `q-${A.tq.id}` : 'wait';
    if (/^#flight/.test(h)) return 'flight';
    return A && A.S ? 'other' : 'wait';
  };
  const draw = (box, k) => {
    document.body.classList.toggle('fb-top', k === 'page');
    if (k === 'page') { box.innerHTML = ''; return; }
    if (FBH.has(k)) box.innerHTML = `<figure class="fbpic"><img src="${FBM}${k}.webp" alt="${k.startsWith('q-') ? 'The scene this question sets up, from the 3D view' : 'This part’s opening view, from the 3D view'}"><figcaption>${k.startsWith('q-') ? 'The scene the question sets up.' : 'The view as this part opens.'} The diagram, the radio and its Transcript are in the panel, and work as usual.</figcaption></figure>`;
    else if (k === 'flight') box.innerHTML = '<div class="fb-card fb-need"><h3>The flight needs the 3D view</h3><p>Finding the airplane you are told to follow, and seeing the signs and the runway from the seat, is the point of the flight, so it waits for 3D. Retry 3D above, or practice the same calls and clearances in Study and the Test, which work with pictures.</p><p><a class="btn primary" href="#study">Go to Study</a> <a class="btn" href="#test">Go to the Test</a></p></div>';
    else if (k === 'wait') box.innerHTML = '<div class="fb-card"><p>Getting the airport ready…</p></div>';
    else if (k === 'dead') box.innerHTML = '<div class="fb-card fb-need"><h3>The airport didn’t download</h3><p>Study, the Test and the flight are all set at these airports, built from the airport files that didn’t arrive, so they can’t start without them. Check the connection and press Retry 3D, or <a href="../course/airports/">go back to the course</a>.</p></div>';
    else box.innerHTML = '<div class="fb-card"><h3>Use the diagram and the transcript</h3><p>This view’s picture isn’t available. The airport diagram, the radio and its Transcript tab are in the panel, and work as usual.</p></div>';
  };
  const tick = () => { clearTimeout(timer); if (!isFallback()) return; timer = setTimeout(tick, 300); const k = keyNow(); if (k === key) return; key = k; const box = document.querySelector('#fb3d .fb3d-alt'); if (box) draw(box, k); };
  initFallback({ page: 'airports', stage: $('#stage'), host: document.body, cls: 'ap-fb', what: 'the airport diagram, the transcript and a picture of each scene', alt: (b) => { key = keyNow(); draw(b, key); tick(); }, onShow: () => { document.body.classList.add('no3d'); $('#veil').hidden = true; tick(); } });
}

export async function start() {
  const stage = $('#stage');
  $('#veil').hidden = false;
  let S;
  trackLoads();
  apFallback();
  try { S = await createScene({ stage, makeRenderer }); } catch (e) { $('#veil').innerHTML = `<div><b>The 3D airport could not load.</b>${esc(e.message)}</div>`; document.body.dataset.fbdead = '1'; fail3d('model'); throw e; }
  $('#veil').hidden = true; requestAnimationFrame(() => requestAnimationFrame(threeReady));
  const radio = createRadio(); S.radio(radio.R);
  let log = [];

  // ---------------- diagram (Aviationary Field) and board (Cedar Flats from above) ----------------
  let onEdge = null, onHold = null, onSpot = null, onPlace = null, onSlot = null, onKey = null;
  const dg = createDiagram(AP.KXYZ, { onEdge: (id) => onEdge && onEdge(id), onHold: (id) => onHold && onHold(id), onSpot: (n) => onSpot && onSpot(n), onPlace: (id) => onPlace && onPlace(id) });
  $('#dgwrap').appendChild(dg.svg);
  const bd = createBoard(AP.KXYW, { onSlot: (id) => onSlot && onSlot(id) });
  $('#bdwrap').appendChild(bd.svg);
  $('#dgzoom').addEventListener('click', () => { const z = $('#dgzoom').getAttribute('aria-pressed') !== 'true'; $('#dgzoom').setAttribute('aria-pressed', String(z)); dg.zoom(z ? S.pose : null); });
  let apNow = 'KXYZ';
  async function useAp(id) {
    if (id !== apNow) { $('#veil').hidden = false; $('#veil').innerHTML = `<div><b>Loading ${esc(AP[id].name)}…</b>(fictional)</div>`; try { await S.useAirport(id); } finally { $('#veil').hidden = true; } }
    apNow = id; radio.setStations(STN[id]); $('#dgwrap').hidden = id !== 'KXYZ'; $('#bdwrap').hidden = id !== 'KXYW'; $('#dgname').textContent = id === 'KXYZ' ? 'Airport diagram (north up)' : 'Cedar Flats from above (north up)';
    $('#dgzoom').hidden = id !== 'KXYZ'; $('#dgkey').hidden = id !== 'KXYZ'; $('#bdkey').hidden = id !== 'KXYW'; document.body.dataset.ap = id;
  }

  // ---------------- airport info (Chart Supplement style) ----------------
  // a Test answer can mark the words in the entries that decide it (infoMark); kill() takes the marks away
  let infoMarks = [];
  const markLine = (t) => { let h = esc(t); for (const m of infoMarks) { const e = esc(m); if (h.includes(e)) h = h.split(e).join(`<mark>${e}</mark>`); } return h; };
  const entry = (K) => `<h3>${esc(K.chart.title)}</h3><pre>${K.chart.lines.map(markLine).join('\n')}</pre>`;
  const drawInfo = () => { $('#info').innerHTML = `<p class="fict">FICTIONAL airports, made for this course. Each diagram, its entry here, the 3D airport and the radio all come from one data file, so they agree with each other. They are not real airports and not for navigation.</p>${entry(AP.KXYZ)}${entry(AP.KXYW)}`; };
  drawInfo();
  function infoMark(list) { infoMarks = (list || []).filter(Boolean); drawInfo(); }
  // outline a control (the deciding evidence of a Test question); kill() takes it away
  const evHi = (sel) => { for (const e of $$(sel)) e.classList.add('evhi'); };

  // ---------------- radio panel ----------------
  const rp = $('#radio');
  function drawRadio() {
    const R = radio.R;
    for (const k of ['com1', 'com2']) {
      const box = $(`[data-com="${k}"]`, rp); $('.act', box).textContent = fmt(R[k].act); const sb = $('.sby', box); if (document.activeElement !== sb) sb.value = fmt(R[k].sby);
      $('.vol', box).value = String(Math.round(R[k].vol * 100)); $('.who', box).textContent = radio.stationOf(R[k].act) || 'nothing on this frequency here';
    }
    for (const b of $$('[data-mic]', rp)) b.setAttribute('aria-pressed', String(R.mic === b.dataset.mic));
    for (const b of $$('[data-rx]', rp)) b.setAttribute('aria-pressed', String(!!R.rx[b.dataset.rx]));
    $('#mini').innerHTML = ['com1', 'com2'].map((k) => `<span class="${R.mic === k ? 'mic' : ''} ${R.rx[k] ? 'rx' : 'off'}">${k.toUpperCase()} ${fmt(R[k].act)}${R.mic === k ? ' <svg class="ic" viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>' : ''}${R.rx[k] ? '' : ' (not listening)'}</span>`).join('') + (R.tx ? '<span class="tx">TRANSMITTING</span>' : '');
    R.dirty = true;
  }
  rp.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; radio.unlock(); const k = b.closest('[data-com]')?.dataset.com;
    if (b.dataset.flip) radio.flip(k); if (b.dataset.tune) { const [m, kh] = b.dataset.tune.split(',').map(Number); radio.tune(k, m, kh); }
    if (b.dataset.mic) radio.setMic(b.dataset.mic); if (b.dataset.rx) radio.setRx(b.dataset.rx, !radio.R.rx[b.dataset.rx]);
  });
  // the microphone button pressed with nothing said (it sits under the radio panel, so it has its own listener)
  $('#keymic').addEventListener('click', () => { radio.unlock(); const n = radio.key(); $('#keyn').textContent = `${n} press${n === 1 ? '' : 'es'} in the last 5 seconds on ${fmt(radio.micFreq())}`; });
  rp.addEventListener('change', (e) => { const t = e.target, k = t.closest('[data-com]')?.dataset.com; if (t.classList.contains('sby')) { const f = parseFreq(t.value); if (f) radio.setSby(k, f); else t.value = fmt(radio.R[k].sby); } });
  rp.addEventListener('input', (e) => { const t = e.target, k = t.closest('[data-com]')?.dataset.com; if (t.classList.contains('vol')) radio.setVol(k, +t.value / 100); });
  $('#mini').addEventListener('click', () => tab('radio'));
  radio.on((ev, d) => {
    if (ev === 'state') drawRadio();
    if (ev === 'start') caption(d);
    if (ev === 'word') captionWord(d);
    if (ev === 'end') captionEnd(d);
    if (ev === 'voices' || ev === 'state') drawVoices();
    if (ev === 'key' && onKey) onKey(d);
  });
  // which voices you hear: recorded (open neural voices, the default) or this device's own
  let vShown = '';
  function drawVoices() {
    const v = radio.voiceInfo(), d = v.device; let h;
    if (v.mode === 'rec') h = `Recorded voices: computer-generated with an open neural voice model and filtered to sound like a radio. They are not real controllers or pilots. What you type yourself is read by this device's voice (${esc(d.me || 'none found, so it is shown as text only')}).`;
    else h = `This device's voices: controllers — ${esc(d.gnd || 'none')}; other pilots — ${esc(d.other || 'none')}; you — ${esc(d.me || 'none')}.`;
    h += ` <span class="vmode">Voices: <button data-vmode="rec" aria-pressed="${v.mode === 'rec'}">Recorded</button><button data-vmode="device" aria-pressed="${v.mode === 'device'}">This device</button></span>`;
    if (h !== vShown) { $('#voices').innerHTML = h; vShown = h; }
  }
  $('#voices').addEventListener('click', (e) => { const b = e.target.closest('[data-vmode]'); if (b) { radio.unlock(); radio.setVoiceMode(b.dataset.vmode); } });
  drawVoices();
  drawRadio();

  // ---------------- captions and transcript ----------------
  const cap = $('#cap'); let capLine = null;
  const WHO = { gnd: 'Ground', twr: 'Tower', atis: 'ATIS', awos: 'AWOS', other: 'N127AV', me: 'You' };
  function caption(d) {
    capLine = d.line; cap.hidden = false; cap.classList.remove('old');
    cap.innerHTML = `<div class="who">${d.replay ? 'Replay · ' : ''}${esc(d.line.name || d.role)} · ${esc(fmt(d.line.freq))} ${esc(d.station || '')}</div><div class="txt">${d.line.clipped ? '<span class="stat">▒▒▒ </span>' : ''}${spans(d.line)}${d.line.clipped ? '<span class="stat"> ▒▒▒</span>' : ''}</div>`;
    if (!d.replay && (!d.line.loop || !log.some((l) => l.id === d.line.id))) addLog(d.line);
  }
  function spans(line, hi) { let i = 0; return line.parts.map((p) => { const s = `<span data-i="${i}" class="${p.key ? 'k-' + p.key : ''} ${hi && p.key && hi.includes(p.key) ? 'hi' : ''}">${esc(p.t)}</span>`; i += p.t.length; return s; }).join(''); }
  function captionWord(d) { if (d.line !== capLine) return; for (const s of $$('.txt span[data-i]', cap)) s.classList.toggle('said', +s.dataset.i <= d.i); }
  function captionEnd(d) { if (d.line !== capLine) return; for (const s of $$('.txt span', cap)) s.classList.add('said'); setTimeout(() => { if (capLine === d.line) cap.classList.add('old'); }, 2500); cap.classList.remove('old'); }
  function addLog(line, note) {
    log.push({ id: line.id, line }); const li = document.createElement('li'); li.className = 'w-' + line.who;
    li.innerHTML = `<div class="lh"><b>${esc(line.name || WHO[line.who] || line.role || line.who)}</b> <span>${fmt(line.freq)}</span> <button class="link" data-replay="${log.length - 1}">Replay</button></div><div class="lt">${line.clipped ? '▒▒▒ ' : ''}${spans(line)}${line.clipped ? ' ▒▒▒' : ''}</div><div class="lw">${esc(writtenOf(line))}</div>${note ? `<div class="ln">${esc(note)}</div>` : ''}`;
    $('#log').appendChild(li); $('#log').scrollTop = 1e9; $('#logcount').textContent = String(log.length);
  }
  function clearLog() { log = []; $('#log').textContent = ''; $('#logcount').textContent = '0'; cap.hidden = true; capLine = null; if (window.__ap) window.__ap.log = log; }
  $('#log').addEventListener('click', (e) => { const b = e.target.closest('[data-replay]'); if (!b) return; radio.unlock(); replay(log[+b.dataset.replay].line); });
  async function replay(line, hi) {
    // replays are side tone: you hear them whatever the radios are set to (it is the page replaying, not the radio)
    const p = radio.say(line, { sidetone: true, replay: true }); if (hi && cap.querySelector('.txt')) { cap.querySelector('.txt').innerHTML = spans(line, hi); } return p;
  }

  // ---------------- tabs ----------------
  function tab(t) { for (const b of $$('#tabs button')) { b.setAttribute('aria-selected', String(b.dataset.tab === t)); b.tabIndex = b.dataset.tab === t ? 0 : -1; } for (const s of $$('.tabp')) s.hidden = s.id !== 'tab-' + t; }
  $('#tabs').addEventListener('click', (e) => { const b = e.target.closest('button[data-tab]'); if (b) tab(b.dataset.tab); });
  // arrow keys move between the tabs, as in every tab list
  $('#tabs').addEventListener('keydown', (e) => { const L = $$('#tabs button'), i = L.indexOf(document.activeElement); if (i < 0) return; const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: L.length - 1 }[e.key]; if (n == null) return; e.preventDefault(); const b = L[(n + L.length) % L.length]; tab(b.dataset.tab); b.focus(); });

  // ---------------- view controls ----------------
  const setTod = (t) => { S.setTod(t); document.body.dataset.tod = t; for (const b of $$('#tod button')) b.setAttribute('aria-pressed', String(b.dataset.tod === t)); };
  $('#tod').addEventListener('click', (e) => { const b = e.target.closest('button[data-tod]'); if (b && !document.body.dataset.todlock) setTod(b.dataset.tod); });
  let shots = {};
  const setView = (v, shot) => { S.setView(v, shot ? (typeof shot === 'string' ? shots[shot] : shot) : null); for (const b of $$('#vw button')) b.setAttribute('aria-pressed', String(b.dataset.vw === v)); };
  $('#vw').addEventListener('click', (e) => { const b = e.target.closest('button[data-vw]'); if (b) { setView(b.dataset.vw); } });

  // binoculars: a narrow field of view from the seat, for reading signs and lights that are far away
  function setZoom(on, hfov = 22) { S.st.hfov = on ? hfov : 74; $('#zoom').setAttribute('aria-pressed', String(!!on)); document.body.classList.toggle('zoomed', !!on); }
  $('#zoom').addEventListener('click', () => setZoom($('#zoom').getAttribute('aria-pressed') !== 'true'));
  // a line above the 3D view that says where you are in the scenario (on the ground, in flight, ...)
  function banner(text, cls = '') { const b = $('#ctx'); b.hidden = !text; b.className = 'placard ' + cls; b.textContent = text || ''; }
  const lockTod = (on) => { if (on) document.body.dataset.todlock = '1'; else delete document.body.dataset.todlock; };

  // ---------------- things drawn over the 3D view: labels on signs, lights and airplanes; the "in sight" ring; heading ----------------
  const over = $('#over'), ring = $('#ring'), hud = $('#hud'); let marks = [], ringTol = 0, hudOn = true;
  function setMarks(list) { marks = list || []; over.textContent = ''; for (const m of marks) { const d = document.createElement('div'); d.className = 'mk ' + (m.cls || ''); d.innerHTML = `<span>${m.html || esc(m.text || '')}</span>`; over.appendChild(d); m.el = d; } }
  function drawOver() {
    for (const m of marks) { const p = m.at ? m.at() : m; const q = p ? S.project(p.x, p.y, p.z || 0) : null; if (!q || !q.onScreen) { m.el.style.display = 'none'; continue; } m.el.style.display = ''; m.el.style.transform = `translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px)`;
      const t = m.el.firstElementChild, half = (m.w ??= t.offsetWidth) / 2 + 6, W = stage.clientWidth, dx = q.x < half ? half - q.x : q.x > W - half ? W - half - q.x : 0; if (m.dx !== dx) { m.dx = dx; t.style.translate = dx ? `${dx.toFixed(0)}px 0` : ''; } }   // a name near the edge stays readable
    if (ringTol) { const r = ringTol * stage.clientWidth / (S.st.hfov || 74) * 1.08; ring.style.width = ring.style.height = (2 * r).toFixed(0) + 'px'; }
    if (hudOn) { const p = S.pose, h = Math.round(((p.hdg % 360) + 360) % 360) || 360, card = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'][Math.round(h / 45) % 8]; const txt = `Heading ${String(h).padStart(3, '0')}° (${card})` + (p.z > 3 ? ` · ${(Math.round((AP[apNow].elev_ft + p.z / 0.3048) / 10) * 10).toLocaleString('en-US')} ft` : ''); if (hud.textContent !== txt) hud.textContent = txt; }
  }
  const setRing = (tol) => { ringTol = tol || 0; ring.hidden = !ringTol; };
  const setHud = (on) => { hudOn = on; hud.hidden = !on; };

  // ---------------- per-frame work of the run, and the faster-taxi button ----------------
  let fast = 1; const ticks = new Set();
  S.onFrame((dt, t) => { for (const f of ticks) f(dt * fast, t, dt); drawOver(); });
  $('#ff').addEventListener('click', () => { fast = fast === 1 ? 3 : 1; $('#ff').setAttribute('aria-pressed', String(fast > 1)); });

  // ---------------- the task card ----------------
  // the question card of the whole course (assets/ready/qcard.js). What is going on stands in a grey box, the question (the
  // paragraph marked class="do") is the biggest thing under it, then one line that says what to do, the answers, the result.
  // The orange button is always at the bottom of the panel (#qfoot), also when you scroll to the diagram.
  const card = $('#task'), foot = $('#qfoot');
  let answer = null, list = null, picked = null, told = false; const tried = new Set();
  const push = (b, el) => { const n = document.createElement('button'); n.type = 'button'; n.className = b.primary ? 'primary' : ''; n.textContent = b.t; if (b.key) n.dataset.key = b.key; if (b.id) n.dataset.btn = b.id; n.addEventListener('click', b.go || (() => answer && answer({ button: b.id }))); el.appendChild(n); el.hidden = false; return n; };
  const main = (b) => { foot.textContent = ''; foot.hidden = !b; if (!b) return null; const el = push({ ...b, primary: true }, foot), res = $('#fb .qc-res', card); if (res) Q.reveal($('#panel'), res); return el; };
  const more = (b) => push(b, $('#more', card));
  function drawAnswers(o = {}) { const el = $('#ans', card); if (el && list) el.innerHTML = Q.answers(list.map((x) => (!o.done && o.wrong?.has(x.k) ? { ...x, st: 'wrong', off: true } : o.also != null ? { ...x, right: x.k === o.also } : x)), { at: 'data-i', picked: o.picked ?? null, done: !!o.done }); if (o.done) $('.qc', card)?.setAttribute('data-done', ''); }
  function show(o) {
    const t = document.createElement('div'); t.innerHTML = o.html || ''; const q = t.querySelector('.do'), step = o.stepHtml ? (/class="qc-top/.test(o.stepHtml) ? o.stepHtml : `<div class="step">${o.stepHtml}</div>`) : `<div class="step">${esc(o.step || '')}</div>`;
    let body = `<h2>${esc(o.title)}</h2>${o.html || ''}`;
    if (q || o.sit) {
      let rest = ''; if (q) { while (q.nextSibling) { const n = q.nextSibling; n.remove(); if (o.choices && n.nodeName === 'DETAILS') { q.before(n); continue; } rest += n.outerHTML || ''; } q.remove(); }
      const then = q && /\s*Then press (Check|the red bar[^.]*)\.$/.exec(q.innerHTML), ask = q ? (then && then[1] === 'Check' ? q.innerHTML.slice(0, then.index) : q.innerHTML) : '';
      const what = o.todo || (o.choices ? Q.one(ask) : (o.buttons || []).some((b) => b.id === 'check') ? 'Then press Check.' : '');
      body = `<section class="qc-sit"><h3>${esc(o.title)}</h3>${t.innerHTML}</section>${q ? Q.ask(ask, { html: true }) : ''}${q ? Q.todo(what, true) : ''}${rest}`;
    }
    card.innerHTML = `<div class="qc">${step}${body}<div class="acts" id="acts"><div id="ans"></div><div class="fb" id="fb" aria-live="polite"></div><div class="qc-more" id="more" hidden></div></div></div>`;
    list = (o.choices || []).map((c, k) => ({ t: c.t, k, right: k === o.correct })); picked = null; told = false; tried.clear(); if (list.length) drawAnswers();
    main(null); for (const b of o.buttons || []) (b.primary ? main : more)(b);
    if (o.after) o.after(card);
    card.scrollTop = 0; $('#panel').scrollTop = 0;
  }
  card.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b && !b.disabled && answer && b.closest('#ans')) { picked = +b.dataset.i; answer({ choice: picked }); } const g = e.target.closest('[data-goto]'); if (g) location.hash = g.dataset.goto; });
  // what the page says back: a verdict becomes the result of the card, everything else is a line of help
  const fb = (html, cls = '') => { const f = $('#fb', card); if (!f) return; const v = /^<b[^>]*>(?:Correct|Right|Not[^<]*)\.<\/b>\s*/.exec(html);
    if (v) { const ok = cls === 'ok'; if (picked != null) { if (ok) { told = true; drawAnswers({ picked, done: true, also: picked }); } else { tried.add(picked); drawAnswers({ wrong: tried }); } } f.className = 'fb'; f.innerHTML = Q.result(ok ? { ok, why: html.slice(v[0].length) } : { ok, mine: html.slice(v[0].length) }); }
    else { f.className = 'fb ' + (/qc-res/.test(html) ? '' : cls); f.innerHTML = html; }
    if (html) Q.reveal($('#panel'), f); };
  const wait = () => new Promise((r) => { answer = (a) => { answer = null; r(a); }; });
  // after a decision: keep the explanation on screen until the student presses the orange button (Space or Enter)
  async function cont(label = 'Continue') { if (!$('#acts', card)) return; $('#more', card).hidden = true; if (tried.size && !told) drawAnswers({ picked, done: true }); for (const b of $$('#ans button', card)) b.disabled = true; main({ t: label, id: 'cont' }).focus({ preventScroll: true }); await wait(); main(null); }
  const openAnswer = (key) => { const l = $$('#ans button:not(:disabled)', card); return l.some((b) => b.querySelector('b')?.textContent === key.toUpperCase()) || (/^[1-9]$/.test(key) && l.length); };
  document.addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('input,textarea,select')) return;
    if (!$('#home').hidden || !$('#start').hidden || !$('#page').hidden) return;
    if (openAnswer(e.key)) return;   // A B C or 1 2 3: an answer (Q.keys), before the letters mean anything else
    if (e.key === ' ' || e.key === 'Enter') { if (e.target.closest && e.target.closest('button,a,[role=button],summary')) return; const b = $('button.primary', foot) || $('#acts button.primary', card); if (b && !b.disabled) { b.click(); e.preventDefault(); } }
    const ys = e.shiftKey ? 15 : 6, ps = e.shiftKey ? 10 : 4;
    if (e.key === 'ArrowLeft') { S.look(S.st.yaw - ys); e.preventDefault(); } if (e.key === 'ArrowRight') { S.look(S.st.yaw + ys); e.preventDefault(); }
    if (e.key === 'ArrowUp') { S.look(null, S.st.pitch + ps); e.preventDefault(); } if (e.key === 'ArrowDown') { S.look(null, S.st.pitch - ps); e.preventDefault(); }
    if (e.key === 'c' || e.key === 'C') { S.look(0, -4); }
    if (e.key === 'z' || e.key === 'Z') $('#zoom').click();
    if (e.key === 'd' || e.key === 'D') tab('diagram'); if (e.key === 'r' || e.key === 'R') tab('radio'); if (e.key === 'x' || e.key === 'X') tab('log'); if (e.key === 'i' || e.key === 'I') tab('info');
    if ((e.key === 'n' || e.key === 'N') && !document.body.dataset.todlock) setTod(S.st.tod === 'night' ? 'day' : 'night');
    if ((e.key === 't' || e.key === 'T') && !e.repeat) { const b = $('#ptt'); if (b && !b.disabled) { b.click(); e.preventDefault(); } }
    if ((e.key === 'k' || e.key === 'K') && !e.repeat) { tab('radio'); $('#keymic').click(); }
  });

  Q.keys();

  // ---------------- composing a call ----------------
  // shows the pieces as buttons; the student builds a message (or types one) and presses Transmit.
  // kind: a name in script.js PIECES (the warm-up), or { pieces: [[id, text, regexp?]] } from a lesson.
  const specOf = (kind) => (typeof kind === 'string' ? { pieces: PIECES[kind], parse: (text) => piecesInText(kind, text) } : kind);
  function composer(kind, intro, extra = '') {
    const pcs = specOf(kind).pieces;
    return `<p class="ci">${intro}</p>${Q.todo('Click the pieces in the order you say them. Then press Transmit.')}<div class="msg" id="msg" aria-live="polite"><span class="ph">Your message is empty.</span></div>
      <div class="pieces">${pcs.map(([id, t]) => `<button class="pc" data-pc="${id}">${esc(t)}</button>`).join('')}</div>
      <details class="typ"><summary>Or type it</summary><input id="typed" type="text" autocomplete="off" placeholder="Type what you would say"></details>
      <div class="txrow"><button class="primary" id="ptt"><svg class="ic" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>Transmit <kbd>T</kbd></button><button id="clr">Clear</button>${extra}<span class="txon" id="txon"></span></div>`;
  }
  let comp = null;
  radio.on((ev) => { if (ev === 'state' && comp) comp.draw(); });
  function bindComposer(kind, onExtra) {
    const sp = specOf(kind), pcs = Object.fromEntries(sp.pieces.map((p) => [p[0], p[1]])); let built = [];
    const parse = sp.parse || ((text) => { const t = normText(text); return sp.pieces.filter((p) => p[2] && p[2].test(t)).map((p) => p[0]); });
    const draw = () => { const m = $('#msg', card); if (!m) return; m.innerHTML = built.length ? built.map((id, i) => `<button class="mp" data-i="${i}" title="Remove">${esc(pcs[id])}</button>`).join(' ') : '<span class="ph">Your message is empty.</span>'; const tx = $('#txon', card); if (tx) tx.textContent = `on ${radio.R.mic.toUpperCase()} ${fmt(radio.micFreq())}${radio.stationOf(radio.micFreq()) ? ' (' + radio.stationOf(radio.micFreq()) + ')' : ''}`; };
    comp = { draw };
    $('.pieces', card).addEventListener('click', (e) => { const p = e.target.closest('[data-pc]'); if (p) { built.push(p.dataset.pc); $('#typed', card).value = ''; draw(); } });
    $('#msg', card).addEventListener('click', (e) => { const m = e.target.closest('.mp'); if (m) { built.splice(+m.dataset.i, 1); draw(); } });
    $('#clr', card).addEventListener('click', () => { built = []; $('#typed', card).value = ''; draw(); });
    const fg = $('#fillgood', card); if (fg && sp.good) fg.addEventListener('click', () => { built = sp.good.slice(); $('#typed', card).value = ''; draw(); fb('This call works. Read it once, then transmit it.', 'hint'); });
    draw();
    return new Promise((resolve) => {
      for (const x of $$('.txrow [data-x]', card)) x.addEventListener('click', () => { radio.unlock(); if (onExtra) { comp = null; resolve({ extra: x.dataset.x, ids: [], text: '' }); } });
      $('#ptt', card).addEventListener('click', () => {
        radio.unlock(); const typed = $('#typed', card).value.trim(); const ids = typed ? parse(typed) : built.slice();
        const text = typed || built.map((id) => pcs[id]).join(', ');
        if (!text) { fb('Build or type a message first.', 'no'); return; }
        comp = null; $('#ptt', card).disabled = true; resolve({ ids, text, pieces: typed ? null : built.map((id) => pcs[id]) });
      });
    });
  }
  // typed text, made comparable: lower case, digits for number words, single letters for the phonetic alphabet
  const NUMW = { zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', niner: '9', tree: '3', fife: '5', ten: '10', fifteen: '15' };
  const ABC = { alpha: 'a', bravo: 'b', charlie: 'c', delta: 'd', echo: 'e', foxtrot: 'f', golf: 'g', hotel: 'h', india: 'i', juliett: 'j', juliet: 'j', kilo: 'k', lima: 'l', mike: 'm', november: 'n', oscar: 'o', papa: 'p', quebec: 'q', romeo: 'r', sierra: 's', tango: 't', uniform: 'u', victor: 'v', whiskey: 'w', xray: 'x', yankee: 'y', zulu: 'z' };
  function normText(s) {
    let t = ' ' + String(s).toLowerCase().replace(/[^a-z0-9. ]+/g, ' ') + ' ';
    t = t.replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine|niner|tree|fife|ten|fifteen)\b/g, (m) => NUMW[m]); t = t.replace(/\bpoint\b/g, '.').replace(/(\d) thousand (\d) hundred\b/g, '$1$200').replace(/(\d) thousand\b/g, '$1000').replace(/(\d) hundred\b/g, '$100');
    for (let i = 0; i < 5; i++) t = t.replace(/(\d) (\d|\.)/g, '$1$2').replace(/\. (\d)/g, '.$1');
    t = t.replace(/\b(alpha|bravo|charlie|delta|echo|foxtrot|golf|hotel|india|juliett?|kilo|lima|mike|november|oscar|papa|quebec|romeo|sierra|tango|uniform|victor|whiskey|xray|yankee|zulu)\b/g, (m) => ABC[m]);
    t = t.replace(/\bn?172 ?a ?v\b/g, '172av').replace(/\bn?127 ?a ?v\b/g, '127av');
    return t.replace(/\s+/g, ' ');
  }
  // your own transmission; `pieces` (the piece texts, in order) lets the radio play the recorded voice for each piece
  const myLine = (text, freq, pieces) => ({ id: 'me' + Date.now(), who: 'me', freq, pieces: pieces || null, parts: [{ t: text.replace(/^./, (c) => c.toUpperCase()) + (/[.?!]$/.test(text) ? '' : '.') }] });

  // ---------------- waiting for the student to fix the radios, with hints ----------------
  async function untilHeard(khz, label, quick = false) {
    const t0 = performance.now(); let shown = '';
    while (!radio.hears(khz)) {
      const R = radio.R, secs = (performance.now() - t0) / 1000; let h = '';
      const act = ['com1', 'com2'].find((k) => R[k].act === khz), sby = ['com1', 'com2'].find((k) => R[k].sby === khz);
      if (act && !R.rx[act]) h = `${act.toUpperCase()} has ${fmt(khz)} in its active window, but the audio panel is not listening to ${act.toUpperCase()}. Under LISTEN, press ${act.toUpperCase()}.`;
      else if (act && R[act].vol <= 0.02) h = `${act.toUpperCase()} is tuned and selected, but its volume is all the way down.`;
      else if (sby) h = `${fmt(khz)} is in the STANDBY window of ${sby.toUpperCase()}. A radio only receives its ACTIVE frequency: press ⇄ to swap them.`;
      else if (secs > (quick ? 0 : 12)) h = `Look up ${label} in the Airport tab (press I), then set it in a standby window with the knobs (or type it) and press ⇄.`;
      if (h !== shown) { fb(h ? '<b>Hint:</b> ' + h : '', 'hint'); shown = h; }
      await rawSleep(250); if (!cur || !cur.alive) return;
    }
    fb('', '');
  }

  // ---------------- runs ----------------
  let cur = null;
  function kill() {
    if (!cur) return; const r = cur; cur = null; r.alive = false; r.reject(ABORT);
    radio.stop(); radio.setBroadcast(null); radio.clearKeys(); ticks.clear(); answer = null; main(null); comp = null; onEdge = onHold = onSpot = onPlace = onSlot = onKey = null;
    setMarks([]); setRing(0); S.gun(null); S.hideOthers(); S.setWet(false); $('#ff').hidden = true; fast = 1; $('#ff').setAttribute('aria-pressed', 'false');
    dg.mode(''); dg.clearRoute(); dg.highlight(null); dg.zoom(null); dg.setPlaces(null); dg.setGuess(null); dg.showYou(true); dg.setOther(null); dg.setStarts(null); $('#dgzoom').setAttribute('aria-pressed', 'false'); bd.reset();
    delete document.body.dataset.todlock; delete document.body.dataset.done; cap.hidden = true; setZoom(false); banner(null); S.setLevels(1, 1);
    if (infoMarks.length) infoMark([]); for (const e of $$('.evhi')) e.classList.remove('evhi');
  }
  function newRun() {
    kill(); let reject; const dead = new Promise((_, rj) => { reject = rj; }); dead.catch(() => {});
    cur = { alive: true, dead, reject }; return cur;
  }
  // everything a run may call, tied to that run: once the run is dead a call throws, and a pending wait ends
  function ctxFor(r) {
    const wrapF = (f, self) => (...a) => { if (!r.alive) throw ABORT; const v = f.apply(self, a); return v && typeof v.then === 'function' ? Promise.race([v, r.dead]) : v; };
    const P = (o) => new Proxy(o, { get(t, k) { const v = t[k]; return typeof v === 'function' ? wrapF(v, t) : v; } });
    const api = { show, fb, wait, cont, main, more, drawAnswers, tab, setTod, setView, replay, addLog, clearLog, composer, bindComposer, myLine, untilHeard, setMarks, setRing, setHud, useAp, spans, normText, setZoom, banner, lockTod, infoMark, evHi, drop: () => { answer = null; },
      sleep: rawSleep, tick: (f) => { ticks.add(f); return () => ticks.delete(f); }, ff: (on) => { $('#ff').hidden = !on; },
      onEdge: (f) => { onEdge = f; }, onHold: (f) => { onHold = f; }, onSpot: (f) => { onSpot = f; }, onPlace: (f) => { onPlace = f; }, onSlot: (f) => { onSlot = f; }, onKey: (f) => { onKey = f; },
      setShots: (s) => { shots = s; }, zoomBtn: (on) => { $('#dgzoom').setAttribute('aria-pressed', String(!!on)); }, zoomOn: () => $('#dgzoom').getAttribute('aria-pressed') === 'true' };
    const c = { r, S: P(S), radio: P(radio), dg: P(dg), bd: P(bd), AP, $, $$, esc, fmt, card, store, get log() { return log; }, get ap() { return apNow; } };
    for (const k in api) c[k] = wrapF(api[k], null);
    return c;
  }

  // ---------------- home: the list of activities ----------------
  const home = $('#home');
  function drawHome() {
    const total = ACTS.reduce((n, a) => n + a.parts.length, 0), done = ACTS.reduce((n, a) => n + doneParts(a.id).length, 0);
    $('#homeprog').innerHTML = `<div class="bar"><i style="width:${(100 * done / total).toFixed(0)}%"></i></div><span>${done} of ${total} parts done</span>`;
    $('#actlist').innerHTML = ACTS.map((a, i) => {
      const d = doneParts(a.id), all = d.length >= a.parts.length, next = a.parts.findIndex((_, k) => !d.includes(k));
      return `<li class="${all ? 'done' : ''}"><div class="n">${i + 1}</div><div class="b"><h3 aria-level="2">${esc(a.title)}</h3><p>${esc(a.blurb)}</p>
        <div class="chips">${a.parts.map((p, k) => `<a href="#study/${a.id}/${k + 1}" class="${d.includes(k) ? 'ok' : ''}">${d.includes(k) ? '✓ ' : ''}${PART_NAMES[p.k]}</a>`).join('')}<span class="where">${esc(a.where)}</span></div></div>
        <a class="btn ${all ? '' : 'primary'}" href="#study/${a.id}${all ? '/1' : '/' + (next + 1)}" data-act="${a.id}">${all ? 'Again' : d.length ? 'Continue' : 'Start'}</a></li>`;
    }).join('');
    const ts = TST.status(), last = (store.testHist || []).slice(-1)[0], fl = store.flight || {};
    $('#extlist').innerHTML = `<li class="${ts.done ? 'done' : ''}"><div class="n">T</div><div class="b"><h3 aria-level="2">Test: 50 questions</h3><p>Real situations at both airports, one answer each. After each answer you see the evidence that decides it. At the end: a score for each topic, and a link to the Study part for each skill you missed.</p>
        <div class="chips"><span class="where">${ts.done && last ? `Last result: ${last.ok} of ${last.n}. Best: ${store.testBest} of 50.` : ts.answered ? `${ts.answered} of 50 answered: you can resume` : 'Not started'}</span></div></div>
        <a class="btn ${ts.answered && !ts.done ? 'primary' : ''}" href="#test">${ts.answered && !ts.done ? 'Resume' : ts.done ? 'New test' : 'Start'}</a></li>
      <li class="${fl.done ? 'done' : ''}"><div class="n">F</div><div class="b"><h3 aria-level="2">Flight: Aviationary Field to Cedar Flats</h3><p>One flight from the ramp at the towered airport to parking at the one without a tower. You do the radio and the decisions; the airplane moves itself. It ends with a debrief: what you heard, what you did, and the cue that mattered.</p>
        <div class="chips"><span class="where">${fl.done ? `Flown ${fl.n || 1} time${(fl.n || 1) > 1 ? 's' : ''}. Last time: ${fl.ok} of ${fl.of} decisions right first time.` : 'About 25 minutes'}</span></div></div>
        <a class="btn" href="#flight">${fl.done ? 'Fly it again' : 'Start'}</a></li>`;
  }
  home.addEventListener('click', (e) => { if (e.target.closest('a')) radio.unlock(); });

  // ---------------- running an activity ----------------
  async function runAct(act, pi) {
    const ai = ACTS.indexOf(act);
    for (let i = pi; i < act.parts.length; i++) {
      const r = newRun(), c = ctxFor(r), L = makeLesson(c, act, i);
      clearLog(); setHud(true); tab('radio'); c.setShots({});
      history.replaceState(null, '', `#study/${act.id}/${i + 1}`);
      try {
        await L.begin(); await act.parts[i].run(L);
        markDone(act.id, i);
        const last = i === act.parts.length - 1, nextAct = ACTS[ai + 1];
        document.body.dataset.done = `${act.id}/${i + 1}`;
        if (!last) { await L.info(`${PART_NAMES[act.parts[i].k]} done`, `<p>${esc(act.parts[i].done || 'That part is finished.')}</p>${L.tallyHtml()}<p>Next: <b>${PART_NAMES[act.parts[i + 1].k]}</b>. ${esc(act.parts[i + 1].lead || '')}</p>`, `Go on: ${PART_NAMES[act.parts[i + 1].k]}`); continue; }
        c.show({ stepHtml: L.stepHtml(), title: 'Activity finished', html: `<p>${esc(act.parts[i].done || '')}</p>${L.tallyHtml()}<h3>What to keep</h3><ul class="keep">${act.keep.map((k) => `<li>${k}</li>`).join('')}</ul><p class="src">Sources: ${act.src}</p>`,
          buttons: [nextAct ? { id: 'next', t: `Next: ${nextAct.title}`, primary: true } : { id: 'home', t: 'All activities', primary: true }, ...(nextAct ? [{ id: 'home', t: 'All activities' }] : []), { id: 'again', t: 'Do this one again' }] });
        window.__ap.q = { kind: 'end', seq: (window.__ap.qn = (window.__ap.qn || 0) + 1) };
        const a = await c.wait();
        location.hash = a.button === 'next' ? `#study/${nextAct.id}/1` : a.button === 'again' ? `#study/${act.id}/1` : '#study';
        if (a.button === 'again') route();
        return;
      } catch (e) { if (e === ABORT) return; console.error(e); card.innerHTML = `<h2>Something went wrong</h2><p>${esc(e.message || e)}</p><p><a href="#study">Back to all activities</a></p>`; return; }
    }
  }
  async function runPreview() {
    const r = newRun(), c = ctxFor(r); clearLog(); setHud(false); await useAp('KXYZ'); radio.setBroadcast(radio.atisLine);
    radio.preset({ com1: { act: 122800, sby: 118300, vol: 0.8 }, com2: { act: 121500, sby: 120850, vol: 0.8 }, rx: { com1: true, com2: false }, mic: 'com1' });
    S.setLevels(1, 1); setTod('day'); S.wind.dir = 190; S.wind.kt = 8;
    try { await preview(c); } catch (e) { if (e !== ABORT) throw e; }
  }

  // ---------------- the Test and the flight ----------------
  const pageEl = $('#page');
  pageEl.addEventListener('click', (e) => { if (e.target.closest('a')) radio.unlock(); });
  // a button pressed in the card may be the first touch of the page: let the radio's sound start then
  card.addEventListener('click', () => radio.unlock());
  const oops = (back) => (e) => { if (e === ABORT || (e && e.abort)) return; console.error(e); card.innerHTML = `<h2>Something went wrong</h2><p>${esc(e.message || e)}</p><p><a href="${back}">Go back</a></p>`; };
  const TST = createTest({ store, save, $, esc, card, newRun, ctxFor, clearLog, setHud, kill,
    showPage: (h) => { $('#pagebody').innerHTML = h; pageEl.hidden = false; pageEl.scrollTop = 0; const f = $('#pagebody a.primary'); if (f) f.focus({ preventScroll: true }); },
    hidePage: () => { pageEl.hidden = true; } });
  async function runFlight() {
    const r = newRun(), c = ctxFor(r); clearLog(); setHud(true); tab('radio'); c.setShots({});
    try { await flight(c, { store, save }); } catch (e) { oops('#study')(e); }
  }

  // ---------------- routes: #study (the list), #study/<activity>/<part>, #preview (the Stage 1 warm-up) ----------------
  function route() {
    const h = location.hash.replace(/^#\/?/, ''), m = /^study\/([a-z0-9]+)(?:\/(\d))?/.exec(h), isTest = /^test(\/|$)/.test(h);
    document.body.dataset.route = m ? 'act' : h === 'preview' ? 'preview' : isTest ? 'test' : h === 'flight' ? 'flight' : 'home';
    $('#start').hidden = true; if (!isTest) pageEl.hidden = true;
    if (m) { const act = ACTS.find((a) => a.id === m[1]); if (act) { home.hidden = true; const d = doneParts(act.id); let pi = m[2] ? +m[2] - 1 : act.parts.findIndex((_, k) => !d.includes(k)); if (!(pi >= 0 && pi < act.parts.length)) pi = 0; runAct(act, pi); return; } }
    if (h === 'preview') { home.hidden = true; runPreview(); return; }
    if (isTest) { home.hidden = true; Promise.resolve().then(() => TST.route(h)).catch(oops('#test')); return; }
    if (h === 'flight') { home.hidden = true; runFlight(); return; }
    kill(); card.innerHTML = ''; drawHome(); home.hidden = false; const f = $('#actlist a.primary') || $('#actlist a.btn'); if (f) f.focus({ preventScroll: true });
  }
  window.addEventListener('hashchange', route);
  window.__ap = { S, radio, dg, bd, log, LINES, ACTS, PART_NAMES, store, normText, dev: { setMarks, setZoom, useAp, setTod, setView, banner }, setFast: (v) => { fast = v; }, route, done: false, kill, test: TST, get run() { return cur; } };
  await useAp('KXYZ');
  route();
}
