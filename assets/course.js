/* Aviation Academy: the self-paced course: outline, home page and the section pages.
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

  // ---------- the course outline ----------
  // Each section keeps a stable id, so its saved progress and its links follow it whenever the order changes. The number a
  // student sees is only its place in this list (December 5, 2026 order).
  const SECTIONS = [
    { id: 'becoming', title: 'Becoming a private pilot', about: 'What you may do, the papers that you and the airplane need, and how to stay allowed to fly.', built: true },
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
    { id: 'maneuvers', title: 'Flying exercises', about: 'Takeoff, traffic pattern, landing, slow flight, stalls, spins, steep turns, short fields, instruments. You see them flown, then you fly them in 3D.', built: true },
  ].map((s, i) => ({ ...s, n: i + 1 }));
  const byId = (id) => SECTIONS.find((s) => s.id === id);
  const num = (id) => byId(id).n;
  // "#/course/3" or "#/course/flight": the number is the place in today's order, the id never changes
  // every section page has an address of its own, course/<id>/ (made by scripts/build-pages.mjs), so a link to it can be
  // shared with its own title and picture; the old #/course/3 links are sent on to it (assets/site.js)
  const secHref = (id) => `course/${id}/`;
  const resolve = (key) => (/^\d+$/.test(String(key)) ? SECTIONS.find((s) => s.n === Number(key)) : byId(String(key))) || null;

  // Section 1 until December 2026: three short parts and five questions, on its own page. What a student did there still counts:
  // the test when it was passed, and the exercises that live on in the new Study (walkaround/src/becoming/ui.js reads the same).
  const OLD_ANSWERS = { k1: 'b', k2: 'c', k3: 'b', k4: 'a', k5: 'b' };
  function oldFirst() {
    const st = P.s1 || {}, n = (o) => Object.keys(o || {}).length, c = st.check || {}, ids = Object.keys(OLD_ANSWERS);
    const now = ids.every((k) => c[k]) ? ids.filter((k) => c[k] === OLD_ANSWERS[k]).length : null;
    return { best: st.best == null && now == null ? null : Math.max(st.best ?? 0, now ?? 0), done: [n(st.scen) >= 4, n(st.tf) >= 3, n(st.sorted) >= 6, n(st.words) >= 3].filter(Boolean).length };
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
    if (id === 'becoming') { d = f.study ? Object.keys(f.study).length : oldFirst().done; n = BECOMING_STEPS; what = 'exercises'; }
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
    else if (id === 'maneuvers') { d = Object.keys(f.study || {}).length; n = MANEUVER_STEPS; what = 'exercises'; }
    return { d: Math.min(d, n), n, what };
  }
  // Test: the best score so far. from: the shortest test that counts (a test stopped early never finishes a section)
  function testOf(id) {
    const f = PROGRESS[id]?.();
    const score = (right, of, from = 1) => { const full = of >= from; return { taken: true, full, pct: right / of, pass: full && right / of >= PASS, best: `${right} of ${of}`, need: Math.ceil(of * PASS - 1e-9), of }; };
    const none = { taken: false, pass: false };
    if (id === 'becoming') { const old = oldFirst().best, was = old == null ? none : score(old, 5), is = f.testBest != null ? score(f.testBest, BECOMING_QS) : none; return is.pass || (is.taken && !was.pass) ? is : was.pass ? was : none; }
    if (id === 'basics') return f.best ? score(f.best.right, f.best.of, BASICS_PARTS) : none;
    if (id === 'flight') return f.best ? score(f.best.right, f.best.of, 12) : none;
    if (id === 'systems') return f.best ? score(f.best.right, f.best.of, 16) : none;
    if (id === 'performance') return f.best?.full != null ? score(Math.round(f.best.full * 50), 50) : none;
    if (id === 'weather') return f.best != null ? score(Math.round(f.best * 50), 50) : none;
    if (id === 'airports') return f.testBest != null ? score(f.testBest, 50) : none;
    if (id === 'airspace') return f.testBest != null ? score(f.testBest, AIRSPACE_QS) : none;
    if (id === 'navigation') return f.testBest != null ? score(f.testBest, NAV_QS) : none;
    if (id === 'judgment') return f.testBest ? score(f.testBest.right, f.testBest.of) : none;
    if (id === 'maneuvers') return f.testBest != null ? score(f.testBest, MANEUVER_QS) : none;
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
    if (id === 'becoming') return f.test && !f.test.done ? [n(f.test.answers), BECOMING_QS] : null;
    if (id === 'basics') return f.run && f.run.done > 0 && f.run.done < BASICS_PARTS ? [f.run.done, BASICS_PARTS] : null;
    if (id === 'performance') return f.run && f.run.kind === 'full' ? [f.run.i, f.run.ids.length] : null;
    if (id === 'weather') return f.run ? [n(f.run.ans), f.run.order.length] : null;
    if (id === 'airports') return f.test && !f.test.done ? [n(f.test.res), 50] : null;
    if (id === 'airspace') return f.test && !f.test.done ? [n(f.test.answers), AIRSPACE_QS] : null;
    if (id === 'navigation') return f.test && !f.test.done ? [n(f.test.answers), NAV_QS] : null;
    if (id === 'judgment') return f.exam && !f.exam.done ? [n(f.exam.result), f.exam.ids.length] : null;
    if (id === 'maneuvers') return f.test && !f.test.done ? [n(f.test.answers), MANEUVER_QS] : null;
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
  // and the views of the airplane. Then the twelve sections, each on its own color with a picture made from the course's
  // own 3D models (walkaround/capture-home.cjs), the Section 5 preview, and the two flying pages.
  const SEC_PIC = { becoming: 'The Cessna lined up on a runway in the early sun, beside an orange windsock', basics: 'The Cessna parked on a small round world, its ailerons, elevator and rudder in orange and deflected', flight: 'The Cessna flying over a small round world, with arrows for lift, weight, thrust and drag',
    systems: 'The Cessna parked with its top cowling off, showing the engine', performance: 'The Cessna balanced on a wedge under its center of gravity, two bags beside it', weather: 'A small Cessna beside a towering cumulus cloud over farmland',
    airports: 'The course’s towered airport on a small round world, radio rings spreading from the tower to a Cessna holding short', airspace: 'Rings of controlled airspace stacked over an airport, with a Cessna beneath the outer shelf', navigation: 'An orange course line over farmland, with a barn, a silo and a water tower as checkpoints',
    judgment: 'The Cessna on the ramp with a thunderstorm building behind it', planning: 'A dashed route between two airports, with checkpoints along the way', maneuvers: 'The Cessna in a steep turn around a red barn, with the circle it has flown', explore: 'The Cessna parked with the pilot’s door open', test: 'The Cessna on short final for runway 36, flaps down' };
  // each section's own color: the sky behind its picture, and the ink that reads on it
  const SEC_SKY = { becoming: '#FFC46B', basics: '#8CCBF2', flight: '#DCEEF8', systems: '#39454F', performance: '#FF8244', weather: '#5AA5E3', airports: '#FFD84D', airspace: '#12407A', navigation: '#F4E3A6', judgment: '#B7C2CB', planning: '#8CCBF2', maneuvers: '#63C5B5', explore: '#8CCBF2', test: '#FF8A4C' };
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
          <span class="sc-pic">${i === SECTIONS.length - 1 ? `<picture><source media="(min-width: 640px)" srcset="assets/home/sec-${s.id}-w.webp">` : ''}${picHTML(s.id, big ? '(min-width: 1000px) 48vw, 94vw' : '(min-width: 1000px) 32vw, (min-width: 640px) 47vw, 94vw', `alt="${esc(SEC_PIC[s.id] || '')}" loading="${i < 2 ? 'eager' : 'lazy'}"`)}${i === SECTIONS.length - 1 ? '</picture>' : ''}</span>`;
      return `<li class="sec-card ${open ? 'open' : 'later'}${fin ? ' done' : ''}" data-sec="${s.id}">${open ? `<a href="${secHref(s.id)}" ${skyOf(s.id)}>${inner}</a>` : `<div aria-disabled="true" ${skyOf(s.id)}>${inner}</div>`}</li>`;
    }).join('')}</ol>`;
  }
  // the next step: Section 1 for a new student, then the first section (in order) that is not finished
  function startHTML(ns) {
    if (!ns.any) return `<div class="start-card"><p class="start-desc">Ground school for the FAA private pilot knowledge test, taught on one 3D Cessna 172 and checked against FAA sources.</p>
          <div class="start-act"><a class="btn go start-btn" href="${secHref('becoming')}">Start section 1</a><span class="start-note"><b>Becoming a private pilot</b> Start here. No experience needed.</span></div></div>`;
    if (!ns.next) return `<div class="start-card course-done"><div class="start-next"><b class="start-h">You have finished the whole course</b><p class="start-desc">All ${SECTIONS.length} sections, each test passed with 70 percent or more. Next, a flight instructor has to check you and sign you off for the FAA test.</p></div>
          <div class="start-act"><a class="btn go start-btn" href="practice-test/">Take a practice test</a><span class="start-note"><b>60 questions, 2 hours</b> Like the FAA’s own test.</span></div></div>`;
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
  // after the sections: the pages that get a student ready for the FAA test, with what this browser remembers about each
  const count = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  function readyHTML() {
    const get = (k) => { try { return JSON.parse(localStorage.getItem(`aviation-academy-${k}-v1`)) || {}; } catch { return {}; } };
    const pt = get('practice'), or = get('oral'), ms = Object.values(get('mistakes').items || {}).filter((x) => !x.known), due = ms.filter((x) => x.due <= Date.now()).length;
    const tests = pt.hist || [], best = tests.length ? Math.max(...tests.map((h) => h.right)) : 0, orals = (or.hist || []).length;
    const rows = [
      ['practice-test/', 'Practice test', '60 questions in 2 hours, with the FAA’s own figures. Then your score by topic, and the lesson for every mistake.', pt.run ? 'A test is open. Go on with it.' : tests.length ? `Your best: ${best} of 60. You need 42.` : ''],
      ['oral-exam/', 'Oral exam', 'An examiner asks, and you answer out loud. Then you see a good answer, and what was missing.', or.run ? 'An exam is open. Go on with it.' : orals ? `${count(orals, 'exam')} done.` : ''],
      ['mistakes/', 'My mistakes', 'Wrong answers from every section. They come back after a few days until you know them.', due ? `${count(due, 'question')} due today.` : ms.length ? `${count(ms.length, 'question')} on the list. None is due today.` : ''],
      ['words/', 'Word list', 'The words of flying in plain English.', ''],
    ];
    return `<section class="ready-band" aria-labelledby="ready-h">
        <figure class="rb-fig"><a href="oral-exam/"><img src="assets/home/ready-l.webp" srcset="assets/home/ready-s.webp 800w, assets/home/ready-l.webp 1600w" sizes="(min-width: 1000px) 57vw, 94vw" width="1600" height="850" alt="The examiner of the oral exam at a desk, with a checklist" loading="lazy" decoding="async"><span class="rb-say">“You are at 3,500 feet, and the engine stops. Go.”</span></a></figure>
        <div class="rb-text"><h2 id="ready-h">Ready for the real test?</h2>
          <ul>${rows.map(([u, n, d, now]) => `<li><a href="${u}"><b>${n}</b><span>${d}</span>${now ? `<em>${now}</em>` : ''}</a></li>`).join('')}</ul></div>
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
        <div class="ahead-head"><h2 id="ahead-h">Twelve sections, in order</h2><p>${openN === SECTIONS.length ? 'From what a certificate lets you do to the exercises of the flight test. All of them are open.' : `${openN} are open now. The rest open one at a time.`}</p></div>
        ${secCardsHTML()}
      </section>
      ${readyHTML()}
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
    becoming: v1('aviation-academy-becoming-v1'),
    basics: () => read('aviation-academy-basics-v1'), flight: () => read('aviation-academy-flight-v1'), systems: () => read('aviation-academy-systems-v1'),
    performance: () => read('aviation-academy-performance-v1'), weather: () => read('aviation-academy-weather-v1'), airports: () => read('aviation-academy-airports-v1'),
    airspace: v1('aviation-academy-airspace-v1'), navigation: v1('aviation-academy-navigation-v1'), judgment: () => read('aviation-academy-judgment-v1'), planning: planningProgress, maneuvers: v1('aviation-academy-maneuvers-v1'),
  };
  // how much Study there is in each app (the apps count the same)
  const BECOMING_STEPS = 50, BECOMING_QS = 50, BASICS_PARTS = 55, FLIGHT_LESSONS = 9, SYSTEMS_LESSONS = 10 /* the final challenge is not counted */, PERFORMANCE_STEPS = 53, WEATHER_STEPS = 85, AIRPORTS_PARTS = 30;
  const AIRSPACE_PARTS = 6, AIRSPACE_QS = 30, NAV_PARTS = 6, NAV_QS = 40, JUDGMENT_CARDS = 16, PLAN_STEPS = 10, PLAN_CAPS = 4, MANEUVER_STEPS = 168, MANEUVER_QS = 45;
  const stepsDone = (f) => Object.values(f.lessons || {}).reduce((n, x) => n + ((x && x.done && x.done.length) || 0), 0);
  const systemsDone = (f) => Object.entries(f.lessons || {}).filter(([k, x]) => x && x.done && k !== 'challenge').length;

  // ---------- a section's page: 1 Watch, 2 Study, 3 Test, then its videos, more practice and its sources ----------
  // What each page says is in assets/sections.js. The step to do now has the orange button.
  const TICK = '<svg class="tick" aria-hidden="true" width="14" height="11" viewBox="0 0 14 11"><path d="M1.5 5.5l4 4L12.5 1.5" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>';
  const btnHTML = (x, label, now) => (x.href ? `<a class="btn enter-btn${now ? ' go' : ''}" id="${x.id}" href="${x.href}">${esc(label)}</a>` : `<button class="btn enter-btn${now ? ' go' : ''}" type="button" id="${x.id}">${esc(label)}</button>`);
  // the short way through the videos, for a student without time for all of them (content/short-way.json)
  function shortWay(s, C, done) {
    const S = C.videos && window[C.videos.mount]?.short?.(); if (!S || !S.n || done) return '';
    return `<button type="button" class="s3-short" id="short-${s.id}">${S.seen === S.n ? `Short way: all ${S.n} watched` : S.seen ? `Short way: ${S.seen} of ${S.n} watched. Go on` : `No time for all? Watch the ${S.n} you must see (${S.min} minutes)`}</button>`;
  }
  // what a student wants to know before a test: how many questions, how many must be right, and about how long (assets/ready/testfacts.js)
  const facts = (id) => { const t = (window.AA_TESTS || {})[id]; return id === 'planning' ? 'Four flights, 70 percent on each to pass. Half an hour to an hour for each' : t ? `${t.n} questions, ${t.need} right to pass, about ${t.min === 60 ? 'an hour' : t.min + ' minutes'}` : '70 percent to pass'; };
  function stepsHTML(s) {
    const C = window.AA_PAGES[s.id], p = placeOf(s), w = p.watch, st = p.study, t = p.test;
    const row = (k, n, name, done, text, bar, btn) => `<li class="step3${done ? ' done' : ''}${p.now === k ? ' now' : ''}" data-step="${k}"><div class="s3-h"><span class="s3-n" aria-hidden="true">${done ? TICK : n}</span><h3>${name}${done ? '<span class="sr"> (done)</span>' : ''}</h3></div><p>${text}</p>${bar}${btn}</li>`;
    const bar = (a, b, words, more = '') => `<div class="s3-p">${b ? `<i class="s3-bar" aria-hidden="true"><i style="width:${pct(a, b)}%"></i></i>` : ''}<span>${esc(words)}</span>${more}</div>`;
    const wDone = w.total > 0 && w.seen === w.total, sDone = st.d >= st.n;
    const watch = w.total
      ? row('watch', 1, 'Watch', wDone, esc(C.watch.text), bar(w.seen, w.total, `${w.seen ? `${w.seen} of ` : ''}${plural(w.total, 'video')}${w.seen ? ' watched' : ', about 2 minutes each'}`, shortWay(s, C, wDone)), btnHTML({ id: 'watch-' + s.id }, w.seen || w.begun ? (wDone ? 'Watch again' : 'Continue watching') : 'Start watching', p.now === 'watch'))
      : row('watch', 1, 'Watch', false, esc(C.watch.none || ''), '', '');
    const study = row('study', 2, 'Study', sDone, esc(C.study.text), bar(st.d, st.n, st.d ? `${st.d} of ${st.n} ${st.what} done` : `${st.n} ${st.what}`), btnHTML(C.study, st.d ? (sDone ? 'Study again' : 'Continue Study') : 'Start Study', p.now === 'study'));
    const line = t.pass ? (s.id === 'planning' ? 'All four passed' : `Passed: ${t.best}`) : p.open && p.open[0] ? `${p.open[0]} of ${p.open[1]} answered${t.taken ? `. Best so far: ${t.best}` : ''}` : t.taken ? (s.id === 'planning' ? `${t.best}` : !t.full ? `Short test: ${t.best}. Take the full one` : `Best so far: ${t.best}. You need ${t.need}`) : facts(s.id);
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
  const videosHTML = (C, s) => (C.videos && VIDEOS[s.id] ? `<section class="bvids" id="${C.videos.id}" aria-labelledby="${C.videos.id}-h">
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
      ${videosHTML(C, s)}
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
    const wire = () => { $main.querySelector('#watch-' + s.id)?.addEventListener('click', () => V.resume(box)); $main.querySelector('#short-' + s.id)?.addEventListener('click', () => V.resume(box, 'short')); };
    if (V) V.mount(box, { onWatched: draw, study: C.study.href });
    // a link to one video: course/airspace/#video-as-1-v2 (Study and the tests use it)
    const linked = () => { const m = /^#video-([\w-]+)(?:@(\d+))?$/.exec(location.hash); if (m && V && box.isConnected) V.openId(box, m[1], m[2] ? +m[2] : null).then((ok) => { if (!ok) box.scrollIntoView({ block: 'start' }); }); };
    linked(); addEventListener('hashchange', linked);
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
  function renderSection($main, key) {
    document.documentElement.classList.remove('is-home'); homeOff?.(); homeOff = null;
    const sec = resolve(key ?? 1);
    if (!sec) { $main.innerHTML = `<section class="page"><h1>Not found</h1><p>There’s no section called that.</p><p><a class="btn" href="${secHref('becoming')}">Go to section 1</a></p></section>`; return; }
    renderPage($main, sec);
  }

  return { SECTIONS, resolve, secHref, isDev, renderHome, renderSection, outlineHTML, placeOf: (id) => placeOf(byId(id)), nextStep, reset: () => { P = {}; try { localStorage.removeItem(KEY); } catch (e) {} } };
})();
