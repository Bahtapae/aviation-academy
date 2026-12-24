// The course-page video players, made the same way as Section 11's videos (same brief, same tools):
//   Section 2, Airplane basics: 15 videos (content/basics/videos/), #/course/basics, AABasicsVideos
//   Section 3, How Airplanes Fly: 25 videos (content/flight/videos/), #/course/flight, AAFlightVideos
//   Section 6, Weather and weather reports: 25 videos (content/weather/videos/), #/course/weather, AAWeatherVideos.
//   Section 4, Aircraft Systems and Manuals: 25 videos (content/systems/videos/), #/course/systems, AASystemsVideos.
//   Section 5, Weight, Balance and Performance: 25 videos (content/performance/videos/), #/course/performance, AAPerformanceVideos.
//   Section 7, Airports and radio communication: 55 videos about the radio (content/airports/videos/), #/course/airports, AAAirportsVideos.
//   Section 8, Airspace and the rules of the air: 65 videos (content/airspace/videos/), #/course/airspace, AAAirspaceVideos.
//   Section 9, Charts and navigation: 75 videos (content/navigation/videos/), #/course/navigation, AANavigationVideos.
//   Section 10, Pilot judgment and risk: 85 videos (content/judgment/videos/), #/course/judgment, AAJudgmentVideos.
//     The video files of Sections 4 to 10 are on Bunny Stream (the Pages site is near its 1 GB limit): index.json gives each one a `url`;
//     captions, posters and transcripts are still served from the repo.
// The list (index.json) is fetched once, the posters load lazily, and a video file is only requested when the student
// presses play.
//
// The player: the poster, captions on by default (WebVTT), the full transcript below, speeds 1x / 1.25x / 1.5x,
// chapter marks and a chapter list, a "Try it" link to the section's own 3D page (a module can name the lesson to open),
// and the watched state saved in this browser (one key per section). A video that is not finished yet shows its
// script instead. course.js calls AABasicsVideos.mount(section) / AAFlightVideos.mount(section) after it draws the page.
(function () {
 function player(cfg) {
  const BASE = cfg.base;
  const KEY = cfg.key;
  const SPEEDS = [1, 1.25, 1.5];
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const save = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const prefs = () => load().prefs || {};
  const setPrefs = (p) => { const s = load(); s.prefs = { ...(s.prefs || {}), ...p }; save(s); };
  const watchedAt = (id) => (load().watched || {})[id] || 0;
  const setWatched = (id) => { const s = load(); s.watched = { ...(s.watched || {}), [id]: Date.now() }; save(s); };
  // round the whole length first: 119.9 s is 2:00, not 1:60
  const mmss = (s) => { const t = Math.round(Math.max(0, s)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let indexP = null;
  const index = () => (indexP ||= fetch(BASE + 'index.json').then((r) => { if (!r.ok) throw new Error('index ' + r.status); return r.json(); }));

  function mount(box) {
    if (!box || box.dataset.mounted) return;
    box.dataset.mounted = '1';
    const body = box.querySelector('.bv-body');
    index().then((ix) => fill(box, body, ix)).catch(() => { indexP = null; body.innerHTML = `<p class="small">The video list could not load. ${cfg.name} works the same without it.</p>`; });
  }

  function count(ix) {
    // total: the planned count, when some modules are not listed yet
    const all = ix.modules.flatMap((m) => m.videos), ready = all.filter((v) => v.status === 'ready').length, seen = all.filter((v) => watchedAt(v.id)).length, total = ix.total || all.length;
    return `${ready === total ? `${total} videos` : `${ready} of ${total} videos ready`}, about 2 minutes each${seen ? ` · ${seen} watched` : ''}`;
  }

  function fill(box, body, ix) {
    box.querySelector('.bv-count').textContent = count(ix);
    body.innerHTML = ix.modules.map((m) => `<div class="bv-mod"><h3 id="bv-m${m.n}"><span>Module ${m.n}</span> ${esc(m.name)}</h3>
      <ol class="bv-list" aria-labelledby="bv-m${m.n}">${m.videos.map((v) => card(v)).join('')}</ol></div>`).join('')
      + (ix.coming?.length ? `<p class="small bv-coming">Coming next: ${ix.coming.map((m) => `Module ${m.n}, ${esc(m.name)}`).join('; ')}.</p>` : '') + '<div class="bv-player" hidden></div>';
    body.querySelectorAll('.bv-card').forEach((b) => b.addEventListener('click', () => {
      const m = ix.modules.find((x) => x.videos.some((y) => y.id === b.dataset.v)), v = m.videos.find((x) => x.id === b.dataset.v); open(box, ix, v, b, m);
    }));
  }

  function card(v) {
    const w = !!watchedAt(v.id), ready = v.status === 'ready';
    return `<li><button type="button" class="bv-card ${ready ? 'ready' : 'soon'} ${w ? 'watched' : ''}" data-v="${esc(v.id)}" aria-label="Video ${v.n}, ${esc(v.type)}: ${esc(v.title)}. ${ready ? mmss(v.length) + (w ? ', watched' : '') : 'Script only for now'}">
      <span class="bv-thumb">${ready ? `<img src="${BASE + esc(v.dir)}/poster.jpg" alt="" loading="lazy" decoding="async" width="320" height="180">` : '<span class="bv-ph" aria-hidden="true">▶</span>'}
        <span class="bv-len ${ready ? '' : 'soon'}">${ready ? mmss(v.length) : 'Script'}</span>${w ? '<span class="bv-tick" aria-hidden="true">✓</span>' : ''}</span>
      <span class="bv-type">${v.n}. ${esc(v.type)}</span><b class="bv-title">${esc(v.title)}</b></button></li>`;
  }

  function stop(box) { const vid = box.querySelector('video'); if (vid) vid.pause(); }

  function open(box, ix, v, btn, mod) {
    const pl = box.querySelector('.bv-player');
    stop(box);
    box.querySelectorAll('.bv-card').forEach((b) => b.classList.toggle('on', b === btn));
    // the player goes right under the module the video belongs to
    btn.closest('.bv-mod').after(pl);
    pl.hidden = false;
    const try3d = `<a class="btn ghost bv-try" href="${esc(mod.try || cfg.tryHref)}">${esc(cfg.tryText)} ›</a>`;
    if (v.status !== 'ready') {
      pl.innerHTML = `<div class="bv-vp bv-soon"><div class="bv-hd2"><h4 tabindex="-1">${v.n}. ${esc(v.type)}: ${esc(v.title)}</h4><span class="small">Pending CFI review</span></div>
        <div class="bv-script"><p class="small">The video is being made. Here is its script, so you can read it now.</p>${v.script.map((s) => `<div class="bv-shot"><span class="bv-k ${s.kind === 'SCENE' ? 'scene' : 'teach'}">${esc(s.chapter)}</span>${s.lines.map((l) => `<p>${esc(l)}</p>`).join('')}</div>`).join('')}</div>
        <div class="bv-bar">${try3d}</div></div>`;
      pl.querySelector('h4').focus({ preventScroll: true }); pl.scrollIntoView({ block: 'nearest', behavior: reduce() ? 'auto' : 'smooth' }); return;
    }
    const src = BASE + v.dir + '/', sp = prefs().speed || 1;
    pl.innerHTML = `<div class="bv-vp">
      <div class="bv-hd2"><h4 tabindex="-1">${v.n}. ${esc(v.type)}: ${esc(v.title)}</h4><span class="small">${mmss(v.length)}. Pending CFI review.</span></div>
      <div class="bv-stage"><video controls playsinline preload="none" poster="${src}poster.jpg" width="1920" height="1080">
        <source src="${v.url ? esc(v.url) : src + esc(v.mp4)}" type="video/mp4"><track kind="captions" src="${src + esc(v.vtt)}" srclang="en" label="English captions" default></video></div>
      <div class="bv-marks" aria-hidden="true">${v.chapters.map((c) => `<i style="left:${(100 * c.at / v.length).toFixed(2)}%"></i>`).join('')}<b class="bv-prog"></b></div>
      <div class="bv-bar">
        <div class="bv-speed" role="group" aria-label="Playback speed">${SPEEDS.map((s) => `<button type="button" data-s="${s}" aria-pressed="${s === sp}">${s}x</button>`).join('')}</div>
        <button type="button" class="bv-cc" aria-pressed="true">Captions on</button>
        ${try3d}
      </div>
      <ol class="bv-ch" aria-label="Chapters">${v.chapters.map((c) => `<li><button type="button" data-t="${c.at}"><span class="t">${mmss(c.at)}</span> ${esc(c.title)}</button></li>`).join('')}</ol>
      <details class="bv-tx" open><summary>Transcript</summary>${v.transcript.map((p) => `<p>${esc(p)}</p>`).join('')}</details>
    </div>`;
    const vid = pl.querySelector('video'), prog = pl.querySelector('.bv-prog');
    const speed = (s) => { vid.playbackRate = s; pl.querySelectorAll('.bv-speed button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.s === s))); setPrefs({ speed: s }); };
    vid.addEventListener('loadedmetadata', () => { speed(prefs().speed || 1); const tr = vid.textTracks[0]; if (tr) tr.mode = pl.querySelector('.bv-cc').getAttribute('aria-pressed') === 'true' ? 'showing' : 'hidden'; });
    vid.addEventListener('play', () => { vid.playbackRate = prefs().speed || 1; });
    pl.querySelectorAll('.bv-speed button').forEach((b) => b.addEventListener('click', () => speed(+b.dataset.s)));
    pl.querySelector('.bv-cc').addEventListener('click', (e) => {
      const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', String(on)); e.currentTarget.textContent = on ? 'Captions on' : 'Captions off';
      const tr = vid.textTracks[0]; if (tr) tr.mode = on ? 'showing' : 'hidden';
    });
    pl.querySelectorAll('.bv-ch button').forEach((b) => b.addEventListener('click', () => { vid.currentTime = +b.dataset.t; vid.play().catch(() => {}); }));
    // watched: 90% of the way through, or the end
    let marked = !!watchedAt(v.id);
    const mark = () => {
      marked = true; setWatched(v.id);
      if (!btn.classList.contains('watched')) { btn.classList.add('watched'); btn.querySelector('.bv-thumb').insertAdjacentHTML('beforeend', '<span class="bv-tick" aria-hidden="true">✓</span>'); }
      btn.setAttribute('aria-label', btn.getAttribute('aria-label').replace(/(, watched)?$/, ', watched'));
      box.querySelector('.bv-count').textContent = count(ix);
    };
    vid.addEventListener('timeupdate', () => {
      const d = vid.duration || v.length; prog.style.width = `${(100 * vid.currentTime / d).toFixed(2)}%`;
      let ci = 0; v.chapters.forEach((c, i) => { if (vid.currentTime >= c.at - 0.05) ci = i; });
      pl.querySelectorAll('.bv-ch li').forEach((li, i) => li.classList.toggle('now', i === ci));
      if (!marked && vid.currentTime >= 0.9 * d) mark();
    });
    vid.addEventListener('ended', () => { if (!marked) mark(); });
    pl.querySelector('h4').focus({ preventScroll: true });
    pl.scrollIntoView({ block: 'nearest', behavior: reduce() ? 'auto' : 'smooth' });
  }

  return { mount };
 }
  window.AABasicsVideos = player({ base: 'content/basics/videos/', key: 'aviation-academy-basics-videos-v1', name: 'Airplane Basics', tryHref: 'basics/', tryText: 'Try it on the 3D Cessna' });
  window.AAFlightVideos = player({ base: 'content/flight/videos/', key: 'aviation-academy-flight-videos-v1', name: 'How Airplanes Fly', tryHref: 'aero/', tryText: 'Try it in How Airplanes Fly' });
  window.AAWeatherVideos = player({ base: 'content/weather/videos/', key: 'aviation-academy-weather-videos-v1', name: 'The weather section', tryHref: 'weather/#study', tryText: 'Try it on the weather page' });
  window.AASystemsVideos = player({ base: 'content/systems/videos/', key: 'aviation-academy-systems-videos-v1', name: 'The systems section', tryHref: 'systems/#study', tryText: 'Try it on the 3D Cessna' });
  window.AAPerformanceVideos = player({ base: 'content/performance/videos/', key: 'aviation-academy-performance-videos-v1', name: 'The performance section', tryHref: 'performance/#study', tryText: 'Try it in Study' });
  window.AAAirportsVideos = player({ base: 'content/airports/videos/', key: 'aviation-academy-airports-videos-v1', name: 'The airports and radio section', tryHref: 'airports/#study', tryText: 'Try it in Study' });
  window.AAAirspaceVideos = player({ base: 'content/airspace/videos/', key: 'aviation-academy-airspace-videos-v1', name: 'The airspace section', tryHref: 'airspace/#study', tryText: 'Try it in Study' });
  window.AANavigationVideos = player({ base: 'content/navigation/videos/', key: 'aviation-academy-navigation-videos-v1', name: 'The charts and navigation section', tryHref: 'navigation/#study', tryText: 'Try it in Study' });
  window.AAJudgmentVideos = player({ base: 'content/judgment/videos/', key: 'aviation-academy-judgment-videos-v1', name: 'The pilot judgment section', tryHref: 'flight/?start=study', tryText: 'Try it in Study' });
})();
