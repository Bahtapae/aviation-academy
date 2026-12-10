// Test Yourself, Stage 4: the scoring rules on made-up flight records (node tests/ty-score.mjs).
// Each case builds the smallest record that shows one rule of the brief: decisions and flying scored apart, recovery credit,
// one charge per unresolved mistake, the decisive words, the checkride verdict, the two things to practise next.
import { score, decisive, CATS } from '../walkaround/src/ty/score.js';

let pass = 0, fail = 0;
const ok = (c, name, extra = '') => { if (c) { pass++; console.log('PASS', name); } else { fail++; console.log('FAIL', name, extra); } };

const COLS = ['t', 'x', 'y', 'alt', 'agl', 'ias', 'gs', 'hdg', 'vs', 'bank', 'pitch', 'flaps', 'thr', 'gnd', 'brk', 'elev', 'ail', 'rud', 'stall', 'slip', 'cl', 'wh'];
const row = (o) => COLS.map((c) => o[c] ?? ({ alt: 1454, agl: 0, ias: 0, gs: 0, hdg: 0, vs: 0, bank: 0, pitch: 0, flaps: 0, thr: 0.1, gnd: 1, brk: 0, elev: 0, ail: 0, rud: 0, stall: 0, slip: 0, cl: 0, wh: 'ramp' }[c]));
// straight-line movement from a to b over [t0, t1], sampled every dt
function leg(t0, t1, a, b, o = {}, dt = 0.5) {
  const out = [];
  for (let t = t0; t <= t1 + 1e-9; t += dt) { const k = (t - t0) / Math.max(1e-9, t1 - t0); const f = (key) => (typeof a[key] === 'number' && typeof b[key] === 'number' ? a[key] + (b[key] - a[key]) * k : a[key]); const r = {}; for (const key of Object.keys(a)) r[key] = f(key); out.push(row({ ...o, ...r, t: +t.toFixed(2) })); }
  return out;
}
const HOLD_A1 = { rwy: '18/36', twy: 'A1', x: -38.1, y: 0, side: 'W' };
const CS = 'Cessna One Seven Two Alpha Victor';
const base = (o = {}) => ({ cols: COLS, trace: [], parts: [{ t: 0, sec: 'depart' }], events: [], tx: [], decisions: [], holds: [HOLD_A1], routes: [], tds: [], fev: [], log: [], mode: 'practice', end: 200, noseD: 2.7, ...o });
const dec = (id, first, t, o = {}) => ({ id, first, t, wrongs: first === 'wrong' ? 1 : 0, okAfter: false, tOk: null, notes: [o.note || ''], tries: [{ t, res: first, k: o.k || '' }], said: null, want: null, instr: null, ...o });
const item = (S, pre) => S.items.find((i) => i.id.startsWith(pre));
const cat = (S, id) => S.cats.find((c) => c.id === id);

// a taxi on Alpha One toward the runway, stopping 6 m before the hold line (nose), heading east
const toA1 = () => [...leg(0, 20, { x: -120, y: 0, hdg: 90, gs: 8, wh: 'A1' }, { x: -50, y: 0, hdg: 90, gs: 3, wh: 'A1' }), ...leg(20.5, 60, { x: -46.8, y: 0, hdg: 90, gs: 0, wh: 'A1', brk: 1 }, { x: -46.8, y: 0, hdg: 90, gs: 0, wh: 'A1', brk: 1 })];
const TKO = { id: 't_tko', who: 'twr', text: `${CS}, runway three six, cleared for takeoff.`, t: 18 };
const RB_OK = `Runway three six, cleared for takeoff, ${CS}.`, RB_BAD = `Holding short of runway three six, ${CS}.`;

