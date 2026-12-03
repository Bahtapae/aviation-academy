// A soft engine-and-wind drone for cruise (about 2,400 rpm: two prop blades and four cylinders both give ~80 Hz).
// Starts only when the student turns sound on.
export class Drone {
  constructor() { this.ctx = null; this.on = false; }
  start() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      const c = this.ctx = new AC(), out = this.out = c.createGain(); out.gain.value = 0; out.connect(c.destination);
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; lp.Q.value = 0.7; lp.connect(out);
      const saw = c.createOscillator(); saw.type = 'sawtooth'; saw.frequency.value = 80; const sg = c.createGain(); sg.gain.value = 0.10; saw.connect(sg).connect(lp); saw.start();
      const sub = c.createOscillator(); sub.frequency.value = 40; const bg = c.createGain(); bg.gain.value = 0.16; sub.connect(bg).connect(out); sub.start();
      const lfo = c.createOscillator(); lfo.frequency.value = 0.23; const lg = c.createGain(); lg.gain.value = 0.6; lfo.connect(lg).connect(saw.frequency); lfo.start();
      const len = c.sampleRate * 2, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0); let b = 0;
      for (let i = 0; i < len; i++) { b = (b + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = b * 3.5; }
      const n = c.createBufferSource(); n.buffer = buf; n.loop = true; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 520; bp.Q.value = 0.5;
      const ng = c.createGain(); ng.gain.value = 0.5; n.connect(bp).connect(ng).connect(out); n.start();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.out.gain.cancelScheduledValues(this.ctx.currentTime); this.out.gain.setTargetAtTime(0.32, this.ctx.currentTime, 0.6); this.on = true; return true;
  }
  stop() { if (!this.ctx) return; this.out.gain.cancelScheduledValues(this.ctx.currentTime); this.out.gain.setTargetAtTime(0, this.ctx.currentTime, 0.25); this.on = false; }
}
