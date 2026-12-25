// The module videos (content/flight-planning/videos/): a strip of five short videos on each step's first page, and
// the player. Nothing loads until the strip is on screen: the list (index.json) is fetched once, the posters load
// lazily, and a video file is only requested when the student presses play.
//
// The player: the poster, captions on by default (WebVTT), the full transcript below, speeds 1x / 1.25x / 1.5x,
// chapter marks from the shot list (a row of marks under the picture and a chapter list), "Skip to the interactive",
// and the watched state saved with the student's progress (store key aviation-academy-planning-v1, videos).
// Until a video's file exists, a styled placeholder shows its script (or, before the script is written, what the
// video will cover), so every step still works. The capstones, the checkride, the kneeboard and the logbook have no
// videos: the strip is only mounted on the ten steps.
import { esc } from './ui.js';
import * as store from './store.js';

const BASE = '../content/flight-planning/videos/';
let indexP = null;
const index = () => (indexP ||= fetch(BASE + 'index.json').then((r) => { if (!r.ok) throw new Error('index ' + r.status); return r.json(); }));
// round the whole length first: 119.9 s is 2:00, not 1:60
const mmss = (s) => { const t = Math.round(Math.max(0, s)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const SPEEDS = [1, 1.25, 1.5];

/** Put the strip on a step page (once per render; the step may redraw its own HTML, so this is called again after) */
export function mount(view, n) {
  const page = view.querySelector('.page');
  if (!page) return;
  const have = page.querySelector('.vids');
  // only on the step's first page: no sub-route, or the sub-route of its first tab
  const sub = (location.hash.match(/^#\/\d+\/([\w-]+)/) || [])[1];
  if (sub) { const first = page.querySelector('nav.tabs a'); if (!first || !first.getAttribute('href')?.endsWith('/' + sub)) { if (have) { stop(have); have.hidden = true; } return; } }
  if (have) { have.hidden = false; return; }
  const box = document.createElement('section');
  box.className = 'vids'; box.setAttribute('aria-labelledby', `vids-h-${n}`);
  box.innerHTML = `<div class="vids-hd"><h3 id="vids-h-${n}">Videos for this step</h3><span class="small vids-sub">Five short videos, about 2 minutes each. Pending CFI review.</span>
    <button type="button" class="vids-fold" aria-expanded="${store.videoPrefs().folded ? 'false' : 'true'}">${store.videoPrefs().folded ? 'Show' : 'Hide'}</button></div>
    <div class="vids-body" ${store.videoPrefs().folded ? 'hidden' : ''}><ol class="vlist" aria-label="Videos"><li class="vload small">Loading the video list…</li></ol><div class="vplayer" hidden></div></div>`;
  // Step 4 on a narrow screen: under its title, not above it (there the title stands inside the side column)
  const side = matchMedia('(max-width:900px)').matches && page.querySelector('.rside > p.lede');
  const anchor = side || page.querySelector(':scope > nav.tabs') || page.querySelector(':scope > p.lede') || page.querySelector(':scope > h2.step');
  if (anchor) anchor.after(box); else page.prepend(box);
  box.querySelector('.vids-fold').addEventListener('click', (e) => {
    const body = box.querySelector('.vids-body'), open = body.hidden; body.hidden = !open; e.currentTarget.setAttribute('aria-expanded', String(open)); e.currentTarget.textContent = open ? 'Hide' : 'Show';
    store.setVideoPrefs({ folded: !open }); if (!open) stop(box);
  });
  index().then((ix) => fill(box, ix, n)).catch(() => { box.querySelector('.vlist').innerHTML = '<li class="small">The video list could not load. The step works the same without it.</li>'; });
}

function fill(box, ix, n) {
  const mod = ix.modules.find((m) => m.n === n); if (!mod) { box.remove(); return; }
  const list = box.querySelector('.vlist');
  list.innerHTML = mod.videos.map((v) => {
    const w = !!store.video(v.id).watched, ready = v.status === 'ready';
    return `<li><button type="button" class="vcard ${ready ? 'ready' : 'soon'} ${w ? 'watched' : ''}" data-v="${esc(v.id)}" aria-label="Video ${v.n}, ${esc(v.type)}: ${esc(v.title)}. ${ready ? mmss(v.length) + (w ? ', watched' : '') : v.status === 'scripted' ? 'Script only for now' : 'Coming later'}">
      <span class="vthumb">${ready ? `<img src="${BASE + esc(v.dir)}/poster.jpg" alt="" loading="lazy" decoding="async" width="320" height="180">` : '<span class="vph" aria-hidden="true">▶</span>'}
        ${ready ? `<span class="vlen">${mmss(v.length)}</span>` : `<span class="vlen soon">${v.status === 'scripted' ? 'Script' : 'Soon'}</span>`}${w ? '<span class="vtick" aria-hidden="true">✓</span>' : ''}</span>
      <span class="vtype">${v.n}. ${esc(v.type)}</span><b class="vtitle">${esc(v.title)}</b></button></li>`;
  }).join('');
  list.querySelectorAll('.vcard').forEach((b) => b.addEventListener('click', () => open(box, mod, mod.videos.find((v) => v.id === b.dataset.v), b)));
}

function stop(box) { const vid = box.querySelector('video'); if (vid) vid.pause(); }

function open(box, mod, v, btn) {
  const pl = box.querySelector('.vplayer');
  stop(box);
  box.querySelectorAll('.vcard').forEach((b) => b.classList.toggle('on', b === btn));
  pl.hidden = false;
  if (v.status !== 'ready') { pl.innerHTML = placeholder(v); wireSkip(pl, box); pl.querySelector('h4')?.focus({ preventScroll: true }); pl.scrollIntoView({ block: 'nearest', behavior: reduce() ? 'auto' : 'smooth' }); return; }
  const src = BASE + v.dir + '/';
  pl.innerHTML = `<div class="vp">
    <div class="vp-hd"><h4 tabindex="-1">${v.n}. ${esc(v.type)}: ${esc(v.title)}</h4><span class="small">${mmss(v.length)} · ${esc(v.id)} · Pending CFI review</span></div>
    <div class="vp-stage"><video controls playsinline preload="none" poster="${src}poster.jpg" width="1920" height="1080">
      <source src="${v.url ? esc(v.url) : src + esc(v.mp4)}" type="video/mp4"><track kind="captions" src="${src + esc(v.vtt)}" srclang="en" label="English captions" default></video></div>
    <div class="vp-marks" aria-hidden="true">${v.chapters.map((c) => `<i style="left:${(100 * c.at / v.length).toFixed(2)}%"></i>`).join('')}<b class="vp-prog"></b></div>
    <div class="vp-bar">
      <div class="vp-speed" role="group" aria-label="Playback speed">${SPEEDS.map((s) => `<button type="button" data-s="${s}" aria-pressed="${s === (store.videoPrefs().speed || 1)}">${s}x</button>`).join('')}</div>
      <button type="button" class="vp-cc" aria-pressed="true">Captions on</button>
      <button type="button" class="btn vp-skip">Skip to the interactive ›</button>
    </div>
    <ol class="vp-ch" aria-label="Chapters">${v.chapters.map((c) => `<li><button type="button" data-t="${c.at}"><span class="t">${mmss(c.at)}</span> ${esc(c.title)}</button></li>`).join('')}</ol>
    <details class="vp-tx" open><summary>Transcript</summary>${v.transcript.map((p) => `<p>${esc(p)}</p>`).join('')}</details>
  </div>`;
  const vid = pl.querySelector('video'), prog = pl.querySelector('.vp-prog');
  const speed = (s) => { vid.playbackRate = s; pl.querySelectorAll('.vp-speed button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.s === s))); store.setVideoPrefs({ speed: s }); };
  vid.addEventListener('loadedmetadata', () => { speed(store.videoPrefs().speed || 1); const tr = vid.textTracks[0]; if (tr) tr.mode = pl.querySelector('.vp-cc').getAttribute('aria-pressed') === 'true' ? 'showing' : 'hidden'; });
  vid.addEventListener('play', () => { vid.playbackRate = store.videoPrefs().speed || 1; });
  pl.querySelectorAll('.vp-speed button').forEach((b) => b.addEventListener('click', () => speed(+b.dataset.s)));
  pl.querySelector('.vp-cc').addEventListener('click', (e) => {
    const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', String(on)); e.currentTarget.textContent = on ? 'Captions on' : 'Captions off';
    const tr = vid.textTracks[0]; if (tr) tr.mode = on ? 'showing' : 'hidden';
  });
  pl.querySelectorAll('.vp-ch button').forEach((b) => b.addEventListener('click', () => { vid.currentTime = +b.dataset.t; vid.play().catch(() => {}); }));
  // watched: 90% of the way through, or the end
  let marked = !!store.video(v.id).watched;
  vid.addEventListener('timeupdate', () => {
    const d = vid.duration || v.length; prog.style.width = `${(100 * vid.currentTime / d).toFixed(2)}%`;
    let ci = 0; v.chapters.forEach((c, i) => { if (vid.currentTime >= c.at - 0.05) ci = i; });
    pl.querySelectorAll('.vp-ch li').forEach((li, i) => li.classList.toggle('now', i === ci));
    if (!marked && vid.currentTime >= 0.9 * d) { marked = true; watched(box, v); }
  });
  vid.addEventListener('ended', () => { if (!marked) { marked = true; watched(box, v); } });
  wireSkip(pl, box);
  pl.querySelector('h4').focus({ preventScroll: true });
  pl.scrollIntoView({ block: 'nearest', behavior: reduce() ? 'auto' : 'smooth' });
}

function watched(box, v) {
  store.setVideo(v.id, { watched: Date.now() });
  const b = box.querySelector(`.vcard[data-v="${v.id}"]`); if (!b) return;
  b.classList.add('watched'); if (!b.querySelector('.vtick')) b.querySelector('.vthumb').insertAdjacentHTML('beforeend', '<span class="vtick" aria-hidden="true">✓</span>');
  b.setAttribute('aria-label', b.getAttribute('aria-label').replace(/(, watched)?$/, ', watched'));
}

// "Skip to the interactive": stop the video and go to the step's first lesson after the strip
function wireSkip(pl, box) {
  pl.querySelector('.vp-skip')?.addEventListener('click', () => {
    stop(box);
    let el = box.nextElementSibling; while (el && !el.matches('section, form, .card, div#part')) el = el.nextElementSibling;
    el = el || box.parentElement.querySelector('.lesson');
    if (!el) return;
    el.scrollIntoView({ block: 'start', behavior: reduce() ? 'auto' : 'smooth' });
    const f = el.querySelector('h3, h4, [tabindex]') || el; if (!f.hasAttribute('tabindex')) f.tabIndex = -1; f.focus({ preventScroll: true });
  });
}

function placeholder(v) {
  const body = v.status === 'scripted'
    ? `<p class="small">The video is being made. Here is its script, so you can read it now.</p>${v.script.map((s) => `<div class="vs-shot"><span class="vs-k ${s.kind === 'SCENE' ? 'scene' : 'teach'}">${esc(s.chapter)}</span>${s.lines.map((l) => `<p>${esc(l)}</p>`).join('')}</div>`).join('')}`
    : `<p class="small">This video comes in a later build stage. What it will cover:</p><p>${esc(v.about || '')}</p>`;
  return `<div class="vp vp-soon"><div class="vp-hd"><h4 tabindex="-1">${v.n}. ${esc(v.type)}: ${esc(v.title)}</h4><span class="small">${esc(v.id)} · Pending CFI review</span></div>
    <div class="vs-card">${body}</div>
    <div class="vp-bar"><button type="button" class="btn vp-skip">Skip to the interactive ›</button></div></div>`;
}