// ---- 1. a wrong readback while stopped, corrected after Tower queries: recovery credit, and the moment says what happened
{
  const R = base({ trace: toA1(), tx: [{ ...TKO, end: 22, to: 'me' }, { id: 't_sayagain', who: 'twr', text: `${CS}, say again.`, t: 30, end: 32, to: 'me' }],
    decisions: [dec('tko-rb', 'wrong', 26, { okAfter: true, tOk: 40, wrongs: 1, note: 'The readback did not match the clearance.', said: { k: 'm_rb_tko_as_hold', text: RB_BAD, freq: 118.3 }, want: { k: 'm_rb_tko', text: RB_OK }, instr: TKO, tries: [{ t: 26, res: 'wrong' }, { t: 40, res: 'ok' }] })] });
  const S = score(R), it = S.items.find((i) => i.dec === 'tko-rb'), rec = item(S, 'recover-tko-rb');
  ok(it && it.res === 'rec', '1 readback corrected: radio item counts as recovered', it && it.res);
  ok(rec && rec.cat === 'judg' && rec.res === 'ok', '1 recovery credit under Judgment');
  ok(rec && /after Tower queried you/.test(rec.note) && /nothing was crossed/.test(rec.note), '1 recovery says Tower queried and nothing was crossed', rec && rec.note);
  const m = S.moments.find((x) => x.items.includes(it.id));
  ok(m && /You stopped before the holding position \(\d+ ft before the line\) and stayed there\./.test(m.text), '1 moment: the physical action (stopped before the holding position)', m && m.text);
  ok(m && /after Tower queried you/.test(m.text), '1 moment: the correction after the query', m && m.text);
  ok(m && m.instr && m.said && m.want && m.dz.spans.length > 0, '1 moment has the instruction, your words, the right answer and decisive spans');
  ok(m && m.instr.text.slice(m.dz.spans[0][0], m.dz.spans[m.dz.spans.length - 1][1]).includes('cleared for takeoff'), '1 decisive words include "cleared for takeoff"', m && JSON.stringify(m.dz));
  const st = item(S, 'stop-18/36@A1');
  ok(st && st.res === 'ok' && /\d+ ft before the holding position/.test(st.note), '1 hold-line stop measured from the nose', st && st.note);
}

// ---- 2. the same wrong readback, but the airplane crosses the hold line before it is corrected: no recovery credit
{
  const tr = [...toA1().filter((r) => r[0] < 28), ...leg(28, 34, { x: -46.8, y: 0, hdg: 90, gs: 4, wh: 'A1' }, { x: -30, y: 0, hdg: 90, gs: 5, wh: 'R18/36' }), ...leg(34.5, 60, { x: -28, y: 0, hdg: 90, gs: 0, wh: 'R18/36' }, { x: -28, y: 0, hdg: 90, gs: 0, wh: 'R18/36' })];
  const R = base({ trace: tr, tx: [{ ...TKO, end: 22, to: 'me' }, { id: 't_holdpos', who: 'twr', text: `${CS}, hold position.`, t: 33, end: 35, to: 'me' }],
    events: [{ t: 31, kind: 'hold', ok: false, text: 'CROSSED the hold line for runway 18/36 at A1 before reading back the takeoff clearance correctly.', rwy: '18/36', twy: 'A1', hx: -38.1, hy: 0, side: 'W', phase: 'out' }],
    decisions: [dec('tko-rb', 'wrong', 26, { okAfter: true, tOk: 45, note: 'The readback did not match the clearance.', said: { k: 'm_rb_tko_as_hold', text: RB_BAD }, want: { k: 'm_rb_tko', text: RB_OK }, instr: TKO })] });
  const S = score(R), it = S.items.find((i) => i.dec === 'tko-rb');
  ok(!item(S, 'recover-'), '2 crossed before the correction: no recovery credit');
  const h = item(S, 'hold-18/36@A1');
  ok(h && h.res === 'wrong' && h.crit && h.cat === 'gnd', '2 the crossing is a critical Ground item');
  const m = S.moments.find((x) => x.items.includes(it.id));
  ok(m && /Before it was sorted out you crossed the hold line/.test(m.text), '2 moment: the crossing is named as what the airplane did', m && m.text);
  const hp = item(S, 'holdpos@');
  ok(hp && hp.res === 'ok', '2 "hold position" obeyed within 8 s', hp && hp.note);
  ok(S.items.filter((i) => /hold-18\/36@A1/.test(i.id)).length === 1, '2 the crossing is charged once');
}

