// Test Yourself, Stage 1, in the browser: a scripted "student" flies one lap at Aviationary Field using only the page's
// own keyboard (real key events through Playwright), the way a person at a keyboard would: taxi from the ramp along
// Taxiway A, stop at the hold line, call the tower (key 1), take off from runway 36, climb, turn crosswind and downwind,
// trim, fly the base turn, the final approach, flare, touch down, roll out and turn off. The simulation clock is held in
// lockstep with the bot (?lockstep=1: the page advances only when told), because the software renderer here draws about
// one frame a second; the physics and the controls are the same fixed 240 Hz steps a real screen runs.
// Also checks the mouse yoke, a simulated gamepad (dead zone, centre calibration) and the touch controls on a phone.
// Env: CHROME (browser path), DSF (picture scale, default 1), SHOTS=1 (pictures along the way), ONLY=home,lap,mouse,pad,touch,
// START=runway|downwind (short lap runs for tuning), DEBUG=1
const { open, OUT } = require('./guided-lib.cjs');
const fs = require('fs'), path = require('path');
const E = process.env, ONLY = (E.ONLY || 'home,lap,mouse,pad,touch').split(',');
const res = [], meas = {};
const ok = (cond, name, detail = '') => { res.push(`${cond ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); console.log(res[res.length - 1]); return cond; };
const info = (name, detail) => { res.push(`INFO ${name} — ${detail}`); console.log(res[res.length - 1]); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = (d) => ((d + 540) % 360) - 180;
const DSF = +E.DSF || 1;

async function lap() {
  const START = E.START || 'ramp', T0 = Date.now();   // START=runway or downwind: a shorter run for tuning (skips the taxi)
  const { b, p, errs } = await open({ url: 'test-yourself/?lockstep=1&start=' + START, w: 1440, h: 900, dsf: DSF });
  await p.waitForFunction(() => window.__ty && __ty.out().t != null, null, { timeout: 400000 });
  await p.evaluate(() => { __ty.S.st.noRender = true; });
  const held = new Set();
  async function keys(want) { for (const k of [...held]) if (!want.has(k)) { await p.keyboard.up(k); held.delete(k); } for (const k of want) if (!held.has(k)) { await p.keyboard.down(k); held.add(k); } }
  async function tap(k) { await p.keyboard.press(k); }
  const read = (dt) => p.evaluate((dt) => { if (dt) __ty.advance(dt); const o = __ty.out(), c = __ty.input.c, s = __ty.fdm.s;
    return { t: o.t, x: o.x, y: o.y, agl: o.agl - 1.2, alt: o.altFt, hdg: o.hdg, pitch: o.pitch, bank: o.bank, ias: o.ias, gs: o.gs, vs: o.vs, beta: o.beta, slip: o.slip, rpm: o.rpm, turn: o.turnRate, onGround: o.onGround, mains: o.mains, nose: o.nose, stallHorn: o.stallHorn, q: s.w[1] * 57.3, p: s.w[0] * 57.3, r: s.w[2] * 57.3,
      c: { elev: c.elev, ail: c.ail, rud: c.rud, throttle: c.throttle, trim: c.trim, flaps: c.flaps, park: c.park, brakeL: c.brakeL }, flaps: o.flaps, rq: !document.querySelector('#radio').hidden && document.querySelectorAll('#rchoices button').length ? document.querySelector('#rheard').textContent : null, paused: __ty.paused, step: __ty.step, crashed: s.crashed && s.crashed.text, td: s.lastTd, ev: s.events.slice(-6).map((e) => e.kind + ': ' + e.text) }; }, dt);
  async function shot(name) { if (!E.SHOTS) return; await p.evaluate(() => { __ty.S.st.noRender = false; }); const f0 = await p.evaluate(() => +document.querySelector('#stage').dataset.frames || 0); await p.waitForFunction((f0) => (+document.querySelector('#stage').dataset.frames || 0) >= f0 + 2, f0, { timeout: 120000 }); await p.screenshot({ path: path.join(OUT, name + '.png') }); await p.evaluate(() => { __ty.S.st.noRender = true; }); }
  // ---- the bot's hands: turn a wanted control position into keys held for this slice of time
  const want = new Set();
  const lever = (cur, goal, pos, neg, tol = 0.04) => { if (goal > cur + tol) want.add(pos); else if (goal < cur - tol) want.add(neg); else if (Math.abs(goal) > 0.15) want.add(goal > 0 ? pos : neg); };
  const DT = 0.05;
  let s = await read(0); s.trk = s.hdg; let phase = 'taxi', tPhase = 0, iE = 0, trimHist = [], log = [], keysUsed = { pitch: 0, total: 0 };
  const P = (k) => (phase = k, tPhase = s.t);
  // taxi route: ramp spot → ramp lane north → exit east to A → south on A → east on A1 to the hold line
  const ROUTE = [[-205, 300], [-175, 300], [-175, 380], [-120, 380], [-120, 8], [-48, 8]];
  const LINEUP = [[-48, 8], [-15, 8], [0, 8], [0, 80]];
  let iA = 0, YB = -1350, trimPend = { n: 0 }, win = [], route = ROUTE, taxiDev = [], taxiMaxTurnKt = 0, takeoff = {}, trimTest = null, turnTest = { beta: 0, slip: 0, n: 0, bank: 0 }, appr = [], tdRep = null, roll = {}, stopAt = null, radioDone = false;
  await shot('ty-01-ramp');
  if (START === 'ramp') await tap('KeyP');   // parking brake off
  if (START === 'runway') { P('roll'); takeoff.y0 = s.y; takeoff.maxOff = 0; }
  if (START === 'downwind') P('downwind');
  if (START === 'final') { P('final'); YB = -2400; }
  const dbg = (...a) => { if (E.DEBUG) console.log('   ', ...a); };
  for (let i = 0; i < 20000; i++) {
    want.clear();
    const hdgTo = (x, y) => (Math.atan2(x - s.x, y - s.y) * 57.2958 + 360) % 360;
    // ---------------- ground: follow a path at walking-to-jogging pace
    const follow = (pts, vMax) => {
      let best = { d: 1e9, i: 0, t: 0 }; for (let k = 0; k < pts.length - 1; k++) { const [ax, ay] = pts[k], [bx, by] = pts[k + 1], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy, tt = clamp(((s.x - ax) * dx + (s.y - ay) * dy) / L2, 0, 1), d = Math.hypot(s.x - ax - tt * dx, s.y - ay - tt * dy); if (d < best.d) best = { d, i: k, t: tt }; }
      // look 9 m ahead along the path
      let k = best.i, [ax, ay] = pts[k], [bx, by] = pts[k + 1], L = Math.hypot(bx - ax, by - ay), at = best.t * L + 9;
      while (at > L && k < pts.length - 2) { at -= L; k++; [ax, ay] = pts[k]; [bx, by] = pts[k + 1]; L = Math.hypot(bx - ax, by - ay); }
      const tx = ax + (bx - ax) * Math.min(1, at / L), ty = ay + (by - ay) * Math.min(1, at / L);
      const e = wrap(hdgTo(tx, ty) - s.hdg);
      // slow down for a corner ahead
      const nxt = pts[Math.min(best.i + 1, pts.length - 1)], dCorner = Math.hypot(nxt[0] - s.x, nxt[1] - s.y), corner = best.i + 2 < pts.length;
      const vt = Math.min(vMax, corner && dCorner < 30 ? 5 : vMax, Math.abs(e) > 20 ? 5 : vMax);
      lever(s.c.rud, clamp(0.06 * e - 0.05 * s.r, -1, 1), 'KeyE', 'KeyQ', 0.06);
      const thrGoal = clamp(0.1 + 0.025 * (vt - s.gs) + iE, 0, 0.35); iE = clamp(iE + 0.0006 * (vt - s.gs), -0.1, 0.15);
      lever(s.c.throttle, thrGoal, 'KeyR', 'KeyF', 0.015);
      if (s.gs > vt + 2) want.add('Space');
      return { best, end: Math.hypot(pts[pts.length - 1][0] - s.x, pts[pts.length - 1][1] - s.y) };
    };
    // ---------------- air: pitch, bank, rudder through the yoke and pedals
    const fly = ({ pitch, bank = 0, rudBeta = true }) => {
      lever(s.c.elev, clamp(s.c.elev * 0 + 0.07 * (pitch - s.pitch) - 0.05 * s.q, -1, 1), 'KeyS', 'KeyW', 0.03);
      iA = clamp(iA + 0.0015 * (bank - s.bank), -0.15, 0.15); lever(s.c.ail, clamp(0.035 * (bank - s.bank) - 0.02 * s.p + iA, -1, 1), 'KeyD', 'KeyA', 0.04);
      if (rudBeta) lever(s.c.rud, clamp(0.06 * s.beta + 0.09 * s.c.throttle, -1, 1), 'KeyE', 'KeyQ', 0.05);
    };
    const bankFor = (hdg, max = 20) => clamp(wrap(hdg - s.hdg) * 1.4, -max, max);
    const speedPitch = (ias, base) => { iE = clamp(iE + 0.004 * (s.ias - ias) * DT * 20, -6, 6); return clamp(base + 0.9 * (s.ias - ias) + iE, -8, 14); };
    const PATH = Math.tan(3 * Math.PI / 180);   // YB: the base leg, about 1,350 m south of the threshold (further if the downwind ran long)
    const remain = () => phase === 'abeam' ? Math.max(0, s.y - YB) + Math.abs(s.x) + (150 - YB) : phase === 'base' ? Math.abs(s.x) + (150 - s.y) : 150 - s.y;
    const pathPower = (base) => { const hT = Math.min(305, Math.max(0, remain()) * PATH), eh = hT - s.agl, vsDes = -s.gs * 101.27 * PATH; return { eh, thr: clamp(base + 0.012 * eh - 0.0005 * (s.vs - vsDes), 0.05, 0.8) }; };
    // trim like a pilot: feel the average pressure over a few seconds, roll the wheel by about that much, then wait and feel again
    const trim = (thr = 0.03, n = 40) => {
      if (trimPend.n > 0) { want.add(trimPend.k); trimPend.n--; return; }
      trimHist.push(s.c.elev); if (trimHist.length < n) return; const m = trimHist.reduce((a, v) => a + v, 0) / trimHist.length; trimHist = [];
      if (Math.abs(m) > thr) { const dTrim = 0.7 * m * (m > 0 ? 28 / 14 : 23 / 8); trimPend = { k: m > 0 ? 'KeyT' : 'KeyG', n: Math.max(1, Math.round(Math.abs(dTrim) / (0.22 * DT))) }; } };

    if (phase === 'taxi') {
      const f = follow(route, 9);
      const g = await p.evaluate(() => { const o = __ty.out(); return __ty.GROUND.where(o.x, o.y); });
      if (g.kind === 'taxiway' && g.id === 'A' && s.y < 360 && s.y > 40) { taxiDev.push(Math.abs(s.x + 120)); }
      if (Math.abs(s.r) > 3) taxiMaxTurnKt = Math.max(taxiMaxTurnKt, s.gs);
      if (s.y < 120 && s.y > 100 && !log.taxiShot) { log.taxiShot = true; await shot('ty-02-taxiway-A'); }
      if (f.end < 4 || (s.x > -52 && s.y < 20)) { P('hold'); }
    } else if (phase === 'hold') {
      want.add('Space'); lever(s.c.throttle, 0, 'KeyR', 'KeyF', 0.01);
      if (s.gs < 0.3 && !radioDone) { await shot('ty-03-hold-line'); await tap('Digit1'); radioDone = true; meas.radio = await p.evaluate(() => __ty.radio.score.slice()); }
      if (s.t - tPhase > 6) { P('lineup'); route = LINEUP; }
    } else if (phase === 'lineup') {
      follow(route, 6);
      if (s.y > 20 && Math.abs(s.x) < 3 && Math.abs(wrap(s.hdg)) < 6) { P('roll'); takeoff.y0 = s.y; takeoff.maxOff = 0; iE = 0; await shot('ty-04-lined-up'); }
      if (s.y > 70) { P('roll'); takeoff.y0 = s.y; takeoff.maxOff = 0; iE = 0; }
    } else if (phase === 'roll') {
      if (s.c.throttle < 0.99) { want.add('ShiftLeft'); want.add('KeyR'); }
      const desH = clamp(-s.x * 3, -8, 8); lever(s.c.rud, clamp(0.12 * wrap(desH - s.hdg) - 0.08 * s.r + 0.1, -1, 1), 'KeyE', 'KeyQ', 0.05);
      if (s.onGround) takeoff.maxOff = Math.max(takeoff.maxOff, Math.abs(s.x)); else lever(s.c.ail, clamp(0.035 * (0 - s.bank) - 0.02 * s.p, -1, 1), 'KeyD', 'KeyA', 0.04);
      if (Math.round(s.t * 20) % 10 === 0) dbg(`roll t ${s.t.toFixed(1)} y ${s.y.toFixed(0)} ias ${s.ias.toFixed(1)} pitch ${s.pitch.toFixed(1)} elev ${s.c.elev.toFixed(2)} q ${s.q.toFixed(1)} mains ${s.mains} gnd ${s.onGround} x ${s.x.toFixed(1)} rud ${s.c.rud.toFixed(2)}`);
      if (s.ias > 55) lever(s.c.elev, clamp(0.15 + 0.1 * (9 - s.pitch) - 0.05 * s.q, -1, 1), 'KeyS', 'KeyW', 0.03);   // POH normal takeoff: lift the nose wheel at 55 KIAS
      if (!s.onGround && s.agl > 0.3 && takeoff.lo == null) { takeoff.lo = { ft: (s.y - takeoff.y0) * 3.281, ias: s.ias }; }
      if (takeoff.lo && s.agl > 15) { P('climb'); iE = 0; await shot('ty-05-climb-out'); if (START === 'runway' && E.STOPAT === 'climb') break; }
    } else if (phase === 'climb') {
      if (s.c.throttle < 0.99) want.add('KeyR');
      fly({ pitch: speedPitch(74, 8), bank: bankFor(0, 10) });
      if (s.alt > 1650 && s.alt < 2050) { meas.climb = meas.climb || []; meas.climb.push([s.vs, s.ias]); }
      if (s.alt > 2150) P('xwind');
    } else if (phase === 'xwind') {
      fly({ pitch: s.alt < 2420 ? speedPitch(76, 7) : 2, bank: bankFor(270) });
      if (s.alt > 2400 && s.c.throttle > 0.55) want.add('KeyF');
      if (s.x < -650) P('downturn');
    } else if (phase === 'downturn') {
      const lvl = s.alt > 2400; fly({ pitch: lvl ? clamp(2 + 0.006 * (2450 - s.alt) * 10 - 0.004 * s.vs, -4, 8) : speedPitch(76, 7), bank: bankFor(180) });
      if (lvl) lever(s.c.throttle, 0.45, 'KeyR', 'KeyF', 0.02);
      if (Math.abs(s.bank) > 10) { turnTest.beta = Math.max(turnTest.beta, Math.abs(s.beta)); turnTest.slip = Math.max(turnTest.slip, Math.abs(s.slip)); turnTest.bank = Math.max(turnTest.bank, Math.abs(s.bank)); turnTest.rate = Math.max(turnTest.rate || 0, Math.abs(s.turn)); }
      if (Math.abs(wrap(s.hdg - 180)) < 4 && Math.abs(s.bank) < 4) { P('downwind'); await shot('ty-06-downwind'); if (E.SHOTS) { await tap('KeyK'); await shot('ty-06b-panel'); await tap('KeyK'); } }
    } else if (phase === 'downwind') {
      // level at 2,450 ft, trim until the yoke rests at centre, then fly hands off and watch
      if (!trimTest) {
        fly({ pitch: clamp(2.5 + 0.006 * (2450 - s.alt) * 10 - 0.004 * s.vs, -4, 8), bank: bankFor(180, 12) }); lever(s.c.throttle, 0.45, 'KeyR', 'KeyF', 0.02); trim(0.012, 60);
        // let go only once it is settled: over the last 4 s the yoke averaged near centre, the speed stopped changing, level
        win.push({ t: s.t, e: s.c.elev, ias: s.ias }); while (win.length && win[0].t < s.t - 6) win.shift();
        const mE = win.reduce((a, w) => a + w.e, 0) / win.length, dI = Math.abs(win[win.length - 1].ias - win[0].ias);
        if (s.t - tPhase > 20 && trimPend.n === 0 && win.length > 100 && Math.abs(mE) < 0.012 && dI < 0.6 && Math.abs(s.vs) < 80 && Math.abs(s.alt - 2450) < 40) { trimTest = { t0: s.t, alt0: s.alt, hdg0: s.hdg, trim: s.c.trim, ias0: s.ias, maxDa: 0, maxBank: 0, n: 0, wait: s.t - tPhase }; }
        if (s.t - tPhase > 100) { trimTest = { t0: s.t, alt0: s.alt, hdg0: s.hdg, trim: s.c.trim, ias0: s.ias, maxDa: 0, maxBank: 0, n: 0, late: true }; }
      } else if (s.t - trimTest.t0 < 20) {
        // hands off the yoke and pedals: only the bank is watched (a pilot would catch a drift); pitch keys are not touched
        if (Math.abs(s.bank) > 5) lever(s.c.ail, clamp(-0.03 * s.bank, -1, 1), 'KeyD', 'KeyA', 0.05);
        if (Math.round(s.t * 20) % 20 === 0) dbg(`hands-off t ${(s.t - trimTest.t0).toFixed(0)} alt ${s.alt.toFixed(0)} vs ${s.vs.toFixed(0)} ias ${s.ias.toFixed(1)} pitch ${s.pitch.toFixed(1)} bank ${s.bank.toFixed(1)} hdg ${s.hdg.toFixed(0)} elev ${s.c.elev.toFixed(2)}`);
        trimTest.maxDa = Math.max(trimTest.maxDa, Math.abs(s.alt - trimTest.alt0)); trimTest.maxBank = Math.max(trimTest.maxBank, Math.abs(s.bank)); trimTest.n++;
      } else {
        fly({ pitch: clamp(2.5 + 0.006 * (2450 - s.alt) * 10 - 0.004 * s.vs, -4, 8), bank: bankFor(180, 12) });
        if (s.y < 0 || E.START === 'downwind') { P('abeam'); iE = 0; YB = Math.min(-1350, s.y - 1300); if (E.START === 'downwind') break; }
      }
    } else if (phase === 'abeam') {
      // abeam the touchdown point: power back, hold the altitude while slowing, flaps 10 below 85, then down the path
      if (!log.slowed) { lever(s.c.throttle, 0.2, 'KeyR', 'KeyF', 0.02); fly({ pitch: clamp(3 + 0.006 * (2450 - s.alt) * 10 - 0.004 * s.vs, -4, 9), bank: bankFor(180, 12) }); if (s.ias < 82) { log.slowed = true; iE = 0; } }
      else { lever(s.c.throttle, pathPower(0.3).thr, 'KeyR', 'KeyF', 0.015); fly({ pitch: speedPitch(75, 0), bank: bankFor(180, 12) }); }
      if (s.c.flaps < 10 && s.ias < 85) await tap('KeyX');
      trim();
      if (s.y < YB + 330) P('base');
    } else if (phase === 'base') {
      lever(s.c.throttle, pathPower(0.3).thr, 'KeyR', 'KeyF', 0.015); if (s.c.flaps < 20 && Math.abs(wrap(s.hdg - 90)) < 30) await tap('KeyX');
      fly({ pitch: speedPitch(70, -1), bank: bankFor(90, 22) }); trim();
      if (Math.abs(s.bank) > 10) { turnTest.beta2 = Math.max(turnTest.beta2 || 0, Math.abs(s.beta)); }
      if (s.x > -380 && Math.abs(wrap(s.hdg - 90)) < 25) P('final');
    } else if (phase === 'final') {
      if (s.c.flaps < 30 && Math.abs(wrap(s.hdg)) < 40) await tap('KeyX');
      // aim 150 m past the threshold on a 3 degree path; power for the path, pitch for 65 knots
      const pp = pathPower(0.3), eh = pp.eh;
      lever(s.c.throttle, pp.thr, 'KeyR', 'KeyF', 0.015);
      // line up by the track over the ground (where the airplane is going), not the nose: steer toward the centreline
      const desT = clamp(-s.x * 0.25, -20, 20); fly({ pitch: speedPitch(65, -1), bank: Math.abs(wrap(s.hdg)) > 45 ? bankFor(0, 25) : clamp(wrap(desT - s.trk) * 1.6, -18, 18) }); trim();
      if (s.y > -900 && s.y < 0) appr.push({ eh, ias: s.ias, x: s.x });
      if (s.y > -900 && !log.finShot) { log.finShot = true; await shot('ty-07-final'); }
      if (s.agl < 9) { P('flare'); iE = 0; }
    } else if (phase === 'flare') {
      // the flare: power to idle, then raise the nose bit by bit so the sink slows as the runway comes up, and hold it off
      // while the speed bleeds away (a wanted sink of about 50 ft/min for every metre of height, never less than 60)
      if (s.c.throttle > 0) { want.add('ShiftLeft'); want.add('KeyF'); }
      if (log.p0 == null) log.p0 = s.pitch;
      const h = clamp(Math.max(0, s.agl) / 9, 0, 1), vsT = -Math.min(340, 60 + 45 * Math.max(0, s.agl));
      const pt = clamp(log.p0 + (7.5 - log.p0) * Math.pow(1 - h, 0.8) + 0.008 * (vsT - s.vs), -2, 11);
      const desT = clamp(-s.x * 0.4, -10, 10);
      lever(s.c.elev, clamp(0.14 * (pt - s.pitch) - 0.05 * s.q + 0.15, -1, 1), 'KeyS', 'KeyW', 0.03);
      lever(s.c.rud, clamp(0.06 * s.beta, -1, 1), 'KeyE', 'KeyQ', 0.05);
      { const bc = clamp(wrap(desT - s.trk) * 1.6, -8, 8); iA = clamp(iA + 0.0015 * (bc - s.bank), -0.15, 0.15); lever(s.c.ail, clamp(0.035 * (bc - s.bank) - 0.02 * s.p + iA, -1, 1), 'KeyD', 'KeyA', 0.04); }
      if (Math.round(s.t * 20) % 4 === 0) dbg(`flare t ${s.t.toFixed(1)} x ${s.x.toFixed(2)} trk ${s.trk.toFixed(1)} bank ${s.bank.toFixed(1)} agl ${s.agl.toFixed(2)} vs ${s.vs.toFixed(0)} ias ${s.ias.toFixed(1)} pitch ${s.pitch.toFixed(1)} elev ${s.c.elev.toFixed(2)} mains ${s.mains}`);
      if (s.mains > 0) { P('rollout'); roll.y0 = s.y; roll.maxOff = 0; roll.pitch0 = s.pitch; roll.elev0 = s.c.elev; }
    } else if (phase === 'rollout') {
      if (!tdRep && s.td) tdRep = s.td;
      if (s.t - tPhase < 8 && Math.round(s.t * 20) % 4 === 0) dbg(`roll t ${s.t.toFixed(1)} x ${s.x.toFixed(2)} trk ${s.trk.toFixed(1)} hdg ${s.hdg.toFixed(1)} rud ${s.c.rud.toFixed(2)} agl ${s.agl.toFixed(2)} vs ${s.vs.toFixed(0)} ias ${s.ias.toFixed(1)} pitch ${s.pitch.toFixed(1)} elev ${s.c.elev.toFixed(2)} mains ${s.mains} nose ${s.nose}`);
      const desH = clamp(-s.x * 2.5, -8, 8); lever(s.c.rud, clamp(0.15 * wrap(desH - (s.gs > 3 ? s.trk : s.hdg)) - 0.08 * s.r, -1, 1), 'KeyE', 'KeyQ', 0.05);
      // after the main wheels touch: never pull more than at touchdown (that would fly it again); let the nose come down
      // gently as the speed goes, then brake once the nose wheel is down
      const back = clamp(roll.elev0 * (1 - (s.t - tPhase) / 4), 0, 1); lever(s.c.elev, Math.min(back, 0.07 * (roll.pitch0 - s.pitch) + back), 'KeyS', 'KeyW', 0.04);
      if (s.t - tPhase > 2 && s.nose && s.gs > 8) want.add('Space');
      roll.maxOff = Math.max(roll.maxOff, Math.abs(s.x));
      if (s.gs < 10 && !roll.stop) { roll.stop = s.y; roll.ft = (s.y - roll.y0) * 3.281; await shot('ty-08-rollout'); }
      if (roll.stop) { const ex = s.y < 600 ? 640 : s.y < 1150 ? 1180 : 1516; route = [[0, s.y - 5], [0, ex], [-70, ex]]; P('exit'); iE = 0; }
    } else if (phase === 'exit') {
      const f = follow(route, 8);
      if (s.x < -60 || f.end < 6) { want.add('Space'); if (s.gs < 0.3) { if (!s.c.park) await tap('KeyP'); stopAt = { x: s.x, y: s.y }; break; } }
    }
    if (s.rq && /cleared to land/.test(s.rq) && !log.landAns) {
      if (log.landHeard == null) { log.landHeard = s.t; meas.pausedWhenHeard = s.paused; }
      if (s.t - log.landHeard > 4) { await tap('Digit2'); log.landAns = s.t; meas.radio = await p.evaluate(() => __ty.radio.score.slice()); meas.landAnsAt = { phase, alt: s.alt, ias: s.ias }; }
    }
    if (s.crashed) break;
    keysUsed.total++; if (want.has('KeyS') || want.has('KeyW')) keysUsed.pitch++;
    await keys(want);
    { const x0 = s.x, y0 = s.y; s = await read(DT); s.trk = Math.hypot(s.x - x0, s.y - y0) > 0.05 ? (Math.atan2(s.x - x0, s.y - y0) * 57.2958 + 360) % 360 : s.hdg; }
    if (i % 200 === 0) console.log(`  ${s.t.toFixed(0)}s ${phase} x ${s.x.toFixed(0)} y ${s.y.toFixed(0)} alt ${s.alt.toFixed(0)} ias ${s.ias.toFixed(0)} hdg ${s.hdg.toFixed(0)} bank ${s.bank.toFixed(0)} vs ${s.vs.toFixed(0)} thr ${s.c.throttle.toFixed(2)} trim ${s.c.trim.toFixed(2)} flaps ${s.flaps.toFixed(0)}`);
  }
  await keys(new Set());
  meas.landEv = await p.evaluate(() => __ty.fdm.s.events.filter((e) => e.kind === 'touchdown' || e.kind === 'bounce').map((e) => ({ kind: e.kind, t: e.t, text: e.text })));
  info('time', `${((Date.now() - T0) / 60000).toFixed(1)} min of real time`);
  // ---------------- results
  ok(!s.crashed, 'lap flown without a crash', s.crashed || `${s.t.toFixed(0)} s of flight time`);
  const dev = taxiDev.length ? { max: Math.max(...taxiDev), rms: Math.sqrt(taxiDev.reduce((a, v) => a + v * v, 0) / taxiDev.length) } : null;
  if (dev) ok(dev.max < 2.5, 'taxi: stayed on the Taxiway A centreline, south from the ramp exit to A1', `max ${dev.max.toFixed(2)} m, rms ${dev.rms.toFixed(2)} m off the line (taxiway 10.7 m wide)`); else ok(false, 'taxi on Taxiway A', 'never reached');
  ok(taxiMaxTurnKt <= 9 && taxiMaxTurnKt > 1, 'taxi turns at walking-to-jogging pace', `fastest while turning ${taxiMaxTurnKt.toFixed(1)} kt`);
  ok(radioDone && meas.radio && meas.radio[0] && meas.radio[0].id === 'ready' && meas.radio[0].ok, 'radio: the call to the tower chosen with key 1 while holding short', JSON.stringify((meas.radio || [])[0] || null));
  const land = (meas.radio || []).find((r) => r.id === 'land');
  ok(land && land.ok && meas.pausedWhenHeard === false, 'radio: landing clearance read back with key 2 while flying the downwind; the simulation was not paused', land ? `answered at ${meas.landAnsAt.alt.toFixed(0)} ft, ${meas.landAnsAt.ias.toFixed(0)} KIAS (${meas.landAnsAt.phase}); paused when heard: ${meas.pausedWhenHeard}` : 'not answered');
  if (takeoff.lo) { ok(takeoff.lo.ft > 600 && takeoff.lo.ft < 1500, 'takeoff: continuous ground roll into the air', `lift-off after ${takeoff.lo.ft.toFixed(0)} ft at ${takeoff.lo.ias.toFixed(0)} KIAS (flaps 0, 2,550 lb, field 1,450 ft); max ${takeoff.maxOff.toFixed(1)} m off the centreline on the ground`); }
  else ok(false, 'takeoff', 'no lift-off');
  if (meas.climb && meas.climb.length) { const v = meas.climb.reduce((a, c) => a + c[0], 0) / meas.climb.length, ias = meas.climb.reduce((a, c) => a + c[1], 0) / meas.climb.length; info('climb at full power between 1,650 and 2,050 ft', `${v.toFixed(0)} ft/min at ${ias.toFixed(0)} KIAS`); }
  if (trimTest) ok(trimTest.maxDa < 100 && !trimTest.late, 'trimmed straight flight: 20 s with no pitch keys pressed', `altitude held within ${trimTest.maxDa.toFixed(0)} ft at ${trimTest.ias0.toFixed(0)} KIAS, trim ${(trimTest.trim * 100).toFixed(0)}% nose ${trimTest.trim < 0 ? 'down' : 'up'}, settled after ${(trimTest.wait || 0).toFixed(0)} s; wings kept level with small aileron taps (bank under ${trimTest.maxBank.toFixed(0)} deg)${trimTest.late ? ' (could not settle the trim in 100 s)' : ''}`);
  else ok(false, 'trimmed straight flight', 'not reached');
  ok(turnTest.bank > 10, 'coordinated turn (downwind turn, about 20 deg bank)', `max sideslip ${turnTest.beta.toFixed(1)} deg, slip ball ${(turnTest.slip).toFixed(2)} g, max bank ${turnTest.bank.toFixed(0)} deg, turn rate up to ${(turnTest.rate || 0).toFixed(1)} deg/s`);
  if (appr.length) { const eh = Math.max(...appr.map((a) => Math.abs(a.eh))), ia = appr.map((a) => a.ias); ok(eh < 30, 'approach: on a 3 degree path to the runway at about 65 knots', `path error up to ${eh.toFixed(1)} m; ${Math.min(...ia).toFixed(1)} to ${Math.max(...ia).toFixed(1)} KIAS over ${appr.length} samples in the last 900 m; up to ${Math.max(...appr.map((a) => Math.abs(a.x))).toFixed(1)} m left or right of the centreline`); }
  const tds = (meas.landEv || []).filter((e) => e.kind === 'touchdown'), bnc = (meas.landEv || []).filter((e) => e.kind === 'bounce');
  ok(tds.length === 1 && bnc.length === 0, 'one touchdown, no bounce or skip back into the air', (meas.landEv || []).map((e) => `${e.t.toFixed(1)} s ${e.text}`).join(' | '));
  if (tdRep) ok(tdRep.fpm < 480 && !tdRep.noseFirst, 'touchdown on the main wheels at a normal rate', `${tdRep.fpm.toFixed(0)} ft/min (${tdRep.kind}), ${tdRep.ias.toFixed(0)} KIAS, pitch ${tdRep.pitch.toFixed(1)} deg, ${(tdRep.y * 3.281).toFixed(0)} ft past the threshold, ${Math.abs(tdRep.x).toFixed(1)} m off the centreline${tdRep.bounce ? ', bounced' : ''}`);
  else ok(false, 'touchdown', 'none');
  if (roll.ft) ok(roll.maxOff < 6, 'rollout: straight down the runway with rudder and brakes', `${roll.ft.toFixed(0)} ft to 10 kt, max ${roll.maxOff.toFixed(1)} m off the centreline`);
  ok(!!stopAt, 'turned off the runway and stopped with the parking brake set', stopAt ? `stopped at x ${stopAt.x.toFixed(0)}, y ${stopAt.y.toFixed(0)}` : '');
  info('keys', `pitch keys held in ${(100 * keysUsed.pitch / Math.max(1, keysUsed.total)).toFixed(0)}% of the ${keysUsed.total} slices`);
  meas.lap = { taxi: dev, takeoff, trimTest, turnTest, td: tdRep, roll, events: s.ev };
  await shot('ty-09-stopped');
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3).join(' | '));
  await b.close();
}

// ---------------------------------------------------------------- the mouse yoke and wheel throttle
async function mouse() {
  const { b, p, errs } = await open({ url: 'test-yourself/?lockstep=1&start=downwind', w: 1280, h: 800 });
  await p.waitForFunction(() => window.__ty && __ty.out().t != null, null, { timeout: 400000 });
  await p.evaluate(() => { __ty.S.st.noRender = true; });
  const c0 = await p.evaluate(() => ({ ...__ty.input.c }));
  await p.mouse.move(640, 420); await p.mouse.down(); await p.mouse.move(700, 420, { steps: 4 });
  await p.evaluate(() => __ty.advance(1.0)); const mid = await p.evaluate(() => ({ ail: __ty.input.c.ail, bank: __ty.out().bank }));
  await p.mouse.move(700, 440); await p.mouse.up(); await p.evaluate(() => __ty.advance(0.2)); const after = await p.evaluate(() => ({ ail: __ty.input.c.ail, elev: __ty.input.c.elev }));
  ok(mid.ail > 0.2 && mid.bank > 3, 'mouse: dragging right from where you pressed rolls right', `aileron ${(mid.ail * 100).toFixed(0)}%, bank ${mid.bank.toFixed(1)} deg after 1 s`);
  ok(Math.abs(after.ail) < 0.01, 'mouse: letting go centres the yoke', `aileron ${(after.ail * 100).toFixed(0)}%`);
  await p.mouse.move(640, 420); for (let i = 0; i < 4; i++) await p.mouse.wheel(0, -100); const thr = await p.evaluate(() => __ty.input.c.throttle);
  ok(thr > c0.throttle + 0.08, 'mouse: wheel up adds power', `${(c0.throttle * 100).toFixed(0)}% to ${(thr * 100).toFixed(0)}%`);
  ok(errs.length === 0, 'no page errors (mouse)', errs.slice(0, 3).join(' | '));
  await b.close();
}

// ---------------------------------------------------------------- a simulated gamepad (Playwright has no real one)
async function pad() {
  const { b, p, errs } = await open({ url: 'test-yourself/?lockstep=1&start=downwind', w: 1280, h: 800 });
  await p.addInitScript(() => {});
  await p.evaluate(() => {
    window.__fakePad = { id: 'Test pad (simulated)', connected: true, axes: [0.05, -0.04, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    navigator.getGamepads = () => [window.__fakePad];
  });
  await p.waitForFunction(() => window.__ty && __ty.out().t != null, null, { timeout: 400000 });
  await p.evaluate(() => { __ty.S.st.noRender = true; });
  // small stick drift inside the dead zone does nothing
  await p.evaluate(() => __ty.advance(0.5)); let c = await p.evaluate(() => ({ ail: __ty.input.c.ail, elev: __ty.input.c.elev }));
  ok(Math.abs(c.ail) < 0.001 && Math.abs(c.elev) < 0.001, 'gamepad: drift inside the dead zone is ignored', `stick at 0.05 / -0.04 gives yoke ${c.ail.toFixed(3)} / ${c.elev.toFixed(3)}`);
  // a stick that rests off centre: calibrate, then it reads zero
  await p.evaluate(() => { __fakePad.axes = [0.18, 0.12, 0, 0]; }); await p.evaluate(() => __ty.advance(0.2)); const before = await p.evaluate(() => __ty.input.c.ail);
  await p.evaluate(() => { __ty.input.calibrate(); }); await p.evaluate(() => __ty.advance(0.2)); const afterCal = await p.evaluate(() => __ty.input.c.ail);
  ok(before > 0.05 && Math.abs(afterCal) < 0.001, 'gamepad: centre calibration removes a resting offset', `offset 0.18 read as ${before.toFixed(2)} before, ${afterCal.toFixed(3)} after`);
  await p.evaluate(() => { __fakePad.axes = [1, 0.12, 0, 0]; }); await p.evaluate(() => __ty.advance(1.0)); c = await p.evaluate(() => ({ ail: __ty.input.c.ail, bank: __ty.out().bank }));
  ok(c.ail > 0.8 && c.bank > 5, 'gamepad: full stick right rolls right', `aileron ${(c.ail * 100).toFixed(0)}%, bank ${c.bank.toFixed(0)} deg`);
  await p.evaluate(() => { __fakePad.axes = [0.18, 0.12, 0, 0]; __fakePad.buttons[7] = { pressed: true, value: 1 }; }); await p.evaluate(() => __ty.advance(0.3)); const rud = await p.evaluate(() => __ty.input.c.rud);
  ok(rud > 0.8, 'gamepad: right trigger is right rudder', `rudder ${(rud * 100).toFixed(0)}%`);
  ok(errs.length === 0, 'no page errors (gamepad)', errs.slice(0, 3).join(' | '));
  await b.close();
}

// ---------------------------------------------------------------- touch, on a phone-sized screen
async function touch() {
  const { b, p, errs } = await open({ url: 'test-yourself/?lockstep=1&start=runway&touch=1', w: 390, h: 844, touch: true, dsf: DSF > 1 ? 3 : 1 });
  await p.waitForFunction(() => window.__ty && __ty.out().t != null, null, { timeout: 400000 });
  const vis = await p.evaluate(() => { const r = (s) => { const e = document.querySelector(s); if (!e || e.hidden) return null; const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; }; return { pad: r('#tpad'), thr: r('#tthr'), btns: r('#tbtns'), hud: r('#hud'), W: innerWidth, H: innerHeight }; });
  ok(!!vis.pad && !!vis.thr && vis.pad.x >= 0 && vis.thr.x + vis.thr.w <= vis.W && vis.pad.y + vis.pad.h <= vis.H, 'touch: yoke pad, throttle and buttons are on screen', JSON.stringify({ pad: vis.pad, thr: vis.thr }));
  // real touch points through the browser (Chrome DevTools touch input): drag the throttle up, then the yoke pad back
  const cdp = await p.context().newCDPSession(p);
  const at = (b, fx, fy) => ({ x: b.x + b.w * fx, y: b.y + b.h * fy, id: 1 });
  const touchSeq = async (b, from, to) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [at(b, ...from)] }); for (let k = 1; k <= 6; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [at(b, from[0] + (to[0] - from[0]) * k / 6, from[1] + (to[1] - from[1]) * k / 6)] }); };
  const lift = () => cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await touchSeq(vis.thr, [0.5, 0.95], [0.5, 0.03]); await lift();
  await touchSeq(vis.pad, [0.5, 0.5], [0.5, 0.92]);
  await p.evaluate(() => { __ty.S.st.noRender = true; __ty.advance(0.3); }); const c = await p.evaluate(() => ({ thr: __ty.input.c.throttle, elev: __ty.input.c.elev }));
  ok(c.thr > 0.9 && c.elev > 0.6, 'touch: throttle slider and yoke pad move the controls (real touch points)', `power ${(c.thr * 100).toFixed(0)}%, yoke back ${(c.elev * 100).toFixed(0)}%`);
  await lift(); await p.evaluate(() => __ty.advance(0.1)); const c2 = await p.evaluate(() => ({ elev: __ty.input.c.elev, thr: __ty.input.c.throttle }));
  ok(Math.abs(c2.elev) < 0.01 && c2.thr > 0.9, 'touch: lifting the finger centres the yoke and leaves the power set', `yoke ${(c2.elev * 100).toFixed(0)}%, power ${(c2.thr * 100).toFixed(0)}%`);
  await p.evaluate(() => { __ty.S.st.noRender = false; }); await p.waitForTimeout(3000);
  await p.screenshot({ path: path.join(OUT, 'ty-phone.png') });
  ok(errs.length === 0, 'no page errors (touch)', errs.slice(0, 3).join(' | '));
  await b.close();
}

// ---------------------------------------------------------------- the home page: Test Yourself sits beside Explore the Cessna
async function home() {
  for (const [w, h, name] of [[1280, 900, 'desktop'], [390, 844, 'phone']]) {
    const { b, p, errs } = await open({ url: '', w, h, touch: name === 'phone', dsf: DSF });
    await p.waitForSelector('.side-cards .ty-card', { timeout: 60000 });
    const r = await p.evaluate(() => { const bx = (e) => { const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };
      const cards = [...document.querySelectorAll('.side-cards a')].map((a) => ({ href: a.getAttribute('href'), title: a.querySelector('b').textContent, ...bx(a) }));
      const nav = [...document.querySelectorAll('.nav a')].map((a) => ({ href: a.getAttribute('href'), text: a.textContent.trim(), vis: a.offsetParent !== null }));
      return { cards, nav, scrollW: document.documentElement.scrollWidth, W: innerWidth }; });
    const [c1, c2] = r.cards, navTy = r.nav.find((n) => n.href === 'test-yourself/'), navC = r.nav.findIndex((n) => n.href === 'walkaround/');
    ok(c1 && c2 && c1.title === 'Explore the Cessna' && c2.title === 'Test Yourself' && c2.href === 'test-yourself/', `home (${name}): Test Yourself card next to Explore the Cessna`, name === 'desktop' ? `side by side: ${c1.y === c2.y && c2.x > c1.x ? 'yes' : 'no'} (${JSON.stringify([c1, c2].map(({ x, y, w }) => ({ x, y, w })))})` : `stacked under it: ${c2.y > c1.y ? 'yes' : 'no'}`);
    if (name === 'desktop') ok(c1.y === c2.y && c2.x > c1.x, 'home (desktop): the two cards share a row');
    ok(navTy && navTy.vis && r.nav.indexOf(navTy) === navC + 1, `top bar (${name}): Test Yourself link right after Explore the Cessna`, r.nav.map((n) => n.text).join(' | '));
    ok(r.scrollW <= r.W, `home (${name}): nothing sticks out sideways`, `page ${r.scrollW} px wide in a ${r.W} px window`);
    await p.evaluate(() => document.querySelector('.side-cards').scrollIntoView({ block: 'center' })); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(OUT, `ty-home-${name}.png`) });
    await p.click('.side-cards .ty-card'); await p.waitForFunction(() => window.__ty, null, { timeout: 400000 });
    ok(/test-yourself\/$/.test(new URL(p.url()).pathname), `home (${name}): the card opens Test Yourself`, p.url());
    ok(errs.length === 0, `no page errors (home, ${name})`, errs.slice(0, 3).join(' | '));
    await b.close();
  }
}

(async () => {
  if (ONLY.includes('home')) await home();
  if (ONLY.includes('lap')) await lap();
  if (ONLY.includes('mouse')) await mouse();
  if (ONLY.includes('pad')) await pad();
  if (ONLY.includes('touch')) await touch();
  const fail = res.filter((r) => r.startsWith('FAIL')).length;
  console.log(`\n${res.filter((r) => r.startsWith('PASS')).length} pass, ${fail} fail`);
  fs.writeFileSync(path.join(OUT, 'ty-results.json'), JSON.stringify({ res, meas }, null, 1));
  process.exitCode = fail ? 1 : 0;
})().catch((e) => { console.error(e); process.exit(1); });
