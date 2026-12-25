/* Aviation Academy: the self-paced course: outline, home page, and Section 1.
   Facts here were checked against FAA sources on 2026-12-02 (see SOURCES at the bottom of SECTION 1).
   Progress lives in this browser only. */
window.AACourse = (() => {
  'use strict';
  const KEY = 'aviation-academy-course-v1';
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Animations only run on attached elements; a view still being built animates on the next frame.
  const animate = (el, frames, opts) => {
    if (!el || reduced() || !el.animate) return;
    const run = () => el.isConnected && el.animate(frames, { duration: 260, easing: 'cubic-bezier(.2,.7,.2,1)', ...opts });
    if (el.isConnected) run(); else requestAnimationFrame(run);
  };

  // ---------- progress ----------
  let P = {};
  try { P = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { P = {}; }
  const s1 = () => (P.s1 ||= { part: 0, scen: {}, scenAt: 0, seen: [], tf: {}, sorted: {}, check: {}, words: {}, done: false });
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} };

  // ---------- the course outline ----------
  // Each section keeps a stable id, so its saved progress and its links follow it whenever the order changes. The number a
  // student sees is only its place in this list (December 5, 2026 order).
  const SECTIONS = [
    { id: 'becoming', title: 'Becoming a private pilot', about: 'What the certificate lets you do, and the path from first lesson to checkride.', built: true },
    { id: 'basics', title: 'Airplane basics', about: 'The parts of the airplane and what each control moves.', built: true },
    { id: 'flight', title: 'How airplanes fly', about: 'The four forces, the controls, angle of attack, drag, turns, stalls, flaps, ground effect and wake turbulence.', built: true },
    { id: 'systems', title: 'Aircraft systems and manuals', about: 'Engine, fuel, electrical, instruments, and the pilot’s operating handbook.', built: true },
    { id: 'performance', title: 'Weight, balance, and performance', about: 'Loading the airplane and reading takeoff and landing charts.', built: true },
    { id: 'weather', title: 'Weather and weather reports', about: 'How weather works, and how to read reports and forecasts.', built: true },
    { id: 'airports', title: 'Airports and radio communication', about: 'Signs, markings, traffic patterns, and what to say on the radio.', built: true },
    { id: 'airspace', title: 'Airspace and the rules of the air', about: 'Airspace classes, weather minimums, special use airspace, and the rules that come with them.', built: true },
    { id: 'navigation', title: 'Charts and navigation', about: 'Reading the sectional chart and finding your way.', built: true },
    { id: 'judgment', title: 'Pilot judgment and risk', about: 'How pilots make go/no-go decisions and spot risk early.', built: true },
    { id: 'planning', title: 'Planning a complete flight', about: 'Putting it all together for a cross-country trip.', built: true },
  ].map((s, i) => ({ ...s, n: i + 1 }));
  const byId = (id) => SECTIONS.find((s) => s.id === id);
  const num = (id) => byId(id).n;
  // "#/course/3" or "#/course/flight": the number is the place in today's order, the id never changes
  // every section page has an address of its own, course/<id>/ (made by scripts/build-pages.mjs), so a link to it can be
  // shared with its own title and picture; the old #/course/3 links are sent on to it (assets/site.js)
  const secHref = (id) => `course/${id}/`;
  const resolve = (key) => (/^\d+$/.test(String(key)) ? SECTIONS.find((s) => s.n === Number(key)) : byId(String(key))) || null;

  function s1Progress() {
    const st = s1();
    const parts = [
      SCENARIOS.every(x => st.scen[x.id]),
      st.seen.length >= 3 && TF.every(x => st.tf[x.id] != null),
      CARDS.every(c => st.sorted[c.id]),
      CHECK.every(q => st.check[q.id]),
    ];
    return { parts, count: parts.filter(Boolean).length, done: st.done, started: !!(Object.keys(st.scen).length || st.part) };
  }

  // the best score in Section 1's five questions; a student who did them before scores were kept has the answers saved
  function s1Best() {
    const st = s1(), all = CHECK.every((q) => st.check[q.id]), now = all ? CHECK.filter((q) => st.check[q.id] === q.answer).length : null;
    if (st.best == null && now == null) return null;
    return Math.max(st.best ?? 0, now ?? 0);
  }

  // developer mode (Settings): every section opens, built or not, without finishing the ones before it
  const isDev = () => { try { return localStorage.getItem('aa-dev') === '1'; } catch { return false; } };

  // ---------- where the student is ----------
  // Every section has the same three steps: 1 Watch (its videos), 2 Study, 3 Test. A section is finished when its test is
  // passed with 70 percent or more, the FAA's own pass mark for the knowledge test. Every number comes from the section's
  // own saved progress in this browser, and nothing here ever erases or lowers it.
  const PASS = 0.7;
  const read = (key) => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } };
  const VIDEOS = window.AA_VIDEO_COUNTS || {};
  function watchOf(id) {
    const total = VIDEOS[id] || 0; if (!total) return { seen: 0, total: 0 };
    if (id === 'planning') { const v = Object.values(planningProgress().videos || {}).filter(Boolean); return { seen: Math.min(v.filter((x) => x.watched).length, total), total, begun: v.length > 0 || !!read('aviation-academy-planning-videos-v1').last }; }
    const v = read(`aviation-academy-${id}-videos-v1`);
    return { seen: Math.min(Object.keys(v.watched || {}).length, total), total, begun: !!v.last };
  }
  // Study: how many of its parts are done. part: what one of them is called
  function studyOf(id) {
    const f = PROGRESS[id]?.(); let d = 0, n = 1, what = 'parts';
    if (id === 'becoming') { d = s1Progress().parts.slice(0, 3).filter(Boolean).length; n = 3; }
    else if (id === 'basics') { d = (f.studied || []).length; n = BASICS_PARTS; }
    else if (id === 'flight') { d = Object.keys(f.studied || {}).length; n = FLIGHT_LESSONS; what = 'lessons'; }
    else if (id === 'systems') { d = systemsDone(f); n = SYSTEMS_LESSONS; what = 'lessons'; }
    else if (id === 'performance') { d = stepsDone(f); n = PERFORMANCE_STEPS; what = 'steps'; }
    else if (id === 'weather') { d = stepsDone(f); n = WEATHER_STEPS; what = 'steps'; }
    else if (id === 'airports') { d = stepsDone(f); n = AIRPORTS_PARTS; }
    else if (id === 'airspace') { d = Object.values(f.study || {}).filter((x) => x && x.own).length; n = AIRSPACE_PARTS; }
    else if (id === 'navigation') { d = Object.values(f.study || {}).filter((x) => x && x.fin).length; n = NAV_PARTS; }
    else if (id === 'judgment') { d = Object.values(read('aviation-academy-pjr-v3').cards || {}).filter((x) => x && x.done).length; n = JUDGMENT_CARDS; what = 'cards'; }
    else if (id === 'planning') { d = Object.values(f.scenarios?.['practice-tqe-sux']?.steps || {}).filter((x) => x && x.done).length; n = PLAN_STEPS; what = 'steps'; }
    return { d: Math.min(d, n), n, what };
  }
  // Test: the best score so far. from: the shortest test that counts (a test stopped early never finishes a section)
  function testOf(id) {
    const f = PROGRESS[id]?.();
    const score = (right, of, from = 1) => { const full = of >= from; return { taken: true, full, pct: right / of, pass: full && right / of >= PASS, best: `${right} of ${of}`, need: Math.ceil(of * PASS - 1e-9), of }; };
    const none = { taken: false, pass: false };
    if (id === 'becoming') { const b = s1Best(); return b == null ? none : score(b, CHECK.length); }
    if (id === 'basics') return f.best ? score(f.best.right, f.best.of, BASICS_PARTS) : none;
    if (id === 'flight') return f.best ? score(f.best.right, f.best.of, 12) : none;
    if (id === 'systems') return f.best ? score(f.best.right, f.best.of, 16) : none;
    if (id === 'performance') return f.best?.full != null ? score(Math.round(f.best.full * 50), 50) : none;
    if (id === 'weather') return f.best != null ? score(Math.round(f.best * 50), 50) : none;
    if (id === 'airports') return f.testBest != null ? score(f.testBest, 50) : none;
    if (id === 'airspace') return f.testBest != null ? score(f.testBest, AIRSPACE_QS) : none;
    if (id === 'navigation') return f.testBest != null ? score(f.testBest, NAV_QS) : none;
    if (id === 'judgment') return f.testBest ? score(f.testBest.right, f.testBest.of) : none;
    if (id === 'planning') {
      // Section 11's test is its four capstones: each one needs 70 percent
      const caps = Object.values(f.caps || {}).filter((x) => x && x.best), ok = caps.filter((x) => x.best.score / x.best.total >= PASS).length;
      return caps.length ? { taken: true, full: caps.length === PLAN_CAPS, pass: ok === PLAN_CAPS, best: `${ok} of ${PLAN_CAPS} capstones passed`, caps: caps.length, ok, need: PLAN_CAPS, of: PLAN_CAPS } : none;
    }
    return none;
  }
  // has a test been started and not handed in yet? how far it is
  function testOpen(id) {
    const f = PROGRESS[id]?.() || {}, n = (o) => Object.keys(o || {}).length;
    if (id === 'basics') return f.run && f.run.done > 0 && f.run.done < BASICS_PARTS ? [f.run.done, BASICS_PARTS] : null;
    if (id === 'performance') return f.run && f.run.kind === 'full' ? [f.run.i, f.run.ids.length] : null;
    if (id === 'weather') return f.run ? [n(f.run.ans), f.run.order.length] : null;
    if (id === 'airports') return f.test && !f.test.done ? [n(f.test.res), 50] : null;
    if (id === 'airspace') return f.test && !f.test.done ? [n(f.test.answers), AIRSPACE_QS] : null;
    if (id === 'navigation') return f.test && !f.test.done ? [n(f.test.answers), NAV_QS] : null;
    if (id === 'judgment') return f.exam && !f.exam.done ? [n(f.exam.result), f.exam.ids.length] : null;
    return null;
  }
  // the whole of it for one section
  function placeOf(s) {
    const watch = watchOf(s.id), study = studyOf(s.id), test = testOf(s.id), open = testOpen(s.id);
    // Section 10 also has its bank of practice questions, answered outside the test
    const practice = s.id === 'judgment' ? Object.keys(PROGRESS.judgment()?.answers || {}).length : 0;
    const started = watch.seen > 0 || study.d > 0 || test.taken || !!(open && open[0]) || practice > 0;
    // the step to do now: the first one that is not finished
    const now = test.pass ? null : watch.total && watch.seen < watch.total && !study.d && !test.taken ? 'watch' : study.d < study.n && !test.taken ? 'study' : 'test';
    return { watch, study, test, open, practice, started, done: test.pass, now };
  }
  const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
  // one line in words: for the outline, the cards and the front page
  function lineOf(s, p = placeOf(s)) {
    if (p.done) return s.id === 'planning' ? 'Complete: all four capstones passed' : `Complete: best test ${p.test.best}`;
    if (p.test.taken) return s.id === 'planning' ? `${p.test.best}. Each needs 70%` : !p.test.full ? `Short test: ${p.test.best}. Take the full one` : `Best test ${p.test.best}. You need ${p.test.need}. Try again`;
    if (p.open && p.open[0]) return `Test paused after ${p.open[0]} of ${p.open[1]} questions`;
    const bits = []; if (p.watch.seen) bits.push(`${p.watch.seen} of ${p.watch.total} videos`); if (p.study.d) bits.push(`${p.study.d} of ${p.study.n} Study ${p.study.what}`);
    if (p.practice) bits.push(plural(p.practice, 'practice question'));
    return bits.join(', ');
  }
  const statusOf = (s) => lineOf(s) || (s.id === 'becoming' ? 'Start here' : '');
  const finished = (s) => s.built && placeOf(s).done;
  const pct = (a, b) => (b ? Math.round((100 * Math.min(a, b)) / b) : 0);
  // three small bars, one for each step
  const barsHTML = (p) => `<i class="sc-bars" aria-hidden="true">${[[p.watch.seen, p.watch.total], [p.study.d, p.study.n], [p.test.pass ? 1 : 0, 1]].filter((x) => x[1]).map(([a, b]) => `<i><i style="width:${pct(a, b)}%"></i></i>`).join('')}</i>`;
  function outlineHTML({ compact = false } = {}) {
    return `<ol class="outline${compact ? ' compact' : ''}">${SECTIONS.map(s => {
      const open = s.built || isDev(), fin = finished(s);
      const inner = `<span class="wp">${s.n}</span><span class="ot"><b>${esc(s.title)}</b>${compact ? '' : `<span class="oa">${esc(s.about)}</span>`}</span><span class="os">${s.built ? esc(statusOf(s)) : 'Coming later'}</span>`;
      return `<li class="${open ? 'open' : 'later'}${fin ? ' done' : ''}">${open ? `<a href="${secHref(s.id)}">${inner}</a>` : `<div aria-disabled="true">${inner}</div>`}</li>`;
    }).join('')}</ol>`;
  }
  // the next step: the first open section, in course order, that is not finished yet
  function nextStep() {
    const places = SECTIONS.filter((s) => s.built).map((s) => ({ s, p: placeOf(s) }));
    return { any: places.some((x) => x.p.started), next: places.find((x) => !x.p.done) || null, done: places.filter((x) => x.p.done).map((x) => x.s) };
  }
  // ---------- home ----------
  // The opening screen: the course's Cessna 172S flying over a small round world that turns under it, with the headline in
  // the sky behind the airplane. A still picture first (assets/home/stage-*.webp), then the same scene live in 3D
  // (assets/home3d.js) when the screen can show it; on a phone, a button turns it into 3D. Under it: where the student is,
  // and the views of the airplane. Then the eleven sections, each on its own color with a picture made from the course's
  // own 3D models (walkaround/capture-home.cjs), the Section 5 preview, and the two flying pages.
  const SEC_PIC = { becoming: 'The Cessna lined up on a runway in the early sun, beside an orange windsock', basics: 'The Cessna parked on a small round world, its ailerons, elevator and rudder in orange and deflected', flight: 'The Cessna flying over a small round world, with arrows for lift, weight, thrust and drag',
    systems: 'The Cessna parked with its top cowling off, showing the engine', performance: 'The Cessna balanced on a wedge under its center of gravity, two bags beside it', weather: 'A small Cessna beside a towering cumulus cloud over farmland',
    airports: 'The course’s towered airport on a small round world, radio rings spreading from the tower to a Cessna holding short', airspace: 'Rings of controlled airspace stacked over an airport, with a Cessna beneath the outer shelf', navigation: 'An orange course line over farmland, with a barn, a silo and a water tower as checkpoints',
    judgment: 'The Cessna on the ramp with a thunderstorm building behind it', planning: 'A dashed route between two airports, with checkpoints along the way', explore: 'The Cessna parked with the pilot’s door open', test: 'The Cessna on short final for runway 36, flaps down' };
  // each section's own color: the sky behind its picture, and the ink that reads on it
  const SEC_SKY = { becoming: '#FFC46B', basics: '#8CCBF2', flight: '#DCEEF8', systems: '#39454F', performance: '#FF8244', weather: '#5AA5E3', airports: '#FFD84D', airspace: '#12407A', navigation: '#F4E3A6', judgment: '#B7C2CB', planning: '#8CCBF2', explore: '#8CCBF2', test: '#FF8A4C' };
  const DARK_SKY = new Set(['systems', 'airspace']);
  const skyOf = (id) => `class="on-sky${DARK_SKY.has(id) ? ' dark-sky' : ''}" style="--sky:${SEC_SKY[id] || '#8CCBF2'}"`;
  const picHTML = (id, sizes, extra = '') => `<img src="assets/home/sec-${id}-s.webp" srcset="assets/home/sec-${id}-s.webp 560w, assets/home/sec-${id}.webp 1120w, assets/home/sec-${id}-l.webp 1600w" sizes="${sizes}" width="1120" height="700" decoding="async" ${extra}>`;
  // a section page's title block: the section's own color across the page, with its picture
  function secTop(id) {
    const s = byId(id), p = s.built ? placeOf(s) : null, fin = !!p?.done, st = !s.built ? 'Coming later' : fin ? 'Complete' : '';
    return `<header class="sec-top${s.built ? '' : ' is-later-top'}"><div ${skyOf(id)}><div class="st-text"><div class="crumbs"><a href="#/">Course</a> <span>Section ${s.n} of ${SECTIONS.length}</span>${st ? `<span class="sec-st${fin ? ' done' : ''}">${esc(st)}</span>` : ''}</div>
      <h1>${esc(s.title)}</h1><p class="sec-about">${esc(s.about)}</p></div><figure class="ck-cover"><picture><source media="(min-width: 1100px)" srcset="assets/home/sec-${id}-w.webp">${picHTML(id, '100vw', `alt="${esc(SEC_PIC[id] || '')}" fetchpriority="high"`)}</picture></figure></div></header>`;
  }
  // the views of the airplane on the opening screen (the camera and the pose are set in walkaround/src/home/stage.js)
  const VIEWS = [
    { id: 'home', name: 'In flight' },
    { id: 'controls', name: 'Controls', say: 'Ailerons, elevator and rudder, moving the way the controls move them.' },
    { id: 'flaps', name: 'Flaps', say: 'Flaps down 30°: more lift and more drag, for a slower, steeper approach.' },
    { id: 'engine', name: 'Engine', say: 'The top cowling is off. The 172S has a 180-horsepower Lycoming IO-360.' },
    { id: 'night', name: 'At night', say: 'Position lights, beacon, strobes and landing light on.' },
  ];
  function secCardsHTML() {
    return `<ol class="outline sec-grid">${SECTIONS.map((s, i) => {
      const open = s.built || isDev(), p = s.built ? placeOf(s) : null, fin = !!p?.done, on = p && p.started && !fin, big = i < 2;
      const inner = `<span class="sc-body"><span class="ot"><span class="wp">${s.n}</span><b>${esc(s.title)}</b></span><span class="oa">${esc(s.about)}</span>${!open ? '<span class="os">Coming later</span>' : fin ? `<span class="os">${esc(lineOf(s, p))}</span>` : on ? `<span class="os on">${barsHTML(p)}<span>${esc(lineOf(s, p))}</span></span>` : ''}</span>
          <span class="sc-pic">${picHTML(s.id, big ? '(min-width: 1000px) 48vw, 94vw' : '(min-width: 1000px) 32vw, (min-width: 640px) 47vw, 94vw', `alt="${esc(SEC_PIC[s.id] || '')}" loading="${i < 2 ? 'eager' : 'lazy'}"`)}</span>`;
      return `<li class="sec-card ${open ? 'open' : 'later'}${fin ? ' done' : ''}" data-sec="${s.id}">${open ? `<a href="${secHref(s.id)}" ${skyOf(s.id)}>${inner}</a>` : `<div aria-disabled="true" ${skyOf(s.id)}>${inner}</div>`}</li>`;
    }).join('')}</ol>`;
  }
  // the next step: Section 1 for a new student, then the first section (in order) that is not finished
  function startHTML(ns) {
    if (!ns.any) return `<div class="start-card"><p class="start-desc">Ground school for the FAA private pilot knowledge test, taught on one 3D Cessna 172 and checked against FAA sources.</p>
          <div class="start-act"><a class="btn go start-btn" href="${secHref('becoming')}">Start section 1</a><span class="start-note"><b>Becoming a private pilot</b> Start here. No experience needed.</span></div></div>`;
    if (!ns.next) return `<div class="start-card course-done"><div class="start-next"><b class="start-h">You have finished the whole course</b><p class="start-desc">All ${SECTIONS.length} sections, each test passed with 70 percent or more. Next, a flight instructor has to check you and sign you off for the FAA test.</p></div>
          <div class="start-act"><a class="btn go start-btn" href="test-yourself/">Fly in Test Yourself</a><span class="start-note"><b>${ns.done.length} of ${SECTIONS.length} sections finished</b> Saved in this browser.</span></div></div>`;
    const { s, p } = ns.next, nums = ns.done.map((x) => x.n);
    const doneLine = nums.length ? `Finished: ${nums.length === 1 ? `Section ${nums[0]}` : `Sections ${nums.slice(0, -1).join(', ')} and ${nums[nums.length - 1]}`}. ` : '';
    const line = p.started ? lineOf(s, p) : `Next: ${{ watch: 'watch the videos', study: 'Study', test: 'the test' }[p.now]}`;
    return `<div class="start-card next-card"><div class="start-next"><span class="next-k">${p.started ? 'Continue where you are' : 'Your next section'}: Section ${s.n} of ${SECTIONS.length}</span><b class="start-h">${esc(s.title)}</b>
            <span class="next-prog">${barsHTML(p)}<span>${esc(line)}</span></span></div>
          <div class="start-act"><a class="btn go start-btn" href="${secHref(s.id)}">${p.started ? 'Continue' : 'Start'} section ${s.n}</a><span class="start-note">${doneLine}Your progress is saved in this browser.</span></div></div>`;
  }
  // the videos, on the front page: how a section works, and one video that plays right here. It is a copy of Section 7's
  // first video kept with the site (assets/home/first-video.*), so it plays without the video host.
  function watchHTML() {
    const n = Object.values(VIDEOS).reduce((a, b) => a + b, 0), all = SECTIONS.every((s) => VIDEOS[s.id]); if (!n) return '';
    return `<section class="watch-band" aria-labelledby="wv-h">
        <div class="wv-text"><h2 id="wv-h">Watch it first</h2>
          <p>${n} short videos start from zero, about 2 minutes each. ${all ? 'Every section opens with them.' : ''}</p>
          <ol><li><b>Watch</b>The videos make the words and ideas familiar.</li><li><b>Study</b>Do it yourself, on the 3D airplane, the chart or the radio.</li><li><b>Test</b>70 percent finishes the section. The FAA’s own test needs the same.</li></ol></div>
        <figure class="wv-fig"><div class="bv-stage"><video id="home-video" playsinline preload="none" poster="assets/home/first-video.jpg" width="1280" height="720"><source src="assets/home/first-video.mp4" type="video/mp4"><track kind="captions" src="assets/home/first-video.vtt" srclang="en" label="English captions" default></video><button type="button" class="wv-play" id="home-play"><svg aria-hidden="true" width="30" height="34" viewBox="0 0 30 34"><path d="M3 2.5v29L27.500 17z" fill="currentColor"/></svg><span class="sr">Play the video: What the radio is for</span></button></div>
          <figcaption><b>What the radio is for</b> The first of ${VIDEOS.airports} videos in <a href="${secHref('airports')}">Section 7</a>.</figcaption></figure>
      </section>`;
  }
  function bindWatch($main) {
    const v = $main.querySelector('#home-video'), b = $main.querySelector('#home-play'); if (!v) return;
    b.addEventListener('click', () => { b.hidden = true; v.controls = true; v.play().catch(() => {}); v.focus({ preventScroll: true }); });
    v.addEventListener('play', () => { b.hidden = true; v.controls = true; });
  }
  function renderHome($main, extras = '') {
    const ns = nextStep(), openN = SECTIONS.filter((s) => s.built).length;
    document.documentElement.classList.add('is-home');
    $main.innerHTML = `${extras}<div class="home4">
      <section class="hstage" id="stage" aria-labelledby="hero-h" data-shot="home">
        <div class="stage-sky">
          <h1 id="hero-h" class="hero-title">Learn to fly</h1>
          <div class="stage-media"><picture><source media="(max-width: 699px)" srcset="assets/home/stage-phone.webp"><img class="stage-poster" src="assets/home/stage-wide.webp" width="2000" height="1100" alt="The Cessna 172 this course is built around, flying over a small round world of farmland" decoding="async" fetchpriority="high"></picture></div>
          <p class="stage-cap" id="stage-cap" aria-live="polite"></p>
          <div class="stage-views"><div class="views" role="group" aria-label="Look closer at the airplane">${VIEWS.map((v) => `<button type="button" data-view="${v.id}" aria-pressed="${v.id === 'home'}">${v.name}</button>`).join('')}</div><button class="stage-3d" type="button" id="stage-3d">Fly it in 3D</button></div>
        </div>
        <div class="stage-bar">${startHTML(ns)}</div>
      </section>
      ${watchHTML()}
      <section class="path-ahead" aria-labelledby="ahead-h">
        <div class="ahead-head"><h2 id="ahead-h">Eleven sections, in order</h2><p>${openN === SECTIONS.length ? 'From what a certificate lets you do to planning a whole flight. All of them are open.' : `${openN} are open now. The rest open one at a time.`}</p></div>
        ${secCardsHTML()}
      </section>
      <section class="wb-band">${wbPreviewHTML()}</section>
      <section class="more" aria-labelledby="more-h">
        <div class="ahead-head"><h2 id="more-h">Get in the airplane</h2></div>
        <div class="side-cards">
          <a href="walkaround/" class="cessna-card on-sky" style="--sky:${SEC_SKY.explore}"><span class="sc-body"><b>Explore the Cessna</b><span class="oa">Walk around it, open the doors and sit in the pilot’s seat.</span></span><span class="sc-pic">${picHTML('explore', '(min-width: 1000px) 48vw, 94vw', 'alt="" loading="lazy"')}</span></a>
          <a href="test-yourself/" class="cessna-card ty-card on-sky" style="--sky:${SEC_SKY.test}"><span class="sc-body"><b>Test Yourself</b><span class="oa">Fly it from parking to parking: walkaround, radio, taxi, pattern and landing, then a debrief.</span></span><span class="sc-pic">${picHTML('test', '(min-width: 1000px) 48vw, 94vw', 'alt="" loading="lazy"')}</span></a>
        </div>
      </section>
    </div>`;
    wbPreviewRun($main);
    bindWatch($main);
    bindHome($main);
  }

  // the opening scene: load the live 3D when the screen can show it, and move the camera to the view the student picks
  let homeOff = null;
  function bindHome($main) {
    homeOff?.();
    const stage = $main.querySelector('.hstage'); if (!stage) return;
    const wide = matchMedia('(min-width: 900px)'), still = reduced();
    const gl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
    const saver = !!(navigator.connection && navigator.connection.saveData);
    let no3d = false; try { no3d = localStorage.getItem('aa-home3d') === '0' || /[?&]no3d\b/.test(location.search); } catch { /* ignore */ }
    const btn = stage.querySelector('#stage-3d'), cap = stage.querySelector('#stage-cap'), views = [...stage.querySelectorAll('[data-view]')];
    if (!gl || no3d) { stage.classList.add('no3d'); btn.hidden = true; }
    // the opening scene on the page now, if it is still the home page (Section 1 has a #stage of its own)
    const here = () => document.querySelector('.hstage');
    const load = () => {
      if (!gl || no3d) return;
      if (window.AAStage) { window.AAStage.mount(here()); return; }
      if (document.getElementById('home3d-js')) return;
      const sc = document.createElement('script'); sc.id = 'home3d-js'; sc.src = 'assets/home3d.js'; sc.async = true;
      sc.onload = () => { const el = here(); if (window.AAStage && el) window.AAStage.mount(el); };
      sc.onerror = () => here()?.classList.add('no3d');
      document.head.appendChild(sc);
    };
    btn.addEventListener('click', () => { btn.hidden = true; load(); });
    if (window.AAStage && window.AAStage.ready) { btn.hidden = true; load(); }
    else if (wide.matches && !still && !saver && gl && !no3d) {
      btn.hidden = true;
      const go = () => ('requestIdleCallback' in window ? requestIdleCallback(load, { timeout: 1800 }) : setTimeout(load, 600));
      if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
    }
    const show = (id) => {
      const v = VIEWS.find((x) => x.id === id) || VIEWS[0]; stage.dataset.shot = v.id; cap.textContent = v.say || '';
      for (const b of views) b.setAttribute('aria-pressed', String(b.dataset.view === v.id));
      if (window.AAStage) window.AAStage.focus(v.id);
    };
    for (const b of views) b.addEventListener('click', () => show(b.dataset.view));
    show('home');
    // the bar at the top is clear over the sky and turns white once the page moves
    const root = document.documentElement, onScroll = () => root.classList.toggle('scrolled', scrollY > 24);
    onScroll(); addEventListener('scroll', onScroll, { passive: true });
    homeOff = () => { removeEventListener('scroll', onScroll); root.classList.remove('scrolled'); homeOff = null; };
  }

  // ---------- the homepage preview: "Same weight. Different balance." ----------
  // The same 50 lb duffel moves from Baggage Area 2 to Area 1 in Section 5's own airplane. The picture is a capture of
  // Section 5's side cutaway (assets/wb/), and every number comes from assets/wb-preview.js, which
  // walkaround/build-wb-preview.mjs writes from Section 5's data and arithmetic. No 3D, no sound.
  const WBP = { x0: 30, x1: 232, y0: 12, y1: 100, cg0: 43.5, cg1: 49, w0: 2250, w1: 2650 };
  const wbX = (cg) => WBP.x0 + ((cg - WBP.cg0) / (WBP.cg1 - WBP.cg0)) * (WBP.x1 - WBP.x0);
  const wbY = (w) => WBP.y1 - ((w - WBP.w0) / (WBP.w1 - WBP.w0)) * (WBP.y1 - WBP.y0);
  const n1 = (v) => Math.round(v * 10) / 10;
  const lbs = (v) => Math.round(v).toLocaleString('en-US');
  function wbInside(P, cg, w) { const L = P.limits, f = w <= L.fwdLowW ? L.fwdLow : L.fwdLow + ((w - L.fwdLowW) * (L.fwdHigh - L.fwdLow)) / (L.maxW - L.fwdLowW); return w <= L.maxW && cg >= f - 1e-9 && cg <= L.aft + 1e-9; }
  function wbGraphSVG(P) {
    const L = P.limits, ax = n1(wbX(L.aft)), ty = n1(wbY(L.maxW)), y = n1(wbY(P.weight));
    let g = `<defs><clipPath id="wbp-clip"><rect x="${WBP.x0}" y="${WBP.y0}" width="${WBP.x1 - WBP.x0}" height="${WBP.y1 - WBP.y0}"/></clipPath></defs>`;
    g += `<rect x="${WBP.x0}" y="${WBP.y0}" width="${WBP.x1 - WBP.x0}" height="${WBP.y1 - WBP.y0}" class="wbp-plot"/>`;
    g += `<polygon clip-path="url(#wbp-clip)" class="wbp-envfill" points="${L.envelope.map(([cg, w]) => `${n1(wbX(cg))},${n1(wbY(w))}`).join(' ')}"/>`;
    for (let c = 44; c <= 48; c++) { const x = n1(wbX(c)); g += `<line x1="${x}" y1="${WBP.y1}" x2="${x}" y2="${WBP.y1 + 3}" class="wbp-tk"/><text x="${x}" y="${WBP.y1 + 13}" class="wbp-tt" text-anchor="middle">${c}</text>`; }
    for (const w of [2300, 2400, 2500, 2600]) { const yy = n1(wbY(w)); g += `<line x1="${WBP.x0 - 3}" y1="${yy}" x2="${WBP.x0}" y2="${yy}" class="wbp-tk"/><text x="${WBP.x0 - 5}" y="${yy + 3.5}" class="wbp-tt" text-anchor="end">${(w / 1000).toFixed(1)}k</text>`; }
    g += `<polyline points="${WBP.x0},${ty} ${ax},${ty} ${ax},${WBP.y1}" class="wbp-lim"/>`;
    g += `<text x="${WBP.x0 + 4}" y="${ty - 4}" class="wbp-lt">Max ${lbs(L.maxW)} lb</text>`;
    g += `<text x="${ax - 4}" y="${WBP.y1 - 5}" class="wbp-lt" text-anchor="end">Aft limit ${L.aft} in</text>`;
    g += `<line x1="${WBP.x0}" y1="${y}" x2="${WBP.x1}" y2="${y}" class="wbp-wline"/>`;
    // the faint marker left at the original point, and the point itself (moved by wbPreviewRun)
    const bx = n1(wbX(P.before.cg)), axx = n1(wbX(P.after.cg));
    // labels: "Outside limit" above, on the outside of the aft limit line; "Inside limit" below, on the inside
    g += `<g class="wbp-was"><circle cx="${bx}" cy="${y}" r="4.6"/><text x="${ax + 4}" y="${y - 9}" class="wbp-pl">Outside limit</text></g>`;
    g += `<text x="${ax - 4}" y="${y + 17}" class="wbp-pl wbp-inl" text-anchor="end">Inside limit</text>`;
    g += `<g class="wbp-pt" transform="translate(${bx} ${y})"><path class="wbp-out" d="M0 -6 L6 0 L0 6 L-6 0 Z"/><circle class="wbp-in" r="5.2"/><text class="wbp-pl wbp-outl" x="${n1(ax + 4 - bx)}" y="-9">Outside limit</text></g>`;
    g += `<text x="${(WBP.x0 + WBP.x1) / 2}" y="${WBP.y1 + 26}" class="wbp-tt" text-anchor="middle">CG, inches aft of datum</text>`;
    return `<svg class="wbp-env" viewBox="0 0 240 130" aria-hidden="true">${g}</svg>`;
  }
  function wbPreviewHTML() {
    const P = window.WB_PREVIEW; if (!P) return '';
    const I = P.pic, d = I.duffel, k = I.backpack, pc = (v, of) => `${n1((v / of) * 100)}%`;
    const at = (x, y) => `left:${pc(x, I.w)};top:${pc(y, I.h)}`;
    const lb1 = 30, lb2 = P.bag.lb; // Area 1 holds the 30 lb backpack; the duffel starts in Area 2
    const arrowL = d.b1[0] + d.w / 2, arrowR = d.b2[0] + d.w / 2;
    const zx = Math.max(0, Math.round(Math.min(I.st95[0], d.b1[0]) - 300)); // on a phone the picture starts at the rear seats, so the bags are bigger and the arrow fits under them
    const sum = `Same weight, different balance: the 50 lb duffel moves from Baggage Area 2 (arm ${P.bag.armFrom} in) to Baggage Area 1 (arm ${P.bag.armTo} in). Takeoff weight stays ${lbs(P.weight)} lb. The center of gravity moves from ${P.before.cgText} in, outside the ${P.limits.aft} in aft limit, to ${P.after.cgText} in, inside it.`;
    return `<figure class="wbp" id="wbp" data-phase="start" aria-labelledby="wbp-h">
          <div class="wbp-head"><h2 id="wbp-h">Same weight. Different balance.</h2><span>From Section 5</span></div>
          <p class="wbp-sr">${esc(sum)}</p>
          <div class="wbp-pic" aria-hidden="true" style="--ar-d:${n1(I.w / I.h * 1000) / 1000};--ar-m:${n1((I.w - zx) / I.h * 100) / 100};--zw-m:${n1(I.w / (I.w - zx) * 1000) / 1000};--zx-m:${n1(zx / (I.w - zx) * 1000) / 1000}"><div class="wbp-layer">
            <img class="wbp-bg" src="${I.files.side}" width="${I.w}" height="${I.h}" alt="" decoding="async">
            <img class="wbp-bag wbp-ghost" src="${I.files.duffel}" alt="" width="${d.w}" height="${d.h}" style="${at(...d.b2)};width:${pc(d.w, I.w)}">
            <span class="wbp-bag wbp-duffel" style="${at(...d.b2)};width:${pc(d.w, I.w)};--dx:${n1(((d.b1[0] - d.b2[0]) / d.w) * 100)}%;--dy:${n1(((d.b1[1] - d.b2[1]) / d.h) * 100)}%"><img src="${I.files.duffel}" alt="" width="${d.w}" height="${d.h}"><span class="wbp-tag">${P.bag.lb} lb duffel</span></span>
            <img class="wbp-bag wbp-pack" src="${I.files.backpack}" alt="" width="${k.w}" height="${k.h}" style="${at(...k.at)};width:${pc(k.w, I.w)}">
            <span class="wbp-area wbp-a1" style="${at(...I.area1)}">Area 1 <b data-a="1">${lb1} lb</b></span>
            <span class="wbp-area wbp-a2" style="${at(...I.area2)}">Area 2 <b data-a="2">${lb2} lb</b></span>
            <span class="wbp-arrow" style="left:${pc(arrowL, I.w)};width:${pc(arrowR - arrowL, I.w)};top:calc(${pc(d.b1[1] + d.h, I.h)} + var(--agap))">${P.bag.dist} in forward</span>
          </div></div>
          <div class="wbp-data" aria-hidden="true">
            <div class="wbp-num wbp-w"><small>Takeoff weight</small><b>${lbs(P.weight)} lb</b><i>Same before and after</i></div>
            <div class="wbp-num wbp-cg"><small>Center of gravity</small><b><span class="wbp-was-cg">${P.before.cgText} in → </span><span class="wbp-cgv">${P.before.cgText}</span> in</b><em class="wbp-chip">Outside limit</em></div>
            <div class="wbp-graph"><small>CG envelope, close-up</small>${wbGraphSVG(P)}</div>
          </div>
          <figcaption class="wbp-foot"><span class="wbp-say" aria-hidden="true"></span><span class="wbp-acts"><button type="button" class="wbp-replay" disabled>Play again</button><a class="wbp-try" href="performance/#try">Try the loading exercise</a></span></figcaption>
        </figure>`;
  }
  function wbPreviewRun(root) {
    const P = window.WB_PREVIEW, fig = root.querySelector('#wbp'); if (!P || !fig) return;
    const $ = (s) => fig.querySelector(s), bag = $('.wbp-duffel'), cgv = $('.wbp-cgv'), chip = $('.wbp-chip'), pt = $('.wbp-pt'), say = $('.wbp-say'), replay = $('.wbp-replay');
    const y = n1(wbY(P.weight)), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const SAY = {
      start: `The ${P.bag.lb} lb duffel rides in Baggage Area 2. The CG is ${P.before.out ? P.before.out.by.toFixed(2) : '0'} in aft of the ${P.limits.aft} in limit.`,
      move: `The same duffel moves ${P.bag.dist} in forward, to Baggage Area 1…`,
      done: `Still ${lbs(P.weight)} lb, but the CG moved ${P.bag.shift.toFixed(2)} in forward: inside the limit.`,
      still: `Before: Area 2, CG ${P.before.cgText} in, outside the limit. After: Area 1, CG ${P.after.cgText} in, inside it. ${lbs(P.weight)} lb both times.`,
    };
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    function set(k) {
      bag.style.transform = `translate(calc(var(--dx) * ${k}), calc(var(--dy) * ${k}))`;
      const cg = P.before.cg + (P.after.cg - P.before.cg) * k, inside = wbInside(P, cg, P.weight);
      cgv.textContent = cg.toFixed(2);
      pt.setAttribute('transform', `translate(${n1(wbX(cg))} ${y})`);
      fig.dataset.inside = String(inside); chip.textContent = inside ? 'Inside limit' : 'Outside limit';
      const moved = k >= 1; fig.querySelector('[data-a="1"]').textContent = `${30 + (moved ? P.bag.lb : 0)} lb`; fig.querySelector('[data-a="2"]').textContent = `${moved ? 0 : P.bag.lb} lb`;
    }
    const phase = (p) => { fig.dataset.phase = p; say.textContent = SAY[p]; replay.disabled = p !== 'done'; };
    let raf = 0, t0 = 0, timer = 0;
    function play() {
      cancelAnimationFrame(raf); clearTimeout(timer); set(0); phase('start');
      timer = setTimeout(() => {
        phase('move'); t0 = performance.now();
        const step = (now) => { if (!fig.isConnected) return; const k = Math.min(1, (now - t0) / 2200); set(ease(k)); if (k < 1) raf = requestAnimationFrame(step); else phase('done'); };
        raf = requestAnimationFrame(step);
      }, 2300);
    }
    if (reduce) { fig.classList.add('wbp-still'); set(1); phase('still'); return; }
    set(0); phase('start');
    replay.addEventListener('click', () => { play(); });
    const go = () => { if (fig.dataset.played) return; fig.dataset.played = '1'; play(); };
    if ('IntersectionObserver' in window) { const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); go(); } }, { threshold: 0.55 }); io.observe($('.wbp-pic')); }
    else setTimeout(go, 800);
    window.__wbp = { play, set, P };
  }

  // ---------- the sections' saved progress (each lesson app keeps its own key) ----------
  const planningProgress = () => { const x = read('aviation-academy-planning-v1'); return x.v === 1 ? x : {}; };
  const v1 = (key) => () => { const x = read(key); return x.v === 1 ? x : {}; };
  const PROGRESS = {
    basics: () => read('aviation-academy-basics-v1'), flight: () => read('aviation-academy-flight-v1'), systems: () => read('aviation-academy-systems-v1'),
    performance: () => read('aviation-academy-performance-v1'), weather: () => read('aviation-academy-weather-v1'), airports: () => read('aviation-academy-airports-v1'),
    airspace: v1('aviation-academy-airspace-v1'), navigation: v1('aviation-academy-navigation-v1'), judgment: () => read('aviation-academy-judgment-v1'), planning: planningProgress,
  };
  // how much Study there is in each app (the apps count the same)
  const BASICS_PARTS = 55, FLIGHT_LESSONS = 9, SYSTEMS_LESSONS = 10 /* the final challenge is not counted */, PERFORMANCE_STEPS = 53, WEATHER_STEPS = 68, AIRPORTS_PARTS = 30;
  const AIRSPACE_PARTS = 5, AIRSPACE_QS = 30, NAV_PARTS = 6, NAV_QS = 40, JUDGMENT_CARDS = 16, PLAN_STEPS = 10, PLAN_CAPS = 4;
  const stepsDone = (f) => Object.values(f.lessons || {}).reduce((n, x) => n + ((x && x.done && x.done.length) || 0), 0);
  const systemsDone = (f) => Object.entries(f.lessons || {}).filter(([k, x]) => x && x.done && k !== 'challenge').length;

  // ---------- a section's page: 1 Watch, 2 Study, 3 Test, then its videos, more practice and its sources ----------
  // What each page says is in assets/sections.js. The step to do now has the orange button.
  const TICK = '<svg class="tick" aria-hidden="true" width="14" height="11" viewBox="0 0 14 11"><path d="M1.5 5.5l4 4L12.5 1.5" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>';
  const btnHTML = (x, label, now) => (x.href ? `<a class="btn enter-btn${now ? ' go' : ''}" id="${x.id}" href="${x.href}">${esc(label)}</a>` : `<button class="btn enter-btn${now ? ' go' : ''}" type="button" id="${x.id}">${esc(label)}</button>`);
  function stepsHTML(s) {
    const C = window.AA_PAGES[s.id], p = placeOf(s), w = p.watch, st = p.study, t = p.test;
    const row = (k, n, name, done, text, bar, btn) => `<li class="step3${done ? ' done' : ''}${p.now === k ? ' now' : ''}" data-step="${k}"><div class="s3-h"><span class="s3-n" aria-hidden="true">${done ? TICK : n}</span><h3>${name}${done ? '<span class="sr"> (done)</span>' : ''}</h3></div><p>${text}</p>${bar}${btn}</li>`;
    const bar = (a, b, words) => `<div class="s3-p">${b ? `<i class="s3-bar" aria-hidden="true"><i style="width:${pct(a, b)}%"></i></i>` : ''}<span>${esc(words)}</span></div>`;
    const wDone = w.total > 0 && w.seen === w.total, sDone = st.d >= st.n;
    const watch = w.total
      ? row('watch', 1, 'Watch', wDone, esc(C.watch.text), bar(w.seen, w.total, `${w.seen ? `${w.seen} of ` : ''}${plural(w.total, 'video')}${w.seen ? ' watched' : ', about 2 minutes each'}`), btnHTML({ id: 'watch-' + s.id }, w.seen || w.begun ? (wDone ? 'Watch again' : 'Continue watching') : 'Start watching', p.now === 'watch'))
      : row('watch', 1, 'Watch', false, esc(C.watch.none || ''), '', '');
    const study = row('study', 2, 'Study', sDone, esc(C.study.text), bar(st.d, st.n, st.d ? `${st.d} of ${st.n} ${st.what} done` : `${st.n} ${st.what}`), btnHTML(C.study, st.d ? (sDone ? 'Study again' : 'Continue Study') : 'Start Study', p.now === 'study'));
    const line = t.pass ? (s.id === 'planning' ? 'All four passed' : `Passed: ${t.best}`) : p.open && p.open[0] ? `${p.open[0]} of ${p.open[1]} answered${t.taken ? `. Best so far: ${t.best}` : ''}` : t.taken ? (s.id === 'planning' ? `${t.best}` : !t.full ? `Short test: ${t.best}. Take the full one` : `Best so far: ${t.best}. You need ${t.need}`) : s.id === 'planning' ? '70 percent on each one to pass' : '70 percent to pass';
    const test = row('test', 3, 'Test', t.pass, esc(C.test.text), `<div class="s3-p${t.taken && !t.pass ? ' miss' : ''}"><span>${esc(line)}</span></div>`, btnHTML(C.test, p.open && p.open[0] ? 'Continue the test' : t.pass ? 'Test again' : t.taken ? 'Try again' : 'Start the test', p.now === 'test'));
    return `<ol class="steps3" id="steps3" aria-label="The three steps of this section">${watch}${study}${test}</ol>`;
  }
  // the clear finish: what was passed, and what comes next
  function finishHTML(s) {
    const p = placeOf(s); if (!p.done) return '';
    const ns = nextStep(), next = SECTIONS.slice(s.n).find((x) => x.built && !placeOf(x).done) || (ns.next && ns.next.s);
    return `<section class="sec-done" aria-labelledby="sd-h"><span class="sd-t" aria-hidden="true">${TICK}</span><div><h2 id="sd-h">${next ? `Section ${s.n} is finished` : 'You have finished the whole course'}</h2><p>${s.id === 'planning' ? 'You passed all four capstones.' : `You passed the test with ${esc(p.test.best)}.`} ${next ? `You have finished ${ns.done.length} of ${SECTIONS.length} sections.` : `All ${SECTIONS.length} sections are finished.`}</p></div>
      ${next ? `<a class="btn go" href="${secHref(next.id)}">Go to Section ${next.n}: ${esc(next.title)}</a>` : '<a class="btn go" href="test-yourself/">Fly the whole trip in Test Yourself</a>'}</section>`;
  }
  const videosHTML = (C) => (C.videos ? `<section class="bvids" id="${C.videos.id}" aria-labelledby="${C.videos.id}-h">
        <div class="bv-hd"><h2 id="${C.videos.id}-h">${esc(C.videos.h)}</h2><span class="small bv-count"></span><span class="small bv-cfi">Not yet checked by a flight instructor.</span></div>
        <div class="bv-body"><p class="small">Loading the video list…</p></div>
      </section>` : '');
  const moreHTML = (C) => (C.more ? `<section class="more-ways" aria-labelledby="mw-h"><h2 id="mw-h">More practice</h2><ul>${C.more.map((m) => `<li><div><h3>${esc(m.h)}</h3><p>${esc(m.text)}</p></div><a class="btn ghost" id="${m.id}" href="${m.href}">${esc(m.label)}</a></li>`).join('')}</ul></section>` : '');
  const sourcesHTML = (C) => (C.sources ? `<section class="ck-sources" aria-labelledby="src-h"><h2 id="src-h">Where the facts come from</h2><ul>${C.sources.map((x) => `<li>${x}</li>`).join('')}</ul></section>` : '');
  function renderPage($main, s) {
    const C = window.AA_PAGES[s.id];
    $main.innerHTML = `<div class="s2" data-section="${s.id}">
      ${secTop(s.id)}
      <div id="sec-finish">${finishHTML(s)}</div>
      <section class="way" aria-labelledby="way-h"><h2 id="way-h">${esc(C.lead)}</h2><div id="way-steps">${stepsHTML(s)}</div>
        <p class="ck-count">Passing the test finishes this section. You can go back to any step. Your progress is saved in this browser.</p></section>
      ${videosHTML(C)}
      ${moreHTML(C)}
      ${sourcesHTML(C)}
      ${sectionNav(s.id)}
    </div>`;
    wireVideos($main, s);
    window.scrollTo(0, 0);
  }
  // the player tells the page when a video has been watched, so step 1 counts it at once
  function wireVideos($main, s) {
    const C = window.AA_PAGES[s.id], box = C.videos && $main.querySelector('#' + C.videos.id), V = C.videos && window[C.videos.mount];
    const draw = () => { $main.querySelector('#way-steps').innerHTML = stepsHTML(s); $main.querySelector('#sec-finish').innerHTML = finishHTML(s); wire(); };
    const wire = () => $main.querySelector('#watch-' + s.id)?.addEventListener('click', () => V.resume(box));
    if (V) V.mount(box, { onWatched: draw, study: C.study.href });
    wire();
  }
  // previous and next section, always in today's order
  function sectionNav(id) {
    const s = byId(id), prev = SECTIONS[s.n - 2], next = SECTIONS[s.n];
    const link = (x, dir) => {
      if (!x) return '<span></span>';
      const open = x.built || isDev(), pic = `<span class="sn-pic"><img src="assets/home/sec-${x.id}-ws.webp" alt="" width="1000" height="359" loading="lazy" decoding="async"></span>`;
      const t = `<span class="sn-t"><small>${dir === 'prev' ? 'Previous' : 'Next'}: Section ${x.n}</small><b>${esc(x.title)}</b>${open ? '' : '<i>Coming later</i>'}</span>`;
      const cls = `sec-nav-${dir}${DARK_SKY.has(x.id) ? ' dark-sky' : ''}`, sky = `style="--sky:${SEC_SKY[x.id]}"`;
      return open ? `<a class="${cls}" ${sky} href="${secHref(x.id)}">${pic}${t}</a>` : `<span class="${cls} later" ${sky}>${pic}${t}</span>`;
    };
    return `<nav class="sec-nav" aria-label="Sections">${link(prev, 'prev')}${link(next, 'next')}</nav>`;
  }
  // ---------- illustrations (drawn from simple shapes so they follow the light and dark themes) ----------
  function planeSVG(x, y, s = 1) {
    // side view of a high-wing trainer, nose to the right
    return `<g transform="translate(${x} ${y}) scale(${s})" class="ill-plane">
      <path d="M6 22 C 10 18, 22 17, 40 17 L 76 17 C 84 17, 92 19, 96 23 C 92 27, 84 28, 74 28 L 30 28 C 20 28, 12 27, 6 22 Z" class="f-body"/>
      <path d="M2 22 L 10 8 L 16 8 L 16 20 Z" class="f-body"/>
      <rect x="30" y="12" width="44" height="4" rx="2" class="f-wing"/>
      <path d="M56 17 L 66 17 L 70 22 L 56 22 Z" class="f-glass"/>
      <path d="M46 28 L 50 36 M 72 28 L 70 36" class="f-line"/>
      <circle cx="50" cy="38" r="3" class="f-wheel"/><circle cx="70" cy="38" r="3" class="f-wheel"/><circle cx="90" cy="37" r="2.4" class="f-wheel"/>
      <path d="M97 15 L 97 31" class="f-prop"/>
      <path d="M8 22 L 92 22" class="f-stripe"/>
    </g>`;
  }
  const person = (x, y, c = 'p1') => `<g class="ill-person ${c}" transform="translate(${x} ${y})"><circle cx="0" cy="-22" r="5.5"/><path d="M-7 -14 Q0 -17 7 -14 L 8 4 L -8 4 Z"/><path d="M-5 4 L -5 16 M5 4 L5 16" class="leg"/></g>`;
  const SCENES = {
    lunch: `${planeSVG(14, 54, 1.05)}${person(150, 104, 'p1')}${person(170, 104, 'p2')}
      <g class="ill-tag" transform="translate(196 34)"><rect width="94" height="44" rx="6"/><text x="47" y="18">Fuel + rental</text><text x="47" y="35" class="big">$120 + $120</text></g>
      <g class="ill-sign" transform="translate(240 92)"><rect x="-26" y="-10" width="52" height="18" rx="3"/><text x="0" y="3">LUNCH</text><path d="M0 8 L0 24"/></g>`,
    job: `${planeSVG(14, 54, 1.05)}${person(142, 104, 'p1')}${person(160, 104, 'p2')}${person(178, 104, 'p3')}
      <g class="ill-tag" transform="translate(200 30)"><rect width="96" height="48" rx="6"/><text x="48" y="19">Tour job offer</text><text x="48" y="38" class="big">$300 / day</text></g>`,
    clouds: `<g class="ill-cloud"><ellipse cx="236" cy="66" rx="60" ry="22"/><ellipse cx="204" cy="54" rx="34" ry="20"/><ellipse cx="262" cy="50" rx="30" ry="18"/><rect x="176" y="66" width="120" height="44"/></g>
      ${planeSVG(14, 46, 1.0)}<path d="M120 66 C 140 64, 160 62, 178 62" class="ill-arrow"/><path d="M172 57 L 180 62 L 172 67" class="ill-arrow"/>
      <text x="236" y="98" class="ill-cap">destination</text>`,
    business: `${planeSVG(14, 54, 1.05)}${person(160, 104, 'p1')}
      <g class="ill-case" transform="translate(176 92)"><rect width="22" height="15" rx="2"/><path d="M7 0 V-4 H15 V0"/></g>
      <g class="ill-tag" transform="translate(206 30)"><rect width="90" height="48" rx="6"/><text x="45" y="19">Client meeting</text><text x="45" y="38" class="big">Flying alone</text></g>`,
  };
  const scene = (k, label) => `<svg class="scene" viewBox="0 0 310 130" role="img" aria-label="${esc(label)}"><rect class="ill-sky" width="310" height="130" rx="10"/><path class="ill-ground" d="M0 120 H310"/>${SCENES[k]}</svg>`;

  // ---------- SECTION 1 content ----------
  const SRC = {
    '61.113': ['14 CFR 61.113: Private pilot privileges and limitations', 'https://www.ecfr.gov/current/title-14/section-61.113'],
    '61.3': ['14 CFR 61.3(e): Instrument rating requirement', 'https://www.ecfr.gov/current/title-14/section-61.3'],
    '61.89': ['14 CFR 61.89: Student pilot limitations', 'https://www.ecfr.gov/current/title-14/section-61.89'],
    '61.105': ['14 CFR 61.105: Private pilot aeronautical knowledge', 'https://www.ecfr.gov/current/title-14/section-61.105'],
    '61.35': ['14 CFR 61.35: Knowledge test prerequisites', 'https://www.ecfr.gov/current/title-14/section-61.35'],
    '61.39': ['14 CFR 61.39: Practical test prerequisites', 'https://www.ecfr.gov/current/title-14/section-61.39'],
    '61.23': ['14 CFR 61.23: Medical certificates', 'https://www.ecfr.gov/current/title-14/section-61.23'],
    '61.83': ['14 CFR 61.83: Student pilot eligibility', 'https://www.ecfr.gov/current/title-14/section-61.83'],
    '61.87': ['14 CFR 61.87: Solo requirements for student pilots', 'https://www.ecfr.gov/current/title-14/section-61.87'],
    '61.93': ['14 CFR 61.93: Solo cross-country requirements', 'https://www.ecfr.gov/current/title-14/section-61.93'],
    '61.103': ['14 CFR 61.103: Private pilot eligibility', 'https://www.ecfr.gov/current/title-14/section-61.103'],
    '61.109': ['14 CFR 61.109: Aeronautical experience', 'https://www.ecfr.gov/current/title-14/section-61.109'],
    'matrix': ['FAA Airman Knowledge Testing Matrix (PAR: 60 questions, 2.0 hours, 70%, age 15)', 'https://www.faa.gov/training_testing/testing/testing_matrix'],
    'acs': ['Private Pilot Airplane ACS, FAA-S-ACS-6C (effective May 31, 2024), Appendix 1', 'https://www.faa.gov/training_testing/testing/acs/private_airplane_acs_6.pdf'],
    'phak1': ['Pilot’s Handbook of Aeronautical Knowledge (FAA-H-8083-25C), Ch. 1, pp. 1-16 to 1-24', 'https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak'],
  };
  const cite = (...ids) => ids.map(id => `<a href="${SRC[id][1]}" rel="noopener" target="_blank">${esc(id.match(/^\d/) ? '14 CFR ' + id : SRC[id][0].split(' (')[0].split(',')[0])}</a>`).join(' · ');

  const SCENARIOS = [
    { id: 'lunch', scene: 'lunch', title: 'Lunch two towns over', label: 'A small airplane, two friends, and a receipt split in half',
      text: 'On a clear Saturday you fly a friend 60 miles for lunch. Fuel and the plane rental cost $240, and you each pay $120.',
      answer: 'yes', short: 'Fly friends and split costs evenly',
      why: 'Private pilots can carry passengers and share the flight’s costs, as long as the pilot pays at least an equal share.',
      more: 'The shareable costs are only fuel, oil, airport fees, and rental fees. With two people aboard, the pilot pays at least half. FAA legal interpretations also expect the pilot to have their own reason for the trip, so you can’t offer rides to strangers and split the bill.',
      src: ['61.113'] },
    { id: 'job', scene: 'job', title: 'A paid tour job', label: 'A small airplane, three tourists, and a job offer of 300 dollars a day',
      text: 'A sightseeing company offers you $300 a day to fly tourists along the coast.',
      answer: 'no', short: 'Get paid to carry passengers',
      why: 'A private pilot can’t be paid to carry passengers or cargo. That takes at least a commercial pilot certificate.',
      more: 'The rule bans acting as pilot in command of an aircraft carrying passengers or property for compensation or hire, and acting as pilot in command for pay in general, apart from a few narrow exceptions.',
      src: ['61.113'] },
    { id: 'clouds', scene: 'clouds', title: 'Straight through the clouds', label: 'A small airplane heading into a bank of cloud that covers the destination',
      text: 'Low clouds cover your destination. You plan to fly into them and steer using the instruments.',
      answer: 'no', short: 'Fly into clouds',
      why: 'Flying in clouds needs an instrument rating. A private pilot certificate on its own is for flying while you can see outside.',
      more: 'To act as pilot in command under instrument flight rules, or in weather below the visual flight minimums, a pilot must hold an instrument rating. Many pilots add one after the private certificate.',
      src: ['61.3'] },
    { id: 'business', scene: 'business', title: 'Flying yourself to a meeting', label: 'A small airplane and one person with a briefcase',
      text: 'You’re an architect. You fly yourself, alone, to meet a client in another city. Your employer pays your normal salary.',
      answer: 'yes', short: 'Fly yourself for your own job',
      why: 'The flight is only incidental to your job, and you aren’t carrying paying passengers or cargo.',
      more: 'The FAA reads “incidental” narrowly. If flying is the job itself, such as flying the boss around or delivering the company’s goods, it isn’t incidental.',
      src: ['61.113'] },
  ];

  // The two tracks. "need" = must come first (rule). "after" = usually comes after (typical order, not a rule).
  const MILESTONES = [
    { id: 'gs', lane: 'g', row: 1, title: 'Start ground school', short: 'Ground school',
      what: 'Study what the FAA lists for private pilots: rules, weather, airspace, navigation, how the airplane works, and more.',
      why: 'You use this knowledge on every flight, and it’s what the knowledge test checks.',
      where: 'An online or home-study course, a classroom, or lessons with an instructor.',
      helps: 'yes', helpText: 'This website is a ground school. Its 11 sections cover this.',
      note: 'Start before your first flight, alongside flying, or after. Many students do both at once.', src: ['61.105'] },
    { id: 'end', lane: 'g', row: 3, title: 'Get a test endorsement', short: 'Test endorsement', need: ['gs'],
      what: 'An authorized instructor signs that you’ve completed the ground training or home-study course and are ready for the test.',
      why: 'You can’t take the knowledge test without it.',
      where: 'From an instructor who checks your study.',
      helps: 'part', helpText: 'This website prepares you, but it can’t sign the endorsement. An instructor does.', src: ['61.35'] },
    { id: 'kt', lane: 'g', row: 4, title: 'Pass the knowledge test', short: 'Knowledge test', need: ['end'],
      what: '60 multiple-choice questions on a computer, 2 hours, 70% to pass. You must be at least 15.',
      why: 'You must pass it before the practical test. The pass counts for 24 calendar months.',
      where: 'An FAA-authorized testing center.',
      helps: 'yes', helpText: 'This is the test this website prepares you for.',
      note: 'Take it whenever you’re ready, before or after solo, as long as it’s before the checkride.', src: ['matrix', '61.39'] },
    { id: 'disc', lane: 'f', row: 1, title: 'Discovery flight (optional)', short: 'Discovery flight',
      what: 'A first flight with an instructor. You’ll usually get to handle the controls.',
      why: 'A low-cost way to find out if you enjoy it and to meet a school.',
      where: 'A flight school at a local airport.',
      helps: 'part', helpText: 'Explore the Cessna lets you sit in a 3D cockpit beforehand.', src: ['phak1'] },
    { id: 'lessons', lane: 'f', row: 2, title: 'Flight lessons with an instructor', short: 'Flight lessons', after: ['disc'],
      what: 'You fly with a certificated flight instructor, who teaches each maneuver and logs your training.',
      why: 'The certificate needs at least 40 hours of flight time, including 20 hours with an instructor. Most people need more than the minimum.',
      where: 'A flight school or an independent instructor at an airport.',
      helps: 'no', helpText: 'Flying skills are learned in the airplane. This website helps you arrive prepared.', src: ['61.109', 'phak1'] },
    { id: 'med', lane: 'f', row: 3, title: 'Medical and student pilot certificate', short: 'Medical + student certificate',
      what: 'An exam by an FAA Aviation Medical Examiner, and a student pilot certificate you apply for online with your instructor.',
      why: 'You need both before you fly solo: at least a third-class medical, and a student certificate (age 16 for airplanes).',
      where: 'An Aviation Medical Examiner’s office; the certificate application goes through the FAA’s IACRA website.',
      helps: 'no', helpText: 'This happens outside ground school.',
      note: 'Tip: many students get the medical early, so a problem doesn’t surprise them after hours of training.', src: ['61.23', '61.83', 'phak1'] },
    { id: 'solo', lane: 'f', row: 4, title: 'First solo', short: 'First solo', need: ['lessons', 'med'],
      what: 'You fly the airplane alone for the first time, usually a few laps around the airport while your instructor watches.',
      why: 'It shows you can handle the airplane yourself. The certificate needs 10 hours of solo flight.',
      where: 'Your training airport, after your instructor signs a solo endorsement.',
      helps: 'part', helpText: 'Before solo, your instructor tests you on the rules, local airspace, and your airplane’s limits. Those topics are taught here.',
      notNeeded: 'The FAA knowledge test isn’t required before solo. Your instructor gives you a separate pre-solo written test.', src: ['61.87'] },
    { id: 'xc', lane: 'f', row: 5, title: 'Cross-country and night training', short: 'Cross-country + night', after: ['solo'],
      what: 'Flights to other airports, flights after dark, and practice flying by instruments alone.',
      why: 'Required: 3 hours of cross-country training, 3 hours at night, 3 hours by instruments, and 5 hours of solo cross-country, including one 150-nautical-mile trip.',
      where: 'With your instructor; solo cross-countries need extra endorsements.',
      helps: 'part', helpText: 'The weather, navigation, and flight-planning sections prepare you to plan these trips.', src: ['61.109', '61.93'] },
    { id: 'prep', lane: 'f', row: 6, title: 'Checkride preparation', short: 'Checkride prep', after: ['xc'],
      what: 'Practice flights to the checkride standard.',
      why: 'You need 3 hours of training for the test within the 2 calendar months before it.',
      where: 'With your instructor.',
      helps: 'no', helpText: 'This is flying practice.', src: ['61.109'] },
    { id: 'pt', lane: 'both', row: 7, title: 'Practical test (the checkride)', short: 'Practical test', need: ['kt', 'prep'],
      what: 'An FAA examiner tests you in two parts: a discussion on the ground, then a flight in the airplane.',
      why: 'Passing it earns the private pilot certificate.',
      where: 'With a designated pilot examiner or FAA inspector, at an airport, in the airplane you trained in.',
      helps: 'part', helpText: 'The ground discussion uses the same knowledge you study here. The flight is up to you and your instructor.',
      also: 'Also required first: at least 40 hours with all the required training, instructor endorsements, and age 17.', src: ['61.39', '61.103', 'acs'] },
    { id: 'cert', lane: 'both', row: 8, title: 'Private pilot certificate', short: 'Certificate', need: ['pt'],
      what: 'The examiner issues a temporary certificate when you pass. The permanent card comes by mail.',
      why: 'You can now fly with passengers within private pilot privileges.',
      where: 'Right after the checkride.',
      helps: 'no', helpText: 'That one’s all yours.', src: ['61.113'] },
  ];
  const M = Object.fromEntries(MILESTONES.map(m => [m.id, m]));
  const TF = [
    { id: 'tf1', text: 'You must pass the FAA knowledge test before you can fly solo.', answer: false, show: 'solo',
      why: 'False. Before solo you pass your instructor’s pre-solo test. The FAA knowledge test only has to come before the checkride.' },
    { id: 'tf2', text: 'You can study ground school and take flight lessons at the same time.', answer: true, show: 'gs',
      why: 'True. The two tracks run side by side. They only have to meet at the practical test.' },
    { id: 'tf3', text: 'You can take the checkride before passing the knowledge test.', answer: false, show: 'pt',
      why: 'False. The knowledge test must be passed first, within the 24 calendar months before the checkride.' },
  ];

  const CARDS = [
    { id: 'c1', text: 'Pick the right answer to a multiple-choice question about a weather report.', answer: 'kt', why: 'Multiple-choice questions on a computer are the knowledge test.' },
    { id: 'c2', text: 'Explain to the examiner why you’d delay a flight because of the forecast.', answer: 'ground', why: 'Explaining your decisions to an examiner is the ground part of the practical test.' },
    { id: 'c3', text: 'Fly a steep turn while holding your altitude.', answer: 'air', why: 'Maneuvers are flown with the examiner in the airplane: the flight part of the practical test.' },
    { id: 'c4', text: 'Use a chart printed in the FAA’s test booklet to choose the right airspace altitude.', answer: 'kt', why: 'The knowledge test hands you figures from the FAA’s testing supplement and asks about them.' },
    { id: 'c5', text: 'Show the examiner the airplane’s paperwork and explain whether it’s legal to fly.', answer: 'ground', why: 'The examiner checks that you can apply the rules to a real airplane, on the ground, before the flight.' },
    { id: 'c6', text: 'Land on a short runway, touching down near a spot you picked.', answer: 'air', why: 'Takeoffs and landings are demonstrated in the airplane during the practical test.' },
  ];
  const BIN = { kt: 'Knowledge test', ground: 'Practical test · on the ground', air: 'Practical test · in the airplane' };

  const CHECK = [
    { id: 'k1', prompt: 'A friend offers to pay for all of the fuel if you fly them to the beach. Can you accept as a private pilot?',
      choices: { a: 'Yes. Fuel is a cost, not pay.', b: 'No. The pilot must pay at least an equal share of the costs.', c: 'Yes, as long as the friend is also a pilot.' },
      answer: 'b', why: { a: 'Having your share paid is still compensation. The pilot has to pay at least an equal (pro rata) share.', b: 'Right. Costs can be shared, but the pilot can’t pay less than their equal share.', c: 'Being a pilot doesn’t change who pays. The pilot in command still pays at least an equal share.' },
      revisit: { part: 0, item: 'lunch', label: 'the lunch scenario' } },
    { id: 'k2', prompt: 'A bakery wants to pay you to fly its cakes to customers in nearby towns. Can you take the job with a private pilot certificate?',
      choices: { a: 'Yes. Cakes aren’t passengers.', b: 'Yes, if you only fly in daylight.', c: 'No. Being paid to carry property needs at least a commercial certificate.' },
      answer: 'c', why: { a: 'The rule covers property too: a private pilot can’t carry passengers or property for pay.', b: 'Daylight has nothing to do with it. Being paid to carry cargo is the problem.', c: 'Right. Carrying passengers or property for pay isn’t a private pilot privilege.' },
      revisit: { part: 0, item: 'job', label: 'the paid tour job' } },
    { id: 'k3', prompt: 'Before your first solo, which test must you pass?',
      choices: { a: 'The FAA knowledge test at a testing center', b: 'Your instructor’s pre-solo written test', c: 'The practical test with an examiner' },
      answer: 'b', why: { a: 'The FAA knowledge test only has to come before the checkride. Many students take it after solo.', b: 'Right. Your instructor tests you on the rules, local airspace, and your airplane before signing you off to solo.', c: 'The practical test comes at the very end, after solo and much more training.' },
      revisit: { part: 1, item: 'solo', label: 'First solo on the path' } },
    { id: 'k4', prompt: 'Where do you take the FAA knowledge test?',
      choices: { a: 'At an FAA-authorized testing center, on a computer', b: 'In the airplane, with an examiner', c: 'Online at home, whenever you like' },
      answer: 'a', why: { a: 'Right. You go to a testing center with your endorsement and ID.', b: 'That’s the practical test. The knowledge test is multiple choice on a computer.', c: 'Practice tests can be taken at home, but the real one is taken at an authorized testing center.' },
      revisit: { part: 1, item: 'kt', label: 'the knowledge test on the path' } },
    { id: 'k5', prompt: 'On checkride day the examiner asks how you’d handle a rough-running engine. Later, in the air, you fly a simulated engine failure. Which is true?',
      choices: { a: 'The question is part of the knowledge test; the flying is the practical test.', b: 'Both are part of the practical test: one on the ground, one in the air.', c: 'Only the flying counts; the questions are informal.' },
      answer: 'b', why: { a: 'The knowledge test is a separate computer test taken earlier. Everything on checkride day is the practical test.', b: 'Right. The checkride is a ground discussion plus a flight, and both count.', c: 'The discussion is graded too. The examiner must test knowledge and risk management, not just flying.' },
      revisit: { part: 2, item: null, label: 'the sorting activity' } },
  ];

  const WORDS = [
    { id: 'w1', prompt: 'Here’s what a private pilot can do…', model: 'Fly an airplane for fun, travel, or their own business, take friends or family along, and split the costs evenly. They can’t be paid to carry people or things, and they need an instrument rating to fly in clouds.' },
    { id: 'w2', prompt: 'Here’s what I’m studying for on this website…', model: 'The ground-school knowledge (rules, weather, airspace, navigation, how the airplane works) for the FAA knowledge test, a 60-question computer test I must pass before the checkride. The same knowledge comes up in the checkride discussion.' },
    { id: 'w3', prompt: 'Here’s what I’ll learn at flight school…', model: 'How to fly the airplane with an instructor: maneuvers, takeoffs and landings, my first solo, cross-country and night flights, and preparing for the checkride flight with an examiner.' },
  ];

  const PARTS = [
    { q: 'What could I do as a private pilot?', short: 'What could I do?' },
    { q: 'How does someone become a pilot?', short: 'How do people become pilots?' },
    { q: 'What’s the difference between the written exam and the checkride?', short: 'Written test or checkride?' },
    { q: 'Quick check', short: 'Quick check' },
  ];

  // ---------- SECTION 1 view ----------
  let $root = null, revisitFrom = null;
  function renderSection($main, key, sub) {
    document.documentElement.classList.remove('is-home'); homeOff?.(); homeOff = null;
    const sec = resolve(key ?? 1);
    if (!sec) { $main.innerHTML = `<section class="page"><h1>Not found</h1><p>There’s no section called that.</p><p><a class="btn" href="${secHref('becoming')}">Go to section 1</a></p></section>`; return; }
    if (sec.id !== 'becoming') return renderPage($main, sec);
    const st = s1();
    if (sub != null && !isNaN(sub)) st.part = Math.max(0, Math.min(3, sub - 1));
    $main.innerHTML = `<div class="s1" data-section="becoming">
      ${secTop('becoming')}
      <div id="sec-finish">${finishHTML(sec)}</div>
      <section class="way" aria-labelledby="way-h"><h2 id="way-h">${esc(window.AA_PAGES.becoming.lead)}</h2><div id="way-steps">${stepsHTML(sec)}</div>
        <p class="ck-count">Passing the test finishes this section. You can go back to any step. Your progress is saved in this browser.</p></section>
      <div class="s1-main">
      <nav class="parts s1-head" id="s1-parts" aria-label="Parts of this section"><ol id="parts"></ol></nav>
      <div class="stage" id="stage" aria-live="polite"></div>
      <details class="sources-panel"><summary>Sources</summary>
        <p>Checked against FAA sources on December 2, 2026. Rules change; your instructor and the FAA’s own publications have the final word.</p>
        <ul>${Object.values(SRC).map(([t, u]) => `<li><a href="${u}" rel="noopener" target="_blank">${esc(t)}</a></li>`).join('')}</ul>
      </details>
      </div>
      ${sectionNav('becoming')}
    </div>`;
    $root = $main;
    drawParts(); showPart(st.part, { initial: true });

    window.scrollTo(0, 0);
  }

  // the three steps at the top of Section 1: Study opens the first part that is not done, Test the five questions
  function toParts() { document.getElementById('s1-parts').scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' }); const h2 = document.querySelector('#stage h2'); h2?.setAttribute('tabindex', '-1'); h2?.focus({ preventScroll: true }); }
  function wireS1() {
    const study = document.getElementById('s1-go'), test = document.getElementById('s1-test');
    study.addEventListener('click', () => { const pr = s1Progress(), k = pr.parts.slice(0, 3).findIndex((x) => !x); showPart(k < 0 ? 0 : k, { initial: true }); setHash(s1().part); toParts(); });
    test.addEventListener('click', () => { const st = s1(); if (s1Best() != null && CHECK.every((q) => st.check[q.id]) && !testOf('becoming').pass) { st.check = {}; save(); } showPart(3, { initial: true }); setHash(3); toParts(); });
  }
  const setHash = (i) => history.replaceState(null, '', `${location.pathname}${location.search}#part-${i + 1}`);
  function drawSteps() { const s = byId('becoming'), a = document.getElementById('way-steps'); if (!a) return; a.innerHTML = stepsHTML(s); document.getElementById('sec-finish').innerHTML = finishHTML(s); wireS1(); }
  function drawParts() {
    const st = s1(), pr = s1Progress();
    document.getElementById('parts').innerHTML = PARTS.map((p, i) => `<li><button type="button" data-part="${i}" aria-label="${i + 1}. ${esc(p.short)}${pr.parts[i] ? ', done' : ''}" ${i === st.part ? 'aria-current="step"' : ''} class="${pr.parts[i] ? 'done' : ''}"><i aria-hidden="true">${pr.parts[i] ? '✓' : i + 1}</i><span>${esc(p.short)}</span></button></li>`).join('');
    drawSteps();
    document.querySelectorAll('#parts [data-part]').forEach(b => b.addEventListener('click', () => { revisitFrom = null; showPart(Number(b.dataset.part)); }));
  }

  function showPart(i, { initial = false, focusItem = null } = {}) {
    const st = s1(), dir = i >= st.part ? 1 : -1;
    st.part = i; save();
    if (!initial) setHash(i);
    drawParts();
    const stage = document.getElementById('stage');
    stage.innerHTML = '';
    const view = [partScenarios, partPath, partSort, partCheck][i](focusItem);
    stage.appendChild(view);
    if (revisitFrom && i !== 3) {
      stage.prepend(h(`<div class="back-bar">You’re revisiting this for ${esc(revisitFrom.label)}. <button class="btn small" type="button" id="back-check">Back to the quick check</button></div>`));
      document.getElementById('back-check').addEventListener('click', () => { const k = revisitFrom.q; revisitFrom = null; showPart(3, { focusItem: k }); });
    }
    animate(stage, [{ opacity: 0, transform: `translateX(${dir * 24}px)` }, { opacity: 1, transform: 'none' }]);
    if (!initial) { stage.querySelector('h2')?.setAttribute('tabindex', '-1'); stage.querySelector('h2')?.focus({ preventScroll: true }); document.getElementById('s1-parts').scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' }); }
  }
  const nextPartBtn = (i, text) => `<div class="part-next"><button class="btn" type="button" data-go="${i}">${esc(text)}<svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18"><path d="M3 9h11M10 4l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.2"/></svg></button></div>`;
  const wireNext = (el) => el.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => showPart(Number(b.dataset.go))));
  const srcLine = (ids) => `<p class="src-line">Rule: ${cite(...ids)}</p>`;

  // ----- Part 1: scenarios, one decision at a time -----
  function partScenarios(focusItem) {
    const st = s1();
    const el = h(`<section class="part p1"><h2>${esc(PARTS[0].q)}</h2><p class="part-sub">Predict whether each situation fits a private pilot certificate.</p><div id="scen"></div><div id="scen-sum"></div></section>`);
    const box = el.querySelector('#scen');
    let idx = focusItem ? SCENARIOS.findIndex(s => s.id === focusItem) : st.scenAt;
    if (idx < 0 || idx >= SCENARIOS.length) idx = SCENARIOS.findIndex(s => !st.scen[s.id]);
    function draw(k, animateIn) {
      const s = SCENARIOS[k], pick = st.scen[s.id];
      st.scenAt = k; save();
      const dots = SCENARIOS.map((x, j) => `<button type="button" class="dot ${st.scen[x.id] ? (st.scen[x.id] === x.answer ? 'right' : 'wrong') : ''} ${j === k ? 'cur' : ''}" data-k="${j}" aria-label="Situation ${j + 1}: ${esc(x.title)}${st.scen[x.id] ? ' (answered)' : ''}"></button>`).join('');
      const card = h(`<div class="scard">
        <div class="scard-top"><span class="count">Situation ${k + 1} of ${SCENARIOS.length}</span><span class="dots">${dots}</span></div>
        ${scene(s.scene, s.label)}
        <h3>${esc(s.title)}</h3><p class="stext">${esc(s.text)}</p>
        <p class="ask">Can a private pilot do this?</p>
        <div class="choice2" role="group" aria-label="Your prediction">
          <button type="button" class="pick" data-v="yes" ${pick ? 'disabled' : ''}>Yes, allowed</button>
          <button type="button" class="pick" data-v="no" ${pick ? 'disabled' : ''}>No, not allowed</button>
        </div>
        <div class="reveal" id="reveal"></div>
      </div>`);
      box.innerHTML = ''; box.appendChild(card);
      card.querySelectorAll('.dot').forEach(d => d.addEventListener('click', () => draw(Number(d.dataset.k), true)));
      card.querySelectorAll('.pick').forEach(b => b.addEventListener('click', () => { st.scen[s.id] = b.dataset.v; save(); showReveal(card, s, true); drawParts(); summary(); }));
      if (pick) showReveal(card, s, false);
      if (animateIn) animate(card, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }]);
    }
    function showReveal(card, s, fresh) {
      const pick = st.scen[s.id], right = pick === s.answer;
      card.querySelectorAll('.pick').forEach(b => { b.disabled = true; b.classList.toggle('chosen', b.dataset.v === pick); b.classList.toggle('correct', b.dataset.v === s.answer); });
      const k = SCENARIOS.indexOf(s), nextK = SCENARIOS.findIndex(x => !st.scen[x.id]);
      const r = card.querySelector('#reveal');
      r.innerHTML = `<div class="verdict-box ${right ? 'ok' : 'no'}">
        <p class="v"><span class="badge-ans ${s.answer}">${s.answer === 'yes' ? 'Allowed' : 'Not allowed'}</span>${right ? 'Your prediction was right.' : 'Your prediction was off. Worth remembering.'}</p>
        <p class="why">${esc(s.why)}</p>
        <details><summary>More detail</summary><p>${esc(s.more)}</p>${srcLine(s.src)}</details>
      </div>
      ${nextK >= 0 ? `<button class="btn small" type="button" id="next-s">Next situation</button>` : ''}`;
      if (fresh) animate(r, [{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }]);
      r.querySelector('#next-s')?.addEventListener('click', () => draw(nextK, true));
      if (fresh) r.querySelector('.verdict-box').setAttribute('tabindex', '-1'), r.querySelector('.verdict-box').focus({ preventScroll: true });
    }
    function summary() {
      const sum = el.querySelector('#scen-sum');
      if (!SCENARIOS.every(s => st.scen[s.id])) { sum.innerHTML = ''; return; }
      const col = (ans) => SCENARIOS.filter(s => s.answer === ans).map(s => `<li>${esc(s.short)}</li>`).join('');
      sum.innerHTML = `<div class="sum">
        <h3>What you found</h3>
        <div class="sum-cols"><div class="can"><b>A private pilot can</b><ul>${col('yes')}<li>Fly at night after the required night training</li></ul></div>
        <div class="cant"><b>Needs more than a private certificate</b><ul>${col('no')}</ul></div></div>
        <p class="key">In one line: <strong>fly for yourself and your friends, share costs fairly, never for pay, and stay out of the clouds until you add an instrument rating.</strong></p>
        <details><summary>And before the certificate?</summary><p>As a student pilot you can fly solo once your instructor signs you off, but you can’t carry any passengers.</p>${srcLine(['61.89'])}</details>
      </div>${nextPartBtn(1, 'Next: How does someone become a pilot?')}`;
      wireNext(sum);
      animate(sum.firstElementChild, [{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
    }
    draw(idx, false); summary();
    return el;
  }

  // ----- Part 2: the two-track path -----
  function partPath(focusItem) {
    const st = s1();
    const el = h(`<section class="part p2"><h2>${esc(PARTS[1].q)}</h2>
      <p class="part-sub">Two tracks run side by side and meet at the checkride. Select any milestone.</p>
      <div class="legend"><span class="lg g">Ground study</span><span class="lg f">Flight training</span><span class="lg web">This website helps</span></div>
      <div class="path-wrap">
        <div class="lanes" role="group" aria-label="Milestones">
          <div class="lane-label g" aria-hidden="true">Ground study</div><div class="lane-label f" aria-hidden="true">Flight training</div>
          <div class="lane-rail g" aria-hidden="true"></div><div class="lane-rail f" aria-hidden="true"></div>
          <p class="lane-note">Study at your own pace. Take the test whenever you’re ready, as long as it’s before the checkride.</p>
          ${MILESTONES.map(m => `<button type="button" class="ms ${m.lane} help-${m.helps}" data-id="${m.id}" style="grid-row:${m.row + 1};grid-column:${m.lane === 'g' ? '1' : m.lane === 'f' ? '2' : '1 / span 2'}" aria-pressed="false">
            <span class="ms-dot" aria-hidden="true"></span><span class="ms-t">${esc(m.short)}</span>${m.helps === 'yes' ? '<span class="ms-web">This website</span>' : ''}</button>`).join('')}
        </div>
        <aside class="ms-panel" id="ms-panel" aria-live="polite"><p class="ms-empty">Select a milestone to see what happens, why it matters, and where it happens.</p></aside>
      </div>
      <div id="tf"></div></section>`);
    const panel = el.querySelector('#ms-panel');
    function select(id, scroll) {
      const m = M[id];
      if (!st.seen.includes(id)) { st.seen.push(id); save(); }
      const needs = m.need || [], after = m.after || [];
      const unlocks = MILESTONES.filter(x => (x.need || []).includes(id)).map(x => x.id);
      el.querySelectorAll('.ms').forEach(b => {
        const i = b.dataset.id;
        b.setAttribute('aria-pressed', i === id ? 'true' : 'false');
        b.classList.toggle('is-need', needs.includes(i)); b.classList.toggle('is-after', after.includes(i)); b.classList.toggle('is-unlock', unlocks.includes(i));
        b.classList.toggle('seen', st.seen.includes(i));
      });
      const chips = (ids, cls) => ids.map(i => `<button type="button" class="chip ${cls}" data-jump="${i}">${esc(M[i].short)}</button>`).join(' ');
      panel.innerHTML = `<button type="button" class="panel-close" aria-label="Close details">×</button>
        <h3>${esc(m.title)}</h3>
        <dl>
          <dt>What happens</dt><dd>${esc(m.what)}</dd>
          <dt>Why it matters</dt><dd>${esc(m.why)}</dd>
          <dt>Where</dt><dd>${esc(m.where)}</dd>
        </dl>
        <p class="web-line help-${m.helps}"><b>${m.helps === 'yes' ? 'This website helps' : m.helps === 'part' ? 'This website helps partly' : 'Outside this website'}</b> ${esc(m.helpText)}</p>
        ${needs.length ? `<p class="rel"><span class="rel-k need">Must come first</span> ${chips(needs, 'need')}</p>` : ''}
        ${after.length ? `<p class="rel"><span class="rel-k after">Usually comes after</span> ${chips(after, 'after')}</p>` : ''}
        ${m.notNeeded ? `<p class="rel not"><span class="rel-k">Not needed first</span> ${esc(m.notNeeded)}</p>` : ''}
        ${m.also ? `<p class="rel">${esc(m.also)}</p>` : ''}
        ${m.note ? `<p class="note">${esc(m.note)}</p>` : ''}
        ${srcLine(m.src)}`;
      panel.classList.add('has');
      panel.querySelector('.panel-close').addEventListener('click', () => { panel.classList.remove('has'); el.querySelector('.path-wrap').style.paddingBottom = ''; el.querySelector(`.ms[data-id="${id}"]`).focus(); });
      panel.querySelectorAll('[data-jump]').forEach(c => c.addEventListener('click', () => { select(c.dataset.jump, false); el.querySelector(`.ms[data-id="${c.dataset.jump}"]`).focus({ preventScroll: true }); }));
      animate(panel, [{ opacity: .3, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220 });
      // On a phone the details slide up as a bottom sheet: leave room under the path and keep the chosen milestone above the sheet.
      if (matchMedia('(max-width: 760px)').matches) {
        const ph = panel.offsetHeight, wrap = el.querySelector('.path-wrap'), b = el.querySelector(`.ms[data-id="${id}"]`);
        wrap.style.paddingBottom = ph + 'px';
        const r = b.getBoundingClientRect(), limit = innerHeight - ph - 12;
        if (r.bottom > limit) window.scrollBy({ top: r.bottom - limit, behavior: reduced() ? 'auto' : 'smooth' });
      }
      drawTF(); drawParts();
    }
    el.querySelectorAll('.ms').forEach(b => { b.classList.toggle('seen', st.seen.includes(b.dataset.id)); b.addEventListener('click', () => select(b.dataset.id, true)); });
    el.addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel.classList.contains('has') && matchMedia('(max-width: 760px)').matches) panel.querySelector('.panel-close').click(); });

    function drawTF() {
      const box = el.querySelector('#tf');
      if (st.seen.length < 3) { box.innerHTML = `<p class="gate">Explore at least 3 milestones, then test your picture of the path. <span>${st.seen.length} of 3</span></p>`; return; }
      if (box.dataset.ready) return refreshTF(box);
      box.dataset.ready = '1';
      box.innerHTML = `<div class="tfs"><h3>Test your picture</h3>${TF.map(t => `<div class="tf" data-id="${t.id}"><p>${esc(t.text)}</p>
        <div class="choice2 small" role="group" aria-label="True or false"><button type="button" class="pick" data-v="true">True</button><button type="button" class="pick" data-v="false">False</button></div><div class="tf-fb"></div></div>`).join('')}</div><div id="p2next"></div>`;
      box.querySelectorAll('.tf').forEach(div => div.querySelectorAll('.pick').forEach(b => b.addEventListener('click', () => {
        st.tf[div.dataset.id] = b.dataset.v === 'true'; save(); refreshTF(box, div.dataset.id); drawParts();
      })));
      refreshTF(box);
      animate(box, [{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
    }
    function refreshTF(box, fresh) {
      TF.forEach(t => {
        const div = box.querySelector(`.tf[data-id="${t.id}"]`), v = st.tf[t.id];
        if (v == null) return;
        div.querySelectorAll('.pick').forEach(b => { b.disabled = true; b.classList.toggle('chosen', (b.dataset.v === 'true') === v); b.classList.toggle('correct', (b.dataset.v === 'true') === t.answer); });
        const fb = div.querySelector('.tf-fb');
        if (!fb.innerHTML) {
          fb.innerHTML = `<p class="${v === t.answer ? 'ok' : 'no'}">${esc(t.why)} <button type="button" class="link-btn" data-show="${t.show}">Show on the path</button></p>`;
          fb.querySelector('[data-show]').addEventListener('click', () => { select(t.show, false); const b = el.querySelector(`.ms[data-id="${t.show}"]`); b.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' }); b.focus({ preventScroll: true }); });
          if (fresh === t.id) animate(fb, [{ opacity: 0 }, { opacity: 1 }]);
        }
      });
      const nx = box.querySelector('#p2next');
      if (TF.every(t => st.tf[t.id] != null) && !nx.innerHTML) { nx.innerHTML = nextPartBtn(2, 'Next: Written exam or checkride?'); wireNext(nx); }
    }
    if (focusItem) setTimeout(() => select(focusItem, false)); else drawTF();
    return el;
  }

  // ----- Part 3: sort examples into the two tests -----
  function partSort() {
    const st = s1();
    const el = h(`<section class="part p3"><h2>${esc(PARTS[2].q)}</h2>
      <p class="part-sub">Where does each example happen? Choose a test for each card.</p>
      <div class="sort">
        <div class="deck" id="deck" aria-live="polite"></div>
        <div class="bins">
          <div class="bin kt"><button type="button" class="bin-btn" data-bin="kt"><b>Knowledge test</b><small>Computer · testing center · multiple choice</small></button><ul class="bin-list" data-list="kt" aria-label="Sorted into the knowledge test"></ul></div>
          <div class="bin pt"><button type="button" class="bin-btn" data-bin="pt"><b>Practical test</b><small>The checkride, with an examiner</small></button>
            <div class="halves"><div class="half"><em>On the ground (discussion)</em><ul class="bin-list" data-list="ground" aria-label="Practical test, on the ground"></ul></div><div class="half"><em>In the airplane (flying)</em><ul class="bin-list" data-list="air" aria-label="Practical test, in the airplane"></ul></div></div></div>
        </div>
        <div class="sort-fb" id="sort-fb" aria-live="polite"></div>
      </div><div id="p3sum"></div></section>`);
    const deck = el.querySelector('#deck'), fb = el.querySelector('#sort-fb');
    const placed = () => CARDS.filter(c => st.sorted[c.id]);
    function fillBins() {
      ['kt', 'ground', 'air'].forEach(k => {
        el.querySelector(`[data-list="${k}"]`).innerHTML = placed().filter(c => c.answer === k).map(c => `<li class="${(st.sorted[c.id] === 'kt') === (c.answer === 'kt') ? 'ok' : 'moved'}">${esc(c.text)}</li>`).join('');
      });
    }
    function current() { return CARDS.find(c => !st.sorted[c.id]); }
    function drawCard() {
      const c = current();
      el.querySelectorAll('.bin-btn').forEach(b => { b.disabled = !c; });
      if (!c) { deck.innerHTML = `<p class="deck-done">All ${CARDS.length} sorted.</p>`; summary(); return; }
      deck.innerHTML = `<div class="sortcard" id="sortcard"><span class="count">Card ${placed().length + 1} of ${CARDS.length}</span><p>${esc(c.text)}</p></div>`;
      animate(deck.firstElementChild, [{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 220 });
    }
    el.querySelectorAll('.bin-btn').forEach(b => b.addEventListener('click', () => {
      const c = current(); if (!c) return;
      const pick = b.dataset.bin, right = (pick === 'kt') === (c.answer === 'kt');
      st.sorted[c.id] = pick; save();
      // fly the card into the list where it belongs, so the student sees where it landed
      const from = deck.firstElementChild?.getBoundingClientRect();
      fillBins();
      const li = Array.from(el.querySelectorAll(`[data-list="${c.answer}"] li`)).pop();
      if (from && li && !reduced()) { const to = li.getBoundingClientRect(); li.animate([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(1.1)`, opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' }); }
      fb.innerHTML = `<p class="${right ? 'ok' : 'no'}"><b>${right ? 'Right.' : `Not quite: it’s the ${c.answer === 'kt' ? 'knowledge test' : 'practical test'}.`}</b> ${esc(c.why)} <span class="where">→ ${esc(BIN[c.answer])}</span></p>`;
      drawCard(); drawParts();
      el.querySelector(current() ? '.bin-btn[data-bin="kt"]' : '#p3sum h3')?.focus?.({ preventScroll: true });
    }));
    function summary() {
      const box = el.querySelector('#p3sum');
      if (box.innerHTML) return;
      box.innerHTML = `<div class="sum compare">
        <h3 tabindex="-1">Two different tests</h3>
        <div class="cmp">
          <div><b>Knowledge test</b><span>“the written”</span><ul><li>60 multiple-choice questions on a computer</li><li>2 hours · 70% to pass · age 15+</li><li>At an FAA-authorized testing center</li><li>Needs an instructor’s endorsement</li></ul></div>
          <div><b>Practical test</b><span>“the checkride”</span><ul><li><strong>Talk:</strong> a discussion with the examiner on the ground</li><li><strong>Fly:</strong> maneuvers, takeoffs, and landings in the airplane</li><li>Graded against the FAA’s Airman Certification Standards</li><li>Knowledge test passed first</li></ul></div>
        </div>
        <p class="key">The checkride isn’t only flying. <strong>It always includes both a discussion and a flight.</strong></p>
        ${srcLine(['matrix', 'acs'])}
      </div>${nextPartBtn(3, 'Next: Quick check')}`;
      wireNext(box);
      animate(box.firstElementChild, [{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
    }
    fillBins(); drawCard();
    if (!current()) summary();
    return el;
  }

  // ----- Part 4: quick check with fresh examples, then "say it in your own words" -----
  function partCheck(focusItem) {
    const st = s1();
    const el = h(`<section class="part p4"><h2>Quick check</h2><p class="part-sub">Five new examples. A missed question links straight back to the idea it tests.</p><div id="qbox"></div><div id="words"></div></section>`);
    const qbox = el.querySelector('#qbox');
    let at = CHECK.findIndex(q => !st.check[q.id]);
    function draw(k) {
      if (k < 0) return finish();
      const q = CHECK[k], pick = st.check[q.id];
      const card = h(`<div class="qcard"><div class="scard-top"><span class="count">Question ${k + 1} of ${CHECK.length}</span><span class="dots">${CHECK.map((x, j) => `<span class="dot ${st.check[x.id] ? (st.check[x.id] === x.answer ? 'right' : 'wrong') : ''} ${j === k ? 'cur' : ''}"></span>`).join('')}</span></div>
        <fieldset><legend>${esc(q.prompt)}</legend>
        <div class="qopts">${Object.entries(q.choices).map(([L, t]) => `<button type="button" class="qopt" data-v="${L}" ${pick ? 'disabled' : ''}><span class="letter">${L.toUpperCase()}</span><span>${esc(t)}</span></button>`).join('')}</div></fieldset>
        <div class="qfb"></div></div>`);
      qbox.innerHTML = ''; qbox.appendChild(card);
      card.querySelectorAll('.qopt').forEach(b => b.addEventListener('click', () => { st.check[q.id] = b.dataset.v; save(); result(card, q, true); drawParts(); }));
      if (pick) result(card, q, false);
      animate(card, [{ opacity: 0, transform: 'translateX(16px)' }, { opacity: 1, transform: 'none' }]);
    }
    function result(card, q, fresh) {
      const pick = st.check[q.id], right = pick === q.answer, k = CHECK.indexOf(q);
      card.querySelectorAll('.qopt').forEach(b => { b.disabled = true; b.classList.toggle('chosen', b.dataset.v === pick); b.classList.toggle('correct', b.dataset.v === q.answer); });
      const nextK = CHECK.findIndex(x => !st.check[x.id]);
      const f = card.querySelector('.qfb');
      f.innerHTML = `<div class="verdict-box ${right ? 'ok' : 'no'}"><p class="v">${right ? 'Correct.' : 'Not quite.'}</p><p>${esc(right ? q.why[pick].replace(/^Right\.\s*/, '') : q.why[pick])}</p>${right ? '' : `<p><b>The answer is ${q.answer.toUpperCase()}.</b> ${esc(q.why[q.answer].replace(/^Right\.\s*/, ''))}</p>`}
        <div class="btn-row">${right ? '' : `<button class="btn small ghost" type="button" data-revisit>Revisit ${esc(q.revisit.label)}</button>`}
        ${nextK >= 0 ? `<button class="btn small" type="button" data-next>Next question</button>` : `<button class="btn small" type="button" data-finish>See your results</button>`}</div></div>`;
      f.querySelector('[data-revisit]')?.addEventListener('click', () => { revisitFrom = { label: 'question ' + (k + 1), q: k }; showPart(q.revisit.part, { focusItem: q.revisit.item }); });
      f.querySelector('[data-next]')?.addEventListener('click', () => draw(nextK));
      f.querySelector('[data-finish]')?.addEventListener('click', finish);
      if (fresh) { animate(f, [{ opacity: 0 }, { opacity: 1 }]); f.querySelector('.verdict-box').setAttribute('tabindex', '-1'); f.querySelector('.verdict-box').focus({ preventScroll: true }); }
    }
    function finish() {
      const score = CHECK.filter(q => st.check[q.id] === q.answer).length;
      const missed = CHECK.filter(q => st.check[q.id] !== q.answer), need = Math.ceil(CHECK.length * PASS), pass = score >= need;
      if (st.best == null || score > st.best) st.best = score;
      if (pass) st.done = true;
      save(); drawParts();
      qbox.innerHTML = `<div class="results"><p class="score"><b>${score} of ${CHECK.length}</b> right.</p>
        <p class="passline ${pass ? 'ok' : 'no'}">${pass ? `<b>Passed.</b> 70 percent finishes this section, and you have it.` : `<b>Not yet.</b> You need ${need} of ${CHECK.length} (70 percent) to finish this section. Go back over ${missed.length === 1 ? 'the one' : 'the ones'} you missed, then try again.`}</p>
        ${missed.length ? `<p>Worth another look:</p><ul class="missed">${missed.map(q => `<li><button type="button" class="link-btn" data-q="${q.id}">${esc(q.revisit.label)}</button></li>`).join('')}</ul>` : ''}
        <button type="button" class="${pass ? 'link-btn' : 'btn'}" id="retake">Try the five questions again</button></div>`;
      qbox.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => { const q = CHECK.find(x => x.id === b.dataset.q); revisitFrom = { label: 'your results', q: 'results' }; showPart(q.revisit.part, { focusItem: q.revisit.item }); }));
      qbox.querySelector('#retake').addEventListener('click', () => { st.check = {}; save(); drawParts(); el.querySelector('#words').innerHTML = ''; draw(0); });
      words(pass);
    }
    function words(pass) {
      const box = el.querySelector('#words'), next = SECTIONS[1];
      box.innerHTML = `<div class="words"><h3>Say it in your own words</h3><p class="part-sub">Type or just say each one out loud, then compare.</p>
        ${WORDS.map(w => `<div class="word"><label for="${w.id}">${esc(w.prompt)}</label><textarea id="${w.id}" rows="2">${esc(st.words[w.id] || '')}</textarea>
          <details><summary>Compare with ours</summary><p>${esc(w.model)}</p></details></div>`).join('')}
        ${pass ? `<div class="done-panel"><h3>Section 1 is finished</h3><p>Next up is <b>${esc(next.title)}</b>.</p>
        <div class="btn-row"><a class="btn go" href="${secHref(next.id)}">Go to Section 2</a><a class="btn ghost" href="#/">Back to the course</a></div></div>` : ''}</div>`;
      box.querySelectorAll('textarea').forEach(t => t.addEventListener('input', () => { st.words[t.id] = t.value; save(); }));
      animate(box.firstElementChild, [{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
    }
    if (focusItem === 'results' || (focusItem == null && at < 0)) finish(); else draw(focusItem != null ? focusItem : at);
    return el;
  }

  return { SECTIONS, resolve, secHref, isDev, renderHome, renderSection, outlineHTML, placeOf: (id) => placeOf(byId(id)), nextStep, progress: s1Progress, reset: () => { P = {}; try { localStorage.removeItem(KEY); } catch (e) {} } };
})();
