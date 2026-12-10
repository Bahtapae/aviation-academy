// Test Yourself: the sounds from the seat, made in the browser (no recordings). The engine's pitch is its firing rate
// (four cylinders, four-stroke: two firings per propeller turn, which is also the two-blade propeller's beat), so every
// RPM change is heard; its brightness and loudness follow the power. Wind noise grows with airspeed, the tyres rumble on
// the ground and chirp at touchdown, and the stall warning horn sounds when the wing nears the stall (as the 172's does).
export function createAudio() {
  let ctx = null, N = null, vol = 0.8;
  function start() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); const out = ctx.createGain(); out.gain.value = vol; out.connect(ctx.destination);
    const noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = noiseBuf.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = 0.97 * b + 0.03 * (Math.random() * 2 - 1); d[i] = (Math.random() * 2 - 1) * 0.5 + b * 2.5; }
    const noise = () => { const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; s.start(); return s; };
    // engine: a buzzy firing note, a lumpy half-rate note, a band of exhaust noise, through a low-pass that opens with power
    const eLP = ctx.createBiquadFilter(); eLP.type = 'lowpass'; eLP.Q.value = 0.9; const eG = ctx.createGain(); eG.gain.value = 0; eLP.connect(eG); eG.connect(out);
    const o1 = ctx.createOscillator(); o1.type = 'sawtooth'; const g1 = ctx.createGain(); g1.gain.value = 0.32; o1.connect(g1); g1.connect(eLP); o1.start();
    const o2 = ctx.createOscillator(); o2.type = 'square'; const g2 = ctx.createGain(); g2.gain.value = 0.12; o2.connect(g2); g2.connect(eLP); o2.start();
    const o3 = ctx.createOscillator(); o3.type = 'triangle'; const g3 = ctx.createGain(); g3.gain.value = 0.22; o3.connect(g3); g3.connect(eLP); o3.start();
    const en = noise(), eBP = ctx.createBiquadFilter(); eBP.type = 'bandpass'; eBP.Q.value = 0.7; const enG = ctx.createGain(); enG.gain.value = 0.06; en.connect(eBP); eBP.connect(enG); enG.connect(eLP);
    // a tremolo at the firing rate gives the exhaust its beat
    const trem = ctx.createGain(); trem.gain.value = 0.5; const tO = ctx.createOscillator(); tO.type = 'sine'; tO.connect(trem); trem.connect(enG.gain); tO.start();
    // wind and ground rumble
    const w = noise(), wBP = ctx.createBiquadFilter(); wBP.type = 'bandpass'; wBP.Q.value = 0.5; const wG = ctx.createGain(); wG.gain.value = 0; w.connect(wBP); wBP.connect(wG); wG.connect(out);
    const r = noise(), rLP = ctx.createBiquadFilter(); rLP.type = 'lowpass'; rLP.frequency.value = 160; const rG = ctx.createGain(); rG.gain.value = 0; r.connect(rLP); rLP.connect(rG); rG.connect(out);
    // stall warning horn: a reed-like tone
    const h1 = ctx.createOscillator(), h2 = ctx.createOscillator(); h1.type = h2.type = 'square'; h1.frequency.value = 1580; h2.frequency.value = 1596; const hBP = ctx.createBiquadFilter(); hBP.type = 'bandpass'; hBP.frequency.value = 1700; hBP.Q.value = 3; const hG = ctx.createGain(); hG.gain.value = 0;
    h1.connect(hBP); h2.connect(hBP); hBP.connect(hG); hG.connect(out); h1.start(); h2.start();
    // tyre chirp (one-shot)
    const chirp = (k) => { const s = ctx.createBufferSource(); s.buffer = noiseBuf; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1300; bp.Q.value = 2; const g = ctx.createGain(); const t = ctx.currentTime; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.5 * k, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35); s.connect(bp); bp.connect(g); g.connect(out); s.start(t); s.stop(t + 0.4); };
    N = { out, o1, o2, o3, eLP, eG, eBP, tO, wG, wBP, rG, hG, chirp };
  }
  // per frame: o = flight model output; inside = seat view (louder engine, muffled wind)
  function update(o, inside, paused) {
    if (!N || !ctx) return; const t = ctx.currentTime, k = 0.08;
    if (paused || o.frozen) { N.eG.gain.setTargetAtTime(0, t, 0.05); N.wG.gain.setTargetAtTime(0, t, 0.05); N.rG.gain.setTargetAtTime(0, t, 0.05); N.hG.gain.setTargetAtTime(0, t, 0.02); return; }
    const f = Math.max(o.rpm, 0) / 60 * 2, pw = Math.min(1, Math.max(0, o.bhp / 180));
    N.o1.frequency.setTargetAtTime(f, t, k); N.o2.frequency.setTargetAtTime(f / 2, t, k); N.o3.frequency.setTargetAtTime(f * 2, t, k); N.tO.frequency.setTargetAtTime(f, t, k); N.eBP.frequency.setTargetAtTime(f * 3.2, t, k);
    N.eLP.frequency.setTargetAtTime(220 + 1400 * pw + f * 2, t, k);
    N.eG.gain.setTargetAtTime(o.rpm > 50 ? (inside ? 0.16 : 0.1) + 0.26 * pw : 0, t, k);
    const v = Math.max(0, o.tas || 0); N.wBP.frequency.setTargetAtTime(300 + v * 9, t, 0.2); N.wG.gain.setTargetAtTime(Math.min(0.32, (v / 110) ** 2 * (inside ? 0.18 : 0.3)), t, 0.2);
    N.rG.gain.setTargetAtTime(o.onGround ? Math.min(0.5, (o.gs || 0) / 50) * 0.5 : 0, t, 0.05);
    N.hG.gain.setTargetAtTime(o.stallHorn ? 0.14 : 0, t, 0.03);
  }
  const chirp = (k) => { if (N) N.chirp(Math.min(1, k)); };
  const setVolume = (v) => { vol = v; if (N) N.out.gain.value = v; };
  return { start, update, chirp, setVolume, get running() { return !!ctx && ctx.state === 'running'; } };
}
