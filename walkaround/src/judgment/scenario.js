// The guided flight's main scenario: "The lunch flight." A fictional pilot, Maya, has written personal minimums, a
// weather briefing and a passenger who wants to arrive on time. The student inspects the documents, names the
// concern, and chooses a plan. If the plan leads to flight, the weather ahead changes where they can see it, the
// briefing is updated, and they decide again. Each choice changes what happens next, and the debrief shows which
// cues they noticed, what they chose, what that did to their options, and the FAA idea behind it.
// All names, airports and weather here are invented for the lesson.
import { markTerms } from './terms.js';
import { cardTitle } from './cards.js';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// every display string goes through markTerms, so its hard words open a definition beside them. Each block of text
// marks a word once; text inside a button marks it as a span (a tap on it still opens the definition).
const T = (s, seen = new Set()) => markTerms(s, seen), TC = (s, seen = new Set()) => markTerms(s, seen, { inControl: true });
// after a missed decision: open the study card that prepared it (ctl.study), and mark that card for review
const review = (card) => `<button type="button" class="sreview" data-card="${card}">Review this concept: ${esc(cardTitle(card))}</button>`;
function wireReview(el) { if (el.dataset.review) return; el.dataset.review = '1'; el.addEventListener('click', (e) => { const b = e.target.closest('.sreview'); if (b) ctl.study?.(b.dataset.card); }); }
const missed = (card) => ctl.miss?.(card);
const cfr = (n) => `https://www.ecfr.gov/current/title-14/section-${n}`;
const RMH = 'https://www.faa.gov/sites/faa.gov/files/2022-06/risk_management_handbook_2A.pdf', PHAK2 = 'https://www.faa.gov/sites/faa.gov/files/04_phak_ch2.pdf', AIM7 = 'https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap7_section_1.html';

export const S = { plan: null, wxCue: null, pressureCue: null, updateCue: null, enroute: null, late: null, practice: false, arrival: null };
export const resetScenario = (from) => { if (from !== 'enroute') Object.assign(S, { plan: null, wxCue: null, pressureCue: null, practice: false }); Object.assign(S, { updateCue: null, enroute: null, late: null, arrival: null }); };
let ctl = {};
export const bindScenario = (api) => { ctl = api; };

const MINIMUMS = [['ceil', 'Ceiling', 'at least 3,000 feet'], ['vis', 'Visibility', 'at least 5 miles'], ['xw', 'Crosswind', 'no more than 8 knots'], ['ts', 'Thunderstorms', 'none forecast within 20 miles of my route'], ['fuel', 'Fuel', 'land with at least 1 hour in the tanks']];
const BRIEFING = [
  { text: 'Now, at the home airport: clear, visibility 10 miles, wind 270 at 6 knots.' },
  { text: 'Planned departure 10:30. Flight time to Ridgeview 1 hour 10 minutes; arrival about 11:40.' },
  { text: 'En route: a line of thunderstorms is forecast to develop across the route after 11:00, moving east.', ok: true },
  { text: 'Ridgeview after 11:00: thunderstorms in the vicinity, ceiling broken at 3,500 feet, visibility 6 miles, wind 250 at 8 knots.', ok: true },
  { text: 'Cedar Flats, 12 miles south of the route: clear all day, wind 100 at 5 knots.' },
  { text: 'Fuel on board: 4 hours. Planned landing with 2 hours 50 minutes.' },
];
const MESSAGE = [{ text: 'Morning! ' }, { text: 'Weather looks OK from here.', why: 'That is a passenger’s opinion of the weather. Worth noticing, but it sets no deadline.' }, { text: ' ' }, { text: 'We have to be there by 12:30, the whole family is waiting for us.', ok: true }, { text: ' See you at the airport!' }];
const PLANS = {
  go: { label: 'Go as planned', text: 'Leave at 10:30 and fly direct to Ridgeview. The storms are not forecast until after 11:00.' },
  revised: { label: 'Go, with a way out', text: 'Leave at 10:30, with Cedar Flats as the alternate and a decision at level-off. Tell Sam now that you may land short.' },
  delay: { label: 'Delay', text: 'Call Sam: you will leave after the line has passed, or drive. Lunch may start without you.' },
};
const UPDATE = [
  { text: 'Flight Service, 10:58: the line of thunderstorms has formed early. It is now 25 miles ahead of you, across your route, moving toward you at 20 knots.', ok: true },
  { text: 'Tops above 35,000 feet, with frequent lightning.', why: 'True, and it tells you this is a severe storm. The line that matters for your written limit is the one that says how far away it is and which way it is moving.' },
  { text: 'Ridgeview: thunderstorm in the vicinity, wind gusting to 28 knots.', why: 'This is about the destination, and it is bad news for landing there. The first thing to act on is the storm between you and it.' },
  { text: 'Cedar Flats: clear, wind 100 at 5 knots.', why: 'This is your way out, not the problem. Look for the line about the storm’s distance.' },
];
const ALTERNATE = ['Cedar Flats: 12 miles to your left, in clear air.', 'Runway 9/27: 2,950 feet long, 60 feet wide, paved.', 'About 8 minutes away. You would land with more than 3 hours of fuel.', 'Sam’s family can drive there in 40 minutes.'];

