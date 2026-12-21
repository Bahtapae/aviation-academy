// What a 3D page does when its 3D view can't run: no WebGL in this browser, a graphics context that can't be created
// or is lost, or the airplane model that fails to download. Shared by Explore the Cessna and Sections 2 to 7.
//
// How it works
//   makeRenderer() tries the real three.js renderer. When WebGL is missing it returns a stand-in with the same methods
//   that draws nothing, so the page's own code (lessons, questions, the saved progress, the clicks on the panel) keeps
//   running exactly as it does with 3D. The animation loop still ticks, so anything timed by it still happens.
//   showFallback() ends the loading screen at once and puts the page's 2D alternative (a labelled picture, a diagram,
//   the worksheet, the reports, the transcript) where the 3D view was, under one short message and a Retry 3D button.
//   A download that is slow but still arriving is left to finish (its progress is shown); one that stops arriving for
//   STALL_MS, or fails, counts as a failure.
//   Retry 3D first checks whether this browser can now create a WebGL context. If it still can't, the page says so and
//   nothing changes. If it can (or the problem was the download), the page reloads with its route, and any typed
//   answers are carried over in sessionStorage and put back once the page has drawn them again.
import * as THREE from 'three';

const STALL_MS = 30000;
const RETRY_KEY = 'aa-retry3d';
const FB = {
  state: 'loading',           // loading | ready | failed
  reason: null,               // gl | model | stall | lost
  showing: false, stub: false, opts: null, el: null,
  loads: new Map(),           // url -> { loaded, total, at }
  lastProgress: 0, bytes: 0, total: 0, errors: [], retries: 0,
  stallMs: (typeof window !== 'undefined' && window.__fb3dStallMs) || STALL_MS,   // a test can shorten it
};
if (typeof window !== 'undefined') window.__fb3d = FB;

