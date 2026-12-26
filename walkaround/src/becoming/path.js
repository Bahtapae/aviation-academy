// Section 1, "Two roads, one goal": the milestones from the first lesson to the certificate, on two lanes, and three true or false questions.
import { esc, pop, RM } from './ui.js';
import { Q } from './card.js';
import { cite } from './sources.js';
// lane g = on the ground, f = in the airplane. need: must come first (a rule). after: usually comes later (no rule)
export const MILES = [
  { id: 'gs', lane: 'g', row: 1, short: 'Ground school', what: 'You learn what the FAA wants every private pilot to know: rules, weather, airspace, navigation, how the airplane works.', where: 'At home, on a computer, in a class, or with an instructor.', site: 'This website is a ground school. Its 11 sections cover it.', note: 'You can start before your first flight, or do both at the same time.', src: ['61.105'] },
  { id: 'end', lane: 'g', row: 3, short: 'Endorsement for the test', need: ['gs'], what: 'An instructor signs that you are ready for the knowledge test.', where: 'With an instructor who has checked your learning.', site: 'This website cannot sign it. An instructor does.', src: ['61.35'] },
  { id: 'kt', lane: 'g', row: 4, short: 'Knowledge test', need: ['end'], what: '60 questions on a computer, 2 hours, 70 percent to pass. You must be 15. The pass is good for 24 calendar months.', where: 'At a testing center of the FAA.', site: 'This is the test that this website prepares you for.', note: 'Before or after your first solo, as you like. But before the checkride.', src: ['matrix', '61.39'] },
  { id: 'disc', lane: 'f', row: 1, short: 'Discovery flight (if you like)', what: 'A first flight with an instructor. Most of the time, you may hold the controls yourself.', where: 'At a flying school.', site: 'Explore the Cessna shows you the cockpit before you go.', src: ['phak1'] },
  { id: 'lessons', lane: 'f', row: 2, short: 'Flying lessons', after: ['disc'], what: 'You learn to fly with an instructor. At least 40 hours in all, 20 of them with the instructor. Most people need more.', where: 'At a flying school, or with an instructor of your own.', site: 'Flying is learned in the airplane. This website helps you to arrive prepared.', src: ['61.109', 'phak1'] },
  { id: 'med', lane: 'f', row: 3, short: 'Medical and student certificate', what: 'A visit to a doctor of the FAA, and a student pilot certificate. For that you must be 16.', where: 'At the doctor, and on the FAA’s website, together with your instructor.', site: 'This happens outside of the website.', note: 'Go to the doctor early. Then a problem does not surprise you after many hours.', src: ['61.23', '61.83'] },
  { id: 'solo', lane: 'f', row: 4, short: 'First solo', need: ['lessons', 'med'], what: 'You fly alone for the first time. In all, you need 10 hours alone.', where: 'At your airport, after your instructor has signed for it.', site: 'Before the solo, your instructor gives you a written test on the rules, the airspace and your airplane. You find these here.', note: 'You do not need the FAA’s knowledge test for the first solo.', src: ['61.87', '61.109'] },
  { id: 'xc', lane: 'f', row: 5, short: 'Longer flights, and the night', after: ['solo'], what: 'Flights to other airports, flights in the dark, and flying by instruments: 3 hours of each with an instructor. And 5 hours of longer flights alone.', where: 'With your instructor, who signs for every long solo flight.', site: 'Sections 6, 9 and 11 prepare you to plan these flights.', src: ['61.109', '61.93'] },
  { id: 'prep', lane: 'f', row: 6, short: 'Practice for the checkride', after: ['xc'], what: '3 hours with your instructor, in the last 2 calendar months before the checkride.', where: 'With your instructor.', site: 'This is flying practice.', src: ['61.109'] },
  { id: 'pt', lane: 'both', row: 7, short: 'The checkride', need: ['kt', 'prep'], what: 'An examiner tests you: first a talk about everything you have learned, then a flight. You must be 17.', where: 'At an airport, in the airplane that you bring.', site: 'The talk uses what you learn here.', src: ['61.39', '61.45', '61.103', 'acs'] },
  { id: 'cert', lane: 'both', row: 8, short: 'Private pilot!', need: ['pt'], what: 'The examiner gives you a paper on the same day. The plastic card comes later.', where: 'Right after the checkride.', site: 'This one is all yours.', src: ['61.113'] },
];
export const TF = [
  { t: 'You must pass the FAA’s knowledge test before you may fly solo.', a: false, show: 'solo', why: 'Before the solo, your instructor gives you a written test. The FAA’s knowledge test must only come before the checkride.' },
  { t: 'You may study at home and take flying lessons at the same time.', a: true, show: 'gs', why: 'The two roads run side by side. They meet at the checkride.' },
  { t: 'You may do the checkride first, and the knowledge test later.', a: false, show: 'pt', why: 'The knowledge test comes first. The pass must not be older than 24 calendar months on the day of the checkride.' },
];
const M = Object.fromEntries(MILES.map((m) => [m.id, m]));
export function pathStep(X) {
  const { scene, fb, store, done } = X, seen = new Set(store.data.seen || []); let right = 0, answered = 0;
  scene.classList.add('is-path');
  scene.innerHTML = `<div class="lanes"><b class="lh g">On the ground</b><b class="lh f">In the air</b>${MILES.map((m) => `<button type="button" class="ms ${m.lane}" data-id="${m.id}" style="grid-row:${m.row + 1};grid-column:${m.lane === 'g' ? 1 : m.lane === 'f' ? 2 : '1 / span 2'}" aria-pressed="false"><i aria-hidden="true"></i>${esc(m.short)}</button>`).join('')}</div>`;
  const draw = () => scene.querySelectorAll('.ms').forEach((b) => b.classList.toggle('seen', seen.has(b.dataset.id)));
  function open(id) {
    const m = M[id], need = m.need || [], after = m.after || [], then = MILES.filter((x) => (x.need || []).includes(id)).map((x) => x.id); seen.add(id); store.data.seen = [...seen]; store.save(); draw();
    scene.querySelectorAll('.ms').forEach((b) => { const i = b.dataset.id; b.setAttribute('aria-pressed', String(i === id)); b.classList.toggle('is-need', need.includes(i)); b.classList.toggle('is-then', then.includes(i)); });
    fb.innerHTML = `<div class="mile"><h3>${esc(m.short)}</h3><p>${esc(m.what)}</p><p><b>Where?</b> ${esc(m.where)}</p>${need.length ? `<p><b>Must come first:</b> ${need.map((i) => esc(M[i].short)).join(', ')}.</p>` : ''}${after.length ? `<p><b>Usually after:</b> ${after.map((i) => esc(M[i].short)).join(', ')}.</p>` : ''}${m.note ? `<p>${esc(m.note)}</p>` : ''}<p class="web">${esc(m.site)}</p><p class="src">${cite(m.src)}</p></div><div class="tfs"></div>`; pop(fb.firstElementChild); quiz(); X.see(fb.querySelector('.mile'));
  }
  const ans = [];
  function quiz() {
    const box = fb.querySelector('.tfs'); if (seen.size < 3) { box.innerHTML = `<p class="small">Open at least 3 stops on the roads. Then come three questions. <b>${seen.size} of 3</b></p>`; return; }
    box.innerHTML = TF.map((q, i) => { const a = ans[i], done = a != null; return `<div class="tf" ${done ? 'data-done' : ''}><p class="qc-step">True or false? ${i + 1} of ${TF.length}</p>${Q.ask(q.t, { id: null, tag: 'h3' })}${Q.answers([['True', 1], ['False', 0]].map(([t, v]) => ({ t, k: v, right: !!v === q.a })), { at: `data-tf="${i}" data-v`, picked: done ? +a : null, done, label: null, letters: false, cls: 'qc-short' })}${done ? Q.result({ ok: a === q.a, why: `It is ${q.a ? 'true' : 'false'}. ${esc(q.why)}`, more: `<p><button type="button" class="qc-link" data-show="${q.show}">Show it on the road</button></p>` }) : ''}</div>`; }).join('');
  }
  scene.onclick = (e) => { const b = e.target.closest('.ms'); if (b) open(b.dataset.id); };
  fb.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.show) { open(b.dataset.show); const m = scene.querySelector(`[data-id="${b.dataset.show}"]`); m.scrollIntoView({ block: 'center', behavior: RM() ? 'auto' : 'smooth' }); m.focus({ preventScroll: true }); return; } if (b.dataset.tf == null) return; const i = +b.dataset.tf; ans[i] = b.dataset.v === '1'; answered++; if (ans[i] === TF[i].a) right++; quiz(); fb.querySelectorAll('.tf')[Math.min(TF.length - 1, i + 1)]?.querySelector('button')?.focus({ preventScroll: true }); if (answered === TF.length) done(right, TF.length, { quiet: true }); };
  if (seen.size) { draw(); }
  fb.innerHTML = Q.todo('Click a stop on one of the roads. You see what happens there, and what must come first.');
  return { state: () => ({ seen: seen.size, answered }), solve() { ['gs', 'solo', 'pt'].forEach(open); TF.forEach((q, i) => fb.querySelector(`[data-tf="${i}"][data-v="${q.a ? 1 : 0}"]`).click()); } };
}
