// Section 7: the radios and what you hear. Two NAV/COM radios (active and standby frequency, a flip button, two tuning
// knobs, volume) and an audio panel (which radio the microphone uses, which radios you listen to). A transmission is
// heard only if a radio you are listening to has that frequency in its ACTIVE window and its volume is up.
// Speech: recorded clips (open neural voices, voices.json + models/ap/audio/) for every fixed line and every piece of
// your own calls; this device's own voices (speechSynthesis) for what you type, or when a clip cannot play.
// Captions and the transcript are always shown, so nothing depends on sound.
import { ATIS, ROLE, STATION, textOf, writtenOf } from './script.js';
import VOICES from './voices.json';

const CLIPS = VOICES.clips, BY_TEXT = {};
for (const [id, c] of Object.entries(CLIPS)) BY_TEXT[c.t] = id;
const AUDIO_BASE = () => (window.__AA_MODELS || '../walkaround/models/') + 'ap/audio/';
const VKEY = 'aviation-academy-airports-voices';

export const fmt = (khz) => (khz % 10 ? (khz / 1000).toFixed(3) : (khz / 1000).toFixed(2));
export const parseFreq = (s) => { const v = parseFloat(String(s).replace(',', '.')); if (!isFinite(v)) return null; let k = Math.round(v * 1000 / 5) * 5; if (k < 118000 || k > 136975) return null; k = Math.round(k / 25) * 25; return k; };

const ROLES = { ...ROLE, twr: 'Tower controller', awos: 'AWOS (automated weather)', p1: 'Another pilot', p2: 'Another pilot', p3: 'Another pilot', p4: 'Another pilot' };