// ------------------------------------------------------------------ can this browser draw WebGL 2 (three.js r170 needs it)
export function canWebGL() {
  try {
    const c = document.createElement('canvas'), g = c.getContext('webgl2');
    if (!g) return false;
    g.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch { return false; }
}

// ------------------------------------------------------------------ the renderer, or a stand-in that draws nothing
export function makeRenderer(params = {}) {
  if (!FB.forceStub && canWebGL()) {
    try {
      const r = new THREE.WebGLRenderer(params);
      watchContext(r.domElement);
      return r;
    } catch (e) { FB.errors.push(String(e?.message || e)); }
  }
  FB.stub = true;
  fail('gl');
  return stubRenderer(params);
}
function watchContext(canvas) {
  let t = 0;
  canvas.addEventListener('webglcontextlost', () => { clearTimeout(t); t = setTimeout(() => fail('lost'), 4000); });
  canvas.addEventListener('webglcontextrestored', () => { clearTimeout(t); });
}
const noop = () => undefined;
function stubRenderer(params) {
  const canvas = params.canvas || document.createElement('canvas');
  canvas.classList.add('fb3d-stub');
  const size = { w: 300, h: 150 }, clear = new THREE.Color(0, 0, 0);
  let pr = 1, alpha = 1, target = null, loop = null, raf = 0;
  const r = {
    isStub: true, isWebGLRenderer: true, domElement: canvas,
    shadowMap: { enabled: false, autoUpdate: true, needsUpdate: false, type: THREE.PCFShadowMap },
    info: { autoReset: true, memory: { geometries: 0, textures: 0 }, render: { frame: 0, calls: 0, triangles: 0, points: 0, lines: 0 }, programs: [], reset: noop },
    capabilities: { isWebGL2: true, precision: 'highp', logarithmicDepthBuffer: false, maxTextureSize: 4096, maxSamples: 0, maxAnisotropy: 1, getMaxAnisotropy: () => 1, getMaxPrecision: () => 'highp' },
    extensions: { has: () => false, get: () => null, init: noop },
    properties: { get: () => ({}), remove: noop, update: noop },
    state: { buffers: { color: { setMask: noop, setLocked: noop, setClear: noop, reset: noop }, depth: { setTest: noop, setMask: noop, setFunc: noop, setLocked: noop, setClear: noop, reset: noop }, stencil: { setTest: noop, setMask: noop, setFunc: noop, setOp: noop, setLocked: noop, setClear: noop, reset: noop } }, reset: noop },
    xr: { enabled: false, isPresenting: false, addEventListener: noop, removeEventListener: noop, setAnimationLoop: noop, getSession: () => null, dispose: noop },
    autoClear: true, autoClearColor: true, autoClearDepth: true, autoClearStencil: true, sortObjects: true, clippingPlanes: [], localClippingEnabled: false,
    outputColorSpace: THREE.SRGBColorSpace, toneMapping: THREE.NoToneMapping, toneMappingExposure: 1, coordinateSystem: THREE.WebGLCoordinateSystem,
    getContext: () => null, getContextAttributes: () => ({}), forceContextLoss: noop, forceContextRestore: noop,
    getPixelRatio: () => pr, setPixelRatio: (v) => { pr = v || 1; },
    getSize: (t) => t.set(size.w, size.h),
    setSize: (w, h, style = true) => { size.w = w; size.h = h; if (style !== false) { canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; } },
    getDrawingBufferSize: (t) => t.set(size.w * pr, size.h * pr).floor(), setDrawingBufferSize: noop,
    getCurrentViewport: (t) => t.set(0, 0, size.w * pr, size.h * pr), getViewport: (t) => t.set(0, 0, size.w, size.h), setViewport: noop,
    getScissor: (t) => t.set(0, 0, size.w, size.h), setScissor: noop, getScissorTest: () => false, setScissorTest: noop,
    setOpaqueSort: noop, setTransparentSort: noop,
    getClearColor: (t) => t.copy(clear), setClearColor: (c, a = 1) => { clear.set(c); alpha = a; }, getClearAlpha: () => alpha, setClearAlpha: (a) => { alpha = a; },
    clear: noop, clearColor: noop, clearDepth: noop, clearStencil: noop, dispose: noop, render: noop,
    compile: () => new Set(), compileAsync: () => Promise.resolve(),
    // the page's own loop keeps running (it moves cameras, counts time and drives the lessons); drawing does nothing
    setAnimationLoop: (cb) => { loop = cb; cancelAnimationFrame(raf); if (!cb) return; const f = (t) => { raf = requestAnimationFrame(f); try { loop(t); } catch (e) { console.warn('[3D off] frame', e); } }; raf = requestAnimationFrame(f); },
    getActiveCubeFace: () => 0, getActiveMipmapLevel: () => 0, getRenderTarget: () => target, setRenderTarget: (t) => { target = t; },
    readRenderTargetPixels: noop, readRenderTargetPixelsAsync: () => Promise.resolve(), copyFramebufferToTexture: noop, copyTextureToTexture: noop, copyTextureToTexture3D: noop,
    initRenderTarget: noop, initTexture: noop, resetState: noop,
  };
  // anything else a page or a three.js helper asks for is a function that does nothing
  return new Proxy(r, { get: (t, k) => (k in t ? t[k] : typeof k === 'symbol' || k === 'then' ? undefined : noop) });
}

// ------------------------------------------------------------------ downloads: progress, stalls and failures
let tracked = false, watch = 0;
export function trackLoads() {
  if (tracked) return; tracked = true; FB.lastProgress = performance.now(); arm();
  const orig = THREE.FileLoader.prototype.load;
  THREE.FileLoader.prototype.load = function (url, onLoad, onProgress, onError) {
    const key = String(url), crit = /\.(glb|gltf|bin|wasm)(\?|$)|draco/i.test(key);
    if (crit) FB.loads.set(key, { loaded: 0, total: 0, at: performance.now() });
    FB.lastProgress = performance.now(); arm();
    return orig.call(this, url,
      (d) => { FB.loads.delete(key); FB.lastProgress = performance.now(); progressText(); onLoad?.(d); },
      (e) => { const L = FB.loads.get(key); if (L) { L.loaded = e.loaded; L.total = e.lengthComputable ? e.total : 0; L.at = performance.now(); } FB.lastProgress = performance.now(); progressText(); onProgress?.(e); },
      (err) => { FB.loads.delete(key); FB.errors.push(`${key}: ${err?.message || err}`); if (crit) fail('model'); onError?.(err); });
  };
}
function arm() {
  if (watch) return;
  watch = setInterval(() => {
    if (FB.state !== 'loading') { clearInterval(watch); watch = 0; return; }
    // a model download that has stopped arriving; or, with nothing downloading, a page that has shown nothing for twice
    // as long (a request that never started, a scene that never finished)
    const idle = performance.now() - FB.lastProgress;
    if ((FB.loads.size && idle > FB.stallMs) || (!FB.loads.size && idle > FB.stallMs * 2)) fail('stall');
  }, 1000);
}
const mb = (b) => (b / 1048576).toFixed(1);
function progressText() {
  const L = FB.opts?.loading; if (!L || FB.state !== 'loading') return;
  let got = 0, tot = 0, known = true; for (const v of FB.loads.values()) { got += v.loaded; if (v.total) tot += v.total; else known = false; }
  FB.bytes = got; FB.total = tot;
  let s = L.querySelector('.fb3d-prog'); if (!s) { s = document.createElement('small'); s.className = 'fb3d-prog'; s.setAttribute('aria-live', 'polite'); (L.firstElementChild || L).appendChild(s); }
  s.textContent = FB.loads.size && got > 0 ? (known && tot ? `${mb(got)} of ${mb(tot)} MB` : `${mb(got)} MB so far`) : '';
}

// ------------------------------------------------------------------ the page tells us how to show its alternative
// opts: { page, stage (the 3D area), loading (its loading screen), host (where the fallback goes; default stage's
//         parent), cls (extra class for placement), what (the alternative, after "You can continue with"), alt(box)
//         (draws the alternative), onShow(), onHide(), ready (true once the 3D has drawn) }
export function initFallback(opts) {
  FB.opts = opts;
  if (FB.state === 'failed') show();
  restoreInputs();
}
export function threeReady() {
  if (FB.state === 'ready') return;
  const wasStall = FB.showing && FB.reason === 'stall';
  if (FB.stub) return;                      // a stand-in never becomes ready
  if (FB.state === 'failed' && FB.reason !== 'stall') return;   // a scene built without its models stays on the pictures
  FB.state = 'ready';
  if (wasStall) { setBar('The 3D view has finished loading.', 'Show 3D'); FB.readyLate = true; }
}
export function fail(reason) {
  if (FB.state === 'failed' && FB.reason === 'gl') return;   // the first, deepest reason wins
  if (FB.state === 'ready' && reason !== 'lost') return;       // a late error after the 3D is up changes nothing
  FB.state = 'failed'; FB.reason = reason;
  if (FB.opts) show(); else queueMicrotask(() => FB.opts && show());
}
export const isFallback = () => FB.showing;
export function refreshFallback() { if (FB.showing && FB.el) drawAlt(); }

const WHY = {
  gl: 'The 3D view couldn’t start in this browser.',
  lost: 'The 3D view stopped working in this browser.',
  model: 'The 3D view couldn’t load the airplane.',
  stall: 'The 3D view is taking too long to load.',
};
function show() {
  const o = FB.opts; if (!o) return;
  if (!FB.el) build();
  FB.showing = true;
  document.documentElement.classList.add('fb3d-on');
  if (o.loading) { o.loading.classList.add('done'); o.loading.hidden = true; }
  FB.el.hidden = false;
  setBar(WHY[FB.reason] || WHY.gl);
  drawAlt();
  try { o.onShow?.(FB.reason); } catch (e) { console.error(e); }
}
function hide() {
  FB.showing = false; document.documentElement.classList.remove('fb3d-on');
  if (FB.el) FB.el.hidden = true;
  try { FB.opts.onHide?.(); } catch (e) { console.error(e); }
}
function drawAlt() { const box = FB.el.querySelector('.fb3d-alt'); try { FB.opts.alt?.(box, FB.reason); } catch (e) { console.error(e); box.textContent = ''; } }
function setBar(why, btn = 'Retry 3D') {
  const o = FB.opts;
  FB.el.querySelector('.fb3d-why').textContent = why;
  FB.el.querySelector('.fb3d-what').textContent = FB.readyLate ? '' : `You can continue with ${o.what || 'the diagram'}.`;
  FB.el.querySelector('.fb3d-retry').textContent = btn;
}
function build() {
  const o = FB.opts;
  injectCSS();
  const el = document.createElement('section');
  el.id = 'fb3d'; el.className = 'fb3d ' + (o.cls || ''); el.setAttribute('aria-label', '3D view unavailable'); el.hidden = true;
  el.innerHTML = `<div class="fb3d-bar" role="status"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.5 20h19z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 9.5v5M12 17v.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
    <p><b class="fb3d-why"></b> <span class="fb3d-what"></span></p><button type="button" class="fb3d-retry">Retry 3D</button></div>
    <p class="fb3d-note" role="status" hidden></p><div class="fb3d-alt"></div>`;
  (o.host || o.stage?.parentElement || document.body).appendChild(el);
  FB.el = el;
  el.querySelector('.fb3d-retry').addEventListener('click', retry);
}
function retry() {
  const note = FB.el.querySelector('.fb3d-note');
  FB.retries++;
  if (FB.readyLate) { FB.readyLate = false; return hide(); }
  if ((FB.reason === 'gl' || FB.reason === 'lost') && !canWebGL()) {
    note.hidden = false;
    note.textContent = `Tried again${FB.retries > 1 ? ` (${FB.retries} times)` : ''}: this browser still can’t start 3D graphics (WebGL). Everything below keeps working. Turning on hardware acceleration in the browser’s settings, or another browser, may help.`;
    return;
  }
  note.hidden = false; note.textContent = 'Starting the 3D view again…';
  saveInputs();
  setTimeout(() => location.reload(), 60);
}

// ------------------------------------------------------------------ typed answers survive a Retry 3D reload
function saveInputs() {
  const inputs = [];
  document.querySelectorAll('input[id], textarea[id], select[id]').forEach((e) => {
    if (e.type === 'password' || e.type === 'file' || e.closest('#fb3d')) return;
    if (e.type === 'checkbox' || e.type === 'radio') inputs.push({ id: e.id, checked: e.checked });
    else if (e.value !== e.defaultValue) inputs.push({ id: e.id, value: e.value });
  });
  try { sessionStorage.setItem(RETRY_KEY, JSON.stringify({ page: FB.opts?.page, href: location.href, at: Date.now(), inputs, focus: document.activeElement?.id || null })); } catch { /* private mode */ }
}
function restoreInputs() {
  let s; try { s = JSON.parse(sessionStorage.getItem(RETRY_KEY)); sessionStorage.removeItem(RETRY_KEY); } catch { return; }
  if (!s || s.href !== location.href || Date.now() - s.at > 120000 || !s.inputs?.length) return;
  FB.restored = []; let n = 0;
  const put = () => {
    for (const v of s.inputs) {
      if (FB.restored.includes(v.id)) continue;
      const e = document.getElementById(v.id); if (!e) continue;
      if ('checked' in v) { if (e.checked !== v.checked) { e.checked = v.checked; e.dispatchEvent(new Event('change', { bubbles: true })); } }
      else if (e.value !== v.value) { e.value = v.value; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }
      FB.restored.push(v.id);
    }
    if (FB.restored.length < s.inputs.length && ++n < 40) setTimeout(put, 250);
    else if (s.focus) document.getElementById(s.focus)?.focus({ preventScroll: true });
  };
  setTimeout(put, 200);
}

// ------------------------------------------------------------------ the look (the site's charcoal, orange and white)
function injectCSS() {
  if (document.getElementById('fb3d-css')) return;
  const st = document.createElement('style'); st.id = 'fb3d-css';
  st.textContent = `
.fb3d-on canvas.fb3d-stub{display:none!important}
.fb3d{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;gap:10px;padding:14px;box-sizing:border-box;overflow:auto;background:#EEF1F3;color:#18232B;font-family:Archivo,"Segoe UI",system-ui,sans-serif}
.fb3d[hidden]{display:none}
.fb3d-bar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;background:#fff;border:1px solid #D5DBDE;border-left:5px solid #FF5E1A;border-radius:10px;padding:10px 12px;box-shadow:0 2px 10px rgba(16,32,44,.08)}
.fb3d-bar svg{width:22px;height:22px;color:#D94A0C;flex:none}
.fb3d-bar p{margin:0;flex:1 1 240px;font-size:.95rem;line-height:1.4}
.fb3d-bar b{font-weight:700}
.fb3d-retry{font:inherit;font-weight:700;font-size:.92rem;background:#18232B;color:#fff;border:0;border-radius:8px;padding:9px 14px;cursor:pointer;min-height:40px}
.fb3d-retry:hover{background:#2A3A46}.fb3d-retry:focus-visible{outline:3px solid #1D5FA8;outline-offset:2px}
.fb3d-note{margin:0;font-size:.88rem;color:#52626A;background:#fff;border-radius:8px;padding:8px 12px}
.fb3d-alt{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;gap:10px}
.fb3d-alt .fb-card{background:#fff;border:1px solid #D5DBDE;border-radius:10px;padding:12px 14px}
.fb3d-alt h3{margin:0 0 6px;font-size:1rem}
.fb3d-alt p{margin:0 0 6px;line-height:1.45;font-size:.93rem}
.fb3d-alt .fb-need{border-left:4px solid #8A6400;background:#FFF8E1}
.fb3d-alt button.fb-go{font:inherit;font-weight:700;background:#FF5E1A;color:#14181B;border:0;border-radius:8px;padding:8px 13px;cursor:pointer;min-height:38px}
.fb3d-alt button.fb-go.ghost{background:#fff;color:#18232B;border:1px solid #D5DBDE}
.fb3d-alt figure{margin:0}
.fb3d-alt figcaption{font-size:.85rem;color:#52626A;margin-top:4px}
@media (max-width:760px){.fb3d{padding:10px;gap:8px}.fb3d-bar{padding:8px 10px}.fb3d-bar p{font-size:.9rem}}
`;
  document.head.appendChild(st);
}
