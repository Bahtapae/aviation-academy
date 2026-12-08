// Section 7: the radios and what you hear. Two NAV/COM radios (active and standby frequency, a flip button, two tuning
// knobs, volume) and an audio panel (which radio the microphone uses, which radios you listen to). A transmission is
// heard only if a radio you are listening to has that frequency in its ACTIVE window and its volume is up.
// Speech: recorded files when the page has them (window.__AP_AUDIO), otherwise this device's own voices (speechSynthesis).
// Captions and the transcript are always shown, so nothing depends on sound.
import { ATIS, ROLE, STATION, textOf, writtenOf } from './script.js';

export const fmt = (khz) => (khz % 10 ? (khz / 1000).toFixed(3) : (khz / 1000).toFixed(2));
export const parseFreq = (s) => { const v = parseFloat(String(s).replace(',', '.')); if (!isFinite(v)) return null; let k = Math.round(v * 1000 / 5) * 5; if (k < 118000 || k > 136975) return null; k = Math.round(k / 25) * 25; return k; };

export function createRadio() {
  const R = {
    com1: { act: 122800, sby: 118300, vol: 0.8 }, com2: { act: 121500, sby: 120850, vol: 0.8 },
    rx: { com1: true, com2: false }, mic: 'com1', tx: false, dirty: true,
  };
  const subs = new Set(); const emit = (ev, d) => { for (const f of subs) f(ev, d); };
  const changed = () => { R.dirty = true; emit('state', R); refreshAtis(); };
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
  const VO = { gnd: { pitch: 0.92, rate: 1.06 }, atis: { pitch: 0.85, rate: 1.0 }, other: { pitch: 1.12, rate: 1.1 }, me: { pitch: 1.0, rate: 1.04 } };
  let voices = [];
  function pickVoices() {
    const all = (window.speechSynthesis && speechSynthesis.getVoices()) || []; const en = all.filter((v) => /^en[-_]/i.test(v.lang)); if (!en.length) return;
    const pref = (re) => en.find((v) => re.test(v.name));
    const male = pref(/Daniel|David|Guy|Alex|Fred|Male|Matthew|Ryan|Christopher/i), fem = pref(/Samantha|Zira|Female|Karen|Moira|Jenny|Aria|Susan|Victoria/i), us = pref(/Google US English/i), uk = pref(/Google UK English/i);
    const pool = [male, us, fem, uk, ...en].filter(Boolean); const uniq = [...new Set(pool)];
    VO.gnd.voice = uniq[0]; VO.other.voice = uniq[1] || uniq[0]; VO.me.voice = uniq[2] || uniq[1] || uniq[0]; VO.atis.voice = uniq[3] || uniq[0]; voices = uniq;
    emit('voices', { gnd: VO.gnd.voice && VO.gnd.voice.name, other: VO.other.voice && VO.other.voice.name, me: VO.me.voice && VO.me.voice.name, atis: VO.atis.voice && VO.atis.voice.name });
  }
  if (window.speechSynthesis) { pickVoices(); speechSynthesis.onvoiceschanged = pickVoices; }
  const files = window.__AP_AUDIO || null;           // { lineId: url } recorded audio, when there is some
  const speed = () => (window.__AP_FAST ? 12 : 1);

  // one transmission at a time on this page; returns a promise that settles when it ends (or is cut off)
  let cur = null;
  function say(line, { sidetone = false } = {}) {
    const text = textOf(line), who = line.who;
    return new Promise((resolve) => {
      const audible = sidetone || hears(line.freq);
      if (!audible) { emit('missed', line); resolve({ heard: false }); return; }
      const me = { line, done: false, resolve }; if (cur) stop(); cur = me; curFreq = line.freq;
      emit('start', { line, who, role: ROLE[who], station: STATION[line.freq], text, written: writtenOf(line) }); squelch(0.1, 0.06);
      const finish = (ok) => { if (me.done) return; me.done = true; if (cur === me) cur = null; squelch(0.08, 0.04); emit('end', { line, ok }); resolve({ heard: ok }); };
      me.finish = finish;
      const sp = window.speechSynthesis, v = VO[who] || VO.gnd;
      if (files && files[line.id]) {
        const a = new Audio(files[line.id]); a.volume = volNow(); a.onended = () => finish(true); a.onerror = () => finish(true); me.audio = a; a.play().catch(() => fakeTime(text, finish, me)); return;
      }
      if (sp && v.voice && !window.__AP_FAST && !R.mute) {
        const u = new SpeechSynthesisUtterance(text); u.voice = v.voice; u.pitch = v.pitch; u.rate = v.rate; u.volume = volNow();
        u.onboundary = (e) => emit('word', { line, i: e.charIndex }); u.onend = () => finish(true); u.onerror = () => finish(true); me.utt = u;
        sp.cancel(); sp.speak(u);
        // some browsers never fire onend: a time-out guard
        me.guard = setTimeout(() => finish(true), 1500 + text.length * 120);
        return;
      }
      fakeTime(text, finish, me);
    });
  }
  function fakeTime(text, finish, me) {
    // no voice: show the words at speaking speed (about 2.7 words a second)
    const words = text.split(/\s+/), per = 370 / speed(); let i = 0, ci = 0;
    const tick = () => { if (me.done) return; if (i >= words.length) { finish(true); return; } emit('word', { line: me.line, i: ci }); ci += words[i].length + 1; i++; me.timer = setTimeout(tick, per); };
    tick();
  }
  function stop() { const c = cur; if (!c) return; cur = null; if (c.audio) c.audio.pause(); if (c.utt && window.speechSynthesis) speechSynthesis.cancel(); clearTimeout(c.timer); clearTimeout(c.guard); if (c.finish) c.finish(false); }
  const busy = () => (cur ? cur.line : null);

  // ---- the ATIS: a recording that repeats while you listen to it
  const atisLine = { id: 'atis', who: 'atis', freq: ATIS.freq, parts: ATIS.parts };
  let atisOn = false, atisRuns = 0, atisPaused = false;
  function refreshAtis() {
    const want = hears(ATIS.freq) && !atisPaused;
    if (want && !atisOn) { atisOn = true; loopAtis(); }
    if (!want && atisOn) { atisOn = false; if (cur && cur.line === atisLine) stop(); }
  }
  async function loopAtis() {
    while (atisOn) {
      if (cur && cur.line !== atisLine) { await wait(500); continue; }
      const r = await say(atisLine); if (r.heard) { atisRuns++; emit('atisDone', atisRuns); }
      await wait(1200 / speed());
    }
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  // a scenario line on a frequency: if the ATIS is playing on the other radio it is cut so you hear the line
  async function transmit(line) { if (cur && cur.line === atisLine) { atisPaused = true; stop(); } const r = await say(line); atisPaused = false; refreshAtis(); return r; }
  // your own transmission: heard as side tone; tells you if you stepped on someone
  async function talk(line) {
    const blocked = busy() && busy().freq === micFreq() && busy() !== atisLine ? busy() : null;
    if (cur && cur.line === atisLine) { atisPaused = true; stop(); }
    R.tx = true; changed(); const r = await say(line, { sidetone: true }); R.tx = false; atisPaused = false; changed();
    return { ...r, blocked, freq: micFreq() };
  }
  function unlock() { const a = audio(); if (a && a.state === 'suspended') a.resume(); }
  return { R, flip, tune, setSby, setVol, setRx, setMic, micFreq, hears, heardOn, transmit, talk, say, stop, busy, unlock, on: (f) => subs.add(f), atisRuns: () => atisRuns, atisLine, voices: () => voices, VO, refreshAtis };
}