export function createRadio() {
  let stations = { ...STATION };
  const stationOf = (khz) => stations[khz];
  const setStations = (m) => { stations = m ? { ...m } : { ...STATION }; changed(); };
  const R = {
    com1: { act: 122800, sby: 118300, vol: 0.8 }, com2: { act: 121500, sby: 120850, vol: 0.8 },
    rx: { com1: true, com2: false }, mic: 'com1', tx: false, dirty: true,
    noClip: [],   // what was said with the device voice although recordings are on (for the tests)
    played: { rec: 0, other: 0, found: 0 },   // transmissions played from recordings, and by the device voice or as text only; found = a recording exists
    voiceMode: (() => { try { return localStorage.getItem(VKEY) === 'device' ? 'device' : 'rec'; } catch { return 'rec'; } })(),
  };
  const subs = new Set(); const emit = (ev, d) => { for (const f of subs) f(ev, d); };
  const changed = () => { R.dirty = true; emit('state', R); refreshAtis(); if (cur && cur.gain) cur.gain.gain.value = volNow(); };
  const heardOn = (khz) => ['com1', 'com2'].filter((k) => R.rx[k] && R[k].act === khz && R[k].vol > 0.02);
  const hears = (khz) => heardOn(khz).length > 0;
  function flip(k) { const r = R[k]; [r.act, r.sby] = [r.sby, r.act]; changed(); }
  function tune(k, mhzStep, khzStep) {
    const r = R[k]; let mhz = Math.floor(r.sby / 1000), kh = r.sby % 1000;
    mhz += mhzStep; if (mhz > 136) mhz = 118; if (mhz < 118) mhz = 136;
    kh += khzStep * 25; if (kh >= 1000) kh = 0; if (kh < 0) kh = 975;
    r.sby = mhz * 1000 + kh; changed();
  }
  function setSby(k, khz) { R[k].sby = khz; changed(); }
  function setVol(k, v) { R[k].vol = Math.max(0, Math.min(1, v)); changed(); }
  function setRx(k, on) { R.rx[k] = on; changed(); }
  function setMic(k) { R.mic = k; changed(); }
  const micFreq = () => R[R.mic].act;
  // set both radios and the audio panel in one go (a lesson's starting state)
  function preset(o) { for (const k of ['com1', 'com2']) if (o[k]) Object.assign(R[k], o[k]); if (o.rx) Object.assign(R.rx, o.rx); if (o.mic) R.mic = o.mic; changed(); }
  // a short press of the microphone button, with nothing said (pilot-controlled lighting counts these)
  const keys = [];
  function key() { const now = performance.now(), f = micFreq(); keys.push({ t: now, f }); while (keys.length && now - keys[0].t > 5000) keys.shift(); const n = keys.filter((k) => k.f === f).length; R.tx = true; changed(); squelch(0.07, 0.05); setTimeout(() => { R.tx = false; changed(); }, 140); emit('key', { freq: f, n }); return n; }
  const clearKeys = () => { keys.length = 0; };

  // ---- sound: a little noise at the start and end of each transmission (squelch), and the speech itself
  let ac = null, noiseBuf = null;
  function audio() {
    if (ac) return ac; try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { ac = null; return null; }
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 1, ac.sampleRate); const d = noiseBuf.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = 0.97 * b + 0.03 * (Math.random() * 2 - 1); d[i] = b * 3 + (Math.random() * 2 - 1) * 0.15; }
    return ac;
  }
  function squelch(len = 0.12, gain = 0.05) {
    const a = audio(); if (!a || a.state !== 'running') return; const s = a.createBufferSource(); s.buffer = noiseBuf; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.7;
    const g = a.createGain(); g.gain.value = gain * volNow(); s.connect(f); f.connect(g); g.connect(a.destination); s.start(); s.stop(a.currentTime + len);
  }
  let curFreq = null; const volNow = () => { const k = heardOn(curFreq || 0); return k.length ? Math.max(...k.map((x) => R[x].vol)) : 0.8; };

  // voices: this device's voices, a different one for each speaker where there are enough
  const VO = { gnd: { pitch: 0.92, rate: 1.06 }, atis: { pitch: 0.85, rate: 1.0 }, other: { pitch: 1.12, rate: 1.1 }, me: { pitch: 1.0, rate: 1.04 },
    twr: { pitch: 0.8, rate: 1.05 }, awos: { pitch: 0.9, rate: 0.98 }, p1: { pitch: 1.2, rate: 1.1 }, p2: { pitch: 0.95, rate: 1.12 }, p3: { pitch: 1.3, rate: 1.05 }, p4: { pitch: 0.75, rate: 1.08 } };
  let voices = [];
  function pickVoices() {
    const all = (window.speechSynthesis && speechSynthesis.getVoices()) || []; const en = all.filter((v) => /^en[-_]/i.test(v.lang)); if (!en.length) return;
    const pref = (re) => en.find((v) => re.test(v.name));
    const male = pref(/Daniel|David|Guy|Alex|Fred|Male|Matthew|Ryan|Christopher/i), fem = pref(/Samantha|Zira|Female|Karen|Moira|Jenny|Aria|Susan|Victoria/i), us = pref(/Google US English/i), uk = pref(/Google UK English/i);
    const pool = [male, us, fem, uk, ...en].filter(Boolean); const uniq = [...new Set(pool)];
    VO.gnd.voice = uniq[0]; VO.other.voice = uniq[1] || uniq[0]; VO.me.voice = uniq[2] || uniq[1] || uniq[0]; VO.atis.voice = uniq[3] || uniq[0]; voices = uniq;
    VO.twr.voice = uniq[0]; VO.awos.voice = uniq[3] || uniq[0]; VO.p1.voice = uniq[1] || uniq[0]; VO.p2.voice = uniq[4] || uniq[0]; VO.p3.voice = uniq[5] || uniq[2] || uniq[0]; VO.p4.voice = uniq[6] || uniq[1] || uniq[0];
    emit('voices', { gnd: VO.gnd.voice && VO.gnd.voice.name, other: VO.other.voice && VO.other.voice.name, me: VO.me.voice && VO.me.voice.name, atis: VO.atis.voice && VO.atis.voice.name });
  }
  if (window.speechSynthesis) { pickVoices(); speechSynthesis.onvoiceschanged = pickVoices; }
  const speed = () => (window.__AP_FAST ? 12 : 1);

  // ---- recorded clips. A fixed line uses its clip only if the clip's text is exactly the line's text, so a line that is
  // edited later falls back to the device voice until it is recorded again. Your own call built from the pieces plays
  // one clip per piece, in order. In the fast test mode clips are skipped unless window.__AP_AUDIO_TEST is set.
  // Clips are fetched once (about 0.9 MB in all, after your first click) and decoded when first needed, then played
  // through the page's audio context: pieces follow each other with exact short gaps, and the captions follow the
  // context's clock. If a clip cannot be fetched or decoded, the line is spoken by the device voice instead.
  const raw = {}, bufs = {};
  function fetchClip(id) {
    if (!raw[id]) { raw[id] = fetch(AUDIO_BASE() + CLIPS[id].f).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }); raw[id].catch(() => { delete raw[id]; }); }
    return raw[id];
  }
  function bufOf(id) {
    if (!bufs[id]) { bufs[id] = fetchClip(id).then((ab) => audio().decodeAudioData(ab.slice(0))); bufs[id].catch(() => { delete bufs[id]; }); }
    return bufs[id];
  }
  let fetched = false;
  function prefetch() { if (fetched || R.voiceMode !== 'rec' || !window.fetch) return; fetched = true; for (const id of Object.keys(CLIPS)) fetchClip(id).catch(() => {}); }
  const clipsFor = (line, text) => (R.voiceMode !== 'rec' || (window.__AP_FAST && !window.__AP_AUDIO_TEST) ? null : findClips(line, text));
  // the recordings for a transmission, whether or not they will be played (the fast test mode plays none)
  function findClips(line, text) {
    const c = CLIPS[line.id]; if (c && c.t === text) return [{ id: line.id, o: 0 }];
    if (BY_TEXT[text]) return [{ id: BY_TEXT[text], o: 0 }];
    if (line.pieces && line.pieces.length) {
      const out = []; let o = 0;
      for (const p of line.pieces) { const id = VOICES.pieces[p]; if (!id) return null; out.push({ id, o }); o += p.length + 2; }
      return out;
    }
    return null;
  }
  // where the voice is in the text: the clip's anchors pin pauses to commas and full stops; linear in between
  function charAt(c, t) {
    const a = CLIPS[c.id].a; let k = 1; while (k < a.length - 1 && a[k][1] <= t) k++;
    const [c0, t0] = a[k - 1], [c1, t1] = a[k]; const f = t1 > t0 ? Math.max(0, Math.min(1, (t - t0) / (t1 - t0))) : 1;
    return c.o + Math.round(c0 + f * (c1 - c0));
  }
  async function playClips(list, line, text, me, finish) {
    const a = audio(); const device = () => { if (!me.done) speakDevice(line, text, finish, me); };
    if (!a) { device(); return; }
    if (a.state === 'suspended') { try { await a.resume(); } catch { /* needs a click first */ } }
    let bs; try { bs = await Promise.all(list.map((c) => bufOf(c.id))); } catch { device(); return; }
    if (me.done) return;
    if (a.state !== 'running') { device(); return; }
    const g = a.createGain(); g.gain.value = volNow(); g.connect(a.destination); me.gain = g;
    let t = a.currentTime + 0.06; const sched = [];
    bs.forEach((buf, k) => { const s = a.createBufferSource(); s.buffer = buf; s.connect(g); s.start(t); sched.push({ c: list[k], t0: t, s }); t += buf.duration + (k < bs.length - 1 ? 0.12 : 0); });
    me.srcs = sched.map((x) => x.s); R.lastVoice = 'recorded'; R.played.rec++; const tEnd = t; let last = -1;
    const end = () => { if (me.done) return; emit('word', { line, i: text.length }); finish(true); };
    const track = () => {
      if (me.done) return; const now = a.currentTime;
      if (now >= tEnd) { end(); return; }
      let x = sched[0]; for (const y of sched) if (now >= y.t0) x = y;
      const i = charAt(x.c, Math.max(0, now - x.t0)); if (i !== last) { last = i; emit('word', { line, i }); }
      me.raf = requestAnimationFrame(track);
    };
    // animation frames stop in a hidden tab: a timer ends the line on time anyway
    me.guard = setTimeout(end, (tEnd - a.currentTime) * 1000 + 250);
    track();
  }
  function speakDevice(line, text, finish, me) {
    const sp = window.speechSynthesis, v = VO[line.who] || VO.gnd;
    if (sp && v.voice && !window.__AP_FAST && !R.mute) {
      R.lastVoice = 'device'; R.played.other++; const u = new SpeechSynthesisUtterance(text); u.voice = v.voice; u.pitch = v.pitch; u.rate = v.rate; u.volume = volNow();
      u.onboundary = (e) => emit('word', { line, i: e.charIndex }); u.onend = () => finish(true); u.onerror = () => finish(true); me.utt = u;
      sp.cancel(); sp.speak(u);
      // some browsers never fire onend: a time-out guard
      me.guard = setTimeout(() => finish(true), 1500 + text.length * 120);
      return;
    }
    fakeTime(text, finish, me);
  }
  function setVoiceMode(m) { R.voiceMode = m === 'device' ? 'device' : 'rec'; try { localStorage.setItem(VKEY, R.voiceMode); } catch { /* private mode */ } if (R.voiceMode === 'rec') prefetch(); changed(); }
  const voiceInfo = () => ({ mode: R.voiceMode, rec: VOICES.voices, model: VOICES.model, device: { gnd: VO.gnd.voice && VO.gnd.voice.name, other: VO.other.voice && VO.other.voice.name, me: VO.me.voice && VO.me.voice.name, atis: VO.atis.voice && VO.atis.voice.name } });

  // one transmission at a time on this page; returns a promise that settles when it ends (or is cut off)
  let cur = null;
  function say(line, { sidetone = false, replay = false } = {}) {
    const text = textOf(line), who = line.who;
    return new Promise((resolve) => {
      const audible = sidetone || hears(line.freq);
      if (!audible) { emit('missed', line); resolve({ heard: false }); return; }
      const me = { line, done: false, resolve }; if (cur) stop(); cur = me; curFreq = line.freq;
      emit('start', { line, who, replay, role: line.role || ROLES[who] || who, station: line.station != null ? line.station : stationOf(line.freq), text, written: writtenOf(line) }); squelch(line.clipped ? 0.5 : 0.1, line.clipped ? 0.16 : 0.06);
      const finish = (ok) => { if (me.done) return; me.done = true; if (cur === me) cur = null; clearTimeout(me.guard); clearTimeout(me.timer); cancelAnimationFrame(me.raf); cut(me); squelch(line.clipped ? 0.6 : 0.08, line.clipped ? 0.16 : 0.04); emit('end', { line, ok }); resolve({ heard: ok }); };
      me.finish = finish;
      const list = clipsFor(line, text);
      if (R.voiceMode === 'rec') { if (findClips(line, text)) R.played.found++; else R.noClip.push(text); }   // no recording matches: a typed message, or a line whose words changed
      if (list) { playClips(list, line, text, me, finish); return; }
      speakDevice(line, text, finish, me);
    });
  }
  function fakeTime(text, finish, me) {
    // no voice: show the words at speaking speed (about 2.7 words a second)
    R.lastVoice = 'text'; R.played.other++; const words = text.split(/\s+/), per = 370 / speed(); let i = 0, ci = 0;
    const tick = () => { if (me.done) return; if (i >= words.length) { finish(true); return; } emit('word', { line: me.line, i: ci }); ci += words[i].length + 1; i++; me.timer = setTimeout(tick, per); };
    tick();
  }
  function cut(c) { if (c.srcs) { for (const x of c.srcs) { try { x.stop(); } catch { /* not started */ } } c.srcs = null; } if (c.gain) { c.gain.disconnect(); c.gain = null; } }
  function stop() { const c = cur; if (!c) return; cur = null; cut(c); if (c.utt && window.speechSynthesis) speechSynthesis.cancel(); clearTimeout(c.timer); clearTimeout(c.guard); cancelAnimationFrame(c.raf); if (c.finish) c.finish(false); }
  const busy = () => (cur ? cur.line : null);

  // ---- the looping recording: the ATIS by default; a lesson can put another one on the air (an AWOS), or none.
  // It repeats while you listen to its frequency.
  const atisLine = { id: 'atis', who: 'atis', freq: ATIS.freq, parts: ATIS.parts };
  let bc = atisLine, atisOn = false, atisRuns = 0, atisPaused = false;
  function refreshAtis() {
    const want = !!bc && hears(bc.freq) && !atisPaused;
    if (want && !atisOn) { atisOn = true; loopAtis(bc); }
    if (!want && atisOn) { atisOn = false; if (cur && cur.line.loop) stop(); }
  }
  async function loopAtis(line) {
    while (atisOn && bc === line) {
      if (cur && cur.line !== line) { await wait(500); continue; }
      const r = await say(line); if (r.heard && bc === line) { atisRuns++; emit('atisDone', atisRuns); }
      await wait(1200 / speed());
    }
  }
  function setBroadcast(line) { if (cur && cur.line.loop) stop(); atisOn = false; bc = line || null; if (bc) bc.loop = true; atisRuns = 0; refreshAtis(); }
  atisLine.loop = true;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  // a scenario line on a frequency: if the ATIS is playing on the other radio it is cut so you hear the line
  async function transmit(line) { if (cur && cur.line.loop) { atisPaused = true; stop(); } const r = await say(line); atisPaused = false; refreshAtis(); return r; }
  // your own transmission: heard as side tone; tells you if you stepped on someone
  async function talk(line) {
    const blocked = busy() && busy().freq === micFreq() && !busy().loop ? busy() : null;
    if (cur && cur.line.loop) { atisPaused = true; stop(); }
    R.tx = true; changed(); const r = await say(line, { sidetone: true }); R.tx = false; atisPaused = false; changed();
    return { ...r, blocked, freq: micFreq() };
  }
  function unlock() { const a = audio(); if (a && a.state === 'suspended') a.resume(); prefetch(); }
  return { R, flip, tune, setSby, setVol, setRx, setMic, micFreq, hears, heardOn, transmit, talk, say, stop, busy, unlock, on: (f) => subs.add(f), atisRuns: () => atisRuns, atisLine, voices: () => voices, VO, refreshAtis, setVoiceMode, voiceInfo, clipsFor,
    preset, key, clearKeys, setBroadcast, setStations, stationOf };
}
