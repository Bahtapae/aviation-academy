// The course-page video players, one for each section that has videos (assets/course.js mounts them on the section pages):
// the list comes from content/<section>/videos/index.json, the same shape everywhere. The video files of Sections 2, 3 and
// 11 are in the repo; those of Sections 4 to 10 are on Bunny Stream (index.json gives each one a `url`). Captions, covers
// and transcripts are always served from the repo.
// The list is fetched once, the covers load lazily, and a video file is only requested when the student presses play.
//
// The list: one closed row per part, with the part the student is in open. The player opens right under that part: its
// title first (never under the top bar), captions on by default (WebVTT), speeds 1x / 1.25x / 1.5x, chapters, the
// transcript, a "Next video" button, and a "Try it" link to the lesson that uses it. It goes on where the student stopped.
// Two ways through the list: all videos, or the short way, which is the ones a student must see (content/short-way.json, written
// into assets/video-counts.js). On the short way the list, "Next video" and "Continue" keep to those.
// Saved in this browser, one key per section: { watched: { [id]: time }, pos: { [id]: seconds }, last: id, prefs }.
// Section 11 keeps "watched" in its own store (aviation-academy-planning-v1, videos), because its steps show the same videos.
(function () {
 function player(cfg) {
  const BASE = cfg.base;
  const KEY = cfg.key;
  const SPEEDS = [1, 1.25, 1.5];
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
  const write = (k, s) => { try { localStorage.setItem(k, JSON.stringify(s)); } catch {} };
  const load = () => read(KEY), save = (s) => write(KEY, s);
  const prefs = () => load().prefs || {};
  const setPrefs = (p) => { const s = load(); s.prefs = { ...(s.prefs || {}), ...p }; save(s); };
  const PLAN = cfg.planStore;
  const watchedAt = (id) => (PLAN ? read(PLAN).videos?.[id]?.watched || 0 : (load().watched || {})[id] || 0);
  const setWatched = (id) => {
    if (PLAN) { let s = read(PLAN); if (s.v !== 1) s = { v: 1, scenario: 'practice-tqe-sux', scenarios: {}, minimums: null }; ((s.videos ||= {})[id] ||= {}).watched = Date.now(); write(PLAN, s); return; }
    const s = load(); s.watched = { ...(s.watched || {}), [id]: Date.now() }; save(s);
  };
  const posOf = (id) => (load().pos || {})[id] || 0;
  const setPos = (id, t) => { const s = load(); s.pos = { ...(s.pos || {}) }; if (t > 0) s.pos[id] = Math.round(t); else delete s.pos[id]; s.last = id; save(s); };
  // round the whole length first: 119.9 s is 2:00, not 1:60
  const mmss = (s) => { const t = Math.round(Math.max(0, s)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let indexP = null, opts = {}, IX = null;
  const index = () => (indexP ||= fetch(BASE + 'index.json').then((r) => { if (!r.ok) throw new Error('index ' + r.status); return r.json(); }));
  const flat = (ix) => ix.modules.flatMap((m) => m.videos.map((v) => ({ m, v })));
  const isReady = (v) => v.status === 'ready';
  // the short way: the videos a student must see
  const SH = () => (window.AA_SHORT || {})[cfg.id] || { ids: [], min: 0 }, must = (id) => SH().ids.includes(id);
  const onShort = () => prefs().way === 'short' && SH().ids.length > 0;
  const onWay = (v) => isReady(v) && (!onShort() || must(v.id));
  const short = () => ({ n: SH().ids.length, min: SH().min, seen: SH().ids.filter((id) => watchedAt(id)).length, on: onShort() });
  const hours = (min) => (min < 60 ? `${min} minutes` : `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')} min`);
  // the video to go on with: the one left in the middle, else the first one not watched, else the first
  function nextUp(ix) {
    const all = flat(ix).filter((x) => onWay(x.v)), last = load().last, at = all.find((x) => x.v.id === last);
    if (at && !watchedAt(last) && posOf(last) > 3) return at;
    if (at && watchedAt(last)) { const i = all.indexOf(at), after = [...all.slice(i + 1), ...all.slice(0, i)].find((x) => !watchedAt(x.v.id)); if (after) return after; }
    return all.find((x) => !watchedAt(x.v.id)) || all[0];
  }

  function mount(box, o = {}) {
    opts = o;
    if (!box || box.dataset.mounted) return;
    box.dataset.mounted = '1';
    const body = box.querySelector('.bv-body');
    index().then((ix) => { IX = ix; fill(box, body, ix); }).catch(() => { indexP = null; body.innerHTML = `<p class="small">The video list could not load. ${cfg.name} works the same without it.</p>`; });
  }

  function count(ix) {
    // total: the planned count, when some parts are not listed yet
    const all = flat(ix).map((x) => x.v), ready = all.filter(isReady).length, seen = all.filter((v) => watchedAt(v.id)).length, total = ix.total || all.length;
    return `${ready === total ? `${total} videos` : `${ready} of ${total} videos ready`}, about 2 minutes each${seen ? ` · ${seen} watched` : ''}`;
  }
  const dots = (m) => `<span class="bv-dots" aria-hidden="true">${m.videos.map((v) => `<i class="${watchedAt(v.id) ? 'on' : ''}"></i>`).join('')}</span>`;
  const partNote = (m) => { const seen = m.videos.filter((v) => watchedAt(v.id)).length, n = m.videos.length; return seen === n ? 'Watched' : seen ? `${seen} of ${n} watched` : `${n} videos`; };

  function fill(box, body, ix) {
    ix.modules.forEach((m, i) => { m.no = i + 1; }); // the number a student sees is the place in the list (a part added later keeps its own n)
    box.querySelector('.bv-count').textContent = count(ix);
    const S = short(), ready = flat(ix).filter((x) => isReady(x.v)), all = Math.round(ready.reduce((t, x) => t + x.v.length, 0) / 60);
    const way = (k, name, text) => `<button type="button" data-way="${k}" aria-pressed="${(k === 'short') === S.on}"><b>${name}</b><small>${text}</small></button>`;
    const ways = S.n && S.n < ready.length ? `<div class="bv-way" role="group" aria-label="Which videos to show">${way('all', 'All videos', `${ready.length}, ${hours(all)}`)}${way('short', 'The short way', `the ${S.n} you must see, ${hours(S.min)}`)}</div>` : '';
    const cur = nextUp(ix);
    // a part with no video yet is only named at the end of the list
    const has = (m) => m.videos.some((v) => isReady(v)), coming = [...ix.modules.filter((m) => !has(m)), ...(ix.coming || [])];
    const parts = ix.modules.filter(has).map((m) => ({ ...m, videos: S.on ? m.videos.filter(onWay) : m.videos })).filter((m) => m.videos.length);
    body.innerHTML = ways + parts.map((m) => `<details class="bv-mod" data-m="${m.n}" ${m.n === cur?.m.n ? 'open' : ''}><summary><h3 id="bv-m${m.n}"><span>Part ${m.no}</span> ${esc(m.name)}</h3><span class="bv-mn">${dots(m)}<span class="bv-ms">${partNote(m)}</span></span></summary>
      <ol class="bv-list" aria-labelledby="bv-m${m.n}">${m.videos.map((v) => card(v)).join('')}</ol></details>`).join('')
      + (coming.length ? `<p class="small bv-coming">Still being made: ${coming.map((m) => `Part ${m.no ?? m.n}, ${esc(m.name)}`).join('; ')}.</p>` : '') + '<div class="bv-player" hidden></div>';
    body.querySelectorAll('.bv-card').forEach((b) => b.addEventListener('click', () => { const x = flat(ix).find((y) => y.v.id === b.dataset.v); open(box, ix, x.v, b, x.m); }));
    body.querySelectorAll('[data-way]').forEach((b) => b.addEventListener('click', () => { stop(box); setPrefs({ way: b.dataset.way }); fill(box, body, ix); body.querySelector(`[data-way=${b.dataset.way}]`).focus(); opts.onWay?.(); }));
    // a part that is closed takes its player with it: pause
    body.querySelectorAll('.bv-mod').forEach((d) => d.addEventListener('toggle', () => { const pl = box.querySelector('.bv-player'); if (!d.open && pl.dataset.m === d.dataset.m) { stop(box); pl.hidden = true; } else if (d.open && pl.dataset.m === d.dataset.m) pl.hidden = false; }));
  }

  const TICK = '<span class="bv-tick"><span aria-hidden="true">✓</span><span class="sr">Watched.</span></span>';
  function card(v) {
    const w = !!watchedAt(v.id), ready = isReady(v);
    return `<li><button type="button" class="bv-card ${ready ? 'ready' : 'soon'} ${w ? 'watched' : ''}" data-v="${esc(v.id)}">
      <span class="bv-thumb">${ready ? `<img src="${BASE + esc(v.dir)}/poster.jpg" alt="" loading="lazy" decoding="async" width="320" height="180">` : '<span class="bv-ph" aria-hidden="true">▶</span>'}
        <span class="bv-len ${ready ? '' : 'soon'}">${ready ? mmss(v.length) : 'Script'}</span>${w ? TICK : ''}</span>
      <span class="bv-type">${v.n}. ${esc(v.type)}${ready && !onShort() && must(v.id) ? '<i class="bv-must">Must see</i>' : ''}</span><b class="bv-title">${esc(v.title)}</b></button></li>`;
  }

  function stop(box) { const vid = box.querySelector('video'); if (vid) vid.pause(); }
  const btnOf = (box, id) => box.querySelector(`.bv-card[data-v="${CSS.escape(id)}"]`);

  // go on with the right video (the "Watch" step at the top of the page)
  async function resume(box, way = null) {
    const ix = await index().catch(() => null); if (!ix) { box.scrollIntoView({ block: 'start' }); return; }
    if (way && (way === 'short') !== onShort()) { setPrefs({ way }); fill(box, box.querySelector('.bv-body'), ix); }
    const x = nextUp(ix), b = x && btnOf(box, x.v.id); if (b) open(box, ix, x.v, b, x.m, { play: true });
  }

  // open one video by its id (a link such as course/airspace/#video-as-1-v2, or #video-as-1-v2@45 to start at second 45).
  // False when the list does not have it
  async function openId(box, id, from = null) {
    const ix = await index().catch(() => null), x = ix && flat(ix).find((y) => y.v.id === id); let b = x && btnOf(box, id);
    // a link to a video that is not on the short way: show all of them again
    if (x && !b && onShort()) { setPrefs({ way: 'all' }); fill(box, box.querySelector('.bv-body'), ix); b = btnOf(box, id); }
    if (!b) return false;
    open(box, ix, x.v, b, x.m, { from }); return true;
  }

  function toTop(pl) { pl.scrollIntoView({ block: 'start', behavior: reduce() ? 'auto' : 'smooth' }); }

  function open(box, ix, v, btn, mod, { play = false, from: at0 = null } = {}) {
    const pl = box.querySelector('.bv-player'), det = btn.closest('.bv-mod');
    stop(box);
    box.querySelectorAll('.bv-card').forEach((b) => b.classList.toggle('on', b === btn));
    // one part open at a time; the player goes right under the part the video belongs to
    pl.dataset.m = mod.n; det.open = true; box.querySelectorAll('.bv-mod').forEach((d) => { if (d !== det) d.open = false; });
    det.after(pl); pl.hidden = false;
    const try3d = `<a class="btn ghost bv-try" href="${esc(v.try || mod.try || cfg.tryOf?.(mod) || cfg.tryHref)}">${esc(cfg.tryText)}</a>`;
    if (!isReady(v)) {
      pl.innerHTML = `<div class="bv-vp bv-soon"><div class="bv-hd2"><h4 tabindex="-1">${v.n}. ${esc(v.title)}</h4><span class="small">Part ${mod.no}, ${esc(v.type)}</span></div>
        <div class="bv-script"><p class="small">The video is being made. Here is its script, so you can read it now.</p>${v.script.map((s) => `<div class="bv-shot"><span class="bv-k ${s.kind === 'SCENE' ? 'scene' : 'teach'}">${esc(s.chapter)}</span>${s.lines.map((l) => `<p>${esc(l)}</p>`).join('')}</div>`).join('')}</div>
        <div class="bv-bar">${try3d}</div></div>`;
      pl.querySelector('h4').focus({ preventScroll: true }); toTop(pl); return;
    }
    const src = BASE + v.dir + '/', sp = prefs().speed || 1;
    const all = flat(ix).filter((x) => isReady(x.v)), at = all.findIndex((x) => x.v.id === v.id), nx = all.slice(at + 1).find((x) => onWay(x.v)) || null;
    const from = !watchedAt(v.id) || posOf(v.id) < 0.9 * v.length ? posOf(v.id) : 0, resumeAt = at0 != null ? Math.max(0, Math.min(at0, v.length - 6)) : from > 3 && from < v.length - 6 ? from : 0;
    const nextBtn = (cls) => (nx ? `<button type="button" class="btn ${cls} bv-next"><span>Next video</span><small>${esc(nx.v.title)}</small></button>` : `<a class="btn ${cls} bv-next last" href="${esc(opts.study || cfg.tryHref)}"><span>Go to Study</span><small>${onShort() ? 'That was the last one of the short way' : 'That was the last video'}</small></a>`);
    pl.innerHTML = `<div class="bv-vp">
      <div class="bv-hd2"><h4 tabindex="-1">${v.n}. ${esc(v.title)}</h4><span class="small">Part ${mod.no}, ${esc(v.type)}. ${mmss(v.length)}</span></div>
      <div class="bv-stage"><video controls playsinline preload="none" poster="${src}poster.jpg" width="1920" height="1080">
        <source src="${v.url ? esc(v.url) : src + esc(v.mp4)}" type="video/mp4"><track kind="captions" src="${src + esc(v.vtt)}" srclang="en" label="English captions" default></video>
        <div class="bv-end" hidden><div><button type="button" class="btn ghost bv-again">Watch again</button>${nextBtn('go')}</div></div>
        <p class="bv-err" role="alert" hidden>This video could not load. Check your connection, then open it again. The transcript below has every word of it.</p></div>
      <div class="bv-marks" aria-hidden="true">${v.chapters.map((c) => `<i style="left:${(100 * c.at / v.length).toFixed(2)}%"></i>`).join('')}<b class="bv-prog"></b></div>
      <p class="bv-from" role="status" ${resumeAt ? '' : 'hidden'}>${at0 != null ? `Starts at ${mmss(resumeAt)}, at the place you searched for.` : `Going on at ${mmss(resumeAt)}, where you stopped.`} <button type="button" class="link-btn">Start from the beginning</button></p>
      <div class="bv-bar">
        <div class="bv-speed" role="group" aria-label="Playback speed">${SPEEDS.map((s) => `<button type="button" data-s="${s}" aria-pressed="${s === sp}">${s}x</button>`).join('')}</div>
        <button type="button" class="bv-cc" aria-pressed="true">Captions on</button>
        <span class="bv-go">${try3d}${nextBtn('')}</span>
      </div>
      <ol class="bv-ch" aria-label="Chapters">${v.chapters.map((c) => `<li><button type="button" data-t="${c.at}"><span class="t">${mmss(c.at)}</span> ${esc(c.title)}</button></li>`).join('')}</ol>
      <details class="bv-tx"><summary>Read the transcript</summary>${v.transcript.map((p) => `<p>${esc(p)}</p>`).join('')}</details>
    </div>`;
    const vid = pl.querySelector('video'), prog = pl.querySelector('.bv-prog'), end = pl.querySelector('.bv-end'), fromP = pl.querySelector('.bv-from');
    const s0 = load(); s0.last = v.id; save(s0);
    const speed = (s) => { vid.playbackRate = s; pl.querySelectorAll('.bv-speed button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.s === s))); setPrefs({ speed: s }); };
    let placed = !resumeAt;
    vid.addEventListener('loadedmetadata', () => { speed(prefs().speed || 1); if (!placed) { placed = true; vid.currentTime = resumeAt; } const tr = vid.textTracks[0]; if (tr) tr.mode = pl.querySelector('.bv-cc').getAttribute('aria-pressed') === 'true' ? 'showing' : 'hidden'; });
    vid.addEventListener('play', () => { vid.playbackRate = prefs().speed || 1; end.hidden = true; });
    vid.querySelector('source').addEventListener('error', () => { pl.querySelector('.bv-err').hidden = false; });
    pl.querySelectorAll('.bv-speed button').forEach((b) => b.addEventListener('click', () => speed(+b.dataset.s)));
    pl.querySelector('.bv-cc').addEventListener('click', (e) => {
      const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', String(on)); e.currentTarget.textContent = on ? 'Captions on' : 'Captions off';
      const tr = vid.textTracks[0]; if (tr) tr.mode = on ? 'showing' : 'hidden';
    });
    const seek = (t) => { placed = true; fromP.hidden = true; end.hidden = true; if (vid.readyState >= 1) vid.currentTime = t; else vid.addEventListener('loadedmetadata', () => { vid.currentTime = t; }, { once: true }); vid.play().catch(() => {}); };
    fromP.querySelector('button').addEventListener('click', () => { setPos(v.id, 0); seek(0); });
    pl.querySelectorAll('.bv-ch button').forEach((b) => b.addEventListener('click', () => seek(+b.dataset.t)));
    pl.querySelector('.bv-again').addEventListener('click', () => seek(0));
    pl.querySelectorAll('button.bv-next').forEach((b) => b.addEventListener('click', () => { const nb = btnOf(box, nx.v.id); if (nb) open(box, ix, nx.v, nb, nx.m, { play: true }); }));
    // watched: 90% of the way through, or the end
    let marked = !!watchedAt(v.id), saidAt = 0;
    const mark = () => {
      marked = true; setWatched(v.id);
      if (!btn.classList.contains('watched')) { btn.classList.add('watched'); btn.querySelector('.bv-thumb').insertAdjacentHTML('beforeend', TICK); }
      box.querySelector('.bv-count').textContent = count(ix);
      det.querySelector('.bv-dots').outerHTML = dots(mod); det.querySelector('.bv-ms').textContent = partNote(mod);
      opts.onWatched?.(v.id);
    };
    // the place is saved every few seconds, on a pause and when the page is left
    const keep = () => { const t = vid.currentTime; if (!placed || !t) return; setPos(v.id, t < (vid.duration || v.length) - 3 ? t : 0); };
    vid.addEventListener('timeupdate', () => {
      const d = vid.duration || v.length; prog.style.width = `${(100 * vid.currentTime / d).toFixed(2)}%`;
      let ci = 0; v.chapters.forEach((c, i) => { if (vid.currentTime >= c.at - 0.05) ci = i; });
      pl.querySelectorAll('.bv-ch li').forEach((li, i) => li.classList.toggle('now', i === ci));
      if (Math.abs(vid.currentTime - saidAt) > 4) { saidAt = vid.currentTime; keep(); }
      if (!marked && vid.currentTime >= 0.9 * d) mark();
    });
    vid.addEventListener('pause', keep);
    vid.addEventListener('ended', () => {
      if (!marked) mark(); setPos(v.id, 0); fromP.hidden = true;
      const fs = document.fullscreenElement; if (fs === vid) document.exitFullscreen?.().catch(() => {});
      end.hidden = false; if (!fs && (document.activeElement === vid || document.activeElement === document.body)) end.querySelector('.bv-next').focus({ preventScroll: true });
    });
    pl.querySelector('h4').focus({ preventScroll: true });
    toTop(pl);
    if (play) vid.play().catch(() => {});
  }
  addEventListener('pagehide', () => { document.querySelectorAll('.bv-player video').forEach((x) => x.pause()); });

  return { mount, resume, openId, short, get index() { return IX; } };
 }
  const sec = (id, name, tryHref, tryText = 'Try it in Study', more = {}) => player({ id, base: `content/${more.folder || id}/videos/`, key: `aviation-academy-${id}-videos-v1`, name, tryHref, tryText, ...more });
  window.AABecomingVideos = sec('becoming', 'Section 1', 'becoming/#study');
  window.AABasicsVideos = sec('basics', 'Airplane Basics', 'basics/', 'Try it on the 3D Cessna');
  window.AAFlightVideos = sec('flight', 'How Airplanes Fly', 'aero/');
  window.AASystemsVideos = sec('systems', 'The systems section', 'systems/#study', 'Try it on the 3D Cessna');
  window.AAPerformanceVideos = sec('performance', 'The performance section', 'performance/#study');
  window.AAWeatherVideos = sec('weather', 'The weather section', 'weather/#study');
  window.AAAirportsVideos = sec('airports', 'The airports and radio section', 'airports/#study');
  window.AAAirspaceVideos = sec('airspace', 'The airspace section', 'airspace/#study');
  window.AANavigationVideos = sec('navigation', 'The charts and navigation section', 'navigation/#study');
  window.AAJudgmentVideos = sec('judgment', 'The pilot judgment section', 'flight/?start=study');
  window.AAManeuversVideos = sec('maneuvers', 'The section with the flying exercises', 'maneuvers/#study');
  window.AAPlanningVideos = sec('planning', 'The planning section', 'planning/#/1', 'Try it in Study', { folder: 'flight-planning', planStore: 'aviation-academy-planning-v1', tryOf: (m) => `planning/#/${m.n}` });
})();
