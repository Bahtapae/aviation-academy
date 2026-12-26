// Section 12, the drills: the student works the controls of an airplane in trouble, and the picture answers at once.
//   step.sim 'spin'   which way does it turn? power, ailerons, rudder, wheel; the airplane comes out only when all four are right
//   step.sim 'fire'   the engine burns: the steps of the handbook, in their order; the fire dies when it gets no fuel
//   step.rows [[name, [[key, text], ...]], ...]    the controls beside the picture
// The spin is not flown by the flight model (it does not spin). Its numbers are the FAA's for small training airplanes: a turn in about
// three seconds, about 500 feet for each turn, and 1,000 for the first one.
import { esc, focus } from '../becoming/ui.js';
import { Q, ask, verdict } from '../becoming/card.js';
import { stage } from './stage3d.js';
import { flight } from '../fly/flights.js';
import { clamp, wrap, FIELD_FT, FT } from '../fly/pilot.js';

const ease = (v, to, k, dt) => v + (to - v) * (1 - Math.exp(-k * dt)), n0 = (v) => Math.round(v).toLocaleString('en-US');

// ---------------------------------------------------------------- the spin
function spinSim(right) {
  const F = flight(right ? 'spinR' : 'spinL', { how: 'none' }), d = right ? 1 : -1, IN = 8.6, start = 6500;
  const st = { t: 0, phase: 'in', rate: 0, stop: 0, lost: 0, slips: new Set(), did: [], over: null }, c = { power: 'half', ail: right ? 'left' : 'right', feet: 'rm', wheel: 'back' };
  let q = { ...F.at(2.4) }, up0 = 0, hd = 0, z = 0; const sample = { ...q };
  const set = (v) => { Object.assign(sample, v, { alt: start - (v.lost ?? st.lost) }); sample.up = (sample.alt - FIELD_FT) * FT; };
  set({ ...q, lost: 0 });
  const mark = (k) => { if (!st.did.includes(k)) st.did.push(k); };
  // the student moves a control
  function press(k) {
    if (['idle', 'full'].includes(k)) { c.power = k; if (k === 'full') st.slips.add('full'); else mark('idle'); } if (k === 'left' || k === 'right' || k === 'mid') { c.ail = k; if (k !== 'mid') st.slips.add('ail'); else mark('mid'); }
    if (/^r[lmr]$/.test(k)) { c.feet = k; if (st.phase === 'spin' || st.phase === 'in') { if (k === (right ? 'rr' : 'rl')) st.slips.add('foot'); if (k === (right ? 'rl' : 'rr')) mark('foot'); } if (k === 'rm' && st.phase === 'stopped') mark('neutral'); }
    if (k === 'push') { c.wheel = 'push'; if (st.phase !== 'stopped' && c.feet !== (right ? 'rl' : 'rr')) st.slips.add('early'); mark('push'); } if (k === 'pull') { c.wheel = 'pull'; if (st.phase === 'spin' || st.phase === 'in') st.slips.add('pull'); else mark('pull'); }
  }
  // one line under the picture: what is missing now
  function say() {
    if (st.phase === 'in') return 'The wing stalls, and the nose swings away.'; const against = c.feet === (right ? 'rl' : 'rr');
    if (st.phase === 'spin') { if (c.power !== 'idle') return 'It spins. The power is still on.'; if (c.ail !== 'mid') return 'It spins. The ailerons are not in the middle.'; if (c.feet === (right ? 'rr' : 'rl')) return 'It turns even faster: that is the wrong foot.'; if (!against) return 'It spins. What stops the turning?'; if (c.wheel === 'pull') return 'Pulling keeps the wing stalled.'; if (c.wheel !== 'push') return 'Good foot. But the wing is still stalled.'; return 'It gets slower. Hold it.'; }
    if (st.phase === 'stopped') return c.feet !== 'rm' ? 'The turning has stopped. Your feet!' : 'You are in a dive, and the wing flies.'; if (st.phase === 'out') return 'Gently out of the dive.'; return '';
  }
  function step(dt) {
    if (st.over) return; st.t += dt; const rpm = c.power === 'idle' ? 800 : c.power === 'full' ? 2500 : 1700;
    if (st.phase === 'in') { const k = 2.4 + st.t; q = F.at(k); set({ ...q, lost: Math.max(0, F.at(2.4).alt - q.alt), rpm }); if (k >= IN) { st.phase = 'spin'; st.rate = 96; hd = q.hdg; up0 = q.alt; st.lost = Math.max(0, F.at(2.4).alt - up0); st.p = q.pitch; st.b = q.bank; st.v = q.ias; st.a = q.alpha; } return; }
    const against = c.feet === (right ? 'rl' : 'rr'), into = c.feet === (right ? 'rr' : 'rl'), flying = c.wheel === 'push' && against;
    if (st.phase === 'spin') {
      const can = flying && c.power === 'idle' && c.ail === 'mid'; const want = can ? 0 : flying ? 62 : into ? 150 : against ? 82 : c.power === 'full' ? 118 : 104;
      st.rate = ease(st.rate, want, can ? .95 : .7, dt); st.p = ease(st.p, can ? -60 : c.power === 'full' ? -38 : -48, 1.1, dt); st.b = ease(st.b, d * (can ? 12 : 34), 1, dt); st.v = ease(st.v, can ? 62 : 48, .8, dt); st.a = ease(st.a, can ? 13 : 32, .8, dt); st.sink = ease(st.sink ?? 6500, 6500, 1, dt);
      if (can && st.rate < 14) { st.phase = 'stopped'; st.stop = 0; }
    } else if (st.phase === 'stopped') {
      st.stop += dt; const f = c.feet === 'rm' ? 0 : c.feet === 'rl' ? -1 : 1; st.rate = ease(st.rate, f ? -d * Math.min(96, 22 * Math.max(0, st.stop - 1.2)) : 0, 1.6, dt); st.p = ease(st.p, -58, 1, dt); st.b = ease(st.b, f && st.stop > 1.6 ? -d * 26 : 0, 1.4, dt); st.v += dt * 13; st.a = ease(st.a, 4, 2, dt); st.sink = ease(st.sink, st.v * 101.3 * Math.sin(58 * Math.PI / 180), 1.2, dt);
      if (f && st.stop > 4.5) { st.over = { why: 'other' }; return; } if (c.wheel === 'pull') { st.phase = 'out'; st.pull = 0; if (f) st.slips.add('feet'); } if (st.v > 163) { st.over = { why: 'fast' }; return; }
    } else if (st.phase === 'out') {
      st.pull += dt; const u = clamp(st.pull / 5, 0, 1), s = u * u * (3 - 2 * u); st.rate = ease(st.rate, 0, 2, dt); st.b = ease(st.b, 0, 1.6, dt); st.p0 ??= st.p; st.p = st.p0 + (2 - st.p0) * s; st.v = st.v + dt * (13 * (1 - 2.1 * s)); st.sink = Math.max(0, st.v * 101.3 * Math.sin(-st.p * Math.PI / 180)); st.g = 1 + 1.8 * Math.sin(Math.PI * Math.min(1, u * 1.05)); if (u >= 1) { st.over = { why: 'level' }; }
    }
    // the sign of the rate: to the side of the spin, or, with the foot left in, to the other one
    hd += (st.phase === 'spin' ? d * st.rate : st.rate) * dt; st.turned = (st.turned || 0) + (st.phase === 'spin' ? st.rate * dt : 0); st.lost += st.sink / 60 * dt; z = st.v * .5144 * Math.cos(st.p * Math.PI / 180) * (st.phase === 'spin' ? .12 : 1);
    const h = hd * Math.PI / 180; q = { ...q, x: q.x + Math.sin(h) * z * dt, y: q.y + Math.cos(h) * z * dt, hdg: ((hd % 360) + 360) % 360, pitch: st.p, bank: st.b, ias: st.v, vs: -st.sink, gs: z / .5144, nz: st.g || 1, alpha: st.a, slip: st.phase === 'spin' ? .5 : 0, turn: clamp((st.phase === 'spin' ? d * st.rate : st.rate) / 6, -9, 9), rpm, thr: c.power === 'idle' ? 0 : .6, elev: c.wheel === 'push' ? -.8 : c.wheel === 'pull' ? .4 : 1, ail: c.ail === 'mid' ? 0 : c.ail === 'left' ? -1 : 1, rud: c.feet === 'rm' ? 0 : c.feet === 'rl' ? -1 : 1, trk: ((hd % 360) + 360) % 360 };
    set({ ...q, lost: st.lost }); if (start - st.lost < FIELD_FT + 1500) st.over = { why: 'low' };
  }
  function judge() {
    const ok = st.over.why === 'level', s = st.slips, turns = Math.max(1, Math.round((st.turned || 0) / 360 + 1)), R = [];
    if (st.over.why === 'low') R.push([false, 'You are at 1,500 feet above the ground, and it still spins. The FAA wants every spin finished by then.']); if (st.over.why === 'fast') R.push([false, 'You did not pull out of the dive: the red line, 163 knots.']); if (st.over.why === 'other') R.push([false, 'The foot stayed in after the turning had stopped, and the airplane began to spin to the other side.']);
    R.push([!s.has('foot'), s.has('foot') ? `It turned ${right ? 'right' : 'left'}. You pressed the ${right ? 'right' : 'left'} foot first: that helps the spin.` : `It turned ${right ? 'right' : 'left'}, and you pressed the ${right ? 'left' : 'right'} foot.`]);
    if (s.has('full')) R.push([false, 'Full power keeps the nose up and makes the spin flatter.']); if (s.has('ail')) R.push([false, 'You used the ailerons. In a stall they can make it worse.']); if (s.has('early')) R.push([false, 'You pushed before the rudder was in. First the foot, then the wheel.']); if (s.has('pull')) R.push([false, 'You pulled while it was still spinning.']); if (s.has('feet')) R.push([false, 'You pulled out with one foot still in.']);
    if (ok) R.push([true, `Out of the spin after about ${turns} ${turns === 1 ? 'turn' : 'turns'}. Height lost: ${n0(Math.round(st.lost / 50) * 50)} feet.`]);
    return { ok: ok && !s.size, R, say: ok ? (s.size ? 'You came out of it, but not in the right order.' : 'You did it in the right order.') : 'The airplane did not come out of it.' };
  }
  return { sample, step, press, say, judge, st, c, right, solve: (wrong) => { const go = (n) => { for (let i = 0; i < n * 30; i++) step(1 / 30); }; go(7.5); if (wrong) press(right ? 'rr' : 'rl'); go(wrong ? 1 : 0); press('idle'); press('mid'); press(right ? 'rl' : 'rr'); press('push'); for (let i = 0; i < 900 && st.phase === 'spin'; i++) step(1 / 30); press('rm'); press('pull'); go(8); }, on: (k) => ({ idle: c.power === 'idle', full: c.power === 'full', left: c.ail === 'left', mid: c.ail === 'mid', right: c.ail === 'right', rl: c.feet === 'rl', rm: c.feet === 'rm', rr: c.feet === 'rr', push: c.wheel === 'push', pull: c.wheel === 'pull' }[k]) };
}

