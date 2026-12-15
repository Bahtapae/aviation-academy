// Step 10, File and fly. Five parts:
//   #/10/form    the VFR flight plan on FAA Form 7233-4 (AIM 5-1-5 and Appendix 4), the boxes a student fills graded
//                with flyspec.js flightPlanSpec; the made-up registration, equipment, colour and pilot are given
//   #/10/open    opening and closing it, what happens if it is never closed, and flight following, with questions
//   #/10/fly     "Fly your plan": the airplane flies the student's own magnetic heading and leg times from Step 5
//                through the scenario's real wind on the sectional, beside a ghost on the correct heading; planned and
//                actual time and fuel at each checkpoint, and the reason when the plan misses (from the Step 5 grading)
//   #/10/divert  the mid-flight curveball: a thunderstorm over the destination; pick an airport, estimate heading,
//                distance, time and fuel against the clock (graded on accuracy and speed)
//   #/10/check   the summary, and NWKRAFT's K (known ATC delays) and A (alternatives)
import { esc, fmt, lesson, fact, results, tabs, reduced, mcq, feedback, lessonUrl, lessonTitle, verifyNote } from '../ui.js';
import { hintLadder, wireHints, costSpan, fillCost, hintCost } from '../hints.js';
import { gl } from '../glossary.js';
import { gradeChain, num } from '../grade.js';
import * as C from '../calc.js';
import { navLegs, navResult, routeGeo } from '../expect.js';
import { navlogSpec } from '../navspec.js';
import { flightPlanSpec, fpEntries, replay, diversionFacts, diversionSpec, speedPoints, hhmm } from '../flyspec.js';
import { createChart } from '../chartview.js';
import { createPlotter } from '../plotter.js';

