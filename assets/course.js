/* Aviation Academy — the self-paced course: outline, home page, and Section 1.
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

  // developer mode (Settings): every section opens, built or not, without finishing the ones before it
  const isDev = () => { try { return localStorage.getItem('aa-dev') === '1'; } catch { return false; } };

  // the status line of a section, from its own saved progress (the same words in the outline and on the homepage cards)
  function statusOf(s) {
    const pr = s1Progress(), jd = s.id === 'judgment' ? judgmentAnswered() : 0;
    return s.id === 'becoming' ? (pr.done ? 'Complete' : pr.started ? `${pr.count} of 4 parts` : 'Start here') : s.id === 'judgment' ? (jd ? `${jd} answered` : 'Study and guided flight') : s.id === 'basics' ? basicsStatus() : s.id === 'flight' ? flightStatus() : s.id === 'systems' ? systemsStatus() : s.id === 'performance' ? performanceStatus() : s.id === 'weather' ? weatherStatus() : s.id === 'airports' ? airportsStatus() : s.id === 'airspace' ? airspaceStatus() : s.id === 'navigation' ? navigationStatus() : s.id === 'planning' ? planningStatus() : isDev() ? 'Not built yet' : 'Later';
  }
  const finished = (s) => s.built && (s.id === 'becoming' ? s1Progress().done : !!placeOf(s)?.done);
  function outlineHTML({ compact = false } = {}) {
    return `<ol class="outline${compact ? ' compact' : ''}">${SECTIONS.map(s => {
      const open = s.built || isDev();
      const inner = `<span class="wp">${s.n}</span><span class="ot"><b>${esc(s.title)}</b>${compact ? '' : `<span class="oa">${esc(s.about)}</span>`}</span><span class="os">${statusOf(s)}</span>`;
      return `<li class="${open ? 'open' : 'later'}${finished(s) ? ' done' : ''}">${open ? `<a href="#/course/${s.n}">${inner}</a>` : `<div aria-disabled="true">${inner}</div>`}</li>`;
    }).join('')}</ol>`;
  }

  // ---------- where the student is ----------
  // For each open section: started, finished (its test taken; Section 1: its four parts), how much of its Study is done
  // (0..1), and one line in words. Every number comes from the section's own saved progress in this browser.
  function placeOf(s) {
    const of = (d, n, what) => `${d} of ${n} ${what}`;
    switch (s.id) {
      case 'becoming': { const p = s1Progress(); return { started: p.started, done: p.done, frac: p.count / 4, line: p.done ? 'Complete' : of(p.count, 4, 'parts done') }; }
      case 'basics': { const b = basicsProgress(), d = (b.studied || []).length; return { started: d > 0 || !!b.best || !!b.run, done: !!b.best, frac: d / BASICS_PARTS, line: (b.best ? `Best test ${b.best.right} of ${b.best.of}` : of(d, BASICS_PARTS, 'parts studied')) + (b.run && b.run.done > 0 && b.run.done < BASICS_PARTS ? ` · test paused after ${b.run.done} questions` : '') }; }
      case 'flight': { const f = flightProgress(), d = Object.keys(f.studied || {}).length; return { started: d > 0 || !!f.best, done: !!f.best, frac: d / FLIGHT_LESSONS, line: f.best ? `Best test ${f.best.right} of ${f.best.of}` : of(d, FLIGHT_LESSONS, 'lessons studied') }; }
      case 'systems': { const f = systemsProgress(), d = systemsDone(f); return { started: d > 0 || !!f.best || !!Object.keys(f.lessons || {}).length, done: !!f.best, frac: d / SYSTEMS_LESSONS, line: f.best ? `Best test ${f.best.right} of ${f.best.of}` : of(d, SYSTEMS_LESSONS, 'lessons done') }; }
      case 'performance': { const f = performanceProgress(), d = performanceDone(f), b = performanceBest(f); return { started: d > 0 || b != null, done: b != null, frac: d / PERFORMANCE_STEPS, line: b != null ? `Best test ${b}%` : of(d, PERFORMANCE_STEPS, 'Study steps done') }; }
      case 'weather': { const f = weatherProgress(), d = weatherDone(f), b = weatherBest(f); return { started: d > 0 || b != null, done: b != null, frac: d / WEATHER_STEPS, line: b != null ? `Best test ${b}%` : of(d, WEATHER_STEPS, 'Study steps done') }; }
      // Section 7 counts as finished once its Test has a score
      case 'airports': { const f = airportsProgress(), d = airportsDone(f), b = f.testBest; return { started: d > 0 || b != null || !!f.test, done: b != null, frac: b != null ? 1 : d / AIRPORTS_PARTS, line: b != null ? `Best test ${b} of 50` : of(d, AIRPORTS_PARTS, 'Study parts done') }; }
      case 'airspace': { const f = airspaceProgress(), d = airspaceDone(f), b = f.testBest; return { started: d > 0 || b != null || !!f.test, done: b != null, frac: b != null ? 1 : d / AIRSPACE_PARTS, line: b != null ? `Best test ${b} of ${AIRSPACE_QS}` : of(d, AIRSPACE_PARTS, 'Study parts done') }; }
      case 'navigation': { const f = navigationProgress(), d = navigationDone(f), b = f.testBest; return { started: d > 0 || b != null || !!f.test || Object.keys(f.study || {}).length > 0, done: b != null, frac: b != null ? 1 : d / NAV_PARTS, line: b != null ? `Best test ${b} of ${NAV_QS}` : of(d, NAV_PARTS, 'Study parts done') }; }
      // Section 11 counts as finished once all four capstones have a score
      case 'planning': { const f = planningProgress(), d = planningSteps(f), c = planningCaps(f); return { started: d > 0 || c > 0, done: c === PLAN_CAPS, frac: (d + c) / (PLAN_STEPS + PLAN_CAPS), line: c ? of(c, PLAN_CAPS, 'capstones done') : of(d, PLAN_STEPS, 'steps done') }; }
      case 'judgment': { const n = judgmentAnswered(); return { started: n > 0, done: false, frac: Math.min(1, n / 220), line: n ? of(n, 220, 'questions answered') : 'Study, a guided flight and the question bank' }; }
      default: return null;
    }
  }
  // the next step: the first open section, in course order, that is not finished yet
  function nextStep() {
    const places = SECTIONS.filter((s) => s.built).map((s) => ({ s, p: placeOf(s) })).filter((x) => x.p);
    return { any: places.some((x) => x.p.started), next: places.find((x) => !x.p.done) || null, done: places.filter((x) => x.p.done).map((x) => x.s) };
  }
  const ARROW = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18"><path d="M3 9h11M10 4l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>';
  function nextCardHTML(ns) {
    const { s, p } = ns.next, pct = Math.round(Math.min(1, p.frac) * 100);
    const hint = p.done ? '' : p.frac >= 1 ? ' · Study is done: the test is next' : '';
    const nums = ns.done.map((x) => x.n), doneLine = nums.length ? `<span class="next-done">Finished: ${nums.length === 1 ? `Section ${nums[0]}` : `Sections ${nums.slice(0, -1).join(', ')} and ${nums[nums.length - 1]}`}</span>` : '';
    return `<a class="start-card next-card" href="#/course/${s.n}" aria-describedby="start-desc">
          <span class="start-tag">${p.started ? 'Continue where you are' : 'Your next section'}</span>
          <span class="next-sec">Section ${s.n} of ${SECTIONS.length}</span>
          <h2 class="start-h">${esc(s.title)}</h2>
          <span class="start-desc" id="start-desc">${esc(s.about)}</span>
          <span class="next-prog"><span class="next-bar" aria-hidden="true"><i style="width:${pct}%"></i></span><span>${esc(p.line)}${hint}</span></span>
          ${doneLine}
          <span class="btn start-btn">${p.started ? 'Continue' : 'Start'} section ${s.n}${ARROW}</span>
        </a>`;
  }

  // ---------- home ----------
  // Two halves on a wide screen: on the left, the "hangar stage", the course's Cessna 172S on a turntable (a still
  // picture first, then live 3D from assets/home3d.js when the screen can show it); on the right, where the student
  // is, the Section 5 preview, and the eleven sections, each on its own card with a picture made from the course's own
  // 3D models (walkaround/capture-home.cjs). As a card comes to the middle of the screen, the stage poses the airplane
  // for it. On a phone the stage is a picture at the top, with a button that turns it into 3D.
  const SEC_PIC = { becoming: 'The Cessna lined up on a runway at sunrise, on a small round world', basics: 'The Cessna parked on a small round world, its ailerons, elevator and rudder in magenta and deflected', flight: 'The Cessna in a climbing turn over a small round world, with arrows for lift, weight, thrust and drag',
    systems: 'The Cessna parked with its top cowling off and set on the ground, the engine bay lit', performance: 'The Cessna balanced on a magenta wedge under its center of gravity, two bags beside it', weather: 'A small Cessna beside a towering cumulus cloud over farmland',
    airports: 'The course’s towered airport on a small round world, radio rings spreading from the tower to a Cessna holding short', airspace: 'Rings of controlled airspace stacked over an airport, with a Cessna beneath the outer shelf', navigation: 'A magenta course line over farmland, with a barn, a silo and a water tower as checkpoints',
    judgment: 'The Cessna on the ramp facing a building thunderstorm', planning: 'A dashed route between two airports, with checkpoints along the way', explore: 'The Cessna parked with the pilot’s door open and the cabin lit', test: 'The Cessna on short final for runway 36, flaps down' };
  // a section page's title block and its cover (the same picture as its homepage card, larger)
  function secTop(id) {
    const s = byId(id), fin = finished(s), st = s.built ? statusOf(s) : 'Coming later';
    return `<header class="sec-top${s.built ? '' : ' is-later-top'}"><div class="st-text"><div class="crumbs"><a href="#/">Course</a> / Section ${s.n}</div>
      <p class="sec-kick"><span>Section ${pad2(s.n)}</span><span class="sec-st${fin ? ' done' : ''}">${esc(fin ? 'Complete' : st)}</span></p>
      <h1>${esc(s.title)}</h1><p class="sec-about">${esc(s.about)}</p></div>${coverHTML(id)}</header>`;
  }
  // where each cover's subject sits, so a narrow crop keeps it in view
  const COVER_FOCUS = { becoming: '30% 62%', basics: '50% 56%', flight: '60% 42%', systems: '44% 58%', performance: '52% 56%', weather: '42% 46%', airports: '50% 62%', airspace: '50% 50%', navigation: '56% 52%', judgment: '36% 56%', planning: '46% 52%' };
  const coverHTML = (id) => `<figure class="ck-cover" style="--focus:${COVER_FOCUS[id] || '50% 50%'}"><img src="assets/home/sec-${id}.webp" srcset="assets/home/sec-${id}-s.webp 560w, assets/home/sec-${id}.webp 1120w, assets/home/sec-${id}-l.webp 1600w" sizes="(min-width: 980px) 56vw, 100vw" width="1600" height="1000" alt="${esc(SEC_PIC[id] || '')}" fetchpriority="high" decoding="async"></figure>`;
  // what the stage shows for each section (the airplane's pose is set in walkaround/src/home/stage.js)
  const STAGE_CAP = {
    home: 'The airplane this whole course is built around.',
    becoming: 'The pilot’s door, open. The left seat is where this course is headed.',
    basics: 'Ailerons, elevator and rudder, moving the way the controls move them.',
    flight: 'Flaps down, 30°: more lift and more drag, for a slower, steeper approach.',
    systems: 'Top cowling raised: the engine bay. The 172S has a 180-horsepower Lycoming IO-360.',
    performance: 'Baggage door open. Where you put the load moves the center of gravity.',
    weather: 'Weather decides many flights before the engine ever starts.',
    airports: 'Anti-collision, position and landing lights on, as for a flight at night.',
    airspace: 'Seen from above. Airspace is the map you can’t see, drawn around every airport.',
    navigation: 'Master and avionics on: the radios and instruments you navigate with.',
    judgment: 'Every flight starts with one decision: go, or no-go.',
    planning: 'Fuel cap open. Every cross-country plan starts with the fuel on board.',
  };
  const pad2 = (n) => String(n).padStart(2, '0');
  function secCardsHTML() {
    return `<ol class="outline sec-grid">${SECTIONS.map((s, i) => {
      const open = s.built || isDev(), p = s.built ? placeOf(s) : null, fin = finished(s), st = statusOf(s);
      const pct = p ? Math.round(Math.min(1, p.done ? 1 : p.frac) * 100) : 0;
      const pic = `<span class="sc-pic"><img src="assets/home/sec-${s.id}-s.webp" srcset="assets/home/sec-${s.id}-s.webp 560w, assets/home/sec-${s.id}.webp 1120w" sizes="(min-width: 900px) 44vw, 94vw" width="1120" height="700" alt="${esc(SEC_PIC[s.id] || '')}" loading="${i < 2 ? 'eager' : 'lazy'}" decoding="async">${open ? '' : '<span class="sc-soon">In production</span>'}</span>`;
      const body = `<span class="sc-body"><span class="sc-top"><span class="wp" aria-hidden="true">${s.n}</span><span class="sc-k">Section ${pad2(s.n)}</span><span class="os">${esc(st)}</span></span>
          <span class="ot"><b>${esc(s.title)}</b><span class="oa">${esc(s.about)}</span></span>
          ${open ? `<span class="sc-foot"><span class="sc-bar" aria-hidden="true"><i style="width:${pct}%"></i></span><span class="sc-go">${fin ? 'Review' : p && p.started ? 'Continue' : 'Open'}${ARROW}</span></span>` : '<span class="sc-foot"><span class="sc-later">Opens once it’s built and checked against FAA sources</span></span>'}</span>`;
      return `<li class="sec-card ${open ? 'open' : 'later'}${fin ? ' done' : ''}" data-sec="${s.id}">${open ? `<a href="#/course/${s.n}">${pic}${body}</a>` : `<div aria-disabled="true">${pic}${body}</div>`}</li>`;
    }).join('')}</ol>`;
  }
  function stageHTML() {
    return `<aside class="hstage" id="stage" aria-label="The course’s Cessna 172S" data-shot="home">
        <div class="stage-media"><picture><source media="(max-width: 899px)" srcset="assets/home/stage-phone.webp"><img class="stage-poster" src="assets/home/stage-wide.webp" width="840" height="1000" alt="The Cessna 172S Skyhawk this course is built around, on a turntable in a dark studio" decoding="async" fetchpriority="high"></picture></div>
        <div class="stage-hud">
          <div class="stage-top"><span class="stage-id"><b>Cessna 172S</b> Skyhawk</span><span class="stage-reg">N172AV</span></div>
          <div class="stage-cap"><span class="cap-k" id="stage-k">The airplane</span><span class="cap-t" id="stage-t">${esc(STAGE_CAP.home)}</span></div>
          <div class="stage-ctl"><button class="stage-3d" type="button" id="stage-3d">Turn it in 3D</button><span class="stage-load" aria-hidden="true"><i></i></span><a class="stage-walk" href="walkaround/">Walk around it${ARROW}</a></div>
        </div>
      </aside>`;
  }
  // where the student is, from this browser's saved progress (no account yet: it stays on this device)
  function dashHTML() {
    const open = SECTIONS.filter((s) => s.built), done = open.filter(finished).length, started = open.filter((s) => placeOf(s)?.started).length;
    const pct = Math.round((done / open.length) * 100), R = 26, C = 2 * Math.PI * R;
    return `<div class="dash">
        <div class="dash-ring"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${R}" class="dr-bg"/><circle cx="32" cy="32" r="${R}" class="dr-fg" style="stroke-dasharray:${(C * pct / 100).toFixed(1)} ${C.toFixed(1)}"/></svg><span aria-hidden="true">${done}<small>/${open.length}</small></span></div>
        <div class="dash-t"><b>${done ? `${done} of ${open.length} open sections finished` : `${started} section${started === 1 ? '' : 's'} started, none finished yet`}</b><span>Your progress is saved in this browser, on this device.</span></div>
      </div>`;
  }
  function renderHome($main, extras = '') {
    const pr = s1Progress();
    const label = pr.done ? 'Review section 1' : pr.started ? 'Continue section 1' : 'Start section 1';
    // once Section 1 is finished, the hero shows the next step (the first section, in order, not finished); until then, Section 1's own card
    const ns = nextStep(), resume = ns.any && ns.next && ns.next.s.id !== 'becoming';
    const pips = ['What could I do?', 'How do people become pilots?', 'Written test or checkride?', 'Quick check'];
    const openN = SECTIONS.filter((s) => s.built).length;
    document.documentElement.classList.add('is-home');
    $main.innerHTML = `${extras}<div class="home3">
      ${stageHTML()}
      <div class="hdeck">
      <section class="hero" aria-labelledby="hero-h">
        <p class="hero-kicker"><span>Private pilot ground school</span><span>FAA Airplane knowledge test</span></p>
        <h1 id="hero-h" class="hero-title">${ns.any ? 'Welcome back. <em>Pick up where you left off.</em>' : 'Learn to fly, <em>from the ground up.</em>'}</h1>
        ${ns.any ? dashHTML() : `<p class="hero-lede">An interactive ground school built around one real airplane, the Cessna 172S. Every lesson is checked against FAA sources.</p>`}
        ${resume ? nextCardHTML(ns) : `<div class="hero-card"><a class="start-card" href="#/course/1" aria-describedby="start-desc">
          <span class="start-tag">${pr.started ? 'Continue where you are' : 'Start here'}</span>
          <h2 class="start-h">Becoming a private pilot</h2>
          <span class="start-desc" id="start-desc">Three questions, about 15 minutes. By the end you can say what a private pilot can do, what you’ll study here, and what you’ll learn at flight school.</span>
          <span class="start-qs">${pips.map((p, i) => `<span class="pip${pr.parts[i] ? ' on' : ''}"><i aria-hidden="true">${i + 1}</i>${esc(p)}</span>`).join('')}</span>
          <span class="btn start-btn">${label}${ARROW}</span>
        </a>${wbPreviewHTML()}</div>`}
      </section>
      <section class="path-ahead" aria-labelledby="ahead-h">
        <div class="ahead-head"><p class="eyebrow">The course</p><h2 id="ahead-h">Eleven sections. One airplane.</h2><p class="ahead-sub">${openN === SECTIONS.length ? 'All eleven are open, each checked against FAA sources before it opened.' : `${openN} are open now. The rest open one at a time, each checked against FAA sources first.`}</p></div>
        ${secCardsHTML()}
      </section>
      <section class="more" aria-labelledby="more-h">
        <div class="ahead-head"><p class="eyebrow">Beyond the lessons</p><h2 id="more-h">Climb in. Then prove it.</h2></div>
        <div class="side-cards">
          <a class="cessna-card" href="walkaround/"><span class="sc-pic"><img src="assets/home/sec-explore-s.webp" srcset="assets/home/sec-explore-s.webp 560w, assets/home/sec-explore.webp 1120w" sizes="(min-width: 1400px) 22vw, (min-width: 900px) 44vw, 94vw" width="1120" height="700" alt="" loading="lazy" decoding="async"></span>
            <span class="side-body"><b>Explore the Cessna</b><span>Walk around a 3D Cessna 172, open the door, and sit in the pilot’s seat.</span></span></a>
          <a class="cessna-card ty-card" href="test-yourself/"><span class="sc-pic"><img src="assets/home/sec-test-s.webp" srcset="assets/home/sec-test-s.webp 560w, assets/home/sec-test.webp 1120w" sizes="(min-width: 1400px) 22vw, (min-width: 900px) 44vw, 94vw" width="1120" height="700" alt="" loading="lazy" decoding="async"></span>
            <span class="side-body"><b>Test Yourself</b><span>Be the pilot from parking to parking: walkaround, radio, taxi, the pattern, the landing. Then a debrief of every key moment.</span></span></a>
        </div>
      </section>
      </div>
    </div>`;
    wbPreviewRun($main);
    bindHome($main);
  }

  // the stage: load the live 3D when the screen can show it, and pose the airplane for the card in the middle of the screen
  let homeOff = null;
  function bindHome($main) {
    homeOff?.();
    const stage = $main.querySelector('#stage'); if (!stage) return;
    const wide = matchMedia('(min-width: 900px)'), still = reduced();
    const gl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
    const saver = !!(navigator.connection && navigator.connection.saveData);
    let no3d = false; try { no3d = localStorage.getItem('aa-home3d') === '0' || /[?&]no3d\b/.test(location.search); } catch { /* ignore */ }
    const btn = stage.querySelector('#stage-3d');
    if (!gl || no3d) { stage.classList.add('no3d'); btn.hidden = true; }
    const load = () => {
      if (!gl || no3d) return;
      if (window.AAStage) { window.AAStage.mount(document.getElementById('stage')); return; }
      if (document.getElementById('home3d-js')) return;
      const sc = document.createElement('script'); sc.id = 'home3d-js'; sc.src = 'assets/home3d.js'; sc.async = true;
      sc.onload = () => { const el = document.getElementById('stage'); if (window.AAStage && el) window.AAStage.mount(el); };
      sc.onerror = () => document.getElementById('stage')?.classList.add('no3d');
      document.head.appendChild(sc);
    };
    btn.addEventListener('click', () => { btn.hidden = true; stage.classList.add('want3d'); load(); });
    if (window.AAStage && window.AAStage.ready) { btn.hidden = true; load(); }
    else if (wide.matches && !still && !saver && gl && !no3d) {
      btn.hidden = true;
      const go = () => ('requestIdleCallback' in window ? requestIdleCallback(load, { timeout: 1800 }) : setTimeout(load, 600));
      if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
    }
    // which section the stage shows: the card under the pointer or keyboard focus, else the one nearest the middle
    const cards = [...$main.querySelectorAll('.sec-card')], k = stage.querySelector('#stage-k'), t = stage.querySelector('#stage-t');
    let shown = 'home', hover = null, raf = 0;
    const show = (id) => {
      if (id === shown) return; shown = id; stage.dataset.shot = id;
      const s = byId(id);
      k.textContent = s ? `Section ${s.n} · ${s.title}` : 'The airplane'; t.textContent = STAGE_CAP[id] || STAGE_CAP.home;
      stage.classList.remove('cap-in'); void stage.offsetWidth; stage.classList.add('cap-in');
      for (const c of cards) c.classList.toggle('shown', c.dataset.sec === id);
      if (window.AAStage) window.AAStage.focus(id);
    };
    const pick = () => {
      raf = 0; if (!stage.isConnected) return;
      if (!stage.classList.contains('live') || !wide.matches) { show('home'); return; }
      if (hover) { show(hover); return; }
      const vh = innerHeight; let best = null, bd = Infinity;
      for (const c of cards) { const r = c.getBoundingClientRect(), m = r.top + r.height / 2, d = Math.abs(m - vh * 0.5); if (r.bottom > vh * 0.3 && r.top < vh * 0.7 && d < bd) { bd = d; best = c; } }
      show(best ? best.dataset.sec : 'home');
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(pick); };
    for (const c of cards) {
      c.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hover = c.dataset.sec; ask(); } });
      c.addEventListener('pointerleave', () => { if (hover === c.dataset.sec) { hover = null; ask(); } });
      c.addEventListener('focusin', () => { hover = c.dataset.sec; ask(); });
      c.addEventListener('focusout', () => { if (hover === c.dataset.sec) { hover = null; ask(); } });
    }
    stage.addEventListener('stage:live', ask);
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
    // the cards rise into place as they arrive (not with reduced motion)
    let io = null;
    if (!still && 'IntersectionObserver' in window) {
      const home = $main.querySelector('.home3'), items = [...$main.querySelectorAll('.sec-card, .side-cards > a')];
      io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      home.classList.add('rise'); for (const el of items) io.observe(el);
    }
    homeOff = () => { removeEventListener('scroll', ask); removeEventListener('resize', ask); cancelAnimationFrame(raf); io?.disconnect(); };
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
          <figcaption class="wbp-foot"><span class="wbp-say" aria-hidden="true"></span><span class="wbp-acts"><button type="button" class="wbp-replay" disabled>Play again</button><a class="wbp-try" href="performance/#try">Try the loading exercise${ARROW}</a></span></figcaption>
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

  // ---------- SECTION 10: Pilot judgment and risk (flight/ and cockpit/) ----------
  function judgmentAnswered() {
    try { const j = JSON.parse(localStorage.getItem('aviation-academy-judgment-v1')); return j && j.answers ? Object.keys(j.answers).length : 0; } catch { return 0; }
  }
  // ---------- SECTION 2: Airplane basics, studied and tested on the 3D Cessna (basics/) ----------
  const BASICS_PARTS = 55;
  function basicsProgress() { try { return JSON.parse(localStorage.getItem('aviation-academy-basics-v1')) || {}; } catch { return {}; } }
  function basicsStatus() { const b = basicsProgress(); return b.best ? `Best test ${b.best.right} of ${b.best.of}` : b.studied && b.studied.length ? `${b.studied.length} of ${BASICS_PARTS} studied` : 'Study and test'; }
  function renderSection3($main) {
    const b = basicsProgress();
    $main.innerHTML = `<div class="s2">
      ${secTop('basics')}
      <section class="cockpit-card" aria-labelledby="ab-h">
        <div class="ck-body">
          <h2 id="ab-h">Learn the airplane on the airplane</h2>
          <p>The ${BASICS_PARTS} parts of the Cessna 172S a private pilot needs to know: the airframe and flight controls, landing gear and brakes, engine and propeller, fuel and electrical systems, the instruments and the cockpit controls. You start beside the airplane and choose Study or Test. For each part, the camera takes you to it and outlines it, in a new order every time.</p>
          <div class="ck-ways">
            <div><a class="btn enter-btn" href="basics/" id="start-basics">Open Airplane Basics</a><small>Study first if the parts are new to you, then Test. Study shows how each part works on the model; Test hides every label until you answer.</small></div>
          </div>
          <p class="ck-count" id="ab-status">${b.best ? `Your best test: ${b.best.right} of ${b.best.of}. ` : ''}${b.studied && b.studied.length ? `You have studied ${b.studied.length} of ${BASICS_PARTS} parts. ` : ''}${b.run && b.run.done > 0 && b.run.done < BASICS_PARTS ? `Your test is paused after ${b.run.done} of ${BASICS_PARTS} questions. ` : ''}Progress is saved in this browser.</p>
        </div>
      </section>
      <section class="bvids" id="ab-videos" aria-labelledby="abv-h">
        <div class="bv-hd"><h2 id="abv-h">Videos</h2><span class="small bv-count">15 short videos, about 2 minutes each</span><span class="small">Three modules of five, on the same 3D Cessna. Pending CFI review.</span></div>
        <div class="bv-body"><p class="small">Loading the video list…</p></div>
      </section>
      <section class="ck-sources" aria-labelledby="ab-src-h">
        <h2 id="ab-src-h">Where the facts come from</h2>
        <ul>
          <li><b>What to cover</b> follows the Private Pilot Airplane ACS (FAA-S-ACS-6C): airworthiness and required equipment, the airplane's systems, and the preflight inspection.</li>
          <li><b>Explanations</b> come from the FAA's <i>Pilot's Handbook of Aeronautical Knowledge</i> (chapters 3, 6, 7 and 8) and <i>Airplane Flying Handbook</i> (chapter 2).</li>
          <li><b>Numbers for this airplane</b> (speeds, fuel, oil, tire pressures, checklist items) come from the Cessna Model 172S Information Manual, revision 5 (2004), the round-gauge 172S the model shows. Your own airplane's POH is the one that counts.</li>
          <li><b>Rules</b> are quoted where they explain a part: 14 CFR 91.205 (required instruments and equipment) and 91.209 (lights). Each part's panel names its sources.</li>
        </ul>
      </section>
      ${sectionNav('basics')}
    </div>`;
    if (window.AABasicsVideos) window.AABasicsVideos.mount($main.querySelector('#ab-videos'));
  }
  // ---------- SECTION 3: How airplanes fly, on the same 3D Cessna in flight (aero/) ----------
  function flightProgress() { try { return JSON.parse(localStorage.getItem('aviation-academy-flight-v1')) || {}; } catch { return {}; } }
  const FLIGHT_LESSONS = 9;
  function flightStatus() { const f = flightProgress(), d = Object.keys(f.studied || {}).length; return f.best ? `Best test ${f.best.right} of ${f.best.of}` : d ? `${d} of ${FLIGHT_LESSONS} lessons studied` : 'Study and test'; }
  function renderFlight($main) {
    const f = flightProgress(), d = Object.keys(f.studied || {}).length;
    $main.innerHTML = `<div class="s2">
      ${secTop('flight')}
      <section class="cockpit-card" aria-labelledby="hf-h">
        <div class="ck-body">
          <h2 id="hf-h">See what the airplane does, predict it, explain why</h2>
          <p>Nine short lessons on the Cessna 172S in flight: the four forces, the controls and coordination (with trim, stability and the left-turning tendencies), angle of attack, drag, turns and load factor, slow flight and stalls, flaps, ground effect and wake turbulence. Each one gives you a prediction, one control to try and the result on the airplane, then a plain-English explanation.</p>
          <div class="ck-ways">
            <div><a class="btn enter-btn" href="aero/" id="start-flight-aero">Open How Airplanes Fly</a><small>Study teaches the ideas in order. Test gives you fresh situations in a shuffled order and hides the evidence until you answer.</small></div>
          </div>
          <p class="ck-count" id="hf-status">${f.best ? `Your best test: ${f.best.right} of ${f.best.of}. ` : ''}${d ? `You have studied ${d} of ${FLIGHT_LESSONS} lessons. ` : ''}Progress is saved in this browser.</p>
        </div>
      </section>
      <section class="bvids" id="hf-videos" aria-labelledby="hfv-h">
        <div class="bv-hd"><h2 id="hfv-h">Videos</h2><span class="small bv-count">25 short videos, about 2 minutes each</span><span class="small">Five modules of five, on the same 3D Cessna in flight. Pending CFI review.</span></div>
        <div class="bv-body"><p class="small">Loading the video list…</p></div>
      </section>
      <section class="ck-sources" aria-labelledby="hf-src-h">
        <h2 id="hf-src-h">Where the facts come from</h2>
        <ul>
          <li><b>What to cover</b> follows the Private Pilot Airplane ACS (FAA-S-ACS-6C): aerodynamics (PA.I.F.K3), steep-turn aerodynamics (PA.V.A.K2), slow flight, stalls and spin awareness (Area VII), ground effect and left-turning tendencies (PA.IV.C.K4, K6) and wake turbulence (the takeoff and landing risk elements).</li>
          <li><b>Explanations</b> come from the FAA’s <i>Pilot’s Handbook of Aeronautical Knowledge</i> (chapters 4, 5 and 6), the <i>Airplane Flying Handbook</i> (chapters 5, 6 and 9) and the <i>Aeronautical Information Manual</i> section 7-4 on wake turbulence. Every explanation links its source.</li>
          <li><b>Numbers for this airplane</b> (flap limits, approach speeds, stall speeds at the arcs) come from the Cessna Model 172S Information Manual, revision 5 (2004). Curves and arrows that only show a shape are labelled as illustrations.</li>
        </ul>
      </section>
      ${sectionNav('flight')}
    </div>`;
    if (window.AAFlightVideos) window.AAFlightVideos.mount($main.querySelector('#hf-videos'));
  }
  // ---------- SECTION 4: Aircraft systems and manuals, in the parked Cessna's cockpit (systems/) ----------
  function systemsProgress() { try { return JSON.parse(localStorage.getItem('aviation-academy-systems-v1')) || {}; } catch { return {}; } }
  const SYSTEMS_LESSONS = 10; // the final challenge is not counted as a lesson
  const systemsDone = (f) => Object.entries(f.lessons || {}).filter(([k, x]) => x && x.done && k !== 'challenge').length;
  function systemsStatus() { const f = systemsProgress(), d = systemsDone(f); return f.best ? `Best test ${f.best.right} of ${f.best.of}` : d ? `${d} of ${SYSTEMS_LESSONS} lessons done` : 'Study and test'; }
  function renderSystems($main) {
    const f = systemsProgress(), d = systemsDone(f);
    $main.innerHTML = `<div class="s2">
      ${secTop('systems')}
      <section class="cockpit-card" aria-labelledby="sy-h">
        <div class="ck-body">
          <h2 id="sy-h">Switch it on, follow it behind the panel, check it in the handbook</h2>
          <p>Ten lessons in the pilot’s seat of the parked Cessna 172S: electrical power, the engine, fuel, starting and ignition, oil and cooling, the pitot-static instruments, the gyro instruments and avionics, flaps, trim and brakes, cabin heat and carbon monoxide, and how to use the manuals; then a final challenge on a frozen panel. You work the real controls, watch what responds, trace the path on a diagram, and look it up in the handbook drawer.</p>
          <div class="ck-ways">
            <div><a class="btn enter-btn" href="systems/" id="start-systems">Open Aircraft Systems and Manuals</a><small>Study takes each system in six moments: find it, its job, normal, one change, the evidence, a fresh case. Test gives you new situations, shuffled, and hides the answer until you commit.</small></div>
          </div>
          <p class="ck-count" id="sy-status">${f.best ? `Your best test: ${f.best.right} of ${f.best.of}. ` : ''}${d ? `You have done ${d} of ${SYSTEMS_LESSONS} lessons. ` : ''}Progress is saved in this browser.</p>
        </div>
      </section>
      <section class="bvids" id="sy-videos" aria-labelledby="syv-h">
        <div class="bv-hd"><h2 id="syv-h">Videos</h2><span class="small bv-count">25 short videos, about 2 minutes each</span><span class="small">Five modules of five, on the same Cessna 172S as the lessons. Watch a module, then work its lessons. Pending CFI review.</span></div>
        <div class="bv-body"><p class="small">Loading the video list…</p></div>
      </section>
      <section class="ck-sources" aria-labelledby="sy-src-h">
        <h2 id="sy-src-h">Where the facts come from</h2>
        <ul>
          <li><b>What to cover</b> follows the Private Pilot Airplane ACS (FAA-S-ACS-6C), Area I Task G (operation of systems), with engine starting (PA.II.C) and carbon monoxide (PA.I.H).</li>
          <li><b>This airplane</b> is the round-gauge Cessna 172S: Lycoming IO-360-L2A, 180 hp, fixed-pitch propeller, fuel injection, two vacuum pumps. Limits, checklists and markings are from the Cessna Model 172S Information Manual, revision 5 (2004), and the round-gauge Section 7 pages filed in an NTSB public docket. Where a system page could only be read in the later G1000 version, the lesson says so.</li>
          <li><b>Explanations</b> come from the FAA’s <i>Pilot’s Handbook of Aeronautical Knowledge</i> (chapters 7, 8 and 9) and the <i>Aeronautical Information Manual</i> 8-1-4 on carbon monoxide. Every passage in the handbook drawer names its document and page.</li>
          <li><b>The diagrams are simplified</b> and say so. The electrical card shows one bus; the real airplane has more buses and breakers. Three knobs missing from the 3D model (cabin heat, cabin air, alternate static) were added at their handbook positions.</li>
        </ul>
      </section>
      ${sectionNav('systems')}
    </div>`;
    if (window.AASystemsVideos) window.AASystemsVideos.mount($main.querySelector('#sy-videos'));
  }
  // ---------- SECTION 5: Weight, balance and performance, beside the parked Cessna (performance/) ----------
  function performanceProgress() { try { return JSON.parse(localStorage.getItem('aviation-academy-performance-v1')) || {}; } catch { return {}; } }
  const PERFORMANCE_STEPS = 53; // Study steps across the 8 skills (performance/ counts the same)
  const performanceDone = (f) => Object.values(f.lessons || {}).reduce((n, x) => n + ((x && x.done && x.done.length) || 0), 0);
  const performanceBest = (f) => (f.best && f.best.full != null ? Math.round(f.best.full * 100) : null);
  function performanceStatus() { const f = performanceProgress(), d = performanceDone(f), b = performanceBest(f); return b != null ? `Best test ${b}%` : d ? `${d} of ${PERFORMANCE_STEPS} steps done` : 'Study and test'; }
  function renderPerformance($main) {
    const f = performanceProgress(), d = performanceDone(f), b = performanceBest(f);
    $main.innerHTML = `<div class="s2">
      ${secTop('performance')}
      <section class="cockpit-card" aria-labelledby="wb-h">
        <div class="ck-body">
          <h2 id="wb-h">Load the airplane, check the balance, then check the runway</h2>
          <p>Eight skills beside the parked Cessna 172S: datum, arm and moment; the loading worksheet and the CG envelope; moving a load without changing the weight; pressure and density altitude; takeoff and landing distance from the handbook tables; climb and cruise; and a complete departure decision. You load people, bags and fuel on the model or type exact values, and the worksheet, the envelope, the handbook table and the runway all follow the same numbers.</p>
          <div class="ck-ways">
            <div><a class="btn enter-btn" href="performance/" id="start-performance">Open Weight, Balance and Performance</a><small>Study gives each skill a worked example, a guided attempt with clues and an attempt of your own with fresh values. Test has 50 scored questions, shuffled, with the computed points hidden until you answer.</small></div>
          </div>
          <p class="ck-count" id="wb-status">${b != null ? `Your best full test: ${b}%. ` : ''}${d ? `You have done ${d} of ${PERFORMANCE_STEPS} Study steps. ` : ''}Progress is saved in this browser.</p>
        </div>
      </section>
      <section class="ck-sources" aria-labelledby="wb-src-h">
        <h2 id="wb-src-h">Where the facts come from</h2>
        <ul>
          <li><b>What to cover</b> follows the Private Pilot Airplane ACS (FAA-S-ACS-6C), Area I Task F (performance and limitations).</li>
          <li><b>Limits</b> (maximum weight, CG range, seat and baggage limits, fuel) are from the FAA Type Certificate Data Sheet 3A12 and the Cessna Model 172S Information Manual. The handbook sample loading is from the 172S Section 6 pages filed in an NTSB public docket.</li>
          <li><b>Not yet checked against a Cessna page:</b> the baggage-area arms (95 and 123 in, from flight-school worksheets) and the takeoff, landing and climb tables (a third-party transcription that matches the Information Manual’s summary figures). Every screen that uses them says so.</li>
          <li><b>The empty weight</b> of the course airplane (1,705.0 lb at 40.00 in) is made up for practice. Always use your own airplane’s current weight and balance record and its own handbook.</li>
          <li><b>Explanations</b> come from the FAA’s <i>Pilot’s Handbook of Aeronautical Knowledge</i> (chapters 10 and 11), and the fuel rule from 14 CFR 91.151. The 50% runway margin is a course rule of thumb, not a regulation.</li>
        </ul>
      </section>
      ${sectionNav('performance')}
    </div>`;
  }
  // previous and next section, always in today's order
  function sectionNav(id) {
    const s = byId(id), prev = SECTIONS[s.n - 2], next = SECTIONS[s.n];
    const link = (x, dir) => {
      if (!x) return '<span></span>';
      const open = x.built || isDev(), pic = `<span class="sn-pic"><img src="assets/home/sec-${x.id}-s.webp" alt="" width="560" height="350" loading="lazy" decoding="async"></span>`;
      const t = `<span class="sn-t"><small>${dir === 'prev' ? 'Previous' : 'Next'}: Section ${x.n}</small><b>${esc(x.title)}</b>${open ? '' : '<i>Coming later</i>'}</span>`;
      return open ? `<a class="sec-nav-${dir}" href="#/course/${x.n}">${pic}${t}</a>` : `<span class="sec-nav-${dir} later">${pic}${t}</span>`;
    };
    return `<nav class="sec-nav" aria-label="Sections">${link(prev, 'prev')}${link(next, 'next')}</nav>`;
  }
  function renderSection2($main) {
    $main.innerHTML = `<div class="s2">
      ${secTop('judgment')}
      <section class="cockpit-card" aria-labelledby="ck-h">
        <div class="ck-body">
          <h2 id="ck-h">Learn the idea, then make the call from the left seat</h2>
          <p>How a private pilot decides whether to go, when to turn back or divert, and what to do about pressure, fatigue and weather. Study a briefing built from the flight, then fly that guided flight in the Cessna 172, where the decisions are yours.</p>
          <div class="ck-ways">
            <div><a class="btn enter-btn" href="flight/?start=study" id="start-study">Study for This Flight</a><small>16 short cards, in the order the flight reaches them: every word and idea you will meet. Start here if the words are new to you.</small></div>
            <div><a class="btn enter-btn" href="flight/?start=fly" id="start-flight">Start Guided Flight</a><small>The airplane flies itself. You read the briefing and make the pilot’s decisions.</small></div>
          </div>
          <p class="ck-count"><a href="flight/">Resume a study card or restart the flight</a>. Progress is saved in this browser.</p>
          <div class="ck-flight"><h3>Practice the full question bank</h3><p id="ck-practice">Every question in the section, answered from the left seat in cruise: short sessions of 10, by topic, or the ones you missed. ${judgmentAnswered() ? `You’ve answered ${judgmentAnswered()} so far.` : ''}</p>
          <a class="btn" href="cockpit/" id="enter-cockpit">Enter cockpit<svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18"><path d="M3 9h11M10 4l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.2"/></svg></a></div>
        </div>
      </section>
      <section class="ck-sources" aria-labelledby="ck-src-h">
        <h2 id="ck-src-h">Where the questions come from</h2>
        <p id="ck-bank">Every question is labelled with its source.</p>
        <ul>
          <li><b>Official FAA samples</b> are copied word for word from the FAA’s published sample tests, dated 8/10/2021. The FAA publishes them without answers, so each answer is worked out from the FAA reference shown with it. The FAA doesn’t say whether any sample appeared on a real test, and neither do we.</li>
          <li><b>Study-book questions</b>: none. Reproducing questions from ASA’s <i>Private Pilot Test Prep 2027–2028</i> or Gleim’s <i>Private Pilot FAA Knowledge Test Prep</i> (2026) needs the publisher’s written permission.</li>
          <li><b>Original practice questions</b> are written for this course. Each cites the FAA handbook, AIM paragraph or regulation behind its answer and maps to an objective in the Private Pilot ACS (FAA-S-ACS-6C).</li>
          <li>This is <b>FAA-aligned practice</b>. The FAA does not publish its live test questions, so no bank can claim to contain them. <a href="https://github.com/Bahtapae/aviation-academy/blob/main/docs/pilot-judgment-bank.md">See which objectives the bank covers, question by question</a>.</li>
        </ul>
      </section>
      ${sectionNav('judgment')}
    </div>`;
    fetch('cockpit/bank-summary.json').then((r) => (r.ok ? r.json() : null)).then((b) => {
      const el = document.getElementById('ck-bank'); if (!b || !el) return;
      el.textContent = `The bank has ${b.total} questions: ${b.official} official FAA samples, ${b.published} study-book questions and ${b.original} original practice questions, covering ${b.objectives} objectives from the Private Pilot ACS. ${b.storm} of them show the storm.`;
    }).catch(() => {});
    document.getElementById('enter-cockpit').addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || reduced()) return;
      e.preventDefault();
      const f = document.createElement('div'); f.className = 'page-fade'; document.body.appendChild(f);
      requestAnimationFrame(() => f.classList.add('on'));
      setTimeout(() => { location.href = 'cockpit/'; }, 520);
    });
    window.scrollTo(0, 0);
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
    '61.113': ['14 CFR 61.113 — Private pilot privileges and limitations', 'https://www.law.cornell.edu/cfr/text/14/61.113'],
    '61.3': ['14 CFR 61.3(e) — Instrument rating requirement', 'https://www.law.cornell.edu/cfr/text/14/61.3'],
    '61.89': ['14 CFR 61.89 — Student pilot limitations', 'https://www.law.cornell.edu/cfr/text/14/61.89'],
    '61.105': ['14 CFR 61.105 — Private pilot aeronautical knowledge', 'https://www.ecfr.gov/current/title-14/part-61/section-61.105'],
    '61.35': ['14 CFR 61.35 — Knowledge test prerequisites', 'https://www.law.cornell.edu/cfr/text/14/61.35'],
    '61.39': ['14 CFR 61.39 — Practical test prerequisites', 'https://www.law.cornell.edu/cfr/text/14/61.39'],
    '61.23': ['14 CFR 61.23 — Medical certificates', 'https://www.law.cornell.edu/cfr/text/14/61.23'],
    '61.83': ['14 CFR 61.83 — Student pilot eligibility', 'https://www.law.cornell.edu/cfr/text/14/61.83'],
    '61.87': ['14 CFR 61.87 — Solo requirements for student pilots', 'https://www.law.cornell.edu/cfr/text/14/61.87'],
    '61.93': ['14 CFR 61.93 — Solo cross-country requirements', 'https://www.law.cornell.edu/cfr/text/14/61.93'],
    '61.103': ['14 CFR 61.103 — Private pilot eligibility', 'https://www.law.cornell.edu/cfr/text/14/61.103'],
    '61.109': ['14 CFR 61.109 — Aeronautical experience', 'https://www.law.cornell.edu/cfr/text/14/61.109'],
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

  // ---------- SECTION 6: Weather and weather reports, from the seat of the Cessna (weather/) ----------
  function weatherProgress() { try { return JSON.parse(localStorage.getItem('aviation-academy-weather-v1')) || {}; } catch { return {}; } }
  const WEATHER_STEPS = 68; // Study steps across the 12 lessons (weather/ counts the same)
  const weatherDone = (f) => Object.values(f.lessons || {}).reduce((n, x) => n + ((x && x.done && x.done.length) || 0), 0);
  const weatherBest = (f) => (f.best != null ? Math.round(f.best * 100) : null);
  function weatherStatus() { const f = weatherProgress(), d = weatherDone(f), b = weatherBest(f); return b != null ? `Best test ${b}%` : d ? `${d} of ${WEATHER_STEPS} steps done` : 'Study and test'; }
  function renderWeather($main) {
    const f = weatherProgress(), d = weatherDone(f), b = weatherBest(f);
    $main.innerHTML = `<div class="s2">
      ${secTop('weather')}
      <section class="cockpit-card" aria-labelledby="wx-h">
        <div class="ck-body">
          <h2 id="wx-h">See it through the windshield, then read it in the report</h2>
          <p>Twelve lessons at one fictional airport, built on the FAA Aviation Weather Handbook. Each puts three things side by side: what the pilot sees from the Cessna 172S, what the atmosphere is doing, and what the report, forecast or chart says for the same moment. You select the group that sets the ceiling and its layer lights up; you move your arrival along a forecast and the group that applies follows; you finish with a flight briefing over a ridge, then change the departure time and brief it again.</p>
          <div class="ck-ways">
            <div><a class="btn enter-btn" href="weather/#study" id="start-weather">Study</a><small>Each lesson has a worked example, a guided attempt and a fresh case in the same workspace.</small></div>
            <div><a class="btn enter-btn" href="weather/#test" id="test-weather">Test</a><small>50 scored questions, reshuffled each time. The raw report stays visible; the evidence is marked after you answer.</small></div>
          </div>
          <p class="ck-count" id="wx-status">${b != null ? `Your best full test: ${b}%. ` : ''}${d ? `You have done ${d} of ${WEATHER_STEPS} Study steps. ` : ''}Progress is saved in this browser.</p>
        </div>
      </section>
      <section class="bvids" id="wx-videos" aria-labelledby="wxv-h">
        <div class="bv-hd"><h2 id="wxv-h">Videos</h2><span class="small bv-count">25 short videos, about 2 minutes each</span><span class="small">Five modules of five, at the same airport, ridge and sky as the lessons. Pending CFI review.</span></div>
        <div class="bv-body"><p class="small">Loading the video list…</p></div>
      </section>
      <section class="ck-sources" aria-labelledby="wx-src-h">
        <h2 id="wx-src-h">Where the facts come from</h2>
        <ul>
          <li><b>What to cover</b> follows the Private Pilot Airplane ACS (FAA-S-ACS-6C), Area I Task C (weather information).</li>
          <li><b>How weather works and how each product is read</b> come from the FAA <i>Aviation Weather Handbook</i> (FAA-H-8083-28B): chapters 3, 11 to 13, 16, 18 to 20, 22 and 24 to 28. Every lesson and every question names the section it rests on.</li>
          <li><b>The 50 questions:</b> 6 are FAA sample questions for the Private Pilot Airplane test, used word for word. The FAA publishes no answer key, so each answer is checked against the handbook. 1 is adapted from an FAA sample question with this course’s own forecast. 43 are written for this course.</li>
          <li><b>Everything else is simulated.</b> Aviationary Field (KXYZ), Cedar Flats (KXYW), the ridge between them and all their reports, forecasts, advisories and charts are made up for practice. The pictures are drawn from those reports. Never use this section to plan a real flight.</li>
          <li><b>Rules of thumb</b> are labelled where they appear: treating an airport report older than about two hours as stale is this course’s own rule, not an FAA one.</li>
        </ul>
      </section>
      ${sectionNav('weather')}
    </div>`;
    if (window.AAWeatherVideos) window.AAWeatherVideos.mount($main.querySelector('#wx-videos'));
  }
  // ---------- SECTION 7: Airports and radio communication, from the seat of the Cessna (airports/) ----------
  function airportsProgress() { try { return JSON.parse(localStorage.getItem('aviation-academy-airports-v1')) || {}; } catch { return {}; } }
  const AIRPORTS_PARTS = 30; // 10 Study activities, each with an example, a guided try and a fresh case (airports/ counts the same)
  const airportsDone = (f) => Object.values(f.lessons || {}).reduce((n, x) => n + ((x && x.done && x.done.length) || 0), 0);
  function airportsStatus() { const f = airportsProgress(), d = airportsDone(f); return f.testBest != null ? `Best test ${f.testBest} of 50` : d ? `${d} of ${AIRPORTS_PARTS} parts done` : 'Study, test and flight'; }
  function renderAirports($main) {
    const f = airportsProgress(), d = airportsDone(f), best = f.testBest, flown = f.flight && f.flight.done;
    $main.innerHTML = `<div class="s2">
      ${secTop('airports')}
      <section class="cockpit-card" aria-labelledby="ap-h">
        <div class="ck-body">
          <h2 id="ap-h">Hear it on the radio, find it on the airport</h2>
          <p>Ten activities at two fictional airports, one with a control tower and one without. You sit in the Cessna 172S, listen to recorded radio calls, and tie each phrase to the thing it points at: a sign, a painted line, a place on the airport diagram, an airplane in the pattern. You read clearances back, decide where to stop, notice when a call was not for you, and ask when something is unclear. Then a Test of 50 questions, and one flight from the towered airport to the one without a tower. Every call has a written transcript.</p>
          <div class="ck-ways">
            <div><a class="btn enter-btn" href="airports/#study" id="start-airports">Study</a><small>Each activity has a worked example, a guided try and a fresh case in the same cockpit.</small></div>
            <div><a class="btn enter-btn" href="airports/#test" id="test-airports">Test</a><small>50 questions in real situations at both airports. After each answer you see the evidence that decides it.</small></div>
            <div><a class="btn enter-btn" href="airports/#flight" id="flight-airports">Flight</a><small>From the ramp at the towered airport to parking at the one without a tower: the radio and the decisions are yours.</small></div>
            <div><a class="btn enter-btn" href="airports/#preview" id="warm-airports">Warm-up taxi</a><small>One short taxi with Ground at Aviationary Field: a route, a hold line, and a call for somebody else.</small></div>
          </div>
          <p class="ck-count" id="ap-status">${best != null ? `Your best Test: ${best} of 50. ` : ''}${d ? `You have done ${d} of ${AIRPORTS_PARTS} Study parts. ` : ''}${flown ? 'You have flown the flight to Cedar Flats. ' : ''}Progress is saved in this browser.</p>
        </div>
      </section>
      <section class="ck-sources" aria-labelledby="ap-src-h">
        <h2 id="ap-src-h">Where the facts come from</h2>
        <ul>
          <li><b>What to cover</b> follows the Private Pilot Airplane ACS (FAA-S-ACS-6C): taxiing (Area II, Task D), communications, light signals and runway lighting (Area III, Task A) and traffic patterns (Area III, Task B).</li>
          <li><b>Signs, markings, lights and radio procedures</b> come from the FAA <i>Aeronautical Information Manual</i> (chapters 2, 4, 5 and 7), the Pilot/Controller Glossary, Advisory Circular 90-66C for airports without a tower, and 14 CFR part 91. Controller wording follows FAA Order JO 7110.65. Every activity names the paragraphs it rests on.</li>
          <li><b>Everything else is simulated.</b> Aviationary Field (KXYZ) and Cedar Flats (KXYW), their diagrams, frequencies, call signs and radio calls are made up for practice. The voices are computer-generated. Never use this section to find your way at a real airport.</li>
          <li><b>Drawn larger than life</b> so that they can be seen on a screen: the tower’s signal light, the airport’s lights, and airplanes that are far away.</li>
        </ul>
      </section>
      ${sectionNav('airports')}
    </div>`;
  }
  // ---------- SECTION 8: Airspace and the rules of the air, a 3D airspace beside a sectional-style chart (airspace/) ----------
  function airspaceProgress() { try { const x = JSON.parse(localStorage.getItem('aviation-academy-airspace-v1')); return x && x.v === 1 ? x : {}; } catch { return {}; } }
  const AIRSPACE_PARTS = 5, AIRSPACE_QS = 30;   // airspace/ counts a Study part done once its "on your own" try is answered
  const airspaceDone = (f) => Object.values(f.study || {}).filter((x) => x && x.own).length;
  function airspaceStatus() { const f = airspaceProgress(), d = airspaceDone(f); return f.testBest != null ? `Best test ${f.testBest} of ${AIRSPACE_QS}` : d ? `${d} of ${AIRSPACE_PARTS} parts done` : 'Explore, study and test'; }
  function renderAirspace($main) {
    const f = airspaceProgress(), d = airspaceDone(f), best = f.testBest, mid = f.test && !f.test.done ? Object.keys(f.test.answers || {}).length : 0;
    $main.innerHTML = `<div class="s2">
      ${secTop('airspace')}
      <section class="cockpit-card" aria-labelledby="as-h">
        <div class="ck-body">
          <h2 id="as-h">See the airspace you can’t see</h2>
          <p>One fictional region in 3D: Class B, C and D shells stacked over its airports, Class E floors, Class G underneath, restricted and prohibited areas, a MOA and a wildfire TFR. Beside it is the same region on a sectional-style chart. Pick a line on the chart and its shell lights up in 3D, and the other way round. Then decide, scene by scene, whether the Cessna may fly on: go, ask first, or stay out.</p>
          <div class="ck-ways">
            <div><a class="btn enter-btn" href="airspace/#study" id="study-airspace">Study</a><small>Five parts: the classes, VFR weather minimums, special use airspace and TFRs, speed limits, cruising altitudes and NOTAMs, and boundary decisions. Each has a worked example, a try with clues and one on your own.</small></div>
            <div><a class="btn enter-btn" href="airspace/#test" id="test-airspace">Test</a><small>${mid ? `Carry on: ${mid} of ${AIRSPACE_QS} answered. ` : ''}${AIRSPACE_QS} questions on the topics most likely on the FAA knowledge test. Each one is a short scene; after you answer, the airspace that decides it lights up.</small></div>
            <div><a class="btn enter-btn" href="airspace/#explore" id="explore-airspace">Explore</a><small>Turn the 3D airspace and the chart freely, switch the tower’s clock to night, and show the TFR.</small></div>
          </div>
          <p class="ck-count" id="as-status">${best != null ? `Your best Test: ${best} of ${AIRSPACE_QS}. ` : ''}${d ? `You have done ${d} of ${AIRSPACE_PARTS} Study parts. ` : ''}Progress is saved in this browser.</p>
        </div>
      </section>
      <section class="ck-sources" aria-labelledby="as-src-h">
        <h2 id="as-src-h">Where the facts come from</h2>
        <ul>
          <li><b>What to cover</b> follows the Private Pilot Airplane ACS (FAA-S-ACS-6C), Area I, Task E (National Airspace System) and Task D (cross-country planning), and the FAA’s published sample questions for the private pilot test.</li>
          <li><b>Every rule</b> comes from 14 CFR (parts 61, 71, 73 and 91: 91.117, 91.129 to 91.137, 91.155 to 91.159, 91.215, 91.225) and the FAA <i>Aeronautical Information Manual</i>, chapters 3 and 5. Every question and Study step names its source and links to it.</li>
          <li><b>The FAA does not publish its real test questions.</b> “Most likely” here means the topics the ACS names and the FAA sample questions ask about, written as new questions.</li>
          <li><b>Everything else is made up for practice.</b> The region, its airports, airspace, hours and frequencies are fictional, and the chart only imitates a sectional. Heights in 3D are stretched 8 times so the shells can be seen. Never use this section to plan a real flight.</li>
        </ul>
      </section>
      ${sectionNav('airspace')}
    </div>`;
  }
  // ---------- SECTION 9: Charts and navigation, one fictional cross-country leg on a chart beside the 3D land (navigation/) ----------
  // The store: { v: 1, study: { '1'..'6': { ..., fin } }, test, testBest, navlog, practice }. A Study part counts once fin is
  // true (every kind of step in it done); the section counts as finished once its Test has a score, as Sections 7 and 8.
  function navigationProgress() { try { const x = JSON.parse(localStorage.getItem('aviation-academy-navigation-v1')); return x && x.v === 1 ? x : {}; } catch { return {}; } }
  const NAV_PARTS = 6, NAV_QS = 40;
  const navigationDone = (f) => Object.values(f.study || {}).filter((x) => x && x.fin).length;
  function navigationStatus() { const f = navigationProgress(), d = navigationDone(f); return f.testBest != null ? `Best test ${f.testBest} of ${NAV_QS}` : d ? `${d} of ${NAV_PARTS} parts done` : 'Study, test and explore'; }
  function renderNavigation($main) {
    const f = navigationProgress(), d = navigationDone(f), best = f.testBest, mid = f.test && !f.test.done ? Object.keys(f.test.answers || {}).length : 0;
    $main.innerHTML = `<div class="s2">
      ${secTop('navigation')}
      <section class="cockpit-card" aria-labelledby="nv-h">
        <div class="ck-body">
          <h2 id="nv-h">Read the chart, then find it out the window</h2>
          <p>One cross-country leg in a fictional region: from Aviationary Field past Ridge Pass to Cedar Flats. The chart is on one side and the same land in 3D on the other. Pick a symbol and it lights up in both. Measure the course with a plotter, correct for the wind, work the time and fuel on an E6B, fill in a nav log, then fly the leg. Check yourself against landmarks, use the VOR and GPS, and divert when the weather turns.</p>
          <div class="ck-ways">
            <div><a class="btn enter-btn" href="navigation/#study" id="study-navigation">Study</a><small>Six parts: reading the chart; wind and heading; time, speed and fuel; flying the leg (pilotage and dead reckoning); VOR and GPS; diverting and getting found. Each has a worked example, a guided try and one on your own.</small></div>
            <div><a class="btn enter-btn" href="navigation/#test" id="test-navigation">Test</a><small>${mid ? `Carry on: ${mid} of ${NAV_QS} answered. ` : ''}${NAV_QS} questions in the FAA knowledge test’s style: 30 on this section’s chart and 10 on real FAA test figures. The plotter and the E6B are there, as on the real test. After each answer, the evidence lights up and a link takes you to the Study step that teaches it.</small></div>
            <div><a class="btn enter-btn" href="navigation/#explore" id="explore-navigation">Explore</a><small>Plan your own route with wind and fly it in 3D, play “Where am I?” for as long as you like, and turn the VOR’s course knob anywhere in the region.</small></div>
          </div>
          <p class="ck-count" id="nv-status">${best != null ? `Your best Test: ${best} of ${NAV_QS}. ` : ''}${d ? `You have done ${d} of ${NAV_PARTS} Study parts. ` : ''}Progress and your nav log are saved in this browser.</p>
        </div>
      </section>
      <section class="ck-sources" aria-labelledby="nv-src-h">
        <h2 id="nv-src-h">What’s real and what’s made up</h2>
        <ul>
          <li><b>What to cover</b> follows the Private Pilot Airplane ACS (FAA-S-ACS-6C), Area I, Task D (cross-country flight planning) and Area VI (navigation: pilotage and dead reckoning, navigation systems and radar services, diversion, lost procedures), and the FAA’s published sample questions for the private pilot test.</li>
          <li><b>Every fact about charts and navigation</b> comes from FAA sources, linked on each step and question: the <i>Pilot’s Handbook of Aeronautical Knowledge</i> (chapter 16), the <i>Aeronautical Chart Users’ Guide</i>, the <i>Aeronautical Information Manual</i> and 14 CFR. The Cessna’s numbers come from the Cessna 172S handbook.</li>
          <li><b>Real:</b> the 10 test questions on FAA figures use the FAA’s own Airman Knowledge Testing Supplement (FAA-CT-8080-2H). The figures are linked, not copied.</li>
          <li><b>The FAA does not publish its real test questions.</b> These are new questions written from the ACS, the FAA sample questions and the handbooks.</li>
          <li><b>Made up for practice:</b> the region, its airports, frequencies, VOR, coordinates and the 10° West variation are fictional, and the chart only imitates a sectional. Heights in 3D are stretched 8 times. Never use this section to plan a real flight.</li>
        </ul>
      </section>
      ${sectionNav('navigation')}
    </div>`;
  }
  // ---------- SECTION 11: Plan a complete flight, one practice cross-country in ten steps, then four capstones (planning/) ----------
  // The store: { v: 1, scenarios: { 'practice-tqe-sux': { steps: { '1'..'10': { done } } } }, caps: { 'cap-1'..: { best } },
  // checkride: { result }, logbook }. The section counts as finished once all four capstones have a score.
  function planningProgress() { try { const x = JSON.parse(localStorage.getItem('aviation-academy-planning-v1')); return x && x.v === 1 ? x : {}; } catch { return {}; } }
  const PLAN_STEPS = 10, PLAN_CAPS = 4;
  const planningSteps = (f) => Object.values(f.scenarios?.['practice-tqe-sux']?.steps || {}).filter((x) => x && x.done).length;
  const planningCaps = (f) => Object.values(f.caps || {}).filter((x) => x && x.best).length;
  function planningStatus() { const f = planningProgress(), d = planningSteps(f), c = planningCaps(f); return f.checkride?.result?.pass ? 'Checkride passed' : c ? `${c} of ${PLAN_CAPS} capstones done` : d ? `${d} of ${PLAN_STEPS} steps done` : 'Ten steps, then four capstones'; }
  function renderPlanning($main) {
    const f = planningProgress(), d = planningSteps(f), c = planningCaps(f), ride = f.checkride?.result;
    $main.innerHTML = `<div class="s2">
      ${secTop('planning')}
      <section class="cockpit-card" aria-labelledby="pl-h">
        <div class="ck-body">
          <h2 id="pl-h">Plan a whole cross-country flight, start to finish</h2>
          <p>Everything from the earlier sections comes together on one real-world trip from Tekamah, Nebraska, to Sioux City, Iowa, on an FAA test chart. Ten steps take you from the mission and your personal minimums through the weather, the route, the nav log, performance, weight and balance, fuel and the NOTAMs, to filing and flying the plan. Each step teaches first, then you work it, and a mistake points you to the lesson that explains it.</p>
          <div class="ck-ways">
            <div><a class="btn enter-btn" href="planning/#/1" id="steps-planning">${d ? (d === PLAN_STEPS ? 'Go over the ten steps' : 'Carry on with the steps') : 'Start the ten steps'}</a><small>Ten steps on one practice flight, with an E6B, a plotter on the chart and a hint ladder. Your answers carry forward from step to step, so one early slip costs you once, not on every later line.</small></div>
            <div><a class="btn enter-btn" href="planning/#/cap" id="caps-planning">Capstones</a><small>Four whole flights on your own, from a short local hop to a high, hot and heavy mountain trip: new numbers on every retry, no lessons in view, hints that cost points, and a score by task with every mistake explained.</small></div>
            <div><a class="btn enter-btn" href="planning/#/checkride" id="checkride-planning">Checkride</a><small>Opens after the four capstones: a timed plan with no hints, then an examiner’s “why” questions about your own plan, each tied to the ACS.</small></div>
          </div>
          <p class="ck-count" id="pl-status">${ride ? `Checkride: ${ride.pass ? 'passed' : 'not passed yet'}. ` : ''}${c ? `You have done ${c} of ${PLAN_CAPS} capstones. ` : ''}${d ? `You have done ${d} of ${PLAN_STEPS} steps. ` : ''}Progress, your kneeboard card and your logbook are saved in this browser.</p>
        </div>
      </section>
      <section class="ck-sources" aria-labelledby="pl-src-h">
        <h2 id="pl-src-h">What’s real and what’s made up</h2>
        <ul>
          <li><b>Training only.</b> This section is not for planning or flying a real flight. It uses fixed practice data: no live weather, NOTAMs or charts.</li>
          <li><b>What to cover</b> follows the Private Pilot Airplane ACS (FAA-S-ACS-6C), Area I, Tasks C to F (weather, cross-country planning, the National Airspace System, performance and limitations), and Area VI, Task C (diversion).</li>
          <li><b>Every fact comes from FAA public sources</b>, linked from each lesson: the <i>Pilot’s Handbook of Aeronautical Knowledge</i>, the <i>Aeronautical Information Manual</i>, 14 CFR Part 91, the ACS, the <i>Aeronautical Chart Users’ Guide</i>, the Chart Supplements and the FAA’s knowledge testing supplement. Where a number could not be confirmed, the page says so with a VERIFY note.</li>
          <li><b>Real FAA material:</b> the charts are FAA testing supplement Figures 78 and 80, and the airplane is the supplement’s sample airplane with its own charts, not a Cessna 172. The charts are old test figures, not current charts.</li>
          <li><b>Made up for practice:</b> the people, loads, weather reports, forecasts and NOTAMs. The lessons are waiting for a flight instructor’s review.</li>
        </ul>
      </section>
      ${sectionNav('planning')}
    </div>`;
  }
  // ---------- SECTION 1 view ----------
  let $root = null, revisitFrom = null;
  function renderSection($main, key, sub) {
    document.documentElement.classList.remove('is-home'); homeOff?.(); homeOff = null;
    const sec = resolve(key ?? 1);
    if (!sec) { $main.innerHTML = `<section class="page"><h1>Not found</h1><p>There’s no section called that.</p><p><a class="btn" href="#/course/1">Go to section 1</a></p></section>`; return; }
    if (sec.id === 'judgment') return renderSection2($main);
    if (sec.id === 'basics') return renderSection3($main);
    if (sec.id === 'flight') { renderFlight($main); window.scrollTo(0, 0); return; }
    if (sec.id === 'systems') { renderSystems($main); window.scrollTo(0, 0); return; }
    if (sec.id === 'performance') { renderPerformance($main); window.scrollTo(0, 0); return; }
    if (sec.id === 'weather') { renderWeather($main); window.scrollTo(0, 0); return; }
    if (sec.id === 'airports') { renderAirports($main); window.scrollTo(0, 0); return; }
    if (sec.id === 'airspace') { renderAirspace($main); window.scrollTo(0, 0); return; }
    if (sec.id === 'navigation') { renderNavigation($main); window.scrollTo(0, 0); return; }
    if (sec.id === 'planning') { renderPlanning($main); window.scrollTo(0, 0); return; }
    if (sec.id !== 'becoming') {
      $main.innerHTML = `<div class="s2">${secTop(sec.id)}
        <section class="cockpit-card is-later" aria-labelledby="cl-h">
          <div class="ck-body"><h2 id="cl-h">This section is coming later</h2>
            <p>The course opens one section at a time, and each one is checked against FAA sources and tested before it opens. Until then, the sections before it are open.</p>
            <div class="ck-ways"><div><a class="btn enter-btn" href="#/">Back to the course</a></div></div></div>
        </section>${sectionNav(sec.id)}</div>`;
      window.scrollTo(0, 0); return;
    }
    const st = s1();
    if (sub != null && !isNaN(sub)) st.part = Math.max(0, Math.min(3, sub - 1));
    const pr1 = s1Progress();
    $main.innerHTML = `<div class="s1">
      ${secTop('becoming')}
      <section class="cockpit-card" aria-labelledby="s1-h">
        <div class="ck-body">
          <h2 id="s1-h">What the certificate lets you do, and how you earn it</h2>
          <p>Four short parts. Decide which flights a private pilot may make, follow the two tracks from the first lesson to the checkride, sort what the knowledge test and the checkride each cover, then check yourself with five questions.</p>
          <div class="ck-ways"><div><button class="btn enter-btn" type="button" id="s1-go">${pr1.done ? 'Go over it again' : pr1.started ? `Continue with part ${st.part + 1}` : 'Start part 1'}</button><small>Each part takes a few minutes. Every rule links to the FAA source it comes from.</small></div></div>
          <p class="ck-count">${pr1.done ? 'You have finished this section. ' : pr1.started ? `You have done ${pr1.count} of 4 parts. ` : ''}Progress is saved in this browser.</p>
        </div>
      </section>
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
    document.getElementById('s1-go').addEventListener('click', () => { document.getElementById('s1-parts').scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' }); const h2 = document.querySelector('#stage h2'); h2?.setAttribute('tabindex', '-1'); h2?.focus({ preventScroll: true }); });
    window.scrollTo(0, 0);
  }

  function drawParts() {
    const st = s1(), pr = s1Progress();
    document.getElementById('parts').innerHTML = PARTS.map((p, i) => `<li><button type="button" data-part="${i}" ${i === st.part ? 'aria-current="step"' : ''} class="${pr.parts[i] ? 'done' : ''}"><i aria-hidden="true">${pr.parts[i] ? '✓' : i + 1}</i><span>${esc(p.short)}</span></button></li>`).join('');
    document.querySelectorAll('#parts [data-part]').forEach(b => b.addEventListener('click', () => { revisitFrom = null; showPart(Number(b.dataset.part)); }));
  }

  function showPart(i, { initial = false, focusItem = null } = {}) {
    const st = s1(), dir = i >= st.part ? 1 : -1;
    st.part = i; save();
    if (!initial && location.hash !== `#/course/1/${i + 1}`) history.replaceState(null, '', `#/course/1/${i + 1}`);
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
      const missed = CHECK.filter(q => st.check[q.id] !== q.answer);
      qbox.innerHTML = `<div class="results"><p class="score"><b>${score} of ${CHECK.length}</b> on the first try.</p>
        ${missed.length ? `<p>Worth another look:</p><ul class="missed">${missed.map(q => `<li><button type="button" class="link-btn" data-q="${q.id}">${esc(q.revisit.label)}</button></li>`).join('')}</ul>` : '<p>Every one right. Nicely done.</p>'}
        <button type="button" class="link-btn" id="retake">Try the check again</button></div>`;
      qbox.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => { const q = CHECK.find(x => x.id === b.dataset.q); revisitFrom = { label: 'your results', q: 'results' }; showPart(q.revisit.part, { focusItem: q.revisit.item }); }));
      qbox.querySelector('#retake').addEventListener('click', () => { st.check = {}; save(); drawParts(); el.querySelector('#words').innerHTML = ''; draw(0); });
      words();
    }
    function words() {
      const box = el.querySelector('#words');
      box.innerHTML = `<div class="words"><h3>Say it in your own words</h3><p class="part-sub">Type or just say each one out loud, then compare.</p>
        ${WORDS.map(w => `<div class="word"><label for="${w.id}">${esc(w.prompt)}</label><textarea id="${w.id}" rows="2">${esc(st.words[w.id] || '')}</textarea>
          <details><summary>Compare with ours</summary><p>${esc(w.model)}</p></details></div>`).join('')}
        <div class="done-panel"><h3>Section 1 complete</h3><p>Next up is <b>Pilot judgment and risk</b>.</p>
        <div class="btn-row"><a class="btn" href="#/">Back to the course</a><a class="btn ghost" href="walkaround/">Explore the Cessna</a></div></div></div>`;
      box.querySelectorAll('textarea').forEach(t => t.addEventListener('input', () => { st.words[t.id] = t.value; save(); }));
      if (!st.done) { st.done = true; save(); drawParts(); }
      animate(box.firstElementChild, [{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
    }
    if (focusItem === 'results' || (focusItem == null && at < 0)) finish(); else draw(focusItem != null ? focusItem : at);
    return el;
  }

  return { SECTIONS, resolve, isDev, renderHome, renderSection, outlineHTML, progress: s1Progress, reset: () => { P = {}; save(); } };
})();