// ---------------------------------------------------------------- the fire in the engine
const FIRE = ['cut', 'valve', 'pump', 'master', 'heat', 'dive'], FTXT = { cut: 'Mixture to idle cutoff', valve: 'Fuel shutoff valve closed', pump: 'Fuel pump off', master: 'Master switch off', heat: 'Cabin heat and air off', dive: '100 knots' };
function fireSim() {
  const F = flight('descent'), st = { t: 0, i: 0, miss: 0, fire: 0, smoke: 0, over: null, done: new Set(), note: '' }, a = { ...F.at(1) }, sample = { ...a }; let v = a.ias, p = 0, sink = 0, alt = a.alt;
  function press(k) {
    if (st.over || st.done.has(k)) return; if (k === 'rich') { st.miss++; st.note = 'Rich gives the fire more fuel. The other way.'; return; } if (k === 'slow') { st.miss++; st.note = 'Slow is for a dead engine without a fire. Here the wind must keep the flames away from you.'; return; }
    if (k !== FIRE[st.i]) { st.miss++; st.note = FIRE.indexOf(k) < 2 || st.i < 2 ? 'First take the fuel away: mixture, then the valve.' : `Not yet. Before it comes: ${FTXT[FIRE[st.i]].toLowerCase()}.`; return; }
    st.done.add(k); st.i++; st.note = { cut: 'The engine gets no more fuel.', valve: 'No more fuel comes through the wall behind the engine.', pump: 'Nothing pushes fuel forward any more.', master: 'No more sparks. The radio is dead, too.', heat: 'No smoke comes into the cabin.', dive: 'The wind blows the flames back and out.' }[k];
  }
  function step(dt) {
    st.t += dt; const fuel = st.i < 1 ? 1 : st.i < 2 ? .75 : st.i < 6 ? .5 : 0; st.fire = ease(st.fire, st.t < .8 ? 0 : fuel, fuel ? .8 : .55, dt); st.smoke = ease(st.smoke, st.t < .2 ? 0 : fuel ? .95 : .15, .6, dt); if (st.i === 6 && st.fire < .06) st.over = { why: 'out' };
    const cut = st.i > 0; v = ease(v, st.i === 6 ? 100 : cut ? 78 : 95, .35, dt); p = ease(p, st.i === 6 ? -9 : cut ? -4 : 0, .8, dt); sink = ease(sink, st.i === 6 ? 1500 : cut ? 700 : 0, .5, dt); alt -= sink / 60 * dt; const y = sample.y + v * .5144 * dt;
    Object.assign(sample, { y, up: (alt - FIELD_FT) * FT, alt, pitch: p, bank: 0, ias: v, vs: -sink, rpm: cut ? Math.max(0, 1500 - (st.cutT = (st.cutT || 0) + dt) * 500) : 2300, hdg: a.hdg });
  }
  function judge() { return { ok: !st.miss, R: FIRE.map((k) => [true, `${FTXT[k]}.`]), say: st.miss ? `The fire is out, but with ${st.miss} ${st.miss === 1 ? 'mistake' : 'mistakes'} on the way.` : 'The fire is out.', line: true }; }
  return { sample, step, press, st, judge, say: () => st.note || 'Smoke, then flames. Where does the fire get its food?', on: (k) => st.done.has(k), once: true, solve: (wrong) => { for (let i = 0; i < 60; i++) step(1 / 30); if (wrong) press('rich'); for (const k of FIRE) { press(k); for (let i = 0; i < 12; i++) step(1 / 30); } for (let i = 0; i < 900 && !st.over; i++) step(1 / 30); } };
}