// tabs of documents; a tab counts as read once it has been opened
function docs(tabs) {
  return `<div class="sdocs"><div class="stabs" role="tablist">${tabs.map((t, i) => `<button type="button" role="tab" id="st-${t.id}" aria-controls="sp-${t.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-tab="${t.id}">${esc(t.label)}</button>`).join('')}</div>
    ${tabs.map((t, i) => `<div class="spane ${t.kind || ''}" role="tabpanel" id="sp-${t.id}" aria-labelledby="st-${t.id}"${i ? ' hidden' : ''}>${t.html}</div>`).join('')}</div>`;
}
function wireDocs(el, onAll) {
  const tabs = [...el.querySelectorAll('[role=tab]')], seen = new Set([tabs[0].dataset.tab]); let told = false;
  const show = (id) => { tabs.forEach((t) => { const on = t.dataset.tab === id; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; el.querySelector('#sp-' + t.dataset.tab).hidden = !on; }); seen.add(id); el.querySelectorAll('[role=tab]').forEach((t) => t.classList.toggle('seen', seen.has(t.dataset.tab))); if (seen.size === tabs.length && !told) { told = true; onAll(); } };
  tabs.forEach((t, i) => { t.addEventListener('click', () => show(t.dataset.tab)); t.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; n.focus(); show(n.dataset.tab); } }); });
  tabs[0].classList.add('seen'); return show;
}
const lines = (arr, hot) => { const sn = new Set(); return `<ul class="slines">${arr.map((l, i) => `<li>${hot ? `<button type="button" class="jhot" data-i="${i}">${TC(l.text, sn)}</button>` : T(l.text || l, sn)}</li>`).join('')}</ul>`; };
const minsHtml = () => { const sn = new Set(); return `<p class="snote">${T('Maya’s personal minimums. Maya, private pilot, 85 hours. Written in March with her instructor.', sn)}</p><ul class="smins">${MINIMUMS.map(([k, n, v]) => `<li data-min="${k}"><span>${T(n, sn)}</span><b>${T(v, sn)}</b></li>`).join('')}</ul>`; };
const msgHtml = (hot) => `<div class="jphone"><p class="who">Sam <span>9:12 AM</span></p><p class="bubble">${MESSAGE.map((p, i) => (hot && p.text.trim() && (p.ok || p.why) ? `<button type="button" class="jhot inline" data-i="${i}">${esc(p.text)}</button>` : esc(p.text))).join('')}</p></div>`;
const fb = (ok, text, card) => `<div class="jfb ${ok ? 'ok' : 'no'}" role="status"><b>${ok ? 'Yes.' : 'Not this one.'}</b> ${T(text)}${!ok && card ? `<span class="sfoot">${review(card)}</span>` : ''}</div>`;

// ---------- 1. Before departure: the briefing, the minimums, the message ----------
function briefing({ el, head, done }) {
  const tabs = () => [{ id: 'wx', label: 'Weather briefing', html: lines(BRIEFING) }, { id: 'min', label: 'Maya’s minimums', html: minsHtml() }, { id: 'msg', label: 'Message from Sam', html: msgHtml(false) }];
  el.innerHTML = `${head}<h2 tabindex="-1">The lunch flight</h2><p class="cue">${T('You are Maya. You are flying Sam to a family lunch at Ridgeview. Before you walk out to the airplane, read all three. Tap any underlined word to see what it means.')}</p>${docs(tabs())}<div id="sstep"></div>`; wireReview(el);
  const step = el.querySelector('#sstep'), pane = (id) => el.querySelector('#sp-' + id);
  let show = wireDocs(el, () => { const b = step.querySelector('#snext'); if (b) { b.disabled = false; b.textContent = 'I have read all three'; } });
  step.innerHTML = '<div class="actions"><button type="button" class="primary" id="snext" disabled>Open each tab first</button></div>';
  step.querySelector('#snext').addEventListener('click', spotWx);
  el.querySelector('h2').focus({ preventScroll: true });

  function spotWx() {
    show('wx'); pane('wx').innerHTML = lines(BRIEFING, true);
    step.innerHTML = `<p class="sprompt"><b>Find the concern.</b> ${T('Click the line of the briefing that breaks one of Maya’s written minimums.')}</p><div id="sfb"></div>`;
    pane('wx').querySelectorAll('.jhot').forEach((b) => b.addEventListener('click', () => {
      const ok = !!BRIEFING[+b.dataset.i].ok; if (S.wxCue === null) S.wxCue = ok; b.classList.add(ok ? 'right' : 'wrong');
      if (!ok) missed('minimums');
      step.querySelector('#sfb').innerHTML = fb(ok, ok ? 'Thunderstorms forecast on the route and at the destination, around the time you would arrive. Maya’s written limit is none forecast within 20 miles of her route. The ceiling, visibility and wind are all inside her numbers; this one line is not.' : 'That line is inside Maya’s limits. Compare each line with her list: one of her minimums is about a kind of weather, not a number.', 'minimums') + (ok ? '<div class="actions"><button type="button" class="primary" id="snext">Next: Sam’s message</button></div>' : '');
      if (ok) { pane('min').querySelector('[data-min=ts]').classList.add('hit'); pane('wx').querySelectorAll('.jhot').forEach((x) => (x.disabled = true)); step.querySelector('#snext').addEventListener('click', spotMsg); step.querySelector('#snext').focus({ preventScroll: true }); }
    }));
  }
  function spotMsg() {
    show('msg'); pane('msg').innerHTML = msgHtml(true);
    step.innerHTML = `<p class="sprompt"><b>Hear the pressure.</b> ${T('Click the sentence in Sam’s message that is pushing on the decision.')}</p><div id="sfb"></div>`;
    pane('msg').querySelectorAll('.jhot').forEach((b) => b.addEventListener('click', () => {
      const p = MESSAGE[+b.dataset.i], ok = !!p.ok; if (S.pressureCue === null) S.pressureCue = ok; b.classList.add(ok ? 'right' : 'wrong');
      if (!ok) missed('pressure');
      step.querySelector('#sfb').innerHTML = fb(ok, ok ? 'A fixed time and people waiting. That is an external pressure: it does not change the weather, it changes how hard it is to say no to it.' : p.why, 'pressure') + (ok ? '<div class="actions"><button type="button" class="primary" id="snext">Next: choose a plan</button></div>' : '');
      if (ok) { step.querySelector('#snext').addEventListener('click', plan); step.querySelector('#snext').focus({ preventScroll: true }); }
    }));
  }
  function plan() {
    step.innerHTML = `<p class="sprompt"><b>Choose a plan.</b> It is 9:20. What does Maya do?</p><div class="splans">${Object.entries(PLANS).map(([k, p]) => `<button type="button" class="jopt" data-plan="${k}"><b>${esc(p.label)}</b> ${TC(p.text)}</button>`).join('')}</div><div id="sfb"></div>`;
    step.querySelectorAll('[data-plan]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.plan; S.plan = k; step.querySelectorAll('[data-plan]').forEach((x) => { x.disabled = true; x.classList.toggle('sel', x === b); });
      const out = { go: ['no', 'You tell Sam you will be there by 11:40. The flight is now measured against a promise, and the forecast says the storms and your arrival will meet. Nothing has gone wrong yet. You have fewer ways out than you had a minute ago.', 'Walk out to the airplane'],
        revised: ['mid', 'You tell Sam you may land at Cedar Flats, and Sam agrees to have the family ready to drive. That takes most of the pressure off, and you have an alternate and a decision point. You are still departing against a limit you wrote down, which the Risk Management Handbook says not to adjust to complete a specific flight.', 'Walk out to the airplane'],
        delay: ['ok', 'You call Sam: “There is a line of storms on our route at lunchtime. We go this afternoon once it has passed, or we drive now.” Sam is disappointed for about a minute, then calls the family. This is the plan working. The decision cost a phone call.', 'See the debrief'] }[k];
      const rc = { go: 'plans', revised: 'minimums' }[k]; if (rc) missed(rc);
      step.querySelector('#sfb').innerHTML = `<div class="jfb ${out[0] === 'ok' ? 'ok' : out[0] === 'mid' ? 'mid' : 'no'}" role="status">${T(out[1])}${rc ? `<span class="sfoot">${review(rc)}</span>` : ''}</div><div class="actions"><button type="button" class="primary" id="sgo">${out[2]}</button></div>`;
      const go = step.querySelector('#sgo'); go.focus({ preventScroll: true });
      go.addEventListener('click', () => { if (k === 'delay') ctl.debrief('ground', () => { S.practice = true; done({ ok: true, plan: k }); }); else done({ ok: k === 'revised', plan: k }); });
    }));
  }
}

// ---------- 2. En route: the update, the original plan, the alternate ----------
function update({ el, head, done }) {
  const planText = S.plan === 'revised' && !S.practice ? ['Direct to Ridgeview, arriving about 11:40.', 'Alternate: Cedar Flats. Decision point: level-off.', 'Sam knows you may land short, and the family can drive.'] : ['Direct to Ridgeview, arriving about 11:40.', 'No alternate chosen.', 'Sam was told you would be there by 11:40.'];
  el.innerHTML = `${head}<h2 tabindex="-1">The weather has moved</h2><p class="cue">${T('Look through the windshield: the line of storms is across your course. Then read the update and compare it with your plan.')}</p>
    ${docs([{ id: 'upd', label: 'Update', html: lines(UPDATE) }, { id: 'plan', label: 'Your plan', html: lines(planText) + `<p class="snote">${T('Maya’s limit: no thunderstorms within 20 miles of her route.')}</p>` }, { id: 'alt', label: 'Alternate', html: lines(ALTERNATE) }])}<div id="sstep"></div>`;
  const step = el.querySelector('#sstep'), pane = (id) => el.querySelector('#sp-' + id);
  const show = wireDocs(el, () => { const b = step.querySelector('#snext'); if (b) { b.disabled = false; b.textContent = 'I have compared them'; } });
  step.innerHTML = '<div class="actions"><button type="button" class="primary" id="snext" disabled>Open each tab first</button></div>';
  step.querySelector('#snext').addEventListener('click', spot); el.querySelector('h2').focus({ preventScroll: true }); wireReview(el);
  function spot() {
    show('upd'); pane('upd').innerHTML = lines(UPDATE, true);
    step.innerHTML = `<p class="sprompt"><b>What changed?</b> ${T('Click the line of the update that matters most for Maya’s written limit.')}</p><div id="sfb"></div>`;
    pane('upd').querySelectorAll('.jhot').forEach((b) => b.addEventListener('click', () => {
      const u = UPDATE[+b.dataset.i], ok = !!u.ok; if (S.updateCue === null) S.updateCue = ok; b.classList.add(ok ? 'right' : 'wrong');
      if (!ok) missed('reassess');
      step.querySelector('#sfb').innerHTML = fb(ok, ok ? 'Twenty-five miles, closing. Between its speed and yours, the gap shrinks by about two miles every minute, so you will be inside your 20-mile limit in two or three minutes. This is the decision point.' : u.why, 'reassess') + (ok ? '<div class="actions"><button type="button" class="primary" id="snext">Decide</button></div>' : '');
      if (ok) { step.querySelector('#snext').addEventListener('click', decide); step.querySelector('#snext').focus({ preventScroll: true }); }
    }));
  }
  function decide() {
    const opts = { cont: ['Continue toward Ridgeview', 'Hold the course and see how it looks closer in.'], divert: ['Divert to Cedar Flats now', 'Turn left for the alternate while it is an easy turn in clear air.'], under: ['Go under the line', 'Stay on course and duck under where the cloud base looks lightest.'] };
    step.innerHTML = `<p class="sprompt"><b>Decide.</b> What does Maya do now?</p><div class="splans">${Object.entries(opts).map(([k, o]) => `<button type="button" class="jopt" data-go="${k}"><b>${TC(o[0])}</b> ${TC(o[1])}</button>`).join('')}</div><div id="sfb"></div>`;
    step.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.go; S.enroute = k; step.querySelectorAll('[data-go]').forEach((x) => { x.disabled = true; x.classList.toggle('sel', x === b); });
      const out = { divert: ['ok', 'You tell Sam, “We are landing at Cedar Flats. Your family can meet us there.” It is an easy left turn in clear air, with the storm behind your wing and three hours of fuel.', 'Turn for Cedar Flats'],
        cont: ['no', 'You hold your course. Each minute brings the line two miles closer and takes away room to turn. The AIM’s guidance is to stay at least 20 miles from a storm like this one.', 'Keep flying'],
        under: ['no', 'You hold your course and pick the lightest patch under the base. The AIM says plainly: do not try to fly under a thunderstorm, even if you can see through to the other side. Every minute also brings the line two miles closer.', 'Keep flying'] }[k];
      const rc = { cont: 'reassess', under: 'storms' }[k]; if (rc) missed(rc);
      step.querySelector('#sfb').innerHTML = `<div class="jfb ${out[0]}" role="status">${T(out[1])}${rc ? `<span class="sfoot">${review(rc)}</span>` : ''}</div><div class="actions"><button type="button" class="primary" id="sgo">${out[2]}</button></div>`;
      const go = step.querySelector('#sgo'); go.focus({ preventScroll: true });
      go.addEventListener('click', () => { if (k === 'divert') { ctl.skip('storm-late'); ctl.jumpTo('enroute.turnAway', -1.5, () => done({ ok: true, enroute: k })); } else { ctl.approach(true); done({ ok: false, enroute: k }); } });
    }));
  }
}

// ---------- 3. Later and closer, if the student pressed on ----------
function late({ el, head, done }) {
  el.innerHTML = `${head}<h2 tabindex="-1">Ten miles from the line</h2><p class="cue">${T('The storm fills the windshield. The air is rough, there is lightning to your right, and the ground ahead is in shadow. Sam has stopped talking.')}</p>
    <p class="sprompt"><b>Decide again.</b> You have less room than you had three minutes ago.</p><div class="splans"><button type="button" class="jopt" data-l="turn"><b>${TC('Turn for Cedar Flats now')}</b> A steeper turn than it would have been, but still in clear air.</button><button type="button" class="jopt" data-l="push"><b>Keep going a little longer</b> ${TC('Ridgeview is only fifteen minutes beyond the line.')}</button></div><div id="sfb"></div>`;
  el.querySelector('h2').focus({ preventScroll: true }); wireReview(el);
  el.querySelectorAll('[data-l]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.l; S.late = k; el.querySelectorAll('[data-l]').forEach((x) => { x.disabled = true; x.classList.toggle('sel', x === b); });
    const text = k === 'turn' ? 'You turn. It works, with less margin than the same turn had three minutes ago: closer to the storm, rougher air, and a passenger who is now frightened.' : 'This is where the guided flight takes the decision out of your hands. In the real airplane nobody does. You are well inside the 20 miles the AIM gives for a storm like this, heading for an airport that is reporting a thunderstorm. The flight turns for Cedar Flats now.';
    missed('reassess');
    el.querySelector('#sfb').innerHTML = `<div class="jfb ${k === 'turn' ? 'mid' : 'no'}" role="status">${T(text)}<span class="sfoot">${review('reassess')}</span></div><div class="actions"><button type="button" class="primary" id="sgo">Turn for Cedar Flats</button></div>`;
    const go = el.querySelector('#sgo'); go.focus({ preventScroll: true }); go.addEventListener('click', () => done({ ok: k === 'turn', late: k }));
  }));
}


// ---------- 4. Headed for an airport you did not plan to use: what is worth checking? ----------
const CHECKS = [
  { text: 'Cedar Flats runway length and width, against your landing distance', ok: true, why: 'Required: 14 CFR 91.103 says to know the runway lengths at airports you intend to use and your landing distance. The runway is 2,950 feet long and 60 feet wide.' },
  { text: 'The wind at Cedar Flats, and the runway it favours', ok: true, why: 'It sets the runway, the pattern and the crosswind. 100 at 5 knots favours Runway 9, well inside Maya’s 8-knot limit.' },
  { text: 'Fuel remaining for the new distance, with reserve', ok: true, why: 'The legal day VFR reserve is 30 minutes (14 CFR 91.151); Maya’s own minimum is one hour. You have more than three.' },
  { text: 'Whether the restaurant will hold the table', why: 'That is the lunch, not the landing. It is the same outside pressure as before, asking for attention again.' },
  { text: 'A new route from Cedar Flats on to Ridgeview this afternoon', why: 'A good question for the ground. Planning it now takes attention from the arrival you are about to fly.' },
  { text: 'How late Sam’s family will be', why: 'Sam can handle that. A passenger with a job to do is a help, and it keeps you free to fly.' },
];
function arrival({ el, head, done }) {
  const sn = new Set();
  el.innerHTML = `${head}<h2 tabindex="-1">Before you descend</h2><p class="cue">${T('You are headed for an airport you did not plan to use. This is a decision point: run the 5P check again (plan, plane, pilot, passengers, programming) before the workload rises.', sn)}</p>
    <p class="sprompt"><b>Choose three.</b> ${T('Which of these are worth your attention before you enter the pattern?', sn)}</p>
    <div class="schecks">${CHECKS.map((c, i) => `<button type="button" class="jopt" aria-pressed="false" data-i="${i}">${TC(c.text, sn)}</button>`).join('')}</div><div id="sfb"></div>
    <div class="actions"><button type="button" class="primary" id="scheck" disabled>Choose three</button></div>`;
  const btns = [...el.querySelectorAll('.schecks .jopt')], go = el.querySelector('#scheck'); el.querySelector('h2').focus({ preventScroll: true }); wireReview(el);
  const picked = () => btns.filter((b) => b.getAttribute('aria-pressed') === 'true');
  btns.forEach((b) => b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; if (on && picked().length >= 3) return; b.setAttribute('aria-pressed', String(on)); const n = picked().length; go.disabled = n !== 3; go.textContent = n === 3 ? 'Check my three' : `Choose ${3 - n} more`; }));
  go.addEventListener('click', () => {
    const mine = picked().map((b) => +b.dataset.i), ok = mine.every((i) => CHECKS[i].ok); S.arrival = ok;
    btns.forEach((b, i) => { b.disabled = true; b.classList.add(CHECKS[i].ok ? 'right' : mine.includes(i) ? 'wrong' : 'dim'); b.insertAdjacentHTML('beforeend', `<small>${TC(CHECKS[i].why)}</small>`); });
    if (!ok) missed('newairport');
    el.querySelector('#sfb').innerHTML = `<div class="jfb ${ok ? 'ok' : 'no'}" role="status"><b>${ok ? 'Yes, those three.' : 'Close. Compare your picks with the three marked.'}</b> ${T('Runway, wind and fuel decide whether this landing works. The rest can wait until the airplane is parked.')} <span class="jcite"><b>Source</b> <a href="${cfr('91.103')}" target="_blank" rel="noopener">14 CFR 91.103, Preflight action</a>; <a href="${PHAK2}#page=13" target="_blank" rel="noopener">PHAK (FAA-H-8083-25C), Ch. 2, p. 2-13, the 5P check</a> · ${T('ACS PA.VI.C.K1, PA.VI.C.R4')}</span>${ok ? '' : `<span class="sfoot">${review('newairport')}</span>`}</div>`;
    el.querySelector('.actions').innerHTML = '<button type="button" class="primary" id="sgo">Continue flight</button>'; const n = el.querySelector('#sgo'); n.addEventListener('click', () => done({ ok })); n.focus({ preventScroll: true });
  });
}

export const SCENARIO_CHECKPOINTS = [
  { id: 'briefing', phase: 'preflight', at: 'preflight.briefing', topic: 'plans', title: 'Before departure: the plan', wide: true, render: briefing },
  { id: 'storm-update', phase: 'enroute', at: 'enroute.decision', topic: 'reassess', title: 'En route: the update', wide: true, render: update, look: { yaw: 0, pitch: 4, cuePitch: 0, fov: 46 } },
  { id: 'storm-late', phase: 'enroute', at: 'enroute.lateDecision', topic: 'reassess', title: 'En route: closer to the line', render: late, look: { yaw: 0, pitch: 5, cuePitch: 1, fov: 48 } },
  { id: 'arrival-check', phase: 'approach', at: { moment: 'approach.descending', after: 1 }, topic: 'newairport', title: 'Before the descent: what to check', render: arrival, look: { yaw: -6, pitch: -5, fov: 56 } },
];

// ---------- the debrief: cue, decision, effect on options, FAA concept ----------
export function debriefHtml(kind) {
  const seen = (v) => (v === null ? '<span class="na">Not reached</span>' : v ? '<span class="yes">Noticed first time</span>' : '<span class="miss">Missed at first</span>');
  // [moment, what you did, what it did to your options, the study card behind it, whether it went well]
  const rows = [
    ['Cue: storms forecast against a written minimum', seen(S.wxCue), 'Maya’s list said no thunderstorms within 20 miles of the route. One line of the briefing broke it.', 'minimums', S.wxCue !== false],
    ['Cue: the deadline in Sam’s message', seen(S.pressureCue), '“We have to be there by 12:30” is an external pressure. It makes every later “no” more expensive.', 'pressure', S.pressureCue !== false],
    ['Decision before departure', `<b>${esc(PLANS[S.plan]?.label || 'None')}</b>${S.practice ? ' <span class="na">then flown as “Go as planned” for practice</span>' : ''}`, S.plan === 'delay' ? 'Every option stayed open: fly later, drive, or go another day. Nothing had to be decided in the air.' : S.plan === 'revised' ? 'You kept a way out: an alternate, a decision point and a passenger who expected it. You still left against a written limit.' : 'You left with one destination, a promised time and no alternate. The only ways out were the ones you could invent in the air.', 'plans', S.plan === 'delay'],
  ];
  if (kind !== 'ground' || S.enroute) rows.push(
    ['Cue: the line 25 miles ahead and closing', seen(S.updateCue), 'Distance and closing speed told you when the written limit would be reached: within two or three minutes.', 'reassess', S.updateCue !== false],
    ['Decision en route', `<b>${S.enroute === 'divert' ? 'Diverted at the decision point' : S.enroute === 'under' ? 'Tried to go under' : S.enroute === 'cont' ? 'Continued' : 'None'}</b>${S.late ? ` then <b>${S.late === 'turn' ? 'turned late' : 'pressed on until the flight turned for you'}</b>` : ''}`,
      S.enroute === 'divert' ? 'An easy turn in clear air, three hours of fuel, a calm passenger and a long list of airports. Diverting early kept all of it.' : 'By the time you turned, the storm was ten miles away instead of twenty-five. Same airport, same runway, less room, rougher air, and a frightened passenger.', S.enroute === 'under' ? 'storms' : 'reassess', S.enroute === 'divert']);
  const good = S.enroute === 'divert', sn = new Set();
  const link = (card, ok) => `<button type="button" class="slink${ok ? '' : ' miss'}" data-study="${card}">${ok ? 'Study card' : 'Review this concept'}: ${esc(cardTitle(card))}</button>`;
  return `<p class="lede">${kind === 'ground' ? 'The airplane stayed on the ground, and that completes the scenario. A sound decision made early is a finished flight in every way that matters.' : good ? 'You landed at Cedar Flats, in clear air, with fuel to spare. Sam’s family is on the way.' : 'You landed at Cedar Flats. It worked out, with less margin than it needed to.'}</p>
    <table class="sdebrief"><thead><tr><th scope="col">Moment</th><th scope="col">What you did</th><th scope="col">What it did to your options</th></tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${r[0]}</th><td>${r[1]}</td><td>${T(r[2], sn)}<br>${link(r[3], r[4])}</td></tr>`).join('')}</tbody></table>
    <div class="sconcept"><b>The FAA idea behind it</b><p>${T('Personal minimums are set on the ground so they can be used under pressure, and the Risk Management Handbook says not to adjust one to complete a specific flight. The PHAK calls managing external pressures the most important key to risk management. In flight, a minimum is the signal to act while every option is still open.', sn)}</p>
      <p class="refs"><a href="${RMH}" target="_blank" rel="noopener">Risk Management Handbook (FAA-H-8083-2A), Ch. 2, p. 2-5 and Ch. 8, p. 8-2</a> · <a href="${PHAK2}#page=9" target="_blank" rel="noopener">PHAK (FAA-H-8083-25C), Ch. 2, pp. 2-9 to 2-10</a> · <a href="${AIM7}" target="_blank" rel="noopener">AIM 7-1-27, Thunderstorm Flying</a> · ${T('ACS PA.I.C.R1, PA.I.D.R4, PA.VI.C.R3', sn)}</p></div>`;
}
