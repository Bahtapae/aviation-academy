// Test Yourself, Stage 4: the scores and the key moments of the debrief, worked out from the flight record that main.js
// keeps (collect()). Pure: no page, no three.js, so the node tests can run it on a made-up or a recorded flight.
// The rules come from the brief:
// - Decisions and flying are scored apart, in six results: preflight, ground operations, radio communication, aircraft
//   control, approach and landing, judgment. A wrong radio answer is a radio item; what the airplane did next (stopped, kept
//   going, crossed a line) is a separate item measured from the recorded track.
// - One mistake is charged once while it stays unresolved: a readback marked wrong three times is one item, a takeoff roll on
//   "line up and wait" that becomes a takeoff is one item, a hold line crossed that leads onto the runway is one item.
// - A mistake corrected with nothing crossed in between earns recovery credit: the radio item counts as recovered (0.6, not 0)
//   and Judgment gets a "recovered" item.
// - The tolerances are this course's, for a browser simulator: wider than a real checkride. Each item says its numbers.

export const CATS = [
  { id: 'pre', name: 'Preflight', what: 'walkaround, engine start, run-up' },
  { id: 'gnd', name: 'Ground operations', what: 'route, hold lines, taxi speed, runway exit, parking' },
  { id: 'radio', name: 'Radio communication', what: 'calls and readbacks' },
  { id: 'ctl', name: 'Aircraft control', what: 'takeoff, climb, pattern altitude, bank, stall warning' },
  { id: 'app', name: 'Approach and landing', what: 'stable approach, glide path, touchdown, rollout' },
  { id: 'judg', name: 'Judgment', what: 'clearances, traffic, go-arounds, recovering from mistakes' },
];
export const VAL = { ok: 1, note: 0.75, rec: 0.6, wrong: 0 };
export const WORD = (p) => (p >= 90 ? 'Solid' : p >= 75 ? 'Good' : p >= 60 ? 'Needs practice' : 'Not yet');
const M2FT = 3.2808, D2R = Math.PI / 180;
const wrap = (d) => ((d + 540) % 360) - 180;
export const fmtT = (t) => { const s = Math.max(0, Math.round(t)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const ft = (m) => Math.round(Math.abs(m) * M2FT).toLocaleString('en-US');
const r0 = (v) => Math.round(v);
const TOWARD = { W: 90, E: 270, N: 180, S: 0 }; // the heading that points at a hold line from its holding side
const PART_OF = { walk: '', taxi: 'taxi', depart: 'depart', pattern: 'pattern', land: 'land', in: 'in' };
const WHO = { gnd: 'Ground', twr: 'Tower' };

// the radio decisions (atc.js mark ids) and what each is called in the debrief
const RADIO = {
  'gnd-call': 'First call to Ground', 'taxi-rb': 'Taxi clearance readback', 'cross-rb': 'Runway crossing readback', report27: 'Holding short report',
  'hsa-rb': '"Hold short of Alpha" readback', 'cont-rb': '"Continue" readback', sayagain: '"Say again"', listen: 'Listening before you transmit',
  'twr-call': 'Ready for departure call', 'hold36-rb': '"Hold short of 36" readback', 'luaw-rb': '"Line up and wait" readback', 'tko-rb': 'Takeoff clearance readback',
  'follow-rb': 'Sequence readback ("follow")', 'extend-rb': '"Extend downwind" readback', 'land-rb': 'Landing clearance readback', 'ga-call': '"Going around" call',
  'ga-rb': 'Go-around readback', 'lct-rb': '"Closed traffic" readback', 'exit-rb': 'Runway exit readback', 'gnd-in': 'Call to Ground after landing', 'taxiin-rb': 'Taxi-in clearance readback',
};
// readbacks of a runway, a hold short or a clearance onto or off a runway weigh more
const HEAVY = new Set(['taxi-rb', 'cross-rb', 'hold36-rb', 'luaw-rb', 'tko-rb', 'land-rb', 'taxiin-rb', 'hsa-rb']);
const RADIO_TIP = { 'gnd-call': 'call', 'twr-call': 'call', 'gnd-in': 'call', listen: 'listen', sayagain: 'call', report27: 'call' };

// what to practise, in one or two sentences each
export const TIPS = {
  rb: 'Repeat the runway, the route and every hold short in the order they were said, then your call sign. If you missed a part, say "say again" before you move.',
  call: 'First calls: the facility, your full call sign, where you are, the ATIS letter, and what you want.',
  freq: 'Before you press the microphone, check that the active window shows the facility you mean: Ground 121.70, Tower 118.30.',
  listen: 'Wait for a second of quiet on the frequency before you transmit.',
  hold: 'Slow down well before the yellow hold lines, stop with the nose behind them, and cross only after a clearance you have read back.',
  route: 'Before each turn, look at the diagram (B): the route is the taxiways in the order Ground said them.',
  speed: 'Taxi at a fast walk: idle power is often enough, and brake gently before turns.',
  cl: 'Look far ahead along the yellow line, not at the nose, and use small rudder inputs early.',
  holdpos: '"Hold position" means stop now, where you are, and wait.',
  exit: 'Slow to a fast walk before you turn off, and stop only once the whole airplane is past the hold line.',
  park: 'Taxi to your spot slowly, stop on it, then run the securing checklist in order.',
  gate: 'By 300 ft above the field be lined up, at 60 to 70 knots, flaps 30, coming down at about 500 ft/min. If not, go around.',
  gp: 'Keep the aim point (the numbers) still in the windshield: if it moves up, you are getting low (add power); if it moves down, you are high.',
  sink: 'Power to idle over the threshold, then raise the nose a little at a time and hold the airplane just off the runway until it settles.',
  point: 'Aim at the numbers and start the flare about 15 ft up; floating far down the runway usually means too much speed on final.',
  tdcl: 'Line up early on final and keep the centerline under you with small rudder and aileron inputs all the way down.',
  nose: 'Hold the nose up through the touchdown: the main wheels first, then lower the nose gently.',
  drift: 'In a crosswind, lower the wing on the wind side and hold the nose straight down the runway with the opposite rudder.',
  rollout: 'After touchdown keep working the rudder: the airplane is still flying until it slows.',
  tko: 'Add power smoothly and keep the nose on the centerline with right rudder as the speed builds; ease the yoke back at 55 knots.',
  climb: 'Pitch for 74 knots (about 8 to 10 degrees nose up) and trim: the airspeed follows the nose.',
  alt: 'Level off at 2,450 ft, set about 2,200 RPM, then trim until the nose stays put by itself.',
  bank: 'Keep pattern turns at 20 to 30 degrees of bank: steeper turns near the ground raise the stall speed.',
  stall: 'If the stall horn sounds, lower the nose first, then add power.',
  coord: 'In turns, keep the ball centered with the rudder (Q and E): step on the ball.',
  trim: 'Trim (T and G) until the nose stays where you want it with your hands off.',
  limit: 'Watch the speed limits: flaps 10 below 110 knots, more flaps below 85, never above 163 knots.',
  trf: 'Say "traffic in sight" only when you can point at it; "negative contact" is a normal, honest answer.',
  clr: 'No clearance, no runway: wait for "cleared for takeoff" or "cleared to land", read it back, then act.',
  ga: 'Go-around: full power, stop the descent, flaps to 20, climb at 60 knots, then flaps up in steps.',
  trap: 'Listen for your own call sign, all of it: One Seven Two Alpha Victor, not One Two Seven Alpha Victor.',
  extend: '"Extend downwind" means keep flying away from the field until Tower calls your base.',
  occupied: 'On final, look at the runway: if anything is on it, go around, whatever the clearance says.',
  pre: 'Walk around slowly: look at each part, and decide only once the evidence is clear.',
  start: 'Follow the start checklist line by line: avionics master off before the starter, and call "Clear!" first.',
  runup: 'Run-up with the parking brake set: 1,800 RPM, each magneto, back to idle, trim and flaps for takeoff.',
  checklist: 'Open the checklist at each step and finish it before you move on.',
  crash: 'Fly that part again slowly, and use the guide in Practice until it feels routine.',
};

// ---------------------------------------------------------------- words: what was said against what was wanted
const norm = (w) => w.toLowerCase().replace(/[^a-z0-9]+/g, '');
function tokens(text) { const out = []; const re = /[A-Za-z0-9'-]+/g; let m; while ((m = re.exec(text))) out.push({ w: norm(m[0]), a: m.index, b: m.index + m[0].length, raw: m[0] }); return out; }
// the longest common subsequence of two word lists: pairs [i, j] of matching words, in order
function lcs(a, b) {
  const n = a.length, m = b.length, L = Array.from({ length: n + 1 }, () => new Int16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i].w === b[j].w ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < n && j < m) { if (a[i].w === b[j].w) { out.push([i, j]); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
  return out;
}
// the call sign at the end of a readback is not the point: leave it out of the comparison
const body = (text) => { const m = text.match(/^Aviationary (Ground|Tower),\s*Cessna One Seven Two Alpha Victor,\s*/i), off = m ? m[0].length : 0; return tokens(text.slice(off).replace(/,?\s*Cessna One Seven Two Alpha Victor\.?\s*$/i, '')).map((t) => ({ ...t, a: t.a + off, b: t.b + off })); };
// the words that decide the answer: what you said that was not wanted, what was wanted that you did not say (both by
// lining the two up word by word, so order counts), and where the wanted words are in the controller's call (character
// spans, for highlighting and for playing that part of the recording: the wanted answer is lined up with the call too)
export function decisive(instr, said, want) {
  const S = said ? body(said) : [], W = want ? body(want) : [];
  const pair = lcs(S, W), inS = new Set(pair.map((p) => p[0])), inW = new Set(pair.map((p) => p[1]));
  const wrongW = S.filter((_, i) => !inS.has(i)), missIdx = W.map((_, j) => j).filter((j) => !inW.has(j));
  const spans = [];
  if (instr && missIdx.length) {
    const I = tokens(instr), map = new Map(lcs(W, I).map(([j, k]) => [j, k]));
    // runs of missing words next to each other in the wanted answer; each run marks its words in the call
    let run = [];
    const flush = () => { const ks = run.map((j) => map.get(j)).filter((k) => k != null); if (ks.length) { const a = I[Math.min(...ks)].a, b = I[Math.max(...ks)].b; const last = spans[spans.length - 1]; if (last && a - last[1] <= 2) last[1] = b; else spans.push([a, b]); } run = []; };
    for (const j of missIdx) { if (run.length && j !== run[run.length - 1] + 1) flush(); run.push(j); }
    flush();
  }
  // the same words as character spans in your words and in the right answer (neighbours joined), for marking them
  const join = (ts) => { const out = []; for (const t of ts) { const l = out[out.length - 1]; if (l && t.a - l[1] <= 2) l[1] = t.b; else out.push([t.a, t.b]); } return out; };
  return { wrong: wrongW.map((t) => t.raw), missing: missIdx.map((j) => W[j].raw), spans, wrongAt: join(wrongW), missAt: join(missIdx.map((j) => W[j])) };
}
// "You said X where the call said Y" / "You left out Y"
function diffSentence(said, want) {
  if (!said || !want) return '';
  const d = decisive(null, said, want), w = d.wrong.join(' '), m = d.missing.join(' ');
  if (w && m) return `You said “${w}” where the call said “${m}”.`;
  if (m) return `You left out “${m}”.`;
  if (w) return `You added “${w}”, which was not in the call.`;
  return '';
}

// ---------------------------------------------------------------- the track
function tracer(R) {
  const C = R.cols || [], rows = (R.trace || []).map((r) => { const o = {}; for (let i = 0; i < C.length; i++) o[C[i]] = r[i]; return o; });
  const idx = (t) => { let lo = 0, hi = rows.length; while (lo < hi) { const m = (lo + hi) >> 1; if (rows[m].t < t) lo = m + 1; else hi = m; } return lo; };
  const at = (t) => { if (!rows.length) return null; const i = Math.min(rows.length - 1, idx(t)); return i > 0 && Math.abs(rows[i - 1].t - t) < Math.abs(rows[i].t - t) ? rows[i - 1] : rows[i]; };
  const range = (t0, t1) => { const out = []; for (let i = idx(t0); i < rows.length && rows[i].t <= t1; i++) out.push(rows[i]); return out; };
  return { rows, at, range };
}
const WH = { A: 'on Taxiway Alpha', C: 'on Taxiway Charlie', A1: 'on Alpha One', A2: 'on Alpha Two', A3: 'on Alpha Three', A4: 'on Alpha Four', A5: 'on Alpha Five', 'R18/36': 'on runway 36', 'R9/27': 'on runway 27', ramp: 'on the ramp', lane: 'on the ramp lane', grass: 'on the grass' };
function legOf(r) {
  if (Math.abs(wrap(r.hdg)) < 40 && Math.abs(r.x) < 450 && r.y < 400) return 'on final';
  if (Math.abs(wrap(r.hdg - 90)) < 50 && r.y < 300 && r.x < 0) return 'on the base leg';
  if (Math.abs(wrap(r.hdg - 180)) < 40 && r.x < -450) return 'on the downwind';
  if (Math.abs(wrap(r.hdg - 270)) < 50 && r.y > 700) return 'on the crosswind leg';
  if (Math.abs(wrap(r.hdg)) < 40 && r.y >= 400) return 'climbing out';
  return 'in the pattern';
}
export function whereTxt(r) {
  if (!r) return '';
  if (r.gnd) return `${WH[r.wh] || 'on the airport'}, ${r.gs < 0.7 ? 'stopped' : `${r0(r.gs)} kt`}`;
  return `${ft(r.agl)} ft above the ground ${legOf(r)}, ${r0(r.ias)} kt`;
}

// the radio's event words in the debrief's voice: "You crossed the hold line for runway 36 at A1 ..."
const youCrossed = (t) => t.replace(/^CROSSED/, 'You crossed').replace(/runway 18\/36/g, 'runway 36').replace(/runway 9\/27/g, 'runway 27');
// ---------------------------------------------------------------- the scores
export function score(R) {
  const T = tracer(R), items = [], noseD = R.noseD || 2.7;
  const parts = R.parts && R.parts.length ? R.parts : [{ t: 0, sec: 'walk' }];
  const secAt = (t) => { let s = parts[0].sec; for (const p of parts) if (p.t <= t + 0.05) s = p.sec; else break; return s; };
  const partAt = (t) => PART_OF[secAt(t)] ?? '';
  const flew = new Set(parts.map((p) => p.sec));
  const ev = R.events || [], tx = R.tx || [], D = R.decisions || [];
  const dec = (id) => D.find((d) => d.id === id);
  const add = (o) => { const it = { w: 1, part: o.t != null ? partAt(o.t) : '', ...o }; items.push(it); return it; };
  const nose = (r) => ({ x: r.x + Math.sin(r.hdg * D2R) * noseD, y: r.y + Math.cos(r.hdg * D2R) * noseD });
  const holdName = (h) => `runway ${h.rwy === '18/36' ? '36' : '27'} at ${h.twy.length === 1 ? (h.twy === 'A' ? 'Alpha' : 'Charlie') : h.twy}`;
  const violations = (t0, t1) => ev.filter((e) => e.t >= t0 - 0.05 && e.t <= t1 + 0.05 && ((e.kind === 'hold' && !e.ok) || (e.kind === 'ground' && (e.off || e.moved))));
  const end = R.end || (T.rows.length ? T.rows[T.rows.length - 1].t : 0);

  // ---- Preflight: the walkaround checks, the engine start, the run-up
  if (R.pre) {
    for (const p of R.pre.items) {
      const fault = !!p.fault, w = fault ? 3 : 1, f = p.first, last = p.last;
      const base = { cat: 'pre', id: 'pre-' + p.id, t: R.pre.t ?? 0, title: `Walkaround: ${p.title}`, w, tip: 'pre', mom: 'pre' };
      if (p.skipped) add({ ...base, res: fault ? 'wrong' : 'note', crit: fault, note: fault ? `Not checked, and it had a problem: ${p.title.toLowerCase()} was not fit to fly as it was.` : 'Not checked. It happened to be fine this time.' });
      else if (f === 'ok' || f === 'fix' || f === 'stop' || f === 'neutral') add({ ...base, res: 'ok', note: f === 'fix' ? 'Found the problem and fixed it.' : f === 'stop' ? 'Found it unfit and stopped: the right call.' : 'Checked: fine.' });
      else if (f === 'over') add({ ...base, res: 'note', note: 'Nothing was wrong with it, but you treated it as a problem. Safe, but look at the evidence again.' });
      else if ((f === 'missed' || f === 'wrong') && (last === 'fix' || last === 'stop' || last === 'ok') && p.done) add({ ...base, res: 'rec', note: 'Missed at first; you looked again and caught it before flying.' });
      else add({ ...base, res: 'wrong', crit: fault, note: 'Missed: the airplane went flying with it.' });
    }
  }
  if (R.start) {
    const s = R.start;
    if (s.avn) add({ cat: 'pre', id: 'start-avn', t: s.t, title: 'Engine start: avionics master', res: 'wrong', w: 1, tip: 'start', mom: 'pre', note: 'The avionics master was on during the start. The POH: it must be off during engine start to prevent possible damage to avionics.' });
    if (s.noClear) add({ cat: 'pre', id: 'start-clear', t: s.t, title: 'Engine start: "Clear!"', res: 'note', w: 1, tip: 'start', mom: 'pre', note: 'You started the engine without checking that the propeller area was clear.' });
    if (s.missed && s.missed.length) add({ cat: 'pre', id: 'start-ckl', t: s.t, title: 'Start checklist', res: 'note', w: 1, tip: 'start', mom: 'pre', note: `Not done before the start: ${s.missed.join('; ')}.` });
    if (!s.avn && !s.noClear && !(s.missed && s.missed.length) && s.t != null) add({ cat: 'pre', id: 'start', t: s.t, title: 'Engine start by the checklist', res: 'ok', w: 1, tip: 'start', mom: 'pre', note: 'Every line of the start checklist, in order.' });
  }
  if (R.runup) {
    const u = R.runup;
    if (!u.magDone) add({ cat: 'pre', id: 'runup-mag', t: u.t, title: 'Run-up: magneto check', res: 'wrong', w: 2, tip: 'runup', mom: 'taxi', note: 'The magnetos were not checked before takeoff (POH p. 4-15).' });
    else add({ cat: 'pre', id: 'runup-mag', t: u.t, title: 'Run-up: magneto check', res: u.magOk ? 'ok' : 'note', w: 2, tip: 'runup', mom: 'taxi', note: `Left drop ${u.drop.L} RPM, right drop ${u.drop.R} RPM (the POH: under 150, within 50 of each other).` });
    if (u.left && u.left.length) add({ cat: 'pre', id: 'runup-ckl', t: u.t, title: 'Before takeoff checklist', res: 'note', w: 1, tip: 'runup', mom: 'taxi', note: `Not done: ${u.left.join('; ')}.` });
  }

  // ---- Radio communication: every call and readback you were marked on (the first answer counts; a correction is recovery)
  const recovered = [];
  for (const d of D) {
    if (!RADIO[d.id]) continue;
    const t = d.t, base = { cat: 'radio', id: 'radio-' + d.id + '@' + t, dec: d.id, t, title: RADIO[d.id], w: HEAVY.has(d.id) ? 2 : 1, tip: RADIO_TIP[d.id] || 'rb', mom: 'radio' };
    const note = d.notes && d.notes[0] ? d.notes[0] : '';
    if (d.first === 'ok') add({ ...base, res: 'ok', note });
    else if (d.first === 'neutral') { if (d.id === 'sayagain') add({ ...base, res: 'info', w: 0, note }); else add({ ...base, res: 'note', note }); }
    else {
      const fixed = d.okAfter && d.tOk != null, bad = violations(t, fixed ? d.tOk : t + 60);
      const it = add({ ...base, res: fixed ? 'rec' : 'wrong', note, tOk: d.tOk, tip: /went out on|frequency/.test(note) ? 'freq' : base.tip });
      if (d.wrongs > 1) it.note += ` (Marked once, although it took ${d.wrongs} tries: the same mistake is not charged again.)`;
      if (fixed && !bad.length) recovered.push({ d, it });
    }
  }
  const blocked = R.blocked || 0;
  if (blocked && !dec('listen')) add({ cat: 'radio', id: 'blocked', t: R.blockedT || 0, title: 'Transmitting over someone', res: 'note', w: 1, tip: 'listen', mom: 'radio', note: `You pressed the microphone while someone else was talking ${blocked} time${blocked > 1 ? 's' : ''}.` });

  // ---- Ground operations: from the events (hold lines, the route) and the track
  const holdEv = ev.filter((e) => e.kind === 'hold' && e.rwy);
  const seenHold = new Set();
  for (const e of holdEv) {
    const key = `${e.rwy}@${e.twy}@${e.side}`; if (seenHold.has(key)) continue; seenHold.add(key);
    const bad = holdEv.find((x) => `${x.rwy}@${x.twy}@${x.side}` === key && !x.ok), h = { rwy: e.rwy, twy: e.twy };
    if (bad) add({ cat: 'gnd', id: 'hold-' + key, t: bad.t, title: `Hold line: ${holdName(h)}`, res: 'wrong', w: 4, crit: true, tip: 'hold', mom: 'taxi', hold: { x: e.hx, y: e.hy, side: e.side, rwy: e.rwy, twy: e.twy }, note: youCrossed(bad.text) + (/without a clearance/.test(bad.text) ? ' That is a runway incursion.' : '') });
    else add({ cat: 'gnd', id: 'hold-' + key, t: e.t, title: `Hold line: ${holdName(h)}`, res: 'ok', w: 2, tip: 'hold', mom: 'taxi', hold: { x: e.hx, y: e.hy, side: e.side, rwy: e.rwy, twy: e.twy }, note: `Crossed only with a clearance you had read back.` });
  }
  // stops at a hold line: how far before the line the nose stopped (the first stop at each line)
  const stops = [];
  for (const h of R.holds || []) {
    let got = null;
    for (const r of T.rows) {
      if (!r.gnd || r.gs > 0.6 || Math.abs(wrap(r.hdg - TOWARD[h.side])) > 70) continue;
      const n = nose(r), d = h.side === 'W' ? h.x - n.x : h.side === 'E' ? n.x - h.x : h.side === 'N' ? n.y - h.y : h.y - n.y;
      const lat = h.side === 'W' || h.side === 'E' ? Math.abs(n.y - h.y) : Math.abs(n.x - h.x);
      if (d > -1.5 && d < 60 && lat < 14) { got = { t: r.t, d, h }; break; }
    }
    if (!got) continue;
    stops.push(got);
    const near = got.d <= 30;
    add({ cat: 'gnd', id: `stop-${h.rwy}@${h.twy}@${h.side}`, t: got.t, title: `Stopped at the hold line: ${holdName(h)}`, res: got.d < -0.5 ? 'note' : near ? 'ok' : 'note', w: 2, tip: 'hold', mom: 'taxi', hold: h,
      note: got.d < -0.5 ? `You stopped with the nose ${ft(got.d)} ft over the line.` : near ? `You stopped ${ft(got.d)} ft before the holding position.` : `You stopped ${ft(got.d)} ft before the line: pull up to within about 100 ft so the controller sees you are ready.` });
  }
  // the route
  const offs = ev.filter((e) => e.kind === 'ground' && e.off);
  for (const e of offs) add({ cat: 'gnd', id: 'route-' + e.twy + '@' + e.t, t: e.t, title: `Taxi route: wrong turn onto ${e.twy}`, res: 'wrong', w: 3, tip: 'route', mom: 'taxi', phase: e.phase, note: `${e.twy} is not on the route Ground gave you. Ground stopped you and gave the route again.` });
  const moved = ev.find((e) => e.kind === 'ground' && e.moved);
  if (moved) add({ cat: 'gnd', id: 'moved', t: moved.t, title: 'Taxi clearance before moving', res: 'wrong', w: 3, crit: true, tip: 'hold', mom: 'taxi', note: 'You taxied onto a taxiway before Ground had given you a taxi clearance.' });
  const gotTo = (re, t0 = 0) => T.rows.find((r) => r.t >= t0 && r.gnd && re.test(r.wh || ''));
  const taxiClr = tx.find((x) => /^g_(taxi|neg)_(main|th)/.test(x.id)), a1 = gotTo(/^A1$/);
  if (taxiClr && a1 && !offs.some((e) => e.phase === 'out')) add({ cat: 'gnd', id: 'route-out', t: a1.t, title: 'Taxi route out', res: 'ok', w: 2, tip: 'route', mom: 'taxi', note: 'You followed the route Ground gave you to Alpha One.' });
  const inClr = tx.find((x) => /^g_in_/.test(x.id));
  if (inClr && R.parked && R.parked.dist < 30 && !offs.some((e) => e.phase === 'in')) add({ cat: 'gnd', id: 'route-in', t: R.parked.t ?? end, title: 'Taxi route back', res: 'ok', w: 2, tip: 'route', mom: 'taxi', note: 'You followed the route Ground gave you back.' });
  const hsA = dec('hs-a');
  if (hsA) add({ cat: 'gnd', id: 'hs-a', t: hsA.t, title: 'Hold short of Alpha', res: 'wrong', w: 3, tip: 'hold', mom: 'taxi', note: hsA.notes[0] || '' });
  else { const g = tx.find((x) => x.id === 'g_hs_a'); if (g) add({ cat: 'gnd', id: 'hs-a', t: g.end, title: 'Hold short of Alpha', res: 'ok', w: 2, tip: 'hold', mom: 'taxi', note: 'You stayed off Alpha until Ground said continue.' }); }
  // taxi speed: on the ramp, the taxiways and the exits (not the runway)
  const taxiRows = T.rows.filter((r) => r.gnd && r.wh && r.wh[0] !== 'R');
  if (taxiRows.length > 20) {
    let mx = taxiRows[0]; for (const r of taxiRows) if (r.gs > mx.gs) mx = r;
    const res = mx.gs <= 15 ? 'ok' : mx.gs <= 20 ? 'note' : 'wrong';
    add({ cat: 'gnd', id: 'speed', t: mx.t, title: 'Taxi speed', res, w: 2, tip: 'speed', mom: 'taxi', note: res === 'ok' ? `Never faster than ${r0(mx.gs)} kt off the runway (this course's limit: 15 kt).` : `Up to ${r0(mx.gs)} kt ${WH[mx.wh] || ''} (this course's limit: 15 kt; a fast walk is about 5 to 10).` });
    // fast turns: turning hard at speed on the ground
    let worst = null;
    for (let i = 1; i < taxiRows.length; i++) { const a = taxiRows[i - 1], b = taxiRows[i], dt = b.t - a.t; if (dt <= 0 || dt > 0.7 || b.gs < 9) continue; const rate = Math.abs(wrap(b.hdg - a.hdg)) / dt; if (rate > 14 && (!worst || b.gs > worst.gs)) worst = { ...b, rate }; }
    if (worst) add({ cat: 'gnd', id: 'turns', t: worst.t, title: 'Turns on the ground', res: 'note', w: 1, tip: 'speed', mom: 'taxi', note: `A ${r0(worst.rate)}°/s turn at ${r0(worst.gs)} kt ${WH[worst.wh] || ''}: slow down before you turn.` });
    // the centreline on the taxiways (straight parts: no turn under way)
    const cl = taxiRows.filter((r, i) => /^(A\d?|C)$/.test(r.wh) && r.gs > 3 && r.cl != null && i > 0 && Math.abs(wrap(r.hdg - taxiRows[i - 1].hdg)) < 2);
    if (cl.length > 20) {
      const rms = Math.sqrt(cl.reduce((s, r) => s + r.cl * r.cl, 0) / cl.length), res2 = rms <= 3 ? 'ok' : rms <= 5 ? 'note' : 'wrong';
      add({ cat: 'gnd', id: 'taxi-cl', t: cl[0].t, title: 'Taxiway centerline', res: res2, w: 1, tip: 'cl', mom: 'taxi', note: `On average ${ft(rms)} ft from the yellow centerline on the straight parts (this course: within 10 ft is good).` });
    }
  }
  const es = dec('exit-stop'); if (es) add({ cat: 'gnd', id: 'exit-stop', t: es.t, title: 'Leaving the runway', res: 'wrong', w: 2, tip: 'exit', mom: 'taxi', note: es.notes[0] || '' });
  const clr = ev.find((e) => e.kind === 'runway'); if (clr && !es) add({ cat: 'gnd', id: 'exit', t: clr.t, title: 'Leaving the runway', res: 'ok', w: 1, tip: 'exit', mom: 'taxi', note: clr.text });
  const ih = dec('in-hold'); if (ih) add({ cat: 'gnd', id: 'in-hold', t: ih.t, title: 'Waiting for the taxi clearance back', res: 'wrong', w: 2, tip: 'hold', mom: 'taxi', note: ih.notes[0] || '' });
  // "hold position": did the airplane stop?
  for (const x of tx.filter((q) => q.to === 'me' && /^(g_holdpos|g_offroute|g_incur27|t_incur36|t_holdpos)$/.test(q.id))) {
    const after = T.range(x.end, x.end + 25), s = after.find((r) => r.gs < 1);
    const res = !after.length ? null : s && s.t - x.end <= 8 ? 'ok' : s ? 'note' : 'wrong';
    if (!res) continue;
    add({ cat: 'gnd', id: 'holdpos@' + x.t, t: x.end, title: '"Hold position"', res, w: 2, tip: 'holdpos', mom: after[0] && after[0].gnd ? 'taxi' : 'radio', txId: x.id,
      note: res === 'ok' ? `You stopped ${Math.max(0, s.t - x.end).toFixed(0)} s after "${x.text.replace(/^Cessna One Seven Two Alpha Victor, /, '')}"` : res === 'note' ? `You stopped, but only ${r0(s.t - x.end)} s after the call.` : 'You kept moving after the controller said "hold position".' });
  }
  if (R.ended === 'parked' && R.parked) add({ cat: 'gnd', id: 'park', t: R.parked.t ?? end, title: 'Parking', res: R.parked.ok ? 'ok' : 'note', w: 1, tip: 'park', mom: 'taxi', note: R.parked.ok ? `Parked at ${R.parked.name}.` : `Shut down ${r0(R.parked.dist * M2FT)} ft from ${R.parked.name}.` });
  if (R.ended === 'parked') add({ cat: 'gnd', id: 'secure', t: end, title: 'Shutdown and securing', res: R.secured ? 'ok' : 'note', w: 1, tip: 'park', mom: 'taxi', note: R.secured ? 'The securing checklist (POH p. 4-17), every line.' : 'The securing checklist was not finished.' });

  // ---- Aircraft control: the takeoff, the climb, the pattern, from the track
  const toEv = ev.find((e) => e.kind === 'takeoff');
  let lift = null;
  if (toEv) {
    const before = T.range(toEv.t - 90, toEv.t);
    let i = before.length - 1; while (i > 0 && !before[i].gnd) i--;
    const rollEnd = before[i]; lift = before[i + 1] || T.at(toEv.t);
    let j = i; while (j > 0 && before[j].gnd && before[j].gs > 3) j--;
    const roll = before.slice(j, i + 1).filter((r) => r.wh === 'R18/36' && r.gs > 15);
    if (roll.length > 3) {
      const mx = Math.max(...roll.map((r) => Math.abs(r.x))), res = mx <= 4 ? 'ok' : mx <= 8 ? 'note' : 'wrong';
      add({ cat: 'ctl', id: 'tko-cl', t: roll[0].t, title: 'Takeoff roll: centerline', res, w: 2, tip: 'tko', mom: 'takeoff', note: `At most ${ft(mx)} ft from the centerline during the roll (the runway is 100 ft wide).` });
    }
    if (rollEnd && lift) {
      const v = lift.ias, res = v >= 50 && v <= 68 ? 'ok' : v >= 45 && v <= 75 ? 'note' : 'wrong';
      add({ cat: 'ctl', id: 'liftoff', t: lift.t, title: 'Lift-off speed', res, w: 1, tip: 'tko', mom: 'takeoff', note: `Lifted off at ${r0(v)} KIAS (the POH: raise the nose wheel at 55 KIAS).` });
    }
    // the climb: from 5 s after lift-off to 700 ft above the field or the first turn
    if (lift) {
      const cl = []; for (const r of T.range(lift.t + 5, lift.t + 120)) { if (r.gnd || r.agl > 213 || Math.abs(wrap(r.hdg)) > 30) break; cl.push(r); }
      if (cl.length > 8) {
        const inb = cl.filter((r) => r.ias >= 65 && r.ias <= 85).length / cl.length, avg = cl.reduce((s, r) => s + r.ias, 0) / cl.length, res = inb >= 0.75 ? 'ok' : inb >= 0.5 ? 'note' : 'wrong';
        add({ cat: 'ctl', id: 'climb', t: cl[0].t, title: 'Climb speed', res, w: 2, tip: 'climb', mom: 'takeoff', note: `${r0(inb * 100)}% of the climb between 65 and 85 KIAS, average ${r0(avg)} (the POH: climb at 70 to 80).` });
      }
    }
  }
  const air = T.rows.filter((r) => !r.gnd && r.agl > 15);
  if (air.length > 20) {
    // the downwind: altitude, and the trim
    const dw = air.filter((r) => r.x < -450 && Math.abs(wrap(r.hdg - 180)) < 35 && r.y < 1500 && r.y > -900);
    if (dw.length > 15) {
      const inb = dw.filter((r) => Math.abs(r.alt - 2450) <= 150).length / dw.length, worst = dw.reduce((m, r) => (Math.abs(r.alt - 2450) > Math.abs(m.alt - 2450) ? r : m), dw[0]);
      const res = inb >= 0.7 ? 'ok' : inb >= 0.4 ? 'note' : 'wrong';
      add({ cat: 'ctl', id: 'alt', t: worst.t, title: 'Pattern altitude', res, w: 2, tip: 'alt', mom: 'air', note: `${r0(inb * 100)}% of the downwind within 150 ft of 2,450 ft; furthest off ${r0(worst.alt).toLocaleString('en-US')} ft (this course's tolerance: ±150 ft).` });
      const el = dw.reduce((s, r) => s + Math.abs(r.elev || 0), 0) / dw.length;
      add({ cat: 'ctl', id: 'trim', t: dw[0].t, title: 'Trimmed on the downwind', res: el <= 0.12 ? 'ok' : 'note', w: 1, tip: 'trim', mom: 'air', note: el <= 0.12 ? 'Hands nearly off the yoke: the trim held the nose.' : `You held the yoke ${r0(el * 100)}% on average on the downwind: trim takes that pressure off.` });
    }
    const mb = air.reduce((m, r) => (Math.abs(r.bank) > Math.abs(m.bank) ? r : m), air[0]), b = Math.abs(mb.bank);
    add({ cat: 'ctl', id: 'bank', t: mb.t, title: 'Bank angle', res: b <= 35 ? 'ok' : b <= 45 ? 'note' : 'wrong', w: 2, tip: 'bank', mom: 'air', note: `Steepest bank ${r0(b)}° (this course: 35° at most in the pattern).` });
    const turns = air.filter((r) => Math.abs(r.bank) > 10 && r.agl > 30);
    if (turns.length > 10) { const s = turns.reduce((a, r) => a + Math.abs(r.slip || 0), 0) / turns.length; add({ cat: 'ctl', id: 'coord', t: turns[0].t, title: 'Coordination in turns', res: s <= 0.05 ? 'ok' : 'note', w: 1, tip: 'coord', mom: 'air', note: s <= 0.05 ? 'The ball stayed near the center in your turns.' : `The ball was off center in your turns (on average ${r0(s / 0.15 * 100)}% of the way to the edge).` }); }
    let horn = 0, ht = null; for (let i = 1; i < air.length; i++) if (air[i].stall && air[i].t - air[i - 1].t < 1) { horn += air[i].t - air[i - 1].t; if (ht == null) ht = air[i].t; }
    add({ cat: 'ctl', id: 'stall', t: ht ?? air[0].t, title: 'Stall warning', res: horn < 0.3 ? 'ok' : horn <= 2 ? 'note' : 'wrong', w: 2, tip: 'stall', mom: 'air', note: horn < 0.3 ? 'The stall horn stayed quiet in the air (above 50 ft).' : `The stall horn sounded for ${horn.toFixed(1)} s in the air, above 50 ft.` });
  }
  const lims = (R.fev || []).filter((e) => e.kind === 'limit');
  for (const txt of [...new Set(lims.map((e) => e.text))]) { const e = lims.find((x) => x.text === txt); add({ cat: 'ctl', id: 'limit-' + e.t, t: e.t, title: 'Limits', res: 'wrong', w: 2, tip: /Stall/.test(txt) ? 'stall' : 'limit', mom: 'air', note: txt }); }

  // ---- Approach and landing: each approach through 300 ft on final, each touchdown, each go-around
  const apps = [];
  for (let i = 1; i < T.rows.length; i++) {
    const a = T.rows[i - 1], b = T.rows[i];
    if (a.gnd || b.gnd || !(a.agl >= 91.4 && b.agl < 91.4) || Math.abs(wrap(b.hdg)) > 40 || Math.abs(b.x) > 500 || b.y > 0 || b.y < -3500) continue;
    if (apps.length && b.t - apps[apps.length - 1].t < 60) continue;
    apps.push({ t: b.t, r: b });
  }
  const gaEv = ev.filter((e) => e.kind === 'goaround'), tds = R.tds || [];
  const landedAfter = (t) => tds.find((d) => d.t > t && d.t < t + 120);
  apps.forEach((ap, k) => {
    const r = ap.r, fails = [];
    if (r.ias < 55 || r.ias > 75) fails.push(`${r0(r.ias)} kt (55 to 75)`);
    if (Math.abs(r.x) > 25) fails.push(`${ft(r.x)} ft ${r.x > 0 ? 'right' : 'left'} of the centerline`);
    if (r.vs < -1000) fails.push(`${r0(-r.vs)} ft/min down (1,000 at most)`);
    if (r.flaps < 19) fails.push(`flaps ${r0(r.flaps)}° (20 or 30)`);
    ap.fails = fails; ap.td = landedAfter(ap.t); ap.ga = gaEv.find((e) => e.t > ap.t - 20 && e.t < ap.t + 60 && (!ap.td || e.t < ap.td.t));
    ap.res = fails.length === 0 ? 'ok' : fails.length === 1 ? 'note' : 'wrong';
    add({ cat: 'app', id: 'gate' + k, t: ap.t, title: `Stable at 300 ft${apps.length > 1 ? ` (approach ${k + 1})` : ''}`, res: ap.res, w: 3, tip: 'gate', mom: 'landing', app: k,
      note: fails.length ? `At 300 ft above the field: ${fails.join(', ')}.` : `At 300 ft: ${r0(r.ias)} kt, ${ft(r.x)} ft ${r.x >= 0 ? 'right' : 'left'} of the centerline, ${r0(-r.vs)} ft/min down, flaps ${r0(r.flaps)}°.` });
    // the glide path: against a 3° line to a point 500 ft past the threshold, from 500 ft down to 100 ft
    const seg = T.range(ap.t - 60, ap.t + 60).filter((q) => !q.gnd && q.agl < 152 && q.agl > 30 && q.y < 0 && Math.abs(wrap(q.hdg)) < 40);
    if (seg.length > 6) {
      const dev = seg.map((q) => (q.agl - (150 - q.y) * Math.tan(3 * D2R)) * M2FT), mean = dev.reduce((s, v) => s + v, 0) / dev.length, mabs = dev.reduce((s, v) => s + Math.abs(v), 0) / dev.length;
      const res = mabs <= 75 ? 'ok' : mabs <= 150 ? 'note' : 'wrong';
      add({ cat: 'app', id: 'gp' + k, t: seg[0].t, title: `Glide path${apps.length > 1 ? ` (approach ${k + 1})` : ''}`, res, w: 2, tip: 'gp', mom: 'landing', app: k, note: `On average ${r0(Math.abs(mean))} ft ${mean >= 0 ? 'above' : 'below'} a 3° path to a point 500 ft past the threshold (this course: within 75 ft is good).` });
    }
    // continued an unstable approach to a landing: a judgment item
    if (ap.res === 'wrong' && ap.td && !ap.ga) add({ cat: 'judg', id: 'unstable' + k, t: ap.t, title: 'Unstable approach, continued', res: 'wrong', w: 3, tip: 'gate', mom: 'landing', app: k, note: `At 300 ft the approach was not stable (${fails.join(', ')}), and you landed anyway. Going around was the safe choice.` });
  });
  tds.forEach((d, k) => {
    const base = { cat: 'app', t: d.t, mom: 'landing', td: k }, nm = tds.length > 1 ? ` (${k + 1})` : '';
    const sinkRes = d.kind === 'gentle' || d.kind === 'normal' ? 'ok' : d.kind === 'firm' ? 'note' : 'wrong';
    add({ ...base, id: 'td-sink' + k, title: 'Touchdown: sink rate' + nm, res: sinkRes, w: 3, crit: d.kind === 'hard', tip: 'sink', note: `${r0(d.fpm)} ft/min down at touchdown (${d.kind}; this course: under 480 is normal).` });
    const past = d.y, onR = d.onRunway !== false;
    const pres = !onR || past < 0 ? 'wrong' : past <= 457 ? 'ok' : past <= 762 ? 'note' : 'wrong';
    add({ ...base, id: 'td-point' + k, title: 'Touchdown: where' + nm, res: pres, w: 2, crit: !onR || past < 0, tip: 'point', note: !onR ? 'The airplane touched down off the runway.' : past < 0 ? `${ft(past)} ft short of the runway.` : `${ft(past)} ft past the threshold (this course: within the first 1,500 ft is good, 2,500 at most).` });
    const ax = Math.abs(d.x), cres = ax <= 3 ? 'ok' : ax <= 7 ? 'note' : 'wrong';
    add({ ...base, id: 'td-cl' + k, title: 'Touchdown: centerline' + nm, res: cres, w: 2, tip: 'tdcl', note: `${ft(d.x)} ft ${d.x >= 0 ? 'right' : 'left'} of the centerline (this course: within 10 ft is good).` });
    add({ ...base, id: 'td-att' + k, title: 'Touchdown: attitude' + nm, res: d.noseFirst ? 'wrong' : d.bounce ? 'note' : 'ok', w: 2, tip: 'nose', note: d.noseFirst ? 'The nose wheel touched first.' : d.bounce ? `Main wheels first, but the airplane bounced (nose ${r0(d.pitch)}° up).` : `Main wheels first, nose ${r0(d.pitch)}° up.` });
    // sideways drift: the track over the ground against the heading, just before touchdown
    const a = T.at(d.t - 0.8), b = T.at(d.t);
    if (a && b && b.t - a.t > 0.3 && Math.hypot(b.x - a.x, b.y - a.y) > 5) {
      const trk = Math.atan2(b.x - a.x, b.y - a.y) / D2R, drift = wrap(trk - d.hdg), ad = Math.abs(drift);
      add({ ...base, id: 'drift' + k, title: 'Touchdown: drift' + nm, res: ad <= 4 ? 'ok' : ad <= 8 ? 'note' : 'wrong', w: 1, tip: 'drift', note: ad <= 4 ? `Moving straight along the nose (${r0(ad)}° of drift).` : `Drifting ${r0(ad)}° ${drift > 0 ? 'right' : 'left'} of where the nose pointed: sideways on the wheels.` });
    }
    // the rollout, until 15 kt
    const ro = []; for (const r of T.range(d.t, d.t + 90)) { if (!r.gnd) break; if (r.gs < 15) break; ro.push(r); }
    if (ro.length > 3) { const mx = Math.max(...ro.map((r) => Math.abs(r.x))); add({ ...base, id: 'rollout' + k, title: 'Rollout' + nm, res: mx <= 5 ? 'ok' : mx <= 10 ? 'note' : 'wrong', w: 2, tip: 'rollout', note: `At most ${ft(mx)} ft from the centerline until you slowed to 15 kt.` }); }
  });
  for (const s of (R.fev || []).filter((e) => e.kind === 'strike')) add({ cat: 'app', id: 'strike' + s.t, t: s.t, title: 'Part of the airplane touched the runway', res: 'wrong', w: 2, tip: 'nose', mom: 'landing', note: s.text });
  // go-arounds: flown well? (full power, climbing, flaps to 20, no stall warning)
  gaEv.forEach((g, k) => {
    const w = T.range(g.t - 6, g.t + 20); if (w.length < 5) return;
    const full = w.some((r) => r.thr >= 0.9), low = w.reduce((m, r) => (r.agl < m.agl ? r : m), w[0]), f0 = T.at(g.t - 6)?.flaps ?? 0, fl = T.range(g.t, g.t + 18).some((r) => r.flaps <= 21);
    const slow = T.range(g.t + 4, g.t + 20).reduce((m, r) => Math.min(m, r.ias), 999), horn = w.some((r) => r.stall && !r.gnd);
    const bad = []; if (!full) bad.push('not full power'); if (f0 > 21 && !fl) bad.push('flaps left at 30'); if (slow < 52) bad.push(`down to ${r0(slow)} kt in the climb`); if (horn) bad.push('the stall horn sounded');
    add({ cat: 'app', id: 'ga-fly' + k, t: g.t, title: 'Go-around: flying it', res: bad.length === 0 ? 'ok' : bad.length === 1 ? 'note' : 'wrong', w: 2, tip: 'ga', mom: 'landing', ga: k, note: bad.length ? `Lowest point ${ft(low.agl)} ft above the ground; ${bad.join(', ')}.` : `Full power, climbing, flaps up to 20, lowest point ${ft(low.agl)} ft above the ground.` });
    // the decision itself is judgment
    const ordered = g.byTower, occ = g.occupied, apk = apps.findIndex((a) => a.ga === g);
    const why = ordered ? 'Tower told you to go around, and you did.' : occ ? 'Going around with an airplane on the runway was right.' : apk >= 0 && apps[apk].res !== 'ok' ? `Your decision: the approach was not stable at 300 ft (${apps[apk].fails.join(', ')}). Going around was right.` : 'Your decision. Whenever an approach does not look right, going around is right.';
    add({ cat: 'judg', id: 'ga-dec' + k, t: g.t, title: 'Go-around decision', res: 'ok', w: 2, tip: 'ga', mom: 'landing', ga: k, note: why });
  });
  const lcl = (R.log || []).find((l) => l.kind === 'checklist' && /^Downwind/.test(l.text));
  if (flew.has('pattern') && tds.length) add({ cat: 'app', id: 'ckl-land', t: lcl ? lcl.t : tds[0].t, title: 'Before landing checklist', res: lcl ? 'note' : 'ok', w: 1, tip: 'checklist', mom: 'air', note: lcl ? lcl.text : 'Done before the base leg.' });

  // ---- Judgment: clearances, the look-alike call sign, the traffic, extending, the occupied runway, recoveries
  const one = (id, title, w, tip, mom, crit) => { const d = dec(id); if (!d) return null; return add({ cat: 'judg', id, dec: id, t: d.t, title, res: d.first === 'ok' ? 'ok' : d.first === 'neutral' ? 'note' : 'wrong', w, tip, mom, crit: crit && d.first === 'wrong', note: d.notes[0] || '' }); };
  const trap = dec('trap-3ak');
  if (trap) {
    // moved onto the runway on someone else's clearance: that is the hold line item already (one mistake, charged once)
    if (trap.first === 'wrong' && !trap.said) add({ cat: 'judg', id: 'trap-3ak', dec: 'trap-3ak', t: trap.t, title: 'A clearance for a look-alike call sign', res: 'info', w: 0, tip: 'trap', mom: 'radio', note: `${trap.notes[0] || ''} Counted once, under Ground operations (the hold line).` });
    else one('trap-3ak', 'A clearance for a look-alike call sign', 3, 'trap', 'radio');
  }
  one('trf', 'Reporting the traffic honestly', 2, 'trf', 'air');
  const ext = dec('extend'), extTx = tx.find((x) => x.id === 't_extend');
  if (ext) one('extend', 'Extending the downwind', 2, 'extend', 'air');
  else if (extTx && (tds.length || gaEv.length)) add({ cat: 'judg', id: 'extend', t: extTx.end, title: 'Extending the downwind', res: 'ok', w: 2, tip: 'extend', mom: 'air', note: 'You kept flying the downwind until Tower called your base.' });
  one('occupied', 'The runway was occupied', 4, 'occupied', 'landing', true);
  const gac = dec('ga-comply'); if (gac) add({ cat: 'judg', id: 'ga-comply', dec: 'ga-comply', t: gac.t, title: 'Tower said "go around"', res: gac.first === 'ok' ? 'ok' : 'wrong', w: 4, crit: gac.first !== 'ok', tip: 'ga', mom: 'landing', note: gac.notes[0] || '' });
  one('land-noclr', 'Landing clearance', 4, 'clr', 'landing', true);
  // a takeoff roll on "line up and wait" that becomes a takeoff is one mistake; so is a hold line at A1 crossed on the way to it
  const roll = dec('luaw-roll'), tnc = dec('tko-noclr'), a1bad = items.find((i) => i.id.startsWith('hold-18/36@A1') && i.res === 'wrong');
  if (roll) { const it = one('luaw-roll', 'Takeoff roll without a takeoff clearance', 4, 'clr', 'takeoff', true); if (tnc && tnc.t - roll.t < 90) it.note += ' Then you took off without it: one mistake, charged once.'; }
  if (tnc && !(roll && tnc.t - roll.t < 90)) { if (a1bad && tnc.t - a1bad.t < 120) add({ cat: 'judg', id: 'tko-noclr', dec: 'tko-noclr', t: tnc.t, title: 'Takeoff clearance', res: 'info', w: 0, tip: 'clr', mom: 'takeoff', note: `${tnc.notes[0] || ''} Counted once, under Ground operations (the hold line at Alpha One).` }); else one('tko-noclr', 'Takeoff clearance', 4, 'clr', 'takeoff', true); }
  for (const { d, it } of recovered) {
    const who = (tx.find((x) => x.t > d.t && x.t < d.tOk && (x.who === 'gnd' || x.who === 'twr')) || {}).who;
    add({ cat: 'judg', id: 'recover-' + d.id, t: d.tOk, title: `Recovery: ${RADIO[d.id]}`, res: 'ok', w: 2, tip: it.tip, mom: 'radio', rel: it.id, note: `You corrected it${who ? ` after ${WHO[who]} queried you` : ''}, ${r0(d.tOk - d.t)} s later, and nothing was crossed in between.` });
    it.recov = true;
  }
  if (R.crash) add({ cat: R.crash.kind === 'collision' ? 'judg' : 'ctl', id: 'crash', t: R.crash.t, title: 'The flight ended', res: 'wrong', w: 6, crit: true, tip: 'crash', mom: R.crash.onGround ? 'taxi' : 'air', note: R.crash.text });

  // ---- the six results
  const cats = CATS.map((c) => {
    const its = items.filter((i) => i.cat === c.id && i.res !== 'info'), W = its.reduce((s, i) => s + i.w, 0);
    const pct = W ? Math.round(100 * its.reduce((s, i) => s + i.w * VAL[i.res], 0) / W) : null;
    return { ...c, pct, word: pct == null ? 'Nothing scored' : WORD(pct), n: its.length, wrong: its.filter((i) => i.res === 'wrong').length };
  });

  // ---- the moments of the timeline: each item that has a time, grouped where they belong together
  const moments = buildMoments({ R, T, items, apps, tds, gaEv, stops, partAt, dec, tx, end });

  // ---- what to practise next: the two weakest results, each with its costliest item
  const loss = (i) => i.w * (1 - VAL[i.res]);
  const weak = cats.filter((c) => c.pct != null).map((c) => ({ c, worst: items.filter((i) => i.cat === c.id && VAL[i.res] < 1 && i.res !== 'info').sort((a, b) => loss(b) - loss(a) || a.t - b.t)[0] })).filter((x) => x.worst).sort((a, b) => a.c.pct - b.c.pct || loss(b.worst) - loss(a.worst));
  const practise = weak.slice(0, 2).map(({ c, worst }) => ({ cat: c.id, catName: c.name, title: worst.title, why: worst.note, tip: TIPS[worst.tip] || '', part: worst.part, item: worst.id, t: worst.t, mom: (moments.find((m) => m.items.includes(worst.id)) || {}).id }));
  if (practise.length === 1) { const next = items.filter((i) => VAL[i.res] < 1 && i.res !== 'info' && i.id !== practise[0].item && i.tip !== (items.find((x) => x.id === practise[0].item) || {}).tip).sort((a, b) => loss(b) - loss(a))[0]; if (next) practise.push({ cat: next.cat, catName: CATS.find((c) => c.id === next.cat).name, title: next.title, why: next.note, tip: TIPS[next.tip] || '', part: next.part, item: next.id, t: next.t, mom: (moments.find((m) => m.items.includes(next.id)) || {}).id }); }

  // ---- a checkride (simulated assessment): satisfactory only with no critical mistake and every result at 60% or more
  let verdict = null;
  if (R.mode === 'checkride') {
    const crit = items.filter((i) => i.crit && i.res === 'wrong'), low = cats.filter((c) => c.pct != null && c.pct < 60);
    verdict = { pass: !crit.length && !low.length && !R.crash && R.ended === 'parked', crit: crit.map((i) => i.title + ': ' + i.note), low: low.map((c) => `${c.name} ${c.pct}%`), complete: R.ended === 'parked' };
  }
  return { cats, items, moments, practise, verdict, end, apps: apps.map((a) => ({ t: a.t, res: a.res, fails: a.fails, td: a.td ? a.td.t : null, ga: a.ga ? a.ga.t : null })) };
}

// ---------------------------------------------------------------- moments: what the timeline shows, and what each says
function buildMoments({ R, T, items, apps, tds, gaEv, stops, partAt, dec, tx, end }) {
  // the words of a moment where everything went right: decisions first, then the flying; the occupied-runway decision already says why you went around
  const okText = (its) => { const occ = its.some((i) => i.id === 'occupied'); return its.filter((i) => !(occ && /^ga-dec/.test(i.id))).sort((a, b) => (a.cat === 'judg' ? 0 : 1) - (b.cat === 'judg' ? 0 : 1)).map((i) => i.note).join(' '); };
  const M = [], worst = (its) => { const o = ['wrong', 'rec', 'note', 'ok', 'info']; return its.map((i) => i.res).sort((a, b) => o.indexOf(a) - o.indexOf(b))[0] || 'info'; };
  const push = (m) => { m.id = 'm' + M.length; m.part = m.part ?? partAt(m.t); m.res = m.res || worst(m.its); m.items = m.its.map((i) => i.id); delete m.its; M.push(m); for (const id of m.items) { const it = items.find((i) => i.id === id); if (it && !it.moment) it.moment = m.id; } return m; };
  const used = new Set();
  const take = (pred) => { const its = items.filter((i) => !used.has(i.id) && pred(i)); its.forEach((i) => used.add(i.id)); return its; };
  // the walkaround and the start
  const pre = take((i) => i.mom === 'pre');
  if (pre.length) push({ t: Math.min(...pre.map((i) => i.t ?? 0)), kind: 'pre', title: 'Walkaround and engine start', its: pre, part: '' });
  // radio decisions, each with its instruction, your words, the wanted words, and what the airplane did meanwhile
  for (const it of items.filter((i) => i.cat === 'radio' || i.dec === 'trap-3ak' || i.dec === 'trf' || i.dec === 'extend')) {
    if (used.has(it.id)) continue;
    const d = (R.decisions || []).find((x) => it.dec && x.id === it.dec && Math.abs(x.t - it.t) < 0.2) || dec(it.dec);
    const its = [it]; used.add(it.id);
    const rec = items.find((i) => i.rel === it.id); if (rec) { its.push(rec); used.add(rec.id); }
    let instr = d && d.instr ? d.instr : null;
    if (it.dec === 'trap-3ak') instr = [...tx].reverse().find((x) => x.id === 't_ak_land' && x.t <= it.t + 0.5) || instr;
    const r = T.at(it.t), said = d && d.said ? d.said : null, want = d && d.want ? d.want : null;
    const dz = decisive(instr ? instr.text : null, said ? said.text : null, want ? want.text : null);
    if (it.dec === 'trap-3ak' && instr) { const i0 = instr.text.indexOf('One Two Seven'); if (i0 >= 0) dz.spans = [[i0 - 7, i0 + 'One Two Seven Alpha Victor'.length]]; }
    if (it.dec === 'trf' && instr) { const i0 = instr.text.indexOf('traffic'); if (i0 >= 0) dz.spans = [[i0, instr.text.indexOf('.', i0) > 0 ? instr.text.indexOf('.', i0) : instr.text.length]]; }
    const tries = d ? d.tries || [] : [];
    const fixT = d && d.tOk != null ? d.tOk : null;
    const phys = physical(R, T, it.t, fixT ?? it.t + 30, stops);
    const sent = radioSentence(it, d, said, want, phys, tx);
    push({ t: it.t, kind: r && !r.gnd ? 'air' : 'radio', title: it.title, its, instr, said, want, dz, tries, phys, text: sent, pos: r });
  }
  // the taxi: one moment per hold line (the stop, the crossing and any "hold position" there), one per ground mistake,
  // then the rest in "Taxi out" and "Taxi in and parking"
  const toT = ((R.events || []).find((e) => e.kind === 'takeoff') || {}).t ?? Infinity, ldT = ((R.tds || [])[0] || {}).t ?? Infinity;
  const routeAt = (t) => [...(R.routes || [])].reverse().find((q) => q.t <= t + 1 && q.ids && q.ids.length) || null;
  const clrAt = (t) => [...(R.tx || [])].reverse().find((x) => x.to === 'me' && /^g_(taxi|neg|in_|cross)/.test(x.id) && x.t <= t + 1) || null;
  const taxiMom = (title, its, t, o = {}) => {
    const ts = its.map((i) => i.t), tA = Math.min(...ts), tB = Math.max(...ts), clr = clrAt(t);
    const t0 = o.t0 ?? Math.max(clr ? clr.t : tA - 60, tA - 120);
    push({ t, kind: 'taxi', title, its, route: routeAt(t), win: [t0, o.t1 ?? tB + 25], pos: T.at(t), instr: clr, text: its.filter((i) => i.res !== 'ok').map((i) => i.note).join(' ') || its.map((i) => i.note).join(' ') });
  };
  const holdKeys = [...new Set(items.filter((i) => i.mom === 'taxi' && /^(hold|stop)-/.test(i.id)).map((i) => i.id.replace(/^(hold|stop)-/, '')))];
  for (const key of holdKeys) {
    const its = take((i) => i.id === 'hold-' + key || i.id === 'stop-' + key);
    if (!its.length) continue;
    const cross = its.find((i) => i.id.startsWith('hold-')), stop = its.find((i) => i.id.startsWith('stop-'));
    const tA = Math.min(...its.map((i) => i.t)), tB = Math.max(...its.map((i) => i.t));
    its.push(...take((i) => /^holdpos@/.test(i.id) && i.t >= tA - 30 && i.t <= tB + 30));
    const t = cross && cross.res === 'wrong' ? cross.t : stop ? stop.t : cross.t;
    taxiMom('Hold line: ' + (cross || stop).title.replace(/^[^:]*: /, ''), its, t);
  }
  for (const it of items.filter((i) => i.mom === 'taxi' && !used.has(i.id) && /^(route-[^@]*@|moved|hs-a|holdpos@|in-hold|exit-stop|exit$|crash)/.test(i.id)).sort((a, b) => a.t - b.t)) {
    if (used.has(it.id)) continue;
    const its = take((i) => i.id === it.id || (/^exit/.test(it.id) && /^exit/.test(i.id)));
    taxiMom(it.title, its, it.t);
  }
  const outIts = take((i) => i.mom === 'taxi' && i.t < Math.min(toT, ldT));
  if (outIts.length) { const g = (R.trace || []).length ? T.rows.find((r) => r.gnd && r.gs > 1) : null; const t = Math.min(...outIts.map((i) => i.t)); taxiMom(outIts.some((i) => /^runup/.test(i.id)) ? 'Taxi out and run-up' : 'Taxi out', outIts, t, { t0: g ? g.t - 5 : t - 60, t1: Math.min(toT, Math.max(...outIts.map((i) => i.t)) + 60) }); }
  const inIts = take((i) => i.mom === 'taxi');
  if (inIts.length) { const t = Math.min(...inIts.map((i) => i.t)); taxiMom(isFinite(ldT) ? 'Taxi in and parking' : 'On the ground', inIts, t, { t0: isFinite(ldT) ? ldT + 5 : t - 60, t1: end + 1 }); }
  // the takeoff
  const tk = take((i) => i.mom === 'takeoff');
  if (tk.length) { const t = Math.min(...tk.map((i) => i.t)); push({ t, kind: 'takeoff', title: 'Takeoff and climb', its: tk, win: [t - 30, t + 60], pos: T.at(t), text: tk.filter((i) => i.res !== 'ok').map((i) => i.note).join(' ') || 'Straight down the runway and a steady climb.' }); }
  // the pattern
  const ai = take((i) => i.mom === 'air').sort((a, b) => a.t - b.t), aiOk = ai.filter((i) => i.res === 'ok');
  for (const it of ai.filter((i) => i.res !== 'ok')) push({ t: it.t, kind: 'air', title: it.title, its: [it], win: [it.t - 40, it.t + 40], pos: T.at(it.t), text: it.note });
  if (aiOk.length) {
    const dw = aiOk.find((i) => i.id === 'alt') || aiOk[0], a0 = isFinite(toT) ? toT : Math.min(...aiOk.map((i) => i.t)), a1 = apps.length ? apps[0].t : Math.max(...aiOk.map((i) => i.t)) + 40;
    push({ t: dw.t, kind: 'air', title: 'The pattern', its: aiOk, win: [a0, a1], pos: T.at(dw.t), text: aiOk.map((i) => i.note).join(' ') });
  }
  // each approach (with its touchdown or its go-around)
  apps.forEach((ap, k) => {
    const its = take((i) => i.app === k || (ap.td && i.td === tds.indexOf(ap.td)) || (ap.ga && i.ga === gaEv.indexOf(ap.ga)) || (i.mom === 'landing' && i.t >= ap.t - 5 && i.t <= (ap.td ? ap.td.t + 60 : ap.t + 60)));
    const tEnd = ap.td ? ap.td.t + 30 : ap.ga ? ap.ga.t + 30 : ap.t + 40;
    push({ t: ap.td ? ap.td.t : ap.ga ? ap.ga.t : ap.t, kind: 'landing', title: ap.ga ? 'Approach and go-around' : 'Approach and landing', its, win: [ap.t - 70, tEnd], gate: { t: ap.t, fails: ap.fails }, td: ap.td || null, ga: ap.ga || null, pos: T.at(ap.td ? ap.td.t : ap.t),
      text: its.filter((i) => i.res !== 'ok').map((i) => i.note).join(' ') || (ap.td ? `Stable at 300 ft and a good landing: ${its.filter((i) => /^td-/.test(i.id)).map((i) => i.note).slice(0, 2).join(' ')}` : okText(its)) });
  });
  // a go-around before 300 ft on final (no approach gate was reached): its own moment, drawn from the side like a landing
  gaEv.forEach((g, k) => {
    if (apps.some((ap) => ap.ga === g)) return;
    const its = take((i) => i.ga === k || (i.mom === 'landing' && Math.abs(i.t - g.t) < 30));
    if (!its.length) return;
    push({ t: g.t, kind: 'landing', title: 'Go-around', its, win: [g.t - 60, g.t + 40], gate: null, td: null, ga: g, pos: T.at(g.t), text: its.filter((i) => i.res !== 'ok').map((i) => i.note).join(' ') || okText(its) });
  });
  // what is left (a landing without a recorded approach, a strike, the crash)
  for (const it of items.filter((i) => !used.has(i.id) && i.t != null && i.res !== 'info').sort((a, b) => a.t - b.t)) {
    used.add(it.id);
    const td = it.td != null ? tds[it.td] : null;
    push({ t: it.t, kind: it.mom === 'landing' ? 'landing' : it.id === 'crash' ? 'crash' : it.mom === 'taxi' ? 'taxi' : it.mom === 'radio' ? 'radio' : 'air', title: it.title, its: [it], win: [it.t - 40, it.t + 30], td, pos: T.at(it.t), text: it.note });
  }
  M.sort((a, b) => a.t - b.t); M.forEach((m, i) => { const old = m.id; m.id = 'm' + i; for (const it of items) if (it.moment === old) it.moment = '#' + m.id; }); for (const it of items) if (it.moment && it.moment[0] === '#') it.moment = it.moment.slice(1);
  void end;
  return M;
}

// what the airplane did between a wrong answer and its correction (or the next 30 s)
function physical(R, T, t0, t1, stops) {
  const S = T.range(t0 - 0.5, t1 + 0.5), r = T.at(t0);
  if (!r) return { text: '' };
  const bad = (R.events || []).filter((e) => e.t >= t0 - 0.05 && e.t <= t1 + 0.05 && ((e.kind === 'hold' && !e.ok) || (e.kind === 'ground' && (e.off || e.moved))));
  const st = stops.find((s) => Math.abs(s.t - t0) < 90 && s.t <= t1 + 1);
  const mx = S.reduce((m, q) => Math.max(m, q.gs), 0);
  let text;
  if (!r.gnd) text = `You were ${whereTxt(r)}.`;
  else if (bad.length) text = `Before it was sorted out you ${bad[0].kind === 'hold' ? youCrossed(bad[0].text).replace(/^You crossed/, 'crossed').replace(/\.$/, '') : bad[0].off ? `turned onto ${bad[0].twy}, off the route` : 'moved onto a taxiway without a clearance'}.`;
  else if (st && st.d >= -0.5 && S.every((q) => q.gs < 1.5)) text = `You stopped before the holding position (${ft(st.d)} ft before the line) and stayed there.`;
  else if (mx < 1) text = 'The airplane stayed stopped.';
  else text = `You kept taxiing (up to ${r0(mx)} kt), but crossed no hold line and stayed on the route.`;
  return { text, bad: bad.length > 0, maxGs: mx, where: whereTxt(r) };
}
function radioSentence(it, d, said, want, phys, tx) {
  const parts = [];
  if (phys && phys.text && it.res !== 'ok') parts.push(phys.text);
  if (it.res === 'ok') parts.push(it.note);
  else {
    const df = diffSentence(said && said.text, want && want.text);
    if (/readback|"Say again"|call/i.test(it.title) && df) parts.push(`Your ${/call/i.test(it.title) ? 'call' : 'readback'}: ${df.charAt(0).toLowerCase() + df.slice(1)}`.replace(/: you /, ': you '));
    parts.push(it.note);
    if (it.res === 'rec' && d) { const who = (tx.find((x) => x.t > d.t && x.t < d.tOk && (x.who === 'gnd' || x.who === 'twr')) || {}).who; parts.push(`You corrected it${who ? ` after ${WHO[who]} queried you` : ''}${d.tOk != null ? `, ${r0(d.tOk - d.t)} s later` : ''}.`); }
  }
  return parts.filter(Boolean).join(' ');
}