// ---------------------------------------------------------------- the exercise
export function drill(X) {
  const { s, done, fb } = X, S = stage().mount(X.scene); let sim = null, going = false, over = false, n = 0;
  const TODO = 'Press the start button. Then use the controls that appear here.';
  const make = () => { n++; sim = s.sim === 'spin' ? spinSim(n % 2 === 0 ? !first : first) : fireSim(); }, first = Math.random() < .5;
  const show = () => { S.show({ ...s.show, id: s.id, flight: null, sample: sim.sample }); live.sample = sim.sample; S.setLive(live); if (S.V) { S.V.put(sim.sample); S.V.touch(); } };
  const live = { sample: null, step(dt) { if (!going) return; const k = Math.max(1, Math.round(dt * 60)); for (let i = 0; i < k && !sim.st.over; i++) sim.step(dt / k); if (s.sim === 'fire') S.V?.fire?.([sim.st.fire, sim.st.smoke]); line(); if (sim.st.over) end(); } };
  const line = () => { const e = fb.querySelector('.dr-say'), t = sim.say(); if (e && e.textContent !== t) e.textContent = t; };
  const rows = () => `<div class="dr"><p class="dr-say" aria-live="polite"></p>${s.rows.map(([name, b]) => `<div class="dr-r" role="group" aria-label="${esc(name)}"><span>${esc(name)}</span><div>${b.map(([k, t]) => `<button type="button" data-k="${k}" aria-pressed="false">${esc(t)}</button>`).join('')}</div></div>`).join('')}</div>`;
  const paint = () => { for (const b of fb.querySelectorAll('.dr [data-k]')) { const on = sim.on(b.dataset.k); b.setAttribute('aria-pressed', String(!!on)); b.classList.toggle('on', !!on); if (sim.once) b.disabled = !!on; } };
  const intro = () => { fb.innerHTML = `${ask(s.q, TODO)}<div class="ans"></div>${Q.foot(Q.button(s.start || 'Begin', 'data-start data-primary'))}`; };
  function begin() { fb.innerHTML = `${ask(s.q, 'Use the controls. The picture answers at once.')}${rows()}`; going = true; over = false; paint(); line(); S.wake(); X.see(fb.querySelector('.dr')); focus(fb.querySelector('.dr button')); }
  function end() {
    if (over) return; over = true; going = false; const J = sim.judge(); X.card(true);
    fb.innerHTML = `${ask(s.q)}${verdict(J.ok, s.why, J.say, { more: `${J.line ? `<ol class="line">${J.R.map((r) => `<li><span>${esc(r[1])}</span></li>`).join('')}</ol>` : `<ul class="res">${J.R.map((r) => `<li class="${r[0] ? 'ok' : 'no'}">${esc(r[1])}</li>`).join('')}</ul>`}<p class="qc-more"><button type="button" data-again>Do it again</button></p>` })}`;
    X.told(); done(J.ok ? 1 : 0, 1, { quiet: true }); X.see(); focus(fb.querySelector('[data-again]'));
  }
  make(); intro(); S.load().then(() => { if (X.scene.isConnected && !going && !over) show(); }); show();
  fb.onclick = (e) => { const k = e.target.closest('[data-k]'); if (k) { if (going) { sim.press(k.dataset.k); paint(); line(); } return; } if (e.target.closest('[data-start]')) return begin(); if (e.target.closest('[data-again]')) { make(); X.card(false); show(); begin(); } };
  return { leave() { going = false; S.setLive(null); S.V?.fire?.(null); }, state: () => ({ going, over, phase: sim.st.phase, right: sim.right }), get sim() { return sim; }, solve(wrong) { begin(); sim.solve(wrong); if (!sim.st.over) sim.st.over = { why: 'low' }; end(); } };
}
void wrap;
