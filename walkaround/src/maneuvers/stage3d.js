// The one 3D picture of Section 12. There is a single WebGL canvas; every exercise puts it into its own scene and says what to show:
//   S.show({ ground, wind, flight, at | from, to, rate, view, size, hud, way, rings, lines, tags, panel, fog, caps, ... })
//   S.play({ from, to, rate }) -> a promise, kept when the flight has reached `to` (or the student has skipped it)
//   S.fly(task) -> the student flies (see flyit.js)
// A page without 3D shows the still picture of the exercise (../maneuvers/pics/<step>.webp), and all questions still work.
import { createView, OR, BL, GR, RD, YE } from '../fly/view.js';
import { flight, rectTrack, RECT, POINT } from '../fly/flights.js';
import { draw as drawPanel, gaugeAt } from '../fly/panel.js';
import { RM, phone, esc } from '../becoming/ui.js';

const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
export const VIEWNAME = { chase: 'Behind', quarter: 'Behind', side: 'Beside', left: 'Beside', front: 'In front', rear: 'Behind', top: 'From above', seat: 'Your seat', free: 'From the ground' };
const deg = (v) => `${Math.round(Math.abs(v))}°`, n0 = (v) => Math.round(v).toLocaleString('en-US');
export const HUD = {
  ias: ['Airspeed', (q) => `${Math.round(q.ias)} kt`], alt: ['Altitude', (q) => `${n0(q.alt / 10) * 1 ? n0(Math.round(q.alt / 10) * 10) : n0(q.alt)} ft`], agl: ['Above the ground', (q) => `${n0(Math.max(0, Math.round(q.up / .3048 / (q.up > 60 ? 10 : 1)) * (q.up > 60 ? 10 : 1)))} ft`],
  bank: ['Bank', (q) => (Math.abs(q.bank) < 1 ? 'level' : `${deg(q.bank)} ${q.bank > 0 ? 'right' : 'left'}`)], g: ['Load', (q) => `${q.nz.toFixed(1)} g`], hdg: ['Heading', (q) => `${String(Math.round(q.hdg) % 360 || 360).padStart(3, '0')}°`], gs: ['Groundspeed', (q) => `${Math.round(q.gs)} kt`],
  vs: ['Climb', (q) => `${q.vs > 0 ? '+' : ''}${n0(Math.round(q.vs / 20) * 20)} ft/min`], thr: ['Power', (q) => `${Math.round(q.thr * 100)}%`], pitch: ['Nose', (q) => (Math.abs(q.pitch) < 1 ? 'level' : `${deg(q.pitch)} ${q.pitch > 0 ? 'up' : 'down'}`)], aoa: ['Angle of attack', (q) => deg(Math.max(0, q.alpha))],
};
let S = null;
export function stage() { return S || (S = make()); }