const PARTS = ['form', 'open', 'fly', 'divert', 'check'];
const NAMES = { form: 'File the flight plan', open: 'Open, close, flight following', fly: 'Fly your plan', divert: 'Divert', check: 'Check' };
const f1 = (x) => fmt(x, 1), f0 = (x) => fmt(x, 0);
const D2R = Math.PI / 180;
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function render(host, ctx) {
  const sc = ctx.D.scenario, ac = ctx.D.aircraft, A = sc.airports[sc.route.from], B = sc.airports[sc.route.to];
  let sub = PARTS.includes(ctx.sub) ? ctx.sub : 'form';
  const st = () => ctx.store.step(10);
  const Q = sc.fly.questions, qPart = (p) => Q.filter((q) => q.part === p);
  const fpSpec = flightPlanSpec(sc, ac), F = fpSpec.f;
  let cleanup = [];

  host.innerHTML = `<div class="page fly">
    <p class="kicker">Step 10 of 10</p><h2 class="step">File and fly</h2>
    <p class="lede">The plan is made. File it so someone comes looking if you don’t arrive, fly it through the real wind and see whether your numbers hold, then handle the curveball every cross-country can throw: weather where you were going.</p>
    <div id="ytabs"></div><div id="ypart" class="slidein"></div><div id="ynext"></div><p class="sr" aria-live="polite" id="ylive"></p></div>`;
  const live = host.querySelector('#ylive');

  function done(p) {
    const s = st();
    if (p === 'form') return !!s.fpGraded;
    if (p === 'open') return qPart('open').every((q) => s.answers?.[q.id] != null);
    if (p === 'fly') return !!s.replay?.flown;
    if (p === 'divert') return !!s.div?.graded;
    return !!s.done;
  }
  function draw() {
    cleanup.forEach((f) => f()); cleanup = [];
    host.querySelector('#ytabs').innerHTML = tabs(10, PARTS.map((id) => ({ id, label: NAMES[id], done: done(id) })), sub);
    const part = host.querySelector('#ypart');
    part.innerHTML = PANEL[sub]();
    part.classList.remove('in'); void part.offsetWidth; part.classList.add('in');
    const i = PARTS.indexOf(sub);
    host.querySelector('#ynext').innerHTML = `<div class="next">${i > 0 ? `<a class="btn ghost" href="#/10/${PARTS[i - 1]}">‹ ${NAMES[PARTS[i - 1]]}</a>` : '<a class="btn ghost" href="#/9">‹ Step 9: Airports, NOTAMs and airspace</a>'}${i < PARTS.length - 1 ? `<a class="btn" href="#/10/${PARTS[i + 1]}">${NAMES[PARTS[i + 1]]} ›</a>` : '<a class="btn" href="#/cap">The capstones ›</a>'}</div>`;
    WIRE[sub]?.();
  }

  // ---------------------------------------------------------------- the form
  const FORM_LABELS = { rules: 'Item 8 flight rules', wake: 'Item 9 wake turbulence category', dep: 'Item 13 departure airport', depTime: 'Item 13 time (UTC)', speed: 'Item 15 cruising speed', level: 'Item 15 level', route: 'Item 15 route', dest: 'Item 16 destination', eet: 'Item 16 total EET', altn: 'Item 16 alternate', endurance: 'Item 19 endurance', pob: 'Item 19 persons on board' };
  function fpGrade() { return gradeChain(fpSpec, fpEntries(st().fp || {}), ctx.D.tolerances); }
  const fpFmt = (v, r) => {
    if (v === '' || v == null) return '';
    if (r.id === 'eet' || r.id === 'endurance') { const m = Number(v); return Number.isFinite(m) ? `${hhmm(m)} (${f0(m)} min)` : String(v); }
    if (r.id === 'speed') return Number.isFinite(+v) ? `N${String(Math.round(+v)).padStart(4, '0')} (${f0(+v)} kt)` : String(v);
    if (r.id === 'pob') return `P/${String(v).padStart(3, '0')}`;
    if (r.id === 'level' && v === '__vfr') return 'VFR';
    return String(v);
  };
  function box(id, { w = 6, ph = '', label, mono = true } = {}) {
    const en = st().fp || {}, g = st().fpGraded ? fpGrade() : null, r = g?.results.find((x) => x.id === id), m = r ? (r.ok ? 'ok' : 'no') : '';
    return `<label class="fpb ${m}" style="--w:${w}"><span class="fpl">${esc(label)}</span><input id="fp-${id}" data-f="${id}" autocomplete="off" spellcheck="false" ${mono ? 'class="mono"' : ''} placeholder="${esc(ph)}" aria-label="${esc(FORM_LABELS[id])}" value="${esc(en[id] ?? '')}"><span class="mk" aria-hidden="true">${m === 'ok' ? '✓' : m === 'no' ? '✗' : ''}</span></label>`;
  }
  const given = (label, v, w = 6) => `<span class="fpb given" style="--w:${w}"><span class="fpl">${esc(label)}</span><span class="fpv mono">${esc(v)}</span></span>`;
  function formHtml() {
    return `<form class="fp paper" id="fpform" novalidate aria-label="FAA Form 7233-4, the boxes a VFR flight needs">
      <div class="fp-h"><b>INTERNATIONAL FLIGHT PLAN</b><span>FAA Form 7233-4 · the boxes a VFR flight needs</span></div>
      <div class="fp-row"><span class="fpn">7</span>${given('Aircraft identification', F.acid, 8)}<span class="fpn">8</span>${box('rules', { w: 3, label: 'Flight rules', ph: '?' })}${given('Type of flight (optional in the U.S.)', '—', 5)}</div>
      <div class="fp-row"><span class="fpn">9</span>${given('Number', '—', 3)}${given('Type of aircraft', F.type, 5)}${box('wake', { w: 3, label: 'Wake turb. cat.', ph: '?' })}<span class="fpn">10</span>${given('Equipment', `${F.eq10a} / ${F.eq10b}`, 5)}</div>
      <div class="fp-row"><span class="fpn">13</span>${box('dep', { w: 5, label: 'Departure aerodrome', ph: 'XXXX' })}${box('depTime', { w: 4, label: 'Time (UTC)', ph: 'HHMM' })}</div>
      <div class="fp-row"><span class="fpn">15</span>${box('speed', { w: 5, label: 'Cruising speed', ph: 'N0000' })}${box('level', { w: 4, label: 'Level', ph: 'A000' })}${box('route', { w: 8, label: 'Route', ph: '' })}</div>
      <div class="fp-row"><span class="fpn">16</span>${box('dest', { w: 5, label: 'Destination aerodrome', ph: 'XXXX' })}${box('eet', { w: 4, label: 'Total EET', ph: 'HHMM' })}${box('altn', { w: 5, label: 'Altn aerodrome', ph: 'XXXX' })}</div>
      <div class="fp-row"><span class="fpn">18</span>${given('Other information', F.type18, 14)}</div>
      <div class="fp-row"><span class="fpn">19</span>${box('endurance', { w: 4, label: 'Endurance E/', ph: 'HHMM' })}${box('pob', { w: 3, label: 'Persons on board P/', ph: '000' })}${given('Aircraft colour', F.color, 6)}${given('Pilot in command', F.pilot, 8)}</div>
    </form>
    <div class="wsact"><button type="button" class="btn" id="fp-check">Check my flight plan</button><button type="button" class="btn ghost" id="fp-clear">Clear</button></div>
    ${hintLadder(10)}
    <div id="fp-res" aria-live="polite">${st().fpGraded ? fpRes(fpGrade()) : ''}</div>`;
  }
  function fpRes(g) {
    const wrong = g.results.filter((r) => !r.ok);
    return `<p class="score" tabindex="-1">${g.score.right} of ${g.score.total} boxes right${costSpan(10, g.score.right, g.score.total)}</p>${wrong.length ? results({ results: wrong }, fpFmt) : '<p class="ok">Your flight plan is ready to file. Next: opening it, closing it, and what happens if you forget.</p>'}`;
  }

  // ---------------------------------------------------------------- the questions (open and check parts)
  const qsHtml = (qs) => `<div class="qs">${qs.map((q, i) => mcq(q, i + 1, st().answers?.[q.id] ?? null)).join('')}</div>`;
  function wireQs(el, qs) {
    el.querySelectorAll('.q').forEach((bx) => {
      const q = qs.find((x) => x.id === bx.dataset.q); if (!q) return;
      if (st().answers?.[q.id] != null) bx.querySelectorAll('input').forEach((i) => { i.disabled = true; });
      bx.querySelectorAll('input[type=radio]').forEach((r) => r.addEventListener('change', () => {
        const answers = { ...(st().answers || {}) }; if (answers[q.id] != null) return;   // the first answer counts
        answers[q.id] = r.value; ctx.store.setStep(10, { answers });
        bx.querySelectorAll('label').forEach((l) => { const v = l.querySelector('input').value; l.classList.toggle('ok', v === q.answer); l.classList.toggle('no', v === r.value && v !== q.answer); l.querySelector('input').disabled = true; });
        bx.querySelector('.fbw').innerHTML = feedback(q, r.value);
        host.querySelector('#ytabs').innerHTML = tabs(10, PARTS.map((id) => ({ id, label: NAMES[id], done: done(id) })), sub);
        maybeDone();
      }));
    });
  }

  // ---------------------------------------------------------------- Fly your plan
  const G = routeGeo(sc), N = navResult(sc, ac), Lg = navLegs(sc, ac), pl = sc.route.plotter;
  const AB = { x: B.chart.x - A.chart.x, y: B.chart.y - A.chart.y }, ABlen = Math.hypot(AB.x, AB.y), u = { x: AB.x / ABlen, y: AB.y / ABlen };
  /** a point along and to the side of the course (NM, + right) in chart pixels: the course is the straight line on the chart */
  const ptAt = (along, cross) => ({ x: A.chart.x + u.x * (along / G.distNM) * ABlen - u.y * cross * pl.pxPerNM, y: A.chart.y + u.y * (along / G.distNM) * ABlen + u.x * cross * pl.pxPerNM });
  function myPlan() {
    const en = ctx.store.step(5).entries || {}, mh = num(en.mh), legs = G.legs.map((l) => ({ timeMin: num(en['t_' + l.to]) ?? undefined, fuelGal: num(en['f_' + l.to]) ?? undefined }));
    const own = Number.isFinite(mh) && mh != null, missing = !own || legs.some((l) => !Number.isFinite(l.timeMin) || !Number.isFinite(l.fuelGal));
    return { own, missing, en, plan: own ? { mh, legs: legs.map((l) => ({ timeMin: Number.isFinite(l.timeMin) ? l.timeMin : undefined, fuelGal: Number.isFinite(l.fuelGal) ? l.fuelGal : undefined })) } : {} };
  }
  /** why the plan misses: the first heading mistake and the first time mistake in the Step 5 grading */
  function reasons(en) {
    if (!en || !Object.keys(en).length) return {};
    const g = gradeChain(navlogSpec(sc, ac), en, ctx.D.tolerances), bad = (r) => !r.ok && !r.blank;
    const head = g.results.find((r) => ['tc', 'wca', 'th', 'mh'].includes(r.id) && bad(r));
    const time = g.results.find((r) => r.id === 'gs' && bad(r)) || g.results.find((r) => /^t_/.test(r.id) && bad(r)) || g.results.find((r) => /^d_/.test(r.id) && bad(r));
    const fuel = g.results.find((r) => /^f_/.test(r.id) && bad(r));
    return { head, time, fuel };
  }
  const reasonLine = (r, what) => (r ? `<li><b>${what}:</b> ${esc(r.label)}. ${esc(r.cause?.text || '')} <a class="go" href="${lessonUrl(r.cause?.lesson || r.lesson, r.cause?.spot || r.spot)}">Lesson: ${esc(lessonTitle(r.cause?.lesson || r.lesson))}</a></li>` : '');
  function flyHtml() {
    const mp = myPlan(), R = replay(sc, ac, mp.plan), why = reasons(mp.en);
    const rows = R.pts.map((p, i) => `<tr data-i="${i}" class="${p.ok ? 'ok' : 'no'}"><th scope="row">${esc(p.name.replace(/\s*\(.*\)$/, ''))}</th>
      <td>${f1(p.planMin)}</td><td class="act">${Number.isFinite(p.actMin) ? f1(p.actMin) : '—'}</td><td class="${p.onTime ? '' : 'bad'}">${Number.isFinite(p.dtMin) ? (p.dtMin >= 0 ? '+' : '−') + f1(Math.abs(p.dtMin)) : '—'}</td>
      <td>${f1(p.planGal)}</td><td class="act">${Number.isFinite(p.actGal) ? f1(p.actGal) : '—'}</td><td class="${p.onCourse ? '' : 'bad'}">${f1(Math.abs(p.crossErr))} ${p.crossErr >= 0.05 ? 'right' : p.crossErr <= -0.05 ? 'left' : ''}</td><td class="vd">${p.ok ? '✓' : '✗'}</td></tr>`).join('');
    return lesson('fly-replay', `
      <p>${mp.own ? `The airplane holds <b>your</b> magnetic heading from Step 5, <b>${f0(R.mh)}°</b>, at ${f0(R.tas)} knots true through the real wind (${sc.cruise.wind.dir}° at ${sc.cruise.wind.kt} knots). The ghost holds the correct heading, ${f0(R.truth.mh)}°.` : `You haven’t filled in the heading of your <a href="#/5/log">navigation log</a> yet, so this flies the correct plan (magnetic heading ${f0(R.truth.mh)}°). Fill in Step 5 and come back to fly your own.`}${mp.own && mp.missing ? ' Boxes you left empty in the log are flown with the correct numbers.' : ''}</p>
      <div class="flygrid">
        <div class="flychart" id="ychart"></div>
        <div class="flyside">
          <div class="flyctl"><button type="button" class="btn" id="y-play">${reduced() ? 'Next checkpoint' : 'Fly'}</button><button type="button" class="btn ghost" id="y-reset">Back to Tekamah</button>
            <label class="flyt"><span>Time since overhead ${esc(A.id)}</span><input type="range" id="y-t" min="0" max="${(R.pts[R.pts.length - 1].actMin * 1.02).toFixed(1)}" step="0.1" value="0" aria-valuetext="0 minutes"></label>
            <p class="flynow" id="y-now">0.0 min · 0.0 gal burned</p></div>
          <div class="legend"><span><i class="lg me"></i>Your plan</span><span><i class="lg gh"></i>Ghost (correct heading)</span><span><i class="lg ln"></i>Course line</span></div>
          <div class="verdict ${R.ok ? 'ok' : 'no'}" id="y-verdict" ${st().replay?.flown ? '' : 'hidden'}>
        ${R.ok ? `<p><b>Your plan holds.</b> Every checkpoint within a minute of your time and a mile of the line.${mp.own ? '' : ' (This was the correct plan.)'}</p>`
          : `<p><b>${R.right} of ${R.total} checkpoints on time and on the line.</b> ${Math.abs(C.angDiff(R.me.track, R.tc)) > 0.5 ? `Your heading tracks ${f0(R.me.track)}° over the ground, ${f1(Math.abs(C.angDiff(R.me.track, R.tc)))}° ${C.angDiff(R.me.track, R.tc) > 0 ? 'right' : 'left'} of the ${f0(R.tc)}° course.` : 'The heading holds the line; the times don’t match.'}</p>
             <ul class="why">${reasonLine(why.head, 'Heading')}${reasonLine(why.time, 'Times')}${reasonLine(why.fuel, 'Fuel')}${!why.head && !why.time && !why.fuel ? '<li>The log’s numbers were checked against your own earlier answers; compare the rows above with your <a href="#/5/log">navigation log</a>.</li>' : ''}</ul>`}
        <p class="small">${fact('acs-xc-standard', { short: true })} <span class="cite">ACS PA.VI.A.S5, S6</span> Here the airplane flies perfectly, so the replay holds your plan to a minute and a mile: any miss is the plan’s.</p></div>
        </div>
      </div>
      <div class="tblwrap"><table class="flyt-tab"><caption>Planned against flown, at each checkpoint (minutes and gallons from overhead ${esc(A.id)})</caption>
        <thead><tr><th scope="col">Checkpoint</th><th scope="col">Plan min</th><th scope="col">Flown min</th><th scope="col">Late (+) / early (−)</th><th scope="col">Plan gal</th><th scope="col">Flown gal</th><th scope="col">Off the course line (NM)</th><th scope="col"><span class="sr">Result</span></th></tr></thead>
        <tbody>${rows}</tbody></table></div>
      <p class="small">${fact('scenario-replay', { short: true })}</p>`, { cls: 'wide' });
  }

  // ---------------------------------------------------------------- the diversion
  const DV = sc.diversion, cand = (id) => DV.candidates.find((c) => c.id === id), atCp = sc.route.checkpoints.find((c) => c.id === DV.at);
  const DIV_LABELS = { pick: 'Your diversion airport', dmh: 'Magnetic heading', ddist: 'Distance', dmin: 'Time', dgal: 'Fuel' };
  function divGrade() {
    const d = st().div || {}, c = cand(d.pick); if (!c) return null;
    const spec = diversionSpec(sc, ac, c.id), g = gradeChain(spec, d.en || {}, ctx.D.tolerances);
    const pts = d.sec != null ? speedPoints(d.sec, DV.speed) : 0;
    return { c, spec, g, pick: c.safe ? 1 : 0, speed: pts, right: g.score.right + (c.safe ? 1 : 0) + pts, total: g.score.total + 1 + 2 };
  }
  const divFmt = (v, r) => (v === '' || v == null ? '' : Number.isFinite(+v) ? `${r.id === 'dmh' ? String(Math.round(+v)).padStart(3, '0') + '°' : f1(+v)}${r.id === 'ddist' ? ' NM' : r.id === 'dmin' ? ' min' : r.id === 'dgal' ? ' gal' : ''}` : String(v));
  function divHtml() {
    const d = st().div || {}, started = !!d.startedAt, gd = d.graded ? divGrade() : null;
    const intro = `<p>${fact('divert-how', { short: true })} <span class="cite">PHAK 16-34, 16-35</span></p>
      <p class="small">${fact('ts-avoid', { short: true })} <span class="cite">AIM 7-1-29</span></p>
      <p class="small">${fact('acs-divert-standard', { short: true })} <span class="cite">ACS PA.VI.C.S1, S2, S6</span> Here: the airport counts 1 point, each estimate 1, and speed 2 more (done within ${DV.speed.full / 60} minutes) or 1 (within ${DV.speed.half / 60}).</p>`;
    if (!started) return lesson('fly-divert', `${intro}
      <div class="divstart card"><p>You are on your way to ${esc(B.name)}, flight plan open, at ${sc.cruise.altitude.toLocaleString('en-US')} ft. When you press start, the clock runs until you press <i>Check my diversion</i>.</p>
        <button type="button" class="btn" id="dv-start">Start: something is happening ahead</button></div>`, { cls: 'wide' });
    const en = d.en || {}, picked = d.pick;
    const candList = DV.candidates.map((c) => `<label class="dvc ${gd ? (c.id === picked ? (c.safe ? 'ok' : 'no') : '') : ''}"><input type="radio" name="dv-pick" value="${esc(c.id)}" ${c.id === picked ? 'checked' : ''} ${gd ? 'disabled' : ''}><span><b>${esc(c.name)}</b> (${esc(c.id)}) <small>${esc(c.city)} · runway ${esc(c.runway)} · CTAF ${esc(c.ctaf)} · elevation ${c.elev.toLocaleString('en-US')} ft</small></span></label>`).join('');
    const inp = (id, unit, small) => { const r = gd?.g.results.find((x) => x.id === id), m = r ? (r.ok ? 'ok' : 'no') : ''; return `<tr><th scope="row">${esc(DIV_LABELS[id])}${small ? `<small>${small}</small>` : ''}</th><td class="in ${m}"><input id="dv-${id}" data-f="${id}" inputmode="decimal" autocomplete="off" aria-label="${esc(DIV_LABELS[id])}" value="${esc(en[id] ?? '')}" ${gd ? 'disabled' : ''}><span class="u">${unit}</span><span class="mk" aria-hidden="true">${m === 'ok' ? '✓' : m === 'no' ? '✗' : ''}</span></td></tr>`; };
    return lesson('fly-divert', `<div class="divgrid">
        <div class="flychart" id="dchart"></div>
        <div class="dvside">
          <div class="dvclock" id="dv-clock" role="timer" aria-label="Time since you started the diversion">${gd ? mmss(d.sec) : '0:00'}</div>
          <p class="dvstory"><b>${esc(atCp.name.replace(/\s*\(.*\)$/, ''))}, ${sc.cruise.altitude.toLocaleString('en-US')} ft.</b> ${esc(DV.story)}</p>
          <p class="small">${verifyNote(DV.verify)}</p>
          <div class="dvgiven"><b>Your numbers</b>: ${f0(N.tas)} knots true, ${f1(N.gph)} gallons per hour, wind ${sc.cruise.wind.dir}° at ${sc.cruise.wind.kt} knots, variation ${esc(sc.route.variation.replace('E', '° east').replace('W', '° west'))}. <i>Plotter on Lakeport</i> puts the plotter’s 0 mark there; turn it with [ and ] or its knob, and slide it with the arrow keys.</div>
          <fieldset class="dvpick"><legend>Where do you divert to?</legend>${candList}</fieldset>
          <form class="ws paper" id="dvform" novalidate><table class="wst"><caption class="sr">Your estimate</caption><tbody>
            ${inp('dmh', '°', 'course, wind, variation')}${inp('ddist', 'NM')}${inp('dmin', 'min')}${inp('dgal', 'gal')}</tbody></table></form>
          <div class="wsact">${gd ? '<button type="button" class="btn ghost" id="dv-again">Try it again (new clock)</button>' : '<button type="button" class="btn" id="dv-check">Check my diversion</button><button type="button" class="btn ghost" id="dv-plot">Plotter on Lakeport</button>'}</div>
          ${gd ? '' : hintLadder(10)}
        </div></div>
      <div id="dv-res" aria-live="polite">${gd ? divRes(gd) : ''}</div>
      ${intro}`, { cls: 'wide' });
  }
  function divRes(gd) {
    const d = st().div, f = gd.spec.d, wrong = gd.g.results.filter((r) => !r.ok);
    return `<p class="score" tabindex="-1">${gd.right} of ${gd.total} points: airport ${gd.pick} of 1, estimates ${gd.g.score.right} of ${gd.g.score.total}, speed ${gd.speed} of 2 (${mmss(d.sec)})${costSpan(10, gd.right, gd.total)}</p>
      <p class="${gd.c.safe ? 'ok' : 'bad'}"><b>${esc(gd.c.name)}: ${gd.c.safe ? (gd.c.best ? 'the best choice.' : 'a good choice.') : 'not a safe choice.'}</b> ${esc(gd.c.why)}${gd.c.safe ? '' : ` <a class="go" href="${lessonUrl('fly-divert')}">Lesson: ${esc(lessonTitle('fly-divert'))}</a>`}</p>
      <p class="small">From ${esc(f.P.name.replace(/\s*\(.*\)$/, ''))} to ${esc(gd.c.name)}: true course ${f0(f.tc)}°, ${f1(f.distNM)} NM; wind correction ${f.wca >= 0 ? '+' : '−'}${f1(Math.abs(f.wca))}°, magnetic heading ${String(Math.round(f.mh)).padStart(3, '0')}°, groundspeed ${f0(f.gs)} knots, ${f1(f.min)} minutes, ${f1(f.gal)} gallons.</p>
      ${wrong.length ? results({ results: wrong }, divFmt) : '<p class="ok">Every estimate is within the in-flight tolerances.</p>'}`;
  }

  // ---------------------------------------------------------------- the check
  function checkHtml() {
    const s = st(), fg = s.fpGraded ? fpGrade() : null, gd = s.div?.graded ? divGrade() : null, oq = qPart('open'), cq = qPart('check');
    const qr = (qs) => qs.filter((q) => s.answers?.[q.id] === q.answer).length, ans = (qs) => qs.filter((q) => s.answers?.[q.id] != null).length;
    const row = (name, href, val, ok) => `<tr class="${ok == null ? '' : ok ? 'ok' : 'no'}"><th scope="row"><a href="${href}">${esc(name)}</a></th><td>${val}</td></tr>`;
    return lesson('fly-check', `<p>Two letters of NWKRAFT are left: <b>K</b>, known ATC delays, and <b>A</b>, alternatives. Both come from 14 CFR 91.103. ${fact('91-103-text', { short: true })} <span class="cite">14 CFR 91.103(a)</span></p>
      ${qsHtml(cq)}
      <div class="tblwrap"><table class="sumt"><caption>Step 10 so far</caption><tbody>
        ${row(NAMES.form, '#/10/form', fg ? `${fg.score.right} of ${fg.score.total} boxes` : 'not checked yet', fg ? fg.score.right === fg.score.total : null)}
        ${row(NAMES.open, '#/10/open', ans(oq) ? `${qr(oq)} of ${oq.length} right on the first try${ans(oq) < oq.length ? ` (${oq.length - ans(oq)} to answer)` : ''}` : 'not answered yet', ans(oq) === oq.length ? qr(oq) === oq.length : null)}
        ${row(NAMES.fly, '#/10/fly', s.replay?.flown ? `${s.replay.right} of ${s.replay.total} checkpoints${s.replay.own ? '' : ' (the correct plan: your log was empty)'}` : 'not flown yet', s.replay?.flown ? s.replay.right === s.replay.total : null)}
        ${row(NAMES.divert, '#/10/divert', gd ? `${gd.right} of ${gd.total} points in ${mmss(s.div.sec)}` : 'not done yet', gd ? gd.right === gd.total : null)}
        ${row('Known delays and alternatives', '#/10/check', ans(cq) ? `${qr(cq)} of ${cq.length}` : 'not answered yet', ans(cq) === cq.length ? qr(cq) === cq.length : null)}
      </tbody></table></div>
      <p id="y-done" class="${s.done ? 'ok' : 'small'}">${s.done ? 'Step 10 is done: K and A are ticked, and every step of the practice flight is planned. Print your kneeboard card, then try the capstones: the same skills, new flights, no lessons on screen.' : 'The step is done when the form is checked, every question is answered, the plan is flown and the diversion is checked.'}</p>
      <div class="row"><a class="btn ghost" href="#/kneeboard">Print your kneeboard card</a><a class="btn ghost" href="#/logbook">Your logbook</a><a class="btn" href="#/cap">The four capstones ›</a></div>`);
  }
  function maybeDone() {
    const s = st(); if (s.done) return;
    if (s.fpGraded && Q.every((q) => s.answers?.[q.id] != null) && s.replay?.flown && s.div?.graded) {
      const fg = fpGrade(), gd = divGrade(), qR = Q.filter((q) => s.answers[q.id] === q.answer).length;
      const right = fg.score.right + qR + s.replay.right + gd.right, total = fg.score.total + Q.length + s.replay.total + gd.total;
      ctx.done({ score: { right, total }, hintCost: hintCost(ctx.store, 10), doneAt: Date.now() });
      if (sub === 'check') { draw(); const el = host.querySelector('#y-done'); el.tabIndex = -1; el.focus(); }
      live.textContent = 'Step 10 is done. NWKRAFT K and A are ticked.';
    }
  }

  const PANEL = {
    form: () => `${lesson('fly-plan', `<p>${fact('fp-not-required', { short: true })} <span class="cite">AIM 5-1-5</span></p>
        <p>The form is the international one, FAA Form 7233-4. A VFR flight in the U.S. needs only some of its boxes. Most come straight from your plan: the ${gl('tas', 'true airspeed')} and altitude from the navigation log, the total time with the climb, the ${gl('endurance', 'fuel endurance')} from the fuel on board.</p>
        <details class="how"><summary>What goes in each box</summary><p data-spot="item8"><b>Item 8, flight rules:</b> V for VFR.</p><p data-spot="item9"><b>Item 9:</b> the type designator, or ZZZZ when the airplane has none (then Item 18 says what it is, after TYP/), and the wake turbulence category: L for a maximum takeoff weight of 15,500 lb or less.</p>
          <p data-spot="item13"><b>Item 13:</b> the departure airport’s four-letter identifier (a U.S. three-letter one takes a K: TQE is KTQE) and the departure time in UTC, four digits.</p>
          <p data-spot="item15"><b>Item 15:</b> the cruising speed as true airspeed, N and four digits in knots (158 knots is N0158); the altitude as A and three digits in hundreds of feet (5,500 ft is A055); the route, DCT for direct.</p>
          <p data-spot="item16"><b>Item 16:</b> the destination, the total ${gl('eet', 'estimated elapsed time')} as HHMM (the PHAK’s example adds the climb), and the alternate if you have one.</p>
          <p data-spot="item19"><b>Item 19:</b> at least E/ (how long the usable fuel lasts, HHMM), P/ (everyone on board), the colour of the airplane, and the pilot’s name and phone number.</p>
          <p class="cite">${esc('AIM Appendix 4, Items 7 to 19; PHAK p. 16-21')}</p></details>
        <p class="small">${fact('fp-ete-climb', { short: true })} <span class="cite">PHAK 16-21</span></p>
        <p class="small">${fact('scenario-file', { short: true })} ${esc(sc.file.note)} ${esc(sc.file.fssNote)}</p>
        ${formHtml()}`, { cls: 'wide' })}`,
    open: () => `${lesson('fly-open', `<p>${fact('fp-activate', { short: true })} <span class="cite">AIM 5-1-5</span></p>
        <p>${fact('fp-close', { short: true })} <span class="cite">AIM 5-1-14</span></p>
        <div class="tline" aria-label="Your flight plan's day, as a timeline"><div class="tl-row"><span class="tl-t">${esc(sc.mission.departUtc)}</span><span class="tl-e">Take off from ${esc(A.id)}, then open the plan with Flight Service.</span></div>
          <div class="tl-row"><span class="tl-t">${esc(sc.weather.eta)}</span><span class="tl-e">Your ETA at ${esc(B.id)}. Land, then close it.</span></div>
          <div class="tl-row warn"><span class="tl-t">${hhmm(Number(sc.weather.eta.slice(0, 2)) * 60 + Number(sc.weather.eta.slice(2, 4)) + 30)}Z</span><span class="tl-e">Not closed by now? Search and rescue procedures start.</span></div></div>
        ${verifyNote(ctx.D.sources.facts['fp-activate'].verify)}
        ${qsHtml(qPart('open').filter((q) => q.lesson === 'fly-open'))}`)}
      ${lesson('fly-follow', `<p>${fact('ff-service', { short: true })} <span class="cite">AIM 4-1-15</span></p>
        <p>${fact('ff-why', { short: true })} <span class="cite">PHAK 2-21, 14-30</span></p>
        <p class="small">On this flight, the frequency is on your card from Step 9: Sioux City Approach. Ask after takeoff, once you are clear of the pattern at Tekamah.</p>
        ${qsHtml(qPart('open').filter((q) => q.lesson === 'fly-follow'))}`)}`,
    fly: flyHtml,
    divert: divHtml,
    check: checkHtml,
  };

  // ---------------------------------------------------------------- chart drawing shared by fly and divert
  const S = (cv) => 1 / cv.k;
  const planeIcon = (cls) => `<g class="${cls}"><path d="M0 -13 L3 -3 L13 2 L13 5 L3 3 L2 10 L6 13 L6 15 L0 13.5 L-6 15 L-6 13 L-2 10 L-3 3 L-13 5 L-13 2 L-3 -3 Z"/></g>`;
  function meridians(cv, lons, latMid) {
    const north = { x: Math.sin(pl.north * D2R), y: -Math.cos(pl.north * D2R) };
    cv.grid.innerHTML = lons.map((lon) => { const p = C.toChart(sc.chart.georef, latMid, lon); return `<line class="ov-mer" x1="${(p.x - north.x * 2600).toFixed(1)}" y1="${(p.y - north.y * 2600).toFixed(1)}" x2="${(p.x + north.x * 2600).toFixed(1)}" y2="${(p.y + north.y * 2600).toFixed(1)}"/>`; }).join('');
  }

  const WIRE = {
    form: () => {
      const form = host.querySelector('#fpform');
      wireHints(host, 10, ctx, () => { if (st().fpGraded) { host.querySelector('#fp-res').innerHTML = fpRes(fpGrade()); fillCost(host, 10, ctx.store); } });
      const save = () => { const en = {}; form.querySelectorAll('input[data-f]').forEach((x) => { if (x.value.trim() !== '') en[x.dataset.f] = x.value.trim(); }); ctx.store.setStep(10, { fp: en }); };
      form.addEventListener('input', save); form.addEventListener('submit', (e) => e.preventDefault());
      host.querySelector('#fp-check').addEventListener('click', () => { save(); const g = fpGrade(); ctx.store.setStep(10, { fpGraded: Date.now(), fpScore: g.score }); draw(); host.querySelector('#fp-res .score')?.focus(); maybeDone(); });
      host.querySelector('#fp-clear').addEventListener('click', () => { ctx.store.setStep(10, { fp: {}, fpGraded: false }); draw(); });
    },
    open: () => { wireQs(host, qPart('open')); },
    check: () => { wireQs(host, qPart('check')); maybeDone(); },
    fly: () => {
      const mp = myPlan(), R = replay(sc, ac, mp.plan);
      const cv = createChart(host.querySelector('#ychart'), { sc, label: `FAA sectional chart excerpt, Figure 78: your plan flown from ${A.name} toward ${B.name}`, onKeyHint: 'The buttons and the time slider beside the chart fly the plan.' });
      cleanup.push(() => cv.destroy());
      const T = { t: 0, play: false, raf: 0, last: 0 }, end = R.pts[R.pts.length - 1].actMin * 1.02;
      const pos = (fl, t) => { const off = C.angDiff(fl.track, R.tc) * D2R, d = (fl.gs * t) / 60; return { along: d * Math.cos(off), cross: d * Math.sin(off) }; };
      const track = (fl) => C.angDiff(fl.track, R.tc);
      function scene() {
        const s = S(cv), me = pos(R.me, T.t), gh = pos(R.ghost, T.t), pm = ptAt(me.along, me.cross), pg = ptAt(gh.along, gh.cross), a0 = ptAt(0, 0), b0 = ptAt(G.distNM, 0);
        const rot = (fl) => ((Math.atan2(u.x, -u.y) / D2R) + track(fl)).toFixed(1);
        let h = `<line class="fl-course" x1="${a0.x}" y1="${a0.y}" x2="${b0.x}" y2="${b0.y}"/>`;
        h += `<line class="fl-ghost" x1="${a0.x}" y1="${a0.y}" x2="${pg.x.toFixed(1)}" y2="${pg.y.toFixed(1)}"/>`;
        h += `<line class="fl-me" x1="${a0.x}" y1="${a0.y}" x2="${pm.x.toFixed(1)}" y2="${pm.y.toFixed(1)}"/>`;
        R.pts.forEach((p, i) => { const c = i < R.pts.length - 1 ? sc.route.checkpoints.find((x) => x.id === p.to)?.chart : B.chart, passed = T.t >= p.actMin - 1e-6; if (!c) return;
          h += `<circle class="fl-cp ${passed ? (p.ok ? 'ok' : 'no') : ''}" cx="${c.x}" cy="${c.y}" r="${(9 * s).toFixed(1)}"/>`;
          if (passed && Math.abs(p.crossErr) > 0.05) { const on = ptAt(p.along, 0), at = ptAt(p.along, p.crossErr); h += `<line class="fl-err" x1="${on.x.toFixed(1)}" y1="${on.y.toFixed(1)}" x2="${at.x.toFixed(1)}" y2="${at.y.toFixed(1)}"/>`; } });
        h += `<g transform="translate(${pg.x.toFixed(1)} ${pg.y.toFixed(1)}) rotate(${rot(R.ghost)}) scale(${(1.15 * s).toFixed(3)})">${planeIcon('fl-plane ghost')}</g>`;
        h += `<g transform="translate(${pm.x.toFixed(1)} ${pm.y.toFixed(1)}) rotate(${rot(R.me)}) scale(${(1.3 * s).toFixed(3)})">${planeIcon('fl-plane me')}</g>`;
        cv.over.innerHTML = h;
        const burned = (T.t / 60) * R.gph;
        host.querySelector('#y-now').textContent = `${f1(T.t)} min · ${f1(burned)} gal burned`;
        const sl = host.querySelector('#y-t'); sl.value = T.t.toFixed(1); sl.setAttribute('aria-valuetext', `${f1(T.t)} minutes`);
        host.querySelectorAll('.flyt-tab tbody tr').forEach((tr) => { const p = R.pts[+tr.dataset.i]; tr.classList.toggle('passed', T.t >= p.actMin - 1e-6); });
      }
      cv.onview = scene;
      function finish() {
        T.play = false; cancelAnimationFrame(T.raf); host.querySelector('#y-play').textContent = reduced() ? 'Next checkpoint' : 'Fly again';
        if (T.t >= end - 0.05) {
          host.querySelector('#y-verdict').hidden = false;
          if (!st().replay?.flown || st().replay.mh !== R.mh) { ctx.store.setStep(10, { replay: { flown: Date.now(), right: R.right, total: R.total, ok: R.ok, own: mp.own, mh: R.mh } }); host.querySelector('#ytabs').innerHTML = tabs(10, PARTS.map((id) => ({ id, label: NAMES[id], done: done(id) })), sub); maybeDone(); }
          live.textContent = R.ok ? 'Your plan holds: every checkpoint on time and on the line.' : `${R.right} of ${R.total} checkpoints on time and on the line.`;
        }
      }
      function tick(ts) {
        if (!T.play) return;
        const dt = T.last ? (ts - T.last) / 1000 : 0; T.last = ts;
        T.t = Math.min(end, T.t + dt * (end / 11));   // the whole flight in about 11 seconds
        scene(); R.pts.forEach((p) => { if (T.t >= p.actMin && !p.said) { p.said = true; live.textContent = `${p.name}: ${p.ok ? 'on time and on the line' : `${f1(Math.abs(p.dtMin))} minutes ${p.dtMin > 0 ? 'late' : 'early'}, ${f1(Math.abs(p.crossErr))} miles off`}.`; } });
        if (T.t >= end) finish(); else T.raf = requestAnimationFrame(tick);
      }
      host.querySelector('#y-play').addEventListener('click', () => {
        if (reduced()) { const nx = R.pts.find((p) => p.actMin > T.t + 1e-6); T.t = nx ? Math.min(end, nx.actMin) : end; if (!nx || nx === R.pts[R.pts.length - 1]) T.t = end; scene(); if (T.t >= end) finish(); return; }
        if (T.play) { T.play = false; cancelAnimationFrame(T.raf); host.querySelector('#y-play').textContent = 'Fly'; return; }
        if (T.t >= end - 0.05) { T.t = 0; R.pts.forEach((p) => { p.said = false; }); }
        T.play = true; T.last = 0; host.querySelector('#y-play').textContent = 'Pause'; T.raf = requestAnimationFrame(tick);
      });
      host.querySelector('#y-reset').addEventListener('click', () => { T.play = false; cancelAnimationFrame(T.raf); T.t = 0; R.pts.forEach((p) => { p.said = false; }); host.querySelector('#y-play').textContent = reduced() ? 'Next checkpoint' : 'Fly'; scene(); });
      host.querySelector('#y-t').addEventListener('input', (e) => { T.play = false; cancelAnimationFrame(T.raf); T.t = +e.target.value; scene(); if (T.t >= end - 0.05) finish(); });
      cleanup.push(() => { T.play = false; cancelAnimationFrame(T.raf); });
      requestAnimationFrame(scene);
      window.__plan.fly = { R, T, end, scene, finish, set: (t) => { T.t = t; scene(); if (t >= end - 0.05) finish(); } };
    },
    divert: () => {
      const d = st().div || {};
      host.querySelector('#dv-start')?.addEventListener('click', () => { ctx.store.setStep(10, { div: { startedAt: Date.now(), en: {} } }); draw(); host.querySelector('.dvstory')?.setAttribute('tabindex', '-1'); host.querySelector('.dvstory')?.focus(); });
      if (!d.startedAt) return;
      const cv = createChart(host.querySelector('#dchart'), { sc, label: 'FAA sectional chart excerpt, Figure 78, with the storm and the airports you could divert to', onKeyHint: 'The list beside the chart names every airport on it.' });
      cleanup.push(() => cv.destroy());
      const plotter = createPlotter(cv, { pxPerNM: pl.pxPerNM, north: pl.north, live });
      cleanup.push(() => plotter.destroy());
      const P0 = atCp.chart;
      meridians(cv, Array.from({ length: 7 }, (_, i) => -(95 + (50 - i * 10 + 60) / 60)), 42.2);
      function scene() {
        const s = S(cv), sm = DV.storm.chart, r = DV.storm.radiusNM * pl.pxPerNM, ring = DV.storm.ringNM * pl.pxPerNM, pick = st().div?.pick;
        let h = `<circle class="dv-ring" cx="${sm.x}" cy="${sm.y}" r="${ring}"/><circle class="dv-storm" cx="${sm.x}" cy="${sm.y}" r="${r}"/>`;
        h += `<text class="dv-lbl storm" x="${sm.x}" y="${(sm.y + r + 18 * s).toFixed(1)}" font-size="${(13 * s).toFixed(1)}" stroke-width="${(3.5 * s).toFixed(1)}" text-anchor="middle">${esc(DV.storm.label)}</text>`;
        h += `<text class="dv-lbl ring" x="${sm.x}" y="${(sm.y + ring - 8 * s).toFixed(1)}" font-size="${(11 * s).toFixed(1)}" stroke-width="${(3 * s).toFixed(1)}" text-anchor="middle">20 NM (AIM 7-1-29)</text>`;
        for (const c of DV.candidates) { const on = c.id === pick; h += `<circle class="dv-ap ${on ? 'on' : ''}" cx="${c.chart.x}" cy="${c.chart.y}" r="${((on ? 15 : 11) * s).toFixed(1)}"/><text class="dv-lbl ${on ? 'on' : ''}" x="${(c.chart.x + 16 * s).toFixed(1)}" y="${(c.chart.y - 12 * s).toFixed(1)}" font-size="${(13 * s).toFixed(1)}" stroke-width="${(3.5 * s).toFixed(1)}">${esc(c.id)}</text>`; }
        h += `<g transform="translate(${P0.x} ${P0.y}) rotate(${(Math.atan2(u.x, -u.y) / D2R).toFixed(1)}) scale(${(1.3 * s).toFixed(3)})">${planeIcon('fl-plane me')}</g>`;
        cv.over.innerHTML = h;
      }
      cv.onview = scene; scene();
      const allBox = () => { const xs = [P0.x, ...DV.candidates.map((c) => c.chart.x), DV.storm.chart.x], ys = [P0.y, ...DV.candidates.map((c) => c.chart.y), DV.storm.chart.y]; return [Math.min(...xs) - 60, Math.min(...ys) - 60, Math.max(...xs) + 60, Math.max(...ys) + 60]; };
      cv.fitRoute = () => cv.fit(allBox(), 0.04);
      requestAnimationFrame(() => cv.fit(allBox(), 0.04));
      const putPlotter = () => { plotter.show(true); plotter.place({ a: pl.north, x: P0.x + Math.sin(pl.north * D2R) * plotter.LEN * pl.pxPerNM / 2, y: P0.y - Math.cos(pl.north * D2R) * plotter.LEN * pl.pxPerNM / 2 }); };
      // the clock: from the moment of Start (a reload keeps counting), stopped by Check
      const clock = host.querySelector('#dv-clock');
      if (!d.graded) { const iv = setInterval(() => { clock.textContent = mmss((Date.now() - st().div.startedAt) / 1000); }, 500); cleanup.push(() => clearInterval(iv)); }
      host.querySelectorAll('input[name=dv-pick]').forEach((r) => r.addEventListener('change', () => { ctx.store.setStep(10, { div: { ...st().div, pick: r.value } }); scene(); }));
      const form = host.querySelector('#dvform');
      const save = () => { const en = {}; form.querySelectorAll('input[data-f]').forEach((x) => { if (x.value.trim() !== '') en[x.dataset.f] = x.value.trim(); }); ctx.store.setStep(10, { div: { ...st().div, en } }); };
      form.addEventListener('input', save); form.addEventListener('submit', (e) => e.preventDefault());
      host.querySelector('#dv-plot')?.addEventListener('click', () => { putPlotter(); plotter.el.focus(); });
      if (!d.graded) wireHints(host, 10, ctx);
      host.querySelector('#dv-check')?.addEventListener('click', () => {
        save(); const cur = st().div;
        if (!cur.pick) { live.textContent = 'Pick an airport first.'; host.querySelector('input[name=dv-pick]').focus(); return; }
        const sec = (Date.now() - cur.startedAt) / 1000; ctx.store.setStep(10, { div: { ...cur, sec, graded: Date.now() } });
        const gd = divGrade(); ctx.store.setStep(10, { div: { ...st().div, score: { right: gd.right, total: gd.total } } });
        draw(); host.querySelector('#dv-res .score')?.focus(); maybeDone();
      });
      host.querySelector('#dv-again')?.addEventListener('click', () => { ctx.store.setStep(10, { div: { startedAt: Date.now(), en: {}, tries: (d.tries || 0) + 1 } }); draw(); });
      if (d.graded) fillCost(host, 10, ctx.store);
      window.__plan.divert = { plotter, cv, facts: (id) => diversionFacts(sc, ac, id), grade: divGrade };
    },
  };

  draw();
  window.__plan.fly10 = { fpSpec, fpGrade, replay: () => replay(sc, ac, myPlan().plan), myPlan, divGrade, ptAt };
  return { sub: (s, c) => { ctx = c; const nn = PARTS.includes(s) ? s : 'form'; if (nn !== sub) { sub = nn; draw(); } }, leave: () => { cleanup.forEach((f) => f()); delete window.__plan.fly10; delete window.__plan.fly; delete window.__plan.divert; } };
}
