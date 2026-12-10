// Test Yourself, Stage 2: the radio's logic, without a browser. Builds src/ty/atc.js with esbuild and drives it through
// the situations the brief names: two ramps, a wrong readback (corrected, never granted), an omitted hold short, say again
// after a blocked call, a similar call sign, the wrong frequency, a busy frequency, and hold lines crossed with and
// without a clearance (found from the airplane's position). Run: node tests/ty-atc.mjs
import * as esbuild from '../walkaround/node_modules/esbuild/lib/main.js';
import fs from 'node:fs';
const out = '/tmp/tyatc/atc.mjs';
await esbuild.build({ entryPoints: [new URL('../walkaround/src/ty/atc.js', import.meta.url).pathname], bundle: true, format: 'esm', platform: 'node', outfile: out, loader: { '.json': 'json' }, logLevel: 'error' });
const { createATC, KHZ, L } = await import(out + '?' + Date.now());

let pass = 0, fail = 0; const res = [];
const ok = (name, cond, info = '') => { (cond ? pass++ : fail++); res.push({ name, ok: !!cond, info }); console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${info ? ' — ' + info : ''}`); };

function rig(o) {
  const a = createATC({ seed: 7, ...o }), heard = [], marks = [], noreply = [];
  a.on((ev, d) => { if (ev === 'tx' || ev === 'tune') heard.push({ id: d.id, t: +a.st.t.toFixed(1), heard: d.heard, freq: d.freq }); if (ev === 'mark') marks.push({ id: d.id, res: d.res }); if (ev === 'noreply') noreply.push(d); });
  const w = { x: -205, y: 300, hdg: 90, gs: 0, onGround: true, agl: 0, nose: { x: -202, y: 300 }, where: { kind: 'ramp' }, running: true, power: true };
  const run = (sec, f) => { for (let i = 0; i < sec * 10; i++) { if (f) f(i / 10); a.tick(0.1, w); } };
  const until = (pred, max = 120) => { for (let i = 0; i < max * 10; i++) { if (pred()) return true; a.tick(0.1, w); } return false; };
  const has = (k) => a.choices().list.some((c) => c.k === k);
  const say = (k) => { const r = a.choose(k); return r; };
  const quiet = (f) => until(() => !a.air.some((x) => !x.ended && !x.atis && (x.freq === f || x.who === 'me')));   // nothing said or still to be said there
  const lastId = () => heard.filter((h) => h.heard).at(-1)?.id;
  const at = (x, y, hdg = 0, gs = 0, where = { kind: 'taxiway' }) => { Object.assign(w, { x, y, hdg, gs, where }); const h = hdg * Math.PI / 180; w.nose = { x: x + Math.sin(h) * 2.5, y: y + Math.cos(h) * 2.5 }; };
  return { a, w, heard, marks, noreply, run, until, has, say, quiet, lastId, at };
}
const dec = (a, id) => a.st.decisions[id] || {};

// ---- 1. main ramp: ATIS, busy Ground, call, wrong readback, correction, recover, Tower, the similar call sign, takeoff
{
  const r = rig({ variant: 'main' }), { a } = r;
  r.run(1); a.flip();                       // standby ATIS into the active window
  ok('main: ATIS plays on 125.65', a.st.com.act === KHZ.ATIS && r.heard.some((h) => /^atis/.test(h.id) && h.heard));
  r.until(() => a.st.atis.heard, 80);
  ok('main: ATIS counted only after hearing it through', a.st.atis.heard);
  a.setSby(KHZ.GND); a.flip();
  r.until(() => a.onAir(KHZ.GND), 10);
  ok('main: another airplane is talking on Ground (busy)', !!a.onAir(KHZ.GND), r.lastId());
  r.say('m_gnd_main');
  ok('main: calling over it is marked once ("listen")', dec(a, 'listen').first === 'wrong');
  r.quiet(KHZ.GND); r.run(2);
  ok('main: initial call offered for the main ramp', r.has('m_gnd_main') && r.has('m_gnd_th'));
  r.say('m_gnd_main'); r.until(() => a.st.pending === 'taxi', 30);
  ok('main: taxi clearance "runway three six, taxi via Alpha"', a.st.pending === 'taxi' && r.lastId() === 'g_taxi_main');
  ok('main: the right call is marked correct', dec(a, 'gnd-call').first === 'ok');
  r.say('m_rb_main_18'); r.until(() => r.lastId() === 'g_neg_main', 20);
  ok('main: wrong readback (runway 18) gets "negative, runway three six"', r.lastId() === 'g_neg_main');
  ok('main: wrong readback marked wrong and does not confirm the clearance', dec(a, 'taxi-rb').first === 'wrong' && !a.st.clr.taxi.ok);
  r.quiet(KHZ.GND); r.say('m_rb_main_18'); r.quiet(KHZ.GND); r.run(3);
  ok('main: a second wrong readback is not marked a second time as a new decision', dec(a, 'taxi-rb').first === 'wrong' && dec(a, 'taxi-rb').wrongs === 2);
  r.say('m_rb_main'); r.quiet(KHZ.GND); r.run(1);
  ok('main: recovery — correct readback confirms the taxi clearance', a.st.clr.taxi.ok && dec(a, 'taxi-rb').okAfter && a.st.pending == null);
  // taxi down Alpha to A1 (no hold line crossed)
  r.at(-120, 380, 180, 4); for (let y = 380; y > 12; y -= 2) { r.at(-120, y, 180, 4); a.tick(0.5, r.w); }
  r.at(-60, 8, 90, 2); for (let x = -118; x < -44; x += 1) { r.at(x, 8, 90, 2); a.tick(0.3, r.w); } r.at(-44, 8, 90, 0);
  ok('main: no incursion on the way to A1', !Object.keys(a.st.incursion).length);
  r.say('m_ready'); r.quiet(KHZ.GND); r.run(3);
  ok('main: calling Tower while still on Ground gets "contact Tower"', r.lastId() === 'g_contact_twr' && dec(a, 'twr-call').first === 'wrong');
  a.setSby(KHZ.TWR); a.flip(); r.run(4); r.quiet(KHZ.TWR);
  r.say('m_ready'); r.until(() => a.st.pending === 'hold36', 30);
  ok('main: Tower: hold short of runway three six, landing traffic', r.lastId() === 't_hold36');
  r.say('m_hs36'); r.quiet(KHZ.TWR);
  ok('main: hold short read back', a.st.clr.hold36.ok);
  r.until(() => r.heard.some((h) => h.id === 'ak_rb'), 30); r.until(() => a.st.trap == null, 30);
  ok('main: similar call sign (One Two Seven Alpha Victor cleared to land) — doing nothing is marked right', dec(a, 'trap-3ak').first === 'ok');
  ok('main: One Two Seven Alpha Victor\'s clearance never became yours', !a.st.clr.tko && !a.st.clr.land);
  r.until(() => a.st.pending === 'tko', 90);
  ok('main: takeoff clearance only after One Two Seven Alpha Victor is off the runway', a.st.ak.phase === 'clear' && r.lastId() === 't_tko');
  r.say('m_tko_right'); r.until(() => r.lastId() === 't_neg_tko', 20); r.quiet(KHZ.TWR);
  ok('main: wrong takeoff readback (right traffic) corrected, not confirmed', !a.st.clr.tko.ok && dec(a, 'tko-rb').first === 'wrong');
  r.say('m_tko'); r.quiet(KHZ.TWR); r.run(1);
  for (let x = -44; x < -20; x += 1) { r.at(x, 8, 90, 3); a.tick(0.3, r.w); }
  ok('main: crossing the A1 hold line after a confirmed takeoff clearance is fine', !Object.keys(a.st.incursion).length && a.st.events.some((e) => e.kind === 'hold' && e.ok));
}

// ---- 2. T-hangars: hold short of 27 omitted, "read back hold instructions", the crossing at Charlie
{
  const r = rig({ variant: 'th' }), { a } = r;
  r.at(-520, 1228, 90, 0, { kind: 'ramp' });
  a.setSby(KHZ.GND); a.flip(); r.until(() => !a.onAir(KHZ.GND) && a.st.tgDone && !a.air.some((x) => x.freq === KHZ.GND && !x.ended), 40);
  ok('th: the initial call offers the T-hangars and the main ramp', r.has('m_gnd_th') && r.has('m_gnd_main'));
  r.say('m_gnd_main'); r.until(() => r.lastId() === 'g_verify_th', 20); r.quiet(KHZ.GND);
  ok('th: saying the wrong ramp gets "verify your position", no clearance', r.lastId() === 'g_verify_th' && !a.st.clr.taxi && dec(a, 'gnd-call').first === 'wrong');
  r.say('m_gnd_th'); r.until(() => a.st.pending === 'taxi', 30);
  ok('th: no ATIS: Ground reads you the information, with the route via Charlie, Alpha, hold short of 27', r.lastId() === 'g_taxi_th');
  r.say('m_rb_th_nohs'); r.until(() => r.lastId() === 'g_readhold', 20); r.quiet(KHZ.GND);
  ok('th: omitting the hold short gets "read back hold instructions"', r.lastId() === 'g_readhold' && a.st.pending === 'taxihold' && !a.st.clr.taxi.ok);
  ok('th: the hold short choices are offered now', r.has('m_hs27') && r.has('m_hs36'));
  r.say('m_hs36'); r.until(() => r.lastId() === 'g_neg_hold27', 20); r.quiet(KHZ.GND);
  ok('th: wrong runway in the hold short is corrected', r.lastId() === 'g_neg_hold27' && !a.st.clr.taxi.ok);
  r.say('m_hs27'); r.quiet(KHZ.GND); r.run(1);
  ok('th: hold short of 27 confirmed', a.st.clr.taxi.ok && a.st.pending == null);
  // taxi south on Charlie and stop at the hold line north of 27
  for (let y = 1210; y > 1046; y -= 2) { r.at(-470, y, 180, 4); a.tick(0.4, r.w); }
  r.at(-470, 1046, 180, 0); r.until(() => a.st.pending === 'cross', 20);
  ok('th: stopped at the hold line, Ground clears the crossing at Charlie', r.lastId() === 'g_cross');
  r.say('m_cross_c'); r.quiet(KHZ.GND);
  for (let y = 1046; y > 950; y -= 1.5) { r.at(-470, y, 180, 4); a.tick(0.3, r.w); }
  ok('th: crossing 27 after the readback: no incursion', !Object.keys(a.st.incursion).length);
}

// ---- 3. incursion at 27 without the crossing clearance, found from the position
{
  const r = rig({ variant: 'th' }), { a } = r;
  r.at(-520, 1228, 90, 0, { kind: 'ramp' }); a.setSby(KHZ.GND); a.flip(); r.until(() => a.st.tgDone && !a.air.some((x) => x.freq === KHZ.GND && !x.ended), 40);
  r.say('m_gnd_th'); r.until(() => a.st.pending === 'taxi', 30); r.say('m_rb_th'); r.quiet(KHZ.GND);
  for (let y = 1210; y > 980; y -= 2) { r.at(-470, y, 180, 5); a.tick(0.4, r.w); }
  r.run(4);
  ok('incursion: crossing 27 without a crossing clearance is detected and marked', dec(a, 'hold-9/27').first === 'wrong' && a.st.incursion['9/27@C']);
  ok('incursion: Ground says "hold position ... without a clearance"', r.heard.some((h) => h.id === 'g_incur27'));
}

// ---- 4. blocked taxi clearance: say again is right; a guess is not counted as right
{
  const r = rig({ variant: 'main', blocked: true }), { a } = r;
  a.flip(); r.until(() => a.st.atis.heard, 80); a.setSby(KHZ.GND); a.flip(); r.until(() => a.st.tgDone && !a.air.some((x) => x.freq === KHZ.GND && !x.ended), 40);
  r.say('m_gnd_main'); r.until(() => a.st.pending === 'taxi', 30);
  ok('blocked: the clearance was cut off and not heard in full', a.st.clr.taxi && !a.st.clr.taxi.heardFull);
  r.say('m_sayagain'); r.until(() => r.heard.filter((h) => h.id === 'g_taxi_main').length === 2, 20); r.quiet(KHZ.GND);
  ok('blocked: "say again" is right and Ground repeats it', dec(a, 'sayagain').first === 'ok');
  r.say('m_rb_main'); r.quiet(KHZ.GND);
  ok('blocked: readback after the repeat confirms it', a.st.clr.taxi.ok && dec(a, 'taxi-rb').first === 'ok');
}

// ---- 5. wrong frequencies: Tower answers consistently; the ATIS frequency answers nothing
{
  const r = rig({ variant: 'main' }), { a } = r;
  r.run(1);   // active 118.30 (Tower), as left from the last flight
  r.say('m_gnd_main'); r.until(() => r.lastId() === 't_contact_gnd', 20);
  ok('freq: calling Ground on the Tower frequency: Tower says "contact Ground one two one point seven"', r.lastId() === 't_contact_gnd' && dec(a, 'gnd-call').first === 'wrong');
  r.quiet(KHZ.TWR); a.flip(); r.run(1); const n = r.heard.length;
  r.say('m_gnd_main'); r.run(12);
  ok('freq: on the ATIS frequency nobody answers', r.noreply.length >= 1 && !r.heard.slice(n).some((h) => h.id.startsWith('g_')));
}

// ---- 6. the similar call sign taken: marked wrong, Tower corrects; entering the runway is an incursion with a go-around
{
  const r = rig({ variant: 'main' }), { a } = r;
  a.preset({ com: { act: KHZ.TWR, sby: KHZ.GND } }); a.st.atis.heard = true; a.st.clr.taxi = { issued: 0, ok: true, heardFull: true }; a.st.called.gnd = true; a.st.tgDone = a.st.keDone = true;
  r.at(-44, 8, 90, 0); r.run(1);
  r.say('m_ready'); r.until(() => a.st.pending === 'hold36', 30); r.say('m_hs36'); r.quiet(KHZ.TWR);
  r.until(() => a.st.trap, 30);
  ok('trap: the tempting readback is offered', r.has('m_land36'));
  r.say('m_land36'); r.until(() => r.lastId() === 't_not_you', 20);
  ok('trap: taking One Two Seven Alpha Victor\'s clearance is marked wrong and corrected', dec(a, 'trap-3ak').first === 'wrong' && r.lastId() === 't_not_you');
  for (let x = -44; x < -20; x += 1) { r.at(x, 8, 90, 3); a.tick(0.3, r.w); }
  r.run(3);
  ok('trap: crossing the A1 hold line without a takeoff clearance is a runway incursion', dec(a, 'hold-18/36').first === 'wrong');
  ok('trap: One Two Seven Alpha Victor is sent around', a.st.ak.phase === 'ga' || a.st.ak.phase === 'gone' || r.heard.some((h) => h.id === 't_ak_ga'));
}

// every line has text and a speaker
const bad = Object.entries(L).filter(([, v]) => !v.t || !v.who);
ok('lines: every line has a speaker and words', !bad.length, `${Object.keys(L).length} lines`);
console.log(`\n${pass} passed, ${fail} failed`);
fs.mkdirSync('/tmp/tyatc', { recursive: true }); fs.writeFileSync('/tmp/tyatc/results.json', JSON.stringify({ pass, fail, res }, null, 1));
process.exit(fail ? 1 : 0);
