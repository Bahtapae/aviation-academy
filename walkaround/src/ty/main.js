// Test Yourself: you are the pilot of the Cessna 172S at Aviationary Field. One page: the 3D airport and airplane from
// Section 7 (src/ap/scene.js), the flight model (fdm.js) at a fixed 240 Hz step, the pilot's controls (input.js), the
// sounds (audio.js), the instruments strip, a map and a guide.
// Stage 2 added the walkaround beside the parked airplane (preflight.js), getting in, the cockpit switches and the engine
// start (systems.js), and the radio (atc.js, voice.js): a tray of transmissions you choose while the airplane keeps moving.
// Stage 3 makes it a whole flight from the parking place back to it (mission.js): a dispatch sheet, the airport diagram in
// the cockpit, the run-up, Tower, the pattern with traffic you have to find, the landing or a go-around, the exit, the taxi
// back, parking and shutdown; other days (missions), Practice and Checkride, a part on its own, a restart after a crash.
// Stage 4 records the flight (the track, the radio, what the flight model reported) and turns it into six separate results and
// a debrief of key moments after the shutdown (score.js, debrief.js); an interrupted flight resumes at the start of the part it
// was in. Nothing ever pauses the airplane except the pause key. window.__ty is the handle the browser tests use (tests/ty.cjs).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { createScene } from '../ap/scene.js';
import { createDiagram } from '../ap/diagram.js';
import { heightAt, LANDS } from '../ap/land.js';
import AIRPORTS from '../ap/airports.json';
import { createFDM, C172, qMat } from './fdm.js';
import { airportGround } from './ground.js';
import { createInput, KEYS, DEFAULTS } from './input.js';
import { createAudio } from './audio.js';
import { createSystems, KEY_POS, SEL_POS } from './systems.js';
import { createATC, KHZ, STN, fmtF, WHO, TRAFFIC } from './atc.js';
import { createVoice } from './voice.js';
import { createPreflight, makeRun, ITEMS } from './preflight.js';
import { MISSIONS, missionOf, PARTS, dispatchHTML, spotPose, WINDS } from './mission.js';
import { score, fmtT } from './score.js';
import { createDebrief } from './debrief.js';

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), wrap = (d) => ((d + 540) % 360) - 180, D2R = Math.PI / 180;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = (n) => Math.round(n).toLocaleString('en-US');
const MODELS = window.__AA_MODELS || '../walkaround/models/';
const QS = new URLSearchParams(location.search);
const STORE = 'aviation-academy-ty-v1';
const RECS = 'aviation-academy-ty-records-v1';     // the last few flight records, whole (for the debrief)
const RESUME = 'aviation-academy-ty-resume-v1';    // a flight interrupted: where it can go on from, and its record so far
const AP = AIRPORTS.KXYZ, GROUND = airportGround(AP), LAND = LANDS.KXYZ;
const FIELD_FT = AP.elev_ft;
const seedNow = () => (Date.now() % 100000) + 7;

// ---------------------------------------------------------------- settings and saved flights (kept in this browser)
const saved = (() => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } })();
const settings = { ...DEFAULTS, mission: 'main', mode: 'practice', part: '', transcript: true, ...(saved.settings || {}) };
if (!saved.settings || (saved.settings.v || 1) < 3) Object.assign(settings, { mission: 'main', mode: 'practice', part: '' });   // Stage 3: the whole flight is the default
settings.v = 3; delete settings.start; delete settings.wind;
const landings = saved.landings || [];
const flights = saved.flights || [];
let walks = saved.walks || 0, lastStart = saved.lastStart || null;
const save = () => { try { localStorage.setItem(STORE, JSON.stringify({ settings, landings: landings.slice(-20), walks, flights: flights.slice(-30), lastStart })); } catch { /* private mode */ } };
const readJSON = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
// whole records are large (the track): keep the last three; if the browser's storage is full, keep fewer
function keepRecord(R) {
  let list = readJSON(RECS, []).filter((x) => x && x.id !== R.id); list.push(R); list = list.slice(-3);
  while (list.length) { try { localStorage.setItem(RECS, JSON.stringify(list)); return true; } catch { list.shift(); } }
  return false;
}
const HOLDS_AP = AIRPORTS.KXYZ.holds.map((h) => ({ rwy: h.rwy, twy: h.twy, x: h.x, y: h.y, side: h.hold }));

// ---------------------------------------------------------------- where each part of the flight starts (x, y metres: x east, y north of the runway 36 threshold)
const PARK = { throttle: 0, trim: 0.15, flaps: 0, park: true };
const SEC = { walk: 'Walkaround and start', taxi: 'Taxi out', depart: 'Departure', pattern: 'Pattern', land: 'Approach and landing', in: 'Taxi in and park' };
const PART_OF = { walk: '', taxi: 'taxi', depart: 'depart', pattern: 'pattern', land: 'land', in: 'in' };
function partStart(part, m) {
  const sp = spotPose(m), TWR = { act: KHZ.TWR, sby: KHZ.GND };
  if (!part) return { walk: true, init: { x: sp.x, y: sp.y, hdg: sp.hdg, rpm: 0 }, c: PARK, step: 'start' };
  if (part === 'taxi') return { init: { x: sp.x, y: sp.y, hdg: sp.hdg, rpm: 650 }, c: PARK, com: { act: KHZ.ATIS, sby: KHZ.GND }, step: 'atis' };
  if (part === 'depart') return { init: { x: -52, y: 8, hdg: 90, rpm: 650 }, c: PARK, com: TWR, cleared: 'depart', step: 'twr', runup: true };
  if (part === 'tko') return { init: { x: 0, y: 28, hdg: 0, rpm: 650 }, c: { ...PARK, park: false }, com: TWR, cleared: 'tko', step: 'tko', runup: true };
  if (part === 'pattern') return { init: { x: -1100, y: 1150, z: 304.8, hdg: 180, kias: 90, rpm: 2250, alpha: 0.05, pitch: 3 }, c: { throttle: 0.5, trim: -0.12, flaps: 0, park: false }, com: TWR, cleared: 'air', step: 'downwind', runup: true };
  if (part === 'land') return { init: { x: 0, y: -2400, z: 126, hdg: 0, kias: 65, rpm: 1600, alpha: 0.09, pitch: 2, flaps: 30 }, c: { throttle: 0.33, trim: 0.36, flaps: 30, park: false }, com: TWR, cleared: 'land', step: 'final', runup: true, lights: true };
  if (part === 'in') return { init: { x: 0, y: 200, hdg: 0, kias: 35, rpm: 700, flaps: 30 }, c: { throttle: 0, trim: 0.2, flaps: 30, park: false }, com: TWR, cleared: 'landed', step: 'touch', runup: true, lights: true };
  return partStart(null, m);
}
// the starts of Stages 1 and 2 (the tests and old links use them): mission and part
const LEGACY = { full: ['main', null], th: ['th', null], ramp: ['main', 'taxi'], runway: ['main', 'tko'], downwind: ['main', 'pattern'], final: ['main', 'land'] };
// where the airplane is parked at the end: the tie-down spot (its marker on the diagram) or in front of the T-hangar
const parkSpot = (m) => (m.ramp === 'th' ? { x: -515, y: 1226, tol: 10, name: 'your T-hangar' } : { x: -203, y: spotPose(m).y, tol: 7, name: `spot ${spotPose(m).spot} on the main ramp` });
const OTH = { ak: { tint: '#b8cde3', name: 'Cessna One Two Seven Alpha Victor' }, tg: { tint: '#d9d2b4', name: 'Cessna Five Five Tango Golf' }, ke: { tint: TRAFFIC.ke.tint, name: 'the Skylane' }, sk: { tint: TRAFFIC.sk.tint, name: 'the Skyhawk' } };