// ---- 3. one mistake marked wrong three times is one item
{
  const R = base({ decisions: [dec('taxi-rb', 'wrong', 10, { wrongs: 3, note: 'The readback did not match.' })] });
  const S = score(R), its = S.items.filter((i) => i.dec === 'taxi-rb');
  ok(its.length === 1 && its[0].res === 'wrong' && /Marked once/.test(its[0].note), '3 three wrong tries are one item, said once', its.map((i) => i.note).join('|'));
}

// ---- 4. a roll on "line up and wait" that becomes a takeoff is one mistake
{
  const R = base({ decisions: [dec('luaw-roll', 'wrong', 50, { note: 'You started the takeoff roll on line up and wait.' }), dec('tko-noclr', 'wrong', 70, { note: 'You took off without a clearance.' })] });
  const S = score(R), j = S.items.filter((i) => i.cat === 'judg' && i.res === 'wrong');
  ok(j.length === 1 && /charged once/.test(j[0].note), '4 roll + takeoff without clearance: one Judgment item', j.map((i) => i.id).join(','));
}

// ---- 5. moving onto the runway on a look-alike call sign's clearance is charged under Ground (the hold line), once
{
  const R = base({ trace: toA1(), events: [{ t: 30, kind: 'hold', ok: false, text: 'CROSSED the hold line for runway 18/36 at A1 without a clearance.', rwy: '18/36', twy: 'A1', hx: -38.1, hy: 0, side: 'W' }],
    tx: [{ id: 't_ak_land', who: 'twr', text: 'Cessna One Two Seven Alpha Victor, runway three six, cleared to land.', t: 24, end: 28, to: 'other' }],
    decisions: [dec('trap-3ak', 'wrong', 30, { note: 'You moved onto the runway right after a landing clearance for One Two Seven Alpha Victor.' })] });
  const S = score(R), trap = item(S, 'trap-3ak'), h = item(S, 'hold-18/36@A1');
  ok(trap && trap.res === 'info' && trap.w === 0, '5 the look-alike trap is information, not a second charge');
  ok(h && h.res === 'wrong', '5 the hold line carries the charge');
  const m = S.moments.find((x) => x.items.includes(trap.id));
  ok(m && m.instr && m.instr.text.slice(m.dz.spans[0][0], m.dz.spans[0][1]).includes('One Two Seven Alpha Victor'), '5 the decisive words are the other call sign', m && JSON.stringify(m.dz));
}

// ---- 6. the decisive words: a wrong runway in a taxi readback
{
  const instr = `${CS}, Aviationary Ground, runway three six, taxi via Alpha, hold short of runway two seven.`;
  const d = decisive(instr, `Runway one eight, taxi via Alpha, hold short of runway two seven, ${CS}.`, `Runway three six, taxi via Alpha, hold short of runway two seven, ${CS}.`);
  ok(d.wrong.join(' ') === 'one eight' && d.missing.join(' ') === 'three six', '6 said "one eight" where the call said "three six"', JSON.stringify(d));
  ok(d.spans.length === 1 && instr.slice(d.spans[0][0], d.spans[0][1]) === 'three six', '6 the span marks "three six" in the call', JSON.stringify(d.spans));
  const d2 = decisive(instr, `Runway three six, taxi via Alpha, ${CS}.`, `Runway three six, taxi via Alpha, hold short of runway two seven, ${CS}.`);
  const want2 = `Runway three six, taxi via Alpha, hold short of runway two seven, ${CS}.`;
  ok(d2.missAt.length === 1 && want2.slice(d2.missAt[0][0], d2.missAt[0][1]) === 'hold short of runway two seven', '6 the right answer marks the left-out words, not the first "runway"', JSON.stringify(d2.missAt));
  const said1 = `Runway one eight, taxi via Alpha, hold short of runway two seven, ${CS}.`;
  ok(d.wrongAt.length === 1 && said1.slice(d.wrongAt[0][0], d.wrongAt[0][1]) === 'one eight', '6 your words mark "one eight"', JSON.stringify(d.wrongAt));
  ok(d2.missing.join(' ') === 'hold short of runway two seven' && instr.slice(d2.spans[0][0], d2.spans[0][1]) === 'hold short of runway two seven', '6 a left-out hold short is found and marked', JSON.stringify(d2));
}

