// Small synthesized sounds, so nothing has to load. Quiet by design.
export class Sounds {
  constructor() { this.ctx = null; this.on = true; this.hum = null; }
  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return true; }
    try { const AC = window.AudioContext || window.webkitAudioContext; this.ctx = new AC(); this.out = this.ctx.createGain(); this.out.gain.value = 0.55; this.out.connect(this.ctx.destination); return true; } catch { return false; }
  }
  noise(dur) { const c = this.ctx, b = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * dur)), c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; return s; }
  burst({ t = 0, dur = 0.012, freq = 3000, q = 6, gain = 0.25, type = 'bandpass' }) {
    if (!this.on || !this.ensure()) return; const c = this.ctx, at = c.currentTime + t;
    const n = this.noise(dur + 0.02), f = c.createBiquadFilter(), g = c.createGain(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + 0.0015); g.gain.exponentialRampToValueAtTime(0.0008, at + dur);
    n.connect(f).connect(g).connect(this.out); n.start(at); n.stop(at + dur + 0.03);
  }
  tone({ t = 0, dur = 0.1, f0 = 120, f1 = 70, gain = 0.2, type = 'sine' }) {
    if (!this.on || !this.ensure()) return; const c = this.ctx, at = c.currentTime + t, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + dur);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, at + dur);
    o.connect(g).connect(this.out); o.start(at); o.stop(at + dur + 0.02);
  }
  // a plain steady tone with soft edges (Section 9: a VOR's Morse identifier, 1020 Hz)
  beep({ t = 0, dur = 0.1, freq = 1020, gain = 0.12 }) {
    if (!this.on || !this.ensure()) return; const c = this.ctx, at = c.currentTime + t, o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(freq, at);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + 0.006); g.gain.setValueAtTime(gain, at + Math.max(0.007, dur - 0.006)); g.gain.linearRampToValueAtTime(0, at + dur);
    o.connect(g).connect(this.out); o.start(at); o.stop(at + dur + 0.02);
  }
  latch() { this.burst({ freq: 2600, q: 5, gain: 0.32, dur: 0.01 }); this.burst({ t: 0.045, freq: 1700, q: 4, gain: 0.22, dur: 0.018 }); this.tone({ t: 0.045, dur: 0.05, f0: 520, f1: 380, gain: 0.04, type: 'triangle' }); }
  thunk(soft = 1) { this.tone({ dur: 0.14, f0: 140, f1: 60, gain: 0.22 * soft }); this.burst({ freq: 420, q: 1.2, gain: 0.16 * soft, dur: 0.07, type: 'lowpass' }); }
  close() { this.thunk(1.2); this.burst({ t: 0.03, freq: 2300, q: 5, gain: 0.25, dur: 0.012 }); }
  hinge() { this.burst({ freq: 900, q: 9, gain: 0.03, dur: 0.25 }); }
  switch() { this.burst({ freq: 3400, q: 4, gain: 0.3, dur: 0.008 }); this.burst({ t: 0.012, freq: 1500, q: 3, gain: 0.12, dur: 0.01 }); }
  detent() { this.burst({ freq: 2100, q: 6, gain: 0.18, dur: 0.009 }); }
  step() { this.burst({ freq: 260, q: 0.8, gain: 0.22, dur: 0.09, type: 'lowpass' }); this.tone({ dur: 0.1, f0: 90, f1: 55, gain: 0.12 }); }
  seat() { this.burst({ freq: 380, q: 0.9, gain: 0.14, dur: 0.22, type: 'lowpass' }); this.burst({ t: 0.08, freq: 700, q: 3, gain: 0.03, dur: 0.2 }); }
  relay() { this.burst({ freq: 900, q: 2, gain: 0.25, dur: 0.02 }); this.tone({ dur: 0.05, f0: 220, f1: 150, gain: 0.08, type: 'square' }); }
  // a faint gyro whine that spins up with the master switch
  gyro(on) {
    if (!on && !this.hum) return;
    if ((on && !this.on) || !this.ensure()) return; const c = this.ctx;
    if (on && !this.hum) { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(180, c.currentTime); o.frequency.exponentialRampToValueAtTime(1400, c.currentTime + 6); g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(0.012, c.currentTime + 1.5); o.connect(g).connect(this.out); o.start(); this.hum = { o, g }; }
    if (!on && this.hum) { const { o, g } = this.hum; o.frequency.cancelScheduledValues(c.currentTime); o.frequency.setValueAtTime(o.frequency.value, c.currentTime); o.frequency.exponentialRampToValueAtTime(120, c.currentTime + 5); g.gain.linearRampToValueAtTime(0, c.currentTime + 5); o.stop(c.currentTime + 5.1); this.hum = null; }
  }
  motor(on) {
    if (!on && !this.mot) return;
    if ((on && !this.on) || !this.ensure()) return; const c = this.ctx;
    if (on && !this.mot) { const o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = 95; f.type = 'lowpass'; f.frequency.value = 500; g.gain.value = 0; g.gain.linearRampToValueAtTime(0.03, c.currentTime + 0.15); o.connect(f).connect(g).connect(this.out); o.start(); this.mot = { o, g }; }
    if (!on && this.mot) { const { o, g } = this.mot; g.gain.linearRampToValueAtTime(0, c.currentTime + 0.12); o.stop(c.currentTime + 0.15); this.mot = null; }
  }
  setOn(v) { this.on = v; if (!v) { this.gyro(false); this.motor(false); } }
}
