// Recording mode only (weather/?rec=1): a page clock that stands still between frames. performance.now and
// requestAnimationFrame follow window.__vclock, which rec.js steps by exactly 1/30 s per video frame, so the 3D view,
// its tweens and the page's own animations are the same on every run however slow the machine. Timers (setTimeout)
// keep real time: the page only uses them for small layout fix-ups and the toast, which recording hides.
if (/[?&]rec=1\b/.test(location.search) && !window.__vclock) {
  let now = 0, id = 0; const q = new Map();
  Object.defineProperty(performance, 'now', { configurable: true, value: () => now });
  window.requestAnimationFrame = (f) => { q.set(++id, f); return id; };
  window.cancelAnimationFrame = (i) => { q.delete(i); };
  window.__vclock = { get now() { return now; }, step(ms) { now += ms; const cbs = [...q.values()]; q.clear(); for (const f of cbs) f(now); } };
}