// ---- 7. checkride verdict: a critical mistake is unsatisfactory; a clean flight to parking is satisfactory
{
  const R = base({ mode: 'checkride', ended: 'parked', parked: { dist: 2, ok: true, name: 'spot 5', t: 190 }, secured: true, trace: toA1(),
    events: [{ t: 30, kind: 'hold', ok: false, text: 'CROSSED the hold line for runway 18/36 at A1 without a clearance.', rwy: '18/36', twy: 'A1', hx: -38.1, hy: 0, side: 'W' }] });
  const S = score(R);
  ok(S.verdict && S.verdict.pass === false && S.verdict.crit.length === 1, '7 checkride: a hold-line crossing is unsatisfactory', JSON.stringify(S.verdict));
  const R2 = base({ mode: 'checkride', ended: 'parked', parked: { dist: 2, ok: true, name: 'spot 5', t: 190 }, secured: true, trace: toA1(), decisions: [dec('tko-rb', 'ok', 26)] });
  const S2 = score(R2);
  ok(S2.verdict && S2.verdict.pass === true, '7 checkride: a clean record is satisfactory', JSON.stringify(S2.verdict));
  const sec = item(S2, 'secure');
  ok(sec && sec.res === 'ok', '7 securing checklist done counts as right');
  const R3 = base({ mode: 'checkride', ended: null, trace: toA1(), decisions: [dec('tko-rb', 'ok', 26)] });
  ok(score(R3).verdict.pass === false, '7 checkride: not parked at the end is not satisfactory');
}

// ---- 8. the two most useful things to practise: the two weakest results, each with its costliest item
{
  const R = base({ trace: toA1(), decisions: [dec('taxi-rb', 'wrong', 5, { note: 'Wrong runway.' }), dec('tko-rb', 'ok', 26), dec('trf', 'wrong', 90, { note: 'You said traffic in sight.' })],
    events: [{ t: 30, kind: 'hold', ok: false, text: 'CROSSED.', rwy: '18/36', twy: 'A1', hx: -38.1, hy: 0, side: 'W' }] });
  const S = score(R);
  ok(S.practise.length === 2, '8 two things to practise', S.practise.length);
  ok(S.practise.every((p) => p.tip && p.title && p.why), '8 each has a title, a reason and a tip');
  const cats = S.cats.filter((c) => c.pct != null).sort((a, b) => a.pct - b.pct).slice(0, 2).map((c) => c.id).sort().join();
  ok(S.practise.map((p) => p.cat).sort().join() === cats, '8 from the two weakest results', `${S.practise.map((p) => p.cat)} vs ${cats}`);
  ok(S.practise.every((p) => p.mom), '8 each points at a moment on the timeline');
}

// ---- 9. a stop after leaving the runway (facing away from the line) is not a hold-line stop
{
  const tr = [...leg(0, 10, { x: -10, y: 900, hdg: 270, gs: 8, wh: 'A3' }, { x: -45, y: 900, hdg: 270, gs: 0, wh: 'A3' }), ...leg(10.5, 30, { x: -45, y: 900, hdg: 270, gs: 0, wh: 'A3' }, { x: -45, y: 900, hdg: 270, gs: 0, wh: 'A3' })];
  const S = score(base({ trace: tr, holds: [{ rwy: '18/36', twy: 'A3', x: -38.1, y: 900, side: 'W' }] }));
  ok(!item(S, 'stop-'), '9 stopped past the line after the exit: no hold-line stop item');
}

