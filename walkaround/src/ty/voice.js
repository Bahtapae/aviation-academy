// Test Yourself, Stage 2: what the radio sounds like. Every line was recorded beforehand with open neural voices (Kokoro,
// a different voice for each controller and pilot, through a light radio filter: voices.json, models/ty/audio/). This
// plays a transmission when the radio is tuned to it, from the right point if you tune in halfway, cuts it off under a
// squeal when two stations transmit at once, and stops it when you tune away. The words are always available as text.
import VOICES from './voices.json';
const BASE = () => (window.__AA_MODELS || '../walkaround/models/') + 'ty/audio/';

export function createVoice() {
  let ac = null, out = null, vol = 0.9, noise = null;
  const bufs = new Map(), loading = new Map(), playing = new Map();   // tx -> { src, gain }
  const clip = (id) => VOICES.clips[id];
  function ctx() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return ac; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ac = new AC(); out = ac.createGain(); out.gain.value = vol; out.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = 0.96 * b + 0.04 * (Math.random() * 2 - 1); d[i] = b * 3 + (Math.random() * 2 - 1) * 0.2; }
    return ac;
  }
  async function load(id) {
    if (bufs.has(id)) return bufs.get(id); if (loading.has(id)) return loading.get(id);
    const c = clip(id); if (!c || !ctx()) return null;
    const p = fetch(BASE() + c.f).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((a) => ac.decodeAudioData(a)).then((b) => { bufs.set(id, b); return b; }).catch(() => null);
    loading.set(id, p); return p;
  }
  // the time in the recording where a character of the text is said (the anchors in the manifest), for a cut-off call
  function timeAt(id, ci) { const a = clip(id)?.a; if (!a) return null; let prev = a[0]; for (const p of a) { if (p[0] >= ci) { const f = (ci - prev[0]) / Math.max(1, p[0] - prev[0]); return prev[1] + f * (p[1] - prev[1]); } prev = p; } return a.at(-1)[1]; }
  // a heterodyne squeal: two carriers beating, with noise
  function squeal(at, len, g = 0.22) {
    if (!ctx() || ac.state !== 'running') return;
    const t = ac.currentTime + Math.max(0, at), gn = ac.createGain(); gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(g, t + 0.04); gn.gain.setValueAtTime(g, t + len - 0.08); gn.gain.linearRampToValueAtTime(0, t + len); gn.connect(out);
    for (const f of [1210, 1253]) { const o = ac.createOscillator(); o.type = 'square'; o.frequency.value = f; const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 1.2; const og = ac.createGain(); og.gain.value = 0.4; o.connect(bp); bp.connect(og); og.connect(gn); o.start(t); o.stop(t + len); }
    const n = ac.createBufferSource(); n.buffer = noise; n.loop = true; const ng = ac.createGain(); ng.gain.value = 0.5; n.connect(ng); ng.connect(gn); n.start(t); n.stop(t + len);
  }
  // play a transmission from `offset` seconds into it
  async function play(tx, offset = 0) {
    stop(tx);
    const c = clip(tx.id); if (!c || !ctx()) return false;
    const entry = { src: null, gain: null, tx }; playing.set(tx, entry);
    const b = await load(tx.id); if (!b || playing.get(tx) !== entry || ac.state !== 'running') return false;
    const g = ac.createGain(); g.gain.value = tx.who === 'atis' ? 0.8 : 1; g.connect(out);
    const s = ac.createBufferSource(); s.buffer = b; s.connect(g);
    const end = tx.cut != null ? (timeAt(tx.id, tx.cut) ?? b.duration) : b.duration;
    if (offset < end) { s.start(0, offset, Math.max(0.05, end - offset)); entry.src = s; entry.gain = g; s.onended = () => { if (playing.get(tx) === entry) playing.delete(tx); }; }
    if (tx.cut != null) squeal(Math.max(0, end - offset), Math.min(1.6, Math.max(0.4, b.duration - end)));
    return true;
  }
  function stop(tx) { const e = playing.get(tx); if (!e) return; playing.delete(tx); try { e.src && e.src.stop(); } catch { /* already ended */ } }
  function stopAll() { for (const tx of [...playing.keys()]) stop(tx); }
  // you pressed the microphone over someone: a short squeal, and the other station's words stop
  function blocked(over) { if (over) stop(over); squeal(0, 1.1, 0.25); }
  // the debrief: play one recording, or the part of it between two characters of its text (the decisive words)
  let solo = null;
  function stopClip() { if (solo) { try { solo.stop(); } catch { /* ended */ } solo = null; } }
  async function playClip(id, fromCh = null, toCh = null) {
    stopClip(); const c = clip(id); if (!c || !ctx()) return false;
    if (ac.state !== 'running') { try { await ac.resume(); } catch { return false; } }
    const b = await load(id); if (!b) return false;
    const t0 = fromCh != null ? Math.max(0, (timeAt(id, fromCh) ?? 0) - 0.3) : 0;
    const t1 = toCh != null ? Math.min(b.duration, (timeAt(id, toCh) ?? b.duration) + 0.35) : b.duration;
    const g = ac.createGain(); g.gain.value = 1; g.connect(out);
    const s = ac.createBufferSource(); s.buffer = b; s.connect(g); s.start(0, t0, Math.max(0.2, t1 - t0)); solo = s; s.onended = () => { if (solo === s) solo = null; };
    return { dur: t1 - t0, t0, t1 };
  }
  const dur = (id) => clip(id)?.d || null;
  const durByText = (() => { const m = {}; for (const c of Object.values(VOICES.clips)) m[c.t] = c.d; return (t) => m[t] || null; })();
  // the page pauses: the radio's sound stops where it is and goes on from there
  const suspend = () => { if (ac && ac.state === 'running') ac.suspend(); }, resume = () => { if (ac && ac.state === 'suspended') ac.resume(); };
  return { play, stop, stopAll, playClip, stopClip, timeAt, blocked, squeal, dur, durByText, start: ctx, suspend, resume, isPlaying: (tx) => playing.has(tx), setVolume: (v) => { vol = v; if (out) out.gain.value = v; }, preload: (ids) => ids.forEach(load), has: (id) => !!clip(id), get running() { return !!ac && ac.state === 'running'; } };
}