function make() {
  const root = el(`<div class="s3"><div class="s3-pic"><canvas class="s3-gl" role="img" aria-label="3D picture of the flight"></canvas><canvas class="s3-pan" hidden></canvas><div class="s3-tags"></div><dl class="s3-hud"></dl><p class="s3-cap" hidden></p><div class="s3-fly" hidden></div><div class="s3-load"><span class="spin"></span><b>The 3D picture is loading</b></div><img class="s3-still" alt="" hidden></div>
    <div class="s3-pads" hidden></div><div class="s3-ctl"><div class="s3-bar" hidden><button type="button" class="s3-play" aria-label="Play"></button><input type="range" class="s3-seek" min="0" max="1000" value="0" aria-label="Place in the flight"><span class="s3-rate"></span></div><div class="s3-views" role="group" aria-label="Look from"></div></div></div>`);
  const $ = (q) => root.querySelector(q), gl = $('.s3-gl'), pan = $('.s3-pan'), pic = $('.s3-pic'), bar = $('.s3-bar'), seek = $('.s3-seek'), pb = $('.s3-play'), cap = $('.s3-cap');
  let V = null, failed = false, ready = null, cfg = null, F = null, t = 0, run = null, raf = 0, last = 0, clock = 0, live = null, manual = false, own = null;
  const load = () => (ready ||= (async () => { try { const g = document.createElement('canvas').getContext('webgl2'); if (!g || /[?&]no3d/.test(location.search)) throw new Error('no 3D'); g.getExtension('WEBGL_lose_context')?.loseContext(); V = await createView({ canvas: gl, labels: $('.s3-tags'), base: window.__AA_MODELS || '../walkaround/models/', art: window.__AA_ART || '../content/weather/videos/art/', low: phone() || (navigator.hardwareConcurrency || 8) <= 4 && innerWidth < 900 }); gl.addEventListener('webglcontextlost', (e) => { e.preventDefault(); fail(); }); $('.s3-load').hidden = true; size(); if (cfg) apply(); wake(); } catch (e) { console.warn('3D is off:', e.message); fail(); } return V; })());
  function fail() { failed = true; V = null; $('.s3-load').hidden = true; gl.hidden = true; bar.hidden = true; $('.s3-views').innerHTML = ''; still(); }
  function still() { const im = $('.s3-still'); if (!cfg?.id || cfg.panel?.big) { im.hidden = true; return; } im.hidden = false; im.src = `pics/${cfg.id}.webp`; im.alt = cfg.alt || ''; im.onerror = () => { im.hidden = true; }; }
  const size = () => { V?.resize(gl.clientWidth, gl.clientHeight); const d = Math.min(devicePixelRatio || 1, 2); pan.width = Math.round(pan.clientWidth * d); pan.height = Math.round(pan.clientHeight * d); wake(); };
  const RO = new ResizeObserver(size); RO.observe(pic); RO.observe(gl); RO.observe(pan);

  const M = (x) => (typeof x === 'string' ? (x.includes('+') || /[a-z]-\d/.test(x) ? (() => { const m = /^(\w+)([+-][\d.]+)$/.exec(x); return (F?.marks[m[1]] ?? 0) + +m[2]; })() : F?.marks[x] ?? 0) : x);
  // ---- what the picture shows
  function show(c) { stopRun(); live = null; own = c.sample || null; $('.s3-fly').hidden = $('.s3-pads').hidden = true; cfg = c; caption(null); $('.s3-hud').innerHTML = (c.hud || []).map((k) => `<div data-k="${k}"><dt>${HUD[k][0]}</dt><dd></dd></div>`).join(''); root.classList.toggle('has-pan', !!c.panel); root.classList.toggle('pan-only', !!c.panel?.big); root.classList.toggle('pan-one', !c.panel?.big && typeof c.panel?.only === 'string'); pan.hidden = !c.panel; root.classList.remove('flying');
    F = c.flight ? flight(c.flight, c.opt) : null; t = F ? M(c.at ?? c.from ?? 0) : 0; if (failed) { still(); hud(); panel(); } bar.hidden = !(F && c.bar !== false && (c.from != null || c.to != null)); size(); if (V) apply(); wake(); return api; }
  function apply() {
    const c = cfg; V.setGround(c.ground || 'practice', c.wind || [0, 0]); V.clear(); V.setSize(c.size || 1); V.fog(c.fog || 0); setView(c.view || 'chase', c.v); V.windOn(c.windy && c.wind?.[1] ? { at: null, span: 900, up: 60, ...(c.windy === true ? {} : c.windy) } : null);
    for (const [i, r] of (c.rings || []).entries()) V.ring('ring' + i, r[0], r[1], r[2] || {}); for (const [i, l] of (c.lines || []).entries()) V.line('line' + i, l[0], l[1] || {}); for (const [k, x] of Object.entries(c.tags || {})) V.tag(k, x[0], x[1], x[2] || ''); views(); if (c.make) c.make(V, api); frame(0, true);
  }
  function setView(m, v = {}) { Object.assign(V.view, { yaw: 0, tilt: 0, zoom: 1, d: 1, lift: 0, lean: 16, c: null, h: 1400, sp: -7, sy: 4, p: null, t: null, follow: false, fov: 46, ...v, mode: m }); V.smooth.hdg = null; root.dataset.view = m; }
  function views() { const L = cfg.views || [], b = $('.s3-views'); b.innerHTML = L.length > 1 ? L.map(([m, name], i) => `<button type="button" data-i="${i}" aria-pressed="${i === 0}">${esc(name || VIEWNAME[m])}</button>`).join('') : ''; b.onclick = (e) => { const x = e.target.closest('button'); if (!x) return; const q = L[+x.dataset.i]; b.querySelectorAll('button').forEach((y) => y.setAttribute('aria-pressed', y === x)); if (q[3]) V.setSize(q[3]); else V.setSize(cfg.size || 1); setView(q[0], q[2] || (q[0] === cfg.view ? cfg.v : {})); wake(); }; }
  const caption = (s) => { cap.hidden = !s; if (s && cap.textContent !== s) cap.textContent = s; };
  function hud(q = sample()) { if (!q) return; for (const d of $('.s3-hud').children) { const k = d.dataset.k, f = HUD[k][1](q); if (d.lastElementChild.textContent !== f) d.lastElementChild.textContent = f; } }
  function panel(q = sample()) { if (pan.hidden || !q || !pan.width) return; const g = pan.getContext('2d'), o = typeof cfg.panel === 'object' ? cfg.panel : {}; g.clearRect(0, 0, pan.width, pan.height); if (typeof o.only === 'string') { const R = Math.min(pan.width, pan.height) / 2; gaugeAt(g, o.only, pan.width / 2, pan.height / 2, R * .9, q); return; } const w = Math.min(pan.width, pan.height * 1.5); drawPanel(g, (pan.width - w) / 2, (pan.height - w / 1.5) / 2, w, q, { bg: null, ...o }); }
  const sample = () => (live ? live.sample : own || (F ? F.at(t) : null));

  // ---- the clock
  function wake() { if (!raf && !manual) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  function loop(now) { raf = 0; const dt = Math.min(.1, (now - last) / 1000); last = now; if (!root.isConnected) return; step(dt); if (run || live || (cfg?.windy && !RM()) || cfg?.fog) raf = requestAnimationFrame(loop); }
  function step(dt) {
    clock += dt; if (live) live.step(dt); if (run) { t = Math.min(run.to, t + dt * run.rate); if (run.each) run.each(t); if (t >= run.to - 1e-6) { const r = run; if (r.loop) { t = r.from; } else { run = null; ui(); r.ok(); } } }
    frame(dt);
  }
  let wayT = -1; const wayKey = () => { const w = cfg.way; if (!w || !F || !V) return; const T = Math.round(t * 4) / 4; if (T === wayT) return; wayT = T; const o = w === true ? {} : w, a = M(o.from ?? cfg.from ?? 0); if (t > a + .3) V.ribbon('way', F.path(Math.max(a, t - (o.keep || 1e9)), t, o.dt || (o.ground ? .3 : .15)), { w: o.ground ? 9 : 1.1, ...o }); else V.del('way'); };
  function frame(dt, force) { const q = sample(); if (!q) return; if (V) { V.put(q); if (!live && !own) wayKey(); V.render(clock, dt, force); } if (force) wayT = -1; hud(q); panel(q); if (!live && !own && F) { const c = [...(cfg.caps || [])].reverse().find(([a]) => t >= M(a) - .001); caption(run || cfg.capStay ? c?.[1] : cfg.cap || null); if (!seek.matches(':active')) seek.value = Math.round((t - M(cfg.from ?? 0)) / Math.max(.1, M(cfg.to ?? F.dur) - M(cfg.from ?? 0)) * 1000); } if (cfg.each) cfg.each(q, V, api); }

  // ---- playing
  function stopRun() { if (run) { const r = run; run = null; r.ok(); } ui(); }
  function ui() { pb.innerHTML = run ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5v17l14-8.5z"/></svg>'; pb.setAttribute('aria-label', run ? 'Pause' : 'Play'); $('.s3-rate').textContent = cfg?.rate && cfg.rate !== 1 ? `${cfg.rate}× speed` : ''; }
  function play(o = {}) { if (!F) return Promise.resolve(); stopRun(); const from = M(o.from ?? cfg.from ?? 0), to = Math.min(F.dur, M(o.to ?? cfg.to ?? F.dur)), rate = o.rate || cfg.rate || 1; if (o.resume && t < to - .1) { /* go on from here */ } else t = from; wayT = -1; if (RM() && !o.resume || (!V && !failed && !o.wait)) { t = to; frame(0, true); ui(); return Promise.resolve(); }
    return new Promise((ok) => { run = { from, to, rate, ok, each: o.each, loop: o.loop }; ui(); wake(); }); }
  pb.onclick = () => { if (run) stopRun(); else play({ resume: true }); }; seek.oninput = () => { if (run) { const r = run; run = null; r.ok(); ui(); } t = M(cfg.from ?? 0) + seek.value / 1000 * (M(cfg.to ?? F.dur) - M(cfg.from ?? 0)); wayT = -1; frame(0, true); wake(); };

  // ---- turning the view with a finger or the mouse
  let drag = null; gl.addEventListener('pointerdown', (e) => { if (!V || live?.pads && phone()) return; drag = [e.clientX, e.clientY, V.view.yaw, V.view.tilt]; gl.setPointerCapture(e.pointerId); }); gl.addEventListener('pointermove', (e) => { if (!drag) return; const k = V.view.mode === 'seat' ? -.16 : .3; V.view.yaw = drag[2] + (e.clientX - drag[0]) * k; V.view.tilt = Math.min(60, Math.max(-40, drag[3] + (e.clientY - drag[1]) * .22)); V.touch(); wake(); }); for (const k of ['pointerup', 'pointercancel']) gl.addEventListener(k, () => { drag = null; });
  gl.addEventListener('wheel', (e) => { if (!V || !e.ctrlKey && !gl.matches(':focus')) return; e.preventDefault(); V.view.zoom = Math.min(3, Math.max(.5, V.view.zoom * Math.exp(-e.deltaY * .001))); V.touch(); wake(); }, { passive: false });

  const api = { root, load, show, play, stop: stopRun, size, wake, caption, hud, mount(into) { into.replaceChildren(root); into.classList.add('is3d'); load(); size(); return api; }, get V() { return V; }, get F() { return F; }, get t() { return t; }, set t(v) { t = M(v); wayT = -1; frame(0, true); }, get failed() { return failed; }, get running() { return !!run; }, get cfg() { return cfg; }, M,
    setLive(l) { stopRun(); live = l; root.classList.toggle('flying', !!l); wake(); }, get live() { return live; }, $, setView: (m, v) => { if (V) { setView(m, v); wake(); } },
    // a picture that follows a slider: the airplane as it stands, without a flight
    set(q) { own = { ...(own || (F ? F.at(t) : {})), ...q }; frame(0, true); wake(); },
    // for the tests: the page's clock stands still, and the test moves it
    manual(on) { manual = on; if (on) { cancelAnimationFrame(raf); raf = 0; } else wake(); }, tick(dt, n = 1) { for (let i = 0; i < n; i++) step(dt); } };
  return api;
}
export { flight, rectTrack, RECT, POINT, OR, BL, GR, RD, YE };