// ---- 10. categories: six results, decisions and flying apart; "Nothing scored" where nothing was scored
{
  const S = score(base({ trace: toA1(), decisions: [dec('tko-rb', 'wrong', 26, { note: 'x' })] }));
  ok(S.cats.length === 6 && CATS.map((c) => c.id).join() === 'pre,gnd,radio,ctl,app,judg', '10 six results in the brief\'s order');
  ok(cat(S, 'radio').pct === 0 && cat(S, 'gnd').pct === 100, '10 a wrong readback costs Radio, not Ground, while the airplane stopped', `${cat(S, 'radio').pct} ${cat(S, 'gnd').pct}`);
  ok(cat(S, 'pre').pct == null && cat(S, 'pre').word === 'Nothing scored', '10 a result with nothing in it says Nothing scored');
}

// ---- 11. pattern items that were right share one moment; one that was not gets its own
{
  const tr = [];
  for (let t = 0; t <= 120; t += 0.5) tr.push(row({ t, x: -900, y: 1200 - t * 30, alt: 2450 + (t > 60 && t < 70 ? 250 : 0), agl: 300, ias: 90, gs: 90, hdg: 180, gnd: 0, wh: 'air', bank: t > 100 ? 25 : 0 }));
  const S = score(base({ trace: tr, parts: [{ t: 0, sec: 'pattern' }] }));
  const pm = S.moments.filter((m) => m.kind === 'air');
  ok(pm.some((m) => m.title === 'The pattern') && pm.length <= 3, '11 the right pattern items share one moment', pm.map((m) => m.title).join('|'));
}

// ---- 12. a go-around high on final (before the 300 ft gate) for an occupied runway: one moment, credited
{
  const tr = [];
  for (let t = 0; t <= 60; t += 0.5) { const climb = t > 20; tr.push(row({ t, x: 0, y: -3000 + t * 33, alt: 1454 + (climb ? 600 + (t - 20) * 8 : 650 - t * 2.5) , agl: climb ? 183 + (t - 20) * 2.5 : 198 - t * 0.75, ias: climb ? 62 : 66, gs: 64, hdg: 0, gnd: 0, wh: 'air', thr: climb ? 1 : 0.3, flaps: climb ? 20 : 30, vs: climb ? 500 : -450 })); }
  const R = base({ trace: tr, parts: [{ t: 0, sec: 'land' }], events: [{ t: 20, kind: 'goaround', text: 'Going around.', byTower: false, occupied: true }], decisions: [dec('occupied', 'ok', 20, { note: 'You saw the Skyhawk stopped on the runway and went around before Tower told you.' })] });
  const S = score(R), g = S.moments.filter((m) => m.items.some((id) => /^(ga-|occupied)/.test(id)));
  ok(g.length === 1 && g[0].title === 'Go-around' && g[0].kind === 'landing' && g[0].items.length === 3, '12 go-around before the gate: one moment with the decision, the flying and the occupied runway', g.map((m) => `${m.title} ${m.items}`).join(' | '));
  ok(S.items.find((i) => i.id === 'ga-dec0').res === 'ok' && /airplane on the runway was right/.test(S.items.find((i) => i.id === 'ga-dec0').note), '12 the go-around decision is credited with its reason');
  const words = g[0].text.split(/(?<=\.)\s+/);
  ok(/^You saw the Skyhawk/.test(g[0].text) && /Full power/.test(g[0].text) && new Set(words).size === words.length && !/airplane on the runway was right/.test(g[0].text), '12 the moment says the decision first, then the flying, nothing twice', g[0].text);
}

console.log(`\n${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