export async function start() {
  const stage = $('#stage');
  let S, phase = 'cockpit';
  try { S = await createScene({ stage, lookFilter: (e) => phase === 'cockpit' && (e.pointerType !== 'mouse' || e.button !== 0 || !settings.mouseYoke) }); }
  catch (e) { $('#veil').innerHTML = `<div><b>The 3D airplane could not load.</b>${esc(e.message)}</div>`; throw e; }
  $('#veil').hidden = true;
  S.setTod('day'); S.hideOthers(); S.st.hfov = 74; S.st.chase = { dist: 24, h: 6.5 };
  const np = S.np;
  loadLandmarks(S).catch((e) => console.warn('landmarks', e));

  // ---- the flight model, with the airport's surfaces and buildings and the land's height beyond the field
  const fdm = createFDM({ fieldFt: FIELD_FT, ground: (x, y) => heightAt(LAND, x, y), surface: GROUND.surface, obstacles: GROUND.obstacles });
  const audio = createAudio(); audio.setVolume(settings.sound);
  const voice = createVoice(); voice.setVolume(settings.sound);
  const sys = createSystems(np);
  const input = createInput({ el: S.renderer.domElement, settings, onPress });
  const wantTouch = matchMedia('(pointer: coarse)').matches || QS.has('touch');
  setupTouch(input);
  // the panels share a small screen: each one gets the room between its neighbours (measured, since the top bar wraps)
  const placeGuide = () => {
    const tb = Math.round($('#top').getBoundingClientRect().bottom + 6), b = tb + 'px', H = innerHeight; $('#guide').style.top = b; $('#walk').style.top = b; $('#walk').style.maxHeight = H - tb - 10 + 'px';  placeDg(tb, H);
    const r = $('#radio'), narrow = innerWidth <= 760, flat = H <= 520;
    if (flat) { r.style.top = b; r.style.maxHeight = Math.max(90, H - tb - 186) + 'px'; }
    else if (narrow) { const g = $('#guide'), gb = g.hidden ? tb : g.getBoundingClientRect().bottom + 8; r.style.top = ''; r.style.maxHeight = Math.max(110, H - 278 - gb) + 'px'; }
    else { r.style.top = ''; r.style.maxHeight = ''; }
  };
  // the diagram sits beside the guide on a wide screen, under it on a medium one, and over it on a phone (you open it, you close it)
  function placeDg(tb, H) {
    const d = $('#dgm'); if (d.hidden) return;
    const g = ['#guide', '#walk'].map((q) => $(q)).find((e) => !e.hidden && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0);
    const gr = g ? g.getBoundingClientRect() : null, W = innerWidth, room = H - 96;
    let top = tb, left = 10;
    if (gr && W >= 1100) left = Math.round(gr.right + 10);
    else if (gr && W > 760 && room - (gr.bottom + 8) >= 300) top = Math.round(gr.bottom + 8);
    d.style.top = top + 'px'; d.style.left = left + 'px'; d.style.maxHeight = Math.max(200, (W > 760 ? room : H - 10) - top) + 'px';
    const svg = d.querySelector('svg'); if (svg) svg.style.maxHeight = Math.max(150, (W > 760 ? room : H - 10) - top - 64) + 'px';
  }
  new ResizeObserver(placeGuide).observe($('#top')); new ResizeObserver(placeGuide).observe($('#guide')); new ResizeObserver(placeGuide).observe($('#walk')); addEventListener('resize', placeGuide); placeGuide();

  // the propeller and the engine's gauges follow the flight model
  np.eng.ext = (dt) => { np.P.rpm = np.T.rpm = fdm.s.omega * 30 / Math.PI; np.P.prop_angle = (np.P.prop_angle + np.P.rpm * 6 * dt) % 360; };

  let paused = false, lockstep = QS.has('lockstep'), step = 0, steps = [], ended = false, finished = false, lastEv = 0, vsi = 0, lastTdShown = null, frames = 0;
  let atc = null, atcAcc = 0, startHeld = false, primeT = 0, preRes = null, lockIn = false, pitotBad = false, lockWarn = 0;
  let mis = missionOf(settings.mission || 'main', seedNow()), part = null, mode = settings.mode || 'practice';
  let ru = null, trfSeen = 0, lastTrf = null;
  const flightLog = [];       // what happened in this run, for the Stage 4 debrief: { t, kind, text }
  const flightTd = [];        // the touchdowns of this flight
  const logIt = (kind, text) => flightLog.push({ t: +(atc ? atc.st.t : 0).toFixed(1), kind, text });
  const teach = () => mode !== 'checkride';

  // ---- the flight recorder (Stage 4). The track is sampled on the radio's clock: 5 times a second on the runway at speed and
  // near the ground in the air, twice a second otherwise, every 2 s while stopped. A resumed flight carries the record of
  // the parts flown before (carry) and goes on from its end time (toff).
  const REC_COLS = ['t', 'x', 'y', 'alt', 'agl', 'ias', 'gs', 'hdg', 'vs', 'bank', 'pitch', 'flaps', 'thr', 'gnd', 'brk', 'elev', 'ail', 'rud', 'stall', 'slip', 'cl', 'wh'];
  let rec = null, carry = null, toff = 0, recNext = 0, recRoute = null, othNext = 0, flightId = null, lastRec = null, lastScore = null;
  const nowT = () => +((atc ? atc.st.t : 0) + toff).toFixed(2);
  const newRec = () => ({ trace: [], oth: [], fev: [], tds: [], routes: [], parts: [], blocked: 0, blockedT: null, start: null, runup: null, pre: null, crash: null });
  const startRec = () => rec.start || (rec.start = { t: null, avn: false, noClear: false, missed: [] });
  function recSample(o) {
    const t = nowT(); if (!rec || t < recNext) return;
    const g = GROUND.where(o.x, o.y), c = input.c;
    const fast = (!o.onGround && o.agl < 60) || (o.onGround && g.kind === 'runway' && o.gs > 15);
    recNext = t + (fast ? 0.2 : o.onGround && o.gs < 0.5 ? 2 : 0.5) - 0.001;
    let cl = null;
    if (o.onGround && (g.kind === 'taxiway' || g.kind === 'runway')) { const p = centreline(o.x, o.y, g), rx = Math.cos(o.hdg * D2R), ry = -Math.sin(o.hdg * D2R); cl = +((o.x - p.x) * rx + (o.y - p.y) * ry).toFixed(2); }
    const wh = !o.onGround ? 'air' : g.kind === 'runway' ? 'R' + g.id : g.kind === 'taxiway' ? g.id : g.kind === 'taxilane' ? 'lane' : g.kind;
    const f1 = (v) => Math.round(v * 10) / 10, f2 = (v) => Math.round(v * 100) / 100;
    rec.trace.push([t, f1(o.x), f1(o.y), Math.round(o.altFt), f1(o.agl), f1(o.ias), f1(o.gs), f1(o.hdg), Math.round(o.vs), f1(o.bank), f1(o.pitch), Math.round(o.flaps), f2(c.throttle), o.onGround ? 1 : 0, c.park ? 2 : f2(Math.max(c.brakeL, c.brakeR)), f2(c.elev), f2(c.ail), f2(c.rud), o.stallHorn ? 1 : 0, Math.round(o.slip * 1000) / 1000, cl, wh]);
    // the route drawn on the diagram (what Ground gave), each time it changes
    const r = routeNow(), k = r ? r.ids.join() + '|' + r.stop : '';
    if (k !== recRoute) { recRoute = k; rec.routes.push({ t, ids: r ? r.ids : [], stop: r ? r.stop : null }); }
    // the other airplanes, once a second (the debrief draws them where the radio placed them)
    if (t >= othNext) { othNext = t + 1; for (const [id, q] of others()) rec.oth.push([t, id, Math.round(q.x), Math.round(q.y), Math.round(q.z || 0), Math.round(q.hdg || 0)]); }
  }
  // the whole record: what was carried from before a resume, and this run's (the radio's times moved on by toff)
  function collect() {
    const A = atc ? atc.st : null, T = (v) => Math.round((v + toff) * 10) / 10, C = carry || {};
    const tds = rec.tds.map(({ t, td }) => ({ t, fpm: Math.round(td.fpm), kind: td.kind, ias: Math.round(td.ias), pitch: +td.pitch.toFixed(1), bank: +td.bank.toFixed(1), x: +td.x.toFixed(1), y: +td.y.toFixed(1), hdg: +td.hdg.toFixed(1), noseFirst: !!td.noseFirst, bounce: !!td.bounce, onRunway: GROUND.where(td.x, td.y).kind === 'runway' }));
    const cur = {
      decisions: A ? Object.entries(A.decisions).map(([id, d]) => ({ id, first: d.first, wrongs: d.wrongs, okAfter: d.okAfter, tOk: d.tOk != null ? T(d.tOk) : null, notes: d.notes.slice(0, 3), t: T(d.t), tries: d.tries.map((x) => ({ ...x, t: T(x.t) })), said: d.said, want: d.want, instr: d.instr ? { ...d.instr, t: T(d.instr.t) } : null })) : [],
      events: A ? A.events.map((e) => ({ ...e, t: T(e.t) })) : [],
      tx: A ? A.txlog.map((x) => ({ ...x, t: T(x.t), end: T(x.end) })) : [],
      log: flightLog.map((l) => ({ ...l, t: T(l.t) })),
    };
    const cat = (k) => [...(C[k] || []), ...(cur[k] || rec[k] || [])];
    return {
      v: 1, id: flightId, when: new Date().toISOString(), mission: { ...mis, label: mis.id === 'fresh' ? 'A fresh flight' : MISSIONS[mis.id].label }, mode, part: C.part !== undefined ? C.part : part,
      cols: REC_COLS, noseD: +(NOSE_TIP - fdm.cgX).toFixed(2), holds: HOLDS_AP,
      parts: cat('parts'), trace: cat('trace'), oth: cat('oth'), fev: cat('fev'), tds: [...(C.tds || []), ...tds], routes: cat('routes'),
      decisions: cat('decisions'), events: cat('events'), tx: cat('tx'), log: cat('log'),
      pre: rec.pre || C.pre || null, start: rec.start || C.start || null, runup: rec.runup || C.runup || null,
      blocked: (C.blocked || 0) + rec.blocked, blockedT: rec.blockedT ?? C.blockedT ?? null, crash: rec.crash, end: nowT(), ended: null, parked: null, secured: false,
    };
  }
  // where an interrupted flight can go on from: the start of the part it is in (saved as each part begins)
  function checkpoint(sec) {
    const p = PART_OF[sec]; if (!p || ended || finished || !rec) return;
    try { localStorage.setItem(RESUME, JSON.stringify({ when: Date.now(), mis, mode, part: p, rec: collect() })); } catch { /* storage full or private: no resume */ }
  }
  const dropResume = () => { try { localStorage.removeItem(RESUME); } catch { /* fine */ } };

  // ---- the walkaround (Stage 2)
  const pre = createPreflight({ S, np, sys, toast, onBoard: boarded, onEvent: (k, d) => {
    if (k === 'new') { toast('A new airplane: a new walkaround.', ''); begin(mis, part, { newRun: true, noDisp: true }); }
    if (k === 'decide') logIt('preflight', `${ITEMS[d.id].title}: ${d.k} (${d.res})`);
  } });

  function setWind(dir, kt) { fdm.setWind(dir, kt); S.wind.dir = dir || 360; S.wind.kt = kt; }
  function setPaused(v) { paused = v; if (v) voice.suspend(); else voice.resume(); }
  function begin(m, p = null, o = {}) {
    mis = m; part = p || null; mode = o.mode || settings.mode || 'practice'; finished = false;
    // a resumed flight goes on with its record; any other start is a new flight (and replaces an interrupted one)
    carry = o.resume || null; toff = carry ? Math.ceil(carry.end || 0) + 2 : 0; flightId = carry && carry.id ? carry.id : 'f' + Date.now().toString(36);
    if (!carry) dropResume();
    // the part it goes on from starts again: its first moments from before the interruption (saved as it began) give way
    else if (carry.parts && carry.parts.length && PART_OF[carry.parts[carry.parts.length - 1].sec] === p) carry = { ...carry, parts: carry.parts.slice(0, -1) };
    $('#ovDeb').hidden = true;
    lastStart = { m: { ...m }, part }; save();
    const st = partStart(part, m); ended = false; setPaused(false);
    document.body.dataset.mode = mode;
    $('#ttlsub').textContent = mode === 'checkride' ? 'Checkride · simulated assessment' : 'Practice';
    $('#ttlsub').title = `${m.id === 'fresh' ? 'A fresh flight' : MISSIONS[m.id].label}${part ? ' · ' + (PARTS.find((x) => x.id === part)?.label || 'Takeoff') : ''}`;
    const w = WINDS[m.wind] || WINDS.n5; setWind(w.dir, w.kt);
    Object.assign(input.c, { elev: 0, ail: 0, rud: 0, brakeL: 0, brakeR: 0 }, st.c); input.releaseAll();
    fdm.reset({ ...st.init, throttle: st.c.throttle, trim: st.c.trim }); fdm.s.flaps = st.init.flaps || 0;
    lastEv = fdm.s.evN || 0; vsi = 0; lastTdShown = null; startHeld = false; primeT = 0; flightLog.length = 0; flightTd.length = 0; lockIn = false; pitotBad = false; preRes = null;
    ru = newRunup(!!st.runup); trfSeen = 0; lastTrf = null; dgKey = null;
    for (const id of ['ovEnd', 'ovStart', 'ovPause', 'ovDisp']) $('#' + id).hidden = true;
    newATC(st); rec = newRec(); recNext = 0; recRoute = null; othNext = 0;
    steps = buildSteps(m); ckl.reset();
    if (st.walk) {
      sys.cold(); phase = 'walk'; input.gate.on = false; S.st.hfov = 74;
      gotoStep('start');
      place();
      const seed = QS.has('seed') ? +QS.get('seed') + walks : (Date.now() % 100000) + 7, first = QS.has('first') || (!QS.has('seed') && walks === 0);
      walks++; save();
      pre.begin(makeRun(seed, first && !o.newRun));
      showPhase(); toast(`Walk around the airplane: ${pre.run.items.length} checks from the POH.`, '', 4000);
    } else {
      sys.running(); phase = 'cockpit'; input.gate.on = true; pre.stop();
      if (st.lights) Object.assign(sys.c, { land: 1, taxi: 1, strobe: 1 });
      S.setView('seat'); S.look(0, part === 'land' || part === 'pattern' ? -3 : -4); S.st.hfov = 74; place();
      gotoStep(st.step); showPhase(); toast(`Starting: ${part ? PARTS.find((x) => x.id === part)?.label || 'on the runway' : 'the whole flight'}.`, '');
    }
    logIt('start', `${m.id === 'fresh' ? 'Fresh flight' : MISSIONS[m.id].label}, ${mode}, ${part ? 'part: ' + part : 'whole flight'}${carry ? ' (resumed)' : ''}.`);
    if (!o.noDisp) showDisp(true);
  }
  // you are in the seat: the walkaround's results stay with the run
  function boarded(res) {
    preRes = res; lockIn = !!res.lockIn; pitotBad = !!(res.coverOn || (pre.state('pitot') && pre.state('pitot').blocked));
    if (rec) rec.pre = { t: nowT(), items: res.items.map((r) => ({ id: r.id, title: r.title, first: r.first, last: r.last, done: !!r.done, skipped: !!r.skipped, fault: !!r.fault })), lockIn: !!res.lockIn, coverOn: !!res.coverOn };
    phase = 'cockpit'; input.gate.on = true; S.setView('seat'); S.look(0, -10); S.st.hfov = 74;
    const n = res.items.length, ok = res.items.filter((r) => r.done).length, miss = res.items.filter((r) => r.first === 'missed' || (r.skipped && r.fault));
    logIt('preflight', `Walkaround: ${ok} of ${n} checks done${miss.length ? `; missed: ${miss.map((r) => r.title).join(', ')}` : ''}.`);
    toast(`In the seat. Walkaround: ${ok} of ${n} checks done${miss.length ? `, ${miss.length} missed (recorded)` : ''}.`, miss.length ? 'bad' : 'good', 6000);
    gotoStep('start'); showPhase(); ckl.reset();
  }
  function showPhase() {
    const walk = phase === 'walk';
    $('#walk').hidden = !walk; $('#guide').hidden = walk; $('#hud').hidden = walk; $('#map').hidden = walk; $('#radio').hidden = walk; $('#touch').hidden = walk || !wantTouch; $('#bview').hidden = walk;
    if (walk) { $('#insp').hidden = true; toggleDg(false); } else { $('#hots').hidden = true; $('#insp').hidden = true; }
    document.body.dataset.phase = phase;
  }

  // ---- put the 3D airplane where the flight model says, and move its controls and gauges
  const R = new Array(9), mx = new THREE.Matrix4(), q3 = new THREE.Quaternion(), ax = new THREE.Vector3(), ay = new THREE.Vector3(), az = new THREE.Vector3(), org = new THREE.Vector3(), cg = new THREE.Vector3();
  const nose = { x: 0, y: 0 };
  function place() {
    const o = fdm.s.out; qMat(fdm.s.q, R);
    ax.set(R[3], -R[6], -R[0]); ay.set(-R[5], R[8], R[2]); az.set(R[4], -R[7], -R[1]); mx.makeBasis(ax, ay, az); q3.setFromRotationMatrix(mx);
    cg.set(o.x, o.z, -o.y); org.copy(cg).addScaledVector(ax, -fdm.cgX).addScaledVector(ay, -C172.cgY);
    const n3 = org.clone().addScaledVector(ax, S.NOSE);
    S.setCraft(org, q3, { x: n3.x, y: -n3.z, z: Math.max(0, o.agl - C172.cgY), hdg: o.hdg, pitch: o.pitch, bank: o.bank });
    if (phase === 'walk') return;
    const c = input.c, P = np.P, T = np.T, de = o.de;
    const yoke = de < 0 ? -de / C172.limits.elevUp : -de / C172.limits.elevDown;
    const set = (k, v) => { P[k] = T[k] = v; };
    set('yoke_pitch', clamp(yoke, -1, 1)); set('yoke_roll', c.ail); set('rudder', c.rud); set('flaps', o.flaps); set('trim', c.trim); set('throttle', c.throttle); set('parking_brake', c.park ? 1 : 0);
    // a pitot tube with its cover on (or blocked) gives the airspeed indicator nothing
    set('airspeed', pitotBad ? 0 : Math.max(0, o.ias)); set('altitude', o.altFt); set('heading', o.hdg); set('bank', o.bank); set('pitch', clamp(o.pitch, -30, 30));
    set('turn_rate', clamp(o.turnRate / 3, -2, 2)); set('slip', clamp(-o.slip / 0.15, -1, 1)); set('vspeed', vsi);
    np.wake();
  }
  // The airplane's extent, measured from its visible parts (model frame: x forward, z right). S.NOSE is the shared scene's
  // placement offset and also counts a hidden light halo about 5 m ahead of the airplane, so the spinner tip is measured here.
  // The hold lines are judged by the nose; "clear of the runway" needs the nose, the tail and both wing tips past the line.
  const EXT = (() => {
    const b = new THREE.Box3(), bb = new THREE.Box3(); S.craft.updateMatrixWorld(true); const inv = S.craft.matrixWorld.clone().invert();
    S.np.group.traverse((m) => { if (!m.isMesh || !m.geometry) return; for (let q = m; q; q = q.parent) if (!q.visible) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); b.union(bb.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld).applyMatrix4(inv)); });
    if (b.isEmpty() || b.max.x > 1) return { nose: 0.05, tail: -8.2, left: -5.5, right: 5.5 };
    return { nose: b.max.x, tail: b.min.x, left: b.min.z, right: b.max.z };
  })();
  const NOSE_TIP = EXT.nose;
  function noseAt(o) { const d = NOSE_TIP - fdm.cgX, h = o.hdg * D2R; nose.x = o.x + Math.sin(h) * d; nose.y = o.y + Math.cos(h) * d; return nose; }
  // every part of the airplane west of the runway 36 hold lines (they run along x = -38.1 at every exit)
  function clearOfRwy(o) {
    if (!o.onGround) return false;
    const h = o.hdg * D2R, fx = Math.sin(h), fy = Math.cos(h), rx = Math.cos(h), ry = -Math.sin(h);
    const pts = [[EXT.nose - fdm.cgX, 0], [EXT.tail - fdm.cgX, 0], [0, EXT.left], [0, EXT.right]];
    return pts.every(([f, r]) => o.x + fx * f + rx * r < -38.1);
  }

  // ---- one fixed step of the simulation: the pilot's hands, the switches and the engine, the run-up, the radio
  function simStep(h) {
    const c = input.tick(h);
    if (lockIn) { if (Math.abs(c.elev) > 0.3 || Math.abs(c.ail) > 0.3) lockWarn = 1; c.elev = 0; c.ail = 0; }
    if (primeT > 0) { primeT -= h; sys.c.mix = primeT > 0 ? 1 : 0; }
    const starting = startHeld || input.keys.has('KeyN');
    if (starting && phase === 'cockpit') sys.c.key = 4; else if (sys.c.key === 4) sys.c.key = 3;
    if (ru) runupStep(h, c);
    const r = sys.step(h, c.throttle, fdm.s.omega * 30 / Math.PI);
    c.fire = r.fire; c.starter = r.starter; c.mixture = sys.c.mix;
    // one magneto: a little less power (the run-up's magneto check)
    c.mag = sys.c.key === 2 ? 0.888 : sys.c.key === 1 ? 0.878 : 1;
    atcAcc += h;
    if (atcAcc >= 1 / 30 && atc) {
      const o = fdm.s.out, tr = atc.st.trf;
      if (tr !== lastTrf) { lastTrf = tr; trfSeen = 0; }
      if (tr && tr.phase === 'air' && inView(tr.x, tr.y, tr.z)) trfSeen += atcAcc;
      atc.tick(atcAcc, world()); atcAcc = 0;
      collide(o); recSample(o);
    }
    return c;
  }
  function world() {
    const o = fdm.s.out, n = noseAt(o);
    return { x: o.x, y: o.y, hdg: o.hdg, gs: o.gs, onGround: o.onGround, agl: o.agl, nose: { x: n.x, y: n.y }, where: GROUND.where(o.x, o.y), running: sys.e.running, power: sys.avBus(), critical: critical(o), vs: o.vs / 196.85, thr: input.c.throttle, clear: clearOfRwy(o), seen: trfSeen };
  }
  // rotation and the flare: no time to read sentences
  const critical = (o) => (o.onGround && o.ias > 35) || (!o.onGround && o.agl < 15);

  // ---- can the pilot see that point now? The view (where the pilot looks, the field of view) and the airplane's own
  // structure seen from the left seat. The structure angles were measured on the model for Section 7 and are approximate.
  // Worked out from the flight model's attitude, not the camera, so the lockstep tests get the same answer.
  const Rv = new Array(9);
  function inView(tx, ty, tz) {
    const o = fdm.s.out; qMat(fdm.s.q, Rv);
    const dn = ty - o.y, de = tx - o.x, dd = -((tz || 0) + 1.2 - (o.z + 0.9));
    const f = dn * Rv[0] + de * Rv[3] + dd * Rv[6], r = dn * Rv[1] + de * Rv[4] + dd * Rv[7], d = dn * Rv[2] + de * Rv[5] + dd * Rv[8];
    if (Math.hypot(dn, de, dd) > 6000) return false;
    const yaw = Math.atan2(r, f) / D2R, el = Math.atan2(-d, Math.hypot(f, r)) / D2R;
    if (S.st.view !== 'seat') return Math.abs(wrap(yaw - S.st.yaw)) < 70;
    const hf = (S.st.hfov || 74) / 2, asp = innerWidth / Math.max(1, innerHeight), vf = Math.atan(Math.tan(hf * D2R) / asp) / D2R;
    if (Math.abs(wrap(yaw - S.st.yaw)) > hf || Math.abs(el - S.st.pitch) > vf) return false;
    if (Math.abs(yaw) > 140) return false;                                   // behind the cabin
    if (yaw > -38 && yaw < -20 && el > -15) return false;                    // left windshield post and door frame
    if (yaw > 18 && yaw < 33 && el > -12) return false;                      // right windshield post and the compass
    if (Math.abs(yaw) > 45 && Math.abs(yaw) < 135 && el > 3) return false;   // the high wing
    if (yaw > -94 && yaw < -84) return false;                                // left wing strut
    if (Math.abs(yaw) < 40 && el < -12) return false;                        // the panel and the cowling
    return el > -28;                                                         // the door sills
  }
  // ---- the other airplanes: drawn where the radio's traffic is; touching one ends the flight
  const others = () => { const A = atc.st; return [['ak', A.ak], [A.trf ? A.trf.kind : 'ke', A.trf], ['tg', A.rr]].filter(([, t]) => t && t.phase && t.phase !== 'none' && t.phase !== 'gone' && t.x != null); };
  function collide(o) {
    if (ended) return;
    for (const [id, t] of others()) {
      const dz = (o.z - C172.cgY) - (t.z || 0), d = Math.hypot(o.x - t.x, o.y - t.y, dz);
      if (d < (o.onGround && (t.z || 0) < 1 ? 9 : 15)) {
        const where = o.onGround ? (GROUND.where(o.x, o.y).kind === 'runway' ? 'on the runway' : 'on the ground') : 'in the air';
        logIt('crash', `Collision with ${OTH[id].name} ${where}.`);
        crash(`You collided with ${OTH[id].name} ${where}. ${o.onGround ? 'Before you move, look where you are going, and stop where Ground or Tower tells you to.' : 'In the pattern, keep the traffic you were told about in sight, follow it, and go around if you are closing on it.'}`, 'collision');
        return;
      }
    }
  }
  function drawTraffic() {
    const on = new Set();
    for (const [id, t] of others()) {
      on.add(id); const h = (t.hdg || 0) * D2R, k = S.NOSE - fdm.cgX, air = (t.z || 0) > 1;
      const pitch = id === 'ak' ? (t.phase === 'final' ? 2 : t.phase === 'ga' ? 8 : 0) : (t.pitch || 0);
      S.setOther(id, { x: t.x + Math.sin(h) * k, y: t.y + Math.cos(h) * k, z: t.z || 0, hdg: t.hdg || 0, pitch, bank: t.bank || 0, spin: t.phase !== 'tow', light: air, tint: OTH[id].tint });
    }
    for (const id of Object.keys(OTH)) if (!on.has(id) && S.others[id] && S.others[id].c.visible) S.setOther(id, null);
  }

  // ---- the run-up (before takeoff, POH p. 4-15): hands-off helpers for the throttle, the controls and the magnetos
  function newRunup(done) { return { done, sweep: null, ctl: {}, ctlOk: done, target: null, at1800: done, hold: 0, mag: null, magDone: done, magOk: done, drop: null, idleOk: done, lowOk: done }; }
  const rpmNow = () => fdm.s.omega * 30 / Math.PI;
  function runupStep(h, c) {
    const u = ru, rpm = rpmNow();
    if (u.sweep != null) {   // full and free: back, forward, left, right, a second each
      u.sweep += h; const k = Math.floor(u.sweep), f = Math.sin((u.sweep - k) * Math.PI);
      if (k === 0) c.elev = f; else if (k === 1) c.elev = -f; else if (k === 2) c.ail = -f; else if (k === 3) c.ail = f; else u.sweep = null;
    }
    // the lines count only at the run-up itself: a long taxi at about 1,800 RPM must not tick the 1,800 RPM line off
    const here = steps[step] && steps[step].id === 'runup';
    if (!here && !u.mag) { u.target = null; u.magQ = false; return; }
    if (c.elev > 0.85) u.ctl.u = 1; if (c.elev < -0.85) u.ctl.d = 1; if (c.ail < -0.85) u.ctl.l = 1; if (c.ail > 0.85) u.ctl.r = 1;
    if (!u.ctlOk && u.ctl.u && u.ctl.d && u.ctl.l && u.ctl.r) u.ctlOk = true;
    if (u.target != null && !u.mag) { c.throttle = clamp(c.throttle + clamp((u.target - rpm) * 1.6e-3, -0.4, 0.4) * h, 0, 1); }
    if (!u.at1800) { if (Math.abs(rpm - 1800) < 60) { u.hold += h; if (u.hold > 1) { u.at1800 = true; u.hold = 0; } } else u.hold = 0; }
    // the magneto button pressed away from 1,800 RPM: the throttle goes there first, then the check starts by itself
    if (u.magQ && !u.mag && u.at1800 && Math.abs(rpm - 1800) < 60) { u.magQ = false; startMag(); }
    if (u.mag) {   // the key from BOTH to L, back to BOTH, to R, back to BOTH, with the RPM drop read on each
      const m = u.mag; m.t += h;
      if (m.t < 0.6) { sys.c.key = 3; m.base.push(rpm); }
      else if (m.t < 3.6) { sys.c.key = 2; if (m.t > 2.6) m.L = Math.min(m.L, rpm); }
      else if (m.t < 5.0) sys.c.key = 3;
      else if (m.t < 8.0) { sys.c.key = 1; if (m.t > 7.0) m.R = Math.min(m.R, rpm); }
      else {
        sys.c.key = 3; const base = m.base.reduce((a, b) => a + b, 0) / m.base.length;
        u.drop = { L: Math.round(base - m.L), R: Math.round(base - m.R) }; u.mag = null; u.magDone = true;
        u.magOk = u.drop.L > 0 && u.drop.R > 0 && u.drop.L <= 150 && u.drop.R <= 150 && Math.abs(u.drop.L - u.drop.R) <= 50;
        logIt('runup', `Magneto check at ${Math.round(base)} RPM: left drop ${u.drop.L}, right drop ${u.drop.R}.`);
      }
    }
    if (u.magDone && !u.idleOk && rpm < 800) u.idleOk = true;
    if (u.idleOk && !u.lowOk) { if (rpm <= 1000 && rpm > 500 && c.throttle > 0.005) { u.hold += h; if (u.hold > 0.6) { u.lowOk = true; u.target = null; u.hold = 0; } } else if (rpm <= 1000 && rpm > 500 && u.target == null) { u.hold += h; if (u.hold > 0.6) { u.lowOk = true; u.hold = 0; } } else u.hold = 0; }
  }
  function startMag() {
    if (!input.c.park) { toast('Set the parking brake first.', '', 2500); return; }
    if (!ru.at1800 || Math.abs(rpmNow() - 1800) > 120) { ru.target = 1800; ru.magQ = true; toast('Throttle to 1,800 RPM first: the magnetos are checked at that power. The check starts once it is steady.', '', 3500); return; }
    ru.target = null; ru.mag = { t: 0, base: [], L: 1e9, R: 1e9 };
  }

  // ---- the frame: fixed steps for the time that passed, then the picture, the strip, the sounds
  // A mistake in one frame must never stop the picture (three.js stops its loop on an exception): show it once, keep going.
  let frameErr = null;
  // the walkaround's labels follow the camera of the frame just drawn: placed after the drawing, they cannot trail behind
  S.onDrawn(() => { if (phase === 'walk') pre.place(); });
  S.onFrame((dt) => {
    try { frame(dt); } catch (e) {
      if (!frameErr) { frameErr = e; console.error(e); toast(`Something went wrong on this page (${e.message}). Please tell us; Start over may help.`, 'bad', 12000, true); }
    }
  });
  function frame(dt) {
    if (!atc) return;   // nothing to run until Start is pressed (the radio and the run are made in begin())
    frames++;
    sys.show();
    if (phase === 'walk') { pre.update(dt); audio.update(fdm.s.out, false, true); return; }
    if (!paused && !ended && !lockstep) fdm.advance(dt, simStep, 0.25);
    const o = fdm.s.out; vsi += (o.vs - vsi) * Math.min(1, dt / 1.3);
    place(); hud(o); audio.update(o, S.st.view === 'seat', paused || ended); events(o); guide(o); tray.update(o); drawMap(o); drawTraffic(); sysLog(); ckl.update();
    if (frames % 6 === 0) ckl.draw();
    if (frames % 10 === 0) dgUpdate();
    if (lockWarn) { lockWarn = 0; if (!toastHas('control lock')) toast('The yoke will not move: the control lock is still in it. Remove it (checklist) before you taxi.', 'bad', 6000, true); }
  }
  function advanceLocked(sec) { const n = Math.round(sec / fdm.H); for (let i = 0; i < n && !ended; i++) { if (fdm.s.crashed) break; fdm.step(fdm.H, simStep(fdm.H)); } }

  // ---- instruments strip
  const ro = (id, v, cls) => { const e = $('#ro-' + id); e.firstElementChild.textContent = v; e.className = 'ro' + (cls ? ' ' + cls : ''); };
  function hud(o) {
    const ias = pitotBad ? 0 : o.ias;
    ro('ias', Math.max(0, Math.round(ias)), ias > C172.speeds.vne ? 'bad' : (o.flaps > 10.5 && ias > 85) || (o.flaps > 0.5 && ias > 110) ? 'warn' : '');
    ro('alt', String(Math.round(o.altFt / 10) * 10)); ro('vs', (vsi > 0 ? '+' : '') + Math.round(vsi / 10) * 10); ro('hdg', String(Math.round(o.hdg) % 360 || 360).padStart(3, '0')); ro('rpm', String(Math.round(o.rpm / 10) * 10), o.rpm > 2700 ? 'bad' : '');
    const c = input.c; $('#yokebox i').style.left = 50 + c.ail * 45 + '%'; $('#yokebox i').style.top = 50 - c.elev * 45 + '%'; $('#rudbar i').style.left = 50 + c.rud * 45 + '%';
    $('#thrbar i').style.height = c.throttle * 100 + '%'; if (input.src.touch.thr == null) $('#tthr i').style.height = c.throttle * 100 + '%'; $('#trimbar i').style.top = 50 - c.trim * 46 + '%';
    $('#flapro b').textContent = Math.round(o.flaps) + '°' + (Math.abs(o.flaps - c.flaps) > 0.5 ? '→' + c.flaps : '');
    $('#ro-brk b').textContent = c.park ? 'PARK' : c.brakeL > 0.05 || c.brakeR > 0.05 ? (c.brakeL > 0.05 && c.brakeR > 0.05 ? 'ON' : c.brakeL > 0.05 ? 'LEFT' : 'RIGHT') : '—';
    $('#ro-brk').className = 'ro' + (c.park ? ' bad' : c.brakeL > 0.05 || c.brakeR > 0.05 ? ' warn' : '');
    $('#ro-oil b').textContent = Math.round(sys.e.oilP); $('#ro-oil').className = 'ro' + (sys.e.running && sys.e.oilP < 20 && sys.e.sinceStart > 30 ? ' bad' : '');
    $('#stall').hidden = !o.stallHorn || ended;
  }

  // ---- what the flight model reports: touchdowns, bounces, limits, crashes
  function events(o) {
    for (const e of fdm.s.events) {
      if (e.n <= lastEv) continue; lastEv = e.n;
      if (rec) { rec.fev.push({ t: nowT(), kind: e.kind, text: e.text }); if (e.kind === 'touchdown' && e.td) rec.tds.push({ t: nowT(), td: e.td }); }
      if (e.kind === 'touchdown') { audio.chirp(Math.min(1, Math.max(0.25, e.td.fpm / 500))); }
      if (e.kind === 'crash') { logIt('crash', e.text); crash(e.text, 'aircraft'); return; }
      if (e.kind !== 'touchdown') logIt('aircraft', e.text);
      toast(e.text, e.kind === 'touchdown' ? (e.td.kind === 'gentle' || e.td.kind === 'normal' ? 'good' : 'bad') : e.kind === 'limit' || e.kind === 'strike' || e.kind === 'hard' || e.kind === 'bounce' || e.kind === 'nosefirst' ? 'bad' : '');
    }
    // the landing report, once the airplane has slowed after a touchdown
    const td = fdm.s.lastTd;
    if (td && td !== lastTdShown && o.onGround && o.gs < 25) {
      lastTdShown = td; const g = GROUND.where(td.x, td.y);
      const past = td.y, off = td.x, side = off > 0 ? 'right' : 'left';
      const rep = { when: new Date().toISOString(), fpm: Math.round(td.fpm), kind: td.kind, ias: Math.round(td.ias), past: Math.round(past), off: +off.toFixed(1), bounce: td.bounce, noseFirst: td.noseFirst, pitch: +td.pitch.toFixed(1), onRunway: g.kind === 'runway' };
      landings.push(rep); flightTd.push(rep); save();
      logIt('landing', `Touchdown ${rep.fpm} ft/min (${rep.kind}), ${rep.ias} kt, ${rep.onRunway ? `${fmt(rep.past * 3.281)} ft past the threshold, ${Math.abs(rep.off * 3.281).toFixed(0)} ft ${side} of the centerline` : 'not on the runway'}.`);
      toast(`Landing: ${rep.fpm} ft/min down (${rep.kind}), ${rep.ias} knots, ${rep.onRunway ? `${fmt(rep.past * 3.281)} ft past the threshold, ${Math.abs(rep.off * 3.281).toFixed(0)} ft ${side} of the centerline` : 'NOT on the runway'}${rep.bounce ? ', bounced' : ''}${rep.noseFirst ? ', nose wheel first' : ''}.`, rep.kind === 'hard' || rep.bounce || rep.noseFirst || !rep.onRunway ? 'bad' : 'good', 9000);
    }
  }
  // a crash or a collision ends the flight: say what happened, and offer a restart from the start of this part of the flight
  function crash(text, kind = 'aircraft') {
    if (ended) return;
    const o = fdm.s.out;
    if (rec) rec.crash = { t: nowT(), text, kind, onGround: !!o.onGround };
    ended = true; input.releaseAll(); voice.stopAll(); setPaused(false);
    const sec = (steps[step] && steps[step].sec) || 'taxi', from = sec === 'walk' ? 'taxi' : PART_OF[sec] || 'taxi';
    // the flight so far is scored and kept: the debrief shows what led to it
    let R = null; try { R = collect(); R.ended = 'crash'; lastRec = R; lastScore = score(R); keepRecord(R); } catch (e) { console.warn('record', e); }
    dropResume();
    $('#en-h').textContent = 'The flight ended';
    $('#endbody').innerHTML = `<p>${esc(text)}</p><p class="sub">In the airplane this would be an accident. Look at what led to it in the debrief, start again from the beginning of this part of the flight (${esc(SEC[sec === 'walk' ? 'taxi' : sec])}), from the whole flight, or choose another.</p>`;
    $('#enbtns').innerHTML = `<button class="primary" id="en-again">Restart: ${esc(PARTS.find((x) => x.id === from)?.label || 'this part')}</button>${lastScore ? '<button id="en-deb">Debrief this flight</button>' : ''}<button id="en-whole">The whole flight</button><button id="en-start">Choose a flight</button>`;
    $('#en-again').onclick = () => begin(mis, from, { noDisp: true, mode }); $('#en-whole').onclick = () => begin(mis, null, { mode }); $('#en-start').onclick = () => showStart();
    if (lastScore) $('#en-deb').onclick = () => { $('#ovEnd').hidden = true; openDebrief(); };
    $('#ovEnd').hidden = false; $('#en-again').focus();
  }
  // parked and secured: the flight is scored, saved, and the debrief opens
  function finish() {
    if (finished) return; finished = true;
    const ps = parkSpot(mis), pd = parkDist(), atSpot = pd < ps.tol;
    logIt('end', 'Parked and secured.');
    const R = collect(); R.ended = 'parked'; R.parked = { dist: +pd.toFixed(1), ok: atSpot, name: ps.name, t: nowT() }; R.secured = !!(rec && rec.secured);
    const S = score(R); lastRec = R; lastScore = S;
    keepFlight(R, S, { dist: +pd.toFixed(1), ok: atSpot, name: ps.name });
    save(); dropResume();
    openDebrief();
  }
  function keepFlight(R, S, parked) {
    const A = atc.st, kept = keepRecord(R);
    flights.push({ id: R.id, when: R.when, mission: { ...mis }, mode, part: R.part, ended: R.ended, secs: Math.round(R.end), cats: Object.fromEntries(S.cats.map((c) => [c.id, c.pct])), verdict: S.verdict ? S.verdict.pass : null, goArounds: A.ga.n, parked, kept,
      counts: { ok: R.decisions.filter((d) => d.first === 'ok').length, wrong: R.decisions.filter((d) => d.first === 'wrong').length, neutral: R.decisions.filter((d) => d.first === 'neutral').length } });
  }
  // the pilot ends the flight where it is (the pause card): what was flown so far is scored, kept and debriefed
  function endHere() {
    if (ended || finished || !rec || !atc) return;
    finished = true; ended = true; input.releaseAll(); voice.stopAll(); $('#ovPause').hidden = true;
    logIt('end', 'Flight ended here by the pilot.');
    const R = collect(); R.ended = 'stopped';
    const S = score(R); lastRec = R; lastScore = S;
    keepFlight(R, S, null); save(); dropResume();
    openDebrief();
  }
  // the debrief of the last flight (or of a saved one)
  const debrief = createDebrief({ root: $('#ovDeb'), voice, AP, createDiagram, onPractice: (p) => { audio.start(); voice.start(); begin(lastRec ? { ...lastRec.mission } : mis, p || null, { mode: 'practice', noDisp: true }); },
    buttons: { list: [['Fly it again', () => begin(lastRec ? { ...lastRec.mission } : mis, lastRec ? lastRec.part : part, { mode: lastRec ? lastRec.mode : mode })], ['A fresh version', () => begin(missionOf('fresh', seedNow()), lastRec ? lastRec.part : part, { mode: lastRec ? lastRec.mode : mode })], ['Choose a flight or a part', () => showStart()]], onClose: () => { $('#bdeb').hidden = !lastScore; if ($('#ovStart').hidden && $('#ovEnd').hidden && $('#ovDisp').hidden) setPaused(false); } } });
  function openDebrief(R, S, o) {
    if (R) { lastRec = R; lastScore = S || score(R); }
    if (!lastRec) return;
    closeOv(); $('#ovStart').hidden = true; voice.stopAll(); setPaused(true);
    debrief.show(lastRec, lastScore, o || {}); $('#bdeb').hidden = false;
  }
  $('#bdeb').onclick = () => openDebrief();
  // the engine and the switches: things worth telling the pilot
  let sysSeen = 0;
  function sysLog() {
    while (sysSeen < sys.log.length) {
      const e = sys.log[sysSeen++];
      if (e.kind === 'avn-start') { if (rec) startRec().avn = true; toast('The avionics master was ON during the start. The POH: it "must be off during engine start to prevent possible damage to avionics".', 'bad', 8000); logIt('start', 'Avionics master on during the engine start.'); }
      else if (e.kind === 'started') { if (rec) { const r = startRec(); r.t = nowT(); r.noClear = !sys.c.clear; } toast('The engine is running. Check the oil pressure.', 'good', 3000); logIt('start', `Engine started${sys.c.clear ? '' : ' without calling the propeller area clear'}.`); }
      else if (e.kind === 'mixture') { toast(steps[step] && steps[step].id === 'secure' ? 'Mixture idle cutoff: the engine stops.' : 'The engine stopped: the mixture is in idle cutoff. After a start, advance it smoothly to RICH.', steps[step] && steps[step].id === 'secure' ? '' : 'bad', 5000); logIt('engine', 'Engine stopped: mixture idle cutoff.'); }
      else if (e.kind === 'fuel') { toast('The engine stopped: no fuel reaches it. Fuel selector BOTH, fuel shutoff pushed in.', 'bad', 7000); logIt('engine', 'Engine stopped: fuel.'); }
      else if (e.kind === 'key-off') { toast('Ignition OFF: the engine stops.', '', 3000); logIt('engine', 'Ignition off.'); }
    }
  }

  // ---- the steps of the flight. sec: the part of the flight (where a crash restarts); jump: only reached by gotoStep
  const onA1 = (g) => g.kind === 'taxiway' && g.id === 'A1';
  const pastOut = () => atc.st.phase !== 'out';
  const landedNow = () => atc.st.phase === 'landed' || atc.st.phase === 'in';
  function parkDist() { const o = fdm.s.out, p = parkSpot(mis); return Math.hypot(o.x - p.x, o.y - p.y); }
  const parkedNow = () => { const o = fdm.s.out; return o.onGround && o.gs < 0.5 && input.c.park && parkDist() < parkSpot(mis).tol; };
  function buildSteps(m) {
    const th = m.ramp === 'th', A = () => atc.st, cl = () => atc.st.clr, sp = spotPose(m), S2 = [];
    const add = (sec, id, t, p, done, more = {}) => S2.push({ sec, id, t, p, done, ...more });
    add('walk', 'start', 'Start the engine', 'Work down the checklist (POH pp. 4-11 and 4-12). Use its buttons, or click the switch itself in the cockpit. Hold <kbd>N</kbd> (or the Start button) for the starter; <kbd>M</kbd> moves the mixture.', () => sys.e.running && sys.e.sinceStart > 3 && sys.c.mix > 0.8, { ckl: 'start' });
    add('walk', 'after', 'After start', 'The after start checklist (POH p. 4-12): oil pressure rising, avionics master on, flaps up. The radio comes on with the avionics master.', () => ckl.complete('after') || A().atis.heard || A().called.gnd, { ckl: 'after' });
    add('taxi', 'atis', 'Get the ATIS', 'Put the ATIS (125.65) in the standby window (the buttons under the radio), swap it into the active window (<kbd>Y</kbd>) and listen to all of it: the wind, the runway in use, the altimeter and the letter. The airport diagram is under <kbd>B</kbd>.', () => A().atis.heard || A().called.gnd || !!cl().taxi);
    add('taxi', 'gnd', 'Call Ground', `Put Ground (121.70) in the active window. Listen first: if someone is talking, wait for the end. Then pick your call (keys <kbd>1</kbd> to <kbd>4</kbd>). You are ${th ? 'at the T-hangars' : `on the main ramp, spot ${sp.spot}`}. Keep the parking brake on until you are cleared.`, () => !!cl().taxi);
    add('taxi', 'rb', 'Read back the taxi clearance', (th ? 'Read back the runway, the route and the hold short instruction.' : 'Read back the runway and the route.') + ' If part of the call was missing, ask "Say again". The diagram (<kbd>B</kbd>) draws the route you were given.', () => (cl().taxi && cl().taxi.ok) || pastOut());
    if (th) {
      add('taxi', 'cross27', 'Taxi via Charlie, hold short of 27', 'Release the parking brake (<kbd>P</kbd>), a little power (<kbd>R</kbd>), steer with the rudder pedals (<kbd>Q</kbd> <kbd>E</kbd>). Go east to Charlie, then right (south). Stop before the yellow hold lines across Charlie for runway 27 (<kbd>Space</kbd> brakes) and wait: Ground clears you across. Steer while you listen: the radio never stops the airplane.', (o, g) => (A().crossed || 0) >= 1 || onA1(g) || pastOut());
      add('taxi', 'toA1', 'Charlie and Alpha to A1', 'Cross runway 27 and follow Charlie south. At the bend turn left (east), follow Charlie to Alpha, then turn right on Alpha and go south. Turn left onto A1 and stop before the hold lines.', (o, g) => onA1(g) || pastOut());
    } else add('taxi', 'taxi', 'Taxi via Alpha to A1', 'Release the parking brake (<kbd>P</kbd>), a little power (<kbd>R</kbd>), steer with the rudder pedals (<kbd>Q</kbd> <kbd>E</kbd>). East to the ramp lane, north to the ramp exit, right onto Alpha, then south. Alpha Two (the second turn on your left) leads onto the runway: not your route. Turn left at A1 and stop before the yellow hold lines (<kbd>Space</kbd> brakes). Keep listening while you taxi: Ground can change the plan.', (o, g) => onA1(g) || pastOut());
    add('taxi', 'runup', 'Run-up at the hold line', 'Stop short of the hold lines on A1 and set the parking brake (this field has no run-up pad). Run the before takeoff checklist (POH p. 4-15): 1,800 RPM, each magneto, back to idle, trim and flaps for takeoff. Its buttons do each item for you, or use the controls.', () => ckl.complete('runup') || A().called.twr || pastOut(), { ckl: 'runup' });
    add('depart', 'twr', 'Tell Tower you are ready', 'Tower (118.30) in the active window, then tell Tower you are ready at A1. Tower may say "hold short", "line up and wait" or "cleared for takeoff": each means something different. Read back what Tower tells you, and act only on calls with your own call sign.', () => A().called.twr || !!cl().hold36 || !!cl().luaw || !!cl().tko || pastOut());
    add('depart', 'wait', 'Hold short: wait', '"Hold short" means: stay behind the hold lines. Watch the runway and listen. Another Cessna with a call sign much like yours may be cleared to land: that call is not for you.', () => !!cl().luaw || !!cl().tko || pastOut());
    add('depart', 'luaw', 'Line up and wait', '"Line up and wait" lets you onto the runway, not off it. Release the brake, taxi onto runway 36, line up on the centerline and stop. Wait for "cleared for takeoff" and read it back.', () => !!cl().tko || pastOut());
    add('depart', 'tko', 'Take off', 'Cleared for takeoff: full power (<kbd>Shift</kbd>+<kbd>R</kbd>), keep straight with right rudder (<kbd>E</kbd>). At 55 knots ease the yoke back (<kbd>S</kbd>) and let it fly. Climb at 74 knots.', (o) => (!o.onGround && o.agl > 20) || landedNow());
    add('pattern', 'climb', 'Climb out', 'Hold 74 knots with the nose: about 8 to 10 degrees up. Small right rudder keeps the ball centered. At 2,150 ft on the altimeter (700 ft above the field), turn left to 270.', (o) => (o.altFt > FIELD_FT + 650 && Math.abs(wrap(o.hdg - 270)) < 25) || landedNow());
    add('pattern', 'xwind', 'Crosswind', 'Keep climbing on 270. When the runway is behind your left shoulder, turn left again to 180, the downwind leg.', (o) => (Math.abs(wrap(o.hdg - 180)) < 25 && o.x < -600) || landedNow());
    add('pattern', 'downwind', 'Downwind', 'Level at 2,450 ft (1,000 above the field), about 2,200 RPM, 90 to 100 knots; trim until the nose stays put with no keys pressed. Follow the highway south. Tower may call traffic: find it (look out, <kbd>J</kbd> <kbd>L</kbd> or drag the view), then say "traffic in sight" only once you have seen it, or "negative contact". Before landing checklist. Read back the landing clearance.', (o) => (o.y < -150 && o.x < -500) || landedNow(), { ckl: 'land' });
    add('land', 'base', 'Base', 'Abeam the numbers: power to about 1,500 RPM, flaps 10 (<kbd>X</kbd>), 75 knots. Turn base when it is your turn (the traffic you follow has passed, or Tower calls your base): near the water tower, turn left to 090 and add flaps 20.', (o) => (Math.abs(wrap(o.hdg - 90)) < 30 && o.y < -300) || landedNow());
    add('land', 'final', 'Final', 'Turn left to line up with runway 36. Flaps 30, 65 knots. Aim at the numbers: if they move up the windshield you are low (add power), down and you are high. Keep looking at the runway: if it is not clear, or the approach does not look right, go around.', (o) => (o.onGround && o.mains > 0) || landedNow());
    add('land', 'touch', 'Touchdown, rollout, turn off', 'Over the runway: power to idle, raise the nose a little at a time and hold it off; main wheels first. Keep straight with the rudder, brake (<kbd>Space</kbd>) to a fast walk. Tower: "turn left next taxiway, contact Ground": read it back, turn off, and stop once every part of the airplane is past the hold lines.', () => A().phase === 'in');
    add('in', 'gndin', 'Clear of the runway: flaps up, call Ground', 'Stopped past the hold lines. Flaps up (after landing checklist). Ground (121.70) in the active window, then tell Ground where you are and where you are going. Stay where you are until Ground clears you.', () => !!cl().taxiIn, { ckl: 'afterland' });
    add('in', 'rbin', 'Read back the taxi clearance', 'Read back the route and any hold short. The diagram (<kbd>B</kbd>) draws it.', () => (cl().taxiIn && cl().taxiIn.ok) || parkDist() < 30);
    add('in', 'taxiin', th ? 'Taxi to the T-hangars' : `Taxi to spot ${sp.spot}`, th ? 'Taxi on the route Ground gave you. Stop at the hold lines for runway 27 and wait for Ground to clear you across. Then Charlie north to the T-hangars.' : `Taxi on the route Ground gave you back to the main ramp${'' } and spot ${sp.spot}. If Ground said hold short of runway 27, stop at the hold lines and wait to be cleared across.`, () => parkDist() < 30);
    add('in', 'park', 'Park', th ? 'Stop in front of your T-hangar (the pulsing ring on the diagram) and set the parking brake (<kbd>P</kbd>).' : `Stop on spot ${sp.spot} (the white circle on the diagram, a pulsing ring when it is open) and set the parking brake (<kbd>P</kbd>).`, () => parkedNow() || (!sys.e.running && fdm.s.out.gs < 0.5));
    add('in', 'secure', 'Shut down and secure', 'Securing the airplane (POH p. 4-17), in this order. The engine stops when the mixture goes to idle cutoff.', () => ckl.complete('secure'), { ckl: 'secure' });
    add('in', 'done', 'Flight complete', 'Parked and secured. Your flight is saved in this browser.', () => false);
    add('pattern', 'ga', 'Go around', 'Balked landing (POH): full power, flaps to 20°, climb at 60 knots; flaps 10° once clear of obstacles, then up at a safe height above 65 knots. Tell Tower "going around" and read back what Tower says. Then fly the pattern again: straight ahead, crosswind at 700 ft above the field.', (o) => o.altFt > FIELD_FT + 450 && o.vs > 0, { jump: true, next: 'climb' });
    return S2;
  }
  const idx = (id) => steps.findIndex((s) => s.id === id);
  function gotoStep(id) { const i = idx(id); if (i >= 0) { step = i; showStep(); } }
  function showStep() {
    const s = steps[step]; if (!s) return;
    if (rec && (!rec.parts.length || rec.parts[rec.parts.length - 1].sec !== s.sec)) { rec.parts.push({ t: nowT(), sec: s.sec, ...(carry && !rec.parts.length ? { resumed: true } : {}) }); checkpoint(s.sec); }
    const real = steps.filter((x) => !x.jump), n = real.indexOf(s);
    if (teach()) { $('#gt').textContent = s.jump ? s.t : `Step ${n + 1} of ${real.length}: ${s.t}`; $('#gp').innerHTML = s.p; }
    else { $('#gt').textContent = `Checkride · ${SEC[s.sec]}`; $('#gp').innerHTML = 'Simulated assessment: no hints and no marks while you fly. The airport diagram (<kbd>B</kbd>) and the checklists stay available.'; }
    $('#gn').textContent = ''; ckl.reset(); ckl.update(); ckl.draw();
  }
  function guide(o) {
    const g = GROUND.where(o.x, o.y);
    for (let n = 0; n < 4; n++) {
      const s = steps[step]; if (!s || s.id === 'done' || !s.done(o, g)) break;
      const next = s.next ? idx(s.next) : step + 1; if (next < 0 || next >= steps.length || (steps[next].jump && !s.next)) break;
      let left = [];
      if (s.ckl && !ckl.complete(s.ckl)) { const L = ckl.list(s.ckl); left = L ? L.slice(ckl.ci).filter((x) => !x.opt && !x.ok()) : []; if (left.length) logIt('checklist', `${s.t}: moved on with ${left.length} checklist line${left.length > 1 ? 's' : ''} not done (${left.map((x) => x.t).join(', ')}).`); }
      if (s.id === 'secure' && rec) rec.secured = !left.length;
      if (s.id === 'runup' && rec && ru && !rec.runup) rec.runup = { t: nowT(), magDone: !!ru.magDone, magOk: !!ru.magOk, drop: ru.drop, left: left.map((x) => `${x.t} ${x.want}`) };
      step = next; showStep();
    }
    if (steps[step] && steps[step].id === 'done' && !finished) finish();
    // the line under the guide: where you are on the airport, and how far from the line you are following
    let cue = '';
    if (o.onGround) {
      if (g.kind === 'taxiway' || g.kind === 'taxilane' || g.kind === 'runway') {
        const cl = centreline(o.x, o.y, g); const rx = Math.cos(o.hdg * D2R), ry = -Math.sin(o.hdg * D2R);
        const side = (o.x - cl.x) * rx + (o.y - cl.y) * ry;
        cue = `${g.kind === 'runway' ? 'Runway ' + g.id : g.kind === 'taxiway' ? 'Taxiway ' + g.id : 'Ramp lane'} · ${Math.abs(side).toFixed(1)} m ${side > 0 ? 'right' : 'left'} of the centerline · ${o.gs.toFixed(0)} kt`;
      } else cue = `${g.kind === 'ramp' ? 'On the ramp' : 'On the grass'} · ${o.gs.toFixed(0)} kt`;
      const sid = steps[step] && steps[step].id; if (sid === 'taxiin' || sid === 'park') cue += ` · ${Math.round(parkDist())} m to ${parkSpot(mis).name}`;
    } else cue = `${fmt(o.agl / 0.3048)} ft above the ground`;
    $('#cue').textContent = cue;
  }
  function centreline(x, y, g) {
    const segs = g.kind === 'runway' ? GROUND.rwys.filter((r) => r.id === g.id).map((r) => [[r.a.x, r.a.y], [r.b.x, r.b.y]]) : g.kind === 'taxiway' ? GROUND.twys.filter((t) => t.id === g.id).map((t) => [t.a, t.b]) : (AP.taxilanes || []).flatMap((t) => t.pts.slice(1).map((p, i) => [t.pts[i], p]));
    let best = { d: 1e9, x, y };
    for (const [a, b] of segs) { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L2, 0, 1), px = a[0] + t * dx, py = a[1] + t * dy, d = Math.hypot(x - px, y - py); if (d < best.d) best = { d, x: px, y: py }; }
    return best;
  }
  $('#gnext').onclick = () => { const s = steps[step]; if (!s || s.id === 'done') return; const n = s.next ? idx(s.next) : step + 1; if (n > 0 && n < steps.length && !steps[n].jump) { step = n; showStep(); } };
  $('#gprev').onclick = () => { if (step > 0 && !steps[step].jump) { step--; showStep(); } };
  $('#gmin').onclick = () => { const m = $('#guide').classList.toggle('min'); $('#gmin').textContent = m ? 'Show' : 'Hide'; };

  // ---- the compact checklists (POH Section 4): each line reads the cockpit as it is; one line at a time is "next"
  const onOff = (v) => (v > 0.5 ? 'ON' : 'OFF');
  const rpmTxt = () => `${Math.round(rpmNow() / 10) * 10} RPM`;
  const comTxt = () => `${fmtF(atc.st.com.act)} / ${fmtF(atc.st.com.sby)}`;
  const CKL = {
    start: [
      { h: 'Before starting', t: 'Brakes', want: 'SET', now: () => (input.c.park ? 'SET' : 'OFF'), ok: () => input.c.park, act: ['Set', () => { input.c.park = true; }] },
      { t: 'Electrical equipment', want: 'OFF', now: () => (sys.c.nav || sys.c.taxi || sys.c.land || sys.c.strobe ? 'ON' : 'OFF'), ok: () => !(sys.c.nav || sys.c.taxi || sys.c.land || sys.c.strobe), act: ['Off', () => { Object.assign(sys.c, { nav: 0, taxi: 0, land: 0, strobe: 0 }); }] },
      { t: 'Avionics master', want: 'OFF', now: () => onOff(sys.c.avn), ok: () => sys.c.avn < 0.5, act: ['Off', () => sys.set('avn', 0)] },
      { t: 'Fuel selector', want: 'BOTH', now: () => SEL_POS[sys.c.sel], ok: () => sys.c.sel === 0, act: ['Both', () => sys.set('sel', 0)] },
      { t: 'Fuel shutoff', want: 'ON (push in)', now: () => (sys.c.shutoff < 0.5 ? 'ON' : 'OFF'), ok: () => sys.c.shutoff < 0.5, act: ['Push in', () => sys.set('shutoff', 0)] },
      { h: 'Starting the engine', t: 'Throttle', want: 'OPEN 1/4 INCH', now: () => Math.round(input.c.throttle * 100) + '%', ok: () => input.c.throttle > 0.02 && input.c.throttle < 0.16, act: ['Open 1/4 inch', () => { input.c.throttle = 0.06; }] },
      { t: 'Mixture', want: 'IDLE CUTOFF', now: () => (sys.c.mix < 0.05 ? 'CUTOFF' : sys.c.mix > 0.95 ? 'RICH' : Math.round(sys.c.mix * 100) + '%'), ok: () => sys.c.mix < 0.05, act: ['Cutoff', () => sys.set('mix', 0)] },
      { t: 'Propeller area', want: 'CLEAR', now: () => (sys.c.clear ? 'CLEAR' : 'look'), ok: () => sys.c.clear, act: ['Look, call "Clear!"', () => { sys.c.clear = true; toast('Nobody near the propeller. "CLEAR!"', '', 2500); }] },
      { t: 'Master switch', want: 'ON', now: () => onOff(sys.c.master), ok: () => sys.c.master > 0.5, act: ['On', () => sys.set('master', 1)] },
      { t: 'Flashing beacon', want: 'ON', now: () => onOff(sys.c.beacon), ok: () => sys.c.beacon > 0.5, act: ['On', () => sys.set('beacon', 1)] },
      { t: 'Aux fuel pump', want: 'ON', now: () => onOff(sys.c.pump), ok: () => sys.c.pump > 0.5, act: ['On', () => sys.set('pump', 1)] },
      { t: 'Mixture', want: 'RICH 3 to 5 s, then IDLE CUTOFF', now: () => `fuel flow ${sys.e.ff.toFixed(1)} gph`, ok: () => sys.e.primed >= 2.5 && sys.c.mix < 0.05 && primeT <= 0, act: ['Prime (4 s)', () => { primeT = 4; }] },
      { t: 'Aux fuel pump', want: 'OFF', now: () => onOff(sys.c.pump), ok: () => sys.c.pump < 0.5, act: ['Off', () => sys.set('pump', 0)] },
      { t: 'Ignition', want: 'START, release when it starts', now: () => (sys.e.running ? 'RUNNING' : sys.e.cranking ? 'CRANKING' : KEY_POS[sys.c.key]), ok: () => sys.e.running, hold: true },
      { t: 'Mixture', want: 'ADVANCE to RICH', now: () => (sys.c.mix > 0.95 ? 'RICH' : sys.c.mix < 0.05 ? 'CUTOFF' : Math.round(sys.c.mix * 100) + '%'), ok: () => sys.e.running && sys.c.mix > 0.8, act: ['Rich', () => sys.set('mix', 1)], id: 'mixrich' },
    ],
    after: [
      { h: 'After start (POH p. 4-12)', t: 'Oil pressure', want: 'CHECK (rising)', now: () => Math.round(sys.e.oilP) + ' psi', ok: () => sys.e.oilP > 20 },
      { t: 'Navigation lights', want: 'ON as required', now: () => onOff(sys.c.nav), ok: () => true, act: ['Toggle', () => sys.toggle('nav')], opt: true },
      { t: 'Avionics master', want: 'ON', now: () => onOff(sys.c.avn), ok: () => sys.c.avn > 0.5, act: ['On', () => sys.set('avn', 1)] },
      { t: 'Radios', want: 'ON', now: () => (sys.avBus() ? 'ON' : 'no power'), ok: () => sys.avBus() },
      { t: 'Flaps', want: 'RETRACT', now: () => Math.round(fdm.s.out.flaps) + '°', ok: () => input.c.flaps === 0, act: ['Up', () => { input.c.flaps = 0; }] },
    ],
    // POH p. 4-15, Before Takeoff: the lines for parts this simulator has (no seats, doors, annunciators, friction lock, autopilot)
    runup: [
      { h: 'Before takeoff (POH p. 4-15)', t: 'Parking brake', want: 'SET', now: () => (input.c.park ? 'SET' : 'OFF'), ok: () => input.c.park && fdm.s.out.gs < 1, act: ['Set', () => { input.c.park = true; }] },
      { t: 'Flight controls', want: 'FREE and CORRECT', now: () => `${Object.keys(ru.ctl).length} of 4 ways`, ok: () => ru.ctlOk, act: ['Move them full travel', () => { ru.sweep = 0; }] },
      { t: 'Mixture', want: 'RICH', now: () => (sys.c.mix > 0.95 ? 'RICH' : Math.round(sys.c.mix * 100) + '%'), ok: () => sys.c.mix > 0.9, act: ['Rich', () => sys.set('mix', 1)] },
      { t: 'Fuel selector valve', want: 'RECHECK BOTH', now: () => SEL_POS[sys.c.sel], ok: () => sys.c.sel === 0, act: ['Both', () => sys.set('sel', 0)] },
      { t: 'Throttle', want: '1800 RPM', now: rpmTxt, ok: () => ru.at1800, act: ['Set 1,800 RPM', () => { ru.target = 1800; }] },
      { t: 'Magnetos', want: 'CHECK (drop under 150 RPM, within 50 of each other)', now: () => (ru.mag ? `checking ${KEY_POS[sys.c.key]}` : ru.drop ? `L −${ru.drop.L}, R −${ru.drop.R}` : KEY_POS[sys.c.key]), ok: () => ru.magDone, act: ['Check: L, BOTH, R, BOTH', startMag] },
      { t: 'Vacuum gage', want: 'CHECK', now: () => (sys.e.running && rpmNow() > 1500 ? '5.0 in Hg' : 'low at idle'), ok: () => ru.magDone },
      { t: 'Engine instruments and ammeter', want: 'CHECK', now: () => `oil ${Math.round(sys.e.oilP)} psi`, ok: () => ru.magDone && sys.e.oilP > 25 },
      { t: 'Throttle', want: 'CHECK IDLE', now: rpmTxt, ok: () => ru.idleOk, act: ['Idle', () => { ru.target = null; input.c.throttle = 0; }] },
      { t: 'Throttle', want: '1000 RPM or LESS', now: rpmTxt, ok: () => ru.lowOk, act: ['Set 1,000 RPM', () => { ru.target = 950; }] },
      { t: 'Strobe lights', want: 'AS DESIRED', now: () => onOff(sys.c.strobe), ok: () => true, act: ['Toggle', () => sys.toggle('strobe')], opt: true },
      { t: 'Radios and avionics', want: 'SET (Tower 118.30)', now: comTxt, ok: () => atc.st.com.act === KHZ.TWR || atc.st.com.sby === KHZ.TWR, act: ['Tower to standby', () => atc.setSby(KHZ.TWR)] },
      { t: 'Elevator trim', want: 'SET for takeoff', now: () => Math.round(input.c.trim * 100) + '% up', ok: () => input.c.trim >= 0.05 && input.c.trim <= 0.3, act: ['Set', () => { input.c.trim = 0.15; }] },
      { t: 'Wing flaps', want: 'SET for takeoff (0° to 10°)', now: () => Math.round(fdm.s.out.flaps) + '°', ok: () => input.c.flaps <= 10, act: ['Up', () => { input.c.flaps = 0; }] },
    ],
    // POH Section 4, Before Landing: the lines for parts this simulator has
    land: [
      { h: 'Before landing (POH)', t: 'Fuel selector valve', want: 'BOTH', now: () => SEL_POS[sys.c.sel], ok: () => sys.c.sel === 0, act: ['Both', () => sys.set('sel', 0)] },
      { t: 'Mixture', want: 'RICH', now: () => (sys.c.mix > 0.95 ? 'RICH' : Math.round(sys.c.mix * 100) + '%'), ok: () => sys.c.mix > 0.9, act: ['Rich', () => sys.set('mix', 1)] },
      { t: 'Landing and taxi lights', want: 'ON', now: () => `${onOff(sys.c.land)} / ${onOff(sys.c.taxi)}`, ok: () => sys.c.land > 0.5 && sys.c.taxi > 0.5, act: ['On', () => { sys.set('land', 1); sys.set('taxi', 1); }] },
    ],
    afterland: [
      { h: 'After landing (POH p. 4-17)', t: 'Wing flaps', want: 'UP', now: () => Math.round(fdm.s.out.flaps) + '°', ok: () => input.c.flaps === 0, act: ['Up', () => { input.c.flaps = 0; }] },
    ],
    secure: [
      { h: 'Securing the airplane (POH p. 4-17)', t: 'Parking brake', want: 'SET', now: () => (input.c.park ? 'SET' : 'OFF'), ok: () => input.c.park, act: ['Set', () => { input.c.park = true; }] },
      { t: 'Electrical equipment', want: 'OFF', now: () => (sys.c.nav || sys.c.taxi || sys.c.land || sys.c.strobe ? 'ON' : 'OFF'), ok: () => !(sys.c.nav || sys.c.taxi || sys.c.land || sys.c.strobe), act: ['Off', () => { Object.assign(sys.c, { nav: 0, taxi: 0, land: 0, strobe: 0 }); }] },
      { t: 'Avionics master switch', want: 'OFF', now: () => onOff(sys.c.avn), ok: () => sys.c.avn < 0.5, act: ['Off', () => sys.set('avn', 0)] },
      { t: 'Mixture', want: 'IDLE CUTOFF (pulled full out)', now: () => (sys.e.running ? (sys.c.mix < 0.05 ? 'CUTOFF, stopping' : 'RICH, running') : 'CUTOFF, stopped'), ok: () => sys.c.mix < 0.05 && !sys.e.running, act: ['Cutoff', () => sys.set('mix', 0)] },
      { t: 'Ignition switch', want: 'OFF', now: () => KEY_POS[sys.c.key], ok: () => sys.c.key === 0, act: ['Off', () => sys.set('key', 0)] },
      { t: 'Master switch', want: 'OFF', now: () => onOff(sys.c.master), ok: () => sys.c.master < 0.5, act: ['Off', () => sys.set('master', 0)] },
      { t: 'Control lock', want: 'INSTALL', now: () => (lockIn ? 'IN' : 'OUT'), ok: () => lockIn, act: ['Install', () => { lockIn = true; pre.props.lock.visible = true; logIt('secure', 'Control lock installed.'); }] },
      { t: 'Fuel selector valve', want: 'LEFT or RIGHT (no cross feeding)', now: () => SEL_POS[sys.c.sel], ok: () => sys.c.sel !== 0, act: ['Left', () => sys.set('sel', 1)] },
    ],
  };
  const ckl = (() => {
    let ci = 0, all = false, key = null, sig = '';
    // the list for a checklist key (the step's own when none is given); the start list gets the control lock when it is still in
    const list = (k0) => { const s = steps[step]; const k = k0 || (s && s.ckl); if (!k) return null; const L = CKL[k].slice(); if (lockIn && k === 'start') L.unshift({ h: 'Cabin (POH p. 4-7)', t: 'Control wheel lock', want: 'REMOVE', now: () => (lockIn ? 'IN' : 'OUT'), ok: () => !lockIn, act: ['Remove', () => { lockIn = false; pre.props.lock.visible = false; logIt('preflight', 'Control lock removed from the cockpit.'); }] }); return L; };
    function update() {
      const L = list(); if (!L) { key = null; return; }
      if (steps[step].ckl !== key) { key = steps[step].ckl; ci = 0; }
      // the engine running makes the start lines before it moot
      if (key === 'start' && sys.e.running) { const j = L.findIndex((x) => x.id === 'mixrich'); if (ci < j) { for (let i = ci; i < j; i++) if (!L[i].ok()) { logIt('start', `Checklist line not done before the start: ${L[i].t} ${L[i].want}.`); if (rec) startRec().missed.push(`${L[i].t} ${L[i].want}`); } ci = j; } }
      while (ci < L.length && L[ci].ok()) ci++;
    }
    function draw() {
      const el = $('#ckl'), L = list(); if (!L) { if (el.innerHTML) el.innerHTML = ''; return; }
      const from = all ? 0 : Math.max(0, ci - 1), to = all ? L.length : Math.min(L.length, ci + 3);
      let h = '';
      const head = (i) => { for (let j = i; j >= 0; j--) if (L[j].h) return L[j].h; return ''; };
      h += `<div class="ckh"><b>${esc(head(Math.min(ci, L.length - 1)))}</b><span>${Math.min(ci, L.length)} of ${L.length}</span><button id="ckall">${all ? 'Fewer' : 'All'}</button></div><ol class="ckl">`;
      for (let i = from; i < to; i++) {
        const x = L[i], done = i < ci, now = i === ci;
        h += `<li class="${done ? 'done' : now ? 'now' : ''}"><i>${done ? '✓' : now ? '›' : '○'}</i><span><b>${esc(x.t)}</b> ${esc(x.want)}</span><em>${esc(x.now())}</em>`;
        if (now && x.hold) h += `<button class="primary" id="ckhold">Start (hold) <kbd>N</kbd></button>`;
        else if (now && x.act) h += `<button data-ci="${i}">${esc(x.act[0])}</button>`;
        h += '</li>';
      }
      h += '</ol>';
      if (ci >= L.length) h += `<p class="ckdone">${key === 'start' ? 'Engine running.' : key === 'secure' ? 'Secured.' : 'Done.'}</p>`;
      // redraw only when something changed (the hold button must stay under the finger)
      if (h === sig) return; sig = h;
      if (startHeld && $('#ckhold')) { // keep the button while it is held: only update the text around it
        $$('#ckl li em').forEach((e, n) => { const i = from + n; if (L[i]) e.textContent = L[i].now(); }); return;
      }
      el.innerHTML = h;
      $('#ckall').onclick = () => { all = !all; sig = ''; draw(); };
      el.querySelectorAll('button[data-ci]').forEach((b) => (b.onclick = () => { const x = L[+b.dataset.ci]; x.act[1](); audio.start(); sig = ''; update(); draw(); }));
      const hb = $('#ckhold'); if (hb) { const on = (e) => { e.preventDefault(); startHeld = true; audio.start(); }, off = () => { startHeld = false; sig = ''; }; hb.addEventListener('pointerdown', on); hb.addEventListener('pointerup', off); hb.addEventListener('pointercancel', off); hb.addEventListener('pointerleave', off); }
    }
    // press the button of line i of the list on screen now (the tests use it like a click)
    function press(i) { const L = list(); const x = L && L[i]; if (x && x.act) { x.act[1](); sig = ''; update(); } return !!(x && x.act); }
    return { update, draw, press, reset() { ci = 0; key = null; sig = ''; }, get ci() { return ci; }, get key() { return key; }, list, complete: (k) => key === k && !!list(k) && ci >= list(k).length };
  })();

  // ---- toasts. In a checkride only plain information shows: no right or wrong while you fly.
  function toast(text, cls = '', ms = 5000, always = false) { if (!text) return; if (!teach() && cls && !always) return; const el = document.createElement('div'); el.className = 'toast panel ' + cls; el.textContent = text; $('#toasts').prepend(el); while ($('#toasts').children.length > 3) $('#toasts').lastChild.remove(); setTimeout(() => el.remove(), ms); }
  const toastHas = (s) => [...$('#toasts').children].some((e) => e.textContent.includes(s));

  // ---- the radio: the controllers (atc.js) and the tray on the screen
  const RS = { com1: { act: '', sby: '' }, com2: { act: '', sby: '' }, mic: 'com1', tx: false, dirty: true }; S.radio(RS);
  const playing = new Set(), markQ = [];
  function newATC(st) {
    voice.stopAll(); playing.clear(); markQ.length = 0; for (const id of Object.keys(OTH)) S.setOther(id, null);
    atc = createATC({ mission: mis, wind: mis.wind, seed: (mis.seed || 1) * 31 + (Date.now() % 9973) + 1, blocked: QS.has('blocked'), dur: voice.durByText });
    if (st.com) atc.preset({ com: st.com }); if (st.cleared) atc.preset({ cleared: st.cleared });
    atc.st.power = sys.avBus(); atcAcc = 0;
    atc.on(onRadio); tray.reset();
  }
  // what the radio says happened: which of it is a toast (only in Practice: you have to see and hear it yourself)
  const SAY_EV = new Set(['ground', 'runway', 'surprise', 'atis', 'goaround']);
  function onRadio(ev, d) {
    if (ev === 'tx') { if (d.heard) { voice.play(d, 0); playing.add(d); if (d.who === 'me') { RS.tx = true; RS.dirty = true; tray.heard(d); } } tray.dirty = true; }
    else if (ev === 'tune') { voice.play(d, Math.max(0, atc.st.t - d.at)); playing.add(d); tray.dirty = true; }
    else if (ev === 'txend') { playing.delete(d); if (d.who === 'me') { RS.tx = false; RS.dirty = true; while (markQ.length) tray.mark(markQ.shift()); } if (d.heard && d.who !== 'me') tray.heard(d); tray.dirty = true; }
    else if (ev === 'com') { for (const tx of [...playing]) if (tx.freq !== atc.st.com.act) { voice.stop(tx); playing.delete(tx); } tray.dirty = true; screens(); }
    else if (ev === 'blocked') { if (rec) { rec.blocked++; rec.blockedT = nowT(); } voice.blocked(d.over); playing.delete(d.over); tray.note('Blocked: you pressed the microphone while someone else was talking. Neither call got through (the squeal).', 'bad'); tray.dirty = true; }
    else if (ev === 'mark') {   // the verdict on your own call shows once you have finished saying it (in Practice)
      logIt('radio', `${d.id}: ${d.res}${d.note ? ' (' + d.note + ')' : ''}`);
      if (!teach()) return;
      if (!/^hold-/.test(d.id) && atc.air.some((x) => x.who === 'me' && !x.ended)) markQ.push(d); else tray.mark(d);
    }
    else if (ev === 'noreply') { tray.note(`No answer on ${fmtF(d.freq)}. ${STN[d.freq] === 'ATIS' ? 'That is the ATIS: a recording. Nobody listens there.' : 'Check the frequency in the active window.'}`, ''); }
    else if (ev === 'event') {
      logIt(d.kind, d.text);
      if (d.wind) setWind(d.wind.dir, d.wind.kt);
      if (d.kind === 'goaround') gotoStep('ga');
      if (SAY_EV.has(d.kind)) toast(d.text, d.kind === 'ground' ? 'bad' : d.kind === 'runway' ? 'good' : '', 5000);
    }
    else if (ev === 'hold') { if (!d.ok) toast(`You crossed the hold line for runway ${d.h.rwy}${d.why ? ' ' + d.why : ' without a clearance'}.`, 'bad', 8000); logIt('hold', `${d.ok ? 'Crossed' : 'CROSSED'} the hold line for runway ${d.h.rwy} at ${d.h.twy}.`); }
  }
  function screens() {
    const on = sys.avBus(), c = atc.st.com;
    RS.com1.act = on ? fmtF(c.act) : ''; RS.com1.sby = on ? fmtF(c.sby) : ''; RS.com2.act = on ? '122.95' : ''; RS.com2.sby = on ? '121.50' : ''; RS.dirty = true;
  }
  const tray = createTray();
  function createTray() {
    const el = $('#radio'); let lastPow = null, lastKey = '', fb = null, log = [], shownCrit = null;
    const chips = [['ATIS', KHZ.ATIS], ['GND', KHZ.GND], ['TWR', KHZ.TWR]];
    el.innerHTML = `<div class="rhead"><span class="rlbl">COM1</span><span class="ract"><b id="ract">---.--</b><small id="ractn"></small></span><button id="rflip" title="Swap active and standby">⇄ <kbd>Y</kbd></button><span class="rsby"><b id="rsby">---.--</b><small id="rsbyn"></small></span></div>
      <div class="rtune"><span>Standby:</span>${chips.map(([n, k]) => `<button data-f="${k}">${n} ${fmtF(k)}</button>`).join('')}<button id="rdn" aria-label="Standby down 25 kHz">−</button><button id="rup" aria-label="Standby up 25 kHz">+</button></div>
      <div id="rrx" class="rrx"><i></i><span id="rrxt"></span></div>
      <ol id="rch"></ol><div id="rfb"></div>
      <div class="rfoot"><button id="rtr">Transcript <kbd>V</kbd></button><span id="rhint"></span></div><div id="rlog" hidden></div>`;
    el.querySelectorAll('.rtune button[data-f]').forEach((b) => (b.onclick = () => { atc.setSby(+b.dataset.f); audio.start(); }));
    $('#rflip').onclick = () => flip(); $('#rdn').onclick = () => atc.tune(-1); $('#rup').onclick = () => atc.tune(1);
    $('#rtr').onclick = () => toggleTr();
    function flip() { if (!sys.avBus()) { toast('The radio has no power: master and avionics switches.', '', 2500); return; } atc.flip(); audio.start(); voice.start(); }
    function cycle() { const ks = chips.map((c) => c[1]); const i = ks.indexOf(atc.st.com.sby); atc.setSby(ks[(i + 1) % ks.length]); }
    function toggleTr() { settings.transcript = !settings.transcript; save(); $('#rlog').hidden = !settings.transcript; drawLog(); tray.dirty = true; }
    const name = (k) => ({ ATIS: 'ATIS', GND: 'Ground', TWR: 'Tower', UNICOM: 'UNICOM' }[STN[k]] || '');
    function marked(text, diff) {
      if (!diff || !diff.length || !teach()) return esc(text); const set = new Set(diff);
      return text.split(/(\s+)/).map((w) => { const k = w.toLowerCase().replace(/[^a-z0-9]+/g, ''); return k && set.has(k) ? `<em>${esc(w)}</em>` : esc(w); }).join('');
    }
    function draw(o) {
      const pow = sys.avBus(), c = atc.st.com, crit = critical(o);
      if (pow !== lastPow) { lastPow = pow; el.classList.toggle('off', !pow); screens(); atc.st.power = pow; if (!pow) { voice.stopAll(); playing.clear(); } }
      $('#ract').textContent = fmtF(c.act); $('#ractn').textContent = name(c.act); $('#rsby').textContent = fmtF(c.sby); $('#rsbyn').textContent = name(c.sby);
      el.querySelectorAll('.rtune button[data-f]').forEach((b) => b.classList.toggle('on', +b.dataset.f === c.sby));
      // what you hear now
      const air = pow ? atc.onAir(c.act) : null, me = atc.air.find((x) => x.who === 'me' && x.started && !x.ended);
      const atis = pow && c.act === KHZ.ATIS ? atc.air.find((x) => x.atis && x.started && !x.ended) : null;
      const now = me || air || atis;
      let rx = '';
      if (!pow) rx = 'Radio off: it needs the master and the avionics master switches.';
      else if (now) {
        const who = now.who === 'me' ? 'TX You' : 'RX ' + WHO[now.who];
        const frac = clamp((atc.st.t - now.at) / now.dur, 0, 1), words = now.text.split(' '), n = Math.max(1, Math.ceil(words.length * frac));
        rx = `<b>${who}</b>${settings.transcript ? ': ' + esc(words.slice(0, n).join(' ')) + (n < words.length ? ' …' : '') : ''}`;
      } else rx = `Quiet on ${fmtF(c.act)}${name(c.act) ? ' (' + name(c.act) + ')' : ''}.`;
      $('#rrxt').innerHTML = rx; $('#rrx').className = 'rrx' + (me ? ' tx' : now ? ' rx' : '');
      // the choices
      const ch = atc.choices(), busy = !!(air && air.who !== 'me');
      const k = ch.list.map((x) => x.k).join(',') + '|' + crit + '|' + busy + '|' + !!me + '|' + pow;
      if (k !== lastKey || shownCrit !== crit) {
        lastKey = k; shownCrit = crit;
        // a new list (someone else began to talk, the choices changed) keeps the keyboard focus on the same choice
        const ae = document.activeElement, fk = ae && ae.closest && ae.closest('#rch') ? ae.dataset.k : null;
        $('#rch').innerHTML = !pow ? '' : ch.list.length ? ch.list.slice(0, 4).map((x, i) => `<li><button data-k="${x.k}" class="${busy ? 'busy' : ''}" ${me ? 'disabled' : ''}><kbd>${i + 1}</kbd><b>${esc(x.label)}</b>${crit ? '' : `<span>${marked(x.text, x.diff)}</span>`}</button></li>`).join('') : `<li class="none">${ch.why === 'listen' ? 'Nothing to say now: listen.' : ''}</li>`;
        $$('#rch button').forEach((b) => (b.onclick = () => choose(b.dataset.k)));
        if (fk) { const b = $$('#rch button').find((x) => x.dataset.k === fk); if (b && !b.disabled) b.focus({ preventScroll: true }); }
      }
      $('#rhint').textContent = busy ? 'Someone is talking: wait for the end.' : '';
    }
    function choose(k) {
      if (!atc) return; audio.start(); voice.start();
      const r = atc.choose(k);
      if (!r.ok && r.why === 'transmitting') toast('You are still transmitting.', '', 1500);
      else if (!r.ok && r.why === 'no power') toast('The radio has no power.', '', 2000);
      lastKey = ''; tray.dirty = true;
    }
    function chooseN(i) { const list = atc.choices().list; if (list[i]) choose(list[i].k); }
    function mark(d) {
      const cls = d.res === 'ok' ? 'good' : d.res === 'wrong' ? 'bad' : 'mid';
      const head = d.res === 'ok' ? 'Correct.' : d.res === 'wrong' ? (d.firstMark ? 'Incorrect: marked once.' : 'Incorrect again (already marked).') : 'Allowed.';
      const tail = d.res !== 'wrong' ? '' : /^hold-/.test(d.id) ? 'Stop and listen: the controller tells you what to do next. The airplane is yours.' : 'Listen to the reply and try again: the airplane is yours.';
      note(`<b>${head}</b> ${esc(d.note || '')}${tail ? ' <i>' + tail + '</i>' : ''}`, cls, true);
    }
    function note(html, cls, isHtml) { fb = { html: isHtml ? html : esc(html), cls, t: performance.now() }; $('#rfb').innerHTML = `<p class="${cls}">${fb.html}</p>`; log.push({ who: '', text: $('#rfb').textContent, cls }); drawLog(); }
    function heard(tx) { log.push({ who: WHO[tx.who], text: tx.cut != null || tx.blocked ? tx.text.slice(0, tx.cut ?? tx.text.length) + ' (cut off)' : tx.text, freq: fmtF(tx.freq), atis: tx.atis }); if (log.length > 40) log.shift(); drawLog(); }
    function drawLog() { const L = $('#rlog'); if (L.hidden) return; L.innerHTML = log.filter((x) => !x.atis).slice(-10).map((x) => x.who ? `<p><b>${esc(x.who)}</b> <small>${x.freq}</small> ${esc(x.text)}</p>` : `<p class="${x.cls}">${esc(x.text)}</p>`).join(''); L.scrollTop = 1e6; }
    $('#rlog').hidden = !settings.transcript;
    return { dirty: true, update(o) { if (frames % 4 === 0 || this.dirty) { this.dirty = false; draw(o); } if (fb && performance.now() - fb.t > 14000) { fb = null; $('#rfb').innerHTML = ''; } }, choose, chooseN, flip, cycle, toggleTr, mark, note, heard, reset() { log = []; fb = null; lastKey = ''; lastPow = null; $('#rfb').innerHTML = ''; drawLog(); }, get log() { return log; } };
  }

  // ---- the airport diagram in the cockpit (the same drawing as Section 7, from the same data as the 3D airport)
  const dg = createDiagram(AP); $('#dgbox').appendChild(dg.svg);
  let dgOpen = false, dgKey = null;
  let dgZoom = false;
  function toggleDg(v) { dgOpen = v == null ? !dgOpen : !!v; $('#dgm').hidden = !dgOpen; $('#bdg').setAttribute('aria-pressed', String(dgOpen)); if (dgOpen) { dgKey = null; placeGuide(); dgUpdate(); } }
  $('#bdg').onclick = () => { audio.start(); toggleDg(); }; $('#dgx').onclick = () => toggleDg(false);
  $('#dgz').onclick = () => { dgZoom = !dgZoom; $('#dgz').setAttribute('aria-pressed', String(dgZoom)); $('#dgz').textContent = dgZoom ? 'Whole airport' : 'Zoom in'; if (!dgZoom) dg.zoom(null); dgUpdate(); };
  // the route you were given, piece by piece (diagram.js names the pieces), and where it stops
  const IN_ROUTES = {
    main: { A2: ['A2', 'A:330-380', 'stub380'], A3: ['A3', 'A:520-640', 'stub520'], A4: ['A4', 'A:1038-1180', 'A:962-1038', 'A:640-962', 'A:520-640', 'stub520'], A5: ['A5', 'A:1180-1516', 'A:1038-1180', 'A:962-1038', 'A:640-962', 'A:520-640', 'stub520'] },
    th: { A2: ['A2', 'A:330-380', 'A:380-520', 'A:520-640', 'C:A-bend', 'C:bend-962', 'C:962-1038', 'C:1038-end'], A3: ['A3', 'C:A-bend', 'C:bend-962', 'C:962-1038', 'C:1038-end'], A4: ['A4', 'A:1038-1180', 'A:962-1038', 'A:640-962', 'C:A-bend', 'C:bend-962', 'C:962-1038', 'C:1038-end'], A5: ['A5', 'A:1180-1516', 'A:1038-1180', 'A:962-1038', 'A:640-962', 'C:A-bend', 'C:bend-962', 'C:962-1038', 'C:1038-end'] },
  };
  function routeNow() {
    const A = atc.st, th = mis.ramp === 'th', hs = A.route.hs[A.route.i], hold = hs ? `hold:${hs.twy}:9/27:${hs.side}` : null;
    if (A.phase === 'out' && A.clr.taxi) return { ids: th ? ['C:1038-end', 'C:962-1038', 'C:bend-962', 'C:A-bend', 'A:520-640', 'A:380-520', 'A:330-380', 'A:8-330', 'A1'] : ['stub380', 'A:330-380', 'A:8-330', 'A1'], stop: hold || 'hold:A1:18/36:W' };
    if (A.phase === 'in' && A.clr.taxiIn && A.exitAt) return { ids: IN_ROUTES[th ? 'th' : 'main'][A.exitAt] || [], stop: hold };
    return null;
  }
  function dgUpdate() {
    if (!dgOpen || !atc) return;
    const o = fdm.s.out, A = atc.st, sc = dgZoom ? 1.5 : 2.8;
    if (dgZoom) dg.zoom({ x: clamp(o.x, -560, 260), y: clamp(o.y, 150, 1400) }, 0.7);
    dg.setYou({ x: o.x, y: o.y, hdg: o.hdg, s: sc });
    const g = others().find(([, t]) => (t.z || 0) < 1 && Math.hypot(t.x - o.x, t.y - o.y) < 1500);
    dg.setOther(g ? { x: g[1].x, y: g[1].y, hdg: g[1].hdg || 0, s: sc } : null);
    const r = teach() ? routeNow() : null, key = r ? r.ids.join() + '|' + r.stop : '';
    if (key !== dgKey) { dgKey = key; if (r) dg.showRoute(r.ids, r.stop); else dg.clearRoute(); }
    const sid = steps[step] && steps[step].id, ps = parkSpot(mis);
    if (teach() && A.pending === 'hsa') dg.highlight(-132, 380);
    else if (teach() && (sid === 'taxiin' || sid === 'park')) dg.highlight(ps.x, ps.y);
    else dg.highlight(null);
    $('#dgnote').textContent = teach() && r ? 'Blue: your route. Orange bar: where you stop.' : '';
  }

  // ---- clicking a switch in the 3D cockpit
  const cv = S.renderer.domElement; let down = null;
  cv.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  cv.addEventListener('pointerup', (e) => {
    const d = down; down = null; if (!d || phase !== 'cockpit' || S.st.view !== 'seat') return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6 || performance.now() - d.t > 450) return;
    const hit = partNear(e.clientX, e.clientY); if (hit) clickPart(hit);
  });
  const pv = new THREE.Vector3(), pc = new THREE.Vector3();
  function partNear(x, y) {
    const r = cv.getBoundingClientRect(); let best = null;
    for (const name of Object.keys(sys.PARTS)) {
      let b; try { b = np.partBox(name); } catch { continue; } if (!b || b.isEmpty()) continue;
      b.getCenter(pc); pv.copy(pc).project(S.cam); if (pv.z > 1) continue;
      const sx = r.left + (pv.x + 1) / 2 * r.width, sy = r.top + (1 - pv.y) / 2 * r.height, dd = Math.hypot(sx - x, sy - y);
      if (dd < 26 && (!best || dd < best.d)) best = { name, d: dd };
    }
    return best && best.name;
  }
  function clickPart(name) {
    const id = sys.PARTS[name]; audio.start(); let msg = '';
    if (id === 'key') { sys.c.key = sys.c.key === 0 ? 3 : 0; msg = `Ignition ${KEY_POS[sys.c.key]}${sys.c.key ? ' (hold N, or the Start button, to start)' : ''}`; }
    else if (id === 'mix') { sys.c.mix = sys.c.mix > 0.5 ? 0 : 1; msg = `Mixture ${sys.c.mix ? 'RICH' : 'IDLE CUTOFF'}`; }
    else if (id === 'sel') { sys.c.sel = (sys.c.sel + 1) % 3; msg = `Fuel selector ${SEL_POS[sys.c.sel]}`; }
    else if (id === 'shutoff') { sys.c.shutoff = sys.c.shutoff > 0.5 ? 0 : 1; msg = `Fuel shutoff ${sys.c.shutoff ? 'OFF (pulled)' : 'ON (in)'}`; }
    else if (id === 'park') { input.press('park'); msg = input.c.park ? 'Parking brake set' : 'Parking brake off'; }
    else if (id === 'thr') return;
    else { sys.toggle(id); msg = `${{ master: 'Master switch', avn: 'Avionics master', beacon: 'Beacon', pump: 'Aux fuel pump', nav: 'Nav lights', taxi: 'Taxi light', land: 'Landing light', strobe: 'Strobes' }[id]} ${onOff(sys.c[id])}`; }
    toast(msg, '', 1600); ckl.update(); ckl.draw();
  }

  // ---- keys that act once
  function onPress(name) {
    audio.start(); voice.start();
    if (name === 'view') toggleView();
    else if (name === 'help') openOv('ovHelp');
    else if (name === 'diagram') toggleDg();
    else if (name === 'pause') { if (!$('#ovHelp').hidden || !$('#ovSet').hidden) { closeOv(); return; } if (!$('#ovDisp').hidden) { closeDisp(); return; } if (!ended) { setPaused(!paused); $('#ovPause').hidden = !paused; } }
    else if (name === 'lookL') S.look(-62, -8); else if (name === 'lookR') S.look(62, -8); else if (name === 'lookAhead') { S.look(0, -4); S.st.hfov = 74; }
    else if (name === 'lookPanel') { const on = S.st.hfov !== 40; S.look(on ? -6 : 0, on ? -24 : -4); S.st.hfov = on ? 40 : 74; }
    else if (/^radio\d$/.test(name)) tray.chooseN(+name.slice(5) - 1);
    else if (name === 'flip') tray.flip(); else if (name === 'tune') tray.cycle(); else if (name === 'transcript') tray.toggleTr();
    else if (name === 'mixture') { sys.c.mix = sys.c.mix > 0.5 ? 0 : 1; primeT = 0; toast(`Mixture ${sys.c.mix ? 'RICH' : 'IDLE CUTOFF'}`, '', 1500); }
    else if (name === 'flapsUp' || name === 'flapsDown') toast(`Flaps ${input.c.flaps}°`, '', 1500);
    else if (name === 'park') toast(input.c.park ? 'Parking brake set' : 'Parking brake off', '', 1500);
  }
  function toggleView() { const v = S.st.view === 'seat' ? 'chase' : 'seat'; S.setView(v); S.look(0, v === 'seat' ? -4 : 0); $('#bview').innerHTML = v === 'seat' ? 'Outside view <kbd>C</kbd>' : 'Cockpit view <kbd>C</kbd>'; }

  // ---- overlays
  function openOv(id) { closeOv(); if (id === 'ovHelp') $('#helpbody').innerHTML = helpHTML(); if (id === 'ovSet') drawSettings(); $('#' + id).hidden = false; setPaused(true); const b = $('#' + id + ' [data-close]'); if (b) b.focus(); }
  function closeOv() { for (const id of ['ovHelp', 'ovSet', 'ovPause']) $('#' + id).hidden = true; if ($('#ovStart').hidden && $('#ovEnd').hidden && $('#ovDisp').hidden) setPaused(false); }
  $$('[data-close]').forEach((b) => (b.onclick = () => { closeOv(); audio.start(); }));
  $('#bhelp').onclick = () => openOv('ovHelp'); $('#bset').onclick = () => openOv('ovSet'); $('#bview').onclick = toggleView;
  $('#bstart').onclick = () => showStart(); $('#pa-start').onclick = () => showStart(); $('#pa-help').onclick = () => openOv('ovHelp'); $('#pa-deb').onclick = () => endHere();
  $('#bdisp').onclick = () => showDisp(false);
  // the dispatch sheet: before the flight (first), and from the top bar at any time (the airplane waits while it is open)
  function showDisp(first) {
    closeOv(); setPaused(true);
    $('#dispbody').innerHTML = dispatchHTML(mis, mode, part);
    $('#di-go').textContent = first ? (phase === 'walk' ? 'Go to the airplane' : 'Start flying') : 'Back to flying';
    $('#di-back').hidden = !first;
    $('#ovDisp').hidden = false; $('#di-go').focus();
  }
  function closeDisp() { $('#ovDisp').hidden = true; if ($('#ovStart').hidden && $('#ovEnd').hidden) setPaused(false); }
  $('#di-go').onclick = () => { audio.start(); voice.start(); closeDisp(); };
  $('#di-dg').onclick = () => { closeDisp(); toggleDg(true); };
  $('#di-back').onclick = () => showStart();
  // the start screen: the day, Practice or Checkride, the whole flight or one part of it, and the last start again
  let pick = { mission: settings.mission || 'main', part: settings.part || '' };
  function showStart() {
    closeOv(); setPaused(true); $('#ovEnd').hidden = true; $('#ovDisp').hidden = true;
    const btn = (attr, k, on, label, desc) => `<button ${attr}="${k}" aria-pressed="${on}"><b>${esc(label)}</b><span>${esc(desc)}</span></button>`;
    $('#mis').innerHTML = Object.values(MISSIONS).map((m) => btn('data-mis', m.id, m.id === pick.mission, m.label, m.desc)).join('');
    $('#modes').innerHTML = btn('data-mode', 'practice', settings.mode !== 'checkride', 'Practice', 'The step guide, the route on the diagram, and right or wrong on the radio as you go.') + btn('data-mode', 'checkride', settings.mode === 'checkride', 'Checkride (simulated assessment)', 'No hints and no marks while you fly. The diagram and the checklists stay. Results at the end.');
    $('#parts').innerHTML = btn('data-part', '', !pick.part, 'The whole flight', 'Walkaround, start, taxi, the pattern, the landing, the taxi back and the shutdown.') + PARTS.map((p) => btn('data-part', p.id, pick.part === p.id, p.label, p.desc)).join('');
    const ls = lastStart && lastStart.m, lbl = ls ? `${ls.id === 'fresh' ? 'A fresh flight' : (MISSIONS[ls.id] || MISSIONS.main).label}, ${lastStart.part ? (PARTS.find((x) => x.id === lastStart.part)?.label || 'part') : 'the whole flight'}` : '';
    $('#again').innerHTML = ls ? `<h2>Repeat</h2><p class="sub">Last start: ${esc(lbl)}.</p><div class="btns"><button id="ag-same">The same start again</button><button id="ag-fresh">A fresh version of it</button></div>` : '';
    // an interrupted flight first: it can go on from the start of the part it was in
    const rs = readJSON(RESUME, null), pl = (p) => (p ? PARTS.find((x) => x.id === p)?.label || p : 'the whole flight');
    if (rs && rs.rec && rs.mis && Date.now() - rs.when < 7 * 864e5) {
      $('#resume').innerHTML = `<p><b>Your last flight was interrupted.</b> ${esc(rs.mis.id === 'fresh' ? 'A fresh flight' : (MISSIONS[rs.mis.id] || MISSIONS.main).label)}, ${rs.mode === 'checkride' ? 'Checkride' : 'Practice'}, saved ${esc(new Date(rs.when).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }))}. It goes on from the start of <b>${esc(pl(rs.part))}</b>; everything before that stays in its record for the debrief. Starting another flight replaces it.</p><div class="btns"><button class="primary" id="rs-go">Resume: ${esc(pl(rs.part))}</button><button id="rs-drop">Discard it</button></div>`;
      $('#rs-go').onclick = () => { audio.start(); voice.start(); begin({ ...rs.mis }, rs.part, { mode: rs.mode, resume: rs.rec, noDisp: true }); };
      $('#rs-drop').onclick = () => { dropResume(); $('#resume').innerHTML = ''; $('#go').focus(); };
    } else $('#resume').innerHTML = '';
    // the flights saved in this browser, with their six results; the last three keep their whole record for the debrief
    const kept = readJSON(RECS, []), recent = flights.slice(-5).reverse();
    const ABBR = { pre: 'Preflight', gnd: 'Ground', radio: 'Radio', ctl: 'Control', app: 'Landing', judg: 'Judgment' };
    $('#recent').innerHTML = recent.length ? `<h2>Saved flights (this browser)</h2><ul class="sumlist">${recent.map((f) => `<li>${esc(new Date(f.when).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }))}: ${esc(f.mission.id === 'fresh' ? 'fresh flight' : (MISSIONS[f.mission.id] || MISSIONS.main).label)}${f.part ? ' (' + esc(pl(f.part)) + ')' : ''}, ${f.mode}${f.verdict != null ? (f.verdict ? ', satisfactory' : ', unsatisfactory') : ''}: ${f.cats ? Object.entries(f.cats).filter(([, v]) => v != null).map(([k, v]) => `${ABBR[k]} ${v}%`).join(' · ') : `${f.counts.ok} right, ${f.counts.wrong} wrong`}${f.id && kept.some((r) => r.id === f.id) ? ` <button class="lnk" data-deb="${f.id}">Debrief</button>` : ''}</li>`).join('')}</ul>` : '';
    $$('#recent [data-deb]').forEach((b) => (b.onclick = () => { const R = readJSON(RECS, []).find((r) => r.id === b.dataset.deb); if (R) { $('#ovStart').hidden = true; openDebrief(R, score(R)); } }));
    $$('#mis button').forEach((b) => (b.onclick = () => { pick.mission = b.dataset.mis; settings.mission = pick.mission; save(); $$('#mis button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }));
    $$('#modes button').forEach((b) => (b.onclick = () => { settings.mode = b.dataset.mode; save(); $$('#modes button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }));
    $$('#parts button').forEach((b) => (b.onclick = () => { pick.part = b.dataset.part; settings.part = pick.part; save(); $$('#parts button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }));
    if (ls) { $('#ag-same').onclick = () => { audio.start(); voice.start(); begin({ ...ls }, lastStart.part); }; $('#ag-fresh').onclick = () => { audio.start(); voice.start(); begin(missionOf('fresh', seedNow()), lastStart.part); }; }
    $('#ovStart').hidden = false; ($('#rs-go') || $('#go')).focus({ preventScroll: true }); $('#ovStart .card').scrollTop = 0;
  }
  $('#go').onclick = () => { audio.start(); voice.start(); begin(missionOf(pick.mission, seedNow()), pick.part || null); };
  $('#go-help').onclick = () => { $('#ovStart').hidden = true; openOv('ovHelp'); };
  ['pointerdown', 'keydown'].forEach((t) => window.addEventListener(t, () => { audio.start(); voice.start(); }, { once: true }));

  function helpHTML() {
    const k = (list) => list.map((c) => `<kbd>${c.replace(/^Key|^Digit/, '').replace('Arrow', '').replace('Comma', ',').replace('Period', '.').replace('Escape', 'Esc')}</kbd>`).join(' ');
    const rows = [
      ['Nose down / nose up (yoke)', `${k(KEYS.pitchDown)} / ${k(KEYS.pitchUp)}`], ['Roll left / right (yoke)', `${k(KEYS.rollLeft)} / ${k(KEYS.rollRight)}`],
      ['Rudder left / right (also steers on the ground)', `${k(KEYS.rudLeft)} / ${k(KEYS.rudRight)}`], ['More / less power', `${k(KEYS.power)} / ${k(KEYS.unpower)} (hold); <kbd>Shift</kbd>+${k(KEYS.power)} full, <kbd>Shift</kbd>+${k(KEYS.unpower)} idle; mouse wheel`],
      ['Trim nose up / nose down', `${k(KEYS.trimUp)} / ${k(KEYS.trimDown)} (hold)`], ['Flaps up / down one notch (0, 10, 20, 30)', `${k(KEYS.flapsUp)} / ${k(KEYS.flapsDown)}`],
      ['Brakes (both / left / right)', `${k(KEYS.brakes)} / ${k(KEYS.brakeL)} / ${k(KEYS.brakeR)}`], ['Parking brake', k(KEYS.park)],
      ['Starter (hold) / mixture rich or cutoff', `${k(KEYS.starter)} / ${k(KEYS.mixture)}`],
      ['Radio: say choice 1 to 4', `${k(KEYS.radio1)} ${k(KEYS.radio2)} ${k(KEYS.radio3)} ${k(KEYS.radio4)} or click; the airplane keeps moving`],
      ['Radio: swap active and standby / next chart frequency into standby / transcript', `${k(KEYS.flip)} / ${k(KEYS.tune)} / ${k(KEYS.transcript)}`],
      ['Airport diagram', k(KEYS.diagram)],
      ['Look left / right / at the panel / ahead', `${k(KEYS.lookL)} ${k(KEYS.lookR)} ${k(KEYS.lookPanel)} ${k(KEYS.lookAhead)}; or drag with the right mouse button`], ['Outside view', k(KEYS.view)],
      ['Pause, controls', `${k(KEYS.pause)}, ${k(KEYS.help)}`],
    ];
    return `<p class="sub">The yoke and rudder spring back to center when you let go; the trim decides where the nose sits with your hands off. Throttle, trim and flaps stay where you put them.</p>
      <h2>Walkaround</h2><p>Drag (or <kbd>A</kbd> <kbd>D</kbd>, the arrow keys) to walk around the airplane, the wheel or a pinch to step closer. Click a check in the list or its label on the airplane, look at the evidence, then decide. Open the door and select Get in when you are done.</p>
      <h2>Keyboard</h2><table class="keys">${rows.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>
      <h2>Cockpit switches</h2><p>Click a switch in the 3D cockpit (master, avionics, beacon, fuel pump, lights, ignition key, mixture, fuel selector, fuel shutoff, parking brake), or use the buttons in the checklist. In the run-up, the checklist buttons set 1,800 RPM, move the controls through their travel and turn the key through the magnetos for you.</p>
      <h2>Mouse</h2><p>Drag with the left button anywhere in the view to move the yoke (from where you pressed; let go and it centers). Wheel: throttle. Right button drag: look around.</p>
      <h2>Gamepad</h2><p>Left stick: yoke. Triggers: rudder left and right. Right stick up and down: power. A: brakes. B: parking brake. D-pad up and down: trim nose down and nose up; left and right: flaps up and down. Y: outside view. X: look at the panel. Start: pause. Set the dead zone and center in Settings.</p>
      <h2>Touch</h2><p>Left circle: yoke. Right slider: power. Buttons: rudder, flaps, trim, brakes, parking brake. Drag the view with one finger to look around. Tap a radio choice to say it.</p>`;
  }
  function drawSettings() {
    $('#setbody').innerHTML = `
      <h2>Controls</h2>
      <div class="row"><label>Sensitivity <input type="range" id="s-sens" min="0.5" max="1.5" step="0.05" value="${settings.sens}"></label><span id="s-sensv">${settings.sens.toFixed(2)}</span></div>
      <div class="row"><label><input type="checkbox" id="s-spring" ${settings.spring ? 'checked' : ''}> Keyboard yoke and rudder spring back to center</label></div>
      <div class="row"><label><input type="checkbox" id="s-mouse" ${settings.mouseYoke ? 'checked' : ''}> Left mouse drag moves the yoke (off: it looks around)</label></div>
      <h2>Gamepad</h2>
      <div class="row"><label>Dead zone <input type="range" id="s-dead" min="0" max="0.3" step="0.01" value="${settings.dead}"></label><span id="s-deadv">${settings.dead.toFixed(2)}</span><label>Curve <input type="range" id="s-expo" min="0" max="0.9" step="0.05" value="${settings.expo}"></label></div>
      <div class="row"><label><input type="checkbox" id="s-inv" ${settings.invertPad ? 'checked' : ''}> Invert pitch (stick forward = nose up)</label><button id="s-cal">Set center: let go of the sticks, then press</button></div>
      <p id="padinfo">No gamepad found. Press a button on it to wake it up.</p>
      <h2>Weather</h2><p class="note">The wind comes with the flight you choose (see the dispatch sheet, top bar: Flight): ${esc(WINDS[mis.wind].label)} today.</p>
      <h2>Radio</h2><div class="row"><label><input type="checkbox" id="s-tr" ${settings.transcript ? 'checked' : ''}> Show the words (transcript) as well as the voices</label></div>
      <h2>Sound and picture</h2>
      <div class="row"><label>Volume <input type="range" id="s-vol" min="0" max="1" step="0.05" value="${settings.sound}"></label><label>Picture <select id="s-q"><option value="auto">Automatic</option><option value="low">Faster (lower detail)</option><option value="high">Sharper</option></select></label></div>`;
    $('#s-q').value = settings.quality;
    const bind = (id, f) => $(id).addEventListener('input', (e) => { f(e.target); save(); });
    bind('#s-sens', (t) => { settings.sens = +t.value; $('#s-sensv').textContent = settings.sens.toFixed(2); });
    bind('#s-spring', (t) => { settings.spring = t.checked; }); bind('#s-mouse', (t) => { settings.mouseYoke = t.checked; });
    bind('#s-dead', (t) => { settings.dead = +t.value; $('#s-deadv').textContent = settings.dead.toFixed(2); }); bind('#s-expo', (t) => { settings.expo = +t.value; });
    bind('#s-inv', (t) => { settings.invertPad = t.checked; }); bind('#s-vol', (t) => { settings.sound = +t.value; audio.setVolume(settings.sound); voice.setVolume(settings.sound); });
    bind('#s-tr', (t) => { if (t.checked !== settings.transcript) tray.toggleTr(); });
    bind('#s-q', (t) => { settings.quality = t.value; applyQuality(); });
    $('#s-cal').onclick = () => { $('#padinfo').textContent = input.calibrate() ? 'Center set.' : 'No gamepad found.'; save(); };
    const tick = () => { if ($('#ovSet').hidden) return; const r = input.src.padRaw; if (r) $('#padinfo').textContent = `${r.id.slice(0, 40)} · sticks ${r.axes.slice(0, 4).map((v) => v.toFixed(2)).join(' ')} · yoke ${(input.c.ail * 100).toFixed(0)}% / ${(input.c.elev * 100).toFixed(0)}% · rudder ${(input.c.rud * 100).toFixed(0)}%`; requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
  function applyQuality() { const d = window.devicePixelRatio || 1; S.renderer.setPixelRatio(settings.quality === 'low' ? Math.min(d, 1) * 0.7 : settings.quality === 'high' ? Math.min(d, 2) : Math.min(d, 1.5)); window.dispatchEvent(new Event('resize')); }
  applyQuality();

  // ---- the map, north up, centred on you
  const mc = $('#mapc'), mg = mc.getContext('2d');
  function drawMap(o) {
    if (frames % 3) return;
    const W = mc.width, k = o.onGround ? 0.42 : 0.075, cx = o.onGround ? o.x : clamp(o.x, -2200, 1400), cy = o.onGround ? o.y : clamp(o.y, -2400, 3200);
    const X = (x) => W / 2 + (x - cx) * k, Y = (y) => W / 2 - (y - cy) * k;
    mg.fillStyle = '#2f4a2a'; mg.fillRect(0, 0, W, W);
    // highway and water tower (landmarks for the pattern)
    mg.strokeStyle = '#6e6a62'; mg.lineWidth = Math.max(2, 14 * k); mg.beginPath(); mg.moveTo(X(LM.road.x), Y(LM.road.y0)); mg.lineTo(X(LM.road.x), Y(LM.road.y1)); mg.stroke();
    mg.fillStyle = '#d9d2c3'; mg.beginPath(); mg.arc(X(LM.tower.x), Y(LM.tower.y), Math.max(4, 12 * k), 0, 7); mg.fill();
    for (const r of AP.ramps) { mg.fillStyle = '#7d7c78'; mg.beginPath(); r.poly.forEach(([x, y], i) => (i ? mg.lineTo(X(x), Y(y)) : mg.moveTo(X(x), Y(y)))); mg.closePath(); mg.fill(); }
    mg.lineCap = 'butt';
    for (const t of GROUND.twys) { mg.strokeStyle = '#8a8984'; mg.lineWidth = Math.max(1.5, t.w * k); mg.beginPath(); mg.moveTo(X(t.a[0]), Y(t.a[1])); mg.lineTo(X(t.b[0]), Y(t.b[1])); mg.stroke(); }
    for (const t of AP.taxilanes || []) { mg.strokeStyle = '#8a8984'; mg.lineWidth = Math.max(1, 8 * k); mg.beginPath(); t.pts.forEach(([x, y], i) => (i ? mg.lineTo(X(x), Y(y)) : mg.moveTo(X(x), Y(y)))); mg.stroke(); }
    for (const r of GROUND.rwys) { mg.strokeStyle = '#3d3f42'; mg.lineWidth = Math.max(3, r.w * k); mg.beginPath(); mg.moveTo(X(r.a.x), Y(r.a.y)); mg.lineTo(X(r.b.x), Y(r.b.y)); mg.stroke(); }
    for (const b of GROUND.obstacles) { mg.fillStyle = '#5a5f66'; mg.fillRect(X(b.x - b.w / 2), Y(b.y + b.d / 2), b.w * k, b.d * k); }
    if (o.onGround) { // taxiway centrelines and names, hold lines (across the taxiway, on the side where you wait)
      mg.strokeStyle = '#e8c33a'; mg.lineWidth = 1.5; for (const t of GROUND.twys) { mg.beginPath(); mg.moveTo(X(t.a[0]), Y(t.a[1])); mg.lineTo(X(t.b[0]), Y(t.b[1])); mg.stroke(); }
      mg.fillStyle = '#f4d547'; mg.font = 'bold 22px Archivo, sans-serif'; mg.textAlign = 'center'; mg.textBaseline = 'middle';
      for (const t of AP.taxiways) { const a = t.pts[0], b = t.pts[1], mx2 = t.id === 'A' ? -120 : (a[0] + b[0]) / 2, my = t.id === 'A' ? clamp(o.y + 120, -20, 1540) : (a[1] + b[1]) / 2; mg.fillText(t.id, X(mx2) + (t.id === 'A' ? -16 : 0), Y(my) - (t.id === 'A' ? 0 : 16)); }
      mg.strokeStyle = '#f4d547'; mg.lineWidth = 3;
      for (const h of AP.holds) { mg.beginPath(); if (h.hold === 'W' || h.hold === 'E') { mg.moveTo(X(h.x), Y(h.y - 6)); mg.lineTo(X(h.x), Y(h.y + 6)); } else { mg.moveTo(X(h.x - 6), Y(h.y)); mg.lineTo(X(h.x + 6), Y(h.y)); } mg.stroke(); }
      if (teach() && atc && (steps[step]?.id === 'taxiin' || steps[step]?.id === 'park')) { const p = parkSpot(mis); mg.strokeStyle = '#FF8A57'; mg.lineWidth = 3; mg.beginPath(); mg.arc(X(p.x), Y(p.y), Math.max(6, p.tol * k), 0, 7); mg.stroke(); }
    } else if (teach()) { // the pattern for runway 36
      mg.setLineDash([8, 8]); mg.strokeStyle = 'rgba(255,138,87,.9)'; mg.lineWidth = 2; mg.beginPath(); mg.moveTo(X(0), Y(1700)); mg.lineTo(X(-1100), Y(1700)); mg.lineTo(X(-1100), Y(-1150)); mg.lineTo(X(0), Y(-1150)); mg.lineTo(X(0), Y(0)); mg.stroke(); mg.setLineDash([]);
    }
    mg.fillStyle = '#fff'; mg.font = 'bold 20px Archivo, sans-serif'; mg.textAlign = 'center'; mg.fillText('36', X(0), Y(-60) + (o.onGround ? 0 : 6)); mg.fillText('18', X(0), Y(1590));
    if (o.onGround) { mg.fillText('27', X(400 - 40), Y(1000) - 14); mg.fillText('9', X(-560 + 30), Y(1000) - 14); }
    // the other airplanes, then you
    if (atc) for (const [, a] of others()) { mg.save(); mg.translate(X(a.x), Y(a.y)); mg.rotate((a.hdg || 0) * D2R); mg.fillStyle = '#cfe3ff'; mg.strokeStyle = '#111'; mg.lineWidth = 1.5; mg.beginPath(); mg.moveTo(0, -10); mg.lineTo(7, 8); mg.lineTo(0, 4); mg.lineTo(-7, 8); mg.closePath(); mg.fill(); mg.stroke(); mg.restore(); }
    mg.save(); mg.translate(X(o.x), Y(o.y)); mg.rotate(o.hdg * D2R); mg.fillStyle = '#FFB547'; mg.strokeStyle = '#111'; mg.lineWidth = 2; mg.beginPath(); mg.moveTo(0, -14); mg.lineTo(9, 10); mg.lineTo(0, 5); mg.lineTo(-9, 10); mg.closePath(); mg.fill(); mg.stroke(); mg.restore();
    $('#maplbl').textContent = o.onGround ? 'North up · about 900 m across' : teach() ? 'North up · the pattern for runway 36' : 'North up';
  }

  // ---- test handle
  window.__ty = { S, NOSE_TIP, EXT, fdm, input, settings, begin, place, out: () => fdm.s.out, advance: advanceLocked, setLock: (v) => { lockstep = v; }, get step() { return step; }, get steps() { return steps; }, get stepId() { return steps[step] && steps[step].id; }, get ended() { return ended; }, get finished() { return finished; }, get paused() { return paused; },
    get phase() { return phase; }, get atc() { return atc; }, sys, pre, ITEMS, voice, tray, ckl, flightLog, landings, flights, GROUND, toggleView, onPress, clickPart, partNear, setStartHeld: (v) => { startHeld = v; }, get preRes() { return preRes; }, get lockIn() { return lockIn; }, get pitotBad() { return pitotBad; }, noseAt,
    get mission() { return mis; }, get part() { return part; }, get mode() { return mode; }, get rec() { return rec; }, collect, score, get lastRec() { return lastRec; }, get lastScore() { return lastScore; }, debrief, openDebrief, nowT, readJSON, RESUME, RECS, frame: (dt) => frame(dt), gotoStep, get ru() { return ru; }, parkDist, parkedNow, get trfSeen() { return trfSeen; }, inView, clearOfRwy, dg, toggleDg, showStart, showDisp, missionOf, crash, finish,
    legacy: (name) => { const [mid, p] = LEGACY[name] || LEGACY.full; begin(missionOf(mid, 1), p, { noDisp: true }); } };
  // how the page opens: ?start=<Stage 1-2 name> (no dispatch sheet), ?m=<mission>&part=<part>&mode=<mode>&seed=<n>[&nodisp], or the start screen
  const legacy = QS.get('start');
  if (legacy && LEGACY[legacy]) window.__ty.legacy(legacy);
  else if (QS.has('m') || QS.has('part')) begin(missionOf(QS.get('m') || 'main', +QS.get('seed') || seedNow()), QS.get('part') || null, { mode: QS.get('mode') || undefined, noDisp: QS.has('nodisp') });
  else showStart();
}

// ---------------------------------------------------------------- pattern landmarks (models/ty/landmarks.glb, built in Blender)
const LM = { road: { x: -1150, y0: -3300, y1: 3700 }, tower: { x: -1200, y: -1150 } };
async function loadLandmarks(S) {
  const draco = new DRACOLoader().setDecoderPath(MODELS + 'draco/');
  const g = await new GLTFLoader().setDRACOLoader(draco).loadAsync(MODELS + 'ty/landmarks.glb'); draco.dispose();
  g.scene.traverse((o) => { o.layers.set(0); if (o.isMesh) { o.geometry.computeVertexNormals(); const m = o.material; const nm = m.name || ''; const n = new THREE.MeshLambertMaterial({ color: m.color, flatShading: !/Tank|Leg/.test(nm), name: nm }); if (/Road|Paint|Shoulder/.test(nm)) { n.polygonOffset = true; n.polygonOffsetFactor = /Paint/.test(nm) ? -4 : /Road/.test(nm) ? -2 : -1; n.polygonOffsetUnits = n.polygonOffsetFactor; } o.material = n; } });
  S.scene.add(g.scene);
}

// ---------------------------------------------------------------- touch controls
function setupTouch(input) {
  const pad = $('#tpad'), knob = $('#tpad i'), t = input.src.touch;
  const padMove = (e) => { const r = pad.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1), y = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1); t.a = x; t.e = y; t.active = true; knob.style.left = 50 + x * 40 + '%'; knob.style.top = 50 + y * 40 + '%'; };
  const cap = (el, e) => { try { el.setPointerCapture(e.pointerId); } catch { /* a pointer the browser no longer tracks: still works without capture */ } };
  pad.addEventListener('pointerdown', (e) => { cap(pad, e); padMove(e); });
  pad.addEventListener('pointermove', (e) => { if (t.active) padMove(e); });
  const padEnd = () => { t.active = false; t.a = t.e = 0; knob.style.left = knob.style.top = '50%'; };
  pad.addEventListener('pointerup', padEnd); pad.addEventListener('pointercancel', padEnd);
  const thr = $('#tthr'), fill = $('#tthr i');
  const thrMove = (e) => { const r = thr.getBoundingClientRect(); t.thr = clamp(1 - (e.clientY - r.top) / r.height, 0, 1); fill.style.height = t.thr * 100 + '%'; };
  thr.addEventListener('pointerdown', (e) => { cap(thr, e); thrMove(e); });
  thr.addEventListener('pointermove', (e) => { if (e.buttons || e.pressure) thrMove(e); });
  thr.addEventListener('pointerup', () => { input.c.throttle = t.thr; t.thr = null; });
  const holds = { rudL: () => (t.rud = -1), rudR: () => (t.rud = 1), brake: () => (t.brake = 1), trimUp: () => (t.trimRate = 1), trimDown: () => (t.trimRate = -1) };
  const rel = { rudL: () => (t.rud = 0), rudR: () => (t.rud = 0), brake: () => (t.brake = 0), trimUp: () => (t.trimRate = 0), trimDown: () => (t.trimRate = 0) };
  $$('#tbtns button').forEach((b) => {
    const k = b.dataset.t;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.classList.add('on'); if (holds[k]) holds[k](); else input.press(k); });
    const up = () => { b.classList.remove('on'); if (rel[k]) rel[k](); };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up);
  });
}

start().catch((e) => { console.error(e); const v = document.getElementById('veil'); if (!v) return; v.hidden = false; const no3d = /WebGL/i.test(String((e && e.message) || e)); v.innerHTML = no3d ? '<div><b>This flight needs 3D.</b>This browser could not start it. Try another browser or another device. The course, the videos and the practice test work here without 3D.<br><a href="../" style="display:inline-block;margin-top:14px;pointer-events:auto">Back to the course</a></div>' : '<div><b>Something went wrong.</b>' + String((e && e.message) || e) + '</div>'; });
